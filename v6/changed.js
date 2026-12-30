// "The problem" and "What we changed": short clips made from the real screens. Nothing is dragged along by the scroll.
// The problem is three clips that take turns. What we changed is five, and scrolling only picks which one plays.
import { pieces } from './reveal.js';
import { netWorth, mountNet, END, BROKERS_ROW } from './networth.js';

const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => 1 - (1 - t) ** 4;
const go = (t, a, b) => inOut(part(t, a, b)), on = (t, a, b, f = 220) => part(t, a, a + f) * (1 - part(t, b, b + f)), press = (t, at) => Math.sin(Math.PI * part(t, at, at + 460));

/* ── the problem ── */
const TILES = [
  ['two', 'Stocks lived in two tabs,', 'so you never saw one total'],
  ['list', 'All Brokers was just a list:', 'a name and an amount, and little reason to open it again'],
  ['hid', 'The analytics were hidden', 'on a separate screen, away from your stocks'],
];
/* ── what we changed ── */
const POINTS = [
  ['All your trackers<br />live in NetWorth', 'Every mini app, under one total. All your brokers are just a tap away'],
  ['Brokers went from<br />a list to tabs', 'They used to be items in a list. Now each broker is a tab, and INDmoney sits right next to them'],
  ['Overall adds<br />them all up', 'Your whole portfolio in one number. Tap a broker, and it gets a page of its own'],
  ['Go deeper,<br />or go wider', 'Down to a single stock, or out to your whole family. The same tabs follow you everywhere'],
  ['A reason to keep<br />coming back', 'The analytics sit right below your total, and answer what people ask next'],
];
// the mini apps, and where each one waits: which side, how far out (share of the space beside the phone), how high (%).
// Then where it goes on the NetWorth screen (%), what it's worth, and which row it lights up
const APPS = [
  ['Mutual funds', 'mutual-funds', -1, .52, 15, 11.7, 69.6, 1842600, 4], ['Stocks', 'equity', 1, .36, 24, 11.7, 59.8, 3298890, 3], ['Banks', 'banks', -1, .72, 36, 32, 22, 339100], ['US stocks', 'us-stocks', 1, .74, 45, 11.7, 79.5, 615400, 5],
  ['Gold', 'gold', -1, .36, 57, 32, 22, 843000], ['EPF', 'epf', 1, .34, 66, 32, 22, 620110], ['Bonds', 'bonds', -1, .68, 78, 32, 22, 1210000], ['Deposits', 'deposits', 1, .70, 86, 32, 22, 2810000],
];
const landed = (n) => 1000 + n * 150 + 720, FULL = landed(APPS.length - 1);
// the amounts go up every time a coin lands. The money in the bank counts towards the total, but it isn't invested
const ROLL = (() => { let total = 0, put = 0; const p = { total: [], invested: [], stocks: [[landed(1), 3298890]], funds: [[landed(0), 1842600]], us: [[landed(3), 615400]] };
  APPS.forEach(([n, , , , , , , v], i) => { total += v; p.total.push([landed(i) - 60, total]); if (n !== 'Banks') { put += v; p.invested.push([landed(i) - 60, put]); } }); return p; })();
