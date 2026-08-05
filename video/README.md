# Starbox tape

A VHS cut of the track day footage, built with [Remotion](https://remotion.dev).
One composition, `TapeMix`: 4:3, 1440×1080, 30fps, 641 frames (21.4s).

```console
npm install
npm run dev      # Remotion Studio, scrub the timeline
npm run render   # out/tape-mix.mp4
npm run lint
```

`npm run assets` regenerates the grain tile, the tape hiss and the transport
noises, and re-inlines the fonts. You only need it if you change
`tools/make-assets.mjs` or swap a font.

## What is in it

- `public/source.mp4` — the footage, transcoded from the original HEVC .mov so
  that it plays in the Studio as well as in the renderer.
- `src/tape/timeline.ts` — the edit sheet: shot boundaries, the framing move on
  each shot, where the tape damage happens, and the text.
- `src/tape/VideoStage.tsx` — crops 16:9 down to 4:3, runs the punch-ins, and
  splits the colour channels.
- `src/tape/effects.tsx` — grain, snow, dropouts, scanlines, head switching
  noise, vignette, colour cast.
- `src/tape/Hud.tsx`, `src/tape/Titles.tsx` — camera OSD, title cards, chips.
- `tools/` — generators for the noise tile, the audio, and the inlined fonts.

## Notes on the edit

**The shot map is measured, not guessed.** Every boundary in `SHOTS` came from
frame differencing the source and checking the result against contact sheets,
so the punch-in on each cut lands on the exact frame the picture changes. If you
recut the source, all of those numbers move.

**The framing hides the source's furniture.** The footage arrives with a CapCut
watermark in the top right, and its first two shots also carry a letterbox, two
captions and a `DAILY VLOGS` title. The 4:3 crop is offset to keep the
watermark out of frame — that is what `SAFE_RIGHT` is for — and the first two
shots crop tighter still. The caption in the middle of the picture cannot be
cropped around, so the `SMOKE ADVISORY` band is timed to cover it.

Loosening a framing may bring the watermark back. `SAFE_RIGHT` is a hard limit
except for a shot that crops the top away instead, which the dirt bike shot
does so the wheelie is not stuck against the frame edge.

**The clip ends early on purpose.** `CLIP` stops 21 frames short: the source
fades itself to black there, and the transport stopping is a better ending.

**Nothing loads over the network at render time.** The grain tile and the three
fonts are inlined as data URIs by the tools. Two earlier versions of this,
serving them from `public/`, timed out mid-render.

## Rendering elsewhere

Remotion downloads its own Chrome Headless Shell on first render. If that host
is blocked, point it at a browser that is already installed:

```console
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome npm run render
```

CRF is set to 29 in `remotion.config.ts`. Per-frame grain is very expensive to
encode — at Remotion's default the same 21 seconds comes out at 206 MB.
