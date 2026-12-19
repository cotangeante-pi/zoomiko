// monde-plus-lieux.js : les modèles 3D simples des lieux marquants et des petits objets du monde (Codeur 285, phase H).
// Chargé AVANT monde-plus.js (qui s'en sert). Une seule variable globale : MP_LIEUX (voir tout en bas).
// Chaque lieu : build() -> { g (THREE.Group, devant = +z local), obs: [[dx, dz, r], ...] (petits cercles de collision, repère local), anim(t, dt) ou null }.
// Rien d'effrayant ni de spirituel : arbres, pierres, tours, bateau échoué, moulin... Les menhirs sont juste des rochers dressés.
"use strict";
(function () {
if (typeof THREE === "undefined") return;
const PI = Math.PI;
const MATS = {};
function mat(c, em, ei, opt) {
  const k = c + "_" + (em || 0) + "_" + (ei || 0) + "_" + (opt ? JSON.stringify(opt) : "");
  if (!MATS[k]) {
    const p = Object.assign({ color: c }, em ? { emissive: em, emissiveIntensity: ei || 0.6 } : {}, opt || {});
    MATS[k] = new THREE.MeshLambertMaterial(p);
  }
  return MATS[k];
}
function mesh(geo, c, x, y, z, rot, ombre) {
  const m = new THREE.Mesh(geo, typeof c === "object" ? c : mat(c));
  m.position.set(x || 0, y || 0, z || 0);
  if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  if (ombre !== false) m.castShadow = true;
  return m;
}
const cyl = (rt, rb, h, seg) => new THREE.CylinderGeometry(rt, rb, h, seg || 12);
const sph = (r, a, b) => new THREE.SphereGeometry(r, a || 12, b || 9);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cone = (r, h, seg) => new THREE.ConeGeometry(r, h, seg || 10);
const dodeca = r => new THREE.DodecahedronGeometry(r, 0);
// petit hasard fixe (les lieux sont toujours les mêmes)
function alea(graine) { let s = graine | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rocher(g, r, x, y, z, c, sy) { const m = mesh(dodeca(r), c, x, y, z, [x * 0.7, y * 1.3, z * 0.9]); m.scale.set(1, sy || 0.8, 1); g.add(m); return m; }
function sol(g, rayon, c, y) { const m = mesh(new THREE.CylinderGeometry(rayon, rayon + 0.6, 1.2, 20), c, 0, y === undefined ? -0.45 : y, 0, null, false); g.add(m); return m; }   // socle qui cache la pente

// ---------- le grand chêne creux (pré) ----------
function chene() {
  const g = new THREE.Group();
  g.add(mesh(cyl(1.9, 2.8, 10, 14), 0x6b4a2b, 0, 5, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.add(mesh(cone(0.9, 3.2, 6), 0x5d4125, Math.cos(a) * 2.5, 0.9, Math.sin(a) * 2.5, [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9])); }
  const creux = mesh(sph(1, 14, 10), 0x1c120a, 0, 2.4, 2.2); creux.scale.set(1.15, 1.6, 0.55); g.add(creux);
  const bord = mesh(new THREE.TorusGeometry(1.25, 0.28, 6, 16), 0x4f351d, 0, 2.4, 2.36); bord.scale.set(0.95, 1.4, 1); g.add(bord);
  const feuilles = [[0, 13, 0, 5.8], [-4.2, 11.4, 1, 4.4], [4.4, 11.6, -1, 4.6], [1, 16, 0.5, 3.8], [-1.5, 10.8, -4.2, 4.2], [2, 11, 4, 3.8]];
  feuilles.forEach(([x, y, z, r], i) => g.add(mesh(sph(r, 12, 9), i % 2 ? 0x5fae44 : 0x4f9a3c, x, y, z)));
  g.add(mesh(cyl(0.45, 0.7, 6, 7), 0x6b4a2b, 3.4, 8.5, 0, [0, 0, -0.9]));
  const pom = mat(0xe0453a, 0x501010, 0.4); for (let i = 0; i < 7; i++) g.add(mesh(sph(0.28, 8, 6), pom, Math.cos(i * 2.1) * 4.4, 9.6 + (i % 3) * 1.2, Math.sin(i * 2.1) * 4.4, null, false));
  const champi = [[3.2, 0.2, 2.6], [-3.4, 0.2, 2.9], [-2.6, 0.2, 3.7]]; for (const [x, y, z] of champi) { g.add(mesh(cyl(0.12, 0.15, 0.5, 6), 0xf4ead0, x, y + 0.25, z, null, false)); g.add(mesh(cone(0.55, 0.4, 8), 0xd8453a, x, y + 0.6, z, null, false)); }
  return { g, obs: [[0, 0, 3.0]], anim: null };
}

// ---------- l'arche de pierre moussue (forêt) ----------
function arche() {
  const g = new THREE.Group(), pierre = 0x8c9086, mousse = 0x4d8a3a;
  for (const s of [-1, 1]) {
    g.add(mesh(box(2.4, 7.4, 2.6), pierre, s * 4.5, 3.6, 0, [0, s * 0.08, s * 0.03]));
    g.add(mesh(box(2.8, 1.2, 3), 0x7b7f76, s * 4.5, 0.4, 0));
    rocher(g, 1.3, s * 4.9, 0.9, 1.9, 0x80857b, 0.7);
  }
  const arc = mesh(new THREE.TorusGeometry(4.5, 1.25, 8, 22, PI), pierre, 0, 6.9, 0); arc.scale.set(1, 0.9, 1.1); g.add(arc);
  g.add(mesh(box(2.2, 1.3, 2.8), 0x9a9d92, 0, 11.6, 0));   // pierre du sommet
  const m = mat(mousse); for (const [x, y, z, r] of [[-4.2, 7.2, 1.2, 0.9], [3.8, 10, 1.1, 0.8], [0, 11.9, 0.4, 0.9], [-5, 3.2, 1.3, 0.75], [4.9, 5.2, 1.3, 0.7], [5.2, 0.7, 2, 0.8]]) { const s = mesh(sph(r, 8, 6), m, x, y, z, null, false); s.scale.set(1.5, 0.55, 1); g.add(s); }
  g.add(mesh(cyl(5.2, 5.5, 0.3, 20), 0x7e8279, 0, 0.05, 0, null, false));
  for (let i = 0; i < 9; i++) { const a = i * 1.7; g.add(mesh(sph(0.16, 6, 5), mat([0xff7aa8, 0xffd23a, 0xffffff][i % 3], 0x333300, 0.3), Math.cos(a) * 3.6, 0.35, 2.4 + Math.sin(a) * 1.4, null, false)); }
  return { g, obs: [[-4.5, 0, 1.7], [4.5, 0, 1.7]], anim: null };
}

// ---------- la cascade claire (étang) ----------
function cascade() {
  const g = new THREE.Group(), gris = 0x77797c;
  [[-2.8, 2.5, -1, 3.6, 1.5], [2.6, 2.2, -1.4, 3.3, 1.5], [0, 5.8, -2.4, 3.8, 1.3], [-1.4, 8.4, -2.7, 2.4, 1.1], [1.6, 3.2, -3.2, 3.4, 1.6]].forEach(([x, y, z, r, sy], i) => rocher(g, r, x, y, z, i % 2 ? 0x84868a : gris, sy));
  const eau = mat(0x9fe0ff, 0x2a78a8, 0.5, { transparent: true, opacity: 0.62, side: THREE.DoubleSide });
  const nappe = mesh(new THREE.PlaneGeometry(2.8, 8.2), eau, 0, 4.7, 0.2, [-0.1, 0, 0], false); g.add(nappe);
  const nappe2 = mesh(new THREE.PlaneGeometry(1.4, 7), eau, 1.5, 4.2, 0.1, [-0.1, 0, 0], false); g.add(nappe2);
  const bassin = mesh(new THREE.CircleGeometry(5.4, 24), mat(0x57b6e8, 0x1a5a88, 0.4, { transparent: true, opacity: 0.85 }), 0, 0.09, 3.2, [-PI / 2, 0, 0], false); g.add(bassin);
  const bord = mesh(new THREE.RingGeometry(5.3, 6.4, 24), 0x9a9186, 0, 0.07, 3.2, [-PI / 2, 0, 0], false); g.add(bord);
  const ecume = []; for (let i = 0; i < 7; i++) { const e = mesh(sph(0.45, 8, 6), mat(0xffffff, 0xaad8ff, 0.4), -1.2 + i * 0.4, 0.4, 0.9 + (i % 2) * 0.5, null, false); g.add(e); ecume.push(e); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; rocher(g, 0.55 + (i % 3) * 0.2, Math.cos(a) * 5.9, 0.25, 3.2 + Math.sin(a) * 5.9, 0x8a8c8e, 0.7); }
  for (const [x, z] of [[-4.5, 6.8], [5, 5.5]]) for (let k = 0; k < 4; k++) g.add(mesh(cone(0.12, 1.3, 5), 0x4f9a3c, x + k * 0.18, 0.6, z + (k % 2) * 0.2, null, false));
  return { g, obs: [[-2, -1.5, 4.6], [2.4, -2, 4.2]], anim: t => { eau.opacity = 0.55 + Math.sin(t * 3) * 0.07; nappe.scale.x = 1 + Math.sin(t * 5) * 0.03; nappe2.position.y = 4.2 + Math.sin(t * 4) * 0.08; ecume.forEach((e, i) => { e.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.2); }); } };
}

// ---------- le vieux phare (plage) ----------
function phare() {
  const g = new THREE.Group();
  g.add(mesh(cyl(4.3, 5, 2.2, 18), 0x8a8680, 0, 0.8, 0));
  for (let i = 0; i < 5; i++) g.add(mesh(cyl(3.1 - i * 0.18, 3.28 - i * 0.18, 3.1, 18), i % 2 ? 0xf4f0e6 : 0xd8352a, 0, 3.4 + i * 3.1, 0));
  g.add(mesh(cyl(3.5, 3.2, 0.5, 18), 0x33363c, 0, 19.1, 0));
  g.add(mesh(new THREE.TorusGeometry(3.3, 0.12, 5, 22), 0x22242a, 0, 20.1, 0, [PI / 2, 0, 0], false));
  const verre = mat(0xfff0a0, 0xffdd66, 0.9, { transparent: true, opacity: 0.8 });
  g.add(mesh(cyl(1.7, 1.7, 2.4, 14), verre, 0, 20.5, 0, null, false));
  g.add(mesh(cone(2.4, 2.2, 14), 0xb52a22, 0, 22.8, 0));
  g.add(mesh(sph(0.35, 8, 6), 0x33363c, 0, 24.1, 0, null, false));
  g.add(mesh(box(1.4, 2.4, 0.4), 0x4a3a2a, 0, 2.6, 3.1));
  for (let i = 0; i < 4; i++) g.add(mesh(box(0.5, 0.8, 0.3), 0x2a3a4a, 0, 6 + i * 3.4, 3.0 - i * 0.12, null, false));
  const lumiere = new THREE.Group();
  const faisceau = mesh(cone(1.9, 16, 12), mat(0xfff2a0, 0xffee88, 1, { transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, 9, [PI / 2, 0, 0], false);   // pointe vers +z
  lumiere.add(faisceau); lumiere.position.set(0, 20.5, 0); lumiere.rotation.y = 0; g.add(lumiere);
  return { g, obs: [[0, 0, 4.7]], anim: t => { lumiere.rotation.y = t * 0.7; } };
}

// ---------- l'épave sur la plage ----------
function epave() {
  const g = new THREE.Group(), bois = 0x6a4a2c, clair = 0x8a6840;
  const coque = new THREE.Group();
  coque.add(mesh(box(3.4, 0.35, 9), bois, 0, 0.3, 0));
  for (const s of [-1, 1]) {
    coque.add(mesh(box(0.3, 2.1, 9.2), bois, s * 1.85, 1.2, 0, [0, 0, s * 0.18]));
    for (let i = 0; i < 6; i++) if (i !== 2 && !(s > 0 && i === 4)) coque.add(mesh(box(0.22, 2.4 - (i % 3) * 0.5, 0.3), clair, s * 2.0, 1.5, -3.8 + i * 1.5, [0, 0, s * 0.2]));
  }
  const proue = mesh(cone(2.2, 3.4, 4), bois, 0, 0.9, 5.9, [PI / 2, PI / 4, 0]); proue.scale.set(0.85, 1, 0.65); coque.add(proue);
  coque.add(mesh(cyl(0.18, 0.24, 7, 6), 0x5a3e24, 0.3, 4, -0.8, [0, 0, 0.35]));
  const voile = mesh(new THREE.PlaneGeometry(2.6, 3.4), mat(0xe8e0cc, 0, 0, { side: THREE.DoubleSide }), 1.8, 4.2, -0.8, [0, 0.3, 0.35], false); coque.add(voile);
  coque.add(mesh(box(2.6, 0.2, 1), clair, 0, 1.0, -2.8)); // banc
  coque.rotation.set(0.05, 0, 0.16); coque.position.y = 0.2; g.add(coque);
  for (let i = 0; i < 5; i++) { const a = i * 1.4; rocher(g, 0.5, 4 + Math.cos(a) * 1.6, 0.2, -2 + Math.sin(a) * 2, 0xd8c890, 0.5); }
  for (const [x, z] of [[-3.5, 2], [3.8, 4], [-3, -3]]) { g.add(mesh(cone(0.3, 0.5, 6), 0xffb8c8, x, 0.2, z, [0, 0, 1.2], false)); }
  return { g, obs: [[0, -3, 2.2], [0, 0, 2.2], [0, 3, 2.2]], anim: null };
}

// ---------- le cercle de pierres dressées (rochers et montagne) : juste des rochers ----------
function menhirs() {
  const g = new THREE.Group(), r = alea(77);
  const obs = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * PI * 2 + 0.2, R = 7.2, h = 3.6 + r() * 2.4, x = Math.cos(a) * R, z = Math.sin(a) * R;
    const m = mesh(new THREE.CylinderGeometry(0.55 + r() * 0.2, 1.05 + r() * 0.25, h, 7), i % 2 ? 0x868b8f : 0x777c80, x, h / 2 - 0.2, z, [(r() - 0.5) * 0.14, r() * 3, (r() - 0.5) * 0.14]);
    g.add(m); g.add(mesh(cone(0.65, 0.5, 7), i % 2 ? 0x868b8f : 0x777c80, x, h - 0.1, z, null, false));
    obs.push([x, z, 1.15]);
    g.add(mesh(sph(0.5, 8, 5), 0x4d8a3a, x + 0.5, 0.15, z + 0.4, null, false)).scale.set(1.3, 0.4, 1);
  }
  g.add(mesh(cyl(2.6, 2.8, 0.45, 18), 0x9a9d96, 0, 0.05, 0));
  rocher(g, 1.0, -1.6, 0.4, 5, 0x8a8e90, 0.7); rocher(g, 1.0, 1.6, 0.4, -5.3, 0x8a8e90, 0.7);
  for (let i = 0; i < 10; i++) { const a = i * 0.63; g.add(mesh(sph(0.14, 6, 5), mat([0xffd23a, 0xffffff, 0xff9ac0][i % 3], 0x333300, 0.3), Math.cos(a) * 3.4, 0.18, Math.sin(a) * 3.4, null, false)); }
  return { g, obs, anim: null };
}

// ---------- l'oasis (dunes) ----------
function oasis() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.RingGeometry(5.2, 7.4, 26), 0x7ab04a, 0, 0.05, 0, [-PI / 2, 0, 0], false));
  const eau = mesh(new THREE.CircleGeometry(5.5, 26), mat(0x37b5d8, 0x1a6a98, 0.45, { transparent: true, opacity: 0.88 }), 0, 0.1, 0, [-PI / 2, 0, 0], false); g.add(eau);
  const palmes = [], obs = [[0, 0, 5.1]];
  [[-6.6, 2.4, 0.2], [5.8, 4.4, -0.25], [1.6, -7.2, 0.15], [-3.8, -6.3, -0.2]].forEach(([x, z, pen], k) => {
    const pg = new THREE.Group(); pg.position.set(x, 0, z);
    for (let i = 0; i < 8; i++) pg.add(mesh(cyl(0.3 - i * 0.012, 0.36 - i * 0.012, 1.1, 7), 0x8a6a3e, Math.sin(i * 0.2) * pen * 2.6, 0.55 + i * 1.05, 0));
    const top = new THREE.Group(); top.position.set(Math.sin(1.6) * pen * 2.6, 8.6, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const f = mesh(cone(0.55, 5.2, 5), i % 2 ? 0x3d9a3a : 0x4aa844, Math.cos(a) * 2.1, -0.4, Math.sin(a) * 2.1, [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15]); f.scale.set(1, 1, 0.35); top.add(f); }
    for (let i = 0; i < 3; i++) top.add(mesh(sph(0.34, 7, 5), 0x5a3a1a, (i - 1) * 0.5, -0.9, 0.3, null, false));
    pg.add(top); g.add(pg); palmes.push(top); obs.push([x, z, 0.6]);
  });
  for (let i = 0; i < 12; i++) { const a = i * 0.52; g.add(mesh(cone(0.18, 1.1, 5), 0x4f9a3c, Math.cos(a) * 6.0, 0.5, Math.sin(a) * 6.0, null, false)); }
  rocher(g, 0.9, 4.6, 0.3, -3.6, 0xb89a68, 0.6); rocher(g, 0.7, -5.2, 0.3, -2.6, 0xb89a68, 0.6);
  return { g, obs, anim: t => { palmes.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + i) * 0.04; p.rotation.x = Math.cos(t * 0.9 + i) * 0.04; }); eau.material.opacity = 0.84 + Math.sin(t * 2) * 0.04; } };
}

