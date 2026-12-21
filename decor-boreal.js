// decor-boreal.js : le DÉCOR du monde 3, « Les Cimes Boréales » (Codeur 397, villages et décor du monde 3, voir CONCEPTION-MONDES.md et BUGS.md « Codeur 397 »).
// Sapins et mélèzes enneigés, rochers coiffés de neige, blocs de glace, congères, buissons de baies, touffes et mousse de toundra, cairns,
// traces de pattes dans la neige, pontons et barques au fjord, et autour du sommet : un cercle de pierres dressées douces, un mât à bannière, des bancs de pierre.
// Branchement : decor.js (Codeur 386) appelle monde.profil.decor(scene, monde) quand le profil a cette fonction : on la pose ici sur PROFILS_MONDE[3] (monde-3.js).
// MÊME TECHNIQUE LÉGÈRE que decor-iles.js : rien n'est instancié, tout est « cuit » en quelques maillages (un par carré de 100 m, couleurs dans les sommets),
//   un maillage de bois pour pontons et barques, aucune ombre portée, un seul matériau partagé.
// Codeur 407 : le profil.ciel.aurores est lu ici (un maillage additif de 3 rubans, la nuit seulement, qui suit la caméra vers le nord), le sommet a des cairns (avec obstacle), 6 lagopèdes, 2 guirlandes de fanions qui bougent et des flocons ; tout est nettoyé par monde.dispose().
// COLLISIONS (monde.ajouterObstacles) : seulement les troncs (r 0,4), les gros rochers (> 0,8 m) et les pierres dressées ; jamais à moins de 3 m de l'eau.
//   Pontons, barques, blocs de glace, congères, buissons, touffes, cairns, traces : AUCUN obstacle (la barque du joueur passe partout).
// Hasard : générateur à graine fixe, le décor est toujours le même. Chargé seulement en mode d'essai (bateau.js) tant que le monde 3 n'est pas branché dans index.html.
"use strict";
(function () {
  if (typeof PROFILS_MONDE === "undefined" || !PROFILS_MONDE[3] || typeof THREE === "undefined") return;

  // ---------- hasard à graine ----------
  let sem = 397;
  function alea() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  const entre = (a, b) => a + (b - a) * alea();
  const choisir = (l) => l[Math.floor(alea() * l.length)];

  // ---------- couleurs ----------
  const _cc = {};
  function coul(hex) { return _cc[hex] || (_cc[hex] = new THREE.Color(hex)); }
  function nuance(hex, k) { const c = coul(hex); return [Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)]; }

  // ---------- le constructeur de triangles (une liste par carré de 100 m) ----------
  function Cuiseur() { this.p = []; this.c = []; this.n = 0; }
  Cuiseur.prototype.tri = function (a, b, c, rgb) {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.c.push(rgb[0], rgb[1], rgb[2], rgb[0], rgb[1], rgb[2], rgb[0], rgb[1], rgb[2]); this.n++;
  };
  Cuiseur.prototype.quad = function (a, b, c, d, rgb) { this.tri(a, b, c, rgb); this.tri(a, c, d, rgb); };
  // un cylindre (ou tronc) oblique de p0 à p1, sans les bouchons
  Cuiseur.prototype.cyl = function (p0, p1, r0, r1, n, rgb) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], L = Math.hypot(dx, dy, dz) || 1;
    const d = [dx / L, dy / L, dz / L];
    let u = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; const lv = Math.hypot(v[0], v[1], v[2]) || 1; v = [v[0] / lv, v[1] / lv, v[2] / lv];
    u = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]];
    const bas = [], haut = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const o = [u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa];
      bas.push([p0[0] + o[0] * r0, p0[1] + o[1] * r0, p0[2] + o[2] * r0]);
      haut.push([p1[0] + o[0] * r1, p1[1] + o[1] * r1, p1[2] + o[2] * r1]);
    }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(bas[i], bas[j], haut[j], haut[i], rgb); }
  };
  // un cône (base ronde, pointe)
  Cuiseur.prototype.cone = function (base, pointe, r, n, rgb) {
    const dx = pointe[0] - base[0], dy = pointe[1] - base[1], dz = pointe[2] - base[2], L = Math.hypot(dx, dy, dz) || 1;
    const d = [dx / L, dy / L, dz / L];
    let u = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; const lv = Math.hypot(v[0], v[1], v[2]) || 1; v = [v[0] / lv, v[1] / lv, v[2] / lv];
    u = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]];
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); pts.push([base[0] + (u[0] * ca + v[0] * sa) * r, base[1] + (u[1] * ca + v[1] * sa) * r, base[2] + (u[2] * ca + v[2] * sa) * r]); }
    for (let i = 0; i < n; i++) this.tri(pts[i], pts[(i + 1) % n], pointe, rgb);
  };
  // une boule irrégulière (icosaèdre déformé, 20 triangles), plus claire vers le haut
  const IC = (() => {
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; });
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    return { V, F };
  })();
  Cuiseur.prototype.boule = function (cx, cy, cz, rx, ry, rz, hex, jit, clair) {
    const P = IC.V.map(p => { const k = 1 + (alea() - 0.5) * 2 * (jit || 0); return [cx + p[0] * rx * k, cy + p[1] * ry * k, cz + p[2] * rz * k]; });
    for (const f of IC.F) {
      const m = (IC.V[f[0]][1] + IC.V[f[1]][1] + IC.V[f[2]][1]) / 3;
      this.tri(P[f[0]], P[f[1]], P[f[2]], nuance(hex, 1 + m * (clair === undefined ? 0.22 : clair)));
    }
  };
  // une petite pierre précieuse à 8 faces (fleurs, noix de coco)
  Cuiseur.prototype.octo = function (cx, cy, cz, r, rgb) {
    const a = [cx + r, cy, cz], b = [cx - r, cy, cz], c = [cx, cy + r, cz], d = [cx, cy - r, cz], e = [cx, cy, cz + r], f = [cx, cy, cz - r];
    this.tri(a, c, e, rgb); this.tri(e, c, b, rgb); this.tri(b, c, f, rgb); this.tri(f, c, a, rgb);
    this.tri(e, d, a, rgb); this.tri(b, d, e, rgb); this.tri(f, d, b, rgb); this.tri(a, d, f, rgb);
  };
  // une feuille arquée : de la base vers le bout, qui retombe (segs bandes)
  Cuiseur.prototype.feuille = function (bx, by, bz, ang, len, larg, monte, retombe, segs, rgb) {
    const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, pz = ca;
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, d = len * t, y = by + monte * t - retombe * t * t, w = larg * (Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI * 0.62) * 0.9 + 0.1) * (1 - t * 0.75);
      const cur = [[bx + ca * d - px * w, y, bz + sa * d - pz * w], [bx + ca * d + px * w, y, bz + sa * d + pz * w]];
      if (prev) this.quad(prev[0], prev[1], cur[1], cur[0], nuance2(rgb, 0.92 + t * 0.2));
      prev = cur;
    }
  };
  function nuance2(rgb, k) { return [Math.min(1, rgb[0] * k), Math.min(1, rgb[1] * k), Math.min(1, rgb[2] * k)]; }
  // une boîte tournée autour de y (pontons, barques)
  Cuiseur.prototype.boite = function (cx, cy, cz, sx, sy, sz, rot, hex, k) {
    const c = Math.cos(rot), s = Math.sin(rot), rgb = nuance(hex, k || 1);
    const pt = (lx, ly, lz) => [cx + lx * c + lz * s, cy + ly, cz - lx * s + lz * c];
    const x = sx / 2, y = sy / 2, z = sz / 2;
    const A = pt(-x, -y, -z), B = pt(x, -y, -z), C = pt(x, y, -z), D = pt(-x, y, -z), E = pt(-x, -y, z), F = pt(x, -y, z), G = pt(x, y, z), H = pt(-x, y, z);
    this.quad(D, C, G, H, nuance2(rgb, 1.12)); this.quad(E, F, B, A, nuance2(rgb, 0.6));
    this.quad(H, G, F, E, nuance2(rgb, 0.95)); this.quad(C, D, A, B, nuance2(rgb, 0.85));
    this.quad(G, C, B, F, nuance2(rgb, 0.8)); this.quad(D, H, E, A, nuance2(rgb, 0.8));
  };

  // ---------- les objets du décor ----------
  const NEIGE = [0.95, 0.97, 0.99];
  const rgbHex = (hex) => { const c = coul(hex); return [c.r, c.g, c.b]; };
  // un sapin : tronc, quatre étages de branches vert sombre, la moitié haute de chaque étage sous la neige
  function sapin(b, x, y, z, haut, vert) {
    const s = haut / 5, nt = 4, v = rgbHex(vert);
    b.cyl([x, y - 0.15, z], [x, y + haut * 0.3, z], 0.17 * Math.max(0.7, s), 0.11, 5, nuance(0x5a4636, 1));
    for (let i = 0; i < nt; i++) {
      const rr = s * (1.5 - i * 0.34), y0 = y + haut * (0.15 + i * 0.2), H = haut * 0.3, f = 0.36;
      b.cone([x, y0, z], [x, y0 + H, z], rr, 6, nuance2(v, 0.88 + i * 0.07));
      b.cone([x, y0 + f * H, z], [x, y0 + H + 0.05, z], rr * (1 - f) + 0.05, 6, NEIGE);
    }
  }
  // un mélèze : plus fin, plus clair, branches en bouquets légers (vert doux et un peu d'or), quelques plaques de neige
  function meleze(b, x, y, z, haut, vert) {
    const s = haut / 6, v = rgbHex(vert);
    b.cyl([x, y - 0.15, z], [x + 0.05, y + haut * 0.55, z], 0.15 * Math.max(0.7, s), 0.09, 5, nuance(0x7a5a45, 1));
    b.cyl([x + 0.05, y + haut * 0.55, z], [x, y + haut * 0.95, z], 0.09, 0.03, 4, nuance(0x7a5a45, 1.05));
    for (let i = 0; i < 4; i++) {
      const rr = s * (1.0 - i * 0.2), y0 = y + haut * (0.28 + i * 0.17), H = haut * 0.26;
      b.cone([x, y0, z], [x, y0 + H, z], rr, 6, nuance2(v, 0.9 + i * 0.07));
      if (i === 3 || alea() < 0.45) b.cone([x, y0 + H * 0.55, z], [x, y0 + H + 0.04, z], rr * 0.45 + 0.04, 6, NEIGE);
    }
  }
  function rocher(b, x, y, z, r, couleurs, neige) {
    const h = choisir(couleurs), ry = r * 0.72;
    b.boule(x, y + r * 0.35, z, r, ry, r * entre(0.8, 1.1), h, 0.2, 0.28);
    if (r > 0.9 && alea() < 0.6) b.boule(x + r * entre(-0.9, 0.9), y + r * 0.18, z + r * entre(-0.9, 0.9), r * 0.5, r * 0.4, r * 0.5, h, 0.2, 0.28);
    if (neige) b.boule(x, y + r * 0.35 + ry * 0.62, z, r * 0.78, ry * 0.36, r * 0.7, 0xeef3f8, 0.1, 0.05);
  }
  // un bloc de glace : trois éclats pointus bleu clair
  function glace(b, x, y, z, taille) {
    const n = 2 + Math.floor(alea() * 2), c = choisir([0xb4def0, 0xa6d4ec, 0xc4e6f4]);
    for (let i = 0; i < n; i++) {
      const a = alea() * 6.28, d = i ? 0.35 * taille : 0, hh = entre(0.7, 1.5) * taille * (i ? 0.7 : 1);
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      b.cyl([px, y - 0.05, pz], [px, y + hh * 0.7, pz], 0.34 * taille, 0.26 * taille, 5, nuance(c, 0.95 + alea() * 0.1));
      b.cone([px, y + hh * 0.7, pz], [px + (alea() - 0.5) * 0.2, y + hh, pz + (alea() - 0.5) * 0.2], 0.26 * taille, 5, nuance(c, 1.08));
    }
  }
  function congere(b, x, y, z, taille) { b.boule(x, y + 0.04, z, entre(1.1, 2.2) * taille, entre(0.28, 0.45) * taille, entre(0.6, 1.1) * taille, 0xeef4fa, 0.07, 0.05); }
  // un buisson de baies : branches brunes, feuilles sombres, baies rouges ou bleues, un peu de neige
  function baies(b, x, y, z, taille) {
    const v = choisir([0x5a6e48, 0x4f6a4a, 0x6a6a46]), bc = choisir([0xd8453a, 0x5a6ac8, 0xe86a3a]);
    b.boule(x, y + 0.4 * taille, z, 0.7 * taille, 0.5 * taille, 0.7 * taille, v, 0.14);
    for (let i = 0; i < 5; i++) { const a = alea() * 6.28, d = 0.55 * taille * Math.sqrt(alea()); b.octo(x + Math.cos(a) * d, y + (0.45 + alea() * 0.3) * taille, z + Math.sin(a) * d, 0.075, nuance(bc, 0.95 + alea() * 0.1)); }
    if (alea() < 0.6) b.boule(x + 0.05, y + 0.78 * taille, z, 0.4 * taille, 0.16 * taille, 0.38 * taille, 0xeef4fa, 0.1, 0.05);
  }
  // touffe d'herbe sèche de toundra, ou bosse de mousse (avec parfois une petite fleur)
  function herbe(b, x, y, z, taille) {
    if (alea() < 0.4) {
      b.boule(x, y + 0.1 * taille, z, 0.55 * taille, 0.24 * taille, 0.5 * taille, choisir([0x6d8a52, 0x7a8c58, 0x5e7a4c]), 0.15, 0.12);
      if (alea() < 0.3) b.octo(x + entre(-0.2, 0.2), y + 0.3 * taille, z + entre(-0.2, 0.2), 0.06, nuance(choisir([0xf4f4ff, 0xc8a0e8, 0xf2d86a]), 1));
      return;
    }
    const c = coul(choisir([0xb0a46a, 0x93a572, 0xa8ab70])), a0 = alea() * 6.28;
    for (let i = 0; i < 6; i++) b.feuille(x, y, z, a0 + i / 6 * Math.PI * 2, entre(0.3, 0.55) * taille, 0.05 * taille, entre(0.3, 0.55) * taille, entre(0.15, 0.3) * taille, 1, nuance2([c.r, c.g, c.b], 0.85 + alea() * 0.3));
  }
  // Codeur 425 : de la vie dans la toundra (voir plus bas, « la vie de la toundra »)
  // une grosse touffe d'herbe sèche dorée : 9 lames arquées (un peu plus hautes et plus claires que l'herbe ordinaire)
  function touffeDoree(b, x, y, z, taille) {
    const h = choisir([0xc4a850, 0xb89c48, 0xcdb468, 0xa89448]), c = coul(h), a0 = alea() * 6.28;
    b.boule(x, y + 0.12 * taille, z, 0.5 * taille, 0.2 * taille, 0.45 * taille, h, 0.2, 0.3);   // la base touffue
    for (let i = 0; i < 6; i++) b.feuille(x, y + 0.08 * taille, z, a0 + i / 6 * Math.PI * 2 + (alea() - 0.5) * 0.3, entre(0.3, 0.6) * taille, 0.1 * taille, entre(0.3, 0.6) * taille, entre(0.12, 0.3) * taille, 1, nuance2([c.r, c.g, c.b], 0.9 + alea() * 0.3));
  }
  // un bouleau nain : quelques rameaux bruns bas et des feuilles d'automne arrondies (orange, rouille ou or)
  function bouleauNain(b, x, y, z, taille) {
    const f = choisir([0xc8742c, 0xd9a43a, 0xa8542a, 0xc89a30]);
    const n = 2 + Math.floor(alea() * 2);
    for (let i = 0; i < n; i++) {
      const a = alea() * 6.28, d = 0.25 * taille, hh = entre(0.5, 0.9) * taille, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      b.cyl([x, y - 0.03, z], [px, y + hh, pz], 0.045 * taille, 0.025 * taille, 4, nuance(0x6a4a38, 1));
      b.boule(px, y + hh + 0.06 * taille, pz, 0.3 * taille, 0.22 * taille, 0.3 * taille, f, 0.18, 0.18);
    }
    if (alea() < 0.45) b.boule(x, y + 0.9 * taille, z, 0.3 * taille, 0.08 * taille, 0.28 * taille, 0xeef4fa, 0.1, 0.05);   // un peu de neige dessus
  }
  // un petit bouquet de fleurs arctiques (blanches, violettes ou jaunes) sur de courtes tiges
  function fleursArctiques(b, x, y, z) {
    const c = choisir([0xf4f4ff, 0xc8a0e8, 0xf2d86a, 0xf0b0d0]);
    const n = 3 + Math.floor(alea() * 3);
    for (let i = 0; i < n; i++) {
      const a = alea() * 6.28, d = 0.28 * Math.sqrt(alea()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, hh = entre(0.18, 0.34);
      b.cyl([px, y - 0.02, pz], [px, y + hh, pz], 0.012, 0.01, 3, nuance(0x6a8a50, 1));
      b.octo(px, y + hh + 0.03, pz, 0.055, nuance(c, 0.95 + alea() * 0.1));
    }
  }
  // un lagopède posé (corps blanc, queue grise, sourcil rouge) : le même vrai oiseau des montagnes que celui du sommet
  function lagopedePose(c, x, y, z, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    c.boule(x, y + 0.2, z, 0.22, 0.17, 0.3, 0xf2f4f6, 0.05, 0.1);
    c.boule(x + sa * 0.24, y + 0.38, z + ca * 0.24, 0.11, 0.1, 0.11, 0xe9edf0, 0.04, 0.1);
    c.boule(x - sa * 0.27, y + 0.22, z - ca * 0.27, 0.12, 0.08, 0.16, 0x8a8f95, 0.05, 0.1);
    c.boite(x + sa * 0.36, y + 0.37, z + ca * 0.36, 0.05, 0.04, 0.07, rot, 0x3a3a3a);
    c.boite(x + sa * 0.3 + ca * 0.06, y + 0.33, z + ca * 0.3 - sa * 0.06, 0.05, 0.1, 0.05, rot, 0xd23a3a);
  }
  // un cairn : quatre pierres plates empilées, la dernière claire
  function cairn(b, x, y, z, k) {
    for (let i = 0; i < 4; i++) b.boule(x + (alea() - 0.5) * 0.08, y + 0.1 * k + i * 0.19 * k, z + (alea() - 0.5) * 0.08, (0.5 - i * 0.1) * k, 0.12 * k, (0.45 - i * 0.09) * k, i === 3 ? 0xa0a6ad : choisir([0x7a828b, 0x8a9098, 0x6f7780]), 0.1, 0.1);
    b.boule(x, y + 0.1 * k + 4 * 0.19 * k - 0.05, z, 0.2 * k, 0.07 * k, 0.18 * k, 0xeef3f8, 0.1, 0.05);
  }
  // une pierre dressée douce (arrondie, large, coiffée de neige)
  function pierreDressee(b, x, y, z, hh, r) {
    const h = choisir([0x8a9098, 0x7f858c, 0x969ca4]);
    b.boule(x, y + hh * 0.42, z, r, hh * 0.52, r * 0.85, h, 0.1, 0.25);
    b.boule(x, y + hh * 0.42 + hh * 0.38, z, r * 0.72, hh * 0.2, r * 0.62, 0xeef3f8, 0.08, 0.05);
  }
  // une empreinte de patte : deux petits triangles à plat, bleu-gris sur la neige
  function empreinte(b, x, y, z, ang, k) {
    const c = Math.cos(ang), s = Math.sin(ang), rgb = nuance(0x93abc4, 1), w = 0.065 * k, l = 0.09 * k;
    const P = (lx, lz) => [x + lx * c - lz * s, y, z + lx * s + lz * c];
    b.quad(P(-w, -l), P(w, -l), P(w, l), P(-w, l), rgb);
    for (const t of [-1, 0, 1]) b.quad(P(t * w - 0.025 * k, l + 0.01), P(t * w + 0.025 * k, l + 0.01), P(t * w + 0.025 * k, l + 0.07 * k), P(t * w - 0.025 * k, l + 0.07 * k), rgb);
  }

  // ---------- pontons et barques (d'après decor-iles.js : bois peint, aucun obstacle) ----------
  function ponton(b, x, y, z, ang, long) {
    const ca = Math.cos(ang), sa = Math.sin(ang), rot = Math.atan2(ca, sa);
    b.boite(x + ca * long / 2, y, z + sa * long / 2, 1.9, 0.14, long, rot, 0xa88a68);
    const nl = Math.floor(long / 0.9);
    for (let i = 0; i < nl; i++) { const t = (i + 0.5) * long / nl; b.boite(x + ca * t, y + 0.08, z + sa * t, 2.0, 0.03, 0.06, rot, 0x7a6048); }
    for (let i = 0; i <= Math.floor(long / 2); i++) { const t = i * 2; for (const s of [-1, 1]) {
      const px = x + ca * t - sa * s * 0.95, pz = z + sa * t + ca * s * 0.95;
      b.boite(px, y - 0.25, pz, 0.2, 1.0, 0.2, 0, 0x5a4636); b.boite(px, y + 0.35, pz, 0.16, 0.6, 0.16, 0, 0x6a5440);
      if (i === Math.floor(long / 2) && s === 1) b.boite(px, y + 0.72, pz, 0.12, 0.12, 0.12, 0, 0xffd27a);   // une petite lanterne au bout
    } }
  }
  function barque(b, x, y, z, ang, hex) {
    const rot = ang, c = Math.cos(rot), s = Math.sin(rot);
    b.boite(x, y + 0.12, z, 0.9, 0.12, 2.4, rot, 0x7a5a3a);
    b.boite(x + c * 0.4, y + 0.3, z - s * 0.4, 0.1, 0.36, 2.6, rot, hex); b.boite(x - c * 0.4, y + 0.3, z + s * 0.4, 0.1, 0.36, 2.6, rot, hex);
    b.boite(x + s * 1.35, y + 0.3, z + c * 1.35, 0.9, 0.34, 0.12, rot, hex); b.boite(x - s * 1.35, y + 0.3, z - c * 1.35, 0.9, 0.34, 0.12, rot, hex);
    b.boite(x, y + 0.34, z, 0.9, 0.06, 0.28, rot, 0xe8dcc0);
    b.boite(x + c * 0.43, y + 0.5, z - s * 0.43, 0.06, 0.06, 2.6, rot, 0xe8dcc0); b.boite(x - c * 0.43, y + 0.5, z + s * 0.43, 0.06, 0.06, 2.6, rot, 0xe8dcc0);
    b.boite(x, y + 0.5, z, 0.8, 0.18, 0.5, rot, 0xf4f6f8);   // un peu de neige dans la barque
  }

  // ---------- le décor ----------
  PROFILS_MONDE[3].decor = function (scene, monde) {
    const t0 = (typeof performance !== "undefined") ? performance.now() : 0;
    sem = 397;
    const P = monde.profil, SEA = monde.niveauMer, TAILLE = monde.taille;
    const cellules = {}, bois = new Cuiseur(), obstacles = [], lieuxPontons = [], total = { sapins: 0, melezes: 0, rochers: 0, glaces: 0, congeres: 0, baies: 0, herbes: 0, cairns: 0, traces: 0, pierres: 0, pontons: 0, barques: 0 };
    // Codeur 435 : deux couches par carré : le décor « gros » (arbres, grosses pierres, glace, sommet : toujours dessiné) et les « petits détails » (herbes, touffes, fleurs, baies, bouleaux nains, congères,
    // petits rochers, traces, oiseaux) qui ne sont dessinés que près de la caméra (voir plus bas, « distance d'affichage »). Aucun tirage au hasard de plus : le décor est le même qu'avant.
    // Codeur 438 : trois couches. gros (carrés de 100 m, toujours dessiné) ; det = 1 : détails moyens (congères, baies, bouleaux nains, petits rochers), carrés de 50 m, jusqu'à DIST_DETAIL ; det = 2 : minuscules (herbes, touffes, fleurs, traces, oiseaux), carrés de 50 m, jusqu'à DIST_MINI.
    const cuiseur = (x, z, det) => { const c = det ? 50 : 100, k = (det === 2 ? "e" : det ? "d" : "") + Math.floor(x / c) + "," + Math.floor(z / c); return cellules[k] || (cellules[k] = new Cuiseur()); };
    const haut = (x, z) => monde.hauteurSol(x, z);
    const eau = (x, z) => monde.dansLEau(x, z);
    const eauPres = (x, z, r) => { if (eau(x, z)) return true; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (eau(x + Math.cos(a) * r, z + Math.sin(a) * r)) return true; } return false; };
    const villages = P.villages || [], chemins = P.chemins || [], glaces = P.glaces || [], S = P.sommet, G = P.gardien;
    const dSeg = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], l2 = dx * dx + dz * dz || 1; let t = ((x - s[0]) * dx + (z - s[1]) * dz) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - (s[0] + dx * t), z - (s[1] + dz * t)); };
    const surGlace = (x, z, marge) => glaces.some(g => Math.hypot(x - g.x, z - g.z) < g.r + (marge || 0));
    const interdit = (x, z) => {
      for (const v of villages) if (Math.hypot(x - v.x, z - v.z) < 20) return true;
      for (const s of chemins) if (dSeg(x, z, s) < 2.6) return true;
      if (Math.hypot(x - P.depart.x, z - P.depart.z) < 7 || Math.hypot(x - P.maison.x, z - P.maison.z) < 7) return true;
      if (P.quai && Math.abs(x - P.quai.x) < 9 && z > 84 && z < 185) return true;      // la grève et le quai restent dégagés
      if (S && Math.hypot(x - S.x, z - S.z) < S.r + 4) return true;                    // le sommet : vue dégagée, on n'y met que les pierres dressées
      if (G && Math.hypot(x - G.x, z - G.z) < 12) return true;                           // la place de Titanor
      return false;
    };
    const biome = (x, z) => {
      let meilleur = null, md = 1.2;
      for (const zn of P.zones) { const d = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon; if (d < md) { md = d; meilleur = zn.nom; } }
      return meilleur || "bord";
    };
    // probabilités par case de 5 m : sapin, mélèze, rocher, bloc de glace, congère, baies, herbe
    const TABLE = {
      "la vallée des mélèzes": [0.07, 0.2, 0.015, 0.0, 0.03, 0.07, 0.05], "la toundra": [0.01, 0.02, 0.03, 0.0, 0.02, 0.08, 0.3],
      "le lac gelé des aurores": [0.02, 0.03, 0.01, 0.02, 0.05, 0.02, 0.05], "le glacier bleu": [0.0, 0.0, 0.04, 0.07, 0.05, 0.0, 0.0],
      "les pentes de roche": [0.01, 0.0, 0.13, 0.0, 0.03, 0.0, 0.02], "les cols venteux": [0.015, 0.01, 0.05, 0.01, 0.06, 0.0, 0.03],
      "le sommet des aurores": [0.0, 0.0, 0.03, 0.01, 0.05, 0.0, 0.01], "bord": [0.035, 0.03, 0.02, 0.0, 0.03, 0.03, 0.08],
    };
    const ROCHES = [0x78808a, 0x6a727c, 0x888f98], ROCHES_SOMBRES = [0x5f666f, 0x6a717a, 0x555c66];
    const VERTS_SAPIN = [0x2f5a48, 0x3a6a54, 0x2a5040], VERTS_MELEZE = [0x5a8a62, 0x6a9a68, 0x8a9a58, 0xb0a24e];
    const listes = [[], [], [], [], [], [], []];
    const PAS = 5;
    for (let gx = -TAILLE + 6; gx < TAILLE - 6; gx += PAS) for (let gz = -TAILLE + 6; gz < TAILLE - 6; gz += PAS) {
      const x = gx + (alea() - 0.5) * PAS, z = gz + (alea() - 0.5) * PAS;
      const h = haut(x, z);
      if (eau(x, z) || h < SEA + 0.4) continue;
      if (interdit(x, z)) continue;
      const pente = Math.max(Math.abs(haut(x + 1.5, z) - h), Math.abs(haut(x, z + 1.5) - h)) / 1.5;
      const bm = biome(x, z), tab = TABLE[bm] || TABLE.bord;
      let r = alea(), acc = 0, genre = -1;
      for (let i = 0; i < 7; i++) { acc += tab[i]; if (r < acc) { genre = i; break; } }
      if (genre < 0) continue;
      const surLac = surGlace(x, z, 1);
      if (surLac && genre !== 3 && genre !== 4) continue;               // sur le lac gelé : seulement des blocs de glace et des congères
      if (genre === 3 && !surLac && !surGlace(x, z, 40) && bm !== "le glacier bleu") continue;   // la glace se trouve près du glacier et du lac gelé
      if ((genre === 0 && h > 22) || (genre === 1 && h > 20) || (genre >= 5 && h > 16)) continue;   // la limite des arbres
      if ((genre <= 1 || genre === 5) && pente > 0.7) continue;
      if (genre === 2 && pente > 1.4 && alea() < 0.7) continue;
      listes[genre].push([x, h, z, bm]);
    }
    const plafond = (l, n) => { while (l.length > n) l.splice(Math.floor(alea() * l.length), 1); };
    plafond(listes[0], 200); plafond(listes[1], 150); plafond(listes[2], 190); plafond(listes[3], 70); plafond(listes[4], 130); plafond(listes[5], 110); plafond(listes[6], 260);

    for (const [x, h, z] of listes[0]) {
      sapin(cuiseur(x, z), x, h, z, entre(3.4, 6.6), choisir(VERTS_SAPIN)); total.sapins++;
      if (!eauPres(x, z, 3.2)) obstacles.push({ x, z, r: 0.4, cam: 0.5 });
    }
    for (const [x, h, z] of listes[1]) {
      meleze(cuiseur(x, z), x, h, z, entre(4.2, 7.2), choisir(VERTS_MELEZE)); total.melezes++;
      if (!eauPres(x, z, 3.2)) obstacles.push({ x, z, r: 0.38, cam: 0.5 });
    }
    for (const [x, h, z, bm] of listes[2]) {
      const gros = alea() < 0.3, r = gros ? entre(1.1, 2.0) : entre(0.4, 0.9), sombre = bm === "les pentes de roche" || bm === "les cols venteux";
      rocher(cuiseur(x, z, r < 0.7 ? 1 : 0), x, h - 0.1, z, r, sombre ? ROCHES_SOMBRES : ROCHES, true); total.rochers++;
      if (r > 0.8 && !eauPres(x, z, 3.5 + r)) obstacles.push({ x, z, r: r * 0.85, cam: r + 0.2 });
    }
    for (const [x, h, z] of listes[3]) { glace(cuiseur(x, z), x, h, z, entre(0.8, 1.5)); total.glaces++; }
    for (const [x, h, z] of listes[4]) { congere(cuiseur(x, z, 1), x, h, z, entre(0.8, 1.4)); total.congeres++; }
    for (const [x, h, z] of listes[5]) { baies(cuiseur(x, z, 1), x, h - 0.03, z, entre(0.6, 1.1)); total.baies++; }
    for (const [x, h, z] of listes[6]) { herbe(cuiseur(x, z, 2), x, h - 0.02, z, entre(0.8, 1.4)); total.herbes++; }

    // ----- Codeur 425 : la vie de la toundra (R2 : en sortant de Port-Brume on ne voyait qu'une pente grise et lisse) -----
    // Des tirages dans trois grandes zones : les abords de Port-Brume, la toundra de l'est et la pente est du fjord. Tout est posé dans les maillages DÉJÀ cuits (un par carré de 100 m) :
    // aucun appel de dessin de plus. Les touffes, bouleaux, fleurs, congères n'ont pas d'obstacle ; seuls les gros rochers en ont (jamais près d'un chemin ni de l'eau).
    {
      const dChemin = (x, z) => { let m = 1e9; for (const sg of chemins) m = Math.min(m, dSeg(x, z, sg)); return m; };
      const ZONES_VIE = [
        { x: 0, z: 70, r: 62, n: 520 },        // les abords de Port-Brume (la grande pente grise vue en sortant du village)
        { x: 125, z: 28, r: 92, n: 850 },      // la toundra
        { x: 55, z: 100, r: 36, n: 100 },       // la colline est du fjord
        { x: -55, z: 100, r: 36, n: 100 },      // la colline ouest du fjord
      ];
      const sem0 = sem; sem = 425;   // un hasard à part : le reste du décor (cairns, traces, sommet) ne change pas de place
      total.touffes = 0; total.bouleaux = 0; total.fleurs = 0; total.oiseaux = total.oiseaux || 0;
      for (const Z of ZONES_VIE) {
        let ok = 0;
        for (let essai = 0; essai < Z.n * 6 && ok < Z.n; essai++) {
          const a = alea() * 6.28, d = Z.r * Math.sqrt(alea()), x = Z.x + Math.cos(a) * d, z = Z.z + Math.sin(a) * d, tirage = alea();
          if (Math.abs(x) > TAILLE - 10 || Math.abs(z) > TAILLE - 10) continue;
          if (eau(x, z) || interdit(x, z) || surGlace(x, z, 2)) continue;
          const h = haut(x, z);
          if (h < SEA + 0.5 || h > 16 || eauPres(x, z, 1.5)) continue;
          const pente = Math.max(Math.abs(haut(x + 1.5, z) - h), Math.abs(haut(x, z + 1.5) - h)) / 1.5;
          const c = cuiseur(x, z, 1), c2 = cuiseur(x, z, 2);
          if (tirage < 0.52) { if (pente > 1.0) continue; touffeDoree(c2, x, h - 0.02, z, entre(0.9, 1.5)); total.touffes++; }
          else if (tirage < 0.65) { if (pente > 0.8) continue; bouleauNain(c, x, h - 0.03, z, entre(0.8, 1.3)); total.bouleaux++; }
          else if (tirage < 0.78) { if (pente > 0.8) continue; fleursArctiques(c2, x, h - 0.02, z); total.fleurs++; }
          else if (tirage < 0.9) {
            const gros = alea() < 0.2, r = gros ? entre(1.0, 1.7) : entre(0.35, 0.8);
            if (dChemin(x, z) < 3.2 + r) continue;
            rocher(r < 0.7 ? c : cuiseur(x, z), x, h - 0.1, z, r, ROCHES, true); total.rochers++;
            if (r > 0.8 && !eauPres(x, z, 3.5 + r)) obstacles.push({ x, z, r: r * 0.85, cam: r + 0.2 });
          }
          else if (tirage < 0.975) { congere(c, x, h, z, entre(0.8, 1.4)); total.congeres++; }
          else if (Z.r > 80) { lagopedePose(c2, x, h + 0.05, z, alea() * 6.28); total.oiseaux++; }
          else continue;
          ok++;
        }
      }
      sem = sem0;
    }

    // ----- les cairns : le long des chemins, du côté des montées (à 3 m du chemin) -----
    let nc = 0;
    for (let essai = 0; essai < 400 && nc < 20; essai++) {
      const s = chemins[Math.floor(alea() * chemins.length)], t = alea(), a = (alea() < 0.5 ? 1 : -1);
      const dx = s[2] - s[0], dz = s[3] - s[1], L = Math.hypot(dx, dz) || 1;
      const x = s[0] + dx * t - dz / L * 3.2 * a, z = s[1] + dz * t + dx / L * 3.2 * a;
      if (Math.abs(x) > TAILLE - 10 || Math.abs(z) > TAILLE - 10 || eau(x, z) || eauPres(x, z, 2)) continue;
      if (villages.some(v => Math.hypot(x - v.x, z - v.z) < 19) || surGlace(x, z, 0) || (S && Math.hypot(x - S.x, z - S.z) < S.r + 4)) continue;
      if (P.quai && Math.abs(x - P.quai.x) < 9 && z > 84 && z < 185) continue;
      if (haut(x, z) < SEA + 0.8 || (P.depart && Math.hypot(x - P.depart.x, z - P.depart.z) < 8)) continue;
      cairn(cuiseur(x, z), x, haut(x, z) - 0.02, z, entre(0.9, 1.3)); nc++; total.cairns++;
    }

    // ----- les traces de pattes dans la neige : de petites pistes qui serpentent (hors chemins, villages, glace) -----
    let nt = 0;
    for (let essai = 0; essai < 500 && nt < 22; essai++) {
      const x0 = (alea() * 2 - 1) * (TAILLE - 40), z0 = (alea() * 2 - 1) * (TAILLE - 40);
      if (eau(x0, z0) || interdit(x0, z0) || surGlace(x0, z0, 2)) continue;
      const bm = biome(x0, z0); if (bm === "bord" || haut(x0, z0) < SEA + 1) continue;
      let ang = alea() * 6.28, x = x0, z = z0; const k = entre(0.9, 1.5);
      for (let i = 0; i < 9; i++) {
        ang += (alea() - 0.5) * 0.35; x += Math.cos(ang) * 0.5 * k; z += Math.sin(ang) * 0.5 * k;
        if (eau(x, z) || surGlace(x, z, 0)) break;
        const lat = (i % 2 ? 1 : -1) * 0.12 * k;
        const px = x - Math.sin(ang) * lat, pz = z + Math.cos(ang) * lat;
        empreinte(cuiseur(px, pz, 2), px, haut(px, pz) + 0.035, pz, ang, k);
      }
      nt++; total.traces++;
    }

    // ----- le sommet : un grand cercle de pierres dressées douces, une ouverture vers le Refuge (le sud), un mât à bannière, des bancs de pierre -----
    if (S) {
      const hS = haut(S.x, S.z), dessus = (x, z) => haut(x, z);
      const nS = 10, R = 22;
      for (let k = 0; k < nS; k++) {
        const a = k / nS * Math.PI * 2 + 0.35;
        if (Math.cos(a) > 0.84) continue;      // l'ouverture : pas de pierre du côté du chemin (z plus grand = le sud, le Refuge)
        const x = S.x + Math.sin(a) * R, z = S.z + Math.cos(a) * R, hh = entre(1.9, 3.0), r = entre(0.6, 0.9);
        pierreDressee(cuiseur(x, z), x, dessus(x, z) - 0.1, z, hh, r); total.pierres++; obstacles.push({ x, z, r: r * 0.9, cam: r + 0.3 });
      }
      // un mât à bannière bleu et blanc au bord nord du plateau
      const mx = S.x, mz = S.z - S.r + 6, my = dessus(mx, mz);
      bois.boite(mx, my + 2.2, mz, 0.14, 4.4, 0.14, 0, 0x6a5440);
      for (let i = 0; i < 4; i++) bois.boite(mx + 0.55, my + 4.0 - i * 0.28, mz, 1.0, 0.24, 0.03, 0, i % 2 ? 0xf4f6f8 : 0x3f78b8);
      bois.boite(mx, my + 4.5, mz, 0.22, 0.22, 0.22, 0, 0xf2c94c);
      obstacles.push({ x: mx, z: mz, r: 0.25, cam: 0.4 });
      // deux bancs de pierre tournés vers l'aurore, au nord
      for (const s of [-1, 1]) {
        const bx = S.x + s * 7, bz = S.z - S.r + 9, by = dessus(bx, bz);
        const c = cuiseur(bx, bz); c.boite(bx, by + 0.28, bz, 1.7, 0.5, 0.6, 0.15 * s, 0x8a9098); c.boite(bx, by + 0.58, bz, 1.8, 0.1, 0.7, 0.15 * s, 0xeef3f8);
        c.boite(bx, by + 0.12, bz, 1.2, 0.3, 0.45, 0.15 * s, 0x6f7780);
      }
      // quelques congères douces et un grand cairn au bord, côté nord-est
      for (let i = 0; i < 6; i++) { const a = alea() * 6.28, d = entre(10, S.r - 3), x = S.x + Math.cos(a) * d, z = S.z + Math.sin(a) * d; congere(cuiseur(x, z), x, dessus(x, z), z, entre(1.0, 1.6)); total.congeres++; }
      { const x = S.x + 14, z = S.z - 16; cairn(cuiseur(x, z), x, dessus(x, z) - 0.02, z, 1.8); total.cairns++; }

      // Codeur 407 : plus de vie au sommet. Cairns de pierres juste derrière le cercle (jamais du côté du chemin, au sud), avec un petit obstacle rond.
      for (const [th, kk] of [[-2.6, 1.9], [-1.9, 1.5], [-1.1, 2.1], [1.1, 1.6], [1.9, 2.0], [2.6, 1.5]]) {
        const x = S.x + Math.sin(th) * 27, z = S.z + Math.cos(th) * 27;
        cairn(cuiseur(x, z), x, dessus(x, z) - 0.02, z, kk); total.cairns++; obstacles.push({ x, z, r: 0.45 * kk, cam: 0.55 * kk });
      }
      // des lagopèdes (vrais oiseaux des montagnes, plumage blanc et gris) posés dans la neige, face au vent, loin du chemin
      const lagopede = (x, z, rot, sur) => { lagopedePose(cuiseur(x, z), x, (sur || dessus(x, z)) + 0.05, z, rot); total.oiseaux = (total.oiseaux || 0) + 1; };
      for (const [th, d, rot] of [[-0.9, 17, 0.5], [-0.75, 18.2, 1.4], [0.7, 16, -1.0], [2.2, 12, 2.3], [-2.2, 9, -0.6]]) lagopede(S.x + Math.sin(th) * d, S.z + Math.cos(th) * d, rot);
      lagopede(S.x + 14, S.z - 16, 0.8, dessus(S.x + 14, S.z - 16) + 1.05);   // un sixième sur le grand cairn
      // quatre poteaux pour deux guirlandes de fanions (la guirlande bouge : voir plus bas) : mât -> poteaux -> poteaux du bord
      var fanions = null;
      {
        const pts = [], posteHaut = 3.4;
        const poteau = (x, z) => { const y = dessus(x, z); bois.boite(x, y + posteHaut / 2, z, 0.14, posteHaut, 0.14, 0, 0x6a5440); bois.boite(x, y + posteHaut + 0.08, z, 0.2, 0.16, 0.2, 0, 0xf2c94c); obstacles.push({ x, z, r: 0.25, cam: 0.4 }); return { x, z, y: y + posteHaut }; };
        const mat = { x: mx, z: mz, y: my + 4.2 };
        const g = poteau(S.x - 14, S.z - 24), d = poteau(S.x + 14, S.z - 24), g2 = poteau(S.x - 25, S.z - 17), d2 = poteau(S.x + 25, S.z - 17);
        fanions = [[mat, g], [g, g2], [mat, d], [d, d2]];
      }
    }

    // ----- pontons et barques du fjord (aucun obstacle : la barque du joueur passe partout) -----
    const rivage = (x0, z0, ang, max) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d < max; d += 0.5) { const x = x0 + ca * d, z = z0 + sa * d; if (eau(x, z) || haut(x, z) < SEA + 0.3) return { x: x0 + ca * Math.max(0, d - 1), z: z0 + sa * Math.max(0, d - 1), d }; }
      return null;
    };
    const interdit2 = (x, z) => villages.some(v => Math.hypot(x - v.x, z - v.z) < 5);
    const posePonton = (x0, z0, ang, avant, long, couleurBarque) => {
      const r = rivage(x0, z0, ang, 70); if (!r) return;
      const ca = Math.cos(ang), sa = Math.sin(ang), dx = r.x - ca * avant, dz = r.z - sa * avant;
      if (interdit2(dx, dz)) return;
      const niv = monde.niveauEau(r.x + ca * 2, r.z + sa * 2);
      ponton(bois, dx, niv + 0.45, dz, ang, long + avant); total.pontons++; lieuxPontons.push({ x: Math.round(dx), z: Math.round(dz), ang });
      const cx = -sa, cz = ca;
      const bx = r.x + cx * 3.4 - ca * 1.2, bz = r.z + cz * 3.4 - sa * 1.2;
      if (!eauPres(bx, bz, 0.5)) { barque(bois, bx, Math.max(haut(bx, bz), SEA) - 0.02, bz, Math.atan2(ca, sa) + 0.3, couleurBarque); total.barques++; }
      const fx = r.x + ca * (long - 0.2) - cx * 2.0, fz = r.z + sa * (long - 0.2) - cz * 2.0;
      if (eau(fx, fz)) { barque(bois, fx, monde.niveauEau(fx, fz) - 0.05, fz, Math.atan2(ca, sa), choisir([0xc65a4a, 0x4a7fa8, 0xe0a73c, 0x5f9a86])); total.barques++; }
    };
    // le fjord : un ponton de chaque rive, près de Port-Brume, et un plus bas ; un ponton sur le petit lac d'eau libre
    posePonton(-36, 104, 0, 2.5, 5.5, 0xc65a4a);
    posePonton(36, 108, Math.PI, 2.5, 5.5, 0x4a7fa8);
    posePonton(-40, 126, 0, 2.5, 5, 0xe0a73c);
    posePonton(40, 124, Math.PI, 2.5, 5, 0x5f9a86);
    for (const l of (P.lacs || [])) posePonton(l.x - l.r - 8, l.z + 2, 0, 2.0, 3.5, 0x4a7fa8);
    // deux barques tirées sur la grève, loin du quai
    for (const [ex, ez, ang, c2] of [[-30, 140, 0, 0xc65a4a], [30, 142, Math.PI, 0xe0a73c]]) {
      const r = rivage(ex, ez, ang, 60); if (r && !interdit2(r.x, r.z)) { const bx = r.x - Math.cos(ang) * 2.2, bz = r.z - Math.sin(ang) * 2.2; barque(bois, bx, Math.max(haut(bx, bz), SEA) - 0.02, bz, Math.PI / 2 * 0 + 0.3, c2); total.barques++; }
    }

    // ----- on cuit les maillages -----
    const matiere = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const meshes = [], details = [];
    const fabrique = (c, nom) => {
      if (!c.n) return;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(c.p, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(c.c, 3));
      g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
      const m = new THREE.Mesh(g, matiere); m.name = nom; m.frustumCulled = true;
      m.userData.decorBoreal = true; scene.add(m); meshes.push(m);
      if (nom.indexOf("decor-boreal-d") === 0) { m.userData.dist = 1; details.push(m); } else if (nom.indexOf("decor-boreal-e") === 0) { m.userData.dist = 2; details.push(m); }
      c.p = null; c.c = null;
    };
    let tris = 0;
    for (const k in cellules) { tris += cellules[k].n; fabrique(cellules[k], "decor-boreal-" + k); }
    tris += bois.n; fabrique(bois, "decor-boreal-bois");
    if (obstacles.length) monde.ajouterObstacles(obstacles);
    // ----- Codeur 407 : la partie qui BOUGE (3 objets, 3 appels de dessin au plus, invisibles hors de leur zone) : aurores, fanions, flocons du sommet -----
    const vivants = [];   // { obj, maj(dt, t, cam) }
    const geos = [], mats = [];
    const camPos = () => (typeof camera !== "undefined" && camera && camera.position) ? camera.position : null;
    // (1) les aurores : UN maillage, 3 rubans à 3 rangées de sommets (bas doux, milieu vif, haut qui s'éteint), additif, qui suit la caméra vers le nord (comme un ciel).
    const CI = P.ciel && P.ciel.aurores;
    let aur = null;
    if (CI) {
      const NR = Math.min(3, CI.rubans || 3), NS = 28, cols = (CI.couleurs || [0x6dffb4, 0x59d8ff, 0xb08cff]).map(h => new THREE.Color(h));
      const pos = new Float32Array(NR * (NS + 1) * 3 * 3), col = new Float32Array(pos.length), idx = [];
      for (let r = 0; r < NR; r++) for (let i = 0; i <= NS; i++) {
        const fin = Math.sin(i / NS * Math.PI), c = cols[r % cols.length];   // les bouts s'éteignent
        for (let j = 0; j < 3; j++) {
          const o = ((r * (NS + 1) + i) * 3 + j) * 3, k = fin * (j === 0 ? 0.3 : j === 1 ? 1 : 0.0);
          col[o] = c.r * k; col[o + 1] = c.g * k; col[o + 2] = c.b * k;
        }
        if (i < NS) for (let j = 0; j < 2; j++) {
          const a = (r * (NS + 1) + i) * 3 + j, b = a + 3;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
      const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const mesh = new THREE.Mesh(g, m); mesh.name = "decor-boreal-aurores"; mesh.frustumCulled = false; mesh.renderOrder = -500; mesh.visible = false; mesh.userData.decorBoreal = true;
      scene.add(mesh); geos.push(g); mats.push(m);
      const per = Math.max(8, CI.periode || 20), H = CI.hauteur || [120, 220];
      let phase = 0, niv = 0;
      aur = { mesh, intensite: 0 };
      vivants.push({ obj: mesh, maj(dt, t, cam) {
        // intensité : la nuit seulement (de 20 h 30 à 5 h 30, fondu d'une heure), un peu moins si le temps est mauvais
        let cible = 1;
        if (CI.nuitSeulement !== false) { const h = (typeof ambiance !== "undefined" && ambiance && isFinite(ambiance.heure)) ? ambiance.heure : 12; cible = h >= 20.5 || h < 5.5 ? 1 : h >= 19.5 ? h - 19.5 : h < 6.5 ? 6.5 - h : 0; }
        if (typeof ambiance !== "undefined" && ambiance && ambiance.intensites) cible *= 1 - Math.min(0.8, (ambiance.intensites.pluie || 0) * 0.5 + (ambiance.intensites.orage || 0) * 0.4);
        niv += (cible - niv) * Math.min(1, dt * 0.8);
        aur.intensite = niv;
        mesh.visible = niv > 0.02; if (!mesh.visible || !cam) return;
        m.opacity = 0.42 * niv;
        const far = (typeof camera !== "undefined" && camera.far) ? camera.far : 450, dist = Math.min(200, far * 0.5);
        phase = t * Math.PI * 2 / per;
        const base = H[0] * 0.25, haut = (H[1] - H[0]) * 0.9 + 25;
        for (let r = 0; r < NR; r++) for (let i = 0; i <= NS; i++) {
          const u = i / NS - 0.5, dx = u * 330 + (r - 1) * 40;
          const ond = Math.sin(u * 7 + phase + r * 2.1) * 14 + Math.sin(u * 3.1 - phase * 0.7 + r) * 22;   // la ligne ondule lentement
          const zz = cam.z - dist - r * 28 + ond, xx = cam.x + dx;
          const hh = haut * (0.75 + 0.25 * Math.sin(u * 5 + phase * 1.3 + r * 1.7)), y0 = cam.y + base + r * 12 + Math.sin(u * 4 + phase + r) * 8;
          for (let j = 0; j < 3; j++) {
            const o = ((r * (NS + 1) + i) * 3 + j) * 3;
            pos[o] = xx + (j === 2 ? Math.sin(phase + u * 5 + r) * 12 : 0); pos[o + 1] = y0 + hh * (j === 0 ? 0 : j === 1 ? 0.3 : 1); pos[o + 2] = zz;
          }
        }
        g.attributes.position.needsUpdate = true;
      } });
    }
    // (2) les fanions et (3) les flocons du sommet : seulement quand le joueur est à moins de 130 m
    let flo = null, fan = null;
    if (S) {
      if (fanions) {
        const NF = 8, cl = [0xe4572e, 0xf2c94c, 0x3f78b8, 0x5fae6b, 0xf4f6f8, 0xd96ba0].map(h => new THREE.Color(h));
        const pos = new Float32Array(fanions.length * NF * 9), col = new Float32Array(pos.length);
        fanions.forEach((s, a) => { for (let f = 0; f < NF; f++) { const c = cl[(a * 3 + f) % cl.length]; for (let v = 0; v < 3; v++) { const o = (a * NF + f) * 9 + v * 3; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } } });
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(g, m); mesh.name = "decor-boreal-fanions"; mesh.frustumCulled = false; mesh.visible = false; mesh.userData.decorBoreal = true;
        scene.add(mesh); geos.push(g); mats.push(m); fan = mesh;
        const corde = (s, u, t) => { const x = s[0].x + (s[1].x - s[0].x) * u, z = s[0].z + (s[1].z - s[0].z) * u, y = s[0].y + (s[1].y - s[0].y) * u - Math.sin(u * Math.PI) * 1.1; return [x, y, z]; };   // la guirlande pend un peu
        vivants.push({ obj: mesh, proche: 130, maj(dt, t) {
          fanions.forEach((s, a) => {
            for (let f = 0; f < NF; f++) {
              const u0 = (f + 0.2) / NF, u1 = (f + 0.8) / NF, A = corde(s, u0), B = corde(s, u1), o = (a * NF + f) * 9;
              const bat = Math.sin(t * 2.6 + f * 0.9 + a * 1.7), vent = 0.22 * bat;
              const dx = s[1].x - s[0].x, dz = s[1].z - s[0].z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;   // perpendiculaire : le tissu part dans le vent
              pos[o] = A[0]; pos[o + 1] = A[1]; pos[o + 2] = A[2]; pos[o + 3] = B[0]; pos[o + 4] = B[1]; pos[o + 5] = B[2];
              pos[o + 6] = (A[0] + B[0]) / 2 + nx * vent; pos[o + 7] = (A[1] + B[1]) / 2 - 0.75 + 0.06 * bat; pos[o + 8] = (A[2] + B[2]) / 2 + nz * vent;
            }
          });
          g.attributes.position.needsUpdate = true;
        } });
      }
      // des flocons doux qui tombent sur le plateau, un seul nuage de points
      const NFL = 130, W = 64, HT = 24, pos = new Float32Array(NFL * 3), ph = new Float32Array(NFL * 3), hS0 = haut(S.x, S.z);
      for (let i = 0; i < NFL; i++) { ph[i * 3] = alea(); ph[i * 3 + 1] = alea(); ph[i * 3 + 2] = alea(); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0xffffff, size: 0.28, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false });
      const pts = new THREE.Points(g, m); pts.name = "decor-boreal-flocons"; pts.frustumCulled = false; pts.visible = false; pts.userData.decorBoreal = true;
      scene.add(pts); geos.push(g); mats.push(m); flo = pts;
      vivants.push({ obj: pts, proche: 130, maj(dt, t) {
        for (let i = 0; i < NFL; i++) {
          const y = ((ph[i * 3 + 1] - t * (0.035 + ph[i * 3 + 2] * 0.03)) % 1 + 1) % 1;   // chute lente, qui reboucle
          pos[i * 3] = S.x + (ph[i * 3] - 0.5) * W + Math.sin(t * 0.6 + i) * 0.8 + t * 0 ;
          pos[i * 3 + 2] = S.z + (((ph[i * 3 + 2] * 7.3 + i * 0.37) % 1) - 0.5) * W + Math.cos(t * 0.5 + i * 1.3) * 0.8;
          pos[i * 3 + 1] = hS0 + 0.5 + y * HT;
        }
        g.attributes.position.needsUpdate = true;
      } });
    }
    // ----- Codeur 435 / 436 : distance d'affichage (poids du bord de Port-Brume : 322 appels de dessin, 147 000 triangles) -----
    // Fait juste avant chaque rendu (scene.onBeforeRender : après toutes les mises à jour des autres fichiers, donc sans bagarre avec eux) :
    //  1. les « petits détails » du décor (couche d... : herbes, fleurs, baies, bouleaux nains, petits rochers, traces) ne sont dessinés que s'ils sont à moins de DIST_DETAIL m de la caméra
    //     (le brouillard commence à 60 m et il en cache déjà un bon morceau à 110 m) ;
    //  2. les petits objets d'exploration posés au sol (nids de baies, coffres, cristaux, créatures rares, anneaux...) : des groupes directs de la scène, plus petits que 3,5 m, jamais plus hauts que 6 m,
    //     ne sont pas dessinés au-delà de DIST_PETITS m (ils ont chacun 6 à 11 maillages ; monde-plus.js ne les cache qu'au-delà de 90 m).
    //     Codeur 436 : aucun état gardé entre les images. Avant le rendu on cache (visible = false) les groupes loin qui sont visibles et on les note ;
    //     juste après le rendu (scene.onAfterRender) on remet visible = true sur exactement ceux-là. Le jeu retrouve donc toujours SON propre `visible`
    //     (un objet ramassé et caché par le jeu ne peut pas réapparaître, et le jeu lit la vraie valeur).
    // Rien ne bouge côté jeu : seuls `visible` (le temps d'un rendu) et le moment du rendu changent, rien n'est retiré de la scène, les collisions et les ramassages ne dépendent pas de ça.
    const DIST_DETAIL = 80, DIST_MINI = 50, DIST_PETITS = 72, RAYON_MAX = 3.5, HAUT_MAX = 6;
    const tailles = new WeakMap(), cachesCetteImage = [], bbDetails = new Map();
    const vBox = new THREE.Box3();
    const lod = (cam) => {
      if (!cam) return;
      const cx = cam.position.x, cz = cam.position.z;
      for (const m of details) {
        let bb = bbDetails.get(m); if (!bb) { bb = m.geometry.boundingBox; bbDetails.set(m, bb); }
        const dx = Math.max(bb.min.x - cx, 0, cx - bb.max.x), dz = Math.max(bb.min.z - cz, 0, cz - bb.max.z);
        const dm = m.userData.dist === 2 ? DIST_MINI : DIST_DETAIL, ok = dx * dx + dz * dz < dm * dm; if (m.visible !== ok) m.visible = ok;
      }
      const R2 = DIST_PETITS * DIST_PETITS, ch = scene.children;
      cachesCetteImage.length = 0;   // (si un rendu précédent a été interrompu par une erreur, on repart de zéro)
      for (let i = 0; i < ch.length; i++) {
        const o = ch[i];
        if (!o.isGroup || !o.visible) continue;
        let t = tailles.get(o);
        if (t === undefined) {
          t = false;
          if (o.name !== "sauvages" && !o.userData.dyn && o.children.length) { vBox.setFromObject(o); if (!vBox.isEmpty()) { const w = vBox.max.x - vBox.min.x, d = vBox.max.z - vBox.min.z, h = vBox.max.y - vBox.min.y; t = (Math.hypot(w, d) / 2 <= RAYON_MAX && h <= HAUT_MAX); } }
          tailles.set(o, t);
        }
        if (!t) continue;
        const dx = o.position.x - cx, dz = o.position.z - cz;
        if (dx * dx + dz * dz > R2) { o.visible = false; cachesCetteImage.push(o); }
      }
    };
    const rendreRestituer = () => { for (let i = 0; i < cachesCetteImage.length; i++) cachesCetteImage[i].visible = true; cachesCetteImage.length = 0; };
    const rendreAvant = scene.onBeforeRender, rendreApres = scene.onAfterRender;
    scene.onBeforeRender = function (r, sc, cam) { if (rendreAvant) rendreAvant.apply(this, arguments); lod(cam); };
    scene.onAfterRender = function () { rendreRestituer(); if (rendreApres) rendreApres.apply(this, arguments); };

    // branchement sur monde.maj / monde.dispose (decor.js ne garde pas de poignée) : on enveloppe, rien d'autre ne change
    {
      const disposeLod = monde.dispose;
      monde.dispose = function () {
        scene.onBeforeRender = rendreAvant; scene.onAfterRender = rendreApres;
        rendreRestituer();
        if (disposeLod) return disposeLod.apply(monde, arguments);
      };
    }
    if (vivants.length) {
      const majAvant = monde.maj, disposeAvant = monde.dispose;
      monde.maj = function (dt, t) {
        if (majAvant) majAvant.apply(monde, arguments);
        const cam = camPos(); let tt = t;
        if (!isFinite(tt)) tt = (typeof performance !== "undefined" ? performance.now() : 0) / 1000;
        for (const v of vivants) {
          if (v.proche) { const ok = !!cam && Math.hypot(cam.x - S.x, cam.z - S.z) < v.proche; if (v.obj.visible !== ok) v.obj.visible = ok; if (!ok) continue; }
          v.maj(dt || 0.016, tt, cam);
        }
      };
      monde.dispose = function () {
        for (const v of vivants) { if (v.obj.parent) v.obj.parent.remove(v.obj); }
        for (const me of meshes) { if (me.parent) me.parent.remove(me); me.geometry.dispose(); }
        for (const g of geos) g.dispose(); for (const m of mats) m.dispose(); matiere.dispose();
        vivants.length = 0; monde.maj = majAvant;
        if (disposeAvant) disposeAvant.apply(monde, arguments);
      };
    }
    const stats = { pontons: lieuxPontons, meshes: meshes.length, triangles: tris, obstacles: obstacles.length, total, ms: (typeof performance !== "undefined") ? Math.round(performance.now() - t0) : 0 };
    window.DECOR_BOREAL = { stats, meshes, vivants: { aurores: aur, fanions: fan, flocons: flo } };
    return stats;
  };
})();
