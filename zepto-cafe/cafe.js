// Zepto Cafe, told the way V6 tells INDmoney (../v6/equity.js): white, one idea per screen, and the scroll sets the pace.
// It uses V6's stylesheet (equity.css), text dissolve (reveal.js) and turning phone (opening.js). What's new is in cafe.css and here.
// The story: a pilot nobody noticed. People had to find the food, then want it, then trust it.
// Screens, clips and food are from the Zepto Cafe Figma file. Figures are from Saksham's CV.
import { opening } from '../v6/opening.js';
import { pieces, onSight } from '../v6/reveal.js';

const A = new URL('./assets/', import.meta.url).href;
const SIZE = { frame: [756, 1564], 'home-long': [720, 3002], 'header-food': [1440, 3144], 'home-nav': [720, 158], 'before-long': [720, 4958], 'after-long': [720, 6226], 'store-1': [720, 960], 'store-2': [720, 960], 'store-3': [720, 960], 'store-4': [720, 960], offer: [720, 1564], 'card-plain': [1080, 580], 'card-cart': [1080, 580], 'card-out': [1080, 580], card: [1080, 580], 'scene-1': [540, 960], 'scene-2': [540, 960], 'scene-3': [540, 960], 'scene-4': [540, 960] };
const img = (n, alt = '', cls = '') => { const [w, h] = SIZE[n] || [720, 1624]; return `<img src="${A}${n}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async"${cls ? ` class="${cls}"` : ''} />`; };
// the exports are bare screens, so each one goes behind the frame INDmoney's phones have
const phone = (inside) => `<div class="zc-screen">${inside}</div>${img('frame', '', 'zc-frame')}`;
const home = (alt = '') => `<div class="zc-page">${img('home-long', alt)}</div>${img('home-nav', '', 'zc-nav')}`;

// coffee is the hero of the story
const FOOD = ['coffee', 'pizza', 'samosa', 'croissant', 'lava', 'curry', 'gulab', 'sandwich', 'upma', 'bread', 'puff'];
const LINES = [
  ['Live in 40 stores.<br />Few people<br class="sm" /> noticed.', '', 'A pilot in Mumbai and a few other cities'],
  ['Coffee? Sure.<br />Food? Not so sure.', 'People already ordered drinks in minutes. A meal was a bigger ask.'],
  ['They had to<br class="sm" /> find it,<br />want it<br class="sm" /> and trust it.', 'Three problems, in that order.'],
  ['Coffee', 'It’s what people already order, so it leads the way in.', 'We started with'],
];
const FOUND = [
  ['tab', 'A Food tab on home,', 'pointed out the first time you open the app.'],
  ['sheet', 'A sheet of its own,', 'showing the range before you go in.'],
  ['search', 'A place in search,', 'there before you’ve typed anything.'],
];
// food around the header's phone: left, top, width (% of the stage), how long it waits
const ROUND = [['pizza', 9, 12, 19, 0], ['samosa', 76, 8, 15, 1], ['sandwich', 72, 52, 20, 2], ['croissant', 10, 60, 14, 3], ['lava', -2, 44, 11, 4], ['curry', 92, 36, 12, 5]];
const KITCHEN = [
  ['People expected<br />it to be bad.', 'That’s what we heard about food from a dark store. Nobody could see the kitchen.'],
  ['So we went into<br />the dark store.', 'We wanted to understand how the food gets made before we asked anyone to trust it.'],
  ['Then we brought it<br />into the app.', 'We planned a Behind the scene row, to build more trust. In tests, more people tapped through to food.'],
];
// photos from the dark store visit
const STORE = ['Zepto Cafe bowls and boxes stacked above a sign: I am heart of your café, take care of me', 'The oven on the counter, under shelves of cups and boxes', 'Harin in a hairnet, at the chai machine', 'A Zepto Cafe cup in the sealing machine'];
// the same photos as cards in the app's Behind the scene row (scene-1 to 4 are these, cropped and labelled). CROP: which part of a photo's width its card keeps, 0 left to 1 right
const CROP = [.65, .8, 1, .7], ROW = { x: 16, y: 1454, w: 145.5, h: 258.5, step: 152.75 };      // on the page, 360 wide
// the card as a component: a part, whether it's fixed or not, and where it is on the card (left, top, width, height in %)
const PARTS = [
  ['Veg, egg or non-veg', 'Fixed', [2.4, 6.6, 6.6, 12.6]],
  ['Price, with Pass', 'Fixed', [2.2, 42.4, 34.4, 12.4]],
  ['Served hot', 'Flexible', [2.2, 60.6, 21.2, 10.4]],
  ['Serving size, details', 'Flexible', [2.2, 71.4, 14.6, 9.4]],
];
const KIT = [['card-plain', 'No tags'], ['card-cart', 'In the cart'], ['card-out', 'Out of stock']];
const RESULTS = [['+3.23%', 'conversion from product page to order'], ['~43%', 'more repeat customers'], ['30%', 'more food activation than the previous version'], ['4%', 'faster to add to cart']];
// a dot for every store: the pilot's 40 in the middle, the rest spread out from them
const DOTS = (() => { const all = []; for (let y = 0; y < 18; y++) for (let x = 0; x < 25; x++) all.push([x, y, Math.hypot(x - 12, (y - 8.5) * 1.15) + ((x * 7 + y * 13) % 5) * .16]); return all.sort((a, b) => a[2] - b[2]).map(([x, y, d], n) => `<circle cx="${x * 20 + 10}" cy="${y * 20 + 10}" r="6.4"${n < 40 ? ' class="first"' : ` style="--d:${Math.round(d * 85)}ms"`} />`).join(''); })();

