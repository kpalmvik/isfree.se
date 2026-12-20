import { type TrendingItem, TrendingList } from "../components/Trending";

interface Props {
  items: TrendingItem[];
}

const InspirationJustNu = ({ items }: Props) => (
  <div className="just-nu-page">
    <header>
      <h1 className="title">Just nu i nyheterna</h1>
      <p className="instructions">
        Ord som kunde ha myntats i veckans nyheter. Kanske är något av dem
        ledigt som .se-domän?
      </p>
    </header>
    <TrendingList items={items} />
    <p className="just-nu-page__back">
      <a href="/">Sök efter en annan domän på isfree.se</a>
    </p>
  </div>
);

export default InspirationJustNu;
