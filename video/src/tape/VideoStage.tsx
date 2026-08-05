import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, staticFile } from "remotion";
import {
  CLIP,
  HEIGHT,
  SAFE_RIGHT,
  SOURCE_HEIGHT,
  SOURCE_WIDTH,
  WIDTH,
  glitchAt,
  shotAt,
} from "./timeline";
import { clamp, easeOut, handheld, mix } from "./util";

/**
 * Where the 4:3 window sits over the 16:9 source.
 *
 * `zoom` is relative to the frame height, so 1 already crops a quarter of the
 * width away. The window is then clamped to the source, and to the safe area
 * that keeps the burned-in watermark off screen.
 */
const framing = (sourceFrame: number) => {
  const shot = shotAt(sourceFrame);
  const t = clamp((sourceFrame - shot.from) / Math.max(1, shot.to - shot.from), 0, 1);
  // A slow drift across the whole shot...
  const drift = easeOut(t * 0.85);
  let zoom = mix(shot.zoom[0], shot.zoom[1], drift);
  // ...with a hit as the cut lands.
  const punch = shot.punch ?? 1;
  const sinceCut = sourceFrame - shot.from;
  if (punch > 0 && sinceCut < 9) {
    zoom *= 1 + 0.055 * punch * (1 - easeOut(sinceCut / 9));
  }

  const focusX = mix(shot.focus[0][0], shot.focus[1][0], drift);
  const focusY = mix(shot.focus[0][1], shot.focus[1][1], drift);

  const width = SOURCE_WIDTH * zoom;
  const height = SOURCE_HEIGHT * zoom;

  const safeTop = shot.safe?.top ?? 0;
  const safeBottom = shot.safe?.bottom ?? 1;
  const safeRight = shot.safe?.right ?? SAFE_RIGHT;

  // A few pixels of slack so the handheld drift can never expose an edge.
  const slack = 6;
  const left = clamp(WIDTH / 2 - focusX * width, WIDTH - safeRight * width + slack, -slack);
  const top = clamp(
    HEIGHT / 2 - focusY * height,
    HEIGHT - safeBottom * height + slack,
    -safeTop * height - slack,
  );

  return { width, height, left, top };
};

/** Chromatic bleed. The amount is in the id so Chrome re-reads the filter. */
const ChromaFilter: React.FC<{ id: string; amount: number }> = ({ id, amount }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="red"
      />
      <feOffset in="red" dx={amount} dy={0} result="redShift" />
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="green"
      />
      <feOffset in="green" dx={-amount * 0.3} dy={amount * 0.12} result="greenShift" />
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        result="blue"
      />
      <feOffset in="blue" dx={-amount} dy={0} result="blueShift" />
      <feBlend in="redShift" in2="greenShift" mode="screen" result="rg" />
      <feBlend in="rg" in2="blueShift" mode="screen" />
    </filter>
  </svg>
);

export const VideoStage: React.FC<{
  /** Absolute composition frame, for effects that run across the whole tape. */
  frame: number;
  /** Frame of the source clip on screen. */
  sourceFrame: number;
  /** Hold the last frame instead of playing, and drop the sound. */
  freeze?: boolean;
}> = ({ frame, sourceFrame, freeze }) => {
  const { width, height, left, top } = framing(sourceFrame);
  const { power, roll, mono } = glitchAt(frame);
  const sway = handheld(frame);

  const bleed = Math.round((1.6 + power * 13) * 10) / 10;
  const filterId = `chroma-${String(bleed).replace(".", "-")}`;

  // Loss of vertical sync: the picture walks and the frame edge shows through.
  const rollOffset = roll ? ((frame * 53) % 130) - 32 : 0;

  const video = (
    <OffthreadVideo
      src={staticFile("source.mp4")}
      muted={freeze}
      style={{ width: "100%", height: "100%", objectFit: "fill" }}
    />
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#050505", overflow: "hidden" }}>
      <ChromaFilter id={filterId} amount={bleed} />
      <div
        style={{
          position: "absolute",
          width,
          height,
          left,
          top,
          transform: `translate(${sway.x + power * 9}px, ${sway.y + rollOffset}px) rotate(${sway.rotate}deg)`,
          filter: [
            `url(#${filterId})`,
            "contrast(1.14)",
            `saturate(${mono ? 0 : 1.22})`,
            "brightness(1.1)",
            `blur(${(0.45 + power * 1.1).toFixed(2)}px)`,
          ].join(" "),
        }}
      >
        {freeze ? <Freeze frame={CLIP - 1}>{video}</Freeze> : video}
      </div>
    </AbsoluteFill>
  );
};
