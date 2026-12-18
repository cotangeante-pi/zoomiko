// Les modèles 3D des 14 MAJESTUEUX INVENTÉS (familles n° 201 à 214 de CREATURES-200.md § 0) et du COLOSSAL (Rivetin -> Engrenot -> Titanor -> Colossium).
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Chaque famille a SA forme, créée ICI (FORMES.xxx / ANIM.xxx) ; le numéro du stade (1 à 4) est lu directement dans la forme, qui ajoute
// des pièces à chaque stade (crinière, cornes, voiles, plaques, couronne…). Tout est dans une fonction : rien n'est ajouté aux noms globaux.
//   felin (Solgriffe), herbi6 (Magmacorne, six pattes), voilier (Voilazur), loutrehippo (Cascadelle), tortuecerf (Mousseron-Roi),
//   taurequartz (Granitaure), fouisseur (Dunarque), taupe4 (Taupegéant), oiseau4 (Ventaile, quatre ailes), nuageux (Nimbulon),
//   galop (Fulgalop), griffon (Chromérion), renard3 (Givralune, trois queues), morsemammouth (Banquisor), robot (le Colossal).
// Les lueurs (braises, fissures, yeux du robot, taches de Voilazur) ont un matériau « émissif » léger (matLueur).
"use strict";

(function () {
// ---------- les aides de ce fichier ----------
const cote = s => (s > 0 ? "G" : "D");
function G(g, nom) { const s = new THREE.Group(); s.userData.p = nom; g.add(s); return s; }
// matériaux qui brillent un peu d'eux-mêmes (partagés, un par couleur)
const _LUM = new Map();
function matLueur(c, k) {
  const key = c + "|" + k; let m = _LUM.get(key);
  if (!m) { m = new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: k, shininess: 60 }); _LUM.set(key, m); }
  return m;
}
function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.55) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
function picL(g, r, h, c, bx, by, bz, dx, dy, dz, faces = 5, k = 0.5) { const m = pic(g, r, h, c, bx, by, bz, dx, dy, dz, faces); m.material = matLueur(c, k); return m; }
function lienL(g, p, q, r1, r2, c, faces = 6, k = 0.55) { const m = lien(g, p, q, r1, r2, c, faces); m.material = matLueur(c, k); return m; }
let _GAX = null; const GA = () => _GAX || (_GAX = (() => { const q = new THREE.CylinderGeometry(1, 1, 1, 4); q.userData.partage = true; return q; })());
function brill(m) { m.material = _mat(m.material.color.getHex(), true); return m; }
// matériau translucide (voiles, membranes)
const _TR = new Map();
function matVoile(c, a, k) {
  const key = c + "|" + a + "|" + k; let m = _TR.get(key);
  if (!m) { m = new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: k, transparent: true, opacity: a, shininess: 40, depthWrite: false }); _TR.set(key, m); }
  return m;
}
function voile(g, r, c, x, y, z, sx, sy, sz, a = 0.82, k = 0.2) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matVoile(c, a, k); m.castShadow = false; return m; }
// une pièce plate posée sur une surface : normale (nx, ny, nz)
function plaque(g, r, c, x, y, z, nx, ny, nz, sx = 1, sy = 1, sz = 0.3, brillant) {
  const m = boule(g, r, c, x, y, z, sx, sy, sz, brillant); _V.set(nx, ny, nz).normalize(); m.quaternion.setFromUnitVectors(_Z, _V); return m;
}
// un œil rond et doux : blanc, iris de couleur, pupille, reflet
// Codeur 369 : cLid (facultatif) = couleur de la tête : ajoute une paupière du haut et un sourcil à la couleur de la tête (regard expressif) ; un 2e petit reflet en bas à gauche
function oeil(g, x, y, z, r, iris, sansBlanc, cLid) {
  const s = Math.sign(x) || 1;
  if (cLid != null) {
    boule(g, r * 1.24, cLid, x, y + r * 1.1, z + r * 0.12, 1.05, 0.15, 0.66).rotation.z = s * 0.0;     // Codeur 373 : paupière un peu plus haute (iris entier visible), sourcil haut et presque droit (air ouvert et content, ni triste ni fâché)
    boule(g, r * 0.5, new THREE.Color(cLid).multiplyScalar(0.62).getHex(), x, y + r * 1.66, z + r * 0.0, 1.6, 0.3, 0.8).rotation.z = s * 0.04;
  }
  boule(g, r * 0.13, 0xffffff, x - s * r * 0.3, y - r * 0.3, z + r * 0.86);
  if (!sansBlanc) boule(g, r * 1.2, 0xfaf6ee, x, y, z, 1, 1.05, 0.7);
  boule(g, r * 0.95, iris ?? 0x3a2a1c, x + s * r * 0.05, y, z + r * 0.28, 1, 1.05, 0.8, true).userData.oeil = r;
  boule(g, r * 0.5, 0x14110e, x + s * r * 0.06, y - r * 0.02, z + r * 0.55, 1, 1.05, 0.6, true);
  boule(g, r * 0.3, 0xffffff, x + s * r * 0.28, y + r * 0.35, z + r * 0.86);
}
// un anneau (bracelet, collier) autour d'un axe vertical
function anneau(g, r, ep, c, x, y, z, rx = 0, rz = 0, brillant) {
  const m = _m(new THREE.TorusGeometry(r, ep, 6, 14), c, brillant); m.position.set(x, y, z); m.rotation.set(Math.PI / 2 + rx, 0, rz); g.add(m); return m;
}
// pivots pour l'animation : les formes rangent leurs pivots dans g.userData.m.piv ; mode = "quad", "bipede", "insecte", "oiseau", "poisson"
function animer(mode, vol) { return (o, grand, g) => ({ mode, p: Object.assign({}, g.userData.m.piv), vol: vol || null, c: () => null }); }
// les quatre pattes d'un quadrupède : pivots (x = ±ax, hauteur ay, z devant / derrière)
function pivQuad(piv, ax, ay, zAv, zAr) { for (const s of [-1, 1]) { piv["patteAv" + cote(s)] = [s * ax, ay, zAv]; piv["patteAr" + cote(s)] = [s * ax, ay, zAr]; } return piv; }

// une courbe lisse (Catmull-Rom) qui passe par les points pts : renvoie n+1 points
function lisser(pts, n) {
  const res = [], m = pts.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = k / n * m, j = Math.min(m - 1, Math.floor(u)), t = u - j;
    const p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(m, j + 2)];
    res.push([0, 1, 2].map(a => 0.5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t * t * t)));
  }
  return res;
}
// des boules le long d'une courbe lisse : un corps souple sans cassure (rayon r0 au début, r1 à la fin)
function suivre(g, pts, r0, r1, col, n = 16, sy = 1, sx = 1) {
  const l = lisser(pts, n);
  l.forEach((p, k) => { const r = r0 + (r1 - r0) * k / n; boule(g, r, col, p[0], p[1], p[2], sx, sy, 1); });
  return l;
}
// une voile triangulaire (aileron en voile) : forme fixe, étirée par ch (longueur), h (hauteur), ep (épaisseur) ; tournée pour s'étendre vers l'arrière (-z)
let _GV = null;
function voileTri(g, c, x, y, z, ch, h, ep, a = 0.84, k = 0.2) {
  if (!_GV) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.1, 0.65, 0.92, 1.0); sh.quadraticCurveTo(0.6, 0.5, 0.85, 0); sh.lineTo(0, 0);
    _GV = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 8 }); _GV.translate(0, 0, -0.5); _GV.userData.partage = true;
  }
  const m = _m(_GV, c); m.material = matVoile(c, a, k); m.castShadow = false;
  m.position.set(x, y, z); m.scale.set(ch, h, ep); m.rotation.y = Math.PI / 2; g.add(m); return m;
}

// une jambe articulée et effilée : cuisse épaisse en haut, genou, jambe fine, cheville (h, k, a = [x, y, z])
function jambe(P, h, k, a, r, col, col2) {
  const c2 = col2 ?? col;
  boule(P, r * 1.25, col, h[0], h[1] - r * 0.3, h[2], 1, 1.15, 1.2);
  lien(P, h, k, r * 1.2, r * 0.9, col, 7);
  boule(P, r * 0.9, col, k[0], k[1], k[2]);
  lien(P, k, a, r * 0.85, r * 0.65, c2, 7);
  boule(P, r * 0.65, c2, a[0], a[1], a[2]);
}
// =====================================================================================================
// SOLGRIFFE (Braisonnet -> Solfauve -> Doralion -> Solgriffe) : félin orange et or, crinière de braises, rayures en flammes
// =====================================================================================================
FORMES.felin = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const cc = [0xf29a3a, 0xee8a2c, 0xe98a28, 0xe8862a][i], cv = 0xf8e8c6, FL = 0xd8321e, OR = 0xf2862a, OROR = 0xf2c04a;
  const L = [0.85, 1.05, 1.32, 1.55][i], H = [0.62, 0.7, 0.8, 0.9][i], W = [0.55, 0.6, 0.68, 0.76][i], J = [0.2, 0.32, 0.46, 0.58][i], hs = [1.35, 1.2, 1.08, 1.02][i];
  const yC = J + H * 0.5, r = 0.1 + 0.012 * s;
  boule(g, 0.5, cc, 0, yC, 0, W, H, L);
  boule(g, 0.5, cv, 0, yC - H * 0.16, 0.05, W * 0.82, H * 0.62, L * 0.86);
  boule(g, 0.5, cc, 0, yC + H * 0.06, L * 0.27, W * 1.04, H * 1.06, L * 0.5);                 // le poitrail
  const piv = pivQuad({}, W * 0.32, yC - 0.08, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) {
    const x = sx * W * 0.32;
    const A = G(g, "patteAv" + cote(sx));
    jambe(A, [x, yC - 0.08, L * 0.3], [x * 1.02, J * 0.55 + 0.05, L * 0.31], [x, 0.1, L * 0.33], r * 1.1, cc, cc);
    boule(A, r * 1.08, cv, x, 0.065, L * 0.37, 1, 0.62, 1.5);
    if (s >= 3) for (const d of [-1, 0, 1]) pic(A, 0.017, 0.07, C.creme, x + d * 0.045, 0.05, L * 0.37 + r * 1.4, 0, -0.1, 1, 4);
    if (s === 4) brill(anneau(A, r * 1.18, 0.028, OROR, x, 0.34, L * 0.31));
    const B = G(g, "patteAr" + cote(sx));
    boule(B, r * 1.9, cc, x * 1.08, yC - 0.02, -L * 0.3, 0.85, 1.15, 1.25);
    jambe(B, [x, yC - 0.1, -L * 0.3], [x * 1.04, J * 0.55 + 0.05, -L * 0.3 + 0.1], [x, 0.1, -L * 0.3 - 0.02], r * 1.05, cc, cc);
    boule(B, r * 1.08, cv, x, 0.065, -L * 0.22, 1, 0.62, 1.5);
    if (s === 4) brill(anneau(B, r * 1.15, 0.028, OROR, x, 0.3, -L * 0.29));
  }
  // la tête
  const T = G(g, "tete"), yh = yC + H * 0.3 + 0.04 * i, zh = L * 0.5 + 0.1 * hs, rh = 0.3 * hs;
  lien(T, [0, yC + H * 0.05, L * 0.3], [0, yh - 0.03, zh - 0.12], 0.27 * W + 0.1, rh * 0.8, cc, 8);
  boule(T, rh, cc, 0, yh, zh, 1.08, 0.95, 1.0);
  boule(T, rh * 0.55, cv, 0, yh - rh * 0.3, zh + rh * 0.78, 1.05, 0.78, 0.9);                       // le museau
  boule(T, 0.05 * hs + 0.01, 0x3a2626, 0, yh - rh * 0.08, zh + rh * 1.22, 1.3, 0.85, 1);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.46, yh + rh * 0.18, zh + rh * 0.8, rh * 0.2, 0xd6962a, false, cc);
    boule(T, rh * 0.38, cv, sx * rh * 0.62, yh - rh * 0.34, zh + rh * 0.56, 0.8, 0.8, 0.9);        // joues claires
    boule(T, rh * 0.36, cc, sx * rh * 0.78, yh + rh * 0.78, zh - rh * 0.2, 1, 1, 0.45);          // oreilles rondes
    boule(T, rh * 0.22, 0xf2b49a, sx * rh * 0.78, yh + rh * 0.76, zh - rh * 0.1, 1, 1, 0.3);
    if (s === 1) { pic(T, 0.04, 0.2, cc, sx * 0.05, yh + rh * 0.9, zh + 0.02, sx * 0.3, 1, 0.2, 5); }
  }
  if (s === 1) for (let k = 0; k < 3; k++) picL(T, 0.045, 0.2 - Math.abs(k - 1) * 0.04, [FL, OR, FL][k], (k - 1) * 0.08, yh + rh * 0.85, zh - 0.02 - Math.abs(k - 1) * 0.02, (k - 1) * 0.35, 1, -0.2, 5, 0.6);   // petite touffe de braise
  // la crinière de braises : une collerette de poil sombre, bordée de flammes qui grandissent à chaque stade
  if (s >= 2) {
    const Rr = rh * [0, 1.25, 1.55, 1.85][i], zr = zh - rh * 0.55;
    boule(T, 1, 0xd8561e, 0, yh - 0.02, zr, Rr, Rr * 0.96, Rr * 0.5);
    boule(T, 1, 0xe9742a, 0, yh + 0.0, zr + 0.06, Rr * 0.86, Rr * 0.82, Rr * 0.48);
    const n = [0, 14, 18, 24][i];
    for (let k = 0; k < n; k++) {
      const a = (k + 0.3) / n * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
      if (cy < -0.8) continue;
      const hl = (0.22 + 0.08 * s) * (1 + 0.25 * Math.sin(k * 2.3)) * (cy < -0.3 ? 0.75 : 1);
      picL(T, 0.06 + 0.012 * s, hl, k % 3 === 0 ? OROR : (k % 3 === 1 ? OR : FL), cx * Rr * 0.88, yh + cy * Rr * 0.86, zr + 0.02, cx * 0.9, cy * 0.9, -0.6, 5, 0.42);
    }
    if (s >= 3) for (let k = 0; k < n * 0.7; k++) {
      const a = (k + 0.7) / (n * 0.7) * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
      if (cy < -0.5) continue;
      picL(T, 0.05 + 0.01 * s, 0.2 + 0.06 * s, k % 2 ? OROR : OR, cx * Rr * 0.62, yh + cy * Rr * 0.6, zr + Rr * 0.25, cx * 0.4, cy * 0.4, -1, 5, 0.5);
    }
  }
  if (s >= 3) {                                         // la crinière descend le long du dos
    const n = s === 3 ? 5 : 8;
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1), z = L * 0.3 - t * L * 0.62, y = yC + H * 0.5 * Math.sqrt(Math.max(0.2, 1 - Math.pow(z / (L * 0.5), 2))) - 0.03;
      picL(g, 0.07, 0.3 - t * 0.12, k % 2 ? OR : FL, 0, y, z, 0, 1, -0.55, 5, 0.4);
    }
  }
  // les rayures en flammes sur les flancs
  const nf = [0, 3, 4, 6][i];
  for (let k = 0; k < nf; k++) for (const sx of [-1, 1]) {
    const t = -0.55 + (nf > 1 ? k * 1.0 / (nf - 1) : 0), q = Math.sqrt(1 - t * t * 0.9);
    picL(g, 0.05 + 0.01 * s, 0.26 + 0.04 * s, k % 2 ? FL : OR, sx * W * 0.5 * q, yC - H * 0.22, t * L * 0.5, sx * 0.25, 1, -0.55, 5, 0.38);
  }
  // la queue : longue, un panache de flammes au bout
  const Q = G(g, "queue"), zq = -L * 0.48, yq = yC + H * 0.12;
  const pq = [[0, yq, zq], [0, yq + 0.02, zq - 0.28], [0, yq + 0.14, zq - 0.55 - 0.1 * i], [0, yq + 0.36, zq - 0.7 - 0.12 * i]];
  courbe(Q, pq, 0.08 + 0.01 * s, 0.05, cc, 7);
  const pe = pq[3];
  lueur(Q, 0.09 + 0.02 * s, OR, pe[0], pe[1] + 0.04, pe[2] - 0.02, 1, 1.2, 1, 0.5);
  for (let k = 0; k < 3 + s; k++) picL(Q, 0.05 + 0.01 * s, 0.22 + 0.06 * s, k % 2 ? OROR : FL, pe[0] + (k - 1.5) * 0.04, pe[1] + 0.04, pe[2], (k - 1.5) * 0.25, 1, -0.3 - k * 0.05, 5, 0.5);
  marquerTete(g, yh, zh, rh, yC + H * 0.15, L * 0.35, -0.6);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.2, L * 0.3], queue: [0, yq, zq] }) };
  return g;
};
ANIM.felin = animer("quad");

// =====================================================================================================
// MAGMACORNE (Lavelet -> Magmabuffle -> Magmacorne) : herbivore à six pattes, dos de roche fendillé de lueurs orange
// =====================================================================================================
FORMES.herbi6 = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const cr = 0x4d4442, cb = 0x6f564a, cv = 0x8a6a56, OR = 0xff8a28, JA = 0xffc23c;
  const L = [0.95, 1.3, 1.65][i], H = [0.62, 0.8, 1.0][i], W = [0.66, 0.84, 1.02][i], J = [0.2, 0.3, 0.42][i], hs = [1.35, 1.12, 1.0][i];
  const yC = J + H * 0.48, r = 0.09 + 0.025 * s;
  boule(g, 0.5, cb, 0, yC, 0, W, H, L);
  boule(g, 0.5, cv, 0, yC - H * 0.16, 0.04, W * 0.84, H * 0.6, L * 0.9);
  const piv = {};
  const zs = [L * 0.34, 0, -L * 0.34], noms = ["patteAv", "patteMi", "patteAr"];
  for (const sx of [-1, 1]) zs.forEach((z, k) => {
    const P = G(g, noms[k] + cote(sx)), x = sx * W * 0.34;
    jambe(P, [x, yC - H * 0.1, z], [x * 1.1, J * 0.5 + 0.06, z], [x * 1.02, 0.1, z], r * 1.15, cb, cb);
    boule(P, r * 1.35, cr, x * 1.02, 0.07, z + 0.02, 1, 0.6, 1.2);                       // le sabot de roche
    if (s >= 2) anneau(P, r * 1.12, 0.03, OR, x * 1.02, 0.22 + 0.04 * s, z).material = matLueur(OR, 0.6);
    if (s >= 3) boule(P, r * 1.45, cr, x * 1.02, yC - H * 0.28, z, 1, 0.8, 1.1);
    piv[noms[k] + cote(sx)] = [x, yC - H * 0.1, z];
  });
  // le dos de roche : des plaques sombres séparées par des fissures qui brillent
  const nP = [4, 6, 8][i];
  for (let k = 0; k < nP; k++) {
    const t = -0.78 + k * 1.56 / (nP - 1), q = Math.sqrt(1 - t * t), y = yC + H * 0.5 * q * 0.92;
    boule(g, 0.5, cr, 0, y, t * L * 0.5, W * 0.5 * q + 0.1, 0.22 + 0.05 * s, L * 0.17);
    for (const sx of [-1, 1]) boule(g, 0.5, cr, sx * W * 0.3 * q, yC + H * 0.36 * q, t * L * 0.5, 0.2 + 0.03 * s, 0.22 + 0.04 * s, L * 0.15);
    if (k < nP - 1) {
      const tz = (t + 0.78 / (nP - 1) * 1.0) * L * 0.5;
      lueur(g, 0.5, OR, 0, y - 0.01 + 0.02, tz, W * 0.5 * q + 0.05, 0.1, 0.035, 0.6);
      for (const sx of [-1, 1]) lueur(g, 0.5, OR, sx * W * 0.27 * q, yC + H * 0.36 * q - 0.01, tz, 0.045, 0.14 + 0.02 * s, 0.03, 0.6);
    }
  }
  if (s >= 2) for (const sx of [-1, 1]) for (let k = 0; k < 3 + i; k++) {        // des fissures qui coulent sur les flancs
    const z = (k - (1 + i) * 0.5) * L * 0.2, x = sx * W * 0.5 * (1 - Math.abs(z / L) * 0.4);
    lienL(g, [x, yC + H * 0.3, z], [x * 1.0, yC - H * 0.12, z + 0.08 + 0.03 * k], 0.03, 0.016, k % 2 ? JA : OR, 5, 0.6);
  }
  if (s >= 3) for (let k = 0; k < 3; k++) {                                   // trois petits cratères tièdes sur le dos
    const z = L * (0.18 - k * 0.2), y = yC + H * 0.5 * 0.92 + 0.12;
    pointe(g, 0.1, 0.2, cr, 0, y, z, 0, 0, 0, 7);
    lueur(g, 0.07, JA, 0, y + 0.1, z, 1, 0.5, 1, 0.7);
  }
  // la tête basse, large, un peu comme celle d'un bœuf paisible
  const T = G(g, "tete"), yh = yC + H * 0.05 + 0.05 * i, zh = L * 0.5 + 0.17 * hs, rh = 0.3 * hs;
  boule(T, 0.5, cb, 0, yC + H * 0.12, L * 0.36, W * 0.8, H * 0.7, 0.45);                            // l'encolure
  boule(T, rh, cb, 0, yh, zh, 1.1, 1.0, 1.05);
  boule(T, rh * 0.62, cv, 0, yh - rh * 0.28, zh + rh * 0.8, 1.35, 0.9, 1.0);                          // le mufle large
  for (const sx of [-1, 1]) {
    boule(T, 0.032 * hs + 0.012, 0x2a2020, sx * rh * 0.28, yh - rh * 0.2, zh + rh * 1.38, 1, 1.4, 0.8);
    oeil(T, sx * rh * 0.72, yh + rh * 0.3, zh + rh * 0.5, rh * 0.2, 0x7a4a22, false, cb);
    boule(T, rh * 0.3, cb, sx * rh * 1.0, yh + rh * 0.35, zh - rh * 0.15, 1.15, 0.5, 0.7).rotation.z = -sx * 0.3;    // les oreilles sur les côtés
    const k = 0.8 + 0.4 * i;
    if (s >= 2) {                                                                 // les cornes : courtes, qui s'ouvrent puis se relèvent
      courbe(T, [[sx * rh * 0.7, yh + rh * 0.6, zh - rh * 0.1], [sx * rh * 1.15 * k, yh + rh * 0.62, zh - rh * 0.1], [sx * rh * 1.4 * k, yh + rh * (0.8 + 0.1 * i), zh + rh * 0.25], [sx * rh * 1.3 * k, yh + rh * (1.05 + 0.15 * i), zh + rh * 0.65]], 0.17 * hs, 0.05, cr, 8);
      if (s >= 3) lueur(T, 0.05, OR, sx * rh * 1.3 * k, yh + rh * (1.1 + 0.15 * i), zh + rh * 0.7, 1, 1.3, 1, 0.8);
    } else boule(T, rh * 0.2, cr, sx * rh * 0.55, yh + rh * 0.82, zh - rh * 0.05);
  }
  if (s >= 3) lueur(T, 0.07, OR, 0, yh + rh * 0.95, zh + rh * 0.1, 0.9, 0.5, 1.5, 0.6);             // une lueur sur le front
  // la queue : courte, un pompon qui rougeoie
  const Q = G(g, "queue"), zq = -L * 0.5;
  courbe(Q, [[0, yC + H * 0.1, zq], [0, yC + H * 0.0, zq - 0.2], [0, yC - H * 0.15, zq - 0.32]], 0.05, 0.04, cb, 6);
  lueur(Q, 0.08 + 0.015 * s, OR, 0, yC - H * 0.2, zq - 0.36, 1, 1.2, 1, 0.5);
  marquerTete(g, yh, zh, rh, yC + H * 0.15, L * 0.4, -0.4);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.2, L * 0.36], queue: [0, yC + H * 0.1, zq] }) };
  return g;
};
ANIM.herbi6 = animer("insecte");

