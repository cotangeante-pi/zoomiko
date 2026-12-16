// Les modèles 3D des NOUVELLES familles de l'élément Terre (CREATURES-200.md, section « Terre ») et le 3e stade des familles Terre qui en reçoivent un
// (Dunarial, Pangolémir, Bisonmajeur, Séismonarque).
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Codeur 252 : première version ; Codeur 260 : bison et éléphant ;
// Codeur 272 : phase G (créatures plus belles : pattes articulées, têtes expressives, parties nouvelles à chaque stade, palettes variées).
//
// COMMENT AJOUTER UNE FAMILLE (la marche à suivre complète est dans l'en-tête de modeles.js) :
//   ajouterEspeces(
//     { NomPetite: ["quadTerre", { c: C.orange, c2: C.creme, L: 1, H: 0.75, W: 0.7, jambe: 0.4, oreilles: "pointues", queue: "touffe" }] },   // stade 1
//     { NomPetite: [ { /* stade 2 : options en plus */ }, { /* stade 3 */ }, { /* stade 4, s'il existe */ } ] }                              // ce qui change à chaque stade
//   );
//   - Les noms de chaque stade sont déjà connus (FAMILLES_200 dans modeles.js) : modele("NomDuStade3") trouve la bonne famille tout seul.
//   - Une entrée de stade peut être null (rien ne change), un objet (options ajoutées) ou ["autreForme", options].
//   - Pour une famille ANCIENNE (stade 3 ajouté) : n'écris PAS son stade 1 ni 2 : ajouterEspeces(null, { Tisonnet: [null, { ...3e stade... }] });
//   - Les formes de ce fichier (tout est dans une fonction, rien n'est global) : quadTerre (mammifère à quatre pattes soigné : épaule/cuisse, genou ou jarret,
//     sabot / sabot fendu / patte à doigts / pied d'éléphant, tête à joues, oreilles de plusieurs sortes ; sert à l'âne, au hamster, au phacochère, au mulot,
//     au gnou, au chacal, à l'ours, au zèbre, au fennec, au bison, à l'éléphant), poule, autruche, prairiou (debout sur son terrier), gerboise,
//     ursDebout (le grand ours dressé), pangolinBoule.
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
  // quadTerre : mammifère à quatre pattes soigné. Pattes : épaule/cuisse, haut, genou ou jarret, bas, pied (doigts, sabot, sabot fendu, patte d'ours, pied d'éléphant).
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

  function quadTerre(o, grand, stade) {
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
  const forme = extra => (o, grand, stade) => { const g = quadTerre(o, grand, stade); if (extra) extra(g, o, grand, stade, g.userData.m); return fin(g); };
  const ANIMQ = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // ====================================================================================================
  // LES FORMES (une par animal)
  // ====================================================================================================

  // ---------- l'âne : très longues oreilles à bout sombre, croix sur les épaules, crinière dressée, queue à pompon ; au stade 2 : bât rouge et sacoches ----------
  FORMES.ane = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, K = st >= 2 ? 1.2 : 1, so = o.cSombre ?? 0x3a2e28, cc = 0.65 * L;
    boule(g, 0.5, so, 0, yC + H * 0.5 - 0.03, -L * 0.02, W * 0.12, 0.1, L * 1.2);                                                // la raie du dos
    const t = 0.3, k = Math.sqrt(1 - t * t);
    boule(g, 0.5, so, 0, yC + H * 0.22, t * cc, W * k * 1.03, H * k * 0.62, 0.1);                                               // la croix sur les épaules
    en(g, "tete", () => {
      for (const s of COTES) boule(g, 0.075 * hs, C.creme, s * 0.13 * hs, yT + 0.12 * hs, zT + 0.2 * hs, 1, 0.8, 0.5);          // le tour clair des yeux
      criniere(g, m, 6, 0.13 + 0.05 * K, so, so, 1);
      pic(g, 0.05, 0.16 * K, so, 0, yT + 0.3 * hs, zT + 0.05, 0, 1, 0.5, 5);                                                      // le toupet
    });
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.2, zq - 0.15], [0, yq - 0.5 * K, zq - 0.2]], 0.05, 0.035, o.c);
      boule(g, 0.09 * K, so, 0, yq - 0.56 * K, zq - 0.2, 0.9, 1.5, 0.9);
    });
    for (const s of COTES) for (const av of [1, -1]) boule(g, m.jl * 0.95, so, s * W * 0.3 * 1.03, 0.2, av * L * 0.4 + (av > 0 ? 0.03 : -0.02), 1, 0.4, 1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // bracelets sombres aux pieds
    if (st >= 2) {                                                                                                                // le bât : une couverture rouge, des sacoches, une sangle
      boule(g, 0.5, o.cBat ?? 0xc2563a, 0, yC + H * 0.4, -L * 0.04, W * 0.98, H * 0.42, L * 0.5);
      boule(g, 0.5, o.cBat2 ?? 0xf0d8a0, 0, yC + H * 0.36, -L * 0.04, W * 1.02, H * 0.1, L * 0.54);
      for (const s of COTES) {
        boule(g, 0.2, o.cSac ?? 0xb08654, s * W * 0.52, yC + H * 0.02, -L * 0.05, 0.7, 1.15, 1.05);
        lueur(g, 0.04, 0xffd04a, s * (W * 0.52 + 0.1), yC + H * 0.1, -L * 0.05, 0.6, 1, 1, 0.55);                              // le bouton doré qui brille doucement
      }
      boule(g, 0.5, 0x8a3f2a, 0, yC, -L * 0.05, W * 1.0, H * 1.0, 0.09);                                                          // la sangle
    }
  });
  ANIM.ane = ANIMQ;

  // ---------- le hamster : boule dorée sur de petites pattes, bajoues gonflées, petites mains ; au stade 2 : graines dans les joues, mèche, graine qui brille ----------
  FORMES.hamster = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs } = m, kb = st >= 2 ? 1.2 : 1, cd = o.cDos ?? 0xc07a38;
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.2 * hs * kb, o.cJoues ?? 0xf0c888, s * 0.3 * hs, yT - 0.12 * hs, zT + 0.0 * hs, 0.9, 0.9, 0.9);               // les bajoues
        for (const d of [-1, 0, 1]) lien(g, [s * 0.17 * hs, yT - 0.14 * hs + d * 0.012, zT + 0.34 * hs], [s * 0.34 * hs, yT - 0.16 * hs + d * 0.03 * hs, zT + 0.38 * hs], 0.005, 0.003, 0xf6ead6, 4);   // les moustaches
      }
      boule(g, 0.1 * hs, cd, 0, yT + 0.25 * hs, zT + 0.04, 0.9, 0.6, 1.2);                                                          // la tache sur le front
      if (st >= 2) for (let i = -1; i <= 1; i++) pic(g, 0.04, 0.16, cd, i * 0.06, yT + 0.3 * hs, zT - 0.02, i * 0.2, 1, 0.1, 5);   // la mèche du dessus
    });
    boule(g, 0.5, cd, 0, yC + H * 0.26, -L * 0.1, W * 0.62, H * 0.5, L * 0.95);                                                   // le manteau plus foncé
    if (st >= 2) boule(g, 0.5, o.cRaie ?? 0x8a5424, 0, yC + H * 0.5 - 0.02, -L * 0.1, W * 0.12, 0.08, L * 0.9);                     // la raie du dos
    if (st >= 2) {                                                                                                                  // une graine de tournesol qui brille, tenue dans les mains
      const gr = lueur(g, 0.1, 0x6a5a3a, 0, yC - H * 0.3, L * 0.6, 0.55, 1.3, 0.8, 0.4); gr.rotation.x = 0.4;
      lueur(g, 0.06, 0xf0d070, 0, yC - H * 0.3 + 0.01, L * 0.6 + 0.025, 0.2, 1.1, 0.5, 0.6).rotation.x = 0.4;
      for (const s of COTES) boule(g, 0.04, 0x3a3030, s * 0.38 * hs, yT - 0.13 * hs, zT + 0.2 * hs, 0.5, 1.5, 0.8).userData.p = "tete";   // une graine qui dépasse de chaque joue
    }
  });
  ANIM.hamster = ANIMQ;

  // ---------- le phacochère : tête large aux verrues, groin plat, défenses recourbées (qui grandissent), crinière claire, queue à houppette dressée ----------
  FORMES.phacochere = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, zMus } = m, cm = o.cCrinD ?? 0xe6d3a4, K = st >= 2 ? 1.25 : 1, td = o.defensesK || 1;
    en(g, "tete", () => {
      for (const s of COTES) {
        for (let i = 0; i < 2; i++) boule(g, 0.06 * hs * K, o.cVerrues ?? 0xb09a7c, s * (0.26 - i * 0.02) * hs, yT - (0.03 + i * 0.13) * hs, zT + (0.12 + i * 0.1) * hs, 1, 0.9, 0.9);   // les verrues
        boule(g, 0.1 * hs, o.cVerrues ?? 0xb09a7c, s * 0.12 * hs, yT + 0.22 * hs, zT + 0.2 * hs, 1, 0.7, 0.9);
        pic(g, 0.05 * hs, 0.2 * hs * K, cm, s * 0.3 * hs, yT - 0.12 * hs, zT + 0.04, s * 0.8, -0.5, 0.2, 5);                          // la barbe des joues
        const pts = [[s * 0.15 * hs, yT - 0.17 * hs, zT + 0.3 * hs], [s * 0.27 * hs, yT - 0.22 * hs, zT + 0.42 * hs], [s * 0.35 * hs, yT - 0.08 * hs, zT + 0.52 * hs], [s * 0.36 * hs, yT + 0.1 * hs * td, zT + 0.55 * hs]];
        courbe(g, pts.map(p => [p[0], yT + (p[1] - yT) * (0.6 + 0.4 * td), p[2]]), 0.05 * hs * (0.7 + 0.3 * td), 0.01, o.cDefenses ?? C.creme, 7);         // la défense
        if (st >= 2) lueur(g, 0.04 * hs, 0xffd04a, s * 0.26 * hs, yT - 0.2 * hs, zT + 0.41 * hs, 1.6, 0.6, 1.6, 0.5);                // la bague dorée de la défense
      }
      boule(g, 0.1 * hs, o.cMuseau ?? 0x7a6550, 0, yT - 0.12 * hs, zMus + 0.1 * hs, 1.9, 0.9, 0.6);                                  // le large groin plat
    });
    const n = grand ? 10 : 7;
    for (let i = 0; i < n; i++) {                                                                                                  // la crinière en brosse, de la tête à la croupe
      const u = i / (n - 1), z = zT - 0.1 - u * (zT + L * 0.5), y = yC + H * 0.52 * Math.sqrt(Math.max(0.1, 1 - Math.pow(z / (0.65 * L), 2))) + (u < 0.15 ? (0.15 - u) * 1.5 : 0.0);
      pic(g, 0.06, (0.2 + 0.2 * (1 - Math.abs(u - 0.3))) * K, cm, 0, Math.min(y, yT + 0.1 * hs) - 0.04, z, 0, 1, -0.45, 5);
    }
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq + 0.2, zq - 0.15], [0, yq + 0.55, zq - 0.15 * K], [0, yq + 0.75 * K, zq - 0.05]], 0.05, 0.025, o.c);
      boule(g, 0.09, cm, 0, yq + 0.8 * K, zq - 0.03, 0.8, 1.6, 0.8);                                                               // la houppette
    });
    if (st >= 2) for (const s of COTES) boule(g, 0.16, o.cBoue ?? 0x6a5238, s * W * 0.4, yC + H * 0.18, -L * 0.15, 0.5, 1.3, 1.5);   // des traces de bain de boue sur les flancs
  });
  ANIM.phacochere = ANIMQ;

  // ---------- le mulot : tout petit, grandes oreilles roses, longue queue fine ; au stade 2 : raie, épi de blé, bague de queue ----------
  FORMES.mulot = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, K = st >= 2 ? 1.3 : 1;
    en(g, "tete", () => {
      moustaches(g, 0.08 * hs, yT - 0.09 * hs, zT + 0.4 * hs, 0.28 * hs);
      for (const s of COTES) boule(g, 0.04 * hs, 0xf0b0b0, s * 0.09 * hs, yT - 0.12 * hs, zT + 0.34 * hs, 1, 1, 0.5);
    });
    boule(g, 0.5, o.cDos ?? 0x8a5a32, 0, yC + H * 0.5 - 0.05, -L * 0.03, W * 0.2, 0.12, L * 1.05);                                  // la raie foncée du dos
    en(g, "queue", () => {
      const k7 = 0.65, pts = [[0, yq - 0.1, zq + 0.05], [0, yq - 0.12, zq - 0.3 * k7], [0, yq - 0.05 + 0.1 * K, zq - 0.65 * K * k7], [0, yq + 0.2 * K, zq - 1.0 * K * k7], [0, yq + 0.12, zq - 1.3 * K * k7]];
      courbe(g, pts, 0.04, 0.012, o.cQueueN ?? 0xe0b0a0, 5);                                                                       // la longue queue rose, enroulée au bout
      if (st >= 2) for (const i of [1, 2]) { const p = pts[i + 1]; boule(g, 0.032, o.cDos ?? 0x8a5a32, p[0], p[1], p[2], 1, 1, 1.4); }   // des anneaux sombres
    });
    if (st >= 2) {                                                                                                                  // un épi de blé tenu entre les pattes, grains qui brillent doucement
      const y0 = yC - H * 0.25, z0 = L * 0.7;
      lien(g, [0, y0 - 0.1, z0 - 0.1], [0, y0 + 0.55, z0 + 0.05], 0.014, 0.01, 0xcfb25a, 4);
      for (let i = 0; i < 6; i++) { const u = i / 5; for (const s of COTES) lueur(g, 0.035, 0xe6c860, s * 0.035, y0 + 0.28 + u * 0.3, z0 + 0.02 + u * 0.04, 0.8, 1.6, 0.8, 0.35); }
    }
  });
  ANIM.mulot = ANIMQ;

  // ---------- le gnou : bosse aux épaules, face sombre, barbe claire, cornes qui s'écartent puis se relèvent, crinière, queue de crins ----------
  FORMES.gnou = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, S = Math.min(st, 3), so = o.cSombre ?? 0x2a2426, cm = o.cCrinGnou ?? so, kc = [0.35, 0.8, 1.15][S - 1];
    boule(g, 0.4, o.cBosseG ?? o.c, 0, yC + H * 0.36, L * 0.26, W * 0.95, 0.75 + 0.1 * S, 1.1);                                    // les épaules hautes
    en(g, "tete", () => {
      for (const s of COTES) {
        const f = (a, b, c2) => [s * a * hs * kc, yT + b * hs, zT + c2 * hs];
        courbe(g, [f(0.2, 0.2, -0.02), f(0.5, 0.2, 0.0), f(0.78, 0.08, 0.04), f(0.9, 0.25, 0.1), f(0.8, 0.52, 0.12)], 0.075 * hs, 0.018, o.cCornes ?? 0x3a3430, 7);
        boule(g, 0.1 * hs, o.cCornes ?? 0x3a3430, s * 0.22 * hs, yT + 0.2 * hs, zT - 0.02, 1.2, 0.9, 1.1);
        if (S >= 2) boule(g, 0.07 * hs, o.cBarbe ?? 0xe6e0d4, s * 0.17 * hs, yT - 0.16 * hs, zT + 0.22 * hs, 0.7, 1.4, 0.7);
      }
      if (S >= 2) boule(g, 0.1 * hs, o.cBarbe ?? 0xe6e0d4, 0, yT - 0.22 * hs, zT + 0.22 * hs, 0.7, 1.7 * (S >= 3 ? 1.3 : 1), 0.7);       // la barbe claire
      boule(g, 0.07 * hs, 0xd8cfc4, 0, yT + 0.18 * hs, zT + 0.3 * hs, 0.7, 0.6, 0.5);                                              // la tache claire du front
    });
    criniere(g, m, [4, 7, 10][S - 1], 0.15 + 0.1 * (S - 1), cm, cm, 1.1, -0.6);
    if (S >= 3) for (let i = 0; i < 4; i++) {                                                                // les bandes sombres du cou et des épaules, des deux côtés
      const t = -0.05 + i * 0.17, k = Math.sqrt(1 - t * t); boule(g, 0.5, so, 0, yC + H * 0.22, t * 0.65 * L, W * k * 1.04, H * k * 0.62, 0.07);
    }
    if (S >= 2) lueur(g, 0.05, 0xffc860, 0, yC + H * 0.5 - 0.02, L * 0.1, 0.5, 0.4, 3.0, 0.35);                                     // la raie dorée qui luit doucement
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.25, zq - 0.12], [0, yq - 0.55 - 0.1 * S, zq - 0.18]], 0.045, 0.03, o.c);
      boule(g, 0.1 + 0.03 * S, so, 0, yq - 0.62 - 0.1 * S, zq - 0.18, 0.9, 2.0, 0.9);                                              // la queue de crins
    });
  });
  ANIM.gnou = ANIMQ;

  // ---------- le chacal doré : selle sombre, grandes oreilles, fine tête au masque, queue à bout noir ; au stade 2 : collerette, plastron clair ----------
  FORMES.chacal = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, sel = o.cSelle ?? 0x6a5648, K = st >= 2 ? 1.2 : 1;
    boule(g, 0.5, sel, 0, yC + H * 0.22, -L * 0.04, W * 1.03, H * 0.62, L * (0.78 + 0.2 * (K - 1)));                                // la selle
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.07 * hs * K, 0x2a2224, s * 0.2 * hs, yT + 0.08 * hs, zT + 0.27 * hs, 0.5, 0.5, 1.8);                              // le trait noir à l'œil
        boule(g, 0.1 * hs * K, o.cJoue ?? 0xf3e6c8, s * 0.17 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.7, 0.9, 1.0);                      // les joues claires
        boule(g, 0.05 * hs, so0(o), s * 0.2 * hs, yT + (0.32 + 0.13 * (o.oreillesK || 1)) * hs, zT - 0.02, 0.8, 1.0, 0.5);                                   // le bout sombre des oreilles
      }
      if (K > 1) for (const s of COTES) for (let i = 0; i < 3; i++) pic(g, 0.06, 0.2, o.cCollerette ?? 0xf0d9a8, s * (0.2 + i * 0.03) * hs, yT - 0.14 * hs - i * 0.05, zT + 0.02 - i * 0.07, s * 0.7, -0.6, -0.5, 5);   // les favoris
    });
    if (K > 1) {
      for (let i = 0; i < 6; i++) pic(g, 0.08, 0.3, sel, 0, yT + 0.12 * hs - i * 0.07, zT - 0.14 - i * 0.12, 0, 1, -0.5, 5);          // la crinière sombre du cou
      boule(g, 0.3, o.cPlastron ?? 0xf6ecd4, 0, yC - H * 0.05, L * 0.4, W * 0.8, H * 0.9, 0.55);                                    // le plastron clair
    }
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.14, zq - 0.24], [0, yq - 0.3 * K, zq - 0.46 * K]], 0.06, 0.09, o.cQueue ?? o.c, 7);
      boule(g, 0.11 * K, o.cQueue ?? o.c, 0, yq - 0.3 * K, zq - 0.48 * K, 1, 1.2, 1.7);
      boule(g, 0.085 * K, o.boutQueue ?? 0x2c2426, 0, yq - 0.34 * K, zq - 0.7 * K, 1, 1.2, 1.5);                                   // le bout noir
    });
    if (K > 1) lueur(g, 0.045, 0xffd070, 0, yT + 0.3 * hs, zT + 0.18 * hs, 0.7, 1.4, 0.5, 0.45);                                    // la petite marque dorée du front
    function so0(o) { return o.cOreilleBout ?? 0x2c2426; }
  });
  ANIM.chacal = ANIMQ;

  // ---------- le zèbre : cheval aux bandes sombres sur le corps (des deux côtés), le cou, la face et les jambes, crinière dressée ----------
  FORMES.zebre = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, jl } = m, so = o.cRayure ?? 0x1c1a1e, cc = 0.65 * L;
    const nb = 7 + st * 2;
    for (let i = 0; i < nb; i++) {                                                                                                  // les bandes du corps : des anneaux qui font le tour
      const t = -0.78 + i * (1.5 / (nb - 1)), k = Math.sqrt(1 - t * t);
      boule(g, 0.5, so, 0, yC + H * 0.04, t * cc, W * k * 1.04, H * k * 1.02, 0.07 + (i % 2) * 0.03);
    }
    const A = [0, yC + H * 0.1, L * 0.36], B = [0, yT - 0.05, zT - 0.08];
    en(g, "tete", () => {
      bandes(g, A, B, 0.3 * W, 0.22 * hs, [0.12, 0.28, 0.44, 0.6, 0.76], so, 0.08);                                                // les bandes du cou
      for (const s of COTES) {
        for (let i = 0; i < 3; i++) boule(g, 0.03 * hs, so, s * (0.04 + i * 0.045) * hs, yT + 0.12 * hs - i * 0.04 * hs, zT + 0.07 * hs, 0.8, 1.9, 0.6);
        boule(g, 0.06 * hs, so, s * 0.2 * hs, yT - 0.08 * hs, zT + 0.12 * hs, 0.35, 1.6, 0.9);                                       // les rayures de la joue
        boule(g, 0.07 * hs, so, s * 0.1 * hs, yT + 0.2 * hs, zT - 0.12 * hs, 0.5, 1.4, 0.3);
      }
      const nm = 5 + st * 2;
      for (let i = 0; i < nm; i++) { const u = i / (nm - 1); pic(g, 0.06, (0.14 + 0.1 * (o.crinK || 1)) * (1 - 0.2 * u), i % 2 ? so : (o.cCrin ?? so), 0, yT + 0.22 * hs - u * (yT + 0.22 * hs - (yC + H * 0.46)), zT - 0.1 + u * (L * 0.1 - zT + 0.1), 0, 1, -0.55, 5); }   // la crinière
      pic(g, 0.05, 0.14 + 0.05 * st, so, 0, yT + 0.3 * hs, zT + 0.06, 0, 1, 0.6, 5);                                                // le toupet
      if (st >= 2) for (const s of COTES) lueur(g, 0.04, 0xffd04a, s * 0.035, yT + 0.33 * hs, zT + 0.03, 0.9, 1.4, 0.9, 0.5);   // perles dorées dans le toupet
    });
    for (const sx of COTES) for (const av of [1, -1]) {                                                                             // des fers sombres aux sabots
      boule(g, jl * 1.0, so, sx * W * 0.3 * 1.03, 0.2, av * L * 0.4 + (av > 0 ? 0.03 : -0.02), 1, 0.5, 1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx);
    }
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.2, zq - 0.14], [0, yq - 0.5 * (o.queueK || 1), zq - 0.2]], 0.05, 0.035, o.c, 6);
      boule(g, 0.09 * (o.queueK || 1), so, 0, yq - 0.58 * (o.queueK || 1), zq - 0.2, 0.9, 1.9, 0.9);
      if (st >= 3) lueur(g, 0.04, 0xffd04a, 0, yq - 0.62 * (o.queueK || 1), zq - 0.2, 1.3, 0.6, 1.3, 0.5);
    });
    boule(g, 0.5, so, 0, yC + H * 0.5 - 0.02, 0, W * 0.1, 0.08, L * 1.25);                                                           // la raie du dos
  });
  ANIM.zebre = ANIMQ;

  // ---------- le fennec adulte (3e stade de Sabloux) : oreilles immenses doublées de rose, pelage de sable pâle, queue en plumeau ----------
  FORMES.fennecAdulte = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m;
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.09 * hs, C.blanc, s * 0.2 * hs, yT - 0.08 * hs, zT + 0.22 * hs, 0.5, 1.4, 1.1);                                  // les joues blanches
        boule(g, 0.06 * hs, 0x4a3a30, s * 0.15 * hs, yT + 0.06 * hs, zT + 0.27 * hs, 0.5, 0.5, 2.2);                                // le trait sombre sous l'œil
        boule(g, 0.05 * hs, 0xf0d8c8, s * 0.3 * hs, yT + 0.08 * hs, zT + 0.04, 0.6, 1.5, 0.8);                                      // les poils des oreilles
      }
      moustaches(g, 0.1 * hs, yT - 0.06 * hs, zT + 0.3 * hs, 0.3 * hs);
    });
    boule(g, 0.3, C.blanc, 0, yC - H * 0.1, L * 0.38, W * 0.9, H * 0.9, 0.5);                                                      // le poitrail blanc
    en(g, "queue", () => {
      for (let i = 0; i < 6; i++) boule(g, 0.14 - i * 0.008, i > 4 ? 0x3a3028 : o.c, 0, yq - 0.05 - i * 0.04, zq - 0.15 - i * 0.14, 1, 1, 1.2);   // la queue en plumeau
      lueur(g, 0.05, 0xffe0a0, 0, yq - 0.3, zq - 0.95, 1.2, 1.2, 1.6, 0.4);
    });
    for (const s of COTES) for (let i = 0; i < 3; i++) pic(g, 0.045, 0.2, 0xf6e8c4, s * W * 0.34, yC + H * 0.18 - i * 0.05, L * 0.5 - i * 0.1, s * 0.6, -0.4, 0.3, 5);   // les franges de l'épaule
  });
  ANIM.fennecAdulte = ANIMQ;

  // ---------- l'ours brun (Oursillon, Brunelet, Brunours) : patte à griffes, oreilles rondes ; bosse, puis crinière et plastron doré ----------
  FORMES.oursTerre = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs } = m, cb = o.cBosse ?? o.c, cr = o.cCriniere ?? 0xb88a50;
    if (st >= 2) boule(g, 0.4, cb, 0, yC + H * 0.38, L * 0.24, W * 0.95, 0.85 + 0.08 * st, 1.1);                                    // la bosse des épaules
    if (st >= 2) for (let i = 0; i < 8; i++) {                                                                                      // la crinière sur les épaules, des deux côtés
      const a = (i / 7 - 0.5) * 2.4, s = Math.sin(a);
      boule(g, 0.13 + 0.03 * st, i % 2 ? cr : o.cCriniere2 ?? cr, s * W * 0.34, yC + H * 0.42 + 0.06 * Math.cos(a), L * 0.2 - Math.abs(s) * 0.05, 1, 1, 1.1);
    }
    en(g, "tete", () => {
      for (const s of COTES) boule(g, 0.06 * hs, o.cSourcil ?? 0x4a2c18, s * 0.12 * hs, yT + 0.17 * hs, zT + 0.24 * hs, 1.5, 0.55, 0.8);   // les sourcils
      if (st >= 2) for (const s of COTES) for (let i = 0; i < 2; i++) pic(g, 0.05, 0.18, cr, s * (0.28 - i * 0.02) * hs, yT - 0.06 * hs - i * 0.1 * hs, zT + 0.02, s * 0.9, -0.3, 0.2, 5);   // les favoris
    });
    boule(g, 0.3, o.cPlastron ?? o.c2, 0, yC + H * 0.0, L * 0.45, W * 0.76, H * 0.8, 0.45);                                         // le plastron clair
    if (st >= 2) for (const s of COTES) lueur(g, 0.08, 0xffb040, s * W * 0.46, yC + H * 0.3, L * 0.22, 0.25, 1.2, 1.5, 0.45);       // une tache d'ambre qui luit doucement sur chaque épaule
    if (st >= 3) for (let i = 0; i < 5; i++) pic(g, 0.06, 0.24, cr, (i - 2) * 0.1, yC + H * 0.5 + 0.03, L * 0.1 - i * 0.12 + 0.12, 0, 1, -0.4, 5);   // la crête de poils du dos
  });
  ANIM.oursTerre = ANIMQ;

  // ---------- le grand bison des plaines (3e stade de Steppon) : cape de laine dorée sur la bosse, pantalons de laine évasés, front laineux, barbe, cornes en croissant ----------
  FORMES.bisonRoi = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, lai = o.cLaine ?? 0xa87a46, lai2 = o.cLaine2 ?? 0xc89a5c, som = o.cSombre ?? 0x4a3020;
    for (let i = 0; i < 14; i++) {                                                                                                   // la cape : des touffes qui couvrent le garrot, la bosse et les épaules
      const u = i / 13, k = Math.sin(u * 3.1);
      boule(g, 0.2 + 0.09 * (1 - u), i % 3 === 0 ? lai2 : lai, Math.sin(i * 2.3) * W * 0.26, yC + H * (0.36 + 0.14 * (1 - u)) + 0.04 * k, L * (0.46 - u * 0.62), 1.1, 0.95, 1.0);
    }
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; boule(g, 0.2, lai, s * W * 0.43, yC + H * 0.05 - (i >> 1) * 0.1, L * (0.4 - (i >> 1) * 0.13), 0.8, 1.2, 1.0); }
    for (const sx of COTES) for (const av of [1, -1]) {                                                                              // les pantalons de laine : un cône évasé, bordé de mèches
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx), X = sx * W * 0.3 * 1.03, Z = av * L * 0.4 + (av > 0 ? 0.02 : -0.06), n0 = g.children.length;
      pic(g, 0.2, 0.46, av > 0 ? lai : lai2, X, 0.1, Z, 0, 1, 0, 9);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; pic(g, 0.05, 0.2, i % 2 ? lai : lai2, X + Math.cos(a) * 0.15, 0.12, Z + Math.sin(a) * 0.15, Math.cos(a) * 0.25, -1, Math.sin(a) * 0.25, 5); }
      etiq(g, n0, nom);
    }
    en(g, "tete", () => {
      boule(g, 0.33 * hs, lai, 0, yT + 0.22 * hs, zT - 0.02, 1.15, 0.8, 0.95);                                                       // le front laineux
      boule(g, 0.22 * hs, lai2, 0, yT + 0.34 * hs, zT - 0.08, 0.95, 0.75, 0.9);
      for (let i = 0; i < 5; i++) pic(g, 0.07 * hs, (0.34 + (i === 2 ? 0.14 : 0)) * hs, i % 2 ? lai2 : lai, (i - 2) * 0.07 * hs, yT - 0.26 * hs - Math.abs(i - 2) * 0.02, zT + 0.33 * hs - Math.abs(i - 2) * 0.03, 0, -1, 0.15, 5);   // la longue barbe
      for (const s of COTES) {                                                                                                       // les cornes en croissant
        const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([s * (0.24 + 0.3 * Math.sin(t * 1.5)) * hs, yT + (0.1 + 0.3 * t * t) * hs, zT - 0.03 + 0.12 * t * hs]); }
        courbe(g, pts, 0.1 * hs, 0.03, C.creme, 8);
        lueur(g, 0.05 * hs, 0xffd04a, pts[6][0], pts[6][1] + 0.02, pts[6][2], 0.8, 1.2, 0.8, 0.5);                                   // le bout de corne doré
      }
    });
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.14, zq - 0.14], [0, yq - 0.3, zq - 0.2]], 0.05, 0.04, lai, 6);
      for (let i = 0; i < 5; i++) pic(g, 0.06, 0.22 + 0.04 * i, i % 2 ? lai : som, (i - 2) * 0.03, yq - 0.28 - i * 0.03, zq - 0.22 - i * 0.04, (i - 2) * 0.1, -1, -0.15, 5);
    });
  });
  ANIM.bisonRoi = ANIMQ;

  // ---------- le vieil éléphant d'Afrique (3e stade de Séismot) : très grandes oreilles, front bombé, trompe plissée qui se recourbe, défenses cerclées d'or, pieds à ongles ----------
  FORMES.elephantRoi = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, c = o.c, pli = o.cPlis ?? 0x6e665e, poudre = o.cPoudre ?? 0xb69a72;
    en(g, "tete", () => {
      for (const s of COTES) {                                                                                                       // les immenses oreilles, doublées de rose-gris
        const e = boule(g, 0.5 * hs, c, s * 0.52 * hs, yT + 0.06 * hs, zT - 0.14, 0.16, 1.1, 0.95); e.rotation.y = s * 0.3;
        const i = boule(g, 0.42 * hs, o.cOreilleInt ?? 0xc9a8a0, s * 0.5 * hs, yT + 0.02 * hs, zT - 0.06, 0.1, 1.0, 0.82); i.rotation.y = s * 0.3;
        for (let k = 0; k < 3; k++) boule(g, 0.07 * hs, pli, s * 0.58 * hs, yT + (0.2 - k * 0.2) * hs, zT - 0.12, 0.3, 1.2, 0.9);   // les plis de l'oreille
      }
      boule(g, 0.3 * hs, c, 0, yT + 0.28 * hs, zT + 0.02, 1.15, 0.8, 1.0);                                                           // le front bombé
      const T = [[0, yT - 0.12 * hs, zT + 0.28 * hs], [0, yT - 0.4 * hs, zT + 0.4 * hs], [0, yT - 0.72 * hs, zT + 0.47 * hs], [0, yT - 1.0 * hs, zT + 0.46 * hs], [0, yT - 1.14 * hs, zT + 0.66 * hs]];
      courbe(g, T, 0.17 * hs, 0.075 * hs, c, 9);                                                                                      // la trompe
      for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7 * 4, a = Math.min(3, Math.floor(u)), p = lerp3(T[a], T[a + 1], u - a), r = (0.17 - 0.095 * (i + 0.5) / 7) * hs * 1.04; boule(g, r, pli, p[0], p[1], p[2], 1.0, 0.22, 1.0); }   // les plis de la trompe
      boule(g, 0.09 * hs, pli, 0, yT - 1.18 * hs, zT + 0.74 * hs, 1.2, 0.8, 0.9);                                                     // le bout de la trompe
      for (const s of COTES) {                                                                                                       // les défenses, avec une bague d'or
        const pts = [[s * 0.2 * hs, yT - 0.2 * hs, zT + 0.18 * hs], [s * 0.3 * hs, yT - 0.5 * hs, zT + 0.46 * hs], [s * 0.34 * hs, yT - 0.7 * hs, zT + 0.8 * hs], [s * 0.3 * hs, yT - 0.6 * hs, zT + 1.12 * hs], [s * 0.26 * hs, yT - 0.36 * hs, zT + 1.3 * hs]];
        courbe(g, pts, 0.085 * hs, 0.016, 0xf4ecd8, 8);
        lueur(g, 0.1 * hs, 0xd9a92a, pts[1][0] * 1.02, pts[1][1] - 0.01, pts[1][2] + 0.01, 1.0, 1.0, 0.55, 0.45);
      }
    });
    for (let i = 0; i < 5; i++) boule(g, 0.16, poudre, Math.sin(i * 2.2) * W * 0.3, yC + H * 0.44 - 0.04 * i, L * (0.3 - i * 0.14), 1.1, 0.25, 1.0);   // la poussière sur le dos
    for (const sx of COTES) for (const av of [1, -1]) boule(g, 0.17, poudre, sx * W * 0.3 * 1.03, 0.17, av * L * 0.4 + 0.03, 1.1, 0.6, 1.1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx);   // les pieds poudrés
    en(g, "queue", () => {
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.25, zq - 0.08], [0, yq - 0.5, zq - 0.12]], 0.045, 0.03, c, 6);
      for (let i = 0; i < 4; i++) boule(g, 0.07 + i * 0.01, i === 3 ? 0x3a3430 : c, 0, yq - 0.56 - i * 0.04, zq - 0.13 - i * 0.02, 1, 1.4, 1);
    });
  });
  ANIM.elephantRoi = ANIMQ;

  // =====================================================================================================
  // LA POULE (poussin, poulette, grande poule dorée) : corps en œuf penché, poitrail rebondi, queue relevée, pattes à genou et à doigts, crête et barbillons
  // =====================================================================================================
  FORMES.poule = function (o, grand, stade) {
    const g = new THREE.Group(), B = o.corpsK ?? 1, J = o.jambe ?? 0.3, c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cT = o.cTete ?? c, cB = o.cBec ?? C.orange, cPa = o.cPattes ?? C.orange;
    const yC = J + 0.46 * B, yH = yC + (0.5 + (o.cou ?? 0.1)) * B, zH = 0.36 * B, hs = o.tete || 1, rouge = o.cCrete ?? C.rouge;
    boule(g, 0.5, c, 0, yC, -0.02, 0.8 * B, 0.84 * B, 1.1 * B).rotation.x = 0.22;                                               // le corps en œuf, croupe relevée
    boule(g, 0.33 * B, c2, 0, yC - 0.03 * B, 0.3 * B, 1.0, 1.0, 0.95);                                                             // le poitrail rebondi
    boule(g, 0.36 * B, o.cDos ?? c, 0, yC + 0.2 * B, -0.12 * B, 0.9, 0.55, 1.2);                                                   // le dos plus foncé
    if (o.moucheture) for (let i = 0; i < 7; i++) boule(g, 0.04 * B, o.moucheture, Math.sin(i * 2.4) * 0.26 * B, yC + 0.16 * B + Math.cos(i * 1.7) * 0.18 * B, 0.1 * B - i * 0.07 * B, 1, 1, 0.5);
    if (o.duvet) for (let i = 0; i < o.duvet; i++) pic(g, 0.04, 0.12, c, Math.sin(i * 2.1) * 0.22 * B, yC + 0.34 * B + Math.cos(i * 1.7) * 0.06, 0.05 - i * 0.07 * B, Math.sin(i), 1, 0, 4);   // le duvet du poussin
    en(g, "tete", () => {
      courbe(g, [[0, yC + 0.2 * B, 0.28 * B], [0, (yC + yH) / 2 + 0.05, 0.34 * B], [0, yH - 0.05, zH - 0.06]], 0.2 * B, 0.13 * B, o.cCou ?? c2, 8);   // le cou
      if (o.collerettePlumes) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; pic(g, 0.06 * B, 0.2 * B, i % 2 ? o.collerettePlumes : (o.cCollerette2 ?? o.collerettePlumes), Math.sin(a) * 0.17 * B, (yC + yH) / 2 + 0.02 + Math.cos(a) * 0.1 * B, 0.28 * B + Math.cos(a) * 0.06, Math.sin(a), -0.4, 0.2, 5); }   // la collerette de plumes
      boule(g, 0.22 * B * hs, cT, 0, yH, zH, 0.95, 1.0, 1.05);                                                                       // la tête
      for (const s of COTES) { boule(g, 0.05 * B, o.cJoue ?? 0xf8f0e0, s * 0.19 * B * hs, yH - 0.07 * B, zH - 0.02, 0.5, 1.2, 0.8); }   // les oreillons clairs
      pointe(g, 0.075 * B, 0.2 * B, cB, 0, yH - 0.01 * B, zH + 0.25 * B * hs, Math.PI / 2, 0, 0, 5);                                 // le bec
      boule(g, 0.06 * B, rouge, 0, yH - 0.16 * B, zH + 0.12 * B, 0.8, 1.6, 0.8);                                                     // le barbillon
      yeux(g, 0.13 * B * hs, yH + 0.05 * B, zH + 0.15 * B * hs, 0.05 * B, o.grosYeux !== false);
      const nc = Math.round((o.creteK ?? 0.4) * 5);
      for (let i = 0; i < nc; i++) boule(g, (0.075 - Math.abs(i - (nc - 1) / 2) * 0.012) * B * (o.creteK > 0.8 ? 1.3 : 1), rouge, 0, yH + 0.22 * B * hs + (i % 2) * 0.03, zH + 0.1 * B - (i - (nc - 1) / 2) * 0.08 * B, 0.7, 1.15, 1.0);   // la crête
      if (o.touffe) for (let i = -1; i <= 1; i++) pic(g, 0.04 * B, 0.15 * B, o.touffe, i * 0.04, yH + 0.2 * B, zH - 0.03, i * 0.3, 1, -0.2, 4);   // la touffe du poussin
    });
    const nq = o.nQueue ?? 5;
    en(g, "queue", () => {
      if (o.faucilles) {                                                                                                              // les grandes plumes de queue en faucille
        for (let i = 0; i < o.faucilles; i++) {
          const a = (i - (o.faucilles - 1) / 2) * 0.55, h = 0.55 * B + 0.1 * Math.cos(a * 2) * B;
          courbe(g, [[Math.sin(a) * 0.05, yC + 0.1 * B, -0.42 * B], [Math.sin(a) * 0.2 * B, yC + 0.5 * B, -0.7 * B], [Math.sin(a) * 0.45 * B, yC + h + 0.2 * B, -0.95 * B], [Math.sin(a) * 0.62 * B, yC + h * 0.8, -1.2 * B]], 0.11 * B, 0.03, i % 2 ? (o.cQueue2 ?? o.cQueue ?? cA) : (o.cQueue ?? cA), 6);
          lueur(g, 0.06 * B, 0xffd060, Math.sin(a) * 0.62 * B, yC + h * 0.8, -1.2 * B, 0.9, 0.9, 1.5, 0.5);
        }
      }
      for (let i = 0; i < nq; i++) { const a = (i - (nq - 1) / 2) * 0.3; boule(g, 0.17 * B, o.cQueue ?? cA, Math.sin(a) * 0.3 * B, yC + 0.2 * B + Math.cos(a) * 0.05, -0.5 * B - Math.cos(a) * 0.08, 0.5, 1.5, 1.1).rotation.z = -a * 0.6; }
    });
    for (const s of COTES) {
      en(g, "aile" + cote(s), () => {
        boule(g, 0.3 * B, cA, s * 0.38 * B, yC + 0.02 * B, -0.06 * B, 0.28, 0.85, 1.35);
        for (let i = 0; i < 3; i++) boule(g, 0.14 * B, i % 2 ? (o.bandesAiles ?? cA) : cA, s * (0.4 - i * 0.015) * B, yC - 0.1 * B + i * 0.04, -0.3 * B - i * 0.1 * B, 0.35, 0.75, 1.9);
      });
      en(g, "patte" + cote(s), () => {
        const hx = s * 0.17 * B;
        boule(g, 0.17 * B, c, hx, J + 0.12 * B, 0.0, 0.85, 1.2, 1.1);                                                                // la cuisse emplumée
        lien(g, [hx, J + 0.1 * B, 0.02], [hx, 0.07, 0.03], 0.05 * B + 0.01, 0.04, cPa, 6);
        boule(g, 0.055, cPa, hx, J * 0.5, 0.02);                                                                                      // le genou
        for (const d of [-1, 0, 1]) lien(g, [hx, 0.05, 0.03], [hx + d * 0.07, 0.025, 0.2], 0.03, 0.02, cPa, 5);                      // les trois doigts
        lien(g, [hx, 0.05, 0.03], [hx, 0.03, -0.08], 0.025, 0.018, cPa, 5);                                                          // le doigt de derrière
        if (o.ergots) pic(g, 0.02, 0.1, C.creme, hx + s * 0.04, J * 0.3, -0.02, s * 0.5, 0.2, -1, 4);
      });
    }
    marquerTete(g, yH, zH, 0.22 * B, yH - 0.2, zH - 0.12, -0.6);
    g.userData.m = { yC, J, yH, zH, B, yCorps: yC, jambe: J };
    return fin(g);
  };
  ANIM.poule = (o, grand, g) => {
    const u = g.userData.m, p = { tete: [0, u.yC + 0.2 * u.B, 0.28 * u.B], queue: [0, u.yC, -0.4 * u.B] };
    for (const s of COTES) { p["aile" + cote(s)] = [s * 0.3 * u.B, yCe(u), -0.02]; p["patte" + cote(s)] = [s * 0.17 * u.B, u.J + 0.1 * u.B, 0.03]; }
    return { mode: "oiseau", p, vol: { amp: 0.55, pend: false, vite: 11 }, c: () => null };
  };
  const yCe = u => u.yC + 0.2 * u.B;

  // =====================================================================================================
  // L'AUTRUCHE : long cou nu, petite tête à cils, grandes pattes à genou et deux doigts, ailes et queue en plumes (poussin rayé -> jeune -> femelle brune -> mâle noir et blanc)
  // =====================================================================================================
  FORMES.autruche = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, J = o.jambe ?? 0.9, N = o.cou ?? 1.0, B = o.corpsK ?? 1, yC = J + 0.5 * B, cn = o.cCou ?? 0xd8b0a0, cp = o.cPattes ?? 0xd8b4a4;
    boule(g, 0.55 * B, c, 0, yC, -0.02, 0.88, 0.88, 1.12);
    boule(g, 0.4 * B, c2, 0, yC - 0.1 * B, 0.22, 0.8, 0.8, 0.8);
    boule(g, 0.4 * B, o.cDos ?? c, 0, yC + 0.2 * B, -0.15, 0.85, 0.5, 1.1);
    for (let i = 0; i < (o.duvet ?? 0); i++) boule(g, 0.07, c, Math.sin(i * 2.4) * 0.38 * B, yC + 0.2 + Math.cos(i * 1.9) * 0.3 * B, Math.sin(i * 1.3) * 0.5, 1, 1, 1);
    if (o.rayures) for (let i = 0; i < 5; i++) boule(g, 0.5 * B, o.rayures, 0, yC + 0.1 * B, -0.35 + i * 0.2, 0.9 * B * Math.sqrt(1 - Math.pow(-0.35 + i * 0.2, 2) * 1.4), 0.9 * B, 0.07);   // les rayures du poussin, des deux côtés
    en(g, "queue", () => {
      const n = o.plumesQueue ?? 7;
      for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.28; boule(g, 0.17 * B, o.cQueue ?? c2, Math.sin(a) * 0.45, yC + 0.12 + Math.cos(a * 2) * 0.1, -0.62 * B - Math.cos(a) * 0.28, 0.6, 1.1, 1.6).rotation.y = a * 0.6; }
      if (o.cBoutQueue) for (let i = 0; i < n; i += 2) { const a = (i - (n - 1) / 2) * 0.28; lueur(g, 0.07 * B, o.cBoutQueue, Math.sin(a) * 0.6, yC + 0.12, -0.62 * B - Math.cos(a) * 0.55, 1, 1, 1.4, 0.3); }
    });
    for (const s of COTES) {
      en(g, "aile" + cote(s), () => {
        const k = o.aileK ?? 1;
        boule(g, 0.4 * B, o.cAiles ?? c, s * 0.5 * B, yC + 0.05, -0.08, 0.3, 0.85, 1.3 * k);
        for (let i = 0; i < 5; i++) boule(g, 0.16 * B, i % 2 ? (o.cBoutAile ?? o.cAiles ?? c) : (o.cAiles ?? c), s * (0.56 - i * 0.02) * B, yC - 0.22 + i * 0.07, -0.34 - i * 0.12 * k, 0.4, 0.8, 1.9);
      });
      en(g, "patte" + cote(s), () => {
        const hx = s * 0.26, ky = J * 0.52;
        boule(g, 0.24 * B, o.cCuisse ?? c, s * 0.3, yC - 0.3 * B, -0.04, 0.8, 1.2, 1.0);                                          // la cuisse emplumée
        lien(g, [s * 0.26, yC - 0.4 * B, -0.02], [hx, ky, 0.07], 0.13 * B, 0.08, cp, 8);                                           // la cuisse nue
        boule(g, 0.09, cp, hx, ky, 0.07);                                                                                          // le genou
        lien(g, [hx, ky, 0.07], [hx, 0.1, 0.0], 0.075, 0.06, cp, 8);                                                               // le tarse
        boule(g, 0.1, o.cOngles ?? cp, hx, 0.05, 0.14, 0.85, 0.5, 2.0);                                                            // le grand doigt
        boule(g, 0.055, o.cOngles ?? cp, hx + s * 0.1, 0.04, 0.08, 0.8, 0.5, 1.5);                                                // le petit doigt
        pointe(g, 0.035, 0.1, 0x3a3030, hx, 0.05, 0.32, Math.PI / 2, 0, 0, 5);                                                     // l'ongle
      });
    }
    const yH = yC + 0.5 + N * 1.15, zH = 0.52 + N * 0.04;
    en(g, "tete", () => {
      const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([0, yC + 0.3 + (yH - yC - 0.3) * u, 0.38 + (zH - 0.38) * u + 0.07 * Math.sin(u * Math.PI * 1.6)]); }
      courbe(g, pts, 0.15 * B, 0.075, cn, 8);
      pts.forEach((p, i) => boule(g, 0.9 * (0.15 * B - (0.15 * B - 0.075) * i / 9), cn, p[0], p[1], p[2]));
      if (o.collerette) boule(g, 0.17 * B, o.collerette, 0, yC + 0.36, 0.4, 1, 0.7, 1);                                           // le col de plumes à la base
      if (o.duvetCou) for (let i = 0; i < 6; i++) pic(g, 0.03, 0.1, o.duvetCou, Math.sin(i * 2) * 0.07, pts[i + 1][1], pts[i + 1][2] - 0.05, Math.sin(i * 2), 0.2, -0.5, 4);
      boule(g, 0.16, cn, 0, yH + 0.04, zH + 0.06, 0.95, 0.9, 1.15);
      boule(g, 0.07, o.cBec ?? 0xe0b8a8, 0, yH - 0.01, zH + 0.26, 1.35, 0.55, 1.6);                                               // le bec large et plat
      for (const s of COTES) {
        boule(g, 0.075, 0xffffff, s * 0.1, yH + 0.1, zH + 0.1); boule(g, 0.05, 0x18181c, s * 0.115, yH + 0.1, zH + 0.15, 1, 1, 1, true);
        for (let k = 0; k < 3; k++) lien(g, [s * 0.1, yH + 0.17, zH + 0.1 + k * 0.03], [s * 0.12, yH + 0.23, zH + 0.14 + k * 0.03], 0.006, 0.003, C.noir, 4);
      }
      if (o.touffeTete) boule(g, 0.1, o.touffeTete, 0, yH + 0.2, zH - 0.02, 1, 0.7, 1);
    });
    marquerTete(g, yH + 0.04, zH + 0.06, 0.16, yH - 0.3, zH - 0.1, -0.5);
    g.userData.m = { yC, J, yH };
    return fin(g);
  };
  ANIM.autruche = (o, grand, g) => { const u = g.userData.m, p = { tete: [0, u.yC + 0.3, 0.38], queue: [0, u.yC, -0.5] }; for (const s of COTES) { p["aile" + cote(s)] = [s * 0.45, u.yC + 0.2, -0.05]; p["patte" + cote(s)] = [s * 0.26, u.yC - 0.3, 0.0]; } return { mode: "oiseau", p, c: () => null }; };

  // =====================================================================================================
  // LE CHIEN DE PRAIRIE : debout sur le monticule de son terrier, bras pliés devant lui, pattes et pieds à doigts, queue annelée
  // =====================================================================================================
  FORMES.prairiou = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, K = grand ? 1.12 : 1, S = stade >= 2 ? 1 : 0;
    boule(g, 0.7, o.cTerre ?? 0x8c6a44, 0, 0.0, 0, 1.55, 0.36, 1.45);                                                              // le monticule du terrier
    boule(g, 0.25, 0x3a2a20, 0, 0.17, 0.55, 1.0, 0.25, 0.8);                                                                       // l'entrée
    if (S) { boule(g, 0.17, 0x3a2a20, -0.7, 0.14, -0.1, 1.0, 0.25, 0.8); boule(g, 0.1, 0x7a5a38, -0.7, 0.2, 0.05, 1.5, 0.5, 1.2); }   // la deuxième entrée
    for (let i = 0; i < 5; i++) boule(g, 0.1, o.cHerbe ?? 0x7aa04a, Math.sin(i * 2.6) * 0.95, 0.18, Math.cos(i * 2.6) * 0.8 - 0.1, 0.5, 1.6 + (i % 2) * 0.4, 0.5);   // les touffes d'herbe sèche
    if (S) { lien(g, [0.82, 0.12, 0.4], [0.82, 0.55, 0.4], 0.018, 0.014, 0x5a8a3a, 5); lueur(g, 0.07, 0xffd060, 0.82, 0.58, 0.4, 1, 0.8, 1, 0.55); for (const s of COTES) boule(g, 0.06, 0xf6ecd6, 0.82 + s * 0.07, 0.56, 0.4, 1, 0.5, 0.8); }   // la petite fleur qui brille
    boule(g, 0.45 * K, c, 0, 0.72 * K, -0.02, 0.88, 1.28, 0.82);                                                                   // le corps dressé
    boule(g, 0.32 * K, c2, 0, 0.66 * K, 0.17, 0.72, 1.08, 0.5);                                                                    // le ventre clair
    if (S) { boule(g, 0.4 * K, o.cDos ?? 0x9a6a38, 0, 0.82 * K, -0.12, 0.7, 1.0, 0.5); for (const s of COTES) boule(g, 0.1, o.cMasque ?? 0x6a4a2a, s * 0.32 * K, 0.7 * K, -0.12, 0.3, 1.5, 0.8); }   // le dos plus foncé et les bandes
    const yT = 1.4 * K;
    en(g, "tete", () => {
      boule(g, 0.31 * K, c, 0, yT, 0.1, 1.05, 0.95, 1.0);
      boule(g, 0.17 * K, c2, 0, yT - 0.1 * K, 0.34 * K, 1.1, 0.8, 1.0);                                                           // le museau clair
      boule(g, 0.05 * K, C.noir, 0, yT - 0.04 * K, 0.5 * K, 1.3, 0.9, 1);
      boule(g, 0.17 * K, c, 0, yT - 0.2 * K, 0.28 * K, 1.0, 0.7, 0.9);
      for (const s of COTES) {
        boule(g, 0.1 * K, c, s * 0.2 * K, yT + 0.26 * K, -0.02, 1, 1, 0.5); boule(g, 0.1 * K, c2, s * 0.15 * K, yT - 0.12 * K, 0.34 * K, 0.8, 0.8, 0.7);
        if (S) pic(g, 0.04, 0.12, o.cMasque ?? 0x6a4a2a, s * 0.2 * K, yT + 0.33 * K, -0.02, s * 0.3, 1, 0, 4);                      // les petits pinceaux d'oreille
      }
      yeux(g, 0.14 * K, yT + 0.08 * K, 0.33 * K, 0.058 * K, true);
      if (S) boule(g, 0.2 * K, o.cMasque ?? 0x6a4a2a, 0, yT + 0.24 * K, 0.1, 0.9, 0.45, 0.8);                                      // le front brun foncé
      moustaches(g, 0.1 * K, yT - 0.1 * K, 0.5 * K, 0.22 * K, C.creme);
    });
    for (const s of COTES) {
      const n = cote(s);
      en(g, "patteAv" + n, () => {                                                                                                  // le bras : épaule, coude, avant-bras, main à doigts, ramenés devant la poitrine
        const A = [s * 0.32 * K, 1.0 * K, 0.04], E = [s * 0.4 * K, 0.82 * K, 0.18 * K], Hd = [s * 0.2 * K, 0.88 * K, 0.4 * K];
        lien(g, A, E, 0.1, 0.08, c); boule(g, 0.085, c, E[0], E[1], E[2]); lien(g, E, Hd, 0.08, 0.07, c);
        boule(g, 0.08, c2, Hd[0], Hd[1], Hd[2] + 0.02, 1, 0.9, 1.1);
        for (const d of [-1, 0, 1]) boule(g, 0.024, C.creme, Hd[0] + d * 0.04, Hd[1] - 0.04, Hd[2] + 0.1, 0.7, 0.7, 1.5);
      });
      en(g, "patteAr" + n, () => {                                                                                                  // la cuisse, la jambe, le pied à doigts
        boule(g, 0.17, c, s * 0.27, 0.45, 0.02, 1.0, 1.25, 1.1);
        lien(g, [s * 0.27, 0.36, 0.05], [s * 0.26, 0.2, 0.15], 0.1, 0.075, c);
        boule(g, 0.11, c2, s * 0.26, 0.17, 0.3, 0.9, 0.5, 1.9);
        for (const d of [-1, 0, 1]) boule(g, 0.03, 0xf0d8b0, s * 0.26 + d * 0.05, 0.16, 0.46, 0.9, 0.7, 1.3);
      });
    }
    en(g, "queue", () => {
      courbe(g, [[0, 0.4, -0.35 * K], [0, 0.34, -0.55 * K], [0, 0.36, -0.75 * K]], 0.1 * K, 0.07 * K, o.cQueue ?? c, 7);
      boule(g, 0.07 * K, 0x3a2a20, 0, 0.36, -0.82 * K, 1, 1, 1.3);
      if (S) boule(g, 0.075 * K, o.cMasque ?? 0x6a4a2a, 0, 0.35, -0.62 * K, 1.1, 1.1, 0.5);                                         // l'anneau sombre
    });
    marquerTete(g, yT, 0.1, 0.31 * K, yT - 0.28 * K, -0.02, -1.0);
    g.userData.m = { K };
    return fin(g);
  };
  ANIM.prairiou = (o, grand, g) => { const K = grand ? 1.12 : 1, p = { tete: [0, 1.25 * K, 0.0], queue: [0, 0.36, -0.4] }; for (const s of COTES) { p["patteAr" + cote(s)] = [s * 0.26 * K, 0.4, 0.1]; p["patteAv" + cote(s)] = [s * 0.32 * K, 1.0 * K, 0.08]; } return { mode: "bipede", p, c: () => null }; };

  // =====================================================================================================
  // LA GERBOISE : dressée sur de longues pattes arrière (cuisse, genou, long pied à doigts), bras fins, grandes oreilles, très longue queue à bout noir et blanc
  // =====================================================================================================
  FORMES.gerboise = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, K = grand ? 1.1 : 1, J = grand ? 1.25 : 1, cPa = o.cPattes ?? c2;
    en(g, "corps", () => {
      boule(g, 0.42 * K, c, 0, 0.78 * J, -0.02, 0.82, 1.0, 1.0);
      boule(g, 0.32 * K, c2, 0, 0.74 * J, 0.16, 0.7, 0.9, 0.55);
      if (grand) boule(g, 0.4 * K, o.cDos ?? 0xa86e3a, 0, 0.9 * J, -0.1, 0.7, 0.9, 0.6);
      if (stade >= 3 || o.rayeDos) for (const s of COTES) boule(g, 0.1, o.cRaie ?? 0x7a4a24, s * 0.26 * K, 0.85 * J, -0.05, 0.3, 1.9, 0.9);
    });
    const yT = 1.28 * J * (grand ? 0.97 : 1);
    en(g, "tete", () => {
      boule(g, 0.3 * K, c, 0, yT, 0.28, 1.05, 0.95, 1.0);
      boule(g, 0.12 * K, c2, 0, yT - 0.1 * K, 0.54 * K, 1.1, 0.8, 1.0); boule(g, 0.045 * K, 0xe89aa0, 0, yT - 0.06 * K, 0.65 * K, 1.1, 0.9, 0.9);
      for (const s of COTES) boule(g, 0.1 * K, c2, s * 0.14 * K, yT - 0.1 * K, 0.46 * K, 0.9, 0.8, 0.9);                              // les joues
      yeux(g, 0.17 * K, yT + 0.07 * K, 0.5 * K, 0.075 * K, true);
      for (const s of COTES) {
        const e = boule(g, 0.14 * K, c, s * 0.2 * K, yT + 0.34 * K, 0.18, 0.7, 2.1, 0.35); e.rotation.z = -s * 0.2;
        const i = boule(g, 0.09 * K, 0xf0b0b0, s * 0.2 * K, yT + 0.34 * K, 0.21, 0.55, 1.9, 0.3); i.rotation.z = -s * 0.2;
        if (grand) { const b = boule(g, 0.06 * K, o.cBoutOreille ?? 0x4a3226, s * 0.24 * K, yT + 0.6 * K, 0.18, 0.8, 1.1, 0.4); b.rotation.z = -s * 0.2; }   // le bord sombre des oreilles
      }
      moustaches(g, 0.08 * K, yT - 0.1 * K, 0.62 * K, 0.25 * K);
    });
    for (const s of COTES) {
      const n = cote(s);
      en(g, "patteAv" + n, () => {
        const A = [s * 0.26 * K, 1.0 * J, 0.2], E = [s * 0.3 * K, 0.88 * J, 0.3 * K], Hd = [s * 0.2 * K, 0.82 * J, 0.5 * K];
        lien(g, A, E, 0.06, 0.05, c); lien(g, E, Hd, 0.05, 0.045, c);
        boule(g, 0.055, c2, Hd[0], Hd[1], Hd[2] + 0.01, 1, 0.9, 1.2);
        for (const d of [-1, 0, 1]) boule(g, 0.016, C.creme, Hd[0] + d * 0.03, Hd[1] - 0.02, Hd[2] + 0.07, 0.7, 0.7, 1.4);
      });
      en(g, "patteAr" + n, () => {
        const T = [s * 0.3 * K, 0.78 * J, -0.08], Kn = [s * 0.34 * K, 0.5 * J, -0.3], An = [s * 0.3 * K, 0.14, -0.05];
        lien(g, T, Kn, 0.19 * K, 0.1, c);                                                                                           // la grosse cuisse
        boule(g, 0.1, c, Kn[0], Kn[1], Kn[2]);                                                                                       // le genou
        lien(g, Kn, An, 0.075, 0.055, cPa);                                                                                          // la jambe fine
        lien(g, An, [An[0], 0.05, 0.22], 0.055, 0.05, cPa);                                                                          // le long pied
        for (const d of [-1, 0, 1]) boule(g, 0.03, 0xf0d8b8, An[0] + d * 0.045, 0.045, 0.3, 0.9, 0.7, 1.4);
        if (grand) boule(g, 0.12, C.blanc, s * 0.4 * K, 0.68 * J, -0.14, 0.5, 1.8, 1.3);                                           // la bande blanche de la hanche
      });
    }
    const t = grand ? 1.0 : 0.85;
    en(g, "queue", () => {
      const pts = [[0, 0.58 * J, -0.35], [0, 0.35, -0.8], [0, 0.22, -1.35 * t], [0, 0.3, -1.9 * t], [0, 0.55, -2.3 * t]];
      courbe(g, pts, 0.07, 0.03, c, 6);
      if (grand) boule(g, 0.06, o.cBoutQueue ?? 0x3a2a24, 0, 0.27, -1.65 * t, 1.3, 1.3, 0.8);                                      // un anneau sombre au milieu de la queue
      boule(g, 0.1, o.cBoutQueue ?? 0x3a2a24, 0, 0.58, -2.38 * t, 0.9, 0.9, 2.2);
      lueur(g, 0.08, 0xfff4dc, 0, 0.62, -2.62 * t, 0.9, 0.9, 1.6, 0.3);                                                             // le bout blanc qui luit doucement
      if (grand) for (const s of COTES) boule(g, 0.05, C.blanc, s * 0.06, 0.55, -2.5 * t, 0.7, 1, 1.5);
    });
    marquerTete(g, yT, 0.28, 0.3 * K, yT - 0.26 * K, 0.1, -1.0);
    return fin(g);
  };
  ANIM.gerboise = (o, grand, g) => { const J = grand ? 1.25 : 1, K = grand ? 1.1 : 1, p = { tete: [0, 1.1 * J, 0.1], queue: [0, 0.58 * J, -0.35] }; for (const s of COTES) { p["patteAr" + cote(s)] = [s * 0.3 * K, 0.75 * J, -0.08]; p["patteAv" + cote(s)] = [s * 0.26 * K, 1.0 * J, 0.22]; } return { mode: "bipede", p, c: () => null }; };

  // =====================================================================================================
  // LE GRAND OURS BRUN DRESSÉ (4e stade d'Oursillon) : jambes à genou et pieds à griffes, bras à coude, épaisse crinière dorée, plastron et pépite d'ambre qui luit doucement
  // =====================================================================================================
  FORMES.ursDebout = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, hs = o.tete || 1, cr = o.cCriniere ?? 0xb08a50, cg = o.cGriffes ?? C.creme;
    for (const s of COTES) en(g, "patteAr" + cote(s), () => {
      const A = [s * 0.32, 0.98, -0.08], Kn = [s * 0.36, 0.52, 0.04], An = [s * 0.34, 0.15, -0.02];
      lien(g, A, Kn, 0.3, 0.22, c, 9); boule(g, 0.22, c, Kn[0], Kn[1], Kn[2]); lien(g, Kn, An, 0.22, 0.19, c, 9);
      boule(g, 0.21, o.cPieds ?? c, s * 0.34, 0.1, 0.17, 1.05, 0.55, 1.75);
      for (const d of [-1, 0, 1]) { boule(g, 0.06, o.cPieds ?? c, s * 0.34 + d * 0.1, 0.07, 0.42, 1, 0.8, 1.1); pointe(g, 0.03, 0.14, cg, s * 0.34 + d * 0.1, 0.07, 0.52, Math.PI / 2, 0, 0, 4); }
    });
    en(g, "corps", () => {
      boule(g, 0.6, c, 0, 1.2, -0.04, 1.1, 1.3, 0.95);                                                                              // le corps, dressé, large du ventre
      boule(g, 0.45, c2, 0, 1.12, 0.25, 0.85, 1.05, 0.55);                                                                          // le ventre clair
      boule(g, 0.3, o.cC2 ?? 0x9a7448, 0, 1.38, 0.36, 0.85, 1.1, 0.4);                                                              // le plastron doré
      lueur(g, 0.09, 0xffb040, 0, 1.36, 0.5, 0.9, 1.3, 0.45, 0.5);                                                                  // la pépite d'ambre sur la poitrine
      boule(g, 0.45, c, 0, 1.7, -0.14, 1.5, 0.7, 1.1);                                                                              // les épaules
      for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI; boule(g, 0.2, i % 2 ? cr : (o.cCriniere2 ?? cr), Math.cos(a) * 0.66, 1.72 + Math.sin(a) * 0.18, -0.14 + Math.sin(a) * 0.14, 0.8, 1.0, 1.2); }   // la crinière autour des épaules
      for (let i = 0; i < 6; i++) pic(g, 0.07, 0.3, o.cCrete ?? cr, (i - 2.5) * 0.14, 1.95, -0.2, 0, 1, -0.5, 5);                  // les mèches du haut du dos
      boule(g, 0.2, c, 0, 0.7, -0.52, 1, 1, 1);                                                                                     // la petite queue
      for (let i = 0; i < 8; i++) boule(g, 0.09, i % 2 ? c2 : cr, Math.sin(i * 1.5) * 0.22, 1.5 - (i >> 1) * 0.15, 0.46, 1, 1, 0.7);   // le poil du poitrail
    });
    for (const s of COTES) en(g, "patteAv" + cote(s), () => {
      const A = [s * 0.68, 1.62, -0.04], E = [s * 0.8, 1.22, 0.1], Hd = [s * 0.7, 0.86, 0.36];
      lien(g, A, E, 0.22, 0.18, c, 9); boule(g, 0.18, c, E[0], E[1], E[2]); lien(g, E, Hd, 0.18, 0.15, c, 9);
      boule(g, 0.17, o.cPieds ?? c, Hd[0], Hd[1] - 0.04, Hd[2] + 0.03, 1, 0.9, 1.1);
      for (const d of [-1, 0, 1]) pointe(g, 0.03, 0.17, cg, Hd[0] + d * 0.075, Hd[1] - 0.13, Hd[2] + 0.16, Math.PI * 0.8, 0, 0, 4);
      if (o.bracelets) boule(g, 0.16, o.bracelets, E[0] * 0.93, 1.02, 0.2, 1, 0.35, 1);
    });
    const yT = 2.2;
    en(g, "tete", () => {
      boule(g, 0.37 * hs, c, 0, yT, 0.12);
      boule(g, 0.2 * hs, o.cMuseau ?? c2, 0, yT - 0.1 * hs, 0.46 * hs, 1.0, 0.8, 1.15);
      boule(g, 0.06 * hs, C.noir, 0, yT - 0.04 * hs, 0.64 * hs, 1.3, 0.9, 1, true);
      for (const s of COTES) {
        boule(g, 0.14 * hs, c, s * 0.28 * hs, yT + 0.3 * hs, 0.04, 1, 1, 0.5); boule(g, 0.08 * hs, c2, s * 0.28 * hs, yT + 0.3 * hs, 0.09, 1, 1, 0.4);
        boule(g, 0.06 * hs, 0x3a2012, s * 0.13 * hs, yT + 0.17 * hs, 0.38 * hs, 1.5, 0.55, 0.8);
        for (let k = 0; k < 2; k++) pic(g, 0.05, 0.18, cr, s * (0.3 - k * 0.02) * hs, yT - 0.05 * hs - k * 0.1 * hs, 0.1, s * 0.9, -0.3, 0.2, 5);   // les favoris
      }
      yeux(g, 0.15 * hs, yT + 0.08 * hs, 0.4 * hs, 0.052 * hs);
    });
    marquerTete(g, yT, 0.12, 0.37 * hs, yT - 0.3, 0.05, -1.1);
    g.userData.m = {};
    return fin(g);
  };
  ANIM.ursDebout = () => { const p = { tete: [0, 1.95, 0.1] }; for (const s of COTES) { p["patteAr" + cote(s)] = [s * 0.3, 0.9, -0.05]; p["patteAv" + cote(s)] = [s * 0.68, 1.6, -0.04]; } return { mode: "bipede", p, c: () => null }; };

  // =====================================================================================================
  // LE PANGOLIN GÉANT ROULÉ EN BOULE (3e stade d'Argilou) : une grande pomme de pin d'écailles qui luisent par endroits, museau et griffes qui dépassent
  // =====================================================================================================
  FORMES.pangolinBoule = function (o, grand, stade) {
    const g = new THREE.Group(), c = o.c, c2 = o.c2 ?? c, R = 0.85, cy = 0.95, E = o.cEcailles ?? c;
    boule(g, R * 0.97, 0x6a4a2a, 0, cy, 0, 1.0, 1.0, 1.0);
    const rangs = [-60, -38, -16, 6, 28, 50, 70, 86];
    rangs.forEach((lat, ri) => {
      const la = lat * Math.PI / 180, n = Math.max(1, Math.round(11 * Math.cos(la)));
      for (let j = 0; j < n; j++) {
        const th = (j + (ri % 2) * 0.5) / n * Math.PI * 2, nx = Math.cos(la) * Math.sin(th), ny = Math.sin(la), nz = Math.cos(la) * Math.cos(th);
        if (nz > 0.45 && ny < 0.05 && ny > -0.75) continue;                                                                        // la place du visage, en bas devant
        const k3 = (ri + j) % 3, coul = k3 === 0 ? (o.cEcailles2 ?? 0xc08850) : (k3 === 1 ? E : (o.cEcailles3 ?? 0x8a5a30));
        const m = plat(g, 0.3, coul, nx * R, cy + ny * R, nz * R, nx, ny + 0.35, nz, 1, 0.38);
        if ((ri * 5 + j * 3) % 11 === 0) m.material = matLueur(o.cLueur ?? 0xffb860, 0.35);                                        // quelques écailles qui luisent doucement
      }
    });
    en(g, "tete", () => {
      boule(g, 0.3, c2, 0, cy - 0.5, R * 0.75, 1.0, 0.9, 1.0);
      pic(g, 0.15, 0.5, c2, 0, cy - 0.52, R * 0.8, 0, -0.1, 1, 8);
      boule(g, 0.045, C.noir, 0, cy - 0.57, R * 0.8 + 0.55);
      yeux(g, 0.15, cy - 0.38, R * 0.8 + 0.12, 0.05, true);
    });
    for (const s of COTES) en(g, "patteAv" + cote(s), () => {
      lien(g, [s * 0.46, cy - 0.45, R * 0.55], [s * 0.5, cy - 0.62, R * 0.72], 0.15, 0.13, c2);
      boule(g, 0.17, c2, s * 0.5, cy - 0.64, R * 0.76, 1, 0.8, 1.3);
      for (const d of [-1, 0, 1]) pic(g, 0.03, 0.2, C.creme, s * 0.5 + d * 0.07, cy - 0.66, R * 0.76 + 0.12, d * 0.12, -0.3, 1, 4);
    });
    en(g, "queue", () => { courbe(g, [[0, cy - 0.6, -R * 0.7], [0.0, cy - 0.78, -R * 1.0], [0.0, cy - 0.7, -R * 1.35]], 0.2, 0.05, c, 7); for (let i = 0; i < 3; i++) plat(g, 0.14, E, 0, cy - 0.5 - i * 0.12, -R * 0.85 - i * 0.2, 0, 1, 0.3, 1, 0.4); });
    marquerTete(g, cy - 0.5, R * 0.75, 0.3, cy - 0.7, R * 0.4, -0.6);
    return fin(g);
  };
  ANIM.pangolinBoule = () => ({ mode: "quad", p: { tete: [0, 0.5, 0.65], queue: [0, 0.3, -0.7], patteAvG: [0.5, 0.35, 0.6], patteAvD: [-0.5, 0.35, 0.6] }, c: () => null });

  FORMES.quadTerre = forme(null);
  ANIM.quadTerre = ANIMQ;

  // ====================================================================================================
  // LES FAMILLES : stade 1 (ESPECES) puis ce qui change à chaque stade (STADES_PLUS)
  // ====================================================================================================
  ajouterEspeces({
    // ----- 141 : petit âne gris-brun aux grandes oreilles -> âne brun avec son bât
    Ânillon: ["ane", { c: 0x9a8470, c2: 0xece0cc, cMuseau: 0xece0cc, ventre: true, L: 0.95, H: 0.72, W: 0.62, jambe: 0.38, jl: 0.12, tete: 1.25, museau: 0.8, oreilles: "longues", oreillesK: 1.0, cOreilles: 0x9a8470, cOreillesInt: 0xf0d8c8, cBoutOreille: 0x4a3a30, queue: "aucune", cPattes: 0x8a7460, cBas: 0x7e6a58, pied: "sabot", cSabots: 0x3a3230, grosYeux: true, cSombre: 0x5a4a3c, cJoues: 0x9a8470 }],
    // ----- 142 : petit hamster doré -> hamster doré aux joues rebondies
    Hamstin: ["hamster", { c: 0xe6a95e, c2: C.blanc, cDos: 0xc98440, cJoues: 0xf6d9a0, ventre: true, L: 0.78, H: 0.82, W: 0.9, jambe: 0.1, jl: 0.09, tete: 1.25, museau: 0.3, oreilles: "rondes", cOreilles: 0xc98440, cOreillesInt: 0xf4b8b8, queue: "courte", cPattes: 0xf6dcc0, cPieds: 0xf6dcc0, grosYeux: true, nez: 0.8 }],
    // ----- 143 : petit chien de prairie debout sur son terrier -> grand chien de prairie
    Prairiou: ["prairiou", { c: 0xc59a62, c2: 0xf0e0c0, cDos: 0x9a6c3c, cMasque: 0x6e4c2c, cQueue: 0xb08650 }],
    // ----- 144 : petit phacochère -> phacochère à défenses et crinière
    Phacoton: ["phacochere", { c: 0x84705c, c2: 0xa89478, cMuseau: 0x6e5c4c, cTete: 0x7a6652, L: 0.95, H: 0.7, W: 0.72, jambe: 0.28, jl: 0.12, tete: 1.35, museau: 1.0, oreilles: "pointues", cOreilles: 0x6e5c4c, cOreillesInt: 0xc8a890, queue: "aucune", defensesK: 0.7, cDefenses: C.creme, cPattes: 0x6e5c4c, pied: "fendu", cSabots: 0x3a322c, grosYeux: true, nez: 1.0, ventre: true }],
    // ----- 145 : petit mulot brun -> mulot des champs à longue queue
    Mulotin: ["mulot", { c: 0xb98052, c2: 0xf6ecd8, cDos: 0x8a5a32, ventre: true, L: 0.72, H: 0.52, W: 0.48, jambe: 0.12, jl: 0.06, tete: 1.2, museau: 1.0, oreilles: "grandesRondes", cOreilles: 0xb98052, cOreillesInt: 0xf0b0b0, queue: "aucune", cPattes: 0xf0d8c0, cPieds: 0xf0d8c0, grosYeux: true }],
    // ----- 146 : poussin brun-jaune -> jeune poule brune -> grande poule brune dorée
    Poussinou: ["poule", { c: 0xe9c066, c2: 0xf8e3a4, cDos: 0xe0b455, cAiles: 0xd2a04c, cTete: 0xe9c066, cBec: C.orange, cPattes: 0xe0a050, corpsK: 0.78, jambe: 0.2, cou: 0.0, tete: 1.25, creteK: 0, duvet: 5, touffe: 0xf0cc70, nQueue: 3, cQueue: 0xd2a04c, grosYeux: true }],
    // ----- 147 : petite gerboise brune -> gerboise aux longues pattes arrière
    Gerbinou: ["gerboise", { c: 0xcf9a62, c2: 0xf6e8cc, cPattes: 0xe8c8a0 }],
    // ----- 148 : veau de gnou -> jeune gnou -> gnou adulte à barbe sombre
    Gnouillon: ["gnou", { c: 0x9a7b58, c2: 0xc9ac84, cTete: 0x5a463a, cMuseau: 0x4a3a30, cSombre: 0x3a2e2a, cCrinGnou: 0x4a3a30, L: 0.95, H: 0.78, W: 0.62, jambe: 0.5, jl: 0.105, tete: 1.35, museau: 1.0, oreilles: "pointues", cOreilles: 0x5a463a, cOreillesInt: 0xc9ac84, queue: "aucune", cPattes: 0x7e6248, pied: "fendu", cSabots: 0x2a2224, grosYeux: true, cCornes: 0x5a4a3a, cBarbe: 0xe6e0d4, ecart: 0.28 }],
    // ----- 149 : petit chacal doré -> chacal doré
    Chacalou: ["chacal", { c: 0xdcaa62, c2: 0xf3e6c8, cSelle: 0x74604c, ventre: true, L: 0.95, H: 0.62, W: 0.5, jambe: 0.36, jl: 0.095, tete: 1.05, museau: 1.35, oreilles: "pointues", oreillesK: 1.5, cOreilles: 0xdcaa62, cOreillesInt: 0xf0d0b0, queue: "aucune", boutQueue: 0x2c2426, cPattes: 0xcc9850, pied: "doigts", grosYeux: true, cCollerette: 0xf0d9a8 }],
    // ----- 150 : autruche (4 stades)
    Autruchon: ["autruche", { c: 0xe3cc9c, c2: 0xf3e6c4, cAiles: 0xd6b878, rayures: 0x6e5238, duvet: 0, jambe: 0.4, cou: 0.3, corpsK: 0.8, cCou: 0xe3cc9c, cPattes: 0xe8c8b0, cBec: 0xd8b090, plumesQueue: 3, cQueue: 0xe3cc9c, aileK: 0.6, duvetCou: 0xf0e0b8 }],
    // ----- 151 : ours brun (4 stades)
    Oursillon: ["oursTerre", { c: 0x8a5a36, c2: 0xb88a60, cMuseau: 0xd9b88c, cPattes: 0x7a4c2c, cPieds: 0x6a4026, L: 0.85, H: 0.8, W: 0.8, jambe: 0.2, jl: 0.15, tete: 1.35, museau: 0.55, oreilles: "rondes", cOreilles: 0x8a5a36, cOreillesInt: 0xd9b88c, queue: "courte", grosYeux: true, pied: "patte", ventre: true, cPlastron: 0xc99a6a }],
    // ----- 152 : zèbre (3 stades)
    Zébrillon: ["zebre", { c: 0xeadbbf, c2: 0xf5ecd8, cCrin: 0x6e4c30, cRayure: 0x7a5232, bandes: 0x7a5232, cMuseau: 0x6a5040, cTete: 0xeadbbf, L: 0.85, H: 0.62, W: 0.46, jambe: 0.55, jl: 0.095, tete: 1.05, cou: 0.5, museau: 1.5, oreilles: "pointues", oreillesK: 1.2, cOreilles: 0xeadbbf, cOreillesInt: 0xf0c8b8, queue: "aucune", queueK: 0.55, pied: "sabot", cSabots: 0x3a2e28, cPattes: 0xeadbbf, grosYeux: true, crinK: 0.8 }],
  }, {
    // ===== les 3es stades des anciennes familles Terre (Sabloux, Argilou) : leurs stades 1 et 2 sont dans modeles.js =====
    Sabloux: [null, ["fennecAdulte", { c: 0xecdcb2, c2: C.blanc, cOreilles: 0xecdcb2, cOreillesInt: 0xf0d0c4, L: 1.0, H: 0.72, W: 0.6, jambe: 0.55, jl: 0.1, museau: 1.25, tete: 1.0, oreilles: "fennec", oreillesK: 1.0, queue: "aucune", cPattes: 0xe0cf9e, pied: "doigts", grosYeux: true, ventre: true }]],
    Argilou: [null, ["pangolinBoule", { c: 0xb88858, c2: 0xc9a070, cEcailles: 0xa87040 }]],
    // ===== les nouvelles familles : [stade 2, stade 3, stade 4] =====
    Ânillon: [{ L: 1.1, H: 0.82, W: 0.7, jambe: 0.48, jl: 0.14, tete: 1.1, museau: 0.9, c: 0x7c6a5a, cOreilles: 0x7c6a5a, oreillesK: 1.25, grosYeux: false, cPattes: 0x6c5c4c, cBas: 0x5e4e40, cJoues: 0x7c6a5a }],       // Ânadour (bât rouge, sacoches)
    Hamstin: [{ L: 0.9, H: 0.92, W: 1.0, jambe: 0.12, tete: 1.2, c: 0xde9a4c, cJoues: 0xf8dca8 }],                                                                                  // Hamstadore (graines dans les joues, mèche, graine qui brille)
    Prairiou: [{ c: 0xb88a52, cDos: 0x8a5a2e }],                                                                                                                                   // Prairidor (masque, bandes, 2e terrier, fleur qui brille)
    Phacoton: [{ L: 1.2, H: 0.85, W: 0.9, jambe: 0.42, jl: 0.14, tete: 1.3, c: 0x74604c, cTete: 0x6a5744, cOreilles: 0x5e4c3c, defensesK: 1.9, cDefenses: 0xf1e6c8, grosYeux: false, cMuseau: 0x5e4c3c, cPattes: 0x5e4c3c, cCrinD: 0xf0e0b4 }],   // Phacodure
    Mulotin: [{ L: 0.85, H: 0.58, W: 0.52, jambe: 0.15, tete: 1.1, c: 0xa8683c, cOreilles: 0xa8683c, cDos: 0x7a4a28 }],                                                             // Mulotor (épi de blé, anneaux de queue)
    Poussinou: [
      { c: 0xa8703c, c2: 0xd8b070, cDos: 0x8a5a2e, cAiles: 0x8a5a2e, cTete: 0xa8703c, cBec: C.jaune, cPattes: C.jaune, corpsK: 1.0, jambe: 0.32, cou: 0.14, tete: 1.0, creteK: 0.45, cCrete: C.rouge, duvet: 0, touffe: null, nQueue: 5, cQueue: 0x7a4a24, grosYeux: false, moucheture: 0xf0d8a0, bandesAiles: 0xd8b070 },      // Poulenotte
      { c: 0xcc8e3e, c2: 0xedc878, cDos: 0xa8662a, cAiles: 0xa86a2a, cTete: 0xd09a48, jambe: 0.44, cou: 0.3, corpsK: 1.1, tete: 1.0, creteK: 1.15, collerettePlumes: 0xf0c860, cCollerette2: 0xd8982a, nQueue: 5, faucilles: 3, cQueue: 0x6a3a1c, cQueue2: 0x2e7a5a, cPattes: 0xe8c860, ergots: true, bandesAiles: 0xf0d8a0, moucheture: null },                          // Poulandore
    ],
    Gerbinou: [{ c: 0xc08850, cPattes: 0xdcba90, rayeDos: true }],                                                                                                                 // Gerbondor (bande de hanche, bords d'oreille sombres, anneau de queue)
    Gnouillon: [
      { c: 0x7a6a5a, c2: 0xa89684, cPattes: 0x5e5044, cTete: 0x3e3230, cMuseau: 0x32282a, L: 1.1, H: 0.88, jambe: 0.58, jl: 0.115, tete: 1.25 },                                    // Gnoubarbe (barbe, grandes cornes, crinière)
      { c: 0x5e5e62, c2: 0x8a8a8c, cPattes: 0x3e3a3a, cTete: 0x2a2426, cMuseau: 0x241c1e, L: 1.3, H: 1.0, W: 0.8, jambe: 0.64, jl: 0.125, tete: 1.15, cCornes: 0xe8dcc4, cBosseG: 0x56565a },  // Gnoutaure (cornes crème, bandes, raie dorée)
    ],
    Chacalou: [{ c: 0xd49a50, cSelle: 0x4e4036, L: 1.15, H: 0.7, W: 0.56, jambe: 0.5, jl: 0.105, tete: 1.0, museau: 1.4, cPattes: 0xc08844, grosYeux: false, oreillesK: 1.7 }],     // Chacalor (collerette, plastron, crinière, queue en brosse)
    Autruchon: [
      { c: 0x9d9690, c2: 0xc4bdb2, cAiles: 0x8a837c, rayures: null, duvet: 0, duvetCou: null, jambe: 0.8, cou: 0.9, corpsK: 0.85, cCou: 0xd6bfae, cPattes: 0xd8b4a4, plumesQueue: 5, cQueue: 0x9d9690, aileK: 0.9, touffeTete: 0xc4bdb2 },   // Autrucelle
      { c: 0x7e6350, c2: 0x9a8068, cAiles: 0x6e5444, jambe: 1.0, cou: 1.1, corpsK: 1.0, cCou: 0xd9b8a8, cPattes: 0xd8b0a0, plumesQueue: 7, cQueue: 0x8a6e5a, aileK: 1.0, touffeTete: null, cCuisse: 0x7e6350 },    // Autrubrun
      { c: 0x25252b, c2: 0x3a3a42, cAiles: 0x2a2a30, cBoutAile: 0xf6f4ee, jambe: 1.15, cou: 1.2, corpsK: 1.08, cCou: 0xc9a6b6, cPattes: 0xe0a8b0, cOngles: 0xd89aa6, plumesQueue: 9, cQueue: 0xf6f4ee, cBoutQueue: 0xfff0d0, aileK: 1.2, collerette: 0xf6f4ee, cBec: 0xe8b4b4, cCuisse: 0x25252b },  // Autrunoir
    ],
    Oursillon: [
      { L: 1.05, H: 0.92, W: 0.9, jambe: 0.3, tete: 1.2, c: 0x7e4e2c, cBosse: 0x7e4e2c, cOreilles: 0x7e4e2c, cPattes: 0x6e4224, cPieds: 0x5e381e, cCriniere: 0x9a6a3c },                  // Brunelet (bosse, plastron, favoris, ambre sur les épaules)
      { L: 1.35, H: 1.05, W: 1.0, jambe: 0.4, jl: 0.18, tete: 1.1, c: 0x6a4126, c2: 0x9a7048, cBosse: 0x7a5232, cCriniere: 0xb08a50, cCriniere2: 0x9a7048, cOreilles: 0x6a4126, cPattes: 0x5a361e, cPieds: 0x4e2e18, cMuseau: 0xc8a070, queue: "courte", cPlastron: 0xc09a68 },       // Brunours (crinière, crête de poils)
      ["ursDebout", { c: 0x62391f, c2: 0x8a6240, cMuseau: 0xc09a68, cC2: 0x9a7448, cCrete: 0xb89058, cCriniere: 0xb89058, cCriniere2: 0x9a7448, cPieds: 0x4e2e18, cGriffes: 0xf0e4c8, tete: 1.05 }],                  // Brunotitan
    ],
    Zébrillon: [
      { c: 0xf0e6d2, cRayure: 0x4a382c, bandes: 0x4a382c, cCrin: 0x4a382c, L: 1.0, H: 0.72, W: 0.54, jambe: 0.7, jl: 0.1, cou: 0.65, tete: 1.0, queueK: 0.85, crinK: 1.1, cSabots: 0x2a2220 },                                    // Zébrelle (crinière longue, toupet, perles dorées)
      { c: 0xfbf9f3, cRayure: 0x1a181c, bandes: 0x1a181c, cCrin: 0x1a181c, L: 1.18, H: 0.82, W: 0.62, jambe: 0.8, jl: 0.105, cou: 0.85, tete: 0.95, crinK: 1.5, queueK: 1.1, cMuseau: 0x2a2224, cSabots: 0x1a1618, fier: 1 },          // Zébrastre (cou arqué, queue ornée)
    ],
  });

  // ===================== Codeur 260 : 3es stades des deux familles « fortes » de la Terre (ex-Majestueuses) =====================
  ajouterEspeces(null, {
    // Steppon -> Bisonnaire -> Bisonmajeur
    Steppon: [null, ["bisonRoi", { L: 1.62, H: 1.25, W: 1.15, jambe: 0.5, jl: 0.15, tete: 1.2, teteDy: 0.12, c: 0x6a4428, c2: 0x4a3020, pied: "fendu", cSabots: 0x2a1c14, cMuseau: 0x3a2a20, oreilles: "petites", cOreilles: 0x6a4428, cOreillesInt: 0xa87a46, queue: "aucune", grosYeux: false, oeilK: 0.9 }]],
    // Séismot -> Séismaure -> Séismonarque
    Séismot: [null, ["elephantRoi", { L: 1.55, H: 1.35, W: 1.2, jambe: 0.55, jl: 0.2, tete: 1.35, c: 0x8c8278, c2: 0xaaa296, museau: 0.1, oreilles: "aucune", queue: "aucune", pied: "pilier", cPattes: 0x8c8278, cBas: 0x847a70, cPieds: 0x7c7268, grosYeux: false, oeilK: 0.8, joueK: 0.7, ecart: 0.29 }]],
  });
})();
