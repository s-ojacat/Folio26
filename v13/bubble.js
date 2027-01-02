// V12 · what Pabo says when he's clicked: a speech bubble in clear glass, with a tail that points at him. The bubble and its tail are one piece, cut from one outline, so nothing shows where they meet. It grows out of the tail, and goes back into it.
import { cutGlass } from './glass.js';
const HALF = 12, TIP = 14;      // the tail: half as wide as it starts, and how far down it comes
const tail = (x, y) => `${x + HALF} ${y}C${x + 8} ${y} ${x + 5} ${y + 6} ${x + 2.4} ${y + TIP - 3}Q${x} ${y + TIP + 1} ${x - 2.4} ${y + TIP - 3}C${x - 5} ${y + 6} ${x - 8} ${y} ${x - HALF} ${y}`;

export function bubble(still) {
  const el = document.createElement('div'); let on = false, soft = null, was = ''; el.className = 'bubble'; el.setAttribute('role', 'status');
  el.innerHTML = '<i class="bubble__glass"></i><svg class="bubble__line" aria-hidden="true"><defs><linearGradient id="bubble-rim" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fff" stop-opacity=".58" /><stop offset=".32" stop-color="#fff" stop-opacity=".30" /><stop offset=".66" stop-color="#fff" stop-opacity=".22" /><stop offset="1" stop-color="#fff" stop-opacity=".48" /></linearGradient><clipPath id="bubble-cut"><path /></clipPath></defs><g clip-path="url(#bubble-cut)"><path class="bubble__glow" /><path class="bubble__rim" /></g></svg><p class="bubble__words"></p>';
  document.body.append(el); const [pane, svg, words] = el.children, lines = svg.querySelectorAll('path'), cut = cutGlass(pane);
  return {
    show(yes, text) { if (text) words.textContent = text; if (yes === on) return; on = yes; if (on) soft = null; el.classList.toggle('is-on', on); },
    // the tip of the tail is at (x, y), just over his head. Near the edge of the screen the bubble stays on it, and only the tail goes along
    place(x, y) {
      soft ??= [x, y]; const f = still ? 1 : .3; soft[0] += (x - soft[0]) * f; soft[1] += (y - soft[1]) * f;
      const w = words.offsetWidth, h = words.offsetHeight, r = h / 2, end = Math.min(w / 2, r + HALF), left = Math.min(innerWidth - w - 12, Math.max(12, soft[0] - w * .38)), at = Math.round(Math.min(w - end, Math.max(end, soft[0] - left)));
      el.style.translate = `${left.toFixed(1)}px ${Math.max(10, soft[1] - h - TIP).toFixed(1)}px`; el.style.transformOrigin = `${at}px ${h + TIP}px`;
      const now = `${w} ${h} ${at}`; if (now === was) return; was = now; const c = r - .5, d = `M${r} .5H${w - r}a${c} ${c} 0 0 1 0 ${c * 2}L${tail(at, h - .5)}H${r}a${c} ${c} 0 0 1 0 ${-c * 2}Z`;
      pane.style.clipPath = `path("${d}")`; lines.forEach((l) => l.setAttribute('d', d)); cut(d, w, h + 20, h);
    },
  };
}
