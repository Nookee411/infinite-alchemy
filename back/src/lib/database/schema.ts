import { sql } from "drizzle-orm"
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core"

export const combinations = pgTable("combinations", {
  id: serial("id").primaryKey(),
  element_a: integer("element_a_id").notNull().references(() => elements.id),
  element_b: integer("element_b_id").notNull().references(() => elements.id),
  result: integer("result_id").notNull().references(() => elements.id)
}, (table) => [
  uniqueIndex("combinations_bidirectional_ids").on(
    sql`LEAST(${table.element_a}, ${table.element_b}), GREATEST(${table.element_a}, ${table.element_b})`
  )
])

export const elements = pgTable("elements", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow()
}, (table) => [
  uniqueIndex("name_idx").on(table.name)
])

const schema = {
  elements,
  combinations
}

export default schema
