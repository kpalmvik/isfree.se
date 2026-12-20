import { DateTime } from "luxon";
import PageHeader from "../components/PageHeader";
import { type TrendingItem, TrendingList } from "../components/Trending";

interface Props {
  runDate?: string;
  items: TrendingItem[];
}

const InspirationJustNu = ({ runDate, items }: Props) => (
  <div className="just-nu-page">
    <PageHeader title="Just nu i nyheterna">
      Ord som kunde ha myntats i veckans nyheter. Kanske är något av dem ledigt
      som .se-domän?
    </PageHeader>
    {runDate && (
      <h2 className="example__title">
        {DateTime.fromISO(runDate).setLocale("sv").toFormat("d LLLL yyyy")}
      </h2>
    )}
    <TrendingList items={items} source="own-line" />
    <p className="just-nu-page__back">
      <a href="/">Sök efter en annan domän på isfree.se</a>
    </p>
  </div>
);

export default InspirationJustNu;
