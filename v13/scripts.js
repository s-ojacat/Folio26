// V13 · other scripts for the name and "Like my work?", to choose from (only here, not on the live site). All of them are open fonts, from Google Fonts.
// Each is brought to the same width and the same line as the first one, so what's left to compare is the writing.
// [name, how much bigger or smaller than that, and "i'm": where it starts (from the left and the top of the S, in the name's em), its size, how far it's turned, and how far the first name keeps clear of her]
const SCRIPTS = {
  1: ['Pinyon Script', 1, [-0.15, 0.35, 0.25, -36], 18], 2: ['Monsieur La Doulaise', 1, [0.2, 0.42, 0.26, -34], 26], 3: ['Ballet', 1, [-0.03, 0.36, 0.25, -38], 8], 4: ['Imperial Script', 1, [-0.02, 0.35, 0.25, -40], 8], 5: ['Great Vibes', 1, [0.1, 0.42, 0.25, -40], 40],
  6: ['Mrs Saint Delafield', 1, [0.2, 0.42, 0.28, -34], 16], 7: ['Herr Von Muellerhoff', 1, [0.2, 0.46, 0.3, -44], 16], 8: ['Miss Fajardose', 1, [-0.12, 0.44, 0.28, -40], 16], 9: ['Luxurious Script', 1, [-0.12, 0.36, 0.25, -46], 14], 10: ['WindSong', 1, [-0.02, 0.3, 0.32, -36], 52],
};
const root = document.documentElement, FIRST = 'Sloop Script', now = new URLSearchParams(location.search).get('script') || '', g = document.createElement('canvas').getContext('2d');
const load = (f) => document.fonts.load(`100px "${f}"`), ink = (t) => { const m = g.measureText(t); return m.actualBoundingBoxLeft + m.actualBoundingBoxRight; };
const size = (f) => { g.font = `100px "${f}"`; const m = g.measureText('S'), a = m.fontBoundingBoxAscent / 100, d = m.fontBoundingBoxDescent / 100; return { name: ink('Saksham') + ink('Jamwal'), ask: ink('Like my work?'), line: .5 + (a - d) / 2, left: -m.actualBoundingBoxLeft / 100, top: m.actualBoundingBoxAscent / 100 }; };      // (line: where the letters stand, from the top of a line one em high)
let sheet = null;
async function write(n) {
  if (!SCRIPTS[n]) { delete root.dataset.script; await load(FIRST); return; }
  sheet ||= new Promise((done) => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${Object.values(SCRIPTS).map(([f]) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=block` }); l.onload = l.onerror = done; document.head.append(l); }); await sheet;
  const [f, more, [x, y, small, turn], clear] = SCRIPTS[n]; await Promise.all([load(FIRST), load(f)]); const a = size(FIRST), b = size(f), fit = a.name / b.name * more, ask = a.ask / b.ask * more;
  const set = { script: `"${f}"`, fit, low: a.line - b.line * fit, ask, 'ask-low': a.line - .636 - (.9 + b.line) * ask, 'im-x': b.left + x, 'im-y': b.line - b.top + y, 'im-size': small, 'im-turn': `${turn}deg`, clear: `${-clear}px` };
  for (const k in set) root.style.setProperty(`--${k}`, typeof set[k] === 'number' ? set[k].toFixed(4) : set[k]); root.dataset.script = n;
}
export const written = write(now).catch((e) => console.warn('V13: no script', e));

if (!('live' in root.dataset)) {
  const bar = Object.assign(document.createElement('div'), { className: 'try try--script' }), all = []; let last = 0;
  const pick = async (n) => { const mine = ++last; all.forEach(([k, b]) => b.setAttribute('aria-pressed', k === n)); bar.dataset.now = SCRIPTS[n]?.[0] || `${FIRST} (now)`; if (mine > 1) { const u = new URL(location); if (n) u.searchParams.set('script', n); else u.searchParams.delete('script'); history.replaceState(history.state, '', u); await write(n); } };
  bar.append(Object.assign(document.createElement('span'), { textContent: 'Name font' }));
  for (const n of ['', ...Object.keys(SCRIPTS)]) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: n || 'Now', title: SCRIPTS[n]?.[0] || FIRST }); b.setAttribute('aria-label', b.title); b.addEventListener('click', () => pick(n)); all.push([n, b]); bar.append(b); }
  document.body.append(bar); pick(now in SCRIPTS ? now : '');
}
