// monde.js : le grand monde du jeu (voir HABITATS.md).
// Une seule fonction globale : construireMonde(scene) -> objet monde (taille, depart, maison, obstacles, zoneA, zones,
// hauteurSol, dansLEau, pointsHabitat, maj). Tout le reste est caché dans la fonction (rien ne risque d'entrer en conflit).
"use strict";

function construireMonde(scene) {
  const TAILLE = 400;
  const PI = Math.PI;

  // ---------- hasard qui donne toujours le même monde ----------
  let sem = 20261125;
  function m_alea() {
    sem = (sem + 0x6D2B79F5) | 0;
    let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const m_entre = (a, b) => a + (b - a) * m_alea();
  const m_choix = t => t[Math.floor(m_alea() * t.length)];
  const m_lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const m_h2 = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  function m_bruit(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return m_h2(i, j) * (1 - u) * (1 - v) + m_h2(i + 1, j) * u * (1 - v) + m_h2(i, j + 1) * (1 - u) * v + m_h2(i + 1, j + 1) * u * v;
  }

  // ---------- les zones (le monde va de -400 à +400) ----------
  const ZONES = [
    { nom: "pré", element: "Plante", aussi: ["Terre", "Air"], centre: { x: 0, z: 0 }, rayon: 75, niveaux: [2, 6], sol: 0x7cc05a, alt: 0x6fb352, fin: 0 },
    { nom: "forêt", element: "Plante", centre: { x: -171, z: 27 }, rayon: 63, niveaux: [5, 9], sol: 0x4c8a3c, alt: 0x3f7634, fin: 0.3 },
    { nom: "étang et rivière", element: "Eau", centre: { x: -63, z: 180 }, rayon: 50, niveaux: [5, 10], sol: 0x74b058, alt: 0x68a34f, fin: 0.7 },
    { nom: "plage", element: "Eau", centre: { x: 36, z: 351 }, rayon: 60, niveaux: [6, 12], sol: 0xe6d49a, alt: 0xdcc78a, fin: 0.45 },
    { nom: "rochers et montagne", element: "Pierre", centre: { x: 153, z: -135 }, rayon: 52, niveaux: [7, 12], sol: 0x8da170, alt: 0x7f9166, fin: 0.7 },
    { nom: "dunes", element: "Terre", centre: { x: 198, z: 126 }, rayon: 57, niveaux: [6, 12], sol: 0xe3c27a, alt: 0xd9b46a, fin: 0.3 },
    { nom: "champs de terre", element: "Terre", centre: { x: -117, z: -135 }, rayon: 48, niveaux: [5, 10], sol: 0x7a5636, alt: 0x6a4a2e, fin: 0.3 },
    { nom: "neige", element: "Glace", centre: { x: -234, z: -270 }, rayon: 68, niveaux: [12, 20], sol: 0xf0f5f8, alt: 0xe0eaf1, fin: 0.55 },
    { nom: "terre volcanique", element: "Feu", centre: { x: 225, z: -297 }, rayon: 63, niveaux: [12, 20], sol: 0x4a3b36, alt: 0x6d3f2c, fin: 0.5 },
    { nom: "hauts plateaux", element: "Électrique", centre: { x: -9, z: -306 }, rayon: 60, niveaux: [10, 16], sol: 0xbcb25c, alt: 0xa9a050, fin: 0.75 },
    { nom: "falaises du vent", element: "Air", centre: { x: 306, z: -36 }, rayon: 52, niveaux: [8, 14], sol: 0x9bb26a, alt: 0x8da45e, fin: 0.35 },
    { nom: "vieille mine", element: "Métal", centre: { x: -306, z: -63 }, rayon: 42, niveaux: [11, 18], sol: 0x7d776c, alt: 0x6d685f, fin: 0.4 },
  ];
  const ZN = {};
  for (const z of ZONES) {
    ZN[z.nom] = z; z.ancres = [];
    const dx = 0 - z.centre.x, dz = 3 - z.centre.z, d = Math.hypot(dx, dz) || 1;
    z.dir = { x: dx / d, z: dz / d };               // direction vers la maison
    z.yaw = Math.atan2(z.dir.x, z.dir.z);
    z.col = new THREE.Color(z.sol); z.colAlt = new THREE.Color(z.alt);
  }
  const m_loc = (zn, lx, lz) => ({ x: zn.centre.x + lx * Math.cos(zn.yaw) + lz * Math.sin(zn.yaw), z: zn.centre.z - lx * Math.sin(zn.yaw) + lz * Math.cos(zn.yaw) });
  const m_loc_inv = (zn, x, z) => { const dx = x - zn.centre.x, dz = z - zn.centre.z; return { lx: dx * Math.cos(zn.yaw) - dz * Math.sin(zn.yaw), lz: dx * Math.sin(zn.yaw) + dz * Math.cos(zn.yaw) }; };
  const DEPART = { x: 0, z: 0.5 };
  const MAISON_POS = { x: 0, z: -6 };
  // lieux qui demandent un sol plat ou précis (le relief les respecte)
  const SOURCES_LOC = [[-19, 13], [19, 10], [-6, 35], [29, -16], [-32, -10], [6, -10]].map(([a, b]) => m_loc(ZN["terre volcanique"], a, b));
  const CHAMPS = [[-22, -14, 40, 28], [26, -10, 32, 24], [-8, 30, 44, 20]];
  const VOL = m_loc(ZN["terre volcanique"], 0, -35);
  const PIC = { x: ZN["rochers et montagne"].centre.x + 16, z: ZN["rochers et montagne"].centre.z - 10 };
  const PIC2 = { x: ZN["rochers et montagne"].centre.x - 30, z: ZN["rochers et montagne"].centre.z - 34 };
  const LAC = { x: ZN["neige"].centre.x, z: ZN["neige"].centre.z, r: 22 };
  const TROU = { x: ZN["neige"].centre.x + 18.5, z: ZN["neige"].centre.z + 3, r: 4.5, y: 0 };   // le trou dans la glace, au bord du lac gelé (eau libre : Narvalgel)
  const VILLAGES = [
    { nom: "village du pré", x: 0, z: -3, rayon: 40 },
    { nom: "village du port", x: 30, z: 262, rayon: 40 },
    { nom: "village des carrières", x: 88, z: -72, rayon: 40 },
    { nom: "village des dunes", x: 112, z: 72, rayon: 40 },
    { nom: "village des sapins", x: -176, z: -205, rayon: 40 },
    { nom: "village des forges", x: -60, z: -195, rayon: 40 },
    { nom: "village des hauteurs", x: 135, z: -230, rayon: 40 },
  ];
  const m_dansVillage = (x, z, marge) => VILLAGES.some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + (marge || 0));
  const MINE_PLAT = m_loc(ZN["vieille mine"], 0, 12);

  // ---------- l'eau : étang, rivière, mer ----------
  const BASE = 3.0, SEA = -1.0, NIV_ETANG = BASE - 1.6, Z1 = 250;
  const NIVEAU_EAU = SEA;
  let MAREE = 0;   // hauteur de la marée en mètres autour du niveau moyen (maree.js : reglerMaree) ; 0 = niveau moyen
  const ETANG = { x: -63, z: 180, r: 22 };
  const RIV = [[-63, 198], [-59, 227], [-41, 256], [-25, 284], [-34, 317], [-29, 346], [-22, 374]];
  const PONT = { x: -33, z: 270 };
  const m_rivage = x => 365 + 3.3 * Math.sin(x * 0.04) + 2.2 * Math.sin(x * 0.11 + 1);
  const m_Lb = z => 0.6 + (BASE - 0.6) * (1 - m_lisse(Z1, 365, z));   // sol bas : descend doucement vers la mer
  const m_WLf = z => Math.min(NIV_ETANG, m_Lb(z) - 1.6);               // niveau de l'eau douce
  function m_sdFresh(x, z) { // distance signée à l'étang et à la rivière
    if (z < 140 || x < -170 || x > 70) return 99;
    const dx = x - ETANG.x, dz = z - ETANG.z, ang = Math.atan2(dz, dx);
    const re = ETANG.r * (1 + 0.1 * Math.sin(3 * ang + 0.5) + 0.07 * Math.sin(5 * ang + 1));
    let sd = Math.hypot(dx, dz) - re;
    if (z > 185) {
      for (let i = 0; i < RIV.length - 1; i++) {
        const ax = RIV[i][0], az = RIV[i][1], bx = RIV[i + 1][0], bz = RIV[i + 1][1];
        const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
        const d = Math.hypot(x - ax - vx * t, z - az - vz * t) - (3.6 + 2.6 * ((i + t) / (RIV.length - 1)));
        if (d < sd) sd = d;
      }
    }
    return sd;
  }
  const m_sd = (x, z) => Math.min(m_sdFresh(x, z), m_rivage(x) - z); // positif sur la terre, négatif dans l'eau
  function niveauEau(x, z) { if ((x - TROU.x) * (x - TROU.x) + (z - TROU.z) * (z - TROU.z) < (TROU.r + 1) * (TROU.r + 1)) return TROU.y; return (m_rivage(x) - z < m_sdFresh(x, z)) ? SEA + MAREE : m_WLf(z); }

  // ---------- chemins de terre depuis la maison ----------
  const CHEMINS = [];
  for (const z of ZONES) {
    if (z.nom === "pré") continue;
    const fin = { x: z.centre.x + z.dir.x * z.rayon * z.fin, z: z.centre.z + z.dir.z * z.rayon * z.fin };
    z.entree = { x: z.centre.x + z.dir.x * z.rayon * 0.85, z: z.centre.z + z.dir.z * z.rayon * 0.85 };
    CHEMINS.push([0, 3, fin.x, fin.z]);
  }
  CHEMINS.push([0, 3, 112, 72], [0, 3, 30, 262], [0, 3, 88, -72], [0, 3, -176, -205], [0, 3, -60, -195], [0, 3, 135, -230]);
  CHEMINS.push([PONT.x - 24, PONT.z, PONT.x + 24, PONT.z]); // le petit pont
  function m_distChemin(x, z) {
    let m = 1e9;
    for (const c of CHEMINS) {
      const vx = c[2] - c[0], vz = c[3] - c[1], t = Math.max(0, Math.min(1, ((x - c[0]) * vx + (z - c[1]) * vz) / (vx * vx + vz * vz)));
      const d = Math.hypot(x - c[0] - vx * t, z - c[1] - vz * t);
      if (d < m) m = d;
    }
    return m;
  }

  // ---------- le relief ----------
  const BOSSES = [];
  for (let i = 0; i < 16; i++) {
    const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * 48, c = ZN["dunes"].centre;
    BOSSES.push({ x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d, rx: m_entre(12, 24), rz: m_entre(10, 18), h: m_entre(2, 5) });
  }
  const FALAISE = ZN["falaises du vent"], F_L0 = -0.2 * FALAISE.rayon, F_RAMPE = 0.45 * FALAISE.rayon;
  const PLATEAU = ZN["hauts plateaux"], DUNES = ZN["dunes"];
  function m_naturel(x, z) { // le relief sans les endroits aplatis ni l'eau
    const A = 1.8 + 3.2 * (1 - m_lisse(50, 160, Math.hypot(x, z)));  // collines douces, plus fortes dans le pré
    let calm = 1, Lb = BASE;
    if (z > 140) { Lb = m_Lb(z); calm = m_lisse(0, 16, m_sd(x, z)) * (1 - m_lisse(190, 240, z)); }
    let h = Lb + calm * A * (m_bruit(x / 46 + 11, z / 46 + 5) + 0.45 * m_bruit(x / 17 + 3, z / 17 + 9));
    // la montagne
    let d = Math.hypot(x - PIC.x, z - PIC.z);
    if (d < 52) { const t = 1 - d / 52; h += t * t * (3 - 2 * t) * (44 + 6 * m_bruit(x / 11, z / 11)); }
    d = Math.hypot(x - PIC2.x, z - PIC2.z);
    if (d < 30) { const t = 1 - d / 30; h += t * t * (3 - 2 * t) * 22; }
    // le volcan et son cratère
    d = Math.hypot(x - VOL.x, z - VOL.z);
    if (d < 46) { h += 30 * Math.pow(1 - d / 46, 1.4); if (d < 9) h -= 8 * m_lisse(9, 2, d); }
    // les hauts plateaux
    d = Math.hypot(x - PLATEAU.centre.x, z - PLATEAU.centre.z);
    if (d < PLATEAU.rayon * 1.25) h += (14 + 2 * m_bruit(x / 22, z / 22)) * m_lisse(PLATEAU.rayon * 1.2, PLATEAU.rayon * 0.78, d);
    // les falaises : une haute terrasse derrière, avec une rampe pour y monter
    if (Math.abs(x - FALAISE.centre.x) < 130 && Math.abs(z - FALAISE.centre.z) < 130) {
      const l = m_loc_inv(FALAISE, x, z), R = FALAISE.rayon;
      const larg = 6 + 30 * m_lisse(18, 8, Math.abs(l.lx - F_RAMPE));
      const masque = m_lisse(1.3 * R, 1.0 * R, Math.abs(l.lx)) * m_lisse(-1.9 * R, -1.45 * R, l.lz) ;
      h += masque * (24 * m_lisse(F_L0 + larg, F_L0, l.lz) + 1.5 * m_bruit(x / 15, z / 15) * m_lisse(F_L0 + larg, F_L0 - 4, l.lz));
    }
    // les dunes ondulées
    d = Math.hypot(x - DUNES.centre.x, z - DUNES.centre.z);
    if (d < DUNES.rayon * 1.3) {
      const w = m_lisse(DUNES.rayon * 1.25, DUNES.rayon * 0.8, d);
      h += w * (2.4 * m_bruit(x / 19, z / 11) + 0.8 * m_bruit(x / 7, z / 5));
      for (const b of BOSSES) { const u = (x - b.x) / b.rx, v = (z - b.z) / b.rz, q = u * u + v * v; if (q < 9) h += b.h * Math.exp(-q); }
    }
    return h;
  }
  const FL = []; // endroits aplatis : maison, lac gelé, sources chaudes, mine, champs
  function m_aplatir(x, z, r0, r1, niveau) { const f = { x, z, r0, r1, l: niveau === undefined ? m_naturel(x, z) : niveau }; FL.push(f); return f; }
  function hauteurSol(x, z) {
    let h = m_naturel(x, z);
    for (const f of FL) {
      const dx = x - f.x, dz = z - f.z, d2 = dx * dx + dz * dz;
      if (d2 < f.r1 * f.r1) h += (f.l - h) * m_lisse(f.r1, f.r0, Math.sqrt(d2));
    }
    { const dt = Math.hypot(x - TROU.x, z - TROU.z); if (dt < TROU.r + 1) h += (TROU.y - 0.8 - h) * m_lisse(TROU.r + 1, TROU.r - 0.4, dt); }   // cuvette du trou dans la glace
    if (z > 140) {  // cuvette de l'étang, lit de la rivière, fond de la mer
      const sf = m_sdFresh(x, z);
      if (sf < 3) h += (m_WLf(z) - 1.4 - h) * m_lisse(3, -2.5, sf);
      const ss = m_rivage(x) - z;
      if (ss < 3) h += (SEA + 0.9 - 2.4 * m_lisse(0, 40, -ss) - 3 * m_lisse(40, 100, -ss) - h) * m_lisse(3, -2.5, ss);   // fond de la mer : une longue pente douce (l'estran que la marée découvre, maree.js)
    }
    return h;
  }
  for (const v of VILLAGES) m_aplatir(v.x, v.z, v.rayon, v.rayon + 22);
  const LAC_F = m_aplatir(LAC.x, LAC.z, LAC.r, LAC.r + 12, m_naturel(LAC.x, LAC.z) - 1.2);
  const LAC_Y = LAC_F.l + 0.04;
  TROU.y = LAC_Y + 0.05;
  for (const p of SOURCES_LOC) m_aplatir(p.x, p.z, 4.5, 10);
  m_aplatir(MINE_PLAT.x, MINE_PLAT.z, 20, 38);
  for (const [lx, lz] of CHAMPS) { const p = m_loc(ZN["champs de terre"], lx, lz); m_aplatir(p.x, p.z, 16, 30); }
  const dansLEau = (x, z) => hauteurSol(x, z) < niveauEau(x, z) - 0.03;

  // ---------- la couleur du sol (selon la zone, la hauteur et la pente) ----------
  const SABLE = new THREE.Color(0xdcc88e), SABLE_MOUILLE = new THREE.Color(0xa08e5e), TERRE_CHEMIN = new THREE.Color(0xb8996a);
  const ROCHE = new THREE.Color(0x8a867e), NEIGE_C = new THREE.Color(0xf4f8fb), CENDRE = new THREE.Color(0x8a2a14);
  function m_couleurSol(x, z, h, ny, out) {
    let sw = 0, r = 0, g = 0, b = 0;
    const k = m_lisse(0.4, 0.62, m_bruit(x / 12 + 3.1, z / 12 - 1.7));
    for (const zn of ZONES) {
      const d = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon, d2 = d * d, w = 1 / (0.05 + d2 * d2 * d2);
      sw += w;
      r += w * (zn.col.r + (zn.colAlt.r - zn.col.r) * k);
      g += w * (zn.col.g + (zn.colAlt.g - zn.col.g) * k);
      b += w * (zn.col.b + (zn.colAlt.b - zn.col.b) * k);
    }
    r /= sw; g /= sw; b /= sw;
    const mix = (c, f) => { r += (c.r - r) * f; g += (c.g - g) * f; b += (c.b - b) * f; };
    const sd = (z > 140) ? m_sd(x, z) : 9;
    if (sd < 3.2) {
      mix(SABLE, m_lisse(3.2, 0.6, sd));
      if (sd < 0.4) mix(SABLE_MOUILLE, m_lisse(0.4, -0.6, sd));
    }
    const dc = m_distChemin(x, z);
    if (dc < 1.9 && sd > 0.3) mix(TERRE_CHEMIN, m_lisse(1.9, 1.0, dc) * 0.85);
    const rel = h - BASE, dm = Math.min(Math.hypot(x - PIC.x, z - PIC.z), Math.hypot(x - PIC2.x, z - PIC2.z) * 1.6);
    if (dm < 56) { mix(ROCHE, m_lisse(9, 22, rel) * 0.9); mix(NEIGE_C, m_lisse(30, 38, rel)); }
    const dv = Math.hypot(x - VOL.x, z - VOL.z);
    if (dv < 9) mix(CENDRE, m_lisse(9, 3, dv) * 0.8);
    mix(ROCHE, m_lisse(0.9, 0.7, ny) * 0.8);   // la pente raide montre la roche
    const lum = 0.93 + 0.14 * m_bruit(x * 0.45, z * 0.45) + 0.1 * (m_bruit(x * 0.06, z * 0.06) - 0.5);
    out[0] = Math.min(1, r * lum); out[1] = Math.min(1, g * lum); out[2] = Math.min(1, b * lum);
  }

  // ---------- le sol en morceaux (une seule géométrie par morceau de 88 m) ----------
  const MAT_V = new THREE.MeshLambertMaterial({ vertexColors: true });
  const MAT_SOL = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 });
  const PAS = 2.2, DEMI = 440, N = Math.round(2 * DEMI / PAS), CELL = 40; // 400 cases de 2,2 m
  const HG = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) HG[j * (N + 1) + i] = hauteurSol(-DEMI + i * PAS, -DEMI + j * PAS);
  const TERRAIN = [];
  {
    const H = (i, j) => HG[Math.min(N, Math.max(0, j)) * (N + 1) + Math.min(N, Math.max(0, i))];
    const col = [0, 0, 0];
    for (let cj = 0; cj < N / CELL; cj++) for (let ci = 0; ci < N / CELL; ci++) {
      const nv = (CELL + 1) * (CELL + 1);
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), cl = new Float32Array(nv * 3);
      let p = 0;
      for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) {
        const gi = ci * CELL + i, gj = cj * CELL + j, x = -DEMI + gi * PAS, z = -DEMI + gj * PAS, h = H(gi, gj);
        pos[p] = x; pos[p + 1] = h; pos[p + 2] = z;
        const nx = H(gi - 1, gj) - H(gi + 1, gj), nz = H(gi, gj - 1) - H(gi, gj + 1), ny = 2 * PAS, l = Math.hypot(nx, ny, nz);
        nor[p] = nx / l; nor[p + 1] = ny / l; nor[p + 2] = nz / l;
        m_couleurSol(x, z, h, ny / l, col); cl[p] = col[0]; cl[p + 1] = col[1]; cl[p + 2] = col[2];
        p += 3;
      }
      // jupes : le long des 4 bords, des sommets copiés plus bas (cachent les fentes entre morceaux de détail différent)
      const NJ = 4 * CELL, DJ = 7;
      const pos2 = new Float32Array((nv + NJ) * 3), nor2 = new Float32Array((nv + NJ) * 3), cl2 = new Float32Array((nv + NJ) * 3);
      pos2.set(pos); nor2.set(nor); cl2.set(cl);
      const bord = [];   // indices des sommets de bord, dans l'ordre : haut, droite, bas, gauche
      for (let k = 0; k < CELL; k++) bord.push(k);
      for (let k = 0; k < CELL; k++) bord.push(k * (CELL + 1) + CELL);
      for (let k = 0; k < CELL; k++) bord.push(CELL * (CELL + 1) + CELL - k);
      for (let k = 0; k < CELL; k++) bord.push((CELL - k) * (CELL + 1));
      for (let k = 0; k < NJ; k++) {
        const s0 = bord[k] * 3, d0 = (nv + k) * 3;
        pos2[d0] = pos[s0]; pos2[d0 + 1] = pos[s0 + 1] - DJ; pos2[d0 + 2] = pos[s0 + 2];
        nor2[d0] = nor[s0]; nor2[d0 + 1] = nor[s0 + 1]; nor2[d0 + 2] = nor[s0 + 2];
        cl2[d0] = cl[s0]; cl2[d0 + 1] = cl[s0 + 1]; cl2[d0 + 2] = cl[s0 + 2];
      }
      const aPos = new THREE.BufferAttribute(pos2, 3), aNor = new THREE.BufferAttribute(nor2, 3), aCol = new THREE.BufferAttribute(cl2, 3);
      // trois niveaux de détail qui partagent les mêmes sommets : tous les sommets, 1 sur 2, 1 sur 4
      const niveaux = [];
      for (const pasLod of [1, 2, 4]) {
        const lst = [], n = CELL / pasLod;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const a = j * pasLod * (CELL + 1) + i * pasLod, b = a + pasLod, c = a + pasLod * (CELL + 1), d = c + pasLod;
          lst.push(a, c, b, b, c, d);
        }
        if (pasLod > 1) {
          // jupe : un ruban sous chaque bord, entre sommets de bord voisins (pas de jupe pour le niveau le plus fin)
          for (let k = 0; k < NJ; k += pasLod) {
            const k2 = (k + pasLod) % NJ, vA = bord[k], vB = bord[k2], jA = nv + k, jB = nv + k2;
            lst.push(vA, jA, vB, vB, jA, jB, vA, vB, jA, jA, vB, jB);   // visible des deux côtés
          }
        }
        niveaux.push(new THREE.BufferAttribute(new Uint16Array(lst), 1));
      }
      const meshes = niveaux.map((ix, k) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", aPos); g.setAttribute("normal", aNor); g.setAttribute("color", aCol);
        g.setIndex(ix);
        g.boundingSphere = new THREE.Sphere(); g.boundingBox = new THREE.Box3();
        const m = new THREE.Mesh(g, MAT_SOL);
        m.receiveShadow = true; m.visible = k === 0;
        scene.add(m);
        return m;
      });
      // la sphère d'englobage vient des sommets du dessus (les jupes sont en dessous)
      const gT = new THREE.BufferGeometry(); gT.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gT.computeBoundingSphere();
      const bs = gT.boundingSphere.clone(); bs.radius += DJ;
      for (const m of meshes) m.geometry.boundingSphere.copy(bs);
      TERRAIN.push({ meshes, ci, cj, x0: -DEMI + ci * CELL * PAS, z0: -DEMI + cj * CELL * PAS, niv: 0 });
    }
  }
  // Codeur 352 : les morceaux de sol de loin (niveaux simplifiés 1 et 2) sont aussi faits en blocs de 2x2 : quand les quatre sont au même niveau simplifié, un seul appel de dessin
  // les remplace (mêmes sommets, mêmes triangles, mêmes jupes : même image). Sinon chaque morceau garde son propre dessin.
  const BLOCS_SOL = [];
  {
    for (const niv of [1, 2]) {
    const blocs = new Map();
    for (const c of TERRAIN) { const k = (c.ci >> 1) * 64 + (c.cj >> 1); let b = blocs.get(k); if (!b) blocs.set(k, b = []); b.push(c); }
    for (const membres of blocs.values()) {
      if (membres.length < 2) continue;
      let nv = 0, ni = 0;
      for (const c of membres) { const g = c.meshes[niv].geometry; nv += g.attributes.position.count; ni += g.index.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint16Array(ni);
      let ov = 0, oi = 0;
      for (const c of membres) {
        const g = c.meshes[niv].geometry, a = g.attributes, cnt = a.position.count;
        pos.set(a.position.array, ov * 3); nor.set(a.normal.array, ov * 3); col.set(a.color.array, ov * 3);
        for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.array[i] + ov;
        ov += cnt;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, MAT_SOL); m.receiveShadow = true; m.visible = false; scene.add(m);
      BLOCS_SOL.push({ m, membres, niv });
    }
    }
  }
  // niveau de détail du sol : les morceaux loin du joueur utilisent 1 sommet sur 2 ou sur 4 (au plus une mise à jour par seconde)
  let lodT = -1e9, m_camX = 0, m_camZ = 0;
  function majTerrain(x, z, force) {
    m_camX = x; m_camZ = z;
    // Codeur 360 : la mer (5 520 triangles) commence à z = 330 ; à plus de 315 m elle est entièrement dans le brouillard (fin du brouillard : 310 m au plus) : pas dessinée
    if (typeof mer !== "undefined") mer.visible = z > 15;
    m_majCellules(x, z, force);
    const n = performance.now();
    if (!force && n - lodT < 1000) return;
    lodT = n;
    const L = CELL * PAS;
    for (const c of TERRAIN) {
      const dx = Math.max(c.x0 - x, 0, x - (c.x0 + L)), dz = Math.max(c.z0 - z, 0, z - (c.z0 + L)), d = Math.hypot(dx, dz);
      const niv = d < 42 ? 0 : d < 100 ? 1 : 2;   // Codeur 360 : 70/140 -> 42/100
      if (niv !== c.niv) { c.meshes[c.niv].visible = false; c.meshes[niv].visible = true; c.niv = niv; }
    }
    for (const b of BLOCS_SOL) {
      let ok = true; for (const c of b.membres) if (c.niv !== b.niv) { ok = false; break; }
      b.m.visible = ok;
      for (const c of b.membres) if (c.niv === b.niv) c.meshes[b.niv].visible = !ok;
    }
  }

  // ---------- l'eau douce : un morceau de surface sur chaque case où le sol passe sous l'eau ----------
  const MAT_EAU = new THREE.MeshLambertMaterial({ color: 0x3f96d6 });
  const EAUX = [];
  {
    const pos = [], idx = [];
    const gi = x => Math.round((x + DEMI) / PAS);
    for (let j = gi(140); j < gi(380); j++) for (let i = gi(-170); i < gi(70); i++) {
      const x0 = -DEMI + i * PAS, z0 = -DEMI + j * PAS;
      const c = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]];
      const lv = m_WLf(z0 + PAS / 2);
      if (z0 + PAS / 2 > m_rivage(x0) - 0.5) continue;
      if (!c.some(([a, b]) => HG[b * (N + 1) + a] < lv)) continue;
      const k = pos.length / 3;
      for (const [a, b] of c) pos.push(-DEMI + a * PAS, m_WLf(-DEMI + b * PAS), -DEMI + b * PAS);
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
    if (pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
      const em = new THREE.Mesh(g, MAT_EAU); scene.add(em); EAUX.push(em);
    }
  }
  // la mer, avec des vagues
  const MER = { x0: -600, x1: 600, z0: 330, z1: 560, sx: 120, sz: 23 };
  const merGeo = new THREE.PlaneGeometry(MER.x1 - MER.x0, MER.z1 - MER.z0, MER.sx, MER.sz).rotateX(-PI / 2);
  merGeo.translate((MER.x0 + MER.x1) / 2, NIVEAU_EAU, (MER.z0 + MER.z1) / 2);
  {
    const p = merGeo.attributes.position, cl = new Float32Array(p.count * 3), c1 = new THREE.Color(0x56bcd8), c2 = new THREE.Color(0x2a6cae), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      c.copy(c1).lerp(c2, m_lisse(0, 70, z - m_rivage(x)));
      cl[i * 3] = c.r; cl[i * 3 + 1] = c.g; cl[i * 3 + 2] = c.b;
    }
    merGeo.setAttribute("color", new THREE.BufferAttribute(cl, 3));
  }
  const mer = new THREE.Mesh(merGeo, MAT_V.clone()); // matériau à part : ambiance.js lui met le shader d'eau, il ne doit pas toucher aux arbres
  scene.add(mer); EAUX.push(mer);
  const merPos = merGeo.attributes.position, merBase = Float32Array.from(merPos.array);
  let ecumeDecal = 0;   // distance de la ligne d'eau au trait de côte (m_rivage), selon la marée
  function reglerMaree(m) {
    m = Math.max(-1.5, Math.min(1.5, +m || 0)); MAREE = m; mer.position.y = m;
    const niv = SEA + m; let a = -6, b = 70;
    for (let i = 0; i < 14; i++) { const c = (a + b) / 2, f = SEA + 0.9 - 2.4 * m_lisse(0, 40, c) - 3 * m_lisse(40, 100, c); if (f > niv) a = c; else b = c; }
    ecumeDecal = Math.max(0, (a + b) / 2);
  }
  merGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 440), 700);

  // l'écume le long de la plage
  const ecume = [];
  {
    const geo = new THREE.BoxGeometry(10, 0.05, 0.5);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    const n = 60, im = new THREE.InstancedMesh(geo, mat, n);
    im.frustumCulled = false;
    for (let i = 0; i < n; i++) ecume.push({ x: -440 + i * 15 + m_entre(-2, 2), ph: m_alea() * 6.28, lg: m_entre(0.7, 1.3) });
    scene.add(im); ecume.mesh = im;
  }

  // ---------- obstacles ----------
  const obstacles = [];
  const GR = new Map();
  const m_cle = (i, j) => i * 4096 + j;
  function m_obs(x, z, r, extra) {
    const o = Object.assign({ x, z, r }, extra || {});
    obstacles.push(o);
    const i0 = Math.floor((x - r) / 8), i1 = Math.floor((x + r) / 8), j0 = Math.floor((z - r) / 8), j1 = Math.floor((z + r) / 8);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = m_cle(i, j); let l = GR.get(k); if (!l) { l = []; GR.set(k, l); } l.push(o);
    }
    return o;
  }
  function m_obsPres(x, z, marge) {
    const l = GR.get(m_cle(Math.floor(x / 8), Math.floor(z / 8)));
    if (!l) return false;
    for (const o of l) { const r = o.r + marge; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return true; }
    return false;
  }
  function m_libre(x, z, r, nonChemin) {
    if (Math.abs(x) > TAILLE - 4 || Math.abs(z) > TAILLE - 4) return false;
    if (z > 140 && m_sd(x, z) < r + 1.2) return false;
    if (m_dansVillage(x, z, r + 2)) return false;
        if (Math.hypot(x - DEPART.x, z - DEPART.z) < 4 + r) return false;
    if (!nonChemin && m_distChemin(x, z) < 2.6 + r) return false;
    return !m_obsPres(x, z, r + 0.2);
  }
  // cherche n places libres dans un disque ; cb(x, z) pour chacune ; obs = rayon d'obstacle (0 = aucun)
  function m_semer(cx, cz, R, n, rLibre, obs, cb, extra) {
    let ok = 0;
    for (let essai = 0; essai < n * 40 && ok < n; essai++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * R, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (extra && !extra(x, z)) continue;
      if (!m_libre(x, z, rLibre)) continue;
      if (obs > 0) m_obs(x, z, obs, { cam: obs * 1.4 });
      cb(x, z); ok++;
    }
    return ok;
  }
  // eau profonde : on ne peut pas y marcher
  {
    for (let x = ETANG.x - 36; x <= ETANG.x + 36; x += 2.5) for (let z = ETANG.z - 36; z <= ETANG.z + 36; z += 2.5) {
      const sd = m_sd(x, z); if (sd < 0 && sd > -3.2 && z < ETANG.z + 34) m_obs(x, z, 2.2, { eau: true });
    }
    for (let i = 0; i < RIV.length - 1; i++) {
      const a = RIV[i], b = RIV[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 2);
      for (let k = 0; k <= n; k++) {
        const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n;
        if (z < ETANG.z + 22) continue;
        const lg = 3.6 + 2.6 * ((i + k / n) / (RIV.length - 1));
        if (Math.abs(z - PONT.z) < 2.3 && x < PONT.x + 12 && x > PONT.x - 12) continue; // sous le pont : on peut passer
        for (const s of [-1, 0, 1]) { const ox = x + s * (lg - 1.2) * 0.9; if (m_sd(ox, z) < -0.4) m_obs(ox, z, 1.6, { eau: true }); }
      }
    }
    for (let x = -TAILLE + 2; x <= TAILLE; x += 4) m_obs(x, m_rivage(x) + 2.2, 3.2, { eau: true });
  }

  // ---------- modèles en instances ----------
  function m_forme(parts) { // parts : [géométrie déjà placée, couleur]
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const [g0, hex] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, n = g.attributes.normal.array;
      c.setHex(hex);
      for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return g;
  }
  const G = (geo, ty, sx, sy, sz, tx, tz) => { if (sx !== undefined) geo.scale(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); geo.translate(tx || 0, ty || 0, tz || 0); return geo; };
  const BLANC = 0xffffff;
  const MAT_ORE = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a4a66 });
  const MAT_LAVE = new THREE.MeshBasicMaterial({ color: 0xff7a24 });
  const MAT_PLAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  let m_LO = false; // vrai pendant la fabrication des versions simplifiées (arbres vus de loin)
  const m_D = () => (m_LO ? 0 : 1), m_S = n => (m_LO ? Math.max(4, Math.ceil(n * 0.65)) : n);
  const MODELES = {
    arbre: () => [m_forme([[G(new THREE.CylinderGeometry(0.25, 0.42, 2.6, m_S(6), 1, true), 1.3), 0x7a5232]].concat(m_LO
      ? [[G(new THREE.IcosahedronGeometry(1.9, 0), 3.85, 1, 0.9, 1, 0.15, 0.08), 0x439a3f]]   // de loin : un seul houppier (Codeur 360)
      : [[G(new THREE.IcosahedronGeometry(1.75, 1), 3.4, 1, 0.9, 1), 0x3e8e3a], [G(new THREE.IcosahedronGeometry(1.2, 1), 4.6, 1, 0.9, 1, 0.4, 0.2), 0x4aa044]])), MAT_V, true],
    arbreForet: () => [m_forme([[G(new THREE.CylinderGeometry(0.3, 0.5, 4.4, m_S(6), 1, true), 2.2), 0x6b4a2c]].concat(m_LO
      ? [[G(new THREE.IcosahedronGeometry(2.3, 0), 6.0, 1, 1.2, 1, 0.1, 0.05), 0x338034]]
      : [[G(new THREE.IcosahedronGeometry(2.0, 1), 5.4, 1, 1, 1), 0x2f7a30], [G(new THREE.IcosahedronGeometry(1.5, 1), 7.0, 1, 1, 1, 0.2, 0.1), 0x3a8a38]])), MAT_V, true],
    pin: () => [m_forme([[G(new THREE.CylinderGeometry(0.2, 0.35, 1.6, m_S(6), 1, true), 0.8), 0x6b4a2c], [G(new THREE.ConeGeometry(1.9, 3.2, m_S(7), 1, m_LO), 2.9), 0x2d6a3a], [G(new THREE.ConeGeometry(1.5, 2.8, m_S(7), 1, m_LO), 4.5), 0x2d6a3a], [G(new THREE.ConeGeometry(1.0, 2.4, m_S(7), 1, m_LO), 6.0), 0x2d6a3a]]), MAT_V, true],
    pinNeige: () => [m_forme([[G(new THREE.CylinderGeometry(0.2, 0.35, 1.6, m_S(6), 1, true), 0.8), 0x6b4a2c], [G(new THREE.ConeGeometry(1.9, 3.2, m_S(7), 1, m_LO), 2.9), 0x2d6a3a], [G(new THREE.ConeGeometry(1.75, 2.7, m_S(7), 1, m_LO), 3.25), 0xf4f8fb], [G(new THREE.ConeGeometry(1.5, 2.8, m_S(7), 1, m_LO), 4.5), 0x2d6a3a], [G(new THREE.ConeGeometry(1.38, 2.3, m_S(7), 1, m_LO), 4.85), 0xf4f8fb], [G(new THREE.ConeGeometry(1.0, 2.4, m_S(7), 1, m_LO), 6.0), 0x2d6a3a], [G(new THREE.ConeGeometry(0.9, 2.0, m_S(7), 1, m_LO), 6.3), 0xf4f8fb]]), MAT_V, true],
    acacia: () => [m_forme([[G(new THREE.CylinderGeometry(0.18, 0.34, 3.4, m_S(6), 1, true), 1.7), 0x7a5a38], [G(new THREE.IcosahedronGeometry(2.9, m_D()), 3.9, 1, 0.38, 1), 0x8a9a3a]]), MAT_V, true],
    saule: () => [m_forme([[G(new THREE.CylinderGeometry(0.3, 0.5, 2.4, m_S(6), 1, true), 1.2), 0x6a5236], [G(new THREE.IcosahedronGeometry(2.2, m_D()), 3.2, 1, 0.85, 1), 0x7aa84a]]), MAT_V, true],
    roc: () => [m_forme([[new THREE.DodecahedronGeometry(1, 0), BLANC]]), MAT_V, true],
    herbe: () => [m_forme([[G(new THREE.ConeGeometry(0.17, 1.3, 4), 0.65), BLANC]]), MAT_V, false],
    fleur: () => [m_forme([[G(new THREE.IcosahedronGeometry(0.16, 0), 0.4), BLANC]]), MAT_V, false],
    tige: () => [m_forme([[G(new THREE.CylinderGeometry(0.02, 0.025, 0.4, 3), 0.2), 0x3a8a30]]), MAT_V, false],
    buisson: () => [m_forme([[G(new THREE.IcosahedronGeometry(0.9, 0), 0.5, 0.7, 1, 0.9), BLANC]]), MAT_V, true],
    champi: () => [m_forme([[G(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 6), 0.15), 0xeee6d0], [G(new THREE.SphereGeometry(0.25, 8, 5, 0, PI * 2, 0, PI / 2), 0.3, 1, 0.7, 1), 0xc8402a]]), MAT_V, false],
    fougere: () => {
      const parts = [];
      for (let k = 0; k < 6; k++) parts.push([G(new THREE.ConeGeometry(0.13, 1.1, 4), 0.55).rotateZ(-1.0).rotateY(k * 1.05), 0x2f7a35]);
      return [m_forme(parts), MAT_V, false];
    },
    roseau: () => [m_forme([[G(new THREE.CylinderGeometry(0.035, 0.05, 1.8, 4), 0.9), 0x7a9a4a], [G(new THREE.CylinderGeometry(0.07, 0.07, 0.38, 5), 1.75), 0x6b4a2a]]), MAT_V, false],
    nenuphar: () => [m_forme([[new THREE.CircleGeometry(0.55, 10).rotateX(-PI / 2).translate(0, 0.0, 0), BLANC]]), MAT_PLAT, false],
    motte: () => [m_forme([[G(new THREE.IcosahedronGeometry(0.5, 0), 0.15, 1, 0.55, 0.9), BLANC]]), MAT_V, false],
    balle: () => [m_forme([[G(new THREE.CylinderGeometry(0.7, 0.7, 1.4, 10), 0.7).rotateZ(PI / 2), 0xd9b84a]]), MAT_V, true],
    coquille: () => [m_forme([[G(new THREE.ConeGeometry(0.12, 0.22, 5), 0.1), BLANC]]), MAT_V, false],
    rondin: () => [m_forme([[G(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 6), 0.25).rotateZ(PI / 2), BLANC]]), MAT_V, true],
    nid: () => [m_forme([[new THREE.TorusGeometry(0.6, 0.2, 5, 10).rotateX(PI / 2).translate(0, 0.18, 0), 0x8a6a3a], [G(new THREE.SphereGeometry(0.17, 6, 5), 0.3, 1, 1.3, 1, -0.18, 0), 0xf3ead2], [G(new THREE.SphereGeometry(0.17, 6, 5), 0.3, 1, 1.3, 1, 0.14, 0.14), 0xf3ead2], [G(new THREE.SphereGeometry(0.17, 6, 5), 0.3, 1, 1.3, 1, 0.1, -0.16), 0xf3ead2]]), MAT_V, false],
    terrier: () => [m_forme([[new THREE.TorusGeometry(0.55, 0.2, 5, 9).rotateX(PI / 2).translate(0, 0.1, 0), 0xd2aa66], [new THREE.CircleGeometry(0.5, 9).rotateX(-PI / 2).translate(0, 0.16, 0), 0x2a1d12]]), MAT_V, false],
    flaque: () => [m_forme([[new THREE.CircleGeometry(1, 12).rotateX(-PI / 2).translate(0, 0.04, 0), 0x4a3322]]), MAT_V, false],
    monticule: () => [m_forme([[G(new THREE.IcosahedronGeometry(1, 1), 0, 1, 0.45, 1), 0xf6fafc]]), MAT_V, false],
    filon: () => [m_forme([[G(new THREE.OctahedronGeometry(0.4, 0), 0.5, 0.7, 1.7, 0.7), BLANC]]), MAT_ORE, false],
    traverse: () => [m_forme([[G(new THREE.BoxGeometry(2.0, 0.12, 0.28), 0.1), 0x7a5a38]]), MAT_V, false],
    crevasse: () => [m_forme([[G(new THREE.BoxGeometry(0.28, 0.06, 1), 0.04), 0xff7a24]]), MAT_LAVE, false],
    nuage: () => [m_forme([[G(new THREE.IcosahedronGeometry(1, 1), 0, 1, 0.4, 0.8), BLANC]]), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x000000 }), false],
    montagneLoin: () => [m_forme([[G(new THREE.ConeGeometry(40, 70, 7), 35), 0x7a8088], [G(new THREE.ConeGeometry(15, 25, 7), 57.5), 0xf2f6fa]]), MAT_V, false],
  };
  const CACHE_MODELE = {};
  const m_modele = t => CACHE_MODELE[t] || (CACHE_MODELE[t] = MODELES[t]());
  const COMPTE = { meshes: 0 };

  // Les objets répétés sont découpés en carrés de 64 m : chaque carré a son InstancedMesh (le test de visibilité de la caméra
  // et de la caméra d'ombre marche enfin), il est masqué quand il est loin (selon la qualité), et les arbres lointains
  // prennent un modèle simplifié (mêmes matériaux : les saisons les recolorent pareil).
  const M_CASE = 64;
  const M_CLASSE = {
    herbe: "petit", fleur: "petit", tige: "petit", champi: "petit", coquille: "petit", motte: "petit", flaque: "petit", nenuphar: "petit", terrier: "petit", crevasse: "petit", traverse: "petit", roseau: "petit", monticule: "petit", nid: "petit",
    buisson: "moyen", fougere: "moyen", roc: "moyen", rondin: "moyen", balle: "moyen",
    arbre: "grand", arbreForet: "grand", pin: "grand", pinNeige: "grand", acacia: "grand", saule: "grand",
  }; // le reste (nuages, montagnes lointaines, filons) : un seul mesh toujours là
  const M_AVEC_LO = { arbre: 1, arbreForet: 1, pin: 1, pinNeige: 1, acacia: 1, saule: 1 };
  const M_VUE = { petit: 70, moyen: 135, grand: 300 }, M_LOD = { grand: 62 };
  const M_QUAL = { basse: { vue: 0.65, lod: 0.6 }, moyenne: { vue: 0.85, lod: 0.8 }, haute: { vue: 1, lod: 1 } };
  const CELLULES = [];
  const CACHE_LO = {};
  const m_modeleLo = t => CACHE_LO[t] || (m_LO = true, CACHE_LO[t] = MODELES[t]()[0], m_LO = false, CACHE_LO[t]);

  function m_inst1(type, items, geoModele, ombre) {
    const mat = m_modele(type)[1];
    const g = geoModele.clone();
    const mesh = new THREE.InstancedMesh(g, mat, items.length);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, sm = 0;
    items.forEach((it, i) => {
      const s = it.s === undefined ? 1 : it.s, sx = Array.isArray(s) ? s[0] : s, sy = Array.isArray(s) ? s[1] : s, sz = Array.isArray(s) ? s[2] : s;
      E.set(it.rx || 0, it.ry || 0, it.rz || 0); Q.setFromEuler(E);
      const y = (it.abs ? 0 : hauteurSol(it.x, it.z)) + (it.y || 0);
      P.set(it.x, y, it.z); S.set(sx, sy, sz); M.compose(P, Q, S);
      mesh.setMatrixAt(i, M);
      C.setHex(it.c === undefined ? 0xffffff : it.c); mesh.setColorAt(i, C);
      x0 = Math.min(x0, it.x); x1 = Math.max(x1, it.x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, it.z); z1 = Math.max(z1, it.z);
      sm = Math.max(sm, sx, sy, sz);
    });
    g.computeBoundingSphere();
    const gr = g.boundingSphere.radius + g.boundingSphere.center.length();
    const r = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + gr * sm + 1;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), r);
    mesh.castShadow = !!ombre; mesh.receiveShadow = true;
    scene.add(mesh); COMPTE.meshes++;
    mesh.userData.decorNom = type;   // Codeur 352 : pour les mesures
    mesh.userData.m_cx = (x0 + x1) / 2; mesh.userData.m_cz = (z0 + z1) / 2; mesh.userData.m_r = r;
    return mesh;
  }
  function m_inst(type, items) {
    if (!items.length) return null;
    const classe = M_CLASSE[type], [geo, , ombre] = m_modele(type);
    if (!classe) return m_inst1(type, items, geo, ombre);
    const cases = new Map();
    for (const it of items) {
      const k = Math.floor(it.x / M_CASE) * 4096 + Math.floor(it.z / M_CASE);
      let l = cases.get(k); if (!l) cases.set(k, l = []); l.push(it);
    }
    let dernier = null;
    const cel = [];
    for (const l of cases.values()) {
      const mesh = m_inst1(type, l, geo, ombre);
      const lo = M_AVEC_LO[type] ? m_inst1(type, l, m_modeleLo(type), false) : null;
      if (lo) lo.visible = false;
      const c = { mesh, lo, cx: mesh.userData.m_cx, cz: mesh.userData.m_cz, r: mesh.userData.m_r, classe, couvert: false, ix: Math.floor(l[0].x / M_CASE), iz: Math.floor(l[0].z / M_CASE), items: l };
      CELLULES.push(c); cel.push(c);
      dernier = mesh;
    }
    // Codeur 352 : les arbres de loin (modèle simplifié) sont aussi posés en blocs de 2x2 puis 4x4 carrés : quand TOUS les carrés d'un bloc sont en simplifié
    // (même état qu'avant), un seul appel de dessin les remplace ; sinon chaque carré garde son propre dessin. Rien ne change à l'image.
    if (M_AVEC_LO[type] && cel.length > 1) {
      for (const L of [4, 2]) {
        const blocs = new Map();
        for (const c of cel) { const k = Math.floor(c.ix / L) * 4096 + Math.floor(c.iz / L); let b = blocs.get(k); if (!b) blocs.set(k, b = []); b.push(c); }
        for (const subs of blocs.values()) {
          if (subs.length < 2) continue;
          const tous = []; for (const c of subs) for (const it of c.items) tous.push(it);
          const mesh = m_inst1(type, tous, m_modeleLo(type), false); COMPTE.meshes--; mesh.visible = false;
          SUPERS[L === 4 ? 0 : 1].push({ mesh, subs, cx: mesh.userData.m_cx, cz: mesh.userData.m_cz, r: mesh.userData.m_r, L });
        }
      }
    }
    return dernier;
  }
  const SUPERS = [[], []];   // blocs 4x4 puis 2x2 (arbres de loin)
  let m_visT = -1e9;
  function m_majCellules(px, pz, force) {
    const n = performance.now();
    if (!force && n - m_visT < 250) return;
    m_visT = n;
    let q = "haute";
    try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* garde haute */ }
    const f = M_QUAL[q] || M_QUAL.haute;
    for (const c of CELLULES) {
      const d = Math.hypot(c.cx - px, c.cz - pz) - c.r;
      const vu = d < M_VUE[c.classe] * f.vue;
      c.couvert = false;
      if (!c.lo) { c.mesh.visible = vu; continue; }
      const pres = d < M_LOD.grand * f.lod;
      c.mesh.visible = vu && pres; c.lo.visible = vu && !pres; c.loin = vu && !pres;
    }
    for (const niveau of SUPERS) for (const sb of niveau) {
      let ok = true;
      for (const c of sb.subs) if (!c.loin || c.couvert) { ok = false; break; }
      sb.mesh.visible = ok;
      if (ok) for (const c of sb.subs) { c.couvert = true; c.lo.visible = false; }
    }
  }
  // une liste d'objets par zone
  function m_liste() { const L = {}; L.ajoute = (t, it) => { (L[t] = L[t] || []).push(it); }; return L; }
  function m_vider(L) {
    const out = {};
    for (const t in L) if (Array.isArray(L[t])) out[t] = m_inst(t, L[t]);
    return out;
  }
  const ARBRE_TEINTES = [0xffffff, 0xf0f8e8, 0xe4f0d4, 0xfdf3dc, 0xdcebc8];
  const gris = (a, b) => { const v = Math.round(255 * m_entre(a, b)); return (v << 16) | (v << 8) | v; };
  function m_teinte(hex, v) { const c = new THREE.Color(hex), f = 1 + (m_alea() - 0.5) * v; return c.multiplyScalar(f).getHex(); }

  // ---------- panneaux de zone ----------
  function m_panneau(zn) {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192;
    const g = cv.getContext("2d");
    g.fillStyle = "#c79a5e"; g.fillRect(0, 0, 512, 192);
    g.fillStyle = "#b08246"; for (let y = 24; y < 192; y += 40) g.fillRect(0, y, 512, 3);
    g.strokeStyle = "#5e3f1f"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 180);
    g.fillStyle = "#3b2512"; g.textAlign = "center";
    let nom = tr(zn.nom); nom = nom.charAt(0).toUpperCase() + nom.slice(1); let taille = 64;   // Codeur 375 : tr() (langue.js)
    g.font = "bold " + taille + "px sans-serif";
    while (g.measureText(nom).width > 460 && taille > 24) { taille -= 4; g.font = "bold " + taille + "px sans-serif"; }
    g.fillText(nom, 256, 92);
    g.font = "bold 34px sans-serif"; g.fillStyle = "#6b4520";
    g.fillText(tr("{e} · niveaux {a#} à {b#}", { e: zn.element, a: zn.niveaux[0], b: zn.niveaux[1] }), 256, 150);
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const perp = { x: zn.dir.z, z: -zn.dir.x };
    const x = zn.entree.x + perp.x * 3.6, z = zn.entree.z + perp.z * 3.6;
    const gp = new THREE.Group();
    // le texte des deux côtés, lisible (pas inversé) : deux plans dos à dos, même géométrie et même matière
    const geoP = new THREE.PlaneGeometry(3.4, 1.28), matP = new THREE.MeshLambertMaterial({ map: tex });
    const planche = new THREE.Mesh(geoP, matP);
    planche.position.set(0, 2.3, 0.06); planche.castShadow = true; gp.add(planche);
    const dos = new THREE.Mesh(geoP, matP);
    dos.position.set(0, 2.3, -0.16); dos.rotation.y = Math.PI; gp.add(dos);
    for (const s of [-1.45, 1.45]) {
      const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 0.2), new THREE.MeshLambertMaterial({ color: 0x6b4a2c }));
      poteau.position.set(s, 1.3, -0.05); poteau.castShadow = true; gp.add(poteau);
    }
    gp.position.set(x, hauteurSol(x, z), z); gp.rotation.y = zn.yaw;
    scene.add(gp);
    m_obs(x, z, 1.9, { cam: 0.2, panneau: zn.nom });
    zn.panneau = { x, z };
  }
  for (const z of ZONES) if (z.entree) m_panneau(z);
  // le pré a un panneau à côté de la maison
  { const zp = ZN["pré"]; const g = { nom: "pré", element: "Plante", niveaux: zp.niveaux, dir: { x: 0, z: 1 }, yaw: 0, entree: { x: 5.5, z: 3 } }; m_panneau(g); }

  // ---------- la maison ----------
  {
    const maison = new THREE.Group();
    const M = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.castShadow = true; m.receiveShadow = true; return m; };
    const murs = M(new THREE.BoxGeometry(7, 4, 6), 0xf3ead8); murs.position.y = 2; maison.add(murs);
    const toit = M(new THREE.ConeGeometry(5.6, 3, 4), 0xc0503a); toit.position.y = 5.5; toit.rotation.y = PI / 4; maison.add(toit);
    const porte = M(new THREE.BoxGeometry(1.4, 2.2, 0.2), 0x7a4a2a); porte.position.set(0, 1.1, 3.05); maison.add(porte);
    for (const s of [-2.2, 2.2]) { const f = M(new THREE.BoxGeometry(1.2, 1.1, 0.15), 0x9fd0ee); f.position.set(s, 2.3, 3.04); maison.add(f); const c = M(new THREE.BoxGeometry(1.4, 0.14, 0.2), 0x7a4a2a); c.position.set(s, 1.7, 3.1); maison.add(c); }
    const chem = M(new THREE.BoxGeometry(0.9, 2.4, 0.9), 0xa8603f); chem.position.set(2, 5.6, -1); maison.add(chem);
    const marche = M(new THREE.BoxGeometry(2.4, 0.2, 1.0), 0xb0aca2); marche.position.set(0, 0.1, 3.6); maison.add(marche);
    maison.position.set(MAISON_POS.x, hauteurSol(MAISON_POS.x, MAISON_POS.z), MAISON_POS.z);
    scene.add(maison);
    // trois cercles au lieu d'un seul grand : le perron reste libre, on peut toucher la porte
    m_obs(MAISON_POS.x - 1.9, MAISON_POS.z - 0.3, 2.9, { cam: 3.6, maison: true });
    m_obs(MAISON_POS.x + 1.9, MAISON_POS.z - 0.3, 2.9, { cam: 3.6, maison: true });
    m_obs(MAISON_POS.x, MAISON_POS.z - 1.6, 3.2, { cam: 3.6, maison: true });
  }

  // =====================================================================
  //                         LES ZONES, UNE PAR UNE
  // =====================================================================
  const smoke = [], sources = [];   // fumée des sources chaudes
  let neige = null, eclair = null, nuages = null, filonsMesh = null, lacGlace = null;
  const clouds = { mat: null };

  // ----- le pré -----
  (function () {
    const zn = ZN["pré"], L = m_liste();
    const HERBES = [[24, 24, 10], [-28, 4, 9], [38, -36, 11], [-52, -48, 12], [52, 66, 11], [-22, 62, 10], [66, 16, 10], [-66, 52, 9], [14, -66, 10], [-46, -12, 8]].filter(h => !m_dansVillage(h[0], h[1], h[2]));
    for (const [x, z, r] of HERBES) {
      zn.ancres.push({ x, z, r: r * 0.8, poids: 3 });
      const n = Math.round(r * r * 2.2);
      for (let i = 0; i < n; i++) {
        const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
        L.ajoute("herbe", { x: px, z: pz, rx: m_entre(-0.2, 0.2), ry: m_alea() * 3, rz: m_entre(-0.2, 0.2), s: [m_entre(0.8, 1.3), m_entre(0.9, 1.7), m_entre(0.8, 1.3)], c: m_choix([0x2f7d2c, 0x3a8a30, 0x2a7227, 0x4a9a38]) });
      }
    }
    const dansHerbe = (x, z) => HERBES.some(h => (x - h[0]) ** 2 + (z - h[1]) ** 2 < (h[2] + 1.5) ** 2);
    m_semer(0, 0, 80, 70, 1.3, 1.0, (x, z) => L.ajoute("arbre", { x, z, ry: m_alea() * 6, s: m_entre(0.8, 1.3), c: m_choix(ARBRE_TEINTES) }), (x, z) => !dansHerbe(x, z));
    m_semer(0, 0, 80, 26, 1.0, 0.8, (x, z) => { const s = m_entre(0.7, 1.5); L.ajoute("roc", { x, z, y: s * 0.35, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.55, 0.7) }); });
    // fleurs
    const FL = [0xf2d03a, 0xf06a8a, 0xffffff, 0xb07ae0, 0xf08a3a];
    for (let k = 0; k < 30; k++) {
      const a = m_alea() * PI * 2, d = m_entre(6, 70), cx = Math.cos(a) * d, cz = Math.sin(a) * d, c = m_choix(FL);
      if (!m_libre(cx, cz, 1.5, true)) continue;
      zn.ancres.push({ x: cx, z: cz, r: 3, poids: 1 });
      for (let i = 0; i < 26; i++) {
        const x = cx + m_entre(-2.6, 2.6), z = cz + m_entre(-2.6, 2.6);
        if (m_distChemin(x, z) < 1.8 || m_obsPres(x, z, 0.3) || dansHerbe(x, z)) continue;
        L.ajoute("fleur", { x, z, c: alea_fleur(c) }); L.ajoute("tige", { x, z });
      }
    }
    function alea_fleur(c) { return m_alea() < 0.75 ? c : m_choix(FL); }
    // parterre devant la maison
    for (let i = 0; i < 18; i++) for (const s of [-1, 1]) {
      const x = s * (3.4 + (i % 3) * 0.5), z = -2.3 + Math.floor(i / 3) * 0.1 + 0.0;
      L.ajoute("fleur", { x: x + m_entre(-0.2, 0.2), z: z + 2.4 + (i / 18) * 0.8, c: m_choix(FL) }); L.ajoute("tige", { x, z: z + 2.4 });
    }
    m_vider(L);
  })();

  // ----- la forêt -----
  (function () {
    const zn = ZN["forêt"], L = m_liste(), c = zn.centre;
    m_semer(c.x, c.z, zn.rayon + 4, 300, 1.5, 1.0, (x, z) => L.ajoute("arbreForet", { x, z, ry: m_alea() * 6, s: m_entre(1.0, 1.5), c: m_choix(ARBRE_TEINTES) }));
    for (let i = 0; i < 260; i++) { // jeunes arbres, sans obstacle
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon + 4), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.8)) L.ajoute("arbre", { x, z, s: m_entre(0.45, 0.8), c: m_choix(ARBRE_TEINTES) });
    }
    for (let i = 0; i < 700; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.4)) L.ajoute("fougere", { x, z, ry: m_alea() * 6, s: m_entre(0.8, 1.5), c: m_choix([0xffffff, 0xd8f0c0, 0xbfe0a0]) });
    }
    for (let k = 0; k < 30; k++) { // petits groupes de champignons
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, cx = c.x + Math.cos(a) * d, cz = c.z + Math.sin(a) * d;
      if (!m_libre(cx, cz, 0.6)) continue;
      zn.ancres.push({ x: cx, z: cz, r: 4, poids: 1 });
      for (let i = 0; i < 5; i++) { const s = m_entre(0.8, 1.7); L.ajoute("champi", { x: cx + m_entre(-0.8, 0.8), z: cz + m_entre(-0.8, 0.8), s, c: m_choix([0xffffff, 0xffe0b0, 0xf0c090]) }); }
    }
    for (let k = 0; k < 20; k++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 1.5)) { m_obs(x, z, 1.5, { cam: 1.4 }); L.ajoute("rondin", { x, z, ry: m_alea() * 3, s: m_entre(0.9, 1.5), c: 0x6b4a2c }); }
    }
    // ancres : entre les arbres et dans les fougères (au hasard dans toute la forêt)
    zn.ancres.push({ x: c.x, z: c.z, r: zn.rayon * 0.85, poids: 2 });
    m_vider(L);
  })();

  // ----- l'étang et la rivière -----
  (function () {
    const zn = ZN["étang et rivière"], L = m_liste();
    // roseaux sur les berges
    const bords = [];
    for (let essai = 0; essai < 20000 && bords.length < 260; essai++) {
      const x = ETANG.x + m_entre(-40, 60), z = ETANG.z + m_entre(-40, 200);
      const sd = m_sd(x, z);
      if (sd > 0.3 && sd < 2.0 && z < 372 && m_alea() < 0.5 && !m_obsPres(x, z, 0.1)) bords.push({ x, z });
    }
    for (const p of bords) { L.ajoute("roseau", { x: p.x, z: p.z, ry: m_alea() * 3, rx: m_entre(-0.1, 0.1), s: m_entre(0.7, 1.4), c: m_choix([0xffffff, 0xe8f0d0, 0xd0e0b0]) }); }
    // nénuphars
    for (let i = 0; i < 110; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (ETANG.r - 2), x = ETANG.x + Math.cos(a) * d, z = ETANG.z + Math.sin(a) * d;
      if (m_sd(x, z) > -1.2) continue;
      L.ajoute("nenuphar", { x, z, abs: true, y: niveauEau(x, z) + 0.04, ry: m_alea() * 6, s: m_entre(0.7, 1.4), c: m_choix([0x3f9a3a, 0x4aa844, 0x35862f]) });
      if (m_alea() < 0.2) L.ajoute("fleur", { x, z, abs: true, y: niveauEau(x, z), s: 0.9, c: m_choix([0xf7a3c0, 0xffffff]) });
    }
    for (let i = 0; i < 24; i++) { // nénuphars sur la rivière
      const k = Math.floor(m_alea() * (RIV.length - 2)) + 1, t = m_alea(), a = RIV[k], b = RIV[k + 1];
      const x = a[0] + (b[0] - a[0]) * t + m_entre(-1.2, 1.2), z = a[1] + (b[1] - a[1]) * t;
      if (m_sd(x, z) < -1.2 && z < 340) L.ajoute("nenuphar", { x, z, abs: true, y: niveauEau(x, z) + 0.04, ry: m_alea() * 6, s: m_entre(0.6, 1.1), c: 0x3f9a3a });
    }
    // saules et rochers au bord, quelques arbres
    for (let essai = 0, n = 0; essai < 9000 && n < 22; essai++) {
      const x = ETANG.x + m_entre(-50, 70), z = ETANG.z + m_entre(-40, 190), sd = m_sd(x, z);
      if (sd < 3 || sd > 9 || z > 340 || !m_libre(x, z, 1.6)) continue;
      m_obs(x, z, 1.1, { cam: 1.5 }); L.ajoute("saule", { x, z, ry: m_alea() * 6, s: m_entre(1.0, 1.5) }); n++;
    }
    for (let essai = 0, n = 0; essai < 9000 && n < 28; essai++) {
      const x = ETANG.x + m_entre(-50, 70), z = ETANG.z + m_entre(-40, 190), sd = m_sd(x, z);
      if (sd < 1.8 || sd > 5 || z > 340 || !m_libre(x, z, 1.2)) continue;
      const s = m_entre(0.5, 1.2); m_obs(x, z, s, {}); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.6, s * 0.9], c: gris(0.55, 0.72) }); n++;
    }
    m_semer(ETANG.x, ETANG.z + 60, 100, 45, 1.3, 1.0, (x, z) => L.ajoute("arbre", { x, z, ry: m_alea() * 6, s: m_entre(0.8, 1.2), c: m_choix(ARBRE_TEINTES) }), (x, z) => m_sd(x, z) > 4 && z < 340);
    // ancres sur les berges (grenouilles, castor, loutre)
    for (let a = 0; a < 6.28; a += 0.6) zn.ancres.push({ x: ETANG.x + Math.cos(a) * (ETANG.r + 2.5), z: ETANG.z + Math.sin(a) * (ETANG.r + 2.5), r: 3, poids: 1 });
    for (let i = 1; i < RIV.length - 1; i++) { zn.ancres.push({ x: RIV[i][0] - 9, z: RIV[i][1], r: 3, poids: 0.6 }); zn.ancres.push({ x: RIV[i][0] + 9, z: RIV[i][1], r: 3, poids: 0.6 }); }
    m_vider(L);
    // pont
    const gp = new THREE.Group(), bois = new THREE.MeshLambertMaterial({ color: 0x8a6238 }), bois2 = new THREE.MeshLambertMaterial({ color: 0x6b4a2c });
    const pl = new THREE.Mesh(new THREE.BoxGeometry(24, 0.25, 2.6), bois); pl.position.y = 0.0; pl.castShadow = true; pl.receiveShadow = true; gp.add(pl);
    for (const s of [-1.2, 1.2]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.12, 0.12), bois2); rail.position.set(0, 0.95, s); gp.add(rail);
      for (let x = -11.5; x <= 11.5; x += 2.5) { const po = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 0.18), bois2); po.position.set(x, 0.5, s); gp.add(po); }
    }
    gp.position.set(PONT.x, (hauteurSol(PONT.x - 12, PONT.z) + hauteurSol(PONT.x + 12, PONT.z)) / 2 + 0.2, PONT.z);
    scene.add(gp);
  })();

  // ----- la plage -----
  (function () {
    const zn = ZN["plage"], L = m_liste(), c = zn.centre;
    for (let essai = 0, n = 0; essai < 9000 && n < 240; essai++) {
      const x = c.x + m_entre(-80, 80), z = m_rivage(x) - m_entre(0.8, 22);
      if (z > m_rivage(x) - 0.5 || !m_libre(x, z, 0.3, true)) continue;
      L.ajoute("coquille", { x, z, rx: m_entre(-0.5, 0.5), ry: m_alea() * 6, s: m_entre(0.8, 1.6), c: m_choix([0xf4e6d6, 0xf2b8a8, 0xffffff, 0xe8d0a0, 0xd8a090]) }); n++;
    }
    m_semer(c.x, c.z, 70, 22, 1.4, 0, (x, z) => { const s = m_entre(0.7, 1.8); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.5, 0.68) }); }, (x, z) => z < m_rivage(x) - 2);
    for (let i = 0; i < 10; i++) {
      const x = c.x + m_entre(-70, 70), z = m_rivage(x) - m_entre(3, 15);
      if (m_libre(x, z, 1.5)) { m_obs(x, z, 1.4, {}); L.ajoute("rondin", { x, z, ry: m_alea() * 3, s: m_entre(0.8, 1.3), c: 0xd8cfc0 }); }
    }
    m_semer(c.x, c.z - 30, 70, 60, 0.6, 0, (x, z) => L.ajoute("herbe", { x, z, ry: m_alea() * 3, s: [1, m_entre(0.6, 1.0), 1], c: 0xb8c070 }), (x, z) => z < m_rivage(x) - 8);
    // ancres : dans les vagues et sur le sable
    for (let x = -50; x <= 130; x += 14) zn.ancres.push({ x, z: m_rivage(x) - 3, r: 3.5, poids: 1 });
    m_vider(L);
  })();

  // ----- les rochers et la montagne -----
  (function () {
    const zn = ZN["rochers et montagne"], L = m_liste(), c = zn.centre;
    zn.ancres.push({ x: c.x - 20, z: c.z + 10, r: 14, poids: 1 }, { x: c.x + 30, z: c.z + 14, r: 12, poids: 1 }, { x: c.x + 10, z: c.z - 40, r: 12, poids: 1 });
    // falaises : gros blocs hauts
    for (let k = 0; k < 9; k++) {
      const a = PI * (0.55 + k * 0.11) + m_entre(-0.05, 0.05), d = m_entre(38, 44), x = c.x + Math.cos(a) * d * 1.1, z = c.z - Math.abs(Math.sin(a)) * d - 10;
      if (m_obsPres(x, z, 4)) continue;
      const s = m_entre(5, 8);
      m_obs(x, z, s * 0.9, { cam: s });
      L.ajoute("roc", { x, z, y: s * 1.5, ry: m_alea() * 6, s: [s, s * 2.0, s * 0.9], c: gris(0.5, 0.64) });
    }
    // gros rochers, éboulis
    m_semer(c.x, c.z, zn.rayon + 3, 70, 1.4, 0, (x, z) => { const s = m_entre(1.0, 2.6); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.75, s * 0.9], c: gris(0.5, 0.72) }); zn.ancres.push({ x, z, r: s + 1.5, poids: 0.6 }); });
    for (let i = 0; i < 750; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon - 4), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_obsPres(x, z, 0.1) || m_distChemin(x, z) < 1.8 || m_dansVillage(x, z, 2)) continue;
      const s = m_entre(0.15, 0.5); L.ajoute("roc", { x, z, y: s * 0.25, ry: m_alea() * 6, s: [s, s * 0.6, s], c: gris(0.5, 0.75) });
    }
    for (let i = 0; i < 260; i++) { // herbe rase
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.2)) L.ajoute("herbe", { x, z, ry: m_alea() * 3, s: [0.9, 0.35, 0.9], c: 0x8aa860 });
    }
    m_vider(L);
  })();

  // ----- les dunes -----
  (function () {
    const zn = ZN["dunes"], L = m_liste(), c = zn.centre;
    for (let i = 0; i < 55; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon - 3), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (!m_libre(x, z, 1.4)) continue;
      if (i < 30) m_obs(x, z, 0.8, { cam: 1.0 });
      const s = m_entre(0.7, 1.5); L.ajoute("buisson", { x, z, y: 0.05, ry: m_alea() * 6, s: [s, s, s], c: m_choix([0xa89a5a, 0x9c8a50, 0xb0a060, 0x8e8450]) });
    }
    for (let k = 0; k < 70; k++) { // terriers
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon - 3), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (!m_libre(x, z, 0.8)) continue;
      L.ajoute("terrier", { x, z, s: m_entre(0.9, 1.3), c: 0xffffff });
      zn.ancres.push({ x, z, r: 2.2, poids: 1 });
    }
    m_semer(c.x, c.z, zn.rayon, 14, 1.4, 0, (x, z) => { const s = m_entre(0.8, 1.6); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: 0xc0a878 }); });
    for (let i = 0; i < 120; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.2)) L.ajoute("herbe", { x, z, ry: m_alea() * 3, s: [0.8, 0.8, 0.8], c: 0xc8b86a });
    }
    for (const b of BOSSES) zn.ancres.push({ x: b.x, z: b.z, r: b.rx * 0.5, poids: 0.4 });
    m_vider(L);
  })();

  // ----- les champs de terre -----
  (function () {
    const zn = ZN["champs de terre"], L = m_liste(), c = zn.centre;
    for (const [lx, lz, w, d] of CHAMPS) {
      const cx = c.x + lx, cz = c.z + lz;
      for (let x = cx - w / 2 + 1; x < cx + w / 2; x += 2.2) {
        L.ajoute("traverse", { x, z: cz, y: 0.18, s: [d / 2, 2.4, 2.2], ry: PI / 2, c: 0x4a3220 });
      }
      zn.ancres.push({ x: cx, z: cz, r: Math.min(w, d) * 0.4, poids: 1.2 });
      // haie sur le bord nord et le bord est
      for (let x = cx - w / 2; x <= cx + w / 2; x += 2.2) if (m_libre(x, cz - d / 2 - 1, 1.0, true)) { m_obs(x, cz - d / 2 - 1, 1.2, { cam: 1.3 }); L.ajoute("buisson", { x, z: cz - d / 2 - 1, y: 0.55, s: [1.4, 1.5, 1.4], c: m_choix([0x3d7a30, 0x45883a, 0x356a2a]) }); }
      for (let z = cz - d / 2; z <= cz + d / 2; z += 2.2) if (m_libre(cx + w / 2 + 1, z, 1.0, true)) { m_obs(cx + w / 2 + 1, z, 1.2, { cam: 1.3 }); L.ajoute("buisson", { x: cx + w / 2 + 1, z, y: 0.55, s: [1.4, 1.5, 1.4], c: m_choix([0x3d7a30, 0x45883a, 0x356a2a]) }); }
    }
    for (let i = 0; i < 8; i++) { // mares de boue
      const a = m_alea() * PI * 2, d = m_entre(8, zn.rayon - 6), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      const s = m_entre(1.6, 3.0);
      L.ajoute("flaque", { x, z, y: 0.0, s: [s, 1, s * 0.75], ry: m_alea() * 3, c: 0xffffff });
      zn.ancres.push({ x, z, r: s + 1.5, poids: 1.2 });
    }
    for (let i = 0; i < 420; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon + 4), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.3, true)) L.ajoute("motte", { x, z, ry: m_alea() * 6, s: m_entre(0.7, 1.6), c: m_choix([0x6a4a2e, 0x5a3e26, 0x7a5636, 0x8a6240]) });
    }
    m_semer(c.x, c.z, zn.rayon, 16, 1.4, 1.2, (x, z) => L.ajoute("balle", { x, z, ry: m_alea() * 3, s: 1, c: 0xffffff }));
    m_semer(c.x, c.z, zn.rayon + 6, 14, 1.4, 1.0, (x, z) => L.ajoute("arbre", { x, z, ry: m_alea() * 6, s: m_entre(0.8, 1.1), c: m_choix(ARBRE_TEINTES) }));
    m_vider(L);
  })();

  // ----- la neige -----
  (function () {
    const zn = ZN["neige"], L = m_liste(), c = zn.centre;
    // le lac gelé
    const lac = new THREE.Mesh(new THREE.CircleGeometry(LAC.r, 32).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0xbfe6f4 }));
    lac.position.set(c.x, LAC_Y, c.z); lac.receiveShadow = true; scene.add(lac); EAUX.push(lac);
    const bord = new THREE.Mesh(new THREE.RingGeometry(LAC.r, LAC.r + 1.6, 32).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0xe6f2f8 }));
    bord.position.set(c.x, LAC_Y + 0.02, c.z); scene.add(bord);
    // le trou dans la glace : un disque d'eau libre sombre, entouré d'un anneau de glace claire
    const trou = new THREE.Mesh(new THREE.CircleGeometry(TROU.r, 24).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x2c6f93 }));
    trou.position.set(TROU.x, TROU.y - 0.02, TROU.z); scene.add(trou); EAUX.push(trou);
    const bordT = new THREE.Mesh(new THREE.RingGeometry(TROU.r, TROU.r + 0.7, 24).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0xf2fafd }));
    bordT.position.set(TROU.x, LAC_Y + 0.03, TROU.z); scene.add(bordT);
    for (let a = 0; a < 6.28; a += 0.4) zn.ancres.push({ x: c.x + Math.cos(a) * (LAC.r + 6), z: c.z + Math.sin(a) * (LAC.r + 6), r: 5, poids: 1 });
    m_semer(c.x, c.z, zn.rayon + 2, 110, 1.5, 1.0, (x, z) => L.ajoute("pinNeige", { x, z, ry: m_alea() * 6, s: m_entre(0.9, 1.5) }), (x, z) => Math.hypot(x - c.x, z - c.z) > LAC.r + 14);
    for (let i = 0; i < 120; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon + 2), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (Math.hypot(x - c.x, z - c.z) > LAC.r + 1 && m_libre(x, z, 1.0, true)) L.ajoute("monticule", { x, z, y: 0.0, ry: m_alea() * 6, s: [m_entre(0.8, 2.2), m_entre(0.8, 1.6), m_entre(0.8, 2.0)] });
    }
    m_semer(c.x, c.z, zn.rayon, 20, 1.4, 0, (x, z) => { const s = m_entre(0.8, 1.8); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.5, 0.65) }); L.ajoute("monticule", { x, z, y: s * 0.55, s: [s * 0.8, s * 0.7, s * 0.7], ry: 0 }); }, (x, z) => Math.hypot(x - c.x, z - c.z) > LAC.r + 1);
    m_vider(L);
    // la neige qui tombe
    const y0 = hauteurSol(c.x, c.z) + 1, N = 4500, pos = new Float32Array(N * 3), vit = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = c.x + m_entre(-zn.rayon, zn.rayon); pos[i * 3 + 1] = y0 + m_entre(0, 24); pos[i * 3 + 2] = c.z + m_entre(-zn.rayon, zn.rayon);
      vit[i] = m_entre(1.2, 2.6);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(c.x, y0 + 12, c.z), zn.rayon * 1.5);
    const fc = document.createElement("canvas"); fc.width = fc.height = 32;   // petit flocon rond et doux (sans texture, un Points est un carré)
    const fg = fc.getContext("2d"), fr = fg.createRadialGradient(16, 16, 0, 16, 16, 15);
    fr.addColorStop(0, "rgba(255,255,255,1)"); fr.addColorStop(0.55, "rgba(255,255,255,1)"); fr.addColorStop(1, "rgba(255,255,255,0)");
    fg.fillStyle = fr; fg.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, map: new THREE.CanvasTexture(fc), alphaTest: 0.5, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false }));
    scene.add(pts);
    neige = { pos, vit, geo, c, R: zn.rayon, N: 4500, y0 };
  })();

  // ----- la terre volcanique -----
  (function () {
    const zn = ZN["terre volcanique"], L = m_liste(), c = zn.centre;
    // le volcan est dans le relief : on dessine seulement la lave dans le cratère
    const yc = hauteurSol(VOL.x, VOL.z);
    const lave = new THREE.Mesh(new THREE.CircleGeometry(5.5, 16).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0561c }));
    lave.position.set(VOL.x, yc + 0.6, VOL.z); scene.add(lave);
    m_obs(VOL.x, VOL.z, 6.5, {});
    sources.push({ x: VOL.x, y: yc + 1, z: VOL.z, n: 14, grand: true });
    // les sources chaudes
        const rocheMat = new THREE.MeshLambertMaterial({ color: 0x5a4c46, flatShading: true });
    for (const p of SOURCES_LOC) {
      if (!m_libre(p.x, p.z, 3.2, true)) continue;
      const eau = new THREE.Mesh(new THREE.CircleGeometry(2.4, 18).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x6fd2d6, emissive: 0x103a44 }));
      eau.position.set(p.x, hauteurSol(p.x, p.z) + 0.14, p.z); scene.add(eau);
      for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, s = m_entre(0.55, 0.9); L.ajoute("roc", { x: p.x + Math.cos(a) * 2.5, z: p.z + Math.sin(a) * 2.5, y: s * 0.3, ry: a, s: [s, s * 0.7, s], c: 0x5a4c46 }); }
      m_obs(p.x, p.z, 3.0, { cam: 1.4, source: true });
      zn.ancres.push({ x: p.x, z: p.z, r: 6.5, poids: 1.5, min: 3.4 });
      sources.push({ x: p.x, y: hauteurSol(p.x, p.z) + 0.4, z: p.z, n: 14 });
    }
    for (let i = 0; i < 170; i++) { // fissures chaudes
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.5, true)) L.ajoute("crevasse", { x, z, ry: m_alea() * 3, s: [1, 1, m_entre(1.5, 5)] });
    }
    m_semer(c.x, c.z, zn.rayon + 2, 55, 1.4, 0, (x, z) => { const s = m_entre(0.8, 2.4); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.75, s * 0.9], c: gris(0.2, 0.32) }); });
    for (let i = 0; i < 280; i++) {
      const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * zn.rayon, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (m_libre(x, z, 0.2)) { const s = m_entre(0.15, 0.45); L.ajoute("roc", { x, z, y: s * 0.25, ry: m_alea() * 6, s: [s, s * 0.6, s], c: gris(0.18, 0.35) }); }
    }
    m_vider(L);
  })();

  // ----- les hauts plateaux des orages -----
  (function () {
    const zn = ZN["hauts plateaux"], L = m_liste(), c = zn.centre;
    // herbe haute et jaune
    const patchs = [];
    for (let k = 0; k < 26; k++) { const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * (zn.rayon - 6); const pp = { x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d, r: m_entre(8, 14) }; if (!m_dansVillage(pp.x, pp.z, pp.r)) patchs.push(pp); }
    for (const p of patchs) {
      zn.ancres.push({ x: p.x, z: p.z, r: p.r * 0.8, poids: 1.3 });
      const n = Math.round(p.r * p.r * 2.0);
      for (let i = 0; i < n; i++) {
        const a = m_alea() * PI * 2, d = Math.sqrt(m_alea()) * p.r, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
        if (m_distChemin(x, z) < 1.6 || m_obsPres(x, z, 0.1)) continue;
        L.ajoute("herbe", { x, z, rx: m_entre(-0.25, 0.25), ry: m_alea() * 3, rz: m_entre(-0.25, 0.25), s: [m_entre(0.9, 1.3), m_entre(1.5, 2.4), m_entre(0.9, 1.3)], c: m_choix([0xd2b84a, 0xc8aa40, 0xdcc460, 0xbda03a]) });
      }
    }
    // arbres isolés
    m_semer(c.x, c.z, zn.rayon, 14, 3.5, 1.1, (x, z) => { L.ajoute("acacia", { x, z, ry: m_alea() * 6, s: m_entre(1.0, 1.5) }); zn.ancres.push({ x, z, r: 3, poids: 1.4 }); }, (x, z) => !patchs.some(p => Math.hypot(x - p.x, z - p.z) < p.r));
    m_semer(c.x, c.z, zn.rayon + 2, 24, 1.4, 0, (x, z) => { const s = m_entre(0.8, 1.8); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.45, 0.6) }); });
    m_vider(L);
    // les éclairs, au loin
    const gE = new THREE.Group(), mE = new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false });
    const segs = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 4), mE); gE.add(m); segs.push(m); }
    gE.visible = false; scene.add(gE);
    eclair = { g: gE, segs, c, R: zn.rayon, prochain: 3, duree: 0, flashes: 0 };
  })();

  // ----- les falaises du vent -----
  (function () {
    const zn = ZN["falaises du vent"], L = m_liste(), c = zn.centre;
    // le pied de la falaise : des blocs qui barrent le passage (sauf à la rampe)
    const R = zn.rayon;
    for (let lx = -1.05 * R; lx <= 1.05 * R; lx += 4) {
      if (Math.abs(lx - F_RAMPE) < 22) continue;
      const p = m_loc(zn, lx, F_L0 + 4);
      m_obs(p.x, p.z, 3.4, { cam: 3, falaise: true });
      if (m_alea() < 0.4) { const s = m_entre(2, 3.5); L.ajoute("roc", { x: p.x, z: p.z, y: s * 0.5, ry: m_alea() * 6, s: [s, s * 1.3, s * 0.9], c: gris(0.5, 0.66) }); }
    }
    // sur la terrasse, des rochers avec des nids dessus
    for (let k = 0; k < 16; k++) {
      const p = m_loc(zn, m_entre(-0.8 * R, 0.8 * R), m_entre(-1.3 * R, -0.45 * R));
      if (!m_libre(p.x, p.z, 2.4)) continue;
      const s = m_entre(1.6, 2.4), hy = s * 1.1;
      m_obs(p.x, p.z, s * 0.95, { cam: s });
      L.ajoute("roc", { x: p.x, z: p.z, y: hy * 0.8, ry: m_alea() * 6, s: [s, hy, s * 0.9], c: gris(0.55, 0.7) });
      L.ajoute("nid", { x: p.x, z: p.z, y: hy * 1.62, s: 1.2 });
      zn.ancres.push({ x: p.x + s * 1.9, z: p.z, r: 1.8, poids: 2 });
    }
    // herbe couchée par le vent
    for (let i = 0; i < 3200; i++) {
      const p = m_loc(zn, m_entre(-0.9 * zn.rayon, 0.9 * zn.rayon), m_entre(-1.3 * zn.rayon, 0.6 * zn.rayon));
      if (Math.hypot(p.x - c.x, p.z - c.z) > zn.rayon * 1.5 || !m_libre(p.x, p.z, 0.1) || m_obsPres(p.x, p.z, 0.1)) continue;
      L.ajoute("herbe", { x: p.x, z: p.z, rz: -0.95 + m_entre(-0.1, 0.1), ry: 0.0, rx: m_entre(-0.1, 0.1), s: [m_entre(0.8, 1.2), m_entre(1.0, 1.7), 1], c: m_choix([0x9ab868, 0xa8c470, 0x8fae60]) });
    }
    m_semer(c.x, c.z, zn.rayon, 18, 1.4, 0, (x, z) => { const s = m_entre(0.8, 1.7); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.5, 0.68) }); });
    m_semer(c.x, c.z, zn.rayon + 4, 5, 1.4, 1.0, (x, z) => L.ajoute("arbre", { x, z, ry: m_alea() * 6, s: m_entre(0.7, 1.0), c: m_choix(ARBRE_TEINTES) }), (x, z) => true);
    zn.ancres.push({ x: m_loc(zn, 0, 10).x, z: m_loc(zn, 0, 10).z, r: 24, poids: 1 }, { x: m_loc(zn, 0, -0.9 * R).x, z: m_loc(zn, 0, -0.9 * R).z, r: 30, poids: 1.5 });
    m_vider(L);
  })();

  // ----- la vieille mine -----
  (function () {
    const zn = ZN["vieille mine"], L = m_liste(), c = zn.centre;
    const gm = new THREE.Group();
    const M = (geo, col, ombre) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, flatShading: true })); m.castShadow = !!ombre; m.receiveShadow = true; return m; };
    const colline = M(new THREE.IcosahedronGeometry(1, 1), 0x6a665f, true); colline.scale.set(15, 10, 11); colline.position.set(0, 1, -9); gm.add(colline);
    const cime = M(new THREE.IcosahedronGeometry(1, 1), 0x5e5a53, true); cime.scale.set(9, 7, 8); cime.position.set(-4, 7, -12); gm.add(cime);
    const noir = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.4, 0.4), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    noir.position.set(0, 1.7, 0.9); gm.add(noir);
    for (const s of [-1.75, 1.75]) { const p = M(new THREE.BoxGeometry(0.4, 3.8, 0.5), 0x7a5a38, true); p.position.set(s, 1.9, 1.15); gm.add(p); }
    const lin = M(new THREE.BoxGeometry(4.2, 0.5, 0.6), 0x6b4a2c, true); lin.position.set(0, 3.7, 1.15); gm.add(lin);
    for (const s of [-1, 1]) { const r = M(new THREE.BoxGeometry(0.14, 0.14, 28), 0x6a7078); r.position.set(s * 0.6, 0.2, 15); gm.add(r); }
    // les wagonnets
    for (const wz of [7, 14]) {
      const w = M(new THREE.BoxGeometry(1.6, 0.8, 1.9), 0x6e5a48, true); w.position.set(0, 0.85, wz); gm.add(w);
      const mn = M(new THREE.BoxGeometry(1.4, 0.18, 1.7), 0x2a2a2e); mn.position.set(0, 1.22, wz); gm.add(mn);
      for (const sx of [-0.7, 0.7]) for (const sz of [-0.6, 0.6]) { const r = M(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 8), 0x2a2d32); r.rotation.z = PI / 2; r.position.set(sx, 0.35, wz + sz); gm.add(r); }
      const loc = m_loc(zn, 0, 0); // pour le calcul d'obstacle plus bas
    }
    gm.position.set(c.x, hauteurSol(MINE_PLAT.x, MINE_PLAT.z), c.z); gm.rotation.y = zn.yaw;
    scene.add(gm);
    // les poutres de la colline sont dans le local ; les obstacles en monde
    for (const [lx, lz, r] of [[-11, -7, 6], [-5.5, -9, 6], [0, -9, 6], [5.5, -9, 6], [11, -7, 6], [0, -16, 6], [-1.2, 1.6, 0.8]]) { const p = m_loc(zn, lx, lz); m_obs(p.x, p.z, r, { cam: r }); }
    for (const wz of [7, 14]) { const p = m_loc(zn, 0, wz); m_obs(p.x, p.z, 1.3, { cam: 1.4 }); zn.ancres.push({ x: p.x, z: p.z, r: 3.5, poids: 1.4 }); }
    // traverses des rails
    for (let lz = 2; lz < 28; lz += 1.1) { const p = m_loc(zn, 0, lz); L.ajoute("traverse", { x: p.x, z: p.z, y: 0.02, ry: zn.yaw }); }
    // filons de minerai qui brillent : dans la colline et près des rails
    const COUL = [0x8fe0ff, 0xf0b070, 0xd0dae4, 0x9ff0c0];
    const filons = [];
    for (let k = 0; k < 18; k++) {
      const side = k % 2 ? 1 : -1, lx = side * m_entre(4.5, 11), lz = m_entre(-2.5, 1.0);
      const p = m_loc(zn, lx, lz);
      if (m_obsPres(p.x, p.z, -1)) { /* sur la colline : normal */ }
      const col = m_choix(COUL);
      for (let j = 0; j < 4; j++) filons.push({ x: p.x + m_entre(-0.6, 0.6), z: p.z + m_entre(-0.6, 0.6), y: m_entre(0.1, 3.6) * 0.6, rx: m_entre(-0.5, 0.5), rz: m_entre(-0.5, 0.5), ry: m_alea() * 6, s: m_entre(0.9, 1.9), c: col });
      zn.ancres.push({ x: p.x, z: p.z + 3, r: 3, poids: 1.1 });
    }
    for (let k = 0; k < 8; k++) { // éclats posés par terre
      const p = m_loc(zn, m_entre(-14, 14), m_entre(4, 22));
      if (!m_libre(p.x, p.z, 0.6, true) || Math.abs(m_loc(zn, 0, 0).x - p.x) < 0) continue;
      const col = m_choix(COUL);
      for (let j = 0; j < 3; j++) filons.push({ x: p.x + m_entre(-0.5, 0.5), z: p.z + m_entre(-0.5, 0.5), y: 0.05, rx: m_entre(-0.4, 0.4), ry: m_alea() * 6, rz: m_entre(-0.4, 0.4), s: m_entre(0.5, 1.0), c: col });
      zn.ancres.push({ x: p.x, z: p.z, r: 3, poids: 0.8 });
    }
    filonsMesh = m_inst("filon", filons);
    m_semer(c.x, c.z, zn.rayon + 2, 30, 1.4, 0, (x, z) => { const s = m_entre(0.8, 2.0); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.38, 0.55) }); }, (x, z) => { const l = (x - c.x) * Math.sin(zn.yaw) + (z - c.z) * Math.cos(zn.yaw); return l > 4 || l < -18; });
    m_vider(L);
  })();

  // ----- entre les zones : quelques arbres et rochers -----
  (function () {
    const L = m_liste();
    const loin = (x, z) => ZONES.every(zn => Math.hypot(x - zn.centre.x, z - zn.centre.z) > zn.rayon * 1.0);
    m_semer(0, 0, TAILLE, 320, 1.5, 1.0, (x, z) => L.ajoute("arbre", { x, z, ry: m_alea() * 6, s: m_entre(0.8, 1.4), c: m_choix(ARBRE_TEINTES) }), (x, z) => loin(x, z) && (z < 340));
    m_semer(0, 0, TAILLE, 120, 1.4, 0, (x, z) => { const s = m_entre(0.7, 2.0); m_obs(x, z, s * 0.9, { cam: s }); L.ajoute("roc", { x, z, y: s * 0.3, ry: m_alea() * 6, s: [s, s * 0.7, s * 0.9], c: gris(0.5, 0.68) }); }, (x, z) => loin(x, z) && z < 340);
    // la couronne de montagnes lointaines (décor, hors du monde)
    const ml = [];
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * PI * 2 + m_entre(-0.05, 0.05), d = m_entre(520, 580), s = m_entre(1.0, 1.9);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      ml.push({ x, z, abs: true, y: -4, s: [s, s * m_entre(0.8, 1.3), s], ry: m_alea() * 6, c: m_choix([0xffffff, 0xe8eef4, 0xd8e0e8]) });
    }
    m_inst("montagneLoin", ml);
    m_vider(L);
  })();

  // =====================================================================
  //                       ANIMATIONS (maj)
  // =====================================================================
  // la fumée des sources chaudes
  let fumee = null;
  const fumeeItems = [];
  {
    for (const s of sources) for (let i = 0; i < s.n; i++) fumeeItems.push({ s, ph: i / s.n + m_alea() * 0.08 });
    if (fumeeItems.length) {
      const mat = new THREE.MeshLambertMaterial({ color: 0xf0f0f0, transparent: true, opacity: 0.32, depthWrite: false });
      fumee = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 6, 4), mat, fumeeItems.length);
      fumee.frustumCulled = false; fumee.castShadow = false;
      scene.add(fumee);
    }
  }
  const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
  let img = 0;

  function maj(dt, t) {
    img++;
    if (dt > 0.2) dt = 0.2;
    // fumée
    if (fumee) {
      let k = 0;
      for (let i = 0; i < fumeeItems.length; i++) {
        const f = fumeeItems[i];
        // Codeur 360 : une fumée loin de la caméra (au-delà du brouillard) n'est pas dessinée
        const dxf = f.s.x - m_camX, dzf = f.s.z - m_camZ, lim = f.s.grand ? 340 : 200;
        if (dxf * dxf + dzf * dzf > lim * lim) continue;
        const age = (t * (f.s.grand ? 0.08 : 0.16) + f.ph) % 1;
        const haut = f.s.grand ? 30 : 7;
        const sc = (f.s.grand ? 3.2 : 0.6) * (0.7 + age * (f.s.grand ? 2.4 : 2.6)) * (1 - age * age);
        _P.set(f.s.x + age * (f.s.grand ? 12 : 3) + Math.sin(t + i) * 0.25, f.s.y + age * haut, f.s.z + Math.cos(t * 0.7 + i) * 0.25);
        _S.set(sc, sc * 0.9, sc);
        _M.compose(_P, _Q.identity(), _S);
        fumee.setMatrixAt(k++, _M);
      }
      fumee.count = k;
      fumee.instanceMatrix.needsUpdate = true;
    }
    // neige
    if (neige) {
      const p = neige.pos, c = neige.c, R = neige.R;
      for (let i = 0; i < neige.N; i++) {
        let y = p[i * 3 + 1] - neige.vit[i] * dt;
        if (y < neige.y0) { y += 24; p[i * 3] = c.x + (((i * 7919) % 1000) / 1000 * 2 - 1) * R + Math.sin(t + i) * 2; p[i * 3 + 2] = c.z + (((i * 104729 + img * 13) % 1000) / 1000 * 2 - 1) * R; }
        p[i * 3 + 1] = y;
        p[i * 3] += Math.sin(t * 0.7 + i) * 0.25 * dt;
      }
      neige.geo.attributes.position.needsUpdate = true;
    }
    // vagues et écume
    if ((img & 1) === 0) {
      const a = merPos.array;
      for (let i = 0; i < merPos.count; i++) {
        const x = merBase[i * 3], z = merBase[i * 3 + 2];
        a[i * 3 + 1] = merBase[i * 3 + 1] + 0.1 * Math.sin(x * 0.16 + t * 1.3 + z * 0.09) + 0.06 * Math.sin(z * 0.35 - t * 1.9 + x * 0.05);
      }
      merPos.needsUpdate = true; merGeo.computeVertexNormals();
    }
    if (ecume.mesh) {
      for (let i = 0; i < ecume.length; i++) {
        const e = ecume[i], v = 0.5 + 0.5 * Math.sin(t * 0.8 + e.ph), z = m_rivage(e.x) + ecumeDecal + 0.2 + v * 1.8;
        _P.set(e.x, NIVEAU_EAU + MAREE + 0.06, z); _S.set(e.lg, 1, 0.5 + (1 - v) * 0.6);
        _M.compose(_P, _Q.identity(), _S);
        ecume.mesh.setMatrixAt(i, _M);
      }
      ecume.mesh.instanceMatrix.needsUpdate = true;
    }
    // les filons brillent un peu
    if (filonsMesh) { const k = 0.55 + 0.45 * Math.sin(t * 1.7); filonsMesh.material.emissive.setRGB(0.12 * k + 0.05, 0.22 * k + 0.08, 0.3 * k + 0.1); }
    // les éclairs, très loin
    if (eclair) {
      const e = eclair;
      e.prochain -= dt;
      if (e.prochain <= 0 && e.duree <= 0) {
        // un éclair : au bord de la zone, loin de ceux qui jouent
        const a = m_alea() * PI * 2, d = m_entre(0.55, 1.15) * e.R, bx = e.c.x + Math.cos(a) * d, bz = e.c.z + Math.sin(a) * d;
        const gy = hauteurSol(bx, bz); let px = bx + m_entre(-4, 4), py = gy + 55, pz = bz;
        const n = e.segs.length;
        for (let i = 0; i < n; i++) {
          const ny = py - 55 / n, nx = i === n - 1 ? bx : bx + m_entre(-4, 4), nz = i === n - 1 ? bz : bz + m_entre(-3, 3);
          const s = e.segs[i], dx = nx - px, dy = ny - py, dz = nz - pz, L = Math.hypot(dx, dy, dz);
          s.position.set((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2);
          s.scale.set(1, L, 1);
          s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
          px = nx; py = ny; pz = nz;
        }
        e.g.visible = true; e.duree = 0.28; e.prochain = m_entre(4, 10);
      }
      if (e.duree > 0) {
        e.duree -= dt;
        const clign = Math.sin(e.duree * 60) > -0.3;
        e.g.visible = e.duree > 0 && clign;
        if (nuages) { const f = e.duree > 0 ? 0.6 : 0; nuages.material.emissive.setRGB(f * 0.9, f * 0.9, f); }
        if (e.duree <= 0 && nuages) nuages.material.emissive.setRGB(0, 0, 0);
      }
    }
  }

  // =====================================================================
  //                       HABITATS DES CRÉATURES
  // =====================================================================
  function m_zoneProche(x, z) {
    let best = null, br = 1e9;
    for (const zn of ZONES) { const r = Math.hypot(x - zn.centre.x, z - zn.centre.z) / zn.rayon; if (r < br) { br = r; best = zn; } }
    return best;
  }
  function zoneA(x, z) { return m_zoneProche(x, z).nom; }

  function m_pointEau() {
    for (let essai = 0; essai < 300; essai++) {
      let x, z;
      const u = Math.random();
      if (u < 0.35) { const a = Math.random() * PI * 2, d = Math.sqrt(Math.random()) * ETANG.r; x = ETANG.x + Math.cos(a) * d; z = ETANG.z + Math.sin(a) * d; }
      else if (u < 0.6) {
        const k = Math.floor(Math.random() * (RIV.length - 1)), t = Math.random(), a = RIV[k], b = RIV[k + 1];
        x = a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * 4; z = a[1] + (b[1] - a[1]) * t;
      } else { x = ZN["plage"].centre.x + (Math.random() * 2 - 1) * 80; z = m_rivage(x) + 32 + Math.random() * 30; }   // assez au large pour rester dans l'eau à marée basse
      if (m_sd(x, z) > -1.0 || Math.abs(x) > TAILLE - 3 || z > TAILLE - 3) continue;
      const fond = hauteurSol(x, z), niv = niveauEau(x, z);
      if (fond > niv - 0.5) continue;
      return { x, z, y: Math.max(fond + 0.25, niv - 0.3 - Math.random() * 0.6) };
    }
    return { x: ETANG.x, z: ETANG.z, y: niveauEau(ETANG.x, ETANG.z) - 0.5 };
  }

  function pointsHabitat(element, milieu) {
    milieu = milieu || "sol";
    if (milieu === "eau" && element === "Glace") { const a = Math.random() * PI * 2, d = Math.sqrt(Math.random()) * (TROU.r - 1); return { x: TROU.x + Math.cos(a) * d, z: TROU.z + Math.sin(a) * d, y: TROU.y - 0.4 }; }
    if (milieu === "eau") return m_pointEau();
    const cands = [];
    for (const zn of ZONES) {
      if (zn.element === element) cands.push([zn, 1]);
      else if (zn.aussi && zn.aussi.includes(element)) cands.push([zn, 0.3]);
    }
    if (!cands.length) cands.push([ZONES[0], 1]);
    const tot = cands.reduce((s, c) => s + c[1], 0);
    let zn = cands[0][0], u = Math.random() * tot;
    for (const c of cands) { u -= c[1]; if (u <= 0) { zn = c[0]; break; } }
    const air = milieu === "air";
    const bord = element === "Eau";
    for (let essai = 0; essai < 120; essai++) {
      let x, z, yFixe;
      const ancres = zn.ancres;
      if (ancres.length && Math.random() < 0.7) {
        let tw = 0; for (const a of ancres) tw += a.poids || 1;
        let w = Math.random() * tw, an = ancres[0];
        for (const a of ancres) { w -= a.poids || 1; if (w <= 0) { an = a; break; } }
        const ang = Math.random() * PI * 2, d = (an.min || 0) + Math.sqrt(Math.random()) * Math.max(0.01, an.r - (an.min || 0));
        x = an.x + Math.cos(ang) * d; z = an.z + Math.sin(ang) * d;
        } else {
        const ang = Math.random() * PI * 2, d = Math.sqrt(Math.random()) * zn.rayon * 0.92;
        x = zn.centre.x + Math.cos(ang) * d; z = zn.centre.z + Math.sin(ang) * d;
      }
      if (Math.abs(x) > TAILLE - 4 || Math.abs(z) > TAILLE - 4) continue;
      const sd = m_sd(x, z);
      if (sd < 0.8 || m_dansVillage(x, z, 3)) continue;
      if (bord && essai < 80 && sd > 9) continue;
      if (yFixe === undefined && m_obsPres(x, z, 0.8)) continue;
      const y = (yFixe !== undefined ? yFixe : hauteurSol(x, z)) + (air ? 2.5 + Math.random() * 6 : 0);
      return { x, z, y };
    }
    const fx = 60, fz = 60; return { x: fx, z: fz, y: hauteurSol(fx, fz) + (air ? 4 : 0) };
  }

  const monde = {
    taille: TAILLE,
    depart: { x: DEPART.x, z: DEPART.z },
    maison: { x: 0, z: -2 },
    obstacles, zones: ZONES,
    zoneA, hauteurSol, dansLEau, pointsHabitat, maj, majTerrain,
    niveauEau, niveauMer: SEA, eaux: EAUX, reglerMaree, niveauMerActuel: () => SEA + MAREE, decalLigneEau: () => ecumeDecal, rivageZ: m_rivage,
    villages: VILLAGES,
    soleil: null, lumieres: [],
    ajouterObstacles(liste) { for (const o of liste) m_obs(o.x, o.z, o.r, o); },
    stats: COMPTE, matDecor: MAT_V, matSol: MAT_SOL,
  };
  return monde;
}
