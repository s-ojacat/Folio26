// V13 · the script is written by hand. For every letter there's the way a pen goes through it, stroke by stroke (PATHS: across and down from where the letter starts on its line, in ems).
// Each bit of ink belongs to the nearest place on that way, so it comes in as the pen gets there, one letter running into the next. Once it's all there the real text takes over.
const TALL = [[1.15, -.52], [1.195, -.58], [1.205, -.65], [1.16, -.73], [1.06, -.775], [.95, -.785], [.8, -.75], [.6, -.645], [.45, -.53], [.3, -.39], [.15, -.235], [.03, -.1]];
export const PATHS = {
  S: [[[1.23, -.58], [1.2, -.635], [1.12, -.65], [1, -.61], [.85, -.49], [.7, -.33], [.55, -.17], [.4, -.04], [.28, .03], [.18, .055], [.09, .03], [.053, -.06], [.08, -.18], [.16, -.31], [.28, -.43], [.4, -.51], [.52, -.545], [.6, -.52], [.625, -.45], [.59, -.35], [.5, -.23], [.38, -.13], [.28, -.07], [.2, -.05], [.15, -.085]]],
  J: [[[.35, -.245], [.27, -.285], [.235, -.38], [.29, -.51], [.4, -.6], [.53, -.63], [.7, -.638], [.9, -.622], [1.05, -.598], [1.11, -.58]], [[1.08, -.592], [1.03, -.575], [.93, -.5], [.8, -.37], [.65, -.2], [.5, -.05], [.35, .07], [.2, .145], [.05, .185], [-.06, .185], [-.14, .15], [-.165, .09], [-.13, 0], [-.03, -.1], [.1, -.175], [.25, -.225], [.4, -.245], [.5, -.25], [.59, -.24]]],
  L: [[[1.03, -.585], [1.01, -.63], [.92, -.66], [.82, -.635], [.7, -.55], [.55, -.39], [.4, -.23], [.25, -.09], [.14, -.02], [.05, .01], [-.05, .022], [-.15, .012], [-.15, -.01], [-.08, -.012], [.05, .01], [.2, .06], [.35, .11], [.48, .118], [.57, .1], [.635, .05]]],
  k: [[...TALL, [-.06, 0]], [[.02, -.09], [.1, -.17], [.2, -.24], [.3, -.285], [.36, -.285], [.375, -.25]], [[.21, -.22], [.145, -.13], [.12, -.05], [.14, 0], [.2, -.025], [.27, -.08], [.335, -.14]]],
  h: [[...TALL, [-.06, 0]], [[.02, -.09], [.12, -.185], [.2, -.24], [.3, -.285], [.345, -.27], [.32, -.215], [.24, -.13], [.16, -.05], [.145, 0], [.2, -.01], [.28, -.07], [.355, -.13]]],
  l: [[...TALL, [-.03, -.02], [-.01, .002], [.06, -.025], [.13, -.08], [.195, -.14]]],
  a: [[[.265, -.215], [.285, -.265], [.25, -.285], [.18, -.255], [.1, -.19], [.02, -.1], [-.03, -.02], [-.005, .002], [.05, -.03], [.13, -.09]], [[.36, -.28], [.27, -.2], [.18, -.1], [.125, -.02], [.15, .002], [.21, -.025], [.28, -.085], [.345, -.145]]],
  s: [[[-.06, -.05], [.04, -.15], [.17, -.26], [.285, -.36]], [[.2, -.28], [.16, -.22], [.12, -.1], [.05, -.02], [-.03, 0], [-.07, -.02], [-.06, -.05]], [[.02, 0], [.1, -.03], [.18, -.09], [.245, -.14]]],
  i: [[[.21, -.285], [.12, -.19], [.03, -.09], [-.03, -.02], [-.01, .002], [.06, -.03], [.13, -.08], [.2, -.14]], [[.265, -.37], [.3, -.37]]],
  e: [[[.1, -.17], [.18, -.185], [.25, -.235], [.265, -.28], [.22, -.285], [.13, -.22], [.04, -.12], [-.02, -.03], [0, .002], [.07, -.02], [.15, -.075], [.235, -.14]]],
  m: [[[.2, -.285], [.13, -.23], [.04, -.12], [-.06, 0]], [[.03, -.1], [.1, -.17], [.2, -.23], [.31, -.285], [.34, -.265], [.31, -.21], [.2, -.1], [.11, 0]], [[.22, -.14], [.3, -.2], [.38, -.25], [.47, -.285], [.505, -.265], [.47, -.21], [.38, -.12], [.3, -.03], [.31, 0], [.37, -.015], [.45, -.075], [.52, -.135]]],
  w: [[[.075, -.245], [.1, -.27], [.2, -.28], [.24, -.28], [.15, -.21], [.05, -.1], [-.03, -.02], [0, .002], [.07, -.035], [.15, -.1]], [[.37, -.265], [.28, -.18], [.2, -.1], [.14, -.02], [.17, .002], [.25, -.035], [.35, -.13], [.44, -.235], [.48, -.285], [.44, -.27]]],
  o: [[[.26, -.29], [.15, -.22], [.05, -.12], [-.02, -.03], [0, .002], [.08, -.04], [.18, -.14], [.26, -.24], [.275, -.28], [.25, -.29]]],
  r: [[[.22, -.285], [.14, -.22], [.05, -.12], [-.06, 0]], [[.03, -.1], [.1, -.175], [.2, -.25], [.28, -.285], [.315, -.265], [.31, -.245]]],
  y: [[[.22, -.28], [.1, -.19], [.02, -.1], [-.035, -.02], [0, .002], [.08, -.05], [.14, -.1]], [[.39, -.29], [.28, -.19], [.15, -.05], [0, .08], [-.2, .25], [-.4, .39], [-.6, .485], [-.8, .515], [-.95, .49], [-1.04, .42], [-1.075, .32], [-1.04, .19]]],
  '?': [[[.265, -.39], [.3, -.43], [.37, -.49], [.43, -.505], [.47, -.47], [.46, -.4], [.38, -.31], [.27, -.24], [.18, -.18], [.1, -.1]], [[.04, -.03], [.08, -.02]]],
  '’': [[[.19, -.43], [.22, -.42], [.19, -.38], [.12, -.33]]],
};
const EM = 120, LIFT = .05, rest = () => new Promise((r) => setTimeout(r));      // (EM: how big the letters are on the map, in px. LIFT: how long the pen takes from one stroke to the next, in ems)

