// Les modèles 3D de l'élément MÉTAL : 12 nouvelles familles (n° 177 à 188 de CREATURES-200.md) à tous leurs stades, et le 3e stade de
// Boulonnet (Enclumastre), Cuivrot (Cuivrarque) et Étainot (Dosargent). Codeur 256 : première version ; Codeur 275 : phase G
// (créatures plus belles : pattes articulées, têtes expressives, palettes variées, reflets, parties nouvelles à chaque stade).
// Les Majestueux de l'élément (Chromérion…) et le Supergiga (Rivetin…) ne sont PAS faits ici.
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Formes de ce fichier (tout est dans une fonction, rien n'est global) : quadMetal (mammifère à quatre pattes : épaule/cuisse, genou ou jarret,
// sabot / doigts / pied d'éléphant ; sert au raton, au chat, à l'oryx, au buffle, au ragondin, au rhinocéros et au lynx), gorilleMetal,
// corneilleM, heronM, ibisM (oiseaux), thonM, sardineM, luneM (poissons), elephantMerM.
"use strict";

(function () {
  const COTES = [-1, 1];
  const cote = s => s > 0 ? "G" : "D";
  const etiq = (g, n0, nom) => { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; };
  // en : toutes les pièces créées par f() reçoivent le nom d'une pièce mobile (tete, queue, patteAvG, aileG…)
  function en(g, nom, f) { const n = g.children.length; f(); etiq(g, n, nom); }
  const fin = g => { for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps"; return g; };

  // ----- le petit détail qui brille doucement : matériau à émission, partagé -----
  const _LUE = new Map();
  function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
  function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
  // un disque plat posé sur une sphère ou un ellipsoïde (centre x,y,z ; normale n)
  function plat(g, r, coul, x, y, z, nx, ny, nz, ex = 1, ep = 0.3) {
    const m = boule(g, r, coul, x, y, z, ex, 1, ep); _V.set(nx, ny, nz).normalize(); m.quaternion.setFromUnitVectors(_Z, _V); return m;
  }
  function moustaches(g, x, y, z, long, coul) {
    for (const s of COTES) for (const a of [-0.25, 0.05, 0.3]) lien(g, [s * x, y, z], [s * (x + long), y + a * long * 0.6, z + 0.03 - Math.abs(a) * 0.05], 0.008, 0.004, coul ?? 0xf4f0e8, 4);
  }
  const lerp3 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  // des bandes (rayures) autour d'un membre qui va de p à q (rayons r1 -> r2)
  function bandes(g, p, q, r1, r2, ts, coul, ep = 0.07) {
    for (const t of ts) { const r = r1 + (r2 - r1) * t + 0.013; lien(g, lerp3(p, q, t), lerp3(p, q, Math.min(1, t + ep)), r, r, coul, 8); }
  }
  // une crête de poils dressés sur le cou (de la tête au garrot)
  function criniere(g, m, n, h, col, col2, k = 1, dz = -0.55) {
    const yA = m.yTete + 0.22 * m.hs, zA = m.zTete - 0.1, yB = m.yCorps + m.H * 0.46, zB = m.L * 0.15;
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; pic(g, 0.055 * k, h * (1 - 0.2 * u), i % 2 ? (col2 ?? col) : col, 0, yA + (yB - yA) * u, zA + (zB - zA) * u, 0, 1, dz, 5); }
  }

  // =====================================================================================================
  // quadMetal : mammifère à quatre pattes soigné. Pattes : épaule/cuisse, haut, genou ou jarret, bas, pied (doigts, sabot, sabot fendu, patte d'ours, pied d'éléphant).
  // Options : L H W jambe jl tete museau cou ; c c2 cPattes cBas cTete cMuseau cCuisses cPoitrine ; ventre ; pied ; oreilles (pointues, larges, rondes, petites,
  // longues, fennec, grandesRondes) ; oreillesK ; queue (fine, courte, pompon, touffe, aucune) ; bandes (couleur des rayures des pattes) ; teteDy (tête plus basse).
  // Les détails de chaque animal sont ajoutés par sa forme (fonction « extra »).
  // =====================================================================================================
  function pieds(g, tip, Xp, Zp, jl, o, cPied) {
    if (tip === "fendu") {
      for (const dd of COTES) boule(g, jl * 0.72, o.cSabots ?? 0x2a2622, Xp + dd * jl * 0.38, 0.045, Zp + 0.03, 0.95, 0.6, 1.3);
      boule(g, jl * 0.9, cPied, Xp, 0.12, Zp, 1, 0.55, 1);                                                                       // le paturon
    } else if (tip === "sabot") {
      tube(g, jl * 0.8, jl * 1.02, 0.13, o.cSabots ?? 0x2a2622, Xp, 0.065, Zp + 0.02);
      boule(g, jl * 0.92, cPied, Xp, 0.16, Zp, 1, 0.6, 1);
    } else if (tip === "patte") {
      boule(g, jl * 1.15, cPied, Xp, 0.06, Zp + jl * 0.8, 1.1, 0.55, 1.8);
      for (const dd of [-1, 0, 1]) {
        boule(g, jl * 0.34, cPied, Xp + dd * jl * 0.55, 0.05, Zp + jl * 2.0, 1, 0.8, 1);
        pointe(g, jl * 0.12, jl * 0.55, o.cGriffes ?? C.creme, Xp + dd * jl * 0.55, 0.05, Zp + jl * 2.55, Math.PI / 2, 0, 0, 4);
      }
    } else if (tip === "pilier") {
      tube(g, jl * 1.1, jl * 1.22, 0.15, cPied, Xp, 0.075, Zp + 0.02);
      for (const dd of [-1, 0, 1]) boule(g, jl * 0.22, o.cOngles ?? 0xe8dcc0, Xp + dd * jl * 0.62, 0.07, Zp + jl * 1.1, 1, 0.75, 0.8);
    } else {                                                                                                                       // doigts
      boule(g, jl * 1.05, cPied, Xp, 0.06, Zp + jl * 0.6, 1.05, 0.55, 1.55);
      for (const dd of COTES) boule(g, jl * 0.36, cPied, Xp + dd * jl * 0.55, 0.05, Zp + jl * 1.55, 1, 0.8, 1);
      if (o.griffes) for (const dd of COTES) pointe(g, jl * 0.12, jl * 0.5, C.creme, Xp + dd * jl * 0.55, 0.05, Zp + jl * 2.0, Math.PI / 2, 0, 0, 4);
    }
  }

  function quadMetal(o, grand, stade) {
    const g = new THREE.Group();
    const L = o.L || 1, H = o.H || 0.8, W = o.W || 0.8, J = o.jambe ?? 0.4, jl = o.jl || 0.12, hs = o.tete || 1;
    const c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cB = o.cBas ?? cP, cPied = o.cPieds ?? cB, cT = o.cTete ?? c, cM = o.cMuseau ?? c2, cCu = o.cCuisses ?? c;
    const fier = (stade >= 3 || o.fier) ? 1 : 0, f2 = grand ? 1 : 0, yC = J + H * 0.42, tip = o.pied || "doigts";
    // ---- le corps : tronc, poitrail, croupe, ventre clair ----
    boule(g, 0.5, c, 0, yC, 0, W, H, L * 1.3);
    boule(g, 0.42, o.cPoitrine ?? c, 0, yC + H * 0.06, L * 0.3, W * (1.0 + 0.07 * f2), H * (1.02 + 0.08 * f2 + 0.05 * fier), 0.95);
    boule(g, 0.42, cCu, 0, yC + H * 0.02, -L * 0.3, W * 0.98, H * 0.98, 0.9);
    if (o.ventre) boule(g, 0.45, c2, 0, yC - H * 0.14, 0.06, W * 0.86, H * 0.72, L * 1.1);
    // ---- les pattes ----
    const kn = Math.max(J * 0.42, 0.11);
    for (const sx of COTES) for (const av of [1, -1]) {
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx), X = sx * W * (o.ecart ?? 0.3), Z = av * L * 0.4;
      boule(g, jl * (av > 0 ? 2.0 : 2.3) * (o.epauleK || 1), cCu, X * 1.04, yC - H * 0.1, Z, 0.85, 1.35, 1.15).userData.p = "corps";   // l'épaule ou la cuisse
      const n0 = g.children.length;
      let A, B, D;
      if (av > 0) { A = [X, J + 0.16, Z]; B = [X * 1.03, kn, Z + 0.015]; D = [X * 1.03, 0.07, Z + 0.03]; }
      else { A = [X, J + 0.16, Z + 0.03]; B = [X * 1.04, kn, Z - 0.11]; D = [X * 1.04, 0.07, Z - 0.02]; }
      const r1 = jl * (av > 0 ? 1.3 : 1.5), r2 = jl * 0.9, r3 = jl * 0.8;
      lien(g, A, B, r1, r2, cP, 8); lien(g, B, D, r2, r3, cB, 8);
      boule(g, jl * (av > 0 ? 0.95 : 1.0), cP, B[0], B[1], B[2]);                                                                // le genou / le jarret
      if (o.bandes) { bandes(g, A, B, r1, r2, [0.1, 0.42, 0.74], o.bandes, 0.1); bandes(g, B, D, r2, r3, [0.2, 0.62], o.bandes, 0.12); }
      pieds(g, tip, D[0], D[2], jl, o, cPied);
      etiq(g, n0, nom);
    }
    // ---- le cou et la tête ----
    const cou = o.cou || 0;
    const yT = yC + H * 0.3 + (fier ? 0.16 : f2 ? 0.1 : 0.05) * hs + cou * 0.5 - (o.teteDy || 0), zT = L * 0.6 + cou * 0.12 + fier * 0.04 + (o.teteZ || 0);
    let n0 = g.children.length;
    lien(g, [0, yC + H * 0.1, L * 0.36], [0, yT - 0.05, zT - 0.08], 0.3 * W * (o.coulK || 1), 0.22 * hs, o.cCou ?? c, 9);
    boule(g, 0.34 * hs, cT, 0, yT, zT, 1.06, 0.97, 1);                                                                           // le crâne
    const mus = o.museau ?? 0.5, zMus = zT + 0.27 * hs + mus * 0.05, kMus = 0.7 + mus * 0.6;
    boule(g, 0.17 * hs, cM, 0, yT - 0.09 * hs, zMus, 1.05, 0.85, kMus);                                                           // le museau
    boule(g, 0.055 * hs * (o.nez || 1), o.cNez ?? 0x25201f, 0, yT - 0.04 * hs, zMus + 0.13 * hs * kMus, 1.25, 0.9, 1, true);
    for (const s of COTES) boule(g, 0.014 * hs, 0x3a2a28, s * 0.05 * hs, yT - 0.15 * hs, zMus + 0.1 * hs * kMus, 1.4, 0.8, 1);       // le petit sourire
    for (const s of COTES) boule(g, 0.17 * hs * (o.joueK || 1), o.cJoues ?? cT, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.9, 0.85, 0.95);
    yeux(g, 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 0.068 * hs * (o.oeilK || 1), o.grosYeux !== false);
    const or = o.oreilles || "pointues", cO = o.cOreilles ?? cT, cOi = o.cOreillesInt ?? c2, ek = o.oreillesK || 1;
    for (const s of COTES) {
      if (or === "pointues") {
        pointe(g, 0.11 * hs * ek, 0.28 * hs * ek, cO, s * 0.2 * hs, yT + 0.32 * hs, zT - 0.02, 0, -s * 0.25, 0, 6);
        pointe(g, 0.065 * hs * ek, 0.18 * hs * ek, cOi, s * 0.2 * hs, yT + 0.31 * hs, zT + 0.015, 0, -s * 0.25, 0, 5);
      } else if (or === "larges") {
        pointe(g, 0.1 * hs * ek, 0.34 * hs * ek, cO, s * 0.32 * hs, yT + 0.17 * hs, zT - 0.06, -0.6, -s * 1.1, 0, 6);
        pointe(g, 0.06 * hs * ek, 0.22 * hs * ek, cOi, s * 0.31 * hs, yT + 0.17 * hs, zT - 0.03, -0.6, -s * 1.1, 0, 5);
      } else if (or === "rondes") {
        boule(g, 0.12 * hs * ek, cO, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.04, 1, 1, 0.45);
        boule(g, 0.08 * hs * ek, cOi, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.01, 1, 1, 0.35);
      } else if (or === "petites") {
        boule(g, 0.1 * hs * ek, cO, s * 0.3 * hs, yT + 0.1 * hs, zT - 0.08, 0.6, 1, 1);
        boule(g, 0.06 * hs * ek, cOi, s * 0.32 * hs, yT + 0.1 * hs, zT - 0.07, 0.4, 0.9, 0.9);
      } else if (or === "longues") {                                                                                             // oreilles d'âne : longues, un peu écartées
        const e = boule(g, 0.1 * hs, cO, s * 0.17 * hs, yT + (0.32 + 0.1 * ek) * hs, zT - 0.05, 0.55, 2.7 * ek, 0.4); e.rotation.z = -s * 0.38;
        const i = boule(g, 0.07 * hs, cOi, s * 0.182 * hs, yT + (0.32 + 0.1 * ek) * hs, zT - 0.03, 0.4, 2.3 * ek, 0.3); i.rotation.z = -s * 0.38;
        if (o.cBoutOreille) { const b = boule(g, 0.05 * hs, o.cBoutOreille, s * 0.28 * hs, yT + (0.32 + 0.2 * ek) * hs, zT - 0.05, 0.7, 0.9, 0.5); b.rotation.z = -s * 0.38; }
      } else if (or === "fennec") {
        pointe(g, 0.24 * hs * ek, 1.0 * hs * ek, cO, s * 0.3 * hs, yT + 0.62 * hs * ek, zT - 0.06, 0, -s * 0.38, 0, 7);
        const i = pointe(g, 0.15 * hs * ek, 0.82 * hs * ek, cOi, s * 0.3 * hs, yT + 0.6 * hs * ek, zT - 0.015, 0, -s * 0.38, 0, 7); i.scale.z = 0.6;
      } else if (or === "grandesRondes") {
        boule(g, 0.2 * hs * ek, cO, s * 0.26 * hs, yT + 0.25 * hs, zT - 0.05, 1, 1.15, 0.35);
        boule(g, 0.14 * hs * ek, cOi, s * 0.26 * hs, yT + 0.25 * hs, zT - 0.02, 1, 1.15, 0.3);
      }
    }
    etiq(g, n0, "tete");
    // ---- la queue ----
    n0 = g.children.length;
    const q = o.queue || "fine", cq = o.cQueue ?? c, yq = yC + H * 0.1, zq = -L * 0.65, kq = o.queueK || 1;
    if (q === "fine") courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.08, zq - 0.22], [0, yq - 0.22 * kq, zq - 0.38 * kq]], 0.05, 0.035, cq, 6);
    if (q === "courte") pointe(g, 0.08, 0.2, cq, 0, yq + 0.04, zq - 0.1, -1.1, 0, 0, 6);
    if (q === "pompon") {
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.15, zq - 0.1], [0, yq - 0.42 * kq, zq - 0.14]], 0.05, 0.03, cq, 6);
      boule(g, 0.1 * kq, o.cPompon ?? cq, 0, yq - 0.56 * kq, zq - 0.14, 0.9, 1.7, 0.9);
    }
    if (q === "touffe") {
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.12, zq - 0.2], [0, yq - 0.3 * kq, zq - 0.36 * kq]], 0.06, 0.07, cq, 6);
      boule(g, 0.1 * kq, cq, 0, yq - 0.34 * kq, zq - 0.4 * kq, 1, 1.3, 1.5);
      boule(g, 0.075 * kq, o.boutQueue ?? cq, 0, yq - 0.42 * kq, zq - 0.52 * kq, 1, 1.3, 1.4);
    }
    etiq(g, n0, "queue");
    g.userData.m = { L, H, W, jambe: J, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, cou, jl, fier, f2, zMus, kMus, kn };
    marquerTete(g, yT, zT, 0.34 * hs, yT - 0.22 * hs, zT - 0.3 * hs, -0.7);
    return g;
  }
  const forme = extra => (o, grand, stade) => { const g = quadMetal(o, grand, stade); if (extra) extra(g, o, grand, stade, g.userData.m); return fin(g); };
  const ANIMQ = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // ----- aides propres au Métal -----
  const _Q = new THREE.Quaternion(), _E = new THREE.Vector3();
  function lustre(m, c) { m.material = _mat(c, true); return m; }                                   // un matériau qui reluit (métal poli)
  // une VRAIE plaque en relief : un bord sombre un peu plus large, une face polie bombée, une nervure au milieu et des rivets ronds autour
  // centre (x, y, z), normale (nx, ny, nz), demi-largeur w, demi-hauteur h
  function plaque(g, x, y, z, nx, ny, nz, w, h, cFace, cBord, cRiv, rivets = 4, nom) {
    _V.set(nx, ny, nz).normalize(); _Q.setFromUnitVectors(_Z, _V);
    const n0 = g.children.length, ex = [1, 0, 0], ey = [0, 1, 0];
    const E = (v, a, b, c) => _E.set(a, b, c).applyQuaternion(_Q).toArray();
    const X = E(0, 1, 0, 0), Y = E(0, 0, 1, 0), N = [_V.x, _V.y, _V.z];
    const p = (a, b, d) => [x + X[0] * a + Y[0] * b + N[0] * d, y + X[1] * a + Y[1] * b + N[1] * d, z + X[2] * a + Y[2] * b + N[2] * d];
    const set = (m) => { m.quaternion.copy(_Q); return m; };
    const q0 = p(0, 0, 0), q1 = p(0, 0, w * 0.1), q2 = p(0, 0, w * 0.2);
    set(boule(g, w, cBord, q0[0], q0[1], q0[2], 1, h / w, 0.22));                                // le bord épais
    set(lustre(boule(g, w * 0.86, cFace, q1[0], q1[1], q1[2], 1, h / w, 0.2), cFace));            // la face polie
    set(boule(g, w * 0.55, cBord, q2[0], q2[1], q2[2], 0.16, h / w * 1.5, 0.12));                  // la nervure
    for (let i = 0; i < rivets; i++) {
      const a = i / rivets * Math.PI * 2 + Math.PI / rivets, r = p(Math.cos(a) * w * 0.74, Math.sin(a) * h * 0.74, w * 0.2);
      lustre(boule(g, w * 0.085, cRiv, r[0], r[1], r[2]), cRiv);
    }
    if (nom) etiq(g, n0, nom);
  }
  // des bagues de laiton / bronze autour d'un membre ou d'une corne qui va de p à q
  function bagues(g, p, q, r1, r2, ts, coul) {
    for (const t of ts) { const r = r1 + (r2 - r1) * t + 0.012; lustre(lien(g, lerp3(p, q, t), lerp3(p, q, Math.min(1, t + 0.07)), r, r, coul, 8), coul); }
  }
  // une corne qui suit des points (grosse à la base, fine au bout), avec bagues facultatives
  function corne(g, pts, r1, r2, coul, bagueCoul, nb, nom) {
    const n0 = g.children.length;
    for (let i = 0; i < pts.length - 1; i++) lustre(lien(g, pts[i], pts[i + 1], r1 + (r2 - r1) * i / (pts.length - 1), r1 + (r2 - r1) * (i + 1) / (pts.length - 1), coul, 8), coul);
    if (bagueCoul) for (let i = 1; i <= nb; i++) {
      const t = i / (nb + 1) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(t)), f = t - k, r = r1 + (r2 - r1) * t / (pts.length - 1) + 0.014;
      lustre(lien(g, lerp3(pts[k], pts[k + 1], Math.max(0, f - 0.06)), lerp3(pts[k], pts[k + 1], Math.min(1, f + 0.06)), r, r, bagueCoul, 8), bagueCoul);
    }
    if (nom) etiq(g, n0, nom);
  }
  // des pointes de fourrure / de poils qui partent d'un arc (touffe sur la nuque, collerette, favoris)
  function touffes(g, n, cx, cy, cz, rayon, h, coul, coul2, dx, dy, dz, a0 = 0, a1 = Math.PI) {
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0.5); pic(g, 0.055 * h / 0.2, h, i % 2 ? (coul2 ?? coul) : coul, cx + Math.cos(a) * rayon, cy + Math.sin(a) * rayon * 0.2, cz, Math.cos(a) * dx, dy, dz, 5); }
  }
  const PAT = 0x4fb59a, LAIT = 0xc8a24a, BRONZE = 0xb77a3e, ARGENT = 0xdce3ea;                             // patine vert-de-gris, laiton, bronze, argent
  // un point de la peau du corps : t = avant/arrière (-1..1), phi = angle (0 = flanc, π/2 = dos) ; renvoie [x, y, z, nx, ny, nz]
  function peau(m) {
    const a = 0.5 * m.W, b = 0.5 * m.H, cc = 0.65 * m.L;
    return (t, phi, k = 1) => { const r = Math.sqrt(Math.max(0, 1 - t * t)) * k; return [Math.cos(phi) * a * r, m.yCorps + Math.sin(phi) * b * r, t * cc, Math.cos(phi) * a * r / (a * a), Math.sin(phi) * b * r / (b * b), t * cc / (cc * cc)]; };
  }
  // un œil de chat : grande bille colorée qui brille doucement + pupille en fente
  function oeilChat(g, hs, yT, zT, coul, fente) {
    for (const s of COTES) {
      lueur(g, 0.098 * hs, coul, s * 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 1, 1.05, 0.9, 0.3);
      boule(g, fente ? 0.034 * hs : 0.05 * hs, 0x14161c, s * 0.135 * hs, yT + 0.07 * hs, zT + 0.335 * hs, fente ? 0.5 : 1, fente ? 2.4 : 1, 0.5, true);
      boule(g, 0.021 * hs, 0xffffff, s * 0.135 * hs + 0.028 * hs, yT + 0.11 * hs, zT + 0.345 * hs);
    }
  }
  const LU = (g, r, c, x, y, z, a, b, d, k) => lueur(g, r, c, x, y, z, a, b, d, k ?? 0.45);

  // ====================================================================================================
  // LES MAMMIFÈRES (tous autour de quadMetal)
  // ====================================================================================================

  // ---------- 177 : le raton laveur d'acier bleuté : masque sombre, sourcils clairs, mains noires, queue annelée ; une pièce de laiton qui brille entre les mains ----------
  FORMES.ratonM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, sombre = o.cMasque ?? 0x2c3445, K = [1, 1.2, 1.45][st - 1] * (o.queueK ?? 1);
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.125 * hs, sombre, s * 0.125 * hs, yT + 0.06 * hs, zT + 0.2 * hs, 1.1, 0.85, 0.62);                          // le masque autour de l'œil
        boule(g, 0.085 * hs, sombre, s * 0.215 * hs, yT - 0.06 * hs, zT + 0.1 * hs, 0.8, 1.0, 0.8);                           // la joue sombre
        boule(g, 0.075 * hs, C.blanc, s * 0.115 * hs, yT + 0.2 * hs, zT + 0.17 * hs, 1.2, 0.5, 0.7);                           // le sourcil blanc
        boule(g, 0.12 * hs, o.cOreilles ?? o.c, s * 0.22 * hs, yT + 0.285 * hs, zT - 0.06, 1, 1, 0.5);                         // l'oreille ronde
        boule(g, 0.065 * hs, sombre, s * 0.22 * hs, yT + 0.285 * hs, zT - 0.03, 1, 1, 0.4);
        if (st >= 2) boule(g, 0.1 * hs, 0xf2f6fa, s * 0.25 * hs, yT - 0.1 * hs, zT + 0.02, 0.9, 0.9, 1.0);   // les favoris clairs
        if (st >= 3) pic(g, 0.05 * hs, 0.22 * hs, ARGENT, s * 0.2 * hs, yT + 0.3 * hs, zT - 0.12, s * 0.5, 1, -0.6, 5);       // la mèche argentée
      }
      boule(g, 0.065 * hs, sombre, 0, yT + 0.1 * hs, zT + 0.25 * hs, 2.6, 0.7, 0.5);                                          // le pont entre les deux yeux
      boule(g, 0.04 * hs, sombre, 0, yT + 0.27 * hs, zT + 0.13 * hs, 0.7, 0.5, 2.4);                                           // la raie du front
      moustaches(g, 0.1 * hs, yT - 0.08 * hs, zT + 0.4 * hs, 0.2 * hs, 0xf0f2f4);
      if (st >= 2) lustre(tube(g, 0.25 * hs, 0.25 * hs, 0.06, BRONZE, 0, yT - 0.2 * hs, zT - 0.15 * hs, 0.55), BRONZE);        // le collier de bronze
      if (st >= 2) LU(g, 0.05 * hs, LAIT, 0, yT - 0.19 * hs, zT + 0.07 * hs, 1, 1, 0.6);                                    // sa petite médaille qui brille
    });
    en(g, "queue", () => {                                                                                                    // la queue en anneaux, qui se relève
      const n = 7;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        boule(g, (0.14 - 0.025 * u) * K, i % 2 ? sombre : (o.cQueue ?? o.c), 0, yq + 0.0 + 0.12 * Math.sin(u * 2.4) * K, zq - 0.06 - i * 0.14 * K, 1, 1.05, 1.25);
      }
      if (st >= 3) LU(g, 0.07 * K, LAIT, 0, yq + 0.12 * Math.sin(2.4) * K + 0.02, zq - 0.06 - 6 * 0.14 * K - 0.12, 1, 1, 1.2, 0.5);   // le bout de la queue qui brille
    });
    if (st === 1) {                                                                                                           // une pièce de laiton entre les mains
      lustre(boule(g, 0.12, LAIT, 0, yC - H * 0.28, L * 0.6 + 0.12, 1, 1, 0.3), LAIT);
      LU(g, 0.05, 0xfff0a0, 0, yC - H * 0.28, L * 0.6 + 0.145, 1, 1, 0.5, 0.5);
    }
    if (st >= 2) lustre(boule(g, 0.5, o.cSelle ?? 0xb7c6d9, 0, yC + H * 0.3, -L * 0.04, W * (st >= 3 ? 0.78 : 0.62), H * 0.4, L * 0.95), o.cSelle ?? 0xb7c6d9);   // la fourrure argentée du dos
    if (st >= 3) for (const s of COTES) plaque(g, s * W * 0.43, yC + H * 0.3, L * 0.3, s, 0.7, 0.1, 0.15, 0.13, LAIT, 0x6a5430, 0xfff0a0, 5);   // épaulettes de laiton
  });
  ANIM.ratonM = ANIMQ;

  // ---------- 178 : le chat chartreux (3 stades très différents) : chaton rond ; chat mince à rayures et clochette ; grand chat à crinière d'argent et queue en panache ----------
  FORMES.chartreuxM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, jl } = m, S = st, fer = o.cRayure ?? 0x44546e, cr = o.cCrin ?? 0xc6d2e2;
    en(g, "tete", () => {
      oeilChat(g, hs, yT, zT, o.cYeux ?? 0xee9a22, true);
      for (const s of COTES) {
        const ek = S === 1 ? 1 : S === 2 ? 1.1 : 1.25;
        pointe(g, 0.11 * hs * ek, 0.26 * hs * ek, o.cOreilles ?? o.c, s * 0.19 * hs, yT + 0.31 * hs, zT - 0.03, 0, -s * 0.22, 0, 5);
        pointe(g, 0.065 * hs * ek, 0.17 * hs * ek, S === 3 ? BRONZE : 0xe3b2b8, s * 0.19 * hs, yT + 0.3 * hs, zT + 0.015, 0, -s * 0.22, 0, 5);
        boule(g, 0.17 * hs, o.cJoues ?? o.c, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.88, 0.9, 0.9);                    // les joues pleines
        boule(g, 0.055 * hs, 0xa9b6c4, s * 0.075 * hs, yT - 0.1 * hs, zT + 0.4 * hs, 1, 0.9, 0.9);                           // les coussinets des moustaches
        if (S >= 2) pic(g, 0.03 * hs, 0.1 * hs * S, BRONZE, s * 0.17 * hs, yT + (S === 2 ? 0.37 : 0.4) * hs, zT - 0.03, s * 0.5, 1, 0, 5);   // la houppe d'oreille
      }
      moustaches(g, 0.1 * hs, yT - 0.08 * hs, zT + 0.4 * hs, 0.28 * hs, 0xe8eef4);
      if (S >= 3) {                                                                                                         // la crinière d'argent : grande collerette autour de la tête et du torse
        for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI; pic(g, 0.075 * hs, 0.3 * hs, i % 2 ? cr : 0xaebccf, Math.cos(a) * 0.3 * hs, yT - 0.05 * hs - Math.sin(a) * 0.2 * hs, zT - 0.12, Math.cos(a) * 0.9, -Math.sin(a) * 0.9 - 0.25, -0.5, 5); }
        lustre(boule(g, 0.1 * hs, 0xd9e2ee, 0, yT + 0.31 * hs, zT + 0.06, 1, 0.8, 1.2), 0xd9e2ee);
        LU(g, 0.045 * hs, 0xffc860, 0, yT + 0.3 * hs, zT + 0.2 * hs, 0.8, 1.4, 0.6, 0.55);                                  // la petite marque dorée du front
      }
    });
    en(g, "queue", () => {
      const k = [1, 1.15, 1.45][S - 1], n = S === 3 ? 9 : 5;
      for (let i = 0; i < n; i++) {                                                                                         // la queue : fine et rayée, ou grand panache relevé
        const u = i / (n - 1), r = S === 3 ? 0.1 + 0.07 * Math.sin(u * 2.6) : 0.07 - 0.02 * u;
        boule(g, r * k, S === 2 && i % 2 ? fer : (o.cQueue ?? o.c), 0, yq + (S === 3 ? 0.04 + u * 0.7 : u * 0.34) * k, zq - 0.03 - (S === 3 ? 0.1 + 0.28 * Math.sin(u * 2.4) : u * 0.34) * k, 1, 1.1, S === 3 ? 1.9 : 1.2);
      }
      if (S === 2) lustre(boule(g, 0.065, LAIT, 0, yq + 0.36, zq - 0.35, 1, 1, 1), LAIT);
    });
    if (S === 2) {                                                                                                          // chat mince : rayures, collier avec une clochette qui brille
      for (let i = 0; i < 5; i++) { const t = -0.55 + i * 0.25, k = Math.sqrt(1 - t * t); boule(g, 0.5, fer, 0, yC + H * 0.22, t * 0.65 * L, W * k * 1.02, H * k * 0.62, 0.06); }
      lustre(tube(g, 0.21 * hs, 0.21 * hs, 0.05, 0xb03a30, 0, yT - 0.2 * hs, zT - 0.14 * hs, 0.5), 0xb03a30).userData.p = "tete";
      LU(g, 0.07, LAIT, 0, yT - 0.31 * hs, zT + 0.04 * hs, 1, 1, 1, 0.6).userData.p = "tete";
      for (const s of COTES) for (const av of [1, -1]) tube(g, jl * 1.12, jl * 1.12, 0.07, fer, s * W * 0.3 * 1.03, 0.12, av * L * 0.4 + (av > 0 ? 0.03 : -0.1)).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // chaussettes sombres
    }
    if (S === 3) {
      lustre(boule(g, 0.5, 0xb4c3d8, 0, yC + H * 0.3, -L * 0.05, W * 0.66, H * 0.4, L * 1.0), 0xb4c3d8);                       // le dos givré
      boule(g, 0.2, cr, 0, yC - H * 0.02, L * 0.47, W * 0.9, H * 0.7, 0.5);                                               // le plastron de poils
      for (const s of COTES) boule(g, 0.2, o.c, s * W * 0.36, yC - H * 0.1, -L * 0.34, 0.9, 1.2, 1.2);                       // les culottes
      for (const s of COTES) plaque(g, s * W * 0.46, yC + H * 0.15, L * 0.28, s, 0.4, 0.15, 0.16, 0.14, 0x9fb0c8, 0x46526a, 0xffd070, 5);   // une plaque d'argent à l'épaule
    }
  });
  ANIM.chartreuxM = ANIMQ;

  // ---------- 179 : l'oryx : pelage crème, masque et flancs cuivre, longues cornes droites d'acier polies à bagues de laiton ; le petit n'a que des bourgeons ----------
  FORMES.oryxM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, jl } = m, so = o.cSombre ?? 0x6b4a3c, pe = peau(m), K = o.cornesL ?? 1, cc = o.cCornes ?? 0xaebdcc;
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.1 * hs, so, s * 0.13 * hs, yT - 0.02 * hs, zT + 0.2 * hs, 0.7, 2.0, 0.7);                                   // la bande sombre de l'œil au museau
        boule(g, 0.085 * hs, so, s * 0.12 * hs, yT + 0.25 * hs, zT + 0.08 * hs, 1.1, 0.8, 0.8);
        pointe(g, 0.075 * hs, 0.26 * hs, o.cOreilles ?? o.c, s * 0.24 * hs, yT + 0.17 * hs, zT - 0.1, 0.1, -s * 1.15, 0, 5);
        pointe(g, 0.04 * hs, 0.17 * hs, so, s * 0.24 * hs, yT + 0.17 * hs, zT - 0.07, 0.1, -s * 1.15, 0, 5);
        const b0 = [s * 0.1 * hs, yT + 0.27 * hs, zT - 0.04], lg = 0.12 + 0.95 * K;
        const b1 = [s * 0.1 * hs, yT + 0.27 * hs + lg * 0.42, zT - 0.04 - lg * 0.7], bm = lerp3(b0, b1, 0.5); bm[1] += 0.03 * K;
        corne(g, [b0, bm, b1], 0.055 * hs, 0.012, cc, K > 0.6 ? LAIT : null, 4, "tete");                                      // la corne : une lame droite, couchée vers l'arrière
        if (K > 0.6) LU(g, 0.022, 0xfff2b0, b1[0], b1[1], b1[2], 1, 1, 1, 0.6).userData.p = "tete";                           // le bout de lame qui brille
      }
      boule(g, 0.17 * hs, so, 0, yT - 0.1 * hs, zT + 0.4 * hs, 0.75, 0.62, 0.75);                                            // le bout du nez sombre
      boule(g, 0.08 * hs, so, 0, yT + 0.19 * hs, zT + 0.22 * hs, 1.9, 0.5, 0.7);                                             // le bandeau du front
    });
    for (const s of COTES) {
      // (les flancs cuivrés : voir la selle plus bas)
      for (const av of [1, -1]) tube(g, jl * 1.15, jl * 1.15, 0.09, so, s * W * 0.3 * 1.03, 0.2, av * L * 0.4 + (av > 0 ? 0.03 : -0.05)).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // chaussettes sombres
    }
    boule(g, 0.5, o.cFlanc ?? 0xd8b98c, 0, yC + H * 0.28, -L * 0.04, W * 0.7, H * 0.44, L * 0.95);                                  // les flancs et le dos couleur de cuivre pâle
    en(g, "queue", () => {
      const kq = st >= 2 ? 1.3 : 1;
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.12, zq - 0.15], [0, yq - 0.4 * kq, zq - 0.22]], 0.04, 0.03, o.c);
      boule(g, 0.1 * kq, so, 0, yq - 0.5 * kq, zq - 0.22, 0.9, 1.7, 0.9);                                                   // la houppe sombre
    });
    if (st >= 2) {
      boule(g, 0.4, o.cCriniere ?? 0xd8c9a8, 0, yC + H * 0.4, L * 0.28, W * 0.5, 0.55, 0.9);                                  // la bosse des épaules
      for (let i = 0; i < 7; i++) { const u = i / 6; pic(g, 0.05, 0.13, so, 0, yT + 0.2 * hs - u * (yT - yC - H * 0.2) * 0.8, zT - 0.14 - u * (zT - L * 0.3) * 0.9, 0, 1, -0.5, 5); }   // la crinière de la nuque
      LU(g, 0.05, 0xffd070, 0, yC + H * 0.5 - 0.02, L * 0.1, 0.5, 0.4, 3.0, 0.4);                                              // une raie dorée sur le dos
      for (const s of COTES) plaque(g, s * W * 0.45, yC + H * 0.05, L * 0.1, s, 0.4, 0, 0.13, 0.11, 0xc2cfdc, 0x5d4636, LAIT, 4);
    }
  });
  ANIM.oryxM = ANIMQ;

  // ---------- 180 : le buffle (4 stades) : fer sombre bleuté, museau de bronze, étoile crème au front, oreilles en côté ; les cornes grandissent, puis bouclier et plaques d'acier ----------
  FORMES.buffleM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, jl, zMus } = m, S = st, cc = o.cCornes ?? 0xd9c7a0, k = [0.28, 0.6, 1.0, 1.3][S - 1], fr = o.cFrange ?? 0x2e323e;
    en(g, "tete", () => {
      for (const s of COTES) {
        const f = (a, b, d) => [s * a * hs * (0.5 + 0.5 * k), yT + b * hs * k, zT + d * hs * k];
        const pts = [f(0.2, 0.17, -0.04), f(0.42, 0.14, -0.1), f(0.64, 0.14, -0.22), f(0.8, 0.22, -0.4), f(0.82, 0.34, -0.62), f(0.7, 0.42, -0.8)];
        corne(g, pts, 0.105 * hs * Math.min(1, 0.55 + 0.45 * k), 0.02 * hs, cc, S >= 2 ? BRONZE : null, S >= 3 ? 3 : 2);                                    // la corne en croissant
        if (S >= 2) { const q = pts[5]; lustre(boule(g, 0.03 * hs, o.cPointes ?? 0xf0f4f8, q[0], q[1], q[2], 1, 1.4, 1), 0xf0f4f8); }
        boule(g, 0.14 * hs, o.cOreilles ?? o.c, s * 0.36 * hs, yT + 0.0, zT - 0.12, 1.5, 0.45, 0.8).rotation.z = -s * 0.22;        // l'oreille, à l'horizontale
        boule(g, 0.085 * hs, 0xc79a8b, s * 0.38 * hs, yT - 0.01, zT - 0.1, 1.2, 0.3, 0.6).rotation.z = -s * 0.22;
        boule(g, 0.075 * hs, 0x8a6a4a, s * 0.12 * hs, yT - 0.1 * hs, zMus + 0.1 * hs, 0.9, 1.1, 0.7);                              // les narines
      }
      boule(g, 0.2 * hs, o.cMuseau ?? 0xa77d58, 0, yT - 0.1 * hs, zMus - 0.02, 1.05, 0.8, 0.85);                                     // le large museau de bronze
      boule(g, 0.17 * hs, o.c, 0, yT + 0.15 * hs, zT + 0.05, 1.1, 0.8, 1.0);                                                         // le front
      boule(g, 0.06 * hs, 0xe8dcc4, 0, yT + 0.14 * hs, zT + 0.27 * hs, 0.8, 1.2, 0.5);                                               // l'étoile crème du front
      if (S >= 2) boule(g, 0.17 * hs, fr, 0, yT + 0.26 * hs, zT - 0.05, 1.4, 0.55, 0.9);                                              // la mèche entre les cornes
      if (S >= 4) {                                                                                                                  // le bouclier d'acier du front, avec une pierre qui luit doucement
        plaque(g, 0, yT + 0.2 * hs, zT + 0.19 * hs, 0, 0.5, 1, 0.17 * hs, 0.14 * hs, 0xc3cdd8, 0x4a5362, LAIT, 6);
        LU(g, 0.04 * hs, 0xffc060, 0, yT + 0.22 * hs, zT + 0.25 * hs, 1, 1, 0.6, 0.6);
      }
    });
    for (const s of COTES) for (const av of [1, -1]) tube(g, jl * 1.12, jl * 1.12, 0.1, o.cChaussettes ?? 0xe8dcc4, s * W * 0.3 * 1.03, 0.15, av * L * 0.4 + (av > 0 ? 0.03 : -0.06)).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // chaussettes crème
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.14, zq - 0.12], [0, yq - 0.5, zq - 0.17]], 0.045, 0.03, o.c);
      boule(g, 0.1, fr, 0, yq - 0.58, zq - 0.17, 1, 1.7, 1);
    });
    boule(g, 0.4, o.c, 0, yC + H * 0.4, L * 0.22, W * 0.7, H * (0.38 + 0.06 * S), 0.8);                                              // la bosse des épaules, qui monte avec l'âge
    if (S >= 3) {
      boule(g, 0.45, fr, 0, yC + H * 0.34, L * 0.2, W * 0.72, H * 0.4, 0.6);                                                          // la crinière épaisse
      for (const s of COTES) for (let i = 0; i < 3; i++) pic(g, 0.06, 0.18, fr, s * W * (0.08 + 0.1 * i), yC + H * 0.5, L * 0.12 - i * 0.15, 0, 1, -0.6, 5);   // poils raides du dos
    }
    if (S >= 4) for (const s of COTES) {                                                                                             // de vraies plaques d'acier : épaule et hanche, avec rivets de laiton
      plaque(g, s * W * 0.43, yC + H * 0.22, L * 0.2, s, 0.45, 0.05, 0.27, 0.25, 0xc4cfda, 0x49525f, LAIT, 7);
      plaque(g, s * W * 0.42, yC + H * 0.16, -L * 0.28, s, 0.35, -0.1, 0.23, 0.21, 0xb6c3d0, 0x49525f, LAIT, 6);
    }
    if (S === 3) for (const s of COTES) plaque(g, s * W * 0.43, yC + H * 0.22, L * 0.2, s, 0.45, 0.05, 0.19, 0.17, 0xc8a878, 0x5a4c3a, LAIT, 5);   // une première plaque de bronze
  });
  ANIM.buffleM = ANIMQ;

  // ---------- 187 : le ragondin : lourd et trapu, couleur de bronze, grandes incisives orange qui luisent, museau blanc, longue queue ronde, pieds palmés ----------
  FORMES.ragondinM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, zMus, kMus } = m, K = st >= 2 ? 1.3 : 1, pa = o.cPatine ?? PAT;
    en(g, "tete", () => {
      boule(g, 0.16 * hs, o.cMuseauB ?? 0xf0eadc, 0, yT - 0.1 * hs, zMus - 0.01, 1.15, 0.85, 0.9);                               // le museau clair, gonflé
      for (const s of COTES) {
        boule(g, 0.09 * hs, 0xf6f2e6, s * 0.1 * hs, yT - 0.13 * hs, zMus + 0.03 * hs, 0.9, 0.9, 0.8);
        boule(g, 0.09 * hs, o.cOreilles ?? o.c, s * 0.21 * hs, yT + 0.3 * hs, zT - 0.05, 1, 1, 0.45);                              // les petites oreilles rondes
        boule(g, 0.05 * hs, 0xd6a07a, s * 0.21 * hs, yT + 0.3 * hs, zT - 0.02, 1, 1, 0.4);
        LU(g, 0.04 * hs * K, 0xff9a24, s * 0.03 * hs, yT - 0.22 * hs, zMus + 0.1 * hs, 0.9, 2.2, 0.7, 0.4);                         // les grandes incisives orange
      }
      moustaches(g, 0.1 * hs, yT - 0.1 * hs, zMus + 0.06 * hs, 0.3 * hs, 0xf6f6f2);
      if (st >= 2) for (let i = 0; i < 3; i++) pic(g, 0.05 * hs, 0.17 * hs, BRONZE, 0, yT + 0.28 * hs, zT + 0.08 - i * 0.1, 0, 1, -0.4 - i * 0.2, 5);   // petite crête de bronze
    });
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.06, zq - 0.3 * K], [0, yq - 0.2, zq - 0.62 * K], [0, yq - 0.2, zq - 0.95 * K], [0, yq - 0.12, zq - 1.2 * K]], 0.075 * K, 0.025, 0x5d5744, 7);
      for (let i = 1; i < 6; i++) boule(g, 0.04 * K, 0x4a4636, 0, yq - 0.03 - i * 0.035, zq - 0.1 - i * 0.18 * K, 1.4, 0.5, 0.5);   // la longue queue ronde, qui traîne
    });
    for (const s of COTES) {                                                                                                       // les pieds arrière : grands, palmés
      boule(g, 0.1, o.cPieds ?? 0x6e5a40, s * W * 0.3, 0.04, -L * 0.4 + 0.12, 1.1, 0.32, 1.9);
      for (const d of [-1, 0, 1]) boule(g, 0.03, 0xeee6d2, s * W * 0.3 + d * 0.05, 0.03, -L * 0.4 + 0.3, 0.8, 0.6, 1.2).userData.p = "patteAr" + cote(s);
    }
    boule(g, 0.5, o.cDos ?? 0x8b6238, 0, yC + H * 0.3, -L * 0.05, W * 0.74, H * 0.42, L * 1.0);                                 // le dos plus sombre, comme du bronze
    if (st >= 2) for (let i = 0; i < 7; i++) { const t = -0.5 + i * 0.16, p = peau(m)(t, Math.PI / 2 - 0.2 + (i % 2) * 0.4, 1.0); lueur(g, 0.05 + 0.02 * (i % 3), pa, p[0], p[1] + 0.01, p[2], 1, 0.4, 1, 0.3); }   // taches de patine vert-de-gris
  });
  ANIM.ragondinM = ANIMQ;

  // ---------- 71 (3e stade) : le rhinocéros blanc géant Enclumastre : de vraies plaques d'acier rivetées sur les épaules, les flancs et la croupe, corne polie à bague de bronze ----------
  FORMES.rhinoBlancM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, zMus } = m, pe = peau(m), cp = o.cPlaque ?? 0xe3eaf2, cbo = o.cBord ?? 0x4a5666, riv = o.cRivet ?? 0xd5a05c;
    en(g, "tete", () => {
      boule(g, 0.3 * hs, o.cLevre ?? 0xc9d2dc, 0, yT - 0.15 * hs, zMus + 0.06, 1.15, 0.6, 0.85);                                  // la large lèvre carrée
      boule(g, 0.14 * hs, 0xa8b4c2, 0, yT + 0.2 * hs, zT - 0.02, 1.7, 0.8, 1.1);                                                    // l'arcade
      for (const s of COTES) {
        pointe(g, 0.1 * hs, 0.32 * hs, o.cOreilles ?? o.c, s * 0.25 * hs, yT + 0.3 * hs, zT - 0.1, 0.1, -s * 0.3, 0, 6);
        pointe(g, 0.06 * hs, 0.2 * hs, BRONZE, s * 0.25 * hs, yT + 0.31 * hs, zT - 0.07, 0.1, -s * 0.3, 0, 6);
        plaque(g, s * 0.285 * hs, yT + 0.02 * hs, zT + 0.12 * hs, s, 0.1, 0.2, 0.1 * hs, 0.1 * hs, cp, cbo, riv, 4);                // une plaque à la joue
      }
      const cn = lustre(pic(g, 0.15 * hs, 0.5 * hs, o.cCornes ?? 0xcfd8e2, 0, yT + 0.03 * hs, zMus - 0.06, 0, 1, 1.25, 12), 0xcfd8e2);   // la grande corne polie
      const ba = lustre(pic(g, 0.17 * hs, 0.09 * hs, BRONZE, 0, yT + 0.0 * hs, zMus - 0.1, 0, 1, 1.25, 12), BRONZE);                  // la bague de bronze à sa base
      pic(g, 0.08 * hs, 0.2 * hs, o.cCornes ?? 0xcfd8e2, 0, yT + 0.17 * hs, zT + 0.2, 0, 1, -0.2, 8);                                // la petite corne de derrière
      LU(g, 0.03 * hs, 0xfff0b0, 0, yT + 0.03 * hs + 0.5 * hs * 0.72, zMus - 0.06 + 0.5 * hs * 0.9, 1, 1, 1, 0.6);                    // le bout de corne qui brille
    });
    for (const s of COTES) {
      const q1 = pe(0.5, 0.42, 1.0), q2 = pe(0.0, 0.5, 1.0), q3 = pe(-0.52, 0.38, 1.0);
      plaque(g, s * q1[0], q1[1], q1[2], s * q1[3], q1[4], q1[5], 0.4, 0.42, cp, cbo, riv, 6);                                      // l'épaulière
      plaque(g, s * q2[0], q2[1], q2[2], s * q2[3], q2[4], q2[5], 0.36, 0.34, cp, cbo, riv, 6);                                     // la plaque du flanc
      plaque(g, s * q3[0], q3[1], q3[2], s * q3[3], q3[4], q3[5], 0.36, 0.4, cp, cbo, riv, 6);                                      // la croupière
    }
    for (let i = 0; i < 4; i++) { const p = pe(-0.45 + i * 0.3, Math.PI / 2, 1.02); lustre(boule(g, 0.05, riv, p[0], p[1] + 0.02, p[2], 1, 0.8, 1), riv); }   // la rangée de rivets du dos
    boule(g, 0.4, o.c, 0, yC + H * 0.38, L * 0.25, W * 0.7, 0.75, 0.9);                                                              // la bosse de la nuque
    en(g, "queue", () => { courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.1, zq - 0.15], [0, yq - 0.35, zq - 0.2]], 0.045, 0.03, o.c); boule(g, 0.07, 0x5c6878, 0, yq - 0.42, zq - 0.2, 1, 1.6, 1); });
    for (const s of COTES) for (const av of [1, -1]) lustre(tube(g, m.jl * 1.28, m.jl * 1.28, 0.05, riv, s * W * 0.3 * 1.03, 0.2, av * L * 0.4 + (av > 0 ? 0.03 : -0.05)), riv).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // bracelet de bronze aux chevilles
  });
  ANIM.rhinoBlancM = ANIMQ;

  // ---------- 74 (3e stade) : le grand lynx cuivré Cuivrarque : dos de cuivre poli, fraise de poils, longs pinceaux aux oreilles, taches de patine, queue à bout noir ----------
  FORMES.lynxCuivreM = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, jl } = m, pa = o.cPatine ?? PAT, pe = peau(m);
    en(g, "tete", () => {
      oeilChat(g, hs, yT, zT, 0xe0c030, true);
      for (const s of COTES) {
        pointe(g, 0.13 * hs, 0.38 * hs, o.cOreilles ?? o.c, s * 0.17 * hs, yT + 0.31 * hs, zT - 0.02, 0, -s * 0.18, 0, 6);          // les grandes oreilles triangulaires
        pointe(g, 0.075 * hs, 0.25 * hs, C.creme, s * 0.165 * hs, yT + 0.3 * hs, zT + 0.03, 0, -s * 0.18, 0, 6);
        pic(g, 0.055, 0.25 * hs, 0x1c1c20, s * 0.2 * hs, yT + 0.4 * hs, zT - 0.02, -s * 0.2, 1, 0, 5);                              // de longs pinceaux noirs
        lueur(g, 0.03, pa, s * 0.148 * hs, yT + 0.66 * hs, zT - 0.02, 0.8, 1.7, 0.8, 0.5);                           // le bout patiné qui luit
        for (let i = 0; i < 5; i++) pic(g, 0.05 * hs, (0.12 + (i % 2) * 0.04) * hs, o.cFraise ?? 0xf0d4a8, s * 0.24 * hs, yT - 0.0 * hs - i * 0.04 * hs, zT - 0.06 - i * 0.04, s * 0.7, -0.3 - i * 0.1, -1.0, 5);   // la fraise des joues
        boule(g, 0.11 * hs, 0xf0d8b0, s * 0.1 * hs, yT - 0.12 * hs, zT + 0.37 * hs, 1, 0.8, 1);                                      // le museau clair
      }
      moustaches(g, 0.11 * hs, yT - 0.1 * hs, zT + 0.43 * hs, 0.3 * hs, 0xf8f4ea);
      boule(g, 0.04 * hs, 0xe0a0a0, 0, yT - 0.04 * hs, zT + 0.45 * hs, 1.2, 0.8, 0.8);
      for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; pic(g, 0.06 * hs, 0.13 * hs, o.cFraise ?? 0xf0d4a8, Math.cos(a) * 0.3 * hs, yT - 0.22 * hs, zT - 0.12, Math.cos(a) * 0.5, -0.6, -0.5, 5); }
    });
    lustre(boule(g, 0.5, o.cSelle ?? 0xdc8b46, 0, yC + H * 0.3, -L * 0.04, W * 0.64, H * 0.4, L * 1.0), 0xdc8b46);               // le dos de cuivre poli
    for (let i = 0; i < 10; i++) { const p = pe(-0.6 + i * 0.13, 0.35 + (i % 3) * 0.4, 1.0); plat(g, 0.045 + 0.02 * (i % 2), i % 3 ? 0x5b3a22 : pa, p[0], p[1], p[2], p[3], p[4], p[5], 1, 0.3); plat(g, 0.045, i % 3 ? 0x5b3a22 : pa, -p[0], p[1], p[2], -p[3], p[4], p[5], 1, 0.3); }   // taches brunes et patine
    en(g, "queue", () => { courbe(g, [[0, yq, zq + 0.05], [0, yq + 0.02, zq - 0.15]], 0.07, 0.08, o.c); boule(g, 0.1, 0x1c1c20, 0, yq + 0.02, zq - 0.2, 0.9, 0.9, 1.3); });   // queue courte à bout noir
    boule(g, 0.34, o.cPoitrail ?? C.creme, 0, yC - H * 0.12, L * 0.43, 0.9, 1.0, 0.7);
    for (const s of COTES) plaque(g, s * W * 0.43, yC + H * 0.18, L * 0.28, s, 0.35, 0.1, 0.12, 0.11, 0xd89a58, 0x6a3f1e, 0xffe9a0, 5);   // épaulières de cuivre
    for (const s of COTES) for (const av of [1, -1]) boule(g, jl * 1.35, o.cPattes ?? 0xd28f50, s * W * 0.3 * 1.03, 0.09, av * L * 0.4 + 0.05, 1.0, 0.6, 1.4).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // les grosses pattes velues
  });
  ANIM.lynxCuivreM = ANIMQ;

  // ---------- 78 (3e stade) : Dosargent, le gorille au dos argenté : se tient DROIT, torse en avant, bras fléchis aux poings serrés, grand manteau d'argent poli, bracelets de bronze ----------
  FORMES.gorilleMetal = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, peauV = o.cVisage ?? 0x6a5244, ar = o.cSelle ?? ARGENT, br = o.cBracelet ?? BRONZE;
    for (const s of COTES) {                                                                                                      // les jambes : cuisse, genou, jambe, pied à orteils
      en(g, "patteAr" + cote(s), () => {
        boule(g, 0.27, c, s * 0.3, 0.9, -0.03, 0.95, 1.2, 1.1);
        lien(g, [s * 0.3, 0.86, 0.0], [s * 0.33, 0.46, 0.12], 0.21, 0.15, c, 8); boule(g, 0.16, c, s * 0.33, 0.46, 0.12);
        lien(g, [s * 0.33, 0.46, 0.12], [s * 0.34, 0.12, 0.14], 0.15, 0.13, o.cBas ?? c, 8);
        boule(g, 0.17, o.cBas ?? c, s * 0.34, 0.07, 0.28, 1.05, 0.5, 1.7);
        for (const d of [-1, 0, 1]) boule(g, 0.055, peauV, s * 0.34 + d * 0.085, 0.06, 0.5, 1, 0.8, 1);
      });
    }
    boule(g, 0.58, c, 0, 1.4, 0.0, 1.05, 1.0, 0.86);                                                                               // le torse large
    boule(g, 0.46, c2, 0, 1.05, 0.12, 0.95, 0.85, 0.82);                                                                           // le ventre
    boule(g, 0.3, peauV, 0, 1.45, 0.38, 1.1, 1.0, 0.4);                                                                           // le torse nu, bombé
    for (const s of COTES) boule(g, 0.22, peauV, s * 0.2, 1.52, 0.33, 1.0, 0.8, 0.5);                                              // les pectoraux
    lustre(boule(g, 0.62, ar, 0, 1.62, -0.22, 1.3, 0.7, 0.9), ar);                                                                 // le grand manteau d'argent, du cou à la croupe
    lustre(boule(g, 0.42, ar, 0, 1.12, -0.38, 1.15, 0.75, 0.7), ar);
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; pic(g, 0.07, 0.3, i % 2 ? 0xc3ccd6 : ar, Math.cos(a) * 0.55, 1.1 + Math.sin(a) * 0.12, -0.5 - Math.sin(a) * 0.1, Math.cos(a) * 0.4, -0.8, -0.5, 5); }   // les poils d'argent qui retombent
    for (const s of COTES) {
      en(g, "patteAv" + cote(s), () => {                                                                                         // les bras : épaule, coude fléchi, avant-bras, poing
        boule(g, 0.32, c, s * 0.66, 1.68, 0.0, 0.95, 0.95, 1.0);
        lien(g, [s * 0.66, 1.64, 0.0], [s * 0.82, 1.2, 0.14], 0.23, 0.19, c, 9); boule(g, 0.19, c, s * 0.82, 1.2, 0.14);
        lien(g, [s * 0.82, 1.2, 0.14], [s * 0.72, 0.8, 0.4], 0.19, 0.22, c, 9);
        lustre(tube(g, 0.235, 0.235, 0.1, br, s * 0.74, 0.86, 0.37, 0.4, s * 0.15), br);                                            // le bracelet de bronze
        boule(g, 0.22, peauV, s * 0.7, 0.68, 0.46, 1.0, 0.95, 1.05);                                                                // le poing
        for (const d of [-1, 0, 1]) boule(g, 0.065, peauV, s * 0.7 + d * 0.1, 0.62, 0.64, 1, 1, 1);
        for (let i = 0; i < 4; i++) pic(g, 0.055, 0.2, ar, s * (0.84 + i * 0.01), 1.1 - i * 0.14, 0.04 + i * 0.02, s * 0.3, -1, 0.1, 5);   // les poils d'argent du bras
        plaque(g, s * 0.9, 1.74, 0.0, s, 0.7, 0.05, 0.2, 0.17, 0xc9d3de, 0x4b5362, 0xe0a860, 5);                                   // l'épaulière d'acier
      });
    }
    en(g, "tete", () => {
      const yT = 2.1, zT = 0.4;
      lien(g, [0, 1.7, 0.0], [0, yT - 0.05, zT - 0.12], 0.36, 0.27, c, 9);
      boule(g, 0.31, c, 0, yT, zT, 1.0, 0.95, 1.05);                                                                                // le crâne
      boule(g, 0.17, c, 0, yT + 0.27, zT - 0.08, 0.7, 1.0, 1.9);                                                                     // la crête du crâne
      lustre(boule(g, 0.09, ar, 0, yT + 0.4, zT - 0.08, 0.6, 0.5, 1.9), ar);                                                         // un reflet d'argent sur la crête
      boule(g, 0.24, peauV, 0, yT - 0.04, zT + 0.2, 1.0, 0.95, 0.75);                                                                // le visage
      boule(g, 0.17, 0x7c6150, 0, yT - 0.14, zT + 0.36, 1.1, 0.8, 0.8);                                                              // le museau
      boule(g, 0.07, c, 0, yT + 0.1, zT + 0.34, 3.0, 0.45, 0.6);                                                                     // l'arcade
      for (const s of COTES) {
        boule(g, 0.045, 0x2a1e18, s * 0.06, yT - 0.12, zT + 0.5, 1.2, 0.7, 0.8);                                                     // les narines
        boule(g, 0.085, peauV, s * 0.33, yT - 0.02, zT - 0.02, 0.6, 1, 0.8);                                                         // les petites oreilles
        boule(g, 0.06, 0xfff0d8, s * 0.1, yT + 0.03, zT + 0.37);
        boule(g, 0.04, 0x1a1210, s * 0.1, yT + 0.03, zT + 0.41, 1, 1, 0.6, true);
        boule(g, 0.014, 0xffffff, s * 0.1 + 0.015, yT + 0.05, zT + 0.435);
        boule(g, 0.05, c, s * 0.14, yT - 0.18, zT + 0.2, 1, 0.8, 0.9);                                                               // les joues
      }
      boule(g, 0.02, 0x3a2820, 0, yT - 0.22, zT + 0.46, 3.5, 0.6, 0.8);                                                               // le petit sourire
    });
    marquerTete(g, 2.1, 0.4, 0.32, 1.78, 0.1, -0.5);
    return g;
  };
  ANIM.gorilleMetal = () => { const p = { tete: [0, 1.9, 0.1] }; for (const s of COTES) { p["patteAr" + cote(s)] = [s * 0.3, 0.9, 0]; p["patteAv" + cote(s)] = [s * 0.66, 1.66, 0]; } return { mode: "bipede", p, c: () => null }; };

  // ====================================================================================================
  // LES OISEAUX : oiseauMetal = oiseau soigné (pattes à genou et doigts, ailes à plumes, cou en S, becs variés, queue) ; crête, plumes et reflets ajoutés par chaque espèce
  // Options : c c2 cAiles cTete cCou cPattes cBec ; rond ; jambe ; cou (0 = court, 1 = long) ; tete ; bec (court, fort, lame, faux) ; becL ; grosYeux ; queue (courte, longue, aucune) ; cQueue
  // ====================================================================================================
  const brill = lustre;
  function oiseauMetal(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cTe = o.cTete ?? c, cCo = o.cCou ?? cTe, cPa = o.cPattes ?? 0x3a3a3e, hs = o.tete || 1, J = o.jambe ?? 0.3;
    const rond = !!o.rond, N = o.cou || 0, yC = J + 0.5, bx = rond ? 0.5 : 0.42;
    // ---- le corps ----
    if (rond) boule(g, 0.55, c, 0, yC + 0.08, 0, 1, 1.3, 1); else boule(g, 0.5, c, 0, yC, -0.02, 0.8, 0.82, 1.3);
    boule(g, 0.4, c2, 0, yC - 0.04, 0.2, 0.7, rond ? 1.05 : 0.7, 0.8);
    // ---- les pattes : cuisse emplumée, genou, patte fine, quatre doigts ----
    for (const s of COTES) en(g, "patte" + cote(s), () => {
      const X = s * 0.16, k = o.pattesK || 1;
      boule(g, 0.15, c2, X, yC - 0.3, 0.0, 0.8, 1.3, 1.1);
      lien(g, [X, J + 0.1, 0.0], [X, J * 0.5, -0.04], 0.04 * k, 0.034 * k, cPa, 6);
      boule(g, 0.05 * k, cPa, X, J * 0.5, -0.04);
      lien(g, [X, J * 0.5, -0.04], [X, 0.04, 0.07], 0.034 * k, 0.03 * k, cPa, 6);
      for (const a of [-0.55, 0, 0.55]) pointe(g, 0.024 * k, 0.15, cPa, X + Math.sin(a) * 0.07, 0.03, 0.16, Math.PI / 2, 0, a, 5);
      pointe(g, 0.02 * k, 0.09, cPa, X, 0.03, -0.01, -Math.PI / 2, 0, 0, 5);
    });
    // ---- les ailes : épaule, couvertures, grandes plumes ----
    const nb = o.plumesAiles ?? (grand ? 4 : 2);
    for (const s of COTES) en(g, "aile" + cote(s), () => {
      const wx = s * (bx + 0.02);
      boule(g, 0.4, cA, wx, yC + 0.05, -0.08, 0.26, 0.74, 1.18);
      if (o.cCouv) lustre(boule(g, 0.24, o.cCouv, wx + s * 0.02, yC + 0.16, -0.02, 0.2, 0.6, 1.0), o.cCouv);
      for (let i = 0; i < nb; i++) { const m = boule(g, 0.1, o.cBoutAiles ?? cA, wx + s * 0.02, yC - 0.1 - i * 0.05, -0.36 - i * 0.1, 0.38, 0.7, 2.2 + 0.2 * i); m.rotation.x = 0.22; if (i === nb - 1 && o.cBoutLueur) lueur(g, 0.05, o.cBoutLueur, wx + s * 0.02, yC - 0.14 - i * 0.05, -0.36 - i * 0.1 - 0.2 - 0.04 * i, 0.4, 0.5, 1.8, 0.5); }
    });
    // ---- le cou et la tête ----
    const yT = yC + (rond ? 0.74 : 0.46) + N * 0.85, zT = (rond ? 0.1 : 0.42) + N * 0.08;
    let n0 = g.children.length;
    if (N > 0) {
      const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([0, yC + 0.22 + (yT - 0.05 - yC - 0.22) * t, 0.3 + (zT - 0.3) * t - 0.2 * N * Math.sin(t * Math.PI * 2) * (1 - 0.3 * t)]); }
      for (let i = 0; i < pts.length - 1; i++) { const r1 = (0.17 - 0.09 * i / 8) * (o.couK || 1), r2 = (0.17 - 0.09 * (i + 1) / 8) * (o.couK || 1); lien(g, pts[i], pts[i + 1], r1, r2, i < 4 ? (o.cCouBas ?? cCo) : cCo, 10); boule(g, r2 * 0.99, i < 4 ? (o.cCouBas ?? cCo) : cCo, pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]); }
    }
    boule(g, 0.3 * hs, cTe, 0, yT, zT);
    for (const s of COTES) boule(g, 0.13 * hs, o.cJoues ?? cTe, s * 0.19 * hs, yT - 0.07 * hs, zT + 0.1 * hs, 0.8, 0.9, 0.9);
    const bec = o.bec || "court", cb = o.cBec ?? 0x3a3a3e, bL = o.becL || 1, z0 = zT + 0.27 * hs;
    if (bec === "court") { pointe(g, 0.09 * hs, 0.25 * hs * bL, cb, 0, yT - 0.03 * hs, z0 + 0.1 * hs, Math.PI / 2, 0, 0, 8); boule(g, 0.05 * hs, cb, 0, yT - 0.1 * hs, z0, 1.1, 0.5, 1.3); }
    if (bec === "fort") { lustre(pointe(g, 0.13 * hs, 0.5 * hs * bL, cb, 0, yT - 0.04 * hs, z0 + 0.18 * hs, Math.PI / 2, 0, 0, 9), cb); boule(g, 0.085 * hs, cb, 0, yT + 0.03 * hs, z0, 1.3, 0.8, 1.3); boule(g, 0.07 * hs, 0x5a6070, 0, yT - 0.1 * hs, z0, 1, 0.5, 1.4); }
    if (bec === "lame") { const m = lustre(pointe(g, 0.075 * hs, 0.95 * hs * bL, cb, 0, yT - 0.03 * hs, z0 + 0.47 * hs * bL, Math.PI / 2, 0, 0, 4), cb); m.scale.x = 0.55; m.rotation.z = Math.PI / 4; }
    if (bec === "faux") {
      const k = bL, pts = [[0, yT - 0.02 * hs, z0 - 0.04], [0, yT - 0.01 * hs, z0 + 0.3 * k * hs], [0, yT - 0.07 * hs, z0 + 0.55 * k * hs], [0, yT - 0.2 * hs, z0 + 0.72 * k * hs], [0, yT - 0.36 * hs, z0 + 0.8 * k * hs]];
      for (let i = 0; i < 4; i++) lustre(lien(g, pts[i], pts[i + 1], (0.075 - i * 0.016) * hs, (0.075 - (i + 1) * 0.016) * hs, cb, 7), cb);
    }
    yeux(g, 0.13 * hs, yT + 0.06 * hs, zT + 0.22 * hs, (o.grosYeux ? 0.085 : 0.062) * hs, o.grosYeux);
    etiq(g, n0, "tete");
    // ---- la queue ----
    n0 = g.children.length;
    const q = o.queue || "courte", cq = o.cQueue ?? cA, plume = (x, y, z, r, sx, sy, sz, rz, rx, col) => { const m = boule(g, r, col, x, y, z, sx, sy, sz); m.rotation.z = rz; m.rotation.x = rx; return m; };
    if (q === "courte") for (let i = 0; i < 3; i++) plume((i - 1) * 0.09, yC + 0.1 + (rond ? 0.1 : 0), -0.46 - (rond ? 0.08 : 0), 0.12, 0.35, 1.7 + (i === 1 ? 0.3 : 0), 0.6, -(i - 1) * 0.5, -0.65, cq);
    if (q === "longue") for (let i = 0; i < 5; i++) { const m = plume((i - 2) * 0.075, yC + 0.0, -0.64, 0.12, 0.4, 0.22, 3.2, 0, 0, i % 2 ? cq : (o.cQueue2 ?? cq)); m.rotation.y = (i - 2) * 0.1; if (o.cBoutQueue) lueur(g, 0.055, o.cBoutQueue, (i - 2) * 0.075 + (i - 2) * 0.09, yC, -1.02, 0.8, 0.5, 1.6, 0.5); }
    etiq(g, n0, "queue");
    marquerTete(g, yT, zT, 0.3 * hs, yT - 0.25 * hs, zT - 0.12, -1.2);
    g.userData.m = { yCorps: yC, yTete: yT, zTete: zT, jambe: J, pliees: true, hs, bx, N };
    return g;
  }
  const formeO = extra => (o, grand, stade) => { const g = oiseauMetal(o, grand, stade); if (extra) extra(g, o, grand, stade, g.userData.m); return fin(g); };
  const ANIMO = (o, grand, g) => { const u = g.userData.m, yc = u.yCorps, J = u.jambe, p = { tete: [0, yc + 0.35, 0.15], queue: [0, yc, -0.5] };
    for (const sx of COTES) { p["aile" + cote(sx)] = [sx * 0.3, yc + 0.3, -0.02]; p["patte" + cote(sx)] = [sx * 0.16, J + 0.1, 0.05]; }
    return { mode: "oiseau", p, vol: { amp: 1.1, pend: true, vite: 11 }, c: () => null }; };

  // ---------- 181 : la corneille mantelée : petit rond gris à calotte sombre -> corneille à capuchon, ailes et queue noir d'acier à reflets bleus, bec robuste ----------
  FORMES.corneilleM = formeO((g, o, grand, st, m) => {
    const { yCorps: yC, yTete: yT, zTete: zT, hs, bx } = m, sombre = o.cSombre ?? 0x2b3140, ref = o.cReflet ?? 0x4a78b8;
    en(g, "tete", () => {
      for (let i = 0; i < 4; i++) pic(g, 0.035 * hs, 0.14 * hs, sombre, (i - 1.5) * 0.045 * hs, yT + 0.1 * hs, zT + 0.26 * hs, 0, 0.4, 1, 4);             // les soies au-dessus du bec
      if (st === 1) { for (let i = 0; i < 3; i++) pic(g, 0.05 * hs, 0.14 * hs, 0x6a7282, (i - 1) * 0.07, yT + 0.27 * hs, zT - 0.05, (i - 1) * 0.3, 1, -0.4, 4); }   // le duvet de la nuque
      else {
        for (let i = 0; i < 3; i++) pic(g, 0.06 * hs, 0.2 * hs, sombre, (i - 1) * 0.1 * hs, yT + 0.2 * hs, zT - 0.12, 0, 1, -0.9, 5);                    // la nuque ébouriffée
        for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI; pic(g, 0.06, 0.2, sombre, Math.cos(a) * 0.2 * hs, yT - 0.2 * hs, zT + 0.05, Math.cos(a) * 0.5, -0.7, 0.9, 5); }   // la gorge hirsute
        lustre(boule(g, 0.1 * hs, ref, 0, yT + 0.16 * hs, zT - 0.02, 1.3, 0.55, 1.5), ref);                                                           // le reflet bleu sur la tête
      }
    });
    if (st >= 2) {
      for (const s of COTES) {
        lustre(boule(g, 0.4, ref, s * (bx + 0.03), yC + 0.05, -0.1, 0.2, 0.6, 1.0), ref).userData.p = "aile" + cote(s);                                    // les reflets bleu acier des ailes
        lustre(boule(g, 0.2, 0x58b0a8, s * (bx + 0.05), yC + 0.0, -0.3, 0.16, 0.4, 0.9), 0x58b0a8).userData.p = "aile" + cote(s);                           // et un reflet vert d'eau
      }
      lustre(boule(g, 0.26, sombre, 0, yC + 0.08, 0.5, 0.75, 0.5, 0.6), sombre).userData.p = "corps";                                                     // le plastron sombre
      lustre(boule(g, 0.45, 0xb5bdc9, 0, yC - 0.08, 0.12, 0.62, 0.55, 0.8), 0xb5bdc9);
    } else {
      for (const s of COTES) boule(g, 0.1, 0x5a6270, s * 0.19, yC + 0.55, 0.18, 1, 1, 0.8);
    }
  });
  ANIM.corneilleM = ANIMO;

  // ---------- 185 : le héron : poussin duveteux au cou déjà long -> héron cendré, cou en S blanc, aigrettes noires, bec en lame d'acier, plumes lancéolées ----------
  FORMES.heronM = formeO((g, o, grand, st, m) => {
    const { yCorps: yC, yTete: yT, zTete: zT, hs, bx } = m, noir = o.cNoir ?? 0x242a36, G = st >= 2;
    en(g, "tete", () => {
      if (G) {
        for (const s of COTES) lien(g, [s * 0.05, yT + 0.1 * hs, zT + 0.26 * hs], [s * 0.2 * hs, yT + 0.13 * hs, zT - 0.06], 0.035, 0.022, noir, 5);          // la bande noire de l'œil à la nuque
        for (let i = 0; i < 3; i++) lien(g, [0, yT + 0.2 * hs, zT - 0.06], [(i - 1) * 0.06, yT + 0.06 * hs - i * 0.04, zT - 0.78 + i * 0.1], 0.03, 0.006, noir, 5);   // les trois longues aigrettes
        LU(g, 0.035, 0xf0d050, 0, yT + 0.02 * hs, zT + 0.3 * hs, 1, 1, 0.8, 0.4);                                                                   // la tache jaune près du bec
      } else for (let i = 0; i < 5; i++) pic(g, 0.032 * hs, 0.16 * hs, 0xe8eef6, (i - 2) * 0.04, yT + 0.26 * hs, zT - 0.04, (i - 2) * 0.25, 1, -0.5, 4);        // la houppette de duvet
    });
    if (G) {
      for (let i = 0; i < 7; i++) pic(g, 0.04, 0.42, i % 2 ? 0xf6f8fa : 0xdce4ee, (i - 3) * 0.055, yC + 0.42 - (i % 2) * 0.12, 0.48 + (i % 2) * 0.03, (i - 3) * 0.1, -1, 0.5, 4);   // les plumes lancéolées de la poitrine
      for (const s of COTES) { boule(g, 0.07, noir, s * 0.36, yC + 0.22, 0.12, 0.5, 0.8, 2.4); lustre(boule(g, 0.4, o.cCouv ?? 0x7f93ad, s * (bx + 0.03), yC + 0.06, -0.14, 0.2, 0.55, 1.3), o.cCouv ?? 0x7f93ad).userData.p = "aile" + cote(s); }
      for (let i = 0; i < 3; i++) boule(g, 0.03, noir, 0, yT - 0.2 - i * 0.14, zT + 0.02 + i * 0.03, 0.7, 1.4, 0.5).userData.p = "corps";                       // taches noires sur le cou
    } else boule(g, 0.33, 0xc8d4e2, 0, yC + 0.02, 0.0, 0.9, 0.9, 1.1);
    en(g, "queue", () => { if (G) { boule(g, 0.3, o.cAiles, 0, yC + 0.0, -0.78, 0.5, 0.3, 1.6); lustre(boule(g, 0.12, 0xdbe3ee, 0, yC + 0.02, -1.05, 0.5, 0.3, 1.5), 0xdbe3ee); } });
  });
  ANIM.heronM = ANIMO;

  // ---------- 188 : l'ibis : poussin blanc à tête grise -> ibis blanc, tête et cou nus noirs, long bec courbé, plumes noires aux reflets de bronze et de vert ----------
  FORMES.ibisM = formeO((g, o, grand, st, m) => {
    const { yCorps: yC, yTete: yT, zTete: zT, hs, bx } = m, sombre = o.cSombre ?? 0x262a34, G = st >= 2;
    en(g, "tete", () => { if (G) lustre(boule(g, 0.07 * hs, 0x56627a, 0, yT + 0.14 * hs, zT - 0.02, 1.0, 0.45, 1.3), 0x56627a); });
    if (G) {
      for (const s of COTES) {
        lustre(boule(g, 0.17, sombre, s * (bx + 0.03), yC + 0.0, -0.45, 0.4, 0.5, 1.4), sombre).userData.p = "aile" + cote(s);
        lustre(boule(g, 0.11, 0x4ab08c, s * (bx + 0.05), yC + 0.0, -0.45, 0.3, 0.4, 1.2), 0x4ab08c).userData.p = "aile" + cote(s);                           // reflet vert
        lustre(boule(g, 0.09, BRONZE, s * (bx + 0.06), yC + 0.07, -0.3, 0.25, 0.4, 1.0), BRONZE).userData.p = "aile" + cote(s);                              // reflet de bronze
      }
      en(g, "queue", () => { for (let i = 0; i < 7; i++) lien(g, [(i - 3) * 0.04, yC + 0.1, -0.5], [(i - 3) * 0.09, yC - 0.3 - (i % 2) * 0.1, -0.88 - (i % 3) * 0.04], 0.04, 0.012, i % 2 ? sombre : 0x3b4a5a, 5); });   // les plumes de la croupe qui retombent
      LU(g, 0.045, 0xe05a40, 0, yT - 0.22, zT + 0.1, 1.4, 0.6, 0.8, 0.4).userData.p = "tete";                                                              // la petite tache rouge sous la gorge
    } else en(g, "queue", () => { for (let i = 0; i < 3; i++) pic(g, 0.04, 0.14, 0xaab0ba, (i - 1) * 0.08, yC + 0.1, -0.5, 0, -0.3, -1, 4); });
  });
  ANIM.ibisM = ANIMO;

  const tache = (g, r, coul, x, y, z, nx, ny, nz, e, brillant) => { const m = plat(g, r, coul, x, y, z, nx, ny, nz, 1, e ?? 0.3); if (brillant) lustre(m, coul); return m; };
  const cb = (g, pts, r1, r2, coul, nom, faces) => { const n = pts.length - 1; for (let i = 0; i < n; i++) { const mm = lien(g, pts[i], pts[i + 1], r1 + (r2 - r1) * i / n, r1 + (r2 - r1) * (i + 1) / n, coul, faces || 7); if (nom) mm.userData.p = nom; } };
  // ====================================================================================================
  // LES ANIMAUX DE LA MER ET DE L'EAU
  // ====================================================================================================
