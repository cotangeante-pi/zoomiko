// Les modèles 3D de l'élément EAU : les 13 nouvelles familles (n° 103 à 115 de CREATURES-200.md) et le 3e stade des 3 anciennes familles Eau
// qui en reçoivent un (Ondrel -> Voilamiral, Loutrin -> Loutrarque, Perlin -> Perlandor). Les autres familles Eau gardent leurs 2 stades.
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Les formes d'animaux propres à l'eau sont créées ICI (FORMES.xxx / ANIM.xxx), tout est dans une fonction pour ne rien ajouter aux noms globaux.
"use strict";

(function () {
// ---------- les aides de ce fichier ----------
const _eN = new THREE.Vector3(), _eZ = new THREE.Vector3(0, 0, 1);
function tg(m, nom) { m.userData.p = nom; return m; }
// suite de cylindres le long d'une courbe, avec une pièce nommée (nageoire, queue, patte…) si on le demande
function cb(g, pts, r1, r2, coul, nom, faces) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) { const m = lien(g, pts[i], pts[i + 1], r1 + (r2 - r1) * i / n, r1 + (r2 - r1) * (i + 1) / n, coul, faces || 7); if (nom) m.userData.p = nom; }
}
// disque plat posé sur la peau : (x, y, z) = le point, (nx, ny, nz) = la direction vers l'extérieur
function tache(g, r, coul, x, y, z, nx, ny, nz, e, brillant) {
  const m = boule(g, r, coul, x, y, z, 1, 1, e ?? 0.3, brillant);
  _eN.set(nx, ny, nz).normalize(); m.quaternion.setFromUnitVectors(_eZ, _eN); return m;
}
// un corps en fuseau : une chaîne de boules de l'avant (z0) vers l'arrière (z1) ; ventre clair en dessous ; renvoie les sections
// a : { y, z0, z1, R, prof(t), c, c2, wx, hy, dy(t), n, tq (à partir de t = tq, les boules font partie de « queue »), bas }
function fuseau(g, a) {
  const n = a.n || 14, pts = [], F = (v, t) => typeof v === "function" ? v(t) : (v ?? 1);
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = a.z0 + (a.z1 - a.z0) * t, r = Math.max(0.03, a.R * a.prof(t)), y = a.y + (a.dy ? a.dy(t) : 0);
    const sz = Math.max(1, Math.abs(a.z1 - a.z0) / n * 1.2 / r), wx = F(a.wx, t), hy = F(a.hy, t);
    const nom = a.tq !== undefined && t >= a.tq ? "queue" : undefined;
    const m = boule(g, r, a.c, 0, y, z, wx, hy, sz, a.br); if (nom) m.userData.p = nom;
    if (a.c2) { const b = boule(g, r, a.c2, 0, y - r * (a.bas ?? 0.3), z, wx * 0.97, hy * 0.72, sz, a.br); if (nom) b.userData.p = nom; }
    pts.push({ y, z, r, wx, hy, t });
  }
  return pts;
}
// un point de la peau d'une section : phi = angle autour (0 = flanc, π/2 = dos, négatif = ventre), s = côté (+1 gauche, -1 droite)
function peauS(p, phi, s, k) {
  k = k ?? 1.0;
  return [s * Math.cos(phi) * p.r * p.wx * k, p.y + Math.sin(phi) * p.r * p.hy * k, p.z];
}
function sectionA(pts, t) { return pts[Math.max(0, Math.min(pts.length - 1, Math.round(t * (pts.length - 1))))]; }
// un œil de créature d'eau : blanc, noir brillant et reflet ; il regarde vers l'avant et le côté
function oeil(g, s, x, y, z, r, nom) {
  const a = boule(g, r * 1.35, 0xffffff, s * x, y, z, 0.7, 1, 1); a.rotation.y = s * 0.3;
  const b = boule(g, r, 0x14161c, s * (x + r * 0.35), y, z + r * 0.15, 0.8, 1, 1, true);
  const c = boule(g, r * 0.35, 0xffffff, s * (x + r * 0.85), y + r * 0.4, z + r * 0.55);
  if (nom) { a.userData.p = nom; b.userData.p = nom; c.userData.p = nom; }
}


// Codeur 271 (phase G) : un détail qui brille doucement (matériau à émission partagé) ; une nageoire PLEINE faite de tranches fines
const _LUE = new Map();
function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.55) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
// aileron plein : pts = [[z, yBase, hauteur, recul]…] de l'avant vers l'arrière ; dir = +1 vers le haut, -1 vers le bas ; bord = couleur du bout
function aileron(g, c, pts, dir, nom, o) {
  o = o || {}; const n = o.n || 14, ep = o.ep || 0.07;
  const at = u => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i, a = pts[i], b = pts[i + 1]; return a.map((v, j) => v + (b[j] - v) * k); };
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), [z, y, h, rec] = at(u), [z2] = at(Math.min(1, u + 1 / (n - 1))), dz = Math.max(0.05, Math.abs(z2 - z)) * 1.9;
    const m = boule(g, 1, i % 2 && o.c2 ? o.c2 : c, 0, y + dir * h * 0.5, z - rec * 0.5, ep, Math.max(0.02, h * 0.5), dz * 0.62, o.br);
    m.rotation.x = Math.atan2(-rec, h) * dir; if (nom) m.userData.p = nom;
    if (o.bord) { const b = boule(g, 1, o.bord, 0, y + dir * h * 0.96, z - rec * 0.96, ep * 1.15, Math.max(0.02, h * 0.09), dz * 0.55, o.br); b.rotation.x = m.rotation.x; if (nom) b.userData.p = nom; }
  }
}
// battement VERTICAL de la queue (dauphins, voiliers, saumons) : on se greffe sur animerModele, comme modeles-majestueux.js
{
  const _animBase = animerModele;
  animerModele = function (objet, t, action, vitesse) {
    _animBase(objet, t, action, vitesse);
    const u = objet && objet.userData && objet.userData.anim;
    if (!u || !u.g || !u.g.userData.vertical) return;
    const v = vitesse > 0 ? vitesse : 1, q = u.idx.queue; if (!q) return;
    let a;
    switch (action) {
      case "marche": case "nage": case "vol": a = 0.45 * Math.sin(t * 6 * v); break;
      case "joie": a = 0.55 * Math.sin(t * 10 * v); break;
      case "attaque": a = 0.5 * Math.sin(t * 14 * v); break;
      case "dort": a = 0.05 * Math.sin(t * 0.4 * v); break;
      default: a = 0.2 * Math.sin(t * 1.6 * v);
    }
    q.g.rotation.set(a, 0, 0);
    const c = u.idx.corps; if (c) c.g.rotation.set(-a * 0.12, 0, 0);
    const te = u.idx.tete; if (te) te.g.rotation.set(-a * 0.2, 0, 0);
  };
}


