// V12 · words made of cloud: "HEY THERE" behind whoever is on the egg, and "LET'S TALK" on the ground. The letters are drawn once and turned into a map of how far every point is from
// an edge; the shader heaps soft puffs on that, lights them from the same sun as the sky (clouds.js), and frays the edges.
// Both are alive: each letter floats on its own, and the cloud in it keeps turning over.
// The pointer goes through them like a hand: the cloud gives way in front of it, leaves a soft furrow behind it with a little heaped up along both sides, curls, and slowly closes again (flow, below; from the "hello" in V1, ../hero.js).
// draw(k): 0 there's nothing, then wisps gather into the letters, 1 it's all there.
const HALF = 2, REACH = 72;
// the letters are single fat strokes, with room inside them, so they stay readable once they're puffed up: [path, width], 100 tall
const PATHS = { H: ['M0 0V100M62 0V100M0 50H62', 62], E: ['M54 0H0V100H54M0 50H46', 54], Y: ['M0 0L33 48L66 0M33 48V100', 66], T: ['M0 0H68M34 0V100', 68], R: ['M0 100V0H30A27 27 0 0 1 30 54H0M28 54L58 100', 58],
  L: ['M0 0V100H50', 50], S: ['M55 15C47 -3 5 -7 4 25C3 55 56 45 56 75C56 107 8 105 0 84', 56], A: ['M0 100L35 0L70 100M15 68H55', 70], K: ['M0 0V100M58 0L4 56M24 38L60 100', 60], '’': ['M3 0L-2 20', 0] };
const TALL = 2.3, FAT = 72, GAP = 77, SPACE = 62;
// how far each one leans (degrees), how much it's lowered, and how much closer the next one comes. Then how wide the letters are drawn, and the canvas
const HEY = { W: 1760, H: 600, alive: true, calm: .5, wide: 1.74, letters: [['H', -8, -6], ['E', 5, 10], ['Y', -4, -8], [' '], ['T', 6, 4], ['H', -4, -10], ['E', 6, 8], ['R', -5, -6], ['E', 7, 10]] };
export const TALK = { W: 1600, H: 460, alive: true, wide: 1.6, letters: [['L', -6, -4, 26], ['E', 4, 8], ['T', -4, -8, 34], ['’', 4, -4, 14], ['S', 5, 6], [' '], ['T', -5, 6, 40], ['A', 3, -6], ['L', -4, 8, 18], ['K', 6, -4]] };

// how far each pixel is from the nearest one of the others, squared (Felzenszwalb)
function far(inside, w, h) {
  const f = Float32Array.from(inside, (v) => (v ? 1e9 : 0)), n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  const line = (from, step, len) => {
    for (let i = 0; i < len; i++) g[i] = f[from + i * step];
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < len; q++) { let s; do { s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; f[from + q * step] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w);
  return f;
}
function map({ W, H, wide: WIDE, letters }) {
  const w = W / HALF, h = H / HALF, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.scale(1 / HALF, 1 / HALF); g.lineJoin = g.lineCap = 'round'; g.lineWidth = FAT;
  const all = letters.reduce((n, [ch, , , near = 0]) => n + (ch === ' ' ? SPACE : PATHS[ch][1] * WIDE + GAP - near), -GAP), mid = [], cut = []; let x = (W - all) / 2, end = 0;
  for (const [ch, lean, low, near = 0] of letters) {
    if (ch === ' ') { x += SPACE; continue; }
    const [d, wide] = PATHS[ch], w = wide * WIDE, u = (x + w / 2 - W / 2) / 1600, p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix([WIDE, 0, 0, TALL, -w / 2, -50 * TALL]));
    if (mid.length) cut.push((end + x) / 2); mid.push(x + w / 2); end = x + w;
    g.save(); g.translate(x + w / 2, H * .5 + low + u * u * 80 - 8); g.rotate((lean + u * 8) * Math.PI / 180); g.stroke(p); g.restore(); x += w + GAP - near;
  }
  const a = g.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h).map((_, i) => +(a[i * 4 + 3] > 127)), into = far(on, w, h), out = far(on.map((v) => 1 - v), w, h);
  return { w, h, mid, cut, px: new Uint8Array(w * h).map((_, i) => Math.max(0, Math.min(255, 127.5 + (Math.sqrt(into[i]) - Math.sqrt(out[i])) * HALF / REACH * 127.5))) };
}

