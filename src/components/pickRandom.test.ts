import { describe, expect, test } from "vitest";
import pickRandom from "./pickRandom.ts";

const list = ["a", "b", "c", "d", "e"];

describe("pickRandom", () => {
  test("picks n distinct items from the list", () => {
    const picked = pickRandom(list, 3);

    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
    for (const item of picked) expect(list).toContain(item);
  });

  test("returns every item when n is larger than the list", () => {
    expect(pickRandom(list, 10).sort()).toEqual(list);
  });

  test("uses the given random function", () => {
    const alwaysLast = () => 0.99;

    expect(pickRandom(list, 2, alwaysLast)).toEqual(["e", "a"]);
  });

  test("does not change the original list", () => {
    pickRandom(list, 3);

    expect(list).toEqual(["a", "b", "c", "d", "e"]);
  });
});
