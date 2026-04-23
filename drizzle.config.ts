import { defineConfig } from "drizzle-kit"

export default defineConfig({
  schema: "./infrastructure/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
  verbose: true,
  strict: true,
})
