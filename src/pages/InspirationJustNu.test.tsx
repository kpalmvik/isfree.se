import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import InspirationJustNu from "./InspirationJustNu.tsx";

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

describe("InspirationJustNu", () => {
  test("renders a heading", () => {
    render(<InspirationJustNu items={items} />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Just nu i nyheterna",
    );
  });

  test("shows the isfree.se word mark in the header, linking to the start page", () => {
    render(<InspirationJustNu items={items} />);

    expect(
      within(screen.getByRole("banner")).getByRole("link", {
        name: "isfree.se",
      }),
    ).toHaveAttribute("href", "/");
  });

  test("lists every item with a link to its domain page and its source", () => {
    render(<InspirationJustNu items={items} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "slaskjul.se" })).toHaveAttribute(
      "href",
      "/slaskjul",
    );
    expect(screen.getByRole("link", { name: "DN" })).toHaveAttribute(
      "href",
      "https://www.dn.se/ekonomi/trafikverket-salde-lok/",
    );
  });

  test("heads the list with the run's date, written out in Swedish", () => {
    render(<InspirationJustNu runDate="2026-12-20" items={items} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "20 december 2026" }),
    ).toBeInTheDocument();
  });

  test("has no date heading without a run", () => {
    render(<InspirationJustNu items={[]} />);

    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  });

  test("puts the source on its own line, without a binding word", () => {
    render(<InspirationJustNu items={items} />);

    const item = screen.getAllByRole("listitem")[1];
    expect(item).not.toHaveTextContent(/rapporterar|enligt|skriver/);
    expect(
      within(item).getByText(
        "Grått och regnigt i södra Sverige under julveckan.",
      ),
    ).toBeInTheDocument();
    expect(
      within(item).getByRole("link", { name: "SVT" }).parentElement,
    ).toHaveClass("trending__source");
  });

  test("links back to the start page", () => {
    render(<InspirationJustNu items={items} />);

    expect(
      screen.getByRole("link", {
        name: "Sök efter en annan domän på isfree.se",
      }),
    ).toHaveAttribute("href", "/");
  });
});
