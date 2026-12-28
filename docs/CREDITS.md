# Credits and licences

Add a line for everything that is not our own work. Read the licence at its source before using it in public.

| Item | Source | Licence | Where used | Credit shown in the app |
|---|---|---|---|---|
| Three.js r188 | https://threejs.org | MIT, see `public/licences/three.txt` | 3D drawing | Not required on screen |
| Vite 8 | https://vite.dev | MIT | Builds the game | Not required on screen |
| Roads around the Kigali Convention Centre, map of 26 December 2026 | https://www.openstreetmap.org, through the Overpass API | Open Database License (ODbL) 1.0 | `public/areas/kcc.bin`: roads, junctions, traffic islands, street names, some crossings, 11 trees | Yes, home screen: "© OpenStreetMap contributors" with a link |
| Heights of the hills, Copernicus DEM GLO-30 | https://registry.opendata.aws/copernicus-dem/ | Copernicus licence for COP-DEM-GLO-30-F: free to use, change and share, with the notice below | `public/areas/kcc.bin`: ground heights | Yes, home screen, full notice |
| Building footprints and counted floors, Overture Maps release 2026-12-16.0 | https://docs.overturemaps.org/attribution/ | ODbL 1.0. Made from OpenStreetMap, Microsoft and Google Open Buildings | `public/areas/kcc.bin`: buildings | Yes, home screen |
| Building heights, Google Open Buildings 2.5D Temporal, 2023 | https://sites.research.google/gr/open-buildings/temporal/ | CC BY 4.0 or ODbL, our choice. We use CC BY 4.0 and say that we changed it into floors | `public/areas/kcc.bin`: number of floors where nobody counted them | Yes, home screen |
| hyparquet, hyparquet-compressors | https://github.com/hyparam/hyparquet | MIT | Only in `tools/buildings.mjs`, not in the game | Not required |
| geotiff | https://github.com/geotiffjs/geotiff.js | MIT | Only in `tools/build-area.mjs`, not in the game | Not required |
| clipper-lib | https://www.npmjs.com/package/clipper-lib | Boost Software License | Only in `tools/build-area.mjs`, not in the game | Not required |
| Overpass font | Google Fonts | SIL Open Font License | Text | Not required on screen |

## Map data: what we must do
- **The area files are not under the MIT licence of our code.** `public/areas/*.bin` is made from OpenStreetMap, so the file itself is shared under the ODbL. Anyone may reuse it with the same credit and licence. The credit is also written inside each file.
- **Heights notice, keep it word for word:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
- Do not suggest that OpenStreetMap, ESA or the European Union approves this app.
- **Buildings we compared on 26 December 2026**, inside the 1 km square: OpenStreetMap had 733, Google found 281 more, Microsoft 44 more. Overture joins the three without doubles. We leave out computer-found buildings that Google's newer 2023 map does not show.
- **What is real and what is ours:** the place and outline of each building are from the maps. Floors were counted by people for some, and are estimated from satellite heights for the rest. Google says it did not check its heights in Africa on the ground. Colours, windows and roof shapes are ours. The Convention Centre dome is our own simple model: place and width from the map, height and look estimated.
- **Beside the road, real:** street names, islands in the roundabouts and between carriageways, and 11 trees are from OpenStreetMap. The directions on the green signs were checked against its road network.
- **Beside the road, ours:** all palms, the other trees, flower beds, black and white kerbs, brick pattern, the look and place of the name plates, and the place of the green signs. We drew every picture and shape ourselves in `src/world/plants.js`, `boards.js` and `area.js`. No photo or model was copied.
- **Dusk and street lamps, ours:** the evening colours, the lit windows and the lamps are drawn by our own code. No map gave us lamps, so their places, height and look are guesses.
- **Theory questions and sign pictures, ours:** we wrote the questions from the law named under each one, drew the signs in `src/theory/pictures.js`, the junctions in `src/theory/junctions.js`, the speed pictures in `src/theory/scenes.js`, the parking pictures in `src/theory/places.js` and the pictures of lights in `src/theory/beams.js`. No question or picture was copied from another app or site.
- **Three cars, their insides, the hands, the dials and all button pictures, ours:** our own shapes and code, no real brand. Pictures of other driving games gave only the idea of the layout. Nothing was copied from them.
- **The car, ours:** the body, wheels, inside, dials and lamps are drawn by our own code in `src/world/car-body.js` and `own-car.js`. It is a small hatchback of no real brand. The number plate RAA 000 A is made up. The yellow plate at both ends and its letter style are our guess and need checking against a real Rwandan car.
- Read on 26 December 2026: openstreetmap.org/copyright, the OpenStreetMap Foundation attribution guidelines, the Overture attribution page, both Google Open Buildings pages, and the ESA licence for COP-DEM-GLO-30-F. We did not read the full legal text of the ODbL.

## Visual reference only
Kigali Drive by Thierry Iranzi, https://drive.instant.rw. Nothing from it is included in this project. Its GitHub link returned "not found" on 26 December 2026, so its licence could not be checked.
