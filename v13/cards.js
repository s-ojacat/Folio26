// V12 · the other order for the work cards, on top of the one in index.html: the poster, with the name first and everything on the card. Everything the cards do stays: out of their icons, the pile, the deal,
// the roll of INDmoney's number, Zepto's page scrolling in the phone, Zee5's strip. It lets the project's own things out when you point at a card. style.css draws it.
// While we're choosing, ?cards=2d shows it, and so does the little switch (not on the live site)
const COIN = '../v6/equity/coins/air-', FOOD = '../zepto-cafe/assets/food/', LOOK = '../zee5/assets/';
const OUT = { wealth: ['gold', 'us-stocks', 'equity', 'mutual-funds'].map((n) => [`${COIN}${n}.webp`]), cafe: ['coffee', 'croissant', 'pizza', 'samosa'].map((n) => [`${FOOD}${n}.webp`]), zee: [['choker', '1,899'], ['achkan', '6,999'], ['jacket', '7,499'], ['plum-angrakha', '8,999']].map(([n, p]) => [`${LOOK}${n}.jpg`, `₹${p}`]) };
const SAY = { wealth: 'All investments in one place', cafe: 'A revamp for ten-minute delivery', zee: 'Shop the looks as you watch' };
const root = document.documentElement, cards = [...document.querySelectorAll('.deck .card[data-case]')];
// each one's name, its shape (width / height, then on a phone), whether its name is on the card, how far its phone comes out over the top (as a share of the width), and whether it takes all the room there is
export const KINDS = {
  '2d': ['Poster', .7, .66, true, 0],
};

const parts = cards.map((el) => {
  const id = el.dataset.case, turn = el.querySelector('.card__turn'), words = el.querySelector('.card__words'), line = words.querySelector('p'), metric = el.querySelector('.card__metric');
  const out = Object.assign(document.createElement('div'), { className: 'card__out' }); out.setAttribute('aria-hidden', 'true');
  out.innerHTML = OUT[id].map(([src, price], i) => `<i style="--i: ${i}"><span${price ? ' class="is-look"' : ''}><img src="${src}" alt="" decoding="async" />${price ? `<b>${price}</b>` : ''}</span></i>`).join('');
  return { el, id, turn, words, metric, line, said: line.textContent, out, front: el.querySelector('.card__front') };
});

export function order(mode) {
  if (mode) root.dataset.cards = mode; else delete root.dataset.cards;
  for (const c of parts) {
    (KINDS[mode]?.[3] ? c.front : c.el).append(c.words); c.line.textContent = mode ? SAY[c.id] : c.said;      // (where the name is on the card itself, it's there from the pile on)
    if (mode) c.turn.append(c.out); else c.out.remove();
    c.front.querySelector('.card__phone')[mode ? 'after' : 'before'](c.metric);      // (the result goes over the phone)
  }
  dispatchEvent(new Event('resize'));
}

if (!('live' in root.dataset)) {
  const now = new URLSearchParams(location.search).get('cards') || '', bar = Object.assign(document.createElement('div'), { className: 'try' }), all = [];
  const pick = (m, first) => { order(m); all.forEach(([k, b]) => b.setAttribute('aria-pressed', k === m)); bar.dataset.now = KINDS[m]?.[0] || 'Cards now'; if (!first) { const u = new URL(location); if (m) u.searchParams.set('cards', m); else u.searchParams.delete('cards'); history.replaceState(history.state, '', u); } };
  const add = (m, text, name) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, title: name }); b.setAttribute('aria-label', name); b.addEventListener('click', () => pick(m)); all.push([m, b]); bar.append(b); };
  add('', 'Now', 'Cards now'); add('2d', 'Poster', 'Poster');
  document.body.append(bar); pick(now in KINDS ? now : '', true);
}
