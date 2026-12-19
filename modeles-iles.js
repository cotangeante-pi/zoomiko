// Les modèles 3D du MONDE 2 « Les îles Soleil » (Codeur 388) : 10 familles de vrais animaux des îles tropicales, des mangroves, des plages et des volcans.
// Chargé APRÈS modeles.js et modeles-air.js / modeles-anciens.js (qui donnent oiseauA, singeAncien, crabeAncien, lezardAncien) : voir galerie.html.
// Mode d'emploi des formes : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Formes nouvelles créées ICI :
//   mantaIles     : la raie manta (grandes ailes pointues, cornes de tête, taches blanches aux épaules, ventre clair)
//   perroquetMer  : le poisson-perroquet (front bombé, bec de dents, nageoires en voile, queue en éventail)
//   iguaneIles    : l'iguane marin (corps bas, tête carrée à croûte de sel, crête de piquants, queue plate)
//   vaseuxIles    : le poisson sauteur de la mangrove (yeux sur le dessus, nageoires en « bras », grande voile sur le dos)
//   toucanIles    : l'oiseau sculpté oiseauA + le très gros bec rayé
//   singeAraignee : le singe gibbon de singeAncien + une longue queue qui s'enroule
//   crabeCoco     : le crabe de modeles-anciens + la demi-noix de coco portée sur le dos
// Les autres familles réutilisent les formes existantes avec d'autres couleurs et d'autres détails : oiseauA (fou, ara), lezardAncien (lézard des laves).
// Les noms de chaque stade sont aussi donnés à modeles.js (_QUI) : modele("Mantazur") trouve sa famille même si creatures.js ne la connaît pas encore.
"use strict";

