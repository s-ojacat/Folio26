"""Assemble wealth-tracking/deck.html (the full 31-slide deck) from the slide fragments in slides/ (in number order).

Run after adding or editing a slide:  python3 wealth-tracking/build.py
Images whose files don't exist yet (phone exports still to come) are left out, so the page
never shows a broken image.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
slides = sorted((ROOT / "slides").glob("[0-9][0-9].html"))


def drop_missing(html: str) -> str:
    def keep(m):
        src = m.group(1)
        return m.group(0) if src.startswith(("http", "data:")) or (ROOT / src).exists() else ""
    return re.sub(r'<img[^>]*\bsrc="([^"]+)"[^>]*>', keep, html)


body = "\n".join(drop_missing(p.read_text()) for p in slides)
# the last slide's pill goes back to the portfolio
body = body.replace('<button class="next" style="left:855px;top:560px">Back to menu</button>',
                    '<button class="next is-menu" style="left:855px;top:560px">Back to menu</button>')

page = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Wealth Tracking — Saksham Jamwal</title>
  <meta name="description" content="Wealth Tracking at INDmoney: from seeing money to understanding it. A case study by Saksham Jamwal." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="case.css" />
  <link rel="stylesheet" href="../v12/cursor.css" />
</head>
<body>
  <div class="progress" aria-hidden="true"></div>
  <nav class="chrome" aria-label="Case study">
    <a href="../#work">← Saksham Jamwal</a>
    <span data-counter aria-live="polite"></span>
  </nav>
  <main>
{body}
  </main>
  <script src="case.js" defer></script>
</body>
</html>
"""
(ROOT / "deck.html").write_text(page)
print(f"built deck.html from {len(slides)} slides:", ", ".join(p.stem for p in slides))
