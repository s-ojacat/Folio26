// V12 · what lives at each height. It's drawn, on two canvases: one behind the cards, one in front of them.
//   30,000 ft  an airliner, far off, leaving a trail: this is where they cruise
//   15,000 ft  a skydiver, just out of the door: about as high as people jump from. They fall away as the cards come
//   10,000 ft  geese, which really do cross mountains up here. They burst out from behind the cards when those land, then pass in a V behind them,
//              and now and then one comes by in front, in flying goggles
//    3,000 ft  the skydiver again, under a parachute
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, span = (t, a, b) => clamp((t - a) / (b - a)), smooth = (t) => t * t * (3 - 2 * t), TAU = Math.PI * 2;

/* a goose flying to the right, about 200 wide, its middle at 0,0. beat: where in the wingbeat (in turns). far: 0 near → 1 lost in the haze */
export function goose(g, beat, { far = 0, goggles = false, clock = 0 } = {}) {
  const haze = (r, b, l) => `rgb(${[r, b, l].map((v, i) => Math.round(mix(v, [142, 182, 226][i], far * .62))).join()})`;
  const a = Math.sin(beat * TAU), late = Math.sin(beat * TAU - .95), bob = -a * 3.2; g.save(); g.translate(0, bob);
  const up = mix(-34, 46, (a + 1) / 2), tip = up + mix(-52, 58, (late + 1) / 2);      // how high the wrist and the tip are
  const wing = (back) => {
    const dx = back ? 9 : 0, k = back ? .86 : 1, y0 = back ? -9 : -5, wy = y0 - up * k, ty = y0 - tip * k, w = [2 + dx, wy], t = [-46 + dx, ty], fold = Math.abs(tip - up) / 90;
    g.beginPath(); g.moveTo(26 + dx, y0 + 1); g.quadraticCurveTo(22 + dx, mix(y0, wy, .6), w[0] + 9, w[1]); g.quadraticCurveTo(w[0] - 8, mix(wy, ty, .62), t[0], t[1]);
    // the long feathers at the end, then the trailing edge back to the body
    const n = 6; for (let i = 0; i < n; i++) { const u = (i + 1) / n, x = mix(t[0], -34 + dx, u) - 7 * (1 - u), y = mix(t[1], mix(wy, y0, .28), u) + 6 * Math.sign(up || 1) * (1 - u) * .4; g.lineTo(x - 5 * (1 - u), y + 2.5); g.lineTo(x + 4, y - 1.5); }
    g.quadraticCurveTo(-30 + dx, mix(wy, y0, .7), -24 + dx, y0 + 4); g.closePath();
    const c = g.createLinearGradient(0, y0, t[0] * .4, ty); c.addColorStop(0, back ? haze(96, 84, 74) : haze(138, 120, 102)); c.addColorStop(.55, back ? haze(74, 65, 58) : haze(110, 95, 82)); c.addColorStop(1, haze(44, 39, 38)); g.fillStyle = c; g.fill();
    if (!back) { g.strokeStyle = haze(196, 180, 158); g.globalAlpha = .35; g.lineWidth = 1.4; for (const q of [.34, .56]) { g.beginPath(); g.moveTo(mix(20, 0, q), mix(y0, wy, q)); g.quadraticCurveTo(-8, mix(y0, wy, q) + 2, -26, mix(y0, wy, q * .8) + 3); g.stroke(); } g.globalAlpha = 1; }
    return fold;
  };
  wing(true);
  // tail, body, belly
  g.fillStyle = haze(38, 34, 34); g.beginPath(); g.moveTo(-44, -3); g.lineTo(-70, -8); g.lineTo(-73, -1); g.lineTo(-68, 4); g.lineTo(-44, 7); g.closePath(); g.fill();
  g.fillStyle = haze(244, 240, 232); g.beginPath(); g.ellipse(-44, 3, 14, 7, .1, 0, TAU); g.fill();
  const c = g.createLinearGradient(0, -14, 0, 18); c.addColorStop(0, haze(128, 110, 92)); c.addColorStop(.5, haze(168, 148, 126)); c.addColorStop(1, haze(226, 214, 196)); g.fillStyle = c;
  g.beginPath(); g.moveTo(-54, 1); g.bezierCurveTo(-36, -15, 14, -18, 40, -8); g.bezierCurveTo(50, -3, 48, 5, 38, 9); g.bezierCurveTo(10, 21, -30, 17, -54, 1); g.fill();
  // the neck stretched out in front, the head, the white cheek and the bill
  const nod = a * 1.6; g.strokeStyle = haze(30, 28, 30); g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(38, -2); g.quadraticCurveTo(60, -4, 82, -8 - nod); g.stroke(); g.lineWidth = 9.5; g.beginPath(); g.moveTo(62, -5); g.lineTo(86, -9 - nod); g.stroke();
  g.translate(89, -10 - nod); g.fillStyle = haze(30, 28, 30); g.beginPath(); g.ellipse(0, 0, 10, 7.6, -.06, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(7, -4.5); g.quadraticCurveTo(17, -2.5, 21, 1); g.quadraticCurveTo(15, 4.5, 6, 4.5); g.fill();
  g.fillStyle = haze(246, 243, 238); g.beginPath(); g.moveTo(-6, -3); g.quadraticCurveTo(0, -1, 1, 6.4); g.quadraticCurveTo(-7, 7, -9, 2); g.closePath(); g.fill();
  if (goggles) {
    g.strokeStyle = '#6b3f22'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9.6, -1); g.lineTo(3, -3); g.stroke();
    const q = g.createLinearGradient(1, -8, 9, 2); q.addColorStop(0, '#eaf6ff'); q.addColorStop(.5, '#8fc6f2'); q.addColorStop(1, '#4d8fd0'); g.fillStyle = q; g.strokeStyle = '#c99a4b'; g.lineWidth = 1.9; g.beginPath(); g.ellipse(4.4, -3, 4.9, 4.3, -.1, 0, TAU); g.fill(); g.stroke();
    // and a scarf, streaming back
    g.translate(-28, 5); g.strokeStyle = '#f3b13c'; g.lineWidth = 6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(2, -10); g.lineTo(-1, 6); g.stroke();
    g.fillStyle = '#f0a92e'; g.beginPath(); const L = 48, wave = (u) => Math.sin(clock * 11 - u * 6) * 6 * u; g.moveTo(0, -11); for (let i = 1; i <= 8; i++) g.lineTo(-L * i / 8, -13 + wave(i / 8)); for (let i = 8; i >= 0; i--) g.lineTo(-L * i / 8, -5 + wave(i / 8)); g.closePath(); g.fill();
  } else { g.fillStyle = haze(12, 12, 14); g.beginPath(); g.arc(4, -2.4, 1.3, 0, TAU); g.fill(); }
  g.restore();
}

