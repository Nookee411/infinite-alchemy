import { defineConfig } from "drizzle-kit"

export default defineConfig({
  out: "./src/lib/database/drizzle",
  schema: "./src/lib/database/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    database: process.env.POSTGRES_DB!,
    host: process.env.POSTGRES_HOST!,
    password: process.env.POSTGRES_PASSWORD!,
    port: Number(process.env.POSTGRES_PORT)!,
    ssl: false,
    user: process.env.POSTGRES_USER!
  }
})
