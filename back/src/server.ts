import {
  HttpApiBuilder,
  HttpApiSwagger,
  HttpMiddleware,
  HttpServer
} from "@effect/platform"
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Effect, Layer, Logger } from "effect"
import { createServer } from "node:http"
import { MyApi } from "./lib/api-schema.js"
import { CacheService } from "./lib/cache/index.js"
import { ConfigService } from "./lib/config/index.js"
import { DatabaseService } from "./lib/database/index.js"
import { CombinationsLive } from "./modules/combinations/combinations.controller.js"
import { CombinationService } from "./modules/combinations/combinations.service.js"
import { ElementsLive } from "./modules/elements/elements.controller.js"
import { ElementsService } from "./modules/elements/elements.service.js"
import { GeneralLive } from "./modules/general/general.controller.js"

const StartupLayer = Layer.effectDiscard(Effect.gen(function* () {
  const elService = yield* ElementsService
  yield* elService.seedElements
  yield* Effect.logInfo("Server startup block")
}))

const MyApiLive = HttpApiBuilder.api(MyApi).pipe(
  Layer.provide(CombinationsLive),
  Layer.provide(GeneralLive),
  Layer.provide(ElementsLive),
  Layer.provide(StartupLayer),
  Layer.provide(ElementsService.Live),
  Layer.provideMerge(CombinationService.Live),
  Layer.provide(DatabaseService.Live),
  Layer.provide(CacheService.Live),
  Layer.provide(ConfigService.Live)
)

const ServerLive = HttpApiBuilder.serve(HttpMiddleware.logger).pipe(
  Layer.provide(HttpApiSwagger.layer({
    "path": "/docs"
  })),
  Layer.provide(MyApiLive),
  HttpServer.withLogAddress,
  Layer.provide(NodeHttpServer.layer(createServer, { port: 3000 })),
  Layer.provide(Logger.pretty)
)

Effect.scoped(Layer.launch(ServerLive)).pipe(NodeRuntime.runMain)