// ---------- le moulin à vent (champs de terre) ----------
function moulin() {
  const g = new THREE.Group();
  g.add(mesh(cyl(3.5, 3.7, 1.6, 14), 0xb8734c, 0, 0.7, 0));
  g.add(mesh(cyl(2.3, 3.4, 9, 14), 0xeee6d2, 0, 5.8, 0));
  g.add(mesh(cyl(2.6, 2.4, 0.5, 14), 0x8a6a3a, 0, 10.5, 0));
  g.add(mesh(cone(3.2, 3.4, 14), 0x8a3f2a, 0, 12.4, 0));
  g.add(mesh(box(1.5, 2.4, 0.4), 0x5a3a20, 0, 2.2, 3.35));
  g.add(mesh(box(1.7, 0.2, 0.7), 0x7a5a30, 0, 3.5, 3.45));
  for (const [y, s] of [[6.2, 1], [8.6, 0.8]]) { g.add(mesh(box(0.9 * s, 1.2 * s, 0.3), 0x6a8aa8, 0, y, 2.85 - (y > 7 ? 0.3 : 0), null, false)); }
  const ailes = new THREE.Group(); ailes.position.set(0, 10.2, 3.5);
  for (let k = 0; k < 4; k++) {
    const b = new THREE.Group(); b.rotation.z = k * PI / 2;
    b.add(mesh(box(0.4, 10.6, 0.22), 0x6a4a28, 0, 5.4, 0));
    b.add(mesh(box(1.7, 6.2, 0.1), mat(0xf4efe0, 0, 0, { side: THREE.DoubleSide }), 0.95, 6.4, 0.08, null, false));
    for (let i = 0; i < 5; i++) b.add(mesh(box(1.7, 0.1, 0.12), 0x6a4a28, 0.95, 3.4 + i * 1.2, 0.1, null, false));
    ailes.add(b);
  }
  ailes.add(mesh(sph(0.55, 8, 6), 0x4a3418, 0, 0, 0.1)); g.add(ailes);
  for (let i = 0; i < 3; i++) g.add(mesh(cyl(0.9, 0.9, 1.0, 10), 0xd8b048, -5 + i * 0.4, 0.5, 2 - i * 1.1, [PI / 2, 0, 0.3]));   // bottes de paille
  g.add(mesh(box(1.2, 0.9, 1.0), 0x9a6a38, 4.8, 0.45, 3.5)); g.add(mesh(sph(0.5, 8, 6), 0xf0e0b0, 4.8, 1.1, 3.5, null, false));   // sac de farine
  return { g, obs: [[0, 0, 3.8], [-4.6, 1.2, 1.1]], anim: t => { ailes.rotation.z = t * 0.55; } };
}

