// V12 · what Pabo says when he's clicked: a speech bubble in the same liquid glass as the pills, with a tail that points at him. It grows out of the tail, and goes back into it.
import { glass } from './glass.js';
const HALF = 13, TIP = 17;      // the tail: half as wide as it starts, and how far down it comes
const tail = (x, y) => `${x + HALF} ${y}C${x + 7} ${y + 1} ${x + 5} ${y + 7} ${x + 2.4} ${y + TIP - 3}Q${x} ${y + TIP + 2} ${x - 2.4} ${y + TIP - 3}C${x - 5} ${y + 7} ${x - 7} ${y + 1} ${x - HALF} ${y}`;

export function bubble(still) {
  const el = document.createElement('div'); let on = false, soft = null, was = ''; el.className = 'bubble'; el.setAttribute('role', 'status');
  // the pill, the glass in the tail, and one line round both, so there's no edge between them
  el.innerHTML = `<p class="bubble__pane glass"></p><i class="bubble__tail" style="clip-path:path('M${tail(15, 1)}Z')"></i><svg class="bubble__line" aria-hidden="true"><defs><linearGradient id="bubble-line" x2=".35" y2="1"><stop stop-color="#fff" /><stop offset=".4" stop-color="#fff" stop-opacity=".72" /><stop offset="1" stop-color="#fff" stop-opacity=".95" /></linearGradient></defs><path /></svg>`;
  document.body.append(el); const [pane, tip, svg] = el.children, line = svg.querySelector('path'); glass(pane);
  return {
    show(yes, text) { if (text) pane.textContent = text; if (yes === on) return; on = yes; if (on) soft = null; el.classList.toggle('is-on', on); },
    // the tip of the tail is at (x, y), just over his head. Near the edge of the screen the bubble stays on it, and only the tail goes along
    place(x, y) {
      soft ??= [x, y]; const f = still ? 1 : .3; soft[0] += (x - soft[0]) * f; soft[1] += (y - soft[1]) * f;
      const w = pane.offsetWidth, h = pane.offsetHeight, r = h / 2, end = Math.min(w / 2, r + HALF), left = Math.min(innerWidth - w - 12, Math.max(12, soft[0] - w * .38)), at = Math.round(Math.min(w - end, Math.max(end, soft[0] - left)));
      el.style.translate = `${left.toFixed(1)}px ${Math.max(10, soft[1] - h - TIP).toFixed(1)}px`; el.style.transformOrigin = `${at}px ${h + TIP}px`;
      const now = `${w} ${h} ${at}`; if (now === was) return; was = now; const c = r - .75;
      tip.style.translate = `${at - 15}px ${h - 1.75}px`; line.setAttribute('d', `M${r} .75H${w - r}a${c} ${c} 0 0 1 0 ${c * 2}H${tail(at, h - .75)}H${r}a${c} ${c} 0 0 1 0 ${-c * 2}Z`);
    },
  };
}