// ---------- 107 : le dauphin (4 stades) : museau en bec, front rond, dos courbe, ventre blanc, grand sourire ----------
// Codeur 271 : queue à deux lobes en croissant qui bat de HAUT EN BAS ; le bébé a de gros yeux et un front tout rond ; chaque stade ajoute
// une pièce (dorsale, bande du flanc, cape, mouchetis de la tête, bijou lumineux du front, rubans de la queue).
function dauphin(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, y = 0.9, R = o.R ?? 0.36, Lh = o.Lh ?? 1.2, bb = !!o.bebe, br = o.brillant;
  const prof = t => { const a = 0.55 + 0.45 * Math.sin(Math.min(1, t / 0.24) * Math.PI / 2); const b = t < 0.38 ? 1 : 0.1 + 0.9 * Math.pow(1 - (t - 0.38) / 0.62, 0.9); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 22, hy: 0.95, dy: t => 0.3 * Math.sin(t * 2.2) * Lh * 0.35, tq: 0.8, bas: 0.34, br });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  // le front rond (le melon) et le bec
  boule(g, R * (bb ? 0.7 : 0.62), c, 0, p0.y + R * 0.3, p0.z - 0.12, 1, 0.9, 1.1, br);
  const lb = bb ? 0.12 : 0.2;
  boule(g, 0.1, c, 0, p0.y - 0.05, p0.z + lb * 0.8, 1, 0.75, 1 + lb * 4.2, br);
  boule(g, 0.09, c2, 0, p0.y - 0.12, p0.z + lb * 0.75, 0.95, 0.6, 1 + lb * 4.2, br);
  boule(g, 0.032, 0x23283a, 0, p0.y - 0.04, p0.z + lb * 0.8 + 0.1 + lb * 0.6 * 0.5);
  // le sourire (qui remonte aux joues) et deux petites fossettes
  for (const s of [-1, 1]) { cb(g, [[s * 0.082, p0.y - 0.115, p0.z + lb + 0.1], [s * 0.1, p0.y - 0.115, p0.z + 0.5 * lb], [s * 0.16, p0.y - 0.09, p0.z - 0.02], [s * 0.2, p0.y - 0.045, p0.z - 0.12]], 0.012, 0.012, 0x2a3350, null, 4);
    boule(g, 0.02, 0xf08aa0, s * 0.2, p0.y - 0.075, p0.z - 0.1, 1, 1, 0.5); }
  // les yeux : grands et brillants (énormes chez le bébé)
  { const p = sectionA(pts, 0.1), er = bb ? 0.088 : 0.06; for (const s of [-1, 1]) oeil(g, s, p.r * p.wx * 0.9, p.y + 0.02, p.z - 0.02, er); }
  tache(g, 0.025, 0x1f2b3a, 0, p0.y + R * 0.78, p0.z - 0.4, 0, 1, 0, 0.3);                           // l'évent
  // la bande claire du flanc
  if (o.cFlanc) for (const s of [-1, 1]) { const l = []; for (let i = 0; i <= 8; i++) { const p = sectionA(pts, 0.14 + i * 0.07); l.push(peauS(p, -0.1 - 0.12 * Math.sin(i / 8 * Math.PI), s, 1.0)); } cb(g, l, 0.034, 0.014, o.cFlanc, null, 5); }
  // la cape sombre du dos
  if (o.cape) for (let i = 0; i < 7; i++) { const p = sectionA(pts, 0.2 + i * 0.09); boule(g, p.r * 0.7, o.cape, 0, p.y + p.r * 0.3, p.z, 0.98, 0.6, 1.6, br); }
  // la nageoire dorsale en faucille, pleine
  { const p = sectionA(pts, 0.48), k = o.dorsaleK ?? 1, yb = p.y + p.r * 0.86;
    aileron(g, c, [[p.z + 0.2, yb, 0.04, 0], [p.z + 0.05, yb + 0.02, 0.32 * k, 0.1], [p.z - 0.12, yb + 0.02, 0.4 * k, 0.3], [p.z - 0.3, yb, 0.03, 0.02]], 1, "nageoires", { n: 10, ep: 0.055, br });
    g.userData.pivD = [0, yb, p.z]; }
  // nageoires pectorales : pagaies pointues, à bout clair
  { const p = sectionA(pts, 0.27);
    for (const s of [-1, 1]) { const nm = s > 0 ? "nageoireG" : "nageoireD";
      const m = boule(g, 0.26, c, s * (p.r * 0.85 + 0.1), p.y - p.r * 0.62, p.z - 0.07, 0.95, 0.1, 0.5); m.rotation.set(0, s * 0.4, -s * 0.75); m.userData.p = nm;
      const m2 = boule(g, 0.1, o.cFlanc ?? c2, s * (p.r * 0.85 + 0.3), p.y - p.r * 0.9, p.z - 0.22, 0.9, 0.12, 0.5); m2.rotation.set(0, s * 0.4, -s * 0.75); m2.userData.p = nm; }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoires: g.userData.pivD, nageoireG: [p.r * 0.85, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * 0.85, p.y - p.r * 0.5, p.z] }; }
  // la queue : deux lobes en croissant, plats comme des rames (ils battent de haut en bas), bout clair
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const r = 0.17 - k * 0.025, m = boule(g, r, k > 2 ? (o.cBoutQ ?? c2) : c, s * (0.07 + 0.11 * k), yQ + 0.02, zQ - 0.1 - 0.05 * k - 0.035 * k * k, 1.2, 0.12, 1.8 - 0.3 * k, br);
    m.rotation.y = s * 0.55; m.userData.p = "queue"; }
  boule(g, 0.07, c, 0, yQ + 0.02, zQ - 0.1, 1, 0.5, 1.4, br).userData.p = "queue";
  // le mouchetis de la tête, le bijou lumineux du front, les points du flanc
  if (o.tachesTete) for (let i = 0; i < 8; i++) { const p = sectionA(pts, 0.04 + (i % 4) * 0.045), s = i % 2 ? 1 : -1, q = peauS(p, 0.6 + (i % 3) * 0.3, s, 1.0); tache(g, 0.022, o.tachesTete, q[0], q[1], q[2], q[0] / (p.r * p.wx), (q[1] - p.y) / (p.r * p.hy), 0.3, 0.3); }
  if (o.bijou) lueur(g, 0.05, o.bijou, 0, p0.y + R * 0.72, p0.z + 0.0, 1, 0.8, 1.2, 0.7);
  if (o.lueurs) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = sectionA(pts, 0.3 + i * 0.09), q = peauS(p, 0.35, s, 1.0); lueur(g, 0.028, o.lueurs, q[0], q[1], q[2], 1, 1, 0.6, 0.6); }
  g.userData.vertical = true;
  marquerTete(g, y + 0.1, Lh * 0.85, R * 0.75, y, Lh * 0.5, -0.4);
  return g;
}
FORMES.dauphin = dauphin;
ANIM.dauphin = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 11 (3e stade) : le poisson-voilier : long corps bleu, bec en lance, immense voile sur le dos ----------
function voilierEau(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, cn = o.cVoile ?? C.bleu, y = 0.9, R = o.R ?? 0.3, Lh = o.Lh ?? 1.35;
  const prof = t => { const a = 0.45 + 0.55 * Math.sin(Math.min(1, t / 0.22) * Math.PI / 2); const b = t < 0.4 ? 1 : 0.1 + 0.9 * Math.pow(1 - (t - 0.4) / 0.6, 0.85); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 22, hy: 1.12, dy: t => 0.06 * t, tq: 0.8, bas: 0.34, br: true });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  // le bec : une longue lance
  lien(g, [0, p0.y - 0.02, p0.z + 0.05], [0, p0.y - 0.02, p0.z + 1.0], 0.07, 0.012, o.cBec ?? 0x2a4a80, 8);
  boule(g, 0.1, c2, 0, p0.y - 0.1, p0.z + 0.06, 0.8, 0.55, 1.2);
  { const p = sectionA(pts, 0.1); for (const s of [-1, 1]) oeil(g, s, p.r * 0.88, p.y + 0.04, p.z + 0.02, 0.06); }
  // la voile : de longues tranches fines, la plus haute devant
  { const n = 22, z0 = Lh * 0.5, z1 = -Lh * 0.5, hm = o.voileH ?? 0.78, yb = y + R * 1.0;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), z = z0 + (z1 - z0) * u, h = hm * (0.25 + 0.75 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI * 0.62) * (1 - 0.5 * u * u)) ;
      const m = boule(g, 0.1, i % 2 ? cn : (o.cVoile2 ?? cn), 0, yb + h * 0.5 - 0.05, z, 0.22, h * 0.5 / 0.1, Math.abs(z1 - z0) / (n - 1) * 1.0 / 0.1, true); m.userData.p = "nageoires";
      if (o.dore) lueur(g, 0.05, o.dore, 0, yb + h - 0.05, z, 0.5, 0.5, 1.3, 0.6).userData.p = "nageoires";
    }
    if (o.points) for (let i = 0; i < 14; i++) { const u = (i % 7) / 6 * 0.8 + 0.1, z = z0 + (z1 - z0) * u, h = hm * 0.8 * (0.25 + 0.75 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI * 0.62)); const s = i < 7 ? 1 : -1;
      tache(g, 0.04, o.points, s * 0.026, yb + h * (0.3 + 0.35 * ((i * 5) % 7) / 6), z, s, 0, 0, 0.3).userData.p = "nageoires"; }
    g.userData.pivD = [0, yb, 0]; }
  // la bande claire du flanc et les barres
  if (o.cFlanc) for (const s of [-1, 1]) { const l = []; for (let i = 0; i <= 9; i++) { const p = sectionA(pts, 0.12 + i * 0.075); l.push(peauS(p, -0.05, s, 1.0)); } cb(g, l, 0.026, 0.012, o.cFlanc, null, 5); }
  if (o.cBarres) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const p = sectionA(pts, 0.25 + i * 0.09), q = peauS(p, 0.2, s, 1.0); tache(g, 0.03, o.cBarres, q[0], q[1], q[2], s, 0.1, 0, 0.3).scale.set(0.5, 3.6, 0.3); }
  // nageoires pectorales et ventrales (les ventrales : deux longs fils)
  { const p = sectionA(pts, 0.26);
    for (const s of [-1, 1]) { const m = boule(g, 0.2, c, s * (p.r * 0.9 + 0.06), p.y - p.r * 0.55, p.z - 0.05, 0.85, 0.09, 0.5); m.rotation.set(0, s * 0.5, -s * 0.8); m.userData.p = s > 0 ? "nageoireG" : "nageoireD";
      lien(g, [s * 0.05, p.y - p.r * 1.0, p.z + 0.1], [s * 0.08, p.y - p.r * 1.0 - 0.1, p.z - 0.5], 0.018, 0.008, cn); }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoires: g.userData.pivD, nageoireG: [p.r * 0.9, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * 0.9, p.y - p.r * 0.5, p.z] }; }
  // la queue en croissant (deux pointes) et la petite nageoire du dos
  for (const s of [-1, 1]) { const m = pointe(g, 0.1, 0.55, c, 0, yQ + s * 0.2, zQ - 0.16, -s * 1.15, 0, 0, 5); m.scale.x = 0.25; m.userData.p = "queue"; }
  { const p = sectionA(pts, 0.8); const m = pointe(g, 0.06, 0.16, cn, 0, p.y + p.r * 0.95 + 0.03, p.z, -0.8, 0, 0, 4); m.scale.x = 0.3; m.userData.p = "queue"; }
  for (const s of [-1, 1]) lueur(g, 0.035, o.dore ?? 0xf0c040, s * 0.12, y + 0.03, Lh * 0.82, 1, 1, 1, 0.5);          // deux perles lumineuses au front
  g.userData.vertical = true;
  marquerTete(g, y + 0.15, Lh * 0.8, R * 0.7, y, Lh * 0.5, -0.3);
  return g;
}
FORMES.voilierEau = voilierEau;
ANIM.voilierEau = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 106 : la pieuvre (3 stades) : tête en dôme, gros yeux, huit bras qui s'enroulent, ventouses claires ----------
function pieuvre(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, K = o.K ?? 1, bb = !!o.bebe;
  const br = !!o.brillant;
  // le manteau (la tête en dôme), penché vers l'arrière
  const dm = bb ? 0.7 : 1;                                                                         // le bébé a un petit dôme (Codeur 271)
  { const m = boule(g, 0.5 * K * dm, c, 0, (0.84 + 0.21 * dm) * K, -0.16 * K, 1.0, 1.12, 1.0, br); m.rotation.x = -0.3; }
  if (bb) for (const s of [-1, 1]) tache(g, 0.07 * K, 0xf6b4c8, s * 0.4 * K, 0.6 * K, 0.34 * K, s, 0, 0.6, 0.3);   // les joues roses
  boule(g, 0.42 * K, c, 0, 0.62 * K, 0.1, 1.1, 0.8, 1.0, br);
  boule(g, 0.32 * K, c2, 0, 0.56 * K, 0.28, 1.0, 0.6, 0.85);
  // les yeux : très grands, tournés vers l'avant
  for (const s of [-1, 1]) {
    boule(g, 0.19 * K, c, s * 0.38 * K, 0.78 * K, 0.34 * K, 1, 1, 0.8, br);
    oeil(g, s, 0.4 * K, 0.8 * K, 0.46 * K, (bb ? 0.135 : 0.095) * K);
    boule(g, 0.1 * K, c, s * 0.38 * K, 0.91 * K, 0.42 * K, 1.4, 0.35, 1.1);                      // la paupière
  }
  boule(g, 0.04, 0x23283a, 0, 0.55 * K, 0.5 * K, 1.5, 0.6, 0.8);                                   // le petit bec
  // les huit bras : ils partent de dessous la tête, s'étalent et se recourbent au bout
  const nB = 8, ts = [];
  for (let i = 0; i < nB; i++) {
    const a = (i - 3.5) / 3.5 * 2.35, L = (o.brasL ?? 1) * (i % 2 ? 1 : 0.88), pts = [];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, rr = (0.28 + 0.95 * L * t) * K, an = a + (i % 2 ? 1 : -1) * 0.55 * t * t;
      const x = Math.sin(an) * rr, z = Math.cos(an) * rr * 0.9 + 0.12 * K, yy = (0.42 - 0.3 * t + 0.2 * Math.pow(t, 3.2) * (i % 2 ? 1.6 : 0.8) + 0.04 * Math.sin(t * 9 + i)) * K;
      pts.push([x, yy, z]);
    }
    cb(g, pts, 0.13 * K, 0.022 * K, c, "tentacules", 6);
    for (let k = 1; k < 7; k++) { const q = pts[k], r = (0.12 - 0.015 * k) * K; boule(g, (bb ? 0.034 : 0.04) * K * (1 - k * 0.08), o.cVentouses ?? c2, q[0], q[1] - r * 0.85, q[2], 1, 0.7, 1).userData.p = "tentacules"; }
    if (o.bouts) boule(g, 0.035 * K, o.bouts, pts[7][0], pts[7][1], pts[7][2], 1, 1, 1, true).userData.p = "tentacules";
  }
  // décors : taches sur le dôme, crêtes, anneaux autour des yeux
  if (o.taches) for (let i = 0; i < (o.nTaches ?? 12); i++) { const a = i * 2.4, h = 0.25 + (i % 5) * 0.17, r = Math.sqrt(Math.max(0.05, 1 - h * h)) * 0.5 * K; const x = Math.sin(a) * r, y = (1.0 + h * 0.62) * K, z = -0.12 + Math.cos(a) * r * 0.9;
    if (z < -0.6) continue; const tc = tache(g, 0.05 * K, o.taches, x, y, z, x, h * 0.9, Math.cos(a) * 0.5, 0.3, true); if (o.brillant) tc.material = matLueur(o.taches, 0.55); }
  if (o.crete) for (let i = 0; i < 5; i++) pointe(g, 0.06 * K, (0.34 - Math.abs(i - 2) * 0.06) * K, o.crete, (i - 2) * 0.1 * K, (1.8 + (i === 2 ? 0.1 : 0) - Math.abs(i - 2) * 0.08) * K, -0.28 * K - Math.abs(i - 2) * 0.05, -0.4, (i - 2) * 0.25, 0, 5);
  if (o.nageoires) for (const s of [-1, 1]) { const m = boule(g, 0.16 * K, o.nageoires, s * 0.45 * K, 1.4 * K, -0.25 * K, 0.35, 1.3, 0.7); m.rotation.z = -s * 0.4; }
  if (o.perles) for (let i = 0; i < 6; i++) boule(g, 0.045 * K, o.perles, Math.sin(i * 1.7) * 0.2, (0.88 + (i % 3) * 0.04) * K, 0.52 * K - (i % 2) * 0.02, 1, 1, 1, true);
  marquerTete(g, 1.0 * K, 0.1, 0.5 * K, 0.7 * K, 0.0, -0.5);
  return g;
}
FORMES.pieuvre = pieuvre;
ANIM.pieuvre = (o, grand, g) => ({ mode: "nautile", p: { tentacules: [0, 0.5 * (o.K ?? 1), 0.1] }, c: () => null });

