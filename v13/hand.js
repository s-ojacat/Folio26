// V13 · on the ground the pointer's a hand, to pet Pabo with: a plump, soft one, warm in the sun, in 3D, with painted nails and silver rings, seen from the back, as your own is. It goes about as a peace sign, opens when he's near, lies over the top of his head and pats it, tap tap tap, and points one fat finger at anything that can be clicked.
// It's drawn from its joints (POSES) by one small shader: round fingers and a palm that melt into each other. It's in the pointer's place (the real one is hidden, see cursor.css), put there the moment the mouse moves
const SIZE = 88, VIEW = 2.34, MID = .27, TAP = .30, REST = .55;      // how big its picture is, in px; how much of the hand's own space that is, and how high its middle
// where each finger starts on the palm, and how thick it is there and at its tip (they're fatter at the tip): little, ring, middle, index, thumb
const ROOT = [[-.38, .06, 0, .135, .150], [-.17, .18, 0, .145, .168], [.06, .22, 0, .145, .172], [.28, .17, 0, .145, .178], [.33, -.26, .06, .165, .200]];
// each finger's knuckle and tip, and where the pointer is on the hand. (These are from the palm's side; it's turned round just below)
const POSES = {
  peace: { at: [0, .45], f: [[-.46, .24, .22, -.32, .02, .42], [-.24, .44, .24, -.12, .20, .44], [-.08, .58, .02, -.22, .92, .02], [.32, .56, .02, .42, .96, .02], [.52, .10, .16, .30, .16, .42]] },
  open: { at: [.02, .36], f: [[-.54, .34, .02, -.70, .58, .06], [-.25, .54, .02, -.34, .88, .05], [.06, .60, .02, .06, .98, .05], [.36, .53, .02, .47, .88, .05], [.60, -.02, .10, .82, .22, .14]] },
  pet: { at: [.06, .22], f: [[-.53, .34, .06, -.66, .58, .24], [-.24, .54, .06, -.31, .86, .28], [.07, .60, .06, .09, .96, .28], [.37, .53, .06, .50, .86, .26], [.56, .02, .16, .68, .30, .28]] },
  // (the other three curl away into the palm, so from behind it's three round knuckles in a row; the thumb lies folded under the finger, and sticks out a little at the side)
  point: { at: [.33, 1.13], f: [[-.45, .22, .10, -.36, -.02, .38], [-.21, .36, .12, -.15, .08, .42], [.04, .40, .12, .05, .12, .42], [.30, .58, .00, .33, 1.00, .00], [.60, -.06, .20, .34, .20, .40]] },
};
export const LOOKS = POSES; for (const j of ROOT) { j[0] *= -1; j[2] *= -1; } for (const p of Object.values(POSES)) { p.at[0] *= -1; for (const j of p.f) for (const i of [0, 2, 3, 5]) j[i] *= -1; }
// its nails (how they're painted is in the shader, in this order) and its rings: [finger, along its first bone (0) or second (1), how far, half its width, how thick, two thin ones?]
const RINGS = [[3, 0, .62, .060, .030, 0], [4, 1, .28, .070, .038, 0], [1, 0, .74, .016, .013, 1]];
const FRAG = `precision highp float; varying vec2 v; uniform vec3 A[5], M[5], T[5], D[5], B[5], O[3], X[3]; uniform vec2 R[5]; uniform vec4 S[3]; uniform mat3 turn; uniform vec3 sun; uniform float fine, metal;
  float smin(float a, float b, float k){ float h = max(k-abs(a-b), 0.)/k; return min(a,b)-h*h*k*.25; }
  float bone(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d), 0., 1.); return length(q-d*h)-mix(r,s,smoothstep(0.,1.,h)); }
  float palm(vec3 p){ vec3 q = p-vec3(-.03,-.13,0.); q.x *= 1.-.24*clamp(q.y*1.6, -1., 1.); q.z *= 1.25; vec3 b = abs(q)-vec3(.13,.10,0.); return (length(max(b, 0.))-.37)*.78; }      // (there's no wrist: it's round at the heel)
  float skin(vec3 p){ float w = palm(p), body = w, f = 9.;
    for (int i = 0; i < 5; i++) { float m = mix(R[i].x, R[i].y, .40), a = bone(p, A[i], M[i], R[i].x, m), b = bone(p, M[i], T[i], m, R[i].y); body = smin(body, a, .13); f = smin(f, smin(a, b, .07), .020); }
    return smin(body, f, .030); }
  // a nail lies on the back of a fingertip: a thin, rounded plate that follows it. (x, y: where on the nail, -1 to 1)
  vec2 on(vec3 p, int k, out float up){ vec3 q; vec3 d, b; float r; if (k == 0) { q = p-T[0]; d = D[0]; b = B[0]; r = R[0].y; } else if (k == 1) { q = p-T[1]; d = D[1]; b = B[1]; r = R[1].y; } else if (k == 2) { q = p-T[2]; d = D[2]; b = B[2]; r = R[2].y; } else if (k == 3) { q = p-T[3]; d = D[3]; b = B[3]; r = R[3].y; } else { q = p-T[4]; d = D[4]; b = B[4]; r = R[4].y; }
    up = dot(q, b); return vec2(dot(q, cross(d, b))/(r*.68), (dot(q, d)-r*.20)/(r*.74)); }
  float nail(vec3 p){ float g = 9.; if (metal > .5) return g; for (int i = 0; i < 5; i++) { vec3 q = p-T[i]; float r = R[i].y, l = length(q); if (l > r+.1) { g = min(g, l-r-.04); continue; } float up; vec2 e = on(p, i, up); vec2 c = max(abs(e)-.42, 0.); float flat_ = (length(c)-.58)*r*.6;
      float dome = length(q-D[i]*min(0., dot(q, D[i])))-r-.016; g = min(g, max(max(dome, flat_), -up)); } return g; }
  float ring(vec3 p){ float g = 9.; if (metal > .5) return g; for (int i = 0; i < 3; i++) { vec3 q = p-O[i]; float h = dot(q, X[i]), l = length(q-X[i]*h)-S[i].x; if (S[i].w > .5) h = abs(h)-.026; vec2 e = vec2(h/S[i].y, l/S[i].z); g = min(g, (length(e)-1.)*S[i].z*.8); } return g; }
  float map(vec3 p){ return min(skin(p), min(nail(p), ring(p))); }
  float star(vec2 p, float r){ float a = atan(p.x, p.y), k = 6.2832/5.; a = abs(mod(a+k*.5, k)-k*.5); vec2 q = length(p)*vec2(sin(a), cos(a)); vec2 t = vec2(0., r), o = r*.50*vec2(sin(k*.5), cos(k*.5)), e = o-t; return dot(q-t, normalize(vec2(-e.y, e.x))); }
  float ink(float d){ return 1.-smoothstep(-fine, fine, d); }
  // what's around it, as the silver sees it: sky over grass, and a bright window
  vec3 around(vec3 r){ float y = r.y; vec3 c = mix(vec3(.20,.27,.14), vec3(1.,.98,.93), smoothstep(-.25, .12, y+.18*sin(r.x*5.))); c = mix(c, vec3(.42,.52,.68), smoothstep(.25, .55, y)*.8); return mix(c, vec3(1.), smoothstep(.62, .80, y)); }
  void main(){
    vec3 o = turn*vec3(v, 2.), d = turn*vec3(0.,0.,-1.); float t = .7, h = 1.; for (int i = 0; i < 64; i++) { h = map(o+d*t); if (h < .002 || t > 3.4) break; t += h*.90; } if (h > .012) { gl_FragColor = vec4(0.); return; }
    vec3 p = o+d*t; vec2 e = vec2(.005,-.005); vec3 n = normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
    float near = 0.; for (int i = 1; i <= 4; i++) { float s = float(i)*.055; near += (s-skin(p+n*s))/s*.25; } near = clamp(1.-near*1.05, 0., 1.);      // how open it is around here: the folds go a deeper pink
    vec3 N = n*turn, L = normalize(sun), V = vec3(0.,0.,1.), r = reflect(-V, N); float lit = dot(N,L)*.5+.5, rim = pow(1.-clamp(N.z, 0., 1.), 2.6), sk = skin(p), na = nail(p), ri = ring(p);
    float shine = pow(clamp(dot(N, normalize(L+V)), 0., 1.), 60.), sheen = smoothstep(.80, .93, dot(r, normalize(vec3(L.x*1.1, L.y, .55))));
    if (ri < sk && ri < na) { vec3 c = around(r)*(.55+.45*near); gl_FragColor = vec4(min(c*vec3(1.,.965,.89)+shine, 1.), 1.); return; }
    if (na < sk) {
      int k = 0; float best = 9.; for (int i = 0; i < 5; i++) { float l = length(p-T[i])-R[i].y; if (l < best) { best = l; k = i; } } float up; vec2 q = on(p, k, up); vec3 c;
      // little: silver. ring: white, with a blue star. middle: black, with silver waves. index: black, with a smiling sky-blue star. thumb: baby blue, with a white star
      if (k == 0) c = around(r);
      else if (k == 1) { c = vec3(.97,.97,1.); c = mix(c, vec3(.10,.28,.86), ink(star(q, .78))); c = mix(c, vec3(.75,.90,1.), ink(length(q)-.16)); }
      else if (k == 2) { c = vec3(.07,.07,.09); float w = abs(q.y*.9-.34*sin(q.x*4.6)); w = min(w, abs(w-.52)); c = mix(c, vec3(.90,.92,.96), ink(w-.11)); }
      else if (k == 3) { c = vec3(.06,.06,.08); c = mix(c, vec3(.42,.80,.96), ink(star(q-vec2(0.,-.04), .92))); c = mix(c, vec3(.05,.10,.18), ink(min(length(q-vec2(-.15,.10)), length(q-vec2(.15,.10)))-.065)); c = mix(c, vec3(.93,.24,.38), ink(max(abs(length(q-vec2(0.,-.02))-.20)-.05, q.y+.06))); }
      else { c = vec3(.60,.80,.98); c = mix(c, vec3(1.), ink(star(q, .74))); }
      c = c*vec3(1.,.97,.90)*(.70+.36*lit) + shine*.7 + sheen*.14; gl_FragColor = vec4(min(c, 1.), 1.); return;
    }
    if (metal > .5) {      // the chrome one: a soft light up on the left, a dark line round its edge, and the grass from below
      float k = r.y*.80-r.x*.60; vec3 c = mix(vec3(.34,.37,.33), vec3(.80,.81,.82), smoothstep(-.60, .05, k)); c = mix(c, vec3(1.), smoothstep(.10, .55, k)*.85); c = mix(c, vec3(.60,.64,.70), smoothstep(.72, .95, k)*.7);
      c = mix(c, vec3(.05,.05,.06), smoothstep(.62, .42, N.z)*smoothstep(.10, .34, N.z)*.85); c *= .30+.70*near; gl_FragColor = vec4(min(c+shine*.6, 1.), 1.); return;
    }
    // skin: peach, blushing at the fingertips, the knuckles and the heel, with a soft, satin light on it
    float blush = 0.; for (int i = 0; i < 5; i++) { blush = max(blush, 1.-smoothstep(R[i].y*.7, R[i].y*2.5, length(p-T[i]-D[i]*.06))); blush = max(blush, .62*(1.-smoothstep(.06, .26, length(p-M[i])))); } blush = max(blush, .5*(1.-smoothstep(.10, .42, length(p-vec3(-.28,-.42,.1)))));
    vec3 c = mix(vec3(.985,.800,.640), vec3(.950,.590,.490), clamp(blush, 0., 1.)*.85); c *= mix(vec3(.70,.55,.50), vec3(1.05,1.0,.92), smoothstep(.08, .90, lit)); c = mix(c*vec3(.84,.58,.48), c, .22+.78*near);
    c = mix(c, vec3(1.,.86,.66), rim*.60*lit); c = mix(c, c*vec3(.86,.98,.62), smoothstep(.05, -.85, N.y)*.38); c += vec3(1.,.92,.78)*(pow(clamp(dot(N, normalize(L+V)), 0., 1.), 26.)*.055 + shine*.06)*near;
    gl_FragColor = vec4(min(c, 1.), 1.); }`;