// ---------- le grand bonhomme de neige (neige) ----------
function bonhomme() {
  const g = new THREE.Group(), blanc = mat(0xf7fbff, 0x8aa0b8, 0.15);
  g.add(mesh(sph(3.5, 16, 12), blanc, 0, 3.2, 0)); g.add(mesh(sph(2.6, 16, 12), blanc, 0, 7.6, 0)); g.add(mesh(sph(2.0, 16, 12), blanc, 0, 11, 0));
  g.add(mesh(new THREE.TorusGeometry(1.75, 0.42, 8, 18), 0xd8342a, 0, 9.5, 0, [PI / 2, 0, 0.1]));
  g.add(mesh(box(0.9, 2.6, 0.35), 0xd8342a, 0.9, 8.4, 1.8, [0, 0, 0.15]));
  g.add(mesh(cyl(1.15, 1.15, 1.7, 14), 0x2a2a35, 0, 13.5, 0)); g.add(mesh(cyl(1.9, 1.9, 0.2, 14), 0x2a2a35, 0, 12.7, 0));
  g.add(mesh(cyl(1.2, 1.2, 0.35, 14), 0xc8422a, 0, 12.9, 0, null, false));
  g.add(mesh(cone(0.28, 2.0, 8), 0xf08a2a, 0, 10.9, 2.9, [PI / 2, 0, 0]));
  for (const s of [-1, 1]) g.add(mesh(sph(0.26, 6, 5), 0x22222a, s * 0.7, 11.8, 1.75, null, false));
  for (let i = 0; i < 3; i++) g.add(mesh(sph(0.3, 6, 5), 0x22222a, 0, 8.6 - i * 1.0, 2.5 - i * 0.04, null, false));
  for (const s of [-1, 1]) { g.add(mesh(cyl(0.14, 0.18, 5.6, 6), 0x5a3a20, s * 4.6, 8.2, 0, [0, 0, s * -0.95])); for (let k = 0; k < 3; k++) g.add(mesh(cyl(0.07, 0.1, 1.4, 5), 0x5a3a20, s * (6.5 + k * 0.25), 10.7 + k * 0.5 - 0.6, 0, [0, 0, s * (-0.4 - k * 0.4)], false)); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9; g.add(mesh(sph(0.9 + (i % 3) * 0.3, 8, 6), blanc, Math.cos(a) * 5.4, 0.25, Math.sin(a) * 5.4, null, false)).scale.y = 0.5; }
  for (const [x, z] of [[-4.6, 4.8], [4.2, 5.2]]) { g.add(mesh(cone(1.0, 3.2, 8), 0x2d6a3c, x, 1.6, z)); g.add(mesh(cone(0.8, 2.4, 8), 0x377a46, x, 3.4, z)); }
  return { g, obs: [[0, 0, 3.8]], anim: null };
}