// a stroke as a smooth line of points, a px or so apart, each with how far along it is
function walk(path) {
  const all = []; let far = 0;
  for (const s of path) { s.forEach((b, i) => {
    const a = s[i - 1] ?? b, c = s[i + 1], d = s[i + 2] ?? c; if (!c) return; const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * EM / 1.5));
    for (let j = 0; j < n; j++) { const t = j / n, p = [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) * EM), was = all.at(-1); if (was && !(i === 0 && j === 0)) far += Math.hypot(p[0] - was[0], p[1] - was[1]); all.push([p[0], p[1], far]); }
  }); far += LIFT * EM; }
  return { all, far: far - LIFT * EM };
}
// when the pen gets to each bit of a letter
function along(ch, family) {
  const pad = Math.round(EM * 1.3), w = EM * 3, h = Math.round(EM * 1.7), base = EM, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.font = `${EM}px ${family}`; g.fillText(ch, pad, base); const a = g.getImageData(0, 0, w, h).data, d = new Float32Array(w * h).fill(Infinity), edge = 3, own = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 40) for (let v = Math.max(0, y - edge); v <= Math.min(h - 1, y + edge); v++) own.fill(1, v * w + Math.max(0, x - edge), v * w + Math.min(w - 1, x + edge) + 1);
  const { all, far } = walk(PATHS[ch] ?? [[[0, -.15], [.3, -.15]]]), quick = (far / EM) ** -.3;      // (the long strokes go faster than the small ones, as they do)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!own[y * w + x]) continue; const u = x - pad, v = y - base; let near = Infinity; for (const p of all) { const q = (p[0] - u) ** 2 + (p[1] - v) ** 2; if (q < near) near = q; }
    const most = (Math.sqrt(near) + 1) ** 2; for (const p of all) if ((p[0] - u) ** 2 + (p[1] - v) ** 2 <= most) { d[y * w + x] = p[2] * quick; break; } }
  return { d, w, h, pad, base, far: far * quick };
}
const maps = {};

// soft patches, 0 to 1 (x and y in ems)
const spot = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }, bend = (t) => t * t * (3 - 2 * t);
const patch = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = bend(x - i), v = bend(y - j); return (spot(i, j) * (1 - u) + spot(i + 1, j) * u) * (1 - v) + (spot(i, j + 1) * (1 - u) + spot(i + 1, j + 1) * u) * v; };
const cloud = (x, y) => Math.max(0, Math.min(1, (patch(x * 7, y * 7) * .6 + patch(x * 19 + 9, y * 19) * .3 + patch(x * 60, y * 60 + 5) * .1 - .2) / .6));

