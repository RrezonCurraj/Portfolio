"use client";

import { useCallback, useEffect, useRef, type MouseEvent, type RefObject } from "react";
import { ArrowUpRight, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useMode } from "@/components/Providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import { navigateToSection } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import styles from "@/components/FullScreenMenu.module.css";

gsap.registerPlugin(useGSAP);

export function FullScreenMenu({ open, activeId, triggerRef, onRequestClose }: {
  open: boolean;
  activeId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onRequestClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const restoreOverflow = useRef<(() => void) | null>(null);
  const pendingAction = useRef<(() => void) | null>(null);
  const navigationFrame = useRef(0);
  const pendingSection = useRef<string | null>(null);
  const { isRecruiterMode, toggleMode } = useMode();
  const copy = portfolioCopy.header;
  const secondary = portfolioCopy.mobile.background.filter(item => item.id === "skills" || item.id === "education");
  const scheduleNavigation = useCallback((id: string) => {
    cancelAnimationFrame(navigationFrame.current);
    navigationFrame.current = requestAnimationFrame(() => {
      navigationFrame.current = 0;
      void navigateToSection(id);
    });
  }, []);

  useEffect(() => {
    if (isRecruiterMode || !pendingSection.current) return;
    const id = pendingSection.current;
    pendingSection.current = null;
    scheduleNavigation(id);
  }, [isRecruiterMode, scheduleNavigation]);

  useGSAP(() => {
    const root = dialog.current;
    if (!root) return;
    const timeline = gsap.timeline({ paused: true })
      .fromTo(root.querySelector(`.${styles.surface}`),
        { yPercent: -100 }, { yPercent: 0, duration: .55, ease: "expo.out" }, 0)
      .fromTo(root.querySelectorAll(`.${styles.linkInner}`),
        { yPercent: 115, skewY: 5 },
        { yPercent: 0, skewY: 0, duration: .55, stagger: .045, ease: "power4.out" }, .08)
      .fromTo(root.querySelectorAll("[data-menu-meta]"),
        { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .32, stagger: .035, ease: "power3.out" }, .18);
    animation.current = timeline;
    return () => { timeline.kill(); animation.current = null; };
  }, { scope: dialog });

  const finishClose = useCallback(() => {
    const root = dialog.current;
    if (!root?.open) return;
    root.close();
    restoreOverflow.current?.();
    restoreOverflow.current = null;
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) action();
    else triggerRef.current?.focus({ preventScroll: true });
  }, [triggerRef]);

  useEffect(() => {
    const root = dialog.current;
    const timeline = animation.current;
    if (!root || !timeline) return;
    timeline.eventCallback("onReverseComplete", null);
    if (open) {
      if (!root.open) {
        const documentRoot = document.documentElement;
        const overflow = documentRoot.style.overflow;
        restoreOverflow.current = () => { documentRoot.style.overflow = overflow; };
        documentRoot.style.overflow = "hidden";
        root.showModal();
      }
      closeButton.current?.focus({ preventScroll: true });
      if (prefersReducedMotion()) timeline.progress(1).pause();
      else timeline.timeScale(1).play();
    } else if (root.open) {
      if (prefersReducedMotion() || timeline.progress() === 0) finishClose();
      else timeline.eventCallback("onReverseComplete", finishClose).timeScale(2.8).reverse();
    }
  }, [open, finishClose]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!dialog.current?.open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onRequestClose();
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        event.stopImmediatePropagation();
      } else if (event.key === "Tab") {
        const controls = dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        const first = controls?.[0];
        const last = controls?.[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (!motion.matches || !dialog.current?.open) return;
      if (open) animation.current?.progress(1).pause();
      else { animation.current?.pause(0, true); finishClose(); }
    };
    window.addEventListener("keydown", onKeyDown, true);
    motion.addEventListener("change", onMotionChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      motion.removeEventListener("change", onMotionChange);
    };
  }, [open, onRequestClose, finishClose]);

  useEffect(() => () => {
    restoreOverflow.current?.();
    restoreOverflow.current = null;
    cancelAnimationFrame(navigationFrame.current);
  }, []);

  const selectSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    pendingAction.current = () => {
      if (isRecruiterMode) { pendingSection.current = id; toggleMode(); }
      else scheduleNavigation(id);
    };
    onRequestClose();
  };

  return (
    <dialog
      ref={dialog}
      id="site-menu"
      className={styles.dialog}
      aria-label={portfolioCopy.mobile.menu}
      aria-modal="true"
      aria-hidden={!open || undefined}
      inert={!open}
      data-state={open ? "open" : "closing"}
      data-lenis-prevent
      onCancel={event => { event.preventDefault(); onRequestClose(); }}
    >
      <div className={styles.surface} aria-hidden="true" />
      <div className={styles.layout}>
        <div className={styles.top} data-menu-meta>
          <span className="wordmark">{portfolioData.personal.name.split(" ")[0].toLowerCase()}<span aria-hidden="true">®</span></span>
          <button ref={closeButton} type="button" className={styles.close} aria-label={copy.closeMenu} onClick={onRequestClose}>
            <span>{copy.menuClose}</span><X size={24} aria-hidden="true" />
          </button>
        </div>
        <nav className={styles.body} aria-label={copy.additionalNavigation}>
          <div className={styles.primary}>
            {portfolioCopy.navigation.map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(styles.link, activeId === item.id && styles.current)}
                aria-current={activeId === item.id ? "location" : undefined}
                onClick={event => selectSection(event, item.id)}
              >
                <span className={styles.linkMask}><span className={styles.linkInner}>{item.label}</span></span>
                <ArrowUpRight className={styles.linkArrow} aria-hidden="true" />
              </a>
            ))}
          </div>
          <div className={styles.aside}>
            <div className={styles.secondary} data-menu-meta>
              {secondary.map(item => <a key={item.id} href={`#${item.id}`} onClick={event => selectSection(event, item.id)}>{item.label}<ArrowUpRight size={15} aria-hidden="true" /></a>)}
            </div>
            <div className={styles.contact} data-menu-meta>
              <p>{portfolioData.personal.role}</p>
              <a href={`mailto:${portfolioData.personal.email}`}>{portfolioData.personal.email}</a>
              <div className={styles.socials}>
                <a href={portfolioData.personal.github} target="_blank" rel="noopener noreferrer">{portfolioCopy.contact.github}<ArrowUpRight size={15} aria-hidden="true" /></a>
                <a href={portfolioData.personal.linkedin} target="_blank" rel="noopener noreferrer">{portfolioCopy.contact.linkedin}<ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <div className={styles.bottom} data-menu-meta>
            <a href="/Rrezon_Curraj_CV.pdf" download>{portfolioCopy.hero.cv}<ArrowUpRight size={16} aria-hidden="true" /></a>
            <button type="button" onClick={() => { pendingAction.current = toggleMode; onRequestClose(); }}>{isRecruiterMode ? copy.portfolio : copy.resume}<ArrowUpRight size={16} aria-hidden="true" /></button>
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </dialog>
  );
}