// the liquid the pointer stirs, as in ../hero.js, only gentler: a coarse grid of how fast it's going at every point, in the words' own px a second, y down. It carries itself along, keeps its volume (so it curls), and dies away
const CELLS = 120, WIDE = 44, GRIP = .28, FADES = 2.4, SHIFT = .08, MOST = 24, PALM = 34, CLOSES = .85;      // (WIDE: how wide the pointer stirs. GRIP: how much of its speed it gives. SHIFT: how far the cloud goes for that, and MOST it can, in px. PALM: how wide the furrow is, and CLOSES how fast it fills in again)
function flow(W, H) {
  const n = CELLS, m = Math.round(CELLS * H / W), cell = W / n, N = n * m, px = new Uint8Array(N * 4).fill(128).map((n, i) => (i % 4 === 2 ? 0 : n)), grid = () => new Float32Array(N); let u = grid(), v = grid(), a = grid(), b = grid(), p = grid(), q = grid(), gap = grid(), g2 = grid(), moving = false; const div = grid();
  const each = (f) => { for (let y = 0; y < m; y++) { const up = y ? -n : 0, dn = y < m - 1 ? n : 0; for (let x = 0; x < n; x++) { const i = y * n + x; f(i, x ? i - 1 : i, x < n - 1 ? i + 1 : i, i + up, i + dn, x, y); } } };
  return {
    n, m, px,
    // the pointer went from one place to another, at this speed
    stir(x0, y0, x1, y1, vx, vy) {
      const far = Math.hypot(x1 - x0, y1 - y0), steps = Math.min(40, Math.max(1, Math.ceil(far / (WIDE / 2)))), k = GRIP * far / steps / (WIDE * 1.77), R = WIDE * 2.4, ax = (x1 - x0) / far, ay = (y1 - y0) / far, pace = Math.hypot(vx, vy), cuts = .55 + .45 * Math.min(1, pace / 1400); if (!far) return; moving = true;
      for (let s = 1; s <= steps; s++) { const x = x0 + (x1 - x0) * s / steps, y = y0 + (y1 - y0) * s / steps;
        for (let j = Math.max(0, Math.floor((y - R) / cell)); j <= Math.min(m - 1, (y + R) / cell); j++) for (let i = Math.max(0, Math.floor((x - R) / cell)); i <= Math.min(n - 1, (x + R) / cell); i++) { const X = (i + .5) * cell - x, Y = (j + .5) * cell - y, r2 = X * X + Y * Y, g = k * Math.exp(-r2 / WIDE ** 2), c = j * n + i, off = (X * -ay + Y * ax) / WIDE, out = off * pace * 1.1;      // (out: off to both sides of its way)
          u[c] += (vx + -ay * out) * g; v[c] += (vy + ax * out) * g; gap[c] = Math.max(gap[c], cuts * Math.exp(-((r2 / PALM ** 2) ** 1.5))); } }
    },
    // is there anything new to see?
    step(dt) {
      if (!moving) return false;
      each((i, l, r, t, d) => { div[i] = .5 * (u[r] - u[l] + v[d] - v[t]); p[i] *= .8; });
      for (let k = 0; k < 6; k++) { each((i, l, r, t, d) => { q[i] = (p[l] + p[r] + p[t] + p[d] - div[i]) * .25; }); [p, q] = [q, p]; }
      each((i, l, r, t, d) => { u[i] -= .5 * (p[r] - p[l]); v[i] -= .5 * (p[d] - p[t]); });
      const slow = 1 / (1 + FADES * dt), shut = 1 / (1 + CLOSES * dt); let top = 0;
      each((i, l, r, t, d, x, y) => {
        const X = Math.max(0, Math.min(n - 1.001, x - u[i] * dt / cell)), Y = Math.max(0, Math.min(m - 1.001, y - v[i] * dt / cell)), x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, c = y0 * n + x0, A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy;
        a[i] = (u[c] * A + u[c + 1] * B + u[c + n] * C + u[c + n + 1] * D) * slow; b[i] = (v[c] * A + v[c + 1] * B + v[c + n] * C + v[c + n + 1] * D) * slow; g2[i] = (gap[c] * A + gap[c + 1] * B + gap[c + n] * C + gap[c + n + 1] * D) * shut; top = Math.max(top, Math.abs(a[i]), Math.abs(b[i]), g2[i] * 60);
      }); [u, a, v, b] = [a, u, b, v]; [gap, g2] = [g2, gap]; if (top < .6) { moving = false; u.fill(0); v.fill(0); p.fill(0); gap.fill(0); }
      const code = (s) => 128 + Math.sign(s) * Math.sqrt(Math.min(1, Math.abs(s) * SHIFT / MOST)) * 127; for (let i = 0; i < N; i++) { px[i * 4] = Math.round(code(u[i])); px[i * 4 + 1] = Math.round(code(v[i])); px[i * 4 + 2] = Math.round(gap[i] * 255); } return true;      // (as its square root, so the small movements stay smooth)
    },
  };
}

