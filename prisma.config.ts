import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

// Con `prisma.config.ts` activo, Prisma 6.19+ omite su carga implícita de `.env`.
// `process.loadEnvFile` (Node >= 20.12) carga `.env` local cuando existe, sin sobrescribir
// variables ya inyectadas en `process.env` (como las URLs de CI o de pruebas).
const localEnvPath = path.resolve(process.cwd(), ".env");
if (existsSync(localEnvPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(localEnvPath);
}

export default defineConfig({
  schema: path.join("prisma", "schema"),
  migrations: {
    path: path.join("prisma", "migrations"),
    seed: "node --experimental-strip-types prisma/seed.ts --profile=reference",
  },
});
