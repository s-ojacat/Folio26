// V12 · liquid glass: clear in the middle, and a thick rounded rim that bends whatever is behind it, a hair more for blue than for red, as real glass does.
// Each piece gets a map of how far to look to the side at every point (red is x, green is y), and an SVG filter that moves the backdrop by it.
// Only Chromium can run an SVG filter on a backdrop. Safari and Firefox keep the soft, clear glass from style.css.
const NS = 'http://www.w3.org/2000/svg', SHARP = 2;
const able = /Chrom(e|ium)\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)');
let defs = null, made = 0;

// a pill, w by h: the rim is as deep as `rim`; at the very edge it looks `pull` px further in, so the picture turns over there
function map(w, h, rim, pull) {
  const W = Math.round(w * SHARP), H = Math.round(h * SHARP), c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), im = g.createImageData(W, H), r = h / 2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / SHARP, y = (j + .5) / SHARP, cx = Math.max(r, Math.min(w - r, x)), dx = cx - x, dy = r - y, l = Math.hypot(dx, dy) || 1, t = Math.min(1, Math.max(0, (r - l) / rim));
    const bend = (1 - Math.sqrt(1 - (1 - t) ** 2)), o = (j * W + i) * 4;      // the slope of a round edge: steep outside, flat inside
    im.data[o] = 127.5 + dx / l * bend * 127.5; im.data[o + 1] = 127.5 + dy / l * bend * 127.5; im.data[o + 2] = 127.5; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
}
// the same for any outline (an SVG path), from how far each point is to the nearest edge of it. The far ends of a narrow part, like a tail, just bend less
function mapOf(d, w, h, rim) {
  const S = 1, W = Math.ceil(w * S), H = Math.ceil(h * S), c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true }); g.scale(S, S); g.fill(new Path2D(d)); g.setTransform(1, 0, 0, 1, 0, 0);
  const a = g.getImageData(0, 0, W, H).data, edge = [], R = Math.ceil(rim * S), im = g.createImageData(W, H), inside = (i, j) => i >= 0 && j >= 0 && i < W && j < H && a[(j * W + i) * 4 + 3] > 127;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (inside(i, j) && !(inside(i - 1, j) && inside(i + 1, j) && inside(i, j - 1) && inside(i, j + 1))) edge.push(i, j);
  const far = new Float32Array(W * H).fill(1e9), ex = new Int16Array(W * H), ey = new Int16Array(W * H);
  for (let n = 0; n < edge.length; n += 2) { const x = edge[n], y = edge[n + 1]; for (let j = Math.max(0, y - R); j <= Math.min(H - 1, y + R); j++) for (let i = Math.max(0, x - R); i <= Math.min(W - 1, x + R); i++) { const k = j * W + i, l = (i - x) ** 2 + (j - y) ** 2; if (l < far[k]) { far[k] = l; ex[k] = x; ey[k] = y; } } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, l = Math.sqrt(far[k]), t = Math.min(1, l / S / rim), bend = a[k * 4 + 3] > 127 ? 1 - Math.sqrt(1 - (1 - t) ** 2) : 0, o = k * 4; im.data[o] = 127.5 + (l ? (i - ex[k]) / l : 0) * bend * 127.5; im.data[o + 1] = 127.5 + (l ? (j - ey[k]) / l : 0) * bend * 127.5; im.data[o + 2] = 127.5; im.data[o + 3] = 255; }
  const soft = Object.assign(document.createElement('canvas'), { width: W, height: H }), q = soft.getContext('2d'); g.putImageData(im, 0, 0); q.fillStyle = 'rgb(128,128,128)'; q.fillRect(0, 0, W, H); q.filter = 'blur(.8px)'; q.drawImage(c, 0, 0); return soft.toDataURL();
}
const put = (to, name, at) => { const e = document.createElementNS(NS, name); for (const k in at) e.setAttribute(k, at[k]); return to.appendChild(e); };

// the filter: the backdrop, moved by the map, each colour a hair differently
function lens(id, w, h, href, pull) {
  if (!defs) { defs = document.createElementNS(NS, 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(defs); }
  document.getElementById(id)?.remove();
  const f = put(defs, 'filter', { id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' });
  put(f, 'feImage', { href, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
  put(f, 'feGaussianBlur', { in: 'SourceGraphic', stdDeviation: .4, result: 'back' });
  [['r', .97, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['g', 1, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['b', 1.03, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0']].forEach(([n, more, values]) => {
    put(f, 'feDisplacementMap', { in: 'back', in2: 'map', scale: pull * 2 * more, xChannelSelector: 'R', yChannelSelector: 'G', result: `${n}0` });
    put(f, 'feColorMatrix', { in: `${n}0`, values, result: n });
  });
  put(f, 'feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }); put(f, 'feBlend', { in: 'rg', in2: 'b', mode: 'screen' });
}

export function glass(el) {
  if (!able) return;
  const id = `glass-${++made}`; let was = '';
  new ResizeObserver(() => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || was === `${w} ${h}`) return; was = `${w} ${h}`;
    lens(id, w, h, map(w, h, h * .44, h * .7), h * .7); el.style.setProperty('--lens', `url(#${id})`); el.classList.add('is-lens');
  }).observe(el);
}
// a piece of glass cut to an outline that can change: call what this gives you with the outline, its size, and how tall the body of it is. A new name each time, or the browser keeps the old filter
export function cutGlass(el) {
  let old = ''; return (d, w, h, tall) => { if (!able) return; const id = `glass-${++made}`; lens(id, w, h, mapOf(d, w, h, tall * .44), tall * .7); el.style.setProperty('--lens', `url(#${id})`); el.classList.add('is-lens'); const gone = old; old = id; if (gone) document.getElementById(gone)?.remove(); };
}