const frag = ({ W, H, alive }, N) => `
  precision highp float; varying vec2 uv; uniform sampler2D M, F; uniform float T, k; uniform vec2 look;${alive ? ` uniform vec3 L[${N}]; uniform float C[${N}], B[${N}];` : ''}
  vec2 g2(vec2 i){ vec3 p = fract(vec3(i.xyx)*vec3(.1031,.1030,.0973)); p += dot(p, p.yzx+33.33); return fract((p.xx+p.yz)*p.zy)*2.-1.; }
  float n2(vec2 p){ vec2 i = floor(p), f = p-i, u = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i),f), dot(g2(i+vec2(1,0)),f-vec2(1,0)), u.x), mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)), dot(g2(i+vec2(1,1)),f-vec2(1,1)), u.x), u.y); }
  const mat2 R = mat2(.80,.60,-.60,.80);
  // round puffs, smaller ones on them, and a little fluff: -1 to 1, more or less
  float puffs(vec2 p){ vec2 q = p/62. + vec2(T*.035, -T*.02); float f = (1.-abs(n2(q))*3.4)*-.55; q = R*q*2.1+3.1; f += (abs(n2(q+T*.03))*3.2-.8)*.36; q = R*q*2.1+7.7; f += n2(q-T*.04)*.22; return f; }
  float edge(vec2 p){ vec2 w = vec2(n2(p/90.+vec2(T*.05,1.)), n2(p/90.+vec2(5.,T*.045))); p += w*9.; return (texture2D(M, p/vec2(${W}.,${H}.)).r*2.-1.)*${REACH}.; }
  // where the hand has been: a hollow in the cloud, heaped up a little along its sides, and frayed
  vec2 was; float hollow(vec2 p){ float g = texture2D(F, (p+was)/vec2(${W}.,${H}.)).b; if (g < .004) return 0.; g = clamp(g*(1.+n2(p/26.+vec2(T*.05,3.))*.55), 0., 1.); return g*g*30. - g*(1.-g)*16.; }
  float deep(vec2 p){ return edge(p) + puffs(p)*7. + 2. - hollow(p) - (1.-k)*(62. + 90.*n2(p/70.+vec2(T*.12,-2.))); }
  float high(vec2 p){ float t = clamp(deep(p)/46., 0., 1.); return sqrt(1.-(1.-t)*(1.-t))*36. + puffs(p)*7.*smoothstep(0.,.3,t); }
  void main(){
    vec2 p = vec2(uv.x, 1.-uv.y)*vec2(${W}.,${H}.), s = (texture2D(F, p/vec2(${W}.,${H}.)).rg*255.-128.)/127.; s *= abs(s)*${MOST}.; p -= s;      // (s: how far the pointer has pulled it)${alive ? `
    // every letter has its own drift and lean; between two of them the cloud stretches from one to the other
    vec2 m = L[0].xy + L[0].z*vec2(${H / 2}.-p.y, p.x-C[0]);
    for (int i = 1; i < ${N}; i++) m = mix(m, L[i].xy + L[i].z*vec2(${H / 2}.-p.y, p.x-C[i]), smoothstep(B[i]-26., B[i]+26., p.x));
    p -= m;` : ''} was = vec2(uv.x, 1.-uv.y)*vec2(${W}.,${H}.) - p;
    vec2 q = p/7.; float d = deep(p);
    d += 3.4*n2(q+T*.05) + 2.4*n2(R*q*2.2) + 1.5*n2(R*q*4.7) - min(9., length(s)*.12);                    // the fluff along the edge
    float a = smoothstep(-3., 9., d), mist = smoothstep(-24., 4., d)*.30*(.6+n2(p/24.+T*.08));
    if (a + mist < .004) { gl_FragColor = vec4(0.); return; }
    float e = 5., h = high(p); vec3 n = normalize(vec3(h-high(p+vec2(e,0.)), h-high(p+vec2(0.,e)), e*1.5));
    float sun = clamp(dot(n, normalize(vec3(.42+look.x*.15,-.72,.62)))*.62+.44, 0., 1.), low = clamp(edge(p+vec2(-9.,-26.))/40.+.55, 0., 1.);
    vec3 c = mix(vec3(.62,.71,.85), vec3(1.), smoothstep(.22,1.,sun)); c *= .91+.09*low; c += .035*n2(q*1.3)+.03*n2(R*q*3.1);
    float o = max(a, mist)*smoothstep(0., .12, k); gl_FragColor = vec4(mix(vec3(1.), c, a)*o, o);
  }`;