// ====================================================================================================
// un corps en fuseau : une chaîne de boules de l'avant (z0) vers l'arrière (z1) ; renvoie les sections
// a : { y, z0, z1, R, prof(t), c, c2, wx, hy, dy(t), n, tq (à partir de t = tq, les boules font partie de « queue »), bas, br }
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
function peauS(p, phi, s, k) { k = k ?? 1.0; return [s * Math.cos(phi) * p.r * p.wx * k, p.y + Math.sin(phi) * p.r * p.hy * k, p.z]; }
function sectionA(pts, t) { return pts[Math.max(0, Math.min(pts.length - 1, Math.round(t * (pts.length - 1))))]; }
// un œil brillant qui regarde vers l'avant et le côté
function oeil(g, s, x, y, z, r, nom) {
  const a = boule(g, r * 1.35, 0xffffff, s * x, y, z, 0.7, 1, 1); a.rotation.y = s * 0.3;
  const b = boule(g, r, 0x14161c, s * (x + r * 0.35), y, z + r * 0.15, 0.8, 1, 1, true);
  const c = boule(g, r * 0.35, 0xffffff, s * (x + r * 0.85), y + r * 0.4, z + r * 0.55);
  if (nom) { a.userData.p = nom; b.userData.p = nom; c.userData.p = nom; }
}
const _animPoisson = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

