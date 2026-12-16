// Les modèles 3D des 20 familles VÉGÉTALES (n° 215 à 234 de CREATURES-200.md) : chêne, saule, pissenlit, tournesol, dionée, népenthès,
// nénuphar, lotus, cactus, pomme de terre, palmier, sapin, edelweiss, piment, coquelicot, aigrette de pissenlit, samare d'érable,
// chardon, joubarbe, prêle. Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js.
// Chaque famille a SA forme, créée ICI (FORMES.xxx / ANIM.xxx) ; le numéro du stade (1 à 4) est lu dans la forme (3e argument) qui
// ajoute des pièces à chaque stade. Tout est dans une fonction : rien n'est ajouté aux noms globaux. Les créatures-plantes ont un visage
// (deux yeux, une petite bouche, des joues), des racines-pattes qui trottinent et des feuilles-bras ; nénuphar et lotus flottent
// (le tapis reste sur l'eau), aigrette et samare planent (ailes = touffes ou ailes de samare).
// Pièces nommées : tete (tête, visage, couronne, fleur), patteArG/patteArD (racines-pieds), patteAvG/patteAvD (feuilles-bras),
// patteG/patteD + aileG/aileD (planeurs), sol (le tapis du nénuphar). Les noms de stades viennent de creatures.js (evolue_de).
"use strict";

(function () {
// ---------- les aides de ce fichier ----------
const cote = s => (s > 0 ? "G" : "D");
function T(m, nom) { m.userData.p = nom; return m; }
function brill(m) { m.material = _mat(m.material.color.getHex(), true); return m; }
const ENCRE = 0x1f1814, BOUCHE = 0x4a1c18;
// un visage posé sur un ellipsoïde (centre cx, cy, cz ; demi-axes ax, ay, az) : yeux ronds, reflets, petite bouche, joues
// options : ex (écart des yeux), ey (hauteur), k (taille), bouche ("sourire", "ouverte", "o", "petite"), joues (couleur), paup (couleur de paupière : yeux mi-clos), nom
function visage(g, cx, cy, cz, ax, ay, az, o = {}) {
  const ex = o.ex ?? 0.36, ey = o.ey ?? 0.12, k = o.k ?? 1, nom = o.nom ?? "tete";
  const zs = (u, v) => cz + az * Math.sqrt(Math.max(0.06, 1 - u * u - v * v));
  const r = Math.min(ax, ay) * 0.17 * k;
  for (const s of [-1, 1]) {
    const x = cx + s * ax * ex, y = cy + ay * ey, z = zs(ex, ey);
    T(boule(g, r * 1.4, 0xffffff, x, y, z - r * 0.15, 1, 1.12, 0.62), nom);
    T(boule(g, r * 0.95, ENCRE, x - s * r * 0.05, y - r * 0.05, z + r * 0.18, 1, 1.1, 0.62, true), nom);
    T(boule(g, r * 0.34, 0xffffff, x + r * 0.18, y + r * 0.32, z + r * 0.5), nom);
    if (o.paup) T(boule(g, r * 1.5, o.paup, x, y + r * 0.45, z - r * 0.02, 1.05, 0.78, 0.7), nom);
    if (o.joues) T(boule(g, r * 1.05, o.joues, cx + s * ax * (ex + 0.3), cy + ay * (ey - 0.3), zs(ex + 0.3, ey - 0.3) - r * 0.1, 1, 0.72, 0.4), nom);
  }
  const b = o.bouche ?? "sourire", yb = cy + ay * (ey - 0.4), zb = zs(0, ey - 0.4), w = r * (b === "petite" ? 0.7 : 1.0);
  if (b === "sourire" || b === "petite") {
    const m = _m(new THREE.TorusGeometry(w, w * 0.2, 4, 10, Math.PI), BOUCHE);
    m.rotation.z = Math.PI; m.position.set(cx, yb + w * 0.55, zb - w * 0.1); g.add(m); T(m, nom);
  } else if (b === "ouverte") {
    T(boule(g, w * 1.5, BOUCHE, cx, yb, zb - w * 0.2, 1.2, 0.9, 0.5), nom);
    T(boule(g, w * 0.9, 0xe8708a, cx, yb - w * 0.35, zb - w * 0.02, 1.1, 0.6, 0.4), nom);
  } else if (b === "none") { /* pas de bouche (la bouche est une pièce à part) */
  } else if (b === "o") T(boule(g, w * 0.7, BOUCHE, cx, yb, zb - w * 0.05, 1, 1.1, 0.45), nom);
}
// une feuille plate (ellipse allongée) : longueur L, base en (x, y, z), qui pointe dans la direction (dx, dy, dz)
function feuille(g, L, c, x, y, z, dx, dy, dz, large = 0.45, nom) {
  _V.set(dx, dy, dz).normalize();
  const m = boule(g, L / 2, c, x + _V.x * L / 2, y + _V.y * L / 2, z + _V.z * L / 2, large, 1, 0.14);
  m.quaternion.setFromUnitVectors(_Y, _V);
  if (nom) T(m, nom);
  return m;
}
// racine-pied : une petite galette avec trois orteils ; pivot de la patte en (x, hanche, 0)
function pied(g, s, x, r, c, c2) {
  const nom = "patteAr" + cote(s);
  T(boule(g, r, c, x, r * 0.5, r * 0.15, 1, 0.55, 1.4), nom);
  for (const d of [-1, 0, 1]) T(boule(g, r * 0.36, c2 ?? c, x + d * r * 0.5, r * 0.2, r * 1.15 - Math.abs(d) * r * 0.2, 1, 0.7, 1.2), nom);
}
// feuille-bras : tige qui part de l'épaule (x, y) vers l'extérieur et le bas, une feuille au bout
function bras(g, s, x, y, len, cT, cF, k = 1, pointe) {
  const nom = "patteAv" + cote(s), bx = x + s * len * 0.75, by = y - len * 0.6;
  T(lien(g, [x, y, 0.02], [bx, by, 0.1], 0.05 * k, 0.04 * k, cT, 6), nom);
  if (pointe) T(pointe(bx, by, s), nom);
  else T(feuille(g, len * 0.85, cF, bx - s * 0.02, by + 0.02, 0.1, s * 0.5, -0.9, 0.15, 0.5), nom);
}
// des grains de relief sur une surface sphérique (duvet, graines, taches) : n points répartis (angle d'or)
function semis(g, n, cx, cy, cz, rx, ry, rz, r, c, hMin = -0.6, hMax = 0.95, nom, sy = 1) {
  for (let i = 0; i < n; i++) {
    const h = hMin + (hMax - hMin) * ((i + 0.5) / n), a = i * 2.39996, q = Math.sqrt(1 - h * h);
    const m = boule(g, r, c, cx + Math.cos(a) * q * rx, cy + h * ry, cz + Math.sin(a) * q * rz, 1, sy, 1);
    if (nom) T(m, nom);
  }
}
// un petit point qui brille doucement (rosée, pollen, nectar, fruit) : matériau à émission légère, partagé par couleur
const _LUM = new Map();
function lumMat(c) {
  let mt = _LUM.get(c);
  if (!mt) { mt = new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: 0.5, shininess: 90 }); _LUM.set(c, mt); }
  return mt;
}
function lum(g, r, c, x, y, z, nom, sx = 1, sy = 1, sz = 1) {
  const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = lumMat(c); if (nom) T(m, nom); return m;
}
// une petite fleur : n pétales autour d'un cœur ; haut = tournée vers le ciel, sinon vers l'avant (+z)
function fleur(g, x, y, z, r, c, c2, nom, n = 5, haut = false) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a), d = haut ? [ca, 0.45, sa] : [ca, sa, 0.45];
    feuille(g, r * 1.5, c, x + d[0] * r * 0.15, y + d[1] * r * 0.15, z + d[2] * r * 0.15, d[0], d[1], d[2], 0.62, nom);
  }
  T(boule(g, r * 0.4, c2, x, y + (haut ? r * 0.12 : 0), z + (haut ? 0 : r * 0.12)), nom);
}
// un petit champignon rouge à pois (r = rayon du chapeau)
function champi(g, x, y, z, r, nom) {
  T(tube(g, r * 0.3, r * 0.38, r * 1.1, 0xf3ead2, x, y + r * 0.5, z), nom);
  T(boule(g, r, 0xd8453a, x, y + r * 1.1, z, 1, 0.6, 1), nom);
  for (let i = 0; i < 3; i++) T(boule(g, r * 0.2, 0xffffff, x + Math.cos(i * 2.1) * r * 0.5, y + r * 1.4, z + Math.sin(i * 2.1) * r * 0.5, 1, 0.5, 1), nom);
}
// l'animation commune : pivots lus dans g.userData.m (th = hauteur de la tête, z de la tête ; pieds [x, hanche] ; bras [x, épaule] ; ailes [x, y])
function animPlante(o, grand, g) {
  const u = g.userData.m || {}, p = { tete: [0, u.th ?? 0.9, u.tz ?? 0] };
  for (const s of [-1, 1]) {
    if (u.pieds) p[(u.mode === "oiseau" ? "patte" : "patteAr") + cote(s)] = [s * u.pieds[0], u.pieds[1], 0];
    if (u.bras) p["patteAv" + cote(s)] = [s * u.bras[0], u.bras[1], 0];
    if (u.ailes) p["aile" + cote(s)] = [s * u.ailes[0], u.ailes[1], 0];
  }
  if (u.queue) p.queue = u.queue;
  if (u.sol) p.sol = u.sol;
  return { mode: u.mode || "bipede", p, vol: u.vol || null, c: () => null };
}
const EN = [];                                                   // familles : [forme, premier stade, couleur]
function famille(forme, nom, c, fn) { FORMES[forme] = fn; ANIM[forme] = animPlante; EN.push([nom, forme, c]); }
const MARRON = 0x8a5a34, VERT = 0x4e9a3a, VERTF = 0x2f7a2c, VERTC = 0x8ccf5a, CHAIR = 0xe9c98e, ROSEJ = 0xf29aa6;

// =====================================================================================================
// CHÊNE : Glandou (gland) -> Chênillon (pousse) -> Chêneron (jeune chêne) -> Chênarque (grand chêne bonhomme)
// =====================================================================================================
function gland(g, x, y, z, r, nom, c = 0xc99a55) {
  T(boule(g, r, c, x, y, z, 1, 1.25, 1), nom);
  T(boule(g, r * 1.08, 0x7a4e2e, x, y + r * 0.95, z, 1, 0.62, 1.08), nom);
  T(tube(g, r * 0.1, r * 0.13, r * 0.4, 0x5e3a20, x, y + r * 1.45, z), nom);
}
famille("chene", "Glandou", 0xc99a55, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1;
  g.userData.m = { th: 0.62 + 0.3 * (s - 1), mode: "bipede" };
  if (s === 1) {
    T(boule(g, 0.42, 0xc99a55, 0, 0.62, 0, 1, 1.18, 1), "tete");
    T(boule(g, 0.47, 0x7a4e2e, 0, 1.03, 0, 1, 0.62, 1), "tete");
    T(tube(g, 0.05, 0.07, 0.2, 0x5e3a20, 0, 1.38, 0), "tete");
    semis(g, 12, 0, 1.03, 0, 0.47, 0.3, 0.47, 0.045, 0x5e3a20, 0.1, 0.95, "tete");
    T(feuille(g, 0.3, VERTC, 0.03, 1.42, 0, 0.5, 1, 0, 0.5), "tete");
    T(feuille(g, 0.22, VERT, -0.02, 1.4, 0, -0.6, 0.9, 0.1, 0.5), "tete"); lum(g, 0.035, 0xd8f6ff, 0.12, 1.66, 0.03, "tete");     // 2e feuille, une goutte de rosée
    visage(g, 0, 0.6, 0, 0.42, 0.5, 0.42, { joues: ROSEJ, ey: 0.08, bouche: "sourire" });
    g.userData.m.pieds = [0.2, 0.2]; g.userData.m.bras = [0.4, 0.62];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.15, 0x6a4526); bras(g, sg, sg * 0.4, 0.62, 0.32, VERT, VERTC, 1); }
    g.userData.m.th = 0.62;
  } else if (s === 2) {
    lien(g, [0, 0.2, 0], [0, 1.0, 0], 0.33, 0.27, MARRON, 9);
    for (let i = 0; i < 4; i++) boule(g, 0.07, 0x6a4526, Math.cos(i * 1.7) * 0.26, 0.4 + i * 0.17, Math.sin(i * 1.7 + 1) * 0.12 + 0.2, 1, 0.5, 0.3);
    T(boule(g, 0.36, CHAIR, 0, 0.66, 0.1, 1, 1.05, 0.75), "tete");
    visage(g, 0, 0.66, 0.1, 0.36, 0.38, 0.27, { joues: ROSEJ, bouche: "sourire", k: 1.25 });
    T(boule(g, 0.3, VERTF, 0, 1.18, 0, 1.2, 0.85, 1.1), "tete");                                  // la petite touffe de feuilles
    for (const a of [0, 2.1, 4.2]) T(feuille(g, 0.5, VERTC, Math.cos(a) * 0.1, 1.28, Math.sin(a) * 0.1, Math.cos(a) * 0.7, 0.8, Math.sin(a) * 0.7, 0.55), "tete");
    T(feuille(g, 0.45, VERTC, 0, 1.3, 0, 0, 1, 0.1, 0.5), "tete");
    gland(g, 0.2, 1.1, 0.28, 0.07, "tete");
    for (const [x, y, z] of [[-0.3, 1.32, 0.18], [0.3, 1.34, -0.12]]) { T(boule(g, 0.06, 0xe9a0b0, x, y, z, 1, 1.3, 1), "tete"); T(boule(g, 0.04, 0xf6d0d8, x, y + 0.07, z), "tete"); }   // des bourgeons roses
    lum(g, 0.04, 0xd8f6ff, 0.0, 1.62, 0.08, "tete");
    g.userData.m.th = 0.7; g.userData.m.pieds = [0.2, 0.22]; g.userData.m.bras = [0.3, 0.8];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.17, 0x6a4526, MARRON); bras(g, sg, sg * 0.3, 0.8, 0.4, MARRON, VERTC, 1.2); }
  } else if (s === 3) {
    lien(g, [0, 0.2, 0], [0, 1.25, 0], 0.4, 0.33, MARRON, 10);
    for (let i = 0; i < 5; i++) boule(g, 0.08, 0x6a4526, Math.cos(i * 1.9) * 0.34, 0.35 + i * 0.2, Math.sin(i * 1.9 + 1) * 0.15 + 0.22, 1, 0.5, 0.3);
    T(boule(g, 0.48, CHAIR, 0, 0.8, 0.16, 1, 1.05, 0.75), "tete");
    visage(g, 0, 0.8, 0.16, 0.48, 0.5, 0.32, { joues: ROSEJ, bouche: "sourire", k: 1.5 });
    for (const sg of [-1, 1]) { champi(g, sg * 0.36, 0.42, 0.12, 0.08); lien(g, [sg * 0.46, 1.5, 0.0], [sg * 0.5, 1.2, 0.02], 0.02, 0.018, 0xc8d06a, 4); for (const dy of [0, 0.07, 0.14]) T(boule(g, 0.035, 0xd8e07a, sg * 0.5, 1.2 + dy, 0.02, 1, 1.3, 1), "tete"); }   // champignons, chatons
    lum(g, 0.045, 0xd8f6ff, 0.12, 2.26, 0.1, "tete");
    const pts = [[0, 1.55, 0, 0.5, VERTF], [-0.42, 1.45, 0.05, 0.4, VERT], [0.42, 1.45, -0.02, 0.4, VERT], [-0.2, 1.8, -0.08, 0.38, VERTC], [0.24, 1.78, 0.05, 0.38, VERTC], [0, 1.4, -0.38, 0.4, VERTF], [0.04, 1.3, 0.34, 0.26, VERT]];
    for (const q of pts) T(boule(g, q[3], q[4], q[0], q[1], q[2]), "tete");
    for (const sg of [-1, 1]) { lien(g, [sg * 0.2, 1.2, 0.0], [sg * 0.28, 1.05, 0.12], 0.04, 0.03, 0x5e3a20, 5).userData.p = "tete"; gland(g, sg * 0.3, 0.92, 0.2, 0.08, "tete"); }
    g.userData.m.th = 0.9; g.userData.m.pieds = [0.25, 0.24]; g.userData.m.bras = [0.4, 1.0];
    for (const sg of [-1, 1]) {
      pied(g, sg, sg * 0.26, 0.2, 0x6a4526, MARRON);
      const nom = "patteAv" + cote(sg);
      T(lien(g, [sg * 0.38, 1.0, 0], [sg * 0.72, 0.85, 0.12], 0.08, 0.06, MARRON, 7), nom);
      T(boule(g, 0.17, VERT, sg * 0.78, 0.82, 0.14), nom); T(boule(g, 0.12, VERTC, sg * 0.86, 0.76, 0.2), nom);
    }
  } else {
    lien(g, [0, 0.2, 0], [0, 1.85, 0], 0.52, 0.4, MARRON, 11);
    for (let i = 0; i < 7; i++) boule(g, 0.09, 0x6a4526, Math.cos(i * 1.9) * 0.42, 0.32 + i * 0.18, Math.sin(i * 1.9 + 1) * 0.15 + 0.3, 1, 0.5, 0.3);
    T(boule(g, 0.66, CHAIR, 0, 0.96, 0.2, 1, 1.0, 0.62), "tete");
    visage(g, 0, 0.96, 0.2, 0.66, 0.62, 0.3, { joues: ROSEJ, bouche: "sourire", k: 1.55, ey: 0.14 });
    for (const sg of [-1, 1]) T(boule(g, 0.14, 0xf3f1e6, sg * 0.24, 1.33, 0.46, 1.6, 0.5, 0.6), "tete");       // sourcils blancs de sage
    T(boule(g, 0.22, 0xcfe39a, 0, 0.56, 0.44, 1.6, 0.6, 0.55), "tete");                                         // barbe de mousse
    for (const dx of [-0.24, 0, 0.24]) T(boule(g, 0.12, 0xcfe39a, dx, 0.5 - Math.abs(dx) * 0.4, 0.38, 0.8, 1.2, 0.6), "tete");
    fleur(g, -0.3, 0.52, 0.5, 0.06, 0xffffff, 0xf2c83a, "tete"); fleur(g, 0.34, 0.46, 0.46, 0.05, 0xf8b8c8, 0xf2c83a, "tete");
    const pts = [[0, 2.1, -0.15, 0.7, VERTF], [-0.7, 1.97, -0.1, 0.55, VERT], [0.7, 1.97, -0.15, 0.55, VERT], [-0.38, 2.45, -0.15, 0.5, VERTC], [0.4, 2.45, -0.1, 0.5, VERTC], [0, 2.03, -0.72, 0.55, VERTF], [0, 2.18, 0.2, 0.28, VERT], [-0.95, 1.7, -0.1, 0.35, VERTF], [0.95, 1.7, -0.1, 0.35, VERTF], [0, 2.65, -0.2, 0.38, VERTC]];
    for (const q of pts) T(boule(g, q[3], q[4], q[0], q[1], q[2]), "tete");
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.5; T(feuille(g, 0.34, i % 2 ? 0xe8a030 : 0xd8782a, Math.sin(a) * 0.5, 2.2, 0.28, Math.sin(a) * 0.6, 0.7, 0.5, 0.5), "tete"); }   // des feuilles d'automne en couronne
    lum(g, 0.06, 0xffe08a, 0.55, 2.7, 0.1, "tete"); lum(g, 0.05, 0xd8f6ff, -0.45, 2.85, 0.1, "tete");
    for (const sg of [-1, 1]) champi(g, sg * 0.46, 0.42, 0.22, 0.1, "tete");
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { const x = Math.sin(a) * 0.5; gland(g, x, 0.3 - Math.abs(a) * 0.1, 0.48, 0.07, "tete"); }
    g.userData.m.th = 1.0; g.userData.m.pieds = [0.3, 0.28]; g.userData.m.bras = [0.5, 1.2];
    for (const sg of [-1, 1]) {
      pied(g, sg, sg * 0.32, 0.25, 0x6a4526, MARRON);
      const nom = "patteAv" + cote(sg);
      T(lien(g, [sg * 0.46, 1.2, 0], [sg * 0.9, 1.05, 0.1], 0.12, 0.09, MARRON, 8), nom); T(lien(g, [sg * 0.9, 1.05, 0.1], [sg * 1.05, 0.7, 0.2], 0.09, 0.07, MARRON, 7), nom);
      T(boule(g, 0.2, VERT, sg * 1.08, 0.66, 0.22), nom); T(boule(g, 0.14, VERTC, sg * 1.18, 0.6, 0.3), nom); T(boule(g, 0.14, VERTF, sg * 1.02, 0.56, 0.3), nom);
    }
  }
  return g;
});

