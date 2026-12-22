// Les modèles 3D du LOT B (Codeur 450) : 18 familles, 50 créatures (n° 275 à 292, voir creatures-lot-b.js et CREATURES-LOT-B.md).
// Chargé APRÈS modeles-lot-a.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Les formes existantes servent le plus possible (quadrupede, cheval, oiseauA, poissonRecif, grenouilleAncien, chenilleA, papillonA) ; les formes nouvelles sont créées ICI :
//   caracal, chevreuil, bouquetin, girafe (quadrupède étendu : oreilles, bois, cornes), gallinule et cormoran (oiseauA étendu), rainette (grenouilleAncien étendue),
//   quokka (marsupial assis), bigorneau (coquille en cône). Tout est dans une fonction : rien n'est ajouté aux noms globaux.
// Les retouches visuelles du LOT A (Coati, Carpe, Esturgeon, Ornithorynque, Poney, Sauterelle, Albatros, Mouflon) sont dans modeles-lot-a.js.
"use strict";

(function () {
const COTES = [-1, 1];
function tg(m, nom) { m.userData.p = nom; return m; }
// une forme qui prolonge une forme existante : fn(g, g.userData.m, o, grand, stade) ajoute des pièces ; l'animation est celle de la forme de base
function etendre(nom, base, fn) {
  FORMES[nom] = (o, grand, stade) => { const g = FORMES[base](o, grand, stade); fn(g, g.userData.m || {}, o, grand, stade); return g; };
  ANIM[nom] = ANIM[base];
}
function oeil(g, s, x, y, z, r, n, iris) {
  const l = [boule(g, r * 1.3, 0xfaf8f2, s * x, y, z, 0.75, 1, 1), boule(g, r, iris ?? 0x2a1c14, s * (x + r * 0.35), y, z + r * 0.15, 0.8, 1, 1, true),
    boule(g, r * 0.55, 0x0c0a0a, s * (x + r * 0.45), y, z + r * 0.3, 0.8, 1, 1, true), boule(g, r * 0.3, 0xffffff, s * (x + r * 0.85), y + r * 0.4, z + r * 0.6)];
  if (n) for (const m of l) m.userData.p = n;
}


// ---------- grandes ailes LARGES (albatros, cormoran, pétrel) : quelques lames aplaties qui se chevauchent, de l'épaule vers le bout, en V ----------
// à poser sur un oiseauA dont les ailes de base sont presque invisibles (ailes "ouvertes" minuscules). o : lev (angle vers le haut), sw (balayage vers l'arrière), span, chord,
// cA (couleur du dessus), cBout (bout noir), cBord (bord de fuite), nSeg. Les pièces s'appellent aileG / aileD (elles battent avec l'animation).
const _MBA = new THREE.Matrix4(), _vA = new THREE.Vector3(), _vB = new THREE.Vector3(), _vC = new THREE.Vector3();
function lame(g, col, c, span, chord, a, b, th, nom) {
  _vC.set(span[0], span[1], span[2]).normalize();
  _vA.set(chord[0], chord[1], chord[2]); _vA.addScaledVector(_vC, -_vA.dot(_vC)).normalize();
  _vB.crossVectors(_vC, _vA);
  _MBA.makeBasis(_vA, _vB, _vC);
  const m = boule(g, 1, col, c[0], c[1], c[2], 1, 1, 1);
  m.quaternion.setFromRotationMatrix(_MBA); m.scale.set(b, th, a);
  if (nom) m.userData.p = nom;
  return m;
}
function grandesAiles(g, o) {
  const piv = g.userData.piv; if (!piv) return;
  const lev = o.lev ?? 0.8, sw = o.sw ?? 0.3, L = o.span ?? 1.4, W = o.chord ?? 0.8, th = o.epaisseur ?? 0.05, nI = o.nSeg ?? 3, nP = o.nDoigts ?? 5;
  const bk = o.chordDir ?? [0, 0, -1], bn = Math.hypot(bk[0], bk[1], bk[2]), back = [bk[0] / bn, bk[1] / bn, bk[2] / bn];     // le sens du bord de fuite (derrière, ou en haut, ou vers le bas)
  for (const s of COTES) {
    const nom = "aile" + (s > 0 ? "G" : "D"), sh = piv[nom];
    const d = [s * Math.cos(lev) * Math.cos(sw), Math.sin(lev), -Math.cos(lev) * Math.sin(sw)];
    const wr = 0.56;                                                                   // la part de l'aile qui est le « bras » large ; après : la « main » en éventail
    for (let i = 0; i < nI; i++) {                                                     // le bras : de larges lames de plumes qui se chevauchent
      const sp = wr / nI, u = (i + 0.5) * sp, ch = W * (1 - 0.3 * u / wr);
      const c = [sh[0] + d[0] * L * u + back[0] * ch * 0.38, sh[1] + d[1] * L * u + back[1] * ch * 0.38, sh[2] + d[2] * L * u + back[2] * ch * 0.38];
      lame(g, i % 2 && o.cA2 ? o.cA2 : o.cA, c, d, back, L * sp * 1.3, ch * 0.5, th, nom);
      if (o.cBord) lame(g, o.cBord, [c[0] + back[0] * ch * 0.04, c[1] + back[1] * ch * 0.04, c[2] + back[2] * ch * 0.04], d, back, L * sp * 1.2, ch * 0.12, th * 0.9, nom);
    }
    const wp = [sh[0] + d[0] * L * wr, sh[1] + d[1] * L * wr, sh[2] + d[2] * L * wr];
    for (let k = 0; k < nP; k++) {                                                       // la main : des plumes longues en éventail, du bord avant vers l'arrière
      const f = k / Math.max(1, nP - 1), ph = 0.02 + f * 0.95, lk = L * (0.5 - 0.15 * f) + 0.05;
      const e = [d[0] * Math.cos(ph) + back[0] * Math.sin(ph), d[1] * Math.cos(ph) + back[1] * Math.sin(ph), d[2] * Math.cos(ph) + back[2] * Math.sin(ph)];
      const c = [wp[0] + e[0] * lk * 0.5, wp[1] + e[1] * lk * 0.5, wp[2] + e[2] * lk * 0.5];
      lame(g, k % 2 && o.cA2 ? o.cBout ?? o.cA : (o.cBout ?? o.cA), c, e, back, lk * 0.5, W * 0.17, th * 0.9, nom);
    }
    lame(g, o.cA, [sh[0] + d[0] * 0.04, sh[1] + d[1] * 0.04, sh[2] - 0.06], d, back, 0.1 * L, W * 0.5, th * 1.4, nom);    // l'épaule bien ronde
  }
}
// ---------- caracal : quadrupède souple aux longues oreilles dressées, noires derrière, à pinceaux noirs ----------
// options en plus : earK (longueur des oreilles), pinceau (longueur des pinceaux), cNoir
etendre("caracal", "quadrupede", (g, m, o) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, K = o.earK ?? 1, cNoir = o.cNoir ?? 0x1e1a18;
  for (const s of COTES) {
    const bx = s * 0.17 * hs, by = yT + 0.28 * hs, bz = zT - 0.04, dx = s * 0.2, dy = 1, dz = -0.12;
    const rw = Math.max(1, K * 0.95);
    tg(pic(g, 0.105 * hs * rw, 0.3 * hs * K, o.cOreilles ?? o.c, bx, by, bz, dx, dy, dz, 6), "tete");
    tg(pic(g, 0.085 * hs * rw, 0.27 * hs * K, cNoir, bx - s * 0.005, by + 0.01, bz - 0.04 * hs, dx, dy, dz, 6), "tete");            // le noir derrière l'oreille
    tg(pic(g, 0.075 * hs * rw, 0.16 * hs * K, o.cRose ?? 0xe8b8a0, bx, by + 0.02, bz + 0.03 * hs, dx, dy, dz, 5), "tete");           // l'intérieur rosé
    if (o.pinceau) {
      const tx = bx + dx / Math.hypot(dx, dy, dz) * 0.3 * hs * K, ty = by + dy / Math.hypot(dx, dy, dz) * 0.3 * hs * K, tz = bz + dz / Math.hypot(dx, dy, dz) * 0.3 * hs * K;
      tg(pic(g, 0.05 * hs * rw, o.pinceau * hs, cNoir, tx, ty - 0.03, tz, dx * 0.7, dy, dz, 5), "tete");                          // le pinceau noir
    }
    tg(boule(g, 0.03 * hs, cNoir, s * 0.1 * hs, yT - 0.0 * hs, zT + 0.3 * hs, 0.6, 1.4, 0.6), "tete");                       // le trait noir du museau
  }
  if (o.barbe) tg(boule(g, 0.1 * hs, o.cBarbe ?? o.c2, 0, yT - 0.22 * hs, zT + 0.22 * hs, 1.2, 0.7, 1.1), "tete");
});
// ---------- chevreuil : quadrupède fin, grandes oreilles, miroir blanc, bois qui se ramifient ----------
// options en plus : bois (0 = rien, 0.5 = dagues, 1 = bois à trois pointes), cBois, miroir
etendre("chevreuil", "quadrupede", (g, m, o, grand, stade) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, yC = m.yCorps, cB = o.cBois ?? 0x6a5640, k = o.bois ?? 0;
  if (o.miroir) tg(boule(g, 0.18, 0xfaf4ea, 0, yC + m.H * 0.12, -m.L * 0.62, 0.9, 1.15, 0.5), "corps");                       // le miroir blanc de la croupe
  if (o.masque) for (const s of COTES) tg(boule(g, 0.09 * hs, 0xf6eee0, s * 0.1 * hs, yT - 0.09 * hs, zT + 0.2 * hs, 0.9, 0.7, 0.6), "tete");
  tg(boule(g, 0.075 * hs, 0x1c1814, 0, yT - 0.06 * hs, zT + 0.3 * hs + 0.1, 1.3, 0.9, 1), "tete");                             // le nez noir
  for (const s of COTES) {                                                                                                       // les grandes oreilles ovales, ouvertes sur les côtés
    const e = tg(boule(g, 0.1 * hs, o.cOreilles ?? o.c, s * 0.24 * hs, yT + 0.2 * hs, zT - 0.06, 0.45, 1.7, 0.6), "tete"); e.rotation.z = -s * 0.75;
    const e2 = tg(boule(g, 0.07 * hs, 0xe8b8a8, s * 0.245 * hs, yT + 0.2 * hs, zT - 0.03, 0.35, 1.5, 0.4), "tete"); e2.rotation.z = -s * 0.75;
  }
  for (const s of COTES) {
    if (k <= 0) continue;
    const b = [s * 0.1 * hs, yT + 0.27 * hs, zT - 0.04];
    const tip = [s * (0.12 + 0.1 * k) * hs, yT + (0.27 + 0.62 * k) * hs, zT - (0.05 + 0.08 * k) * hs];
    tg(lien(g, b, tip, 0.04 * hs * (0.8 + 0.5 * k), 0.018 * hs, cB, 6), "tete");
    tg(boule(g, 0.05 * hs, cB, b[0], b[1], b[2]), "tete");                                                                     // la rose, à la base
    if (k > 0.6) {
      const p1 = [b[0] + (tip[0] - b[0]) * 0.5, b[1] + (tip[1] - b[1]) * 0.5, b[2] + (tip[2] - b[2]) * 0.5];
      tg(lien(g, p1, [p1[0] + s * 0.02, p1[1] + 0.17 * hs, p1[2] + 0.22 * hs], 0.03 * hs, 0.014 * hs, cB, 5), "tete");        // l'andouiller avant
      const p2 = [b[0] + (tip[0] - b[0]) * 0.8, b[1] + (tip[1] - b[1]) * 0.8, b[2] + (tip[2] - b[2]) * 0.8];
      tg(lien(g, p2, [p2[0] + s * 0.05, p2[1] + 0.1 * hs, p2[2] - 0.16 * hs], 0.024 * hs, 0.012 * hs, cB, 5), "tete");        // la pointe arrière
    }
  }
});
// ---------- bouquetin : chèvre de montagne trapue, grandes cornes qui se recourbent vers l'arrière (à bourrelets), barbiche ----------
// options en plus : cornes (0..1,3), cCornes, barbe
etendre("bouquetin", "quadrupede", (g, m, o) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, k = o.cornes ?? 0.3, cC = o.cCornes ?? 0xcab894;
  for (const s of COTES) {
    const pts = [], n = 7;
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([s * (0.1 + 0.12 * u) * hs, yT + (0.24 + 0.62 * Math.sin(u * 1.45)) * hs * k, zT - 0.04 - 0.62 * hs * k * u * u - 0.02]); }
    for (let i = 0; i < n; i++) tg(lien(g, pts[i], pts[i + 1], 0.06 * hs * (0.5 + 0.5 * k) * (1 - 0.65 * i / n), 0.06 * hs * (0.5 + 0.5 * k) * (1 - 0.65 * (i + 1) / n), cC, 7), "tete");
    if (o.anneaux) for (let i = 1; i < n; i += 1) tg(boule(g, 0.058 * hs * k * (1 - 0.6 * i / n) + 0.01, o.cAnneaux ?? 0x9a8660, pts[i][0], pts[i][1], pts[i][2], 1.1, 0.45, 1.1), "tete");
  }
  if (o.barbe) tg(pic(g, 0.06 * hs, 0.26 * hs * o.barbe, o.cBarbe ?? 0x4a3a2a, 0, yT - 0.2 * hs, zT + 0.22 * hs, 0, -1, 0.1, 6), "tete");
  if (o.cape) tg(boule(g, 0.5, o.cape, 0, m.yCorps + m.H * 0.28, m.L * 0.16, m.W * 0.92, m.H * 0.5, m.L * 0.55), "corps");     // le dos plus sombre
  if (o.queueNoire) tg(boule(g, 0.07, 0x2a2018, 0, m.yq + 0.03, m.zq - 0.07, 1, 1, 1.1), "queue");
});
// ---------- girafe : quadrupède à très long cou, deux ossicônes à touffes, crinière sombre le long du cou ----------
// options en plus : ossi (taille des cornes), cOssi, mane
etendre("girafe", "quadrupede", (g, m, o) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, cO = o.cOssi ?? 0x6a4a30, k = o.ossi ?? 1;
  for (const s of COTES) {
    tg(lien(g, [s * 0.09 * hs, yT + 0.26 * hs, zT - 0.03], [s * 0.1 * hs, yT + 0.26 * hs + 0.2 * hs * k, zT - 0.05], 0.036 * hs, 0.03 * hs, o.c, 6), "tete");
    tg(boule(g, 0.05 * hs, cO, s * 0.1 * hs, yT + 0.26 * hs + 0.22 * hs * k, zT - 0.05), "tete");
  }
  if (o.mane) {                                                                                      // la crinière sombre, du dos jusqu'à la tête
    const n = o.mane, y0 = m.yCorps + m.H * 0.5, z0 = m.L * 0.5, rot = 0.35;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), len = (m.cou * 0.9 + 0.2);
      const y = m.yCorps + m.H * 0.15 + m.cou * 0.35 + (u - 0.5) * len * Math.cos(rot) + 0.1, z = m.L * 0.55 - (u - 0.5) * len * Math.sin(rot) - 0.12;
      tg(boule(g, 0.07 * hs, o.cMane ?? 0x7a4a24, 0, y, z, 0.55, 1, 0.9), "tete");
    }
  }
  if (o.queueTouffe) tg(boule(g, 0.07, o.cMane ?? 0x3a2a1c, 0, m.yq - 0.12, m.zq - 0.15, 1, 1.5, 1), "queue");
});