// =====================================================================================================
// VOILAZUR (Voilinet -> Azuronde -> Houlazur -> Voilazur) : géant des mers bleu nuit, deux immenses nageoires-voiles, taches lumineuses
// =====================================================================================================
FORMES.voilier = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const NUIT = 0x1f3f82, MID = 0x2f63b0, VENT = 0xbfd8f2, VO = 0x57aef0, VO2 = 0x9adcff, LU = 0x86f0ff;
  const Lb = [1.1, 1.9, 2.5, 3.0][i], R = [0.5, 0.58, 0.68, 0.78][i], y0 = 0.9 + 0.2 * i;
  const prof = t => 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * (0.06 + 0.84 * t)), 0.7);         // 0 = queue, 1 = tête
  const n = [8, 14, 18, 22][i];
  for (let k = 0; k <= n; k++) {
    const t = k / n, z = -Lb * 0.5 + t * Lb, rad = R * prof(t), zs = s === 1 ? 1.25 : 1.1;
    boule(g, rad, k > n - 3 ? MID : NUIT, 0, y0 + (t > 0.7 ? 0.04 : 0), z, 1, 0.95, zs);
    boule(g, rad * 0.8, VENT, 0, y0 - rad * 0.36, z + 0.02, 0.9, 0.55, zs);       // le ventre clair
  }
  // la tête : front arrondi, bouche souriante, petits yeux doux
  const T = G(g, "tete"), zh = Lb * 0.5 - 0.02, yh = y0 + 0.04;
  boule(T, R * 0.78, NUIT, 0, yh + R * 0.12, zh - R * 0.2, 1, 0.9, 1);
  boule(T, R * 0.55, VENT, 0, yh - R * 0.25, zh + R * 0.1, 0.9, 0.5, 1.2);
  courbe(T, [[-R * 0.5, yh - R * 0.14, zh + R * 0.42], [-R * 0.25, yh - R * 0.28, zh + R * 0.52], [R * 0.25, yh - R * 0.28, zh + R * 0.52], [R * 0.5, yh - R * 0.14, zh + R * 0.42]], 0.014 + 0.004 * s, 0.014 + 0.004 * s, 0x14264f, 5);
  for (const sx of [-1, 1]) oeil(T, sx * R * 0.62, yh + R * 0.2, zh + R * 0.12, R * 0.17, 0x1a3a6a, false, NUIT);
  if (s >= 3) for (let k = 0; k < 3; k++) lueur(T, 0.035, LU, 0, yh + R * 0.72 - k * 0.0, zh - R * 0.42 - k * R * 0.28, 1, 0.5, 1.4, 0.8);     // la ligne lumineuse du front
  // la queue : un pédoncule et une large nageoire horizontale
  const Q = G(g, "queue"), zq = -Lb * 0.5 - 0.05;
  boule(Q, R * 0.28, MID, 0, y0, zq - 0.1, 1, 0.9, 1.7);
  for (const sx of [-1, 1]) {
    const f = boule(Q, 0.5, MID, sx * R * (0.6 + 0.12 * s), y0 + 0.01, zq - R * 0.62, 0.62 + 0.16 * s, 0.07, 0.72 + 0.1 * s); f.rotation.y = -sx * 0.55;
    if (s >= 3) lueur(Q, 0.035, LU, sx * R * (0.8 + 0.2 * s), y0 + 0.045, zq - R * 0.56, 1, 0.3, 1.2, 0.8);
  }
  // les deux immenses nageoires-voiles : triangles tendus qui se dressent sur les flancs, nervurés, parsemés de lueurs
  const piv = { tete: [0, y0, zh - R * 0.3], queue: [0, y0, zq] };
  const hV = R * [0.8, 1.5, 2.1, 2.7][i], cV = R * [0.8, 1.5, 2.1, 2.7][i] * 0.95;
  for (const sx of [-1, 1]) {
    const S = G(g, "nageoire" + cote(sx)), I = new THREE.Group(), bx = sx * R * 0.62, by = y0 + R * 0.4, bz = Lb * 0.2;
    S.add(I); I.position.set(bx, by, bz); I.rotation.set(0, 0, -sx * 0.32);
    voileTri(I, VO, 0, 0, 0, cV, hV, 0.05, 0.84, 0.2);
    lien(I, [0, 0, 0], [0, hV * 1.0, -cV * 0.92], 0.025 + 0.01 * s, 0.014, VO2, 5);                 // le bord d'attaque, plus clair
    if (s >= 2) for (let k = 1; k <= 2; k++) lien(I, [0, 0, -cV * 0.1 * k], [0, hV * 0.55 * (1 - 0.15 * k), -cV * (0.62 + 0.12 * k)], 0.014, 0.008, VO2, 4);
    const taches = [0, 3, 5, 7][i];
    for (let k = 0; k < taches; k++) { const f = 0.22 + 0.62 * ((k * 0.618) % 1), tt = 0.15 + 0.7 * ((k * 0.381 + 0.2) % 1); lueur(I, 0.04 + 0.005 * s, LU, 0, hV * f * (1 - tt * 0.5), -cV * tt * 0.7 * f, 0.6, 1, 1, 0.9); }
    piv["nageoire" + cote(sx)] = [bx, by, bz];
  }
  if (s >= 2) { const D = new THREE.Group(); g.add(D); D.position.set(0, y0 + R * 0.86, -Lb * 0.15);
    voileTri(D, VO, 0, 0, 0, R * [0, 0.5, 0.7, 0.9][i], R * [0, 0.45, 0.65, 0.85][i], 0.05, 0.85, 0.15); }
  // les taches lumineuses sur les flancs
  const nT = [2, 4, 7, 10][i];
  for (let k = 0; k < nT; k++) for (const sx of [-1, 1]) {
    const t = 0.18 + 0.7 * (k + (sx > 0 ? 0.35 : 0)) / nT, rad = R * prof(t);
    plaque(g, 0.05 + 0.007 * s, LU, sx * rad * 0.9, y0 + rad * (0.18 - 0.12 * (k % 2)), -Lb * 0.5 + t * Lb, sx, 0.15, 0, 1, 1, 0.5).material = matLueur(LU, 0.9);
  }
  // les parties nouvelles de chaque stade : nageoires de poitrine (2), collerette de branchies (3), crête de front et rubans (3 et 4)
  if (s >= 2) for (const sx of [-1, 1]) {
    const Pf = new THREE.Group(); g.add(Pf); Pf.position.set(sx * R * 0.72, y0 - R * 0.32, Lb * 0.22); Pf.rotation.set(0, 0, sx * (1.2 + 0.1 * i));
    voileTri(Pf, VO2, 0, 0, 0, R * (0.35 + 0.25 * i), R * (0.4 + 0.3 * i), 0.04, 0.82, 0.25);
  }
  if (s >= 3) for (const sx of [-1, 1]) for (let k = 0; k < 2 + (s - 3); k++) {
    const a = -0.5 + k * 0.45, f = boule(g, 0.5, k % 2 ? VO : VO2, sx * R * (0.7 + 0.12 * Math.cos(a)), y0 + R * (0.05 + 0.4 * Math.sin(a)), zh - R * 0.55, 0.05, 0.1 + 0.02 * s, 0.12 + 0.04 * s);
    f.rotation.z = sx * (0.9 - a * 0.5); f.material = matVoile(k % 2 ? VO : VO2, 0.8, 0.25); f.castShadow = false;
  }
  if (s >= 3) { const Cr = new THREE.Group(); T.add(Cr); Cr.position.set(0, yh + R * 0.62, zh - R * 0.3); voileTri(Cr, VO, 0, 0, 0, R * (0.8 + 0.5 * (s - 3)), R * (0.8 + 0.7 * (s - 3)), 0.04, 0.85, 0.25); }
  if (s === 4) {
    for (const sx of [-1, 1]) {                                                                     // les rubans qui flottent derrière les voiles
      const bx = sx * (R * 0.62 + hV * 0.3), by = y0 + R * 0.4 + hV * 0.9, bz = Lb * 0.2 - cV * 0.8;
      courbe(g, lisser([[bx, by, bz], [bx + sx * 0.15, by - 0.2, bz - 0.5], [bx + sx * 0.3, by - 0.3, bz - 1.1], [bx + sx * 0.2, by - 0.55, bz - 1.6]], 6), 0.06, 0.015, LU, 6);
    }
    for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.9; courbe(T, lisser([[Math.sin(a) * R * 0.3, yh + R * 0.55, zh - R * 0.35], [Math.sin(a) * R * 0.7, yh + R * 1.0, zh - R * 0.9], [Math.sin(a) * R * 1.0, yh + R * 0.8, zh - R * 1.6]], 5), 0.05, 0.016, k === 1 ? LU : VO2, 6); }
    for (let k = 0; k < 5; k++) lueur(g, 0.03, LU, 0, y0 - R * prof(0.2 + k * 0.14) * 0.62, -Lb * 0.5 + (0.2 + k * 0.14) * Lb, 1, 0.6, 1.3, 0.9);   // la ligne lumineuse du ventre
  }
  marquerTete(g, yh, zh, R * 0.7, y0, zh - R, -0.3);
  g.userData.m = { piv };
  return g;
};
ANIM.voilier = animer("poisson");

// =====================================================================================================
// CASCADELLE (Fontinou -> Rubanelle -> Cascadelle) : long nageur entre loutre et hippocampe, corps en S fluide, rubans d'eau, queue en éventail
// =====================================================================================================
FORMES.loutrehippo = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const TE = 0x2fb6b4, TE2 = 0x1f8d98, CR = 0xf2ead6, ROSE = 0xf08ac8, LAV = 0x8a8cf2, AQ = 0x7fe6ee;
  const k = [0.85, 1.05, 1.3][i], y0 = 0.1;
  const piv = {};
  const P3 = a => a.map(p => [p[0], p[1] * k + y0, p[2] * k]);
  const T = G(g, "tete"), Q = G(g, "queue");
  // le corps : un seul trait lisse en S (poitrail relevé, ventre, creux du dos, queue qui remonte et s'enroule)
  const ch = P3([[0, 0.78, 0.55], [0, 0.6, 0.25], [0, 0.45, -0.25], [0, 0.4, -0.8], [0, 0.52, -1.25], [0, 0.82, -1.5], [0, 1.15, -1.38], [0, 1.28, -1.1]]);
  const NB = 24, sp = lisser(ch, NB);
  sp.forEach((p, j) => {
    const t = j / NB, r = (0.3 * Math.pow(1 - t, 0.7) + 0.045) * k, par = j < 9 ? g : Q;
    boule(par, r, TE, p[0], p[1], p[2], 1, 0.95, 1.15);
    if (t < 0.36 && j % 2 === 0) boule(par, r * 0.8, CR, p[0], p[1] - r * 0.3, p[2] + 0.03, 0.85, 0.62, 1.2);
  });
  // le cou en col de cygne vers la tête de loutre
  const sc = lisser(P3([[0, 0.78, 0.55], [0, 1.02, 0.74], [0, 1.28, 0.86], [0, 1.5, 0.94]]), 9);
  sc.forEach((p, j) => boule(T, (0.27 - 0.09 * j / 9) * k, TE, p[0], p[1], p[2]));
  boule(T, 0.2 * k, CR, 0, 1.1 * k + y0, 0.9 * k, 0.8, 1.2, 0.5);                                           // le plastron clair
  const hy = 1.62 * k + y0, hz = 1.0 * k, rh = 0.25 * k;
  boule(T, rh, TE, 0, hy, hz, 1.1, 0.95, 1.05);
  boule(T, rh * 0.62, CR, 0, hy - rh * 0.28, hz + rh * 0.82, 1.2, 0.8, 0.95);
  boule(T, rh * 0.2, 0x2a2e3a, 0, hy - rh * 0.05, hz + rh * 1.36, 1.3, 0.9, 1);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.5, hy + rh * 0.22, hz + rh * 0.82, rh * 0.22, 0x1e3a4a, false, TE);
    boule(T, rh * 0.28, TE2, sx * rh * 0.8, hy + rh * 0.82, hz - rh * 0.15, 1, 1, 0.55);
    for (let j = 0; j < 2; j++) lien(T, [sx * rh * 0.4, hy - rh * 0.3, hz + rh * 1.15], [sx * rh * (1.3 + j * 0.15), hy - rh * (0.4 - j * 0.3), hz + rh * 1.1], 0.008, 0.004, 0xf4f4f0, 4);
  }
  // les rubans d'eau : de longues mèches souples qui coulent des joues (2e stade) puis de la nuque comme une cascade (3e stade)
  if (s >= 2) for (const sx of [-1, 1]) for (let j = 0; j < s - 1 + 1; j++) {
    const o2 = j * 0.14, L2 = (0.5 + 0.3 * i) * k;
    courbe(T, lisser([[sx * rh * 0.85, hy - rh * 0.1, hz - rh * 0.2], [sx * (rh * 1.3 + o2), hy - rh * 0.6, hz - rh * 0.5], [sx * (rh * 1.5 + o2 * 1.4), hy - L2 * 0.6, hz - rh * 0.9], [sx * (rh * 1.3 + o2), hy - L2, hz - rh * 1.4 - 0.1 * j]], 4), 0.032, 0.012, j % 2 ? LAV : ROSE, 5);
  }
  if (s >= 3) for (let j = 0; j < 5; j++) {                                                                   // la cascade de la nuque : cinq rubans dégradés
    const x = (j - 2) * 0.07 * k, L2 = (0.8 - Math.abs(j - 2) * 0.1) * k;
    courbe(T, lisser([[x, hy + rh * 0.8, hz - rh * 0.4], [x * 1.4, hy + rh * 0.9, hz - rh * 1.1], [x * 1.8, hy + rh * 0.3, hz - rh * 1.9], [x * 2.0, hy - L2 * 0.5, hz - rh * 2.4]], 4), 0.034, 0.012, [ROSE, LAV, AQ, LAV, ROSE][j], 5);
  }
  if (s === 1) for (let j = 0; j < 3; j++) boule(T, 0.1 * k, [ROSE, LAV, ROSE][j], 0, hy + rh * 0.95, hz - j * 0.06, 0.4, 1.5, 0.9);
  // le collier de perles lumineuses (2e et 3e stade)
  if (s >= 2) for (let j = 0; j < 2 + 2 * i; j++) { const a = (j / (1 + 2 * i) - 0.5) * 1.8; lueur(T, 0.035 * k + 0.01, AQ, Math.sin(a) * 0.2 * k, 1.1 * k + y0 - Math.cos(a) * 0.04 * k + 0.02, 1.03 * k + 0.07, 1, 1, 1, 0.9); }
  // la crête : de la nuque jusqu'au bout de la queue, ruban ondulé de lames roses et lavande
  const nC = [0, 9, 14][i];
  for (let j = 0; j < nC; j++) {
    const t = j / (nC - 1), jj = Math.min(NB, Math.round(2 + t * (NB - 5))), pt = sp[jj];
    const h = (0.2 + 0.1 * Math.sin(j * 1.1)) * k * (0.9 + 0.3 * i), par = jj < 9 ? g : Q;
    const c = boule(par, 0.5, j % 2 ? ROSE : LAV, pt[0], pt[1] + 0.2 * k * (1 - t * 0.5) + h * 0.4, pt[2] - 0.04, 0.08, h, 0.2 * k + 0.03);
    c.rotation.x = -0.4 + 0.5 * Math.sin(j * 0.8);
  }
  // les nageoires : petites pattes palmées, puis grandes voiles d'eau (3e stade)
  for (const sx of [-1, 1]) {
    const F = G(g, "nageoire" + cote(sx));
    const f = boule(F, 0.5, TE2, sx * 0.3 * k, 0.55 * k + y0, 0.55 * k, 0.12 + 0.03 * s, 0.07, 0.3 + 0.05 * s); f.rotation.set(0.2, -sx * 0.5, sx * 0.3);
    piv["nageoire" + cote(sx)] = [sx * 0.22 * k, 0.62 * k + y0, 0.55 * k];
  }
  // la queue finit en éventail : des lames de couleurs, et (3e stade) un voile d'eau translucide tendu entre elles
  const e = sp[NB], nl = 1 + i;
  for (let j = -nl - 1; j <= nl + 1; j++) {
    const a = j * 0.36, L = (0.4 + 0.15 * i) * k * (1 - Math.abs(j) * 0.08);
    const f = boule(Q, 0.5, Math.abs(j) % 2 ? ROSE : LAV, e[0] + Math.sin(a) * L * 0.6, e[1] + Math.cos(a) * L * 0.5, e[2] - 0.08 * k, 0.07, L, 0.06 + 0.06 * k);
    f.rotation.z = -a;
    if (s >= 3) lueur(Q, 0.028, AQ, e[0] + Math.sin(a) * L * 1.15, e[1] + Math.cos(a) * L * 1.0, e[2] - 0.08 * k, 1, 1, 1, 0.8);
  }
  if (s >= 3) voile(Q, 0.5, AQ, e[0], e[1] + 0.3 * k, e[2] - 0.12 * k, 1.1 * k, 0.5 * k, 0.03, 0.55, 0.25);
  marquerTete(g, hy, hz, rh, 1.2 * k + y0, 0.9 * k, -0.2);
  Object.assign(piv, { tete: [0, 0.8 * k + y0, 0.55 * k], queue: [0, 0.42 * k + y0, -0.5 * k] });
  g.userData.m = { piv };
  return g;
};
ANIM.loutrehippo = animer("poisson");

// =====================================================================================================
// MOUSSERON-ROI (Mousselin -> Mousseron -> Mousseron-Roi) : énorme tortue-cerf, carapace de mousse et de lianes, bois ronds
// =====================================================================================================
FORMES.tortuecerf = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const CAR = 0x6b5836, CAR2 = 0x8a7550, PEAU = 0x9aa57a, PEAU2 = 0xc9c79a, MOU = 0x5fa04a, MOU2 = 0x86c45a, BOIS = 0xd8c49a, LIA = 0x3f8a3a;
  const L = [1.0, 1.4, 1.85][i], H = [0.7, 0.95, 1.3][i], W = [0.85, 1.1, 1.45][i], J = [0.2, 0.34, 0.5][i], r = 0.1 + 0.03 * s;
  const yC = J + H * 0.42;
  boule(g, 0.5, PEAU, 0, yC - H * 0.22, 0, W * 0.9, H * 0.36, L * 0.98);                         // le corps sous la carapace
  boule(g, 0.5, CAR, 0, yC + H * 0.1, 0, W, H * 0.85, L);                                             // la carapace en dôme
  boule(g, 0.5, CAR2, 0, yC - H * 0.14, 0, W * 1.06, H * 0.22, L * 1.05);                          // le rebord clair
  for (let k = 0; k < 4 + 2 * s; k++) {                                                              // les écailles de la carapace : de grandes plaques sombres
    const a = k * 2.399, t = 0.3 + 0.55 * ((k * 0.618) % 1);
    plaque(g, 0.1 + 0.02 * s, 0x574729, Math.cos(a) * W * 0.3 * (1 - t * 0.2), yC + H * 0.1 + H * 0.4 * t * 0.9, Math.sin(a) * L * 0.34, Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6, 1, 1, 0.4);
  }
  // la mousse en tapis (taches vertes aplaties) et les lianes qui pendent
  const nM = [6, 9, 11][i];
  for (let k = 0; k < nM; k++) {
    const a = k * 2.399, t = ((k * 0.381966) % 1), x = Math.cos(a) * W * 0.34 * (0.4 + 0.6 * t), z = Math.sin(a) * L * 0.4 * (0.5 + 0.5 * t);
    const yy = yC + H * 0.1 + H * 0.42 * Math.sqrt(Math.max(0.05, 1 - (x / (W * 0.5)) ** 2 - (z / (L * 0.5)) ** 2)) * 0.98;
    boule(g, 0.1 + 0.025 * s + 0.03 * (k % 3), k % 2 ? MOU : MOU2, x, yy, z, 1.3, 0.55, 1.3);
  }
  if (s >= 2) for (let k = 0; k < 2 + 2 * i; k++) {
    const sx = k % 2 ? 1 : -1, z = (-0.25 + 0.25 * Math.floor(k / 2) * 1.2 - 0.1) * L, x0 = sx * W * 0.4;
    courbe(g, [[x0, yC + H * 0.35, z], [sx * W * 0.5, yC + H * 0.15, z + 0.04], [sx * W * 0.56, yC - H * 0.1, z + 0.06], [sx * W * 0.55, yC - H * 0.35, z + 0.0]], 0.03, 0.015, LIA, 5);
    for (let j = 0; j < 2; j++) boule(g, 0.06, MOU2, sx * W * (0.54 + 0.02 * j), yC + H * (0.1 - 0.2 * j), z + 0.06, 0.4, 1.2, 1.1);
  }
  const champ = [0, 3, 5][i];                                                                         // des petits mousserons sur la carapace
  for (let k = 0; k < champ; k++) {
    const a = k * 1.9 + 0.5, x = Math.cos(a) * W * 0.28, z = Math.sin(a) * L * 0.32, yy = yC + H * 0.5 - 0.05 * Math.abs(Math.cos(a)), h = 0.1 + 0.03 * (k % 3);
    tube(g, 0.025, 0.03, h, 0xf2ead2, x, yy + h * 0.4, z);
    boule(g, 0.07 + 0.015 * (k % 2), [0xd9b98a, 0xe8d2a8, 0xc99e6a][k % 3], x, yy + h * 0.85, z, 1.2, 0.6, 1.2);
  }
  if (s === 3) for (let k = 0; k < 3; k++) { const a = k * 1.9 + 1.0, x = Math.cos(a) * W * 0.22, z = Math.sin(a) * L * 0.28, yy = yC + H * 0.5 + 0.02; for (let j = 0; j < 4; j++) boule(g, 0.04, 0xfdf4f4, x + Math.cos(j * 1.57) * 0.05, yy + 0.02, z + Math.sin(j * 1.57) * 0.05, 1, 0.6, 1); boule(g, 0.02, 0xf2c94a, x, yy + 0.035, z); }
  // les quatre pattes épaisses, pieds ronds
  const piv = pivQuad({}, W * 0.34, yC - H * 0.1, L * 0.32, -L * 0.32);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.34, z = fz * L * 0.32;
    jambe(P, [x, yC - H * 0.12, z], [x * 1.12, J * 0.5 + 0.05, z], [x * 1.04, 0.1, z], r * 0.95, PEAU, PEAU);
    boule(P, r * 1.25, PEAU2, x * 1.04, 0.07, z + 0.03, 1, 0.65, 1.3);
    if (s >= 2) boule(P, r * 0.8, MOU2, x * 1.04, 0.3 + 0.1 * s, z, 1.1, 0.5, 1.1);
  }
  // la tête de cerf sur un long cou, et les bois ronds
  const T = G(g, "tete"), cl = [0.35, 0.5, 0.7][i], yh = yC + H * 0.05 + cl * 0.55, zh = L * 0.5 + cl * 0.55 + 0.12, rh = 0.2 + 0.035 * s;
  courbe(T, [[0, yC - H * 0.1, L * 0.38], [0, yC + H * 0.0 + cl * 0.2, L * 0.5 + cl * 0.2], [0, yh - 0.05, zh - 0.18]], 0.2 + 0.03 * s, 0.13 + 0.02 * s, PEAU, 8);
  boule(T, rh, PEAU, 0, yh, zh, 0.95, 0.95, 1.1);
  boule(T, rh * 0.62, PEAU2, 0, yh - rh * 0.3, zh + rh * 0.95, 0.9, 0.8, 1.2);
  boule(T, rh * 0.2, 0x2a2622, 0, yh - rh * 0.22, zh + rh * 1.62, 1.2, 0.9, 1);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.7, yh + rh * 0.25, zh + rh * 0.5, rh * 0.24, 0x3a3020, false, PEAU);
    const e = boule(T, rh * 0.55, PEAU, sx * rh * 1.15, yh + rh * 0.55, zh - rh * 0.35, 1.1, 0.45, 0.8); e.rotation.z = -sx * 0.5;          // oreille en feuille
    boule(T, rh * 0.3, MOU2, sx * rh * 1.25, yh + rh * 0.6, zh - rh * 0.3, 1, 0.3, 0.6).rotation.z = -sx * 0.5;
    // bois : tronc et branches qui se terminent par des boules
    const bs = [0.6, 1.0, 1.7][i], base = [sx * rh * 0.5, yh + rh * 0.85, zh - rh * 0.2];
    if (s === 1) { lien(T, base, [base[0] + sx * 0.05, base[1] + 0.14, base[2] - 0.04], 0.05, 0.035, BOIS, 6); boule(T, 0.06, MOU2, base[0] + sx * 0.05, base[1] + 0.17, base[2] - 0.04); }
    else {
      const m = [[base[0], base[1], base[2]], [base[0] + sx * 0.1 * bs, base[1] + 0.2 * bs, base[2] - 0.06 * bs], [base[0] + sx * 0.2 * bs, base[1] + 0.4 * bs, base[2] - 0.04 * bs], [base[0] + sx * 0.26 * bs, base[1] + 0.6 * bs, base[2] + 0.04 * bs]];
      courbe(T, m, 0.085 + 0.015 * s, 0.05, BOIS, 7);
      boule(T, 0.1 + 0.015 * s, MOU2, m[3][0], m[3][1] + 0.05, m[3][2]);
      const br = s === 2 ? 1 : 3;
      for (let k = 0; k < br; k++) {
        const p = m[1 + (k % 2)], d = k === 2 ? [sx * 0.1, 0.55, 0.5] : [sx * 0.7, 0.55, 0.15 + 0.35 * k];
        const e2 = [p[0] + d[0] * 0.4 * bs, p[1] + d[1] * 0.4 * bs, p[2] + d[2] * 0.4 * bs];
        lien(T, p, e2, 0.06 + 0.008 * s, 0.04, BOIS, 6);
        boule(T, 0.08 + 0.01 * s, k % 2 ? MOU : MOU2, e2[0], e2[1] + 0.03, e2[2]);
      }
      if (s === 3) { courbe(T, [[m[2][0], m[2][1], m[2][2]], [m[2][0] + sx * 0.08, m[2][1] + 0.1, m[2][2] + 0.18], [m[2][0] + sx * 0.04, m[2][1] + 0.2, m[2][2] + 0.4]], 0.035, 0.025, LIA, 5); boule(T, 0.05, 0xfdf4f4, m[2][0] + sx * 0.04, m[2][1] + 0.22, m[2][2] + 0.43); }
    }
  }
  const Q = G(g, "queue"); boule(Q, 0.09 + 0.02 * s, PEAU, 0, yC - H * 0.1, -L * 0.52, 1, 1, 1.4); boule(Q, 0.05, MOU2, 0, yC - H * 0.08, -L * 0.62);
  marquerTete(g, yh, zh, rh, yC + H * 0.1, L * 0.5, -0.5);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC, L * 0.4], queue: [0, yC - H * 0.1, -L * 0.5] }) };
  return g;
};
ANIM.tortuecerf = animer("quad");

