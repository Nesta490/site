export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/**
 * Low frequency drift standing in for a camcorder held at arm's length.
 * Deterministic, so every render of a given frame is identical.
 */
export const handheld = (frame: number) => ({
  x: Math.sin(frame / 17.3) * 2.6 + Math.sin(frame / 6.1 + 1.2) * 1.1,
  y: Math.cos(frame / 13.1) * 2.2 + Math.sin(frame / 8.7 + 0.4) * 0.9,
  rotate: Math.sin(frame / 23.7) * 0.16,
});
