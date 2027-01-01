// V12 · Pabo's note: over a project, or the way on to the next one, the pointer turns into a comment he's left. The pointer itself is cursor.css.
// Only with a mouse: a finger has no hover. A card being dragged keeps the plain pointer.
// what he says, by the card's data-case: each in the words of its own project
const SAYS = { wealth: 'See it all add up', cafe: 'See what’s brewing', zee: 'Explore the look' };
const says = (t) => {
  const card = t?.closest?.('.deck.is-ready:not(.is-held) .card[data-case] :is(.card__turn, h3)'); if (card) return SAYS[card.closest('.card').dataset.case] || 'Read case study';
  const next = t?.closest?.('.cs-next[data-next]'), name = next?.closest('.cs-end')?.querySelector('h2')?.textContent; return name ? `${name} is up next` : '';
};
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const el = document.createElement('div'), root = document.documentElement; el.className = 'pabo-note'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<span><img src="${new URL('assets/pabo/peek.webp', import.meta.url)}" alt="" /><b style="font-weight:inherit"></b></span>`; document.body.append(el);
  const words = el.querySelector('b'); let on = false, width = 0;
  const set = (t) => { if (t && words.textContent !== t) { words.textContent = t; width = 0; } if (!!t === on) return; on = !!t; el.classList.toggle('is-on', on); root.classList.toggle('has-note', on); };
  const look = (e) => {
    if (e.pointerType === 'touch') return set(''); const t = says(e.target); set(t); if (!t) return;
    width ||= el.firstChild.offsetWidth; el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; el.classList.toggle('is-left', e.clientX + width > innerWidth - 12); el.classList.toggle('is-under', e.clientY < 64);
  };
  addEventListener('pointermove', look, { passive: true }); addEventListener('pointerover', look, { passive: true });
  addEventListener('scroll', () => { if (on && !document.querySelector('.deck.is-ready, .drawer:not([hidden])')) set(''); }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('is-down')); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => el.classList.remove('is-down'));
  addEventListener('click', () => set('')); root.addEventListener('pointerleave', () => set('')); addEventListener('blur', () => set(''));
}
