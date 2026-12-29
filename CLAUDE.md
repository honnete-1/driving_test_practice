# Kigali driving practice

A web platform that takes Rwandans from the provisoire (theory test) to the driving test. A learner studies in Kinyarwanda or English, practises in a 3D car with a teacher, then sits a mock exam with an officer. The owner is Honnete.

## Read first
- `docs/PRODUCT.md`: what we are building and for whom
- `docs/TEST-RULES.md`: facts about the real tests, with sources, and what is still unconfirmed
- `docs/VISUAL-TARGET.md`: how real Kigali must look
- `docs/ROADMAP.md`: the work in order, with "done when" checks. Tick boxes as you finish.

## Run
- `npm install` once on each computer (Node 20.19+ or 22.12+)
- `npm start` then open http://localhost:5173. Changes show at once.
- `npm test` drives every lesson without graphics, and the circulation lesson in all seven areas. It must pass before any task is called done. The tests run side by side (about 30 seconds). One area alone: `node tests/area.test.js remera`.
- On a computer with little free memory: `AT_ONCE=2 npm test` runs two tests at a time.
- `npm run build-area -- kcc` makes the real roads and hills again from open map data, into `public/areas/kcc.bin`. The areas are `kcc`, `downtown`, `nyamirambo`, `kimironko`, `remera`, `nyabugogo` and `busanza`. Add `--fresh` to download the maps again (about 2 minutes). Only needed when `tools/` changes.
- `npm run print-questions` writes `print/questions.pdf`, the theory questions and the signs of the study lesson on paper for an instructor to mark. It needs Edge or Chrome. The folder `print/` is not in git: make it again after changing a question.
- `npm run build` makes the small version to put online, in `dist/`, with `sw.js` so that it also opens without internet. `npm run preview` shows it on http://localhost:4173.

## Code today (JavaScript modules, Vite, Three.js r188)
| File | Job |
|---|---|
| `index.html`, `src/styles.css` | Page and styles |
| `src/main.js` | Main loop, and `window.app` for tests |
| `src/sim/` | No drawing, also runs in Node. `car` physics, `layout` yard, `area` the real roads and their heights, `stages` lessons and points, `run` one attempt, `coach` next instruction, `site` the automated yard, `auto` its stages, sensors, teacher and instructions |
| `src/strings.js`, `src/strings-auto.js` | Every word on screen, `en` and `rw`. The second file has the words of the automated test |
| `src/panel.js` | The screen in the car of the automated test: points, time and nine pictures |
| `src/state.js`, `src/save.js` | What is happening now (`S`), and what the device remembers |
| `src/home.js`, `src/lesson.js`, `src/results.js` | Home screen, starting a lesson, result cards and exam day |
| `src/hud.js`, `src/controls.js`, `src/sound.js` | Dashboard, inputs, sound |
| `src/journey.js` | The learner's road on the home screen: its steps and which one is next |
| `src/waiting.js` | The waiting area on exam day, where a name is called |
| `src/about.js`, `src/offline.js`, `tools/sw.js` | Privacy and credits pages. Working without internet: `vite.config.js` fills in `tools/sw.js` when it builds |
| `src/strings-theory.js` | Words of the theory part, the learner's road, the waiting area and the two pages |
| `src/tour.js` | "Know the car": looks at one part at a time and says what it does |
| `src/theory/` | Provisoire questions. `format` what a question must have, `topics` the list of topics, `signs`, `priority`, `speed`, `parking`, `lights`, `lines`, `overtaking`, `place`, `vehicle` and `driver` their questions, `pictures` the drawn signs, `junctions` the junctions from above, `scenes` the speed pictures, `places` the parking pictures, `beams` the pictures of lights, `lanes` the roads and `things` the objects in pictures, `mock` and `mock-screen` the mock exam, `round` which questions come next, `screen` the practice card, `study` the words of the road signs lesson, `study-rules` those of the nine other lessons, `cards` how a lesson card is written, `study-screen` shows it, `shapes` the plain shapes of signs, `symbols` the signs only the lesson shows |
| `src/icons.js` | Pictures for the buttons and the warning lamps |
| `src/view.js` | Renderer, cameras, mirrors, changing the graphics level and the time of day |
| `src/quality.js` | What Low, Medium and High mean, in one table |
| `src/areas.js` | The seven parts of Kigali, and the words that change with each: turn left, go ahead, turn right |
| `src/roads.js` | Fetches the roads of the chosen area while the learner is on the home screen |
| `src/world/` | One file each for sky, terrain, ground, signs, people, yard, city, vehicles, own car, props. `car-body` the shape every car shares, `models` the three cars to choose from, `own-car` the learner's car inside, `dials` its instruments, `hands` the learner's arms and legs, `mesh` joins many small parts into one, `area` draws the real roads and kerbs, `buildings` the real houses, `plants` palms, trees and flowers for the road and the yard, `landmarks` the Convention Centre, hotel, fountain and parked cars, `horizon` the real mountains far away, `fences` garden walls and hedges, `places` the stadiums, arena, markets, mosque, tower and bus parks of the other areas, `crowd` people on the pavements, `lamps` street lamps, `light` the colours of daylight and dusk and all evening glows, `boards` all signs there, `site` the automated yard, `grass` blades of grass around the car, `rain` the rain and the drops on the glass, `surface` asphalt, paving and the map of where grass may grow |
| `tools/print-questions.mjs` | Makes the review sheets. The list of open points on page 2 is written there: keep it the same as `docs/TEST-RULES.md` |
| `tools/build-area.mjs`, `tools/buildings.mjs`, `tools/street.mjs`, `tools/horizon.mjs`, `tools/areas/*.json` | Makes an area file. The route, the practice stop, the crossing, the green signs, the landmarks and the Convention Centre grounds are set in the json file |

