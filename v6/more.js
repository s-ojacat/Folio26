// "The rest are on their way": the four trackers that are designed but not live yet, so they have no numbers. The phones slide in from the right, one behind the other, and take their places.
import { pieces } from './reveal.js';
const APPS = [['Gold', 'gold'], ['US stocks', 'us-stocks'], ['PPF', 'ppf'], ['PMS', 'pms']];

export function more(img) {
  return `<section class="mo" data-more><div class="eq-pin"><p class="eq-tag">In development</p><h2>The rest are<br class="sm" /> on their way</h2><p class="mo-lead">Four more trackers on the same pattern.<br class="sm" /> Still being built, so not live yet</p>
    <div class="mo-row">${APPS.map(([name, n], i) => `<figure style="--n:${i}">${img(`equity/trackers/phone-${n}`, `The ${name} tracker`)}<figcaption>${name}</figcaption></figure>`).join('')}</div></div></section>`;
}

export function mountMore(root, scroller, reduce) {
  const sec = root.querySelector('[data-more]'); if (reduce) return { stop() {} };
  const says = [['.eq-tag', 0], ['h2', 30], ['.mo-lead', 180]].map(([q, wait]) => { const e = sec.querySelector(q); pieces(e, wait); return e; });
  // they come in once most of the page is on screen, and go back out only when it has left, so they can come in again
  const see = new IntersectionObserver(([e]) => { const k = e.intersectionRatio; if (k > .55) [sec, ...says].forEach((x) => x.classList.add('in')); else if (k < .05) [sec, ...says].forEach((x) => x.classList.remove('in')); }, { root: scroller, threshold: [0, .04, .3, .56, .7] });
  see.observe(sec); return { stop: () => see.disconnect() };
}
