import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "./fonts";
import {
  Dropouts,
  Flash,
  Grade,
  Grain,
  HeadSwitch,
  Scanlines,
  Snow,
  Streaks,
  Vignette,
} from "./effects";
import { Hud } from "./Hud";
import { Band, Chips, EndCard, MainTitle } from "./Titles";
import { VideoStage } from "./VideoStage";
import { CLIP, GLITCHES, INTRO, OUTRO, glitchAt } from "./timeline";
import { clamp, easeOut } from "./util";

const TITLE_FROM = 6;
const TITLE_LENGTH = 78;

/** The clip itself. Sequence-relative frame is the source frame. */
const Body: React.FC = () => {
  const rel = useCurrentFrame();
  return <VideoStage frame={rel + INTRO} sourceFrame={rel} />;
};

/** After the clip runs out the transport stops on the last frame. */
const Tail: React.FC = () => {
  const rel = useCurrentFrame();
  return <VideoStage frame={rel + INTRO + CLIP} sourceFrame={CLIP - 1} freeze />;
};

export const TapeMix: React.FC = () => {
  const frame = useCurrentFrame();
  const sourceFrame = clamp(frame - INTRO, 0, CLIP - 1);
  const { power } = glitchAt(frame);

  // Heads finding the tape, then the picture locking in.
  const lockIn = clamp((frame - INTRO + 9) / 13, 0, 1);
  const outro = frame - (INTRO + CLIP);
  const stopping = clamp(outro / 8, 0, 1);

  // The picture is held, then buried under snow as the heads let go of it.
  const tail = outro >= 0 ? clamp((outro - 4) / 14, 0, 1) * 0.94 : 0;
  const snow = Math.max(0.055 + power * 0.3, tail, 1 - easeOut(lockIn));

  const blackout = outro >= 0 ? clamp((outro - 16) / 10, 0, 1) : 0;
  const fadeOut = clamp((frame - (INTRO + CLIP + OUTRO - 9)) / 9, 0, 1);
  const flash = power > 0.75 ? (power - 0.75) * 1.6 : 0;
  const squash = outro >= 0 ? 1 - 0.05 * easeOut(stopping) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scaleY(${squash})` }}>
        <Sequence from={INTRO} durationInFrames={CLIP} layout="none">
          <Body />
        </Sequence>
        <Sequence from={INTRO + CLIP} durationInFrames={OUTRO} layout="none">
          <Tail />
        </Sequence>
      </AbsoluteFill>

      <Grade />
      <Dropouts frame={frame} power={power} />
      <Flash opacity={flash} />

      <Hud
        frame={frame}
        sourceFrame={sourceFrame}
        opacity={outro >= 0 ? 1 - clamp(outro / 8, 0, 1) : easeOut(lockIn)}
      />
      <Chips frame={frame} />
      <Band frame={frame} />
      <MainTitle frame={frame} from={TITLE_FROM} length={TITLE_LENGTH} />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackout }} />
      <Snow frame={frame} opacity={snow} />
      <EndCard frame={frame} from={INTRO + CLIP + 24} />

      <Streaks frame={frame} power={power} />
      <Scanlines frame={frame} />
      <Grain frame={frame} power={power} />
      <HeadSwitch frame={frame} />
      <Vignette />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeOut }} />

      {/* Tape floor, transport and dropout noise. */}
      <Audio src={staticFile("hiss.wav")} volume={0.75} />
      <Sequence durationInFrames={40} layout="none">
        <Audio src={staticFile("tape-in.wav")} volume={0.85} />
      </Sequence>
      {GLITCHES.filter((g) => g.sound).map((g) => (
        <Sequence key={g.at} from={Math.max(0, g.at - 1)} durationInFrames={9} layout="none">
          <Audio src={staticFile("glitch.wav")} volume={() => 0.45 * g.power} />
        </Sequence>
      ))}
      <Sequence from={INTRO + CLIP - 2} durationInFrames={OUTRO} layout="none">
        <Audio src={staticFile("tape-out.wav")} volume={0.9} />
      </Sequence>
    </AbsoluteFill>
  );
};
