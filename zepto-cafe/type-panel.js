// A working tool, not part of the page: sliders for the type in the before and after notes.
// Only loaded when the address has ?type in it (see the end of mountCafe). What's set is kept in this browser until Reset.
const KEY = 'zc-type', NOTE = '.eq.zc .zc-ba .zc-ba__note';
const PARTS = [
  { id: 'title', name: 'Title', at: `${NOTE} b`, size: ['clamp(23px, 2.31vw, 39px)'] },
  { id: 'text', name: 'Text', at: `${NOTE} span`, size: ['clamp(14px, 1.2vw, 19px)', '16px'] },      // the second is for a phone
];
const FONTS = ['Helvetica Neue', 'Archivo', 'Lab Grotesque', 'Radial Trial', 'Zepto Norms', 'Basier Circle', 'Inter', 'Arial', 'Georgia'];
// [property, label, from, to, step, unit]
const SLIDERS = [['size', 'Size', 10, 72, .5, 'px'], ['weight', 'Weight', 100, 900, 100, ''], ['spacing', 'Letter spacing', -4, 8, .05, 'px'], ['leading', 'Line height', .8, 2, .01, ''], ['stretch', 'Width', 100, 125, 1, '%']];

export function typePanel(root, home) {
  const small = matchMedia('(max-width: 760px)'), $ = (s) => ui.querySelector(s), first = (p) => root.querySelector(p.at);
  const style = document.createElement('style'), host = document.createElement('div'), ui = host.attachShadow({ mode: 'open' });
  let set = {}, on = PARTS[0]; try { set = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  // sizes are kept as a share of the page's own size, so they still grow and shrink with the window
  const own = {}; PARTS.forEach((p) => { const c = getComputedStyle(first(p)), px = parseFloat(c.fontSize), rgb = c.color.match(/\d+/g).slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join(''); own[p.id] = { font: c.fontFamily.split(',')[0].replace(/"/g, ''), size: 1, weight: +c.fontWeight, spacing: (parseFloat(c.letterSpacing) || 0) / px, leading: +(parseFloat(c.lineHeight) / px).toFixed(2), stretch: 100, color: `#${rgb}` }; });
  const now = (p) => ({ ...own[p.id], ...set[p.id] }), base = (p) => parseFloat(getComputedStyle(first(p)).fontSize) / now(p).size;
  const round = (n, d = 3) => +n.toFixed(d);
  const rule = (p, size) => { const v = now(p); return [`font-family: ${[...new Set([v.font, 'Helvetica Neue'])].map((f) => `"${f}"`).join(", ")}, Helvetica, Arial, sans-serif`, `font-size: ${v.size === 1 ? size : `calc(${size} * ${round(v.size, 5)})`}`, `font-weight: ${v.weight}`, `letter-spacing: ${v.spacing ? `${round(v.spacing, 4)}em` : 0}`, `line-height: ${v.leading}`, ...(v.font === 'Archivo' ? [`font-stretch: ${v.stretch}%`] : []), `color: ${v.color}`]; };
  const css = () => PARTS.filter((p) => Object.keys(set[p.id] || {}).length).map((p) => `${p.at} { ${rule(p, p.size[0]).join('; ')}; }${p.size[1] ? `\n@media (max-width: 760px) { ${p.at} { ${rule(p, p.size[1])[1]}; } }` : ''}`).join('\n');

  ui.innerHTML = `<style>
    :host { position: absolute; z-index: 9; right: 16px; bottom: 16px; width: 264px; font: 13px/1.3 "Helvetica Neue", Arial, sans-serif; color: #111214; }
    section { background: #fff; border-radius: 16px; box-shadow: 0 0 0 1px rgba(17, 18, 20, .1), 0 16px 40px rgba(17, 18, 20, .16); overflow: hidden; user-select: none; }
    header { display: flex; align-items: center; justify-content: space-between; padding: 8px 8px 8px 16px; cursor: grab; touch-action: none; font-weight: 600; } header:active { cursor: grabbing; }
    button, select, input { font: inherit; color: inherit; } button { border: 0; border-radius: 9px; background: #f0f1f3; padding: 8px 12px; cursor: pointer; } button:hover { background: #e6e8eb; } :focus-visible { outline: 2px solid #7635e0; outline-offset: 1px; }
    main { display: grid; gap: 12px; padding: 4px 16px 16px; } section.shut main { display: none; }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 2px; border-radius: 11px; background: #f0f1f3; } .tabs button { background: none; padding: 7px; } .tabs button[aria-pressed=true] { background: #fff; font-weight: 600; box-shadow: 0 1px 3px rgba(17, 18, 20, .14); }
    label { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 5px 8px; } label[hidden] { display: none; }
    select { grid-column: 1 / -1; width: 100%; padding: 8px; border: 1px solid #d9dce1; border-radius: 9px; background: #fff; }
    input[type=range] { grid-column: 1 / -1; width: 100%; margin: 0; height: 18px; accent-color: #111214; cursor: pointer; }
    .num { display: flex; align-items: center; gap: 3px; color: #5f6269; } .num input { width: 58px; padding: 3px 5px; border: 1px solid #d9dce1; border-radius: 7px; text-align: right; color: #111214; font-variant-numeric: tabular-nums; } .num i { width: 14px; font-style: normal; }
    input[type=color] { width: 44px; height: 26px; padding: 2px; border: 1px solid #d9dce1; border-radius: 7px; background: #fff; cursor: pointer; }
    footer { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .go { background: #111214; color: #fff; } .go:hover { background: #2b2d31; }
  </style><section aria-label="Note type"><header><span>Note type</span><button type="button" data-do="fold" aria-expanded="true">Hide</button></header><main>
    <div class="tabs">${PARTS.map((p) => `<button type="button" data-part="${p.id}">${p.name}</button>`).join('')}</div>
    <label>Font<select data-k="font">${FONTS.map((f) => `<option>${f}</option>`).join('')}</select></label>
    ${SLIDERS.map(([k, t, a, b, s, u]) => `<label data-row="${k}">${t}<span class="num"><input type="number" data-k="${k}" min="${a}" max="${b}" step="${s}" aria-label="${t}" /><i>${u}</i></span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}" aria-label="${t} slider" /></label>`).join('')}
    <label>Colour<input type="color" data-k="color" /></label>
    <footer><button type="button" data-do="reset">Reset</button><button type="button" class="go" data-do="copy">Copy CSS</button></footer></main></section>`;

  // the sliders are in px, as in Figma, at the window's present width
  const shown = (k, v) => (k === 'size' ? base(on) * v.size : k === 'spacing' ? base(on) * v.size * v.spacing : v[k]);
  function show(skip) {
    style.textContent = css(); const v = now(on);
    ui.querySelectorAll('[data-k]').forEach((e) => { if (e === skip) return; const k = e.dataset.k, x = shown(k, v); e.value = typeof x === 'number' ? round(x, 2) : x; });
    ui.querySelectorAll('[data-part]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.part === on.id)); $('[data-row=stretch]').hidden = v.font !== 'Archivo';
  }
  ui.addEventListener('input', (e) => {
    const k = e.target.dataset.k; if (!k) return; let x = e.target.value;
    if (k !== 'font' && k !== 'color') { x = parseFloat(x); if (!Number.isFinite(x) || (k !== 'spacing' && x <= 0)) return; if (k === 'size') x /= base(on); if (k === 'spacing') x /= base(on) * now(on).size; }
    (set[on.id] ||= {})[k] = x; localStorage.setItem(KEY, JSON.stringify(set)); show(e.target);
  });
  ui.addEventListener('change', () => show());
  ui.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.part) { on = PARTS.find((p) => p.id === b.dataset.part); show(); }
    if (b.dataset.do === 'fold') { const shut = $('section').classList.toggle('shut'); b.textContent = shut ? 'Show' : 'Hide'; b.setAttribute('aria-expanded', !shut); }
    if (b.dataset.do === 'reset') { delete set[on.id]; localStorage.setItem(KEY, JSON.stringify(set)); show(); }
    if (b.dataset.do === 'copy') { const t = css() || '/* nothing changed yet */'; let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = Object.assign(document.createElement('textarea'), { value: t }); ui.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } b.textContent = ok ? 'Copied' : 'Couldn’t copy'; setTimeout(() => (b.textContent = 'Copy CSS'), 1400); }
  });
  // it can be dragged out of the way by its top bar
  const bar = $('header'); let from = null, x = 0, y = 0;
  bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; from = [e.clientX - x, e.clientY - y]; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', (e) => { if (!from) return; const r = host.getBoundingClientRect(), nx = e.clientX - from[0], ny = e.clientY - from[1]; x += Math.min(innerWidth - 60 - r.left, Math.max(60 - r.right, nx - x)); y += Math.min(innerHeight - 44 - r.top, Math.max(-r.top, ny - y)); host.style.translate = `${x}px ${y}px`; });
  ['pointerup', 'pointercancel'].forEach((n) => bar.addEventListener(n, () => { from = null; }));
  // typing in it isn't for the page
  host.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const sized = () => show(); addEventListener('resize', sized); small.addEventListener('change', sized);
  document.head.append(style); home.append(host); show();
  return () => { removeEventListener('resize', sized); small.removeEventListener('change', sized); style.remove(); host.remove(); };
}
