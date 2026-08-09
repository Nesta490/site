import { Video } from "@remotion/media";
import React from "react";
import { interpolate, Sequence, staticFile } from "remotion";
import { Slate } from "./Slate";
import { useAssetPresence } from "./useAssetPresence";

type ClipProps = {
  /** Shown on the timeline row in the Studio. */
  name: string;
  /** File name inside `public/footage`. */
  file: string;
  /** What the shot is, for the slate and for whoever reads the timeline. */
  shot: string;
  /** Absolute start frame in the composition. */
  from: number;
  /** How long the clip is on screen. */
  durationInFrames: number;
  /** Source frames skipped before playback begins. */
  trimBefore: number;
  /**
   * Level of the clip's own location sound. `0` mutes it — used for the
   * opening micro-cuts, where four-frame slivers of audio would only click.
   */
  ambience?: number;
  /** Greyscale variation for the fallback slate only. Never touches footage. */
  tone?: number;
};

/**
 * One cut in the edit.
 *
 * No filter, no grade, no LUT, no tone mapping — the frame goes to screen
 * exactly as shot. The only thing this component shapes is the audio: a short
 * fade at each edge so hard cuts do not pop, which is what keeps the ambience
 * feeling continuous underneath the picture.
 */
export const Clip: React.FC<ClipProps> = ({
  name,
  file,
  shot,
  from,
  durationInFrames,
  trimBefore,
  ambience = 0.55,
  tone = 0.5,
}) => {
  const src = staticFile(`footage/${file}`);
  const present = useAssetPresence(src);

  if (present === null) {
    return null;
  }

  if (!present) {
    return (
      <Sequence name={`${name} — no footage`} from={from} durationInFrames={durationInFrames}>
        <Slate label={name} file={file} shot={shot} durationInFrames={durationInFrames} tone={tone} />
      </Sequence>
    );
  }

  return (
    <Video
      name={name}
      src={src}
      from={from}
      durationInFrames={durationInFrames}
      trimBefore={trimBefore}
      muted={ambience === 0}
      volume={(f) =>
        interpolate(f, [0, 4, durationInFrames - 4, durationInFrames], [0, ambience, ambience, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
      objectFit="cover"
      style={{ width: "100%", height: "100%" }}
    />
  );
};
