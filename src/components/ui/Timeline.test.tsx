import { act, fireEvent, render } from "@testing-library/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Timeline } from "@/components/ui/Timeline";
import { COMPACT_LAYOUT_QUERY } from "@/lib/useCompactLayout";

const items = [0, 1, 2].map(index => ({
  id: `milestone-${index}`,
  title: `Company ${index}`,
  period: "2020–2024",
  role: "Developer",
  description: "Shipped accessible experiences.",
}));

function renderTimeline(reducedMotion = false, compact = false) {
  const originalMatchMedia = window.matchMedia;
  const originalObserver = window.ResizeObserver;
  let width = 400;
  let travel = 1000;
  let start = 500;
  let resize: ResizeObserverCallback | undefined;
  const disconnect = jest.fn();
  window.matchMedia = jest.fn().mockImplementation(query => ({
    matches: query === "all" || (reducedMotion && query === "(prefers-reduced-motion: reduce)") || (compact && query === COMPACT_LAYOUT_QUERY), media: query, onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
  window.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) { resize = callback; }
    observe() {}
    unobserve() {}
    disconnect = disconnect;
  } as unknown as typeof ResizeObserver;
  const isViewport = (element: HTMLElement) => element.getAttribute("role") === "group";
  const clientWidth = jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return isViewport(this) ? width : 0;
  });
  const scrollWidth = jest.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.parentElement && isViewport(this.parentElement) ? width + travel : 0;
  });
  const offsetWidth = jest.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute("data-milestone") ? 320 : 0;
  });
  const milestoneReads = jest.fn();
  const rect = jest.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    let left = 30;
    if (this.hasAttribute("data-milestone")) {
      milestoneReads();
      const index = Array.from(this.parentElement!.querySelectorAll("[data-milestone]")).indexOf(this);
      const track = this.closest('[role="group"]')!.firstElementChild!;
      left += start + index * 400 + Number(gsap.getProperty(track, "x"));
    }
    return { top: 0, bottom: 600, left, right: left + width, x: left, y: 0, width, height: 600, toJSON() {} } as DOMRect;
  });
  const view = render(<Timeline items={items} title="Experience" periodLabel="2020–2024" label="Career timeline" hint="Scroll to explore" />);
  const viewport = view.getByRole("group");
  const root = viewport.parentElement!;
  const trigger = ScrollTrigger.getAll().find(entry => entry.trigger === root)!;
  const track = viewport.firstElementChild!;
  const milestones = Array.from(root.querySelectorAll<HTMLElement>("[data-milestone]"));
  const dispose = () => {
    view.unmount();
    rect.mockRestore(); clientWidth.mockRestore(); scrollWidth.mockRestore(); offsetWidth.mockRestore();
    window.matchMedia = originalMatchMedia;
    window.ResizeObserver = originalObserver;
  };
  return {
    ...view, root, viewport, trigger, track, milestones, milestoneReads, disconnect,
    seekTrack(distance: number) {
      const animation = trigger.animation!;
      let low = 0;
      let high = 1;
      act(() => {
        for (let step = 0; step < 24; step++) {
          const middle = (low + high) / 2;
          animation.progress(middle);
          if (-Number(gsap.getProperty(track, "x")) < distance) low = middle;
          else high = middle;
        }
        animation.progress(high);
      });
    },
    resize() {
      width = 500; travel = 1200; start = 600;
      act(() => { resize!([], {} as ResizeObserver); });
    },
    dispose,
  };
}

it("reveals milestones without per-frame geometry reads or tween allocations", () => {
  const fixture = renderTimeline();
  const set = jest.spyOn(gsap, "set");
  try {
    expect(fixture.trigger.vars.scrub).toBe(true);
    expect(Number(gsap.getProperty(fixture.milestones[0].querySelector("[data-reveal]")!, "opacity"))).toBe(0);
    fixture.milestoneReads.mockClear();
    set.mockClear();
    fixture.seekTrack(604);
    expect(fixture.milestoneReads).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
    const stem = fixture.milestones[1].querySelector<HTMLElement>("[data-stem]")!;
    const content = fixture.milestones[1].querySelector<HTMLElement>("[data-reveal]")!;
    expect(Number(gsap.getProperty(stem, "scaleY"))).toBeCloseTo(0.875, 3);
    expect(Number(gsap.getProperty(content, "y"))).toBeCloseTo(3, 3);
    expect(Number(gsap.getProperty(content, "opacity"))).toBeCloseTo(0.875, 3);
    fixture.seekTrack(500);
    expect(Number(gsap.getProperty(content, "opacity"))).toBe(0);
    fixture.seekTrack(604);
    expect(Number(gsap.getProperty(content, "opacity"))).toBeCloseTo(0.875, 3);
  } finally { set.mockRestore(); fixture.dispose(); }
});

it("smooths compact touch scrolling while keeping keyboard destinations aligned", () => {
  const fixture = renderTimeline(false, true);
  try {
    expect(fixture.trigger.vars.scrub).toBe(0.16);
    Object.assign(fixture.trigger, { start: 500, end: 1500 });
    act(() => { fixture.trigger.animation!.progress(0.1); });
    jest.mocked(window.scrollTo).mockClear();
    fireEvent.keyDown(fixture.viewport, { key: "End" });
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: fixture.trigger.end, behavior: "instant" });
  } finally { fixture.dispose(); }
});