// what changed: one phone. The old page scrolls by with its problems, then the phone turns over, and the new one loads and scrolls by with the answers.
// each note: [how far down the page the thing it's about is (360 wide), side, title, line]
const OLD = [
  [228, 'r', 'It opened with an ad', 'The first thing you saw was a banner. Not something you could order.'],
  [504, 'l', 'Nine ways in', 'Nine categories, and no sense of how much was inside.'],
  [987, 'r', 'Combos, sold like groceries', 'Samosa and chai together, on a card made for packets.'],
  [2094, 'l', 'Now pick a mood', 'All that scrolling, and you still had to choose.'],
];
const NEW = [
  [165, 'l', 'Coffee opens it', 'What people already order, eight minutes away.'],
  [398, 'r', 'Personal from the start', 'Picked from what you browse, or what most people order at that time of day.'],
  [626, 'l', 'The whole range, up front', 'We wanted to show how deep the assortment goes. The old page never got that across.'],
  [858, 'r', 'Breakfast at breakfast', 'A shelf that follows the time of day.'],
  [1180, 'l', 'Lists made to share', 'Create a list and send it to a friend. An experiment that didn’t make the cut, but the intent was there.'],
  [1927, 'r', 'Then just tap Add', 'Every dish with its price and serving size.'],
];

const words = (s) => s.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const lift = (n, [l, t, w, h], c = '') => `<i class="cl-lift ${c}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><img src="${A}${n}.webp" alt="" style="width:${1e4 / w}%;left:${-100 * l / w}%;top:${-100 * t / h}%" /></i>`;
const TILE = {
  tab: `<div class="cl-phone">${phone(`${img('zepto-home', 'Zepto home, with a new Food tab')}<div class="zc-over">${img('food-popover')}</div><i class="cl-tap"></i>`)}</div>`,
  sheet: `<div class="cl-phone">${phone(`${img('zepto-home')}<div class="zc-dim"></div><div class="zc-over">${img('intro-sheet', 'A sheet over home: Introducing Food on Zepto, delivered fresh in minutes')}</div>`)}</div>`,
  search: `<div class="cl-phone">${phone(`${img('food-search', 'Food on the search screen, above everything else to discover')}`)}<div class="zc-out">${lift('food-search', [2, 32.4, 96, 25.2])}</div></div><p class="cl-chip">Before you type</p>`,
};