// =====================================================================================================
// GRANITAURE (Granillon -> Quartzillon -> Quartzaurin -> Granitaure) : bœuf massif, épaules de cristal, sabots de pierre, cornes en spirale de quartz
// =====================================================================================================
FORMES.taurequartz = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const GR = [0x9a98a0, 0x908e98, 0x86848e, 0x7e7c88][i], GR2 = 0x6a6872, GV = 0xb0aeb4, PIN = 0xd9a0a8, SAB = 0x4e4d56;
  const QZ = 0xe6d4fa, QZ2 = 0xf6e4f2, QV = 0xb48ee6;
  const L = [0.9, 1.15, 1.45, 1.72][i], H = [0.65, 0.8, 0.96, 1.12][i], W = [0.62, 0.76, 0.92, 1.06][i], J = [0.2, 0.3, 0.42, 0.52][i], r = 0.1 + 0.02 * s;
  const yC = J + H * 0.48;
  boule(g, 0.5, GR, 0, yC, 0, W, H, L);
  boule(g, 0.5, GV, 0, yC - H * 0.17, 0.04, W * 0.82, H * 0.6, L * 0.9);
  boule(g, 0.5, GR, 0, yC + H * 0.1, L * 0.24, W * 1.08, H * 1.08, L * 0.52);                       // les épaules puissantes
  if (s >= 3) boule(g, 0.5, GR2, 0, yC + H * 0.38, L * 0.2, W * 0.6, H * 0.4, L * 0.4);            // la bosse
  for (let k = 0; k < 8 + 6 * s; k++) {                                                                // des paillettes roses dans le granit
    const t = ((k * 0.381966) % 1) * 1.7 - 0.85, ph = 0.1 + ((k * 0.618034) % 1) * 1.3, sx = k % 2 ? 1 : -1;
    const q = Math.sqrt(1 - t * t);
    plaque(g, 0.03 + 0.01 * (k % 3), k % 3 ? PIN : 0x4a4850, sx * Math.cos(ph) * W * 0.5 * q, yC + Math.sin(ph) * H * 0.5 * q, t * L * 0.5, sx * Math.cos(ph) / (W * W), Math.sin(ph) / (H * H), t / (L * L) * 0.5, 1, 1, 0.3);
  }
  const piv = pivQuad({}, W * 0.32, yC - H * 0.1, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.32, z = fz * L * 0.3;
    jambe(P, [x, yC - H * 0.1, z], [x * 1.04, J * 0.5 + 0.06, z + (fz < 0 ? 0.06 : 0)], [x, 0.13, z - (fz < 0 ? 0.03 : 0)], r * 0.95, GR, GR);
    tube(P, r * 1.25, r * 1.4, 0.14, SAB, x, 0.07, z);                                                // le sabot de pierre
    boule(P, r * 1.25, SAB, x, 0.14, z, 1, 0.3, 1);
    boule(P, r * 1.4, 0x3c3b44, x, 0.03, z + 0.03, 1, 0.3, 1.2);
  }
  // les cristaux des épaules : des grappes qui poussent dans la roche
  const nc = [2, 3, 5, 8][i];
  for (const sx of [-1, 1]) for (let k = 0; k < nc; k++) {
    const a = k * 2.1 + (sx > 0 ? 0 : 0.8), rr = 0.07 + 0.03 * s - 0.004 * (k % 3), dd = 0.12 + 0.1 * (k % 3);
    const bx = sx * (W * 0.3 + 0.1 * Math.cos(a)), bz = L * 0.22 + 0.25 * Math.sin(a) * (0.5 + 0.1 * s) * 0.8, by = yC + H * 0.48 - 0.04 * (k % 2);
    const m = pic(g, rr, (0.18 + 0.1 * s) * (1 - 0.15 * (k % 3)), k % 3 ? QZ : QV, bx, by, bz, sx * (0.35 + 0.2 * Math.cos(a)), 1, -0.3 + 0.3 * Math.sin(a), 6);
    m.material = matVoile(k % 3 ? QZ : QV, 0.88, 0.28); void dd;
  }
  if (s >= 4) for (let k = 0; k < 4; k++) pic(g, 0.06, 0.26 - k * 0.03, QZ2, 0, yC + H * 0.5 - 0.02 - k * 0.01, L * 0.0 - k * 0.2, 0, 1, -0.4, 6).material = matVoile(QZ2, 0.88, 0.28);
  // la tête de bœuf, basse et large
  const T = G(g, "tete"), hs = [1.25, 1.1, 1.0, 1.0][i], rh = 0.3 * hs, yh = yC + H * 0.06, zh = L * 0.5 + 0.2 * hs + 0.03 * s;
  boule(T, 0.5, GR, 0, yC + H * 0.1, L * 0.38, W * 0.8, H * 0.7, 0.5);
  boule(T, rh, GR, 0, yh, zh, 1.1, 1.0, 1.1);
  boule(T, rh * 0.62, GV, 0, yh - rh * 0.28, zh + rh * 0.85, 1.4, 0.9, 1.0);
  for (const sx of [-1, 1]) {
    boule(T, rh * 0.12, 0x2a2428, sx * rh * 0.28, yh - rh * 0.2, zh + rh * 1.45, 1, 1.4, 0.8);
    oeil(T, sx * rh * 0.74, yh + rh * 0.32, zh + rh * 0.52, rh * 0.22, 0x5a3a2a, false, GR);
    boule(T, rh * 0.32, GR2, sx * rh * 1.02, yh + rh * 0.3, zh - rh * 0.18, 1.1, 0.5, 0.7).rotation.z = -sx * 0.3;
    // les cornes en spirale de quartz : une hélice qui s'écarte puis se relève
    const hk = [0.0, 0.7, 1.0, 1.25][i], bx = sx * rh * 0.62, by = yh + rh * 0.65, bz = zh - rh * 0.2;
    if (s === 1) { pic(T, 0.05, 0.14, QZ, bx, by, bz, sx * 0.4, 1, 0.2, 6).material = matVoile(QZ, 0.88, 0.28); continue; }
    const pts = [];
    for (let u = 0; u <= 12; u++) {
      const t = u / 12, rho = 0.085 * hk * (1 - t * 0.55), ph = t * Math.PI * (2.4 + 0.3 * i);
      pts.push([bx + sx * (0.55 * Math.sin(t * 1.3) * hk) + Math.cos(ph) * rho, by + 0.95 * Math.pow(t, 1.15) * hk * (0.7 + 0.1 * i) + 0.03, bz + 0.35 * t * t * hk + Math.sin(ph) * rho]);
    }
    for (let u = 0; u < 12; u++) { const m = lien(T, pts[u], pts[u + 1], (0.12 - u * 0.0085) * (0.6 + 0.4 * hk), (0.12 - (u + 1) * 0.0085) * (0.6 + 0.4 * hk), QZ, 6); m.material = matVoile(u % 2 ? QZ : QZ2, 0.9, 0.3); }
  }
  const Q = G(g, "queue");
  courbe(Q, [[0, yC + H * 0.15, -L * 0.5], [0, yC - H * 0.0, -L * 0.62], [0, yC - H * 0.28, -L * 0.66]], 0.05, 0.035, GR, 6);
  boule(Q, 0.08 + 0.01 * s, GR2, 0, yC - H * 0.32, -L * 0.67, 1, 1.4, 1);
  if (s >= 3) pic(Q, 0.05, 0.14, QV, 0, yC - H * 0.34, -L * 0.7, 0, -0.5, -1, 6).material = matVoile(QV, 0.88, 0.28);
  marquerTete(g, yh, zh, rh, yC + H * 0.1, L * 0.4, -0.4);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.15, L * 0.36], queue: [0, yC + H * 0.15, -L * 0.5] }) };
  return g;
};
ANIM.taurequartz = animer("quad");

// =====================================================================================================
// DUNARQUE (Sablinou -> Dunelle -> Dunarque) : fouisseur du désert aux oreilles géantes, queue en pelle, sable doré, motifs de dunes en vagues, soleil au front
// =====================================================================================================
FORMES.fouisseur = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const SA = 0xe3c88e, SA2 = 0xf3e6c2, DU = 0xbf9858, DU2 = 0xd2ae70, ROS = 0xf0b8a2, SOL = 0xffc94a, BR = 0x8a6a3a;
  const L = [0.9, 1.25, 1.65][i], H = [0.56, 0.74, 0.92][i], W = [0.5, 0.64, 0.78][i], J = [0.16, 0.3, 0.46][i], r = 0.08 + 0.025 * s;
  const yC = J + H * 0.5;
  boule(g, 0.5, SA, 0, yC, 0, W, H, L);
  boule(g, 0.5, SA2, 0, yC - H * 0.17, 0.05, W * 0.84, H * 0.6, L * 0.88);
  boule(g, 0.5, SA, 0, yC + H * 0.14, L * 0.26, W * 1.06, H * 1.06, L * 0.46);                          // le poitrail
  boule(g, 0.5, SA, 0, yC + H * 0.0, -L * 0.3, W * 1.05, H * 1.0, L * 0.4);                              // la croupe
  // les vagues de sable : de fines lignes ondulées sur les flancs (pas sur le dos)
  const nd = [0, 2, 3][i];
  for (let k = 0; k < nd; k++) for (const sx of [-1, 1]) {
    const y = yC + H * (0.22 - 0.17 * k);
    const pts = [];
    for (let a = 0; a <= 5; a++) { const t = -0.55 + a / 5 * 1.1, wob = Math.sin(a * 1.4 + k) * 0.03; pts.push([sx * (W * 0.5 * Math.sqrt(Math.max(0.05, 1 - t * t * 1.1)) + 0.006), y + wob, t * L * 0.5]); }
    courbe(g, pts, 0.018 + 0.003 * s, 0.018 + 0.003 * s, k % 2 ? DU : DU2, 4);
  }
  // les pattes : devant musclées avec grosses griffes pour creuser, derrière fines avec jarret
  const piv = pivQuad({}, W * 0.32, yC - H * 0.1, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.32, z = fz * L * 0.3, av = fz > 0, hh = yC - H * 0.14;
    jambe(P, [x, hh, z], [x, hh * 0.5 + 0.03, z + (av ? 0.0 : 0.07)], [x, 0.09, z + (av ? 0.02 : -0.05)], r * (av ? 1.5 : 1.15), SA, SA2);
    boule(P, r * (av ? 1.5 : 1.2), SA2, x, 0.055, z + 0.07, 1.05, 0.6, 1.5);
    if (av) for (let d = -1; d <= 1; d++) pic(P, 0.022 + 0.004 * s, 0.1 + 0.03 * s, 0xfaf3df, x + d * r * 0.7, 0.05, z + r * 1.8, 0, -0.1, 1, 5);
    if (s >= 3 && av) anneau(P, r * 1.2, 0.03, SOL, x, 0.3, z).material = matLueur(SOL, 0.5);
  }
  // la tête : museau long et doux, énormes oreilles, soleil au front
  const T = G(g, "tete"), hs = [1.3, 1.1, 1.0][i], rh = 0.27 * hs, yh = yC + H * (0.2 + 0.18 * i), zh = L * 0.5 + 0.14 * hs;
  suivre(T, [[0, yC + H * 0.05, L * 0.28], [0, yC + H * 0.3, L * 0.4], [0, yh - 0.02, zh - 0.1]], W * 0.4, rh * 0.85, SA, 8);
  boule(T, rh, SA, 0, yh, zh, 0.95, 0.95, 1.05);
  lien(T, [0, yh - rh * 0.1, zh + rh * 0.4], [0, yh - rh * 0.35, zh + rh * 1.5], rh * 0.62, rh * 0.42, SA2, 8);
  boule(T, rh * 0.3, 0xd9a0a0, 0, yh - rh * 0.28, zh + rh * 1.75, 1.2, 1, 0.9);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.62, yh + rh * 0.3, zh + rh * 0.52, rh * 0.19, 0x3a2a1c, false, SA);
    const eh = [2.0, 2.8, 3.6][i], ex = sx * rh * (0.7 + 0.3 * i), ey = yh + rh * 0.8 + rh * 0.5 * eh * 0.5;
    const e = boule(T, rh * 0.5, SA, ex, ey, zh - rh * 0.3, 1.0, eh, 0.3); e.rotation.z = -sx * (0.25 + 0.06 * i); e.rotation.x = -0.1;
    const e2 = boule(T, rh * 0.38, ROS, ex, ey, zh - rh * 0.22, 1.0, eh * 0.88, 0.2); e2.rotation.z = -sx * (0.25 + 0.06 * i); e2.rotation.x = -0.1;
    if (s >= 2) { const e3 = boule(T, rh * 0.52, DU, ex + sx * rh * 0.05, ey + rh * 0.5 * eh * 0.46, zh - rh * 0.3, 0.9, 0.3, 0.28); e3.rotation.z = -sx * (0.25 + 0.06 * i); }   // le bord foncé de l'oreille
    if (s >= 3) for (let k = 0; k < 4; k++) lueur(T, 0.028, SOL, ex - sx * rh * 0.28 * Math.cos(0.4) + sx * rh * 0.1 * k - sx * rh * 0.3, ey - rh * 0.5 * eh * 0.4 + k * rh * 0.5 * eh * 0.25, zh - rh * 0.1, 1, 1, 0.6, 0.8);   // petites lueurs dorées sur l'oreille
  }
  if (s >= 3) { lueur(T, rh * 0.22, SOL, 0, yh + rh * 0.62, zh + rh * 0.62, 1, 1, 0.5, 0.8); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; pic(T, 0.016, 0.07, SOL, Math.cos(a) * rh * 0.3, yh + rh * 0.62 + Math.sin(a) * rh * 0.3, zh + rh * 0.66, Math.cos(a), Math.sin(a), 0.4, 4).material = matLueur(SOL, 0.6); } }   // le soleil du front
  // la fraise de longs poils foncés autour du cou (3e stade) et la crinière douce sur le dos
  if (s >= 2) for (let k = 0; k < 5 + 4 * i; k++) { const a = k / (5 + 4 * i) * Math.PI * 2, cy = Math.sin(a); if (cy < -0.4) continue; pic(T, 0.06 + 0.01 * s, 0.12 + 0.07 * s, k % 2 ? DU2 : DU, Math.cos(a) * rh * 1.0, yh - rh * 0.5 + cy * rh * 1.0, zh - rh * 0.6, Math.cos(a) * 0.6, cy * 0.6, -1, 6); }
  if (s >= 3) for (let k = 0; k < 4; k++) pic(g, 0.06, 0.2 - k * 0.025, DU2, 0, yC + H * 0.5 - k * 0.02, L * 0.15 - k * 0.14, 0, 1, -0.5, 5);
  // la queue en pelle : un manche et une large palette plate, ornée de vagues (et d'un soleil au dernier stade)
  const Q = G(g, "queue"), zq = -L * 0.5;
  courbe(Q, [[0, yC, zq], [0, yC - H * 0.05, zq - 0.25], [0, yC - H * 0.1 - 0.04, zq - 0.5 - 0.1 * i]], 0.07 + 0.01 * s, 0.05, SA, 7);
  const pz = zq - 0.7 - 0.15 * i, pk = 0.28 + 0.1 * s, py = yC - H * 0.22;
  boule(Q, 1, SA, 0, py, pz, pk, 0.06, pk * 1.15);
  boule(Q, 1, DU2, 0, py + 0.05, pz - pk * 0.2, pk * 0.8, 0.03, pk * 0.8);
  for (let k = -1; k <= 1; k++) boule(Q, 0.5, DU, k * pk * 0.35, py + 0.065, pz + k * 0.01, 0.06, 0.04, pk * 0.8 * (1 - Math.abs(k) * 0.2));
  if (s >= 3) lueur(Q, pk * 0.28, SOL, 0, py + 0.085, pz - pk * 0.2, 1, 0.2, 1, 0.6);
  marquerTete(g, yh, zh, rh, yC + H * 0.2, L * 0.4, -0.5);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.05, L * 0.34], queue: [0, yC, zq] }) };
  return g;
};
ANIM.fouisseur = animer("quad");

// =====================================================================================================
// TAUPEGÉANT (Taupelet -> Taupelarge -> Taupegéant) : taupe large aux quatre bras-pelles, collerette de plaques ocre
// =====================================================================================================
FORMES.taupe4 = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const VE = 0x5e5566, VE2 = 0x7a6e80, VEN = 0x8d8296, OC = 0xd7a64a, OC2 = 0xbb8a36, MAIN = 0xeeb9a8, CRE = 0xfbf1da, NEZ = 0xf2a6a6;
  const L = [0.9, 1.25, 1.65][i], H = [0.72, 0.95, 1.2][i], W = [0.72, 1.0, 1.32][i], J = [0.14, 0.2, 0.28][i];
  const yC = J + H * 0.5;
  boule(g, 0.5, VE, 0, yC, 0, W, H, L);
  boule(g, 0.5, VEN, 0, yC - H * 0.17, 0.05, W * 0.84, H * 0.58, L * 0.86);
  const piv = {};
  // les jambes arrière, trapues
  for (const sx of [-1, 1]) {
    const P = G(g, "patteAr" + cote(sx)), x = sx * W * 0.3, z = -L * 0.3;
    lien(P, [x, yC - H * 0.1, z], [x, 0.08, z], W * 0.13, W * 0.11, VE, 8);
    boule(P, W * 0.14, MAIN, x, 0.06, z + 0.07, 1, 0.55, 1.5);
    piv["patteAr" + cote(sx)] = [x, yC - H * 0.1, z];
  }
  // les bras-pelles : la paire du haut, large, et (dès le 2e stade) la paire du bas
  const pelle = (P, x, y, z, k, sx) => {
    lien(P, [x, y, z], [x + sx * 0.1 * k, y - 0.25 * k, z + 0.28 * k], 0.12 * k, 0.1 * k, VE2, 8);
    const hx = x + sx * 0.1 * k, hy = y - 0.28 * k, hz = z + 0.36 * k;
    boule(P, 0.16 * k, MAIN, hx, hy, hz, 1.45, 0.55, 1.2);
    for (let d = -1; d <= 1; d += 0.5) pic(P, 0.022 * k + 0.008, 0.16 * k, CRE, hx + d * 0.1 * k, hy - 0.02, hz + 0.12 * k, d * 0.1, -0.18, 1, 5);
  };
  for (const sx of [-1, 1]) {
    const A = G(g, "patteAv" + cote(sx));
    const k = 1 + 0.15 * i;
    pelle(A, sx * W * 0.4, yC + H * 0.05, L * 0.3, k, sx);
    piv["patteAv" + cote(sx)] = [sx * W * 0.4, yC + H * 0.05, L * 0.3];
    if (s >= 2) {
      const M = G(g, "patteMi" + cote(sx));
      pelle(M, sx * W * 0.46, yC - H * 0.22, L * 0.02, 0.75 * k, sx);
      piv["patteMi" + cote(sx)] = [sx * W * 0.46, yC - H * 0.22, L * 0.02];
    }
  }
  // la tête ronde et le museau rose ; de tout petits yeux contents
  const T = G(g, "tete"), hs = [1.3, 1.1, 1.0][i], rh = 0.26 * hs, yh = yC + H * 0.05, zh = L * 0.5 + 0.1 * hs;
  boule(T, rh, VE2, 0, yh, zh, 1.12, 1.0, 1.0);
  lien(T, [0, yh - rh * 0.1, zh + rh * 0.5], [0, yh - rh * 0.16, zh + rh * 1.5], rh * 0.62, rh * 0.38, VEN, 8);
  boule(T, rh * 0.34, NEZ, 0, yh - rh * 0.14, zh + rh * 1.62, 1.1, 0.9, 1);
  courbe(T, [[-rh * 0.34, yh - rh * 0.42, zh + rh * 1.38], [-rh * 0.16, yh - rh * 0.56, zh + rh * 1.46], [rh * 0.16, yh - rh * 0.56, zh + rh * 1.46], [rh * 0.34, yh - rh * 0.42, zh + rh * 1.38]], 0.008 + 0.004 * hs, 0.008 + 0.004 * hs, 0x4a2a30, 4);   // un petit sourire
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.5, yh + rh * 0.3, zh + rh * 0.66, rh * 0.2, 0x2a2030, false, VE2);   // Codeur 373 : de petits yeux ronds mais vrais (blanc, iris, reflets, paupière)
    boule(T, rh * 0.2, VE, sx * rh * 0.95, yh + rh * 0.55, zh - rh * 0.1, 1, 1, 0.5);
  }
  // la collerette : un cercle de plaques ocre autour du cou, qui grandit à chaque stade
  const nP = [0, 9, 14][i], cz = L * 0.36, cy = yC + H * 0.12;
  for (let k = 0; k < nP; k++) {
    const a = k / nP * Math.PI * 2, R = W * (0.34 + 0.05 * i), cx = Math.cos(a), cyy = Math.sin(a);
    if (cyy < -0.7) continue;
    const m = boule(g, 0.5, k % 2 ? OC : OC2, cx * R, cy * 1 + cyy * R * 0.95, cz, 0.34 + 0.05 * i, 0.66 + 0.1 * i, 0.12);
    m.rotation.z = a - Math.PI / 2; m.rotation.x = -0.3; brill(m);
  }
  if (s >= 3) for (let k = 0; k < 6; k++) {                                       // des plaques ocre sur le dos
    const t = -0.55 + k * 0.17, q = Math.sqrt(1 - t * t);
    boule(g, 0.5, k % 2 ? OC : OC2, 0, yC + H * 0.5 * q * 0.92, t * L * 0.5, 0.5 * W * 0.5 * q + 0.1, 0.1, 0.2);
  }
  const Q = G(g, "queue"); boule(Q, 0.09, VE2, 0, yC - H * 0.05, -L * 0.52, 1, 1, 1.6);
  marquerTete(g, yh, zh, rh, yC + H * 0.1, L * 0.4, -0.5);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC, L * 0.34], queue: [0, yC, -L * 0.5] }) };
  return g;
};
ANIM.taupe4 = animer("insecte");