// =====================================================================================================
// SAULE : Salicot (chaton argenté) -> Saulinelle (jeune saule) -> Saulerêveur (grand saule rêveur, rideau de feuilles)
// =====================================================================================================
const ECORCE = 0xa8946e, SAULE = 0xa6d46a, SAULEF = 0x7fb858;
function retombe(g, n, cx, cy, cz, R, basY, c, longueur, skipFace = true, nom = "tete") {      // des branches pendantes en rideau (le visage reste dégagé)
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
    if (skipFace && sa > 0.25 && Math.abs(ca) < 0.95) continue;
    const L = longueur * (0.8 + 0.2 * ((i * 0.7) % 1)) * (skipFace && sa > -0.2 ? 0.55 : 1), x0 = ca * R * 0.55, z0 = sa * R * 0.55, x1 = ca * R * 1.05, z1 = sa * R * 1.05;
    const pts = [[x0, cy, z0 + cz], [x1 * 0.9, cy - L * 0.25, z1 + cz], [x1, cy - L * 0.6, z1 + cz], [x1 * 1.02, Math.max(basY, cy - L), z1 + cz]];
    for (let k = 0; k < 3; k++) T(lien(g, pts[k], pts[k + 1], 0.035 - k * 0.006, 0.03 - k * 0.006, 0x8aa85a, 5), nom);
    for (let k = 1; k < 4; k++) T(boule(g, 0.06, i % 2 ? SAULE : SAULEF, pts[k][0] + 0.03, pts[k][1], pts[k][2], 0.9, 1.5, 0.45), nom);
  }
}
famille("saule", "Salicot", 0xcfd3cc, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1;
  g.userData.m = { mode: "bipede" };
  const m = g.userData.m;
  if (s === 1) {
    T(boule(g, 0.46, 0xd6d9d2, 0, 0.66, 0, 1, 1.15, 1), "tete");
    for (let i = 0; i < 70; i++) {                                    // le duvet argenté
      const h = -0.8 + 1.75 * ((i + 0.5) / 70), a = i * 2.39996, q = Math.sqrt(1 - h * h), x = Math.cos(a) * q, z = Math.sin(a) * q;
      if (z > 0.35 && Math.abs(x) < 0.85 && h < 0.7 && h > -0.45) continue;
      T(boule(g, 0.075, i % 3 ? 0xf1f3ee : 0xc6cbc3, x * 0.5, 0.66 + h * 0.58, z * 0.5), "tete");
    }
    for (let i = 0; i < 5; i++) { const a = i * 1.26; T(pointe(g, 0.11, 0.24, 0x8a6a4a, Math.cos(a) * 0.3, 0.28, Math.sin(a) * 0.3, 0, 0, 0, 5), "tete"); }
    T(lien(g, [0, 1.2, 0], [0.12, 1.42, 0], 0.035, 0.03, 0x7a5a3a, 5), "tete");
    T(feuille(g, 0.32, SAULE, 0.12, 1.4, 0, 0.7, 0.8, 0, 0.35), "tete"); T(feuille(g, 0.26, SAULEF, 0.1, 1.38, 0, -0.5, 0.9, 0.2, 0.35), "tete");
    lum(g, 0.035, 0xd8f6ff, 0.2, 1.58, 0.0, "tete"); lum(g, 0.03, 0xffe9a0, -0.3, 1.0, -0.32, "tete");
    visage(g, 0, 0.62, 0.03, 0.46, 0.5, 0.46, { joues: ROSEJ, bouche: "sourire", k: 1.05, ey: 0.08 });
    m.th = 0.64; m.pieds = [0.2, 0.2]; m.bras = [0.44, 0.6];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.14, 0x8a6a4a); bras(g, sg, sg * 0.44, 0.6, 0.3, 0x8a9a6a, SAULE, 1); }
  } else if (s === 2) {
    lien(g, [0, 0.2, 0], [0.04, 1.2, 0], 0.27, 0.2, ECORCE, 9);
    T(boule(g, 0.36, 0xe9d9a8, 0, 0.7, 0.1, 1, 1.05, 0.7), "tete");
    visage(g, 0, 0.7, 0.1, 0.36, 0.38, 0.26, { joues: ROSEJ, bouche: "sourire", k: 1.25 });
    T(boule(g, 0.42, SAULEF, 0, 1.36, 0, 1.15, 0.85, 1.1), "tete");
    T(boule(g, 0.28, SAULE, 0.2, 1.52, 0.1), "tete");
    retombe(g, 9, 0, 1.32, 0, 0.55, 0.45, SAULE, 0.95);
    for (const [x, y, z] of [[0.36, 1.1, -0.3], [-0.4, 1.0, -0.2], [0.1, 0.95, -0.46]]) { lien(g, [x, y + 0.14, z], [x, y, z], 0.012, 0.012, 0xc8cf80, 4); T(boule(g, 0.05, 0xf2e08a, x, y - 0.03, z, 1, 1.6, 1), "tete"); }   // chatons dorés
    lum(g, 0.04, 0xd8f6ff, 0.2, 1.8, 0.1, "tete");
    m.th = 0.8; m.pieds = [0.22, 0.22]; m.bras = [0.26, 0.9];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.22, 0.18, 0x7a6a4a, ECORCE); bras(g, sg, sg * 0.26, 0.9, 0.42, ECORCE, SAULE, 1.2); }
  } else {
    lien(g, [0, 0.2, 0], [-0.05, 1.5, 0], 0.42, 0.3, ECORCE, 10);
    for (let i = 0; i < 4; i++) boule(g, 0.07, 0x84704e, Math.cos(i * 2.1) * 0.36, 0.4 + i * 0.2, Math.sin(i * 2.1 + 1) * 0.14 + 0.24, 1, 0.5, 0.3);
    T(boule(g, 0.62, 0xe9d9a8, 0, 0.9, 0.2, 1, 1.0, 0.65), "tete");
    visage(g, 0, 0.9, 0.2, 0.62, 0.6, 0.3, { joues: ROSEJ, bouche: "sourire", k: 1.65, ey: 0.1 });
    T(boule(g, 0.62, SAULEF, 0, 1.9, 0, 1.2, 0.8, 1.15), "tete");
    T(boule(g, 0.4, SAULE, -0.4, 2.06, 0.0), "tete"); T(boule(g, 0.4, SAULE, 0.4, 2.06, -0.1), "tete"); T(boule(g, 0.36, SAULE, 0, 2.23, -0.15), "tete");
    retombe(g, 16, 0, 1.85, 0, 0.9, 0.12, SAULE, 1.75);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 3.3; T(lien(g, [Math.cos(a) * 0.5, 1.8, Math.sin(a) * 0.5 - 0.15], [Math.cos(a) * 0.52, 1.48 - (i % 3) * 0.08, Math.sin(a) * 0.5 - 0.15], 0.012, 0.02, 0xc8cf80, 5), "tete"); }
    for (const [x, y, z] of [[-0.78, 0.42, -0.2], [0.82, 0.3, 0.2], [-0.7, 0.2, -0.55], [0.5, 0.18, -0.8], [0.88, 0.9, -0.1]]) lum(g, 0.045, 0xd8f6ff, x, y, z, "tete");   // des gouttes de rosée au bout des branches
    for (let i = 0; i < 5; i++) fleur(g, -0.5 + i * 0.25, 2.56 - Math.abs(i - 2) * 0.1, -0.1, 0.06, 0xfff2b0, 0xf2c83a, "tete", 5, true);     // petites fleurs de printemps dans la couronne
    m.th = 0.9; m.pieds = [0.3, 0.26]; m.bras = [0.42, 1.0];
    for (const sg of [-1, 1]) {
      pied(g, sg, sg * 0.3, 0.22, 0x7a6a4a, ECORCE);
      const nom = "patteAv" + cote(sg);
      T(lien(g, [sg * 0.4, 1.0, 0], [sg * 0.75, 0.8, 0.14], 0.09, 0.06, ECORCE, 7), nom);
      for (let k = 0; k < 4; k++) T(lien(g, [sg * 0.75, 0.8, 0.14], [sg * (0.85 + k * 0.03), 0.3 + k * 0.04, 0.16 + k * 0.05], 0.03, 0.02, 0x8aa85a, 5), nom);
      T(boule(g, 0.1, SAULE, sg * 0.78, 0.8, 0.14), nom);
    }
  }
  return g;
});