Things that are easy to get wrong:
- Plan coordinates are metres, x east and y north. In Three.js that is `(x, height, -y)`.
- A car's position is its **rear axle**, not its centre. Heading `th` is in radians, anticlockwise from east.
- `steer` is -1 (full right) to 1 (full left). `clu` is 1 when the clutch is pressed.
- Rwanda drives on the right. The driver sits on the left. Roundabouts run anticlockwise.
- Each stage is a list of `phases`. The teacher's demo, the guide line and the cues all use the same list, so change it in one place.
- The real area sits 3,000 m east of the yard (`AREA_X`) in the same coordinates. `groundAt(x, y)` gives the height of both, and the car, the traffic and the drawing all use it.
- `ROUTE`, `MARK` and `CROSS` are empty until `loadArea()` has run. Tests load the file themselves. They change when the learner chooses another area: read them each time.
- Three areas have a roundabout (`MARK.ring` is true): kcc, downtown, remera. In Nyamirambo, Kimironko, Nyabugogo and Busanza the map shows none near the route, so the learner gives way at a real junction and turns right. Never write "roundabout" in a text of the circulation lesson without checking `MARK.ring`; use `sentence()` and `order()` from `src/areas.js`.
- When an area changes, `addArea()` throws the old one away, also its materials. A material that every area shares needs `userData.keep = true`.
- Numbers in the area files wrap round: kerbs and surfaces are 0 to 65,535. A point just outside the map must be moved to the edge first.
- The world's parts share one seeded random list, so changing the build order in `src/world/index.js` changes the city.
- The three mirror pictures are drawn once each, then shown twice: in the boxes at the top and on the car's own mirror glass. `tests/car.test.js` checks the car's size and the way the mirrors face.
- Glass and asphalt mirror the sky with a few shader lines (`MIRROR` in `src/world/light.js`), not with a real reflection. The moon stands where the evening light comes from, the last daylight is on the other side.
- People on the pavements never stand near the STOP line, the crossing or the give-way line: a learner could think they want to cross.
- To light something only at dusk, set `object.userData.evening = true`. An unlit picture gets darker at dusk with `material.userData.dusk = 0.5`. Real lights are slow: there is only the sun and one headlight beam, everything else is a glow picture.
- A question's `id` never changes: the learner's progress is stored under it, for every topic in `save.signs`. The id starts with its topic. In the file the right answer is always first, the app mixes the order. In pictures from above the learner is always the blue car. Do not use an `id` inside a picture: the home screen and the card show the same one. Never ask for the general speed limit of private cars, motorcycles or taxis until the police confirm it: our two copies of the decree disagree. The same goes for the parking distances listed in `docs/TEST-RULES.md`. Fill in `reviewedBy` only when a real instructor has approved the question or the lesson card.
- A card of the study lesson has either an `article` (the law gives its meaning) or a `sign` (its number in the UN convention of 1968). A card with `sign` says "not confirmed for Rwanda" in the app. Change it to an `article` only when the law or the police confirm it. How far the learner got is in `save.study`.
- All three cars keep the size in `CAR`, so the lessons fit each one. The 4x4's body and cabin sit higher by `own.lift`: add it to every height inside the car.
- `W3.car`, `W3.own` and `W3.glasses` change when the learner chooses another car. Read them each time, do not keep them.
- The dials are painted once. Lamps and numbers only move to another part of that picture. Do not paint a canvas while driving, it makes phones stutter.
- Phones start on Low and everything else on Medium. A slow device steps down by itself, for that visit only.
- The mountains hang on the sky and are drawn first, so they never hide anything. Everything still in the yard is joined into one shape in `src/world/index.js`: a yard part that must move later has to be kept out of it.
- Garden walls, hedges and landmarks are solid, like buildings. `inBuilding` answers for all of them.
- Things on layer 1 are not drawn in the mirrors. Use it for what is too small or too far to see there.
- The automated yard sits 3,000 m west of the practice yard (`SITE_X`) and is drawn the first time it is needed. The hills and houses stand around both yards: `round` in `src/world/index.js` moves with the learner. `r.st.site` is true there.
- A phase of the automated test with `steer` is a manoeuvre with full lock. Without `steer`, the car follows `COURSE`. Phases with `only` are left out for the other kind of gearbox. The points in `SITE_COST` are practice values.
- `r.rang` (emergency sound) and `r.told` (go on) are set by the simulation once and cleared by `src/panel.js`.
- Grass never grows where `coverMap` says 0. When something new is put on the ground of an area, add it there.
- A two-sided picture that can be seen through needs `forceSinglePass`, or its back looks like its front.
- Pages opened by tests may load a second copy of a module when Vite adds `?t=` to its name. Take the name from `performance.getEntriesByType('resource')`.
- `window.app` is there for browser tests: `app.start('parking','guide')`, `app.step(1/60, false)`, `app.openTour()`.

