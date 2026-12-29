# Credits and licences

Add a line for everything that is not our own work. Read the licence at its source before using it in public.

| Item | Source | Licence | Where used | Credit shown in the app |
|---|---|---|---|---|
| Three.js r188 | https://threejs.org | MIT, see `public/licences/three.txt` | 3D drawing | Not required on screen |
| Vite 8 | https://vite.dev | MIT | Builds the game | Not required on screen |
| Roads of seven parts of Kigali, map of 26 to 29 December 2026 | https://www.openstreetmap.org, through the Overpass API | Open Database License (ODbL) 1.0 | `public/areas/*.bin`: roads, junctions, traffic islands, street names, some crossings, a few trees, and the outlines of the stadiums, arena, markets, mosque, tower, bus parks and the test centre in Busanza | Yes, home screen: "© OpenStreetMap contributors" with a link |
| Heights of the hills, Copernicus DEM GLO-30 | https://registry.opendata.aws/copernicus-dem/ | Copernicus licence for COP-DEM-GLO-30-F: free to use, change and share, with the notice below | `public/areas/*.bin`: ground heights, and the outline of the mountains on the horizon out to 16 km | Yes, home screen, full notice |
| Building footprints and counted floors, Overture Maps release 2026-12-16.0 | https://docs.overturemaps.org/attribution/ | ODbL 1.0. Made from OpenStreetMap, Microsoft and Google Open Buildings | `public/areas/*.bin`: buildings | Yes, home screen |
| Building heights, Google Open Buildings 2.5D Temporal, 2023 | https://sites.research.google/gr/open-buildings/temporal/ | CC BY 4.0 or ODbL, our choice. We use CC BY 4.0 and say that we changed it into floors | `public/areas/*.bin`: number of floors where nobody counted them | Yes, home screen |
| hyparquet, hyparquet-compressors | https://github.com/hyparam/hyparquet | MIT | Only in `tools/buildings.mjs`, not in the game | Not required |
| geotiff | https://github.com/geotiffjs/geotiff.js | MIT | Only in `tools/build-area.mjs`, not in the game | Not required |
| clipper-lib | https://www.npmjs.com/package/clipper-lib | Boost Software License | Only in `tools/build-area.mjs`, not in the game | Not required |
| Overpass font | Google Fonts. The device of the learner fetches it from Google | SIL Open Font License | Text | Yes, credits page |

The app shows these on its credits page (`src/about.js`). Change that page when this table changes.

## Map data: what we must do
- **The area files are not under the MIT licence of our code.** `public/areas/*.bin` is made from OpenStreetMap, so the file itself is shared under the ODbL. Anyone may reuse it with the same credit and licence. The credit is also written inside each file.
- **Heights notice, keep it word for word:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
- Do not suggest that OpenStreetMap, ESA or the European Union approves this app.
- **Buildings we compared on 26 December 2026**, inside the 1 km square: OpenStreetMap had 733, Google found 281 more, Microsoft 44 more. Overture joins the three without doubles. We leave out computer-found buildings that Google's newer 2023 map does not show.
- **What is real and what is ours:** the place and outline of each building are from the maps. Floors were counted by people for some, and are estimated from satellite heights for the rest. Google says it did not check its heights in Africa on the ground. Colours, windows and roof shapes are ours. The Convention Centre, the hall and the hotel are our own models: place and outline from the map, height, colours and details estimated while looking at photos.
- **Big places in the six other areas:** the City Tower and the market Downtown, the football stadium and the mosque in Nyamirambo, the market and bus park in Kimironko, Amahoro Stadium, the arena and the sports hall in Remera, the bus station in Nyabugogo, and the test centre in Busanza (its ground only, without police name or logo). Their place and outline are from the map. **Height, shape, colours, windows and roofs are our guess**, made without photos of each one. The number and places of the buses are ours. No company name or sponsor is shown. Nobody has checked whether the owners must agree before these buildings are shown in a paid product: ask before payment starts.
- **Beside the road, real:** street names, islands in the roundabouts and between carriageways, and 11 trees are from OpenStreetMap. The directions on the green signs were checked against its road network.
- **Beside the road, ours:** all palms, the other trees, flower beds, black and white kerbs, brick pattern, the look and place of the name plates, and the place of the green signs. We drew every picture and shape ourselves in `src/world/plants.js`, `boards.js` and `area.js`. No photo or model was copied.
- **Shops, people, stars and moon, ours:** the shops on the ground floor of offices, the people on the pavements and the evening sky are drawn by our own code. The map does not tell us which houses have shops.
- **Dusk and street lamps, ours:** the evening colours, the lit windows and the lamps are drawn by our own code. No map gave us lamps, so their places, height and look are guesses.
- **Theory questions and sign pictures, ours:** we wrote the questions from the law named under each one, drew the signs in `src/theory/pictures.js`, the junctions in `src/theory/junctions.js`, the speed pictures in `src/theory/scenes.js`, the parking pictures in `src/theory/places.js`, the road pictures in `src/theory/lanes.js`, the objects in `src/theory/things.js` and the pictures of lights in `src/theory/beams.js`. The signs of the study lesson (`src/theory/symbols.js`) are also drawn by us, after looking at the shapes in the UN Convention on Road Signs and Signals of 1968. No drawing file was copied. No question or picture was copied from another app or site.
- **Three cars, their insides, the hands, the dials and all button pictures, ours:** our own shapes and code, no real brand. Pictures of other driving games gave only the idea of the layout. Nothing was copied from them.
- **Rain, waiting area and app icon, ours:** the rain, its sound, the drops on the glass, the waiting people and `public/icon.svg` are made by our own code. The names called in the waiting area are invented.
- **The car, ours:** the body, wheels, inside, dials and lamps are drawn by our own code in `src/world/car-body.js` and `own-car.js`. It is a small hatchback of no real brand. The number plate RAA 000 A is made up. The yellow plate at both ends and its letter style are our guess and need checking against a real Rwandan car.
- Read on 26 December 2026: openstreetmap.org/copyright, the OpenStreetMap Foundation attribution guidelines, the Overture attribution page, both Google Open Buildings pages, and the ESA licence for COP-DEM-GLO-30-F. We did not read the full legal text of the ODbL.

