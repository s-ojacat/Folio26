// "The other trackers got the same design": the headline, then one tracker at a time. The scroll only picks which; what happens then plays by itself:
// the old screen comes up alone, moves aside, and the new one comes out from behind it. The last two trackers are new, so they have no before.
// [name, how much it grew, people a month before and after, the two screens with what's written over each]
const TRACKERS = [
  ['Savings accounts', 115, '82K', '177K', ['Before', 's26-phone1'], ['After', 's26-phone2']],
  ['Bonds', 208.8, '33K', '102K', ['Before', 's27-phone1'], ['After', 's27-phone2']],
  ['Deposits', 3, '96K', '99K', ['Before', 's28-phone1'], ['After', 's28-phone2']],
  ['Gold, PPF and more', 30, '76K', '100K', ['New: gold', 'equity/gold'], ['New: PPF', 'equity/ppf']],
];
const HEAD = .15, clamp = (v) => Math.min(1, Math.max(0, v)), percent = (n, of) => `+${n.toFixed(of % 1 ? 1 : 0)}%`;

export const grew = (img) => `<section class="gr" data-grew><div class="eq-pin">
    <div class="gr-head on"><p class="eq-tag">What came next</p><h2>The other trackers<br /> got the same design</h2><p>And more people now use every one of them</p></div>
    <div class="gr-say">${TRACKERS.map(([name, n, a, b]) => `<div><h3>${name}</h3><b data-grow="${n}">${percent(n, n)}</b><p><s>${a}</s> <i aria-label="to">→</i> ${b} people a month</p></div>`).join('')}</div>
    <div class="gr-stage">${TRACKERS.map(([name, , , , was, now]) => `<div>${[was, now].map(([label, n]) => `<figure><figcaption>${label}</figcaption>${img(n, `${name}, ${label.toLowerCase()}`)}</figure>`).join('')}</div>`).join('')}</div>
    <nav aria-label="The other trackers">${TRACKERS.map(([name]) => `<button type="button" aria-label="${name}"><i></i></button>`).join('')}</nav></div></section>`;

export function mountGrew(root, scroller, reduce) {
  const sec = root.querySelector('[data-grew]'), $$ = (s) => [...sec.querySelectorAll(s)], head = sec.querySelector('.gr-head'), nav = sec.querySelector('nav'), says = $$('.gr-say > div'), pairs = $$('.gr-stage > div'), bars = $$('nav button');
  let at = -2, raf = 0;
  function count(e) {
    const n = +e.dataset.grow, t0 = performance.now(); cancelAnimationFrame(raf);
    (function go(t) { const k = clamp((t - t0 - 500) / 900); e.textContent = percent(n * (1 - (1 - k) ** 3), n); if (k < 1) raf = requestAnimationFrame(go); })(t0);
  }
  // -1 is the headline
  function show(i) {
    if (i === at) return; at = i;
    head.classList.toggle('on', i < 0); nav.classList.toggle('on', i >= 0); [says, pairs].forEach((l) => l.forEach((e, n) => e.classList.toggle('on', n === i)));
    bars.forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-current', n === i ? 'step' : 'false'); });
    if (i >= 0) count(says[i].querySelector('b'));
  }
  if (!reduce) show(-1);
  const step = (1 - HEAD) / TRACKERS.length;
  bars.forEach((b, i) => b.addEventListener('click', () => scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * (HEAD + step * (i + .5)), behavior: 'smooth' })));
  return { tick(q) { if (q !== null) show(q < HEAD ? -1 : Math.min(TRACKERS.length - 1, Math.floor((q - HEAD) / step))); }, stop: () => cancelAnimationFrame(raf) };
}
