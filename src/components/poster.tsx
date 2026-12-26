import type { CSSProperties } from "react";

type Style = "solid" | "outline" | "band" | "block" | "stripes";

type Row = {
  text: string;
  style: Style;
  /** Share of the poster's height, relative to the other rows. */
  weight: number;
  wide?: boolean;
};

const PHRASE = "LET’S WORK TOGETHER";

const wideRows: Row[] = [
  { text: PHRASE, style: "solid", weight: 1.25 },
  { text: PHRASE, style: "outline", weight: 0.8, wide: true },
  { text: PHRASE, style: "band", weight: 1 },
  { text: PHRASE, style: "block", weight: 1.35 },
  { text: PHRASE, style: "stripes", weight: 0.7, wide: true },
];

/** Tall screens give each word its own row, so the letters stay large. */
const tallRows: Row[] = [
  { text: "LET’S", style: "solid", weight: 1.15 },
  { text: "WORK", style: "block", weight: 1.15 },
  { text: "TOGETHER", style: "band", weight: 0.9 },
];

const WIDTH = 1000;
const BLOCK_DEPTH = 7;

/** One line of type stretched to fill its row exactly, like wood type on a poster. */
function PosterRow({ row }: { row: Row }) {
  // Average letter width in ems. `textLength` makes the fit exact.
  const letterWidth = row.wide ? 0.55 : 0.41;
  const fontSize = WIDTH / (row.text.length * letterWidth);
  const margin = row.style === "band" ? 14 : row.style === "block" ? BLOCK_DEPTH + 2 : 3;
  const capHeight = fontSize * 0.656;
  const height = capHeight + margin * 2;

  const text = (offset: number, className?: string) => (
    <text
      key={offset}
      x={margin + offset}
      y={margin + capHeight + offset}
      textLength={WIDTH - margin * 2}
      lengthAdjust="spacingAndGlyphs"
      fontSize={fontSize}
      className={className}
    >
      {row.text}
    </text>
  );

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      preserveAspectRatio="none"
      className={`poster-row poster-${row.style} ${row.wide ? "poster-wide" : ""}`}
    >
      {row.style === "stripes" && (
        <pattern id="poster-stripes" width="8" height="5" patternUnits="userSpaceOnUse">
          <g className="poster-stripe-lines">
            <rect y="-5" width="8" height="3" />
            <rect width="8" height="3" />
          </g>
        </pattern>
      )}
      {row.style === "block" &&
        Array.from({ length: BLOCK_DEPTH }, (_, step) =>
          text(BLOCK_DEPTH - step, "poster-block-side"),
        )}
      {text(0)}
    </svg>
  );
}

/** "Let's work together" set several ways, filling the screen. */
export function Poster() {
  return (
    <h2 data-cursor="lens" className="poster">
      <span className="sr-only">Let’s work together</span>
      {[wideRows, tallRows].map((rows, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`poster-sheet ${index === 0 ? "poster-sheet-wide" : "poster-sheet-tall"}`}
        >
          {rows.map((row, order) => (
            <span
              key={row.style}
              data-rides-wheel
              className="poster-slot"
              style={{ "--weight": row.weight, "--order": order } as CSSProperties}
            >
              <PosterRow row={row} />
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}
