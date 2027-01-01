// V12 · over a card that opens, the cursor turns into a pill that says so. It trails the pointer a hair, tips into its movement, and gives when it's pressed.
// Only with a mouse: a finger has no hover. A card being dragged keeps the grabbing hand.
// what it says, by the card's data-case: each in the words of its own project
const SAYS = { wealth: 'See it all add up', cafe: 'See what’s brewing', zee: 'Explore the look' };
export function readCursor(box, { reduce }) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.createElement('div'), pill = document.createElement('span'); el.className = 'read-cursor'; el.setAttribute('aria-hidden', 'true'); pill.innerHTML = '<b></b><i><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.500" /></svg></i>'; el.append(pill); document.body.append(el); const words = pill.firstChild;
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
  const tick = () => { const dx = tx - x; x += dx * (reduce ? 1 : .32); y += (ty - y) * (reduce ? 1 : .32); el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${reduce ? 0 : Math.max(-9, Math.min(9, dx * .16)).toFixed(2)}deg)`; raf = on || Math.abs(dx) > .2 ? requestAnimationFrame(tick) : 0; };
  const set = (now) => { if (now === on) return; on = now; el.classList.toggle('is-on', on); if (on) { x = tx; y = ty; if (!raf) raf = requestAnimationFrame(tick); } };
  const look = (e) => { if (e.pointerType === 'touch') return set(false); tx = e.clientX; ty = e.clientY; const over = box.matches('.is-ready:not(.is-held)') && e.target.closest?.('.card[data-case] :is(.card__turn, h3)'); if (over) { const t = SAYS[over.closest('.card').dataset.case] || 'Read case study'; if (words.textContent !== t) words.textContent = t; } set(!!over); };
  addEventListener('pointermove', look); box.addEventListener('pointerover', look); box.addEventListener('pointerleave', () => set(false));
  addEventListener('scroll', () => { if (on && !box.matches('.is-ready')) set(false); }, { passive: true });
  box.addEventListener('pointerdown', () => el.classList.add('is-down')); addEventListener('pointerup', () => el.classList.remove('is-down'));
  box.addEventListener('click', () => set(false)); document.documentElement.addEventListener('pointerleave', () => set(false));
}
