#!/bin/sh
# Makes ./dist, the copy that goes live: V12 as the home page, with only what it uses. No version switcher, no other iterations as pages,
# and none of the fonts we don't have a web licence for. "../v6/x" from the root still finds /v6/x, so nothing needs rewriting.
set -e
cd "$(dirname "$0")/.."
rm -rf dist; mkdir dist
cp -R v12/. dist/; rm -rf dist/tools
cp assets/Saksham-Jamwal-CV.pdf dist/assets/
for f in assets/*; do b=$(basename "$f"); [ -e "dist/assets/$b" ] || cp -R "$f" dist/assets/; done
for v in v2 v3 v4 v5 v6 v7 v8 v9 zepto-cafe zee5 wealth-tracking; do cp -R "$v" dist/; done
for v in v2 v3 v4 v5 v6 v7 v8 v9; do rm -f dist/$v/index.html dist/$v/main.js; rm -rf dist/$v/tools; done
rm -rf dist/v2/fonts dist/wealth-tracking/fonts dist/wealth-tracking/SLIDE-SPEC.md dist/wealth-tracking/build.py
# their @font-face goes too, so nothing asks for a missing file
for f in dist/v2/style.css dist/wealth-tracking/case.css dist/wealth-tracking/reel.css; do sed '/@font-face.*fonts\//d' "$f" > "$f.tmp"; mv "$f.tmp" "$f"; done
sed '/iter\.js/d' v12/index.html > dist/index.html
sed 's#\.\./v12/#../#g' zee5/index.html > dist/zee5/index.html
[ -f zepto-cafe/index.html ] && sed 's#\.\./v12/#../#g' zepto-cafe/index.html > dist/zepto-cafe/index.html
find dist -name .DS_Store -delete
echo "dist: $(du -sh dist | cut -f1)"