// =====================================================================================================
// PISSENLIT : Pissenou (bouton jaune) -> Duvelion (moitié jaune, moitié duvet) -> Pissenlion (crinière de pétales jaunes)
// =====================================================================================================
const JAUNEP = 0xf3c915, JAUNEF = 0xe6a810;
famille("pissenlit", "Pissenou", JAUNEP, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1;
  const m = g.userData.m = { mode: "bipede" };
  const collerette = (n, R, y, L) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3; feuille(g, L, i % 2 ? VERT : VERTF, Math.cos(a) * R * 0.3, y, Math.sin(a) * R * 0.3, Math.cos(a), -0.45, Math.sin(a), 0.5); g.children[g.children.length - 1].userData.p = undefined; } };
  if (s === 1) {
    lien(g, [0, 0.2, 0], [0, 0.7, 0], 0.15, 0.12, VERTC, 8);
    collerette(8, 1.0, 0.55, 0.55);
    T(boule(g, 0.5, JAUNEP, 0, 1.0, 0, 1, 0.95, 1), "tete");
    semis(g, 48, 0, 1.0, 0, 0.52, 0.5, 0.52, 0.09, JAUNEF, -0.3, 0.95, "tete");
    for (const sg of [-1, 1]) { lien(g, [sg * 0.1, 0.4, 0.1], [sg * 0.42, 0.62, 0.3], 0.025, 0.02, VERTC, 5); T(boule(g, 0.075, 0xf3c915, sg * 0.42, 0.66, 0.3, 1, 1.2, 1), "tete"); T(boule(g, 0.05, 0x7ab648, sg * 0.42, 0.58, 0.3, 1.2, 0.5, 1.2), "tete"); }   // deux petits boutons sur leur tige
    lum(g, 0.04, 0xd8f6ff, 0.25, 0.62, 0.55, "tete");
    visage(g, 0, 1.0, 0.04, 0.5, 0.48, 0.5, { joues: 0xf28a6a, bouche: "sourire", k: 1.05, ey: 0.0 });
    m.th = 1.0; m.pieds = [0.18, 0.2]; m.bras = [0.2, 0.62];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.18, 0.14, 0x7a5a30, VERTC); bras(g, sg, sg * 0.2, 0.62, 0.26, VERT, VERTC, 0.9); }
  } else if (s === 2) {
    lien(g, [0, 0.2, 0], [0, 0.75, 0], 0.17, 0.13, VERTC, 8);
    collerette(9, 1.1, 0.6, 0.62);
    T(boule(g, 0.56, 0xf6f4ea, 0, 1.12, -0.08, 1, 1, 1), "tete");                                  // le duvet blanc derrière
    semis(g, 60, 0, 1.12, -0.08, 0.6, 0.58, 0.58, 0.1, 0xffffff, -0.5, 0.98, "tete");
    T(boule(g, 0.46, JAUNEP, 0, 1.05, 0.14, 1, 1, 0.8), "tete");                                   // le visage jaune devant
    semis(g, 26, 0, 1.05, 0.14, 0.47, 0.46, 0.4, 0.08, JAUNEF, 0.0, 0.9, "tete");
    visage(g, 0, 1.03, 0.18, 0.46, 0.46, 0.4, { joues: 0xf28a6a, bouche: "sourire", k: 1.15, ey: 0.05 });
    for (const [x, y, z] of [[0.55, 1.75, 0], [-0.4, 1.9, 0.1], [0.2, 2.05, -0.1]]) { lum(g, 0.05, 0xffffff, x, y, z, "tete"); lien(g, [x, y, z], [x - 0.04, y - 0.2, z], 0.008, 0.008, 0xe8f0f4, 3).userData.p = "tete"; }   // des graines qui s'envolent
    for (const sg of [-1, 1]) { lien(g, [sg * 0.12, 0.45, 0.1], [sg * 0.5, 0.75, 0.3], 0.03, 0.025, VERTC, 5); T(boule(g, 0.1, JAUNEP, sg * 0.5, 0.8, 0.3, 1, 1, 0.8), "tete"); semis(g, 8, sg * 0.5, 0.8, 0.3, 0.1, 0.1, 0.08, 0.025, JAUNEF, 0, 0.9, "tete"); }
    m.th = 1.05; m.pieds = [0.2, 0.22]; m.bras = [0.26, 0.7];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.16, 0x7a5a30, VERTC); bras(g, sg, sg * 0.26, 0.7, 0.34, VERT, VERTC, 1.1); }
  } else {
    lien(g, [0, 0.2, 0], [0, 0.7, 0], 0.2, 0.15, VERTC, 8);
    collerette(11, 1.2, 0.5, 0.7);
    const cy = 1.15;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r1 = 0.4; feuille(g, 0.55 + (i % 2) * 0.1, i % 2 ? JAUNEP : JAUNEF, Math.cos(a) * r1, cy + Math.sin(a) * r1, -0.12, Math.cos(a), Math.sin(a), -0.1, 0.34, "tete"); }
    T(boule(g, 0.44, 0xf0a830, 0, cy, 0.04, 1, 1, 0.82), "tete");                                 // le museau de lion cadré par la crinière
    visage(g, 0, cy, 0.06, 0.44, 0.44, 0.38, { joues: 0xf2705a, bouche: "sourire", k: 1.2, ey: 0.1 });
    T(boule(g, 0.1, 0x9a5a20, 0, cy - 0.09, 0.4, 1.3, 0.8, 0.8), "tete");
    semis(g, 26, 0, cy + 0.74, -0.05, 0.22, 0.2, 0.2, 0.1, 0xffffff, -0.9, 0.95, "tete"); T(boule(g, 0.2, 0xf6f4ea, 0, cy + 0.74, -0.05), "tete");
    for (const sg of [-1, 1]) lum(g, 0.045, 0xffe9a0, sg * 0.62, 0.62, 0.5, "tete");                         // du pollen doré
    T(lien(g, [0, 0.55, -0.15], [0, 0.4, -0.7], 0.05, 0.04, VERT, 6), "queue"); T(boule(g, 0.16, JAUNEP, 0, 0.38, -0.78, 1, 1.2, 1), "queue");   // la queue de lion à houppe
    m.th = 1.15; m.pieds = [0.24, 0.24]; m.bras = [0.3, 0.7]; m.queue = [0, 0.55, -0.15];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.24, 0.2, 0x7a5a30, VERTC); bras(g, sg, sg * 0.3, 0.7, 0.4, VERT, VERTC, 1.2); }
  }
  return g;
});

// =====================================================================================================
// TOURNESOL : Tournesillon (bouton) -> Tournesolet (pétales ouverts) -> Tournesoleil (grand disque de graines doré)
// =====================================================================================================
famille("tournesol", "Tournesillon", 0xf5c518, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = [0.4, 0.44, 0.56][s - 1], cy = [1.15, 1.3, 1.5][s - 1];
  lien(g, [0, 0.2, 0], [0, cy - 0.2, -0.02], 0.15 + 0.03 * s, 0.12 + 0.02 * s, VERT, 9);
  for (let i = 0; i < 3; i++) boule(g, 0.04, VERTF, (i - 1) * 0.1, 0.4 + i * 0.12, 0.17, 1, 1, 0.5);
  T(boule(g, R, 0x6a3f1e, 0, cy, 0.02, 1, 1, 0.5), "tete");                                       // le disque central, brun
  if (s === 3) for (let i = 0; i < 60; i++) {                                                     // les graines : une spirale dorée sur le pourtour
    const a = i * 2.39996, r = R * (0.72 + 0.26 * ((i * 0.618) % 1));
    T(boule(g, 0.032, i % 2 ? 0xc89a30 : 0x3a2412, Math.cos(a) * r, cy + Math.sin(a) * r, 0.02 + 0.5 * R * Math.sqrt(Math.max(0.05, 1 - (r / R) * (r / R))) - 0.01, 1, 1, 0.6), "tete");
  }
  const rings = s === 3 ? [[14, 1.0, 0xf5c518, 0.12, 0.34], [14, 1.15, 0xe9a812, -0.02, 0.3]] : s === 2 ? [[12, 0.95, 0xf5c518, 0.0, 0.32]] : [[10, 0.9, 0xf5c518, 0.12, 0.4]];
  for (const [n, lg, c, z, w] of rings) for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (z < 0 ? Math.PI / n : 0), cx = Math.cos(a), sx = Math.sin(a);
    feuille(g, R * lg * 1.15, c, cx * R * 0.82, cy + sx * R * 0.82, z - 0.04, cx, sx, s === 1 ? 0.3 : (z < 0 ? -0.12 : 0.02), w, "tete");
  }
  for (const sg of [-1, 1]) {                                                                         // les grandes feuilles en cœur sur la tige
    const L = 0.34 + 0.12 * s, y = 0.5 + 0.12 * s;
    lien(g, [0, y - 0.05, -0.02], [sg * L * 0.7, y + 0.04, -0.12], 0.03, 0.025, VERT, 5);
    feuille(g, L * 1.1, sg > 0 ? VERT : VERTF, sg * L * 0.6, y + 0.04, -0.12, sg * 1, 0.35, -0.15, 0.7);
    if (s >= 2) feuille(g, L * 0.8, VERTC, sg * 0.06, y + 0.3, -0.06, sg * 0.8, 0.6, -0.4, 0.6);
  }
  if (s === 1) { lum(g, 0.04, 0xd8f6ff, 0.25, cy + 0.45, 0.2, "tete"); for (const sg of [-1, 1]) T(boule(g, 0.07, VERTC, sg * 0.3, cy - 0.4, 0.1, 1, 1.4, 0.8), "tete"); }       // la rosée et les sépales du bouton
  if (s >= 2) { T(boule(g, 0.07, 0xf5d03a, 0.62, cy + 0.62, 0.28), "tete"); T(boule(g, 0.05, 0x3a2a1a, 0.62, cy + 0.62, 0.34), "tete"); T(boule(g, 0.045, 0xffffff, 0.55, cy + 0.66, 0.3, 1, 0.3, 1.4), "tete"); T(boule(g, 0.045, 0xffffff, 0.69, cy + 0.66, 0.3, 1, 0.3, 1.4), "tete"); }   // une abeille amie
  if (s === 3) for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.4; lum(g, 0.03, 0xffe08a, Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.5, 0.25, "tete"); }                    // du pollen qui brille
  visage(g, 0, cy - 0.02, 0.04, R * 0.72, R * 0.72, R * 0.4, { joues: 0xf2705a, bouche: s === 3 ? "ouverte" : "sourire", k: 2.1, ey: 0.14 });
  m.th = cy; m.pieds = [0.2, 0.22]; m.bras = [0.2, 0.62];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.2, 0.17, 0x6a4a28, VERTC);
    const nom = "patteAv" + cote(sg), L = 0.3 + 0.12 * s;
    T(lien(g, [sg * 0.17, 0.66, 0.02], [sg * L * 0.9, 0.7 - L * 0.1, 0.1], 0.05, 0.04, VERT, 6), nom);
    T(boule(g, L * 0.5, VERTF, sg * (L * 0.9 + L * 0.35), 0.62 - L * 0.1, 0.1, 1, 0.8, 0.14), nom);
  }
  return g;
});

// =====================================================================================================
// DIONÉE : Dionillon -> Dionégoinfre (un piège-bouche tout rond, des cils rigolos, jamais de dents)
// =====================================================================================================
const PIEGE = 0x7ab648, DEDANS = 0xe85a6a;
function miniPiege(g, x, y, z, r, c, cin, nom) {                                  // un petit piège-bouche coloré, sur sa tige (cils en petits boutons, jamais de dents)
  T(lien(g, [x * 0.3, 0.7, 0], [x, y - r * 0.8, z * 0.8], 0.04, 0.035, 0x5a9a3a, 5), nom);
  T(boule(g, r, c, x, y, z, 1.1, 0.95, 1), nom);
  T(boule(g, r * 0.7, cin, x, y - r * 0.08, z + r * 0.6, 1.25, 0.8, 0.4), nom);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i / 6 * 0.8); T(boule(g, r * 0.13, i % 2 ? 0xf6f0a0 : 0xd9f07a, x + Math.cos(a) * r * 0.82, y - r * 0.08 + Math.sin(a) * r * 0.5 - r * 0.2, z + r * 0.78, 1, 1.2, 1), nom); }
  lum(g, r * 0.14, 0xffb0d0, x, y - r * 0.32, z + r * 0.86, nom);                // une goutte de nectar qui brille
}
famille("dionee", "Dionillon", PIEGE, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const gros = s === 2, hy = gros ? 1.3 : 0.98, R = gros ? 0.62 : 0.42, cv = gros ? 0x5fa83a : 0x9ccf5a;
  lien(g, [0, 0.2, 0], [0, hy - 0.3, 0], gros ? 0.3 : 0.12, 0.13, VERTC, 9);
  if (!gros) {                                                                                       // le petit : un seul piège sur une tige, un collier de feuilles, une vrille
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.4; T(feuille(g, 0.36, i % 2 ? VERT : VERTC, Math.cos(a) * 0.06, 0.5, Math.sin(a) * 0.06, Math.cos(a), 0.2, Math.sin(a), 0.5), "tete"); }
    courbe(g, [[0.12, 0.45, 0.02], [0.28, 0.5, 0.0], [0.34, 0.62, 0.0], [0.28, 0.7, 0.0]], 0.02, 0.012, 0x7ab648, 4);
    lum(g, 0.04, 0xd8f6ff, 0.0, hy + R * 1.05, 0.1, "tete");
  } else {
    boule(g, 0.46, VERTC, 0, 0.62, 0.0, 1, 1, 1); boule(g, 0.34, 0xe3f2b0, 0, 0.55, 0.22, 1, 1.05, 0.55);        // le gros ventre rond
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI + Math.PI; T(feuille(g, 0.85, i % 2 ? 0x4a9a3a : 0x6ab648, Math.cos(a) * 0.3, hy - 0.4 + Math.sin(a) * 0.1, -0.2, Math.cos(a) * 1.2, 0.5 + (i % 3) * 0.2, -0.5, 0.5), "tete"); }   // la grande collerette de feuilles derrière
    miniPiege(g, -1.12, hy + 0.2, 0.2, 0.3, 0xe86aa0, 0xa83a6a, "tete");
    miniPiege(g, 1.1, hy + 0.1, 0.2, 0.28, 0xf0a030, 0xc85a2a, "tete");
    miniPiege(g, -0.1, hy + 0.95, -0.15, 0.24, 0x4ab8b0, 0x2a7a7a, "tete");
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.4 + 0.12 * i, q = Math.sqrt(1 - h * h); T(boule(g, 0.06, 0x9a3a6a, Math.cos(a) * q * R * 1.08, hy + h * R, -Math.abs(Math.sin(a)) * q * R, 1, 1, 0.5), "tete"); }   // des taches pourpres sur le dos
    T(boule(g, 0.07, 0x2a2a2a, 0.55, hy + 0.85, 0.3), "tete");                                          // une mouche rigolote avec de grands yeux
    for (const sg of [-1, 1]) { T(boule(g, 0.07, 0xdff3ff, 0.55 + sg * 0.08, hy + 0.93, 0.3, 1, 0.4, 1), "tete"); T(boule(g, 0.035, 0xffffff, 0.55 + sg * 0.03, hy + 0.9, 0.38), "tete"); }
  }
  T(boule(g, R, cv, 0, hy, 0, 1.08, 1.0, 1), "tete");                                                // l'extérieur du piège
  T(boule(g, R * 0.62, gros ? 0xc02a50 : 0xe0506a, 0, hy - 0.12, R * 0.66, 1.4, 0.92, 0.36), "tete");   // la grande bouche rose foncé
  T(boule(g, R * 0.4, 0xf2899a, 0, hy - 0.24, R * 0.76, 1.25, 0.6, 0.36), "tete");                       // la langue
  const nc = gros ? 22 : 14;
  for (let i = 0; i < nc; i++) {                                                                     // les cils : petits boutons doux autour de la bouche
    const a = i / nc * Math.PI * 2, rx = R * 0.88, ry = R * 0.6;
    T(boule(g, gros ? 0.065 : 0.05, i % 2 ? (gros ? 0xf6e870 : 0xd9f07a) : (gros ? 0xf08ac0 : 0x9bd25a), Math.cos(a) * rx, hy - 0.12 + Math.sin(a) * ry, R * 0.66 + 0.04, 1, 1.3, 1), "tete");
  }
  if (gros) lum(g, 0.06, 0xffb0d0, 0.2, hy - 0.4, R * 0.9, "tete");
  visage(g, 0, hy, 0, R * 1.05, R, R, { joues: 0xf29aa6, bouche: "none", k: gros ? 1.35 : 1.45, ey: 0.6, ex: 0.4 });
  m.th = hy; m.pieds = [0.2, 0.22]; m.bras = [gros ? 0.45 : 0.17, 0.62];
  for (const sg of [-1, 1]) { pied(g, sg, sg * (gros ? 0.26 : 0.2), 0.17, 0x6a8a3a, VERTC); bras(g, sg, sg * (gros ? 0.45 : 0.17), 0.62, gros ? 0.45 : 0.36, 0x6a9a3a, PIEGE, 1.2); }
  return g;
});

