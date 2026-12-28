# Visual target: real Kigali

Reference: Kigali Drive by Thierry Iranzi. Page: https://neongamewall.com/game/kigali-drive  Game: https://drive.instant.rw
Open it and look at it before any visual work. Match the **level of realism**, not its files (see rule 7 in CLAUDE.md).

## What photos of Kigali show, and what we did with it
From about 50 open photos, 28 December 2026. Sources are in `docs/CREDITS.md`.
- **Convention Centre:** a dome of about nine rings, dark rails between them, silver panels below and beige above, a small mast. Below it dark glass with the name in white letters. A long white hall beside it, a curved hotel with thin coloured fins, a fountain with a white statue in the big roundabout, a fan of parking rows with yellow flowers and flat-topped trees. In the evening the dome is green, orange and blue. Built in `src/world/landmarks.js`.
- **Hills:** houses with red-brown roofs close together, trees between them, blue haze, higher mountains behind. In the evening many small lights. Built in `src/world/horizon.js` and `city.js`.
- **Plants:** royal palms with a green neck, flat-topped acacias, tall slim dark trees, hedges. Built in `src/world/plants.js` and `fences.js`.
- **Sky:** deep blue with white heaps of cloud that are grey and flat below.
- **Not done yet:** curved garden paths on the lawns, dark grey paving in a zigzag pattern, people who walk (they only stand now), a small round map on the screen.

The exam yard uses the same trees, houses, sky and mountains. Its own hills and streets are still invented: see step 2 in `docs/ROADMAP.md`.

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

Measured on 28 December 2026 with the new view, in daylight, at nine places on the road and one in the yard, from the driver's seat, on a computer:

| | Low | Medium | High |
|---|---|---|---|
| Road: triangles, average and highest | 213,000 / 301,000 | 327,000 / 376,000 | 644,000 / 677,000 |
| Road: draw calls, average and highest | 139 / 189 | 228 / 260 | 405 / 433 |
| Yard: triangles, average and highest | 147,000 / 192,000 | 210,000 / 211,000 | 407,000 / 407,000 |
| Yard: draw calls, average and highest | 119 / 158 | 220 / 237 | 348 / 348 |

Measured on 28 December 2026 again, at dusk, with the new light, plants and people, every 25 m of each route, pictures with and without a mirror, on a computer:

| Average / highest | Low: triangles | Low: draw calls | Medium: triangles | High: triangles | High: draw calls |
|---|---|---|---|---|---|
| Convention Centre | 208,000 / 311,000 | 136 / 193 | 348,000 / 418,000 | 737,000 / 789,000 | 399 / 445 |
| Downtown | 219,000 / 292,000 | 139 / 180 | 402,000 / 458,000 | 700,000 / 833,000 | 392 / 463 |
| Nyamirambo | 269,000 / 379,000 | 141 / 200 | 483,000 / 578,000 | 850,000 / 916,000 | 394 / 444 |
| Kimironko | 238,000 / 329,000 | 137 / 183 | 399,000 / 445,000 | 758,000 / 810,000 | 412 / 445 |
| Remera | 233,000 / 338,000 | 134 / 190 | 396,000 / 471,000 | 822,000 / 1,006,000 | 419 / 474 |
| Nyabugogo | 212,000 / 328,000 | 132 / 186 | 370,000 / 472,000 | 727,000 / 909,000 | 378 / 417 |

On Medium at 1280 x 760 this computer drew 34 to 40 pictures a second at the slowest of three places in each area. The first download is about 1.8 MB: the game and one area. Another area is 1.8 to 2.2 MB before packing, about 1.5 MB after.

Before the other areas were added, the whole build was 2.5 MB. The highest pictures on Low (those that also draw a mirror) and High go over the draw call target. A real phone must show whether that matters.

## Check every visual step
Take the same five pictures each time: driver's seat in the yard, parking from behind, road in daylight, road at dusk, and phone portrait. Compare them with the previous set and with the reference.
