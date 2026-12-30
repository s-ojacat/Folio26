// The NetWorth screen, live: a list that scrolls under the phone's header, and amounts whose digits roll. It's the first phone on the page, and the
// first thing under "What we changed". The pictures come from tools/networth.html. Sizes are in pixels of the phone's picture (756 × 1564).
const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), out = (t) => 1 - (1 - t) ** 4;
const cq = (n) => `${(n / 7.56).toFixed(3)}cqw`;
const X = 28, Y = 195, W = 700, H = 1346, LONG = 1785;      // the part that scrolls, and how long the list is
export const END = 600, BROKERS_ROW = [1787, 1942];      // how far it scrolls, and where All Brokers is on it
// how wide each digit is, in em; the rupee sign; the comma
const EM = [.6279, .4248, .5688, .6025, .5879, .5938, .6177, .5405, .6016, .6177, .6279], RUPEE = .44, COMMA = .2378;
// each amount that rolls: what it ends on, type size, where its first digit starts, baseline, and which side stays put
const NUMS = { total: [11579100, 61.73, 118.17, 362.47, 'left'], invested: [11240000, 45.57, 79.91, 817.7, 'left'], stocks: [3298890, 28.03, 513.51, 925.13, 'right'], funds: [1842600, 28, 518.72, 1080.13, 'right'], us: [615400, 28.72, 534.36, 1235.03, 'right'] };
// the parts that can be dark, or not there yet: the total, the tabs, the sum, and the three rows
const PARTS = [[215, 480], [530, 680], [715, 845], [860, 1010], [1015, 1165], [1170, 1320]];
const comma = (p) => p === 3 || p === 5 || p === 7;      // lakhs and crores

export function netWorth(HERE, dashboard) {
  const cell = (row) => `background-image:url(${HERE}equity/networth-digits.png);background-position:0 ${(-1.2 * row).toFixed(1)}em`;
  const num = ([v, size, start, base, side]) => {
    const s = String(v), wide = [...s].reduce((n, c, i) => n + EM[c] + (i && comma(s.length - i) ? COMMA : 0), 0), top = `top:${cq(base - Y - size * .9333)}`;
    return `<span class="nw-num" style="font-size:${cq(size)};${top};${side === 'left' ? `left:${cq(start - X - RUPEE * size)}` : `right:${cq(X + W - start - wide * size)}`}"><span style="width:${RUPEE}em;${cell(12)}"></span>${[...s].map((c, i) => { const p = s.length - 1 - i; return `${i && comma(p + 1) ? `<span data-c="${p}" style="width:${COMMA}em;${cell(11)}"></span>` : ''}<span data-p="${p}" style="width:${EM[c]}em;${cell(+c)}"></span>`; }).join('')}</span>`;
  };
  return `<div class="nw" aria-hidden="true"><div class="nw-page"><img src="${HERE}equity/networth-long.png" alt="" width="${W}" height="${LONG}" decoding="async" />${Object.values(NUMS).map(num).join('')}
    ${PARTS.map(([a, b]) => `<span class="nw-part" style="top:${cq(a - Y)};height:${cq(b - a)}"></span>`).join('')}</div><span class="nw-nav"><span style="background-image:url(${dashboard})"></span></span></div>`;
}

export function mountNet(el) {
  const page = el.querySelector('.nw-page'), parts = [...el.querySelectorAll('.nw-part')], names = Object.keys(NUMS);
  const nums = [...el.querySelectorAll('.nw-num')].map((n) => ({ digits: [...n.querySelectorAll('[data-p]')].map((e) => ({ e, p: +e.dataset.p })), commas: [...n.querySelectorAll('[data-c]')].map((e) => ({ e, p: +e.dataset.c })) }));
  const digit = (v, p) => Math.floor(v / 10 ** p) % 10;
  // plan: for each amount, [when, what it becomes] one after the other, from 0. At time t every digit is somewhere on its way
  function roll(t, plan, long = 620) {
    names.forEach((name, i) => {
      const steps = plan[name], here = {};
      nums[i].digits.forEach(({ e, p }) => {
        let at = 0, was = 0, seen = p ? 0 : 1;
        for (const [when, v] of steps) { const k = out(part(t, when, when + long + (p % 4) * 60)); if (v !== was) at += (((digit(v, p) - digit(was, p)) + 10) % 10 + (v >= 10 ** p && p < 5 ? 10 : 0)) * k; if (v >= 10 ** p) seen = Math.max(seen, part(t, when, when + 220)); was = v; }
        const d = ((at % 10) + 10) % 10, a = Math.floor(d); here[p] = seen;
        e.style.width = `${(mix(EM[a], EM[a + 1], d - a) * seen).toFixed(4)}em`; e.style.opacity = seen.toFixed(3); e.style.backgroundPosition = `0 ${(-1.2 * d).toFixed(3)}em`;
      });
      nums[i].commas.forEach(({ e, p }) => { const s = here[p + 1] ?? 0; e.style.width = `${(COMMA * s).toFixed(4)}em`; e.style.opacity = s.toFixed(3); });
    });
  }
  return { roll, scroll(y) { page.style.transform = `translateY(${cq(-y)})`; el.classList.toggle('is-down', y > 1); }, dim(i, k) { parts[i].style.opacity = k.toFixed(3); } };
}
const whole = (when) => Object.fromEntries(Object.entries(NUMS).map(([n, [v]], i) => [n, [[when + i * 90, v]]]));

// The first phone. It loads the way an app does, one part after another, with every amount rolling up from zero. Then it scrolls to the end of the list and back
export function hero(face, scroller) {
  const el = face.querySelector('.nw'), net = mountNet(el), plan = whole(160), WAIT = 1500, GO = 1200, STAY = 1700, BACK = 1000, REST = 2400, LOOP = WAIT + GO + STAY + BACK + REST;
  let raf = 0, last = 0, t = 0, live = false, seen = true, gone = false;
  const pose = (ms) => { const u = ms % LOOP; net.scroll(END * (inOut(part(u, WAIT, WAIT + GO)) - inOut(part(u, WAIT + GO + STAY, WAIT + GO + STAY + BACK)))); };
  const tick = (now) => { raf = requestAnimationFrame(tick); t += Math.min(50, now - last); last = now; pose(t); };
  const run = () => { cancelAnimationFrame(raf); if (live && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { root: scroller }); io.observe(face);      // rests while it's out of sight
  const load = (ms) => { PARTS.forEach((_, i) => net.dim(i, 1 - inOut(part(ms, i * 80, i * 80 + 380)))); net.roll(ms, plan, 900); };
  load(0);
  return {
    load: (delay) => new Promise((done) => { const t0 = performance.now() + delay; (function go(now) { if (gone) return; const ms = now - t0; load(ms); if (ms < 1900) requestAnimationFrame(go); else done(); })(performance.now()); }),
    start() { if (!gone) { live = true; run(); } }, stop() { gone = true; live = false; run(); io.disconnect(); },
  };
}