// =====================================================================================================
// NÉPENTHÈS : Népinou -> Népenette -> Népenbedon (une urne ventrue, couvercle-chapeau, grande bouche joyeuse)
// =====================================================================================================
function urnette(g, x, y, z, r, c, nom) {                                                    // une petite urne suspendue à sa tige
  T(lien(g, [x * 0.45, y + 0.5, 0], [x, y + r * 1.2, z], 0.025, 0.02, 0x5a9a3a, 5), nom);
  T(boule(g, r, c, x, y, z, 1, 1.25, 1), nom);
  T(boule(g, r * 0.85, 0xd0463a, x, y + r * 1.15, z, 1, 0.3, 1), nom);
  T(boule(g, r * 0.7, 0x6fb040, x, y + r * 1.4, z - r * 0.4, 1, 0.25, 0.9), nom);
  lum(g, r * 0.2, 0xffd9a0, x, y + r * 0.2, z + r * 0.9, nom);
}
famille("nepenthes", "Népinou", 0x9acd50, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = [0.46, 0.52, 0.66][s - 1], cy = [0.72, 0.8, 0.9][s - 1], top = cy + R * 1.1;
  T(boule(g, R, 0xa6d45a, 0, cy, 0, 1, 1.12, 1), "tete");
  T(boule(g, R * 0.7, 0xdff0a0, 0, cy - R * 0.28, R * 0.45, 1, 1.15, 0.55), "tete");                       // le ventre clair
  if (s >= 2) for (let i = 0; i < (s === 2 ? 10 : 18); i++) {                                       // les taches rouges
    const a = i * 2.39996, h = -0.7 + 1.3 * ((i * 0.618) % 1), q = Math.sqrt(1 - h * h), x = Math.cos(a) * q, z = Math.sin(a) * q;
    if (z > 0.1 && Math.abs(x) < 0.7 && h > -0.35) continue;
    T(boule(g, 0.07, 0xc8453a, x * R, cy + h * R * 1.12, z * R, 1, 1, 0.5), "tete");
  }
  const rim = _m(new THREE.TorusGeometry(R * 0.62, R * 0.15, 7, 16), s === 1 ? 0xc84a3c : 0xd0463a); rim.rotation.x = Math.PI / 2; rim.position.set(0, top - R * 0.12, 0); g.add(T(rim, "tete"));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T(boule(g, R * 0.07, 0xf3e6a0, Math.cos(a) * R * 0.62, top - R * 0.12 + R * 0.12, Math.sin(a) * R * 0.62, 1, 0.8, 1), "tete"); }
  const lid = boule(g, R * 0.62, s === 3 ? 0x6fb040 : 0x88c24a, 0, top + R * 0.28, -R * 0.35, 1.0, 0.3, 0.95); lid.rotation.x = s === 1 ? -0.2 : -0.7; T(lid, "tete");       // le couvercle-chapeau
  T(boule(g, R * 0.14, 0xc8453a, 0, top + R * 0.42, -R * 0.2), "tete");
  visage(g, 0, cy + R * 0.05, 0, R, R * 1.12, R, { joues: 0xf29aa6, bouche: s === 1 ? "petite" : "ouverte", k: 1.0, ey: 0.14 });
  if (s === 3) { T(boule(g, 0.07, 0xdff3ff, 0.55, top + 0.2, 0.2), "tete"); T(boule(g, 0.05, 0xdff3ff, 0.7, top + 0.35, 0.2), "tete"); }
  lum(g, R * 0.1, 0xffd9a0, R * 0.25, top - R * 0.02, R * 0.4, "tete");                              // une goutte de nectar sur le bord
  if (s === 1) for (const sg of [-1, 1]) T(feuille(g, 0.3, VERTC, sg * 0.1, 0.34, 0.1, sg * 0.8, 0.6, 0.2, 0.4), "tete");
  if (s >= 2) { urnette(g, -R * 1.25, cy + 0.2, 0.12, 0.13, 0xe0a050, "tete"); urnette(g, R * 1.25, cy + 0.35, 0.1, 0.11, 0xd8d060, "tete"); }
  if (s === 3) { urnette(g, -R * 1.0, cy + 0.9, -0.1, 0.1, 0xf09a8a, "tete"); urnette(g, R * 0.95, cy + 1.0, -0.1, 0.09, 0xc8a0e0, "tete"); fleur(g, 0, top + 0.55, -0.35, 0.09, 0xfff0b0, 0xe8a820, "tete", 5, true); }
  m.th = cy; m.pieds = [0.22, 0.24]; m.bras = [R * 0.95, cy - 0.1];
  const ax = R * 0.95;
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.24, 0.17 + 0.03 * s, 0x6a8a3a, VERTC);
    const nom = "patteAv" + cote(sg);
    if (s === 1) { T(lien(g, [sg * ax, cy - 0.1, 0.0], [sg * (ax + 0.22), cy - 0.34, 0.1], 0.05, 0.04, VERT, 6), nom); T(feuille(g, 0.3, VERT, sg * (ax + 0.22), cy - 0.34, 0.1, sg * 0.4, -0.9, 0.2, 0.45), nom); }
    else {                                                                                         // vrilles en spirale qui finissent en petite feuille
      const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([sg * (ax + 0.1 + 0.22 * Math.sin(t * 5) * (1 - t * 0.2) + t * 0.1), cy - 0.1 - t * 0.55, 0.05 + 0.12 * Math.cos(t * 5)]); }
      for (let k = 0; k < 8; k++) T(lien(g, pts[k], pts[k + 1], 0.045, 0.04, 0x6aa040, 5), nom);
      T(boule(g, 0.12, VERT, pts[8][0], pts[8][1] - 0.04, pts[8][2], 0.7, 1.2, 0.4), nom);
    }
  }
  return g;
});

// =====================================================================================================
// NÉNUPHAR : Nénuplouf (bouton sur son tapis) -> Nénuflotte -> Nénufloral (grande fleur et petits tapis). Flotte : le tapis reste sur l'eau.
// =====================================================================================================
const TAPIS = 0x3f9a4a, EAU = 0xbfe6f2;
function tapis(g, R, c, x, z, encoche = true) {
  { const d = _m(new THREE.CylinderGeometry(R, R * 0.96, 0.07, 28), c); d.position.set(x, 0.035, z); g.add(T(d, "sol")); }
  T(boule(g, R * 0.97, 0x56b060, x, 0.07, z, 1, 0.04, 1), "sol");
  for (let k = 0; k < 2; k++) { const t = _m(new THREE.TorusGeometry(R * (1.12 + k * 0.2), 0.022, 4, 24), EAU); t.rotation.x = Math.PI / 2; t.position.set(x, 0.02, z); g.add(T(t, "sol")); }
  if (encoche) T(boule(g, R * 0.14, 0x8fd0e8, x - R * 0.2, 0.1, z - R * 0.95, 1, 0.1, 1.6), "sol");
  const nb = R > 0.5 ? 14 : 8;                                                                       // le bord ondulé (petits bourrelets) et les nervures
  for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2 + 0.2; T(boule(g, R * 0.1, i % 2 ? 0x56b060 : 0x3f9a4a, x + Math.cos(a) * R * 0.97, 0.07 + (i % 2) * 0.03, z + Math.sin(a) * R * 0.97, 1.2, 0.5, 1.2), "sol"); }
  if (R > 0.5) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.5; T(lien(g, [x, 0.085, z], [x + Math.cos(a) * R * 0.88, 0.085, z + Math.sin(a) * R * 0.88], 0.014, 0.01, 0x8fd09a, 4), "sol"); }
}
famille("nenuphar", "Nénuplouf", 0xf8d8e4, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "quad", sol: [0, 0, 0] };
  const R = [0.7, 0.85, 1.0][s - 1];
  tapis(g, R, TAPIS, 0, 0);
  if (s === 3) { tapis(g, 0.32, 0x4aa856, 0.95, 0.5, false); tapis(g, 0.26, 0x4aa856, -0.95, 0.65, false); T(boule(g, 0.1, 0xf8d8e4, 0.95, 0.2, 0.5, 1, 1.3, 1), "sol"); T(boule(g, 0.08, 0xfdf0f5, -0.95, 0.18, 0.65, 1, 1.3, 1), "sol"); }
  const cy = 0.5 + 0.08 * s;
  if (s === 1) {
    T(boule(g, 0.4, 0xf8d8e4, 0, 0.55, 0, 1, 1.15, 1), "tete");
    for (const a of [0, 1.2, 2.4, 3.6, 4.8]) T(feuille(g, 0.4, 0xffffff, Math.cos(a) * 0.12, 0.85, Math.sin(a) * 0.12, Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5, 0.4), "tete");
    T(feuille(g, 0.3, 0xf09ab8, 0, 0.9, 0, 0, 1, 0.1, 0.4), "tete");
    visage(g, 0, 0.52, 0.02, 0.4, 0.46, 0.4, { joues: 0xf28aa6, bouche: "sourire", k: 1.3, ey: 0.08 });
    lum(g, 0.04, 0xd8f6ff, 0.42, 0.12, 0.35, "sol");
    for (const sg of [-1, 1]) T(boule(g, 0.1, 0xf8d8e4, sg * 0.62, 0.18, -0.2, 1, 1.3, 1), "sol");        // deux petits boutons voisins
  } else {
    const n = s === 2 ? 8 : 12;
    for (let k = 0; k < (s === 3 ? 2 : 1); k++) for (let i = 0; i < n; i++) {
      const a = (i + k * 0.5) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.55 && Math.abs(ca) < 0.85) continue;
      T(feuille(g, (s === 3 ? 0.85 : 0.62) - k * 0.12, k ? 0xf4a8c0 : (i % 2 ? 0xffffff : 0xfdeef3), ca * 0.28, cy - 0.12, sa * 0.28, ca * (1.1 - k * 0.3), 0.8 + k * 0.5, sa * (1.1 - k * 0.3), 0.4), "tete");
    }
    T(boule(g, 0.4, 0xfbe9a0, 0, cy, 0.02), "tete");
    for (let i = 0; i < 10; i++) { const a = i * 0.63; T(boule(g, 0.04, 0xe8a820, Math.cos(a) * 0.12 * (i % 3), cy + 0.38 + (i % 2) * 0.03, -0.08 + Math.sin(a) * 0.1), "tete"); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05; lum(g, 0.028, 0xffd860, Math.cos(a) * 0.2, cy + 0.34 + (i % 2) * 0.03, -0.05 + Math.sin(a) * 0.15, "tete"); }   // du pollen qui brille
    lum(g, 0.045, 0xd8f6ff, 0.5, 0.16, 0.32, "sol");
    for (const sg of [-1, 1]) { T(lien(g, [sg * 0.5, 0.1, -0.35], [sg * 0.55, 0.42 + 0.12 * s, -0.4], 0.025, 0.02, 0x4aa856, 5), "sol"); T(pointe(g, 0.09, 0.26, sg > 0 ? 0xf4a8c0 : 0xfdeef3, sg * 0.55, 0.52 + 0.12 * s, -0.4, 0, 0, 0, 8), "sol"); }   // des bourgeons sur leur tige
    visage(g, 0, cy, 0.02, 0.4, 0.4, 0.4, { joues: 0xf28aa6, bouche: s === 3 ? "ouverte" : "sourire", k: 1.35, ey: 0.08 });
  }
  m.th = cy; m.bras = [0.36, 0.34];
  for (const sg of [-1, 1]) {
    const nom = "patteAv" + cote(sg);
    T(lien(g, [sg * 0.36, 0.34, 0.02], [sg * 0.6, 0.2, 0.18], 0.04, 0.035, 0x6ab060, 6), nom);
    T(boule(g, 0.17, 0x4aa856, sg * 0.66, 0.16, 0.22, 1.1, 0.25, 1.1), nom);
  }
  return g;
});

// =====================================================================================================
// LOTUS : Lotinou (bouton rose pointu) -> Lotinelle (tulipe de pétales) -> Lotuspétale (grande fleur étagée, grande feuille-parasol)
// =====================================================================================================
famille("lotus", "Lotinou", 0xf06aa0, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "quad", sol: [0, 0, 0] };
  const R = [0.6, 0.75, 0.95][s - 1], TEAL = 0x2f8a6a;
  tapis(g, R, TEAL, 0, 0.05, false);
  const cy = [0.62, 0.95, 1.25][s - 1];
  if (s >= 2) {
    T(lien(g, [0, 0.1, 0], [0, cy - 0.3, 0], 0.09, 0.07, 0x4aa080, 7), "sol");                      // la tige qui sort de l'eau
    const PR = 0.7 + 0.1 * s, th = Math.PI / 2 - 0.35, C = [0, cy + 0.15, -0.62], nz = [0, Math.cos(th), Math.sin(th)], vz = [0, -Math.sin(th), Math.cos(th)];
    const pp = (a, r, h) => [C[0] + Math.cos(a) * r + nz[0] * h, C[1] + Math.sin(a) * r * vz[1] + nz[1] * h, C[2] + Math.sin(a) * r * vz[2] + nz[2] * h];
    const par = _m(new THREE.CylinderGeometry(PR, PR, 0.05, 28), 0x2f9a7a); par.position.set(C[0], C[1], C[2]); par.rotation.x = th; g.add(T(par, "tete"));   // la grande feuille-parasol, dans le dos
    T(boule(g, PR * 0.85, 0x3aaa86, C[0] + nz[0] * 0.03, C[1] + nz[1] * 0.03, C[2] + nz[2] * 0.03, 1, 0.12, 0.98).rotateX(th), "tete");   // le dessus plus clair
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2; T(lien(g, pp(a, PR * 0.06, 0.04), pp(a, PR * 0.92, 0.04), 0.022, 0.012, 0x9ad4b8, 4), "tete"); }   // les nervures
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T(boule(g, PR * 0.1, i % 2 ? 0x2f9a7a : 0x3aaa86, ...pp(a, PR * 0.98, 0.01 + (i % 2) * 0.04), 1.2, 0.5, 1.2), "tete"); }   // le bord ondulé
    T(boule(g, 0.1, 0x9ad4b8, C[0] + nz[0] * 0.05, C[1] + nz[1] * 0.05, C[2] + nz[2] * 0.05, 1, 0.5, 1), "tete");
    lum(g, 0.06, 0xd8f6ff, ...pp(0.9, PR * 0.5, 0.08), "tete");                                       // une goutte de rosée roule sur la feuille
  }
  if (s === 1) {
    T(boule(g, 0.36, 0xf06aa0, 0, cy, 0, 1, 1.25, 1), "tete");
    T(pointe(g, 0.2, 0.42, 0xf48ab8, 0, cy + 0.6, 0, 0, 0, 0, 8), "tete");
    for (const a of [-1, 1]) T(feuille(g, 0.55, 0xf48ab8, a * 0.12, cy - 0.1, -0.1, a * 0.3, 1.2, -0.1, 0.5), "tete");
    visage(g, 0, cy - 0.02, 0.02, 0.36, 0.45, 0.36, { joues: 0xfbc0d6, bouche: "sourire", k: 1.35, ey: 0.08 });
  } else {
    const rings = s === 2 ? [[7, 0.7, 0xf06aa0, 0.4]] : [[9, 0.95, 0xf4b6cc, 0.9], [8, 0.78, 0xf48ab8, 0.7], [7, 0.58, 0xf06aa0, 0.45]];
    rings.forEach(([n, L, c, ouv], k) => { for (let i = 0; i < n; i++) {
      const a = (i + k * 0.5) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.45 && Math.abs(ca) < 0.9) continue;
      T(feuille(g, L, c, ca * 0.3, cy - 0.28, sa * 0.3, ca * ouv, 1.0, sa * ouv, 0.46), "tete");
    } });
    T(boule(g, 0.4, 0xf8d878, 0, cy, 0.03), "tete");                                                  // le cœur doré
    T(boule(g, 0.18, 0xfbeab0, 0, cy + 0.34, -0.06, 1.2, 0.4, 1.2), "tete");
    for (let i = 0; i < 6; i++) { const a = i * 1.05; T(boule(g, 0.028, 0x8a6a20, Math.cos(a) * 0.09, cy + 0.38, -0.06 + Math.sin(a) * 0.09), "tete"); }
    visage(g, 0, cy, 0.03, 0.4, 0.4, 0.4, { joues: 0xf28aa6, bouche: s === 3 ? "ouverte" : "sourire", k: 1.35, ey: 0.06 });
  }
  m.th = cy; m.bras = [0.38, cy - 0.35];
  for (const sg of [-1, 1]) {
    const nom = "patteAv" + cote(sg), y0 = cy - 0.35;
    T(lien(g, [sg * 0.38, y0, 0.0], [sg * 0.62, y0 - 0.15, 0.16], 0.04, 0.035, 0x4aa080, 6), nom);
    T(feuille(g, 0.36, 0x3aa880, sg * 0.62, y0 - 0.15, 0.16, sg * 0.5, 0.1, 0.6, 0.5), nom);
  }
  return g;
});

