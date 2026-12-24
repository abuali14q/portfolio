// Points and an invisible blocker for the particle scene.
// file (gzip): u32 points, u32 vertices, u32 indices · int16 xyz per point · u8 brightness per point · (pad) · int16 vertices · u16 indices
import fs from 'fs'; import zlib from 'zlib'; import { MeshoptSimplifier as MS } from 'meshoptimizer';
let seed = 11; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, sub = (v, a, b) => [0, 1, 2].map(k => v[b * 3 + k] - v[a * 3 + k]), cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
export async function cloud(file, { edges, faces, solid, inside = () => false, fit = 1, yaw = .5, N = 90000, share = .5, target = 14000 }) {
  await MS.ready; const q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const [e] of edges) for (let j = 0; j < 6; j++) { const d = j % 3; q[d] = Math.min(q[d], e[j]); q[d + 3] = Math.max(q[d + 3], e[j]); }
  const h = Math.max(Math.hypot(q[3] - q[0], q[5] - q[2]) / 2 * fit, (q[4] - q[1]) / 2), M = [0, 1, 2].map(d => (q[d] + q[d + 3]) / 2), sc = x => Math.max(-32767, Math.min(32767, Math.round(x * 20000)));
  const cum = (a, w) => { let s = 0; const o = new Float64Array(a.length); a.forEach((x, i) => o[i] = s += w(x)); return o; }, pick = o => { const r = rnd() * o[o.length - 1]; let l = 0, u = o.length - 1; while (l < u) { const m = l + u >> 1; o[m] < r ? l = m + 1 : u = m; } return l; };
  const ce = cum(edges, ([e, w]) => Math.hypot(e[3] - e[0], e[4] - e[1], e[5] - e[2]) * w), cs = cum(faces, ([v, a, b, d, g]) => g * Math.hypot(...cross(sub(v, a, b), sub(v, a, d))));
  // the two wall directions get different greys, roofs the brightest, so corners read at a glance
  const A = [Math.sin(yaw), Math.cos(yaw)], tone = ([v, a, b, d, g, flat]) => { const n = cross(sub(v, a, b), sub(v, a, d)), l = Math.hypot(...n) || 1, x = (n[0] * A[0] + n[2] * A[1]) / l, y = n[1] / l; return flat ? .24 : .14 + .5 * y * y + .34 * Math.max(0, 1 - y * y) * (x * x); };
  const P = new Int16Array(N * 3), T = new Uint8Array(N);
  for (let i = 0; i < N; i++) { let p, w, n = 0; do if (i % 20 < share * 20) { const f = faces[pick(cs)], [v, a, b, d] = f; let s = rnd(), t = rnd(); if (s + t > 1) { s = 1 - s; t = 1 - t; } p = [0, 1, 2].map(k => v[a * 3 + k] * (1 - s - t) + v[b * 3 + k] * s + v[d * 3 + k] * t); w = tone(f); } else { const [e, , soft] = edges[pick(ce)], f = rnd(); p = [0, 1, 2].map(k => e[k] + (e[k + 3] - e[k]) * f); w = soft || 1; } while (inside(p) && n++ < 200); for (let k = 0; k < 3; k++) P[i * 3 + k] = sc((p[k] - M[k]) / h); T[i] = Math.round(w * 200); }
  // blocker: every solid part, thinned and normalised
  const V = [], I = [], total = solid.reduce((s, [, i]) => s + i.length, 0);
  for (const [v, ix] of solid) { let i = ix; if (total > target * 3) [i] = MS.simplify(ix, v, 3, Math.max(3, Math.floor(ix.length * target * 3 / total / 3) * 3), .004, ['Prune']); const m = new Map(); for (const j of i) { let k = m.get(j); if (k === undefined) { m.set(j, k = V.length / 3); for (let d = 0; d < 3; d++) V.push(sc((v[j * 3 + d] - M[d]) / h)); } I.push(k); } }
  const big = V.length / 3 > 65535; if (big) throw Error(file + ' blocker too large'); const pad = Buffer.alloc((4 - N * 7 % 4) % 4), out = zlib.gzipSync(Buffer.concat([Buffer.from(Uint32Array.of(N, V.length / 3, I.length).buffer), Buffer.from(P.buffer), Buffer.from(T.buffer), pad, Buffer.from(Int16Array.from(V).buffer), V.length % 2 ? Buffer.alloc(2) : Buffer.alloc(0), Buffer.from(Uint16Array.from(I).buffer)]), { level: 9 });
  fs.writeFileSync(file, out); console.log(file.split('/').pop(), 'KB', out.length >> 10, 'blocker tris', I.length / 3);
}