// ---------- 108 : la tortue de mer (3 stades) : carapace ovale en cœur, grandes nageoires-ailes, tête à bec ----------
function tortueMer(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.creme, cp = o.cPeau ?? c2, K = o.K ?? 1, y = 0.42 * K, bb = !!o.bebe;
  const a = 0.62 * K, b = (o.dome ?? 0.34) * K, cz = 0.82 * K;                                       // demi-axes de la carapace
  boule(g, 1, c, 0, y, -0.05, a, b, cz).userData.p = "corps";
  boule(g, 1, c2, 0, y - 0.1 * K, -0.03, a * 0.96, b * 0.5, cz * 0.97).userData.p = "corps";
  // les plaques : une rangée au centre, quatre de chaque côté
  const plaque = (x, z, r) => { const t = 1 - (x / a) ** 2 - ((z + 0.05) / cz) ** 2; if (t < 0.12) return; const yy = y + b * Math.sqrt(t);
    const pl = tache(g, r, o.cPlaques ?? c2, x, yy + 0.004, z, x / (a * a), (yy - y) / (b * b), (z + 0.05) / (cz * cz), 0.3, true); if (o.lueurPlaques && Math.abs(x) < 0.01) pl.material = matLueur(o.cPlaques ?? c2, 0.6); };
  for (let i = 0; i < 5; i++) plaque(0, (0.55 - i * 0.28) * K, 0.14 * K);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) plaque(s * 0.36 * K, (0.4 - i * 0.28) * K, 0.12 * K);
  // le bord de la carapace
  const nR = 20;
  for (let i = 0; i < nR; i++) { const an = i / nR * Math.PI * 2, x = Math.sin(an) * a * 0.98, z = -0.05 + Math.cos(an) * cz * 0.98 * (Math.cos(an) < 0 ? 0.9 : 1); boule(g, 0.06 * K, o.cBord ?? c2, x, y - 0.02 * K, z, 1, 0.55, 1).userData.p = "corps"; }
  if (o.crete) for (let i = 0; i < 5; i++) pointe(g, 0.05 * K, 0.17 * K, o.crete, 0, y + b * (0.96 - Math.abs(i - 2) * 0.08), (0.45 - i * 0.28) * K, -0.2, 0, 0, 4).userData.p = "corps";
  if (o.algues) for (let i = 0; i < 7; i++) { const an = i * 2.3; boule(g, 0.045 * K, o.algues, Math.sin(an) * a * 0.55, y + b * 0.8, -0.1 + Math.cos(an) * cz * 0.5, 1.3, 0.5, 1.3).userData.p = "corps"; }
  // la tête
  const zh = cz + 0.05 * K, yh = y + 0.1 * K, hk = bb ? 1.3 : 1;
  if (bb) for (const s of [-1, 1]) tache(g, 0.06 * K, 0xf6a4b8, s * 0.22 * K, yh - 0.04 * K, zh + 0.24 * K, s, 0, 0.5, 0.3).userData.p = "tete";
  boule(g, 0.27 * K * hk, cp, 0, yh, zh + 0.1 * K, 1, 0.95, 1.1).userData.p = "tete";
  boule(g, 0.17 * K * hk, cp, 0, yh - 0.05 * K, zh + 0.3 * K, 1.1, 0.8, 1.0).userData.p = "tete";
  pointe(g, 0.07 * K, 0.16 * K, o.cBec ?? 0xd9b46a, 0, yh - 0.07 * K, zh + 0.43 * K, Math.PI / 2, 0, 0, 6).userData.p = "tete";
  for (const s of [-1, 1]) {
    const e = [boule(g, 0.075 * K * hk * 1.35, 0xffffff, s * 0.19 * K, yh + 0.07 * K, zh + 0.22 * K), boule(g, 0.075 * K * hk, 0x14161c, s * 0.215 * K, yh + 0.07 * K, zh + 0.26 * K, 1, 1, 1, true), boule(g, 0.026 * K, 0xffffff, s * 0.23 * K, yh + 0.1 * K, zh + 0.32 * K)];
    for (const m of e) m.userData.p = "tete";
  }
  tg(tube(g, 0.12 * K, 0.2 * K, 0.2 * K, cp, 0, yh - 0.02 * K, zh - 0.08 * K, 1.2), "tete");
  // les nageoires : grandes devant (comme des ailes), petites derrière
  const pAv = [], pAr = [];
  for (const s of [-1, 1]) {
    const nom = s > 0 ? "G" : "D", ln = (bb ? 0.46 : 0.55) * K;
    const m = boule(g, ln, cp, s * (a * 0.8 + ln * 0.8), y - 0.1 * K, zh - 0.62 * K, 1, 0.14, 0.42); m.rotation.set(0, s * 0.5, -s * 0.3); m.userData.p = "patteAv" + nom;
    if (o.cBoutNag) boule(g, 0.1 * K, o.cBoutNag, s * (a * 0.8 + ln * 1.6), y - 0.14 * K, zh - 0.95 * K, 1, 0.3, 1.3).userData.p = "patteAv" + nom;
    const n2 = boule(g, 0.24 * K, cp, s * (a * 0.55 + 0.2 * K), y - 0.12 * K, -cz - 0.1 * K, 0.9, 0.1, 0.5); n2.rotation.set(0, -s * 0.5, -s * 0.2); n2.userData.p = "patteAr" + nom;
  }
  tg(boule(g, 0.1 * K, cp, 0, y - 0.05 * K, -cz - 0.18 * K, 0.7, 0.5, 1.7), "corps");
  g.userData.piv = { tete: [0, yh, zh - 0.1 * K], patteAvG: [a * 0.75, y - 0.08 * K, zh - 0.5 * K], patteAvD: [-a * 0.75, y - 0.08 * K, zh - 0.5 * K], patteArG: [a * 0.5, y - 0.1 * K, -cz], patteArD: [-a * 0.5, y - 0.1 * K, -cz] };
  marquerTete(g, yh, zh + 0.1 * K, 0.27 * K, yh - 0.1, zh - 0.1, -0.4);
  return g;
}
FORMES.tortueMer = tortueMer;
ANIM.tortueMer = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- 109 : le saumon (4 stades) : alevin au ventre rond, tacon rayé, saumoneau argenté, grand saumon tacheté qui saute ----------
function salmonide(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, cn = o.cNag ?? c, y = 0.9, R = o.R ?? 0.3, Lh = o.Lh ?? 1.1, bb = !!o.bebe, arc = o.arc ?? 0.15;
  const prof = t => { const a = 0.5 + 0.5 * Math.sin(Math.min(1, t / 0.2) * Math.PI / 2); const b = t < 0.45 ? 1 : 0.16 + 0.84 * Math.pow(1 - (t - 0.45) / 0.55, 0.8); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 20, wx: 0.66, hy: 1.0, dy: t => arc * Math.sin(t * Math.PI) * 1.2 - arc * 0.6 * t, tq: 0.78, bas: 0.36, br: o.brillant });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  // la tête : museau pointu, bouche, crochet de la mâchoire des grands
  boule(g, R * 0.52, c, 0, p0.y - 0.02, p0.z + 0.02, 0.8, 0.85, 1.3, o.brillant);
  { const l = [[0, p0.y - 0.1, p0.z + 0.2], [0.05, p0.y - 0.1, p0.z + 0.0], [0.15, p0.y - 0.05, p0.z - 0.14]]; cb(g, l, 0.012, 0.012, 0x2a3350, null, 4); cb(g, l.map(q => [-q[0], q[1], q[2]]), 0.012, 0.012, 0x2a3350, null, 4); }
  if (o.crochet) pointe(g, 0.035, 0.12, c2, 0, p0.y - 0.13, p0.z + 0.16, Math.PI / 2 + 0.7, 0, 0, 5);
  { const p = sectionA(pts, 0.12), er = bb ? 0.092 : 0.058; for (const s of [-1, 1]) oeil(g, s, p.r * p.wx * 0.9, p.y + 0.03, p.z + 0.02, er); }
  if (bb) boule(g, 0.24, o.cSac ?? 0xf2b27a, 0, y - R * 0.95, Lh * 0.25, 0.85, 0.95, 1.1);                // le sac au ventre rond de l'alevin
  // les barres du tacon
  if (o.barres) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const p = sectionA(pts, 0.22 + i * 0.09), q = peauS(p, 0.12, s, 1.0); tache(g, 0.05, o.barres, q[0], q[1], q[2], s, 0.05, 0, 0.3).scale.set(0.6, 3.2 + (i % 2) * 0.5, 0.3); }
  // les points noirs du dos
  if (o.points) for (let i = 0; i < (o.nPoints ?? 18); i++) { const p = sectionA(pts, 0.2 + ((i * 0.381966) % 1) * 0.6), ph = 0.25 + ((i * 0.618034) % 1) * 1.0, s = i % 2 ? 1 : -1, q = peauS(p, ph, s, 1.0);
    tache(g, 0.026 + (i % 3) * 0.008, o.points, q[0], q[1], q[2], q[0] / (p.r * p.wx), (q[1] - p.y) / (p.r * p.hy), 0, 0.3); }
  if (o.ligne) for (const s of [-1, 1]) { const l = []; for (let i = 0; i <= 8; i++) { const p = sectionA(pts, 0.14 + i * 0.08); l.push(peauS(p, 0.02, s, 1.0)); } cb(g, l, 0.016, 0.008, o.ligne, null, 4); }
  // les nageoires : dorsale, petite adipeuse, anale, ventrales, pectorales
  { const p = sectionA(pts, 0.42), m = pointe(g, 0.16, 0.34, cn, 0, p.y + p.r * 1.02 + 0.1, p.z - 0.04, -0.45, 0, 0, 4); m.scale.x = 0.16; m.userData.p = "nageoires";
    const p2 = sectionA(pts, 0.74), m2 = pointe(g, 0.05, 0.13, o.cAdip ?? cn, 0, p2.y + p2.r + 0.02, p2.z, -0.4, 0, 0, 4); m2.scale.x = 0.2; m2.userData.p = "queue";
    const p3 = sectionA(pts, 0.64), m3 = pointe(g, 0.09, 0.2, cn, 0, p3.y - p3.r * 1.0 - 0.06, p3.z, Math.PI + 0.45, 0, 0, 4); m3.scale.x = 0.16; m3.userData.p = "queue";
    g.userData.pivD = [0, p.y + p.r, p.z]; }
  { const p = sectionA(pts, 0.28);
    for (const s of [-1, 1]) { const m = boule(g, 0.17, cn, s * (p.r * p.wx + 0.1), p.y - p.r * 0.55, p.z - 0.04, 0.9, 0.09, 0.5); m.rotation.set(0, s * 0.5, -s * 0.7); m.userData.p = s > 0 ? "nageoireG" : "nageoireD";
      pointe(g, 0.05, 0.14, cn, s * 0.07, p.y - p.r * 0.95, p.z - 0.25, -2.0, 0, 0, 4).scale.x = 0.3; }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoires: g.userData.pivD, nageoireG: [p.r * p.wx * 0.9, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * p.wx * 0.9, p.y - p.r * 0.5, p.z] }; }
  // la queue : en éventail légèrement échancré
  { const lq = bb ? 0.24 : 0.34, nq = 7;
    for (let i = 0; i < nq; i++) { const u = (i / (nq - 1)) * 2 - 1, L = lq * (0.5 + 0.55 * Math.pow(Math.abs(u), 1.3)), m = boule(g, 1, i % 2 && o.cBoutQ ? o.cBoutQ : cn, 0, yQ + u * lq * 0.62, zQ - L * 0.5 - 0.02, 0.05, lq * 0.3, L * 0.5, o.brillant); m.rotation.x = -u * 0.36; m.userData.p = "queue"; } }
  if (o.lueurs) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = sectionA(pts, 0.3 + i * 0.12), q = peauS(p, -0.25, s, 1.0); lueur(g, 0.026, o.lueurs, q[0], q[1], q[2], 1, 1, 0.6, 0.6); }
  g.userData.vertical = true;
  marquerTete(g, y + 0.1, Lh * 0.85, R * 0.7, y, Lh * 0.5, -0.3);
  return g;
}
FORMES.salmonide = salmonide;
ANIM.salmonide = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 105 : le poisson de récif (2 stades) : corps en disque, rayures verticales ; le grand est un poisson-ange à longues nageoires en voile ----------
// Codeur 271 : nageoires PLEINES (tranches fines, bord de couleur) au lieu de rubans creux ; le petit est tout rond avec de gros yeux, le grand a
// une dorsale et une anale en grandes voiles, deux fils aux ventrales, une queue en éventail, un anneau lumineux autour de l'œil.
function poissonRecif(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.jaune, y = 0.85, H = o.H ?? 0.55, Z = o.Z ?? 0.62, W = o.W ?? 0.42, ang = !!o.ange, cn = o.cNag ?? c2;
  boule(g, H, c, 0, y, 0, W, 1, Z / H, true);
  // les rayures verticales (des deux côtés : elles entourent le disque)
  const nS = o.nRayures ?? 3;
  for (let i = 0; i < nS; i++) {
    const z = Z * (0.5 - i * (ang ? 0.34 : 0.45)) - (ang ? 0.02 : 0), t = Math.sqrt(Math.max(0.05, 1 - (z / Z) ** 2)), rr = H * t * 1.03;
    boule(g, rr, o.cRayures ?? C.bleuFonce, 0, y, z, W * 1.04, 1, 0.13, true);
    if (o.cBordRayures) boule(g, rr * 1.01, o.cBordRayures, 0, y, z + 0.07, W * 1.02, 1, 0.05, true);
  }
  // le museau, la bouche (petites lèvres rondes) et les joues
  boule(g, 0.17, c, 0, y - 0.04, Z * 0.9, 0.75, 0.9, 1.0, true);
  boule(g, 0.05, o.cLevres ?? c2, 0, y - 0.1, Z * 0.9 + 0.13, 1.2, 0.7, 0.9);
  boule(g, 0.026, 0x23283a, 0, y - 0.1, Z * 0.9 + 0.185);
  { const z = Z * 0.62; for (const s of [-1, 1]) { oeil(g, s, W * H * 0.97, y + H * 0.22, z, ang ? 0.066 : 0.09);
      if (!ang) tache(g, 0.07, 0xf6a4b8, s * W * H * 0.99, y - H * 0.14, Z * 0.52, s, 0, 0.4, 0.3); } }
  if (ang) for (const s of [-1, 1]) { const m = tube(g, 0.105, 0.105, 0.03, o.cHalo ?? C.jaune, s * (W * H * 0.98 + 0.025), y + H * 0.22, Z * 0.62, 0, Math.PI / 2); m.material = matLueur(o.cHalo ?? C.jaune, 0.5); }
  if (o.cBord) boule(g, H * 1.02, o.cBord, 0, y, -0.01, W * 0.6, 1.0, Z / H, true);                   // le disque est cerclé de couleur
  // les nageoires du dos et du ventre : petites voiles triangulaires chez le petit, grandes voiles qui filent vers l'arrière chez le grand
  const ye = z => y + H * Math.sqrt(Math.max(0.05, 1 - (z / Z) ** 2)) * 0.97, yb = z => 2 * y - ye(z);
  const dor = ang ? [[0.35, 0.06, 0.02], [0.1, 0.85, 0.5], [-0.3, 1.15, 0.9], [-0.72, 0.6, 0.75], [-0.93, 0.12, 0.2]] : [[0.3, 0.05, 0.0], [0.05, 0.42, 0.12], [-0.4, 0.34, 0.3], [-0.8, 0.05, 0.05]];
  const ven = ang ? [[0.3, 0.06, 0.02], [0.0, 0.75, 0.5], [-0.4, 1.05, 0.9], [-0.78, 0.55, 0.7], [-0.93, 0.1, 0.2]] : [[0.25, 0.05, 0.0], [-0.1, 0.34, 0.1], [-0.5, 0.26, 0.25], [-0.8, 0.04, 0.05]];
  const cv = (L, dir) => L.map(([zz, hh, rr]) => [Z * zz, (dir > 0 ? ye : yb)(Z * zz) - dir * 0.02, H * hh, Z * rr * (ang ? 1 : 0.9)]);
  aileron(g, cn, cv(dor, 1), 1, "nageoires", { n: ang ? 22 : 12, ep: 0.06, c2: o.cNag2, bord: o.cBordNag, br: true });
  aileron(g, cn, cv(ven, -1), -1, "nageoires", { n: ang ? 20 : 11, ep: 0.06, c2: o.cNag2, bord: o.cBordNag, br: true });
  // pectorales : deux petites pagaies rondes
  for (const s of [-1, 1]) { const m = boule(g, ang ? 0.22 : 0.2, cn, s * (W * H * 0.9 + 0.08), y - H * 0.18, Z * 0.18, 0.9, 0.09, 0.7, true); m.rotation.set(0, s * 0.45, -s * 0.5); m.userData.p = s > 0 ? "nageoireG" : "nageoireD"; }
  // les deux longs fils des ventrales (grand seulement)
  if (ang) for (const s of [-1, 1]) cb(g, [[s * 0.08, y - H * 0.92, Z * 0.35], [s * 0.1, y - H * 1.35, Z * 0.1], [s * 0.1, y - H * 1.85, -Z * 0.15]], 0.026, 0.008, cn, "nageoires", 5);
  // la queue : un éventail de tranches (petit : court et rond ; grand : large et qui flotte)
  { const nq = ang ? 9 : 7, lq = ang ? 0.55 : 0.34;
    for (let i = 0; i < nq; i++) { const u = (i / (nq - 1)) * 2 - 1, L = lq * (0.62 + 0.38 * Math.cos(u * 1.4)) * (ang ? 1 : 0.95), hq = (ang ? 0.3 : 0.2) * (1 - 0.1 * Math.abs(u));
      const m = boule(g, 1, i % 2 && o.cNag2 ? o.cNag2 : (o.cQueue ?? cn), 0, y + u * (ang ? 0.34 : 0.22), -Z - L * 0.5 + 0.06, 0.05, hq, L * 0.5, true); m.rotation.x = -u * (ang ? 0.4 : 0.3); m.userData.p = "queue"; }
    boule(g, 0.1, c, 0, y, -Z * 0.9, 0.6, 1.0, 1.4, true).userData.p = "queue"; }
  g.userData.piv = { queue: [0, y, -Z * 0.95], nageoires: [0, y, -Z * 0.1], nageoireG: [W * H * 0.9, y - H * 0.18, Z * 0.18], nageoireD: [-W * H * 0.9, y - H * 0.18, Z * 0.18] };
  marquerTete(g, y + 0.1, Z * 0.8, 0.3, y, Z * 0.4, -0.3);
  return g;
}
FORMES.poissonRecif = poissonRecif;
ANIM.poissonRecif = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 110 : l'écrevisse (2 stades) : carapace allongée, abdomen en anneaux, grosses pinces, longues antennes ----------
function ecrevisse(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.bleuClair, K = o.K ?? 1, cp = o.cPinces ?? c;
  // la carapace (tête + thorax)
  boule(g, 0.4 * K, c, 0, 0.5 * K, 0.35 * K, 0.82, 0.78, 1.55);
  boule(g, 0.3 * K, c2, 0, 0.36 * K, 0.35 * K, 0.78, 0.5, 1.5);
  boule(g, 0.22 * K, c, 0, 0.56 * K, 0.88 * K, 0.85, 0.85, 1.0);
  pointe(g, 0.07 * K, 0.4 * K, c, 0, 0.58 * K, 1.2 * K, Math.PI / 2, 0, 0, 5).scale.x = 0.7;                // le rostre
  { const l = []; for (let i = 0; i < 5; i++) l.push([0, (0.74 + 0.03 * i) * K, (0.2 - i * 0.14) * K]); }
  boule(g, 0.07 * K, c2, 0, 0.82 * K, 0.35 * K, 0.7, 0.5, 3.6);                                                // la crête du dos
  // les yeux sur des tiges, bien visibles
  for (const s of [-1, 1]) { lien(g, [s * 0.1 * K, 0.6 * K, 0.95 * K], [s * 0.2 * K, 0.78 * K, 1.03 * K], 0.035 * K, 0.03 * K, c); oeil(g, s, 0.22 * K, 0.8 * K, 1.07 * K, 0.09 * K); }
  // les antennes
  for (const s of [-1, 1]) cb(g, [[s * 0.1 * K, 0.55 * K, 1.1 * K], [s * 0.35 * K, 0.7 * K, 1.5 * K], [s * 0.7 * K, 0.6 * K, 1.9 * K], [s * 1.0 * K, 0.45 * K, 2.15 * K]], 0.018 * K, 0.006 * K, o.cAntennes ?? c2, null, 4);
  // l'abdomen : six anneaux qui se resserrent, un peu relevé au bout
  const ab = [];
  for (let i = 0; i < 6; i++) { const z = (-0.35 - i * 0.24) * K, r = (0.3 - i * 0.022) * K, y = (0.42 + 0.025 * i) * K;
    boule(g, r, i % 2 ? (o.cAnneau ?? c2) : c, 0, y, z, 1.0, 0.68, 0.65).userData.p = "queue"; ab.push([y, z]); }
  // l'éventail de la queue
  { const yb = ab[5][0] - 0.02, zb = ab[5][1] - 0.2 * K;
    for (let i = -2; i <= 2; i++) { const m = boule(g, 0.2 * K, i % 2 ? c2 : c, i * 0.17 * K, yb, zb - 0.1 * K - Math.abs(i) * 0.02, 0.75, 0.12, 1.15); m.rotation.y = i * 0.25; m.userData.p = "queue"; } }
  // les pinces : un bras, une grosse main, deux doigts
  for (const s of [-1, 1]) {
    const nm = s > 0 ? "G" : "D", k = (o.pincesK ?? 1);
    const A = [s * 0.4 * K, 0.4 * K, 0.7 * K], B = [s * 0.68 * K, 0.5 * K, 1.05 * K], Cc = [s * 0.65 * K, 0.52 * K, 1.35 * K];
    lien(g, A, B, 0.09 * K, 0.07 * K, c, 6).userData.p = "pince" + nm; lien(g, B, Cc, 0.07 * K, 0.07 * K, c, 6).userData.p = "pince" + nm;
    boule(g, 0.19 * K * k, cp, s * 0.65 * K, 0.52 * K, 1.5 * K, 0.8, 0.5, 1.35).userData.p = "pince" + nm;
    pointe(g, 0.07 * K * k, 0.36 * K * k, o.cDoigts ?? cp, s * 0.62 * K, 0.6 * K, 1.86 * K, Math.PI / 2 - 0.12 * s, 0, 0, 5).userData.p = "pince" + nm;
    pointe(g, 0.06 * K * k, 0.32 * K * k, o.cDoigts ?? cp, s * 0.7 * K, 0.44 * K, 1.84 * K, Math.PI / 2 + 0.2 * s, 0, 0, 5).userData.p = "pince" + nm;
    if (o.cJoint) lueur(g, 0.07 * K, o.cJoint, s * 0.67 * K, 0.5 * K, 1.07 * K, 1, 1, 1, 0.55).userData.p = "pince" + nm;
    // les huit pattes : quatre de chaque côté
    for (let k2 = 0; k2 < 3; k2++) { const z = (0.55 - k2 * 0.3) * K, nom = "patte" + ["Av", "Mi", "Ar"][k2] + nm;
      lien(g, [s * 0.3 * K, 0.4 * K, z], [s * 0.7 * K, 0.5 * K, z + 0.05 * K], 0.04 * K, 0.03 * K, c2, 5).userData.p = nom; lien(g, [s * 0.7 * K, 0.5 * K, z + 0.05 * K], [s * 0.85 * K, 0.04 * K, z + 0.18 * K], 0.03 * K, 0.02 * K, c2, 5).userData.p = nom; }
  }
  if (o.taches) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = (0.7 - i * 0.22) * K, f = Math.sqrt(Math.max(0.2, 1 - ((z - 0.35 * K) / (0.6 * K)) ** 2)); tache(g, 0.055 * K, o.taches, s * 0.3 * K * f, 0.6 * K, z, s, 0.25, 0, 0.3, true); }
  if (o.epines) for (let i = 0; i < 6; i++) pointe(g, 0.035 * K, 0.14 * K, o.epines, (i % 2 ? 1 : -1) * 0.18 * K, 0.78 * K, (0.7 - i * 0.18) * K, -0.2, 0, 0, 4);
  const pv = {}; for (const s of [-1, 1]) { const nm = s > 0 ? "G" : "D"; pv["pince" + nm] = [s * 0.4 * K, 0.4 * K, 0.7 * K]; pv["patteAv" + nm] = [s * 0.3 * K, 0.4 * K, 0.55 * K]; pv["patteMi" + nm] = [s * 0.3 * K, 0.4 * K, 0.25 * K]; pv["patteAr" + nm] = [s * 0.3 * K, 0.4 * K, -0.05 * K]; }
  pv.queue = [0, 0.45 * K, -0.4 * K]; g.userData.piv = pv;
  marquerTete(g, 0.6 * K, 0.9 * K, 0.25 * K, 0.5 * K, 0.6 * K, -0.4);
  return g;
}
FORMES.ecrevisse = ecrevisse;
ANIM.ecrevisse = (o, grand, g) => ({ mode: "crabe", p: g.userData.piv, c: () => null });

