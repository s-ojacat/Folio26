// V12 · where we land: grassy hills folding over each other, small white flowers, and heaps of cloud behind, in three.js. The grass moves
// in the wind. The man at the desk is a flat cut-out from the photo (assets/man.webp) on top of the middle hill, with the grass over his
// feet. The clouds are drawn here too, on a smaller picture of their own that's renewed every few frames: they only drift.
import * as THREE from 'three';

const TAN = Math.tan(17.5 * Math.PI / 180), EYE = 3.2, DESK = 10.8, WIDE = 1.34;      // DESK: how far off he sits, in metres. WIDE: how far past the screen the land goes
// a place on the land, from where it is on the screen: q.x across (-1 to 1), q.y away (0 to 1; nearer means finer)
const PLACE = `
  uniform float asp;
  float away(float v){ return pow(mix(.548,.152,v), -2.); }
  vec2 place(vec2 q){ float d = away(q.y); return vec2(q.x*${WIDE}*d*${TAN.toFixed(4)}*asp, d); }`;
const NOISE = `
  float hs(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }`;
// the hills: [how far, where across (-1 left edge, 1 right edge), how high, how deep, how wide (m)]
const HILLS = [[10.8, 0, 1.62, 2.3, 3.5], [7.3, -.98, 1.05, 1.5, 2.7], [7.9, .98, 1.35, 1.5, 2.9], [5.0, -.42, .80, .72, 2.1], [5.3, .66, .98, .80, 2.2], [15.5, -.72, 2.55, 3.0, 5.4], [16.5, .80, 2.95, 3.0, 5.6], [25, -.98, 5.0, 5.5, 8], [27, 1.02, 5.4, 6, 8.5], [30, -.02, 2.6, 5, 9]];
const LAND = `${PLACE}${NOISE}
  float hill(vec2 p){
    float hw = ${TAN.toFixed(4)}*asp, k = clamp(asp/1.5, .42, 1.25), y = .55;
    ${HILLS.map(([d, n, h, w, x]) => `{ vec2 v = vec2((p.x-(${n.toFixed(2)})*${d.toFixed(1)}*hw)/(${x.toFixed(2)}*k), (p.y-${d.toFixed(1)})/${w.toFixed(2)}); y += ${h.toFixed(2)}*exp(-dot(v,v)); }`).join('\n    ')}
    // folds, running down the slopes. None where he sits
    vec2 v = (p-vec2(0.,${DESK.toFixed(1)}))/vec2(1.7,1.3); float calm = 1.-exp(-dot(v,v)), a = p.x*.80+p.y*.42 + 1.5*vn(p*.22+3.), b = p.x*.46-p.y*.62 + 1.2*vn(p*.3+9.);
    float f = pow(.5+.5*sin(a*1.55), 1.6)*.36 + pow(.5+.5*sin(b*1.9+1.), 1.4)*.22 + .16*vn(p*1.1);
    return y + (f-.24)*calm*(.62 + .030*p.y);
  }`;

