import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include:
      process.env.RUN_DB_TESTS === "1"
        ? ["tests/**/*.test.ts"]
        : ["tests/unit/**/*.test.ts"],
    env: { BETTER_AUTH_SECRET: "segredo-falso-so-para-teste-0123456789" },
  },
});
