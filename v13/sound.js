// V12 · sound: quiet music for the way down, the wind as we fly, a tap when a card opens, and Pabo's voice. All but the voice is made here, note by note.
// The music and the wind are on from the first click or key (browsers allow nothing sooner), until their button turns them off. Pabo speaks when he's clicked. It goes quiet in a case study, and when the tab is away.
const hz = (n) => 440 * 2 ** ((n - 69) / 12), pick = (a) => a[Math.floor(Math.random() * a.length)];
const BEAT = 60 / 76, BAR = BEAT * 4, SWING = .59;      // slow, and the second half of each beat comes a little late
// eight bars, then round again: a bass note and what the electric piano plays over it
const CHORDS = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 53, 57, 60, 64], [36, 52, 55, 59, 62], [41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [45, 55, 60, 64, 71], [43, 53, 57, 60, 64]], NOTES = [69, 72, 74, 76, 79, 81];
const noise = (ctx, s, shape = () => 1) => { const b = ctx.createBuffer(2, ctx.sampleRate * s, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); } return b; };
const gain = (ctx, v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }, filter = (ctx, type, f, Q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = Q; b.connect(to); return b; };

// the room: everything goes through it, and some of it echoes
export function room(ctx) {
  const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 6; limit.connect(ctx.destination);
  const hall = ctx.createConvolver(); hall.buffer = noise(ctx, 3.6, (t) => (1 - t) ** 3.2); const wet = gain(ctx, .5, limit); hall.connect(wet);
  // the music's on an old tape: nothing bright in it, and its pitch drifts a hair
  const tape = ctx.createDelay(.1), dark = filter(ctx, 'lowpass', 2900, .3, tape); tape.delayTime.value = .02; const duck = gain(ctx, 1, limit); duck.connect(gain(ctx, .22, hall)); tape.connect(duck); for (const [f, by] of [[.43, .0011], [3.1, .00007]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain(ctx, by, tape.delayTime)); o.start(); }
  const music = gain(ctx, 0, dark), pabo = gain(ctx, .42, limit); pabo.connect(gain(ctx, .035, hall)); const echo = ctx.createDelay(2), back = gain(ctx, .3, echo); echo.delayTime.value = BEAT * .75; echo.connect(back); echo.connect(gain(ctx, .35, music));
  const air = gain(ctx, 1, limit); air.connect(gain(ctx, .10, hall)); return { ctx, music, duck, pabo, echo, air, grit: noise(ctx, .5) };
}
// the wind as he flies: deep and round, with no hiss in it (hiss is leaves, not air). The faster, the fuller; it swells slowly, dies away slower, and wanders a little in pitch and from side to side
const deep = (ctx, s) => {      // each moment stays close to the one before, which leaves only the low part of the noise. Its end melts into its start, so the loop can't be heard
  const rate = ctx.sampleRate, n = s * rate, over = rate, b = ctx.createBuffer(2, n, rate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), a = new Float32Array(n + over); let v = 0; for (let i = 0; i < a.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; a[i] = v * 3.5; } for (let i = 0; i < n; i++) { const k = i / over; d[i] = k < 1 ? a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k) : a[i]; } } return b;
};
export function wind({ ctx, air }) {
  const s = ctx.createBufferSource(), sway = ctx.createStereoPanner(), loud = gain(ctx, 0, sway), soft = filter(ctx, 'lowpass', 700, .3, filter(ctx, 'lowpass', 700, .3, loud)), body = filter(ctx, 'lowpass', 180, .4, gain(ctx, .55, soft)), tone = filter(ctx, 'bandpass', 300, 1.6, gain(ctx, 1.5, soft));
  s.buffer = deep(ctx, 9); s.loop = true; s.connect(body); s.connect(tone); sway.connect(air); s.start();
  for (const [f, by, to] of [[.13, .22, sway.pan], [.31, 45, tone.frequency], [.19, 30, tone.frequency]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain(ctx, by, to)); o.start(); }
  // v: 0 to 1. down: is he going down? Then it's a little lower
  return (v, down, t = ctx.currentTime) => { const k = v * v * (3 - 2 * v), to = (p, x, s) => { p.cancelScheduledValues(t); p.setTargetAtTime(x, t, s); }; to(loud.gain, k * .19, v > .02 ? .28 : .55); to(body.frequency, 150 + k * 130, .4); to(tone.frequency, (down ? 250 : 290) + k * 190, .4); };
}
// one bar of it: lofi. An electric piano, a round bass, a drum kit under a blanket, a note or two of a tune, and a few ticks of dust. Nobody plays it quite the same twice
export function bar({ ctx, music, echo, grit }, n, at) {
  const [low, ...chord] = CHORDS[n % CHORDS.length], when = (b) => at + (Math.floor(b) + (b % 1 ? SWING : 0)) * BEAT + Math.random() * .012;
  const note = (f, t, v, d, rise, to, type = 'sine') => { const o = ctx.createOscillator(), g = gain(ctx, 0, to); o.type = type; o.frequency.value = f; o.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .05); return o; };
  const keys = (k, t, v, d, to = music) => { note(hz(k), t, v, d, .012, to); note(hz(k) * 1.003, t, v * .5, d * .8, .02, to, 'triangle'); note(hz(k) * 2, t, v * .16, d * .4, .006, to); };
  const brush = (t, v, d, type, f) => { const b = ctx.createBufferSource(), g = gain(ctx, 0, filter(ctx, type, f, .7, music)); b.buffer = grit; b.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); b.start(t, Math.random() * .2, d + .02); };
  // the chord, rolled from the bottom up, and sometimes again, softer
  chord.forEach((k, i) => keys(k, when(0) + i * .022, .050, BAR * .95)); if (Math.random() < .6) chord.slice(1).forEach((k, i) => keys(k, when(2.5) + i * .018, .026, BEAT * 1.6));
  note(hz(low), when(0), .15, BEAT * 2.2, .03, music); note(hz(low), when(2.5), .10, BEAT * 1.3, .03, music);
  // the drums wait two bars, and every eighth bar they sit out
  if (n > 1 && n % 8 !== 7) {
    for (const [b, v] of [[0, .20], [2.5, .14]]) { const t = when(b), o = note(105, t, v, .26, .004, music); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(46, t + .09); }
    for (const b of [1, 3]) { brush(when(b) + .012, .11, .16, 'bandpass', 1500); note(190, when(b) + .012, .022, .09, .003, music, 'triangle'); }
    for (let b = 0; b < 4; b += .5) if (b % 1 === 0 || Math.random() < .7) brush(when(b), b % 1 ? .024 : .04, .045, 'highpass', 3200);
  }
  if (n > 3 && Math.random() < .55) { let b = pick([.5, 1, 1.5]), k = Math.floor(Math.random() * NOTES.length); for (let i = pick([1, 2, 3]); i-- && b < 4; b += pick([.5, 1])) { const t = when(b), g = gain(ctx, 1, music); g.connect(echo); keys(NOTES[k], t, .026, BEAT * 1.8, g); k = Math.min(NOTES.length - 1, Math.max(0, k + pick([-2, -1, 1]))); } }
  for (let i = 0; i < 4; i++) brush(at + Math.random() * BAR, .005 + Math.random() * .010, .006, 'bandpass', 1700);
}
// Pabo's voice is real cats, from Wikimedia Commons: a Siamese, by freemaster2 (meow-2, CC0), a spare by Tsester (meow-1, CC0), and the purr of Whiskers, by Adam Cuerden and X! (public domain).
// what he says: the recording, how fast it's played (faster is a smaller cat), how loud, and how much of it (seconds)
const SAYS = { meow: ['meow-2', 1.4, .72], ask: ['meow-2', 1.62, .64], chirp: ['meow-2', 1.95, .6, .62], purr: ['purr', 1, 1.1] }, files = {}, heard = {};
const file = (n) => (files[n] ||= fetch(new URL(`./assets/pabo/${n}.m4a`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); }).catch((e) => { delete files[n]; throw e; }));
// (he's about, so have them ready)
export const listen = () => { for (const n of new Set(Object.values(SAYS).map(([n]) => n))) file(n).catch(() => {}); };
export async function voice({ ctx, pabo, duck }, name, level = 1) {
  const [n, speed, loud, most] = Array.isArray(name) ? name : SAYS[name] || SAYS.meow, b = (heard[n] ||= await ctx.decodeAudioData((await file(n)).slice(0))), s = ctx.createBufferSource(), g = gain(ctx, loud * level, pabo), at = ctx.currentTime + .02, rate = speed * (.98 + Math.random() * .04), long = (most || b.duration) / rate;
  s.buffer = b; s.playbackRate.value = rate; s.connect(g); if (most) { g.gain.setValueAtTime(loud * level, at + long - .14); g.gain.linearRampToValueAtTime(0, at + long); } s.start(at); s.stop(at + long + .02);
  duck.gain.cancelScheduledValues(at); duck.gain.setTargetAtTime(.3, at - .02, .04); duck.gain.setTargetAtTime(1, at + long, .35); return s;      // the music steps back while he speaks
}

