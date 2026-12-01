"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FallingBadges } from "@/components/ui/FallingBadges";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import { scrollImmediately } from "@/lib/scroll";
import profileImage from "@/images/profile.png";
import styles from "./MobilePortfolio.module.css";

const { personal, projects } = portfolioData;
const copy = portfolioCopy.mobilePortfolio;
gsap.registerPlugin(useGSAP, ScrollTrigger);

export function MobilePortfolio() {
  return (
    <div className={styles.portfolio}>
      <section id="home" className="section-shell" aria-labelledby="hero-heading">
        <FallingBadges labels={copy.badges} hint={copy.badgeHint} />
        <div className={styles.profile}>
          <Image src={profileImage} alt="" width={60} height={80} className={styles.avatar} />
          <div>
            <h1 id="hero-heading" className={styles.name} tabIndex={-1}>{personal.name}</h1>
            <p className={styles.role}>{personal.role}</p>
          </div>
        </div>
        <p className={styles.bio}>{personal.bio}</p>
        <div className={styles.links}>
          <a href={personal.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} /></a>
          <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} /></a>
          <a href={`mailto:${personal.email}`}>{copy.email} <ArrowUpRight size={15} /></a>
          <a href="/Rrezon_Curraj_CV.pdf" download>{portfolioCopy.hero.cv} <ArrowUpRight size={15} /></a>
        </div>
      </section>
      {projects.length > 0 && <MobileSelectedWork />}
    </div>
  );
}

function MobileSelectedWork() {
  const showcase = useRef<HTMLElement>(null);
  const runway = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const stops = useRef<number[]>([]);
  const activeIndex = useRef(0);
  const [index, setIndex] = useState(0);

  function updateIndex(position: number) {
    const offsets = stops.current;
    if (!offsets.length) return;
    let nearest = 0;
    while (nearest + 1 < offsets.length && position >= (offsets[nearest] + offsets[nearest + 1]) / 2) {
      nearest++;
    }
    if (nearest === activeIndex.current) return;
    activeIndex.current = nearest;
    setIndex(nearest);
  }

  useGSAP(() => {
    const section = showcase.current;
    const scroller = viewport.current;
    const list = track.current;
    const sticky = panel.current;
    if (!section || !scroller || !list || !sticky || !runway.current) return;
    const measure = () => {
      const cards = Array.from(list.children) as HTMLElement[];
      const first = cards[0]?.offsetLeft ?? 0;
      stops.current = cards.map(card => card.offsetLeft - first);
      return stops.current.at(-1) ?? 0;
    };
    measure();

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 641px)", () => {
      let travel = measure();
      if (travel <= 0) return;
      scroller.scrollLeft = 0;
      section.dataset.scrollDriven = "";
      section.style.setProperty("--showcase-travel", `${travel}px`);
      const syncIndex = (self: ScrollTrigger) => updateIndex(self.progress * travel);
      const animation = gsap.to(list, {
        x: () => -travel,
        force3D: true,
        ease: "none",
        scrollTrigger: {
          trigger: runway.current,
          start: () => `top top+=${parseFloat(getComputedStyle(sticky).top)}`,
          end: () => `+=${travel}`,
          scrub: true,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            travel = measure();
            section.style.setProperty("--showcase-travel", `${travel}px`);
          },
          onRefresh: syncIndex,
          onUpdate: syncIndex,
        },
      });
      trigger.current = animation.scrollTrigger ?? null;

      return () => {
        trigger.current = null;
        delete section.dataset.scrollDriven;
        section.style.removeProperty("--showcase-travel");
        scroller.scrollLeft = stops.current[activeIndex.current] ?? 0;
      };
    });

    const observer = new ResizeObserver(() => {
      if (trigger.current) return; // The page's shared ScrollTrigger refresh measures the pinned mode.
      measure();
      updateIndex(scroller.scrollLeft);
    });
    observer.observe(list);
    return () => {
      observer.disconnect();
      media.revert();
    };
  }, { scope: showcase });

  function select(next: number, focusCard = false) {
    const destination = Math.max(0, Math.min(projects.length - 1, next));
    const offset = stops.current[destination] ?? 0;
    const scroll = trigger.current;
    if (scroll) {
      // Direct navigation uses the same vertical scroll coordinate as gestures.
      scrollImmediately(scroll.start + offset);
    } else {
      viewport.current?.scrollTo({ left: offset, behavior: "instant" });
    }
    updateIndex(offset);
    if (focusCard) {
      track.current?.children[destination]?.querySelector("a")?.focus({ preventScroll: true });
    }
  }

  return (
    <section ref={showcase} id="projects" className={styles.showcase} aria-labelledby="mobile-work-title">
      <div ref={runway} className={styles.runway}>
        <div ref={panel} className={styles.panel}>
          <h2 id="mobile-work-title" className={styles.workTitle}>{portfolioCopy.projects.title}</h2>
          <div
            ref={viewport}
            className={styles.viewport}
            onScroll={event => {
              if (!trigger.current) updateIndex(event.currentTarget.scrollLeft);
            }}
            onKeyDown={event => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? 0
                : event.key === "End" ? projects.length - 1
                : activeIndex.current + (event.key === "ArrowRight" ? 1 : -1);
              select(next, true);
            }}
            data-lenis-prevent-horizontal
          >
            <ul ref={track} className={styles.track}>
              {projects.map((project, i) => (
                <li key={project.slug} className={styles.card} data-current={i === index}>
                  <Link
                    href={project.caseStudy ? `/projects/${project.slug}` : project.link}
                    prefetch={false}
                    onFocus={event => {
                      if (trigger.current && event.currentTarget.matches(":focus-visible") && i !== activeIndex.current) select(i);
                    }}
                    {...(!project.caseStudy ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <div className={styles.cover}>
                      <Image src={project.image} alt="" fill sizes="(max-width: 435px) calc(100vw - 96px), 340px" draggable={false} />
                    </div>
                    <div className={styles.details}>
                      <h3>{project.displayTitle ?? project.title}<ArrowUpRight size={19} aria-hidden="true" /></h3>
                      <div className={styles.tags}>{project.tech.slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}</div>
                      <p>{project.summary ?? project.description}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {projects.length > 1 && (
            <div className={styles.controls}>
              {projects.map((project, i) => (
                <button key={project.slug} type="button" aria-label={project.displayTitle ?? project.title}
                  aria-current={index === i ? "true" : undefined} onClick={() => select(i)}>
                  <span className={styles.dot} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
