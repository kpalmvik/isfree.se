import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import InspirationNyord from "./InspirationNyord.tsx";

describe("InspirationNyord", () => {
  test("renders a heading", () => {
    render(<InspirationNyord />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Nyord");
  });

  test("shows the isfree.se word mark in the header, linking to the start page", () => {
    render(<InspirationNyord />);

    expect(
      within(screen.getByRole("banner")).getByRole("link", {
        name: "isfree.se",
      }),
    ).toHaveAttribute("href", "/");
  });

  test("renders one heading per year, most recent first", () => {
    render(<InspirationNyord />);

    const years = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(years).toEqual([
      "Nyord 2026",
      "Nyord 2025",
      "Nyord 2024",
      "Nyord 2023",
      "Nyord 2022",
      "Nyord 2021",
    ]);
  });

  test("links each year to its nyordslista and each word to its domain page", () => {
    render(<InspirationNyord />);

    const year = screen.getByRole("region", { name: "Nyord 2026" });
    expect(
      within(year).getByRole("link", { name: "nyordslistan\u00a02026" }),
    ).toHaveAttribute(
      "href",
      "https://www.isof.se/svenska-spraket/nyord/nyordslistan-2026",
    );
    expect(
      within(year).getByRole("link", { name: "dö-med-noll.se" }),
    ).toHaveAttribute("href", "/dö-med-noll");
  });
});