// a soft tap, like a fingertip on wood: a small round knock that drops in pitch, and the faintest touch at the start of it
export function knock({ ctx, air }, at = ctx.currentTime + .005) {
  const o = ctx.createOscillator(), g = gain(ctx, 0, air), s = ctx.createBufferSource(), e = gain(ctx, 0, filter(ctx, 'lowpass', 1800, .3, air));
  o.frequency.setValueAtTime(430, at); o.frequency.exponentialRampToValueAtTime(190, at + .05); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.11, at + .003); g.gain.exponentialRampToValueAtTime(.0001, at + .11); o.connect(g); o.start(at); o.stop(at + .13);
  s.buffer = noise(ctx, .03); e.gain.setValueAtTime(.03, at); e.gain.exponentialRampToValueAtTime(.0001, at + .018); s.connect(e); s.start(at);
}

// the cards, as they form. Each has its own note, and together they're a chord the music is at home with. 'pop': out of its icon, a bubble of a sound that goes up. 'tuck': back into it, going down. 'land': into its place, a felt thud with the note ringing softly after
const CARD = [67, 72, 76];
export function form({ ctx, air }, what, i, at = ctx.currentTime + .005) {
  const f = hz(CARD[i % 3]), soft = filter(ctx, 'lowpass', 1600, .3, air);
  const note = (a, b, bend, v, rise, d) => { const o = ctx.createOscillator(), g = gain(ctx, 0, soft); o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + bend); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + rise); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); o.start(at); o.stop(at + d + .02); };
  if (what === 'pop') note(f * .55, f, .07, .07, .012, .20); else if (what === 'tuck') note(f, f * .5, .09, .045, .012, .16); else { note(150, 82, .06, .09, .005, .15); note(f, f, .01, .034, .012, .9); note(f * 2, f * 2, .01, .007, .008, .4); }
}

