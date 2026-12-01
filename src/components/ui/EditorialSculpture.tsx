"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { portfolioCopy } from "@/data/portfolio";
import type { createEditorialSculpture } from "@/lib/editorial-sculpture";

const logo = portfolioCopy.loadingScreen.logo;
const fallback = {
  "--sculpture-mark": `url("data:image/svg+xml,${encodeURIComponent(logo)}")`,
} as CSSProperties;

export function EditorialSculpture({ started }: { started: boolean }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = container.current;
    const hero = host?.closest<HTMLElement>(".ea-hero");
    if (!started || !host || !hero || typeof IntersectionObserver === "undefined") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sculpture: ReturnType<typeof createEditorialSculpture> | undefined;
    let inView = false;
    let loading = false;
    let disposed = false;

    const syncVisibility = () => sculpture?.setVisible(inView && !document.hidden);
    const syncMotion = () => sculpture?.setReducedMotion(preference.matches);
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || preference.matches || !inView || !sculpture) return;
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      const y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
      sculpture.move(x, y);
    };
    const onPointerLeave = () => sculpture?.reset();
    const onContextLost = (event: Event) => {
      event.preventDefault();
      sculpture?.dispose();
      sculpture = undefined;
      delete host.dataset.sculptureReady;
    };

    const launch = async () => {
      try {
        const { createEditorialSculpture } = await import("@/lib/editorial-sculpture");
        if (disposed || !inView || document.hidden) {
          loading = false;
          return;
        }
        sculpture = createEditorialSculpture(host, logo);
        syncVisibility();
        syncMotion();
        host.querySelector("canvas")?.addEventListener("webglcontextlost", onContextLost, { once: true });
        host.dataset.sculptureReady = "";
      } catch {
        // Keep the styled monogram if a browser cannot initialize WebGL.
      }
    }

    const resize = new ResizeObserver(() => sculpture?.resize());
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      resume();
    });

    function resume() {
      syncVisibility();
      if (!loading && inView && !document.hidden) {
        loading = true;
        void launch();
      }
    }

    observer.observe(host);
    resize.observe(host);
    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", resume);
    preference.addEventListener("change", syncMotion);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", resume);
      preference.removeEventListener("change", syncMotion);
      host.querySelector("canvas")?.removeEventListener("webglcontextlost", onContextLost);
      sculpture?.dispose();
      delete host.dataset.sculptureReady;
    };
  }, [started]);

  return (
    <div ref={container} className="ea-sculpture-surface" style={fallback} aria-hidden="true">
      <div className="ea-sculpture-mark" />
    </div>
  );
}
