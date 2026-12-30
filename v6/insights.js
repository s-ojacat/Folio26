// "A reason to keep coming back": the Insights page, scrolled through inside one phone. The scroll moves the page and rests at each part of it.
// The part you're at stays lit, and what it helps you understand is written beside it, on the left and right in turn.
const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => 1 - (1 - t) ** 4;

// Everything is in the pixels of the long screen (750 wide). TABS: where Holdings / Insights sits, which then sticks to the top. VIEW: how much of the screen the phone shows
const LONG = 8704, TABS = 1150, BAR = 105, VIEW = 1325, HEAD = .09;
// [its name, the question it answers, a line on how, where it starts and ends, the height its note sits at]
const PARTS = [
  ['Realized gains', 'How much have I made?', 'Every sale and dividend, month by month', 1275, 2190, 1900],
  ['Portfolio analysis', 'Am I beating the market?', 'Your returns, next to the Nifty 50', 2730, 3960, 3330],
  ['Portfolio metrics', 'How risky is it?', 'Six measures, each in plain words', 4055, 4860, 4440],
  ['News and gainers', 'What’s moving today?', 'Only the stocks you own', 4950, 6160, 5270],
  ['Expert analysis', 'What do the experts say?', 'How analysts rate each of your stocks', 6255, 7190, 6760],
  ['Sector allocation', 'Too much in one place?', 'A nudge when it’s off balance', 7285, 8270, 7600],
].map(([name, ask, how, a, b, at]) => ({ name, ask, how, a, b, at, rest: Math.min(LONG - VIEW, Math.max(TABS, (a + b) / 2 - (VIEW + BAR) / 2)) }));

export const insights = (img) => `<section class="is" data-insights><div class="eq-pin">
    <div class="is-head"><p class="eq-tag">Insights</p><h2>A reason to keep<br class="sm" /> coming back</h2></div>
    <div class="is-phone">${img('s23-phone2-indstocks', 'The Insights page of the equity tracker')}
      <div class="eq-screen eq-live" aria-hidden="true">${img('equity/analytics-long', '', 'eq-pane')}<i class="is-lit"></i><div class="eq-tabs">${img('equity/analytics-long', '')}</div></div>
      <div class="is-notes">${PARTS.map((p) => `<button type="button"><small>${p.name}</small><b>${p.ask}</b><span>${p.how}</span></button>`).join('')}</div></div>
  </div></section>`;

export function mountInsights(root, scroller, reduce) {
  const sec = root.querySelector('[data-insights]'), $ = (s) => sec.querySelector(s), head = $('.is-head'), pane = $('.eq-pane'), lit = $('.is-lit'), tabs = $('.eq-tabs'), notes = [...sec.querySelectorAll('.is-notes button')];
  let now = null, last = 0;
  function pose(q) {
    const up = out(part(q, 0, HEAD * .8)), s = clamp((q - HEAD) / (1 - HEAD)) * PARTS.length, i = Math.min(PARTS.length - 1, Math.floor(s)), t = q < HEAD ? 0 : s - i, k = inOut(part(t, 0, .5));
    const from = i ? PARTS[i - 1] : { rest: 0, a: 0, b: TABS + 100 }, to = PARTS[i], y = mix(from.rest, to.rest, k);
    head.style.transform = `translateY(${((1 - up) * 130).toFixed(1)}%)`; head.style.opacity = part(up, .1, .7).toFixed(3);   // it comes up from behind the phone
    pane.style.transform = `translateY(${(-y / LONG * 100).toFixed(3)}%)`; tabs.style.transform = `translateY(${(Math.max(0, TABS - y) / BAR * 100).toFixed(2)}%)`;
    const a = mix(from.a, to.a, k) - y, b = mix(from.b, to.b, k) - y; lit.style.top = `${(a / 7.5).toFixed(2)}cqw`; lit.style.height = `${((b - a) / 7.5).toFixed(2)}cqw`; lit.style.opacity = i ? 1 : k.toFixed(3);
    notes.forEach((e, n) => {
      const p = PARTS[n], o = n === i ? part(t, .26, .46) : n === i - 1 ? 1 - part(t, .04, .22) : 0;
      e.style.opacity = o.toFixed(3); e.style.visibility = o ? 'visible' : 'hidden'; e.style.setProperty('--y', (40.1 + (p.at - p.rest + (p.rest - y) * .3) * .12347).toFixed(2));   // it drifts the same way as the page, only less
    });
  }
  const rest = (n) => HEAD + (1 - HEAD) * (n + .7) / PARTS.length;
  const still = (n) => { pose(rest(n)); head.style.cssText = ''; notes.forEach((e, i) => { e.style.cssText = ''; e.setAttribute('aria-pressed', i === n); }); };
  notes.forEach((e, n) => e.addEventListener('click', () => (reduce ? still(n) : scroller.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - scroller.clientHeight) * rest(n), behavior: 'smooth' }))));
  if (reduce) still(0); else pose(0);
  return {
    // q is how far through the section you are, or null when it's off screen. The page glides after the scroll, so a mouse wheel doesn't make it jump
    tick(ms, q) {
      const dt = Math.min(50, ms - last); last = ms; if (q === null) { now = null; return; }
      const next = now === null ? q : Math.abs(q - now) < .00005 ? q : now + (q - now) * (1 - Math.exp(-dt / 90)); if (next !== now) pose(now = next);
    },
  };
}
