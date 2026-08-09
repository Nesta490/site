# Baden-Baden — vlog edit

A [Remotion](https://remotion.dev) project holding the cut for a Baden-Baden
vlog: 48 seconds, 30 fps, 1920×1080, hard cuts on a 90 BPM grid, opening on a
burst of shutter clicks.

The edit exists in full — timings, rhythm, title, sound. The footage does not;
it lives outside the repo. Drop your clips into `public/footage` under the names
in [`public/footage/README.md`](public/footage/README.md) and they take the
place of the grey slates, one shot at a time.

```bash
npm i
npm run dev          # Remotion Studio
npx remotion render  # writes out/BadenBadenVlog.mp4
```

## The edit

`src/vlog/Timeline.tsx` is the edit decision list. Every cut is its own node
with literal frame numbers, in the order you watch them — retime one clip and
nothing else moves.

```
     0 –   60   shutter burst — eight micro-cuts, mechanical clicks
    60 –  160   establishing wide, title
   160 –  420   journey: train, platform, first street
   420 –  480   detail cluster (3 × 20f)
   480 –  760   arrival: Kurhaus, Trinkhalle, town
   760 –  820   detail cluster (3 × 20f)
   820 – 1040   exploration: Lichtentaler Allee, the Oos
  1040 – 1080   detail cluster (2 × 20f)
  1080 – 1320   thermal baths, evening
  1320 – 1440   final wide, fade to black
```

**The grid.** 90 BPM at 30 fps is exactly 20 frames to the beat, 80 to the bar,
5 to the sixteenth — so cuts are placed on whole frames rather than rounded to
them. Shots you settle into run 4–5 beats; detail cuts run one. There is no
music, only location sound, so the grid is what keeps the cutting regular
enough to be easy to watch.

**The opening.** Eight micro-cuts on sixteenths, one frame of black between
each — a mirror going up — grouped three, rest, three, rest, two. Each cut has
its click. The burst previews shots you meet later in the film, then stops dead
into the establishing wide, where **Baden-Baden** fades up bottom left and is
gone before the next cut.

**Restraint, by rule.** Hard cuts throughout. The only transition in the film is
the fade to black at the end. No zooms, whips, glitches or dissolves; and no
filters, no grading, no LUTs, no tone mapping — `src/vlog/Clip.tsx` puts each
frame on screen exactly as shot.

**Sound.** Location audio stays up under everything at around 0.55–0.65, with a
four-frame fade at each edge so hard cuts don't pop. The opening flashes are
muted, since four frames of audio only clicks. Underneath it all runs a quiet
room tone at 0.05, which fills the gaps in the burst and glues the cuts.

## Audio assets

`public/audio` is generated, not downloaded — `node scripts/generate-audio.mjs`
synthesises it from scratch, so the project renders offline:

- `shutter-01…03.wav` — mechanical shutter clicks. Two transients each, mirror
  up and shutter close, read through the resonances of a camera body. Three
  variants, alternated through the burst at varying levels, so eight clicks in
  a row never sound like one sample pasted eight times. These are meant to stay.
- `room-tone.wav` — 8 seconds of loopable outdoor air. A **placeholder**:
  replace it with ambience recorded on location when you have it. Same file
  name, same folder, nothing else to change.

## Adjusting the cut

Everything is a literal number in `src/vlog/Timeline.tsx`.

- **Move a cut** — change `from` on that clip, and the `durationInFrames` of the
  clip before it, so the two stay flush. Clips are independently positioned:
  nothing after it shifts on its own.
- **Choose a different moment of a take** — change `trimBefore`, which is how
  many frames of the source are skipped before the clip starts.
- **Change the rhythm** — the grid is 20 frames to the beat. Staying on
  multiples of 10 keeps cuts on the beat and the half-beat; 5 gives you
  sixteenths, which is where the opening burst lives.
- **Retime the clicks** — the eight `<Audio>` nodes sit directly under the eight
  flashes they belong to, sharing the same frame numbers.
- **Change the length of the film** — `durationInFrames` in `src/Root.tsx`, plus
  the fade-out range at the bottom of `Timeline.tsx`.