- `ORDER` is every yard lesson, `EXAM` only those of exam day. "Move and stop" is in the first, not in the second.
- `save.time` is day, dusk or night, `save.rain` and `save.busy` are on or off. A lesson gets them as `dark`, `wet` and `busy`. Rain makes the brakes weaker, so the teacher and the cues brake earlier: test a change of the car or the route with all three on.
- Sizes of the practice yard are only in `src/sim/yard-sizes.js`.
- Where two tracks cross, the distances at which one vehicle waits for the other must not overlap (`CLASH` in `run.js`), or both wait for ever.
- In busy traffic motos have `wild`: they come to the middle line (`n.off`) on straight road only. In busy traffic `r.ped` is used a second time, for somebody who crosses without a crossing. Take the place to stop from `pedLine(r)`, not from `MARK.zebra`.
- The service worker runs only in the built version. The privacy page must stay true: change it when the app starts to keep or send something.

## Rules
1. **Never present a guess as an official rule.** Anything not confirmed in `docs/TEST-RULES.md` is labelled as practice in the app.
2. **Theory questions** are original, cite the article they come from, and carry a `checkedOn` date and a `reviewedBy` instructor. Do not copy question lists from other apps or sites.
3. **Every new text exists in both languages.** Mark new Kinyarwanda `// REVIEW` until Honnete approves it.
4. **Not an official police service.** No police logo or real uniform without written permission.
5. **Not a driving school.** Learners still need real lessons with an authorised school.
6. **Phones first.** Test at 390x800 and 800x380. Target 30 frames a second on a mid-range Android phone.
7. **Kigali Drive is a visual reference only.** Do not copy its code, models, textures or data unless its author, Thierry Iranzi, gives permission in writing. Then record it in `docs/CREDITS.md`.
8. Record the source and licence of every map, model, texture and sound in `docs/CREDITS.md` when you add it.
9. No payments, accounts or tracking until Honnete asks.

## How to work
- Do one roadmap step at a time. Keep the app playable after each step.
- Explain choices in plain words. Ask before adding a paid service or a large dependency.
- Show the result in the browser before moving to the next step.
