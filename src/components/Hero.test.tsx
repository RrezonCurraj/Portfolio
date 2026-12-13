import { fireEvent, render, screen } from "@testing-library/react";
import { Hero } from "./Hero";

it("introduces the portfolio owner and links to selected work and the downloadable CV", () => {
  render(<Hero />);

  expect(screen.getByRole("heading", { level: 1, name: "Rrezon Curraj" })).toBeInTheDocument();
  expect(screen.getByText("Creative Developer & AI Engineer")).toBeInTheDocument();
  expect(screen.getByText(/interactive websites, AI-powered applications and automations/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Selected work" })).toHaveAttribute("href", "#projects");
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("download");
});

it("opens a project book and links to its corresponding case study", () => {
  render(<Hero />);

  const book = screen.getByRole("button", { name: "Open project preview for Hireon" });
  fireEvent.click(book);
  expect(book).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Read about Hireon" })).toHaveAttribute("href", "/projects/hireon");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(book).toHaveAttribute("aria-expanded", "false");
});
