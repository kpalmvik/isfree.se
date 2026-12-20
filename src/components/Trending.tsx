import pickRandom from "./pickRandom";

export interface TrendingItem {
  word: string;
  reason: string;
  url: string;
  source: string;
}

interface Props {
  items: TrendingItem[];
  random?: () => number;
}

interface ListProps extends Props {
  // "inline" binds the reason to the source with a word (front page);
  // "own-line" puts just the source name on a line of its own.
  source?: "inline" | "own-line";
}

const bindingWords = ["rapporterar", "enligt", "skriver"];

// Shuffled once per render and handed out in turn, so neighbouring items
// never share a binding word.
export const TrendingList = ({
  items,
  random = Math.random,
  source: placement = "inline",
}: ListProps) => {
  const words = pickRandom(bindingWords, bindingWords.length, random);

  return (
    <ul className="example__list trending__list">
      {items.map(({ word, reason, url, source }, index) => (
        <li className="example__list-item trending__item" key={word}>
          <a href={`/${word}`} className="url">
            {word}.se
          </a>{" "}
          {placement === "own-line" ? (
            <>
              <span className="trending__reason">{reason}</span>
              <span className="trending__source">
                <a href={url} target="_blank" rel="noopener">
                  {source}
                </a>
              </span>
            </>
          ) : (
            <span className="trending__reason">
              {reason.replace(/\.\s*$/, "")}, {words[index % words.length]}{" "}
              <a href={url} target="_blank" rel="noopener">
                {source}
              </a>
              .
            </span>
          )}
        </li>
      ))}
    </ul>
  );
};

const Trending = ({ items, random }: Props) => {
  if (items.length === 0) return null;

  return (
    <>
      <h2 className="example__title">Just nu i nyheterna</h2>
      <TrendingList items={items} random={random} />
      <p className="example__text trending__more">
        <a href="/inspiration/just-nu">Fler nyhetsord</a>
      </p>
    </>
  );
};

export default Trending;