// ---------- les orgues de basalte (terre volcanique) ----------
function basalte() {
  const g = new THREE.Group(), r = alea(31), obs = [], lueurs = [];
  const sp = 2.25;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const x = i * sp + (j & 1 ? sp / 2 : 0), z = j * sp * 0.87, d = Math.hypot(x, z);
    if (d > 7.6 || r() < 0.18) continue;
    const h = Math.max(1.2, 9.5 - d * 1.15 + (r() - 0.5) * 3.4), rad = 1.2 + r() * 0.12;
    g.add(mesh(cyl(rad, rad * 1.05, h, 6), (i + j) & 1 ? 0x2e2d34 : 0x3b3941, x, h / 2 - 0.2, z, [0, r() * 1, 0]));
    if (r() < 0.3) { const l = mesh(cyl(rad * 0.72, rad * 0.72, 0.18, 6), mat(0xff7a2a, 0xff5a10, 1), x, h - 0.1, z, null, false); g.add(l); lueurs.push(l); }
    obs.push([x, z, rad * 0.95]);
  }
  g.add(mesh(new THREE.CircleGeometry(2.4, 14), mat(0xff6a20, 0xff4a10, 0.9), 0, 0.1, 9.2, [-PI / 2, 0, 0], false));
  for (let i = 0; i < 6; i++) rocher(g, 0.8 + (i % 2) * 0.4, Math.cos(i) * 9.6, 0.3, Math.sin(i) * 9.6, 0x3a3338, 0.7);
  return { g, obs, anim: t => { lueurs.forEach((l, i) => { l.scale.y = 1 + Math.sin(t * 2.5 + i) * 0.5; }); } };
}

