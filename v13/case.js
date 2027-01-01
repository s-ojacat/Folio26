// V12 · the case studies, each opened from its card. INDmoney's is V6's (../v6/equity.js), loaded from there, so there's only one of it. Zepto Cafe's is ../zepto-cafe/cafe.js, and Zee5's ../zee5/zee.js
// The card becomes the page: its surface grows from where it lies until it fills the screen, what's on it scales up and dissolves,
// and then the case study's own opening plays. The cross, Escape and the browser's Back put it back into the card.
// Each has an address (#case-indmoney), so it can be linked to; opened that way there's no card yet, and it's simply there.
import { equity, mountEquity } from '../v6/equity.js';
import { cafe, mountCafe } from '../zepto-cafe/cafe.js';
import { zee, mountZee } from '../zee5/zee.js';

// by the card's data-case
const CASES = {
  wealth: { hash: '#case-indmoney', path: '/indmoney/', name: 'INDmoney', next: 'cafe', page: equity, mount: mountEquity, links: '<a class="cs-link" href="../wealth-tracking/deck.html" target="_blank" rel="noopener">See the full deck ↗</a>' },
  cafe: { hash: '#case-zepto-cafe', path: '/zepto-cafe/', name: 'Zepto Cafe', next: 'zee', page: cafe, mount: mountCafe, links: '' },
  zee: { hash: '#case-zee5', path: '/zee5/', name: 'Zee5', page: zee, mount: mountZee, links: '' },
};
// on the live site each has a page of its own to be found and shared by (tools/publish.sh makes them); here, it's a # on this one
const LIVE = 'live' in document.documentElement.dataset, HOME = 'Saksham Jamwal — Product Designer', addr = (c) => (LIVE ? c.path : c.hash);
const linked = () => Object.values(CASES).find((c) => c.hash === location.hash || (LIVE && location.pathname.replace(/\/?$/, '/') === c.path));
const GROW = 820, SHRINK = 640, MOVE = 'cubic-bezier(.45, 0, .1, 1)', OUT = 'cubic-bezier(.23, 1, .32, 1)';
// it ends with the way on to the next one, if there is one
const end = (c) => c.next ? `<footer class="cs-end"><p class="cs-end__tag">Next case study</p><h2>${CASES[c.next].name}</h2><button type="button" class="cs-next" data-next="${c.next}"><span>Read next</span><i aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5"/></svg></i></button>
  <div class="cs-end__links"><button type="button" class="cs-link" data-close>Back to the cards</button>${c.links}</div></footer>` : `<footer class="cs-end"><h2>Thanks for reading</h2><button type="button" class="cs-next" data-close><span>Back to the cards</span><i aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 10h-13M9 4.5L3.5 10 9 15.5"/></svg></i></button>
  <div class="cs-end__links">${c.links}</div></footer>`;
const frames = (n) => new Promise((r) => { const go = () => (n-- ? requestAnimationFrame(go) : r()); go(); });

