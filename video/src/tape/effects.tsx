import React from "react";
import { AbsoluteFill, random } from "remotion";
import { NOISE } from "./noise";
import { HEIGHT, WIDTH } from "./timeline";

/** Noise layers move on twos, the way grain on a real transfer does. */
const tick = (frame: number) => Math.floor(frame / 2);

/**
 * Tape grain. It is re-seeded on every other frame and scaled up rather than
 * sampled 1:1 — tape grain is chunkier than a pixel, and full entropy on every
 * frame is also the single most expensive thing you can hand an encoder.
 */
export const Grain: React.FC<{ frame: number; power: number }> = ({ frame, power }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${NOISE})`,
      backgroundSize: "512px 512px",
      backgroundPosition: `${random(`gx${tick(frame)}`) * 512}px ${random(`gy${tick(frame)}`) * 512}px`,
      mixBlendMode: "overlay",
      opacity: 0.12 + power * 0.2,
    }}
  />
);

/** Snow. Full strength before the picture locks in, a trace of it after. */
export const Snow: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  if (opacity <= 0) return null;
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${NOISE})`,
          backgroundSize: "512px 512px",
          backgroundPosition: `${random(`sx${tick(frame)}`) * 512}px ${random(`sy${tick(frame)}`) * 512}px`,
          filter: "grayscale(1) contrast(2.6) brightness(1.1)",
          opacity,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${NOISE})`,
          backgroundSize: "740px 4px",
          backgroundPosition: `${random(`sxx${tick(frame)}`) * 700}px ${random(`syy${tick(frame)}`) * 400}px`,
          filter: "grayscale(1) contrast(3)",
          mixBlendMode: "screen",
          opacity: opacity * 0.6,
        }}
      />
    </>
  );
};

/** Horizontal smear, the tape equivalent of a scratch on film. */
export const Streaks: React.FC<{ frame: number; power: number }> = ({ frame, power }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${NOISE})`,
      backgroundSize: `${900 + random(`st${tick(frame)}`) * 400}px 3px`,
      backgroundPosition: `${random(`stx${tick(frame)}`) * 900}px ${random(`sty${tick(frame)}`) * 600}px`,
      mixBlendMode: "screen",
      opacity: 0.045 + power * 0.14,
    }}
  />
);

/** Bands of the picture dying for a few frames. */
export const Dropouts: React.FC<{ frame: number; power: number }> = ({ frame, power }) => {
  if (power < 0.08) return null;
  const count = 2 + Math.round(power * 4);
  return (
    <AbsoluteFill>
      {new Array(count).fill(0).map((_, i) => {
        const seed = `${frame}-${i}`;
        const y = random(`dy${seed}`) * HEIGHT;
        const h = 3 + random(`dh${seed}`) * 18 * power;
        const white = random(`dw${seed}`) > 0.55;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -40,
              width: WIDTH + 80,
              top: y,
              height: h,
              transform: `translateX(${(random(`dx${seed}`) - 0.5) * 90 * power}px)`,
              backgroundColor: white ? "rgba(236,236,228,0.82)" : "rgba(6,6,10,0.8)",
              backgroundImage: white ? `url(${NOISE})` : undefined,
              backgroundSize: "200px 2px",
              backgroundPosition: `${random(`dp${seed}`) * 200}px 0px`,
              mixBlendMode: white ? "screen" : "multiply",
              opacity: 0.5 + power * 0.5,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** CRT lines, plus the bright bar that crawls up a badly synced picture. */
export const Scanlines: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <AbsoluteFill
      style={{
        top: tick(frame) % 2 === 0 ? 0 : 1,
        backgroundImage:
          "repeating-linear-gradient(to bottom, rgba(0,0,0,0.44) 0px, rgba(0,0,0,0.44) 1.5px, rgba(0,0,0,0) 1.5px, rgba(0,0,0,0) 3.6px)",
        mixBlendMode: "multiply",
        opacity: 0.46,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        width: WIDTH,
        height: 260,
        top: ((frame * 3.4) % (HEIGHT + 260)) - 260,
        background:
          "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.055) 45%, rgba(255,255,255,0.02) 60%, rgba(255,255,255,0) 100%)",
        mixBlendMode: "screen",
      }}
    />
  </>
);

/** Head switching noise, always at the bottom of the frame. */
export const HeadSwitch: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      bottom: 0,
      width: WIDTH,
      height: 15,
      overflow: "hidden",
      borderTop: "1px solid rgba(0,0,0,0.55)",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: -6,
        backgroundImage: `url(${NOISE})`,
        backgroundSize: "320px 320px",
        backgroundPosition: `${random(`hs${tick(frame)}`) * 400}px ${random(`hs2${tick(frame)}`) * 400}px`,
        filter: "grayscale(1) contrast(2.4) brightness(0.9)",
        transform: `skewX(${-6 + random(`hsk${tick(frame)}`) * 12}deg)`,
        opacity: 0.85,
      }}
    />
  </div>
);

/** Cheap glass: darker corners, a little bloom in the middle. */
export const Vignette: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(125% 105% at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.2) 78%, rgba(0,0,0,0.55) 100%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(60% 46% at 50% 42%, rgba(255,238,210,0.09) 0%, rgba(255,255,255,0) 70%)",
        mixBlendMode: "screen",
      }}
    />
  </>
);

/** Colour cast: lifted blacks, magenta shadows, cyan highlights. */
export const Grade: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(155deg, rgba(255,40,120,0.11) 0%, rgba(255,180,80,0.05) 45%, rgba(0,150,255,0.13) 100%)",
        mixBlendMode: "overlay",
      }}
    />
    <AbsoluteFill
      style={{ backgroundColor: "rgba(38,44,78,0.075)", mixBlendMode: "screen" }}
    />
  </>
);

/** One or two frames of blown-out white on the hardest cuts. */
export const Flash: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <AbsoluteFill
      style={{ backgroundColor: "#fff", opacity, mixBlendMode: "screen" }}
    />
  );
