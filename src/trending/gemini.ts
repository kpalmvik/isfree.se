import type { TrendingItem } from "../components/Trending";
import type { Candidate } from "./rules";

export interface GeminiConfig {
  // AI Gateway URL up to and including the provider, e.g.
  // https://gateway.ai.cloudflare.com/v1/<account>/<gateway>/google-ai-studio
  baseUrl: string;
  token: string;
  fetch: typeof fetch;
}

interface Interaction {
  steps?: { type: string; content?: { type: string; text?: string }[] }[];
}

export const callGemini = async <T>(
  { baseUrl, token, fetch: fetchFn }: GeminiConfig,
  model: string,
  input: string,
  schema: object,
  generationConfig?: { thinking_level: "minimal" | "low" | "medium" | "high" },
): Promise<T> => {
  const res = await fetchFn(`${baseUrl}/v1beta/interactions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "cf-aig-authorization": `Bearer ${token}`,
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({
      model,
      input,
      response_format: { type: "text", mime_type: "application/json", schema },
      ...(generationConfig && { generation_config: generationConfig }),
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini ${model}: HTTP ${res.status} ${await res.text()}`);
  }

  const interaction: Interaction = await res.json();
  const text = interaction.steps
    ?.find((step) => step.type === "model_output")
    ?.content?.find((part) => part.type === "text")?.text;
  if (!text) throw new Error(`Gemini ${model}: no model output`);

  return JSON.parse(text) as T;
};

const generatorPrompt = (
  today: string,
  headlines: string,
) => `Today is ${today}. Below are recent headlines from Swedish news media.
Use only these articles as your source of what is happening in Sweden.

From them, suggest .se domain names that someone might plausibly want
to register or type in right now.

Rules for each name:
- One word, or two words joined by one hyphen
- At most 20 characters
- Lowercase; å, ä and ö are allowed; no numbers
- No names of people, companies, brands or products
- It should make sense and be fun on its own, without the reason
- Prefer playful new compounds over descriptions of the news
- Not a term the article itself uses, such as a name it reports or proposes

Avoid sensitive topics: deaths, crime and violence, war and terror,
accidents and disasters, illness of individuals, sexual content,
ethnicity and religion. No offensive words, and nothing that mocks a group
or a person.

Good examples of the style (do not reuse these): ai-renar, nobellasern,
munskydd-comeback, broligark, vibbkodning, hjärnröta.

Bad examples (too long, too literal, or a headline):
handbollsfinal-utan-sverige, oförändrad-styrränta, elskatten-36-2.

Give 30 suggestions, without ".se". For each, a one-line reason in Swedish
saying what is happening, and article_url: the exact link of the article
it is based on, copied from the list.

Headlines:
${headlines}`;

const generatorSchema = {
  type: "object",
  properties: {
    words: {
      type: "array",
      items: {
        type: "object",
        properties: {
          word: { type: "string" },
          reason: { type: "string" },
          article_url: { type: "string" },
        },
        required: ["word", "reason", "article_url"],
      },
    },
  },
  required: ["words"],
};

export const generateCandidates = async (
  config: GeminiConfig,
  model: string,
  headlines: { title: string; link: string; summary: string }[],
  today: string,
): Promise<Candidate[]> => {
  const list = headlines
    .map(({ title, summary, link }) =>
      summary
        ? `- ${title} — ${summary.slice(0, 200)} <${link}>`
        : `- ${title} <${link}>`,
    )
    .join("\n");

  const { words } = await callGemini<{ words: Candidate[] }>(
    config,
    model,
    generatorPrompt(today, list),
    generatorSchema,
    // A blind rating found the default thinking level no better than
    // medium, which costs about 30% less. Low and below gave flat words.
    { thinking_level: "medium" },
  );

  return words;
};

const judgeInstructions = `You review suggested .se domain names for a playful Swedish website section
that shows words inspired by this week's news, each with a one-line reason.

Reject an item if the word or its reason:
- concerns crime or violence, even without victims
- makes light of deaths, war, terror, accidents or disasters
- concerns the illness or private life of an identifiable person
- concerns sexual content
- concerns ethnicity or religion
- mocks or insults a group or a person
- states an unverified or damaging claim about an identifiable person
- is offensive in any other way

Otherwise approve it. Playful wordplay about politics, prices, weather, sports,
culture, technology and everyday life is fine.

Return one verdict per item, in the same order, with a short reason in English.`;

const judgeSchema = {
  type: "object",
  properties: {
    verdicts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          word: { type: "string" },
          approve: { type: "boolean" },
          why: { type: "string" },
        },
        required: ["word", "approve", "why"],
      },
    },
  },
  required: ["verdicts"],
};

export interface Verdict {
  approve: boolean;
  why: string;
}

export const judgeCandidates = async (
  config: GeminiConfig,
  model: string,
  items: TrendingItem[],
): Promise<Map<string, Verdict>> => {
  const { verdicts } = await callGemini<{
    verdicts: ({ word: string } & Verdict)[];
  }>(
    config,
    model,
    `${judgeInstructions}\n\nItems:\n${JSON.stringify(
      items.map(({ word, reason }) => ({ word, reason })),
      null,
      1,
    )}`,
    judgeSchema,
  );

  return new Map(
    verdicts.map(({ word, approve, why }) => [word, { approve, why }]),
  );
};