// =====================================================================================================
// CACTUS : Cactinou (boule à côtes) -> Cactipique (colonne, bras en l, fleur) -> Cactogrand (grand cactus à trois bras fleuris)
// =====================================================================================================
const CACT = 0x5fa387, CACTC = 0x7fc4a0, CACTF = 0x468a6e, FLEUR = 0xf26d9a;
function fleurCactus(g, x, y, z, r, c = FLEUR) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; T(feuille(g, r * 1.3, c, x + Math.cos(a) * r * 0.2, y, z + Math.sin(a) * r * 0.2, Math.cos(a) * 0.9, 0.7, Math.sin(a) * 0.9, 0.5), "tete"); }
  T(boule(g, r * 0.4, 0xf6d84a, x, y + r * 0.2, z), "tete");
}
function figue(g, x, y, z, r, nom) {                                                         // une figue de barbarie : un fruit rond-ovale qui brille doucement
  lum(g, r, 0xe8487a, x, y, z, nom, 1, 1.25, 1); T(boule(g, r * 0.5, 0xf6d84a, x, y + r * 1.35, z, 1, 0.5, 1), nom);
}
function houppes(g, n, cx, cy, cz, rx, ry, rz, nom, skipFront = true) {          // petites houppes crème toutes douces (jamais pointues)
  for (let i = 0; i < n; i++) {
    const h = -0.75 + 1.6 * ((i + 0.5) / n), a = i * 2.39996, q = Math.sqrt(1 - h * h), x = Math.cos(a) * q, z = Math.sin(a) * q;
    if (skipFront && z > 0.3 && Math.abs(x) < 0.9 && h < 0.6) continue;
    T(boule(g, 0.032, 0xfdf3d0, cx + x * rx, cy + h * ry, cz + z * rz, 1, 1, 1), nom);
  }
}
famille("cactus", "Cactinou", CACT, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  if (s === 1) {
    T(boule(g, 0.5, CACT, 0, 0.62, 0, 1, 0.95, 1), "tete");
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.sin(a) > 0.5 && Math.abs(Math.cos(a)) < 0.8) continue; { const r = boule(g, 0.5, i % 2 ? CACTC : CACTF, Math.cos(a) * 0.1, 0.62, Math.sin(a) * 0.1, 0.1, 0.95, 1.0); r.rotation.y = -a; T(r, "tete"); } }
    houppes(g, 40, 0, 0.62, 0, 0.5, 0.48, 0.5, "tete");
    fleurCactus(g, 0, 1.04, 0, 0.2);
    for (const sg of [-1, 1]) { T(boule(g, 0.17, CACTC, sg * 0.4, 0.98, 0.04, 1, 1.2, 1), "tete"); T(boule(g, 0.1, 0xf8a0c0, sg * 0.4, 1.16, 0.04, 1, 1.3, 1), "tete"); }   // deux petits rejets à bourgeon rose
    lum(g, 0.035, 0xd8f6ff, 0.12, 1.2, 0.1, "tete");
    visage(g, 0, 0.6, 0.0, 0.5, 0.47, 0.5, { joues: 0xf29aa6, bouche: "sourire", k: 1.3, ey: 0.08 });
    m.th = 0.62; m.pieds = [0.2, 0.2]; m.bras = [0.46, 0.55];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.15, 0x9a6a40, 0xb88a54); const nom = "patteAv" + cote(sg); T(boule(g, 0.13, CACTC, sg * 0.56, 0.5, 0.05, 1, 1.4, 1), nom); }
  } else {
    const grandC = s === 3, H = grandC ? 2.0 : 1.5, W = grandC ? 0.42 : 0.3;
    T(lien(g, [0, 0.25, 0], [0, H, 0], W, W * 0.9, CACT, 10), "corps");
    boule(g, W * 0.9, CACT, 0, H, 0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (Math.sin(a) > 0.4 && Math.abs(Math.cos(a)) < 0.85) continue; lien(g, [Math.cos(a) * W * 0.98, 0.3, Math.sin(a) * W * 0.98], [Math.cos(a) * W * 0.9, H, Math.sin(a) * W * 0.9], 0.05, 0.045, i % 2 ? CACTC : CACTF, 5); }
    houppes(g, grandC ? 40 : 28, 0, (H + 0.25) / 2, 0, W, (H - 0.25) / 2, W, null);
    T(boule(g, 0.42, 0x7fc4a0, 0, H * 0.6, 0.08, 1, 1.0, 0.7), "tete");                          // le visage : un renflement plus clair
    visage(g, 0, H * 0.6, 0.08, 0.42, 0.42, 0.3, { joues: 0xf29aa6, bouche: grandC ? "ouverte" : "sourire", k: 1.3 });
 fleurCactus(g, 0, H + W * 0.9, 0, 0.24);
    lum(g, 0.05, 0xffe08a, 0.05, H + W * 0.9 + 0.35, 0.05, "tete");
    if (s === 2) { figue(g, W * 0.7, H * 0.82, 0.2, 0.07, "tete"); figue(g, -W * 0.75, H * 0.4, 0.15, 0.06, "tete"); }
    else { for (const [x, y, z] of [[0.3, 1.5, 0.28], [-0.32, 1.3, 0.26], [0.36, 0.7, 0.24], [-0.2, 1.75, 0.3]]) figue(g, x, y, z, 0.08, "tete"); fleurCactus(g, -0.2, H * 0.3, 0.38, 0.14, 0xf6d84a); }

    m.th = H * 0.6; m.pieds = [0.24, 0.24]; m.bras = [W, H * 0.55];
    for (const sg of [-1, 1]) {
      pied(g, sg, sg * 0.24, 0.2, 0x9a6a40, 0xb88a54);
      const nom = "patteAv" + cote(sg), y0 = H * 0.55, up = grandC ? (sg > 0 ? 0.75 : 0.55) : 0.5;
      T(lien(g, [sg * W * 0.8, y0, 0], [sg * (W + 0.34), y0, 0.04], 0.13, 0.12, CACT, 9), nom);
      T(lien(g, [sg * (W + 0.34), y0, 0.04], [sg * (W + 0.36), y0 + up, 0.04], 0.12, 0.11, CACT, 9), nom);
      T(boule(g, 0.12, CACT, sg * (W + 0.36), y0 + up, 0.04), nom);
      if (grandC) { fleurCactus(g, sg * (W + 0.36), y0 + up + 0.1, 0.04, 0.17, sg > 0 ? 0xf29a5a : 0xf6d84a); g.children.slice(-7).forEach(q => { q.userData.p = nom; }); }
    }
  }
  return g;
});

// =====================================================================================================
// POMME DE TERRE : Patatin (petite patate qui germe) -> Patatosse (grosse patate fleurie, bras costauds)
// =====================================================================================================
famille("patate", "Patatin", 0xc8a066, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const gros = s === 2, K = gros ? 1.18 : 1;
  T(boule(g, 0.5 * K, 0xc8a066, 0, 0.62 * K, 0, 1.05, 0.88, 0.95), "tete");
  T(boule(g, 0.3 * K, 0xb8905a, -0.32 * K, 0.5 * K, -0.12, 1, 0.9, 0.9), "tete"); T(boule(g, 0.26 * K, 0xd6b278, 0.34 * K, 0.8 * K, -0.1, 1, 0.9, 0.9), "tete");
  T(boule(g, 0.24 * K, 0xb8905a, 0.3 * K, 0.34 * K, -0.2), "tete");
  for (const [x, y, z] of [[-0.45, 0.7, -0.15], [0.46, 0.55, -0.1], [-0.2, 0.95, -0.3], [0.1, 0.4, -0.45], [0.2, 1.02, -0.2]]) T(boule(g, 0.04 * K, 0x6a4a2a, x * K, y * K, z * K, 1, 1, 0.5), "tete");   // les « yeux » de la patate
  if (gros) for (const [x, y, z] of [[-0.35, 0.95, 0.25], [0.42, 0.4, 0.3], [0.5, 0.95, 0.15]]) T(boule(g, 0.1, 0x8a5a38, x * K, y * K, z * K, 1, 0.8, 0.5), "tete");   // des mottes de terre
  const top = gros ? 1.28 : 1.0;
  T(lien(g, [0.05, top - 0.04, 0], [0.1, top + 0.3, 0], 0.035, 0.03, 0x7ab648, 5), "tete");
  T(feuille(g, 0.34, VERT, 0.1, top + 0.28, 0, 0.8, 0.6, 0, 0.4), "tete"); T(feuille(g, 0.3, VERTC, 0.1, top + 0.28, 0, -0.6, 0.8, 0.1, 0.4), "tete");
  if (gros) {
    T(lien(g, [-0.2, top - 0.1, 0], [-0.3, top + 0.35, 0], 0.035, 0.03, 0x7ab648, 5), "tete");
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; T(feuille(g, 0.2, 0xe8dcf4, -0.3 + Math.cos(a) * 0.04, top + 0.36, Math.sin(a) * 0.04, Math.cos(a), 0.6, Math.sin(a), 0.5), "tete"); }
    T(boule(g, 0.06, 0xf0c830, -0.3, top + 0.4, 0), "tete");
  }
  if (!gros) { for (const [x, y, z, a] of [[0.3, 0.2, -0.3, 0.2], [-0.5, 0.2, -0.1, 1.0]]) { T(boule(g, 0.1, 0xd6b278, x, y, z, 1.2, 0.85, 1), "tete"); T(boule(g, 0.035, 0x7ab648, x + 0.02, y + 0.1, z, 1, 1.4, 1), "tete"); } lum(g, 0.035, 0xd8f6ff, 0.3, top + 0.5, 0.0, "tete"); }   // des bébés patates et la rosée
  else {
    for (const [x, y, z] of [[-0.62, 0.17, 0.35], [0.7, 0.17, 0.3], [0.05, 0.14, -0.6]]) { T(boule(g, 0.13, 0xd6b278, x, y, z, 1.2, 0.8, 1), "tete"); T(boule(g, 0.04, 0x6a4a2a, x + 0.04, y + 0.04, z + 0.1, 1, 1, 0.5), "tete"); T(boule(g, 0.04, 0x7ab648, x, y + 0.1, z, 1, 1.4, 1), "tete"); }   // des petites patates autour
    for (const dx of [-0.08, 0.1]) T(boule(g, 0.06, 0xe8dcf4, -0.3 + dx, top + 0.22, 0.15), "tete");
    fleur(g, -0.5, top + 0.2, 0.1, 0.08, 0xf0e8fa, 0xf0c830, "tete", 5, true); lum(g, 0.05, 0xffe08a, -0.3, top + 0.5, 0.0, "tete");
  }
  visage(g, 0.0, 0.6 * K, 0.0, 0.5 * K, 0.44 * K, 0.48 * K, { joues: 0xe88a7a, bouche: gros ? "ouverte" : "sourire", k: 1.3 * K, ey: 0.1 });
  m.th = 0.62 * K; m.pieds = [0.22 * K, 0.2]; m.bras = [0.48 * K, 0.6 * K];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.22 * K, 0.17 * K, 0x9a7040, 0xb08654);
    const nom = "patteAv" + cote(sg), x0 = sg * 0.5 * K, y0 = 0.62 * K;
    if (gros) { T(lien(g, [x0, y0, 0], [x0 + sg * 0.24, y0 - 0.12, 0.1], 0.13, 0.12, 0xc8a066, 8), nom); T(boule(g, 0.17, 0xc8a066, x0 + sg * 0.3, y0 - 0.18, 0.12), nom); T(boule(g, 0.07, 0x9a7040, x0 + sg * 0.34, y0 - 0.13, 0.26), nom); }
    else { T(lien(g, [x0, y0, 0], [x0 + sg * 0.2, y0 - 0.15, 0.1], 0.07, 0.06, 0xb8905a, 7), nom); T(boule(g, 0.09, 0xb8905a, x0 + sg * 0.22, y0 - 0.17, 0.11), nom); }
  }
  return g;
});

// =====================================================================================================
// PALMIER : Datillon (datte) -> Palmillon (jeune palmier) -> Palmidor (grand palmier aux dattes dorées)
// =====================================================================================================
const PALME = 0x3f9a3a, PALMEC = 0x6ec050;
function palme(g, cx, cy, cz, a, L, tomb, c, nom) {                       // une palme qui s'arrondit et retombe, avec ses folioles
  const ca = Math.cos(a), sa = Math.sin(a), pts = [];
  for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push([cx + ca * L * t, cy + L * (0.55 * t - tomb * t * t), cz + sa * L * t]); }
  for (const k of [0, 2, 4]) T(lien(g, pts[k], pts[k + 2], 0.045, 0.03, 0x4a8a30, 5), nom);
  for (let k = 3; k <= 6; k += 1) for (const sg of [-1, 1]) { const p = pts[k]; T(feuille(g, L * 0.62 * (1.1 - k * 0.1), c, p[0], p[1], p[2], -sa * sg * 0.9 + ca * 0.25, -0.55, ca * sg * 0.9 + sa * 0.25, 0.3), nom); }
}
famille("palmier", "Datillon", 0x7a3f1e, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  if (s === 1) {
    const d = boule(g, 0.44, 0x7a3f1e, 0, 0.66, 0, 0.9, 1.3, 0.9, true); T(d, "tete");
    for (let i = 0; i < 7; i++) { const h = -0.5 + i * 0.2; T(boule(g, 0.04, 0xa8683a, Math.cos(i * 2.2) * 0.42 * Math.sqrt(1 - h * h), 0.66 + h * 0.57, -0.18 - Math.abs(Math.sin(i * 2.2)) * 0.2, 1.4, 0.5, 0.5), "tete"); }
    T(boule(g, 0.2, 0xd8b878, 0, 1.2, 0, 1, 0.6, 1), "tete");
    T(lien(g, [0, 1.2, 0], [0.05, 1.5, 0], 0.04, 0.03, 0x7ab648, 5), "tete");
    for (const a of [0.5, 2.6, 4.7]) T(feuille(g, 0.38, PALMEC, 0.05, 1.45, 0, Math.cos(a), 0.55, Math.sin(a), 0.3), "tete");
    lum(g, 0.035, 0xd8f6ff, 0.2, 1.56, 0.1, "tete"); lum(g, 0.03, 0xffe08a, -0.3, 0.85, 0.3, "tete");
    visage(g, 0, 0.64, 0, 0.4, 0.55, 0.4, { joues: 0xf29a7a, bouche: "sourire", k: 1.55, ey: 0.1 });
    m.th = 0.66; m.pieds = [0.18, 0.2]; m.bras = [0.38, 0.6];
    for (const sg of [-1, 1]) { pied(g, sg, sg * 0.18, 0.15, 0x5a3418, 0x8a5a34); bras(g, sg, sg * 0.38, 0.62, 0.28, 0x7ab648, PALMEC, 1); }
  } else {
    const H = s === 2 ? 1.3 : 2.2, W = s === 2 ? 0.3 : 0.34;
    T(lien(g, [0, 0.2, 0], [0.06, H, 0], W, W * 0.72, 0xb88a54, 10), "corps");
    const nr = 5, tx = t => 0.06 * t, tw = t => W * (1 - 0.28 * t);                                  // le tronc : anneaux et écailles en losanges
    for (let i = 0; i < nr; i++) { const y = 0.36 + i * (H - 0.5) / nr, t = (y - 0.2) / (H - 0.2); boule(g, tw(t) * 0.97, 0x9a7040, tx(t), y, 0, 1, 0.2, 1);
      for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 0.7 + (i % 2) * 0.35; T(boule(g, 0.085 * (1 - t * 0.3), i % 2 ? 0xd6a870 : 0x7a4a28, tx(t) + Math.sin(a) * tw(t) * 1.02, y + (H - 0.5) / nr * 0.5, Math.cos(a) * tw(t) * 1.02, 1.5, 1.0, 0.8), "corps"); } }
    const fy = s === 2 ? 0.62 : 0.88;
    T(boule(g, s === 2 ? 0.4 : 0.54, 0xe9cf98, 0, fy, 0.1, 1, 1.0, 0.7), "tete");
    visage(g, 0, fy, 0.1, s === 2 ? 0.4 : 0.54, s === 2 ? 0.4 : 0.54, 0.3, { joues: 0xf29a7a, bouche: s === 3 ? "ouverte" : "sourire", k: s === 2 ? 1.35 : 1.7 });
    const n = s === 2 ? 5 : 6;
    for (let i = 0; i < n; i++) palme(g, 0.06, H, 0, i / n * Math.PI * 2 + 0.3, s === 2 ? 0.8 : 1.15, 0.9, i % 2 ? PALME : PALMEC, "tete");
    if (s === 3) {
      for (let i = 0; i < 5; i++) { const a = 1.0 + i * 1.3; lum(g, 0.11, 0xe0a030, 0.06 + Math.cos(a) * 0.42, H - 0.42 - (i % 3) * 0.12, Math.sin(a) * 0.42, "tete", 1, 1.4, 1); }   // les dattes dorées qui brillent
      for (const [x, z] of [[0.3, 0.3], [-0.3, 0.3], [0.0, -0.4]]) { T(boule(g, 0.16, 0x6a4a2a, 0.06 + x, H - 0.3, z), "tete"); T(boule(g, 0.07, 0xc8a070, 0.06 + x, H - 0.16, z, 1, 0.5, 1), "tete"); }   // les noix de coco
      fleur(g, 0.45, H - 0.12, 0.2, 0.09, 0xf24a5a, 0xf6d84a, "tete", 5, true); T(boule(g, 0.07, 0xf6a0a8, -0.4, H - 0.1, 0.2, 1, 1.3, 1), "tete"); lum(g, 0.05, 0xd8f6ff, 0.6, H + 0.4, 0.2, "tete");
    } else { for (const x of [-0.12, 0.14]) T(boule(g, 0.1, 0x6a4a2a, 0.06 + x, H - 0.2, 0.15), "tete"); fleur(g, 0.35, H - 0.05, 0.15, 0.07, 0xf24a5a, 0xf6d84a, "tete", 5, true); }
    m.th = fy; m.pieds = [0.24, 0.24]; m.bras = [W, H * 0.62];
    for (const sg of [-1, 1]) {
      pied(g, sg, sg * 0.24, 0.2, 0x5a3418, 0x8a5a34);
      const nom = "patteAv" + cote(sg), y0 = H * 0.62;
      T(lien(g, [sg * W * 0.8, y0, 0.0], [sg * (W + 0.3), y0 - 0.2, 0.12], 0.06, 0.05, 0x4a8a30, 6), nom);
      for (let k = 0; k < 4; k++) T(feuille(g, 0.38, k % 2 ? PALME : PALMEC, sg * (W + 0.3), y0 - 0.2, 0.12, sg * (0.7 - k * 0.1), -0.5 - k * 0.2, 0.3 + k * 0.1, 0.3), nom);
    }
  }
  return g;
});

