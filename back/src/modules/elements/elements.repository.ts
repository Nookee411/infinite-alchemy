import { eq } from "drizzle-orm"
import { Effect, Option, Schema } from "effect"
import { DatabaseService } from "src/lib/database/index.js"
import schema from "src/lib/database/schema.js"
import type { ElementId } from "src/lib/types.js"
import { NotFoundError } from "../../lib/error.js"
import { ElementSchema } from "./elements.schema.js"

export class ElementsRepository extends Effect.Service<ElementsRepository>()(
  "ElementsRepository",
  {
    effect: Effect.gen(function*() {
      const db = yield* DatabaseService

      const getById = Effect.fn("getById")(function*(id: ElementId) {
        const element = yield* db
          .use((db) =>
            db.select().from(schema.elements).where(eq(schema.elements.id, id))
          ).pipe(
            Effect.map((result) => result[0]),
            Effect.map(Option.fromNullable)
          )

        if (Option.isNone(element)) {
          return yield* new NotFoundError({
            message: `Element with id ${id} not found`
          })
        }

        const validated = yield* Schema.decode(ElementSchema)(element.value)

        return validated
      })
      return { getById }
    })
  }
) {}
