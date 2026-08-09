import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Clip } from "./Clip";
import { TitleCard } from "./TitleCard";

/**
 * Baden-Baden — vlog edit
 * =======================
 *
 * 30 fps · 1920×1080 · 1440 frames (48s)
 *
 * Cut grid
 * --------
 * Everything lands on a 90 BPM grid, which at 30 fps is exactly 20 frames to
 * the beat and 80 frames to the bar. Whole numbers, so cuts are placed, not
 * approximated:
 *
 *   1/16 =  5f      beat = 20f      bar = 80f
 *
 * Clip lengths are 4 or 5 beats for the shots you are meant to settle into,
 * and one beat for the detail cuts. The rhythm stays felt rather than heard —
 * there is no music bed, only location sound, so the grid is what keeps the
 * cutting regular enough to sit still with.
 *
 * Structure
 * ---------
 *      0 –   60   shutter burst — eight micro-cuts, mechanical clicks
 *     60 –  160   establishing wide, title
 *    160 –  420   journey: train, platform, first street
 *    420 –  480   detail cluster (3 × 20f)
 *    480 –  760   arrival: Kurhaus, Trinkhalle, town
 *    760 –  820   detail cluster (3 × 20f)
 *    820 – 1040   exploration: Lichtentaler Allee, the Oos
 *   1040 – 1080   detail cluster (2 × 20f)
 *   1080 – 1320   thermal baths, evening
 *   1320 – 1440   final wide, fade to black
 *
 * House rules
 * -----------
 * · Hard cuts only. No dissolves, no whips, no zooms, no glitches. The one
 *   exception is the fade to black at the very end.
 * · No filters, no grading, no LUTs, no tone mapping. Footage goes to screen
 *   as shot — see `Clip.tsx`.
 * · Location sound stays up under everything, dipped and cross-faded at the
 *   edges of each clip so cuts never pop.
 *
 * Every number below is literal on purpose: this file is the edit decision
 * list, and each clip is its own node you can retime without touching another.
 */
