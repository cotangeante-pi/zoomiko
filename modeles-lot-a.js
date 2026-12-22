// Les modèles 3D du LOT A (Codeur 446) : 19 familles, 50 créatures (n° 256 à 274, voir creatures-lot-a.js et CREATURES-LOT-A.md).
// Chargé APRÈS modeles-boreal.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Les formes existantes servent le plus possible (quadrupede, cheval, singe, oiseauA, insecteAncien) ; les formes nouvelles sont créées ICI (FORMES.xxx / ANIM.xxx) :
//   koi, esturgeon (poissons), ornitho (ornithorynque), moule, ver (ver de terre). Tout est dans une fonction : rien n'est ajouté aux noms globaux.
"use strict";

(function () {
const COTES = [-1, 1];
function tg(m, nom) { m.userData.p = nom; return m; }
// une mèche de poil douce (Codeur 461) : ellipsoïde allongé de la base (x, y, z) dans la direction (dx, dy, dz), longueur len, rayon r
const _GM = new Map(), _MY = new THREE.Vector3(0, 1, 0), _MD = new THREE.Vector3();
function meche(g, r, len, c, x, y, z, dx, dy, dz) {
  const m = boule(g, r, c, 0, 0, 0); let ge = _GM.get(r);
  if (!ge) { ge = new THREE.SphereGeometry(r, 8, 5); ge.userData.partage = true; _GM.set(r, ge); }
  m.geometry = ge; _MD.set(dx, dy, dz).normalize();
  m.scale.set(1, len / (2 * r), 1); m.quaternion.setFromUnitVectors(_MY, _MD);
  m.position.set(x + _MD.x * len / 2, y + _MD.y * len / 2, z + _MD.z * len / 2); return m;
}
// boule légère (Codeur 461) : comme boule() mais avec une géométrie plus grossière (10 x 7), pour les poils, joues, taches : peu de triangles en plus
const _GL = new Map();
function bl(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, brillant) {
  const m = boule(g, r, c, x, y, z, sx, sy, sz, brillant); let ge = _GL.get(r);
  if (!ge) { ge = new THREE.SphereGeometry(r, 10, 7); ge.userData.partage = true; _GL.set(r, ge); }
  m.geometry = ge; return m;
}
const _MATL = new Map();
function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) {
  const cle = c + "|" + k; let mt = _MATL.get(cle); if (!mt) { mt = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _MATL.set(cle, mt); }
  const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = mt; return m;
}

// ---------- aides ----------
// un œil doux : blanc, iris, pupille brillante et reflet (n = nom de la pièce mobile)
function oeil(g, s, x, y, z, r, n, iris) {
  const l = [boule(g, r * 1.3, 0xfaf8f2, s * x, y, z, 0.75, 1, 1), boule(g, r, iris ?? 0x2a1c14, s * (x + r * 0.35), y, z + r * 0.15, 0.8, 1, 1, true),
    boule(g, r * 0.55, 0x0c0a0a, s * (x + r * 0.45), y, z + r * 0.3, 0.8, 1, 1, true), boule(g, r * 0.3, 0xffffff, s * (x + r * 0.85), y + r * 0.4, z + r * 0.6)];
  if (n) for (const m of l) m.userData.p = n;
}
// disque plat posé sur une surface : normale (nx, ny, nz)
const _eZ = new THREE.Vector3(0, 0, 1), _eN = new THREE.Vector3();
function tache(g, r, coul, x, y, z, nx, ny, nz, e) {
  const m = boule(g, r, coul, x, y, z, 1, 1, e ?? 0.3); _eN.set(nx, ny, nz).normalize(); m.quaternion.setFromUnitVectors(_eZ, _eN); return m;
}
// une forme qui prolonge une forme existante : fn(g, g.userData.m, o, grand, stade) ajoute des pièces ; l'animation est celle de la forme de base
function etendre(nom, base, fn) {
  FORMES[nom] = (o, grand, stade) => { const g = FORMES[base](o, grand, stade); fn(g, g.userData.m || {}, o, grand, stade); return g; };
  ANIM[nom] = ANIM[base];
}

// ---------- coati : quadrupède à long museau + queue rayée dressée en point d'interrogation ----------
etendre("coati", "quadrupede", (g, m, o, grand, stade) => {
  const K = o.queueK ?? 1, n = 11, y0 = m.yq + 0.02, z0 = m.zq + 0.05;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), r = (0.11 - 0.035 * u) * K * (o.queueGros ?? 1) * (1 + 0.25 * Math.sin(u * 3));
    tg(boule(g, r, i % 2 ? (o.cAnneau ?? 0x4a2a18) : (o.cQueue ?? o.c), 0, y0 + 0.9 * K * Math.pow(u, 0.8), z0 - 0.12 - 0.36 * K * Math.sin(u * 2.2), 1, 1, 1.15), "queue");
  }
  tg(boule(g, 0.09 * K, o.cAnneau ?? 0x4a2a18, 0, y0 + 0.92 * K, z0 - 0.12 - 0.36 * K * Math.sin(2.2) - 0.02, 1, 1, 1.1), "queue");
  const yT = m.yTete, zT = m.zTete, hs = m.hs;
  for (const s of COTES) {                                                   // taches claires au-dessus et sous l'œil, bout du museau clair
    boule(g, 0.07 * hs, 0xfaf0e0, s * 0.12 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1.3, 0.8, 0.7);
    boule(g, 0.07 * hs, 0xfaf0e0, s * 0.15 * hs, yT - 0.06 * hs, zT + 0.2 * hs, 1.2, 0.8, 0.8);
  }
  // (Codeur 464) vrai coati : long museau mobile au bout sombre et relevé, masque sombre, petites oreilles rondes bordées de clair, collerette de poil, pattes sombres, queue touffue
  const Mk = [0.8, 1.2, 1.6][Math.min(2, (stade || 1) - 1)], cMu = o.cMuseau ?? o.c2;
  tg(lien(g, [0, yT - 0.03 * hs, zT + 0.18 * hs], [0, yT + 0.0 * hs + 0.04 * hs * Mk, zT + (0.34 + 0.16 * Mk) * hs], 0.12 * hs, 0.065 * hs, cMu, 8), "tete");
  tg(bl(g, 0.058 * hs, 0x1c1412, 0, yT + 0.015 * hs + 0.04 * hs * Mk, zT + (0.37 + 0.16 * Mk) * hs, 1.2, 1, 1.1, true), "tete");
  for (const s of COTES) {
    if (stade >= 2) tg(bl(g, 0.08 * hs, 0x2e1c14, s * 0.12 * hs, yT + 0.04 * hs, zT + 0.2 * hs, 1.2, 0.8, 0.55), "tete");
    tg(bl(g, 0.08 * hs, o.cOreilles ?? o.c, s * 0.2 * hs, yT + 0.25 * hs, zT - 0.05 * hs, 1, 1, 0.55), "tete");
    tg(bl(g, 0.05 * hs, 0xf6e8d4, s * 0.2 * hs, yT + 0.25 * hs, zT - 0.02 * hs, 1, 1, 0.45), "tete");
  }
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) tg(bl(g, (o.jl || 0.13) * 1.35, 0x3a2418, px * m.W * 0.28, 0.07, pz * m.L * 0.42 + 0.04, 1, 0.7, 1.4), "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D"));
  if (stade >= 2) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; tg(meche(g, 0.06 * hs, 0.2 * hs, o.cFourrure ?? o.c, Math.cos(a) * 0.2 * hs, yT - 0.12 * hs + Math.sin(a) * 0.13 * hs, zT - 0.1, Math.cos(a), Math.sin(a) * 0.6 - 0.2, -0.4), "tete"); }
  for (let i = 0; i < (stade >= 3 ? 7 : 3); i++) meche(g, 0.07, 0.3, o.c, (i - 3) * 0.08, m.yCorps + m.H * 0.5 - Math.abs(i - 3) * 0.015, m.L * 0.34 - i * 0.1, 0, 0.3, -1);          // la crinière du dos
});

// ---------- tamarin lion doré : le petit singe accroupi de modeles-plante.js (ouistitiPl), tout doré, queue unie, crinière dorée qui grandit ----------
FORMES.tamarin = (o, grand, stade) => {
  const g = FORMES.ouistitiPl(o, grand, Math.min(stade, 2));                 // pas de fleurs sur la tête du 3e stade
  const hk = stade === 1 ? 1.3 : 1, yc = 0.5 + (stade === 1 ? 0.52 : 0), hy = yc + 0.55, hz = 0.28;
  const nb = stade === 1 ? 0 : stade === 2 ? 7 : 12;
  for (let i = 0; i < nb; i++) {                                              // les mèches de la crinière autour du visage
    const a = (i / nb) * Math.PI * 2, rr = 0.3 * hk;
    tg(boule(g, 0.11 + 0.02 * stade, o.cCrin ?? 0xffc850, Math.cos(a) * rr * 1.05, hy + Math.sin(a) * rr * 1.0, hz - 0.1, 1, 1, 0.9), "tete");
  }
  if (stade >= 2) tg(boule(g, 0.2 * hk, o.cCrin ?? 0xffc850, 0, hy - 0.02, hz - 0.12, 1.5, 1.2, 0.8), "tete");
  return g;
};
ANIM.tamarin = ANIM.ouistitiPl;

