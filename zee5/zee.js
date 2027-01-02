// Zee5, told the way the other two are (../v6/equity.js, ../zepto-cafe/cafe.js): white, one idea per screen, and the scroll sets the pace.
// The story: you like what they're wearing → the shop goes inside the show → 16 people liked it, and misread it → what we changed → rewind the looks → what it was expected to make.
// Words and figures are from Saksham's own case study (jamwall.framer.website/CLC-Case-Study). The first version is shown as it was; the final app is
// redrawn here from its screens, so it stays sharp and can move. The show is Taj: Reign of Revenge: a few seconds of it that Saksham recorded, and the looks are cut from the same frames.
import { opening } from '../v6/opening.js';
import { pieces, onSight } from '../v6/reveal.js';

const A = new URL('./assets/', import.meta.url).href, FRAME = new URL('../zepto-cafe/assets/frame.webp', import.meta.url).href;
const pic = (n, alt = '', w = 235, h = w) => `<img src="${A}${n}.jpg" alt="${alt}" width="${w}" height="${h}" decoding="async" />`;
const phone = (inside) => `<div class="zc-screen">${inside}</div><img class="zc-frame" src="${FRAME}" alt="" width="756" height="1564" decoding="async" />`;
const icon = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${extra}>${d}</svg>`;
const I = {
  bag: icon('<path d="M4.5 8h15l1.2 12.5H3.3z"/><path d="M8.3 8a3.7 3.7 0 0 1 7.4 0"/><path d="M12 17.6c-2-1.4-3.2-2.4-3.2-3.8a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 1.4-1.2 2.4-3.2 3.8z"/>'),
  heart: icon('<path d="M12 20C6.5 16 3.5 13 3.5 9.2A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.2C20.5 13 17.5 16 12 20z"/>'),
  close: icon('<path d="M5 5l14 14M19 5L5 19"/>'), out: icon('<path d="M10 5H5v14h14v-5M13 4h7v7M20 4l-9 9"/>'), info: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'),
  like: icon('<path d="M7 11v9H3.5v-9zM7 11l4-7.5c1.7 0 2.5 1 2.2 2.7L12.7 9h6c1.3 0 2 1 1.7 2.2l-1.6 7c-.3 1.1-1 1.8-2.2 1.8H7"/>'), share: icon('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.3 10.8l7.4-4.5M8.3 13.2l7.4 4.5"/>'),
  add: icon('<path d="M4 7h12M4 12h12M4 17h7M18 13v8M14 17h8"/>'), get: icon('<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>'), tick: icon('<path d="M4.5 12.5l5 5 10-11"/>'),
};
// what's on sale: name, price, price before. Each is written to its photo (the photos are Saksham's picks, cut square)
const SHOP = {
  'shop-velvet-jacket': ['Green Velvet Zardozi Jacket', '7,499', '12,999'], 'shop-teal-set': ['Teal Embroidered Jacket Set', '9,499', '15,999'], 'shop-pearl-haar': ['Emerald & Pearl Haar', '1,899', '3,499'],
  'shop-plum-achkan': ['Plum Embroidered Achkan', '4,999', '8,999'], 'shop-emerald-necklace': ['Meenakari Emerald Necklace', '2,999', '5,499'], 'shop-lace-kurta': ['Plum Lace-Up Kurta', '2,499', '4,299'],
  'shop-blue-achkan': ['Royal Blue Zari Achkan', '6,999', '11,999'], 'shop-slate-jacket': ['Slate Velvet Jacket', '7,999', '13,499'], 'shop-pagdi': ['Silk Pagdi with Pearls', '1,999', '3,799'],
};
const item = (n, cls = '', [t, now, was] = SHOP[n]) => `<div class="za-item ${cls}">${pic(n)}<div><p><i>Ad</i>Flipkart</p><b>${t}</b><p class="za-price"><strong>₹${now}</strong><s>₹${was}</s></p><span class="za-buy">Buy now${I.out}</span></div><span class="za-heart">${I.heart}</span></div>`;
// the show: a few seconds that loop, over their first frame, and the bag on top. The bag says its line once, and folds it away
const still = (n, alt = '') => pic(`taj-${n}`, alt, 1280, 720);
const film = `${still('show')}<video src="${A}taj.mp4" muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
const show = `<div class="za-video">${film}<div class="za-nudge"><em><span>Explore the Look</span></em><i>${I.bag}</i></div></div>`;
const bar = '<div class="za-bar"><b>9:41</b><span><svg viewBox="0 0 60 16" aria-hidden="true"><path d="M1 11h2.5v4H1zM5.5 8.5H8V15H5.5zM10 5.5h2.5V15H10zM14.5 2H17v13h-2.5z"/><path transform="translate(1.6 0) scale(.94)" transform-origin="28 9" d="M27.5 15l3-3.5a4.5 4.5 0 0 0-6 0zM22.5 9a7.5 7.5 0 0 1 10 0l1.5-1.7a10 10 0 0 0-13 0zM19.5 5.5a12 12 0 0 1 16 0L37 4a14 14 0 0 0-19 0z"/><rect x="40.7" y="2.7" width="15.6" height="10.6" rx="3" fill="none" stroke="#fff" opacity=".5"/><rect x="42.2" y="4.2" width="12.6" height="7.6" rx="1.7"/></svg></span></div>';
const tabs = `<div class="za-tabs"><span>${I.bag}Explore Looks</span><span>${I.heart}Wishlist</span><em></em></div>`;
// the banner: the cast, with its words and buttons drawn on top so they stay sharp
const banner = `<div class="za-banner"><img src="${A}banner.jpg" alt="" width="995" height="401" decoding="async" /><p>Watch, shop and dress as<br />your favourite character!</p><div><span>${I.bag}Explore Looks</span><span>Wishlist</span></div></div>`;
// the page under the player; and the player with its page, and the banner, for the card on the landing page (V13)
const page = (ad = '') => `<div class="za-page"><h4>Taj: Reign of Revenge</h4><p>E1 • 12 May 2023 • 45m • Hindi <em>more</em></p><div class="za-acts"><span>${I.like}12k Likes</span><span>${I.share}Share</span></div><div class="za-btns"><span>${I.add}Watchlist</span><span>${I.get}Download</span></div>${ad}
    <h5>Up next</h5><div class="za-next">${still('mehrunissa')}${still('salim')}${still('chishti')}</div></div>`;
