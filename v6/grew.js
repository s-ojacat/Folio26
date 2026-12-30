// "We solved the other trackers the same way": the headline, then one tracker at a time. The scroll only picks which; what happens then plays by itself.
// The first old screen comes up alone, moves aside, and the new one comes out from behind it. After that the two phones stay where they are,
// and flip over to show the next tracker's screens. The last two trackers are new, so they have no before.
// [name, how much it grew, people a month before and after, the two screens with what's written over each]
const TRACKERS = [
  ['Savings accounts', 115, '82K', '177K', ['Before', 's26-phone1'], ['After', 'equity/trackers/phone-savings']],
  ['Bonds', 208.8, '33K', '102K', ['Before', 's27-phone1'], ['After', 'equity/trackers/phone-bonds']],
  ['Deposits', 3, '96K', '99K', ['Before', 's28-phone1'], ['After', 'equity/trackers/phone-deposits']],
  ['Gold, PPF and more', 30, '76K', '100K', ['New: gold', 'equity/trackers/phone-gold'], ['New: PPF', 'equity/trackers/phone-ppf']],
];
const HEAD = .15, clamp = (v) => Math.min(1, Math.max(0, v)), percent = (n, of) => `+${n.toFixed(of % 1 ? 1 : 0)}%`;

export const grew = (img) => `<section class="gr" data-grew><div class="eq-pin">
    <div class="gr-head on"><p class="eq-tag">What came next</p><h2>We solved the<br class="sm" /> other<br class="lg" /> trackers<br class="sm" /> the same way</h2><p>And more people now use every one of them</p></div>
    <div class="gr-say">${TRACKERS.map(([name, n, a, b]) => `<div><h3>${name}</h3><b data-grow="${n}">${percent(n, n)}</b><p><s>${a}</s> <i aria-label="to">→</i> ${b} people a month</p></div>`).join('')}</div>
    <div class="gr-stage"><div>${[4, 5].map((side) => `<figure><figcaption>${TRACKERS.map((t) => `<span>${t[side][0]}</span>`).join('')}</figcaption><div class="gr-flip"><div>${TRACKERS.map((t) => img(t[side][1], `${t[0]}, ${t[side][0].toLowerCase()}`)).join('')}</div></div></figure>`).join('')}</div></div>
    <nav aria-label="The other trackers">${TRACKERS.map(([name]) => `<button type="button" aria-label="${name}"><i></i></button>`).join('')}</nav></div></section>`;

// a phone that turns over: the next screen goes on its back, and then it turns. The one you were looking at stays on until it's out of sight. (from is -1 when there was none)
export function flipper(card, reduce) {
  const shots = [...card.querySelectorAll('img')]; let turns = 0;
  return (from, to) => {
    const flip = from >= 0 && !reduce; turns = flip ? turns + (to > from ? 1 : -1) : 0;
    shots.forEach((s, n) => { s.classList.toggle('on', n === to || (flip && n === from)); if (n === to) s.style.transform = turns % 2 ? 'rotateY(180deg)' : 'none'; });
    card.style.transition = flip ? '' : 'none'; card.style.transform = `rotateY(${turns * -180}deg)`;
  };
}

export function mountGrew(root, scroller, reduce) {
  const sec = root.querySelector('[data-grew]'), $$ = (s) => [...sec.querySelectorAll(s)], head = sec.querySelector('.gr-head'), nav = sec.querySelector('nav'), says = $$('.gr-say > div'), stage = sec.querySelector('.gr-stage > div'), bars = $$('nav button');
  const phones = $$('.gr figure').map((f) => ({ flip: flipper(f.querySelector('.gr-flip > div'), reduce), shots: [...f.querySelectorAll('img')], names: [...f.querySelectorAll('span')] }));
  let at = -2, raf = 0, ready = false;
  function count(e, wait) {
    const n = +e.dataset.grow, t0 = performance.now(); cancelAnimationFrame(raf);
    (function go(t) { const k = clamp((t - t0 - wait) / 900); e.textContent = percent(n * (1 - (1 - k) ** 3), n); if (k < 1) raf = requestAnimationFrame(go); })(t0);
  }
  // -1 is the headline
  function show(i) {
    if (i === at) return; const from = at; at = i;
    if (!ready && !reduce) { ready = true; phones.forEach((p) => p.shots.forEach((s) => s.decode?.().catch(() => {}))); }
    head.classList.toggle('on', i < 0 || reduce); nav.classList.toggle('on', i >= 0); stage.classList.toggle('on', i >= 0); says.forEach((e, n) => e.classList.toggle('on', n === i));
    bars.forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-current', n === i ? 'step' : 'false'); });
    if (i >= 0) { phones.forEach(({ flip, names }) => { flip(from, i); names.forEach((s, n) => s.classList.toggle('on', n === i)); }); if (!reduce) count(says[i].querySelector('b'), from >= 0 ? 250 : 500); }
  }
  show(reduce ? 0 : -1);
  const step = (1 - HEAD) / TRACKERS.length;
  bars.forEach((b, i) => b.addEventListener('click', () => (reduce ? show(i) : scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (HEAD + step * (i + .5)), behavior: 'smooth' }))));
  return { tick(q) { if (q !== null) show(q < HEAD ? -1 : Math.min(TRACKERS.length - 1, Math.floor((q - HEAD) / step))); }, stop: () => cancelAnimationFrame(raf) };
}
