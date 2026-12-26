import type { CSSProperties } from "react";

type Line = { text: string; outlined?: boolean };

/** Large condensed heading whose letters rise into place, line by line. */
export function DisplayHeading({
  as: Tag = "h2",
  lines,
  onLoad = false,
}: {
  as?: "h1" | "h2" | "h3";
  lines: Line[];
  onLoad?: boolean;
}) {
  return (
    <Tag className={`display ${onLoad ? "rise-on-load" : "rise-on-scroll"}`}>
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
    </Tag>
  );
}
