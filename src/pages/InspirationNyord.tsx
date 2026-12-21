import { allMostRecentFirst } from "../components/nyord-data";
import PageHeader from "../components/PageHeader";

const InspirationNyord = () => (
  <div className="nyord-page">
    <PageHeader title="Nyord">
      Varje år väljer Institutet för språk och folkminnen ut nyord som präglat
      året. Kanske är något av dem ledigt som .se-domän?
    </PageHeader>
    {allMostRecentFirst.map(({ year, link, words }) => (
      <section
        key={year}
        id={`nyord-${year}`}
        aria-labelledby={`nyord-${year}-title`}
        className="nyord-page__year"
      >
        <h2 id={`nyord-${year}-title`} className="section__title">
          Nyord {year}
        </h2>
        <p className="section__text">
          Kolla om något av orden från{" "}
          <a href={link} target="_blank" rel="noopener">
            nyordslistan&nbsp;{year}
          </a>{" "}
          är lediga som domännamn.
        </p>
        <ul className="domain-list domain-list--columns domain-list--bulleted">
          {words.map((word) => (
            <li className="domain-list__item" key={word}>
              <a href={`/${word}`} className="url">
                {word}.se
              </a>
            </li>
          ))}
        </ul>
      </section>
    ))}
    <p className="back-link">
      <a href="/">Sök efter en annan domän på isfree.se</a>
    </p>
  </div>
);

export default InspirationNyord;
