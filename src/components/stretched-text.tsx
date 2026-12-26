/** Capitals in these fonts are this tall, in ems. */
const CAP_HEIGHT = 0.656;

/** Type that stretches to fill whatever box it is given. */
export function StretchedText({
  text,
  letterWidth = 0.41,
  capHeight = CAP_HEIGHT,
  margin = 3,
  className,
}: {
  text: string;
  /** Average letter width in ems. Only affects the starting proportions. */
  letterWidth?: number;
  capHeight?: number;
  margin?: number;
  className?: string;
}) {
  const width = text.length * letterWidth * 100;
  const height = capHeight * 100;
  return (
    <svg
      aria-hidden="true"
      viewBox={`${-margin} ${-margin} ${width + margin * 2} ${height + margin * 2}`}
      preserveAspectRatio="none"
      className={className}
    >
      <text y={height} fontSize={100} textLength={width} lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </svg>
  );
}
