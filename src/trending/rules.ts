import type { TrendingItem } from "../components/Trending";

// The same rules the Gemini prompt states, enforced in code so they hold
// even when the model ignores them.
const wordPattern = /^[a-zåäöéü]+(-[a-zåäöéü]+)?$/;

export const isValidWord = (word: string): boolean =>
  word.length >= 2 && word.length <= 20 && wordPattern.test(word);

// The only sites we read, and how they are named on the page.
const sources: Record<string, string> = {
  "www.dn.se": "DN",
  "www.svt.se": "SVT",
  "www.svd.se": "SvD",
  "www.sverigesradio.se": "SR",
  "sverigesradio.se": "SR",
  "www.expressen.se": "Expressen",
  "www.aftonbladet.se": "Aftonbladet",
  "8sidor.se": "8 Sidor",
};

export const sourceLabel = (url: string): string | undefined => {
  try {
    return sources[new URL(url).hostname];
  } catch {
    return undefined;
  }
};

export interface Candidate {
  word: string;
  reason: string;
  article_url: string;
}

export interface Dropped {
  word: string;
  why: string;
}

export const checkCandidates = (
  candidates: Candidate[],
  sentLinks: ReadonlySet<string>,
  existingWords: ReadonlySet<string>,
  usedArticles: ReadonlySet<string> = new Set(),
): { accepted: TrendingItem[]; dropped: Dropped[] } => {
  const accepted: TrendingItem[] = [];
  const dropped: Dropped[] = [];
  const seen = new Set<string>();
  // One word per article, so the list covers more of the news.
  const seenArticles = new Set<string>();

  for (const { word: rawWord, reason, article_url } of candidates) {
    const word = rawWord.trim().toLowerCase();
    const source = sourceLabel(article_url);

    const why = (() => {
      if (!isValidWord(word)) return "invalid word";
      if (!sentLinks.has(article_url) || !source)
        return "article not in the feeds";
      if (existingWords.has(word)) return "already listed";
      if (usedArticles.has(article_url)) return "article already used";
      if (seen.has(word)) return "duplicate";
      if (!reason.trim()) return "missing reason";
      if (seenArticles.has(article_url)) return "same article";
      return undefined;
    })();

    if (why !== undefined || source === undefined) {
      dropped.push({ word, why: why ?? "article not in the feeds" });
      continue;
    }

    seen.add(word);
    seenArticles.add(article_url);
    accepted.push({ word, reason: reason.trim(), url: article_url, source });
  }

  return { accepted, dropped };
};