## Visual reference only
The police video about the automated test (https://www.youtube.com/watch?v=lG41g4VFWmg) showed us the order of the stages and what the screen in the car tells. Slow Roads (https://slowroads.io, CC BY-NC-ND) showed how rich grass, trees and light can look. **Nothing from either is in this project**: no picture, sound, model or code. The police logo and name are not in the yard.

Photos of Kigali that we looked at on Wikimedia Commons on 28 December 2026. **No photo is in the game or in this project.** We looked at the shapes, colours and plants, then drew everything ourselves. The main ones:
  - [An aerial of Kigali Convention Center on June 19, 2019. Photo by Emmanuel Kwizera](https://commons.wikimedia.org/wiki/File:An_aerial_of_Kigali_Convention_Center_on_June_19,_2019._Photo_by_Emmanuel_Kwizera.jpg), Emmanuelkwizera, CC BY-SA 4.0
  - [Kigali convention centre](https://commons.wikimedia.org/wiki/File:Kigali_convention_centre.jpg), Schlawgclart, CC0
  - [Kigali Convention Centre](https://commons.wikimedia.org/wiki/File:Kigali_Convention_Centre.jpg), Igiraneza Divine, CC0
  - [Kigali Convention center, Rwanda](https://commons.wikimedia.org/wiki/File:Kigali_Convention_center,_Rwanda.jpg), Jim Joel, CC BY-SA 4.0
  - [Kigali Convention Center](https://commons.wikimedia.org/wiki/File:Kigali_Convention_Center.jpg), IGANZE, CC0
  - [KCC umukecuru](https://commons.wikimedia.org/wiki/File:KCC_umukecuru.jpg), UWIMPUHWE Va, CC BY-SA 4.0
  - [KCC monument](https://commons.wikimedia.org/wiki/File:KCC_monument.jpg), UWIMPUHWE Va, CC BY 4.0
  - [Kigali Convention Center outside parking and compound](https://commons.wikimedia.org/wiki/File:Kigali_Convention_Center_outside_parking_and_compound.jpg), BalukuBrian, CC BY-SA 4.0
  - [General view of Kigali 07 (Hebrew title)](https://commons.wikimedia.org/wiki/File:%D7%9E%D7%A8%D7%90%D7%94_%D7%9B%D7%9C%D7%9C%D7%99_%D7%A9%D7%9C_%D7%A7%D7%99%D7%92%D7%90%D7%9C%D7%99_%D7%91%D7%99%D7%A8%D7%AA_%D7%A8%D7%95%D7%90%D7%A0%D7%93%D7%94_07.jpg), Hanay, CC BY-SA 3.0
  - [Kigali hills](https://commons.wikimedia.org/wiki/File:Kigali_hills.jpg), Alex shema, CC BY-SA 4.0
  - [View of Kigali](https://commons.wikimedia.org/wiki/File:View_of_Kigali.jpg), Jenny Paul, CC BY-SA 4.0
  - [Ruanda´s Hauptstadt Kigali](https://commons.wikimedia.org/wiki/File:Ruanda%C2%B4s_Hauptstadt_Kigali_.jpg), CSpross, CC BY-SA 4.0
  - [Kigali city view](https://commons.wikimedia.org/wiki/File:Kigali_city_view.jpg), Baraka29, CC BY-SA 4.0

What is a guess: the height of the dome (43.5 m) and of the hotel, the colours, the inside of the grounds, the size of the fountain and statue, which parking places are full, and all garden walls, hedges and groves of trees. The mountains have their real outline, but their houses, trees and the downtown towers are drawn by us. The hotel has no name on it, on purpose. We have not checked whether the owners of the Convention Centre or the artist of the statue must agree before their work is shown in a paid product: ask before payment starts.

Kigali Drive by Thierry Iranzi, https://drive.instant.rw. Nothing from it is included in this project. Its GitHub link returned "not found" on 26 December 2026, so its licence could not be checked.
