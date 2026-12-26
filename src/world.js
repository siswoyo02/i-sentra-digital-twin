import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { S, H1, H2, p1, p2, walls1, walls2, shelters, rooms, nodes, beds, seats } from './plan.js';

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
export const M = {
  wall: lam(0xf1efe9), wallIn: lam(0xe8e9ea), cap: lam(0x3b4a5c), frame: lam(0x23282e), glass: lam(0x5f8fb8, { transparent: true, opacity: .55 }),
  door: lam(0x6b3a2a), roof: lam(0xa3adb6), fascia: lam(0x24272b), soffit: lam(0xf3f3f0), slab: lam(0xc9ccd0), stair: lam(0xb9a78d), rail: lam(0x59636e),
  wood: lam(0x8a5a37), table: lam(0x8a5a37, { transparent: true }), chair: lam(0x2c4f7c), sofa: lam(0x3f6f78), white: lam(0xf5f5f5), dark: lam(0x2a2f36), steel: lam(0xaeb6bd),
  green: lam(0x3f9a44), green2: lam(0x2f7f3b), green3: lam(0x58b04e), trunk: lam(0x7a5a3d), grass: lam(0x6fae54), curb: lam(0xa9a7a1), hill: lam(0x7fa883), hill2: lam(0x9bb7b4),
  red: lam(0xd52b1e), bin: lam(0x1f5f9c), cushion: lam(0x6fa3a8), blanket: lam(0x3f6f94), runner: lam(0xd9b25f), shade: lam(0xffe2a8), lamp: lam(0x4a5058), sign: lam(0x00843d),
};
class Batch {
  constructor() { this.m = new Map(); }
  add(mat, g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g.clone(); g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g);
  }
  box(mat, x0, x1, y0, y1, z0, z1) { this.add(mat, new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  cyl(mat, x, y0, y1, z, r, r2 = r, n = 8) { this.add(mat, new THREE.CylinderGeometry(r2, r, y1 - y0, n), x, (y0 + y1) / 2, z); }
  build(shadow = true) {
    const g = new THREE.Group();
    for (const [mat, l] of this.m) { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = shadow && mat !== M.glass; m.receiveShadow = true; g.add(m); }
    return g;
  }
}
const OPEN = { d: [0, 2.2], g: [0, 2.4], G: [0, 2.5], W: [.35, 2.8], w: [1, 2.6], s: [2.1, 2.7], t: [1.5, 2.9], v: [.95, 1.45] };

function buildWalls(list, P, y0, H, cut) {
  const b = new Batch(), top = cut || H;
  for (const w of list) {
    const [ax, az] = P(...w.a), [bx, bz] = P(...w.b), alongX = w.a[1] === w.b[1], t = w.t || (w.ext ? .2 : .13);
    const o0 = alongX ? P(0, 0)[0] : P(0, 0)[1], fix = alongX ? az : ax, h = Math.min(w.h || H, cut ? w.cutH || top : top), mat = w.ext ? M.wall : M.wallIn;
    const seg = (m, u0, u1, lo, hi, tt = t) => { hi = Math.min(hi, h); if (u1 - u0 < .01 || hi - lo < .01) return;
      alongX ? b.box(m, u0, u1, y0 + lo, y0 + hi, fix - tt / 2, fix + tt / 2) : b.box(m, fix - tt / 2, fix + tt / 2, y0 + lo, y0 + hi, u0, u1);
    };
    const cap = (u0, u1, at) => { if (cut && at >= h - .001) { const e = .012; alongX ? b.box(M.cap, u0, u1, y0 + h, y0 + h + .03, fix - t / 2 - e, fix + t / 2 + e) : b.box(M.cap, fix - t / 2 - e, fix + t / 2 + e, y0 + h, y0 + h + .03, u0, u1); } };
    let u = (alongX ? ax : az) - t / 2; const end = (alongX ? bx : bz) + t / 2;
    for (const [f, g, k] of [...(w.o || [])].sort((p, q) => p[0] - q[0])) {
      const u0 = f / S + o0, u1 = g / S + o0, [lo, hi] = OPEN[k];
      seg(mat, u, u0, 0, h); cap(u, u0, h);
      seg(mat, u0, u1, 0, lo); if (lo >= h || hi < h) cap(u0, u1, h); seg(mat, u0, u1, hi, h);
      if ('WwstG'.includes(k)) {
        seg(M.glass, u0, u1, lo, hi, .04);
        const F = .07, mid = (u0 + u1) / 2;
        seg(M.frame, u0, u0 + F, lo, hi, t + .04); seg(M.frame, u1 - F, u1, lo, hi, t + .04); seg(M.frame, mid - F / 2, mid + F / 2, lo, hi, .1);
        seg(M.frame, u0, u1, lo, lo + F, t + .04); seg(M.frame, u0, u1, hi - F, hi, t + .04);
      } else if (k === 'v') {
        seg(M.frame, u0, u0 + .06, lo, hi, t + .06); seg(M.frame, u1 - .06, u1, lo, hi, t + .06); seg(M.frame, u0, u1, hi, hi + .05, t + .06); seg(M.wood, u0, u1, lo - .05, lo, t + .2);
      } else if (k === 'd') { // daun pintu terbuka
        seg(M.frame, u0, u0 + .05, 0, hi, t + .05); seg(M.frame, u1 - .05, u1, 0, hi, t + .05);
        const dh = Math.min(hi, h) - .02, L = u1 - u0 - .1, s = w.ext ? -1 : 1;
        alongX ? b.box(M.door, u0 + .03, u0 + .08, y0, y0 + dh, fix, fix + s * L) : b.box(M.door, fix, fix - s * L, y0, y0 + dh, u0 + .03, u0 + .08);
      }
      u = u1;
    }
    seg(mat, u, end, 0, h); cap(u, end, h);
  }
  return b.build();
}

function railing(b, x0, z0, x1, z1, y, h = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .3)), ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i <= n; i++) b.add(M.rail, new THREE.BoxGeometry(.03, h, .03), x0 + (x1 - x0) * i / n, y + h / 2, z0 + (z1 - z0) * i / n);
  b.add(M.rail, new THREE.BoxGeometry(L, .06, .07), (x0 + x1) / 2, y + h, (z0 + z1) / 2, ry);
}
const flat = (pts, y, mat, holes = []) => { // poligon datar menghadap atas
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); holes.forEach(h => sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], -p[1])))));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m;
};
const slab = (pts, y0, y1, holes = []) => {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); holes.forEach(h => sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], -p[1])))));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }), M.slab); m.rotation.x = -Math.PI / 2; m.position.y = y0; m.castShadow = m.receiveShadow = true; return m;
};
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const OUT = [[0, 0], [6, 0], [6, 3], [18, 3], [18, 15], [0, 15]];

