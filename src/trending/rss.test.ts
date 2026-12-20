import { describe, expect, test } from "vitest";
import { fetchHeadlines, parseFeed } from "./rss.ts";

const rss = `<?xml version="1.0"?><rss version="2.0"><channel>
<title>DN</title><link>https://www.dn.se/</link>
<item>
  <title><![CDATA[Trafikverket sålde lok för 150 000 – hyrdes tillbaka]]></title>
  <link>https://www.dn.se/ekonomi/lok/</link>
  <description><![CDATA[<p>Trafikverket sålde sin gamla snöslunga &amp; hyrde tillbaka den.</p>]]></description>
  <pubDate>Fri, 18 Dec 2026 10:00:00 +0100</pubDate>
</item>
<item>
  <title>Gammal nyhet</title>
  <link>https://www.dn.se/gammal/</link>
  <pubDate>Mon, 01 Jun 2026 10:00:00 +0200</pubDate>
</item>
</channel></rss>`;

const atom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
<entry>
  <title>Män och förkylning</title>
  <link href="https://www.sverigesradio.se/artikel/1" />
  <summary>En virolog svarar.</summary>
  <updated>2026-12-19T08:00:00Z</updated>
</entry>
</feed>`;

const now = new Date("2026-12-20T05:00:00Z");

describe("parseFeed", () => {
  test("reads RSS items, decoding CDATA, tags and entities", () => {
    const [item] = parseFeed(rss);

    expect(item).toEqual({
      title: "Trafikverket sålde lok för 150 000 – hyrdes tillbaka",
      link: "https://www.dn.se/ekonomi/lok/",
      summary: "Trafikverket sålde sin gamla snöslunga & hyrde tillbaka den.",
      date: new Date("2026-12-18T09:00:00Z"),
    });
  });

  test("reads Atom entries", () => {
    expect(parseFeed(atom)).toEqual([
      {
        title: "Män och förkylning",
        link: "https://www.sverigesradio.se/artikel/1",
        summary: "En virolog svarar.",
        date: new Date("2026-12-19T08:00:00Z"),
      },
    ]);
  });
});

describe("fetchHeadlines", () => {
  const feeds = ["https://feeds.test/dn", "https://feeds.test/sr"];

  test("returns recent, unique headlines from every feed", async () => {
    const fakeFetch = async (input: RequestInfo | URL) =>
      new Response(String(input).endsWith("/dn") ? rss + rss : atom);

    const { headlines, failedFeeds } = await fetchHeadlines(
      fakeFetch as typeof fetch,
      now,
      feeds,
    );

    expect(headlines.map((h) => h.link)).toEqual([
      "https://www.dn.se/ekonomi/lok/",
      "https://www.sverigesradio.se/artikel/1",
    ]);
    expect(failedFeeds).toEqual([]);
  });

  test("skips feeds that fail", async () => {
    const fakeFetch = async (input: RequestInfo | URL) => {
      if (String(input).endsWith("/dn")) throw new Error("network down");
      return new Response(atom);
    };

    const { headlines, failedFeeds } = await fetchHeadlines(
      fakeFetch as typeof fetch,
      now,
      feeds,
    );

    expect(headlines).toHaveLength(1);
    expect(failedFeeds).toEqual(["https://feeds.test/dn"]);
  });

  test("throws when no feed gives any headline", async () => {
    const fakeFetch = async () => new Response("Not found", { status: 404 });

    await expect(
      fetchHeadlines(fakeFetch as typeof fetch, now, feeds),
    ).rejects.toThrow("No headlines");
  });
});
