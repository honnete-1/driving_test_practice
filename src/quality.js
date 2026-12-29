// The three graphics levels, and which one a new device starts with. No drawing here, so tests can read it.
// pixels: most screen pixels per point. shadow: sharpness of the shadow picture (0: none), and how far from the car it reaches.
// far: how far we see. mirror: size of a mirror picture, how far it sees. rest: frames a mirror waits. all: draw all three at once. fine: grain on the seats and dashboard.
// trees, shade, flowers: metres from the car with full trees, with tree shadows, and with flowers. lamps: metres with street lamps. grass: metres with real blades, how thickly they stand, blades in a tuft, bends in a blade. detail: metres with kerbs, pavements and painted lines
export const LEVELS = {
  low: { pixels: 1.25, shadow: 0, reach: 24, far: 520, mirror: [256, 128, 170], rest: 1, all: false, fine: false, grass: [17, 0.2, 5, 1], trees: 30, shade: 0, flowers: 22, lamps: 130, detail: 200 },
  medium: { pixels: 1.75, shadow: 1536, reach: 24, far: 1700, mirror: [384, 192, 320], rest: 0, all: false, fine: true, grass: [32, 0.5, 7, 2], trees: 52, shade: 34, flowers: 42, lamps: 260, detail: 420 },
  high: { pixels: 2, shadow: 3072, reach: 44, far: 1700, mirror: [768, 384, 480], rest: 0, all: true, fine: true, grass: [66, 1, 10, 2], trees: 150, shade: 62, flowers: 95, lamps: 520, detail: 700 }
};
export const NAMES = ['low', 'medium', 'high'];
// Phones and small tablets start on Low, everything else on Medium. The learner can change it on the home screen
export const firstLevel = (touch, shortSide) => touch && shortSide < 700 ? 'low' : 'medium';
// The next level down for a device that is too slow, or null when there is none
export const lower = name => NAMES[NAMES.indexOf(name) - 1] || null;
