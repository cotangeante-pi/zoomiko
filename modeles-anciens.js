// Phase G pour les 90 ANCIENNES familles (celles de ESPECES / GRAND_PLUS de modeles.js) : formes embellies (pattes articulées, têtes
// expressives, motifs des deux côtés, parties nouvelles au stade 2, un détail qui brille doucement).
// Chargé APRÈS tous les autres modeles-*.js (balise juste après modeles-vegetaux.js, dans index.html ET galerie.html).
// Codeur 279 : lot 1 = Feu, Eau, Plante (voir BUGS.md). Les lots 2 (Pierre, Terre, Air) et 3 (Électrique, Métal, Glace) s'ajoutent ICI.
//
// MARCHE À SUIVRE pour un lot (Codeurs suivants)
//  1. NE TOUCHE PAS à modeles.js. Une ancienne famille = ESPECES[nom] (stade 1 : ["forme", options], 3e case facultative : autre forme pour le
//     stade 2) + GRAND_PLUS[nom] (ce qui change au stade 2) + STADES_PLUS[nom] (3e stade, écrit par le Codeur du 3e stade, merge sur le stade 2).
//     formeDe(nom) (modeles.js) : stade 1 = ESPECES ; stade 2 = options de ESPECES (ou 3e case) + GRAND_PLUS ; stade 3 = stade 2 + STADES_PLUS[nom][1].
//  2. Ici, on REMPLACE l'entrée : ajouterEspeces({ Nom: ["maForme", opts] }, null, { Nom: { ... } }) tout en bas du fichier (une seule fois par
//     famille : Object.assign remplace l'entrée entière, donc tout ce qui change au stade 2 doit être dans GRAND_PLUS[Nom] que tu écris).
//     Ne passe pas par STADES_PLUS (laisse celui des 3e stades : il se MÉLANGE aux options du stade 2, vérifie en capture que le 3e stade reste beau ;
//     ne mets pas d'option propre à ta forme que le 3e stade ne comprend pas sans effet : les 3e stades Feu utilisent quadFeu, qui ignore les options inconnues).
//  3. Formes déjà prêtes ici : quadAncien (mammifère à quatre pattes : options de quadFeu + queues chat / loutre / plate / lapin, oreilles longues / mule /
//     petites, pieds palmés, longue patte arrière, et les détails de tête / corps de la liste « fx » : moustaches, dents, bourgeons, bois, boisPlats, calotte,
//     trefle, foulard, nezElan, taches, rayures, perle, fagots, mousseDos, bosseElan…), puis les formes des autres animaux (voir plus bas).
//     Préfixe de tes formes : <animal>Ancien (aucun nom ne doit exister ailleurs : grep « FORMES.nom » dans modeles*.js). Anim : ANIM.maForme = (o, g, grand) => ANIM.forme proche.
//  4. Pièces mobiles : marque chaque pièce avec userData.p = "patteAvG" etc. (voir marq()) ; ce qui n'est pas marqué suit le corps.
//  5. Détail qui brille doucement : lueur(g, r, couleur, x, y, z, sx, sy, sz, 0.3..0.6) (matériau à émission partagé). Moins de 150 pièces par modèle.
//  6. Test : un script avec le verrou un-test-a-la-fois.sh (modèle : scratchpad c279/rendre.py + rendu.html) ; vérifie que les familles hors lot ne changent PAS.
"use strict";

