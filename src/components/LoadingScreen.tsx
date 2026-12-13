"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AskRrezon } from "@/components/AskRrezon";
import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import styles from "@/components/LoadingScreen.module.css";

type Phase = "pending" | "playing" | "zooming" | "leaving" | "done";
type LoadingState = { phase: Phase; exitMark: { height: number; scale: number } | null };
type Palette = { background: string; logoColor: string; plateColor: string; look: "light" | "dark" };
const SESSION_KEY = "portfolio-intro-seen:v3";
const EXIT_MS = 450;
const ZOOM_MS = 650;

export function LoadingScreen({ children }: { children: ReactNode }) {
  const [{ phase, exitMark }, setState] = useState<LoadingState>({ phase: "pending", exitMark: null });
  const [palette, setPalette] = useState<Palette | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const active = phase === "playing" || phase === "zooming" || phase === "leaving";
  const copy = portfolioCopy.loadingScreen;
  const setPhase = useCallback((next: Phase) => setState(current => current.phase === next ? current : { ...current, phase: next }), []);
  const finish = useCallback(() => setState(current => current.phase === "playing" || current.phase === "zooming" ? { ...current, phase: "leaving" } : current), []);
  const zoomIntoPage = useCallback(() => {
    const bounds = stage.current?.getBoundingClientRect();
    // Match the supplied engine's final settled logo, then zoom through its upright.
    const tile = bounds?.width && bounds.height ? Math.min(250, Math.min(bounds.width, bounds.height) / 1.75) : 240;
    const height = Math.max(1, tile * 0.64 * 0.955 * 0.85);
    const mark = { height, scale: Math.max(24, window.innerWidth * 1.3 / (height * 9 / 38)) };
    setState(current => current.phase === "playing" ? { phase: "zooming", exitMark: mark } : current);
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = requestAnimationFrame(() => {
      let seen = false;
      try { seen = sessionStorage.getItem(SESSION_KEY) === "true"; } catch { /* Continue without storage. */ }
      if (seen || motion.matches) {
        setPhase("done");
        return;
      }
      const root = document.documentElement;
      const colors = getComputedStyle(root);
      setPalette({
        background: colors.getPropertyValue("--background").trim(),
        logoColor: colors.getPropertyValue("--primary").trim(),
        plateColor: colors.getPropertyValue("--surface").trim(),
        look: root.dataset.theme === "dark" ? "dark" : "light",
      });
      setPhase("playing");
    });
    const updateMotion = () => { if (motion.matches) setPhase("done"); };
    motion.addEventListener("change", updateMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", updateMotion);
    };
  }, [setPhase]);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousFocus = document.activeElement;
    const currentOverlay = overlay.current;
    const currentContent = content.current;
    root.style.overflow = "hidden";
    skip.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      const commandShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (event.key !== "Escape" && event.key !== "Tab" && !commandShortcut) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === "Escape") finish();
      if (event.key === "Tab") skip.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
      if (!currentOverlay?.contains(document.activeElement) && document.activeElement !== document.body) return;
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      } else {
        const heading = currentContent?.querySelector("h1");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
    };
  }, [active, finish]);

  useEffect(() => {
    if (phase !== "playing" && phase !== "zooming" && phase !== "leaving") return;
    const timer = window.setTimeout(
      phase === "playing" ? finish : () => setPhase("done"),
      phase === "playing" ? 6000 : phase === "zooming" ? ZOOM_MS : EXIT_MS,
    );
    if (phase === "zooming" || phase === "leaving") {
      try { sessionStorage.setItem(SESSION_KEY, "true"); } catch { /* Dismiss even when storage is unavailable. */ }
    }
    return () => window.clearTimeout(timer);
  }, [phase, finish, setPhase]);

  return (
    <>
      {phase !== "done" && (
        <div
          ref={overlay}
          className={cn("portfolio-loader", styles.overlay)}
          data-state={phase}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-loader-title"
          style={{
            "--loader-exit": `${EXIT_MS}ms`,
            "--loader-zoom-duration": `${ZOOM_MS}ms`,
            "--loader-zoom": exitMark?.scale ?? 64,
            "--loader-logo": `url("data:image/svg+xml,${encodeURIComponent(copy.logo)}")`,
          } as CSSProperties}
        >
          <div className={styles.identity}>
            <span>{portfolioData.personal.name}</span>
            <span>{copy.discipline}</span>
          </div>
          <div className={styles.center}>
            <div ref={stage} className={styles.stage}>
              {phase !== "pending" && palette && (
                <GlassIconReveal
                  {...palette}
                  logo={copy.logo}
                  label={portfolioData.personal.name}
                  loop={false}
                  speed={1.35}
                  tileSize={250}
                  logoScale={0.64}
                  finalScale={0.85}
                  iconPlate={false}
                  className={styles.reveal}
                  onComplete={zoomIntoPage}
                  onError={finish}
                />
              )}
              {exitMark && (phase === "zooming" || phase === "leaving") && (
                <div className={styles.zoomLayer} aria-hidden="true">
                  <span
                    className={styles.zoomMark}
                    style={{ height: exitMark.height, width: exitMark.height * 35 / 38 }}
                  />
                </div>
              )}
            </div>
            <p id="portfolio-loader-title" className={styles.label}>{copy.label}</p>
          </div>
          <button ref={skip} type="button" className={styles.skip} onClick={finish}>
            {copy.skip}<span aria-hidden="true">↗</span>
          </button>
        </div>
      )}
      {phase === "done" && <AskRrezon />}
      <noscript><style>{".portfolio-loader{display:none!important}"}</style></noscript>
      <div ref={content} className={styles.content} data-portfolio-intro data-state={phase} inert={active} aria-hidden={active || undefined}>{children}</div>
    </>
  );
}
