type Status = "FREE" | "NOT_VALID" | "OCCUPIED";

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    // Test-only: set by vitest.worker.config.ts for the migrations setup file.
    TEST_MIGRATIONS: import("cloudflare:test").D1Migration[];
  }
}
