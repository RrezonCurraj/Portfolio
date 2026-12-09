import { act, fireEvent, render, screen } from "@testing-library/react";
import { Projects } from "@/components/Projects";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import styles from "@/components/ui/FrostedFolderLookbook.module.css";

const { openLabel, closeLabel } = portfolioCopy.projects.folder;

beforeEach(() => {
  jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  jest.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it("reveals every case study when the project folder is opened", () => {
  jest.useFakeTimers();
  const { container } = render(<Projects />);
  const cover = container.querySelector<HTMLElement>(`.${styles.cover}`);
  const toggle = screen.getByRole("button", { name: openLabel });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryAllByRole("link")).toHaveLength(0);

  fireEvent.click(toggle);
  expect(toggle).toHaveAccessibleName(closeLabel);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  act(() => jest.advanceTimersByTime(2500));
  expect(cover?.style.transform).toBe("rotateY(-180.00deg)");

  for (const project of portfolioData.projects) {
    const link = screen.getByRole("link", { name: project.displayTitle ?? project.title });
    expect(link).toHaveAttribute("href", `/projects/${project.slug}`);
  }

  fireEvent.click(toggle);
  act(() => jest.advanceTimersByTime(2500));
  expect(cover?.style.transform).toBe("rotateY(0.00deg)");
});

it("closes with Escape from a sheet and returns focus to the folder toggle", () => {
  render(<Projects />);
  const toggle = screen.getByRole("button", { name: openLabel });
  fireEvent.click(toggle);
  const sheet = screen.getAllByRole("link")[0];
  sheet.focus();

  fireEvent.keyDown(sheet, { key: "Escape" });

  expect(toggle).toHaveAccessibleName(openLabel);
  expect(toggle).toHaveFocus();
  expect(screen.queryAllByRole("link")).toHaveLength(0);
});

it("links a live-only project to its website", () => {
  const original = portfolioData.projects;
  const fibo = original.find((project) => project.slug === "fibo")!;
  portfolioData.projects = [{ ...fibo, caseStudy: undefined }];
  try {
    render(<Projects />);
    fireEvent.click(screen.getByRole("button", { name: openLabel }));
    const link = screen.getByRole("link", { name: "Fibo" });
    expect(link).toHaveAttribute("href", fibo.link);
    expect(link).toHaveAttribute("target", "_blank");
  } finally {
    portfolioData.projects = original;
  }
});

it("hides the folder when there are no projects", () => {
  const original = portfolioData.projects;
  portfolioData.projects = [];
  try {
    render(<Projects />);
    expect(screen.queryByRole("button", { name: openLabel })).not.toBeInTheDocument();
  } finally {
    portfolioData.projects = original;
  }
});
