// V12 · the way down. The egg flies in from the left (FLY_IN seconds, by itself), and the scroll brings us from 30,000 ft to the ground,
// in screens of scroll (s). FEET says how high we are at each point; the line (.alt) shows it, and the clouds get closer with it:
//
//   0     30,000 ft: the name, and the egg
//   .1    15,000 ft: the names leave at their own speeds, clouds go past, and the egg flies down with us, to sit over the intro,
//         which lights up letter by letter from .95
//   1.75  the egg flies off; the words dim, and each company's icon lets a card out, onto a pile
//   DEAL  10,000 ft: the pile slides apart into a row, complete by ROW; it then holds still (on a phone it runs sideways with the scroll)
//   DROP  one screen down to the ground, and it goes exactly as fast as you scroll, like any page
//
//   The pile and the row are tied to the scroll, so however fast you go, the cards are open before the page moves on.
//   Stop halfway, and the page glides on by itself to the finished row (or back to the words, if you were going up).
import { caseView } from './case.js';
import { clouds } from './clouds.js';
import { hey, TALK } from './hey.js';
import { pen } from './pen.js';
import { glass } from './glass.js';
import { KINDS } from './cards.js';
import { meow, tap, forms, hop, listen, purring, writes, brushes } from './sound.js';
import { hand } from './hand.js';
import { bubble } from './bubble.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t), ease = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), span = (t, a, b) => clamp((t - a) / (b - a));
const settle = (t) => 1 - (1 - t ** 1.6) ** 4;      // leaves gently, and takes most of its time arriving

const PILE = 1.7, NEXT = .1, FAN = 2.12, DEAL = 2.2, ROW = 2.95, PAN = innerWidth < 960 ? .9 : .65, DROP = ROW + PAN, SCREENS = DROP + 1;      // when each part starts, and how long the row takes to go by
const at = (s) => s / SCREENS, FLY_IN = 2.9, HEY = 1.3, SIGN = .72, LEAD = .35;      // the opening, one thing leading to the next: she surfs in, the greeting gathers, and then the name (SIGN: how far the greeting has come by then)
export const RIDE = { screens: SCREENS, first: at(ROW), about: at(1.62) };
// how the pile lies, from the top: a turn, and a nudge as a share of a card. BORN: the order on the pile, bottom first.
const LIE = [[4, .02, 0], [-6, -.07, .02], [11, .10, .01], [-13, -.13, .03]], BORN = [0, 1, 2], SMALL = .6;

// a value along the scroll: smooth through its points, never past them (Fritsch–Carlson)
const track = (P) => {
  const n = P.length, D = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])), M = P.map((_, i) => (i === 0 || i === n - 1 ? 0 : D[i - 1] * D[i] <= 0 ? 0 : 2 / (1 / D[i - 1] + 1 / D[i])));
  return (x) => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * M[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * M[i + 1]; };
};
// in screen heights: where the text is, and how much blue lies over the clouds
const TINT = track([[at(.15), 0], [at(.95), 1], [at(DEAL), 1], [at(DEAL + .7), .8], [1, .8]]);
const TEXT = track([[at(.22), .85], [at(1), 0], [1, 0]]), LIT = [at(.92), at(1.6)];
const FEET = track([[at(.1), 30000], [at(1), 15000], [at(PILE), 15000], [at(DEAL + .3), 10000], [1, 10000]]);
const STOPS = [[0, 'Hello'], [at(1.62), 'About me'], [at(ROW), 'The work'], [1, 'Let’s talk']];

