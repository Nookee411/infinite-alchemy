import { LanguageModel } from "@effect/ai"
import { AnthropicClient, AnthropicLanguageModel } from "@effect/ai-anthropic"
import { NodeHttpClient } from "@effect/platform-node"
import { and, eq, or } from "drizzle-orm"
import { Effect, Layer, Option, Schema } from "effect"
import { ConfigService } from "../../lib/config/index.js"
import { DatabaseService } from "../../lib/database/index.js"
import schema from "../../lib/database/schema.js"
import type { Element } from "../elements/elements.schema.js"

const CombinationResultSchema = Schema.Struct({
  element_name: Schema.String.pipe(Schema.compose(Schema.Trim)),
  element_emoji: Schema.String.pipe(Schema.compose(Schema.Trim))
})

export class CombinationService
  extends Effect.Service<CombinationService>()("CombinationService", {
    effect: Effect.gen(function*() {
      const model = yield* AnthropicLanguageModel.model("claude-haiku-4-5")
      const db = yield* DatabaseService

      const combine = Effect.fn("combine")(
        function*(elementA: Element, elementB: Element) {
          const existingCombination = yield* db.use((db) =>
            db.select().from(schema.combinations).where(
              or(
                and(
                  eq(schema.combinations.element_a, elementA.id),
                  eq(schema.combinations.element_b, elementB.id)
                ),
                and(
                  eq(schema.combinations.element_a, elementB.id),
                  eq(schema.combinations.element_b, elementA.id)
                )
              )
            ).limit(1).leftJoin(
              schema.elements,
              eq(schema.combinations.result, schema.elements.id)
            )
          ).pipe(
            Effect.map((ele) => ele[0]),
            Effect.map(Option.fromNullable)
          )
          if (
            Option.isSome(existingCombination) &&
            existingCombination.value.elements
          ) {
            return existingCombination.value.elements
          }

          const combination = yield* createNewCombination(
            elementA.name,
            elementB.name
          )

          const savedElement = yield* db.use(async (db) => {
            const inserted = await db.insert(schema.elements).values({
              emoji: combination.value.element_emoji,
              name: combination.value.element_name
            }).returning()
            return inserted
          }).pipe(
            Effect.map(([element]) => element),
            Effect.catchTag("DatabaseError", () =>
              Effect.gen(function*() {
                const result = yield* db.use((db) =>
                  db.select().from(schema.elements).where(
                    eq(schema.elements.name, combination.value.element_name)
                  )
                )
                return result[0]
              }))
          )

          yield* db.use((db) =>
            db.insert(schema.combinations).values({
              element_a: elementA.id,
              element_b: elementB.id,
              result: savedElement.id
            }).returning()
          )

          return savedElement
        }
      )

      const createNewCombination = Effect.fn("createNewCombination")(
        function*(elementAname: string, elementBname: string) {
          const combination = yield* LanguageModel.generateObject({
            prompt: [
              `You are an alchemist. You create new elements from combining other.`,
              `Combine ${elementAname} and ${elementBname} into a new element`
            ].join("\n"),
            schema: CombinationResultSchema
          }).pipe(Effect.provide(model))
          return combination
        }
      )
      return { combine, createNewCombination }
    })
  })
{
  static Live = this.Default.pipe(
    Layer.provide(
      Layer.effect(
        AnthropicClient.AnthropicClient,
        Effect.gen(function*() {
          const config = yield* ConfigService
          return yield* AnthropicClient.make({
            apiKey: config.anthropicApiKey
          })
        })
      )
    ),
    Layer.provide(NodeHttpClient.layerUndici)
  )
}
