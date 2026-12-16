// Les modèles 3D de l'élément ÉLECTRIQUE : 11 nouvelles familles (n° 166 à 176 de CREATURES-200.md, sauf Girafillon, Majestueuse, qui garde le modèle de secours)
// et le 3e stade de l'ancienne famille Étincelou (Orajaure). Les autres familles Électrique gardent leurs 2 stades.
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Les formes propres à l'élément sont créées ICI (FORMES.xxx / ANIM.xxx), tout est dans une fonction pour ne rien ajouter aux noms globaux :
//   (Codeur 274, phase G) quadElec (loup chef, léopard, serval, mangouste : pattes articulées, marques des deux côtés, collerette, crinière en zigzag),
//   oiseauElec (canari rond ou élancé, loriot horizontal, cacatoès debout : huppes, ailes à plumes, queues), papillonE (ailes fines), puis grenE (grenouille + éclair, yeux noirs),
//   papillonE (papillon + queues d'aile / éclair), gazelle, tarsier, silure (poisson-chat), chrysalide.
// Les « éclairs » sont des motifs dessinés (une ligne en zigzag jaune) : rien d'effrayant.
"use strict";

(function () {
// ---------- les aides de ce fichier ----------
const _tN = new THREE.Vector3(), _tZ = new THREE.Vector3(0, 0, 1);
function tg(m, nom) { if (nom) m.userData.p = nom; return m; }
// disque plat posé sur la peau : (x, y, z) = le point, (nx, ny, nz) = la direction vers l'extérieur
function tache(g, r, coul, x, y, z, nx, ny, nz, e, brillant) {
  const m = boule(g, r, coul, x, y, z, 1, 1, e ?? 0.3, brillant);
  _tN.set(nx, ny, nz).normalize(); m.quaternion.setFromUnitVectors(_tZ, _tN); return m;
}
// des taches semées sur le dessus d'un ellipsoïde (centre cx, cy, cz ; demi-axes a, b, cc)
function semer(g, n, r, coul, cx, cy, cz, a, b, cc, t0, t1, phi0, phi1, brillant) {
  for (let i = 0; i < n; i++) {
    const t = t0 + ((i * 0.381966) % 1) * (t1 - t0), phi = phi0 + ((i * 0.618034) % 1) * (phi1 - phi0), sd = i % 2 ? 1 : -1, k = Math.sqrt(Math.max(0, 1 - t * t));
    const px = sd * Math.cos(phi) * a * k, py = Math.sin(phi) * b * k, pz = t * cc;
    tache(g, r, coul, cx + px, cy + py, cz + pz, px / (a * a), py / (b * b), pz / (cc * cc), 0.3, brillant);
  }
}
// un éclair dessiné (zigzag) de taille k : face "x" = sur un flanc (s = côté), face "y" = posé à plat sur le dessus
function eclair(g, x, y, z, k, coul, face, s, nom) {
  const pts = [[0.2, 0.52], [-0.1, 0.06], [0.14, 0.06], [-0.22, -0.52]];
  const P = pts.map(([h, v]) => face === "y" ? [x + h * k, y, z + v * k] : [x, y + v * k, z - s * h * k]);
  for (let i = 0; i < 3; i++) { const m = lien(g, P[i], P[i + 1], 0.05 * k, 0.05 * k, coul, 5); m.material = matLueur(coul, 0.55); tg(m, nom); }
  for (let i = 0; i < 4; i++) tg(boule(g, 0.05 * k, coul, P[i][0], P[i][1], P[i][2], 1, 1, 1, true), nom);
}
// un œil rond, brillant (blanc, noir, reflet) ; nom = la pièce mobile
function oeil(g, x, y, z, r, nom, couleur) {
  tg(boule(g, r * 1.25, 0xffffff, x, y, z), nom);
  tg(boule(g, r, couleur ?? 0x14161c, x + Math.sign(x) * r * 0.2, y, z + r * 0.3, 1, 1, 1, true), nom);
  tg(boule(g, r * 0.32, 0xffffff, x + Math.sign(x) * r * 0.5, y + r * 0.4, z + r * 0.95), nom);
}
const _cote = s => (s > 0 ? "G" : "D");
// une forme qui prolonge une forme déjà faite : même animation que la forme de base
function etendre(nom, base, f) {
  FORMES[nom] = (o, grand, stade) => { const g = FORMES[base](o, grand, stade); f(g, o, grand, stade, g.userData.m); return g; };
  ANIM[nom] = (o, grand, g) => ANIM[base](o, grand, g);
}

// ---------- le détail qui brille doucement : matériau à émission, partagé ----------
const _LUE = new Map();
function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
const _Yv = new THREE.Vector3(0, 1, 0);
// une plume / une feuille : ellipsoïde allongé dont la BASE est en (bx, by, bz) et qui pointe vers (dx, dy, dz) ; plat = "v" (plan vertical, vu de côté) ou "h" (à plat)
function plume(g, c, bx, by, bz, dx, dy, dz, len, wid, ep, plat, lueurK) {
  _tN.set(dx, dy, dz).normalize();
  const m = boule(g, 1, c, bx + _tN.x * len / 2, by + _tN.y * len / 2, bz + _tN.z * len / 2, plat === "v" ? ep : wid, len / 2, plat === "v" ? wid : ep);
  m.quaternion.setFromUnitVectors(_Yv, _tN);
  if (lueurK) m.material = matLueur(c, lueurK);
  return m;
}
const _COTES = [-1, 1];
const etiq = (g, n0, nom) => { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; };
// un point sur la peau d'un ellipsoïde (demi-axes a, b, cc autour de (0, yC, 0)) : côté sd, position t le long de z (-1..1), angle phi au-dessus de l'équateur
function surf(yC, a, b, cc, sd, t, phi, k) {
  const kk = Math.sqrt(Math.max(0.02, 1 - t * t)), px = sd * Math.cos(phi) * a * kk * k, py = Math.sin(phi) * b * kk * k, pz = t * cc;
  return [px, yC + py, pz, px / (a * a), py / (b * b), pz / (cc * cc)];
}
// une rosette : un anneau sombre et un cœur plus clair, posés sur la peau
function rosette(g, r, cAnneau, cCoeur, p) {
  tache(g, r, cAnneau, p[0], p[1], p[2], p[3], p[4], p[5], 0.25);
  const l = Math.hypot(p[3], p[4], p[5]) || 1;
  tache(g, r * 0.55, cCoeur, p[0] + p[3] / l * r * 0.18, p[1] + p[4] / l * r * 0.18, p[2] + p[5] / l * r * 0.18, p[3], p[4], p[5], 0.25);
}
const LAY = [[-0.72, 0.3], [-0.55, 0.95], [-0.45, -0.1], [-0.25, 0.6], [-0.15, 1.12], [-0.05, 0.1], [0.1, 0.8], [0.15, -0.35], [0.3, 0.35], [0.42, 1.0], [0.5, 0.0], [0.6, 0.6], [0.72, 0.2], [0.05, -0.6], [-0.6, -0.4], [0.55, -0.45]];

// ---------- quadElec : mammifère à quatre pattes plus soigné (loup chef, léopard, serval, mangouste) ----------
// pattes articulées (épaule/cuisse, haut, poignet/jarret, bas, pied à doigts), tête à joues, oreilles de plusieurs sortes, queues variées,
// marques réparties des DEUX côtés et sur les pattes (taches pleines, rosettes, bandes), collerette, crinière en zigzag, éclairs qui brillent.
function quadElec(o, grand, stade) {
  const g = new THREE.Group();
  const L = o.L || 1, H = o.H || 0.8, W = o.W || 0.8, J = o.jambe ?? 0.4, jl = o.jl || 0.12, hs = o.tete || 1;
  const c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cB = o.cBas ?? cP, cPied = o.cPieds ?? cB, cT = o.cTete ?? c, cM = o.cMuseau ?? c2;
  const fier = (stade >= 3 || o.fier) ? 1 : 0, f2 = grand ? 1 : 0, yC = J + H * 0.42, d = o.fx || [], mq = o.marques;
  const A = 0.5 * W, B = 0.5 * H, CC = 0.65 * L;
  // ---- le corps ----
  boule(g, 0.5, c, 0, yC, 0, W, H, L * 1.3);
  boule(g, 0.42, o.cPoitrine ?? c, 0, yC + H * 0.06, L * 0.3, W * (1.0 + 0.07 * f2), H * (1.02 + 0.08 * f2 + 0.05 * fier), 0.95);
  boule(g, 0.42, o.cCuisses ?? c, 0, yC + H * 0.02, -L * 0.3, W * 0.98, H * 0.98, 0.9);
  if (o.ventre) boule(g, 0.45, c2, 0, yC - H * 0.14, 0.06, W * 0.86, H * 0.72, L * 1.1);
  if (o.bavoir) boule(g, 0.3, o.cBavoir ?? c2, 0, yC - H * 0.02, L * 0.5, W * 0.78, H * 0.85, 0.8);
  if (d.includes("raieDos")) boule(g, 0.5, o.cRaie ?? 0x2a2622, 0, yC + H * 0.47, -0.03, W * 0.2, H * 0.1, L * 1.1);
  // ---- les pattes ----
  for (const sx of _COTES) for (const av of [1, -1]) {
    const nom = "patte" + (av > 0 ? "Av" : "Ar") + _cote(sx), X = sx * W * 0.3, Z = av * L * 0.4;
    boule(g, jl * (av > 0 ? 2.0 : 2.3), o.cCuisses ?? c, X * 1.04, yC - H * 0.1, Z, 0.85, 1.35, 1.15).userData.p = "corps";
    const n0 = g.children.length;
    if (av > 0) {
      lien(g, [X, J + 0.16, Z], [X * 1.03, J * 0.4, Z + 0.015], jl * 1.3, jl * 0.88, cP, 8);
      lien(g, [X * 1.03, J * 0.4, Z + 0.015], [X * 1.03, 0.07, Z + 0.03], jl * 0.88, jl * 0.8, cB, 8);
      boule(g, jl * 0.95, cP, X * 1.03, J * 0.4, Z + 0.01);
    } else {
      lien(g, [X, J + 0.16, Z + 0.03], [X * 1.04, J * 0.42, Z - 0.11], jl * 1.5, jl * 0.9, cP, 8);
      lien(g, [X * 1.04, J * 0.42, Z - 0.11], [X * 1.04, 0.07, Z - 0.02], jl * 0.9, jl * 0.8, cB, 8);
      boule(g, jl * 1.0, cP, X * 1.04, J * 0.42, Z - 0.11);
    }
    const Xp = X * (av > 0 ? 1.03 : 1.04), Zp = Z + (av > 0 ? 0.03 : -0.02);
    boule(g, jl * 1.05, cPied, Xp, 0.06, Zp + jl * 0.6, 1.05, 0.55, 1.55);
    for (const dd of _COTES) boule(g, jl * 0.36, cPied, Xp + dd * jl * 0.55, 0.05, Zp + jl * 1.55, 1, 0.8, 1);
    if (mq) tache(g, (mq.r ?? 0.06) * 0.8, mq.c, Xp + sx * jl * 1.28, J * (av > 0 ? 0.75 : 0.8), Zp - (av > 0 ? 0 : 0.06), sx, 0, 0, 0.3);   // une tache sur la patte
    if (o.brace) lueur(g, jl * 1.02, o.brace, Xp, J * 0.18 + 0.05, Zp + 0.01, 1, 0.32, 1, 0.5);                                              // un bracelet qui brille
    etiq(g, n0, nom);
  }
  // ---- la tête ----
  const cou = o.cou || 0;
  const yT = yC + H * 0.3 + (fier ? 0.16 : f2 ? 0.1 : 0.05) * hs + cou * 0.5, zT = L * 0.6 + cou * 0.12 + fier * 0.04;
  let n0 = g.children.length;
  lien(g, [0, yC + H * 0.1, L * 0.36], [0, yT - 0.05, zT - 0.08], 0.3 * W, 0.22 * hs, c, 9);
  boule(g, 0.34 * hs, cT, 0, yT, zT, 1.06, 0.97, 1);
  const mus = o.museau ?? 0.5, zMus = zT + 0.27 * hs + mus * 0.05, kMus = 0.7 + mus * 0.6;
  boule(g, 0.17 * hs, cM, 0, yT - 0.09 * hs, zMus, 1.05, 0.85, kMus);
  boule(g, 0.055 * hs, o.cNez ?? 0x25201f, 0, yT - 0.04 * hs, zMus + 0.13 * hs * kMus, 1.25, 0.9, 1, true);
  for (const s of _COTES) boule(g, 0.014 * hs, 0x3a2a28, s * 0.05 * hs, yT - 0.15 * hs, zMus + 0.1 * hs * kMus, 1.4, 0.8, 1);
  for (const s of _COTES) boule(g, 0.17 * hs * (o.joueK || 1), o.cJoues ?? cT, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.9, 0.85, 0.95);
  yeux(g, 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 0.068 * hs, o.grosYeux !== false);
  if (o.sourcils) for (const s of _COTES) boule(g, 0.05 * hs, o.sourcils, s * 0.12 * hs, yT + 0.17 * hs, zT + 0.24 * hs, 1.6, 0.6, 0.8);
  const or = o.oreilles || "pointues", cO = o.cOreilles ?? cT, cOi = o.cOreillesInt ?? c2, ek = o.oreillesK || 1;
  for (const s of _COTES) {
    if (or === "pointues") {
      pointe(g, 0.11 * hs * ek, 0.28 * hs * ek, cO, s * 0.2 * hs, yT + 0.32 * hs, zT - 0.02, 0, -s * 0.25, 0, 6);
      pointe(g, 0.065 * hs * ek, 0.18 * hs * ek, cOi, s * 0.2 * hs, yT + 0.31 * hs, zT + 0.015, 0, -s * 0.25, 0, 5);
    } else if (or === "rondes") {
      boule(g, 0.12 * hs * ek, o.cOreillesDos ?? cO, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.05, 1, 1, 0.45);
      boule(g, 0.12 * hs * ek, cO, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.03, 0.92, 0.92, 0.45);
      boule(g, 0.075 * hs * ek, cOi, s * 0.25 * hs, yT + 0.27 * hs, zT + 0.0, 1, 1, 0.35);
    } else if (or === "petites") {
      boule(g, 0.1 * hs * ek, cO, s * 0.3 * hs, yT + 0.1 * hs, zT - 0.08, 0.6, 1, 1);
      boule(g, 0.06 * hs * ek, cOi, s * 0.32 * hs, yT + 0.1 * hs, zT - 0.07, 0.4, 0.9, 0.9);
    } else if (or === "grandes") {                                                                                                  // le serval : immenses oreilles ovales, dos sombre à barre claire, bout noir
      const e = o.grandesOreilles, k = hs * e.k, ys = yT + 0.38 * k;
      const m1 = boule(g, 0.2 * k, e.dos ?? 0x2a2420, s * 0.2 * hs, ys, zT - 0.07, 0.72, 1.6, 0.36); m1.rotation.z = -s * 0.2;
      const m2 = boule(g, 0.19 * k, e.c, s * 0.2 * hs, ys, zT - 0.045, 0.7, 1.5, 0.4); m2.rotation.z = -s * 0.2;
      const m3 = boule(g, 0.125 * k, e.ci ?? 0xf8e8d0, s * 0.2 * hs, ys - 0.02 * k, zT - 0.0, 0.68, 1.4, 0.3); m3.rotation.z = -s * 0.2;
      const m4 = lueur(g, 0.06 * k, e.pointe ?? 0x2a2420, s * 0.2 * hs - s * 0.2 * k * 0.22, ys + 0.27 * k, zT - 0.05, 1, 1.1, 0.8, e.lueur ?? 0); m4.rotation.z = -s * 0.2;
      if (!e.lueur) m4.material = _mat(e.pointe ?? 0x2a2420);
    }
  }
  if (d.includes("masque")) for (const s of _COTES) boule(g, 0.1 * hs, o.cMasque ?? 0x3a2418, s * 0.2 * hs, yT + 0.0 * hs, zT + 0.2 * hs, 0.35, 0.5, 2.1);                      // la bande sombre de l'œil au museau
  if (d.includes("larmes")) for (const s of _COTES) lien(g, [s * 0.1 * hs, yT + 0.0, zT + 0.3 * hs], [s * 0.12 * hs, yT - 0.17 * hs, zT + 0.31 * hs], 0.022 * hs, 0.014 * hs, o.cLarmes ?? 0x4a3420, 5);   // les traits de larme du léopard
  if (d.includes("moustaches")) for (const s of _COTES) for (let i = 0; i < 3; i++) lien(g, [s * 0.08 * hs, yT - 0.12 * hs, zMus + 0.08], [s * (0.4 + i * 0.03) * hs, yT - 0.16 * hs + (i - 1) * 0.07 * hs, zMus + 0.1], 0.008, 0.004, 0xf6eedc, 4);
  if (d.includes("gemme")) lueur(g, 0.05 * hs, o.cGemme ?? 0x58b8ff, 0, yT + 0.27 * hs, zT + 0.2 * hs, 1, 1.5, 0.7, 0.8);                                                 // une petite gemme bleue au front, qui brille
  if (d.includes("frontPoils")) for (let i = -2; i <= 2; i++) pic(g, 0.05 * hs, (0.2 - Math.abs(i) * 0.03) * hs, o.cFront ?? c2, i * 0.07 * hs, yT + 0.28 * hs, zT + 0.04 * hs, i * 0.2, 0.7, 0.55, 5);
  if (d.includes("joues2")) for (const s of _COTES) for (let i = 0; i < 3; i++) pic(g, 0.045 * hs, 0.17 * hs, o.cJouesPoils ?? c2, s * 0.26 * hs, yT - (0.05 + i * 0.05) * hs, zT + 0.04 * hs, s * 1, -0.35 - i * 0.2, -0.15, 5);   // touffes aux joues
  if (d.includes("collerette")) {                                                                                                  // la grande collerette autour du cou : deux couronnes de pétales plats (le port de chef)
    const nC = o.nCollerette || 14, y0 = yT - 0.3 * hs, z0 = zT - 0.32 * hs;
    for (let r = 0; r < 2; r++) for (let i = 0; i < nC - r * 3; i++) {
      const a = (i + r * 0.5) / (nC - r * 3) * Math.PI * 2, rC = (r ? 0.2 : 0.3) * hs;
      const col = r ? (o.cCollerette2 ?? 0xfff2b0) : (o.cCollerette ?? 0xf4d83a);
      const m = plume(g, col, Math.sin(a) * rC, y0 + Math.cos(a) * rC * 0.95, z0 + r * 0.05, Math.sin(a), Math.cos(a) * 0.95, -0.55, (r ? 0.34 : 0.5) * hs, (r ? 0.12 : 0.14) * hs, 0.05 * hs, "h");
      if (!r && i % 3 === 0) m.material = matLueur(col, 0.45);
    }
  }
  if (d.includes("rayuresCou")) for (const s of _COTES) for (let i = 0; i < 3; i++) boule(g, 0.08 * hs, o.cRayuresCou ?? 0x2a2418, s * 0.19 * hs, yT - 0.2 * hs - i * 0.06 * hs, zT - 0.12 * hs - i * 0.07 * hs, 0.35, 0.3, 1.7).rotation.z = -s * 0.5;
  etiq(g, n0, "tete");
  n0 = g.children.length;
  // ---- la queue ----
  const q = o.queue || "fine", cq = o.cQueue ?? c, yq = yC + H * 0.1, zq = -L * 0.65, kq = o.queueK || 1, cAn = o.cAnneaux ?? 0x3a2818;
  const bandee = (pts, r1, r2, cb, n) => { const m = pts.length - 1; for (let i = 0; i < m; i++) lien(g, pts[i], pts[i + 1], r1 + (r2 - r1) * i / m, r1 + (r2 - r1) * (i + 1) / m, (i % 2 && i < m - 1) ? cAn : (i === m - 1 && o.queueBout ? o.queueBout : cq), 7); };
  if (q === "fine") courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.08, zq - 0.22], [0, yq - 0.22, zq - 0.38]], 0.05, 0.035, cq, 6);
  if (q === "courte") { const pts = [[0, yq, zq + 0.04], [0, yq - 0.05, zq - 0.14], [0, yq - 0.16, zq - 0.26], [0, yq - 0.3, zq - 0.32]]; bandee(pts, 0.07, 0.05, cq); boule(g, 0.06, o.queueBout ?? cq, 0, yq - 0.34, zq - 0.33, 1, 1.2, 1); }
  if (q === "longue") {                                                                                                          // longue queue qui se relève, anneaux et bout sombre
    const pts = []; for (let i = 0; i <= 7; i++) { const w = i / 7; pts.push([0, yq - 0.14 * Math.sin(w * 2.2) + 0.32 * kq * w * w * w, zq + 0.04 - 0.78 * kq * w]); }
    bandee(pts, 0.065, 0.045, cq); boule(g, 0.06, o.queueBout ?? cAn, 0, pts[7][1] + 0.02, pts[7][2] - 0.03, 1, 1, 1.4);
  }
  if (q === "touffue") {                                                                                                         // mangouste : queue épaisse à la base, qui s'effile
    courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.02, zq - 0.28 * kq], [0, yq + 0.02, zq - 0.56 * kq], [0, yq + 0.12, zq - 0.78 * kq]], 0.13 * kq, 0.04, cq, 8);
    pointe(g, 0.05, 0.22, o.queueBout ?? cq, 0, yq + 0.14, zq - 0.9 * kq, -Math.PI / 2 - 0.2, 0, 0, 6);
    if (o.queueBout) lueur(g, 0.05, o.queueBout, 0, yq + 0.15, zq - 1.0 * kq, 1, 1, 1.4, 0.55);
  }
  if (q === "panache") {                                                                                                         // loup chef : grand panache annelé, bout qui brille
    for (let i = 0; i < 6; i++) {
      const w = i / 5, z = zq - 0.1 - 0.7 * kq * w, y = yq + 0.02 + 0.34 * kq * Math.sin(w * 1.9), r = 0.13 * (1 + 0.8 * Math.sin(w * 3.0 + 0.2)) * (0.85 + 0.15 * kq);
      boule(g, r, i % 2 ? (o.cPanache2 ?? c2) : cq, 0, y, z, 0.85, 1.25, 1.3);
    }
    lueur(g, 0.09, o.boutQueue ?? 0xffe040, 0, yq + 0.04 + 0.34 * kq * Math.sin(1.9), zq - 0.82 * kq, 0.9, 1.3, 1.6, 0.55);
  }
  etiq(g, n0, "queue");
  n0 = g.children.length;
  // ---- les marques et détails du corps (collés au corps, ils le suivent) ----
  if (mq) {
    const nn = Math.min(mq.n ?? 10, LAY.length);
    for (const sd of _COTES) for (let i = 0; i < nn; i++) {
      const t = Math.max(-0.78, Math.min(0.78, LAY[i][0] + (sd > 0 ? 0.07 : -0.05))), phi = LAY[i][1] + (sd > 0 ? 0.1 : 0);
      const p = surf(yC, A, B, CC, sd, t, phi, 1.045), r = (mq.r ?? 0.06) * (0.8 + 0.4 * ((i * 7) % 5) / 4);
      if (mq.type === "rosettes") rosette(g, r * 1.25, mq.c, mq.c2 ?? 0xc8963e, p); else tache(g, r, mq.c, p[0], p[1], p[2], p[3], p[4], p[5], 0.3);
    }
  }
  if (d.includes("rayures")) for (const s of _COTES) for (let i = 0; i < (o.nRayures || 6); i++) {                                 // des bandes sombres sur les deux flancs
    const t = -0.62 + i * 1.1 / Math.max(1, (o.nRayures || 6) - 1) + (s > 0 ? 0.04 : 0), p = surf(yC, A, B, CC, s, t, 0.42 - (i % 2) * 0.12, 1.04);
    const m = boule(g, 0.1, o.cRayures ?? 0x4a3018, p[0], p[1], p[2], 0.3, 1.9, 0.6);
    m.quaternion.setFromUnitVectors(_tZ, _tN.set(p[3], p[4], p[5]).normalize());
  }
  if (d.includes("poilsDos")) for (let i = 0; i < (f2 ? 10 : 6); i++) {
    const t = -0.62 + i * 1.3 / ((f2 ? 10 : 6) - 1), k = Math.sqrt(1 - t * t);
    pic(g, 0.07, (0.24 + 0.1 * fier) * (o.poilsK || 1), o.cPoils ?? c2, 0, yC + H * 0.5 * k * 0.96, t * L * 0.65, 0, 1, -0.7, 5);
  }
  if (d.includes("criniereZigzag")) {                                                                                            // la crinière en éclair : des pointes qui penchent à gauche puis à droite, de la nuque à la croupe
    const nz = o.nZigzag || 7;
    for (let i = 0; i < nz; i++) {
      const w = i / (nz - 1), t = 0.4 - w * 1.0, k = Math.sqrt(1 - t * t), s = i % 2 ? 1 : -1;
      const m = pic(g, 0.1 - 0.025 * w, (0.42 - 0.18 * w) * (o.zigK || 1), i % 2 ? (o.cZig2 ?? 0xfff2b0) : (o.cZig ?? 0xf4d83a), s * 0.04, yC + H * 0.5 * k * 0.9, t * L * 0.65, s * 0.4, 1, -0.55 - w * 0.2, 5);
      if (i % 2 === 0) m.material = matLueur(o.cZig ?? 0xf4d83a, 0.45);
    }
  }
  if (o.eclair) for (const s of _COTES) eclair(g, s * (0.5 * W + 0.025), yC + H * (o.eclairY ?? 0.04), -L * 0.12, (o.eclairK ?? 0.3) * (grand ? 1.1 : 1), o.eclair, "x", s);
  for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
  etiq(g, n0, "corps");
  marquerTete(g, yT, zT, 0.34 * hs, yT - 0.22 * hs, zT - 0.3 * hs, -0.7);
  g.userData.m = { L, H, W, jambe: J, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, cou };
  return g;
}
FORMES.quadElec = quadElec;
ANIM.quadElec = (o, grand, g) => ANIM.quadrupede(o, grand, g);

