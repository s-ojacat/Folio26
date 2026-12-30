// "The problem": the headline, then one phone that walks through the old app, one problem at a time. The scroll picks the problem; its clip then plays once by itself
// and stays on its last frame, which is where the next one starts, so it's one visit to the app: Stocks → All Brokers → Zerodha → back.
// The layout is "What we changed"'s (.ch in equity.css).
import { pieces } from './reveal.js';

const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => 1 - (1 - t) ** 4;
const go = (t, a, b) => inOut(part(t, a, b)), press = (t, at) => Math.sin(Math.PI * part(t, at, at + 460));

const POINTS = [
  ['Stocks lived<br />in two tabs', 'So you never saw one total'],
  ['All Brokers was<br />just a list', 'A name and an amount, and little reason to open it again'],
  ['Open a broker,<br />get another list', 'Only the stocks you held there, and nothing else'],
  ['Nothing brought<br />you back', 'No analytics, so there was nothing new to learn about your money'],
];
// how long each clip is, and the frame that says the most when nothing moves
const LONG = [6100, 3700, 3900, 2300], STILL = [4800, 1100, 2600, 2300], HEAD = .13;
// what lifts off the screen: left, top, width, height in % of the phone
const TOTAL = [5.5, 17.6, 54, 8.8], ROWS = [[6.6, 47.5, 87, 9.7], [6.6, 57.6, 87, 9.7]], LIST = [5, 32.6, 90, 37.2];

export function problem(img, A) {
  const S = 's19-phone-indstocks', B = 's19-phone-allbrokers', L2 = 'equity/old-zerodha', src = (n) => img(n, '').match(/src="([^"]+)/)[1];
  const lift = (n, [l, t, w, h]) => `<i class="cl-lift" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><img src="${src(n)}" alt="" style="width:${1e4 / w}%;left:${-100 * l / w}%;top:${-100 * t / h}%" /></i>`;
  return `<section class="ch pb" data-problem><div class="eq-pin">
    <div class="gr-head on"><p class="eq-tag">The problem</p><h2>Your stocks were<br /> all over the place</h2></div>
    <div class="ch-say"><p class="eq-tag">The problem</p><div>${POINTS.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join('')}</div>
      <nav aria-label="The problem">${POINTS.map(([h]) => `<button type="button" aria-label="${h.replace('<br />', ' ')}"><i></i></button>`).join('')}</nav></div>
    <div class="ch-stage"><div class="ch-cam"><div class="ch-phone">${img(S, 'The old app: the Stocks tab counts only what was bought on INDmoney, and everything else is in another tab, All Brokers')}
      <div class="cl-slide"><div>${img(S, '')}${img(B, '')}</div></div><i class="pb-dim"></i>
      <i class="cl-empty">No analytics here</i>${lift(S, TOTAL)}${ROWS.map((r) => lift(B, r)).join('')}
      ${img(L2, '', 'pb-in')}<i class="pb-dim"></i>${lift(L2, LIST)}<i class="ch-tap"></i>
      <p class="cl-chip">Bought on INDmoney</p><p class="cl-chip">Bought anywhere else</p></div></div></div></div></section>`;
}

