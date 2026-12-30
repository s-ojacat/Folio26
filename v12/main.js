// V12 · as V11 (../v11/main.js): one screen holds still while the scroll plays the way down, from the name to the ground (deck.js).
import Lenis from 'lenis';
import { deck, RIDE } from './deck.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const world = document.querySelector('.world');
const spacer = document.querySelector('.spacer');
const hero = document.querySelector('.hero');

/* The world holds still, and the scroll drives the ride (0 → 1). The page ends where the row of cards does. */
const plane = document.querySelector('.ride');
let PIN = 0, vh = innerHeight;
function measure() {
  vh = innerHeight;
  hero.querySelector('.stage').style.setProperty('--s', Math.min(hero.clientWidth / 1920, hero.clientHeight / 1080).toFixed(4));      // fit the composition (as in V7)
  PIN = vh * RIDE.screens;
  spacer.style.height = `${vh + PIN}px`;
  world.style.transform = `translateY(${vh - world.offsetHeight}px)`;
}

/* ───────── scroll ───────── */
const lenis = reduce ? null : new Lenis({ lerp: 0.085, syncTouch: false });
if (lenis) window.lenis = lenis;
const yFor = (el) => PIN * (el === plane ? RIDE.first : el === hero ? RIDE.about : el === world ? 0 : 1);      // the cards, the intro, the top, and "Let's talk" at the end
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  const y = yFor(el);
  if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}));

function frame(t) {
  lenis?.raf(t);
  flight.progress(clamp(scrollY / PIN));
  requestAnimationFrame(frame);
}

const seek = (p, o = {}) => { const y = PIN * p; if (lenis) lenis.scrollTo(y, { duration: .9, ...o }); else scrollTo(0, y); };
const flight = deck({ reduce, seek, fine });
// the line under the name: it takes you to the cards
document.querySelector('.hero__ride').addEventListener('click', () => {
  const y = yFor(plane);
  if (lenis) lenis.scrollTo(y, { duration: 4.4, easing: (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) }); else scrollTo(0, y);
});

measure();
scrollTo(0, 0);
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
addEventListener('load', measure);
requestAnimationFrame(frame);

/* ───────── work: the cases open as they come down into view ───────── */
if (!reduce) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.querySelector('.case__scene').animate([{ clipPath: 'inset(0 6% 14% 6% round 28px)', opacity: .4 }, { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(.77, 0, .175, 1)' });
    e.target.querySelector('.case__phone')?.animate([{ transform: 'translateY(40%)' }, { transform: 'none' }], { duration: 1500, delay: 250, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' });
  }), { threshold: 0.2 });
  document.querySelectorAll('.case').forEach((c) => io.observe(c));
}

/* ───────── the mockups (from V1) ───────── */
function odometer(el) {
  const target = el.dataset.odometer;
  const reels = [];
  for (const ch of target) {
    if (/\d/.test(ch)) {
      const reel = document.createElement('span');
      reel.className = 'reel';
      const strip = document.createElement('span');
      // three runs of 0–9: spin-up lands in the third, live ticks move within the second
      strip.innerHTML = '<i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>'.repeat(3);
      reel.append(strip);
      el.append(reel);
      reels.push({ strip, d: +ch });
    } else {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch;
      el.append(s);
    }
  }
  const set = (r, i) => r.strip.style.setProperty('--i', i);
  reels.forEach((r) => set(r, reduce ? r.d : 0));
  if (reduce) return { start() {}, stop() {}, resume() {}, running: true };

  let value = parseInt(target.replace(/\D/g, ''), 10);
  const n = reels.length;
  const show = (v, base) => {
    const digits = String(v).padStart(n, '0').slice(-n);
    reels.forEach((r, k) => { r.d = +digits[k]; set(r, base + r.d); });
  };
  const tick = () => {
    // a small market move: a few hundred rupees either way
    const next = value + Math.round((Math.random() - 0.45) * 900);
    // re-seat every reel in the middle run without animating, then roll to the new digits
    el.classList.remove('is-rolling');
    reels.forEach((r) => set(r, 10 + r.d));
    void el.offsetWidth;
    el.classList.add('is-rolling');
    reels.forEach((r, k) => { r.strip.style.setProperty('--delay', `${(n - 1 - k) * 40}ms`); r.strip.style.setProperty('--dur', '900ms'); });
    value = next; show(value, 10);
  };
  let timer = 0;
  return {
    start() {
      el.classList.add('is-rolling');
      // the big spin: left to right, each reel a beat later and a little longer
      reels.forEach((r, k) => {
        r.strip.style.setProperty('--delay', `${k * 70}ms`);
        r.strip.style.setProperty('--dur', `${1500 + k * 120}ms`);
        set(r, 20 + r.d);
      });
      timer = setInterval(tick, 3200);
    },
    stop() { clearInterval(timer); timer = 0; },
    resume() { if (!timer) timer = setInterval(tick, 3200); },
    get running() { return !!timer; },
  };
}

document.querySelectorAll('[data-odometer]').forEach((el) => {
  const o = odometer(el);
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; setTimeout(() => o.start(), 300); }
    else if (started && !e.isIntersecting) o.stop();
    else if (started && e.isIntersecting && !o.running) o.resume();
  }, { threshold: 0.5 }).observe(el);
});

// the Zepto Cafe card: the new page scrolls by itself, only while you can see it (style.css)
document.querySelectorAll('.cafe-now').forEach((el) => new IntersectionObserver(([e]) => el.classList.toggle('is-seen', e.isIntersecting), { threshold: .3 }).observe(el));