export const player = `<div class="za" data-at="watch">${bar}${show}${page()}</div>`, pop = banner;
// the final app: the player, and the looks that come up under it. data-at says what it's doing: watch, tap, shop, down, saved, wish
const app = `<div class="za" data-at="watch">${bar}${show}
  ${page(banner)}
  <div class="za-sheet"><span class="za-x">${I.close}</span>${tabs}
    <div class="za-looks"><div><p class="za-note">${I.info}Products will be cleared at the end of this episode.</p><h5>On-screen right now (3)</h5><div class="za-now">${item('shop-velvet-jacket', 'is-card is-first')}${item('shop-pearl-haar', 'is-card')}${item('shop-teal-set', 'is-card')}</div><h5 class="za-was">Previously seen in the episode</h5>${item('shop-plum-achkan')}${item('shop-emerald-necklace')}${item('shop-blue-achkan')}${item('shop-pagdi')}</div></div>
    <div class="za-wish"><p class="za-note">${I.info}Your wishlist will be cleared at the end of this episode.</p>${item('shop-velvet-jacket', 'is-saved')}</div>
    <p class="za-toast">${I.tick}Added to your wishlist</p></div><i class="za-tap"></i></div>`;

const TILES = [['shop-velvet-jacket', -.60, -.16, -7], ['shop-blue-achkan', .58, -.27, 6], ['shop-pearl-haar', -.47, .34, 5], ['shop-emerald-necklace', .66, .23, -5], ['shop-plum-achkan', -.79, .20, -3], ['shop-teal-set', .43, .45, 4], ['shop-pagdi', .86, -.02, 9]];      // where the looks drift to: from the middle of the player, in its widths
const STORY = [
  ['You love what<br />they’re wearing', 'And the episode is still playing'],
  ['So you pause, search<br />and lose the plot', 'By the time you find the outfit, you’ve stopped watching'],
  ['We put the shop<br />inside the show', 'With one rule: the video never stops'],
];
// what people made of the first version. [screen, the part that's lit (left, top, width, height in %), side, where, what they thought, more]
const READ = [
  [0, [44, 18.9, 52, 7.7], 'r', 'The nudge', '“Buy” meant a plan', 'People thought we were selling a subscription, not the outfit'],
  [0, [3.5, 56.2, 93, 18], 'l', 'The banner', 'It looked like an ad', 'It explained the idea well, once they’d stopped to read it'],
  [0, [48, 47.2, 17, 7.8], 'r', 'The Shop button', 'One way in too many', 'Hardly anyone used it, and it added to the confusion'],
  [1, [88, 38.5, 9, 4.2], 'l', 'The wishlist', 'They thought it was for keeps', 'It cleared after every session, and people didn’t expect that'],
];
const CHANGE = [
  ['The nudge', 'Look first,<br />buy later', '“Buy what you see” became Explore the Look. The bag rings twice, says its line once, and stays out of the way'],
  ['The banner', 'The cast sells<br />it better', 'It now shows the people you’re watching, so it reads as part of the show. The extra Shop button is gone'],
  ['The list', 'This scene<br />comes first', 'What’s on screen now sits at the top. Everything from earlier in the episode waits below'],
  ['The wishlist', 'Saved, one<br />tab away', 'No more going back to the banner. And it says upfront that it clears when the episode ends'],
];
// each scene keeps its own looks
// the first version: Saksham's own screens, with Taj on the video, in the words and in the list. The video lies over both screens, so it plays on when the list comes up
const shot = (n, alt, over) => `<div class="zv-shot">${pic(n, alt, 910, 1964)}<svg viewBox="0 0 910 1964" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${over}</svg></div>`;
const words = (x, y, t, size, fill = '#8b8791', more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${t}</text>`, dot = '<tspan dx="16" fill="#5a5563">•</tspan>', link = (t) => `<tspan dx="16" fill="#8f6cf0">${t}</tspan>`, then = (t) => `<tspan dx="16">${t}</tspan>`;
const FIRST = `<path fill="#0f0717" d="M20 625h870v270H20zM20 1655h770v110H20z"/>${words(39, 673, 'Taj: Reign of Revenge', 36, '#fff', 'font-weight="600"')}${words(39, 737, `The battle for the throne${dot}${then('E 1')}`, 29)}${words(39, 793, `12 May 2023${dot}${link('Web Series')}`, 29)}${words(39, 869, `U/A 16+${dot}${then('45m')}${dot}${link('Drama')}${dot}${link('History')}`, 29)}${words(39, 1699, 'Akbar’s sons turn on each other for the', 29, '#b9b5bf')}${words(39, 1749, 'Mughal throne, and no one at court is safe...', 29, '#b9b5bf')}`;
const LIST = ['shop-velvet-jacket', 'shop-pearl-haar', 'shop-plum-achkan', 'shop-emerald-necklace', 'shop-blue-achkan'].map((n, i) => { const y = 766 + i * 282.8, [t, now, was] = SHOP[n]; return `<clipPath id="zv-l${i}"><rect x="39" y="${y}" width="243" height="243" rx="17"/></clipPath><path fill="#251f2b" d="M36 ${y - 3}h249v249H36zM296 ${y + 50}h480v102H296z"/><image href="${A}${n}.jpg" x="39" y="${y}" width="243" height="243" preserveAspectRatio="xMidYMid slice" clip-path="url(#zv-l${i})"/>${words(303, y + 85, t, 28, '#d9d6de')}${words(303, y + 140, `₹${now}<tspan dx="22" font-size="24" font-weight="400" fill="#b9b5bf" text-decoration="line-through">₹${was}</tspan>`, 28, '#fff', 'font-weight="600"')}`; }).join('');
const ten = (x) => `<g transform="translate(${x} 344)"><path d="M-9 -23a25 25 0 1 0 18 0"/><path d="M-4 -32l9 8-9 8" /><text y="7" font-size="18" font-weight="600" text-anchor="middle" fill="#fff" stroke="none">10</text></g>`;
const controls = `<svg class="zv-controls" viewBox="0 98 910 506" aria-hidden="true"><path fill="#0a0410" fill-opacity=".3" stroke="none" d="M0 98h910v506H0z"/><path d="M78 163H42M59 145l-18 18 18 18"/><path d="M643 158v-13h47v37h-20M643 168a15 15 0 0 1 15 15M643 176a7 7 0 0 1 7 7"/><circle cx="758" cy="163" r="7"/><circle cx="758" cy="163" r="17" stroke-width="7" stroke-dasharray="7 6.35"/><path d="M828 155v-12h12M858 143h12v12M870 172v12h-12M840 184h-12v-12"/>${ten(204)}${ten(705)}
  <path stroke="#fff" stroke-opacity=".5" d="M40 547h830"/><circle cx="58" cy="547" r="15" fill="#8a2be8" stroke="none"/><g stroke="none" fill="#fff" font-size="24"><text x="39" y="517">00:00</text><text x="869" y="517" text-anchor="end">-45:08</text></g>
  <rect x="409" y="389" width="359" height="115" rx="14" fill="#f3f1f0" stroke="none"/><path fill="#f3f1f0" stroke="none" d="M766 432l15 14-15 14z"/><text x="588" y="457" font-size="32" font-weight="500" text-anchor="middle" fill="#17131c" stroke="none">Buy what you see</text><g transform="translate(806 416) scale(2.3)" stroke-width="1.4"><path d="M4.5 8h15l1.2 12.5H3.3zM8.3 8a3.7 3.7 0 0 1 7.4 0M12 17.6c-2-1.4-3.2-2.4-3.2-3.8a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 1.4-1.2 2.4-3.2 3.8z"/></g></svg>`;
const SCENES = [['00:09', 'taj-her', ['shop-velvet-jacket', 'shop-teal-set', 'shop-pearl-haar']], ['00:15', 'taj-him', ['shop-plum-achkan', 'shop-emerald-necklace', 'shop-lace-kurta']], ['00:30', 'taj-elder', ['shop-blue-achkan', 'shop-slate-jacket', 'shop-pagdi']]];
const say = (s) => s.split(' ').map((w) => `<span>${w}</span>`).join(' ');

export const zee = () => `<div class="eq zc zv">
  <header class="cs-top eq-top"><h1>Shop the look</h1><p class="eq-lead">Shopping the outfits on screen,<br class="sm" /> <b>without leaving the show</b></p>
    <div class="eq-fan"><div class="eq-turn"><div class="eq-face" role="img" aria-label="The Zee5 app: an episode plays, a bag on the video opens a list of the clothes in the scene, and the episode keeps playing">${phone(app)}</div></div></div></header>

  <section class="zv-story" data-story data-beat="0"><div class="eq-pin">
    ${STORY.map(([h, t]) => `<div class="zv-say"><h2>${h}</h2><p>${t}</p></div>`).join('')}
    <div class="zv-stage"><div class="zv-player">${TILES.map(([n, x, y, r], i) => `<i class="zv-tile" style="--x:${x};--y:${y};--r:${r}deg;--n:${i}">${pic(n)}</i>`).join('')}<div class="zv-film">${show}</div><span class="zv-find">${icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>')}<b data-type></b></span></div></div>
  </div></section>

  <section class="eq-goal zv-quote"><p data-words><em>${say('“I subscribed for movies')}<br />${say('and series,')}</em> ${say('this is like')}<br />${say('a profit for us”')}</p><small>One of the 16 people we tested with, 29, Mumbai</small></section>

  <section class="zv-read" data-read-it data-beat="0"><div class="eq-pin"><div class="zv-head"><p class="eq-tag">The first version</p><h2>They liked it,<br class="sm" /> and misread it</h2></div>
    <div class="zv-read__phone"><div class="zc-phone">${phone(`<div class="zv-shots">${shot('first-player', 'The first version, playing Taj: a Buy what you see nudge on the video, a Shop button and a banner', FIRST)}${shot('first-list', 'The first product list: Shop the look, a stack of ads', LIST)}<div class="za-video">${film}${controls}</div></div>${READ.map(([, [l, t, w, h]]) => `<i class="zv-lit" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"></i>`).join('')}`)}</div>
      ${READ.map(([, [, t, , h], side, tag, b, more]) => `<p class="zv-note is-${side}" style="--y:${t + h / 2}"><small>${tag}</small><b>${b}</b><span>${more}</span></p>`).join('')}</div>
  </div></section>

  <section class="ch zv-ch" data-change data-beat="0"><div class="eq-pin"><div class="ch-say"><div>${CHANGE.map(([tag, h, t]) => `<div><p class="eq-tag">${tag}</p><h2>${h}</h2><p>${t}</p></div>`).join('')}</div><nav aria-label="What we changed">${CHANGE.map(([t]) => `<button type="button" aria-label="${t}"><i></i></button>`).join('')}</nav></div>
    <div class="ch-stage"><div class="ch-cam"><div class="zc-phone zv-hand">${phone(app)}</div></div></div></div></section>

  <section class="zv-time" data-time data-in><p class="eq-tag">One more round</p><h2>Rewind the looks,<br class="sm" /> not the show</h2><p>Finding an older look meant endless scrolling. Now every scene keeps its own, and the video plays on</p>
    <div class="zv-time__stage"><div class="zc-phone">${phone(`<div class="za is-time" data-at="shop">${bar}${show}<div class="za-sheet"><span class="za-x">${I.close}</span>${tabs}<div class="za-scenes">${SCENES.map(([t, n]) => `<button type="button" aria-label="Looks from ${t}">${pic(n, '', 1280, 720)}<b>${t}</b></button>`).join('')}</div>${SCENES.map(([, , list]) => `<div class="za-set">${list.map((n) => item(n, 'is-card')).join('')}</div>`).join('')}</div></div>`)}</div></div></section>

  <section class="eq-result zv-end" data-result><div><p class="eq-tag">Projected impact</p><h2><b>₹1.5 Cr</b>in revenue, from the<br />Microsoft Ads pilot&nbsp;alone</h2><p>These were our projections for the first stage. Flipkart’s catalogue and then ONDC were planned next</p></div>
    <svg viewBox="0 0 400 320" role="img" aria-label="320 dots, one for every thousand leads">${Array.from({ length: 320 }, (_, n) => `<circle cx="${n % 20 * 20 + 10}" cy="${Math.floor(n / 20) * 20 + 10}" r="6.2" style="--d:${(n % 20 + Math.floor(n / 20)) * 24}ms"/>`).join('')}</svg>
    <ul class="zc-nums"><li><b>3.2L</b><span>leads expected. Each dot is a thousand</span></li><li><b>₹50</b><span>expected from every lead</span></li><li><b>16</b><span>people tested it, aged 19 to 56</span></li></ul></section>
</div>`;

const clamp = (v) => Math.min(1, Math.max(0, v)), part = (p, a, b) => clamp((p - a) / (b - a)), rest = (ms) => new Promise((r) => setTimeout(r, ms));

export function mountZee(root, scroller, reduce, wait = 0) {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)], eq = $('.eq'), off = []; let gone = false, raf = 0, vh = 1;
  eq.classList.toggle('is-still', reduce);
  const watch = (els, opts, fn) => { const io = new IntersectionObserver((es) => es.forEach((e) => fn(e, io)), { root: scroller, ...opts }); els.forEach((e) => io.observe(e)); off.push(() => io.disconnect()); };

  // the episode plays wherever you can see it, and only there
  $$('video').forEach((v) => { v.muted = true; }); if (!reduce) { watch($$('.za-video'), { threshold: .05 }, (e) => e.target.classList.toggle('is-on', e.isIntersecting)); watch($$('video'), { threshold: .05 }, ({ isIntersecting, target: v }) => { if (isIntersecting) v.play().then(() => v.classList.add('is-on')).catch(() => {}); else v.pause(); }); }

  // an app that uses itself: [what it's doing, for how long]. One run at a time; start() begins again from the top
  function user(za, steps) { let run = 0; return { async start() { const me = ++run; for (;;) for (const [at, ms] of steps) { if (me !== run || gone) return; za.dataset.at = at; if (!ms) return; await rest(ms); } }, stop() { run++; } }; }
  const first = $('.eq-face .za'), demo = user(first, [['watch', 2600], ['tap', 420], ['shop', 1900], ['down', 2200], ['watch', 900]]); off.push(demo.stop);
  const endOpening = reduce ? null : opening($('.eq-top'), wait, {
    load(delay) { const rows = [first.querySelector('.za-video'), ...first.querySelector('.za-page').children].map((el, i) => el.animate([{ opacity: 0, transform: 'translateY(7cqw)', filter: 'blur(1.4cqw)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 560, delay: delay + 40 + i * 75, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' })); return rows.at(-1).finished; },
    start() { $('.eq-face').classList.add('is-go'); demo.start(); } });

  /* ── the story: the player, the looks that scatter, and the bag they end up in ── */
  const story = $('[data-story]'), told = $$('.zv-say'), typed = $('[data-type]'); let sb = -1, typing = 0;
  function tell(b) {
    if (b === sb) return; sb = b; story.dataset.beat = b; told.forEach((e, i) => e.classList.toggle('on', reduce || i === b)); clearInterval(typing); const what = 'green velvet jacket from Taj'; typed.textContent = b === 1 ? '' : what;
    if (b === 1) { let n = 0; typing = setInterval(() => { typed.textContent = what.slice(0, ++n); if (n >= what.length) clearInterval(typing); }, 46); }
  }
  off.push(() => clearInterval(typing));

  /* ── what they made of it ── */
  const read = $('[data-read-it]'), lits = $$('.zv-lit'), notes = $$('.zv-note'), shots = $('.zv-shots'); let rb = -1;
  function point(b) { if (b === rb) return; rb = b; read.dataset.beat = b; lits.forEach((e, i) => e.classList.toggle('on', i === b)); notes.forEach((e, i) => e.classList.toggle('on', reduce || i === b)); shots.classList.toggle('is-list', b >= 0 && READ[b][0] === 1); }

  /* ── what changed: the scroll picks the point, and the app shows it ── */
  const change = $('[data-change]'), sayC = $$('.ch-say > div > div'), navC = $$('.zv-ch nav button'), hand = $('.zv-hand .za');
  const PLAY = [[['watch', 0]], [['watch', 0]], [['tap', 380], ['shop', 1500], ['down', 2200], ['shop', 1600]], [['shop', 900], ['save', 480], ['saved', 1500], ['wish', 2600]]].map((s) => user(hand, s)); let cb = -1; off.push(() => PLAY.forEach((p) => p.stop()));
  function alter(b) { if (b === cb) return; cb = b; change.dataset.beat = b; sayC.forEach((e, i) => e.classList.toggle('on', i === b)); navC.forEach((e, i) => { if (i === b) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); }); PLAY.forEach((p) => p.stop()); if (reduce) hand.dataset.at = ['watch', 'watch', 'shop', 'wish'][b]; else PLAY[b].start(); }
  navC.forEach((n, i) => n.addEventListener('click', () => { if (reduce) return alter(i); const r = change.getBoundingClientRect(); scroller.scrollTo({ top: scroller.scrollTop + r.top - scroller.getBoundingClientRect().top + (r.height - vh) * (i + .5) / CHANGE.length, behavior: 'smooth' }); }));

  /* ── the scenes: they take turns until you tap one ── */
  const picks = $$('.za-scenes button'), sets = $$('.za-set'), strip = $('.za-scenes'); let turn = 0, mine = false;
  function scene(i) { picks.forEach((e, n) => { e.classList.toggle('on', n === i); e.setAttribute('aria-pressed', n === i); }); sets.forEach((e, n) => e.classList.toggle('on', n === i)); strip.style.setProperty('--at', i); clearTimeout(turn); if (!reduce && !mine) turn = setTimeout(scene, 2600, (i + 1) % picks.length); }
  picks.forEach((b, i) => b.addEventListener('click', () => { mine = true; scene(i); })); scene(0); clearTimeout(turn); off.push(() => clearTimeout(turn));
  watch([$('[data-time]')], { threshold: .4 }, (e) => { clearTimeout(turn); if (e.isIntersecting) { if (!mine) scene(0); } });

  watch($$('[data-in]'), { threshold: .3 }, (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  if (!reduce) {
    watch([$('[data-result]')], { rootMargin: '-45% 0px -45% 0px' }, (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } });
    watch([change], { rootMargin: '-40% 0px -40% 0px' }, (e) => { if (e.isIntersecting) $('.zv-ch .ch-say').classList.add('in'); });
    [...told, ...sayC].forEach((e) => { pieces(e.querySelector('h2'), 40); pieces(e.querySelector('h2 + p'), 220); });
    off.push(onSight([['.zv-head .eq-tag', 0], ['.zv-head h2', 30], ['.zv-time .eq-tag', 0], ['.zv-time h2', 30], ['.zv-time h2 + p', 180]].map(([q, w]) => [$(q), w]), scroller));
  } else $('.zv-ch .ch-say').classList.add('in');

  /* one section at a time: whatever isn't in the middle of the screen is out of focus (as in V6) */
  const slides = [...eq.children].map((el) => ({ el, on: el.querySelector(':scope > .eq-pin') || el, was: -1 })), end = slides.length - 1, goal = $('[data-words]'), words = $$('[data-words] span');
  const through = (el) => { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > vh ? null : clamp(-r.top / Math.max(1, r.height - vh)); };
  function frame() {
    raf = requestAnimationFrame(frame); vh = scroller.clientHeight; const box = slides.map(({ el }) => el.getBoundingClientRect());
    slides.forEach((s, i) => { const k = Math.round(Math.max(i ? part(box[i].top / vh, .36, .76) : 0, i < end ? part(box[i].bottom / vh, .64, .24) : 0) * 24) / 24; if (k === s.was) return; s.was = k; s.on.style.opacity = k ? (1 - k).toFixed(3) : ''; s.on.style.filter = k && k < 1 ? `blur(${(k * 16).toFixed(1)}px)` : ''; });
    let p = through(story); if (p !== null) tell(p < .26 ? 0 : p < .62 ? 1 : 2);
    p = through(read); if (p !== null) point(Math.min(READ.length, Math.floor(p * (READ.length + .4) - .4 + 1)) - 1);
    p = through(change); if (p !== null) alter(Math.min(CHANGE.length - 1, Math.floor(p * CHANGE.length)));
    const r = goal.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) { const k = clamp((vh * .82 - r.top) / (vh * .5)) * words.length; words.forEach((w, i) => { w.style.opacity = .16 + .84 * clamp(k - i); }); }
  }
  tell(reduce ? 2 : 0); point(reduce ? 0 : -1); alter(0); if (!reduce) raf = requestAnimationFrame(frame);
  return () => { gone = true; cancelAnimationFrame(raf); endOpening?.(); off.forEach((f) => f()); $$('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); };
}
