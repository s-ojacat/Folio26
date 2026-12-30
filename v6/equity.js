// V6 · the INDmoney case study: one tracker (equity), told in short beats. Facts come from the Wealth Tracking deck
// and Saksham's own account. Everything moves with the scroll, so the reader sets the pace.
import { opening } from './opening.js';
import { netWorth, hero } from './networth.js';
import { grew, mountGrew } from './grew.js';
import { more, mountMore } from './more.js';
import { pieces, onSight } from './reveal.js';
import { changed, mountChanged } from './changed.js';
import { insights, mountInsights } from './insights.js';
import { problem, mountProblem } from './problem.js';

// (addresses are from this file, not from the page: V12 shows this case study too)
const HERE = new URL('./', import.meta.url).href, A = new URL('../wealth-tracking/assets/', HERE).href, N = 'equity/';
// real sizes, so nothing on the page jumps while the screens load
const SIZE = { 'equity/trackers/phone-savings': [756, 1564], 'equity/trackers/phone-bonds': [756, 1564], 'equity/trackers/phone-deposits': [756, 1564], 'equity/trackers/phone-gold': [756, 1564], 'equity/trackers/phone-us-stocks': [756, 1564], 'equity/trackers/phone-ppf': [756, 1564], 'equity/trackers/phone-pms': [756, 1564], 'equity/old-zerodha': [652, 1348], 'equity/logo-zerodha': [98, 98], 'equity/logo-groww': [98, 98], 'equity/logo-indmoney': [38, 38], 'equity/analytics-long': [750, 8704], 'equity/holdings-long': [750, 2760], 'equity/family-long': [750, 3610], 'equity/insights': [756, 1564], 'equity/family': [756, 1564], 'equity/gold': [606, 1251], 'equity/one-broker': [756, 1564], 'equity/ppf': [606, 1251], 's19-phone-allbrokers': [652, 1348], 's19-phone-indstocks': [652, 1348], 's23-phone1-dashboard': [756, 1564], 's23-phone2-indstocks': [756, 1564], 's23-phone3-holdings': [756, 1564], 's23-phone4-stock': [756, 1564], 's26-phone1': [677, 1400], 's26-phone2': [677, 1400], 's27-phone1': [677, 1400], 's27-phone2': [677, 1400], 's28-phone1': [677, 1400], 's28-phone2': [677, 1400] };
const img = (n, alt, cls = '') => `<img src="${n.startsWith(N) ? `${HERE}${n}.png` : `${A}${n}@2x.png`}" alt="${alt}" width="${SIZE[n][0]}" height="${SIZE[n][1]}" decoding="async"${cls ? ` class="${cls}"` : ''} />`;

// the smaller numbers under the big one: before, after, unit, and what it is
const FACTS = [[6.4, 9.8, '', 'visits per person a month,<br /> up from 6.4'], [15.7, 18.9, '%', 'opened a broker’s page,<br /> up from 15.7%'], [1.6, .5, '%', 'stopped tracking,<br /> down from 1.6%']];
// the coins are 3D renders from tools/coins.html. The first one is the hero of the story
const COINS = [['Equity', 'equity'], ['US stocks', 'us-stocks'], ['Mutual funds', 'mutual-funds'], ['Banks', 'banks'], ['Bonds', 'bonds'], ['Deposits', 'deposits'], ['EPF', 'epf'], ['NPS', 'nps'], ['PPF', 'ppf'], ['Gold', 'gold'], ['Loans', 'loans'], ['PMS', 'pms']];
// line breaks are set by hand: 'lg' only breaks on wide screens, 'sm' only on phones
const lines = [
  ['The more you have,<br />the easier it is<br class="sm" /> to lose track', '', 'There’s a lot you can own'],
  ['I forgot about my<br />own EPF', 'It’s my retirement fund, and I’d lost sight of it until I tracked it on INDmoney'],
  ['Wealth tracking<br class="sm" /> puts it all<br />in one place', 'INDmoney now tracks ₹5,00,000&nbsp;Cr, for about 2.9M people a month'],
  ['Equity tracking', 'The Indian stocks you own, whichever broker you bought them with', 'Let’s zoom into one'],
];
// a broker's coin, from the same mould as the assets
// (and the equity coin over it, which it starts out as: they have the same outline, so one melts into the other)
const maker = (n) => `<i class="eq-mk">${[`broker-${n}.webp?v=2`, 'equity.webp'].map((f) => `<img src="${HERE}equity/coins/${f}" alt="" width="640" height="640" decoding="async" />`).join('')}</i>`;
const words = (s) => s.split(' ').map((w) => `<span>${w}</span>`).join(' ');