// ---------- poissonK : carpe koï et esturgeon (corps en fuseau fait de boules, nageoires plates, queue qui bat) ----------
// options : c c2 (dos / ventre), R (épaisseur), Lh (demi-longueur), hy / wx (hauteur / largeur), patchs [{ t, phi, s, r, col }], barbillons, museau (longueur du museau en plus),
// plaques (couleur des plaques d'esturgeon), cN (nageoires), cNb (bord des nageoires), voiles (nageoires en voiles : koï du 3e stade), cOeil
function poissonK(o, grand, stade) {
  const g = new THREE.Group(), n = 13;
  const c = o.c, c2 = o.c2 ?? c, cN = o.cN ?? c, R = o.R ?? 0.34, Lh = o.Lh ?? 1.15, hy = o.hy ?? 1.0, wx = o.wx ?? 0.78, y = 0.95, mus = o.museau ?? 0;
  const prof = t => { const a = 0.55 + 0.45 * Math.sin(Math.min(1, t / 0.2) * Math.PI / 2); const b = t < 0.4 ? 1 : 0.2 + 0.8 * Math.pow(1 - (t - 0.4) / 0.6, 0.85); return a * b; };
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = Lh - 2 * Lh * t, r = Math.max(0.05, R * prof(t)), sz = Math.max(1, (2 * Lh / n) * 1.25 / r);
    const m1 = boule(g, r, c, 0, y, z, wx, hy, sz, o.brillant);
    const m2 = boule(g, r, c2, 0, y - r * hy * 0.32, z, wx * 0.97, hy * 0.7, sz, o.brillant);
    if (t > 0.72) { m1.userData.p = "queue"; m2.userData.p = "queue"; }
    pts.push({ y, z, r, t });
  }
  const sec = t => pts[Math.max(0, Math.min(n, Math.round(t * n)))];
  const surf = (p, phi, s, k = 1) => [s * Math.cos(phi) * p.r * wx * k, p.y + Math.sin(phi) * p.r * hy * k, p.z];
  const p0 = pts[0], pQ = pts[n];
  // la tête : museau (rond pour la carpe, long et pointu pour l'esturgeon), bouche, yeux
  boule(g, R * 0.55, c, 0, y - 0.02, p0.z + 0.06, 0.82, 0.85, 1.25, o.brillant);
  if (mus) {
    tg(pic(g, R * 0.34, mus, c, 0, y - 0.07, p0.z + 0.2, 0, -0.1, 1, 8), "tete");
    boule(g, R * 0.36, c2, 0, y - R * 0.34, p0.z + 0.3, 0.9, 0.5, 1.6);                        // la bouche en dessous
    for (const s of COTES) { boule(g, 0.03, o.cBarb ?? 0xe8e0c8, s * 0.07, y - R * 0.38, p0.z + 0.34 + mus * 0.4, 1, 1, 1.4); }
    for (const s of COTES) lien(g, [s * 0.05, y - R * 0.4, p0.z + 0.32 + mus * 0.35], [s * 0.07, y - R * 0.6, p0.z + 0.36 + mus * 0.4], 0.012, 0.008, o.cBarb ?? 0xe8e0c8, 4);
  } else {
    boule(g, R * 0.3, c2, 0, y - 0.1, p0.z + 0.3, 1, 0.7, 0.8);
    boule(g, R * 0.07, 0x4a2a22, 0, y - 0.12, p0.z + 0.42, 2.2, 0.8, 0.6);
  }
  { const p = sec(0.1); for (const s of COTES) oeil(g, s, p.r * wx * 0.88, p.y + 0.06, p.z + 0.1, o.oeil ?? 0.062); }
  if (o.barbillons) for (const s of COTES) for (const k of [0, 1]) lien(g, [s * 0.08, y - 0.12, p0.z + 0.4 - k * 0.04], [s * (0.2 + k * 0.05), y - 0.3 - k * 0.05, p0.z + 0.52 - k * 0.12], 0.012, 0.006, o.cBarb ?? 0xf4ecd8, 4);
  // les taches de couleur (koï)
  if (o.patchs) for (const q of o.patchs) { const p = sec(q.t); for (const s of (q.s ? [q.s] : COTES)) { const b = surf(p, q.phi ?? 0.9, s, 1.0); tache(g, q.r, q.col, b[0], b[1], b[2], b[0] / (p.r * wx), (b[1] - p.y) / (p.r * hy), 0, 0.3).scale.set(q.ex ?? 1, q.ey ?? 1, 0.3); } }
  // les plaques de l'esturgeon : trois rangées de petits cônes (dos, flancs)
  const pk = o.plaquesK ?? 1;                                                                                   // (Codeur 461) taille des plaques : petites chez le jeune, grandes chez l'adulte
  if (o.plaques) for (const [phi, k] of [[1.35, 0], [0.5, 1], [-0.05, 1]]) for (let i = 0; i < 9; i++) {
    const p = sec(0.16 + i * 0.07); for (const s of (phi > 1.2 ? [1] : COTES)) { const b = surf(p, phi, s, 1.0);
      pic(g, 0.045 * (1 - i * 0.04) * pk, 0.09 * pk, o.plaques, b[0], b[1], b[2], (b[0] / (p.r * wx)) * 0.5, (b[1] - p.y) / (p.r * hy) + 0.2, -0.3, 4); }
  }
  if (o.casque) for (let i = 0; i < 4; i++) { const p = sec(0.02 + i * 0.05); pic(g, 0.05 * o.casque, 0.1 * o.casque, o.plaques ?? 0xd4dce4, 0, p.y + p.r * hy * 0.9, p.z, 0, 1, -0.4, 4); }     // les plaques osseuses du crâne
  if (o.sillon) for (const s of COTES) for (let i = 0; i < 4; i++) { const p = sec(0.04 + i * 0.05); pic(g, 0.035 * o.sillon, 0.08 * o.sillon, o.cNb ?? cN, s * p.r * wx * 0.95, p.y + p.r * hy * 0.3, p.z, s, 0.5, -0.2, 4); }
  // nageoires : dorsale, anale, pectorales, ventrales
  { const p = sec(0.5), h = (o.dorsale ?? 0.34);
    tg(boule(g, 0.3, o.cNb ?? cN, 0, p.y + p.r * hy + h * 0.28, p.z - 0.1, 0.1, h, 1.0), "nageoires");
    tg(boule(g, 0.2, cN, 0, p.y + p.r * hy * 0.8 + h * 0.1, p.z - 0.5, 0.09, h * 0.7, 0.9), "nageoires");
    if (o.voiles) tg(boule(g, 0.4, o.cNb ?? cN, 0, p.y + p.r * hy + h * 0.5, p.z + 0.1, 0.07, h * 1.3, 1.3), "nageoires");
    const pa = sec(0.78); tg(boule(g, 0.16, cN, 0, pa.y - pa.r * hy - 0.04, pa.z, 0.09, 0.38, 0.7), "nageoires");
    g.userData.pivD = [0, p.y + p.r * hy, p.z]; }
  { const p = sec(0.22), pv = {};
    for (const s of COTES) {
      const nm = s > 0 ? "nageoireG" : "nageoireD", f = boule(g, 0.2, o.cNb ?? cN, s * (p.r * wx + 0.14), p.y - p.r * hy * 0.5, p.z - 0.1, 1.0, 0.09, 0.62 * (o.pecto ?? 1)); f.rotation.set(0, s * 0.4, -s * 0.6); f.userData.p = nm;
      const v = boule(g, 0.14, cN, s * 0.2, p.y - p.r * hy * 0.95, p.z - 0.55, 0.8, 0.08, 0.6); v.rotation.set(0, s * 0.3, -s * 0.5); v.userData.p = "queue";
      pv[nm] = [s * p.r * wx * 0.9, p.y - p.r * hy * 0.5, p.z];
    }
    g.userData.piv = Object.assign({ queue: [0, y, pQ.z * 0.55], nageoires: g.userData.pivD }, pv); }
  // la queue : deux lobes (esturgeon : le lobe du haut plus long) ou un éventail (carpe)
  { const lq = o.queueL ?? 0.5, vo = o.voiles ? 1.3 : 1;
    for (let i = 0; i < 6; i++) { const u = (i / 5) * 2 - 1, L = lq * vo * (0.55 + 0.5 * Math.abs(u)) * (o.heterocerque && u > 0 ? 1.45 : 1);
      const m = boule(g, 1, i % 2 && o.cNb ? o.cNb : cN, 0, pQ.y + u * lq * 0.55, pQ.z - L * 0.5 - 0.02, 0.05, lq * 0.3, L * 0.5); m.rotation.x = -u * 0.45; m.userData.p = "queue"; } }
  marquerTete(g, y + 0.1, Lh * 0.85, R * 0.7, y, Lh * 0.5, -0.3);
  return g;
}
FORMES.poissonK = poissonK;
ANIM.poissonK = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- ornithorynque : corps trapu à poils bruns, bec de canard plat, queue plate de castor, pattes palmées ----------
// options : c c2 (dos / ventre), cBec, cQueue, cPalmes, K, grand (stade 2 : plus long, éperon, queue plus large)
function ornitho(o, grand, stade) {
  const g = new THREE.Group(), K = o.K ?? 1, c = o.c, c2 = o.c2 ?? c, jb = 0.22 * K, y = jb + 0.3 * K, hz = o.tete ?? 1;
  boule(g, 0.5 * K, c, 0, y, 0, 0.82, 0.82, 1.35);
  boule(g, 0.44 * K, c2, 0, y - 0.1 * K, 0.05 * K, 0.7, 0.5, 1.3);
  boule(g, 0.36 * K, c, 0, y + 0.02 * K, -0.3 * K, 0.78, 0.74, 1.0);
  for (let i = 0; i < 5; i++) boule(g, 0.05 * K, o.cPoils ?? c, (i % 2 ? 1 : -1) * 0.1 * K, y + 0.34 * K, (0.3 - i * 0.18) * K, 1, 0.5, 1.2);          // quelques poils sur le dos
  // pattes courtes à grandes palmes
  const pv = {};
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D"), X = px * 0.33 * K, Z = pz * 0.44 * K;
    tg(tube(g, 0.09 * K, 0.075 * K, jb + 0.1 * K, c, X, (jb + 0.1 * K) / 2, Z), nom);
    tg(boule(g, 0.13 * K, o.cPalmes ?? c2, X + px * 0.03 * K, 0.025 * K, Z + 0.06 * K, 1.2, 0.2, 1.5), nom);
    for (const d of [-1, 0, 1]) tg(pointe(g, 0.035 * K, 0.1 * K, 0x4a3426, X + px * 0.03 * K + d * 0.07 * K, 0.03 * K, Z + 0.22 * K, Math.PI / 2, 0, 0, 4), nom);       // les griffes des doigts palmés
  }
  // la queue plate, large et arrondie, un peu relevée
  { const nq = 7; for (let i = 0; i < nq; i++) { const u = i / (nq - 1), z = (-0.55 - u * 0.62 * (grand ? 1.1 : 1)) * K, w = (0.3 + 0.35 * Math.sin(u * 2.3 + 0.2)) * (grand ? 1.2 : 1);
      tg(boule(g, 0.2 * K, o.cQueue ?? c, 0, y - 0.1 * K + u * 0.05, z, w * 1.3, 0.2, 1.1), "queue"); } }
  // la tête ronde et le grand bec plat
  const yh = y + 0.1 * K, zh = 0.68 * K;
  tg(boule(g, 0.33 * K * hz, c, 0, yh, zh, 1.0, 0.95, 1.0), "tete");
  for (const s of COTES) tg(bl(g, 0.12 * K * hz, c2, s * 0.2 * K * hz, yh - 0.08 * K, zh + 0.12 * K, 0.8, 0.9, 1.0), "tete");                      // les joues rondes
  for (let i = 0; i < 7; i++) pic(g, 0.045 * K, 0.14 * K, o.cPoils ?? c, ((i % 3) - 1) * 0.16 * K, y + 0.36 * K - (i >> 2) * 0.02, (0.34 - i * 0.14) * K, 0, 1, -0.7, 4);   // le poil du dos, en petits piquants doux
  tg(boule(g, 0.17 * K, o.cBec ?? 0x5a5258, 0, yh - 0.07 * K, zh + (0.3 + 0.14 * hz) * K, 1.8 * (grand ? 1.15 : 1), 0.4, 1.7 * (0.5 + 0.5 * hz)), "tete");                  // le bec : grande lame plate
  tg(boule(g, 0.1 * K, o.cBec ?? 0x5a5258, 0, yh - 0.06 * K, zh + 0.27 * K, 1.4, 0.55, 1.2), "tete");
  for (const s of COTES) tg(boule(g, 0.022 * K, 0x1a1618, s * 0.045 * K, yh - 0.03 * K, zh + 0.72 * K, 1, 0.6, 1.2), "tete");                  // narines
  for (const s of COTES) oeil(g, s, 0.15 * K * hz, yh + 0.09 * K, zh + 0.2 * K * hz, 0.055 * K * hz, "tete");
  if (grand) for (const s of COTES) tg(boule(g, 0.06 * K, c2, s * 0.14 * K, yh - 0.04 * K, zh - 0.05 * K, 0.6, 1.2, 0.6), "tete");          // petites bosses d'oreilles
  const pp = {}; pp.tete = [0, y + 0.05 * K, zh - 0.3 * K]; pp.queue = [0, y, -0.5 * K];
  _anPattesquad(pp, 0.33 * K, jb + 0.1 * K, 0.44 * K, -0.44 * K);
  g.userData.piv = pp;
  marquerTete(g, yh, zh, 0.3 * K, yh - 0.2, zh - 0.3, -0.5);
  return g;
}
FORMES.ornitho = ornitho;
ANIM.ornitho = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- moule : deux coquilles bleu-noir bombées, entrouvertes, la chair claire et deux yeux ronds qui regardent ----------
function moule(o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? 0xe8c8b8, K = o.K ?? 1;
  // la coquille du bas, légèrement inclinée
  const L = 0.85 * K, W = 0.58 * K;
  const bas = boule(g, 1, c, 0, 0.3 * K, 0, W, 0.3 * K, L); bas.rotation.x = -0.08;
  boule(g, 1, o.cInt ?? 0xd8d4e8, 0, 0.36 * K, 0.02, W * 0.86, 0.22 * K, L * 0.88);                                   // l'intérieur nacré
  boule(g, 0.5 * K, c2, 0, 0.46 * K, 0.1, 0.9, 0.6, 1.2);                                                           // la chair claire
  // stries de croissance de la coquille du bas
  for (let i = 0; i < 4; i++) { const m = boule(g, 1, o.cStrie ?? 0x2a3050, 0, 0.17 * K - i * 0.002, -0.55 * K + i * 0.34 * K, W * (0.5 + 0.35 * Math.sin((i + 0.5) * 0.7)), 0.05, 0.06); m.position.y = 0.13 * K; }
  // la coquille du haut : un couvercle bombé qui se soulève un peu (pièce « tete » : elle bouge)
  const h = tg(boule(g, 1, c, 0, 0.72 * K, -0.02, W * 0.98, 0.34 * K, L * 0.98), "tete"); h.rotation.x = 0.1;
  for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.28; tg(boule(g, 1, o.cStrie ?? 0x2a3050, 0, 0.9 * K - Math.abs(t) * 0.12, t * L * 0.9, W * (0.82 - Math.abs(t) * 0.4), 0.04, 0.06), "tete"); }
  tg(boule(g, 1, o.cDessus ?? 0x5a6a9a, 0, 0.9 * K, -0.1, W * 0.5, 0.06, L * 0.55), "tete");                              // reflet bleuté du dessus
  // les yeux : deux billes rondes sur de petites tiges, entre les coquilles
  for (const s of COTES) { lien(g, [s * 0.16 * K, 0.5 * K, 0.55 * K], [s * 0.18 * K, 0.62 * K, 0.7 * K], 0.035, 0.03, c2, 6); oeil(g, s, 0.18 * K, 0.66 * K, 0.72 * K, 0.07 * K); }
  boule(g, 0.1 * K, 0xe8a898, 0, 0.44 * K, 0.78 * K, 1.5, 0.5, 0.9);                                                   // un petit sourire
  if (o.fils) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; lien(g, [Math.sin(a) * 0.2 * K, 0.07 * K, -0.7 * K + Math.cos(a) * 0.1], [Math.sin(a) * 0.55 * K, 0.0, -0.72 * K + Math.cos(a) * 0.3], 0.02, 0.012, o.cFils ?? 0x3a3a50, 4); }
  // (Codeur 464) vraie moule : coquilles en goutte, pointe de charnière vers l'arrière, côtes de croissance, bord clair, barbe de filaments, petits cirripèdes ; 2e stade : algue et perle dans un bâillement plus grand
  {
    for (let i = 0; i < 14; i++) { const a = -1.15 + i * 0.177, rr = 0.9; tg(bl(g, 0.034 * K, o.cBord ?? 0xdcd6ea, Math.sin(a) * W * rr, 0.48 * K + 0.02 * K * Math.cos(a * 3), Math.cos(a) * L * 0.85 * rr * 0.9 + 0.08 * K, 1.2, 0.8, 1.2), "tete"); }   // le bord clair de la coquille
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.25; tg(meche(g, 0.03 * K, 1.0 * K, o.cStrie ?? 0x2a3050, 0, 0.92 * K, -L * 0.78, Math.sin(a), -0.15 - 0.4 * Math.abs(a), Math.cos(a)), "tete"); }   // les côtes qui partent de la charnière
    const bb = stade >= 2 ? 4 : 2; for (let i = 0; i < bb; i++) { const sg = i % 2 ? 1 : -1; boule(g, 0.04 * K, 0xe8e2d4, sg * (0.34 + 0.04 * i) * K, 0.52 * K + 0.06 * (i >> 1) * K, (-0.2 - 0.18 * i) * K, 1, 0.7, 1); }   // des petits cirripèdes blancs
    if (!o.fils) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; lien(g, [Math.sin(a) * 0.2 * K, 0.07 * K, -0.7 * K + Math.cos(a) * 0.1], [Math.sin(a) * 0.55 * K, 0.0, -0.72 * K + Math.cos(a) * 0.3], 0.02, 0.012, 0x3a3a50, 4); }
    if (o.roche) for (let i = 0; i < 4; i++) lien(g, [(i - 1.5) * 0.15 * K, 0.1 * K, -0.6 * K], [(i - 1.5) * 0.3 * K, 0.5 * K + 0.12 * K * (i % 2), -0.75 * K - 0.1 * K * (i % 2)], 0.03, 0.012, 0x3a9a58, 5); }          // l'algue accrochée à la roche
  if (o.perle) boule(g, 0.07 * K, 0xfdf6ff, 0.12 * K, 0.5 * K, 0.5 * K, 1, 1, 1, true);
  if (o.roche) { boule(g, 0.5 * K, o.roche, 0, 0.0, 0, 1.7, 0.3, 1.9); boule(g, 0.2 * K, o.roche, -0.5 * K, 0.08, -0.5 * K, 1.2, 0.6, 1.0); }
  g.userData.piv = { tete: [0, 0.6 * K, -0.5 * K] };
  marquerTete(g, 0.7 * K, 0.3 * K, 0.3 * K, 0.5 * K, 0.0, -0.5);
  return g;
}
FORMES.moule = moule;
ANIM.moule = (o, grand, g) => ({ mode: "ramper", p: g.userData.piv, c: () => null });

