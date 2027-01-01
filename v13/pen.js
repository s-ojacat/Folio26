// V13 · the name writes itself. Every letter has a place where the pen comes down; from there we measure how far along the stroke each bit of ink is, and then
// let the ink in, in that order, one letter running into the next. Once it's all there the real text takes over.
const DOWN = { S: 'top', J: 'left', k: 'top', s: 'top', h: 'top', l: 'foot' }, EM = 120, GAP = 9, SOFT = .035;      // (everything else starts at its left. EM: how big the letters are on the map, in px. GAP: how much slower it is off the ink)
const rest = () => new Promise((r) => setTimeout(r));

// how far along the ink each point of a letter is from where the pen came down
function along(ch, family) {
  const pad = EM, w = EM * 3, h = Math.round(EM * 1.7), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true }), base = EM;
  g.font = `${EM}px ${family}`; g.fillText(ch, pad, base); const a = g.getImageData(0, 0, w, h).data, ink = new Uint8Array(w * h); let from = -1, best = Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (a[i * 4 + 3] < 70) continue; ink[i] = 1; const s = { top: y * 4 - x, foot: x - y * 4, left: x }[DOWN[ch] ?? 'left']; if (s < best) { best = s; from = i; } }
  const d = new Float32Array(w * h).fill(Infinity); let far = 1; if (from < 0) return { d, w, h, pad, base, far };
  const shelf = [[from]]; d[from] = 0;      // (one shelf for every px of distance)
  for (let n = 0; n < shelf.length; n++) { const all = shelf[n]; if (!all) continue; for (let m = 0; m < all.length; m++) {
    const i = all[m]; if ((d[i] | 0) !== n) continue; const x = i % w, y = (i / w) | 0;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const u = x + dx, v = y + dy; if ((!dx && !dy) || u < 0 || v < 0 || u >= w || v >= h) continue; const j = v * w + u, t = d[i] + (dx && dy ? 1.414 : 1) * (ink[j] ? 1 : GAP); if (t < d[j] - .01) { d[j] = t; (shelf[t | 0] ||= []).push(j); } }
  } shelf[n] = null; }
  for (let i = 0; i < d.length; i++) if (ink[i] && d[i] > far) far = d[i];
  // (only the ink and its soft edge are this letter's. What's further off belongs to its neighbours)
  const edge = 4, own = new Uint8Array(w * h); for (let i = 0; i < ink.length; i++) if (ink[i]) { const x = i % w, y = (i / w) | 0; for (let v = Math.max(0, y - edge); v <= Math.min(h - 1, y + edge); v++) own.fill(1, v * w + Math.max(0, x - edge), v * w + Math.min(w - 1, x + edge) + 1); }
  for (let i = 0; i < d.length; i++) if (!own[i]) d[i] = Infinity;
  return { d, w, h, pad, base, far };
}

