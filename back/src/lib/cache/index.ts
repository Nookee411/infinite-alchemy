import { Effect, Layer, Schema } from "effect"
import { Redis } from "ioredis"
import { ConfigService } from "../config/index.js"

export class CacheError extends Schema.TaggedError<CacheError>()("CacheError", {
  message: Schema.String,
  cause: Schema.String
}) {}

export class CacheService
  extends Effect.Service<CacheService>()("CacheService", {
    scoped: Effect.gen(function*() {
      const redis = yield* Effect.gen(function*() {
        const config = yield* ConfigService
        const redis = new Redis({
          host: config.redisHost,
          port: config.redisPort,
          maxRetriesPerRequest: null // Required by BullMQ
        })
        return redis
      })

      yield* Effect.addFinalizer(() => Effect.sync(() => redis.disconnect()))
      const use = <A>(
        fn: (db: typeof redis, signal?: AbortSignal) => Promise<A> | A
      ): Effect.Effect<A, CacheError> => {
        return Effect.tryPromise({
          try: async (signal) => fn(redis, signal),
          catch: (error) => {
            return new CacheError({
              message: `Failed to use database: ${error}`,
              cause: (error as Error).message
            })
          }
        })
      }

      return {
        use
      }
    })
  })
{
  static Live = this.Default.pipe(
    Layer.provide(ConfigService.Live)
  )
}
