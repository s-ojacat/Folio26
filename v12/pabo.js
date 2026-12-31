// V12 · Pabo, the cat, about on the hill. He's drawn live: a soft shape worked out per pixel (rounded limbs melted together, with fur on them),
// on a small flat card standing in the grass (field.js), so he can walk any way, sit down, and turn his head to you.
// Left alone he strolls, sits, looks about. Hover, and he sits and watches the pointer. Click, and he jumps and runs off.
import * as THREE from 'three';

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (t) => t * t * (3 - 2 * t), R = Math.random;
const near = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };      // the short way round
const SIZE = .40, CARD = [3.0, 2.3], BASE = .42;      // SIZE: his height at the shoulder, in metres. The card, in the same measure, and how much of it is under his feet

const FRAG = `precision highp float; varying vec2 u;
  uniform vec3 hip, chest, neck, head, tail[4], knee[4], paw[4]; uniform vec2 look, turn; uniform float shut, T, air;
  float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i = floor(p), f = p-i; f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y), mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y), f.z); }
  float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float cap(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(r,s,h); }
  vec3 inHead(vec3 p){ p -= head; float c = cos(look.x), s = sin(look.x); p.xz = vec2(c*p.x+s*p.z, -s*p.x+c*p.z); c = cos(look.y); s = sin(look.y); p.xy = vec2(c*p.x+s*p.y, -s*p.x+c*p.y); return p; }
  float ear(vec3 q){ q.z = abs(q.z); q -= vec3(-.03,.125,.128); float w = mix(.088,.006,clamp(q.y/.135,0.,1.)); vec3 k = vec3(max(abs(q.x)-.014,0.), q.y-clamp(q.y,0.,.128), max(abs(q.z-q.y*.30)-w,0.)); return length(k)-.017; }
  float body(vec3 p){
    float d = cap(p, hip, chest, .275, .245); d = smin(d, cap(p, chest+vec3(.05,.02,0.), neck, .235, .195), .16);
    for (int i = 0; i < 4; i++) { vec3 a = i < 2 ? hip + vec3(-.02,-.03,i == 0 ? .13 : -.13) : chest + vec3(.04,-.07,i == 2 ? .115 : -.115); float r = i < 2 ? .155 : .115;
      float l = min(cap(p, a, knee[i], r, .082), cap(p, knee[i], paw[i], .080, .062)); l = smin(l, length((p-paw[i]-vec3(.035,-.01,0.))*vec3(.8,1.15,1.))-.062, .04); d = smin(d, l, .09); }
    float t = min(cap(p, tail[0], tail[1], .085, .125), min(cap(p, tail[1], tail[2], .125, .150), cap(p, tail[2], tail[3], .150, .070))); return smin(d, t, .07);
  }
  float face(vec3 q){ float d = length(q*vec3(1.08,1.06,.96))-.205; d = smin(d, length((q-vec3(-.03,-.10,0.))*vec3(1.,1.1,.86))-.18, .10); d = smin(d, length((q-vec3(.165,-.062,0.))*vec3(1.1,1.2,.78))-.062, .06); return smin(d, ear(q), .035); }
  float map(vec3 p){ vec3 q = inHead(p); float d = smin(body(p), face(q), .07); if (d < .12) { vec3 k = p*vec3(9.,5.5,9.); k.y += p.x*3.; float f = n3(k*1.3)*.6 + n3(k*2.9)*.4; d -= (f-.42)*.046*smoothstep(.20,.34,length(q-vec3(.12,0.,0.))) + (f-.5)*.008; } return d; }
  void main(){
    // his shadow in the grass
    vec2 sh = vec2(u.x, u.y*3.4+.10)/vec2(mix(.42,.72,abs(turn.x)), .42); float dark = .46*exp(-dot(sh,sh)*1.5)*(1.-.55*air);
    float tl = .17, y = u.y - air*.62; vec3 rd = vec3(0.,-sin(tl),-cos(tl)), ro = vec3(u.x,y,0.)-rd*1.7;
    #define TO(v) vec3(v.x*turn.x - v.z*turn.y, v.y, v.x*turn.y + v.z*turn.x)
    vec3 o = TO(ro), r = TO(rd), p; float t = .55, m = 9., d = 0.; bool on = false;
    for (int i = 0; i < 46; i++) { p = o+r*t; d = map(p); m = min(m, d); if (d < .004) { on = true; break; } t += d*.82; if (t > 3.1) break; }
    float hair = n3(vec3(u*vec2(46.,34.),2.)), a = on ? 1. : smoothstep(.040, .002, m + hair*.026);
    if (a < .02) { if (dark < .01) discard; gl_FragColor = vec4(.03,.09,.03,dark); return; }
    if (!on) p = o + r*min(t, 1.7);
    vec2 e = vec2(.026,0.); vec3 n = normalize(vec3(map(p+e.xyy)-map(p-e.xyy), map(p+e.yxy)-map(p-e.yxy), map(p+e.yyx)-map(p-e.yyx)));
    vec3 w = vec3(n.x*turn.x+n.z*turn.y, n.y, -n.x*turn.y+n.z*turn.x), q = inHead(p); float inh = smoothstep(.06,-.02,face(q));      // w: which way it faces, on the screen
    // cream, warmer along the back, the ears and the brow, paler underneath and round the neck
    vec3 lay = p + .05*n3(p*6.); float fur = n3(lay*vec3(44.,13.,44.))*.6 + n3(lay*vec3(80.,22.,80.)+7.)*.4, top = smoothstep(.1,.95,n.y); vec3 c = mix(vec3(.97,.90,.79), vec3(.90,.70,.50), top*.55+.14*fur);
    c = mix(c, vec3(.88,.62,.42), inh*smoothstep(.05,.17,q.y)*.55); c = mix(c, vec3(.985,.93,.85), smoothstep(.24,.06,length(p-neck-vec3(.10,-.12,0.)))*.7);
    float key = clamp(dot(w, normalize(vec3(-.72,.58,.36)))*.62+.42, 0., 1.), ao = .62+.38*smoothstep(-.02,.42,p.y);
    c *= mix(vec3(.47,.47,.50), vec3(1.10,1.03,.92), key)*ao*mix(1., .83+.32*fur, 1.-inh*.55); c += vec3(.05,.08,.01)*clamp(-w.y,0.,1.); c += vec3(.20,.17,.12)*pow(1.-clamp(w.z,0.,1.),3.)*(.4+.6*key);
    if (inh > .5) {
      vec3 g = vec3(q.xy, abs(q.z)); vec2 ey = vec2(g.z-.082, q.y-.022); float el = length(ey*vec2(1.,1.08)), fr = smoothstep(.10,.14,q.x);
      c = mix(c, vec3(.96,.62,.52), smoothstep(.055,.02,length(vec2(g.z-.150,q.y-.185)*vec2(1.,.75)))*step(-.03,q.x)*.65);
      float lid = smoothstep(.046,.038,el)*fr; vec3 iris = mix(vec3(.72,.42,.10), vec3(.93,.68,.22), smoothstep(-.03,.03,-ey.y)); iris = mix(iris, vec3(.05,.03,.02), smoothstep(.026,.019,length(ey*vec2(1.25,.9)))); iris += smoothstep(.013,.006,length(vec2(q.z*sign(q.z)-.072,q.y-.036)));
      vec3 closed = mix(c, vec3(.35,.20,.13), smoothstep(.010,.004,abs(ey.y+.004+ey.x*ey.x*4.))*smoothstep(.045,.035,abs(ey.x))); c = mix(c, mix(mix(vec3(.25,.14,.09), iris, smoothstep(.042,.035,el)), closed, shut), mix(lid, fr*step(abs(ey.x),.045)*step(abs(ey.y),.03), shut));
      c = mix(c, vec3(.88,.47,.43), smoothstep(.026,.018,length(vec2(g.z, (q.y+.034)*1.3)))*fr);
      c = mix(c, c*.55, smoothstep(.008,.003,abs(q.y+.080-g.z*g.z*7.+g.z*.25))*smoothstep(.055,.04,g.z)*fr*.8);
    }
    gl_FragColor = vec4(mix(vec3(.03,.09,.03), c, a), max(a, dark));
  }`;