// ---------- 111 : l'étoile de mer (2 stades) : cinq bras en rang de bosses, petit visage au centre ----------
function etoileMer(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.bleuClair, K = o.K ?? 1, nB = 5, y0 = 0.3 * K;
  boule(g, 0.4 * K, c, 0, y0 + 0.05 * K, 0, 1, 0.55, 1).userData.p = "corps";
  for (let i = 0; i < nB; i++) {
    const a = i / nB * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a), nS = 8, L = (o.L ?? 1) * 1.25 * K;
    for (let k = 0; k < nS; k++) {
      const t = k / (nS - 1), r = (0.3 + t * L), rad = (0.3 - 0.21 * t) * K, y = y0 + 0.02 * K + 0.12 * K * t * t;
      boule(g, rad, c, dx * r, y, dz * r, 1, 0.7, 1).userData.p = "tentacules";
      if (k > 0 && k < nS) boule(g, 0.05 * K * (1 - t * 0.5), c2, dx * r, y + rad * 0.5 * 0.9, dz * r, 1, 0.8, 1, true).userData.p = "tentacules";
    }
    boule(g, 0.07 * K, o.cBout ?? c2, dx * (0.3 + L), y0 + 0.14 * K, dz * (0.3 + L), 1, 0.7, 1, true).userData.p = "tentacules";
    // les piquants du bras (chez le grand)
    if (o.piquants) for (let k = 1; k < 5; k++) { const r = 0.3 + k / 5 * L; pointe(g, 0.025 * K, 0.1 * K, o.piquants, dx * r + dz * 0.08 * K, y0 + (0.1 + 0.02 * k) * K, dz * r - dx * 0.08 * K, 0, 0, 0, 4).userData.p = "tentacules"; }
  }
  // le centre : un anneau clair, deux yeux et un sourire
  { const ce = boule(g, 0.17 * K, o.cCentre ?? c2, 0, y0 + 0.17 * K, 0, 1, 0.4, 1, true); ce.userData.p = "corps"; if (o.lueurCentre) ce.material = matLueur(o.cCentre ?? c2, 0.55); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; boule(g, 0.03 * K, o.cCentre ?? c2, Math.sin(a) * 0.3 * K, y0 + 0.14 * K, Math.cos(a) * 0.3 * K, 1, 0.8, 1, true).userData.p = "corps"; }
  for (const s of [-1, 1]) { const e = boule(g, 0.07 * K, 0xffffff, s * 0.11 * K, y0 + 0.25 * K, 0.18 * K, 1, 1.1, 0.8); e.userData.p = "corps";
    boule(g, 0.05 * K, 0x14161c, s * 0.115 * K, y0 + 0.255 * K, 0.23 * K, 1, 1.1, 0.8, true).userData.p = "corps";
    boule(g, 0.018 * K, 0xffffff, s * 0.13 * K, y0 + 0.285 * K, 0.27 * K).userData.p = "corps"; }
  cb(g, [[-0.07 * K, y0 + 0.19 * K, 0.27 * K], [0, y0 + 0.17 * K, 0.3 * K], [0.07 * K, y0 + 0.19 * K, 0.27 * K]], 0.012 * K, 0.012 * K, 0x23283a, "corps", 4);
  g.userData.piv = { tentacules: [0, y0 + 0.1 * K, 0] };
  marquerTete(g, y0 + 0.25 * K, 0.1, 0.35 * K, y0, 0, -1.4);
  return g;
}
FORMES.etoileMer = etoileMer;
ANIM.etoileMer = (o, grand, g) => ({ mode: "nautile", p: g.userData.piv, c: () => null });