function roomFloors(f) {
  const g = new THREE.Group(), P = f === 1 ? p1 : p2, y = f === 1 ? .012 : H1 + .012;
  rooms.filter(r => r.f === f).forEach((r, i) => {
    const a = P(r.r[0], r.r[1]), b = P(r.r[2], r.r[3]);
    if (r.id === 'kor') return;
    if (r.id === 'se') { g.add(flat([p2(895, 586), p2(1095, 586), p2(1095, 851), p2(830, 851), p2(830, 718), p2(895, 718)], y, lam(r.c))); return; }
    g.add(flat(rect(...a, ...b), y + (r.id === 'lounge' ? .004 : 0), lam(r.c)));
  });
  if (f === 2) {
    for (const r of [[301, 322, 505, 393], [968, 515, 1095, 586], [968, 586, 1095, 655]]) g.add(flat(rect(...p2(r[0], r[1]), ...p2(r[2], r[3])), y + .006, lam(0xc4d6dc)));
    // sajadah menghadap barat (sisi as A denah); imam di depan
    const t = canvasTex(256, 144, (c, w, h) => { c.fillStyle = '#8c2f39'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e6c67a'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#1f5a48'; c.beginPath(); c.moveTo(232, 26); c.lineTo(90, 26); c.quadraticCurveTo(52, 34, 28, 72); c.quadraticCurveTo(52, 110, 90, 118); c.lineTo(232, 118); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = '#e6c67a'; c.beginPath(); c.arc(92, 72, 13, 0, 7); c.fill(); });
    const m = [[340, 785]]; for (const x of [403, 458, 513, 568]) for (const z of [748, 780, 812]) m.push([x, z]);
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.12, .63).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t }), m.length); im.receiveShadow = true;
    m.forEach((q, i) => { const [X, Z] = p2(...q); im.setMatrixAt(i, new THREE.Matrix4().makeTranslation(X, y + .02, Z)); }); im.computeBoundingSphere(); g.add(im);
  }
  return g;
}