// (the other cursor: a chrome arrow, which only turns into this hand, in chrome too, when it gets to him. See cursor.css)
const metal = () => document.documentElement.dataset.cursor === 'metal';

export function painter(canvas, big = 0) {      // (big: only to look at it closely)
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
  const p = gl.createProgram(); for (const [kind, src] of [[gl.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; void main(){ v = a*${(VIEW / 2).toFixed(3)}+vec2(0.,${MID}); gl_Position = vec4(a, 0., 1.); }`], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n), M = at('M'), T = at('T'), turn = at('turn'), sun = at('sun'); gl.uniform3fv(at('A'), ROOT.flatMap((r) => r.slice(0, 3))); gl.uniform2fv(at('R'), ROOT.flatMap((r) => r.slice(3)));
  return (joints, yaw, pitch, lean) => {
    // drawn at half as big again as the size it's shown at, so its edge is smooth
    const px = big || Math.round(SIZE * Math.min(3, 1.5 * devicePixelRatio)); if (canvas.width !== px) { canvas.width = canvas.height = px; } gl.viewport(0, 0, px, px);
    const m = new Float32Array(15), t = new Float32Array(15); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { m[i * 3 + k] = joints[i * 6 + k]; t[i * 3 + k] = joints[i * 6 + 3 + k]; }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); gl.uniformMatrix3fv(turn, false, [a, 0, -b, b * d, c, a * d, b * c, -d, a * c]); gl.uniform3f(sun, -.68 * Math.cos(lean) - .56 * Math.sin(lean), -.68 * Math.sin(lean) + .56 * Math.cos(lean), .48);      // (the light's the one on the hills and on Pabo, a low, golden sun on the left, and stays there, however it's turned)
    gl.uniform3fv(M, m); gl.uniform3fv(T, t);
    // which way each fingertip goes, and where its back is (the side the nail's on): the outside of the bend, or ours if it's straight. And the rings, each on its bone
    const sub = (p, q) => p.map((v, k) => v - q[k]), dot = (p, q) => p.reduce((n, v, k) => n + v * q[k], 0), unit = (p) => { const l = Math.hypot(...p) || 1; return p.map((v) => v / l); }, three = (f, i) => [...f.slice(i * 3, i * 3 + 3)];
    const way = [], back = []; for (let i = 0; i < 5; i++) { const first = unit(sub(three(m, i), ROOT[i].slice(0, 3))), end = unit(sub(three(t, i), three(m, i))), b = i === 4 ? [first[0] * .8 - .35, first[1] * .8, first[2] * .8 + .75] : [first[0], first[1], first[2] + .7]; way.push(...end); back.push(...unit(sub(b, end.map((v) => v * dot(b, end))))); }
    gl.uniform3fv(at('D'), way); gl.uniform3fv(at('B'), back); gl.uniform1f(at('metal'), metal() ? 1 : 0); gl.uniform1f(at('fine'), 2.2 * VIEW / px / .12);
    const mid = [], axis = [], form = []; for (const [i, second, k, wide, thick, two] of RINGS) { const p = second ? three(m, i) : ROOT[i].slice(0, 3), q = second ? three(t, i) : three(m, i), r = ROOT[i][3], R = ROOT[i][4], knee = r + (R - r) * .4, e = k * k * (3 - 2 * k); mid.push(...p.map((v, n) => v + (q[n] - v) * k)); axis.push(...unit(sub(q, p))); form.push((second ? knee + (R - knee) * e : r + (knee - r) * e) + thick * .25, wide, thick, two); }
    gl.uniform3fv(at('O'), mid); gl.uniform3fv(at('X'), axis); gl.uniform4fv(at('S'), form); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function hand(still) {
  const root = document.documentElement, el = document.createElement('div'), canvas = document.createElement('canvas'); el.className = 'hand'; el.setAttribute('aria-hidden', 'true'); canvas.style.width = canvas.style.height = `${SIZE}px`; el.append(canvas); document.body.append(el);
  let paint = null, broken = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paint = null; broken = true; show(false); }); canvas.addEventListener('webglcontextrestored', () => { broken = false; });      // (in between it's the ordinary pointer)
  // the joints, and the place the pointer's at, each on a spring to where the pose has it
  const flat = (p) => [...p.f.flat(), ...p.at], now = flat(POSES.peace), speed = now.map(() => 0);
  let on = false, x = -99, y = 0, was = [0, 0], go = [0, 0], seen = false, over = false, down = false, hit = 0, tilt = -8, side = 0, head = [0, 0], beat = 0, press = 0;
  const put = () => { el.style.transform = `translate(${x}px, ${y}px)`; }, show = (yes) => { if (yes !== on) { on = yes; root.classList.toggle('has-hand', on); } };
  addEventListener('pointermove', (e) => { seen = e.pointerType === 'mouse'; if (!seen) return show(false); x = e.clientX; y = e.clientY; const t = e.target.closest?.('a[href], button, [role="button"]'); over = !!t && !t.classList.contains('pabo'); put(); }, { passive: true });
  root.addEventListener('pointerleave', () => { seen = false; show(false); });
  addEventListener('pointerdown', () => { down = true; }); ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, () => { down = false; }));
  return {
    // how hard it's on his head just now, 0 to 1
    get press() { return press; },
    // he's got it: it jumps a little
    caught() { if (!still) hit = 1; },
    // every frame: is it out, is it on him, and where is he ({ x, y }, and the top of his head, { tx, ty }; or nothing)? It leans and turns the way it's going
    frame(dt, out, petting, him) {
      if (out && seen && !paint && !broken) try { paint = painter(canvas); } catch (e) { broken = true; console.warn('V13: no hand', e); }
      show(out && seen && !broken && (!metal() || (!over && !!him && (petting || Math.hypot(him.x - x, him.y - y) < 120)))); if (!on) { was = [x, y]; press = beat = side = 0; return; } dt = Math.min(dt, .04);
      const near = him && Math.hypot(him.x - x, him.y - y) < 250, to = flat(POSES[over ? 'point' : petting ? 'pet' : near ? 'open' : 'peace']);
      for (let i = 0; i < now.length; i++) { if (still) { now[i] = to[i]; continue; } for (let s = 0; s < 2; s++) { speed[i] += ((to[i] - now[i]) * 260 - speed[i] * 24) * dt / 2; now[i] += speed[i] * dt / 2; } }
      const soft = Math.min(1, dt * 9); [x, y].forEach((p, i) => { const v = (p - was[i]) / Math.max(dt, .004); go[i] += (Math.max(-1, Math.min(1, v / 800)) - go[i]) * soft; }); was = [x, y]; hit = Math.max(0, hit - dt * 2.6);
      // on him it lies over the top of his head, from the side: turned to its edge, its fingers down over his brow. It stays on his head, and strokes it as the pointer goes to and fro
      const pets = petting && !over && him, ease = still ? 1 : Math.min(1, dt * 11); side += ((pets ? 1 : 0) - side) * ease; tilt += ((over ? -24 : pets ? -74 : 8) - tilt) * ease; if (him) head = [him.tx, him.ty];
      const sway = over || still ? 0 : 1, kick = Math.sin(hit * Math.PI * 2) * hit, free = 1 - side * .75, rub = Math.max(-1, Math.min(1, (x - head[0]) / 50));
      // tap, tap, tap, and a moment's rest on him: up slowly, down quickly, from the heel of the hand
      beat = pets && side > .7 && !still ? beat + dt : 0; const at = beat % (TAP * 3 + REST), n = at / TAP, up = beat && n < 3 ? Math.sin(Math.PI * (n % 1) ** .8) ** 1.2 : 0, since = n < 3 ? (n >= 1 ? n % 1 : 9) * TAP : at - TAP * 3; press = pets ? Math.exp(-since * 11) * side : 0;
      const [hx, hy] = now.slice(-2), k = SIZE / VIEW, lean = tilt + (go[0] * 12 * free + rub * 7 * side) * sway + up * 17 * side + kick * 12, size = (1 - side * .27) * (down ? (over ? .86 : .92) : 1) * (1 - kick * .08);
      paint(now, .22 - side * .78 + go[0] * .55 * sway * free, .06 - go[1] * .30 * sway * free + kick * .5, lean * Math.PI / 180);
      const mx = (head[0] + rub * 9 - x) * side, my = (head[1] - 7 + Math.abs(rub) * 3 - up * 13 + press * 2 - y) * side;
      const ox = SIZE / 2 + hx * k, oy = SIZE / 2 - (hy - MID) * k; canvas.style.transformOrigin = `${ox}px ${oy}px`; canvas.style.transform = `translate(${(mx - ox).toFixed(2)}px, ${(my - oy + kick * 7).toFixed(2)}px) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(3)})`;
    },
  };
}
