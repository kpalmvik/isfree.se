import { describe, expect, test } from "vitest";
import { checkCandidates, isValidWord, sourceLabel } from "./rules.ts";

describe("isValidWord", () => {
  test.each(["lokbumerang", "ai-renar", "glöggkarantän", "tv-slalom"])(
    "accepts %s",
    (word) => {
      expect(isValidWord(word)).toBe(true);
    },
  );

  test.each([
    ["too long", "handbollsfinalutansverige"],
    ["two hyphens", "ni-behöver-inte"],
    ["digits", "elskatten-36"],
    ["uppercase", "Lokbumerang"],
    ["spaces", "bad word"],
    ["leading hyphen", "-renar"],
    ["trailing hyphen", "renar-"],
    ["single letter", "a"],
  ])("rejects %s", (_, word) => {
    expect(isValidWord(word)).toBe(false);
  });
});

describe("sourceLabel", () => {
  test.each([
    ["https://www.dn.se/ekonomi/x/", "DN"],
    ["https://www.svt.se/nyheter/x", "SVT"],
    ["https://www.svd.se/a/x", "SvD"],
    ["https://www.sverigesradio.se/artikel/1", "SR"],
    ["https://www.expressen.se/nyheter/x", "Expressen"],
    ["https://www.aftonbladet.se/nyheter/a/x", "Aftonbladet"],
    ["https://8sidor.se/inrikes/x", "8 Sidor"],
  ])("labels %s as %s", (url, label) => {
    expect(sourceLabel(url)).toBe(label);
  });

  test("returns undefined for sites we don't read", () => {
    expect(sourceLabel("https://www.familjeliv.se/forum/x")).toBeUndefined();
    expect(sourceLabel("not a url")).toBeUndefined();
  });
});

describe("checkCandidates", () => {
  const sentLinks = new Set(["https://www.dn.se/a/", "https://www.svt.se/b/"]);
  const candidate = (word: string, article_url = "https://www.dn.se/a/") => ({
    word,
    reason: `Något hände med ${word}.`,
    article_url,
  });

  test("accepts valid candidates with a label for their source", () => {
    const { accepted, dropped } = checkCandidates(
      [
        candidate("lokbumerang"),
        candidate("slaskjul", "https://www.svt.se/b/"),
      ],
      sentLinks,
      new Set(),
    );

    expect(dropped).toEqual([]);
    expect(accepted).toEqual([
      {
        word: "lokbumerang",
        reason: "Något hände med lokbumerang.",
        url: "https://www.dn.se/a/",
        source: "DN",
      },
      {
        word: "slaskjul",
        reason: "Något hände med slaskjul.",
        url: "https://www.svt.se/b/",
        source: "SVT",
      },
    ]);
  });

  test("normalizes the word to trimmed lowercase", () => {
    const { accepted } = checkCandidates(
      [candidate(" Slaskjul ")],
      sentLinks,
      new Set(),
    );

    expect(accepted.map((c) => c.word)).toEqual(["slaskjul"]);
  });

  test("drops invalid words, unknown articles, known words and duplicates", () => {
    const { accepted, dropped } = checkCandidates(
      [
        candidate("elskatten-36-2"),
        candidate("påhittad", "https://www.dn.se/made-up/"),
        candidate("skibidi"),
        candidate("slaskjul"),
        candidate("slaskjul"),
        { word: "tomreason", reason: " ", article_url: "https://www.dn.se/a/" },
      ],
      sentLinks,
      new Set(["skibidi"]),
    );

    expect(accepted.map((c) => c.word)).toEqual(["slaskjul"]);
    expect(dropped).toEqual([
      { word: "elskatten-36-2", why: "invalid word" },
      { word: "påhittad", why: "article not in the feeds" },
      { word: "skibidi", why: "already listed" },
      { word: "slaskjul", why: "duplicate" },
      { word: "tomreason", why: "missing reason" },
    ]);
  });

  test("keeps one word per article and never reuses an earlier run's article", () => {
    const { accepted, dropped } = checkCandidates(
      [
        candidate("lokbumerang"),
        candidate("ångerhyra"),
        candidate("slaskjul", "https://www.svt.se/b/"),
      ],
      sentLinks,
      new Set(),
      new Set(["https://www.svt.se/b/"]),
    );

    expect(accepted.map((c) => c.word)).toEqual(["lokbumerang"]);
    expect(dropped).toEqual([
      { word: "ångerhyra", why: "same article" },
      { word: "slaskjul", why: "article already used" },
    ]);
  });
});
