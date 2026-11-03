import { act, fireEvent, render, screen } from "@testing-library/react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ModeProvider } from "@/components/Providers";
import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { CommandPalette } from "@/components/CommandPalette";

jest.mock("@/components/ui/liquid-glass-logo-reveal", () => ({
  GlassIconReveal: jest.fn(() => <div data-testid="glass-reveal" />),
}));

function renderPage(includeCommands = false) {
  return render(
    <ModeProvider>
      <LoadingScreen>
        <main>
          <h1 tabIndex={-1}>Portfolio</h1><button>Contact</button>
          {includeCommands && <CommandPalette />}
        </main>
      </LoadingScreen>
    </ModeProvider>,
  );
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  sessionStorage.clear();
  document.documentElement.style.overflow = "";
  jest.mocked(window.matchMedia).mockImplementation(query => ({
    matches: false, media: query, onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
});

afterEach(() => {
  jest.useRealTimers();
});

it("plays once, then releases the page when the reveal finishes", () => {
  const page = renderPage();
  act(() => jest.advanceTimersByTime(20));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(screen.getByText("Portfolio").closest("[inert]")).not.toBeNull();
  expect(document.documentElement.style.overflow).toBe("hidden");

  const props = jest.mocked(GlassIconReveal).mock.calls.at(-1)![0];
  expect(props.loop).toBe(false);
  act(() => props.onComplete?.());
  act(() => jest.advanceTimersByTime(200));
  expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "zooming");
  expect(document.documentElement.style.overflow).toBe("hidden");
  act(() => jest.advanceTimersByTime(500));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Contact" })).toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");

  page.unmount();
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("lets keyboard users skip and moves focus into the portfolio", () => {
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  screen.getByRole("button", { name: "Skip intro" }).focus();
  fireEvent.keyDown(window, { key: "Escape" });
  act(() => jest.advanceTimersByTime(500));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Portfolio" })).toHaveFocus();
});

it("lets users skip the zoom without waiting for the full transition", () => {
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  act(() => jest.mocked(GlassIconReveal).mock.calls.at(-1)![0].onComplete?.());
  expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "zooming");
  fireEvent.keyDown(window, { key: "Escape" });
  act(() => jest.advanceTimersByTime(500));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");
});

it("ignores a late animation completion after the user has skipped", () => {
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  const complete = jest.mocked(GlassIconReveal).mock.calls.at(-1)![0].onComplete;
  fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));
  act(() => complete?.());
  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveAttribute("data-state", "leaving");
  expect(dialog.querySelector('[aria-hidden="true"] span')).toBeNull();
  act(() => jest.advanceTimersByTime(500));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("bypasses the animation when reduced motion is requested", () => {
  jest.mocked(window.matchMedia).mockReturnValue({
    matches: true, media: "(prefers-reduced-motion: reduce)", onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  });
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(GlassIconReveal).not.toHaveBeenCalled();
});

it("releases the page if the graphics engine never finishes", () => {
  renderPage();
  act(() => jest.advanceTimersByTime(20));
  act(() => jest.advanceTimersByTime(6000));
  act(() => jest.advanceTimersByTime(500));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");
});

it("blocks background command shortcuts during the intro and restores them afterward", () => {
  renderPage(true);
  act(() => jest.advanceTimersByTime(20));
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  expect(screen.queryByRole("dialog", { name: "Command palette", hidden: true })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));
  act(() => jest.advanceTimersByTime(500));
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
});
