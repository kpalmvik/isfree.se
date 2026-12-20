import { Hono } from "hono";
import { jsxRenderer } from "hono/jsx-renderer";
import { trimTrailingSlash } from "hono/trailing-slash";
import Layout, { type Props as LayoutProps } from "./components/Layout";
import { allMostRecentFirst as allNyordYears } from "./components/nyord-data";
import pickRandom from "./components/pickRandom";
import trendingItems from "./components/trending-data";
import Domain from "./pages/Domain";
import Index from "./pages/Index";
import InspirationJustNu from "./pages/InspirationJustNu";
import InspirationNyord from "./pages/InspirationNyord";
import seFreeLocal from "./seFreeLocal";
import { isIndexable, sitemapXml } from "./sitemap";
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

const app = new Hono();

app.use(trimTrailingSlash());

app.get(
  "/*",
  jsxRenderer((props) => <Layout trunkver={trunkver.version} {...props} />),
);

app.get("/", (c) => {
  const [latestNyord] = allNyordYears;

  return c.render(
    <Index
      trending={pickRandom(trendingItems, 3)}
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

app.get("/inspiration/just-nu", (c) =>
  c.render(<InspirationJustNu items={trendingItems} />, {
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

export default app;
