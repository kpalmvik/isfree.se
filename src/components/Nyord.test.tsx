import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Nyord from "./Nyord.tsx";

const words = ["vibbkodning", "hjärnröta", "ragebait"];

describe("Nyord", () => {
  test("renders a heading with the year", () => {
    render(<Nyord year="2025" words={words} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Nyord 2025" }),
    ).toBeInTheDocument();
  });

  test("renders each word as a link to its domain page", () => {
    render(<Nyord year="2025" words={words} />);

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(screen.getByRole("link", { name: "hjärnröta.se" })).toHaveAttribute(
      "href",
      "/hjärnröta",
    );
  });

  test("links to all nyordslistor", () => {
    render(<Nyord year="2025" words={words} />);

    expect(
      screen.getByRole("link", { name: "Alla nyordslistor →" }),
    ).toHaveAttribute("href", "/inspiration/nyord");
  });
});