export const equity = () => `<div class="eq">
  <header class="cs-top eq-top"><div class="eq-co"><img src="${HERE}equity/mark-indmoney.svg" alt="" width="64" height="64" />INDmoney</div><h1>Wealth tracking</h1><p class="eq-lead">Everything you own, in one place on INDmoney</p>
    <div class="eq-fan"><div class="eq-turn"><div class="eq-face">${img('s23-phone1-dashboard', 'NetWorth on INDmoney: everything you own under one total, with a list of what it’s made of')}${netWorth(HERE, `${A}s23-phone1-dashboard@2x.png`)}</div></div></div></header>

  <section class="eq-story" data-story><div class="eq-pin">
    <div class="eq-lines">${lines.map(([h, t, over]) => `<div>${over ? `<p class="eq-over">${over}</p>` : ''}<h2>${h}</h2>${t ? `<p>${t}</p>` : ''}</div>`).join('')}</div>
    <div class="eq-coins" aria-hidden="true">${COINS.map(([, f], i) => `<div><i class="eq-coin">${CLOSE.includes(i) ? `<img src="${HERE}equity/coins/${f}.webp" alt="" width="640" height="640" decoding="async" />` : ''}<img src="${HERE}equity/coins/air-${f}.webp" alt="" width="640" height="640" decoding="async" /></i></div>`).join('')}</div>
  </div><img class="eq-drop" src="${HERE}equity/coins/equity.webp" alt="" width="640" height="640" decoding="async" /></section>

  <section class="eq-ways"><div class="eq-pin"><h2>There are two ways<br />to own a stock</h2><p>Some people do both</p>
    <div class="eq-ways__row"><figure>${maker('indmoney')}<figcaption>Buy it on INDmoney</figcaption></figure><figure>${['zerodha', 'groww', 'angel'].map(maker).join('')}<figcaption>Buy it through another broker</figcaption></figure></div></div></section>

  ${problem(img, A)}

  <section class="eq-goal"><p data-words><em>${words('We didn’t just want people to')}</em><br />${words('see their money')}<br /><em>${words('We wanted them to')}</em><br />${words('understand it')}</p></section>

  ${changed(img, HERE)}

  ${insights(img)}

  <section class="eq-result" data-result><div><p class="eq-tag">Impact</p><h2><span data-count>268K</span> people now track their stocks here every month</h2><p>That’s up from 78K, more than three times as many</p></div>
    <div class="eq-dots" aria-hidden="true">${Array.from({ length: 268 }, (_, i) => `<i${i < 78 ? ' class="was"' : ''}></i>`).join('')}</div>
    <ul class="eq-nums">${FACTS.map(([a, b, u, t]) => `<li data-in><b data-to="${a},${b},${u}">${b}${u}</b><span>${t}</span></li>`).join('')}</ul></section>

  ${grew(img)}

  ${more(img, HERE)}
</div>`;

const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), part = (p, a, b) => clamp((p - a) / (b - a));
const STEPS = [.18, .42, .7], READ = [.6, .9, 1.5, .5];   // where each step of the coin story ends, and how many seconds its line stays up at least
const CLOSE = [0, 6];   // equity and EPF each get a close-up, turned to face you
// the coins adrift, in COINS order: where each one is on the stage (fractions) and how wide it looks (% of the stage).
// They are all the same coin, so how wide it looks is how near it is, and that also sets its blur and how far it moves
const WIDE = [[.245, .665, 9.6], [.035, .225, 14.6], [.77, .185, 14], [.015, .7, 21], [.995, .7, 19], [.128, .43, 6.2], [.6, .83, 12], [.79, .6, 4.4], [.215, 1.01, 15.2], [.835, .845, 12], [.4, .92, 7.6], [.935, .33, 7.2]];
const TALL = [[.24, .665, 20], [.05, .23, 28], [.82, .17, 28], [-.01, .82, 42], [1.02, .66, 37], [.3, .33, 12], [.52, .79, 23], [.56, .63, 9], [.27, 1, 29], [.93, .86, 24], [.78, .98, 15], [.64, .315, 13.5]];
const SHARP = [13.5, 26];   // the width at which a coin is in focus, on wide and on tall stages