// ---------- oiseau aux grandes ailes déployées et LARGES (cormoran, pétrel) : oiseauA sans ses ailes déployées en plumes, remplacées par grandesAiles ----------
etendre("oiseauAiles", "oiseauA", (g, m, o) => grandesAiles(g, o.aile || {}));

// ---------- loup arctique adulte : grande collerette de poils en pointes autour du cou, joues touffues, bande grise sur le dos ----------
etendre("loupArctique", "quadrupede", (g, m, o) => {
  const hs = m.hs, yT = m.yTete, zT = m.zTete, cF = o.cFourrure ?? o.c2;
  for (let i = 0; i < 12; i++) {                                                                        // la collerette : des pointes tout autour de la nuque
    const a = i / 12 * Math.PI * 2, x = Math.sin(a) * 0.3 * hs, y = yT - 0.05 * hs + Math.cos(a) * 0.28 * hs;
    tg(pic(g, 0.1 * hs, 0.24 * hs, cF, x, y, zT - 0.2 * hs, Math.sin(a) * 0.5, Math.cos(a) * 0.5 - 0.1, -0.8, 5), "tete");
  }
  for (const s of COTES) for (let k = 0; k < 3; k++) tg(pic(g, 0.06 * hs, 0.2 * hs, cF, s * 0.2 * hs, yT - 0.12 * hs - k * 0.05 * hs, zT + 0.02 + k * 0.03, s * 1, -0.3 - k * 0.2, -0.2, 5), "tete");   // les joues touffues
  for (let i = 0; i < 6; i++) tg(boule(g, 0.16, o.cDos ?? 0xcfd0d2, 0, m.yCorps + m.H * 0.42, m.L * (0.48 - i * 0.18), 0.55, 0.45, 1.2), "corps");        // la bande grise du dos
  tg(boule(g, 0.07 * hs, 0x1c1c20, 0, yT - 0.08 * hs, zT + 0.28 * hs + 0.14 * (o.museau ?? 1) + 0.04, 1.2, 0.9, 1), "tete");
});
// ---------- cheval de trait : cheval avec des fanons (touffes de poils) aux sabots et un grand toupet ----------
etendre("chevalTrait", "cheval", (g, m, o) => {
  const c2 = o.cFanon ?? o.chaussettes ?? o.c2, k = o.fanonK ?? 1;
  for (const s of COTES) for (const zs of [1, -1]) for (let i = 0; i < 5; i++) {
    const a = i * 1.3, X = s * m.W * 0.32, Z = zs * m.L * 0.4;
    pic(g, 0.045 * k, 0.17 * k, c2, X + Math.sin(a) * 0.08 * k, 0.17 + 0.06 * k, Z + Math.cos(a) * 0.08 * k, Math.sin(a) * 0.4, -1, 0.2, 5);
  }
  if (o.toupet) tg(boule(g, 0.1 * m.hs, o.cCrin, 0, m.yTete + 0.02, m.zTete + 0.14, 1.4, 0.8, 1.0), "tete");
  if (o.poitrail) tg(boule(g, 0.3, o.c, 0, m.yCorps - m.H * 0.05, m.L * 0.5, m.W * 1.5, m.H * 1.2, 0.9), "corps");
});
// ---------- poule d'eau : oiseauA aux longues pattes, avec le bouclier rouge sur le front ----------
etendre("gallinule", "oiseauA", (g, m, o) => {
  const t = g.userData.tete; if (!t) return;
  if (o.bouclier) tg(boule(g, t.r * 0.42, o.bouclier, 0, t.y + t.r * 0.42, t.z + t.r * 0.68, 0.8, 1.0, 0.55, true), "tete");
  if (o.bouclier2) tg(boule(g, t.r * 0.18, o.bouclier2, 0, t.y + t.r * 0.18, t.z + t.r * 1.05, 1, 1, 1), "tete");
});
// ---------- cormoran : oiseauA sombre à la gorge jaune ----------
etendre("cormoran", "oiseauA", (g, m, o) => {
  const t = g.userData.tete; if (!t) return;
  if (o.gorge) tg(boule(g, t.r * 0.4, o.gorge, 0, t.y - t.r * 0.52, t.z + t.r * 0.5, 1.4, 0.7, 1.0), "tete");
  if (o.joueBlanche) for (const s of COTES) tg(boule(g, t.r * 0.28, 0xf6f4ee, s * t.r * 0.55, t.y - t.r * 0.28, t.z + t.r * 0.45, 0.7, 0.8, 0.8), "tete");
  if (o.aile) grandesAiles(g, o.aile);
});

