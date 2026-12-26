// Data denah. Koordinat dalam piksel gambar denah asli (denah-lantai1/2.png), 44,1 px = 1 meter.
export const S = 44.1;
export const H1 = 3.6;   // tinggi lantai 1 -> lantai 2 (perkiraan, tidak tertulis di denah)
export const H2 = 3.3;
export const p1 = (x, y) => [(x - 273) / S, (y - 219) / S];
export const p2 = (x, y) => [(x - 301) / S, (y - 190) / S];

// Bukaan: d pintu, g celah, W jendela besar, w jendela, s jendela kecil tinggi, t jendela tangga, v jendela saji terbuka (dapur-mini bar, 1 x 0,5 m), G pintu kaca
export const walls1 = [
  { a: [273, 219], b: [273, 881], ext: 1, o: [[250, 305, 's'], [535, 575, 's'], [635, 727, 't']] },
  { a: [273, 219], b: [538, 219], ext: 1, o: [[303, 383, 'W'], [428, 508, 'W']] },
  { a: [538, 219], b: [538, 352], ext: 1, o: [[306, 348, 'd']] },
  { a: [538, 352], b: [1067, 352], ext: 1, o: [[604, 646, 'd'], [966, 1010, 'd']] },
  { a: [1067, 352], b: [1067, 881], ext: 1, o: [[385, 465, 'W'], [510, 600, 'W'], [640, 730, 'W'], [775, 860, 'W']] },
  { a: [538, 881], b: [1067, 881], ext: 1, o: [[572, 651, 'W'], [690, 769, 'W'], [815, 894, 'W']] },
  { a: [273, 837], b: [538, 837], ext: 1, o: [[330, 398, 'G']] },
  { a: [538, 749], b: [538, 881], o: [[768, 822, 'g']] },
  { a: [273, 484], b: [538, 484], o: [[464, 506, 'd']] },
  { a: [538, 352], b: [538, 484] },
  { a: [538, 484], b: [692, 484] },
  { a: [692, 352], b: [692, 484], o: [[408, 452.1, 'v']], cutH: 1.62 },
  { a: [450, 484], b: [450, 625], o: [[556, 596, 'd']] },
  { a: [273, 625], b: [450, 625] },
  { a: [320, 487], b: [320, 550], h: 2, t: .05 }, { a: [362, 487], b: [362, 550], h: 2, t: .05 }, { a: [405, 487], b: [405, 550], h: 2, t: .05 },
  { a: [273, 749], b: [453, 749] },
];
export const walls2 = [
  { a: [301, 190], b: [301, 851], ext: 1, o: [[232, 300, 'W'], [335, 385, 's'], [462, 505, 's'], [515, 558, 's'], [606, 706, 'W'], [752, 825, 'G']] },
  { a: [301, 190], b: [565, 190], ext: 1, o: [[331, 411, 'W'], [457, 537, 'W']] },
  { a: [565, 190], b: [565, 393], ext: 1, o: [[345, 387, 'd']] },
  { a: [565, 322], b: [1095, 322], ext: 1, o: [[599, 679, 'w'], [717, 797, 'w'], [921, 1080, 'w']] },
  { a: [1095, 322], b: [1095, 851], ext: 1, o: [[335, 445, 'W'], [530, 565, 's'], [605, 640, 's'], [730, 840, 'W']] },
  { a: [301, 851], b: [1095, 851], ext: 1, o: [[345, 420, 'G'], [440, 530, 'w'], [600, 645, 'w'], [680, 745, 'G'], [930, 1060, 'W']] },
  { a: [301, 322], b: [505, 322], o: [[328, 361, 'g']] },
  { a: [505, 322], b: [505, 393] },
  { a: [301, 393], b: [565, 393] },
  { a: [478, 393], b: [478, 527] },
  { a: [301, 527], b: [478, 527], o: [[333, 374, 'd']] },
  { a: [347, 397], b: [347, 455], h: 2, t: .05 }, { a: [390, 397], b: [390, 455], h: 2, t: .05 }, { a: [433, 397], b: [433, 455], h: 2, t: .05 },
  { a: [301, 718], b: [565, 718], o: [[501, 543, 'd']] },
  { a: [565, 718], b: [830, 718] },
  { a: [830, 718], b: [895, 718], o: [[843, 885, 'd']] },
  { a: [765, 718], b: [765, 851], o: [[721, 760, 'd']] },
  { a: [830, 718], b: [830, 851] },
  { a: [895, 322], b: [895, 718], o: [[397, 438, 'd']] },
  { a: [895, 790], b: [895, 851] },
  { a: [945, 515], b: [1095, 515] },
  { a: [895, 586], b: [1095, 586] },
  { a: [965, 655], b: [1095, 655] },
  { a: [968, 515], b: [968, 655], o: [[522, 557, 'd'], [616, 651, 'd']] },
];

