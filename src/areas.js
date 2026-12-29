// The real parts of Kigali a learner can drive in, in the order of the home screen. Each one is a file made by tools/build-area.
// go: where the route goes at the second junction. 'left' and 'ahead' are roundabouts, 'right' is a normal junction where the learner gives way and turns right: the map has no roundabout there.
// hill: the teacher warns about the slope
export const AREAS = {
  kcc: { go: 'left', hill: true },
  downtown: { go: 'ahead' },
  nyamirambo: { go: 'right' },
  kimironko: { go: 'right' },
  remera: { go: 'ahead' },
  nyabugogo: { go: 'right' },
  busanza: { go: 'right' }
};
// The teacher's sentence for a step, and the examiner's order, in the area the learner chose
export function sentence(w, id, area) { const { go, hill } = AREAS[area] || AREAS.kcc; return (go === 'right' && w.phTurn[id]) || (hill && w.phHill[id]) || w.ph[id]; }
export const order = (w, id, area) => id === 'road' ? w.offRoad[(AREAS[area] || AREAS.kcc).go] : w.offS[id];
