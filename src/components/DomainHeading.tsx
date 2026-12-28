const DomainHeading = ({
  domain,
  status,
}: {
  domain: string;
  status: Status;
}) => {
  if (status === "FREE") {
    return (
      <h1 className="title">
        <span data-nosnippet>
          <span className="url-nolink">{domain}</span> är ledig!
        </span>
      </h1>
    );
  }

  if (status === "OCCUPIED") {
    return (
      <h1 className="title">
        <span data-nosnippet>
          <span className="url-nolink">{domain}</span> är upptagen!
        </span>
      </h1>
    );
  }

  return (
    <h1 className="title">
      <span data-nosnippet>
        <span className="url-nolink">{domain}</span> är inte ett giltigt
        domännamn!
      </span>
    </h1>
  );
};

export default DomainHeading;
