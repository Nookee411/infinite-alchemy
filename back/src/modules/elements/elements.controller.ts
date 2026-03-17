import { HttpApiBuilder } from "@effect/platform"
import { Effect, Option, Schema } from "effect"
import { MyApi } from "../../lib/api-schema.js"
import { getCursorSchema } from "../../lib/utils/cursor.js"
import { ElementsService } from "./elements.service.js"

export const ElementsLive = HttpApiBuilder.group(
  MyApi,
  "elements",
  (handlers) =>
    Effect.gen(function* () {
      const efService = yield* ElementsService
      const cursorSchema = getCursorSchema("elements")
      return handlers.handle("get", (request) =>
        Effect.gen(function* () {
          const { cursor, limit } = request.payload
          const result = yield* efService.getList({
            cursor,
            limit: limit + 1
          })
          const hasNext = result.length === limit + 1
          const sliced = result.slice(0, limit)

          let nextCursor: Option.Option<string> = Option.none()

          if (sliced.length) {
            nextCursor = Schema.encodeUnknownOption(cursorSchema)(
              sliced[sliced.length - 1].id
            )
          }

          return {
            message: "success",
            data: {
              records: sliced,
              next_cursor: Option.getOrNull(nextCursor),
              has_next: hasNext
            }
          }
        }))
    })
)
