// V12 · two new orders for the work cards, on top of the ones in index.html. Everything the cards do stays: out of their icons, the pile, the deal, the roll of INDmoney's number,
// Zepto's page scrolling in the phone, Zee5's strip. '2': name, product, result, all on the card. '5': the product as big as it goes, with the result on it in liquid glass.
// Both let the project's own things out when you point at a card (style.css places them). While we're choosing, ?cards=2 or 5 picks one, and so does the little switch (not on the live site)
import { cutGlass } from './glass.js';
const COIN = '../v6/equity/coins/air-', FOOD = '../zepto-cafe/assets/food/', LOOK = '../zee5/assets/';
const OUT = { wealth: ['gold', 'us-stocks', 'equity', 'mutual-funds'].map((n) => [`${COIN}${n}.webp`]), cafe: ['coffee', 'croissant', 'pizza', 'samosa'].map((n) => [`${FOOD}${n}.webp`]), zee: [['choker', '1,899'], ['achkan', '6,999'], ['jacket', '7,499'], ['plum-angrakha', '8,999']].map(([n, p]) => [`${LOOK}${n}.jpg`, `₹${p}`]) };
const SAY = { wealth: 'Eight trackers in one NetWorth View', cafe: 'A revamp for ten-minute delivery', zee: 'Shopping from inside the show' };
const root = document.documentElement, cards = [...document.querySelectorAll('.deck .card[data-case]')], MODES = [['', 'Cards now'], ['2', 'Name first'], ['5', 'Product first']];

const parts = cards.map((el) => {
  const id = el.dataset.case, turn = el.querySelector('.card__turn'), words = el.querySelector('.card__words'), line = words.querySelector('p'), metric = el.querySelector('.card__metric');
  const out = Object.assign(document.createElement('div'), { className: 'card__out' }); out.setAttribute('aria-hidden', 'true');
  out.innerHTML = OUT[id].map(([src, price], i) => `<i style="--i: ${i}"><span${price ? ' class="is-look"' : ''}><img src="${src}" alt="" decoding="async" />${price ? `<b>${price}</b>` : ''}</span></i>`).join('');
  const cut = cutGlass(metric); let was = '';
  new ResizeObserver(() => { const w = metric.offsetWidth, h = metric.offsetHeight; if (root.dataset.cards !== '5' || !w || was === `${w} ${h}`) return; was = `${w} ${h}`; const r = h * .34; cut(`M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`, w, h, h * .5); }).observe(metric);
  return { el, id, turn, words, metric, line, said: line.textContent, out, front: el.querySelector('.card__front') };
});

export function order(mode) {
  if (mode) root.dataset.cards = mode; else delete root.dataset.cards;
  for (const c of parts) {
    (mode === '2' ? c.front : c.el).append(c.words); c.line.textContent = mode ? SAY[c.id] : c.said;      // (in '2' the name is on the card itself, so it's there from the pile on)
    if (mode) c.turn.append(c.out); else c.out.remove();
    c.front.querySelector('.card__phone')[mode ? 'after' : 'before'](c.metric);      // (the result goes over the phone)
  }
  dispatchEvent(new Event('resize'));
}

if (!('live' in root.dataset)) {
  const now = new URLSearchParams(location.search).get('cards') || '', bar = Object.assign(document.createElement('div'), { className: 'try' });
  const pick = (m, first) => { order(m); [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', MODES[i][0] === m)); if (!first) { const u = new URL(location); if (m) u.searchParams.set('cards', m); else u.searchParams.delete('cards'); history.replaceState(history.state, '', u); } };
  bar.append(...MODES.map(([m, t]) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t }); b.addEventListener('click', () => pick(m)); return b; }));
  document.body.append(bar); pick(MODES.some(([m]) => m === now) ? now : '', true);
}
