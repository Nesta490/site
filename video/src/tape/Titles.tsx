import React from "react";
import { AbsoluteFill, random } from "remotion";
import { DISPLAY, LABEL, OSD } from "./fonts";
import {
  BAND_FROM,
  BAND_HEIGHT,
  BAND_LENGTH,
  BAND_SUB,
  BAND_TEXT,
  BAND_TOP,
  CARDS,
  SUBTITLE,
  TITLE,
  WIDTH,
} from "./timeline";
import { clamp, easeOut } from "./util";

/**
 * Misregistered ink: the same word printed three times, red and cyan pulled
 * apart behind the white.
 */
const Split: React.FC<{ children: string; style: React.CSSProperties; offset: number }> = ({
  children,
  style,
  offset,
}) => (
  <div style={{ position: "relative" }}>
    <div
      style={{
        ...style,
        position: "absolute",
        inset: 0,
        color: "#ff1f4b",
        transform: `translate(${-offset}px, ${offset * 0.35}px)`,
        mixBlendMode: "screen",
      }}
    >
      {children}
    </div>
    <div
      style={{
        ...style,
        position: "absolute",
        inset: 0,
        color: "#12e8ff",
        transform: `translate(${offset}px, ${-offset * 0.35}px)`,
        mixBlendMode: "screen",
      }}
    >
      {children}
    </div>
    <div style={{ ...style, position: "relative", color: "#f6f4ec" }}>{children}</div>
  </div>
);

export const MainTitle: React.FC<{ frame: number; from: number; length: number }> = ({
  frame,
  from,
  length,
}) => {
  const t = frame - from;
  if (t < 0 || t > length) return null;
  const inT = easeOut(t / 14);
  const outT = clamp((t - (length - 10)) / 10, 0, 1);
  // The tape cannot hold the picture steady while the card is up.
  const stutter = t < 6 || (t > 18 && t < 21) ? (random(`ttl${frame}`) - 0.5) * 22 : 0;
  const scale = 1.09 - 0.09 * inT;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: (1 - outT) * clamp(t / 4, 0, 1),
      }}
    >
      <div
        style={{
          transform: `translate(${stutter}px, 0) scale(${scale})`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: OSD,
            fontSize: 46,
            letterSpacing: "0.5em",
            color: "#f6f4ec",
            textShadow: "3px 3px 0 rgba(0,0,0,0.7)",
            marginBottom: 26,
            marginLeft: "0.5em",
            opacity: clamp((t - 8) / 10, 0, 1),
          }}
        >
          PLAY ▶
        </div>
        <Split
          offset={7 - 4 * inT}
          style={{
            fontFamily: DISPLAY,
            fontSize: 168,
            letterSpacing: "0.06em",
            lineHeight: "1em",
            textTransform: "uppercase",
            textShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        >
          {TITLE}
        </Split>
        <div
          style={{
            marginTop: 34,
            fontFamily: LABEL,
            fontSize: 33,
            letterSpacing: "0.34em",
            color: "#f6f4ec",
            textShadow: "3px 3px 0 rgba(0,0,0,0.7)",
            opacity: clamp((t - 14) / 12, 0, 1),
          }}
        >
          {SUBTITLE}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * A full-width slate. It is here because it looks like the sleeve of a tape,
 * and because the source burns a caption of its own across the middle of this
 * shot that has no business being in the film.
 */
export const Band: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame - BAND_FROM;
  if (t < 0 || t >= BAND_LENGTH) return null;
  const open = easeOut(t / 7);
  const shut = clamp((t - (BAND_LENGTH - 6)) / 6, 0, 1);
  const jitter = t < 5 || (t > 16 && t < 19) ? (random(`band${frame}`) - 0.5) * 16 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: WIDTH,
        top: BAND_TOP + (BAND_HEIGHT * (1 - open)) / 2,
        height: BAND_HEIGHT * open,
        backgroundColor: "#06060a",
        borderTop: "7px solid #ff2b4d",
        borderBottom: "7px solid #ff2b4d",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateX(${jitter - shut * WIDTH * 0.04}px)`,
        opacity: 1 - shut,
      }}
    >
      <div
        style={{
          fontFamily: OSD,
          fontSize: 38,
          letterSpacing: "0.44em",
          color: "#ff2b4d",
          marginLeft: "0.44em",
          marginBottom: 10,
          opacity: clamp((t - 5) / 6, 0, 1),
        }}
      >
        ★ WARNING ★
      </div>
      <Split
        offset={4}
        style={{
          fontFamily: DISPLAY,
          fontSize: 122,
          letterSpacing: "0.05em",
          lineHeight: "1em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {BAND_TEXT}
      </Split>
      <div
        style={{
          marginTop: 18,
          fontFamily: LABEL,
          fontSize: 28,
          letterSpacing: "0.36em",
          color: "#f6f4ec",
          marginLeft: "0.36em",
          opacity: clamp((t - 9) / 8, 0, 1),
        }}
      >
        {BAND_SUB}
      </div>
    </div>
  );
};

/** Lower-third chips, cut in and cut out with no easing on the way out. */
export const Chips: React.FC<{ frame: number }> = ({ frame }) => {
  const card = CARDS.find((c) => frame >= c.at && frame < c.at + c.length);
  if (!card) return null;
  const t = frame - card.at;
  const slide = (1 - easeOut(t / 9)) * -70;
  const jitter = t < 4 ? (random(`chip${frame}`) - 0.5) * 14 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        bottom: 168,
        maxWidth: WIDTH - 200,
        transform: `translateX(${slide + jitter}px)`,
        opacity: clamp(t / 3, 0, 1),
      }}
    >
      <div
        style={{
          fontFamily: OSD,
          fontSize: 34,
          letterSpacing: "0.34em",
          color: "#ff2b4d",
          textShadow: "2px 2px 0 rgba(0,0,0,0.7)",
          marginBottom: 8,
        }}
      >
        ▶ TRACK 0{CARDS.indexOf(card) + 1}
      </div>
      <div
        style={{
          display: "inline-block",
          padding: "12px 26px 14px",
          backgroundColor: "rgba(8,8,10,0.72)",
          borderLeft: "9px solid #ff2b4d",
          fontFamily: LABEL,
          fontSize: 52,
          letterSpacing: "0.14em",
          color: "#f6f4ec",
          textTransform: "uppercase",
          textShadow: "4px 4px 0 rgba(0,0,0,0.6)",
        }}
      >
        {card.text}
      </div>
    </div>
  );
};

export const EndCard: React.FC<{ frame: number; from: number }> = ({ frame, from }) => {
  const t = frame - from;
  if (t < 0) return null;
  const appear = clamp(t / 6, 0, 1);
  const flicker = random(`end${Math.floor(frame / 2)}`) > 0.86 ? 0.55 : 1;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: appear * flicker,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <Split
          offset={5}
          style={{
            fontFamily: DISPLAY,
            fontSize: 132,
            letterSpacing: "0.08em",
            lineHeight: "1em",
            textTransform: "uppercase",
          }}
        >
          END OF TAPE
        </Split>
        <div
          style={{
            marginTop: 30,
            fontFamily: OSD,
            fontSize: 44,
            letterSpacing: "0.42em",
            color: "#f6f4ec",
            marginLeft: "0.42em",
          }}
        >
          ■ STOP
        </div>
      </div>
    </AbsoluteFill>
  );
};
