import { isValidWord } from "./rules.ts";

// SQL for the "Block word" workflow. `wrangler d1 execute` takes no bound
// parameters, so the word is checked with the pipeline's own word rule
// (letters and at most one hyphen) before it is put in the statement.
export const blockWordSql = (input: string): string => {
  const word = input.normalize("NFC").trim().toLowerCase();
  if (!isValidWord(word)) {
    throw new Error(`Not a valid word: ${JSON.stringify(input)}`);
  }

  return `UPDATE words SET blocked = 1 WHERE word = '${word}'`;
};
