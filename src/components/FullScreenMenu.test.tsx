import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useRef, useState } from "react";
import { FullScreenMenu } from "@/components/FullScreenMenu";
import { ModeProvider } from "@/components/Providers";
import gsap from "gsap";

function Fixture() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <ModeProvider>
      <button ref={trigger} onClick={() => setOpen(true)}>Open menu</button>
      <FullScreenMenu open={open} activeId="projects" triggerRef={trigger} onRequestClose={() => setOpen(false)} />
      <section id="projects" tabIndex={-1}>Projects</section>
    </ModeProvider>
  );
}

beforeEach(() => {
  jest.useFakeTimers();
  document.documentElement.style.overflow = "";
  jest.mocked(window.matchMedia).mockImplementation(query => ({
    matches: query.includes("prefers-reduced-motion"), media: query, onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn(),
  }));
});

afterEach(() => { jest.useRealTimers(); });

it("opens a modal menu with the full navigation and current destination", () => {
  render(<Fixture />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const dialog = screen.getByRole("dialog", { name: "Menu" });
  expect(dialog).toHaveAttribute("open");
  expect(within(dialog).getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "location");
  expect(within(dialog).getByRole("link", { name: "Contact" })).toHaveAttribute("href", "#contact");
  expect(within(dialog).getByRole("link", { name: "Education & training" })).toHaveAttribute("href", "#education");
  expect(document.documentElement.style.overflow).toBe("hidden");
  expect(within(dialog).getByRole("button", { name: "Close menu" })).toHaveFocus();
});

it("closes on Escape and restores scrolling and trigger focus", () => {
  render(<Fixture />);
  const trigger = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(trigger);
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");
  expect(trigger).toHaveFocus();
});

it("closes before navigating and places focus on the selected section", () => {
  render(<Fixture />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Work" }));
  act(() => { jest.advanceTimersByTime(50); });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");
  expect(document.getElementById("projects")).toHaveFocus();
});

it("releases its scroll lock when removed while open", () => {
  const view = render(<Fixture />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  view.unmount();
  expect(document.documentElement.style.overflow).toBe("");
});

it("blocks background shortcuts until the closing animation has finished", () => {
  jest.mocked(window.matchMedia).mockImplementation(query => ({
    matches: false, media: query, onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn(),
  }));
  render(<Fixture />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const dialog = screen.getByRole("dialog");
  const label = within(dialog).getByRole("link", { name: "Work" }).querySelector("span span")!;
  const timeline = gsap.getTweensOf(label)[0].parent as gsap.core.Timeline;
  act(() => { timeline.progress(1); });
  fireEvent.keyDown(window, { key: "Escape" });
  expect(dialog).toHaveAttribute("open");
  const backgroundShortcut = jest.fn();
  window.addEventListener("keydown", backgroundShortcut);
  try {
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(backgroundShortcut).not.toHaveBeenCalled();
  } finally {
    window.removeEventListener("keydown", backgroundShortcut);
  }
});
