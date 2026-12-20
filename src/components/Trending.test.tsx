import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Trending from "./Trending.tsx";

const items = [
  {
    word: "lokbumerang",
    reason: "Trafikverket sålde sin gamla snöslunga och hyrde tillbaka den.",
    url: "https://www.dn.se/ekonomi/trafikverket-salde-lok/",
    source: "DN",
  },
  {
    word: "slaskjul",
    reason: "Grått och regnigt i södra Sverige under julveckan.",
    url: "https://www.svt.se/nyheter/slaskjul/",
    source: "SVT",
  },
];

describe("Trending", () => {
  test("renders a heading", () => {
    render(<Trending items={items} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Just nu i nyheterna" }),
    ).toBeInTheDocument();
  });

  test("renders each word as a link to its domain page", () => {
    render(<Trending items={items} />);

    const link = screen.getByRole("link", { name: "lokbumerang.se" });
    expect(link).toHaveAttribute("href", "/lokbumerang");
  });

  test("renders the reason and a link to the source article", () => {
    render(<Trending items={items} />);

    const item = screen.getAllByRole("listitem")[1];
    expect(item).toHaveTextContent(
      "Grått och regnigt i södra Sverige under julveckan",
    );
    const source = within(item).getByRole("link", { name: "SVT" });
    expect(source).toHaveAttribute(
      "href",
      "https://www.svt.se/nyheter/slaskjul/",
    );
  });

  test("binds the reason to the source with a word", () => {
    render(<Trending items={items} random={() => 0} />);

    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(
      "Grått och regnigt i södra Sverige under julveckan, enligt SVT.",
    );
  });

  test.each([0, 0.5, 0.99])(
    "uses a different binding word for each of three items (random %s)",
    (value) => {
      const threeItems = [
        ...items,
        { ...items[0], word: "tredjeord", url: "https://www.sr.se/" },
      ];
      render(<Trending items={threeItems} random={() => value} />);

      const words = screen
        .getAllByRole("listitem")
        .map(
          (item) =>
            item.textContent?.match(/, (rapporterar|enligt|skriver) /)?.[1],
        );
      expect(words.sort()).toEqual(["enligt", "rapporterar", "skriver"]);
    },
  );

  test("links to all words from the news", () => {
    render(<Trending items={items} />);

    expect(
      screen.getByRole("link", { name: "Fler nyhetsord" }),
    ).toHaveAttribute("href", "/inspiration/just-nu");
  });

  test("renders nothing without items", () => {
    const { container } = render(<Trending items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
