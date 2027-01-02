// "The problem": the headline, then one phone that walks through the old app, one problem at a time. It's one visit, and nothing ever cuts: a cursor goes from
// one problem to the next by clicking what you'd click (All Brokers, Zerodha, back), and the words on the left change with that click. The scroll only says
// where to go next, whenever it likes and either way: the cursor sets off from wherever it is, and everything on the screen moves on from how it is now.
// The layout is "What we changed"'s (.ch in equity.css).
import { pieces } from './reveal.js';

const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => 1 - (1 - t) ** 4;

const POINTS = [
  ['Stocks lived<br />in two tabs', 'So you never saw one total'],
  ['All Brokers was<br />just a list', 'A name and an amount, and little reason to open it again'],
  ['Open a broker,<br />get another list', 'Only the stocks you held there, and nothing else'],
  ['Nothing brought<br />you back', 'No analytics, so there was nothing new to learn about your money'],
];
const HEAD = .13;
// the three screens, and which one each problem is on
const STOCKS = 0, BROKERS = 1, ZERODHA = 2, HOME = [STOCKS, BROKERS, ZERODHA, BROKERS];
// what lifts off the screen: left, top, width, height in % of the phone
const TOTAL = [5.5, 17.6, 54, 8.8], TAB = [71.2, 12.35, 21.2, 3.75], ROWS = [[6.6, 47.5, 87, 9.7], [6.6, 57.6, 87, 9.7]], LIST = [5, 32.6, 90, 37.2];
// where the cursor clicks to get to a screen (from Zerodha, All Brokers is its back arrow), in % of the phone
const TO = [[10, 15.3], [83, 15.3], [85.5, 53.4]], BACK = [9, 10.3];
// Zerodha's page opens out of its row: its logo and name start where the row has them, this much lower (% of the phone)
const DROP = 42.24;

export function problem(img, A) {
  const S = 's19-phone-indstocks', B = 's19-phone-allbrokers', L2 = 'equity/old-zerodha', src = (n) => img(n, '').match(/src="([^"]+)/)[1];
  const piece = (n, [l, t, w, h], c = 'cl-lift') => `<i class="${c}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><img src="${src(n)}" alt="" style="width:${1e4 / w}%;left:${-100 * l / w}%;top:${-100 * t / h}%" /></i>`, strip = [3.7, 12.2, 92.6, 4.2];
  return `<section class="ch pb" data-problem><div class="eq-pin">
    <div class="gr-head on"><p class="eq-tag">The problem</p><h2>Your stocks were<br /> all over the place</h2></div>
    <div class="ch-say"><p class="eq-tag">The problem</p><div>${POINTS.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join('')}</div>
      <nav aria-label="The problem">${POINTS.map(([h]) => `<button type="button" aria-label="${h.replace('<br />', ' ')}"><i></i></button>`).join('')}</nav></div>
    <div class="ch-stage"><div class="ch-cam"><div class="ch-phone">${img(S, 'The old app: the Stocks tab counts only what was bought on INDmoney, and everything else is in another tab, All Brokers')}
      <div class="cl-slide"><div>${img(S, '')}${img(B, '')}</div></div>${piece(S, strip, 'pb-tabs')}${piece(B, strip, 'pb-tabs')}<i class="pb-foot"></i>${piece(B, [8.2, 88.25, 84.2, 7.6], 'pb-bar')}<i class="pb-dim"></i>
      <i class="cl-empty">No analytics here</i>${piece(S, TOTAL)}${piece(S, TAB)}${ROWS.map((r) => piece(B, r)).join('')}
      ${img(L2, '', 'pb-in')}<i class="pb-dim"></i>${piece(L2, LIST)}<i class="ch-tap"></i>
      <p class="cl-chip">Bought on INDmoney</p><p class="cl-chip">Bought anywhere else</p><div class="pb-cursor" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20"><path d="M2.2 2.2 18 7.9 10.9 10.9 7.9 18Z" /></svg><span>Saksham</span></div></div></div></div></div></section>`;
}