// Meja kokoh: posisi dan ukuran sama dengan yang ditandai "TAKE SHELTER HERE" di video.
export const shelters = [
  [332, 318, 146, 70, 'R. Meeting'], [692, 362, 50, 126, 'Bar'], [742, 446, 156, 42, 'Bar'],
  [606, 576, 338, 72, 'Hall'], [624, 750, 96, 74, 'Games'], [778, 746, 108, 78, 'Games'], [922, 752, 84, 78, 'Games'],
];

// Tempat tidur kamar tamu lantai 2 (piksel denah 2): x, y, panjang, lebar, sisi kepala.
export const beds = [[305, 214, 90, 78, 'w'], [1000, 380, 91, 80, 'e'], [1000, 722, 91, 80, 'e']];
// Area duduk santai mushola (setelah salat): sofa, kursi, meja kecil.
export const seats = { sofa: [604, 723, 84, 34], chair: [697, 762, 32, 32], table: [627, 768, 38, 17] };

// Ruang. Fungsi kamar tamu dan mushola di lantai 2 dari pengguna gedung (tidak tertulis di denah).
export const rooms = [
  { id: 'meeting', f: 1, n: 'R. Meeting', r: [273, 219, 538, 484], at: 'me', lab: [405, 270], c: 0x9fb4c9 },
  { id: 'dapur', f: 1, n: 'Dapur', r: [538, 352, 692, 484], at: 'k', lab: [590, 366], c: 0xd9d2c5 },
  { id: 'bar', f: 1, n: 'Bar Area', r: [692, 352, 1067, 484], at: 'b1', lab: [815, 400], c: 0xcbb393 },
  { id: 'wc', f: 1, n: 'WC', r: [273, 484, 450, 625], at: 'w', lab: [360, 585], c: 0xc4d6dc },
  { id: 'lobby', f: 1, n: 'Lobby', r: [273, 749, 538, 837], at: 'lo', lab: [450, 800], c: 0xd6d9dc },
  { id: 'games', f: 1, n: 'Games Area', r: [538, 749, 1067, 881], at: 'gE', lab: [845, 862], c: 0xc9ab84 },
  { id: 'lounge', f: 1, n: 'Lounge', r: [945, 484, 1067, 749], at: 'loS', lab: [1000, 600], c: 0xcfc6ba },
  { id: 'hall', f: 1, n: 'Hall', r: [450, 484, 945, 749], at: 'hcS', lab: [775, 540], c: 0xdcdcd8 },
  { id: 'nw', f: 2, n: 'Kamar Tamu 1', r: [301, 190, 565, 393], at: 'nw', lab: [455, 250], c: 0x9fb4c9 },
  { id: 'wc2', f: 2, n: 'WC Lantai 2', r: [301, 393, 478, 527], at: 'w2', lab: [400, 490], c: 0xc4d6dc },
  { id: 'store', f: 2, n: 'Ruang Kecil Selatan', r: [765, 718, 830, 851], at: 'sr', lab: [797, 800], c: 0xc9c3b8 },
  { id: 'sel', f: 2, n: 'Mushola', r: [301, 718, 765, 851], at: 's2', lab: [440, 734], c: 0x3f7f68 },
  { id: 'ne', f: 2, n: 'Kamar Tamu 2', r: [895, 322, 1095, 586], at: 'ne', lab: [955, 465], c: 0xcbb393 },
  { id: 'se', f: 2, n: 'Kamar Tamu 3', r: [830, 586, 1095, 851], at: 'se', lab: [945, 720], c: 0xcbb393, not: [830, 586, 895, 718] },
  { id: 'kor', f: 2, n: 'Koridor Lantai 2', r: [478, 322, 895, 718], at: 'n1', lab: [700, 390], c: 0xdcdcd8 },
];

