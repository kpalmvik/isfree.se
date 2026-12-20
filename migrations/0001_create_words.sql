-- Words generated from Swedish news, one row per suggested .se name.
CREATE TABLE words (
  word TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  url TEXT NOT NULL,
  source TEXT NOT NULL,
  run_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('published', 'rejected')),
  judge_reason TEXT,
  blocked INTEGER NOT NULL DEFAULT 0
);