// ---------- la tour de guet en pierre (hauts plateaux) ----------
function tour() {
  const g = new THREE.Group(), pierre = 0x9a9488;
  g.add(mesh(cyl(3.9, 4.4, 1.6, 14), 0x857f74, 0, 0.5, 0));
  g.add(mesh(cyl(3.2, 3.8, 12, 14), pierre, 0, 7, 0));
  for (let i = 0; i < 8; i++) if (i !== 2 && i !== 3 && i !== 7) { const a = i / 8 * PI * 2; g.add(mesh(box(1.5, 1.3, 1.1), 0xa89f92, Math.cos(a) * 3.3, 13.6, Math.sin(a) * 3.3, [0, -a + PI / 2, 0])); }
  g.add(mesh(cyl(3.5, 3.5, 0.5, 14), 0x7a7468, 0, 13.1, 0, null, false));
  g.add(mesh(box(1.8, 2.8, 0.7), 0x2a2218, 0, 2.4, 3.55));
  const fi = mesh(new THREE.TorusGeometry(0.9, 0.35, 5, 10, PI), pierre, 0, 3.7, 3.5); g.add(fi);
  for (let i = 0; i < 4; i++) g.add(mesh(box(0.35, 1.3, 0.3), 0x2a2218, Math.sin(i * 1.6) * 3.2, 5 + i * 2.2, Math.cos(i * 1.6) * 3.2 * 0.99, [0, i * 1.6, 0], false));
  const lierre = mat(0x3f8a38); for (const [x, y, z, r] of [[2.6, 3.2, 1.8, 1.1], [3.0, 5.4, 0.8, 1.0], [2.4, 7.2, 2.2, 0.8], [-2.4, 2.4, 2.4, 0.9]]) { const s = mesh(sph(r, 8, 6), lierre, x, y, z, null, false); s.scale.set(1, 1.5, 0.6); g.add(s); }
  for (const [x, z, s] of [[4.4, 3.4, 1], [-5, 2, 0.8], [5.8, -1, 0.7]]) g.add(mesh(box(1.4 * s, 1.0 * s, 1.2 * s), 0x9a9488, x, 0.4, z, [0.1, x, 0.1]));
  g.add(mesh(cyl(0.1, 0.12, 5.4, 6), 0x5a3a20, 0, 15.5, 0));
  const drap = mesh(new THREE.PlaneGeometry(2.2, 1.3), mat(0xd8452a, 0, 0, { side: THREE.DoubleSide }), 1.2, 17.2, 0, null, false); g.add(drap);
  return { g, obs: [[0, 0, 4.4], [4.4, 3.4, 1.0]], anim: t => { drap.rotation.y = Math.sin(t * 3) * 0.35; drap.scale.x = 1 + Math.sin(t * 5) * 0.06; } };
}

