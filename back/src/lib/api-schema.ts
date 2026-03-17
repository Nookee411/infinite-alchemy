import { AiError } from "@effect/ai"
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "@effect/platform"
import { Schema } from "effect"
import { CacheError } from "./cache/index.js"
import { DatabaseError, ValidationError } from "./error.js"
import { ApiResponseSchema } from "./global-schemas.js"
import { ElementId } from "./types.js"

const CombinePayloadSchema = Schema.Struct({
  a: ElementId,
  b: ElementId
})

const GetElementsResponseSchema = Schema.Struct({
  next_cursor: Schema.NullOr(Schema.String),
  has_next: Schema.Boolean,
  records: Schema.Array(Schema.Struct({
    id: ElementId,
    name: Schema.String,
    emoji: Schema.String
  }))
})
const GetelementsRequestSchema = Schema.Struct({
  cursor: Schema.String.pipe(Schema.optional),
  limit: Schema.NumberFromString.pipe(
    Schema.int(),
    Schema.greaterThan(0),
    Schema.lessThan(100),
    Schema.optional,
    Schema.withDecodingDefault(() => 20)
  )
})

const HealthResponseSchema = Schema.Struct({
  timestamp: Schema.Number
})

export const CombinationsGroup = HttpApiGroup.make("combinations").add(
  HttpApiEndpoint.post("combine")`/combine`
    .addSuccess(ApiResponseSchema(Schema.Struct({
      name: Schema.String,
      emoji: Schema.String
    })))
    .setPayload(CombinePayloadSchema)
).prefix("/combinations")

export const GeneralGroup = HttpApiGroup.make("general").add(
  HttpApiEndpoint.get("health")`/health`.addSuccess(
    ApiResponseSchema(HealthResponseSchema)
  )
)

export const ElementsGroup = HttpApiGroup.make("elements").add(
  HttpApiEndpoint.get("get")`/`
    .setPayload(GetelementsRequestSchema)
    .addSuccess(ApiResponseSchema(GetElementsResponseSchema))
).prefix("/elements")

export const MyApi = HttpApi.make("Api")
  .add(CombinationsGroup)
  .add(GeneralGroup)
  .add(ElementsGroup)
  .addError(DatabaseError, { status: 500 })
  .addError(CacheError, { status: 500 })
  .addError(AiError.AiError)
  .addError(
    ValidationError,
    { status: 404 }
  )