// the music steps back a little for a moment, so a small sound isn't lost in it
const under = ({ duck }, at, long, to = .72) => { const g = duck.gain; g.cancelScheduledValues(at); g.setTargetAtTime(to, at, .02); g.setTargetAtTime(1, at + long, .22); };
// the pointer's over something: a fingertip on a glass. Things in a row go up a step each
const STEPS = [72, 74, 76, 79, 81];
export function brush(R, i = 0, at = R.ctx.currentTime + .005) {
  const { ctx, air } = R, f = hz(STEPS[i % 5]), soft = filter(ctx, 'lowpass', 3600, .3, air); under(R, at, .12);
  for (const [m, v, d] of [[1, .050, .24], [2, .016, .12], [4, .006, .04]]) { const o = ctx.createOscillator(), g = gain(ctx, 0, soft); o.frequency.value = f * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); o.start(at); o.stop(at + d + .02); }
}
// over the glass buttons, in the sky and on the ground, it's a drop falling into water: a small, low 'plip', and the round bubble that closes up behind it, its pitch bending up as it does; then a smaller one after it. Each button's a little higher than the one before
const WATER = [55, 57, 60, 62, 64];
export function drop(R, i = 0, at = R.ctx.currentTime + .005) {
  const { ctx } = R, f = hz(WATER[i % 5]) * (.98 + Math.random() * .04), wet = filter(ctx, 'lowpass', 1500, 1.1, gain(ctx, 1, R.air)); under(R, at, .22, .68);
  const bubble = (t, a, b, bend, v, d) => { const o = ctx.createOscillator(), g = gain(ctx, 0, wet); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + bend); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); o.start(t); o.stop(t + d + .02); };
  bubble(at, f * 1.7, f * .8, .028, .034, .05); bubble(at + .024, f * .85, f * 2.1, .075, .125, .32); bubble(at + .125, f * 1.5, f * 3, .05, .050, .17);
}
// the pointer's over a card, and things come out of it: a breath of air as the phone rises, then each thing as it pops out, from its own side, a step higher every time. Coins ring, what's from the cafe knocks like a cup, the clothes rustle
const OUT = { wealth: [79, 83, 86, 91], cafe: [67, 72, 74, 79], zee: [72, 76, 79, 84] };
export function burst(R, id, sides, at = R.ctx.currentTime + .005) {
  const { ctx, grit } = R, air = gain(ctx, { wealth: 1.6, cafe: 1.75 }[id] || 1.35, R.air), notes = OUT[id] || OUT.zee; under(R, at, .36, .62);
  const hush = (t, v, rise, d, from, to, out) => { const b = ctx.createBufferSource(), g = gain(ctx, 0, out), f = filter(ctx, 'bandpass', from, .8, g); b.buffer = grit; b.connect(f); f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + rise + d * .4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + rise + d); b.start(t, Math.random() * .1, .38); };
  hush(at, .030, .10, .24, 320, 950, air);
  sides.forEach((side, i) => {
    const t = at + .045 + i * .055, pan = ctx.createStereoPanner(), soft = filter(ctx, 'lowpass', 5200, .3, pan), f = hz(notes[i % 4]) * (.997 + Math.random() * .006); pan.pan.value = Math.max(-.7, Math.min(.7, side)); pan.connect(air);
    const note = (a, b, v, d, rise = .004) => { const o = ctx.createOscillator(), g = gain(ctx, 0, soft); o.frequency.setValueAtTime(a, t); if (a !== b) o.frequency.exponentialRampToValueAtTime(b, t + .045); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); o.start(t); o.stop(t + d + .02); };
    note(f * .25, f * .5, .040, .09, .008);      // (the pop itself)
    if (id === 'wealth') { note(f, f, .026, .42); note(f * 2.76, f * 2.76, .009, .16); note(f * 1.006, f * 1.006, .012, .30); }
    else if (id === 'cafe') { note(f * 1.08, f, .040, .15); note(f * 2.4, f * 2.4, .012, .05); }
    else { note(f, f, .022, .20, .012); hush(t, .036, .02, .09, 1900, 3400, soft); }
  });
}
// and they go back in
export function gather({ ctx, air }, at = ctx.currentTime + .005) { const o = ctx.createOscillator(), g = gain(ctx, 0, filter(ctx, 'lowpass', 1800, .3, air)); o.frequency.setValueAtTime(hz(72), at); o.frequency.exponentialRampToValueAtTime(hz(60), at + .11); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.026, at + .015); g.gain.exponentialRampToValueAtTime(.0001, at + .18); o.connect(g); o.start(at); o.stop(at + .2); }

