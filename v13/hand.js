// V13 · on the ground the pointer's a hand, to pet Pabo with: a plump, soft blue one, in 3D, seen from the back, as your own is. It goes about as a peace sign, opens when he's near, lies over the top of his head and pats it, tap tap tap, and points one fat finger at anything that can be clicked.
// It's drawn from its joints (POSES) by one small shader: round fingers and a palm that melt into each other. The arrow and the hand the rest of the site has for a pointer are pictures of the same thing (../tools/cursor.html). It's in the pointer's place (the real one is hidden, see cursor.css), put there the moment the mouse moves
const SIZE = 88, VIEW = 2.34, MID = .27, TAP = .30, REST = .55, LINE = 1.1, HAIR = .75;      // how big its picture is, in px; how much of the hand's own space that is, and how high its middle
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
export const LOOKS = POSES, ACROSS = VIEW, MIDDLE = MID; for (const j of ROOT) { j[0] *= -1; j[2] *= -1; } for (const p of Object.values(POSES)) { p.at[0] *= -1; for (const j of p.f) for (const i of [0, 2, 3, 5]) j[i] *= -1; }
const FRAG = `precision highp float; varying vec2 v; uniform vec3 A[5], M[5], T[5]; uniform vec2 R[5]; uniform mat3 turn; uniform vec3 sun; uniform float dot_, arrow, line, small, finish;
  float smin(float a, float b, float k){ float h = max(k-abs(a-b), 0.)/k; return min(a,b)-h*h*h*k/6.; }
  float bone(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d), 0., 1.); return length(q-d*h)-mix(r,s,smoothstep(0.,1.,h)); }
  float palm(vec3 p){ vec3 q = p-vec3(-.03,-.13,0.); q.x *= 1.-.24*clamp(q.y*1.6, -1., 1.); q.z *= 1.25; vec3 b = abs(q)-vec3(.13,.10,0.); b = .5*(b+sqrt(b*b+.012)); return (length(b)-.392)*.78; }      // (there's no wrist: it's round at the heel)
  float hand(vec3 p){ float body = palm(p), f = 9.;
    for (int i = 0; i < 5; i++) { float m = mix(R[i].x, R[i].y, .40), a = bone(p, A[i], M[i], R[i].x, m), b = bone(p, M[i], T[i], m, R[i].y); body = smin(body, a, .15); f = smin(f, smin(a, b, .09), .022); }
    return smin(body, f, .038); }
  float edge(vec2 p, vec2 a, vec2 b, inout float side){ vec2 e = b-a, w = p-a, q = w-e*clamp(dot(w,e)/dot(e,e), 0., 1.); bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x*w.y > e.y*w.x); if (all(c) || all(not(c))) side = -side; return dot(q,q); }
  float point(vec3 p){ p -= vec3(-.02,.25,0.); vec2 a = vec2(-.62,.74), b = vec2(-.37,-.60), c = vec2(-.07,-.04), d = vec2(.66,.14); float s = 1., g = min(min(edge(p.xy,a,b,s), edge(p.xy,b,c,s)), min(edge(p.xy,c,d,s), edge(p.xy,d,a,s))); g = s*sqrt(g);
    vec2 m = p.xy-vec2(-.20,.20); float w = .150*exp(-dot(m,m)*6.5); return (length(vec2(.5*(g+sqrt(g*g+.0016)), p.z))-.150-w)*.85; }
  float map(vec3 p){ return arrow > .5 ? point(p) : hand(p); }
  void main(){
    // to where the line of sight meets it, or to where it comes closest: round its edge there's a fine line (pale on the small ones, which have the sky behind them), and that fades out over one dot
    vec3 o = turn*vec3(v, 2.), d = turn*vec3(0.,0.,-1.); float t = .7, h = 1., close = 9., at = 0.; for (int i = 0; i < 84; i++) { h = map(o+d*t); if (h < close) { close = h; at = t; } if (h < .0015 || t > 3.3) break; t += h*.88; }
    float a = clamp(1.-(close-.0015-line)/dot_, 0., 1.), out_ = clamp((close-.0015)/dot_, 0., 1.); if (a <= 0.) { gl_FragColor = vec4(0.); return; }
    vec3 p = o+d*at; vec2 e = vec2(.006,-.006); vec3 n = normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
    float near = 0.; for (int i = 1; i <= 5; i++) { float s = float(i)*.050; near += (s-map(p+n*s))/s*.2; } near = clamp(1.-near*1.15, 0., 1.);      // how open it is around here: the folds go deep blue
    vec3 N = n*turn, L = normalize(sun); float lit = dot(N,L)*.5+.5, face = clamp(N.z, 0., 1.), rim = pow(1.-face, 2.4), up = smoothstep(-.75, .95, p.y), front = smoothstep(.05, .55, p.z);
    vec3 c = mix(vec3(.140,.330,.820), vec3(.420,.650,.960), clamp(up*.80+lit*.45-.10, 0., 1.)); c = mix(c, vec3(.700,.860,1.), clamp(up*lit*.85+front*lit*.60, 0., 1.)*.92);
    c = mix(vec3(.100,.260,.770), c, .22+.78*near); c = mix(c, vec3(.120,.290,.800), smoothstep(.62, .10, lit)*.55);      // (and so does what's turned away)
    c += vec3(.50,.52,.45)*rim*(.20+.80*lit)*lit; c += vec3(.15)*pow(clamp(dot(N, normalize(L+vec3(0.,0.,1.))), 0., 1.), 20.)*near;      // light along its edge, and a soft one on top: it's satin, not glass
    if (finish > .5 && finish < 1.5) {      // the other finish: matte, like frosted silicone. Pale at the ends, where light gets through, and deeper towards the heel; nothing shines, its edge glows, and the folds are lit from inside
      float tip = 0.; if (arrow > .5) tip = smoothstep(-.75, 1.05, p.y-p.x*.55)*.95; else { for (int i = 0; i < 5; i++) { vec3 q = p-T[i], b = M[i]-T[i]; float k = clamp(dot(q,b)/dot(b,b), 0., 1.); float g = exp(-k*k*2.6)*(1.-smoothstep(R[i].y*.95, R[i].y*2.1, length(q-b*k))); tip = tip+g-tip*g; } float g = smoothstep(-.60, 1.25, p.y)*.62; tip = tip*.80; tip = tip+g-tip*g; }
      float wrap = smoothstep(.02, .98, lit), fold = 1.-near; c = mix(vec3(.150,.340,.825), vec3(.310,.530,.895), wrap); c = mix(c, mix(vec3(.420,.620,.910), vec3(.610,.790,.965), wrap), tip);
      c = mix(c, vec3(.215,.400,.850), smoothstep(.15, .85, fold)*.62); c = mix(c, vec3(.640,.690,.945), smoothstep(.30, .62, fold)*smoothstep(1., .68, fold)*.24*face); c = mix(c, vec3(.755,.880,.985), pow(1.-face, 1.5)*(.16+.80*lit)*near); c = mix(c, vec3(.165,.345,.810), smoothstep(.52, .04, lit)*.62);
    }
    float body = 1.;
    if (finish > 1.5) {      // and glass: the satin blue inside, deep on top and lit through at the bottom, in a clear rim that you can see past, with a bright edge, a touch of rainbow in it, and the sky's reflection
      vec3 V = vec3(0.,0.,1.), r = reflect(-V, N); float way = arrow > .5 ? smoothstep(.95, -.25, p.y-p.x*.12) : smoothstep(1.05, -.50, p.y);
      vec3 in_ = mix(vec3(.105,.225,.760), vec3(.215,.455,.945), smoothstep(.0, .55, way)); in_ = mix(in_, vec3(.560,.830,1.), smoothstep(.45, 1., way)*.90); in_ = mix(in_, vec3(.420,.650,.960), smoothstep(.45, .95, lit)*.35); in_ = mix(vec3(.075,.180,.700), in_, .25+.75*near);
      // (q: how far in from the edge, as its slope tells it. From the outside: clear, a dark line where the blue begins, a bright one just inside, then the blue)
      float q = arrow > .5 ? face*.80 : face, in2 = smoothstep(.38, .66, q), glow = pow(clamp(dot(N, normalize(L+vec3(0.,0.,1.1))), 0., 1.), 7.); vec3 bow = .5+.5*cos(6.2832*(q*1.25+p.x*.60-p.y*.50+vec3(.02,.36,.70)));
      in_ = mix(in_, vec3(.480,.740,1.), glow*(arrow > .5 ? .22 : .50)*near); if (arrow > .5) in_ = mix(in_, vec3(.800,.950,1.), smoothstep(.70, 1.05, way)*.75); vec3 clear_ = mix(vec3(.420,.680,1.), vec3(.880,.970,1.), smoothstep(.20, .80, lit)); clear_ = mix(clear_, .35+.72*bow, (arrow > .5 ? .80 : .50)*smoothstep(.02, .16, q)*smoothstep(.60, .34, q)*(.55+.45*near));
      c = mix(clear_, in_, in2*near+(1.-near)*.85); c = mix(c, vec3(.080,.200,.740), smoothstep(small > .5 ? .10 : .16, .0, abs(q-.50))*(small > .5 ? .50 : .34)*near); c = mix(c, vec3(.90,.975,1.), smoothstep(.085, .0, abs(q-.66))*(.12+.70*smoothstep(.45, .92, lit))*near);
      float glint = arrow > .5 ? smoothstep(.13, .03, length((p.xy-vec2(-.47,.70))*mat2(.89,.45,-.45,.89)*vec2(.55,1.9)))*.75 : smoothstep(.945, .985, dot(r, normalize(vec3(L.x*.9, L.y*.9, .62)))), low = smoothstep(.90, .99, dot(r, normalize(vec3(.35,-.62,.55)))); c = mix(c, vec3(1.), (glint*.80+low*.26)*near*near); body = mix(.72, .96, max(in2, glint));
    }
    c = mix(min(c, 1.), mix(vec3(.80,.91,1.), vec3(.94,.975,1.), small), out_); a *= mix(body, finish > 1.5 ? .85 : 1., out_); gl_FragColor = vec4(c*a, a); }`;