// ---------- ver de terre : un long boudin rose à anneaux, qui se dresse en arc, grand sourire, deux yeux ----------
function ver(o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, K = o.K ?? 1, n = o.n ?? 12;
  const pts = [];
  for (let i = 0; i < n; i++) {                                    // de l'arrière (queue au sol) vers l'avant (tête relevée)
    const u = i / (n - 1), z = (-0.95 + 1.9 * u) * K, y = (0.16 + 0.5 * Math.pow(Math.max(0, u - 0.55) / 0.45, 1.6) + 0.12 * Math.sin(u * Math.PI * 1.5)) * K;
    const r = (0.17 + 0.05 * Math.sin(u * Math.PI)) * K * (1 - 0.35 * (1 - u) * (1 - u));
    pts.push([Math.sin(u * 5.0) * 0.12 * K, y, z, r]);
  }
  pts.forEach((p, i) => {
    const m = boule(g, p[3], i % 2 ? c2 : c, p[0], p[1], p[2], 1.05, 1.0, 1.3, true);
    if (i >= n - 3) m.userData.p = "tete";
  });
  // la bande claire (clitellum) autour du tiers avant
  { const i = Math.round(n * 0.62), p = pts[i]; const m = boule(g, p[3] * 1.08, o.cBande ?? 0xf2b0a8, p[0], p[1], p[2], 1.08, 1.08, 0.9, true); }
  const t = pts[n - 1];
  for (const s of COTES) oeil(g, s, 0.11 * K, t[1] + 0.07 * K, t[2] + 0.1 * K, 0.065 * K, "tete");
  { const sm = []; for (let k = -3; k <= 3; k++) sm.push([k * 0.035 * K, t[1] - 0.06 * K - 0.02 * K * (1 - Math.abs(k) / 3), t[2] + 0.2 * K]); for (let k = 0; k < sm.length - 1; k++) tg(lien(g, sm[k], sm[k + 1], 0.012, 0.012, 0x7a3a3a, 4), "tete"); }
  for (const s of COTES) tg(boule(g, 0.04 * K, o.cJoue ?? 0xf59aa8, s * 0.1 * K, t[1] - 0.03 * K, t[2] + 0.17 * K, 1, 0.7, 0.4), "tete");
  if (o.feuille) { boule(g, 0.12 * K, o.feuille, t[0], t[1] + 0.2 * K, t[2] - 0.02, 1.4, 0.25, 1.0).userData.p = "tete"; }
  if (o.terre) for (let i = 0; i < 6; i++) boule(g, 0.11 * K, o.terre, Math.sin(i * 2.1) * 0.5 * K, 0.04, (-0.9 + i * 0.35) * K, 1.3, 0.5, 1.1);
  g.userData.piv = { tete: [t[0], t[1] - 0.1 * K, t[2] - 0.3 * K] };
  marquerTete(g, t[1] + 0.06 * K, t[2], 0.2 * K, t[1] - 0.2, t[2] - 0.2, -0.5);
  return g;
}
FORMES.ver = ver;
ANIM.ver = (o, grand, g) => ({ mode: "ramper", p: g.userData.piv, c: () => null });


