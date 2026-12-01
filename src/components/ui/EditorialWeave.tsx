"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

const SEGMENTS = 92;
const STRANDS = 20;
const ROW = STRANDS + 1;

export function EditorialWeave({ started, x, y }: {
  started: boolean;
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!started || !element || typeof ResizeObserver === "undefined" || typeof IntersectionObserver === "undefined") return;
    const context = element.getContext("2d");
    if (!context) return;
    const ctx = context;
    const ribbon = Array.from({ length: (SEGMENTS + 1) * ROW }, (_, index) => {
      const angle = Math.floor(index / ROW) / SEGMENTS * 2 * Math.PI;
      const band = (index % ROW / STRANDS - .5) * .99;
      const twist = angle * 1.5 + .42;
      const radius = 1.16 + Math.cos(angle * 3) * .09 + band * Math.cos(twist);
      return [radius * Math.cos(angle), radius * Math.sin(angle), band * Math.sin(twist)] as const;
    });
    const coordinates = new Float32Array(ribbon.length * 3);
    const strips = Array.from({ length: SEGMENTS }, (_, index) => ({ index, depth: 0, shade: 0 }));
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let palette: string[] = [];
    let thread = "";
    let edge = "";

    function readTheme() {
      const dark = document.documentElement.dataset.theme === "dark";
      const colors = getComputedStyle(document.documentElement);
      const primary = colors.getPropertyValue("--primary").trim();
      thread = dark ? "rgba(15, 20, 9, .50)" : "rgba(26, 35, 18, .42)";
      edge = dark ? "#e4f5b9" : "#28361c";
      palette = Array.from({ length: 36 }, (_, i) => {
        const ratio = i / 35;
        const base = dark ? "#26331b" : "#1e2b12";
        return ratio < .72
          ? `color-mix(in srgb, ${primary} ${ratio / .72 * 100}%, ${base})`
          : `color-mix(in srgb, #e6f3c4 ${(ratio - .72) / .28 * 70}%, ${primary})`;
      });
      schedule();
    }

    function draw() {
      frame = 0;
      if (!visible || !width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const rotX = .55 + (reduce.matches ? 0 : y.get() * .42);
      const rotY = -.32 + (reduce.matches ? 0 : x.get() * .62);
      const sinX = Math.sin(rotX), cosX = Math.cos(rotX);
      const sinY = Math.sin(rotY), cosY = Math.cos(rotY);
      const sinZ = -.34, cosZ = Math.sqrt(1 - sinZ * sinZ);
      let extentX = 0;
      let extentY = 0;

      for (let i = 0; i < ribbon.length; i++) {
        const [vx, vy, vz] = ribbon[i];
        const rx = vx * cosY + vz * sinY;
        const rz = vz * cosY - vx * sinY;
        const ry = vy * cosX - rz * sinX;
        const depth = vy * sinX + rz * cosX;
        const perspective = 5.6 / (5.6 - depth);
        const screenX = (rx * cosZ - ry * sinZ) * perspective;
        const screenY = (rx * sinZ + ry * cosZ) * perspective;
        extentX = Math.max(extentX, Math.abs(screenX));
        extentY = Math.max(extentY, Math.abs(screenY));
        coordinates[i * 3] = screenX;
        coordinates[i * 3 + 1] = screenY;
        coordinates[i * 3 + 2] = depth;
      }

      const scale = Math.min(width / 3.55, height / 3.2, width * .46 / extentX, height * .46 / extentY);
      for (let i = 0; i < coordinates.length; i += 3) {
        coordinates[i] = width / 2 + coordinates[i] * scale;
        coordinates[i + 1] = height / 2 - coordinates[i + 1] * scale;
      }

      for (const strip of strips) {
        const a = strip.index * ROW * 3;
        const b = a + ROW * 3;
        const c = a + STRANDS * 3;
        strip.depth = (coordinates[a + 2] + coordinates[b + 2] + coordinates[c + 2]) / 3;
        const ux = coordinates[b] - coordinates[a];
        const uy = coordinates[b + 1] - coordinates[a + 1];
        const vx = coordinates[c] - coordinates[a];
        const vy = coordinates[c + 1] - coordinates[a + 1];
        const facing = Math.abs(ux * vy - uy * vx) / Math.max(1, Math.hypot(ux, uy) * Math.hypot(vx, vy));
        strip.shade = Math.round(Math.min(1, .18 + .55 * facing + .26 * Math.max(0, strip.depth)) * 35);
      }
      strips.sort((a, b) => a.depth - b.depth);

      const point = (i: number, move = false) => {
        if (move) ctx.moveTo(coordinates[i], coordinates[i + 1]);
        else ctx.lineTo(coordinates[i], coordinates[i + 1]);
      };

      ctx.lineJoin = "round";
      for (const { index, shade } of strips) {
        const start = index * ROW * 3;
        const next = start + ROW * 3;
        const last = STRANDS * 3;
        ctx.beginPath();
        point(start, true);
        point(next);
        point(next + last);
        point(start + last);
        ctx.closePath();
        ctx.fillStyle = ctx.strokeStyle = palette[shade];
        ctx.lineWidth = .9;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        for (let strand = 1; strand < STRANDS; strand++) {
          point(start + strand * 3, true);
          point(next + strand * 3);
        }
        if (index % 4 === 0) {
          point(start, true);
          point(start + last);
        }
        ctx.strokeStyle = thread;
        ctx.lineWidth = .8;
        ctx.stroke();

        ctx.beginPath();
        point(start, true);
        point(next);
        point(start + last, true);
        point(next + last);
        ctx.strokeStyle = edge;
        ctx.lineWidth = .85;
        ctx.stroke();
      }
    }

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    const resize = () => {
      const nextWidth = element.clientWidth;
      const nextHeight = element.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (width === nextWidth && height === nextHeight && element.width === Math.round(width * dpr)) return;
      width = nextWidth;
      height = nextHeight;
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };

    const size = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else { cancelAnimationFrame(frame); frame = 0; }
    });
    const theme = new MutationObserver(readTheme);
    readTheme();
    resize();
    size.observe(element);
    intersection.observe(element);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const updateMotion = () => { if (!reduce.matches) schedule(); };
    const stopX = x.on("change", updateMotion);
    const stopY = y.on("change", updateMotion);
    reduce.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      intersection.disconnect();
      theme.disconnect();
      stopX();
      stopY();
      reduce.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [started, x, y]);

  return <canvas ref={canvas} className="ea-weave-canvas" aria-hidden="true" />;
}