// ---------- 112 : le lamantin (2 stades) : gros corps rond gris-bleu, museau carré à moustaches, queue en pagaie ----------
function lamantin(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.grisClair, y = 0.85, R = o.R ?? 0.55, Lh = o.Lh ?? 1.05, bb = !!o.bebe;
  const prof = t => { const a = 0.62 + 0.38 * Math.sin(Math.min(1, t / 0.28) * Math.PI / 2); const b = t < 0.45 ? 1 : 0.3 + 0.7 * Math.pow(1 - (t - 0.45) / 0.55, 0.7); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 24, hy: 0.92, wx: 1.0, dy: t => -0.04 * t, tq: 0.82, bas: 0.3 });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  // le museau : gros et carré, lèvres bombées, moustaches
  boule(g, R * 0.55, o.cMuseau ?? c2, 0, p0.y - R * 0.12, p0.z + 0.1, 1.1, 0.85, 0.85);
  for (const s of [-1, 1]) { boule(g, R * 0.24, o.cMuseau ?? c2, s * R * 0.24, p0.y - R * 0.22, p0.z + R * 0.38, 1, 0.9, 1);
    boule(g, 0.03, 0x2a2a30, s * R * 0.12, p0.y + R * 0.03, p0.z + R * 0.5, 1, 0.7, 0.8);
    for (let k = 0; k < 3; k++) lien(g, [s * R * 0.22, p0.y - R * 0.2 - k * 0.018, p0.z + R * 0.6], [s * R * 0.42, p0.y - R * 0.3 - k * 0.04, p0.z + R * 0.72], 0.007, 0.004, C.blanc, 4); }
  { const p = sectionA(pts, 0.08); for (const s of [-1, 1]) oeil(g, s, p.r * 0.88, p.y + R * 0.2, p.z + 0.12, bb ? 0.06 : 0.045); }
  // les plis du cou et les cicatrices claires
  for (let i = 0; i < 3; i++) { const p = sectionA(pts, 0.16 + i * 0.04); boule(g, p.r * 0.99, c, 0, p.y, p.z, 1.01, 0.97, 0.05); }
  if (o.cicatrices) for (let i = 0; i < 9; i++) { const p = sectionA(pts, 0.25 + ((i * 0.381966) % 1) * 0.5), s = i % 2 ? 1 : -1, q = peauS(p, 0.2 + ((i * 0.618034) % 1) * 1.0, s, 1.0);
    tache(g, 0.04 + (i % 3) * 0.015, o.cicatrices, q[0], q[1], q[2], q[0] / (p.r * p.wx), (q[1] - p.y) / (p.r * p.hy), 0, 0.3); }
  // les nageoires : deux grandes pagaies avec trois petits ongles
  { const p = sectionA(pts, 0.26);
    for (const s of [-1, 1]) { const m = boule(g, 0.3, c, s * (p.r * 0.95 + 0.17), p.y - p.r * 0.5, p.z, 0.9, 0.16, 0.5); m.rotation.set(0, s * 0.4, -s * 0.55); m.userData.p = s > 0 ? "nageoireG" : "nageoireD";
      for (const k of [-1, 0, 1]) boule(g, 0.03, C.creme, s * (p.r * 0.95 + 0.4 + 0.0 * k), p.y - p.r * 0.5 - 0.14, p.z + 0.1 + k * 0.07 - 0.1, 1, 0.5, 1.2).userData.p = s > 0 ? "nageoireG" : "nageoireD"; }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoireG: [p.r * 0.9, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * 0.9, p.y - p.r * 0.5, p.z] }; }
  g.userData.vertical = true;                                                                              // la pagaie de la queue bat de haut en bas
  // la queue : une grande pagaie ronde
  { const m = boule(g, 0.5, c, 0, yQ, zQ - 0.34, 1.05, 0.14, 0.9); m.userData.p = "queue"; boule(g, 0.1, c, 0, yQ, zQ - 0.05, 1, 0.7, 1.2).userData.p = "queue";
    if (o.cBordQueue) boule(g, 0.52, o.cBordQueue, 0, yQ - 0.015, zQ - 0.36, 1.07, 0.1, 0.95).userData.p = "queue"; }
  // sur le dos du grand : un nénuphar en fleur et des algues
  if (o.nenuphar) { const p = sectionA(pts, 0.42); boule(g, 0.3, 0x3f9a58, 0.04, p.y + p.r * 0.93, p.z, 1, 0.08, 1);
    for (let i = 0; i < 6; i++) boule(g, 0.07, C.rose, Math.sin(i * 1.05) * 0.09 + 0.04, p.y + p.r * 0.93 + 0.08, p.z + Math.cos(i * 1.05) * 0.09, 0.8, 1.3, 0.8);
    boule(g, 0.04, C.jaune, 0.04, p.y + p.r * 0.93 + 0.1, p.z, 1, 1, 1, true); }
  marquerTete(g, y + 0.2, Lh * 0.85, R * 0.7, y, Lh * 0.5, -0.4);
  return g;
}
FORMES.lamantin = lamantin;
ANIM.lamantin = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 113 : le cygne (3 stades) : cou en S, bec à bosse, ailes ; le grand lève ses ailes en voiles ----------
function cygne(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = o.K ?? 1, y = 0.55 * K, bb = !!o.bebe, cBec = o.cBec ?? C.orange;
  // le corps en barque, la queue relevée
  boule(g, 0.5 * K, c, 0, y, -0.05 * K, 0.85, 0.7, 1.3).userData.p = "corps";
  boule(g, 0.4 * K, c2, 0, y - 0.05 * K, 0.1 * K, 0.8, 0.55, 1.1).userData.p = "corps";
  boule(g, 0.3 * K, c, 0, y + 0.12 * K, -0.62 * K, 0.7, 0.55, 1.3).userData.p = "queue";
  boule(g, 0.17 * K, c, 0, y + 0.2 * K, -0.92 * K, 0.5, 0.45, 1.3).userData.p = "queue";
  // les ailes : repliées sur le dos, ou levées en voiles
  const voile = !!o.voiles;
  for (const s of [-1, 1]) {
    const nom = s > 0 ? "aileG" : "aileD";
    if (!voile) { const m = boule(g, 0.4 * K, o.cAiles ?? c, s * 0.44 * K, y + 0.12 * K, -0.1 * K, 0.35, 0.8, 1.35); m.rotation.z = -s * 0.15; m.userData.p = nom;
      for (let i = 0; i < 3; i++) boule(g, 0.16 * K, o.cPlumes ?? c, s * 0.5 * K, y + 0.15 * K - i * 0.07 * K, -0.45 * K - i * 0.12 * K, 0.3, 0.4, 1.6).userData.p = nom; }
    else {
      const m0 = boule(g, 0.5 * K, o.cAiles ?? c, s * 0.62 * K, y + 0.95 * K, -0.22 * K, 0.1, 1.05, 1.15); m0.rotation.z = -s * 0.32; m0.userData.p = nom;
      boule(g, 0.36 * K, o.cAiles ?? c, s * 0.5 * K, y + 0.42 * K, -0.12 * K, 0.12, 1.0, 1.2).userData.p = nom;
      for (let i = 0; i < 6; i++) { const t = i / 5; const m = boule(g, 0.3 * K, o.cPlumes ?? c2, s * (0.78 + 0.1 * t) * K, y + (1.55 - 0.45 * t) * K, (-0.05 - 0.2 * t) * K - 0.1 * K, 0.1, 1.5, 0.6); m.rotation.z = -s * (0.35 + 0.2 * t); m.rotation.x = 0.15 * t; m.userData.p = nom; }
    }
  }
  // le cou en S
  const yb = y + 0.2 * K, zb = 0.45 * K, neck = [], nN = 10, hn = (o.cou ?? 1);
  for (let i = 0; i <= nN; i++) { const u = i / nN; neck.push([0, yb + (0.18 + 0.92 * hn) * K * u * (1 - 0.18 * Math.sin(u * 3)), zb + 0.22 * K * Math.sin(u * Math.PI * 1.7) * hn - 0.05 * K * u]); }
  cb(g, neck, 0.15 * K, 0.075 * K, c, "corps", 8);
  neck.forEach((p, i) => { if (i < nN) boule(g, (0.15 - 0.075 * i / nN) * K * 0.95, c, p[0], p[1], p[2]).userData.p = "corps"; });
  const th = neck[nN], hk = bb ? 1.2 : 1;
  boule(g, 0.17 * K * hk, o.cTete ?? c, th[0], th[1] + 0.02 * K, th[2] + 0.07 * K).userData.p = "tete";
  boule(g, 0.09 * K * hk, o.cTete ?? c, th[0], th[1] - 0.02 * K, th[2] + 0.2 * K, 0.9, 0.8, 1.5).userData.p = "tete";
  boule(g, 0.08 * K * hk, cBec, th[0], th[1] - 0.02 * K, th[2] + 0.3 * K, 0.85, 0.65, 1.7).userData.p = "tete";
  boule(g, 0.055 * K * hk, o.cBosse ?? C.noir, th[0], th[1] + 0.07 * K, th[2] + 0.2 * K, 0.9, 0.9, 1.2).userData.p = "tete";
  boule(g, 0.04 * K, o.cBout ?? C.noir, th[0], th[1] - 0.03 * K, th[2] + 0.44 * K, 0.8, 0.5, 1).userData.p = "tete";
  for (const s of [-1, 1]) { const e = [boule(g, 0.05 * K * hk * 1.3, 0xffffff, s * 0.1 * K, th[1] + 0.05 * K, th[2] + 0.13 * K), boule(g, 0.05 * K * hk, 0x14161c, s * 0.115 * K, th[1] + 0.05 * K, th[2] + 0.16 * K, 1, 1, 1, true), boule(g, 0.018 * K, 0xffffff, s * 0.125 * K, th[1] + 0.075 * K, th[2] + 0.2 * K)]; for (const m of e) m.userData.p = "tete"; }
  if (o.couronne) for (let i = 0; i < 5; i++) { const m = pointe(g, 0.025 * K, 0.14 * K, o.couronne, (i - 2) * 0.05 * K, th[1] + (0.17 + (i === 2 ? 0.05 : 0)) * K, th[2] + 0.04 * K - Math.abs(i - 2) * 0.01, -0.2, 0, 0, 4); m.userData.p = "tete"; m.material = matLueur(o.couronne, 0.55); }
  if (o.collier) boule(g, 0.17 * K, o.collier, th[0], neck[4][1], neck[4][2], 1, 0.12, 1, true).userData.p = "corps";
  // les pattes palmées, cachées sous le corps
  for (const s of [-1, 1]) { const nom = s > 0 ? "patteG" : "patteD"; tube(g, 0.03 * K, 0.03 * K, 0.2 * K, cBec, s * 0.17 * K, 0.12 * K, 0.0).userData.p = nom; boule(g, 0.1 * K, cBec, s * 0.17 * K, 0.03 * K, 0.07 * K, 1, 0.2, 1.3).userData.p = nom; }
  if (bb) for (let i = 0; i < 12; i++) boule(g, 0.06 * K, c2, Math.sin(i * 2.1) * 0.3 * K, y + 0.2 * K + Math.cos(i * 1.3) * 0.15 * K, Math.cos(i * 2.1) * 0.5 * K, 1, 1, 1).userData.p = "corps";   // le duvet
  g.userData.piv = { tete: [th[0], th[1] - 0.05 * K, th[2] - 0.1 * K], queue: [0, y + 0.1 * K, -0.5 * K], aileG: [0.35 * K, y + 0.25 * K, -0.02 * K], aileD: [-0.35 * K, y + 0.25 * K, -0.02 * K], patteG: [0.17 * K, 0.2 * K, 0], patteD: [-0.17 * K, 0.2 * K, 0] };
  marquerTete(g, th[1], th[2] + 0.1 * K, 0.17 * K, th[1] - 0.2, th[2] - 0.1, -0.5);
  return g;
}
FORMES.cygne = cygne;
ANIM.cygne = (o, grand, g) => ({ mode: "oiseau", p: g.userData.piv, vol: { amp: 0.6, pend: false, vite: 9 }, c: () => null });