// =====================================================================================================
// SAPIN : Sapinou (petit sapin) -> Sapinelle (étages, pommes de pin) -> Sapigivre (grand sapin givré, neige et cristaux)
// =====================================================================================================
const SAPIN = 0x2d6e4a, SAPING = 0x2a7a78, NEIGE = 0xf4f8fb;
function etage(g, y, r, h, c, nom, neige) {
  T(pointe(g, r, h, c, 0, y + h / 2, 0, 0, 0, 0, 12), nom);
  if (neige) { T(pointe(g, r * 0.62, h * 0.5, NEIGE, 0, y + h * 0.78, 0, 0, 0, 0, 12), nom); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; T(boule(g, r * 0.16, NEIGE, Math.cos(a) * r * 0.9, y + h * 0.1, Math.sin(a) * r * 0.9, 1, 0.6, 1), nom); } }
}
const i2c = x => (x > 0 ? 0xf2c83a : 0xe8483a);
famille("sapin", "Sapinou", SAPIN, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const tiers = [[0.48, 0.45, 0.95], [0.42, 0.45, 1.5], [0.3, 0.4, 2.0]].slice(0, 0);
  const n = [3, 4, 5][s - 1], R0 = [0.62, 0.7, 0.82][s - 1], c = s === 3 ? SAPING : SAPIN;
  T(tube(g, 0.12, 0.15, 0.5, 0x7a5232, 0, 0.28, 0), "corps");
  let y = 0.38;
  for (let i = 0; i < n; i++) { const r = R0 * (1 - i * 0.7 / n), h = 0.5 + 0.02 * s; etage(g, y, r, h * 1.1, i % 2 ? c : (s === 3 ? 0x3a8a88 : 0x3c8a58), i === 0 || i === 1 ? "corps" : "tete", s === 3); y += h * 0.62; }
  T(pointe(g, 0.1, 0.3, 0xf2c94a, 0, y + 0.42, 0, 0, 0, 0, 6), "tete");
  const fy = 0.82 + 0.02 * s;
  const fr = s === 3 ? 0.5 : 0.4, fz = R0 * (s === 3 ? 0.58 : 0.52);
  T(boule(g, fr, s === 3 ? 0xd8f0ee : 0xc6e6a8, 0, fy, fz, 1, 1.0, 0.6), "tete");
  visage(g, 0, fy, fz, fr, fr, 0.3, { joues: ROSEJ, bouche: s === 3 ? "ouverte" : "sourire", k: s === 3 ? 1.8 : s === 2 ? 1.5 : 1.4 });
  if (s === 1) { for (const [x, yy, z] of [[0.3, 0.7, 0.4], [-0.25, 1.1, 0.25], [0.12, 1.4, 0.22]]) lum(g, 0.05, 0xe8483a, x, yy, z, "tete"); lum(g, 0.04, 0xd8f6ff, 0.0, y + 0.1, 0.1, "tete"); }                    // des baies rouges, de la rosée
  if (s === 2) for (const [x, yy, z] of [[-0.5, 0.75, 0.3], [0.45, 1.0, 0.28], [-0.3, 1.45, 0.2], [0.3, 1.7, 0.15], [0.0, 2.05, 0.1]]) lum(g, 0.065, i2c(x), x, yy, z, "tete");   // des baies de couleur
  if (s === 3) {
    lum(g, 0.13, 0xffe58a, 0, y + 0.5, 0, "tete", 1, 1.1, 1);                                              // l'étoile de givre qui brille
    for (const [x, yy, z] of [[0.62, 0.85, 0.35], [-0.5, 1.45, 0.3], [0.38, 1.95, 0.2]]) { fleur(g, x, yy, z, 0.1, 0xe8f8ff, 0xffffff, "tete", 6); lum(g, 0.03, 0xcdeffa, x, yy, z + 0.05, "tete"); }
  }
  if (s === 2) for (const [x, yy, z] of [[0.38, 1.2, 0.3], [-0.3, 1.55, 0.25], [0.22, 1.85, 0.12]]) { const q = boule(g, 0.07, 0x9a6a3a, x, yy, z, 1, 1.5, 1); T(q, "tete"); for (let k = 0; k < 3; k++) T(boule(g, 0.05, 0x7a4e2a, x + 0.03, yy - 0.06 + k * 0.06, z + 0.045, 1.2, 0.5, 0.5), "tete"); }
  if (s === 3) for (const [x, yy, z] of [[0.7, 1.7, 0.2], [-0.62, 1.2, 0.3], [0.5, 2.3, 0.1], [-0.3, 2.5, 0.2]]) { T(pointe(g, 0.05, 0.2, 0xcdeffa, x, yy, z, 0, 0, 0, 4), "tete"); T(pointe(g, 0.05, 0.2, 0xcdeffa, x, yy - 0.2, z, Math.PI, 0, 0, 4), "tete"); }
  m.th = fy; m.pieds = [0.24, 0.24]; m.bras = [R0 * 0.55, 0.8];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.24, 0.2, 0x5a3a20, 0x7a5232);
    const nom = "patteAv" + cote(sg), x0 = sg * R0 * 0.5, y0 = 0.75;
    T(lien(g, [x0, y0, 0.05], [x0 + sg * 0.3, y0 - 0.08, 0.14], 0.07, 0.06, 0x5a3a20, 6), nom);
    for (let k = 0; k < 3; k++) T(pointe(g, 0.07, 0.3, k === 1 && s === 3 ? NEIGE : c, x0 + sg * (0.3 + k * 0.03), y0 - 0.08 - 0.06 * k, 0.14 + 0.04 * k, 0, -sg * 1.3 - sg * k * 0.25, 0, 6), nom);
  }
  return g;
});

// =====================================================================================================
// EDELWEISS : Édelinou -> Édelblanche (une boule de laine claire coiffée d'une étoile de pétales feutrés)
// =====================================================================================================
const LAINE = 0xe4ebdc, FEUTRE = 0xf6f7f0;
famille("edelweiss", "Édelinou", FEUTRE, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = s === 1 ? 0.42 : 0.52, cy = R + 0.22;
  T(boule(g, R, LAINE, 0, cy, 0, 1, 0.95, 1), "tete");
  for (let i = 0; i < 40; i++) {
    const h = -0.8 + 1.7 * ((i + 0.5) / 40), a = i * 2.39996, q = Math.sqrt(1 - h * h), x = Math.cos(a) * q, z = Math.sin(a) * q;
    if (z > 0.3 && Math.abs(x) < 0.85 && h < 0.5) continue;
    T(boule(g, 0.09 * (R / 0.42), i % 3 ? 0xffffff : 0xd3dcc8, x * R, cy + h * R * 0.95, z * R), "tete");
  }
  const n = s === 1 ? 6 : 8, ty = cy + R * 0.86;
  for (let k = 0; k < (s === 1 ? 1 : 2); k++) for (let i = 0; i < n; i++) {                        // l'étoile de pétales feutrés, posée comme un petit chapeau
    const a = (i + k * 0.5) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), L = (s === 1 ? 0.55 : 0.8) * (k ? 0.75 : 1);
    T(feuille(g, L, k ? 0xe8eede : FEUTRE, ca * 0.06, ty + k * 0.03, sa * 0.06 - 0.05, ca, 0.4 + (k ? 0.1 : 0.2), sa, 0.34), "tete");
    T(boule(g, 0.035, 0xc8d4b8, ca * (0.06 + L * 0.95), ty + 0.15 * L * 0.95 + k * 0.03, sa * (0.06 + L * 0.95) - 0.05), "tete");
  }
  T(boule(g, 0.13, 0xf2d86a, 0, ty + 0.04, -0.05, 1, 0.7, 1), "tete");
  for (let i = 0; i < 3; i++) T(boule(g, 0.06, 0xe8b830, Math.cos(i * 2.1) * 0.08, ty + 0.1, -0.05 + Math.sin(i * 2.1) * 0.08), "tete");
  if (s === 2) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2; if (Math.sin(a) > 0.7) continue; T(boule(g, 0.1, 0xffffff, Math.cos(a) * R * 0.85, cy - R * 0.55, Math.sin(a) * R * 0.85, 1, 0.8, 1), "tete"); }   // la collerette de laine
  lum(g, 0.035, 0xd8f6ff, 0.34, ty + 0.12, 0.1, "tete");
  if (s === 1) for (const sg of [-1, 1]) { lien(g, [sg * 0.2, 0.2, 0.2], [sg * 0.36, 0.34, 0.3], 0.02, 0.016, 0x8aa07a, 4); fleur(g, sg * 0.38, 0.38, 0.3, 0.07, 0xffffff, 0xf2d86a, "tete", 6); }   // deux petites étoiles-compagnes
  if (s === 2) { for (const [x, yy] of [[-0.3, 0.28], [0.0, 0.2], [0.3, 0.28]]) fleur(g, x, yy + 0.1, R * 0.85, 0.08, 0xffffff, 0xf2d86a, "tete", 6); for (let i = 0; i < 4; i++) lum(g, 0.025, 0xfff0a0, Math.cos(i * 1.7) * 0.15, ty + 0.14 + (i % 2) * 0.05, -0.05 + Math.sin(i * 1.7) * 0.15, "tete"); }
  visage(g, 0, cy - 0.02, 0.0, R, R * 0.95, R, { joues: 0xf2b0b0, bouche: "sourire", k: 1.35, ey: 0.08 });
  m.th = cy; m.pieds = [0.2, 0.2]; m.bras = [R * 0.95, cy - 0.05];
  for (const sg of [-1, 1]) { pied(g, sg, sg * 0.2, 0.16, 0x7a8a6a, 0xa8b498); bras(g, sg, sg * R * 0.95, cy - 0.05, 0.3 + 0.08 * s, 0x8aa07a, 0xa8bca0, 1, null); }
  return g;
});

// =====================================================================================================
// PIMENT : Pimentin -> Pimenteau -> Pimentardent (un piment rond et joyeux, queue en pointe qui se relève, flammèches douces)
// =====================================================================================================
famille("piment", "Pimentin", 0xd8322a, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = [0.5, 0.48, 0.64][s - 1], sy = [1.0, 1.4, 1.15][s - 1], cy = R * sy * 1.1 + 0.2, cc = [0xd8322a, 0xe8502a, 0xe84a2a][s - 1], top = cy + R * sy * 1.1;
  T(boule(g, R, cc, 0, cy, 0, 1.0, 1.1 * sy, 1.0, true), "tete");
  T(boule(g, R * 0.5, 0xf47a60, -R * 0.4, cy + R * sy * 0.3, R * 0.6, 1, 1.4, 0.4, true), "tete");
  T(boule(g, R * 0.4, 0x4e9a3a, 0, top - 0.02, 0, 1.5, 0.55, 1.5), "tete");                          // le chapeau vert (calice)
  T(lien(g, [0, top, 0], s === 1 ? [0.06, top + 0.22, 0] : [0.12, top + R * 0.5, -0.1], 0.07, 0.05, 0x3a7a2e, 6), "tete");
  if (s === 1) { T(feuille(g, 0.3, VERTC, 0.04, top + 0.2, 0, 0.9, 0.6, 0, 0.45), "tete"); lum(g, 0.035, 0xd8f6ff, 0.2, top + 0.28, 0, "tete"); }        // une feuille et de la rosée
  visage(g, 0, cy - 0.02, 0.0, R, R * 1.1 * sy, R, { joues: 0xf8a0a0, bouche: s === 1 ? "sourire" : "ouverte", k: 1.3, ey: 0.1 });
  const tc = s === 3 ? 0xe89a2a : cc;
  const pts = s === 1 ? [[0, cy - 0.1, -R * 0.85], [0, cy - 0.05, -R * 1.2], [0, cy + 0.12, -R * 1.4], [0, cy + 0.3, -R * 1.3]]               // petite queue en boucle
    : s === 2 ? [[0, cy - 0.1, -R * 0.85], [0, cy - 0.1, -R * 1.4], [0, cy + 0.15, -R * 1.9], [0, cy + 0.55, -R * 2.0], [0, cy + 0.9, -R * 1.8]]    // longue queue qui s'envole
    : [[0, cy - 0.05, -R * 0.8], [0, cy + 0.0, -R * 1.3], [0, cy + 0.25, -R * 1.7], [0, cy + 0.65, -R * 1.85], [0, cy + 1.0, -R * 1.7]];
  for (let k = 0; k < pts.length - 1; k++) T(lien(g, pts[k], pts[k + 1], R * 0.4 * (1 - k * 0.2), R * 0.4 * (1 - (k + 1) * 0.2), tc, 9), "queue");
  if (s === 2) {
    for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.7; fleur(g, Math.sin(a) * 0.3, top + 0.08, Math.cos(a) * 0.3 - 0.05, 0.07, 0xffffff, 0xf6d84a, "tete", 5, true); }   // les fleurs blanches du piment
    semis(g, 10, 0, cy, 0, R * 1.02, R * 1.1 * sy, R * 1.02, 0.05, 0xf6a030, -0.5, 0.8, "tete");                                                   // taches dorées
    for (const sg of [-1, 1]) { T(lien(g, [sg * 0.22, top - 0.05, 0.1], [sg * 0.34, top - 0.2, 0.2], 0.02, 0.02, 0x3a7a2e, 4), "tete"); lum(g, 0.06, sg > 0 ? 0xe8483a : 0x8ad04a, sg * 0.36, top - 0.34, 0.22, "tete", 0.8, 1.8, 0.8); }   // de petits piments-pendentifs
  }
  if (s === 3) {
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.55; T(feuille(g, 0.34, i % 2 ? 0xf2c83a : 0xe89a2a, Math.sin(a) * 0.22, top + 0.02, Math.cos(a) * 0.22 - 0.04, Math.sin(a) * 0.8, 1, Math.cos(a) * 0.5 - 0.3, 0.4), "tete"); }   // la couronne dorée
    for (let i = 0; i < 4; i++) { const a = i - 1.5; lum(g, 0.12, i % 2 ? 0xf6d03a : 0xf08a2a, a * 0.22, top + 0.4 + (i % 2) * 0.1, -0.1, "tete", 0.8, 1.7, 0.8); }                    // les flammèches douces
    for (const sg of [-1, 1]) lum(g, 0.05, 0xffd060, sg * R * 0.9, cy + 0.2, R * 0.5, "tete");
  }
  m.th = cy; m.queue = [0, cy - 0.05, -R * 0.8]; m.pieds = [0.22, 0.22]; m.bras = [R * 0.95, cy - 0.1];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.22, 0.17 + 0.02 * s, 0x4e9a3a, 0x7ab648);
    const nom = "patteAv" + cote(sg), x0 = sg * R * 0.95, y0 = cy - 0.1;
    T(lien(g, [x0, y0, 0], [x0 + sg * 0.22, y0 - 0.12, 0.1], 0.06 + 0.02 * s, 0.05 + 0.02 * s, 0x4e9a3a, 7), nom); T(boule(g, 0.09 + 0.02 * s, 0x6ab048, x0 + sg * 0.26, y0 - 0.14, 0.12), nom);
  }
  return g;
});

