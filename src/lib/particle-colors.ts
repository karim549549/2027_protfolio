const COLOR_TOKENS = ["--color-faience", "--color-sand", "--color-carnelian"];

/** The particle colours of the light or dark section that `element` is in. */
export function readParticleColors(element: Element) {
  const styles = getComputedStyle(element);
  return COLOR_TOKENS.map((token) => styles.getPropertyValue(token));
}

export const anyColorIndex = () => Math.floor(Math.random() * COLOR_TOKENS.length);
