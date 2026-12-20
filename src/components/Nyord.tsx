interface Props {
  year: string;
  words: string[];
}

const Nyord = ({ year, words }: Props) => (
  <>
    <h2 className="example__title">Nyord {year}</h2>
    <ul className="example__list nyord__list">
      {words.map((word) => (
        <li className="example__list-item nyord__item" key={word}>
          <a href={`/${word}`} className="url">
            {word}.se
          </a>
        </li>
      ))}
    </ul>
    <p className="example__text nyord__more">
      <a href="/inspiration/nyord">Fler nyord</a>
    </p>
  </>
);

export default Nyord;
