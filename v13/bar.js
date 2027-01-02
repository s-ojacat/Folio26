// The strip behind the phone's clock. Safari fills it itself. If something fixed fills the screen, as the world here does, it tries to make out one colour for it, and shows
// empty glass when it can't, or the first colour it saw, for good. So the world is a little taller than the screen (main.js), which Safari leaves alone, and then the strip
// is the page's own background: the sky's blue at this height, or white over a case study. On a phone the top of the sky also fades into it (.bar), so there's no edge.
// Older Safaris go by theme-color
const root = document.documentElement, theme = document.querySelector('meta[name="theme-color"]'), drawer = document.querySelector('.drawer'), spacer = document.querySelector('.spacer'), bar = document.createElement('i');
bar.className = 'bar'; bar.setAttribute('aria-hidden', 'true'); document.querySelector('.ride').append(bar);
const SKY = [60, 125, 198], LOW = [58, 135, 229];      // the blue at the top of the screen: most of the way down, and on the ground
let was = '';
function paint() {
  const k = Math.min(1, Math.max(0, (scrollY / Math.max(1, spacer.offsetHeight - innerHeight) - .8) / .2)), sky = `rgb(${SKY.map((v, i) => Math.round(v + (LOW[i] - v) * k)).join(', ')})`;
  const c = drawer && !drawer.hidden ? 'rgb(255, 255, 255)' : sky; if (c === was) return; was = c;
  root.style.backgroundColor = c; bar.style.backgroundColor = sky; if (theme) theme.content = c;
}
addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint);
if (drawer) new MutationObserver(paint).observe(drawer, { attributes: true, attributeFilter: ['hidden'] });
paint();
