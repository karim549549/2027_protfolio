"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type Section = { id: string; label: string };

const NEXT_KEYS = ["ArrowRight", "ArrowDown", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];
const WHEEL_QUIET_MS = 140;
/** Share of a panel the wheel must cover before the page moves on. */
const MOVE_ON_AFTER = 0.06;

/**
 * Shows one full-screen panel per section, side by side. The mouse wheel,
 * trackpad and keyboard move sideways and always come to rest on a panel.
 * Touch screens use native swiping.
 */
export function HorizontalScroller({
  sections,
  children,
}: {
  sections: Section[];
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const count = sections.length;

  useEffect(() => {
    const scroller = scrollerRef.current;
    const content = scroller?.querySelector("main");
    if (!scroller || !content) return;

    const lenis = new Lenis({
      wrapper: scroller,
      content,
      orientation: "horizontal",
      gestureOrientation: "both",
      wheelMultiplier: 1.6,
      allowNestedScroll: true,
      anchors: true,
      autoRaf: true,
    });

    let width = scroller.clientWidth;
    let resting = 0;
    const goTo = (index: number, immediate = false) =>
      lenis.scrollTo(Math.min(Math.max(index, 0), count - 1) * width, { immediate });

    const showProgress = () => {
      // While the window is resizing, the old position means nothing.
      if (scroller.clientWidth !== width) return;
      const position = scroller.scrollLeft / width;
      resting = Math.round(position);
      setCurrent(resting);
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${(position + 1) / count})`;
    };
    showProgress();
    scroller.addEventListener("scroll", showProgress, { passive: true });

    let wheelTimer = 0;
    let wheelStart = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      if (wheelTimer) clearTimeout(wheelTimer);
      else wheelStart = Math.round(lenis.targetScroll / width);
      wheelTimer = window.setTimeout(() => {
        wheelTimer = 0;
        const position = lenis.targetScroll / width;
        const moved = position - wheelStart;
        if (Math.abs(moved) < MOVE_ON_AFTER) goTo(wheelStart);
        else goTo(moved > 0 ? Math.ceil(position - MOVE_ON_AFTER) : Math.floor(position + MOVE_ON_AFTER));
      }, WHEEL_QUIET_MS);
    };
    // Capture runs before Lenis, so the starting panel is read before it moves.
    scroller.addEventListener("wheel", onWheel, { passive: true, capture: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = Math.round(lenis.targetScroll / width);
      let destination: number;
      if (event.key === "Home") destination = 0;
      else if (event.key === "End") destination = count - 1;
      else if (PREVIOUS_KEYS.includes(event.key) || (event.key === " " && event.shiftKey)) {
        destination = target - 1;
      } else if (NEXT_KEYS.includes(event.key)) destination = target + 1;
      else return;
      event.preventDefault();
      goTo(destination);
    };
    addEventListener("keydown", onKeyDown);

    const resizeObserver = new ResizeObserver(() => {
      if (scroller.clientWidth === width) return;
      const keep = resting;
      width = scroller.clientWidth;
      lenis.resize();
      goTo(keep, true);
      showProgress();
    });
    resizeObserver.observe(scroller);

    return () => {
      clearTimeout(wheelTimer);
      scroller.removeEventListener("scroll", showProgress);
      scroller.removeEventListener("wheel", onWheel, { capture: true });
      removeEventListener("keydown", onKeyDown);
      resizeObserver.disconnect();
      lenis.destroy();
    };
  }, [count]);

  return (
    <div ref={scrollerRef} id="scroller" className="scroller">
      {children}
      <nav aria-label="Sections" className="section-bar">
        <div aria-hidden="true" className="section-track">
          <div ref={fillRef} className="section-fill" style={{ transform: `scaleX(${1 / count})` }} />
        </div>
        <p aria-hidden="true" className="pt-2 text-base font-semibold lg:hidden">
          {sections[current].label}
        </p>
        <ol className="flex">
          {sections.map((section, index) => (
            <li key={section.id} className="min-w-0 flex-1">
              <a
                href={`#${section.id}`}
                aria-current={index === current ? "true" : undefined}
                className="section-link"
              >
                <span className="max-lg:sr-only">{section.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