(function () {
  const COTES = [-1, 1];
  const cote = s => s > 0 ? "G" : "D";
  const T = (g, n0, nom) => { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; };
  const fin = g => { for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps"; return g; };
  const regard = 0x3a2420;
  // un petit sourire : trois points reliés
  function sourire(g, x, y, z, w, r) { courbe(g, [[x - w, y + w * 0.35, z], [x, y, z + 0.02], [x + w, y + w * 0.35, z]], r || 0.011, r || 0.011, regard, 4); }

  // =====================================================================================================
  // mantaIles : la raie manta. Corps plat en losange, tête large à bouche rose, deux cornes qui se roulent devant,
  // de grandes ailes pointues en lobes (dos sombre, ventre clair), deux taches blanches aux épaules, une queue fine.
  // =====================================================================================================
  function mantaIles(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? 0xf4f0ea, cT = o.cTache ?? 0xffffff, f2 = grand ? 1 : 0, y0 = 0.72;
    const K = (o.K ?? 1) * (1 + 0.18 * f2) * (stade >= 3 ? 1.08 : 1);
    boule(g, 0.45, c, 0, y0, 0.0, 1.0, 0.5, 1.2);
    boule(g, 0.4, c2, 0, y0 - 0.08, 0.05, 0.9, 0.36, 1.1);
    boule(g, 0.3, c, 0, y0 + 0.02, 0.45, 1.5, 0.75, 0.85);                                                           // la tête large
    boule(g, 0.2, o.cBouche ?? 0xf7cfcc, 0, y0 - 0.05, 0.76, 1.55, 0.42, 0.5);                                         // la bouche rose
    sourire(g, 0, y0 - 0.1, 0.9, 0.13, 0.012);
    for (const s of COTES) pic(g, 0.075, 0.3 + 0.12 * f2, c, s * 0.3, y0 - 0.02, 0.66, s * 0.1, -0.05, 1, 6);          // les cornes de tête
    yeux(g, 0.31, y0 + 0.1, 0.6, 0.072, true);
    for (const s of COTES) boule(g, 0.05, o.cJoues ?? 0xf5a8c0, s * 0.2, y0 - 0.02, 0.8, 1, 0.6, 0.5);
    // les taches blanches aux épaules (et le motif du dos)
    for (const s of COTES) {
      boule(g, 0.1, cT, s * 0.4, y0 + 0.075, 0.32, 1.7, 0.22, 1.5);
      if (o.cDos2) for (let i = 0; i < 3 + f2 * 2; i++) boule(g, 0.04, o.cDos2, s * (0.7 + i * 0.2), y0 + 0.07, 0.05 - i * 0.14, 1.2, 0.3, 1.2);
    }
    for (const s of COTES) {                                                                                          // les ailes : des lobes qui s'effilent vers l'arrière
      const n0 = g.children.length, nm = "aile" + cote(s), N = 5 + f2;
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), x = (0.3 + t * 1.35) * K, z = 0.28 - t * 0.65, rx = (0.42 * (1 - 0.62 * t) + 0.08) * K, rz = 0.5 * (1 - 0.62 * t) + 0.1;
        boule(g, 1, c, s * x, y0 - 0.02 * t, z, rx, 0.07, rz);
        boule(g, 1, c2, s * x, y0 - 0.05 - 0.02 * t, z, rx * 0.92, 0.05, rz * 0.9);
        if (o.cBord && i > 0) boule(g, 1, o.cBord, s * (x + rx * 0.35), y0 - 0.02 * t + 0.012, z - rz * 0.3, rx * 0.7, 0.05, rz * 0.7);
      }
      pic(g, 0.09, 0.42 * K, c, s * 1.62 * K, y0 - 0.03, -0.34, s, 0, -1, 6);                                          // la pointe de l'aile
      T(g, n0, nm); piv[nm] = [s * 0.28, y0, 0.05];
    }
    let n0 = g.children.length;
    courbe(g, [0, 1, 2, 3, 4, 5].map(i => [0, y0 - 0.02 - 0.012 * i, -0.55 - 0.24 * i]), 0.075, 0.014, c, 6);              // la queue fine
    if (o.cBoutQueue) boule(g, 0.03, o.cBoutQueue, 0, y0 - 0.085, -1.78);
    T(g, n0, "queue"); piv.queue = [0, y0, -0.5];
    g.userData.piv = piv;
    marquerTete(g, y0, 0.55, 0.3, y0, 0.45, -0.3);
    return fin(g);
  }
  FORMES.mantaIles = mantaIles;
  ANIM.mantaIles = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv || {}, vol: { amp: 0.5, pend: true, vite: 5 }, c() { return null; } });

  // =====================================================================================================
  // perroquetMer : le poisson-perroquet. Corps long et rond, front bombé (très bombé chez le grand), bec de dents clair,
  // petites écailles claires, nageoires du dos et du ventre en voile, queue en éventail.
  // =====================================================================================================
  function perroquetMer(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? 0xf7a8c0, cF = o.cFront ?? c, cN = o.cNag ?? c2, y = 0.8, f2 = grand ? 1 : 0, bosse = o.bosse ?? 0;
    boule(g, 0.5, c, 0, y, 0, 0.58, 0.78, 1.2);                                                                      // le corps
    boule(g, 0.4, c2, 0, y - 0.2, 0.05, 0.5, 0.55, 1.05);                                                             // le ventre
    boule(g, 0.34, cF, 0, y + 0.1 + bosse * 0.07, 0.52, 0.8 + bosse * 0.1, 0.95 + bosse * 0.25, 0.95);                    // le front bombé
    if (bosse) boule(g, 0.2, o.cBosse ?? cF, 0, y + 0.42 + bosse * 0.08, 0.5, 0.8, 0.9, 1.1);
    // le bec : deux plaques de dents soudées, le haut et le bas
    boule(g, 0.15, o.cBec ?? 0xf6efd8, 0, y - 0.06, 0.94, 1.25, 0.55, 0.75);
    boule(g, 0.12, o.cBec ?? 0xf6efd8, 0, y - 0.16, 0.9, 1.15, 0.45, 0.75);
    sourire(g, 0, y - 0.13, 1.03, 0.07, 0.01);
    for (const s of COTES) boule(g, 0.07, o.cJoues ?? 0xf6a0b8, s * 0.27, y - 0.06, 0.62, 0.5, 0.8, 1.1);
    yeux(g, 0.27, y + 0.12 + bosse * 0.03, 0.62, 0.075, true);
    if (o.rayuresVisage) for (const s of COTES) for (let i = 0; i < 2; i++) boule(g, 1, o.rayuresVisage, s * 0.285, y - 0.09 - i * 0.07, 0.72 - i * 0.05, 0.04, 0.025, 0.2 - i * 0.04);
    // les petites écailles claires sur les flancs
    for (let i = 0; i < 9 + 4 * f2; i++) {
      const a = i * 2.4, z = 0.3 - (i % 5) * 0.25, h = ((i * 0.37) % 1) * 0.5 - 0.15, x = 0.545 * Math.sqrt(Math.max(0.1, 1 - (z / 1.2) ** 2)) * 0.95;
      boule(g, 0.05, o.cPoints ?? c2, (i % 2 ? 1 : -1) * x, y + h, z - 0.2, 0.3, 1, 1);
    }
    // les nageoires du dos et du ventre : une rangée de petites voiles
    const nd = 7 + f2 * 2, hd = (o.voile ?? 0.3) + 0.06 * f2;
    for (let i = 0; i < nd; i++) {
      const t = i / (nd - 1), z = 0.42 - t * 1.0, hh = hd * (0.7 + 0.3 * Math.sin(t * 3.1));
      boule(g, 1, i % 2 ? (o.cNag2 ?? cN) : cN, 0, y + 0.74 * Math.sqrt(Math.max(0.15, 1 - (z / 1.2) ** 2)) + hh * 0.35, z, 0.035, hh, 0.13);
      if (i % 2 === 0 && i < nd - 1) boule(g, 1, cN, 0, y - 0.7 * Math.sqrt(Math.max(0.15, 1 - ((z - 0.1) / 1.2) ** 2)) - 0.04, z - 0.1, 0.035, 0.1 + 0.05 * f2, 0.14);
    }
    let n0 = g.children.length;
    for (const s of COTES) {                                                                                            // les nageoires du côté (qui pagaient)
      const m = boule(g, 0.2, cN, s * 0.5, y - 0.15, 0.2, 0.9, 0.09, 0.7, true); m.rotation.set(0, s * 0.4, -s * 0.5); m.userData.p = "nageoire" + cote(s);
      piv["nageoire" + cote(s)] = [s * 0.45, y - 0.15, 0.2];
    }
    n0 = g.children.length;
    const nq = 7 + f2 * 2;
    for (let i = 0; i < nq; i++) {                                                                                      // la queue : un éventail de tranches
      const u = (i / (nq - 1)) * 2 - 1, L = (0.34 + 0.12 * f2) * (0.7 + 0.3 * Math.cos(u * 1.4));
      const m = boule(g, 1, i % 2 ? (o.cNag2 ?? cN) : (o.cQueue ?? cN), 0, y + u * 0.3, -1.12 - L * 0.5, 0.045, 0.2 - 0.04 * Math.abs(u), L * 0.5);
      m.rotation.x = -u * 0.38;
    }
    boule(g, 0.14, c, 0, y, -1.0, 0.6, 1.0, 1.5);
    if (o.filaments) for (const s of COTES) courbe(g, [[s * 0.08, y + 0.35, -1.2], [s * 0.16, y + 0.62, -1.5], [s * 0.2, y + 0.7, -1.85]], 0.02, 0.006, cN, 4);
    T(g, n0, "queue"); piv.queue = [0, y, -1.0];
    g.userData.piv = piv;
    marquerTete(g, y + 0.1, 0.6, 0.34, y, 0.4, -0.4);
    return fin(g);
  }
  FORMES.perroquetMer = perroquetMer;
  ANIM.perroquetMer = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv, c: () => null });

  // =====================================================================================================
  // iguaneIles : l'iguane marin des plages de lave. Corps bas et lourd, tête carrée et large (croûte de sel blanche), yeux doux,
  // rangée de piquants sur le dos, queue plate, pattes courtes à grosses griffes.
  // =====================================================================================================
  function iguaneIles(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cCr = o.cCrete ?? 0xdedad0, f2 = grand ? 1 : 0, yc = 0.42;
    boule(g, 0.5, c, 0, yc, 0.0, 0.85, 0.55, 1.45);
    boule(g, 0.4, c2, 0, yc - 0.1, 0.05, 0.75, 0.4, 1.25);
    if (o.cFlancs) for (const s of COTES) for (let i = 0; i < 4 + 2 * f2; i++) boule(g, 0.09, o.cFlancs, s * (0.38 + 0.02 * (i % 2)), yc + 0.02 + 0.06 * (i % 2), 0.55 - i * 0.28, 0.5, 1.2, 1.5);
    boule(g, 0.3, c, 0, yc + 0.07, 0.62, 0.9, 0.85, 1.0);                                                              // le cou épais
    // la tête : carrée, large, museau court et plat
    let n0 = g.children.length;
    boule(g, 0.32, o.cTete ?? c, 0, yc + 0.1, 1.0, 1.05, 0.8, 1.1);
    boule(g, 0.2, o.cMuseau ?? c, 0, yc + 0.04, 1.3, 1.1, 0.75, 0.95);
    for (const s of COTES) { boule(g, 0.035, 0x2a2020, s * 0.07, yc + 0.07, 1.46, 1, 1, 0.6); boule(g, 0.05, o.cJoues ?? 0xe89080, s * 0.25, yc + 0.0, 1.12, 1, 0.8, 0.5); }
    sourire(g, 0, yc - 0.06, 1.46, 0.13, 0.011);
    for (let i = 0; i < 5; i++) boule(g, 0.06 + 0.012 * (i % 2), o.cSel ?? 0xf4f1ea, Math.sin(i * 2.3) * 0.17, yc + 0.34 - 0.02 * (i % 3), 0.95 + (i % 3) * 0.1, 1, 0.6, 1);      // la croûte de sel
    for (const s of COTES) boule(g, 0.05, o.cSel ?? 0xf4f1ea, s * 0.08, yc + 0.17, 1.4, 1.2, 0.7, 1);                          // le sel sur le nez
    yeux(g, 0.22, yc + 0.27, 1.12, 0.075, true);
    if (o.cornes) for (const s of COTES) boule(g, 0.07 + 0.015 * f2, cCr, s * 0.15, yc + 0.37, 1.18, 1, 0.8, 1.1);                  // Codeur 392 : deux petites bosses douces au-dessus des yeux (plus de cornes pointues)
    T(g, n0, "tete"); piv.tete = [0, yc + 0.05, 0.75];
    // la crête de piquants, du cou au bout du dos
    const nc = 7 + 3 * f2;
    // Codeur 392 : une crête dorsale DOUCE (des bosses rondes et basses, couleur proche du corps), plus de piquants clairs qui font cornes
    for (let i = 0; i < nc; i++) { const z = 0.7 - i * (1.35 / nc), y = yc + 0.12 + 0.2 * Math.sqrt(Math.max(0, 1 - (z / 0.78) * (z / 0.78))), r = (0.085 + 0.025 * f2) * (1 - 0.3 * i / nc); boule(g, r, cCr, 0, y, z, 0.8, 1.0, 1.15); }
    // les quatre pattes : cuisse vers l'extérieur, coude, main à griffes
    for (const s of COTES) for (const av of [1, -1]) {
      n0 = g.children.length; const Z = av * 0.55, nm = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);
      lien(g, [s * 0.4, yc - 0.02, Z], [s * 0.64, 0.24, Z + 0.03 * av], 0.12, 0.09, cP, 8);
      boule(g, 0.09, cP, s * 0.64, 0.24, Z + 0.03 * av);
      lien(g, [s * 0.64, 0.24, Z + 0.03 * av], [s * 0.66, 0.07, Z + 0.1 * av], 0.085, 0.07, cP, 7);
      boule(g, 0.09, o.cMains ?? cP, s * 0.66, 0.05, Z + 0.14 * av, 1.2, 0.5, 1.4);
      for (const d of [-1, 0, 1]) { boule(g, 0.034, o.cMains ?? cP, s * 0.66 + d * 0.075, 0.04, Z + 0.28 * av, 1, 0.7, 1.3); pointe(g, 0.016, 0.06, o.cGriffes ?? 0xe8e0cc, s * 0.66 + d * 0.075, 0.04, Z + 0.36 * av, Math.PI / 2 * av, 0, 0, 4); }
      T(g, n0, nm); piv[nm] = [s * 0.4, yc, Z];
    }
    // la queue plate, qui ondule
    n0 = g.children.length;
    const pts = []; for (let i = 0; i <= 10; i++) pts.push([Math.sin(i * 0.55) * 0.14, yc - 0.03 - i * 0.02, -0.65 - i * 0.2]);
    courbe(g, pts, 0.22, 0.03, c, 8); boule(g, 0.2, c, 0, yc - 0.02, -0.65, 1.0, 0.9, 1);
    for (let i = 0; i < 6 + f2 * 2; i++) boule(g, 0.065 * (1 - 0.05 * i), cCr, Math.sin(i * 0.55 + 1) * 0.12, yc + 0.1 - i * 0.02, -0.8 - i * 0.25, 0.8, 0.9, 1.1);
    T(g, n0, "queue"); piv.queue = [0, yc, -0.65];
    g.userData.piv = piv;
    marquerTete(g, yc + 0.12, 1.0, 0.32, yc, 0.8, -0.5);
    return fin(g);
  }
  FORMES.iguaneIles = iguaneIles;
  ANIM.iguaneIles = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

  // =====================================================================================================
  // vaseuxIles : le poisson sauteur de la mangrove (périophthalme). Corps allongé couché sur la vase, yeux globuleux sur le dessus de la tête,
  // nageoires de devant en petits « bras », grande voile sur le dos (qui se déploie chez le grand), queue en éventail.
  // =====================================================================================================
  function vaseuxIles(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? 0xe8dcb8, cV = o.cNag ?? 0xe89a3a, f2 = grand ? 1 : 0, yc = 0.38;
    boule(g, 0.4, c, 0, yc, -0.05, 0.75, 0.62, 1.55);
    boule(g, 0.33, c2, 0, yc - 0.1, 0.0, 0.62, 0.45, 1.35);
    // la tête : grosse, carrée, avec la bouche large ; les deux yeux sont posés sur de petites bosses, tout en haut
    let n0 = g.children.length;
    boule(g, 0.34, c, 0, yc + 0.06, 0.78, 1.0, 0.85, 1.0);
    boule(g, 0.22, o.cMuseau ?? c, 0, yc - 0.02, 1.02, 1.15, 0.75, 0.9);
    sourire(g, 0, yc - 0.1, 1.2, 0.15, 0.012);
    for (const s of COTES) { boule(g, 0.14, c, s * 0.15, yc + 0.32, 0.8, 1, 0.9, 1); boule(g, 0.06, o.cJoues ?? 0xf0a890, s * 0.28, yc - 0.03, 0.98, 0.7, 0.8, 0.9); }
    yeux(g, 0.15, yc + 0.43, 0.88, 0.075, true);
    T(g, n0, "tete"); piv.tete = [0, yc, 0.55];
    // les petites taches claires (bleues) sur le corps et la tête
    for (let i = 0; i < 10 + 4 * f2; i++) { const z = 0.8 - (i % 6) * 0.3, x = (i % 2 ? 1 : -1) * (0.22 + 0.1 * ((i * 7) % 3) * 0.5), y = yc + 0.25 - 0.05 * (i % 3); boule(g, 0.032, o.cTaches ?? 0x58b8e8, x, y, z - 0.1, 1, 1, 1, true); }
    // la grande voile du dos
    const nv = 8 + 2 * f2;
    for (let i = 0; i < nv; i++) {
      const t = i / (nv - 1), z = 0.45 - t * 1.3, h = (0.26 + 0.2 * f2) * (0.6 + 0.4 * Math.sin(t * 3.0));
      boule(g, 1, i % 2 ? (o.cNag2 ?? cV) : cV, 0, yc + 0.36 + h * 0.5, z, 0.03, h * 0.5 + 0.06, 0.13);
    }
    // les nageoires du devant en « bras » (pour se traîner) et celles de derrière
    for (const s of COTES) {
      n0 = g.children.length;
      lien(g, [s * 0.3, yc - 0.05, 0.4], [s * 0.52, yc - 0.18, 0.5], 0.07, 0.055, c, 7);
      boule(g, 0.05, c, s * 0.52, yc - 0.18, 0.5);
      lien(g, [s * 0.52, yc - 0.18, 0.5], [s * 0.56, 0.05, 0.62], 0.055, 0.045, c, 7);
      boule(g, 0.12, cV, s * 0.56, 0.04, 0.7, 1.0, 0.35, 1.3);
      T(g, n0, "patteAv" + cote(s)); piv["patteAv" + cote(s)] = [s * 0.3, yc - 0.05, 0.4];
      n0 = g.children.length;
      boule(g, 0.11, cV, s * 0.35, 0.07, -0.45, 1.0, 0.35, 1.3);
      T(g, n0, "patteAr" + cote(s)); piv["patteAr" + cote(s)] = [s * 0.3, yc - 0.1, -0.45];
    }
    n0 = g.children.length;
    const nq = 6;
    for (let i = 0; i < nq; i++) { const u = (i / (nq - 1)) * 2 - 1, L = 0.4 * (0.7 + 0.3 * Math.cos(u * 1.4)); const m = boule(g, 1, i % 2 ? cV : (o.cQueue ?? c), 0, yc + u * 0.12, -1.0 - L * 0.5, 0.04, 0.16 - 0.03 * Math.abs(u), L * 0.5); m.rotation.x = -u * 0.3; }
    boule(g, 0.14, c, 0, yc, -0.85, 0.6, 0.9, 1.5);
    T(g, n0, "queue"); piv.queue = [0, yc, -0.9];
    g.userData.piv = piv;
    marquerTete(g, yc + 0.1, 0.8, 0.34, yc, 0.6, -0.5);
    return fin(g);
  }
  FORMES.vaseuxIles = vaseuxIles;
  ANIM.vaseuxIles = (o, grand, g) => ({ mode: "quad", p: g.userData.piv, c: () => null });

  // =====================================================================================================
  // toucanIles : oiseauA (corps, ailes, queue, pattes, tête et yeux doux) sans bec, auquel on ajoute le très gros bec du toucan :
  // une longue courbe ronde (haut orange-jaune, bas plus clair), bout rouge, bande foncée à la base, anneau bleu autour de l'œil.
  // =====================================================================================================
  function toucanIles(o, grand, stade) {
    const g = FORMES.oiseauA(Object.assign({}, o, { bec: "aucun" }), grand, stade);
    const t = g.userData.tete; if (!t) return g;
    const hr = t.r, hy = t.y, hz = t.z, n0 = g.children.length, k = (o.becK ?? 1);
    const cH = o.cBec ?? 0xf2b13a, cB = o.cBec2 ?? 0xf7d98a, L = hr * 3.1 * k;                                                                                          // Codeur 392 : bec plus long (il paraissait court de face)
    const haut = [], bas = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      haut.push([0, hy - hr * 0.02 - hr * 0.7 * u * u * (o.bec2 ?? 1) + hr * 0.1 * Math.sin(u * 3), hz + hr * 0.7 + L * u]);
      bas.push([0, hy - hr * 0.26 - hr * 0.3 * u * u, hz + hr * 0.7 + L * u * 0.97]);
    }
    for (let i = 0; i < 6; i++) {
      const u0 = i / 6, u1 = (i + 1) / 6;
      lien(g, haut[i], haut[i + 1], hr * 0.6 * (1 - 0.6 * u0), hr * 0.6 * (1 - 0.6 * u1), i >= 5 ? (o.cBoutBec ?? 0xe0402a) : cH, 9);
      lien(g, bas[i], bas[i + 1], hr * 0.46 * (1 - 0.6 * u0), hr * 0.46 * (1 - 0.6 * u1), cB, 8);
    }
    boule(g, hr * 0.3, o.cBoutBec ?? 0xe0402a, haut[6][0], haut[6][1], haut[6][2], 0.9, 0.9, 1.1);
    boule(g, hr * 0.54, o.cBaseBec ?? 0x2a2a30, 0, hy - hr * 0.1, hz + hr * 0.78, 1.0, 0.9, 0.45);                       // la bande foncée à la base du bec
    if (o.rayuresBec) for (let i = 1; i < 4; i++) { const p = haut[i]; boule(g, hr * 0.46 * (1 - 0.5 * i / 6), o.rayuresBec, p[0], p[1] + hr * 0.02, p[2], 1.02, 1.0, 0.1); }
    if (o.cAnneau) for (const s of COTES) boule(g, hr * 0.32, o.cAnneau, s * hr * 0.5, hy + hr * 0.12, hz + hr * 0.6, 0.7, 1.05, 0.55);
    for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "tete";
    return g;
  }
  FORMES.toucanIles = toucanIles;
  ANIM.toucanIles = ANIM.oiseauA;

  // =====================================================================================================
  // singeAraignee : le singe-araignée = singeAncien en « gibbon » (bras très longs) + une longue queue préhensile qui s'enroule en spirale.
  // =====================================================================================================
  function singeAraignee(o, grand, stade) {
    const g = FORMES.singeAncien(Object.assign({}, o, { type: "gibbon" }), grand, stade);
    const c = o.c, f2 = grand ? 1 : 0, n0 = g.children.length;
    const pts = [[0, 0.8, -0.22], [0, 0.66, -0.72], [0, 0.46, -1.08], [0, 0.4, -1.5], [0, 0.62, -1.78], [0, 0.95, -1.7], [0, 1.08, -1.4], [0, 0.98, -1.2], [0, 0.82, -1.22]];
    courbe(g, pts, 0.12 + 0.02 * f2, 0.04, c, 7);
    boule(g, 0.12 + 0.02 * f2, c, 0, 0.8, -0.2);
    boule(g, 0.04, o.cBoutQueue ?? o.cVisage ?? 0xe0b8a0, 0, 0.82, -1.22);
    for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "queue";
    g.userData.piv = Object.assign({}, g.userData.piv, { queue: [0, 0.8, -0.2] });
    return g;
  }
  FORMES.singeAraignee = singeAraignee;
  ANIM.singeAraignee = (o, grand, g) => ({ mode: "quad", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // crabeCoco : crabeAncien (six pattes articulées, bras à pince, yeux sur tiges) + une demi-noix de coco portée sur le dos comme un chapeau.
  // =====================================================================================================
  function crabeCoco(o, grand, stade) {
    const g = FORMES.crabeAncien(o, grand, stade);
    const f2 = grand ? 1 : 0, n0 = g.children.length;
    boule(g, 0.34 + 0.04 * f2, o.cCoco ?? 0x7a5232, 0, 0.78, -0.1, 1.0, 0.72, 1.0);
    boule(g, 0.29 + 0.04 * f2, o.cCoco2 ?? 0x9a7048, 0, 0.8, -0.1, 1.0, 0.7, 1.0);
    for (const [x, z] of [[-0.09, 0.0], [0.09, 0.0], [0, -0.12]]) boule(g, 0.04, 0x2a1c12, x, 0.77 + 0.2 + 0.03 * f2, -0.1 + z * 1.0, 1, 0.6, 1);
    for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "corps";
    if (o.etroit) g.scale.x = o.etroit;                                                                                  // Codeur 392 : crabe plus ramassé (moins large)
    return g;
  }
  FORMES.crabeCoco = crabeCoco;
  ANIM.crabeCoco = ANIM.crabeAncien;

  // =====================================================================================================
  // LES 10 FAMILLES. Chaque famille : [premier stade, stade 2, (stade 3)] ; ajouterEspeces({ Petite: [forme, options du stade 1] }, { Petite: [options ajoutées au stade 2, options ajoutées au stade 3] })
  // =====================================================================================================
  const FAMILLES_ILES = [
    ["Bécorin", "Bécorail", "Bécorarc"],
    ["Mantinelle", "Mantazur"],
    ["Toucanet", "Toucabec", "Toucarmin"],
    ["Azurpied", "Fouazur"],
    ["Arapiou", "Aracolor"],
    ["Iguanelle", "Iguamarée"],
    ["Pincocot", "Pincocotier"],
    ["Lavertin", "Lavertor"],
    ["Vasiot", "Vasaut"],
    ["Singelet", "Singelor"],
  ];
  if (typeof _QUI !== "undefined") for (const f of FAMILLES_ILES) f.forEach((n, i) => _QUI.set(n, [f[0], i + 1, f.length]));

  ajouterEspeces({
    // ----- 236 : poisson-perroquet (lagon) : petit poisson turquoise au ventre rose -> front bombé et visage rayé -> grand poisson aux couleurs d'arc-en-ciel
    "Bécorin": ["perroquetMer", { c: 0x3fc3b8, c2: 0xf7a8c0, cFront: 0x5fd8c8, cNag: 0xf08ab0, cNag2: 0x7adfd0, cBec: 0xf6efd8, cPoints: 0xb8f0e4, voile: 0.26 }],
    // ----- 237 : raie manta (lagon) : dos bleu-ardoise, taches blanches aux épaules
    "Mantinelle": ["mantaIles", { c: 0x3e4f72, c2: 0xf4f0ea, cTache: 0xffffff, K: 0.85 }],
    // ----- 238 : toucan (île aux oiseaux) : petit plumage noir, bavoir crème, gros bec jaune-orangé
    "Toucanet": ["toucanIles", { K: 0.9, c: 0x34343c, c2: 0x40404a, cAiles: 0x2c2c34, cTete: 0x34343c, cBavoir: 0xfff0c0, bavoirK: 1.25, bw: 0.45, bh: 0.45, bl: 0.6, tilt: 0.5, jambe: 0.14, hr: 0.3, grosYeux: true,
      cPattes: 0x6a8ab8, cCulotte: 0xe0402a, cBec: 0xf2b13a, cBec2: 0xf7d98a, cBoutBec: 0xd8402a, cBaseBec: 0x2a2a30, becK: 0.8, cAnneau: 0x58c0e8, duvet: 0x4a4a54, nDuvet: 20, duvetL: 0.08,
      queue: { n: 3, spread: 0.1, tl: 0.32 }, wlK: 0.9, pointeL: 0.2, cPrim: 0x24242a }],
    // ----- 239 : fou à pieds bleus (île aux oiseaux) : blanc, ailes brunes, pattes bleu vif
    "Azurpied": ["oiseauA", { K: 0.9, c: 0xf6f4ee, c2: 0xffffff, cAiles: 0x7a6454, cTete: 0xf2eee6, bw: 0.46, bh: 0.46, bl: 0.7, tilt: 0.3, jambe: 0.14, hr: 0.3, grosYeux: true, blush: 0xf2c0b0,
      cPattes: 0x2f9be8, palmes: true, bec: "grue", becL: 1.5, cBec: 0xb4c4d4, cMasque: 0x5a6070, cPrim: 0x4a3a30, cCouv: 0x8a7462, duvet: 0xfbf9f4, nDuvet: 26, duvetL: 0.09,
      queue: { n: 5, spread: 0.07, tl: 0.5, c2: 0x5a4a3c, fork: -0.6 }, wlK: 1.0, pointeL: 0.4 }],
    // ----- 240 : ara (forêt des lianes) : jeune ara rouge, ailes jaunes et bleues, joue blanche
    "Arapiou": ["oiseauA", { K: 0.95, c: 0xd83a2a, c2: 0xe8503a, cAiles: 0xd83a2a, cTete: 0xd83a2a, cJoue: 0xf6efe6, bw: 0.42, bh: 0.46, bl: 0.6, tilt: 0.7, jambe: 0.14, hr: 0.3, grosYeux: true,
      bec: "crochu", cBec: 0xf2ead8, cPattes: 0x6a6a74, cPrim: 0x2f7fd8, cCouv: 0xf2c43a, cBarre: 0xf2c43a, duvet: 0xe8604a, nDuvet: 20, duvetL: 0.08,
      queue: { n: 5, spread: 0.06, tl: 0.55, c2: 0x2f7fd8, fork: -0.6 }, wlK: 1.0, pointeL: 0.3 }],
    // ----- 241 : iguane marin (plage de sable noir) : gris-bleu, sel blanc sur la tête, crête
    "Iguanelle": ["iguaneIles", { c: 0x4a4e5c, c2: 0x7a8090, cPattes: 0x42465a, cCrete: 0x606a7e, cSel: 0xf4f1ea, cJoues: 0xe89080, cGriffes: 0xe8e0cc }],
    // ----- 242 : crabe de cocotier (plage de sable noir) : bleu-violet, pattes orange, demi-noix de coco sur le dos
    "Pincocot": ["crabeCoco", { c: 0x5a58b0, c2: 0xe8c898, cPattes: 0xe0782e, cBouts: 0xffd8a0, cPinces: 0x4a48a0, pincesK: 1.0, etroit: 0.88, cBosses: 0x7a78c8, cJoues: 0xf5a090, echelle: 0.95 }],
    // ----- 243 : lézard des laves (coulées de lave refroidie) : petit lézard brun à rayures claires
    "Lavertin": ["lezardAncien", { c: 0x5a3e34, c2: 0xe0c08a, cPattes: 0x4a3228, cMains: 0x6a463a, rayures: 0xe8d4a8, cJoues: 0xf08a5a, cEcailles: 0x7a5a48, echelle: 0.8 }],
    // ----- 244 : poisson sauteur de la mangrove : olive, taches bleues, voile orange
    "Vasiot": ["vaseuxIles", { c: 0x8a7a50, c2: 0xe8dcb8, cNag: 0xe89a3a, cNag2: 0xf0c060, cTaches: 0x58b8e8, cJoues: 0xf0a890, cMuseau: 0x9a8a5c }],
    // ----- 245 : singe-araignée (forêt des lianes) : brun foncé, ventre fauve, masque clair
    "Singelet": ["singeAraignee", { c: 0x4a3a2e, c2: 0xd8b88a, cVisage: 0xe8c8b0, cAnneau: 0xf4e4d0, cBras: 0x3e3026, cBoutQueue: 0xe8c8b0, echelle: 0.9 }],
  }, {
    "Bécorin": [
      { c: 0x2fb0d0, c2: 0xf09ab8, cFront: 0xf0a060, cBosse: 0xf0a060, bosse: 1, rayuresVisage: 0x1f7fa8, cNag: 0xf06a98, cNag2: 0x58d8e0, cPoints: 0xa8e8f4, voile: 0.32 },
      { c: 0x2f8ae0, c2: 0xf47ca8, cFront: 0xffb347, cBosse: 0xffb347, bosse: 2, rayuresVisage: 0x7ad0f8, cNag: 0xff6a8a, cNag2: 0x58e0c8, cQueue: 0xffd24a, cPoints: 0xc8f0ff, voile: 0.4, filaments: true },
    ],
    "Mantinelle": [
      { c: 0x2c3f78, c2: 0xf8f6f0, cBord: 0x6a8ac8, cDos2: 0xe8eef8, cBoutQueue: 0xffffff },
    ],
    "Toucanet": [
      { K: 1.05, c: 0x2a2a30, cBavoir: 0xffe28a, bavoirK: 1.35, cBec: 0xf2a02a, cBec2: 0xf8d070, becK: 1.35, rayuresBec: 0xe0402a, cBoutBec: 0xd8402a, cAnneau: 0x2f9be8, duvet: undefined,
        tilt: 0.4, jambe: 0.2, bl: 0.7, queue: { n: 3, spread: 0.1, tl: 0.55, c2: 0xe0402a }, wlK: 1.0, pointeL: 0.3, grosYeux: false, cCulotte: 0xe0402a },
      { K: 1.1, c: 0x1e1e24, cTete: 0x1e1e24, cBavoir: 0xfff6a8, bavoirK: 1.5, cBec: 0xf08a1a, cBec2: 0xffe28a, becK: 1.55, rayuresBec: 0x1a8a5a, cBoutBec: 0xd8301f, cBaseBec: 0x2a6ad8, cAnneau: 0x2f9be8, cCap: 0x1e1e24,
        queue: { n: 5, spread: 0.08, tl: 0.7, c2: 0x1e1e24, bout: 0xe0402a }, nPrimF: 5, cPrim: 0x16161a, cPattes: 0x3a78d0 },
    ],
    "Azurpied": [
      { K: 1.08, c: 0xfdfcf8, cAiles: 0x5a4838, cPrim: 0x30241c, cPrim2: 0x483626, cCouv: 0x6a5846, becL: 2.0, cBec: 0x9ab4cc, cPattes: 0x1f8cff, hr: 0.28, tilt: 0.22, bl: 0.82, bw: 0.5, cMasque: 0x3a4250,
        grosYeux: false, cOeil: 0xf0d040, blush: undefined, duvet: undefined, cNuque: 0xf6dc9a, queue: { n: 7, spread: 0.06, tl: 0.8, c2: 0x3a2e24, pointu: true }, wlK: 1.15, pointeL: 0.7, nPrimF: 5 },
    ],
    "Arapiou": [
      { K: 1.15, c: 0xd42a1e, c2: 0xe03a28, cAiles: 0xd42a1e, cTete: 0xd42a1e, cJoue: 0xfaf2ea, cPrim: 0x1f6fe0, cPrim2: 0x2f9bd8, cCouv: 0xf8c820, cBarre: 0xf8c820, tilt: 0.85, bl: 0.7, bh: 0.5, hr: 0.28, grosYeux: false, cOeil: 0xf8f0c0, duvet: undefined,
        bec: "crochu", cBec: 0xf4eee0, blush: 0xe05a4a, wlK: 1.1, pointeL: 0.7, nPrimF: 5, cPattes: 0x4a4a54,
        queue: { n: 7, spread: 0.04, tl: 1.5, lw: 0.08, c2: 0xf8c820, fork: -0.9, bande: 0x1f6fe0, bout: 0x1f6fe0 } },
    ],
    "Iguanelle": [
      { c: 0x3e4658, c2: 0x6a7a8a, cFlancs: 0xd8584a, cDos: 0xd8584a, cCrete: 0x56627a, cJoues: 0xe05a4a, cornes: 0x56627a },
    ],
    "Pincocot": [
      { c: 0x4a46a0, c2: 0xf0a860, cPattes: 0xea6a1e, cPinces: 0x3e3a96, pincesK: 1.05, etroit: 0.78, echelle: 1.02, cBosses: 0x6a68c0, cCoco: 0x6a4428, cCoco2: 0x8a6038 },
    ],
    "Lavertin": [
      { c: 0x3a2e2a, c2: 0xd8b878, cPattes: 0x342622, cMains: 0x4a342c, gorge: 0xf06a3a, crete: 0xc8602a, rayures: 0xeedcb0, cJoues: 0xf06a3a, echelle: 0.95 },
    ],
    "Vasiot": [
      { c: 0x6e7a4a, c2: 0xf0e6c0, cNag: 0xe8742a, cNag2: 0xffc060, cTaches: 0x48a8f0, cJoues: 0xf08a70, cQueue: 0x8a9658, echelle: 1.05 },
    ],
    "Singelet": [
      { c: 0x2e241c, c2: 0xc09860, cVisage: 0xf0d8c0, cAnneau: 0xfff4e4, cBras: 0x2a2018, cBoutQueue: 0xf0d8c0, fx: ["favoris"], cFavoris: 0xe0d0b0, echelle: 1.0 },
    ],
  });
})();
