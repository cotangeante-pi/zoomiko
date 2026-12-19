// decor-iles.js : le DÉCOR du monde 2, « Les îles Soleil » (Codeur 393, étape 3B du projet TROIS MONDES, voir CONCEPTION-MONDES.md).
// Palmiers, cocotiers, fougères, buissons tropicaux (fleurs d'hibiscus), rochers de lave, coquillages et étoiles de mer,
// coraux visibles dans le lagon et les eaux peu profondes, pontons de bois et petites barques au rivage.
// Branchement : decor.js (Codeur 386) appelle monde.profil.decor(scene, monde) quand le profil a cette fonction : on la pose ici sur PROFILS_MONDE[2].
// LÉGER : rien n'est instancié, tout est « cuit » en quelques maillages (un par carré de 100 m, couleurs dans les sommets) :
//   au plus une douzaine d'appels de dessin pour tout le décor (le terrain en a déjà 7 à 12), aucune ombre portée, aucun matériau par objet.
// COLLISIONS : seulement les troncs de palmiers et les gros rochers (monde.ajouterObstacles), jamais à moins de 3 m de l'eau :
//   les pontons, barques, coraux, coquillages et buissons n'ont aucun obstacle (la barque du joueur passe partout).
// Hasard : un générateur à graine fixe, le décor est toujours le même.
"use strict";
(function () {
  if (typeof PROFILS_MONDE === "undefined" || !PROFILS_MONDE[2] || typeof THREE === "undefined") return;

  // ---------- hasard à graine ----------
  let sem = 393;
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
  const VERTS = [0x2f9a45, 0x3aae4e, 0x27863c, 0x46b455];
  function palmier(b, x, y, z, haut, penche, ang, coco) {
    const segs = 3, tr = coul(coco ? 0x9b7a52 : 0xa08060);
    const tronc = [];
    for (let i = 0; i <= segs; i++) { const t = i / segs; tronc.push([x + Math.cos(ang) * penche * t * t, y - 0.2 + (haut + 0.2) * t, z + Math.sin(ang) * penche * t * t]); }
    for (let i = 0; i < segs; i++) b.cyl(tronc[i], tronc[i + 1], 0.2 - i * 0.025, 0.2 - (i + 1) * 0.025, 5, nuance2([tr.r, tr.g, tr.b], i % 2 ? 0.88 : 1.05));
    const top = tronc[segs], nb = 6 + Math.floor(alea() * 2), a0 = alea() * 6.28, vert = choisir(VERTS);
    for (let i = 0; i < nb; i++) {
      const a = a0 + i / nb * Math.PI * 2, c = coul(vert);
      b.feuille(top[0], top[1] + 0.05, top[2], a, entre(2.0, 2.7), 0.36, entre(0.5, 1.0), entre(1.3, 1.9), 2, nuance2([c.r, c.g, c.b], 0.85 + alea() * 0.3));
    }
    if (coco) for (let i = 0; i < 3; i++) { const a = i * 2.1 + alea(); b.octo(top[0] + Math.cos(a) * 0.3, top[1] - 0.25, top[2] + Math.sin(a) * 0.3, 0.17, nuance(0x6b4a2a, 0.9 + alea() * 0.3)); }
  }
  function fougere(b, x, y, z, taille) {
    const nb = 5, a0 = alea() * 6.28, c = coul(choisir([0x2e9442, 0x3fae52, 0x35a049]));
    for (let i = 0; i < nb; i++) b.feuille(x, y, z, a0 + i / nb * Math.PI * 2 + (alea() - 0.5) * 0.4, entre(0.9, 1.4) * taille, 0.2 * taille, entre(0.35, 0.6) * taille, entre(0.55, 0.9) * taille, 2, nuance2([c.r, c.g, c.b], 0.85 + alea() * 0.3));
  }
  const FLEURS = [0xe8457a, 0xff8f2a, 0xf7d23a, 0xf05a5a, 0xffffff];
  function buisson(b, x, y, z, taille, fleuri) {
    const v = choisir([0x37a24a, 0x2f8f43, 0x4bb65a]);
    b.boule(x, y + 0.45 * taille, z, 0.85 * taille, 0.62 * taille, 0.85 * taille, v, 0.12);
    if (alea() < 0.6) b.boule(x + entre(-0.6, 0.6) * taille, y + 0.35 * taille, z + entre(-0.6, 0.6) * taille, 0.55 * taille, 0.42 * taille, 0.55 * taille, v, 0.12);
    if (fleuri) { const fl = choisir(FLEURS); for (let i = 0; i < 3; i++) { const a = alea() * 6.28, d = 0.5 * taille * alea(); b.octo(x + Math.cos(a) * d, y + (0.78 + alea() * 0.1) * taille, z + Math.sin(a) * d, 0.11, nuance(fl, 0.95 + alea() * 0.1)); } }
  }
  function rocher(b, x, y, z, r, couleurs) {
    const h = choisir(couleurs);
    b.boule(x, y + r * 0.35, z, r, r * 0.7, r * entre(0.8, 1.1), h, 0.22, 0.3);
    if (r > 0.9 && alea() < 0.6) b.boule(x + r * entre(-0.9, 0.9), y + r * 0.18, z + r * entre(-0.9, 0.9), r * 0.5, r * 0.4, r * 0.5, h, 0.2, 0.3);
  }
  function coquille(b, x, y, z) {
    const a = alea() * 6.28, h = choisir([0xf7e8e0, 0xf4b6a8, 0xfff2d0, 0xe8c9b0]);
    b.cone([x, y, z], [x + Math.cos(a) * 0.08, y + 0.16, z + Math.sin(a) * 0.08], 0.11, 5, nuance(h, 1));
  }
  function etoile(b, x, y, z) {
    const a0 = alea() * 6.28, rgb = nuance(choisir([0xf08a3a, 0xe85a4a]), 1);
    for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * 6.28, a2 = a + 0.6; b.tri([x, y + 0.04, z], [x + Math.cos(a - 0.3) * 0.12, y + 0.025, z + Math.sin(a - 0.3) * 0.12], [x + Math.cos(a) * 0.3, y + 0.02, z + Math.sin(a) * 0.3], rgb); b.tri([x, y + 0.04, z], [x + Math.cos(a) * 0.3, y + 0.02, z + Math.sin(a) * 0.3], [x + Math.cos(a + 0.3) * 0.12, y + 0.025, z + Math.sin(a + 0.3) * 0.12], rgb); void a2; }
  }
  function corail(b, x, y, z, taille) {
    const h = choisir([0xf06a8a, 0xff8f4a, 0xb86ad8, 0xf7c93a, 0xe85a5a]);
    if (alea() < 0.3) { b.boule(x, y + 0.3 * taille, z, 0.55 * taille, 0.4 * taille, 0.55 * taille, 0xe58fb4, 0.1); return; }
    const n = 3 + Math.floor(alea() * 3);
    for (let i = 0; i < n; i++) { const a = alea() * 6.28, d = 0.3 * taille * alea(), hh = entre(0.8, 1.4) * taille; b.cone([x + Math.cos(a) * d, y, z + Math.sin(a) * d], [x + Math.cos(a) * d * 1.5, y + hh, z + Math.sin(a) * d * 1.5], 0.1 * taille + 0.04, 4, nuance(h, 0.9 + alea() * 0.2)); }
  }

  // ---------- pontons et barques ----------
  function ponton(b, x, y, z, ang, long) {   // part de (x,z) vers la direction ang (cos, sin), sur y
    const ca = Math.cos(ang), sa = Math.sin(ang), rot = Math.atan2(ca, sa);   // la boîte est longue en z local
    b.boite(x + ca * long / 2, y, z + sa * long / 2, 1.9, 0.14, long, rot, 0xb68e5e);
    const nl = Math.floor(long / 0.9);
    for (let i = 0; i < nl; i++) { const t = (i + 0.5) * long / nl; b.boite(x + ca * t, y + 0.08, z + sa * t, 2.0, 0.03, 0.06, rot, 0x8a6a42); }
    for (let i = 0; i <= Math.floor(long / 2); i++) { const t = i * 2; for (const s of [-1, 1]) {
      const px = x + ca * t - sa * s * 0.95, pz = z + sa * t + ca * s * 0.95;
      b.boite(px, y - 0.25, pz, 0.2, 1.0, 0.2, 0, 0x6a4a2a); b.boite(px, y + 0.35, pz, 0.16, 0.6, 0.16, 0, 0x7a5a3a);
    } }
  }
  function barque(b, x, y, z, ang, hex) {   // petite barque de pêcheur, longue de 3 m
    const rot = ang, c = Math.cos(rot), s = Math.sin(rot);
    b.boite(x, y + 0.12, z, 0.9, 0.12, 2.4, rot, 0x8a5a2a);
    b.boite(x + c * 0.4, y + 0.3, z - s * 0.4, 0.1, 0.36, 2.6, rot, hex); b.boite(x - c * 0.4, y + 0.3, z + s * 0.4, 0.1, 0.36, 2.6, rot, hex);
    b.boite(x + s * 1.35, y + 0.3, z + c * 1.35, 0.9, 0.34, 0.12, rot, hex); b.boite(x - s * 1.35, y + 0.3, z - c * 1.35, 0.9, 0.34, 0.12, rot, hex);
    b.boite(x, y + 0.34, z, 0.9, 0.06, 0.28, rot, 0xf0e4c8);
    b.boite(x + c * 0.43, y + 0.5, z - s * 0.43, 0.06, 0.06, 2.6, rot, 0xf0e4c8); b.boite(x - c * 0.43, y + 0.5, z + s * 0.43, 0.06, 0.06, 2.6, rot, 0xf0e4c8);
  }

  // ---------- le décor ----------
  PROFILS_MONDE[2].decor = function (scene, monde) {
    const t0 = (typeof performance !== "undefined") ? performance.now() : 0;
    sem = 393;
    const P = monde.profil, SEA = monde.niveauMer, TAILLE = monde.taille;
    const cellules = {}, bois = new Cuiseur(), obstacles = [], lieuxPontons = [], lieuxCoraux = [], total = { palmiers: 0, fougeres: 0, buissons: 0, rochers: 0, coquilles: 0, coraux: 0, pontons: 0, barques: 0 };
    const cuiseur = (x, z) => { const k = Math.floor(x / 100) + "," + Math.floor(z / 100); return cellules[k] || (cellules[k] = new Cuiseur()); };
    const haut = (x, z) => monde.hauteurSol(x, z);
    const eau = (x, z) => monde.dansLEau(x, z);
    // y a-t-il de l'eau à moins de r mètres ?
    const eauPres = (x, z, r) => { if (eau(x, z)) return true; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (eau(x + Math.cos(a) * r, z + Math.sin(a) * r)) return true; } return false; };
    const villages = P.villages || [], chemins = P.chemins || [];
    const dSeg = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], l2 = dx * dx + dz * dz || 1; let t = ((x - s[0]) * dx + (z - s[1]) * dz) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - (s[0] + dx * t), z - (s[1] + dz * t)); };
    const interdit = (x, z) => {
      for (const v of villages) if (Math.hypot(x - v.x, z - v.z) < 20) return true;
      for (const s of chemins) if (dSeg(x, z, s) < 2.6) return true;
      if (Math.hypot(x - P.depart.x, z - P.depart.z) < 7 || Math.hypot(x - P.maison.x, z - P.maison.z) < 7) return true;
      if (P.quai && Math.abs(x - P.quai.x) < 9 && z > 112 && z < 185) return true;      // la plage du quai reste dégagée
      return false;
    };
    // le biome : la zone la plus proche (en rayons), sinon le bord de mer
    const biome = (x, z) => {
      let meilleur = null, md = 1.2;
      for (const zn of P.zones) { const d = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon; if (d < md) { md = d; meilleur = zn.nom; } }
      return meilleur || "bord";
    };
    // probabilités par case de 5 m : palmier, cocotier, fougère, buisson, rocher
    const TABLE = {
      "le lagon": [0.07, 0.08, 0.05, 0.09, 0.005], "la forêt des lianes": [0.2, 0.02, 0.42, 0.2, 0.02], "la mangrove": [0.12, 0.06, 0.16, 0.2, 0.005],
      "la plage de sable noir": [0.025, 0.05, 0.0, 0.025, 0.07], "l'île aux oiseaux": [0.1, 0.09, 0.1, 0.16, 0.01],
      "les coulées de lave refroidie": [0.0, 0.0, 0.01, 0.01, 0.2], "le grand volcan": [0.0, 0.0, 0.0, 0.0, 0.15], "bord": [0.05, 0.07, 0.04, 0.06, 0.01],
    };
    const ROCHES = [0x4a4650, 0x5a5560, 0x6b5a50, 0x403c46];
    const ROCHES_CLAIRES = [0x7a746c, 0x8a8278];
    const listes = { pal: [], fou: [], bus: [], roc: [], sab: [] };
    const PAS = 5;
    for (let gx = -TAILLE + 6; gx < TAILLE - 6; gx += PAS) for (let gz = -TAILLE + 6; gz < TAILLE - 6; gz += PAS) {
      const x = gx + (alea() - 0.5) * PAS, z = gz + (alea() - 0.5) * PAS;
      const h = haut(x, z);
      if (h < SEA - 2.5) continue;           // trop profond : rien à poser ici (le corail est traité plus bas)
      if (eau(x, z)) continue;
      const hum = h - SEA;                    // 0 = au ras de l'eau
      if (hum < 0.35) continue;
      if (interdit(x, z)) continue;
      const pente = Math.max(Math.abs(haut(x + 1.5, z) - h), Math.abs(haut(x, z + 1.5) - h)) / 1.5;
      const bm = biome(x, z), tab = TABLE[bm] || TABLE.bord;
      const sable = hum < 1.1;                // la bande de sable au bord de l'eau
      let r = alea(), acc = 0, genre = -1;
      for (let i = 0; i < 5; i++) { acc += tab[i]; if (r < acc) { genre = i; break; } }
      // au bord de la mer : surtout des cocotiers, des coquillages, quelques buissons
      if (sable && genre < 0 && alea() < 0.2) { listes.sab.push([x, h, z, bm]); continue; }
      if (genre < 0) continue;
      if (sable && (genre === 0 || genre === 2)) genre = 1;
      if (genre === 4 && bm !== "le grand volcan" && bm !== "les coulées de lave refroidie" && bm !== "la plage de sable noir" && alea() < 0.6) continue;
      if (genre <= 1 && pente > 0.6) continue;
      if (genre === 2 && pente > 0.8) continue;
      (genre <= 1 ? listes.pal : genre === 2 ? listes.fou : genre === 3 ? listes.bus : listes.roc).push([x, h, z, bm, genre]);
    }
    // plafonds : on retire au hasard ce qui dépasse
    const plafond = (l, n) => { while (l.length > n) l.splice(Math.floor(alea() * l.length), 1); };
    plafond(listes.pal, 330); plafond(listes.fou, 330); plafond(listes.bus, 230); plafond(listes.roc, 190); plafond(listes.sab, 120);

    for (const [x, h, z, bm, genre] of listes.pal) {
      const coco = genre === 1, haute = coco ? entre(3.6, 5.2) : entre(4.4, 6.8), pen = coco ? entre(1.0, 2.4) : entre(0.2, 0.9), ang = alea() * 6.28;
      palmier(cuiseur(x, z), x, h, z, haute, pen, ang, coco); total.palmiers++;
      if (!eauPres(x, z, 3.2)) obstacles.push({ x, z, r: 0.38, cam: 0.5 });
    }
    for (const [x, h, z] of listes.fou) { fougere(cuiseur(x, z), x, h, z, entre(0.8, 1.35)); total.fougeres++; }
    for (const [x, h, z, bm] of listes.bus) { buisson(cuiseur(x, z), x, h - 0.05, z, entre(0.5, 0.95), bm !== "le grand volcan" && alea() < 0.55); total.buissons++; }
    for (const [x, h, z, bm] of listes.roc) {
      const gros = alea() < 0.3, r = gros ? entre(1.1, 2.0) : entre(0.4, 0.9), lave = bm === "le grand volcan" || bm === "les coulées de lave refroidie" || bm === "la plage de sable noir";
      rocher(cuiseur(x, z), x, h - 0.1, z, r, lave ? ROCHES : ROCHES_CLAIRES); total.rochers++;
      if (r > 0.8 && !eauPres(x, z, 3.5 + r)) obstacles.push({ x, z, r: r * 0.85, cam: r + 0.2 });
    }
    for (const [x, h, z] of listes.sab) {
      if (alea() < 0.3) etoile(cuiseur(x, z), x, h, z); else for (let i = 0; i < 1 + Math.floor(alea() * 3); i++) coquille(cuiseur(x, z), x + entre(-0.6, 0.6), h, z + entre(-0.6, 0.6));
      total.coquilles++;
    }

    // ----- coraux : dans le lagon, les mares et les eaux peu profondes près des rives -----
    const lacs = P.lacs || [];
    let nc = 0;
    for (let essai = 0; essai < 6000 && nc < 150; essai++) {
      let x, z;
      if (alea() < 0.55 && lacs.length) { const l = lacs[0], a = alea() * 6.28, d = Math.sqrt(alea()) * l.r * 0.95; x = l.x + Math.cos(a) * d; z = l.z + Math.sin(a) * d; }
      else { const ile = P.iles[Math.floor(alea() * P.iles.length)], a = alea() * 6.28, d = ile.r * (1.0 + alea() * 0.28); x = ile.x + Math.cos(a) * d; z = ile.z + Math.sin(a) * d; }
      if (Math.abs(x) > TAILLE - 10 || Math.abs(z) > TAILLE - 10) continue;
      if (!eau(x, z)) continue;
      const h = haut(x, z), niv = monde.niveauEau(x, z), prof = niv - h;
      if (prof < 0.15 || prof > 1.4) continue;     // têtes de corail qui affleurent la surface (l'eau est opaque : seul le haut se voit)
      if (P.quai && Math.hypot(x - P.quai.x, z - P.quai.z) < 14) continue;   // pas sous le bateau
      corail(cuiseur(x, z), x, niv - 0.45, z, entre(0.8, 1.4)); nc++; total.coraux++; if (lieuxCoraux.length < 40) lieuxCoraux.push({ x: Math.round(x), z: Math.round(z) });
    }

    // ----- pontons et barques (aucun obstacle : la barque du joueur passe partout) -----
    // cherche le rivage en partant de (x0,z0) dans la direction ang ; renvoie le dernier point sec
    const rivage = (x0, z0, ang, max) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d < max; d += 0.5) { const x = x0 + ca * d, z = z0 + sa * d; if (eau(x, z) || haut(x, z) < SEA + 0.3) return { x: x0 + ca * Math.max(0, d - 1), z: z0 + sa * Math.max(0, d - 1), d }; }
      return null;
    };
    const posePonton = (x0, z0, ang, avant, long, couleurBarque) => {
      const r = rivage(x0, z0, ang, 90); if (!r) return;
      const ca = Math.cos(ang), sa = Math.sin(ang), dx = r.x - ca * avant, dz = r.z - sa * avant;
      if (interdit2(dx, dz)) return;
      ponton(bois, dx, SEA + 0.5, dz, ang, long + avant); total.pontons++; lieuxPontons.push({ x: Math.round(dx), z: Math.round(dz), ang });
      // une barque tirée sur le sable à côté, une autre amarrée au bout
      const cx = -sa, cz = ca;     // le côté
      const bx = r.x + cx * 3.4 - ca * 1.2, bz = r.z + cz * 3.4 - sa * 1.2;
      barque(bois, bx, Math.max(haut(bx, bz), SEA) - 0.02, bz, Math.atan2(ca, sa) + 0.3, couleurBarque); total.barques++;
      const fx = r.x + ca * (long - 0.2) - cx * 2.0, fz = r.z + sa * (long - 0.2) - cz * 2.0;
      if (eau(fx, fz)) { barque(bois, fx, SEA - 0.05, fz, Math.atan2(ca, sa), choisir([0xe0583a, 0x2f7fb8, 0xf2c23a, 0x3aa86a])); total.barques++; }
    };
    const interdit2 = (x, z) => villages.some(v => Math.hypot(x - v.x, z - v.z) < 5);
    // Port-Palmier : deux pontons de part et d'autre du quai (le quai reste libre pour le bateau)
    posePonton(-22, 130, Math.PI / 2, 2.5, 5.5, 0xe0583a);
    posePonton(24, 130, Math.PI / 2, 2.5, 5.5, 0x2f7fb8);
    // le lagon : un ponton de pêche sur la rive ouest
    posePonton(66, 108, 0, 2.5, 5, 0xf2c23a);
    // les Pilotis, les Sables noirs, les Mouettes : un ponton chacun vers la mer
    const v = (nom) => villages.find(q => q.nom === nom);
    const vp = v("les Pilotis"); if (vp) posePonton(vp.x - 8, vp.z + 12, Math.PI / 2 + 0.25, 2.5, 5, 0x3aa86a);
    const vs = v("le village des Sables noirs"); if (vs) posePonton(vs.x + 6, vs.z + 24, Math.PI / 2, 2.5, 5, 0xe0583a);
    const vm = v("le village des Mouettes"); if (vm) posePonton(vm.x + 18, vm.z + 14, 0.5, 2.5, 5, 0x2f7fb8);
    // deux barques tirées sur des plages tranquilles
    for (const [ex, ez, ang, coul2] of [[150, 128, Math.PI / 2, 0xf2c23a], [-66, 150, Math.PI / 2, 0xe0583a]]) {
      const r = rivage(ex, ez - 30, ang, 80); if (r && !interdit2(r.x, r.z)) { barque(bois, r.x, Math.max(haut(r.x, r.z), SEA) - 0.02, r.z - 0.4, 0.4, coul2); total.barques++; }
    }

    // ----- on cuit les maillages -----
    const matiere = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const meshes = [];
    const fabrique = (c, nom) => {
      if (!c.n) return;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(c.p, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(c.c, 3));
      g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
      const m = new THREE.Mesh(g, matiere); m.name = nom; m.frustumCulled = true;
      m.userData.decorIles = true; scene.add(m); meshes.push(m);
      c.p = null; c.c = null;
    };
    let tris = 0;
    for (const k in cellules) { tris += cellules[k].n; fabrique(cellules[k], "decor-iles-" + k); }
    tris += bois.n; fabrique(bois, "decor-iles-bois");
    if (obstacles.length) monde.ajouterObstacles(obstacles);
    const stats = { pontons: lieuxPontons, coraux: lieuxCoraux, meshes: meshes.length, triangles: tris, obstacles: obstacles.length, total, ms: (typeof performance !== "undefined") ? Math.round(performance.now() - t0) : 0 };
    window.DECOR_ILES = { stats, meshes };
    return stats;
  };
})();
