import { defineConfig } from "drizzle-kit";

// SQL generation only. Wrangler applies migrations explicitly to local D1.
export default defineConfig({
  dialect: "sqlite",
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations/sqlite",
});
