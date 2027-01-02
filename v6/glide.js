// The scroll of a case study, all three of them (equity.js, ../zepto-cafe/cafe.js, ../zee5/zee.js). However hard it's flicked, the page glides: one even movement with
// a top speed, set in the same frame as everything that moves with it, so the two can't come apart. It never pushes back against the hand.
// It also knows how fast things are going: at speed the sections play quicker, skip what couldn't be seen anyway, and leave out the blurs, which are what's slow to draw.
// (A finger on a phone, the keyboard and the scrollbar scroll the page themselves. Then it only watches.)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => clamp((t - a) / (b - a));
const SOFT = 9, AHEAD = 1.15, TOP = 4.4, TOP_IN = 3.1;      // how closely it follows; how far ahead the hand can get, in screens; the top speed, in screens a second, and while a section is pinned

export function glide(root, scroller, reduce) {
  const eq = root.querySelector('.eq'), slides = [...eq.children].filter((el) => !el.matches('.zc-fly')).map((el) => ({ el, pin: el.querySelector(':scope > .eq-pin'), r: null, was: -1 }));
  slides.forEach((s) => { s.on = s.pin || s.el; }); const of = new Map(slides.map((s) => [s.el, s])), end = slides.length - 1, words = { el: eq.querySelector('[data-words]'), r: null }; of.set(words.el, words);
  let vh = scroller.clientHeight, pos = 0, target = null, set = -1, seen = scroller.scrollTop, last = 0, top = TOP, speed = 0, calm = 1, swift = false, clock = 0;

  function wheel(e) {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
    const by = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh : 1), y = scroller.scrollTop; if (target === null) { pos = target = y; set = y; }
    target = clamp(clamp(target + by, pos - AHEAD * vh, pos + AHEAD * vh), 0, scroller.scrollHeight - vh);
  }
  // (a click or a key may be about to scroll it somewhere: let go at once)
  const letGo = () => { target = null; }, HANDS = ['pointerdown', 'click', 'keydown'];
  if (!reduce) { scroller.addEventListener('wheel', wheel, { passive: false }); HANDS.forEach((n) => scroller.addEventListener(n, letGo, true)); }

  // the pictures of the next sections are unpacked before they're reached
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; near.unobserve(e.target); e.target.querySelectorAll('img').forEach((i) => i.decode?.().catch(() => {})); }), { root: scroller, rootMargin: '250% 0px' }); slides.forEach(({ el }) => near.observe(el));

  const me = {
    get speed() { return speed; }, get vh() { return vh; },
    // what plays by itself when it's reached plays this much quicker, so it's done by the time it leaves
    get rate() { return 1 + clamp((speed - .6) * .7, 0, 1.6); },
    rect: (el) => of.get(el).r,
    // how far through a section you are, or null when it's off screen
    through(el) { const r = of.get(el).r; return r.bottom < 0 || r.top > vh ? null : clamp(-r.top / Math.max(1, r.height - vh)); },
    // steps that change as you scroll: at speed, each stays long enough to be seen and the ones in between are passed over
    steps() { let now = null, since = -1e6; return (i) => { if (i !== now && !(now !== null && speed > 1.2 && clock - since < 380)) { now = i; since = clock; } return now; }; },
    // the first thing in every frame: move, then measure everything once, before anything is changed
    tick(ms) {
      const dt = clamp(ms - last, 0, 50) / 1000; last = ms; clock = ms; vh = scroller.clientHeight; let y = scroller.scrollTop;
      if (target !== null && Math.abs(y - set) > 2) target = null;      // (something else is scrolling it: a link, the scrollbar, a key)
      if (target !== null) {
        const inside = slides.some(({ pin, r }) => pin && r && r.top < 0 && r.bottom > vh); top += ((inside ? TOP_IN : TOP) - top) * (1 - Math.exp(-dt * 8));
        const most = top * vh * Math.min(dt, .03); pos += clamp((target - pos) * (1 - Math.exp(-dt * SOFT)), -most, most); if (Math.abs(target - pos) < .4) pos = target;
        scroller.scrollTop = pos; set = y = scroller.scrollTop; if (pos === target) target = null;
      }
      if (dt) speed += (Math.abs(y - seen) / vh / dt - speed) * (1 - Math.exp(-dt / .07)); if (speed < .002) speed = 0; seen = y;
      calm = speed > 1.1 ? 0 : Math.min(1, calm + dt * 5); const now = swift ? speed > .7 : speed > 1.4; if (now !== swift) { swift = now; eq.classList.toggle('is-swift', now); }
      slides.forEach((s) => { s.r = s.el.getBoundingClientRect(); }); if (words.el) words.r = words.el.getBoundingClientRect();
    },
    // one section at a time: whatever isn't in the middle of the screen is out of focus, and gone by the time the next one has landed
    focus() {
      slides.forEach((s, i) => {
        const k = Math.round(Math.max(i ? part(s.r.top / vh, .36, .76) : 0, i < end ? part(s.r.bottom / vh, .64, .24) : 0) * 48) / 48, soft = k < 1 ? Math.round(k * calm * 12) : 0, is = k * 1000 + soft; if (is === s.was) return; s.was = is;
        s.on.style.opacity = k ? (1 - k).toFixed(3) : ''; s.on.style.filter = soft ? `blur(${soft}px)` : '';
      });
    },
    stop() { scroller.removeEventListener('wheel', wheel); HANDS.forEach((n) => scroller.removeEventListener(n, letGo, true)); near.disconnect(); },
  };
  return me;
}

// words that light up one by one as they're scrolled through
export function lighting(words) {
  const was = []; return (r, vh) => { if (r.bottom <= 0 || r.top >= vh) return; const k = clamp((vh * .82 - r.top) / (vh * .5)) * words.length; words.forEach((w, i) => { const o = (.16 + .84 * clamp(k - i)).toFixed(2); if (o !== was[i]) w.style.opacity = was[i] = o; }); };
}