// ---------- 182 : le thon : torpille d'acier bleu, flancs d'argent, petites nageoires jaunes en rang, queue en croissant ; au 3e stade, nageoire en lame ----------
FORMES.thonM = function (o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? 0xe8edf1, y = 0.9, R = o.R ?? 0.34, Lh = o.Lh ?? 1.05, S = o.niv ?? 1;
  const prof = t => { const a = 0.5 + 0.5 * Math.sin(Math.min(1, t / 0.2) * Math.PI / 2); const b = t < (S > 1 ? 0.4 : 0.34) ? 1 : 0.11 + 0.89 * Math.pow(1 - (t - (S > 1 ? 0.4 : 0.34)) / (S > 1 ? 0.6 : 0.66), 0.85); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 22, hy: 0.98, tq: 0.8, bas: 0.34, br: true });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  boule(g, 0.13, c, 0, p0.y + 0.01, p0.z + 0.12, 0.9, 0.85, 1.35, true);                                                                       // le museau pointu
  boule(g, 0.09, c2, 0, p0.y - 0.06, p0.z + 0.1, 0.85, 0.5, 1.4, true);
  boule(g, 0.03, 0x2a2e3a, 0, p0.y - 0.02, p0.z + 0.31);
  { const p = sectionA(pts, 0.1), er = S === 1 ? 0.08 : 0.062; for (const s of [-1, 1]) oeil(g, s, p.r * 0.9, p.y + 0.03, p.z + 0.02, er); }
  for (const s of [-1, 1]) {                                                                                                                    // la bande d'argent du flanc, et la raie dorée
    const l = [], l2 = []; for (let i = 0; i <= 9; i++) { const p = sectionA(pts, 0.14 + i * 0.07); l.push(peauS(p, -0.05 - 0.06 * Math.sin(i / 9 * Math.PI), s, 1.0)); l2.push(peauS(p, 0.28, s, 1.0)); }
    cb(g, l, 0.036, 0.014, o.cBande ?? 0xf4f7fa, null, 5);
    if (S > 1) cb(g, l2, 0.02, 0.01, o.cRaie ?? 0xf0c43a, null, 5);
  }
  if (S >= 2) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const p = sectionA(pts, 0.2 + i * 0.075), q = peauS(p, 0.5 + (i % 2) * 0.15, s, 1.0); tache(g, 0.026, 0x1f4a78, q[0], q[1], q[2], s, 0.6, 0, 0.3, true).scale.set(1, 1, 0.3); }   // les marques bleu profond du dos
  { const p = sectionA(pts, S > 1 ? 0.42 : 0.4), k = o.dorsaleK ?? 1;                                                                           // la grande nageoire en faucille
    const m = pointe(g, 0.13, 0.52 * k, o.cNageoire ?? c, 0, p.y + p.r * 0.9 + 0.12 * k, p.z - 0.1, -0.7, 0, 0, 4); m.scale.x = 0.3; m.userData.p = "nageoires";
    if (S >= 3) { m.material = _mat(o.cLame ?? 0xc9d2da, true); const m2 = pointe(g, 0.06, 0.3 * k, o.cLame ?? 0xc9d2da, 0, p.y + p.r * 0.95 + 0.04, p.z - 0.4, -0.95, 0, 0, 4); m2.scale.x = 0.25; m2.userData.p = "nageoires"; m2.material = _mat(o.cLame ?? 0xc9d2da, true); }
    g.userData.pivD = [0, p.y + p.r * 0.9, p.z]; }
  for (let i = 0; i < (S > 1 ? 8 : 4); i++) for (const dir of [1, -1]) {                                                                         // les petites nageoires jaunes en rang, dessus et dessous
    const p = sectionA(pts, 0.68 + i * (S > 1 ? 0.038 : 0.07)), kk = 1 - i * 0.05;
    const m = pointe(g, 0.035, 0.12 * kk, o.cFinlet ?? 0xf2cb3a, 0, p.y + dir * p.r * 0.9, p.z, -dir * 1.0 - (dir > 0 ? 0 : 0), 0, 0, 4);
    if (dir < 0) m.rotation.x = Math.PI + 0.9; m.scale.x = 0.4; m.userData.p = "queue";
  }
  { const p = sectionA(pts, 0.25);
    for (const s of [-1, 1]) { const m = boule(g, 0.24, c, s * (p.r * 0.88 + 0.09), p.y - p.r * 0.58, p.z - 0.05, 0.9, 0.1, 0.5); m.rotation.set(0, s * 0.5, -s * 0.8); m.userData.p = s > 0 ? "nageoireG" : "nageoireD"; }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoires: g.userData.pivD, nageoireG: [p.r * 0.88, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * 0.88, p.y - p.r * 0.5, p.z] }; }
  for (const s of [-1, 1]) { const m = pointe(g, 0.12, 0.62 + 0.08 * S, c, 0, yQ + s * 0.26, zQ - 0.2, -s * 1.1, 0, 0, 5); m.scale.x = 0.22; m.userData.p = "queue"; }   // la queue en croissant
  marquerTete(g, y + 0.1, Lh * 0.85, R * 0.75, y, Lh * 0.5, -0.3);
  return g;
};
ANIM.thonM = _animPoisson;

