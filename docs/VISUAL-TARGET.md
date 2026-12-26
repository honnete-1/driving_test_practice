# Visual target: real Kigali

Reference: Kigali Drive by Thierry Iranzi. Page: https://neongamewall.com/game/kigali-drive  Game: https://drive.instant.rw
Open it and look at it before any visual work. Match the **level of realism**, not its files (see rule 7 in CLAUDE.md).

Our current look is simple low-poly shapes with an invented city. That is the part to replace.

## What makes the reference feel like Kigali
Seen in its daylight and dusk screenshots:
- Smooth dark asphalt with clear lane lines
- Black and white striped kerbs on both sides and around the median
- Palms and flower beds along the median, trimmed grass
- Red-brown brick pavements
- Tall slim trees and broad trees beside the road
- Glass office buildings next to ordinary blocks, with the Convention Centre dome as a landmark
- Green direction signs, white street-name plates (KN 5 Rd) with the district under them
- Soft clouds, long shadows; at dusk, lit windows, street lamps and headlights
- A realistic car with a yellow Rwandan plate
- Real hills, streets and building positions

Its page lists these data sources: OpenStreetMap, Copernicus and a Rwanda 10 m elevation model, Overture Maps, Google Open Buildings and Microsoft building footprints.

## What we need that it does not focus on
- A driver's seat view good enough to park with: dashboard, working mirrors, steering wheel, pedals, a teacher beside you
- Exact test yards: lines, slopes, poles
- Traffic, motos and pedestrians. The reviewer saw empty roads in the reference
- Phones. The reviewer measured a download of about 19 MB and did not test a phone. We load one area at a time

## How to get there
- **Map:** a script in `tools/` downloads one small area, turns it into tiles in metres around a local origin, and saves them in `public/areas/<name>/`. Keep raw downloads in `data/raw/`, outside git.
- **Ground:** elevation gives the hills. Flatten the ground under roads and yards so cars do not bounce. The physics must read the same heights as the drawing.
- **Roads:** build surfaces from road centre lines and widths, then kerbs, medians, pavements, lane lines and crossings. Real junctions need checking by hand.
- **Buildings:** raise footprints to their height, with a few façade styles. Model only the landmarks by hand.
- **Materials:** physically based materials (`MeshStandardMaterial`), a sky image for reflections, and textures for asphalt, brick, grass and concrete.
- **Light:** one sun with good shadows near the car, soft contact shadows on High, filmic tone mapping. Then Morning, Midday, Golden hour, Dusk and Night.
- **Models:** glTF files with compressed meshes and textures. Use only models we made or whose licence allows commercial use, because payment may come later. Poly Haven and ambientCG are good places to look for free textures.
- **Repeat cheaply:** draw palms, trees, lamps and kerbs as instances, with simpler versions far away.

## Limits for each area
| | Low (phone) | High (computer) |
|---|---|---|
| First download | 8 MB | 25 MB |
| Triangles in view | 300,000 | 1,500,000 |
| Draw calls | 150 | 400 |
| Speed | 30 frames a second | 60 frames a second |

These are starting targets. Measure on a real phone and adjust them.

The learner sits inside the car by default. Buttons must not cover the steering wheel, the dials or the road ahead.

Measured on 26 December 2026, before the new inside of the car (it adds about 10 draw calls and 11,000 triangles), driving the whole circulation lesson from the driver's seat at dusk, on a computer:

| | Low | Medium | High |
|---|---|---|---|
| Triangles, average and highest | 181,000 / 261,000 | 268,000 / 313,000 | 531,000 / 591,000 |
| Draw calls, average and highest | 126 / 172 | 187 / 222 | 329 / 375 |

The whole build is 2.1 MB. Low still goes over 150 draw calls in about one picture in five.

## Check every visual step
Take the same five pictures each time: driver's seat in the yard, parking from behind, road in daylight, road at dusk, and phone portrait. Compare them with the previous set and with the reference.
