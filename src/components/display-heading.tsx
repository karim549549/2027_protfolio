import type { CSSProperties } from "react";

type Line = { text: string; outlined?: boolean };

/** The large condensed page title. Its letters stand up one after another on load. */
export function DisplayHeading({
  lines,
}: {
  lines: Line[];
}) {
  return (
    <h1 className="display rise-on-load">
      <span className="sr-only">{lines.map((line) => line.text).join(" ")}</span>
      {lines.map((line, lineIndex) => (
        <span key={line.text} aria-hidden="true" className={`display-line ${line.outlined ? "outlined" : ""}`}>
          {[...line.text].map((letter, index) => (
            <span
              key={index}
              className="letter"
              style={{ "--order": index + lineIndex * 3 } as CSSProperties}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
