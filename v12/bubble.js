// V12 · a glass bubble with something in it, and smaller ones that lead to whoever says it. It blows up from them, and pops when it's done.
import { glass } from './glass.js';
const DOTS = [[.10, 9], [.42, 14], [.80, 21]];      // how far along the way each small one is, and how wide

export function bubble(still) {
  const el = document.createElement('div'), body = document.createElement('div'), pane = document.createElement('p'); let on = false, soft = null;
  el.className = 'bubble'; body.className = 'bubble__body'; pane.className = 'bubble__pane glass';
  el.setAttribute('role', 'status');
  const dots = DOTS.map(([, w]) => { const d = document.createElement('i'); d.className = 'bubble__dot'; d.style.width = d.style.height = `${w}px`; el.append(d); return d; });
  body.append(pane); el.append(body); document.body.append(el); glass(pane);
  return {
    show(yes, text) { if (text) pane.textContent = text; if (yes === on) return; on = yes; if (on) soft = null; el.classList.toggle('is-on', on); },
    // from a point (their head), up to `top`: where the bottom of the big one is, over `over`. The big one is slower to follow than the small ones
    place(x, y, top, over = x + 14) {
      const w = body.offsetWidth, h = body.offsetHeight, bx = Math.min(innerWidth - w / 2 - 12, Math.max(w / 2 + 12, over)), by = Math.max(h + 10, top);
      soft ??= [bx, by]; const f = still ? 1 : .09; soft[0] += (bx - soft[0]) * f; soft[1] += (by - soft[1]) * f;
      body.style.translate = `${(soft[0] - w / 2).toFixed(1)}px ${(soft[1] - h).toFixed(1)}px`; body.style.transformOrigin = `${(over - soft[0] + w / 2).toFixed(0)}px 100%`;
      dots.forEach((d, i) => { const [u, r] = DOTS[i]; d.style.translate = `${(x + (over - x) * Math.min(1, u * 1.9) - r / 2).toFixed(1)}px ${(y + (soft[1] - y) * u - r / 2).toFixed(1)}px`; });
    },
  };
}