// the ways it can be written. Each gives every letter when it begins and how long it takes, in seconds. A letter knows its word, whether it's a capital, and how far the pen goes in it
const out = (pow) => (d) => 1 - (1 - Math.min(1, d)) ** (1 / pow), sum = (all) => all.reduce((n, l) => Math.max(n, l.at + l.far), 0);      // (out: how far into the time we are when that much is done, if it starts quick and settles)
const even = (d) => d < .918 ? d / 1.08 : 1 - .15 * ((1 - Math.min(1, d)) / .082) ** .625;
const inTurn = (all, time, ease) => { const end = sum(all); for (const l of all) l.when = (d) => ease((l.at + d * l.far) / end) * time; };
export const WAYS = {
  now: ['Now', (all, short) => inTurn(all, short ? 2 : 2.5, even)],
  swift: ['Swift', (all, short) => inTurn(all, short ? 1 : 1.25, out(1.5))],      // one quick signature, which settles at the end
  together: ['Together', (all) => { const words = Map.groupBy ? [...Map.groupBy(all, (l) => l.word).values()] : [...new Set(all.map((l) => l.word))].map((w) => all.filter((l) => l.word === w));
    words.forEach((w, i) => { const from = w[0].at, far = sum(w) - from, time = Math.min(1.1, .3 + far / EM * .09), wait = i * .09; for (const l of w) l.when = (d) => wait + out(1.4)((l.at - from + d * l.far) / far) * time; }); }],      // every word at once
  ripple: ['Ripple', (all) => all.forEach((l, i) => { const time = l.cap ? .75 : .45; l.when = (d) => i * .05 + out(1.6)(d) * time; })],      // every letter begins before the last is done
  capitals: ['Capitals first', (all) => { let n = 0; for (const l of all) { if (l.cap) n = 0; else n++; const from = l.cap ? 0 : .34 + n * .045, time = l.cap ? .8 : .34; l.when = (d) => from + out(1.5)(d) * time; } }],      // the big letters with a flourish, and the small ones run in after them
  dissolve: ['Dissolve', null, { soft: .32, when: (x, y, along) => along * .35 + cloud(x, y) * .7 }],      // no pen: it gathers in soft patches, like the cloud above it, from left to right
};