export function mountEquity(root, scroller, reduce, wait = 0) {
  const live = reduce ? null : hero(root.querySelector('.eq-face'), scroller), endOpening = reduce ? null : opening(root.querySelector('.eq-top'), wait, live);
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const eq = $('.eq'), story = $('[data-story]'), result = $('[data-result]');
  const says = $$('.eq-lines > div'), coins = $$('.eq-coins > div');
  const said = $$('[data-words] span'), goal = $('[data-words]'), dots = $$('.eq-dots i'), count = $('[data-count]'), facts = $$('.eq-nums b').map((e) => [e, ...e.dataset.to.split(',')]);
  let vw, vh, raf = 0, count0 = 0, lit = -1, line = -2;
  eq.classList.toggle('is-still', reduce);
  const size = () => { vw = scroller.clientWidth; vh = scroller.clientHeight; seat(); land(); };
  const pinned = (el, r = el.getBoundingClientRect()) => (r.bottom < 0 || r.top > vh ? null : clamp(-r.top / Math.max(1, r.height - vh)));

  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) story.addEventListener('pointermove', (e) => { eye.tx = e.clientX / vw * 2 - 1; eye.ty = e.clientY / vh * 2 - 1; });

  const news = mountChanged(root, scroller, reduce), changes = $('[data-changed]'), others = mountGrew(root, scroller, reduce), older = $('[data-grew]'), extra = mountMore(root, scroller, reduce), asks = mountInsights(root, scroller, reduce), asked = $('[data-insights]'), before = mountProblem(root, scroller, reduce), was = $('[data-problem]');
  function setLit(n) {
    if (n === lit) return; lit = n;
    dots.forEach((d, i) => d.classList.toggle('on', i < n)); count.textContent = `${n}K`;
  }
  const told = [0, 0, 0, 0]; let at = -1;   // seconds each line has been up, and how far the story had been scrolled
  const eye = { x: 0, y: 0, tx: 0, ty: 0 };   // the pointer moves the camera a little
  // each coin's place on the ring is the one nearest to where it drifts, so they close in without crossing. EPF starts from the middle, so it takes the bottom
  let mid = 0, wide1 = 0, forgetT = 0, ringT = 0, gatherT = 0, slots = [], turned = 0, pace = 0, last = 0, stop = null;
  function seat() {
    // the last line and equity stand in the middle of the screen as one group, the coin right under the words
    const end = says[3], gap = vh * .045; wide1 = vw < 760 ? Math.min(vw * .52, vh * .28) : Math.min(vh * .34, vw * .26);
    const top = Math.max(84, (vh - end.offsetHeight - gap - wide1) / 2 + 12); if (!reduce) end.style.top = `${top - end.parentElement.offsetTop}px`; mid = top + end.offsetHeight + gap + wide1 / 2;
    const map = vw < 760 ? TALL : WIDE, full = Math.PI * 2, at = map.map(([x, y]) => (Math.atan2((y - .47) * 1.35, x - .5) + full) % full), step = full / at.length;
    const line = at.map((a, i) => i).sort((a, b) => at[a] - at[b]), off = line.reduce((t, i, j) => t + at[i] - j * step, 0) / at.length;
    line.forEach((i, j) => (slots[i] = j * step + off));
  }
  // the equity coin doesn't leave with its page: it stays while the next one comes up, and settles where the brokers go. There it splits into four, and each one turns into a broker on its way out
  const drop = $('.eq-drop'), ways = $('.eq-ways'), makers = $$('.eq-mk'); let rest = [0, 0];
  function land() {
    const at = (e) => { let x = 0, y = 0; for (let n = e; n && n !== ways; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x + e.offsetWidth / 2, y + e.offsetHeight / 2]; };
    const pin = ways.firstElementChild.offsetTop; makers.forEach((m) => { const [x, y] = at(m); m.style.setProperty('--from', `${(vw / 2 - x).toFixed(1)}px`); rest = [y - pin, m.offsetWidth]; });
  }
  function dropCoin(r, clock) {
    const gone = r.bottom / vh, go = gone < 1 && gatherT === 1, split = gone <= .004; ways.classList.toggle('in', split || (gone < .5 && !go));
    drop.style.visibility = go && gone > -1.2 ? 'visible' : 'hidden'; drop.classList.toggle('split', split); if (!go) return;
    const k = ease(part(1 - gone, 0, .99)), y = mix(mid + Math.sin(clock * 1.1) * 5 * (1 - k), rest[0], k) + Math.sin(Math.PI * k) * vh * .035;
    coins[0].style.opacity = 0; drop.style.width = `${wide1 * 1.32}px`;
    drop.style.translate = `${(vw / 2 - wide1 * .66).toFixed(1)}px ${(y - Math.max(r.top, -1e6) - wide1 * .66).toFixed(1)}px`; drop.style.rotate = `${(Math.sin(Math.PI * k) * -16).toFixed(2)}deg`; drop.style.setProperty('--fit', mix(1, rest[1] / (wide1 * 1.32), k).toFixed(4));
  }
  function placeCoins(p, clock, enter = 0) {
    const small = vw < 760, map = small ? TALL : WIDE, sharp = SHARP[+small], focal = sharp * vw / 100, unit = coins[0].firstElementChild.offsetWidth, loose = reduce ? 0 : 1;
    // four beats: adrift, EPF, the ring, equity. Scrolling only picks the beat, and each change then plays out by itself, so one scroll is enough
    const dt = Math.min(.1, Math.max(0, clock - last)), beat = p < STEPS[0] ? 0 : p < STEPS[1] ? 1 : p < STEPS[2] ? 2 : 3; last = clock;
    told.forEach((t, i) => { told[i] = beat < i ? 0 : t + (line === i ? dt : 0); });
    const run = (t, yes, secs) => clamp(t + (yes ? dt : -1.4 * dt) / secs);
    if (reduce) forgetT = ringT = 1; else { forgetT = run(forgetT, beat > 0, .7); ringT = run(ringT, beat > 1 || gatherT > .1, 1.05); gatherT = run(gatherT, beat > 2 && ringT > .85, 1.45); }
    const forget = ease(forgetT), ring = ease(ringT), focus = ease(part(gatherT, .55, 1)), big = wide1 / unit, drift = loose * (1 - ring);
    const camera = .16 * part(p, 0, .16) - .5 * enter;   // it moves in as you scroll, so near coins pass by faster than far ones
    // near coins look bigger and sit further out than far ones, so the ring is lifted (even) to keep the headline in the middle of what you see
    // the ring: a circle lying on its back round the headline, seen from slightly above. It always turns by itself
    const full = Math.PI * 2, soft = (t) => (1 - Math.cos(Math.PI * t)) / 2, settle = soft(part(gatherT, 0, .5)), lap = soft(part(gatherT, .04, .78));
    // then equity swings to the front, whichever way is nearer, and the rest finish the lap in single file, each slipping behind it
    pace += ((settle ? 0 : .3 * loose) - pace) * Math.min(1, dt * 4); turned = ring ? turned + pace * dt : 0;
    const live = turned;
    if (!settle) stop = null; else if (stop === null) { const on = ((Math.PI / 2 - slots[0] - live) % full + full) % full; stop = live + (on > 3.7 ? on - full : on); }
    const spin = settle ? mix(live, stop, settle) : live, rx = vw * (small ? .43 : .41), ry = Math.min(vh * (small ? .27 : .3), vw * (small ? .7 : .21)), lean = -.05, wide = vw * (small ? .2 : .118) / unit, even = .2083 * (ry + wide * unit / 2), cos = Math.cos(lean), sin = Math.sin(lean);
    eye.x += (eye.tx - eye.x) * .06; eye.y += (eye.ty - eye.y) * .06;
    let top = 0;
    coins.forEach((c, i) => {
      const coin = c.firstElementChild, own = i === 6, hero = i === 0, far = sharp / map[i][2], k = far / Math.max(.2, far - camera), near = k / far;
      let x = vw / 2 + (map[i][0] - .5) * vw * k + (Math.sin(clock * .42 + i * 1.7) * 9 - eye.x * 26) * near * drift, y = vh * .47 + (map[i][1] - .47) * vh * k + (Math.cos(clock * .5 + i * 2.3) * 11 - eye.y * 20) * near * drift;
      let s = map[i][2] * k * vw / 100 / unit, o = 1, turn = Math.sin(clock * .3 + i * 2.1) * 5 * drift, blur = (near < .68 ? (.68 - near) * .042 : Math.max(0, near - 1.2) * .13) * focal;
      if (own) { x = mix(x, vw * map[i][0], forget); y = mix(y, vh * (map[i][1] - .02), forget); s = mix(s, map[i][2] * 1.4 * vw / 100 / unit, forget); blur *= 1 - forget; }   // it stays where it is and comes into focus
      else { o = mix(1, .42, forget); blur += focal * .085 * forget; }
      const gap = hero ? 0 : ((slots[0] - slots[i]) % full + full) % full, left = gap - full * lap, tuck = hero ? 0 : lap && clamp(1 - left / .55);
      const a = spin + slots[0] - (lap ? Math.max(0, left) : gap), front = Math.sin(a), depth = 1 / (1 - .2 * front), u = Math.cos(a) * rx * depth, v = front * ry * depth - even;
      x = mix(x, vw / 2 + u * cos - v * sin - eye.x * 10 * depth * loose, ring); y = mix(y, vh * (small ? .48 : .47) + u * sin + v * cos - eye.y * 8 * depth * loose, ring);
      s = mix(s, wide * depth, ring); o = mix(o, 1, ring); blur = mix(blur, Math.max(0, .93 - depth) * focal * .1, ring); turn = mix(turn, Math.sin(a + i) * 12, ring);
      x = mix(x, vw / 2, focus); y = mix(y, mid + Math.sin(clock * 1.1) * 5 * loose, focus);
      if (hero) { s = mix(s, big, focus); turn *= 1 - settle; blur *= 1 - settle; }
      else { s *= 1 - .3 * tuck; o *= lap ? 1 - clamp(-left / .25) : 1; }
      c.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; c.style.opacity = o.toFixed(3);
      // the picture is laid out at twice the size, so it stays crisp when a coin comes close. Blur moves in steps, to be redrawn less often
      // equity and EPF flip over to face you: the two pictures swap while the coin is edge-on
      let flip = 1; if (CLOSE.includes(i)) { const pose = part(own ? forget * (1 - ring) : settle, .3, .75); flip = Math.max(.06, Math.abs(Math.cos(pose * Math.PI))); coin.children[0].style.opacity = +(pose >= .5); coin.children[1].style.opacity = +(pose < .5); }
      coin.style.transform = `rotate(${turn.toFixed(2)}deg) scale(${(s / 2 * flip).toFixed(4)}, ${(s / 2).toFixed(4)})`; blur = Math.round(blur * 2) / 2; coin.style.filter = blur ? `blur(${(blur / (s / 2)).toFixed(1)}px)` : '';
      // the headline is at 30: coins on the near side of the ring pass in front of it, the rest behind
      let z = ring > .5 ? Math.round(30 + front * 20) + (front > 0) : own || hero ? 25 : Math.min(24, Math.round(near * 12));
      if (hero) top = z; else if (tuck) z = Math.min(z, top - 1);
      c.style.zIndex = z;
    });
    const now = beat < 2 ? (ringT > .4 ? -1 : beat) : gatherT > .5 ? (beat > 2 ? 3 : -1) : beat < 3 && ringT > .3 ? 2 : -1;   // -1: nothing is said while the coins are on the move
    if (now !== line) { line = now; says.forEach((e, i) => { e.classList.toggle('on', i === now); }); }
  }
  // a hard flick would carry you straight past a step, so the scroll waits at the end of each one until its line has been read.
  // Everything here is pinned, so the wait itself can't be seen. A jump of more than a screen (the End key, a link) goes through
  function hold(r) {
    const long = r.height - vh, p = -r.top / long, from = at; at = p;
    if (p < 0 || p - from > vh * 1.2 / long) return r;
    const i = [...STEPS, 1].findIndex((end, i) => told[i] < READ[i] && from < end && p >= end); if (i < 0) return r;
    at = [...STEPS, 1][i] - .004; scroller.scrollTop += r.top + at * long; return story.getBoundingClientRect();
  }
  // one section at a time: whatever isn't in the middle of the screen is out of focus, and gone by the time the next one has landed
  const slides = [...eq.children].map((el) => ({ el, on: el.querySelector(':scope > .eq-pin') || el, was: -1 })), end = slides.length - 1;
  function focus() {
    const at = slides.map(({ el }) => el.getBoundingClientRect());
    slides.forEach((s, i) => {
      const k = Math.round(Math.max(i ? part(at[i].top / vh, .36, .76) : 0, i < end ? part(at[i].bottom / vh, .64, .24) : 0) * 24) / 24; if (k === s.was) return; s.was = k;
      s.on.style.opacity = k ? (1 - k).toFixed(3) : ''; s.on.style.filter = k && k < 1 ? `blur(${(k * 16).toFixed(1)}px)` : '';
    });
  }
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    let r = story.getBoundingClientRect(); if (!reduce) r = hold(r); let p = pinned(story, r); if (p !== null && !reduce) placeCoins(p, ms / 1000, clamp(r.top / vh)); if (!reduce) dropCoin(r, ms / 1000);
    if (reduce) return; focus();
    r = goal.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) { const k = clamp((vh * .82 - r.top) / (vh * .5)) * said.length; said.forEach((w, i) => (w.style.opacity = mix(.16, 1, clamp(k - i)))); }
    news.tick(ms, pinned(changes)); others.tick(pinned(older)); asks.tick(ms, pinned(asked)); before.tick(ms, pinned(was));
  }

  const setFacts = (k) => facts.forEach(([e, a, b, u]) => { e.textContent = `${mix(+a, +b, k).toFixed(1)}${u}`; });
  // the count runs from 78 to 268 when you reach the section, and a dot lands for every thousand people. It's reset once it's out of sight
  const play = () => { cancelAnimationFrame(count0); setLit(78); setFacts(0); const t0 = performance.now(); (function go(t) { const k = clamp((t - t0) / 1500); setLit(Math.round(mix(78, 268, 1 - (1 - k) ** 2))); setFacts(1 - (1 - clamp((t - t0 - 500) / 1000)) ** 3); if (k < 1) count0 = requestAnimationFrame(go); })(t0); };
  let played = false;
  const arrive = new IntersectionObserver(([e]) => { if (e.isIntersecting && !played) { played = true; play(); } }, { root: scroller, rootMargin: '-55% 0px -44% 0px' });
  const leave = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { played = false; cancelAnimationFrame(count0); setLit(78); setFacts(0); } }, { root: scroller });
  if (!reduce) { arrive.observe(result); leave.observe(result); }
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('in'); seen.unobserve(e.target); }), { root: scroller, threshold: .3 });
  $$('[data-in]').forEach((n) => seen.observe(n));

  // every line of text comes in the same way
  let unsee = () => {};
  if (!reduce) {
    says.forEach((e) => { const over = e.querySelector('.eq-over'); if (over) pieces(over, 0); pieces(e.querySelector('h2'), over ? 70 : 30); e.querySelectorAll('h2 + p').forEach((t) => pieces(t, 220)); });
    unsee = onSight(['.eq-ways', '.eq-result'].flatMap((q) => [[`${q} .eq-tag`, 0], [`${q} h2`, 30], [`${q} h2 + p`, 180]].map(([t, w]) => [$(t), w]).filter(([e]) => e)), scroller);
  }
  size(); document.fonts?.ready.then(size);
  const ro = new ResizeObserver(() => { size(); if (reduce) placeCoins(.62, 0); }); ro.observe(scroller);
  setLit(reduce ? 268 : 78); placeCoins(reduce ? .62 : 0, 0); raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); cancelAnimationFrame(count0); endOpening?.(); live?.stop(); news.stop(); others.stop(); extra.stop(); ro.disconnect(); seen.disconnect(); unsee(); arrive.disconnect(); leave.disconnect(); };
}