// ---------- 186 : la sardine : fine, dos bleu-vert, flancs d'argent à points sombres, queue fourchue ; au 2e stade, plaques d'argent et casque ----------
FORMES.sardineM = function (o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? 0xf0f3f5, y = 0.85, R = o.R ?? 0.27, Lh = o.Lh ?? 1.0, A = !!o.armure;
  const prof = t => { const a = 0.55 + 0.45 * Math.sin(Math.min(1, t / 0.18) * Math.PI / 2); const b = t < 0.55 ? 1 : 0.16 + 0.84 * Math.pow(1 - (t - 0.55) / 0.45, 0.8); return a * b; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh, R, prof, c, c2, n: 20, hy: 1.0, tq: 0.8, bas: 0.42, br: true });
  const p0 = pts[0], pQ = pts[pts.length - 1], zQ = pQ.z, yQ = pQ.y;
  boule(g, 0.1, c2, 0, p0.y - 0.07, p0.z + 0.1, 0.9, 0.55, 1.4, true);                                                                         // la mâchoire qui avance
  boule(g, 0.075, c, 0, p0.y + 0.0, p0.z + 0.05, 0.9, 0.8, 1.3, true);
  { const p = sectionA(pts, 0.1), er = o.petitOeil ? 0.06 : 0.075; for (const s of [-1, 1]) oeil(g, s, p.r * 0.9, p.y + 0.02, p.z, er); }
  for (const s of [-1, 1]) {
    const p = sectionA(pts, 0.17), q = peauS(p, 0.1, s, 1.0);                                                                                   // l'opercule brillant
    tache(g, 0.14, o.cCasque ?? 0xdde3e8, q[0], q[1], q[2], s, 0.1, 0.3, 0.3, true).scale.set(1, 1.3, 0.3);
    const l = []; for (let i = 0; i <= 8; i++) l.push(peauS(sectionA(pts, 0.2 + i * 0.07), 0.3, s, 1.0));
    cb(g, l, 0.03, 0.012, o.cDos ?? 0x2f6f86, null, 5);                                                                                          // la raie bleu-vert du dos
    for (let i = 0; i < 6; i++) { const q2 = peauS(sectionA(pts, 0.28 + i * 0.075), 0.12, s, 1.0); tache(g, 0.026, 0x2a3140, q2[0], q2[1], q2[2], s, 0.12, 0, 0.3).scale.set(1, 1, 0.3); }   // les points sombres
    if (A) for (let i = 0; i < 9; i++) {                                                                                                         // les plaques d'argent qui se chevauchent
      const p2 = sectionA(pts, 0.24 + i * 0.065), q2 = peauS(p2, -0.18, s, 1.0);
      tache(g, 0.1, i % 2 ? 0xe9eef2 : 0xc8d0d8, q2[0], q2[1], q2[2], s, -0.15, 0, 0.3, true).scale.set(0.45, 1.5, 0.3);
    }
  }
  if (A) {                                                                                                                                       // le col de bronze et l'épaulière
    const p = sectionA(pts, 0.2); boule(g, p.r * 1.02, o.cBronze ?? 0xb98048, 0, p.y - 0.01, p.z, 0.92, 0.95, 0.28, true);
    boule(g, p.r * 0.5, o.cBronze ?? 0xb98048, 0, p.y + p.r * 0.85, p.z, 0.8, 0.4, 0.45, true);
  }
  { const p = sectionA(pts, 0.5), m = pointe(g, 0.1, 0.24, c, 0, p.y + p.r * 0.9 + 0.08, p.z, -0.4, 0, 0, 4); m.scale.x = 0.3; m.userData.p = "nageoires"; g.userData.pivD = [0, p.y + p.r * 0.9, p.z]; }
  { const p = sectionA(pts, 0.76), m = pointe(g, 0.06, 0.16, c2, 0, p.y - p.r * 0.9, p.z, 0, 0, 0, 4); m.rotation.x = Math.PI + 0.5; m.scale.x = 0.3; m.userData.p = "queue"; }
  { const p = sectionA(pts, 0.26);
    for (const s of [-1, 1]) { const m = boule(g, 0.14, c2, s * (p.r * 0.85 + 0.05), p.y - p.r * 0.6, p.z - 0.02, 0.8, 0.1, 0.5); m.rotation.set(0, s * 0.5, -s * 0.8); m.userData.p = s > 0 ? "nageoireG" : "nageoireD"; }
    g.userData.piv = { queue: [0, yQ, zQ * 0.9], nageoires: g.userData.pivD, nageoireG: [p.r * 0.85, p.y - p.r * 0.5, p.z], nageoireD: [-p.r * 0.85, p.y - p.r * 0.5, p.z] }; }
  for (const s of [-1, 1]) { const m = pointe(g, 0.1, 0.44, o.cQueue ?? c, 0, yQ + s * 0.17, zQ - 0.12, -s * 0.9, 0, 0, 5); m.scale.x = 0.22; m.userData.p = "queue"; }   // la queue fourchue
  marquerTete(g, y + 0.08, Lh * 0.85, R * 0.7, y, Lh * 0.5, -0.3);
  return g;
};
ANIM.sardineM = _animPoisson;