// ---------- l'arche du vent (falaises du vent) ----------
function archeVent() {
  const g = new THREE.Group(), cols = [0xb99f7e, 0xcdb08a, 0xa88f6e, 0xd6bc98];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = mesh(cyl(2.8 - i * 0.28, 3.1 - i * 0.28, 2.6, 9), cols[(i + (s > 0 ? 1 : 0)) % 4], s * 6.2, 1.2 + i * 2.5, 0, [0, i * 0.6, 0]); g.add(m); }
  const arc = mesh(new THREE.TorusGeometry(6.2, 2.1, 9, 24, PI), 0xc3a67f, 0, 10.4, 0); arc.scale.set(1, 0.85, 1.1); g.add(arc);
  g.add(mesh(cyl(2.4, 2.4, 0.5, 14), 0xd6bc98, 0, 15.6, 0));
  const rub = [];
  for (const [x, y, c] of [[-6.2, 9, 0xe8453a], [6.2, 9.5, 0xffd23a], [-6.2, 7.2, 0x3a8ae8], [6.2, 7.6, 0x3ac870]]) { const p = mesh(new THREE.PlaneGeometry(0.6, 3.4), mat(c, 0, 0, { side: THREE.DoubleSide }), x, y, 3.0, null, false); p.geometry.translate(0, -1.7, 0); g.add(p); rub.push(p); g.add(mesh(cyl(0.06, 0.06, 0.6, 5), 0x5a3a20, x, y + 0.2, 3.0, [PI / 2, 0, 0], false)); }
  for (let i = 0; i < 6; i++) rocher(g, 0.8 + (i % 3) * 0.3, Math.cos(i * 1.1) * 8.6, 0.3, Math.sin(i * 1.1) * 3.4 + 1.5, 0xb09670, 0.6);
  return { g, obs: [[-6.2, 0, 3.0], [6.2, 0, 3.0]], anim: t => { rub.forEach((p, i) => { p.rotation.z = Math.sin(t * 3 + i) * 0.35; p.rotation.x = Math.sin(t * 2 + i * 2) * 0.2; }); } };
}

// ---------- la tour de la mine (vieille mine) ----------
function chevalement() {
  const g = new THREE.Group(), bois = 0x6a4a28;
  for (const [x, z] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]]) {
    const m = mesh(box(0.5, 14, 0.5), bois, x * 0.55, 6.8, z * 0.55, [z * -0.043, 0, x * 0.043]); g.add(m);
  }
  for (const y of [2.5, 6, 9.5]) { const s = 1 - y * 0.03; g.add(mesh(box(7 * s, 0.35, 0.35), 0x5a3e22, 0, y, 3.4 * s, null, false)); g.add(mesh(box(7 * s, 0.35, 0.35), 0x5a3e22, 0, y, -3.4 * s, null, false)); g.add(mesh(box(0.35, 0.35, 7 * s), 0x5a3e22, 3.4 * s, y, 0, null, false)); g.add(mesh(box(0.35, 0.35, 7 * s), 0x5a3e22, -3.4 * s, y, 0, null, false)); }
  const roue = new THREE.Group(); roue.position.set(0, 13.4, 0);
  const jante = mesh(new THREE.TorusGeometry(2.4, 0.28, 7, 26), 0x4a4a52, 0, 0, 0, [0, PI / 2, 0]); roue.add(jante);
  for (let i = 0; i < 6; i++) { const r = new THREE.Group(); r.rotation.x = i / 6 * PI; r.add(mesh(box(0.2, 4.8, 0.2), 0x4a4a52, 0, 0, 0, null, false)); roue.add(r); }
  roue.add(mesh(cyl(0.5, 0.5, 1.0, 10), 0x6a6a74, 0, 0, 0, [0, 0, PI / 2], false)); g.add(roue);
  g.add(mesh(box(5.2, 3.2, 4.2), 0x8a7d6a, 6.4, 1.6, -2.4)); g.add(mesh(cone(3.9, 2, 4), 0x6a3a24, 6.4, 4.2, -2.4, [0, PI / 4, 0]));
  g.add(mesh(box(1.1, 1.9, 0.2), 0x3a2a1a, 6.4, 1.0, -0.25));
  g.add(mesh(sph(0.3, 8, 6), mat(0xffd86a, 0xffc040, 1), 4.5, 3.4, -0.4, null, false));
  for (const x of [-1.5, 1.5]) g.add(mesh(box(0.25, 0.2, 13), 0x4a4a52, x - 0.0, 0.15, 7.5, null, false));
  for (let i = 0; i < 9; i++) g.add(mesh(box(4, 0.2, 0.5), bois, 0, 0.08, 2 + i * 1.5, null, false));
  const chariot = new THREE.Group(); chariot.position.set(0, 0.5, 9); chariot.add(mesh(box(2.4, 1.2, 1.7), 0x555a64, 0, 0.9, 0));
  for (const x of [-0.9, 0.9]) for (const z of [-0.6, 0.6]) chariot.add(mesh(cyl(0.3, 0.3, 0.2, 10), 0x2a2a30, x, 0.3, z, [0, 0, PI / 2], false));
  for (let i = 0; i < 5; i++) chariot.add(mesh(dodeca(0.4), 0x9aa8b8, -0.7 + i * 0.35, 1.7 + (i % 2) * 0.2, 0, [i, i, 0], false)); g.add(chariot);
  for (let i = 0; i < 6; i++) rocher(g, 0.5 + (i % 3) * 0.25, 7.6 + Math.cos(i) * 1.8, 0.2, 4 + Math.sin(i) * 1.8, i % 2 ? 0x8a97a8 : 0x7d776c, 0.7);
  return { g, obs: [[0, 0, 4.2], [6.4, -2.4, 3.2], [0, 9, 1.4]], anim: t => { roue.rotation.x = t * 0.5; } };
}