// (rustle(how hard, 0 to 1, and from which side, -1 to 1) is called for every frame in which the pointer's brushing over the letters)
export async function hey(canvas, text = HEY, rustle) {
  const MAP = map(text), { W, H, alive, calm = 1 } = text;      // (calm: how much the letters float)
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('no webgl');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, make(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 uv; void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }')); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, frag(text, MAP.mid.length))); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const { w, h, px, mid, cut } = MAP; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, px);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const at = (n) => gl.getUniformLocation(pr, n), uT = at('T'), uk = at('k'), ul = at('look'), uL = at('L'), sway = new Float32Array(mid.length * 3);
  if (alive) { gl.uniform1fv(at('C'), mid); gl.uniform1fv(at('B'), [0, ...cut]); }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, water = flow(W, H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, water.n, water.m, 0, gl.RGBA, gl.UNSIGNED_BYTE, water.px);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(at('M'), 0); gl.uniform1i(at('F'), 1);
  // where the mouse has been since the last frame; only while the words are being drawn
  let drawn = -1e3, from = null, to = null; if (!still) addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || performance.now() - drawn > 120) { from = to = null; return; } to = [e.clientX, e.clientY]; from ||= to; }, { passive: true });
  const stir = (k) => {
    const now = performance.now(), dt = Math.min(.25, Math.max(1 / 120, (now - drawn) / 1000)); drawn = now;
    if (to && (to[0] !== from[0] || to[1] !== from[1])) { const b = canvas.getBoundingClientRect(), z = W / b.width, [x0, y0, x1, y1] = [(from[0] - b.left) * z, (from[1] - b.top) * z, (to[0] - b.left) * z, (to[1] - b.top) * z]; water.stir(x0, y0, x1, y1, (x1 - x0) / dt, (y1 - y0) / dt); from = to;
      const i = Math.floor(x1 / HALF), j = Math.floor(y1 / HALF); if (rustle && k > .5 && i >= 0 && j >= 0 && i < w && j < h && px[j * w + i] > 105) rustle(Math.min(1, Math.hypot(x1 - x0, y1 - y0) / dt / 2200), to[0] / innerWidth * 2 - 1); }
    if (water.step(Math.min(dt, 1 / 30))) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, water.n, water.m, gl.RGBA, gl.UNSIGNED_BYTE, water.px);
  };
  return {
    // (it's drawn at the size it's seen, up to one and a half times)
    resize() { const wide = canvas.getBoundingClientRect().width * Math.min(devicePixelRatio, 1.5); canvas.width = Math.round(Math.min(1600, Math.max(320, wide))); canvas.height = Math.round(canvas.width * H / W); gl.viewport(0, 0, canvas.width, canvas.height); },
    draw(k, clock, ptr) {
      if (!still) stir(k);
      if (alive) { mid.forEach((_, i) => { const a = i * 2.4; sway[i * 3] = Math.sin(clock * .53 + a * 1.7) * 6 * calm; sway[i * 3 + 1] = (Math.sin(clock * (.8 + i % 3 * .13) + a) * 10 + Math.sin(clock * 1.7 + a * 2) * 2) * calm; sway[i * 3 + 2] = Math.sin(clock * (.62 + i % 2 * .17) + a * 1.3) * .035 * calm; }); gl.uniform3fv(uL, sway); }
      gl.uniform1f(uT, alive ? clock * 2.2 : clock); gl.uniform1f(uk, k); gl.uniform2f(ul, ptr.x, ptr.y); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}