// =====================================================================================================
// COQUELICOT : Coquelinou (bouton penché, velu) -> Coquelirouge (fleur ouverte en coupe, pétales froissés, taches noires)
// =====================================================================================================
famille("coquelicot", "Coquelinou", 0xd23a2e, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const cy = s === 1 ? 1.0 : 1.35;
  courbe(g, [[0, 0.2, 0], [0, 0.6, -0.02], [0, cy - 0.35, 0.05]], 0.1, 0.07, 0x7fae50, 7);
  for (let i = 0; i < 6; i++) boule(g, 0.025, 0xe8f0d0, Math.cos(i * 2) * 0.09, 0.3 + i * 0.1, Math.sin(i * 2) * 0.09 - 0.02);
  if (s === 1) {
    T(boule(g, 0.4, 0x8cbc58, 0, cy, 0.04, 1, 1.15, 1), "tete");
    semis(g, 30, 0, cy, 0.04, 0.4, 0.46, 0.4, 0.035, 0xe8f0d0, -0.7, 0.9, "tete");
    T(boule(g, 0.16, 0xd23a2e, 0.0, cy + 0.5, 0.0, 1.2, 0.8, 1.0), "tete"); T(boule(g, 0.1, 0xb82a22, 0.1, cy + 0.55, 0.06, 1, 0.8, 1), "tete");   // le rouge qui pointe
    for (const sg of [-1, 1]) { T(feuille(g, 0.3, 0x6a9a44, sg * 0.1, 0.5, 0.0, sg * 0.9, 0.5, 0.2, 0.3), "tete"); T(boule(g, 0.07, 0xd23a2e, sg * 0.34, 0.75, 0.02, 1, 1.3, 1), "tete"); lien(g, [0, 0.55, 0], [sg * 0.3, 0.7, 0.02], 0.02, 0.015, 0x7fae50, 4); }   // petits boutons voisins
    lum(g, 0.04, 0xd8f6ff, 0.2, cy + 0.3, 0.3, "tete");
    visage(g, 0, cy - 0.02, 0.04, 0.4, 0.46, 0.4, { joues: 0xf8a0a0, bouche: "sourire", k: 1.35, ey: 0.08 });
  } else {
    const pet = (a, L, c, z, tilt) => { const ca = Math.cos(a), sa = Math.sin(a); const p = feuille(g, L, c, ca * 0.2, cy + sa * 0.2, z, ca, sa, tilt, 0.85, "tete"); return p; };
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; pet(a, 0.75, 0xc82a22, -0.22, 0.1); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; pet(a, 0.8, 0xe23a2e, -0.12, 0.05); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; T(boule(g, 0.07, 0x1f1a1a, Math.cos(a) * 0.3, cy + Math.sin(a) * 0.3, 0.12, 1.2, 1, 0.4), "tete"); }
    T(boule(g, 0.44, 0xa8c880, 0, cy, 0.1, 1, 1, 0.75), "tete");
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T(boule(g, 0.03, 0x2a2430, Math.cos(a) * 0.5, cy + Math.sin(a) * 0.5, 0.15), "tete"); }
    for (const [sg, bud] of [[-1, true], [1, false]]) {                                              // sur la tige : un bourgeon et une capsule de graines
      courbe(g, [[sg * 0.05, 0.6, 0], [sg * 0.35, 0.65, 0.1], [sg * 0.62, 0.85, 0.25]], 0.025, 0.018, 0x7fae50, 4);
      if (bud) { T(boule(g, 0.1, 0x8cbc58, -0.62, 0.95, 0.25, 1, 1.2, 1), "tete"); T(boule(g, 0.07, 0xd23a2e, -0.62, 1.05, 0.25, 1, 0.8, 1), "tete"); }
      else { T(boule(g, 0.1, 0xa8c880, 0.62, 0.93, 0.25, 1, 1.15, 1), "tete"); T(boule(g, 0.1, 0xc8d8a0, 0.62, 1.03, 0.25, 1, 0.25, 1), "tete"); for (let i = 0; i < 4; i++) T(boule(g, 0.02, 0x5a6a3a, 0.62 + Math.cos(i * 1.6) * 0.06, 1.06, 0.25 + Math.sin(i * 1.6) * 0.06), "tete"); }
    }
    lum(g, 0.04, 0xd8f6ff, 0.5, cy + 0.5, 0.12, "tete");
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; lum(g, 0.025, 0xffe08a, Math.cos(a) * 0.18, cy + 0.22 + Math.sin(a) * 0.14, 0.3, "tete"); }            // du pollen doré
    visage(g, 0, cy, 0.1, 0.44, 0.44, 0.3, { joues: 0xf8a0a0, bouche: "ouverte", k: 1.6, ey: 0.1 });
  }
  m.th = cy; m.pieds = [0.18, 0.2]; m.bras = [0.1, 0.55];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.18, 0.15, 0x5a8a3a, 0x7fae50);
    const nom = "patteAv" + cote(sg), L = 0.3 + 0.1 * s;
    T(lien(g, [sg * 0.1, 0.55, 0], [sg * L, 0.45, 0.08], 0.04, 0.035, 0x7fae50, 6), nom);
    for (let k = 0; k < 3; k++) T(feuille(g, 0.28, k === 1 ? 0x8cbc58 : 0x6a9a44, sg * (L - 0.03), 0.45, 0.08, sg * (0.7 + k * 0.1), -0.7 + k * 0.5, 0.2, 0.25), nom);
  }
  return g;
});

// =====================================================================================================
// AIGRETTE (graine de pissenlit) : Aigrettin -> Aigrevol -> Aigrenuage. Elle plane : parachute de soie, ailes en touffes qui battent.
// =====================================================================================================
function soie(g, N, cx, cy, cz, R, haut, c, nom, bas = -0.1) {                  // des fils de soie en rayons (haut : 1 = sphère entière)
  for (let i = 0; i < N; i++) {
    const h = bas + (1 - bas) * ((i + 0.5) / N), a = i * 2.39996, q = Math.sqrt(1 - h * h);
    const d = [Math.cos(a) * q, h * haut, Math.sin(a) * q], tx = cx + d[0] * R, ty = cy + d[1] * R, tz = cz + d[2] * R;
    T(lien(g, [cx, cy, cz], [tx, ty, tz], 0.012, 0.008, 0xdfe6ea, 4), nom);
    if (i % 4 === 0) lum(g, 0.05, 0xf4faff, tx, ty, tz, nom); else T(boule(g, 0.05, c, tx, ty, tz), nom);      // quelques bouts brillent doucement
  }
}
famille("aigrette", "Aigrettin", 0xb8905a, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "oiseau", vol: { amp: 0.5, pend: false, vite: 8 } };
  const sy = [0.55, 0.62, 0.6][s - 1];
  T(boule(g, 0.3, 0xb8905a, 0, sy, 0, 1, 1.3, 1), "corps");
  for (let i = 0; i < 5; i++) { const a = i * 1.26; T(lien(g, [Math.cos(a) * 0.1, sy - 0.2, Math.sin(a) * 0.1], [Math.cos(a) * 0.24, sy + 0.2, Math.sin(a) * 0.24], 0.01, 0.01, 0x8a6a3a, 4), "corps"); }
  T(lien(g, [0, sy + 0.32, 0], [0, sy + 0.8, 0], 0.025, 0.02, 0xe8e0d0, 5), "tete");
  visage(g, 0, sy - 0.02, 0.02, 0.3, 0.38, 0.3, { joues: 0xf2a898, bouche: "sourire", k: 1.35, nom: "corps" });
  for (const a of s === 1 ? [0.5, 3.6] : [0.3, 2.4, 4.5]) T(feuille(g, 0.3 + 0.05 * s, VERTC, Math.cos(a) * 0.05, sy + 0.34, Math.sin(a) * 0.05, Math.cos(a), 0.2, Math.sin(a), 0.4), "corps");   // des feuilles au col
  if (s === 3) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; T(feuille(g, 0.3, i % 2 ? JAUNEP : JAUNEF, Math.cos(a) * 0.1, sy + 0.38, Math.sin(a) * 0.1, Math.cos(a), 0.3, Math.sin(a), 0.4), "corps"); }       // une collerette de pétales jaunes
  if (s < 3) {                                                                         // le parachute en ombrelle
    const R = s === 1 ? 0.55 : 0.8;
    soie(g, s === 1 ? 14 : 22, 0, sy + 0.8, 0, R, 0.6, 0xffffff, "tete", 0.25);
    T(boule(g, 0.07, 0xffffff, 0, sy + 0.82, 0), "tete");
  } else {                                                                              // le nuage : une grosse boule de soie
    soie(g, 56, 0, sy + 1.05, 0, 0.8, 1, 0xffffff, "tete", -0.55);
    T(boule(g, 0.4, 0xf6f8fa, 0, sy + 1.05, 0), "tete");
  }
  m.th = sy; m.pieds = [0.12, sy - 0.25]; m.ailes = [0.28, sy + 0.05];
  for (const sg of [-1, 1]) {
    T(lien(g, [sg * 0.12, sy - 0.25, 0.02], [sg * 0.14, 0.12, 0.08], 0.035, 0.03, 0x8a6a3a, 5), "patte" + cote(sg));
    T(boule(g, 0.07, 0x8a6a3a, sg * 0.14, 0.09, 0.12, 1, 0.6, 1.4), "patte" + cote(sg));
    const nom = "aile" + cote(sg), k = [0.8, 1.1, 1.2][s - 1];
    for (let j = 0; j < 3; j++) T(feuille(g, 0.4 * k, j === 1 ? 0xffffff : 0xeef2f4, sg * 0.28, sy + 0.05, 0.0, sg * (1 - j * 0.2), 0.35 + j * 0.3, -0.1, 0.3), nom);
    for (let j = 0; j < 3; j++) T(boule(g, 0.05, 0xffffff, sg * (0.28 + 0.4 * k * (0.9 - j * 0.15)), sy + 0.05 + 0.4 * k * (0.15 + j * 0.25), -0.04), nom);
  }
  return g;
});

// =====================================================================================================
// SAMARE D'ÉRABLE : Samarelle (une aile) -> Samarotor (deux ailes, hélice). Elle plane en tournoyant.
// =====================================================================================================
famille("samare", "Samarelle", 0xe8d49a, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "oiseau", vol: { amp: 0.45, pend: false, vite: s === 1 ? 9 : 13 } };
  const cy = 0.58, K = s === 1 ? 1 : 1.15;
  T(boule(g, 0.32 * K, 0xc8b070, 0, cy, 0, 1, 1.05, 1), "corps");
  T(boule(g, 0.1, 0x8aa050, 0, cy + 0.34 * K, 0, 1.3, 0.6, 1.3), "corps");
  T(boule(g, 0.1, 0xe8d49a, 0, cy - 0.24, 0.2, 1.6, 0.4, 1), "corps");
  visage(g, 0, cy - 0.02, 0.02, 0.32 * K, 0.34 * K, 0.32 * K, { joues: 0xf2a898, bouche: "sourire", k: 1.4, nom: "corps" });
  m.th = cy; m.pieds = [0.12, 0.3]; m.ailes = [0.2, cy + 0.15];
  for (const sg of (s === 1 ? [1] : [-1, 1])) {
    const nom = "aile" + cote(sg), L = s === 1 ? 1.1 : 1.35;
    T(feuille(g, L * 1.04, 0xd9806a, sg * 0.2, cy + 0.14, -0.01, sg * 1, 0.7, 0, 0.36), nom);       // le bord rosé
    T(feuille(g, L, 0xeedcaa, sg * 0.2, cy + 0.14, 0.03, sg * 1, 0.7, 0, 0.32), nom);
    for (const dd of [0.5, 0.8, 1.1]) T(lien(g, [sg * 0.2, cy + 0.14, 0.05], [sg * (0.2 + L * 0.82 * Math.cos(0.61)), cy + 0.14 + L * 0.82 * Math.sin(0.61) * dd * 0.85, 0.05], 0.01, 0.008, 0xc8a070, 4), nom);
  }
  if (s === 2) { T(lien(g, [0, cy + 0.34, 0], [0, cy + 0.6, 0], 0.03, 0.03, 0xb88a54, 5), "corps"); for (let i = 0; i < 5; i++) { const a = i * 1.26; T(feuille(g, 0.3, i % 2 ? 0xe8602a : 0xf0a030, 0, cy + 0.6, 0, Math.cos(a), 0.7, Math.sin(a), 0.4), "corps"); }       // une couronne de feuilles d'érable d'automne
    for (const [x, y, z] of [[0.3, cy + 0.5, 0.2], [-0.3, cy + 0.45, 0.2]]) { T(boule(g, 0.06, 0xd8604a, x, y, z, 1, 1.2, 1), "corps"); T(boule(g, 0.04, 0xf2c83a, x, y + 0.07, z), "corps"); }
    lum(g, 0.05, 0xffe08a, 0.0, cy + 0.82, 0.0, "corps"); }
  else { for (const sg of [-1, 1]) T(feuille(g, 0.26, VERTC, 0, cy + 0.34, 0, sg * 0.9, 0.8, 0.1, 0.4), "corps"); lum(g, 0.035, 0xd8f6ff, 0.12, cy + 0.54, 0, "corps"); lum(g, 0.03, 0xffe08a, 0.5, cy + 0.9, 0.04, "corps"); }
  for (const sg of [-1, 1]) { T(lien(g, [sg * 0.12, cy - 0.3, 0.02], [sg * 0.14, 0.12, 0.08], 0.035, 0.03, 0xa8864a, 5), "patte" + cote(sg)); T(boule(g, 0.07, 0xa8864a, sg * 0.14, 0.09, 0.12, 1, 0.6, 1.4), "patte" + cote(sg)); }
  return g;
});

