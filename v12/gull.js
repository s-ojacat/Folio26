// One gull. While the cards are up it comes past every 30 seconds: in from the right, behind the glass, out over the top of the cards and off.
// It's Saksham's photo, cut out (assets/gull.png) and shown three times: the body, and each wing folding about the line where it meets the body.
const EVERY = 30000, FIRST = 3000, SRC = new URL('./assets/gull.png', import.meta.url).href;

export function gull(box) {
  const el = document.createElement('div'); el.className = 'gull'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="gull__bird">${['far', 'near', 'body'].map((n) => `<img class="gull__${n}" src="${SRC}" alt="" width="572" height="410" decoding="async" />`).join('')}</div>`;
  box.prepend(el); let up = false, timer = 0, next = 0, path = null;
  function fly() {
    const W = box.clientWidth, H = box.clientHeight, w = el.offsetWidth, at = (x, y, r) => `translate(${x * W - w / 2}px, ${y * H - w * .36}px) rotate(${r}deg)`;
    next = performance.now() + EVERY; el.classList.add('is-on'); path?.cancel();
    path = el.animate([{ transform: at(1.12, .50, 5) }, { transform: at(.80, .38, 7), offset: .3 }, { transform: at(.50, .17, 5), offset: .6 }, { transform: at(.22, .085, 0), offset: .83 }, { transform: at(-.14, .06, -2) }], { duration: 9000, easing: 'linear' });
    path.onfinish = () => el.classList.remove('is-on'); timer = setTimeout(fly, EVERY);
  }
  return (on) => { if (on === up) return; up = on; clearTimeout(timer); if (on) timer = setTimeout(fly, Math.max(FIRST, next - performance.now())); else el.classList.remove('is-on'); };
}
