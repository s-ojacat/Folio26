// V12 · how the work cards are laid out, on top of what's in index.html: a poster, with the name first and everything on the card. Everything the cards do stays: out of their icons, the pile, the deal,
// the roll of INDmoney's number, Zepto's page scrolling in the phone, Zee5's strip. It lets the project's own things out when you point at a card. style.css draws it.
const COIN = '../v6/equity/coins/air-', FOOD = '../zepto-cafe/assets/food/', LOOK = '../zee5/assets/';
const OUT = { wealth: ['gold', 'us-stocks', 'equity', 'mutual-funds'].map((n) => [`${COIN}${n}.webp`]), cafe: ['coffee', 'croissant', 'pizza', 'samosa'].map((n) => [`${FOOD}${n}.webp`]), zee: [['choker', '1,899'], ['achkan', '6,999'], ['jacket', '7,499'], ['plum-angrakha', '8,999']].map(([n, p]) => [`${LOOK}${n}.jpg`, `₹${p}`]) };
const SAY = { wealth: 'All investments in one place', cafe: 'A revamp for ten-minute delivery', zee: 'Shop the looks as you watch' };
const root = document.documentElement, cards = [...document.querySelectorAll('.deck .card[data-case]')];
// each one's name, its shape (width / height, then on a phone), whether its name is on the card, how far its phone comes out over the top (as a share of the width), and whether it takes all the room there is
export const KINDS = {
  '2d': ['Poster', .7, .66, true, 0],
};

root.dataset.cards = '2d';
for (const el of cards) {
  const id = el.dataset.case, words = el.querySelector('.card__words'), front = el.querySelector('.card__front');
  const out = Object.assign(document.createElement('div'), { className: 'card__out' }); out.setAttribute('aria-hidden', 'true');
  out.innerHTML = OUT[id].map(([src, price], i) => `<i style="--i: ${i}"><span${price ? ' class="is-look"' : ''}><img src="${src}" alt="" decoding="async" />${price ? `<b>${price}</b>` : ''}</span></i>`).join('');
  front.append(words); words.querySelector('p').textContent = SAY[id];      // (the name is on the card itself, so it's there from the pile on)
  el.querySelector('.card__turn').append(out); front.querySelector('.card__phone').after(el.querySelector('.card__metric'));      // (the result goes over the phone)
}

// while we're choosing: what comes out is in front of the phone, or behind it (?out=behind)
const now = () => new URLSearchParams(location.search).get('out') === 'behind' ? 'behind' : 'front', bar = Object.assign(document.createElement('div'), { className: 'try' });
const put = (way) => {
  root.dataset.out = way; for (const el of cards) { const out = el.querySelector('.card__out'); if (way === 'behind') el.querySelector('.card__front .card__phone').before(out); else el.querySelector('.card__turn').append(out); }
  bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.value === way));
};
bar.innerHTML = '<span>Pieces</span><button type="button" value="front">In front</button><button type="button" value="behind">Behind the phone</button>';
bar.addEventListener('click', (e) => { const way = e.target.value; if (!way) return; put(way); const u = new URL(location); if (way === 'behind') u.searchParams.set('out', way); else u.searchParams.delete('out'); history.replaceState(history.state, '', u); });
document.body.append(bar); put(now());