// the script, as it's written: a brush over paper, for as long as it takes
export function ink(R, letters, pace = 1, at = R.ctx.currentTime + .005) {
  const { ctx, grit } = R, air = gain(ctx, 1.5, R.air), long = (letters * .05 + .6) / pace; under(R, at, long, .7);
  const b = ctx.createBufferSource(), g = gain(ctx, 0, air), p = filter(ctx, 'bandpass', 900, .7, g); b.buffer = grit; b.loop = true; b.connect(p); p.frequency.setValueAtTime(900, at); p.frequency.exponentialRampToValueAtTime(2300, at + long); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.020, at + .12); g.gain.setTargetAtTime(0, at + long * .6, long * .16); b.start(at); b.stop(at + long * 1.6);
}

// a hand going through the cloud letters: soft air, folding round it. Mostly low and round, a little breath over it, and never quite even; it comes up slowly, goes on for a moment after the hand has gone, and is heard from where the hand is
let puff = null;
export function through(R, v, side = 0, t = R.ctx.currentTime) {
  const { ctx } = R; if (puff?.ctx !== ctx) {
    const s = ctx.createBufferSource(), pan = ctx.createStereoPanner(), all = gain(ctx, 0, pan), uneven = gain(ctx, .8, all), body = filter(ctx, 'lowpass', 260, .5, gain(ctx, 1, uneven)), breath = filter(ctx, 'bandpass', 1100, .5, gain(ctx, .10, uneven)); pan.connect(R.air);
    s.buffer = noise(ctx, 5); s.loop = true; s.connect(filter(ctx, 'highpass', 90, .4, body)); s.connect(breath);
    for (const [f, d] of [[2.3, .16], [3.7, .11]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain(ctx, d, uneven.gain)); o.start(t); }      // (the billows it goes through)
    s.start(t); puff = { ctx, g: all.gain, f: body.frequency, b: breath.frequency, p: pan.pan };
  }
  const { g, f, b, p } = puff; for (const a of [g, f, b, p]) a.cancelScheduledValues(t); g.setTargetAtTime(.018 + .046 * v ** .8, t, .14); g.setTargetAtTime(0, t + .09, .30); f.setTargetAtTime(240 + 420 * v, t, .12); f.setTargetAtTime(200, t + .09, .35); b.setTargetAtTime(900 + 700 * v, t, .15); p.setTargetAtTime(side * .5, t, .1);
}

