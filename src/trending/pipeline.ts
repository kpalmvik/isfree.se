import { allMostRecentFirst as allNyordYears } from "../components/nyord-data";
import {
  getAllWords,
  getUsedArticles,
  type StoredWord,
  saveWords,
} from "../trending-store";
import {
  type GeminiConfig,
  generateCandidates,
  judgeCandidates,
} from "./gemini";
import { fetchHeadlines } from "./rss";
import { checkCandidates, type Dropped } from "./rules";

export interface NewsWordsDeps {
  db: D1Database;
  fetch: typeof fetch;
  gemini: GeminiConfig;
  generatorModel: string;
  judgeModel: string;
  now: Date;
}

export interface NewsWordsSummary {
  runDate: string;
  headlines: number;
  failedFeeds: string[];
  candidates: number;
  dropped: Dropped[];
  published: string[];
  rejected: Dropped[];
}

const nyordWords = allNyordYears.flatMap(({ words }) => words);

// RSS -> generator -> rules in code -> judge -> D1.
// Any error before saving leaves the table untouched.
export const runNewsWords = async ({
  db,
  fetch: fetchFn,
  gemini,
  generatorModel,
  judgeModel,
  now,
}: NewsWordsDeps): Promise<NewsWordsSummary> => {
  const runDate = now.toISOString().slice(0, 10);
  const { headlines, failedFeeds } = await fetchHeadlines(fetchFn, now);

  const candidates = await generateCandidates(
    gemini,
    generatorModel,
    headlines,
    runDate,
  );
  const existing = new Set([...(await getAllWords(db)), ...nyordWords]);
  const { accepted, dropped } = checkCandidates(
    candidates,
    new Set(headlines.map(({ link }) => link)),
    existing,
    await getUsedArticles(db),
  );

  const verdicts = accepted.length
    ? await judgeCandidates(gemini, judgeModel, accepted)
    : new Map();

  // Fail closed: a word without a verdict is not published.
  const words: StoredWord[] = accepted.map((item) => {
    const verdict = verdicts.get(item.word);
    return verdict?.approve
      ? { ...item, status: "published", judgeReason: verdict.why }
      : {
          ...item,
          status: "rejected",
          judgeReason: verdict?.why ?? "No verdict from the judge",
        };
  });
  await saveWords(db, words, runDate);

  return {
    runDate,
    headlines: headlines.length,
    failedFeeds,
    candidates: candidates.length,
    dropped,
    published: words
      .filter(({ status }) => status === "published")
      .map(({ word }) => word),
    rejected: words
      .filter(({ status }) => status === "rejected")
      .map(({ word, judgeReason }) => ({ word, why: judgeReason })),
  };
};
