// V12 · new orders for the work cards, on top of the ones in index.html. Everything the cards do stays: out of their icons, the pile, the deal, the roll of INDmoney's number,
// Zepto's page scrolling in the phone, Zee5's strip. Two families: 2, name first (all of it on the card), and 5, product first (the result on it in liquid glass). style.css draws them.
// All let the project's own things out when you point at a card. While we're choosing, ?cards=2b and so on picks one, and so does the little switch (not on the live site)
import { cutGlass } from './glass.js';
const COIN = '../v6/equity/coins/air-', FOOD = '../zepto-cafe/assets/food/', LOOK = '../zee5/assets/';
const OUT = { wealth: ['gold', 'us-stocks', 'equity', 'mutual-funds'].map((n) => [`${COIN}${n}.webp`]), cafe: ['coffee', 'croissant', 'pizza', 'samosa'].map((n) => [`${FOOD}${n}.webp`]), zee: [['choker', '1,899'], ['achkan', '6,999'], ['jacket', '7,499'], ['plum-angrakha', '8,999']].map(([n, p]) => [`${LOOK}${n}.jpg`, `₹${p}`]) };
const SAY = { wealth: 'Eight trackers in one NetWorth View', cafe: 'A revamp for ten-minute delivery', zee: 'Shopping from inside the show' };
// the poster's things: never in the same place twice running. Each project has its own ways to scatter them, mostly round the top: across and down from the middle of the card, how big (shares of its width), and a turn
const PLACES = {
  wealth: [[[-27, -83, 31, -14], [45, -37, 27, 12], [40, 8, 37, 7], [-45, -14, 29, -8]], [[-44, -33, 35, -12], [25, -85, 27, 14], [45, -12, 36, 9], [-41, 18, 27, -10]], [[41, -40, 33, 12], [-30, -84, 26, -12], [-44, -2, 37, -8], [43, 14, 26, 10]]],
  cafe: [[[32, -83, 35, 10], [-44, -34, 37, -16], [44, -2, 39, 8], [-41, 15, 28, -6]], [[-43, -30, 36, -12], [28, -84, 33, 16], [43, 12, 34, 6], [44, -33, 27, 10]], [[43, -28, 34, 10], [-45, 4, 36, -14], [-28, -84, 32, -9], [42, 15, 29, 8]]],
  zee: [[[-31, -84, 24, -9], [45, -38, 25, 8], [48, -4, 27, 6], [-46, -27, 26, -7]], [[44, -32, 26, 9], [-45, -36, 25, -8], [-48, 0, 26, -6], [27, -86, 23, 8]], [[-48, -12, 26, -8], [26, -85, 24, 7], [47, -24, 27, 8], [-32, -83, 22, -10]]],
};
const root = document.documentElement, cards = [...document.querySelectorAll('.deck .card[data-case]')];
// each one's name, its shape (width / height, then on a phone), whether its name is on the card, how far its phone comes out over the top (as a share of the width), and whether it takes all the room there is
export const KINDS = {
  2: ['Name first', .7, .66, true, 0], '2b': ['Turns to face you', .7, .66, true, 0], '2c': ['Out of the card', .76, .72, true, .17], '2d': ['Poster', .7, .66, true, 0], '2e': ['Poster, roomier', .64, .62, true, 0, true],
  5: ['Product first', .76, .69, false, 0], '5b': ['Glass shelf', .7, .66, true, 0], '5c': ['The card is the screen', .76, .69, false, 0],
};

const parts = cards.map((el) => {
  const id = el.dataset.case, turn = el.querySelector('.card__turn'), words = el.querySelector('.card__words'), line = words.querySelector('p'), metric = el.querySelector('.card__metric');
  const out = Object.assign(document.createElement('div'), { className: 'card__out' }); out.setAttribute('aria-hidden', 'true');
  out.innerHTML = OUT[id].map(([src, price], i) => `<i style="--i: ${i}"><span${price ? ' class="is-look"' : ''}><img src="${src}" alt="" decoding="async" />${price ? `<b>${price}</b>` : ''}</span></i>`).join('');
  const cut = cutGlass(metric); let was = '';
  new ResizeObserver(() => { const w = metric.offsetWidth, h = metric.offsetHeight; if (!root.dataset.cards?.startsWith('5') || !w || was === `${w} ${h}`) return; was = `${w} ${h}`; const r = h * .34; cut(`M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`, w, h, h * .5); }).observe(metric);
  return { el, id, turn, words, metric, line, said: line.textContent, out, front: el.querySelector('.card__front') };
});

const scatter = (c) => { const all = PLACES[c.id], way = all[c.turns = ((c.turns ?? -1) + 1) % all.length]; [...c.out.children].forEach((n, i) => ['--x', '--y', '--s', '--r'].forEach((k, j) => n.style.setProperty(k, way[i][j]))); };
for (const c of parts) c.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && root.dataset.cards === '2e') scatter(c); });

export function order(mode) {
  if (mode) root.dataset.cards = mode; else delete root.dataset.cards;
  for (const c of parts) {
    (KINDS[mode]?.[3] ? c.front : c.el).append(c.words); c.line.textContent = mode ? SAY[c.id] : c.said;      // (where the name is on the card itself, it's there from the pile on)
    if (mode) c.turn.append(c.out); else c.out.remove();
    if (mode === '2e') scatter(c); else [...c.out.children].forEach((n) => ['--x', '--y', '--s', '--r'].forEach((k) => n.style.removeProperty(k)));
    c.front.querySelector('.card__phone')[mode ? 'after' : 'before'](c.metric);      // (the result goes over the phone)
  }
  dispatchEvent(new Event('resize'));
}

if (!('live' in root.dataset)) {
  const now = new URLSearchParams(location.search).get('cards') || '', bar = Object.assign(document.createElement('div'), { className: 'try' }), all = [];
  const pick = (m, first) => { order(m); all.forEach(([k, b]) => b.setAttribute('aria-pressed', k === m)); bar.dataset.now = KINDS[m]?.[0] || 'Cards now'; if (!first) { const u = new URL(location); if (m) u.searchParams.set('cards', m); else u.searchParams.delete('cards'); history.replaceState(history.state, '', u); } };
  const add = (m, text, name) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, title: name }); b.setAttribute('aria-label', name); b.addEventListener('click', () => pick(m)); all.push([m, b]); bar.append(b); }, say = (t) => bar.append(Object.assign(document.createElement('span'), { textContent: t }));
  add('', 'Now', 'Cards now'); for (const [f, t] of [['2', 'Name first'], ['5', 'Product first']]) { say(t); Object.keys(KINDS).filter((m) => m[0] === f).sort().forEach((m, i) => add(m, i + 1, KINDS[m][0])); }
  document.body.append(bar); pick(now in KINDS ? now : '', true);
}