it("brings an entry forward in focus and sends it back into blur as it leaves", () => {
  const fixture = renderTimeline();
  try {
    const depth = fixture.milestones[0].querySelector<HTMLElement>("[data-depth]")!;
    fixture.seekTrack(460);
    const focusedScale = Number(gsap.getProperty(depth, "scaleX"));
    expect(focusedScale).toBeCloseTo(1.28, 2);
    expect(depth.style.filter).toBe("blur(0.00px)");
    fixture.seekTrack(730);
    expect(Number(gsap.getProperty(depth, "scaleX"))).toBeLessThan(.8);
    expect(Number(gsap.getProperty(depth, "z"))).toBeLessThan(-400);
    expect(Number(gsap.getProperty(depth, "opacity"))).toBeLessThan(.5);
    expect(parseFloat(depth.style.filter.slice(5))).toBeGreaterThan(6);
    fixture.unmount();
    expect(depth.style.transform).toBe("");
    expect(depth.style.filter).toBe("");
  } finally { fixture.dispose(); }
});

it("holds the entry still while its text fills, then moves to the next entry", () => {
  const fixture = renderTimeline();
  try {
    const animation = fixture.trigger.animation!;
    const depth = fixture.milestones[0].querySelector<HTMLElement>("[data-depth]")!;
    const travel = parseFloat(fixture.root.style.getPropertyValue("--timeline-travel"));
    fixture.seekTrack(460);
    const arrival = animation.progress();
    const getFill = () => parseFloat(depth.style.getPropertyValue("--reading-fill"));

    act(() => { animation.progress(arrival + 120 / travel); });
    expect(Number(gsap.getProperty(fixture.track, "x"))).toBeCloseTo(-460);
    expect(getFill()).toBeGreaterThan(0);
    expect(getFill()).toBeLessThan(108);

    act(() => { animation.progress(arrival + 340 / travel); });
    expect(Number(gsap.getProperty(fixture.track, "x"))).toBeCloseTo(-460);
    expect(getFill()).toBe(108);

    act(() => { animation.progress(arrival + 460 / travel); });
    expect(Number(gsap.getProperty(fixture.track, "x"))).toBeLessThan(-460);
    expect(getFill()).toBe(108);
  } finally { fixture.dispose(); }
});

it("does not rewrite milestones that stay fully revealed or hidden", () => {
  const fixture = renderTimeline();
  const observer = new MutationObserver(() => {});
  try {
    act(() => { fixture.trigger.animation!.progress(0.6); });
    for (const index of [0, 2]) for (const node of fixture.milestones[index].querySelectorAll("[data-reveal]")) {
      observer.observe(node, { subtree: true, attributes: true, attributeFilter: ["style"] });
    }
    act(() => { fixture.trigger.animation!.progress(0.604); });
    expect(observer.takeRecords()).toHaveLength(0);
  } finally { observer.disconnect(); fixture.dispose(); }
});

it("refreshes reveal geometry after resize and keeps keyboard navigation aligned", () => {
  const fixture = renderTimeline();
  try {
    fixture.resize();
    fixture.seekTrack(630);
    const content = fixture.milestones[1].querySelector<HTMLElement>("[data-reveal]")!;
    expect(Number(gsap.getProperty(content, "opacity"))).toBeCloseTo(0.875, 3);
    const travel = parseFloat(fixture.root.style.getPropertyValue("--timeline-travel"));
    Object.assign(fixture.trigger, { start: 500, end: 500 + travel, progress: 0 });
    jest.mocked(window.scrollTo).mockClear();
    fireEvent.keyDown(fixture.viewport, { key: "ArrowRight" });
    const [{ top }] = jest.mocked(window.scrollTo).mock.lastCall as unknown as [{ top: number }];
    act(() => { fixture.trigger.animation!.progress((top - 500) / travel); });
    expect(Number(gsap.getProperty(fixture.track, "x"))).toBeCloseTo(-510);
    expect(fixture.milestones[0].querySelector<HTMLElement>("[data-depth]")?.style.getPropertyValue("--reading-fill")).toBe("108%");
    fixture.unmount();
    expect(fixture.disconnect).toHaveBeenCalledTimes(1);
    expect(fixture.root).not.toHaveAttribute("data-animated");
    expect(fixture.root.style.getPropertyValue("--timeline-travel")).toBe("");
    expect(ScrollTrigger.getAll().some(entry => entry.trigger === fixture.root)).toBe(false);
    for (const element of fixture.root.querySelectorAll<HTMLElement>("[data-stem], [data-dot], [data-reveal]")) {
      expect(element.style.transform).toBe("");
      expect(element.style.opacity).toBe("");
    }
  } finally { fixture.dispose(); }
});

it("keeps the static timeline free of animation work with reduced motion", () => {
  const fixture = renderTimeline(true);
  try {
    expect(fixture.root).not.toHaveAttribute("data-animated");
    expect(fixture.trigger).toBeUndefined();
    for (const element of fixture.root.querySelectorAll<HTMLElement>("[data-stem], [data-dot], [data-reveal]")) {
      expect(element.style.transform).toBe("");
      expect(element.style.opacity).toBe("");
    }
  } finally { fixture.dispose(); }
});