function furniture1() {
  const b = new Batch(), t = new Batch();
  for (const [x, y, w, h] of shelters) {
    const [x0, z0] = p1(x, y), [x1, z1] = p1(x + w, y + h);
    t.box(M.table, x0, x1, .92, 1, z0, z1);
    for (const u of [x0 + .06, x1 - .06]) for (const v of [z0 + .06, z1 - .06]) b.box(M.wood, u - .05, u + .05, 0, .92, v - .05, v + .05);
  }
  const chair = (x, y, r) => { const [X, Z] = p1(x, y), c = Math.cos(r), s = Math.sin(r);
    b.add(M.chair, new THREE.BoxGeometry(.42, .07, .42), X, .46, Z, r); b.add(M.chair, new THREE.BoxGeometry(.42, .45, .06), X + s * .2, .72, Z + c * .2, r); b.cyl(M.dark, X, 0, .43, Z, .04); };
  for (const x of [355, 455]) { chair(x, 302, Math.PI); chair(x, 404, 0); }
  chair(318, 353, -Math.PI / 2); chair(405, 302, Math.PI); chair(405, 404, 0);
  for (const x of [640, 700, 850, 910]) { chair(x, 560, Math.PI); chair(x, 664, 0); }
  // sofa lounge
  const sofa = (x, y, w, d, face) => { const [X, Z] = p1(x, y); b.box(M.sofa, X, X + w, .1, .45, Z, Z + d); face === 'w' ? b.box(M.sofa, X + w - .2, X + w, .1, .85, Z, Z + d) : b.box(M.sofa, X, X + w, .1, .85, Z, Z + .2); };
  sofa(1022, 500, .9, 2, 'w'); sofa(1022, 640, .9, 2, 'w');
  { const [X, Z] = p1(985, 600); b.box(M.wood, X, X + .6, .3, .38, Z, Z + .8); }
  // dapur
  { const [X, Z] = p1(541, 360); b.box(M.white, X, X + .6, 0, .9, Z, Z + 2.6); b.box(M.dark, X, X + .62, .9, .94, Z, Z + 2.6); b.box(M.steel, X, X + .7, 0, 1.8, Z, Z + .7);
    const [q, r] = p1(588, 446); b.box(M.steel, q, q + 1.1, 0, .9, r, r + .75); b.box(M.dark, q, q + 1.1, .9, .93, r, r + .75); }
  // rak bar, kloset, meja lobby
  { const [X, Z] = p1(760, 358); b.box(M.wood, X, X + 3, 0, 1.3, Z, Z + .35); }
  for (const x of [297, 341, 384, 427]) { const [X, Z] = p1(x, 505); b.box(M.white, X - .2, X + .2, 0, .42, Z - .3, Z + .3); }
  { const [X, Z] = p1(420, 755); b.box(M.wood, X, X + 1.2, 0, 1, Z, Z + .4); }
  for (const q of [[290, 235], [1050, 370], [555, 868], [1050, 862], [470, 822]]) plant(b, ...p1(...q), 0);
  const g = b.build(); g.add(t.build()); return g;
}
function plant(b, x, z, y) { b.cyl(M.white, x, y, y + .35, z, .14, .19); for (let i = 0; i < 3; i++) b.add(M.green, new THREE.IcosahedronGeometry(.26, 0), x + Math.cos(i * 2) * .1, y + .6 + i * .2, z + Math.sin(i * 2) * .1, i); }
function furniture2() {
  const b = new Batch(), y = H1;
  const bx = (m, x0, z0, x1, z1, lo, hi) => { const [a, c] = p2(x0, z0), [d, e] = p2(x1, z1); b.box(m, a, d, y + lo, y + hi, c, e); };
  const chair = (px, py, r) => { const [X, Z] = p2(px, py); b.add(M.chair, new THREE.BoxGeometry(.45, .08, .45), X, y + .47, Z, r); b.cyl(M.dark, X, y, y + .44, Z, .05); b.add(M.chair, new THREE.BoxGeometry(.45, .5, .06), X + Math.sin(r) * .2, y + .75, Z + Math.cos(r) * .2, r); };
  // kamar tamu: tempat tidur, nakas, lampu, lemari, meja
  for (const [x, z, l, w, s] of beds) {
    const W0 = s === 'w', X = u => W0 ? x + u : x + l - u, seg = (m, u0, u1, z0, z1, lo, hi) => bx(m, Math.min(X(u0), X(u1)), z0, Math.max(X(u0), X(u1)), z1, lo, hi);
    seg(M.wood, 0, 4, z - 3, z + w + 3, 0, 1.1); seg(M.wood, 4, l, z, z + w, .08, .3); seg(M.white, 4, l - 1, z + 1, z + w - 1, .3, .56);
    seg(M.blanket, 34, l, z - .5, z + w + .5, .34, .6); seg(M.runner, l - 22, l - 8, z - 1, z + w + 1, .34, .625);
    for (const k of [z + 5, z + w / 2 + 3]) seg(M.white, 7, 26, k, k + w / 2 - 8, .56, .7);
    for (const k of [z - 20, z + w + 5]) { seg(M.wood, 1, 17, k, k + 15, 0, .5); const [q, r] = p2(X(9), k + 7.5); b.cyl(M.steel, q, y + .5, y + .7, r, .03); b.cyl(M.shade, q, y + .7, y + .93, r, .14, .1); }
  }
  bx(M.wood, 538, 196, 561, 262, 0, 1.95); bx(M.wood, 960, 488, 1035, 511, 0, 1.95); bx(M.wood, 1010, 659, 1085, 682, 0, 1.95);
  bx(M.wood, 425, 298, 490, 318, .7, .76); bx(M.dark, 435, 314, 480, 317, .85, 1.3); bx(M.wood, 950, 326, 1015, 346, .7, .76); bx(M.dark, 960, 327, 1005, 330, .85, 1.3); bx(M.wood, 915, 828, 980, 847, .7, .76); bx(M.dark, 925, 844, 970, 847, .85, 1.3);
  for (const [q, r] of [[427, 300], [487, 300], [952, 328], [1012, 328], [917, 830], [977, 830]]) bx(M.wood, q - 1.5, r, q + 1.5, r + 15, 0, .7);
  chair(457, 288, Math.PI); chair(982, 358, 0); chair(947, 816, Math.PI);
  // kamar mandi dalam
  for (const [q, r] of [[430, 378], [1078, 550], [1078, 620]]) bx(M.white, q - 9, r - 9, q + 9, r + 9, 0, .42);
  bx(M.white, 375, 372, 400, 389, .7, .85); bx(M.white, 1010, 570, 1035, 583, .7, .85); bx(M.white, 1010, 590, 1035, 603, .7, .85); bx(M.glass, 459, 326, 461, 389, 0, 1.3);
  // mushola: rak mukena, rak Al-Qur'an, rak sepatu di luar pintu
  bx(M.wood, 700, 832, 755, 847, 0, 1.2); for (let i = 0; i < 7; i++) bx(i % 2 ? M.green2 : M.runner, 703 + i * 7, 830, 708 + i * 7, 836, .75, 1.05);
  bx(M.steel, 620, 838, 680, 841, 1.25, 1.3); bx(M.steel, 620, 838, 622, 841, 0, 1.3); bx(M.steel, 678, 838, 680, 841, 0, 1.3); for (let i = 0; i < 5; i++) bx(M.white, 626 + i * 11, 836, 634 + i * 11, 843, .35, 1.25);
  { // tempat duduk santai setelah salat: sofa menempel dinding utara mushola, satu kursi, meja kecil
    const [x, z, w, d] = seats.sofa, [cx, cz, cw, cd] = seats.chair, [tx, tz, tw, td] = seats.table;
    bx(M.sofa, x, z, x + w, z + d, .1, .4); bx(M.sofa, x, z, x + w, z + 9, .4, .85); bx(M.sofa, x, z, x + 7, z + d, .4, .62); bx(M.sofa, x + w - 7, z, x + w, z + d, .4, .62);
    for (const k of [0, 1]) { bx(M.cushion, x + 8 + k * 34.5, z + 9, x + 41.5 + k * 34.5, z + d - 1, .4, .5); bx(M.runner, x + 12 + k * 40, z + 9, x + 28 + k * 40, z + 14, .5, .8); }
    bx(M.sofa, cx, cz, cx + cw, cz + cd, .1, .4); bx(M.sofa, cx + cw - 8, cz, cx + cw, cz + cd, .4, .85); bx(M.sofa, cx, cz, cx + cw, cz + 5, .4, .62); bx(M.sofa, cx, cz + cd - 5, cx + cw, cz + cd, .4, .62); bx(M.cushion, cx + 1, cz + 6, cx + cw - 8, cz + cd - 6, .4, .5);
    bx(M.wood, tx, tz, tx + tw, tz + td, .36, .42); for (const u of [tx + 2, tx + tw - 4]) for (const v of [tz + 2, tz + td - 4]) bx(M.wood, u, v, u + 2, v + 2, 0, .36);
  }
  bx(M.wood, 546, 699, 562, 714, 0, .45);
  for (const x of [324, 368, 411, 455]) { const [X, Z] = p2(x, 415); b.box(M.white, X - .2, X + .2, y, y + .42, Z - .3, Z + .3); }
  { const [a, c] = p2(305, 571), [d, e] = p2(482, 597); b.box(M.wood, a, d, y, y + 1, c, e); }
  for (const q of [[550, 280], [585, 340], [875, 340], [1078, 340]]) plant(b, ...p2(...q), y);
  // railing void + tangga
  const [vx, vz] = p2(567, 454), [wx, wz] = p2(830, 714); railing(b, vx, vz, wx, vz, y, 1.05); railing(b, vx, vz, vx, wz, y, 1.05); railing(b, wx, vz, wx, wz, y, 1.05);
  return b.build();
}
function stairs() {
  const b = new Batch(), n = 11, r = H1 / 22, tr = 3.1 / n;
  b.box(M.stair, .1, 1, H1 / 2 - .15, H1 / 2, 9.3, 11.95);
  for (let i = 0; i < n; i++) {
    b.box(M.stair, 1 + i * tr, 1 + (i + 1) * tr, H1 / 2 + i * r - .02, H1 / 2 + (i + 1) * r, 9.3, 10.5);
    b.box(M.stair, 1 + i * tr, 1 + (i + 1) * tr, Math.max(0, H1 / 2 - (i + 1) * r - .2), H1 / 2 - i * r - r * .0, 10.75, 11.95);
  }
  const rail = (y0, y1, z) => { const L = Math.hypot(3.1, y1 - y0); b.add(M.rail, new THREE.BoxGeometry(L, .06, .06), 2.55, (y0 + y1) / 2 + .9, z, 0, 0, Math.atan2(y1 - y0, 3.1)); for (let i = 0; i <= 6; i++) b.box(M.rail, 1 + i * 3.1 / 6 - .015, 1 + i * 3.1 / 6 + .015, y0 + (y1 - y0) * i / 6, y0 + (y1 - y0) * i / 6 + .9, z - .015, z + .015); };
  rail(H1 / 2, H1, 10.55); rail(H1 / 2, 0, 10.72);
  return b.build();
}
function roof() {
  const g = new THREE.Group(), s = .4, e = 1.8, y = H1 + H2, h = v => y + v * s;
  const V = [], tri = (a, b, c) => V.push(...a, ...b, ...c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  // perisai utama 18x12 + sayap 6x3, lereng sama sehingga lembahnya bertemu tepat
  const x0 = -e, x1 = 18 + e, z0 = 3 - e, z1 = 15 + e, R = 7.8;
  const A = [x0, y, z0], B = [x1, y, z0], C = [x1, y, z1], D = [x0, y, z1], r0 = [x0 + R, h(R), 9], r1 = [x1 - R, h(R), 9];
  quad(D, C, r1, r0); quad(B, A, r0, r1); tri(A, D, r0); tri(C, B, r1);
  const q = [3, h(4.8), 3], v = [3, h(4.8), 6];
  tri([7.8, y, -e], [x0, y, -e], q); quad([x0, y, -e], A, v, q); quad([7.8, y, z0], [7.8, y, -e], q, v);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xa3adb6, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true; g.add(m);
  // alur atap metal
  const L = [], line = (a, b) => L.push(...a, ...b), k = .02;
  for (let x = x0 + .4; x < x1; x += .4) { const d = Math.min(x - x0, x1 - x, R); line([x, y + k, z1], [x, h(d) + k, z1 - d]); if (x > 7.8) line([x, y + k, z0], [x, h(d) + k, z0 + d]); }
  for (let z = z0 + .4; z < z1; z += .4) { const d = Math.min(z - z0, z1 - z, R); line([x1, y + k, z], [x1 - d, h(d) + k, z]); line([x0, y + k, z], [x0 + d, h(d) + k, z]); }
  for (let z = -e + .4; z < z0; z += .4) { const d = Math.min(z + e, 4.8); line([x0, y + k, z], [x0 + d, h(d) + k, z]); line([7.8, y + k, z], [7.8 - d, h(d) + k, z]); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x7f8a94, transparent: true, opacity: .55 })));
  const outl = [[x0, -e], [7.8, -e], [7.8, z0], [x1, z0], [x1, z1], [x0, z1]];
  const so = slab(outl, y - .12, y - .02); so.material = M.soffit; g.add(so);
  const b = new Batch(); outl.forEach((p, i) => { const n = outl[(i + 1) % 6], a = .06; b.box(M.fascia, Math.min(p[0], n[0]) - a, Math.max(p[0], n[0]) + a, y - .25, y + .06, Math.min(p[1], n[1]) - a, Math.max(p[1], n[1]) + a); });
  b.box(M.steel, r0[0], r1[0], h(R) - .05, h(R) + .07, 8.9, 9.1); g.add(b.build());
  return g;
}
function facade() { // balkon, panel pintu cokelat, AC
  const b = new Batch(), y = H1;
  b.box(M.soffit, -1.3, 6, y - .3, y, 15.1, 16.4); b.box(M.soffit, -1.3, -.1, y - .3, y, 12.3, 15.1); b.box(M.soffit, 8, 11.6, y - .3, y, 15.1, 16.4);
  railing(b, -1.22, 12.4, -1.22, 16.3, y, .95); railing(b, -1.22, 16.3, 5.9, 16.3, y, .95); railing(b, 5.9, 16.3, 5.9, 15.2, y, .95); railing(b, -1.22, 12.4, -.1, 12.4, y, .95);
  railing(b, 8.1, 15.2, 8.1, 16.3, y, .95); railing(b, 8.1, 16.3, 11.5, 16.3, y, .95); railing(b, 11.5, 16.3, 11.5, 15.2, y, .95);
  b.box(M.door, -.16, -.1, 0, 2.7, 12.9, 14.1);
  for (const x of [12.2, 15.9]) { b.box(M.white, x, x + .9, .1, .8, 15.4, 15.75); b.add(M.dark, new THREE.CylinderGeometry(.26, .26, .02, 14), x + .35, .45, 15.77, 0, Math.PI / 2); }
  return b.build();
}

