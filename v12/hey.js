// V12 · words made of cloud: "HEY THERE" behind whoever is on the egg, and "LET'S TALK" on the ground. The letters are drawn once and turned into a map of how far every point is from
// an edge; the shader heaps soft puffs on that, lights them from the same sun as the sky (clouds.js), and frays the edges.
// HEY THERE is alive: each letter floats on its own, the cloud in it keeps turning over, and haze drifts off its edges.
// draw(k): 0 there's nothing, then wisps gather into the letters, 1 it's all there.
const HALF = 2, REACH = 72;
// the letters are single fat strokes, with room inside them, so they stay readable once they're puffed up: [path, width], 100 tall
const PATHS = { H: ['M0 0V100M62 0V100M0 50H62', 62], E: ['M54 0H0V100H54M0 50H46', 54], Y: ['M0 0L33 48L66 0M33 48V100', 66], T: ['M0 0H68M34 0V100', 68], R: ['M0 100V0H30A27 27 0 0 1 30 54H0M28 54L58 100', 58],
  L: ['M0 0V100H50', 50], S: ['M55 15C47 -3 5 -7 4 25C3 55 56 45 56 75C56 107 8 105 0 84', 56], A: ['M0 100L35 0L70 100M15 68H55', 70], K: ['M0 0V100M58 0L4 56M24 38L60 100', 60], '’': ['M3 0L-2 20', 0] };
const TALL = 2.3, FAT = 72, GAP = 77, SPACE = 62;
// how far each one leans (degrees), how much it's lowered, and how much closer the next one comes. Then how wide the letters are drawn, and the canvas
const HEY = { W: 1760, H: 600, alive: true, wide: 1.74, letters: [['H', -8, -6], ['E', 5, 10], ['Y', -4, -8], [' '], ['T', 6, 4], ['H', -4, -10], ['E', 6, 8], ['R', -5, -6], ['E', 7, 10]] };
export const TALK = { W: 1600, H: 460, wide: 1.6, letters: [['L', -6, -4, 26], ['E', 4, 8], ['T', -4, -8, 34], ['’', 4, -4, 14], ['S', 5, 6], [' '], ['T', -5, 6, 40], ['A', 3, -6], ['L', -4, 8, 18], ['K', 6, -4]] };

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