export async function hill(box, { small, reduce }) {
  const canvas = document.createElement('canvas'); canvas.className = 'field__hill';
  const out = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .5, 120);
  const load = async (f) => { const t = await new THREE.TextureLoader().loadAsync(new URL(`./assets/${f}`, import.meta.url).href); t.anisotropy = 4; return t; }, man = await load('man.webp');

  // the shape of the land and the light on it: worked out once, on a map of the land laid out like the screen (r: height, g: sun, b: open sky)
  const map = new THREE.WebGLRenderTarget(1024, 768, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const U = { T: { value: 0 }, asp: { value: 1 }, px: { value: .001 }, land: { value: map.texture }, cloud: { value: null }, lift: { value: 0 } }, flat = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, .99999, 1.); }';
  const mat = (o) => new THREE.ShaderMaterial({ uniforms: U, ...o }), quad = (m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; return q; };
  const survey = new THREE.Scene(); survey.add(quad(new THREE.ShaderMaterial({ uniforms: { asp: U.asp }, vertexShader: flat, fragmentShader: `precision highp float; varying vec2 v; ${LAND}
    void main(){
      vec2 p = place(vec2(v.x*2.-1., v.y)); float y = hill(p), e = .03+.004*p.y; vec3 sun = normalize(vec3(-.80,.42,-.26));
      vec3 n = normalize(vec3(hill(p-vec2(e,0.))-hill(p+vec2(e,0.)), 2.*e, hill(p-vec2(0.,e))-hill(p+vec2(0.,e))));
      float open = 1., s = .10; for (int i = 0; i < 44; i++) { open = min(open, 7.*(y+.03+sun.y*s-hill(p+sun.xz*s))/s); s *= 1.12; if (s > 14.) break; }
      float w = .35+.018*p.y, near = (hill(p+vec2(w,0.))+hill(p-vec2(w,0.))+hill(p+vec2(0.,w))+hill(p-vec2(0.,w)))*.25-y;
      gl_FragColor = vec4(y, max(dot(n,sun),0.)*smoothstep(-.15,.85,open), clamp(1.-near*3.2,.35,1.15), 1.);
    }` })));

  // h: how far up the blade; k: this blade's own shade
  const GRASS = `
    vec3 grass(vec2 p, vec4 l, float h, float k){
      vec2 a = (p-vec2(1.05,${(DESK - .12).toFixed(2)}))/vec2(1.15,.24), b = (p-vec2(-.02,${(DESK - .05).toFixed(2)}))/vec2(.60,.22); float under = (1.-.75*exp(-dot(a,a)))*(1.-.5*exp(-dot(b,b)));
      float sun = clamp(l.g*2.0, 0., 1.)*under, m = vn(p*vec2(.55,.8)+5.)*.6 + vn(p*2.1)*.4;
      vec3 dark = mix(vec3(.055,.185,.075), vec3(.10,.27,.09), k)*(.55+.6*l.b), lit = mix(vec3(.43,.62,.15), vec3(.72,.83,.32), clamp(m*.7+k*.45-.1,0.,1.));
      vec3 c = mix(dark, lit, sun*(.80+.2*h)); c *= mix(.62, 1.13, h); c += vec3(.10,.11,.03)*h*h*sun;
      return mix(c, vec3(.60,.76,.70), .24*smoothstep(13.,40.,p.y));
    }`;

  const soil = new THREE.Mesh(new THREE.PlaneGeometry(2, 1, 240, 260), mat({ side: THREE.DoubleSide,
    vertexShader: `${PLACE} uniform sampler2D land; varying vec2 g, w; void main(){ vec2 q = vec2(position.x, position.y+.5); g = place(q); w = vec2(q.x*.5+.5, q.y); gl_Position = projectionMatrix*viewMatrix*vec4(g.x, texture2D(land,w).r-.015, -g.y, 1.); }`,
    fragmentShader: `precision highp float; uniform sampler2D land; varying vec2 g, w; ${NOISE}${GRASS} void main(){ gl_FragColor = vec4(grass(g, texture2D(land,w), .30, vn(g*vec2(11.,7.))), 1.); }` }));
  soil.frustumCulled = false; scene.add(soil);

  const inst = (n, pos, idx, fill) => { const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), b = new Float32Array(n); for (let i = 0; i < n; i++) fill(a, b, i); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 1)); g.instanceCount = n; return g; }, R = Math.random;
  const lawn = new THREE.Mesh(inst(small ? 62000 : 165000, [-1, 0, 0, 1, 0, 0, -.7, .55, 0, .7, .55, 0, 0, 1, 0], [0, 1, 2, 1, 3, 2, 2, 3, 4], (a, b, i) => { a.set([R() * 2 - 1, R() ** 1.12, R(), R()], i * 4); b[i] = R(); }), mat({ side: THREE.DoubleSide,
    vertexShader: `attribute vec4 a; attribute float b; uniform float T, px; uniform sampler2D land; ${PLACE}${NOISE}${GRASS} varying vec3 c;
      void main(){
        vec2 p = place(a.xy); vec4 l = texture2D(land, vec2(a.x*.5+.5, a.y)); float d = p.y, h = position.y, r = (a.z-.5)*2.2;
        float tall = .078*(.55+.8*a.w)*(.60+.8*vn(p*1.9))*(1.+d*.010), wide = max(.0034, d*px*.92), gust = vn(vec2(p.x*.35-T*1.1, d*.35+T*.25))*1.5-.45 + .16*sin(T*3.1+b*40.);
        vec3 q = vec3(p.x, l.r-.01, -d) + vec3(position.x*wide*cos(r), h*tall, position.x*wide*sin(r));
        q.x += h*h*tall*((a.w-.5)*1.2 + .25 + gust*.7); q.z += h*h*tall*(b-.5)*1.1;
        c = grass(p, l, h, b)*(1. + .15*h*gust); gl_Position = projectionMatrix*viewMatrix*vec4(q, 1.);
      }`,
    fragmentShader: 'precision highp float; varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.); }' }));
  lawn.frustumCulled = false; lawn.renderOrder = 1; scene.add(lawn);

  // the flowers: in loose clumps, five petals each, nodding a little
  let cx = 0, cy = 0, left = 0;
  const flowers = new THREE.Mesh(inst(small ? 220 : 560, [-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 1, 3, 2], (a, b, i) => { if (left-- <= 0) { cx = R() * 2 - 1; cy = R() ** 1.3 * .80; left = R() < .35 ? 1 : 3 + R() * 11; } const s = .05 * (small ? 2.4 : 1); a.set([cx + (R() - .5) * s * 1.6, Math.min(.98, Math.max(.01, cy + (R() - .5) * s)), R(), R()], i * 4); b[i] = R(); }), mat({ side: THREE.DoubleSide, transparent: true,
    vertexShader: `attribute vec4 a; attribute float b; uniform float T; uniform sampler2D land; ${PLACE} varying vec2 u; varying float s, k;
      void main(){ vec2 p = place(a.xy); vec4 l = texture2D(land, vec2(a.x*.5+.5, a.y)); u = position.xy; k = b*6.28; s = clamp(l.g*1.8,0.,1.);
        float z = (.016+.015*a.z)*(1.+p.y*.040), t = .75+.5*a.w; if (abs(p.x) < .75 && abs(p.y-${DESK.toFixed(1)}) < .45) z = 0.;
        vec3 q = vec3(p.x+.012*sin(T*1.7+b*30.), l.r+.075+.035*b+.0016*p.y, -p.y) + z*vec3(position.x, position.y*sin(t), -position.y*cos(t)*.5+position.x*(b-.5)*.6); gl_Position = projectionMatrix*viewMatrix*vec4(q,1.); }`,
    fragmentShader: `precision highp float; varying vec2 u; varying float s, k; void main(){ float r = length(u), a = atan(u.y,u.x)+k, e = .50+.46*abs(cos(a*2.5)); float o = 1.-smoothstep(e-.14, e, r); if (o < .05) discard;
      vec3 c = mix(vec3(.60,.70,.80), vec3(1.,.995,.97), s)*(.86+.14*smoothstep(.1,.7,r)); c = mix(c, mix(vec3(.62,.60,.25), vec3(.98,.82,.25), s), 1.-smoothstep(.13,.22,r)); gl_FragColor = vec4(c, o); }` }));
  flowers.frustumCulled = false; flowers.renderOrder = 2; scene.add(flowers);

  // the clouds: far heaps low along the hills, taller ones at both sides, and blue between them. Each is piled up from round puffs, white where the light
  // reaches it and blue-grey where there's cloud above it. (premultiplied, so the soft edges have no dark line)
  const air = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), weather = new THREE.Scene(), LOOK = `vec2 t = vec2((v.x*2.-1.)*asp, (v.y*2.-1.)+lift)*${TAN.toFixed(4)};`; U.cloud.value = air.texture;
  weather.add(quad(new THREE.ShaderMaterial({ uniforms: { T: U.T, asp: U.asp, lift: U.lift }, depthTest: false, vertexShader: flat, fragmentShader: `precision highp float; varying vec2 v; uniform float T, asp, lift;
    vec2 g2(vec2 i){ vec3 p = fract(vec3(i.xyx)*vec3(.1031,.1030,.0973)); p += dot(p, p.yzx+33.33); return fract((p.xx+p.yz)*p.zy)*2.-1.; }
    float n2(vec2 p){ vec2 i = floor(p), f = p-i, u = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i),f), dot(g2(i+vec2(1,0)),f-vec2(1,0)), u.x), mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)), dot(g2(i+vec2(1,1)),f-vec2(1,1)), u.x), u.y); }
    const mat2 R = mat2(.80,.60,-.60,.80);
    // round puffs with smaller ones on them
    float puffs(vec2 p, int oct){ p += .30*vec2(n2(p*.9+vec2(T*.010,2.)), n2(p*.9+vec2(7.,T*.008))); float f = .55*n2(p*.6), a = .62; for (int i = 0; i < 6; i++) { if (i >= oct) break; float k = n2(p + float(i)*vec2(T*.010,-T*.012)); f += a*(i < 4 ? abs(k)*2.1-.42 : k); p = R*p*2.05+3.7; a *= .52; } return f; }
    float heap(float x, float at, float wide){ x = (x-at)/(wide*(asp < 1. ? 1.7 : 1.)); return exp(-x*x)*(asp < 1. ? .74 : 1.); }
    // how high the clouds stand at x (x is the same at the edges of a narrow screen as at the edges of a wide one)
    float far(float x){ return .034 + .056*heap(x,-.23,.09) + .040*heap(x,.03,.08) + .058*heap(x,.23,.08) + .05*heap(x,-.55,.12); }
    float near(float x){ return -.06 + .275*heap(x,-.45,.125) + .175*heap(x,-.30,.065) + .305*heap(x,.48,.135) + .175*heap(x,.33,.06); }
    float deep(vec2 p, float n, int oct){ float x = p.x*max(1., 1.66/asp); return n < .5 ? (far(x)-p.y)*17. + puffs(vec2(p.x+T*.0004, p.y*1.25)*21.+4.3, oct)*.95 : (near(x)-p.y)*11. + puffs(vec2(p.x+T*.0007, p.y*1.15)*12.5+19.1, oct)*1.15; }
    vec4 layer(vec4 back, vec2 p, float n){
      float d = deep(p, n, 6); if (d < 0.) return back; float over = 0., s = n < .5 ? .0045 : .0075;
      for (int i = 1; i < 6; i++) { float k = float(i); over += max(0., deep(p + vec2(-.38,.92)*s*(k*.6+k*k*.28), n, 4))*(.30+.12*k); }
      float light = exp(-over*1.05), rim = 1.-smoothstep(0., .6, d); vec3 c = mix(vec3(.60,.725,.90), vec3(1.,.998,.99), clamp(light*1.2+.08+rim*.16, 0., 1.));
      c = mix(c, vec3(.80,.90,.985), (n < .5 ? .30 : .06) + .42*smoothstep(.10,.0,p.y));      // the air in front of them, thicker low down
      float a = smoothstep(0., n < .5 ? .34 : .42, d)*(n < .5 ? .94 : 1.); return vec4(mix(back.rgb, c, a), a + back.a*(1.-a));
    }
    void main(){ ${LOOK} if (t.y < -.03) { gl_FragColor = vec4(0.); return; }
      // a few thin streaks, high up
      float h = n2(vec2(t.x*3.2+T*.002, t.y*15.)+n2(t*9.)*.5+2.) + .5*n2(vec2(t.x*9., t.y*34.)+5.); float w = smoothstep(.12,.75,h)*.17*smoothstep(.12,.20,t.y)*smoothstep(.325,.27,t.y - lift*.315); vec4 c = vec4(vec3(w), w);
      c = layer(c, t, 0.); c = layer(c, t, 1.); gl_FragColor = c; }` })));
  const sky = quad(mat({ depthWrite: false, vertexShader: flat, fragmentShader: `precision highp float; varying vec2 v; uniform float asp, lift; uniform sampler2D cloud;
    void main(){ ${LOOK} vec3 c = mix(vec3(.62,.82,.975), vec3(.23,.53,.90), smoothstep(-.02,.25,t.y)); vec4 k = texture2D(cloud, v); gl_FragColor = vec4(c*(1.-k.a) + k.rgb, 1.); }` }));
  sky.renderOrder = 3; scene.add(sky);

  const tall = 1.38, him = new THREE.Mesh(new THREE.PlaneGeometry(tall * man.image.width / man.image.height, tall), new THREE.ShaderMaterial({ uniforms: { map: { value: man } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: 'precision highp float; uniform sampler2D map; varying vec2 v; void main(){ vec4 t = texture2D(map, v); gl_FragColor = vec4(t.rgb*mix(.70, 1., smoothstep(0., .16, v.y)), t.a); }' }));
  him.renderOrder = 4; scene.add(him);

  let W = 1, H = 1, q = 1, slow = .01, wait = 30, shape = 0, turn = 0; const spot = new Float32Array(4), half = new Uint16Array(4);
  const dpr = () => Math.min(devicePixelRatio, 1.75) * q, fit = () => { out.setPixelRatio(dpr()); out.setSize(W, H, false); U.px.value = TAN / (H * dpr()); };
  const at = new THREE.Vector3(), wide = tall * man.image.width / man.image.height;
  const api = {
    // where a point of the picture of the man is on the screen, in px (u, v: 0 → 1, from its top left)
    where(u, v) { at.set((u - .5) * wide, him.position.y + (.5 - v) * tall, -DESK).project(cam); return [(at.x + 1) / 2 * W, (1 - at.y) / 2 * H]; },
    resize(w, h) {
      [W, H] = [w, h]; cam.aspect = U.asp.value = w / h; cam.updateProjectionMatrix(); fit(); air.setSize(Math.round(w * (w < 761 ? 1.4 : .85)), Math.round(h * (w < 761 ? 1.4 : .85))); turn = 0;
      U.lift.value = w < 761 ? .24 : .02; cam.projectionMatrix.elements[9] = U.lift.value; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();      // on a phone the horizon sits lower, under the folders
      if (shape !== cam.aspect) { shape = cam.aspect; out.setRenderTarget(map); out.render(survey, cam); const v = (Math.pow(DESK, -.5) - .548) / (.152 - .548); out.readRenderTargetPixels(map, 512, Math.round(v * 768), 1, 1, half); out.setRenderTarget(null); spot[0] = THREE.DataUtils.fromHalfFloat(half[0]); him.position.set(0, spot[0] + tall / 2 - .05, -DESK); }
    },
    // high: how far we still have to come down, 1 → 0
    render(dt, clock, ptr, high) {
      if (!reduce && (wait -= 1) < 0) { slow = slow * .95 + dt * .05; if (slow > .036 && q > .55) { q -= .15; slow = .012; wait = 30; fit(); } }
      U.T.value = clock; if (turn++ % 4 === 0) { out.setRenderTarget(air); out.render(weather, cam); out.setRenderTarget(null); } cam.position.set(ptr.x * .30, EYE + high * 1.6 - ptr.y * .06, 0); out.render(scene, cam);
    },
  };
  api.resize(box.clientWidth, box.clientHeight); await out.compileAsync(scene, cam); api.render(.01, 20, { x: 0, y: 0 }, 0);      // once now, so the landing doesn't wait for it
  box.prepend(canvas); return api;
}
