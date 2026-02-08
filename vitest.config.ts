import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: [path.join(__dirname, "vitest.setup.ts")],
    include: ["apps/magic-dash/**/*.test.{ts,tsx}"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.join(__dirname, "apps/magic-dash/src"),
      "@magic-dash/ui": path.join(__dirname, "packages/ui/src/index.ts"),
    },
  },
});
