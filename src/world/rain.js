// Rain: streaks around the camera, and drops on the learner's windscreen that the wipers clear away.
import * as T from 'three';

const BOX = [26, 13, 26], FALL = 9; // metres around the camera, metres a second
export const WET = { value: 0 }; // 1 in the rain. The asphalt reads it directly
export function makeRain() {
  let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, MAX = 2400, at = new Float32Array(MAX * 6), end = new Float32Array(MAX * 2);
  for (let i = 0; i < MAX; i++) { const p = [rnd() * BOX[0], rnd() * BOX[1], rnd() * BOX[2]]; at.set([...p, ...p], i * 6); end[i * 2 + 1] = 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('end', new T.BufferAttribute(end, 1));
  const u = { t: { value: 0 }, eye: { value: new T.Vector3() }, go: { value: new T.Vector3() }, tone: { value: new T.Color(0xdfe8ee) }, near: { value: 2.4 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `uniform float t; uniform vec3 eye; uniform vec3 go; uniform float near; attribute float end; varying float a;
      void main() { vec3 box = vec3(${BOX.map(v => v.toFixed(1)).join()}); vec3 fall = vec3(-0.9, -${FALL.toFixed(1)}, 0.5);
        vec3 p = mod(position + fall * t - eye, box) - box * 0.5; float d = length(p.xz); a = smoothstep(near, near + 0.6, d) * (1.0 - smoothstep(9.0, 13.0, d)) * (1.0 - 0.7 * end);
        p -= (fall - go) * 0.055 * end; gl_Position = projectionMatrix * viewMatrix * vec4(p + eye, 1.0); }`,
    fragmentShader: 'uniform vec3 tone; varying float a; void main() { gl_FragColor = vec4(tone, a * 0.6); }' });
  const rain = new T.LineSegments(g, m); rain.frustumCulled = false; rain.visible = false; rain.layers.set(1); rain.renderOrder = 6;
  return {
    rain, wet: false,
    amount(q) { g.setDrawRange(0, 2 * (q.shadow ? (q.all ? 2400 : 1400) : 900)); },
    // go: how the car moves, so the streaks lean towards a driving car. Inside the car no rain falls close to the eye
    follow(eye, time, car, inside) { u.eye.value.copy(eye); u.t.value = time % 1300; u.go.value.set(Math.cos(car.th) * car.v, 0, -Math.sin(car.th) * car.v); u.near.value = inside ? 2.4 : 0.4; },
    dark(on) { u.tone.value.set(on ? 0x6f7f96 : 0xdfe8ee); }
  };
}
// Drops on the glass, painted once
export function dropsPicture(pic) {
  return pic(512, 256, (c, W, H) => { let s = 29; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) { const x = rnd() * W, y = rnd() * H, r = 1 + 4.5 * rnd() ** 3, long = r * (1 + rnd() * 0.9), g = c.createLinearGradient(x, y - long, x, y + long); g.addColorStop(0, 'rgba(40,52,62,.55)'); g.addColorStop(0.55, 'rgba(190,205,214,.3)'); g.addColorStop(1, 'rgba(250,253,255,.85)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, long, 0, 0, 7); c.fill(); } });
}
