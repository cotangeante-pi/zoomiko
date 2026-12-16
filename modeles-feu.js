// Les modèles 3D de l'élément FEU : les 11 familles nouvelles encore dans le jeu (la famille du tigre a été retirée par le Codeur 255)
// et le 3e stade des 4 anciennes familles Feu qui en reçoivent un (Tisonnet, Cendrillot, Fumichat, Pétardou ; Lumignon & co restent à 2 stades).
// Chargé APRÈS modeles.js. Mode d'emploi : voir l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Chaque stade est plus grand (automatique : 1 / 1,5 / 1,95 pour 3 stades ; 1 / 1,35 / 1,7 / 2,05 pour 4), plus fier et gagne des détails.
// Codeur 265 (phase G) : trois formes à soi, plus belles que les formes de base : quadFeu (mammifères : vraies pattes à genou et patte,
// tête à joues, museau, oreilles doublées, queues variées), oiseauFeu (oiseaux : pattes à doigts, ailes à plumes, queue en plumes, flamant à genou
// inversé) et des « réglages Feu » ajoutés au cheval, au singe, à la salamandre et à l'insecte (on ne change RIEN pour les autres éléments :
// tout part d'une option feuPlus). Détail qui brille doucement : matériau à émission partagé (lueur).
"use strict";