// ---- graf jalur
const N = {};
const n1 = (id, x, y, tag) => { const [a, b] = p1(x, y); N[id] = { p: [a, 0, b], e: [], f: 1, tag }; };
const n2 = (id, x, y) => { const [a, b] = p2(x, y); N[id] = { p: [a, H1, b], e: [], f: 2 }; };
n1('me', 500, 400); n1('meE', 505, 328); n1('hw', 490, 555); n1('h0', 515, 640); n1('st', 515, 718);
n1('lb', 515, 793); n1('lo', 365, 793); n1('o1', 365, 895, 'EXIT 1 (Lobby)'); n1('o1b', 365, 955); n1('ow', 84, 955); n1('ap', 84, 132);
n1('hcS', 760, 695); n1('hcN', 760, 530); n1('hwN', 560, 535); n1('loN', 960, 530); n1('loS', 960, 690);
n1('b1', 930, 420); n1('bd', 988, 395); n1('xb', 988, 310, 'EXIT Bar Area');
n1('k', 625, 415); n1('xk', 625, 310, 'EXIT Dapur'); n1('xm', 562, 310, 'EXIT 2 (R. Meeting)'); n1('xn', 562, 168); n1('xw', 84, 168);
n1('gW', 600, 715); n1('gE', 900, 715); n1('w', 425, 576);
n2('nw', 470, 260); n2('nwd', 535, 300); n2('nwe', 535, 366); n2('c3', 592, 366); n2('c2b', 592, 422); n2('c2', 525, 425); n2('T0', 525, 628);
n2('n1', 700, 422); n2('ne0', 862, 422); n2('ne1', 925, 418); n2('ne', 955, 420); n2('se0', 862, 690); n2('se1', 862, 765); n2('se', 955, 760);
n2('s0', 522, 695); n2('s1', 522, 770); n2('s2', 600, 802); n2('sm', 746, 814); n2('sd', 746, 742); n2('sr', 795, 760);
n2('w2', 425, 490); n2('w2d', 354, 500); n2('w2o', 354, 548); n2('w2c', 525, 548);
const raw = (id, p, f) => { N[id] = { p, e: [], f }; };
raw('top', [4.2, H1, 9.93], 2); raw('m1', [1, H1 / 2, 9.93], 2); raw('l1', [.5, H1 / 2, 9.98], 2); raw('l2', [.5, H1 / 2, 11.27], 1); raw('m2', [1, H1 / 2, 11.32], 1); raw('bot', [4.2, 0, 11.32], 1);
// R. Meeting sengaja tidak dijadikan jalan tembus: dari hall dan tangga, video mengarahkan ke EXIT 1.
`me meE xm|hw h0 st lb lo o1 o1b ow ap|hw hwN hcN loN loS|h0 hcS|st hcS|st gW hcS loS|gW gE loS|b1 loN|b1 bd xb xk xm xn xw ap|k xk|w hw
nw nwd nwe c3 c2b c2 w2c T0 top m1 l1 l2 m2 bot st|c2b n1 ne0 ne1 ne|ne0 se0 se1 se|T0 s0 s1 s2 sm sd sr|w2 w2d w2o w2c`.split(/[|\n]/).forEach(line => {
  const a = line.trim().split(' ');
  for (let i = 1; i < a.length; i++) { N[a[i - 1]].e.push(a[i]); N[a[i]].e.push(a[i - 1]); }
});
export const nodes = N;
// Bobot tangga 1,8x: menuruni tangga lebih lambat daripada jalan datar.
export const cost = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * (Math.abs(a[1] - b[1]) > .2 ? 1.8 : 1);
export function route(from, to = 'ap') {
  const D = { [from]: 0 }, prev = {}, open = new Set([from]);
  while (open.size) {
    let u = null; for (const k of open) if (u === null || D[k] < D[u]) u = k;
    open.delete(u); if (u === to) break;
    for (const v of N[u].e) { const d = D[u] + cost(N[u].p, N[v].p); if (!(v in D) || d < D[v]) { D[v] = d; prev[v] = u; open.add(v); } }
  }
  const ids = [to]; while (ids[0] !== from) ids.unshift(prev[ids[0]]);
  // Pintu keluar = simpul bertanda pertama yang dilewati
  const exit = ids.map(i => N[i].tag).find(Boolean);
  const pts = ids.map(i => N[i].p);
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]));
  return { ids, pts, cost: D[to], len, exit };
}
export const via = ids => ids.split(' ').map(i => N[i].p);
export const WALK = 1.2; // m/dtk, jalan tenang

export function roomAt(floor, X, Z) {
  const o = floor === 1 ? [273, 219] : [301, 190], x = X * S + o[0], y = Z * S + o[1];
  const inR = r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
  if (floor === 2 && inR([567, 454, 830, 718])) return null; // void
  if (floor === 2 && inR([301, 568, 482, 718])) return null; // tangga
  if (floor === 1 && inR([273, 625, 453, 749])) return null;
  return rooms.find(r => r.f === floor && inR(r.r) && !(r.not && inR(r.not))) || null;
}
