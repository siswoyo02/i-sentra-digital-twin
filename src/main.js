import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { H1, S, p1, p2, rooms, nodes, route, roomAt, WALK } from './plan.js';
import { buildWorld, label, M } from './world.js';
import { Person, Ribbon, Fire, flow } from './actors.js';
import { SC, ORDER, VO, CAM, CONTACTS, SPEED } from './script.js';

const $ = s => document.querySelector(s), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = (v, d = 0) => v.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d });
const dur = s => s < 60 ? `${Math.round(s)} dtk` : `${Math.floor(s / 60)} mnt ${Math.round(s % 60)} dtk`;

const ICON = {
  walk: '<circle cx="54" cy="14" r="9" fill="currentColor"/><path d="M52 28 48 58M51 34 64 50M50 34 38 50M48 58 60 74 62 92M48 58 40 76 32 92"/>',
  exit: '<circle cx="63" cy="16" r="9" fill="currentColor"/><path d="M56 30 44 58M54 36 70 44 80 38M52 36 38 40 30 50M44 58 58 72 56 90M44 58 34 74 20 76"/>',
  norun: '<circle cx="50" cy="50" r="42"/><circle cx="60" cy="26" r="7" fill="currentColor"/><path d="M55 37 46 58M46 58 57 68 55 80M46 58 36 68 28 68M54 40 66 47M20 20 80 80"/>',
  stairs: '<path d="M8 92H28V76H48V60H68V44H92M12 62 70 16"/><circle cx="42" cy="18" r="7" fill="currentColor"/>',
  ap: '<path d="M8 8 26 26M26 14V26H14M92 8 74 26M74 14V26H86M8 92 26 74M14 74H26V86M92 92 74 74M86 74H74V86"/><circle cx="38" cy="44" r="5" fill="currentColor"/><circle cx="50" cy="39" r="6" fill="currentColor"/><circle cx="62" cy="44" r="5" fill="currentColor"/><path d="M38 54V66M50 50V68M62 54V66" stroke-width="10"/>',
  drop: '<circle cx="76" cy="34" r="9" fill="currentColor"/><path d="M66 42 34 48 24 74 46 78M62 46 68 76"/>',
  cover: '<path d="M10 24H90M18 24V88M82 24V88"/><circle cx="62" cy="46" r="8" fill="currentColor"/><path d="M54 54 36 58 30 80 52 82M50 56 56 38 68 36"/>',
  hold: '<path d="M10 24H90M18 24V88M82 24V88"/><circle cx="56" cy="46" r="8" fill="currentColor"/><path d="M48 54 34 60 30 82 50 84M50 58 80 56"/>',
  fire: '<path d="M50 92C22 92 16 66 28 48 32 58 40 58 40 48 40 30 50 24 54 8 60 28 80 36 80 62 80 82 66 92 50 92Z" fill="currentColor"/>',
  phone: '<path d="M30 14 42 14 48 32 39 39C43 51 50 58 61 62L67 53 85 60V72C84 80 78 86 70 86 42 83 19 58 17 28 17 20 22 14 30 14Z" fill="currentColor"/>',
  apar: '<rect x="34" y="34" width="32" height="56" rx="12" fill="currentColor"/><path d="M50 34V22M40 22H72M62 14 74 8M40 24C26 28 22 40 24 58"/>',
  list: '<rect x="20" y="16" width="60" height="74" rx="8"/><path d="M38 16H62M34 42 40 48 50 36M58 43H68M34 66 40 72 50 60M58 67H68"/>',
  no: '<circle cx="50" cy="50" r="42"/><path d="M38 28H62V72H38ZM20 20 80 80"/>',
  pin: '<path d="M14 88V40L50 14 86 40V88ZM40 88V60H60V88"/>', warn: '<path d="M50 12 92 86H8ZM50 40V60M50 72V74"/>',
};
const ico = k => `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

// ---------- scene
const canvas = $('#c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#load').innerHTML = '<p>Browser ini tidak mendukung WebGL, jadi model 3D tidak bisa ditampilkan. Coba Chrome atau Edge terbaru.</p>'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe2ee, 90, 380);
const camera = new THREE.PerspectiveCamera(36, 1, .3, 900);
const ctl = new OrbitControls(camera, canvas); ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = 5; ctl.maxDistance = 75;
scene.add(new THREE.HemisphereLight(0xe4f1ff, 0x9aa684, 1.75));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.5); sun.position.set(-26, 34, 30); sun.target.position.set(5, 0, 7); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 30, bottom: -30, near: 5, far: 95 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){vec3 a=vec3(.62,.76,.86),b=vec3(.13,.38,.70);gl_FragColor=vec4(mix(a,b,smoothstep(0.,.55,h)),1.);\n#include <colorspace_fragment>\n}' })));
const W = buildWorld(scene);
const actors = new THREE.Group(), lines = new THREE.Group(); scene.add(actors, lines);
const fire = new Fire(p1(612, 450)); scene.add(fire.g, fire.spray);
W.hl.visible = W.voidHl.visible = W.noEntry.visible = false;

let view = '', roofK = 1, roofGoal = 1;
function setView(v) {
  if (v === view) return; view = v;
  const h = v === 'home', a = v === 'f1', b = v === 'f2';
  roofGoal = h ? 1 : 0;
  W.w1.visible = h || b; W.w1c.visible = a; W.f2.visible = h || b; W.w2.visible = h; W.w2c.visible = b; W.fac.visible = h;
  W.lab1.visible = a; W.lab2.visible = b; W.exits.visible = a;
  W.apLab.position.y = h ? 0 : -3.4; document.body.dataset.view = v;
  document.querySelectorAll('.tabs button').forEach(t => t.setAttribute('aria-pressed', t.dataset.v === v));
}
// ---------- kamera
let tw = null;
function fly(k, d = 1.7) {
  const [p, t] = typeof k === 'string' ? CAM[k] : k, T = new THREE.Vector3(...t), P = new THREE.Vector3(...p), asp = innerWidth / innerHeight;
  P.sub(T).multiplyScalar(asp < 1.5 ? Math.min(2, 1.5 / asp) ** .8 : 1).add(T);
  tw = { a: camera.position.clone(), b: P, c: ctl.target.clone(), d: T, t: 0, n: calm ? .01 : d };
}
ctl.addEventListener('start', () => { tw = null; });
let shiftX = 0, shiftY = 0;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.setViewOffset(w, h, shiftX, shiftY, w, h); camera.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); if (run) fly(cur().cam, .4); });

// ---------- suara
let sound = true; const cache = {};
const snd = (id, loop, vol = 1) => { if (!cache[id]) { const a = cache[id] = new Audio(`assets/audio/${id}.mp3`); a.preload = 'auto'; a.loop = !!loop; a.volume = vol; } return cache[id]; };
const loops = { bgm: .12, 'rumble-long': .5, 'crackle-long': .4, 'steps-long': .22 };
let voice = null;
const say = (id, off = 0) => { hush(); if (!id) return; voice = snd(id); voice.currentTime = off; if (sound && run && !run.paused) voice.play().catch(() => {}); };
const hush = () => { if (voice) voice.pause(); voice = null; };
const loop = (id, on) => { const a = snd(id, true, loops[id]); on = on && sound; if (on && a.paused) a.play().catch(() => {}); else if (!on && !a.paused) a.pause(); };

// ---------- skenario
let run = null, people = [], ribbons = [];
const cur = () => SC[run.k].steps[run.i];
function clearLines() { ribbons.forEach(r => { lines.remove(r.mesh); r.dispose(); }); ribbons = []; }
function setLines(l) { clearLines(); l.forEach(p => { const r = new Ribbon(p); r.t0 = performance.now(); ribbons.push(r); lines.add(r.mesh); }); }
function setPeople(list) { actors.clear(); people = list.map((o, i) => { const p = new Person(i, o.c); p.keys = o.keys; p.apar = o.apar; p.f = o.f; actors.add(p.g); return p; }); }

function start(k, tour = false) {
  clearPick(); $('#dash').hidden = true;
  run = { k, i: -1, T: 0, tour, paused: false };
  setPeople(SC[k].people(SC[k].at)); clearLines(); document.body.classList.add('running');
  renderLeft(); step(0); layout();
}
function step(i, seek = true) {
  const s = SC[run.k]; if (i < 0) i = 0;
  if (i >= s.steps.length) { const n = ORDER[ORDER.indexOf(run.k) + 1]; if (run.tour && n) return start(n, true); return finish(); }
  run.i = i; if (seek) run.T = s.at[i]; const st = s.steps[i];
  setView(st.view); fly(st.cam);
  if (st.routes === 'keep') { if (!ribbons.length) { let j = i; while (s.steps[j].routes === 'keep') j--; setLines(s.steps[j].routes || []); } } else setLines(st.routes || []);
  W.voidHl.visible = !!st.voidHl; W.noEntry.visible = !!st.noEntry; W.apLab.visible = true;
  say(st.vo); const c = VO[st.vo || st.vo2]; $('#cap').innerHTML = `<b>${c[1]}</b><i lang="en">${c[0]}</i>`;
  run.card = null; $('#rail').innerHTML = s.steps.map((q, j) => `<button data-j="${j}" style="flex:${q.d}" aria-label="Langkah ${j + 1}: ${q.card.t}" class="${j < i ? 'done' : j === i ? 'now' : ''}"><i></i></button>`).join('');
  document.querySelectorAll('#left [data-step]').forEach((b, j) => b.classList.toggle('on', j === i));
}
function finish() { const k = run.k; stop(false); toast(`Skenario "${SC[k].n}" selesai`); }
function stop(home = true) {
  hush(); Object.keys(loops).forEach(l => loop(l, false)); run = null; setPeople(idle()); clearLines(); fire.set(0, 0); fire.spray.visible = false; W.hl.visible = W.voidHl.visible = W.noEntry.visible = false; M.table.opacity = 1;
  document.body.classList.remove('running'); setView('home'); fly('home'); renderLeft(); layout();
}
function idle() { // orang dalam aktivitas normal
  const g = (x, y, f, fl = 1) => { const [a, b] = (fl === 1 ? p1 : p2)(x, y); return { c: [0x1c5fa8, 0x3f6f78, 0x6b7785, 0x2a3a55][(x + y) % 4], f: fl, keys: [{ t: -1, at: [a, fl === 1 ? 0 : H1, b], face: f }] }; };
  return [g(355, 298, 0), g(455, 410, 3.1), g(700, 545, 0), g(880, 680, 3.1), g(835, 735, 0), g(640, 735, 0), g(985, 560, 1.5), g(480, 262, 1.5, 2), g(945, 440, 1.5, 2), g(403, 748, -1.57, 2), g(403, 780, -1.57, 2), g(340, 785, -1.57, 2), g(860, 560, 0, 2)];
}
function drawCard(c, s, st) {
  const chip = [...(st.chips || [])].reverse().find(q => run.T - s.at[run.i] >= q[0])?.[1] ?? st.chip ?? 0, key = c.t + chip;
  if (run.card !== key) {
    run.card = key;
    $('#card').innerHTML = `<header><span class="n">${ORDER.indexOf(run.k) + 1}</span><div><h2>${s.n}</h2><p lang="en">${s.en}</p></div></header>
    <div class="body ${c.tone}"><div class="ic">${ico(c.ic)}</div><h3 lang="en">${c.t}</h3><p>${c.s}</p>
    ${c.pass ? `<ol class="pass">${[['P', 'PULL', 'Tarik pin pengaman'], ['A', 'AIM', 'Arahkan nozzle ke pangkal api'], ['S', 'SQUEEZE', 'Tekan tuas APAR'], ['S', 'SWEEP', 'Ayunkan dari sisi ke sisi']].map(q => `<li><b>${q[0]}</b><span>${q[1]}<small>${q[2]}</small></span></li>`).join('')}</ol>` : ''}
    ${c.count ? `<ul class="count">${['Karyawan lantai 1', 'Karyawan lantai 2', 'Visitor / tamu'].map(q => `<li>${q}</li>`).join('')}</ul>` : ''}
    ${c.contact ? contacts() : ''}</div>
    ${s.chips ? `<div class="chips">${s.chips.map((q, j) => `<span class="${j < chip ? 'on' : ''}"><b>${j + 1}</b>${q[0]}<small>${q[1]}</small></span>`).join('')}</div>` : ''}`;
  }
  const t = run.T - s.at[run.i];
  if (c.pass) { const n = c.pass.filter(q => t >= q).length; $('#card .body>p').textContent = n ? ['Tarik pin pengaman', 'Arahkan nozzle ke pangkal api', 'Tekan tuas APAR', 'Ayunkan dari sisi ke sisi'][n - 1] : c.s; }
  if (c.pass) document.querySelectorAll('.pass li').forEach((l, j) => l.className = t >= c.pass[j] ? (t < (c.pass[j + 1] ?? 99) ? 'now' : 'done') : '');
  if (c.count) document.querySelectorAll('.count li').forEach((l, j) => l.className = t >= c.count[j] ? 'ok' : '');
}
const contacts = () => `<div class="contacts"><img src="assets/qr-emergency.png" alt="Kode QR In Case of Emergency"><ul>${CONTACTS.map(c => `<li>${c[0]}<a href="tel:${c[1].replace(/-/g, '')}">${c[1]}</a></li>`).join('')}</ul></div>`;

function simulate() {
  const s = SC[run.k], st = cur(), T = run.T, t = T - s.at[run.i];
  people.forEach(p => { p.update(T); p.ext.visible = p.apar != null && T > p.apar; p.show(view !== 'f1' || p.g.position.y < 3.2); });
  let c = st.card; for (const q of st.cards || []) if (t >= q[0]) c = q[1]; drawCard(c, s, st);
  // gempa
  let k = 0; if (s.shake) k = Math.max(0, Math.min(1, (T - s.shake[0]) / .8, (s.shake[1] - T) / 1.2)); run.k2 = k; loop('rumble-long', k > 0 && !run.paused);
  const hl = st.hl != null && t >= st.hl; W.hl.visible = hl; M.table.opacity = s.shake && T > s.at[1] + 1.5 && T < s.at[3] + 2 ? .38 : 1; M.table.depthWrite = M.table.opacity === 1;
  // api: menyala, sempat mengecil saat disemprot, lalu membesar
  if (s.fire) {
    const a = s.at, sw = a[3] + 4.0, on = T > sw && T < a[4];
    let f = Math.min(1, .3 + T / 3 * .7); if (T > sw) f = Math.max(.55, 1 - (T - sw) * .13); if (T > a[4]) f = Math.min(2.3, f + (T - a[4]) * .7);
    fire.set(f, T); fire.spray.visible = on; loop('crackle-long', !run.paused);
    if (on) { const P = people[4], src = new THREE.Vector3(.26, 1.28, .62).applyMatrix4(P.g.matrixWorld), sway = T > a[3] + 4.8 ? Math.sin(T * 4) * .3 : 0, to = new THREE.Vector3(...[p1(612, 450)[0] + sway, 1.05, p1(612, 450)[1]]); fire.spray.position.copy(src); fire.spray.lookAt(to); fire.spray.scale.set(1, 1, src.distanceTo(to)); }
  } else { fire.set(0, 0); fire.spray.visible = false; }
  const mv = people.filter(p => p.walking).length, inn = people.filter(p => Math.hypot(p.g.position.x - nodes.ap.p[0], p.g.position.z - nodes.ap.p[2]) < 3).length;
  loop('steps-long', mv > 0 && !run.paused && run.k !== 'close');
  $('#hud').innerHTML = people.length ? `<span><b>${inn}</b> / ${people.length} di titik kumpul</span>${mv ? `<span class="fast">Gerak dipercepat ${num(SPEED, 1)}×</span>` : ''}` : '';
  const now = $('#rail .now i'); if (now) now.style.width = Math.min(100, t / st.d * 100) + '%';
}

// ---------- panel kiri
const btn = (k) => `<button class="sc ${SC[k].tone}" data-sc="${k}"><b>${ORDER.indexOf(k) + 1}</b><span>${SC[k].n}<small>${Math.round(SC[k].total)} dtk</small></span></button>`;
const R = rooms.map(r => ({ ...r, ...route(r.at) })).sort((a, b) => b.cost - a.cost), far = R[0];
const floorName = f => f === 'home' ? 'Beranda' : f === 'f1' ? 'Lantai 1' : 'Lantai 2';
function renderLeft() {
  const L = $('#left'); let h = '';
  if (run) { const s = SC[run.k]; h = `<p class="eye">${run.tour ? 'Induksi lengkap' : 'Skenario'}</p><h1>${s.n}</h1><ol class="steps">${s.steps.map((q, i) => `<li><button data-step="${i}" class="${i === run.i ? 'on' : ''}"><i class="${q.card.tone}"></i><span lang="en">${q.card.t}</span></button></li>`).join('')}</ol><button class="ghost" data-stop>Keluar dari skenario</button>`; }
  else if (view === 'home') h = `<p class="eye">Gedung</p><h1>Marketing Office</h1><div class="kpi"><div><small>Pintu keluar</small><b>4</b></div><div><small>Rute terjauh</small><b>${num(far.len)}<em> m</em></b></div></div><button class="main" data-tour>Putar induksi lengkap<small>${Math.round(ORDER.reduce((a, k) => a + SC[k].total, 0) / 60)} menit, bersuara</small></button><p class="eye">Skenario</p><div class="list">${ORDER.map(btn).join('')}</div>`;
  else { const f = view === 'f1' ? 1 : 2; h = `<p class="eye">Cari rute saya</p><h1>${floorName(view)}</h1><p class="hint">Klik ruang di denah atau pilih di bawah untuk melihat jalur ke titik kumpul.</p><div class="list rooms">${rooms.filter(r => r.f === f).map(r => `<button data-room="${r.id}"><span>${r.n}</span><small>${num(route(r.at).len)} m</small></button>`).join('')}</div>`; }
  L.innerHTML = h;
}
let pick = null; const pin = new THREE.Group();
{ const m = new THREE.Mesh(new THREE.ConeGeometry(.28, .7, 10).rotateX(Math.PI), new THREE.MeshLambertMaterial({ color: 0x1c7fd6 })); m.position.y = .9; const b = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), m.material); b.position.y = 1.35; const l = label('Anda di sini', { size: .024, bg: '#1c5fa8' }); l.position.y = 2.5; pin.add(m, b, l); pin.visible = false; scene.add(pin); }
function clearPick() { pick = null; pin.visible = false; clearLines(); $('#card').innerHTML = ''; document.body.classList.remove('picked'); }
function choose(r, at) {
  const q = route(r.at), y = r.f === 1 ? 0 : H1, p = at || q.pts[0]; pick = r;
  pin.position.set(p[0], y, p[2]); pin.visible = true; setLines([[...(at ? [at] : []), ...q.pts].filter((a, i, l) => !i || Math.hypot(a[0] - l[i - 1][0], a[2] - l[i - 1][2], a[1] - l[i - 1][1]) > .05)]);
  document.body.classList.add('picked');
  $('#card').innerHTML = `<header><span class="n">${ico('exit')}</span><div><h2>${r.n}</h2><p>Lantai ${r.f}</p></div></header><div class="body g"><h3>${q.exit}</h3><p>${r.f === 2 ? 'Turuni tangga, lalu keluar lewat pintu ini.' : 'Jalur terpendek ke titik kumpul dari ruang ini.'}</p><dl><div><dt>Jarak ke titik kumpul</dt><dd>${num(q.len)} m</dd></div><div><dt>Perkiraan jalan tenang</dt><dd>${dur(q.cost / WALK)}</dd></div></dl>${r.f === 2 ? '<button class="ghost" data-view="f1">Lanjutkan di lantai 1</button>' : '<button class="ghost" data-out>Lihat dari luar</button>'}</div>`;
  document.querySelectorAll('[data-room]').forEach(b => b.classList.toggle('on', b.dataset.room === r.id)); layout();
}
function go(v) { if (run) stop(); clearPick(); $('#dash').hidden = true; setView(v); fly(v); renderLeft(); layout(); }

// klik lantai
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let down = null;
const hit = e => { mp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mp, camera); const f = view === 'f1' ? 1 : 2, o = new THREE.Vector3(); if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), f === 1 ? 0 : -H1), o)) return null; const r = roomAt(f, o.x, o.z); return r && { r, p: o.toArray() }; };
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || run || view === 'home') return; const h = hit(e); h ? choose(h.r) : (clearPick(), renderLeft(), layout()); });
canvas.addEventListener('pointermove', e => { if (!e.buttons) canvas.style.cursor = !run && view !== 'home' && hit(e) ? 'pointer' : 'grab'; });

// ---------- dashboard
function dashboard() {
  const max = far.cost;
  $('#dash').innerHTML = `<div class="top"><div><p class="eye">Kesiapsiagaan</p><h1>Dashboard evakuasi</h1></div><button class="ghost" data-close>Tutup</button></div>
  <div class="tiles"><div><small>Pintu keluar lantai 1</small><b>4</b></div><div><small>Rute terjauh</small><b>${num(far.len)} m</b><span>${far.n}</span></div><div><small>Waktu terlama, jalan tenang</small><b>${dur(far.cost / WALK)}</b><span>${far.n}</span></div><div><small>Meja kokoh untuk berlindung</small><b>6</b><span>R. Meeting, Bar, Hall, 3 di Games</span></div></div>
  <div class="cols"><section><h2>Waktu ke titik kumpul per ruang</h2><p class="hint">Hitungan dari denah: jalan ${num(WALK, 1)} m/dtk, lebih lambat di tangga. Belum termasuk waktu bereaksi dan antre, jadi bukan pengganti hasil latihan.</p><div class="bars">${R.map(r => `<button data-goto="${r.id}"><span>${r.n}<small>Lantai ${r.f} · ${r.exit}</small></span><i><u style="width:${r.cost / max * 100}%"></u></i><b>${Math.round(r.cost / WALK)} dtk</b></button>`).join('')}</div></section>
  <section><h2>Kontak darurat</h2>${contacts()}<h2>Langkah singkat</h2><div class="sop"><div class="y"><h3>Gempa bumi</h3><ol><li>Merunduk</li><li>Berlindung di bawah meja kokoh</li><li>Berpegangan sampai guncangan berhenti</li><li>Evakuasi bila jalur aman</li></ol></div><div class="r"><h3>Kebakaran</h3><ol><li>Peringatkan orang sekitar</li><li>Lapor HSE atau Security</li><li>APAR hanya oleh personel terlatih</li><li>Tidak terkendali? Segera evakuasi</li></ol></div></div></section></div><p class="hint">Suara gempa: “Landmass / Earth Rumble” oleh <a href="https://freesound.org/people/el-bee/sounds/363122" target="_blank" rel="noopener" style="color:inherit">el-bee</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a>, disesuaikan durasinya.</p>`;
  $('#dash').hidden = false; $('#dash [data-close]').focus();
}
function toast(m) { const t = el(`<div class="toast" role="status">${m}</div>`); document.body.append(t); setTimeout(() => t.remove(), 3200); }

// ---------- kontrol
const pause = (p = !run.paused) => { run.paused = p; if (voice && sound) { if (p) voice.pause(); else if (run.T - SC[run.k].at[run.i] < voice.duration) voice.play().catch(() => {}); } $('#play').innerHTML = p ? '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'; $('#play').setAttribute('aria-label', p ? 'Putar' : 'Jeda'); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.v) go(d.v); else if (d.sc) { start(d.sc); pause(false); } else if ('tour' in d) { start('intro', true); pause(false); } else if ('stop' in d) stop();
  else if (d.step) { step(+d.step); pause(false); } else if (d.j) { step(+d.j); pause(false); }
  else if (d.room) choose(rooms.find(r => r.id === d.room)); else if (d.view) { setView('f1'); fly('wide1'); W.lab1.visible = true; } else if ('out' in d) { setView('home'); fly('out'); }
  else if (d.goto) { const r = rooms.find(q => q.id === d.goto); go(r.f === 1 ? 'f1' : 'f2'); choose(r); } else if ('close' in d) $('#dash').hidden = true;
});
$('#play').onclick = () => pause(); $('#prev').onclick = () => { step(run.i - 1); pause(false); }; $('#next').onclick = () => { step(run.i + 1); if (run) pause(false); };
$('#dbtn').onclick = () => { if (run) pause(true); $('#dash').hidden ? dashboard() : ($('#dash').hidden = true); };
$('#snd').onclick = () => { sound = !sound; $('#snd').setAttribute('aria-pressed', sound); $('#snd').title = sound ? 'Matikan suara' : 'Nyalakan suara'; if (!sound) { if (voice) voice.pause(); Object.keys(loops).forEach(l => loop(l, false)); } else if (run && !run.paused && voice) { const t = run.T - SC[run.k].at[run.i]; if (t < VO[cur().vo]?.[2]) { voice.currentTime = t; voice.play().catch(() => {}); } } };
addEventListener('keydown', e => { if (e.target.closest('a,button') && e.key === ' ') return; if (e.key === 'Escape') { if (!$('#dash').hidden) $('#dash').hidden = true; else if (run) stop(); } if (!run) return; if (e.key === ' ') { e.preventDefault(); pause(); } if (e.key === 'ArrowRight') $('#next').click(); if (e.key === 'ArrowLeft') $('#prev').click(); });

function layout() { const wide = innerWidth > 900; shiftX = wide && !run && !pick ? -145 : 0; shiftY = run ? (wide ? 58 : 0) : wide ? 0 : innerHeight * (pick ? -.12 : .17); resize(); }
const tick = () => { const d = new Date(); $('#clk').innerHTML = `<b>${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':')}</b><small>${d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</small>`; }; tick(); setInterval(tick, 10000);

// ---------- loop
let last = performance.now(), idleT = 0;
function frame(now, force) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (tw) { tw.t = Math.min(1, tw.t + dt / tw.n); const e = tw.t < .5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2; camera.position.lerpVectors(tw.a, tw.b, e); ctl.target.lerpVectors(tw.c, tw.d, e); if (tw.t >= 1) tw = null; }
  ctl.update();
  roofK += (roofGoal - roofK) * Math.min(1, dt * 5); W.roof.position.y = (1 - roofK) * 14; W.roof.visible = roofGoal === 1 ? true : roofK > .45;
  flow(dt); ribbons.forEach(r => r.draw(calm ? 1 : (now - r.t0) / 1500));
  W.ring.scale.setScalar(1 + (calm ? 0 : Math.sin(now / 500) * .04));
  if (run) {
    if (!run.paused) { run.T += dt; const s = SC[run.k]; if (run.T >= s.at[run.i] + cur().d) step(run.i + 1, false); }
    if (run) { simulate(); loop('bgm', !run.paused); }
  } else { idleT += dt; people.forEach(p => { p.update(idleT); p.show(view === 'home' || (view === 'f1' ? p.f === 1 : true)); }); }
  if (pick) pin.position.y = (pick.f === 1 ? 0 : H1) + (calm ? 0 : Math.abs(Math.sin(now / 350)) * .15);
  const k = run && !calm && !run.paused ? run.k2 || 0 : 0; let o; if (k) { o = camera.position.clone(); const a = .16 * k; camera.position.x += Math.sin(now * .061) * a; camera.position.y += Math.sin(now * .083) * a * .5; camera.position.z += Math.cos(now * .071) * a; }
  renderer.render(scene, camera); if (o) camera.position.copy(o);
}
fire.set(0, 0); setView('home'); setPeople(idle()); renderLeft(); layout(); fly('home', .01); frame(performance.now());
document.fonts.load('800 44px "Nunito Variable"').then(() => {}).finally(() => { $('#load').classList.add('off'); setTimeout(() => $('#load').remove(), 500); });
renderer.setAnimationLoop(n => frame(n));
window.twin = { start, step, stop, pause, go, seek: (k, T) => { start(k); const a = SC[k].at; let i = 0; while (i < a.length - 1 && a[i + 1] <= T) i++; step(i); run.T = T; pause(true); if (tw) { tw.n = .01; } ribbons.forEach(r => r.t0 = -1e5); }, SC, R, get people() { return people; }, get run() { return run; }, info: () => renderer.info.render };
