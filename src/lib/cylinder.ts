/** All lengths here are shares of the screen height. */
const RADIUS = 0.56;
const EYE_DISTANCE = 1.5;
/** How far the wheel backs away from the viewer while it rolls. */
const STEP_BACK = 0.22;

/** 0 when a section is at rest, so it lies flat; 1 halfway to the next one. */
export const curlAt = (position: number) => Math.abs(Math.sin(position * Math.PI));

export type Bend = { y: number; z: number; angle: number; scale: number };

/**
 * Wraps a flat page around a wheel. `y` is a distance in pixels from the middle
 * of the screen; the result is where that point ends up, before perspective.
 * `scale` applies the perspective.
 */
export function bend(y: number, curl: number, screenHeight: number): Bend {
  if (curl < 0.0005) return { y, z: 0, angle: 0, scale: 1 };
  const radius = (RADIUS * screenHeight) / curl;
  const angle = y / radius;
  const z = radius * (Math.cos(angle) - 1) - STEP_BACK * curl * screenHeight;
  const eye = eyeDistance(screenHeight);
  return { y: radius * Math.sin(angle), z, angle, scale: eye / (eye - z) };
}

export const eyeDistance = (screenHeight: number) => EYE_DISTANCE * screenHeight;