// ---------- rainette aux yeux rouges : grenouilleAncien avec de gros yeux rouges, des flancs bleus rayés de jaune, des ventouses orange ----------
// options en plus : yeuxK (taille des yeux rouges), flancs ("bleu"), cBleu, cJaune, nBarres
etendre("rainette", "grenouilleAncien", (g, m, o, grand, stade) => {
  const K = o.yeuxK ?? 1, cR = o.cOeil ?? 0xe8281c;
  for (const s of COTES) {
    tg(boule(g, 0.16 * K, cR, s * 0.29, 1.1, 0.47, 1, 1, 1, true), "tete");
    tg(boule(g, 0.1 * K, 0xff6a3a, s * 0.29, 1.1, 0.54, 1, 1, 0.8, true), "tete");
    tg(boule(g, 0.07 * K, 0x0c0808, s * 0.285, 1.1, 0.6, 0.55, 1.5 * K, 0.7), "tete");                      // la pupille en fente
    tg(boule(g, 0.03 * K, 0xffffff, s * 0.29 + s * 0.03, 1.14, 0.66), "tete");
    if (o.flancs) {
      const nb = o.nBarres ?? 3;
      for (let i = 0; i < nb; i++) {
        const z = 0.25 - i * 0.28 * (3 / nb);
        tg(boule(g, 0.12, o.cBleu ?? 0x3a74e0, s * (0.66 - Math.abs(z) * 0.18), 0.55, z, 0.35, 0.9, 1.25), "corps");
        tg(boule(g, 0.08, o.cJaune ?? 0xf8e040, s * (0.69 - Math.abs(z) * 0.18), 0.57, z, 0.22, 0.85, 0.4), "corps");
      }
    }
    if (o.cuisses) tg(boule(g, 0.2, o.cuisses, s * 0.66, 0.38, -0.42, 0.8, 0.9, 1.3), "patteAr" + (s > 0 ? "G" : "D"));
  }
  if (o.ligne) for (let i = 0; i < 6; i++) tg(boule(g, 0.05, o.ligne, 0, 1.1 - i * 0.035, -0.05 - i * 0.13, 1.3, 0.5, 1.7), "corps");
});

