import { DateTime } from "luxon";
import DomainHeading from "../components/DomainHeading";
import DomainResult from "../components/DomainResult";
import Instructions from "../components/Instructions";
import Wordmark from "../components/Wordmark";

interface Props {
  domain: string;
  status: Status;
}

const Domain = ({ domain, status }: Props) => {
  const updatedAt = DateTime.now()
    .setZone("Europe/Stockholm")
    .toFormat("yyyy-LL-dd T");

  return (
    <>
      <header>
        <Wordmark trailingSlash />
        <div className="sr-only">Är {domain} ledig?</div>
        <DomainHeading domain={domain} status={status} />
      </header>
      <main>
        <div data-nosnippet>
          <DomainResult domain={domain} status={status} />
        </div>
      </main>
      <footer>
        <Instructions />
        <div className="updated-at" data-nosnippet>
          Informationen uppdaterades {updatedAt}
        </div>
      </footer>
    </>
  );
};

export default Domain;
