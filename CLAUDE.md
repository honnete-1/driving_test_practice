# Kigali driving practice

A web platform that takes Rwandans from the provisoire (theory test) to the driving test. A learner studies in Kinyarwanda or English, practises in a 3D car with a teacher, then sits a mock exam with an officer. The owner is Honnete.

## Read first
- `docs/PRODUCT.md`: what we are building and for whom
- `docs/TEST-RULES.md`: facts about the real tests, with sources, and what is still unconfirmed
- `docs/VISUAL-TARGET.md`: how real Kigali must look
- `docs/ROADMAP.md`: the work in order, with "done when" checks. Tick boxes as you finish.

## Run
- `npm start` then open http://localhost:5173 (Node 18 or newer, nothing to install)
- `npm test` drives every lesson without graphics. It must pass before any task is called done.

## Code today (plain scripts, Three.js r160, loaded in this order)
| File | Job |
|---|---|
| `public/js/sim.js` | Car physics, yard sizes, stages, faults, teacher cues. No drawing. Also runs in Node. |
| `public/js/strings.js` | Every word on screen, `en` and `rw` |
| `public/js/world.js` | Yard, roads, hills, city, car, people |
| `public/js/main.js` | Screens, controls, cameras, sound, main loop |
| `public/index.html` | Page and styles |

Things that are easy to get wrong:
- Plan coordinates are metres, x east and y north. In Three.js that is `(x, height, -y)`.
- A car's position is its **rear axle**, not its centre. Heading `th` is in radians, anticlockwise from east.
- `steer` is -1 (full right) to 1 (full left). `clu` is 1 when the clutch is pressed.
- Rwanda drives on the right. The driver sits on the left. Roundabouts run anticlockwise.
- Each stage is a list of `phases`. The teacher's demo, the guide line and the cues all use the same list, so change it in one place.
- `window.app` is there for browser tests: `app.start('parking','guide')`, `app.step(1/60, false)`.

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