// ---------- 183 : le poisson-lune : grand disque bleu-argent à reflets lilas, hautes nageoires en faucille, bord ondulé, gros yeux, petite bouche en bec ; Lunargent : nageoires de bronze, médaillons de laiton ----------
FORMES.luneM = function (o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? 0xeef2f5, R = o.R ?? 0.7, y = R + 0.15, A = !!o.anneaux, kR = R / 0.7, dos = o.cDos ?? c, iris = o.cIris ?? 0xc9b6ee, cn = o.cNageoire ?? c;
  boule(g, R, c, 0, y, 0, 0.34, 1.0, 0.93, true);                                                                                              // le disque
  boule(g, R * 0.97, dos, 0, y + R * 0.24, 0, 0.345, 0.72, 0.9, true);                                                                         // le dos, plus sombre
  boule(g, R * 0.7, c2, 0, y - R * 0.3, 0.03 * R, 0.36, 0.8, 0.9, true);                                                                       // le ventre clair
  for (let i = 0; i < 11; i++) {                                                                                                                 // le bord arrière ondulé (le « clavus »), en festons
    const a = -1.05 + i * 0.21, m = boule(g, 0.14 * kR, i % 2 ? iris : c2, 0, y + Math.sin(a) * R * 0.88, -Math.cos(a) * R * 0.88, 0.5, 1.0, 0.85, true); m.userData.p = "queue";
  }
  for (const dir of [1, -1]) {                                                                                                                   // les deux hautes nageoires en faucille, courbées vers l'arrière
    for (let k = 0; k < 7; k++) {
      const t = k / 6, h = 1.15 * R, m = boule(g, (0.17 - 0.1 * t) * R / 0.7 * 1.6, k > 4 && o.cBordNag ? o.cBordNag : cn, 0, y + dir * (R * 0.74 + h * t), -0.28 * R - h * 0.55 * t * t, 0.1, 1.2, 1.7, true);
      m.rotation.x = dir * (0.35 + 0.5 * t); m.userData.p = "nageoires";
    }
  }
  for (const s of COTES) {
    const eR = 0.1 * kR;
    boule(g, eR * 1.5, 0xffffff, s * 0.3 * R * 0.8, y + R * 0.17, 0.52 * R, 0.6, 1, 1).rotation.y = s * 0.3;
    boule(g, eR * 1.05, iris, s * (0.3 * R * 0.8 + eR * 0.5), y + R * 0.17, 0.52 * R + eR * 0.2, 0.7, 1, 1, true);
    boule(g, eR * 0.7, 0x14161c, s * (0.3 * R * 0.8 + eR * 0.8), y + R * 0.17, 0.52 * R + eR * 0.3, 0.6, 1, 1, true);
    boule(g, eR * 0.28, 0xffffff, s * (0.3 * R * 0.8 + eR * 1.1), y + R * 0.17 + eR * 0.4, 0.52 * R + eR * 0.5);
    boule(g, 0.11 * kR, 0xf0b8c8, s * 0.3 * R * 0.97, y - R * 0.02, 0.5 * R, 0.4, 0.9, 0.9);                                                      // la joue rose
    const m = boule(g, 0.17 * kR, c2, s * (0.3 * R * 0.97 + 0.03), y - R * 0.14, 0.3 * R, 0.8, 0.2, 0.8, true); m.rotation.set(0, s * 0.5, -s * 0.9); m.userData.p = s > 0 ? "nageoireG" : "nageoireD";   // la nageoire de côté, ronde
    lustre(boule(g, 0.22 * R, iris, s * 0.33 * R, y + R * 0.38, -0.1 * R, 0.25, 0.7, 1.3), iris);                                                   // reflet lilas sur le dos
    if (A) for (let i = 0; i < 7; i++) {                                                                                                         // des médaillons de laiton sur le flanc
      const an = -0.5 + i * 0.52, rr = R * (0.45 + 0.17 * (i % 2)), yy = y - R * 0.05 + Math.sin(an) * rr * 0.9, zz = Math.cos(an) * rr * 0.85;
      const xx = 0.3 * R * Math.sqrt(Math.max(0.1, 1 - (yy - y) * (yy - y) / (R * R) - zz * zz / (R * R * 0.93 * 0.93)));
      plaque(g, s * xx, yy, zz, s, 0, 0, 0.055 * kR, 0.055 * kR, o.cAnneau ?? 0xd9b25a, 0x6a5026, 0xfff0a8, 3);
    }
  }
  boule(g, 0.085 * kR, o.cBec ?? 0x9a8fb8, 0, y - R * 0.04, 0.92 * R, 0.8, 0.7, 1.4, true);                                                   // la petite bouche en bec
  boule(g, 0.05 * kR, 0xf0b8c8, 0, y - R * 0.1, 0.99 * R, 1.3, 0.5, 1);
  boule(g, 0.028 * kR, 0x2a2e3a, 0, y - R * 0.05, 1.02 * R);
  g.userData.piv = { queue: [0, y, -0.85 * R], nageoires: [0, y, -0.32 * R], nageoireG: [0.3 * R * 0.9, y - R * 0.12, 0.34 * R], nageoireD: [-0.3 * R * 0.9, y - R * 0.12, 0.34 * R] };
  marquerTete(g, y + 0.1, R * 0.75, R * 0.5, y, R * 0.4, -0.3);
  return g;
};
ANIM.luneM = _animPoisson;