// ---------- 114 : le triton (3 stades) : tête large, pattes palmées, queue haute en rame, crête dorsale ----------
function triton(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.orange, cc = o.cCrete ?? c2, K = o.K ?? 1, larve = !!o.larve, y = 0.36 * K;
  // le corps : long et rond, ventre vif
  boule(g, 0.36 * K, c, 0, y, 0.0, 0.85, 0.7, 1.7);
  boule(g, 0.28 * K, c2, 0, y - 0.07 * K, 0.0, 0.8, 0.5, 1.6);
  // la tête large, museau rond, yeux sur le dessus
  boule(g, 0.3 * K, c, 0, y + 0.02 * K, 0.78 * K, 1.15, 0.8, 1.1).userData.p = "tete";
  boule(g, 0.17 * K, c, 0, y - 0.0, 1.04 * K, 1.1, 0.7, 0.9).userData.p = "tete";
  boule(g, 0.2 * K, c2, 0, y - 0.1 * K, 0.85 * K, 1.0, 0.4, 1.0).userData.p = "tete";
  for (const s of [-1, 1]) { const e = [boule(g, 0.085 * K * 1.3, 0xffffff, s * 0.2 * K, y + 0.18 * K, 0.88 * K, 1, 1, 0.8), boule(g, 0.085 * K, 0x14161c, s * 0.215 * K, y + 0.19 * K, 0.93 * K, 1, 1, 0.8, true), boule(g, 0.03 * K, 0xffffff, s * 0.23 * K, y + 0.23 * K, 0.98 * K)]; for (const m of e) m.userData.p = "tete"; }
  cb(g, [[-0.1 * K, y - 0.01 * K, 1.12 * K], [0, y - 0.04 * K, 1.16 * K], [0.1 * K, y - 0.01 * K, 1.12 * K]], 0.01 * K, 0.01 * K, 0x2a3350, "tete", 4);
  // les branchies en plumes de la larve
  if (larve) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) pic(g, 0.022 * K, 0.34 * K, o.cBranchies ?? C.rose, s * 0.26 * K, y + (0.04 + k * 0.07) * K, 0.6 * K, s * 1, 0.5 + k * 0.5, -0.3 - k * 0.1, 4).userData.p = "tete";
  // les quatre pattes : fines, avec doigts palmés
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D"), pk = pz > 0 ? 1 : 1.12;
    lien(g, [px * 0.28 * K, y - 0.02 * K, pz * 0.4 * K], [px * 0.46 * K, y - 0.14 * K, pz * 0.48 * K], 0.07 * K, 0.055 * K, c, 6).userData.p = nom;
    lien(g, [px * 0.46 * K, y - 0.14 * K, pz * 0.48 * K], [px * 0.5 * K, 0.03 * K, pz * 0.52 * K], 0.055 * K, 0.045 * K, c, 6).userData.p = nom;
    boule(g, 0.1 * K * pk, o.cPalme ?? c2, px * 0.52 * K, 0.03 * K, pz * 0.56 * K + 0.04 * K, 1.1, 0.25, 1.3).userData.p = nom;
  }
  // la queue : haute et plate comme une rame, bordée de couleur
  const nq = 8, hq = o.queueH ?? 1;
  for (let i = 0; i < nq; i++) { const t = i / (nq - 1), z = (-0.55 - i * 0.2) * K, r = (0.2 - 0.014 * i) * K, h = (1.0 + 1.1 * hq * Math.sin(Math.min(1, t * 1.3 + 0.1) * Math.PI * 0.75)) * 0.6;
    boule(g, r, c, Math.sin(i * 0.5) * 0.04, y - 0.02 * K, z, 0.55, h * 1.0, 1.4).userData.p = "queue";
    boule(g, r * 0.9, cc, Math.sin(i * 0.5) * 0.04, y + r * h * 0.82, z, 0.4, 0.18, 1.5).userData.p = "queue";
    if (o.cLigne) boule(g, r * 0.8, o.cLigne, Math.sin(i * 0.5) * 0.04 + 0.07 * K, y + r * 0.1, z, 0.12, 0.2, 1.5).userData.p = "queue"; }
  // la crête du dos
  const nC = larve ? 9 : 10;
  for (let i = 0; i < nC; i++) { const t = i / (nC - 1), z = (0.55 - t * 1.0) * K, h = (o.creteH ?? 0.15) * K * (0.6 + 0.4 * Math.sin(t * Math.PI));
    if (larve) boule(g, 0.1 * K, cc, 0, y + 0.22 * K, z, 0.3, 1.1, 1.2); else pointe(g, 0.07 * K, h * 1.6, cc, 0, y + 0.22 * K + h * 0.65, z, 0, 0, 0, 4).scale.x = 0.35; }
  // taches
  if (o.taches) for (let i = 0; i < (o.nTaches ?? 10); i++) { const z = (0.5 - i * 0.12) * K, x = (i % 2 ? 1 : -1) * (0.12 + (i % 3) * 0.05) * K; { const tm = boule(g, 0.04 * K, o.taches, x, y + 0.23 * K * Math.sqrt(Math.max(0.2, 1 - (x / (0.36 * K)) ** 2)) + 0.07 * K, z, 1, 0.35, 1, true); if (o.lueurTaches) tm.material = matLueur(o.taches, 0.6); } }
  const pv = _anPattesquad({ tete: [0, y, 0.7 * K], queue: [0, y, -0.5 * K] }, 0.28 * K, y - 0.02 * K, 0.4 * K, -0.4 * K);
  g.userData.piv = pv;
  marquerTete(g, y + 0.05 * K, 0.85 * K, 0.3 * K, y, 0.5 * K, -0.4);
  return g;
}
FORMES.triton = triton;
ANIM.triton = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- 115 : le capybara (2 stades) : tonneau sur pattes courtes, grosse tête carrée, narines et yeux sur le dessus ----------
function capybara(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.beige, K = o.K ?? 1, jb = 0.26 * K, y = jb + 0.4 * K, gr = !!o.grand;
  boule(g, 0.5 * K, c, 0, y, 0, 0.82, 0.82, 1.45);
  boule(g, 0.45 * K, c2, 0, y - 0.1 * K, 0.05 * K, 0.78, 0.6, 1.35);
  boule(g, 0.4 * K, c, 0, y + 0.02 * K, -0.45 * K, 0.85, 0.85, 1.0);
  // les pattes courtes, palmées
  const pv = {};
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D");
    tube(g, 0.11 * K, 0.095 * K, jb + 0.12 * K, o.cPattes ?? c, px * 0.27 * K, (jb + 0.12 * K) / 2, pz * 0.42 * K).userData.p = nom;
    boule(g, 0.1 * K, o.cPattes ?? c, px * 0.27 * K, 0.03 * K, pz * 0.42 * K + 0.05 * K, 1, 0.45, 1.4).userData.p = nom;
    for (const d of [-1, 0, 1]) boule(g, 0.035 * K, o.cOrteils ?? 0x4a3a38, px * 0.27 * K + d * 0.065 * K, 0.025 * K, pz * 0.42 * K + 0.17 * K, 1, 0.7, 1.1).userData.p = nom;
  }
  // la tête carrée : crâne, gros museau plat, narines en haut, petites oreilles rondes
  const zh = 0.86 * K, yh = y + 0.18 * K;
  boule(g, 0.3 * K, c, 0, yh, zh, 0.95, 0.9, 1.0).userData.p = "tete";
  boule(g, 0.26 * K, o.cMuseau ?? c2, 0, yh - 0.1 * K, zh + 0.26 * K, 1.0, 0.85, 1.05).userData.p = "tete";
  boule(g, 0.14 * K, o.cMuseau ?? c2, 0, yh - 0.02 * K, zh + 0.4 * K, 1.2, 0.9, 0.7).userData.p = "tete";
  for (const s of [-1, 1]) { boule(g, 0.035 * K, 0x2a2a30, s * 0.07 * K, yh + 0.03 * K, zh + 0.5 * K, 1, 0.8, 0.8).userData.p = "tete";
    boule(g, 0.075 * K, c, s * 0.22 * K, yh + 0.27 * K, zh - 0.12 * K, 1, 0.9, 0.5).userData.p = "tete";
    boule(g, 0.045 * K, o.cOreilles ?? c2, s * 0.22 * K, yh + 0.27 * K, zh - 0.08 * K, 1, 0.8, 0.4).userData.p = "tete";
    for (let k = 0; k < 3; k++) lien(g, [s * 0.14 * K, yh - 0.06 * K - k * 0.02 * K, zh + 0.45 * K], [s * 0.3 * K, yh - 0.1 * K - k * 0.04 * K, zh + 0.56 * K], 0.006, 0.003, o.cMoustache ?? C.grisClair, 4).userData.p = "tete";
    const e = [boule(g, 0.058 * K * 1.3, 0xffffff, s * 0.2 * K, yh + 0.13 * K, zh + 0.14 * K, 1, 1, 0.8), boule(g, 0.058 * K, 0x14161c, s * 0.215 * K, yh + 0.13 * K, zh + 0.18 * K, 1, 1, 0.8, true), boule(g, 0.02 * K, 0xffffff, s * 0.225 * K, yh + 0.155 * K, zh + 0.22 * K)]; for (const m of e) m.userData.p = "tete"; }
  if (o.glande) boule(g, 0.04 * K, 0x3a2a26, 0, yh + 0.3 * K, zh + 0.18 * K, 1, 0.5, 1.2).userData.p = "tete";
  // le chapeau de nénuphar du grand, et des gouttes sur le dos
  if (o.nenuphar) { boule(g, 0.3 * K, 0x3f9a58, 0, yh + 0.3 * K, zh - 0.02 * K, 1, 0.1, 1.0).userData.p = "tete";
    for (let i = 0; i < 6; i++) boule(g, 0.06 * K, C.rose, Math.sin(i * 1.05) * 0.08 * K, yh + 0.38 * K, zh - 0.02 * K + Math.cos(i * 1.05) * 0.08 * K, 0.8, 1.4, 0.8).userData.p = "tete";
    boule(g, 0.035 * K, C.jaune, 0, yh + 0.4 * K, zh - 0.02 * K, 1, 1, 1, true).userData.p = "tete"; }
  if (o.oiseau) { boule(g, 0.1 * K, o.oiseau, 0.05 * K, y + 0.48 * K, -0.1 * K, 1, 0.9, 1.2).userData.p = "corps"; boule(g, 0.06 * K, o.oiseau, 0.05 * K, y + 0.58 * K, 0.0, 1, 1, 1).userData.p = "corps"; pointe(g, 0.02 * K, 0.07 * K, C.orange, 0.05 * K, y + 0.57 * K, 0.08 * K, Math.PI / 2, 0, 0, 4).userData.p = "corps"; }
  if (o.gouttes) for (let i = 0; i < 7; i++) lueur(g, 0.03 * K, o.gouttes, Math.sin(i * 2.3) * 0.2 * K, y + (0.36 + (i % 3) * 0.02) * K, (0.4 - i * 0.14) * K, 1, 1.3, 1, 0.5).userData.p = "corps";
  _anPattesquad(pv, 0.27 * K, jb + 0.1 * K, 0.42 * K, -0.42 * K); pv.tete = [0, y + 0.1 * K, zh - 0.3 * K];
  g.userData.piv = pv;
  marquerTete(g, yh, zh, 0.3 * K, yh - 0.2, zh - 0.3, -0.5);
  return g;
}
FORMES.capybara = capybara;
ANIM.capybara = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

