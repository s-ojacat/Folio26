// V12 · on the ground the pointer's a hand, to pet Pabo with: a soft blue one, in 3D, seen from the back, as your own is. It goes about as a peace sign, opens when he's near, lies over the top of his head and pats it, tap tap tap, and holds one finger out over anything that can be clicked.
// It's drawn from its joints (POSES) by one small shader: round fingers and a palm that melt into each other. It's in the pointer's place (the real one is hidden, see cursor.css), put there the moment the mouse moves
const SIZE = 78, VIEW = 2.24, MID = .28, TAP = .30, REST = .55;      // how big its picture is, in px; how much of the hand's own space that is, and how high its middle
// where each finger starts on the palm, and how thick it is there and at its tip: little, ring, middle, index, thumb
const ROOT = [[-.37, .08, 0, .15, .135], [-.17, .20, 0, .165, .15], [.05, .24, 0, .165, .15], [.27, .20, 0, .165, .15], [.33, -.26, .06, .19, .16]];
// each finger's knuckle and tip, and where the pointer is on the hand. (These are from the palm's side; it's turned round just below)
const POSES = {
  peace: { at: [0, .45], f: [[-.46, .24, .24, -.30, .02, .45], [-.25, .46, .24, -.11, .22, .45], [-.09, .60, .02, -.24, .95, .02], [.28, .60, .02, .33, 1.01, .02], [.50, .16, .18, .22, .22, .42]] },
  open: { at: [.02, .36], f: [[-.50, .38, .02, -.62, .64, .06], [-.22, .56, .02, -.28, .90, .05], [.05, .62, .02, .05, 1.00, .05], [.31, .56, .02, .38, .91, .05], [.60, .00, .10, .80, .26, .14]] },
  pet: { at: [.06, .22], f: [[-.50, .36, .06, -.60, .62, .26], [-.21, .56, .06, -.26, .88, .30], [.07, .62, .06, .09, .98, .30], [.34, .56, .06, .44, .88, .28], [.56, .04, .16, .66, .32, .28]] },
  point: { at: [.28, 1.08], f: [[-.44, .24, .24, -.34, .00, .42], [-.22, .42, .27, -.16, .12, .46], [.04, .46, .28, .05, .15, .48], [.27, .60, .02, .28, 1.02, .02], [.52, .06, .22, .20, .00, .50]] },
};
for (const j of ROOT) { j[0] *= -1; j[2] *= -1; } for (const p of Object.values(POSES)) { p.at[0] *= -1; for (const j of p.f) for (const i of [0, 2, 3, 5]) j[i] *= -1; }
const FRAG = `precision highp float; varying vec2 v; uniform vec3 A[5], M[5], T[5]; uniform vec2 R[5]; uniform mat3 turn; uniform vec3 sun;
  float smin(float a, float b, float k){ float h = max(k-abs(a-b), 0.)/k; return min(a,b)-h*h*k*.25; }
  float bone(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d), 0., 1.); return length(q-d*h)-mix(r,s,h); }
  float palm(vec3 p){ vec3 q = p-vec3(-.03,-.13,0.); q.x *= 1.-.24*clamp(q.y*1.6, -1., 1.); q.z *= 1.3; vec3 b = abs(q)-vec3(.13,.10,0.); return (length(max(b, 0.))-.36)*.78; }      // (there's no wrist: it's round at the heel)
  float map(vec3 p){ float w = palm(p), body = w, f = 9.;
    for (int i = 0; i < 5; i++) { float m = mix(R[i].x, R[i].y, .45), a = bone(p, A[i], M[i], R[i].x, m), b = bone(p, M[i], T[i], m, R[i].y); body = smin(body, a, .15); f = smin(f, smin(a, b, .07), .025); }
    return smin(body, f, .035); }
  void main(){
    vec3 o = turn*vec3(v, 2.), d = turn*vec3(0.,0.,-1.); float t = .8, h = 1.; for (int i = 0; i < 56; i++) { h = map(o+d*t); if (h < .002 || t > 3.4) break; t += h*.92; } if (h > .012) { gl_FragColor = vec4(0.); return; }
    vec3 p = o+d*t; vec2 e = vec2(.006,-.006); vec3 n = normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
    float near = 0.; for (int i = 1; i <= 4; i++) { float s = float(i)*.055; near += (s-map(p+n*s))/s*.25; } near = clamp(1.-near*1.15, 0., 1.);      // how open it is around here: the folds go deep blue
    vec3 N = n*turn, L = normalize(sun); float lit = dot(N,L)*.5+.5, rim = pow(1.-clamp(N.z, 0., 1.), 2.4), up = smoothstep(-.75, .95, p.y), front = smoothstep(.05, .55, p.z);
    vec3 c = mix(vec3(.140,.330,.820), vec3(.420,.650,.960), clamp(up*.80+lit*.45-.10, 0., 1.)); c = mix(c, vec3(.700,.860,1.), clamp(up*lit*.85+front*lit*.60, 0., 1.)*.92);
    c = mix(vec3(.120,.290,.790), c, .30+.70*near); c += vec3(.55,.55,.45)*rim*(.45+.55*lit); c += vec3(.16)*pow(clamp(dot(N, normalize(L+vec3(0.,0.,1.))), 0., 1.), 22.);
    gl_FragColor = vec4(min(c, 1.), 1.); }`;

