import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import Inspiration from "./Inspiration.tsx";

describe("Inspiration", () => {
  test("renders a heading", () => {
    render(<Inspiration />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Inspiration",
    );
  });

  test("links to each subpage under its own heading", () => {
    render(<Inspiration />);

    const justNu = screen.getByRole("region", { name: "Just nu i nyheterna" });
    expect(
      within(justNu).getByRole("link", { name: "Fler nyhetsord" }),
    ).toHaveAttribute("href", "/inspiration/just-nu");

    const nyord = screen.getByRole("region", { name: "Nyord" });
    expect(
      within(nyord).getByRole("link", { name: "Fler nyord" }),
    ).toHaveAttribute("href", "/inspiration/nyord");
  });

  test("links back to the start page", () => {
    render(<Inspiration />);

    expect(
      screen.getByRole("link", {
        name: "Sök efter en annan domän på isfree.se",
      }),
    ).toHaveAttribute("href", "/");
  });
});
