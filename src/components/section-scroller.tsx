"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ParticleField } from "./particle-field";
import { SectionTrail } from "./section-trail";

export type Section = {
  id: string;
  label: string;
  /** Dark type on a light ground, instead of the other way round. */
  light?: boolean;
  content: ReactNode;
};

const NEXT_KEYS = ["ArrowRight", "ArrowDown", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];
const WHEEL_QUIET_MS = 90;
/** Share of a panel the wheel must cover before the page moves on. */
const MOVE_ON_AFTER = 0.06;

/**
 * Puts each section on one face of a wheel that turns as the page scrolls. The
 * wheel stays pinned to the screen; empty stops behind it give the scroll its
 * length. The mouse wheel, trackpad and keyboard always come to rest on a
 * section. Touch screens use native swiping.
 */
export function SectionScroller({
  sections,
  children,
}: {
  sections: Section[];
  /** Stays in place over every section. */
  children?: ReactNode;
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
      lerp: 0.13,
      allowNestedScroll: true,
      anchors: true,
      autoRaf: true,
    });

    const faces = [...content.querySelectorAll<HTMLElement>(".panel")];
    const turnWheel = () => {
      const position = scroller.scrollTop / scroller.clientHeight;
      faces.forEach((face, index) => face.style.setProperty("--offset", `${index - position}`));
    };

    let height = scroller.clientHeight;
    let resting = 0;
    const goTo = (index: number, immediate = false) =>
      lenis.scrollTo(Math.min(Math.max(index, 0), count - 1) * height, { immediate });

    const trackSection = () => {
      turnWheel();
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

    // Tabbing to a link on another face has to turn the wheel to it.
    const onFocusIn = (event: FocusEvent) => {
      const index = faces.findIndex((face) => face.contains(event.target as Node));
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
    <div ref={scrollerRef} id="scroller" className="scroller" data-section={sections[current].id}>
      <main className="wheel-track" style={{ "--count": count } as CSSProperties}>
        {sections.map((section, index) => (
          <div
            key={section.id}
            id={section.id}
            className="wheel-stop"
            style={{ "--index": index } as CSSProperties}
          />
        ))}
        <div className="wheel">
          {sections.map((section, index) => (
            <section
              key={section.id}
              aria-label={section.label}
              className={`panel ${section.light ? "light" : ""}`}
              style={{ "--offset": index } as CSSProperties}
            >
              <ParticleField sectionIndex={index} />
              {section.content}
            </section>
          ))}
        </div>
      </main>
      <div className={`overlay ${sections[current].light ? "light" : ""}`}>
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
    </div>
  );
}
