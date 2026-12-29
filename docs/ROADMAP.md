# Roadmap

Do these in order. Tick a box only when its "done when" is true.

## Step 0. What exists
- [x] Five lessons, manual and automatic, teacher with three help levels, exam day, replay, two languages
- [x] `npm test` drives every lesson

## Step 1. One real place, looking real
The goal is one small area at the level of `VISUAL-TARGET.md`, not the whole city.
- [x] Move to Vite and JavaScript modules, with the latest stable Three.js that passes our tests. Keep the tests running in Node.
- [x] Ask Honnete for the Norvege map pin. If it is not available, use the roads around the Kigali Convention Centre as the trial area. (Not available yet, so we use the Convention Centre.)
- [x] Write `tools/build-area` and build an area of about 1 km by 1 km with real hills and roads. Circulation now runs there.
- [x] Add the real buildings to that area.
- [x] Add asphalt, striped kerbs, medians with palms, brick pavements, street plates and green signs.
- [x] Replace the car with a realistic model, inside and outside, keeping its size in `CAR`.
- [x] Low, Medium and High graphics, and a choice of daylight or dusk.
- [x] The driver's seat is the main view, as Honnete asked: a real wheel with hands, live dials, a gear pattern and pedals. Three cars to choose from. The outside view is one press away.
- [x] Make it look like the photos of Kigali: the Convention Centre and its grounds, the real mountains on the horizon, trees, walls, sky, and the hills around the exam yard.
- [x] Five more areas, as Honnete asked: Downtown, Nyamirambo, Kimironko, Remera and Nyabugogo, with a choice on the home screen.
- [x] More realistic: deep blue evening with stars and a moon, lit windows and shops, glass that mirrors the sky, smoother asphalt, worn kerbs, long-leaved plants, thicker palms, people on the pavements.
- [x] Greener and more natural, as Honnete asked with Slow Roads as the example: real blades of grass that move in the wind, wild flowers, bushes, small woods, full trees with branches and shade, asphalt with small stones, bricks of the right size, stronger sunlight.
- [ ] Someone who knows these streets drives all seven areas and says what is wrong: turns, directions of traffic, landmarks.
- [ ] Drive it on a real mid-range Android phone. Not done yet: all speeds so far are from one computer.

Done when: the circulation lesson can be driven on these streets, tests pass, the pictures come close to the reference, and it runs on a real mid-range Android phone.

## Step 2. The real test yard
- [ ] Rebuild the yard from measurements or photos Honnete supplies. Mark any size that is still a guess.
- [x] All yard sizes are in one file, `src/sim/yard-sizes.js`, ready for real measurements.
- [ ] One such file per site, when the first real yard has been measured.
- [x] Add "know the car" and "move and stop" lessons: a tour of 18 parts, and a first lesson with a start, a stop and a slow drive.
- [ ] An instructor checks the words of both lessons.
- [ ] Record the teacher and officer with a real Kinyarwanda speaker, because most browsers have no Kinyarwanda voice.

Done when: an instructor and two recent candidates say it matches the real yard.

## Step 3. Provisoire
Can be done before step 2 if measurements are late.
- [x] Question format: `id, topic, rw, en, picture, answers, correct, reason, article, checkedOn, reviewedBy`. It is explained in `src/theory/format.js`, and `npm test` checks every question.
- [x] A first set of 20 questions on road signs and traffic lights, with a practice screen. All 20 are marked "not yet reviewed by an instructor".
- [x] Review sheets on paper for an instructor: `npm run print-questions` writes `print/questions.pdf` with every question, answer, reason and law article, and a page with the points we are not sure of.
- [ ] An instructor checks all 200 questions, the 168 cards of the ten lessons and the drawings on those sheets, then we correct the questions and fill in `reviewedBy`.
- [x] 20 questions on who goes first, with pictures of junctions and roundabouts from above. Also marked "not yet reviewed by an instructor".
- [x] 20 questions on speed and distance, also marked "not yet reviewed by an instructor".
- [ ] Ask the police for the general speed limits of private cars, then add questions about them. Our two copies of the decree disagree.
- [x] 20 questions on stopping and parking, also marked "not yet reviewed by an instructor".
- [ ] Ask the police for the parking distances listed in `docs/TEST-RULES.md`, then add questions about them.
- [x] 20 questions on the lights of the car, also marked "not yet reviewed by an instructor".
- [x] Study lesson on road signs and traffic lights: 56 signs in 9 short parts, both languages. Marked "not yet reviewed by an instructor", and 29 signs also say "not confirmed for Rwanda".
- [ ] Get the official sign drawings (annexes 1 to 4 of the 2002 decree) from the police or RTDA, compare all 56 signs, and correct the lesson
- [x] Nine more study lessons: priority, speed, parking, lights, lines, overtaking, place on the road, the car, the driver. With the signs, 168 cards. None is reviewed yet.
- [x] 200 original questions on ten topics. None is reviewed yet.
- [x] Mock exam in the real format: 20 questions, 20 minutes, pass at 12. "Ready" after three passes in a row is our own advice.
- [x] Offline use after the first visit, in the finished version. The roads of an area are kept once it has been chosen.

Done when: an instructor has approved every question in both languages.

## Step 4. Exam day by site
- [x] Two exams on the home screen: the ordinary one with an officer, and the automated one in the style of Busanza
- [x] Add start signal, zigzag, gear course, emergency braking and finish, using `TEST-RULES.md`. Each of the nine stages can be trained alone, then the whole course
- [ ] Ask the police for the points per mistake, and what automatic candidates do on the slope and the gear course
- [ ] Someone who took the test at Busanza drives our course and says what is different
- [x] Waiting area where the learner's name is called. How it goes at a real site is not confirmed

Done when: recent candidates from each format say it feels like their exam.

## Step 5. Life on the road
- [x] More traffic, as a choice on the home screen, and somebody who crosses where there is no crossing
- [x] Motos that ride on the middle line, in busy traffic
- [x] Dusk, night and rain, with lights, wipers and a longer way to brake
- [x] A route around Busanza, past the real test centre
- [ ] Routes around Gahanga and Nyarugenge. The map does not show where these two test sites are: Honnete gives a map pin of each

## Step 6. Put it online
- [x] Home screen as the learner's road, with saved progress
- [x] Privacy page and credits page
- [ ] Hosting and a name. Honnete chooses, because they may cost money
- [ ] Payment only when Honnete asks