// ---------- quokka : petit marsupial rond, assis, au visage souriant, petites oreilles rondes, mains jointes ----------
// options : c c2 cMuseau cMains, K, tete, feuille (une feuille tenue dans les mains), joues
function quokka(o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, K = o.K ?? 1, hs = o.tete ?? 1;
  for (const s of COTES) {
    const nom = "patteAr" + (s > 0 ? "G" : "D");
    tg(boule(g, 0.26 * K, c, s * 0.34 * K, 0.3 * K, -0.1 * K, 0.95, 1.0, 1.35), nom);                          // la grosse cuisse
    tg(boule(g, 0.13 * K, o.cPieds ?? 0x6a4a34, s * 0.32 * K, 0.07 * K, 0.34 * K, 0.95, 0.5, 2.4), nom);       // le pied posé à plat
  }
  boule(g, 0.5 * K, c, 0, 0.72 * K, -0.1 * K, 0.95, 1.0, 0.9);                                              // le gros ventre rond
  boule(g, 0.42 * K, c2, 0, 0.66 * K, 0.1 * K, 0.78, 0.95, 0.55);                                            // le ventre clair
  boule(g, 0.36 * K, c, 0, 1.05 * K, -0.12 * K, 1.05, 0.9, 0.9);                                             // les épaules
  const yT = 1.42 * K, zT = 0.12 * K;
  tg(boule(g, 0.33 * K * hs, c, 0, yT, zT, 1.05, 0.95, 1.0), "tete");
  tg(boule(g, 0.17 * K * hs, o.cMuseau ?? c2, 0, yT - 0.1 * K * hs, zT + 0.3 * K * hs, 1.0, 0.8, 1.35), "tete");
  tg(boule(g, 0.06 * K * hs, 0x1c1618, 0, yT - 0.04 * K * hs, zT + 0.5 * K * hs, 1.3, 0.9, 1), "tete");     // le nez noir
  for (const s of COTES) {
    tg(boule(g, 0.075 * K * hs, c, s * 0.25 * K * hs, yT + 0.22 * K * hs, zT - 0.08 * K * hs, 1, 1, 0.5), "tete");   // petite oreille ronde
    tg(boule(g, 0.07 * K * hs, o.cJoues ?? 0xf0a894, s * 0.2 * K * hs, yT - 0.1 * K * hs, zT + 0.3 * K * hs, 1, 0.7, 0.4), "tete");   // joues roses
    oeil(g, s, 0.13 * K * hs, yT + 0.06 * K * hs, zT + 0.27 * K * hs, 0.06 * K * hs, "tete");
    if (o.joues) tg(boule(g, 0.14 * K * hs, c2, s * 0.17 * K * hs, yT - 0.1 * K * hs, zT + 0.2 * K * hs, 0.9, 0.9, 1.0), "tete");   // les bajoues bien rondes
  }
  { const sm = [], r = 0.09 * K * hs; for (let i = -3; i <= 3; i++) sm.push([i * r * 0.55, yT - 0.19 * K * hs + 0.05 * K * hs * Math.abs(i) / 3, zT + 0.5 * K * hs - Math.abs(i) * 0.012]);
    for (let i = 0; i < sm.length - 1; i++) tg(lien(g, [sm[i][0], sm[i][1] + 0.02, sm[i][2]], [sm[i + 1][0], sm[i + 1][1] + 0.02, sm[i + 1][2]], 0.012, 0.012, 0x5a3a2a, 4), "tete"); }
  for (const s of COTES) {                                                                                   // les bras, mains jointes sur le ventre
    const nom = "patteAv" + (s > 0 ? "G" : "D");
    tg(lien(g, [s * 0.36 * K, 1.1 * K, 0.05], [s * 0.3 * K, 0.78 * K, 0.38 * K], 0.1 * K, 0.075 * K, c, 7), nom);
    tg(boule(g, 0.08 * K, o.cMains ?? c2, s * 0.2 * K, 0.76 * K, 0.5 * K), nom);
  }
  if (o.feuille) { const f = tg(boule(g, 0.16 * K, o.feuille, 0, 0.78 * K, 0.58 * K, 1.5, 0.1, 1.1), "patteAvG"); f.rotation.set(0.3, 0.4, 0.3); }
  for (let i = 0; i < 5; i++) tg(boule(g, (0.075 - i * 0.008) * K, i < 2 ? c : (o.cQueue ?? 0xb08468), 0, (0.26 - i * 0.045) * K, (-0.6 - i * 0.14) * K, 1, 1, 1.3), "queue");   // la queue fine et nue
  g.userData.piv = { tete: [0, 1.15 * K, 0.1], queue: [0, 0.3 * K, -0.5 * K], patteArG: [0.34 * K, 0.5 * K, -0.1], patteArD: [-0.34 * K, 0.5 * K, -0.1], patteAvG: [0.3 * K, 1.0 * K, 0.1], patteAvD: [-0.3 * K, 1.0 * K, 0.1] };
  marquerTete(g, yT, zT, 0.33 * K * hs, yT - 0.25 * K, zT - 0.1, -1.0);
  return g;
}
FORMES.quokka = quokka;
ANIM.quokka = (o, grand, g) => ({ mode: "saut", p: g.userData.piv, c: () => null });

