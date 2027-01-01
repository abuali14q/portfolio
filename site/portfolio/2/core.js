/* الأساس: راسم واحد لكل المشاهد الثلاثية، كل قسم .st له مشهد يُرسم في مكانه على الشاشة. ومعه اللغة والأصوات. */
import { THREE as G } from '../lib/three.js';
import { built } from './builders.js';
window.THREE = G;
export { G };
export const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const ql = new URLSearchParams(location.search).get('lang'); if (ql === 'en' || ql === 'ar') store('qLang', ql);
export const S = { L: (ql || store('qLang')) === 'en' ? 1 : 0, snd: store('q2snd') !== 'off', open: () => { } };
export const tx = a => a[S.L], name = p => p.t[S.L].split(' — ')[0], RED = 0xd4121f, save = store;
export const loadScript = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL(u, import.meta.url); s.onload = ok; s.onerror = no; document.head.append(s); });

/* ---------- renderer shared by every stage ---------- */
export let R = null;
try { R = new G.WebGLRenderer({ canvas: $('#gl'), antialias: !touch, alpha: true }); } catch { document.body.classList.add('no3d'); }
if (R) { R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 1.5)); R.shadowMap.enabled = true; R.shadowMap.type = G.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = G.LinearToneMapping; R.setClearColor(0, 0); }
// soft studio light for reflections: two strips and a ceiling
export const env = R && (() => { const s = new G.Scene(), add = (c, k, w, h, x, y, z) => { const m = new G.Mesh(new G.PlaneGeometry(w, h), new G.MeshBasicMaterial({ color: new G.Color(c).multiplyScalar(k), side: G.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = new G.Color(0x8b8b8d); add(0xffffff, 3.2, 8, 4, 0, 6, 2); add(0xfff6ea, 2.6, 2, 7, 6, 1, 4); add(0xf1f5ff, 2.2, 2, 7, -6, 1, 3); const p = new G.PMREMGenerator(R), t = p.fromScene(s, .05).texture; p.dispose(); return t; })();
// a phone short of memory can drop the 3D picture: start the page again, once a minute at most
$('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); const t = Date.now(); if (t - +(store('q2lost') || 0) > 6e4) { store('q2lost', t); location.reload(); } });
const stages = []; let dirty = 3;
export const shadows = () => { dirty = 3; };
export function stage(el, o) { o.el = el; o.seen = false; o.w = o.h = 0; if (R) { o.scene.environment ??= env; stages.push(o); } return o; }
export const ray = new G.Raycaster(), v2 = new G.Vector2();
export const aim = (st, e) => { const r = st.el.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, st.cam); return ray; };
// place an HTML button over a 3D box so that keyboards and screen readers reach the same thing
const q = new G.Vector3();
export function over(st, btn, b) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { q.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(st.cam); const x = (q.x + 1) / 2 * st.w, y = (1 - q.y) / 2 * st.h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } btn.style.cssText = `transform:translate(${x0 | 0}px,${y0 | 0}px);width:${x1 - x0 | 0}px;height:${y1 - y0 | 0}px`; return [x0, y0, x1, y1]; }
let W = 0, H = 0, last = performance.now(), slow = 0, n = 0; export const pause = { on: false };
if (R) R.setAnimationLoop(now => {
  const real = (now - last) / 1000, dt = Math.min(.05, real); last = now; if (pause.on) return;
  const c = R.domElement, w = c.clientWidth, h = c.clientHeight; if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); dirty = 3; }
  R.setScissorTest(false); R.clear(); R.setScissorTest(true);
  for (const s of stages) { const r = s.el.getBoundingClientRect(), vis = r.bottom > 1 && r.top < innerHeight - 1 && r.width > 0; if (vis !== s.seen) { s.seen = vis; s.show?.(vis); if (vis) dirty = 3; } if (!vis) continue;
    if (s.w !== r.width || s.h !== r.height) { s.w = r.width; s.h = r.height; s.cam.aspect = s.w / s.h; s.size?.(); s.cam.updateProjectionMatrix(); dirty = 3; }
    s.tick?.(dt, now / 1000, r); if (s.live || dirty) R.shadowMap.needsUpdate = true;
    R.setViewport(r.left, h - r.bottom, r.width, r.height); R.setScissor(r.left, h - r.bottom, r.width, r.height); R.render(s.scene, s.cam); }
  if (dirty) dirty--; if (real < .4) { n++; if (real > .03) slow++; if (n === 80) { const k = R.getPixelRatio(); if (slow > 45 && k > .8) { R.setPixelRatio(Math.max(.8, k - .3)); W = 0; } n = slow = 0; } }
});

/* ---------- small canvases and textures ---------- */
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f?.(x, w, h); return c; };
export const tex = (c, srgb = true) => { const t = new G.CanvasTexture(c); if (srgb) t.colorSpace = G.SRGBColorSpace; t.anisotropy = 8; return t; };
export const font = (px, w = 400) => `${w} ${px}px R,sans-serif`;
export const wood = (w, h, dark, light, seed = 7) => canvas(w, h, x => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = dark; x.fillRect(0, 0, w, h); x.strokeStyle = light; for (let i = 0; i < h * 1.5; i++) { const y = r() * h, l = w * (.15 + r() * .7), a = r() * w, b = (r() - .5) * 16; x.globalAlpha = .02 + r() * .1; x.lineWidth = .6 + r() * 2.6; x.beginPath(); x.moveTo(a - l / 2, y); x.bezierCurveTo(a - l / 6, y + b, a + l / 6, y - b, a + l / 2, y); x.stroke(); } x.globalAlpha = 1; });
export const std = (color, o) => new G.MeshStandardMaterial({ color, roughness: .8, envMapIntensity: .32, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new G.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };

/* ---------- the models ---------- */
const TINT = { glass: 0xa9b1b6, water: 0xb9cdd4, grass: 0xd6dbd2, tree: 0xc9d1c6, flag: 0x3d7a52, red: 0xd4121f, wood: 0xcbb9a3, bronze: 0x8d7a66, mud: 0xe2d8ca, road: 0x9c9c9e, gold: 0xd9c3a0, base: 0xe4e4e2, concrete: 0xe9e9e7, lamp: 0xfff3df, person: 0x2a2a2c };
const LIT = { glass: [0xffc98a, 0, .9], water: [0x4f8fa8, 0, .35], lamp: [0xffb45e, .25, 1.5], red: [0xd4121f, 0, .75] };
let hotel = null;
// iPhones before iOS 16.4 cannot unpack gzip by themselves
export const unpack = self.DecompressionStream ? Promise.resolve() : import('./lib/gunzip.js');
export const ready = Promise.all([unpack, loadScript('../js/real.js'), loadScript('../js/models.js')]);
export async function model(id, onKeys) {
  await ready; const mats = {}, mat = k => mats[k] ??= std(TINT[k] ?? 0xf4f4f2, { roughness: k === 'water' ? .15 : .72, emissive: LIT[k]?.[0] ?? 0, emissiveIntensity: LIT[k]?.[1] ?? 0, userData: { lit: LIT[k] }, side: G.DoubleSide });
  const line = new G.LineBasicMaterial({ color: 0xf3f3f1, transparent: true, opacity: 0, depthWrite: false }), g = new G.Group();
  if (id === 'd9') { const { plain } = await import('./full.js'); hotel ??= plain('d9-white'); const { u, list } = await hotel; for (const [key, geo, edge] of list) { const m = mesh(geo, mat(key)); m.castShadow = key !== 'glass'; if (edge) m.add(new G.LineSegments(edge, line)); m.scale.setScalar(1 / u); g.add(m); } }
  else if (built[id]) built[id]((geo, key) => { const m = mesh(geo, mat(key)); g.add(m, new G.LineSegments(new G.EdgesGeometry(geo, 30), line)); });
  else { if (HEAVY.includes(id)) await real().load(id); const b = window.buildModel ? window.buildModel(id, line, mat('white')) : buildModel(id, line, mat('white')); b.meshes.forEach(m => m.material = mat(m.userData.key)); g.add(b.g); }
  const wrap = new G.Group(); wrap.add(g); const box = new G.Box3().setFromObject(g), c = box.getCenter(new G.Vector3()); g.position.set(-c.x, -box.min.y, -c.z); return { wrap, mats, line, size: box.getSize(new G.Vector3()) };
}
const real = () => window.real, HEAVY = ['jish', 'madar', 'theater', 'mosque', 'midan', 'community'];
// 0 = printed white model under a lamp, 1 = glowing blueprint
export function blueprint(m, k) { for (const key in m.mats) { const a = m.mats[key]; a.userData.c ??= a.color.clone(); a.color.copy(a.userData.c).lerp(DARK, k * .88); const l = a.userData.lit; if (l) a.emissiveIntensity = l[1] + (l[2] - l[1]) * k; } m.line.opacity = k * .5; m.line.visible = k > .02; }
const DARK = new G.Color(0x17171a);
export const POSE = { d9: -2.2, rail: 0, jish: -.2, madar: .5, mosque: .55, theater: .25, shurfa: .62, midan: .5, community: .35, minaret: .62 };

/* ---------- sounds: made in the browser, no files ---------- */
let ac = null, noise = null;
let heard = 0; const on = () => { if (!S.snd || navigator.userActivation?.hasBeenActive === false) return null; heard = performance.now(); try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; } catch { return null; } };
const hiss = (f, q, len, vol, to = f) => { const a = on(); if (!a) return; const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .15); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + len); };
const knock = (f, len, vol) => { const a = on(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len); };
export const play = { door() { hiss(240, 5, 1.5, .1, 130); knock(70, .3, .18); setTimeout(() => knock(58, .35, .14), 1100); }, tap() { hiss(2600, 3, .04, .1); knock(420, .05, .06); }, paper() { hiss(3200, .8, .28, .05, 1500); }, pencil() { hiss(3900, 2, .07, .022); }, wood(v = .1) { knock(150 + Math.random() * 90, .09, v); hiss(900, 2, .03, v * .5); }, roll() { hiss(700, 1.5, 1.2, .05, 380); }, good() { knock(190, .06, .12); hiss(1900, 2, .05, .05); setTimeout(() => { knock(240, .07, .12); hiss(2300, 2, .05, .05); }, 90); },
  swish(v = .03) { const t = performance.now(); if (t - sw < 320) return; sw = t; hiss(420, .9, .42, v, 1300); }, click() { hiss(3600, 4, .025, .2); knock(240, .04, .16); setTimeout(() => hiss(2400, 4, .02, .09), 45); }, knob() { for (let i = 0; i < 4; i++) setTimeout(() => hiss(2900, 6, .018, .1), i * 45); }, tick() { const t = performance.now(); if (t - tk < 55) return; tk = t; hiss(3000, 7, .016, .08); }, brake(v) { hiss(1500, 1.2, .3, v, 700); }, land() { hiss(1200, 1, .35, .12, 500); knock(64, .22, .2); }, swap() { hiss(260, 1, .7, .12, 1100); }, stop() { knock(90, .12, .12); hiss(900, 2, .08, .05); } }; let sw = 0, tk = 0;
document.addEventListener('click', e => { if (performance.now() - heard > 90 && e.target.closest?.('button,a,summary')) play.tap(); }); // any button without a sound of its own still clicks