// ---------- oiseauElec : trois silhouettes d'oiseaux très différentes (canari rond ou élancé, loriot horizontal, cacatoès debout) ----------
// o.type : "canari" | "loriot" | "cacatoes". Le corps est un ovale incliné (angle a au-dessus de l'horizontale) ; tête, ailes, queue, pattes se placent sur cet axe.
function oiseauElec(o, grand, stade) {
  const g = new THREE.Group();
  const ty = o.type || "canari", c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cTe = o.cTete ?? c, cPa = o.cPattes ?? 0x6a6a74, hs = o.tete || 1, J = o.jambe ?? 0.2, d = o.fx || [];
  const a = o.angle ?? 0.3, sa = Math.sin(a), ca = Math.cos(a), bw = o.bw ?? 0.9, bh = o.bh ?? 0.95, bl = o.bl ?? 1.1;
  const hipY = J + 0.14, yC = hipY + 0.02 * bl * sa + 0.3 * bh * ca;
  const P = (s, u, x = 0) => [x, yC + s * sa + u * ca, s * ca - u * sa];
  const rot = m => { m.rotation.x = -a; return m; };
  // ---- le corps ----
  rot(boule(g, 0.5, c, ...P(0, 0), bw, bh, bl));
  rot(boule(g, 0.46, c2, ...P(0.07 * bl, -0.1 * bh), bw * 0.82, bh * 0.82, bl * 0.82));
  if (o.jabot) rot(boule(g, 0.36, o.jabot, ...P(0.3 * bl, -0.05 * bh), bw * 0.8, bh * 0.8, 0.6));
  // ---- les pattes ----
  const hz = P(-0.02 * bl, -0.3 * bh)[2];
  for (const s of _COTES) {
    const n0 = g.children.length, X = s * 0.16 * bw;
    boule(g, 0.1, c2, X, hipY + 0.02, hz, 0.9, 1.1, 1.1);
    lien(g, [X, hipY, hz], [X, 0.05, hz + 0.05], 0.05, 0.036, cPa, 6);
    boule(g, 0.055, cPa, X, J * 0.5 + 0.03, hz + 0.02);
    for (const ang of [-0.55, 0, 0.55]) pointe(g, 0.026, 0.16, cPa, X + Math.sin(ang) * 0.07, 0.03, hz + 0.15, Math.PI / 2, 0, ang, 5);
    pointe(g, 0.022, 0.09, cPa, X, 0.03, hz - 0.04, -Math.PI / 2, 0, 0, 5);
    etiq(g, n0, "patte" + _cote(s));
  }
  // ---- les ailes : couverture + grandes plumes qui dépassent, plumes de bout ----
  for (const s of _COTES) {
    const n0 = g.children.length, wx = s * 0.5 * bw * 0.98, nb = o.nPlumes ?? 3, lp = (o.longAile ?? 0.4);
    rot(boule(g, 0.4, cA, ...P(-0.02 * bl, 0.08 * bh, wx), 0.26, 0.78 * bh, 1.25 * bl));
    if (o.cEpaule) rot(lueur(g, 0.2, o.cEpaule, ...P(0.16 * bl, 0.24 * bh, wx + s * 0.02), 0.2, 0.55, 0.75, o.lueurEpaule ?? 0.45));
    if (o.barresAiles) rot(boule(g, 0.3, o.barresAiles, ...P(-0.12 * bl, 0.26 * bh, wx + s * 0.02), 0.2, 0.3, 1.1));
    for (let i = 0; i < nb; i++) {
      const col = i === nb - 1 && o.cBoutAiles ? o.cBoutAiles : cA;
      const m = plume(g, col, ...P(-0.2 * bl - i * 0.03, (0.1 - i * 0.12) * bh, wx), s * 0.1, -sa - 0.12, -ca, lp * (1 + 0.18 * i), 0.1, 0.04, "v");
      if (i === nb - 1 && o.lueurBout) m.material = matLueur(col, o.lueurBout);
    }
    etiq(g, n0, "aile" + _cote(s));
  }
  // ---- la tête ----
  const hp = P(0.36 * bl + 0.08, (o.cou ?? 0.14) + 0.12), yT = hp[1], zT = hp[2], r0 = 0.3 * hs;
  let n0 = g.children.length;
  boule(g, r0, cTe, 0, yT, zT, 1.02, o.testeLong ? 0.95 : 1, o.testeLong ? 1.12 : 1);
  if (o.cou) boule(g, 0.22 * hs, cTe, 0, yT - 0.18 * hs, zT - 0.08 * hs, 0.85, 1.2, 0.9);
  for (const s of _COTES) boule(g, 0.13 * hs, o.cJoues ?? cTe, s * 0.19 * hs, yT - 0.08 * hs, zT + 0.1 * hs, 0.8, 0.9, 0.9);
  if (o.joueRose) for (const s of _COTES) tache(g, 0.07 * hs, o.joueRose, s * 0.24 * hs, yT - 0.06 * hs, zT + 0.17 * hs, s * 0.7, 0, 0.7, 0.3);
  const bec = o.bec || "court", cb = o.cBec ?? 0xf09060;
  if (bec === "court") { pointe(g, 0.075 * hs, 0.2 * hs, cb, 0, yT - 0.03 * hs, zT + 0.33 * hs, Math.PI / 2, 0, 0, 7); boule(g, 0.05 * hs, cb, 0, yT - 0.08 * hs, zT + 0.28 * hs, 1.1, 0.5, 1.3); }
  if (bec === "long") {                                                                                                           // le loriot : bec fin et pointu, un peu plus long
    pointe(g, 0.07 * hs, 0.34 * hs, cb, 0, yT - 0.04 * hs, zT + 0.4 * hs, Math.PI / 2, 0, 0, 7);
    boule(g, 0.045 * hs, cb, 0, yT - 0.08 * hs, zT + 0.3 * hs, 1.1, 0.5, 1.4);
  }
  if (bec === "crochu") {                                                                                                         // le cacatoès : bec fort et courbé
    boule(g, 0.15 * hs, cb, 0, yT - 0.06 * hs, zT + 0.3 * hs, 0.85, 1.05, 1.0);
    pointe(g, 0.1 * hs, 0.2 * hs, cb, 0, yT - 0.14 * hs, zT + 0.38 * hs, Math.PI * 0.82, 0, 0, 7);
    boule(g, 0.075 * hs, o.cBec2 ?? 0x55555e, 0, yT - 0.2 * hs, zT + 0.29 * hs, 1.1, 0.6, 1.1);
  }
  const er = o.grosYeux === false ? 0.06 : 0.082;
  for (const s of _COTES) oeil(g, s * 0.15 * hs, yT + 0.05 * hs, zT + 0.2 * hs, er * hs);
  if (d.includes("masque")) for (const s of _COTES) boule(g, 0.1 * hs, o.cMasque ?? 0x1a1a20, s * 0.17 * hs, yT + 0.03 * hs, zT + 0.17 * hs, 0.4, 0.5, 2.4);       // le trait noir qui passe sur l'œil
  if (d.includes("sourcil")) for (const s of _COTES) boule(g, 0.04 * hs, o.cSourcil ?? c2, s * 0.13 * hs, yT + 0.17 * hs, zT + 0.19 * hs, 1.6, 0.55, 0.8);
  if (d.includes("touffe")) for (let i = -1; i <= 1; i++) plume(g, o.cTouffe ?? cTe, i * 0.05 * hs, yT + 0.27 * hs, zT + 0.03 * hs, i * 0.35, 1, 0.6 - Math.abs(i) * 0.3, 0.2 * hs, 0.06, 0.04, "v");                   // 3 petits cheveux sur le front
  if (d.includes("huppeCanari")) for (let i = 0; i < 4; i++) plume(g, i % 2 ? (o.cHuppe2 ?? cTe) : (o.cHuppe ?? cTe), 0, yT + 0.26 * hs, zT - 0.06 * hs - i * 0.04 * hs, 0, 1, -0.5 - i * 0.28, (0.3 - i * 0.025) * hs, 0.07, 0.04, "v", i % 2 ? 0 : 0.35);
  if (d.includes("huppe")) {                                                                                                      // la grande huppe en éventail : plumes recourbées de l'avant vers l'arrière
    const nh = o.nHuppe || 5, hh = o.huppeK || 1;
    for (let i = 0; i < nh; i++) {
      const w = nh === 1 ? 0.5 : i / (nh - 1), th = -0.2 + w * 1.3, base = [0, yT + 0.24 * hs, zT - 0.05 * hs - 0.12 * hs * w], col = o.cHuppe ?? C.jaune;
      const l1 = (0.3 + 0.12 * Math.sin(w * Math.PI)) * hs * hh;
      plume(g, col, base[0], base[1], base[2], 0, Math.cos(th), -Math.sin(th), l1, 0.085 * hs, 0.04, "v");
      const tip = [0, base[1] + Math.cos(th) * l1, base[2] - Math.sin(th) * l1];
      plume(g, o.cHuppeBout ?? col, tip[0], tip[1] - 0.02, tip[2], 0, Math.cos(th - 0.55), -Math.sin(th - 0.55), l1 * 0.7, 0.07 * hs, 0.035, "v", 0.4);
    }
  }
  if (d.includes("jabotPlumes")) for (let i = 0; i < 9; i++) {                                                                    // collerette de plumes autour du cou
    const ang = Math.PI * (0.05 + 0.9 * i / 8);
    plume(g, o.cJabot ?? c2, Math.cos(ang) * 0.2 * hs, yT - 0.2 * hs, zT - 0.02 * hs + Math.sin(ang) * 0.1, Math.cos(ang) * 0.8, -0.8, 0.5 + Math.sin(ang) * 0.4, 0.3 * hs, 0.09, 0.04, "v");
  }
  if (d.includes("couronne")) boule(g, 0.1 * hs, o.cCouronne, 0, yT + 0.25 * hs, zT + 0.02, 1.4, 0.4, 1.4);
  etiq(g, n0, "tete");
  n0 = g.children.length;
  // ---- la queue ----
  const q = o.queue || "courte", cq = o.cQueue ?? cA, tb = P(-0.46 * bl, 0.0), tl = o.longQueue ?? 0.5;
  const nq = q === "courte" ? 3 : (o.nQueue ?? 5);
  for (let i = 0; i < nq; i++) {
    const u = nq === 1 ? 0 : i / (nq - 1) - 0.5, col = (i % 2 === 0 || !o.cQueue2) ? cq : o.cQueue2;
    const L2 = (q === "courte" ? 0.34 : tl) * (1 - Math.abs(u) * 0.35);
    const m = plume(g, col, tb[0] + u * 0.1, tb[1] - 0.02, tb[2], u * 0.9, -sa * 1.0 - 0.1 - (q === "traine" ? 0.2 : 0), -ca, L2, q === "courte" ? 0.12 : 0.1, 0.04, "h");
    if (o.lueurQueue && (i === 0 || i === nq - 1 || i === (nq - 1) / 2)) { const mb = plume(g, o.cBoutQueue ?? 0xffe040, tb[0] + u * 0.1 + u * 0.9 * L2 * 0.8, tb[1] - 0.02 - (sa + 0.1 + (q === "traine" ? 0.2 : 0)) * L2 * 0.8, tb[2] - ca * L2 * 0.8, u * 0.9, -sa - 0.1, -ca, L2 * 0.25, 0.08, 0.04, "h", o.lueurQueue); }
  }
  etiq(g, n0, "queue");
  if (o.eclair) for (const s of _COTES) eclair(g, s * (0.5 * bw * 0.98 + 0.07), P(0, 0.12)[1], P(-0.06 * bl, 0)[2], o.eclairK ?? 0.3, o.eclair, "x", s, "aile" + _cote(s));
  for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
  marquerTete(g, yT, zT, 0.3 * hs, yT - 0.25 * hs, zT - 0.12, -1.2);
  g.userData.m = { yCorps: yC, yTete: yT, zTete: zT, jambe: J, pliees: true };
  g.userData.piv = { tete: [0, yT - 0.2 * hs, zT - 0.15], queue: [tb[0], tb[1], tb[2]], aileG: [0.3, P(0, 0.2)[1], P(0, 0.2)[2]], aileD: [-0.3, P(0, 0.2)[1], P(0, 0.2)[2]], patteG: [0.16, hipY, hz], patteD: [-0.16, hipY, hz] };
  return g;
}
FORMES.oiseauElec = oiseauElec;
ANIM.oiseauElec = (o, grand, g) => { const r = ANIM.oiseau(o, grand, g); Object.assign(r.p, g.userData.piv); return r; };