// land: { y(x, d): how high the ground is, seen(x, d): nothing's in front of it, wide(d): half the screen there, in metres }
export function pabo({ reduce }) {
  const v3 = (n) => Array.from({ length: n }, () => new THREE.Vector3()), U = { hip: { value: new THREE.Vector3() }, chest: { value: new THREE.Vector3() }, neck: { value: new THREE.Vector3() }, head: { value: new THREE.Vector3() }, tail: { value: v3(4) }, knee: { value: v3(4) }, paw: { value: v3(4) }, look: { value: new THREE.Vector2() }, turn: { value: new THREE.Vector2(1, 0) }, shut: { value: 0 }, T: { value: 0 }, air: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD[0] * SIZE, CARD[1] * SIZE), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 u; void main(){ u = position.xy/${SIZE.toFixed(3)} + vec2(0., ${(CARD[1] / 2 - BASE).toFixed(3)}); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: FRAG }));
  mesh.renderOrder = 5; mesh.frustumCulled = false; mesh.visible = false;
  let land = null, x = 0, d = 8, face = -.6, sit = 1, step = 0, pace = 0, air = 0, rise = 0, to = null, wait = 4, fast = false, hop = 0, seen = 0, blink = 2, gaze = 0, nod = 0, wander = 0, glance = 0, ptr = null;
  const clear = (a, b) => { for (let i = 0; i <= 10; i++) { const X = mix(x, a, i / 10), D = mix(d, b, i / 10); if (!land.seen(X, D) || (Math.abs(X) < 1.8 && D > 8.8)) return false; } return true; };
  function pick(far) {      // somewhere else he can be seen all the way to
    for (let i = 0; i < 60; i++) { const D = mix(6.2, 10.2, R()), X = (R() * 2 - 1) * land.wide(D) * .80, s = Math.hypot(X - x, D - d); if (s > (far ? 1.3 : .7) && s < (far ? 6 : 3.2) && clear(X, D)) return { x: X, d: D }; } return null;
  }
  const api = {
    mesh, get hovered() { return !!ptr; },
    place(l) { land = l; to = null; let best = null; for (let i = 0; i < 300; i++) { const D = mix(6.6, 9.4, R()), X = (R() * 2 - 1) * l.wide(D) * .7; if (l.seen(X, D) && (!best || Math.abs(Math.abs(X) - l.wide(D) * .42) < Math.abs(Math.abs(best.x) - l.wide(best.d) * .42))) best = { x: X, d: D }; } if (best) { ({ x, d } = best); mesh.visible = true; } },
    // the pointer over him: which way it is from his face (-1 → 1), or null
    watch(p) { if (p && !ptr) seen = 0; ptr = p; },
    poke() { if (reduce) { blink = 0; return; } if (hop) return; hop = .001; ptr = null; to = null; },
    away: () => fast || hop > 0,
    // his middle and size on the card, for the hover: metres
    at: () => ({ x, tx: x + Math.cos(face) * mix(.66, .38, sit) * SIZE, y: (land?.y(x, d) ?? 0) + (sit * .1 + .55) * SIZE, d, r: .85 * SIZE, top: (land?.y(x, d) ?? 0) + mix(1.2, 1.42, sit) * SIZE }),
    render(dt, clock) {
      if (!mesh.visible) return; dt = Math.min(dt, .05);
      // what he's up to
      if (hop) { hop += dt; const t = hop / .46; air = t < 1 ? Math.sin(Math.PI * t) : 0; if (t >= 1.15) { hop = 0; to = pick(true) || pick(false); fast = !!to; wait = 3; } }
      else if (ptr) { to = null; fast = false; wait = 1.6; seen += dt; }
      else if (!to && !reduce && (wait -= dt) < 0) { to = pick(false); fast = false; wait = 3 + R() * 5; }
      let aim = face, want = 0;
      if (to && !hop) { const X = to.x - x, D = to.d - d, s = Math.hypot(X, D); if (s < .05) { to = null; fast = false; wait = 3.5 + R() * 5; } else { aim = Math.atan2(D, X); want = (fast ? 2.1 : .42) * clamp(s / .3, .35, 1); } }
      else { const side = Math.cos(face) < 0 ? -1 : 1; aim = ptr || !hop ? -Math.PI / 2 + side * (ptr ? .55 : .85) : face; }      // settled, he's half turned to us
      const off = near(face, aim); face += clamp(off, -1, 1) * Math.min(1, dt * (fast ? 9 : 3.6)); if (Math.abs(off) > .9) want *= .35;
      pace += (want - pace) * Math.min(1, dt * 5); const going = clamp(pace / .3), down = to || hop ? 0 : 1; rise += (down - rise) * Math.min(1, dt * (down ? 3.2 : 7)); sit = smooth(clamp(rise)) * (1 - going);
      x += Math.cos(face) * pace * dt; d += Math.sin(face) * pace * dt;
      // the legs: each paw goes back with the ground, then swings forward, one after another; running, in pairs
      const run = clamp((pace - .7) / .8), reach = mix(.17, .34, run); step = (step + dt * pace / SIZE * .62 / (2 * reach)) % 1;
      const bob = going * Math.sin(step * Math.PI * 4) * mix(.012, .05, run), breath = Math.sin(clock * 2.2) * .006, S = sit;
      U.hip.value.set(mix(-.40, -.20, S), mix(.50, .27, S) + bob, 0); U.chest.value.set(mix(.30, .20, S), mix(.53, .56, S) - bob * .6 + breath, 0); U.neck.value.set(mix(.52, .30, S), mix(.68, .80, S) - bob * .4 + breath, 0); U.head.value.set(mix(.70, .40, S), mix(.88, 1.06, S) - bob * .3 + breath, 0);
      const WALK = [0, .5, .25, .75], RUN = [0, .12, .5, .62];
      for (let i = 0; i < 4; i++) {
        const back = i < 2, z = (i % 2 ? -1 : 1), f = (step + mix(WALK[i], RUN[i], run)) % 1, st = .62, on = f < st ? mix(1, -1, f / st) : mix(-1, 1, smooth((f - st) / (1 - st))), up = f < st ? 0 : Math.sin(Math.PI * (f - st) / (1 - st));
        const bx = back ? -.42 : .36, px = mix(bx + on * reach * going, back ? .12 : .34, S), py = .055 + up * going * mix(.07, .15, run) * (1 - S), pz = z * mix(.105, back ? .23 : .085, S), tuck = air * .16;
        U.paw.value[i].set(px + (back ? -1 : 1) * tuck * .8, py + tuck * .4, pz); U.knee.value[i].set(mix((bx + px) / 2 + (back ? .05 : -.02), back ? .06 : .31, S), mix(.26 + up * going * .05, back ? .22 : .30, S) + tuck * .5, pz * (back ? mix(1, 1.05, S) : 1));
      }
      // the tail: up like a plume when he walks, round him when he sits, straight out when he runs
      const wag = Math.sin(clock * 1.5) * .5 + Math.sin(clock * .83 + 1) * .5, flick = ptr ? Math.sin(clock * 5) * .35 : 0, t = U.tail.value; const w = wag * .10 + flick * .14;
      t[0].set(mix(-.60, -.40, S), mix(.58, .16, S), 0); t[1].set(mix(-.80, -.62, S), mix(mix(.76, .62, run), .13, S), w * .5 + .10 * S); t[2].set(mix(mix(-.90, -1.04, run), -.70, S), mix(mix(1.02, .66, run), .15 + Math.max(0, w) * .3, S), w + .28 * S); t[3].set(mix(mix(-.80, -1.24, run), -.56, S), mix(mix(1.26, .72, run), .20 + Math.max(0, w) * .9, S), w * 1.7 + .44 * S);
      // the head: to the pointer, or here and there
      if ((glance -= dt) < 0) { glance = 1.4 + R() * 2.6; wander = (R() * 2 - 1) * .7; } const front = near(face, -Math.PI / 2);      // how far round to look straight at us
      const gx = ptr ? clamp(front + ptr[0] * .75, -1.15, 1.15) : S > .5 ? clamp(front * .75 + wander, -1.1, 1.1) : wander * .25, gy = ptr ? clamp(ptr[1] * .45, -.4, .45) : -.04; gaze += (gx - gaze) * Math.min(1, dt * 7); nod += (gy - nod) * Math.min(1, dt * 7);
      U.look.value.set(-gaze, nod); if ((blink -= dt) < -.14) blink = 1.8 + R() * 3.6; U.shut.value = blink < 0 ? 1 : 0;
      U.turn.value.set(Math.cos(face), Math.sin(face)); U.T.value = clock; U.air.value = air;
      mesh.position.set(x, land.y(x, d) + (CARD[1] / 2 - BASE) * SIZE - .02, -d); 
    },
  };
  return api;
}
