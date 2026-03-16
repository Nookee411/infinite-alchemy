import { gt, inArray } from "drizzle-orm"
import { Effect, Either, Option, Schema } from "effect"
import { DatabaseService } from "../../lib/database/index.js"
import schema from "../../lib/database/schema.js"
import { ValidationError } from "../../lib/error.js"
import type { ElementId } from "../../lib/types.js"
import { getCursorSchema } from "../../lib/utils/cursor.js"
import { ElementSchema } from "./elements.schema.js"

const DEFAULT_ELEMENTS = [{
  name: "Fire",
  emoji: "🔥"
}, {
  name: "Water",
  emoji: "💧"
}, {
  name: "Earth",
  emoji: "🌏"
}, {
  name: "Air",
  emoji: "☁️"
}]

export class ElementsService
  extends Effect.Service<ElementsService>()("ElementsService", {
    effect: Effect.gen(function*() {
      const db = yield* DatabaseService
      const cursorSchema = getCursorSchema("elements")

      const getByIds = Effect.fn("getByIds")(function*(ids: Array<ElementId>) {
        const result = yield* db.use((db) =>
          db.select().from(schema.elements).where(
            inArray(schema.elements.id, ids)
          )
        )
        if (result.length !== ids.length) {
          return yield* new ValidationError({
            message: `Not found some of elements with ids: ${ids.join(", ")}`
          })
        }
        const validated = Schema.decodeEither(Schema.Array(ElementSchema))(
          result
        )
        if (Either.isLeft(validated)) {
          return yield* new ValidationError({
            message: `Failed to decode elements: ${Either.getLeft(validated)}`
          })
        }
        return validated.right
      })

      const getList = Effect.fn("getList")(function*(options?: {
        limit?: number
        cursor?: string | undefined
      }) {
        const decodedCursor = Schema.decodeUnknownOption(cursorSchema)(
          options?.cursor
        )
        const optionLimit = Option.fromNullable(options?.limit)
        const result = yield* db.use((db) => {
          const query = db.select()
            .from(schema.elements)
            .orderBy(schema.elements.id)
            .where(
              Option.isSome(decodedCursor)
                ? gt(schema.elements.id, decodedCursor.value)
                : undefined
            )
            .limit(Option.isSome(optionLimit) ? optionLimit.value : Infinity)

          return query
        })

        const validated = Schema.decodeEither(Schema.Array(ElementSchema))(
          result
        )
        if (Either.isLeft(validated)) {
          return yield* new ValidationError({
            message: `Failed to decode elements: ${Either.getLeft(validated)}`
          })
        }
        return validated.right
      })
      const seedElements = Effect.gen(function*() {
        const data = yield* db.use((db) =>
          db.insert(schema.elements).values(DEFAULT_ELEMENTS)
            .onConflictDoNothing().returning({
              id: schema.elements.id
            })
        )
        yield* Effect.log(`Seeded ${data.length} elements`)
      })
      return { seedElements, getByIds, getList }
    })
  })
{
  static Live = this.Default
}