// ---------- grenouille + éclair sur le dos + gros yeux noirs + doigts à ventouses ----------
etendre("grenE", "grenouille", (g, o, grand, stade) => {
  if (o.taches) semer(g, o.nTaches ?? 9, grand ? 0.06 : 0.05, o.taches, 0, 0.55, 0, 0.69, 0.45, 0.66, -0.55, 0.45, 0.3, 1.15);
  if (o.yeuxNoirs) for (const s of [-1, 1]) { boule(g, 0.125, 0x14161c, s * 0.27, 1.06, 0.47, 1, 1, 1, true); boule(g, 0.04, 0xffffff, s * 0.3, 1.12, 0.57); }
  if (o.eclair) eclair(g, 0, 0.97, -0.05, o.eclairK ?? 0.3, o.eclair, "y", 1);
  if (o.ventouses) for (const s of [-1, 1]) for (const d of [-1, 0, 1]) boule(g, 0.05, o.ventouses, s * 0.45 + d * 0.085, 0.09, 0.7, 1, 0.7, 1, true);
});

// ---------- papillon + ailes fines et élégantes (Citronaile) ----------
etendre("papillonE", "insecte", (g, o, grand) => {
  if (o.ailesRelevees) {                                    // ailes dressées au-dessus du dos, comme un papillon posé : fines, bordées de sombre, avec une longue queue
    for (const m of g.children.slice()) if (m.isMesh && m.scale.y <= 0.1 && Math.abs(m.position.x) > 0.2) g.remove(m);
    const rim = o.cBord ?? 0xe6c41c, glow = o.points ?? C.orange;
    for (const s of [-1, 1]) {
      const n = "aile" + _cote(s), rz = -s * 0.3, x0 = s * 0.14;
      const aile = (r, c, y, z, sy, sz) => {
        const b = boule(g, r * 1.035, rim, x0 + s * 0.002, y, z, 0.028, sy * 1.0, sz * 1.1); b.rotation.z = rz; tg(b, n);
        const m = boule(g, r, c, x0, y, z, 0.05, sy, sz); m.rotation.z = rz; tg(m, n);
        const m2 = boule(g, r * 0.62, o.c4 ?? c, x0 + s * 0.014, y - r * 0.12, z - r * 0.08 * sz, 0.04, sy * 0.95, sz * 0.95); m2.rotation.z = rz; tg(m2, n);   // le cœur de l'aile, plus soutenu
      };
      aile(0.46, o.c, 1.52, 0.16, 1.0, 0.6);                                                                       // l'aile avant : longue et fine
      aile(0.36, o.c, 1.2, -0.36, 0.9, 0.62);                                                                       // l'aile arrière
      tg(pointe(g, 0.032, 0.62, rim, s * 0.17, 0.78, -0.62, Math.PI + 0.22, 0, 0, 5), n);                           // la longue queue fine de l'aile
      tg(boule(g, 0.04, glow, s * 0.17, 0.46, -0.72, 1, 1, 1.4, true), n);
      tg(tache(g, 0.1, glow, x0 + s * 0.06, 1.42, 0.3, s, 0, 0.1, 0.3, true), n);
      tg(pointe(g, 0.035, 0.18, rim, s * 0.22, 2.0, 0.34, 0.2, rz * 1.0, 0, 5), n);                                  // la pointe de l'aile
      if (o.eclair) eclair(g, s * 0.2, 1.35, -0.18, 0.28, o.eclair, "x", s, n);
    }
    boule(g, 0.17, o.cFourrure ?? 0xf2e6a0, 0, 0.9, 0.3, 1, 1, 1.05);                                               // une petite fourrure autour du corselet
  }
});
FORMES.papillonE = ((f) => (o, grand, stade) => f(Object.assign({ type: "papillon" }, o), grand, stade))(FORMES.papillonE);
ANIM.papillonE = (o, grand, g) => ANIM.insecte(Object.assign({}, o, { type: "papillon" }), grand, g);

