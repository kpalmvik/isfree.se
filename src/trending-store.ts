import type { TrendingItem } from "./components/Trending";

export interface LatestRun {
  runDate?: string;
  items: TrendingItem[];
}

// Published, non-blocked words from the latest run that published any, and
// that run's date. Older runs stay in the table as history.
export const getLatestRun = async (db: D1Database): Promise<LatestRun> => {
  const { results } = await db
    .prepare(
      `SELECT word, reason, url, source, run_date FROM words
       WHERE status = 'published' AND blocked = 0
         AND run_date = (
           SELECT MAX(run_date) FROM words
           WHERE status = 'published' AND blocked = 0
         )
       ORDER BY word`,
    )
    .all<TrendingItem & { run_date: string }>();

  return {
    runDate: results[0]?.run_date,
    items: results.map(({ word, reason, url, source }) => ({
      word,
      reason,
      url,
      source,
    })),
  };
};

// Every word ever stored, whatever its status, so runs never repeat one.
export const getAllWords = async (db: D1Database): Promise<Set<string>> => {
  const { results } = await db
    .prepare("SELECT word FROM words")
    .all<{ word: string }>();

  return new Set(results.map(({ word }) => word));
};

// Every article any stored word came from, so runs never reuse one.
export const getUsedArticles = async (db: D1Database): Promise<Set<string>> => {
  const { results } = await db
    .prepare("SELECT DISTINCT url FROM words")
    .all<{ url: string }>();

  return new Set(results.map(({ url }) => url));
};

export interface StoredWord extends TrendingItem {
  status: "published" | "rejected";
  judgeReason: string;
}

export const saveWords = async (
  db: D1Database,
  words: StoredWord[],
  runDate: string,
): Promise<void> => {
  if (words.length === 0) return;

  const insert = db.prepare(
    `INSERT INTO words (word, reason, url, source, run_date, status, judge_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (word) DO NOTHING`,
  );

  await db.batch(
    words.map(({ word, reason, url, source, status, judgeReason }) =>
      insert.bind(word, reason, url, source, runDate, status, judgeReason),
    ),
  );
};