// =====================================================================================================
// VENTAILE (Brisinou -> Brisaile -> Rubanvol -> Ventaile) : oiseau immense à quatre ailes argent et bleu ciel, queue en rubans
// =====================================================================================================
FORMES.oiseau4 = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const AR = 0xd8e0ea, AR2 = 0xf2f6fa, CI = 0x7ec6f2, CI2 = 0x4a9ee0, BEC = 0xf0c25a;
  const J = [0.12, 0.34, 0.56, 0.78][i], R = [0.5, 0.52, 0.56, 0.6][i], yB = J + R * 0.8 + 0.08;
  boule(g, R, AR, 0, yB, -0.02, 0.82, 0.78, 1.2);
  boule(g, R, AR2, 0, yB - R * 0.22, 0.12, 0.66, 0.5, 1.0);
  boule(g, R, AR, 0, yB + R * 0.08, R * 0.55, 0.7, 0.8, 0.7);                       // le poitrail
  if (s >= 3) boule(g, R, CI, 0, yB + R * 0.3, -R * 0.1, 0.62, 0.3, 0.95);            // une selle bleu ciel sur le dos
  const piv = {};
  for (const sx of [-1, 1]) {
    const P = G(g, "patte" + cote(sx)), x = sx * R * 0.3;
    lien(P, [x, yB - R * 0.5, 0.05], [x, 0.06, 0.1], 0.07, 0.045, 0xe0b04a, 6);
    for (let d = -1; d <= 1; d++) lien(P, [x, 0.05, 0.1], [x + d * 0.07, 0.03, 0.27 + (d === 0 ? 0.04 : 0)], 0.028, 0.018, 0xe0b04a, 5);
    piv["patte" + cote(sx)] = [x, yB - R * 0.5, 0.05];
  }
  // la tête fine au bout d'un cou souple
  const T = G(g, "tete"), cl = [0.1, 0.3, 0.5, 0.7][i], hy = yB + R * 0.7 + cl, hz = R * 0.85 + cl * 0.2, rh = [0.27, 0.22, 0.2, 0.2][i];
  suivre(T, [[0, yB + R * 0.2, R * 0.45], [0, yB + R * 0.65 + cl * 0.4, R * 0.9 + cl * 0.2], [0, hy - rh * 0.5, hz - 0.02]], R * 0.5, rh * 0.62, AR, 22);
  boule(T, rh, AR2, 0, hy, hz, 0.95, 0.95, 1.1);
  pic(T, rh * 0.38, rh * 1.0, BEC, 0, hy - rh * 0.1, hz + rh * 0.95, 0, -0.1, 1, 6);
  for (const sx of [-1, 1]) oeil(T, sx * rh * 0.62, hy + rh * 0.2, hz + rh * 0.5, rh * 0.24, 0x2a5a8a, false, AR2);
  if (s >= 2) for (let k = 0; k < 2 + s; k++) {                                          // la huppe en rubans
    const L = (0.14 + 0.07 * k) * (0.7 + 0.2 * s);
    courbe(T, [[0, hy + rh * 0.7, hz - rh * 0.3 - k * 0.03], [0, hy + rh * 0.7 + L * 0.7, hz - rh * 0.6 - k * 0.05 - L * 0.3], [0, hy + rh * 0.55 + L * 0.9, hz - rh * 1.2 - k * 0.1 - L * 0.5]], 0.025, 0.012, k % 2 ? CI : CI2, 5);
  }
  // les ailes : une grande paire en haut, une paire plus petite en bas ; des plumes en éventail argent et bleu ciel, ailes à demi ouvertes
  const aile = (A, sx, ox, oy, oz, Lf, a0, a1, nf, bas) => {
    const wx = ox + sx * Lf * 0.3, wy = oy + Lf * (bas ? 0.05 : 0.38), wz = oz - 0.05;            // le poignet
    lien(A, [ox, oy, oz], [wx, wy, wz], 0.07 + 0.01 * s, 0.05, AR, 7);                            // l'os de l'aile
    boule(A, 0.5, AR2, (ox + wx) / 2, (oy + wy) / 2 + 0.03, oz - 0.02, 0.22, 0.16, 0.22);
    for (let k = 0; k < nf; k++) {
      const u = k / (nf - 1), a = a0 + (a1 - a0) * u, lf = Lf * (0.75 + 0.35 * Math.sin(Math.PI * (0.15 + 0.7 * u)));
      const dx = Math.sin(a), dy = Math.cos(a), col = k % 2 ? CI : AR;
      const f = boule(A, 0.5, k >= nf - 2 ? CI2 : col, wx + sx * dx * lf * 0.5, wy + dy * lf * 0.5, wz - 0.03 * k, 0.2 + 0.03 * s, lf, 0.05);
      f.rotation.z = -sx * a; f.rotation.x = 0.12;
    }
    for (let k = 0; k < 4; k++) boule(A, 0.5, k % 2 ? AR2 : AR, ox + sx * (0.1 + k * Lf * 0.12), oy + (wy - oy) * (0.1 + k * 0.25) - 0.06, oz - 0.06, 0.2 + 0.03 * s, 0.16, 0.2);     // les petites plumes du bras
  };
  for (const sx of [-1, 1]) {
    const A = G(g, "aile" + cote(sx)), ox = sx * R * 0.52, oy = yB + R * 0.32, oz = 0.1;
    const Lf = [0.34, 0.55, 0.9, 1.4][i], nf = [4, 5, 7, 8][i];
    aile(A, sx, ox, oy, oz, Lf, 0.9, 2.5, nf, false);
    if (s >= 2) aile(A, sx, ox, yB - R * 0.12, -0.22, Lf * 0.72, 1.55, 2.9, Math.max(3, nf - 2), true);
    piv["aile" + cote(sx)] = [ox, oy, oz];
  }
  // la queue : de longs rubans souples qui flottent derrière
  const Q = G(g, "queue"), nr = [1, 2, 4, 5][i];
  for (let k = 0; k < nr; k++) {
    const side = nr === 1 ? 0 : (k / (nr - 1) - 0.5) * 2, Lr = [0.3, 0.55, 1.1, 1.7][i] * (1 - Math.abs(side) * 0.25);
    const n = 8;
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1), z = -R * 1.0 - t * Lr, y = yB - R * 0.05 - t * 0.28 + 0.1 * Math.sin(t * 5 + k) * t, x = side * 0.28 * (0.3 + t);
      const sg = boule(Q, 0.5, (k + j) % 4 < 2 ? CI : AR, x, y, z, 0.14 * (1 - t * 0.2) * (0.8 + 0.2 * s), 0.025, Lr / n * 1.3);
      sg.rotation.x = 0.35 - 0.2 * t; sg.rotation.y = side * 0.1 * t;
    }
  }
  marquerTete(g, hy, hz, rh, yB + R * 0.5, R * 0.8, -0.2);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yB + R * 0.5, R * 0.6], queue: [0, yB, -R * 0.9] }) };
  return g;
};
ANIM.oiseau4 = animer("oiseau", { amp: 0.8, pend: false, vite: 7 });

// =====================================================================================================
// NIMBULON (Duvetin -> Nuagelet -> Nimbulon) : mammifère volant rond et duveteux, larges membranes blanches
// =====================================================================================================
FORMES.nuageux = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const BL = 0xffffff, BL2 = 0xeef4fb, BL3 = 0xd9e6f6, BLEU = 0x9cc8ee, ROSE = 0xf4b8c8, CRE = 0xfdf3e4;
  const R = [0.5, 0.62, 0.78][i], y0 = R * 0.85 + 0.1;
  const piv = {};
  // le corps : une grosse boule de duvet faite de plusieurs touffes
  boule(g, R, BL, 0, y0, -0.05, 1, 0.95, 1.05);
  const nt = [8, 12, 18][i];
  for (let k = 0; k < nt; k++) {
    const a = k * 2.399, b = Math.acos(1 - 2 * (k + 0.5) / nt), rr = R * (0.32 + 0.05 * (k % 3));
    const nx = Math.cos(a) * Math.sin(b), ny = Math.cos(b), nz = Math.sin(a) * Math.sin(b);
    if (nz > 0.7 && ny > -0.3) continue;
    boule(g, rr, k % 3 ? BL : BL2, nx * R * 0.82, y0 + ny * R * 0.78, -0.05 + nz * R * 0.82, 1, 1, 1);
  }
  boule(g, R * 0.7, CRE, 0, y0 - R * 0.2, R * 0.32, 0.9, 0.7, 0.8);                    // le ventre crème
  // les membranes : de très larges voiles bleutés tendus vers les côtés (bien visibles de trois quarts) ; une 2e paire plus petite dès le 2e stade
  const mw = [0.9, 1.5, 2.3][i], md = [0.9, 1.4, 2.0][i], MB = 0xa8cdf2, MB2 = 0x7fb2e8;
  for (const sx of [-1, 1]) {
    const A = G(g, "aile" + cote(sx)), I = new THREE.Group();
    A.add(I); I.position.set(sx * R * 0.7, y0 + R * 0.1, R * 0.15); I.rotation.set(0, 0, -sx * 0.8);
    voileTri(I, MB, 0, 0, 0, md, mw, 0.07, 0.92, 0.3);
    voileTri(I, MB2, 0.0, 0.0, 0.0, md * 0.74, mw * 0.76, 0.05, 0.7, 0.3);
    lien(I, [0, 0.02, -0.02], [0, mw * 0.95, -md * 0.45], 0.035, 0.018, BL, 5);
    for (let k = 0; k < 3 + s; k++) { const u = (k + 0.5) / (3 + s); boule(I, 0.055 + 0.012 * s, k % 2 ? BL : BL2, 0, u * mw * 0.95, -md * (0.1 + 0.2 * u) - 0.02, 1.2, 1, 1.2); }   // les touffes le long du bord
    if (s === 3) for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.2; lueur(I, 0.045, 0x9fd2ff, 0, u * mw * 0.9, -md * (0.5 + 0.08 * k) * (1 - u * 0.3), 1, 1, 1, 0.7); }   // des petites lueurs d'orage doux au bord
    if (s >= 2) { const J2 = new THREE.Group(); I.add(J2); J2.position.set(0, mw * 0.05, -0.1); J2.rotation.x = 0.9; voileTri(J2, MB2, 0, 0, 0, md * 0.5, mw * 0.5, 0.05, 0.75, 0.3); }
    piv["aile" + cote(sx)] = [sx * R * 0.7, y0 + R * 0.1, R * 0.15];
  }
  // les petites pattes
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * R * 0.38, z = fz * R * 0.4 - 0.05;
    boule(P, R * 0.22, BL, x, y0 - R * 0.72, z, 1, 1, 1.1);
    boule(P, R * 0.17, BLEU, x, 0.1 * 0.5 + 0.04, z + 0.05, 1, 0.65, 1.3);
    piv["patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)] = [x, y0 - R * 0.6, z];
  }
  // la tête : ronde, le visage doux, grandes oreilles rondes
  const T = G(g, "tete"), rh = R * 0.55, hy = y0 + R * 0.38, hz = R * 0.78;
  boule(T, rh, BL, 0, hy, hz, 1.05, 0.95, 0.95);
  boule(T, rh * 0.72, CRE, 0, hy - rh * 0.14, hz + rh * 0.34, 1, 0.82, 0.7);
  boule(T, rh * 0.1, 0xd88a98, 0, hy - rh * 0.1, hz + rh * 0.9, 1.3, 0.9, 0.9);
  courbe(T, [[-rh * 0.16, hy - rh * 0.3, hz + rh * 0.9], [-rh * 0.08, hy - rh * 0.38, hz + rh * 0.93], [rh * 0.08, hy - rh * 0.38, hz + rh * 0.93], [rh * 0.16, hy - rh * 0.3, hz + rh * 0.9]], 0.009, 0.009, 0x9a5a6a, 4);   // Codeur 373 : un petit sourire
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.4, hy + rh * 0.12, hz + rh * 0.74, rh * 0.17, 0x2a3250, false, BL);
    boule(T, rh * 0.2, ROSE, sx * rh * 0.62, hy - rh * 0.22, hz + rh * 0.62, 1, 0.7, 0.4);        // les joues roses
    boule(T, rh * 0.45, BL, sx * rh * 0.7, hy + rh * 0.85, hz - rh * 0.08, 1, 1.1, 0.55);
    boule(T, rh * 0.28, ROSE, sx * rh * 0.7, hy + rh * 0.85, hz + rh * 0.0, 1, 1.1, 0.4);
  }
  for (let k = 0; k < 2 + 2 * s; k++) boule(T, rh * 0.2 - k * 0.003, k % 2 ? BL : BL2, (k - (1 + s)) * rh * 0.2, hy + rh * 0.95, hz - rh * 0.1 - Math.abs(k - (1 + s)) * 0.04);     // une touffe sur le front
  if (s >= 2) for (let k = 0; k < 6 + 3 * i; k++) { const a = k / (6 + 3 * i) * Math.PI * 2, cy = Math.sin(a); if (cy < -0.5) continue; boule(T, rh * 0.3, k % 2 ? BL : BL2, Math.cos(a) * rh * 1.1, hy + cy * rh * 0.8 - rh * 0.4, hz - rh * 0.6, 1, 1, 1); }     // la collerette de nuage
  if (s === 3) for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; boule(g, 0.1 - k * 0.01, BL, Math.cos(a) * R * 1.45, y0 + R * (1.1 + 0.15 * k), Math.sin(a) * R * 0.9 - 0.2, 1.3, 0.8, 1.1); lueur(g, 0.035, 0x9fd2ff, Math.cos(a) * R * 1.45, y0 + R * (1.1 + 0.15 * k) - 0.04, Math.sin(a) * R * 0.9 - 0.2, 1, 1, 1, 0.6); }   // de petits nuages qui flottent autour
  // la queue : un gros panache de duvet
  const Q = G(g, "queue");
  const nq = [2, 3, 5][i];
  for (let k = 0; k < nq; k++) boule(Q, R * (0.4 - 0.04 * k), k % 2 ? BL : BL2, 0, y0 + R * (0.05 + 0.1 * k + 0.04 * k * k), -R * (0.95 + 0.17 * k), 1, 1, 1);
  if (s === 3) { lueur(Q, 0.05, BLEU, 0, y0 + R * 1.0, -R * 1.85, 1, 1, 1, 0.5); }
  marquerTete(g, hy, hz, rh, y0 + R * 0.3, R * 0.6, -0.3);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, y0 + R * 0.3, R * 0.5], queue: [0, y0, -R * 0.9] }) };
  return g;
};
ANIM.nuageux = animer("quad", { amp: 0.55, pend: false, vite: 6 });

// =====================================================================================================
// FULGALOP (Zigzinou -> Zigzagelle -> Éclairgalop -> Fulgalop) : cheval-gazelle aux pattes fines, crinière en zigzag jaune vif, cornes en éclair
// =====================================================================================================
FORMES.galop = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const CO = 0xece6f6, CO2 = 0xc4badc, VE = 0xf8f2e0, JA = 0xffd92a, JA2 = 0xffec7a, SAB = 0xe8b830;
  const L = [0.8, 1.1, 1.4, 1.72][i], H = [0.46, 0.56, 0.68, 0.78][i], W = [0.4, 0.48, 0.56, 0.64][i], J = [0.34, 0.55, 0.74, 0.9][i];
  const yC = J + H * 0.5, r = 0.05 + 0.006 * s;
  boule(g, 0.5, CO, 0, yC, 0, W, H, L);
  boule(g, 0.5, VE, 0, yC - H * 0.15, 0.06, W * 0.82, H * 0.6, L * 0.86);
  boule(g, 0.5, CO, 0, yC + H * 0.12, L * 0.27, W * (1.0 + 0.08 * i), H * (1.05 + 0.08 * i), L * 0.42);                 // le poitrail bombé
  boule(g, 0.5, VE, 0, yC - H * 0.05, L * 0.36, W * 0.8, H * 0.8, L * 0.3);
  boule(g, 0.5, CO, 0, yC + H * 0.05, -L * 0.3, W * 1.05, H * 1.0, L * 0.42);
  const piv = pivQuad({}, W * 0.3, yC - H * 0.1, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.3, z = fz * L * 0.3, hh = yC - H * 0.1;
    const av = fz > 0;
    jambe(P, [x, hh, z], [x, hh * 0.5 + 0.04, z + (av ? 0.02 : 0.1)], [x, 0.1, z + (av ? 0.0 : -0.09)], r * 1.35, CO, CO2);
    boule(P, r * 1.3, SAB, x, 0.05, z + 0.02, 1, 0.7, 1.25);
    if (s >= 4) for (const d of [-1, 1]) lienL(P, [x + d * r * 0.5, 0.2, z - 0.02], [x + d * r * 1.7, 0.13, z - 0.12], 0.02, 0.012, JA, 5, 0.6);
    if (s >= 3) { anneau(P, r * 1.05, 0.02, JA, x, 0.2, z + 0.02); }
  }
  // l'encolure, la tête fine
  const T = G(g, "tete"), cl = [0.25, 0.4, 0.56, 0.7][i], yh = yC + H * 0.4 + cl, zh = L * 0.5 + cl * 0.45 + 0.12, rh = [0.21, 0.2, 0.19, 0.19][i];
  suivre(T, [[0, yC + H * 0.1, L * 0.28], [0, yC + H * 0.3 + cl * 0.45, L * 0.4 + cl * 0.2], [0, yh - rh * 0.8, zh - rh * 1.0]], W * (0.58 + 0.05 * i), rh * 1.0, CO, 14);
  boule(T, W * 0.5, CO, 0, yC + H * 0.42, L * 0.36, 1, 1.0, 1.1);                                    // le garrot
  boule(T, rh, CO, 0, yh, zh, 0.95, 1.0, 1.05);
  lien(T, [0, yh - rh * 0.1, zh + rh * 0.3], [0, yh - rh * 0.55, zh + rh * 1.65], rh * 0.7, rh * 0.5, VE, 8);
  boule(T, rh * 0.42, VE, 0, yh - rh * 0.6, zh + rh * 1.75, 1, 0.85, 0.9);
  for (const sx of [-1, 1]) {
    boule(T, rh * 0.09, 0x3a3040, sx * rh * 0.22, yh - rh * 0.5, zh + rh * 2.05, 1, 1.4, 0.8);
    oeil(T, sx * rh * 0.8, yh + rh * 0.1, zh + rh * 0.2, rh * 0.24, 0x3a2a40, false, CO);
    const e = boule(T, rh * 0.28, CO, sx * rh * 0.55, yh + rh * 1.0, zh - rh * 0.55, 0.45, 1.8, 0.35); e.rotation.z = -sx * 0.4;
    // les cornes en éclair : une ligne brisée qui brille
    const hl = [0.1, 0.15, 0.19, 0.23][i], b0 = [sx * rh * 0.32, yh + rh * 0.8, zh - rh * 0.05];
    let p = b0.slice();
    const zz = [[sx * 0.4, 1, -0.3], [-sx * 0.5, 0.9, -0.5], [sx * 0.55, 1, -0.5], [-sx * 0.4, 0.9, -0.6]];
    for (let k = 0; k < Math.min(s, 3) + (s === 4 ? 1 : 0); k++) {
      const q = [p[0] + zz[k][0] * hl, p[1] + zz[k][1] * hl, p[2] + zz[k][2] * hl];
      lienL(T, p, q, 0.032 - k * 0.004 + 0.004 * s, 0.026 - k * 0.004 + 0.003 * s, k % 2 ? JA2 : JA, 5, 0.7); lueur(T, 0.032 - k * 0.004 + 0.004 * s, JA, q[0], q[1], q[2], 1, 1, 1, 0.7); p = q;
    }
  }
  // la crinière en zigzag jaune vif le long du cou
  const nm = [3, 5, 7, 9][i];
  for (let k = 0; k < nm; k++) {
    const t = k / (nm - 1), y = yC + H * 0.4 + cl * (0.12 + 0.86 * t) + 0.02, z = L * 0.38 + cl * 0.3 * t * 1.0 - 0.05 + (1 - t) * 0.0;
    const sg = k % 2 ? 1 : -1, len = (0.16 + 0.05 * s) * (1 - t * 0.2);
    lienL(T, [0, y, z], [sg * 0.06, y + len * 0.5, z - len * 0.9], 0.03 + 0.005 * s, 0.014, JA, 5, 0.6);
    lienL(T, [sg * 0.06, y + len * 0.5, z - len * 0.9], [-sg * 0.01, y + len * 0.2, z - len * 1.6], 0.022, 0.01, JA2, 5, 0.6);
  }
  if (s >= 1) for (let k = 0; k < 2; k++) lienL(T, [0, yh + rh * 0.8, zh - rh * 0.2], [0.03 * (k * 2 - 1), yh + rh * (1.2 + 0.3 * k), zh - rh * 0.5], 0.02, 0.01, JA, 5, 0.6);       // le toupet
  // l'éclair sur le flanc
  const fl = [[0.1, 0.3], [-0.1, 0.1], [0.12, -0.12], [-0.08, -0.3]];
  if (s >= 2) for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
    const a = [sx * (W * 0.5 + 0.005), yC + H * (0.3 - k * 0.2 * 1.0), L * (0.2 - 0.05 * k) + fl[k][0] * 0.5], b = [sx * (W * 0.5 + 0.005), yC + H * (0.3 - (k + 1) * 0.2), L * (0.2 - 0.05 * (k + 1)) + fl[k + 1][0] * 0.5];
    lienL(g, a, b, 0.018 + 0.003 * s, 0.018 + 0.003 * s, JA, 5, 0.6);
  }
  if (s >= 3) for (const sx of [-1, 1]) {                                                       // les plumes d'éclair aux épaules
    let p = [sx * W * 0.5, yC + H * 0.42, L * 0.3];
    for (let k = 0; k < s; k++) { const q = [p[0] + sx * (k % 2 ? 0.05 : 0.13), p[1] + 0.12, p[2] - 0.12 - 0.03 * k]; lienL(g, p, q, 0.034 - k * 0.004, 0.028 - k * 0.004, k % 2 ? JA2 : JA, 5, 0.7); p = q; }
  }
  if (s >= 3) for (let k = 0; k < 3; k++) { const y = yC + H * (0.3 - 0.22 * k), w = W * (0.3 - 0.07 * k); lienL(g, [-w, y, L * 0.5 + 0.02 - k * 0.02], [w, y - 0.05, L * 0.5 + 0.02 - k * 0.02], 0.02, 0.02, k % 2 ? JA2 : JA, 5, 0.6); }   // l'éclair sur le poitrail
  // la queue : une mèche en zigzag
  const Q = G(g, "queue");
  let p = [0, yC + H * 0.2, -L * 0.5];
  for (let k = 0; k < 3 + s; k++) { const sg = k % 2 ? 1 : -1, q = [p[0] + sg * 0.1, p[1] - 0.12 - 0.04 * k, p[2] - 0.18]; lienL(Q, p, q, 0.04 + 0.006 * s - k * 0.003, 0.034 + 0.004 * s - k * 0.003, k % 2 ? JA2 : JA, 5, 0.6); p = q; }
  marquerTete(g, yh, zh, rh, yC + H * 0.3, L * 0.4, -0.8);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.3, L * 0.34], queue: [0, yC + H * 0.2, -L * 0.5] }) };
  return g;
};
ANIM.galop = animer("quad");

