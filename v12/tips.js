// V12 · two small surprises, in the yellow balloons of that old desktop. Each has a place (`at`: where to point, and the shape to hover,
// in px, or null when it isn't there) and something to say. On a phone, a tap shows it for a while.
export function tips(list) {
  const tip = document.createElement('div'), m = { x: -1, y: -1, over: null }; tip.className = 'tip'; tip.setAttribute('role', 'status'); document.body.append(tip);
  let now = null, held = 0, going = false;
  const hit = (t) => { const a = t.at(); return a && ((m.x - a.x) / a.rx) ** 2 + ((m.y - a.y) / a.ry) ** 2 < 1 ? a : null; };
  const free = () => m.over && !m.over.closest?.('a, button:not(.pabo), .xp, .iter');
  function show(t) { if (now === t) return; now = t; tip.classList.toggle('is-on', !!t); if (t) { tip.textContent = t.say; if (!going) { going = true; requestAnimationFrame(follow); } } }
  function follow(time) {
    const a = now && (held ? (time < held ? now.at() : null) : free() && hit(now));
    if (!a) { held = 0; show(null); going = false; return; }
    const w = tip.offsetWidth, x = Math.min(innerWidth - w - 10, Math.max(10, a.tx - 26)), y = Math.max(8, a.ty - tip.offsetHeight - 14);
    tip.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; tip.style.setProperty('--tail', `${Math.min(w - 26, Math.max(12, a.tx - x)).toFixed(1)}px`); requestAnimationFrame(follow);
  }
  const look = (e) => { m.x = e.clientX; m.y = e.clientY; m.over = e.target; return free() ? list.find(hit) ?? null : null; };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !(held > performance.now())) { const t = look(e); if (t) { held = 0; show(t); } } }, { passive: true });
  addEventListener('click', (e) => { if (e.pointerType === 'touch') { const t = look(e); held = t ? performance.now() + 3600 : 0; show(t); } });
  document.documentElement.addEventListener('pointerleave', () => { m.over = null; });
  return { say(t, ms) { held = performance.now() + ms; show(null); show(t); } };      // said right away, for a while
}