// =============================================================================================
// LES FAMILLES (stade 1 : [forme, options] ; stades suivants : ce qui change)
// =============================================================================================
ajouterEspeces({
  // ----- 256 : coati roux (Feu) : museau long, queue rayée dressée
  Coatinou: ["coati", { c: 0xdc9a62, c2: 0xf6e4c8, cMuseau: 0xd8b890, cOreilles: 0xc48a56, L: 0.9, H: 0.55, W: 0.52, jambe: 0.26, jl: 0.12, museau: 1.0, tete: 1.2, oreilles: "rondes", queue: "courte", cQueue: 0xdc9a62, cAnneau: 0x6a3a22, ventre: true, queueK: 0.6, queueGros: 1.1 }],
  // ----- 257 : perdrix rouge (Feu) : poussin roux -> perdrix au collier noir
  Perdrinou: ["oiseauA", { K: 0.9, c: 0xd9a05b, c2: 0xf2dcae, cAiles: 0xc88a48, cTete: 0xe0aa68, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.16, hr: 0.32, grosYeux: true, blush: 0xf2a08a,
    duvet: 0xe8b878, duvet2: 0xc48a48, nDuvet: 26, duvetL: 0.09, bec: "court", cBec: 0xe8806a, cPattes: 0xe8806a, queue: { n: 3, spread: 0.1, tl: 0.2, up: 0.1 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xb0803c }],
  // ----- 258 : canard colvert (Eau) : caneton jaune -> canard à tête vert bouteille
  Cancanou: ["oiseauA", { K: 0.9, c: 0xf6dc5a, c2: 0xfaeea0, cAiles: 0xe8c840, cTete: 0xf8e068, bw: 0.52, bh: 0.44, bl: 0.62, tilt: 0.08, jambe: 0.1, hr: 0.3, grosYeux: true, cou: 0.2, couAv: 0.15, blush: 0xf4a070,
    duvet: 0xf8e888, duvet2: 0xe0c448, nDuvet: 30, duvetL: 0.1, bec: "spatule", cBec: 0xf09a3a, cOnglet: 0xfff0d0, cPattes: 0xf08a3a, palmes: true, queue: { n: 3, spread: 0.12, tl: 0.18, up: 0.3 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xd8b838 }],
  // ----- 262 : sauterelle verte (Plante)
  Herbillon: ["insecteAncien", { type: "grillon", c: 0x6cc04a, c2: 0xb8e070, cBandes: 0x4a9a38, cPattes: 0x58a83c }],
  // ----- 263 : mouflon (Pierre) : agneau brun, cornes qui s'enroulent
  Mouflinou: ["mouflon", { c: 0xa87a4c, c2: 0xf0e4cc, cMuseau: 0xf0e4cc, cOreilles: 0x8a5a34, cPattes: 0x9a6c40, L: 1.0, H: 0.7, W: 0.52, jambe: 0.58, jl: 0.085, museau: 1.7, tete: 0.85, cou: 0.14, oreilles: "courtes", queue: "courte", cQueue: 0x6a4a2c, sabots: true, ventre: true, cornes: 0.3, cCornes: 0xd8c8a0, ruff: 0 }],
  // ----- 265 : dingo (Terre) : chiot sable, bout de queue blanc
  Dingolin: ["dingo", { c: 0xd8aa6c, c2: 0xf6e8c8, cMuseau: 0xf0dcb4, cOreilles: 0xc89050, cPattes: 0xd8aa6c, cChaussettes: 0xfaf2de, L: 0.86, H: 0.64, W: 0.58, jambe: 0.3, jl: 0.12, museau: 0.85, tete: 1.3, oreilles: "aucune", queue: "touffue", queueK: 0.8, cQueue: 0xd8aa6c, boutQueue: 0xfaf4e4, ventre: true }],
  // ----- 273 : poney islandais (Glace)
  Poniflocon: ["poneyHiver", { c: 0xa8744a, c2: 0xe6c88a, cCrin: 0xf0dca0, cMuseau: 0xb89466, L: 0.8, H: 0.62, W: 0.5, jambe: 0.45, cou: 0.5, tete: 1.3, jl: 0.085, crinK: 0.9, queueK: 0.8, ventre: true, fourrure: 0.55 }],
  // ----- 270 : tamarin lion doré (Électrique)
  Tamarinou: ["tamarin", { c: 0xf0a232, c2: 0xf8c868, cVisage: 0x7a5236, cMuseau: 0x5a3a28, cBlanc: 0xffc850, cCrin: 0xffc850, cAnneau: 0xf0a232, cMousse: 0xf0a232, cMere: 0xb89a5a, cBranche: 0x7a5a38 }],
  // ----- 268 : albatros (Air)
  Albatrin: ["oiseauA", { K: 1.0, c: 0xc8ccd2, c2: 0xe2e4e8, cAiles: 0xb4b9c0, cTete: 0xd2d6dc, bw: 0.58, bh: 0.54, bl: 0.56, tilt: 0.3, jambe: 0.12, hr: 0.34, grosYeux: true, blush: 0xf0b0b8,
    duvet: 0xe0e2e6, duvet2: 0xb4b9c2, nDuvet: 34, duvetL: 0.12, bec: "crochu", cBec: 0xf0a8a0, cPattes: 0xe8c0b8, queue: { n: 3, spread: 0.1, tl: 0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x9a9fa8 }],
  // ----- 261 : pic vert (Plante)
  Piverdin: ["oiseauA", { K: 0.88, c: 0xd6dc9c, c2: 0xe8ecc0, cAiles: 0xb8c47a, cTete: 0xdde2a8, cCap: 0xe65a48, bw: 0.4, bh: 0.46, bl: 0.5, tilt: 0.8, jambe: 0.1, hr: 0.38, grosYeux: true, blush: 0xf4b098,
    duvet: 0xe4e8b0, duvet2: 0xb8c47a, nDuvet: 28, duvetL: 0.1, bec: "grue", becL: 0.9, cBec: 0x6a6a5a, cPattes: 0x8a8a70, queue: { n: 3, spread: 0.08, tl: 0.3, up: -0.5 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x9aa862 }],
  // ----- 267 : huppe fasciée (Air)
  Huppelin: ["oiseauA", { K: 0.92, c: 0xe0b890, c2: 0xf2e0c4, cAiles: 0x3a3430, cTete: 0xe4bc94, bw: 0.42, bh: 0.44, bl: 0.54, tilt: 0.5, jambe: 0.14, hr: 0.32, grosYeux: true, blush: 0xf4a890,
    huppe: 0xe8a878, nHuppe: 5, huppeK: 0.7, bec: "fin", cBec: 0x5a4a44, cPattes: 0x8a7a70, queue: { n: 3, spread: 0.12, tl: 0.3 }, wlK: 0.9, pointeL: 0.2, cPrim: 0x2a2624, barres: 0xf6f0e4, nBarres: 2 }],
  // ----- 269 : chardonneret (Électrique)
  Carduelin: ["oiseauA", { K: 0.85, c: 0xdccaa0, c2: 0xf0e6c8, cAiles: 0xb8a070, cTete: 0xe2d2aa, bw: 0.46, bh: 0.46, bl: 0.46, tilt: 0.5, jambe: 0.1, hr: 0.36, grosYeux: true, blush: 0xf4b098,
    duvet: 0xece0b8, duvet2: 0xb8a070, nDuvet: 26, duvetL: 0.09, bec: "conique", cBec: 0xf0d8b0, cPattes: 0xd8b498, queue: { n: 3, spread: 0.12, tl: 0.22, up: 0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x9a8458 }],
  // ----- 272 : pintade (Métal)
  Pintadin: ["oiseauA", { K: 0.88, c: 0x8a6a48, c2: 0xc8aa80, cAiles: 0x7a5c3c, cTete: 0x9ab8d0, bw: 0.52, bh: 0.5, bl: 0.52, tilt: 0.3, jambe: 0.16, hr: 0.3, grosYeux: true, blush: 0xf0a888,
    duvet: 0xa88a60, duvet2: 0x5a4430, nDuvet: 26, duvetL: 0.09, bec: "court", cBec: 0xe8b86a, cPattes: 0xd89a6a, barres: 0x3a2a1c, nBarres: 3, queue: { n: 3, spread: 0.08, tl: 0.14, up: -0.3 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x5a4430 }],
  // ----- 274 : petit pingouin (Glace)
  Pingelin: ["oiseauA", { K: 0.88, c: 0x6a6e78, c2: 0xf4f4f0, cAiles: 0x50545e, cTete: 0x6e727c, bw: 0.5, bh: 0.54, bl: 0.5, tilt: 1.05, jambe: 0.08, hr: 0.34, grosYeux: true, blush: 0xf0b0b8,
    duvet: 0x8a8e98, duvet2: 0x50545e, nDuvet: 30, duvetL: 0.1, bec: "court", cBec: 0x3a3a3e, cPattes: 0x4a4a50, queue: { n: 3, spread: 0.08, tl: 0.12, up: -0.2 }, wlK: 0.7, pointeL: 0.1, cPrim: 0x3a3e48, cCulotte: 0xf4f4f0 }],
}, {
  Coatinou: [{ c: 0xb9602e, c2: 0xf0d8b0, L: 1.1, H: 0.66, jambe: 0.36, jl: 0.11, tete: 1.05, museau: 1.8, queueK: 1.05, cQueue: 0xb9602e, cAnneau: 0x3a2014, details: ["joues"], cJoues: 0xf6e4c8 },
    { c: 0x93461e, c2: 0xe8c898, cQueue: 0x93461e, cMuseau: 0xe0c8a0, L: 1.35, H: 0.78, W: 0.62, jambe: 0.5, jl: 0.12, tete: 1.0, museau: 2.5, queueK: 1.6, cAnneau: 0x24140c, details: ["joues", "masque"], cJoues: 0xfaf0d8, griffes: true, queueGros: 1.7 }],
  Perdrinou: [{ c: 0xb89870, c2: 0xf4ecd8, cAiles: 0x9a7e56, cTete: 0xc4a47c, cBavoir: 0xf6f0e0, bavoirK: 0.9, bw: 0.5, bh: 0.48, bl: 0.7, tilt: 0.28, hr: 0.28, grosYeux: false, duvet: undefined, blush: undefined, cBec: 0xd8402e, cPattes: 0xd8402e, barres: 0x6a4228, nBarres: 3, bec: "court", jambe: 0.22, wlK: 1.0, pointeL: 0.3, cPrim: 0x6a5238, queue: { n: 3, spread: 0.1, tl: 0.3, c2: 0xc85a30 } },
    { c: 0x9a8a82, c2: 0xf6f0e0, cAiles: 0x8a7458, cTete: 0xb69a76, collier: 0x1c1c22, cBavoir: 0xfaf4e8, bavoirK: 1.05, barres: 0x5a3a24, nBarres: 5, cBarre: 0x5a3a24, bw: 0.54, bh: 0.5, bl: 0.78, cBec: 0xd8302a, cPattes: 0xd8302a, cPoitrine: 0xaaa0a0, queue: { n: 3, spread: 0.1, tl: 0.36, c2: 0xd25a30, bout: 0xc84a2a } }],
  Cancanou: [{ c: 0x8a7a64, c2: 0xc8bca0, cAiles: 0x7e6e58, cTete: 0x8e7e68, bw: 0.52, bh: 0.45, bl: 0.74, tilt: 0.1, hr: 0.28, grosYeux: false, duvet: undefined, blush: undefined, cou: 0.3, bec: "spatule", cBec: 0xe8c040, cPattes: 0xf09a3a, wlK: 1.0, pointeL: 0.3, cPrim: 0x6a5a46, queue: { n: 3, spread: 0.1, tl: 0.26, up: 0.2 }, taches: { col: 0x5a4a38, n: 12, r: 0.05, forme: "trait" } },
    { cCap: undefined, c: 0x9a9488, c2: 0xe4dfd0, cAiles: 0x8a8478, cTete: 0x1f7a52, cCou: 0x1f7a52, collier: 0xf6f4ee, cPoitrine: 0x7a4a38, cLueur: 0x2f6fc8, cCouv: 0xa4a89c, bw: 0.55, bh: 0.48, bl: 0.8, cou: 0.42, bec: "spatule", cBec: 0xe8d038, cOnglet: 0x3a3a30, cPrim: 0x4a463e, cBordAile: 0xf6f4ee, queue: { n: 3, spread: 0.1, tl: 0.3, up: 0.45, c2: 0x2a2a30, cQueue: 0xe8e4da }, cQueue: 0xe8e4da, taches: undefined }],
  Herbillon: [["sauterelle", { type: "grillon", c: 0x54b83c, c2: 0xb0dc70, cBandes: 0xf0e070, cAiles: 0x8ad050, cPattes: 0x4ca838 }]],
  Mouflinou: [{ c: 0x8a5a34, c2: 0xe8dcc0, L: 1.12, H: 0.8, W: 0.58, jambe: 0.62, museau: 1.8, tete: 0.85, cou: 0.2, cornes: 0.7, cCornes: 0xc8a878, anneaux: true, selle: 0x9a6c40, ruff: 0.7 },
    { c: 0x6a4428, c2: 0xe8dcc0, L: 1.32, H: 0.98, W: 0.78, jambe: 0.68, tete: 0.92, museau: 2.0, cou: 0.34, cornes: 1.15, cCornes: 0xb8905a, cAnneaux: 0x8a6a40, selle: 0xd0b080, ruff: 1.5, cMane: 0x2a1a0e }],
  Dingolin: [{ c: 0xc8843e, cPattes: 0xc8843e, cQueue: 0xc8843e, cOreilles: 0xb87430, cSelle: 0xa86a2c, L: 1.1, H: 0.72, W: 0.6, jambe: 0.5, jl: 0.12, museau: 1.4, tete: 1.12, queueK: 1.0 },
    { c: 0xb8702c, cPattes: 0xb8702c, cQueue: 0xb8702c, cOreilles: 0xa86424, cSelle: 0x8a4e1c, c2: 0xfaf0d8, cRuff: 0xe2aa62, L: 1.34, H: 0.86, W: 0.66, jambe: 0.66, jl: 0.13, museau: 1.65, tete: 1.05, queueK: 1.35 }],
  Poniflocon: [["poneyHiver", { c: 0x7e5434, c2: 0xefe0bc, cCrin: 0xfbf6e6, cMuseau: 0xa8845a, L: 0.98, H: 0.86, W: 0.84, jambe: 0.3, jl: 0.13, cou: 0.5, tete: 1.12, crinK: 1.9, queueK: 1.6, fourrure: 1.6, neige: true }]],
  Tamarinou: [{ c: 0xf2a030, c2: 0xf8cc6a, cAnneau: 0xf2a030, cMousse: 0xf2a030 }, { c: 0xf8a424, c2: 0xffd878, cAnneau: 0xf8a424, cMousse: 0xf8a424, cCrin: 0xffcc40, cBlanc: 0xffcc40 }],
  Albatrin: [["albatros", { K: 1.3, c: 0xb8a894, c2: 0xf0ece4, cAiles: 0x6e5a48, cTete: 0xf6f2ea, cBec: 0xf0b0a4, cPattes: 0xe8c0b8, bw: 0.55, bh: 0.5, bl: 0.8, tilt: 0.22, jambe: 0.3, cou: 0.25, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, bec: "crochu",
      ailes: "ouvertes", wl: 0.01, wd: 0.01, nPrim: 0, nSec: 0, queue: { n: 3, spread: 0.1, tl: 0.35, c2: 0x6e5a48 },
      aile: { lev: 0.62, sw: 0.05, chordDir: [0, 0.3, -1], span: 1.7, chord: 1.4, coude: 0.22, retombe: 0.12, epaisseur: 0.22, cA: 0x6e5a48, cA2: 0x84705c, cBout: 0x2e241c, cBord: 0xa89480 } }],
    ["albatros", { K: 1.5, c: 0xfaf8f4, c2: 0xfcfaf6, cAiles: 0xf4f2ee, cTete: 0xfaf8f4, cPoitrine: 0xfaf8f4, bw: 0.56, bh: 0.5, bl: 0.9, cBec: 0xf2b6a8, cOnglet: 0xe8c860, queue: { n: 3, spread: 0.08, tl: 0.4, c2: 0xe6e4e0 },
      aile: { lev: 0.6, sw: 0.06, chordDir: [0, 0.3, -1], span: 2.4, chord: 1.7, coude: 0.25, retombe: 0.14, epaisseur: 0.2, bout: 0.68, cA: 0x3c3c44, cA2: 0xeeeef0, cBout: 0x1c1c22, cBord: 0xf6f6f8 } }]],
  Piverdin: [{ c: 0x8ca44a, c2: 0xd8e0a8, cAiles: 0x7a9640, cTete: 0x8ca44a, cCap: 0xe0382c, cMasque: 0x14161c, bw: 0.42, bh: 0.5, bl: 0.62, tilt: 0.9, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, cBec: 0x4a4a42, becL: 1.4, jambe: 0.14, cPrim: 0x5a7430, wlK: 1.0, pointeL: 0.4, queue: { n: 3, spread: 0.08, tl: 0.5, up: -0.6, c2: 0x5a7430 } },
    { K: 1.08, c: 0x6a9a38, c2: 0xe8ecc0, cAiles: 0x5a8a30, cTete: 0x6a9a38, cCap: 0xe82a22, cNuque: 0xe82a22, cJoue: 0xe6e6c8, cBavoir: 0xe0e8b0, bavoirK: 0.7, bw: 0.45, bh: 0.55, bl: 0.7, becL: 1.8, cBec: 0x3e3e38, cOeil: 0xf8f8f0, cPrim: 0x3a6a24, barres: 0xe8e6c0, nBarres: 3, cCulotte: 0xd8d870, queue: { n: 3, spread: 0.08, tl: 0.6, up: -0.65, c2: 0x3a6a24, bout: 0xd8d870 } }],
  Huppelin: [{ c: 0xe0a070, c2: 0xf4dcc0, cTete: 0xe4a878, huppe: 0xe89a68, nHuppe: 7, huppeK: 1.4, tilt: 0.55, bec: "fin", becL: 1.4, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, cPrim: 0x1c1a18, barres: 0xf8f4ec, nBarres: 4, cBarre: 0xf8f4ec, bw: 0.44, bl: 0.7, queue: { n: 3, spread: 0.1, tl: 0.5, c2: 0x1c1a18, bout: 0xf8f4ec } }],
  Carduelin: [{ c: 0xcaa874, c2: 0xf0e6cc, cAiles: 0x2a2a30, cTete: 0xf4f0e6, cMasque: 0xe03a2e, cJoue: 0xe8402e, cCap: 0x22222a, cBec: 0xf4dcc0, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, barres: 0xf4cc2a, nBarres: 2, cBarre: 0xf4cc2a, cPrim: 0x22222a, bw: 0.4, bl: 0.6, queue: { n: 3, spread: 0.1, tl: 0.34, c2: 0x22222a, bout: 0xf6f6f2 } }, { cCouv: 0xf8d02a, cLueur: 0xffe27a }],
  Pintadin: [{ c: 0x6a7686, c2: 0x8a96a8, cAiles: 0x5e6a7a, cTete: 0x4a8cc0, cCap: 0xd05a3a, cJoue: 0x5aa0d4, cBavoir: 0xe0e4ec, bavoirK: 0.8, bw: 0.58, bh: 0.58, bl: 0.7, tilt: 0.25, hr: 0.25, grosYeux: false, duvet: undefined, blush: undefined, jambe: 0.3, cBec: 0xe8d080, cPattes: 0x6a6a72, huppe: 0xd8c898, nHuppe: 1, huppeK: 0.5, taches: { col: 0xf4f4f6, n: 46, r: 0.06 }, barres: undefined, queue: { n: 3, spread: 0.08, tl: 0.2, up: -0.4 }, wlK: 1.0, pointeL: 0.2, cPrim: 0x4a5464 }],
  Pingelin: [{ c: 0x2a2c34, c2: 0xfaf8f4, cAiles: 0x1c1e26, cTete: 0x24262e, cJoue: 0xfaf8f4, grosYeux: false, duvet: undefined, blush: undefined, bec: "large", cBec: 0x1c1c20, cBec2: 0xf4f4f4, bw: 0.5, bh: 0.58, bl: 0.6, tilt: 1.1, hr: 0.3, jambe: 0.16, cPattes: 0x2e2e34, cCulotte: 0xfaf8f4, queue: { n: 3, spread: 0.06, tl: 0.2, up: -0.3, c2: 0x1c1e26 }, cPrim: 0x16181e },
    { K: 1.08, bec: "conique", cBec: 0x1c1c20, cBec2: 0xf6f6f6, hr: 0.33, bh: 0.62, jambe: 0.2, cPattes: 0xe8a08a, cMasque: 0x1c1e26, taches: { col: 0xf8f8f8, n: 3, r: 0.045, forme: "trait" } }],
});
ajouterEspeces({
  // ----- 259 : carpe koï (Eau)
  Carpinou: ["poissonK", { c: 0xf8f2e8, c2: 0xfaf6ee, cN: 0xf8e6c8, cNb: 0xf4d8b0, R: 0.44, Lh: 0.62, hy: 1.35, wx: 0.9, oeil: 0.09, barbillons: true, queueL: 0.34, dorsale: 0.34,
    patchs: [{ t: 0.28, phi: 1.05, r: 0.17, col: 0xf08a30 }, { t: 0.55, phi: 0.9, r: 0.15, col: 0xf08a30 }, { t: 0.1, phi: 1.3, s: 1, r: 0.1, col: 0xf08a30 }] }],
  // ----- 271 : esturgeon (Métal)
  Esturinou: ["poissonK", { c: 0xa6b2be, c2: 0xeceef2, cN: 0x96a2b0, cNb: 0xb8c4d0, R: 0.5, Lh: 0.6, hy: 1.4, wx: 0.92, museau: 0.22, plaques: 0xd4dce4, plaquesK: 0.8, heterocerque: true, oeil: 0.095, dorsale: 0.3, queueL: 0.4 }],
  // ----- 260 : ornithorynque (Eau)
  Platypinou: ["ornitho", { c: 0x8e6a4c, c2: 0xdac6a8, cBec: 0x6a6870, cQueue: 0x5e4634, K: 1.05, tete: 1.35 }],
  // ----- 264 : moule (Pierre)
  Mouletin: ["moule", { c: 0x2c3a66, c2: 0xf2cdbc, cStrie: 0x1c2446, cDessus: 0x4a64a0, fils: true, K: 1 }],
  // ----- 266 : ver de terre (Terre)
  Lombrinou: ["ver", { c: 0xf2a4a4, c2: 0xe88c94, cBande: 0xf8c4b8, n: 11, terre: 0x8a6a48, K: 1 }],
}, {
  Carpinou: [{ c: 0xf8f0e4, cN: 0xf6e2c0, R: 0.48, Lh: 0.7, hy: 1.4, oeil: 0.085, queueL: 0.5, dorsale: 0.5, pecto: 1.3,
    patchs: [{ t: 0.2, phi: 1.2, r: 0.19, col: 0xee5a2a }, { t: 0.42, phi: 0.95, r: 0.18, col: 0x26262c, ex: 1.2 }, { t: 0.62, phi: 1.0, r: 0.17, col: 0xee5a2a }, { t: 0.3, phi: 0.3, s: -1, r: 0.11, col: 0xee5a2a }, { t: 0.5, phi: 0.3, s: 1, r: 0.11, col: 0x26262c }] },
   { c: 0xf6ecde, cN: 0xf4d8a8, cNb: 0xf8cc88, R: 0.52, Lh: 0.78, hy: 1.45, voiles: true, queueL: 0.75, dorsale: 0.62, pecto: 1.8, brillant: true,
    patchs: [{ t: 0.16, phi: 1.2, r: 0.22, col: 0xe83a24 }, { t: 0.38, phi: 0.9, r: 0.21, col: 0xf0b030 }, { t: 0.58, phi: 1.0, r: 0.2, col: 0xe83a24 }, { t: 0.74, phi: 1.1, r: 0.13, col: 0xf0b030 }, { t: 0.3, phi: 0.2, s: 1, r: 0.14, col: 0xf0b030 }, { t: 0.5, phi: 0.2, s: -1, r: 0.14, col: 0xe83a24 }] }],
  Esturinou: [{ c: 0x8a98a8, c2: 0xdde2e8, cN: 0x7a8898, cNb: 0x9eaab8, R: 0.5, Lh: 0.98, hy: 1.12, wx: 0.84, museau: 0.8, plaques: 0xe0e8f0, plaquesK: 1.4, casque: 1, dorsale: 0.5, queueL: 0.62, pecto: 1.45, oeil: 0.06 },
   { c: 0x56687e, c2: 0xeef3f8, cN: 0x485a70, cNb: 0xaebccc, R: 0.54, Lh: 1.3, hy: 0.98, wx: 0.9, museau: 1.25, plaques: 0xf6fbff, plaquesK: 2.1, casque: 1.7, sillon: 1.2, dorsale: 0.78, queueL: 0.95, pecto: 1.95, oeil: 0.055, brillant: true }],
  Platypinou: [["ornithoPlus", { c: 0x6a4630, c2: 0xe8cfa6, cBec: 0x3e3c46, cQueue: 0x3a281c, K: 1.4, tete: 1.0 }]],
  Mouletin: [{ c: 0x1e2c58, cDessus: 0x6a88c8, cInt: 0xe8def6, cStrie: 0x141c3c, perle: true, roche: 0x7c7a84, K: 1.15 }],
  Lombrinou: [{ c: 0xe88a96, c2: 0xd8707e, cBande: 0xf0a8a4, n: 14, K: 1.15, feuille: 0x68ae48 }],
});

// =============================================================================================
// RETOUCHES DU LOT A (Codeur 450) : formes nouvelles pour que chaque stade soit clairement différent du précédent
// =============================================================================================
// ---------- grandes ailes à PROFIL (Codeur 464) : de vraies ailes épaisses, pas des lames ----------
// Des coupes en forme de profil d'aile (bord d'attaque rond et épais, bord de fuite fin, léger bombé) posées le long d'une ligne qui se courbe vers l'arrière (coude) et retombe
// un peu ; la corde rétrécit jusqu'au bout. Dessus, dessous et bout d'aile sont trois couleurs. Peu de triangles, bien lisible sous tous les angles.
// o : lev (angle vers le haut), sw (balayage), span (portée), chord (corde à l'épaule), chordDir (sens du bord de fuite), cA (dessus), cBord (dessous, sinon cA2), cBout (bout d'aile),
//     epaisseur (0,17 = rapport épaisseur / corde), coude (courbure vers l'arrière), retombe, bout (où commence la couleur du bout, 0..1). Pièces : aileG / aileD.
const _PX = [0, 0.04, 0.14, 0.32, 0.55, 0.78, 1], _PY = _PX.map(x => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x));
const _MATD = new Map();
function _matD(c) { let m = _MATD.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }); _MATD.set(c, m); } return m; }
// une bande de la surface entre les coupes i0 et i1 ; P[i] = anneau de 12 points (0 = bord d'attaque, 1 à 5 dessus, 6 bord de fuite, 7 à 11 dessous)
function _bande(g, col, P, i0, i1, face, nom) {
  const pts = face === "dessous" ? [6, 7, 8, 9, 10, 11, 0] : face === "dessus" ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const m = pts.length, ferme = face === "tout", w = ferme ? m : m - 1, pos = [], idx = [];
  for (let i = i0; i <= i1; i++) for (const j of pts) pos.push(P[i][j][0], P[i][j][1], P[i][j][2]);
  for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < w; j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = (i + 1) * m + j, d = (i + 1) * m + (j + 1) % m;
    idx.push(a, c, b, b, c, d);
  }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals();
  const me = new THREE.Mesh(ge, _matD(col)); me.castShadow = true; me.receiveShadow = true;
  if (nom) me.userData.p = nom; g.add(me); return me;
}
function grandesAiles(g, o) {
  const piv = g.userData.piv; if (!piv) return;
  const lev = o.lev ?? 0.8, sw = o.sw ?? 0.3, R = o.span ?? 1.4, W = o.chord ?? 0.8, ep = o.epaisseur ?? 0.2, N = 10, iB = Math.round((o.bout ?? 0.72) * N);
  const bk = o.chordDir ?? [0, 0, -1], back = new THREE.Vector3(bk[0], bk[1], bk[2]).normalize();
  const cDes = o.cA, cDss = o.cBord ?? o.cA2 ?? o.cA, cBo = o.cBout ?? o.cA;
  for (const s of COTES) {
    const nom = "aile" + (s > 0 ? "G" : "D"), sh = piv[nom];
    const d0 = new THREE.Vector3(s * Math.cos(lev) * Math.cos(sw), Math.sin(lev), -Math.cos(lev) * Math.sin(sw)).normalize();
    const P = [], p = new THREE.Vector3(sh[0], sh[1], sh[2]);
    for (let i = 0; i <= N; i++) {
      const u = i / N, dl = new THREE.Vector3().copy(d0).addScaledVector(back, (o.coude ?? 0.5) * u * u).add(new THREE.Vector3(0, -(o.retombe ?? 0.22) * u * u, 0)).normalize();
      if (i > 0) p.addScaledVector(dl, R / N);
      const A = new THREE.Vector3().copy(back).addScaledVector(dl, -back.dot(dl)).normalize();
      const nrm = new THREE.Vector3().crossVectors(dl, A).normalize(); if (nrm.y < 0 || (Math.abs(nrm.y) < 0.2 && nrm.z < 0)) nrm.negate();
      const ch = Math.max(0.07 * W, W * (0.55 + 0.45 * (1 - u)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 4)))), th = ch * ep * (i === N ? 0.4 : 1) * (1 - 0.25 * u), cam = ch * 0.05, anneau = [];
      const sec = (x, y) => [p.x + A.x * (x - 0.1) * ch + nrm.x * y, p.y + A.y * (x - 0.1) * ch + nrm.y * y, p.z + A.z * (x - 0.1) * ch + nrm.z * y];
      for (let k = 0; k < 7; k++) anneau.push(sec(_PX[k], cam * 4 * _PX[k] * (1 - _PX[k]) + _PY[k] * th * 2.2));
      for (let k = 5; k >= 1; k--) anneau.push(sec(_PX[k], cam * 4 * _PX[k] * (1 - _PX[k]) - _PY[k] * th * 1.6));
      P.push(anneau);
    }
    _bande(g, cDes, P, 0, iB, "dessus", nom); _bande(g, cDss, P, 0, iB, "dessous", nom); _bande(g, cBo, P, iB, N, "tout", nom);
    boule(g, 0.4 * W * ep * 1.5 + 0.03, cDes, sh[0] + s * 0.02, sh[1] + 0.01, sh[2] - 0.12 * W, 0.9, 0.9, 1.5).userData.p = nom;      // l'épaule, qui cache le raccord
  }
}
// ---------- albatros : oiseauA sans ses ailes en plumes, avec de grandes ailes larges levées en V ----------
etendre("albatros", "oiseauA", (g, m, o) => grandesAiles(g, o.aile || {}));