// =====================================================================================================
// CHROMÉRION (Écaillot -> Chromaille -> Aciérion -> Chromérion) : griffon-pangolin, écailles d'acier brillantes, tête d'aigle, ailes d'acier
// =====================================================================================================
FORMES.griffon = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const CH = 0xbcc8d4, CH2 = 0x8a9aab, SO = 0x5d6c7c, VEN = 0xe6d8b6, BEC = 0xeab44a, GRIF = 0xf4efe0, OEIL = 0xd8962a, CY = 0x6fd8ff;
  const L = [0.8, 1.1, 1.45, 1.8][i], H = [0.62, 0.74, 0.88, 1.0][i], W = [0.56, 0.66, 0.78, 0.9][i], J = [0.14, 0.3, 0.46, 0.6][i], r = 0.08 + 0.016 * s;
  const yC = J + H * 0.5;
  boule(g, 0.5, CH2, 0, yC, 0, W, H, L, 1, 1, 1, true);
  boule(g, 0.5, VEN, 0, yC - H * 0.2, 0.05, W * 0.8, H * 0.55, L * 0.88);
  boule(g, 0.5, CH2, 0, yC + H * 0.1, L * 0.27, W * 1.04, H * 1.1, L * 0.44, true);                    // le poitrail bombé
  // les écailles d'acier : de grandes plaques qui se chevauchent, du cou à la queue (peu, mais larges)
  const nr = [4, 5, 5, 6][i], nc = [5, 5, 5, 5][i];
  for (let a = 0; a < nr; a++) {
    const t = -0.72 + a * 1.4 / (nr - 1), q = Math.sqrt(1 - t * t);
    for (let b = 0; b < nc; b++) {
      const ph = 0.2 + (b + (a % 2) * 0.5) / (nc - 0.5) * (Math.PI - 0.4), cx = Math.cos(ph), sy = Math.sin(ph);
      plaque(g, 0.13 + 0.012 * s, (a + b) % 5 === 0 ? 0xdde5ee : CH, cx * W * 0.5 * q, yC + sy * H * 0.5 * q, t * L * 0.5, cx / (W * 0.5), sy / (H * 0.5), t / (L * 0.5) * 0.7 - 0.2, 1.1, 1.25, 0.3, true);
    }
  }
  if (s >= 3) lueur(g, 0.07 + 0.015 * s, CY, 0, yC + H * 0.08, L * 0.5 - 0.02 + 0.06, 1, 1.3, 0.5, 0.9);   // la gemme de poitrail qui brille doucement
  if (s >= 4) { anneau(g, 0.15, 0.022, GRIF, 0, yC + H * 0.08, L * 0.5 + 0.04, 0, 0).rotation.set(0, 0, 0); }
  // les pattes : devant fines de rapace (cuisse emplumée, genou, serres), derrière de félin (jarret)
  const piv = pivQuad({}, W * 0.3, yC - H * 0.1, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.3, z = fz * L * 0.3, hh = yC - H * 0.12, av = fz > 0;
    jambe(P, [x, hh, z], [x * 1.03, hh * 0.5 + 0.04, z + (av ? 0.0 : 0.09)], [x * 1.03, 0.1, z + (av ? 0.01 : -0.07)], r * (av ? 1.1 : 1.3), SO, CH2);
    if (s >= 2) plaque(P, r * 1.6, CH, x * 1.05, hh * 0.78, z + (av ? 0.02 : 0.06), 0, 0.3, 1, 1.0, 1.4, 0.5, true);
    boule(P, r * 1.0, VEN, x * 1.03, 0.06, z + 0.07, 1, 0.6, 1.5);
    for (let d = -1; d <= 1; d++) pic(P, 0.018 + 0.003 * s, 0.1 + 0.02 * s, GRIF, x * 1.03 + d * r * 0.65, 0.05, z + r * 1.4 + 0.05, 0, -0.1, 1, 5);
  }
  // la tête d'aigle fière, haut portée : grands yeux, bec recourbé, huppe d'acier
  const T = G(g, "tete"), hs = [1.35, 1.2, 1.08, 1.0][i], rh = 0.28 * hs, yh = yC + H * 0.4 + 0.1 * i, zh = L * 0.5 + 0.1 * hs + 0.04 * i;
  suivre(T, [[0, yC + H * 0.05, L * 0.28], [0, yC + H * 0.35 + 0.05 * i, L * 0.4 + 0.02], [0, yh - rh * 0.4, zh - rh * 0.6]], W * 0.46, rh * 0.8, SO, 9);
  boule(T, rh * 1.0, GRIF, 0, yh, zh, 1.0, 1.0, 1.0);
  boule(T, rh * 0.8, CH, 0, yh + rh * 0.35, zh - rh * 0.3, 1.0, 0.7, 1.0, true);                       // le casque d'acier sur le crâne
  pic(T, rh * 0.5, rh * 1.2, BEC, 0, yh - rh * 0.12, zh + rh * 0.88, 0, -0.12, 1, 7);
  pic(T, rh * 0.22, rh * 0.5, BEC, 0, yh - rh * 0.28, zh + rh * 1.9, 0, -1.2, 0.4, 6);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.55, yh + rh * 0.18, zh + rh * 0.6, rh * 0.24, OEIL, false, GRIF);
    if (s >= 2) for (let k = 0; k < 1 + s; k++) pic(T, 0.04 + 0.006 * s, 0.16 + 0.05 * s, k % 2 ? CH : CH2, sx * rh * (0.45 + 0.08 * k), yh + rh * (0.5 + 0.1 * k), zh - rh * (0.1 + 0.35 * k), sx * 0.5, 0.45, -1, 5).material = _mat(k % 2 ? CH : CH2, true);
  }
  if (s === 1) pic(T, 0.05, 0.16, CH, 0, yh + rh * 0.95, zh - rh * 0.2, 0, 1, -0.4, 5).material = _mat(CH, true);
  if (s >= 3) for (let k = 0; k < 4 + i; k++) pic(T, 0.035, 0.2 + 0.07 * s - Math.abs(k - 2) * 0.03, k % 2 ? CY : CH, (k - 2) * 0.05, yh + rh * 0.95, zh - rh * 0.2 - Math.abs(k - 2) * 0.08, (k - 2) * 0.2, 1, -0.5, 5).material = k % 2 ? matLueur(CY, 0.5) : _mat(CH, true);   // la huppe en éventail
  // les ailes d'acier : un bras puis des lames en éventail, relevées en arrière
  for (const sx of [-1, 1]) {
    const A = G(g, "aile" + cote(sx)), ox = sx * W * 0.46, oy = yC + H * 0.32, oz = L * 0.15;
    const n = [2, 3, 4, 6][i], Lf = [0.2, 0.42, 0.7, 1.05][i], wx = ox + sx * Lf * 0.35, wy = oy + Lf * 0.55, wz = oz - 0.1;
    lien(A, [ox, oy, oz], [wx, wy, wz], 0.07 + 0.01 * s, 0.05, SO, 7);
    boule(A, 0.07 + 0.01 * s, CH2, wx, wy, wz);
    for (let k = 0; k < n; k++) {
      const u = k / Math.max(1, n - 1), a = 0.2 + u * 1.15, lf = Lf * (0.8 + 0.3 * Math.sin(Math.PI * (0.2 + 0.7 * u)));
      const f = boule(A, 0.5, k % 2 ? CH : CH2, wx + sx * Math.sin(a) * lf * 0.5, wy + Math.cos(a) * lf * 0.5, wz - 0.07 * k, 0.15 + 0.03 * s, lf, 0.05, true);
      f.rotation.z = -sx * a; f.rotation.x = -0.25;
      if (s >= 4 && k % 2 === 0) lueur(A, 0.03, CY, wx + sx * Math.sin(a) * lf * 0.98, wy + Math.cos(a) * lf * 0.98, wz - 0.07 * k - 0.02, 1, 1, 1, 0.8);
    }
    piv["aile" + cote(sx)] = [ox, oy, oz];
  }
  // la queue de pangolin : longue, écailleuse, qui finit en éventail de lames
  const Q = G(g, "queue"), zq = -L * 0.45;
  const qp = lisser([[0, yC + H * 0.05, zq], [0, yC - H * 0.05, zq - 0.3 - 0.1 * i], [0, yC - H * 0.08, zq - 0.65 - 0.2 * i], [0, yC + H * 0.1, zq - 0.9 - 0.3 * i]], 10);
  qp.forEach((p, k) => { boule(Q, (0.13 + 0.016 * s) * (1 - k / 15), CH2, p[0], p[1], p[2], 1, 1, 1.25, true); if (k % 3 === 1) plaque(Q, (0.11 + 0.01 * s) * (1 - k / 18), CH, p[0], p[1] + 0.06, p[2], 0, 1, -0.2, 1.1, 1.3, 0.3, true); });
  if (s >= 2) { const e = qp[10]; for (let k = -1 - (s >= 4 ? 1 : 0); k <= 1 + (s >= 4 ? 1 : 0); k++) { const f = boule(Q, 0.5, k % 2 ? CH : CH2, e[0] + k * 0.1, e[1] + 0.02, e[2] - 0.12, 0.12, 0.05, 0.4 + 0.05 * s, true); f.rotation.y = k * 0.35; } }
  marquerTete(g, yh, zh, rh, yC + H * 0.25, L * 0.4, -0.5);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.2, L * 0.34], queue: [0, yC, zq] }) };
  return g;
};
ANIM.griffon = animer("quad", { amp: 0.5, pend: false, vite: 6 });

// =====================================================================================================
// GIVRALUNE (Givrinou -> Givrelune -> Argentlune -> Givralune) : grand renard blanc à trois queues, fourrure en volumes bleutée, cristaux de givre
// =====================================================================================================
FORMES.renard3 = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const BL = 0xf6f9fd, BB = 0xd2e2f4, BF = 0xa6c3e8, CRI = 0xc4efff, NEZ = 0x2c3444, LU = 0x9fdcff, OR = 0xe6efff;
  const L = [0.8, 1.0, 1.25, 1.5][i], H = [0.5, 0.58, 0.68, 0.78][i], W = [0.42, 0.48, 0.56, 0.62][i], J = [0.22, 0.3, 0.4, 0.5][i], r = 0.07 + 0.01 * s;
  const yC = J + H * 0.5;
  boule(g, 0.5, BL, 0, yC, 0, W, H, L);
  boule(g, 0.5, BB, 0, yC - H * 0.14, 0.05, W * 0.84, H * 0.62, L * 0.86);
  boule(g, 0.5, BL, 0, yC + H * 0.08, L * 0.27, W * 1.1, H * 1.1, L * 0.46);                           // le poitrail
  // la fourrure en volumes : de gros flocons le long des flancs, de la poitrine au train arrière
  const nf = [0, 4, 5, 5][i];
  for (let k = 0; k < nf; k++) for (const sx of [-1, 1]) for (const row of (s >= 4 ? [0, 1] : [0])) {
    const t = -0.62 + k * 1.2 / Math.max(1, nf - 1) + row * 0.07, q = Math.sqrt(1 - t * t * 0.8);
    pic(g, 0.06 + 0.012 * s, (0.2 + 0.05 * s) * (1 - row * 0.2), (k + row) % 2 ? BL : BB, sx * W * (0.43 - row * 0.05) * q, yC - H * (0.06 + 0.16 * row), t * L * 0.5, sx * 0.35, -1, -0.45, 6);   // les mèches de fourrure
  }
  if (s >= 2) for (let k = 0; k < 3 + i; k++) pic(g, 0.08 + 0.01 * s, 0.2 + 0.04 * s, k % 2 ? BL : BB, (k - (3 + i) / 2) * 0.1, yC - H * 0.3, L * 0.45 + 0.02, 0, -1, 0.5, 6);   // le jabot sous le poitrail
  if (s >= 2) boule(g, 0.5, BL, 0, yC + H * 0.4, L * 0.1, W * 0.7, H * 0.4, L * 0.55);                    // le dos plus fourni
  const piv = pivQuad({}, W * 0.3, yC - H * 0.1, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.3, z = fz * L * 0.3, hh = yC - H * 0.12, av = fz > 0;
    jambe(P, [x, hh, z], [x, hh * 0.5 + 0.03, z + (av ? 0.0 : 0.06)], [x, 0.09, z + (av ? 0.0 : -0.04)], r * 1.4, BL, BF);
    if (s >= 2) for (let d = 0; d < 2; d++) { const a = d * 3.1 + 0.4; pic(P, r * 0.9, 0.2 + 0.04 * s, BL, x + Math.cos(a) * r * 1.2, hh * 0.72, z + Math.sin(a) * r * 1.2, Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3, 6); }   // le pantalon de fourrure
    boule(P, r * 1.15, BF, x, 0.055, z + 0.06, 1, 0.62, 1.5);
  }
  // la tête : museau fin, grandes oreilles ; collerette de fourrure dès le 2e stade
  const T = G(g, "tete"), hs = [1.3, 1.15, 1.05, 1.0][i], rh = 0.24 * hs, yh = yC + H * 0.36 + 0.05 * i, zh = L * 0.5 + 0.1 * hs;
  suivre(T, [[0, yC + H * 0.05, L * 0.28], [0, yC + H * 0.3, L * 0.42], [0, yh - 0.02, zh - 0.12]], W * 0.4, rh * 0.8, BL, 8);
  boule(T, rh, BL, 0, yh, zh, 1.05, 0.95, 1.0);
  lien(T, [0, yh - rh * 0.12, zh + rh * 0.4], [0, yh - rh * 0.34, zh + rh * 1.55], rh * 0.6, rh * 0.22, BL, 8);
  boule(T, rh * 0.16, NEZ, 0, yh - rh * 0.34, zh + rh * 1.62, 1.2, 0.9, 1);
  for (const sx of [-1, 1]) {
    oeil(T, sx * rh * 0.5, yh + rh * 0.2, zh + rh * 0.78, rh * 0.19, 0x3a5aa0, false, BL);
    boule(T, rh * 0.45, BB, sx * rh * 0.62, yh - rh * 0.35, zh + rh * 0.4, 1, 1, 1);                       // joues duveteuses
    const ek = [1, 1.15, 1.3, 1.45][i];
    pic(T, rh * 0.5 * ek, rh * 1.7 * ek, BL, sx * rh * 0.62, yh + rh * 0.75, zh - rh * 0.2, sx * 0.3, 1, -0.2, 6);
    pic(T, rh * 0.32 * ek, rh * 1.35 * ek, BF, sx * rh * 0.62, yh + rh * 0.75, zh - rh * 0.1, sx * 0.3, 1, -0.2, 6);
    if (s >= 3) pic(T, 0.03 + 0.005 * s, 0.14 + 0.03 * s, CRI, sx * rh * (0.62 + 0.3 * ek * 0.3), yh + rh * (0.75 + 1.7 * ek * 0.95), zh - rh * 0.3, sx * 0.3, 1, -0.3, 5).material = matVoile(CRI, 0.85, 0.35);
    if (s >= 4) for (let k = 0; k < 3; k++) boule(T, rh * (0.34 - 0.04 * k), k % 2 ? BL : BB, sx * rh * (0.9 + 0.12 * k), yh - rh * (0.25 + 0.3 * k), zh + rh * (0.1 - 0.1 * k), 1, 1.2, 1);   // les favoris
  }
  if (s >= 2) for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45; lueur(T, 0.022 + 0.004 * s, LU, Math.sin(a) * rh * 0.4, yh + rh * 0.62 + Math.cos(a) * rh * 0.2, zh + rh * 0.72, 1, 1, 0.6, 0.8); }   // le croissant de givre
  if (s >= 2) {                                                                                // la collerette en gros flocons
    const nc = [0, 6, 7, 8][i];
    for (let k = 0; k < nc; k++) {
      const a = k / nc * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a); if (cy < -0.55) continue;
      boule(T, (0.1 + 0.02 * s) * (cy < 0 ? 0.85 : 1), k % 2 ? BL : BB, cx * rh * 1.15, yh - rh * 0.5 + cy * rh * 1.0, zh - rh * 0.65, 1, 1, 1);
    }
  }
  if (s >= 4) for (let k = 0; k < 3; k++) lueur(T, 0.03, LU, (k - 1) * 0.09, yh + rh * (1.05 + 0.2 * (k % 2)), zh - rh * 0.35, 0.8, 1.5, 0.8, 0.9);   // couronne de trois petites lunes de givre
  // les cristaux de givre sur le dos
  const ncr = [0, 1, 3, 6][i];
  for (let k = 0; k < ncr; k++) { const z = L * 0.3 - k * L * 0.14, y = yC + H * 0.52 * Math.sqrt(Math.max(0.2, 1 - Math.pow(z / (L * 0.5), 2))); pic(g, 0.045 + 0.004 * s, 0.16 + 0.04 * s - k * 0.01, CRI, (k % 2 ? 1 : -1) * 0.03, y, z, (k % 2 ? 1 : -1) * 0.3, 1, -0.3, 5).material = matVoile(CRI, 0.85, 0.35); }
  // les queues (1, 1, 2 puis 3) : amples, soyeuses, en volutes ; bout bleuté et étoile de givre
  const Q = G(g, "queue"), nq = [1, 1, 2, 3][i], zq = -L * 0.46, yq = yC + H * 0.12;
  for (let k = 0; k < nq; k++) {
    const sd = nq === 1 ? 0 : (k / (nq - 1) - 0.5) * 2, sw = sd * (0.34 + 0.1 * s), up = nq === 3 && k === 1 ? 0.3 : 0, gr = 0.9 + 0.14 * s;
    const pts = [[0, yq, zq], [sw * 0.4, yq + 0.05, zq - 0.25], [sw * 1.0, yq + 0.2 + up, zq - 0.52 - 0.06 * i], [sw * 1.5, yq + 0.46 + up, zq - 0.7 - 0.12 * i], [sw * 1.4, yq + 0.76 + up, zq - 0.72 - 0.12 * i]];
    const l = lisser(pts, 12);
    l.forEach((p, j) => { const u = j / 12, rr = (0.06 + 0.17 * Math.sin(Math.PI * (0.08 + 0.8 * u))) * gr; boule(Q, rr, u > 0.72 ? BB : BL, p[0], p[1], p[2], 0.85, 1.0, 1.3); });
    const e = l[12];
    pic(Q, 0.05, 0.2 + 0.03 * s, CRI, e[0], e[1] + 0.07, e[2], 0, 1, -0.3, 5).material = matVoile(CRI, 0.85, 0.4);
    if (s >= 4) lueur(Q, 0.05, LU, e[0], e[1] + 0.02, e[2] + 0.04, 1, 1, 1, 0.9);
  }
  marquerTete(g, yh, zh, rh, yC + H * 0.15, L * 0.4, -0.5);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.15, L * 0.34], queue: [0, yq, zq] }) };
  return g;
};
ANIM.renard3 = animer("quad");

