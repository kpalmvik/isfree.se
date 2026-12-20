import Nyord from "../components/Nyord";
import SearchForm from "../components/SearchForm";
import Trending, { type TrendingItem } from "../components/Trending";

interface Props {
  trending?: TrendingItem[];
  nyord?: { year: string; words: string[] };
}

const Index = ({ trending = [], nyord }: Props) => (
  <div className="index-page">
    <header data-testid="header">
      <h1 className="title">isfree.se</h1>
      <p className="instructions">
        Besök <a href="/example">isfree.se/example</a> för att snabbt se om
        domänen <span className="url-nobreak">example.se</span> är upptagen
        eller ledig.
      </p>
    </header>
    <section className="index-page__search">
      <SearchForm />
    </section>
    <section className="index-page__example">
      <ul className="example__list">
        <li className="example__list-item">
          <a href="/isfree" className="url">
            isfree.se
          </a>{" "}
          är upptagen
        </li>
        <li className="example__list-item">
          <a href="/ledig-doman" className="url">
            ledig-doman.se
          </a>{" "}
          är förmodligen ledig
        </li>
        <li className="example__list-item">
          <a href="/🦄" className="url">
            🦄.se
          </a>{" "}
          är en ogiltig domän
        </li>
      </ul>
    </section>
    {trending.length > 0 && (
      <section className="index-page__trending">
        <Trending items={trending} />
      </section>
    )}
    {nyord && (
      <section className="index-page__nyord">
        <Nyord year={nyord.year} words={nyord.words} />
      </section>
    )}
    <section className="index-page__mcp">
      <h2 className="example__title">
        Kan min AI-assistent använda isfree.se?
      </h2>
      <p className="example__text">Kul att du frågar!</p>
      <p className="example__text">
        Titta på{" "}
        <a href="https://mcp-server.isfree.se">
          isfree.se Model Context Protocol (MCP) server
        </a>{" "}
        för att se hur du kan konfigurera din AI-assistent att kolla upp om en
        svensk .se-domän är ledig.
      </p>
    </section>
  </div>
);

export default Index;
