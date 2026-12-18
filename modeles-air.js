// Les modèles 3D de l'élément AIR (Phase G, Codeur 273) : les familles d'oiseaux, la roussette, le papillon azuré, le bourdon.
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Les familles Andillon -> Condorec -> Condorandes (condor) n'existent plus dans creatures.js : leur modèle n'est plus ici.
// Les formes d'animaux propres à l'air sont créées ICI (FORMES.xxx / ANIM.xxx), tout est dans une fonction : rien n'est ajouté aux noms globaux.
//   oiseauA   : l'oiseau « sculpté » de ce fichier : corps ovoïde, ailes repliées dessinées plume par plume (couvertures, secondaires,
//               primaires qui croisent la queue) ou déployées (primaires séparées en doigts, secondaires, couvertures), queue en plumes,
//               duvet en petites touffes, bec-poche du pélican, pattes à genou ou palmées, tête expressive
//   roussette : la chauve-souris frugivore (cape de membranes repliées avec doigts et festons, ou ailes déployées)
//   chenilleA / chrysalideA / papillonA : les trois âges du papillon azuré
//   bourdon   : le bourdon duveteux (touffes de poils)
// Un petit détail brille doucement dans chaque famille (matériau à émission partagé : « lueur »).
"use strict";

(function () {
const PI = Math.PI;
function tg(m, nom) { m.userData.p = nom; return m; }
const cote = s => s > 0 ? "G" : "D";

// ----- aides propres à ce fichier -----
const _LUE = new Map();
function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
const _MB = new THREE.Matrix4(), _vX = new THREE.Vector3(), _vY = new THREE.Vector3(), _vZ = new THREE.Vector3();
// un volume aplati orienté : centre c, axe long ay (vecteur), axe de largeur ax, demi-longueur ry, demi-largeur rx, demi-épaisseur rz ; pointu = cône (plume pointue)
function elli(g, col, c, ay, ax, ry, rx, rz, nom, pointu, lu) {
  _vY.set(ay[0], ay[1], ay[2]).normalize();
  _vX.set(ax[0], ax[1], ax[2]); _vX.addScaledVector(_vY, -_vX.dot(_vY));
  if (_vX.lengthSq() < 1e-6) _vX.set(0, 1, 0).addScaledVector(_vY, -_vY.y);
  _vX.normalize(); _vZ.crossVectors(_vX, _vY);
  _MB.makeBasis(_vX, _vY, _vZ);
  const m = pointu ? _m(_geo("C", 1, 1, 6), col) : _m(_geo("S", 1), col);
  m.position.set(c[0], c[1], c[2]);
  m.quaternion.setFromRotationMatrix(_MB);
  m.scale.set(rx, pointu ? ry * 2 : ry, rz);
  if (lu) m.material = matLueur(col, lu);
  g.add(m); if (nom) m.userData.p = nom; return m;
}
// une plume : base b, direction d, "haut" u (sens de l'épaisseur), longueur L, demi-largeur W, demi-épaisseur E
function plume(g, col, b, d, u, L, W, E, nom, pointu, lu) {
  _vY.set(d[0], d[1], d[2]).normalize();
  const dx = _vY.x, dy = _vY.y, dz = _vY.z;
  // l'axe de largeur : perpendiculaire à la direction ET à "haut"
  const ax = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]];
  if (pointu) {                                                                  // plume pointue : un fuseau (60 %) prolongé d'une pointe
    elli(g, col, [b[0] + dx * L * 0.3, b[1] + dy * L * 0.3, b[2] + dz * L * 0.3], [dx, dy, dz], ax, L * 0.3, W, E, nom, false, lu);
    return elli(g, col, [b[0] + dx * L * 0.75, b[1] + dy * L * 0.75, b[2] + dz * L * 0.75], [dx, dy, dz], ax, L * 0.25, W * 0.97, E, nom, true, lu);
  }
  return elli(g, col, [b[0] + dx * L / 2, b[1] + dy * L / 2, b[2] + dz * L / 2], [dx, dy, dz], ax, L / 2, W, E, nom, false, lu);
}

