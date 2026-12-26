// Naskah, urutan, dan gerakan tiap skenario: semuanya mengikuti video induksi.
import { p1, p2, H1, via, nodes, WALK } from './plan.js';
import { Path } from './actors.js';
export const SPEED = 2.5, V = WALK * SPEED; // gerak orang diputar 2,5x
const g1 = (x, y) => { const [a, b] = p1(x, y); return [a, 0, b]; }, g2 = (x, y) => { const [a, b] = p2(x, y); return [a, H1, b]; };
const AP = nodes.ap.p, slot = i => [AP[0] - 1.1 + (i % 4) * .72, 0, AP[2] - 1.1 + Math.floor(i / 4) * .75];
const go = (t, pts, i, o = {}) => ({ t, path: new Path([...pts, ...(o.stay ? [] : [slot(i)])], ((i % 3) - 1) * .16), v: V, face: o.stay ? o.face : .5, ...o });
const TO1 = 'h0 st lb lo o1 o1b ow ap', STAIR = 'c2b c2 w2c T0 top m1 l1 l2 m2 bot st lb lo o1 o1b ow ap';
export const VO = {
  OP1: ['Welcome to i-Sentra @Lamongan Marketing Office.', 'Selamat datang di Marketing Office i-Sentra @Lamongan.', 3.48],
  OP2: ['For your safety, please familiarize yourself with the building layout, emergency exits, and designated evacuation routes.', 'Demi keselamatan Anda, kenali denah bangunan, pintu keluar darurat, dan jalur evakuasi yang telah ditetapkan.', 7.68],
  OP3: ['In the event of an emergency, knowing how to evacuate safely is essential.', 'Dalam keadaan darurat, mengetahui cara melakukan evakuasi dengan aman sangatlah penting.', 4.69],
  OP4: ['Let us take a closer look at the building layout and the evacuation routes for each floor.', 'Mari kita lihat lebih dekat denah bangunan dan jalur evakuasi di setiap lantai.', 5.06],
  OP5: ["If you're on the ground floor, remain calm and proceed immediately to the nearest safe exit.", 'Jika Anda berada di lantai satu, tetap tenang dan segera menuju pintu keluar terdekat yang aman.', 5.27],
  OP6: ['Follow the designated evacuation route towards the assembly point.', 'Ikuti jalur evakuasi yang telah ditetapkan menuju titik kumpul.', 4.31],
  OP7: ["If you're on the second floor, follow the evacuation arrows and descend the stairs carefully.", 'Jika Anda berada di lantai dua, ikuti arah panah evakuasi dan turuni tangga dengan hati-hati.', 5.44],
  OP8: ['Once you reach the ground floor, proceed to the nearest safe exit.', 'Setibanya di lantai satu, segera menuju pintu keluar terdekat yang aman.', 3.78],
  L07: ['During evacuation, walk calmly and use the handrail when descending the stairs.', 'Saat melakukan evakuasi, berjalanlah dengan tenang dan gunakan pegangan tangga.', 4.99],
  L08: ['Do not run or push others.', 'Jangan berlari atau mendorong orang lain.', 1.79],
  L09: ['Once outside, proceed to the designated assembly point.', 'Setelah berada di luar bangunan, segera menuju titik kumpul yang telah ditetapkan.', 3.54],
  L10: ['In the event of an earthquake, remain calm and do not rush outside while the ground is shaking.', 'Apabila terjadi gempa bumi, tetap tenang dan jangan terburu-buru keluar saat guncangan berlangsung.', 5.55],
  L11: ['Remember: Drop, Cover, and Hold On.', 'Ingat: merunduk, berlindung, dan berpegangan.', 4.49],
  L12: ['Take shelter under a sturdy table, protect your head and neck, and hold on until the shaking stops.', 'Berlindunglah di bawah meja yang kokoh, lindungi kepala dan leher, serta berpegangan hingga guncangan berhenti.', 5.8],
  L13: ['Once the shaking stops and the route is safe, proceed to the nearest safe exit.', 'Setelah guncangan berhenti dan jalur evakuasi aman, segera menuju pintu keluar terdekat yang aman.', 4.59],
  SHOUT: ['Fire! Fire! Everyone, please evacuate!', 'Kebakaran! Kebakaran! Semua harap evakuasi!', 2.84],
  L14: ['If you discover a fire, warn others and immediately notify HSE or Security.', 'Apabila Anda menemukan kebakaran, peringatkan orang di sekitar dan segera laporkan kepada HSE atau Security.', 5.63],
  L15: ['If the fire is small and safe to control, trained personnel may use a fire extinguisher with a clear escape route.', 'Jika api masih kecil dan aman dikendalikan, personel terlatih dapat menggunakan APAR dengan tetap memastikan jalur keluar aman.', 6.81],
  L16: ['Remember PASS: Pull the pin, aim at the base of the fire, squeeze the handle, and sweep from side to side.', 'Ingat metode PASS: tarik pin, arahkan nozzle ke pangkal api, tekan tuas, dan ayunkan dari sisi ke sisi.', 6.42],
  L17: ['If the fire cannot be controlled safely, evacuate immediately.', 'Jika api tidak dapat dikendalikan dengan aman, segera lakukan evakuasi.', 3.9],
  L18: ['When evacuation is required and outdoor conditions are safe, proceed to the designated assembly point.', 'Apabila diperlukan evakuasi dan kondisi luar bangunan aman, segera menuju titik kumpul yang telah ditetapkan.', 6.81],
  L19: ['Remain together and cooperate with the headcount process.', 'Tetap bersama kelompok dan ikuti proses pendataan.', 3.41],
  L20: ['Report any missing persons to emergency response personnel.', 'Laporkan kepada petugas tanggap darurat apabila terdapat orang yang belum ditemukan.', 4.03],
  L21: ['Do not re-enter the building until authorized.', 'Jangan kembali memasuki bangunan sebelum mendapatkan izin.', 2.82],
  L22: ['Know your evacuation routes, follow emergency procedures, and always prioritize your safety.', 'Kenali jalur evakuasi, ikuti prosedur tanggap darurat, dan selalu utamakan keselamatan Anda.', 6.27],
  L23: ['Stay alert. Stay prepared. Stay safe.', 'Tetap waspada. Tetap siap. Tetap selamat.', 2.39],
  OU1: ['There are no scheduled evacuation drills today.', 'Harap diingat, tidak ada jadwal latihan evakuasi hari ini.', 2.86],
  OU2: ['Any alarm or emergency must be treated as real.', 'Setiap alarm atau situasi darurat harus ditangani sebagai kejadian yang nyata.', 3.29],
  OU3: ["If an emergency occurs, stay calm, don't panic, and follow your guide's instructions to the nearest assembly area.", 'Jika keadaan darurat terjadi, tetap tenang, jangan panik, dan ikuti instruksi pemandu Anda ke area titik kumpul terdekat.', 7],
  OU4: ['Thank you for your attention and cooperation.', 'Terima kasih atas perhatian dan kerja sama Anda.', 2.84],
  OU5: ['We wish you a safe and productive visit to i-Sentra @Lamongan Smart Eco Industrial Park.', 'Kami berharap kunjungan Anda aman dan produktif di i-Sentra @Lamongan Smart Eco Industrial Park.', 6.04],
};
// kamera: [posisi, target]
export const CAM = {
  home: [[-21, 10.5, 34], [6, 2.6, 7]], f1: [[7.6, 26, 28], [7.6, 0, 7.2]], f2: [[7.4, 30, 29], [7.4, 3.6, 7.4]],
  out: [[-20, 14, 25], [-1.2, 0, 4.4]], ap: [[-14, 6, 11.5], [-3.2, .9, -.8]], wide1: [[4.6, 29, 27], [5.6, 0, 6.6]],
  door: [[-22, 12.5, 32], [4.6, .8, 7]], meja: [[8.5, 11, 21], [9.5, .5, 9]], dapur: [[11.5, 12.5, 16], [9.7, .5, 6]], pass: [[11.6, 7.6, 11.2], [9.4, .8, 4.9]], tangga: [[8, 14, 20], [4, 2.5, 10]],
};
const STEPQ = [['DROP', 'Merunduk'], ['COVER', 'Berlindung'], ['HOLD ON', 'Berpegangan'], ['EVACUATE', 'Evakuasi']], STEPF = [['ALERT', 'Peringatkan'], ['REPORT', 'Laporkan'], ['P.A.S.S', 'APAR'], ['EVACUATE', 'Evakuasi']];
const card = (ic, tone, t, s, o = {}) => ({ ic, tone, t, s, ...o });

