import { allMostRecentFirst as allNyordYears } from "./components/nyord-data";

const baseUrl = "https://isfree.se";

const nyordDomains = () =>
  allNyordYears.flatMap(({ words }) => words).map((word) => `${word}.se`);

const indexableDomains = [
  "example.se",
  "isfree.se",
  "ledig-doman.se",
  "🦄.se",
  ...nyordDomains(),
];

export const isIndexable = (domain: string) =>
  indexableDomains.includes(domain);

export const sitemapXml = () => {
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/inspiration/nyord`,
    `${baseUrl}/inspiration/just-nu`,
    ...indexableDomains.map(
      (domain) => `${baseUrl}/${encodeURIComponent(domain)}`,
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join("")}</urlset>`;
};
