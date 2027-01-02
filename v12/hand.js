// V12 · on the ground the pointer's a hand, to pet Pabo with: a plump, soft blue one, in 3D, seen from the back, as your own is. Out in the open it's the arrow, as everywhere (cursor.css). It's an open hand when he's near, which lies over the top of his head and pats it, tap tap tap.
// It's drawn from its joints (POSES) by one small shader: round fingers and a palm that melt into each other. The arrow and the hand the rest of the site has for a pointer are pictures of the same thing (../tools/cursor.html). It's in the pointer's place (the real one is hidden, see cursor.css), put there the moment the mouse moves
const SIZE = 88, VIEW = 2.34, MID = .27, TAP = .30, REST = .55, LINE = 1.1, HAIR = .75;      // how big its picture is, in px; how much of the hand's own space that is, and how high its middle
// where each finger starts on the palm, and how thick it is there and at its tip (they're fatter at the tip): little, ring, middle, index, thumb
const ROOT = [[-.38, .06, 0, .135, .150], [-.17, .18, 0, .145, .168], [.06, .22, 0, .145, .172], [.28, .17, 0, .145, .178], [.33, -.26, .06, .165, .200]];
// each finger's knuckle and tip, and where the pointer is on the hand. (These are from the palm's side; it's turned round just below)
const POSES = {
  open: { at: [.02, .36], f: [[-.54, .34, .02, -.70, .58, .06], [-.25, .54, .02, -.34, .88, .05], [.06, .60, .02, .06, .98, .05], [.36, .53, .02, .47, .88, .05], [.60, -.02, .10, .82, .22, .14]] },
  pet: { at: [.06, .22], f: [[-.53, .34, .06, -.66, .58, .24], [-.24, .54, .06, -.31, .86, .28], [.07, .60, .06, .09, .96, .28], [.37, .53, .06, .50, .86, .26], [.56, .02, .16, .68, .30, .28]] },
};
export const LOOKS = POSES, ACROSS = VIEW, MIDDLE = MID; for (const j of ROOT) { j[0] *= -1; j[2] *= -1; } for (const p of Object.values(POSES)) { p.at[0] *= -1; for (const j of p.f) for (const i of [0, 2, 3, 5]) j[i] *= -1; }
const FRAG = `precision highp float; varying vec2 v; uniform vec3 A[5], M[5], T[5]; uniform vec2 R[5]; uniform mat3 turn;
  const float WIDE = .115, VIEW = ${VIEW.toFixed(3)}, MID = ${MID.toFixed(3)}; uniform sampler2D misses; uniform float first; uniform vec3 sun; uniform float dot_, arrow, line, small;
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
    if (first > .5) { gl_FragColor = vec4(vec3(clamp((close-.0015)/.25, 0., 1.)), 1.); return; }
    float a = clamp(1.-(close-.0015-line)/dot_, 0., 1.), out_ = clamp((close-.0015)/dot_, 0., 1.); if (a <= 0.) { gl_FragColor = vec4(0.); return; }
    vec3 p = o+d*at; vec2 e = vec2(.006,-.006); vec3 n = normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
    float near = 0.; for (int i = 1; i <= 5; i++) { float s = float(i)*.050; near += (s-map(p+n*s))/s*.2; } near = clamp(1.-near*1.15, 0., 1.);      // how open it is around here: the folds go deep blue
    vec3 N = n*turn, L = normalize(sun); float lit = dot(N,L)*.5+.5;
    // it's glass: satin blue in a clear rim of even width, with a touch of rainbow in it. (far: how far this dot is from the outline. Lines of sight a little way round it, past the outline, miss by that much less: how much they miss by is drawn first, see below)
    float miss = 0.; for (int i = 0; i < 48; i++) { float w = float(i)*.1309; miss = max(miss, texture2D(misses, (v+vec2(cos(w), sin(w))*WIDE-vec2(0., MID))/VIEW+.5).r*.25); }
    float far = WIDE-min(miss, WIDE), in2 = smoothstep(.030, .066, far);
    float way = smoothstep(1.00, -.45, arrow > .5 ? p.y-p.x*.12 : (N.y*.28+p.y*.72)); vec3 r = reflect(vec3(0.,0.,-1.), N), H = normalize(L+vec3(0.,0.,1.1));
    vec3 in_ = mix(vec3(.150,.300,.860), vec3(.290,.540,.975), smoothstep(.0, .60, way)); in_ = mix(in_, vec3(.560,.830,1.), smoothstep(.50, 1.05, way)*.80);
    in_ = mix(in_, vec3(.560,.790,1.), pow(clamp(dot(N, H), 0., 1.), 5.)*(arrow > .5 ? .10 : .72)); in_ = mix(in_, vec3(.090,.215,.760), smoothstep(.0, .75, 1.-near)*.85); in_ = mix(in_, vec3(.130,.290,.860), smoothstep(.62, .12, lit)*.70*(1.-way*.35)); if (arrow > .5) in_ = mix(in_, vec3(.800,.950,1.), smoothstep(.70, 1.05, way)*.75);
    vec3 bow = .5+.5*cos(6.2832*(far*9.+p.x*.60-p.y*.50+vec3(.02,.36,.70))), clear_ = mix(vec3(.420,.680,1.), vec3(.880,.970,1.), smoothstep(.20, .80, lit)); clear_ = mix(clear_, .35+.72*bow, .42*smoothstep(.0, .012, far)*smoothstep(.060, .034, far));
    vec3 c = mix(clear_, in_, in2); c = mix(c, vec3(.090,.220,.780), smoothstep(.020, .0, abs(far-.056))*.50); c = mix(c, vec3(.92,.98,1.), smoothstep(.022, .0, abs(far-.088))*(.05+.50*smoothstep(.50, .92, lit)));
    // what shines on it: a long, soft streak down each straight finger, on the side the light's on, and one glint on the back of the hand
    float shine = 0.; if (arrow > .5) shine = smoothstep(.13, .03, length((p.xy-vec2(-.47,.70))*mat2(.89,.45,-.45,.89)*vec2(.55,1.9)))*.75; else {
      for (int i = 0; i < 5; i++) { vec3 q = p-T[i], b = A[i]-T[i]; vec2 a2 = (b*turn).xy; float l = length(a2), k = dot(q,b)/dot(b,b); vec2 z = vec2(-a2.y, a2.x)/max(l, .001); z *= dot(z, L.xy) < 0. ? -1. : 1.; shine = max(shine, smoothstep(.20, .05, abs(dot(N.xy, z)-.52))*smoothstep(-.10, .04, k)*smoothstep(.62, .40, k)*smoothstep(.45, .65, l)*(1.-smoothstep(R[i].y*1.05, R[i].y*1.4, length(q-b*clamp(k, 0., 1.))))*.78); }
      shine = max(shine, smoothstep(.16, .05, length((p.xy-vec2(.02,.03))*vec2(.55,1.35)))*smoothstep(.2, .5, p.z)*.42); }
    shine = max(shine, smoothstep(.91, .99, dot(r, normalize(vec3(.35,-.62,.55))))*.22*in2); c = mix(c, vec3(1.), shine*near); float body = mix(.70, .97, max(in2, shine));
    c = mix(min(c, 1.), mix(vec3(.80,.91,1.), vec3(.94,.975,1.), small), out_); a *= mix(body, .85, out_); gl_FragColor = vec4(c*a, a); }`;

