"use client";

import { useEffect, useRef, useState } from "react";

export function FallingBadges({ labels, hint }: { labels: readonly string[]; hint: string }) {
  const zone = useRef<HTMLDivElement>(null);
  const [hintVisible, setHintVisible] = useState(false);

  useEffect(() => {
    const host = zone.current;
    if (!host) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(host.querySelectorAll<HTMLElement>("[data-badge]"));
    let dispose = () => {};

    function setup() {
      dispose();
      dispose = () => {};
      setHintVisible(false);
      if (preference.matches || !host?.clientWidth) return;

      let cancelled = false;
      dispose = () => { cancelled = true; };
      void import("matter-js").then(({ default: Matter }) => {
        if (cancelled) return;
        const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
        const engine = Engine.create({ enableSleeping: true });
        engine.gravity.y = 1.6;
        const width = host.clientWidth;
        const height = host.clientHeight;
        const wall = { isStatic: true };
        Composite.add(engine.world, [
          Bodies.rectangle(width / 2, height + 24, width + 100, 48, wall),
          Bodies.rectangle(-24, height / 2 - 200, 48, height + 600, wall),
          Bodies.rectangle(width + 24, height / 2 - 200, 48, height + 600, wall),
          Bodies.rectangle(width / 2, -324, width + 100, 48, wall),
        ]);
        const badges = elements.map((element, index) => {
          const w = element.offsetWidth;
          const h = element.offsetHeight;
          const x = w / 2 + (width - w) * ((index * .37 + .18) % 1);
          const body = Bodies.rectangle(x, -40 - index * 22, w, h, {
            chamfer: { radius: h / 2 - 1 }, friction: .7, restitution: .15,
          });
          Body.setAngle(body, (index % 3 - 1) * .32);
          return { element, body, w, h };
        });
        Composite.add(engine.world, badges.map(({ body }) => body));
        host.dataset.physics = "";
        let frame = 0;
        let previous = 0;
        let accumulator = 0;
        let visible = false;
        let settled = false;
        let drag: { pointer: number; joint: Matter.Constraint } | undefined;
        let interacted = false;

        function render() {
          for (const { element, body, w, h } of badges) {
            element.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
          }
        }

        function tick(time: number) {
          frame = 0;
          accumulator += previous ? Math.min(33, time - previous) : 1000 / 60;
          previous = time;
          while (accumulator >= 1000 / 60) {
            Engine.update(engine, 1000 / 60);
            accumulator -= 1000 / 60;
          }
          render();
          if (!drag && badges.every(({ body }) => body.isSleeping)) {
            settled = true;
            if (!interacted) setHintVisible(true);
          } else {
            schedule();
          }
        }

        function schedule() {
          if (visible && !document.hidden && !settled && !frame) {
            frame = requestAnimationFrame(tick);
          }
        }

        function syncVisibility() {
          if (visible && !document.hidden) {
            schedule();
          } else {
            cancelAnimationFrame(frame);
            frame = previous = accumulator = 0;
          }
        }

        const point = (event: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        };
        const down = (event: PointerEvent) => {
          if (drag || !event.isPrimary || event.button !== 0) return;
          const badge = badges.find(({ element }) => element === event.target);
          if (!badge) return;
          interacted = true;
          setHintVisible(false);
          const p = point(event);
          const joint = Constraint.create({
            pointA: p, bodyB: badge.body,
            pointB: { x: p.x - badge.body.position.x, y: p.y - badge.body.position.y },
            stiffness: .18, damping: .1, length: 0,
          });
          drag = { pointer: event.pointerId, joint };
          host.setPointerCapture(event.pointerId);
          Composite.add(engine.world, joint);
          Sleeping.set(badge.body, false);
          settled = false;
          schedule();
        };
        const move = (event: PointerEvent) => {
          if (drag?.pointer === event.pointerId) drag.joint.pointA = point(event);
        };
        const release = (event: PointerEvent) => {
          if (drag?.pointer !== event.pointerId) return;
          Composite.remove(engine.world, drag.joint);
          drag = undefined;
        };
        host.addEventListener("pointerdown", down);
        host.addEventListener("pointermove", move);
        host.addEventListener("lostpointercapture", release);
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncVisibility();
        });
        intersection.observe(host);
        document.addEventListener("visibilitychange", syncVisibility);
        render();
        dispose = () => {
          cancelAnimationFrame(frame);
          intersection.disconnect();
          document.removeEventListener("visibilitychange", syncVisibility);
          host.removeEventListener("pointerdown", down);
          host.removeEventListener("pointermove", move);
          host.removeEventListener("lostpointercapture", release);
          if (drag && host.hasPointerCapture(drag.pointer)) host.releasePointerCapture(drag.pointer);
          delete host.dataset.physics;
          elements.forEach(element => element.style.removeProperty("transform"));
          Composite.clear(engine.world, false);
          Engine.clear(engine);
        };
      }).catch(() => { /* The static badges remain available if physics cannot load. */ });
    }

    let width = host.clientWidth;
    const observer = new ResizeObserver(() => {
      if (host.clientWidth === width) return;
      width = host.clientWidth;
      setup();
    });
    observer.observe(host);
    preference.addEventListener("change", setup);
    setup();
    return () => {
      dispose();
      observer.disconnect();
      preference.removeEventListener("change", setup);
    };
  }, [labels]);

  return (
    <div className="mobile-badge-stage" ref={zone}>
      {labels.map(label => <span key={label} data-badge>{label}</span>)}
      {hintVisible && <p className="mobile-badge-hint">{hint}</p>}
    </div>
  );
}
