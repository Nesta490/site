# Footage

Drop your clips here using exactly these file names. Any clip that is missing
shows a grey slate instead, so the timeline always plays — you can fill the
folder one shot at a time and watch the edit come together.

| File                          | Shot                                   | On screen | Also used as |
| ----------------------------- | -------------------------------------- | --------- | ------------ |
| `01-establishing-wide.mp4`    | Baden-Baden, wide — town in the valley | 100f      |              |
| `02-train-window.mp4`         | Landscape passing the window           | 100f      |              |
| `03-station-platform.mp4`     | Stepping off, platform                 | 80f       |              |
| `04-street-walk.mp4`          | Walking into town                      | 80f       |              |
| `05-detail-ticket.mp4`        | Ticket in hand                         | 20f       | flash 4      |
| `06-detail-steps.mp4`         | Feet on cobbles                        | 20f       |              |
| `07-detail-signpost.mp4`      | Signpost, close                        | 20f       |              |
| `08-kurhaus-colonnade.mp4`    | Kurhaus colonnade, wide                | 100f      | flash 1      |
| `09-trinkhalle.mp4`           | Trinkhalle frescoes, pan               | 80f       |              |
| `10-town-street.mp4`          | Street life, people passing            | 100f      | flash 7      |
| `11-detail-fountain.mp4`      | Thermal water running                  | 20f       | flash 2      |
| `12-detail-coffee.mp4`        | Cup set down on the table              | 20f       |              |
| `13-detail-map.mp4`           | Hands folding a map                    | 20f       |              |
| `14-lichtentaler-allee.mp4`   | Walking the avenue, trees overhead     | 120f      | flash 3      |
| `15-river-oos.mp4`            | The Oos under a bridge                 | 100f      |              |
| `16-detail-leaves.mp4`        | Leaves moving                          | 20f       | flash 6      |
| `17-detail-reflection.mp4`    | Reflection in the water                | 20f       |              |
| `18-thermal-baths.mp4`        | Friedrichsbad facade                   | 120f      | flash 5      |
| `19-evening-rooftops.mp4`     | Rooftops as the light goes             | 120f      | flash 8      |
| `20-final-wide.mp4`           | Last wide, held                        | 120f      |              |

At 30 fps: 20f is two thirds of a second, 100f is three and a third.

## What each clip needs to be

- **Long enough.** On screen time plus the `trimBefore` value in
  `src/vlog/Timeline.tsx` — for most clips 2–4 seconds of usable material is
  plenty. If a clip is shorter than its `trimBefore`, lower that number.
- **Ungraded.** Straight off the camera. The edit applies no look of its own
  and it should not have to undo one.
- **With its sound.** Location audio is used, not discarded — keep the original
  audio track on the file.
- **Six clips do double duty**, appearing in the opening burst as well as later
  on. The burst uses a different moment of the same file (its own `trimBefore`),
  so there is no need to supply the shot twice.

Formats: anything Chrome can decode. H.264 in `.mp4` is the safe choice. The
composition is 1920×1080; clips are scaled with `objectFit: "cover"`, so other
aspect ratios fill the frame rather than letterbox.
