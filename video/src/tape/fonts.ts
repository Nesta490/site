import { ANTON, ARCHIVO_BLACK, VT323 } from "./fonts-data";

/** Impact-alike for the cards, a CRT terminal face for the camera OSD. */
export const DISPLAY = "Anton";
export const OSD = "VT323";
export const LABEL = "Archivo Black";

const FACES: [string, string][] = [
  [DISPLAY, ANTON],
  [OSD, VT323],
  [LABEL, ARCHIVO_BLACK],
];

/**
 * The faces are data URIs, so there is nothing to wait for: the stylesheet is
 * in the document before React first paints, and `font-display: block` stops
 * the browser falling back to a system face in the meantime. That is why this
 * does not go through delayRender.
 */
const style = document.createElement("style");
style.textContent = FACES.map(
  ([family, source]) => `@font-face {
  font-family: "${family}";
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url(${source}) format("woff2");
}`,
).join("\n");
document.head.appendChild(style);