// All Brokers opens: when the list scrolls, when the row is tapped, and when it starts to grow. Then the row's own pieces, and the tracker's: what each shows, and when it comes in
const SCROLL = [FULL + 700, FULL + 1650], TAP = SCROLL[1] + 350, GROW = TAP + 300, OPEN = 720, ROW = BROKERS_ROW.map((y) => y - END);
const pct = (x, y, w, h, tall = 1564, wide = 756) => [x / wide * 100, y / tall * 100, w / wide * 100, h / tall * 100];
const LOAD = [[28, 22, 700, 95], [28, 117, 700, 72], [28, 222, 700, 76], [28, 330, 700, 42], [28, 458, 700, 54], [28, 528, 700, 166], [28, 1290, 700, 70], [28, 1385, 700, 156]], CHART = [28, 700, 700, 575], VALUE = [54, 388, 324, 66];
// each broker as a row, then as a tab: left, top, width, height in % of the phone
const BROKERS = [
  ['INDmoney', 'indmoney', '', [7.7, 38.1, 84.6, 8.6], [28.9, 14.85, 28.9, 3.6]],
  ['Groww', 'groww', '₹35,400', [7.7, 58.2, 84.6, 8.6], [59.75, 14.85, 23, 3.6]],
  ['Zerodha', 'zerodha', '₹50,000', [7.7, 48.15, 84.6, 8.6], [84.7, 14.85, 11.6, 3.6]],
];
// the questions the analytics answer, when each one is up (ms), and where its widget sits in the long screen, and its symbol
const NOTES = [
  ['How much have I made?', 'Every gain, month by month', 1150, 2300, 'M6 19v-5M12 19V9M18 19V5'],
  ['Am I beating the market?', 'You, next to an index', 2600, 5300, 'M4 17l5-6 4 3 7-9M4 20.500l6-3 5 1 5-3.500'],
  ['How risky is it?', 'Six measures, in plain words', 3910, 8300, 'M4 17a8 8 0 0 1 16 0M12 17l3.800-5.200'],
  ['Too much in one sector?', 'A nudge when it’s off balance', 7135, 11300, 'M12 4a8 8 0 1 0 8 8h-8zM15.500 3.800a8 8 0 0 1 4.700 4.700h-4.700z'],
];
const TABS = 1150, FTABS = 2000, HOLD = 2760, INS = 8704, FAM = 3610, LONG = [GROW + 4300, 5600, 8200, 11600, 14600];

// a piece of a screen, cut out so it can rise above the rest
const lift = (src, [l, t, w, h], c) => `<i class="cl-lift ${c}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><img src="${src}" alt="" style="width:${1e4 / w}%;left:${-100 * l / w}%;top:${-100 * t / h}%" /></i>`;

export function problem(img, A) {
  const S = 's19-phone-indstocks', B = 's19-phone-allbrokers', s = `${A}${S}@2x.png`, b = `${A}${B}@2x.png`;
  const clip = {
    two: `<div class="cl-phone">${img(S, 'The old Stocks tab counts only what was bought on INDmoney. Everything else is in another tab, All Brokers')}
        <div class="cl-slide"><div>${img(S, '')}${img(B, '')}</div></div>${lift(s, [5.500, 17.600, 54, 8.800], 'a')}${lift(b, [6.600, 47.500, 87, 9.700], 'b')}<i class="cl-tap"></i></div>
      <p class="cl-chip a">Bought on INDmoney</p><p class="cl-chip b">Bought anywhere else</p>`,
    list: `<div class="cl-phone">${img(B, 'The old All Brokers tab: two rows, each with a name and an amount')}${lift(b, [6.600, 47.500, 87, 9.700], 'a')}${lift(b, [6.600, 57.600, 87, 9.700], 'b')}</div>
      <p class="cl-chip a">A name and an amount</p><p class="cl-chip b">And that was it</p>`,
    hid: `<div class="cl-phone cl-behind">${img('equity/insights', '')}<div class="eq-screen">${img('equity/analytics-long', '')}</div></div><div class="cl-phone">${img(S, 'The old Stocks tab, with no analytics on it')}<i class="cl-empty">No analytics here</i></div>
      <p class="cl-chip a">On another screen</p>`,
  };
  return `<section class="cl" data-clips><p class="eq-tag">The problem</p><h2>Your stocks<br class="sm" /> were all over the place</h2>
    <ul>${TILES.map(([k, h, t]) => `<li><div class="cl-tile cl-${k}">${clip[k]}</div><p><b>${h}</b> ${t}</p></li>`).join('')}</ul></section>`;
}

// a piece of the All Brokers row, cut from the long list, where it lies once the list has been scrolled. n: 0 its name, 1 its gain, 2 its arrow
const row = (src, x, w, n) => { const [a, b] = n === 1 ? [BROKERS_ROW[0] + 84, BROKERS_ROW[0] + 128] : [BROKERS_ROW[0] + 8, BROKERS_ROW[1] - 8], [l, t, wide, tall] = pct(x, a - END, w, b - a); return `<i class="cl-lift r" style="left:${l}%;top:${t}%;width:${wide}%;height:${tall}%"><img src="${src}" alt="" style="width:${700 / w * 100}%;left:${-(x - 28) / w * 100}%;top:${-(a - 195) / (b - a) * 100}%" /></i>`; };