// ---------- ornithorynque adulte : plus grand, taches claires près des yeux, éperon aux pattes arrière, grandes palmes avant, raie sombre sur le dos ----------
etendre("ornithoPlus", "ornitho", (g, m, o) => {
  const K = o.K ?? 1, y = 0.52 * K, yh = y + 0.1 * K, zh = 0.68 * K;
  for (const s of COTES) {
    tg(boule(g, 0.07 * K, o.cTache ?? 0xe6d4b8, s * 0.2 * K, yh + 0.1 * K, zh + 0.16 * K, 1, 0.8, 0.5), "tete");                      // la tache claire près de l'œil
    tg(pic(g, 0.025 * K, 0.14 * K, 0xf0e8d0, s * 0.37 * K, 0.18 * K, -0.4 * K, s * 0.3, -0.2, -1, 5), "patteAr" + (s > 0 ? "G" : "D"));    // l'éperon
    tg(boule(g, 0.17 * K, o.cPalmes ?? 0xd8b898, s * 0.36 * K, 0.03 * K, 0.52 * K, 1.5, 0.15, 1.4), "patteAv" + (s > 0 ? "G" : "D"));     // grande palme avant
  }
  for (let i = 0; i < 6; i++) boule(g, 0.07 * K, o.cRaie ?? 0x3a281c, 0, y + 0.37 * K - i * 0.012, (0.4 - i * 0.2) * K, 1.4, 0.4, 1.7);     // la raie du dos
  tg(boule(g, 0.1 * K, 0x2a2630, 0, yh - 0.02 * K, zh + 0.58 * K, 1.9, 0.3, 1.4), "tete");                                          // le dessus du bec, plus sombre
  for (let i = 0; i < 4; i++) boule(g, 0.12 * K, o.c2, 0, y - 0.28 * K, (0.4 - i * 0.28) * K, 1.4, 0.5, 1.2);                         // le ventre clair, bien visible
  for (let i = 0; i < 3; i++) tg(boule(g, 0.2 * K, o.cBandeQueue ?? 0xb89878, 0, y - 0.04 * K + (i * 0.05) * K, (-0.72 - i * 0.26) * K, 1.9, 0.12, 0.35), "queue");   // les bandes claires de la queue
  tg(boule(g, 0.2 * K, o.cBec ?? 0x3e3c46, 0, yh - 0.06 * K, zh + 0.5 * K, 2.2, 0.28, 1.4), "tete");                                    // un bec encore plus large et plat
});

