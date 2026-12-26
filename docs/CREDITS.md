# Credits and licences

Add a line for everything that is not our own work. Read the licence at its source before using it in public.

| Item | Source | Licence | Where used | Credit shown in the app |
|---|---|---|---|---|
| Three.js r188 | https://threejs.org | MIT, see `public/licences/three.txt` | 3D drawing | Not required on screen |
| Vite 8 | https://vite.dev | MIT | Builds the game | Not required on screen |
| Roads around the Kigali Convention Centre, map of 26 December 2026 | https://www.openstreetmap.org, through the Overpass API | Open Database License (ODbL) 1.0 | `public/areas/kcc.bin`: roads, junctions, some crossings | Yes, home screen: "© OpenStreetMap contributors" with a link |
| Heights of the hills, Copernicus DEM GLO-30 | https://registry.opendata.aws/copernicus-dem/ | Copernicus licence for COP-DEM-GLO-30-F: free to use, change and share, with the notice below | `public/areas/kcc.bin`: ground heights | Yes, home screen, full notice |
| geotiff | https://github.com/geotiffjs/geotiff.js | MIT | Only in `tools/build-area.mjs`, not in the game | Not required |
| clipper-lib | https://www.npmjs.com/package/clipper-lib | Boost Software License | Only in `tools/build-area.mjs`, not in the game | Not required |
| Overpass font | Google Fonts | SIL Open Font License | Text | Not required on screen |

## Map data: what we must do
- **The area files are not under the MIT licence of our code.** `public/areas/*.bin` is made from OpenStreetMap, so the file itself is shared under the ODbL. Anyone may reuse it with the same credit and licence. The credit is also written inside each file.
- **Heights notice, keep it word for word:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
- Do not suggest that OpenStreetMap, ESA or the European Union approves this app.
- Overture Maps, Google Open Buildings, Microsoft footprints: check the current terms of the exact release and add a line above before using them.
- Read on 26 December 2026: openstreetmap.org/copyright, the OpenStreetMap Foundation attribution guidelines, and the ESA licence for COP-DEM-GLO-30-F. We did not read the full legal text of the ODbL.

## Visual reference only
Kigali Drive by Thierry Iranzi, https://drive.instant.rw. Nothing from it is included in this project. Its GitHub link returned "not found" on 26 December 2026, so its licence could not be checked.