(function () {
  const _LUE = new Map();
  function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
  function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.55) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
  function marq(g, n0, nom) { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; }
  const COTES = [-1, 1];
  // Codeur 369 : un VRAI REGARD pour les créatures phares (option « visage: true » ; cIris = couleur de l'iris) : blanc de l'œil, iris, pupille, gros reflet + petit reflet,
  // paupière du haut à la couleur de la tête (légèrement penchée : regard doux), sourcil. Un petit groupe par œil, tourné vers l'extérieur (rotY) ; r = rayon de l'œil.
  function yeuxVisage(g, x, y, z, r, rotY, o, cTete) {
    const cIris = o.cIris ?? 0x8a5428, cLid = o.cPaupiere ?? cTete, cBrow = o.cSourcils ?? new THREE.Color(cTete).multiplyScalar(0.55).getHex();
    for (const s of COTES) {
      const e = new THREE.Group(); e.position.set(s * x, y, z); e.rotation.y = s * rotY; g.add(e);
      boule(e, r, 0xffffff, 0, 0, 0, 1, 1.12, 0.5);                                   // le blanc
      boule(e, r * 0.74, cIris, s * -0.04 * r, -0.03 * r, 0.2 * r, 1, 1.1, 0.5);        // l'iris
      boule(e, r * 0.5, 0x14110f, s * -0.04 * r, -0.03 * r, 0.34 * r, 1, 1.05, 0.5);    // la pupille
      boule(e, r * 0.27, 0xffffff, -0.2 * r, 0.3 * r, 0.52 * r, 1, 1, 0.6);          // le gros reflet
      boule(e, r * 0.13, 0xffffff, 0.22 * r, -0.28 * r, 0.52 * r, 1, 1, 0.6);      // le petit reflet
      boule(e, r * 1.02, cLid, 0, r * 0.97, 0.05 * r, 1.04, 0.2, 0.6).rotation.z = s * -0.08;   // la paupière
      boule(e, r * 0.42, cBrow, 0, r * 1.42, -0.12 * r, 1.6, 0.36, 0.9).rotation.z = s * 0.1;   // le sourcil
    }
  }

  // =====================================================================================================
  // quadAncien : mammifère à quatre pattes (renard, ours, chat, marcassin, loutre, castor, faon, élan, lièvre)
  // =====================================================================================================

  function quadAncien(o, grand, stade) {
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
      boule(g, jl * (av > 0 ? 2.0 : 2.3 * (o.cuisseK || 1)) * (o.epauleK || 1), o.cCuisses ?? c, X * 1.04, yC - H * 0.1, Z, 0.85, 1.35, 1.15).userData.p = "corps";     // l'épaule ou la cuisse, qui ne bouge presque pas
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
      if (o.pelles && av > 0) {                                                                                                     // pelle de taupe : grande paume plate, trois grandes griffes
        const k = o.pellesK || 1;
        boule(g, jl * 1.5 * k, cPied, Xp * 1.05, 0.08, Zp + jl * 1.2, 1.7, 0.4, 1.35);
        for (const dd of [-1, 0, 1]) pointe(g, jl * 0.22, jl * 1.9 * k, C.creme, Xp * 1.05 + dd * jl * 1.05 * k, 0.07, Zp + jl * 2.3, Math.PI / 2, 0, dd * 0.12, 4);
      } else if (o.pilier) {                                                                                                          // pied rond d'éléphant, trois petits ongles
        boule(g, jl * 1.6, cPied, Xp, 0.07, Zp + 0.03, 1.1, 0.65, 1.15);
        for (const dd of [-1, 0, 1]) boule(g, jl * 0.3, o.cOngles ?? C.creme, Xp + dd * jl * 0.8, 0.05, Zp + jl * 1.55, 1, 0.8, 0.7);
      } else if (o.sabots) {                                                                                                          // sabot fendu
        boule(g, jl * 1.1, o.cSabots ?? C.noir, Xp, 0.05, Zp + 0.02, 1, 0.55, 1.15);
      } else if (o.palmes) {                                                                                                          // pied palmé : large, plat, trois orteils reliés
        boule(g, jl * 1.25, cPied, Xp, 0.045, Zp + jl * 0.9, 1.45, 0.32, 2.1);
        for (const dd of [-1, 0, 1]) boule(g, jl * 0.4, cPied, Xp + dd * jl * 0.85, 0.045, Zp + jl * 2.1, 1, 0.55, 1);
      } else if (o.piedLong && av < 0) {                                                                                              // longue patte arrière de lièvre
        boule(g, jl * 1.2, cPied, Xp, 0.05, Zp + jl * 1.3, 1.05, 0.5, 2.7);
        for (const dd of [-1, 1]) boule(g, jl * 0.35, cPied, Xp + dd * jl * 0.5, 0.045, Zp + jl * 3.4, 1, 0.8, 1);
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
    if (!o.groin && !o.visage) for (const s of COTES) boule(g, 0.014 * hs, 0x3a2a28, s * 0.05 * hs, yT - 0.15 * hs, zMus + 0.1 * hs * (0.7 + mus * 0.6), 1.4, 0.8, 1);   // le petit sourire
    for (const s of COTES) boule(g, 0.17 * hs * (o.joueK || 1), o.cJoues ?? cT, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.9, 0.85, 0.95);   // les joues
    if (o.visage) {   // Codeur 369 : regard expressif, sourire, joues rosées
      yeuxVisage(g, 0.135 * hs, yT + 0.065 * hs, zT + 0.272 * hs, 0.098 * hs, 0.28, o, cT);
      const hzM = 0.17 * hs * (0.7 + mus * 0.6), zS = (x, dy) => zMus + hzM * Math.sqrt(Math.max(0.05, 1 - (x / (0.1785 * hs)) ** 2 - (dy / (0.1445 * hs)) ** 2)) + 0.004;
      const cb = o.cBouche ?? 0x3a2420, yM = yT - 0.09 * hs, pS = (x, dy) => [x, yM + dy, zS(x, dy)];
      lien(g, pS(0, -0.01 * hs), pS(0, -0.045 * hs), 0.011 * hs, 0.011 * hs, cb, 4);
      for (const sx of COTES) courbe(g, [pS(0, -0.045 * hs), pS(sx * 0.05 * hs, -0.062 * hs), pS(sx * 0.1 * hs, -0.04 * hs)], 0.011 * hs, 0.009 * hs, cb, 4);
      for (const sx of COTES) boule(g, 0.05 * hs, o.cJouesRose ?? 0xf0968c, sx * 0.215 * hs, yT - 0.05 * hs, zT + 0.2 * hs, 1.1, 0.8, 0.3);
    } else yeux(g, 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 0.068 * hs, o.grosYeux !== false);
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
      } else if (or === "longues") {                                                                                                  // grandes oreilles de lièvre, dressées, doublées de couleur
        const k = ek * (o.oreilleLong || 1);
        courbe(g, [[s * 0.12 * hs, yT + 0.26 * hs, zT - 0.04], [s * 0.2 * hs, yT + (0.26 + 0.28 * k) * hs, zT - 0.08], [s * 0.3 * hs, yT + (0.26 + 0.5 * k) * hs, zT - 0.16]], 0.065 * hs, 0.035 * hs, cO, 8);
        boule(g, 0.05 * hs, cOi, s * 0.2 * hs, yT + (0.26 + 0.28 * k) * hs, zT - 0.05, 0.5, 4.2 * k, 0.5).rotation.z = -s * 0.35;
        if (o.oreillesLueur) lueur(g, 0.05 * hs, o.oreillesLueur, s * 0.3 * hs, yT + (0.26 + 0.52 * k) * hs, zT - 0.16, 1, 1.2, 1, 0.5);
      } else if (or === "elephant") {                                                                                                 // grandes oreilles rondes d'éléphant, doublées de rose
        const k = ek * hs;
        const a = boule(g, 0.3 * k, cO, s * 0.44 * hs, yT + 0.0, zT - 0.1, 0.22, 1.1, 1.0); a.rotation.y = -s * 0.3;
        const b = boule(g, 0.22 * k, cOi, s * 0.46 * hs, yT - 0.02, zT - 0.07, 0.2, 1.05, 0.9); b.rotation.y = -s * 0.3;
        if (o.oreillesLueur) lueur(g, 0.06 * k, o.oreillesLueur, s * 0.5 * hs, yT + 0.12 * hs, zT - 0.12, 0.6, 1.2, 1.2, 0.45);
      } else if (or === "mule") {                                                                                                     // grandes oreilles larges qui se tiennent de côté
        boule(g, 0.1 * hs * ek, cO, s * 0.36 * hs, yT + 0.2 * hs, zT - 0.02, 0.45, 1.9, 0.9).rotation.z = -s * 0.8;
        boule(g, 0.065 * hs * ek, cOi, s * 0.37 * hs, yT + 0.2 * hs, zT + 0.01, 0.3, 1.6, 0.7).rotation.z = -s * 0.8;
        if (o.oreillesLueur) lueur(g, 0.05 * hs, o.oreillesLueur, s * (0.36 + 0.17 * ek) * hs, yT + (0.2 + 0.16 * ek) * hs, zT - 0.02, 1, 1.2, 1, 0.5);
      } else if (or === "petites") {                                                                                                  // petites oreilles rondes, posées bas sur les côtés
        boule(g, 0.1 * hs * ek, cO, s * 0.27 * hs, yT + 0.19 * hs, zT - 0.08, 1, 1, 0.5);
        boule(g, 0.06 * hs * ek, cOi, s * 0.27 * hs, yT + 0.19 * hs, zT - 0.05, 1, 1, 0.4);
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
    if (d.includes("moustaches")) for (const s of COTES) for (const k of [-1, 0, 1])                                                  // les moustaches fines, des deux côtés
      lien(g, [s * 0.1 * hs, yT - 0.1 * hs, zMus + 0.06], [s * (0.36 + 0.04 * f2) * hs, yT - 0.1 * hs + k * 0.07 * hs, zMus - 0.02], 0.007, 0.004, o.cMoustaches ?? C.creme, 4);
    if (d.includes("dents")) for (const s of COTES) boule(g, 0.04 * hs, o.cDents ?? C.orange, s * 0.032 * hs, yT - 0.2 * hs, zMus + 0.1 * hs, 0.9, 1.9, 0.5);   // les grandes dents de devant
    if (d.includes("bourgeons")) for (const s of COTES) {                                                                              // deux petites pousses sur la tête (une feuille chacune)
      lien(g, [s * 0.1 * hs, yT + 0.3 * hs, zT + 0.02], [s * 0.13 * hs, yT + 0.42 * hs, zT + 0.02], 0.02, 0.014, o.cTige ?? C.vertFonce, 5);
      const m = boule(g, 0.085 * hs, o.cFeuille ?? C.vert, s * 0.2 * hs, yT + 0.45 * hs, zT + 0.02, 1.7, 0.4, 1.0); m.rotation.z = -s * 0.4;
      if (o.bourgeonLueur) m.material = matLueur(o.cFeuille ?? C.vert, 0.3);
    }
    if (d.includes("bois")) for (const s of COTES) {                                                                                  // bois du cerf : tronc, trois andouillers, feuilles
      const k = o.boisK || 1, b0 = [s * 0.14 * hs, yT + 0.28 * hs, zT - 0.04];
      const pts = [b0, [s * 0.2 * hs, yT + (0.28 + 0.2 * k) * hs, zT - 0.1], [s * 0.3 * hs, yT + (0.28 + 0.4 * k) * hs, zT - 0.12], [s * 0.34 * hs, yT + (0.28 + 0.62 * k) * hs, zT - 0.08]];
      courbe(g, pts, 0.036 * hs, 0.016 * hs, o.cBois ?? C.brun, 6);
      for (let i = 1; i <= 2; i++) {
        const p0 = pts[i], p1 = [p0[0] + s * 0.2 * hs, p0[1] + 0.14 * hs * k, p0[2] + 0.05];
        lien(g, p0, p1, 0.022 * hs, 0.01 * hs, o.cBois ?? C.brun, 5);
        if (o.feuillesBois) { const m = boule(g, 0.06 * hs, o.feuillesBois, p1[0], p1[1] + 0.02, p1[2], 1.5, 0.4, 1.0); m.rotation.z = -s * 0.5; }
      }
      if (o.boisLueur) lueur(g, 0.035 * hs, o.boisLueur, pts[3][0], pts[3][1] + 0.02, pts[3][2], 1, 1.3, 1, 0.55);
    }
    if (d.includes("boisPlats")) for (const s of COTES) {                                                                             // bois plats de l'élan : palme dentelée, doigts, chêne
      const k = o.boisK || 1, yb = yT + 0.3 * hs, p0 = [s * 0.15 * hs, yb, zT - 0.04], p1 = [s * 0.42 * hs * k, yb + 0.08 * hs, zT - 0.06];
      lien(g, p0, p1, 0.045 * hs, 0.035 * hs, o.cBois ?? C.brun, 6);
      const pal = boule(g, 0.3 * hs * k, o.cBois ?? C.brun, s * 0.6 * hs * k, yb + 0.16 * hs * k, zT - 0.08, 0.5, 1.0, 0.9); pal.rotation.z = s * 0.35;
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.45, bx = s * (0.6 + 0.2 * Math.sin(a) * 0.9) * hs * k, by = yb + (0.16 + 0.24 * Math.cos(a)) * hs * k;
        pic(g, 0.045 * hs * k, (0.17 + 0.04 * f2) * hs * k, o.cBois ?? C.brun, bx, by, zT - 0.08, s * Math.sin(a) * 0.7, Math.cos(a) + 0.4, 0, 5);
      }
      if (o.feuillesBois) for (let i = 0; i < 3; i++) { const m = boule(g, 0.07 * hs, o.feuillesBois, s * (0.55 + i * 0.1) * hs * k, yb + (0.26 + i * 0.13) * hs * k, zT - 0.02, 1.5, 0.4, 1.0); m.rotation.z = -s * 0.5; }
    }
    if (d.includes("calotte")) {                                                                                                       // petit chapeau en forme de cupule de gland
      boule(g, 0.3 * hs, o.cCalotte ?? 0x9a7a4a, 0, yT + 0.19 * hs, zT - 0.02, 1.0, 0.55, 1.0);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; boule(g, 0.035 * hs, o.cCalotte2 ?? 0x7a5a32, Math.cos(a) * 0.19 * hs, yT + 0.25 * hs, zT - 0.02 + Math.sin(a) * 0.19 * hs, 1, 0.7, 1); }
      pointe(g, 0.035 * hs, 0.12 * hs, o.cCalotte ?? 0x9a7a4a, 0, yT + 0.4 * hs, zT - 0.02, 0, 0, 0, 5);
      const m = boule(g, 0.07 * hs, o.cFeuille ?? C.vert, 0.07 * hs, yT + 0.44 * hs, zT - 0.02, 1.8, 0.4, 1.0); m.rotation.z = -0.4;
    }
    if (d.includes("trefle")) {                                                                                                        // trèfle à quatre feuilles qui brille doucement au front
      const yf = yT + 0.15 * hs, zf = zT + 0.27 * hs;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) lueur(g, 0.035 * hs, o.cTrefle ?? 0x7ae06a, dx * 0.04 * hs, yf + dy * 0.04 * hs, zf, 1, 1, 0.5, 0.45);
    }
    if (d.includes("foulard")) {                                                                                                       // un foulard de feuilles d'algue autour du cou
      for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), x = Math.cos(a) * 0.26 * hs; boule(g, 0.075 * hs, o.cFoulard ?? C.turquoise, x, yT - (0.26 - Math.sin(a) * 0.04) * hs, zT - 0.09 + 0.06 * Math.sin(a), 1.2, 0.9, 1); }
      for (const s of COTES) boule(g, 0.07 * hs, o.cFoulard ?? C.turquoise, s * 0.18 * hs, yT - 0.4 * hs, zT - 0.02, 1.2, 1.9, 0.5).rotation.z = s * 0.3;
    }
    if (d.includes("nezElan")) boule(g, 0.15 * hs, o.cNezElan ?? c2, 0, yT - 0.02 * hs, zMus + 0.08 * hs, 1.2, 1.1, 1.2);                // le gros nez de l'élan
    if (d.includes("mousseTete")) for (let i = 0; i < 4; i++) boule(g, 0.07 * hs, o.cMousse ?? C.vertClair, (i - 1.5) * 0.09 * hs, yT + 0.3 * hs, zT - 0.05 + (i % 2) * 0.04, 1, 0.8, 1);   // une touffe de mousse
    // ---- détails de tête du lot 2 (Pierre, Terre, Air) ----
    const ptT = (lat, el, k) => { const cl = Math.cos(lat); return { x: Math.sin(lat) * 0.35 * hs * k, y: yT + cl * Math.sin(el) * 0.33 * hs * k, z: zT + cl * Math.cos(el) * 0.35 * hs * k, v: new THREE.Vector3(Math.sin(lat), cl * Math.sin(el), cl * Math.cos(el)).normalize() }; };
    if (d.includes("cristalFront")) {                                                                                                 // un petit cristal qui brille doucement au front
      const cc = o.cCristal ?? 0xffb050, kk = o.cristalK || 1;
      for (const [dx, hh, rz] of [[0, 1, 0], [-1, 0.6, 0.5], [1, 0.6, -0.5]]) {
        const m = pointe(g, 0.05 * hs * kk * (hh > 0.9 ? 1.1 : 0.8), 0.2 * hs * kk * hh, cc, dx * 0.07 * hs, yT + 0.27 * hs, zT + 0.2 * hs, 0.35, rz, 0, 5); m.material = matLueur(cc, 0.5);
      }
    }
    if (d.includes("rayuresTete")) for (const s of COTES) for (const lat of [0.42, 0.9]) for (let i = 0; i < 7; i++) {      // deux bandes sombres qui passent sur l'œil (blaireau)
      const el = (lat > 0.6 ? 0.0 : -0.15) + i * (lat > 0.6 ? 0.22 : 0.26), p = ptT(s * lat, el, 1.0), m = boule(g, 0.05 * hs, o.cBandes ?? 0x1e1e24, p.x, p.y, p.z, 1.2, 1, 0.35);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.v);
    }
    if (d.includes("cornesChevre")) for (const s of COTES) {                                                                         // cornes de chèvre : annelées, courbées vers l'arrière
      const k = o.cornesK || 1, pts = [[s * 0.11 * hs, yT + 0.3 * hs, zT - 0.02], [s * 0.15 * hs, yT + (0.3 + 0.2 * k) * hs, zT - 0.1 * k], [s * 0.17 * hs, yT + (0.3 + 0.34 * k) * hs, zT - 0.3 * k], [s * 0.17 * hs, yT + (0.3 + 0.32 * k) * hs, zT - 0.52 * k]];
      courbe(g, pts, 0.062 * hs, 0.018 * hs, o.cCornes ?? C.beige, 7);
      for (let i = 0; i < 3; i++) { const q = pts[i]; boule(g, 0.068 * hs * (1 - i * 0.18), o.cAnneaux ?? 0xa89a78, q[0], q[1], q[2], 1.05, 0.5, 1.05); }
      if (o.cBoutCornes) lueur(g, 0.03 * hs, o.cBoutCornes, pts[3][0], pts[3][1], pts[3][2] - 0.02, 1, 1, 1.3, 0.6);
    }
    if (d.includes("cornesBelier")) for (const s of COTES) {                                                                         // cornes de bélier : une belle spirale
      const k = o.cornesK || 1, pts = [];
      for (let i = 0; i <= 9; i++) { const a = i * 0.19 * Math.PI, R = 0.24 * k * hs * (1 - 0.3 * a / Math.PI); pts.push([s * (0.2 * hs + R * (1 - Math.cos(a)) * 0.9 + 0.04 * a), yT + 0.14 * hs + R * Math.sin(a) * 1.05, zT - 0.12 - 0.02 * a]); }
      courbe(g, pts, 0.075 * hs, 0.022 * hs, o.cCornes ?? C.beige, 7);
      for (let i = 2; i < 9; i += 2) boule(g, 0.07 * hs * (1 - i * 0.07), o.cAnneaux ?? 0xb8a478, pts[i][0], pts[i][1], pts[i][2], 1, 0.55, 1);
      if (o.cBoutCornes) lueur(g, 0.04 * hs, o.cBoutCornes, pts[9][0], pts[9][1], pts[9][2], 1, 1, 1, 0.55);
    }
    if (d.includes("trompe")) {                                                                                                        // trompe plissée qui retombe puis se recourbe, bout clair
      const k = o.trompeK || 1, z0 = zMus + 0.05, pts = [[0, yT - 0.06 * hs, z0], [0, yT - 0.3 * hs * k, z0 + 0.14 * k], [0, yT - 0.62 * hs * k, z0 + 0.2 * k], [0, yT - 0.8 * hs * k, z0 + 0.3 * k], [0, yT - 0.78 * hs * k, z0 + 0.48 * k]];
      courbe(g, pts, 0.16 * hs, 0.075 * hs, cM, 9);
      for (let i = 1; i < pts.length; i++) boule(g, (0.17 - i * 0.021) * hs, cM, pts[i][0], pts[i][1], pts[i][2], 1, 0.4, 1).rotation.x = -0.35 * i;
      boule(g, 0.075 * hs, o.cBoutTrompe ?? 0xe0a8a0, 0, pts[4][1] + 0.01, pts[4][2] + 0.03, 1, 1, 1.1);
    }
    if (d.includes("defensesEl")) for (const s of COTES) {                                                                             // défenses d'ivoire, bague qui brille doucement
      const k = o.defensesK || 1, p0 = [s * 0.13 * hs, yT - 0.2 * hs, zMus + 0.02], pts = [p0, [s * 0.2 * hs, yT - 0.34 * hs * k, zMus + 0.18 * k], [s * 0.24 * hs, yT - 0.32 * hs * k, zMus + 0.4 * k], [s * 0.22 * hs, yT - 0.16 * hs * k, zMus + 0.58 * k]];
      courbe(g, pts, 0.05 * hs, 0.012, C.creme, 7);
      lueur(g, 0.05 * hs, o.cBagues ?? 0xffc050, pts[1][0], pts[1][1], pts[1][2], 1, 0.6, 1, 0.5);
    }
    if (d.includes("criniereRonde")) {                                                                                                 // crinière en couronne de mèches autour de la tête, bouts qui brillent
      const k = o.criniereK || 1, n = f2 ? 15 : 11;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 2 * i / n, rr = 0.42 * hs * k, bx = Math.sin(a) * rr, by = Math.cos(a) * rr * 0.9;
        const m = boule(g, 0.15 * hs * k * (0.85 + 0.25 * ((i * 7) % 3) / 2), o.cCriniere ?? c2, bx, yT + by - 0.02, zT - 0.12, 1, 1, 0.8);
        if (i % 3 === 0 && o.cBoutCriniere) m.material = matLueur(o.cBoutCriniere, 0.35);
      }
      boule(g, 0.3 * hs * k, o.cCriniere ?? c2, 0, yT - 0.02, zT - 0.2, 1.15, 1.1, 0.8);
    }
    if (d.includes("anneauNez")) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; lueur(g, 0.012 * hs, o.cAnneau ?? 0xffd24a, Math.cos(a) * 0.065 * hs, yT - 0.1 * hs + Math.sin(a) * 0.065 * hs, zMus + 0.2 * hs * (0.7 + mus * 0.6) + 0.02, 1.1, 1.1, 1.1, 0.6); }
    // ---- détails de tête du lot 3 (Électrique, Métal, Glace) ----
    if (d.includes("larmes")) for (const s of COTES) lien(g, [s * 0.13 * hs, yT + 0.0, zT + 0.28 * hs], [s * 0.1 * hs, yT - 0.12 * hs, zMus + 0.02], 0.016 * hs, 0.01 * hs, o.cLarmes ?? 0x2a2420, 5);   // les traits sombres du guépard
    if (d.includes("corneNez")) {                                                                                                       // une corne d'acier posée sur le nez, bout qui brille doucement
      const k = o.corneK || 1, m = pic(g, 0.085 * hs * k, 0.34 * hs * k, o.cCorne ?? C.grisClair, 0, yT + 0.0 * hs, zMus + 0.13 * hs, 0, 1, 0.6, 7);
      m.material = new THREE.MeshPhongMaterial({ color: o.cCorne ?? C.grisClair, shininess: 90 });
      lueur(g, 0.035 * hs * k, o.cBoutCorne ?? 0xbfe8ff, 0, yT + 0.0 * hs + 0.34 * hs * k * 0.86, zMus + 0.13 * hs + 0.34 * hs * k * 0.51, 1, 1, 1, 0.55);
    }
    if (d.includes("aimant")) {                                                                                                         // un aimant en fer à cheval au front : moitié rouge, moitié bleue, bouts clairs
      const R = 0.13 * hs * (o.aimantK || 1), cy0 = yT + 0.3 * hs, cz0 = zT + 0.12 * hs;
      for (const s of COTES) {
        const pp = []; for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 - s * Math.PI * 0.5 * i / 4; pp.push([Math.cos(a) * R, cy0 + Math.sin(a) * R * 0.9 - R * 0.2 - i * R * 0.22, cz0]); }
        courbe(g, pp, 0.036 * hs, 0.036 * hs, s > 0 ? (o.cAimantD ?? 0x3a7ad8) : (o.cAimantG ?? 0xd8402a), 6);
        const q = pp[4]; boule(g, 0.04 * hs, 0xe8eef4, q[0], q[1] - 0.01, q[2], 1, 0.8, 1);
      }
      lueur(g, 0.03 * hs, o.cAimantLueur ?? 0xfff0b0, 0, cy0 + R * 0.7, cz0, 1, 1, 1, 0.5);
    }
    if (d.includes("collier")) {                                                                                                        // un collier autour du cou, pendentif qui brille doucement
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; boule(g, 0.045 * hs, o.cCollier ?? C.rouge, Math.cos(a) * 0.25 * hs, yT - 0.27 * hs, zT - 0.12 + Math.sin(a) * 0.2 * hs, 1, 1, 1); }
      lueur(g, 0.06 * hs, o.cPendentif ?? 0xffe070, 0, yT - 0.36 * hs, zT - 0.12 + 0.22 * hs, 1, 1, 0.8, 0.5);
    }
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
    if (q === "courte") boule(g, 0.12 * kq, cq, 0, yq - 0.02, zq - 0.04, 1, 1.05, 1.1);                                                 // petite queue ronde
    if (q === "chat") {                                                                                                                // queue de chat : longue, souple, qui se redresse, bout de braise
      const pts = [[0, yq, zq + 0.04], [0, yq - 0.06, zq - 0.28], [0, yq + 0.02, zq - 0.52 * kq], [0, yq + 0.28 * kq, zq - 0.62 * kq], [0, yq + 0.5 * kq, zq - 0.6 * kq]];
      courbe(g, pts, 0.06, 0.04, cq, 7);
      lueur(g, 0.055, o.cBoutQueue ?? 0xff9a3a, pts[4][0], pts[4][1] + 0.03, pts[4][2], 1, 1.4, 1, 0.6);
    }
    if (q === "loutre") {                                                                                                              // queue de loutre : épaisse à la base, qui s'effile
      const pts = [[0, yq - 0.02, zq + 0.04], [0, yq - 0.04, zq - 0.3], [0, yq - 0.08, zq - 0.6], [0, yq - 0.02, zq - 0.9], [0, yq + 0.1, zq - 1.12]];
      for (let i = 0; i < pts.length; i++) boule(g, (0.16 - i * 0.026) * kq, cq, pts[i][0], pts[i][1], pts[i][2], 1, 0.9, 1.7);
      if (o.cBoutQueue) lueur(g, 0.04, o.cBoutQueue, pts[4][0], pts[4][1] + 0.03, pts[4][2] - 0.1, 1, 1, 1.4, 0.6);
    }
    if (q === "plate") {                                                                                                               // queue de castor : pagaie plate à écailles
      lien(g, [0, yq, zq + 0.04], [0, yq - 0.12, zq - 0.28], 0.07, 0.06, cq, 7);
      boule(g, 0.3 * kq, cq, 0, yq - 0.15, zq - 0.55 * kq, 1.15, 0.24, 1.35);
      for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) boule(g, 0.065 * kq, o.cEcailles ?? C.noir, j * 0.14 * kq, yq - 0.145 + 0.005, zq - (0.42 + i * 0.13) * kq, 1.3, 0.35, 1.0);
      if (o.cBoutQueue) lueur(g, 0.05, o.cBoutQueue, 0, yq - 0.14, zq - 0.84 * kq, 1.6, 0.3, 0.9, 0.5);
    }
    if (q === "lapin") boule(g, 0.18 * kq, o.cPompon ?? cq, 0, yq - 0.02, zq - 0.1, 1, 1, 1);                                           // la petite houppe ronde du lapin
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
    // taches des deux côtés, motifs de pelage (un point sur le corps : t le long du corps de -1 à 1, phi autour de lui)
    const surf = (t, phi, s) => {
      const a = 0.5 * W * 1.1, b = 0.5 * H * 1.06, cc = 0.65 * L, r = Math.sqrt(Math.max(0, 1 - t * t));
      const x = s * Math.cos(phi) * a * r, y = yC + Math.sin(phi) * b * r, z = t * cc;
      const nv = new THREE.Vector3(x / (a * a), (y - yC) / (b * b), z / (cc * cc)).normalize();
      return { x, y, z, nv };
    };
    if (d.includes("taches")) {
      const pos = o.posTaches || [[-0.55, 0.5], [-0.3, 0.9], [-0.1, 0.4], [0.15, 0.85], [0.35, 0.45], [0.55, 0.75], [-0.7, 0.9], [0.0, 1.15], [0.62, 0.3]];
      const rr = (o.rTaches ?? 0.055) * (grand ? 1.1 : 1);
      for (const s of COTES) pos.forEach(([t, phi]) => {
        const p = surf(t, phi, s), m = o.tachesLueur ? lueur(g, rr, o.cTaches ?? C.creme, p.x + p.nv.x * rr * 0.4, p.y + p.nv.y * rr * 0.4, p.z + p.nv.z * rr * 0.4, 1, 1, 0.3, 0.4) : boule(g, rr, o.cTaches ?? C.creme, p.x + p.nv.x * rr * 0.4, p.y + p.nv.y * rr * 0.4, p.z + p.nv.z * rr * 0.4, 1, 1, 0.3);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.nv);
      });
    }
    if (d.includes("rayures")) {                                                                                                       // bandes qui descendent du dos sur les flancs, des deux côtés
      const nb = o.nRayures || 5;
      for (const s of COTES) for (let i = 0; i < nb; i++) for (let k = 0; k < 4; k++) {
        const p = surf(-0.7 + i * 1.3 / (nb - 1), 0.25 + k * 0.33, s), m = boule(g, 0.07, o.cRayures ?? C.brun, p.x + p.nv.x * 0.02, p.y + p.nv.y * 0.02, p.z + p.nv.z * 0.02, 1, 1, 0.3);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.nv);
      }
    }
    if (d.includes("braiseCoeur")) lueur(g, 0.11, o.cBraise ?? 0xff8a2a, 0, yC + H * 0.12, L * 0.62, 1.1, 1.3, 0.45, 0.5);                // une braise qui brille doucement sur le poitrail
    if (d.includes("perle")) {                                                                                                         // une perle lumineuse tenue entre les pattes
      lueur(g, 0.11, o.cPerle ?? 0xdff4ff, 0, yC - H * 0.02, L * 0.66, 1, 1, 1, 0.5);
      for (const s of COTES) boule(g, 0.055, cB, s * 0.12, yC - H * 0.04, L * 0.62, 1, 1, 1.1);
    }
    if (d.includes("fagots")) {                                                                                                        // petit tas de rondins sur le dos
      const nb = o.nFagots || 3;
      for (let i = 0; i < nb; i++) {
        const y = yC + H * 0.5 + 0.06 + (i === 2 ? 0.12 : 0), x = i === 2 ? 0 : (i - 0.5) * 0.2, zz = -0.05 + (i === 1 ? 0.04 : 0);
        const m = tube(g, 0.09, 0.09, 0.62, o.cBois ?? 0x8a6038, x, y, zz, Math.PI / 2, 0, 0); m.rotation.set(Math.PI / 2, 0, 0.1 * (i - 1));
        boule(g, 0.075, o.cBoisClair ?? 0xd8b078, x, y, zz + 0.31, 1, 1, 0.2); boule(g, 0.075, o.cBoisClair ?? 0xd8b078, x, y, zz - 0.31, 1, 1, 0.2);
      }
      if (o.cFeuille) { const m = boule(g, 0.08, o.cFeuille, 0.12, yC + H * 0.5 + 0.3, 0.12, 1.6, 0.4, 1); m.rotation.z = -0.4; }
    }
    if (d.includes("mousseDos")) {                                                                                                     // tapis de mousse avec pousses et petites fleurs
      boule(g, 0.4, o.cMousse ?? 0x4a8a3a, 0, yC + H * 0.4, -0.05, W * 0.95, 0.35, 1.0);
      for (let i = 0; i < 4; i++) boule(g, 0.07, o.cMousse2 ?? C.vertClair, (i % 2 ? 1 : -1) * 0.12, yC + H * 0.5 + 0.04, 0.2 - i * 0.2, 1, 0.8, 1);
      for (const [x, z] of [[-0.12, 0.12], [0.14, -0.14], [0.0, -0.36]]) lueur(g, 0.05, o.cFleur ?? 0xf0a0b8, x, yC + H * 0.5 + 0.12, z, 1, 0.8, 1, 0.4);
    }
    if (d.includes("bosseElan")) { boule(g, 0.4, c, 0, yC + H * 0.34, L * 0.28, W * 0.95, 0.9, 1.0); }                                   // la bosse des épaules de l'élan
    if (d.includes("jabotElan")) boule(g, 0.06, o.cJabot ?? c, 0, yT - 0.45 * hs, zT - 0.05, 1, 2.4, 1);                              // la « cloche » : petit pendentif sous la gorge
    if (d.includes("toisonVentre")) boule(g, 0.45, o.cToison ?? c2, 0, yC - H * 0.2, 0, W * 0.92, H * 0.6, L * 1.05);
    // ---- détails du corps du lot 2 ----
    const surfB = (t, phi, s) => { const a = 0.5 * W * 1.05, b = 0.5 * H * 1.04, cc = 0.65 * L, r = Math.sqrt(Math.max(0, 1 - t * t)); return { x: s * Math.cos(phi) * a * r, y: yC + Math.sin(phi) * b * r, z: t * cc }; };
    if (d.includes("rochersDos")) {                                                                                                     // petits rochers sur le dos, mousse
      const nb = f2 ? 6 : 3;
      for (let i = 0; i < nb; i++) {
        const t = -0.55 + i * 1.1 / Math.max(1, nb - 1), p = surfB(t, Math.PI / 2, 1), rr = (0.15 + 0.05 * ((i * 5) % 3)) * (1 + 0.15 * f2);
        const m = boule(g, rr, o.cRochers ?? c, (i % 2 ? 1 : -1) * 0.1, p.y + rr * 0.35, p.z, 1.1, 0.85, 1); m.rotation.y = i * 0.9;
        if (i % 2 === 0) boule(g, rr * 0.55, o.cMousse ?? C.vert, (i % 2 ? 1 : -1) * 0.1, p.y + rr * 0.95, p.z, 1.2, 0.4, 1.2);
      }
    }
    if (d.includes("cristauxDos")) {                                                                                                    // des cristaux qui brillent doucement le long du dos
      const nb = f2 ? 5 : 3, cc = o.cCristal ?? 0xffb050;
      for (let i = 0; i < nb; i++) {
        const t = -0.4 + i * 0.8 / Math.max(1, nb - 1), p = surfB(t, Math.PI / 2, 1), hh = (0.2 + 0.1 * Math.sin(i * 2.1 + 1)) * (1 + 0.3 * f2);
        for (const s of [-1, 1]) { const m = pointe(g, 0.055, hh * (s > 0 ? 1 : 0.7), cc, s * 0.09, p.y + 0.01, p.z + (s > 0 ? 0 : 0.07), 0, -s * 0.3, 0, 5); m.material = matLueur(cc, 0.5); }
      }
    }
    if (d.includes("boueDos")) {                                                                                                        // grosses mottes de terre sur le dos, deux bulles qui brillent
      const nb = f2 ? 6 : 3;
      for (let i = 0; i < nb; i++) { const t = -0.5 + i * 1.0 / Math.max(1, nb - 1), p = surfB(t, Math.PI / 2, 1); boule(g, 0.13 + 0.04 * ((i * 3) % 2), o.cBoue ?? 0x8a6a4a, (i % 2 ? 1 : -1) * 0.11, p.y + 0.03, p.z, 1.1, 0.8, 1.1); }
      for (const [x, tt] of [[-0.14, -0.2], [0.12, 0.15]]) { const p = surfB(tt, Math.PI / 2, 1); lueur(g, 0.05, o.cBulle ?? 0xffd070, x, p.y + 0.14, p.z, 1, 1, 1, 0.5); }
    }
    if (d.includes("laine")) {                                                                                                          // toison en nuages : de gros flocons sur le dos et les flancs
      const nb = f2 ? 15 : 10, k = o.laineK || 1;
      for (let i = 0; i < nb; i++) {
        const t = -0.75 + 1.5 * ((i * 0.618) % 1), phi = 0.2 + 2.7 * ((i * 0.37 + 0.11) % 1), p = surfB(t, phi, i % 2 ? 1 : -1), rr = (0.15 + 0.06 * ((i * 7) % 3)) * k;
        const m = boule(g, rr, i % 4 === 3 ? (o.cLaine2 ?? c) : (o.cLaine ?? c), p.x * 1.02, p.y + rr * 0.15, p.z, 1, 0.95, 1);
        if (i % 5 === 4 && o.cLaineLueur) m.material = matLueur(o.cLaineLueur, 0.32);
      }
    }
    if (d.includes("membrane")) {                                                                                                       // la peau tendue entre les pattes, bord qui brille doucement
      const k = o.membraneK || 1, wide = (0.32 + 0.34 * f2) * k;
      for (const s of COTES) {
        const m = boule(g, 0.5, o.cMembrane ?? c2, s * (W * 0.5 + wide * 0.55), yC - H * 0.14, 0, wide * 1.4, 0.07, L * 1.05); m.rotation.z = -s * (0.12 + 0.1 * f2);
        for (let i = 0; i < 6; i++) { const t = -0.8 + i * 1.6 / 5; lueur(g, 0.05, o.cBord ?? 0xbfeaff, s * (W * 0.5 + wide * 1.05), yC - H * 0.14 - (0.12 + 0.1 * f2) * wide * 0.9, t * L * 0.5, 1, 0.6, 1.2, 0.4); }
      }
    }
    if (d.includes("piquants")) {                                                                                                       // hérisson de cristal : rangées de piquants sur le dos et les flancs, bouts qui brillent
      const k = (o.piquantsK || 1) * (1 + 0.2 * f2), nr = f2 ? 7 : 5;
      for (let i = 0; i < nr; i++) for (const phi of [0.35, 0.8, 1.25, 1.75, 2.2, 2.75]) {
        const t = -0.72 + i * 1.3 / (nr - 1), p = surfB(t, phi, 1), nx = p.x / (0.5 * W), ny = (p.y - yC) / (0.5 * H), len = (0.24 + 0.1 * ((i + Math.round(phi * 3)) % 3)) * k * (phi < 0.5 || phi > 2.6 ? 0.7 : 1);
        const col = (i + Math.round(phi * 4)) % 3 === 0 ? (o.cPiquants2 ?? o.cPiquants ?? c2) : (o.cPiquants ?? c2);
        const m = pic(g, 0.05, len, col, p.x, p.y, p.z, nx * 0.9, ny * 1.0, -0.55, 5);
        if (o.piquantsLueur && (i + Math.round(phi * 4)) % 4 === 0) m.material = matLueur(o.piquantsLueur, 0.45);
      }
    }
    if (d.includes("armure")) {                                                                                                         // bandes articulées d'armure sur le dos, bord clair, une plaque qui brille doucement
      const nb = o.nBandes || (f2 ? 7 : 5);
      for (let i = 0; i < nb; i++) for (const s of COTES) for (let j = 0; j < 6; j++) {
        const t = -0.6 + i * 1.15 / (nb - 1), p = surfB(t, 0.15 + j * 0.27, s), rr = 0.1 + 0.02 * (j % 2);
        const m = boule(g, rr, i % 2 ? (o.cBande2 ?? c2) : (o.cBande ?? c), p.x * 1.04, p.y * 1.01 + 0.01, p.z, 1, 0.9, 1.15);
        if (j === 0 && i === 2 && o.cPlaque) m.material = matLueur(o.cPlaque, 0.5);
      }
      for (const s of COTES) boule(g, 0.2, o.cBande ?? c, s * 0.08, yC + H * 0.5 + 0.0, L * 0.42, 1.2, 0.8, 0.9);
    }
    // ---- détails du corps du lot 3 ----
    if (d.includes("plaques")) {                                                                                                         // plaques d'acier qui se chevauchent sur le dos et les épaules, un rivet qui brille doucement
      const nb = o.nPlaques || (f2 ? 6 : 4);
      for (let i = 0; i < nb; i++) for (const s of COTES) {
        const t = -0.55 + i * 1.0 / Math.max(1, nb - 1), p = surfB(t, 1.0, s);
        const m = boule(g, 0.2, i % 2 ? (o.cPlaques2 ?? o.cPlaques ?? c2) : (o.cPlaques ?? c2), p.x * 1.03, p.y + 0.02, p.z, 1.1, 0.5, 0.85); m.rotation.z = -s * 0.5;
        m.material = new THREE.MeshPhongMaterial({ color: i % 2 ? (o.cPlaques2 ?? o.cPlaques ?? c2) : (o.cPlaques ?? c2), shininess: 70 });
        if (i % 2 === 0) lueur(g, 0.028, o.cRivet ?? 0xffd070, p.x * 1.03 + s * 0.02, p.y + 0.09, p.z, 1, 1, 1, 0.55);
      }
    }
    if (d.includes("eclairs")) {                                                                                                         // un éclair en zigzag sur chaque flanc, doux et brillant
      const nz = f2 ? 6 : 4;
      for (const s of COTES) { const pts = []; for (let i = 0; i <= nz; i++) { const p = surfB(-0.55 + i * 1.0 / nz, i % 2 ? 0.55 : 0.2, s); pts.push([p.x * 1.03, p.y, p.z]); }
        for (let i = 0; i < nz; i++) lien(g, pts[i], pts[i + 1], 0.028 + 0.01 * f2, 0.028 + 0.01 * f2, o.cEclair ?? 0xffe45a, 5).material = matLueur(o.cEclair ?? 0xffe45a, 0.5); }
    }
    if (d.includes("criniereDos")) {                                                                                                     // une crête de poils longs le long de l'échine, bouts qui brillent
      const n = f2 ? 9 : 6;
      for (let i = 0; i < n; i++) { const t = -0.6 + i * 1.25 / (n - 1), p = surfB(t, Math.PI / 2, 1), m = pic(g, 0.09, (0.26 + 0.1 * f2) * (o.poilsK || 1), o.cPoils ?? c2, 0, p.y - 0.02, p.z, 0, 1, -0.45, 5); if (i % 2 === 1 && o.cBoutPoils) lueur(g, 0.035, o.cBoutPoils, 0, p.y + 0.22 + 0.08 * f2, p.z - 0.1, 1, 1.3, 1, 0.5); }
    }
    // ---- tout ce qui n'a pas de nom suit le corps (rien ne reste à l'abandon) ----
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.34 * hs, yT - 0.22 * hs, zT - 0.3 * hs, -0.7);
    g.userData.m = { L, H, W, jambe: J, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, cou };
    return g;
  }
  FORMES.quadAncien = quadAncien;
  ANIM.quadAncien = (o, grand, g) => ANIM.quadrupede(o, grand, g);


  // =====================================================================================================
  // insecteAncien (Codeur 286) : luciole, scarabée, lucane, mante, papillon, phalène, chenille, grillon, abeille, fourmi, libellule
  // six pattes articulées (hanche, genou, pied), ailes fines, antennes courbes, grands yeux, sourire ; o.type choisit l'insecte
  // =====================================================================================================
  function insecteAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const t = o.type, c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.25 * f2, cP = o.cPattes ?? c2, gy = { luciole: 0.38, papillon: 0.4, phalene: 0.4, abeille: 0.34, libellule: 0.42 }[o.type] || 0, lu = o.cLueur ?? 0xfff0a0, AILE = o.cAile ?? 0xeaf6ff;
    const aile = (s, root, len, wid, rz, zoff, col, nom) => {                                                      // une aile : ellipse plate qui part de la racine et se relève
      const m = boule(g, 1, col, s * (root[0] + len * Math.cos(rz)), root[1] + len * Math.sin(rz), root[2] + zoff, len, 0.028, wid);
      m.rotation.z = s * rz; m.userData.p = nom; piv[nom] = [s * root[0], root[1], root[2]]; return m;
    };
    const patte = (rang, s, z, y, l, col, w, dz) => {                                                              // hanche, cuisse, genou, jambe, pied
      const n0 = g.children.length, hip = [s * 0.1, y, z], kn = [s * (0.1 + l * 0.6), y + l * 0.3, z + dz], ft = [s * (0.1 + l * 0.95), 0.03 + gy, z + dz * 1.5];
      lien(g, hip, kn, 0.035 * w, 0.028 * w, col, 5); boule(g, 0.04 * w, col, kn[0], kn[1], kn[2]);
      lien(g, kn, ft, 0.028 * w, 0.016 * w, col, 5); boule(g, 0.032 * w, col, ft[0], ft[1] + 0.01, ft[2] + 0.02, 1, 0.6, 1.5);
      const nom = "patte" + rang + (s > 0 ? "G" : "D"); marq(g, n0, nom); piv[nom] = hip;
    };
    const pattes = (y, zs, l, col, w = 1) => {
      const zz = zs.slice().sort((a, b) => b - a);
      zz.forEach((z, k) => { const rang = k === 0 ? "Av" : k === zz.length - 1 ? "Ar" : "Mi", dz = zz.length === 1 ? 0 : 0.14 * (1 - 2 * k / (zz.length - 1)); for (const s of COTES) patte(rang, s, z, y, l, col, w, dz); });
    };
    const antennes = (y, z, len, col, bout, forme) => {
      for (const s of COTES) {
        courbe(g, [[s * 0.06, y, z], [s * 0.14, y + len * 0.7, z + len * 0.35], [s * 0.27, y + len, z + len * 0.85]], 0.017, 0.009, col, 4);
        if (bout) lueur(g, 0.035, bout, s * 0.27, y + len + 0.01, z + len * 0.88, 1, 1, 1, 0.5);
      }
    };
    const sourire = (y, z, w) => courbe(g, [[-w, y, z], [0, y - 0.03, z + 0.02], [w, y, z]], 0.011, 0.011, 0x3a2420, 4);
    let n0 = g.children.length;
    if (t === "luciole") {
      boule(g, 0.19, c2, 0, 0.98, 0.52, 1, 0.95, 0.95);                                                              // la tête ronde
      for (const s of COTES) boule(g, 0.075, 0xf5a090, s * 0.13, 0.9, 0.62, 1, 0.7, 0.5);
      yeux(g, 0.095, 1.02, 0.66, 0.065, true); sourire(0.9, 0.7, 0.07);
      antennes(1.1, 0.5, 0.3, c2, lu);
      if (grand) for (let i = 0; i < 3; i++) pic(g, 0.04, 0.2, c, (i - 1) * 0.07, 1.14, 0.46 - Math.abs(i - 1) * 0.04, (i - 1) * 0.3, 1, -0.4, 4).material = matLueur(c, 0.5);
      marq(g, n0, "tete"); piv.tete = [0, 0.95, 0.45];
      boule(g, 0.22, o.cThorax ?? 0xe8703a, 0, 0.95, 0.2, 1, 0.9, 1.1);
      for (const s of COTES) {                                                                                       // les étuis sombres au bord clair
        boule(g, 0.3, c2, s * 0.13, 0.97, -0.12, 0.6, 0.45, 1.5);
        lueur(g, 0.025, c, s * 0.27, 0.93, -0.12, 1, 1, 7, 0.4);
        if (grand) for (let i = 0; i < 2; i++) lueur(g, 0.045, c, s * 0.3, 0.9, 0.05 - i * 0.3, 1, 1, 1, 0.5);
        aile(s, [0.12, 1.08, 0.05], 0.45 * K, 0.22 * K, 0.45, -0.1, AILE, "aile" + (s > 0 ? "G" : "D"));
      }
      lueur(g, 0.3, c, 0, 0.8, -0.5 - 0.05 * f2, 1.0, 0.9, 1.3 + 0.35 * f2, 0.7);                                       // la lanterne
      for (let i = 0; i < 3; i++) boule(g, 0.3, c2, 0, 0.8, -0.36 - i * 0.18 - 0.03 * f2 * i, 1.03, 0.93, 0.1);
      pattes(0.78, [0.3, 0.15, 0.0], 0.4, c2);
    } else if (t === "scarabee" || t === "lucane") {
      const yb = 0.52, lu2 = t === "lucane";
      boule(g, 0.55, c, 0, yb, -0.1, 0.95, 0.7, 1.1, true);                                                          // le dôme luisant
      for (const s of COTES) for (const xs of [0.16, 0.33]) for (let i = 0; i < 4; i++) {                              // les stries des élytres
        const z = 0.25 - i * 0.2, y = yb + 0.385 * Math.sqrt(Math.max(0.02, 1 - (xs / 0.52) ** 2 - ((z + 0.1) / 0.6) ** 2));
        boule(g, 0.03, o.cStries ?? c2, s * xs, y + 0.005, z, 1, 1, 2.4);
      }
      tube(g, 0.008, 0.008, 1.0, C.noir, 0, yb + 0.385, -0.1, Math.PI / 2);
      boule(g, 0.25, o.cThorax ?? c2, 0, 0.55, 0.5, 1.15, 0.7, 0.8);
      n0 = g.children.length;
      boule(g, 0.2, c2, 0, 0.5, 0.76, 1.15, 0.8, 0.85);
      yeux(g, 0.12, 0.56, 0.88, 0.055, true); sourire(0.43, 0.93, 0.06);
      for (const s of COTES) { lien(g, [s * 0.08, 0.6, 0.88], [s * 0.12, 0.74, 1.0], 0.012, 0.01, C.noir, 4); boule(g, 0.04, C.noir, s * 0.13, 0.76, 1.02, 1, 1, 1.5); }
      if (!lu2) {                                                                                                    // la corne du scarabée
        pic(g, 0.075 * K, 0.3 * K, c2, 0, 0.66, 0.9, 0, 0.8, 0.6, 7);
        if (grand) for (const s of COTES) pic(g, 0.045, 0.2, c2, s * 0.1, 0.56, 0.92, s * 0.5, 0.8, 0.6, 5);
        lueur(g, 0.035, lu, 0, 0.66 + 0.3 * K * 0.8, 0.9 + 0.3 * K * 0.6, 1, 1.2, 1, 0.55);
      } else for (const s of COTES) {                                                                                // les grandes mandibules du lucane
        const L2 = 1 + 0.5 * f2, p0 = [s * 0.12, 0.5, 0.88], p1 = [s * 0.3, 0.52, 0.88 + 0.35 * L2], p2 = [s * 0.2, 0.55, 0.88 + 0.8 * L2];
        courbe(g, [p0, p1, p2], 0.07, 0.03, c2, 6);
        pic(g, 0.04, 0.15, c2, p1[0], p1[1], p1[2], -s * 0.8, 0.1, 0.5, 4);
        if (grand) pic(g, 0.04, 0.2, c2, p1[0], p1[1], p1[2] - 0.1, s * 0.8, 0.3, 0.3, 4);
        lueur(g, 0.035, o.cBoutMandibule ?? 0xbfe8ff, p2[0], p2[1], p2[2] + 0.02, 1, 1, 1.3, 0.55);
      }
      marq(g, n0, "tete"); piv.tete = [0, 0.5, 0.6];
      lueur(g, 0.07 * K, lu, 0, yb + 0.385 * 1.0 + 0.02, -0.05, 1, 0.6, 1, 0.6);                                       // une petite gemme sur le dos
      if (grand) for (const s of COTES) lueur(g, 0.045, lu, s * 0.22, yb + 0.3, -0.3, 1, 0.7, 1, 0.5);
      for (const s of COTES) aile(s, [0.3, 0.78, -0.5], 0.35 * K, 0.14, 0.3, -0.1, AILE, "aile" + (s > 0 ? "G" : "D"));
      pattes(0.42, [0.45, 0.1, -0.3], 0.5, c2, 1.25);
    } else if (t === "mante") {
      boule(g, 0.2, c, 0, 0.58, -0.42, 0.8, 0.8, 2.4);
      lien(g, [0, 0.62, -0.15], [0, 1.12, 0.3], 0.1, 0.075, c, 7);
      boule(g, 0.09, c2, 0, 1.1, 0.28, 1.1, 0.7, 1);
      n0 = g.children.length;
      boule(g, 0.15, c2, 0, 1.27, 0.42, 1.35, 0.9, 0.95); pointe(g, 0.1, 0.13, c2, 0, 1.14, 0.5, Math.PI, 0, 0, 5);
      yeux(g, 0.15, 1.3, 0.54, 0.075, true); sourire(1.2, 0.58, 0.07);
      antennes(1.38, 0.4, 0.35, c, grand ? lu : null);
      if (grand) { pic(g, 0.05, 0.22, c2, 0, 1.4, 0.4, 0, 1, -0.3, 5); lueur(g, 0.045, o.cBoutMandibule ?? 0xbfe8ff, 0, 1.43, 0.55, 1, 1, 0.8, 0.6); }
      marq(g, n0, "tete"); piv.tete = [0, 1.2, 0.35];
      for (const s of COTES) {                                                                                       // les bras-ravisseurs : épaule, coude, avant-bras à épines
        n0 = g.children.length;
        const sh = [s * 0.1, 1.08, 0.3], el = [s * 0.2, 0.92, 0.64 + 0.04 * f2], ha = [s * 0.17, 1.12 + 0.05 * f2, 0.86 + 0.08 * f2];
        lien(g, sh, el, 0.055, 0.045, c2, 6); boule(g, 0.055, c2, el[0], el[1], el[2]); lien(g, el, ha, 0.045, 0.03, c2, 6);
        for (let k = 0; k < 3; k++) { const u = 0.2 + 0.28 * k; pic(g, 0.016, 0.09 + 0.03 * f2, C.grisFonce, el[0] + (ha[0] - el[0]) * u, el[1] + (ha[1] - el[1]) * u, el[2] + (ha[2] - el[2]) * u, 0, -1, 0.15, 4); }
        lueur(g, 0.035, o.cLame ?? 0xbfe8ff, ha[0], ha[1] + 0.03, ha[2] + 0.02, 1, 1, 1.4 + 0.6 * f2, 0.55);
        marq(g, n0, "bras" + (s > 0 ? "G" : "D")); piv["bras" + (s > 0 ? "G" : "D")] = sh;
        const m = boule(g, 1, AILE, s * 0.13, 0.9, -0.6, 0.15 * K, 0.025, 0.8 * K); m.rotation.z = s * 0.14; m.userData.p = "aile" + (s > 0 ? "G" : "D"); piv["aile" + (s > 0 ? "G" : "D")] = [s * 0.06, 0.85, -0.2];
        if (grand) lueur(g, 0.03, o.cLame ?? 0xbfe8ff, s * 0.16, 0.92, -1.35, 1, 1, 1.6, 0.4);
      }
      pattes(0.6, [-0.05, -0.38], 0.62, c, 0.9);
    } else if (t === "papillon" || t === "phalene") {
      const ph = t === "phalene", c3 = o.c3 ?? c;
      boule(g, 0.13, c2, 0, 0.9, -0.05, 0.9, 0.9, 3.2);
      boule(g, 0.15, o.cFourrure ?? C.creme, 0, 0.95, 0.4, 1.1, 1, 1);
      if (grand) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 5 - Math.PI / 2; pic(g, 0.04, 0.12, o.cFourrure ?? C.creme, Math.sin(a) * 0.12, 0.93 + Math.cos(a) * 0.08, 0.55, Math.sin(a), 0.2, 0.5, 4); }
      n0 = g.children.length;
      boule(g, 0.12, c2, 0, 0.98, 0.62); yeux(g, 0.07, 1.0, 0.72, 0.045, true); sourire(0.92, 0.74, 0.04);
      for (const s of COTES) {                                                                                       // les antennes : massue (papillon) ou plume (phalène)
        courbe(g, [[s * 0.05, 1.06, 0.66], [s * 0.1, 1.28, 0.78], [s * 0.2, 1.42, 0.9]], 0.014, 0.008, C.noir, 4);
        if (!ph) boule(g, 0.035, C.noir, s * 0.2, 1.43, 0.91); else for (let i = 0; i < 3; i++) { pic(g, 0.012, 0.1, c2, s * (0.08 + 0.05 * i), 1.2 + 0.07 * i, 0.74 + 0.05 * i, s * 0.8, 0.4, 0.2, 3); pic(g, 0.012, 0.08, c2, s * (0.08 + 0.05 * i), 1.2 + 0.07 * i, 0.74 + 0.05 * i, -s * 0.2, 0.5, 0.4, 3); }
      }
      marq(g, n0, "tete"); piv.tete = [0, 0.95, 0.5];
      for (const s of COTES) {
        const nm = "aile" + (s > 0 ? "G" : "D"), n1 = g.children.length;
        const wl = 0.62 * K, rz = 0.4, root = [0.1, 1.0, 0.35];
        aile(s, root, wl, 0.5 * K, rz, -0.25, c, nm);                                                                   // l'aile de devant
        aile(s, [0.1, 0.95, 0.15], 0.46 * K, 0.4 * K, 0.25, -0.5, c3, nm);                                              // l'aile de derrière
        const wp = (u, v, zz = -0.25) => [s * (0.1 + wl * Math.cos(rz) * (1 + u)) , 1.0 + wl * Math.sin(rz) * (1 + u) + 0.035, 0.35 + zz + v];
        if (!ph) {                                                                                                   // un flocon qui brille doucement sur l'aile
          const ctr = wp(0.1, 0.05);
          lueur(g, 0.045, o.points ?? lu, ctr[0], ctr[1], ctr[2], 1, 0.5, 1, 0.55).userData.p = nm;
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, r = 0.15 * K; lueur(g, 0.028, o.points ?? lu, ctr[0] + r * Math.cos(a) * s * Math.cos(rz), ctr[1] + r * Math.cos(a) * Math.sin(rz), ctr[2] + r * Math.sin(a), 1, 0.5, 1, 0.5).userData.p = nm; }
        } else for (const [u, v, rr] of [[0.15, 0.1, 0.11], [-0.2, -0.15, 0.07]]) {                               // les « yeux » de l'aile de la phalène
          const q = wp(u, v); boule(g, rr * K, o.cOeil ?? C.noir, q[0], q[1], q[2], 1, 0.4, 1).userData.p = nm; const q2 = wp(u, v); lueur(g, rr * 0.6 * K, o.points ?? lu, q2[0], q2[1] + 0.012, q2[2], 1, 0.4, 1, 0.5).userData.p = nm;
        }
        for (const k of [-0.7, 0, 0.7]) { const q = wp(0.75, 0.3 * k); boule(g, 0.045 * K, o.cBord ?? c3, q[0], q[1], q[2], 1, 0.5, 1).userData.p = nm; }   // les points du bord
        if (grand) { pic(g, 0.06, 0.34, c3, s * 0.45, 0.93, -0.3, s * 0.3, -0.3, -1, 5).userData.p = nm; }            // la queue de l'aile de derrière
        piv[nm] = [s * root[0], root[1], root[2]];
      }
      pattes(0.82, [0.5, 0.35, 0.2], 0.3, c2, 0.8);
    } else if (t === "chenille") {
      for (let i = 0; i < 7; i++) {
        n0 = g.children.length;
        const z = 0.7 - i * 0.24, y = 0.25 + (i === 0 ? 0.1 : 0);
        boule(g, 0.22 * (i === 0 ? 1.08 : 1 - 0.02 * i), i % 2 ? c : c2, 0, y, z);
        if (i > 0) pic(g, 0.04, 0.12 + 0.03 * f2, i % 2 ? c2 : c, 0, y + 0.18, z, 0, 1, 0.1, 4);
        if (i === 2 || i === 4) lueur(g, 0.06, lu, 0, y + 0.19, z, 1.2, 0.5, 1.2, 0.5);                                // deux petites lueurs sur le dos
        for (const s of COTES) { lien(g, [s * 0.1, 0.17, z], [s * 0.16, 0.05, z + 0.02], 0.04, 0.03, C.noir, 4); boule(g, 0.04, C.noir, s * 0.16, 0.045, z + 0.03, 1, 0.7, 1.3); }
        if (i === 0) {                                                                                               // la tête : grands yeux, joues, sourire, antennes
          yeux(g, 0.1, 0.5, 0.88, 0.06, true); sourire(0.4, 0.9, 0.07);
          for (const s of COTES) { boule(g, 0.06, 0xf5a090, s * 0.15, 0.4, 0.84, 1, 0.7, 0.5); courbe(g, [[s * 0.07, 0.62, 0.74], [s * 0.1, 0.76, 0.8], [s * 0.15, 0.82, 0.88]], 0.014, 0.01, C.noir, 4); boule(g, 0.03, lu, s * 0.15, 0.83, 0.89).material = matLueur(lu, 0.45); }
        }
        marq(g, n0, "seg" + i); piv["seg" + i] = [0, 0.25, z];
      }
    } else if (t === "grillon") {
      boule(g, 0.28, c, 0, 0.55, -0.1, 0.85, 0.75, 2.0);
      for (let i = 0; i < 3; i++) boule(g, 0.28, o.cBandes ?? c2, 0, 0.55, -0.25 - i * 0.2, 0.9, 0.8, 0.1);
      n0 = g.children.length;
      boule(g, 0.24, c2, 0, 0.62, 0.55); yeux(g, 0.12, 0.68, 0.72, 0.07, true); sourire(0.55, 0.76, 0.07);
      for (const s of COTES) courbe(g, [[s * 0.08, 0.8, 0.6], [s * 0.2, 1.1, 0.85], [s * 0.38, 1.22, 1.25], [s * 0.55, 1.1, 1.6]], 0.016, 0.007, c2, 4);
      marq(g, n0, "tete"); piv.tete = [0, 0.6, 0.45];
      for (const s of COTES) {
        const nm = "aile" + (s > 0 ? "G" : "D");
        const m = boule(g, 1, c2, s * 0.13, 0.84, -0.22, 0.14 * K, 0.04, 0.55 * K); m.rotation.z = s * 0.1; m.userData.p = nm;
        for (let i = 0; i < 3; i++) lueur(g, 0.04, o.cEtincelle ?? 0xff9a3a, s * 0.14, 0.88, -0.05 - i * 0.2 * K, 1, 0.5, 1.2, 0.5).userData.p = nm;   // les étincelles du crépitement
        piv[nm] = [s * 0.05, 0.8, 0.05];
        if (grand) pic(g, 0.045, 0.2, c, s * 0.08, 0.7, 0.38, s * 0.4, 1, 0.1, 4);
        for (const [rr, z0] of [["Av", 0.4], ["Mi", 0.2]]) patte(rr, s, z0, 0.5, 0.4, c2, 1, rr === "Av" ? 0.12 : -0.1);
        n0 = g.children.length;                                                                                       // la grande patte arrière qui saute : cuisse épaisse, genou haut, tibia à épines
        const hip = [s * 0.15, 0.55, -0.3], kn = [s * 0.34, 0.8 + 0.06 * f2, -0.62], ft = [s * 0.46, 0.03, -0.95 - 0.1 * f2];
        lien(g, hip, kn, 0.085 * K, 0.06, c, 7); boule(g, 0.07, c, kn[0], kn[1], kn[2]); lien(g, kn, ft, 0.04, 0.02, c2, 6);
        for (let k = 0; k < 3; k++) pic(g, 0.012, 0.07, C.noir, kn[0] + (ft[0] - kn[0]) * (0.3 + 0.2 * k) , kn[1] + (ft[1] - kn[1]) * (0.3 + 0.2 * k), kn[2] + (ft[2] - kn[2]) * (0.3 + 0.2 * k), s, 0.2, 0, 3);
        boule(g, 0.04, c2, ft[0], ft[1] + 0.01, ft[2] + 0.04, 1, 0.6, 1.8);
        marq(g, n0, "patteAr" + (s > 0 ? "G" : "D")); piv["patteAr" + (s > 0 ? "G" : "D")] = hip;
      }
      for (const s of COTES) { pointe(g, 0.025, 0.25, C.noir, s * 0.07, 0.5, -0.72, -Math.PI / 2, 0, s * 0.15, 4); }
    } else if (t === "abeille") {
      boule(g, 0.38, c, 0, 0.9, -0.28, 0.9, 0.85, 1.25);
      for (const dz of [0.3, 0.08, -0.14]) { const r = 0.38 * Math.sqrt(1 - (dz / 0.475) ** 2); boule(g, r, o.cBandes ?? C.noir, 0, 0.9, -0.28 + dz, 0.92, 0.87, 0.16); }
      pointe(g, 0.05, 0.2, C.noir, 0, 0.88, -0.84, -Math.PI / 2);
      boule(g, 0.27, o.cDuvet ?? C.or, 0, 0.95, 0.3, 0.9, 0.85, 0.9);
      if (grand) for (let i = 0; i < 7; i++) { const a = i * Math.PI / 6 - Math.PI / 2; pic(g, 0.05, 0.15, o.cDuvet ?? C.or, Math.sin(a) * 0.2, 0.95 + Math.cos(a) * 0.14, 0.5, Math.sin(a), 0.3, 0.6, 4); }
      n0 = g.children.length;
      boule(g, 0.22, c2, 0, 1.0, 0.62); yeux(g, 0.12, 1.04, 0.76, 0.075, true); sourire(0.93, 0.82, 0.07);
      antennes(1.12, 0.62, 0.32, c2);
      if (grand) for (let i = 0; i < 3; i++) lueur(g, 0.05, lu, (i - 1) * 0.08, 1.2, 0.52, 1, 1.5, 1, 0.5);
      marq(g, n0, "tete"); piv.tete = [0, 0.98, 0.55];
      for (const s of COTES) {
        const nm = "aile" + (s > 0 ? "G" : "D");
        aile(s, [0.12, 1.15, 0.2], 0.48 * K, 0.2, 0.7, -0.05, AILE, nm); aile(s, [0.12, 1.12, 0.1], 0.34 * K, 0.14, 0.5, -0.2, AILE, nm);
      }
      pattes(0.72, [0.4, 0.22, 0.05], 0.5, c2);
      for (const s of COTES) { n0 = g.children.length; lueur(g, 0.09 * K, o.cPollen ?? 0xffb040, s * 0.42, 0.52, -0.01, 1, 1, 1.2, 0.5); marq(g, n0, "patteAr" + (s > 0 ? "G" : "D")); }
    } else if (t === "fourmi") {
      boule(g, 0.3, c, 0, 0.58, -0.55, 1, 0.9, 1.3);
      boule(g, 0.09, c2, 0, 0.56, -0.24);
      boule(g, 0.18, c, 0, 0.6, 0.0, 1, 1, 1.5);
      lueur(g, 0.08, lu, 0, 0.9, -0.5, 1, 0.8, 1, 0.55);                                                              // un petit grain doré porté sur le dos
      if (grand) {                                                                                                   // la cuirasse et les piquants du soldat
        boule(g, 0.33, c2, 0, 0.6, -0.55, 1.05, 0.95, 1.35);
        for (let i = 0; i < 3; i++) pic(g, 0.045, 0.2, c2, 0, 0.74 + (i === 1 ? 0.03 : 0), -0.1 + i * 0.1, 0, 1, 0.3, 4);
      }
      n0 = g.children.length;
      boule(g, 0.25 * (1 + 0.1 * f2), c, 0, 0.66, 0.5, 1, 0.95, 1);
      yeux(g, 0.14, 0.72, 0.68, 0.06, true); sourire(0.58, 0.74, 0.06);
      for (const s of COTES) {
        pointe(g, 0.04, 0.2 + 0.08 * f2, c2, s * 0.08, 0.55, 0.76, Math.PI / 2, 0, s * 0.4);                           // les mandibules
        lien(g, [s * 0.1, 0.8, 0.58], [s * 0.2, 1.0, 0.76], 0.02, 0.017, c, 4);
        lien(g, [s * 0.2, 1.0, 0.76], [s * 0.36, 1.02, 1.04], 0.017, 0.012, c, 4); boule(g, 0.026, c2, s * 0.37, 1.02, 1.06);
      }
      marq(g, n0, "tete"); piv.tete = [0, 0.6, 0.35];
      pattes(0.5, [0.1, 0.0, -0.1], 0.7, c, 0.9);
    } else if (t === "libellule") {
      const nA = 8 + 2 * f2;
      for (let i = 0; i < nA; i++) boule(g, 0.1 - i * 0.003, i < 2 || i % 3 === 2 ? c2 : c, 0, 0.82, 0.4 - i * 0.18, 1, 1, 1.35);
      for (const s of COTES) pointe(g, 0.025, 0.14, C.noir, s * 0.04, 0.82, 0.4 - nA * 0.18 - 0.05, -Math.PI / 2, 0, s * 0.3, 4);
      boule(g, 0.22, c2, 0, 0.88, 0.65, 1, 1, 1.15);
      for (const s of COTES) {
        const nm = "aile" + (s > 0 ? "G" : "D");
        aile(s, [0.12, 1.0, 0.7], 0.78 * K, 0.17, 0.1, -0.12, AILE, nm); aile(s, [0.12, 1.0, 0.5], 0.72 * K, 0.17, 0.1, 0.05 - 0.2, AILE, nm);
        for (let i = 0; i < 2; i++) boule(g, 0.014, c2, s * (0.4 + 0.3 * i) * K, 1.03, 0.6 - 0.15 * i, 1, 1, 5).userData.p = nm;                                         // les nervures
        lueur(g, 0.04, c, s * (0.12 + 0.78 * K * 1.85), 1.0 + 0.78 * K * 0.18 + 0.03, 0.58, 1, 0.6, 1.8, 0.5).userData.p = nm;                                       // la tache brillante du bout de l'aile
      }
      n0 = g.children.length;
      boule(g, 0.19, c, 0, 0.93, 0.92); yeux(g, 0.13, 0.98, 1.02, 0.095, true); sourire(0.86, 1.06, 0.07);
      if (grand) pic(g, 0.05, 0.2, c2, 0, 1.08, 0.88, 0, 1, 0.2, 5).material = matLueur(c, 0.45);
      marq(g, n0, "tete"); piv.tete = [0, 0.9, 0.8];
      pattes(0.74, [0.7, 0.6, 0.5], 0.3, C.noir, 0.8);
    }
    if (gy) { for (const m of g.children) m.position.y -= gy; for (const k in piv) piv[k] = [piv[k][0], piv[k][1] - gy, piv[k][2]]; }
    g.userData.piv = piv; g.userData.type = t;
    return g;
  }
  FORMES.insecteAncien = insecteAncien;
  ANIM.insecteAncien = (o, grand, g) => {
    const t = o.type, piv = g.userData.piv || {}, vite = { papillon: 8, phalene: 8, abeille: 45, libellule: 30, luciole: 14, grillon: 20, scarabee: 20, lucane: 20, mante: 16, fourmi: 12 }[t] || 12;
    const amp = { scarabee: 0.25, lucane: 0.25, grillon: 0.4, papillon: 0.75, phalene: 0.75 }[t] || 0.6;
    return { mode: t === "chenille" ? "serpent" : "insecte", p: piv, vol: { amp, pend: false, vite }, c: () => null };
  };


  // =====================================================================================================
  // poissonAncien (Codeur 286) : poisson fusiforme ou globe, têtard ; nageoires pectorales qui battent, queue en deux lobes, écailles des deux côtés
  // =====================================================================================================
  function poissonAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, cN = o.cNageoires ?? c2, f2 = grand ? 1 : 0, d = o.fx || [], y0 = 0.8;
    const tet = o.forme === "tetard", globe = o.forme === "globe";
    const Lg = tet ? 0.95 : globe ? 1.0 : 1.5, Hg = tet ? 0.9 : globe ? 0.95 : 0.8, Wg = tet ? 0.95 : globe ? 0.9 : 0.62, yb = tet ? 0.6 : y0, zF = 0.55 * Lg;
    boule(g, 0.55, c, 0, yb, 0, Wg, Hg, Lg);
    boule(g, 0.5, c2, 0, yb - 0.18 * Hg, 0.08, Wg * 0.82, Hg * 0.6, Lg * 0.9);
    const surf = (z) => 0.55 * Math.sqrt(Math.max(0.02, 1 - (z / zF) ** 2));
    // ---- la tête : grands yeux, bouche souriante, joues ----
    let n0 = g.children.length;
    if (o.visage) yeuxVisage(g, 0.4 * Wg, yb + 0.15, 0.4 * Lg, 0.115, 0.62, o, c); else yeux(g, 0.4 * Wg, yb + 0.14, 0.4 * Lg, 0.075, true);
    for (const s of COTES) boule(g, 0.07, o.cJoues ?? 0xf5a0a8, s * 0.36 * Wg, yb - 0.08, 0.44 * Lg, 1, 0.7, 0.5);
    if (o.visage) courbe(g, [[-0.17, yb - 0.07, zF - 0.1], [-0.08, yb - 0.135, zF - 0.015], [0.08, yb - 0.135, zF - 0.015], [0.17, yb - 0.07, zF - 0.1]], 0.017, 0.017, 0x3a2420, 4);   // Codeur 369 : grand sourire
    else courbe(g, [[-0.1, yb - 0.1, zF - 0.03], [0, yb - 0.13, zF], [0.1, yb - 0.1, zF - 0.03]], 0.013, 0.013, 0x3a2420, 4);
    boule(g, 0.05, o.cLevres ?? c2, 0, yb - 0.05, zF - 0.02, 1.4, 0.8, 0.8);
    marq(g, n0, "tete"); piv.tete = [0, yb, 0.3 * Lg];
    // ---- la queue : tige, deux lobes (têtard : une longue queue de feuille ondulée) ----
    n0 = g.children.length;
    if (tet) {
      const pts = []; for (let i = 0; i <= 6; i++) pts.push([0, yb + 0.02 * Math.sin(i), -0.45 - i * 0.14]);
      courbe(g, pts, 0.17, 0.05, c, 6);
      for (let i = 0; i < 5; i++) { boule(g, 0.2 - i * 0.025, cN, 0, yb + 0.17 - i * 0.015, -0.6 - i * 0.14, 0.12, 1.1, 1.0); boule(g, 0.14 - i * 0.02, cN, 0, yb - 0.15, -0.6 - i * 0.14, 0.12, 0.9, 1.0); }
      lueur(g, 0.04, o.cLueur ?? 0xbfe8ff, 0, yb, -1.4, 1, 1, 1.3, 0.55);
      piv.queue = [0, yb, -0.45];
    } else {
      const zt = -0.5 * Lg, ex = f2 ? 1 : 0;
      lien(g, [0, yb, zt + 0.05], [0, yb, zt - 0.3], 0.15 * Wg + 0.05, 0.06, c, 7);
      for (const sy of COTES) boule(g, 0.3, cN, 0, yb + sy * 0.2, zt - 0.5 - 0.05 * ex, 0.1, 0.95, 1.0).rotation.x = sy * 0.5;
      boule(g, 0.1, cN, 0, yb, zt - 0.4, 0.2, 1, 1);
      if (d.includes("voiles")) for (let i = 0; i < 3; i++) for (const sy of COTES) boule(g, 0.2 - i * 0.03, cN, 0, yb + sy * (0.3 + i * 0.05), zt - 0.8 - i * 0.18, 0.08, 1.0, 1.2).rotation.x = sy * (0.6 + i * 0.1);   // les voiles de la queue
      lueur(g, 0.04, o.cLueur ?? 0xbfe8ff, 0, yb + 0.44, zt - 0.62, 1, 1, 1.4, 0.55); lueur(g, 0.04, o.cLueur ?? 0xbfe8ff, 0, yb - 0.44, zt - 0.62, 1, 1, 1.4, 0.55);
      piv.queue = [0, yb, zt];
    }
    marq(g, n0, "queue");
    // ---- les nageoires de côté ----
    const nomN = o.ailes ? "aile" : "nageoire";
    for (const s of COTES) {
      n0 = g.children.length; const nm = nomN + (s > 0 ? "G" : "D"), kk = o.ailes ? 1.5 + 0.3 * f2 : 1;
      const rx = s * (0.34 * Wg + 0.1), ry = yb - 0.08;
      lien(g, [s * 0.3 * Wg, ry, 0.12], [rx, ry - 0.02, 0.1], 0.07, 0.06, c, 6);
      const m = boule(g, 1, cN, s * (rx + 0.2 * kk), ry - 0.03, 0.05, 0.22 * kk, 0.04, 0.2 * kk); m.rotation.z = -s * 0.35;
      for (let i = 0; i < (o.ailes ? 3 : 0); i++) pic(g, 0.03, 0.18 * kk, cN, s * (rx + 0.3 * kk), ry - 0.06, -0.05 + i * 0.1 - 0.05, s * 1, -0.2, -0.3 + i * 0.3, 4);
      marq(g, n0, nm); piv[nm] = [s * 0.3 * Wg, ry, 0.12];
    }
    // ---- la nageoire du dos : éventail de piquants doux, un bout qui brille ----
    if (!tet) {
      const nn = globe ? 3 : 4 + 2 * f2;
      for (let i = 0; i < nn; i++) { const z = (0.35 - i * 0.2) * Lg * (globe ? 0.8 : 1), y = yb + 0.55 * Hg * Math.sqrt(Math.max(0.02, 1 - (z / zF) ** 2)); const m = pic(g, 0.06, (0.26 - Math.abs(i - 1) * 0.03) * (1 + 0.3 * f2), cN, 0, y - 0.03, z, 0, 1, -0.5, 4); if (i === 1) lueur(g, 0.03, o.cLueur ?? 0xbfe8ff, 0, y + 0.22, z - 0.12, 1, 1.2, 1, 0.55); }
    } else for (const s of COTES) for (let i = 0; i < 3; i++) { pic(g, 0.03, 0.18 + 0.06 * f2, cN, s * 0.3, yb + 0.1 - 0.06 * i, 0.3, s * 1.0, 0.4 - 0.25 * i, 0.3, 4); lueur(g, 0.025, o.cLueur ?? 0xbfe8ff, s * (0.3 + 0.18), yb + 0.17 - 0.06 * i, 0.35, 1, 1, 1, 0.5); }   // les branchies en plumes du têtard
    // ---- les écailles ou les bulles du flanc, des deux côtés ----
    const nE = globe ? 5 : 6;
    for (const s of COTES) for (let i = 0; i < nE; i++) {
      const z = (0.28 - i * 0.14) * Lg * (globe ? 1.0 : 1.1), r = surf(z) * (globe ? Wg : Wg), y = yb + 0.05 + 0.1 * Math.sin(i * 1.7);
      if (tet && i > 3) continue;
      const m = boule(g, 0.06, o.cEcailles ?? C.blanc, s * r * 0.98, y, z, 0.5, 1.0, 1.0);
      if (i % 3 === 1) m.material = matLueur(o.cEcailles ?? C.blanc, 0.3);
    }
    if (d.includes("bulles")) for (let i = 0; i < 3; i++) lueur(g, 0.05 - i * 0.01, o.cBulle ?? 0xdff4ff, 0.06 - i * 0.04, yb + 0.58 * Hg + 0.12 + i * 0.12, 0.2 - i * 0.05, 1, 1, 1, 0.45);
    g.userData.piv = piv; g.userData.m = { yb };
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yb, zF - 0.1, 0.3, yb, zF - 0.2, -0.3);
    return g;
  }
  FORMES.poissonAncien = poissonAncien;
  ANIM.poissonAncien = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv || {}, vol: o.ailes ? { amp: 0.5, pend: false, vite: 10 } : undefined, c() { return null; } });

  // =====================================================================================================
  // anguilleAncien : corps en anneaux qui ondulent (8 ou 11), tête souriante à moustaches, nageoire dorsale, motifs sur les flancs
  // =====================================================================================================
  function anguilleAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, n = grand ? 11 : 8, d = o.fx || [], cN = o.cNageoires ?? c2;
    const rad = (i) => (0.22 - i * 0.008 - (i > n - 3 ? 0.04 * (i - n + 3) : 0)) * (1 + 0.1 * f2);
    for (let i = 0; i < n; i++) {
      const n0 = g.children.length, x = Math.sin(i * 0.8) * 0.28, z = 0.9 - i * 0.28, y = 0.35, r = rad(i);
      boule(g, r, i % 2 && o.cAnneaux ? o.cAnneaux : c, x, y, z, 1, 1, 1.3);
      if (i < n - 1) lien(g, [x, y, z], [Math.sin((i + 1) * 0.8) * 0.28, y, z - 0.28], r * 0.95, rad(i + 1) * 0.95, i % 2 && o.cAnneaux ? c : c, 8);
      boule(g, r * 0.8, c2, x, y - r * 0.4, z + 0.02, 1, 0.7, 1.2);
      pic(g, 0.04, 0.12 + 0.04 * f2, cN, x, y + r * 0.9, z, 0, 1, -0.4, 4);
      for (const s of COTES) { if (i % 2 === 1 && d.includes("lueurs")) lueur(g, 0.045, o.cLueur ?? 0xfff070, x + s * r * 0.95, y + 0.03, z, 0.7, 1, 1, 0.5); }
      if (i === 1) for (const s of COTES) { const m = boule(g, 1, cN, x + s * (r + 0.1), y - 0.05, z, 0.14, 0.04, 0.14); m.rotation.z = -s * 0.4; }
      if (i === 0) {                                                                                                // la tête
        boule(g, 0.1, c, x, y - 0.02, z + 0.22, 0.95, 0.85, 1.1);
        yeux(g, 0.11, y + 0.1, z + 0.2, 0.06, true);
        for (const s of COTES) { boule(g, 0.05, 0xf5a0a0, s * 0.13, y - 0.04, z + 0.22, 1, 0.7, 0.5); courbe(g, [[x + s * 0.06, y - 0.07, z + 0.33], [x + s * 0.14, y - 0.12, z + 0.42], [x + s * 0.26, y - 0.1, z + 0.45]], 0.007, 0.004, c2, 4); }
        courbe(g, [[x - 0.07, y - 0.1, z + 0.3], [x, y - 0.12, z + 0.33], [x + 0.07, y - 0.1, z + 0.3]], 0.011, 0.011, 0x3a2420, 4);
        if (d.includes("crete")) for (let k = 0; k < 3; k++) pic(g, 0.045, 0.16 + 0.06 * f2, cN, x, y + 0.22 - k * 0.03, z + 0.14 - k * 0.12, 0, 1, -0.5, 4).material = matLueur(cN, 0.35);
      }
      marq(g, n0, "seg" + i); piv["seg" + i] = [x, y, z];
    }
    g.userData.piv = piv; g.userData.n = n;
    marquerTete(g, 0.45, 1.1, 0.25, 0.35, 1.0, -0.3);
    return g;
  }
  FORMES.anguilleAncien = anguilleAncien;
  ANIM.anguilleAncien = (o, grand, g) => ({ mode: "serpent", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // meduseAncien : ombrelle à bord festonné, visage souriant, bras-rubans et tentacules fins (qui flottent), points lumineux
  // =====================================================================================================
  function meduseAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.15 * f2, d = o.fx || [];
    boule(g, 0.65 * K, c, 0, 1.3, 0, 1, 0.8, 1);                                                                    // l'ombrelle
    boule(g, 0.5 * K, c2, 0, 1.22, 0, 1, 0.7, 1);                                                                   // le dessous clair
    const nR = 12;
    for (let i = 0; i < nR; i++) { const a = i * Math.PI * 2 / nR; boule(g, 0.1 * K, i % 2 ? (o.cBord ?? 0xdff4ff) : c, Math.cos(a) * 0.62 * K, 1.08, Math.sin(a) * 0.62 * K, 1, 0.8, 1); }   // le bord festonné
    yeux(g, 0.22 * K, 1.18, 0.55 * K, 0.075 * K, true);
    for (const s of COTES) boule(g, 0.07, o.cJoues ?? 0xf5a8c0, s * 0.33 * K, 1.07, 0.6 * K, 1, 0.7, 0.5);
    courbe(g, [[-0.1, 1.04, 0.66 * K], [0, 1.0, 0.68 * K], [0.1, 1.04, 0.66 * K]], 0.012, 0.012, 0x3a2420, 4);
    for (let i = 0; i < 6; i++) { const a = i * 1.1; lueur(g, 0.05, o.cLueur ?? C.blanc, Math.sin(a) * 0.35 * K, 1.58 * K - 0.12 - 0.02 * (i % 2), Math.cos(a) * 0.3 * K - 0.05, 1, 0.6, 1, 0.4); }
    if (d.includes("couronne")) for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; pic(g, 0.04, 0.2, o.cCouronne ?? 0xdff4ff, Math.cos(a) * 0.18, 1.78 * K - 0.1, Math.sin(a) * 0.18, 0, 1, 0, 4).material = matLueur(o.cCouronne ?? 0xdff4ff, 0.45); }
    // ---- les bras-rubans (4) et les tentacules fins (8, plus en grand) ----
    const n0 = g.children.length, nt = grand ? 10 : 8;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, x = Math.cos(a) * 0.2, z = Math.sin(a) * 0.2; courbe(g, [[x, 1.1, z], [x * 1.6, 0.85, z * 1.6], [x * 0.8, 0.6, z * 0.8], [x * 1.7, 0.4, z * 1.7], [x * 1.0, 0.2, z * 1.0]], 0.055, 0.015, o.cRuban ?? 0xd8f0ff, 6); lueur(g, 0.04, o.cLueur ?? C.blanc, x * 1.0, 0.2, z * 1.0, 1, 1, 1, 0.4); }
    for (let i = 0; i < nt; i++) { const a = i * Math.PI * 2 / nt, x = Math.cos(a) * 0.5 * K, z = Math.sin(a) * 0.5 * K; courbe(g, [[x, 1.08, z], [x * 1.05, 0.75, z * 1.05], [x * 0.95, 0.45, z * 0.95]], 0.03, 0.012, c, 5); }
    marq(g, n0, "tentacules"); piv.tentacules = [0, 1.15, 0];
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    g.userData.piv = piv;
    marquerTete(g, 1.3, 0.3, 0.4, 1.2, 0.1, -0.3);
    return g;
  }
  FORMES.meduseAncien = meduseAncien;
  ANIM.meduseAncien = (o, grand, g) => ({ mode: "meduse", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // hippocampeAncien : corps courbé en S, museau en tube, couronne, ventre rayé, queue enroulée, nageoire du dos, perles
  // =====================================================================================================
  function hippocampeAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.12 * f2, d = o.fx || [];
    // le tronc : chaîne de boules qui suit une courbe en S, puis la queue qui s'enroule
    const col = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; col.push([0, 1.45 - u * 1.0, 0.18 * Math.sin(u * 3.1) * (1) - 0.05 * u]); }
    for (let i = 0; i < 9; i++) { const a = i * 0.55 + 0.2; col.push([0, 0.55 - 0.2 * Math.sin(a * 0.6) + 0.12 * Math.cos(a) - 0.02 * i, -0.15 - 0.34 * Math.sin(a) * (1 - i * 0.06)]); }
    let n0 = g.children.length;
    col.forEach((p, i) => { if (i > 8) return; const r = (0.22 + 0.1 * Math.sin(i / 8 * Math.PI * 0.9)) * K; boule(g, r, c, p[0], p[1], p[2], 0.9, 1.05, 0.95); if (i > 0 && i < 8) { boule(g, r * 0.8, c2, p[0], p[1] - 0.02, p[2] + r * 0.45, 0.8, 0.8, 0.5); } });
    for (let i = 0; i < 3; i++) for (const s of COTES) pic(g, 0.03, 0.1 + 0.03 * f2, c2, s * 0.12, 1.05 - i * 0.16, 0.12 - 0.04 * i, s, 0.3, -0.4, 4);      // les bandes du ventre en petites pointes
    // la tête et le museau
    const yH = 1.6, zH = 0.1;
    boule(g, 0.27 * K, c, 0, yH, zH, 0.95, 1, 1.05);
    lien(g, [0, yH - 0.03, zH + 0.15], [0, yH - 0.1, zH + 0.52], 0.1 * K, 0.065 * K, c, 8); boule(g, 0.07 * K, c2, 0, yH - 0.1, zH + 0.55, 1, 0.9, 1.1);
    yeux(g, 0.16 * K, yH + 0.1, zH + 0.14, 0.07, true);
    for (const s of COTES) boule(g, 0.06, o.cJoues ?? 0xf5a0b0, s * 0.18 * K, yH - 0.07, zH + 0.2, 1, 0.7, 0.5);
    courbe(g, [[-0.05, yH - 0.17, zH + 0.46], [0, yH - 0.19, zH + 0.5], [0.05, yH - 0.17, zH + 0.46]], 0.01, 0.01, 0x3a2420, 4);
    for (let i = 0; i < 3 + 3 * f2; i++) { const a = (i - 1 - f2) * 0.3; pic(g, 0.05, 0.17 + 0.1 * f2, o.cCouronne ?? c2, Math.sin(a) * 0.17, yH + 0.22 - Math.abs(a) * 0.1, zH - 0.05 - Math.abs(a) * 0.1, a, 1, -0.2, 5); }   // la couronne
    lueur(g, 0.04, o.cLueur ?? 0xfff0d8, 0, yH + 0.3 + 0.1 * f2, zH - 0.08, 1, 1.2, 1, 0.55);
    marq(g, n0, "tete"); n0 = g.children.length;
    // la queue enroulée
    col.forEach((p, i) => { if (i <= 8) return; const k = i - 9, r = (0.19 - k * 0.016) * K; boule(g, r, k % 2 ? c2 : c, p[0], p[1], p[2], 0.85, 1, 1.0); });
    lueur(g, 0.07 * K, o.cPerle ?? 0xdff4ff, 0, 0.2 + 0.1 * Math.sin(0.2), 0.05, 1, 1, 1, 0.5);                  // une perle prise dans la queue
    marq(g, n0, "queue"); n0 = g.children.length;
    // la nageoire du dos (éventail) et les petites nageoires de côté
    for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; pic(g, 0.03, 0.22 * K, o.cNageoires ?? c2, 0, 1.0 + Math.sin(a) * 0.1, -0.22, 0, Math.cos(a), -0.9 - a * 0.5, 4); }
    for (let i = 0; i < 3; i++) boule(g, 0.1, o.cNageoires ?? c2, 0, 1.2 - i * 0.12, -0.26 - 0.05 * i, 0.1, 1.2, 1.0);
    for (const s of COTES) boule(g, 1, o.cNageoires ?? c2, s * 0.26, 1.2, 0.05, 0.05, 0.12, 0.1).rotation.z = s * 0.3;
    if (f2) for (const s of COTES) {                                                                                    // deux rubans de nageoire qui flottent derrière les épaules
      courbe(g, [[s * 0.2, 1.3, 0], [s * 0.45, 1.2, -0.25], [s * 0.6, 1.0, -0.55], [s * 0.7, 0.8, -0.8]], 0.06, 0.015, o.cNageoires ?? c2, 6);
      lueur(g, 0.04, o.cLueur ?? 0xfff0d8, s * 0.7, 0.8, -0.8, 1, 1, 1, 0.5);
    }
    marq(g, n0, "nageoires");
    piv.tete = [0, 1.5, 0]; piv.queue = [0, 0.55, -0.05]; piv.nageoires = [0, 1.1, -0.3];
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    g.userData.piv = piv;
    marquerTete(g, yH, zH, 0.3, yH - 0.1, zH + 0.1, -0.3);
    return g;
  }
  FORMES.hippocampeAncien = hippocampeAncien;
  ANIM.hippocampeAncien = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // raieAncien : grandes ailes festonnées qui ondulent, yeux sur le dos, queue fine, cristaux de couleur
  // =====================================================================================================
  function raieAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.2 * f2, d = o.fx || [], y0 = 0.72, ref = o.reflets || [0xbfe8ff];
    boule(g, 0.45, c, 0, y0, 0.05, 1.0, 0.55, 1.15);
    boule(g, 0.4, c2, 0, y0 - 0.08, 0.1, 0.9, 0.4, 1.05);
    let n0 = g.children.length;
    boule(g, 0.3, c, 0, y0 + 0.03, 0.42, 1.1, 0.7, 0.9);
    yeux(g, 0.17, y0 + 0.17, 0.52, 0.065, true);
    for (const s of COTES) boule(g, 0.06, o.cJoues ?? 0xf5a8c0, s * 0.25, y0 + 0.05, 0.62, 1, 0.6, 0.5);
    courbe(g, [[-0.09, y0 - 0.02, 0.75], [0, y0 - 0.05, 0.77], [0.09, y0 - 0.02, 0.75]], 0.011, 0.011, 0x3a2420, 4);
    marq(g, n0, "tete");
    for (const s of COTES) {                                                                                         // les ailes : de grands lobes qui se chevauchent, bord clair, cristaux
      n0 = g.children.length; const nm = "aile" + (s > 0 ? "G" : "D");
      for (let i = 0; i < 5; i++) { const z = 0.35 - i * 0.2, w = (0.62 + 0.28 * Math.sin((i + 0.6) / 5 * Math.PI)) * K; boule(g, 0.3, c, s * (0.3 + w * 0.55), y0 - 0.02 - 0.015 * i, z, w * 1.35, 0.1, 0.8 - i * 0.02); }
      for (let i = 0; i < 6; i++) boule(g, 0.07, c2, s * (0.9 + 0.5 * K * Math.sin((i + 0.5) / 6 * Math.PI)), y0 + 0.0, 0.4 - i * 0.17, 1, 0.5, 1.2);
      for (let i = 0; i < 3 + f2 * 2; i++) { const z = 0.3 - i * 0.2 * (3 / (3 + 2 * f2)) * 1.0, cc = ref[i % ref.length]; lueur(g, 0.05, cc, s * (0.62 + 0.28 * K * (1 + 0.2 * (i % 2))), y0 + 0.05, z, 1, 0.6, 1.1, 0.5); }
      marq(g, n0, nm); piv[nm] = [s * 0.3, y0, 0.05];
    }
    n0 = g.children.length;
    const pts = []; for (let i = 0; i <= 5; i++) pts.push([0, y0 - 0.02 - 0.02 * i, -0.45 - i * 0.2]);
    courbe(g, pts, 0.1, 0.02, c, 6); lueur(g, 0.045, ref[ref.length - 1], 0, y0 - 0.12, -1.5, 1, 1, 1.4, 0.55);
    for (let i = 0; i < 2 + f2; i++) pic(g, 0.04, 0.12, c2, 0, y0 + 0.04 - 0.01 * i, -0.6 - i * 0.2, 0, 1, -0.2, 4);
    marq(g, n0, "queue"); piv.queue = [0, y0, -0.45];
    for (let i = 0; i < 3 + 2 * f2; i++) { const z = 0.25 - i * 0.18; pic(g, 0.04, 0.14 + 0.1 * f2, ref[i % ref.length], 0, y0 + 0.2 - 0.02 * Math.abs(i - 1), z, 0, 1, -0.3, 5).material = matLueur(ref[i % ref.length], 0.4); }   // les cristaux sur le dos
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    g.userData.piv = piv;
    marquerTete(g, y0, 0.5, 0.3, y0, 0.4, -0.3);
    return g;
  }
  FORMES.raieAncien = raieAncien;
  ANIM.raieAncien = (o, grand, g) => ({ mode: "poisson", p: g.userData.piv || {}, vol: { amp: 0.5, pend: true, vite: 5 }, c() { return null; } });

  // =====================================================================================================
  // escargotAncien : pied long, tête souriante, deux antennes à bout qui brille, coquille en spirale, fumée ou roches (Bouillote)
  // =====================================================================================================
  function escargotAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c3 = o.c3 ?? c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.12 * f2;
    boule(g, 0.4, c2, 0, 0.25, 0, 0.8, 0.45, 2.0);                                                                  // le pied
    boule(g, 0.3, c2, 0, 0.3, -0.7, 0.7, 0.5, 1.2);
    let n0 = g.children.length;
    boule(g, 0.28, c2, 0, 0.6, 0.8, 1, 1.1, 1);
    yeux(g, 0.13, 0.66, 0.99, 0.06, true);
    for (const s of COTES) boule(g, 0.06, 0xf5a0a0, s * 0.2, 0.52, 0.96, 1, 0.7, 0.5);
    courbe(g, [[-0.08, 0.5, 1.05], [0, 0.47, 1.08], [0.08, 0.5, 1.05]], 0.011, 0.011, 0x3a2420, 4);
    marq(g, n0, "tete"); piv.tete = [0, 0.4, 0.7];
    n0 = g.children.length;
    for (const s of COTES) { courbe(g, [[s * 0.08, 0.8, 0.8], [s * 0.15, 1.0, 0.86], [s * 0.2, 1.2, 0.94]], 0.03, 0.02, c2, 5); lueur(g, 0.045, o.cLueur ?? 0xffb070, s * 0.2, 1.24, 0.96, 1, 1, 1, 0.55); }
    marq(g, n0, "tentacules"); piv.tentacules = [0, 0.85, 0.88];
    // la coquille : une spirale de boules, bandes de deux couleurs
    for (let i = 0; i < 9; i++) {
      const a = i * 0.85 + 0.3, rr = 0.46 * (1 - i * 0.085), r = 0.34 * (1 - i * 0.075) * K, y = 0.95 * K + rr * Math.sin(a) * 0.75 + 0.05 * i * 0, z = -0.3 + rr * Math.cos(a);
      boule(g, r, i % 2 ? c : c3, 0, y, z, 0.8, 1.0, 1.0);
    }
    for (const s of COTES) for (let i = 0; i < 3; i++) lueur(g, 0.03, o.cLueur ?? 0xffb070, s * 0.27, 0.8 + i * 0.16, -0.3 + (i % 2) * 0.1, 1, 1, 1, 0.4);       // des fissures chaudes
    if (o.fumee) for (let i = 0; i < 3 + 2 * f2; i++) boule(g, (0.12 + 0.03 * i) * K, 0x8a8a90, Math.sin(i * 1.7) * 0.08, 1.55 * K + i * 0.2 + 0.1, -0.3 - 0.05 * i, 1, 0.8, 1);   // la fumée
    if (o.roche) for (let i = 0; i < 3 + f2 * 2; i++) { const a = i * 2.1; boule(g, 0.1 * K, o.roche, Math.sin(a) * 0.12, 1.1 * K + Math.cos(a) * 0.25 + 0.15, -0.3 + Math.cos(a * 1.3) * 0.3, 1.2, 0.9, 1.1).rotation.y = i; }
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.6, 0.85, 0.3, 0.5, 0.7, -0.4);
    return g;
  }
  FORMES.escargotAncien = escargotAncien;
  ANIM.escargotAncien = (o, grand, g) => ({ mode: "ramper", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // nautileAncien : coquille en spirale (bandes), corps à capuchon, grands yeux, tentacules (Fossilou)
  // =====================================================================================================
  function nautileAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, cCorps = o.cCorps ?? c2, f2 = grand ? 1 : 0, K = 1 + 0.12 * f2;
    for (let i = 0; i < 11; i++) {
      const a = i * 0.62 + 0.4, rr = 0.55 * Math.exp(-i * 0.09) * 0.9 + 0.05, r = 0.33 * Math.exp(-i * 0.08) * K * 1.05;
      boule(g, r, i % 2 ? c2 : c, 0, 0.95 * K + rr * Math.sin(a) * 0.85, -0.15 + rr * Math.cos(a) * 1.0, 0.55, 1.0, 1.0);
    }
    for (const s of COTES) for (let i = 0; i < 4; i++) { const a = 0.8 + i * 1.5; lueur(g, 0.04, o.cLueur ?? 0xffb858, s * 0.2, 0.95 * K + 0.3 * Math.sin(a), -0.15 + 0.35 * Math.cos(a), 1, 1, 1, 0.4); }
    if (o.cRoche) for (let i = 0; i < 3 + f2 * 2; i++) { const a = i * 1.7; boule(g, 0.1 * K, o.cRoche, (i % 2 ? 1 : -1) * 0.2, 1.05 * K + Math.sin(a) * 0.35, -0.15 + Math.cos(a) * 0.4, 1, 0.9, 1.2).rotation.y = i; }
    let n0 = g.children.length;
    boule(g, 0.34, cCorps, 0, 0.6, 0.45, 1.0, 0.85, 1.1);                                                           // le capuchon
    boule(g, 0.25, cCorps, 0, 0.52, 0.72);
    yeux(g, 0.17, 0.68, 0.86, 0.075, true);
    for (const s of COTES) boule(g, 0.06, 0xf5a0a0, s * 0.24, 0.5, 0.82, 1, 0.7, 0.5);
    courbe(g, [[-0.08, 0.45, 0.93], [0, 0.42, 0.96], [0.08, 0.45, 0.93]], 0.011, 0.011, 0x3a2420, 4);
    marq(g, n0, "tete"); piv.tete = [0, 0.55, 0.5];
    n0 = g.children.length;
    for (let i = 0; i < 8 + 2 * f2; i++) { const a = (i - 3.5 - f2) * 0.2; courbe(g, [[Math.sin(a) * 0.2, 0.38, 0.8], [Math.sin(a) * 0.32, 0.22, 1.0], [Math.sin(a) * 0.45, 0.12 - 0.02 * (i % 2), 1.16]], 0.035, 0.014, cCorps, 5); }
    marq(g, n0, "tentacules"); piv.tentacules = [0, 0.55, 0.6];
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.6, 0.6, 0.3, 0.5, 0.5, -0.4);
    return g;
  }
  FORMES.nautileAncien = nautileAncien;
  ANIM.nautileAncien = (o, grand, g) => ({ mode: "nautile", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // phoqueAncien : corps en boudin, tête relevée à moustaches, deux nageoires avant à doigts, queue en deux lobes (Givrou, Morsinet)
  // =====================================================================================================
  function phoqueAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, cM = o.cMuseau ?? c2, f2 = grand ? 1 : 0, K = 1 + 0.1 * f2, d = o.fx || [];
    boule(g, 0.5, c, 0, 0.42, 0.2, 0.95, 0.85, 1.1); boule(g, 0.45, c, 0, 0.38, -0.25, 0.9, 0.8, 1.1); boule(g, 0.36, c, 0, 0.3, -0.62, 0.8, 0.7, 1.0);
    boule(g, 0.42, c2, 0, 0.28, 0.1, 0.8, 0.5, 1.6);
    let n0 = g.children.length;
    boule(g, 0.3 * K, c, 0, 0.78, 0.52, 1.05, 1, 1);
    boule(g, 0.17, cM, 0, 0.67, 0.8, 1.1, 0.85, 0.85);
    boule(g, 0.06, 0x25201f, 0, 0.72, 0.9, 1.3, 0.9, 1, true);
    for (const s of COTES) { boule(g, 0.1, cM, s * 0.09, 0.62, 0.8, 1, 0.8, 0.9); boule(g, 0.07, 0xf5a8a8, s * 0.22, 0.7, 0.68, 1, 0.7, 0.5); }
    yeux(g, 0.14, 0.88, 0.7, 0.075, true);
    courbe(g, [[-0.08, 0.58, 0.9], [0, 0.55, 0.92], [0.08, 0.58, 0.9]], 0.01, 0.01, 0x3a2420, 4);
    for (const s of COTES) for (const k of [-1, 0, 1]) courbe(g, [[s * 0.1, 0.63, 0.86], [s * 0.26, 0.63 + k * 0.05, 0.9], [s * 0.42, 0.63 + k * 0.1, 0.86]], 0.007, 0.004, o.cMoustaches ?? C.blanc, 3);
    if (d.includes("defenses")) for (const s of COTES) { const m = pic(g, 0.04, 0.28 * K, 0xf4ecd8, s * 0.1, 0.62, 0.86, s * 0.1, -1, 0.15, 6); }
    if (d.includes("cristal")) for (const [dx, h, rz] of [[0, 1, 0], [-1, 0.6, 0.5], [1, 0.6, -0.5]]) pointe(g, 0.05 * K, 0.22 * K * h, o.cCristal ?? 0xbfe8ff, dx * 0.07, 1.14, 0.62, 0.3, rz, 0, 5).material = matLueur(o.cCristal ?? 0xbfe8ff, 0.5);
    marq(g, n0, "tete"); piv.tete = [0, 0.7, 0.45];
    for (const s of COTES) {
      n0 = g.children.length;
      lien(g, [s * 0.4, 0.4, 0.4], [s * 0.66, 0.2, 0.55], 0.13, 0.09, c, 7);
      boule(g, 0.12, o.cNageoires ?? c, s * 0.74, 0.15, 0.62, 0.5, 0.35, 1.3).rotation.y = -s * 0.3;
      for (const dd of [-1, 0, 1]) boule(g, 0.04, o.cNageoires ?? c, s * (0.78 + dd * 0.03), 0.14, 0.78 + dd * 0.05 + (dd === 0 ? 0.03 : 0), 1, 0.6, 1.2);
      marq(g, n0, "patteAv" + (s > 0 ? "G" : "D")); piv["patteAv" + (s > 0 ? "G" : "D")] = [s * 0.45, 0.3, 0.4];
    }
    n0 = g.children.length;
    for (const s of COTES) boule(g, 0.2, o.cNageoires ?? c, s * 0.2, 0.2, -1.0, 0.9, 0.3, 1.2).rotation.y = s * 0.4;
    boule(g, 0.1, c, 0, 0.26, -0.82);
    marq(g, n0, "queue"); piv.queue = [0, 0.2, -0.7];
    if (d.includes("taches")) for (const s of COTES) for (let i = 0; i < 5; i++) boule(g, 0.07, o.cTaches ?? C.grisFonce, s * (0.38 + 0.06 * (i % 2)), 0.42 + 0.06 * (i % 3), 0.45 - i * 0.22, 0.5, 1.0, 1.0);
    if (d.includes("givre")) for (let i = 0; i < 5 + 2 * f2; i++) pic(g, 0.045, 0.16 + 0.06 * f2, o.cGivre ?? 0xdff4ff, 0, 0.78 - Math.abs(i - 2) * 0.02, 0.1 - i * 0.18, 0, 1, -0.3, 4).material = matLueur(o.cGivre ?? 0xdff4ff, 0.4);
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.78, 0.55, 0.3, 0.65, 0.5, -0.4);
    return g;
  }
  FORMES.phoqueAncien = phoqueAncien;
  ANIM.phoqueAncien = (o, grand, g) => ({ mode: "quad", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // manchotAncien : manchot debout, ventre blanc, nageoires qui battent, pieds palmés, joues claires, bec (Glaçonnet)
  // =====================================================================================================
  function manchotAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? C.blanc, cT = o.cTete ?? c, f2 = grand ? 1 : 0, K = 1 + 0.1 * f2, yC = 0.9, d = o.fx || [];
    boule(g, 0.55 * K, c, 0, yC, -0.02, 0.9, 1.25, 0.85);
    boule(g, 0.5 * K, c2, 0, yC - 0.02, 0.12, 0.76, 1.1, 0.6);
    let n0 = g.children.length;
    const yT = yC + 0.75 * K;
    boule(g, 0.3 * K, cT, 0, yT, 0.05);
    if (o.cJoue !== null) for (const s of COTES) boule(g, 0.09 * K, o.cJoue ?? C.blanc, s * 0.21 * K, yT - 0.05 * K, 0.12 * K, 0.6, 1.2, 0.9);
    pointe(g, 0.07 * K, 0.22 * K, o.cBec ?? 0xf0a030, 0, yT - 0.05 * K, 0.34 * K, Math.PI / 2, 0, 0, 7);
    yeux(g, 0.13 * K, yT + 0.06 * K, 0.3 * K, 0.07 * K, true);
    courbe(g, [[-0.08, yT - 0.12 * K, 0.27 * K], [0, yT - 0.15 * K, 0.3 * K], [0.08, yT - 0.12 * K, 0.27 * K]], 0.01, 0.01, 0x3a2420, 4);
    if (d.includes("crete")) for (let i = 0; i < 4 + f2; i++) { const a = (i - 1.5 - f2 / 2) * 0.3; pic(g, 0.05, 0.2 + 0.1 * f2, o.cCrete ?? 0xdff4ff, Math.sin(a) * 0.16, yT + 0.25 * K - Math.abs(a) * 0.08, -0.03 - Math.abs(a) * 0.05, Math.sin(a) * 1.2, 1, -0.2, 5).material = matLueur(o.cCrete ?? 0xdff4ff, 0.4); }
    if (o.cOreille) for (const s of COTES) boule(g, 0.07 * K, o.cOreille, s * 0.26 * K, yT + 0.0, 0.0, 0.6, 1.2, 1.2);
    marq(g, n0, "tete"); piv.tete = [0, yT - 0.1, 0.0];
    for (const s of COTES) {
      n0 = g.children.length;
      lien(g, [s * 0.46 * K, yC + 0.4, 0], [s * 0.7 * K, yC - 0.1, 0.02], 0.11, 0.08, c, 7);
      boule(g, 1, o.cAiles ?? c, s * 0.74 * K, yC - 0.2, 0.02, 0.07, 0.34 * K, 0.2).rotation.z = -s * 0.15;
      marq(g, n0, "aile" + (s > 0 ? "G" : "D")); piv["aile" + (s > 0 ? "G" : "D")] = [s * 0.5 * K, yC + 0.4, 0];
      n0 = g.children.length;
      boule(g, 0.14, o.cPattes ?? 0xf0a030, s * 0.2, 0.06, 0.3, 1.2, 0.35, 2.0);
      for (const dd of [-1, 0, 1]) boule(g, 0.04, o.cPattes ?? 0xf0a030, s * 0.2 + dd * 0.07, 0.05, 0.52, 1, 0.7, 1.2);
      lien(g, [s * 0.2, 0.2, 0.15], [s * 0.2, 0.08, 0.28], 0.06, 0.05, o.cPattes ?? 0xf0a030, 6);
      marq(g, n0, "patte" + (s > 0 ? "G" : "D")); piv["patte" + (s > 0 ? "G" : "D")] = [s * 0.2, 0.3, 0.1];
    }
    n0 = g.children.length;
    pointe(g, 0.1, 0.3, c, 0, 0.42, -0.56, -Math.PI / 2 - 0.2, 0, 0, 6);
    marq(g, n0, "queue"); piv.queue = [0, 0.4, -0.5];
    lueur(g, 0.07 * K, o.cLueur ?? 0xbfe8ff, 0, yC + 0.18, 0.4 * K, 1, 1, 0.7, 0.5);                                   // un petit éclat de glace sur le ventre
    if (f2) for (const s of COTES) lueur(g, 0.04, o.cLueur ?? 0xbfe8ff, s * 0.74 * K, yC - 0.38, 0.05, 0.6, 1.2, 1.2, 0.45);
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, 0.1, 0.3, yT - 0.2, 0.0, -0.3);
    return g;
  }
  FORMES.manchotAncien = manchotAncien;
  ANIM.manchotAncien = (o, grand, g) => ({ mode: "oiseau", p: g.userData.piv || {}, vol: { amp: 0.9, pend: true, vite: 9 }, c() { return null; } });

  // =====================================================================================================
  // singeAncien (gorille ou gibbon) : bras articulés (épaule, coude, main), jambes courtes, visage clair, pelage en deux couleurs
  // =====================================================================================================
  function singeAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const gib = o.type === "gibbon", c = o.c, c2 = o.c2 ?? c, cV = o.cVisage ?? C.noir, f2 = grand ? 1 : 0, K = 1 + 0.1 * f2, d = o.fx || [];
    const yT = gib ? 1.5 : 1.42, zT = gib ? 0.08 : 0.3;
    if (gib) { boule(g, 0.4, c, 0, 0.95, 0, 0.85, 1.25, 0.8); boule(g, 0.34, c2, 0, 0.92, 0.1, 0.7, 1.1, 0.6); }
    else { boule(g, 0.62 * K, c, 0, 1.0, -0.05, 1.1, 0.95, 0.95); boule(g, 0.5 * K, c2, 0, 0.95, 0.15, 0.9, 0.9, 0.6); boule(g, 0.45, c, 0, 1.15, 0.15, 1.35, 0.8, 0.9); }
    if (o.cDos || f2) if (!gib) boule(g, 0.5, o.cGris ?? C.acier, 0, 1.3, -0.3, 1.1, 0.4, 1.05);                         // le dos argenté
    let n0 = g.children.length;
    boule(g, 0.3 * (gib ? 0.9 : 1.0), c, 0, yT, zT, 1.05, 1, 1);
    if (!gib) { boule(g, 0.13, c, 0, yT + 0.22, zT - 0.02, 1.6, 0.8, 1.2); }
    boule(g, 0.22 * (gib ? 1.0 : 1.05), cV, 0, yT - 0.03, zT + 0.17, 1.1, 1.0, 0.6);                                     // le masque du visage
    if (gib && o.cAnneau) { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8) + Math.PI * 0; boule(g, 0.06, o.cAnneau, Math.cos(a) * 0.24 * (1), yT + 0.01 + Math.sin(a) * 0.2, zT + 0.12, 1, 1, 0.6); } }
    for (const s of COTES) boule(g, 0.07, o.cVisage2 ?? cV, s * 0.31, yT - 0.02, zT - 0.02, 0.6, 1.1, 1.0);             // les oreilles
    yeux(g, 0.1, yT + 0.03, zT + 0.27, 0.06, true);
    courbe(g, [[-0.08, yT - 0.12, zT + 0.28], [0, yT - 0.15, zT + 0.3], [0.08, yT - 0.12, zT + 0.28]], 0.012, 0.012, 0x4a3a34, 4);
    for (const s of COTES) boule(g, 0.018, 0x1a1a1a, s * 0.035, yT - 0.06, zT + 0.3, 1, 1.2, 1);
    if (d.includes("crete") ) for (let i = 0; i < 3; i++) pic(g, 0.05, 0.16 + 0.08 * f2, o.cCrete ?? c2, 0, yT + 0.28 - i * 0.03, zT - 0.05 - i * 0.1, 0, 1, -0.5, 5);
    if (d.includes("favoris")) for (const s of COTES) for (let i = 0; i < 3; i++) pic(g, 0.05, 0.18, o.cFavoris ?? c2, s * 0.26, yT - 0.05 - i * 0.07, zT, s, -0.4 - i * 0.2, -0.3, 4);
    marq(g, n0, "tete"); piv.tete = [0, yT - 0.2, zT - 0.1];
    const lg = gib ? 1.45 : 0.9;
    for (const s of COTES) {                                                                                         // les bras : épaule, coude, main à doigts
      n0 = g.children.length; const sh = gib ? [s * 0.38, 1.3, 0] : [s * 0.62 * K, 1.2, -0.05];
      const el = gib ? [s * 0.55, 0.85, 0.12] : [s * 0.82 * K, 0.78, 0.12], ha = gib ? [s * 0.55, 0.12, 0.2] : [s * 0.8 * K, 0.18, 0.3];
      boule(g, gib ? 0.13 : 0.24 * K, c, sh[0], sh[1], sh[2]);
      lien(g, sh, el, gib ? 0.1 : 0.2 * K, gib ? 0.08 : 0.16 * K, c, 8); boule(g, gib ? 0.08 : 0.15 * K, c, el[0], el[1], el[2]);
      lien(g, el, ha, gib ? 0.08 : 0.16 * K, gib ? 0.06 : 0.12 * K, o.cBras ?? c, 8);
      boule(g, gib ? 0.09 : 0.17 * K, cV, ha[0], ha[1] - 0.03, ha[2] + 0.03, 1, 0.8, 1.2);
      for (let k = -1; k <= 1; k++) boule(g, gib ? 0.035 : 0.06 * K, cV, ha[0] + k * (gib ? 0.05 : 0.09 * K), ha[1] - 0.05, ha[2] + (gib ? 0.1 : 0.17), 1, 0.9, 1.3);
      if (d.includes("bracelets")) { const m = boule(g, 0.19 * K, o.cMetal ?? C.acier, (el[0] + ha[0]) / 2, (el[1] + ha[1]) / 2 - 0.05, (el[2] + ha[2]) / 2, 1, 0.35, 1); m.rotation.z = s * 0.1; m.material = new THREE.MeshPhongMaterial({ color: o.cMetal ?? C.acier, shininess: 80 }); }
      if (d.includes("franges")) for (let i = 0; i < 4; i++) pic(g, 0.04, 0.2, o.cFavoris ?? c2, el[0] + (ha[0] - el[0]) * i / 4, el[1] + (ha[1] - el[1]) * i / 4, el[2] + 0.04, s * 0.3, -1, 0.1, 4);
      marq(g, n0, "patteAv" + (s > 0 ? "G" : "D")); piv["patteAv" + (s > 0 ? "G" : "D")] = sh;
      n0 = g.children.length;                                                                                        // les jambes : cuisse, genou, pied
      const hp = [s * (gib ? 0.2 : 0.34), gib ? 0.65 : 0.62, -0.1], kn = [s * (gib ? 0.26 : 0.42), 0.32, 0.1], ft = [s * (gib ? 0.26 : 0.4), 0.05, 0.1];
      boule(g, gib ? 0.12 : 0.2, c, hp[0], hp[1], hp[2]);
      lien(g, hp, kn, gib ? 0.1 : 0.17, gib ? 0.08 : 0.13, c, 8); lien(g, kn, ft, gib ? 0.08 : 0.13, gib ? 0.06 : 0.11, c, 8);
      boule(g, gib ? 0.08 : 0.13, cV, ft[0], 0.04, ft[2] + 0.08, 1, 0.5, 1.6);
      marq(g, n0, "patteAr" + (s > 0 ? "G" : "D")); piv["patteAr" + (s > 0 ? "G" : "D")] = hp;
    }
    if (d.includes("poitrail")) {                                                                                    // plastron d'étain, rivets qui brillent doucement
      const m = boule(g, 0.4 * K, o.cMetal ?? C.acier, 0, 1.12, 0.45, 1.3, 0.9, 0.35); m.material = new THREE.MeshPhongMaterial({ color: o.cMetal ?? C.acier, shininess: 80 });
      for (const s of COTES) lueur(g, 0.045, o.cRivet ?? 0xbfe8ff, s * 0.28, 1.2, 0.56, 1, 1, 1, 0.55);
      lueur(g, 0.07, o.cRivet ?? 0xbfe8ff, 0, 1.12, 0.6, 1, 1, 1, 0.55);
    }
    if (d.includes("tourbillon")) for (let i = 0; i < 9 + 3 * f2; i++) { const a = i * 0.8, r = 0.04 + i * 0.018; lueur(g, 0.03, o.cTourbillon ?? 0xd8f1fb, Math.cos(a) * r * 1.3, 0.98 + Math.sin(a) * r, 0.34, 1, 1, 0.6, 0.45); }   // un petit tourbillon qui brille sur le ventre
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.3, yT - 0.2, zT - 0.1, -0.4);
    return g;
  }
  FORMES.singeAncien = singeAncien;
  ANIM.singeAncien = (o, grand, g) => ({ mode: "quad", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // paresseuxAncien : paresseux à quatre longs membres à griffes, visage rond à masque sombre, mousse sur le dos (Moussinet)
  // =====================================================================================================
  function paresseuxAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, cV = o.cVisage ?? c2, f2 = grand ? 1 : 0, K = 1 + 0.1 * f2, d = o.fx || [];
    boule(g, 0.5 * K, c, 0, 0.65, -0.05, 1.0, 0.95, 1.35); boule(g, 0.4, c2, 0, 0.55, 0.12, 0.8, 0.7, 1.1);
    let n0 = g.children.length;
    boule(g, 0.3 * K, c, 0, 0.98, 0.5); boule(g, 0.21, cV, 0, 0.93, 0.68, 1.15, 0.9, 0.6);
    for (const s of COTES) { boule(g, 0.07, 0x4a3a34, s * 0.12, 0.99, 0.78, 1.5, 1.0, 0.5).rotation.z = s * 0.4; }
    yeux(g, 0.12, 1.0, 0.8, 0.045, true);
    boule(g, 0.04, 0x2a2024, 0, 0.9, 0.84, 1.3, 0.9, 1, true);
    courbe(g, [[-0.08, 0.84, 0.82], [0, 0.81, 0.85], [0.08, 0.84, 0.82]], 0.011, 0.011, 0x3a2420, 4);
    if (d.includes("couronne")) for (let i = 0; i < 4 + f2; i++) { const a = (i - 1.5) * 0.35; const m = boule(g, 0.07, o.cFeuilles ?? C.vert, Math.sin(a) * 0.2, 1.3 - Math.abs(a) * 0.1, 0.45, 1.7, 0.4, 1.0); m.rotation.z = -a * 1.2; }
    marq(g, n0, "tete"); piv.tete = [0, 0.95, 0.4];
    const lgs = 1 + 0.15 * f2;
    for (const s of COTES) for (const av of [1, -1]) {                                                               // quatre longs membres : épaule ou hanche, coude, main à trois griffes
      n0 = g.children.length;
      const sh = [s * (av > 0 ? 0.42 : 0.34), av > 0 ? 0.95 : 0.55, av > 0 ? 0.15 : -0.35], el = [s * 0.58, 0.5 * lgs, sh[2] + (av > 0 ? 0.2 : -0.12)], ha = [s * 0.6, 0.06, el[2] + 0.18];
      boule(g, 0.17, c, sh[0], sh[1], sh[2]); lien(g, sh, el, 0.12, 0.09, c, 7); boule(g, 0.09, c, el[0], el[1], el[2]); lien(g, el, ha, 0.09, 0.07, c, 7);
      boule(g, 0.09, c2, ha[0], 0.06, ha[2] + 0.03, 1, 0.6, 1.3);
      for (let k = -1; k <= 1; k++) pic(g, 0.016, 0.14, 0xf3e6c8, ha[0] + k * 0.05, 0.05, ha[2] + 0.1, k * 0.2, -0.1, 1, 4);
      marq(g, n0, "patte" + (av > 0 ? "Av" : "Ar") + (s > 0 ? "G" : "D")); piv["patte" + (av > 0 ? "Av" : "Ar") + (s > 0 ? "G" : "D")] = sh;
    }
    // la mousse et les fleurs sur le dos
    for (let i = 0; i < 7 + 4 * f2; i++) { const a = i * 1.3; boule(g, 0.12 + 0.03 * (i % 3), i % 2 ? (o.cFeuilles ?? C.vertFonce) : (o.cMousse ?? 0x6aa84a), Math.sin(a) * 0.3, 1.05 + 0.08 * (i % 2) + 0.1 * f2 * (i % 3), -0.1 - Math.cos(a * 1.3) * 0.38, 1.1, 0.6, 1.1); }
    for (const [x, z] of [[-0.15, 0.1], [0.18, -0.2], [0, -0.45]]) lueur(g, 0.05, o.cFleur ?? 0xf8b0c8, x, 1.24 + 0.1 * f2, z, 1, 0.8, 1, 0.45);
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.98, 0.5, 0.3, 0.85, 0.4, -0.4);
    return g;
  }
  FORMES.paresseuxAncien = paresseuxAncien;
  ANIM.paresseuxAncien = (o, grand, g) => ({ mode: "quad", soulever: true, p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // koalaAncien : koala assis, grandes oreilles rondes, gros nez, bras qui s'accrochent, ronces et baies qui brillent (Ronciel)
  // =====================================================================================================
  function koalaAncien(o, grand, stade) {
    const g = new THREE.Group(), piv = {};
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.1 * f2, d = o.fx || [];
    boule(g, 0.55 * K, c, 0, 0.7, -0.05, 1.0, 1.1, 0.95); boule(g, 0.42 * K, c2, 0, 0.66, 0.2, 0.8, 0.95, 0.6);
    let n0 = g.children.length;
    const yT = 1.52 * K;
    boule(g, 0.38 * K, c, 0, yT, 0.05, 1.1, 1, 1);
    for (const s of COTES) { boule(g, 0.24 * K, c, s * 0.38 * K, yT + 0.2, -0.02, 1, 1, 0.5); boule(g, 0.16 * K, o.cOrInt ?? c2, s * 0.38 * K, yT + 0.2, 0.03, 1, 1, 0.4); }
    boule(g, 0.1 * (o.nezK || 1), 0x2a2428, 0, yT - 0.03, 0.43, 0.9, 1.1, 0.7, true);
    yeux(g, 0.16, yT + 0.1, 0.3, 0.06, true);
    for (const s of COTES) boule(g, 0.07, 0xf5a8b0, s * 0.26, yT - 0.08, 0.3, 1, 0.7, 0.5);
    courbe(g, [[-0.1, yT - 0.18, 0.36], [0, yT - 0.22, 0.38], [0.1, yT - 0.18, 0.36]], 0.012, 0.012, 0x3a2420, 4);
    if (d.includes("ronces")) {                                                                                      // une couronne de ronces : tiges, feuilles, épines, baies lumineuses
      const nn = 6 + 2 * f2;
      for (let i = 0; i < nn; i++) { const a = i * Math.PI * 2 / nn, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3 * 0.9 + 0.02; boule(g, 0.06, o.cFeuilles ?? C.vert, x, yT + 0.35 + 0.03 * Math.sin(i * 2), z, 1.6, 0.5, 1.0).rotation.y = a; if (i % 2 === 0) pic(g, 0.025, 0.1 + 0.04 * f2, o.cEpines ?? 0x7a5a3a, x, yT + 0.36, z, Math.cos(a), 1.0, Math.sin(a), 4); }
      for (let i = 0; i < 3 + f2; i++) lueur(g, 0.05, o.cBaies ?? 0xf05a5a, (i - 1) * 0.12, yT + 0.46, 0.15 - Math.abs(i - 1) * 0.1, 1, 1, 1, 0.5);
    }
    marq(g, n0, "tete"); piv.tete = [0, yT - 0.3, 0];
    for (const s of COTES) {                                                                                         // les bras
      n0 = g.children.length; const sh = [s * 0.45, 1.08, 0.1], el = [s * 0.62, 0.85, 0.3], ha = [s * 0.4, 0.95, 0.5];
      boule(g, 0.17, c, sh[0], sh[1], sh[2]); lien(g, sh, el, 0.14, 0.11, c, 8); boule(g, 0.1, c, el[0], el[1], el[2]); lien(g, el, ha, 0.11, 0.09, c, 8);
      boule(g, 0.1, c2, ha[0], ha[1], ha[2], 1, 0.9, 1.1);
      for (let k = -1; k <= 1; k++) pic(g, 0.016, 0.1, 0xf3e6c8, ha[0] + k * 0.05, ha[1] - 0.02, ha[2] + 0.06, k * 0.2, -0.3, 1, 4);
      marq(g, n0, "patteAv" + (s > 0 ? "G" : "D")); piv["patteAv" + (s > 0 ? "G" : "D")] = sh;
      n0 = g.children.length;                                                                                        // les jambes assises : cuisse, tibia, pied à griffes
      const hp = [s * 0.32, 0.4, 0.15], kn = [s * 0.42, 0.28, 0.5], ft = [s * 0.4, 0.08, 0.68];
      boule(g, 0.2, c, hp[0], hp[1], hp[2]); lien(g, hp, kn, 0.17, 0.12, c, 8); lien(g, kn, ft, 0.12, 0.09, c, 8);
      boule(g, 0.1, c2, ft[0], 0.07, ft[2] + 0.05, 1, 0.6, 1.4);
      marq(g, n0, "patteAr" + (s > 0 ? "G" : "D")); piv["patteAr" + (s > 0 ? "G" : "D")] = hp;
    }
    if (d.includes("ronces")) for (let i = 0; i < 5 + 2 * f2; i++) {                                               // une tige de ronce qui grimpe sur le dos
      const z = -0.05 - (i % 3) * 0.18, y = 0.95 + 0.12 * i * 0.6; pic(g, 0.025, 0.14 + 0.04 * f2, o.cEpines ?? 0x7a5a3a, (i % 2 ? 1 : -1) * 0.2, y, z - 0.25, (i % 2 ? 1 : -1) * 0.7, 0.8, -0.5, 4);
      boule(g, 0.07, o.cFeuilles ?? C.vert, (i % 2 ? 1 : -1) * 0.24, y + 0.02, z - 0.2, 1.5, 0.5, 1.0);
    }
    n0 = g.children.length; boule(g, 0.12, c, 0, 0.3, -0.62, 1, 1, 1); marq(g, n0, "queue"); piv.queue = [0, 0.3, -0.5];
    g.userData.piv = piv;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, 0.1, 0.35, yT - 0.2, 0.0, -0.4);
    return g;
  }
  FORMES.koalaAncien = koalaAncien;
  ANIM.koalaAncien = (o, grand, g) => ({ mode: "quad", p: g.userData.piv || {}, c() { return null; } });

  // =====================================================================================================
  // les familles (lot 1)
  // =====================================================================================================
  const ESP = {}, GP = {};
  const CR = 0xf3e6c8;
  // ----- Tisonnet : renardeau roux aux grandes oreilles, bas de pattes sombres, bout de queue qui brille -> Brasidor : collerette de braise et favoris
  ESP.Tisonnet = ["quadAncien", { visage: true, cIris: 0xe0a030, c: 0xe0742e, c2: CR, ventre: true, bavoir: true, cBavoir: CR, cPattes: 0xe0742e, cBas: 0x3a2622, cTete: 0xe0742e, cMuseau: CR, cOreilles: 0xd0622a, cOreillesInt: 0xf3d9b0, oreilles: "pointues", oreillesK: 1.5,
    L: 0.9, H: 0.7, W: 0.62, jambe: 0.36, jl: 0.1, tete: 1.2, museau: 1.2, queue: "pinceau", cQueue: 0xd8321e, queueK: 0.85, cBoutQueue: 0xffb040, fx: ["moustaches", "flammeFront"], cFlamme: 0xffa030 }];
  GP.Tisonnet = { L: 1.05, H: 0.8, W: 0.7, jambe: 0.46, tete: 1.05, museau: 1.35, oreillesK: 1.35, queueK: 1.2, cBoutQueue: 0xffc860, fx: ["collerette", "favoris", "moustaches", "flammeFront"], cCollerette: 0xe8381e, cFavoris: CR };
  // ----- Cendrillot : ourson gris à la braise sur le poitrail -> Volcanours : bosse d'épaules, taches de braise, poils dressés
  ESP.Cendrillot = ["quadAncien", { c: 0x6a6b70, c2: 0xb8baba, cMuseau: 0xb8baba, cPieds: 0x4a4b50, cBas: 0x55565b, L: 0.95, H: 0.85, W: 0.9, jambe: 0.28, jl: 0.15, tete: 1.25, museau: 0.35, oreilles: "rondes", oreillesK: 1.1, cOreillesInt: 0xc8a8a0,
    queue: "courte", griffes: true, grosYeux: true, fx: ["braiseCoeur"], cBraise: 0xff8a2a }];
  GP.Cendrillot = { c: 0x55565c, cBas: 0x45464b, L: 1.15, H: 1.0, W: 1.05, jambe: 0.34, tete: 1.0, museau: 0.45, fx: ["bosseEpaule", "taches", "braiseCoeur", "poilsDos"], cTaches: 0xff8a2a, tachesLueur: true, rTaches: 0.085, cPoils: 0x3c3d42, poilsK: 0.9 };
  // ----- Fumichat : chaton roux rayé à la queue souple -> Chafournaise : chat noir de charbon, taches de braise
  ESP.Fumichat = ["quadAncien", { c: 0xd8742e, c2: CR, ventre: true, cBas: CR, cPieds: CR, cTete: 0xd8742e, cMuseau: CR, cOreilles: 0xd8742e, cOreillesInt: 0xe8a08a, oreilles: "pointues", oreillesK: 1.15,
    L: 0.85, H: 0.62, W: 0.58, jambe: 0.38, jl: 0.09, tete: 1.3, museau: 0.3, queue: "chat", cQueue: 0xd8742e, cBoutQueue: 0xff9a3a, fx: ["moustaches", "rayures"], nRayures: 4, cRayures: 0xa04a1e }];
  GP.Fumichat = { c: 0x3a2d30, c2: 0x55464a, cMuseau: 0x55464a, cBas: 0x2a2226, cPieds: 0x2a2226, cTete: 0x3a2d30, cOreilles: 0x3a2d30, cOreillesInt: 0x8a4a38, cQueue: 0x3a2d30, L: 1.15, H: 0.7, jambe: 0.5, tete: 1.0, queueK: 1.2,
    fx: ["moustaches", "taches", "favoris"], cTaches: 0xff8a2a, tachesLueur: true, rTaches: 0.055, cFavoris: 0x55464a };
  // ----- Pétardou : marcassin roux rayé de crème -> Détonaure : défenses au bout qui brille, poils hérissés
  ESP.Pétardou = ["quadAncien", { c: 0xb8602e, c2: 0x7a4a2a, cMuseau: 0xd89090, cTete: 0xb8602e, L: 0.95, H: 0.78, W: 0.8, jambe: 0.26, jl: 0.11, tete: 1.25, museau: 0.5, groin: true, cGroin: 0xe8a0a0, oreilles: "courtes", oreillesK: 1.2, cOreilles: 0x8a4a28,
    queue: "sanglier", cQueue: 0x8a4a28, cPompon: 0x4a2a1a, sabots: true, cSabots: 0x3a2a28, fx: ["rayures"], nRayures: 5, cRayures: 0xf0d8a8, cPattes: 0x8a4a28 }];
  GP.Pétardou = { c: 0x9a4a26, L: 1.1, H: 0.9, W: 0.95, jambe: 0.3, tete: 1.1, fx: ["defenses", "poilsDos", "favoris"], defensesK: 0.9, cBoutDefenses: 0xffa84a, cPoils: 0x5a2c18, poilsK: 0.8, cFavoris: 0x6a3a22, cRayures: null, cPattes: 0x6a3a22 };
  // ----- Loutrin : loutre brune aux pieds palmés qui garde une perle -> Loutrabeau : foulard d'algue
  ESP.Loutrin = ["quadAncien", { c: 0x8a5e3a, c2: C.beige, cMuseau: C.beige, ventre: true, cPieds: 0x6a4428, L: 1.25, H: 0.55, W: 0.55, jambe: 0.2, jl: 0.085, tete: 1.25, museau: 0.35, oreilles: "petites", oreillesK: 0.8, palmes: true,
    queue: "loutre", cQueue: 0x7a5232, grosYeux: true, fx: ["moustaches", "perle"], cPerle: 0xdff4ff }];
  GP.Loutrin = { L: 1.5, H: 0.6, jambe: 0.24, tete: 1.05, queueK: 1.15, cBoutQueue: 0x8ad8f0, fx: ["moustaches", "foulard", "perle"], cFoulard: C.turquoise };
  // ----- Castorin : castor à grandes dents et queue en pagaie -> Barrageur : tas de rondins sur le dos
  ESP.Castorin = ["quadAncien", { c: 0x8a5632, c2: 0xc09060, cMuseau: 0xc8a070, bavoir: true, cBavoir: 0xc09060, cPieds: 0x4a3626, L: 1.0, H: 0.75, W: 0.8, jambe: 0.2, jl: 0.11, tete: 1.25, museau: 0.3, oreilles: "petites", oreillesK: 0.8, palmes: true,
    queue: "plate", cQueue: 0x45464a, queueK: 0.85, cEcailles: 0x2a2a2e, fx: ["dents"], cDents: 0xf0e0b0 }];
  GP.Castorin = { L: 1.25, H: 0.9, jambe: 0.25, cuisseK: 1.3, tete: 1.1, queueK: 1.1, cBoutQueue: 0x6ac8f0, fx: ["dents", "fagots", "moustaches"], cFeuille: C.vert, cBois: 0x8a6038 };
  // ----- Pousselin : faon tacheté, deux pousses sur la tête -> Sylvarbre : bois feuillus, tapis de mousse fleuri
  ESP.Pousselin = ["quadAncien", { visage: true, cIris: 0x8a5428, c: 0xb8905a, c2: CR, cMuseau: CR, cPattes: 0xb8905a, cBas: 0x9a7444, L: 0.9, H: 0.65, W: 0.55, jambe: 0.5, jl: 0.075, cou: 0.25, tete: 1.25, museau: 0.8, oreilles: "mule", oreillesK: 1.2, cOreillesInt: 0xf0c8c0, sabots: true, cSabots: 0x4a3220,
    queue: "courte", cQueue: CR, grosYeux: true, fx: ["taches", "bourgeons"], cTaches: CR, rTaches: 0.05, cFeuille: C.vert, bourgeonLueur: true }];
  GP.Pousselin = { c: 0xa87c48, cBas: 0x8a6636, cPattes: 0xa87c48, L: 1.05, H: 0.78, jambe: 0.62, cou: 0.4, tete: 1.05, fx: ["taches", "bois", "mousseDos"], cBois: 0x6a4a2e, feuillesBois: 0x5ac046, boisLueur: 0xb8f078, cMousse: 0x4a8a3a, cFleur: 0xf0a0b8 };
  // ----- Glandinet : jeune élan au chapeau de gland -> Chênecorne : bois plats feuillus, bosse, barbe, gland qui brille
  ESP.Glandinet = ["quadAncien", { c: 0x8a5a3a, c2: C.brunClair, cMuseau: 0xa87a50, cPattes: 0x8a5a3a, cBas: 0xc0a070, L: 0.95, H: 0.75, W: 0.62, jambe: 0.55, jl: 0.08, cou: 0.3, tete: 1.15, museau: 1.3, oreilles: "mule", oreillesK: 1.1, cOreillesInt: 0xc89a78, sabots: true, cSabots: 0x3a2a20,
    queue: "courte", cQueue: 0x6a4328, grosYeux: true, fx: ["nezElan", "calotte"], cCalotte: 0x9a7a4a, cFeuille: C.vert, cNezElan: 0xa87a50 }];
  GP.Glandinet = { c: 0x6a4328, c2: 0x8a5a3a, cPattes: 0x6a4328, cBas: 0xb09060, L: 1.2, H: 0.9, W: 0.7, jambe: 0.72, tete: 1.1, fx: ["nezElan", "boisPlats", "bosseElan", "barbe", "jabotElan"], cBois: 0x8a6a3a, feuillesBois: 0x5ac046, cBarbe: 0x4a2e1c, cJabot: 0xe8b84a };
  // ----- Trèflet : lièvre beige aux longues oreilles vertes, trèfle au front -> Trèflune : oreilles plus hautes qui brillent, collier de feuilles
  ESP.Trèflet = ["quadAncien", { c: 0xe0cfa8, c2: C.blanc, cMuseau: C.blanc, cPattes: 0xe0cfa8, cuisseK: 1.5, piedLong: true, L: 0.85, H: 0.7, W: 0.62, jambe: 0.28, jl: 0.085, tete: 1.2, museau: 0.25, oreilles: "longues", cOreilles: 0x7ac060, cOreillesInt: 0xd8f0b0,
    queue: "lapin", cPompon: C.blanc, cQueue: C.blanc, grosYeux: true, fx: ["trefle", "moustaches"], cMoustaches: C.blanc }];
  GP.Trèflet = { c: 0xc8a870, cPattes: 0xc8a870, c2: CR, cMuseau: CR, L: 1.05, H: 0.74, jambe: 0.45, tete: 1.1, oreilleLong: 1.3, oreillesLueur: 0xb8f088, fx: ["trefle", "moustaches", "foulard"], cFoulard: 0x6ac048 };

  // =====================================================================================================
  // grenouilleAncien : grenouille à pattes arrière repliées (cuisse, tibia, pied à doigts), bras à mains, yeux bombés, sourire, joues
  // =====================================================================================================
  function grenouilleAncien(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, K = 1 + 0.06 * f2, cP = o.cPattes ?? c, cPd = o.cPads ?? c2, d = o.fx || [];
    boule(g, 0.6, c, 0, 0.55, 0, 1.12, 0.78, 1.12);                                                                                // le dos arrondi
    boule(g, 0.5, c2, 0, 0.44, 0.22, 0.95, 0.55, 0.9);                                                                              // le ventre clair
    boule(g, 0.4, c, 0, 0.7, -0.3, 1.2, 0.7, 0.9);                                                                                  // la croupe
    // ---- la tête : large, bouche en sourire, yeux bombés, joues ----
    let n0 = g.children.length;
    boule(g, 0.4, c, 0, 0.85, 0.42, 1.3, 0.72, 1.05);
    for (const s of COTES) {
      boule(g, 0.17, c, s * 0.29, 1.04, 0.4);                                                                                       // le bourrelet de l'œil
      boule(g, 0.1, o.cJoues ?? 0xf08a8a, s * 0.42, 0.76, 0.62, 1, 0.8, 0.5);                                                       // la joue rosée
      boule(g, 0.04, 0x2a2a2a, s * 0.06, 0.93, 0.8, 1, 1, 0.6);                                                                      // la narine
    }
    yeux(g, 0.29, 1.1, 0.5, 0.095, true);
    courbe(g, [[-0.34, 0.8, 0.66], [-0.2, 0.74, 0.78], [0, 0.72, 0.82], [0.2, 0.74, 0.78], [0.34, 0.8, 0.66]], 0.016, 0.016, 0x3a2420, 4);   // le sourire
    if (d.includes("gorge")) lueur(g, 0.2, o.cGorge ?? 0xbfe8ff, 0, 0.6, 0.64, 1.15, 0.7, 0.8, 0.35);                              // le sac de la gorge, qui brille doucement
    if (d.includes("sourcils")) for (const s of COTES) boule(g, 0.1, o.cSourcils ?? c, s * 0.3, 1.18, 0.38, 1.4, 0.4, 0.9);          // l'arcade de la vieille grenouille
    marq(g, n0, "tete");
    // ---- les pattes ----
    for (const s of COTES) {
      const cs = cC(s);
      n0 = g.children.length;                                                                                                       // arrière : cuisse, genou, tibia, cheville, pied
      lien(g, [s * 0.5, 0.52, -0.2], [s * 0.8, 0.34, -0.62], 0.22, 0.15, cP, 9);
      boule(g, 0.16, cP, s * 0.8, 0.34, -0.62);
      lien(g, [s * 0.8, 0.34, -0.62], [s * 0.82, 0.12, -0.1], 0.14, 0.09, cP, 8);
      boule(g, 0.1, cP, s * 0.82, 0.12, -0.1);
      boule(g, 0.13, cPd, s * 0.82, 0.05, 0.12, 1.0, 0.35, 2.2);
      for (const dd of [-1, 0, 1]) { lien(g, [s * 0.82, 0.05, 0.2], [s * (0.82 + dd * 0.1), 0.04, 0.46], 0.045, 0.04, cPd, 5); boule(g, 0.05, o.cBouts ?? cPd, s * (0.82 + dd * 0.1), 0.045, 0.49, 1, 0.7, 1); }
      marq(g, n0, "patteAr" + (s > 0 ? "G" : "D"));
      n0 = g.children.length;                                                                                                       // avant : épaule, coude, main à doigts
      lien(g, [s * 0.4, 0.52, 0.42], [s * 0.52, 0.28, 0.6], 0.12, 0.09, cP, 8);
      boule(g, 0.09, cP, s * 0.52, 0.28, 0.6);
      lien(g, [s * 0.52, 0.28, 0.6], [s * 0.46, 0.07, 0.82], 0.085, 0.07, cP, 7);
      boule(g, 0.09, cPd, s * 0.46, 0.05, 0.86, 1.1, 0.45, 1.3);
      for (const dd of [-1, 0, 1]) boule(g, 0.04, o.cBouts ?? cPd, s * 0.46 + dd * 0.07, 0.04, 0.98 - Math.abs(dd) * 0.02, 1, 0.7, 1.2);
      marq(g, n0, "patteAv" + (s > 0 ? "G" : "D"));
    }
    function cC(s) { return s; }
    // ---- motifs du dos, des deux côtés ----
    if (o.boutons) for (let i = 0; i < (grand ? 14 : 8); i++) for (const s of COTES) { const z = (i / 7 - 0.5) * 0.9; boule(g, grand ? 0.065 : 0.055, o.boutons, s * (0.12 + 0.17 * Math.abs(Math.sin(i * 2.1))), 0.94 + Math.cos(i * 1.3) * 0.02, z - 0.1); }
    if (d.includes("lignes")) for (const s of COTES) courbe(g, [[s * 0.25, 0.93, 0.15], [s * 0.3, 0.93, -0.15], [s * 0.35, 0.88, -0.45]], 0.03, 0.025, o.cLignes ?? c2, 5);
    if (d.includes("cristaux")) {                                                                                                   // des cristaux de soufre sur le dos, doux et brillants
      const nb = grand ? 5 : 3;
      for (let i = 0; i < nb; i++) { const z = 0.1 - i * (0.5 / nb) * 1.4, k = (grand ? 1.3 : 1) * (1 - i * 0.12), m = pic(g, 0.07 * k, 0.26 * k, o.cCristaux ?? 0xffe070, ((i % 2) - 0.5) * 0.2, 0.98, z, ((i % 2) - 0.5) * 0.5, 1, -0.2, 5); m.material = matLueur(o.cCristaux ?? 0xffe070, 0.4); }
    }
    if (d.includes("taches")) for (const s of COTES) for (let i = 0; i < 4; i++) boule(g, 0.06, o.cTaches ?? c2, s * (0.35 + 0.05 * (i % 2)), 0.86 - 0.02 * i, 0.15 - i * 0.2, 1, 0.5, 1);
    if (d.includes("bourgeon")) {                                                                                                   // un bouton de lotus sur la tête
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; pic(g, 0.06 + 0.03 * f2, 0.2 + 0.1 * f2, o.cFleur ?? 0xf5a8c0, Math.cos(a) * 0.07, 1.14, 0.2 + Math.sin(a) * 0.07, Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5, 5); }
      lueur(g, 0.05, 0xfff0a0, 0, 1.22, 0.2, 1, 1, 1, 0.55);
    }
    if (o.nenuphar) { const n = boule(g, 0.95, C.vertFonce, 0, 0.03, 0, 1, 0.05, 1); n.receiveShadow = true; n.userData.p = "sol"; if (grand) boule(g, 0.18, C.rose, 0.4, 0.15, -0.5).userData.p = "sol"; boule(g, 0.1, 0x2a6a2a, 0.6, 0.06, 0.55, 1.5, 0.1, 1).userData.p = "sol"; }
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 1.0, 0.4, 0.3, 0.8, 0.2, -0.5);
    return g;
  }
  FORMES.grenouilleAncien = grenouilleAncien;
  ANIM.grenouilleAncien = () => {
    const p = { tete: [0, 0.8, 0.4] };
    for (const sx of COTES) { p["patteAr" + (sx > 0 ? "G" : "D")] = [sx * 0.5, 0.52, -0.2]; p["patteAv" + (sx > 0 ? "G" : "D")] = [sx * 0.4, 0.52, 0.42]; }
    return { mode: "saut", p, c() { return null; } };
  };


  // ----- Soufrelin : grenouille jaune aux cristaux de soufre -> Soufrarque : crête de cristaux, sac de gorge, yeux à arcade
  ESP.Soufrelin = ["grenouilleAncien", { c: C.jaune, c2: C.creme, cPattes: 0xe8b830, boutons: C.orange, cBouts: 0xf0a050, fx: ["cristaux", "taches"], cCristaux: 0xffd860, cTaches: 0xf0a030 }];
  GP.Soufrelin = { c: 0xe6b92c, cPattes: 0xd8a824, fx: ["cristaux", "taches", "gorge", "sourcils"], cGorge: 0xffe8a0, cSourcils: 0xd8a824 };
  // ----- Clapotin : grenouille verte à raies claires -> Clapotarde : crapaud olive à verrues, sac de gorge bleuté
  ESP.Clapotin = ["grenouilleAncien", { c: C.vert, c2: C.vertClair, cPattes: 0x44a040, fx: ["lignes", "taches"], cLignes: 0xc8f0a0, cTaches: 0xc8f0a0, cJoues: 0xf0a0a0 }];
  GP.Clapotin = { c: 0x6f7a3c, c2: 0xb5b06a, cPattes: 0x606a34, boutons: 0x4c5a2a, fx: ["gorge", "sourcils", "taches"], cGorge: 0xb8e8f8, cSourcils: 0x606a34, cLignes: null, cTaches: 0x4c5a2a };
  // ----- Nénuphin : grenouille sur son nénuphar, bouton de lotus sur la tête (le 2e stade, Lotusaure, est une tortue : voir tortueAncien)
  ESP.Nénuphin = ["grenouilleAncien", { c: C.vert, c2: C.vertClair, cPattes: 0x44a040, nenuphar: true, fx: ["bourgeon", "lignes"], cFleur: 0xf5a8c0, cLignes: 0xc8f0a0 },
    ["tortueAncien", { c: C.vertFonce, c2: C.vert, cPieds: 0x5aa050, cBord: 0x6ab060, fx: ["lotus"], cFeuille: 0x4aa040, cFleur: 0xf5a8c0 }]];   // Lotusaure : tortue à lotus

  // =====================================================================================================
  // tortueAncien : tortue à carapace en dôme, quatre pattes courtes articulées (haut, bas, pied à griffes), cou, tête souriante, queue
  // =====================================================================================================
  function tortueAncien(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, cPd = o.cPieds ?? c2, d = o.fx || [];
    // ---- les pattes (G = +x) ----
    for (const s of COTES) for (const av of [1, -1]) {
      const n0 = g.children.length, X = s * 0.52, Z = av * 0.46;
      lien(g, [X, 0.36, Z], [X * 1.12, 0.13, Z + 0.03 * av], 0.19, 0.15, cPd, 8);
      boule(g, 0.16, cPd, X * 1.12, 0.07, Z + 0.1 * av + 0.04, 1.05, 0.5, 1.4);
      for (const dd of [-1, 0, 1]) pointe(g, 0.035, 0.1, C.creme, X * 1.12 + dd * 0.07, 0.05, Z + 0.1 * av + 0.22, Math.PI / 2, 0, 0, 4);
      marq(g, n0, "patte" + (av > 0 ? "Av" : "Ar") + (s > 0 ? "G" : "D"));
    }
    // ---- la carapace : dôme, plastron, bord de plaques ----
    boule(g, 0.75, c, 0, 0.45, 0, 1, 0.66, 1.15);
    boule(g, 0.76, c2, 0, 0.32, 0, 1, 0.14, 1.15);
    for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; boule(g, 0.11, o.cBord ?? c2, Math.cos(a) * 0.74, 0.37, Math.sin(a) * 0.85, 1, 0.8, 1); }
    // ---- la tête et le cou ----
    let n0 = g.children.length;
    lien(g, [0, 0.4, 0.62], [0, 0.55, 1.0], 0.17, 0.14, c2, 8);
    boule(g, 0.27, c2, 0, 0.6, 1.1, 1, 0.92, 1.12);
    for (const s of COTES) boule(g, 0.07, o.cJoues ?? 0xf0a0a0, s * 0.2, 0.55, 1.18, 1, 0.8, 0.5);
    yeux(g, 0.13, 0.68, 1.27, 0.065, true);
    courbe(g, [[-0.1, 0.52, 1.35], [0, 0.5, 1.37], [0.1, 0.52, 1.35]], 0.012, 0.012, 0x3a2420, 4);
    if (d.includes("crete")) for (let i = 0; i < 3; i++) pic(g, 0.05, 0.14, o.cCrete ?? c, 0, 0.8 - i * 0.03, 1.0 - i * 0.12, 0, 1, -0.7, 5);
    marq(g, n0, "tete");
    n0 = g.children.length;
    pointe(g, 0.1, 0.3, c2, 0, 0.28, -0.95, -Math.PI / 2 - 0.1, 0, 0, 6);                                                              // la queue
    marq(g, n0, "queue");
    // ---- motifs ----
    const surf = (th, a) => ({ x: 0.75 * Math.sin(th) * Math.cos(a), y: 0.45 + 0.5 * Math.cos(th), z: 0.86 * Math.sin(th) * Math.sin(a), nx: Math.sin(th) * Math.cos(a), ny: Math.cos(th) });
    if (d.includes("cactus")) {                                                                                                         // côtes verticales, aiguilles claires, fleur
      const nr = 6, nt = 3;
      for (let k = 0; k < nr; k++) for (let j = 1; j <= nt; j++) {
        const p = surf(j * 0.38, k * Math.PI * 2 / nr);
        boule(g, 0.075, o.cCotes ?? C.vertFonce, p.x, p.y, p.z, 1, 1, 1);
        if (j % 2) pic(g, 0.022, 0.12 + 0.06 * f2, o.piquants ?? C.creme, p.x, p.y + 0.03, p.z, p.nx, p.ny + 0.2, p.z * 0.5, 4);
      }
      const nf = grand ? 3 : 1;
      for (let i = 0; i < nf; i++) {
        const a = i * 2.1, p = surf(0.05 + i * 0.1, a);
        for (let q = 0; q < 5; q++) { const b = q * Math.PI * 2 / 5; pic(g, 0.05, 0.13 + 0.03 * f2, o.cFleur ?? 0xf59ab8, p.x + Math.cos(b) * 0.06, p.y + 0.02, p.z + Math.sin(b) * 0.06, Math.cos(b) * 0.7, 1, Math.sin(b) * 0.7, 5); }
        lueur(g, 0.045, 0xffe880, p.x, p.y + 0.08, p.z, 1, 1, 1, 0.55);
      }
    }
    if (d.includes("lotus")) {                                                                                                          // feuilles de lotus et fleurs roses, cœur lumineux
      for (let i = 0; i < 4; i++) { const p = surf(0.5 + 0.2 * (i % 2), i * 1.7 + 0.4); boule(g, 0.22, o.cFeuille ?? C.vert, p.x, p.y + 0.02, p.z, 1, 0.18, 1); }
      const nf = grand ? 3 : 1;
      for (let i = 0; i < nf; i++) {
        const p = surf(0.15 + i * 0.3, i * 2.3 + 0.8);
        for (let q = 0; q < 6; q++) { const b = q * Math.PI / 3; pic(g, 0.07, 0.2, o.cFleur ?? 0xf5a8c0, p.x + Math.cos(b) * 0.07, p.y, p.z + Math.sin(b) * 0.07, Math.cos(b) * 0.6, 1, Math.sin(b) * 0.6, 5); }
        lueur(g, 0.06, 0xfff0a0, p.x, p.y + 0.08, p.z, 1, 1, 1, 0.55);
      }
      for (const s of COTES) boule(g, 0.1, o.cFeuille ?? C.vert, s * 0.5, 0.2, 0.0, 0.3, 1, 1.4);                                       // un ruban d'algue sur chaque flanc
    }
    const nor = (p) => new THREE.Vector3(p.x / 0.5625, (p.y - 0.45) / 0.25, p.z / 0.74).normalize();
    if (d.includes("hexagones")) {                                                                                                      // plaques hexagonales de pierre, des deux côtés, cœur d'ambre qui brille doucement
      const pl = [[0, 0], [0.5, 0], [0.5, 1.05], [0.5, 2.1], [0.5, 3.15], [0.5, 4.2], [0.5, 5.25], [0.95, 0.5], [0.95, 2.6], [0.95, 3.7], [0.95, 5.8]];
      pl.forEach(([th, a], i) => {
        const p = surf(th, a), r = i === 0 ? 0.17 : 0.13, nv = nor(p);
        const m = i === 0 ? lueur(g, r, o.cAmbre ?? 0xffb050, p.x, p.y + 0.02, p.z, 1, 1, 0.3, 0.5) : boule(g, r, o.cHexa ?? 0x6e727a, p.x, p.y + 0.02, p.z, 1, 1, 0.3);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nv);
      });
    }
    if (d.includes("rochers")) {                                                                                                        // rochers moussus et petits cristaux sur la carapace
      for (let i = 0; i < (grand ? 6 : 4); i++) {
        const p = surf(0.2 + 0.28 * (i % 3), i * 1.5 + 0.3), rr = 0.13 + 0.04 * ((i * 5) % 3);
        const m = boule(g, rr, o.cRoche ?? c, p.x, p.y + rr * 0.5, p.z, 1.1, 0.85, 1); m.rotation.y = i;
        if (i % 2 === 0) boule(g, rr * 0.6, o.cMousse ?? C.vert, p.x, p.y + rr * 1.15, p.z, 1.2, 0.4, 1.2);
      }
      for (const [th, a] of [[0.1, 0.5], [0.6, 3.3], [0.45, 5.4]]) { const p = surf(th, a); pointe(g, 0.05, 0.2 + 0.1 * f2, o.cCristal ?? 0xffb050, p.x, p.y + 0.02, p.z, 0, 0, 0, 5).material = matLueur(o.cCristal ?? 0xffb050, 0.5); }
    }
    if (d.includes("nuage")) {                                                                                                          // un petit nuage d'orage posé sur la carapace, éclairs qui brillent doucement
      const nn = grand ? 6 : 4;
      for (let i = 0; i < nn; i++) { const a = i * 2.4, rr = 0.2 + 0.04 * (i % 3), m = boule(g, rr, i % 2 ? (o.cNuage ?? 0xdfe4ec) : (o.cNuage2 ?? 0xc4ccd8), Math.cos(a) * 0.2, 0.98 + 0.05 * (i % 2) + Math.sin(i) * 0.02, Math.sin(a) * 0.22, 1.1, 0.8, 1.1); }
      boule(g, 0.27, o.cNuage ?? 0xdfe4ec, 0, 1.08, 0, 1.2, 0.8, 1.2);
      for (const s of COTES) for (let i = 0; i < 2; i++) lueur(g, 0.04, o.cEclair ?? 0xfff070, s * 0.18, 0.86 - i * 0.07, (i ? 0.1 : -0.04) + 0.12, 0.8, 1.5, 0.8, 0.6);
    }
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.6, 1.1, 0.27, 0.5, 0.85, -0.5);
    return g;
  }
  FORMES.tortueAncien = tortueAncien;
  ANIM.tortueAncien = () => ({ mode: "quad", p: _anPattesquad({ tete: [0, 0.4, 0.7], queue: [0, 0.3, -0.8] }, 0.52, 0.36, 0.46, -0.46), c() { return null; } });


  // ----- Cactinet : tortue-cactus (côtes, aiguilles, fleur) -> Saguaron : plus de côtes, trois fleurs
  ESP.Cactinet = ["tortueAncien", { c: C.vert, c2: C.sable, cPieds: 0xc8b070, piquants: C.creme, cBord: 0xc8b070, fx: ["cactus"] }];
  GP.Cactinet = { fx: ["cactus", "crete"], cCrete: C.vertFonce };

  function oiseauAncien(o, grand, stade) {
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
    if (o.ailesOuvertes) for (const s of COTES) {                                                                                      // ailes déployées : bras, rangées de longues plumes en éventail, couvertures
      const nom = "aile" + (s > 0 ? "G" : "D"), n0 = g.children.length, k = (o.aileK || 1) * (grand ? 1.12 : 1), y0 = yC + 0.12, nP = o.plumesAiles ?? 6;
      lien(g, [s * 0.32, y0, 0.04], [s * (0.32 + 0.5 * k), y0 + 0.07 * k, -0.04], 0.1, 0.06, cA, 7);
      for (let i = 0; i < nP; i++) {
        const u = i / (nP - 1), phi = 0.22 + u * 0.95, Lf = (0.78 - 0.3 * u) * k, bx = s * (0.34 + 0.46 * k * (1 - u)), bz = -0.02 - u * 0.12 * k;
        const m = boule(g, 0.09, i % 2 ? (o.cBoutAiles ?? cA) : cA, bx + s * Math.cos(phi) * Lf / 2, y0 + 0.07 * k * (1 - u) - 0.02 * u, bz - Math.sin(phi) * Lf / 2, Lf / 0.18, 0.22, 0.95);
        m.rotation.y = s * phi; m.rotation.z = s * 0.3; m.position.y += Math.sin(0.3) * Lf / 2; m.scale.y = 0.4;
      }
      for (let i = 0; i < 4; i++) {
        const u = i / 3, m = boule(g, 0.1, o.cCouv ?? cA, s * (0.42 + 0.4 * k * (1 - u)), y0 + 0.05 + 0.03 * (1 - u), -0.05 - u * 0.1, 2.6 * k, 0.3, 1.2);
        m.rotation.y = s * (0.2 + 0.4 * u);
        if (o.cCouv && i % 2 === 0) m.material = matLueur(o.cCouv, 0.3);
      }
      marq(g, n0, nom);
    } else for (const s of COTES) {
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
    const fleur = (x, y, z, r, col, cc) => { for (let k = 0; k < 5; k++) { const b = k * Math.PI * 2 / 5; boule(g, r, col, x + Math.cos(b) * r * 1.1, y + Math.sin(b) * r * 1.1, z, 1, 1, 0.45); } lueur(g, r * 0.7, cc ?? 0xfff0a0, x, y, z + 0.015, 1, 1, 0.6, 0.55); };
    const bec = o.bec || "court", cb = o.cBec ?? C.orange;
    if (bec === "court") {
      pointe(g, 0.08 * hs, 0.22 * hs, cb, 0, yT - 0.02, zT + 0.33 * hs, Math.PI / 2, 0, 0, 7);
      boule(g, 0.05 * hs, cb, 0, yT - 0.09 * hs, zT + 0.3 * hs, 1.1, 0.5, 1.3);
    }
    if (bec === "fin") {                                                                           // bec fin et un peu courbé, de colibri
      pointe(g, 0.045 * hs, 0.42 * hs, cb, 0, yT - 0.03 * hs, zT + 0.45 * hs, Math.PI / 2 + 0.12, 0, 0, 6);
      boule(g, 0.04 * hs, cb, 0, yT - 0.05 * hs, zT + 0.28 * hs, 1, 0.7, 1.2);
    }
    if (bec === "crochu") {                                                                                                          // bec de rapace : épais, le bout se recourbe
      pointe(g, 0.11 * hs, 0.22 * hs, cb, 0, yT - 0.03 * hs, zT + 0.31 * hs, Math.PI / 2, 0, 0, 7);
      pointe(g, 0.06 * hs, 0.17 * hs, cb, 0, yT - 0.1 * hs, zT + 0.44 * hs, Math.PI / 2 + 1.0, 0, 0, 6);
      boule(g, 0.06 * hs, cb, 0, yT - 0.09 * hs, zT + 0.3 * hs, 1.2, 0.5, 1.3);
    }
    if (bec === "long") {                                                                                                            // long bec droit (martin-pêcheur)
      pointe(g, 0.06 * hs, 0.62 * hs, cb, 0, yT - 0.03 * hs, zT + 0.5 * hs, Math.PI / 2, 0, 0, 6);
      boule(g, 0.05 * hs, cb, 0, yT - 0.06 * hs, zT + 0.28 * hs, 1, 0.7, 1.2);
    }
    if (bec === "conique") { pointe(g, 0.11 * hs, 0.26 * hs, cb, 0, yT - 0.03, zT + 0.34 * hs, Math.PI / 2, 0, 0, 8); boule(g, 0.06 * hs, cb, 0, yT - 0.1 * hs, zT + 0.3 * hs, 1.2, 0.5, 1.3); }
    if (bec === "flamant") {                                                                      // bec épais, coudé vers le bas, au bout noir
      pointe(g, 0.1 * hs, 0.3 * hs, cb, 0, yT - 0.05 * hs, zT + 0.3 * hs, Math.PI / 2 + 0.3, 0, 0, 7);
      pointe(g, 0.075 * hs, 0.24 * hs, C.noir, 0, yT - 0.2 * hs, zT + 0.45 * hs, Math.PI / 2 + 1.25, 0, 0, 7);
    }
    if (o.disque) for (const s of COTES) boule(g, 0.19 * hs, o.cDisque ?? C.creme, s * 0.12 * hs, yT + 0.04 * hs, zT + 0.13 * hs, 1, 1.05, 0.4);     // le disque facial de la chouette
    if (o.yeuxLueur) for (const s of COTES) lueur(g, 0.125 * hs, o.yeuxLueur, s * 0.13 * hs, yT + 0.06 * hs, zT + 0.2 * hs, 1, 1, 0.4, 0.45);
    if (o.aigrettes) for (const s of COTES) pointe(g, 0.07 * hs, 0.22 * hs, o.cAigrettes ?? cTe, s * 0.2 * hs, yT + 0.28 * hs, zT - 0.02, 0, -s * 0.35, 0, 5);
    yeux(g, 0.13 * hs, yT + 0.06 * hs, zT + 0.23 * hs, (o.grosYeux ? 0.09 : 0.065) * hs, o.grosYeux);
    if (o.sourcil) for (const s of COTES) boule(g, 0.04 * hs, o.sourcil, s * 0.13 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1.6, 0.55, 0.8);
    if (o.barbillons) for (const s of COTES) boule(g, 0.065 * hs, o.barbillons, s * 0.05, yT - 0.19 * hs, zT + 0.3 * hs, 0.7, 1.7, 0.7);        // les barbillons
    if (d.includes("couronneFleurs")) for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.75; fleur(Math.sin(a) * 0.2 * hs, yT + (0.24 - Math.abs(a) * 0.1) * hs, zT - 0.04 - Math.abs(a) * 0.05, 0.05 * (o.fleurK || 1), o.cFleur ?? C.rose, o.cCoeur); }   // une couronne de petites fleurs
    if (d.includes("duvet")) for (let i = 0; i < 3; i++) { const m = boule(g, 0.05, cTe, (i - 1) * 0.08, yT + 0.3 * hs, zT - 0.02 - Math.abs(i - 1) * 0.04, 0.7, 2.2, 0.8); m.rotation.z = -(i - 1) * 0.5; }   // les petites plumes de duvet
    if (d.includes("cloche")) {                                                                                                          // une petite cloche dorée qui pend sous le bec, battant qui brille doucement
      const kk = (o.clocheK || 1) * (1 + 0.25 * f2), yb2 = rond ? yT - 0.28 * hs : yT - 0.36 * hs, zb2 = rond ? zT + 0.52 * hs : zT + 0.2 * hs, mc = boule(g, 0.13 * kk, o.cCloche ?? C.or, 0, yb2, zb2, 1, 0.95, 1);
      mc.material = new THREE.MeshPhongMaterial({ color: o.cCloche ?? C.or, shininess: 90 });
      boule(g, 0.14 * kk, o.cCloche ?? C.or, 0, yb2 - 0.07 * hs - 0.02, zb2, 1.0, 0.3, 1.0).material = mc.material;
      lueur(g, 0.04 * kk, 0xfff0a0, 0, yb2 - 0.13 * hs - 0.02, zb2, 1, 1, 1, 0.6);
      lien(g, [0, yT - 0.18 * hs, zT + 0.2 * hs], [0, yb2 + 0.08 * hs, zb2], 0.02, 0.02, 0xe8e8ee, 4);
    }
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
    if (q === "fourchue") for (const sx of COTES) {                                                                                     // deux longs filets de queue
      const k = o.queueK || 1;
      lien(g, [sx * 0.05, yC + 0.05, -0.45], [sx * 0.2, yC + 0.0, -0.95 * k], 0.07, 0.03, cq, 6);
      plume(sx * 0.17, yC + 0.0, -0.9 * k, 0.1, 0.3, 0.2, 2.6, 0, 0, o.cBoutQueue ?? cq).rotation.y = sx * 0.2;
    }
    if (q === "eventail") for (let i = 0; i < 5; i++) plume((i - 2) * 0.09, yC + 0.05, -0.62, 0.12, 0.4, 0.3, 2.3, 0, 0, cq).rotation.y = (i - 2) * 0.22;
    if (q === "rubans") for (const sx of COTES) for (let r = 0; r < (grand ? 2 : 1); r++) {                                                // deux longs rubans de plumes qui finissent en fleur
      const k = o.rubanK || 1, l = 1 + r * 0.5, pts = [[0, yC + 0.02, -0.45], [sx * 0.1 * l, yC - 0.02, -0.8 * k], [sx * 0.2 * l, yC - 0.1 * l, -1.15 * k], [sx * 0.3 * l, yC - 0.28 * l, -1.4 * k]];
      courbe(g, pts, 0.06, 0.025, cq, 6);
      fleur(pts[3][0], pts[3][1] - 0.03, pts[3][2], 0.07 * (o.fleurK || 1), o.cFleur ?? C.rose, o.cCoeur);
    }
    marq(g, n0, "queue");
    if (d.includes("eperons")) for (const s of COTES) pointe(g, 0.025, 0.09, C.creme, s * 0.2, 0.28 * J + 0.05, -0.02, 0, -s * 0.2, 0, 5).userData.p = "patte" + (s > 0 ? "G" : "D");
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.3 * hs, yT - 0.25 * hs, zT - 0.12, -1.2);
    g.userData.m = { yCorps: yC, yTete: yT, zTete: zT, jambe: J, pliees: true };
    return g;
  }
  FORMES.oiseauAncien = oiseauAncien;
  ANIM.oiseauAncien = (o, grand, g) => ANIM.oiseau(o, grand, g);


  // ----- Pétalia : petit oiseau-fleur au bec fin, couronne de fleurs, deux rubans de queue -> Florinelle : plus de rubans, ailes à pétales qui brillent
  ESP.Pétalia = ["oiseauAncien", { c: C.vert, c2: C.rose, cTete: 0xe8e070, cAiles: 0x3a9a48, cJoues: 0xf4c870, bec: "fin", cBec: 0x3a2a2a, cPattes: 0x7a5a3a, jambe: 0.22, tete: 1.1, grosYeux: true, queue: "rubans", cQueue: 0x4fbe5a, cFleur: C.rose, fx: ["couronneFleurs"], cCoeur: 0xfff0a0 }];
  GP.Pétalia = { rond: false, c: 0x3fae5a, cTete: 0xf0e060, cAiles: 0x2f8a4a, cCouv: 0xf06a98, bandesAiles: 0xf06a98, rubanK: 1.15, fleurK: 1.3, cFleur: 0xf06a98, plumesAiles: 3, jambe: 0.3, cou: 0.1 };

  // =====================================================================================================
  // lezardAncien : lézard à quatre pattes articulées (haut, coude, main à doigts), tête souriante, queue en perles, crête / collerette / casque
  // =====================================================================================================
  function lezardAncien(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, d = o.fx || [], cP = o.cPattes ?? c, yH = 0.56 + 0.08 * f2;
    boule(g, 0.45, c, 0, 0.46, 0, 0.8, 0.55, 1.6);                                                                                   // le corps
    boule(g, 0.38, c2, 0, 0.36, 0.05, 0.7, 0.4, 1.3);                                                                                 // le ventre
    boule(g, 0.3, c, 0, 0.5, 0.58, 0.85, 0.8, 1.0);                                                                                   // le cou
    // ---- les pattes : cuisse vers l'extérieur, coude, main à trois doigts griffus ----
    for (const sx of COTES) for (const av of [1, -1]) {
      const n0 = g.children.length, Z = av * 0.4;
      lien(g, [sx * 0.34, 0.42, Z], [sx * 0.6, 0.26, Z + 0.02 * av], 0.1, 0.08, cP, 8);
      boule(g, 0.085, cP, sx * 0.6, 0.26, Z + 0.02 * av);
      lien(g, [sx * 0.6, 0.26, Z + 0.02 * av], [sx * 0.62, 0.07, Z + 0.07 * av], 0.075, 0.065, cP, 7);
      boule(g, 0.08, o.cMains ?? cP, sx * 0.62, 0.045, Z + 0.1 * av, 1.15, 0.5, 1.3);
      for (const dd of [-1, 0, 1]) { boule(g, 0.032, o.cMains ?? cP, sx * 0.62 + dd * 0.07, 0.04, Z + 0.22 * av, 1, 0.7, 1.3); pointe(g, 0.014, 0.05, C.creme, sx * 0.62 + dd * 0.07, 0.04, Z + 0.28 * av, Math.PI / 2 * av, 0, 0, 4); }
      marq(g, n0, "patte" + (av > 0 ? "Av" : "Ar") + (sx > 0 ? "G" : "D"));
    }
    // ---- la tête ----
    let n0 = g.children.length;
    boule(g, 0.3, o.cTete ?? c, 0, yH, 0.85, 1, 0.78, 1.15);
    boule(g, 0.19, o.cMuseau ?? c, 0, yH - 0.05, 1.15, 0.95, 0.7, 1.15);
    for (const s of COTES) { boule(g, 0.075, o.cJoues ?? 0xf5a090, s * 0.2, yH - 0.08, 1.0, 1, 0.8, 0.5); boule(g, 0.025, 0x2a2020, s * 0.06, yH - 0.01, 1.3, 1, 1, 0.6); }
    courbe(g, [[-0.14, yH - 0.1, 1.27], [0, yH - 0.13, 1.32], [0.14, yH - 0.1, 1.27]], 0.011, 0.011, 0x3a2420, 4);
    if (o.tourelles) for (const s of COTES) boule(g, 0.15, c, s * 0.21, yH + 0.14, 0.98, 1, 1, 1);
    yeux(g, 0.21, yH + 0.15, 1.04, 0.075, true);
    if (o.casque) { pointe(g, 0.2, 0.3, o.cCasque ?? c, 0, yH + 0.25, 0.72, -0.5, 0, 0, 6); if (grand) for (let i = 0; i < 3; i++) pic(g, 0.04, 0.16, o.cCasque ?? c, 0, yH + 0.3 - i * 0.06, 0.62 - i * 0.12, 0, 1, -0.6, 5); }
    if (o.gorge) lueur(g, 0.13, o.gorge, 0, yH - 0.2, 0.98, 0.6, 1.0, 0.9, 0.3);
    if (o.collerette) {                                                                                                               // la collerette déployée derrière la tête
      const k = 1 + 0.25 * f2;
      boule(g, 0.36 * k, o.collerette, 0, yH + 0.03, 0.6, 1.25, 1.2, 0.12);
      for (const s of COTES) { boule(g, 0.14 * k, o.cCollerette ?? C.jaune, s * 0.3 * k, yH + 0.03, 0.58, 1, 1.1, 0.2); lueur(g, 0.05 * k, o.cCollerette ?? C.jaune, s * 0.32 * k, yH + 0.03, 0.55, 1, 1.1, 0.5, 0.45); }
    }
    marq(g, n0, "tete");
    // ---- la queue ----
    n0 = g.children.length;
    if (o.queueEnroulee) {                                                                                                            // queue de caméléon : s'effile et s'enroule
      const pts = []; for (let i = 0; i <= 12; i++) { const a = i * 0.5; pts.push([0, 0.46 + Math.sin(a) * 0.28 * Math.min(1, i / 3), -0.62 - Math.cos(a) * 0.3 * (i / 12) - i * 0.045]); }
      courbe(g, pts, 0.15, 0.03, c, 7); boule(g, 0.15, c, 0, 0.46, -0.6);
    } else {
      const pts = []; for (let i = 0; i <= 9; i++) pts.push([Math.sin(i * 0.5) * 0.14, 0.4 - i * 0.012, -0.6 - i * 0.2]);
      courbe(g, pts, 0.17, 0.025, c, 7); boule(g, 0.17, c, 0, 0.4, -0.6);
    }
    if (o.lueurQueue) lueur(g, 0.06, o.lueurQueue, o.queueEnroulee ? 0 : Math.sin(9 * 0.5) * 0.14, o.queueEnroulee ? 0.76 : 0.29, o.queueEnroulee ? -1.1 : -2.45, 1, 1.2, 1.3, 0.6);
    marq(g, n0, "queue");
    // ---- dos ----
    if (o.crete) for (let i = 0; i < (grand ? 9 : 5); i++) pointe(g, 0.06, grand ? 0.34 : 0.18, o.crete, 0, 0.74, 0.6 - i * 0.2, 0, 0, 0, 5);
    if (o.dosBraise) for (let i = 0; i < (grand ? 6 : 3); i++) lueur(g, 0.09, o.dosBraise, Math.sin(i * 1.7) * 0.12, 0.76, 0.5 - i * 0.22, 1.4, 0.5, 1.3, 0.5);
    if (o.cFeuilles) for (let i = 0; i < (grand ? 8 : 4); i++) for (const s of COTES) { const m = boule(g, 0.1, o.cFeuilles, s * (0.14 + (i % 2) * 0.08), 0.72, 0.5 - i * 0.2, 1.3, 0.3, 1.0); m.rotation.z = -s * 0.5; }
    if (o.rayures) for (let i = 0; i < 4; i++) for (const s of COTES) boule(g, 0.07, o.rayures, s * 0.33, 0.52, 0.4 - i * 0.3, 0.5, 1.8, 0.5);
    for (let i = 0; i < 4; i++) for (const s of COTES) boule(g, 0.07, o.cEcailles ?? c2, s * 0.2, 0.66 - Math.abs(i - 1.5) * 0.015, 0.4 - i * 0.26, 1, 0.45, 1.35).rotation.z = -s * 0.5;
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yH + 0.05, 0.85, 0.3, 0.5, 0.6, -0.5);
    return g;
  }
  FORMES.lezardAncien = lezardAncien;
  ANIM.lezardAncien = () => ({ mode: "quad", p: _anPattesquad({ tete: [0, 0.5, 0.55], queue: [0, 0.5, -0.6] }, 0.38, 0.42, 0.4, -0.4), c() { return null; } });


  // ----- Flamichon : salamandre-lézard rouge à crête et collerette de braise -> Ardéon : grande collerette, dos en braises, bout de queue qui brille
  ESP.Flamichon = ["lezardAncien", { c: C.rouge, c2: C.orange, cPattes: 0xc04030, cMains: 0xe87a3a, crete: C.orange, collerette: C.orange, cCollerette: C.jaune, cJoues: 0xffb070 }];
  GP.Flamichon = { dosBraise: C.orange, crete: C.orange, lueurQueue: 0xffb040, cEcailles: 0xf0a040 };
  // ----- Lierrot : petit caméléon vert, queue enroulée, casque et feuilles -> Lianéléon : crête de feuilles, rayures, bout de queue fleuri qui brille
  ESP.Lierrot = ["lezardAncien", { c: C.vert, c2: C.vertClair, cPattes: 0x449a3a, queueEnroulee: true, casque: true, cCasque: 0x3f9a3a, cFeuilles: C.vertFonce, tourelles: true, cJoues: 0xf0b0a0 }];
  GP.Lierrot = { c: 0x3fa040, rayures: 0x2a7a2c, cFeuilles: 0x2a8a30, lueurQueue: 0xb8f070, gorge: 0xd8f0a0, cBoutQueue: 0x7ac85a };

  // =====================================================================================================
  // crabeAncien : crabe à six pattes articulées (haut, genou, bas pointu), bras à pince, yeux sur tiges, sourire ; coquille de bernard-l'ermite possible
  // =====================================================================================================
  function crabeAncien(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, f2 = grand ? 1 : 0, cPi = o.cPinces ?? c, cPa = o.cPattes ?? c, d = o.fx || [];
    if (o.bernard) for (let i = 0; i < 6; i++) { const a = i * 0.9, r = (0.55 - i * 0.07) * (1 + 0.1 * f2); boule(g, r, i % 2 ? o.coquille : C.creme, 0, 0.62 + Math.sin(a) * 0.25, -0.35 + Math.cos(a) * 0.25, 0.85, 1, 1); }
    if (o.bernard) lueur(g, 0.07, o.cPerleCoq ?? 0xfff0d8, 0, 0.62, -0.35, 1, 1, 1, 0.4);
    boule(g, 0.6, c, 0, 0.45, 0.1, 1.2, 0.45, 0.85);                                                                               // la carapace
    boule(g, 0.55, c2, 0, 0.38, 0.1, 1.1, 0.25, 0.8);                                                                               // le dessous
    for (let i = 0; i < 3; i++) boule(g, 0.1, o.cBosses ?? c2, (i - 1) * 0.28, 0.6 - Math.abs(i - 1) * 0.04, 0.12 - (i % 2) * 0.22, 1, 0.55, 1);
    // ---- six pattes : cuisse montante, genou, patte qui descend en pointe ----
    for (const s of COTES) for (const [r, zk] of [["Ar", -0.17], ["Mi", 0.05], ["Av", 0.27]]) {
      const n0 = g.children.length;
      lien(g, [s * 0.5, 0.4, zk * 0.8], [s * 0.98, 0.55, zk * 1.5], 0.055, 0.05, cPa, 6);
      boule(g, 0.065, cPa, s * 0.98, 0.55, zk * 1.5);
      lien(g, [s * 0.98, 0.55, zk * 1.5], [s * 1.28, 0.05, zk * 1.75], 0.05, 0.028, cPa, 6);
      pointe(g, 0.035, 0.08, o.cBouts ?? cPa, s * 1.28, 0.03, zk * 1.75, Math.PI, 0, 0, 5);
      marq(g, n0, "patte" + r + (s > 0 ? "G" : "D"));
    }
    // ---- bras et pinces ----
    for (const s of COTES) {
      const n0 = g.children.length, t = (grand ? 0.26 : 0.21) * (o.pincesK || 1);
      lien(g, [s * 0.45, 0.5, 0.45], [s * 0.66, 0.6, 0.72], 0.09, 0.075, cPa, 7);
      boule(g, 0.09, cPa, s * 0.66, 0.6, 0.72);
      lien(g, [s * 0.66, 0.6, 0.72], [s * 0.74, 0.65, 0.9], 0.075, 0.07, cPa, 7);
      boule(g, t, cPi, s * 0.76, 0.68, 0.98, 1, 0.8, 1.25);                                                                          // la paume
      pointe(g, t * 0.42, t * 1.3, cPi, s * 0.76, 0.8, 1.28, Math.PI / 2 - 0.12);                                                      // la pince : deux doigts
      pointe(g, t * 0.38, t * 1.1, cPi, s * 0.76, 0.58, 1.24, Math.PI / 2 + 0.15);
      if (d.includes("lueurPinces")) lueur(g, t * 0.3, o.cLueur ?? 0xffa040, s * 0.76, 0.69, 1.3, 1, 1, 1, 0.5);
      marq(g, n0, "pince" + (s > 0 ? "G" : "D"));
    }
    // ---- yeux sur tiges, sourire, joues ----
    for (const s of COTES) {
      lien(g, [s * 0.15, 0.55, 0.62], [s * 0.17, 0.82, 0.66], 0.03, 0.028, cPa, 5);
      boule(g, 0.075, 0xffffff, s * 0.17, 0.88, 0.68); boule(g, 0.052, 0x18181c, s * 0.17, 0.89, 0.74, 1, 1, 1, true); boule(g, 0.016, 0xffffff, s * 0.185, 0.905, 0.78);
      boule(g, 0.06, o.cJoues ?? 0xf5a090, s * 0.28, 0.5, 0.8, 1, 0.7, 0.5);
    }
    courbe(g, [[-0.12, 0.46, 0.93], [0, 0.43, 0.96], [0.12, 0.46, 0.93]], 0.012, 0.012, 0x3a2420, 4);
    for (const k of [0, 1]) for (const s of COTES) pic(g, 0.05, 0.17, c, s * 0.62, 0.5, k * 0.38, s, 0.15, 0, 5);                         // les épines du bord
    if (o.perles) for (let i = 0; i < (grand ? 9 : 4); i++) lueur(g, 0.07, o.perles, Math.sin(i * 2.4) * 0.5, 0.6 + Math.cos(i * 1.9) * 0.04, 0.1 + Math.cos(i * 2.4) * 0.28, 1, 0.8, 1, 0.35);
    if (o.braises) for (let i = 0; i < (grand ? 8 : 4); i++) for (const s of COTES) lueur(g, 0.07, C.orange, s * (0.2 + 0.25 * (i % 2)), 0.66, 0.35 - i * 0.12, 1, 0.5, 1, 0.5);
    if (d.includes("stalactites")) {                                                                                                     // des pointes de glace sur la carapace et sous les pinces, bouts qui brillent doucement
      const nn = grand ? 7 : 4;
      for (let i = 0; i < nn; i++) {
        const a = i * 2.4, x = Math.sin(a) * 0.38, z = 0.1 + Math.cos(a) * 0.25, h = (0.2 + 0.08 * (i % 3)) * (1 + 0.3 * f2);
        const m = pic(g, 0.06, h, o.cStal ?? 0xd8f1fb, x, 0.6, z, x * 0.6, 1, (z - 0.1) * 0.6, 6); m.material = new THREE.MeshPhongMaterial({ color: o.cStal ?? 0xd8f1fb, shininess: 100 });
        lueur(g, 0.025, 0xbfe8ff, x + x * 0.6 * h * 0.35, 0.6 + h * 0.95, z + (z - 0.1) * 0.6 * h * 0.35, 1, 1.2, 1, 0.55);
      }
      for (const s of COTES) for (const dx of [-1, 0, 1]) pic(g, 0.032, 0.11 + 0.05 * f2, o.cStal ?? 0xd8f1fb, s * (0.76 + dx * 0.09), 0.6, 1.02, 0, -1, 0.2, 5);
    }
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, 0.6, 0.7, 0.3, 0.5, 0.4, -0.5);
    return g;
  }
  FORMES.crabeAncien = crabeAncien;
  ANIM.crabeAncien = () => {
    const p = {}, zr = { Ar: -0.15, Mi: 0.07, Av: 0.29 };
    for (const sx of COTES) { for (const r in zr) p["patte" + r + (sx > 0 ? "G" : "D")] = [sx * 0.55, 0.45, zr[r]]; p["pince" + (sx > 0 ? "G" : "D")] = [sx * 0.45, 0.5, 0.45]; }
    return { mode: "crabe", p, c() { return null; } };
  };


  // ----- Braisille : crabe rouge aux braises sur la carapace -> Fournacle : grosses pinces à lueur de forge, plus de braises
  ESP.Braisille = ["crabeAncien", { c: C.rouge, c2: C.orange, cPattes: 0xc03a2a, cBouts: 0xffb070, braises: true, cPinces: 0xd8402a }];
  GP.Braisille = { c: 0xc8362a, pincesK: 1.2, fx: ["lueurPinces"], cLueur: 0xffa040 };
  // ----- Coquillou : bernard-l'ermite orange dans sa coquille bleutée -> Nacrabe : crabe nacré à perles qui brillent
  ESP.Coquillou = ["crabeAncien", { c: C.orange, c2: C.creme, cPattes: 0xe07a30, cBouts: 0xfff0d0, bernard: true, coquille: C.bleuClair }, ["crabeAncien", { c: C.blanc, c2: C.rose, cPattes: 0xf0b8c8, cBouts: 0xffffff, cPinces: C.bleuClair, perles: 0xf4eaff, cBosses: 0xf8d8e8, cJoues: 0xf5a8c0 }]];

  // =====================================================================================================
  // LOT 2 (Codeur 282) : Pierre, Terre, Air (quadrupèdes) — mêmes couleurs principales qu'avant, formes soignées
  // =====================================================================================================
  // ----- Graviot : ourson de roche gris-bleu au cristal d'ambre -> Éboulor : rochers moussus et cristaux sur le dos, épaules massives
  ESP.Graviot = ["quadAncien", { c: 0x7b8594, c2: 0xc7ccd4, cMuseau: 0xc7ccd4, cPieds: 0x56606e, cBas: 0x606a78, L: 0.95, H: 0.8, W: 0.9, jambe: 0.26, jl: 0.15, tete: 1.25, museau: 0.4, oreilles: "rondes", oreillesK: 1.1, cOreillesInt: 0xc7ccd4,
    queue: "courte", griffes: true, grosYeux: true, nez: 1.5, cNez: 0x2a2e36, fx: ["cristalFront"], cCristal: 0xffb050, cristalK: 0.9 }];
  GP.Graviot = { c: 0x6d7786, cBas: 0x4e5866, L: 1.15, H: 0.98, W: 1.05, jambe: 0.32, tete: 1.0, fx: ["cristalFront", "rochersDos", "cristauxDos"], cRochers: 0x5a6270, cMousse: 0x6a9a4a, cristalK: 1.2 };
  // ----- Marbrette : lionceau de marbre blanc aux taches grises, queue au bout d'or -> Marbrelion : crinière blanche aux mèches dorées
  ESP.Marbrette = ["quadAncien", { c: 0xece8e0, c2: 0xffffff, cMuseau: 0xffffff, ventre: true, cPattes: 0xe4dfd6, cBas: 0xdcd6cc, cPieds: 0xdcd6cc, L: 0.9, H: 0.68, W: 0.62, jambe: 0.36, jl: 0.1, tete: 1.25, museau: 0.35, oreilles: "rondes", oreillesK: 0.9, cOreillesInt: 0xe8b8b0,
    queue: "chat", cQueue: 0xece8e0, cBoutQueue: 0xffc860, grosYeux: true, fx: ["taches", "moustaches"], cTaches: 0xa09ea8, rTaches: 0.06, cMoustaches: 0xffffff }];
  GP.Marbrette = { L: 1.12, H: 0.82, W: 0.74, jambe: 0.46, tete: 1.05, queueK: 1.15, fx: ["criniereRonde", "taches", "moustaches"], cCriniere: 0xf4f0ea, cBoutCriniere: 0xffc860, criniereK: 1.05, rTaches: 0.07 };
  // ----- Basaltin : chevreau de basalte aux cornes en crochet et aux hexagones de braise -> Basaltor : grandes cornes annelées, barbe
  ESP.Basaltin = ["quadAncien", { c: 0x4a4d57, c2: 0x7b7f8c, cMuseau: 0x7b7f8c, cPattes: 0x4a4d57, cBas: 0x33353d, L: 0.9, H: 0.72, W: 0.55, jambe: 0.5, jl: 0.085, cou: 0.1, tete: 1.2, museau: 0.8, oreilles: "mule", oreillesK: 1.0, cOreillesInt: 0xc89090, sabots: true, cSabots: 0x25262c,
    queue: "courte", cQueue: 0x4a4d57, grosYeux: true, fx: ["cornesChevre", "barbe", "taches"], cCornes: 0xe8dcc0, cornesK: 0.8, cBarbe: 0x7b7f8c, cTaches: 0xff9a50, tachesLueur: true, rTaches: 0.045, posTaches: [[-0.4, 0.7], [0.0, 0.9], [0.4, 0.6]] }];
  GP.Basaltin = { L: 1.05, H: 0.82, jambe: 0.62, tete: 1.05, cornesK: 1.6, cBoutCornes: 0xffb060, fx: ["cornesChevre", "barbe", "taches", "poilsDos"], cPoils: 0x33353d, poilsK: 0.7, posTaches: [[-0.55, 0.7], [-0.25, 0.95], [0.05, 0.6], [0.3, 0.95], [0.55, 0.65]], rTaches: 0.055 };
  // ----- Mottinet : taupe velours aux pelles roses, une pépite d'or entre les pattes -> Glaisor : grandes pelles, mottes d'argile sur le dos
  ESP.Mottinet = ["quadAncien", { c: 0x7a5a48, c2: 0xe8b8b8, cMuseau: 0xf0a8b0, cPieds: 0xf0a8b0, cPattes: 0x6a4c3c, L: 0.95, H: 0.75, W: 0.85, jambe: 0.14, jl: 0.13, tete: 0.95, museau: 1.3, groin: true, cGroin: 0xf4a0aa, oreilles: "aucune", queue: "courte", grosYeux: false, pelles: true,
    fx: ["perle"], cPerle: 0xffc860 }];
  GP.Mottinet = { L: 1.15, H: 0.95, W: 1.0, jambe: 0.17, tete: 0.9, pellesK: 1.35, fx: ["perle", "boueDos", "favoris"], cBoue: 0xa87858, cBulle: 0xffc860, cFavoris: 0xe8b8b8 };
  // ----- Lapiterre : lapin de terre brun aux oreilles tombantes (bout doré) -> Garenneux : oreilles plus grandes, mottes sur le dos, joues fournies
  ESP.Lapiterre = ["quadAncien", { c: 0x9a6a48, c2: CR, cMuseau: CR, cPattes: 0x8a5c3c, cBas: 0x7a4e32, cuisseK: 1.35, L: 0.88, H: 0.78, W: 0.78, jambe: 0.24, jl: 0.1, tete: 1.25, museau: 0.25, oreilles: "mule", oreillesK: 1.25, cOreilles: 0x8a5c3c, cOreillesInt: 0xe8b8a8, oreillesLueur: 0xffc060,
    queue: "lapin", cPompon: CR, cQueue: CR, grosYeux: true, fx: ["taches", "moustaches"], cTaches: 0xc8946a, rTaches: 0.06, cMoustaches: CR }];
  GP.Lapiterre = { c: 0x8a5c3c, L: 1.05, H: 0.9, W: 0.88, jambe: 0.3, tete: 1.05, oreillesK: 1.6, fx: ["boueDos", "moustaches", "favoris"], cBoue: 0x9a6a48, cBulle: 0xffc060, cFavoris: CR, cTaches: null };
  // ----- Sabloux : fennec de sable aux immenses oreilles, étoile dorée au front -> Dunastre : oreilles géantes, collerette crème, queue en panache
  ESP.Sabloux = ["quadAncien", { c: 0xe6c88e, c2: CR, cMuseau: CR, ventre: true, cPattes: 0xe6c88e, cBas: 0xd8b878, L: 0.8, H: 0.62, W: 0.52, jambe: 0.4, jl: 0.085, tete: 1.25, museau: 0.4, oreilles: "pointues", oreillesK: 2.0, cOreillesInt: 0xf0b8a0,
    queue: "pinceau", cQueue: 0xe6c88e, queueK: 0.8, cBoutQueue: 0x6a5a4a, grosYeux: true, fx: ["flammeFront", "moustaches"], cFlamme: 0xffd870, cMoustaches: CR }];
  GP.Sabloux = { c: 0xdcb878, L: 0.95, H: 0.72, W: 0.6, jambe: 0.5, tete: 1.1, oreillesK: 2.5, queueK: 1.15, fx: ["flammeFront", "moustaches", "collerette", "favoris"], cCollerette: 0xf6ead0, cFavoris: 0xf6ead0 };
  // ----- Creusot : blaireau gris au masque blanc rayé de noir, éclat d'argent au front -> Creusaure : longs poils en jupe, grandes griffes
  ESP.Creusot = ["quadAncien", { c: 0x6b6e76, c2: 0xaeb2ba, cTete: 0xf6f6f6, cMuseau: 0xf6f6f6, cPattes: 0x3a3c44, cBas: 0x2a2c32, cPieds: 0x2a2c32, L: 1.1, H: 0.62, W: 0.85, jambe: 0.18, jl: 0.12, tete: 1.15, museau: 0.9, oreilles: "petites", cOreilles: 0xf6f6f6, cOreillesInt: 0xd8d8d8,
    queue: "courte", cQueue: 0x6b6e76, griffes: true, grosYeux: true, fx: ["rayuresTete", "flammeFront"], cFlamme: 0xdfe8ff }];
  GP.Creusot = { L: 1.3, H: 0.74, W: 1.0, jambe: 0.22, tete: 1.05, fx: ["rayuresTete", "flammeFront", "jupe", "favoris"], cJupe: 0x8a8d96, cFavoris: 0xffffff, c: 0x5e616a };
  // ----- Boueton : cochon rose aux taches de boue et à l'anneau doré -> Bourbouffle : grand cochon gris-violet, mottes sur le dos, petites défenses
  ESP.Boueton = ["quadAncien", { c: 0xf0a8b8, c2: 0xf8d0d8, cMuseau: 0xe58aa5, L: 1.0, H: 0.85, W: 0.9, jambe: 0.22, jl: 0.12, tete: 1.25, museau: 0.5, groin: true, cGroin: 0xf4a0b0, oreilles: "tombantes", oreillesK: 1.2, cOreillesInt: 0xf0b0c0, sabots: true, cSabots: 0x8a5a48,
    queue: "sanglier", cQueue: 0xf0a8b8, cPompon: 0xf0a8b8, grosYeux: true, fx: ["taches", "anneauNez"], cTaches: 0x8a6a4a, rTaches: 0.085, posTaches: [[-0.5, 0.6], [-0.05, 0.9], [0.4, 0.5], [0.0, 0.3]] }];
  GP.Boueton = { c: 0x9a8a9a, c2: 0xb8a8b4, cMuseau: 0xb09aa6, cGroin: 0xc0a4b0, cOreillesInt: 0xb09aa6, L: 1.4, H: 1.1, W: 1.2, jambe: 0.25, jl: 0.15, tete: 1.1, fx: ["taches", "anneauNez", "boueDos", "defenses"], cTaches: 0x6a5a4a, defensesK: 0.5, cBoutDefenses: 0xffd070, cBoue: 0x7a6a58, cBulle: 0xffd070 };
  // ----- Steppon : veau de bison à la frange de poils et au front doré -> Bisonnaire : bosse, cornes au bout d'or, barbe et jupe de laine
  ESP.Steppon = ["quadAncien", { c: 0xa06a3a, c2: 0xc89a64, cMuseau: 0x6a4a30, cPattes: 0x7a4e2c, cBas: 0x6a4428, L: 1.05, H: 0.82, W: 0.78, jambe: 0.4, jl: 0.12, tete: 1.25, museau: 0.6, oreilles: "petites", oreillesK: 1.1, cOreillesInt: 0xe0b888, sabots: true, cSabots: 0x2a1c14,
    queue: "pompon", cQueue: 0x7a4e2c, cPompon: 0x4a3020, grosYeux: true, fx: ["frange", "boutonsCornes", "flammeFront"], cFrange: 0x6a4428, cCornes: 0xe8d8b0, cFlamme: 0xffc850 }];
  GP.Steppon = { c: 0x8a5632, c2: 0xb08050, L: 1.35, H: 1.08, W: 1.0, jambe: 0.45, jl: 0.15, tete: 1.1, fx: ["frange", "cornes", "bosseEpaule", "jupe", "barbe", "flammeFront"], frangeK: 1.6, cornesK: 0.7, cCornes: 0xe8d8b0, cBoutCornes: 0xffc850, cJupe: 0x4a3020, cBarbe: 0x4a3020, cFrange: 0x4a3020 };
  // ----- Séismot : éléphanteau taupe aux grandes oreilles roses, cristal d'ambre -> Séismaure : défenses baguées d'or, grandes oreilles, trompe longue
  ESP.Séismot = ["quadAncien", { c: 0x9a8c84, c2: 0xc0b4a8, cMuseau: 0x9a8c84, cPattes: 0x9a8c84, cBas: 0x8a7c74, cPieds: 0x8a7c74, L: 1.0, H: 0.9, W: 0.85, jambe: 0.36, jl: 0.17, tete: 1.35, museau: 0.15, oreilles: "elephant", oreillesK: 1.1, cOreilles: 0x9a8c84, cOreillesInt: 0xe8b0a8,
    queue: "fine", cQueue: 0x8a7c74, grosYeux: true, pilier: true, fx: ["trompe", "cristalFront"], cCristal: 0xffa840, cristalK: 0.8 }];
  GP.Séismot = { L: 1.35, H: 1.15, W: 1.05, jambe: 0.5, jl: 0.2, tete: 1.25, oreillesK: 1.3, trompeK: 1.15, fx: ["trompe", "defensesEl", "cristalFront"], defensesK: 1.0, oreillesLueur: 0xffa840, cristalK: 1.1, c: 0x8c7e76 };
  // ----- Nuageon : agneau-nuage blanc aux oreilles bleutées -> Cumulor : bélier-nuage, cornes en spirale, flocons plus gros
  ESP.Nuageon = ["quadAncien", { c: 0xeef2f8, c2: 0xffffff, cTete: 0xc8d2e0, cMuseau: 0xc8d2e0, cPattes: 0xb8c4d6, cBas: 0xa8b4c8, L: 0.95, H: 0.8, W: 0.82, jambe: 0.34, jl: 0.1, tete: 1.2, museau: 0.35, oreilles: "tombantes", oreillesK: 1.1, cOreilles: 0xc8d2e0, cOreillesInt: 0xe8b8c0, sabots: true, cSabots: 0x6a7488,
    queue: "courte", cQueue: 0xffffff, grosYeux: true, fx: ["laine", "laineTete"], cLaine: 0xf6f9fd, cLaineLueur: 0xb8e4ff, laineK: 1.0 }];
  GP.Nuageon = { c: 0xe6ecf4, cTete: 0x9aa8c0, cMuseau: 0x9aa8c0, cOreilles: 0x9aa8c0, L: 1.15, H: 0.95, W: 1.0, jambe: 0.42, tete: 1.0, fx: ["laine", "laineTete", "cornesBelier"], cLaine: 0xf2f6fb, cLaine2: 0xaab6cc, laineK: 1.2, cCornes: 0xd8c590, cBoutCornes: 0xaee4ff, cornesK: 1.0 };
  // ----- Voletin : écureuil volant gris aux grands yeux, peau crème -> Planarque : peau largement tendue qui brille sur le bord
  ESP.Voletin = ["quadAncien", { c: 0xa9a9b4, c2: CR, cMuseau: CR, ventre: true, cPattes: 0x9a9aa6, cBas: 0x8a8a98, L: 0.85, H: 0.6, W: 0.55, jambe: 0.28, jl: 0.085, tete: 1.3, museau: 0.25, oreilles: "grandesRondes", oreillesK: 0.7, cOreillesInt: 0xf0b8b8,
    queue: "pinceau", cQueue: 0x8a8a98, queueK: 0.8, cBoutQueue: 0xb8f0ff, grosYeux: true, fx: ["membrane", "moustaches"], cMembrane: 0xf0e6c8, cBord: 0xbfeaff, membraneK: 0.7, cMoustaches: CR }];
  GP.Voletin = { L: 1.0, H: 0.68, W: 0.6, jambe: 0.34, tete: 1.15, membraneK: 1.5, queueK: 1.1, fx: ["membrane", "moustaches", "favoris"], cFavoris: CR };


  // =====================================================================================================
  // LOT 2, suite (Codeur 284) : les oiseaux (Air), mêmes couleurs principales qu'avant
  // =====================================================================================================
  // ----- Grenatin : petit martin-pêcheur rouge à la tête bleue et au long bec noir, mèche qui brille -> Grenarque : huppe rouge, ailes aux couvertures lumineuses, longue queue
  ESP.Grenatin = ["oiseauAncien", { c: C.rouge, c2: C.orange, cAiles: 0xc8302a, cTete: C.bleuFonce, bec: "long", cBec: C.noir, cPattes: 0xe86a2a, jambe: 0.15, tete: 1.15, grosYeux: true, queue: "courte", cQueue: 0xb82a24, lueurTete: 0x7ac8ff, cCouv: 0xffa050, plumesAiles: 2 }];
  GP.Grenatin = { cTete: 0x1c4a8a, jambe: 0.22, tete: 1.05, cou: 0.1, queue: "longue", cQueue: 0xb82a24, plumesAiles: 4, cBoutAiles: 0x245a9e, cCouv: 0xffb060, fx: ["huppe"], cHuppe: C.rouge, huppeLueur: true, huppeK: 1.2, lueurTete: 0x9ad8ff };
  // ----- Brisette : mésange ronde bleu clair au ventre blanc -> Ventarel : faucon brun au masque sombre, bec crochu, queue longue
  ESP.Brisette = ["oiseauAncien", { rond: true, c: C.bleuClair, c2: C.blanc, cAiles: 0x7ab4e0, bec: "court", cBec: C.orange, cPattes: 0xc88a6a, jambe: 0.15, tete: 1.15, grosYeux: true, queue: "courte", cQueue: 0x6aa6d8, lueurTete: 0xd8f4ff, cCouv: 0xc8ecff, plumesAiles: 2 }];
  GP.Brisette = { rond: false, c: C.brun, c2: C.creme, cAiles: 0x7a5232, cTete: C.grisFonce, bec: "crochu", cBec: C.jaune, cPattes: C.jaune, jambe: 0.28, tete: 1.0, grosYeux: false, masqueNoir: true, queue: "longue", cQueue: 0x6a4428, cCouv: 0xc8ecff, plumesAiles: 4, cBoutAiles: 0x3a2a1c, lueurTete: 0xd8f4ff };
  // ----- Zéphyrin : martinet gris à ventre blanc, ailes ouvertes, queue en fourche -> Zéphyrion : ailes plus larges aux plumes pâles, longs filets de queue
  ESP.Zéphyrin = ["oiseauAncien", { c: C.grisFonce, c2: C.blanc, cAiles: 0x55585f, bec: "court", cBec: C.noir, cPattes: 0x3a3a3e, jambe: 0.1, tete: 1.1, grosYeux: true, queue: "fourchue", cQueue: 0x3a3c42, cBoutQueue: 0xb8d8f0, ailesOuvertes: true, aileK: 0.95, plumesAiles: 5, cCouv: 0xbfe8ff, lueurTete: 0xbfe8ff }];
  GP.Zéphyrin = { aileK: 1.25, plumesAiles: 7, cBoutAiles: 0xe8eef6, cAiles: 0x4a4d55, queueK: 1.5, cBoutQueue: 0xe0f4ff, cCouv: 0xaee4ff, tete: 1.0 };
  // ----- Siffloton : poussin rond brun clair au bec jaune -> Sifflaigle : aigle brun à tête blanche, queue en éventail blanc, grandes ailes
  ESP.Siffloton = ["oiseauAncien", { rond: true, c: C.brunClair, c2: C.creme, cAiles: 0xa8825a, bec: "court", cBec: C.jaune, cPattes: C.jaune, jambe: 0.12, tete: 1.15, grosYeux: true, queue: "courte", cQueue: 0xa8825a, lueurTete: 0xffe08a, fx: ["duvet"], cCouv: 0xffe08a, plumesAiles: 2 }];
  GP.Siffloton = { rond: false, c: C.brun, c2: C.brun, cAiles: 0x5a3a22, cTete: C.blanc, bec: "crochu", cBec: C.jaune, cPattes: C.jaune, jambe: 0.3, tete: 1.0, grosYeux: false, queue: "eventail", cQueue: C.blanc, ailesOuvertes: true, aileK: 1.0, plumesAiles: 6, cBoutAiles: 0x3a2412, culotte: 0xc8a068, cCouv: 0xffd070, lueurTete: 0xffe08a, fx: [] };
  // ----- Mouettin : mouette blanche aux ailes grises, bout noir, pattes orange -> Albatroce : très grandes ailes déployées, bec crochu jaune
  ESP.Mouettin = ["oiseauAncien", { c: C.blanc, c2: C.blanc, cAiles: C.grisClair, bec: "court", cBec: C.jaune, cPattes: C.orange, jambe: 0.2, tete: 1.1, grosYeux: true, queue: "courte", cQueue: C.blanc, bandesAiles: C.grisFonce, plumesAiles: 3, cBoutAiles: C.grisFonce, cCouv: 0xc8ecff, lueurTete: 0xc8ecff }];
  GP.Mouettin = { bec: "crochu", ailesOuvertes: true, aileK: 1.3, plumesAiles: 7, cBoutAiles: 0x3a3c44, cAiles: 0xc8ced6, bandesAiles: null, queue: "eventail", cQueue: C.blanc, jambe: 0.26, tete: 1.0, cCouv: 0xaee4ff, lueurTete: 0xc8ecff };
  // ----- Cigognot : cigogne blanche aux ailes noires, long bec et pattes rouges -> Cigognelle : cou et pattes plus longs, plumes de jabot, bout d'ailes brillant
  ESP.Cigognot = ["oiseauAncien", { c: C.blanc, c2: C.blanc, cAiles: C.noir, cou: 0.3, coS: true, jambe: 0.5, genou: true, cGenou: 0xe04a3a, bec: "long", cBec: C.rouge, cPattes: C.rouge, tete: 1.05, grosYeux: true, queue: "courte", cQueue: C.noir, plumesAiles: 3, cBoutAiles: C.noir, cCouv: 0xffb0a0, lueurTete: 0xffb0a0 }];
  GP.Cigognot = { jambe: 0.95, cou: 0.65, tete: 1.0, plumesAiles: 5, cBoutAiles: 0x1a1a1e, fx: ["jabot"], cJabot: C.blanc, queue: "relevee", cQueue: C.blanc, cCouv: 0xffa090, lueurTete: 0xffb0a0 };
  // ----- Chouettin : chouette ronde brun clair, disque facial crème, aigrettes, yeux ambrés -> Mistraldor : plumage brun sombre, grandes aigrettes, ailes à couvertures lumineuses
  ESP.Chouettin = ["oiseauAncien", { rond: true, c: C.brunClair, c2: C.creme, cAiles: 0xa8825a, bec: "crochu", cBec: C.grisFonce, grosYeux: true, aigrettes: true, cAigrettes: 0xa8825a, cPattes: C.beige, jambe: 0.1, tete: 1.25, disque: true, cDisque: 0xf6ead0, yeuxLueur: 0xffc040, queue: "courte", cQueue: 0xa8825a, plumesAiles: 2, culotte: C.creme }];
  GP.Chouettin = { c: C.brun, c2: C.creme, cAiles: 0x6a4428, cAigrettes: 0x6a4428, tete: 1.1, jambe: 0.14, plumesAiles: 4, cBoutAiles: 0x3a2412, cCouv: 0xffd070, cDisque: 0xf0dcb8, queue: "longue", cQueue: 0x6a4428 };


  // ----- Silexin : lézard de silex gris, crête d'ambre, gorge lumineuse -> Silexorne : casque de silex, crête plus grande, braises d'ambre sur le dos
  ESP.Silexin = ["lezardAncien", { c: C.gris, c2: C.grisClair, cPattes: 0x7a7e86, cMains: 0x5a5e66, crete: 0xe0a030, gorge: 0xffc860, cJoues: 0xf0b8a0, cEcailles: C.grisClair, lueurQueue: 0xffc860 }];
  GP.Silexin = { c: 0x7a7e86, c2: 0xc0c4cc, crete: 0xe8a830, casque: true, cCasque: 0x5a5e66, dosBraise: 0xffb040, gorge: 0xffd070, cMains: 0x4a4e56, cEcailles: 0xa8acb4 };
  // ----- Galetou : tortue de galet gris, plaques hexagonales au cœur d'ambre -> Rochenard : carapace sombre, rochers moussus et cristaux
  ESP.Galetou = ["tortueAncien", { c: C.gris, c2: C.grisClair, cPieds: 0x8a8e96, cBord: C.grisClair, fx: ["hexagones"], cHexa: C.grisFonce, cAmbre: 0xffb050 },
    ["tortueAncien", { c: C.grisFonce, c2: C.gris, cPieds: 0x6a6e76, cBord: 0x7a7e86, fx: ["rochers"], cRoche: 0x6a6e78, cMousse: 0x6a9a4a, cCristal: 0xffb050 }]];


  // =====================================================================================================
  // LOT 2, suite (Codeur 284) : Pierre et Terre, mammifères à piquants, à armure, à pelage
  // =====================================================================================================
  // ----- Quartzou : hérisson gris aux piquants de quartz blanc, bouts qui brillent -> Quartzéon : piquants plus longs aux bouts d'acier lumineux
  ESP.Quartzou = ["quadAncien", { c: C.gris, c2: C.beige, cMuseau: C.beige, ventre: true, cPattes: 0xc0a888, cBas: 0xb09878, cPieds: 0xb09878, L: 0.85, H: 0.7, W: 0.75, jambe: 0.2, jl: 0.1, tete: 1.2, museau: 1.2, oreilles: "petites", oreillesK: 0.9, cOreillesInt: 0xe8b8b0,
    queue: "courte", cQueue: C.beige, grosYeux: true, fx: ["piquants"], cPiquants: C.blanc, cPiquants2: 0xd8e8f4, piquantsLueur: 0xbfe8ff, piquantsK: 0.9 }];
  GP.Quartzou = { L: 1.0, H: 0.82, W: 0.88, jambe: 0.24, tete: 1.05, piquantsK: 1.3, cPiquants: C.blanc, cPiquants2: C.acier, piquantsLueur: 0x9ad0ff, fx: ["piquants", "moustaches"], cMoustaches: C.beige };
  // ----- Ardoison : tatou d'ardoise aux bandes articulées, plaque qui brille -> Ardoisaure : plus de bandes, queue épaisse, casque d'ardoise
  ESP.Ardoison = ["quadAncien", { c: C.grisFonce, c2: C.gris, cMuseau: 0x6a6d73, cPattes: 0x55585e, cBas: 0x45484d, cPieds: 0x45484d, L: 1.0, H: 0.62, W: 0.85, jambe: 0.14, jl: 0.11, tete: 1.1, museau: 1.0, oreilles: "petites", oreillesK: 1.0, cOreilles: 0x6a6d73, cOreillesInt: 0xc8a8a0,
    queue: "courte", cQueue: 0x55585e, griffes: true, grosYeux: true, fx: ["armure"], cBande: C.grisFonce, cBande2: C.gris, cPlaque: 0xffb868 }];
  GP.Ardoison = { c: 0x45484d, c2: 0x6a6d73, L: 1.2, H: 0.72, W: 1.0, jambe: 0.16, tete: 1.0, nBandes: 8, cBande: 0x45484d, cBande2: 0x6a6d73, queue: "longueAnnelee", cQueue: 0x55585e, cAnneau: 0x3a3c40, queueK: 1.0, cPlaque: 0xffc878, fx: ["armure", "cristalFront"], cCristal: 0xffb868, cristalK: 0.9 };
  // ----- Marmottin : marmotte brun clair aux grandes dents et à la fleur lumineuse -> Marmoroc : cape de poils sombres, épaules larges
  ESP.Marmottin = ["quadAncien", { c: C.brunClair, c2: C.beige, cMuseau: C.beige, ventre: true, cPattes: 0xa88660, cBas: 0x8a6a48, L: 0.95, H: 0.8, W: 0.9, jambe: 0.16, jl: 0.12, tete: 1.25, museau: 0.35, oreilles: "petites", oreillesK: 0.9, cOreillesInt: 0xe8b8a8,
    queue: "courte", cQueue: 0x8a6a48, grosYeux: true, griffes: true, fx: ["dents", "moustaches", "trefle"], cDents: 0xf6ecc8, cTrefle: 0xffd870, cMoustaches: C.beige }];
  GP.Marmottin = { c: 0x9a7e60, c2: C.beige, cMuseau: C.beige, L: 1.15, H: 0.95, W: 1.05, jambe: 0.2, jl: 0.14, tete: 1.05, fx: ["dents", "moustaches", "bosseEpaule", "jupe", "poilsDos", "trefle"], cJupe: 0x7d684e, cPoils: 0x7d684e, poilsK: 0.9, cDents: 0xf6ecc8, cTrefle: 0xffd870 };
  // ----- Suricou : suricate sable debout sur son cou, masque sombre autour des yeux -> Suricarde : collerette crème, grand cou, bout de queue qui brille
  ESP.Suricou = ["quadAncien", { c: C.sable, c2: C.beige, cMuseau: C.beige, cTete: C.beige, ventre: true, cPattes: 0xc8a878, cBas: 0x6a5238, cPieds: 0x6a5238, L: 0.8, H: 0.6, W: 0.5, jambe: 0.34, jl: 0.085, cou: 0.28, tete: 1.2, museau: 0.6, oreilles: "petites", oreillesK: 0.9, cOreilles: 0x6a5238, cOreillesInt: 0xc89878,
    queue: "pompon", cQueue: C.sable, cPompon: 0x6a5238, grosYeux: true, fx: ["rayuresTete", "moustaches"], cBandes: 0x4a3a2c, cMoustaches: C.beige }];
  GP.Suricou = { L: 0.95, H: 0.7, W: 0.58, jambe: 0.42, cou: 0.5, tete: 1.05, fx: ["rayuresTete", "moustaches", "collerette", "flammeFront"], cCollerette: C.beige, cFlamme: 0xffd870, cBoutQueue: 0xffc860 };
  // ----- Argilou : pangolin d'argile aux écailles de terre cuite, longue queue -> Pangolor : écailles plus grosses, bout lumineux, griffes
  ESP.Argilou = ["quadAncien", { c: C.terre, c2: C.brunClair, cMuseau: 0xc9a070, cTete: C.brunClair, cPattes: 0xa87848, cBas: 0x8a6038, cPieds: 0x8a6038, L: 1.0, H: 0.68, W: 0.7, jambe: 0.18, jl: 0.1, tete: 1.0, museau: 1.6, oreilles: "aucune",
    queue: "loutre", cQueue: 0xb88858, griffes: true, grosYeux: true, fx: ["laine"], cLaine: 0xb8814a, cLaine2: 0xa87040, cLaineLueur: 0xffc878, laineK: 0.8 }];
  GP.Argilou = { L: 1.2, H: 0.82, W: 0.85, jambe: 0.22, tete: 0.9, queueK: 1.15, cBoutQueue: 0xffc060, cLaine: 0xa87040, cLaine2: 0xc08850, cLaineLueur: 0xffc060, laineK: 1.25, fx: ["laine", "cristalFront"], cCristal: 0xffc060, cristalK: 0.8 };


  // =====================================================================================================
  // LOT 3 (Codeur 286) : Électrique, Métal, Glace — les mammifères à quatre pattes (quadAncien)
  // =====================================================================================================
  // ----- Étincelou : louveteau gris-bleu à l'éclair jaune sur le flanc, queue en panache jaune -> Orajor : collerette dorée, favoris, crête de poils qui brillent
  ESP.Étincelou = ["quadAncien", { c: 0xaab4c6, c2: C.jaune, cMuseau: 0xf3e6c8, ventre: true, bavoir: true, cBavoir: 0xf3e6c8, cPattes: 0xaab4c6, cBas: 0x55606e, cPieds: 0x55606e, L: 1.0, H: 0.72, W: 0.62, jambe: 0.46, jl: 0.1, tete: 1.2, museau: 1.5, oreilles: "pointues", oreillesK: 1.2, cOreilles: 0xaab4c6, cOreillesInt: C.jaune,
    queue: "pinceau", cQueue: C.jaune, queueK: 0.9, cBoutQueue: 0xfff4a0, grosYeux: true, fx: ["flammeFront", "moustaches", "eclairs"], cFlamme: 0xffe45a, cEclair: 0xffe45a }];
  GP.Étincelou = { c: 0x95a2b8, cPattes: 0x95a2b8, cOreilles: 0x95a2b8, L: 1.2, H: 0.85, W: 0.72, jambe: 0.58, tete: 1.05, museau: 1.6, oreillesK: 1.5, queueK: 1.3, fx: ["collerette", "favoris", "moustaches", "flammeFront", "eclairs", "criniereDos"], cCollerette: C.jaune, cFavoris: C.jaune, cPoils: C.jaune, cBoutPoils: 0xfff4a0, poilsK: 0.9 };
  // ----- Voltinet : chevreau jaune aux cornes dorées et à la barbiche -> Voltaure : grandes cornes annelées, crête de poils vifs, éclairs pâles sur les flancs
  ESP.Voltinet = ["quadAncien", { c: C.jaune, c2: 0xf3e6c8, cMuseau: 0xf3e6c8, cPattes: 0xe8b82c, cBas: 0xc89a24, L: 0.9, H: 0.72, W: 0.55, jambe: 0.5, jl: 0.085, cou: 0.1, tete: 1.2, museau: 0.8, oreilles: "pointues", oreillesK: 0.9, cOreilles: C.jaune, cOreillesInt: 0xf3e6c8, sabots: true, cSabots: 0x4a3a1c,
    queue: "courte", cQueue: 0xf3e6c8, grosYeux: true, fx: ["cornesChevre", "barbe", "flammeFront"], cCornes: C.or, cBoutCornes: 0xfff0a0, cBarbe: 0xf3e6c8, cFlamme: 0xfff0a0, cornesK: 0.5 }];
  GP.Voltinet = { L: 1.05, H: 0.85, W: 0.62, jambe: 0.62, tete: 1.05, cornesK: 0.85, fx: ["cornesChevre", "barbe", "flammeFront", "eclairs", "criniereDos"], cEclair: 0xfff4c0, cPoils: 0xe8b82c, cBoutPoils: 0xfff0a0, poilsK: 0.8 };
  // ----- Statinou : agneau crème à la toison jaune pâle pleine d'étincelles -> Statobélier : belles cornes en spirale, toison plus gonflée
  ESP.Statinou = ["quadAncien", { c: 0xf6ecd0, c2: C.blanc, cTete: 0xe8d8a8, cMuseau: 0xe8d8a8, cPattes: 0xd8c690, cBas: 0x5a4a2a, L: 1.0, H: 0.85, W: 0.85, jambe: 0.4, jl: 0.1, tete: 1.15, museau: 0.35, oreilles: "tombantes", oreillesK: 1.1, cOreilles: 0xe8d8a8, cOreillesInt: 0xf0b8b0, sabots: true, cSabots: 0x4a3a28,
    queue: "courte", cQueue: 0xf6ecd0, grosYeux: true, fx: ["laine", "laineTete"], cLaine: 0xf8e890, cLaine2: 0xf6ecd0, cLaineLueur: 0xffee70, laineK: 1.0 }];
  GP.Statinou = { L: 1.2, H: 0.98, W: 1.0, jambe: 0.5, tete: 1.0, fx: ["laine", "laineTete", "cornesBelier"], cLaine: 0xf4d850, cLaine2: 0xf8e890, cLaineLueur: 0xfff4a0, laineK: 1.25, cCornes: 0xd8c590, cBoutCornes: 0xffe46a, cornesK: 1.0 };
  // ----- Éclairot : jeune guépard jaune, longues jambes, taches noires et traits sombres -> Éclairion : crinière de poils vifs, collerette crème, plus grand
  ESP.Éclairot = ["quadAncien", { c: C.jaune, c2: 0xf3e6c8, cMuseau: 0xf3e6c8, ventre: true, cPattes: 0xf0c93a, cBas: 0xe8bc30, L: 1.25, H: 0.6, W: 0.52, jambe: 0.5, jl: 0.1, tete: 0.9, museau: 0.5, oreilles: "petites", oreillesK: 1.0, cOreilles: C.jaune, cOreillesInt: 0x3a2a24,
    queue: "chat", cQueue: C.jaune, cBoutQueue: 0xffe86a, grosYeux: true, fx: ["taches", "larmes"], cTaches: 0x2a2a2e, rTaches: 0.048 }];
  GP.Éclairot = { L: 1.5, H: 0.72, W: 0.62, jambe: 0.6, jl: 0.11, tete: 0.85, fx: ["taches", "larmes", "criniereDos", "collerette", "flammeFront"], cPoils: 0xf0c93a, cBoutPoils: 0xfff4a0, poilsK: 0.8, cCollerette: 0xf3e6c8, cFlamme: 0xfff0a0, rTaches: 0.05 };
  // ----- Zigzou : furet jaune très allongé, masque sombre, éclair sur le flanc -> Zigzaguar : plus long, crête de poils, collerette crème
  ESP.Zigzou = ["quadAncien", { c: C.jaune, c2: 0xf3e6c8, cMuseau: 0xf3e6c8, ventre: true, cPattes: 0xe8b82c, cBas: 0x2a2a2e, cPieds: 0x2a2a2e, L: 1.5, H: 0.55, W: 0.5, jambe: 0.22, jl: 0.08, tete: 1.05, museau: 0.8, oreilles: "rondes", oreillesK: 0.9, cOreilles: C.jaune, cOreillesInt: 0xf0b8a0,
    queue: "pinceau", cQueue: C.jaune, queueK: 0.7, cBoutQueue: 0x3a3a40, grosYeux: true, fx: ["rayuresTete", "moustaches", "eclairs"], cBandes: 0x2a2a2e, cEclair: 0xfff0a0 }];
  GP.Zigzou = { L: 1.85, H: 0.66, W: 0.58, jambe: 0.28, tete: 0.95, queueK: 0.95, cBoutQueue: 0xfff0a0, fx: ["rayuresTete", "moustaches", "eclairs", "criniereDos", "collerette"], cCollerette: 0xf3e6c8, cPoils: 0xe8b82c, cBoutPoils: 0xfff0a0, poilsK: 0.75 };
  // ----- Grésillon : hérisson brun aux piquants jaunes qui crépitent doucement -> Grésilarque : piquants très longs, favoris jaunes
  ESP.Grésillon = ["quadAncien", { c: C.brun, c2: 0xf3e6c8, cMuseau: 0xf3e6c8, ventre: true, cPattes: 0x6a4428, cBas: 0x5a3820, cPieds: 0x5a3820, L: 0.85, H: 0.7, W: 0.75, jambe: 0.2, jl: 0.1, tete: 1.2, museau: 1.2, oreilles: "petites", oreillesK: 0.9, cOreilles: C.brun, cOreillesInt: 0xe8b8a0,
    queue: "courte", cQueue: 0x6a4428, grosYeux: true, fx: ["piquants"], cPiquants: C.jaune, cPiquants2: 0xe8a828, piquantsLueur: 0xfff0a0, piquantsK: 1.0 }];
  GP.Grésillon = { L: 1.0, H: 0.84, W: 0.88, jambe: 0.24, tete: 1.05, piquantsK: 1.5, cPiquants: C.jaune, cPiquants2: 0xfff0a0, piquantsLueur: 0xfff4c0, fx: ["piquants", "moustaches", "favoris"], cMoustaches: 0xf3e6c8, cFavoris: C.jaune };
  // ----- Boulonnet : petit rhinocéros d'acier, corne sur le nez, plaques rivetées -> Enclumor : grande corne, épaules en enclume, plus de plaques
  ESP.Boulonnet = ["quadAncien", { c: C.acier, c2: C.grisClair, cMuseau: C.grisClair, cPattes: 0x7a8693, cBas: 0x6a7683, L: 1.2, H: 0.95, W: 0.95, jambe: 0.4, jl: 0.17, tete: 1.1, museau: 1.2, oreilles: "petites", oreillesK: 0.9, cOreilles: C.acier, cOreillesInt: 0xd8a8a0, sabots: true, cSabots: 0x4a525c,
    queue: "fine", cQueue: 0x7a8693, grosYeux: true, fx: ["corneNez", "plaques"], cCorne: C.grisClair, cBoutCorne: 0xbfe8ff, cPlaques: 0x7a8693, cPlaques2: 0xb0bac4, cRivet: 0xffd070 }];
  GP.Boulonnet = { L: 1.5, H: 1.2, W: 1.15, jambe: 0.45, jl: 0.2, tete: 1.0, corneK: 1.5, nPlaques: 6, fx: ["corneNez", "plaques", "bosseEpaule"], c: 0x8a97a4, cPlaques: 0x6a7683, cPlaques2: 0xc0cad4 };
  // ----- Ferrolin : louveteau d'acier, poils dressés qui brillent le long du dos -> Ferroloup : collerette sombre, favoris, crête plus haute
  ESP.Ferrolin = ["quadAncien", { c: 0x8d98a4, c2: C.grisClair, cMuseau: C.grisClair, ventre: true, cPattes: 0x8d98a4, cBas: 0x4a525a, cPieds: 0x4a525a, L: 1.1, H: 0.78, W: 0.62, jambe: 0.5, jl: 0.1, tete: 1.15, museau: 1.5, oreilles: "pointues", oreillesK: 1.1, cOreilles: 0x8d98a4, cOreillesInt: 0x55606a,
    queue: "pinceau", cQueue: 0x55606a, queueK: 0.9, cBoutQueue: 0xbfe8ff, grosYeux: true, fx: ["criniereDos", "moustaches"], cPoils: 0x55606a, cBoutPoils: 0xbfe8ff, poilsK: 0.8 }];
  GP.Ferrolin = { c: 0x77838f, cPattes: 0x77838f, cOreilles: 0x77838f, L: 1.3, H: 0.92, W: 0.7, jambe: 0.62, tete: 1.05, museau: 1.6, oreillesK: 1.35, queueK: 1.25, fx: ["criniereDos", "collerette", "favoris", "moustaches", "flammeFront"], cCollerette: 0x55606a, cFavoris: 0x55606a, cPoils: 0x3a424a, cBoutPoils: 0xbfe8ff, poilsK: 1.1, cFlamme: 0xbfe8ff };
  // ----- Cuivrot : jeune lynx cuivré aux pinceaux d'oreilles et aux taches brunes -> Cuivrelynx : grandes oreilles à pinceaux, favoris crème, taches qui brillent
  ESP.Cuivrot = ["quadAncien", { c: C.cuivre, c2: 0xf3e6c8, cMuseau: 0xf3e6c8, ventre: true, cPattes: C.cuivre, cBas: 0x8a5a2e, L: 0.95, H: 0.7, W: 0.62, jambe: 0.5, jl: 0.095, tete: 1.15, museau: 0.5, oreilles: "pointues", oreillesK: 1.1, cOreilles: C.cuivre, cOreillesInt: 0xf3e6c8, cPinceaux: 0x3a2a24,
    queue: "courte", cQueue: C.cuivre, grosYeux: true, fx: ["pinceaux", "taches", "favoris"], cTaches: C.brun, rTaches: 0.045, cFavoris: 0xf3e6c8 }];
  GP.Cuivrot = { c: 0xc8803e, L: 1.15, H: 0.84, W: 0.7, jambe: 0.62, tete: 1.0, oreillesK: 1.4, fx: ["pinceaux", "taches", "favoris", "flammeFront", "collerette"], tachesLueur: true, cTaches: 0xffb070, rTaches: 0.05, cFlamme: 0xffb070, cCollerette: 0xf3e6c8, cFavoris: 0xf3e6c8 };
  // ----- Aimantin : chiot d'acier au collier rouge et au pendentif doré -> Aimantaure : aimant en fer à cheval au front, crête de poils, plus grand
  ESP.Aimantin = ["quadAncien", { c: C.acier, c2: C.blanc, cMuseau: C.blanc, ventre: true, bavoir: true, cBavoir: C.blanc, cPattes: C.acier, cBas: C.blanc, cPieds: C.blanc, L: 1.0, H: 0.75, W: 0.7, jambe: 0.45, jl: 0.1, tete: 1.2, museau: 1.1, oreilles: "tombantes", oreillesK: 1.2, cOreilles: C.grisFonce, cOreillesInt: 0x7a8693,
    queue: "chat", cQueue: C.acier, cBoutQueue: 0xff7a6a, grosYeux: true, fx: ["collier"], cCollier: C.rouge, cPendentif: 0xffe070 }];
  GP.Aimantin = { L: 1.25, H: 0.95, W: 0.82, jambe: 0.55, tete: 1.05, fx: ["collier", "aimant", "criniereDos"], cPoils: C.grisFonce, cBoutPoils: 0xff7a6a, poilsK: 0.8, aimantK: 1.6 };
  // ----- Musquet : petit bœuf musqué brun sombre, toison en nuage, jupe de longs poils -> Musquaure : grandes cornes crème au bout de glace, cristaux de givre sur le dos
  ESP.Musquet = ["quadAncien", { c: 0x6a4a32, c2: 0x8a6a4a, cMuseau: 0x4a3224, cPattes: 0x5a4030, cBas: 0xe8dcc0, L: 1.15, H: 0.95, W: 0.95, jambe: 0.38, jl: 0.12, tete: 1.1, museau: 0.8, oreilles: "petites", oreillesK: 1.0, cOreilles: 0x5a4030, cOreillesInt: 0xe0b098, sabots: true, cSabots: 0x2a2018,
    queue: "courte", cQueue: 0x4a3224, grosYeux: true, fx: ["laine", "jupe", "boutonsCornes"], cLaine: 0x5a4030, cLaine2: 0x7a5a42, cLaineLueur: 0xbfe8ff, cJupe: 0x4a3224, cCornes: 0xe8dcc0 }];
  GP.Musquet = { L: 1.4, H: 1.15, W: 1.1, jambe: 0.45, tete: 1.0, fx: ["laine", "jupe", "cornes", "cristauxDos", "bosseEpaule"], cornesK: 1.15, cCornes: 0xe8dcc0, cBoutCornes: 0xbfe8ff, cCristal: 0xbfe8ff, laineK: 1.2, cLaineLueur: 0xd8f1fb };
  // ----- Neigeron : renardeau blanc à la collerette de givre -> Neigarque : crinière ronde de glace, cristaux sur le dos, favoris
  ESP.Neigeron = ["quadAncien", { c: C.blanc, c2: C.glace, cMuseau: C.blanc, ventre: true, cPattes: C.blanc, cBas: 0xc8dce8, cPieds: 0xc8dce8, L: 1.0, H: 0.72, W: 0.62, jambe: 0.4, jl: 0.1, tete: 1.2, museau: 1.3, oreilles: "courtes", oreillesK: 1.1, cOreilles: C.blanc,
    queue: "pinceau", cQueue: C.blanc, queueK: 1.0, cBoutQueue: 0x9ad8ff, grosYeux: true, fx: ["collerette", "moustaches"], cCollerette: C.glace, cMoustaches: C.glace }];
  GP.Neigeron = { L: 1.2, H: 0.86, W: 0.72, jambe: 0.5, tete: 1.05, museau: 1.4, queueK: 1.35, fx: ["criniereRonde", "cristauxDos", "favoris", "moustaches"], cCriniere: C.glace, cBoutCriniere: 0x9ad8ff, criniereK: 0.95, cCristal: 0xbfe8ff, cFavoris: C.glace, cMoustaches: C.glace };
  // ----- Hermelin : hermine blanche longue et souple, bout de queue noir, perle de givre -> Hermelune : croissant de glace au front, collerette de givre, plus longue
  ESP.Hermelin = ["quadAncien", { c: C.blanc, c2: 0xf3e6c8, cMuseau: C.blanc, ventre: true, cPattes: C.blanc, cBas: 0xe8eef2, L: 1.5, H: 0.55, W: 0.5, jambe: 0.25, jl: 0.08, tete: 1.1, museau: 0.7, oreilles: "rondes", oreillesK: 0.95, cOreilles: C.blanc, cOreillesInt: 0xf0b8c0,
    queue: "pompon", cQueue: C.blanc, cPompon: 0x2a2a2e, cBoutQueue: 0x9ad8ff, grosYeux: true, fx: ["moustaches", "perle"], cPerle: 0xbfe8ff, cMoustaches: 0xd8f1fb }];
  GP.Hermelin = { L: 1.8, H: 0.66, W: 0.58, jambe: 0.3, tete: 1.0, fx: ["moustaches", "perle", "flammeFront", "collerette", "favoris"], cFlamme: 0x9ad8ff, cCollerette: C.glace, cFavoris: C.glace };
  // ----- Polarin : ourson polaire blanc aux grosses pattes et au petit cristal de glace au front -> Polarours : bosse d'épaules, cristaux de glace sur le dos
  ESP.Polarin = ["quadAncien", { c: C.blanc, c2: 0xf3e6c8, cMuseau: 0xe8eef2, cPattes: C.blanc, cBas: 0xe0e8ee, cPieds: 0xdde6ee, L: 1.15, H: 0.95, W: 0.95, jambe: 0.3, jl: 0.17, tete: 1.1, museau: 1.0, oreilles: "petites", oreillesK: 0.95, cOreilles: C.blanc, cOreillesInt: 0xe8c8c8,
    queue: "courte", cQueue: C.blanc, griffes: true, grosYeux: true, fx: ["cristalFront"], cCristal: 0x9ad8ff, cristalK: 0.8 }];
  GP.Polarin = { L: 1.4, H: 1.15, W: 1.1, jambe: 0.4, tete: 0.95, fx: ["cristalFront", "bosseEpaule", "cristauxDos"], cCristal: 0x9ad8ff, cristalK: 1.0 };

  // ----- Tonnerin : tortue jaune aux plaques hexagonales d'or et au petit nuage d'orage -> Tonnaure : plus de plaques, gros nuage qui lance des éclairs doux
  ESP.Tonnerin = ["tortueAncien", { c: C.jaune, c2: C.grisClair, cPieds: 0xd8d8de, cBord: C.or, fx: ["hexagones", "nuage"], cHexa: C.or, cAmbre: 0xfff0a0, cNuage: 0xdfe4ec, cNuage2: 0xc4ccd8, cEclair: 0xfff070 }];
  GP.Tonnerin = { c: 0xe8b82a, c2: 0xb8bcc4, cPieds: 0xb8bcc4, cBord: 0x8a6a1a, fx: ["hexagones", "nuage"], cHexa: 0x8a6a1a, cAmbre: 0xfff4a0, cNuage: 0xc4ccd8, cNuage2: 0x8a94a6, cEclair: 0xfff4a0 };
  // ----- Chromel : lézard d'acier aux rayures sombres, bout de queue qui brille -> Chromaure : casque et crête d'acier, braises argentées sur le dos
  ESP.Chromel = ["lezardAncien", { c: C.acier, c2: C.grisClair, cPattes: 0x8896a4, cMains: 0x6a7683, rayures: C.grisFonce, cJoues: 0xf0b8a8, cEcailles: 0xd0dae4, lueurQueue: 0xbfe8ff }];
  GP.Chromel = { c: 0x8896a4, crete: 0xd0dae4, casque: true, cCasque: 0x6a7683, dosBraise: 0xbfe8ff, gorge: 0xd8f1fb, rayures: 0x55606a, cMains: 0x4a525c };
  // ----- Clochin : oisillon rond et blanc, petite cloche dorée sous le bec -> Carillor : huppe et queue d'argent, grande cloche, ailes plus longues
  ESP.Clochin = ["oiseauAncien", { rond: true, c: C.blanc, c2: C.grisClair, cAiles: 0xdde2e8, bec: "court", cBec: C.noir, cPattes: C.grisFonce, jambe: 0.1, tete: 1.15, grosYeux: true, queue: "courte", cQueue: C.blanc, fx: ["cloche"], cCloche: C.or, plumesAiles: 2, lueurTete: 0xfff0a0 }];
  GP.Clochin = { rond: false, c: 0xe8ecf0, cAiles: 0xc0cad4, cBoutAiles: 0x8a96a6, plumesAiles: 4, jambe: 0.3, cou: 0.1, tete: 1.05, queue: "eventail", cQueue: 0xc0cad4, fx: ["cloche", "huppe"], cHuppe: 0xc0cad4, huppeLueur: true, huppeK: 1.2, clocheK: 1.4 };
  // ----- Picoron : pic noir et blanc à la tête d'acier, crête rouge, bec solide -> Foreuseur : long bec d'acier, grande crête, ailes à plumes blanches
  ESP.Picoron = ["oiseauAncien", { c: C.noir, c2: C.blanc, cTete: C.acier, cAiles: C.noir, bandesAiles: C.blanc, bec: "conique", cBec: C.acier, cPattes: C.grisFonce, jambe: 0.18, tete: 1.15, grosYeux: true, queue: "longue", cQueue: C.noir, fx: ["crete"], cCrete: C.rouge, plumesAiles: 3, cBoutAiles: C.noir }];
  GP.Picoron = { bec: "long", cBec: 0xc0cad4, fx: ["crete"], cCrete: C.rouge, creteK: 1.5, creteLueur: 0xff9a8a, plumesAiles: 5, cBoutAiles: C.blanc, jambe: 0.3, cou: 0.1, tete: 1.05, cTete: 0xb0bac4 };
  // ----- Stalactin : crabe bleu clair aux pointes de glace -> Stalactor : plus de pointes, grandes pinces gelées
  ESP.Stalactin = ["crabeAncien", { c: C.bleuClair, c2: C.blanc, cPattes: 0x7ab4e0, cBouts: 0xe8f6ff, cPinces: 0x9ad0f0, fx: ["stalactites"], cStal: 0xd8f1fb }];
  GP.Stalactin = { c: 0x7ab4e0, c2: 0xeaf4ff, pincesK: 1.25, cPinces: 0xb8e0f8, fx: ["stalactites"], cStal: 0xeaf6ff };

  // =====================================================================================================
  // LOT 3 + restes (Codeur 286) : les insectes (insecteAncien)
  // =====================================================================================================
  // ----- Lumignon : chenille orange à pois de lumière -> Phalénor : phalène aux grandes ailes à « yeux » qui brillent, antennes en plumes
  ESP.Lumignon = ["insecteAncien", { type: "chenille", c: C.orange, c2: C.jaune, cLueur: 0xfff0a0 }, ["insecteAncien", { type: "phalene", c: C.orange, c2: C.brun, c3: C.rouge, points: C.jaune, cFourrure: C.creme, cBord: 0xf4d870 }]];
  GP.Lumignon = { cOeil: 0x3a2418 };
  // ----- Crépitin : grillon rouge aux antennes fines et aux étincelles sur les ailes -> Crépitaure : criquet, grandes pattes de saut, crête de piquants
  ESP.Crépitin = ["insecteAncien", { type: "grillon", c: C.rouge, c2: C.brun, cBandes: 0x8a2a1c, cEtincelle: 0xffb050 }];
  GP.Crépitin = { cEtincelle: 0xffd070 };
  // ----- Pollinou : abeille jaune rayée, paniers de pollen qui brillent -> Pollendor : collerette dorée, couronne de lueurs, grands paniers
  ESP.Pollinou = ["insecteAncien", { type: "abeille", c: C.jaune, c2: C.noir, cDuvet: 0xe8b830, cPollen: 0xffa830 }];
  GP.Pollinou = { cDuvet: 0xf0c040, cPollen: 0xffc050, cLueur: 0xfff0a0 };
  // ----- Fourmigal : fourmi brune qui porte un grain doré -> Fourmarque : soldat à cuirasse, piquants, grandes mandibules
  ESP.Fourmigal = ["insecteAncien", { type: "fourmi", c: C.brun, c2: C.terre, cLueur: 0xffd870 }];
  GP.Fourmigal = { c2: 0xb87a4a };
  // ----- Libellair : libellule turquoise aux quatre ailes à nervures -> Libellastre : abdomen plus long, crête lumineuse, taches d'ailes
  ESP.Libellair = ["insecteAncien", { type: "libellule", c: C.turquoise, c2: C.bleu }];
  GP.Libellair = { c2: 0x2a6ac0 };
  // ----- Voltilume : luciole à la lanterne jaune -> Lumifoudre : grande lanterne, crête et étuis qui brillent, ailes longues
  ESP.Voltilume = ["insecteAncien", { type: "luciole", c: C.jaune, c2: C.grisFonce, cThorax: 0xe8703a }];
  GP.Voltilume = { cThorax: 0xf08a3a };
  // ----- Dynamou : scarabée d'or aux stries sombres et à la gemme -> Dynamastre : grande corne fourchue, gemmes sur les flancs
  ESP.Dynamou = ["insecteAncien", { type: "scarabee", c: C.or, c2: C.grisFonce, cLueur: 0xfff0a0 }];
  GP.Dynamou = { cStries: 0x3a3a3e, cLueur: 0xffffc0 };
  // ----- Lucanin : lucane d'acier aux mandibules à bout bleuté -> Lucanor : mandibules plus longues et ramifiées
  ESP.Lucanin = ["insecteAncien", { type: "lucane", c: C.acier, c2: C.grisFonce, cBoutMandibule: 0xbfe8ff, cLueur: 0xbfe8ff }];
  GP.Lucanin = { cBoutMandibule: 0xd8f1fb };
  // ----- Lamelot : mante d'acier aux bras-lames qui brillent -> Lamentis : bras plus longs, crête de tête, ailes plus grandes
  ESP.Lamelot = ["insecteAncien", { type: "mante", c: C.acier, c2: C.grisClair, cLame: 0xbfe8ff }];
  GP.Lamelot = { cLame: 0xd8f1fb, cBoutMandibule: 0xd8f1fb };
  // ----- Flocounet : papillon blanc, flocons de givre sur les ailes -> Flocastre : grandes ailes à queues, collerette de givre
  ESP.Flocounet = ["insecteAncien", { type: "papillon", c: C.blanc, c2: C.grisClair, c3: C.glace, points: C.bleuClair, cFourrure: C.glace, cBord: C.bleuClair }];
  GP.Flocounet = { c3: 0xbfe8ff, points: 0x9ad8ff };

  // =====================================================================================================
  // LOT 1 et 2, restes + lot 3 (Codeur 286) : poissons, anguilles, méduse, hippocampe, raie, escargot, nautile, phoques, manchot, singes, paresseux, koala
  // =====================================================================================================
  // ----- Ondrel : têtard bleu à la queue en feuille -> Marébrame : poisson bleu aux nageoires turquoise et aux voiles de queue
  ESP.Ondrel = ["poissonAncien", { visage: true, cIris: 0x16a0b0, forme: "tetard", c: C.bleu, c2: C.bleuClair, cNageoires: C.turquoise, cEcailles: C.bleuClair, cLueur: 0xbfe8ff },
    ["poissonAncien", { visage: true, cIris: 0x16a0b0, c: C.bleu, c2: C.bleuClair, cNageoires: C.turquoise, cEcailles: C.bleuClair, fx: ["voiles"], cLueur: 0xbfe8ff }]];
  GP.Ondrel = { fx: ["voiles"] };
  // ----- Gouttelune : petite méduse bleutée au bord festonné -> Lagonelle : plus grande, couronne de cristaux, dix tentacules
  ESP.Gouttelune = ["meduseAncien", { c: C.bleuClair, c2: C.blanc, cLueur: C.blanc }];
  GP.Gouttelune = { c: 0xb4e2f8, fx: ["couronne"], cCouronne: 0xdff4ff };
  // ----- Bulleau : poisson-globe bleu clair aux bulles qui brillent -> Bullocéan : grand poisson-baleine bleu, nageoires larges
  ESP.Bulleau = ["poissonAncien", { forme: "globe", c: C.bleuClair, c2: C.creme, cNageoires: 0x7ab4e0, cEcailles: C.blanc, fx: ["bulles"] }];
  GP.Bulleau = { forme: "fusiforme", c: 0x4a86c8, c2: C.creme, cNageoires: 0x2a64a8, fx: ["bulles", "voiles"], cBulle: 0xdff4ff };
  // ----- Ruisselot : petite anguille bleue au ventre turquoise -> Cascador : plus longue, crête de nageoire, flancs qui brillent
  ESP.Ruisselot = ["anguilleAncien", { c: C.bleu, c2: C.turquoise, cNageoires: 0x6ad8d0, cAnneaux: 0x2f78c8 }];
  GP.Ruisselot = { fx: ["lueurs", "crete"], cLueur: 0xbfe8ff, cNageoires: C.turquoise };
  // ----- Perlin : hippocampe turquoise à la perle dans la queue -> Perlanthe : couronne de pointes, plus grand
  ESP.Perlin = ["hippocampeAncien", { c: C.turquoise, c2: C.blanc, cNageoires: 0x8ee0d8, cPerle: 0xdff4ff, cCouronne: C.blanc }];
  GP.Perlin = { cCouronne: 0xfff0f8, cPerle: 0xfff0f8, cNageoires: 0xa8f0e8 };
  // ----- Embrunet : poisson volant bleu sombre aux grandes nageoires-ailes -> Tempêtrel : ailes plus longues, voiles de queue
  ESP.Embrunet = ["poissonAncien", { c: C.bleuFonce, c2: C.blanc, ailes: true, cNageoires: C.bleuClair, cEcailles: C.bleuClair }];
  GP.Embrunet = { fx: ["voiles"], cNageoires: 0x9ad8ff };
  // ----- Bouillote : escargot rouge à la fumée tiède -> Magmastre : coquille sombre, roches et fissures de braise
  ESP.Bouillote = ["escargotAncien", { c: C.rouge, c3: C.orange, c2: C.grisFonce, fumee: true, cLueur: 0xffb070 }];
  GP.Bouillote = { c: 0x4a4440, c3: 0x6a4a3a, roche: 0x3a3634, cLueur: 0xff8a3a };
  // ----- Moussinet : paresseux vert au visage beige et à la mousse fleurie -> Moussarde : couronne de feuilles, plus de mousse
  ESP.Moussinet = ["paresseuxAncien", { c: C.vert, c2: C.beige, cVisage: C.beige, cFeuilles: C.vertFonce, cMousse: 0x6aa84a }];
  GP.Moussinet = { fx: ["couronne"], cFeuilles: C.vertFonce };
  // ----- Ronciel : koala gris aux grandes oreilles et au gros nez, ronces et baies -> Ronchardon : couronne de ronces épineuses, tiges sur le dos
  ESP.Ronciel = ["koalaAncien", { c: C.grisClair, c2: C.blanc, cOrInt: C.vertClair, nezK: 1.5, cFeuilles: C.vert, fx: ["ronces"], cBaies: 0xf05a5a }];
  GP.Ronciel = { fx: ["ronces"], cBaies: 0xff7a5a };
  // ----- Fossilou : nautile beige à la coquille rayée et à l'ambre -> Fossaure : coquille grise, roches, corps brun
  ESP.Fossilou = ["nautileAncien", { c: C.beige, c2: C.terre, cCorps: 0xb89870 }];
  GP.Fossilou = { c: C.grisClair, c2: C.gris, cRoche: C.grisFonce, cCorps: 0xb87a5a };
  // ----- Tourbillot : gibbon brun clair au visage noir cerclé de crème, tourbillon de lumière -> Tornadaure : pelage sombre, favoris et franges aux bras
  ESP.Tourbillot = ["singeAncien", { type: "gibbon", c: C.brunClair, c2: C.beige, cVisage: C.noir, cAnneau: C.creme, fx: ["tourbillon"], cTourbillon: 0xd8f1fb }];
  GP.Tourbillot = { c: 0x8a6a42, fx: ["tourbillon", "favoris", "franges"], cFavoris: 0xb89a6a };
  // ----- Ampérin : anguille électrique jaune aux flancs qui brillent -> Ampéron : plus longue, crête lumineuse
  ESP.Ampérin = ["anguilleAncien", { c: C.jaune, c2: C.grisFonce, cNageoires: 0xe8b82c, fx: ["lueurs"], cLueur: 0xfff070 }];
  GP.Ampérin = { fx: ["lueurs", "crete"], cNageoires: 0xfff070 };
  // ----- Étainot : petit gorille gris, plastron d'étain à rivets brillants -> Étainard : dos argenté, bracelets d'étain
  ESP.Étainot = ["singeAncien", { type: "gorille", c: C.grisFonce, c2: C.gris, cVisage: C.grisFonce, cGris: C.acier, fx: ["poitrail"], cMetal: C.acier, cRivet: 0xbfe8ff }];
  GP.Étainot = { fx: ["poitrail", "bracelets"], cGris: C.acier };
  // ----- Givrou : bébé phoque blanc, cristal de givre au front -> Frimastre : pelage gris-blanc, crête de givre
  ESP.Givrou = ["phoqueAncien", { c: C.blanc, c2: C.creme, cMuseau: C.creme, cMoustaches: C.glace, cNageoires: 0xe8eef2, fx: ["cristal"], cCristal: 0xbfe8ff }];
  GP.Givrou = { c: C.grisClair, c2: C.blanc, fx: ["cristal", "givre"], cGivre: 0xdff4ff };
  // ----- Morsinet : petit morse brun clair aux petites défenses -> Morsaure : grandes défenses, taches, crête de givre
  ESP.Morsinet = ["phoqueAncien", { c: C.brunClair, c2: C.rose, cMuseau: 0xf0b8a8, cMoustaches: C.creme, fx: ["defenses"] }];
  GP.Morsinet = { fx: ["defenses", "taches", "givre"], cTaches: 0x8a6a4a, cGivre: 0xdff4ff };
  // ----- Glaçonnet : manchot à dos sombre, joues claires, éclat de glace sur le ventre -> Banquisard : manchot empereur, crête de glace, plaques dorées aux oreilles
  ESP.Glaçonnet = ["manchotAncien", { c: C.grisFonce, c2: C.blanc, cTete: C.noir, cJoue: C.blanc }];
  GP.Glaçonnet = { c: C.noir, cTete: C.noir, cJoue: null, cOreille: 0xf0b030, fx: ["crete"] };
  // ----- Cristigel : raie bleu clair aux cristaux de couleur sur le dos -> Aurorelle : plus grande, cristaux plus nombreux
  ESP.Cristigel = ["raieAncien", { c: C.bleuClair, c2: C.blanc, reflets: [C.vertClair, C.violet, C.turquoise] }];
  GP.Cristigel = { c: 0x9ad0f0, reflets: [C.vertClair, C.violet, C.turquoise, 0xffb0d8] };

  ajouterEspeces(ESP, null, GP);
})();
