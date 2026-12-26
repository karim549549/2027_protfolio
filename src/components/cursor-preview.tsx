"use client";

import { useEffect, useRef, useState } from "react";

export type Preview = { id: string; video: string };

/** Share of the remaining distance the window covers each 60th of a second. */
const CHASE = 0.16;
const MAX_TILT = 14;
const EDGE_GAP = 12;
/** Leaves room for the custom cursor's "Open" badge. */
const CURSOR_GAP = 46;

/**
 * A small window that chases the cursor and plays the site under it. It opens
 * over any element marked `data-preview`, and leans into its own movement.
 * Only for a real mouse; touch screens never see it.
 */
export function CursorPreview({ previews }: { previews: Preview[] }) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);
  const [active, setActive] = useState(-1);
  const isOpen = active !== -1;
  // Keeps the last site in view while the window closes.
  const [shown, setShown] = useState(0);
  if (isOpen && shown !== active) setShown(active);

  useEffect(() => {
    const mouse = matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mouse.matches);
    update();
    mouse.addEventListener("change", update);
    return () => mouse.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = windowRef.current;
    if (!canHover || !element) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const place = { x: 0, y: 0 };
    let current = -1;
    let frame = 0;
    let last = 0;

    const aim = (event: PointerEvent) => {
      const { offsetWidth: width, offsetHeight: height } = element;
      // Sits beside the cursor so the title under it stays readable.
      const right = event.clientX + CURSOR_GAP;
      const fitsRight = right + width + EDGE_GAP <= innerWidth;
      target.x = fitsRight ? right : event.clientX - CURSOR_GAP - width;
      target.y = Math.min(
        Math.max(event.clientY - height / 2, EDGE_GAP),
        innerHeight - height - EDGE_GAP,
      );
    };

    const move = (now: number) => {
      const step = still ? 1 : 1 - (1 - CHASE) ** ((now - last) / (1000 / 60));
      last = now;
      const movedX = (target.x - place.x) * step;
      const movedY = (target.y - place.y) * step;
      place.x += movedX;
      place.y += movedY;
      const lean = (moved: number) =>
        still ? 0 : Math.min(Math.max(moved * 0.7, -MAX_TILT), MAX_TILT);
      element.style.transform = `translate(${place.x}px, ${place.y}px) perspective(700px) rotateY(${lean(movedX)}deg) rotateX(${-lean(movedY)}deg) rotate(${lean(movedX) * 0.35}deg)`;

      const isSettled =
        Math.abs(target.x - place.x) < 0.1 && Math.abs(target.y - place.y) < 0.1;
      frame = isSettled ? 0 : requestAnimationFrame(move);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const under = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-preview]") : null;
      const next = previews.findIndex((preview) => preview.id === under?.dataset.preview);
      if (next !== -1) {
        aim(event);
        if (current === -1) Object.assign(place, target);
        if (!frame) {
          last = performance.now();
          frame = requestAnimationFrame(move);
        }
      }
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    const close = () => {
      current = -1;
      setActive(-1);
    };

    const scroller = document.getElementById("scroller");
    addEventListener("pointermove", onPointerMove, { passive: true });
    scroller?.addEventListener("scroll", close, { passive: true });
    document.documentElement.addEventListener("pointerleave", close);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", onPointerMove);
      scroller?.removeEventListener("scroll", close);
      document.documentElement.removeEventListener("pointerleave", close);
    };
  }, [canHover, previews]);

  // Only the site on show plays.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    windowRef.current?.querySelectorAll("video").forEach((video, index) => {
      if (index === active && !still) video.play().catch(() => {});
      else video.pause();
    });
  }, [active, canHover]);

  if (!canHover) return null;

  return (
    <div ref={windowRef} aria-hidden="true" className="cursor-preview" data-open={isOpen || undefined}>
      <div className="cursor-preview-window">
        <div
          className="cursor-preview-reel"
          style={{ transform: `translateY(calc(${-shown} * (100% + 8px)))` }}
        >
          {previews.map((preview) => (
            <video key={preview.id} src={preview.video} muted loop playsInline preload="auto" />
          ))}
        </div>
      </div>
    </div>
  );
}
