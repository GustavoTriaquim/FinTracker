import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// O .env fica na raiz do monorepo.
if (existsSync("../../.env")) process.loadEnvFile("../../.env");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});