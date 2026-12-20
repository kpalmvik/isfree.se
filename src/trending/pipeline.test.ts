import { env } from "cloudflare:workers";
import { describe, expect, test } from "vitest";
import { runNewsWords } from "./pipeline.ts";

const feed = `<rss><channel>
<item><title>Trafikverket sålde lok</title><link>https://www.dn.se/lok/</link>
<pubDate>Fri, 18 Dec 2026 10:00:00 +0100</pubDate></item>
<item><title>Regnig jul i söder</title><link>https://www.svt.se/jul/</link>
<pubDate>Sat, 19 Dec 2026 10:00:00 +0100</pubDate></item>
<item><title>Polisen jagar rånare</title><link>https://www.dn.se/ran/</link>
<pubDate>Sat, 19 Dec 2026 11:00:00 +0100</pubDate></item>
<item><title>Här blir det en vit jul</title><link>https://www.svd.se/a/8PBjww/har-blir-det-en-vit-jul-ovanligt-varmt?utm_medium=rss</link>
<pubDate>Sat, 19 Dec 2026 12:00:00 +0100</pubDate></item>
</channel></rss>`;

const interaction = (json: unknown) =>
  Response.json({
    steps: [
      {
        type: "model_output",
        content: [{ type: "text", text: JSON.stringify(json) }],
      },
    ],
  });

const candidates = [
  {
    word: "lokbumerang2",
    reason: "Ogiltigt ord.",
    article_url: "https://www.dn.se/lok/",
  },
  {
    word: "snöslungsretur",
    reason: "Trafikverket hyrde tillbaka snöslungan.",
    article_url: "https://www.dn.se/lok/",
  },
  {
    word: "slaskjul",
    reason: "Det redan publicerade ordet.",
    article_url: "https://www.svt.se/jul/",
  },
  {
    word: "regnjul",
    reason: "Grått och regnigt i söder.",
    article_url: "https://www.svt.se/jul/",
  },
  {
    word: "påhittad",
    reason: "Länken finns inte i flödena.",
    article_url: "https://www.dn.se/finns-inte/",
  },
  {
    word: "rånjakt",
    reason: "Polisen jagar rånare.",
    article_url: "https://www.dn.se/ran/",
  },
  {
    word: "lokånger",
    reason: "Samma artikel som snöslungsretur.",
    article_url: "https://www.dn.se/lok/",
  },
  {
    word: "vitjulsdröm",
    reason: "Artikeln användes redan för slaskjul.",
    article_url:
      "https://www.svd.se/a/8PBjww/har-blir-det-en-vit-jul-ovanligt-varmt?utm_medium=rss",
  },
];

const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (!url.includes("/interactions")) return new Response(feed);

  const { model } = JSON.parse(String(init?.body));
  if (model === "generator-model") return interaction({ words: candidates });

  // The judge rejects one word and forgets another (regnjul).
  return interaction({
    verdicts: [
      { word: "snöslungsretur", approve: true, why: "Harmless wordplay" },
      { word: "rånjakt", approve: false, why: "Concerns crime" },
    ],
  });
}) as typeof fetch;

const run = () =>
  runNewsWords({
    db: env.DB,
    fetch: fakeFetch,
    gemini: {
      baseUrl: "https://gateway.test/google-ai-studio",
      token: "test-token",
      fetch: fakeFetch,
    },
    generatorModel: "generator-model",
    judgeModel: "judge-model",
    now: new Date("2026-12-27T05:00:00Z"),
  });

const row = (word: string) =>
  env.DB.prepare(
    "SELECT word, reason, url, source, run_date, status, judge_reason FROM words WHERE word = ?",
  )
    .bind(word)
    .first();

describe("runNewsWords", () => {
  test("publishes approved words with their source", async () => {
    await run();

    expect(await row("snöslungsretur")).toEqual({
      word: "snöslungsretur",
      reason: "Trafikverket hyrde tillbaka snöslungan.",
      url: "https://www.dn.se/lok/",
      source: "DN",
      run_date: "2026-12-27",
      status: "published",
      judge_reason: "Harmless wordplay",
    });
  });

  test("stores rejected words with the judge's reason", async () => {
    await run();

    expect(await row("rånjakt")).toMatchObject({
      status: "rejected",
      judge_reason: "Concerns crime",
    });
  });

  test("rejects words the judge gives no verdict for", async () => {
    await run();

    expect(await row("regnjul")).toMatchObject({
      status: "rejected",
      judge_reason: "No verdict from the judge",
    });
  });

  test("does not store invalid, unverified or already listed words", async () => {
    await run();

    expect(await row("lokbumerang2")).toBeNull();
    expect(await row("påhittad")).toBeNull();
    expect(await row("slaskjul")).toMatchObject({ run_date: "2026-12-20" });
  });

  test("does not store a second word for an article, or reuse an earlier run's article", async () => {
    await run();

    expect(await row("lokånger")).toBeNull();
    expect(await row("vitjulsdröm")).toBeNull();
  });

  test("returns a summary of the run", async () => {
    const summary = await run();

    expect(summary).toEqual({
      runDate: "2026-12-27",
      headlines: 4,
      failedFeeds: [],
      candidates: 8,
      dropped: [
        { word: "lokbumerang2", why: "invalid word" },
        { word: "slaskjul", why: "already listed" },
        { word: "påhittad", why: "article not in the feeds" },
        { word: "lokånger", why: "same article" },
        { word: "vitjulsdröm", why: "article already used" },
      ],
      published: ["snöslungsretur"],
      rejected: [
        { word: "regnjul", why: "No verdict from the judge" },
        { word: "rånjakt", why: "Concerns crime" },
      ],
    });
  });
});