// Personal / Family: a green pill slides under the two labels, which are cut from the screens while they're both off
const TOG = [29.23, 7.86, 41.53, 3.26], PILL = [[29.9, 21.3], [51.7, 18.5]];
export function changed(img, HERE) {
  const src = (n) => img(n, '').match(/src="([^"]+)/)[1];
  return `<section class="ch" data-changed><div class="eq-pin">
    <div class="ch-say"><p class="eq-tag">What we changed</p><div>${POINTS.map(([h, t]) => `<div><h2>${h}</h2><p>${t}</p></div>`).join('')}</div>
      <nav aria-label="What we changed">${POINTS.map(([h]) => `<button type="button" aria-label="${h.replace('<br />', ' ')}"><i></i></button>`).join('')}</nav></div>
    <div class="ch-stage"><div class="ch-cam"><div class="ch-phone">${img('s23-phone2-indstocks', 'The redesigned tracker: every broker is a tab, and Overall adds them up')}${img('equity/one-broker', '', 'ch-ind')}${img('equity/family', '', 'ch-fam')}
      <div class="eq-screen eq-live ch-body" aria-hidden="true">${img('equity/holdings-long', '', 'eq-pane')}${img('equity/analytics-long', '', 'eq-pane')}${img('equity/family-long', '', 'eq-pane')}<div class="eq-tabs">${img('equity/holdings-long', '')}${img('equity/analytics-long', '')}</div></div>
      ${img('s23-phone4-stock', '', 'ch-stock')}${img('s19-phone-allbrokers', '', 'ch-old')}${img('s23-phone1-dashboard', '', 'ch-net')}<div class="ch-net-live">${netWorth(HERE, src('s23-phone1-dashboard'))}</div>
      <div class="ch-grow" aria-hidden="true">${[[57, 420], [540, 105], [645, 54]].map(([x, w], n) => row(`${HERE}equity/networth-long.png`, x, w, n)).join('')}${LOAD.map((r) => lift(src('s23-phone2-indstocks'), pct(...r), 'l')).join('')}${lift(src('s23-phone2-indstocks'), pct(...CHART), 'c')}${lift(src('s23-phone2-indstocks'), pct(...VALUE), 'v')}${img('s23-phone2-indstocks', '')}</div>
      ${APPS.map(([n, f]) => `<div class="ch-app" aria-hidden="true"><img src="${new URL(`equity/coins/air-${f}.webp`, import.meta.url).href}" alt="" width="640" height="640" decoding="async" /><span>${n}</span></div>`).join('')}
      <div class="ch-tog" aria-hidden="true"><i></i>${lift(src('equity/family'), [TOG[0], TOG[1], 22.23, TOG[3]], '')}${lift(src('s23-phone2-indstocks'), [51.46, TOG[1], 19.3, TOG[3]], '')}</div>
      ${BROKERS.map(([n, l, v]) => `<div class="eq-row" aria-hidden="true">${img(`equity/logo-${l}`, '')}<b>${n}</b><span>${v}</span></div>`).join('')}<i class="ch-tap"></i>
      ${NOTES.map(([h, t, , , d]) => `<div class="ch-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" /></svg><p><b>${h}</b><span>${t}</span></p></div>`).join('')}</div></div></div>
  </div></section>`;
}

