import { Hono } from "hono";
import { jsxRenderer } from "hono/jsx-renderer";
import Layout, { type Props as LayoutProps } from "./components/Layout";
import { allMostRecentFirst as allNyordYears } from "./components/nyord-data";
import pickRandom from "./components/pickRandom";
import trendingItems from "./components/trending-data";
import Domain from "./pages/Domain";
import Index from "./pages/Index";
import Inspiration from "./pages/Inspiration";
import InspirationJustNu from "./pages/InspirationJustNu";
import InspirationNyord from "./pages/InspirationNyord";
import seFreeLocal from "./seFreeLocal";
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

const nyordDomains = () =>
  allNyordYears.flatMap(({ words }) => words).map((word) => `${word}.se`);

const indexableDomain = [
  "example.se",
  "isfree.se",
  "ledig-doman.se",
  "🦄.se",
  ...nyordDomains(),
];

const app = new Hono();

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

app.get("/inspiration", (c) =>
  c.render(<Inspiration />, {
    pageTitlePrefix: "Inspiration till nya .se-domäner",
  }),
);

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

app.get("/sitemap.xml", (c) => {
  const baseUrl = "https://isfree.se";

  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/inspiration`,
    `${baseUrl}/inspiration/nyord`,
    `${baseUrl}/inspiration/just-nu`,
    ...indexableDomain.map(
      (domain) => `${baseUrl}/${encodeURIComponent(domain)}`,
    ),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join("")}</urlset>`;

  return c.body(sitemap, { headers: { "Content-Type": "application/xml" } });
});

app.get("/:domain{([^/]+[.]se)$}", async (c) => {
  const domain = c.req.param("domain");
  const status = await checkDomainStatus(domain);

  return c.render(<Domain domain={domain} status={status} />, {
    pageTitlePrefix: `Är ${domain} ledig?`,
    noindex: !indexableDomain.includes(domain),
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
