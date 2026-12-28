import {
  createExecutionContext,
  createScheduledController,
  waitOnExecutionContext,
} from "cloudflare:test";
import { env } from "cloudflare:workers";
import { afterEach, describe, expect, test, vi } from "vitest";
import handler, { app as worker } from "./worker.tsx";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isfree.se", () => {
  describe("GET /", () => {
    test("returns 200", async () => {
      const res = await worker.request("/", {}, env);
      expect(res.status).toBe(200);
    });

    test("can be cached for five minutes", async () => {
      const res = await worker.request("/", {}, env);
      expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    });

    test("has a title", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).toContain(
        "<title>Kolla snabbt om en svensk .se-domän är ledig! | isfree.se</title>",
      );
    });

    test("has a header", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).toContain('<h1 class="title">isfree.se</h1>');
    });

    test("only links to icons and other static files that exist", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      const linkedFiles = [
        ...body.matchAll(/<link [^>]*href="\/([^"]+)"/g),
      ].map(([, file]) => file);
      expect(linkedFiles).toContain("apple-touch-icon.png");
      expect(env.TEST_PUBLIC_FILES).toEqual(
        expect.arrayContaining(linkedFiles),
      );
    });

    test("is preventing the trunkver from being snippeted", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).toContain(
        '<div class="footer__version" data-nosnippet="true">',
      );
    });

    test("shows three trending words", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).toContain("Just nu i nyheterna");
      expect(body.match(/class="[^"]*\btrending__item\b/g)).toHaveLength(3);
      expect(body).toContain('href="/inspiration/just-nu"');
    });

    test("hides the trending section when no words are published", async () => {
      await env.DB.prepare("DELETE FROM words").run();

      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).not.toContain("Just nu i nyheterna");
    });

    test("shows nine words from the latest nyordslista", async () => {
      const res = await worker.request("/", {}, env);
      const body = await res.text();
      expect(body).toContain("Nyord 2026");
      expect(body.match(/class="[^"]*\bnyord__item\b/g)).toHaveLength(9);
      expect(body).toContain('href="/inspiration/nyord"');
    });
  });

  describe("GET /domain without .se suffix", () => {
    const expectRedirect = (res: Response, location: string) => {
      expect(res.status).toBe(301);
      expect(res.headers.get("Location")).toBe(location);
    };

    test("redirects /example to /example.se", async () => {
      const res = await worker.request("/example", {}, env);
      expectRedirect(res, "/example.se");
    });

    test("redirects endingwithse to /endingwithse.se", async () => {
      const res = await worker.request("/endingwithse", {}, env);
      expectRedirect(res, "/endingwithse.se");
    });

    test("redirects /some.example to /some.example.se", async () => {
      const res = await worker.request("/some.example", {}, env);
      expectRedirect(res, "/some.example.se");
    });

    test("redirects /åäö to the URI encoded /%C3%A5%C3%A4%C3%B6.se", async () => {
      const res = await worker.request("/åäö", {}, env);
      expectRedirect(res, "/%C3%A5%C3%A4%C3%B6.se");
    });

    test("redirects /🙊🙈🙉 to the URI encoded /%F0%9F%99%8A%F0%9F%99%88%F0%9F%99%89.se", async () => {
      const res = await worker.request("/🙊🙈🙉", {}, env);
      expectRedirect(res, "/%F0%9F%99%8A%F0%9F%99%88%F0%9F%99%89.se");
    });

    test("404 on /some/example", async () => {
      const res = await worker.request("/some/example", {}, env);
      expect(res.status).toBe(404);
    });
  });

  describe("GET with a trailing slash", () => {
    const expectRedirect = (res: Response, location: string) => {
      expect(res.status).toBe(301);
      expect(res.headers.get("Location")).toBe(location);
    };

    test("redirects /example/ to /example", async () => {
      const res = await worker.request("/example/", {}, env);
      expectRedirect(res, "http://localhost/example");
    });

    test("redirects /example.se/ to /example.se", async () => {
      const res = await worker.request("/example.se/", {}, env);
      expectRedirect(res, "http://localhost/example.se");
    });

    test("redirects /inspiration/nyord/ to /inspiration/nyord", async () => {
      const res = await worker.request("/inspiration/nyord/", {}, env);
      expectRedirect(res, "http://localhost/inspiration/nyord");
    });
  });

  describe("GET /domain.se with .se suffix", () => {
    const mockIisApi = (
      responseFactory: (url: URL) => Response | undefined,
    ) => {
      vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
        const request = new Request(input, init);
        const url = new URL(request.url);

        if (url.origin !== "http://free.iis.se" || url.pathname !== "/free") {
          throw new Error(`No mock found for ${request.method} ${request.url}`);
        }

        const response = responseFactory(url);
        if (!response) {
          throw new Error(`No mock found for ${request.method} ${request.url}`);
        }

        return Promise.resolve(response);
      });
    };

    const mockResponse = (idnEncodedDomain: string, status: Status) => {
      const domainStatus = status.toLowerCase();
      mockIisApi((url) => {
        if (url.searchParams.get("q") !== idnEncodedDomain) {
          return undefined;
        }

        return new Response(`${domainStatus} ${idnEncodedDomain}`, {
          status: 200,
        });
      });
    };

    const expectDomainTitle = (body: string, domain: string) => {
      expect(body).toContain(`<title>Är ${domain} ledig? | isfree.se</title>`);
    };

    const expectFreeDomainPage = async (res: Response, domain: string) => {
      expect(res.status).toBe(200);
      const body = await res.text();

      expect(body).toContain(
        `<h1 class="title"><span data-nosnippet="true"><span class="url-nolink">${domain}</span> är ledig!</span></h1>`,
      );
      expectDomainTitle(body, domain);
    };

    const expectOccupiedDomainPage = async (res: Response, domain: string) => {
      expect(res.status).toBe(200);
      const body = await res.text();

      expect(body).toContain(
        `<h1 class="title"><span data-nosnippet="true"><span class="url-nolink">${domain}</span> är upptagen!</span></h1>`,
      );
      expectDomainTitle(body, domain);
    };

    const expectNotValidDomainPage = async (res: Response, domain: string) => {
      expect(res.status).toBe(200);
      const body = await res.text();

      expect(body).toContain(
        `<h1 class="title"><span data-nosnippet="true"><span class="url-nolink">${domain}</span> är inte ett giltigt domännamn!</span></h1>`,
      );
      expectDomainTitle(body, domain);
    };

    test("returns a lookup page for example.se", async () => {
      mockResponse("example.se", "FREE");
      const res = await worker.request("/example.se", {}, env);
      await expectFreeDomainPage(res, "example.se");
    });

    test("returns a lookup page for some.example.se", async () => {
      mockResponse("some.example.se", "NOT_VALID");
      const res = await worker.request("/some.example.se", {}, env);
      await expectNotValidDomainPage(res, "some.example.se");
    });

    test("returns a lookup page for åäö.se", async () => {
      mockResponse("xn--4cab6c.se", "OCCUPIED");
      const res = await worker.request("/åäö.se", {}, env);
      await expectOccupiedDomainPage(res, "åäö.se");
    });

    test("returns a lookup page for 😁.se", async () => {
      mockResponse("xn--f28h.se", "NOT_VALID");
      const res = await worker.request("/😁.se", {}, env);
      await expectNotValidDomainPage(res, "😁.se");
    });

    test.each<Status>(["FREE", "OCCUPIED"])(
      "has a meta description that does not reveal the result when the status is %s",
      async (status) => {
        mockResponse("example.se", status);
        const res = await worker.request("/example.se", {}, env);
        expect(await res.text()).toContain(
          '<meta name="description" content="Se direkt om example.se är ledig att registrera eller redan upptagen."/>',
        );
      },
    );

    test("404 on /example.se/something", async () => {
      const res = await worker.request("/example.se/something", {}, env);
      expect(res.status).toBe(404);
    });

    describe("indexing in search engines", () => {
      test("random domain cannot be indexed", async () => {
        mockResponse("some-random-domain.se", "FREE");
        const res = await worker.request("/some-random-domain.se", {}, env);
        const body = await res.text();

        expect(body).toContain(
          '<meta name="robots" content="noindex, follow"/>',
        );
      });

      test("example.se can be indexed", async () => {
        mockResponse("example.se", "OCCUPIED");
        const res = await worker.request("/example.se", {}, env);
        const body = await res.text();

        expect(body).toContain('<meta name="robots" content="index, follow"/>');
      });

      test("isfree.se can be indexed", async () => {
        mockResponse("isfree.se", "OCCUPIED");
        const res = await worker.request("/isfree.se", {}, env);
        const body = await res.text();

        expect(body).toContain('<meta name="robots" content="index, follow"/>');
      });

      test("ledig-doman.se can be indexed", async () => {
        mockResponse("ledig-doman.se", "FREE");
        const res = await worker.request("/ledig-doman.se", {}, env);
        const body = await res.text();

        expect(body).toContain('<meta name="robots" content="index, follow"/>');
      });

      test("🦄.se can be indexed", async () => {
        mockResponse("xn--3s9h.se", "NOT_VALID");
        const res = await worker.request("/🦄.se", {}, env);
        const body = await res.text();

        expect(body).toContain('<meta name="robots" content="index, follow"/>');
      });

      test("umarell.se from nyord2024 can be indexed", async () => {
        mockResponse("umarell.se", "FREE");
        const res = await worker.request("/umarell.se", {}, env);
        const body = await res.text();

        expect(body).toContain('<meta name="robots" content="index, follow"/>');
      });
    });

    test("gives an error page on a 404 from free.iis.se API", async () => {
      mockIisApi((url) => {
        if (url.searchParams.get("q") !== "example.se") {
          return undefined;
        }

        return new Response("Not found", { status: 404 });
      });
      const res = await worker.request("/example.se", {}, env);

      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toContain(
        `<h1 class="title"><span data-nosnippet="true"><span class="url-nolink">example.se</span> är inte ett giltigt domännamn!</span></h1>`,
      );
    });

    test("gives an error page on a broken response from free.iis.se API", async () => {
      mockIisApi((url) => {
        if (url.searchParams.get("q") !== "example.se") {
          return undefined;
        }

        return new Response("<completely broken response>", { status: 200 });
      });
      const res = await worker.request("/example.se", {}, env);

      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toContain(
        `<h1 class="title"><span data-nosnippet="true"><span class="url-nolink">example.se</span> är inte ett giltigt domännamn!</span></h1>`,
      );
    });
  });

  describe("GET /search/domain", () => {
    test("redirects ?domain=example to /example.se", async () => {
      const url = "/search/domain?domain=example";
      const res = await worker.request(url, {}, env);
      expect(res.status).toBe(301);
      expect(res.headers.get("Location")).toBe("/example.se");
    });
  });

  describe("GET /sitemap.xml", () => {
    test("returns 200", async () => {
      const res = await worker.request("/sitemap.xml", {}, env);
      expect(res.status).toBe(200);
    });

    test("returns XML content type", async () => {
      const res = await worker.request("/sitemap.xml", {}, env);
      expect(res.headers.get("Content-Type")).toBe("application/xml");
    });

    test("contains example.se in the sitemap", async () => {
      const res = await worker.request("/sitemap.xml", {}, env);
      const body = await res.text();
      expect(body).toContain("<loc>https://isfree.se/example.se</loc>");
    });

    test("contains the nyord page in the sitemap", async () => {
      const res = await worker.request("/sitemap.xml", {}, env);
      const body = await res.text();
      expect(body).toContain("<loc>https://isfree.se/inspiration/nyord</loc>");
    });

    test("contains the just nu page in the sitemap", async () => {
      const res = await worker.request("/sitemap.xml", {}, env);
      const body = await res.text();
      expect(body).toContain(
        "<loc>https://isfree.se/inspiration/just-nu</loc>",
      );
    });
  });

  describe("GET /inspiration/just-nu", () => {
    test("returns 200", async () => {
      const res = await worker.request("/inspiration/just-nu", {}, env);
      expect(res.status).toBe(200);
    });

    test("has a title", async () => {
      const res = await worker.request("/inspiration/just-nu", {}, env);
      const body = await res.text();
      expect(body).toContain(
        "<title>Ord från nyheterna som .se-domäner | isfree.se</title>",
      );
    });

    test("lists every published word from the database", async () => {
      const published = await env.DB.prepare(
        "SELECT COUNT(*) AS count FROM words WHERE status = 'published' AND blocked = 0",
      ).first<{ count: number }>();

      const res = await worker.request("/inspiration/just-nu", {}, env);
      const body = await res.text();
      expect(published?.count).toBeGreaterThan(0);
      expect(body.match(/class="[^"]*\btrending__item\b/g)).toHaveLength(
        published?.count ?? -1,
      );
    });

    test("lists only the latest run's words", async () => {
      await env.DB.prepare(
        "INSERT INTO words (word, reason, url, source, run_date, status) VALUES ('nyareord', 'Från veckans körning.', 'https://www.dn.se/n/', 'DN', '2026-12-27', 'published')",
      ).run();

      const res = await worker.request("/inspiration/just-nu", {}, env);
      const body = await res.text();
      expect(body.match(/class="[^"]*\btrending__item\b/g)).toHaveLength(1);
      expect(body).toContain("nyareord.se");
      expect(body).toContain("27 december 2026");
    });

    test("leaves out rejected and blocked words", async () => {
      await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO words (word, reason, url, source, run_date, status, judge_reason) VALUES ('avvisadord', 'Avvisad.', 'https://www.dn.se/a/', 'DN', '2026-12-20', 'rejected', 'Concerns crime')",
        ),
        env.DB.prepare(
          "INSERT INTO words (word, reason, url, source, run_date, status, blocked) VALUES ('blockeratord', 'Blockerad.', 'https://www.dn.se/b/', 'DN', '2026-12-20', 'published', 1)",
        ),
      ]);

      const res = await worker.request("/inspiration/just-nu", {}, env);
      const body = await res.text();
      expect(body).not.toContain("avvisadord");
      expect(body).not.toContain("blockeratord");
    });
  });

  describe("GET /inspiration/nyord", () => {
    test("returns 200", async () => {
      const res = await worker.request("/inspiration/nyord", {}, env);
      expect(res.status).toBe(200);
    });

    test("has a title", async () => {
      const res = await worker.request("/inspiration/nyord", {}, env);
      const body = await res.text();
      expect(body).toContain(
        "<title>Nyord som .se-domäner, år för år | isfree.se</title>",
      );
    });

    test("is indexable", async () => {
      const res = await worker.request("/inspiration/nyord", {}, env);
      const body = await res.text();
      expect(body).toContain('<meta name="robots" content="index, follow"/>');
    });
  });

  describe("scheduled", () => {
    test("runs the news words pipeline and stores the result", async () => {
      vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
        const url = String(input);
        if (!url.includes("/interactions")) {
          return new Response(
            `<rss><item><title>Regnig jul</title><link>https://www.svt.se/jul/</link></item></rss>`,
          );
        }
        const { model } = JSON.parse(String(init?.body));
        const json =
          model === env.GENERATOR_MODEL
            ? {
                words: [
                  {
                    word: "regnjul",
                    reason: "Grått och regnigt i söder.",
                    article_url: "https://www.svt.se/jul/",
                  },
                ],
              }
            : {
                verdicts: [{ word: "regnjul", approve: true, why: "Weather" }],
              };
        return Response.json({
          steps: [
            {
              type: "model_output",
              content: [{ type: "text", text: JSON.stringify(json) }],
            },
          ],
        });
      });

      const controller = createScheduledController({
        scheduledTime: new Date("2026-12-28T05:00:00Z"),
        cron: "0 5 * * 1",
      });
      const ctx = createExecutionContext();
      await handler.scheduled(controller, env, ctx);
      await waitOnExecutionContext(ctx);

      const row = await env.DB.prepare(
        "SELECT status, run_date, source FROM words WHERE word = 'regnjul'",
      ).first();
      expect(row).toEqual({
        status: "published",
        run_date: "2026-12-28",
        source: "SVT",
      });
    });
  });
});