export function mountChanged(root, scroller, reduce) {
  /* the three problem clips are plain CSS animations. They only run while they can be seen */
  const say = root.querySelector('.ch-say'), see = new IntersectionObserver(([e]) => say.classList.toggle('in', e.isIntersecting), { root: scroller, threshold: .5 });
  if (!reduce) { say.querySelectorAll('h2').forEach((h) => pieces(h, 30)); say.querySelectorAll('h2 + p').forEach((t) => pieces(t, 180)); see.observe(say); }
  const clips = root.querySelector('[data-clips]'), io = new IntersectionObserver(([e]) => clips.classList.toggle('play', e.isIntersecting), { root: scroller, threshold: .15 }); io.observe(clips);
  // on a phone they're stacked, so each one starts when it scrolls into view
  const each = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('seen', e.isIntersecting)), { root: scroller, threshold: .5 }); clips.querySelectorAll('li').forEach((l) => each.observe(l));

  const sec = root.querySelector('[data-changed]'), $ = (s) => sec.querySelector(s), $$ = (s) => [...sec.querySelectorAll(s)];
  const says = $$('.ch-say > div > div'), bars = $$('nav button'), phone = $('.ch-phone'), ind = $('.ch-ind'), fam = $('.ch-fam'), body = $('.ch-body'), stock = $('.ch-stock'), old = $('.ch-old'), rows = $$('.eq-row'), tap = $('.ch-tap'), tog = $('.ch-tog'), pill = tog.firstElementChild, notes = $$('.ch-note'), net = $('.ch-net'), netLive = $('.ch-net-live'), list = mountNet(netLive), grow = $('.ch-grow'), opened = grow.lastElementChild, parts = $$('.ch-grow .r'), loads = $$('.ch-grow .l'), chart = $('.ch-grow .c'), value = $('.ch-grow .v'), apps = $$('.ch-app'), stage = $('.ch-stage');
  let room = 60;      // the space on each side of the phone, in % of the phone
  const fit = () => { room = Math.max(20, (stage.clientWidth / Math.max(1, phone.offsetWidth) - 1) * 50); }, ro = new ResizeObserver(fit); ro.observe(stage);
  const [hold, ins, famL] = $$('.eq-pane'), tabs = $('.eq-tabs'), [tabH, tabI] = tabs.querySelectorAll('img');
  let at = -1, t = 0, last = 0;

  // one frame of clip i, t ms in. Everything starts from the Overall page and changes only what the clip needs
  function pose(i, t) {
    const s = { ind: 0, fam: 0, body: 1, h: 0, n: TABS, f: 0, slide: 0, stock: 0, old: 0, dim: 1, zoom: 1, tap: null, net: 0, side: 0, pill: 0, tog: 0 };
    const hit = (x, y, when) => { const k = press(t, when); if (k > 0) s.tap = [x, y, k]; };
    // the mini apps gather into NetWorth, and the amounts go up with each. The list scrolls to All Brokers, a tap, and that row grows into its page
    if (i === 0) {
      s.net = 1; s.body = 0; hit(50, (ROW[0] + ROW[1]) / 2 / 15.64, TAP); list.roll(t, ROLL); list.scroll(END * go(t, ...SCROLL));
      APPS.forEach((a, n) => { if (a[8]) list.dim(a[8], .62 * (1 - part(t, landed(n) - 120, landed(n) + 160))); });
      const g = go(t, GROW, GROW + OPEN), edge = (a, b) => mix(a, b, g), done = part(t, GROW + 1900, GROW + 2100);
      grow.style.opacity = part(t, TAP + 160, TAP + 300).toFixed(3); grow.style.backgroundColor = `rgb(${[23, 24, 26].map((c) => Math.round(mix(c, 12, g))).join(' ')})`;
      grow.style.clipPath = `inset(${edge(ROW[0] + 6, 22) / 7.56}cqw ${edge(40, 28) / 7.56}cqw ${(1564 - edge(ROW[1] - 6, 1541)) / 7.56}cqw ${edge(40, 28) / 7.56}cqw round ${edge(4, 13)}cqw)`;
      // its name rises with the top edge, getting bigger, and gives way to the page. The amount carries on to its place on that page
      parts.forEach((e, n) => { const up = part(t, GROW, GROW + OPEN * (n ? .26 : .4)); e.style.opacity = (1 - up ** 2).toFixed(3); e.style.transformOrigin = '0 0'; e.style.transform = `translateY(${(-(ROW[0] - 210) * g / 7.56).toFixed(2)}cqw) scale(${(1 + .5 * g).toFixed(4)})`; });
      const k = mix(145 / 308, 1, g); value.style.opacity = 1; value.style.transform = `translate(${(mix(571.5 - 214, 0, g) / 7.56).toFixed(3)}cqw, ${(mix(ROW[0] + 57.5 - 421, 0, g) / 7.56).toFixed(3)}cqw) scale(${k.toFixed(4)})`;
      loads.forEach((e, n) => { const c = out(part(t, GROW + OPEN * .6 + n * 75, GROW + OPEN * .6 + n * 75 + 480)); e.style.opacity = c.toFixed(3); e.style.transform = `translateY(${((1 - c) * 5).toFixed(2)}cqw)`; });
      const line = part(t, GROW + 700, GROW + 1700), drawn = line * line * (3 - 2 * line); chart.style.opacity = +(drawn > 0); chart.style.clipPath = `inset(0 ${(100 - 100 * drawn).toFixed(2)}% 0 0)`; opened.style.opacity = done.toFixed(3);
    } else grow.style.opacity = 0;
    net.style.opacity = netLive.style.opacity = s.net;
    apps.forEach((e, n) => {
      if (!s.net || t > landed(n)) { e.style.opacity = 0; return; }
      const [, , side, far, high, x, y] = APPS[n], come = out(part(t, 60 + n * 45, 560 + n * 45)), k = go(t, landed(n) - 720, landed(n)), bob = Math.sin(t / 620 + n * 1.7) * .7 * (1 - k);
      e.style.left = `${mix(50 + side * (50 + Math.max(11, room * far)), x, k).toFixed(2)}%`; e.style.top = `${(mix(high, y, k) + bob - Math.sin(Math.PI * k) * 5).toFixed(2)}%`;
      e.style.opacity = (come * (1 - part(k, .9, 1))).toFixed(3); e.style.transform = `translate(-50%, -50%) scale(${(mix(.8, 1, come) * mix(1, .28, k)).toFixed(3)})`; e.lastElementChild.style.opacity = (1 - part(k, 0, .15)).toFixed(3);
    });
    if (i === 1) {   // the rows lift off the old list and land as tabs
      const up = go(t, 500, 1050), fade = part(t, 2760, 2860); s.body = 0; s.dim = mix(1, .5, up) * (1 - part(t, 1300, 1750)); s.old = 1 - go(t, 1700, 2450);
      rows.forEach((r, n) => {
        const [, , , a, b] = BROKERS[n], k = go(t, 1250 + n * 170, 2350 + n * 170), pop = Math.sin(Math.PI * k), v = a.map((q, j) => mix(q, b[j], k));
        Object.assign(r.style, { left: `${v[0].toFixed(2)}%`, top: `${v[1].toFixed(2)}%`, width: `${v[2].toFixed(2)}%`, height: `${v[3].toFixed(2)}%`, fontSize: `${mix(4.3, 2.95, k).toFixed(2)}cqw`, opacity: ((n ? 1 : part(t, 800, 1200)) * (1 - fade)).toFixed(3), transform: `scale(${(1 + .05 * up * (1 - k) + .08 * pop).toFixed(3)})` });
        r.style.setProperty('--k', k.toFixed(3)); r.style.setProperty('--up', (up * (1 - k) + pop).toFixed(3));
      });
    } else rows.forEach((r) => (r.style.opacity = 0));
    if (i === 2) {   // up close: the total for everything, then for one broker, then everything again
      const z = go(t, 450, 1450) * (1 - go(t, 6700, 7600)); s.zoom = mix(1, 1.5, z); s.body = 0;
      hit(43, 16.6, 2700); hit(17, 16.6, 4900); s.ind = on(t, 2980, 5180, 200);
    }
    if (i === 3) {   // overall → holdings → family → its holdings → one stock
      s.h = TABS * go(t, 500, 1550); hit(63, 9.5, 2500); s.fam = go(t, 2780, 3380); s.pill = go(t, 2720, 3160); s.tog = part(t, 2640, 2720) * (1 - part(t, 3380, 3480));
      s.f = 1030 * go(t, 3700, 4600) + (FTABS + 640 - 1030) * go(t, 5500, 6600); hit(36, 53.6, 7300); s.stock = out(part(t, 7580, 8200));
    }
    if (i === 4) {   // straight below the total: Insights, one question at a time
      s.h = TABS * go(t, 450, 1400); hit(39.500, 24.300, 1500); s.slide = out(part(t, 1800, 2250)); s.side = +(t > 1800);
      s.n = NOTES.reduce((v, [, , y, w], n) => (n ? v + (y - NOTES[n - 1][2]) * go(t, w - 950, w) : v), TABS);
    }
    notes.forEach((e, n) => { const w = NOTES[n][3], o = i === 4 ? on(t, w, NOTES[n + 1] ? w + 1950 : 14200, 240) : 0; e.style.opacity = o.toFixed(3); const k = out(part(t, w, w + 420)); const off = NOTES[n + 1] ? part(t, w + 1950, w + 2190) : 0; e.style.transform = `translate(-50%, ${((1 - k) * 34 - off * 14).toFixed(2)}px) scale(${(mix(.9, 1, k) - off * .05).toFixed(4)})`; });
    old.style.opacity = s.old.toFixed(3); old.style.filter = s.dim < 1 ? `brightness(${s.dim.toFixed(3)})` : ''; ind.style.opacity = s.ind.toFixed(3); body.style.opacity = s.body;
    hold.style.transform = `translate(${(-s.slide * 100).toFixed(2)}%, ${(-s.h / HOLD * 100).toFixed(3)}%)`; ins.style.transform = `translate(${((1 - s.slide) * 100).toFixed(2)}%, ${(-s.n / INS * 100).toFixed(3)}%)`;
    // Family slides in over Personal, under the toggle
    const off = 1 - s.fam, fx = off * 92.6; fam.style.opacity = famL.style.opacity = +(s.fam > 0); fam.style.transform = `translateX(${fx.toFixed(2)}%)`; fam.style.clipPath = off ? `inset(12.4% ${(fx + 3.7).toFixed(2)}% 1.5% 3.7% round 0 0 14cqw 0)` : '';
    famL.style.transform = `translate(${(off * 100).toFixed(2)}%, ${(-s.f / FAM * 100).toFixed(3)}%)`; tog.style.opacity = s.tog.toFixed(3); tog.children[1].style.filter = `brightness(${mix(1.9, 1, s.pill).toFixed(2)})`; tog.children[2].style.filter = `brightness(${mix(1, 1.9, s.pill).toFixed(2)})`; pill.style.left = `${mix(PILL[0][0], PILL[1][0], s.pill).toFixed(2)}%`; pill.style.width = `${(mix(PILL[0][1], PILL[1][1], s.pill) + 3 * Math.sin(Math.PI * s.pill)).toFixed(2)}%`;
    tabs.style.transform = `translateY(${(Math.max(0, s.fam === 1 ? FTABS - s.f : TABS - (s.slide ? TABS : s.h)) / 105 * 100).toFixed(3)}%)`; tabs.style.clipPath = s.fam && off ? `inset(0 ${(s.fam * 100).toFixed(2)}% 0 0)` : ''; tabH.style.opacity = 1 - s.side; tabI.style.opacity = s.side;
    // the stock's page slides in from the right, inside the phone
    const x = 100 * (1 - s.stock); stock.style.opacity = +(s.stock > 0); stock.style.transform = `translateX(${x.toFixed(2)}%)`; stock.style.clipPath = x > .05 ? `inset(1.6% ${Math.max(3.8, x + 3.8).toFixed(2)}% 1.6% 3.8% round 12cqw)` : '';
    tap.style.opacity = s.tap ? s.tap[2].toFixed(3) : 0; if (s.tap) { tap.style.left = `${s.tap[0]}%`; tap.style.top = `${s.tap[1]}%`; tap.style.scale = (1.25 - .35 * s.tap[2]).toFixed(3); }
    // up close, the phone grows from its top edge and runs off the bottom of the page
    phone.style.transform = `scale(${s.zoom.toFixed(4)})`;
    bars.forEach((b, n) => (b.firstElementChild.style.transform = `scaleX(${n < i ? 1 : n > i ? 0 : part(t, 0, LONG[i] - 700).toFixed(4)})`));
  }
  function pick(i) {
    if (i === at) return; const first = at < 0; at = i; t = 0;
    says.forEach((e, n) => { e.classList.toggle('on', n === i); }); bars.forEach((b, n) => b.setAttribute('aria-current', n === i ? 'step' : 'false'));
    if (!first && !reduce) phone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }
  const still = [FULL + 650, 3400, 2300, 10000, 6200];
  bars.forEach((b, i) => b.addEventListener('click', () => { if (reduce) { pick(i); pose(i, still[i]); } else scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (i + .5) / POINTS.length, behavior: 'smooth' }); }));
  pick(0); pose(0, reduce ? still[0] : 0);
  return {
    pose,
    // q is how far through the section you are, or null when it's off screen
    tick(ms, q) {
      const dt = Math.min(50, ms - last); last = ms; if (q === null) return;
      pick(Math.min(POINTS.length - 1, Math.floor(q * POINTS.length)));
      t += dt; if (t > LONG[at]) { t = 0; phone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); } pose(at, t);
    },
    stop() { io.disconnect(); each.disconnect(); see.disconnect(); ro.disconnect(); },
  };
}
