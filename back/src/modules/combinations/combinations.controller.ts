import { HttpApiBuilder } from "@effect/platform"
import { Effect } from "effect"
import { MyApi } from "../../lib/api-schema.js"
import { ElementsService } from "../elements/elements.service.js"
import { CombinationService } from "./combinations.service.js"

export const CombinationsLive = HttpApiBuilder.group(
  MyApi,
  "combinations",
  (handlers) =>
    Effect.gen(function*() {
      const combinations = yield* CombinationService
      const elService = yield* ElementsService
      return handlers.handle("combine", (request) =>
        Effect.gen(function*() {
          const ids = [request.payload.a, request.payload.b]
          const elements = yield* elService.getByIds(ids)
          const combinedElement = yield* combinations.combine(
            elements[0],
            elements[1]
          )

          return {
            data: {
              id: combinedElement.id,
              name: combinedElement.name,
              emoji: combinedElement.emoji
            }
          }
        }))
    })
)