// she jumps on her egg: a soft push that goes up, and a low, round landing on something that gives
export function spring({ ctx, air }, what, at = ctx.currentTime + .005) {
  const soft = filter(ctx, 'lowpass', 900, .3, air), note = (a, b, bend, v, rise, d) => { const o = ctx.createOscillator(), g = gain(ctx, 0, soft); o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + bend); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + rise); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); o.start(at); o.stop(at + d + .02); };
  if (what === 'up') note(150, 330, .16, .05, .03, .26); else { note(140, 68, .09, .10, .006, .24); note(260, 170, .12, .02, .01, .2); }
}

let R = null, on = false, n = 0, next = 0, timer = 0; const open = () => { R ||= room(new (window.AudioContext || window.webkitAudioContext)()); if (R.ctx.state !== 'running') R.ctx.resume(); return R; };
// Pabo, by himself, whether or not there's music: it's he who was clicked
let said = null; export const meow = async (name, level) => { try { const now = await voice(open(), name, level); try { said?.stop(); } catch {} said = now; } catch (e) { console.warn('V12: no sound', e); } };
// and while he's petted he purrs, for as long as it goes on. That's only with the sound on: nobody clicked
let hum = null, wanted = false; export const purring = (yes) => {
  yes = yes && on; if (yes === wanted) return; wanted = yes;
  if (!yes) { if (hum) { const { s, g, ctx } = hum, t = ctx.currentTime; hum = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .16); s.stop(t + 1); } return; }
  const { ctx, pabo } = open(); file('purr').then(async (data) => { const b = (heard.purr ||= await ctx.decodeAudioData(data.slice(0))); if (!wanted || hum) return; const s = ctx.createBufferSource(), g = gain(ctx, 0, pabo); s.buffer = b; s.loop = true; s.connect(g); g.gain.setTargetAtTime(.85, ctx.currentTime, .22); s.start(); hum = { s, g, ctx }; }).catch((e) => console.warn('V13: no purr', e));
};
export const playing = () => on;
// a card forms (see form), and a card's been clicked and its case study is opening
export const forms = (what, i) => { if (on && R) form(R, what, i); };
export const hop = (what) => { if (on && R) spring(R, what); };
export const writes = (letters, pace) => { if (on && R) ink(R, letters, pace); };
export const brushes = (v, side) => { if (on && R) through(R, v, side); };
export const tap = () => { if (on && R) knock(R); };

// "CLICK FOR", or "TAP FOR", in the same small pixels as the button's own word: it stands in front of it until there's sound. Each letter is seven rows, five dots across
const DOTS = { C: [14, 17, 16, 16, 16, 17, 14], L: [16, 16, 16, 16, 16, 16, 31], I: [14, 4, 4, 4, 4, 4, 14], K: [17, 18, 20, 24, 20, 18, 17], F: [31, 16, 16, 30, 16, 16, 16], O: [14, 17, 17, 17, 17, 17, 14], R: [30, 17, 17, 30, 20, 18, 17], T: [31, 4, 4, 4, 4, 4, 4], A: [14, 17, 17, 31, 17, 17, 17], P: [30, 17, 17, 30, 16, 16, 16], ' ': [0, 0, 0, 0, 0, 0, 0] };
const cue = (text) => { let d = '', x = 0; for (const c of text) { DOTS[c].forEach((row, y) => { for (let i = 0; i < 5; i++) if (row >> (4 - i) & 1) d += `M${x + i} ${y + 1}h1v1h-1z`; }); x += c === ' ' ? 4 : 6; } return `<svg class="sound__cue" viewBox="0 0 ${x} 9" width="${x * 1.5}" height="13.5" aria-hidden="true"><path d="${d}"/></svg>`; };

