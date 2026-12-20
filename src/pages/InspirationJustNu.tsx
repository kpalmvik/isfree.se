import PageHeader from "../components/PageHeader";
import { type TrendingItem, TrendingList } from "../components/Trending";

interface Props {
  items: TrendingItem[];
}

const InspirationJustNu = ({ items }: Props) => (
  <div className="just-nu-page">
    <PageHeader title="Just nu i nyheterna">
      Ord som kunde ha myntats i veckans nyheter. Kanske är något av dem ledigt
      som .se-domän?
    </PageHeader>
    <TrendingList items={items} source="own-line" />
    <p className="just-nu-page__back">
      <a href="/">Sök efter en annan domän på isfree.se</a>
    </p>
  </div>
);

export default InspirationJustNu;
