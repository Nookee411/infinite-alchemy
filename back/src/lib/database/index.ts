import { drizzle } from "drizzle-orm/node-postgres"
import { Effect, Layer, Redacted, Stream } from "effect"
import { ConfigService } from "../config/index.js"
import { DatabaseError } from "../error.js"

export class DatabaseService
  extends Effect.Service<DatabaseService>()("Database", {
    scoped: Effect.gen(function*() {
      const database = yield* Effect.gen(function*() {
        const config = yield* ConfigService
        const db = drizzle({
          connection: {
            connectionString: Redacted.value(config.databaseUrl),
            ssl: false
          }
        })
        return db
      })

      yield* Effect.addFinalizer(() =>
        Effect.promise(() => database.$client.end())
      )
      const use = <A>(
        fn: (db: typeof database, signal?: AbortSignal) => Promise<A> | A
      ): Effect.Effect<A, DatabaseError> => {
        return Effect.tryPromise({
          try: async (signal) => fn(database, signal),
          catch: (error) => {
            return new DatabaseError({
              message: `Failed to use database: ${error}`,
              cause: (error as Error).message
            })
          }
        })
      }

      const stream = <A>(
        query: (db: typeof database) => AsyncIterableIterator<A>
      ): Stream.Stream<A, DatabaseError> => {
        const result = query(database)
        return Stream.fromAsyncIterable(result, (error) => {
          return new DatabaseError({
            message: `Failed to stream database query: ${error}`,
            cause: (error as Error).message
          })
        })
      }

      return {
        use,
        stream,
        database
      }
    })
  })
{
  static Live = this.Default.pipe(
    Layer.provide(ConfigService.Live)
  )
}
