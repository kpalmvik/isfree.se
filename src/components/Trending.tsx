export interface TrendingItem {
  word: string;
  reason: string;
  url: string;
  source: string;
}

interface Props {
  items: TrendingItem[];
}

export const TrendingList = ({ items }: Props) => (
  <ul className="example__list trending__list">
    {items.map(({ word, reason, url, source }) => (
      <li className="example__list-item trending__item" key={word}>
        <a href={`/${word}`} className="url">
          {word}.se
        </a>{" "}
        <span className="trending__reason">
          {reason} (
          <a href={url} target="_blank" rel="noopener">
            {source}
          </a>
          )
        </span>
      </li>
    ))}
  </ul>
);

const Trending = ({ items }: Props) => {
  if (items.length === 0) return null;

  return (
    <>
      <h2 className="example__title">Just nu i nyheterna</h2>
      <TrendingList items={items} />
      <p className="example__text trending__more">
        <a href="/inspiration/just-nu">Fler nyhetsord</a>
      </p>
    </>
  );
};

export default Trending;
