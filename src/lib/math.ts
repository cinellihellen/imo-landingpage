export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const mapRange = (
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number => outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);

export const TAU = Math.PI * 2;

/**
 * PRNG mulberry32 — determinístico a partir de uma seed.
 * Usado onde a composição precisa ser idêntica em todo render
 * (nuvem do Discover, jitter das órbitas), evitando hydration mismatch.
 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ponto sobre uma elipse rotacionada. */
export function ellipsePoint(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  angle: number,
): { x: number; y: number } {
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);
  const ex = Math.cos(angle) * rx;
  const ey = Math.sin(angle) * ry;
  return { x: cx + ex * cosR - ey * sinR, y: cy + ex * sinR + ey * cosR };
}