// ---------- bigorneau : escargot de mer au pied clair, deux tentacules, coquille en cône spiralé à côtes ----------
// options : c (coquille) c2 (bandes) cPied cTete, n (nombre de tours), H (hauteur), cotes, balanes, algues, couvercle
function bigorneau(o, grand, stade) {
  const g = new THREE.Group(), K = o.K ?? 1, c = o.c, c2 = o.c2 ?? c, cp = o.cPied ?? 0xd8d2c0, n = o.n ?? 6, H = o.H ?? 1;
  boule(g, 0.4 * K, cp, 0, 0.22 * K, 0.0, 0.85, 0.42, 1.9);                                                // le pied
  boule(g, 0.26 * K, cp, 0, 0.26 * K, -0.7 * K, 0.7, 0.45, 1.2);
  let n0 = g.children.length;
  boule(g, 0.27 * K, o.cTete ?? cp, 0, 0.5 * K, 0.78 * K, 1, 1.05, 1.0);                                    // la tête
  for (const s of COTES) oeil(g, s, 0.15 * K, 0.58 * K, 0.98 * K, 0.06 * K);
  for (const s of COTES) boule(g, 0.06 * K, 0xe8a6a0, s * 0.19 * K, 0.42 * K, 0.96 * K, 1, 0.7, 0.5);
  courbe(g, [[-0.08 * K, 0.4 * K, 1.03 * K], [0, 0.37 * K, 1.06 * K], [0.08 * K, 0.4 * K, 1.03 * K]], 0.011, 0.011, 0x4a2c28, 4);
  for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "tete";
  n0 = g.children.length;
  for (const s of COTES) courbe(g, [[s * 0.1 * K, 0.72 * K, 0.82 * K], [s * 0.2 * K, 0.95 * K, 0.88 * K], [s * 0.26 * K, 1.1 * K, 0.92 * K]], 0.03, 0.02, cp, 5);
  for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "tentacules";
  // la coquille : un cône spiralé (des tours de plus en plus petits qui s'empilent vers l'arrière et le haut)
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), r = (0.5 - 0.38 * u) * K, y = (0.6 + 1.02 * u * H) * K, z = (-0.36 - 0.22 * u) * K;
    const m = boule(g, r, i % 2 ? c2 : c, 0, y, z, 0.92, 0.82, 0.92); m.rotation.x = -0.15;
    if (o.cotes) for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + i * 0.6; boule(g, r * 0.26, o.cCotes ?? c2, Math.sin(a) * r * 0.9, y - r * 0.05 + Math.cos(a) * r * 0.2, z + Math.cos(a) * r * 0.9, 1, 0.45, 1); }
  }
  { const r = 0.12 * K, u = 1; pic(g, r, 0.24 * K, o.cPointe ?? c, 0, (0.6 + 1.02 * H) * K + 0.1, (-0.58) * K, 0, 1, -0.4, 6); }    // la pointe
  if (o.balanes) for (let i = 0; i < o.balanes; i++) {
    const u = (i % 5) / 5 * 0.7 + 0.05, a = i * 2.3, r = (0.5 - 0.38 * u) * K;
    const y = (0.6 + 1.02 * u * H) * K + Math.sin(a) * r * 0.2, z = (-0.36 - 0.22 * u) * K - Math.cos(a) * r * 0.7, x = Math.sin(a) * r * 0.85;
    pic(g, 0.06 * K, 0.1 * K, 0xf4f0e6, x, y, z, x * 0.6, 0.7, (z + 0.4) * 0.6, 6);
  }
  if (o.algues) for (let i = 0; i < 4; i++) boule(g, 0.09 * K, o.algues, Math.sin(i * 1.9) * 0.3 * K, (1.4 + Math.cos(i * 2.2) * 0.2) * K * H, (-0.55 - (i % 2) * 0.1) * K, 1.2, 0.5, 1.5);
  for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
  g.userData.piv = { tete: [0, 0.4 * K, 0.7 * K], tentacules: [0, 0.85 * K, 0.88 * K] };
  marquerTete(g, 0.5 * K, 0.78 * K, 0.27 * K, 0.4 * K, 0.6 * K, -0.4);
  return g;
}
FORMES.bigorneau = bigorneau;
ANIM.bigorneau = (o, grand, g) => ({ mode: "ramper", p: g.userData.piv, c: () => null });