const px = (v) => v.toFixed(2);
export function deck({ reduce, fine, seek }) {
  const sec = document.querySelector('.ride'), hero = sec.querySelector('.hero'), box = sec.querySelector('.deck'), head = sec.querySelector('.deck__head'), end = sec.querySelector('.foot');
  const blue = sec.querySelector('.story__blue'), text = sec.querySelector('.story'), letters = [], egg = hero.querySelector('.stage__egg'), field = sec.querySelector('.field'), land = field.querySelector('.field__land');
  const marks = []; let puffy = null;
  {   // each letter on its own, kept together in words; screen readers get the sentence. A company (<b>) also gets
      // its puffy icon in front of it (puffs.js)
    const say = text.textContent, all = document.createElement('span'), span = (cls, t) => { const e = document.createElement('span'); if (cls) e.className = cls; if (t) e.textContent = t; return e; };
    all.setAttribute('aria-hidden', 'true');
    let word = null;
    const put = (t, into) => { for (const ch of t) { const s = span('', ch); into.append(s); letters.push({ s, o: -1 }); } };
    text.childNodes.forEach((n) => {
      if (n.nodeName === 'B') {
        const from = letters.length, puff = document.createElement('canvas'); puff.className = 'story__puff'; word = span('story__word'); word.append(puff);
        n.textContent.split(/( )/).forEach((t) => (t === ' ' ? word.append('\u00a0') : put(t, word))); all.append(word); marks.push({ puff, from, on: -1 }); return;
      }
      n.textContent.split(/( )/).forEach((t) => { if (t === ' ') { all.append(' '); word = null; } else if (t) { if (!word) all.append(word = span('story__word')); put(t, word); } });
    });
    text.replaceChildren(span('sr-only', say), all);
  }
  const cards = [...box.querySelectorAll('.card')].map((el, i, all) => ({
    i, late: BORN[i], deep: all.length - 1 - BORN[i], el, turn: el.querySelector('.card__turn'), words: el.querySelector('.card__words'), phone: el.querySelector('.card__phone'),
    hasCase: !!el.dataset.case, ph: 1,
  }));
  // the three icons in the sentence
  // (after the climb, so making them doesn't make it stutter)
  const makePuffs = () => import('../v8/puffs.js').then(({ puffs }) => { puffy = puffs(marks.map((m) => m.puff), { one: true }); marks.forEach((m, i) => puffy.draw(i, 0, { x: 0, y: 0 })); }).catch(() => marks.forEach((m) => m.puff.remove()));
  const view = caseView({ reduce, aside: '.card, .deck__head, .alt, .story, .talk',
    reach: (el) => { if (row.run) seek(pOf(stop(cards.findIndex((c) => c.el === el) * step())), { immediate: true, force: true }); } });      // (the row runs sideways: bring that card in, for when it's closed)

  // the middle of each icon, with the text at rest: where the cards come out
  let from = null;
  function sources() {
    const a = sec.getBoundingClientRect(), lift = TEXT(P) * H;
    from = marks.map(({ puff }) => { const r = puff.getBoundingClientRect(); return { x: r.left + r.width / 2 - a.left, y: r.top + r.height / 2 - a.top - lift }; });
  }
  // how far along things are, 0–1 (deal: 0–DEALT): each card leaving its icon, the pile fanning, the row being dealt.
  // They follow the scroll, a touch behind it, which takes the steps out of a mouse wheel
  const play = { out: marks.map(() => (reduce ? 1 : 0)), fan: reduce ? 1 : 0, deal: reduce ? 9 : 0 }, FLY = .3, OPEN = 1.5, GAP = .05, DEALT = OPEN + GAP * 2;
  let q = 0, still = 0, s0 = 0, way = 1, held = false;
  function advance(dt, s) {
    if (reduce) return;
    q = Math.abs(s - q) > 2 ? s : q + (s - q) * (1 - Math.exp(-dt * 14));
    play.out.forEach((_, i) => { play.out[i] = span(q, PILE + i * NEXT, PILE + i * NEXT + FLY); });
    play.fan = smooth(span(q, FAN, FAN + .14)); play.deal = span(q, DEAL, ROW - .06) * DEALT;
    // stopped halfway: carry on the way you were going
    if (Math.abs(s - s0) > .0004) { way = s > s0 ? 1 : -1; still = 0; } else still += dt;
    s0 = s;
    if (still > .16 && !held && s > PILE + .03 && s < ROW - .02) { still = -1; seek(at(way > 0 ? ROW : 1.62), { duration: way > 0 ? mix(.5, 1.1, span(ROW - s, 0, 1)) : .8 }); }
  }
  if (!reduce) { addEventListener('touchstart', () => { held = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach((n) => addEventListener(n, (e) => { held = e.touches.length > 0; still = Math.min(still, 0); }, { passive: true })); }

  let W = 1, H = 1, P = 0, air = null, grass = null, k = 1, intro = 0, rest = { x: 0, y: 0 }; const S = () => P * SCREENS;
  const row = { w: 1, h: 1, gap: 1, x: 0, y: 0, run: 0, pan: 0 };
  function layout() {
    W = sec.clientWidth; H = sec.clientHeight; from = null;
    const kind = KINDS[document.documentElement.dataset.cards], small = W < 761, pad = small ? 22 : W * .067;
    // the cards take most of the height between the bar + arrows and the words + button (sizes as in style.css)
    const roomy = kind?.[5] && !small && W >= 960;      // (three across, and no arrows over them)
    const top = roomy ? clamp(H * .1, 72, 110) : small ? 126 : clamp(W * .022, 16, 42) + 76 + clamp(H * .02, 12, 22);
    const foot = roomy ? clamp(H * .125, 88, 124) : kind?.[3] ? (small ? 110 : clamp(H * .14, 84, 150)) : small ? 180 : clamp(H * .02, 12, 20) + clamp(W * .02, 19, 36) + clamp(W * .0115, 13.5, 19) * 1.95 + clamp(H * .036, 18, 40) + clamp(W * .0092, 12, 17) * 2.7 + 16;
    const shape = kind ? kind[small ? 2 : 1] : small ? .7 : .8;
    row.gap = small ? 14 : W * .02; const three = W < 960 ? W : (W * (roomy ? .88 : .8) - row.gap * 2) / 3;      // all three side by side, clear of the altitude line
    row.h = Math.min((H - top - foot) * (small ? .92 : roomy ? .96 : .86), (small ? W * .8 : Math.min(three, W * .34)) / shape); row.w = row.h * shape;
    const all = cards.length * row.w + (cards.length - 1) * row.gap;
    const more = all + (roomy ? 0 : pad * 2) > W + 2; head.querySelector('.deck__nav').hidden = !more; row.x = (more ? pad : (W - all) / 2) + row.w / 2;
    row.run = more ? all + pad * 2 - W : 0;
    row.y = top + (H - top - foot) / 2; if (small) row.y = Math.max(top + row.h / 2, H * .43); if (kind) row.y += kind[4] * row.w * .5;
    box.style.setProperty('--cw', `${row.w}px`);      // the words are sized to the card
    for (const c of cards) { c.el.style.width = `${row.w}px`; c.turn.style.height = `${row.h}px`; }
    Object.assign(head.style, { left: `${row.x - row.w / 2}px`, right: `${more ? pad : row.x - row.w / 2}px`, top: `${row.y - row.h / 2}px` });
    air?.resize(W, H); k = Math.min(W / 1920, H / 1080); rest = { x: W / 2 + 10 * k, y: H / 2 + 116 * k }; intro = text.offsetTop - text.offsetHeight / 2;      // (where the egg sits in the composition, style.css)
    grass?.resize(W, H); if (hello) hello.resize(); bye?.resize();
  }

  /* ───────── the row: drag, swipe, sideways wheel, arrows. All of them just move the scroll ───────── */
  const settled = () => play.deal >= (reduce ? 1 : DEALT) && S() > ROW - .15 && S() < DROP + .15;
  const pOf = (pan) => at(ROW + PAN * clamp(pan)), step = () => (row.w + row.gap) / Math.max(1, row.run);
  const stops = () => { return [...cards.map((c, i) => i * step()).filter((v) => v < .98), 1]; };      // each card at the left edge, then the last ones
  const stop = (pan) => stops().reduce((a, b) => (Math.abs(b - pan) < Math.abs(a - pan) ? b : a));
  const nav = [...head.querySelectorAll('button')];
  nav.forEach((b) => b.addEventListener('click', () => { const all = stops(); seek(pOf(+b.dataset.step > 0 ? all.find((v) => v > row.pan + .02) ?? 1 : all.findLast((v) => v < row.pan - .02) ?? 0)); }));
  let drag = null, dragged = 0;
  box.addEventListener('pointerdown', (e) => { if (e.button || !row.run || !settled() || e.target.closest('button')) return; drag = { id: e.pointerId, x: e.clientX, pan: row.pan, v: 0, lx: e.clientX, lt: performance.now(), on: false }; });
  box.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(dx) < 6) return; drag.on = true; box.setPointerCapture(e.pointerId); box.classList.add('is-held'); }
    const now = performance.now(); drag.v = mix(drag.v, (e.clientX - drag.lx) / Math.max(4, now - drag.lt), .5); drag.lx = e.clientX; drag.lt = now;
    seek(pOf(drag.pan - dx / row.run), { immediate: true });
  });
  const letGo = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; box.classList.remove('is-held'); if (!d.on) return;
    dragged = performance.now(); if (performance.now() - d.lt > 90) d.v = 0;
    seek(pOf(stop(d.pan - (d.lx - d.x) / row.run - d.v * 260 / row.run)), { duration: .7 });
  };
  box.addEventListener('pointerup', letGo); box.addEventListener('pointercancel', letGo);
  box.addEventListener('dragstart', (e) => e.preventDefault());
  box.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !row.run || !settled()) return; e.preventDefault(); e.stopPropagation(); seek(pOf(row.pan + e.deltaX / row.run), { immediate: true }); }, { passive: false });

  /* ───────── a card with a case study opens it ───────── */
  function open(c, from) {
    if (view.busy() || !settled()) return;
    tap(); view.open(c.el, from);
  }
  for (const c of cards) {
    if (!c.hasCase) continue;
    const link = c.el.querySelector('[data-read]'); ['pointerenter', 'focusin'].forEach((n) => c.el.addEventListener(n, () => view.ready(c.el), { once: true }));
    link.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (performance.now() - dragged > 250) open(c, link); });
    c.turn.addEventListener('click', (e) => { if (e.target.closest('a')) return; if (performance.now() - dragged > 250) open(c, link); });
  }

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  if (fine && !reduce) addEventListener('pointermove', (e) => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; });
  let on = false, last = 0, clock = 20, speed = 0, p0 = 0, beat = 0;
  function tick(t) {
    if (!on) return;
    requestAnimationFrame(tick);
    if (view.covers()) { last = 0; palm.frame(.016, false); purring(false); return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t; if (!reduce) clock += dt;
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    speed = mix(speed, clamp(Math.abs(P - p0) / dt * 3.2), .06); p0 = P;
    const s = S(); beat ^= 1; advance(dt, s);      // once the cards are out, half the icons are redrawn each frame

    const ty = TEXT(P);
    blue.style.opacity = TINT(P).toFixed(3);
    const reading = ty < .79 && (reduce ? s < DEAL : play.deal < .5) && s < DROP; text.style.visibility = reading ? 'visible' : 'hidden';
    if (reading) {
      text.style.transform = `translateY(calc(-50% + ${px(ty * H)}px))`;
      const head = clamp((P - LIT[0]) / (LIT[1] - LIT[0])) * (letters.length + 12);
      letters.forEach((l, i) => { const o = +mix(.16, 1, clamp((head - i) / 12)).toFixed(2); if (o !== l.o) l.s.style.opacity = l.o = o; });
      marks.forEach((m, i) => {      // the icon springs up as the light gets to it
        const k = clamp((head - m.from + 2) / 13), on = +(1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2).toFixed(3);
        if (on !== m.on) { m.on = on; m.puff.style.transform = `scale(${mix(.62, 1, on).toFixed(3)}) rotate(${((1 - on) * -14).toFixed(1)}deg)`; m.puff.style.opacity = mix(.14, 1, clamp(k * 1.8)).toFixed(3); }
        if (reduce ? m.lit !== on : play.deal === 0 && i % 2 === beat && (on > .02 || !m.lit)) { m.lit = reduce ? on : !!puffy; puffy?.draw(i, clock, ptr); }
      });
    }
    // the words step back while the cards are out; the icons stay bright
    const dim = +(1 - .62 * (reduce ? 0 : smooth(clamp(play.out[0] / .6)))).toFixed(3); if (dim !== text.dim) { text.dim = dim; text.style.color = `rgba(255, 255, 255, ${dim})`; }
    text.style.opacity = ((1 - (reduce ? smooth(span(s, DEAL - .4, DEAL)) : smooth(clamp(play.deal / .5)))) * (1 - smooth(span(s, DEAL + .4, DROP)))).toFixed(3);      // (gone by the end, however fast you got there)

    // the cards
    const show = s > (reduce ? DEAL : 1.3); box.style.visibility = show ? 'visible' : 'hidden';
    if (show) {
      if (!from) sources();
      row.pan = clamp((s - ROW) / PAN);
      const star = fine && !reduce && !drag && document.documentElement.dataset.cards && settled() ? cards.findIndex((c) => c.el.matches(':hover, :has(a:focus-visible)')) : -1;      // the card you're on: the others turn to it, only just
      cards.forEach((c, i) => {
        // out of the icon: the whole card, from a point in the middle of it, swelling over it first, then travelling to the pile
        const u = play.out[i] ?? play.out[0], v = clamp((play.deal - c.deep * GAP) / OPEN), under = i > 2 ? LIE[2] : null, f = smooth(play.fan);
        const e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, o = from[i] ?? from[0], out = settle(v), way = out * (1 - out) * 4;
        const lay = (n) => (under ? mix(under[n], LIE[c.deep][n], f) : LIE[c.deep][n]);
        let x = mix(o.x, W / 2 + lay(1) * row.w, e), y = mix(o.y, H * .5 + lay(2) * row.h, e), rz = lay(0) * (.75 + f * .45) * e, ry = 0, rx = 0, k = Math.max(.001, SMALL * (1 - (1 - u) ** 2));
        // what's heard: once as it lets go of its icon (or goes back in), and once as it's in its place. Not for a page that opens halfway down
        const loose = u > .05, home = v > .62; if (!reduce && i < 3 && c.loose !== undefined && s < DROP) { if (loose !== c.loose) forms(loose ? 'pop' : 'tuck', i); if (home && !c.home) forms('land', i); } c.loose = loose; c.home = home;
        if (u !== c.u) {
          c.u = u; c.turn.style.opacity = u > 0 && (!under || u === 1) ? 1 : 0;
          // the icon swells as it lets go, then settles
          if (marks[i]) marks[i].puff.style.scale = (1 + (u < .4 ? .3 * Math.sin(Math.PI * u / .4) : -.05 * Math.sin(Math.PI * (u - .4) / .6))).toFixed(3);
        }
        // then all of them slide apart into the row at once, straightening and growing on the way, leaning a little into the move
        x = mix(x, row.x + i * (row.w + row.gap) - row.pan * row.run, out); y = mix(y, row.y, out);
        rz = mix(rz, 0, out); ry += way * clamp((row.x + i * (row.w + row.gap) - W / 2) / W, -.5, .5) * 14; k = mix(k, 1, out);
        c.gaze = mix(c.gaze ?? 0, star < 0 ? 0 : Math.sign(star - i) * 3.5, 1 - Math.exp(-dt * 5.5)); ry += out * c.gaze;
        if (!reduce) { ry += out * ptr.x * 3.5; rx += out * -ptr.y * 2.5; }
        c.el.style.zIndex = c.late + 1; if (!fine) c.el.classList.toggle('is-near', settled() && Math.abs(x - W / 2) < row.w * .4);      // (no pointer: the card in the middle is the one that opens up)
        c.el.style.transform = `translate(${px(x - row.w / 2)}px, ${px(y - row.h / 2)}px)`;
        c.turn.style.transform = `perspective(1500px) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${k.toFixed(4)})`;
        const say = reduce ? 1 : smooth(clamp((v - .5) / .35)); c.words.style.opacity = say.toFixed(3); c.words.style.visibility = say > .02 ? 'inherit' : 'hidden';
      });
      if (reduce) box.style.opacity = smooth(clamp((s - DEAL) / .5)).toFixed(3);
      const title = smooth(clamp((play.deal - OPEN * .6) / .45)); head.style.opacity = title.toFixed(3); head.style.visibility = title > .02 ? 'inherit' : 'hidden';
      nav[0].disabled = row.pan < .01; nav[1].disabled = row.pan > .99;
    }
    box.classList.toggle('is-ready', settled());
    bar();
    flight(dt, s);
  }
  /* ───────── up, and down: the climb, how high we are, and the landing ───────── */
  const alt = sec.querySelector('.alt'), now = alt.querySelector('.alt__now'), num = now.querySelector('b'), what = now.querySelector('span'), sky = () => sec.querySelector('.ride__sky');
  alt.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => seek(STOPS[i][0], { duration: 1.6 })));
  const stage = hero.querySelector('.stage'), part = (q) => hero.querySelector(q), puffs = [...sec.querySelectorAll('.drift')];
  // how much faster than the scroll each part of the first screen goes up: near things faster, far things slower
  const LAYERS = [[part('.stage__name--first'), .56, 0], [part('.stage__name--last'), .56, 0], [part('.stage__hey'), .62, 0]];
  // the cloud in front of him: how wide (as a share of the height), where its middle is, seconds to cross, where it starts, how solid
  const PASS = [[.48, .72, 9, 0, .8]], passing = [...sec.querySelectorAll('.pass')];
  let travel = 0, across = 0, pace = 1;
  let bye = null, told = 0, hello = null, said = reduce ? 1 : 0, flown = reduce ? 1 : 0, ready = false, there = false, shown = '', called = '', bank = 0, was = null;
  // the six poses, and how long each is held (in seconds): she stands, sinks into it, throws an arm up, and finds her feet again.
  // Only while the egg's really going somewhere: once it's parked she finishes the move she's in, and stands, with just the ends of her hair
  // and the cat's tail in the wind: three small pictures of that corner, put into the first pose
  const HOLD = [.52, .17, .17, .40, .30, .21], LAP = HOLD.reduce((a, b) => a + b), poses = [...egg.children], wind = [poses[0]], BREEZE = .24; let frame = poses[0], idle = 0, posed = false, surf = 0, moved = 9;
  Promise.all(poses.map((p) => p.decode())).then(() => { posed = true; }).catch((e) => console.warn('V12: she stands still', e));
  if (!reduce) Promise.all([1, 2, 3].map(async (n) => { const m = new Image(); m.src = `assets/idle-${n}.webp`; await Promise.all([m.decode(), poses[0].decode()]); const c = Object.assign(document.createElement('canvas'), { width: 1368, height: 988 }), g = c.getContext('2d'); g.drawImage(poses[0], 0, 0); g.clearRect(474, 48, 200, 260); g.drawImage(m, 474, 48); return c; })).then((all) => { egg.append(...all); wind.push(...all); }).catch((e) => console.warn('V12: no wind', e));
  // put the pointer on her and she feels for her balance, and the egg gives a little that way; press, and she jumps: a crouch, up off the egg and down again in one even curve, while it dips under her and rocks back.
  // For that she's cut off the egg: the egg alone, her shadow on it, and her in the air (hop-*.webp, fetched once there's a reason to)
  const CROUCH = .26, AIR = .74, HIGH = 168, SINK = HOLD[0] + HOLD[1] + HOLD[2], give = { y: 0, vy: 0, r: 0, vr: 0, lean: 0 }; let hopping = -1, apart = null, landed = false;
  const cutouts = () => (apart ||= Promise.all(['egg', 'shade', 'up', 'top'].map(async (n) => { const m = new Image(); m.alt = ''; m.src = `assets/hop-${n}.webp?v=2`;      /* (v: a new address when the pictures change. Browsers keep the old ones for a day) */ await m.decode(); return m; })).then((all) => { all[1].style.transformOrigin = '45% 77%'; frame.before(...all); apart.all = all; }).catch((e) => { console.warn('V12: she can’t jump', e); apart = null; }));
  if (!reduce) {
    const her = Object.assign(document.createElement('button'), { type: 'button', className: 'stage__hop' }); her.setAttribute('aria-label', 'Jump'); egg.append(her);
    her.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; cutouts(); if (!surf && hopping < 0) surf = HOLD[0]; });
    her.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = her.getBoundingClientRect(); give.lean = clamp((e.clientX - r.left) / r.width, 0, 1) * 2 - 1; }); her.addEventListener('pointerleave', () => { give.lean = 0; });
    her.addEventListener('click', async () => { if (hopping >= 0 || flown < 1 || !posed) return; await cutouts(); if (apart?.all && hopping < 0) { hopping = 0; landed = false; } });
  }
  const show = (el) => { if (el !== frame) { frame.classList.remove('is-on'); el.classList.add('is-on'); frame = el; } };
  function jump(dt) {      // true while it's hers to say which picture is up
    give.vy += (-190 * give.y - 11 * give.vy) * dt; give.y += give.vy * dt; give.vr += ((give.lean * 1.6 - give.r) * 60 - 9 * give.vr) * dt; give.r += give.vr * dt;
    if (hopping < 0) return false; const was = hopping; hopping += dt; const [plate, shade, up, top] = apart.all, t = (hopping - CROUCH) / AIR;
    if (t < 0) { show(poses[hopping < .09 ? 2 : 3]); give.vy += 260 * dt; return true; }
    if (was < CROUCH) { hop('up'); give.vy += 190; give.vr -= 9; }
    if (t < 1) {
      const high = 4 * t * (1 - t), air = t > .24 && t < .72 ? top : up; show(air); plate.classList.add('is-on'); shade.classList.add('is-on'); (air === top ? up : top).classList.remove('is-on');
      air.style.transform = `translateY(${px(-high * HIGH - give.y)}px) rotate(${((t - .5) * -5).toFixed(2)}deg)`; shade.style.opacity = (1 - high * .62).toFixed(3); shade.style.transform = `translateX(${px(-high * 46)}px) scale(${(1 - high * .22).toFixed(3)})`; return true;
    }
    // down: her knees take it, and she finds her feet again the way she always does
    if (!landed) { landed = true; hop('down'); give.vy += 300; give.vr += 12; plate.classList.remove('is-on'); shade.classList.remove('is-on'); shade.style.opacity = ''; } hopping = -1; surf = SINK; return false;
  }
  // where the egg is (its middle, in px), how big, and how it tips
  function path(s) {
    const t = 1 - (1 - flown) ** 2.1, left = 1 - t, wave = Math.sin(t * Math.PI * 2.6 + .5) * left ** .8 * H * .21;      // in from the left, in waves that die down
    let x = rest.x - left * (W * .5 + 620 * k), y = rest.y + wave, z = 1 - left * .22;
    // down with us, in one long curve, to its place just over the intro's first line
    const e = smooth(span(s, .06, 1.02)), over = Math.min(.8, H * (W < 761 ? .148 : .176) / (627 * k)), sits = Math.max(H * .155, intro - H * .035 - 400 * over * k); if (e) { x = mix(x, W * .5, e) + Math.sin(e * Math.PI) * W * .23; y = mix(y, sits, e) + Math.sin(e * Math.PI) * H * .17; z = mix(z, over, 1 - (1 - e) ** 1.5); }
    // and away, up to the right
    const o = span(s, PILE - .12, PILE + .62); if (o) { x += o ** 1.6 * (W * .55 + 500 * k); y += Math.sin(o * Math.PI * 1.5) * H * .05 - o ** 2 * H * .10; z *= 1 + o * .5; }
    return { x, y, z };
  }
  // the pills are glass, but soft: touch one and it gives a little, to the end, even if you've left
  document.querySelectorAll('.glass').forEach(glass); if (!reduce) document.querySelectorAll('.glass').forEach((a) => { a.addEventListener('pointerenter', () => a.classList.add('is-jiggling')); a.addEventListener('animationend', () => a.classList.remove('is-jiggling')); });
  const cat = end.querySelector('.pabo'), LINES = [['Meow', 'meow'], ['Treats first', 'ask'], ['Excuse me?', 'chirp'], ['Purrr', 'purr'], ['Can’t stop, very busy', 'chirp'], ['Do I poke you?', 'ask'], ['My lawyer will hear about this', 'chirp']]; let line = 0, grabbed = 0, fond = 0; const purr = bubble(reduce), palm = hand(reduce);
  // what Pabo has to say: when the hand comes onto him, while he's petted, and when it stops. Each list is gone through in a new order every time, so nothing comes round again soon
  const SASS = {
    hover: ['Can’t stop, very busy', 'Do you have an appointment?', 'Oh, it’s you again', 'I’m the popular one', 'I don’t do autographs', 'This hill is mine', 'You’re in my light', 'Look all you want'],
    pet: ['Fine, five minutes', 'A little to the left', 'This changes nothing', 'Purrr', 'Not bad, for a human', 'You may continue', 'Don’t tell anyone', 'Ears next, please', 'I’m still the boss', 'Hire my mom already'],
    bye: ['Did I say stop?', 'That’s it?', 'Rude', 'I was nearly asleep'],
  }, unsaid = {}, lately = {};
  const sass = (of) => { if (!unsaid[of]?.length) { unsaid[of] = lately[of] ? [...SASS[of]].sort(() => Math.random() - .5) : [...SASS[of]]; if (unsaid[of][0] === lately[of]) unsaid[of].push(unsaid[of].shift()); } return (lately[of] = unsaid[of].shift()); };
  // (if he's already saying something, that bubble closes first)
  let words = null, calmly = 0; const speak = (text, ms) => { const now = performance.now(), from = words && now > words.from && now < words.till ? now + 170 : now; words = { text, from, till: from + ms, told: false }; calmly = words.till + 1500; };
  const greet = () => { if (performance.now() > calmly) speak(sass('hover'), 2300); };
  cat.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') greet(); });
  // Pabo comes after the pointer, wherever it goes on the ground. A finger has none: tap the grass, and that's where he goes, for a while. Click him, and he stops and says something
  let tapped = 0; const lure = (e) => { const r = e && there && on && !view.covers() && field.getBoundingClientRect(); grass?.lure(r ? { x: e.clientX - r.left, y: e.clientY - r.top } : null); };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lure(e); }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => lure(null)); addEventListener('blur', () => lure(null));
  addEventListener('click', (e) => { if ((e.pointerType ? e.pointerType === 'mouse' : fine) || !there || e.target.closest('a, button')) return; clearTimeout(tapped); lure(e); tapped = setTimeout(lure, 9000); });
  cat.addEventListener('click', (e) => { e.stopPropagation(); grass?.poke(); const [text, sound] = LINES[line++ % LINES.length]; speak(text, 2000); meow(sound); });
  // the name is written by hand (pen.js) once the greeting's there, from "i'm" to the last l, and it never moves. So is "Like my work?", every time you come down to it
  const names = [part('.stage__name--first'), part('.stage__name--last')], ask = end.querySelector('.ground__ask'); let named = reduce ? 1 : 0, inkName = null, inkAsk = null, asked = false, haste = 1, lead = 0;
  const plain = (all) => (e) => { console.warn('V13: the script just appears', e); all.forEach((p) => { p.classList.remove('is-writing', 'is-blank'); p.querySelector('.pen')?.remove(); }); };
  if (!reduce) { [...names, ask].forEach((p) => p.classList.add('is-blank')); pen(names).then((ink) => { inkName = ink; names.forEach((p) => p.classList.remove('is-blank')); }).catch((e) => { plain(names)(e); named = 1; }); }
  function flight(dt, s) {
    const root = document.documentElement.classList;
    // in from the left, by itself; a scroll hurries it along
    if (ready && !land.early) { land.early = true; import('./field.js').catch(() => {}); }      // the hills' code comes down while he flies in, so they and Pabo are up sooner
    if (ready && flown < 1) flown = Math.min(1, flown + dt * (s > .01 ? 2.4 : 1) / FLY_IN);
    haste = s > .01 ? 2.4 : 1; if (!named && inkName && said >= SIGN) { named = .5; inkName.write({ pace: () => haste, hear: (n) => writes(n, haste) }).then(() => { named = 1; }); }
    if (flown > .2 && said < 1) said = hello === false ? 1 : hello ? Math.min(1, said + dt * (s > .01 ? 2.4 : 1) / HEY) : 0;      // the greeting gathers while he's still on his way
    if (flown === 1 && named === 1 && makePuffs.done !== true) { makePuffs.done = true; makePuffs(); if (!reduce) pen([ask]).then((ink) => { inkAsk = ink; ask.classList.remove('is-blank'); }).catch(plain([ask])); hey(end.querySelector('.ground__title canvas'), TALK, brushes).then((b) => { bye = b; b.resize(); end.classList.add('is-cloud'); }).catch((e) => console.warn('V12: plain title', e)); setTimeout(() => import('./field.js').then(({ hill }) => hill(land, { small: W < 761, reduce })).then((g) => { grass = g; layout(); listen(); }).catch((e) => { console.warn('V12: no hill', e); field.classList.add('is-plain'); }), reduce || s > .01 ? 0 : 700); }
    const fell = span(s, DROP, SCREENS), feet = FEET(P) * (1 - fell);

    // the line
    alt.style.setProperty('--a', (feet / 30000).toFixed(4));
    const say = `${(feet > 29990 ? 30000 : Math.round(feet / 50) * 50).toLocaleString('en-US')} ft`; if (say !== shown) num.textContent = shown = say;
    const name = fell > .5 ? 3 : s > 2 ? 2 : s > .5 ? 1 : 0; if (STOPS[name][1] !== called) { what.textContent = called = STOPS[name][1]; alt.querySelectorAll('button').forEach((b, i) => (i === name ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); }

    // he's on the go: everything streams past him, fastest as he flies in, and it eases off as we come down to read
    const calm = 1 - smooth(span(s, .05, 1));
    pace = mix(pace, (.22 + .78 * calm) * (1 + 1.6 * (1 - flown) * +ready), .05); if (!reduce) { travel += dt * pace; if (named === 1) across += dt * pace; }      // (the cloud in front waits until the opening's done)
    passing.forEach((el, i) => {
      const [wide, high, time, from, solid] = PASS[i], small = W < 761, w = wide * H * (small ? .62 : 1), lap = across / time + from, u = lap % 1, on = s < 1 && air && !reduce;
      el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      if (el.w !== w) el.style.width = `${px(el.w = w)}px`;
      const y = (small ? .5 + (high - .5) * .62 : high) * H + Math.sin(Math.floor(lap) * 2.4 + i) * H * .018 - s * (1 + i * .15) * H;
      el.style.opacity = (solid * smooth(clamp(flown * 3))).toFixed(3);
      el.style.transform = `translate3d(${px(mix(W + 20, -w - 20, u) + ptr.x * -5 * (i + 1))}px, ${px(y - w * .217)}px, 0) scaleX(${(Math.floor(lap) + i) % 2 ? -1 : 1})`;
    });

    // the egg flies in first; the words slide out from it once it's nearly there
    const seen = s < PILE + .64; hero.style.visibility = seen ? 'visible' : 'hidden'; root.toggle('is-climbing', said < SIGN); root.toggle('is-off', s > .06);
    if (seen) {
      const a = path(s), b = was ?? a, vx = (a.x - b.x) / Math.max(dt, .004), vy = (a.y - b.y) / Math.max(dt, .004); was = a;
      bank = mix(bank, clamp(vy / W * 26, -13, 13) + clamp(vx / W * 5, -4, 6), .12);      // it leans into its flight
      egg.style.transform = `translate(${px((a.x - rest.x) / k + ptr.x * 10 + (reduce ? 0 : Math.sin(clock * .43) * 11 * calm))}px, ${px((a.y - rest.y) / k + ptr.y * 6 + (reduce ? 0 : Math.sin(clock * .9) * 10) + give.y)}px) scale(${a.z.toFixed(4)}) rotate(${(reduce ? 0 : Math.sin(clock * .6) * 1.1 + 1.6 * calm + bank + give.r).toFixed(2)}deg)`;
      if (posed && !reduce && !jump(Math.min(dt, .04))) {
        moved = Math.hypot(vx, vy) > W * .035 ? 0 : moved + dt; const going = moved < .2;
        if (going && !surf) surf = HOLD[0]; else if (surf) { surf += dt; if (surf >= LAP) surf = going ? surf - LAP + .001 : 0; }
        let t = surf, i = 0; while (i < 5 && t >= HOLD[i]) t -= HOLD[i++]; idle = surf ? 0 : idle + dt;
        const now = surf ? poses[i] : wind[Math.floor(idle / BREEZE) % wind.length]; show(now); }
      const go = s < 1.1 ? Math.max(0, s) : 1.1;
      LAYERS.forEach(([el, v, side], i) => { el.style.transform = go ? `translate(${px(i < 2 ? 0 : (side * go * W + ptr.x * 4 * i) / k)}px, ${px(-go * v * H / k)}px)` : ''; if (i < 2) { const off = go > 0; el.style.transition = off ? 'none' : ''; el.style.opacity = off ? (1 - span(go, .01, .1)).toFixed(3) : ''; } });      // the name is gone as soon as you leave
      if (hello && s < 1.05) hello.draw(smooth(said) * (1 - smooth(span(s, .04, .7))), clock, ptr);      // scrolling blows it away
      stage.classList.toggle('is-gone', s > 1.05);
    } else was = null;
    // clouds go past on the way down to the intro, closer than everything else
    puffs.forEach((el, i) => { const u = span(s, [.02, .16, .10][i], [.86, 1.12, .98][i]), on = u > 0 && u < 1 && !reduce; el.style.visibility = on ? 'visible' : 'hidden'; if (on) el.style.transform = `translate3d(${px((ptr.x * -14 + (u - .5) * [-90, 70, 50][i]))}px, ${px(H * mix(1.05, -1.25, u))}px, 0)`; });

    // and down to the ground: everything moves up together, as fast as the scroll; the sky behind goes slower
    if (fell < 1) air?.render(dt, clock, ptr, 1.72 + 1.5 * feet / 30000, travel);
    const el = sky(); if (el) el.style.transform = `translateY(${px(-(smooth(span(s, 0, 1.05)) * .13 + fell * .30) * H)}px)`;
    if (fell) blue.style.opacity = (TINT(P) * (1 - smooth(span(fell, 0, .6)))).toFixed(3);
    box.style.transform = fell ? `translateY(${px(-fell * H)}px)` : ''; if (fell === 1) box.style.visibility = 'hidden';
    const rise = `translateY(${px((1 - fell) * H)}px)`; field.style.visibility = fell ? 'visible' : 'hidden'; if (fell) { land.style.transform = end.style.transform = rise; grass?.render(dt, clock, ptr, 1 - fell); const c = fell > .985 && grass?.cat(); cat.hidden = !c; const now = performance.now(), loves = !!c && !!grass.pabo.petted; if (c && !loves && fond > 2.5) speak(sass('bye'), 1900); fond = loves ? fond + dt : 0; if (fond > .6 && now > calmly - 300) speak(sass('pet'), 2400); purring(fond > .35); if (c && grass.pabo.grabs !== grabbed) { palm.caught(); greet(); } grabbed = grass?.pabo.grabs ?? 0; alt.classList.toggle('is-aside', !!c && c.x + c.rx > W - 150 && c.y > H * .6); palm.frame(dt, fell > .6 && !view.covers(), loves, c); if (grass) grass.pabo.press = palm.press; const talks = !!c && !!words && now >= words.from && now < words.till; if (talks && !words.told) { words.told = true; purr.show(false, words.text); } if (talks) purr.place(c.tx, c.ty - 6 - 30 * Math.min(1, fond * 4)); purr.show(talks); if (c) { cat.style.width = `${px(c.rx * 2)}px`; cat.style.height = `${px(c.ry * 2)}px`; cat.style.transform = `translate(${px(c.x - c.rx)}px, ${px(c.y - c.ry)}px)`; } } else { purr.show(false); purring(false); palm.frame(dt, false); }
    const down = fell > .12; if (down !== there) { there = down; end.classList.toggle('is-there', down); } end.style.visibility = down ? 'visible' : 'hidden';
    // once we're nearly down, "Like my work?" starts writing itself, and a moment later (LEAD) "Let's talk" gathers out of the air under it
    if (inkAsk) { if (!asked && fell > .45) { asked = true; lead = 0; inkAsk.write({ hear: (n) => writes(n, 1) }); } else if (asked && !down) { asked = false; inkAsk.hide(); } } lead += dt;
    if (bye && down) { told = reduce ? 1 : clamp(told + (fell > .45 ? (!inkAsk || lead > LEAD ? dt / HEY : 0) : -dt / .6)); bye.draw(smooth(told), clock, ptr); } else told = 0;
  }
  // the button, until we land
  function bar() {
    document.documentElement.classList.toggle('is-under', P > at(.4) && S() < DROP + .1);
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = 0; requestAnimationFrame(tick); } else if (!e.isIntersecting) { on = false; bar(); }
  }, { rootMargin: '30% 0px' }).observe(sec);

  layout(); addEventListener('resize', layout); document.fonts?.ready.then(() => { from = null; });
  // the cover (index.html) lifts when the clouds are there, and we climb once the first frames, which are slow, are over
  const lift = () => { delete document.documentElement.dataset.wait;
    const t0 = performance.now(); let was = t0, calm = 0;
    const look = (t) => { calm = t - was < 24 ? calm + 1 : 0; was = t; if (calm > 5 || t - t0 > 700) ready = true; else requestAnimationFrame(look); }; requestAnimationFrame(look); };
  Promise.all([poses[0].decode().catch(() => {}), hey(part('.stage__hey'), undefined, brushes).then((h) => { hello = h; }).catch((e) => { hello = false; console.warn('V12: no greeting', e); }), running(sec).then((a) => { air = a; layout(); }).catch((e) => console.warn('V12: no clouds', e))]).then(() => { last = 0; requestAnimationFrame(() => requestAnimationFrame(lift)); });
  return { progress(p) { P = p; } };
}

/* ───────── the clouds (clouds.js) ───────── */
async function running(sec) {
  const THREE = await import('three'), canvas = document.createElement('canvas'); canvas.className = 'ride__sky'; canvas.setAttribute('aria-hidden', 'true'); sec.prepend(canvas);
  const out = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }), air = clouds(THREE, out), U = air.U;
  let W = 1, H = 1, scale = .5, slow = .01;
  const fit = () => { out.setPixelRatio(scale * Math.min(devicePixelRatio, 2)); out.setSize(W, Math.round(H * 1.5), false); };
  return {
    resize(w, h) { [W, H] = [w, h]; canvas.style.width = `${W}px`; canvas.style.height = `${H * 1.5}px`; fit(); U.res.value.set(W, H * 1.5); U.tall.value = +(W < 761); air.draw(); },
    render(dt, clock, ptr, high, travel) {
      slow = mix(slow, dt, .05); if (slow > .026 && scale > .22) { scale -= .07; slow = .012; fit(); }
      U.T.value = clock * 1.3; U.ht.value = high; U.go.value = travel; U.look.value.set(ptr.x, -ptr.y); U.bank.value = Math.sin(clock * .23) * .014; air.draw();
    },
  };
}
