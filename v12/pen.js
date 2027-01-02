// V12 · Saksham's own lettering (drawn in Procreate: assets/ink) is written by hand. For every letter there's the way the pen went through it, stroke by stroke (strokes.js).
// The pen goes along it, as wide as the ink is there, and each bit of ink comes in as the pen gets to it, one letter running into the next. Once it's all there the picture itself takes over.
import { INK } from './strokes.js';
const LIFT = 14, rest = () => new Promise((r) => setTimeout(r));      // (LIFT: how long the pen takes from one stroke to the next, in the drawing's px)

// a letter's strokes as a smooth line of points, a px or so apart (one: how many px on the canvas one of the drawing's is), each with how far along the letter it is, from 0 to 1
function walk(path, one) {
  const all = []; let far = 0;
  for (const s of path) { s.forEach((b, i) => {
    const a = s[i - 1] ?? b, c = s[i + 1], d = s[i + 2] ?? c; if (!c) return; const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * one / 1.2));
    for (let j = 0; j <= n; j++) { const t = j / n, p = [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)), was = all.at(-1); if (was && (i || j)) far += Math.hypot(p[0] - was[0], p[1] - was[1]); all.push([p[0], p[1], far]); }
  }); far += LIFT; }
  const end = all.at(-1)[2]; for (const p of all) p[2] /= end; return all;
}

// when each bit of a letter comes in, in seconds: every letter begins before the last one is done, and a capital takes its time
const STEP = .05, CAPITAL = .75, SMALL = .45, when = (l, i, d) => i * STEP + (1 - (1 - d) ** (1 / 1.6)) * (l.big ? CAPITAL : SMALL);      // (d: how far along the letter. It starts quick and settles)

// gets some lines ready, and gives back { write, hide }. write({ pace, hear }) writes them, and calls hear(how many letters) as it starts; hide() takes the ink away again
export async function pen(lines) {
  const sheets = [], letters = [];
  for (const p of lines) {
    const pic = p.querySelector('img'), [words, left, top] = INK[p.dataset.ink]; pic.className = 'pen__text'; await pic.decode();
    const k = p.getBoundingClientRect().width / p.offsetWidth || 1, r = k * Math.min(devicePixelRatio, 2), W = Math.round(p.offsetWidth * r), H = Math.round(p.offsetHeight * r), one = W / pic.naturalWidth, c = Object.assign(document.createElement('canvas'), { className: 'pen', width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, W, H); const img = g.getImageData(0, 0, W, H), when = new Float32Array(W * H), of = new Uint8Array(W * H), got = new Uint8Array(W * H), full = new Uint8Array(W * H), ink = [];
    for (let i = 0; i < full.length; i++) if ((full[i] = img.data[i * 4 + 3])) { ink.push(i); img.data[i * 4 + 3] = 0; }
    const dry = (x, y) => x < 0 || y < 0 || x >= W || y >= H || full[y * W + x] < 128, queue = [];
    for (const l of words) {
      const me = letters.push(l) - 1;
      for (const [u, v, d] of walk(l.go, one)) {
        const x = (u - left) * one, y = (v - top) * one; let wide = 0; while (wide < 40 && ![0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].some((q) => dry(Math.round(x + Math.cos(q * Math.PI / 6) * (wide + 1)), Math.round(y + Math.sin(q * Math.PI / 6) * (wide + 1))))) wide++;      // (as wide as it goes before it's out of the ink)
        const o = wide + .8; for (let b = Math.max(0, Math.floor(y - o)); b <= Math.min(H - 1, y + o); b++) for (let a = Math.max(0, Math.floor(x - o)); a <= Math.min(W - 1, x + o); a++) { const i = b * W + a; if (!got[i] && full[i] && (a - x) ** 2 + (b - y) ** 2 <= o * o) { got[i] = 1; when[i] = d; of[i] = me; queue.push(i); } }
      }
      await rest();
    }
    // what the pen didn't quite touch, along the edges, comes in with the ink next to it
    for (let n = 0; n < queue.length; n++) { const i = queue[n]; for (const j of [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) if (j >= 0 && j < full.length && full[j] && !got[j]) { got[j] = 1; when[j] = when[i]; of[j] = of[i]; queue.push(j); } }
    p.append(c); p.classList.add('is-writing');
    sheets.push({ p, c, g, when, of, img, full, ink: Uint32Array.from(ink), order: new Uint32Array(ink.length), at: new Float32Array(ink.length), from: 0 }); g.putImageData(img, 0, 0); await rest();
  }
  // works out when every bit of ink comes in, and puts them in that order
  const soft = .035, STEPS = 2048, table = letters.map((l, i) => Float32Array.from({ length: 257 }, (_, j) => when(l, i, j / 256))), total = Math.max(...table.map((t) => t[256])) + soft; let run = 0;
  for (const s of sheets) {
    const n = s.ink.length, t = new Float32Array(n), count = new Uint32Array(STEPS + 2), slot = (x) => Math.min(STEPS, (x / total * STEPS) | 0);
    for (let i = 0; i < n; i++) { const j = s.ink[i]; t[i] = table[s.of[j]][Math.max(0, Math.min(256, Math.round(s.when[j] * 256)))]; count[slot(t[i]) + 1]++; }
    for (let i = 1; i < count.length; i++) count[i] += count[i - 1];
    for (let i = 0; i < n; i++) { const k = count[slot(t[i])]++; s.order[k] = s.ink[i]; s.at[k] = t[i]; }
  }
  const hide = () => { run++; for (const s of sheets) { for (const j of s.ink) s.img.data[j * 4 + 3] = 0; s.from = 0; s.g.putImageData(s.img, 0, 0); s.p.classList.add('is-writing'); } };
  const write = ({ pace = () => 1, hear } = {}) => new Promise((done) => {
    const mine = ++run; hear?.(letters.length); let t = 0, was = 0; const frame = (now) => {
      if (mine !== run) return; t += (was ? Math.min(.05, (now - was) / 1000) : 0) * pace(); was = now; const end = t >= total;
      for (const s of sheets) { const W = s.c.width; let i = s.from, l = W, r = -1, o = s.c.height, b = -1;
        for (; i < s.order.length; i++) { const j = s.order[i], a = end ? 1 : (t - s.at[i]) / soft; if (a <= 0) break; s.img.data[j * 4 + 3] = s.full[j] * Math.min(1, a); if (a >= 1 && i === s.from) s.from++; const x = j % W, y = (j / W) | 0; if (x < l) l = x; if (x > r) r = x; if (y < o) o = y; if (y > b) b = y; }
        if (r >= 0) s.g.putImageData(s.img, 0, 0, l, o, r - l + 1, b - o + 1); }
      if (!end) requestAnimationFrame(frame); else { sheets.forEach(({ p }) => p.classList.remove('is-writing')); done(); }
    }; requestAnimationFrame(frame);
  });
  return { write, hide };
}
