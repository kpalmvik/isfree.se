import { describe, expect, test } from "vitest";
import { blockWordSql } from "./block.ts";

describe("blockWordSql", () => {
  test("sets blocked on the word", () => {
    expect(blockWordSql("ångerhyra")).toBe(
      "UPDATE words SET blocked = 1 WHERE word = 'ångerhyra'",
    );
  });

  test("normalizes the word the way the pipeline stores it", () => {
    // "Å" typed as A + combining ring, with stray spaces.
    expect(blockWordSql(" A\u030Angerhyra ")).toBe(
      "UPDATE words SET blocked = 1 WHERE word = 'ångerhyra'",
    );
  });

  test.each([
    ["a quote", "x'; DROP TABLE words; --"],
    ["a space", "två ord"],
    ["empty input", ""],
    ["a domain", "ångerhyra.se"],
  ])("refuses %s", (_, input) => {
    expect(() => blockWordSql(input)).toThrow("Not a valid word");
  });
});