export function painter(canvas, big = 0, arrow = false) {      // (big, arrow: only for the pictures)
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) throw new Error('no webgl');
  const p = gl.createProgram(); for (const [kind, src] of [[gl.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; void main(){ v = a*${(VIEW / 2).toFixed(3)}+vec2(0.,${MID}); gl_Position = vec4(a, 0., 1.); }`], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n), M = at('M'), T = at('T'), turn = at('turn'), sun = at('sun'); gl.uniform3fv(at('A'), ROOT.flatMap((r) => r.slice(0, 3))); gl.uniform2fv(at('R'), ROOT.flatMap((r) => r.slice(3)));
  let map = null, frame = null, wide = 0;
  return (joints, yaw, pitch, lean) => {
    // drawn at twice the size it's shown at, so its edge and the fine lines in the glass are smooth
    const px = big || Math.round(SIZE * Math.min(4, 2 * devicePixelRatio)); if (canvas.width !== px) { canvas.width = canvas.height = px; } gl.viewport(0, 0, px, px);
    const m = new Float32Array(15), t = new Float32Array(15); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { m[i * 3 + k] = joints[i * 6 + k]; t[i * 3 + k] = joints[i * 6 + 3 + k]; }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch); gl.uniformMatrix3fv(turn, false, [a, 0, -b, b * d, c, a * d, b * c, -d, a * c]); gl.uniform3f(sun, -.35 * Math.cos(lean) - .8 * Math.sin(lean), -.35 * Math.sin(lean) + .8 * Math.cos(lean), .55);      // (the light stays above, however it's turned)
    gl.uniform3fv(M, m); gl.uniform3fv(T, t);
    gl.uniform1f(at('dot_'), 1.2 * VIEW / px); gl.uniform1f(at('line'), arrow ? LINE / 26 : big ? LINE / 25.5 : HAIR * VIEW / SIZE); gl.uniform1f(at('small'), big ? 1 : 0); gl.uniform1f(at('arrow'), big && arrow ? 1 : 0);
    // first a small picture of how far off each line of sight is from it
    const n = px >> 1; if (!map) { map = gl.createTexture(); frame = gl.createFramebuffer(); } gl.bindTexture(gl.TEXTURE_2D, map); if (wide !== n) { wide = n; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); gl.bindTexture(gl.TEXTURE_2D, null); gl.viewport(0, 0, n, n); gl.uniform1f(at('first'), 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, map); gl.viewport(0, 0, px, px); gl.uniform1f(at('first'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function hand(still) {
  const root = document.documentElement, el = document.createElement('div'), canvas = document.createElement('canvas'); el.className = 'hand'; el.setAttribute('aria-hidden', 'true'); canvas.style.width = canvas.style.height = `${SIZE}px`; el.append(canvas); document.body.append(el);
  let paint = null, broken = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paint = null; broken = true; show(false); }); canvas.addEventListener('webglcontextrestored', () => { broken = false; });      // (in between it's the ordinary pointer)
  // the joints, and the place the pointer's at, each on a spring to where the pose has it
  const flat = (p) => [...p.f.flat(), ...p.at], now = flat(POSES.open), speed = now.map(() => 0);
  let on = false, x = -99, y = 0, was = [0, 0], go = [0, 0], seen = false, over = false, down = false, hit = 0, tilt = -8, side = 0, head = [0, 0], beat = 0, press = 0, close = false, grown = 0;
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
      close = !!him && Math.hypot(him.x - x, him.y - y) < (close ? 280 : 250);      // (a little further to lose him than to find him, so it doesn't flicker at the edge)
      const fresh = !on; show(out && seen && !broken && !over && (petting || close)); if (!on) { was = [x, y]; press = beat = side = grown = 0; return; } dt = Math.min(dt, .04);
      const to = flat(POSES[petting ? 'pet' : 'open']);
      // it takes over from the arrow already in its pose, and grows the last bit
      if (fresh) { to.forEach((v, i) => { now[i] = v; speed[i] = 0; }); go = [0, 0]; tilt = 8; } grown = still ? 1 : grown + (1 - grown) * Math.min(1, dt * 20);
      for (let i = 0; i < now.length; i++) { if (still) { now[i] = to[i]; continue; } for (let s = 0; s < 2; s++) { speed[i] += ((to[i] - now[i]) * 260 - speed[i] * 24) * dt / 2; now[i] += speed[i] * dt / 2; } }
      const soft = Math.min(1, dt * 9); [x, y].forEach((p, i) => { const v = (p - was[i]) / Math.max(dt, .004); go[i] += (Math.max(-1, Math.min(1, v / 800)) - go[i]) * soft; }); was = [x, y]; hit = Math.max(0, hit - dt * 2.6);
      // on him it lies over the top of his head, from the side: turned to its edge, its fingers down over his brow. It stays on his head, and strokes it as the pointer goes to and fro
      const pets = petting && him, ease = still ? 1 : Math.min(1, dt * 11); side += ((pets ? 1 : 0) - side) * ease; tilt += ((pets ? -74 : 8) - tilt) * ease; if (him) head = [him.tx, him.ty];
      const sway = still ? 0 : 1, kick = Math.sin(hit * Math.PI * 2) * hit, free = 1 - side * .75, rub = Math.max(-1, Math.min(1, (x - head[0]) / 50));
      // tap, tap, tap, and a moment's rest on him: up slowly, down quickly, from the heel of the hand
      beat = pets && side > .7 && !still ? beat + dt : 0; const at = beat % (TAP * 3 + REST), n = at / TAP, up = beat && n < 3 ? Math.sin(Math.PI * (n % 1) ** .8) ** 1.2 : 0, since = n < 3 ? (n >= 1 ? n % 1 : 9) * TAP : at - TAP * 3; press = pets ? Math.exp(-since * 11) * side : 0;
      const [hx, hy] = now.slice(-2), k = SIZE / VIEW, lean = tilt + (go[0] * 12 * free + rub * 7 * side) * sway + up * 17 * side + kick * 12, size = (.72 + .28 * grown) * (1 - side * .27) * (down ? .92 : 1) * (1 - kick * .08);
      paint(now, .22 - side * .78 + go[0] * .55 * sway * free, .06 - go[1] * .30 * sway * free + kick * .5, lean * Math.PI / 180);
      const mx = (head[0] + rub * 9 - x) * side, my = (head[1] - 7 + Math.abs(rub) * 3 - up * 13 + press * 2 - y) * side;
      const ox = SIZE / 2 + hx * k, oy = SIZE / 2 - (hy - MID) * k; canvas.style.transformOrigin = `${ox}px ${oy}px`; canvas.style.transform = `translate(${(mx - ox).toFixed(2)}px, ${(my - oy + kick * 7).toFixed(2)}px) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(3)})`;
    },
  };
}