export const cafe = () => `<div class="eq zc">
  <div class="zc-fly" aria-hidden="true"><img src="${A}food/coffee.webp" alt="" width="900" height="900" /></div>
  <header class="cs-top eq-top"><h1>Zepto Cafe</h1><p class="eq-lead">Getting people to order food across <b>450+ stores</b>,<br class="sm" /> with <b>120K+ orders in one day</b></p>
    <div class="eq-fan"><div class="eq-turn"><div class="eq-face">${phone(home('The Zepto Cafe home, scrolling through picks, categories, clips from the kitchen and bestsellers'))}</div></div></div></header>

  <section class="eq-story" data-story><div class="eq-pin">
    <div class="eq-lines">${LINES.map(([h, t, over]) => `<div>${over ? `<p class="eq-over">${over}</p>` : ''}<h2>${h}</h2>${t ? `<p>${t}</p>` : ''}</div>`).join('')}</div>
    <div class="eq-coins" aria-hidden="true">${FOOD.map((f) => `<div><i class="eq-coin"><img src="${A}food/${f}.webp" alt="" width="640" height="640" decoding="async" /></i></div>`).join('')}</div>
  </div></section>

  <section class="zc-head" data-in><p class="eq-tag">The header</p><h2>Coffee gets you in.<br />The food comes<br class="sm" /> with it.</h2>
    <div class="zc-head__stage"><div class="zc-head__cut"><div class="zc-phone">${phone(`${img('header-food', 'The top of the Cafe home: an iced coffee, 8 minute delivery, then every category, with coffee first')}<img class="zc-cup" src="${A}food/coffee.webp" alt="" width="900" height="900" decoding="async" /><video class="zc-pour" src="${A}coffee.mp4" muted loop playsinline preload="auto" aria-hidden="true"></video><i class="zc-dusk"></i>`)}</div></div>
      ${ROUND.map(([f, x, y, w, d]) => `<i style="left:${x}%;top:${y}%;width:${w}%;--d:${d}"><img src="${A}food/${f}.webp" alt="" width="640" height="640" decoding="async" /></i>`).join('')}</div></section>

  <section class="cl" data-clips><p class="eq-tag">Find it</p><h2>Then we introduced<br class="sm" /> the food, everywhere.</h2>
    <ul>${FOUND.map(([k, h, t]) => `<li><div class="cl-tile zc-${k}">${TILE[k]}</div><p><b>${h}</b> ${t}</p></li>`).join('')}</ul></section>

  <section class="eq-goal"><p data-words><em>${words('The cafe had a page.')}</em><br />${words('It just didn’t make')}<br />${words('you hungry.')}</p></section>

  <section class="zc-ba" data-turn><div class="eq-pin">
    <div class="zc-ba__say on"><p class="eq-tag">Before</p><h2>What wasn’t working.</h2></div><div class="zc-ba__say is-new"><p class="eq-tag">After</p><h2>What changed.</h2></div>
    <div class="zc-ba__stage"><div class="zc-phone">${phone(`<div class="zc-page">${img('before-long', 'The old Zepto Cafe page: a banner, nine categories, combos and moods')}</div><div class="zc-ba__new"><div class="zc-page">${img('after-long', 'The new Zepto Cafe page: coffee, picks for you, morning essentials, lists, behind the scene and dishes to order')}</div>${img('home-nav', '', 'zc-nav')}</div>`)}</div>
      ${[OLD, NEW].map((list, n) => list.map(([, side, b, t]) => `<p class="zc-ba__note is-${side}${n ? ' is-new' : ''}"><b>${b}</b><span>${t}</span></p>`).join('')).join('')}</div>
  </div></section>

  <section class="zc-bts" data-kitchen data-beat="0"><div class="eq-pin">
    ${KITCHEN.map(([h, t]) => `<div class="zc-bts__say"><p class="eq-tag">Trust it</p><h2>${h}</h2><p>${t}</p></div>`).join('')}
    <div class="zc-bts__stage">${STORE.map((alt, n) => `<i class="zc-store" style="--n:${n}">${img(`store-${n + 1}`, alt)}${n === 2 ? '<span class="zc-who"><b>Harin</b>The designer I worked with</span>' : ''}</i>`).join('')}<div class="zc-phone"><div class="zc-bts__phone">${phone(`<div class="zc-page">${img('after-long', 'The Cafe page, stopped at Behind the scene')}<div class="zc-row"><div>${STORE.map((_, n) => `<i>${img(`scene-${n + 1}`)}</i>`).join('')}</div></div></div>${img('home-nav', '', 'zc-nav')}`)}</div></div></div>
  </div></section>

  <section class="eq-more zc-two"><p class="eq-tag">What got people ordering</p><h2>Easy to browse.<br /> Easy to try.</h2>
    <ul><li data-in><div class="zc-phone">${phone(`<div class="zc-tapmenu">${img('menu-list', 'The Cafe menu, with category tabs and a Menu button at the bottom')}${img('menu-open', 'The menu open: every category, and how many dishes are in it')}</div>`)}</div><b>A menu they knew</b><span>It’s the industry standard for food, so people browsed without a pause.</span></li>
      <li data-in><div class="zc-phone">${phone(img('offer', 'The Cafe page with an offer: Pocket-Friendly Eats, starting at ₹9') + img('home-nav', '', 'zc-nav'))}</div><b>₹9 to try it</b><span>People tried dishes for the first time, and ended up trying a lot.</span></li></ul></section>

  <section class="us zc-ask" data-ask><p class="eq-tag">The component</p><h2>One card,<br class="sm" /> for every dish.</h2><p>Food mark, name and price, photo and Add never move. Everything else changes with the dish.</p>
    <div class="us-2"><div class="zc-card">${img('card', 'The Cafe product card: veg mark, bestseller, ₹149 or ₹128 with Pass, served hot, serves 4, and a photo with an Add button')}${PARTS.map(([, , at]) => lift('card', at)).join('')}</div>
      <div class="us-list">${PARTS.map(([q, a]) => `<button type="button"><small>${q}</small><b>${a}</b><em></em></button>`).join('')}</div></div>
    <ul class="zc-kit">${KIT.map(([n, t]) => `<li>${img(n, `The card: ${t.toLowerCase()}`)}<span>${t}</span></li>`).join('')}</ul></section>

  <section class="eq-result zc-end" data-result>
    <div class="zc-grow"><div><p class="eq-tag">Impact</p><h2>40 stores<br />became <em>450+.</em></h2><p><i></i>40 in the pilot</p><p><i></i>450+ after launch</p></div><svg viewBox="0 0 500 360" role="img" aria-label="450 dots, one for each store. 40 of them were the pilot">${DOTS}</svg></div>
    <ul class="zc-nums">${RESULTS.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul></section>
</div>`;

