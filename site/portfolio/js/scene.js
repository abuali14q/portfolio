/* مشهد الجزيئات: حقل واحد ثابت خلف الصفحة يتحول من شكل إلى شكل مع النزول.
   window.site (من index.html) يحدد المشهد الحالي في site.cur = {key, el}
   key: hero · p:<project id> · waves · x:<shape> · dust · logo */
(() => {
  const G = window.THREE, site = window.site, cv = document.getElementById('field');
  if (!G || !site || !cv) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
  const phone = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const N0 = phone ? 50000 : 90000, N = phone ? 50000 : 100000; // N0 points for every shape, N for the hotel facade (28000 on phones)
  let R;
  try { R = new G.WebGLRenderer({ canvas: cv, antialias: !phone, alpha: true }); } catch { return; }
  let ratio = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5);
  R.setPixelRatio(ratio);
  const scene = new G.Scene(), cam = new G.Camera();
  const rnd = Math.random;

  /* ---------- sampling: turn geometry into points along edges (bright) and surfaces (soft) ---------- */
  const pick = (A, r) => { let lo = 0, hi = A.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; A[m][0] < r ? lo = m + 1 : hi = m; } return A[lo]; };
  // the points a shape does not need sit unseen on top of its others
  const pad = (o, k = N0) => { for (let i = k; i < N; i++) { for (let d = 0; d < 3; d++) o[i * 4 + d] = o[(i % k) * 4 + d]; o[i * 4 + 3] = 0; } return o; };
  function sample(parts, n = N0, soft = .24, solid = true) {
    if (solid) soft = Math.max(soft, .42);
    const E = [], S = []; let et = 0, st = 0;
    const box = new G.Box3(), a = new G.Vector3(), b = new G.Vector3(), c = new G.Vector3(), u = new G.Vector3(), v = new G.Vector3();
    for (const [geo, iso, gain = 1] of parts) {
      geo.computeBoundingBox(); box.union(geo.boundingBox);
      const e = (iso ? new G.WireframeGeometry(iso) : new G.EdgesGeometry(geo, 28)).attributes.position;
      for (let i = 0; i < e.count; i += 2) { a.fromBufferAttribute(e, i); b.fromBufferAttribute(e, i + 1); et += a.distanceTo(b) * gain; E.push([et, a.x, a.y, a.z, b.x, b.y, b.z]); }
      const p = geo.attributes.position, ix = geo.index, k = ix ? ix.count : p.count;
      for (let i = 0; i < k; i += 3) {
        a.fromBufferAttribute(p, ix ? ix.getX(i) : i); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2);
        st += u.subVectors(b, a).cross(v.subVectors(c, a)).length() / 2; u.cross(v).normalize(); const f = u.x * .56 + u.z * .83; S.push([st, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, solid ? .1 + .4 * u.y * u.y + .24 * (1 - u.y * u.y) * f * f : .34]);
      }
    }
    const m = box.getCenter(new G.Vector3()), s = box.getSize(new G.Vector3()), h = Math.max(Math.hypot(s.x, s.z) / 2, s.y / 2) || 1;
    const out = new Float32Array(N * 4), M = [m.x, m.y, m.z];
    for (let i = 0; i < n; i++) {
      if (rnd() > soft && E.length) { const e = pick(E, rnd() * et), f = rnd(); for (let d = 0; d < 3; d++) out[i * 4 + d] = (e[1 + d] + (e[4 + d] - e[1 + d]) * f - M[d]) / h + (rnd() - .5) * .003; out[i * 4 + 3] = 1; }
      else { const t = pick(S, rnd() * st); let q = rnd(), w = rnd(); if (q + w > 1) { q = 1 - q; w = 1 - w; } for (let d = 0; d < 3; d++) out[i * 4 + d] = (t[1 + d] * (1 - q - w) + t[4 + d] * q + t[7 + d] * w - M[d]) / h; out[i * 4 + 3] = t[10]; }
    }
    if (solid) { const v = out.block = { v: new Float32Array(S.length * 9) }; S.forEach((t, i) => { for (let d = 0; d < 9; d++) v.v[i * 9 + d] = (t[1 + d] - M[d % 3]) / h; }); }
    return pad(out);
  }
  const project = id => { const parts = []; site.builders()[id]((geo, key, iso) => parts.push([geo, iso])); return sample(parts); };

  /* ---------- shapes for the experience section ---------- */
  const box = (w, h, d, x = 0, y = 0, z = 0) => new G.BoxGeometry(w, h, d).translate(x, y, z);
  const cyl = (a, b, h, x = 0, y = 0, z = 0, s = 40) => new G.CylinderGeometry(a, b, h, s).translate(x, y, z);
  const hoop = (r, t, x, y, z, flat = true) => { const g = new G.TorusGeometry(r, t, 6, 56); if (flat) g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
  const loop = (r, t) => { const g = new G.TorusGeometry(r, t, 3, 40); return g; };
  const flatLoop = (r, t, x, y, z) => loop(r, t).rotateX(Math.PI / 2).translate(x, y, z);
  const shapes = {
    // a district plan: blocks, a park and a promenade
    city() {
      const p = [[box(20, .15, 20, 0, -.1, 0)]], H = [[3, 5, 2, 4], [2, 0, 0, 3], [4, 0, 0, 6], [2, 3, 5, 2]];
      H.forEach((r, i) => r.forEach((h, j) => { const x = -7.4 + i * 4.95, z = -7.4 + j * 4.95; if (h) { p.push([box(3.5, h, 3.5, x, h / 2, z)]); if (h > 3) p.push([box(1.8, h * .3, 1.8, x, h * 1.15, z)]); } }));
      p.push([cyl(3.4, 3.4, .1, 0, .1, 0, 64)], [cyl(1.3, 1.3, .2, 0, .15, 0, 48)]);
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; p.push([new G.IcosahedronGeometry(.6, 1).translate(Math.cos(a) * 2.6, 1.3, Math.sin(a) * 2.6), new G.IcosahedronGeometry(.6, 0).translate(Math.cos(a) * 2.6, 1.3, Math.sin(a) * 2.6)], [cyl(.06, .06, .8, Math.cos(a) * 2.6, .4, Math.sin(a) * 2.6, 5)]); }
      return sample(p);
    },
    // a floor plan being checked under a magnifier
    lens() {
      const p = [[box(15, 11, .15, 0, 0, 0)]], w = (l, h, x, y) => p.push([box(l, h, .5, x, y, .3)]);
      w(12, .25, 0, 4); w(12, .25, 0, -4); w(.25, 8, -6, 0); w(.25, 8, 6, 0); w(.25, 5, -1.5, 1.5); w(4.5, .25, -3.75, -1); w(5, .25, 3.5, .6); w(.25, 2.4, 2.4, -2.8);
      const at = g => g.translate(3.2, -1.4, 2.2);
      p.push([at(new G.TorusGeometry(3.3, .22, 8, 64)), at(new G.TorusGeometry(3.3, .22, 4, 64)), 1.5], [at(new G.TorusGeometry(2.9, .06, 6, 64)), at(new G.TorusGeometry(2.9, .06, 3, 64))]);
      p.push([new G.CylinderGeometry(.42, .5, 4.6, 20).rotateZ(.785).translate(3.2 + 4.1, -1.4 - 4.1, 2.2)]);
      return sample(p);
    },
    // graduation cap on a stack of sheets
    cap() {
      const p = [[box(9, .4, 9).rotateY(.785).translate(0, 3, 0)], [cyl(3.2, 3, 2.2, 0, 1.6, 0, 48)], [cyl(.3, .3, .25, 0, 3.3, 0, 16)]];
      const t = new G.CatmullRomCurve3([new G.Vector3(0, 3.35, 0), new G.Vector3(3, 3.4, 1.6), new G.Vector3(5, 3, 2.8), new G.Vector3(5.1, .6, 2.9)]);
      p.push([new G.TubeGeometry(t, 40, .06, 5), new G.TubeGeometry(t, 40, .06, 3)], [cyl(.18, .5, 1.5, 5.1, -.2, 2.9, 12)]);
      for (let i = 0; i < 4; i++) p.push([box(10 - i * .5, .35, 7.4 - i * .3).rotateY(.1 * (i % 2 ? 1 : -1)).translate(0, -2.6 + i * .75, 0)]);
      return sample(p);
    },
    // a 3D printer finishing a small tower
    printer() {
      const p = [[box(10, 1.2, 9, 0, -5.6, 0)], [box(7.4, .25, 7, 0, -4.6, 0)]];
      for (const x of [-4.6, 4.6]) p.push([box(.5, 11, .5, x, .4, -2)]);
      p.push([box(9.7, .5, .5, 0, 5.9, -2)], [box(9.2, .45, .45, 0, 3, -2)], [box(1.7, 1.8, 1.7, .4, 2.9, -1.2)], [cyl(.35, .06, .8, .4, 1.6, 0, 16)]);
      for (let f = 0; f < 9; f++) p.push([cyl(1.9 - f * .06, 1.9 - f * .06, .14, .4 + Math.sin(f * .7) * .25, -4.3 + f * .62, 0, 40), null, 1.5]);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; p.push([cyl(.07, .07, 5, .4 + Math.cos(a) * 1.3, -1.9, Math.sin(a) * 1.3, 5)]); }
      p.push([new G.TorusGeometry(1.5, .4, 8, 40).translate(0, 8, -2), new G.TorusGeometry(1.5, .4, 4, 40).translate(0, 8, -2)]);
      return sample(p);
    },
    // an aerial survey drone
    drone() {
      const p = [[box(3.4, 1.1, 5, 0, 0, 0)], [box(2.2, .5, 3.2, 0, .8, 0)], [new G.SphereGeometry(.75, 16, 12).translate(0, -1, 2.1), new G.SphereGeometry(.75, 8, 6).translate(0, -1, 2.1)], [cyl(.35, .35, .3, 0, -1, 2.9, 20)]];
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        const X = x * 5.2, Z = z * 4.6, l = Math.hypot(X, Z);
        p.push([new G.BoxGeometry(l - 1.6, .35, .5).rotateY(-Math.atan2(Z, X)).translate(X * .55, .2, Z * .55)], [cyl(.45, .45, 1, X, .5, Z, 20)]);
        p.push([hoop(2.7, .08, X, 1.1, Z), flatLoop(2.7, .08, X, 1.1, Z), 1.6], [box(4.8, .06, .4, X, 1.15, Z).translate(-X, 0, -Z).rotateY(x * z * .6).translate(X, 0, Z)]);
        p.push([box(.15, 1.7, .15, x * 1.3, -1.4, z * 1.4)]);
      }
      for (const x of [-1.3, 1.3]) p.push([box(.18, .18, 4.6, x, -2.3, 0)]);
      return sample(p);
    },
    // a projector throwing zoning light onto a site model
    projector() {
      const p = [[box(13, .3, 9, 0, -5, 0)], [cyl(2.1, 2.1, .9, 3.4, -4.4, 1.4, 48)], [box(2.8, 1.3, 2.2, 0, 6, 0)], [cyl(.55, .7, .7, 0, 5.1, 0, 24)], [box(.15, 1.6, .15, 0, 7.4, 0)]];
      const arc = new G.Shape(); arc.absarc(0, 0, 4.6, .5, 2.65, false); arc.absarc(0, 0, 2.5, 2.65, .5, true); p.push([new G.ExtrudeGeometry(arc, { depth: 1.1, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(-1, -4.85, 2), null, 1.6]);
      for (let k = 0; k < 7; k++) { const a = .5 + k * .358, g = box(.08, 1.12, 2.1).translate(0, 0, 3.55).rotateY(a + Math.PI / 2); p.push([g.translate(-1, -4.3, 2)]); }
      for (const [x, z] of [[-6, -4], [6, -4], [6, 4], [-6, 4]]) { const c = new G.LineCurve3(new G.Vector3(0, 4.8, 0), new G.Vector3(x, -4.8, z)); p.push([new G.TubeGeometry(c, 1, .03, 3), null, 1.3]); }
      for (let k = 1; k < 5; k++) p.push([box(12 * k / 5, .02, 8 * k / 5, 0, 4.8 - 9.6 * k / 5, 0), null, .5]);
      return sample(p, N0, .1);
    },
    // study model of a stadium woven from leaning ribs
    nest() {
      const p = [], T = 34, at = (a, r, y, w = 0) => new G.Vector3(Math.cos(a) * r, y + w * Math.cos(a * 2), Math.sin(a) * r * .8);
      for (let k = 0; k < T; k++) for (const s of [-1, 1]) {
        const a = k / T * 6.2832, b = a + s * .62, c = new G.CatmullRomCurve3([at(a, 7.4, -2.6), at(a + s * .1, 8.3, .6, .4), at(a + s * .26, 7.6, 2.1, .8), at(b, 4.2, 2.3, .8)]);
        p.push([new G.TubeGeometry(c, 10, .1, 4), new G.TubeGeometry(c, 10, .07, 3)]);
      }
      for (const [r, y, w] of [[4.2, 2.3, .8], [4.05, 2.1, .8], [8.3, .6, .4]]) { const c = new G.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => at(i / 40 * 6.2832, r, y, w)), true); p.push([new G.TubeGeometry(c, 90, .1, 5, true), new G.TubeGeometry(c, 90, .07, 3, true), 2]); }
      return sample(p, N0, .12);
    },
    // a stadium seen from the air: a ring of overlapping petals, roads around it
    stadium() {
      const p = [[cyl(10.5, 10.5, .1, 0, -2, 0, 72)]], K = 26;
      for (let k = 0; k < K; k++) {
        const a = k / K * 6.2832, b = a + .42, V = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r], g = new G.BufferGeometry(), v = [], n = 8;
        const P = (i, s) => { const f = i / n, r = 7.6 - 4.4 * f * f, y = -1.9 + 4.6 * Math.sin(Math.min(1, f * 1.25) * 1.5708), q = a + (b - a) * f; return V(q + s * (.24 - .05 * f), r, y + s * .35); };
        for (let i = 0; i < n; i++) v.push(...P(i, 0), ...P(i, 1), ...P(i + 1, 1), ...P(i, 0), ...P(i + 1, 1), ...P(i + 1, 0));
        g.setAttribute('position', new G.Float32BufferAttribute(v, 3)); p.push([g, null, 1.4]);
      }
      for (const r of [3.1, 8.4, 9.6]) p.push([hoop(r, .06, 0, r < 4 ? 2.75 : -1.9, 0), flatLoop(r, .06, 0, r < 4 ? 2.75 : -1.9, 0), 1.4]);
      p.push([box(22, .05, 1.1, 0, -2, 10.4)], [box(1.1, .05, 22, -10.6, -2, 0)], [box(3, .05, 4, 0, -1.6, 0)]);
      return sample(p, N0, .16);
    },
    // the timber truss from the bridge competition
    bridge() {
      const p = [], stick = (a, b, w = .32) => { const d = b.clone().sub(a), g = new G.BoxGeometry(w, d.length(), w); g.applyMatrix4(new G.Matrix4().makeRotationFromQuaternion(new G.Quaternion().setFromUnitVectors(new G.Vector3(0, 1, 0), d.normalize()))); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); p.push([g]); }, v = (x, y, z) => new G.Vector3(x, y, z), n = 7, X = i => -9 + i * 18 / n;
      for (const z of [-2.2, 2.2]) { stick(v(-9, -2, z), v(9, -2, z), .5); stick(v(X(1), 2, z), v(X(n - 1), 2, z), .5); for (let i = 0; i < n; i++) { if (i) stick(v(X(i), -2, z), v(X(i), 2, z)); if (i && i < n - 1) stick(v(X(i), i < n / 2 ? 2 : -2, z), v(X(i + 1), i < n / 2 ? -2 : 2, z)); } stick(v(-9, -2, z), v(X(1), 2, z), .45); stick(v(9, -2, z), v(X(n - 1), 2, z), .45); }
      for (let i = 0; i <= n; i++) { stick(v(X(i), -2, -2.2), v(X(i), -2, 2.2)); if (i && i < n) { stick(v(X(i), 2, -2.2), v(X(i), 2, 2.2)); if (i < n - 1) stick(v(X(i), 2, -2.2), v(X(i + 1), 2, 2.2), .2); } }
      p.push([box(17.6, .15, 3.4, 0, -1.7, 0), null, .6], [box(2.4, 3.4, 5.6, -9.6, -4, 0)], [box(2.4, 3.4, 5.6, 9.6, -4, 0)]);
      return sample(p);
    },
    // exhibition boards behind a model on its table
    boards() {
      const p = [];
      for (const [x, r] of [[-5.6, .32], [0, 0], [5.6, -.32]]) { const at = g => g.rotateY(r).translate(x, 2.2, -2.4 + Math.abs(x) * .16); p.push([at(box(4.8, 7.4, .2)), null, 1.4], [at(box(4.2, 2.7, .1, 0, 2, .16))]); for (let i = 0; i < 3; i++) p.push([at(box(1.25, 1.1, .1, -1.45 + i * 1.45, -.3, .16))]); for (let i = 0; i < 5; i++) p.push([at(box(i === 4 ? 2.6 : 4.2, .05, .05, i === 4 ? -.8 : 0, -1.4 - i * .4, .16))]); for (const q of [-2, 2]) p.push([at(box(.18, 3.4, .18, q, -5.3, 0))]); }
      p.push([box(11, .3, 5, 0, -2.2, 3.4)]); for (const x of [-5, 5]) for (const z of [1.3, 5.5]) p.push([box(.22, 3.4, .22, x, -4.1, z)]);
      const dome = (n) => new G.SphereGeometry(2, n * 2, n, 0, 6.2832, 0, 1.5708).scale(1.35, .75, .85).translate(1.6, -2, 3.4); p.push([dome(12), dome(6), 1.2]);
      const tail = new G.CatmullRomCurve3([new G.Vector3(-.8, -1.8, 3.6), new G.Vector3(-2.2, -1.8, 4.4), new G.Vector3(-3.6, -1.8, 3.2), new G.Vector3(-4.4, -1.8, 2.6)]); p.push([new G.TubeGeometry(tail, 24, .16, 6), new G.TubeGeometry(tail, 24, .14, 4)], [cyl(.75, .8, .3, -4.4, -1.9, 2.5, 24)]);
      return sample(p);
    },
    // a gantry printing a concrete wall layer by layer
    concrete() {
      const p = [[box(17, .2, 12, 0, -5.1, 0)]], wall = (n, y) => { const c = new G.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const f = i / 24; return new G.Vector3(-5 + 10 * f, y, 1.4 * Math.sin(f * 9.42) + .12 * Math.sin(y * 3)); })); return new G.TubeGeometry(c, n, .2, 4); };
      for (let k = 0; k < 15; k++) p.push([wall(48, -4.8 + k * .42), wall(48, -4.8 + k * .42), .55]);
      for (const x of [-7.6, 7.6]) { for (const z of [-4.6, 4.6]) p.push([box(.5, 11, .5, x, .4, z)]); p.push([box(.5, .5, 9.7, x, 5.9, 0)], [box(.35, .35, 9.7, x, -4.6, 0)]); }
      p.push([box(15.4, .6, .6, 0, 5.9, -.4)], [box(15.4, .25, .25, 0, 5, -.4)], [box(1.6, 1.5, 1.5, 2, 5, -.4)], [box(.4, 2.6, .4, 2, 3.3, -.4)], [cyl(.5, .14, 1, 2, 1.7, -.4, 20), null, 1.6]);
      return sample(p);
    },
    // a phone with app tiles
    phone() {
      const rr = (w, h, r) => { const s = new G.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
      const ex = (w, h, r, d, x, y, z) => new G.ExtrudeGeometry(rr(w, h, r), { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(x, y, z);
      const p = [[ex(7, 13.6, 1.1, .8, 0, 0, -.4)], [ex(6.3, 12.8, .8, .05, 0, 0, .42)], [box(1.6, .25, .1, 0, 5.8, .5)]];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) p.push([ex(1.35, 1.35, .35, .25, -1.95 + c * 1.95, 3.6 - r * 2.05, .45), null, r * 3 + c < 4 ? 2.4 : 1]);
      p.push([box(2.2, .12, .1, 0, -5.8, .5)]);
      return sample(p);
    }
  };
  function logo() {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), k = S / 560; x.scale(k, k); x.translate(-240, -240);
    document.querySelectorAll('.logo svg path').forEach((p, i) => { x.fillStyle = i === 2 ? '#f00' : '#fff'; x.fill(new Path2D(p.getAttribute('d'))); });
    const d = x.getImageData(0, 0, S, S).data, on = []; for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 128) on.push(i);
    const out = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const q = on[(rnd() * on.length) | 0]; out.set([((q % S) + rnd()) / S * 2 - 1, 1 - ((q / S | 0) + rnd()) / S * 2, (rnd() - .5) * .07, d[q * 4 + 1] < 100 ? 1 : .72], i * 4); }
    return pad(out);
  }
  const flat = (() => { const o = new Float32Array(N * 4); for (let i = 0; i < N; i++) o.set([rnd(), rnd(), rnd(), .5 + rnd() * .5], i * 4); return pad(o); })();
  // share: a part of the points keeps flowing (negative brightness marks them) while the rest builds the model
  const withFlow = (m, part) => { const o = new Float32Array(m); o.block = m.block; for (let i = 0; i < N; i++) if (rnd() < part) o.set([flat[i * 4], flat[i * 4 + 1], flat[i * 4 + 2], -flat[i * 4 + 3]], i * 4); return o; };

  let wave = null; // Royal Wave, sampled ahead of time from the real architectural model
  const cache = {};
  // projects with a real model: their points come from a file, like Royal Wave
  const real = window.real, cloud = {}, asked = {}, POSE = { theater: [-.7, .4, .34], mosque: [-.62, .4, .42], madar: [-.6, .45, .5], jish: [-.55, .4, .6] };
  const unpack = q => { const o = new Float32Array(N * 4); for (let i = 0; i < N0; i++) { const j = i % q.n; for (let d = 0; d < 3; d++) o[i * 4 + d] = q.p[j * 3 + d] / 20000; o[i * 4 + 3] = q.tone[j] / 200; } o.block = q; return pad(o); };
  const fetchCloud = id => asked[id] ??= real.points(id).then(q => { cloud[id] = unpack(q); }).catch(e => { console.error(id, e); cloud[id] = project(id); });
  const waits = key => key.slice(0, 2) === 'p:' && real && real.has(key.slice(2)) && !cloud[key.slice(2)];
  function shape(key) {
    if (cache[key]) return cache[key];
    let d, kind = 0, yaw = .6, amp = .45, tilt = .26;
    if (key === 'hero' || key === 'p:d9') { yaw = 4.9; amp = .36; tilt = .2; }
    if (key === 'hero') { if (!wave) return { d: flat, kind: 1, yaw: 0, amp: 0, tilt: 0 }; d = withFlow(wave, .16); kind = 1; }
    else if (key === 'waves') { d = flat; kind = 2; }
    else if (key === 'dust') { d = flat; kind = 3; }
    else if (key === 'logo') { d = withFlow(logo(), .5); kind = 4; yaw = 0; amp = .22; tilt = 0; }
    else if (key === 'mark') { d = logo(); yaw = 0; amp = .15; tilt = 0; }
    else if (waits(key)) { fetchCloud(key.slice(2)); return { d: flat, kind: 3, yaw: 0, amp: 0, tilt: 0 }; }
    else if (key[0] === 'p') { const id = key.slice(2); if (id === 'd9') { if (!wave) return { d: flat, kind: 3, yaw: 0, amp: 0, tilt: 0 }; d = wave; } else d = cloud[id] || project(id); if (POSE[id]) [yaw, amp, tilt] = POSE[id]; if (id === 'door') { yaw = .2; amp = .35; tilt = .12; } }
    else { const id = key.slice(2); d = shapes[id](); if (id === 'lens' || id === 'phone') { yaw = -.35; amp = .3; tilt = .1; } if (id === 'boards') { yaw = -.2; amp = .3; tilt = .16; } if (id === 'nest' || id === 'stadium') tilt = .55; }
    return cache[key] = { d, kind, yaw, amp, tilt };
  }

  /* ---------- shaders ---------- */
  const COMMON = `precision highp float;
  uniform float t,asp,mixv,calm;uniform vec4 cA,cB;uniform vec3 rA,rB;uniform float kA,kB;uniform vec2 mouse;uniform float hov;
  vec2 ribbon(float u,float v){float x=u*2.-1.;float pin=.05+.62*pow(abs(x+.22+.06*sin(t*.11)),1.35);
    float mid=-.36+.2*sin(x*2.3+.5+t*.13)+.16*x*x*x;
    return vec2(x*asp*1.12,mid+(v-.5)*pin*1.15+.05*sin(x*5.+v*5.+t*.35)*(.3+pin)+.03*sin(x*9.-v*9.-t*.22)*pin);}
  uniform float fx;bool is(float n){return abs(fx-n)<.5;}
  float hash(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
  vec3 swirl(vec3 p){return vec3(sin(p.y*2.3+t*.5)+cos(p.z*3.1-t*.3),sin(p.z*2.7+t*.4)+cos(p.x*2.1+t*.35),sin(p.x*2.9-t*.45)+cos(p.y*3.3+t*.25))*.5;}
  vec3 model(vec3 p,vec4 c,vec3 r){if(is(5.))p=floor(p/.038+.5)*.038;if(is(10.)){float k=floor(p.y/.085+.5);p.y=k*.085;p.xz*=1.+.035*sin(k*.55-t*1.1);}float a=r.x+r.y*sin(t*.32)+clamp(mouse.x,-1.,1.)*hov*.16*(1.-calm);float s=sin(a),k=cos(a);p=vec3(p.x*k+p.z*s,p.y,p.z*k-p.x*s);
    s=sin(r.z);k=cos(r.z);p=vec3(p.x,p.y*k-p.z*s,p.z*k+p.y*s);return vec3(c.xy+p.xy*c.z,p.z*c.z);}
  vec3 waves(vec4 p,float sd){float x=(p.x*2.-1.)*asp*1.15;float b=floor(p.y*3.);float f=fract(p.y*3.);
    float y=(b<.5?.22*x*x/asp-.02:(b<1.5?-.12-.1*cos(x*1.7+.6):-.42+.12*sin(x*1.4)))+.06*sin(x*2.6+t*.35+b*2.)+.03*sin(x*6.-t*.5+b);
    return vec3(x,y-(asp<1.?.42:.12)-pow(f,2.6)*.55+.02*sin(sd*60.+t),(p.z-.5)*.7);}
  vec3 place(vec4 p,float k,vec4 c,vec3 r,float sd){
    if(k<.5)return model(p.xyz,c,r);
    if(k<1.5){if(p.w>0.&&c.w>.5)return model(p.xyz,c,r);vec2 q=ribbon(p.x,p.y);return vec3(q,(p.z-.5)*.1);}
    if(k<2.5)return waves(p,sd);
    if(k<3.5){vec3 q=vec3((p.x*2.-1.)*asp*1.1,p.y*2.3-1.15,p.z-.5);q.y=mod(q.y+t*.008*(.4+sd)+1.15,2.3)-1.15;q.x+=.03*sin(t*.2+sd*40.);return q;}
    if(p.w>0.)return model(p.xyz,c,r);
    float x=(p.x*2.-1.)*asp*1.12;return vec3(x,-.72+.13*sin(x*1.9+.7+t*.18)+.05*sin(x*4.1-t*.25)-pow(p.y,1.8)*.45,(p.z-.5)*.5);}
  float turn(vec3 r){return r.x+r.y*sin(t*.32)+clamp(mouse.x,-1.,1.)*hov*.16*(1.-calm);}
  float face(vec4 p,vec3 r){float g=floor(p.w);if(p.w<1.5)return 1.;float w=(g-2.)*.101342,a=turn(r);return smoothstep(-.12,.3,sin(w)*cos(a)-cos(w)*sin(a));}
  float lum(vec4 p,float k,float sd,vec4 c){if(p.w==0.)return 0.;if(p.w>1.5)p.w=fract(p.w);float g=clamp(c.z*1.75,.3,1.);if(k<.5)return p.w*g;if(k<1.5)return p.w>0.&&c.w>.5?p.w*g:.22;if(k<2.5){float f=fract(p.y*3.);return (.22+1.1*pow(1.-f,3.))*(asp<1.?.5:1.);}if(k<3.5)return sd>.86?.42:.07;return p.w>0.?p.w*g:.18+.45*pow(1.-p.y,4.);}
  float solid(vec4 p,float k,vec4 c){return c.w>.5&&p.w>0.&&(k<1.5||k>3.5)?1.:0.;}
  vec4 cam(vec3 p){float d=3.7;float w=d/(d-p.z);return vec4(p.x*w/asp,p.y*w,0.,1.);}
  `;
  const U = { fx: { value: 0 }, hpx: { value: 800 }, t: { value: 0 }, asp: { value: 1 }, mixv: { value: 0 }, calm: { value: RM ? 1 : 0 }, cA: { value: new G.Vector4(0, 0, .5, 0) }, cB: { value: new G.Vector4(0, 0, .5, 0) }, rA: { value: new G.Vector3() }, rB: { value: new G.Vector3() }, kA: { value: 0 }, kB: { value: 0 }, mouse: { value: new G.Vector2(9, 9) }, hov: { value: 0 }, px: { value: ratio }, lo: { value: new G.Vector3(.2, .46, 1) }, hi: { value: new G.Vector3(.84, .93, 1) }, ln: { value: new G.Vector3(.36, .62, 1) }, ink: { value: 0 }, tint: { value: 0 }, line: { value: 0 }, draw: { value: 0 }, fade: { value: 1 }, small: { value: phone ? 1 : 0 } };
  const glow = { transparent: true, depthTest: false, depthWrite: false, blending: G.CustomBlending, blendSrc: G.OneFactor, blendDst: G.OneFactor, uniforms: U };
  const mat = new G.RawShaderMaterial({ ...glow,
    vertexShader: COMMON + `attribute vec4 position,from;attribute float seed;uniform float px,fade,small,hpx;varying float vL,vS,vK;varying vec3 vC,vH;uniform float tint;uniform vec3 lo,hi;
    void main(){float m=smoothstep(seed*.34,seed*.34+.66,mixv);m=m*m*(3.-2.*m);
      vec3 a=place(from,kA,cA,rA,seed),b=place(position,kB,cB,rB,seed);vec3 p=mix(a,b,m);
      float burst=sin(m*3.1416)*(1.-calm);float an=seed*251.;p+=vec3(cos(an),sin(an*1.7),sin(an*.6))*burst*(.05+.2*fract(seed*37.));
      p.xy+=vec2(sin(t*.7+an),cos(t*.6+an*1.3))*(position.w>1.5?.0004:mix(.0022,.0012,step(kB,.5)*m))*(1.-calm);
      vec2 d=p.xy-vec2(mouse.x*asp,mouse.y);float md=length(d),h=hov*smoothstep(.3,0.,md);p.xy+=normalize(d+1e-5)*h*.07*(.4+fract(seed*91.));
      gl_Position=cam(p);float still=step(kB,.5)*m;float tw=mix(.62,.88,still)+mix(.38,.12,still)*sin(t*(1.+fract(seed*13.)*2.)+an);float big=step(.985,fract(seed*77.));
      vS=big;vL=mix(lum(from,kA,seed,cA),lum(position,kB,seed,cB),m)*tw*(1.+h*1.2+big*1.1)*(1.-burst*.35)*fade;
      gl_PointSize=px*(mix(1.55,1.3,still)+big*mix(2.6,.9,still)+fract(seed*19.)*mix(.75,.55,still)+small*.25)*(1.+p.z*.25);
      vK=0.;vC=vec3(.2,.46,1.);vH=vec3(.84,.93,1.);
      if(fx>.5){float so=mix(solid(from,kA,cA),solid(position,kB,cB),m),r1=fract(seed*53.7),r2=fract(seed*117.3);vec4 cc=mix(cA,cB,m);vec3 q=vec3((p.xy-cc.xy)/cc.z,p.z/cc.z);float ps=px*hpx/900.;
        if(is(1.)){vC=mix(vec3(.08,.42,1.),vec3(.72,.3,1.),smoothstep(-.7,.9,q.y+q.x*.35));vH=mix(vC,vec3(1.),.72);if(tint>.5){vC=lo;vH=hi;}if(so>.5){float near=smoothstep(-.75,.6,q.z);float fc=mix(face(from,rA),face(position,rB),m);vL*=mix(.03,1.,fc);if(mix(from.w,position.w,step(.5,m))>1.5){near=.5+.5*near;gl_PointSize=min(gl_PointSize,px*1.9);}vL*=mix(.2,1.25,near);gl_PointSize*=mix(.8,1.12,near);}else vL*=.55;}
        else if(is(2.)){if(so>.5&&r1>.5)vL=0.;float o=abs(q.z-sin(t*.4)*.75);float z=o*o*22.+o*5.;z*=so>.5?1.:.35;gl_PointSize=ps*(1.9+z);vL*=.75/(1.+z*z*.055);vK=z>3.?1.:0.;vC=mix(vec3(.2,.46,1.),vec3(.4,.75,1.),r2);}
        else if(is(3.)){float w=mod(t*.42,2.9)-1.45,d=w-q.y;float hit=exp(-d*d*1500.),tr=d>0.?exp(-d*2.1):0.;float h=clamp(q.y*.5+.5,0.,1.);
          vC=h<.5?mix(vec3(.08,.25,1.),vec3(0.,.85,.8),h*2.):mix(vec3(0.,.85,.8),vec3(1.,.62,.15),h*2.-1.);vH=mix(vC,vec3(1.),.45);
          if(so>.5){vL=vL*(.22+tr*1.1)+hit*1.5;gl_PointSize*=1.+hit*1.1;}}
        else if(is(4.)){if(so>.5)vL*=.13;}
        else if(is(5.)){if(so>.5){float z=.038*cc.z*hpx*px*.5*1.72*3.7/(3.7-p.z);gl_PointSize=max(3.,z);vK=2.;gl_Position.z=-q.z*.4;vL=.55+.35*clamp(q.y*.5+.5,0.,1.)+h*.9+.3*pow(max(0.,sin(q.y*3.+q.x*2.-t*1.2)),8.);vL*=fade;}else gl_Position.z=.9;}
        else if(is(6.)){if(so>.5){float a=step(.72,r1),w=fract(t*.13+r2);vec3 o=p;vec3 g=p*2.6/max(cc.z,.2);p+=swirl(g+seed*.6)*cc.z*(.015+a*.5*w*w);p+=swirl(p*4./max(cc.z,.2)+3.)*cc.z*a*.18*w;gl_Position=cam(p);vL*=a>.5?(1.-w)*1.5:.55;vC=mix(vec3(.2,.46,1.),vec3(.1,.9,1.),a*w);gl_PointSize*=.9;}}
        else if(is(7.)){if(so>.5){if(r1<.09){float w=fract(t*(.16+.2*r2)+seed*31.);p.y+=(1.-w)*(1.-w)*cc.z*1.7;gl_Position=cam(p);vK=3.;gl_PointSize=ps*46.*(.5+.5*r2);gl_Position.y+=gl_PointSize/(hpx*px);vL=.42*(.35+w)*smoothstep(1.,.93,w)*smoothstep(0.,.2,w)*fade;}else vL*=.42+.5*pow(max(0.,sin(seed*90.+t*1.6)),10.);}}
        else if(is(8.)){float g=floor(6.5*ps+.5);vec2 e=vec2(asp,1.)*hpx*px*.5;gl_Position.xy=(floor(gl_Position.xy*e/g)+.5)*g/e;gl_PointSize=max(2.,g-2.);vK=4.;vL*=so>.5?.13:.5;vC=vec3(.08,.3,1.);vH=vec3(.35,.7,1.);}
        else if(is(9.)){if(so>.5){float n=sin(q.y*7.+t*.3)*.12+sin(q.y*17.-t*.5+q.z*5.)*.07,e=smoothstep(-.25,.75,q.x+n+.25*sin(t*.25));if(r1<e*.8){float w=fract(t*(.07+.09*r2)+seed*41.);p+=vec3(w*1.5,.28*w+.12*sin(w*7.+seed*60.),.3*sin(seed*70.)*w)*cc.z;p+=swirl(q*2.5+w*2.)*w*cc.z*.16;gl_Position=cam(p);vL=vL*1.25*(1.-w)*smoothstep(0.,.04,w)+.02;vC=mix(vec3(.25,.5,1.),vec3(1.,.55,.2),smoothstep(0.,.3,w));vH=mix(vH,vec3(1.,.88,.65),smoothstep(0.,.3,w));}}}
        else if(is(10.)){if(so>.5){float k=floor(q.y/.085);float u=pow(max(0.,sin(k*.55-t*1.1)),6.);vL*=(.6+u*1.1)*(position.w<.4?2.3:1.);vC=mix(vec3(.16,.4,1.),vec3(.2,.95,.9),u);gl_PointSize*=.9;}}
      }}`,
    fragmentShader: `precision mediump float;uniform float ink;varying float vL,vS,vK;varying vec3 vC,vH;void main(){vec2 v=gl_PointCoord*2.-1.;
      if(vK>1.5){vec3 o;
        if(vK<2.5){vec2 a=abs(v);if(a.x>.87||a.y+a.x*.575>1.)discard;float e=v.y+a.x*.575;float sh=e<0.?1.:(v.x<0.?.52:.24);float ln=min(min(abs(e),.87-a.x),min(e<0.?9.:a.x,1.-a.y-a.x*.575));sh*=mix(.55,1.,smoothstep(0.,.1,ln));o=mix(vec3(.07,.2,.62),vec3(.8,.9,1.),clamp(sh*vL,0.,1.))*(.25+sh*.9);gl_FragColor=vec4(o,1.);return;}
        if(vK<3.5){float w=1.-smoothstep(.02,.07,abs(v.x));float y=gl_PointCoord.y;o=mix(vec3(.12,.4,1.),vec3(.9,.97,1.),pow(y,5.))*w*pow(y,2.2)*vL*1.25;}
        else{vec2 a=abs(v);float w=1.-smoothstep(.75,1.,max(a.x,a.y));o=mix(vC,vH,clamp(vL,0.,1.))*w*vL;}
        gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));return;}
      float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float f=mix(1.-d*.55,pow(1.-d,1.6),vS);if(vK>.5)f=(.55+.45*smoothstep(.55,.92,d))*smoothstep(1.,.92,d);vec3 c=mix(vC,vH,clamp(vL*.95*f,0.,1.));if(ink>.5){float a=clamp(f*vL*1.25,0.,1.);gl_FragColor=vec4(c*a,a);return;}vec3 o=c*f*vL;gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}` });
  const geo = new G.BufferGeometry(), pb = new G.BufferAttribute(new Float32Array(N * 4), 4), pa = new G.BufferAttribute(new Float32Array(N * 4), 4), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) sd[i] = rnd(); pa.setUsage(G.DynamicDrawUsage); pb.setUsage(G.DynamicDrawUsage);
  geo.setAttribute('position', pb); geo.setAttribute('from', pa); geo.setAttribute('seed', new G.BufferAttribute(sd, 1));
  const pts = new G.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 1; scene.add(pts);

  // the blocker: drawn into depth only. It rises from behind as the model settles, so nothing pops
  const bm = new G.RawShaderMaterial({ uniforms: { ...U, back: { value: 1 } }, side: G.DoubleSide, vertexShader: COMMON + 'attribute vec3 position;uniform float back;void main(){vec3 p=model(position,cB,rB);p.z-=back;gl_Position=cam(p);gl_Position.xy=cam(p+vec3(0.,0.,back)).xy;}', fragmentShader: 'precision mediump float;void main(){gl_FragColor=vec4(0.);}' });
  bm.colorWrite = false; const block = new G.Mesh(new G.BufferGeometry(), bm); block.frustumCulled = false; block.visible = false; scene.add(block); const blocks = new Map();
  const setBlock = (b, k) => { block.visible = !!b && k > .45; if (!block.visible) return; let g = blocks.get(b); if (!g) { g = new G.BufferGeometry(); g.setAttribute('position', new G.BufferAttribute(b.v, 3)); if (b.i) g.setIndex(new G.BufferAttribute(b.i, 1)); blocks.set(b, g); } block.geometry = g; const e = Math.min(1, (k - .45) / .55); bm.uniforms.back.value = .012 + 1.3 * Math.pow(1 - e, 2.); };

  /* ribbon lines behind the greeting */
  const LV = phone ? 54 : 104, LU = phone ? 90 : 170, lp = new Float32Array(LV * LU * 3), li = [];
  for (let v = 0; v < LV; v++) for (let u = 0; u < LU; u++) { const i = v * LU + u; lp.set([u / (LU - 1), v / (LV - 1), rnd()], i * 3); if (u) li.push(i - 1, i); }
  const lg = new G.BufferGeometry(); lg.setAttribute('position', new G.BufferAttribute(lp, 3)); lg.setIndex(li);
  const lm = new G.RawShaderMaterial({ ...glow,
    vertexShader: COMMON + `attribute vec3 position;uniform float line,draw,fade;varying float vL;void main(){vec2 q=ribbon(position.x,position.y);float e=abs(position.y-.5)*2.;
      vec2 d=q-vec2(mouse.x*asp,mouse.y);q.y+=hov*.05*smoothstep(.4,0.,length(d))*sign(d.y);
      vec2 w=(q-cB.xy)/max(cB.z,.1);vL=line*fade*mix(1.,.06+.94*smoothstep(.5,1.05,length(w*vec2(.95,1.1))),cB.w)*(.1+.22*pow(e,5.))*smoothstep(draw,draw-.25,position.x)*(.7+.3*sin(position.x*9.+position.y*7.-t*.6));gl_Position=cam(vec3(q,0.));}`,
    fragmentShader: `precision mediump float;uniform vec3 ln;uniform float ink;varying float vL;void main(){if(ink>.5){float a=clamp(vL*1.2,0.,1.);gl_FragColor=vec4(ln*a,a);return;}vec3 o=ln*vL;gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}` });
  const lines = new G.LineSegments(lg, lm); lines.frustumCulled = false; scene.add(lines);

  /* ---------- particle styles (0 = the original). Try them with ?fx=1 ... ?fx=10 ---------- */
  const FX = [['الحالي', 'Current'], ['توهّج', 'Glow'], ['عدسة كاميرا', 'Bokeh'], ['مسح ليزري', 'Laser scan'], ['شبكة', 'Network'], ['مكعبات', 'Cubes'], ['خيوط حرير', 'Silk trails'], ['مطر ضوئي', 'Light rain'], ['شاشة LED', 'LED wall'], ['رمل يتطاير', 'Blown sand'], ['طبقات كنتور', 'Contour layers']];
  let FXN = 0, T = null, net = null;
  const nets = new Map();
  function network(d) { // one node per small cell, joined to its nearest neighbours
    if (nets.has(d)) return nets.get(d);
    const C = .1, cell = new Map(), P = [];
    for (let i = 0; i < N; i++) { if (d[i * 4 + 3] <= 0) continue; const k = [0, 1, 2].map(q => Math.floor(d[i * 4 + q] / C)).join(); if (cell.has(k)) continue; cell.set(k, P.length); P.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); }
    const seg = [], had = new Set();
    P.forEach((p, i) => { const c = p.map(v => Math.floor(v / C)), near = []; for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) { const j = cell.get([c[0] + x, c[1] + y, c[2] + z].join()); if (j === undefined || j === i) continue; const l = Math.hypot(p[0] - P[j][0], p[1] - P[j][1], p[2] - P[j][2]); if (l < .21) near.push([l, j]); }
      near.sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, j]) => { const k = Math.min(i, j) + '_' + Math.max(i, j); if (had.has(k)) return; had.add(k); const s = rnd(); seg.push(...p, s, ...P[j], s + 1); }); });
    const o = { seg: new Float32Array(seg), pts: new Float32Array(P.flatMap(p => [...p, rnd()])) }; nets.set(d, o); return o;
  }
  const netV = pt => COMMON + `attribute vec4 position;uniform float fade,px,hpx;varying float vL,vF;void main(){vec3 p=model(position.xyz,cB,rB);vec2 d=p.xy-vec2(mouse.x*asp,mouse.y);float h=hov*smoothstep(.34,0.,length(d));p.xy+=normalize(d+1e-5)*h*.05;float s=fract(position.w);vF=${pt ? '0.' : 'step(1.,position.w)'};
    vL=smoothstep(.45,1.,mixv)*fade*(1.+h*2.)*(.62+.38*p.z/max(cB.z,.1))*${pt ? '(.6+.5*sin(t*(1.+s*2.)+s*50.))' : '.42+0.*s'};gl_Position=cam(p);gl_PointSize=px*hpx/900.*(3.2+s*3.5+h*5.);}`;
  function netBuild() {
    net = new G.Group(); const mk = (pt, C) => { const o = new C(new G.BufferGeometry(), new G.RawShaderMaterial({ ...glow, vertexShader: netV(pt), fragmentShader: pt ? 'precision mediump float;varying float vL;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;vec3 o=mix(vec3(.3,.6,1.),vec3(1.),pow(1.-d,2.))*pow(1.-d,.8)*max(0.,vL)*1.5;gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}' : 'precision mediump float;varying float vL,vF;uniform highp float t;void main(){float k=pow(max(0.,sin(vF*3.14-t*1.4)),14.);vec3 o=mix(vec3(.2,.48,1.),vec3(.8,.95,1.),k)*max(0.,vL)*(.75+k*1.3);gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}' })); o.frustumCulled = false; net.add(o); return o; };
    net.a = mk(false, G.LineSegments); net.b = mk(true, G.Points); scene.add(net);
  }
  function netFor(st) { const on = FXN === 4 && st && st.solid; if (!net) { if (!on) return; netBuild(); } net.visible = on; if (!on || net.d === st.s.d) return; net.d = st.s.d; const o = network(net.d); [[net.a, o.seg], [net.b, o.pts]].forEach(([q, d]) => { q.geometry.dispose(); q.geometry = new G.BufferGeometry(); q.geometry.setAttribute('position', new G.BufferAttribute(d, 4)); }); }
  const quad = new G.Mesh(new G.PlaneGeometry(2, 2)), qs = new G.Scene(); quad.frustumCulled = false; qs.add(quad);
  const pass = f => new G.RawShaderMaterial({ depthTest: false, depthWrite: false, blending: G.NoBlending, uniforms: { a: { value: null }, b: { value: null }, d: { value: new G.Vector2() } }, vertexShader: 'attribute vec3 position;varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 u;uniform sampler2D a,b;uniform vec2 d;void main(){' + f + '}' });
  const blur = pass('vec4 c=texture2D(a,u)*.196;c+=(texture2D(a,u+d*1.41)+texture2D(a,u-d*1.41))*.175;c+=(texture2D(a,u+d*3.29)+texture2D(a,u-d*3.29))*.121;c+=(texture2D(a,u+d*5.18)+texture2D(a,u-d*5.18))*.065;c+=(texture2D(a,u+d*7.)+texture2D(a,u-d*7.))*.041;gl_FragColor=c;');
  const join = pass('vec3 o=texture2D(a,u).rgb*1.15+texture2D(b,u).rgb*d.x;o=1.-exp(-o*1.35);gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));'), hold = pass('vec3 o=max(texture2D(a,u).rgb,max(texture2D(b,u).rgb*d.x-.005,0.));gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));');
  const draw = (m, a, b, x, y, to) => { m.uniforms.a.value = a.texture; m.uniforms.b.value = b && b.texture; m.uniforms.d.value.set(x, y); quad.material = m; R.setRenderTarget(to); R.render(qs, cam); };
  function paint(dt) {
    if (U.ink.value || (FXN !== 1 && FXN !== 6)) { R.setRenderTarget(null); R.render(scene, cam); return; }
    const w = cv.width, h = cv.height, k = FXN === 1 ? 4 : 1;
    if (!T || T.w !== w || T.h !== h || T.k !== k) { if (T) T.all.forEach(x => x.dispose()); const mk = (a, b) => new G.WebGLRenderTarget(a, b, { depthBuffer: false }), sw = Math.max(1, w / k | 0), sh = Math.max(1, h / k | 0); T = { w, h, k, sw, sh, full: new G.WebGLRenderTarget(w, h), /* with depth, for the blocker */ a: mk(sw, sh), b: mk(sw, sh) }; T.all = [T.full, T.a, T.b]; T.all.forEach(x => { R.setRenderTarget(x); R.clear(); }); }
    R.setRenderTarget(T.full); R.clear(); R.render(scene, cam);
    if (FXN === 1) { let src = T.full; for (const r of [1, 2.2]) { draw(blur, src, null, r / T.sw, 0, T.a); draw(blur, T.a, null, 0, r / T.sh, T.b); src = T.b; } draw(join, T.full, T.b, .8, 0, null); }
    else { draw(hold, T.full, T.a, Math.pow(.93, Math.min(4, dt * 60)), 0, T.b); draw(hold, T.b, T.b, 0, 0, null); [T.a, T.b] = [T.b, T.a]; }
    R.setRenderTarget(null);
  }
    // the site uses the glow; the other styles stay available for trials on this computer
  function setFx(n) { FXN = U.fx.value = n; const cube = n === 5; mat.depthTest = true; mat.depthWrite = cube; mat.blending = cube ? G.NoBlending : G.CustomBlending; pts.renderOrder = cube ? -1 : 1; still = ''; }

  /* ---------- transitions ---------- */
  let A = null, B = null, m = 1, fast = 1, still = '';
  const put = (attr, d) => { attr.array.set(d); attr.needsUpdate = true; };
  function go(key, el) {
    const s = shape(key);
    if (B) { A = B; put(pa, A.s.d); } B = { key, el, s, solid: s.d !== flat }; if (!A) { A = B; put(pa, s.d); } put(pb, s.d); m = RM ? 1 : 0;
  }
  const centre = (st, out, rot, time) => {
    const r = st.el && st.el.isConnected ? st.el.getBoundingClientRect() : null, H = innerHeight;
    if (r && r.width) out.set((r.left + r.width / 2 - innerWidth / 2) / (H / 2), -(r.top + r.height / 2 - H / 2) / (H / 2), Math.min(r.width, r.height * 1.05) / H * (st.s.kind === 0 && st.key !== 'mark' ? (st.key === 'p:d9' ? 1.16 : 1.2) : st.key === 'hero' ? 1.22 : 1), st.solid ? 1 : 0); else out.set(0, 0, .6, st.solid ? 1 : 0);
    if (st.key === 'hero' && st.solid && innerWidth < innerHeight) { out.z *= .84; out.x -= out.z * .12; out.y -= .03; }
    if (st.key === 'p:d9' && st.solid) { out.z *= .94; out.x -= out.z * .14; }
    rot.set(st.s.yaw + (st === B ? site.spin || 0 : 0), RM ? 0 : st.s.amp, st.s.tilt);
  };
  const mt = new G.Vector2(9, 9); let ht = 0;
  if (!phone && !RM) { addEventListener('pointermove', e => { mt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (U.hov.value < .02) U.mouse.value.copy(mt); ht = 1; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => ht = 0); }
  let W = 0, H = 0;
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w === W && h === H) return; W = w; H = h; R.setSize(w, h, false); U.asp.value = w / h; };

  let time = 0, slow = 0, seen = 0;
  function tick(dt) {
    time += dt; size(); U.t.value = RM ? 4 : time;
    const want = site.cur;
    if (want) {
      if (!B) go(RM ? want.key : 'mark', want.el);
      else if (want.key !== B.key) { if (m >= 1 || RM) { if (B.key !== 'mark' || time > .9) go(want.key, want.el); } else fast = 3.2; }
      else { B.el = want.el; if (m >= 1) fast = 1; }
      if (wave && B.key === 'hero' && !B.solid && m >= 1) { delete cache.hero; go('hero', B.el); }
      if (wave && B.key === 'p:d9' && !B.solid && m >= 1) go('p:d9', B.el);
      if (cloud[B.key.slice(2)] && B.key[0] === 'p' && !B.solid && m >= 1) go(B.key, B.el);
    }
    if (!B) return;
    if (m < 1) { m = Math.min(1, m + dt / 1.5 * fast); if (m >= 1) fast = 1; }
    U.mixv.value = m; centre(A, U.cA.value, U.rA.value); centre(B, U.cB.value, U.rB.value); U.kA.value = A.s.kind; U.kB.value = B.s.kind;
    const isR = s => s.key === 'hero' ? 1 : 0, e = m * m * (3 - 2 * m); U.line.value = isR(A) * (1 - Math.min(1, e * 1.6)) + isR(B) * (isR(A) ? Math.min(1, e * 1.6) : e); if (FXN === 1) U.line.value *= .7;
    if (isR(B)) U.draw.value = RM ? 1.3 : Math.min(1.3, U.draw.value + dt * .8);
    U.fade.value += ((site.quiet ? .35 : 1) - U.fade.value) * (RM ? 1 : Math.min(1, dt * 4));
    U.mouse.value.lerp(mt, Math.min(1, dt * 11)); U.hov.value += (ht - U.hov.value) * Math.min(1, dt * 5);
    if (site.link) site.link(B.key, m, U.cB.value);
    U.hpx.value = H; netFor(B); setBlock(B.s.d.block, m); paint(dt);
  }
  let last = performance.now();
  R.setAnimationLoop(now => {
    const real = (now - last) / 1000; last = now; if (site.off) return;
    if (RM) { const k = (site.cur && site.cur.key) + scrollY + innerWidth + innerHeight + (site.spin || 0) + (site.tint || 0) + !!wave + Object.keys(cloud).length + !!site.quiet + (B && B.key); if (k === still) return; still = k; }
    tick(Math.min(.35, real));
    if (real < .4) { seen++; if (real > .026) slow++; if (seen === 90) { if (slow > 45 && ratio > .75) { ratio = Math.max(.75, ratio - .25); R.setPixelRatio(ratio); U.px.value = ratio; W = 0; } seen = slow = 0; } }
  });
  cv.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('live'));
  document.documentElement.classList.add('live');

  fetch(phone ? 'model/royal-wave-facade-s.bin' : 'model/royal-wave-facade.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
    // slab edges, balcony rails, fins and glazing seen from outside; the 4th value packs facing * 256 + brightness
    const q = new Int16Array(b), o = new Float32Array(N * 4), k = Math.min(N, q.length >> 2);
    for (let i = 0; i < k; i++) { for (let d = 0; d < 3; d++) o[i * 4 + d] = q[i * 4 + d] / 20000; const w = q[i * 4 + 3], g = w >> 8; o[i * 4 + 3] = (g ? g + 1 : 0) + Math.min(.98, (w & 255) / 250); }
    wave = pad(o, k);
  }).catch(e => { console.error('royal-wave', e); wave = project('d9'); });
  // while idle, prepare only the scenes next to the current one, so nothing far away is computed or downloaded
  const idle = window.requestIdleCallback || (f => setTimeout(f, 120)); let at = null, wasKey = '';
  const near = () => { const i = site.order.indexOf(site.cur?.key), k = [site.order[i + 1], site.order[i - 1]].find(k => k && !cache[k] && !asked[k.slice(2)] && k !== 'p:d9'); if (k) { shape(k); idle(near); } };
  setInterval(() => { const key = site.cur?.key; document.documentElement.classList.toggle('gather', !!key && key[0] === 'p' && (key === 'p:d9' ? !wave : !!waits(key))); if (key !== wasKey) { wasKey = key; site.spin = 0; clearTimeout(at); at = setTimeout(() => idle(near), 900); } }, 250);
  const tint = () => { const t = window.theme?.c; if (!t) return; U.lo.value.set(...t.lo); U.hi.value.set(...t.hi); U.ln.value.set(...t.ln); U.ink.value = t.ink; U.tint.value = window.theme.id === 'night' ? 0 : 1; still = ''; scene.traverse(o => { if (o.material?.uniforms && o.material.blending === G.CustomBlending) { o.material.blendDst = t.ink ? G.OneMinusSrcAlphaFactor : G.OneFactor; } }); site.tint = (site.tint || 0) + 1e-3; };
  tint(); addEventListener('theme', tint);


  setFx(1);
  const ask = location.hostname === 'localhost' ? new URLSearchParams(location.search).get('fx') : null;
  if (ask !== null) { // trial bar, only with ?fx in the address
    const L = document.documentElement.lang === 'en' ? 1 : 0, bar = document.createElement('div'), st = document.createElement('style');
    st.textContent = '#fxb{position:fixed;z-index:60;bottom:max(14px,env(safe-area-inset-bottom));right:20px;display:flex;align-items:center;gap:4px;padding:6px;border-radius:99px;background:rgba(8,16,36,.86);border:1px solid rgba(160,195,255,.28);backdrop-filter:blur(12px);color:#f5f8ff;font-size:15px}#fxb button{all:unset;box-sizing:border-box;cursor:pointer;min-width:44px;height:44px;text-align:center;border-radius:99px;font-size:20px}#fxb button:hover{background:rgba(160,195,255,.16)}#fxb button:focus-visible{outline:2px solid #a9c8ff}#fxb output{min-width:150px;text-align:center;font-weight:600}#fxb small{opacity:.7;margin-inline-end:8px;font-weight:400}@media(max-width:760px){#fxb{right:50%;transform:translateX(50%)}}@media print{#fxb{display:none}}';
    bar.id = 'fxb'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', L ? 'Particle style' : 'نوع الجزيئات');
    bar.innerHTML = '<button type="button">' + (L ? '‹' : '›') + '</button><output></output><button type="button">' + (L ? '›' : '‹') + '</button>';
    const [prev, next] = bar.querySelectorAll('button'), out = bar.querySelector('output'); prev.setAttribute('aria-label', L ? 'Previous style' : 'النوع السابق'); next.setAttribute('aria-label', L ? 'Next style' : 'النوع التالي');
    const show = n => { n = (n + FX.length) % FX.length; setFx(n); out.innerHTML = '<small>' + n + '/10</small>' + FX[n][L]; const u = new URL(location.href); u.searchParams.set('fx', n); history.replaceState(history.state, '', u); };
    prev.onclick = () => show(FXN - 1); next.onclick = () => show(FXN + 1); document.head.append(st); document.body.append(bar); show(Math.min(10, Math.max(0, parseInt(ask) || 0)));
  }
  if (location.hostname === 'localhost') window.sceneTest = { fx: setFx, settle() { site.update(); for (let i = 0; i < 260; i++) { const want = site.cur; tick(1 / 30); if (B && B.key === want.key && m >= 1 && i > 60) break; } return B.key + ' ' + m; }, get N() { return N; }, tick, cost() { const g = R.getContext(), p = new Uint8Array(4), t = performance.now(); for (let i = 0; i < 40; i++) { tick(.016); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); } return (performance.now() - t) / 40; } };
})();
