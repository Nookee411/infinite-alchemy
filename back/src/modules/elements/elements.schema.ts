import { Schema } from "effect"
import { ElementId } from "../../lib/types.js"

export const ElementSchema = Schema.Struct({
  id: ElementId,
  name: Schema.String,
  emoji: Schema.String,
  created_at: Schema.DateFromSelf
}).pipe(
  Schema.rename({
    created_at: "createdAt"
  })
)

export type Element = typeof ElementSchema.Type
