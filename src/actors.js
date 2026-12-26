import * as THREE from 'three';
import { cost } from './plan.js';
import { canvasTex, M } from './world.js';
const lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const V = p => new THREE.Vector3(...p);

export class Path { // polyline bersudut tumpul; d = jarak berbobot (tangga lebih lambat)
  constructor(pts, off = 0) {
    const P = pts.map(V), out = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], r = Math.min(.45, a.distanceTo(b) / 2.2, b.distanceTo(c) / 2.2);
      if (r < .02) continue;
      const s = b.clone().lerp(a, r / a.distanceTo(b)), e = b.clone().lerp(c, r / b.distanceTo(c));
      for (let k = 0; k <= 4; k++) { const t = k / 4; out.push(s.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(e, t * t)); }
    }
    out.push(P[P.length - 1]);
    this.p = out.filter((q, i) => !i || q.distanceTo(out[i - 1]) > 1e-4); this.off = off;
    this.c = [0]; for (let i = 1; i < this.p.length; i++) this.c.push(this.c[i - 1] + cost(this.p[i - 1].toArray(), this.p[i].toArray()));
    this.total = this.c[this.c.length - 1];
  }
  at(d) {
    d = Math.max(0, Math.min(this.total, d)); let i = 1; while (i < this.c.length - 1 && this.c[i] < d) i++;
    if (this.p.length < 2) return { p: this.p[0].clone(), r: 0 };
    const a = this.p[i - 1], b = this.p[i], t = (d - this.c[i - 1]) / (this.c[i] - this.c[i - 1]), p = a.clone().lerp(b, t), r = Math.atan2(b.x - a.x, b.z - a.z);
    const k = this.off * Math.min(1, d / .8, (this.total - d) / .8); p.x += Math.cos(r) * k; p.z -= Math.sin(r) * k; return { p, r };
  }
}
const arrow = canvasTex(64, 64, c => { c.fillStyle = '#00a24b'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 64); c.fillRect(60, 0, 4, 64); c.beginPath(); for (const [x, y] of [[14, 40], [32, 20], [50, 40], [50, 50], [32, 30], [14, 50]]) c.lineTo(x, y); c.fill(); });
arrow.wrapT = THREE.RepeatWrapping;
export class Ribbon { // panah hijau animasi di lantai
  constructor(pts, w = .42) {
    const path = new Path(pts), P = path.p, pos = [], uv = [], idx = []; let L = 0;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2;
      if (i) L += p.distanceTo(P[i - 1]);
      pos.push(p.x + nx, p.y + .07, p.z + nz, p.x - nx, p.y + .07, p.z - nz); uv.push(1, L / .55, 0, L / .55);
      if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k, k + 1, k - 1); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.L = L; this.u = { value: 0 };
    const m = new THREE.MeshBasicMaterial({ map: arrow, side: THREE.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    m.onBeforeCompile = s => { s.uniforms.uEnd = this.u; s.fragmentShader = 'uniform float uEnd;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if (vRibbon > uEnd) discard;\n#include <map_fragment>').replace('#include <common>', '#include <common>\nvarying float vRibbon;'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRibbon;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvRibbon = uv.y;'); };
    this.mesh = new THREE.Mesh(g, m); this.mesh.renderOrder = 2;
  }
  draw(k) { this.u.value = this.L / .55 * Math.max(0, Math.min(1, k)); }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
export const flow = dt => { arrow.offset.y = (arrow.offset.y - dt * 1.1) % 1; };

const skin = [0xe0ac7e, 0xc98d5e, 0xd9a071, 0xb97c50], hair = lam(0x201a18), pants = [lam(0x2a3140), lam(0x3b3f46), lam(0x4a3f38)];
const gLeg = new THREE.BoxGeometry(.15, .8, .17).translate(0, -.4, 0), gArm = new THREE.BoxGeometry(.11, .6, .12).translate(0, -.28, 0), gBody = new THREE.CylinderGeometry(.21, .17, .58, 7).translate(0, .29, 0), gHead = new THREE.IcosahedronGeometry(.15, 1), gHair = new THREE.SphereGeometry(.165, 7, 4, 0, 6.3, 0, 1.6);
export class Person {
  constructor(i, color) {
    const sh = lam(color), sk = lam(skin[i % 4]), m = (g, k) => { const o = new THREE.Mesh(g, k); o.castShadow = true; return o; };
    this.g = new THREE.Group(); this.hip = new THREE.Group(); this.g.add(this.hip);
    this.top = new THREE.Group(); this.hip.add(this.top); this.top.scale.z = .8; this.top.add(m(gBody, sh));
    const hd = m(gHead, sk); hd.position.y = .77; const hr = m(gHair, hair); hr.position.set(0, .8, -.02); this.top.add(hd, hr);
    this.L = [-1, 1].map(s => { const l = m(gLeg, pants[i % 3]); l.position.x = s * .1; this.hip.add(l); return l; });
    this.A = [-1, 1].map(s => { const l = m(gArm, sh); l.position.set(s * .27, .54, 0); this.top.add(l); return l; });
    this.g.scale.setScalar(1.12); this.keys = [];
    this.ext = new THREE.Group(); this.ext.visible = false; // APAR
    const cy = m(new THREE.CylinderGeometry(.09, .09, .42, 10), M.red); cy.position.y = -.1; const hd2 = m(new THREE.BoxGeometry(.06, .1, .16), M.dark); hd2.position.y = .16; this.ext.add(cy, hd2); this.ext.position.set(.2, .25, .38); this.top.add(this.ext);
  }
  pose(k, ph) {
    const { L, A, hip, top } = this; hip.position.y = .8; top.rotation.x = 0; A[0].rotation.set(0, 0, -.08); A[1].rotation.set(0, 0, .08); L[0].rotation.x = L[1].rotation.x = 0; L[0].scale.y = L[1].scale.y = k === 'under' ? .48 : 1;
    if (k === 'walk' || k === 'duck') { const s = Math.sin(ph); L[0].rotation.x = s * .55; L[1].rotation.x = -s * .55; A[0].rotation.x = -s * .5; A[1].rotation.x = s * .5; hip.position.y = .8 + Math.abs(Math.cos(ph)) * .03 - .03; if (k === 'duck') { top.rotation.x = .75; hip.position.y -= .12; } }
    else if (k === 'under') { hip.position.y = .2; top.rotation.x = .8; L[0].rotation.x = L[1].rotation.x = 1.45; A[0].rotation.set(-2.7, 0, .35); A[1].rotation.set(-2.7, 0, -.35); }
    else if (k === 'shout') { A[0].rotation.set(-2.5, 0, .5); A[1].rotation.set(-2.5 + Math.sin(ph) * .3, 0, -.5); }
    else if (k === 'phone') { A[1].rotation.set(-2.3, 0, -.5); }
    else if (k === 'apar') { A[0].rotation.x = -1.2; A[1].rotation.x = -1.2; top.rotation.y = Math.sin(ph) * .3; }
    else { top.rotation.z = 0; A[0].rotation.x = Math.sin(ph * .2) * .05; }
    if (k !== 'apar') top.rotation.y = 0;
  }
  // keys: {t, path, v, pose, end, face} atau {t, at, pose, face}
  update(T) {
    let k = this.keys[0]; for (const q of this.keys) if (q.t <= T) k = q; if (!k) return;
    if (k.path) {
      const d = Math.max(0, k.v * (T - k.t)), a = k.path.at(d), fin = d >= k.path.total; this.g.position.copy(a.p); this.g.rotation.y = fin && k.face != null ? k.face : a.r;
      this.pose(fin ? k.end || 'stand' : k.pose || 'walk', fin ? T * 3 + this.g.id : d * 3.1);
    } else { this.g.position.set(...k.at); this.g.rotation.y = k.face || 0; this.pose(k.pose || 'stand', T * (k.f || 3) + this.g.id * (k.pose === 'apar' ? 0 : 1)); }
    this.walking = !!k.path && k.v * (T - k.t) < k.path.total && T > k.t;
  }
  show(b) { this.g.visible = b; }
}
export class Fire {
  constructor([x, z]) {
    this.g = new THREE.Group(); this.g.position.set(x, .9, z);
    const mk = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
    this.fl = []; const cols = [0xf26b1d, 0xf9a51b, 0xffe08a];
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.26 - (i % 3) * .07, .95 - (i % 3) * .22, 6).translate(0, .4, 0), mk(cols[i % 3], .9)); const a = i * 2.4, r = i < 3 ? 0 : .3; m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.renderOrder = 3 + i % 3; this.fl.push(m); this.g.add(m); }
    this.sm = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 1), mk(0x4d5257, .3)); this.sm.push(m); this.g.add(m); }
    this.li = new THREE.PointLight(0xff7a22, 0, 12, 1.6); this.li.position.y = 1.2; this.g.add(this.li);
    this.spray = new THREE.Mesh(new THREE.ConeGeometry(.42, 1, 12, 1, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), mk(0xffffff, .75)); this.spray.material.side = THREE.DoubleSide; this.spray.visible = false; this.spray.renderOrder = 6;
  }
  set(k, T) {
    this.g.visible = k > .01; if (!this.g.visible) { this.li.intensity = 0; return; }
    const h = Math.min(k, 1.2); // lebar dibatasi supaya nyala tidak menembus tembok dapur
    this.fl.forEach((m, i) => { const f = .8 + .25 * Math.sin(T * (9 + i) + i * 1.7) + .12 * Math.sin(T * 23 + i); m.scale.set(h, k * f, h); const a = i * 2.4, r = (i < 3 ? 0 : .3) * h; m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.z = Math.sin(T * 6 + i) * .12; });
    this.sm.forEach((m, i) => { const q = (T * .28 + i / 14) % 1; m.position.set(Math.sin(i * 2 + T * .5) * .35 * k + q * 1.1 * k, .7 * k + q * 2.7 * Math.sqrt(k), Math.cos(i * 3) * .3 * k + q * .5); m.scale.setScalar((.4 + q * 1.5) * Math.sqrt(k)); m.material.opacity = .34 * (1 - q); });
    this.li.intensity = 14 * k * (1 + .2 * Math.sin(T * 17));
  }
}