export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function site() {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(420, 48), lam(0x82b665)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.12; ground.receiveShadow = true; g.add(ground);
  const pave = canvasTex(512, 512, (c, w) => { c.fillStyle = '#a89f95'; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = 150 + rnd() * 26 | 0; c.fillStyle = `rgb(${v + 12},${v + 3},${v - 6})`; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(.18, .18);
  const pm = new THREE.MeshLambertMaterial({ map: pave });
  g.add(flat(rect(-26, -10, 27, 34), -.03, pm));
  const b = new Batch();
  const lawn = (x0, z0, x1, z1) => { b.box(M.curb, x0 - .15, x1 + .15, -.1, .06, z0 - .15, z1 + .15); b.box(M.grass, x0, x1, 0, .1, z0, z1); };
  lawn(-1.9, 1.2, -.3, 11.8); lawn(20, -8, 26, 32); lawn(8, -9, 19, -3); lawn(-25, 27, -8, 33); lawn(7, 27, 18, 33); lawn(-25, 4, -17, 20);
  // garis bata merah area parkir
  for (const z of [6, 11, 16, 21]) b.box(lamRed, -16, -7, -.03, -.012, z - .08, z + .08);
  b.box(lamRed, -7.1, -6.9, -.03, -.012, 3, 25);
  const tree = (x, z, s, k) => { b.cyl(M.trunk, x, 0, 2.2 * s, z, .16 * s, .1 * s, 6); const m = [M.green, M.green2, M.green3][k % 3];
    for (let i = 0; i < 4; i++) b.add(m, new THREE.IcosahedronGeometry((1.15 - i * .12) * s, 0), x + Math.cos(i * 1.9 + k) * .55 * s, (2.5 + i * .5) * s, z + Math.sin(i * 1.9 + k) * .55 * s, i + k); };
  [[22, -4, 1.2], [23.5, 3, 1], [22, 10, 1.25], [23.6, 17, 1.05], [22.4, 25, 1.2], [10, -6.5, 1], [14, -6, 1.2], [17.5, -6.8, .9], [-21, 7, 1.1], [-20, 13, 1.25], [-22, 18, 1], [-22, 30, 1.2], [-15, 30, 1], [10, 30, 1.1], [15.5, 30.5, 1.2]].forEach((t, i) => tree(...t, i));
  // tanaman tepi dinding barat
  for (let i = 0; i < 9; i++) b.add(i % 2 ? M.green : M.green3, new THREE.IcosahedronGeometry(.3 + rnd() * .16, 0), -1.1 - rnd() * .4, .3, 1.8 + i * 1.15, i);
  for (const z of [3.6, 8.6]) { b.cyl(M.trunk, -1.2, 0, 3.4, z, .05, .03, 5); for (let i = 0; i < 4; i++) b.add(M.green, new THREE.IcosahedronGeometry(.42, 0), -1.2 + (i % 2 ? .4 : -.35), 1.7 + i * .6, z + (i % 2 ? .25 : -.2), i); }
  const lamp = (x, z) => { b.box(M.curb, x - .2, x + .2, 0, .2, z - .2, z + .2); b.cyl(M.lamp, x, .2, 3.8, z, .05); b.cyl(M.lamp, x, 3.8, 3.95, z, .32); };
  lamp(-3, 6); lamp(20.6, 13); lamp(-15, 26); lamp(6, 25);
  // tangga luar + bangunan di belakang (barat laut), seperti foto
  b.box(M.wall, -13, -1, 0, 2.6, -15, -9.4); b.box(M.soffit, -13.4, -.6, 2.6, 2.85, -15.4, -9); b.box(M.glass, -5, -2, .2, 2.3, -9.42, -9.36);
  for (let i = 0; i < 14; i++) b.box(M.curb, -9.6 + i * .3, -9.3 + i * .3, 0, (i + 1) * .2, -8.9, -7.2);
  railing(b, -5.4, -7.2, -5.4, -8.9, 2.8);
  { const L = Math.hypot(4.2, 2.8); b.add(M.rail, new THREE.BoxGeometry(L, .06, .06), -7.5, 2.4, -7.2, 0, 0, Math.atan2(2.8, 4.2)); for (let i = 0; i <= 10; i++) b.box(M.rail, -9.6 + i * .42 - .02, -9.6 + i * .42 + .02, i * .28, i * .28 + 1, -7.22, -7.18); }
  b.box(M.bin, -7.6, -7, 0, .95, -3.6, -3); b.box(M.bin, -8.4, -7.8, 0, .95, -3.6, -3); // tempat sampah biru di foto
  g.add(b.build());
  // hutan & bukit latar
  const far = new Batch();
  for (let i = 0; i < 170; i++) { const a = rnd() * 6.283, r = 42 + rnd() * 60, s = 1.3 + rnd() * 1.5; const x = 5 + Math.cos(a) * r, z = 8 + Math.sin(a) * r; far.cyl(M.trunk, x, -.1, 2 * s, z, .15 * s, .1 * s, 5); far.add(rnd() > .5 ? M.green2 : M.green, new THREE.IcosahedronGeometry(1.4 * s, 0), x, 2.9 * s, z, i); far.add(M.green, new THREE.IcosahedronGeometry(.95 * s, 0), x + .5 * s, 4 * s, z, i); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 250 + rnd() * 70; far.add(i % 2 ? M.hill : M.hill2, new THREE.ConeGeometry(60 + rnd() * 45, 16 + rnd() * 24, 9), Math.cos(a) * r, 6, Math.sin(a) * r, i); }
  g.add(far.build(false));
  return g;
}
const lamRed = lam(0xa3594a);

const F = '800 %px "Nunito Variable", "Segoe UI", sans-serif';
const runner = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 10; c.lineCap = c.lineJoin = 'round'; for (const l of [[56, 30, 44, 58], [54, 36, 70, 44, 80, 38], [52, 36, 38, 40, 30, 50], [44, 58, 58, 72, 56, 90], [44, 58, 34, 74, 20, 76]]) { c.beginPath(); for (let i = 0; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); c.stroke(); } c.beginPath(); c.arc(63, 16, 9, 0, 7); c.fill(); c.restore(); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export function label(text, { bg = '#14305c', fg = '#fff', icon, size = .03, sub } = {}) {
  const m = document.createElement('canvas').getContext('2d'); m.font = F.replace('%', 44); const tw = m.measureText(text).width, w = Math.ceil(tw + 44 + (icon ? 66 : 0)), h = 76;
  const t = canvasTex(w, h, c => { c.fillStyle = bg; rr(c, 0, 0, w, h, 14); if (icon) runner(c, 12, 8, 60); c.fillStyle = fg; c.font = F.replace('%', 44); c.textBaseline = 'middle'; c.fillText(text, icon ? 82 : 22, h / 2 + 3); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, transparent: true })); s.scale.set(size * w / h, size, 1); s.renderOrder = 10; return s;
}
function assembly() {
  const g = new THREE.Group(), [x, , z] = nodes.ap.p;
  const t = canvasTex(400, 520, (c, w, h) => { c.fillStyle = '#fff'; rr(c, 0, 0, w, h, 28); c.fillStyle = '#00843d'; rr(c, 12, 12, w - 24, h - 24, 20); c.save(); c.translate(50, 40); c.scale(3, 3); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
    for (const l of [[8, 8, 26, 26], [26, 14, 26, 26, 14, 26], [92, 8, 74, 26], [74, 14, 74, 26, 86, 26], [8, 92, 26, 74], [14, 74, 26, 74, 26, 86], [92, 92, 74, 74], [86, 74, 74, 74, 74, 86]]) { c.beginPath(); for (let i = 0; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); c.stroke(); }
    [[38, 42, 6], [50, 38, 6.5], [62, 42, 6]].forEach(a => { c.beginPath(); c.arc(...a, 0, 7); c.fill(); }); rr(c, 32, 50, 12, 22, 5); rr(c, 44, 47, 12, 26, 5); rr(c, 56, 50, 12, 22, 5); c.restore();
    c.font = F.replace('%', 54); c.textAlign = 'center'; c.fillText('ASSEMBLY', w / 2, 410); c.fillText('POINT', w / 2, 470); });
  const b = new Batch(); b.cyl(M.steel, x - 1.7, 0, 3.1, z - 1.9, .05); b.add(M.sign, new THREE.BoxGeometry(1.3, 1.7, .05), x - 1.7, 2.6, z - 1.9, -.35); g.add(b.build());
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), new THREE.MeshBasicMaterial({ map: t, transparent: true })); s.position.set(x - 1.7 + Math.sin(-.35) * .04, 2.6, z - 1.9 + Math.cos(-.35) * .04); s.rotation.y = -.35; g.add(s);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ color: 0x00843d, transparent: true, opacity: .28 })); pad.rotation.x = -Math.PI / 2; pad.position.set(x, .02, z); g.add(pad);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.4, 48), new THREE.MeshBasicMaterial({ color: 0x00a651 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .03, z); g.add(ring);
  return { g, ring };
}

