// Every size of the practice yard, in metres, in one place. ALL OF THEM ARE PRACTICE VALUES, not measured at a real site: see docs/TEST-RULES.md.
// When a real yard is measured, change the numbers here. The poles, the painted lines, the ramp and the checks follow.
// Then run npm test: with a clearly bigger or smaller bay, the points where the teacher turns the wheel (phases in stages.js) may need new numbers too, and the tests say so.
// x is east, y is north
export const YARD = {
  bay: { x0: 0, x1: 7.2, y0: -19.2, y1: -16.5 }, // parking beside the road: 7.2 long, 2.7 deep
  laneY: -14.9, // where the car drives past that bay
  tbay: { x0: 8, x1: 11, y0: 7.5, y1: 13.2 }, // T-cross: 3 wide, 5.7 deep
  tLaneY: 3.6, // where the car drives past the T
  reverse: { x0: -31, x1: -6, y: -4.5, w: 1.45, every: 3 }, // lane between cones: 25 long. w is half its width, every is the distance between cones
  hill: { y0: 16, y1: 21, a: -14, b: 4, c: 10, d: 26, h: 2.2 } // ramp: up from a to b, flat to c, down to d, h high
};
