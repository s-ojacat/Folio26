// V12 · how the work cards are laid out, on top of what's in index.html: a poster, with the name first and everything on the card. Everything the cards do stays: out of their icons, the pile, the deal,
// the roll of INDmoney's number, Zepto's page scrolling in the phone, Zee5's strip. It lets the project's own things out when you point at a card. style.css draws it.
import { player, pop } from '../zee5/zee.js';
const COIN = '../v6/equity/coins/air-', FOOD = '../zepto-cafe/assets/food/', LOOK = '../zee5/assets/';
const OUT = { wealth: ['gold', 'us-stocks', 'equity', 'mutual-funds'].map((n) => [`${COIN}${n}.webp`]), cafe: ['coffee', 'croissant', 'pizza', 'samosa'].map((n) => [`${FOOD}${n}.webp`]), zee: [['shop-velvet-jacket', '7,499'], ['shop-pearl-haar', '1,899']].map(([n, p]) => [`${LOOK}${n}.jpg`, `₹${p}`]) };
const SAY = { wealth: 'All investments in one place', cafe: 'Revamping 10 min food delivery', zee: 'Shop the looks as you watch' };
const root = document.documentElement, cards = [...document.querySelectorAll('.deck .card[data-case]')];
// each one's name, its shape (width / height, then on a phone), whether its name is on the card, how far its phone comes out over the top (as a share of the width), and whether it takes all the room there is
export const KINDS = {
  '2d': ['Poster', .7, .66, true, 0],
};

root.dataset.cards = '2d';
// Zee5's phone is the finished player from the case study, with the show playing in it while you can see it. Point at the card, and the banner comes up over it
const tv = document.querySelector('.zee-now'); tv.setAttribute('role', 'img'); tv.setAttribute('aria-label', 'ZEE5 playing Taj, with an Explore the Look button on the video');
tv.innerHTML = `<div class="zee-app eq zc zv"><div class="zc-phone"><div class="zc-screen">${player}</div><img class="zc-frame" src="../zepto-cafe/assets/frame.webp" alt="" width="756" height="1564" decoding="async" /></div></div><div class="zee-pop eq zv">${pop}</div>`;
const film = tv.querySelector('video'); film.muted = true; film.preload = 'none'; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver(([e]) => { tv.querySelector('.za-video').classList.toggle('is-on', e.isIntersecting); if (e.isIntersecting) film.play().then(() => film.classList.add('is-on')).catch(() => {}); else film.pause(); }, { threshold: .3 }).observe(tv);
for (const el of cards) {
  const id = el.dataset.case, words = el.querySelector('.card__words'), front = el.querySelector('.card__front');
  const out = Object.assign(document.createElement('div'), { className: 'card__out' }); out.setAttribute('aria-hidden', 'true');
  out.innerHTML = OUT[id].map(([src, price], i) => `<i style="--i: ${i}"><span${price ? ' class="is-look"' : ''}><img src="${src}" alt="" decoding="async" />${price ? `<b>${price}</b>` : ''}</span></i>`).join('');
  front.append(words); words.querySelector('p').textContent = SAY[id];      // (the name is on the card itself, so it's there from the pile on)
  const phone = front.querySelector('.card__phone'); phone.before(out); phone.after(el.querySelector('.card__metric'));      // (what comes out stays behind the phone, and the result goes over it)
}

// while we're choosing: how the "Explore the Look" nudge moves on the Zee5 video (?nudge=)
const NUDGES = { now: 'Now', fade: 'Fade', slide: 'Slide', once: 'Once', shine: 'Shine', ring: 'Ring' }, asked = new URLSearchParams(location.search).get('nudge'), picks = Object.assign(document.createElement('div'), { className: 'try' });
const nudge = (id) => { root.dataset.nudge = id; picks.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.value === id)); };
picks.innerHTML = `<span>Nudge</span>${Object.entries(NUDGES).map(([id, say]) => `<button type="button" value="${id}">${say}</button>`).join('')}`; document.body.append(picks); nudge(asked in NUDGES ? asked : 'slide');
picks.addEventListener('click', (e) => { const id = e.target.value; if (!id) return; root.removeAttribute('data-nudge'); void root.offsetWidth; nudge(id); const u = new URL(location); u.searchParams.set('nudge', id); history.replaceState(history.state, '', u); });
