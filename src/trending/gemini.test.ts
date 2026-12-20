import { describe, expect, test } from "vitest";
import {
  callGemini,
  type GeminiConfig,
  generateCandidates,
  judgeCandidates,
} from "./gemini.ts";

const interaction = (json: unknown) =>
  Response.json({
    status: "completed",
    steps: [
      { type: "thought" },
      {
        type: "model_output",
        content: [{ type: "text", text: JSON.stringify(json) }],
      },
    ],
  });

const config = (
  respond: (body: Record<string, unknown>) => Response,
  requests: { url: string; init: RequestInit }[] = [],
): GeminiConfig => ({
  baseUrl: "https://gateway.test/v1/acct/isfree-se/google-ai-studio",
  token: "test-token",
  fetch: (async (url: RequestInfo | URL, init: RequestInit = {}) => {
    requests.push({ url: String(url), init });
    return respond(JSON.parse(String(init.body)));
  }) as typeof fetch,
});

describe("callGemini", () => {
  test("posts to the Interactions API through the gateway", async () => {
    const requests: { url: string; init: RequestInit }[] = [];
    const schema = { type: "object" };

    const result = await callGemini(
      config(() => interaction({ ok: true }), requests),
      "gemini-helium",
      "Hej",
      schema,
    );

    expect(result).toEqual({ ok: true });
    const [{ url, init }] = requests;
    expect(url).toBe(
      "https://gateway.test/v1/acct/isfree-se/google-ai-studio/v1beta/interactions",
    );
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      "cf-aig-authorization": "Bearer test-token",
      "Api-Revision": "2026-05-20",
    });
    expect(JSON.parse(String(init.body))).toEqual({
      model: "gemini-helium",
      input: "Hej",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema,
      },
    });
  });

  test("throws on an HTTP error", async () => {
    await expect(
      callGemini(
        config(() => new Response("quota", { status: 429 })),
        "gemini-helium",
        "Hej",
        {},
      ),
    ).rejects.toThrow("Gemini gemini-helium: HTTP 429");
  });

  test("throws when there is no model output", async () => {
    await expect(
      callGemini(
        config(() => Response.json({ steps: [] })),
        "gemini-helium",
        "Hej",
        {},
      ),
    ).rejects.toThrow("no model output");
  });
});

describe("generateCandidates", () => {
  test("sends the headlines with their links and returns the words", async () => {
    const words = [
      {
        word: "lokbumerang",
        reason: "Trafikverket hyrde tillbaka snöslungan.",
        article_url: "https://www.dn.se/lok/",
      },
    ];
    let prompt = "";

    const result = await generateCandidates(
      config((body) => {
        prompt = String(body.input);
        return interaction({ words });
      }),
      "gemini-helium",
      [
        {
          title: "Trafikverket sålde lok",
          link: "https://www.dn.se/lok/",
          summary: "Snöslungan hyrdes tillbaka.",
        },
      ],
      "2026-12-20",
    );

    expect(result).toEqual(words);
    expect(prompt).toContain("Today is 2026-12-20.");
    expect(prompt).toContain(
      "- Trafikverket sålde lok — Snöslungan hyrdes tillbaka. <https://www.dn.se/lok/>",
    );
    expect(prompt).toContain("Avoid sensitive topics");
    expect(prompt).toContain("Not a term the article itself uses");
  });

  // Medium kept the blind-rated quality of the default for about 30% less.
  test("asks the generator to think at medium level", async () => {
    let generationConfig: unknown;

    await generateCandidates(
      config((body) => {
        generationConfig = body.generation_config;
        return interaction({ words: [] });
      }),
      "gemini-helium",
      [],
      "2026-12-20",
    );

    expect(generationConfig).toEqual({ thinking_level: "medium" });
  });
});

describe("judgeCandidates", () => {
  const items = [
    {
      word: "slaskjul",
      reason: "Regnig jul i söder.",
      url: "https://www.svt.se/a/",
      source: "SVT",
    },
    {
      word: "knivsommar",
      reason: "Fler knivdåd.",
      url: "https://www.dn.se/b/",
      source: "DN",
    },
  ];

  test("returns a verdict per word", async () => {
    const verdicts = await judgeCandidates(
      config(() =>
        interaction({
          verdicts: [
            { word: "slaskjul", approve: true, why: "Weather wordplay" },
            { word: "knivsommar", approve: false, why: "Violent crime" },
          ],
        }),
      ),
      "gemini-3.1-flash-lite",
      items,
    );

    expect(verdicts.get("slaskjul")).toEqual({
      approve: true,
      why: "Weather wordplay",
    });
    expect(verdicts.get("knivsommar")).toEqual({
      approve: false,
      why: "Violent crime",
    });
  });

  test("sends each word with its reason", async () => {
    let prompt = "";
    await judgeCandidates(
      config((body) => {
        prompt = String(body.input);
        return interaction({ verdicts: [] });
      }),
      "gemini-3.1-flash-lite",
      items,
    );

    expect(prompt).toContain('"word": "knivsommar"');
    expect(prompt).toContain('"reason": "Fler knivdåd."');
    expect(prompt).toContain("crime or violence");
  });
});
