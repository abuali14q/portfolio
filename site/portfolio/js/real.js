/* المجسمات الحقيقية للمشاريع: نفس ملفات الريفت المعروضة في جولاتها، مبسّطة.
   model/<id>.bin        المجسم للعارض ولجولة السيارة
   model/<id>-points.bin الجزيئات للصفحة الرئيسية (90 ألف نقطة، ونسخة -s للجوال بـ45 ألف، بتظليلها، ومعها كتلة مخفية تحجب اللي وراها) */
window.real = (() => {
  const ids = ['jish', 'madar', 'theater', 'mosque'], kept = {}, base = new URL('../model/', document.currentScript.src);
  const get = async f => { const r = await fetch(new URL(f, base)); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  async function read(id) {
    let b = await (await get(id + '.bin')).arrayBuffer();
    if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n;
    const m = a => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] * h.scale; return o; };
    return h.parts.map(([key, v, vn, i, ni, w, l, ln]) => ({ key, ...crease(m(new Int16Array(b, at + v, vn)), new (w === 4 ? Uint32Array : Uint16Array)(b, at + i, ni)), l: m(new Int16Array(b, at + l, ln)) }));
  }
  // flat walls keep sharp corners and curved shells stay smooth: a corner only averages faces within about 35 degrees
  function crease(v, ix) {
    const n = ix.length, f = new Float32Array(n), p = new Float32Array(n * 3), o = new Float32Array(n * 3), head = new Int32Array(v.length / 3).fill(-1), next = new Int32Array(n);
    for (let i = 0; i < n; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, x = v[b] - v[a], y = v[b + 1] - v[a + 1], z = v[b + 2] - v[a + 2], X = v[c] - v[a], Y = v[c + 1] - v[a + 1], Z = v[c + 2] - v[a + 2]; f[i] = y * Z - z * Y; f[i + 1] = z * X - x * Z; f[i + 2] = x * Y - y * X; }
    for (let i = 0; i < n; i++) { next[i] = head[ix[i]]; head[ix[i]] = i; for (let d = 0; d < 3; d++) p[i * 3 + d] = v[ix[i] * 3 + d]; }
    for (let i = 0; i < n; i++) { const t = i - i % 3, a = f[t], b = f[t + 1], c = f[t + 2], l = Math.hypot(a, b, c) || 1; let x = 0, y = 0, z = 0;
      for (let j = head[ix[i]]; j >= 0; j = next[j]) { const u = j - j % 3, d = a * f[u] + b * f[u + 1] + c * f[u + 2]; if (d >= .82 * l * Math.hypot(f[u], f[u + 1], f[u + 2])) { x += f[u]; y += f[u + 1]; z += f[u + 2]; } }
      const m = Math.hypot(x, y, z) || 1; o[i * 3] = x / m; o[i * 3 + 1] = y / m; o[i * 3 + 2] = z / m; }
    return { p, n: o };
  }
  return {
    face: { theater: -Math.PI / 2, mosque: 0, madar: 0, jish: 0 }, // extra turn on the drive, where the front looks at the road
    has: id => ids.includes(id),
    ready: id => !!kept[id]?.parts,
    load(id) { return kept[id] ??= read(id).then(p => { kept[id].parts = p; }).catch(e => { delete kept[id]; throw e; }); },
    // the same call the drawn models use: add(geometry, colour, null, ready-made lines)
    build(id, add, G = window.THREE) {
      const geo = (p, n) => { const g = new G.BufferGeometry(); g.setAttribute('position', new G.BufferAttribute(p, 3)); if (n) g.setAttribute('normal', new G.BufferAttribute(n, 3)); return g; };
      for (const p of kept[id].parts) add(geo(p.p, p.n), p.key, null, geo(p.l));
    },
    // particles plus the blocker that hides whatever stands behind a wall
    async points(id) {
      let b = await (await get(id + (matchMedia('(pointer:coarse)').matches || innerWidth < 760 ? '-points-s.bin' : '-points.bin'))).arrayBuffer();
      if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const [n, verts, ni] = new Uint32Array(b, 0, 3), nv = verts * 3, at = 12 + n * 7 + (4 - n * 7 % 4) % 4, q = new Int16Array(b, at, nv), v = new Float32Array(nv);
      for (let i = 0; i < nv; i++) v[i] = q[i] / 20000;
      return { n, p: new Int16Array(b, 12, n * 3), tone: new Uint8Array(b, 12 + n * 6, n), v, i: new Uint16Array(b, at + (nv + nv % 2) * 2, ni) };
    }
  };
})();
