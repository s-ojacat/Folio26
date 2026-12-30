// "The rest followed the same pattern": the trackers that have no numbers of their own. There are three ways to show them, to choose from:
// 1 · a rail of phones that moves on one at a time, 2 · one phone that turns over, with the four coins around it, 3 · every tracker in one row, with the numbers we have.
// The switch between them only shows on this computer. Readers get FIRST. In 1 and 2 the scroll only picks which tracker is on.
import { pieces } from './reveal.js';
import { flipper } from './grew.js';
const FIRST = 1, LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), T = 'equity/trackers/phone-';
// [name, what you see there, its picture and coin]
const APPS = [
  ['Gold', 'Every gram you own, sorted by purity', 'gold'],
  ['US stocks', 'All your US brokers, in dollars or rupees', 'us-stocks'],
  ['PPF', 'What you’ve put in this year, and the interest it earned', 'ppf'],
  ['PMS', 'Every portfolio manager, under one total', 'pms'],
];
const MEASURED = [['Savings accounts', '+115%', 'savings'], ['Bonds', '+208.8%', 'bonds'], ['Deposits', '+3%', 'deposits']];

export function more(img, HERE) {
  const top = (h) => `<p class="eq-tag">More trackers</p><h2>${h}</h2>`, phone = ([name, , n]) => img(T + n, `The ${name} tracker`);
  const coin = (n) => `<img src="${HERE}equity/coins/air-${n}.webp" alt="" width="640" height="640" decoding="async" />`;
  const bars = `<nav aria-label="More trackers">${APPS.map(([n]) => `<button type="button" data-go aria-label="${n}"><i></i></button>`).join('')}</nav>`;
  const rail = `<div class="mo-text">${top('The rest followed<br /> the same pattern')}<div class="mo-says">${APPS.map(([n, t]) => `<div data-on><h3>${n}</h3><p>${t}</p></div>`).join('')}</div>${bars}</div>
    <div class="mo-rail"><div>${APPS.map((a) => `<figure data-on>${phone(a)}</figure>`).join('')}</div></div>`;
  const coins = `${top('The rest followed<br class="sm" /> the same pattern')}<div class="mo-ring"><div class="gr-flip"><div>${APPS.map(phone).join('')}</div></div>${APPS.map(([n, t, c]) => `<button type="button" data-go data-on>${coin(c)}<span><b>${n}</b><small>${t}</small></span></button>`).join('')}</div>`;
  const row = `${top('Seven trackers,<br class="sm" /> one way to read them')}<div class="mo-row">${MEASURED.map(([n, up, p]) => `<figure data-in><b>${up}</b>${phone([n, , p])}<figcaption>${n}</figcaption></figure>`).join('')}<div class="mo-new"><b>+30%<small>together</small></b>${APPS.map((a) => `<figure data-in>${phone(a)}<figcaption>${a[0]}</figcaption></figure>`).join('')}</div></div><p class="mo-note">More people using them each month</p>`;
  return `<section class="mo" data-more data-v="${FIRST}"><div class="eq-pin">${[rail, coins, row].map((h, i) => `<div class="mo-v mo-${i + 1}"${i + 1 === FIRST ? '' : ' hidden'}>${h}</div>`).join('')}
    ${LOCAL ? `<div class="us-pick" role="group" aria-label="Versions of this section">${[1, 2, 3].map((n) => `<button type="button" aria-pressed="${n === FIRST}">${n}</button>`).join('')}</div>` : ''}</div></section>`;
}

export function mountMore(root, scroller, reduce) {
  const sec = root.querySelector('[data-more]'), all = [...sec.querySelectorAll('.mo-v')], picks = [...sec.querySelectorAll('.us-pick button')], track = sec.querySelector('.mo-rail > div'), turn = flipper(sec.querySelector('.gr-flip > div'), reduce);
  const sets = all.map((v) => [...v.querySelectorAll('[data-on]')]), gos = all.map((v) => [...v.querySelectorAll('[data-go]')]);
  let at = -1, shown = FIRST;
  function show(i) {
    if (i === at) return; const from = at; at = i;
    sets.forEach((l) => l.forEach((e) => { const n = l.filter((o) => o.tagName === e.tagName).indexOf(e); e.classList.toggle('on', n === i); e.classList.toggle('gone', n < i); }));
    gos.forEach((l) => l.forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-current', n === i ? 'step' : 'false'); }));
    track.style.setProperty('--i', i); turn(from, i);
  }
  const place = (f) => scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * f, behavior: 'smooth' });
  gos.forEach((l) => l.forEach((b, i) => b.addEventListener('click', () => (reduce ? show(i) : place((i + .5) / APPS.length)))));
  function pick(n, jump) {
    shown = n; sec.dataset.v = n; all.forEach((e, i) => { e.hidden = i + 1 !== n; }); picks.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n)); if (LOCAL) sessionStorage.setItem('more', n);
    if (jump) scroller.scrollTop = sec.offsetTop;
  }
  picks.forEach((b, i) => b.addEventListener('click', () => pick(i + 1, true)));
  if (!reduce) all.forEach((v) => { pieces(v.querySelector('.eq-tag'), 0); pieces(v.querySelector('h2'), 30); });
  const see = new IntersectionObserver(([e]) => all.forEach((v) => v.querySelectorAll('.eq-tag, h2').forEach((t) => t.classList.toggle('in', e.isIntersecting))), { root: scroller, rootMargin: '-45% 0px -45% 0px' }); see.observe(sec);
  const kept = LOCAL && +sessionStorage.getItem('more'); if (kept) pick(kept); show(0);
  return { tick(q) { if (q !== null && shown < 3) show(Math.min(APPS.length - 1, Math.floor(q * APPS.length))); }, stop: () => see.disconnect() };
}