// ---------------------------------------------------------------------------------------------
// L'OISEAU SCULPTÉ. Le corps est un ovoïde incliné (tilt : 0 = à l'horizontale, 1,2 = presque debout comme un hibou).
// Options : K (taille), bw bh bl (demi-largeur, demi-hauteur, demi-longueur du corps), tilt, jambe, hr (rayon de tête), cou (longueur),
// couAv, coS, c c2 cAiles cTete cQueue cCou cPattes cBec cBavoir cCap cJoue cMasque cDisque cOeil cCulotte, bec, queue, ailes ("pliees"|"ouvertes"),
// aigrettes, huppe, taches, barres, duvet (touffes), poitrine (jabot rond), palmes (pattes d'oie), blush (joues roses), cLueur (couvertures qui brillent)…
// ---------------------------------------------------------------------------------------------
// Codeur 373 : un regard doux (blanc, iris brun, pupille, gros et petit reflets) en sphères à peu de facettes (le même nombre de triangles que l'ancienne bille noire + reflet)
let _GEO_REGARD_A = null;
function regardDouxA(g, x, y, z, r, s, T, cIris) {
  const geo = _GEO_REGARD_A || (_GEO_REGARD_A = (() => { const q = new THREE.SphereGeometry(1, 9, 7); q.userData.partage = true; return q; })());
  const add = (rr, c, px, py, pz, sx, sy, sz, br) => { const m = _m(geo, c, br); m.scale.set(rr * sx, rr * sy, rr * sz); m.position.set(px, py, pz); m.castShadow = false; g.add(m); return T(m); };
  add(r * 1.2, 0xfaf6ee, x, y, z, 1, 1.05, 0.7);
  add(r * 0.95, cIris ?? 0x4a2c16, x + s * r * 0.05, y, z + r * 0.28, 1, 1.05, 0.8, true);
  add(r * 0.5, 0x0e0b09, x + s * r * 0.06, y - r * 0.02, z + r * 0.55, 1, 1.05, 0.6, true);
  add(r * 0.3, 0xffffff, x + s * r * 0.28, y + r * 0.35, z + r * 0.86, 1, 1, 1);
  add(r * 0.13, 0xffffff, x - s * r * 0.3, y - r * 0.3, z + r * 0.86, 1, 1, 1);
}
function oiseauA(o, grand, stade) {
  const g = new THREE.Group();
  const K = o.K ?? 1, a = o.tilt ?? 0.3, ca = Math.cos(a), sa = Math.sin(a);
  const bw = (o.bw ?? 0.45) * K, bh = (o.bh ?? 0.45) * K, bl = (o.bl ?? 0.62) * K, J = (o.jambe ?? 0.2) * K, hr = (o.hr ?? 0.3) * K;
  const c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cT = o.cTete ?? c, cQ = o.cQueue ?? cA, cP = o.cPattes ?? C.orange, cB = o.cBec ?? C.orange;
  const yb = J + bh * 0.9 + sa * bl * 0.35;
  const P = (y, z) => [yb + y * ca + z * sa, -y * sa + z * ca];          // un point (y, z) dans le repère du corps -> le monde
  const W = (x, y, z) => [x, yb + y * ca + z * sa, -y * sa + z * ca];    // un point (x, y, z) du repère du corps -> le monde
  const Wd = (x, y, z) => [x, y * ca + z * sa, -y * sa + z * ca];        // une direction du repère du corps -> le monde
  const rot = (m, rz = 0, ry = 0) => { m.rotation.set(-a, ry, rz); return m; };
  const T = m => tg(m, "tete");
  // ----- le corps, le ventre clair, le bavoir, la poitrine bombée
  rot(boule(g, 1, c, 0, yb, 0, bw, bh, bl));
  { const [y, z] = P(-bh * 0.3, bl * 0.2); rot(boule(g, 1, c2, 0, y, z, bw * (o.ventreK ?? 0.92), bh * 0.82, bl * 0.84)); }
  if (o.poitrine) { const k = o.poitrine, [y, z] = P(-bh * 0.02, bl * 0.58); rot(boule(g, 1, o.cPoitrine ?? c2, 0, y, z, bw * 0.78 * k, bh * 0.74 * k, bl * 0.46 * k)); }
  if (o.cBavoir) { const [y, z] = P(bh * 0.12, bl * 0.7); rot(boule(g, 1, o.cBavoir, 0, y, z, bw * 0.66 * (o.bavoirK ?? 1), bh * 0.56 * (o.bavoirK ?? 1), bl * 0.4)); }
  // ----- les marques sur la peau : taches / stries sur le dos (f "d") ou la poitrine (f "p")
  const marques = (m) => {
    if (!m) return;
    for (const mm of (Array.isArray(m) ? m : [m])) {
      const n = mm.n ?? 10, f = mm.f ?? "d", r = (mm.r ?? 0.05) * K;
      for (let i = 0; i < n; i++) {
        const u = (((i * 0.618) % 1) * 2 - 1) * (mm.ecart ?? 0.78), w = ((i + 0.5) / n * 2 - 1) * (mm.long ?? 0.8) + (mm.dec ?? 0);
        let lx, ly, lz;
        if (f === "d") { lx = u * bw; lz = w * bl; ly = bh * Math.sqrt(Math.max(0.03, 1 - u * u - w * w)); }
        else { const v = ((i + 0.5) / n * 2 - 1) * (mm.long ?? 0.7) + (mm.dec ?? -0.1); lx = u * bw; ly = v * bh; lz = bl * Math.sqrt(Math.max(0.03, 1 - u * u - v * v)); }
        const [y, z] = P(ly, lz);
        const e = mm.forme === "trait" ? (f === "d" ? [r * 0.7, r * 0.7, r * 2.1] : [r * 2.2, r * 0.6, r * 0.7]) : [r, r, r];
        rot(boule(g, 1, mm.col, lx, y, z, e[0], f === "d" ? e[1] * 0.5 : e[1], f === "d" ? e[2] : e[2] * 0.5));
      }
    }
  };
  marques(o.taches);
  // ----- le duvet des poussins : de petites touffes pointues, couchées vers l'arrière
  if (o.duvet) for (let i = 0; i < (o.nDuvet ?? 30); i++) {
    const n = o.nDuvet ?? 30, u = (i + 0.5) / n, ph = i * 2.4, b = Math.acos(1 - 1.7 * u);
    const sx = Math.cos(ph) * Math.sin(b), sy = Math.cos(b), sz = Math.sin(ph) * Math.sin(b);
    const p = W(sx * bw * 0.96, sy * bh * 0.96, sz * bl * 0.96), d = Wd(sx * 0.3, sy * 0.3 + 0.1, sz * 0.3 - 0.9);
    plume(g, i % 3 === 0 ? (o.duvet2 ?? o.duvet) : o.duvet, p, d, [p[0] - W(0, 0, 0)[0], p[1] - yb, p[2]], (o.duvetL ?? 0.1) * K * 1.9, 0.065 * K, 0.05 * K, null, false);
  }
  // ----- les pattes (et la culotte de plumes)
  const zp = 0.04 * K + sa * bl * 0.25;
  for (const s of [-1, 1]) {
    const x = s * bw * (o.ecartPattes ?? 0.42), nom = "patte" + cote(s), ep = (o.epPattes ?? 1) * K;
    if (J > 0.3 * K) {                                                                    // patte haute : cuisse, genou (vers l'arrière), tibia
      const kn = [x, J * 0.62, zp - 0.09 * K];
      tg(lien(g, [x, J + bh * 0.5, zp], kn, 0.05 * ep, 0.04 * ep, cP, 6), nom);
      tg(boule(g, 0.05 * ep, cP, ...kn), nom);
      tg(lien(g, kn, [x, 0.03 * K, zp + 0.04 * K], 0.032 * ep, 0.026 * ep, cP, 6), nom);
    } else tg(lien(g, [x, J + bh * 0.5, zp], [x, 0.03 * K, zp + 0.05 * K], 0.05 * ep, 0.035 * ep, cP, 6), nom);
    const long = (o.orteil ?? 0.17) * K;
    if (o.palmes) {                                                                       // patte palmée : un éventail aplati
      const m = tg(pic(g, 0.17 * K, 0.27 * K, cP, x, 0.02 * K, zp + 0.3 * K, 0, 0, -1, 3), nom); m.scale.set(1, 1, 0.12);
      for (const ang of [-0.5, 0, 0.5]) tg(pic(g, 0.022 * K, long * 1.4, o.cOrteil ?? cP, x, 0.03 * K, zp + 0.05 * K, Math.sin(ang), 0, Math.cos(ang), 5), nom);
    } else {
      for (const ang of [-0.45, 0, 0.45]) tg(pic(g, 0.032 * K, long, cP, x, 0.03 * K, zp + 0.05 * K, Math.sin(ang), 0, Math.cos(ang), 5), nom);
      tg(pic(g, 0.028 * K, long * 0.7, cP, x, 0.03 * K, zp + 0.04 * K, 0, 0, -1, 5), nom);
    }
    if (o.cCulotte) tg(boule(g, 1, o.cCulotte, x, J + bh * 0.62, zp, bw * 0.32, bh * 0.55, bl * 0.4), nom);
  }
  // ----- la tête (et le cou)
  const [y0, z0] = P(bh * 0.55 + hr * 0.5, bl * 0.6 + hr * 0.3);
  const cou = (o.cou ?? 0) * K;
  const hy = y0 + cou, hz = z0 + cou * (o.couAv ?? 0.18) + (o.hAv ?? 0) * K;
  if (cou > 0) {
    const [by, bz] = P(bh * 0.35, bl * 0.55), n = 6, pt = u => [0, by + (hy - by) * u, bz + (hz - bz) * u + (o.coS ?? 0) * K * Math.sin(u * PI * 1.6) * (1 - 0.3 * u)];
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, r0 = hr * (o.coR ?? 0.85) * (1 - 0.4 * u0), r1 = hr * (o.coR ?? 0.85) * (1 - 0.4 * u1);
      lien(g, pt(u0), pt(u1), r0, r1, o.cCou ?? cT, 12); boule(g, r1, o.cCou ?? cT, ...pt(u1));
    }
    boule(g, hr * 0.85, o.cCou ?? cT, ...pt(0));
  } else { const [ny, nz] = P(bh * 0.55, bl * 0.5); boule(g, hr * 1.05, o.cCou ?? cT, 0, ny, nz, 1, 0.9, 1); }
  T(boule(g, hr, cT, 0, hy, hz, 1, 0.97, 1.04));
  if (o.cCap) T(boule(g, hr, o.cCap, 0, hy + hr * 0.3, hz - hr * 0.05, 1.04, 0.7, 1.06));
  if (o.cJoue) for (const s of [-1, 1]) T(boule(g, hr * 0.5, o.cJoue, s * hr * 0.62, hy - hr * 0.2, hz + hr * 0.4, 0.55, 0.85, 0.75));
  if (o.cMasque) for (const s of [-1, 1]) T(boule(g, hr * 0.5, o.cMasque, s * hr * 0.82, hy + hr * 0.08, hz + hr * 0.18, 0.28, 0.4, 1.0));
  if (o.blush) for (const s of [-1, 1]) T(boule(g, hr * 0.2, o.blush, s * hr * 0.74, hy - hr * 0.22, hz + hr * 0.52, 1, 0.7, 0.4));
  if (o.cDisque) {
    for (const s of [-1, 1]) {
      T(boule(g, hr * 0.7, o.cRebord ?? o.cDisque, s * hr * 0.4, hy + hr * 0.02, hz + hr * 0.38, 1.0, 1.1, 0.5));
      T(boule(g, hr * 0.62, o.cDisque, s * hr * 0.4, hy + hr * 0.02, hz + hr * 0.44, 1.0, 1.1, 0.5));
    }
  }
  // les yeux
  { const er = hr * (o.grosYeux ? 0.27 : 0.17), ex = hr * (o.cDisque ? 0.4 : 0.52), ey = hy + hr * 0.12, ez = hz + hr * (o.cDisque ? 0.86 : 0.8);
    for (const s of [-1, 1]) {
      if (o.cOeil) { { const m = T(boule(g, er * 1.15, o.cOeil, s * ex, ey, ez, 1, 1, 0.9, true)); if (o.oeilLueur) m.material = matLueur(o.cOeil, o.oeilLueur); } T(boule(g, er * 0.62, 0x101014, s * ex, ey, ez + er * 0.5)); T(boule(g, er * 0.25, 0xffffff, s * ex + er * 0.3, ey + er * 0.35, ez + er * 0.95)); }
      else regardDouxA(g, s * ex, ey, ez, er, s, T);   // Codeur 373 : un vrai regard (blanc, iris, pupille, 2 reflets) à la place de la bille noire
    }
  }
  // le bec
  { const bz = hz + hr * 0.9, by = hy - hr * 0.12, t = o.bec ?? "court";
    if (t === "court") T(pic(g, hr * 0.27, hr * 0.7, cB, 0, by, bz - hr * 0.1, 0, -0.14, 1, 6));
    else if (t === "conique") { T(pic(g, hr * 0.38, hr * 0.62, cB, 0, by, bz - hr * 0.1, 0, -0.1, 1, 8)); T(pic(g, hr * 0.3, hr * 0.5, o.cBec2 ?? cB, 0, by - hr * 0.1, bz - hr * 0.1, 0, 0.12, 1, 8)); }
    else if (t === "fin") T(pic(g, hr * 0.14, hr * 1.1, cB, 0, by, bz - hr * 0.1, 0, -0.08, 1, 6));
    else if (t === "large") { const m = T(pic(g, hr * 0.42, hr * 0.6, cB, 0, by - hr * 0.02, bz - hr * 0.15, 0, -0.1, 1, 6)); m.scale.set(1.5, 1, 0.5); }
    else if (t === "crochu") { T(pic(g, hr * 0.3, hr * 0.8, cB, 0, by, bz - hr * 0.1, 0, -0.1, 1, 7)); T(pic(g, hr * 0.2, hr * 0.38, cB, 0, by - hr * 0.1, bz + hr * 0.62, 0, -1, 0.55, 6)); }
    else if (t === "hibou") { T(pic(g, hr * 0.16, hr * 0.4, cB, 0, hy - hr * 0.18, bz - hr * 0.1, 0, -0.7, 1, 6)); }
    else if (t === "grue") { T(pic(g, hr * 0.2, hr * (o.becL ?? 2.0), cB, 0, by, bz - hr * 0.1, 0, -0.1, 1, 6)); }
    else if (t === "spatule") {                                                         // le bec large et plat du petit oison
      const m = T(pic(g, hr * 0.36, hr * 0.8, cB, 0, by - hr * 0.02, bz - hr * 0.15, 0, -0.12, 1, 8)); m.scale.set(1.35, 1, 0.55);
      T(boule(g, hr * 0.1, o.cOnglet ?? C.blanc, 0, by - hr * 0.07, bz + hr * 0.62, 1.2, 0.7, 0.9));
    }
    else if (t === "oie") { const m = T(pic(g, hr * 0.4, hr * 1.0, cB, 0, by - hr * 0.04, bz - hr * 0.2, 0, -0.2, 1, 7)); m.scale.set(1.15, 1, 0.8); T(boule(g, hr * 0.12, o.cOnglet ?? C.blanc, 0, by - hr * 0.2, bz + hr * 0.78, 1.1, 0.8, 0.9)); }
    else if (t === "pelican") {
      // le bec : une longue mandibule plate, et SOUS elle la grande poche qui pend (bien visible, d'une autre couleur)
      const L = (o.becL ?? 2.5) * hr, pk = o.poche ?? 1;
      const m = T(pic(g, hr * 0.3, L, cB, 0, by + hr * 0.1, bz - hr * 0.2, 0, -0.06, 1, 6)); m.scale.set(1.2, 1, 0.55);
      T(pic(g, hr * 0.15, hr * 0.5, o.cOnglet ?? C.orange, 0, by + hr * 0.06, bz + L * 0.88, 0, -0.9, 0.5, 5));
      const pz = bz - hr * 0.05 + L * 0.46;
      T(boule(g, hr * 0.5, o.cPoche ?? cB, 0, by - hr * 0.3 - hr * 0.2 * pk, pz, 0.95 * pk, 0.55 + 0.45 * pk, L / (hr * 0.5) * 0.46));
      T(boule(g, hr * 0.5, o.cPoche ?? cB, 0, by - hr * 0.05, bz + L * 0.78, 0.55, 0.45, L / (hr * 0.5) * 0.22));
      T(boule(g, hr * 0.5, o.cBordPoche ?? o.cBec ?? cB, 0, by - hr * 0.3 - hr * 0.78 * pk, pz, 0.25, 0.1, L / (hr * 0.5) * 0.36));   // le bord de la poche
    }
  }
  if (o.aigrettes) for (const s of [-1, 1]) T(pic(g, hr * 0.22, hr * 0.95 * (o.aigK ?? 1), o.cAig ?? c, s * hr * 0.55, hy + hr * 0.72, hz - hr * 0.15, s * 0.4, 1, -0.25, 5));
  if (o.huppe) for (let i = 0; i < (o.nHuppe ?? 4); i++) T(pic(g, hr * 0.13, hr * (0.75 - i * 0.07) * (o.huppeK ?? 1), o.huppe, 0, hy + hr * (0.82 - i * 0.12), hz - hr * (0.1 + i * 0.22), 0, 1, -0.8 - i * 0.12, 5));
  if (o.toupet) for (let i = 0; i < 3; i++) T(pic(g, hr * 0.15, hr * (0.4 - i * 0.05), o.toupet, (i - 1) * hr * 0.16, hy + hr * 0.9, hz + hr * 0.1 - i % 2 * hr * 0.1, (i - 1) * 0.3, 1, 0.1 - i * 0.1, 4));   // les trois mèches du poussin
  if (o.meche) for (let i = 0; i < 4; i++) T(boule(g, hr * 0.12, o.meche, (i - 1.5) * hr * 0.2, hy + hr * 0.92, hz + hr * 0.05 - Math.abs(i - 1.5) * hr * 0.1));
  if (o.cNuque) T(boule(g, hr * 0.6, o.cNuque, 0, hy + hr * 0.05, hz - hr * 0.55, 1.05, 0.95, 0.7));
  if (o.collier) { const [ny, nz] = P(bh * 0.5, bl * 0.5); boule(g, hr * 1.08, o.collier, 0, ny + cou * 0.35, nz + cou * 0.05, 1.0, 0.45, 1.0, true); }
  // ----- la queue : des plumes en éventail ; fork = plumes extérieures plus longues (queue fourchue) ; up = queue relevée
  { const q = o.queue ?? { n: 3, spread: 0.14, tl: 0.4 }, n = q.n ?? 3, tl = (q.tl ?? 0.4) * K, fk = q.fork ?? 0, lw = (q.lw ?? 0.1) * K, half = (n - 1) / 2 || 1, up = q.up ?? 0;
    const base = W(0, bh * 0.05, -bl * 0.9), hy3 = Wd(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const t = i - (n - 1) / 2, yaw = t * (q.spread ?? 0.14), lf = 1 - fk * 0.5 + fk * Math.abs(t) / half, L = tl * lf;
      const d = Wd(-Math.sin(yaw) * Math.cos(up), Math.sin(up), -Math.cos(yaw) * Math.cos(up));
      const col = q.bande && Math.abs(t) < 0.6 ? q.bande : (i % 2 && q.c2) ? q.c2 : cQ;
      tg(plume(g, col, base, d, hy3, L, lw, 0.03 * K, null, q.pointu), "queue");
      if (q.bout) { const b2 = [base[0] + d[0] * (L - 0.17 * K), base[1] + d[1] * (L - 0.17 * K), base[2] + d[2] * (L - 0.17 * K)]; tg(plume(g, q.bout, b2, d, hy3, 0.17 * K, lw * 0.92, 0.034 * K, null, false, q.lueur), "queue"); }
    }
  }
  // ----- les ailes : repliées sur les flancs (plume par plume), ou déployées
  const [sy, sz] = P(bh * 0.5, bl * 0.1);
  const cPr = o.cPrim ?? cA, cCo = o.cCouv ?? cA, wk = o.wlK ?? 1;
  if (o.ailes === "ouvertes") {
    const lev = o.lev ?? 0.3, sw = o.sw ?? 0.5, wl = (o.wl ?? 1.1) * K, wd = (o.wd ?? 0.8) * K;
    for (const s of [-1, 1]) {
      const nom = "aile" + cote(s), sh = [s * bw * 0.7, sy, sz];
      const u = [s * Math.cos(lev) * Math.cos(sw), Math.sin(lev), -Math.cos(lev) * Math.sin(sw)];
      let b = [0, 0, -1]; { const dp = b[0] * u[0] + b[1] * u[1] + b[2] * u[2]; b = [b[0] - dp * u[0], b[1] - dp * u[1], b[2] - dp * u[2]]; const l = Math.hypot(...b); b = b.map(v => v / l); }
      const nrm = [u[1] * b[2] - u[2] * b[1], u[2] * b[0] - u[0] * b[2], u[0] * b[1] - u[1] * b[0]].map(v => v * s);
      const at = (k, ch = 0, up2 = 0) => [sh[0] + u[0] * wl * k + b[0] * ch + nrm[0] * up2, sh[1] + u[1] * wl * k + b[1] * ch + nrm[1] * up2, sh[2] + u[2] * wl * k + b[2] * ch + nrm[2] * up2];
      const mix = (v, w, f) => [v[0] * (1 - f) + w[0] * f, v[1] * (1 - f) + w[1] * f, v[2] * (1 - f) + w[2] * f];
      // le bras (l'os de l'aile), recouvert de plumes
      const poignet = at(0.58);
      tg(lien(g, sh, poignet, 0.07 * K, 0.05 * K, cA, 7), nom);
      tg(boule(g, 0.075 * K, cCo, ...poignet), nom);
      // les secondaires : une rangée de plumes rondes, de l'épaule au poignet
      const nS = o.nSec ?? 6;
      for (let i = 0; i < nS; i++) {
        const f = (i + 0.4) / nS, st = at(0.06 + 0.5 * f, 0, 0), L = wd * (0.8 + 0.1 * Math.sin(f * 3.1)), dd = mix(b, u, 0.07 - 0.12 * f);
        plume(g, i % 2 ? (o.cSec2 ?? cA) : cA, st, dd, nrm, L, wl * 0.5 / nS * 0.95 + 0.03 * K, 0.022 * K, nom, false);
      }
      // les couvertures : deux rangées de plumes courtes qui cachent la base des plumes longues
      for (let r = 0; r < 2; r++) {
        const nC = r ? 5 : 6, lu = r === 0 && o.cLueur ? 0.45 : 0;
        for (let i = 0; i < nC; i++) {
          const f = (i + 0.5) / nC, st = at(0.05 + 0.5 * f, r ? -wd * 0.05 : wd * 0.13, 0.028 * K * (r + 1)), L = wd * (r ? 0.55 : 0.36);
          plume(g, lu ? o.cLueur : (r ? (o.cBarre ?? cCo) : cCo), st, mix(b, u, 0.05), nrm, L, wl * 0.5 / nC * 0.95 + 0.03 * K, 0.022 * K, nom, false, lu);
        }
      }
      // les primaires : des « doigts » de plumes séparés, qui s'écartent en éventail au bout de l'aile
      const nP = o.nPrim ?? 6;
      for (let i = 0; i < nP; i++) {
        const f = i / Math.max(1, nP - 1), phi = 0.1 + f * 0.8, k0 = 0.98 - f * 0.48;
        const dd = [u[0] * Math.cos(phi) + b[0] * Math.sin(phi), u[1] * Math.cos(phi) + b[1] * Math.sin(phi) + 0.05, u[2] * Math.cos(phi) + b[2] * Math.sin(phi)];
        const L = wl * 0.26 * (1 - f * 0.3) + wd * 0.42, st = at(k0, 0, 0);
        plume(g, i % 2 ? (o.cPrim2 ?? cPr) : cPr, st, dd, nrm, L, Math.max(0.05 * K, wd * 0.15), 0.02 * K, nom, true);
      }
      if (o.cBordAile) plume(g, o.cBordAile, at(0.62, wd * 0.5, 0.0), mix(b, u, 0.5), nrm, wl * 0.18, 0.03 * K, 0.02 * K, nom, true, o.bordLueur ? 0.5 : 0);
    }
  } else {
    const nC = o.nCouv ?? 3, eK = o.ewK ?? 1;
    for (const s of [-1, 1]) {
      const nom = "aile" + cote(s), up = Wd(s, 0, 0);
      const fx = (y, z, off) => s * (bw * Math.sqrt(Math.max(0.1, 1 - (y / bh) ** 2 - (z / bl) ** 2)) + off * K);
      // l'épaule, arrondie
      { const y = bh * 0.42, z = bl * 0.28, [wy, wz] = P(y, z); rot(tg(boule(g, 1, o.cEpaule ?? cCo, fx(y, z, 0.03), wy, wz, 0.07 * K, bh * 0.38, bl * 0.3), nom), s * 0.08); }
      // les couvertures : deux rangées de petites plumes rondes, devant
      for (let r = 0; r < 2; r++) for (let i = 0; i < nC; i++) {
        const y = bh * (0.62 - r * 0.34), z = bl * (0.42 - i * 0.24 - r * 0.04), lu = r === 0 && o.cLueur && i < 2 ? 0.45 : 0;
        plume(g, lu ? o.cLueur : (r && o.cBarre ? o.cBarre : cCo), W(fx(y, z, 0.05 + r * 0.01), y, z), Wd(0, -0.14, -1), up, bl * (0.34 + 0.04 * i) * wk, bh * 0.24 * eK, 0.026 * K, nom, false, lu);
      }
      // les secondaires : quatre longues plumes rondes posées l'une sur l'autre
      for (let r = 0; r < 4; r++) {
        const y = bh * (0.54 - r * 0.21), z = bl * 0.22;
        plume(g, r % 2 && o.cSec2 ? o.cSec2 : cA, W(fx(y, z, 0.03), y, z), Wd(0, -0.05 - 0.02 * r, -1), up, bl * (0.84 - 0.05 * r) * wk, bh * 0.2 * eK, 0.024 * K, nom, false);
      }
      // les primaires : de longues plumes pointues, serrées, qui dépassent et croisent la queue
      const nP = o.nPrimF ?? 4;
      for (let r = 0; r < nP; r++) {
        const y = bh * (0.5 - r * 0.07), z = -bl * (0.02 + 0.06 * r);
        plume(g, r % 2 ? (o.cPrim2 ?? cPr) : cPr, W(fx(y, z, 0.0 - r * 0.004), y, z), Wd(-s * 0.05 * (r + 1) / nP - s * 0.04, -0.05 - 0.02 * r, -1), up, (bl * 0.62 + (o.pointeL ?? 0.4) * K * wk) * (1 - 0.06 * r), bh * 0.15 * eK, 0.022 * K, nom, true);
      }
      if (o.barres) for (let k = 0; k < (o.nBarres ?? 2); k++) { const y = bh * (0.52 - k * 0.2), z = -bl * (0.1 + k * 0.22); plume(g, o.barres, W(fx(y, z, 0.06), y, z), Wd(0, -0.02, -1), up, bl * 0.2, bh * 0.07, 0.014 * K, nom, false); }
    }
  }
  // ----- les touffes de plumes sur la patte pour le grand-duc, le jabot…
  if (o.jabot) { const [y, z] = P(-bh * 0.1, bl * 0.82); boule(g, 1, o.jabot, 0, y, z, bw * 0.55, bh * 0.45, bl * 0.2); }
  if (o.taches2) marques(o.taches2);
  if (o.cLueurPoitrine) { const [y, z] = P(bh * 0.1, bl * 0.9); lueur(g, 0.07 * K, o.cLueurPoitrine, 0, y, z, 1.2, 1.5, 0.5, 0.55); }
  // ----- les pivots pour l'animation
  const [qy, qz] = P(0, -bl * 0.85), piv = { tete: [0, hy - hr * 0.7, hz - hr * 0.6], queue: [0, qy, qz] };
  for (const s of [-1, 1]) { piv["aile" + cote(s)] = [s * bw * 0.7, sy, sz]; piv["patte" + cote(s)] = [s * bw * (o.ecartPattes ?? 0.42), J + bh * 0.5, zp]; }
  g.userData.piv = piv;
  marquerTete(g, hy, hz, hr, hy - hr * 0.8, hz - hr * 0.4, -1.1);
  return g;
}
FORMES.oiseauA = oiseauA;
ANIM.oiseauA = (o, grand, g) => ({ mode: "oiseau", p: g.userData.piv, vol: { amp: o.ailes === "ouvertes" ? 0.55 : 1.0, pend: o.ailes !== "ouvertes", vite: 11 }, c: () => null });

