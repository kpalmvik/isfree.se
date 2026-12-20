import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Index from "./Index.tsx";

describe("Index", () => {
  test("renders a heading", () => {
    render(<Index />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "isfree.se",
    );
  });

  test("renders instructions", () => {
    render(<Index />);

    const header = screen.getByTestId("header");

    expect(header).toHaveTextContent(
      "Besök isfree.se/example för att snabbt se om domänen example.se är upptagen eller ledig.",
    );
  });

  test("renders Nyord section", () => {
    render(<Index />);

    const nyordHeading = screen.getByRole("heading", {
      level: 2,
      name: "Nyord",
    });

    expect(nyordHeading).toBeInTheDocument();
  });

  test("renders the tool, then word ideas, then help", () => {
    render(<Index trending={[]} />);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual([
      "Nyord",
      "Andra exempel",
      "Kan min AI-assistent använda isfree.se?",
    ]);
  });

  test("renders trending words right after the search form", () => {
    const trending = [
      {
        word: "slaskjul",
        reason: "Grått och regnigt i södra Sverige under julveckan.",
        url: "https://www.svt.se/nyheter/slaskjul/",
        source: "SVT",
      },
    ];
    render(<Index trending={trending} />);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings[0]).toBe("Just nu i nyheterna");
    expect(screen.getByRole("link", { name: "slaskjul.se" })).toBeVisible();
  });

  test("renders no trending section without trending words", () => {
    render(<Index />);

    expect(
      screen.queryByRole("heading", { name: "Just nu i nyheterna" }),
    ).not.toBeInTheDocument();
  });

  test("renders a search form with a text input and a button", () => {
    render(<Index />);

    const textbox = screen.getByRole("textbox");
    expect(textbox.placeholder).toBe("example");
    const button = screen.getByRole("button");
    expect(button.textContent).toBe("Sök");
  });
});
