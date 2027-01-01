// "We solved the other trackers the same way". The headline starts in the middle, then moves up to make room, and the first old screen rises into the middle under it.
// Then the new screen comes out from behind the old one, and the headline's words change to that tracker and how much it grew. For the next trackers the two phones stay put and turn over.
// The scroll only picks the beat; what happens then plays by itself.
// [name, how much it grew, people a month before and after, the two screens with what's written over each]
const TRACKERS = [
  ['Savings accounts', 115, '82K', '177K', ['Before', 's26-phone1'], ['After', 'equity/trackers/phone-savings']],
  ['Bonds', 208.8, '33K', '102K', ['Before', 's27-phone1'], ['After', 'equity/trackers/phone-bonds']],
  ['Deposits', 3, '96K', '99K', ['Before', 's28-phone1'], ['After', 'equity/trackers/phone-deposits']],
];
const HEAD = .13, RISE = .3, clamp = (v) => Math.min(1, Math.max(0, v)), percent = (n, of) => `+${n.toFixed(of % 1 ? 1 : 0)}%`;

export const grew = (img) => `<section class="gr" data-grew><div class="eq-pin">
    <div class="gr-top"><p class="eq-tag">What came next</p><div class="gr-lines"><div class="gr-main on"><h2>We solved the<br class="sm" /> other<br class="lg" /> trackers<br class="sm" /> the same way</h2><p>And more people now use every one of them</p></div>
      ${TRACKERS.map(([name, n, a, b]) => `<div><h3>${name}<br class="sm" /> <b data-grow="${n}" data-full="${percent(n, n)}">${percent(n, n)}</b></h3><p>From ${a} to ${b} people a month</p></div>`).join('')}</div></div>
    <div class="gr-stage"><div>${[4, 5].map((side) => `<figure><figcaption>${TRACKERS.map((t) => `<span>${t[side][0]}</span>`).join('')}</figcaption><div class="gr-flip"><div>${TRACKERS.map((t) => img(t[side][1], `${t[0]}, ${t[side][0].toLowerCase()}`)).join('')}</div></div></figure>`).join('')}</div></div>
    <nav aria-label="The other trackers">${TRACKERS.map(([name]) => `<button type="button" aria-label="${name}"><i></i></button>`).join('')}</nav></div></section>`;

// a phone that turns over: the next screen goes on its back, and then it turns. The one you were looking at stays on until it's out of sight. (from is -1 when there was none)
function flipper(card, reduce) {
  const shots = [...card.querySelectorAll('img')]; let turns = 0;
  return (from, to) => {
    const flip = from >= 0 && !reduce; turns = flip ? turns + (to > from ? 1 : -1) : 0;
    shots.forEach((s, n) => { s.classList.toggle('on', n === to || (flip && n === from)); if (n === to) s.style.transform = turns % 2 ? 'rotateY(180deg)' : 'none'; });
    card.style.transition = flip ? '' : 'none'; card.style.transform = `rotateY(${turns * -180}deg)`;
  };
}

export function mountGrew(root, scroller, reduce) {
  const sec = root.querySelector('[data-grew]'), $$ = (s) => [...sec.querySelectorAll(s)], main = sec.querySelector('.gr-main'), says = $$('.gr-lines > div:not(.gr-main)'), bars = $$('nav button');
  const phones = $$('figure').map((f) => ({ flip: flipper(f.querySelector('.gr-flip > div'), reduce), shots: [...f.querySelectorAll('img')], names: [...f.querySelectorAll('span')] }));
  let at = -2, on = -1, raf = 0, ready = false, want = -1, free = 0, timer = 0;
  function count(e, wait) {
    const n = +e.dataset.grow, t0 = performance.now(); cancelAnimationFrame(raf);
    (function go(t) { const k = clamp((t - t0 - wait) / 900); e.textContent = percent(n * (1 - (1 - k) ** 3), n); if (k < 1) raf = requestAnimationFrame(go); })(t0);
  }
  // -1: the headline alone, 0: it's moved up and the first old screen is here, 1 and on: a tracker, before and after
  function show(i) {
    if (i === at) return; const from = at, t = Math.max(0, i - 1); at = i;
    if (!ready && !reduce) { ready = true; phones.forEach((p) => p.shots.forEach((s) => s.decode?.().catch(() => {}))); }
    sec.classList.toggle('up', i >= 0); sec.classList.toggle('two', i > 0); main.classList.toggle('on', i < 1 || reduce); says.forEach((e, n) => e.classList.toggle('on', n === i - 1));
    bars.forEach((b, n) => { b.classList.toggle('on', n === i - 1); b.setAttribute('aria-current', n === i - 1 ? 'step' : 'false'); });
    if (t !== on) { phones.forEach(({ flip, names }) => { flip(from < 0 ? -1 : on, t); names.forEach((s, n) => s.classList.toggle('on', n === t)); }); on = t; }
    if (i > 0 && !reduce) count(says[t].querySelector('b'), 250);
  }
  // one move at a time, however fast the scroll: a move is let to finish, and then it goes on to wherever the scroll has got to. The first old screen always comes up before the new one comes out from behind it
  const LONG = [920, 900, 940];      // (the phone rises, or sinks; the two part, or close; they turn over)
  function go(i) {
    want = i; if (reduce) return show(i); if (want === at || timer) return; const left = free - performance.now(); if (left > 0) { timer = setTimeout(() => { timer = 0; go(want); }, left); return; }
    const to = at < 0 && want > 0 ? 0 : at > 0 && want < 0 ? 0 : want; free = performance.now() + LONG[at < 0 || to < 0 ? 0 : at < 1 || to < 1 ? 1 : 2]; show(to); if (to !== want) go(want);
  }
  show(reduce ? 1 : -1);
  const step = (1 - RISE) / TRACKERS.length;
  bars.forEach((b, i) => b.addEventListener('click', () => (reduce ? show(i + 1) : scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (RISE + step * (i + .5)), behavior: 'smooth' }))));
  return { tick(q) { if (q !== null) go(q < HEAD ? -1 : q < RISE ? 0 : Math.min(TRACKERS.length, 1 + Math.floor((q - RISE) / step))); }, stop: () => { cancelAnimationFrame(raf); clearTimeout(timer); } };
}
