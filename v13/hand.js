// V13 · on the ground the pointer's a hand, to pet Pabo with. One drawing, its fingers on joints: open as it goes about, together when it strokes him, and one finger out over anything that can be clicked.
// It's a picture in the pointer's place (the real one is hidden, see hand in cursor.css), put there the moment the mouse moves
const FINGERS = [['a', 20, 40, 18, 15], ['b', 29, 38, 28.5, 9], ['c', 38, 39, 39, 12], ['d', 46.5, 42, 49, 21], ['t', 21, 54, 7.5, 41]];
const draw = (wide) => `<path d="M21 42H45.500V52Q45.500 62 35 62H31.500Q21 62 21 52Z" stroke-width="${wide + .5}" stroke-linejoin="round" />${FINGERS.map(([n, x, y, X, Y]) => `<path class="hand__${n}" style="transform-origin:${x}px ${y}px" d="M${x} ${y}L${X} ${Y}" stroke-width="${wide + (n === 't' ? .6 : 0)}" stroke-linecap="round" />`).join('')}`;

export function hand(still) {
  const root = document.documentElement, el = document.createElement('div'); el.className = 'hand'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 64 72" width="58" height="65"><g fill="#fff" stroke="#fff">${draw(11.4)}</g><g fill="#111214" stroke="#111214">${draw(7.4)}</g></svg>`; document.body.append(el);
  const svg = el.firstChild; let on = false, x = -99, y = 0, was = 0, lean = 0, sway = 0, seen = false, over = false, flinch = 0;
  const put = () => { el.style.transform = `translate(${x}px, ${y}px)`; }, show = (yes) => { if (yes !== on) { on = yes; root.classList.toggle('has-hand', on); } };
  addEventListener('pointermove', (e) => { seen = e.pointerType === 'mouse'; if (!seen) return show(false); x = e.clientX; y = e.clientY; const t = e.target.closest?.('a[href], button, [role="button"]'); over = !!t && !t.classList.contains('pabo'); el.classList.toggle('is-pointing', over); put(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { seen = false; show(false); });
  addEventListener('pointerdown', () => el.classList.add('is-down')); ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, () => el.classList.remove('is-down')));
  return {
    // he's got it: it jumps a little
    caught() { if (still) return; el.classList.remove('is-caught'); void el.offsetWidth; el.classList.add('is-caught'); clearTimeout(flinch); flinch = setTimeout(() => el.classList.remove('is-caught'), 420); },
    // every frame: is it out, and is it on him? It leans the way it's stroking
    frame(dt, out, petting) {
      show(out && seen); if (!on) { was = x; return; } el.classList.toggle('is-petting', petting && !over);
      const v = (x - was) / Math.max(dt, .004); was = x; sway += (Math.max(-1, Math.min(1, v / 700)) - sway) * Math.min(1, dt * 9); const to = over || still ? 0 : sway * (petting ? 20 : 11); lean += (to - lean) * Math.min(1, dt * 14); svg.style.rotate = `${lean.toFixed(2)}deg`;
    },
  };
}