// =============================================================================================
// LES FAMILLES (stade 1 : [forme, options] ; stades suivants : ce qui change)
// =============================================================================================
ajouterEspeces({
  // ----- 275 : caracal (Feu) : chaton sable aux oreilles rondes -> caracal à pinceaux noirs
  Caraflou: ["caracal", { c: 0xd4a46c, c2: 0xf6e8d2, cMuseau: 0xf2e2c8, cOreilles: 0xd4a46c, L: 0.92, H: 0.6, W: 0.52, jambe: 0.3, jl: 0.12, tete: 1.2, museau: 0.45, oreilles: "aucune", queue: "courte", cQueue: 0xc4905a, ventre: true, earK: 0.55, cNoir: 0x3a2a22 }],
  // ----- 276 : bouvreuil (Feu) : poussin gris au poitrail rose -> bouvreuil à poitrail rouge
  Bouvrinou: ["oiseauA", { K: 0.88, c: 0xb4b4ba, c2: 0xeec8c8, cAiles: 0x96969e, cTete: 0xbcbcc2, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.14, hr: 0.34, grosYeux: true, blush: 0xf0a0a8, poitrine: 1.0, cPoitrine: 0xf0b4b8,
    duvet: 0xc8c8ce, duvet2: 0x9a9aa4, nDuvet: 26, duvetL: 0.09, bec: "conique", cBec: 0x6e6e76, cPattes: 0x8a7a78, queue: { n: 3, spread: 0.12, tl: 0.22 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x84848c }],
  // ----- 277 : poisson-clown (Eau) : jeune orange à une bande -> grand à trois bandes cerclées de noir
  Clownillon: ["poissonRecif", { c: 0xf48a28, c2: 0xf8a448, cNag: 0xf89a3c, cQueue: 0xf89a3c, cRayures: 0xfefefe, nRayures: 1, H: 0.5, Z: 0.52, W: 0.5 }],
  // ----- 278 : poule d'eau (Eau) : poussin noir à crâne rouge -> poule d'eau au bouclier rouge
  Gallinou: ["gallinule", { K: 0.85, c: 0x2c2c32, c2: 0x3a3a42, cAiles: 0x24242a, cTete: 0x30303a, cCap: 0xd8382e, bw: 0.46, bh: 0.44, bl: 0.48, tilt: 0.3, jambe: 0.14, hr: 0.32, grosYeux: true,
    duvet: 0x34343c, duvet2: 0x1e1e24, nDuvet: 28, duvetL: 0.09, bec: "court", cBec: 0xf0c040, cPattes: 0x7a9a5a, queue: { n: 3, spread: 0.1, tl: 0.16 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x1e1e24 }],
  // ----- 279 : chevreuil (Plante) : faon tacheté -> chevreuil à bois
  Brocarou: ["chevreuil", { c: 0xc47c46, c2: 0xf4e4c8, cMuseau: 0xf2e6d0, cOreilles: 0xc47c46, cPattes: 0xb26a38, L: 0.9, H: 0.58, W: 0.45, jambe: 0.5, jl: 0.07, tete: 1.0, museau: 1.6, oreilles: "aucune", queue: "courte", cQueue: 0xf6eee0, sabots: true, ventre: true, details: ["taches"], cTaches: 0xf8ecd4, nTaches: 16, rTaches: 0.05, cou: 0.1, bois: 0 }],
  // ----- 280 : rainette aux yeux rouges (Plante)
  Rubinou: ["rainette", { c: 0x72c64c, c2: 0xe6f2b4, cPattes: 0x62b840, cPads: 0xf49a3a, cBouts: 0xf49a3a, cJoues: 0xf0c0a8, yeuxK: 0.85 }],
  // ----- 281 : bouquetin (Pierre) : chevreau -> bouquetin aux grandes cornes
  Bouquetou: ["bouquetin", { c: 0xb8946a, c2: 0xf0e4cc, cMuseau: 0xf0e6d4, cOreilles: 0xa88256, cPattes: 0xa88256, L: 0.92, H: 0.6, W: 0.5, jambe: 0.4, jl: 0.09, tete: 1.05, museau: 0.9, oreilles: "courtes", queue: "courte", cQueue: 0x4a3a2c, sabots: true, ventre: true, cornes: 0.28 }],
  // ----- 282 : bigorneau (Pierre)
  Bigornou: ["bigorneau", { c: 0x6a6a68, c2: 0x8a8a84, cPied: 0xdad4c4, n: 5, H: 0.8, K: 0.9 }],
  // ----- 283 : quokka (Terre)
  Quokinou: ["quokka", { c: 0xa87850, c2: 0xe0c8a4, cMuseau: 0xd8bc98, cMains: 0xc8a078, K: 0.9, tete: 1.1 }],
  // ----- 284 : faisan (Terre) : poussin rayé -> faisan au collier blanc et à la longue queue
  Faisanou: ["oiseauA", { K: 0.88, c: 0xd8b86a, c2: 0xf0e0b0, cAiles: 0xb89048, cTete: 0xe2c476, bw: 0.48, bh: 0.48, bl: 0.52, tilt: 0.3, jambe: 0.2, hr: 0.32, grosYeux: true, blush: 0xf0a888,
    duvet: 0xe6c880, duvet2: 0x7a5a30, nDuvet: 30, duvetL: 0.09, bec: "court", cBec: 0xd8b090, cPattes: 0xd8b090, taches: { col: 0x6a4a2a, n: 8, r: 0.05, forme: "trait" }, queue: { n: 3, spread: 0.1, tl: 0.2, up: 0.1 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xa07a40 }],
  // ----- 285 : perruche ondulée (Air)
  Ondulou: ["oiseauA", { K: 0.82, c: 0xf2ea9c, c2: 0xfaf4c8, cAiles: 0xe4da7c, cTete: 0xf6f0a8, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.14, hr: 0.34, grosYeux: true, blush: 0xf4a8a8,
    duvet: 0xf8f2b4, duvet2: 0xe0d478, nDuvet: 26, duvetL: 0.09, bec: "court", cBec: 0xf0a4ac, cPattes: 0xe8b4a8, queue: { n: 3, spread: 0.1, tl: 0.22, up: 0.1 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xd8cc6c }],
  // ----- 286 : papillon monarque (Air) : chenille rayée -> monarque
  Monarquet: ["chenilleA", { c: 0xf4f0c0, c2: 0xe8e4a0, cLigne: 0xf4d628, cTache: 0x1c1a1a, cPoil: 0x2a2626 }],
  // ----- 287 : girafe (Électrique)
  Girafinou: ["girafe", { c: 0xe8b85a, c2: 0xf6e4b4, cMuseau: 0xf0dcb0, cOreilles: 0xe8b85a, L: 0.85, H: 0.58, W: 0.42, jambe: 0.65, jl: 0.075, cou: 0.4, tete: 0.92, museau: 0.8, oreilles: "petites", queue: "pompon", cQueue: 0x4a3220, sabots: true, details: ["taches"], cTaches: 0xb0682c, nTaches: 14, rTaches: 0.07, ossi: 0.7, cOssi: 0x6a4a30 }],
  // ----- 288 : guêpier (Électrique)
  Guépinou: ["oiseauA", { K: 0.84, c: 0xb4d070, c2: 0xe0ec9c, cAiles: 0x9cc060, cTete: 0xbcd478, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.14, hr: 0.34, grosYeux: true, blush: 0xf4b098,
    duvet: 0xc8dc88, duvet2: 0x90b050, nDuvet: 26, duvetL: 0.09, bec: "fin", cBec: 0x3a3430, cPattes: 0xc09078, queue: { n: 3, spread: 0.1, tl: 0.22 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x88aa50 }],
  // ----- 289 : percheron (Métal)
  Percherou: ["chevalTrait", { c: 0xaeb0b6, c2: 0xd2d4d8, cCrin: 0xc0c2c8, cMuseau: 0xc4c6cc, cSabots: 0x4a4a52, L: 0.82, H: 0.66, W: 0.58, jambe: 0.42, jl: 0.1, cou: 0.45, tete: 1.15, crinK: 0.6, queueK: 0.6, ventre: true, details: ["taches"], cTaches: 0x8c8e96, nTaches: 10 }],
  // ----- 290 : cormoran (Métal)
  Cormorin: ["cormoran", { K: 0.88, c: 0x3a3c42, c2: 0x484a52, cAiles: 0x303238, cTete: 0x3e4046, bw: 0.48, bh: 0.5, bl: 0.52, tilt: 0.5, jambe: 0.14, hr: 0.34, grosYeux: true,
    duvet: 0x44464e, duvet2: 0x2a2c32, nDuvet: 30, duvetL: 0.1, bec: "crochu", cBec: 0x8a8e96, cPattes: 0x4a4a52, palmes: true, queue: { n: 3, spread: 0.08, tl: 0.2, up: -0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x2a2c32 }],
  // ----- 291 : loup arctique (Glace)
  Louvarin: ["quadrupede", { c: 0xece8de, c2: 0xfaf8f2, cMuseau: 0xe6e0d4, cOreilles: 0xe0dacc, cPattes: 0xf2eee6, L: 0.9, H: 0.64, W: 0.6, jambe: 0.3, jl: 0.15, tete: 1.18, museau: 0.8, oreilles: "rondes", queue: "courte", cQueue: 0xece8de, ventre: true }],
  // ----- 292 : pétrel des neiges (Glace)
  Pétrelin: ["oiseauA", { K: 0.84, c: 0xfafafa, c2: 0xffffff, cAiles: 0xf0f2f6, cTete: 0xfcfcfc, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.12, hr: 0.34, grosYeux: true, blush: 0xf0c0c8,
    duvet: 0xffffff, duvet2: 0xe4e8ee, nDuvet: 28, duvetL: 0.1, bec: "court", cBec: 0x2a2a30, cPattes: 0x8a8e98, queue: { n: 3, spread: 0.1, tl: 0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xe6eaf0 }],
}, {
  Caraflou: [{ c: 0xc8743a, c2: 0xf6e8d0, cOreilles: 0xc8743a, L: 1.06, H: 0.68, jambe: 0.42, tete: 1.05, museau: 0.5, queue: "longue", cQueue: 0xc07034, earK: 1.1, pinceau: 0.18, cNoir: 0x201a18, details: ["joueBlanche", "masque"], cJoues: 0xf8f0e2 },
    { c: 0xb4592a, c2: 0xf4e2c8, cOreilles: 0xb4592a, L: 1.2, H: 0.78, W: 0.55, jambe: 0.55, jl: 0.11, tete: 1.0, queue: "longue", cQueue: 0xa44e22, earK: 1.7, pinceau: 0.34, details: ["joueBlanche", "masque", "larmes"], cJoues: 0xf8f0e2, barbe: true }],
  Bouvrinou: [{ c: 0x8c909a, c2: 0xee9f88, cAiles: 0x2a2a32, cTete: 0x8c909a, cCap: 0x20202a, cPoitrine: 0xee9f88, poitrine: 1.15, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, bw: 0.46, bl: 0.56, bec: "conique", cBec: 0x2a2a30, barres: 0xf4f4f4, nBarres: 1, cPrim: 0x24242c, queue: { n: 3, spread: 0.1, tl: 0.34, c2: 0x24242c }, cQueue: 0x24242c },
    { K: 1.12, c: 0x7a8088, c2: 0xe44a3c, cAiles: 0x1e1e26, cTete: 0x7a8088, cCap: 0x14141a, cPoitrine: 0xe03a30, poitrine: 1.4, cBavoir: 0x14141a, bavoirK: 0.5, bw: 0.5, bh: 0.54, bl: 0.6, hr: 0.3, barres: 0xfafafa, nBarres: 2, cPrim: 0x1a1a22, cCulotte: 0xf6f6f6, queue: { n: 3, spread: 0.1, tl: 0.4, c2: 0x1a1a22, bout: 0xf4f4f4 } }],
  Clownillon: [{ c: 0xf06a14, c2: 0xf88a30, cNag: 0xf07a20, cQueue: 0xf07a20, nRayures: 3, H: 0.62, Z: 0.66, W: 0.56, cBordRayures: 0x1c1c22, cBordNag: 0x1c1c22 }],
  Gallinou: [{ K: 1.06, c: 0x3c4048, c2: 0x50545c, cAiles: 0x5a5a48, cTete: 0x2a2e36, cCap: undefined, bw: 0.46, bh: 0.5, bl: 0.68, tilt: 0.14, jambe: 0.42, hr: 0.28, grosYeux: false, duvet: undefined, blush: undefined, bec: "court", cBec: 0xe83a2a, cPattes: 0x9cc24c, orteil: 0.3, barres: 0xf4f4f4, nBarres: 3, cBarre: 0xf4f4f4, bouclier: 0xe83a2a, queue: { n: 3, spread: 0.12, tl: 0.2, up: 0.45, bout: 0xf6f6f6 }, cPrim: 0x3a3a34 }],
  Brocarou: [{ c: 0x9c6a3a, c2: 0xe8d6b4, cOreilles: 0x9c6a3a, cPattes: 0x8a5a30, L: 1.05, H: 0.62, W: 0.46, jambe: 0.6, jl: 0.075, tete: 1.0, cou: 0.18, details: [], bois: 0.5, miroir: true, cBois: 0x7a6248, queue: "courte", cQueue: 0x9c6a3a },
    { c: 0x8a5a34, c2: 0xe4d2b0, cOreilles: 0x8a5a34, cPattes: 0x7a5030, L: 1.2, H: 0.7, W: 0.5, jambe: 0.72, jl: 0.08, tete: 1.0, cou: 0.34, details: [], bois: 1, miroir: true, masque: true, cBois: 0x5a4430 }],
  Rubinou: [{ c: 0x5cc03a, cPattes: 0x4ea830, yeuxK: 1.15, flancs: true, nBarres: 3, cBleu: 0x3a74e0, ligne: 0xb6ec86, K: 1 },
    { c: 0x4cb82e, c2: 0xf6f8c0, cPattes: 0x3ea028, yeuxK: 1.45, flancs: true, nBarres: 4, cBleu: 0x2a64e0, cJaune: 0xfbe848, cuisses: 0xf08a2c, ligne: 0xd8f6a0, cPads: 0xf0801c, cBouts: 0xf0801c, fx: ["sourcils"], cSourcils: 0x3a9a28 }],
  Bouquetou: [{ c: 0x8c6c48, c2: 0xe8dcc4, cOreilles: 0x7a5a3a, cPattes: 0x7a5a3a, cape: 0x6a4e34, L: 1.05, H: 0.7, W: 0.56, jambe: 0.5, tete: 1.05, cornes: 0.65, barbe: 0.9, anneaux: true, cAnneaux: 0x9a8660, queueNoire: true },
    { c: 0x7a5e42, c2: 0xd8ccb2, cOreilles: 0x6a4e34, cPattes: 0x6a4e34, cape: 0x5a4430, L: 1.2, H: 0.84, W: 0.68, jambe: 0.56, jl: 0.1, tete: 1.1, museau: 1.0, cornes: 1.25, barbe: 1.3, anneaux: true, cAnneaux: 0x8a7650, cCornes: 0xd6c6a0 }],
  Bigornou: [{ c: 0x4a4a4c, c2: 0x6e6e6c, cPied: 0xd2ccba, n: 7, H: 1.0, K: 1.0, cotes: true, cCotes: 0x8a8a86 },
    { c: 0x3a3a3e, c2: 0x5e5e5e, cPied: 0xcac4b0, n: 8, H: 1.25, K: 1.05, cotes: true, cCotes: 0x7a7a76, balanes: 11, algues: 0x4a8a3a, cPointe: 0x6a6a68 }],
  Quokinou: [{ c: 0x9c6c44, c2: 0xd8bc94, cMuseau: 0xd2b48c, K: 1.0, tete: 1.05, joues: true },
    { c: 0x8a5a38, c2: 0xd0b088, cMuseau: 0xcaa880, cMains: 0xb88860, K: 1.1, tete: 1.0, joues: true, feuille: 0x5ab04a }],
  Faisanou: [{ K: 0.98, c: 0xa87a44, c2: 0xcfa466, cAiles: 0x96683a, cTete: 0x967452, cJoue: 0xd8402e, hr: 0.27, grosYeux: false, duvet: undefined, blush: undefined, bl: 0.68, bw: 0.46, tilt: 0.2, jambe: 0.3, bec: "court", cBec: 0xd8c8a0, taches: { col: 0x4a3018, n: 16, r: 0.05 }, queue: { n: 3, spread: 0.05, tl: 0.9, up: -0.1, c2: 0x6a4828, pointu: true }, cPrim: 0x7a5230, pointeL: 0.3, wlK: 1.0 },
    { K: 1.12, c: 0xb8622c, c2: 0xc87c3c, cAiles: 0x9a4a1e, cTete: 0x1f8a5a, cCou: 0x1f8a5a, collier: 0xf8f4ea, cJoue: 0xe02a22, cBavoir: 0xb8501e, bavoirK: 1.1, cPoitrine: 0xb0481c, poitrine: 1.2, hr: 0.27, bl: 0.74, jambe: 0.36, cBec: 0xeadcaa, taches: { col: 0x1c1410, n: 22, r: 0.055 }, queue: { n: 5, spread: 0.035, tl: 1.4, up: -0.12, c2: 0x5a3a1a, pointu: true }, cPrim: 0x6a3a18, pointeL: 0.5, cou: 0.1 }],
  Ondulou: [{ K: 0.98, c: 0x9ed25c, c2: 0xdcee90, cAiles: 0x86bc48, cTete: 0xf6e660, cJoue: 0x4a8ae4, cMasque: 0x4a8ae4, hr: 0.3, grosYeux: false, duvet: undefined, blush: undefined, bw: 0.42, bh: 0.46, bl: 0.62, tilt: 0.5, jambe: 0.1, barres: 0x24242a, nBarres: 4, cBarre: 0x24242a, cPrim: 0x3a3a3e, queue: { n: 3, spread: 0.06, tl: 0.5, c2: 0x3a82d8 }, cQueue: 0x3a82d8, pointeL: 0.3, wlK: 1.0 },
    { K: 1.1, c: 0x40bc58, c2: 0x7ad668, cAiles: 0x2fa048, cTete: 0xfae24a, cJoue: 0x2f7ae6, hr: 0.3, bw: 0.42, bl: 0.66, tilt: 0.55, taches: { col: 0x1c1c22, n: 4, r: 0.045, f: "p", long: 0.25, dec: 0.5 }, barres: 0x1c1c22, nBarres: 5, cBarre: 0x1c1c22, cPrim: 0x1c4a8a, queue: { n: 3, spread: 0.04, tl: 0.95, up: -0.25, c2: 0x2a6ad8 }, cQueue: 0x2a6ad8, pointeL: 0.5, cPattes: 0xb8a898 }],
  Monarquet: [["papillonA", { K: 1.0, cBleu: 0xf08a22, cBleu2: 0xf8a238, cClair: 0xf8c466, cBord: 0x1a1616, cDuvet: 0xe89a3a, cCorps: 0x1e1a1a, cOrange: 0xf8f4ea, cFrange: 0xfafafa }]],
  Girafinou: [{ c: 0xe4b04e, L: 1.0, H: 0.62, W: 0.46, jambe: 0.9, cou: 1.0, tete: 0.9, nTaches: 20, rTaches: 0.08, ossi: 0.9, mane: 6, cMane: 0x8a5a2a, queueTouffe: true },
    { c: 0xdea440, c2: 0xf2d9a4, L: 1.15, H: 0.7, W: 0.5, jambe: 1.12, jl: 0.085, cou: 1.65, tete: 0.9, nTaches: 28, rTaches: 0.095, cTaches: 0x96521e, ossi: 1.15, mane: 9, cMane: 0x6a3e1c, queueTouffe: true }],
  Guépinou: [{ K: 1.04, c: 0x5cb8a8, c2: 0x7cd0c0, cAiles: 0x4aa898, cTete: 0xd8884a, cCap: 0x9a5a30, cMasque: 0x1c1a1a, cBavoir: 0xf8d438, bavoirK: 0.95, hr: 0.28, grosYeux: false, duvet: undefined, blush: undefined, bw: 0.42, bh: 0.44, bl: 0.7, tilt: 0.42, jambe: 0.12, bec: "fin", becL: 1.4, cBec: 0x1e1c1a, cPrim: 0x3a9a88, cPattes: 0xb86a4a, queue: { n: 3, spread: 0.06, tl: 0.7, c2: 0x3a9a88 }, cQueue: 0x3a9a88, pointeL: 0.4, wlK: 1.0, cCouv: 0xd8824a, barres: 0x2c6a5a, nBarres: 2 }],
  Percherou: [{ L: 1.02, H: 0.8, W: 0.72, jambe: 0.5, jl: 0.12, cou: 0.55, tete: 1.1, crinK: 1.05, queueK: 1.05, c: 0x9a9ca4, c2: 0xc4c6cc, cCrin: 0xaeb0b8, chaussettes: 0xdcdee2, nTaches: 14, fanonK: 1.0, toupet: true },
    { L: 1.2, H: 0.96, W: 0.88, jambe: 0.6, jl: 0.145, cou: 0.66, tete: 1.0, crinK: 1.25, queueK: 1.4, c: 0x7c8492, c2: 0xaab2bc, cCrin: 0xdde2e8, cPattes: 0x727a88, chaussettes: 0xe8ecf0, cSabots: 0x3a3e48, nTaches: 8, cTaches: 0x9aa2ae, fanonK: 1.6, toupet: true, poitrail: true }],
  Cormorin: [{ K: 1.02, c: 0x5a4a42, c2: 0xd8d0c0, cAiles: 0x4a3c36, cTete: 0x5e4e46, duvet: undefined, hr: 0.3, grosYeux: false, tilt: 0.75, bw: 0.44, bh: 0.52, bl: 0.62, cou: 0.35, couAv: 0.1, gorge: 0xe8c850, bec: "crochu", cBec: 0x9a9690, cPrim: 0x3a2e2a, queue: { n: 3, spread: 0.08, tl: 0.36, up: -0.5 }, cQueue: 0x3a2e2a },
    { K: 1.12, c: 0x1e2430, c2: 0x2a3240, cAiles: 0x2e3a4a, cTete: 0x1a2028, cCouv: 0x3a4a60, cPrim: 0x161c26, cPrim2: 0x1e2634, gorge: 0xf0c030, joueBlanche: true, ailes: "ouvertes", wl: 0.01, wd: 0.01, nPrim: 0, nSec: 0, tilt: 0.85, cou: 0.5, bec: "crochu", cBec: 0x8a8e96, queue: { n: 3, spread: 0.06, tl: 0.5, up: -0.6 }, cQueue: 0x161c26,
      aile: { lev: 0.25, sw: 0.0, chordDir: [0, -0.9, -0.3], span: 1.0, chord: 1.2, nSeg: 3, cA: 0x232c3a, cA2: 0x2e3a4c, cBout: 0x151a24, cBord: 0x3a4658 } }],
  Louvarin: [{ c: 0xe8e4da, L: 1.05, H: 0.72, W: 0.58, jambe: 0.5, jl: 0.12, tete: 1.08, museau: 1.5, oreilles: "pointues", queue: "touffue", cQueue: 0xf2eee6, details: ["joueBlanche"], cJoues: 0xfaf8f2 },
    ["loupArctique", { c: 0xf0eee8, c2: 0xfdfdfb, cFourrure: 0xfdfdfb, cMuseau: 0xdcd8cc, L: 1.28, H: 0.88, W: 0.72, jambe: 0.62, jl: 0.13, tete: 1.05, museau: 1.7, oreilles: "pointues", queue: "touffue", cQueue: 0xf6f4ee, queueK: 1.25, details: [], cDos: 0xd2d2d4 }]],
  Pétrelin: [{ K: 1.02, c: 0xfafcfe, cAiles: 0xeef2f8, cTete: 0xfcfeff, duvet: undefined, blush: undefined, hr: 0.3, grosYeux: false, cOeil: 0x1a1a22, bw: 0.44, bl: 0.64, tilt: 0.28, jambe: 0.1, bec: "court", cBec: 0x22222a, cPrim: 0xe2e8f0, wlK: 1.1, pointeL: 0.4, queue: { n: 3, spread: 0.08, tl: 0.34 } },
    ["oiseauAiles", { K: 1.14, c: 0xffffff, c2: 0xfafcff, cAiles: 0xf4f8fc, cOeil: 0x1a1a22, ailes: "ouvertes", wl: 0.01, wd: 0.01, nPrim: 0, nSec: 0, tilt: 0.32, bw: 0.46, bl: 0.68, bec: "court", cBec: 0x22222a, queue: { n: 3, spread: 0.06, tl: 0.42 },
      aile: { lev: 0.3, sw: 0.0, chordDir: [0, 0.8, -0.6], span: 1.15, chord: 1.2, nSeg: 3, cA: 0xffffff, cA2: 0xf0f4fa, cBout: 0xdde5f0, cBord: 0xe6ecf6 } }]],
});
//@@SUITE@@
})();
