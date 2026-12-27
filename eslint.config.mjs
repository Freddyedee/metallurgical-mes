import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Límites de tamaño aprobados para `balance` (RF-025, propuesta técnica §4).
  {
    files: ["src/modules/balance/**/*.ts"],
    rules: { "max-lines": ["error", { max: 200 }] },
  },
  {
    files: ["src/app/**/balance/**/*.{ts,tsx}"],
    rules: { "max-lines": ["error", { max: 200 }] },
  },
  {
    files: ["tests/**/balance/**/*.ts"],
    rules: { "max-lines": ["error", { max: 300 }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-e2e*/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