// ---------------------------------------------------------------------------------------------
// LA ROUSSETTE : chauve-souris frugivore, museau de renard, grandes oreilles, ailes en membrane (cape repliée, ou déployées)
// ---------------------------------------------------------------------------------------------
function roussette(o, grand, stade) {
  const g = new THREE.Group();
  const K = o.K ?? 1, c = o.c, c2 = o.c2 ?? c, cM = o.cMembrane ?? 0x8a5a3c, cT = o.cTete ?? c, yb = 0.95 * K;
  boule(g, 0.45 * K, c, 0, yb, 0, 0.9, 1.15, 0.85);
  boule(g, 0.4 * K, c2, 0, yb - 0.08 * K, 0.12 * K, 0.85, 1.0, 0.8);
  boule(g, 0.36 * K, o.cCol ?? c, 0, yb + 0.5 * K, 0.1 * K, 1.25, 0.7, 1.05);                    // le manteau autour du cou
  if (o.cCol2) boule(g, 0.3 * K, o.cCol2, 0, yb + 0.58 * K, 0.18 * K, 1.2, 0.55, 1.0);
  if (o.cCol2) for (let i = 0; i < 5; i++) lueur(g, 0.05 * K, o.cCol2, (i - 2) * 0.12 * K, yb + 0.74 * K - Math.abs(i - 2) * 0.03 * K, 0.04 * K - Math.abs(i - 2) * 0.03 * K, 1, 0.8, 1.2, 0.35);   // le col doré brille doucement
  const T = m => tg(m, "tete"), hy = yb + 0.82 * K, hz = 0.22 * K;
  T(boule(g, 0.3 * K, cT, 0, hy, hz, 1, 0.95, 1));
  T(boule(g, 0.16 * K, o.cMuseau ?? c2, 0, hy - 0.1 * K, hz + 0.3 * K, 1, 0.85, 1.3));
  T(boule(g, 0.05 * K, 0x1a1a1e, 0, hy - 0.06 * K, hz + 0.48 * K, 1.1, 0.8, 0.9, true));
  for (const s of [-1, 1]) {
    const eh = (o.oreilleK ?? 1) * 0.5 * K;
    T(pic(g, 0.13 * K, eh, c, s * 0.2 * K, hy + 0.2 * K, hz - 0.05 * K, s * 0.35, 1, -0.2, 7));
    T(pic(g, 0.085 * K, eh * 0.78, o.cOreille ?? 0xe8a89a, s * 0.2 * K, hy + 0.22 * K, hz + 0.02 * K, s * 0.35, 1, -0.2, 7));
    T(boule(g, 0.095 * K, 0x14161c, s * 0.14 * K, hy + 0.06 * K, hz + 0.24 * K, 1, 1, 0.9, true));
    T(boule(g, 0.032 * K, 0xffffff, s * 0.14 * K + 0.03 * K, hy + 0.1 * K, hz + 0.32 * K));
    if (o.blush) T(boule(g, 0.05 * K, o.blush, s * 0.2 * K, hy - 0.08 * K, hz + 0.3 * K, 1, 0.7, 0.5));
  }
  if (o.fruit) {                                                                                 // une baie rouge tenue contre le ventre
    boule(g, 0.17 * K, o.fruit, 0, yb - 0.3 * K, 0.5 * K, 1, 1, 1, true);
    pic(g, 0.03 * K, 0.16 * K, 0x3a8a3a, 0, yb - 0.17 * K, 0.5 * K, 0.3, 1, 0, 5);
    boule(g, 0.08 * K, 0x4aa04a, 0.06 * K, yb - 0.1 * K, 0.5 * K, 1.6, 0.3, 0.9);
  }
  for (const s of [-1, 1]) {
    const nom = "patte" + cote(s), x = s * 0.2 * K;
    tg(lien(g, [x, yb - 0.4 * K, 0.0], [x, 0.04 * K, 0.04 * K], 0.07 * K, 0.045 * K, c, 6), nom);
    for (const ang of [-0.5, 0, 0.5]) tg(pic(g, 0.03 * K, 0.14 * K, 0x4a3a30, x, 0.03 * K, 0.04 * K, Math.sin(ang), 0, Math.cos(ang), 5), nom);
  }
  const shy = yb + 0.38 * K;
  const V = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  for (const s of [-1, 1]) {
    const nom = "aile" + cote(s), cD = o.cDoigts ?? 0x5a3a28;
    if (!o.ouvert) {
      // la cape : le bras monte à l'épaule, trois doigts descendent en éventail et la membrane (en bandes qui se chevauchent) enveloppe le corps ;
      // le bord du bas forme trois festons, et l'aile gauche passe par-dessus l'aile droite sur la poitrine
      const S = [s * 0.3 * K, yb + 0.44 * K, 0.0], Wr = [s * 0.58 * K, yb + 0.5 * K, 0.26 * K];
      const Tp = [[s > 0 ? -0.14 * K : 0.06 * K, yb - 0.5 * K, (s > 0 ? 0.54 : 0.46) * K], [s * 0.46 * K, yb - 0.56 * K, 0.4 * K], [s * 0.7 * K, yb - 0.5 * K, 0.0]];
      tg(lien(g, S, Wr, 0.05 * K, 0.04 * K, c, 6), nom);
      tg(boule(g, 0.075 * K, c, ...Wr), nom);
      tg(pic(g, 0.03 * K, 0.17 * K, 0x2e2018, Wr[0], Wr[1] + 0.03 * K, Wr[2] + 0.01 * K, s * 0.2, 1, 0.4, 4), nom);                  // le pouce crochu
      for (let i = 0; i < 3; i++) tg(lien(g, Wr, Tp[i], 0.026 * K, 0.014 * K, cD, 5), nom);
      for (let i = 0; i < 2; i++) for (const f of [0.3, 0.52, 0.74, 0.94]) {
        const A = V(Wr, Tp[i], f), B = V(Wr, Tp[i + 1], f), M = V(A, B, 0.5), fd = V(Tp[i], Tp[i + 1], 0.5);
        const ay = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], ax = [fd[0] - Wr[0], fd[1] - Wr[1], fd[2] - Wr[2]];
        elli(g, (i + f * 4) % 2 < 1 ? cM : (o.cMembrane2 ?? cM), [M[0], M[1], M[2] + 0.025 * K], ay, ax, dist(A, B) * 0.57 + 0.02 * K, dist(Wr, fd) * 0.17 + 0.02 * K, 0.016 * K, nom);
      }
      for (let i = 0; i < 3; i++) tg(pic(g, 0.045 * K, 0.1 * K, i === 1 ? cM : (o.cMembrane2 ?? cM), Tp[i][0], Tp[i][1] + 0.05 * K, Tp[i][2], 0, -1, 0, 5), nom);   // les festons du bas
    } else {
      const sc = o.envergure ?? 1, W0 = [s * 0.95 * sc, 0.5 * K, 0.12 * K], sh = [s * 0.35 * K, shy - yb, 0.0];
      const R = [[s * 2.15 * sc, 0.2, 0.75], [s * 2.5 * sc, 0.05, 0.0], [s * 2.25 * sc, -0.12, -0.75], [s * 1.6 * sc, -0.3, -1.2], [s * 0.4, -0.45, -0.85]].map(r => [r[0] * K, r[1] * K, r[2] * K]);
      const P3 = (p) => [p[0], yb + p[1], p[2]];
      const Wp = P3(W0);
      tg(lien(g, [sh[0], yb + sh[1], 0], Wp, 0.07 * K, 0.045 * K, c, 6), nom);
      tg(boule(g, 0.1 * K, c, Wp[0], Wp[1], Wp[2]), nom);
      tg(pic(g, 0.03 * K, 0.2 * K, 0x2e2018, Wp[0], Wp[1] + 0.02 * K, Wp[2] + 0.04 * K, 0, 0.3, 1, 4), nom);        // le pouce crochu
      for (let i = 0; i < R.length; i++) { const tip = P3(R[i]); if (i < R.length - 1) tg(lien(g, Wp, tip, 0.03 * K, 0.014 * K, cD, 5), nom); }
      for (let j = 0; j < R.length - 1; j++) for (const f of [0.28, 0.5, 0.72, 0.95]) {
        const A = V(Wp, P3(R[j]), f), B = V(Wp, P3(R[j + 1]), f);
        const dx = B[0] - A[0], dz = B[2] - A[2], hl = Math.hypot(dx, dz) * 0.5 * 1.12 + 0.03 * K;
        const rr = Math.hypot(R[j][0], R[j][2]) * 0.22 + 0.06 * K;
        const m = tg(boule(g, 1, (j + f * 4) % 2 < 1 ? cM : (o.cMembrane2 ?? cM), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.01 * K, (A[2] + B[2]) / 2, hl, 0.018 * K, rr), nom);
        m.rotation.y = Math.atan2(-dz, dx);
        m.rotation.z = Math.atan2(B[1] - A[1], Math.abs(dx) + 0.001) * Math.sign(dx || 1);
      }
    }
  }
  const piv = { tete: [0, hy - 0.25 * K, hz - 0.15 * K] };
  for (const s of [-1, 1]) { piv["aile" + cote(s)] = [s * 0.35 * K, shy, 0]; piv["patte" + cote(s)] = [s * 0.2 * K, yb - 0.4 * K, 0]; }
  g.userData.piv = piv;
  marquerTete(g, hy, hz, 0.3 * K, hy - 0.2 * K, hz - 0.1, -1.0);
  return g;
}
FORMES.roussette = roussette;
ANIM.roussette = (o, grand, g) => ({ mode: "oiseau", p: g.userData.piv, vol: { amp: o.ouvert ? 0.5 : 0.9, pend: !o.ouvert, vite: 8 }, c: () => null });