export function buildWorld(scene) {
  const W = {}; const grp = (...k) => { const g = new THREE.Group(); g.add(...k); scene.add(g); return g; };
  W.site = grp(site());
  const as = assembly(); W.ap = grp(as.g); W.ring = as.ring;
  W.f1 = grp(slab(OUT, -.12, 0), roomFloors(1), furniture1(), stairs());
  W.w1 = grp(buildWalls(walls1, p1, 0, H1, 0)); W.w1c = grp(buildWalls(walls1, p1, 0, H1, 1.35));
  const hs = [rect(.1, 9.28, 4.1, 11.95), rect(6.05, 6.02, 11.98, 11.9)];
  W.f2 = grp(slab(OUT, H1 - .25, H1, hs), roomFloors(2), furniture2());
  W.w2 = grp(buildWalls(walls2, p2, H1, H2, 0)); W.w2c = grp(buildWalls(walls2, p2, H1, H2, 1.35));
  W.fac = grp(facade()); W.roof = grp(roof());
  // label
  const at = (s, x, y, z) => { s.position.set(x, y, z); return s; };
  const lab = f => rooms.filter(r => r.f === f).map(r => at(label(r.n, { size: .021 }), ...(([a, b]) => [a, (f === 1 ? 0 : H1) + 1.5, b])((f === 1 ? p1 : p2)(...r.lab))));
  W.lab1 = grp(...lab(1)); W.lab2 = grp(...lab(2), at(label('Void', { size: .021, bg: '#a3261c' }), 9, H1 + .4, 9), at(label('Tangga', { size: .021, bg: '#8a6a00' }), 2, H1 + 1, 10.6));
  const ex = (t, x, y) => { const [a, b] = p1(x, y); return at(label(t, { bg: '#00843d', icon: 1, size: .03 }), a, 2.5, b); };
  W.exits = grp(ex('EXIT 1', 365, 880), ex('EXIT 2', 590, 262), ex('EXIT', 660, 318), ex('EXIT', 988, 318));
  W.apLab = grp(at(label('TITIK KUMPUL', { bg: '#00843d', size: .032 }), nodes.ap.p[0], 4.3, nodes.ap.p[2]));
  // sorotan meja kokoh
  const hl = new THREE.Group(); for (const [x, y, w, h] of shelters) { const [a, c] = p1(x - 12, y - 12), [d, e] = p1(x + w + 12, y + h + 12); const g = new THREE.BufferGeometry().setFromPoints([...rect(a, c, d, e), [a, c]].map(p => new THREE.Vector3(p[0], .06, p[1]))); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0x00c853, dashSize: .25, gapSize: .15 })); l.computeLineDistances(); hl.add(l); const f = flat(rect(a, c, d, e), .05, new THREE.MeshBasicMaterial({ color: 0x00c853, transparent: true, opacity: .25, depthWrite: false })); hl.add(f); }
  W.hl = grp(hl);
  // sorotan void
  const [a, c] = p2(567, 454), [d, e] = p2(830, 718); W.voidHl = grp(flat(rect(a, c, d, e), H1 + .03, new THREE.MeshBasicMaterial({ color: 0xd52b1e, transparent: true, opacity: .22, depthWrite: false })));
  // tanda dilarang masuk
  const no = canvasTex(256, 330, (c2, w) => { c2.fillStyle = '#fff'; c2.beginPath(); c2.arc(128, 128, 124, 0, 7); c2.fill(); c2.strokeStyle = '#d52b1e'; c2.lineWidth = 24; c2.beginPath(); c2.arc(128, 128, 108, 0, 7); c2.stroke(); c2.fillStyle = '#15191d'; c2.fillRect(92, 66, 72, 124); c2.fillStyle = '#fff'; c2.fillRect(104, 80, 48, 96); c2.beginPath(); c2.moveTo(52, 52); c2.lineTo(204, 204); c2.stroke(); c2.fillStyle = '#d52b1e'; rr(c2, 8, 262, 240, 66, 10); c2.fillStyle = '#fff'; c2.font = F.replace('%', 25); c2.textAlign = 'center'; c2.fillText('DILARANG', 128, 290); c2.fillText('MASUK KEMBALI', 128, 316); });
  const ns = new THREE.Sprite(new THREE.SpriteMaterial({ map: no, depthTest: false, sizeAttenuation: false })); ns.scale.set(.11, .142, 1); ns.position.set(2.1, 2.2, 15.5); ns.renderOrder = 11; W.noEntry = grp(ns);
  return W;
}