// ---------- la gazelle (3 stades) : fine, cou long, bande sombre au flanc, cornes en lyre ----------
function gazelle(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.creme, cb = o.cBande ?? 0x5a3a22, cn = o.cNoir ?? 0x2e2620, jb = o.jambe ?? 0.7, y = jb + 0.34;
  boule(g, 0.5, c, 0, y, 0, 0.58, 0.66, 1.35);
  boule(g, 0.45, c2, 0, y - 0.13, 0.05, 0.5, 0.45, 1.25);
  boule(g, 0.3, c, 0, y + 0.03, -0.46, 0.9, 0.95, 1.0);
  boule(g, 0.22, c2, 0, y + 0.0, -0.7, 0.8, 0.9, 0.4);                               // le miroir blanc de la croupe
  for (const s of [-1, 1]) boule(g, 0.5, cb, s * 0.21, y - 0.05, 0.0, 0.26, 0.11, 1.15);   // la bande sombre du flanc
  const nom = (pz, px) => "patte" + (pz > 0 ? "Av" : "Ar") + _cote(px);
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const X = px * 0.16, Z = pz * 0.42, n = nom(pz, px), pc = o.cPattes ?? c;
    tg(lien(g, [X, y - 0.08, Z], [X * 1.05, jb * 0.46, Z + pz * 0.02], 0.1, 0.055, pc, 7), n);
    tg(lien(g, [X * 1.05, jb * 0.46, Z + pz * 0.02], [X, 0.07, Z], 0.05, 0.045, pc, 7), n);
    tg(boule(g, 0.06, cn, X, 0.045, Z + 0.015, 1, 0.75, 1.3), n);
    if (o.genoux && pz > 0) tg(boule(g, 0.075, o.genoux, X, jb * 0.5, Z - 0.02, 1, 1.3, 1), n);
  }
  const nk = o.cou ?? 0.5, yb = y + 0.2, zb = 0.4, yt = yb + nk, zt = zb + 0.3 * nk + 0.06;
  tg(lien(g, [0, yb - 0.04, zb - 0.05], [0, yt, zt], 0.19, 0.095, c, 8), "tete");
  if (o.criniere) tg(boule(g, 0.19, o.criniere, 0, yb + nk * 0.35, zb + 0.1 + nk * 0.1, 0.9, 1.4 + nk * 0.4, 0.9), "tete");
  const yh = yt + 0.08, zh = zt + 0.1;
  tg(boule(g, 0.16, c, 0, yh, zh, 0.85, 0.9, 1.1), "tete");
  tg(boule(g, 0.1, o.cMuseau ?? c2, 0, yh - 0.05, zh + 0.17, 0.8, 0.8, 1.3), "tete");
  tg(boule(g, 0.04, cn, 0, yh - 0.03, zh + 0.3, 1.1, 0.9, 0.9, true), "tete");
  for (const s of [-1, 1]) {
    tg(boule(g, 0.02, cb, s * 0.095, yh - 0.04, zh + 0.12, 0.5, 0.5, 2.6), "tete");                 // trait sombre du museau à l'œil
    oeil(g, s * 0.115, yh + 0.045, zh + 0.07, 0.045, "tete");
    tg(pointe(g, 0.06, 0.24, c, s * 0.2, yh + 0.1, zh - 0.1, 0, -s * 1.15, 0, 6), "tete");
    tg(pointe(g, 0.035, 0.17, o.cOreille ?? C.rose, s * 0.2, yh + 0.1, zh - 0.08, 0, -s * 1.15, 0, 6), "tete");
  }
  const hl = o.cornes ?? 0;
  if (hl > 0) for (const s of [-1, 1]) {
    const pts = [];
    for (let t = 0; t <= 6; t++) { const u = t / 6; pts.push([s * (0.07 + 0.14 * Math.sin(u * 2.9)), yh + 0.11 + hl * u, zh - 0.07 - 0.3 * hl * Math.sin(u * 2.4) + 0.06 * hl * u * u]); }
    for (let k = 0; k < 6; k++) tg(lien(g, pts[k], pts[k + 1], 0.05 * (1 - k / 8), 0.05 * (1 - (k + 1) / 8), o.cCornes ?? cn, 6), "tete");
    if (grand) for (let k = 1; k < 6; k++) tg(boule(g, 0.04 * (1 - k / 8), 0x6a5a48, pts[k][0], pts[k][1], pts[k][2], 1.5, 0.55, 1.5), "tete");
    if (o.boutCornes) tg(boule(g, 0.035, o.boutCornes, pts[6][0], pts[6][1], pts[6][2], 1, 1, 1, true), "tete");
  }
  const pq = [0, y + 0.08, -0.6];
  tg(lien(g, pq, [0, y - 0.1, -0.78], 0.045, 0.04, c, 6), "queue");
  tg(boule(g, 0.07, cn, 0, y - 0.15, -0.82, 1, 1.4, 1), "queue");
  if (o.taches) for (let i = 0; i < o.taches; i++) {
    const t = -0.7 + ((i * 0.381966) % 1) * 1.4, phi = 0.25 + ((i * 0.618034) % 1) * 0.9, sd = i % 2 ? 1 : -1;
    const k = Math.sqrt(1 - t * t), px = sd * Math.cos(phi) * 0.29 * k, py = y + Math.sin(phi) * 0.33 * k, pz = t * 0.675;
    tache(g, 0.04, c2, px * 1.02, py * 1.0 + 0.0, pz, px / (0.29 * 0.29), (py - y) / (0.33 * 0.33), pz / (0.675 * 0.675), 0.3);
  }
  if (o.eclair) for (const s of [-1, 1]) eclair(g, s * 0.325, y + 0.04, -0.02, o.eclairK ?? 0.28, o.eclair, "x", s);
  g.userData.m = { L: 1, H: 0.7, W: 0.6, jambe: jb, yCorps: y, yTete: yh, zTete: zh, hs: 1, yq: y, zq: -0.6, cou: nk };
  g.userData.piv = _anPattesquad({ tete: [0, yb, zb - 0.05], queue: pq }, 0.16, jb + 0.05, 0.42, -0.42);
  marquerTete(g, yh, zh, 0.17, yh - 0.2, zh - 0.2, -0.4);
  return g;
}
FORMES.gazelle = gazelle;
ANIM.gazelle = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- le tarsier (2 stades) : agrippé à un tronc, énormes yeux, oreilles de chauve-souris, longue queue ----------
function tarsier(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = grand ? 1.1 : 1, cb = o.cBois ?? 0x7a5232;
  boule(g, 0.42, 0x5a8a40, 0, 0.03, -0.35, 1, 0.12, 1);                                                      // une touffe de mousse au pied
  tube(g, 0.1, 0.13, 2.0, cb, 0, 1.0, -0.42);                                                                 // le tronc
  lien(g, [0, 1.6, -0.42], [0.45, 2.0, -0.5], 0.05, 0.035, cb, 6);
  for (let i = 0; i < 3; i++) boule(g, 0.1, 0x5da04a, 0.2 + i * 0.13, 1.8 + i * 0.1, -0.5 + (i % 2) * 0.08, 1.6, 0.35, 1).rotation.z = 0.5;
  // le corps agrippé : ovale debout, ventre clair
  boule(g, 0.33, c, 0, 0.9, -0.04, 0.9, 1.3, 0.9).userData.p = "corps";
  boule(g, 0.28, c2, 0, 0.88, 0.07, 0.8, 1.15, 0.7).userData.p = "corps";
  // la tête : large, très grands yeux
  const yh = 1.48 * (grand ? 1.02 : 1);
  tg(boule(g, 0.31 * K, c, 0, yh, 0.03, 1.12, 0.92, 1.0), "tete");
  tg(boule(g, 0.17 * K, c2, 0, yh - 0.13, 0.27, 1.1, 0.8, 0.8), "tete");
  tg(boule(g, 0.045, 0xd88a90, 0, yh - 0.1, 0.4, 1, 0.8, 0.8), "tete");
  tg(boule(g, 0.03, 0x4a3030, 0, yh - 0.19, 0.38, 1.6, 0.5, 0.6), "tete");
  for (const s of [-1, 1]) {
    tg(boule(g, 0.19 * K, o.cOeil ?? 0xf0c030, s * 0.19 * K, yh + 0.04, 0.2 * K, 1, 1, 0.75, true), "tete");
    tg(boule(g, 0.125 * K, 0x14161c, s * 0.2 * K, yh + 0.04, 0.3 * K, 1, 1, 0.7, true), "tete");
    tg(boule(g, 0.04 * K, 0xffffff, s * 0.23 * K, yh + 0.1, 0.38 * K), "tete");
    tg(boule(g, 0.15 * K * (grand ? 1.25 : 1), o.cOreille ?? c2, s * 0.37 * K, yh + 0.2, -0.04, 0.35, 1.35, 1), "tete");   // grandes oreilles rondes
    tg(boule(g, 0.1 * K * (grand ? 1.25 : 1), C.rose, s * 0.385 * K, yh + 0.2, -0.0, 0.3, 1.3, 0.8), "tete");
  }
  if (grand) for (let i = 0; i < 3; i++) tg(pointe(g, 0.05, 0.2 + (i === 1 ? 0.1 : 0), c2, (i - 1) * 0.1, yh + 0.3, 0.02, -0.2 + (i === 1 ? -0.15 : 0), (i - 1) * 0.3, 0, 5), "tete");   // un épi de poils sur le front
  // les bras longs, doigts très longs sur le tronc
  for (const s of [-1, 1]) {
    const n = "patteAv" + _cote(s);
    tg(lien(g, [s * 0.26, 1.15, 0.0], [s * 0.2, 1.3, -0.2], 0.075, 0.055, c, 6), n);
    for (const d of [-1, 0, 1]) tg(lien(g, [s * 0.2, 1.3, -0.2], [s * (0.2 + d * 0.055), 1.46, -0.3], 0.02, 0.014, c2, 4), n);
    const m = "patteAr" + _cote(s);
    tg(lien(g, [s * 0.22, 0.85, 0.0], [s * 0.34, 0.6, 0.18], 0.13, 0.085, c, 6), m);
    tg(lien(g, [s * 0.34, 0.6, 0.18], [s * 0.17, 0.5, -0.22], 0.075, 0.055, c, 6), m);
    for (const d of [-1, 0, 1]) tg(lien(g, [s * 0.17, 0.5, -0.22], [s * (0.17 + d * 0.05), 0.34, -0.31], 0.02, 0.014, c2, 4), m);
  }
  // la queue : fine et longue, qui retombe, avec un petit pinceau au bout
  const q = [[0, 0.62, -0.28], [0, 0.4, -0.7], [0.1, 0.18, -1.0], [0.38, 0.1, -1.1], [0.6, 0.16, -0.95]];
  for (let i = 0; i < q.length - 1; i++) tg(lien(g, q[i], q[i + 1], 0.045, 0.035, c, 6), "queue");
  tg(boule(g, grand ? 0.12 : 0.09, o.cBout ?? c2, 0.66, 0.19, -0.9, 1, 1, 1.5), "queue");
  if (o.eclair) for (const s of [-1, 1]) eclair(g, s * 0.31, 0.95, 0.06, 0.2, o.eclair, "x", s);
  g.userData.piv = { tete: [0, yh - 0.2, 0.0], queue: [0, 0.62, -0.28], patteAvG: [0.26, 1.15, 0], patteAvD: [-0.26, 1.15, 0], patteArG: [0.22, 0.85, 0], patteArD: [-0.22, 0.85, 0] };
  marquerTete(g, yh, 0.1, 0.3 * K, yh - 0.2, -0.1, -0.5);
  return g;
}
FORMES.tarsier = tarsier;
ANIM.tarsier = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- le poisson-chat (2 stades) : grande tête plate, quatre barbillons, nageoire adipeuse ----------
function silure(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, cn = o.cNageoires ?? c, y = 0.8, K = grand ? 1.1 : 1;
  const sect = [[0.62, 0.3], [0.38, 0.36], [0.1, 0.35], [-0.18, 0.3], [-0.45, 0.23], [-0.7, 0.16], [-0.9, 0.1]];
  sect.forEach(([z, r], i) => {
    const nm = i >= 4 ? "queue" : undefined;
    tg(boule(g, r * K, c, 0, y, z * K, 0.85, 0.95, 1.55), nm);
    tg(boule(g, r * K * 0.9, c2, 0, y - r * 0.28 * K, z * K, 0.78, 0.7, 1.55), nm);
  });
  boule(g, 0.4 * K, c, 0, y - 0.04, 0.62 * K, 1.2, 0.62, 1.15);                                                  // la tête large et plate
  boule(g, 0.3 * K, c2, 0, y - 0.15, 0.7 * K, 1.1, 0.4, 1.1);
  boule(g, 0.12 * K, 0x2a2420, 0, y - 0.07, 1.03 * K, 2.6, 0.5, 0.6);                                              // la bouche
  for (const s of [-1, 1]) {
    boule(g, 0.065 * K, 0xffffff, s * 0.22 * K, y + 0.12 * K, 0.78 * K); boule(g, 0.045 * K, 0x14161c, s * 0.23 * K, y + 0.13 * K, 0.82 * K, 1, 1, 1, true);
    // quatre barbillons : deux longs sur les coins de la bouche, deux courts sous le menton
    const L1 = o.barbes ?? 1;
    lien(g, [s * 0.34 * K, y - 0.06, 1.02 * K], [s * 0.7 * K * L1, y + 0.02, 1.22 * K], 0.022, 0.012, o.cBarbes ?? C.creme, 5);
    lien(g, [s * 0.7 * K * L1, y + 0.02, 1.22 * K], [s * 1.0 * K * L1, y - 0.1, 1.12 * K], 0.012, 0.007, o.cBarbes ?? C.creme, 5);
    lien(g, [s * 0.1 * K, y - 0.16, 1.0 * K], [s * 0.26 * K * L1, y - 0.24, 1.2 * K], 0.017, 0.009, o.cBarbes ?? C.creme, 5);
    if (o.etincelles) boule(g, 0.045, o.etincelles, s * 1.0 * K * L1, y - 0.1, 1.12 * K, 1, 1, 1, true);
  }
  // nageoires : dorsale à épine, adipeuse, anale, pectorales à épine, queue en croissant
  pointe(g, 0.16 * K, 0.4 * K, cn, 0, y + 0.43 * K, 0.18 * K, -0.35, 0, 0, 4).scale.x = 0.18;
  tg(pointe(g, 0.1 * K, 0.22 * K, o.cAdip ?? cn, 0, y + 0.22 * K, -0.55 * K, -0.5, 0, 0, 4), "queue").scale.x = 0.25;
  tg(boule(g, 0.28 * K, cn, 0, y - 0.3 * K, -0.4 * K, 0.1, 0.45, 1.6), "queue");
  for (const s of [-1, 1]) {
    const m = boule(g, 0.2 * K, cn, s * 0.42 * K, y - 0.14 * K, 0.35 * K, 1.1, 0.09, 0.7); m.rotation.set(0, s * 0.45, -s * 0.5); m.userData.p = "nageoire" + _cote(s);
    for (const q of [-0.5, 0.5]) { const t = boule(g, 0.17 * K, cn, 0, y + q * 0.34 * K, -1.05 * K, 0.1, 1.0, 0.7); t.rotation.x = -q * 0.9; t.userData.p = "queue"; }
  }
  const nt = Math.round(o.nTaches ?? 12);
  for (let i = 0; i < nt; i++) {
    const zz = 0.5 - ((i * 0.381966) % 1) * 1.2, ph = 0.3 + ((i * 0.618034) % 1) * 0.9, sd = i % 2 ? 1 : -1, r = 0.3 * K * (zz > 0.1 ? 1.05 : 0.8);
    if (o.cTaches) tache(g, 0.04 * K, o.cTaches, sd * Math.cos(ph) * r * 0.85, y + Math.sin(ph) * r * 0.95, zz * K, sd * Math.cos(ph), Math.sin(ph) * 0.9, 0, 0.3);
  }
  if (o.eclair) for (const s of [-1, 1]) eclair(g, s * 0.325 * K, y + 0.0, -0.1 * K, 0.34 * K, o.eclair, "x", s);
  g.userData.piv = { queue: [0, y, -0.45 * K], nageoireG: [0.35 * K, y - 0.1, 0.35 * K], nageoireD: [-0.35 * K, y - 0.1, 0.35 * K] };
  marquerTete(g, y + 0.1, 0.9 * K, 0.35, y, 0.5, -0.3);
  return g;
}
FORMES.silure = silure;
ANIM.silure = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- la chrysalide : suspendue à une brindille, elle se balance doucement ----------
function chrysalide(o) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.jaune, yA = 1.75;
  boule(g, 0.4, 0x5a8a40, 0, 0.03, -0.1, 1, 0.12, 1);
  tube(g, 0.045, 0.07, yA + 0.1, 0x7a5232, 0, (yA + 0.1) / 2, -0.1);
  lien(g, [0, yA, -0.1], [0, yA + 0.04, 0.22], 0.045, 0.035, 0x7a5232, 6);
  for (const s of [-1, 1]) boule(g, 0.12, 0x5da04a, s * 0.14, 0.9 + (s > 0 ? 0.25 : 0), -0.1, 1.5, 0.3, 0.9).rotation.z = -s * 0.5;
  const yt = yA - 0.02, zt = 0.22;
  const T = (m) => tg(m, "tete");
  T(lien(g, [0, yt + 0.03, zt], [0, yt - 0.22, zt], 0.014, 0.014, 0xf0f0e0, 4));                                   // le fil de soie
  T(boule(g, 0.1, c, 0, yt - 0.28, zt, 1, 0.8, 1));
  T(boule(g, 0.3, c, 0, yt - 0.7, zt, 0.78, 1.55, 0.8));                                                         // le corps
  T(boule(g, 0.2, c2, 0, yt - 0.62, zt + 0.17, 0.6, 1.35, 0.5, true));                                           // le ventre doré
  T(pointe(g, 0.2, 0.5, c, 0, yt - 1.24, zt, Math.PI, 0, 0, 8));                                                 // la pointe du bas
  for (const [y, r] of [[-0.55, 0.22], [-0.8, 0.25], [-1.0, 0.18]]) T(boule(g, r * 0.9, c2, 0, yt + y, zt + 0.13, 1.5, 0.12, 0.6, true));     // des bandes dorées
  for (let i = 0; i < 6; i++) T(boule(g, 0.03, c2, Math.sin(i * 2.4) * 0.18, yt - 0.5 - (i % 3) * 0.2, zt + 0.22 - Math.abs(Math.sin(i * 2.4)) * 0.07, 1, 1, 1, true));
  if (o.eclair) eclair(g, 0, yt - 0.78, zt + 0.265, 0.36, o.eclair, "y", 1, "tete");
  g.userData.piv = { tete: [0, yt, zt] };
  marquerTete(g, yt - 0.7, zt + 0.2, 0.3, yt - 0.5, zt, -0.2);
  return g;
}
FORMES.chrysalide = chrysalide;
ANIM.chrysalide = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ===================================== les familles =====================================
const JAUNE_ECLAIR = 0xffe040, BLEU_ELEC = 0x58b8ff;
ajouterEspeces({
  // ----- 166 : canari -> canari vif (boule jaune, front à trois cheveux) -> canari doré (élancé, huppe, longue traîne)
  Canarillon: ["oiseauElec", { type: "canari", angle: 0.14, bw: 1.0, bh: 1.05, bl: 1.0, c: 0xffd81c, c2: 0xfff09a, cAiles: 0xf2c010, cTete: 0xffd81c, tete: 1.28, jambe: 0.1, bec: "court", cBec: 0xf09060, cPattes: 0xe0a080, joueRose: 0xff9a88, fx: ["touffe"], cTouffe: 0xf2b010, queue: "courte", cQueue: 0xf2c010, nPlumes: 2, longAile: 0.26 }],
  // ----- 167 : léopard : bébé aux taches pleines, jeune aux rosettes, grand léopard doré
  Pardillon: ["quadElec", { c: 0xf0bc58, c2: 0xfff2d0, ventre: true, L: 0.85, H: 0.7, W: 0.66, jambe: 0.24, jl: 0.125, tete: 1.35, museau: 0.35, oreilles: "rondes", cOreilles: 0xf0bc58, cOreillesDos: 0x3a2818, cOreillesInt: 0xf6c8b0, cPieds: 0xfff2d0,
    queue: "longue", cQueue: 0xf0bc58, queueK: 0.8, cAnneaux: 0x3a2818, queueBout: 0x3a2818, marques: { type: "pleines", n: 11, r: 0.065, c: 0x4a3420 }, fx: ["larmes", "moustaches"] }],
  // ----- 168 : serval aux grandes oreilles
  Servalou: ["quadElec", { c: 0xf4dc6a, c2: 0xfff6dc, ventre: true, L: 0.85, H: 0.6, W: 0.5, jambe: 0.44, jl: 0.075, tete: 0.95, museau: 0.5, oreilles: "grandes", grandesOreilles: { k: 1.0, c: 0xf4dc6a, ci: 0xfff0dc },
    queue: "courte", cQueue: 0xf4dc6a, queueBout: 0x2a2420, cAnneaux: 0x2a2420, cou: 0.1, marques: { type: "pleines", n: 14, r: 0.05, c: 0x2e2418 }, fx: ["rayuresCou", "moustaches"] }],
  // ----- 169 : mangouste
  Mangouti: ["quadElec", { c: 0xb98a4c, c2: 0xf0d8a0, L: 1.35, H: 0.5, W: 0.46, jambe: 0.16, jl: 0.065, tete: 1.0, museau: 1.15, oreilles: "petites", cOreilles: 0x6a4a28, queue: "touffue", queueK: 0.75, cQueue: 0xa87a3c, cPattes: 0x6a4a28, cMasque: 0x4a3018, fx: ["masque", "moustaches"] }],
  // ----- 170 : gazelle
  Gazillon: ["gazelle", { c: 0xdcae70, c2: 0xfaf0dc, cBande: 0x7a5232, jambe: 0.5, cou: 0.38, cornes: 0, taches: 12 }],
  // ----- 171 : minuscule grenouille dorée
  Dorillon: ["grenE", { c: 0xf2b822, c2: 0xfbe07a, taches: 0x2a3a6a, nTaches: 8 }],
  // ----- 172 : loriot -> noir et jaune, corps horizontal, bec fin (très différent du canari)
  Loriolet: ["oiseauElec", { type: "loriot", angle: 0.1, bw: 0.85, bh: 0.8, bl: 1.5, c: 0xffd414, c2: 0xffe870, cAiles: 0x24242c, cTete: 0xffd414, tete: 1.0, jambe: 0.17, bec: "long", cBec: 0xe0505a, cPattes: 0x4a4a54, fx: ["masque"], cMasque: 0x1a1a20,
    queue: "mi", cQueue: 0x24242c, cQueue2: 0xffd414, nQueue: 5, longQueue: 0.42, nPlumes: 2, longAile: 0.42, cEpaule: 0xffd414, lueurEpaule: 0.3 }],
  // ----- 173 : chenille verte aux anneaux jaunes -> chrysalide -> papillon citron
  Citrillon: ["insecte", { type: "chenille", c: 0x8ed63c, c2: 0xf4e04a }],
  // ----- 174 : poisson-chat bleu ardoise
  Barbillon: ["silure", { c: 0x6f8fb4, c2: 0xdce8f0, cNageoires: 0x5a7898, cBarbes: 0xfff0a0, cTaches: 0x24385a, nTaches: 14 }],
  // ----- 175 : tarsier
  Tarsinou: ["tarsier", { c: 0xc8a064, c2: 0xe8d4a4, cOreille: 0xb88e58, cOeil: 0xf0c030 }],
  // ----- 176 : cacatoès blanc à huppe jaune
  Cacatin: ["oiseauElec", { type: "cacatoes", angle: 0.95, bw: 0.95, bh: 1.0, bl: 1.2, c: 0xf8f8f4, c2: 0xffffff, cAiles: 0xefefe8, cTete: 0xfafaf6, tete: 1.12, jambe: 0.1, bec: "crochu", cBec: 0x6a6a74, cPattes: 0x8a8a92, cou: 0.1,
    fx: ["huppe"], nHuppe: 3, huppeK: 0.8, cHuppe: 0xffd820, cHuppeBout: 0xf6b818, queue: "courte", cQueue: 0xf4f4ee, nPlumes: 2, longAile: 0.3 }],
}, {
  // ===== l'ancienne famille Étincelou : seul le 3e stade (2e case) est nouveau =====
  // Orajaure : grand loup chef bleu-ardoise, port fier, GRANDE collerette dorée, crinière en éclair le long du dos, gemme au front, panache qui brille
  Étincelou: [null, ["quadElec", { c: 0x8a98ac, c2: 0xfff0b8, ventre: true, bavoir: 0xf8f0d8, L: 1.3, H: 0.9, W: 0.82, jambe: 0.7, jl: 0.14, tete: 1.3, museau: 1.5, cou: 0.55, oreilles: "pointues", cOreilles: 0x8a98ac, cOreillesInt: 0xf4d83a,
    cPattes: 0x7a8698, cBas: 0x5e6a7c, queue: "panache", queueK: 1.5, cQueue: 0x8a98ac, cPanache2: 0xf4d83a, boutQueue: JAUNE_ECLAIR, fx: ["collerette", "criniereZigzag", "gemme"], cCollerette: 0xf4d83a, cCollerette2: 0xfff2b0, nCollerette: 14,
    cZig: 0xf4d83a, cZig2: 0xfff2b0, zigK: 0.9, brace: BLEU_ELEC, cGemme: BLEU_ELEC, eclair: JAUNE_ECLAIR, eclairK: 0.34, eclairY: -0.02, fier: 1 }]],
  // ===== les nouvelles familles : [stade 2, stade 3] =====
  Canarillon: [
    { angle: 0.46, bw: 0.8, bh: 0.9, bl: 1.28, c: 0xf6bc1c, c2: 0xfff0b0, cAiles: 0xe8900c, cTete: 0xf6bc1c, tete: 0.95, cou: 0.1, jambe: 0.22, cPattes: 0xe09068, joueRose: undefined, fx: ["huppeCanari"], cHuppe: 0xe8900c, cHuppe2: 0xffd860,
      queue: "traine", nQueue: 5, longQueue: 0.8, cQueue: 0xe8900c, cQueue2: 0xf6bc1c, lueurQueue: 0.5, cBoutQueue: 0xffc040, nPlumes: 4, longAile: 0.5, barresAiles: 0xfff0b0, cBoutAiles: 0xfff0b0, lueurBout: 0.3, eclair: 0xfff4a0, eclairK: 0.28 },     // Canarior : or et ambre, huppe, longue traîne
  ],
  Pardillon: [
    { L: 1.25, H: 0.76, W: 0.66, jambe: 0.42, jl: 0.12, tete: 1.12, museau: 0.5, c: 0xf0bc58, queueK: 1, marques: { type: "rosettes", n: 12, r: 0.07, c: 0x3a2818, c2: 0xc8963e }, bavoir: 0xfff2d0, fx: ["larmes", "moustaches", "frontPoils"], cFront: 0xfff2d0 },     // Pardoré : rosettes des deux côtés
    { L: 1.5, H: 0.88, W: 0.8, jambe: 0.55, jl: 0.15, tete: 1.08, museau: 0.55, c: 0xf6c460, c2: 0xfff4d8, echelle: 1.05, marques: { type: "rosettes", n: 13, r: 0.082, c: 0x3a2818, c2: 0xd4a040 }, queueK: 1.2,
      fx: ["larmes", "moustaches", "poilsDos", "joues2", "gemme"], cPoils: 0xfff2a0, cJouesPoils: 0xfff2d0, cGemme: BLEU_ELEC, brace: BLEU_ELEC },     // Léopardor : grand léopard doré, crête de poils clairs, gemme et bracelets bleus
  ],
  Servalou: [
    { L: 1.1, H: 0.66, W: 0.52, jambe: 0.72, jl: 0.075, cou: 0.28, tete: 0.98, museau: 0.55, grosYeux: false, grandesOreilles: { k: 1.35, c: 0xf4dc6a, ci: 0xfff0dc, pointe: JAUNE_ECLAIR, lueur: 0.5 }, marques: { type: "pleines", n: 16, r: 0.05, c: 0x2e2418 },
      fx: ["rayuresCou", "moustaches", "joues2", "gemme"], cGemme: BLEU_ELEC, brace: JAUNE_ECLAIR, eclair: 0x2e2418, eclairK: 0.22, eclairY: 0.02 },     // Servaldor : très haut sur pattes, immenses oreilles à bout lumineux
  ],
  Mangouti: [
    { c: 0xb88848, c2: 0xf6e4b0, bavoir: 0xf6e4b0, L: 1.55, H: 0.58, W: 0.5, jambe: 0.24, jl: 0.075, tete: 1.05, museau: 1.15, fx: ["masque", "moustaches", "rayures", "poilsDos"], nRayures: 9, cRayures: 0x6a4220, cPoils: 0xe0b868, queueK: 0.95, cQueue: 0x9a7444, queueBout: 0xffd840,
      eclair: JAUNE_ECLAIR, eclairK: 0.2, eclairY: 0.15 },     // Mangoustor : rayée, crête de poils, queue au bout lumineux
  ],
  Gazillon: [
    { c: 0xd29a52, c2: 0xfaf0dc, cBande: 0x5a3a22, jambe: 0.72, cou: 0.56, cornes: 0.45, taches: 0, genoux: undefined, cCornes: 0x2e2620, eclair: undefined },     // Gazelline : jeune gazelle fauve, premières cornes
    { c: 0xc88a3c, c2: 0xfff6e4, cBande: 0x4a2c18, jambe: 0.9, cou: 0.78, cornes: 0.85, genoux: 0x2e2620, criniere: 0xf0d8a8, boutCornes: 0xf4d848, eclair: JAUNE_ECLAIR, eclairK: 0.3, cCornes: 0x2e2620 },     // Gazélor : cornes en lyre, éclairs dorés
  ],
  Dorillon: [
    { c: 0xf8c020, c2: 0xfff09a, taches: 0x2a3a6a, nTaches: 10, yeuxNoirs: true, ventouses: 0xfff4b0, eclair: 0x2a261c, eclairK: 0.34 },     // Dorabelle
  ],
  Loriolet: [
    { angle: 0.36, bl: 1.7, bh: 0.85, bw: 0.8, cou: 0.14, jambe: 0.36, tete: 0.95, c: 0xffd414, cTete: 0xffd414, cBec: 0xd03c3c, queue: "longue", nQueue: 5, longQueue: 0.72, nPlumes: 4, longAile: 0.62, cEpaule: 0xffe030, lueurEpaule: 0.55, barresAiles: 0xffee80, cBoutAiles: 0xf8f4d8,
      jabot: 0xffe870, eclair: 0xffee66, eclairK: 0.3 },     // Loriotor : fier, longues ailes noires à épaulette lumineuse, queue noire bordée de jaune
  ],
  Citrillon: [
    ["chrysalide", { c: 0x9ad44a, c2: 0xf4e04a }],                                                                                                   // Chrysanite
    ["papillonE", { type: "papillon", c: 0xf7e53c, c2: 0x8f9a34, c3: 0xf0d628, c4: 0xfff7a8, points: 0xf09a20, ailesRelevees: true, eclair: 0xd8741a }],             // Citronaile : papillon citron
  ],
  Barbillon: [
    { c: 0x3a78d8, c2: 0xf4f0b0, cNageoires: 0xf0c828, cTaches: 0x1a3a8a, nTaches: 8, barbes: 1.45, cBarbes: 0xfff060, etincelles: 0xfff060, eclair: 0xfff060, eclairK: 0.34, cAdip: 0xf0c828 },     // Barbotor : bleu électrique, nageoires jaunes, étincelles aux barbillons
  ],
  Tarsinou: [
    { c: 0xe2b455, c2: 0xf6e4b0, cOreille: 0xd8a64a, cBout: C.jaune, cOeil: 0xf8d040, eclair: 0x8a5a14 },     // Tarsidor : pelage doré, grosses oreilles, éclairs sur les flancs
  ],
  Cacatin: [
    { angle: 1.0, bl: 1.35, bh: 1.0, tete: 1.05, cou: 0.15, jambe: 0.22, cJoues: 0xfff6b0, nHuppe: 5, huppeK: 1.1, barresAiles: 0xf8e890, nPlumes: 3, longAile: 0.5, queue: "longue", nQueue: 4, longQueue: 0.55, cQueue: 0xf0eed8, cQueue2: 0xf8e060 },     // Cacatelle
    { angle: 1.05, bw: 1.05, bh: 1.1, bl: 1.5, tete: 1.15, cou: 0.2, jambe: 0.3, fx: ["huppe", "jabotPlumes"], cJabot: 0xfff4c8, nHuppe: 9, huppeK: 1.4, cHuppe: 0xffd820, cHuppeBout: 0xf08a18, barresAiles: 0xffe060, nPlumes: 4, longAile: 0.75, cBoutAiles: 0xffd820, lueurBout: 0.4,
      queue: "longue", nQueue: 5, longQueue: 0.8, cQueue: 0xf8e060, cQueue2: 0xffffff },     // Cacatuor : grande huppe en éventail, jabot de plumes
  ],
});
})();
