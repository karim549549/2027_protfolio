"use client";

import { useEffect, useRef } from "react";

/** Colour of each particle in the tail, and how quickly it follows. */
const TAIL = [
  { color: "#22c3b6", follow: 26, size: 7 },
  { color: "#ef5a34", follow: 19, size: 6 },
  { color: "#e8b04a", follow: 14, size: 5 },
  { color: "#22c3b6", follow: 11, size: 4 },
  { color: "#ef5a34", follow: 8.5, size: 3.5 },
  { color: "#e8b04a", follow: 7, size: 3 },
];

/**
 * Replaces the mouse pointer. The dot sits exactly on the pointer; a tail of
 * particles strings out behind it. Its shape comes from the nearest
 * `data-cursor` ("lens" or "open"), or "link" over anything clickable. The
 * normal pointer only goes away once this one is on screen.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const tail = tailRef.current;
    if (!dot || !tail) return;

    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const particles = [...tail.children].map((child) => ({
      element: child as HTMLElement,
      x: 0,
      y: 0,
    }));
    const pointer = { x: 0, y: 0 };
    let isShown = false;
    let frame = 0;
    let last = 0;

    const drawTail = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      let farthest = 0;
      particles.forEach((particle, index) => {
        const step = 1 - Math.exp(-delta * TAIL[index].follow);
        particle.x += (pointer.x - particle.x) * step;
        particle.y += (pointer.y - particle.y) * step;
        const distance = Math.hypot(pointer.x - particle.x, pointer.y - particle.y);
        farthest = Math.max(farthest, distance);
        particle.element.style.transform = `translate(${particle.x}px, ${particle.y}px)`;
        // Particles tuck away under the dot when it stops.
        particle.element.style.opacity = `${Math.min(1, distance / 14)}`;
      });
      frame = farthest > 0.2 ? requestAnimationFrame(drawTail) : 0;
    };

    const hide = () => {
      isShown = false;
      root.classList.remove("has-custom-cursor");
    };

    const onPointerMove = (event: PointerEvent) => {
      // A finger or pen gets no cursor, and a hybrid laptop can switch at any time.
      if (event.pointerType !== "mouse") return hide();
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      dot.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
      if (!isShown) {
        isShown = true;
        root.classList.add("has-custom-cursor");
        particles.forEach((particle) => Object.assign(particle, pointer));
      }
      if (!still && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(drawTail);
      }
    };

    // Also fires when the page moves under a pointer that is standing still.
    const onPointerOver = (event: PointerEvent) => {
      const under = event.target instanceof Element ? event.target : null;
      const marked = under?.closest<HTMLElement>("[data-cursor], a, button");
      dot.dataset.shape = marked ? (marked.dataset.cursor ?? "link") : "dot";
    };
    const onPointerDown = () => dot.toggleAttribute("data-pressed", true);
    const onPointerUp = () => dot.toggleAttribute("data-pressed", false);

    addEventListener("pointermove", onPointerMove, { passive: true });
    addEventListener("pointerover", onPointerOver, { passive: true });
    addEventListener("pointerdown", onPointerDown, { passive: true });
    addEventListener("pointerup", onPointerUp, { passive: true });
    addEventListener("pointercancel", onPointerUp, { passive: true });
    root.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(frame);
      hide();
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("pointerover", onPointerOver);
      removeEventListener("pointerdown", onPointerDown);
      removeEventListener("pointerup", onPointerUp);
      removeEventListener("pointercancel", onPointerUp);
      root.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <>
      <div ref={tailRef} aria-hidden="true" className="cursor-tail">
        {TAIL.map(({ color, size }, index) => (
          <span
            key={index}
            style={{ width: size, height: size, margin: -size / 2, background: color }}
          />
        ))}
      </div>
      <div ref={dotRef} aria-hidden="true" className="cursor-dot" data-shape="dot">
        <span className="cursor-shape">
          <span className="cursor-label">Open</span>
        </span>
      </div>
    </>
  );
}