// =====================================================================================================
// BANQUISOR (Banquillon -> Banquimorse -> Banquisor) : morse-mammouth géant, défenses de glace, pelage blanc laineux en gros volumes
// =====================================================================================================
FORMES.morsemammouth = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const LA = 0xf3f6fa, LA2 = 0xd6e2ee, LA3 = 0xb6c8dc, PEAU = 0xb9a8a6, PEAU2 = 0xd8c6c0, GLA = 0xcdeeff, GLU = 0x7fd4ff;
  const L = [0.95, 1.4, 1.95][i], H = [0.72, 1.0, 1.4][i], W = [0.82, 1.18, 1.62][i], J = [0.12, 0.2, 0.32][i], r = 0.13 + 0.04 * s;
  const yC = J + H * 0.5;
  boule(g, 0.5, LA, 0, yC, 0, W, H, L);
  boule(g, 0.5, LA2, 0, yC - H * 0.2, 0.05, W * 0.86, H * 0.5, L * 0.9);
  boule(g, 0.5, LA, 0, yC + H * 0.1, L * 0.24, W * 1.05, H * 1.05, L * 0.5);                             // le poitrail
  if (s >= 2) boule(g, 0.5, LA, 0, yC + H * 0.36, L * 0.14, W * 0.74, H * 0.6, L * 0.5);                 // la bosse de mammouth
  if (s >= 3) boule(g, 0.5, LA2, 0, yC + H * 0.5, L * 0.05, W * 0.5, H * 0.3, L * 0.5);
  // la laine en gros volumes : une jupe de touffes qui pendent, deux rangées, et un manteau sur les épaules
  const nm = [6, 8, 10][i];
  for (let k = 0; k < nm; k++) for (const sx of [-1, 1]) for (const row of [0, 1]) {
    const t = -0.72 + k * 1.44 / (nm - 1) + row * 0.04, q = Math.sqrt(Math.max(0.1, 1 - t * t));
    boule(g, 0.5, (k + row) % 2 ? LA : LA2, sx * W * (0.46 - row * 0.05) * q, yC - H * (0.2 + row * 0.2), t * L * 0.5, 0.17 + 0.04 * s - row * 0.02, 0.3 + 0.07 * s - row * 0.05, 0.2 + 0.05 * s);
  }
  if (s >= 2) for (let k = 0; k < 3 + i; k++) for (const sx of [-1, 1]) boule(g, 0.5, k % 2 ? LA : LA2, sx * W * (0.3 - 0.02 * k), yC + H * (0.42 - 0.06 * k), L * (0.3 - 0.17 * k), 0.3 + 0.04 * s, 0.3 + 0.04 * s, 0.34 + 0.05 * s);   // le manteau
  // les cristaux de glace sur le dos
  if (s >= 2) for (let k = 0; k < 2 * s - 1; k++) { const z = L * (0.28 - k * 0.13), y = yC + H * (0.58 + 0.1 * (s - 2)) - k * 0.01; pic(g, 0.06 + 0.012 * s, 0.22 + 0.07 * s - k * 0.012, GLA, (k % 2 ? 0.05 : -0.05), y, z, (k % 2 ? 0.25 : -0.25), 1, -0.35, 6).material = matVoile(GLA, 0.88, 0.32); }
  const piv = pivQuad({}, W * 0.3, yC - H * 0.15, L * 0.3, -L * 0.3);
  for (const sx of [-1, 1]) for (const fz of [1, -1]) {
    const P = G(g, "patte" + (fz > 0 ? "Av" : "Ar") + cote(sx)), x = sx * W * 0.32, z = fz * L * 0.3, hh = yC - H * 0.2;
    jambe(P, [x, hh, z], [x * 1.02, hh * 0.5 + 0.04, z], [x * 1.02, 0.13, z + 0.01], r * 1.2, LA, LA2);
    for (let d = 0; d < 4; d++) { const a = d / 4 * Math.PI * 2; pic(P, 0.06 + 0.006 * s, 0.14 + 0.03 * s, LA2, x * 1.02 + Math.cos(a) * r * 1.4, 0.3 + 0.05 * s, z + Math.sin(a) * r * 1.4, Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3, 5); }   // le manchon de laine
    boule(P, r * 1.5, PEAU, x * 1.02, 0.07, z + 0.06, 1.05, 0.6, 1.5);
  }
  // la tête : large, haut portée, moustaches fournies, petits yeux doux, défenses de glace qui descendent puis se relèvent
  const T = G(g, "tete"), hs = [1.3, 1.15, 1.1][i], rh = [0.4, 0.42, 0.5][i], yh = yC + H * [0.0, 0.08, 0.16][i], zh = L * 0.5 + 0.18 * hs + 0.06 * i;
  boule(T, 0.5, LA, 0, yC + H * 0.08, L * 0.38, W * 0.82, H * 0.8, 0.55);
  boule(T, rh, LA, 0, yh, zh, 1.1, 1.0, 1.0);
  boule(T, rh * 0.75, PEAU2, 0, yh - rh * 0.35, zh + rh * 0.65, 1.3, 0.85, 0.8);
  for (const sx of [-1, 1]) {
    boule(T, rh * 0.42, PEAU2, sx * rh * 0.34, yh - rh * 0.4, zh + rh * 1.0, 1, 0.9, 0.85);
    for (let k = 0; k < 4; k++) lien(T, [sx * rh * 0.34, yh - rh * (0.25 + 0.12 * k), zh + rh * 1.25], [sx * rh * (0.65 + 0.14 * k), yh - rh * (0.35 + 0.24 * k), zh + rh * 1.4], 0.012, 0.007, 0xfdfdfa, 4);
    boule(T, rh * 0.07, 0x2a2428, sx * rh * 0.14, yh - rh * 0.05, zh + rh * 1.18, 1.3, 1, 0.8);
    oeil(T, sx * rh * 0.62, yh + rh * 0.32, zh + rh * 0.6, rh * 0.17, 0x2a2224, false, LA);
    boule(T, rh * 0.3, LA2, sx * rh * 1.0, yh + rh * 0.3, zh - rh * 0.1, 1, 1, 0.5);
    // la défense : part de la mâchoire, descend, s'incurve vers l'avant et remonte
    const tl = [0.6, 1.0, 1.55][i], bx = sx * rh * 0.5, by = yh - rh * 0.5, bz = zh + rh * 0.85;
    const pts = [[bx, by, bz], [bx + sx * 0.04 * tl, by - 0.28 * tl, bz + 0.05 * tl], [bx + sx * 0.14 * tl, by - 0.46 * tl, bz + 0.26 * tl], [bx + sx * 0.24 * tl, by - 0.36 * tl, bz + 0.58 * tl], [bx + sx * 0.28 * tl, by - 0.06 * tl, bz + 0.78 * tl]];
    const l = lisser(pts, 7);
    for (let k = 0; k < 7; k++) { const m = lien(T, l[k], l[k + 1], (0.085 - 0.055 * k / 7) * (0.7 + 0.3 * tl), (0.085 - 0.055 * (k + 1) / 7) * (0.7 + 0.3 * tl), GLA, 7); m.material = s >= 3 ? matLueur(GLA, 0.35) : matVoile(GLA, 0.88, 0.3); }
  }
  if (s >= 2) for (let k = 0; k < 4 + 2 * i; k++) { const a = (k / (3 + 2 * i) - 0.5) * 2; boule(T, rh * 0.32, k % 2 ? LA : LA2, a * rh * 0.8, yh + rh * (0.78 + 0.1 * (1 - Math.abs(a))), zh - rh * 0.35, 1, 1.1, 1); }      // la houppe laineuse
  if (s >= 3) for (let k = 0; k < 3; k++) pic(T, 0.06, 0.28 - Math.abs(k - 1) * 0.07, GLA, (k - 1) * 0.12, yh + rh * 1.25, zh - rh * 0.4, (k - 1) * 0.3, 1, -0.2, 6).material = matLueur(GLA, 0.35);   // couronne de glace
  const Q = G(g, "queue"); boule(Q, 0.1 + 0.02 * s, LA2, 0, yC + H * 0.1, -L * 0.52, 1, 1.2, 1.2); if (s >= 2) boule(Q, 0.1, LA, 0, yC + H * 0.0, -L * 0.6, 1, 1.2, 1.2);
  marquerTete(g, yh, zh, rh, yC + H * 0.1, L * 0.4, -0.4);
  g.userData.m = { piv: Object.assign(piv, { tete: [0, yC + H * 0.1, L * 0.34], queue: [0, yC + H * 0.1, -L * 0.5] }) };
  return g;
};
ANIM.morsemammouth = animer("quad");

