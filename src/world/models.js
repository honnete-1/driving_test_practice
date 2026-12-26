// The cars a learner can choose. Our own designs, no real brand. All three have the size in CAR (src/sim/car.js), so every lesson works the same.
// lift: metres the body sits higher. stretch: extra height of the sides. wheel: size of the wheels next to the normal one.
// xr, xb: where the roof ends at the back, and where the back window starts. roof, top: lines [x, y] of the roof and of the sides' upper edge
const DOOR = [[0.77, 0.968], [1.4, 0.972], [2.02, 0.978], [1.87, 1.083], [1.62, 1.243], [1.385, 1.392], [1.2, 1.425], [1.0, 1.44], [0.79, 1.443]];
const FRONT = [[2.1, 0.955], [2.3, 0.95], [2.6, 0.908], [2.9, 0.85], [3.1, 0.795], [3.25, 0.735], [3.3, 0.705]];
export const MODELS = {
  hatch: {
    colour: 0xdfe3e5, lift: 0, stretch: 0, wheel: 1, xr: -0.42, xb: -0.63,
    roof: [[-0.42, 1.425], [-0.2, 1.462], [0.15, 1.485], [0.6, 1.497], [1.0, 1.492], [1.25, 1.475], [1.45, 1.445]], top: [[-0.75, 0.9], [-0.6, 0.93], [0, 0.937], [1, 0.943], ...FRONT],
    windows: [DOOR, [[-0.27, 1.02], [-0.16, 0.966], [0.3, 0.966], [0.68, 0.967], [0.7, 1.443], [0.4, 1.437], [0.05, 1.415], [-0.16, 1.36]]],
    // Inside: a simple grey town car with round vents and cloth seats
    inside: { dash: 'round', top: 0x2b3035, low: 0x474e55, strip: 0x8f979d, shiny: 0.35, seat: 0x454f59, pipe: 0x69747e, lining: 0xb9b6ae, pillar: 0xaeaba2, stitch: 0x7d8790, rim: 0x1a1d20, hub: 0x24292d, spoke: 0x3a4147, metal: 0xaab1b6, back: 0,
      dial: { back: '#0c0e10', ring: '#59636b', face: '#121518', ink: '#f2f4f5', soft: '#aeb6bc', accent: '#ff5a36' } }
  },
  saloon: {
    colour: 0x23406b, lift: 0, stretch: 0, wheel: 1, xr: 0.08, xb: -0.34,
    roof: [[0.08, 1.418], [0.25, 1.452], [0.6, 1.482], [0.9, 1.487], [1.1, 1.481], [1.25, 1.47], [1.45, 1.445]], top: [[-0.75, 0.945], [-0.6, 0.965], [-0.34, 0.966], [0.1, 0.95], [1, 0.943], ...FRONT],
    windows: [DOOR, [[-0.03, 0.985], [0.1, 0.966], [0.4, 0.966], [0.68, 0.967], [0.7, 1.436], [0.5, 1.424], [0.33, 1.4], [0.12, 1.2]]],
    // Inside: a wide wooden strip, light leather seats and a screen that stands on the dashboard
    inside: { dash: 'wide', top: 0x2a2320, low: 0xa8906f, strip: 0x6b3f20, shiny: 0.8, seat: 0xb49c7b, pipe: 0x8d7657, lining: 0xcfc6b6, pillar: 0xc2b6a2, stitch: 0xe5d8c0, rim: 0x2a211c, hub: 0x3a2e27, spoke: 0x8f7a5e, metal: 0xd3d6d6, back: 0.2,
      dial: { back: '#0e0b09', ring: '#c9ccca', face: '#17130f', ink: '#fbf0dc', soft: '#c9b48f', accent: '#ff8a2a' } }
  },
  suv: {
    colour: 0x8c2f25, lift: 0.045, stretch: 0.07, wheel: 1.12, xr: -0.58, xb: -0.68,
    roof: [[-0.58, 1.462], [-0.3, 1.488], [0.15, 1.5], [0.6, 1.503], [1.0, 1.494], [1.25, 1.475], [1.45, 1.445]], top: [[-0.75, 0.915], [-0.6, 0.935], [0, 0.94], [1, 0.943], ...FRONT],
    windows: [DOOR, [[-0.08, 0.966], [0.3, 0.966], [0.68, 0.967], [0.7, 1.443], [0.4, 1.441], [-0.08, 1.43]], [[-0.52, 1.0], [-0.17, 0.968], [-0.17, 1.425], [-0.47, 1.4]]],
    // Inside: a high seat, a tall upright dashboard, a big screen and strong grab handles
    inside: { dash: 'tall', top: 0x17191b, low: 0x2a2d30, strip: 0x9ba2a6, shiny: 0.7, seat: 0x26292c, pipe: 0x7a4a2c, lining: 0x8f9090, pillar: 0x4b4e50, stitch: 0xc8743a, rim: 0x141618, hub: 0x1c1f22, spoke: 0x9ba2a6, metal: 0xc4cacd, back: 0,
      dial: { back: '#05090f', ring: '#2f7fb8', face: '#08121c', ink: '#e9f6ff', soft: '#7fb6d8', accent: '#ff4b3a' } }
  }
};
export const CARS = Object.keys(MODELS);