// ---------- poney d'hiver (Codeur 461 : fourrure = niveau de poil, de 0,5 le poulain à 1,6 le poney des neiges ; neige = flocons posés sur le dos et la crinière) ----------
etendre("poneyHiver", "cheval", (g, m, o) => {
  if (!o.fourrure) return;
  const F = o.fourrure === true ? 1 : o.fourrure, c2 = o.c2, yC = m.yCorps, H = m.H, L = m.L, W = m.W, nk = m.cou, cC = o.cCrin;
  const bx = L * 0.5, by = yC + H * 0.1, tx = bx + nk * 0.5, ty = by + nk * 0.95;
  for (let i = 0; i < 4 + Math.round(4 * F); i++) {                                                                                      // les houppes sous le ventre et au poitrail
    const z = L * (0.52 - (i % 8) * 0.13), x = ((i % 3) - 1) * W * 0.22;
    meche(g, 0.07 + 0.03 * F, 0.14 + 0.12 * F, c2, x, yC - H * 0.34, z, 0, -1, 0.2);
  }
  for (const s of COTES) for (const zs of [1, -1]) for (let k = 0; k < 3; k++) {                                                         // les fanons, autour des pattes
    const a = k * 2.1 + 0.4;
    meche(g, 0.05 + 0.015 * F, 0.12 + 0.12 * F, c2, s * W * 0.32 + Math.sin(a) * 0.08, m.jambe * 0.45 + 0.06, zs * L * 0.4 + Math.cos(a) * 0.08, Math.sin(a) * 0.4, -1, Math.cos(a) * 0.4);
  }
  for (let i = 0; i < 6; i++) meche(g, 0.07, 0.1 + 0.1 * F, o.cCrin, ((i % 2) - 0.5) * W * 0.4, yC + H * 0.4, L * (0.35 - i * 0.14), 0, 1, -0.5);   // le poil du dos, dressé
  for (const s of COTES) for (let i = 0; i < 4 + Math.round(3 * F); i++) { const u = i / (3 + Math.round(3 * F));                         // la grande crinière qui retombe des deux côtés du cou
    tg(meche(g, 0.075, 0.14 + 0.2 * F * (1 - 0.4 * u), cC, s * 0.05, by + (ty - by) * (1 - u) + 0.14, bx - 0.1 + (tx - bx + 0.05) * (1 - u), s * 0.4, -0.5, -0.9), "tete"); }
  for (let i = 0; i < 3 + Math.round(3 * F); i++) meche(g, 0.07, 0.25 + 0.35 * F, cC, ((i % 3) - 1) * 0.05, m.yq - 0.05, m.zq - 0.1 - (i % 3) * 0.04, ((i % 3) - 1) * 0.3, -1, -0.3).userData.p = "queue";   // la queue fournie
  tg(boule(g, 0.12 * m.hs, o.cCrin, 0, m.yTete + 0.05, m.zTete + 0.14, 1.5, 0.85, 1.0), "tete");                                       // le toupet sur le front
  tg(meche(g, 0.1, 0.22 + 0.1 * F, o.cCrin, 0, m.yTete + 0.1, m.zTete + 0.12, 0, -0.6, 1), "tete");                                   // la frange qui tombe devant les yeux
  for (const s of COTES) tg(bl(g, 0.08 + 0.03 * F, c2, s * 0.13, m.yTete - 0.1, m.zTete + 0.02, 0.8, 1.1, 0.9), "tete");               // les joues poilues
  if (o.neige) {
    for (let i = 0; i < 4; i++) bl(g, 0.3, 0xf6faff, ((i % 2) - 0.5) * W * 0.25, yC + H * 0.4, L * (0.3 - i * 0.2), W * 1.1, 0.35, 0.8);   // la neige posée sur le dos
    for (let i = 0; i < 6; i++) tg(bl(g, 0.045, 0xffffff, ((i % 3) - 1) * 0.07, by + (ty - by) * (1 - i / 6) + 0.2, bx - 0.04 + (tx - bx) * (1 - i / 6)), "tete");   // des flocons sur la crinière
    for (let i = 0; i < 4; i++) tg(bl(g, 0.04, 0xffffff, (i % 2 ? 1 : -1) * 0.12, m.yTete + 0.28, m.zTete + 0.04 + (i >> 1) * 0.05), "tete");
  }
});