export function mountProblem(root, scroller, reduce) {
  const sec = root.querySelector('[data-problem]'), $ = (s) => sec.querySelector(s), $$ = (s) => [...sec.querySelectorAll(s)];
  const say = $('.ch-say'), says = $$('.ch-say > div > div'), bars = $$('nav button'), slide = $('.cl-slide > div'), [tabs0, tabs1] = $$('.pb-tabs'), [dim, dim2] = $$('.pb-dim'), empty = $('.cl-empty'), lifts = $$('.cl-lift'), page = $('.pb-in'), tap = $('.ch-tap'), chips = $$('.cl-chip'), cursor = $('.pb-cursor'), [arrow, name] = cursor.children;
  if (!reduce) { say.querySelectorAll('h2').forEach((h) => pieces(h, 30)); say.querySelectorAll('h2 + p').forEach((t) => pieces(t, 180)); }

  // everything that moves is a number here, and always sets off from what it is now. That's why nothing can jump
  const now = {}, moves = new Map();
  const to = (name, v, ms = 380, ease = inOut) => { if (!ms) { now[name] = v; moves.delete(name); } else if ((moves.get(name)?.to ?? now[name]) !== v) moves.set(name, { from: now[name], to: v, ms, ease, t: 0 }); };
  const LIFTS = ['total', 'tab', 'row1', 'row2', 'list'], GROW = [.17, .2, .1, .1, .06];
  const rest = (ms) => [...LIFTS, 'chip0', 'chip1', 'empty'].forEach((n) => to(n, 0, ms));
  // the cursor: the further it goes the longer it takes, and it swings round a little on the way
  const move = (x, y) => { const far = Math.hypot(x - now.x, (y - now.y) * 2.07); if (far < .5) { now.gx = x; now.gy = y; to('go', 1, 0); return 0; } const ms = 300 + 5.2 * Math.min(far, 110); now.fx = now.x; now.fy = now.y; now.bow = Math.min(7, far * .1); to('go', 0, 0); to('go', 1, ms); now.gx = x; now.gy = y; return ms; };

  let want = -1, at = -1, place = STOCKS, open = reduce, plan = [], t = 0, long = 1, told = 0, changed = -1e6, due = null, clock = 0, last = 0;
  const then = (ms, fn) => plan.push([ms, fn]);
  function tell(i) { at = i; told = t; says.forEach((e, n) => e.classList.toggle('on', n === i)); bars.forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false')); }
  // a screen: the tabs slide sideways, and Zerodha opens out of its row and closes back into it
  const turn = (p, ms) => { place = p; to('side', +(p !== STOCKS), ms, out); to('page', +(p === ZERODHA), ms && ms + 60, inOut); };

  // what there is to see at each problem. It ends with the cursor over whatever leads to the next one, so the next click can come at once
  const SEE = [
    (w) => { then(w, () => { move(50, 25.5); to('total', 1, 420); to('chip0', 1, 460, out); }); then(w + 2100, () => { to('total', 0, 340); to('chip0', 0, 220); move(...TO[BROKERS]); }); then(w + 2620, () => { to('tab', 1, 380); to('chip1', 1, 460, out); }); then(w + 4500, () => { to('tab', 0, 340); to('chip1', 0, 260); }); return w + 4840; },
    (w) => { then(w, () => { move(...TO[ZERODHA]); to('row1', 1); }); then(w + 1400, () => { to('row1', 0); to('row2', 1); move(85.5, 63.4); }); then(w + 2800, () => { to('row2', 0); move(...TO[ZERODHA]); }); return w + 3200; },
    (w) => { then(w, () => { move(66, 40); to('list', 1, 440); }); then(w + 900, () => move(66, 64)); then(w + 2300, () => { to('list', 0); move(...BACK); }); return w + 2900; },
    (w) => { then(w, () => { move(82, 80); to('empty', 1, 520, out); }); return w + 900; },
  ];
  // the way to problem i: one click for each screen in between
  function head(i) {
    plan = []; t = 0; const end = HOME[i], via = []; for (let p = place; p !== end;) { p = p < end ? p + 1 : p - 1; via.push(p); }
    if (!via.length) { rest(260); tell(i); long = SEE[i](240); return; }
    // (the last one's on its way there already: what's lifted settles first, under the cursor)
    rest(240); let from = place, when = 0;
    const click = (n) => {
      const p = via[n], spot = p === BROKERS && from === ZERODHA ? BACK : TO[p]; when = t + move(...spot) + 30; from = p;
      then(when, () => { to('press', 1, 90, out); });
      then(when + 100, () => { to('press', 0, 320); turn(p, 620); if (n === via.length - 1) { tell(i); long = SEE[i](t + 560) - t; } else then(t + 300, () => click(n + 1)); });
    };
    click(0);
  }

  function draw() {
    const w = now, k = w.page, d = Math.max(w.total, w.tab) + Math.max(w.row1, w.row2);
    LIFTS.forEach((n, i) => { const v = w[n], e = lifts[i]; e.style.visibility = v > .001 ? 'visible' : 'hidden'; e.style.transform = `scale(${(1 + GROW[i] * v).toFixed(4)})`; e.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, ${(.26 * v).toFixed(3)}), 0 22px 44px -8px rgba(0, 0, 0, ${(.7 * v).toFixed(3)})`; });
    chips.forEach((e, i) => { const v = w[`chip${i}`]; e.style.opacity = v.toFixed(3); e.style.transform = `translateY(${((1 - v) * 18).toFixed(2)}px)`; });
    slide.style.transform = `translateX(${(-100 * w.side).toFixed(2)}%)`;
    // the row of tabs only shifts along by a little, and the other one lights up
    tabs1.style.opacity = w.side.toFixed(3); tabs0.firstElementChild.style.transform = `translate(${(-5.9 * w.side).toFixed(3)}%, ${(-.15 * w.side).toFixed(3)}%)`; tabs1.firstElementChild.style.transform = `translate(${(5.9 * (1 - w.side)).toFixed(3)}%, ${(.15 * (1 - w.side)).toFixed(3)}%)`;
    dim.style.opacity = Math.min(.5, .5 * d + .4 * k).toFixed(3); dim2.style.opacity = (.5 * w.list).toFixed(3);
    empty.style.opacity = w.empty.toFixed(3); empty.style.transform = `scale(${mix(.94, 1, w.empty).toFixed(4)})`;
    page.style.opacity = part(k, 0, .1).toFixed(3); page.style.transform = `translateY(${(DROP * (1 - k)).toFixed(3)}%)`; const side = mix(7.7, 3.8, k).toFixed(2);
    page.style.clipPath = `inset(${mix(7.4, 1.6, part(k, .8, 1)).toFixed(2)}% ${side}% ${mix(85.6, 1.6, k).toFixed(2)}% ${side}% round ${mix(3.6, 12, k).toFixed(2)}cqw)`;
    if (w.go < 1) { const a = w.go, b = Math.sin(Math.PI * a) * w.bow; w.x = mix(w.fx, w.gx, a) + b * .55; w.y = mix(w.fy, w.gy, a) + b * .3; } else { w.x = w.gx; w.y = w.gy; }
    for (const e of [cursor, tap]) { e.style.left = `${w.x.toFixed(3)}%`; e.style.top = `${w.y.toFixed(3)}%`; }
    cursor.style.opacity = w.here.toFixed(3); arrow.style.scale = (1 - .16 * w.press).toFixed(3); name.style.transform = `translate(${(w.nx - w.x).toFixed(3)}cqw, ${((w.ny - w.y) * 2.07).toFixed(3)}cqw)`;      // (the name comes along a little behind)
    tap.style.opacity = w.press.toFixed(3); tap.style.scale = (1.25 - .35 * w.press).toFixed(3);
    bars.forEach((b, n) => (b.firstElementChild.style.transform = `scaleX(${n < at ? 1 : n > at ? 0 : part(t - told, 0, long).toFixed(4)})`));
  }
  // straight to a problem's screen, with nobody looking
  function set(i) { plan = []; t = 0; rest(0); turn(HOME[i], 0); Object.assign(now, { x: 62, y: 78, gx: 62, gy: 78, nx: 62, ny: 78, bow: 0 }); to('go', 1, 0); to('press', 0, 0); to('here', 0, 0); tell(i); want = i; due = null; }
  // the headline first, then the phone
  function start(yes) { if (yes === open && sec.classList.contains('go') === yes) return; open = yes; sec.classList.toggle('go', yes); say.classList.toggle('in', yes); $('.gr-head').classList.toggle('on', !yes || reduce); if (!yes) { want = at = -1; plan = []; rest(260); to('here', 0, 200); says.forEach((e) => e.classList.remove('on')); } }
  // (with nothing moving: each problem's screen as it is, and the part that matters)
  function still(i) { set(i); [() => { to('total', 1, 0); to('chip0', 1, 0); }, () => to('row1', 1, 0), () => to('list', 1, 0), () => to('empty', 1, 0)][i](); told = -1e6; draw(); }
  const step = (1 - HEAD) / POINTS.length;
  bars.forEach((b, i) => b.addEventListener('click', () => { if (reduce) still(i); else scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (HEAD + step * (i + .5)), behavior: 'smooth' }); }));
  start(reduce); if (reduce) still(0); else { set(0); at = want = -1; says.forEach((e) => e.classList.remove('on')); draw(); }
  return {
    start,
    // q is how far through the section you are, or null when it's off screen
    tick(ms, q) {
      const dt = Math.min(50, ms - last); last = ms; clock += dt; if (q === null) return;
      if (q < HEAD) start(false);
      else {
        const fresh = !open, i = Math.min(POINTS.length - 1, Math.floor((q - HEAD) / step)); start(true);
        if (fresh) { set(i); then(450, () => to('here', 1, 300)); long = SEE[i](800); }      // (it waits for the phone to come up)
        else if (i !== want) { want = i; due = clock + (clock - changed < 400 ? 170 : 0); changed = clock; }      // (scrolling past several: it waits to see where you stop)
        if (due !== null && clock >= due) { due = null; if (want !== at || plan.some(([w]) => w > t)) head(want); to('here', 1, 200); }
      }
      t += dt; for (let n = 0; n < plan.length; n++) if (plan[n] && plan[n][0] <= t) { const [, fn] = plan.splice(n--, 1)[0]; fn(); }
      moves.forEach((m, name) => { m.t += dt; const k = clamp(m.t / m.ms); now[name] = mix(m.from, m.to, m.ease(k)); if (k === 1) moves.delete(name); });
      const near = 1 - Math.exp(-dt / 32); now.nx += (now.x - now.nx) * near; now.ny += (now.y - now.ny) * near; draw();
    },
  };
}