function painter(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
  const p = gl.createProgram(); for (const [kind, src] of [[gl.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; void main(){ v = a*${(VIEW / 2).toFixed(3)}+vec2(0.,${MID}); gl_Position = vec4(a, 0., 1.); }`], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n), M = at('M'), T = at('T'), turn = at('turn'), sun = at('sun'); gl.uniform3fv(at('A'), ROOT.flatMap((r) => r.slice(0, 3))); gl.uniform2fv(at('R'), ROOT.flatMap((r) => r.slice(3)));
  return (joints, yaw, pitch, lean) => {
    // drawn at half as big again as the size it's shown at, so its edge is smooth
    const px = Math.round(SIZE * Math.min(3, 1.5 * devicePixelRatio)); if (canvas.width !== px) { canvas.width = canvas.height = px; } gl.viewport(0, 0, px, px);
    const m = new Float32Array(15), t = new Float32Array(15); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { m[i * 3 + k] = joints[i * 6 + k]; t[i * 3 + k] = joints[i * 6 + 3 + k]; }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); gl.uniformMatrix3fv(turn, false, [a, 0, -b, b * d, c, a * d, b * c, -d, a * c]); gl.uniform3f(sun, -.35 * Math.cos(lean) - .8 * Math.sin(lean), -.35 * Math.sin(lean) + .8 * Math.cos(lean), .55);      // (the light stays above, however it's turned)
    gl.uniform3fv(M, m); gl.uniform3fv(T, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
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
      if (out && seen && !paint && !broken) try { paint = painter(canvas); } catch (e) { broken = true; console.warn('V12: no hand', e); }
      show(out && seen && !broken); if (!on) { was = [x, y]; press = beat = 0; return; } dt = Math.min(dt, .04);
      const near = him && Math.hypot(him.x - x, him.y - y) < 250, to = flat(POSES[over ? 'point' : petting ? 'pet' : near ? 'open' : 'peace']);
      for (let i = 0; i < now.length; i++) { if (still) { now[i] = to[i]; continue; } for (let s = 0; s < 2; s++) { speed[i] += ((to[i] - now[i]) * 260 - speed[i] * 24) * dt / 2; now[i] += speed[i] * dt / 2; } }
      const soft = Math.min(1, dt * 9); [x, y].forEach((p, i) => { const v = (p - was[i]) / Math.max(dt, .004); go[i] += (Math.max(-1, Math.min(1, v / 800)) - go[i]) * soft; }); was = [x, y]; hit = Math.max(0, hit - dt * 2.6);
      // on him it lies over the top of his head, from the side: turned to its edge, its fingers down over his brow. It stays on his head, and strokes it as the pointer goes to and fro
      const pets = petting && !over && him, ease = still ? 1 : Math.min(1, dt * 11); side += ((pets ? 1 : 0) - side) * ease; tilt += ((over ? 8 : pets ? -74 : 8) - tilt) * ease; if (him) head = [him.tx, him.ty];
      const sway = over || still ? 0 : 1, kick = Math.sin(hit * Math.PI * 2) * hit, free = 1 - side * .75, rub = Math.max(-1, Math.min(1, (x - head[0]) / 50));
      // tap, tap, tap, and a moment's rest on him: up slowly, down quickly, from the heel of the hand
      beat = pets && side > .7 && !still ? beat + dt : 0; const at = beat % (TAP * 3 + REST), n = at / TAP, up = beat && n < 3 ? Math.sin(Math.PI * (n % 1) ** .8) ** 1.2 : 0, since = n < 3 ? (n >= 1 ? n % 1 : 9) * TAP : at - TAP * 3; press = pets ? Math.exp(-since * 11) * side : 0;
      const [hx, hy] = now.slice(-2), k = SIZE / VIEW, lean = tilt + (go[0] * 12 * free + rub * 7 * side) * sway + up * 17 * side + kick * 12, size = (1 - side * .14) * (down ? .92 : 1) * (1 - kick * .08);
      paint(now, .22 - side * .78 + go[0] * .55 * sway * free, .06 - go[1] * .30 * sway * free + kick * .5, lean * Math.PI / 180);
      const mx = (head[0] + rub * 9 - x) * side, my = (head[1] + 2 + Math.abs(rub) * 3 - up * 13 + press * 2 - y) * side;
      const ox = SIZE / 2 + hx * k, oy = SIZE / 2 - (hy - MID) * k; canvas.style.transformOrigin = `${ox}px ${oy}px`; canvas.style.transform = `translate(${(mx - ox).toFixed(2)}px, ${(my - oy + kick * 7).toFixed(2)}px) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(3)})`;
    },
  };
}
