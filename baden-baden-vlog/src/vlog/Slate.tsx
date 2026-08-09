import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

type SlateProps = {
  label: string;
  file: string;
  shot: string;
  durationInFrames: number;
  /** 0–1, greyscale only. Neighbouring clips differ slightly so cuts read. */
  tone: number;
};

/**
 * Stand-in for a clip whose file has not been copied into `public/footage` yet.
 *
 * Deliberately neutral grey — this is a slate, not a look. Nothing here is
 * applied to real footage.
 */
export const Slate: React.FC<SlateProps> = ({ label, file, shot, durationInFrames, tone }) => {
  const frame = useCurrentFrame();
  const grey = Math.round(20 + tone * 22);

  return (
    <AbsoluteFill
      name="Slate"
      style={{
        backgroundColor: `rgb(${grey}, ${grey}, ${grey})`,
        color: "rgba(255, 255, 255, 0.82)",
        fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
        justifyContent: "center",
        alignItems: "center",
        padding: 120,
      }}
    >
      <div style={{ fontSize: 46, letterSpacing: "0.04em", textAlign: "center" }}>{label}</div>
      <div style={{ fontSize: 24, marginTop: 22, color: "rgba(255, 255, 255, 0.5)", textAlign: "center" }}>
        {shot}
      </div>
      <div style={{ fontSize: 20, marginTop: 46, color: "rgba(255, 255, 255, 0.34)" }}>
        public/footage/{file} · {durationInFrames}f
      </div>

      {/* Runs the length of the clip, so cut timing stays readable without
          footage. Kept flush to the frame edge, clear of the title. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          backgroundColor: "rgba(255, 255, 255, 0.08)",
        }}
      >
        <div
          style={{
            height: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.42)",
            width: interpolate(frame, [0, durationInFrames], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }).toFixed(2) + "%",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