export const SC = {
  intro: {
    n: 'Denah & Jalur', en: 'Evacuation layout', tone: 'g', people: () => [],
    steps: [
      { vo: 'OP1', view: 'home', cam: 'home', card: card('pin', 'b', 'I-SENTRA @LAMONGAN', 'Marketing Office · 2 lantai') },
      { vo: 'OP2', view: 'home', cam: 'out', card: card('exit', 'g', 'KNOW THE LAYOUT', 'Kenali denah, pintu keluar, dan jalur evakuasi') },
      { vo: 'OP3', view: 'home', cam: 'ap', card: card('ap', 'g', 'ASSEMBLY POINT', 'Titik kumpul di sisi barat laut gedung') },
      { vo: 'OP4', view: 'f1', cam: 'f1', card: card('pin', 'b', '1ST FLOOR LAYOUT', 'Denah lantai 1') },
      { vo: 'OP5', view: 'f1', cam: 'wide1', routes: [via('me meE xm xn xw ap'), via('k xk xm xn xw ap'), via('loN b1 bd xb xk xm xn xw ap'), via('hcS ' + TO1.slice(3))], card: card('exit', 'g', '1ST FLOOR EVACUATION', 'Empat pintu keluar. Pilih yang terdekat dan aman') },
      { vo: 'OP6', view: 'f1', cam: 'wide1', routes: 'keep', card: card('ap', 'g', 'FOLLOW THE SIGNS', 'Ikuti jalur evakuasi menuju titik kumpul') },
      { vo: 'OP7', view: 'f2', cam: 'f2', routes: [via('nw nwd nwe c3 ' + 'c2b c2 w2c T0 top m1 l1'), via('ne ne1 ne0 n1 c2b'), via('se se1 se0 ne0'), via('s2 s1 s0 T0')], voidHl: 1, card: card('stairs', 'g', '2ND FLOOR EVACUATION', 'Ikuti panah ke tangga. Jauhi tepi void') },
      { vo: 'OP8', view: 'f1', cam: 'wide1', routes: [via('m1 l1 l2 m2 bot st lb lo o1 o1b ow ap')], card: card('exit', 'g', 'TANGGA → EXIT 1', 'Dari tangga, keluar lewat lobby') },
    ],
  },
  demo: {
    n: 'Demo Evakuasi', en: 'Evacuation demonstration', tone: 'b',
    people: () => [0, 1, 2, 3].map(i => ({ c: 0x1c5fa8, f: 2, keys: [{ t: -1, at: g2(965 - i * 35, 420), face: -1.5 }, go(1.2 + (3 - i) * -.0 + i * -.0 + .5 * i, [g2(965 - i * 35, 420), ...via('ne1 ne0 n1 ' + STAIR)].filter((p, k) => k === 0 || p[0] < (965 - i * 35 - 301) / 44.1), i, { t: 1 + (3 - i) * .55 })] })),
    steps: [
      { vo: 'L07', min: 5.6, view: 'f2', cam: 'f2', voidHl: 1, routes: [via('ne ne1 ne0 n1 c2b c2 w2c T0 top m1 l1')], card: card('walk', 'g', 'WALK CALMLY', 'Berjalan dengan tenang') },
      { silent: 1, min: 4.2, view: 'f2', cam: 'tangga', routes: 'keep', card: card('stairs', 'g', 'USE THE HANDRAIL', 'Gunakan pegangan tangga'), vo2: 'L07' },
      { vo: 'L08', min: 5, view: 'f1', cam: 'wide1', routes: [via('m1 l1 l2 m2 bot st lb lo o1 o1b ow ap')], card: card('norun', 'r', "DON'T RUN OR PUSH", 'Jangan berlari atau mendorong orang lain') },
      { vo: 'L09', min: 15.5, view: 'home', cam: 'out', routes: [via('lo o1 o1b ow ap')], card: card('ap', 'g', 'FOLLOW THE SIGNS', 'Ikuti rambu, keluar menuju titik kumpul') },
    ],
  },
  quake: {
    n: 'Gempa Bumi', en: 'Earthquake', tone: 'y', chips: STEPQ, shake: [1.6, 17.6],
    people: (at) => {
      const D = at[1] + 1.3, E = at[3] + 1.2; // orang mulai merunduk; mulai evakuasi
      const P = [ // [awal, di bawah meja, jalur keluar]
        [[355, 298], [368, 353], 'meE xm xn xw ap', [492, 298]], [[455, 298], [438, 340], 'meE xm xn xw ap'], [[355, 410], [398, 364], 'me meE xm xn xw ap'], [[455, 410], [455, 362], 'me meE xm xn xw ap'],
        [[775, 500], [775, 466], 'hcN hwN hw ' + TO1], [[850, 505], [850, 466], 'loN hcN hwN hw ' + TO1],
        [[650, 552], [650, 612], 'hwN hw ' + TO1], [[770, 672], [775, 612], 'hcS ' + TO1.slice(3)], [[880, 552], [890, 612], 'hcN hwN hw ' + TO1],
        [[672, 735], [672, 787], 'gW ' + TO1.slice(3)], [[832, 735], [832, 785], 'gW ' + TO1.slice(3)], [[964, 740], [964, 791], 'gE gW ' + TO1.slice(3)],
      ];
      return P.map(([s, u, r, x], i) => ({ c: 0xe0a800, f: 1, keys: [{ t: -1, at: g1(...s), face: Math.atan2(u[0] - s[0], u[1] - s[1]) },
        { t: D + (i % 4) * .12, path: new Path([g1(...s), g1(...u)]), v: 1.3, pose: 'duck', end: 'under' },
        { t: E + (i % 3) * .4, path: new Path([g1(...u), g1(...s)]), v: 1.6, pose: 'duck' }, go(E + 2 + (i % 4) * .7, [g1(...s), ...(x ? [g1(...x)] : []), ...via(r)], i)] }));
    },
    steps: [
      { vo: 'L10', view: 'f1', cam: 'f1', card: card('norun', 'y', 'STAY CALM', 'Jangan berlari keluar saat guncangan'), chip: 0 },
      { vo: 'L11', view: 'f1', cam: 'f1', card: card('drop', 'y', 'DROP', 'Merunduk, dekati meja terdekat'), cards: [[2.3, card('cover', 'y', 'COVER', 'Lindungi kepala dan leher')], [3.7, card('hold', 'y', 'HOLD ON', 'Berpegangan pada kaki meja')]], chips: [[1, 1], [2.3, 2], [3.7, 3]], hl: 2.3 },
      { vo: 'L12', view: 'f1', cam: 'meja', card: card('hold', 'y', 'TAKE SHELTER HERE', 'Meja kokoh: R. Meeting · Bar · Hall · 3 meja Games Area'), chip: 3, hl: 0 },
      { vo: 'L13', min: 8, view: 'f1', cam: 'wide1', chip: 4, routes: [via('me meE xm xn xw ap'), via('loN hcN hwN hw ' + TO1), via('gE gW st')], card: card('exit', 'g', 'EVACUATE ONLY AFTER THE SHAKING STOPS', 'Evakuasi setelah guncangan berhenti dan jalur aman') },
      { vo: 'L09', min: 15, view: 'home', cam: 'out', chip: 4, routes: [via('o1 o1b ow ap'), via('xm xn xw ap')], card: card('ap', 'g', 'ASSEMBLY POINT', 'EXIT 1 dan EXIT 2 bertemu di titik kumpul') },
    ],
  },
  fire: {
    n: 'Kebakaran', en: 'Fire', tone: 'r', chips: STEPF, fire: 1,
    people: (at) => {
      const E = at[1] + 1.4, st = [[775, 412], [730, 535], [800, 545], [720, 690]], A = g1(765, 412); // di sisi mini bar, menghadap jendela dapur
      const rt = ['b1 loN hcN hwN hw ' + TO1, 'hwN hw ' + TO1, 'hcN hwN hw ' + TO1, TO1.slice(3)];
      const ps = st.map((s, i) => ({ c: 0x1c5fa8, f: 1, keys: [{ t: -1, at: g1(...s), face: i ? -2.8 : -1.3, pose: i ? 'stand' : 'shout', f: 9 }, ...(i ? [] : [{ t: at[1], at: g1(...s), face: .4, pose: 'phone' }]), go(i ? E + i * .6 : at[2] - .4, [g1(...s), ...via(rt[i])], i)] }));
      ps.push({ c: 0xd52b1e, f: 1, apar: at[2] + .2, keys: [{ t: -1, at: g1(905, 690), face: -2.5 }, { t: at[2] + .3, path: new Path([g1(905, 690), ...via('loS loN b1'), A]), v: 2.2, end: 'stand', face: -1.28 },
        { t: at[3] + 2, at: A, face: -1.28, pose: 'apar', f: 0 }, { t: at[3] + 4.7, at: A, face: -1.28, pose: 'apar', f: 4 }, go(at[4] + 1.1, [A, ...via('b1 loN hcN hwN hw ' + TO1)], 5)] });
      return ps;
    },
    steps: [
      { vo: 'SHOUT', view: 'f1', cam: 'dapur', chip: 1, card: card('fire', 'r', 'FIRE! FIRE!', 'Api di Dapur. Peringatkan secara lisan, belum ada sirene') },
      { vo: 'L14', view: 'f1', cam: 'dapur', chip: 1, chips: [[3, 2]], routes: [via('hcN hwN hw ' + TO1)], card: card('phone', 'r', 'WARN OTHERS & REPORT', 'Peringatkan & laporkan ke HSE / Security') },
      { vo: 'L15', view: 'f1', cam: 'dapur', chip: 3, routes: 'keep', card: card('apar', 'r', 'TRAINED PERSONNEL ONLY', 'Padamkan lewat jendela dapur di sisi mini bar, jalur keluar di belakang') },
      { vo: 'L16', min: 8, view: 'f1', cam: 'pass', chip: 3, card: card('apar', 'r', 'P.A.S.S', 'Cara memakai APAR', { pass: [1.1, 2.1, 3.7, 4.8] }) },
      { vo: 'L17', min: 7.5, view: 'f1', cam: 'wide1', chip: 4, routes: [[g1(765, 412), ...via('b1 loN hcN hwN hw ' + TO1)]], card: card('exit', 'g', 'IF UNSAFE, EVACUATE NOW', 'Jika api tak terkendali, segera evakuasi') },
      { silent: 1, min: 14.5, vo2: 'L17', view: 'home', cam: 'out', chip: 4, routes: [via('lo o1 o1b ow ap')], card: card('ap', 'g', 'ASSEMBLY POINT', 'Semua orang menuju titik kumpul') },
    ],
  },
  muster: {
    n: 'Titik Kumpul', en: 'Assembly point', tone: 'g',
    people: (at) => [0x1c5fa8, 0x2a3a55, 0x1c5fa8, 0x5b7f92, 0x1c5fa8, 0x2a3a55, 0xf08c1a].map((c, i) => ({ c, f: 1, keys: [{ t: -1, at: [p1(365, 0)[0] + (i % 2) * .5, 0, 15 - i * .4], face: 0 }, go(.6 + i * .7, [[p1(365, 0)[0], 0, 15 - i * .4], ...via('o1b ow ap')], i)] }))
      .concat([{ c: 0x00843d, f: 1, keys: [{ t: -1, at: [AP[0] + .2, 0, AP[2] + 1.9], face: Math.PI }] }]),
    steps: [
      { vo: 'L18', min: 12.5, view: 'home', cam: 'out', routes: [via('lo o1 o1b ow ap')], card: card('ap', 'g', 'ASSEMBLY POINT', 'Titik kumpul di sisi barat laut gedung') },
      { vo: 'L19', view: 'home', cam: 'ap', card: card('list', 'g', 'HEADCOUNT', 'Pendataan di titik kumpul', { count: [.3, 1.4, 2.6] }) },
      { vo: 'L20', view: 'home', cam: 'ap', card: card('list', 'g', 'HEADCOUNT', 'Ada yang belum ditemukan? Laporkan ke petugas tanggap darurat', { count: [-1, -1, -1], warn: 1 }) },
      { vo: 'L21', min: 4, view: 'home', cam: 'door', noEntry: 1, card: card('no', 'r', 'DO NOT RE-ENTER', 'Jangan masuk kembali sebelum mendapat izin') },
    ],
  },
  close: {
    n: 'Penutup', en: 'Closing & contact', tone: 'b', people: () => [],
    steps: [
      { vo: 'L22', view: 'home', cam: 'home', card: card('phone', 'b', 'SAFETY STARTS WITH YOU', 'Segera laporkan keadaan darurat', { contact: 1 }) },
      { vo: 'L23', view: 'home', cam: 'home', card: card('phone', 'b', 'SAFETY STARTS WITH YOU', 'Tetap waspada. Tetap siap. Tetap selamat.', { contact: 1 }) },
      { vo: 'OU1', view: 'home', cam: 'out', card: card('warn', 'y', 'PLEASE REMEMBER', 'Tidak ada jadwal latihan evakuasi hari ini') },
      { vo: 'OU2', view: 'home', cam: 'out', card: card('warn', 'y', 'TREAT IT AS REAL', 'Anggap setiap alarm sebagai kejadian nyata') },
      { vo: 'OU3', view: 'home', cam: 'ap', card: card('ap', 'g', 'STAY CALM', 'Ikuti pemandu Anda ke titik kumpul terdekat') },
      { vo: 'OU4', view: 'home', cam: 'home', card: card('pin', 'b', 'THANK YOU', 'Terima kasih atas perhatian Anda') },
      { vo: 'OU5', view: 'home', cam: 'home', card: card('pin', 'b', 'THANK YOU', 'Selamat berkunjung ke i-Sentra @Lamongan') },
    ],
  },
};
export const ORDER = ['intro', 'demo', 'quake', 'fire', 'muster', 'close'];
for (const k of ORDER) { // waktu mulai tiap langkah
  const s = SC[k]; s.at = []; let t = 0;
  for (const st of s.steps) { s.at.push(t); st.d = Math.max((st.vo ? VO[st.vo][2] : 0) + .7, st.min || 0); t += st.d; }
  s.total = t;
}
SC.quake.shake[1] = SC.quake.at[3] + .3;
export const CONTACTS = [['Maya Listiani', '0812-9049-7861'], ['Amarullah', '0858-6748-0379'], ['Erialdo', '0878-5350-8872']];
