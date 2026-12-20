import type { TrendingItem } from "./components/Trending";

// Published, non-blocked words, newest run first.
export const getPublishedWords = async (
  db: D1Database,
): Promise<TrendingItem[]> => {
  const { results } = await db
    .prepare(
      `SELECT word, reason, url, source FROM words
       WHERE status = 'published' AND blocked = 0
       ORDER BY run_date DESC, word`,
    )
    .all<TrendingItem>();

  return results;
};