// gets some lines ready, and gives back { write, hide, way }. write({ pace }) writes them; hide() takes the ink away again; way(name) picks how
export async function pen(lines, how = 'now') {
  await document.fonts.load('100px "Sloop Script"'); const probe = document.createElement('canvas').getContext('2d'); if (!('letterSpacing' in probe)) throw new Error('no letter spacing');
  const sheets = [], letters = []; let clock = 0, words = 0;
  for (const p of lines) {
    const text = document.createElement('span'); text.className = 'pen__text'; text.append(...p.childNodes); p.append(text);
    const box = p.getBoundingClientRect(), k = box.width / p.offsetWidth, r = k * Math.min(devicePixelRatio, 2), c = Object.assign(document.createElement('canvas'), { className: 'pen', width: Math.round(p.offsetWidth * r), height: Math.round(p.offsetHeight * r) }), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = getComputedStyle(p).color; g.lineJoin = 'round'; const when = new Float32Array(c.width * c.height).fill(Infinity), of = new Uint8Array(when.length), nodes = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const node = nodes.currentNode, word = node.data.trim(); if (!word) continue; words++; const range = document.createRange(), at = node.data.indexOf(word); range.setStart(node, at); range.setEnd(node, at + word.length);
      const q = range.getBoundingClientRect(), s = getComputedStyle(node.parentElement), em = parseFloat(s.fontSize) * r, family = s.fontFamily; g.font = `${em}px ${family}`; g.letterSpacing = `${parseFloat(s.letterSpacing) * r || 0}px`;
      // (a word that's turned is measured as if it weren't, and turned on the canvas, round where its line begins)
      const host = node.parentElement, turn = parseFloat(s.rotate) * Math.PI / 180 || 0, cos = Math.cos(turn), sin = Math.sin(turn), x = turn ? host.offsetLeft * r : (q.left - box.left) / k * r, y = turn ? (host.offsetTop + parseFloat(s.transformOrigin.split(' ')[1])) * r : (q.top - box.top) / k * r + g.measureText(word).fontBoundingBoxAscent;
      g.save(); g.translate(x, y); g.rotate(turn); g.translate(-x, -y); g.fillText(word, x, y); g.lineWidth = parseFloat(s.webkitTextStrokeWidth) * r || .1; g.strokeText(word, x, y); g.restore();
      for (let n = 0; n < word.length; n++) {
        const ch = word[n]; if (ch === ' ') { clock += EM * .12; words++; continue; }
        const m = (maps[ch] ||= along(ch, family)), z = EM / em, left = x + g.measureText(word.slice(0, n)).width, slow = turn ? .5 : 1, me = letters.push({ word: words, cap: !turn && ch !== ch.toLowerCase(), at: clock, far: m.far * slow }) - 1;      // (small writing doesn't take as long)
        const more = turn ? m.w / z : 0, x0 = Math.max(0, Math.floor(left - m.pad / z - more)), x1 = Math.min(c.width, left + (m.w - m.pad) / z + more), y0 = Math.max(0, Math.floor(y - m.base / z - more)), y1 = Math.min(c.height, y + (m.h - m.base) / z + more);
        for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const p = (u - x) * cos + (v - y) * sin + x, o = (v - y) * cos - (u - x) * sin + y, a = Math.round((p - left) * z + m.pad), b = Math.round((o - y) * z + m.base); if (a < 0 || b < 0 || a >= m.w || b >= m.h) continue; const t = clock + m.d[b * m.w + a] * slow, i = v * c.width + u; if (t < when[i]) { when[i] = t; of[i] = me; } }
        clock += m.far * slow * .9; await rest();      // (the next letter starts just as this one's done)
      }
    }
    p.append(c); p.classList.add('is-writing');
    const img = g.getImageData(0, 0, c.width, c.height), full = new Uint8Array(when.length), ink = []; for (let i = 0; i < full.length; i++) if ((full[i] = img.data[i * 4 + 3])) { if (when[i] === Infinity) { when[i] = clock; of[i] = letters.length - 1; } ink.push(i); img.data[i * 4 + 3] = 0; }
    sheets.push({ p, c, g, em: parseFloat(getComputedStyle(p).fontSize) * r, when, of, img, full, ink: Uint32Array.from(ink), order: new Uint32Array(ink.length), at: new Float32Array(ink.length), from: 0 }); g.putImageData(img, 0, 0); await rest();
  }
  // works out when every bit of ink comes in, and puts them in that order
  let total = 0, run = 0, soft = .035; const STEPS = 2048;
  const way = (name) => {
    const [, each, bits] = WAYS[name in WAYS ? name : 'now']; soft = bits?.soft ?? .035; each?.(letters, lines.length === 1); const table = bits ? [] : letters.map((l) => Float32Array.from({ length: 257 }, (_, i) => l.when(i / 256))); total = (bits ? 1.05 : Math.max(...table.map((t) => t[256]))) + soft;
    for (const s of sheets) {
      const n = s.ink.length, t = new Float32Array(n), count = new Uint32Array(STEPS + 2), slot = (x) => Math.min(STEPS, (x / total * STEPS) | 0);
      for (let i = 0; i < n; i++) { const j = s.ink[i], l = letters[s.of[j]]; t[i] = bits ? bits.when((j % s.c.width) / s.em, ((j / s.c.width) | 0) / s.em, (j % s.c.width) / s.c.width) : table[s.of[j]][Math.max(0, Math.min(256, Math.round((s.when[j] - l.at) / l.far * 256)))]; count[slot(t[i]) + 1]++; }
      for (let i = 1; i < count.length; i++) count[i] += count[i - 1];
      for (let i = 0; i < n; i++) { const k = count[slot(t[i])]++; s.order[k] = s.ink[i]; s.at[k] = t[i]; }
    }
  };
  way(how);
  const hide = () => { run++; for (const s of sheets) { for (const j of s.ink) s.img.data[j * 4 + 3] = 0; s.from = 0; s.g.putImageData(s.img, 0, 0); s.p.classList.add('is-writing'); } };
  const write = ({ pace = () => 1 } = {}) => new Promise((done) => {
    const mine = ++run; let t = 0, was = 0; const frame = (now) => {
      if (mine !== run) return; t += (was ? Math.min(.05, (now - was) / 1000) : 0) * pace(); was = now; const end = t >= total;
      for (const s of sheets) { const W = s.c.width; let i = s.from, l = W, r = -1, o = s.c.height, b = -1;
        for (; i < s.order.length; i++) { const j = s.order[i], a = end ? 1 : (t - s.at[i]) / soft; if (a <= 0) break; s.img.data[j * 4 + 3] = s.full[j] * Math.min(1, a); if (a >= 1 && i === s.from) s.from++; const x = j % W, y = (j / W) | 0; if (x < l) l = x; if (x > r) r = x; if (y < o) o = y; if (y > b) b = y; }
        if (r >= 0) s.g.putImageData(s.img, 0, 0, l, o, r - l + 1, b - o + 1); }
      if (!end) requestAnimationFrame(frame); else { sheets.forEach(({ p }) => p.classList.remove('is-writing')); done(); }
    }; requestAnimationFrame(frame);
  });
  return { write, hide, way };
}
