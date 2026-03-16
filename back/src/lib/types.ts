import { Schema } from "effect"

export const ElementId = Schema.Number.pipe(Schema.brand("ElementId"))

export type ElementId = typeof ElementId.Type