const button = document.querySelector('.sound'), drawer = document.querySelector('.drawer');
if (button && (window.AudioContext || window.webkitAudioContext)) {
  const fade = (to, s) => { const g = R.music.gain, t = R.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, s / 3); }, level = () => (on && drawer?.hidden !== false ? .62 : 0);
  const ahead = () => { if (next < R.ctx.currentTime) next = R.ctx.currentTime + .08; while (next < R.ctx.currentTime + 2.5) { bar(R, n++, next); next += BAR; } };
  // how fast we're going, in screens a second. A moment with no scroll, and it dies down
  let blow = null, at = 0, y = scrollY, calm = 0, v = 0; const fly = (to, down) => { if (R && blow) blow(to, down); };
  addEventListener('scroll', () => {
    const t = performance.now(), by = scrollY - y, s = Math.min(.1, Math.max(.008, (t - at) / 1000)); at = t; y = scrollY; if (!on || drawer?.hidden === false || Math.abs(by) > innerHeight * 1.5) return;
    v += (Math.min(1, Math.abs(by) / innerHeight / s / 4) - v) * .12; fly(v, by > 0); clearTimeout(calm); calm = setTimeout(() => { v = 0; fly(0, by > 0); }, 140);
  }, { passive: true });
  // over the glass buttons and the cards, with a mouse. Once as it comes onto one, and never two in a hurry
  let over = null, last = 0;
  addEventListener('pointerover', (e) => {
    const it = e.pointerType === 'mouse' && e.target.closest?.(':is(a, button).glass, .deck.is-ready .card'); if (it === over) return; const left = over; over = it;
    if (!it && left && on && R && left.querySelector('.card__out')) gather(R); if (!it || !on || !R || performance.now() - last < 90) return;
    last = performance.now(); const things = [...it.querySelectorAll('.card__out i')]; if (things.length) { burst(R, it.dataset.case, things.map((n) => parseFloat(getComputedStyle(n).getPropertyValue('--x')) / 65)); return; }
    const row = it.closest('ul, nav, .deck, .dock') || it.parentElement; (it.closest('.ground, .talks') ? drop : brush)(R, Math.max(0, [...row.querySelectorAll('.glass, .card')].indexOf(it)));
  }, { passive: true });
  // one gust, for what moves without a scroll: a case study's card flying up to us, and back
  const gust = (size, down, s = .32) => { if (!on || !blow) return; fly(size, down); clearTimeout(calm); calm = setTimeout(() => fly(0, down), s * 1000); };
  const set = (now) => { on = now; button.setAttribute('aria-pressed', on); if (!on) fly(0); if (on) { open(); blow ||= wind(R); ahead(); gust(.6, false, .7); clearInterval(timer); timer = setInterval(ahead, 1000); } else clearInterval(timer); fade(level(), on ? 2.2 : .5); };
  // it's on every time the site is opened; the button turns it off for as long as it stays open. Browsers keep a page quiet until it's been clicked, tapped or typed at, so it starts with the first of those, whatever it's on; or right away, where that's allowed
  const FIRST = ['pointerdown', 'pointerup', 'keydown', 'click'];
  let waiting = true, woke = 0;
  const wake = (e) => { if (!waiting || document.hidden || (e && navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; waiting = false; FIRST.forEach((n) => removeEventListener(n, wake, true)); if (e && button.contains(e.target)) woke = performance.now(); button.classList.remove('is-waiting'); button.setAttribute('aria-label', 'Sound'); set(true); };
  {
    const touch = matchMedia('(hover: none)').matches; button.insertAdjacentHTML('afterbegin', cue(touch ? 'TAP FOR ' : 'CLICK FOR ')); button.classList.add('is-waiting'); button.setAttribute('aria-label', `${touch ? 'Tap' : 'Click'} anywhere for sound`);      // (nothing says it's on until it is)
    FIRST.forEach((n) => addEventListener(n, wake, true));
    try { const { ctx } = open(), go = () => ctx.state === 'running' && wake(); ctx.addEventListener('statechange', go); document.addEventListener('visibilitychange', () => { if (waiting && !document.hidden) { ctx.resume(); go(); } }); go(); } catch (e) { console.warn('V12: no sound', e); }
  }
  // (if that first click was on this very button, it has just started the sound, so it doesn't also turn it off)
  button.addEventListener('click', () => { if (woke && performance.now() - woke < 800) { woke = 0; return; } set(!on); }); button.hidden = false;
  if (drawer) new MutationObserver(() => { if (!R) return; fade(level(), 1.2); gust(.5, drawer.hidden, .5); }).observe(drawer, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', () => { if (!R) return; if (document.hidden) R.ctx.suspend(); else if (on) R.ctx.resume(); });
}