// ---------- 12 (3e stade) : la loutre royale (Loutrarque) : debout sur ses pattes arrière, tient une perle qui brille, collier de coquillages, queue en volute ----------
// Codeur 271 : très différente de Loutrabeau (loutre brune à quatre pattes) : silhouette DEBOUT, pelage bleu ardoise, ventre argenté, crête de poils clairs.
function loutreRoyale(o, grand, stade) {
  const g = new THREE.Group();
  const K = o.K ?? 0.66, c = o.c, c2 = o.c2 ?? C.creme, cc = o.cCol ?? 0xf08a6a, cp = o.cPerle ?? 0xf4eefc;
  const B = (r, col, x, y, z, sx, sy, sz, br) => boule(g, r * K, col, x * K, y * K, z * K, sx, sy, sz, br);
  const L = (p, q, r1, r2, col, nom) => { const m = lien(g, p.map(v => v * K), q.map(v => v * K), r1 * K, r2 * K, col, 8); if (nom) m.userData.p = nom; return m; };
  // le corps dressé : bassin, ventre rond, poitrail argenté
  B(0.5, c, 0, 0.9, -0.02, 0.88, 1.15, 0.82);
  B(0.42, c, 0, 0.55, -0.08, 0.95, 0.8, 0.9);
  B(0.38, c2, 0, 0.95, 0.2, 0.78, 1.15, 0.5);
  B(0.3, c2, 0, 1.25, 0.18, 0.8, 0.8, 0.55);
  B(0.36, c, 0, 1.38, 0.0, 1.2, 0.7, 0.8);                                                              // les épaules
  // les pattes arrière : cuisse, pied palmé à trois orteils
  for (const s of [-1, 1]) { const nm = s > 0 ? "patteArG" : "patteArD";
    B(0.2, c, s * 0.28, 0.48, -0.05, 1, 1.2, 1).userData.p = nm;
    L([s * 0.28, 0.42, -0.04], [s * 0.3, 0.12, 0.02], 0.17, 0.12, c, nm);
    B(0.16, c, s * 0.3, 0.07, 0.2, 1.1, 0.4, 1.9).userData.p = nm;
    for (const d of [-1, 0, 1]) B(0.05, o.cOrteils ?? c2, s * 0.3 + d * 0.08, 0.06, 0.45, 1, 0.8, 1.1).userData.p = nm;
  }
  // les bras : l'épaule, le coude, la patte qui porte la perle
  for (const s of [-1, 1]) { const nm = s > 0 ? "patteAvG" : "patteAvD";
    L([s * 0.46, 1.38, 0.02], [s * 0.52, 1.05, 0.22], 0.15, 0.12, c, nm);
    L([s * 0.52, 1.05, 0.22], [s * 0.28, 1.0, 0.52], 0.12, 0.1, c, nm);
    B(0.1, c2, s * 0.2, 1.0, 0.58, 1, 0.9, 1).userData.p = nm;
    for (const d of [-1, 1]) B(0.03, c, s * 0.2 + d * 0.04, 1.02, 0.67, 1, 1, 1.3).userData.p = nm; }
  lueur(g, 0.17 * K, cp, 0, 1.0 * K, 0.62 * K, 1, 1, 1, 0.55);                                           // la perle qui brille doucement
  boule(g, 0.06 * K, 0xffffff, 0.05 * K, 1.07 * K, 0.76 * K);
  // la tête ronde : museau large clair, moustaches, petites oreilles, crête de poils
  const th = 1.88, tz = 0.16;
  B(0.36, c, 0, th, tz, 1.05, 0.95, 1.0).userData.p = "tete";
  B(0.22, c2, 0, th - 0.1, tz + 0.28, 1.1, 0.8, 0.9).userData.p = "tete";
  B(0.07, 0x23283a, 0, th - 0.02, tz + 0.47, 1.2, 0.8, 0.9, true).userData.p = "tete";
  cb(g, [[-0.1 * K, (th - 0.17) * K, (tz + 0.5) * K], [0, (th - 0.2) * K, (tz + 0.53) * K], [0.1 * K, (th - 0.17) * K, (tz + 0.5) * K]], 0.012 * K, 0.012 * K, 0x2a3350, "tete", 4);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) { const m = lien(g, [s * 0.12 * K, (th - 0.1 - k * 0.03) * K, (tz + 0.45) * K], [s * 0.42 * K, (th - 0.08 - k * 0.07) * K, (tz + 0.5 - k * 0.02) * K], 0.01 * K, 0.004 * K, C.blanc, 4); m.userData.p = "tete"; }
    B(0.1, c, s * 0.26, th + 0.3, tz - 0.08, 1, 1, 0.55).userData.p = "tete"; B(0.055, o.cOreille ?? c2, s * 0.26, th + 0.3, tz - 0.04, 1, 1, 0.5).userData.p = "tete";
    const eo = [boule(g, 0.065 * K * 1.3, 0xffffff, s * 0.17 * K, (th + 0.08) * K, (tz + 0.28) * K), boule(g, 0.065 * K, 0x14161c, s * 0.185 * K, (th + 0.08) * K, (tz + 0.32) * K, 1, 1, 1, true), boule(g, 0.022 * K, 0xffffff, s * 0.2 * K, (th + 0.11) * K, (tz + 0.38) * K)];
    for (const m of eo) m.userData.p = "tete";
    B(0.07, 0xf6b4c8, s * 0.27, th - 0.1, tz + 0.2, 1, 0.8, 0.5).userData.p = "tete";                       // joues roses
  }
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.28; const m = pic(g, 0.06 * K, (0.3 - Math.abs(i - 2) * 0.05) * K, i % 2 ? c2 : (o.cCrete ?? c2), Math.sin(a) * 0.2 * K, (th + 0.3) * K, (tz - 0.04) * K, Math.sin(a) * 0.5, 1, -0.3, 5); m.userData.p = "tete"; }
  L([0, 1.55, 0.02], [0, 1.7, 0.08], 0.22, 0.26, c, "tete");
  // le collier : une rangée de coquillages et la perle pendante
  for (let i = 0; i < 13; i++) { const an = (i / 12 - 0.5) * Math.PI * 2.1, x = Math.sin(an) * 0.3, z = 0.05 + Math.cos(an) * 0.28; if (z < -0.12) continue;
    B(i % 2 ? 0.075 : 0.095, i % 2 ? cc : (o.cCol2 ?? 0xf6c8a8), x, 1.53 - Math.abs(x) * 0.15, z, 1, 0.85, 1, true).userData.p = "tete"; }
  lueur(g, 0.07 * K, cp, 0, 1.33 * K, 0.38 * K, 1, 1, 1, 0.55);
  // la queue épaisse en volute
  { const pts = [[0, 0.6, -0.3], [0, 0.34, -0.72], [0, 0.18, -1.12], [0, 0.26, -1.5], [0, 0.52, -1.72], [0, 0.8, -1.7]];
    for (let i = 0; i < pts.length - 1; i++) { const m = L(pts[i], pts[i + 1], 0.22 - 0.034 * i, 0.22 - 0.034 * (i + 1), c, "queue"); }
    for (let i = 0; i < pts.length; i++) B(0.2 - 0.032 * i, c, pts[i][0], pts[i][1], pts[i][2], 1, 1, 1).userData.p = "queue";
    lueur(g, 0.05 * K, o.cBoutQueue ?? cp, 0, 0.86 * K, -1.7 * K, 1, 1, 1, 0.5).userData.p = "queue"; }
  g.userData.piv = { tete: [0, 1.75 * K, 0.1 * K], queue: [0, 0.6 * K, -0.3 * K], patteArG: [0.28 * K, 0.6 * K, 0], patteArD: [-0.28 * K, 0.6 * K, 0], patteAvG: [0.46 * K, 1.38 * K, 0.02 * K], patteAvD: [-0.46 * K, 1.38 * K, 0.02 * K] };
  marquerTete(g, th * K, tz * K, 0.36 * K, 1.6 * K, 0.05 * K, -0.4);
  return g;
}
FORMES.loutreRoyale = loutreRoyale;
ANIM.loutreRoyale = (o, grand, g) => ({ mode: "bipede", p: g.userData.piv, c: () => null });

