import { Hono } from "hono";
import { jsxRenderer } from "hono/jsx-renderer";
import { trimTrailingSlash } from "hono/trailing-slash";
import Layout, { type Props as LayoutProps } from "./components/Layout";
import { allMostRecentFirst as allNyordYears } from "./components/nyord-data";
import pickRandom from "./components/pickRandom";
import Domain from "./pages/Domain";
import Index from "./pages/Index";
import InspirationJustNu from "./pages/InspirationJustNu";
import InspirationNyord from "./pages/InspirationNyord";
import seFreeLocal from "./seFreeLocal";
import { isIndexable, sitemapXml } from "./sitemap";
import { runNewsWords } from "./trending/pipeline";
import { getLatestRun } from "./trending-store";
import trunkver from "./trunkver.json";

declare module "hono" {
  interface ContextRenderer {
    // biome-ignore lint/style/useShorthandFunctionType: declaration merging into hono's ContextRenderer requires an interface, not a type alias
    (content: string | Promise<string>, props: LayoutProps): Response;
  }
}

const checkDomainStatus = async (domain: string) => {
  try {
    return await seFreeLocal(domain);
  } catch {
    return "NOT_VALID";
  }
};

export const app = new Hono<{ Bindings: Cloudflare.Env }>();

app.use(trimTrailingSlash());

app.get(
  "/*",
  jsxRenderer((props) => <Layout trunkver={trunkver.version} {...props} />),
);

app.get("/", async (c) => {
  const [latestNyord] = allNyordYears;
  const { items: trending } = await getLatestRun(c.env.DB);

  // Short, so a blocked word or new picks show up soon: browsers keep it, and
  // Cloudflare does not cache Worker HTML without Workers Cache.
  c.header("Cache-Control", "public, max-age=300");

  return c.render(
    <Index
      trending={pickRandom(trending, 3)}
      nyord={{
        year: latestNyord.year,
        words: pickRandom(latestNyord.words, 9),
      }}
    />,
    {},
  );
});

app.get("/inspiration/nyord", (c) =>
  c.render(<InspirationNyord />, {
    pageTitlePrefix: "Nyord som .se-domäner, år för år",
  }),
);

app.get("/inspiration/just-nu", async (c) =>
  c.render(<InspirationJustNu {...(await getLatestRun(c.env.DB))} />, {
    pageTitlePrefix: "Ord från nyheterna som .se-domäner",
  }),
);

app.get("/sitemap.xml", (c) =>
  c.body(sitemapXml(), { headers: { "Content-Type": "application/xml" } }),
);

app.get("/:domain{([^/]+[.]se)$}", async (c) => {
  const domain = c.req.param("domain");
  const status = await checkDomainStatus(domain);

  return c.render(<Domain domain={domain} status={status} />, {
    pageTitlePrefix: `Är ${domain} ledig?`,
    description: `Se direkt om ${domain} är ledig att registrera eller redan upptagen.`,
    noindex: !isIndexable(domain),
  });
});

app.get("/:domain{[^/]+}", (c) =>
  c.redirect(`/${encodeURIComponent(c.req.param("domain"))}.se`, 301),
);

app.get("/search/domain", (c) => {
  const domain = c.req.query("domain");

  return c.redirect(domain ? `/${encodeURIComponent(domain)}.se` : "/", 301);
});

// Every two weeks: generate news words from Swedish RSS and store them in D1.
const scheduled: ExportedHandlerScheduledHandler<Cloudflare.Env> = async (
  controller,
  env,
) => {
  const summary = await runNewsWords({
    db: env.DB,
    fetch,
    gemini: { baseUrl: env.AI_GATEWAY_URL, token: env.CF_AIG_TOKEN, fetch },
    generatorModel: env.GENERATOR_MODEL,
    judgeModel: env.JUDGE_MODEL,
    now: new Date(controller.scheduledTime),
  });
  console.log(JSON.stringify({ event: "news-words", ...summary }));
};

export default {
  fetch: app.fetch,
  scheduled,
} satisfies ExportedHandler<Cloudflare.Env>;
