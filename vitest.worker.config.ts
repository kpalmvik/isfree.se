import path from "node:path";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest(async () => {
      const migrations = await readD1Migrations(
        path.join(import.meta.dirname, "migrations"),
      );

      return {
        wrangler: { configPath: "./wrangler.jsonc" },
        // Test-only binding so the setup file can apply the migrations.
        // A fixed fake token, so tests never depend on .dev.vars.
        miniflare: {
          bindings: { TEST_MIGRATIONS: migrations, CF_AIG_TOKEN: "test-token" },
        },
      };
    }),
  ],
  test: {
    include: ["./src/worker.test.ts", "./src/trending/*.test.ts"],
    setupFiles: ["./src/test/apply-migrations.ts"],
  },
});