(function () {
  // ----- aides communes (matériaux et géométries partagés : _m / _geo / boule / lien… de modeles.js) -----
  const _LUE = new Map();
  function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
  function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.55) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
  function marq(g, n0, nom) { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; }
  const COTES = [-1, 1];

  // =====================================================================================================
  // quadFeu : mammifère à quatre pattes plus soigné (panda roux, écureuil, veau et vache des Highlands, jaguar, sanglier, renard)
  // =====================================================================================================
  function quadFeu(o, grand, stade) {
    const g = new THREE.Group();
    const L = o.L || 1, H = o.H || 0.8, W = o.W || 0.8, J = o.jambe ?? 0.4, jl = o.jl || 0.12, hs = o.tete || 1;
    const c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cB = o.cBas ?? cP, cPied = o.cPieds ?? cB, cT = o.cTete ?? c, cM = o.cMuseau ?? c2;
    const fier = stade >= 3 ? 1 : 0, f2 = grand ? 1 : 0, yC = J + H * 0.42;
    const d = o.fx || [];
    // ---- le corps : tronc, poitrail, croupe, ventre clair ----
    boule(g, 0.5, c, 0, yC, 0, W, H, L * 1.3);
    boule(g, 0.42, c, 0, yC + H * 0.06, L * 0.3, W * (1.0 + 0.07 * f2), H * (1.02 + 0.08 * f2 + 0.05 * fier), 0.95);
    boule(g, 0.42, o.cCuisses ?? c, 0, yC + H * 0.02, -L * 0.3, W * 0.98, H * 0.98, 0.9);
    if (o.ventre) boule(g, 0.45, c2, 0, yC - H * 0.14, 0.06, W * 0.86, H * 0.72, L * 1.1);
    if (o.bavoir) boule(g, 0.3, o.cBavoir ?? c2, 0, yC - H * 0.02, L * 0.5, W * 0.78, H * 0.85, 0.8);
    // ---- les pattes : épaule ou cuisse, haut épais, poignet ou jarret, bas fin, pied avec doigts ----
    for (const sx of COTES) for (const av of [1, -1]) {
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + (sx > 0 ? "G" : "D"), X = sx * W * 0.3, Z = av * L * 0.4;
      boule(g, jl * (av > 0 ? 2.0 : 2.3) * (o.epauleK || 1), o.cCuisses ?? c, X * 1.04, yC - H * 0.1, Z, 0.85, 1.35, 1.15).userData.p = "corps";     // l'épaule ou la cuisse, qui ne bouge presque pas
      const n0 = g.children.length;
      if (av > 0) {
        lien(g, [X, J + 0.16, Z], [X * 1.03, J * 0.4, Z + 0.015], jl * 1.3, jl * 0.88, cP, 8);
        lien(g, [X * 1.03, J * 0.4, Z + 0.015], [X * 1.03, 0.07, Z + 0.03], jl * 0.88, jl * 0.8, cB, 8);
        boule(g, jl * 0.95, cP, X * 1.03, J * 0.4, Z + 0.01);                                                                       // le poignet
      } else {
        lien(g, [X, J + 0.16, Z + 0.03], [X * 1.04, J * 0.42, Z - 0.11], jl * 1.5, jl * 0.9, cP, 8);
        lien(g, [X * 1.04, J * 0.42, Z - 0.11], [X * 1.04, 0.07, Z - 0.02], jl * 0.9, jl * 0.8, cB, 8);
        boule(g, jl * 1.0, cP, X * 1.04, J * 0.42, Z - 0.11);                                                                      // le jarret
      }
      const Xp = X * (av > 0 ? 1.03 : 1.04), Zp = Z + (av > 0 ? 0.03 : -0.02);
      if (o.sabots) {                                                                                                               // sabot fendu
        boule(g, jl * 1.1, o.cSabots ?? C.noir, Xp, 0.05, Zp + 0.02, 1, 0.55, 1.15);
      } else {
        boule(g, jl * 1.05, cPied, Xp, 0.06, Zp + jl * 0.6, 1.05, 0.55, 1.55);
        for (const dd of [-1, 1]) boule(g, jl * 0.36, cPied, Xp + dd * jl * 0.55, 0.05, Zp + jl * 1.55, 1, 0.8, 1);               // les doigts
        if (o.griffes) for (const dd of [-1, 1]) pointe(g, jl * 0.12, jl * 0.5, C.creme, Xp + dd * jl * 0.55, 0.05, Zp + jl * 2.0, Math.PI / 2, 0, 0, 4);
      }
      marq(g, n0, nom);
    }
    // ---- la tête ----
    const cou = o.cou || 0;
    const yT = yC + H * 0.3 + (fier ? 0.16 : f2 ? 0.1 : 0.05) * hs + cou * 0.5, zT = L * 0.6 + cou * 0.12 + fier * 0.04;
    let n0 = g.children.length;
    lien(g, [0, yC + H * 0.1, L * 0.36], [0, yT - 0.05, zT - 0.08], 0.3 * W, 0.22 * hs, c, 9);
    boule(g, 0.34 * hs, cT, 0, yT, zT, 1.06, 0.97, 1);                                                                             // le crâne
    const mus = o.museau ?? 0.5, zMus = zT + 0.27 * hs + mus * 0.05;
    boule(g, 0.17 * hs, cM, 0, yT - 0.09 * hs, zMus, 1.05, 0.85, 0.7 + mus * 0.6);                                                  // le museau
    if (o.groin) {
      boule(g, 0.13 * hs, o.cGroin ?? C.rose, 0, yT - 0.1 * hs, zMus + 0.11 * hs * (0.7 + mus * 0.6), 1.15, 0.95, 0.55);
      for (const s of COTES) boule(g, 0.03 * hs, 0x4a2a2a, s * 0.05 * hs, yT - 0.1 * hs, zMus + 0.17 * hs * (0.7 + mus * 0.6), 0.8, 1.2, 0.6);
    } else boule(g, 0.055 * hs * (o.nez || 1), o.cNez ?? 0x25201f, 0, yT - 0.04 * hs, zMus + 0.13 * hs * (0.7 + mus * 0.6), 1.25, 0.9, 1, true);
    if (!o.groin) for (const s of COTES) boule(g, 0.014 * hs, 0x3a2a28, s * 0.05 * hs, yT - 0.15 * hs, zMus + 0.1 * hs * (0.7 + mus * 0.6), 1.4, 0.8, 1);   // le petit sourire
    for (const s of COTES) boule(g, 0.17 * hs * (o.joueK || 1), o.cJoues ?? cT, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.9, 0.85, 0.95);   // les joues
    yeux(g, 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 0.068 * hs, o.grosYeux !== false);
    if (o.sourcils) for (const s of COTES) boule(g, 0.04 * hs, o.sourcils, s * 0.12 * hs, yT + 0.17 * hs, zT + 0.24 * hs, 1.5, 0.7, 0.8);
    const or = o.oreilles || "pointues", cO = o.cOreilles ?? cT, cOi = o.cOreillesInt ?? c2, ek = o.oreillesK || 1;
    for (const s of COTES) {
      if (or === "pointues") {
        pointe(g, 0.11 * hs * ek, 0.28 * hs * ek, cO, s * 0.2 * hs, yT + 0.32 * hs, zT - 0.02, 0, -s * 0.25, 0, 6);
        pointe(g, 0.065 * hs * ek, 0.18 * hs * ek, cOi, s * 0.2 * hs, yT + 0.31 * hs, zT + 0.015, 0, -s * 0.25, 0, 5);
      } else if (or === "rondes") {
        boule(g, 0.12 * hs * ek, cO, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.04, 1, 1, 0.45);
        boule(g, 0.08 * hs * ek, cOi, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.01, 1, 1, 0.35);
      } else if (or === "grandesRondes") {
        boule(g, 0.19 * hs * ek, cO, s * 0.3 * hs, yT + 0.25 * hs, zT - 0.04, 1, 1, 0.4);
        boule(g, 0.13 * hs * ek, cOi, s * 0.3 * hs, yT + 0.25 * hs, zT, 1, 1, 0.3);
      } else if (or === "tombantes") {
        boule(g, 0.12 * hs * ek, cO, s * 0.34 * hs, yT + 0.04 * hs, zT - 0.02, 0.5, 1.3, 0.95).rotation.z = s * 0.35;
        boule(g, 0.075 * hs * ek, cOi, s * 0.36 * hs, yT + 0.03 * hs, zT + 0.01, 0.4, 1.2, 0.8).rotation.z = s * 0.35;
      } else if (or === "courtes") {
        pointe(g, 0.1 * hs, 0.17 * hs, cO, s * 0.21 * hs, yT + 0.3 * hs, zT - 0.02, 0, -s * 0.3, 0, 6);
      }
      if (d.includes("pinceaux")) pic(g, 0.04 * hs, (0.14 + 0.05 * f2) * hs, o.cPinceaux ?? C.noir, s * 0.24 * hs, yT + (0.28 + 0.14 * ek) * hs, zT - 0.02, s * 0.3, 1, 0, 5);   // les pinceaux au bout des oreilles
    }
    // les détails de la tête propres à chaque famille
    if (d.includes("visagePanda")) for (const s of COTES) {            // joues blanches, traits sombres sous les yeux, sourcil blanc
      boule(g, 0.15 * hs, C.creme, s * 0.2 * hs, yT - 0.08 * hs, zT + 0.13 * hs, 0.75, 0.85, 0.9);
      boule(g, 0.02 * hs, 0x4a2418, s * 0.15 * hs, yT - 0.02 * hs, zT + 0.3 * hs, 0.7, 3.6, 0.6);
      boule(g, 0.05 * hs, C.creme, s * 0.1 * hs, yT + 0.19 * hs, zT + 0.26 * hs, 1.3, 0.7, 0.7);
      boule(g, 0.1 * hs, 0xf6ead0, s * 0.3 * hs, yT + 0.2 * hs, zT - 0.02, 0.4, 0.5, 0.8);                // le liseré clair de l'oreille
    }
    if (d.includes("flammeFront")) lueur(g, 0.07 * hs, o.cFlamme ?? 0xffa030, 0, yT + 0.19 * hs, zT + 0.2 * hs, 0.9, 1.8, 0.4, 0.5);   // petite marque claire et douce sur le front
    if (d.includes("favoris")) for (const s of COTES) for (let i = 0; i < 3; i++)                                                // poils des joues qui partent vers l'arrière
      pic(g, 0.07 * hs, (0.2 - i * 0.03) * hs, o.cFavoris ?? c2, s * 0.25 * hs, yT - (0.03 + i * 0.07) * hs, zT + 0.0 - i * 0.03, s * 1, -0.25 - i * 0.2, -0.6, 5);
    if (d.includes("crete")) for (let i = 0; i < 3; i++) pic(g, 0.06 * hs, (0.2 - i * 0.03) * hs, o.cCrete ?? c2, 0, yT + 0.3 * hs - i * 0.03, zT + 0.08 - i * 0.1 * hs, 0, 1, -0.5, 5);
    if (d.includes("frange")) {                                                                                                     // frange de poils : petite mèche, longue chez la vache des Highlands
      const k = o.frangeK || 1;
      if (k > 1) boule(g, 0.26 * hs, o.cFrange ?? c2, 0, yT + 0.2 * hs, zT + 0.1 * hs, 1.2, 0.65, 0.8); else boule(g, 0.17 * hs, o.cFrange ?? c2, 0, yT + 0.3 * hs, zT + 0.04 * hs, 1.1, 0.8, 0.9);
      if (k > 1) for (let i = -2; i <= 2; i++) pic(g, 0.05 * hs, (0.18 + 0.1 * (k - 1)) * hs, o.cFrange ?? c2, i * 0.1 * hs, yT + 0.25 * hs, zT + 0.24 * hs, i * 0.12, -0.7, 0.5, 5);
    }
    if (d.includes("cornes")) for (const s of COTES) {            // cornes : bourgeons chez le veau, grandes cornes qui s'écartent et se relèvent chez la vache
      const k = o.cornesK || 1;
      const pts = [[s * 0.2 * hs, yT + 0.16 * hs, zT - 0.02], [s * 0.38 * hs * k, yT + 0.17 * hs, zT - 0.02], [s * 0.55 * hs * k, yT + 0.3 * hs * k, zT + 0.04], [s * 0.6 * hs * k, yT + 0.52 * hs * k, zT + 0.1], [s * 0.54 * hs * k, yT + 0.68 * hs * k, zT + 0.16]];
      courbe(g, pts, 0.1 * hs, 0.028 * hs, o.cCornes ?? C.beige, 8);
      if (o.cBoutCornes) lueur(g, 0.04 * hs, o.cBoutCornes, pts[3][0], pts[3][1] + 0.01, pts[3][2], 1, 1.3, 1, 0.6);
    }
    if (d.includes("boutonsCornes")) for (const s of COTES) pointe(g, 0.05 * hs, 0.1 * hs, o.cCornes ?? C.beige, s * 0.17 * hs, yT + 0.3 * hs, zT - 0.02, 0, -s * 0.5, 0, 6);
    if (d.includes("defenses")) for (const s of COTES) {                                                                              // défenses de sanglier, bout doré qui brille doucement
      const k = o.defensesK || 1, p0 = [s * 0.14 * hs, yT - 0.13 * hs, zMus + 0.02];
      const pts = [p0, [s * 0.23 * hs, yT - 0.16 * hs + 0.04 * k, zMus + 0.1 * k], [s * 0.27 * hs, yT - 0.08 * hs + 0.2 * k, zMus + 0.15 * k]];
      courbe(g, pts, 0.055 * hs, 0.014, C.creme, 7);
      lueur(g, 0.028 * hs, o.cBoutDefenses ?? 0xffa84a, pts[2][0], pts[2][1] + 0.005, pts[2][2], 1, 1.4, 1, 0.6);
    }
    if (d.includes("barbe")) pointe(g, 0.07 * hs, 0.26 * hs, o.cBarbe ?? c2, 0, yT - 0.28 * hs, zMus - 0.1, Math.PI, 0, 0, 6);
    marq(g, n0, "tete");
    n0 = g.children.length;
    // ---- la queue ----
    const q = o.queue || "fine", cq = o.cQueue ?? c, yq = yC + H * 0.1, zq = -L * 0.65, kq = o.queueK || 1;
    if (q === "fine") courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.08, zq - 0.22], [0, yq - 0.22, zq - 0.38]], 0.05, 0.035, cq, 6);
    if (q === "pompon") {                                                                                                          // fine, avec un pompon de poils au bout
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.15, zq - 0.1], [0, yq - 0.42, zq - 0.14]], 0.05, 0.03, cq, 6);
      boule(g, 0.1, o.cPompon ?? cq, 0, yq - 0.56, zq - 0.14, 0.9, 1.7, 0.9);
      if (o.cBoutQueue) lueur(g, 0.05, o.cBoutQueue, 0, yq - 0.68, zq - 0.14, 1, 1.1, 1, 0.55);
    }
    if (q === "ecureuil") {                                                                                                        // grosse queue en S qui monte dans le dos, bout clair et lumineux
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, r = (0.13 + 0.12 * Math.sin(u * Math.PI * 0.9) + 0.04 * u) * kq;
        const bout = i > 11;
        const m = boule(g, r, bout ? (o.cBoutQueue ?? cq) : (i % 5 === 3 ? (o.cQueue2 ?? cq) : cq), 0, yq + 0.1 + 0.95 * kq * u, zq - 0.1 - 0.32 * kq * Math.sin(u * Math.PI), 0.9, 1.05, 1.0);
        if (bout && o.queueLueur) m.material = matLueur(o.cBoutQueue ?? cq, 0.35);
      }
    }
    if (q === "anneaux") {                                                                                                         // queue épaisse annelée (panda roux)
      for (let i = 0; i < 8; i++) boule(g, (0.2 - i * 0.012) * kq, i % 2 ? (o.cAnneau ?? C.brun) : cq, 0, yq - 0.02 - i * 0.012, zq - 0.08 - i * 0.18 * kq, 1, 1, 0.95);
      if (o.cBoutQueue) lueur(g, 0.07 * kq, o.cBoutQueue, 0, yq - 0.12, zq - 0.08 - 8 * 0.18 * kq, 1, 1, 1.2, 0.5);
    }
    if (q === "pinceau") {                                                                                                         // queue de renard en panache, bout clair
      const pts = [[0, yq, zq + 0.04], [0, yq + 0.02, zq - 0.3 * kq], [0, yq - 0.05, zq - 0.62 * kq], [0, yq - 0.14, zq - 0.9 * kq]];
      for (let i = 0; i < pts.length; i++) boule(g, (0.13 + 0.09 * Math.sin((i + 0.5) / pts.length * Math.PI)) * kq, cq, pts[i][0], pts[i][1], pts[i][2], 0.95, 0.95, 2.0);
      if (o.cBoutQueue) lueur(g, 0.13 * kq, o.cBoutQueue, 0, yq - 0.18, zq - 1.05 * kq, 0.9, 0.9, 1.4, 0.5);
    }
    if (q === "longueAnnelee") {                                                                                                   // longue queue épaisse qui retombe puis remonte, anneaux sombres
      const pts = [[0, yq, zq + 0.05], [0, yq - 0.06, zq - 0.3], [0, yq - 0.2, zq - 0.6], [0, yq - 0.28, zq - 0.88], [0, yq - 0.2, zq - 1.1]];
      courbe(g, pts, 0.085 * kq, 0.07 * kq, cq, 8);
      for (let i = 1; i < pts.length; i++) boule(g, 0.1 * kq, o.cAnneau ?? C.noir, pts[i][0], pts[i][1], pts[i][2], 1, 1, 0.33);
    }
    if (q === "sanglier") {                                                                                                        // petite queue qui se recourbe, houppe au bout
      courbe(g, [[0, yq + 0.02, zq + 0.04], [0, yq + 0.14, zq - 0.1], [0, yq + 0.12, zq - 0.24]], 0.04, 0.025, cq, 6);
      boule(g, 0.07, o.cPompon ?? C.noir, 0, yq + 0.06, zq - 0.28, 0.8, 1.4, 0.8);
    }
    marq(g, n0, "queue");
    // ---- les détails du corps ----
    if (d.includes("noix")) {                                                                                                      // l'écureuil tient une noix devant lui
      boule(g, 0.13, o.cNoix ?? 0xb98a52, 0, yC + H * 0.02, L * 0.62, 1, 1.05, 1);
      boule(g, 0.1, o.cCapuchon ?? 0x7a5230, 0, yC + H * 0.02 + 0.07, L * 0.62, 1.05, 0.7, 1.05);
      for (const s of COTES) boule(g, 0.06, cB, s * 0.12, yC + H * 0.0, L * 0.6, 1, 1, 1.1);
    }
    if (d.includes("jupe")) {                                                                                                      // longues mèches qui pendent sous le ventre et les flancs
      boule(g, 0.5, o.cJupe ?? c2, 0, yC - H * 0.22, 0.02, W * 1.14, H * 0.7, L * 1.2);
      const n = f2 ? 6 : 4;
      for (const s of COTES) for (let i = 0; i < n; i++) {
        const t = -0.62 + i * 1.24 / (n - 1), k = Math.sqrt(1 - t * t);
        pic(g, 0.08, 0.3 + 0.12 * f2, o.cJupe ?? c2, s * W * 0.5 * k * 0.92, yC - H * 0.18, t * L * 0.65, s * 0.15, -1, 0, 5);
      }
    }
    if (d.includes("poilsDos")) for (let i = 0; i < (f2 ? 10 : 6); i++) {                                                           // poil dressé le long de l'épine du dos
      const t = -0.62 + i * 1.3 / ((f2 ? 10 : 6) - 1), k = Math.sqrt(1 - t * t);
      pic(g, 0.07, (0.24 + 0.1 * fier) * (o.poilsK || 1), o.cPoils ?? c2, 0, yC + H * 0.5 * k * 0.96, t * L * 0.65, 0, 1, -0.7, 5);
    }
    if (d.includes("bosseEpaule")) boule(g, 0.4, c, 0, yC + H * 0.36, L * 0.25, W * 0.95, 0.9, 1.1);
    if (d.includes("collerette")) {                                                                                                // collerette de poils vifs autour du cou (renard)
      const n = 11, R = 0.3 * hs * (1 + 0.2 * fier);
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.05 + 0.9 * i / (n - 1)), s = Math.cos(a), h = Math.sin(a);
        pic(g, 0.09 * hs, 0.3 * hs, o.cCollerette ?? c2, s * R * 1.05, yT - 0.12 * hs + h * R * 0.55, zT - 0.15, s * 0.6, h * 0.5 - 0.1, -0.9, 5);
      }
      for (const s of COTES) pic(g, 0.09 * hs, 0.28 * hs, o.cCollerette ?? c2, s * 0.22 * hs, yT - 0.22 * hs, zT + 0.02, s * 0.9, -0.5, -0.5, 5);
    }
    if (d.includes("rosettes")) {                                                                                                   // taches en anneau des deux côtés, cœur de couleur vive qui brille un peu
      const pos = [[-0.5, 0.2], [-0.2, 0.12], [0.1, 0.12], [0.4, 0.22], [-0.38, 0.58], [-0.05, 0.55], [0.28, 0.6], [-0.45, 0.92], [-0.1, 0.95], [0.25, 0.95]];
      const a = 0.5 * W, b = 0.5 * H, cc = 0.65 * L, rr = (o.rTaches ?? 0.085) * (grand ? 1.1 : 1);
      for (const s of COTES) pos.forEach(([t, phi], i) => {
        const r = Math.sqrt(Math.max(0, 1 - t * t)), x = s * Math.cos(phi) * a * 1.14 * r, y = yC + Math.sin(phi) * b * 1.08 * r, z = t * cc;
        const nv = new THREE.Vector3(x / (a * a * 1.3), (y - yC) / (b * b * 1.17), z / (cc * cc)).normalize();
        const m1 = boule(g, rr * 1.3, o.cRosette ?? 0x3a2218, x, y, z, 1, 1, 0.3);
        const m2 = lueur(g, rr * 0.7, o.cCentre ?? 0xe0561e, x + nv.x * rr * 0.55, y + nv.y * rr * 0.55, z + nv.z * rr * 0.55, 1, 1, 0.3, 0.35);
        m1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nv); m2.quaternion.copy(m1.quaternion);
      });
    }
    // ---- tout ce qui n'a pas de nom suit le corps (rien ne reste à l'abandon) ----
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.34 * hs, yT - 0.22 * hs, zT - 0.3 * hs, -0.7);
    g.userData.m = { L, H, W, jambe: J, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, cou };
    return g;
  }
  FORMES.quadFeu = quadFeu;
  ANIM.quadFeu = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // oiseauFeu : oiseau plus soigné (poussin, coq, cardinal, rouge-gorge, flamant) : doigts, ailes à plumes, queues variées, crêtes
  // =====================================================================================================
  function oiseauFeu(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cTe = o.cTete ?? c, cPa = o.cPattes ?? C.orange, hs = o.tete || 1, J = o.jambe ?? 0.25, cou = o.cou || 0;
    const f2 = grand ? 1 : 0, fier = stade >= 3 ? 1 : 0, yC = J + 0.5, rond = !!o.rond, d = o.fx || [];
    // ---- le corps ----
    if (rond) boule(g, 0.55, c, 0, yC + 0.1, 0, 1, 1.35, 1); else boule(g, 0.5, c, 0, yC, 0, 0.85, 0.85, 1.25);
    boule(g, 0.4, c2, 0, yC - 0.02, 0.18, 0.7, rond ? 1.1 : 0.7, 0.8);
    if (o.bavette) lueur(g, 0.3, o.bavette, 0, yC + (rond ? 0.1 : 0.02), 0.3, 0.9 + 0.12 * f2, rond ? 1.05 : 0.9, 0.55, 0.3);       // le plastron de couleur vive (rouge-gorge)
    if (o.culotte) for (const s of COTES) boule(g, 0.2, o.culotte, s * 0.2, yC - 0.3, 0.02, 0.9, 1.4, 1.0);                       // les plumes des cuisses
    if (d.includes("jabot")) boule(g, 0.3, o.cJabot ?? c, 0, yC + 0.22, 0.36, 1, 1, 0.8);
    // ---- les pattes (G = côté +x) ----
    for (const s of COTES) {
      const nom = "patte" + (s > 0 ? "G" : "D"), n0 = g.children.length, X = s * 0.16;
      if (o.uneP && s < 0) {                                                                    // l'autre patte est repliée sous le ventre
        lien(g, [X, J + 0.1, 0.0], [X, J * 0.74, -0.14], 0.04, 0.032, cPa, 6);
        lien(g, [X, J * 0.74, -0.14], [X, J * 0.8, -0.34], 0.032, 0.03, cPa, 6);
      } else if (o.genou) {                                                                     // longue patte de flamant : haut, articulation, bas, pied palmé
        lien(g, [X, J + 0.1, 0.04], [X, J * 0.52, 0.0], 0.05, 0.034, cPa, 6);
        boule(g, 0.052, o.cGenou ?? cPa, X, J * 0.52, 0.0);
        lien(g, [X, J * 0.52, 0.0], [X, 0.05, 0.08], 0.032, 0.03, cPa, 6);
        boule(g, 0.1, cPa, X, 0.03, 0.2, 1.0, 0.18, 1.6);
      } else {
        lien(g, [X, J + 0.12, 0.05], [X, 0.04, 0.07], 0.05, 0.036, cPa, 6);
        for (const a of [-0.6, 0, 0.6]) pointe(g, 0.026, 0.14, cPa, X + Math.sin(a) * 0.07, 0.03, 0.15, Math.PI / 2, 0, a, 5);
        pointe(g, 0.022, 0.08, cPa, X, 0.03, -0.0, -Math.PI / 2, 0, 0, 5);
      }
      marq(g, n0, nom);
    }
    // ---- les ailes : plumes de couverture + longues plumes au bord ----
    for (const s of COTES) {
      const nom = "aile" + (s > 0 ? "G" : "D"), n0 = g.children.length, wx = s * (rond ? 0.52 : 0.42);
      boule(g, 0.4, cA, wx, yC + 0.05, -0.05, 0.25, 0.75, 1.15);
      if (o.bandesAiles) boule(g, 0.2, o.bandesAiles, wx + s * 0.02, yC + 0.02, 0.05, 0.2, 0.5, 0.9);
      if (o.cCouv) lueur(g, 0.2, o.cCouv, wx + s * 0.03, yC + 0.2, 0.0, 0.18, 0.6, 1.0, 0.3);                                      // les petites plumes de couverture colorées
      const nb = o.plumesAiles ?? (grand ? 3 : 2);
      for (let i = 0; i < nb; i++) { const m = boule(g, 0.1, o.cBoutAiles ?? cA, wx + s * 0.03, yC - 0.12 - i * 0.06, -0.3 - i * 0.1, 0.4, 0.7, 2.1 + 0.15 * i); m.rotation.x = 0.25; }   // les longues plumes du bord de l'aile
      marq(g, n0, nom);
    }
    // ---- la tête et le cou ----
    const yT = yC + (rond ? 0.75 : 0.45) + cou * 0.9, zT = rond ? 0.1 : 0.4 + cou * 0.1;
    let n0 = g.children.length;
    if (cou && o.coS) {                                                                         // cou en S
      const pts = [], n = 9;
      for (let i = 0; i <= n; i++) { const u = i / n; pts.push([0, yC + 0.2 + (yT - yC - 0.2) * u, 0.4 + (zT - 0.4) * u + 0.2 * Math.sin(u * Math.PI * 2) * (1 - 0.3 * u)]); }
      courbe(g, pts, 0.17, 0.07, o.cCou ?? c2, 8);
      pts.forEach((q, i) => boule(g, 0.9 * (0.17 - 0.1 * i / n), o.cCou ?? c2, q[0], q[1], q[2]));
    } else if (cou) tube(g, 0.1, 0.16, cou + 0.3, o.cCou ?? c2, 0, yC + 0.35 + cou * 0.4, zT - 0.05, 0.15);
    boule(g, 0.3 * hs, cTe, 0, yT, zT);
    for (const s of COTES) boule(g, 0.13 * hs, o.cJoues ?? cTe, s * 0.19 * hs, yT - 0.08 * hs, zT + 0.12 * hs, 0.8, 0.9, 0.9);        // les joues
    if (o.masqueNoir) boule(g, 0.17 * hs, C.noir, 0, yT - 0.03 * hs, zT + 0.2 * hs, 1.25, 1.05, 0.5);
    const bec = o.bec || "court", cb = o.cBec ?? C.orange;
    if (bec === "court") {
      pointe(g, 0.08 * hs, 0.22 * hs, cb, 0, yT - 0.02, zT + 0.33 * hs, Math.PI / 2, 0, 0, 7);
      boule(g, 0.05 * hs, cb, 0, yT - 0.09 * hs, zT + 0.3 * hs, 1.1, 0.5, 1.3);
    }
    if (bec === "conique") { pointe(g, 0.11 * hs, 0.26 * hs, cb, 0, yT - 0.03, zT + 0.34 * hs, Math.PI / 2, 0, 0, 8); boule(g, 0.06 * hs, cb, 0, yT - 0.1 * hs, zT + 0.3 * hs, 1.2, 0.5, 1.3); }
    if (bec === "flamant") {                                                                      // bec épais, coudé vers le bas, au bout noir
      pointe(g, 0.1 * hs, 0.3 * hs, cb, 0, yT - 0.05 * hs, zT + 0.3 * hs, Math.PI / 2 + 0.3, 0, 0, 7);
      pointe(g, 0.075 * hs, 0.24 * hs, C.noir, 0, yT - 0.2 * hs, zT + 0.45 * hs, Math.PI / 2 + 1.25, 0, 0, 7);
    }
    yeux(g, 0.13 * hs, yT + 0.06 * hs, zT + 0.23 * hs, (o.grosYeux ? 0.09 : 0.065) * hs, o.grosYeux);
    if (o.sourcil) for (const s of COTES) boule(g, 0.04 * hs, o.sourcil, s * 0.13 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1.6, 0.55, 0.8);
    if (o.barbillons) for (const s of COTES) boule(g, 0.065 * hs, o.barbillons, s * 0.05, yT - 0.19 * hs, zT + 0.3 * hs, 0.7, 1.7, 0.7);        // les barbillons
    if (d.includes("duvet")) for (let i = 0; i < 3; i++) { const m = boule(g, 0.05, cTe, (i - 1) * 0.08, yT + 0.3 * hs, zT - 0.02 - Math.abs(i - 1) * 0.04, 0.7, 2.2, 0.8); m.rotation.z = -(i - 1) * 0.5; }   // les petites plumes de duvet
    if (o.lueurTete) lueur(g, 0.06 * hs, o.lueurTete, 0, yT + 0.3 * hs, zT + 0.02, 1, 1.5, 1, 0.55);                                           // une petite mèche douce et brillante
    if (d.includes("huppe")) for (let i = 0; i < 3; i++) {                                                                                      // huppe qui part vers l'arrière
      const m = pic(g, 0.05 * (o.huppeK || 1), (0.2 + 0.06 * i) * (o.huppeK || 1), o.cHuppe ?? cTe, 0, yT + (0.27 - i * 0.02) * hs, zT - 0.02 - i * 0.07, 0, 1, -0.5 - i * 0.35, 5);
      if (i === 2 && o.huppeLueur) m.material = matLueur(o.cHuppe ?? cTe, 0.3);
    }
    if (d.includes("crete")) {                                                                                                                  // crête de coq : des boules en rang, le bout brille
      const nc = o.nCrete || 3, kk = o.creteK || 1;
      for (let i = 0; i < nc; i++) {
        const u = i / Math.max(1, nc - 1), r = (0.075 + 0.04 * Math.sin(u * 3)) * kk;
        const m = boule(g, r, o.cCrete ?? C.rouge, 0, yT + (0.29 + 0.1 * Math.sin(u * 2.6) * kk) * hs, zT + 0.12 * hs - u * 0.3 * hs, 0.6, 1.3, 1.0);
        if (i === nc - 1 && o.creteLueur) m.material = matLueur(o.cCrete ?? C.rouge, 0.45);
      }
    }
    if (d.includes("collerette")) {                                                                                                             // plumes du cou en collerette (coq)
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.1 + 0.8 * i / (n - 1)) + 0;
        pic(g, 0.08, 0.28, o.cCollerette ?? c2, Math.cos(a) * 0.24, yT - 0.22 * hs + Math.sin(a) * 0.04, zT - 0.12 - 0.04 * Math.sin(a), Math.cos(a) * 0.8, -0.8, -0.5, 5);
      }
    }
    marq(g, n0, "tete");
    n0 = g.children.length;
    // ---- la queue ----
    const q = o.queue || "courte", cq = o.cQueue ?? cA;
    const plume = (x, y, z, r, sx, sy, sz, rz, rx, col) => { const m = boule(g, r, col, x, y, z, sx, sy, sz); m.rotation.z = rz; m.rotation.x = rx; return m; };
    if (q === "courte") for (let i = 0; i < 3; i++) plume((i - 1) * 0.09, yC + 0.12 + (rond ? 0.1 : 0), -0.46 - (rond ? 0.08 : 0), 0.12, 0.35, 1.7 + (i === 1 ? 0.3 : 0), 0.6, -(i - 1) * 0.5, -0.65, cq);     // petite queue en éventail
    if (q === "longue") for (let i = 0; i < 3; i++) plume((i - 1) * 0.11, yC + 0.02, -0.6, 0.13, 0.45, 0.25, 3.2, 0, 0.0, cq).rotation.y = (i - 1) * 0.12;                                           // longue queue
    if (q === "relevee") for (let i = 0; i < 4; i++) plume((i - 1.5) * 0.08, yC + 0.2, -0.5, 0.11, 0.35, 2.2, 0.6, -(i - 1.5) * 0.35, -0.8, cq);                                                      // queue dressée (rouge-gorge)
    if (q === "coq") {                                                                                                                         // grandes plumes qui montent puis retombent en arc
      const n = fier ? 6 : 4, kk = o.queueK || 1;
      for (let i = 0; i < n; i++) {
        const ci = i - (n - 1) / 2, sx = ci * 0.17, hh = (0.8 + (1 - Math.abs(ci) / n) * 0.35) * kk, col = i % 2 ? cq : (o.cQueue2 ?? cq), pts = [];
        for (let k = 0; k <= 5; k++) { const u = k / 5, a = u * 2.2; pts.push([sx * (0.4 + u * 1.2), yC + 0.12 + 0.75 * hh * Math.sin(a * 0.85) * 0.9, -0.5 - 0.5 * hh * Math.sin(a * 0.7) - 0.1 * u]); }
        courbe(g, pts, 0.1, 0.05, col, 6);
        const e = pts[5], m = boule(g, 0.1, o.cBoutPlumes ?? col, e[0], e[1] - 0.02, e[2] - 0.02, 0.6, 1.4, 1.2);
        if (o.plumesLueur) m.material = matLueur(o.cBoutPlumes ?? col, 0.45);
      }
    }
    marq(g, n0, "queue");
    if (d.includes("eperons")) for (const s of COTES) pointe(g, 0.025, 0.09, C.creme, s * 0.2, 0.28 * J + 0.05, -0.02, 0, -s * 0.2, 0, 5).userData.p = "patte" + (s > 0 ? "G" : "D");
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.3 * hs, yT - 0.25 * hs, zT - 0.12, -1.2);
    g.userData.m = { yCorps: yC, yTete: yT, zTete: zT, jambe: J, pliees: true };
    return g;
  }
  FORMES.oiseauFeu = oiseauFeu;
  ANIM.oiseauFeu = (o, grand, g) => ANIM.oiseau(o, grand, g);

  // =====================================================================================================
  // « réglages Feu » ajoutés au cheval, au singe, à la salamandre et à l'insecte : on part de la forme d'origine, et on ne change que
  // si l'option feuPlus est là (les autres éléments gardent exactement leur forme)
  // =====================================================================================================
  const chevalBase = FORMES.cheval;
  FORMES.cheval = function (o, grand, stade) {
    const g = chevalBase(o, grand, stade);
    if (!o.feuPlus) return g;
    const L = o.L || 1.15, H = o.H || 0.8, W = o.W || 0.62, J = o.jambe ?? 0.75, jl = o.jl || 0.085, hs = o.tete || 1;
    const c = o.c, cp = o.cPattes ?? c, cS = o.cSabots ?? C.noir, cC = o.cCrin ?? (o.c2 ?? c), yC = J + H * 0.42, kq = o.queueK || 1;
    for (let i = g.children.length - 1; i >= 0; i--) { const p = g.children[i].userData.p; if (typeof p === "string" && p.startsWith("patte")) g.remove(g.children[i]); }
    // des pattes articulées : avant-bras ou jambe épaisse, genou ou jarret, canon fin, boulet, paturon, sabot
    for (const sx of COTES) for (const av of [1, -1]) {
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + (sx > 0 ? "G" : "D"), X = sx * W * 0.32, Z = av * L * 0.4;
      boule(g, jl * (av > 0 ? 2.1 : 2.6), c, X * 1.0, yC - H * 0.1, Z - (av > 0 ? 0 : 0.03), 0.75, 1.5, 1.2).userData.p = "corps";
      const n0 = g.children.length, zk = av > 0 ? 0.015 : -0.07, yk = J * 0.5;
      if (av > 0) lien(g, [X, J + 0.1, Z], [X, yk, Z + zk], jl * 1.9, jl * 1.25, cp, 9);
      else lien(g, [X, J + 0.1, Z + 0.02], [X, yk, Z + zk], jl * 2.1, jl * 1.25, cp, 9);
      boule(g, jl * 1.2, cp, X, yk, Z + zk);                                                                                       // le genou ou le jarret
      lien(g, [X, yk, Z + zk], [X, 0.15, Z], jl * 1.05, jl * 0.9, cp, 8);                                                           // le canon, fin
      boule(g, jl * 1.2, cp, X, 0.15, Z, 1, 0.9, 1.1);                                                                              // le boulet
      lien(g, [X, 0.15, Z], [X, 0.06, Z + 0.035], jl * 0.9, jl * 0.95, o.chaussettes ?? cp, 8);                                      // le paturon
      boule(g, jl * 1.15, cS, X, 0.05, Z + 0.04, 1, 0.55, 1.25);                                                                    // le sabot
      if (o.fanons) for (const dd of [-1, 1]) pic(g, jl * 0.5, 0.1 + (o.fanonsK || 0) * 0.06, cC, X + dd * jl * 0.5, 0.2, Z - jl * 0.7, dd * 0.15, -1, -0.5, 5);    // les fanons : poils derrière le boulet
      marq(g, n0, nom);
    }
    const nk = (o.cou ?? 0.7) + (stade >= 3 ? 0.08 : 0), bx = L * 0.5, by = yC + H * 0.1, tx = bx + nk * 0.5, ty = by + nk * 0.95, hx = tx + 0.05, hy = ty + 0.07;
    const n1 = g.children.length;
    boule(g, 0.13, c, 0, (by + ty) / 2 + 0.07, (bx + tx) / 2 - 0.04, 0.85, 1.25, 1.2);                                              // l'encolure, plus ronde
    for (const s of COTES) boule(g, 0.11 * hs, o.cJoues ?? c, s * 0.1 * hs, hy - 0.08 * hs, hx + 0.09 * hs, 0.85, 1.0, 1.1);        // les joues
    if (o.blaze) boule(g, 0.03 * hs, C.blanc, 0, hy - 0.04 * hs, hx + 0.3 * hs, 0.9, 1, 4.2);                                        // la liste blanche sur le nez
    if (o.crinLueur) {                                                                                                               // le toupet et le haut de la crinière brillent doucement
      lueur(g, 0.05 * hs, o.crinLueur, 0, hy + 0.22 * hs, hx + 0.1 * hs, 0.8, 1.6, 1.1, 0.5);
      for (let i = 0; i < 3; i++) lueur(g, 0.035, o.crinLueur, 0, by + (ty - by) * (0.25 + i * 0.28) + 0.17, (bx - 0.12) + (tx - bx) * (0.25 + i * 0.28) - 0.1, 0.7, 1.4, 1.2, 0.5);
    }
    marq(g, n1, "tete");
    if (o.queueLueur) {
      const u = 1, yq = yC + H * 0.12, zq = -L * 0.62;
      const m = lueur(g, 0.085 * kq, o.queueLueur, 0, yq - 0.5 * kq * u * u - 0.05 - 0.12, zq - 0.14 * kq * Math.sin(2.2) - 0.14, 0.7, 1.4, 1.1, 0.5);
      m.userData.p = "queue";
    }
    return g;
  };

  const singeBase = FORMES.singe;
  FORMES.singe = function (o, grand, stade) {
    const g = singeBase(o, grand, stade);
    if (!o.feuPlus || o.type !== "orang") return g;
    const c = o.c, hs = o.tete || 1, P = 0.9 + (stade || 1) * 0.07, yT = 1.52 + (stade >= 2 ? 0.08 : 0), kc = o.cape || 0;
    if (o.anneau) for (const s of COTES) boule(g, 0.17 * hs, o.anneau, s * 0.17 * hs, yT - 0.02 * hs, 0.5 * hs, 1, 1.15, 0.5).userData.p = "tete";   // le tour clair du visage
    if (o.anneau) boule(g, 0.2 * hs, o.anneau, 0, yT + 0.1 * hs, 0.5 * hs, 1.3, 0.55, 0.5).userData.p = "tete";
    if (kc) {                                                                                                                       // la cape de longs poils sur les épaules et le dos
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = -1 + i * 2 / (n - 1), x = a * 0.55 * P, yy = 1.42 - Math.abs(a) * 0.12;
        pic(g, 0.09, 0.45 * kc + 0.2 * (1 - Math.abs(a)), o.cCape ?? c, x, yy, -0.3, a * 0.3, -1, -0.25, 5);
        if (o.capeLueur && i % 2 === 0) lueur(g, 0.045, o.capeLueur, x + a * 0.3 * 0.17, yy - (0.45 * kc + 0.2 * (1 - Math.abs(a))) * 0.9, -0.3 - 0.1, 1, 1.6, 1, 0.5);
      }
    }
    if (o.doigts) for (const s of COTES) {
      const ln = 0.8 + (stade || 1) * 0.12, nom = s > 0 ? "patteAvG" : "patteAvD";
      for (const d of [-1, 0, 1]) pic(g, 0.04, 0.18, c, s * 0.8 * P + d * 0.07, Math.max(0.13, 1.25 - ln) - 0.06, 0.28, d * 0.1, -1, 0.15, 5).userData.p = nom;
    }
    return g;
  };

  const salamandreBase = FORMES.salamandre;
  FORMES.salamandre = function (o, grand, stade) {
    const g = salamandreBase(o, grand, stade);
    if (!o.feuPlus) return g;
    const K = o.corpsK || 1, hs = o.tete || 1;
    for (const px of COTES) for (const pz of [1, -1]) {                                                                              // les doigts des quatre pattes
      const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D");
      for (const d of [-1, 0, 1]) boule(g, 0.032, o.cDoigts ?? o.c, px * 0.58 + d * 0.065, 0.04, pz * 0.5 + 0.2 - Math.abs(d) * 0.02, 1, 0.8, 1.2).userData.p = nom;
    }
    if (o.cJoues) for (const s of COTES) boule(g, 0.07 * hs, o.cJoues, s * 0.3 * hs, 0.37, 0.98, 1, 0.6, 0.8);                   // les joues rosées
    if (o.cGlandes) for (const s of COTES) boule(g, 0.1 * hs, o.cGlandes, s * 0.3 * hs, 0.48, 0.82, 0.9, 0.55, 1.5).userData.p = "tete";  // les bosses orange derrière les yeux
    if (o.lueurDos) for (let i = 0; i < 7; i++) {                                                                                    // une ligne de petites taches qui brillent doucement sur le dos
      const z = 0.6 - i * 0.17, y = 0.34 + 0.248 * K * Math.sqrt(Math.max(0.05, 1 - (z / (0.76 * K)) ** 2)) + 0.012;
      lueur(g, 0.035 * K, o.lueurDos, 0, y, z, 1.2, 0.5, 1.4, 0.55);
    }
    return g;
  };

  const insecteBase = FORMES.insecte;
  FORMES.insecte = function (o, grand) {
    const g = insecteBase(o, grand);
    if (!o.feuPlus) return g;
    if (o.type === "chenille") {                                                                                                      // la larve de coccinelle : des petits boutons qui brillent doucement, des joues claires
      for (let i = 1; i < 7; i += 2) lueur(g, 0.045, o.cBoutons ?? 0xff8a30, 0, 0.49, 0.7 - i * 0.24, 1, 1.2, 1, 0.55);
      for (const s of [-1, 1]) boule(g, 0.06, 0xffc8a0, s * 0.12, 0.4, 0.93, 1, 0.8, 0.6);
    }
    if (o.type === "coccinelle") {                                                                                                    // bord doré qui brille doucement, petit collier clair, pattes à pieds
      lueur(g, 0.55, o.cBord ?? 0xf0a030, 0, 0.36, -0.05, 0.96, 0.1, 1.08, 0.4);
      boule(g, 0.2, C.creme, 0, 0.5, 0.4, 1.25, 0.65, 0.6);
      for (const s of [-1, 1]) boule(g, 0.04, C.noir, s * 0.08, 0.57, 0.4, 1, 0.5, 1);
    }
    return g;
  };

  // =====================================================================================================
  // les familles
  // =====================================================================================================
  ajouterEspeces({
    // ----- 92 : poussin roux à la petite mèche brillante -> jeune coq à crête -> grand coq à collerette dorée et plumes qui brillent
    Roussinot: ["oiseauFeu", { rond: true, c: 0xe8923a, c2: 0xf6c27a, cAiles: 0xd77a30, cTete: 0xe8923a, cJoues: 0xf2a050, bec: "court", cBec: 0xf0a030, cPattes: 0xf0a030, jambe: 0.38, tete: 1.0, grosYeux: true,
      fx: ["duvet"], lueurTete: 0xff8a30, queue: "courte", cQueue: 0xd77a30 }],
    // ----- 93 : larve de salamandre -> salamandre noire à taches orange (forme « salamandre »)
    Sallamin: ["salamandre", { feuPlus: true, c: 0xe8873a, c2: 0xf3c070, larve: true, cBranchies: C.rouge, cCrete: 0xf0a050, tete: 1.25, corpsK: 0.85, cJoues: 0xff9a7a, cDoigts: 0xf3c070 }],
    // ----- 94 : larve de coccinelle -> coccinelle rouge à points noirs
    Coccinou: ["insecte", { feuPlus: true, type: "chenille", c: 0x3a3f4e, c2: C.orange }],
    // ----- 95 : flamant (poussin gris duveteux sur de longues pattes -> jeune -> grand flamant rose vif)
    Flamingot: ["oiseauFeu", { rond: true, c: 0xc9c4c0, c2: 0xe8e4e0, cAiles: 0xbdb7b2, cTete: 0xc9c4c0, cJoues: 0xd8c4c0, bec: "court", cBec: 0xd8a8a0, cPattes: 0xb89a9a, cGenou: 0xa88888, genou: true, jambe: 0.6, tete: 0.95,
      grosYeux: true, fx: ["duvet"], lueurTete: 0xf59a9a, queue: "courte", cQueue: 0xbdb7b2 }],
    // ----- 96 : petit oiseau rouge sombre -> cardinal à huppe
    Purpurin: ["oiseauFeu", { rond: true, c: 0xa84848, c2: 0xc86a60, cAiles: 0x7a3434, cTete: 0xa84848, cJoues: 0xb85a55, bec: "conique", cBec: 0xe0a080, jambe: 0.36, tete: 1.0, cPattes: 0x8a6a5a, grosYeux: true,
      fx: ["huppe"], cHuppe: 0x8a3a3a, huppeK: 0.7, queue: "courte", cQueue: 0x7a3434 }],
    // ----- 97 : panda roux
    Roussipan: ["quadFeu", { c: 0xc0502a, c2: 0x4a3028, ventre: true, cPattes: 0x4a3028, cBas: 0x2c2020, cTete: 0xc9622e, cMuseau: 0xf3e6c8, cOreilles: 0xc0502a, cOreillesInt: 0xf6ead0, oreilles: "grandesRondes",
      L: 0.85, H: 0.78, W: 0.78, jambe: 0.2, jl: 0.12, tete: 1.25, museau: 0.35, queue: "anneaux", cQueue: 0xc8502a, cAnneau: 0x6a3a22, queueK: 0.9, cBoutQueue: 0xff9a3a, fx: ["visagePanda"] }],
    // ----- 98 : écureuil roux qui tient une noix
    Noisillon: ["quadFeu", { c: 0xc8642a, c2: C.creme, ventre: true, cPattes: 0xb8541f, cBas: 0xe0a870, cOreilles: 0xc8642a, cOreillesInt: 0xf3d9b0, oreilles: "pointues", oreillesK: 0.9,
      L: 0.75, H: 0.62, W: 0.58, jambe: 0.26, jl: 0.09, tete: 1.15, museau: 0.3, queue: "ecureuil", queueK: 0.85, cQueue: 0xc8642a, cQueue2: 0xb8541f, cBoutQueue: 0xe89a5a, grosYeux: true, fx: ["noix"] }],
    // ----- 99 : orang-outan (4 stades)
    Rouquinot: ["singe", { feuPlus: true, type: "orang", c: 0xd9731c, c2: 0xe48f3a, cVisage: 0x7a6050, tete: 1.7, anneau: 0xf0b878 }],
    // ----- 100 : cheval alezan (4 stades) : forme « cheval » à pattes articulées
    Poulamber: ["cheval", { feuPlus: true, c: 0xb8602a, c2: 0xd9a060, cCrin: 0x8a4a22, L: 0.8, H: 0.6, W: 0.5, jambe: 0.65, jl: 0.075, tete: 1.25, cou: 0.5, crinK: 0.8, queueK: 0.7, etoile: true }],
    // ----- 101 : rouge-gorge (plastron qui brille doucement)
    Gorginou: ["oiseauFeu", { rond: true, c: 0x8a6a4a, c2: 0xc9a27a, cAiles: 0x7a5a3c, cTete: 0x8a6a4a, cJoues: 0x9a7a5a, bec: "court", cBec: C.noir, cPattes: 0x7a5a4a, jambe: 0.36, tete: 1.0, grosYeux: true,
      bavette: 0xee8a30, queue: "relevee", cQueue: 0x7a5a3c, fx: ["duvet"] }],
    // ----- 102 : veau roux -> vache des Highlands
    Roussaillon: ["quadFeu", { c: 0xb5532a, c2: 0xd4753a, ventre: true, cPattes: 0xb5532a, cBas: 0xd4a070, cMuseau: 0xf0d0a8, cNez: 0xd08880, cOreilles: 0xb5532a, cOreillesInt: 0xf0c8a0, oreilles: "tombantes", oreillesK: 1.3,
      L: 0.92, H: 0.78, W: 0.75, jambe: 0.32, jl: 0.13, tete: 1.28, museau: 0.8, joueK: 1.1, queue: "pompon", cPompon: 0x8a3a1a, cBoutQueue: 0xff9a3a, sabots: true, cSabots: 0x3a2a28,
      fx: ["frange", "boutonsCornes"], cFrange: 0xd4753a, cCornes: C.beige }],
  }, {
    // ===== les anciennes familles Feu : seul le 3e stade (2e case) est nouveau =====
    // Ardenaire : renard majestueux, collerette de braise, queue en panache au bout qui brille doucement
    Tisonnet: [null, ["quadFeu", { c: 0xd8662a, c2: C.creme, ventre: true, bavoir: true, cBavoir: C.creme, cPattes: 0xd8662a, cBas: 0x2c2020, cTete: 0xd8662a, cMuseau: C.creme, cOreilles: 0xc85a22, cOreillesInt: 0xf3d9b0, oreilles: "pointues", oreillesK: 1.35,
      L: 1.15, H: 0.82, W: 0.7, jambe: 0.5, jl: 0.1, tete: 1.05, museau: 1.5, grosYeux: false, queue: "pinceau", cQueue: 0xd8321e, queueK: 1.5, cBoutQueue: 0xffd060, fx: ["collerette", "favoris"], cCollerette: 0xe8381e, cFavoris: C.creme }]],
    // Cendrursus : grand ours cendré dressé sur ses pattes, braises dans la fourrure
    Cendrillot: [null, ["oursDebout", { c: 0x5a5b60, c2: 0x9a9ca0, cTaches: C.orange, nBraises: 12 }]],
    // Brasijaguar : jaguar roux à rosettes, cœurs de braise qui brillent doucement
    Fumichat: [null, ["quadFeu", { c: 0xd9a24a, c2: C.creme, ventre: true, cPattes: 0xd9a24a, cBas: 0xe0b060, cPieds: 0xc89040, cTete: 0xd9a24a, cMuseau: C.creme, cJoues: C.creme, joueK: 1.2, cOreilles: 0xd9a24a, cOreillesInt: 0x3a2218, oreilles: "courtes",
      L: 1.6, H: 0.76, W: 0.64, jambe: 0.58, jl: 0.14, epauleK: 0.62, tete: 1.25, museau: 0.45, grosYeux: false, queue: "longueAnnelee", cQueue: 0xd9a24a, cAnneau: 0x3a2218, fx: ["rosettes"], sourcils: C.creme,
      rTaches: 0.085, cRosette: 0x3a2218, cCentre: 0xe0561e, cNez: 0x8a4a40, details: null }]],
    // Détonarque : vieux sanglier solitaire, défenses claires au bout doré, crinière de soies sombres
    Pétardou: [null, ["quadFeu", { c: 0x8a3a1a, c2: 0x5a2c18, ventre: false, cPattes: 0x6a2c18, cTete: 0x8a3a1a, cMuseau: 0x6a2c18, groin: true, cGroin: 0xd89090, cOreilles: 0x6a2c18, cOreillesInt: 0xd89090, oreilles: "courtes", oreillesK: 1.2,
      L: 1.4, H: 1.0, W: 1.0, jambe: 0.34, jl: 0.15, tete: 1.12, museau: 0.9, sabots: true, cSabots: 0x2a2020, queue: "sanglier", cQueue: 0x6a2c18, cPompon: 0x3a2018, defensesK: 1.5,
      fx: ["defenses", "poilsDos", "bosseEpaule", "favoris", "barbe"], cPoils: 0x4a2418, cFavoris: 0x5a2c18, cBarbe: 0x4a2418, cBoutDefenses: 0xffa84a, details: null, cDefenses: null }]],
    // ===== les nouvelles familles : [stade 2, stade 3, stade 4] =====
    Roussinot: [
      { rond: false, c: C.orange, c2: 0xe8a050, cAiles: 0xb8501e, cTete: C.orange, cJoues: C.orange, jambe: 0.4, tete: 0.88, cou: 0.15, bec: "court", cBec: C.jaune, cPattes: C.jaune, grosYeux: false,
        fx: ["crete", "eperons"], nCrete: 3, cCrete: C.rouge, barbillons: C.rouge, queue: "coq", cQueue: C.rouge, cQueue2: 0x3a2a30, queueK: 1, lueurTete: null },                       // Crêtardent
      { c: 0xe0501a, c2: 0xf0903a, cAiles: 0xa83a18, cTete: 0xe0501a, cJoues: 0xe0501a, jambe: 0.5, tete: 0.95, cou: 0.35, fx: ["crete", "eperons", "collerette"], nCrete: 5, creteK: 1.5, creteLueur: true,
        cCollerette: 0xf0b040, queueK: 1.4, cQueue: 0xd0301c, plumesLueur: true, cBoutPlumes: 0xffb030, bandesAiles: C.jaune, culotte: 0xc83a18 },                                       // Coqueflamme
    ],
    Sallamin: [
      { c: 0x2a2a30, c2: 0x45454c, larve: false, cTaches: C.orange, nTaches: 8, tete: 1.0, corpsK: 1, cGlandes: 0xe8873a, cJoues: 0xff9a7a, cDoigts: 0x3a3a42 },                              // Salamanor
      { c: 0x1f1f26, c2: 0x3a3a42, cTaches: 0xff7a1a, corpsK: 1.3, tachesBrillantes: true, queueK: 1.15, cGorge: 0xffa030, nTaches: 20, rTaches: 0.11, lueurDos: 0xff9a30, cGlandes: 0xff8a1a },   // Salamandor
    ],
    Coccinou: [["insecte", { feuPlus: true, type: "coccinelle", c: C.rouge, c2: C.noir }]],                                                                                              // Coccibrase
    Flamingot: [
      { rond: false, c: 0xf5b8b0, c2: 0xf8cfc4, cAiles: 0xf0a8a0, cTete: 0xf5b8b0, cJoues: 0xf5b8b0, jambe: 0.8, cou: 0.9, coS: true, cCou: 0xf5b8b0, bec: "flamant", cBec: 0xf0d8d0, cPattes: 0xe89a90, cGenou: 0xe08a82,
        tete: 0.8, grosYeux: false, echelle: 0.85, fx: [], lueurTete: null, cBoutAiles: 0x2a2a30, plumesAiles: 3, cQueue: 0xf0a8a0 },                                                       // Flamandine
      { c: 0xf06a78, c2: 0xf58a90, cAiles: 0xe9505e, cTete: 0xf06a78, cJoues: 0xf06a78, cCou: 0xf06a78, jambe: 1.0, cou: 1.0, uneP: true, cBec: 0xf4c0c0, cPattes: 0xe86a7a, cGenou: 0xd85a6a, echelle: 0.8,
        cCouv: 0xe8403a, plumesAiles: 4, fx: ["huppe"], cHuppe: 0xf58a90, huppeK: 0.9, cQueue: 0xf06a78 },                                                                      // Flamandor
    ],
    Purpurin: [{ rond: false, c: 0xd02a2a, c2: 0xe04a3a, cAiles: 0xb02020, cTete: 0xd02a2a, cJoues: 0xd02a2a, masqueNoir: true, cBec: 0xf0a070, queue: "longue", cQueue: 0xb02020, jambe: 0.34, grosYeux: false,
      fx: ["huppe"], huppeK: 1.5, cHuppe: 0xd02a2a, huppeLueur: true, plumesAiles: 3 }],                                                                                              // Cardinor
    Roussipan: [{ L: 1.05, H: 0.88, W: 0.86, jambe: 0.3, tete: 1.12, c: 0xc84a1e, queueK: 1.55, fx: ["visagePanda", "favoris", "flammeFront"], cFavoris: 0xf0b070, cFlamme: 0xffa030, bavoir: true, cBavoir: 0xf0c090 }],     // Pandabraise
    Noisillon: [{ L: 0.9, H: 0.72, jambe: 0.34, queueK: 1.4, c: 0xb8501e, cOreilles: 0xb8501e, tete: 1.05, grosYeux: false, fx: ["noix", "pinceaux"], cPinceaux: 0x3a2418, cFavoris: C.creme,
      cBoutQueue: 0xffc070, queueLueur: true, cNoix: 0xe0a850, cCapuchon: 0x8a5a2a }],                                                                                                   // Écuraroux
    Rouquinot: [
      { tete: 1.25, cape: 1, anneau: 0xe8a868 },                                                                                                                                         // Rouquimane
      { tete: 1.0, c: 0xc8601a, barbe: true, cape: 1.5, doigts: true },                                                                                                                  // Orangoroux
      { c: 0xb8501a, bajoues: true, barbe: true, cape: 2, capeLueur: 0xffa040, anneau: null },                                                                                           // Orangobajoue
    ],
    Poulamber: [
      { L: 1.0, H: 0.72, W: 0.58, jambe: 0.72, tete: 1.05, cou: 0.65, c: 0xa8501e, cCrin: 0x6a3418, crinK: 1.0, queueK: 0.9, blaze: true },                                              // Alezinot
      { L: 1.15, H: 0.8, W: 0.64, jambe: 0.78, tete: 1.0, cou: 0.75, cCrin: 0xe8d8b0, crinK: 1.25, queueK: 1.25, fanons: true, chaussettes: 0xe8d8b0 },                                   // Alezambre
      { L: 1.25, H: 0.88, W: 0.7, jambe: 0.82, cou: 0.85, c: 0x9a4818, cCrin: 0xf3ead0, crinK: 1.5, queueK: 1.5, echelle: 1.05, fanonsK: 1, crinLueur: 0xffb84a, queueLueur: 0xffb84a },   // Étalardent
    ],
    Gorginou: [{ c: 0x8a6a4a, cTete: 0xe2702a, cJoues: 0xe2702a, c2: 0xf0e0c0, cAiles: 0x7a5a3c, jambe: 0.42, bavette: 0xff7a2a, sourcil: 0xf0e8d8, queue: "relevee", fx: [] }],                          // Rubigorge
    Roussaillon: [{ L: 1.3, H: 1.0, W: 1.0, jambe: 0.38, tete: 1.1, c: 0x8a3a1c, cMuseau: 0xd49a70, cOreilles: 0x8a3a1c, cJupe: 0xa84a24, cFrange: 0xb04e28, frangeK: 1.8, cornesK: 1.15, cBoutCornes: 0xffb050, cPoils: 0xa84a24,
      cBas: 0xb5532a, poilsK: 0.55, fx: ["frange", "cornes", "jupe", "poilsDos"] }],                                                                                                                   // Frangeroux
  });
})();