export function painter(canvas, big = 0, arrow = false) {      // (big, arrow: only for the pictures)
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
  const p = gl.createProgram(); for (const [kind, src] of [[gl.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; void main(){ v = a*${(VIEW / 2).toFixed(3)}+vec2(0.,${MID}); gl_Position = vec4(a, 0., 1.); }`], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n), M = at('M'), T = at('T'), turn = at('turn'), sun = at('sun'); gl.uniform3fv(at('A'), ROOT.flatMap((r) => r.slice(0, 3))); gl.uniform2fv(at('R'), ROOT.flatMap((r) => r.slice(3)));
  return (joints, yaw, pitch, lean) => {
    // drawn at twice the size it's shown at, so its edge and the fine lines in the glass are smooth
    const px = big || Math.round(SIZE * Math.min(4, 2 * devicePixelRatio)); if (canvas.width !== px) { canvas.width = canvas.height = px; } gl.viewport(0, 0, px, px);
    const m = new Float32Array(15), t = new Float32Array(15); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { m[i * 3 + k] = joints[i * 6 + k]; t[i * 3 + k] = joints[i * 6 + 3 + k]; }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); gl.uniformMatrix3fv(turn, false, [a, 0, -b, b * d, c, a * d, b * c, -d, a * c]); gl.uniform3f(sun, -.35 * Math.cos(lean) - .8 * Math.sin(lean), -.35 * Math.sin(lean) + .8 * Math.cos(lean), .55);      // (the light stays above, however it's turned)
    gl.uniform3fv(M, m); gl.uniform3fv(T, t);
    gl.uniform1f(at('dot_'), 1.2 * VIEW / px); gl.uniform1f(at('line'), arrow ? LINE / 26 : big ? LINE / 25.5 : HAIR * VIEW / SIZE); gl.uniform1f(at('small'), big ? 1 : 0); gl.uniform1f(at('finish'), ['blue', 'frost', 'glass'].indexOf(document.documentElement.dataset.cursor)); gl.uniform1f(at('arrow'), big && arrow ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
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
      show(out && seen && !broken); if (!on) { was = [x, y]; press = beat = 0; return; } dt = Math.min(dt, .04);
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
