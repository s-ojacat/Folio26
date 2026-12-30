// V12 · liquid glass: clear in the middle, and a thick rounded rim that bends whatever is behind it, a good deal more for blue than for red, as real glass does.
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
const put = (to, name, at) => { const e = document.createElementNS(NS, name); for (const k in at) e.setAttribute(k, at[k]); return to.appendChild(e); };

export function glass(el) {
  if (!able) return;
  if (!defs) { defs = document.createElementNS(NS, 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(defs); }
  const id = `glass-${++made}`; let was = '';
  new ResizeObserver(() => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || was === `${w} ${h}`) return; was = `${w} ${h}`;
    document.getElementById(id)?.remove();
    const pull = h * .7, f = put(defs, 'filter', { id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' });
    put(f, 'feImage', { href: map(w, h, h * .44, pull), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' });
    put(f, 'feGaussianBlur', { in: 'SourceGraphic', stdDeviation: .7, result: 'back' });
    [['r', .62, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['g', 1, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['b', 1.42, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0']].forEach(([n, more, values]) => {
      put(f, 'feDisplacementMap', { in: 'back', in2: 'map', scale: pull * 2 * more, xChannelSelector: 'R', yChannelSelector: 'G', result: `${n}0` });
      put(f, 'feColorMatrix', { in: `${n}0`, values, result: n });
    });
    put(f, 'feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }); put(f, 'feBlend', { in: 'rg', in2: 'b', mode: 'screen' });
    el.style.setProperty('--lens', `url(#${id})`); el.classList.add('is-lens');
  }).observe(el);
}