// ---------- 184 : l'éléphant de mer (4 stades) : gros corps gris d'argent qui se redresse sur ses nageoires, nez-trompe de plus en plus long, bouclier de peau au cou ----------
FORMES.elephantMerM = function (o, grand, stade) {
  const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? 0xcfd5db, K = o.K ?? 1, N = o.nez ?? 0.2, y = 0.4, Lh = 0.85;
  const pf = t => { const a = t < 0.12 ? 0.7 + 0.3 * t / 0.12 : 1.0; const b = t < 0.5 ? 1 : 0.42 + 0.58 * Math.pow(1 - (t - 0.5) / 0.5, 0.9); return a * b * 0.58; };
  const pts = fuseau(g, { y, z0: Lh, z1: -Lh * 1.05, R: 0.95, prof: pf, c, c2, n: 30, hy: 0.95, dy: t => 0.55 * Math.pow(1 - t, 1.5), bas: 0.5 });
  const yH = pts[0].y + 0.13, zH = Lh + 0.15, hK = K * 1.15;
  en(g, "tete", () => {
    boule(g, 0.34 * hK, c, 0, yH, zH, 1.0, 0.95, 1.05);                                                                                            // la tête
    boule(g, 0.2 * hK, c2, 0, yH - 0.17 * hK, zH + 0.16 * hK, 1.0, 0.7, 1.1);                                                                      // la mâchoire claire
    for (const s of [-1, 1]) {
      oeil(g, s, 0.2 * hK, yH + 0.08 * hK, zH + 0.2 * hK, 0.07 * hK * (o.grosYeux ? 1.25 : 1));
      for (let k = 0; k < 3; k++) lien(g, [s * 0.1 * hK, yH - 0.1 * hK - k * 0.02, zH + 0.38 * hK], [s * (0.34 + 0.02 * k) * hK, yH - 0.1 * hK + (k - 1) * 0.07, zH + 0.38 * hK], 0.008, 0.004, 0xf4f4f0, 4);   // les moustaches
    }
    const nz = Math.round(3 + N * 5);
    for (let i = 0; i < nz; i++) {                                                                                                                  // le nez-trompe : un long museau mou qui pend sur la bouche
      const u = i / (nz - 1);
      boule(g, (0.14 - 0.035 * u) * hK * (1 + 0.45 * N), i % 2 && N > 0.6 ? (o.cNezPli ?? c) : (o.cNez ?? c), 0, yH + 0.08 * hK - u * (0.06 + 0.36 * N) * hK, zH + (0.26 + u * (0.14 + 0.26 * N)) * hK, 1, 1, 1.0);
    }
    for (const s of [-1, 1]) boule(g, 0.026 * hK, 0x2a2e3a, s * 0.035 * hK, yH + 0.08 * hK - (0.06 + 0.36 * N) * hK - 0.02, zH + (0.4 + 0.26 * N) * hK, 1, 1.4, 1);   // les narines au bout du nez
  });
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const q = sectionA(pts, 0.14 + i * 0.13), v = peauS(q, 0.25 + (i * 0.37 % 1) * 1.1, sd, 1.0); tache(g, 0.035 + 0.02 * ((i * 7) % 3), o.cTache ?? 0x586c88, v[0], v[1], v[2], sd * 0.7, 0.9, 0, 0.3); }   // les marbrures du dos
  if (o.bouclier) {                                                                                                                                  // les plaques d'acier rivetées sur le dos : une paire par stade en plus
    const nbp = o.nbPlaques ?? 2;
    for (let i = 0; i < nbp; i++) for (const sd of [-1, 1]) {
      const q = sectionA(pts, 0.16 + i * 0.2), v = peauS(q, 0.95, sd, 1.0), w = 0.15 + 0.02 * i;
      plaque(g, v[0], v[1], v[2], sd * 0.7, 1.0, 0, w, w * 1.3, o.cPlaque ?? 0xc8d2de, 0x4a5666, o.cRivet ?? 0xd9a85a, 3);
    }
    boule(g, 0.4 * hK, o.cBouclier ?? 0x9b8466, 0, yH - 0.2 * hK, zH - 0.36 * hK, 1.05, 0.85, 0.5);                                                // un col épais de peau, plissé
    for (let i = 0; i < 4; i++) tube(g, 0.016, 0.016, 0.62 * hK, o.cPli ?? 0x6f5b44, 0, yH - 0.1 * hK - i * 0.08 * hK, zH - 0.05 - i * 0.01, 0, 0, Math.PI / 2).userData.p = "tete";
  }
  const p = sectionA(pts, 0.3), pe = pts[pts.length - 1];
  for (const s of [-1, 1]) {                                                                                                                         // les grandes nageoires avant, posées au sol
    const m = boule(g, 0.42, c, s * (p.r * 0.8 + 0.24), 0.17, p.z + 0.22, 0.5, 0.2, 1.5); m.rotation.set(0.1, s * 0.4, -s * 0.25); m.userData.p = s > 0 ? "patteAvG" : "patteAvD";
    const r = boule(g, 0.34, c, s * 0.2, 0.12, pe.z - 0.2, 0.8, 0.12, 1.3); r.rotation.set(0, s * 0.55, 0); r.userData.p = "queue";               // les nageoires arrière, en éventail
  }
  if (o.cicatrices) for (let i = 0; i < 4; i++) tache(g, 0.05, 0xd8c9bd, (i - 1.5) * 0.12, y + 0.78 - Math.abs(i - 1.5) * 0.06, 0.5, 0, 1, 0.5, 0.3).scale.set(1, 1, 0.3);
  g.userData.piv = { tete: [0, yH - 0.1, zH - 0.5], patteAvG: [p.r * 0.9, 0.3, p.z + 0.1], patteAvD: [-p.r * 0.9, 0.3, p.z + 0.1], queue: [0, 0.3, pe.z] };
  marquerTete(g, yH, zH, 0.34 * hK, yH - 0.25, zH - 0.3, -0.8);
  return g;
};
ANIM.elephantMerM = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

  // ====================================================================================================
  // LES FAMILLES : stade 1 = ["forme", options] ; les stades suivants = ce qui change (voir l'en-tête de modeles.js)
  // ====================================================================================================
  ajouterEspeces({
    // ----- 177 : raton laveur d'acier bleuté, masque sombre, queue annelée
    Ratonnet: ["ratonM", { c: 0x8097b3, c2: 0xe6edf3, ventre: true, L: 0.8, H: 0.62, W: 0.6, jambe: 0.2, jl: 0.1, tete: 1.3, museau: 0.5, oreilles: "aucune", queue: "aucune", cPattes: 0x34405a, cBas: 0x2a3144, cMuseau: 0xf0f3f6, grosYeux: true, cMasque: 0x2c3445, cOreilles: 0x8097b3, queueK: 0.85 }],
    // ----- 178 : chaton chartreux bleu-lavande aux yeux orange -> chat mince à rayures -> grand chat à crinière d'argent
    Chartrin: ["chartreuxM", { c: 0x7b8db0, c2: 0xa6b6d0, ventre: true, L: 0.75, H: 0.62, W: 0.58, jambe: 0.27, jl: 0.1, tete: 1.22, museau: 0.3, oreilles: "aucune", queue: "aucune", cPattes: 0x7384a8, grosYeux: false }],
    // ----- 179 : petit oryx crème aux flancs cuivrés
    Oryxinet: ["oryxM", { c: 0xe8e0cf, c2: 0xf6f1e6, ventre: true, L: 0.9, H: 0.6, W: 0.44, jambe: 0.52, jl: 0.07, tete: 0.9, cou: 0.28, museau: 1.5, oreilles: "aucune", queue: "aucune", cPattes: 0xe2d8c2, pied: "fendu", cornesL: 0.3, cSombre: 0x7a5440 }],
    // ----- 180 : veau de buffle bleu-fer -> buffle -> grand buffle à plaques (4 stades)
    Bufflon: ["buffleM", { c: 0x535b72, c2: 0x6b7490, L: 0.85, H: 0.7, W: 0.72, jambe: 0.28, jl: 0.12, tete: 1.15, museau: 0.8, oreilles: "aucune", queue: "aucune", pied: "fendu", cPattes: 0x474e63, cMuseau: 0xa77d58, grosYeux: true, cCornes: 0xe0d0a8, cFrange: 0x2e323e, teteDy: 0.04 }],
    // ----- 181 : petite corneille grise -> corneille mantelée
    Corneillon: ["corneilleM", { rond: true, c: 0x8e9db4, c2: 0xc5cedb, cAiles: 0x56627a, cTete: 0x4b556a, bec: "court", cBec: 0x9aa5b4, cPattes: 0x2a2d33, jambe: 0.2, tete: 1.05, grosYeux: true, queue: "courte", cQueue: 0x4a566b }],
    // ----- 182 : thon (3 stades)
    Thonillon: ["thonM", { c: 0x4d88bc, c2: 0xeaf2f6, niv: 1, R: 0.36, Lh: 0.95, echelle: 1.35, cBande: 0xdff3f6 }],
    // ----- 183 : poisson-lune
    Lunillon: ["luneM", { c: 0x9fb0d0, c2: 0xf0f2f8, cDos: 0x7488b0, R: 0.62, cNageoire: 0x8ea0c4, cIris: 0xc9b6ee, echelle: 1.1 }],
    // ----- 184 : éléphant de mer (4 stades)
    Trompinet: ["elephantMerM", { c: 0x8195ad, c2: 0xd6dde6, K: 0.9, nez: 0.15, grosYeux: true, cTache: 0x61758f }],
    // ----- 185 : héron
    Héronin: ["heronM", { c: 0xc5d0e0, c2: 0xe8eef6, cAiles: 0xb4c2d4, cTete: 0xc5d0e0, cCou: 0xc5d0e0, jambe: 0.45, cou: 0.5, tete: 1.0, bec: "court", cBec: 0xb8c2cc, grosYeux: true, cPattes: 0xc9b377, queue: "aucune" }],
    // ----- 186 : sardine
    Sardillon: ["sardineM", { c: 0x7fb3c4, c2: 0xf4eef2, cDos: 0x1f8a86, R: 0.26, Lh: 0.9, echelle: 1.5 }],
    // ----- 188 : ibis
    Ibisel: ["ibisM", { rond: true, c: 0xf2f4f6, c2: 0xdfe4ea, cAiles: 0xe6eaee, cTete: 0x8d96a4, cCou: 0x8d96a4, jambe: 0.3, tete: 1.0, bec: "faux", becL: 0.5, cBec: 0x6a727e, grosYeux: true, cPattes: 0x8a7e86, queue: "courte", cQueue: 0xdde2e8 }],
    // ----- 187 : ragondin couleur de bronze
    Ragondinet: ["ragondinM", { c: 0xa27a48, c2: 0xd9c7a0, ventre: true, L: 0.82, H: 0.62, W: 0.62, jambe: 0.14, jl: 0.11, tete: 1.1, museau: 0.55, oreilles: "aucune", queue: "aucune", cPattes: 0x7e5a34, grosYeux: true, cDos: 0x8b6238 }],
  }, {
    // ===== les anciennes familles Métal : seul le 3e stade (2e case) est nouveau =====
    // Enclumastre : rhinocéros géant, plaques d'acier rivetées, corne polie
    Boulonnet: [null, ["rhinoBlancM", { teteDy: 0.12, tete: 1.5, cou: 0.1, c: 0x8da3bf, c2: 0xc9d4e2, L: 1.6, H: 1.25, W: 1.25, jambe: 0.55, jl: 0.2, museau: 1.1, pied: "pilier", oreilles: "aucune", queue: "aucune", cCornes: 0xd2dbe6, cOreilles: 0xa9b8cc, cPattes: 0x95a5ba }]],
    // Cuivrarque : grand lynx cuivré aux oreilles à pinceaux
    Cuivrot: [null, ["lynxCuivreM", { c: 0xc47a3e, c2: 0xf0d8b0, L: 1.2, H: 0.88, W: 0.78, jambe: 0.52, jl: 0.13, tete: 1.1, museau: 0.45, oreilles: "aucune", queue: "aucune", cPattes: 0xd28f50 }]],
    // Dosargent : gorille adulte au dos argenté
    Étainot: [null, ["gorilleMetal", { c: 0x363d4d, c2: 0x4b5366, cVisage: 0x6a5244, cSelle: 0xdde3ea }]],
    // ===== les nouvelles familles : [stade 2, stade 3, stade 4] =====
    Ratonnet: [
      { L: 0.95, H: 0.7, W: 0.68, jambe: 0.26, tete: 1.12, cMasque: 0x1f2738, grosYeux: false, c: 0x7089a8, cOreilles: 0x7089a8, queueK: 1.0 },                // Masqueron
      { L: 1.15, H: 0.82, W: 0.78, jambe: 0.32, tete: 1.05, c: 0x6a86ad, cOreilles: 0x6a86ad, cMasque: 0x141a28, queueK: 1.15, cQueue: 0x6a86ad },              // Masquador
    ],
    Chartrin: [
      { L: 1.0, H: 0.66, W: 0.5, jambe: 0.42, tete: 1.1, c: 0x5f94ae, cOreilles: 0x5f94ae, cPattes: 0x5589a3, cRayure: 0x2f5068, cJoues: 0x7db0c4, c2: 0xb8d6e2 },   // Chartrelle
      { L: 1.2, H: 0.95, W: 0.85, jambe: 0.38, tete: 1.12, c: 0x56679a, cOreilles: 0x56679a, cPattes: 0x4d5d8e, cYeux: 0xffb030, cCrin: 0xcbd6e8, c2: 0x8696c0 },   // Chartroi
    ],
    Oryxinet: [
      { L: 1.2, H: 0.74, W: 0.5, jambe: 0.78, jl: 0.085, cou: 0.5, tete: 0.9, museau: 1.7, cornesL: 1.0, c: 0xdcd2bd, cPattes: 0xd6ccb6, cSombre: 0x5e3f30 },                    // Oryxarme
    ],
    Bufflon: [
      { L: 1.0, H: 0.82, W: 0.78, jambe: 0.36, tete: 1.1, c: 0x4b5470, grosYeux: false },                                                                          // Bufflet
      { L: 1.2, H: 0.95, W: 0.9, jambe: 0.4, tete: 1.05, c: 0x424a64, cFrange: 0x262a36, cPattes: 0x3a4157 },                                                     // Buffalorde
      { L: 1.35, H: 1.05, W: 1.0, jambe: 0.44, tete: 1.05, c: 0x3c4560, cCornes: 0xcfd8e4, cMuseau: 0xb08a5c, cPattes: 0x343b52 },                                 // Bufflacier
    ],
    Corneillon: [{ rond: false, c: 0x9ca8b8, c2: 0xc2cad6, cAiles: 0x252b3a, cTete: 0x232938, cQueue: 0x252b3a, cQueue2: 0x2f3b55, queue: "longue", cBoutQueue: 0x58b0e0, bec: "fort", cBec: 0x2d3340, jambe: 0.35, tete: 0.95, grosYeux: false, cReflet: 0x4a78b8 }],   // Corneillor
    Thonillon: [
      { niv: 2, c: 0x2f62a2, R: 0.34, Lh: 1.05, cBande: 0xcdeaf0 },                                                                                      // Thonelle
      { niv: 3, c: 0x214a8e, Lh: 1.15, dorsaleK: 1.3, cNageoire: 0x2a62a8, cLame: 0xd6e2ee },                                                                  // Thonlame
    ],
    Lunillon: [{ R: 0.72, c: 0xb3c0dc, cDos: 0x8497c0, anneaux: true, cNageoire: 0xc59a5c, cBordNag: 0xf0d28a, cIris: 0xf0c27a, cBec: 0xb89a70 }],   // Lunargent
    Trompinet: [
      { c: 0x7889a4, nez: 0.5, K: 1, grosYeux: false },                                                                                                 // Trompillon
      { c: 0x70819e, nez: 0.95, bouclier: true, nbPlaques: 2, cBouclier: 0x8f7d66, K: 1.05 },                                                      // Trompargent
      { c: 0x667896, nez: 1.6, K: 1.1, nbPlaques: 3, cBouclier: 0xa8865c, cNez: 0x7c8ca4, cNezPli: 0x6c7c96, cicatrices: true },                    // Trompacier
    ],
    Héronin: [{ c: 0x7f93ad, c2: 0xf1f3f5, cAiles: 0x7a8fa8, cCouv: 0x8aa0bb, cTete: 0xf3f5f7, cCou: 0xf0f2f4, cCouBas: 0xf0f2f4, jambe: 0.8, cou: 0.95, tete: 0.9, bec: "lame", becL: 0.9, cBec: 0xd5dde6, grosYeux: false, cPattes: 0xc9a85a, couK: 0.8 }],   // Héronlame
    Sardillon: [{ c: 0x96bfd0, cDos: 0x16706e, armure: true, R: 0.31, Lh: 1.0, cQueue: 0x6fa3b8 }],   // Sardarmure
    Ibisel: [{ rond: false, c: 0xf6f7f8, c2: 0xe8ecef, cAiles: 0xf4f5f6, cTete: 0x23262d, cCou: 0x23262d, cCouBas: 0x23262d, jambe: 0.8, cou: 0.85, bec: "faux", becL: 1.5, cBec: 0x4a505a, grosYeux: false, queue: "aucune", cPattes: 0xd0705a, couK: 0.7 }],   // Ibisarme
    Ragondinet: [
      { L: 1.1, H: 0.8, W: 0.8, jambe: 0.2, tete: 1.05, c: 0xad8250, c2: 0xdccfa8, cDos: 0x6e4d2a, cPattes: 0x7e5a34, grosYeux: false },                          // Ragondor
    ],
  });
})();