export const Timeline: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill name="Baden-Baden" style={{ backgroundColor: "black" }}>
      {/* ── 0–60 · Shutter burst ────────────────────────────────────────────
          Eight frames of what is coming, cut on sixteenths with one frame of
          black between them — the blackout of a mirror going up. Three fast,
          rest, three fast, rest, then two that hold slightly longer as the
          burst settles into the opening shot. Each cut has its click. */}
      <Clip
        name="Flash 1 — colonnade"
        file="08-kurhaus-colonnade.mp4"
        shot="Kurhaus colonnade"
        from={0}
        durationInFrames={4}
        trimBefore={36}
        ambience={0}
        tone={0.2}
      />
      <Clip
        name="Flash 2 — fountain"
        file="11-detail-fountain.mp4"
        shot="Water, close"
        from={5}
        durationInFrames={4}
        trimBefore={12}
        ambience={0}
        tone={0.7}
      />
      <Clip
        name="Flash 3 — allee"
        file="14-lichtentaler-allee.mp4"
        shot="Lichtentaler Allee"
        from={10}
        durationInFrames={4}
        trimBefore={48}
        ambience={0}
        tone={0.3}
      />
      <Clip
        name="Flash 4 — ticket"
        file="05-detail-ticket.mp4"
        shot="Ticket in hand"
        from={20}
        durationInFrames={4}
        trimBefore={8}
        ambience={0}
        tone={0.8}
      />
      <Clip
        name="Flash 5 — baths"
        file="18-thermal-baths.mp4"
        shot="Friedrichsbad facade"
        from={25}
        durationInFrames={4}
        trimBefore={30}
        ambience={0}
        tone={0.35}
      />
      <Clip
        name="Flash 6 — leaves"
        file="16-detail-leaves.mp4"
        shot="Leaves, close"
        from={30}
        durationInFrames={4}
        trimBefore={16}
        ambience={0}
        tone={0.6}
      />
      <Clip
        name="Flash 7 — street"
        file="10-town-street.mp4"
        shot="Town street"
        from={40}
        durationInFrames={6}
        trimBefore={54}
        ambience={0}
        tone={0.25}
      />
      <Clip
        name="Flash 8 — rooftops"
        file="19-evening-rooftops.mp4"
        shot="Rooftops, evening"
        from={50}
        durationInFrames={8}
        trimBefore={24}
        ambience={0}
        tone={0.55}
      />

      {/* Levels vary shot to shot the way a hand on a camera does. */}
      <Audio name="Shutter 1" src={staticFile("audio/shutter-01.wav")} from={0} volume={0.72} />
      <Audio name="Shutter 2" src={staticFile("audio/shutter-02.wav")} from={5} volume={0.6} />
      <Audio name="Shutter 3" src={staticFile("audio/shutter-03.wav")} from={10} volume={0.66} />
      <Audio name="Shutter 4" src={staticFile("audio/shutter-01.wav")} from={20} volume={0.75} />
      <Audio name="Shutter 5" src={staticFile("audio/shutter-03.wav")} from={25} volume={0.62} />
      <Audio name="Shutter 6" src={staticFile("audio/shutter-02.wav")} from={30} volume={0.68} />
      <Audio name="Shutter 7" src={staticFile("audio/shutter-01.wav")} from={40} volume={0.7} />
      <Audio name="Shutter 8" src={staticFile("audio/shutter-03.wav")} from={50} volume={0.56} />

      {/* ── 60–160 · Establishing ───────────────────────────────────────────
          The burst stops and the film breathes: one clean, still wide, five
          beats long, with the location sound coming up under it. */}
      <Clip
        name="Establishing wide"
        file="01-establishing-wide.mp4"
        shot="Baden-Baden, wide — town in the valley"
        from={60}
        durationInFrames={100}
        trimBefore={0}
        ambience={0.6}
        tone={0.4}
      />

      {/* ── 160–420 · Journey ───────────────────────────────────────────────
          Getting there, in three shots that each get shorter. */}
      <Clip
        name="Train window"
        file="02-train-window.mp4"
        shot="Landscape passing the window"
        from={160}
        durationInFrames={100}
        trimBefore={20}
        ambience={0.6}
        tone={0.55}
      />
      <Clip
        name="Station platform"
        file="03-station-platform.mp4"
        shot="Stepping off, platform"
        from={260}
        durationInFrames={80}
        trimBefore={12}
        ambience={0.6}
        tone={0.3}
      />
      <Clip
        name="First street"
        file="04-street-walk.mp4"
        shot="Walking into town"
        from={340}
        durationInFrames={80}
        trimBefore={30}
        ambience={0.6}
        tone={0.65}
      />

      {/* ── 420–480 · Detail cluster I ──────────────────────────────────────
          Three beats, one small thing each. Fast enough to feel like noticing,
          slow enough to actually see. */}
      <Clip
        name="Detail — ticket"
        file="05-detail-ticket.mp4"
        shot="Ticket in hand"
        from={420}
        durationInFrames={20}
        trimBefore={8}
        ambience={0.5}
        tone={0.75}
      />
      <Clip
        name="Detail — steps"
        file="06-detail-steps.mp4"
        shot="Feet on cobbles"
        from={440}
        durationInFrames={20}
        trimBefore={10}
        ambience={0.5}
        tone={0.35}
      />
      <Clip
        name="Detail — signpost"
        file="07-detail-signpost.mp4"
        shot="Signpost, close"
        from={460}
        durationInFrames={20}
        trimBefore={6}
        ambience={0.5}
        tone={0.6}
      />

      {/* ── 480–760 · Arrival ───────────────────────────────────────────────*/}
      <Clip
        name="Kurhaus colonnade"
        file="08-kurhaus-colonnade.mp4"
        shot="Kurhaus colonnade, wide"
        from={480}
        durationInFrames={100}
        trimBefore={36}
        ambience={0.6}
        tone={0.25}
      />
      <Clip
        name="Trinkhalle"
        file="09-trinkhalle.mp4"
        shot="Trinkhalle frescoes, pan"
        from={580}
        durationInFrames={80}
        trimBefore={18}
        ambience={0.6}
        tone={0.7}
      />
      <Clip
        name="Town street"
        file="10-town-street.mp4"
        shot="Street life, people passing"
        from={660}
        durationInFrames={100}
        trimBefore={54}
        ambience={0.65}
        tone={0.4}
      />

      {/* ── 760–820 · Detail cluster II ─────────────────────────────────────*/}
      <Clip
        name="Detail — fountain"
        file="11-detail-fountain.mp4"
        shot="Thermal water running"
        from={760}
        durationInFrames={20}
        trimBefore={12}
        ambience={0.55}
        tone={0.8}
      />
      <Clip
        name="Detail — coffee"
        file="12-detail-coffee.mp4"
        shot="Cup set down on the table"
        from={780}
        durationInFrames={20}
        trimBefore={14}
        ambience={0.55}
        tone={0.3}
      />
      <Clip
        name="Detail — map"
        file="13-detail-map.mp4"
        shot="Hands folding a map"
        from={800}
        durationInFrames={20}
        trimBefore={9}
        ambience={0.55}
        tone={0.65}
      />

      {/* ── 820–1040 · Exploration ──────────────────────────────────────────
          The two longest shots in the film, back to back — this is where the
          edit stops moving and lets the place be quiet. */}
      <Clip
        name="Lichtentaler Allee"
        file="14-lichtentaler-allee.mp4"
        shot="Walking the avenue, trees overhead"
        from={820}
        durationInFrames={120}
        trimBefore={48}
        ambience={0.65}
        tone={0.45}
      />
      <Clip
        name="River Oos"
        file="15-river-oos.mp4"
        shot="The Oos under a bridge"
        from={940}
        durationInFrames={100}
        trimBefore={22}
        ambience={0.65}
        tone={0.2}
      />

      {/* ── 1040–1080 · Detail cluster III ──────────────────────────────────*/}
      <Clip
        name="Detail — leaves"
        file="16-detail-leaves.mp4"
        shot="Leaves moving"
        from={1040}
        durationInFrames={20}
        trimBefore={16}
        ambience={0.55}
        tone={0.7}
      />
      <Clip
        name="Detail — reflection"
        file="17-detail-reflection.mp4"
        shot="Reflection in the water"
        from={1060}
        durationInFrames={20}
        trimBefore={11}
        ambience={0.55}
        tone={0.35}
      />

      {/* ── 1080–1320 · Baths and evening ───────────────────────────────────*/}
      <Clip
        name="Thermal baths"
        file="18-thermal-baths.mp4"
        shot="Friedrichsbad facade"
        from={1080}
        durationInFrames={120}
        trimBefore={30}
        ambience={0.6}
        tone={0.5}
      />
      <Clip
        name="Evening rooftops"
        file="19-evening-rooftops.mp4"
        shot="Rooftops as the light goes"
        from={1200}
        durationInFrames={120}
        trimBefore={24}
        ambience={0.6}
        tone={0.28}
      />

      {/* ── 1320–1440 · Out ─────────────────────────────────────────────────*/}
      <Clip
        name="Final wide"
        file="20-final-wide.mp4"
        shot="Last wide, held"
        from={1320}
        durationInFrames={120}
        trimBefore={0}
        ambience={0.6}
        tone={0.42}
      />

      {/* Title sits over the establishing shot, gone before the next cut. */}
      <TitleCard from={68} durationInFrames={84} />

      {/* Room tone under the whole film, well below the location sound. It
          fills the gaps in the opening burst and glues the cuts together. */}
      <Audio
        name="Room tone"
        src={staticFile("audio/room-tone.wav")}
        loop
        loopVolumeCurveBehavior="extend"
        volume={(f) =>
          interpolate(f, [0, 24, 1380, 1440], [0, 0.05, 0.05, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* The only transition in the film. */}
      <AbsoluteFill
        name="Fade out"
        style={{
          backgroundColor: "black",
          pointerEvents: "none",
          opacity: interpolate(frame, [1400, 1440], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
    </AbsoluteFill>
  );
};