// ---------------------------------------------------------------------------------------------
// LES TROIS ÂGES DU PAPILLON AZURÉ : chenille, chrysalide, papillon
// ---------------------------------------------------------------------------------------------
function chenilleA(o, grand, stade) {
  const g = new THREE.Group();
  const n = o.n ?? 7, rr = 0.26;
  for (let i = 0; i < n; i++) {
    const z = 0.8 - i * 0.26, nom = "seg" + i, r = i === 0 ? 0.31 : rr * (1 - 0.03 * i) , y = 0.3 + (i === 0 ? 0.1 : (i % 2 ? 0 : 0.02));
    tg(boule(g, r, i % 2 ? o.c : (o.c2 ?? o.c), 0, y, z, 1, 1, 1.12), nom);
    if (i > 0) {
      tg(boule(g, r * 0.5, o.cLigne ?? C.jaune, 0, y + r * 0.82, z, 1, 0.55, 1.0), nom);                            // la ligne claire du dos
      for (const s of [-1, 1]) {
        tg(lueur(g, 0.055, o.cTache ?? 0x4aa0f0, s * r * 0.9, y + 0.02, z + 0.02, 1, 1, 0.8, 0.45), nom);               // les points bleus des flancs
        tg(boule(g, 0.05, 0x2a2a2e, s * r * 0.5, y - r * 0.85, z, 1, 1, 1), nom);                                  // les petits pieds
      }
      for (const s of [-1, 1]) tg(pic(g, 0.03, 0.15, o.cPoil ?? 0xe8f0c8, s * r * 0.55, y + r * 0.8, z, s * 0.4, 1, 0.1, 4), nom);
    }
  }
  const T = (m) => tg(m, "seg0"), y0 = 0.4, z0 = 0.8;
  for (const s of [-1, 1]) {
    T(boule(g, 0.11, 0xffffff, s * 0.17, y0 + 0.05, z0 + 0.25));
    T(boule(g, 0.075, 0x14161c, s * 0.17, y0 + 0.05, z0 + 0.33, 1, 1, 0.8, true));
    T(boule(g, 0.026, 0xffffff, s * 0.17 + 0.02, y0 + 0.08, z0 + 0.39));
    T(lien(g, [s * 0.1, y0 + 0.27, z0 + 0.1], [s * 0.2, y0 + 0.5, z0 + 0.22], 0.02, 0.012, 0x2a2a2e, 5));
    T(boule(g, 0.035, o.cTache ?? 0x4aa0f0, s * 0.2, y0 + 0.5, z0 + 0.22));
    T(boule(g, 0.06, o.cJoue ?? 0xf4a0a0, s * 0.24, y0 - 0.05, z0 + 0.22, 1, 0.7, 0.4));
  }
  T(boule(g, 0.045, 0x3a2a2a, 0, y0 - 0.1, z0 + 0.3, 1.5, 0.8, 0.8));
  if (o.touffes) for (let i = 1; i < n; i++) { const z = 0.8 - i * 0.26; tg(pic(g, 0.06, 0.2, o.touffes, 0, 0.3 + 0.2, z, 0, 1, -0.2, 5), "seg" + i); }
  g.userData.nseg = n;
  return g;
}
FORMES.chenilleA = chenilleA;
ANIM.chenilleA = (o, grand, g) => { const p = {}, n = g.userData.nseg; for (let i = 0; i < n; i++) p["seg" + i] = [0, 0.3, 0.8 - i * 0.26]; return { mode: "serpent", p, c: () => null }; };

