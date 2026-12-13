"use client";

import { useId, useRef, type CSSProperties, type KeyboardEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollImmediately } from "@/lib/scroll";
import { COMPACT_LAYOUT_QUERY } from "@/lib/useCompactLayout";
import { ClientLinks } from "@/components/ClientLinks";
import type { Client } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import styles from "./Timeline.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  role: string;
  description: string;
  clients?: Client[];
}

function animateTextFill(element: HTMLElement, end: string, property = "--text-fill") {
  gsap.fromTo(element, { [property]: "0%" }, {
    [property]: "108%",
    ease: "none",
    scrollTrigger: { trigger: element, start: "top 92%", end, scrub: true },
  });
}

type ReadingStop = { offset: number; start: number; end: number; fillEnd: number };

const wordCount = (text: string) => text.match(/\S+/g)?.length ?? 0;
const clampUnit = gsap.utils.clamp(0, 1);

export function TimelineHeading({ id, title }: { id: string; title: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const element = heading.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      animateTextFill(element, "top 55%");
    });
    return () => media.revert();
  }, { scope: heading });

  return <h3 ref={heading} id={id} className="education-heading"><span className="scroll-text-fill">{title}</span></h3>;
}

export function Timeline({ items, title, periodLabel, label, hint, showJourneyGraphic = false, headingLevel = 3 }: {
  items: TimelineItem[];
  title: string;
  periodLabel: string;
  label: string;
  hint: string;
  showJourneyGraphic?: boolean;
  headingLevel?: 3 | 4;
}) {
  const hintId = useId();
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const readingStops = useRef<ReadingStop[]>([]);

  useGSAP(() => {
    const section = root.current;
    const frame = viewport.current;
    const track = slider.current;
    const line = progress.current;
    if (!section || !frame || !track || !line || !items.length) return;
    const media = gsap.matchMedia();
    media.add({ all: "all", reduce: "(prefers-reduced-motion: reduce)", short: "(max-height: 600px)", compact: COMPACT_LAYOUT_QUERY }, context => {
      if (context.conditions?.reduce) return;
      if (context.conditions?.short) {
        track.querySelectorAll<HTMLElement>("[data-depth]").forEach(entry => {
          animateTextFill(entry, "bottom 62%", "--reading-fill");
        });
        return;
      }
      section.setAttribute("data-animated", "");
      if (!frame.clientWidth) { section.removeAttribute("data-animated"); return; }
      const milestones = Array.from(track.querySelectorAll<HTMLElement>("[data-milestone]")).map((element, index) => {
        const stem = element.querySelector<HTMLElement>("[data-stem]");
        const dot = element.querySelector<HTMLElement>("[data-dot]");
        const content = Array.from(element.querySelectorAll<HTMLElement>("[data-reveal]"));
        const depth = element.querySelector<HTMLElement>("[data-depth]");
        gsap.set(depth, { scale: 1, y: 0, z: 0, rotationY: 0, opacity: 1, filter: "blur(0px)" });
        gsap.set(stem, { scaleY: 0 });
        gsap.set(dot, { scale: 0 });
        gsap.set(content, { force3D: !context.conditions?.compact, y: 24, opacity: 0 });
        return {
          element,
          depth,
          left: 0,
          width: 0,
          focusRange: 0,
          focusY: 0,
          peakScale: context.conditions?.compact ? 1.12 : 1.28,
          depthPosition: NaN,
          ink: NaN,
          words: wordCount(items[index].title) + wordCount(items[index].description),
          scaleX: gsap.quickSetter(depth, "scaleX"),
          scaleY: gsap.quickSetter(depth, "scaleY"),
          z: gsap.quickSetter(depth, "z", "px"),
          y: gsap.quickSetter(depth, "y", "px"),
          opacity: gsap.quickSetter(depth, "opacity"),
          rotation: gsap.quickSetter(depth, "rotationY", "deg"),
          blur: gsap.quickSetter(depth, "filter"),
          fill: gsap.quickSetter(depth, "--reading-fill", "%"),
          eased: undefined as number | undefined,
          stem: gsap.quickSetter(stem, "scaleY"),
          dotX: gsap.quickSetter(dot, "scaleX"),
          dotY: gsap.quickSetter(dot, "scaleY"),
          content: content.map(node => ({
            y: gsap.quickSetter(node, "y", "px"),
            opacity: gsap.quickSetter(node, "opacity"),
          })),
        };
      });
      let width = 0;
      let disposed = false;
      let horizontalTravel = 0;
      let travel = 0;
      let lastOffset = NaN;
      const playhead = { progress: 0 };
      gsap.set(track, { x: 0 });
      gsap.set(line, { scaleX: 0 });
      const moveTrack = gsap.quickSetter(track, "x", "px");
      const setProgress = gsap.quickSetter(line, "scaleX");
      const measure = () => {
        width = frame.clientWidth;
        section.style.setProperty("--timeline-frame-width", `${width}px`);
        horizontalTravel = Math.max(0, track.scrollWidth - width);
        const left = frame.getBoundingClientRect().left;
        const x = Number(gsap.getProperty(track, "x"));
        for (const [index, milestone] of milestones.entries()) {
          milestone.left = milestone.element.getBoundingClientRect().left - left - x;
          milestone.width = milestone.element.offsetWidth;
          const next = milestones[index + 1];
          const stride = next
            ? next.element.offsetLeft - milestone.element.offsetLeft
            : milestone.element.offsetLeft - (milestones[index - 1]?.element.offsetLeft ?? milestone.element.offsetLeft);
          milestone.focusRange = (stride > 0 ? stride : milestone.width) * .85;
          milestone.focusY = (frame.clientHeight - 40) / 2 - (milestone.element.offsetTop + (milestone.depth?.offsetTop ?? 0) + (milestone.depth?.offsetHeight ?? 0) / 2);
          const desiredScale = context.conditions?.compact ? 1.12 : 1.28;
          milestone.peakScale = milestone.depth?.offsetHeight && frame.clientHeight
            ? Math.min(desiredScale, Math.max(.75, (frame.clientHeight - 150) / milestone.depth.offsetHeight)) : desiredScale;
          milestone.depthPosition = NaN;
        }
        let elapsed = 0;
        let previousOffset = 0;
        // Give longer entries more scroll distance to fill while the track holds still.
        readingStops.current = milestones.map(milestone => {
          const offset = gsap.utils.clamp(previousOffset, horizontalTravel, milestone.left + (milestone.width - width) / 2);
          const start = elapsed + offset - previousOffset;
          const fillEnd = start + gsap.utils.clamp(320, 820, 190 + milestone.words * 8);
          const end = fillEnd + 72;
          elapsed = end;
          previousOffset = offset;
          return { offset, start, end, fillEnd };
        });
        travel = elapsed + horizontalTravel - previousOffset;
        section.style.setProperty("--timeline-travel", `${travel}px`);
      };
      measure();
      const reveal = () => {
        if (disposed) return;
        const scrollDistance = playhead.progress * travel;
        let positionOnTrack = horizontalTravel;
        let previousOffset = 0;
        let previousEnd = 0;
        for (const stop of readingStops.current) {
          if (scrollDistance < stop.start) {
            const t = (scrollDistance - previousEnd) / (stop.start - previousEnd);
            positionOnTrack = previousOffset + (stop.offset - previousOffset) * t * t * (3 - 2 * t);
            break;
          }
          if (scrollDistance <= stop.end) {
            positionOnTrack = stop.offset;
            break;
          }
          previousOffset = stop.offset;
          previousEnd = stop.end;
        }
        if (scrollDistance > previousEnd && previousEnd === readingStops.current.at(-1)?.end) {
          positionOnTrack = previousOffset + scrollDistance - previousEnd;
        }
        const offset = -positionOnTrack;
        if (offset !== lastOffset) {
          lastOffset = offset;
          moveTrack(offset);
        }
        setProgress(playhead.progress);
        for (const [index, milestone] of milestones.entries()) {
          const { start, fillEnd } = readingStops.current[index];
          const ink = Math.round(clampUnit((scrollDistance - start) / (fillEnd - start)) * 1080) / 10;
          if (ink !== milestone.ink) {
            milestone.ink = ink;
            milestone.fill(ink);
          }
          const x = milestone.left + offset;
          const position = Math.round(gsap.utils.clamp(-1, 1, (x + milestone.width / 2 - width / 2) / milestone.focusRange) * 1000) / 1000;
          if (position !== milestone.depthPosition) {
            milestone.depthPosition = position;
            const distance = Math.abs(position);
            const departure = gsap.utils.clamp(0, 1, (distance - .22) / .78);
            const focus = 1 - departure * departure * (3 - 2 * departure);
            const compact = context.conditions?.compact;
            const restingScale = Math.min(compact ? .78 : .64, milestone.peakScale * .8);
            const scale = restingScale + focus * (milestone.peakScale - restingScale);
            milestone.scaleX(scale);
            milestone.scaleY(scale);
            milestone.z(-(1 - focus) * (compact ? 220 : 600));
            milestone.y(milestone.focusY * focus + position * departure * (compact ? 36 : 90));
            milestone.opacity((compact ? .55 : .28) + focus * (compact ? .45 : .72));
            milestone.rotation(-position * departure * (compact ? 10 : 26));
            const visible = x + milestone.width > 0 && x < width;
            milestone.blur(`blur(${visible ? ((1 - focus) * (compact ? 3 : 9)).toFixed(2) : 0}px)`);
          }
          const amount = gsap.utils.clamp(0, 1, (width * 0.95 - x) / (width * 0.42));
          const eased = 1 - Math.pow(1 - amount, 3);
          if (milestone.eased === eased) continue;
          milestone.eased = eased;
          milestone.stem(eased);
          milestone.dotX(eased);
          milestone.dotY(eased);
          for (const content of milestone.content) {
            content.y(24 * (1 - eased));
            content.opacity(eased);
          }
        }
      };
      const animation = gsap.to(playhead, {
        progress: 1,
        ease: "none",
        onUpdate: reveal,
        scrollTrigger: {
          trigger: section,
          start: () => `top top+=${(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 88) + 12}`,
          end: () => `+=${Math.max(1, travel)}`,
          scrub: context.conditions?.compact ? 0.16 : true,
          onRefreshInit: measure,
          onRefresh: reveal,
        },
      });
      trigger.current = animation.scrollTrigger ?? null;
      reveal();
      const resize = new ResizeObserver(() => {
        const nextWidth = frame.clientWidth;
        const nextTravel = Math.max(0, track.scrollWidth - nextWidth);
        if (width === nextWidth && horizontalTravel === nextTravel) return;
        measure();
        ScrollTrigger.refresh();
      });
      resize.observe(frame);
      return () => {
        disposed = true;
        animation.eventCallback("onUpdate", null);
        for (const milestone of milestones) {
          milestone.depth?.style.removeProperty("transform");
          milestone.depth?.style.removeProperty("filter");
          milestone.depth?.style.removeProperty("opacity");
          milestone.depth?.style.removeProperty("--reading-fill");
        }
        resize.disconnect();
        trigger.current = null;
        readingStops.current = [];
        section.removeAttribute("data-animated");
        section.style.removeProperty("--timeline-travel");
        section.style.removeProperty("--timeline-frame-width");
      };
    });
    return () => media.revert();
  }, { scope: root, dependencies: [items.length], revertOnUpdate: true });

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const scroll = trigger.current;
    if (!scroll || event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const distance = scroll.end - scroll.start;
    const position = scroll.progress * distance;
    const stops = readingStops.current;
    const next = event.key === "Home" ? 0 : event.key === "End" ? distance
      : event.key === "ArrowRight" ? stops.find(stop => stop.start > position + 2)?.fillEnd ?? distance
      : stops.findLast(stop => stop.end < position - 2)?.fillEnd ?? 0;
    scrollImmediately(scroll.start + next);
  }

  if (!items.length) return null;
  return (
    <div ref={root} className={styles.root} style={{ "--milestone-count": items.length } as CSSProperties}>
      <div ref={viewport} className={styles.viewport} tabIndex={0} role="group" aria-label={label} aria-describedby={hintId} onKeyDown={onKeyDown}>
        <div ref={slider} className={styles.slider}>
          <div className={styles.intro}>
            {showJourneyGraphic && (
              <div className={styles.journeyGraphic} aria-hidden="true">
                <div className={styles.journeySteps}>
                  {items.map((item, index) => (
                    <span key={item.id} className={styles.journeyStep}
                      style={{ "--step-level": index / Math.max(1, items.length - 1) } as CSSProperties} />
                  ))}
                </div>
              </div>
            )}
            <p className={styles.introTitle}>{title}</p>
            <p className={styles.periodLabel}>{periodLabel}</p>
          </div>
          <ol className={styles.milestones} aria-label={label}>
            <li role="presentation" className={styles.baseline} aria-hidden="true"><div ref={progress} className={styles.progress} /></li>
            {items.map((item, index) => {
              const description = item.description.split("\n").filter(Boolean);
              const titleWords = wordCount(item.title);
              const titleShare = description.length
                ? gsap.utils.clamp(.2, .55, titleWords / Math.max(1, titleWords + wordCount(item.description)))
                : 1;
              return (
                <li key={item.id} data-milestone className={cn(styles.milestone, index % 2 ? styles.bottom : styles.top)} style={{ gridColumn: index + 1 }}>
                  <div data-stem className={styles.stem} aria-hidden="true" />
                  <div data-dot className={styles.dot} aria-hidden="true" />
                  <div data-depth className={styles.depth} style={{ "--title-share": titleShare } as CSSProperties}>
                    <div data-reveal>
                      <p className={styles.period}>{item.period}</p>
                      <Heading className={styles.company}>
                        <span className="scroll-text-fill">{item.title}</span>
                      </Heading>
                      <p className={styles.role}>{item.role}</p>
                    </div>
                    <ul data-reveal className={styles.description} style={{ "--description-count": description.length } as CSSProperties}>
                      {description.map((line, lineIndex) => (
                        <li key={line} style={{ "--description-index": lineIndex } as CSSProperties}>
                          <span className="scroll-text-fill">{line.replace(/^[•-]\s*/, "")}</span>
                        </li>
                      ))}
                    </ul>
                    {item.clients && <ClientLinks clients={item.clients} />}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <p id={hintId} className={styles.hint}>{hint}</p>
      </div>
    </div>
  );
}
