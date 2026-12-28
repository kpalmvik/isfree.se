type Status = "FREE" | "NOT_VALID" | "OCCUPIED";

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    // Secret: AI Gateway authentication token (see .dev.vars.example).
    CF_AIG_TOKEN: string;
    // Vars from wrangler.jsonc.
    AI_GATEWAY_URL: string;
    GENERATOR_MODEL: string;
    JUDGE_MODEL: string;
    // Test-only: set by vitest.worker.config.ts for the migrations setup file.
    TEST_MIGRATIONS: import("cloudflare:test").D1Migration[];
    // Test-only: paths in public, set by vitest.worker.config.ts.
    TEST_PUBLIC_FILES: string[];
  }
}
