import { Schema } from "effect"

export const ApiResponseSchema = <T, E, R>(dataSchema: Schema.Schema<T, E, R>) =>
  Schema.Struct({
    message: Schema.String.pipe(Schema.optional),
    data: dataSchema
  })