const limb = (g, pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const SUIT = '#f5a623', SHADE = '#d9851a', DARK = '#23262e';
/* a skydiver, belly down and facing us, about 150 wide: everything flutters in the wind */
export function diver(g, clock) {
  const f = (n, k = 1) => (Math.sin(clock * 17 + n * 2.1) * .6 + Math.sin(clock * 29 + n) * .4) * k, sway = Math.sin(clock * 1.3);
  g.save(); g.rotate(sway * .07);
  // the legs, behind and above, bent at the knee
  for (const m of [-1, 1]) { limb(g, [[m * 9, -14], [m * 27, -34 + f(m)], [m * 25 + f(m, 1.6), -60 + f(m + 3, 1.5)]], 14, SHADE); limb(g, [[m * 25 + f(m, 1.6), -60 + f(m + 3, 1.5)], [m * 27 + f(m, 1.6), -69 + f(m + 3, 1.5)]], 14, DARK); }
  // the pack, then the body
  g.fillStyle = DARK; g.beginPath(); g.roundRect(-19, -31, 38, 27, 9); g.fill();
  // the arms: out, and bent up at the elbow
  for (const m of [-1, 1]) { const e = [m * 47, -2 + f(m + 5, 1.2)], h = [m * 63 + f(m, 1.2), -27 + f(m + 8, 2) - sway * m * 4]; limb(g, [[m * 15, -5], e], 14, SUIT); limb(g, [e, h], 12, SUIT); limb(g, [h, [h[0] + m * 3, h[1] - 7]], 10, '#f4f5f7'); g.strokeStyle = SHADE; g.globalAlpha = .6; limb(g, [[m * 20, 1], [m * 44, 4]], 2, SHADE); g.globalAlpha = 1; }
  const c = g.createLinearGradient(0, -22, 0, 20); c.addColorStop(0, SHADE); c.addColorStop(.6, SUIT); g.fillStyle = c; g.beginPath(); g.moveTo(-21, -14); g.quadraticCurveTo(-24, 9, -13, 15); g.lineTo(13, 15); g.quadraticCurveTo(24, 9, 21, -14); g.closePath(); g.fill();
  limb(g, [[-13, -12], [-9, 12]], 3.4, DARK); limb(g, [[13, -12], [9, 12]], 3.4, DARK);
  // the head: a white helmet, goggles, and a very wide smile
  g.translate(0, 13); g.fillStyle = '#d79a72'; g.beginPath(); g.ellipse(0, 3, 12.5, 14, 0, 0, TAU); g.fill();
  const w = g.createLinearGradient(-14, -14, 14, 8); w.addColorStop(0, '#fff'); w.addColorStop(1, '#cfd9e6'); g.fillStyle = w; g.beginPath(); g.arc(0, -1, 15, Math.PI * .98, TAU * 1.01); g.quadraticCurveTo(0, -8, -15, -1); g.fill();
  g.fillStyle = '#23262e'; g.beginPath(); g.roundRect(-12.5, -5, 25, 9.5, 4.6); g.fill(); g.fillStyle = '#7fc0ee'; g.beginPath(); g.roundRect(-10.6, -3.4, 21.2, 6.2, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.roundRect(-8.6, -2.6, 7, 2.2, 1.1); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-6, 8.6); g.quadraticCurveTo(0, 10, 6, 8.6); g.quadraticCurveTo(4 + f(1, .5), 14.5, 0, 14.5); g.quadraticCurveTo(-4 + f(2, .5), 14.5, -6, 8.6); g.fill();
  g.restore();
}
/* the same person under a parachute, about 180 wide */
export function chute(g, clock) {
  g.save(); g.rotate(Math.sin(clock * .9) * .07); const n = 7, R = 90, breathe = Math.sin(clock * 2.2) * 1.5, x = (i) => -R + 2 * R * i / n, rim = (i) => -58 + Math.cos((i / n - .5) * Math.PI) * -26 + breathe;
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x(i), rim(i)); g.lineTo(i < n / 2 ? -5 : 5, 32); g.stroke(); }
  for (let i = 0; i < n; i++) { const a = x(i), b = x(i + 1), top = (t) => -62 - Math.sqrt(Math.max(0, 1 - (t / R) ** 2)) * 62; g.fillStyle = i % 2 ? '#fff' : '#f5a623'; g.beginPath(); g.moveTo(a, rim(i)); g.bezierCurveTo(a, top(a) + 6, a, top(a), a * .94, top(a * .97)); g.quadraticCurveTo((a + b) / 2, top((a + b) / 2) - 8, b * .94, top(b * .97)); g.bezierCurveTo(b, top(b), b, top(b) + 6, b, rim(i + 1)); g.quadraticCurveTo((a + b) / 2, rim(i) - 11, a, rim(i)); g.fill(); g.fillStyle = `rgba(40, 70, 120, ${(.02 + .16 * Math.max(0, .55 - i / n)).toFixed(3)})`; g.fill(); }
  const kick = Math.sin(clock * 2.6) * 3; limb(g, [[-3, 58], [-6 - kick, 74]], 6.5, SHADE); limb(g, [[3, 58], [6 - kick, 74]], 6.5, SHADE); limb(g, [[0, 42], [0, 57]], 13, SUIT); limb(g, [[-5, 42], [-8, 29]], 4.6, SUIT); limb(g, [[5, 42], [8, 29]], 4.6, SUIT); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 31, 6.4, 0, TAU); g.fill(); g.restore();
}
/* an airliner going left, seen from far below its level, with its trail: about 60 wide */
function jet(g, long) {
  const t = g.createLinearGradient(20, 0, 20 + long, 0); t.addColorStop(0, 'rgba(255,255,255,0)'); t.addColorStop(.06, 'rgba(255,255,255,.7)'); t.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = t; for (const y of [-2.6, 2.2]) { g.beginPath(); g.moveTo(20, y); g.lineTo(20 + long, y - 4); g.lineTo(20 + long, y + 4); g.fill(); }
  g.fillStyle = '#dfe9f5'; g.beginPath(); g.moveTo(-2, -1); g.lineTo(13, -17); g.lineTo(18, -17); g.lineTo(9, -1); g.fill(); g.beginPath(); g.moveTo(24, -1); g.lineTo(30, -9); g.lineTo(33, -9); g.lineTo(30, 0); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-31, 1); g.quadraticCurveTo(-27, -3.4, -18, -3.6); g.lineTo(28, -2.2); g.quadraticCurveTo(33, -.5, 28, 1.4); g.lineTo(-18, 4); g.quadraticCurveTo(-28, 4, -31, 1); g.fill(); g.fillStyle = '#b9cde4'; g.beginPath(); g.moveTo(-3, 2); g.lineTo(15, 17); g.lineTo(20, 17); g.lineTo(10, 1.4); g.fill();
}

