"use client";

import { useEffect, useState, type CSSProperties } from "react";

const FRAME_COLORS = ["#a9bcd6", "#d9b2ad", "#bfb4d8", "#cfcb9c", "#aac8b2", "#cdb79f"];
const FRAMES = 18;

/** A round gallery seen from inside, turning slowly. */
export function MuseumScene() {
  return (
    <span className="scene museum-scene">
      <span className="museum-room">
        {Array.from({ length: FRAMES }, (_, index) => (
          <span
            key={index}
            className="museum-frame"
            style={
              {
                "--turn": `${(index * 360) / FRAMES}deg`,
                "--canvas": FRAME_COLORS[index % FRAME_COLORS.length],
              } as CSSProperties
            }
          />
        ))}
      </span>
    </span>
  );
}

const SWATCHES = ["olive", "gingham", "denim", "linen", "pinstripe", "rose"];

/** Fabric swatches fanned out like a moodboard. */
export function MoodboardScene() {
  return (
    <span className="scene moodboard-scene">
      {SWATCHES.map((swatch, index) => (
        <span
          key={swatch}
          className={`swatch swatch-${swatch}`}
          style={{ "--place": index - (SWATCHES.length - 1) / 2 } as CSSProperties}
        />
      ))}
    </span>
  );
}

const SPRINT_SECONDS = 6 * 60 * 60;
const twoDigits = (value: number) => String(value).padStart(2, "0");

/** Challenge cards with a six-hour sprint running down on the top one. */
export function SprintScene() {
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_SECONDS);

  useEffect(() => {
    const timer = setInterval(
      () => setSecondsLeft((seconds) => (seconds > 0 ? seconds - 1 : SPRINT_SECONDS)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="scene sprint-scene">
      <span className="sprint-card" />
      <span className="sprint-card" />
      <span className="sprint-card sprint-card-top">
        {[secondsLeft / 3600, (secondsLeft / 60) % 60, secondsLeft % 60]
          .map((part) => twoDigits(Math.floor(part)))
          .join(":")}
      </span>
    </span>
  );
}