function chrysalideA(o, grand, stade) {
  const g = new THREE.Group();
  // la feuille sur laquelle elle est posée, et une brindille
  const f = boule(g, 0.95, o.cFeuille ?? 0x5aa850, 0, 0.05, 0, 1.0, 0.07, 1.3);
  for (let i = 0; i < 3; i++) { const m = boule(g, 0.6, o.cFeuille2 ?? 0x7cc266, Math.sin(i * 2.1) * 0.5, 0.075, Math.cos(i * 2.1) * 0.5, 0.3, 0.05, 1.1); m.rotation.y = i * 2.1; }
  const c = o.c, H = 1.5, n = 12;
  // la chrysalide : un fuseau lisse, tout rond en bas, la pointe en haut ; légèrement penchée en arrière
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, prof = Math.pow(Math.sin(PI * Math.pow(u, 0.8)), 0.62), r = 0.46 * prof + 0.04;
    boule(g, r, i % 3 === 1 ? (o.cBande ?? c) : c, 0, 0.16 + H * u, -0.1 * u * u, 1, 0.62, 1);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {                                                           // le dessin de l'aile sur le côté, et les points d'or
    const u = 0.22 + i * 0.17, prof = Math.pow(Math.sin(PI * Math.pow(u, 0.8)), 0.62), r = 0.46 * prof + 0.04;
    lueur(g, 0.07, o.cOr ?? 0xf0c850, s * r * 0.93, 0.16 + H * u, 0.12 - 0.1 * u * u + r * 0.2, 1, 1, 1, 0.5);
  }
  for (const s of [-1, 1]) { const m = boule(g, 1, o.cAile ?? 0x7cc0f4, s * 0.31, 0.16 + H * 0.42, 0.18, 0.06, 0.4, 0.26); m.rotation.y = -s * 0.5; }
  boule(g, 1, o.c2 ?? 0xb0e48c, 0, 0.16 + H * 0.45, 0.2, 0.2, 0.52, 0.2);                                           // le ventre clair, devant
  for (const s of [-1, 1]) { boule(g, 0.06, 0x14161c, s * 0.15, 0.16 + H * 0.2, 0.34, 1.5, 0.4, 0.5); boule(g, 0.03, 0xf4a0a0, s * 0.27, 0.16 + H * 0.14, 0.3, 1, 0.7, 0.5); }   // deux yeux clos, deux joues roses
  pointe(g, 0.07, 0.3, c, 0, 0.16 + H + 0.07, -0.1, -0.1, 0, 0, 6);
  tube(g, 0.012, 0.012, 0.5, 0xf2eee0, 0.0, 0.3, -0.3, 0.9, 0);                                                    // les fils de soie
  tube(g, 0.012, 0.012, 0.5, 0xf2eee0, 0.2, 0.3, -0.2, 0.9, 0.3);
  tube(g, 0.012, 0.012, 0.5, 0xf2eee0, -0.2, 0.3, -0.2, 0.9, -0.3);
  return g;
}
FORMES.chrysalideA = chrysalideA;
ANIM.chrysalideA = () => ({ mode: "insecte", p: {}, vol: null, c: () => null });

const _ev = new THREE.Vector3(), _ee = new THREE.Euler();
function papillonA(o, grand, stade) {
  const g = new THREE.Group();
  const cB = o.cBord ?? 0x1c1e2e, y = 1.0;
  boule(g, 0.1, o.cCorps ?? 0x2a3040, 0, y - 0.05, -0.25, 0.9, 0.9, 3.4);
  boule(g, 0.17, o.cDuvet ?? 0x6a9ad0, 0, y, 0.3, 1, 1, 1.15);
  tg(boule(g, 0.15, o.cCorps ?? 0x2a3040, 0, y + 0.03, 0.58), "tete");
  for (const s of [-1, 1]) {
    tg(boule(g, 0.07, 0x14161c, s * 0.11, y + 0.07, 0.68, 1, 1, 0.9, true), "tete");
    tg(boule(g, 0.022, 0xffffff, s * 0.11 + 0.02, y + 0.1, 0.73), "tete");
    tg(lien(g, [s * 0.05, y + 0.13, 0.66], [s * 0.3, y + 0.55, 0.9], 0.012, 0.009, 0x1c1e2e, 4), "tete");
    tg(boule(g, 0.034, 0xf0e8d0, s * 0.3, y + 0.55, 0.9, 1, 1, 1.5), "tete");
    for (const z of [0.2, 0.34, 0.46]) tube(g, 0.012, 0.012, 0.3, 0x2a2a30, s * 0.1, y - 0.2, z, 0, s * 0.5);
  }
  const wp = (ctr, eu, lx, lz) => { _ev.set(lx, 0, lz).applyEuler(_ee.set(eu[0], eu[1], eu[2])); return [ctr[0] + _ev.x, ctr[1] + _ev.y, ctr[2] + _ev.z]; };
  for (const s of [-1, 1]) {
    const nom = "aile" + cote(s), K = o.K ?? 1;
    // grande aile (avant) puis petite aile (arrière) : le bord noir dessous, le bleu au-dessus, les taches
    const ails = [{ ctr: [s * 0.78 * K, y + 0.18, 0.2], r: [0.9 * K, 0.035, 0.62 * K], eu: [0, -s * 0.2, s * 0.32] }, { ctr: [s * 0.58 * K, y + 0.14, -0.42], r: [0.62 * K, 0.035, 0.5 * K], eu: [0, s * 0.5, s * 0.28] }];
    ails.forEach((A, k) => {
      let m = tg(boule(g, 1, cB, A.ctr[0], A.ctr[1] - 0.012, A.ctr[2], A.r[0] * 1.07, A.r[1], A.r[2] * 1.09), nom); m.rotation.set(A.eu[0], A.eu[1], A.eu[2]);
      m = tg(boule(g, 1, k ? (o.cBleu2 ?? o.cBleu ?? 0x4a8cf0) : (o.cBleu ?? 0x4a8cf0), A.ctr[0], A.ctr[1], A.ctr[2], A.r[0], A.r[1], A.r[2]), nom); m.rotation.set(A.eu[0], A.eu[1], A.eu[2]);
      { const q0 = wp(A.ctr, A.eu, s * -A.r[0] * 0.2, 0.0); m = tg(lueur(g, 1, o.cClair ?? 0xa8d0ff, q0[0], q0[1] + 0.02, q0[2], A.r[0] * 0.55, 0.02, A.r[2] * 0.5, 0.3), nom); m.rotation.set(A.eu[0], A.eu[1], A.eu[2]); }   // reflet plus clair près du corps
      const nP = k ? 5 : 6;
      for (let i = 0; i < nP; i++) {
        const t = (i + 0.5) / nP, lx = s * A.r[0] * (0.2 + 0.7 * t), lz = -A.r[2] * 0.8 * Math.sqrt(Math.max(0.05, 1 - ((lx / A.r[0]) ** 2)));
        const p = wp(A.ctr, A.eu, lx, lz * (k ? 1 : -1 * 0 + 1));
        tg(boule(g, 0.05, o.cPoints ?? 0x14161c, p[0], p[1] + 0.03, p[2], 1, 0.35, 1), nom);
        const q = wp(A.ctr, A.eu, lx * 1.0, lz * 1.0 + (lz < 0 ? -0.1 : 0.1));
        tg(boule(g, 0.045, i % 2 ? (o.cFrange ?? 0xf8f8f8) : (o.cFrange ?? 0xf8f8f8), q[0], q[1] + 0.02, q[2], 1, 0.3, 1), nom);
        if (k && o.cOrange && i % 2 === 0) tg(boule(g, 0.04, o.cOrange, p[0], p[1] + 0.034, p[2] + (lz < 0 ? 0.1 : -0.1), 1, 0.3, 1), nom);
      }
    });
  }
  g.userData.piv = { tete: [0, y, 0.45], aileG: [0.1, y + 0.05, 0.05], aileD: [-0.1, y + 0.05, 0.05] };
  return g;
}
FORMES.papillonA = papillonA;
ANIM.papillonA = (o, grand, g) => ({ mode: "insecte", p: g.userData.piv, vol: { amp: 0.7, pend: false, vite: 8 }, c: () => null });

