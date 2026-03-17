import { HttpApiBuilder } from "@effect/platform"
import { DateTime, Effect } from "effect"
import { MyApi } from "../../lib/api-schema.js"

export const GeneralLive = HttpApiBuilder.group(
  MyApi,
  "general",
  (handlers) =>
    Effect.gen(function* () {
      return handlers.handle("health", (_request) =>
        Effect.gen(function* () {
          const now = yield* DateTime.now
          return {
            message: "success",
            data: {
              status: "ok",
              timestamp: now.epochMillis
            }
          }
        }))
    })
)
