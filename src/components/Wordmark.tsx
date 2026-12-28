interface Props {
  trailingSlash?: boolean;
}

const Wordmark = ({ trailingSlash = false }: Props) => (
  <a href="/" className="wordmark">
    isfree.se
    {trailingSlash && <span className="wordmark__slash">/</span>}
  </a>
);

export default Wordmark;