// ---------- petits objets ----------
function coffre() {
  const g = new THREE.Group(), bois = 0x8a5a2b, or = mat(0xe8b830, 0x553a00, 0.3);
  g.add(mesh(box(1.3, 0.7, 0.85), bois, 0, 0.35, 0));
  for (const x of [-0.45, 0.45]) g.add(mesh(box(0.12, 0.74, 0.9), or, x, 0.36, 0, null, false));
  const couvercle = new THREE.Group(); couvercle.position.set(0, 0.7, -0.42);
  const dome = mesh(new THREE.CylinderGeometry(0.43, 0.43, 1.3, 12, 1, false, 0, PI), 0xa06a34, 0, 0, 0.42, [0, 0, PI / 2]); dome.rotation.order = "ZYX"; dome.rotation.set(0, 0, PI / 2); couvercle.add(dome);
  for (const x of [-0.45, 0.45]) couvercle.add(mesh(box(0.12, 0.1, 0.9), or, x, 0.43, 0.42, null, false));
  couvercle.add(mesh(box(0.2, 0.22, 0.1), or, 0, 0.1, 0.88, null, false));
  g.add(couvercle);
  const etoiles = []; for (let i = 0; i < 3; i++) { const e = mesh(new THREE.OctahedronGeometry(0.1), mat(0xfff2a0, 0xffe070, 1), Math.cos(i * 2.1) * 0.55, 1.4, Math.sin(i * 2.1) * 0.4, null, false); g.add(e); etoiles.push(e); }
  g.userData = { couvercle, etoiles };
  return g;
}
function nid() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.5, 0.65, 0.5, 8), 0x7a5a38, 0, 0.25, 0));
  const anneau = mesh(new THREE.TorusGeometry(0.62, 0.2, 6, 14), 0x9a7a4a, 0, 0.55, 0, [PI / 2, 0, 0]); g.add(anneau);
  const baies = []; for (let i = 0; i < 4; i++) { const b = mesh(sph(0.2, 8, 6), mat([0xd8305a, 0x7a4fd0, 0xff8a2a, 0xe0453a][i], 0x201010, 0.3), Math.cos(i * 1.6) * 0.28, 0.62, Math.sin(i * 1.6) * 0.28, null, false); g.add(b); baies.push(b); }
  for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(mesh(cone(0.08, 0.6, 4), 0x6aa84a, Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9, [0, 0, 1.2], false)); }
  g.userData = { baies };
  return g;
}
function vue() {   // un banc et une longue-vue sur un petit tapis de pierre
  const g = new THREE.Group();
  g.add(mesh(cyl(2.0, 2.2, 0.25, 12), 0x8a8a80, 0, 0.1, 0, null, false));
  g.add(mesh(box(1.8, 0.14, 0.6), 0x9a6a38, 0, 0.7, 0.9)); for (const x of [-0.7, 0.7]) g.add(mesh(box(0.14, 0.6, 0.5), 0x7a5028, x, 0.4, 0.9, null, false));
  g.add(mesh(box(1.8, 0.5, 0.1), 0x9a6a38, 0, 1.1, 1.18));
  g.add(mesh(cyl(0.05, 0.1, 1.4, 5), 0x4a4a52, 0, 0.8, -0.5, [0.2, 0, 0.1], false));
  const lg = mesh(cyl(0.16, 0.12, 1.1, 8), 0x2f6aa8, 0.1, 1.55, -0.6, [PI / 2 - 0.5, 0.3, 0]); g.add(lg);
  const mat2 = mat(0xffd23a, 0xaa7a00, 0.5); g.add(mesh(cyl(0.05, 0.05, 3.6, 5), 0x5a3a20, -1.4, 1.8, -0.4)); const fan = mesh(new THREE.PlaneGeometry(1.0, 0.6), mat(0x3a8ae8, 0, 0, { side: THREE.DoubleSide }), -0.9, 3.3, -0.4, null, false); g.add(fan);
  g.add(mesh(sph(0.2, 8, 6), mat2, 0, 2.4, 0, null, false)).visible = false;
  g.userData = { fan };
  return g;
}
function panneau(txt) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.09, 0.1, 2.2, 6), 0x5a3a20, 0, 1.1, 0));
  let tex = null;
  try {
    const c = document.createElement("canvas"); c.width = 256; c.height = 96; const x = c.getContext("2d");
    x.fillStyle = "#e8cf9a"; x.fillRect(0, 0, 256, 96); x.strokeStyle = "#6a4a28"; x.lineWidth = 8; x.strokeRect(4, 4, 248, 88);
    x.fillStyle = "#4a2f18"; x.font = "bold 30px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const mots = tr(txt).split(" "); const l1 = mots.slice(0, Math.ceil(mots.length / 2)).join(" "), l2 = mots.slice(Math.ceil(mots.length / 2)).join(" ");
    if (l2) { x.fillText(l1, 128, 32); x.fillText(l2, 128, 66); } else x.fillText(l1, 128, 48);
    tex = new THREE.CanvasTexture(c);
  } catch (e) { tex = null; }
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.75), tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : mat(0xe8cf9a, 0, 0, { side: THREE.DoubleSide }));
  pl.position.set(0, 2.0, 0.06); g.add(pl);
  return g;
}

