// monde-profil.js : construit un monde à partir de DONNÉES (un « profil »), avec la MÊME interface que construireMonde (monde.js).
// Codeur 385, étape 1B du projet TROIS MONDES (voir CONCEPTION-MONDES.md). monde.js n'est pas touché.
//
// Usage : const monde = construireMondeProfil(scene, PROFILS_MONDE.essai);   // ou n'importe quel objet profil
//         monde.dispose();   // retire et libère tout (géométries, matières) : un monde ne reste pas en mémoire pour rien
//
// FORMAT DU PROFIL (tout est facultatif sauf iles, zones ; les valeurs par défaut sont entre parenthèses)
// {
//   nom, graine (1), taille (demi-côté de la carte en mètres, 300),
//   niveauMer (-1), base (3 : hauteur de la terre des îles), fond (-5 : fond de la mer), amplitude (2.2 : collines douces),
//   depart {x,z} ({0,0.5}), maison {x,z} ({0,-2}),
//   iles:  [{ x, z, r, irreg (0.12 : déformation du contour), base (profil.base) }]   // la terre ; tout le reste est mer
//   reliefs: [{ type "cone"|"plateau" ("cone"), x, z, r, h, bruit (4), cratere {r, prof},
//               teinte [{ h0, h1, couleur, force }] (couleur du sol selon l'altitude, près du relief) }]
//   lacs:  [{ x, z, r, niveau (auto) }]                                   // eau douce dans une cuvette
//   plats: [{ x, z, r0, r1, niveau (sol naturel) }]                       // endroits aplatis (les villages le sont déjà)
//   zones: [{ nom, element, aussi [], centre {x,z}, rayon, niveaux [min,max], sol, alt, fin (0.4), ancres [{x,z,r,min,poids}] }]
//   villages: [{ nom, x, z, rayon (40) }]
//   chemins: [[x0,z0,x1,z1], ...] ou "auto" (de la maison vers chaque village et chaque zone)
//   couleurs: { sable, sableMouille, chemin, roche, mer1 (eau peu profonde), mer2 (eau profonde), lac }
//   sables: [{ x, z, r, couleur }]                                       // sable d'une autre couleur autour d'un endroit (sable noir)
//   (champs libres lus par d'autres fichiers : quai {x,z,cap} ; villages : port, defi, medaille, tournoi)
//   glaces: [{ x, z, r, couleur, force (0.95) }]                          // (Codeur 395) surface gelée : le sol prend une couleur de glace (contour irrégulier) ; on y marche (à aplatir avec `plats`)
//   altitudes: [{ h0, h1, couleur, force }]                              // teintes selon la hauteur (roche, neige...) partout
//   pente: 0.8 (au-delà de cette raideur le sol montre la roche ; 0 = jamais)
//   fumees: [{ x, z, y, grand }]                                         // fumées (volcan, sources chaudes)
//   ciel, meteo : données gardées dans monde.profil pour ambiance.js / saisons.js (ce moteur ne les lit pas)
//   liberer (true : les tableaux de sommets du sol sont rendus au processeur après leur envoi à la carte graphique)
// }
// Téléphone : un morceau de sol = 1 appel de dessin (3 niveaux de détail qui partagent sommets ET index), morceaux entièrement
// sous la mer jamais créés, l'eau = 1 maillage de mer + 1 par lac, les fumées = 1 InstancedMesh, tableaux CPU libérés après envoi.
"use strict";

var PROFILS_MONDE = (typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE) || {};