// ---------- 18 (3e stade) : l'hippocampe royal : queue enroulée en spirale, couronne de pointes, éventail dorsal ----------
function hippocampeRoyal(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.or, cf = o.cFin ?? c2, br = true;
  const spine = [];
  for (let i = 0; i <= 7; i++) { const u = i / 7; spine.push([0, 1.85 - 1.0 * u, 0.2 * Math.sin(u * Math.PI * 0.9) - 0.12 * u]); }
  const cz = -0.32, cy = 0.55, r0 = 0.4;
  for (let j = 1; j <= 11; j++) { const th = j * 0.5, r = r0 * (1 - 0.82 * th / 5.5); spine.push([0, cy + r * Math.sin(Math.PI / 2 + th), cz + r * Math.cos(Math.PI / 2 + th) - 0.0]); }
  spine.forEach((p, i) => {
    const u = i / (spine.length - 1), r = 0.3 * (1 - 0.82 * Math.pow(u, 0.8)) * (i < 3 ? 1.1 : 1), tail = i >= 7;
    boule(g, r, c, p[0], p[1], p[2], 1, 1.02, 1.0, br).userData.p = tail ? "queue" : "corps";
    if (i > 0 && i < spine.length - 1) boule(g, r * 0.42, c2, p[0], p[1] + r * 0.62, p[2] - r * 0.7, 1.2, 0.55, 0.9, br).userData.p = tail ? "queue" : "corps";      // les anneaux dorés du dos
    if (!tail && i > 0) boule(g, r * 0.8, o.cVentre ?? C.creme, p[0], p[1] - r * 0.1, p[2] + r * 0.45, 0.9, 0.8, 0.8).userData.p = "corps";
  });
  // la tête inclinée, le long museau en tube, la couronne
  const hy = 2.02, hz = 0.32;
  boule(g, 0.3, c, 0, hy, hz - 0.1, 1, 1, 1.1, br).userData.p = "tete";
  tube(g, 0.065, 0.1, 0.5, c, 0, hy - 0.06, hz + 0.28, Math.PI / 2 - 0.18).userData.p = "tete";
  boule(g, 0.065, c2, 0, hy - 0.1, hz + 0.54, 1, 0.8, 1.1, br).userData.p = "tete";
  for (let i = 0; i < 7; i++) { const a = (i - 3) / 3 * 0.9; pic(g, 0.04 + (i === 3 ? 0.015 : 0), 0.3 - Math.abs(i - 3) * 0.04, i % 2 ? c2 : cf, Math.sin(a) * 0.14, hy + 0.2, hz - 0.12 - Math.abs(a) * 0.1, Math.sin(a) * 0.6, 1, -0.5, 5).userData.p = "tete"; }
  for (const s of [-1, 1]) { const e = [boule(g, 0.075 * 1.3, 0xffffff, s * 0.2, hy + 0.06, hz - 0.02, 1, 1, 0.8), boule(g, 0.075, 0x14161c, s * 0.215, hy + 0.06, hz + 0.02, 1, 1, 0.8, true), boule(g, 0.026, 0xffffff, s * 0.23, hy + 0.09, hz + 0.08)]; for (const m of e) m.userData.p = "tete";
    boule(g, 0.12, cf, s * 0.3, hy - 0.04, hz - 0.14, 0.4, 1.1, 1).userData.p = "tete"; }
  // l'éventail dorsal : une grande aile fine, rayée
  for (let i = 0; i < 6; i++) { const t = i / 5; const m = boule(g, 0.22, cf, 0, 1.55 - t * 0.35, -0.42 - t * 0.04, 0.06, 1.0 - t * 0.35, 0.9, br); m.userData.p = "nageoires"; m.position.y += 0; m.position.z -= 0.2 * Math.sin(t * Math.PI) * 0.4; }
  for (let i = 0; i < 6; i++) boule(g, 0.03, c2, 0.03, 1.4 - i * 0.12 + 0.2, -0.56, 0.8, 1.5, 1.4, true).userData.p = "nageoires";
  // petites nageoires de joue et jabot
  for (const s of [-1, 1]) boule(g, 0.13, cf, s * 0.3, 1.5, 0.12, 0.2, 1.2, 1.0, br).userData.p = "nageoires";
  boule(g, 0.2, o.cVentre ?? C.creme, 0, 1.72, 0.32, 1, 1.0, 0.7).userData.p = "corps";
  // les perles lumineuses (Codeur 271) : au bout de chaque pointe de la couronne, au bout de la queue, sur le jabot
  for (let i = 0; i < 7; i += 2) { const a = (i - 3) / 3 * 0.9, h = 0.3 - Math.abs(i - 3) * 0.04; lueur(g, 0.035, 0xfff2c0, Math.sin(a) * 0.14 + Math.sin(a) * 0.6 * h * 0.5, hy + 0.2 + h * 0.8, hz - 0.12 - Math.abs(a) * 0.1 - 0.5 * h * 0.35, 1, 1, 1, 0.65).userData.p = "tete"; }
  { const q = spine[spine.length - 1]; lueur(g, 0.05, 0xfff2c0, q[0], q[1], q[2], 1, 1, 1, 0.65).userData.p = "queue"; }
  lueur(g, 0.06, 0xdff6ff, 0, 1.68, 0.46, 1, 1, 1, 0.6).userData.p = "corps";
  g.userData.piv = { tete: [0, hy - 0.1, hz - 0.2], queue: [0, 0.95, -0.3], nageoires: [0, 1.4, -0.4] };
  marquerTete(g, hy, hz, 0.3, 1.7, 0.1, -1.4);
  return g;
}
FORMES.hippocampeRoyal = hippocampeRoyal;
ANIM.hippocampeRoyal = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

ajouterEspeces({
  // ----- 105 : poisson de récif rayé de bleu -> poisson-ange
  Tropicot: ["poissonRecif", { c: 0xf6f2e2, c2: 0xffd23f, cNag: 0xffd23f, cQueue: 0xffd23f, cRayures: 0x2f72d8, nRayures: 3, H: 0.5, Z: 0.5, W: 0.5 }],
  // ----- 106 : bébé pieuvre bleu pâle
  Poulpillon: ["pieuvre", { c: 0xa6e0d2, c2: 0xf0fffa, cVentouses: 0xffffff, K: 0.8, bebe: true, brasL: 0.85, brillant: true, perles: 0xffffff }],
  // ----- 107 : dauphin
  Delphinot: ["dauphin", { c: 0xa4c6dc, c2: 0xf6f8fa, R: 0.35, Lh: 0.95, bebe: true, brillant: true, cBoutQ: 0xf6f8fa }],
  // ----- 108 : tortue de mer
  Caretin: ["tortueMer", { c: 0x7ccaa4, c2: 0xf2ecc4, cPlaques: 0xb4e6c4, cPeau: 0xcfe0a0, K: 0.8, bebe: true, cBord: 0xe6e8b8 }],
  // ----- 109 : saumon
  Alevinot: ["salmonide", { c: 0xb8d8ea, c2: 0xe8f4fa, cNag: 0xd6ecf6, R: 0.26, Lh: 0.8, bebe: true, arc: 0.0, brillant: true }],
  // ----- 110 : écrevisse bleue
  Écrevinet: ["ecrevisse", { c: 0xf29a78, c2: 0xffe4cc, cAnneau: 0xf6ae8c, K: 0.8, pincesK: 0.9, taches: 0xfff0e0 }],
  // ----- 111 : étoile de mer bleue
  Astérin: ["etoileMer", { c: 0xecb98a, c2: 0xfff0d4, K: 0.85, L: 0.9, cBout: 0xffd0d8 }],
  // ----- 112 : lamantin
  Lamantot: ["lamantin", { c: 0xbcb4d0, c2: 0xe8e2f0, cMuseau: 0xd0c8e0, R: 0.5, Lh: 0.9, bebe: true }],
  // ----- 113 : cygne
  Cygnillon: ["cygne", { c: 0xbcc0c6, c2: 0xd8dce0, cAiles: 0xaab0b8, cBec: 0xb8a8a0, cBosse: 0x8a8a90, cBout: 0x4a4a50, K: 0.75, bebe: true, cou: 0.5 }],
  // ----- 114 : triton
  Tritillon: ["triton", { c: 0x7aa6b6, c2: 0xe8c878, cCrete: 0x9ecbd8, cBranchies: 0xf08aa8, cPalme: 0xb8d4dc, K: 0.8, larve: true, queueH: 0.8 }],
  // ----- 115 : capybara
  Capyrin: ["capybara", { c: 0x7e6c68, c2: 0xb8a8a0, cMuseau: 0x9a8a84, K: 0.78, cOreilles: 0xa07c78 }],
}, {
  // ===== 3e stade des anciennes familles =====
  Ondrel: [null, ["voilierEau", { c: 0x2c5ca8, c2: 0xe4eef8, cVoile: 0x3a86d8, cVoile2: 0x2a6cc0, points: 0x16356e, cBec: 0x203f78, cFlanc: 0x7adcf0, dore: 0xf0c040, voileH: 0.95, cBarres: 0x4a84cc }]],
  Loutrin: [null, ["loutreRoyale", { c: 0x4a6e8c, c2: 0xe8e2d4, cCol: 0xf08a6a, cCol2: 0xf6c8a8, cPerle: 0xf4eefc, cCrete: 0xdfe8f0 }]],
  Perlin: [null, ["hippocampeRoyal", { c: 0x2f7fd8, c2: 0xe8bf4a, cFin: 0x7ad0f0, cVentre: 0xf4eed4 }]],
  // ===== les nouvelles familles : [stade 2, stade 3, stade 4] =====
  Tropicot: [{ ange: true, c: 0x2f7fe6, c2: 0xffc83a, cNag: 0xffc83a, cQueue: 0xffd84a, cRayures: 0x8fd4ff, cBordRayures: 0x1f4fb0, nRayures: 3, H: 0.62, Z: 0.58, W: 0.36, cHalo: 0xffd84a, cBord: 0x1f55c0 }],
  Poulpillon: [
    { c: 0x36a8aa, c2: 0xc8f0ea, cVentouses: 0xf4ecd0, K: 1.0, bebe: false, brasL: 1.0, brillant: false, perles: 0, taches: 0xc4f6ec, nTaches: 8, nageoires: 0x6fcdc0 },
    { c: 0x2c5fc2, c2: 0x9cc8f0, cVentouses: 0xffe0a0, K: 1.05, brasL: 1.25, taches: 0x7ae4f4, nTaches: 20, crete: 0x7ae4f4, bouts: 0x7ae4f4, brillant: true, nageoires: 0x4a86e0 },
  ],
  Delphinot: [
    { c: 0x6cb8cc, bebe: false, R: 0.35, Lh: 1.15, cFlanc: 0xbfe6ee, dorsaleK: 0.8, cBoutQ: 0xbfe6ee },
    { c: 0x4a9ac4, R: 0.36, Lh: 1.3, cFlanc: 0x9ed4ea, cape: 0x3f84b2, dorsaleK: 1.05, tachesTete: 0xe4f8ff, lueurs: 0xbff4ff },
    { c: 0x2a58a4, c2: 0xf6fafe, R: 0.37, Lh: 1.4, cFlanc: 0x7cc8f2, cape: 0x1e3f86, dorsaleK: 1.35, tachesTete: 0xdff4ff, bijou: 0xffe9a0, lueurs: 0xffe9a0, cBoutQ: 0x7cc8f2 },
  ],
  Caretin: [
    { c: 0x2f9a9a, c2: 0xefe0a8, cPlaques: 0x62c4b8, cPeau: 0x9cb87a, K: 0.95, bebe: false, cBord: 0xefe0a8 },
    { c: 0x2a80a8, cPlaques: 0x7cd0e8, cPeau: 0x7ea87a, K: 1.1, dome: 0.46, cBord: 0xf0c85a, crete: 0xf0c85a, cBoutNag: 0xf0c85a, algues: 0x3f9a58, lueurPlaques: true },
  ],
  Alevinot: [
    { c: 0x9aaeb4, c2: 0xdde8ea, cNag: 0x7f98a4, barres: 0x4a78b8, bebe: false, R: 0.28, Lh: 0.95, arc: 0.04, brillant: false },
    { c: 0xc2d0de, c2: 0xf4f8fc, cNag: 0xa8b8c8, barres: 0, brillant: true, R: 0.3, Lh: 1.1, arc: 0.1, ligne: 0x8a9eb4 },
    { c: 0x3a6aa8, c2: 0xf6b8a4, cNag: 0x2e578c, cAdip: 0x2e578c, cBoutQ: 0xf08a7a, points: 0x14203a, nPoints: 22, crochet: true, R: 0.33, Lh: 1.3, arc: 0.22, ligne: 0x9ac4e8, lueurs: 0xffd2b8 },
  ],
  Écrevinet: [{ c: 0xc8483a, c2: 0xf4b098, cAnneau: 0xd85c48, K: 1.0, pincesK: 1.35, cPinces: 0xd8523f, cDoigts: 0xffd890, cJoint: 0x7ae8f0, cAntennes: 0xffd890, epines: 0xffd890, taches: 0xffe0b0 }],
  Astérin: [{ c: 0x2a5cc0, c2: 0x8fe0f0, cBout: 0xffe58a, cCentre: 0xffd54a, K: 1.0, L: 1.12, piquants: 0xffe58a, lueurCentre: true }],
  Lamantot: [{ c: 0x7488b0, c2: 0xc0cce0, cMuseau: 0xa4b4d0, R: 0.56, Lh: 1.1, bebe: false, cicatrices: 0xb4c4dc, nenuphar: true, cBordQueue: 0x8aa0c8 }],
  Cygnillon: [
    { c: 0xdce0e4, c2: 0xe8ecf0, cAiles: 0xa8b0ba, cPlumes: 0xb0b8c2, cBec: 0xf0a050, cBosse: 0x6a6a74, cBout: 0x2a2a30, K: 0.95, bebe: false, cou: 0.85 },
    { c: 0xfafcfe, c2: 0xe0ecf8, cAiles: 0xfafcfe, cPlumes: 0xeaf4fc, cBec: 0xf07a28, cBosse: 0x18181e, cBout: 0x18181e, K: 1.1, cou: 1.15, voiles: true, couronne: 0xbfe4fa, collier: 0x5aa8e8 },
  ],
  Tritillon: [
    { c: 0x2f9a9a, c2: 0xf5a23a, cCrete: 0x7ad4cc, larve: false, K: 1.0, queueH: 1.0, taches: 0x1f6f78, nTaches: 8, cPalme: 0x8ad8cc },
    { c: 0x2a68b4, c2: 0xff9a2e, cCrete: 0xf2c845, cLigne: 0xdfeaf6, K: 1.1, queueH: 1.35, creteH: 0.3, taches: 0x9fe4f4, lueurTaches: true, nTaches: 14, cPalme: 0x4a8cd0 },
  ],
  Capyrin: [{ c: 0x8a7468, c2: 0xc8b8a8, cMuseau: 0xa89488, K: 1.05, cOreilles: 0xb08a84, grand: true, nenuphar: true, gouttes: 0x9ad8f4, oiseau: 0x3ac0d8, glande: true }],
});
})();