// =====================================================================================================
// CHARDON : Chardinou -> Chardélec -> Chardonvolt (bulbe vert tout rond, pinceau violet, étincelles dorées)
// =====================================================================================================
const CHARD = 0x6aa07a, VIOLET = 0x9a4ac8;
function pinceau(g, n, cx, cy, cz, r0, L, c, c2, nom) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, t = (i + 0.5) / n, sp = 0.15 + 0.85 * Math.sqrt(t), x = Math.cos(a) * sp, z = Math.sin(a) * sp, y = 1 - 0.55 * sp;
    const p = [cx + x * r0, cy, cz + z * r0], q = [cx + x * L * 0.9, cy + y * L, cz + z * L * 0.9];
    T(lien(g, p, q, 0.025, 0.02, i % 2 ? c : c2, 5), nom); T(boule(g, 0.035, i % 3 ? c2 : c, q[0], q[1], q[2]), nom);
  }
}
famille("chardon", "Chardinou", VIOLET, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = [0.46, 0.52, 0.6][s - 1], cy = R + 0.24;
  T(boule(g, R, CHARD, 0, cy, 0, 1, 1.0, 1), "tete");
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {                                           // les écailles du bulbe, en rangées
    const a = (i + (r % 2) * 0.5) / 8 * Math.PI * 2, h = -0.5 + r * 0.45, q = Math.sqrt(1 - h * h);
    if (Math.sin(a) > 0.35 && Math.abs(Math.cos(a)) < 0.75 && h < 0.55) continue;
    T(pic(g, 0.07, 0.17, r % 2 ? 0x84bc8c : 0x5a9068, Math.cos(a) * q * R, cy + h * R, Math.sin(a) * q * R, Math.cos(a) * q, h, Math.sin(a) * q, 5), "tete");
  }
  pinceau(g, s === 1 ? 18 : s === 2 ? 28 : 36, 0, cy + R * 0.95, 0, 0.1, [0.45, 0.6, 0.85][s - 1], 0xb06ae0, s === 3 ? 0xf2c83a : VIOLET, "tete");
  T(boule(g, 0.2, VIOLET, 0, cy + R * 0.98, 0, 1.2, 0.5, 1.2), "tete");
  if (s >= 2) for (const sg of [-1, 1]) for (let k = 0; k < (s === 2 ? 1 : 2); k++) {                      // des éclairs dorés tout doux
    const x0 = sg * (0.7 + k * 0.12), y0 = cy + 0.5 + k * 0.45, z0 = 0.1;
    const pts = [[x0, y0 + 0.18, z0], [x0 - sg * 0.08, y0 + 0.04, z0], [x0 + sg * 0.06, y0 + 0.02, z0], [x0 - sg * 0.04, y0 - 0.18, z0]];
    for (let q = 0; q < 3; q++) { const e = lien(g, pts[q], pts[q + 1], 0.03, 0.026, 0xf6d63a, 5); e.material = lumMat(0xf6d63a); T(e, "tete"); }
  }
  if (s >= 2) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4; T(feuille(g, 0.42 + 0.06 * s, i % 2 ? 0x5a9068 : 0x84bc8c, Math.cos(a) * R * 0.3, cy - R * 0.75, Math.sin(a) * R * 0.3, Math.cos(a), -0.1, Math.sin(a), 0.4), "tete"); }   // la collerette de feuilles découpées
  if (s === 1) lum(g, 0.04, 0xd8f6ff, 0.15, cy + R + 0.3, 0.05, "tete");
  if (s === 3) for (let i = 0; i < 6; i++) { const a = i * 1.1; lum(g, 0.035, 0xf6d63a, Math.cos(a) * 0.5, cy + R + 0.4 + (i % 3) * 0.12, Math.sin(a) * 0.3, "tete"); }
  visage(g, 0, cy - 0.04, 0.0, R, R, R, { joues: 0xe8a0c8, bouche: s === 1 ? "sourire" : "ouverte", k: 1.3, ey: 0.1 });
  m.th = cy; m.pieds = [0.2, 0.22]; m.bras = [R * 0.95, cy - 0.05];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.2, 0.16 + 0.02 * s, 0x4a7a5a, 0x6aa07a);
    const nom = "patteAv" + cote(sg), x0 = sg * R * 0.95, y0 = cy - 0.05, L = 0.34 + 0.1 * s;
    T(lien(g, [x0, y0, 0], [x0 + sg * L * 0.8, y0 - L * 0.5, 0.1], 0.05, 0.045, 0x5a9068, 6), nom);
    for (let k = 0; k < 3; k++) T(feuille(g, L * 0.8, k === 1 ? 0x8cc4a0 : 0x6aa07a, x0 + sg * L * 0.7, y0 - L * 0.45, 0.1, sg * (0.8 - k * 0.3), -0.5 + k * 0.5, 0.2, 0.3), nom);
  }
  return g;
});

// =====================================================================================================
// JOUBARBE : Joubinou (bouton serré sur un caillou) -> Joubarette (rosette ouverte) -> Joubarocher (grosse rosette sur son rocher, petits rejets)
// =====================================================================================================
const JOUB = 0x8fb09a, JOUBP = 0x9a4a5a, ROCHE = 0x8a8e94;
function rosette(g, rings, n, cx, cy, cz, L, nom, sc = 1) {
  for (let r = 0; r < rings; r++) for (let i = 0; i < n; i++) {
    const a = (i + r * 0.5) / n * Math.PI * 2, tilt = 0.25 + r * (1.2 / rings), ca = Math.cos(a) * Math.sin(tilt), sa = Math.sin(a) * Math.sin(tilt), up = Math.cos(tilt);
    const l = L * (1 - r * 0.12) * sc;
    T(feuille(g, l, JOUB, cx, cy, cz, ca, up, sa, 0.42), nom);
    T(pic(g, l * 0.2, l * 0.28, JOUBP, cx + ca * l * 0.7, cy + up * l * 0.7, cz + sa * l * 0.7, ca, up, sa, 5), nom);
  }
}
famille("joubarbe", "Joubinou", JOUB, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const R = [0.42, 0.34, 0.58][s - 1], cy = R + 0.22;
  T(boule(g, R, ROCHE, 0, cy, 0, 1.1, 0.9, 1), "corps");
  T(boule(g, R * 0.5, 0xa0a4aa, -R * 0.6, cy + R * 0.5, -R * 0.2), "corps"); T(boule(g, R * 0.4, 0x75797f, R * 0.7, cy + R * 0.2, -R * 0.3), "corps");
  for (const [x, z] of [[-0.3, 0.4], [0.35, 0.35]]) boule(g, 0.05, 0x7aa850, x * R * 1.6, cy - R * 0.55, z * R * 1.6, 1, 0.5, 1);       // un peu de mousse
  if (s === 1) { rosette(g, 2, 6, 0, cy + R * 0.85, 0, 0.7, "tete"); T(boule(g, 0.1, JOUBP, 0, cy + R * 0.95, 0), "tete"); lum(g, 0.04, 0xd8f6ff, 0.22, cy + R + 0.3, 0.1, "tete"); }
  else if (s === 2) {
    rosette(g, 3, 8, 0, cy + R * 0.8, 0, 0.95, "tete");
    T(lien(g, [0.1, cy + R * 0.8, 0], [0.12, cy + R + 0.55, 0], 0.03, 0.02, 0x7aa850, 5), "tete");
    for (const x of [0.12, 0.0]) T(boule(g, 0.07, 0xf06a9a, x, cy + R + 0.55 + (x ? 0.08 : 0), 0, 1, 1.3, 1), "tete");      // des boutons roses
    lum(g, 0.035, 0xd8f6ff, 0.3, cy + R + 0.2, 0.3, "tete");
  }
  else {
    rosette(g, 3, 9, 0, cy + R * 0.85, -0.05, 1.1, "tete");
    for (const [x, z] of [[-0.75, 0.0], [0.72, -0.1]]) { rosette(g, 1, 5, x, cy - 0.1, z, 0.3, "tete"); T(boule(g, 0.05, JOUBP, x, cy - 0.05, z), "tete"); }
    T(lien(g, [0.1, cy + R * 0.9, -0.1], [0.15, cy + R + 1.3, -0.1], 0.035, 0.025, 0x7aa850, 5), "tete");                    // la tige fleurie
    for (const [x, y] of [[0.15, cy + R + 1.4], [-0.08, cy + R + 1.25], [0.3, cy + R + 1.22]]) fleur(g, x, y, -0.1, 0.07, 0xf06a9a, 0xf6d84a, "tete", 4, true);
    lum(g, 0.04, 0xd8f6ff, 0.35, cy + R + 0.4, 0.4, "tete");
  }
  visage(g, 0, cy - 0.02, 0.0, R * 1.1, R * 0.9, R, { joues: 0xe8a0a0, bouche: s === 3 ? "ouverte" : "sourire", k: 1.45, ey: 0.1 });
  m.th = cy; m.pieds = [R * 0.5, 0.22]; m.bras = [R * 1.05, cy - 0.05];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * R * 0.5, 0.15 + 0.03 * s, 0x6a6e74, 0x8a8e94);
    const nom = "patteAv" + cote(sg), x0 = sg * R * 1.0, y0 = cy - 0.05, L = 0.25 + 0.1 * s;
    T(lien(g, [x0, y0, 0], [x0 + sg * L, y0 - L * 0.5, 0.1], 0.07 + 0.02 * s, 0.06 + 0.02 * s, ROCHE, 7), nom);
    T(boule(g, 0.1 + 0.03 * s, 0x75797f, x0 + sg * (L + 0.05), y0 - L * 0.55, 0.12), nom);
    if (s >= 2) rosette(g, 1, 5, x0 + sg * (L + 0.05), y0 - L * 0.4, 0.12, 0.18, nom);
  }
  return g;
});

// =====================================================================================================
// PRÊLE : Prêlinou -> Prêlette -> Prêlacier (tiges articulées en étages, couronnes de fines branches, reflets d'argent)
// =====================================================================================================
famille("prele", "Prêlinou", 0x6aa86a, (o, grand, st) => {
  const g = new THREE.Group(), s = st || 1, m = g.userData.m = { mode: "bipede" };
  const n = [4, 5, 7][s - 1], h = [0.34, 0.36, 0.34][s - 1], r = [0.3, 0.36, 0.4][s - 1], c = s === 3 ? 0xa8c8c0 : s === 2 ? 0x8ad060 : 0x6aa86a, cj = s === 3 ? 0x6a8090 : s === 2 ? 0xb86a2a : 0x2f6a40;
  const br = x => (s === 3 ? brill(x) : x);
  let y = 0.2;
  for (let i = 0; i < n; i++) {
    const rr = r * (1 - i * 0.025), nom = i >= n - 3 ? "tete" : "corps";
    T(br(tube(g, rr, rr * 1.04, h, i % 2 ? c : (s === 3 ? 0xb8d4cc : 0x7ab87a), 0, y + h / 2, 0)), nom);
    T(br(boule(g, rr * 1.12, cj, 0, y + h, 0, 1, 0.22, 1)), nom);                                      // le joint sombre
    for (let k = 0; k < (s === 3 ? 7 : 10); k++) { const a = k / (s === 3 ? 7 : 10) * Math.PI * 2; if (Math.sin(a) > 0.3 && Math.abs(Math.cos(a)) < 0.9) continue; T(boule(g, 0.014, cj, Math.cos(a) * rr * 1.01, y + h * 0.5, Math.sin(a) * rr * 1.01, 1, 6, 1), nom); }
    if (s >= 2 && i >= 1 && i < n - 1 && i % 2 === 1) for (let k = 0; k < 8; k++) {                         // la couronne de fines branches
      const a = k / 8 * Math.PI * 2 + i, ca = Math.cos(a), sa = Math.sin(a), L = (s === 3 ? 0.62 : 0.5) * (1 - i * 0.05);
      if (s === 3 && k % 4 === 3) continue;
      T(br(lien(g, [ca * rr, y + h, sa * rr], [ca * (rr + L), y + h + L * (s === 3 ? 0.15 : 0.5), sa * (rr + L)], s === 2 ? 0.03 : 0.02, 0.012, c, 4)), nom);
      if (s === 3) lum(g, 0.035, 0xe8fbff, ca * (rr + L), y + h + L * 0.15, sa * (rr + L), nom); else T(br(boule(g, s === 2 ? 0.045 : 0.03, cj, ca * (rr + L), y + h + L * 0.5, sa * (rr + L))), nom);
    }
    y += h;
  }
  if (s === 3) {                                                                                      // la couronne de cristaux de givre
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; T(pointe(g, 0.07, 0.34, k % 2 ? 0xd8f4fa : 0xb8e4f0, Math.cos(a) * 0.15, y + 0.14, Math.sin(a) * 0.15, Math.sin(a) * 0.4, -Math.cos(a) * 0.4, 0, 5), "tete"); }
    T(pointe(g, 0.09, 0.5, 0xeafcff, 0, y + 0.3, 0, 0, 0, 0, 5), "tete"); lum(g, 0.08, 0xffffff, 0, y + 0.62, 0, "tete");
  } else {
    T(br(pointe(g, r * 0.5, 0.4, 0x8a6a3a, 0, y + 0.2, 0, 0, 0, 0, 9)), "tete");                       // le petit épi brun au sommet
    if (s === 2) for (let k = 0; k < 3; k++) { courbe(g, [[0, y + 0.3, 0], [Math.cos(k * 2.1) * 0.15, y + 0.55, Math.sin(k * 2.1) * 0.15], [Math.cos(k * 2.1) * 0.3, y + 0.62, Math.sin(k * 2.1) * 0.3]], 0.02, 0.012, 0xe8a030, 4); lum(g, 0.04, 0xffd060, Math.cos(k * 2.1) * 0.3, y + 0.64, Math.sin(k * 2.1) * 0.3, "tete"); }   // un toupet de trois vrilles dorées
    else lum(g, 0.035, 0xd8f6ff, 0.12, y + 0.35, 0.05, "tete");
  }
  if (s !== 3) for (let k = 0; k < 4; k++) T(boule(g, 0.03, 0x6a4a2a, Math.cos(k * 1.57) * r * 0.42, y + 0.12 + (k % 2) * 0.1, Math.sin(k * 1.57) * r * 0.42, 1, 1.4, 1), "tete");
  const fy = 0.2 + h * Math.min(n - 1, 2) + 0.14 + (s - 1) * h * 0.5;
  const fk = s === 3 ? 1.5 : 1.3;
  T(boule(g, r * fk, s === 3 ? 0xdcecea : 0xcfe8b0, 0, fy, r * 0.3, 1, 1.0, 0.6), "tete");
  visage(g, 0, fy, r * 0.3, r * fk, r * fk * 0.92, r * 0.95, { joues: ROSEJ, bouche: s === 3 ? "ouverte" : "sourire", k: s === 3 ? 1.65 : 1.5, ey: 0.08 });
  m.th = fy; m.pieds = [0.2, 0.22]; m.bras = [r, fy - 0.1];
  for (const sg of [-1, 1]) {
    pied(g, sg, sg * 0.2, 0.16 + 0.02 * s, 0x3a6a4a, 0x5a9a6a);
    const nom = "patteAv" + cote(sg), x0 = sg * r, y0 = fy - 0.1, L = 0.3 + 0.1 * s;
    for (let k = 0; k < 4; k++) T(br(lien(g, [x0, y0 + 0.04 * k, 0], [x0 + sg * L, y0 - L * 0.6 + 0.07 * k, 0.1 + 0.03 * k], 0.03, 0.02, c, 5)), nom);
    T(br(boule(g, 0.04, cj, x0, y0, 0)), nom);
  }
  return g;
});

// ---------- l'inscription des familles dans modeles.js ----------
{ const E = {}; for (const [nom, forme, c] of EN) E[nom] = [forme, { c }]; ajouterEspeces(E); }
})();
