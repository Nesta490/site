import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, Sequence, useCurrentFrame } from "remotion";

type TitleCardProps = {
  from: number;
  durationInFrames: number;
};

/**
 * "Baden-Baden", set once over the establishing shot.
 *
 * Small, light, wide-tracked, bottom left. It rises about eight pixels as it
 * fades up and it never moves again — no boxes, no bars, no animation that
 * competes with the picture.
 */
export const TitleCard: React.FC<TitleCardProps> = ({ from, durationInFrames }) => {
  return (
    <Sequence name="Title — Baden-Baden" from={from} durationInFrames={durationInFrames}>
      <TitleCardContents durationInFrames={durationInFrames} />
    </Sequence>
  );
};

const TitleCardContents: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill name="Title layer" style={{ justifyContent: "flex-end", alignItems: "flex-start", padding: 96 }}>
      <Interactive.Div
        name="Hairline"
        style={{
          width: interpolate(frame, [0, 22], [0, 74], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          height: 1,
          marginBottom: 22,
          backgroundColor: "rgba(255, 255, 255, 0.75)",
          opacity: interpolate(frame, [0, 10, durationInFrames - 14, durationInFrames], [0, 0.9, 0.9, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />
      <Interactive.Div
        name="Baden-Baden"
        style={{
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: 40,
          fontWeight: 300,
          letterSpacing: "0.3em",
          color: "white",
          // Just enough separation to stay legible over a bright sky.
          textShadow: "0 1px 24px rgba(0, 0, 0, 0.38)",
          opacity: interpolate(frame, [2, 16, durationInFrames - 16, durationInFrames], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(frame, [2, 26], ["0px 8px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Baden-Baden
      </Interactive.Div>
    </AbsoluteFill>
  );
};