export function mountProblem(root, scroller, reduce) {
  const sec = root.querySelector('[data-problem]'), $ = (s) => sec.querySelector(s), $$ = (s) => [...sec.querySelectorAll(s)];
  const say = $('.ch-say'), says = $$('.ch-say > div > div'), bars = $$('nav button'), phone = $('.ch-phone'), slide = $('.cl-slide > div'), [dim, dim2] = $$('.pb-dim'), empty = $('.cl-empty'), [total, row1, row2, list] = $$('.cl-lift'), l2 = $('.pb-in'), tap = $('.ch-tap'), chips = $$('.cl-chip');
  if (!reduce) { say.querySelectorAll('h2').forEach((h) => pieces(h, 30)); say.querySelectorAll('h2 + p').forEach((t) => pieces(t, 180)); }
  let at = -1, t = 0, last = 0, open = reduce;

  // one frame of clip i, t ms in
  function pose(i, t) {
    const up = (e, a, b, big) => { const k = i < 0 ? 0 : go(t, a, a + 380) * (1 - go(t, b, b + 340)); e.style.opacity = +(k > 0); e.style.transform = `scale(${(1 + big * k).toFixed(4)})`; e.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, ${(.26 * k).toFixed(3)}), 0 22px 44px -8px rgba(0, 0, 0, ${(.7 * k).toFixed(3)})`; return k; };
    const chip = (e, a, b) => { const k = out(part(t, a, a + 420)); e.style.opacity = (k * (1 - part(t, b, b + 240))).toFixed(3); e.style.transform = `translateY(${((1 - k) * 18).toFixed(2)}px)`; };
    const never = 1e6, hit = (x, y, when) => { const k = press(t, when); tap.style.opacity = k.toFixed(3); tap.style.left = `${x}%`; tap.style.top = `${y}%`; tap.style.scale = (1.25 - .35 * k).toFixed(3); };
    let tab = 1, page = 0, box = 0, d = 0, d2 = 0;
    // Stocks: its total. A tap on the other tab, and there's the rest
    d += up(total, i === 0 ? 500 : never, 2300, .17); chip(chips[0], i === 0 ? 700 : never, 2250);
    const rows = i === 0 ? [[3900, 5650], [4000, 5650]] : i === 1 ? [[450, 1750], [1950, 3250]] : [[never, never], [never, never]];
    d += Math.max(up(row1, ...rows[0], i ? .15 : .08), up(row2, ...rows[1], i ? .15 : .08)); chip(chips[1], i === 0 ? 4050 : never, 5600);
    if (i === 0) { tab = go(t, 2960, 3560); hit(81.5, 14.1, 2660); }
    if (i === 1) hit(0, 0, never);
    // Zerodha opens, and it's a list again
    if (i === 2) { hit(50, 52.4, 450); page = out(part(t, 740, 1400)); }
    d2 += up(list, i === 2 ? 1750 : never, 3500, .06);
    // and back out of it: most of the page is empty
    if (i === 3) { hit(9, 10.2, 350); page = 1 - go(t, 640, 1180); box = out(part(t, 1450, 2000)); }
    slide.style.transform = `translateX(${(-100 * tab).toFixed(2)}%)`; dim.style.opacity = Math.min(.5, .5 * d + .4 * page).toFixed(3); dim2.style.opacity = (.5 * d2).toFixed(3);
    empty.style.opacity = box.toFixed(3); empty.style.transform = `scale(${mix(.94, 1, box).toFixed(4)})`;
    const x = 100 * (1 - page); l2.style.opacity = +(page > 0); l2.style.transform = `translateX(${x.toFixed(2)}%)`; l2.style.clipPath = x > .05 ? `inset(1.6% ${Math.max(3.8, x + 3.8).toFixed(2)}% 1.6% 3.8% round 12cqw)` : '';
    bars.forEach((b, n) => (b.firstElementChild.style.transform = `scaleX(${n < i ? 1 : n > i ? 0 : part(t, 0, LONG[i]).toFixed(4)})`));
  }
  function pick(i) {
    if (i === at) return; const follows = i === at + 1 && (at < 0 || t >= LONG[at]); at = i; t = 0;
    says.forEach((e, n) => e.classList.toggle('on', n === i)); bars.forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false'));
    if (!follows && !reduce) phone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });      // it didn't get to the end of the last one, or you're going back
  }
  // the headline first, then the phone
  function start(yes) { if (yes === open && sec.classList.contains('go') === yes) return; open = yes; sec.classList.toggle('go', yes); say.classList.toggle('in', yes); $('.gr-head').classList.toggle('on', !yes || reduce); if (!yes) { at = -1; t = 0; pose(0, 0); says.forEach((e) => e.classList.remove('on')); } }
  const step = (1 - HEAD) / POINTS.length;
  bars.forEach((b, i) => b.addEventListener('click', () => { if (reduce) { pick(i); pose(i, STILL[i]); } else scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (HEAD + step * (i + .5)), behavior: 'smooth' }); }));
  start(reduce); if (reduce) { pick(0); pose(0, STILL[0]); }
  return {
    pose, start,
    // q is how far through the section you are, or null when it's off screen
    tick(ms, q) {
      const dt = Math.min(50, ms - last); last = ms; if (q === null) return;
      if (q < HEAD) { start(false); return; }
      const fresh = !open; start(true); pick(Math.min(POINTS.length - 1, Math.floor((q - HEAD) / step))); if (fresh) t = -500;      // (it waits for the phone to come up)
      t = Math.min(LONG[at], t + dt); pose(at, t);
    },
  };
}
