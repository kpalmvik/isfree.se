interface Props {
  year: string;
  words: string[];
}

const Nyord = ({ year, words }: Props) => (
  <>
    <h2 className="section__title">Nyord {year}</h2>
    <ul className="domain-list nyord__list">
      {words.map((word) => (
        <li className="domain-list__item nyord__item" key={word}>
          <a href={`/${word}`} className="url">
            {word}.se
          </a>
        </li>
      ))}
    </ul>
    <p className="section__text section__more">
      <a href="/inspiration/nyord">Fler nyord</a>
    </p>
  </>
);

export default Nyord;