export function life(sec, box) {
  const make = (z) => { const c = document.createElement('canvas'); c.className = 'life'; c.style.zIndex = z; c.setAttribute('aria-hidden', 'true'); return c; };
  const back = make(2), front = make(7), G = [back, front].map((c) => c.getContext('2d')), used = [false, false]; box.before(back); box.after(front);
  let W = 1, H = 1, d = 1, small = false, burst = -1, was = 0, near = 0, flock = 0;
  const draw = (l, x, y, k, turn, fn) => { const g = G[l]; used[l] = true; g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, Math.abs(k)); fn(g); g.restore(); };
  return {
    resize(w, h) { [W, H] = [w, h]; small = w < 761; d = Math.min(devicePixelRatio || 1, 1.5); for (const c of [back, front]) { c.width = Math.round(W * d); c.height = Math.round(H * d); } },
    // s: screens of scroll. AT: where the row is complete, and where we leave it. mid: the middle of the row (px)
    render(dt, clock, s, { ROW, DROP }, mid) {
      G.forEach((g, i) => { if (used[i]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, back.width, back.height); used[i] = false; } g.setTransform(d, 0, 0, d, 0, 0); });
      const u = Math.min(W / 1440, H / 860) * (small ? 1.7 : 1);
      if (s < .8) { const lap = (clock / 46 + .30) % 1, x = mix(W * 1.1, -W * .5, lap); draw(0, x, H * (small ? .12 : .085) - s * H * .35, (small ? .5 : .62) * u, .05, (g) => { g.globalAlpha = 1 - span(s, .3, .8); jet(g, 620); }); }
      // the skydiver drops in beside the words, hangs there while we fall together, and is gone when the cards come
      if (s > .55 && s < 2.5) { const come = 1 - (1 - span(s, .55, 1.05)) ** 2.2, go = span(s, 1.74, 2.4), x = W * (small ? .80 : .845) + Math.sin(clock * .7) * 14 * u, y = mix(-H * .2, H * (small ? .215 : .27), come) + Math.sin(clock * 1.1) * 9 * u + go * go * H * 1.1; draw(0, x, y, (small ? .5 : .98) * u, go * .5, (g) => diver(g, clock)); }
      // the geese
      const here = s > ROW - .42 && s < DROP + .75, lift = -span(s, DROP, DROP + 1) * H * 1.25; if (here && s > was - .5 && burst < 0) burst = 0; if (!here) { burst = -1; near = flock = 0; } was = s;
      if (here) {
        burst += dt; flock += dt; near += dt; const n = small ? 5 : 8;
        // startled: out from behind the cards, each its own way
        if (burst < 4.2) for (let i = 0; i < n; i++) { const t = Math.max(0, burst - .06 * i) / 1.0, m = i % 2 ? 1 : -1, r = .6 + ((i * 37) % 10) / 10, x = W / 2 + m * (W * .04 * i + t * W * (.20 + .06 * r) + t * t * W * .035), y = mid + H * (.16 - .05 * (i % 4)) - t * H * (.27 + .11 * r) + t * t * H * .02 + lift, k = mix(.34, .62, r - .6) * u * (1 + t * .18); if (t > 0) draw(0, x, y, m * k, -m * (.42 - Math.min(.3, t * .13)), (g) => goose(g, clock * (3.1 + r * .5) + i * .37, { far: .12 })); }
        // a V, far off, crossing behind them
        const lap = (flock - 3.4) / 21; if (lap > 0) { const v = lap % 1.25, way = Math.floor(lap / 1.25) % 2 ? -1 : 1; if (v < 1) for (let i = 0; i < 9; i++) { const arm = Math.ceil(i / 2), side = i % 2 ? 1 : -1, x = mix(-W * .06, W * 1.3, v) - arm * 40 * u, y = H * (small ? .15 : .17) + side * arm * 13 * u - v * H * .05 + Math.sin(clock * 1.2 + i) * 2.4 * u + lift; draw(0, way > 0 ? x : W - x, y, way * .23 * u, 0, (g) => goose(g, clock * 2.3 + i * .29, { far: .55 })); } }
        // and one in front, in a hurry. A friend tries to keep up
        const turn = (near - 2.6) / 15; if (turn > 0) { const v = (turn % 1) / .36, way = Math.floor(turn) % 2 ? 1 : -1; if (v < 1.25) [[0, .50, .92, true], [.13, .63, .66, false]].forEach(([late, at, k, first], i) => { const q = v - late; if (q < 0 || q > 1.1) return; const x = mix(-W * .14 - 80, W * 1.14 + 80, q), y = H * at - Math.sin(q * Math.PI) * H * .10 + Math.sin(clock * 1.7 + i * 2) * 7 + lift; draw(1, way > 0 ? x : W - x, y, way * k * u * (small ? .8 : 1), -way * Math.cos(q * Math.PI) * .13, (g) => goose(g, clock * (2.5 + i * .5) + i * .4, { goggles: first, clock })); }); }
      }
      if (s > DROP + .3 && s < DROP + 1) { const q = span(s, DROP + .3, DROP + 1); draw(1, W * (small ? .2 : .15) + Math.sin(clock * .6) * 12, mix(H * 1.12, -H * .24, q), (small ? .55 : .8) * u, 0, (g) => chute(g, clock)); }
    },
  };
}
