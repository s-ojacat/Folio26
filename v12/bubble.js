// V12 · what Pabo says when he's clicked: a speech bubble, white like his note (cursor.css), with a tail that points at him. It grows out of the tail, and goes back into it.
export function bubble(still) {
  const el = document.createElement('div'), pane = document.createElement('p'); let on = false, soft = null;
  el.className = 'bubble'; el.setAttribute('role', 'status'); pane.className = 'bubble__pane';
  el.innerHTML = '<svg class="bubble__tail" viewBox="0 0 26 18" aria-hidden="true"><path d="M0 0h26c-5 1-8 4-10 9-1 3-2 6-4 8-1 1-2 .5-2-1C10 8 7 2 0 0z" /></svg>'; el.prepend(pane); document.body.append(el); const tail = el.lastChild;
  return {
    show(yes, text) { if (text) pane.textContent = text; if (yes === on) return; on = yes; if (on) soft = null; el.classList.toggle('is-on', on); },
    // the tip of the tail is at (x, y), just over his head. Near the edge of the screen the bubble stays on it, and only the tail goes along
    place(x, y) {
      soft ??= [x, y]; const f = still ? 1 : .3; soft[0] += (x - soft[0]) * f; soft[1] += (y - soft[1]) * f;
      const w = pane.offsetWidth, h = pane.offsetHeight + 16, left = Math.min(innerWidth - w - 12, Math.max(12, soft[0] - w * .38)), at = Math.min(w - 34, Math.max(34, soft[0] - left));
      el.style.translate = `${left.toFixed(1)}px ${Math.max(10, soft[1] - h).toFixed(1)}px`; el.style.transformOrigin = `${at.toFixed(0)}px 100%`; tail.style.left = `${(at - 12).toFixed(1)}px`;
    },
  };
}
