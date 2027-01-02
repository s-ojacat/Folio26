// V12 · Pabo, the cat, about on the hills. He's his own photographs (assets/pabo), shown one at a time like stop-motion, on a card that stands in the grass (field.js):
// the hills are really in front of him when he goes behind them, so they hide him along their own edge, blades and all.
// Left alone he wanders, sniffs at the flowers, sits, slips behind a hill and peeks out. When the pointer's about (a hand, see hand.js) he comes after it, and when it's close he pounces on it, once. If it stays on him after that, he lets it pet him.
// Distances are in metres; L is how long he is. x: across, d: how far off.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, R = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)), any = (list) => list[Math.floor(R(list.length))];
// each picture: its size, the point in it that stands on the ground (or, in the air, the middle of him), how big it is next to the walking ones, and how much he leans with the slope
const POSE = {
  ...Object.fromEntries([281, 279, 280, 283, 281, 282].map((y, i) => [`walk-0${i + 1}`, [512, 341, 250, y, 1, 1]])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`downhill-0${i + 1}`, [512, 512, 256, 482, .62, 0]])),
  sit: [512, 341, 225, 303, 1, .25], sniff: [512, 341, 250, 286, 1, 1], look: [512, 341, 262, 304, 1, .7], crouch: [512, 226, 255, 216, .95, 1], peek: [240, 220, 122, 219, .60, 0],
  launch: [512, 387, 270, 200, .95, 0], reach: [512, 581, 255, 330, .72, 0], land: [512, 466, 270, 230, .92, 0],
}, LONG = 455;      // he's this many pixels long, walking
const PX = 1 / LONG, LOW = { launch: 182 * .95 * PX, reach: 245 * .72 * PX, land: 231 * .92 * PX }, PAWS = [230 * .72 * PX, 300 * .72 * PX], CROUCHED = .24;      // LOW: how far his lowest paw is under his middle. PAWS: his front paws, from his middle, as he reaches
const STROLL = { v: .38, step: .062 }, DOWN = { v: .55, step: .101 }, HURRY = { v: .70, step: .101 }, TROT = { v: .58, step: .068 }, CHASE = { v: .72, step: .076 };      // v: lengths a second. step: how far one picture takes him, so his paws keep to the ground
const COLS = 57, ROWS = 23, SIDE = .90, NEAR = 7.0, FAR = 1.048;