function construireMondeProfil(scene, P) {
  const PI = Math.PI;
  const def = (v, d) => (v === undefined || v === null ? d : v);
  const TAILLE = def(P.taille, 300);
  const SEA = def(P.niveauMer, -1);
  const BASE = def(P.base, 3), FOND = def(P.fond, -5), AMPL = def(P.amplitude, 2.2);
  const DEPART = Object.assign({ x: 0, z: 0.5 }, P.depart || {});
  const MAISON = Object.assign({ x: 0, z: -2 }, P.maison || {});
  const COUL = Object.assign({ sable: 0xdcc88e, sableMouille: 0xa08e5e, chemin: 0xb8996a, roche: 0x8a867e, mer1: 0x56bcd8, mer2: 0x2a6cae, lac: 0x3f96d6 }, P.couleurs || {});
  const PENTE = def(P.pente, 0.8);
  let MAREE = 0;

  // ---------- hasard et bruit (copiés de monde.js : mêmes formules) ----------
  let sem = (def(P.graine, 1) * 2654435761 + 20261125) | 0;
  function m_alea() {
    sem = (sem + 0x6D2B79F5) | 0;
    let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const m_lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const m_h2 = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  function m_bruit(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return m_h2(i, j) * (1 - u) * (1 - v) + m_h2(i + 1, j) * u * (1 - v) + m_h2(i, j + 1) * (1 - u) * v + m_h2(i + 1, j + 1) * u * v;
  }

  // ---------- les zones, les villages ----------
  const ZONES = (P.zones || []).map(z0 => {
    const z = Object.assign({ aussi: undefined, niveaux: [1, 5], sol: 0x7cc05a, alt: 0x6fb352, fin: 0.4 }, z0);
    z.centre = { x: z0.centre.x, z: z0.centre.z };
    z.ancres = (z0.ancres || []).map(a => Object.assign({}, a));
    const dx = MAISON.x - z.centre.x, dz = MAISON.z - z.centre.z, d = Math.hypot(dx, dz) || 1;
    z.dir = { x: dx / d, z: dz / d }; z.yaw = Math.atan2(z.dir.x, z.dir.z);
    z.col = new THREE.Color(z.sol); z.colAlt = new THREE.Color(z.alt);
    z.entree = { x: z.centre.x + z.dir.x * z.rayon * 0.85, z: z.centre.z + z.dir.z * z.rayon * 0.85 };
    return z;
  });
  const VILLAGES = (P.villages || []).map(v => Object.assign({}, v, { rayon: def(v.rayon, 40) }));   // les champs en plus (port, defi, medaille, tournoi) restent lisibles
  const m_dansVillage = (x, z, marge) => { for (const v of VILLAGES) if (Math.hypot(x - v.x, z - v.z) < v.rayon + (marge || 0)) return true; return false; };

  // ---------- la terre : des îles (disques déformés), des reliefs, des endroits plats ----------
  const ILES = (P.iles || []).map((il, k) => ({ x: il.x, z: il.z, r: il.r, irreg: def(il.irreg, 0.12), base: def(il.base, BASE), ph: k * 1.7 + 0.4 }));
  const RELIEFS = (P.reliefs || []).map(r => Object.assign({ type: "cone", bruit: 4, h: 10 }, r));
  function terre(x, z) {   // la forme des îles seule : plateau, puis talus qui plonge vers le fond
    let h = FOND;
    for (let k = 0; k < ILES.length; k++) {
      const il = ILES[k], dx = x - il.x, dz = z - il.z;
      if (Math.abs(dx) > il.r * 1.6 || Math.abs(dz) > il.r * 1.6) continue;
      const a = Math.atan2(dz, dx);
      const re = il.r * (1 + il.irreg * (0.55 * Math.sin(3 * a + il.ph) + 0.35 * Math.sin(5 * a + 2 * il.ph) + 0.5 * (m_bruit(x / 30, z / 30) - 0.5)));
      const d = Math.hypot(dx, dz) / re;
      if (d > 1.35) continue;
      const hh = il.base + (FOND - il.base) * m_lisse(0.8, 1.3, d);
      if (hh > h) h = hh;
    }
    return h;
  }
  function m_naturel(x, z) {
    const t = terre(x, z);
    let h = t + m_lisse(SEA + 0.5, SEA + 3.2, t) * AMPL * (m_bruit(x / 46 + 11, z / 46 + 5) + 0.45 * m_bruit(x / 17 + 3, z / 17 + 9));
    for (let k = 0; k < RELIEFS.length; k++) {
      const r = RELIEFS[k], d = Math.hypot(x - r.x, z - r.z);
      if (r.type === "plateau") { if (d < r.r * 1.25) h += (r.h + 2 * m_bruit(x / 22, z / 22)) * m_lisse(r.r * 1.2, r.r * 0.78, d); continue; }
      if (d < r.r) {
        const u = 1 - d / r.r;
        h += u * u * (3 - 2 * u) * (r.h + r.bruit * m_bruit(x / 11, z / 11));
        if (r.cratere && d < r.cratere.r) h -= r.cratere.prof * m_lisse(r.cratere.r, r.cratere.r * 0.22, d);
      }
    }
    return h;
  }
  const PLATS = [];
  function m_aplatir(x, z, r0, r1, niveau) { const f = { x, z, r0, r1, l: niveau === undefined ? m_naturel(x, z) : niveau }; PLATS.push(f); return f; }
  for (const v of VILLAGES) m_aplatir(v.x, v.z, v.rayon, v.rayon + 22, Math.max(SEA + 0.8, m_naturel(v.x, v.z)));
  for (const p of (P.plats || [])) m_aplatir(p.x, p.z, p.r0, p.r1, p.niveau);

  // ---------- les lacs (eau douce) ----------
  const LACS = (P.lacs || []).map(l0 => {
    const l = { x: l0.x, z: l0.z, r: l0.r };
    if (l0.niveau !== undefined) l.niv = l0.niveau;
    else { let mn = 1e9; for (let k = 0; k < 8; k++) { const a = k * PI / 4; mn = Math.min(mn, m_naturel(l.x + Math.cos(a) * l.r * 1.2, l.z + Math.sin(a) * l.r * 1.2)); } l.niv = Math.max(SEA + 0.4, mn - 0.5); }
    return l;
  });
  const m_rLac = (l, a) => l.r * (1 + 0.1 * Math.sin(3 * a + 0.5) + 0.07 * Math.sin(5 * a + 1));
  const m_sdLac = (l, x, z) => { const dx = x - l.x, dz = z - l.z; return Math.hypot(dx, dz) - m_rLac(l, Math.atan2(dz, dx)); };

  function hauteurSol(x, z) {
    let h = m_naturel(x, z);
    for (let k = 0; k < PLATS.length; k++) {
      const f = PLATS[k], dx = x - f.x, dz = z - f.z, d2 = dx * dx + dz * dz;
      if (d2 < f.r1 * f.r1) h += (f.l - h) * m_lisse(f.r1, f.r0, Math.sqrt(d2));
    }
    for (let k = 0; k < LACS.length; k++) {
      const l = LACS[k];
      if (Math.abs(x - l.x) > l.r * 1.3 + 4 || Math.abs(z - l.z) > l.r * 1.3 + 4) continue;
      const sd = m_sdLac(l, x, z);
      if (sd < 3) h += (l.niv - 1.4 - h) * m_lisse(3, -2.5, sd);
    }
    return h;
  }
  function niveauEau(x, z) {
    for (let k = 0; k < LACS.length; k++) { const l = LACS[k]; if (Math.abs(x - l.x) < l.r * 1.3 + 2 && Math.abs(z - l.z) < l.r * 1.3 + 2 && m_sdLac(l, x, z) < 1.0) return l.niv; }
    return SEA + MAREE;
  }
  const dansLEau = (x, z) => hauteurSol(x, z) < niveauEau(x, z) - 0.03;

  // ---------- les chemins ----------
  const CHEMINS = [];
  if (P.chemins === "auto") {
    for (const v of VILLAGES) CHEMINS.push([MAISON.x, MAISON.z, v.x, v.z]);
    for (const z of ZONES) CHEMINS.push([MAISON.x, MAISON.z, z.centre.x + z.dir.x * z.rayon * z.fin, z.centre.z + z.dir.z * z.rayon * z.fin]);
  } else for (const c of (P.chemins || [])) CHEMINS.push(c.slice());
  function m_distChemin(x, z) {
    let m = 1e9;
    for (let k = 0; k < CHEMINS.length; k++) {
      const c = CHEMINS[k], vx = c[2] - c[0], vz = c[3] - c[1], t = Math.max(0, Math.min(1, ((x - c[0]) * vx + (z - c[1]) * vz) / (vx * vx + vz * vz || 1)));
      const d = Math.hypot(x - c[0] - vx * t, z - c[1] - vz * t);
      if (d < m) m = d;
    }
    return m;
  }

  // ---------- la couleur du sol ----------
  const C_SABLE = new THREE.Color(COUL.sable), C_MOUILLE = new THREE.Color(COUL.sableMouille), C_CHEMIN = new THREE.Color(COUL.chemin), C_ROCHE = new THREE.Color(COUL.roche);
  const ALT = (P.altitudes || []).map(a => ({ h0: a.h0, h1: a.h1, c: new THREE.Color(a.couleur), f: def(a.force, 1) }));
  for (const r of RELIEFS) r.tn = (r.teinte || []).map(a => ({ h0: a.h0, h1: a.h1, c: new THREE.Color(a.couleur), f: def(a.force, 1) }));
  const GLACES = (P.glaces || []).map(g => ({ x: g.x, z: g.z, r: g.r, c: new THREE.Color(g.couleur), f: def(g.force, 0.95) }));
  const C_TMP = new THREE.Color(), C_TMP2 = new THREE.Color();
  const SABLES = (P.sables || []).map(s => ({ x: s.x, z: s.z, r: s.r, c: new THREE.Color(s.couleur), cm: new THREE.Color(s.couleur).multiplyScalar(0.7) }));
  function m_couleurSol(x, z, h, ny, out) {
    let sw = 0, r = 0, g = 0, b = 0;
    const k = m_lisse(0.4, 0.62, m_bruit(x / 12 + 3.1, z / 12 - 1.7));
    for (let i = 0; i < ZONES.length; i++) {
      const zn = ZONES[i], d = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon, d2 = d * d, w = 1 / (0.05 + d2 * d2 * d2);
      sw += w;
      r += w * (zn.col.r + (zn.colAlt.r - zn.col.r) * k); g += w * (zn.col.g + (zn.colAlt.g - zn.col.g) * k); b += w * (zn.col.b + (zn.colAlt.b - zn.col.b) * k);
    }
    if (sw > 0) { r /= sw; g /= sw; b /= sw; } else { r = 0.5; g = 0.7; b = 0.35; }
    const mix = (c, f) => { r += (c.r - r) * f; g += (c.g - g) * f; b += (c.b - b) * f; };
    const rel = h - SEA;
    if (rel < 1.7) {
      let cs = C_SABLE, cm = C_MOUILLE;
      for (let i = 0; i < SABLES.length; i++) {   // sable d'une autre couleur autour de certains endroits (sable noir...)
        const s = SABLES[i], f = m_lisse(s.r, s.r * 0.7, Math.hypot(x - s.x, z - s.z));
        if (f > 0) { cs = C_TMP.copy(C_SABLE).lerp(s.c, f); cm = C_TMP2.copy(C_MOUILLE).lerp(s.cm, f); }
      }
      mix(cs, m_lisse(1.7, 0.4, rel)); if (rel < 0.25) mix(cm, m_lisse(0.25, -0.5, rel));
    }
    const dc = CHEMINS.length ? m_distChemin(x, z) : 99;
    if (dc < 1.9 && rel > 0.4) mix(C_CHEMIN, m_lisse(1.9, 1.0, dc) * 0.85);
    for (let i = 0; i < ALT.length; i++) { const a = ALT[i]; mix(a.c, m_lisse(a.h0, a.h1, h) * a.f); }
    for (let i = 0; i < RELIEFS.length; i++) {
      const rl = RELIEFS[i]; if (!rl.tn.length) continue;
      if (Math.hypot(x - rl.x, z - rl.z) > rl.r * 1.1) continue;
      for (const a of rl.tn) mix(a.c, m_lisse(a.h0, a.h1, h) * a.f);
    }
    if (PENTE > 0) mix(C_ROCHE, m_lisse(PENTE + 0.1, PENTE - 0.1, ny) * 0.8);
    for (let i = 0; i < GLACES.length; i++) {   // glace : contour irrégulier, un peu plus claire au centre
      const g = GLACES[i], dx = x - g.x, dz = z - g.z;
      if (Math.abs(dx) > g.r * 1.3 + 3 || Math.abs(dz) > g.r * 1.3 + 3) continue;
      const a = Math.atan2(dz, dx), re = g.r * (1 + 0.1 * Math.sin(3 * a + 0.5) + 0.07 * Math.sin(5 * a + 1)), sd = Math.hypot(dx, dz) - re;
      if (sd < 2) { mix(g.c, m_lisse(2, -1, sd) * g.f); if (sd < -2) mix(C_TMP.setRGB(0.93, 0.98, 1), 0.18 * m_bruit(x / 5 + 7, z / 5)); }
    }
    const lum = 0.93 + 0.14 * m_bruit(x * 0.45, z * 0.45) + 0.1 * (m_bruit(x * 0.06, z * 0.06) - 0.5);
    out[0] = Math.min(1, r * lum); out[1] = Math.min(1, g * lum); out[2] = Math.min(1, b * lum);
  }

  // ---------- le sol en morceaux : 1 appel de dessin par morceau, 3 niveaux de détail ----------
  const MAT_V = new THREE.MeshLambertMaterial({ vertexColors: true });
  const MAT_SOL = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 });
  const PAS = def(P.pas, 2.5), CELL = 32, DJ = 7;
  const NC = Math.max(1, Math.ceil(2 * TAILLE / (CELL * PAS)));     // morceaux par côté
  const N = NC * CELL, DEMI = N * PAS / 2;                          // le sol couvre un peu plus que la carte
  const HG = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) HG[j * (N + 1) + i] = hauteurSol(-DEMI + i * PAS, -DEMI + j * PAS);
  const TERRAIN = [], GEOS = [];
  // les index sont les mêmes pour tous les morceaux : fabriqués une seule fois (le niveau 0 : tous les sommets, puis 1 sur 2, 1 sur 4)
  const nv0 = (CELL + 1) * (CELL + 1), NJ = 4 * CELL;
  const BORD = [];
  for (let k = 0; k < CELL; k++) BORD.push(k);
  for (let k = 0; k < CELL; k++) BORD.push(k * (CELL + 1) + CELL);
  for (let k = 0; k < CELL; k++) BORD.push(CELL * (CELL + 1) + CELL - k);
  for (let k = 0; k < CELL; k++) BORD.push((CELL - k) * (CELL + 1));
  const INDEX = [1, 2, 4].map(pasLod => {
    const lst = [], n = CELL / pasLod;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = j * pasLod * (CELL + 1) + i * pasLod, b = a + pasLod, c = a + pasLod * (CELL + 1), d = c + pasLod;
      lst.push(a, c, b, b, c, d);
    }
    if (pasLod > 1) for (let k = 0; k < NJ; k += pasLod) {   // jupe sous chaque bord : cache les fentes entre morceaux de détail différent
      const k2 = (k + pasLod) % NJ, vA = BORD[k], vB = BORD[k2], jA = nv0 + k, jB = nv0 + k2;
      lst.push(vA, jA, vB, vB, jA, jB, vA, vB, jA, jA, vB, jB);
    }
    return new THREE.BufferAttribute(new Uint16Array(lst), 1);
  });
  {
    const H = (i, j) => HG[Math.min(N, Math.max(0, j)) * (N + 1) + Math.min(N, Math.max(0, i))];
    const col = [0, 0, 0], liberer = P.liberer !== false;
    for (let cj = 0; cj < NC; cj++) for (let ci = 0; ci < NC; ci++) {
      let hmax = -1e9;
      for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) hmax = Math.max(hmax, H(ci * CELL + i, cj * CELL + j));
      if (hmax < SEA - 0.6) continue;   // entièrement sous la mer opaque : jamais vu, on ne le fabrique pas
      const pos = new Float32Array((nv0 + NJ) * 3), nor = new Float32Array((nv0 + NJ) * 3), cl = new Float32Array((nv0 + NJ) * 3);
      let p = 0;
      for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) {
        const gi = ci * CELL + i, gj = cj * CELL + j, x = -DEMI + gi * PAS, z = -DEMI + gj * PAS, h = H(gi, gj);
        pos[p] = x; pos[p + 1] = h; pos[p + 2] = z;
        const nx = H(gi - 1, gj) - H(gi + 1, gj), nz = H(gi, gj - 1) - H(gi, gj + 1), ny = 2 * PAS, l = Math.hypot(nx, ny, nz);
        nor[p] = nx / l; nor[p + 1] = ny / l; nor[p + 2] = nz / l;
        m_couleurSol(x, z, h, ny / l, col); cl[p] = col[0]; cl[p + 1] = col[1]; cl[p + 2] = col[2];
        p += 3;
      }
      for (let k = 0; k < NJ; k++) {
        const s0 = BORD[k] * 3, d0 = (nv0 + k) * 3;
        pos[d0] = pos[s0]; pos[d0 + 1] = pos[s0 + 1] - DJ; pos[d0 + 2] = pos[s0 + 2];
        nor[d0] = nor[s0]; nor[d0 + 1] = nor[s0 + 1]; nor[d0 + 2] = nor[s0 + 2];
        cl[d0] = cl[s0]; cl[d0 + 1] = cl[s0 + 1]; cl[d0 + 2] = cl[s0 + 2];
      }
      const aPos = new THREE.BufferAttribute(pos, 3), aNor = new THREE.BufferAttribute(nor, 3), aCol = new THREE.BufferAttribute(cl, 3);
      if (liberer) for (const a of [aPos, aNor, aCol]) a.onUpload(function () { this.array = null; });   // le tableau a été envoyé à la carte graphique : on le rend
      const x0 = -DEMI + ci * CELL * PAS, z0 = -DEMI + cj * CELL * PAS, L = CELL * PAS;
      const centre = new THREE.Vector3(x0 + L / 2, (hmax + SEA) / 2, z0 + L / 2);
      const bs = new THREE.Sphere(centre, Math.hypot(L / 2, L / 2, (hmax - SEA) / 2 + DJ + 6));
      const meshes = INDEX.map((ix, k) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", aPos); g.setAttribute("normal", aNor); g.setAttribute("color", aCol); g.setIndex(ix);
        g.boundingSphere = bs.clone(); g.boundingBox = new THREE.Box3();
        const m = new THREE.Mesh(g, MAT_SOL); m.receiveShadow = true; m.visible = k === 0; m.matrixAutoUpdate = false;
        scene.add(m); GEOS.push(g);
        return m;
      });
      TERRAIN.push({ meshes, x0, z0, niv: 0 });
    }
  }
  let m_camX = 0, m_camZ = 0, lodT = -1e9;
  function majTerrain(x, z, force) {
    m_camX = x; m_camZ = z;
    const n = performance.now();
    if (!force && n - lodT < 1000) return;
    lodT = n;
    const L = CELL * PAS;
    for (const c of TERRAIN) {
      const dx = Math.max(c.x0 - x, 0, x - (c.x0 + L)), dz = Math.max(c.z0 - z, 0, z - (c.z0 + L)), d = Math.hypot(dx, dz);
      const niv = d < 45 ? 0 : d < 110 ? 1 : 2;
      if (niv !== c.niv) { c.meshes[c.niv].visible = false; c.meshes[niv].visible = true; c.niv = niv; }
    }
  }

  // ---------- l'eau : un lac = un maillage en éventail, la mer = un grand plan à vagues ----------
  const EAUX = [], MAT_LAC = new THREE.MeshLambertMaterial({ color: COUL.lac }), LAC_MESH = [];
  for (const l of LACS) {
    const n = 40, pos = new Float32Array((n + 1) * 3), idx = [];
    pos[0] = l.x; pos[1] = l.niv; pos[2] = l.z;
    for (let k = 0; k < n; k++) { const a = k / n * PI * 2, r = m_rLac(l, a) + 1.5; pos[3 + k * 3] = l.x + Math.cos(a) * r; pos[4 + k * 3] = l.niv; pos[5 + k * 3] = l.z + Math.sin(a) * r; idx.push(0, 1 + (k + 1) % n, 1 + k); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from({ length: (n + 1) * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT_LAC); m.matrixAutoUpdate = false; scene.add(m); EAUX.push(m); LAC_MESH.push(m); GEOS.push(g);
  }
  const MER_W = 2 * (TAILLE + 260), MER_SEG = Math.max(24, Math.min(56, Math.round(MER_W / 20)));
  const merGeo = new THREE.PlaneGeometry(MER_W, MER_W, MER_SEG, MER_SEG).rotateX(-PI / 2);
  {
    const p = merGeo.attributes.position, cl = new Float32Array(p.count * 3), c1 = new THREE.Color(COUL.mer1), c2 = new THREE.Color(COUL.mer2), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      c.copy(c1).lerp(c2, m_lisse(0, 8, SEA - hauteurSol(x, z)));
      cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b;
    }
    merGeo.setAttribute("color", new THREE.BufferAttribute(cl, 3));
  }
  merGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, SEA, 0), MER_W);
  merGeo.boundingBox = new THREE.Box3(new THREE.Vector3(-MER_W / 2, SEA - 1, -MER_W / 2), new THREE.Vector3(MER_W / 2, SEA + 1, MER_W / 2));
  const mer = new THREE.Mesh(merGeo, MAT_V.clone());   // matière à part : ambiance.js lui met le shader d'eau
  mer.position.y = SEA; mer.frustumCulled = false; scene.add(mer); EAUX.push(mer);
  const merPos = merGeo.attributes.position, merBase = Float32Array.from(merPos.array);
  GEOS.push(merGeo);
  function reglerMaree(m) { m = Math.max(-1.5, Math.min(1.5, +m || 0)); MAREE = m; mer.position.y = SEA + m; }

  // ---------- les fumées (un seul InstancedMesh) ----------
  const FUM = [];
  let fumee = null;
  if ((P.fumees || []).length) {
    for (const f of P.fumees) { const y = f.y !== undefined ? f.y : hauteurSol(f.x, f.z); for (let k = 0; k < (f.grand ? 10 : 5); k++) FUM.push({ x: f.x, y, z: f.z, grand: !!f.grand, ph: m_alea() }); }
    fumee = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xd8d4d0, transparent: true, opacity: 0.55, depthWrite: false }), FUM.length);
    fumee.frustumCulled = false; fumee.castShadow = false; scene.add(fumee); GEOS.push(fumee.geometry);
  }
  const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
  let img = 0;
  function maj(dt, t) {
    img++;
    if (fumee) {
      let k = 0;
      for (let i = 0; i < FUM.length; i++) {
        const f = FUM[i], dx = f.x - m_camX, dz = f.z - m_camZ, lim = f.grand ? 340 : 200;
        if (dx * dx + dz * dz > lim * lim) continue;
        const age = (t * (f.grand ? 0.08 : 0.16) + f.ph) % 1, haut = f.grand ? 30 : 7;
        const sc = (f.grand ? 3.2 : 0.6) * (0.7 + age * (f.grand ? 2.4 : 2.6)) * (1 - age * age);
        _P.set(f.x + age * (f.grand ? 12 : 3) + Math.sin(t + i) * 0.25, f.y + age * haut, f.z + Math.cos(t * 0.7 + i) * 0.25);
        _S.set(sc, sc * 0.9, sc); _M.compose(_P, _Q.identity(), _S); fumee.setMatrixAt(k++, _M);
      }
      fumee.count = k; fumee.instanceMatrix.needsUpdate = true;
    }
    if ((img & 1) === 0) {   // vagues : seulement la hauteur des sommets (les normales restent vers le haut : peu de travail)
      const a = merPos.array;
      for (let i = 0; i < merPos.count; i++) {
        const x = merBase[i * 3], z = merBase[i * 3 + 2];
        a[i * 3 + 1] = 0.12 * Math.sin(x * 0.09 + t * 1.3 + z * 0.05) + 0.07 * Math.sin(z * 0.11 - t * 1.9 + x * 0.03);
      }
      merPos.needsUpdate = true;
    }
  }

  // ---------- obstacles (même grille de 8 m que monde.js) ----------
  const obstacles = [], GR = new Map();
  const m_cle = (i, j) => i * 4096 + j;
  function m_obs(x, z, r, extra) {
    const o = Object.assign({ x, z, r }, extra || {});
    obstacles.push(o);
    const i0 = Math.floor((x - r) / 8), i1 = Math.floor((x + r) / 8), j0 = Math.floor((z - r) / 8), j1 = Math.floor((z + r) / 8);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = m_cle(i, j); let l = GR.get(k); if (!l) { l = []; GR.set(k, l); } l.push(o); }
    return o;
  }
  function m_obsPres(x, z, marge) {
    const l = GR.get(m_cle(Math.floor(x / 8), Math.floor(z / 8)));
    if (!l) return false;
    for (const o of l) { const r = o.r + marge; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return true; }
    return false;
  }

  // ---------- habitats des créatures ----------
  function m_zoneProche(x, z) {
    let best = ZONES[0], br = 1e9;
    for (const zn of ZONES) { const r = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon; if (r < br) { br = r; best = zn; } }
    return best;
  }
  function zoneA(x, z) { return m_zoneProche(x, z).nom; }
  function m_pointEau() {
    for (let essai = 0; essai < 300; essai++) {
      let x, z;
      if (LACS.length && (essai < 100 || !ILES.length) && Math.random() < 0.5) { const l = LACS[Math.floor(Math.random() * LACS.length)], a = Math.random() * PI * 2, d = Math.sqrt(Math.random()) * l.r * 0.85; x = l.x + Math.cos(a) * d; z = l.z + Math.sin(a) * d; }
      else if (ILES.length) { const il = ILES[Math.floor(Math.random() * ILES.length)], a = Math.random() * PI * 2, d = il.r * (1.15 + Math.random() * 0.5); x = il.x + Math.cos(a) * d; z = il.z + Math.sin(a) * d; }
      else { x = (Math.random() * 2 - 1) * (TAILLE - 5); z = (Math.random() * 2 - 1) * (TAILLE - 5); }
      if (Math.abs(x) > TAILLE - 3 || Math.abs(z) > TAILLE - 3) continue;
      const fond = hauteurSol(x, z), niv = niveauEau(x, z);
      if (fond > niv - 0.5) continue;
      return { x, z, y: Math.max(fond + 0.25, niv - 0.3 - Math.random() * 0.6) };
    }
    if (LACS.length) return { x: LACS[0].x, z: LACS[0].z, y: LACS[0].niv - 0.5 };
    return { x: -TAILLE + 10, z: -TAILLE + 10, y: SEA - 0.5 };
  }
  function pointsHabitat(element, milieu) {
    milieu = milieu || "sol";
    if (milieu === "eau") return m_pointEau();
    const cands = [];
    for (const zn of ZONES) { if (zn.element === element) cands.push([zn, 1]); else if (zn.aussi && zn.aussi.includes(element)) cands.push([zn, 0.3]); }
    if (!cands.length && ZONES.length) cands.push([ZONES[0], 1]);
    const tot = cands.reduce((s, c) => s + c[1], 0);
    let zn = cands.length ? cands[0][0] : null, u = Math.random() * tot;
    for (const c of cands) { u -= c[1]; if (u <= 0) { zn = c[0]; break; } }
    const air = milieu === "air", bord = element === "Eau";
    if (zn) for (let essai = 0; essai < 120; essai++) {
      let x, z;
      const ancres = zn.ancres;
      if (ancres.length && Math.random() < 0.7) {
        let tw = 0; for (const a of ancres) tw += a.poids || 1;
        let w = Math.random() * tw, an = ancres[0];
        for (const a of ancres) { w -= a.poids || 1; if (w <= 0) { an = a; break; } }
        const ang = Math.random() * PI * 2, d = (an.min || 0) + Math.sqrt(Math.random()) * Math.max(0.01, an.r - (an.min || 0));
        x = an.x + Math.cos(ang) * d; z = an.z + Math.sin(ang) * d;
      } else { const ang = Math.random() * PI * 2, d = Math.sqrt(Math.random()) * zn.rayon * 0.92; x = zn.centre.x + Math.cos(ang) * d; z = zn.centre.z + Math.sin(ang) * d; }
      if (Math.abs(x) > TAILLE - 4 || Math.abs(z) > TAILLE - 4) continue;
      const h = hauteurSol(x, z), niv = niveauEau(x, z);
      if (h < niv + 0.8 || m_dansVillage(x, z, 3)) continue;   // comme monde.js : pas dans l'eau ni sur la bande mouillée du rivage
      if (bord && essai < 80 && h > niv + 9) continue;
      if (m_obsPres(x, z, 0.8)) continue;
      return { x, z, y: h + (air ? 2.5 + Math.random() * 6 : 0) };
    }
    const fx = DEPART.x + 6, fz = DEPART.z + 6; return { x: fx, z: fz, y: hauteurSol(fx, fz) + (air ? 4 : 0) };
  }

  // ---------- libérer tout ----------
  let mort = false;
  function dispose() {
    if (mort) return; mort = true;
    const tous = [];
    for (const c of TERRAIN) for (const m of c.meshes) tous.push(m);
    for (const m of LAC_MESH) tous.push(m);
    tous.push(mer); if (fumee) tous.push(fumee);
    for (const m of tous) { if (m.parent) m.parent.remove(m); }
    for (const g of GEOS) g.dispose();
    for (const m of [MAT_V, MAT_SOL, MAT_LAC, mer.material]) m.dispose();
    if (fumee) { fumee.material.dispose(); if (fumee.dispose) fumee.dispose(); }
    TERRAIN.length = 0; EAUX.length = 0; LAC_MESH.length = 0; obstacles.length = 0; GR.clear(); FUM.length = 0;
  }

  return {
    taille: TAILLE,
    depart: { x: DEPART.x, z: DEPART.z },
    maison: { x: MAISON.x, z: MAISON.z },
    obstacles, zones: ZONES,
    zoneA, hauteurSol, dansLEau, pointsHabitat, maj, majTerrain,
    niveauEau, niveauMer: SEA, eaux: EAUX, reglerMaree, niveauMerActuel: () => SEA + MAREE, decalLigneEau: () => 0,
    villages: VILLAGES,
    soleil: null, lumieres: [],
    ajouterObstacles(liste) { for (const o of liste) m_obs(o.x, o.z, o.r, o); },
    stats: { meshes: TERRAIN.length * 3 + LACS.length + 1, morceaux: TERRAIN.length },
    matDecor: MAT_V, matSol: MAT_SOL,
    profil: P, dispose,
  };
}
