"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { StretchedText } from "./stretched-text";

/** How much of the line each letter takes; the rest take 1. */
const LETTER_WEIGHTS: Record<string, number> = { I: 0.45, M: 1.25, L: 0.82, E: 0.85 };
const REACH = 0.16;
const PUSH = 1.5;

/**
 * The name on one line, always as wide as the screen. Letters push each other
 * along as they arrive, and swell under the pointer.
 */
export function PushingName({ first, last }: { first: string; last: string }) {
  const lineRef = useRef<HTMLSpanElement>(null);

  const swell = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !lineRef.current) return;
    const line = lineRef.current.getBoundingClientRect();
    for (const letter of lineRef.current.querySelectorAll<HTMLElement>(".name-letter")) {
      const box = letter.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (box.left + box.width / 2)) / line.width;
      letter.style.setProperty("--push", `${1 + PUSH * Math.max(0, 1 - distance / REACH)}`);
    }
  };
  const relax = () => {
    lineRef.current
      ?.querySelectorAll<HTMLElement>(".name-letter")
      .forEach((letter) => letter.style.setProperty("--push", "1"));
  };

  const letters = [
    ...[...first].map((letter) => ({ letter, isLast: false })),
    ...[...last].map((letter) => ({ letter, isLast: true })),
  ];

  return (
    <h1 data-cursor="lens" className="name" onPointerMove={swell} onPointerLeave={relax}>
      <span className="sr-only">{`${first} ${last}`}</span>
      <span ref={lineRef} aria-hidden="true" className="name-line">
        {letters.map(({ letter, isLast }, order) => (
          <span
            key={order}
            className={`name-letter ${isLast ? "name-outline" : ""} ${order === first.length ? "name-gap" : ""}`}
            style={
              {
                "--weight": LETTER_WEIGHTS[letter.toUpperCase()] ?? 1,
                "--order": order,
              } as CSSProperties
            }
          >
            <StretchedText text={letter.toUpperCase()} margin={1} />
          </span>
        ))}
      </span>
    </h1>
  );
}
