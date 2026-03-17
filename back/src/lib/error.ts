import { Schema } from "effect"

export class DatabaseError
  extends Schema.TaggedError<DatabaseError>()("DatabaseError", {
    message: Schema.String,
    cause: Schema.String
  })
{ }

export class NotFoundError
  extends Schema.TaggedError<NotFoundError>()("NotFoundError ", {
    message: Schema.String
  })
{ }
export class ValidationError
  extends Schema.TaggedError<ValidationError>()("ValidationError ", {
    message: Schema.String
  })
{ }
