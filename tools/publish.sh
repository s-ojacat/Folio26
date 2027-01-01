#!/bin/sh
# Makes ./dist, the copy that goes live: V12 as the home page, with only what it uses. No version switcher, no other iterations as pages,
# and none of the fonts we don't have a web licence for. "../v6/x" from the root still finds /v6/x, so nothing needs rewriting.
set -e
cd "$(dirname "$0")/.."
rm -rf dist; mkdir dist
cp -R v12/. dist/; rm -rf dist/tools
cp assets/Saksham-Jamwal-CV.pdf dist/assets/
for v in v2 v3 v4 v5 v6 v7 v8 v9 zepto-cafe zee5 wealth-tracking; do cp -R "$v" dist/; done
for v in v2 v3 v4 v5 v6 v7 v8 v9; do rm -f dist/$v/index.html dist/$v/main.js; rm -rf dist/$v/tools; done
rm -f dist/zepto-cafe/type-panel.js
rm -rf dist/v2/fonts dist/wealth-tracking/fonts dist/wealth-tracking/SLIDE-SPEC.md dist/wealth-tracking/build.py
# their @font-face goes too, so nothing asks for a missing file
for f in dist/v2/style.css dist/wealth-tracking/case.css dist/wealth-tracking/reel.css; do sed '/@font-face.*fonts\//d' "$f" > "$f.tmp"; mv "$f.tmp" "$f"; done
# the home page; and a page for each case study, which is the same page opened on it, with its own title, description and address
sed -e '/iter\.js/d' -e 's#<html lang="en">#<html lang="en" data-live>#' -e 's#<meta charset="utf-8" />#&<base href="/" />#' \
  -e 's#href="../wealth-tracking/" data-read#href="/indmoney/" data-read#' -e 's#href="\#case-zepto-cafe"#href="/zepto-cafe/"#' -e 's#href="\#case-zee5"#href="/zee5/"#' v12/index.html > dist/index.html
# the words of each case study are in its page too (tools/text), for whoever reads the page without running it. case.js puts the real thing in their place
page() {      # folder, name, description
  mkdir -p "dist/$1"
  sed -e "s#<title>[^<]*#<title>$2 case study — Saksham Jamwal#" -e "s#name=\"description\" content=\"[^\"]*#name=\"description\" content=\"$3#" -e "s#og:title\" content=\"[^\"]*#og:title\" content=\"$2 case study — Saksham Jamwal#" \
    -e "s#og:description\" content=\"[^\"]*#og:description\" content=\"$3#" -e "s#rel=\"canonical\" href=\"https://sojacat.com/#&$1/#" -e "s#og:url\" content=\"https://sojacat.com/#&$1/#" -e 's#og:type" content="website#og:type" content="article#' \
    -e "s#<script type=\"application/ld+json\">.*</script>#<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"Article\",\"headline\":\"$2 case study\",\"description\":\"$3\",\"url\":\"https://sojacat.com/$1/\",\"image\":\"https://sojacat.com/assets/share-$1.jpg\",\"inLanguage\":\"en\",\"author\":{\"@type\":\"Person\",\"name\":\"Saksham Jamwal\",\"url\":\"https://sojacat.com/\"}}</script>#" \
    -e "s#og:image\" content=\"[^\"]*#og:image\" content=\"https://sojacat.com/assets/share-$1.jpg#" -e "s#og:image:alt\" content=\"[^\"]*#og:image:alt\" content=\"$2 case study by Saksham Jamwal#" \
    -e 's#<h1 class="sr-only">\(.*\)</h1>#<p class="sr-only">\1</p>#' dist/index.html |
  awk -v f="tools/text/$1.html" 'BEGIN { while ((getline l < f) > 0) t = t l "\n"; tag = "<div class=\"cs cs--page\">" } { i = index($0, tag); if (i && t) { n = i + length(tag); print substr($0, 1, n - 1) "\n" t substr($0, n); ok = 1 } else print } END { exit !ok }' > "dist/$1/index.html"
}
page indmoney 'INDmoney' 'How eight separate trackers became one NetWorth View at INDmoney, and equity tracking grew monthly users by 243%. A product design case study by Saksham Jamwal.'
page zepto-cafe 'Zepto Cafe' 'A revamp of Zepto Cafe built for ten-minute delivery, which lifted product page to order conversion by 3.23%. A product design case study by Saksham Jamwal.'
page zee5 'Zee5' 'Shopping the looks from inside the show on ZEE5: what people misread, what changed, and a projected 1.5 crore rupees in revenue. A product design case study by Saksham Jamwal.'
cp tools/live/* dist/
# the two scripts written into the page are allowed by their hash in vercel.json. If either has changed, stop here, not with a blank site
hash() { printf '%s' "$1" | openssl dgst -sha256 -binary | openssl base64 -A; }
for tag in '<script type="importmap">' '<script>document.documentElement'; do
  code=$(awk -v t="$tag" 'BEGIN{RS="</script>"} { i = index($0, t); if (i) { s = substr($0, i); sub(/^<script[^>]*>/, "", s); printf "%s", s } }' dist/index.html; printf x); h=$(hash "${code%x}")
  grep -q "sha256-$h" vercel.json || { echo "vercel.json needs 'sha256-$h' for $tag"; bad=1; }
done
[ -z "$bad" ] || exit 1
find dist -name .DS_Store -delete
echo "dist: $(du -sh dist | cut -f1)"