// ---------- les barrières douces des zones hautes (largeur 13 m le long de x local, devant = +z, c'est du côté du joueur) ----------
function eboulis(couleur, couleur2) {
  const g = new THREE.Group(), r = alea(5);
  for (let i = 0; i < 11; i++) { const x = -6.2 + i * 1.24, h = 1.6 + r() * 1.8 + (1 - Math.abs(x) / 7) * 1.8; rocher(g, 1.5 + r() * 0.9, x, h * 0.55, (r() - 0.5) * 1.6, i % 2 ? couleur : couleur2, 0.85 + r() * 0.3); }
  for (let i = 0; i < 6; i++) rocher(g, 1.1 + r() * 0.7, -4.5 + i * 1.9, 3.2 + r() * 1.6, (r() - 0.5), i % 2 ? couleur2 : couleur, 0.9);
  for (let i = 0; i < 5; i++) rocher(g, 0.4 + r() * 0.3, -4 + i * 2 + r(), 0.3, 2 + r() * 1.5, couleur, 0.6);
  const p = panneau("Éboulement"); p.position.set(-6.8, 0, 2.4); p.rotation.y = 0.2; g.add(p);
  for (const x of [-4.2, 4.6]) { g.add(mesh(cone(0.3, 0.8, 8), 0xf08a2a, x, 0.4, 2.3, null, false)); }
  return g;
}
function barriere(titre) {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) { const x = -6.2 + i * 2.48; g.add(mesh(box(0.3, 2.0, 0.3), 0x7a5028, x, 1.0, 0)); g.add(mesh(cone(0.28, 0.35, 4), 0x7a5028, x, 2.1, 0, null, false)); }
  for (const y of [0.7, 1.45]) g.add(mesh(box(13, 0.18, 0.14), 0x9a6a38, 0, y, 0.1));
  for (const s of [-1, 1]) g.add(mesh(box(5.4, 0.14, 0.12), 0x9a6a38, s * 3.4, 1.1, 0.14, [0, 0, s * 0.45], false));
  const fan = []; for (let i = 0; i < 9; i++) { const f = mesh(cone(0.22, 0.5, 3), [0xe8453a, 0xffd23a, 0x3a8ae8, 0x3ac870][i % 4], -6 + i * 1.5, 1.95, 0.1, [PI, 0, 0], false); g.add(f); fan.push(f); }
  const p = panneau(titre || "Chemin fermé"); p.position.set(0, 0, 0.9); g.add(p);
  g.userData = { fan };
  return g;
}
function pont() {   // un petit fossé à sec et un pont de planches à réparer
  const g = new THREE.Group();
  g.add(mesh(box(13.5, 0.12, 5), 0x5a4630, 0, -0.05, 0, null, false));
  const hole = mesh(box(13, 0.1, 3.4), 0x2a2018, 0, 0.1, 0, null, false); g.add(hole);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(mesh(box(0.5, 0.12, 1.4), 0x9a6a38, s * (2.2 + i * 0.55) * 1.0 + s * 2.4, 0.5 + i * 0.03, 0.2 - i * 0.18, [0, i * 0.2, s * 0.1 * i]));
  for (let i = 0; i < 4; i++) g.add(mesh(box(0.5, 0.12, 1.5), 0x8a5a28, -1.3 + i * 0.9, 0.2 - i * 0.12, (i % 2) * 0.4, [i * 0.3, 0.2 * i, 0.1 * i], false));
  for (const [x, z] of [[-5.8, -2.5], [-5.8, 2.5], [5.8, -2.5], [5.8, 2.5]]) g.add(mesh(box(0.3, 1.6, 0.3), 0x6a4a28, x, 0.8, z));
  for (const s of [-1, 1]) for (const z of [-2.5, 2.5]) g.add(mesh(box(5, 0.1, 0.12), 0xc8a050, s * 3.2, 1.2, z, [0, 0, s * 0.1], false));
  const p = panneau("Pont en réparation"); p.position.set(-6.8, 0, 3.4); p.rotation.y = 0.25; g.add(p);
  for (const x of [-3, 3.4]) g.add(mesh(cone(0.3, 0.8, 8), 0xf08a2a, x, 0.4, 3.0, null, false));
  return g;
}
// un marqueur « ! » au-dessus d'un dresseur qui défie
function marqueur(couleur) {
  const g = new THREE.Group(), m = mat(couleur || 0xffd23a, couleur || 0xffd23a, 0.7);
  g.add(mesh(cyl(0.16, 0.1, 0.8, 8), m, 0, 0.55, 0, null, false)); g.add(mesh(sph(0.15, 8, 6), m, 0, -0.1, 0, null, false));
  return g;
}

window.MP_LIEUX = {
  chene, arche, cascade, phare, epave, menhirs, oasis, moulin, bonhomme, basalte, tour, archeVent, chevalement,
  coffre, nid, vue, panneau, eboulis, barriere, pont, marqueur, mat, mesh,
};
})();