// ---------------------------------------------------------------------------------------------
// LE BOURDON : gros corps tout rond et duveteux, bandes, petites ailes, paniers à pollen
// ---------------------------------------------------------------------------------------------
function bourdon(o, grand, stade) {
  const g = new THREE.Group();
  const y = 0.88, c = o.c, bandes = o.bandes ?? [];
  boule(g, 0.5, c, 0, y, -0.22, 0.95, 0.9, 1.12);                                                                 // l'abdomen duveteux
  const rx = z => Math.sqrt(Math.max(0.02, 1 - (z / 0.56) ** 2));
  for (const b of bandes) { const k = rx(b.z + 0.22 - 0.0 * 0); boule(g, 0.5, b.col, 0, y, -0.22 + b.z, 0.97 * k * (b.k ?? 1), 0.92 * k * (b.k ?? 1), b.e ?? 0.16); }
  tg(boule(g, 0.24, o.cBout ?? C.blanc, 0, y - 0.02, -0.74, 1, 0.95, 1), "queue");                                // le bout clair
  for (let i = 0; i < (o.nDuvet ?? 22); i++) {                                                                      // les poils : de petites touffes couchées vers l'arrière
    const u = (i + 0.5) / (o.nDuvet ?? 22), ph = i * 2.4, b = Math.acos(1 - 1.8 * u), sx = Math.cos(ph) * Math.sin(b), sy = Math.cos(b), sz = Math.sin(ph) * Math.sin(b);
    plume(g, bandes.length && i % 5 === 0 ? bandes[i % bandes.length].col : (o.cPoil ?? c), [sx * 0.44, y + sy * 0.41, -0.22 + sz * 0.52], [sx * 0.3, sy * 0.3 + 0.1, sz * 0.3 - 0.9], [sx, sy, sz], 0.2, 0.075, 0.06, null, false);
  }
  boule(g, 0.34, o.cThorax ?? o.cDos ?? c, 0, y + 0.04, 0.32, 1, 0.95, 0.9);                                    // le thorax
  boule(g, 0.3, o.cCol ?? o.cThorax ?? c, 0, y + 0.1, 0.26, 1.05, 0.9, 0.5);
  const T = m => tg(m, "tete"), hz = 0.72;
  T(boule(g, 0.24, o.cTete ?? 0x4a5060, 0, y, hz, 1, 0.95, 0.9));
  T(boule(g, 0.11, o.cTete ?? 0x4a5060, 0, y - 0.12, hz + 0.22, 1, 0.9, 0.9));
  T(boule(g, 0.05, 0x2a2a30, 0, y - 0.17, hz + 0.3, 1.6, 0.7, 0.8));                                              // la petite bouche
  for (const s of [-1, 1]) {
    T(boule(g, 0.1, 0xffffff, s * 0.14, y + 0.07, hz + 0.18));
    T(boule(g, 0.07, 0x101014, s * 0.14, y + 0.07, hz + 0.26, 1, 1, 0.8, true));
    T(boule(g, 0.022, 0xffffff, s * 0.14 + 0.02, y + 0.1, hz + 0.31));
    T(lien(g, [s * 0.06, y + 0.18, hz + 0.1], [s * 0.2, y + 0.46, hz + 0.28], 0.016, 0.012, 0x2a2a30, 4));
    T(boule(g, 0.04, o.cAntenne ?? 0xe8c050, s * 0.2, y + 0.46, hz + 0.28));
    for (const k of [0, 1]) {                                                                                       // deux paires d'ailes translucides
      const m = tg(boule(g, 1, 0xe2f0ff, s * (0.42 + k * 0.14), y + 0.5 + k * 0.03, 0.3 - k * 0.3, (0.55 - k * 0.12) * (o.aileK ?? 1), 0.025, (0.28 - k * 0.04) * (o.aileK ?? 1)), "aile" + cote(s)); m.rotation.z = s * (0.35 + k * 0.1);
    }
  }
  const zs = [0.5, 0.3, 0.1];
  zs.forEach((z, k) => {
    for (const s of [-1, 1]) {
      const nom = "patte" + ["Av", "Mi", "Ar"][k] + cote(s);
      tg(tube(g, 0.035, 0.03, 0.3, 0x2a2a30, s * 0.3, 0.52, z, 0, s * 0.9), nom);
      if (k === 2 && o.pollen) tg(lueur(g, 0.12 * (o.pollenK ?? 1), o.pollen, s * 0.42, 0.52, z, 1, 1.1, 1.1, 0.35), nom);
    }
  });
  g.userData.piv = { tete: [0, y, 0.55], queue: [0, y, -0.3], aileG: [0.2, y + 0.35, 0.3], aileD: [-0.2, y + 0.35, 0.3] };
  return g;
}
FORMES.bourdon = bourdon;
ANIM.bourdon = (o, grand, g) => ({ mode: "insecte", p: g.userData.piv, vol: { amp: 0.5, pend: false, vite: 40 }, c: () => null });

