import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Las E2E de cubicación usan su propia carpeta para convivir con `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Así `next dev` de las E2E no reescribe el `tsconfig.json` principal.
  typescript: { tsconfigPath: process.env.NEXT_TSCONFIG_PATH || "tsconfig.json" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