// ---------- dingo (Codeur 461) : chien roux aux grandes oreilles dressées, chaussettes blanches, poitrail clair, selle sombre, collerette du chef de meute ----------
etendre("dingo", "quadrupede", (g, m, o, grand, stade) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, W = m.W, L = m.L, H = m.H, yC = m.yCorps, k = stade >= 3 ? 1 : stade === 2 ? 0.65 : 0.25, jl = o.jl || 0.13, ek = 1 + 0.35 * k;
  for (const px of COTES) for (const pz of COTES) bl(g, jl * 1.25, o.cChaussettes ?? 0xfaf2de, px * W * 0.28, 0.07, pz * L * 0.42 + 0.03, 1, 0.65, 1.35);   // les chaussettes blanches
  for (const s of COTES) {
    tg(pointe(g, 0.1 * hs * ek, 0.3 * hs * ek, o.cOreilles ?? o.c, s * 0.17 * hs, yT + 0.31 * hs, zT - 0.02, 0, -s * 0.2), "tete");              // les grandes oreilles dressées
    tg(pointe(g, 0.055 * hs * ek, 0.22 * hs * ek, 0xf6e2cc, s * 0.17 * hs, yT + 0.3 * hs, zT + 0.03, 0, -s * 0.2), "tete");
    tg(bl(g, 0.05 * hs, 0x4a2c14, s * 0.13 * hs, yT + 0.145 * hs, zT + 0.2 * hs, 1.5, 0.55, 0.7), "tete");                                         // le sourcil sombre
    tg(bl(g, 0.1 * hs, o.cMuseau ?? o.c2, s * 0.15 * hs, yT - 0.11 * hs, zT + 0.2 * hs, 0.7, 0.9, 1.1), "tete");                                   // les joues claires
  }
  bl(g, 0.21, o.c2, 0, yC - H * 0.02, L * 0.56, 0.9, 1.15, 0.8);                                                                                  // le poitrail clair
  if (stade >= 2) for (let i = 0; i < (stade >= 3 ? 4 : 2); i++) bl(g, 0.15, o.cSelle ?? o.c, 0, yC + H * 0.4, L * (0.34 - i * 0.2), 0.6, 0.45, 1.3);                   // la selle plus sombre
  if (stade >= 3) bl(g, 0.17 * (o.queueK ?? 1), o.cQueue ?? o.c, 0, m.yq + 0.12, m.zq - 0.5 * (o.queueK ?? 1), 0.9, 0.9, 1.8);                    // la queue plus fournie
  if (stade >= 3) {
    tg(bl(g, 0.3 * hs, o.cRuff ?? o.c2, 0, yT - 0.13 * hs, zT - 0.18 * hs, 1.25, 1.0, 0.85), "tete");                                             // la collerette du chef de meute
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; tg(pic(g, 0.08 * hs, 0.2 * hs, o.cRuff ?? o.c2, Math.sin(a) * 0.28 * hs, yT - 0.1 * hs + Math.cos(a) * 0.26 * hs, zT - 0.2 * hs, Math.sin(a) * 0.5, Math.cos(a) * 0.5 - 0.1, -0.8, 5), "tete"); }
    for (const s of COTES) bl(g, 0.26, o.c, s * W * 0.36, yC - H * 0.02, -L * 0.34, 0.6, 1.0, 1.1);                                                // les cuisses musclées
  }
});

