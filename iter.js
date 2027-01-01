// Iteration switcher: a small floating panel on every iteration of the site, to jump between
// them while they're being explored side by side. Self-contained (its own styles), so any page
// only needs <script src="/iter.js" defer></script>. Press "\" to hide or show it.
(() => {
  const ITERS = [
    { id: 'v1', label: 'V1', note: 'Journey', href: '/' },
    { id: 'v2', label: 'V2', note: 'Collage', href: '/v2/' },
    { id: 'v3', label: 'V3', note: 'Ascent', href: '/v3/' },
    { id: 'v4', label: 'V4', note: 'Line', href: '/v4/' },
    { id: 'v5', label: 'V5', note: 'Balloons', href: '/v5/' },
    { id: 'v6', label: 'V6', note: 'Ride', href: '/v6/' },
    { id: 'v7', label: 'V7', note: 'Seat', href: '/v7/' },
    { id: 'v8', label: 'V8', note: 'Folds', href: '/v8/' },
    { id: 'v9', label: 'V9', note: 'Cards', href: '/v9/' },
    { id: 'v10', label: 'V10', note: 'Skydive', href: '/v10/' },
    { id: 'v11', label: 'V11', note: 'Window seat', href: '/v11/' },
    { id: 'v12', label: 'V12', note: 'Altitude', href: '/v12/' },
    { id: 'v13', label: 'V13', note: 'Script', href: '/v13/' },
  ];
  const here = (ITERS.find((it) => it.href !== '/' && location.pathname.startsWith(it.href)) || ITERS[0]).id;

  const css = `
  .iter { position: fixed; z-index: 2147483000; left: 50%; bottom: 18px; translate: -50% 0;
    display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 999px;
    background: rgba(18, 18, 20, .78); backdrop-filter: blur(14px) saturate(1.4); -webkit-backdrop-filter: blur(14px) saturate(1.4);
    box-shadow: 0 10px 30px rgba(0, 0, 0, .25), inset 0 0 0 1px rgba(255, 255, 255, .12);
    font: 500 11px/1 ui-monospace, "DM Mono", "JetBrains Mono", monospace; letter-spacing: .08em; text-transform: uppercase;
    transition: opacity 200ms ease, translate 300ms cubic-bezier(.23, 1, .32, 1); }
  .iter.is-hidden { opacity: 0; translate: -50% 140%; pointer-events: none; }
  .iter { max-width: calc(100vw - 20px); box-sizing: border-box; overflow-x: auto; scrollbar-width: none; } .iter::-webkit-scrollbar { display: none; } .iter a { flex: none; }
  .iter__label { padding: 0 8px 0 10px; color: rgba(255, 255, 255, .45); }
  .iter a { display: flex; align-items: baseline; gap: 6px; padding: 8px 12px; border-radius: 999px; color: rgba(255, 255, 255, .7); text-decoration: none;
    transition: background-color 160ms ease, color 160ms ease, transform 160ms cubic-bezier(.23, 1, .32, 1); }
  .iter a small { font-size: 9px; opacity: .6; }
  .iter a:active { transform: scale(.96); }
  @media (hover: hover) { .iter a:hover { color: #fff; background: rgba(255, 255, 255, .08); } }
  .iter a[aria-current="page"] { background: #fff; color: #111; }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const nav = document.createElement('nav');
  nav.className = 'iter';
  nav.setAttribute('aria-label', 'Site iterations');
  nav.innerHTML = `<span class="iter__label">Iteration</span>` + ITERS.map((it) =>
    `<a href="${it.href}"${it.id === here ? ' aria-current="page"' : ''}>${it.label}<small>${it.note}</small></a>`).join('');
  document.body.append(nav);
  const now = nav.querySelector('[aria-current]'); if (now) nav.scrollLeft = now.offsetLeft - nav.clientWidth / 2;      // on a phone the list scrolls sideways

  addEventListener('keydown', (e) => {
    if (e.key === '\\' && !/input|textarea/i.test(e.target.tagName)) nav.classList.toggle('is-hidden');
  });
})();
