// The first thing on the page: the headline dissolves in while one phone comes up under it, seen from the side.
// It snaps round to show its screen before the headline has finished, and the screen comes to life (networth.js).

const OUT = 'cubic-bezier(.23, 1, .32, 1)', TURN = 'cubic-bezier(.5, 0, .1, 1)';
// the phone's outline in % of the picture's width: left and right edge, height, corner, thickness. Then its buttons: from, to
const L = .8, R = 99.2, H = 206.9, C = 17.4, DEEP = 11.4, LEFT = [[42.5, 51.9], [59, 74.3], [78.6, 93.9]], RIGHT = [[64.3, 88.6]];

// the metal band: four straight sides, and corners made of short flats
function box(phone) {
  const pts = [], arc = (cx, cy, from) => { for (let i = 0; i <= 9; i++) { const a = (from + i * 10) * Math.PI / 180; pts.push([cx + C * Math.cos(a), cy + C * Math.sin(a)]); } };
  arc(L + C, C, 180); arc(R - C, C, 270); arc(R - C, H - C, 0); arc(L + C, H - C, 90);
  const parts = pts.map(([x, y], n) => {
    const [u, v] = pts[(n + 1) % pts.length], long = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x), el = document.createElement('i'); el.className = 'eq-band';
    el.style.cssText = `width:${(long + .12).toFixed(3)}cqw;height:${DEEP}cqw;transform:translate3d(${x.toFixed(3)}cqw,${y.toFixed(3)}cqw,0) rotateZ(${a.toFixed(4)}rad) rotateX(-90deg);filter:brightness(${(.94 + .1 * Math.cos(a)).toFixed(3)})`;
    if (long > 100) (Math.sin(a) < 0 ? LEFT.map(([p, q]) => [y - q, q - p]) : RIGHT.map(([p, q]) => [p - y, q - p])).forEach(([at, w]) => { const b = document.createElement('i'); b.style.cssText = `left:${at.toFixed(2)}cqw;width:${w.toFixed(2)}cqw`; el.append(b); });
    return el;
  });
  const back = document.createElement('i'); back.className = 'eq-back'; back.style.cssText = `width:${R - L}cqw;height:${H}cqw;border-radius:${C}cqw;transform:translate3d(${L}cqw,0,-${DEEP}cqw)`;
  phone.style.setProperty('--deep', `${DEEP}cqw`); phone.prepend(back, ...parts); return [back, ...parts];
}

// split a line into letters or words without moving any of them: whatever kerning is lost is put back as a margin
function split(el, by) {
  const text = el.textContent, node = el.firstChild, bits = [...text.matchAll(by)], range = document.createRange();
  const at = bits.map((m) => { range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); return range.getBoundingClientRect(); });
  const spans = bits.map((m) => Object.assign(document.createElement('span'), { textContent: m[0] })); let end = 0; el.setAttribute('aria-label', text); el.replaceChildren();
  spans.forEach((s, i) => { s.style.display = 'inline-block'; s.setAttribute('aria-hidden', 'true'); el.append(text.slice(end, bits[i].index), s); end = bits[i].index + bits[i][0].length; });
  const now = spans.map((s) => s.getBoundingClientRect());   // measure them all first: the lines are centred, so each margin moves its neighbours
  spans.forEach((s, i) => { if (i && at[i].left > at[i - 1].left && now[i].left > now[i - 1].left) s.style.marginLeft = `${(at[i].left - at[i - 1].left - now[i].left + now[i - 1].left).toFixed(3)}px`; });
  return { spans, join: () => { el.textContent = text; el.removeAttribute('aria-label'); } };
}
// the same for a line with bold words or breaks in it: each piece of text is split where it stands
function splitRich(el, by) {
  const html = el.innerHTML, walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], spans = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach((node) => { let end = 0; const text = node.data, out = []; for (const m of text.matchAll(by)) { const s = Object.assign(document.createElement('span'), { textContent: m[0] }); s.style.display = 'inline-block'; out.push(text.slice(end, m.index), s); spans.push(s); end = m.index + m[0].length; } node.replaceWith(...out, text.slice(end)); });
  return { spans, join: () => { el.innerHTML = html; } };
}
const dissolve = (el, by, blur, delay, step, duration) => {
  const { spans, join } = (el.firstElementChild ? splitRich : split)(el, by);
  const runs = spans.map((s, i) => s.animate([{ opacity: 0, filter: `blur(${blur}em)` }, { opacity: 1, filter: 'blur(0)' }], { duration, delay: delay + i * step, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'both' }));
  runs.at(-1).finished.then(join, () => {});
};

// live: the first phone's screen. load(delay) brings it up and says when it's there, start() sets it going. Each case study has its own
export function opening(head, wait, live) {
  let gone = false; const fan = head.querySelector('.eq-fan'), phone = fan.querySelector('.eq-turn'), face = phone.querySelector('.eq-face'), t0 = performance.now();
  head.querySelector('.eq-co')?.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 420, delay: wait, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'backwards' });
  dissolve(head.querySelector('h1'), /\S/g, .22, wait, 18, 520);
  dissolve(head.querySelector('.eq-lead'), /\S+/g, .5, wait + 260, 20, 420);
  fan.style.opacity = 0;
  const ready = Promise.all([...face.querySelectorAll('img')].slice(0, 2).map((i) => i.decode().catch(() => {})));
  Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    if (gone) return; fan.style.opacity = '';
    const parts = box(phone), delay = Math.max(0, wait + 80 - (performance.now() - t0)), at = (deg) => `perspective(560cqw) rotateY(${deg}deg)`;
    fan.animate([{ opacity: 0, translate: '0 160px' }, { opacity: 1, translate: '0 0' }], { duration: 950, delay, easing: OUT, fill: 'backwards' });
    // side on, drifting a little so you can tell it's solid, then round to the front
    const turn = phone.animate([{ transform: at(96), easing: 'cubic-bezier(.2, .6, .5, 1)' }, { transform: at(87), offset: .32, easing: TURN }, { transform: at(0) }], { duration: 960, delay, fill: 'both' });
    face.animate([{ filter: 'brightness(.3)' }, { filter: 'brightness(.3)', offset: .36 }, { filter: 'brightness(1)', offset: .7 }, { filter: 'brightness(1)' }], { duration: 960, delay, fill: 'backwards' });
    turn.finished.then(() => { parts.forEach((n) => n.remove()); phone.style.removeProperty('--deep'); turn.cancel(); }, () => {});
    live.load(delay + 520).then(() => { if (!gone) live.start(); }, () => {});   // it's still turning when the first rows come up
  });
  return () => { gone = true; };
}
