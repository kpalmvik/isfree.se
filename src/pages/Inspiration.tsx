const subpages = [
  {
    id: "just-nu",
    title: "Just nu i nyheterna",
    text: "Ord som kunde ha myntats i veckans nyheter.",
    href: "/inspiration/just-nu",
    linkText: "Fler nyhetsord",
  },
  {
    id: "nyord",
    title: "Nyord",
    text: "Nyorden som Isof valt ut år för år.",
    href: "/inspiration/nyord",
    linkText: "Fler nyord",
  },
];

const Inspiration = () => (
  <div className="inspiration-page">
    <header>
      <h1 className="title">Inspiration</h1>
      <p className="instructions">
        Letar du efter en ledig .se-domän? Börja med ett nytt ord.
      </p>
    </header>
    {subpages.map(({ id, title, text, href, linkText }) => (
      <section
        key={id}
        aria-labelledby={`inspiration-${id}-title`}
        className="inspiration-page__section"
      >
        <h2 id={`inspiration-${id}-title`} className="example__title">
          {title}
        </h2>
        <p className="example__text">{text}</p>
        <p className="example__text">
          <a href={href}>{linkText}</a>
        </p>
      </section>
    ))}
    <p className="inspiration-page__back">
      <a href="/">Sök efter en annan domän på isfree.se</a>
    </p>
  </div>
);

export default Inspiration;
