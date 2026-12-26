// Memastikan semua rute dan orang tidak menembus dinding/meja. Jalankan: npm test
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 1 : any, apply: () => any, set: () => true });
globalThis.document = { createElement: () => any };
import fs from 'node:fs';
const { walls1, walls2, p1, p2, H1, S, rooms, route, shelters, beds, seats } = await import('../src/plan.js');
const { SC, ORDER, VO } = await import('../src/script.js'); const { Path } = await import('../src/actors.js');
let bad = 0; const seen = new Set(); const fail = m => { const k = m.replace(/@.*/, ''); if (!seen.has(k)) { seen.add(k); bad++; console.log('GAGAL', m); } };
const segs = f => (f === 1 ? walls1 : walls2).map((w, i) => { const P = f === 1 ? p1 : p2, a = P(...w.a), b = P(...w.b), X = w.a[1] === w.b[1], o = P(0, 0)[X ? 0 : 1]; return { i, X, fix: X ? a[1] : a[0], lo: X ? a[0] : a[1], hi: X ? b[0] : b[1], op: (w.o || []).filter(q => 'dgG'.includes(q[2])).map(q => [q[0] / S + o, q[1] / S + o]) }; });
const W = { 1: segs(1), 2: segs(2) };
function test(name, path, tables = true) {
  for (let d = 0; d <= path.total; d += .05) {
    const { p } = path.at(d), f = p.y > H1 - .3 ? 2 : p.y < .3 ? 1 : 0; if (!f) continue;
    for (const s of W[f]) { const u = s.X ? p.x : p.z, v = s.X ? p.z : p.x; if (Math.abs(v - s.fix) < .1 && u > s.lo && u < s.hi && !s.op.some(o => u >= o[0] && u <= o[1])) fail(`${name}: dinding L${f}#${s.i} @${p.x.toFixed(2)},${p.z.toFixed(2)}`); }
    if (f === 2) for (const [x, y, l, w] of [...beds, ...Object.values(seats)]) { const [a, c] = p2(x, y), [e, g] = p2(x + l, y + w); if (p.x > a && p.x < e && p.z > c && p.z < g) fail(`${name}: tempat tidur/duduk @${p.x.toFixed(2)},${p.z.toFixed(2)}`); }
    if (tables && f === 1) for (const [x, y, w, h, n] of shelters) { const [a, c] = p1(x, y), [e, g] = p1(x + w, y + h); if (p.x > a && p.x < e && p.z > c && p.z < g) fail(`${name}: meja ${n} @${p.x.toFixed(2)},${p.z.toFixed(2)}`); }
  }
}
for (const r of rooms) test('rute ' + r.n, new Path(route(r.at).pts));
for (const k of ORDER) { const s = SC[k];
  s.people(s.at).forEach((p, i) => { p.keys.filter(q => q.path && q.pose !== 'duck').forEach(q => test(`${k} orang ${i}`, q.path)); const l = p.keys.at(-1); if (l.path && l.t + l.path.total / l.v > s.total) fail(`${k} orang ${i}: belum sampai saat skenario berakhir`); for (let j = 1; j < p.keys.length; j++) if (p.keys[j].t <= p.keys[j - 1].t) fail(`${k} orang ${i}: urutan waktu`); for (let j = 1; j < p.keys.length; j++) { const a = p.keys[j - 1], b = p.keys[j]; if (a.path && a.t + a.path.total / a.v > b.t + .02) fail(`${k} orang ${i}: gerakan ${j - 1} terpotong`); } });
  s.steps.forEach((q, i) => { if (q.vo && !fs.existsSync(`assets/audio/${q.vo}.mp3`)) fail(`audio ${q.vo}`); (Array.isArray(q.routes) ? q.routes : []).forEach((r, j) => test(`${k} langkah ${i} panah ${j}`, new Path(r))); }); }
console.log(bad ? `${bad} masalah` : 'Semua rute, orang, dan audio lolos'); process.exit(bad ? 1 : 0);
