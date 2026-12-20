// Swedish news feeds the news-word pipeline reads. Their sites must also be
// in the source allowlist in rules.ts.
export const FEEDS = [
  "https://www.svt.se/rss.xml",
  "https://www.svt.se/kultur/rss.xml",
  "https://www.svt.se/sport/rss.xml",
  "https://api.sr.se/api/rss/program/83",
  "https://www.dn.se/rss/",
  "https://www.svd.se/feed/articles.rss",
  "https://feeds.expressen.se/nyheter/",
  "https://rss.aftonbladet.se/rss2/small/pages/sections/senastenytt/",
  "https://8sidor.se/feed/",
];

export interface Headline {
  title: string;
  link: string;
  summary: string;
  date?: Date;
}

const decode = (text: string) =>
  text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const tag = (block: string, name: string) =>
  block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1];

// Feeds are simple and trusted enough for a regex reader; there is no
// DOMParser in Workers.
export const parseFeed = (xml: string): Headline[] => {
  const headlines: Headline[] = [];

  for (const block of xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? []) {
    const link = decode(
      tag(block, "link") ?? block.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? "",
    );
    const title = decode(tag(block, "title") ?? "");
    if (!title || !link.startsWith("http")) continue;

    const rawDate =
      tag(block, "pubDate") ?? tag(block, "updated") ?? tag(block, "published");
    const date = rawDate ? new Date(decode(rawDate)) : undefined;

    headlines.push({
      title,
      link,
      summary: decode(tag(block, "description") ?? tag(block, "summary") ?? ""),
      ...(date && !Number.isNaN(date.getTime()) ? { date } : {}),
    });
  }

  return headlines;
};

const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

export const fetchHeadlines = async (
  fetchFn: typeof fetch,
  now: Date,
  feeds: readonly string[] = FEEDS,
): Promise<{ headlines: Headline[]; failedFeeds: string[] }> => {
  const failedFeeds: string[] = [];
  const results = await Promise.all(
    feeds.map(async (feed) => {
      try {
        const res = await fetchFn(feed, {
          headers: { "user-agent": "isfree.se news words" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return parseFeed(await res.text());
      } catch {
        failedFeeds.push(feed);
        return [];
      }
    }),
  );

  const seen = new Set<string>();
  const headlines = results
    .flat()
    .filter((h) => !h.date || now.getTime() - h.date.getTime() <= MAX_AGE_MS)
    .filter((h) => !seen.has(h.link) && Boolean(seen.add(h.link)));

  if (headlines.length === 0) {
    throw new Error(`No headlines from ${feeds.length} feeds`);
  }

  return { headlines, failedFeeds };
};