// ---------- sauterelle adulte : longues ailes en feuilles sur le dos, énormes cuisses de saut, longues antennes, grosse tête ----------
function sauterelle(o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cA = o.cAiles ?? c2, piv = {};
  for (let i = 0; i < 6; i++) boule(g, 0.26 - i * 0.018, i % 2 ? (o.cBandes ?? c2) : c, 0, 0.66 + i * 0.008, -0.1 - i * 0.2, 0.95, 0.9, 1.25);        // l'abdomen annelé
  boule(g, 0.3, c, 0, 0.7, 0.28, 0.95, 0.95, 1.2);                                                                                     // le thorax
  boule(g, 0.24, c2, 0, 0.62, 0.3, 0.9, 0.6, 1.1);
  tg(boule(g, 0.27, c, 0, 0.78, 0.7, 0.9, 1.05, 1.0), "tete");                                                                          // la tête, haute et large
  for (const s of COTES) {
    oeil(g, s, 0.15, 0.88, 0.84, 0.075, "tete");
    tg(boule(g, 0.05, 0xf4a098, s * 0.17, 0.72, 0.9, 1, 0.7, 0.5), "tete");
    courbe(g, [[s * 0.05, 0.98, 0.78], [s * 0.2, 1.4, 0.98], [s * 0.5, 1.85, 0.7], [s * 0.85, 2.0, 0.05]], 0.022, 0.008, 0x3a2e24, 4);   // les très longues antennes
    for (const m of g.children.slice(-3)) m.userData.p = "tete";
    const ail = boule(g, 1, cA, s * 0.18, 0.96, -0.62, 0.17, 0.05, 1.1); ail.rotation.z = -s * 0.35; ail.userData.p = "aile" + (s > 0 ? "G" : "D");      // les ailes-feuilles
    const nerv = boule(g, 1, o.cBandes ?? c2, s * 0.18, 0.99, -0.62, 0.03, 0.04, 1.0); nerv.rotation.z = -s * 0.35; nerv.userData.p = ail.userData.p;
    const hip = [s * 0.26, 0.62, -0.05], kn = [s * 0.42, 1.0, -0.95], ft = [s * 0.5, 0.06, -0.55];                                          // la patte arrière : énorme cuisse, puis jambe fine
    tg(lien(g, hip, kn, 0.17, 0.1, cP, 8), "patteAr" + (s > 0 ? "G" : "D")); tg(boule(g, 0.1, cP, kn[0], kn[1], kn[2]), "patteAr" + (s > 0 ? "G" : "D"));
    tg(lien(g, kn, ft, 0.05, 0.03, o.cBandes ?? c2, 6), "patteAr" + (s > 0 ? "G" : "D")); tg(boule(g, 0.06, cP, ft[0], ft[1], ft[2] + 0.04, 1, 0.5, 1.8), "patteAr" + (s > 0 ? "G" : "D"));
    for (const [nm, z, l] of [["Av", 0.62, 0.34], ["Mi", 0.32, 0.4]]) {
      const h = [s * 0.14, 0.58, z], k2 = [s * (0.14 + l * 0.7), 0.78, z + 0.06], f2 = [s * (0.14 + l * 1.05), 0.05, z + 0.1];
      tg(lien(g, h, k2, 0.04, 0.03, cP, 5), "patte" + nm + (s > 0 ? "G" : "D")); tg(lien(g, k2, f2, 0.03, 0.02, cP, 5), "patte" + nm + (s > 0 ? "G" : "D"));
      piv["patte" + nm + (s > 0 ? "G" : "D")] = h;
    }
    piv["patteAr" + (s > 0 ? "G" : "D")] = hip; piv["aile" + (s > 0 ? "G" : "D")] = [s * 0.12, 0.9, 0.1];
  }
  piv.tete = [0, 0.7, 0.55];
  g.userData.piv = piv;
  marquerTete(g, 0.8, 0.7, 0.27, 0.7, 0.5, -0.5);
  return g;
}
FORMES.sauterelle = sauterelle;
ANIM.sauterelle = (o, grand, g) => ({ mode: "insecte", p: g.userData.piv || {}, vol: { amp: 0.4, pend: false, vite: 20 }, c: () => null });


// ---------- mouflon : quadrupède fin à museau long, cornes en spirale (sans pompons de laine), selle claire sur le dos, croupe blanche ----------
// options en plus : cornes (0 = aucune, 0.4 = bosses, 1 = spirale complète), cCornes, selle
etendre("mouflon", "quadrupede", (g, m, o) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, k = o.cornes ?? 0, cC = o.cCornes ?? 0xcdb88a;
  if (k > 0) for (const s of COTES) {
    const n = 12, R = 0.42 * hs * k, cy = yT + 0.16 * hs + R * 0.55, cz = zT - 0.1 - R * 0.25, tmax = Math.PI * (0.55 + 1.2 * Math.min(1, k)), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, th = -0.55 + u * tmax, r = R * (1 - 0.3 * u); pts.push([s * (0.14 + 0.16 * u) * hs, cy - r * Math.cos(th) * 0.75 + R * 0.3 - R * 0.3, cz - r * Math.sin(th) + 0.0]); }
    for (let i = 0; i < n; i++) tg(lien(g, pts[i], pts[i + 1], 0.07 * hs * (1 - 0.7 * i / n), 0.07 * hs * (1 - 0.7 * (i + 1) / n), cC, 7), "tete");
    tg(boule(g, 0.075 * hs, cC, pts[0][0], pts[0][1], pts[0][2]), "tete");
    if (o.anneaux) for (let i = 2; i < n; i += 2) tg(boule(g, 0.06 * hs * (1 - 0.6 * i / n), o.cAnneaux ?? 0xa89468, pts[i][0], pts[i][1], pts[i][2], 1.1, 1.1, 0.6), "tete");
  }
  if (o.ruff) {                                                                                                               // (Codeur 461) la crinière sombre du cou et du poitrail, le front bouclé, les chaussettes claires
    const R = o.ruff, cM = o.cMane ?? 0x3a2616;
    tg(bl(g, 0.3 * hs * (0.6 + 0.4 * R), cM, 0, yT - 0.16 * hs, zT - 0.2 * hs, 1.1, 1.1, 0.9), "tete");
    for (let i = 0; i < 4 + Math.round(5 * R); i++) tg(pic(g, 0.07, 0.14 + 0.16 * R, cM, ((i % 3) - 1) * 0.1 * hs, yT - 0.28 * hs - (i >> 1) * 0.03, zT - 0.02 + (i % 3) * 0.04, 0, -1, 0.5, 5), "tete");
  }
  tg(bl(g, 0.1 * hs, o.cOreilles ?? o.c, 0, yT + 0.16 * hs, zT + 0.12 * hs, 1.4, 0.8, 0.9), "tete");                                  // la houppe du front
  for (const px of COTES) for (const pz of COTES) bl(g, (o.jl || 0.085) * 1.2, o.cSocks ?? 0xf0e6d0, px * m.W * 0.28, m.jambe * 0.2, pz * m.L * 0.42, 1, 1.5, 1);    // les chaussettes claires
  if (o.selle) tg(boule(g, 0.5, o.selle, 0, m.yCorps + m.H * 0.3, -m.L * 0.05, m.W * 0.88, m.H * 0.55, m.L * 0.5), "corps");
  tg(boule(g, 0.16, 0xf6f0e2, 0, m.yq - 0.02, m.zq + 0.12, 1.2, 1.1, 0.8), "corps");
  tg(boule(g, 0.06 * hs, 0x1c1814, 0, yT - 0.05 * hs, zT + 0.26 * hs + 0.08 * (o.museau ?? 1) + 0.05 + 0.15 * hs, 1.2, 0.9, 1), "tete");
});

//@@SUITE@@
})();