// =====================================================================================================
// LE COLOSSAL (MÉTAL + ÉLECTRIQUE) : Rivetin -> Engrenot -> Titanor -> Colossium (de plus en plus colossal : échelle 0,8 / 0,85 / 1,75 ; épaules en plaques d'acier et d'or, bobines et arcs électriques bleu-blanc). Robot original, mignon et rassurant : gros yeux bleus lumineux, rondeurs,
// acier clair et touches d'orange ; Rivetin roule, Engrenot a deux jambes et des bras-pinces, Titanor de larges épaules et des réacteurs,
// Colossium des plaques dorées et une antenne-couronne.
// =====================================================================================================
// Codeur 312 : acier du Colossal plus riche (reflet net : specular + shininess ; l'or brille plus fort ; une très légère lueur propre empêche les ombres de virer au noir). Partagé, un matériau par couleur.
const _ACIER = new Map();
function matAcier(c) {
  let m = _ACIER.get(c);
  if (!m) {
    const or = c === 0xe6b73c || c === 0xf8d870 || c === 0xffaa44 || c === 0xf08a24;
    m = new THREE.MeshPhongMaterial({ color: c, specular: or ? 0xfff0b8 : 0xa9c0dc, shininess: or ? 160 : 115, emissive: or ? 0x1c1300 : 0x060c16 });
    _ACIER.set(c, m);
  }
  return m;
}
FORMES.robot = (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, i = s - 1;
  const ST = 0x74849a, ST2 = 0x46546a, SOM = 0x1b2636, OR = 0xf08a24, OR2 = 0xffaa44, GO = 0xe6b73c, GO2 = 0xf8d870, BLE = 0x38b0ff, BLA = 0xf4f8fc;
  const piv = {};
  let _GBX = null; const GB = () => _GBX || (_GBX = (() => { const q = new THREE.BoxGeometry(1, 1, 1); q.userData.partage = true; return q; })());
  const metal = (m, br = true) => { if (br) m.material = _mat(m.material.color.getHex(), true); return m; };
  // un visage sévère : visière étroite et horizontale qui luit bleu-blanc, arcade en plaque, pas de bouche
  const visage = (T, hy, hz, rh, ek) => {
    boule(T, rh * 0.9, SOM, 0, hy, hz + rh * 0.5, 1.02, 0.42, 0.6, true);
    boule(T, rh * 0.95, ST2, 0, hy + rh * 0.34, hz + rh * 0.5, 1.05, 0.26, 0.7, true).rotation.x = 0.35;
    lueur(T, rh * 0.5, 0xcfeeff, 0, hy, hz + rh * 1.0, 1, 0.14, 0.3, 1.0);
    lueur(T, rh * 0.22, 0xffffff, 0, hy, hz + rh * 1.04, 1, 0.14, 0.3, 1.0);
  };
  {
    // ENGRENOT / TITANOR / COLOSSIUM : sur deux jambes, de plus en plus colossaux (K = échelle du stade) ; métal et électricité
    const K = [1.56, 1.27, 1.19, 5.0][i]   /* Codeur 304 : 2 x plus imposants */, wk = [0, 0.8, 1.0, 1.18][i];
    const EL = 0xcfeeff, EL2 = 0x4ab8ff;
    const cP = ST, cP2 = s >= 3 ? ST2 : ST;
    // aides à l'échelle K (toutes les cotes ci-dessous sont à l'échelle 1)
    const sb = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1, br = true) => boule(p, r * K, c, x * K, y * K, z * K, sx, sy, sz, br);
    const sl = (p, a, b, r1, r2, c, f = 8) => lien(p, a.map(v => v * K), b.map(v => v * K), r1 * K, r2 * K, c, f);
    // matériaux lumineux PROPRES à ce robot (ils pulsent : robotMaj) ; les autres lueurs restent partagées
    const PMAT = new Map();
    const PM = (c, k) => { let m = PMAT.get(c); if (!m) { m = new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: k || 0.8, shininess: 60 }); PMAT.set(c, m); } return m; };
    const EL3 = 0x7fd0ff;
    const pulse = c => c === EL || c === EL2 || c === EL3;
    const su = (p, r, c, x, y, z, sx, sy, sz, kk) => { const m = lueur(p, r * K, c, x * K, y * K, z * K, sx, sy, sz, kk); if (pulse(c)) m.material = PM(c, 0.9); return m; };
    const st2 = (p, r1, r2, h, c, x, y, z, rx, rz, ry) => tube(p, r1 * K, r2 * K, h * K, c, x * K, y * K, z * K, rx, rz, ry);
    const sa = (p, r, ep, c, x, y, z, rx, rz, glow) => { const m = anneau(p, r * K, ep * K, c, x * K, y * K, z * K, rx, rz, true); if (glow) m.material = pulse(c) ? PM(c, 0.9) : matLueur(c, 0.8); return m; };
    // des blocs anguleux : acier sombre ; liseré d'or
    const bxx = (p, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      const m = _m(GB(), c, true); m.material = matAcier(c); m.scale.set(w * K, h * K, d * K); m.position.set(x * K, y * K, z * K); m.rotation.set(rx, ry, rz); p.add(m); return m;
    };
    const brd = (p, x, y, z, w, d, rz = 0) => bxx(p, GO, x, y, z, w, 0.055, d, 0, 0, rz);
    // Codeur 373 : cylindre d'acier (membre rond) et liseré d'or en anneau ovale (à plat), pour arrondir Colossium
    const cyl = (p, r1, r2, h, c, x, y, z) => { const m = tube(p, r1 * K, r2 * K, h * K, c, x * K, y * K, z * K, 0, 0, 0); m.material = matAcier(c); return m; };
    const ova = (p, rx, rz, ep, x, y, z) => { const m = anneau(p, 1 * K, ep * K, GO, x * K, y * K, z * K, 0, 0, true); m.scale.set(rx, rz, 1); return m; };
    // Codeur 369 : une pièce arrondie (ellipsoïde) en acier brillant, à l'échelle K
    const sph = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = boule(p, r * K, c, x * K, y * K, z * K, sx, sy, sz); m.material = matAcier(c); return m; };
    // un arc électrique ANIMÉ : une ligne brisée bleu-blanc qui change à chaque instant (robotMaj redessine les segments)
    const ARCS = [], PIST = [], SPK = [];
    const arc = (p, a, b, seed, amp, n = 4, ep = 0.028) => {
      const meshes = [];
      for (let j = 0; j < n; j++) { const m = _m(GA(), j % 2 ? EL : 0xffffff, false); m.material = matLueur(j % 2 ? EL : 0xffffff, 0.95); m.castShadow = false; p.add(m); meshes.push(m); }
      ARCS.push({ A: a.map(v => v * K), B: b.map(v => v * K), meshes, seed, amp: amp * K, ep: ep * K * 0.6 });
    };
    const hh = x => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const TA = new THREE.Vector3(), TB = new THREE.Vector3(), TD = new THREE.Vector3();
    g.userData.robotMaj = t => {
      const chg = g.userData.robotCharge || 0, rate = g.userData.robotRate || 1;
      for (const R of ARCS) {
        const bk = Math.floor(t * 13 + R.seed * 3.1), n = R.meshes.length, vis = hh(bk * 1.37 + R.seed) > 0.16 * (1 - chg), ampc = 1 + chg * 1.6;
        TA.set(R.A[0], R.A[1], R.A[2]);
        for (let j = 1; j <= n; j++) {
          const m = R.meshes[j - 1], u = j / n, e = j < n ? 1 : 0;
          const fx = e * R.amp * ampc * (hh(bk * 1.7 + j * 7.3 + R.seed * 12.9) * 2 - 1), fy = e * R.amp * ampc * (hh(bk * 2.3 + j * 3.7 + R.seed * 5.1) * 2 - 1), fz = e * R.amp * ampc * 0.6 * (hh(bk * 0.9 + j * 5.1 + R.seed) * 2 - 1);
          TB.set(R.A[0] + (R.B[0] - R.A[0]) * u + fx, R.A[1] + (R.B[1] - R.A[1]) * u + fy, R.A[2] + (R.B[2] - R.A[2]) * u + fz);
          TD.subVectors(TB, TA); const len = TD.length() || 0.001;
          m.visible = vis; m.position.set((TA.x + TB.x) / 2, (TA.y + TB.y) / 2, (TA.z + TB.z) / 2);
          m.scale.set(R.ep * (0.8 + hh(bk + j + R.seed) * 0.6), len, R.ep * (0.8 + hh(bk + j * 2 + R.seed) * 0.6));
          m.quaternion.setFromUnitVectors(_Y, TD.multiplyScalar(1 / len)); TA.copy(TB);
        }
      }
            let kk = 0; for (const m of PMAT.values()) m.emissiveIntensity = (0.4 + 0.8 * (0.55 + 0.45 * Math.sin(t * (3.2 + 2.5 * rate * chg + 1.2 * (rate - 1)) + (kk++) * 1.3))) * (1 + 2.4 * chg);
      if (g.userData.robotTourne) for (const r of g.userData.robotTourne) r.rotation.z = t * (1.6 + 4 * chg);
      // Codeur 312 : pistons qui coulissent (petits à l'arrêt, plus nets en marche) et étincelles dorées qui montent des bobines
      for (const P of PIST) { const off = Math.sin(t * 1.9 * rate + P.ph) * P.amp * (0.5 + 0.5 * Math.min(rate, 2)); P.m.position.y += off - P.last; P.last = off; }
      for (let j = 0; j < SPK.length; j++) {
        const S = SPK[j], ph = t * 0.95 * rate + j * 0.37, cyc = ph - Math.floor(ph), on = hh(Math.floor(ph) * 3.7 + j * 1.9) > (chg > 0.3 ? 0.1 : 0.5), m = S.m;
        if (!on || cyc > 0.7) { m.visible = false; continue; }
        const q = cyc / 0.7, ox = S.dx * q, oy = (q * 1.5 - 1.1 * q * q) * S.up, oz = S.dz * q;
        m.visible = true; m.position.x += ox - S.lx; m.position.y += oy - S.ly; m.position.z += oz - S.lz; S.lx = ox; S.ly = oy; S.lz = oz;
        m.scale.setScalar(S.s * (1 - q * 0.8));
      }
    };
    // la tête : casque biseauté (pan incliné + arête dorée), grande visière lumineuse qui entoure les côtés (visible de profil)
    const SOM2 = 0x1b2636, DKc = 0x4c5a6e, DKc2 = 0x36424f;
    const casque = (T, hy, hz, w, h, d, big) => {
      bxx(T, DKc, 0, hy, hz, w, h, d);
      bxx(T, DKc2, 0, hy + h * 0.47, hz + d * 0.02, w * 0.94, h * 0.2, d * 0.96, 0.42);
      bxx(T, GO, 0, hy + h * 0.6, hz - d * 0.04, w * 0.1, h * 0.24, d * 0.86, 0, 0, Math.PI / 4);
      bxx(T, DKc2, 0, hy - h * 0.4, hz + d * 0.34, w * 0.66, h * 0.22, d * 0.36, -0.35);
      bxx(T, SOM2, 0, hy + h * 0.02, hz + d * 0.5, w * 0.96, h * 0.5, 0.07);
      { const v = bxx(T, EL3, 0, hy + h * 0.02, hz + d * 0.53, w * 0.86, h * 0.34 * big, 0.06); v.material = PM(EL3, 0.8); v.castShadow = false;
        const l = bxx(T, 0xffffff, 0, hy + h * 0.02, hz + d * 0.56, w * 0.62, h * 0.07, 0.04); l.material = matLueur(0xffffff, 1); }
      for (const sx of [-1, 1]) {
        bxx(T, DKc2, sx * w * 0.5, hy + h * 0.04, hz + d * 0.05, w * 0.1, h * 0.82, d * 0.86, 0, 0, sx * 0.14);
        { const v = bxx(T, EL3, sx * (w * 0.5 + 0.05), hy + h * 0.04, hz + d * 0.2, 0.05, h * 0.34 * big, d * 0.5); v.material = PM(EL3, 0.8); v.castShadow = false; }
        bxx(T, GO, sx * w * 0.55, hy - h * 0.2, hz - d * 0.18, w * 0.08, h * 0.38, d * 0.3);
      }
    };
    const hipY = 0.5, yT = 0.98;
    if (s === 3) {
      // TITANOR : géant de métal à la silhouette en V nette ; plaques anguleuses (boîtes) acier sombre bordées d'or
      const DK = 0x4c5a6e, DK2 = 0x36424f, R4 = s === 4;
      const bx = (p, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
        const m = _m(GB(), c, true); m.material = matAcier(c); m.scale.set(w * K, h * K, d * K); m.position.set(x * K, y * K, z * K); m.rotation.set(rx, ry, rz); p.add(m); return m;
      };
      const bord = (p, x, y, z, w, d, rz = 0) => bx(p, GO, x, y, z, w, 0.055, d, 0, 0, rz);        // un liseré d'or
      // les jambes : larges et solides
      for (const sx of [-1, 1]) {
        const P = G(g, "patteAr" + cote(sx)), x = sx * 0.4;
        bx(P, DK2, x, 0.93, 0, 0.5, 0.3, 0.5);
        bx(P, DK, x, 0.68, 0.02, 0.46, 0.42, 0.5);
        bx(P, GO, x, 0.47, 0.12, 0.4, 0.1, 0.34);                                              // le genou doré
        bx(P, DK, x, 0.3, 0.04, 0.42, 0.34, 0.46);
        bx(P, DK2, x, 0.09, 0.14, 0.58, 0.2, 0.86);                                            // le grand pied
        bx(P, GO, x, 0.09, 0.58, 0.5, 0.14, 0.1);
        sa(P, 0.27, 0.025, EL2, x, 0.62, 0.0, 0, 0, true);
        piv["patteAr" + cote(sx)] = [x * K, 0.93 * K, 0];
      }
      // le tronc : bassin, taille étroite, torse haut et large, ligne d'épaules ; plaque de poitrail bordée d'or
      bx(g, DK2, 0, 1.12, 0, 0.9, 0.22, 0.6);
      bx(g, DK2, 0, 1.42, 0, 0.62, 0.45, 0.52);
      bx(g, GO, 0, 1.2, 0.0, 0.94, 0.08, 0.64);
      bx(g, DK, 0, 1.98, 0.04, 1.5, 0.95, 0.82, 0, 0, 0);
      bx(g, DK, 0, 2.5, 0.06, 1.95, 0.26, 0.84);
      bord(g, 0, 2.64, 0.06, 1.97, 0.86);
      bx(g, GO, 0, 1.98, 0.43, 1.22, 0.72, 0.06);
      bx(g, DK2, 0, 1.98, 0.46, 1.12, 0.62, 0.06);
      su(g, 0.14, EL2, 0, 2.0, 0.52, 1, 1, 0.5, 1);
      sa(g, 0.22, 0.03, EL, 0, 2.0, 0.52, 0, 0, true).rotation.set(0, 0, 0);
      if (R4) for (let d = 0; d < 2; d++) { bx(g, GO, 0, 1.58 - 0.2 * d, 0.34, 0.86 - 0.2 * d, 0.16, 0.08); bx(g, DK2, 0, 1.58 - 0.2 * d, 0.37, 0.78 - 0.2 * d, 0.12, 0.08); }
      // les bras : épaulières massives en blocs qui tombent sur le bras, bras épais, coude, avant-bras à anneaux, poing carré lourd
      for (const sx of [-1, 1]) {
        const A = G(g, "patteAv" + cote(sx)), ax = sx * 1.12;
        const b1 = bx(A, DK, sx * 1.0, 2.5, 0.04, 0.72, 0.5, 0.86, 0, 0, sx * -0.28);               // l'épaulière haute
        bord(A, sx * 1.0, 2.76, 0.04, 0.74, 0.9, sx * -0.28);
        bx(A, DK2, sx * 1.22, 2.2, 0.04, 0.62, 0.34, 0.8, 0, 0, sx * -0.18);                         // la seconde plaque, qui tombe sur le bras
        bord(A, sx * 1.22, 2.38, 0.04, 0.64, 0.84, sx * -0.18);
        if (R4) { bx(A, DK, sx * 1.34, 1.94, 0.04, 0.52, 0.26, 0.72, 0, 0, sx * -0.1); bord(A, sx * 1.34, 2.08, 0.04, 0.54, 0.76, sx * -0.1); bx(A, GO, sx * 0.94, 2.82, 0.04, 0.44, 0.1, 0.5, 0, 0, sx * -0.28); }
        for (let d = 0; d < (R4 ? 3 : 2); d++) sa(A, 0.1 + 0.015 * d, 0.025, EL2, sx * (0.95 + 0.04 * d), 2.88 + 0.08 * d, 0.04, 0, 0, true);   // la bobine sur l'épaule
        bx(A, DK2, ax + sx * 0.12, 1.6, 0.08, 0.34, 0.6, 0.38);                                    // le bras
        sb(A, 0.17, GO, ax + sx * 0.13, 1.28, 0.1);
        bx(A, DK, ax + sx * 0.14, 0.98, 0.16, 0.42, 0.6, 0.44);                                    // l'avant-bras
        for (let d = 0; d < (R4 ? 3 : 2); d++) sa(A, 0.26, 0.028, d % 2 ? EL : EL2, ax + sx * 0.14, 0.8 + 0.2 * d, 0.16, 0, 0, true);
        const fx = ax + sx * 0.16, fy = 0.46, fz = 0.26;
        bx(A, DK2, fx, fy, fz, 0.6, 0.5, 0.58);                                                     // le poing carré
        bx(A, GO, fx, fy + 0.18, fz + 0.18, 0.62, 0.12, 0.3);
        for (let d = 0; d < 4; d++) su(A, 0.045, EL2, fx + (d - 1.5) * 0.14, fy - 0.1, fz + 0.31, 1, 1, 0.5, 1);
        sa(A, 0.38, 0.04, EL, fx, fy, fz, 0, 0, true);
        for (let d = 0; d < (R4 ? 3 : 2); d++) arc(A, [fx + sx * 0.1, fy + 0.1, fz], [fx + sx * (0.45 + 0.12 * d), fy + 0.3 - 0.3 * d, fz + 0.2 + 0.1 * d], d + sx * 3 + 4, 0.1, 4, 0.03);
        piv["patteAv" + cote(sx)] = [sx * 1.0 * K, 2.4 * K, 0];
      }
      // la tête : petite, enfoncée entre les épaules, visière luisante
      const T = G(g, "tete"), rh = 0.3, hy = 3.0, hz = 0.24;
      bx(T, DK2, 0, 2.72, 0.14, 0.4, 0.34, 0.4);
      casque(T, hy, hz, 0.8, 0.58, 0.68, 1.1);
      if (!R4) for (const sx of [-1, 1]) { sl(T, [sx * 0.15, hy + 0.2, hz - 0.05], [sx * 0.2, hy + 0.62, hz - 0.1], 0.025, 0.02, ST2, 6); su(T, 0.04, EL2, sx * 0.2, hy + 0.65, hz - 0.1, 1, 0.6, 1, 1); }
      if (!R4) arc(T, [-0.2, hy + 0.65, hz - 0.1], [0.2, hy + 0.65, hz - 0.1], 7, 0.08, 4, 0.03);
      if (R4) {                                                                                  // la couronne d'antennes qui crépitent
        const tops = [];
        for (let d = 0; d < 7; d++) {
          const a = (d / 6 - 0.5) * Math.PI * 1.2, cx = Math.sin(a) * 0.36, hh = 0.5 + 0.2 * Math.cos(a * 1.5), cz = hz - 0.12 - (1 - Math.cos(a)) * 0.12;
          sl(T, [cx, hy + 0.2, cz], [cx * 1.1, hy + 0.2 + hh, cz], 0.026, 0.02, GO, 6);
          su(T, 0.045, EL2, cx * 1.1, hy + 0.22 + hh, cz, 1, 1, 1, 1); tops.push([cx * 1.1, hy + 0.22 + hh, cz]);
        }
        for (let d = 0; d < 6; d++) arc(T, tops[d], tops[d + 1], d + 11, 0.07, 3, 0.03);
        sl(T, [0, hy + 0.2, hz - 0.2], [0, hy + 1.2, hz - 0.2], 0.035, 0.025, GO, 6);
        su(T, 0.07, EL, 0, hy + 1.24, hz - 0.2, 1, 1, 1, 1);
        for (let d = 0; d < 4; d++) arc(T, [0, hy + 1.24, hz - 0.2], [(d < 2 ? -1 : 1) * (0.4 + 0.2 * (d % 2)), hy + 1.1 + 0.3 * (d % 2), hz - 0.15], d + 21, 0.1, 4, 0.03);
      }
      piv.tete = [0, 2.7 * K, 0.1 * K];
      // les turbines dans le dos : disques lumineux bordés d'or, jets bleus, vapeur
      for (const sx of [-1, 1]) {
        const x = sx * (R4 ? 0.62 : 0.5), y = 2.0, z = -0.6, rr = R4 ? 0.36 : 0.3;
        st2(g, rr, rr, 0.16, DK2, x, y, z, Math.PI / 2, 0);
        sa(g, rr, 0.04, GO, x, y, z - 0.09, Math.PI / 2, 0, false);
        su(g, rr * 0.6, EL2, x, y, z - 0.09, 1, 1, 0.35, 1);
        pointe(g, 0.12 * K, (R4 ? 0.55 : 0.35) * K, EL2, x * K, (y - 0.7) * K, z * K, Math.PI, 0, 0, 8).material = matLueur(EL2, 0.7);
        for (let d = 0; d < (R4 ? 2 : 1); d++) voile(g, 0.14 * K, 0xe8f4ff, (x + sx * 0.1 * d) * K, (y + 0.7 + 0.25 * d) * K, (z - 0.05) * K, 1, 1, 1, 0.4, 0.3);
      }
      if (R4) for (const sx of [-1, 1]) arc(g, [sx * 1.0, 2.95, 0], [sx * 0.3, 3.3, 0.1], sx + 40, 0.12, 4, 0.035);
      marquerTete(g, hy * K, hz * K, rh * K, 2.3 * K, 0, -0.3);
    } else if (s === 4) {
      // COLOSSIUM : un colosse d'acier sombre et d'or (échelle 3,5) : épaules en trois étages, torse énorme, turbines qui luisent dans le dos,
      // couronne d'antennes qui crépite, arcs électriques animés (robotMaj), grande ombre au sol
      const DK = 0x4c5a6e, DK2 = 0x36424f, DK3 = 0x2a3442;
      { const o = boule(g, 1.45 * K, 0x0b1018, 0, 0.012 * K, 0.1 * K, 1, 0.004, 0.8); o.material = matVoile(0x0b1018, 0.4, 0); o.userData.fixe = true; o.castShadow = false; o.receiveShadow = false; }
      for (const sx of [-1, 1]) {                                                                // les jambes : piliers larges, genoux d'or, ailerons
        const P = G(g, "patteAr" + cote(sx)), x = sx * 0.8;
        sph(P, 1, DK3, x, 1.6, 0, 0.46, 0.2, 0.42);                                          // la hanche : un galet
        ova(P, 0.4, 0.38, 0.03, x, 1.74, 0);
        cyl(P, 0.43, 0.4, 0.62, DK, x, 1.28, 0.03);                                          // la cuisse : un pilier rond
        sph(P, 1, DK2, x, 1.28, 0.36, 0.2, 0.22, 0.1);
        sph(P, 1, GO, x, 0.92, 0.2, 0.32, 0.12, 0.28);                                       // le genou d'or, bombé
        cyl(P, 0.38, 0.42, 0.74, DK, x, 0.5, 0.04);                                          // le mollet : un pilier rond
        sph(P, 1, DK3, x, 0.15, 0.22, 0.52, 0.15, 0.56);                                     // le pied : une grosse pantoufle ronde
        sph(P, 1, GO, x, 0.12, 0.74, 0.3, 0.08, 0.08);
        sa(P, 0.32, 0.03, EL2, x, 1.28, 0.0, 0, 0, true);
        sa(P, 0.3, 0.03, EL, x, 0.3, 0.04, 0, 0, true);
        sa(P, 0.3, 0.03, EL2, x, 0.7, 0.04, 0, 0, true);
        piv["patteAr" + cote(sx)] = [x * K, 1.6 * K, 0];
      }
      // le tronc : bassin, taille, côtes dorées, torse énorme, ligne d'épaules, plaque de poitrail, chevrons
      sph(g, 1, DK3, 0, 1.18, 0, 0.98, 0.22, 0.44); ova(g, 0.9, 0.4, 0.03, 0, 1.3, 0);      // Codeur 373 : le bassin, un galet rond
      sph(g, 1, DK2, 0, 1.6, 0, 0.5, 0.34, 0.36);                                              // la taille : ronde
      for (let d = 0; d < 3; d++) bxx(g, GO, 0, 1.44 + 0.16 * d, 0.33, 0.7 - 0.08 * d, 0.05, 0.05);
      sph(g, 1, DK, 0, 2.3, 0.02, 1.5, 0.78, 0.5);                                              // le torse : un gros ventre de ballon d'acier
      sph(g, 1, DK2, 0, 2.95, 0.04, 1.5, 0.2, 0.5);                                              // l'encolure d'épaules, arrondie
      ova(g, 1.46, 0.46, 0.035, 0, 3.12, 0.04);
      sph(g, 1, GO, 0, 2.25, 0.5, 0.95, 0.6, 0.12); sph(g, 1, DK2, 0, 2.25, 0.54, 0.88, 0.54, 0.1);   // la plaque ronde du poitrail
      su(g, 0.26, EL2, 0, 2.25, 0.7, 1, 1, 0.5, 1);
      sa(g, 0.4, 0.045, EL, 0, 2.25, 0.7, 0, 0, true).rotation.set(0, 0, 0);
      sa(g, 0.56, 0.028, EL2, 0, 2.25, 0.68, 0, 0, true).rotation.set(0, 0, 0);
      // le dos : sac d'acier, deux grosses turbines qui luisent, jets, tuyaux et vapeur
      bxx(g, DK2, 0, 2.4, -0.66, 1.5, 1.1, 0.34); brd(g, 0, 2.97, -0.66, 1.52, 0.36);
      g.userData.robotTourne = [];
      for (const sx of [-1, 1]) {
        const x = sx * 0.72, y = 2.4, z = -0.92;
        st2(g, 0.52, 0.52, 0.22, DK3, x, y, z, Math.PI / 2, 0);
        sa(g, 0.52, 0.055, GO, x, y, z - 0.12, Math.PI / 2, 0, false);
        su(g, 0.34, EL2, x, y, z - 0.14, 1, 1, 0.3, 1);
        sa(g, 0.28, 0.035, EL, x, y, z - 0.16, Math.PI / 2, 0, true);
        for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3; const b = bxx(g, EL === 0 ? DK : 0x9fdcff, x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, z - 0.15, 0.05, 0.3, 0.04, 0, 0, a + Math.PI / 2); b.material = matLueur(0x9fdcff, 0.9); b.castShadow = false; }
        pointe(g, 0.18 * K, 0.9 * K, EL2, x * K, (y - 1.05) * K, z * K, Math.PI, 0, 0, 8).material = PM(EL2, 0.9);
        pointe(g, 0.1 * K, 0.6 * K, 0xffffff, x * K, (y - 0.95) * K, z * K, Math.PI, 0, 0, 6).material = matLueur(0xffffff, 1);
        st2(g, 0.09, 0.11, 1.0, GO, sx * 1.12, y + 0.55, z + 0.1, 0, 0);
        for (let d = 0; d < 3; d++) voile(g, (0.2 + 0.05 * d) * K, 0xe8f4ff, (sx * 1.12 + sx * 0.05 * d) * K, (y + 1.2 + 0.4 * d) * K, (z + 0.05) * K, 1, 1, 1, 0.34 - 0.07 * d, 0.3);
        arc(g, [x, y - 0.9, z], [x * 0.8, y - 1.5, z - 0.2], 60 + sx, 0.08, 3, 0.04);   // (déjà à la hauteur finale : le décalage DY ne touche pas les arcs)
      }
      // les bras : épaulières en trois étages bordés d'or, pic doré, bobines, bras, coude d'or, avant-bras cerclé, poing lourd + arcs
      for (const sx of [-1, 1]) {
        const A = G(g, "patteAv" + cote(sx));
        // Codeur 369 : épaulières en dômes arrondis (trois étages), liseré d'or en anneau (avant : trois boîtes empilées)
        sph(A, 0.74, DK, sx * 1.7, 3.0, 0.04, 1.0, 0.62, 0.85).rotation.z = sx * -0.25;
        sph(A, 0.6, DK2, sx * 2.05, 2.56, 0.04, 1.0, 0.62, 0.9).rotation.z = sx * -0.2;
        sph(A, 0.5, DK, sx * 2.3, 2.14, 0.04, 1.0, 0.62, 0.95).rotation.z = sx * -0.12;
        sa(A, 0.6, 0.04, GO, sx * 1.62, 3.0, 0.04, Math.PI / 2, sx * -0.25, false);
        sa(A, 0.5, 0.035, GO, sx * 1.97, 2.6, 0.04, Math.PI / 2, sx * -0.2, false);
        bxx(A, GO, sx * 1.65, 3.42, 0.04, 0.5, 0.12, 0.62, 0, 0, sx * -0.25);
        pointe(A, 0.17 * K, 0.8 * K, GO, sx * 1.6 * K, 3.5 * K, 0.04 * K, 0, sx * -0.2, 0, 5);
        for (let d = 0; d < 4; d++) sa(A, 0.17 + 0.02 * d, 0.03, EL2, sx * (1.5 + 0.04 * d), 3.34 + 0.1 * d, 0.04, 0, 0, true);
        st2(A, 0.33, 0.29, 0.95, DK2, sx * 2.15, 1.85, 0.06, 0, 0);                                  // l'avant-bras : un gros cylindre
        sb(A, 0.3, GO, sx * 2.15, 1.34, 0.08);
        sph(A, 0.5, DK, sx * 2.17, 0.98, 0.14, 1.0, 0.9, 1.0);                                       // le poignet rond
        for (let d = 0; d < 3; d++) sa(A, 0.47, 0.03, d % 2 ? EL : EL2, sx * 2.17, 0.7 + 0.22 * d, 0.14, 0, 0, true);
        const fx = sx * 2.2, fy = 0.46, fz = 0.28;
        sph(A, 1, DK2, fx, fy, fz, 0.58, 0.4, 0.54);                                              // Codeur 373 : le poing rond
        sph(A, 1, GO, fx, fy + 0.3, fz + 0.2, 0.52, 0.07, 0.24);
        for (let d = 0; d < 4; d++) su(A, 0.055, EL2, fx + (d - 1.5) * 0.2, fy - 0.12, fz + 0.5, 1, 1, 0.5, 1);
        sa(A, 0.66, 0.045, EL, fx, fy, fz, 0, 0, true);
        for (let d = 0; d < 5; d++) arc(A, [fx + sx * 0.1, fy + 0.15, fz + 0.1], [fx + sx * (0.42 + 0.08 * d), fy + 0.45 - 0.25 * d, fz + 0.3 + 0.1 * d], d + sx * 3 + 4, 0.1, 4, 0.05);
        piv["patteAv" + cote(sx)] = [sx * 1.7 * K, 2.9 * K, 0];
      }
      // la tête : casque biseauté, grande visière ; la couronne d'antennes qui crépite et le halo qui tourne
      const T = G(g, "tete"), hy = 3.55, hz = 0.2, by = hy + 0.62;
      bxx(T, DK3, 0, 3.2, 0.1, 0.64, 0.4, 0.58);
      // Codeur 369 : un VRAI VISAGE doux : tête ronde d'acier, écran sombre ovale, gros yeux bleus lumineux (anneau clair, iris, pupille, deux reflets),
      // paupières d'acier, petits sourcils dorés, sourire lumineux, joues orangées, oreilles-haut-parleurs dorées (pas de rouge, pas d'arme)
      const F = new THREE.Group(); F.position.set(0, hy * K, (hz - 0.02) * K); F.scale.setScalar(1.4); T.add(F);   // la tête est agrandie de 40 % (un gros colosse a une grosse tête mignonne)
      const FY = hy, FZ = hz - 0.02;
      sph(F, 0.62, 0x7e90aa, 0, 0, 0, 1.0, 0.8, 0.98);
      sph(F, 0.52, 0x16233a, 0, -0.02, 0.5, 1.0, 0.64, 0.36);                              // l'écran du visage
      for (const sx of [-1, 1]) {
        const ex = sx * 0.25, ey = 0.04, ez = 0.63;
        su(F, 0.16, 0xeaf6ff, ex, ey, ez, 1, 1.08, 0.42, 0.6);                                       // le blanc de l'œil, doux
        su(F, 0.115, EL2, ex, ey - 0.005, ez + 0.05, 1, 1.05, 0.4, 1);                                // l'iris bleu
        sb(F, 0.058, 0x0a1830, ex, ey - 0.01, ez + 0.085, 1, 1.1, 0.4);                              // la pupille
        su(F, 0.036, 0xffffff, ex + 0.05, ey + 0.065, ez + 0.1, 1, 1, 0.5, 1);                        // le gros reflet
        su(F, 0.018, 0xffffff, ex - 0.045, ey - 0.055, ez + 0.1, 1, 1, 0.5, 1);                       // le petit reflet
        sph(F, 0.17, 0x5a6a82, ex, ey + 0.16, ez - 0.02, 1.05, 0.2, 0.6).rotation.z = 0;          // la paupière du haut (fine : regard grand ouvert)
        { const sb2 = sph(F, 0.15, GO, sx * 0.23, 0.38, ez - 0.1, 1.0, 0.16, 0.3); sb2.rotation.z = -sx * 0.02;            // Codeur 373 : le sourcil, arqué, bout intérieur levé (air tendre et fier)
          const sb3 = sph(F, 0.1, GO, sx * 0.35, 0.355, ez - 0.1, 1.0, 0.16, 0.3); sb3.rotation.z = -sx * 0.32; }             // le sourcil doré, doux et un peu levé au bout
        su(F, 0.055, 0xffa860, sx * 0.4, -0.13, ez - 0.1, 1, 0.7, 0.3, 0.5);                    // la joue qui rosit (orange doux)
        st2(F, 0.1, 0.1, 0.12, GO, sx * 0.6, -0.02, 0, 0, Math.PI / 2);                // l'oreille : un petit haut-parleur doré
        su(F, 0.055, EL, sx * 0.67, -0.02, 0, 0.4, 1, 1, 1);
      }
      for (let d = -2; d < 2; d++) { const q = x => [x * 0.075, -0.21 + 0.0042 * x * x * 2.2, 0.655]; sl(F, q(d), q(d + 1), 0.017, 0.017, 0xcfeeff, 5).material = matLueur(0xcfeeff, 0.9); }   // le sourire : un trait lumineux qui remonte aux coins
      bxx(T, GO, 0, by - 0.02, hz - 0.1, 1.06, 0.08, 0.9);
      const tops = [];
      for (let d = 0; d < 9; d++) {
        const a = (d / 8 - 0.5) * Math.PI * 1.3, cx = Math.sin(a) * 0.5, hgt = 0.45 + 0.25 * Math.cos(a * 1.4), cz = hz - 0.12 - (1 - Math.cos(a)) * 0.16;
        sl(T, [cx, by, cz], [cx * 1.35, by + hgt, cz], 0.032, 0.022, GO, 6);
        su(T, 0.065, EL2, cx * 1.35, by + hgt + 0.03, cz, 1, 1, 1, 1); tops.push([cx * 1.35, by + hgt + 0.03, cz]);
      }
      for (let d = 0; d < 8; d++) arc(T, tops[d], tops[d + 1], d + 11, 0.1, 3, 0.035);
      const my = by + 0.85;
      sl(T, [0, by, hz - 0.2], [0, my, hz - 0.2], 0.055, 0.03, GO, 6);
      su(T, 0.14, EL, 0, my + 0.04, hz - 0.2, 1, 1, 1, 1);
      su(T, 0.07, 0xffffff, 0, my + 0.04, hz - 0.2, 1, 1, 1, 1);
      { const h = sa(T, 0.5, 0.028, EL2, 0, by + 0.55, hz - 0.2, 0, 0, true); g.userData.robotTourne.push(h); }
      for (let d = 0; d < 4; d++) arc(T, [0, my + 0.04, hz - 0.2], [(d < 2 ? -1 : 1) * (0.35 + 0.15 * (d % 2)), my - 0.1 + 0.25 * (d % 2), hz - 0.1], d + 21, 0.08, 4, 0.04);
      for (const sx of [-1, 1]) {
        arc(T, [sx * 0.65, by + 0.6, hz - 0.12], [sx * 1.7, 3.5, 0.1], sx + 40, 0.22, 5, 0.04);
        arc(T, [sx * 0.65, by + 0.6, hz - 0.12], [sx * 1.5, 3.4, 0.2], sx + 44, 0.16, 4, 0.035);
      }
      // les jambes sont longues : tout ce qui est au-dessus des hanches est monté de DY (le tronc, le dos, les bras, la tête)
      const DY = 0.6;
      for (const ch of g.children) if (!ch.userData.fixe && !(ch.userData.p || "").startsWith("patteAr")) ch.position.y += DY * K;
      piv["patteAv" + "G"][1] += DY * K; piv["patteAv" + "D"][1] += DY * K;
      piv.tete = [0, (3.2 + DY) * K, 0.1 * K];
      marquerTete(g, (hy + DY) * K, hz * K, 0.5 * K, (3.0 + DY) * K, 0, -0.3);
    } else {
      // RIVETIN / ENGRENOT : même style que Titanor (blocs anguleux acier sombre bordés d'or, œil-noyau bleu, visière, bandes bleues, antenne à étincelle)
      const DK = 0x4c5a6e, DK2 = 0x36424f, EL = 0xcfeeff, EL2 = 0x4ab8ff, E2 = s === 2;
      const bx = (p, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
        const m = _m(GB(), c, true); m.material = matAcier(c); m.scale.set(w * K, h * K, d * K); m.position.set(x * K, y * K, z * K); m.rotation.set(rx, ry, rz); p.add(m); return m;
      };
      const bord = (p, x, y, z, w, d, rz = 0) => bx(p, GO, x, y, z, w, 0.055, d, 0, 0, rz);
      const yb = E2 ? 1.5 : 0.78, ws = E2 ? 1.2 : 1.0;                                    // hauteur et largeur du tronc
      const lg = E2 ? 0.95 : 0.55;                                                          // hauteur des hanches
      // les jambes : courtes et larges (Rivetin), un peu plus longues (Engrenot)
      for (const sx of [-1, 1]) {
        const P = G(g, "patteAr" + cote(sx)), x = sx * (E2 ? 0.34 : 0.3);
        bx(P, DK, x, lg * 0.55, 0.02, E2 ? 0.42 : 0.42, lg * 0.7, 0.44);
        bx(P, GO, x, lg * 0.5, 0.2, 0.34, 0.08, 0.1);
        sa(P, E2 ? 0.25 : 0.25, 0.025, EL2, x, lg * 0.32, 0.02, 0, 0, true);
        bx(P, DK2, x, 0.09, 0.14, 0.5, 0.18, 0.74);
        bx(P, GO, x, 0.09, 0.52, 0.44, 0.12, 0.08);
        piv["patteAr" + cote(sx)] = [x * K, lg * K, 0];
      }
      // le tronc : bloc trapu ; plaque de poitrail bordée d'or et œil-noyau bleu
      bx(g, DK2, 0, lg + 0.1, 0, 0.8 * ws, 0.2, 0.56);
      bx(g, DK, 0, yb, 0.02, 1.05 * ws, E2 ? 0.9 : 0.62, 0.74);
      bx(g, GO, 0, yb + (E2 ? 0.52 : 0.35), 0.02, 1.08 * ws, 0.06, 0.78);
      bx(g, GO, 0, yb + 0.02, 0.38, 0.68 * ws, E2 ? 0.58 : 0.42, 0.05);
      bx(g, DK2, 0, yb + 0.02, 0.4, 0.6 * ws, E2 ? 0.5 : 0.34, 0.05);
      su(g, E2 ? 0.12 : 0.1, EL2, 0, yb + 0.02, 0.46, 1, 1, 0.5, 1);
      sa(g, E2 ? 0.18 : 0.14, 0.025, EL, 0, yb + 0.02, 0.46, 0, 0, true).rotation.set(0, 0, 0);
      // les épaulières (en blocs), les bras, les poings carrés cerclés de bleu, avec de petits arcs
      for (const sx of [-1, 1]) {
        const A = G(g, "patteAv" + cote(sx)), ax = sx * (0.58 * ws + (E2 ? 0.2 : 0.12)), sy = yb + (E2 ? 0.38 : 0.22);
        bx(A, DK, sx * (0.56 * ws + 0.08), sy + 0.04, 0.03, E2 ? 0.46 : 0.3, E2 ? 0.3 : 0.24, E2 ? 0.62 : 0.5, 0, 0, sx * -0.2);
        bord(A, sx * (0.56 * ws + 0.08), sy + (E2 ? 0.2 : 0.17), 0.03, E2 ? 0.48 : 0.32, E2 ? 0.66 : 0.54, sx * -0.2);
        const hh = E2 ? 0.95 : 0.55;
        bx(A, DK2, ax, sy - hh * 0.4, 0.06, E2 ? 0.28 : 0.22, hh * 0.6, E2 ? 0.3 : 0.26);
        bx(A, DK, ax + sx * 0.02, sy - hh * 0.95, 0.12, E2 ? 0.34 : 0.26, hh * 0.45, E2 ? 0.36 : 0.3);
        sa(A, E2 ? 0.2 : 0.16, 0.022, EL2, ax + sx * 0.02, sy - hh * 0.85, 0.12, 0, 0, true);
        const fx = ax + sx * 0.03, fy = sy - hh * 1.35, fz = 0.2;
        bx(A, DK2, fx, fy, fz, E2 ? 0.44 : 0.36, E2 ? 0.38 : 0.3, E2 ? 0.44 : 0.36);
        bx(A, GO, fx, fy + (E2 ? 0.14 : 0.11), fz + 0.1, E2 ? 0.46 : 0.38, 0.08, 0.2);
        sa(A, E2 ? 0.28 : 0.22, 0.028, EL, fx, fy, fz, 0, 0, true);
        arc(A, [fx + sx * 0.08, fy + 0.1, fz], [fx + sx * (E2 ? 0.4 : 0.3), fy + 0.25, fz + 0.15], 4 + sx, 0.08, 3, 0.028);
        piv["patteAv" + cote(sx)] = [sx * 0.56 * ws * K, sy * K, 0];
      }
      // la tête : petit bloc à visière lumineuse, antenne qui crépite
      const T = G(g, "tete"), rh = E2 ? 0.27 : 0.25, hy = yb + (E2 ? 0.9 : 0.62), hz = 0.08;
      casque(T, hy, hz, E2 ? 0.74 : 0.84, E2 ? 0.52 : 0.56, 0.58, 1.2);
      sl(T, [0.14, hy + 0.22, hz - 0.05], [0.18, hy + 0.5, hz - 0.08], 0.025, 0.02, GO, 6);
      su(T, 0.04, EL2, 0.18, hy + 0.53, hz - 0.08, 1, 0.7, 1, 1);
      arc(T, [0.18, hy + 0.53, hz - 0.08], [0.36, hy + 0.66, hz - 0.08], 9, 0.06, 3, 0.025);
      piv.tete = [0, (hy - 0.2) * K, 0];
      if (E2) for (const sx of [-1, 1]) { bx(g, DK2, sx * 0.3, yb + 0.2, -0.5, 0.3, 0.4, 0.22); su(g, 0.08, EL2, sx * 0.3, yb + 0.2, -0.62, 1, 1, 0.4, 1); }
      marquerTete(g, hy * K, hz * K, rh * K, yb * K, 0, -0.3);
    }
    // ===== Codeur 304 : RENFORTS DU SUPERGIGA (2 x plus imposant) : épaules énormes, sourcils lourds, évents, pistons, câbles, tours à bobines, arcs ; plus le stade est haut, plus c'est écrasant =====
    {
      // [x des épaules, y des épaules, y de la tête, largeur de tête, hauteur de tête, z avant de la tête, demi-largeur du torse, y du torse, z avant du torse, taille des pièces]
      const Q = [[0.62, 1.02, 1.4, 0.84, 0.56, 0.42, 0.52, 0.8, 0.42, 0.62], [0.82, 1.9, 2.4, 0.74, 0.52, 0.4, 0.6, 1.5, 0.45, 0.8], [1.0, 2.45, 3.0, 0.8, 0.58, 0.6, 0.95, 2.0, 0.5, 1.0], [1.7, 3.3, 4.15, 1.0, 0.66, 0.66, 1.5, 2.9, 0.62, 1.7]][i];   // (Colossium : +0,6 du décalage DY)
      const [px, py, hy2, hw, hh2, hf, tw, ty, tf, u] = Q;
      const D1 = 0x4c5a6e, D2 = 0x36424f, D3 = 0x2a3442;
      if (s < 4) { const o = boule(g, tw * 2.1 * K, 0x0b1018, 0, 0.012 * K, 0.05 * K, 1, 0.004, 0.8); o.material = matVoile(0x0b1018, 0.4, 0); o.userData.fixe = true; o.castShadow = false; o.receiveShadow = false; }
      // sourcils lourds : deux plaques sombres bordées d'or, inclinées vers le centre (regard sérieux, déterminé) ; le dessous de la visière reste bleu clair
      // (Codeur 369 : pas pour Colossium, qui a un visage doux avec de petits sourcils dorés, voir sa tête)
      if (s < 4) for (const sx of [-1, 1]) {
        bxx(g, D3, sx * hw * 0.26, hy2 + hh2 * 0.3, hf + 0.03, hw * 0.52, hh2 * 0.24, 0.12 * Math.max(0.6, u), 0.0, 0, sx * -0.3);
        bxx(g, GO, sx * hw * 0.26, hy2 + hh2 * 0.43, hf + 0.04, hw * 0.5, 0.035 * Math.max(0.7, u), 0.13 * Math.max(0.6, u), 0, 0, sx * -0.3);
      }
      // épaulières géantes en deux étages (dessus + jupe), liserés d'or, rivets, bobine bleue : plus larges que le torse
      for (const sx of [-1, 1]) {
        const w1 = (0.5 + 0.1 * s) * u, ex = sx * (px + 0.35 * u);
        if (s === 4) {   // Codeur 369 : Colossium : épaulières en gros dômes arrondis liserés d'or (avant : deux plaques plates)
          sph(g, w1 * 0.5, D1, ex, py + 0.26 * u, 0.02, 1, 0.62, 0.95).rotation.z = sx * -0.12;
          sa(g, w1 * 0.47, 0.05 * u, GO, ex, py + 0.3 * u, 0.02, Math.PI / 2, sx * -0.12, false);
          sph(g, w1 * 0.42, D2, ex + sx * 0.18 * u, py - 0.02 * u, 0.02, 1, 0.6, 0.95).rotation.z = sx * -0.22;
          sa(g, w1 * 0.4, 0.04 * u, GO, ex + sx * 0.18 * u, py + 0.02 * u, 0.02, Math.PI / 2, sx * -0.22, false);
        } else {
        bxx(g, D1, ex, py + 0.3 * u, 0.02, w1, 0.26 * u, 0.85 * u, 0, 0, sx * -0.12);
        brd(g, ex, py + 0.43 * u, 0.02, w1 * 1.02, 0.89 * u, sx * -0.12);
        bxx(g, D2, ex + sx * 0.18 * u, py - 0.02 * u, 0.02, w1 * 0.85, 0.24 * u, 0.78 * u, 0, 0, sx * -0.22);
        brd(g, ex + sx * 0.18 * u, py + 0.1 * u, 0.02, w1 * 0.87, 0.82 * u, sx * -0.22);
        }
        if (s < 4) for (let d = 0; d < 3; d++) sb(g, 0.045 * u, GO2, ex + sx * (d - 1) * 0.0 + sx * 0.0, py + 0.46 * u, (d - 1) * 0.25 * u, 1, 0.6, 1);
        for (let d = 0; d < 3; d++) sa(g, (0.13 + 0.025 * d) * u, 0.02 * u, d % 2 ? EL : EL2, ex, py + (0.55 + 0.08 * d) * u, 0.02, 0, 0, true);
        arc(g, [ex, py + 0.8 * u, 0.02], [ex + sx * 0.4 * u, py + 1.05 * u, 0.1], sx * 3 + 61, 0.1 * u, 4, 0.03);
      }
      arc(g, [-(px + 0.35 * u), py + 0.8 * u, 0.02], [px + 0.35 * u, py + 0.8 * u, 0.02], 66, 0.18 * u, 7, 0.03);
      // le gorgerin : plastron large derrière la tête, plus haut que le cou (la silhouette en « montagne »)
      if (s < 4) { bxx(g, D3, 0, py + 0.05 * u, -0.38 * u, (px + 0.3 * u) * 1.7, 0.26 * u, 0.6 * u); brd(g, 0, py + 0.19 * u, -0.38 * u, (px + 0.3 * u) * 1.72, 0.64 * u); }
      else { sph(g, 1, D3, 0, py + 0.05 * u, -0.38 * u, (px + 0.3 * u) * 0.85, 0.15 * u, 0.32 * u); }   // Codeur 373 : le gorgerin de Colossium, arrondi
      // évents dorés et pistons sur le torse (de chaque côté du noyau) ; câbles gros comme des bras de la tête aux épaules
      for (const sx of [-1, 1]) {
        for (let d = 0; d < 3; d++) { bxx(g, GO, sx * tw * 0.8, ty + (0.18 - 0.16 * d) * u * 1.2, tf, tw * 0.3, 0.05 * u, 0.04); bxx(g, D3, sx * tw * 0.8, ty + (0.1 - 0.16 * d) * u * 1.2, tf, tw * 0.3, 0.07 * u, 0.04); }
        { const p1 = st2(g, 0.07 * u, 0.07 * u, 0.9 * u, GO, sx * tw * 1.04, ty + 0.12 * u, tf * 0.7, 0, 0), p2 = st2(g, 0.045 * u, 0.045 * u, 0.7 * u, EL3, sx * tw * 1.04, ty + 0.12 * u, tf * 0.7 + 0.1 * u, 0, 0);
          p2.material = PM(EL3, 0.9); PIST.push({ m: p1, last: 0, amp: 0.05 * u * K, ph: sx }, { m: p2, last: 0, amp: 0.1 * u * K, ph: sx + 1.6 }); }
        sl(g, [sx * hw * 0.35, hy2 - hh2 * 0.4, -0.1], [sx * (px + 0.1 * u), py + 0.4 * u, -0.05], 0.045 * u, 0.045 * u, D3, 6);
        sl(g, [sx * hw * 0.42, hy2 - hh2 * 0.5, -0.05], [sx * (px - 0.1 * u), py + 0.5 * u, 0.2], 0.03 * u, 0.03 * u, EL3, 6).material = PM(EL3, 0.8);
      }
      // la tour à bobines du dos (surtout Rivetin et Engrenot, qui n'ont pas de turbines) et la crête qui crépite
      if (s < 3) {
        for (const sx of [-1, 1]) {
          const x = sx * tw * 0.55, z = -0.42;
          bxx(g, D2, x, ty + 0.35 * u, z, 0.3 * u, 0.9 * u, 0.3 * u);
          for (let d = 0; d < 4; d++) sa(g, 0.2 * u, 0.025 * u, d % 2 ? EL : EL2, x, ty + (0.05 + 0.24 * d) * u, z, Math.PI / 2, 0, true).rotation.set(Math.PI / 2, 0, 0);
          su(g, 0.07 * u, EL, x, ty + 0.95 * u, z, 1, 1, 1, 1);
        }
        arc(g, [-tw * 0.55, ty + 0.95 * u, -0.42], [tw * 0.55, ty + 0.95 * u, -0.42], 71, 0.1 * u, 6, 0.03);
      } else {
        // Titanor / Colossium : deux pylônes de chaque côté de la tête, plus hauts que la tête, reliés par des arcs
        for (const sx of [-1, 1]) {
          const x = sx * hw * 0.95, z = -0.2;
          bxx(g, D2, x, hy2 + 0.2 * u, z, 0.16 * u, 0.9 * u, 0.2 * u);
          for (let d = 0; d < 4; d++) sa(g, 0.13 * u, 0.02 * u, d % 2 ? EL : EL2, x, hy2 + (0.05 + 0.2 * d) * u, z, Math.PI / 2, 0, true).rotation.set(Math.PI / 2, 0, 0);
          su(g, 0.06 * u, 0xffffff, x, hy2 + 0.95 * u, z, 1, 1, 1, 1);
          arc(g, [x, hy2 + 0.95 * u, z], [sx * (px + 0.2 * u), py + 0.9 * u, 0.02], sx + 81, 0.1 * u, 4, 0.03);
        }
        arc(g, [-hw * 0.95, hy2 + 0.95 * u, -0.2], [hw * 0.95, hy2 + 0.95 * u, -0.2], 85, 0.14 * u, 6, 0.03);
      }
      // la ceinture et les hanches blindées : jupes de plaques bordées d'or sur les cuisses (Engrenot, Titanor, Colossium)
      if (s >= 2) for (const sx of [-1, 1]) {
        if (s < 4) {
        bxx(g, D1, sx * tw * 0.72, [0, 0.95, 1.15, 2.0][i], 0.02, tw * 0.75, 0.22 * u, 0.78 * u * 0.9, 0, 0, sx * 0.1);
        brd(g, sx * tw * 0.72, [0, 0.95, 1.15, 2.0][i] + 0.11 * u, 0.02, tw * 0.77, 0.8 * u * 0.9, sx * 0.1);
        } else sph(g, 1, D1, sx * tw * 0.72, 2.0, 0.02, tw * 0.38, 0.14 * u, 0.4 * u * 0.9).rotation.z = sx * 0.1;   // Codeur 373 : la jupe de hanche, un dôme
      }
      // ===== Codeur 312 : FINITIONS : liserés lumineux, arêtes claires qui accrochent la lumière, joints de panneaux, rivets, étincelles =====
      {
        const AR = 0xc9d8ec, LIS = (x, y, z, w, h, d, rz = 0) => { const m = bxx(g, EL3, x, y, z, w, h, d, 0, 0, rz); m.material = PM(EL3, 0.9); m.castShadow = false; return m; };
        for (const sx of [-1, 1]) {
          const w1 = (0.5 + 0.1 * s) * u, ex = sx * (px + 0.35 * u);
          if (s < 4) {
          LIS(ex, py + 0.3 * u, 0.02 + 0.43 * u, w1 * 0.84, 0.035 * u, 0.02, sx * -0.12);                 // liseré bleu sur la face de l'épaulière
          bxx(g, AR, ex, py + 0.44 * u, 0.02 + 0.42 * u, w1 * 1.0, 0.025 * u, 0.025 * u, 0, 0, sx * -0.12);   // arête claire en haut de l'épaulière
          for (let d = 0; d < 3; d++) sb(g, 0.04 * u, GO2, ex + sx * (d - 1) * 0.12 * u, py + 0.3 * u, 0.02 + 0.44 * u, 1, 1, 0.6);   // rivets dorés
          }
          if (s < 4) {   // Codeur 373 : Colossium n'a plus ces cadres rectangulaires (torse rond)
          LIS(sx * tw * 0.52, ty, tf + 0.02, 0.03 * u, 0.62 * u, 0.02);                                      // liserés verticaux de la poitrine
          for (let d = 0; d < 2; d++) bxx(g, D3, sx * tw * 0.8, ty + (0.3 - 0.6 * d) * u, tf + 0.005, tw * 0.5, 0.02 * u, 0.02);   // joints de panneaux
          bxx(g, AR, sx * tw * 0.8, ty + 0.46 * u, tf + 0.01, tw * 0.5, 0.02 * u, 0.02);                      // arête claire du haut du torse
          }
          LIS(sx * hw * 0.62, hy2 - hh2 * 0.46, hf - 0.02, hw * 0.16, 0.03 * u, 0.02);                          // liserés sous la visière
        }
        if (s < 4) LIS(0, ty - 0.52 * u, tf + 0.02, tw * 0.9, 0.025 * u, 0.02);                                         // ceinture lumineuse
        const org = [[-(px + 0.35 * u), py + 0.8 * u, 0.02], [px + 0.35 * u, py + 0.8 * u, 0.02], [-hw * 0.95, hy2 + 0.95 * u * (s >= 3 ? 1 : 0.3), -0.2], [hw * 0.95, hy2 + 0.95 * u * (s >= 3 ? 1 : 0.3), -0.2]];
        if (s === 4) org.push([0, hy2 + 1.25, 0.0], [0, ty + 0.9, -0.9]);
        org.forEach((o3, j) => {
          const m = _m(GB(), 0xffe9a0, false); m.material = matLueur(0xffe9a0, 1); m.castShadow = false; m.receiveShadow = false;
          m.position.set(o3[0] * K, o3[1] * K, o3[2] * K); g.add(m);
          SPK.push({ m, lx: 0, ly: 0, lz: 0, dx: (j % 2 ? 1 : -1) * 0.25 * u * K, dz: (j % 3 - 1) * 0.15 * u * K, up: 0.55 * u * K, s: 0.045 * u * K });
        });
      }
    }
  }
  g.userData.m = { piv }; g.userData.robotStade = s;
  if (g.userData.robotMaj) g.userData.robotMaj(0.3);
  return g;
};
ANIM.robot = animer("bipede");
// les arcs électriques et les lueurs du Colossal bougent à chaque image : on se greffe sur animerModele (même horloge t)
// Codeur 312 : animations propres au robot, par-dessus l'animation « bipède » de base (même convention : userData.anim, rotations des pièces nommées patteAvG / patteAvD / patteArG / patteArD / tete / corps) :
//   repos   : respiration mécanique (le torse gonfle d'un coup net), tête qui balaie par à-coups (servo), bras qui s'ouvrent un peu, jambes qui se calent, pistons et étincelles
//   marche  : pas lourd et appuyé (plus le stade est haut, plus c'est lent et pesant), balancement des épaules, bras qui contre-balancent, tassement à chaque appui
//   attaque : garde basse, buste penché vers l'avant, bras levés prêts à frapper, tête baissée vers l'adversaire (le poing lui-même est dessiné par l'arène)
//   super   : objet.userData.superPose = { age, tc, stade } (posé et avancé par super-attaques-3.js) : se cabre, bras au ciel, bobines qui se chargent, puis frappe le sol des deux poings et se redresse
{
  const _anim = animerModele;
  const lis = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const mel = (a, b, k) => a + (b - a) * k;
  const rot = (e, x, y, z, k) => { if (!e) return; const r = e.g.rotation; r.set(mel(r.x, x, k), mel(r.y, y, k), mel(r.z, z, k)); };
  animerModele = function (objet, t, action, vitesse) {
    _anim(objet, t, action, vitesse);
    const u = objet && objet.userData && objet.userData.anim;
    if (!u || !u.g || !u.g.userData.robotMaj) return;
    const ud = u.g.userData, I = u.idx, s = ud.robotStade || 1, v = vitesse > 0 ? vitesse : 1, hK = [1.56, 1.27, 1.19, 5.0][(ud.robotStade || 1) - 1] * (u.esc || 1);   // hK : la grandeur du modèle (les mouvements du corps entier en dépendent)
    const sp = objet.userData.superPose, AvG = I.patteAvG, AvD = I.patteAvD, ArG = I.patteArG, ArD = I.patteArD, te = I.tete, co = I.corps;
    let rx = 0, ry = 0, rz = 0, dy = 0, dz = 0, ch = 0, rate = 1, ab = false;
    if (sp) {
      // ----- la super « Tempête d'acier » : charge (se cabre), frappe, repos -----
      const a = sp.age, tc = sp.tc || 0.5, f1 = lis(a / (tc * 0.85)), fr = lis((a - tc) / 0.11), ret = lis((a - tc - 0.55) / 0.8), pes = 1 - ret;
      ch = a < tc ? f1 : Math.max(0, 1 - (a - tc) / 0.7);
      rate = 1 + 3 * ch;
      const trem = a < tc ? 0.018 * Math.sin(a * 70) * f1 : 0;
      const kA = a < tc ? f1 : pes;                                  // poids de la pose sur l'animation de base
      const levee = -2.55 + 0.07 * Math.sin(a * 9), frappe = -0.2, brasX = (a < tc ? levee : mel(levee, frappe, fr * fr)) ;
      const brasZ = (a < tc ? 0.5 * f1 : 0.5 * (1 - fr) + 0.1 * fr);
      const bras = [AvG, AvD];
      for (let q = 0; q < 2; q++) { const e = bras[q]; if (!e) continue; const sg = e.bx >= 0 ? 1 : -1; rot(e, brasX + trem, 0, sg * brasZ, kA); }
      rot(te, a < tc ? -0.35 * f1 : mel(-0.35, 0.3, fr), 0, 0, kA);
      rot(ArG, 0.18 * (a < tc ? f1 : 1 - fr * 0.6), 0, -0.06, kA); rot(ArD, -0.12 * (a < tc ? f1 : 1 - fr * 0.6), 0, 0.06, kA);
      rx = (a < tc ? -0.2 * f1 : mel(-0.2, 0.3, fr)) * pes + (a >= tc ? 0.06 * Math.sin((a - tc) * 24) * Math.exp(-(a - tc) * 5) : 0);
      dy = (a < tc ? 0.05 * f1 : -0.07 * fr * pes) * hK; ab = true;
      dz = (a >= tc ? 0.08 * fr * pes : 0) * hK;
      ry = 0;
      if (co && a >= tc) { const k = Math.exp(-(a - tc) * 7) * Math.sin((a - tc) * 40); co.g.scale.set(1 + 0.03 * k, 1 - 0.04 * k, 1 + 0.03 * k); }
    } else if (action === "marche") {
      const w = t * [6, 5.2, 4.4, 3.5][s - 1] * v, A = [0.5, 0.46, 0.4, 0.34][s - 1], sn = Math.sin(w), ap = Math.pow(Math.abs(sn), 3);
      if (ArG) ArG.g.rotation.set(sn * A, 0, 0); if (ArD) ArD.g.rotation.set(-sn * A, 0, 0);
      if (AvG) AvG.g.rotation.set(-sn * A * 0.75, 0, 0.1 + 0.05 * ap); if (AvD) AvD.g.rotation.set(sn * A * 0.75, 0, -0.1 - 0.05 * ap);
      rot(te, -0.04 * sn * sn + 0.05 * Math.sin(2 * w + 1.2), -0.09 * sn, 0, 1);
      rz = 0.05 * sn; rx = 0.07 + 0.015 * Math.cos(2 * w); ry = -0.035 * sn;
      dy = -0.035 * ap * hK; ab = true;
      rate = 1.6;
      if (co) co.g.scale.set(1, 1 - 0.012 * (1 - ap), 1);
    } else if (action === "attaque") {
      const f = (t * 1.4 * v) % 1, a = Math.sin(Math.PI * f), q = a * a * (3 - 2 * a);
      rx = 0.14 * q; ry = 0; rz = 0;
      rot(AvG, -0.55 - 0.5 * q, 0, -0.3, 1); rot(AvD, -0.55 - 0.5 * q, 0, 0.3, 1);
      rot(ArG, 0.12, 0, -0.1, 1); rot(ArD, -0.1, 0, 0.1, 1);
      rot(te, 0.22 * q, 0, 0, 1);
      dy = -0.03 * q * hK; dz = 0.03 * q * hK; ab = true; rate = 2.4;
    } else if (action === "repos") {
      const b = Math.sin(t * 1.15 * v), hit = Math.max(0, Math.sin(t * 1.15 * v - 0.4)), souf = hit * hit;
      if (co) co.g.scale.set(1 + 0.012 * souf, 1 + 0.02 * souf, 1 + 0.012 * souf);
      const serv = Math.tanh(3 * Math.sin(t * 0.5 * v + s));                // la tête balaie par à-coups, comme un servomoteur
      rot(te, 0.03 * Math.sin(t * 0.8 * v), 0.3 * serv, 0, 1);
      if (AvG) { AvG.g.rotation.set(0.03 * Math.sin(t * 1.3 * v), 0, 0.05 + 0.03 * souf); } if (AvD) { AvD.g.rotation.set(0.03 * Math.sin(t * 1.3 * v + 2), 0, -0.05 - 0.03 * souf); }
      rot(ArG, 0.02 * Math.sin(t * 0.7 * v), 0, 0, 1); rot(ArD, -0.02 * Math.sin(t * 0.7 * v), 0, 0, 1);
      rx = 0.006 * b; dy = 0.006 * souf * hK; ab = true; rate = 1;
    }
    ud.robotCharge = ch; ud.robotRate = rate;
    u.g.rotation.set(rx, ry, rz);
    if (ab) u.g.position.set(0, u.gy + dy, dz);   // ces actions remplacent le petit rebond de base
    ud.robotMaj(t);
  };
}

// ---------- l'enregistrement des 14 familles et du Colossal : forme + options (les stades sont dans les formes) ----------
ajouterEspeces({
  Braisonnet: ["felin", {}],
  Lavelet: ["herbi6", {}],
  Voilinet: ["voilier", {}],
  Fontinou: ["loutrehippo", {}],
  Mousselin: ["tortuecerf", {}],
  Granillon: ["taurequartz", {}],
  Sablinou: ["fouisseur", {}],
  Taupelet: ["taupe4", {}],
  Brisinou: ["oiseau4", {}],
  Duvetin: ["nuageux", {}],
  Zigzinou: ["galop", {}],
  Écaillot: ["griffon", {}],
  Givrinou: ["renard3", {}],
  Banquillon: ["morsemammouth", {}],
  Rivetin: ["robot", {}],
});
})();
