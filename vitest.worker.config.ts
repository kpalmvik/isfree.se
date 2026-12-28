import { readdir } from "node:fs/promises";
import path from "node:path";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest(async () => {
      const migrations = await readD1Migrations(
        path.join(import.meta.dirname, "migrations"),
      );
      const publicFiles = await readdir(
        path.join(import.meta.dirname, "public"),
        { recursive: true },
      );

      return {
        wrangler: { configPath: "./wrangler.jsonc" },
        // Test-only bindings: migrations for the setup file to apply, and the
        // names of the static files, which the tests cannot fetch.
        // A fixed fake token, so tests never depend on .dev.vars.
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            TEST_PUBLIC_FILES: publicFiles,
            CF_AIG_TOKEN: "test-token",
          },
        },
      };
    }),
  ],
  test: {
    include: ["./src/worker.test.ts", "./src/trending/*.test.ts"],
    setupFiles: ["./src/test/apply-migrations.ts"],
  },
});