export function caseView({ reduce, aside, reach }) {
  const el = document.querySelector('.drawer'), sheet = el.querySelector('.drawer__sheet'), scroller = el.querySelector('.drawer__scroll'), cs = el.querySelector('.cs'), cross = el.querySelector('.drawer__close');
  const root = document.documentElement, behind = [...document.body.children].filter((n) => n !== el && n.tagName !== 'SCRIPT');
  let cur = null, busy = false, still = false, closing = false, again = false, pushed = false, unmount = null; const warm = new Set();
  history.scrollRestoration = 'manual';

  // the first screens, fetched before they're needed
  function ready(card) { const c = CASES[card.dataset.case]; if (warm.has(c)) return; warm.add(c); const t = document.createElement('template'); t.innerHTML = c.page(); t.content.querySelectorAll('.eq-face img').forEach((n) => { new Image().src = n.src; }); }

  // the card's rectangle as a hole in the full screen, and what's on the card, moved to the middle and scaled to the screen
  const hole = (r) => `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round ${(r.width * .095).toFixed(1)}px)`, FULL = 'inset(0px 0px 0px 0px round 0px)';
  const big = (r) => `translate(${(innerWidth / 2 - r.left - r.width / 2).toFixed(1)}px, ${(innerHeight / 2 - r.top - r.height / 2).toFixed(1)}px) scale(${(innerHeight / r.height * 1.05).toFixed(3)})`;
  function lift(card, r) {
    const n = document.createElement('div'); n.className = `lifted ${[...card.classList].find((c) => c.startsWith('card--')) || ''}`; n.setAttribute('aria-hidden', 'true');
    n.append(...[...card.querySelector('.card__front').children].map((c) => c.cloneNode(true)));
    const page = '.cafe-now__screen img', live = card.querySelector(page); if (live) Object.assign(n.querySelector(page).style, { animation: 'none', transform: getComputedStyle(live).transform });      // the copy stays where the page had scrolled to
    Object.assign(n.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const box = document.createElement('div'); box.className = 'lift'; box.append(n); el.append(box); return n;      // (the box is cut to the card's edge as that grows)
  }
  const others = (card) => [...document.querySelectorAll(aside)].filter((n) => n !== card).concat(card ? card.querySelector('.card__words') : []);

  async function show(c, card, from, now = false) {
    if (cur || busy) return;
    busy = true; cur = { card, from }; document.title = `${c.name} case study — Saksham Jamwal`;
    window.lenis?.stop(); root.style.overflow = 'hidden'; behind.forEach((n) => { n.inert = true; });
    el.hidden = false; sheet.setAttribute('aria-label', `${c.name} case study`); cs.innerHTML = c.page() + end(c); scroller.scrollTop = 0;
    const r = card && !reduce ? card.querySelector('.card__turn').getBoundingClientRect() : null;
    unmount = c.mount(cs, scroller, reduce, r ? GROW * .6 : 120);
    if (r) {
      const up = lift(card, r); card.classList.add('is-lifted');
      others(card).forEach((n) => n.animate([{ opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards', id: 'case' }));
      up.parentNode.animate([{ clipPath: hole(r) }, { clipPath: FULL }], { duration: GROW, easing: MOVE, fill: 'forwards' });
      up.animate([{ color: '#fff' }, { color: '#111214' }], { duration: 160, fill: 'forwards' });
      up.animate([{ transform: 'none' }, { transform: big(r) }], { duration: GROW, easing: MOVE, fill: 'forwards' });
      up.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 1, filter: 'blur(0)', offset: .26 }, { opacity: 0, filter: 'blur(14px)', offset: .62 }, { opacity: 0, filter: 'blur(14px)' }], { duration: GROW, fill: 'forwards' });
      sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' });
      cross.animate([{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], { duration: 380, delay: GROW * .68, easing: OUT, fill: 'backwards' });
      await sheet.animate([{ clipPath: hole(r) }, { clipPath: FULL }], { duration: GROW, easing: MOVE }).finished; up.parentNode.remove();
    } else if (!reduce && !now) await sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }).finished;
    busy = false; still = true; scroller.focus({ preventScroll: true });
    if (again) { again = false; hide(); }
  }

  async function hide() {
    if (!cur) return; if (busy) { again = !closing; return; }      // (asked for while it's still opening: as soon as it's open)
    busy = closing = true; still = false; const { card, from } = cur;
    if (card && !reduce) {
      await frames(2);      // the page behind has been asleep: let it catch up before measuring
      const r = card.querySelector('.card__turn').getBoundingClientRect(), up = lift(card, r); up.style.opacity = 0;
      [scroller, cross].forEach((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards', id: 'case' }));
      up.parentNode.animate([{ clipPath: FULL }, { clipPath: hole(r) }], { duration: SHRINK, easing: MOVE, fill: 'both' });
      up.animate([{ transform: big(r) }, { transform: 'none' }], { duration: SHRINK, easing: MOVE, fill: 'both' });
      up.animate([{ opacity: 0, filter: 'blur(14px)' }, { opacity: 0, filter: 'blur(14px)', offset: .22 }, { opacity: 1, filter: 'blur(0)', offset: .62 }, { opacity: 1, filter: 'blur(0)' }], { duration: SHRINK, fill: 'both' });
      up.animate([{ color: '#111214' }, { color: '#fff' }], { duration: 170, delay: SHRINK - 170, fill: 'both' });
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, delay: SHRINK - 170, easing: 'ease-in', fill: 'both', id: 'case' });
      others(card).forEach((n) => { n.getAnimations().forEach((a) => a.id === 'case' && a.cancel()); n.animate([{ opacity: 0 }, {}], { duration: 320, delay: SHRINK - 260, easing: 'ease-out', fill: 'backwards' }); });
      await sheet.animate([{ clipPath: FULL }, { clipPath: hole(r) }], { duration: SHRINK, easing: MOVE, fill: 'both', id: 'case' }).finished;
      card.classList.remove('is-lifted'); up.parentNode.remove();
    } else if (!reduce) await sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'both', id: 'case' }).finished;
    el.hidden = true; unmount?.(); unmount = null; cs.replaceChildren();
    [sheet, scroller, cross].forEach((n) => n.getAnimations().forEach((a) => a.id === 'case' && a.cancel()));
    root.style.overflow = ''; behind.forEach((n) => { n.inert = false; }); window.lenis?.start();
    cur = null; busy = closing = false; document.title = HOME; from?.focus({ preventScroll: true });
  }

  // from the end of one straight into the next: the page fades, and the next one plays its opening. Closing then goes into the next one's card
  async function next(id) {
    if (!cur || busy) return; busy = true; still = false; const c = CASES[id], { card } = cur, fresh = card && document.querySelector(`.card[data-case="${id}"]`);
    if (!reduce) await scroller.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards', id: 'case' }).finished;
    unmount?.(); history.replaceState(history.state, '', addr(c)); document.title = `${c.name} case study — Saksham Jamwal`;
    if (fresh) {
      card.classList.remove('is-lifted'); others(card).forEach((n) => n.getAnimations().forEach((a) => a.id === 'case' && a.cancel()));
      reach?.(fresh); fresh.classList.add('is-lifted'); if (!reduce) others(fresh).forEach((n) => n.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards', id: 'case' }));
      cur = { card: fresh, from: fresh.querySelector('[data-read]') };
    }
    sheet.setAttribute('aria-label', `${c.name} case study`); cs.innerHTML = c.page() + end(c); scroller.scrollTop = 0; unmount = c.mount(cs, scroller, reduce, 120);
    scroller.getAnimations().forEach((a) => a.id === 'case' && a.cancel()); if (!reduce) await scroller.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }).finished;
    busy = false; still = true; scroller.focus({ preventScroll: true }); if (again) { again = false; hide(); }
  }

  const open = (card, from) => { if (cur || busy) return; const c = CASES[card.dataset.case]; history.pushState({ case: 1 }, '', addr(c)); pushed = true; show(c, card, from); };
  const close = () => { if (!cur) return; if (pushed) { pushed = false; history.back(); } else if (linked()) history.replaceState(null, '', LIVE ? '/' : location.pathname + location.search); hide(); };
  addEventListener('popstate', () => { const c = linked(); if (c) show(c, null); else { pushed = false; hide(); } });
  el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); const on = e.target.closest('[data-next]'); if (on) next(on.dataset.next); });
  addEventListener('keydown', (e) => {
    if (!cur) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {   // keep the focus in here
      const f = [...sheet.querySelectorAll('button, a[href]')].filter((n) => n.offsetParent), a = document.activeElement;
      if (e.shiftKey && (a === f[0] || a === scroller)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  if (linked()) show(linked(), null, null, true);      // the page was opened with its address
  return { open, ready, busy: () => busy || !!cur, covers: () => still };
}