const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), soft = (t) => (1 - Math.cos(Math.PI * t)) / 2;
// long screens are 360 wide in the design, and every place on them below is in those pixels
const scrollTo = (page, y) => { page.style.transform = `translateY(${(-y * 200 / page.firstElementChild.getAttribute('height')).toFixed(3)}%)`; };

/* the first phone's screen loads the way an app does, one shelf after another (V6's networth.js does this for INDmoney) */
const SHELVES = [[0, 268], [268, 476], [476, 715], [715, 954]];
// (inside: the shelves are part of the page, so they move when it's scrolled)
function boot(face, inside) {
  const screen = inside ? face : face.querySelector('.zc-screen'), src = screen.querySelector('img').src, layer = document.createElement('div'); layer.className = 'zc-boot';
  const rows = SHELVES.map(([a, b]) => { const el = document.createElement('div'); el.style.cssText = `top:${a / 3.6}cqw;height:${(b - a) / 3.6}cqw`; el.innerHTML = `<img src="${src}" alt="" style="top:${-a / 3.6}cqw" />`; layer.append(el); return el; });
  const page = screen.querySelector('.zc-page'); if (inside) page.append(layer); else page.after(layer);
  return { play(delay) {
    const nav = screen.querySelector('.zc-nav').animate([{ translate: '0 100%' }, { translate: '0 0' }], { duration: 520, delay: delay + 420, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' });
    rows.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(7cqw)', filter: 'blur(1.4cqw)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 560, delay: delay + 70 + i * 120, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'both' }));
    return nav.finished.then(() => new Promise((r) => setTimeout(r, 200))).then(() => layer.remove());
  }, stop() { layer.remove(); } };
}
/* and then it's scrolled, resting at each part. [where to, how long it takes, how long it rests] */
const TOUR = [[0, 0, 1300], [270, 950, 1200], [600, 950, 1500], [0, 1200, 700]];
const FLICK = (x) => (x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2) * .35 + (1 - (1 - x) ** 4) * .65;
function tour(face, scroller) {
  const page = face.querySelector('.zc-page'), total = TOUR.reduce((n, [, a, b]) => n + a + b, 0); let raf = 0, last = 0, t = 0, live = false, seen = true;
  const pose = (time) => { let left = time % total, y = 0; for (const [to, ms, rest] of TOUR) { if (ms) y += (to - y) * FLICK(Math.min(1, left / ms)); if (left < ms + rest) break; left -= ms + rest; } scrollTo(page, y); };
  const tick = (now) => { raf = requestAnimationFrame(tick); t += Math.min(50, now - last); last = now; pose(t); };
  const run = () => { cancelAnimationFrame(raf); if (live && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { root: scroller }); io.observe(face);
  return { start() { live = true; run(); }, stop() { live = false; run(); io.disconnect(); } };
}

/* the food adrift, as INDmoney's coins are: where each one is on the stage (fractions) and how wide it looks (% of the stage), which also sets its blur and how far it moves */
const STEPS = [.2, .42, .7], READ = [.6, .9, 1.4, .5];
const WIDE = [[.245, .69, 11], [.035, .225, 16], [.77, .185, 15], [.015, .74, 22], [.995, .7, 21], [.128, .45, 7.4], [.6, .84, 13], [.79, .61, 5.6], [.4, .93, 9], [.835, .86, 13], [.935, .34, 8.4]];
const TALL = [[.24, .67, 23], [.05, .22, 31], [.82, .17, 31], [-.01, .84, 44], [1.02, .67, 39], [.3, .33, 14], [.55, .8, 26], [.56, .65, 11], [.27, 1, 30], [.93, .88, 26], [.66, .32, 15]];
const SHARP = [14.5, 28];

export function mountCafe(root, scroller, reduce, wait = 0) {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)], eq = $('.eq'), off = [];
  const live = reduce ? null : tour($('.eq-face'), scroller), endOpening = reduce ? null : opening($('.eq-top'), wait, { load: boot($('.eq-face')).play, start: live.start });
  eq.classList.toggle('is-still', reduce);
  let vw, vh, raf = 0;
  const pinned = (r) => (r.bottom < 0 || r.top > vh ? null : clamp(-r.top / Math.max(1, r.height - vh)));

  /* ── the story ── */
  const story = $('[data-story]'), says = $$('.eq-lines > div'), food = $$('.eq-coins > div'), told = [0, 0, 0, 0], eye = { x: 0, y: 0, tx: 0, ty: 0 };
  let line = -2, at = -1, mid = 0, wide1 = 0, awayT = 0, ringT = 0, gatherT = 0, slots = [], turned = 0, pace = 0, last = 0, stop = null;
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) story.addEventListener('pointermove', (e) => { eye.tx = e.clientX / vw * 2 - 1; eye.ty = e.clientY / vh * 2 - 1; });
  // the ring is a flat oval round the headline. Its points are measured along the edge, so the food stays the same distance apart all the way round
  let oval = [0, 0], edge = [];
  const trace = (rx, ry) => { if (oval[0] === rx && oval[1] === ry) return; oval = [rx, ry]; edge = [0]; for (let i = 1; i <= 360; i++) { const m = (i - .5) * Math.PI / 180; edge[i] = edge[i - 1] + Math.hypot(rx * Math.sin(m), ry * Math.cos(m)); } };
  const along = (a) => { const full = Math.PI * 2, want = ((a % full + full) % full) / full * edge[360]; let lo = 0, hi = 360; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (edge[m] <= want) lo = m; else hi = m; } return (lo + (want - edge[lo]) / (edge[hi] - edge[lo])) * Math.PI / 180; };
  let heart = 0;
  function seat() {
    vw = scroller.clientWidth; vh = scroller.clientHeight; heart = reduce ? vh * .485 : says[2].parentElement.offsetTop + says[2].offsetTop;
    // the last line and the coffee stand in the middle of the screen as one group
    const end = says[3], gap = vh * .03; wide1 = vw < 760 ? Math.min(vw * .66, vh * .34) : Math.min(vh * .42, vw * .3);
    const top = Math.max(84, (vh - end.offsetHeight - gap - wide1) / 2 + 12); if (!reduce) end.style.top = `${top - end.parentElement.offsetTop}px`; mid = top + end.offsetHeight + gap + wide1 / 2;
    // each one's place on the ring is the one nearest to where it drifts, so they close in without crossing
    const full = Math.PI * 2, a = (vw < 760 ? TALL : WIDE).map(([x, y]) => (Math.atan2((y - .47) * 1.35, x - .5) + full) % full), step = full / a.length;
    const order = a.map((_, i) => i).sort((p, q) => a[p] - a[q]), shift = order.reduce((t, i, j) => t + a[i] - j * step, 0) / a.length; order.forEach((i, j) => (slots[i] = j * step + shift));
  }
  function place(p, clock, enter = 0) {
    const small = vw < 760, map = small ? TALL : WIDE, sharp = SHARP[+small], focal = sharp * vw / 100, unit = food[0].firstElementChild.offsetWidth, loose = reduce ? 0 : 1, full = Math.PI * 2;
    // four beats: adrift, out of sight, the ring, the coffee. Scrolling only picks the beat, and each change then plays out by itself
    const dt = Math.min(.1, Math.max(0, clock - last)), beat = p < STEPS[0] ? 0 : p < STEPS[1] ? 1 : p < STEPS[2] ? 2 : 3; last = clock;
    told.forEach((t, i) => { told[i] = beat < i ? 0 : t + (line === i ? dt : 0); });
    const run = (t, yes, secs) => clamp(t + (yes ? dt : -1.4 * dt) / secs);
    if (reduce) ringT = 1; else { awayT = run(awayT, beat === 1, .7); ringT = run(ringT, beat > 1 || gatherT > .1, 1.05); gatherT = run(gatherT, beat > 2 && ringT > .85, 1.45); }
    const away = ease(awayT), ring = ease(ringT), focus = ease(part(gatherT, .55, 1)), big = wide1 / unit, drift = loose * (1 - ring), camera = .16 * part(p, 0, .16) - .5 * enter;
    const settle = soft(part(gatherT, 0, .5)), lap = soft(part(gatherT, .04, .78));
    pace += ((settle ? 0 : .3 * loose) - pace) * Math.min(1, dt * 4); turned = ring ? turned + pace * dt : 0;
    if (!settle) stop = null; else if (stop === null) { const on = ((Math.PI / 2 - slots[0] - turned) % full + full) % full; stop = turned + (on > 3.7 ? on - full : on); }
    const spin = settle ? mix(turned, stop, settle) : turned, rx = vw * (small ? .385 : .39), ry = Math.min(vh * (small ? .29 : .3), vw * (small ? .74 : .22)), wide = vw * (small ? .22 : .128) / unit; trace(rx, ry);
    eye.x += (eye.tx - eye.x) * .06; eye.y += (eye.ty - eye.y) * .06; let top = 0;
    food.forEach((c, i) => {
      const hero = i === 0, far = sharp / map[i][2], k = far / Math.max(.2, far - camera), near = k / far;
      let x = vw / 2 + (map[i][0] - .5) * vw * k + (Math.sin(clock * .42 + i * 1.7) * 9 - eye.x * 26) * near * drift, y = vh * .47 + (map[i][1] - .47) * vh * k + (Math.cos(clock * .5 + i * 2.3) * 11 - eye.y * 20) * near * drift;
      let s = map[i][2] * k * vw / 100 / unit, o = mix(1, .34, away), turn = Math.sin(clock * .3 + i * 2.1) * 5 * drift, blur = (near < .68 ? (.68 - near) * .042 : Math.max(0, near - 1.2) * .13) * focal + focal * .13 * away;
      const gap = hero ? 0 : ((slots[0] - slots[i]) % full + full) % full, left = gap - full * lap, tuck = hero ? 0 : lap && clamp(1 - left / .55);
      const a = spin + slots[0] - (lap ? Math.max(0, left) : gap), th = along(a), front = Math.sin(th), u = Math.cos(th) * rx, v = front * ry;
      x = mix(mix(x, vw / 2 + u - eye.x * 10 * loose, ring), vw / 2, focus); y = mix(mix(y, heart + v - eye.y * 8 * loose, ring), mid + Math.sin(clock * 1.1) * 5 * loose, focus);
      s = mix(s, wide, ring); o = mix(o, 1, ring); blur = mix(blur, 0, ring); turn = mix(turn, Math.sin(a + i) * 8, ring);
      if (hero) { s = mix(s, big, focus); turn *= 1 - settle; blur *= 1 - settle; } else { s *= 1 - .3 * tuck; o *= lap ? 1 - clamp(-left / .25) : 1; }
      c.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; c.style.opacity = o.toFixed(3);
      const coin = c.firstElementChild; coin.style.transform = `rotate(${turn.toFixed(2)}deg) scale(${(s / 2).toFixed(4)})`; blur = Math.round(blur * 2) / 2; coin.style.filter = blur ? `blur(${(blur / (s / 2)).toFixed(1)}px)` : '';
      // the headline is at 30: food on the near side of the ring passes in front of it, the rest behind
      let z = ring > .5 ? Math.round(30 + front * 20) + (front > 0) : hero ? 25 : Math.min(24, Math.round(near * 12)); if (hero) top = z; else if (tuck) z = Math.min(z, top - 1); c.style.zIndex = z;
    });
    const now = beat < 2 ? (ringT > .4 ? -1 : beat) : gatherT > .5 ? (beat > 2 ? 3 : -1) : beat < 3 && ringT > .3 ? 2 : -1;
    if (now !== line) { line = now; says.forEach((e, i) => e.classList.toggle('on', i === now)); }
  }
  // the cup you were just looking at comes down with you and takes the first place in the category grid
  const fly = $('.zc-fly'), flown = fly.firstElementChild, head = $('.zc-head'), cup = $('.zc-cup'), held = food[0], heldImg = held.querySelector('img'), pin = story.querySelector('.eq-pin'); let flying = null;
  function land() {
    const top = head.getBoundingClientRect().top, t = part(top / vh, 1, .03), on = t > 0 && t < 1;
    if (on !== flying) { flying = on; fly.style.visibility = on ? 'visible' : 'hidden'; }
    held.style.visibility = t > 0 ? 'hidden' : ''; cup.style.visibility = t < 1 ? 'hidden' : ''; if (!on) return;
    const box = scroller.getBoundingClientRect(), a = heldImg.getBoundingClientRect(), b = cup.getBoundingClientRect(), k = soft(t), lift = pin.getBoundingClientRect().top - box.top;
    const x = mix(a.left + a.width / 2, b.left + b.width / 2, k) - box.left, y = mix(a.top + a.height / 2 - lift, b.top + b.height / 2 - top + vh * .03, k) - box.top, w = a.width * (b.width / a.width) ** k;
    flown.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(w / flown.offsetWidth).toFixed(4)})`;
  }
  // a hard flick can't carry you past a line before it's been read (as in V6)
  function hold(r) {
    const long = r.height - vh, p = -r.top / long, from = at; at = p; if (p < 0 || p - from > vh * 1.2 / long) return r;
    const ends = [...STEPS, 1], i = ends.findIndex((end, i) => told[i] < READ[i] && from < end && p >= end); if (i < 0) return r;
    at = ends[i] - .004; scroller.scrollTop += r.top + at * long; return story.getBoundingClientRect();
  }

  /* ── the kitchen: what they pictured, what we saw in the dark store, and then the app comes up and the photos go into it ── */
  const kitchen = $('[data-kitchen]'), tellsK = $$('.zc-bts__say'), made = $('.zc-bts .zc-page'); let kb = -1;
  function cook(b) { if (b === kb) return; kb = b; kitchen.dataset.beat = b;  tellsK.forEach((e, n) => e.classList.toggle('on', reduce || n === b)); }
  scrollTo(made, 1273);
  // where each photo has to go to be exactly its card. The third's card is cut by the edge of the screen, and the fourth's is past it, so that one slips behind the phone
  function aim() {
    const stage = $('.zc-bts__stage'), ph = $('.zc-bts .zc-phone'), u = ph.offsetWidth * .93 / 360, left = ph.offsetLeft + ph.offsetWidth * .035, top = ph.offsetTop + ph.offsetHeight * .015;
    $$('.zc-store').forEach((e, n) => {
      const w = e.offsetWidth, h = e.offsetHeight, k = ROW.h * u / h, at = Math.min(n, 2), keep = ROW.w * u / (w * k), l = (1 - keep) * CROP[n], hidden = Math.max(0, ROW.x + ROW.step * at + ROW.w - 360) / ROW.w * keep;
      const x = left + (ROW.x + ROW.step * at + ROW.w / 2) * u - (l + keep / 2 - .5) * w * k - stage.offsetWidth / 2, y = top + (ROW.y - 1273 + ROW.h / 2) * u - e.offsetTop;
      const set = { '--tx': `${x.toFixed(1)}px`, '--ty': `${y.toFixed(1)}px`, '--ts': k.toFixed(4), '--cut': `inset(0 ${((1 - l - keep + hidden) * 100).toFixed(2)}% 0 ${(l * 100).toFixed(2)}% round ${(12 * u / k).toFixed(1)}px)` }; for (const q in set) e.style.setProperty(q, set[q]);
    });
  }
  aim(); cook(reduce ? 2 : 0);

  /* ── before and after: both screens scroll together, and what's said about them follows ── */
  const ba = $('[data-turn]'), [oldPage, newPage] = $$('.zc-ba .zc-page'), back = $('.zc-ba__new'), hand = $('.zc-ba .zc-phone'), baGlass = $('.zc-ba .zc-screen'), baSays = $$('.zc-ba__say'), baNotes = $$('.zc-ba__note').map((el, i) => { const n = i >= OLD.length ? 1 : 0, [y] = n ? NEW[i - OLD.length] : OLD[i]; return { el, n, y, k: -1 }; });
  let baAt = -1, baOn = 0, side = 0, talk = true, half = null, loading = null;
  // the phone turns over: edge-on, the screen is swapped, and the rest of the turn brings the new one round. The new page then loads, shelf by shelf
  function turnOver(n) {
    side = n; talk = false; half?.cancel(); loading?.stop(); loading = null; const way = n ? 1 : -1, face = (deg) => ({ transform: `perspective(1800px) rotateY(${deg}deg)` });
    const first = half = hand.animate([face(0), face(90 * way)], { duration: 300, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
    first.finished.then(() => {
      back.classList.toggle('on', !!n); baOn = n; baSays.forEach((e, i) => e.classList.toggle('on', i === n)); if (n) { loading = boot(back, true); loading.play(330).catch(() => {}); }
      half = hand.animate([face(-90 * way), face(0)], { duration: 560, easing: 'cubic-bezier(.16, .8, .3, 1)' }); first.cancel(); return half.finished;
    }).then(() => new Promise((r) => setTimeout(r, n ? 420 : 0))).then(() => { if (side === n) { talk = true; baAt = -1; } }).catch(() => {});      // (turned back before it was done)
  }
  // v: how far through the section. The old page scrolls, the phone turns over, then the new page scrolls
  function compare(v) {
    if (Math.abs(v - baAt) < .00005) return; baAt = v;
    const unit = baGlass.offsetWidth / 360, top = baGlass.offsetTop + baGlass.parentElement.offsetTop, tall = Math.min(baGlass.offsetHeight, baGlass.closest('.zc-ba__stage').offsetHeight - top) / unit, small = vw < 760;
    // (the old page stops at its last problem; the new one goes all the way to its end, so you see everything that's on it)
    const far = [OLD[OLD.length - 1][0] - tall * .5, SIZE['after-long'][1] / 2 + 40 - tall], y = [far[0] * part(v, .03, .385), far[1] * part(v, .5, .97)];
    scrollTo(oldPage, y[0]); scrollTo(newPage, y[1]); if (+(v > .43) !== side) turnOver(+(v > .43));
    const now = baOn;
    // a note rides beside the thing it's about, and is only there while that thing is well inside the screen. On a phone there's room for one, above
    let best = null; if (small) baNotes.forEach((o) => { if (o.n === now) { const d = Math.abs(o.y - y[o.n] - tall * .42); if (!best || d < best.d) best = { o, d }; } });
    baNotes.forEach((o) => {
      const at = (o.y - y[o.n]) / tall, k = !talk || o.n !== now ? 0 : small ? +(best.o === o) : part(at, .02, .12) * (1 - part(at, .82, .94));
      if (!small) o.el.style.transform = `translateY(${(top + (o.y - y[o.n]) * unit).toFixed(1)}px) translateY(-50%)`; else if (o.el.style.transform) o.el.style.transform = '';
      if (k !== o.k) { o.k = k; o.el.style.opacity = k.toFixed(3); }
    });
  }
  if (!reduce) compare(0);

  /* ── the product card: the questions take turns, and the card answers ── */
  const ask = $('[data-ask]'), rows = $$('.us-list button'), lifts = $$('.zc-card .cl-lift'); let turn = 0, asking = false;
  function row(i) { clearTimeout(turn); [rows, lifts].forEach((l) => l.forEach((e, n) => e.classList.toggle('on', n === i))); rows.forEach((e, n) => e.setAttribute('aria-pressed', n === i)); if (!reduce && asking) turn = setTimeout(row, 3000, (i + 1) % rows.length); }
  rows.forEach((b, i) => b.addEventListener('click', () => row(i))); row(0);

  /* ── seen, and not seen ── */
  const watch = (els, opts, fn) => { const io = new IntersectionObserver((es) => es.forEach((e) => fn(e, io)), { root: scroller, ...opts }); els.forEach((e) => io.observe(e)); off.push(() => io.disconnect()); };
  // the two pages are very tall, so they're unpacked while the section before is on screen, not when the phone first shows
  const early = ba.querySelectorAll('img'); early.forEach((i) => (i.decoding = 'sync')); watch([$('.cl'), $('.eq-goal')], { rootMargin: '60% 0px' }, (e) => { if (e.isIntersecting) early.forEach((i) => i.decode?.().catch(() => {})); });
  const MID = '-45% 0px -45% 0px';
  watch([ask], { rootMargin: MID }, (e) => { if (e.isIntersecting === asking) return; asking = e.isIntersecting; ask.classList.toggle('in', asking); if (asking) row(0); else clearTimeout(turn); });
  watch($$('[data-in], .cl li'), { threshold: .3 }, (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  watch([$('[data-clips]')], { threshold: .15 }, (e) => e.target.classList.toggle('play', e.isIntersecting));
  watch($$('.cl li'), { threshold: .5 }, (e) => e.target.classList.toggle('seen', e.isIntersecting));      // stacked on a phone, so each starts when it's reached
  const pour = $('.zc-pour'); pour.muted = true; if (!reduce) watch([pour], { threshold: .1 }, (e) => { if (e.isIntersecting) pour.play().catch(() => {}); else pour.pause(); });      // the coffee in the header is only running while you can see it
  if (!reduce) {
    watch([$('[data-result]')], { rootMargin: MID }, (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } });
    says.forEach((e) => { const over = e.querySelector('.eq-over'); if (over) pieces(over, 0); pieces(e.querySelector('h2'), over ? 70 : 30); e.querySelectorAll('h2 + p').forEach((t) => pieces(t, 220)); });
    tellsK.forEach((e) => { pieces(e.querySelector('h2'), 60); pieces(e.querySelector('h2 + p'), 260); });
    off.push(onSight(['.zc-head', '.cl', '.us', '.eq-more'].flatMap((q) => [[`${q} .eq-tag`, 0], [`${q} h2`, 30], [`${q} h2 + p`, 180]].map(([t, w]) => [$(t), w]).filter(([e]) => e)), scroller));
  }

  /* one section at a time: whatever isn't in the middle of the screen is out of focus (as in V6) */
  const slides = [...eq.children].filter((el) => !el.matches('.zc-fly')).map((el) => ({ el, on: el.querySelector(':scope > .eq-pin') || el, was: -1 })), end = slides.length - 1, goal = $('[data-words]'), said = $$('[data-words] span');
  function focusOn() {
    const box = slides.map(({ el }) => el.getBoundingClientRect());
    slides.forEach((s, i) => { const k = Math.round(Math.max(i ? part(box[i].top / vh, .36, .76) : 0, i < end ? part(box[i].bottom / vh, .64, .24) : 0) * 24) / 24; if (k === s.was) return; s.was = k; s.on.style.opacity = k ? (1 - k).toFixed(3) : ''; s.on.style.filter = k && k < 1 ? `blur(${(k * 16).toFixed(1)}px)` : ''; });
  }
  function frame(ms) {
    raf = requestAnimationFrame(frame); if (reduce) return;
    let r = hold(story.getBoundingClientRect()); const p = pinned(r); if (p !== null) place(p, ms / 1000, clamp(r.top / vh));
    focusOn(); land();
    r = goal.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) { const k = clamp((vh * .82 - r.top) / (vh * .5)) * said.length; said.forEach((w, i) => (w.style.opacity = mix(.16, 1, clamp(k - i)))); }
    const w = pinned(kitchen.getBoundingClientRect()); if (w !== null) cook(w < .3 ? 0 : w < .64 ? 1 : 2);
    const v = pinned(ba.getBoundingClientRect()); if (v !== null) compare(v);
  }
  seat(); document.fonts?.ready.then(seat);
  const ro = new ResizeObserver(() => { seat(); aim(); baAt = -1; if (reduce) place(.6, 0); }); ro.observe(scroller);
  place(reduce ? .6 : 0, 0); raf = requestAnimationFrame(frame);
  // with ?type in the address, a panel to try out the type in the before and after notes
  let gone = false; if (new URLSearchParams(location.search).has('type')) import('./type-panel.js').then(({ typePanel }) => { if (!gone) off.push(typePanel(root, root.closest('.drawer') || document.body)); });
  return () => { gone = true; cancelAnimationFrame(raf); clearTimeout(turn); endOpening?.(); live?.stop(); ro.disconnect(); off.forEach((f) => f()); };
}
