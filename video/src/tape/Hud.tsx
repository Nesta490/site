import React from "react";
import { AbsoluteFill, random } from "remotion";
import { OSD } from "./fonts";
import { CLIP, DATE_STAMP, FPS } from "./timeline";
import { clamp } from "./util";

const pad = (n: number, size = 2) => String(Math.floor(n)).padStart(size, "0");

const timecode = (sourceFrame: number) => {
  const f = clamp(sourceFrame, 0, CLIP - 1);
  const total = Math.floor(f / FPS);
  return `0:${pad(total / 60)}:${pad(total % 60)}:${pad(f % FPS)}`;
};

const osd: React.CSSProperties = {
  position: "absolute",
  fontFamily: OSD,
  fontSize: 52,
  lineHeight: "0.95em",
  letterSpacing: "0.06em",
  color: "#f4f4ea",
  textShadow: "3px 3px 0 rgba(0,0,0,0.62), 0 0 18px rgba(190,255,220,0.32)",
  whiteSpace: "pre",
};

export const Hud: React.FC<{ frame: number; sourceFrame: number; opacity: number }> = ({
  frame,
  sourceFrame,
  opacity,
}) => {
  if (opacity <= 0) return null;
  // The overlay is written to the tape, so it wobbles with everything else.
  const jx = (random(`hx${Math.floor(frame / 3)}`) - 0.5) * 1.6;
  const jy = (random(`hy${Math.floor(frame / 3)}`) - 0.5) * 1.6;
  const recOn = frame % 34 < 22;

  return (
    <AbsoluteFill style={{ opacity, transform: `translate(${jx}px, ${jy}px)` }}>
      <div style={{ ...osd, top: 44, left: 52, display: "flex", alignItems: "center", gap: 16 }}>
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            backgroundColor: "#ff2b2b",
            boxShadow: "0 0 22px rgba(255,60,60,0.85)",
            opacity: recOn ? 1 : 0.12,
          }}
        />
        <span>REC</span>
      </div>

      <div style={{ ...osd, top: 44, right: 52, textAlign: "right" }}>
        SP{"\n"}
        <span style={{ fontSize: 40, letterSpacing: "0.18em" }}>▶ PLAY</span>
      </div>

      <div style={{ ...osd, bottom: 52, left: 52 }}>
        {DATE_STAMP}
        {"\n"}
        <span style={{ fontSize: 40, opacity: 0.85 }}>PM 4:12</span>
      </div>

      <div style={{ ...osd, bottom: 52, right: 52, textAlign: "right" }}>
        {timecode(sourceFrame)}
        {"\n"}
        <span style={{ fontSize: 40, opacity: 0.85, letterSpacing: "0.12em" }}>CAM 01</span>
      </div>
    </AbsoluteFill>
  );
};