// =============================================================================================
// LES FAMILLES D'OISEAUX
// Chaque poussin a sa silhouette : hirondelle fine à gorge ouverte, pigeon à poitrine bombée, grue haute sur pattes à long cou,
// grand-duc dressé à face ronde, oison plat à bec large et pieds palmés, moineau tout rond à queue relevée, pélican à bec-poche, mésange à grosse tête.
// =============================================================================================
ajouterEspeces({
  // ----- 154 : hirondelle rustique : poussin fin, dos vert-bleu irisé, gorge rousse -> hirondelle en plein vol, queue à longues filets
  Hirondin: ["oiseauA", { K: 0.95, c: 0x2f86a6, c2: 0xf7ead2, cAiles: 0x2a7494, cTete: 0x2f86a6, cBavoir: 0xc4562e, bavoirK: 1.15, bw: 0.38, bh: 0.36, bl: 0.62, tilt: 0.5, jambe: 0.08, hr: 0.31, grosYeux: true,
    blush: 0xf2a08a, duvet: 0xcfe8ee, nDuvet: 22, duvetL: 0.09, bec: "large", cBec: 0xf2cf6a, cPattes: 0x8a6a5a, queue: { n: 3, spread: 0.24, tl: 0.32, fork: 1, lw: 0.055 }, wlK: 1.1, pointeL: 0.5, cPrim: 0x1f5f80, cCouv: 0x3a9cbc }],
  // ----- 155 : pigeon biset : poussin à poitrine bombée, petite tête, queue qui pend
  Pigeonnet: ["oiseauA", { K: 0.95, c: 0xc4cad6, c2: 0xe6e9f0, cAiles: 0xaeb6c6, cTete: 0xc9cfda, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.3, jambe: 0.12, hr: 0.27, grosYeux: true, poitrine: 1.2, cPoitrine: 0xdde1ea,
    duvet: 0xeceff5, nDuvet: 26, duvetL: 0.09, toupet: 0xeceff5, blush: 0xf2b0b8, bec: "court", cBec: 0xe8c8b8, cPattes: 0xe0809a, queue: { n: 3, spread: 0.1, tl: 0.26, up: -0.3 }, wlK: 0.9, pointeL: 0.2, cPrim: 0x9aa2b4 }],
  // ----- 156 : grue cendrée : poussin roux sur de longues pattes, long cou fin
  Gruillon: ["oiseauA", { K: 0.9, c: 0xd2a070, c2: 0xf0dcb8, cAiles: 0xc4905e, cTete: 0xe2bc90, bw: 0.4, bh: 0.4, bl: 0.52, tilt: 0.2, jambe: 0.85, cou: 0.5, couAv: 0.16, coS: 0.1, coR: 0.6, hr: 0.25, grosYeux: true, blush: 0xf0a090,
    duvet: 0xe6c090, nDuvet: 22, duvetL: 0.1, toupet: 0xe6c090, bec: "grue", becL: 1.5, cBec: 0xe8c88a, cPattes: 0xc79a6a, epPattes: 0.9, queue: { n: 3, spread: 0.1, tl: 0.2, up: -0.4 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xb0804e }],
  // ----- 157 : hibou grand-duc : poussin blanc dressé, grande face ronde, duvet en mèches
  Hibouton: ["oiseauA", { K: 0.95, c: 0xece6d8, c2: 0xf8f4ea, cAiles: 0xdcd4c0, cTete: 0xf0eadc, bw: 0.52, bh: 0.54, bl: 0.5, tilt: 1.0, jambe: 0.1, hr: 0.42, grosYeux: true, cDisque: 0xfaf4e6, cRebord: 0xe0d6c0, cOeil: 0xf0a020, oeilLueur: 0.35,
    bec: "hibou", cBec: 0xcdb48a, cPattes: 0xe8dcc0, cCulotte: 0xf0eadc, queue: { n: 3, spread: 0.1, tl: 0.22 }, duvet: 0xf4eee0, duvet2: 0xdcd2bc, nDuvet: 34, duvetL: 0.11, toupet: 0xf4eee0, wlK: 0.8, pointeL: 0.16, cPrim: 0xd4c8b0 }],
}, {
  Hirondin: [{ K: 1.0, c: 0x1d78a0, c2: 0xf7e8cc, cAiles: 0x17678c, cTete: 0x1d78a0, cBavoir: 0xc0401e, cCap: 0xc0401e, bw: 0.4, bh: 0.36, bl: 0.74, tilt: 0.12, hr: 0.27, grosYeux: false, jambe: 0.1, blush: undefined,
    duvet: undefined, ailes: "ouvertes", lev: 0.38, sw: 0.7, wl: 1.5, wd: 0.7, nPrim: 8, cPrim: 0x0e3a58, cCouv: 0x1f8cb0, cLueur: 0x6af0e0, bec: "large", cBec: 0x2a2a30, cPattes: 0x4a3a34,
    queue: { n: 3, spread: 0.1, tl: 0.95, fork: 1, lw: 0.05, c2: 0x0e3a58, bout: 0xf7e8cc, lueur: 0.25 } }],
  Pigeonnet: [{ K: 1.0, c: 0x7c8aa6, c2: 0x9aa6bf, cAiles: 0x8292ae, cTete: 0x748098, cCou: 0x2f9e86, cBavoir: 0xb878b0, bavoirK: 1.1, collier: 0x37c8a0, poitrine: 1.1, cPoitrine: 0x8f9cb8, bw: 0.55, bh: 0.5, bl: 0.68, tilt: 0.28, hr: 0.26, grosYeux: false,
    cOeil: 0xe8861e, duvet: undefined, toupet: undefined, blush: undefined, jambe: 0.2, cPattes: 0xd0486a, bec: "court", cBec: 0x8a7a74, barres: 0x24262c, nBarres: 2, wlK: 1.0, pointeL: 0.4, cPrim: 0x4a4e5c, cCouv: 0x94a2be, cLueur: 0x6ae8c4,
    queue: { n: 5, spread: 0.1, tl: 0.5, up: 0, bande: 0x6a748c, bout: 0x24262c } }],
  Gruillon: [{ K: 1.0, c: 0x90a2b8, c2: 0xaab8c8, cAiles: 0x869ab2, cTete: 0x25252a, cCou: 0x2a2a30, cCap: 0xd0302a, cJoue: 0xf4f4f2, bw: 0.5, bh: 0.44, bl: 0.74, tilt: 0.24, jambe: 1.0, cou: 0.85, couAv: 0.12, coS: 0.08, coR: 0.6, hr: 0.2, grosYeux: false, blush: undefined, toupet: undefined,
    cOeil: 0xe8a838, duvet: undefined, bec: "grue", becL: 2.0, cBec: 0xcdc190, cPattes: 0x2c2c32, epPattes: 0.9, wlK: 1.1, pointeL: 0.55, cPrim: 0x2a2a30, cCouv: 0x9fb4cc, cLueur: 0x9ad8ff, nBarres: 2,
    queue: { n: 5, spread: 0.06, tl: 0.9, up: -0.35, c2: 0x2a2a30, lw: 0.09 }, taches: { col: 0x6b7686, n: 14, r: 0.06 } }],
  Hibouton: [{ K: 1.0, c: 0xc89a52, c2: 0xe8c890, cAiles: 0xb8873f, cTete: 0xc89a52, cDisque: 0xdcb070, cRebord: 0x8a5a2a, hr: 0.38, grosYeux: true, tilt: 0.9, aigrettes: true, aigK: 0.7, cAig: 0x6a4222, cOeil: 0xf08a14, oeilLueur: 0.4,
    duvet: undefined, toupet: undefined, taches: [{ col: 0x4a3018, n: 12, r: 0.05, forme: "trait" }, { col: 0x5a3c20, n: 8, r: 0.05, f: "p", forme: "trait" }], bec: "hibou", cBec: 0x3a3a3e, wlK: 0.9, pointeL: 0.3, cPrim: 0x7a5228 },
    { K: 1.05, c: 0xb4651f, c2: 0xe8b46a, cAiles: 0x9a5018, cTete: 0xb4651f, cDisque: 0xd49a52, cRebord: 0x4a2a12, hr: 0.4, tilt: 0.8, aigK: 1.5, cAig: 0x2e1c0e, cOeil: 0xff8a10, cBavoir: 0xf6f0e2, bavoirK: 0.6, cCulotte: 0xd49a52,
      bw: 0.58, bh: 0.58, bl: 0.7, wlK: 1.1, pointeL: 0.5, cPrim: 0x3a2412, cPrim2: 0x5a3a1c, queue: { n: 3, spread: 0.1, tl: 0.5, lw: 0.14, c2: 0x6a4020 }, nPrimF: 5, barres: 0xe8c890, nBarres: 3,
      taches: [{ col: 0x2e1c0e, n: 18, r: 0.06, forme: "trait" }, { col: 0x3a2412, n: 14, r: 0.055, f: "p", forme: "trait", ecart: 0.7 }] }],
});


ajouterEspeces({
  // ----- 158 : roussette (chauve-souris frugivore) : enroulée dans sa cape avec une baie -> ailes déployées, manteau doré
  Roussetin: ["roussette", { K: 0.9, c: 0xc0723a, c2: 0xe2b078, cMembrane: 0x7a4a52, cMembrane2: 0x8e5a60, cDoigts: 0x4a3038, cCol: 0xdc9450, cMuseau: 0xecc298, fruit: 0xd8402e, oreilleK: 0.9, blush: 0xf2a090 }],
  // ----- 159 : oie cendrée : oison jaune, plat, bec large, pieds palmés
  Oisonnet: ["oiseauA", { K: 0.95, c: 0xf0dc6c, c2: 0xfaf0b0, cAiles: 0xd8c660, cTete: 0xf4e27a, cCap: 0xb8b070, bw: 0.52, bh: 0.42, bl: 0.68, tilt: 0.1, jambe: 0.1, hr: 0.28, grosYeux: true, cou: 0.28, couAv: 0.16, blush: 0xf4a070,
    duvet: 0xf8e888, duvet2: 0xe0cc58, nDuvet: 30, duvetL: 0.1, bec: "spatule", cBec: 0xf09a3a, cOnglet: 0xfff0d0, cPattes: 0xf08a3a, palmes: true, queue: { n: 3, spread: 0.12, tl: 0.2, up: 0.3 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xc4b050 }],
  // ----- 160 : papillon azuré : chenille verte -> chrysalide -> papillon bleu azur
  Azurin: ["chenilleA", { c: 0x7cc84e, c2: 0x9ad860, cLigne: 0xf0e060, cTache: 0x4aa0f0, cPoil: 0xeef6d0 }],
  // ----- 161 : moineau domestique : poussin tout rond, énorme bec, queue relevée
  Moinillon: ["oiseauA", { K: 0.88, c: 0xc9a878, c2: 0xece0c4, cAiles: 0xb09468, cTete: 0xd2b88a, cMasque: 0x8a6a44, bw: 0.52, bh: 0.5, bl: 0.46, tilt: 0.5, jambe: 0.1, hr: 0.35, grosYeux: true, blush: 0xf0a888,
    duvet: 0xd8bc88, duvet2: 0xb09468, nDuvet: 28, duvetL: 0.1, toupet: 0xb09468, bec: "conique", cBec: 0xf4d880, cBec2: 0xe8c860, cPattes: 0xd8a888, queue: { n: 3, spread: 0.16, tl: 0.26, up: 0.55 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x9a7e56 }],
  // ----- 162 : pélican blanc : poussin gris, énorme bec rose avec sa poche
  Pélicot: ["oiseauA", { K: 0.95, c: 0xc2bcb2, c2: 0xdedad2, cAiles: 0xaaa49a, cTete: 0xcfc9bf, bw: 0.54, bh: 0.48, bl: 0.58, tilt: 0.3, jambe: 0.1, hr: 0.3, grosYeux: true, cou: 0.1, blush: 0xf0b0a0,
    duvet: 0xe4e0d8, duvet2: 0xb8b2a8, nDuvet: 30, duvetL: 0.1, bec: "pelican", becL: 2.3, cBec: 0xe8c8b0, cPoche: 0xf0a898, cBordPoche: 0xe0907c, cOnglet: 0xc0705a, poche: 1.1, cPattes: 0xd4a090, palmes: true, queue: { n: 3, spread: 0.12, tl: 0.22 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x988f84 }],
  // ----- 163 : bourdon gris-bleu
  Bourdillon: ["bourdon", { c: 0x93a8c2, cThorax: 0x7790b2, cTete: 0x4a5870, bandes: [{ z: -0.3, col: 0xe8e4d8 }], cBout: 0xf2eee6, pollen: 0xf2c850, pollenK: 0.8, aileK: 0.8, nDuvet: 24 }],
  // ----- 164 : mésange bleue : poussin à grosse tête, presque debout, mèche
  Mésangin: ["oiseauA", { K: 0.8, c: 0xe0dc9c, c2: 0xf4ecc0, cAiles: 0xb4bccc, cTete: 0xe2e0ae, cCap: 0xa8cbec, cJoue: 0xfaf8ec, bw: 0.44, bh: 0.44, bl: 0.46, tilt: 0.65, jambe: 0.1, hr: 0.4, grosYeux: true, blush: 0xf4b098,
    duvet: 0xeeeab0, duvet2: 0xbcd6ec, nDuvet: 26, duvetL: 0.09, toupet: 0xa8cbec, bec: "court", cBec: 0x4a4a46, cPattes: 0x6a7a8a, queue: { n: 3, spread: 0.12, tl: 0.26, up: 0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x98a6bc }],
}, {
  Roussetin: [{ K: 1.0, ouvert: true, c: 0xb4602e, c2: 0xe6b880, cMembrane: 0x7a4c40, cMembrane2: 0x966068, cDoigts: 0x4a3038, cCol: 0xeab040, cCol2: 0xffd868, cMuseau: 0xf2cca4, fruit: undefined, oreilleK: 1.25, envergure: 0.85, jambe: 0.3, blush: undefined }],
  Oisonnet: [{ K: 1.0, c: 0x9a9488, c2: 0xd2ccbc, cAiles: 0x8a8478, cTete: 0xa09a8e, cCap: undefined, cou: 0.6, couAv: 0.14, hr: 0.26, grosYeux: false, bw: 0.5, bh: 0.45, bl: 0.7, tilt: 0.18, jambe: 0.3, duvet: undefined, blush: undefined,
    bec: "oie", cBec: 0xf09a3a, cPattes: 0xe6a08c, barres: 0xeee8da, nBarres: 3, cBarre: 0xb4ac9c, wlK: 1.1, pointeL: 0.45, cPrim: 0x4a463e, cCouv: 0xb0a896, jabot: 0xe6dfcc, queue: { n: 5, spread: 0.1, tl: 0.4, up: 0, c2: 0xf6f4ee, bout: 0xf6f4ee } },
    { K: 1.05, c: 0xb4bac4, c2: 0xf4f4f0, cAiles: 0xa4acb8, cTete: 0xf8f8f4, cCap: 0x1c1c22, cCou: 0x1c1c22, cMasque: 0x1c1c22, cBavoir: 0x1c1c22, bavoirK: 1.0, cou: 0.78, couAv: 0.12, hr: 0.27, bw: 0.55, bh: 0.5, bl: 0.82, tilt: 0.1, jambe: 0.4, cOeil: 0x3a2a1a,
      ailes: "ouvertes", lev: 0.42, sw: 0.35, wl: 1.7, wd: 0.95, nPrim: 7, cPrim: 0x24242a, cPrim2: 0x3a3a42, cCouv: 0xd8dce4, cBarre: 0x2a2a30, cLueur: 0xc8d6f0, cBec: 0x24242a, cPattes: 0x24242a, barres: undefined, jabot: undefined, cBordAile: 0xf6f6f2,
      taches: [{ col: 0x2a2a30, n: 12, r: 0.05, forme: "trait" }], queue: { n: 5, spread: 0.1, tl: 0.42, up: 0, c2: 0x2a2a30, cQueue: 0x2a2a30, bout: 0xf6f6f2, lueur: 0.3 } }],
  Azurin: [["chrysalideA", { c: 0x8ac86a, c2: 0xb0e48c, cBande: 0x4f9a48, cAile: 0x6ab4f0 }], ["papillonA", { K: 1.0, cBleu: 0x58aaf4, cBleu2: 0x6ab8f6, cClair: 0xbfe2ff, cBord: 0x1c2036, cDuvet: 0x7aa4d8, cCorps: 0x2a3040, cOrange: 0xf0a030, cFrange: 0xf8f8f8 }]],
  Moinillon: [{ K: 1.0, c: 0x9a6a3e, c2: 0xdccfb4, cAiles: 0x8a5a30, cTete: 0x8a8c94, cCap: 0x8a8c94, cNuque: 0xa8502a, cJoue: 0xf0e8da, cBavoir: 0x2a2a2e, bavoirK: 1.1, cMasque: 0x2a2a2e, bw: 0.48, bh: 0.44, bl: 0.7, tilt: 0.32, jambe: 0.18, hr: 0.28, grosYeux: false, duvet: undefined, toupet: undefined, blush: undefined,
    bec: "conique", cBec: 0x3a3430, cBec2: 0x3a3430, cPattes: 0xb08a6a, barres: 0xf0e4c8, nBarres: 2, wlK: 1.0, pointeL: 0.4, cPrim: 0x6a4a2a, cCouv: 0xb4743c, taches: { col: 0x2e2018, n: 14, r: 0.055, forme: "trait" }, queue: { n: 3, spread: 0.1, tl: 0.5, up: 0.2, lw: 0.1 } }],
  Pélicot: [{ K: 1.0, c: 0xb8aa94, c2: 0xe4e0d2, cAiles: 0x948670, cTete: 0xe4e0d6, cCou: 0xe4e0d2, bw: 0.5, bh: 0.45, bl: 0.72, tilt: 0.25, jambe: 0.2, hr: 0.28, cou: 0.35, couAv: 0.1, coS: 0.1, duvet: undefined, grosYeux: false, blush: undefined, becL: 2.7, cBec: 0xd8c4a0, cPoche: 0xf0b898, cBordPoche: 0xe09878, poche: 1.3, cPattes: 0xd0a090,
    wlK: 1.1, pointeL: 0.45, cPrim: 0x5a4a3a, queue: { n: 3, spread: 0.1, tl: 0.38 }, taches: { col: 0x8a7a64, n: 16, r: 0.055 } },
    { K: 1.12, bw: 0.58, bh: 0.54, bl: 0.82, c: 0xf8f6f2, c2: 0xfcfaf6, cAiles: 0xf2f0ea, cTete: 0xf8f6f2, cCou: 0xf8f6f2, cCap: undefined, huppe: 0xf4f0e2, nHuppe: 4, huppeK: 1.1, cou: 0.55, becL: 3.1, cBec: 0xeccc78, cPoche: 0xffc84a, cBordPoche: 0xe8a830, poche: 1.5, cOnglet: 0xe05030, cPattes: 0xf0a078, taches: undefined,
      ailes: "ouvertes", lev: 0.14, sw: 0.18, wl: 2.2, wd: 1.5, nPrim: 7, nSec: 6, cPrim: 0x2c2c32, cPrim2: 0x484850, cCouv: 0xfaf8f4, cLueur: 0xfff4c8, queue: { n: 3, spread: 0.1, tl: 0.38, c2: 0xe8e4dc }, jambe: 0.25, cOeil: 0xe8c850 }],
  Bourdillon: [{ K: 1.2, c: 0x7690b4, cThorax: 0x56749e, cTete: 0x3a4660, bandes: [{ z: -0.42, col: 0xf4f0e6 }, { z: -0.1, col: 0xf0bc4a, k: 1.01 }, { z: 0.15, col: 0xf4f0e6 }], cBout: 0xf0a840, pollen: 0xf8c838, pollenK: 1.5, nDuvet: 34, aileK: 1.15, cAntenne: 0xf0a840 }],
  Mésangin: [{ K: 0.95, c: 0x92b04e, c2: 0xf4d63c, cAiles: 0x4a92dc, cTete: 0xf6f6f2, cCap: 0x62b6f6, cJoue: 0xf8f8f4, cMasque: 0x1c2a44, cBavoir: 0x1c2a44, bavoirK: 0.55, bw: 0.42, bh: 0.4, bl: 0.6, tilt: 0.45, jambe: 0.16, hr: 0.29, grosYeux: false, duvet: undefined, toupet: undefined, blush: undefined,
    bec: "court", cBec: 0x26262a, cPattes: 0x56667a, barres: 0xf4f4f0, nBarres: 1, wlK: 1.0, pointeL: 0.38, cPrim: 0x2e62b4, cCouv: 0x62aef0, cLueur: 0x8ad4ff, queue: { n: 3, spread: 0.1, tl: 0.55, up: 0.1, lw: 0.08, bout: 0x5ab0f0, lueur: 0.3 }, cCou: 0xf4f4f0 }],
  // ----- Brisette -> Ventarel -> Pèlerivent : le faucon pèlerin gris-bleu, barré de sombre, ailes en faux
  Brisette: [null, ["oiseauA", { K: 1.0, c: 0x6a7e98, c2: 0xf4ead4, cAiles: 0x5e7290, cTete: 0x2c3340, cCou: 0x2c3340, cJoue: 0xf6f0e6, cMasque: 0x14161c, cBavoir: 0xf6f0e6, bavoirK: 0.9, bw: 0.55, bh: 0.5, bl: 0.82, tilt: 0.4, jambe: 0.22, hr: 0.3, grosYeux: false, cOeil: 0x2a1c14,
    bec: "crochu", cBec: 0x8c98a8, cPattes: 0xe8c43a, ailes: "ouvertes", lev: 0.22, sw: 0.85, wl: 1.7, wd: 0.85, nPrim: 7, cPrim: 0x2e3848, cCouv: 0x7a90ac, cLueur: 0xa4dcff,
    queue: { n: 5, spread: 0.07, tl: 0.62, c2: 0x424e62, lw: 0.1, bout: 0xd8d0c0 }, taches: { col: 0x5a5a66, n: 16, r: 0.05, f: "p", forme: "trait", ecart: 0.8, long: 0.8, dec: -0.15 } }]],
});

// ----- Siffloton -> Sifflaigle -> Aiglorial (Codeur 260) : l'aigle royal, brun chocolat, nuque dorée, culottes claires, grandes ailes déployées, aigrette de plumes dorées
ajouterEspeces(null, {
  Siffloton: [null, ["oiseauA", { K: 1.12, c: 0x5a3a22, c2: 0x7a5232, cAiles: 0x4e321e, cTete: 0x6a4428, cCou: 0x6a4428, cNuque: 0xe0a83c, cCap: 0x5a3a22, cJoue: 0xb88a48, cBavoir: 0x8a5e34, bavoirK: 1.0,
    bw: 0.56, bh: 0.52, bl: 0.9, tilt: 0.42, jambe: 0.3, hr: 0.3, grosYeux: false, cOeil: 0xc8801a, cCulotte: 0xc8a068, cou: 0.12, couAv: 0.2, duvet: undefined,
    huppe: 0xe0a83c, nHuppe: 4, huppeK: 1.15, bec: "crochu", cBec: 0x3a3a40, cPattes: 0xe8c43a, orteil: 0.24, epPattes: 1.3,
    ailes: "ouvertes", lev: 0.2, sw: 0.2, wl: 2.9, wd: 2.0, nPrim: 8, nSec: 6, cPrim: 0x2e1e12, cPrim2: 0x4a3018, cCouv: 0x8a6034, cBordAile: 0xe0a83c, bordLueur: true, cLueur: 0xc89040,
    queue: { n: 7, spread: 0.07, tl: 0.78, lw: 0.11, c2: 0x4a2e1a, bout: 0xe6dcc8 },
    taches: [{ col: 0x3e2814, n: 14, r: 0.05, forme: "trait", ecart: 0.7 }, { col: 0x9a6c3a, n: 12, r: 0.05, f: "p", forme: "trait", ecart: 0.7 }] }]],
});

//@@SUITE@@
})();
