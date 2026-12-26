"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SectionTrail } from "./section-trail";

export type Section = { id: string; label: string };

const NEXT_KEYS = ["ArrowRight", "ArrowDown", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];
const WHEEL_QUIET_MS = 90;
/** Share of a panel the wheel must cover before the page moves on. */
const MOVE_ON_AFTER = 0.06;

/**
 * Stacks one full-screen panel per section. The mouse wheel, trackpad and
 * keyboard always come to rest on a panel. Touch screens use native swiping.
 */
export function SectionScroller({
  sections,
  children,
}: {
  sections: Section[];
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const count = sections.length;

  useEffect(() => {
    const scroller = scrollerRef.current;
    const content = scroller?.querySelector("main");
    if (!scroller || !content) return;

    const lenis = new Lenis({
      wrapper: scroller,
      content,
      wheelMultiplier: 1.6,
      lerp: 0.17,
      allowNestedScroll: true,
      anchors: true,
      autoRaf: true,
    });

    let height = scroller.clientHeight;
    let resting = 0;
    const goTo = (index: number, immediate = false) =>
      lenis.scrollTo(Math.min(Math.max(index, 0), count - 1) * height, { immediate });

    const trackSection = () => {
      // While the window is resizing, the old position means nothing.
      if (scroller.clientHeight !== height) return;
      resting = Math.round(scroller.scrollTop / height);
      setCurrent(resting);
    };
    trackSection();
    scroller.addEventListener("scroll", trackSection, { passive: true });

    let wheelTimer = 0;
    let wheelStart = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      if (wheelTimer) clearTimeout(wheelTimer);
      else wheelStart = Math.round(lenis.targetScroll / height);
      wheelTimer = window.setTimeout(() => {
        wheelTimer = 0;
        const position = lenis.targetScroll / height;
        const moved = position - wheelStart;
        if (Math.abs(moved) < MOVE_ON_AFTER) goTo(wheelStart);
        else goTo(moved > 0 ? Math.ceil(position - MOVE_ON_AFTER) : Math.floor(position + MOVE_ON_AFTER));
      }, WHEEL_QUIET_MS);
    };
    // Capture runs before Lenis, so the starting panel is read before it moves.
    scroller.addEventListener("wheel", onWheel, { passive: true, capture: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = Math.round(lenis.targetScroll / height);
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

    // Tabbing to a link in another panel scrolls only far enough to show the link.
    const panels = [...content.children];
    const onFocusIn = (event: FocusEvent) => {
      const index = panels.findIndex((panel) => panel.contains(event.target as Node));
      if (index !== -1) goTo(index);
    };
    content.addEventListener("focusin", onFocusIn);

    const resizeObserver = new ResizeObserver(() => {
      if (scroller.clientHeight === height) return;
      const keep = resting;
      height = scroller.clientHeight;
      lenis.resize();
      goTo(keep, true);
      trackSection();
    });
    resizeObserver.observe(scroller);

    return () => {
      clearTimeout(wheelTimer);
      scroller.removeEventListener("scroll", trackSection);
      scroller.removeEventListener("wheel", onWheel, { capture: true });
      removeEventListener("keydown", onKeyDown);
      content.removeEventListener("focusin", onFocusIn);
      resizeObserver.disconnect();
      lenis.destroy();
    };
  }, [count]);

  return (
    <div ref={scrollerRef} id="scroller" className="scroller">
      {children}
      <nav aria-label="Sections" className="section-rail">
        <SectionTrail count={count} />
        <ol className="relative flex h-full flex-col">
          {sections.map((section, index) => (
            <li key={section.id} className="min-h-0 flex-1">
              <a
                href={`#${section.id}`}
                aria-current={index === current ? "true" : undefined}
                className="section-link"
              >
                <span className="section-name max-md:sr-only">{section.label}</span>
              </a>
            </li>
          ))}
        </ol>
        {/* Phones have no room beside the particles, so the name runs along the rail. */}
        <p
          key={current}
          aria-hidden="true"
          className="section-name-now md:hidden"
          style={
            current < count / 2
              ? { top: `calc(${((current + 0.5) / count) * 100}% + 1.75rem)` }
              : { bottom: `calc(${((count - current - 0.5) / count) * 100}% + 1.75rem)` }
          }
        >
          {sections[current].label}
        </p>
      </nav>
    </div>
  );
}
