import { PlatformConfigProvider } from "@effect/platform"
import { Config, Effect, Layer } from "effect"

export const EnvLive = PlatformConfigProvider.layerDotEnv(".env")

export class ConfigService
  extends Effect.Service<ConfigService>()("ConfigService", {
    effect: Effect.gen(function* () {
      const databaseUrl = yield* Config.redacted("DATABASE_URL")
      const projectName = yield* Config.redacted("PROJECT_NAME")
      const redisHost = yield* Config.string("REDIS_HOST")
      const redisPort = yield* Config.number("REDIS_PORT")
      const anthropicApiKey = yield* Config.redacted("ANTHROPIC_API_KEY")
      return {
        databaseUrl,
        projectName,
        redisHost,
        redisPort,
        anthropicApiKey
      }
    })
  })
{
  static Live = this.Default.pipe(
    Layer.provide(EnvLive)
  )
}