export async function pen(lines, { time = 2.3 } = {}) {
  await document.fonts.load('100px "Sloop Script"'); const probe = document.createElement('canvas').getContext('2d'); if (!('letterSpacing' in probe)) throw new Error('no letter spacing');
  const maps = {}, sheets = []; let clock = 0;
  for (const p of lines) {
    const text = document.createElement('span'); text.className = 'pen__text'; text.append(...p.childNodes); p.append(text);
    const box = p.getBoundingClientRect(), k = box.width / p.offsetWidth, r = k * Math.min(devicePixelRatio, 2), c = Object.assign(document.createElement('canvas'), { className: 'pen', width: Math.round(p.offsetWidth * r), height: Math.round(p.offsetHeight * r) }), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; const when = new Float32Array(c.width * c.height).fill(Infinity), walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode, word = node.data.trim(); if (!word) continue; const range = document.createRange(), at = node.data.indexOf(word); range.setStart(node, at); range.setEnd(node, at + word.length);
      const q = range.getBoundingClientRect(), s = getComputedStyle(node.parentElement), em = parseFloat(s.fontSize) * r, family = s.fontFamily; g.font = `${em}px ${family}`; g.letterSpacing = `${parseFloat(s.letterSpacing) * r || 0}px`;
      // (a word that's turned is measured as if it weren't, and turned on the canvas, round where its line begins)
      const host = node.parentElement, turn = parseFloat(s.rotate) * Math.PI / 180 || 0, cos = Math.cos(turn), sin = Math.sin(turn), x = turn ? host.offsetLeft * r : (q.left - box.left) / k * r, y = turn ? (host.offsetTop + parseFloat(s.transformOrigin.split(' ')[1])) * r : (q.top - box.top) / k * r + g.measureText(word).fontBoundingBoxAscent;
      g.save(); g.translate(x, y); g.rotate(turn); g.translate(-x, -y); g.fillText(word, x, y); g.lineWidth = parseFloat(s.webkitTextStrokeWidth) * r || .1; g.strokeText(word, x, y); g.restore();
      for (let n = 0; n < word.length; n++) {
        const ch = word[n], m = (maps[ch] ||= along(ch, family)), z = EM / em, left = x + g.measureText(word.slice(0, n)).width, long = m.far / z / r;
        const more = turn ? m.w / z : 0, x0 = Math.max(0, Math.floor(left - m.pad / z - more)), x1 = Math.min(c.width, left + (m.w - m.pad) / z + more), y0 = Math.max(0, Math.floor(y - m.base / z - more)), y1 = Math.min(c.height, y + (m.h - m.base) / z + more);
        for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const p = (u - x) * cos + (v - y) * sin + x, o = (v - y) * cos - (u - x) * sin + y, a = Math.round((p - left) * z + m.pad), b = Math.round((o - y) * z + m.base); if (a < 0 || b < 0 || a >= m.w || b >= m.h) continue; const t = clock + m.d[b * m.w + a] / z / r, i = v * c.width + u; if (t < when[i]) when[i] = t; }
        clock += long * (n === word.length - 1 ? .8 : .5); await rest();      // the next letter starts before this one is quite done
      }
    }
    p.append(c); p.classList.add('is-writing'); sheets.push({ p, c, g, when, text });
  }
  // the ink, in the order it comes in
  let last = 0; for (const s of sheets) {
    const img = s.g.getImageData(0, 0, s.c.width, s.c.height), full = new Uint8Array(s.when.length), order = []; let stray = 0; for (let i = 0; i < full.length; i++) if ((full[i] = img.data[i * 4 + 3])) { if (s.when[i] === Infinity) { s.when[i] = clock; stray++; } order.push(i); img.data[i * 4 + 3] = 0; }
    order.sort((a, b) => s.when[a] - s.when[b]); const ends = s.when[order[Math.floor(order.length * .998)]]; last = Math.max(last, ends); Object.assign(s, { stray, img, full, order: Uint32Array.from(order), from: 0 }); s.g.putImageData(img, 0, 0); await rest();
  }
  return () => new Promise((done) => {
    let t0 = 0; const soft = last * SOFT, frame = (now) => {
      t0 ||= now; const u = Math.min(1, (now - t0) / 1000 / time), t = (u < 1 ? .25 * u + .75 * (u * u * (3 - 2 * u)) : 1) * (last + soft);      // it sets off gently, and slows into the last loop
      for (const s of sheets) { let i = s.from; for (; i < s.order.length; i++) { const j = s.order[i], a = u === 1 ? 1 : (t - s.when[j]) / soft; if (a <= 0) break; s.img.data[j * 4 + 3] = s.full[j] * Math.min(1, a); if (a >= 1 && i === s.from) s.from++; } if (i) s.g.putImageData(s.img, 0, 0); }
      if (u < 1) requestAnimationFrame(frame); else { sheets.forEach(({ p, c }) => { p.classList.remove('is-writing'); c.remove(); }); done(); }
    }; requestAnimationFrame(frame);
  });
}
