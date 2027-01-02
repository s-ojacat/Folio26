// The green glass cursor that works the phones in "The problem" and "What we changed", and the tag that trails it: it's the user, and how they feel about it by now.
// It's placed in % of the phone. The tag keeps inside the page: where there's no room on the right of the cursor, it moves over.
export const pointer = () => '<div class="pb-cursor" aria-hidden="true"><i></i><span><b>User</b><em></em></span></div>';
const TALL = 2.0688;      // the phone's height, in widths

export function mountPointer(el, phone, stage) {
  const [arrow, tag] = el.children, text = tag.lastElementChild; let said = null, wide = 0, left = 0, unit = 1, room = 1e4, nx = null, ny = 0;
  const fit = () => { unit = phone.offsetWidth / 100; left = phone.offsetLeft; room = stage.clientWidth; }, ro = new ResizeObserver(fit); ro.observe(stage); ro.observe(phone); fit();
  return {
    // a feeling, or nothing. 'User' stays, and only the word beside it changes
    feels(t) {
      if (t === said) return; const from = said !== null && tag.offsetWidth; said = t; text.textContent = t; tag.getAnimations().forEach((a) => a.cancel()); wide = tag.offsetWidth; if (!from) return;
      tag.animate([{ width: `${from}px` }, { width: `${wide}px` }], { duration: 320, easing: 'cubic-bezier(.23, 1, .32, 1)' }); text.animate([{ opacity: 0, filter: 'blur(3px)' }, {}], { duration: 260, easing: 'ease-out' });
    },
    // x and y: where it is. dt: ms since the last frame, as the tag comes along a little behind. zoom: how much the phone is enlarged, which the cursor isn't
    at(x, y, { dt = 16, press = 0, show = 1, zoom = 1 } = {}) {
      if (nx === null) { nx = x; ny = y; } const k = 1 - Math.exp(-dt / 32); nx += (x - nx) * k; ny += (y - ny) * k;
      const mid = phone.offsetWidth ? left + unit * 50 : 0, px = mid + (nx - 50) * unit * zoom, over = Math.min(0, room - 8 - (px + 17 + wide));
      el.style.opacity = show.toFixed(3); el.style.transform = `translate(${x.toFixed(3)}cqw, ${(y * TALL).toFixed(3)}cqw) scale(${(1 / zoom).toFixed(4)})`; arrow.style.scale = (1 - .16 * press).toFixed(3);
      tag.style.transform = `translate(${((nx - x) * unit * zoom + over).toFixed(2)}px, ${((ny - y) * TALL * unit * zoom).toFixed(2)}px)`;
    },
    jump(x, y) { nx = x; ny = y; },
    stop: () => ro.disconnect(),
  };
}