const frag = ({ W, H, alive }, N) => `
  precision highp float; varying vec2 uv; uniform sampler2D M; uniform float T, k; uniform vec2 look;${alive ? ` uniform vec3 L[${N}]; uniform float C[${N}], B[${N}];` : ''}
  vec2 g2(vec2 i){ vec3 p = fract(vec3(i.xyx)*vec3(.1031,.1030,.0973)); p += dot(p, p.yzx+33.33); return fract((p.xx+p.yz)*p.zy)*2.-1.; }
  float n2(vec2 p){ vec2 i = floor(p), f = p-i, u = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i),f), dot(g2(i+vec2(1,0)),f-vec2(1,0)), u.x), mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)), dot(g2(i+vec2(1,1)),f-vec2(1,1)), u.x), u.y); }
  const mat2 R = mat2(.80,.60,-.60,.80);
  // round puffs, smaller ones on them, and a little fluff: -1 to 1, more or less
  float puffs(vec2 p){ vec2 q = p/62. + vec2(T*.035, -T*.02); float f = (1.-abs(n2(q))*3.4)*-.55; q = R*q*2.1+3.1; f += (abs(n2(q+T*.03))*3.2-.8)*.36; q = R*q*2.1+7.7; f += n2(q-T*.04)*.22; return f; }
  float edge(vec2 p){ vec2 w = vec2(n2(p/90.+vec2(T*.05,1.)), n2(p/90.+vec2(5.,T*.045))); p += w*9.; return (texture2D(M, p/vec2(${W}.,${H}.)).r*2.-1.)*${REACH}.; }
  float deep(vec2 p){ return edge(p) + puffs(p)*7. + 2. - (1.-k)*(62. + 90.*n2(p/70.+vec2(T*.12,-2.))); }
  float high(vec2 p){ float t = clamp(deep(p)/46., 0., 1.); return sqrt(1.-(1.-t)*(1.-t))*36. + puffs(p)*7.*smoothstep(0.,.3,t); }
  void main(){
    vec2 p = vec2(uv.x, 1.-uv.y)*vec2(${W}.,${H}.);${alive ? `
    // every letter has its own drift and lean; between two of them the cloud stretches from one to the other
    vec2 o0 = p, m = L[0].xy + L[0].z*vec2(${H / 2}.-p.y, p.x-C[0]);
    for (int i = 1; i < ${N}; i++) m = mix(m, L[i].xy + L[i].z*vec2(${H / 2}.-p.y, p.x-C[i]), smoothstep(B[i]-26., B[i]+26., p.x));
    p -= m;` : ''}
    vec2 q = p/7.; float d = deep(p);
    d += 3.4*n2(q+T*.05) + 2.4*n2(R*q*2.2) + 1.5*n2(R*q*4.7);                    // the fluff along the edge
    ${alive ? `d += 7.*n2(o0/31.+vec2(-T*.11,T*.05)); float a = smoothstep(-9., 21., d), far = smoothstep(-60., 12., d), mist = far*far*.74*clamp(.56+1.7*n2(o0/58.+vec2(-T*.13,T*.03))+.9*n2(R*o0/23.+vec2(-T*.17,0.)), 0., 1.);
    vec2 rim = min(o0, vec2(${W}.,${H}.)-o0); mist *= smoothstep(0., 40., min(rim.x, rim.y));` : `float a = smoothstep(-3., 9., d), mist = smoothstep(-24., 4., d)*.30*(.6+n2(p/24.+T*.08));`}
    if (a + mist < .004) { gl_FragColor = vec4(0.); return; }
    float e = 5., h = high(p); vec3 n = normalize(vec3(h-high(p+vec2(e,0.)), h-high(p+vec2(0.,e)), e*1.5));
    float sun = clamp(dot(n, normalize(vec3(.42+look.x*.15,-.72,.62)))*.62+.44, 0., 1.), low = clamp(edge(p+vec2(-9.,-26.))/40.+.55, 0., 1.);
    vec3 c = mix(vec3(.62,.71,.85), vec3(1.), smoothstep(.22,1.,sun)); c *= .91+.09*low; c += .035*n2(q*1.3)+.03*n2(R*q*3.1);
    float o = max(a, mist)*smoothstep(0., .12, k); gl_FragColor = vec4(mix(vec3(1.), c, a)*o, o);
  }`;

export async function hey(canvas, text = HEY) {
  const MAP = map(text), { W, H, alive } = text;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('no webgl');
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, make(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 uv; void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }')); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, frag(text, MAP.mid.length))); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const { w, h, px, mid, cut } = MAP; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, px);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const at = (n) => gl.getUniformLocation(pr, n), uT = at('T'), uk = at('k'), ul = at('look'), uL = at('L'), sway = new Float32Array(mid.length * 3);
  if (alive) { gl.uniform1fv(at('C'), mid); gl.uniform1fv(at('B'), [0, ...cut]); }
  return {
    // (it's drawn at the size it's seen, up to one and a half times)
    resize() { const wide = canvas.getBoundingClientRect().width * Math.min(devicePixelRatio, 1.5); canvas.width = Math.round(Math.min(1600, Math.max(320, wide))); canvas.height = Math.round(canvas.width * H / W); gl.viewport(0, 0, canvas.width, canvas.height); },
    draw(k, clock, ptr) {
      if (alive) { mid.forEach((_, i) => { const a = i * 2.4; sway[i * 3] = Math.sin(clock * .53 + a * 1.7) * 6; sway[i * 3 + 1] = Math.sin(clock * (.8 + i % 3 * .13) + a) * 10 + Math.sin(clock * 1.7 + a * 2) * 2; sway[i * 3 + 2] = Math.sin(clock * (.62 + i % 2 * .17) + a * 1.3) * .035; }); gl.uniform3fv(uL, sway); }
      gl.uniform1f(uT, alive ? clock * 2.2 : clock); gl.uniform1f(uk, k); gl.uniform2f(ul, ptr.x, ptr.y); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}
