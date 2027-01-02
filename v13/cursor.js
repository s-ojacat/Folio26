// V12 · Pabo's note: over a project, or the way on to the next one, the pointer turns into a comment he's left. The pointer itself is cursor.css.
// Only with a mouse: a finger has no hover. A card being dragged keeps the plain pointer.
// what he says, by the card's data-case: each in the words of its own project
const SAYS = { wealth: 'See it all add up', cafe: 'See what’s brewing', zee: 'Explore the look' };
// and what he does as he says it: his own photo, with eyes that can move and a prop or two (the moves are in cursor.css). Everything happens inside his circle
const coin = (y) => `<g><path d="M150 ${y}v11a31 11 0 0 0 62 0v-11z" fill="#c9821a" /><path d="M163 ${y + 9}v10M181 ${y + 12}v10M199 ${y + 9}v10" stroke="#a5660c" stroke-width="2.5" /><ellipse cx="181" cy="${y}" rx="31" ry="11" fill="#ffd553" /><ellipse cx="181" cy="${y}" rx="21" ry="6.5" fill="none" stroke="#dfa01f" stroke-width="3" /></g>`;
const eye = (x, y) => `<g transform="translate(${x} ${y}) rotate(11)"><circle r="12.3" fill="#54361a" /><circle r="10.8" fill="#b97a22" /><g class="pf-look"><ellipse class="pf-pupil" rx="4.6" ry="7" fill="#120c07" /><circle cx="2.6" cy="-3.800" r="2" fill="#fff" /></g></g>`;
const lid = (x, y, c) => `<g transform="translate(${x} ${y}) rotate(11)"><ellipse rx="20" ry="19" fill="${c}" /><path d="M-13 3q13 9 26 0" fill="none" stroke="#4a3320" stroke-width="3.5" stroke-linecap="round" /></g>`;
export const FACE = `<svg class="pf" viewBox="0 0 240 240"><defs><radialGradient id="pf-fur-a"><stop offset=".72" stop-color="#e3c6a6" /><stop offset="1" stop-color="#e3c6a6" stop-opacity="0" /></radialGradient><radialGradient id="pf-fur-b"><stop offset=".72" stop-color="#dcbd9b" /><stop offset="1" stop-color="#dcbd9b" stop-opacity="0" /></radialGradient><clipPath id="pf-lens"><rect x="-58" y="-19" width="52" height="38" rx="15" /><rect x="6" y="-19" width="52" height="38" rx="15" /></clipPath></defs>
  <g class="pf-head"><g transform="translate(0 7)"><image href="${new URL('assets/pabo/peek.webp', import.meta.url)}" y="20" width="240" height="220" />${eye(99.5, 150.5)}${eye(158.5, 162.5)}<g class="pf-lids">${lid(99.5, 150.5, 'url(#pf-fur-a)')}${lid(158.5, 162.5, 'url(#pf-fur-b)')}</g>
    <g class="pf-shades"><g transform="translate(129 156) rotate(11.500)"><path d="M-58 -10l-26 -9M58 -10l26 -9M-8 -7q8 -7 16 0" fill="none" stroke="#111214" stroke-width="7" stroke-linecap="round" /><g clip-path="url(#pf-lens)"><path d="M-60 -20h120v40h-120z" fill="#16181d" /><path class="pf-glint" d="M-70 24l22 -48h13l-22 48zM-45 24l22 -48h6l-22 48z" fill="#fff" opacity=".7" /></g></g></g></g></g>
  <g class="pf-coins">${[222, 207, 192, 177].map(coin).join('')}</g>
  <g class="pf-cup"><path d="M166 205q31 -3 26 15t-36 13" fill="none" stroke="#e9ecf0" stroke-width="9" /><path d="M78 196h92q1 38 -20 50h-52q-21 -12 -20 -50z" fill="#fff" /><path d="M148 196h22q1 38 -20 50h-14q14 -16 12 -50z" fill="#e1e5ea" /><ellipse cx="124" cy="196" rx="46" ry="10" fill="#fff" /><ellipse cx="124" cy="197" rx="39" ry="7" fill="#6b3f1f" /><g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path class="pf-steam" d="M100 184q-13 -15 0 -29t0 -29" /><path class="pf-steam" d="M126 180q-13 -15 0 -29t0 -29" /><path class="pf-steam" d="M152 184q-13 -15 0 -29t0 -29" /></g></g></svg>`;
const DOES = { [SAYS.wealth]: 'count', [SAYS.cafe]: 'sniff', [SAYS.zee]: 'dress' };
const says = (t) => {
  const card = t?.closest?.('.deck.is-ready:not(.is-held) .card[data-case] :is(.card__turn, h3)'); if (card) return SAYS[card.closest('.card').dataset.case] || 'Read case study';
  const next = t?.closest?.('.cs-next[data-next]'), name = next?.closest('.cs-end')?.querySelector('h2')?.textContent; return name ? `${name} is up next` : '';
};
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const el = document.createElement('div'), root = document.documentElement; el.className = 'pabo-note'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<span>${FACE}<b></b></span>`; document.body.append(el);
  const words = el.querySelector('b'); let on = false, width = 0;
  const set = (t) => { if (t && words.textContent !== t) { words.textContent = t; width = 0; el.querySelector('.pf').dataset.does = DOES[t] || 'peep'; } if (!!t === on) return; on = !!t; el.classList.toggle('is-on', on); root.classList.toggle('has-note', on); };
  const look = (e) => {
    if (e.pointerType === 'touch') return set(''); const t = says(e.target); set(t); if (!t) return;
    width ||= el.firstChild.offsetWidth; el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; el.classList.toggle('is-left', e.clientX + width > innerWidth - 12); el.classList.toggle('is-under', e.clientY < 64);
  };
  addEventListener('pointermove', look, { passive: true }); addEventListener('pointerover', look, { passive: true });
  addEventListener('scroll', () => { if (on && !document.querySelector('.deck.is-ready, .drawer:not([hidden])')) set(''); }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('is-down')); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => el.classList.remove('is-down'));
  addEventListener('click', () => set('')); root.addEventListener('pointerleave', () => set('')); addEventListener('blur', () => set(''));
}
// while we're choosing: the satin finish, the matte one, or glass (?cursor=)
{
  const root = document.documentElement, KINDS = { blue: 'Satin', frost: 'Matte', glass: 'Glass' }, asked = new URLSearchParams(location.search).get('cursor'), picks = Object.assign(document.createElement('div'), { className: 'try' });
  const pick = (id) => { root.dataset.cursor = id; picks.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.value === id)); };
  picks.innerHTML = `<span>Cursor</span>${Object.entries(KINDS).map(([id, say]) => `<button type="button" value="${id}">${say}</button>`).join('')}`; document.body.append(picks); pick(asked in KINDS ? asked : 'glass');
  picks.addEventListener('click', (e) => { const id = e.target.value; if (!id) return; pick(id); const u = new URL(location); u.searchParams.set('cursor', id); history.replaceState(history.state, '', u); });
}