export function pabo({ reduce }) {
  const group = new THREE.Group(), pics = {}; group.visible = false;
  // both cards keep their place on the screen but count as a little nearer, so only the tips of the grass right at his paws come over them
  const card = `uniform vec4 box; uniform vec3 at; uniform vec2 lean; uniform float flip, pull; varying vec2 u;
    void main(){ u = uv; vec2 p = (uv-box.xy)*box.zw; p.x *= flip; p = vec2(p.x*lean.x-p.y*lean.y, p.x*lean.y+p.y*lean.x); vec3 w = at+vec3(p, 0.);
      vec4 c = projectionMatrix*viewMatrix*vec4(w, 1.), n = projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*pull, 1.); gl_Position = vec4(c.xy, n.z/n.w*c.w, c.w); }`;
  const make = (pull, order, more, fragmentShader) => { const U = { box: { value: new THREE.Vector4() }, at: { value: new THREE.Vector3() }, lean: { value: new THREE.Vector2(1, 0) }, flip: { value: 1 }, pull: { value: pull }, ...more }; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: U, vertexShader: card, fragmentShader, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = order; m.frustumCulled = false; group.add(m); return U; };
  const shade = make(.12, 4, { dark: { value: .5 } }, 'precision highp float; varying vec2 u; uniform float dark; void main(){ vec2 p = u*2.-1.; float r = dot(p,p); float a = dark*(exp(-r*3.2)-.0408)*step(r,1.); gl_FragColor = vec4(vec3(.015,.05,.02)*a, a); }');
  // his pictures were taken in flat light. Here he gets the sun the hills and the armchair have: low, golden, from the left and a little behind. From each point we look towards it through him: the less of him in the way, the sunnier it is.
  // It's worked out on the screen, not on the picture, so it stays on the left whichever way he's turned. In a hill's shadow (sun: 0) he's evenly dim
  const self = make(.17, 5, { pic: { value: null }, sun: { value: 1 }, haze: { value: 0 }, len: { value: 1 } }, `precision highp float; varying vec2 u; uniform sampler2D pic; uniform float sun, haze, len, flip; uniform vec4 box; uniform vec2 lean;
    float way(vec2 to, float far){ to = vec2(to.x*lean.x+to.y*lean.y, to.y*lean.x-to.x*lean.y); to.x *= flip; to *= len/box.zw; float a = 0., w = 0.; for (int i = 1; i <= 9; i++) { float k = float(i)/9., q = 1.-k*.6; vec2 p = u+to*far*k; a += q*textureLod(pic, clamp(p, .002, .998), 2.+k*2.).a*step(0., p.x)*step(p.x, 1.)*step(p.y, 1.); w += q; } return a/w; }
    void main(){ vec4 c = texture2D(pic, u); if (c.a < .01) discard;
      float body = 1.-way(vec2(-.80,.60), .36), rim = 1.-way(vec2(-.88,.47), .075), fur = dot(c.rgb, vec3(.33))/max(c.a, .01)-dot(textureLod(pic, u, 3.5).rgb, vec3(.33))/max(textureLod(pic, u, 3.5).a, .05);
      float lit = smoothstep(.04, .92, body+fur*.9); vec3 warm = mix(vec3(.67,.585,.525), vec3(1.11,1.035,.90), lit); rim = pow(clamp(rim, 0., 1.), 1.6);
      vec3 k = c.rgb*mix(vec3(.66,.69,.70), warm, sun)+vec3(.27,.20,.10)*rim*sun*c.a; k = min(k, vec3(c.a)); gl_FragColor = vec4(mix(k, vec3(.60,.76,.80)*c.a, haze), c.a); }`);
  // all his pictures, decoded, before he's anywhere to be seen
  let ready = false; const load = Promise.all(Object.keys(POSE).map(async (name) => { const i = new Image(); i.src = new URL(`./assets/pabo/${name}.webp`, import.meta.url).href; await i.decode(); pics[name] = Object.assign(new THREE.Texture(i), { premultiplyAlpha: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4, needsUpdate: true }); })).then(() => { ready = true; begin(); });

  let land = null, L = .9, cells = [], x = 0, d = 12, y = 0, lift = 0, tilt = 0, face = 1, pose = 'look', shown = false, pace = 0, step = 0, front = false, script = null, dt = 0;
  let lure = null, stirred = 0, still = 0, rush = 0, seen = null, armed = true, caught = null, rest = 0, bored = 0, calm = null, poked = false, busy = false, last = '', met = false, petting = false, loved = 0, grabs = 0;

  /* ── the land: a grid of places, and what each is good for ── */
  const wide = (D) => land.wide(D), rowD = (j) => NEAR * FAR ** j;
  // how much of him, from the paws up, a nearer hill covers
  const cover = (X, D) => { const Y = land.y(X, D); let h = 0; for (let s = 3.2; s < D - .3; s += .12) h = Math.max(h, land.eye + (land.y(X * s / D, s) - land.eye) * D / s - Y); return h; };
  const cell = (i, j) => cells[j * COLS + i], near = (X, D) => cell(clamp(Math.round((X / wide(D) / SIDE * .5 + .5) * (COLS - 1)), 0, COLS - 1), clamp(Math.round(Math.log(D / NEAR) / Math.log(FAR)), 0, ROWS - 1));
  function chart() {
    cells = []; const { half, foot, far } = land.chair;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const D = rowD(j), X = (i / (COLS - 1) * 2 - 1) * SIDE * wide(D), Y = land.y(X, D), beside = Math.abs(X / D) > half / far + .42 * L / D, under = (Y + .66 * L - land.eye) / D < (foot + .06 - land.eye) / far;
      const low = land.down(Y, D) < -.90, veil = !beside && !under;      // veil: the armchair's in front of him there. It's a picture laid over the hills, so he may only be behind it, not in front
      cells.push({ i, j, x: X, d: D, h: cover(X, D) / L, veil, ok: !low && !(veil && D < far + .35) });
    }
  }
  const open = (c) => c.ok && c.h < .04 && !c.veil, hid = (c) => c.ok && c.h > .56;
  function pick(test, score = () => R()) { let best = null, top = -1e9; for (const c of cells) if (test(c)) { const s = score(c); if (s > top) { top = s; best = c; } } return best; }
  // can he go there in one line? (there's no picture of him from behind: up a hill he goes at a slant, unless he's out of sight)
  function straight(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.d - a.d) / .22) + 1, up = b.d - a.d > Math.abs(b.x - a.x) * .95;
    for (let k = 0; k <= n; k++) { const c = near(mix(a.x, b.x, k / n), mix(a.d, b.d, k / n)); if (!c.ok || (up && c.h < .5)) return false; } return true;
  }
  function route(to) {
    const from = near(x, d), goal = near(to.x, to.d); if (straight({ x, d }, to)) return [to]; if (!goal.ok) return null;
    const cost = new Float32Array(cells.length).fill(1e9), prev = new Int32Array(cells.length).fill(-1), done = new Uint8Array(cells.length), a = from.j * COLS + from.i, z = goal.j * COLS + goal.i, heap = [[0, a]]; cost[a] = 0;
    const push = (e) => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; }, pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return t; };
    while (heap.length) {
      const at = pop()[1]; if (at === z) break; if (done[at]) continue; done[at] = 1; const c = cells[at], w = 2 * SIDE * wide(c.d) / (COLS - 1), slant = Math.ceil(c.d * (FAR - 1) * 1.12 / w);
      const try_ = (i, j) => { if (i < 0 || j < 0 || i >= COLS || j >= ROWS) return; const n = j * COLS + i, b = cells[n]; if (done[n] || !b.ok) return; if (Math.abs(i - c.i) > 1 && !straight(c, b)) return; const g = cost[at] + Math.hypot(b.x - c.x, b.d - c.d) * (b.veil ? 1.8 : 1); if (g < cost[n]) { cost[n] = g; prev[n] = at; push([g + Math.hypot(goal.x - b.x, goal.d - b.d), n]); } };
      for (const s of [-1, 1]) { try_(c.i + s, c.j); try_(c.i + s * slant, c.j + 1); try_(c.i + s * (slant + 3), c.j + 1); try_(c.i + s, c.j - 1); try_(c.i + s * 3, c.j - 1); } try_(c.i, c.j - 1); if (c.h > .5) try_(c.i, c.j + 1);
    }
    if (prev[z] < 0 && z !== a) return null;
    const way = []; for (let n = z; n !== a && n >= 0; n = prev[n]) way.unshift(cells[n]); if (straight(way.at(-2) || { x, d }, to)) way[Math.max(0, way.length - 1)] = to;
    const out = []; let p = { x, d }; for (let i = 0; i < way.length;) { let j = way.length - 1; while (j > i && !straight(p, way[j])) j--; out.push(p = way[j]); i = j + 1; } return out;
  }

  /* ── what he does, each a little script that's carried on every frame ── */
  const set = (name) => { pose = name; shown = true; }, turn = (to) => { if (Math.abs(to) > .12 * L) face = Math.sign(to); };
  function* hold(s, name) { if (name) set(name); pace = 0; for (let t = 0; t < s; t += dt) yield; }
  // one step along the way. The picture changes when he's gone as far as it carries him
  function move(way, gait, brake) {
    const to = way[0], X = to.x - x, D = to.d - d, far = Math.hypot(X, D); let left = far; for (let i = 1; i < way.length; i++) left += Math.hypot(way[i].x - way[i - 1].x, way[i].d - way[i - 1].d);
    const steep = -D / (Math.abs(X) + 1e-6); front = steep > (front ? .85 : 1.35); if (!front && Math.abs(X) > .02) face = Math.sign(X);
    const g = front && gait === STROLL ? DOWN : gait, top = g.v * L * (brake ? clamp(left / (g.v * L * .45), .35, 1) : 1); pace += clamp(top - pace, -dt * 1.8 * L, dt * .9 * L);
    const go = Math.min(far, pace * dt); if (far > 1e-4) { x += X / far * go; d += D / far * go; } step = (step + go / L / g.step) % 6; set(`${front ? 'downhill' : 'walk'}-0${Math.floor(step) + 1}`); if (far - go < .015) way.shift(); return !way.length;
  }
  function* go(to, gait = STROLL, spell = Infinity) { const way = to && route(to); if (!way) return false; let t = 0, stop = R(3.5, 7); while (way.length) { move(way, gait, true); yield; t += dt; if (t > spell) break; if (gait === STROLL && t > stop && open(near(x, d))) { yield* hold(R(.9, 1.7), any(['look', 'look', 'sniff'])); stop = t + R(3.5, 7); } } pace = 0; return true; }
  const A = {
    // along the hill he's on
    *ridge() { yield* go(pick((c) => open(c) && Math.abs(c.d - d) < 1.3 && Math.abs(c.x - x) > 1.5 * L && Math.abs(c.x - x) < 3.6 * L)); yield* hold(R(1, 2), 'look'); },
    *inspect() { yield* hold(R(1, 2), any(['look', 'sniff'])); },
    // to some flowers, nose first
    *flowers() {
      const f = land.flowers.map(([a, b]) => ({ x: a, d: b })).filter((f) => f.d > NEAR + .3 && Math.hypot(f.x - x, f.d - d) < 4.5 && Math.hypot(f.x - x, f.d - d) > L); if (!f.length) return; const at = any(f), s = Math.sign(at.x - x) || 1, to = { x: at.x - s * .40 * L, d: at.d + .06 };
      if (Math.abs(to.x) < SIDE * wide(to.d) && open(near(to.x, to.d)) && (yield* go(to))) { face = s; yield* hold(R(1.2, 2), 'sniff'); if (R() < .4) { yield* hold(R(.5, .9), 'look'); yield* hold(R(1, 1.5), 'sniff'); } }
    },
    *rest() { yield* hold(R(.4, .8), 'look'); yield* hold(R() < .2 ? R(5, 8) : R(2.4, 5), 'sit'); },
    // over a crest, down to us
    *comedown() { const to = pick((c) => open(c) && c.d < 8.8 && d - c.d > 2 && Math.abs(c.x - x) < (d - c.d) * .5); if (!to) return; yield* go(to); yield* hold(R(.6, 1.4), 'look'); },
    *cross() { yield* go(pick((c) => open(c) && c.d < 9 && Math.abs(c.x - x) > 2 * L && Math.abs(c.x - x) < 5 * L && Math.abs(c.d - d) < 1.5)); },
    *wander() { yield* go(pick((c) => open(c) && c.d - d > 2, (c) => R(3) - Math.hypot(c.x - x, c.d - d) * .25)); },
    // behind a hill, and out of sight. Then, perhaps, his ears, his eyes, and down again
    *hide() { const to = pick((c) => hid(c) && c.h < 1.5 && Math.hypot(c.x - x, c.d - d) < 9, (c) => R(4) - Math.hypot(c.x - x, c.d - d) * .7); if (!to || !(yield* go(to))) return; shown = false; yield* hold(R(1, 2.4)); if (R() < .85) yield* A.peek(); shown = false; yield* hold(R(.4, 1.4)); },
    // (the grass on the crest covers the bottom of the picture. Further off it's thinner, so he comes up less)
    *peek(quick) {
      let edge = 1e9; for (let k = -4; k <= 4; k++) { const X = x + k / 4 * .16 * L; edge = Math.min(edge, land.y(X, d) + cover(X, d)); } const g = land.y(x, d), up = (n) => { lift = edge - g - (n + 38 * clamp((d - 11.5) / 3)) * .6 * PX * L; };
      for (const [n, s] of [[130, .18], [72, quick ? .3 : R(.5, .9)], [40, .18], [14, .18], [-12, quick ? .6 : R(1.3, 2.2)], [24, .17], [74, .17], [130, .17]]) { up(n); yield* hold(s, 'peek'); } lift = 0; shown = false;
    },
  };
  function* roam() {
    if (last === '') { last = 'start'; yield* hold(.7, 'look'); for (const s of ['cross', 'flowers', 'rest', 'ridge', 'wander', 'hide', 'comedown']) { yield* A[last = s](); if (R() < .25) yield* A.inspect(); } }
    for (;;) {
      const c = near(x, d), list = !open(c) && !hid(c) ? ['ridge', 'comedown'] : hid(c) ? ['comedown', 'comedown', 'wanderOut', 'ridge'] : d < 9.2 ? ['cross', 'flowers', 'flowers', 'rest', 'rest', 'wander', 'wander', 'hide'] : ['ridge', 'ridge', 'hide', 'hide', 'comedown', 'flowers', 'rest'];
      const next = any(list.filter((s) => s !== last)); yield* A[last = next](); yield* hold(R(.15, .6));      // (whatever happens, a frame goes by)
    }
  }
  // out from behind the hill, onto the nearest open grass
  A.wanderOut = function* () { yield* go(pick((c) => open(c) && Math.hypot(c.x - x, c.d - d) > 1.6 * L, (c) => R(1.5) - Math.hypot(c.x - x, c.d - d))); };

  // when he jumps, and when he doesn't. Never at what's below the top of his head: that he walks to, sniffs at, sits by. Above it he does, if it's more or less over him:
  // within reach (up to HIGH), as soon as he's there; further up, even far up in the sky, he looks at it for a moment first and then has a go anyway, as high as he can
  const OVER = .72, HIGH = 1.5;
  // where the pointer is, at his distance: [across, up]
  const spot = (D = d) => [land.cam.x + lure.x * D, land.cam.y + lure.y * D];
  // the grass to go to for it: under it, with it just over his head if that can be
  function stand() {
    const side = Math.sign(spot()[0] - x) || face; let best = null, top = 1e9;
    for (let j = 0; j < ROWS; j++) { const D = rowD(j), [X, Y] = spot(D), E = wide(D) * SIDE; for (const s of [side, -side]) { const at = clamp(X - s * .48 * L, -E, E), c = near(at, D); if (!open(c)) continue; const up = (Y - land.y(at, D)) / L, bad = Math.min(3, Math.max(0, up - 1.3)) * 2 + Math.max(0, OVER - up) * 5 + Math.abs(D - d) * .22 + (s !== side) * .5 + Math.abs(D - 8.5) * .06; if (bad < top) { top = bad; best = { x: at, d: D }; } } }
    return best;
  }
  // the armchair's in front of anything he does under it, so he doesn't jump up into it
  const roof = (s, up) => { const { half, foot, far } = land.chair, X = x + s * .5 * L; up = Math.min(up, 1.3); return d < far + .4 && Math.abs(X / d) < half / far + .75 * L / d && (land.y(x, d) + (Math.max(up, 1) + .12) * L - land.eye) / d > (foot + .1 - land.eye) / far; };
  const reach = () => { const [X, Y] = spot(); return { dx: (X - x) / L, dy: (Y - land.y(x, d)) / L }; }, able = ({ dx, dy }) => Math.abs(dx) < .85 && dy > OVER;
  function* pounce() {
    busy = true; pace = 0; let [X, Y] = spot(); turn(X - x); yield* hold(R(.5, .75), 'crouch');
    if (!lure || !able(reach())) { busy = false; return false; }      // it's gone, or it's come down: he lets it be
    // everything's settled as he leaves the ground: where he reaches to, and where he comes down
    if (lure) { const [a, b] = spot(); if (Math.hypot(a - X, b - Y) < .6 * L) [X, Y] = [a, b]; } const x0 = x, g0 = land.y(x0, d), xa = x0 + face * clamp((X - x0) * face - PAWS[0] * L, .10 * L, .60 * L), ya = g0 + clamp(Y - g0 - PAWS[1] * L, LOW.reach * L, 1.05 * L);
    let x1 = xa; for (const k of [.62, .45, .3, .15]) { const c = near(xa + face * k * L, d); if (open(c) && Math.abs(xa + face * k * L) < wide(d) * SIDE) { x1 = xa + face * k * L; break; } } const g1 = land.y(x1, d);
    const T = [R(.24, .28), R(.24, .28), R(.32, .38)], peak = T[0] + T[1] * .5, all = T[0] + T[1] + T[2];
    for (let t = 0; t < all; t += dt) {
      const name = t < T[0] ? 'launch' : t < T[0] + T[1] ? 'reach' : 'land', up = t < peak, k = up ? t / peak : (t - peak) / (all - peak); set(name); x = up ? mix(x0, xa, k) : mix(xa, x1, k);
      const mid = up ? mix(g0 + CROUCHED * L, ya, 1 - (1 - k) ** 2) : mix(ya, g1 + LOW.land * L, k * k), g = land.y(x, d); lift = Math.max(mid - g, LOW[name] * L); yield;
    }
    x = x1; lift = 0; armed = false; met = true; if (lure && away() < 1.3) grabs++; caught = lure && [lure.x, lure.y]; rest = R(2.2, 4); busy = false; yield* hold(R(.35, .5), 'crouch'); yield* hold(R(.9, 1.6), 'look'); return true;
  }
  // the hand, from the middle of him, in lengths of him. And is it on him?
  const away = () => { const { dx, dy } = reach(); return Math.hypot(dx, dy - .3); }, touched = (k = 1) => { const { dx, dy } = reach(); return Math.hypot(dx / (.54 * k), (dy - .3) / (.44 * k)) < 1; };
  // it's close, and no higher than he is: a low leap along the grass, and his front paws come down on it. (Above his head, it's pounce)
  function* leap() {
    busy = true; pace = 0; turn(spot()[0] - x); yield* hold(R(.26, .38), 'crouch'); if (!lure || away() > 1.9) { busy = false; return; } turn(spot()[0] - x);
    // where the hand is on the ground: further down the screen is nearer to us
    let D1 = d, top = 1e9; for (let j = 0; j < ROWS; j++) { const D = rowD(j); if (D < d - 1.5 || D > d + .6) continue; const [X, Y] = spot(D), up = (Y - land.y(X, D)) / L, bad = Math.max(0, -up, up - .5) * 2 + Math.abs(D - d) * .3; if (open(near(X, D)) && bad < top) { top = bad; D1 = D; } }
    const x0 = x, d0 = d, g0 = land.y(x, d), far = clamp((spot(D1)[0] - x) * face - .34 * L, .12 * L, 1.1 * L); let x1 = x, d1 = d;
    for (const k of [1, .7, .4, .2]) { const a = x0 + face * far * k, b = mix(d0, D1, k); if (open(near(a, b)) && Math.abs(a) < wide(b) * SIDE) { x1 = a; d1 = b; break; } }
    const g1 = land.y(x1, d1), T = [R(.19, .22), R(.23, .27)], all = T[0] + T[1], peak = Math.max(g0, g1) + (LOW.launch + .10 + .12 * far / L) * L;
    for (let t = 0; t < all; t += dt) {
      const up = t < T[0], k = up ? t / T[0] : (t - T[0]) / T[1], e = t / all; set(up ? 'launch' : 'land'); x = mix(x0, x1, e); d = mix(d0, d1, e);
      lift = Math.max((up ? mix(g0 + CROUCHED * L, peak, 1 - (1 - k) ** 2) : mix(peak, g1 + LOW.land * L, k * k)) - land.y(x, d), LOW[pose] * L); yield;
    }
    x = x1; d = d1; lift = 0; armed = false; met = true; caught = lure && [lure.x, lure.y]; rest = R(.8, 1.4); if (lure && away() < 1.3) grabs++; yield* hold(R(.3, .42), 'crouch'); busy = false;
  }
  // it's on him, and he's had his go at it: he keeps still for it, and sits down once he's sure he likes it
  function* pet() {
    pace = 0; petting = true; loved = 0; for (let out = 0; lure && out < .3;) { out = touched(1.3) ? 0 : out + dt; loved = clamp(loved + dt, 0, 3); if (loved > .45) set('sit'); else if (pose !== 'sit') set('look'); yield; }
    petting = false; loved = 0; yield* hold(R(.5, .9), 'look');
  }
  // what he's doing stops for that, and then he's after the hand again, or back to his own things
  const then = (what) => { lift = 0; petting = false; api.hunting = true; script = (function* () { yield* what; if (lure && !bored) yield* hunt(); api.hunting = false; script = roam(); })(); };
  function* hunt() {
    if (hid(near(x, d))) { lift = 0; if (near(x, d).h < 1.5) yield* A.peek(true); shown = false; yield* hold(R(.2, .4)); }      // he was hiding: he looks first, then comes out the way he'd walk
    else { yield* hold(R(.6, 1), 'look'); if (lure) turn(spot()[0] - x); yield* hold(R(.4, .7), 'look'); }
    let way = null, aim = null, think = 0, settled = 0, startle = 2, t = 0; const enough = R(20, 34), dull = R(4.5, 8);
    while (lure) {
      t += dt; think -= dt; startle -= dt; const c = near(x, d), at = reach(), out = open(c);
      if (out && armed && rest <= 0 && able(at) && (at.dy < HIGH || settled > .9) && !roof(Math.sign(at.dx), at.dy)) { yield* pounce(); way = null; settled = 0; continue; }
      if (still > dull && settled > 2.5 || t > enough) { bored = R(2, 4); calm = [lure.x, lure.y]; yield* hold(R(.5, 1), 'look'); return; }      // that's enough of that
      if (rush > 4.5 && startle < 0 && way && R() < .5) { startle = R(3, 6); yield* hold(R(.25, .4), 'look'); if (lure) turn(spot()[0] - x); continue; }
      if (think <= 0) { think = .45; const to = stand(); if (to && (!aim || !way || Math.hypot(to.x - aim.x, to.d - aim.d) > .35 * L)) { const far = Math.hypot(to.x - x, to.d - d); aim = to; way = far > (way ? .1 : .45) * L ? route(to) : null; } }
      if (way?.length) { settled = 0; const far = Math.abs(at.dx); if (move(way, front ? HURRY : far > 2.5 ? TROT : CHASE, true)) way = null; yield; continue; }
      // there's nothing to do but watch it
      pace = 0; settled += dt; turn(spot()[0] - x); set(!out || settled < .6 ? 'look' : settled < 1.6 && at.dy > OVER ? 'crouch' : 'sit'); yield;
    }
    yield* hold(R(.5, 1), 'look');
  }

  function begin() {
    if (!ready || !land || group.visible) return; group.visible = true;
    if (reduce) { const c = pick((c) => open(c) && c.d < 9, (c) => -Math.abs(Math.abs(c.x / wide(c.d)) - .45) - Math.abs(c.d - 8.2)); if (c) ({ x, d } = c); set('sit'); face = x > 0 ? -1 : 1; return; }
    // he's out on the near grass from the start, off to one side and facing in, so he comes into view with the hills
    const c = pick((c) => open(c) && c.d < 9, (c) => R(.12) - Math.abs(Math.abs(c.x / wide(c.d)) - .5) - Math.abs(c.d - 8.2) * .3) || pick(open); ({ x, d } = c); face = x > 0 ? -1 : 1; set('look'); script = roam();
  }
  const api = {
    mesh: group, load, pics,
    // the land: { y(x, d), wide(d), eye, down(y, d), sun(x, d), flowers, chair, cam }. Again when the screen changes shape: he stays where he was on it
    place(l) {
      const u = land ? x / was(d) : 0; land = l; L = .9 * (l.wide(1) / .524) ** .43; const w1 = l.wide(1); was = (D) => w1 * D; chart();
      if (group.visible) { x = u * wide(d); const c = near(x, d); if (!c.ok || reduce) { const o = pick((k) => open(k), (k) => -Math.hypot(k.x - x, k.d - d)); if (o) ({ x, d } = o); } lift = 0; busy = petting = false; api.hunting = false; if (!reduce) script = roam(); } else begin();
    },
    // the pointer: { x, y } per metre off, from the eye. Or null when it's gone
    lure(p, moved) { if (reduce) return; if (!p) { lure = null; seen = null; return; } lure = p; if (moved) stirred = 1; },
    poke() { poked = !reduce && !busy && !petting; },
    // how hard the hand's on his head, 0 to 1: he dips under each pat
    press: 0,
    // is he being petted (and liking it)? How often has he caught the hand?
    get petted() { return petting && loved > .3; }, get grabs() { return grabs; },
    state: () => ({ x, d, L, pose, lift, face, shown, armed, rest, bored, busy, last, front, h: near(x, d).h, veil: near(x, d).veil, hunting: api.hunting, tilt, cells }), hunting: false,
    // where he is, for the button over him; nothing when a hill's got most of him
    at() { if (!group.visible || !shown || pose === 'peek' || cover(x, d) > .3 * L) return null; const g = land.y(x, d) + (busy ? Math.max(0, lift - .3 * L) : 0), tall = { sit: .62, look: .62, crouch: .45 }[pose] || (front ? .62 : .46); return { x, d, y: g + tall * .5 * L, r: .46 * L, tx: x + face * (pose === 'sit' ? .22 : front ? 0 : .36) * L, top: g + tall * L }; },
    render(time) {
      if (!group.visible) return; dt = Math.min(time, .05);
      if (!reduce) {
        // what the pointer's been up to: how fast, how long it's been still, and whether that's worth getting up for
        rest = Math.max(0, rest - dt); bored = Math.max(0, bored - dt); still += dt; rush *= Math.exp(-dt * 6);
        if (lure) { const far = (p) => Math.hypot(lure.x - p[0], lure.y - p[1]) * d / L; if (!seen) { seen = [lure.x, lure.y]; still = 0; armed = true; if (!stirred) calm = seen; } const by = far(seen); if (by > .06) { still = 0; rush = Math.max(rush, by / Math.max(dt, .008) * .25); seen = [lure.x, lure.y]; } if (!armed && caught && far(caught) > .5) armed = true; if (calm && far(calm) > 1 && !bored) calm = null; } stirred = 0;
        if (lure && met && away() > 1.7) met = false;
        if (!busy) { const here = shown && pose !== 'peek' && lure && open(near(x, d)); if (here && !poked && !petting && !met && rest < 2 && away() < 1.15) then(able(reach()) && !roof(Math.sign(reach().dx), reach().dy) ? pounce() : leap()); else if (here && !poked && !petting && met && touched()) then(pet()); else if (poked) { poked = false; const then = api.hunting; script = (function* () { yield* hold(2.2, 'look'); if (then) yield* hunt(); api.hunting = false; script = roam(); })(); lift = 0; } else if (lure && !calm && !bored && !api.hunting) { api.hunting = true; script = (function* () { yield* hunt(); api.hunting = false; script = roam(); })(); } }
        script.next();
      }
      // and there he is
      const [w, h, ax, ay, size, leans] = POSE[pose], k = size * PX * L, a = .20 * L, ya = land.y(x - a, d), yb = land.y(x + a, d), slope = Math.atan2(yb - ya, 2 * a), g = lift || !leans ? land.y(x, d) : mix(land.y(x, d), (ya + yb) / 2, leans);
      tilt += (clamp(slope, -.30, .30) * leans - tilt) * Math.min(1, dt * 9); const m = group.children[1], s = group.children[0]; m.visible = shown; s.visible = shown && pose !== 'peek';
      cosy += ((petting && loved > .2 ? .5 : 0) - cosy) * Math.min(1, dt * 7); if (cosy > .01 && lure) tilt += clamp(reach().dx, -.5, .5) * -.10 * cosy * Math.min(1, dt * 9);      // he gives a little under the hand, and leans into it
      self.pic.value = pics[pose]; self.box.value.set(ax / w, 1 - ay / h, w * k * (1 + .012 * cosy + .014 * api.press), h * k * (1 - .035 * cosy - .045 * api.press)); self.flip.value = front && pose.startsWith('d') ? 1 : face; self.lean.value.set(Math.cos(tilt), Math.sin(tilt)); self.at.value.set(x, g + lift, -d);
      self.sun.value += ((pose === 'peek' ? .85 : land.sun(x, d)) - self.sun.value) * Math.min(1, dt * 5); self.len.value = L; self.haze.value = .16 * clamp((d - 11) / 14);
      const high = busy && lift ? clamp((lift - (LOW[pose] || 0) * L) / L) : 0, sw = (pose.startsWith('d') ? .46 : pose === 'sit' ? .80 : .98) * L * (1 - .42 * high), sh = (pose.startsWith('d') ? .15 : .135) * L * (1 - .3 * high); shade.box.value.set(.5, .5, sw, sh); shade.at.value.set(x + (.03 + .13 * self.sun.value) * L, land.y(x, d) + .012 * L, -d); shade.lean.value.set(Math.cos(slope), Math.sin(slope)); shade.dark.value = mix(.62, .22, high) * (.6 + .4 * self.sun.value);
    },
  };
  let was = (D) => D, cosy = 0; return api;
}
