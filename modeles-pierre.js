// Les modèles 3D de l'élément PIERRE : les nouvelles familles n° 130 à 140 de CREATURES-200.md et le 3e stade de Marbrette.
// (Codeur 251 : première version ; Codeur 270 : phase G, créatures plus belles et plus colorées.)
// (Pumillon, n° 129, est Majestueux : il n'est plus dans ce fichier.)
// Chargé APRÈS modeles.js. Mode d'emploi : voir l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Formes à soi, ajoutées ICI (jamais dans modeles.js) :
//   quadPierre (chamois, yak, daman, maki, lion marbré : épaule/cuisse, genou ou jarret, pied, tête à joues, cornes, franges, cristaux, mousse),
//   oiseauPierre (choucas, tichodrome : pattes à doigts, ailes à plumes, queues, huppes à cristal),
//   wallaby, chinchilla, gecko, oursin, patelle (formes propres).
// La pierre n'est pas grise : chaque famille a sa palette (terre cuite, ardoise bleutée, granit rosé, quartz, ocre, mousse verte, veines dorées)
// et un petit détail qui brille doucement (cristal ou veine : matériau à émission partagé « lueur »).
"use strict";

(function () {
  const COTES = [-1, 1];
  const cote = s => s > 0 ? "G" : "D";
  const T = (m, nom) => { m.userData.p = nom; return m; };                                          // étiquette une pièce pour l'animation
  const etiq = (g, n0, nom) => { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; };

  // ----- le détail qui brille doucement : matériau à émission, partagé -----
  const _LUE = new Map();
  function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
  function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
  // un cristal : cône à 6 pans posé à (x, y, z), qui pointe dans la direction (dx, dy, dz)
  function cristal(g, x, y, z, h, r, c, dx = 0, dy = 1, dz = 0, k = 0.5) { const m = pic(g, r, h, c, x, y, z, dx, dy, dz, 6); m.material = matLueur(c, k); return m; }
  // un petit amas de trois cristaux (le plus grand au milieu)
  function amas(g, x, y, z, h, c, dx = 0, dy = 1, dz = 0, k = 0.5) {
    cristal(g, x, y, z, h, h * 0.2, c, dx, dy, dz, k);
    cristal(g, x + h * 0.16, y, z + h * 0.05, h * 0.62, h * 0.15, c, dx + 0.7, dy, dz - 0.1, k);
    cristal(g, x - h * 0.15, y, z - h * 0.04, h * 0.5, h * 0.13, c, dx - 0.7, dy, dz + 0.2, k);
  }
  // une plaque de mousse (deux boules aplaties de deux verts)
  function mousse(g, x, y, z, r, c, c2) {
    boule(g, r, c ?? 0x6f9a4a, x, y, z, 1.35, 0.42, 1.2);
    boule(g, r * 0.6, c2 ?? 0x8fb85e, x + r * 0.5, y + r * 0.08, z + r * 0.3, 1.2, 0.42, 1.1);
  }

  // =====================================================================================================
  // quadPierre : mammifère à quatre pattes plus soigné. Pattes : épaule/cuisse (presque fixe), haut, genou ou jarret, bas, pied (doigts ou sabot fendu).
  // Détails de chaque famille : liste fx (voir plus bas), le reste vient des options comme dans quadrupede.
  // =====================================================================================================
  function quadPierre(o, grand, stade) {
    const g = new THREE.Group();
    const L = o.L || 1, H = o.H || 0.8, W = o.W || 0.8, J = o.jambe ?? 0.4, jl = o.jl || 0.12, hs = o.tete || 1;
    const c = o.c, c2 = o.c2 ?? c, cP = o.cPattes ?? c, cB = o.cBas ?? cP, cPied = o.cPieds ?? cB, cT = o.cTete ?? c, cM = o.cMuseau ?? c2;
    const fier = (stade >= 3 || o.fier) ? 1 : 0, f2 = grand ? 1 : 0, yC = J + H * 0.42, d = o.fx || [];
    const cr = o.cCristal ?? 0xffc050;
    // ---- le corps : tronc, poitrail, croupe, ventre clair ----
    boule(g, 0.5, c, 0, yC, 0, W, H, L * 1.3);
    boule(g, 0.42, o.cPoitrine ?? c, 0, yC + H * 0.06, L * 0.3, W * (1.0 + 0.07 * f2), H * (1.02 + 0.08 * f2 + 0.05 * fier), 0.95);
    boule(g, 0.42, o.cCuisses ?? c, 0, yC + H * 0.02, -L * 0.3, W * 0.98, H * 0.98, 0.9);
    if (o.ventre) boule(g, 0.45, c2, 0, yC - H * 0.14, 0.06, W * 0.86, H * 0.72, L * 1.1);
    if (o.bavoir) boule(g, 0.3, o.cBavoir ?? c2, 0, yC - H * 0.02, L * 0.5, W * 0.78, H * 0.85, 0.8);
    if (d.includes("croupe")) boule(g, 0.3, o.cCroupe ?? 0xf1e8d0, 0, yC + H * 0.02, -L * 0.62, W * 1.02, H * 1.1, 0.4);
    if (d.includes("raieDos")) boule(g, 0.5, o.cRaie ?? 0x2a2622, 0, yC + H * 0.47, -0.03, W * 0.2, H * 0.1, L * 1.1);
    // ---- les pattes ----
    for (const sx of COTES) for (const av of [1, -1]) {
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx), X = sx * W * 0.3, Z = av * L * 0.4;
      boule(g, jl * (av > 0 ? 2.0 : 2.3) * (o.epauleK || 1), o.cCuisses ?? c, X * 1.04, yC - H * 0.1, Z, 0.85, 1.35, 1.15).userData.p = "corps";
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
      if (o.botte) boule(g, jl * 1.75, o.cBotte ?? cB, Xp, 0.17, Zp, 1, 0.8, 1.05);                                                    // la botte de poils (yak)
      if (o.sabots) {                                                                                                                  // sabot fendu : deux moitiés
        for (const dd of COTES) boule(g, jl * 0.72, o.cSabots ?? 0x2a2622, Xp + dd * jl * 0.38, 0.045, Zp + 0.03, 0.95, 0.6, 1.3);
      } else {
        boule(g, jl * 1.05, cPied, Xp, 0.06, Zp + jl * 0.6, 1.05, 0.55, 1.55);
        for (const dd of COTES) boule(g, jl * 0.36, cPied, Xp + dd * jl * 0.55, 0.05, Zp + jl * 1.55, 1, 0.8, 1);                    // les doigts
        if (o.griffes) for (const dd of COTES) pointe(g, jl * 0.12, jl * 0.5, C.creme, Xp + dd * jl * 0.55, 0.05, Zp + jl * 2.0, Math.PI / 2, 0, 0, 4);
      }
      etiq(g, n0, nom);
    }
    // ---- la tête ----
    const cou = o.cou || 0;
    const yT = yC + H * 0.3 + (fier ? 0.16 : f2 ? 0.1 : 0.05) * hs + cou * 0.5, zT = L * 0.6 + cou * 0.12 + fier * 0.04;
    let n0 = g.children.length;
    lien(g, [0, yC + H * 0.1, L * 0.36], [0, yT - 0.05, zT - 0.08], 0.3 * W, 0.22 * hs, c, 9);
    boule(g, 0.34 * hs, cT, 0, yT, zT, 1.06, 0.97, 1);                                                                             // le crâne
    const mus = o.museau ?? 0.5, zMus = zT + 0.27 * hs + mus * 0.05, kMus = 0.7 + mus * 0.6;
    boule(g, 0.17 * hs, cM, 0, yT - 0.09 * hs, zMus, 1.05, 0.85, kMus);                                                             // le museau
    boule(g, 0.055 * hs * (o.nez || 1), o.cNez ?? 0x25201f, 0, yT - 0.04 * hs, zMus + 0.13 * hs * kMus, 1.25, 0.9, 1, true);
    for (const s of COTES) boule(g, 0.014 * hs, 0x3a2a28, s * 0.05 * hs, yT - 0.15 * hs, zMus + 0.1 * hs * kMus, 1.4, 0.8, 1);         // le petit sourire
    for (const s of COTES) boule(g, 0.17 * hs * (o.joueK || 1), o.cJoues ?? cT, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.1 * hs, 0.9, 0.85, 0.95);   // les joues
    yeux(g, 0.135 * hs, yT + 0.07 * hs, zT + 0.255 * hs, 0.068 * hs, o.grosYeux !== false);
    if (o.sourcils) for (const s of COTES) boule(g, 0.05 * hs, o.sourcils, s * 0.12 * hs, yT + 0.17 * hs, zT + 0.24 * hs, 1.6, 0.6, 0.8);
    const or = o.oreilles || "pointues", cO = o.cOreilles ?? cT, cOi = o.cOreillesInt ?? c2, ek = o.oreillesK || 1;
    for (const s of COTES) {
      if (or === "pointues") {
        pointe(g, 0.11 * hs * ek, 0.28 * hs * ek, cO, s * 0.2 * hs, yT + 0.32 * hs, zT - 0.02, 0, -s * 0.25, 0, 6);
        pointe(g, 0.065 * hs * ek, 0.18 * hs * ek, cOi, s * 0.2 * hs, yT + 0.31 * hs, zT + 0.015, 0, -s * 0.25, 0, 5);
      } else if (or === "larges") {                                                                                                 // chamois : oreilles pointues, presque couchées vers le côté
        pointe(g, 0.1 * hs * ek, 0.34 * hs * ek, cO, s * 0.32 * hs, yT + 0.17 * hs, zT - 0.06, -0.6, -s * 1.1, 0, 6);
        pointe(g, 0.06 * hs * ek, 0.22 * hs * ek, cOi, s * 0.31 * hs, yT + 0.17 * hs, zT - 0.03, -0.6, -s * 1.1, 0, 5);
      } else if (or === "rondes") {
        boule(g, 0.12 * hs * ek, cO, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.04, 1, 1, 0.45);
        boule(g, 0.08 * hs * ek, cOi, s * 0.25 * hs, yT + 0.27 * hs, zT - 0.01, 1, 1, 0.35);
      } else if (or === "petites") {                                                                                                // petites oreilles rondes sur le côté de la tête
        boule(g, 0.1 * hs * ek, cO, s * 0.3 * hs, yT + 0.1 * hs, zT - 0.08, 0.6, 1, 1);
        boule(g, 0.06 * hs * ek, cOi, s * 0.32 * hs, yT + 0.1 * hs, zT - 0.07, 0.4, 0.9, 0.9);
      }
    }
    // ----- les détails de la tête propres à chaque famille -----
    if (d.includes("masqueChamois")) for (const s of COTES) {                                                                       // la bande sombre de l'œil au museau, sourcil clair
      boule(g, 0.1 * hs, 0x2a2622, s * 0.2 * hs, yT + 0.0 * hs, zT + 0.2 * hs, 0.35, 0.5, 2.1);
      boule(g, 0.045 * hs, 0xf6ecd6, s * 0.11 * hs, yT + 0.17 * hs, zT + 0.22 * hs, 1.4, 0.6, 0.8);
    }
    if (d.includes("cornesCrochet")) for (const s of COTES) {                                                                       // petites cornes noires en crochet, qui se recourbent vers l'arrière
      const k = o.cornesK || 1, x = s * 0.1 * hs, y0 = yT + 0.28 * hs, h = 0.46 * hs * k;
      courbe(g, [[x, y0, zT - 0.03], [x * 1.05, y0 + h * 0.55, zT - 0.04], [x * 1.15, y0 + h, zT - 0.08], [x * 1.25, y0 + h * 1.06, zT - 0.2 * hs * k], [x * 1.3, y0 + h * 0.88, zT - 0.34 * hs * k]], 0.05 * hs, 0.012 * hs, o.cCornes ?? 0x2a2622, 6);
      if (o.cBoutCornes) lueur(g, 0.028 * hs * k, o.cBoutCornes, x * 1.3, y0 + h * 0.86, zT - 0.34 * hs * k, 1, 1.2, 1, 0.55);        // le bout de la corne, doré
    }
    if (d.includes("cornesYak")) for (const s of COTES) {                                                                           // grandes cornes crème qui partent sur le côté puis se relèvent
      const k = o.cornesK || 1;
      const pts = [[s * 0.18 * hs, yT + 0.14 * hs, zT - 0.04], [s * 0.38 * hs * k, yT + 0.16 * hs, zT - 0.05], [s * 0.56 * hs * k, yT + 0.3 * hs * k, zT - 0.03], [s * 0.6 * hs * k, yT + 0.52 * hs * k, zT + 0.04], [s * 0.5 * hs * k, yT + 0.7 * hs * k, zT + 0.1]];
      courbe(g, pts, 0.14 * hs, 0.03 * hs, o.cCornes ?? 0xece2cc, 8);
      lueur(g, 0.04 * hs, o.cBoutCornes ?? 0xffd04a, pts[4][0], pts[4][1] + 0.01, pts[4][2], 1, 1.3, 1, 0.6);
    }
    if (d.includes("touffeFront")) {                                                                                                // une petite mèche de poils qui retombe sur le front (pas un béret)
      for (let i = -2; i <= 2; i++) pic(g, 0.055 * hs, (0.2 - Math.abs(i) * 0.03) * hs, o.cFrange ?? c2, i * 0.075 * hs, yT + 0.27 * hs, zT + 0.04 * hs, i * 0.18, 0.3, 0.75, 5);
    }
    if (d.includes("barbe")) pointe(g, 0.07 * hs, 0.22 * hs, o.cBarbe ?? c2, 0, yT - 0.26 * hs, zMus - 0.08, Math.PI, 0, 0, 6);
    if (d.includes("sourcilsDaman")) for (const s of COTES) {                                                                        // sourcils clairs, longues moustaches
      boule(g, 0.1 * hs, o.cSourcil ?? 0xf0e4c8, s * 0.14 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1.3, 0.4, 1.0);
      for (let i = 0; i < 3; i++) lien(g, [s * 0.1 * hs, yT - 0.1 * hs, zMus + 0.08], [s * (0.44 + i * 0.05) * hs, yT - 0.12 * hs + (i - 1) * 0.08 * hs, zMus + 0.14], 0.008, 0.004, 0xf6eedc, 4);
    }
    if (d.includes("dents")) for (const s of COTES) boule(g, 0.035 * hs, 0xf8f0e0, s * 0.035 * hs, yT - 0.2 * hs, zMus + 0.1 * hs * kMus, 1, 1.9, 0.7);   // les grandes incisives
    if (d.includes("masqueMaki")) for (const s of COTES) {                                                                          // yeux cernés de sombre, nez noir
      boule(g, 0.095 * hs, o.cMasque ?? 0x2e2230, s * 0.13 * hs, yT + 0.08 * hs, zT + 0.22 * hs, 1.15, 1.8, 0.5);
      boule(g, 0.05 * hs, o.cMasque ?? 0x2e2230, s * 0.09 * hs, yT - 0.1 * hs, zMus + 0.1 * hs * kMus, 1, 1, 1);
    }
    if (d.includes("cristalFront")) amas(g, 0, yT + 0.3 * hs, zT + 0.05 * hs, (o.cristalK || 1) * 0.2 * hs, cr, 0, 1, 0.3, 0.55);    // un petit cristal sur le front
    if (d.includes("criniere")) {                                                                                                  // le vieux lion : grande crinière en deux couronnes de touffes rondes
      boule(g, 0.5 * hs, o.cMeche3 ?? 0xe4d6bc, 0, yT - 0.06 * hs, zT - 0.3 * hs, 1.4, 1.4, 0.8);
      boule(g, 0.4 * hs, 0xf6f0e4, 0, yT - 0.38 * hs, zT - 0.34 * hs, 1.5, 1.0, 1.2);
      for (let r = 0; r < 2; r++) {
        const nm = r ? 10 : 17, rr = (r ? 0.5 : 0.74) * hs;
        for (let i = 0; i < nm; i++) {
          const a = (i + r * 0.5) / nm * Math.PI * 2, cc = [o.cMeche ?? 0xf8f4ea, o.cMeche2 ?? 0xd6bb8c, o.cMeche4 ?? 0xdcb0a4][(i + r) % 3];
          const m = boule(g, (r ? 0.17 : 0.2) * hs, cc, Math.sin(a) * rr, yT - 0.06 * hs + Math.cos(a) * rr * 0.95, zT - 0.26 * hs + r * 0.1 * hs, 1, 1.05, 0.8);
          if (!r && i % 5 === 0) lueur(g, 0.07 * hs, 0xffd060, Math.sin(a) * rr * 1.08, yT - 0.06 * hs + Math.cos(a) * rr * 1.02, zT - 0.2 * hs, 1, 1.3, 0.9, 0.55);   // une touffe au bout doré
        }
      }
    }
    if (d.includes("ruffMaki")) boule(g, 0.3 * hs, o.cCollerette ?? 0xf8f6f2, 0, yT - 0.2 * hs, zT - 0.06, 1.3, 0.9, 0.9);                // le jabot blanc
    etiq(g, n0, "tete");
    n0 = g.children.length;
    // ---- la queue ----
    const q = o.queue || "fine", cq = o.cQueue ?? c, yq = yC + H * 0.1, zq = -L * 0.65, kq = o.queueK || 1;
    if (q === "fine") courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.08, zq - 0.22], [0, yq - 0.22, zq - 0.38]], 0.05, 0.035, cq, 6);
    if (q === "courte") { pointe(g, 0.08, 0.2, cq, 0, yq + 0.04, zq - 0.1, -1.1, 0, 0, 6); }
    if (q === "pompon") {
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.15, zq - 0.1], [0, yq - 0.42, zq - 0.14]], 0.05, 0.03, cq, 6);
      boule(g, 0.1, o.cPompon ?? cq, 0, yq - 0.56, zq - 0.14, 0.9, 1.7, 0.9);
    }
    if (q === "yak") {                                                                                                              // queue de yak : retombe, bout en plumeau
      courbe(g, [[0, yq, zq + 0.04], [0, yq - 0.1, zq - 0.2], [0, yq - 0.4 * kq, zq - 0.3]], 0.07, 0.05, cq, 6);
      for (let i = -2; i <= 2; i++) pic(g, 0.06, 0.34 * kq, o.cPompon ?? cq, i * 0.04, yq - 0.4 * kq, zq - 0.3, i * 0.25, -1, -0.15, 5);
    }
    if (q === "lion") {                                                                                                             // longue queue de lion, gros pompon de touffes
      courbe(g, [[0, yq, zq + 0.05], [0, yq - 0.12, zq - 0.3], [0, yq - 0.3, zq - 0.6], [0, yq - 0.3, zq - 0.82]], 0.07, 0.04, cq, 7);
      boule(g, 0.15, o.cBoutQueue ?? 0xd6bb8c, 0, yq - 0.3, zq - 0.95, 0.9, 1.0, 1.5);
      lueur(g, 0.07, 0xffd060, 0, yq - 0.3, zq - 1.12, 1, 1, 1.3, 0.5);
    }
    if (q === "maki") {                                                                                                             // très longue queue annelée qui part vers l'arrière puis se dresse
      const n = 15;
      for (let i = 0; i < n; i++) {
        const w = i / (n - 1), z = zq + 0.05 - 0.55 * kq * Math.sin(w * 1.5) - 0.12 * w, y = yq + 0.05 + 1.15 * kq * Math.pow(w, 1.6);
        const sombre = (i % 4) < 2 || i >= n - 3;
        const m = boule(g, (0.1 - 0.025 * w) * (0.8 + 0.2 * kq), sombre ? (o.cAnneau ?? 0x5a3a46) : 0xf6f0ea, 0, y, z, 1, 1, 1.15);
        if (i === n - 1) m.material = matLueur(o.cBoutQueue ?? 0xffb347, 0.55);
      }
    }
    if (q === "bout") {                                                                                                             // un petit moignon rond (daman)
      boule(g, 0.1, cq, 0, yq - 0.02, zq - 0.02, 1, 1, 1);
    }
    etiq(g, n0, "queue");
    n0 = g.children.length;
    // ---- les détails du corps (collés au corps, ils le suivent) ----
    const dosY = k => yC + H * 0.5 * k * 0.96;
    if (d.includes("cristauxDos")) {                                                                                                // une rangée de cristaux le long de l'épine
      const n = o.nCristaux || 5;
      for (let i = 0; i < n; i++) { const t = -0.5 + i * 0.85 / Math.max(1, n - 1), k = Math.sqrt(1 - t * t), h = (0.18 + 0.1 * Math.sin(i * 1.7 + 1)) * (o.cristalK || 1); cristal(g, 0, dosY(k) - 0.02, t * L * 0.65, h, h * 0.28, i % 2 ? (o.cCristal2 ?? cr) : cr, 0, 1, -0.3, 0.5); }
    }
    if (d.includes("cristauxEpaules")) for (const s of COTES) amas(g, s * W * 0.26, yC + H * 0.43, L * 0.3, 0.2 * (o.cristalK || 1), o.cCristal2 ?? cr, s * 0.25, 1, 0, 0.5);
    if (d.includes("mousseDos")) {                                                                                                  // de la mousse sur le dos et les flancs, des deux côtés
      const pos = [[0.0, -0.1, 1.0], [-0.3, 0.2, 1.0], [-0.4, 0.5, 0.7]];
      for (const s of COTES) for (const [t, x, k] of pos) { const kk = Math.sqrt(1 - t * t); mousse(g, s * W * 0.24 * (0.6 + x) * kk * k, dosY(kk) - 0.03 - Math.abs(x) * 0.06, t * L * 0.65, 0.12 * (grand ? 1.1 : 1), o.cMousse, o.cMousse2); }
    }
    if (d.includes("mousseCroupe")) for (const s of COTES) mousse(g, s * W * 0.3, yC + H * 0.28, -L * 0.52, 0.11, o.cMousse, o.cMousse2);
    if (d.includes("bosse")) boule(g, 0.4, o.cBosse ?? c, 0, yC + H * 0.4, L * 0.25, W * 0.95 * (o.bosseK || 1), 0.9 * (o.bosseK || 1), 1.1);
    if (d.includes("frangeYak")) {                                                                                                  // la jupe de poils : un manteau clair sous le ventre et des mèches en cônes qui pendent
      const nF = o.franges || 6, lf = o.longFrange || 0.3, cf = o.cFranges ?? c2;
      boule(g, 0.5, cf, 0, yC - H * 0.2, 0.02, W * 1.16, H * 0.62, L * 1.2);
      for (const s of COTES) for (let i = 0; i < nF; i++) {
        const t = nF > 1 ? i / (nF - 1) : 0.5, len = lf * (0.75 + 0.25 * Math.sin(i * 2.1 + s));
        const z = (t - 0.5) * L * 1.1, k = Math.sqrt(Math.max(0.05, 1 - Math.pow(z / (L * 0.65), 2)));
        pic(g, 0.1 + lf * 0.07, len * 1.15, i % 2 ? cf : (o.cFranges2 ?? cf), s * W * 0.55 * k, yC - H * 0.22, z, s * 0.12, -1, 0, 6);
      }
    }
    if (d.includes("veines")) for (const s of COTES) for (let i = 0; i < 5; i++) {                                                  // les veines dorées sur les flancs, en petites bandes qui brillent doucement
      const t = -0.6 + i * 0.28 + s * 0.04, k = Math.sqrt(1 - t * t), a = 0.5 * W * k, b = 0.5 * H * k, phi = 0.4 + (i % 2) * 0.3;
      const px = s * Math.cos(phi) * a, py = yC + Math.sin(phi) * b, pz = t * 0.65 * L;
      const m = lueur(g, 0.09, o.cVeine ?? 0xf0c050, px, py, pz, 0.3, 2.0, 0.7, 0.5);
      const nv = new THREE.Vector3(px / (a * a), (py - yC) / (b * b), pz / (0.65 * 0.65 * L * L)).normalize();
      m.quaternion.setFromUnitVectors(_Z, nv); m.rotateZ(s * 0.7);
    }
    if (d.includes("tacheDos")) lueur(g, 0.1, o.cDorsal ?? 0xffc850, 0, yC + H * 0.48, -L * 0.05, 0.8 * W * 0.5, 0.2, 1.5, 0.5);        // la tache dorsale du daman, qui luit doucement
    if (d.includes("poilsDos")) for (let i = 0; i < (f2 ? 10 : 6); i++) {
      const t = -0.62 + i * 1.3 / ((f2 ? 10 : 6) - 1), k = Math.sqrt(1 - t * t);
      pic(g, 0.07, (0.24 + 0.1 * fier) * (o.poilsK || 1), o.cPoils ?? c2, 0, yC + H * 0.5 * k * 0.96, t * L * 0.65, 0, 1, -0.7, 5);
    }
    if (d.includes("bandesFlanc")) for (const s of COTES) for (let i = 0; i < 3; i++) {                                              // des bandes plus sombres sur les flancs
      const t = -0.35 + i * 0.35, k = Math.sqrt(1 - t * t);
      const m = boule(g, 0.1, o.cBandes ?? 0x6a3a2a, s * 0.5 * W * k * 0.96, yC + H * 0.12, t * L * 0.65, 0.3, 1.9, 0.6);
    }
    if (d.includes("bracelets")) for (const sx of COTES) for (const av of [1, -1])                                                    // des bracelets sombres aux poignets
      boule(g, jl * 1.0, o.cBracelet ?? 0x3a2a38, sx * W * 0.3 * 1.03, J * 0.4 - 0.1, av * L * 0.4 + (av > 0 ? 0.015 : -0.11), 1, 0.45, 1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx);
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    etiq(g, n0, "corps");
    marquerTete(g, yT, zT, 0.34 * hs, yT - 0.22 * hs, zT - 0.3 * hs, -0.7);
    g.userData.m = { L, H, W, jambe: J, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq, cou };
    return g;
  }
  FORMES.quadPierre = quadPierre;
  ANIM.quadPierre = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // oiseauPierre : oiseau plus soigné (choucas, tichodrome) : doigts, ailes à plumes et taches, queues, huppes, bec fin courbe, cristal
  // =====================================================================================================
  function oiseauPierre(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cA = o.cAiles ?? c, cTe = o.cTete ?? c, cPa = o.cPattes ?? 0x3a3a3e, hs = o.tete || 1, J = o.jambe ?? 0.25;
    const f2 = grand ? 1 : 0, fier = (stade >= 3 || o.fier) ? 1 : 0, yC = J + 0.5, rond = !!o.rond, d = o.fx || [], cr = o.cCristal ?? 0x40e0d0;
    // ---- le corps ----
    if (rond) boule(g, 0.55, c, 0, yC + 0.1, 0, 1, 1.35, 1); else boule(g, 0.5, c, 0, yC, 0, 0.85, 0.85, 1.25);
    boule(g, 0.4, c2, 0, yC - 0.02, 0.18, 0.7, rond ? 1.1 : 0.7, 0.8);
    if (o.culotte) for (const s of COTES) boule(g, 0.2, o.culotte, s * 0.2, yC - 0.3, 0.02, 0.9, 1.4, 1.0);
    // ---- les pattes ----
    for (const s of COTES) {
      const nom = "patte" + cote(s), n0 = g.children.length, X = s * 0.16;
      lien(g, [X, J + 0.12, 0.05], [X, 0.04, 0.07], 0.05, 0.036, cPa, 6);
      boule(g, 0.058, cPa, X, J * 0.45, 0.06);
      for (const a of [-0.6, 0, 0.6]) pointe(g, 0.026, 0.14, cPa, X + Math.sin(a) * 0.07, 0.03, 0.15, Math.PI / 2, 0, a, 5);
      pointe(g, 0.022, 0.08, cPa, X, 0.03, -0.0, -Math.PI / 2, 0, 0, 5);
      etiq(g, n0, nom);
    }
    // ---- les ailes : plumes de couverture, grandes plumes du bord, taches ----
    for (const s of COTES) {
      const nom = "aile" + cote(s), n0 = g.children.length, wx = s * (rond ? 0.52 : 0.42);
      boule(g, 0.4, cA, wx, yC + 0.05, -0.05, 0.25, 0.75, 1.15);
      if (o.bandesAiles) boule(g, 0.2, o.bandesAiles, wx + s * 0.02, yC + 0.02, 0.05, 0.2, 0.5, 0.9);
      if (o.cCouv) lueur(g, 0.2, o.cCouv, wx + s * 0.03, yC + 0.2, 0.0, 0.18, 0.6, 1.0, 0.3);
      const nb = o.plumesAiles ?? (grand ? 3 : 2);
      for (let i = 0; i < nb; i++) { const m = boule(g, 0.1, o.cBoutAiles ?? cA, wx + s * 0.03, yC - 0.12 - i * 0.06, -0.3 - i * 0.1, 0.4, 0.7, 2.1 + 0.15 * i); m.rotation.x = 0.25; }
      if (o.taches) for (let i = 0; i < 4; i++) boule(g, 0.04, 0xf6f6f4, wx + s * 0.1, yC + 0.28 - i * 0.14, -0.02 + (i % 2) * 0.1, 0.5, 1, 1);
      if (d.includes("cristauxAiles")) amas(g, wx + s * 0.1, yC + 0.2, -0.05, 0.16, cr, s * 1.0, 0.7, 0, 0.5);
      etiq(g, n0, nom);
    }
    // ---- la tête ----
    const yT = yC + (rond ? 0.75 : 0.45), zT = rond ? 0.1 : 0.4;
    let n0 = g.children.length;
    boule(g, 0.3 * hs, cTe, 0, yT, zT);
    for (const s of COTES) boule(g, 0.13 * hs, o.cJoues ?? cTe, s * 0.19 * hs, yT - 0.08 * hs, zT + 0.12 * hs, 0.8, 0.9, 0.9);
    if (o.nuque) boule(g, 0.25 * hs, o.nuque, 0, yT - 0.03 * hs, zT - 0.2 * hs, 1.15, 0.9, 0.85);
    const bec = o.bec || "court", cb = o.cBec ?? 0x3a3a3e;
    if (bec === "court") {
      pointe(g, 0.08 * hs, 0.22 * hs, cb, 0, yT - 0.02, zT + 0.33 * hs, Math.PI / 2, 0, 0, 7);
      boule(g, 0.05 * hs, cb, 0, yT - 0.09 * hs, zT + 0.3 * hs, 1.1, 0.5, 1.3);
    }
    if (bec === "fin") {                                                                                                            // long bec fin et courbé vers le bas
      const k = o.becK || 1, z0 = zT + 0.26 * hs;
      courbe(g, [[0, yT - 0.02 * hs, z0 - 0.04], [0, yT - 0.03 * hs, z0 + 0.3 * k], [0, yT - 0.09 * hs, z0 + 0.6 * k], [0, yT - 0.22 * hs, z0 + 0.82 * k]], 0.05 * hs, 0.01, cb, 6);
    }
    yeux(g, 0.13 * hs, yT + 0.06 * hs, zT + 0.23 * hs, (o.grosYeux ? 0.09 : 0.065) * hs, o.grosYeux);
    if (o.oeilPale) for (const s of COTES) boule(g, 0.085 * hs, 0xe6eef2, s * 0.14 * hs, yT + 0.06 * hs, zT + 0.2 * hs);
    if (o.sourcil) for (const s of COTES) boule(g, 0.04 * hs, o.sourcil, s * 0.13 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1.6, 0.55, 0.8);
    if (o.gorgeNoire) boule(g, 0.17 * hs, 0x2a2a30, 0, yT - 0.2 * hs, zT + 0.16 * hs, 0.9, 0.6, 0.6);
    if (d.includes("cristalTete")) amas(g, 0, yT + 0.28 * hs, zT - 0.02, 0.2 * (o.cristalK || 1), cr, -0.1, 1, -0.5, 0.55);          // un petit cristal qui brille sur la tête, comme une huppe
    if (d.includes("huppe")) for (let i = 0; i < 3; i++) pic(g, 0.05, 0.2 + 0.06 * i, o.cHuppe ?? cTe, 0, yT + (0.27 - i * 0.02) * hs, zT - 0.02 - i * 0.07, 0, 1, -0.5 - i * 0.35, 5);
    if (d.includes("collerette")) for (let i = 0; i < 10; i++) {                                                                      // collerette de plumes autour du cou
      const a = Math.PI * (0.1 + 0.8 * i / 9);
      pic(g, 0.08, 0.26, o.cCollerette ?? c2, Math.cos(a) * 0.24, yT - 0.22 * hs + Math.sin(a) * 0.04, zT - 0.12 - 0.04 * Math.sin(a), Math.cos(a) * 0.8, -0.8, -0.5, 5);
    }
    etiq(g, n0, "tete");
    n0 = g.children.length;
    // ---- la queue ----
    const q = o.queue || "courte", cq = o.cQueue ?? cA;
    const plume = (x, y, z, r, sx, sy, sz, rz, rx, col) => { const m = boule(g, r, col, x, y, z, sx, sy, sz); m.rotation.z = rz; m.rotation.x = rx; return m; };
    if (q === "courte") for (let i = 0; i < 3; i++) plume((i - 1) * 0.09, yC + 0.12 + (rond ? 0.1 : 0), -0.46 - (rond ? 0.08 : 0), 0.12, 0.35, 1.7 + (i === 1 ? 0.3 : 0), 0.6, -(i - 1) * 0.5, -0.65, cq);
    if (q === "longue") for (let i = 0; i < 3; i++) {
      const m = plume((i - 1) * 0.11, yC + 0.02, -0.6, 0.13, 0.45, 0.25, 3.2, 0, 0.0, cq); m.rotation.y = (i - 1) * 0.12;
      if (o.cBoutQueue) lueur(g, 0.07, o.cBoutQueue, (i - 1) * 0.17, yC + 0.02, -1.0, 0.8, 0.5, 1.6, 0.5);                           // le bout de chaque plume brille doucement
    }
    etiq(g, n0, "queue");
    for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps";
    marquerTete(g, yT, zT, 0.3 * hs, yT - 0.25 * hs, zT - 0.12, -1.2);
    g.userData.m = { yCorps: yC, yTete: yT, zTete: zT, jambe: J, pliees: true };
    return g;
  }
  FORMES.oiseauPierre = oiseauPierre;
  ANIM.oiseauPierre = (o, grand, g) => ANIM.oiseau(o, grand, g);

  // ---------- le wallaby : debout sur ses grandes pattes arrière (cuisse, genou, jambe, long pied), petits bras à mains, longues oreilles, queue épaisse ----------
  FORMES.wallaby = function (o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cp = o.cPattes ?? c, K = o.corpsK || 1, hs = o.tete || 1, P = o.puissance || 1, cr = o.cCristal ?? 0xeaf4ff;
    for (const s of COTES) {
      const nom = "patteAr" + cote(s);
      T(boule(g, 0.27 * P, c, s * 0.34 * K, 0.6, -0.05, 0.9, 1.3, 1.3), nom);                                    // la grosse cuisse
      T(lien(g, [s * 0.34 * K, 0.52, 0.04], [s * 0.34 * K, 0.3, -0.08], 0.14 * P, 0.1, cp), nom);                 // le haut de la jambe, qui part vers l'arrière
      T(boule(g, 0.1 * P, cp, s * 0.34 * K, 0.3, -0.08), nom);                                                    // le jarret
      T(lien(g, [s * 0.34 * K, 0.3, -0.08], [s * 0.33 * K, 0.1, 0.2], 0.09 * P, 0.065, cp), nom);                 // le bas de la jambe
      T(boule(g, 0.11, o.cPieds ?? cp, s * 0.33 * K, 0.06, 0.42, 0.9, 0.5, 2.6), nom);                            // le long pied plat
      for (const dd of [-1, 0, 1]) T(boule(g, 0.035, o.cPieds ?? cp, s * 0.33 * K + dd * 0.05, 0.05, 0.66, 1, 0.7, 1), nom);   // les orteils
    }
    const corps = boule(g, 0.5, c, 0, 1.0, -0.02, 0.85 * K, 1.3, 0.85); corps.rotation.x = 0.3;
    const vent = boule(g, 0.4, c2, 0, 0.95, 0.15, 0.7 * K, 1.1, 0.55); vent.rotation.x = 0.3;
    if (o.cape) { const m = boule(g, 0.4, o.cape, 0, 1.38, -0.12, 1.15 * K, 0.5, 0.9); m.rotation.x = 0.3; }
    const yT = 1.82, zT = 0.38;
    let n0 = g.children.length;
    boule(g, 0.27 * hs, c, 0, yT, zT, 1, 0.95, 1.05);
    boule(g, 0.15 * hs, o.cMuseau ?? c2, 0, yT - 0.08 * hs, zT + 0.25 * hs, 0.95, 0.8, 1.2);
    boule(g, 0.05 * hs, 0x1c1c20, 0, yT - 0.05 * hs, zT + 0.42 * hs, 1.2, 0.9, 1);
    for (const s of COTES) {
      boule(g, 0.1 * hs, c, s * 0.2 * hs, yT - 0.05 * hs, zT + 0.1 * hs, 0.8, 0.8, 0.8);                           // les joues
      pointe(g, 0.1 * hs, 0.42 * hs, c, s * 0.14 * hs, yT + 0.3 * hs, zT - 0.08, -0.15, -s * 0.2, 0, 6);
      pointe(g, 0.06 * hs, 0.3 * hs, o.cOrInt ?? 0xe8b0b0, s * 0.14 * hs, yT + 0.3 * hs, zT - 0.05, -0.15, -s * 0.2, 0, 6);
      if (o.boutOreille) pointe(g, 0.05 * hs, 0.12 * hs, o.boutOreille, s * 0.2 * hs, yT + 0.5 * hs, zT - 0.1, -0.15, -s * 0.2, 0, 6);
      if (o.joueBlanche) boule(g, 0.09 * hs, 0xf8f4ea, s * 0.17 * hs, yT - 0.09 * hs, zT + 0.2 * hs, 0.5, 0.45, 1.9);
    }
    yeux(g, 0.13 * hs, yT + 0.06 * hs, zT + 0.2 * hs, 0.055 * hs, o.grosYeux);
    if (o.cristalFront) amas(g, 0, yT + 0.26 * hs, zT + 0.02, 0.18, cr, 0, 1, 0.2, 0.55);                              // un petit cristal de quartz entre les oreilles
    etiq(g, n0, "tete");
    for (const s of COTES) {
      const nom = "patteAv" + cote(s);
      T(lien(g, [s * 0.32 * K, 1.35, 0.15], [s * 0.28 * K, 1.12, 0.32], 0.09, 0.07, c), nom);                     // le bras
      T(boule(g, 0.065, c, s * 0.28 * K, 1.12, 0.32), nom);                                                       // le coude
      T(lien(g, [s * 0.28 * K, 1.12, 0.32], [s * 0.25 * K, 0.98, 0.5], 0.07, 0.055, c), nom);                     // l'avant-bras
      T(boule(g, 0.075, o.cMains ?? cp, s * 0.25 * K, 0.95, 0.54), nom);                                          // la main
      for (const dd of [-1, 1]) T(boule(g, 0.03, o.cMains ?? cp, s * 0.25 * K + dd * 0.04, 0.92, 0.6), nom);
    }
    n0 = g.children.length;
    const nq = 11, kq = o.queueK || 1;                                                                            // la queue épaisse, qui se pose au sol
    for (let i = 0; i < nq; i++) {
      const w = i / (nq - 1);
      const col = o.anneaux && (i % 3 === 2) ? o.anneaux : (w > 0.85 && o.boutQueue ? o.boutQueue : (o.cQueue ?? c));
      boule(g, (0.17 - 0.1 * w) * (grand ? 1.1 : 1), col, 0, 0.62 - 0.45 * Math.pow(w, 0.6), -0.36 - 1.55 * kq * w, 1, 1, 1.5);
    }
    if (o.cristalQueue) amas(g, 0, 0.2, -0.36 - 1.55 * kq * 0.9, 0.24, cr, 0, 1, -0.4, 0.55);                         // du quartz au bout de la queue
    etiq(g, n0, "queue");
    if (o.cristauxDos) { n0 = g.children.length; for (const s of COTES) amas(g, s * 0.18 * K, 1.32, -0.2, 0.2, cr, s * 0.3, 1, -0.5, 0.5); etiq(g, n0, "corps"); }
    marquerTete(g, yT, zT, 0.27 * hs, yT - 0.25 * hs, zT - 0.2, -1.0);
    return g;
  };
  ANIM.wallaby = () => ({ mode: "saut", p: { tete: [0, 1.6, 0.25], queue: [0, 0.6, -0.4], patteArG: [0.34, 0.75, -0.05], patteArD: [-0.34, 0.75, -0.05], patteAvG: [0.3, 1.3, 0.2], patteAvD: [-0.3, 1.3, 0.2] }, c: () => null });

  // ---------- le chinchilla : une boule de poils assise, d'immenses oreilles rondes, de longues moustaches, queue en panache, cristaux sur le dos ----------
  FORMES.chinchilla = function (o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, K = o.K || 1, hs = o.tete || 1, cr = o.cCristal ?? 0xff9fc4;
    for (const s of COTES) {
      const nom = "patteAr" + cote(s);
      T(boule(g, 0.3, c, s * 0.4 * K, 0.32, -0.02, 0.9, 0.95, 1.25), nom);
      T(boule(g, 0.12, o.cPieds ?? c2, s * 0.38 * K, 0.07, 0.3, 0.95, 0.55, 1.5), nom);
      for (const dd of [-1, 0, 1]) T(boule(g, 0.04, o.cPieds ?? c2, s * 0.38 * K + dd * 0.06, 0.05, 0.44, 1, 0.7, 1), nom);
    }
    boule(g, 0.58, c, 0, 0.7, -0.05, K, 1.05, 0.98);
    boule(g, 0.44, c2, 0, 0.62, 0.22, 0.78 * K, 0.92, 0.55);
    if (o.dosFonce) boule(g, 0.46, o.dosFonce, 0, 0.85, -0.22, 0.85 * K, 0.9, 0.7);
    if (o.collerette) boule(g, 0.48, o.collerette, 0, 1.0, 0.05, 1.12 * K, 0.55, 1.0);
    for (const s of COTES) {
      const nom = "patteAv" + cote(s);
      T(lien(g, [s * 0.3 * K, 0.88, 0.25], [s * 0.2 * K, 0.52, 0.55], 0.08, 0.06, c), nom);
      T(boule(g, 0.075, o.cMains ?? c2, s * 0.19 * K, 0.5, 0.58), nom);
      for (const dd of [-1, 1]) T(boule(g, 0.03, o.cMains ?? c2, s * 0.19 * K + dd * 0.04, 0.48, 0.64), nom);
    }
    const yT = 1.22, zT = 0.18;
    let n0 = g.children.length;
    boule(g, 0.4 * hs, c, 0, yT, zT, 1.08, 0.95, 1.02);
    boule(g, 0.19 * hs, c2, 0, yT - 0.1 * hs, zT + 0.34 * hs, 1.0, 0.8, 0.85);
    boule(g, 0.055 * hs, o.cNez ?? 0xd8909a, 0, yT - 0.05 * hs, zT + 0.5 * hs, 1.2, 0.9, 1);
    for (const s of COTES) {
      boule(g, 0.24 * hs, o.cOreilles ?? c, s * 0.3 * hs, yT + 0.34 * hs, zT - 0.07, 0.8, 1.45, 0.3);             // les immenses oreilles rondes
      boule(g, 0.16 * hs, o.cOrInt ?? 0xe3b6bd, s * 0.3 * hs, yT + 0.33 * hs, zT - 0.02, 0.7, 1.3, 0.25);
      boule(g, 0.13 * hs, c2, s * 0.2 * hs, yT - 0.07 * hs, zT + 0.28 * hs, 0.9, 0.8, 0.9);                       // les joues rondes
      for (let i = 0; i < 3; i++) lien(g, [s * 0.12 * hs, yT - 0.1 * hs, zT + 0.44 * hs], [s * (0.5 + i * 0.06) * hs, yT - 0.12 * hs + (i - 1) * 0.1 * hs, zT + 0.5 * hs], 0.009, 0.004, 0xf4f4f6, 4);
    }
    yeux(g, 0.17 * hs, yT + 0.1 * hs, zT + 0.34 * hs, 0.075 * hs);
    if (o.toupet) { boule(g, 0.2 * hs, o.toupet, 0, yT + 0.35 * hs, zT + 0.02, 1, 0.8, 1); }
    if (o.cristalFront) amas(g, 0, yT + 0.32 * hs, zT + 0.08, 0.18, cr, 0, 1, 0.2, 0.55);
    etiq(g, n0, "tete");
    n0 = g.children.length;
    const nq = 7, kq = o.queueK || 1;                                                                            // la queue en panache, relevée
    for (let i = 0; i < nq; i++) { const w = i / (nq - 1); boule(g, (0.2 - 0.04 * w) * kq, w > 0.65 ? (o.cBoutQueue ?? 0x55565c) : c, 0, 0.35 + 0.8 * kq * Math.pow(w, 1.3), -0.62 - 0.35 * kq * Math.sin(w * 2.2), 1, 1, 1.2); }
    etiq(g, n0, "queue");
    if (o.cristauxDos) { n0 = g.children.length; amas(g, 0, 1.22, -0.45, 0.3, cr, 0, 1, -0.5, 0.5); for (const s of COTES) amas(g, s * 0.3 * K, 1.08, -0.35, 0.2, o.cCristal2 ?? cr, s * 0.5, 1, -0.3, 0.5); etiq(g, n0, "corps"); }
    marquerTete(g, yT, zT, 0.4 * hs, yT - 0.3 * hs, zT - 0.1, -1.2);
    return g;
  };
  ANIM.chinchilla = () => ({ mode: "bipede", p: { tete: [0, 1.0, 0.1], queue: [0, 0.4, -0.55], patteArG: [0.4, 0.5, 0], patteArD: [-0.4, 0.5, 0], patteAvG: [0.3, 0.88, 0.25], patteAvD: [-0.3, 0.88, 0.25] }, c: () => null });

  // ---------- le gecko : grosse tête aux immenses yeux dorés, pattes à coude et à doigts avec disques collants, queue annelée, taches dorées qui luisent ----------
  FORMES.gecko = function (o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, K = o.K || 1, hs = o.tete || 1, cp = o.cPelotes ?? c2, cr = o.cCristal ?? 0x70f0a0;
    boule(g, 0.42 * K, c, 0, 0.42, 0, 0.8, 0.5, 1.5);
    boule(g, 0.36 * K, c2, 0, 0.34, 0.05, 0.7, 0.4, 1.3);
    boule(g, 0.3 * K, c, 0, 0.42, 0.55 * K, 0.75, 0.55, 0.9);                                                      // le cou, qui rejoint la tête
    boule(g, 0.3 * K, c, 0, 0.4, -0.5 * K, 0.8, 0.5, 1.0);                                                         // les hanches
    let n0 = g.children.length;
    const zH = 0.82 + 0.05 * K;
    boule(g, 0.34 * hs * K, c, 0, 0.5, zH, 1.05, 0.75, 1.15);
    boule(g, 0.2 * hs * K, o.cMuseau ?? c, 0, 0.45, zH + 0.3 * (1 + 0.1 * (hs - 1)), 0.95, 0.65, 1.1);
    boule(g, 0.035, 0x1c1c20, 0, 0.47, zH + 0.52 * (1 + 0.1 * (hs - 1)), 1.2, 0.8, 1);
    boule(g, 0.2 * K, o.cGorge ?? c2, 0, 0.36, zH + 0.1, 0.9, 0.4, 1.2);                                          // la gorge claire
    for (const s of COTES) {                                                                                         // les gros yeux dorés à pupille fendue
      boule(g, 0.16 * hs * K, o.cCreteOeil ?? c, s * 0.2 * hs * K, 0.7 * K, zH + 0.08, 1, 1, 1);
      boule(g, 0.125 * hs * K, o.cOeil ?? 0xe9c24a, s * 0.21 * hs * K, 0.72 * K, zH + 0.16, 1, 1, 0.85, true);
      boule(g, 0.07 * hs * K, 0x1c1c20, s * 0.215 * hs * K, 0.72 * K, zH + 0.25, 0.4, 1.5, 0.5);
      boule(g, 0.03, 0xffffff, s * 0.24 * hs * K, 0.78 * K, zH + 0.28);
      boule(g, 0.06 * K, c2, s * 0.14 * K, 0.4, zH + 0.42 * (1 + 0.1 * (hs - 1)), 3.0, 0.4, 1);                       // le sourire
    }
    if (o.sourire) for (const s of COTES) boule(g, 0.02, 0x1c1c20, s * 0.14, 0.4, zH + 0.46 * (1 + 0.1 * (hs - 1)), 3.5, 0.6, 1);
    if (o.crete) for (let i = 0; i < 3; i++) pic(g, 0.045, 0.14 + 0.03 * i, o.cCrete ?? 0xe09a3a, 0, 0.72 * K, zH - 0.1 - i * 0.12, 0, 1, -0.5, 5);   // petite crête sur la tête
    etiq(g, n0, "tete");
    for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const nom = "patte" + (pz > 0 ? "Av" : "Ar") + cote(px), x0 = px * 0.34 * K, z0 = pz * 0.4, xe = px * 0.62 * K, ze = pz * 0.46 + (pz > 0 ? -0.08 : 0.1), x1 = px * 0.68 * K, z1 = pz * 0.52 + 0.1 * pz + 0.04;
      T(lien(g, [x0, 0.34, z0], [xe, 0.27, ze], 0.1 * K, 0.07 * K, c), nom);                                       // le haut de la patte, vers le côté
      T(boule(g, 0.07 * K, c, xe, 0.27, ze), nom);                                                                 // le coude
      T(lien(g, [xe, 0.27, ze], [x1, 0.09, z1], 0.065 * K, 0.055 * K, c), nom);                                    // l'avant-bras
      T(boule(g, 0.06, c, x1, 0.07, z1, 1, 0.7, 1), nom);
      for (let dd = -1.5; dd <= 1.5; dd += 1) {                                                                    // quatre doigts écartés, un disque collant au bout
        const a = dd * 0.45, ex = x1 + px * Math.cos(a * 0.9) * 0.12, ez = z1 + Math.sin(a) * 0.2 + (pz > 0 ? 0.08 : -0.02);
        T(lien(g, [x1, 0.06, z1], [ex, 0.05, ez], 0.02, 0.018, c, 4), nom);
        T(boule(g, 0.04 * K, cp, ex, 0.04, ez, 1, 0.35, 1), nom);
      }
    }
    n0 = g.children.length;
    const nq = 9, bande = o.bandes;
    for (let i = 0; i < nq; i++) {
      const m = boule(g, (0.17 - i * 0.015) * K, bande && i % 2 ? bande : c, Math.sin(i * 0.6) * 0.14, 0.38 - i * 0.02, -0.72 - i * 0.2, 1, 0.8, 1.35);
      if (i === nq - 1 && o.cBoutQueue) m.material = matLueur(o.cBoutQueue, 0.5);
    }
    etiq(g, n0, "queue");
    n0 = g.children.length;
    if (o.cTaches) for (let i = 0; i < (o.nTaches || 10); i++) {                                                  // les taches dorées, des deux côtés, qui luisent doucement
      const z = 0.55 - i * 0.14, x = (i % 2 ? 1 : -1) * 0.14 * (1 - Math.abs(z) * 0.2);
      lueur(g, (o.rTaches ?? 0.065) * K, o.cTaches, x, 0.42 + 0.19 * K * Math.sqrt(Math.max(0, 1 - (x / 0.34) ** 2)), z, 1.1, 0.3, 1.1, o.tachesLueur ?? 0.4);
    }
    if (o.dosCristaux) for (let i = 0; i < 5; i++) cristal(g, 0, 0.66 * K, 0.5 - i * 0.22, (0.15 - i * 0.012) * (o.cristalK || 1), 0.045, cr, 0, 1, -0.3, 0.5);      // des cristaux le long du dos
    etiq(g, n0, "corps");
    marquerTete(g, 0.55, zH, 0.34 * hs * K, 0.45, 0.55, -0.5);
    return g;
  };
  ANIM.gecko = () => ({ mode: "quad", p: _anPattesquad({ tete: [0, 0.5, 0.6], queue: [0, 0.4, -0.6] }, 0.42, 0.34, 0.4, -0.4), c: () => null });

  // ---------- l'oursin : boule de piquants à bouts brillants, bouche et yeux sur le devant, joues roses, cristaux en couronne ----------
  FORMES.oursin = function (o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, K = o.K || 1, yC = 0.55 * K, R = 0.46 * K;
    boule(g, R, c, 0, yC, 0, 1, 0.88, 1);
    boule(g, 0.36 * K, o.cVentre ?? c2, 0, yC - 0.14 * K, 0.04, 1, 0.7, 1);
    const n = o.nPiquants || 60, longs = o.longs || 0;
    const ga = Math.PI * (3 - Math.sqrt(5));
    let nb = 0;
    for (let i = 0; i < n; i++) {                                      // des piquants répartis sur la sphère (spirale de Fibonacci)
      const yy = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - yy * yy), th = i * ga;
      const dx = Math.cos(th) * r, dz = Math.sin(th) * r, dy = yy;
      if (dy < -0.2) continue;
      if (dz > 0.55 && dy > -0.1 && dy < 0.75 && Math.abs(dx) < 0.62) continue;
      const Lp = (o.piquantL ?? 0.3) * K * (longs && i % 5 === 0 ? 1.0 + longs : 1) * (0.85 + 0.3 * ((i * 7) % 5) / 4);
      const col = i % 3 === 0 ? (o.cBouts ?? c) : (i % 3 === 1 ? c : (o.cPiquants2 ?? c2));
      const bx = dx * R * 0.9, by = yC + dy * R * 0.8, bz = dz * R * 0.9;
      T(pic(g, 0.05 * K * (grand ? 1.1 : 1), Lp, col, bx, by, bz, dx, dy * 1.1, dz, 5), "tentacules");
      if (o.cBoutPiquant && i % 2 === 0) { const l = Math.hypot(dx, dy * 1.1, dz); T(lueur(g, 0.035 * K, o.cBoutPiquant, bx + dx / l * Lp, by + dy * 1.1 / l * Lp, bz + dz / l * Lp, 1, 1, 1, 0.55), "tentacules"); nb++; }   // le bout du piquant brille
    }
    yeux(g, 0.17 * K, yC + 0.2 * K, R * 0.97, 0.08 * K, true);
    boule(g, 0.05 * K, 0x2a2228, 0, yC - 0.03 * K, R * 1.0, 1.7, 0.7, 0.6);          // la petite bouche
    for (const s of COTES) boule(g, 0.06 * K, o.cJoue ?? 0xf0a0a8, s * 0.27 * K, yC + 0.0, R * 0.9, 1.2, 0.8, 0.5);   // les joues roses
    for (let i = 0; i < 8; i++) {                                                     // les pieds-ventouses
      const a = i * Math.PI / 4;
      boule(g, 0.07 * K, o.cVentre ?? c2, Math.sin(a) * 0.32 * K, 0.07, Math.cos(a) * 0.32 * K, 1, 1.1, 1);
    }
    if (o.couronne) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; T(cristal(g, Math.sin(a) * 0.14, yC + 0.38 * K, Math.cos(a) * 0.14 - 0.08, 0.3, 0.06, o.couronne, Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5 - 0.2, 0.55), "tentacules"); }
    else if (o.cristalK) T(cristal(g, 0, yC + 0.38 * K, -0.08, 0.22, 0.05, o.cCristal ?? 0xc080ff, 0, 1, -0.2, 0.55), "tentacules");
    marquerTete(g, yC + 0.1, 0.35, 0.3, yC - 0.1, 0.1, -0.6);
    return g;
  };
  ANIM.oursin = () => ({ mode: "ramper", p: { tete: [0, 0.5, 0.4], tentacules: [0, 0.55, 0] }, c: () => null });

  // ---------- la patelle : coquille bombée à côtes rayées collée au rocher, pied mou rose, deux petits yeux sur tiges, perle qui brille ----------
  FORMES.patelle = function (o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, K = o.K || 1, H = (o.hauteur ?? 0.7) * K, R = 0.62 * K, y0 = 0.26 * K;
    boule(g, 0.5 * K, o.cPied ?? c2, 0, 0.17 * K, 0.03, 1.3, 0.3, 1.35);                       // le pied
    boule(g, 0.2 * K, o.cPied ?? c2, 0, 0.22 * K, 0.62 * K, 1, 0.75, 1.0).userData.p = "tete";        // la tête
    for (const s of COTES) {
      lien(g, [s * 0.08 * K, 0.28 * K, 0.7 * K], [s * 0.13 * K, 0.5 * K, 0.78 * K], 0.025 * K, 0.02 * K, o.cPied ?? c2, 5).userData.p = "tentacules";
      boule(g, 0.07 * K, 0x1c1c20, s * 0.13 * K, 0.53 * K, 0.8 * K, 1, 1, 1, true).userData.p = "tentacules";
      boule(g, 0.025 * K, 0xffffff, s * 0.14 * K + 0.02, 0.56 * K, 0.85 * K).userData.p = "tentacules";
    }
    // la coquille : un profil bombé en 4 anneaux (large en bas, qui se resserre en haut)
    const prof = u => R * Math.pow(1 - u, 0.72);                         // rayon à la hauteur relative u
    const us = [0, 0.3, 0.6, 0.85, 1];
    for (let i = 0; i < 4; i++) lien(g, [0, y0 + H * us[i], 0], [0, y0 + H * us[i + 1], 0], prof(us[i]) + 0.001, prof(us[i + 1]) + 0.001, i % 2 ? (o.cBandes ?? c2) : c, 20);
    const nb = o.nCotes || 12;
    for (let i = 0; i < nb; i++) {                                                                       // les côtes, claires et foncées en alternance, qui suivent le bombé
      const a = i / nb * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a), col = i % 2 ? (o.cCotes ?? c2) : (o.cCotes2 ?? o.cCotes ?? c2);
      for (let k = 0; k < 3; k++) { const u0 = [0, 0.4, 0.75][k], u1 = [0.4, 0.75, 1][k], r0 = prof(u0) * 1.02 + 0.004, r1 = prof(u1) * 1.02 + 0.004; lien(g, [sa * r0, y0 + H * u0, ca * r0], [sa * r1, y0 + H * u1, ca * r1], 0.045 * K * (1 - u0 * 0.5), 0.035 * K * (1 - u1 * 0.5), col, 5); }
    }
    tube(g, R * 0.98, R * 1.02, 0.07 * K, o.cBord ?? c2, 0, y0, 0);                                      // le bord de la coquille
    const perle = lueur(g, 0.09 * K, o.cPerle ?? 0xfff0f6, 0, y0 + H * 1.0 + 0.02, 0, 1, 0.9, 1, 0.5);   // la perle, qui brille doucement
    if (o.balanes) for (let i = 0; i < o.balanes; i++) {                                                  // des petits coquillages blancs collés dessus
      const a = i * 2.4, h = 0.08 + ((i * 0.37) % 0.65), rr = prof(h) * 1.0;
      pointe(g, 0.06 * K, 0.12 * K, 0xf6f0e4, Math.sin(a) * rr, y0 + h * H, Math.cos(a) * rr, Math.cos(a) * 0.9, -Math.sin(a) * 0.9, 0, 7);
    }
    if (o.algues) for (let i = 0; i < 6; i++) {                                                            // des taches d'algues vertes sur la coquille
      const hh = 0.1 + 0.55 * ((i * 0.37) % 1), rr = prof(hh) * 1.0, a = i * 2.2 + 0.4;
      boule(g, 0.1 * K, o.algues, Math.sin(a) * rr, y0 + hh * H, Math.cos(a) * rr, 1.2, 0.8, 0.5).rotation.y = a;
    }
    marquerTete(g, 0.3 * K, 0.62 * K, 0.2 * K, 0.2 * K, 0.4 * K, -0.7);
    return g;
  };
  ANIM.patelle = () => ({ mode: "ramper", p: { tete: [0, 0.25, 0.5], tentacules: [0, 0.3, 0.72] }, c: () => null });

  // ---------- les formes de mammifères : une fonction par animal, mais tout passe par quadPierre ----------
  for (const nom of ["chamois", "yak", "daman", "maki", "lionMarbre"]) { FORMES[nom] = quadPierre; ANIM[nom] = ANIM.quadPierre; }
  for (const nom of ["choucas", "tichodrome"]) { FORMES[nom] = oiseauPierre; ANIM[nom] = ANIM.oiseauPierre; }

  // =================================================================================================================
  // Palettes : chamois = terre cuite et crème ; yak = ardoise bleutée et mousse ; wallaby = granit rosé et quartz ; chinchilla = gris-bleu perle et quartz rose ;
  // daman = ocre et sable, veine dorée ; choucas = ardoise nuit et turquoise ; tichodrome = bleu de roche et rouge ; oursin = prune et corail ;
  // patelle = terre cuite rayée, algues, perle ; gecko = vert-de-gris et or ; maki = mauve-taupe et ambre ; lion = marbre crème, sable, rosé et or.
  ajouterEspeces({
    // ----- 130 : chamois : terre cuite, face crème au masque sombre, petit cristal d'ambre sur le front
    Chamoisin: ["chamois", { c: 0xc2784a, c2: 0xf2e4c6, cTete: 0xf4e8cc, cMuseau: 0xf4e8cc, cPattes: 0xa8683c, cBas: 0x8a5230, L: 0.85, H: 0.62, W: 0.5, jambe: 0.5, jl: 0.09, tete: 1.2, museau: 0.7,
      oreilles: "larges", cOreilles: 0xc2784a, cOreillesInt: 0xf2d0b0, queue: "courte", cQueue: 0x3a2a22, grosYeux: true, sabots: true, cornesK: 0.4, cCristal: 0xffa840, cristalK: 0.9,
      fx: ["masqueChamois", "cornesCrochet", "cristalFront"] }],
    // ----- 131 : yak : ardoise bleutée, franges, touffe de front, mousse sur le dos
    Yakinou: ["yak", { c: 0x56668a, c2: 0x8fa0c0, cMuseau: 0xe6d8c0, L: 0.9, H: 0.78, W: 0.8, jambe: 0.2, jl: 0.15, tete: 1.15, museau: 0.5, oreilles: "petites", cOreilles: 0x44547a, cOreillesInt: 0xd0b8a8,
      queue: "yak", cQueue: 0x56668a, cPompon: 0x7c8eb2, cFrange: 0x8fa0c0, grosYeux: true, sabots: true, botte: true, cBotte: 0x7c8eb2, franges: 6, longFrange: 0.3, cFranges: 0x9aaccc, cFranges2: 0x6e80aa, cornesK: 0.4,
      cCornes: 0xece2cc, cBoutCornes: 0xffd04a, cMousse: 0x6f9a4a, cMousse2: 0x8fb85e,
      fx: ["cornesYak", "touffeFront", "frangeYak", "mousseCroupe"] }],
    // ----- 132 : wallaby : granit rosé, mains et pieds brun terre, quartz blanc
    Wallabillon: ["wallaby", { c: 0xd3a193, c2: 0xf6e6d4, cPattes: 0xb7806f, cMuseau: 0xf6e6d4, cMains: 0x8c5a48, cPieds: 0x8c5a48, cOrInt: 0xf0b8b8, tete: 1.15, grosYeux: true, queueK: 0.55, cQueue: 0xd3a193, corpsK: 1,
      cristalFront: true, cCristal: 0xeaf4ff }],
    // ----- 133 : chinchilla : gris-bleu perle, ventre blanc, quartz rose
    Chinchilin: ["chinchilla", { c: 0xa9b8d2, c2: 0xf2f4fa, cOreilles: 0xa9b8d2, cOrInt: 0xf0b8c8, cPieds: 0xe2e6f0, tete: 1.05, queueK: 0.7, cristalFront: true, cCristal: 0xff9fc4 }],
    // ----- 134 : daman : ocre et sable, sourcils clairs, tache dorsale qui luit doucement
    Damanet: ["daman", { c: 0xc89c5c, c2: 0xf0dcae, cMuseau: 0xf0dcae, cPattes: 0xa9763a, L: 0.9, H: 0.78, W: 0.78, jambe: 0.2, jl: 0.15, tete: 1.05, museau: 0.35, oreilles: "petites", cOreilles: 0xa9763a, cOreillesInt: 0xe8c8a0,
      queue: "bout", cQueue: 0xcf9a4c, grosYeux: true, cDorsal: 0xffc850, griffes: true, cSourcil: 0xf6ecd0,
      fx: ["sourcilsDaman", "tacheDos"] }],
    // ----- 135 : choucas : ardoise nuit, nuque argentée, petit cristal turquoise
    Choucaillou: ["choucas", { rond: true, c: 0x3f4a6e, c2: 0x6c7aa0, cAiles: 0x2e3a5e, cTete: 0x4a5780, nuque: 0xbcc4d4, cBec: 0x3a3a46, cPattes: 0x4a3a40, jambe: 0.14, tete: 1.0, grosYeux: true, bec: "court", cCristal: 0x40e0d0,
      fx: ["cristalTete"] }],
    // ----- 136 : tichodrome : bleu de roche, ailes cramoisies tachées de blanc
    Murillon: ["tichodrome", { rond: true, echelle: 0.85, c: 0x7f93b8, c2: 0xc8d4e6, cAiles: 0xd04a62, cTete: 0x7f93b8, bec: "fin", becK: 0.5, cBec: 0x3a3236, cPattes: 0x3a3236, jambe: 0.14, tete: 0.95, grosYeux: true, queue: "courte", cQueue: 0x56648a, taches: true, cBoutAiles: 0x9a2a42 }],
    // ----- 137 : oursin : prune, piquants à bouts de corail qui brillent
    Oursinet: ["oursin", { c: 0x7a4a94, c2: 0xc69ad4, cBouts: 0xa070b8, cPiquants2: 0x9a68b0, cBoutPiquant: 0xff9a78, nPiquants: 54, piquantL: 0.26, K: 0.95, cVentre: 0xe8b0c8 }],
    // ----- 138 : patelle : terre cuite rayée de crème, pied rose, perle
    Patellin: ["patelle", { c: 0xc96f45, c2: 0xe8a888, cCotes: 0xf0dcc0, cCotes2: 0xa8502f, cBandes: 0xdc8a5c, hauteur: 0.55, nCotes: 10, K: 1, cPied: 0xf0b49a, cBord: 0xf0dcc0, cPerle: 0xfff0f6 }],
    // ----- 139 : gecko : vert-de-gris, ventre crème, taches dorées
    Geckillon: ["gecko", { c: 0x8fb0a0, c2: 0xf0e8cc, cOeil: 0xf0c848, cPelotes: 0xf6e8c8, tete: 1.25, K: 0.95, cTaches: 0xf0c050, nTaches: 8, rTaches: 0.05, tachesLueur: 0.35 }],
    // ----- 140 : maki catta : mauve-taupe, face blanche, queue annelée prune
    Makinou: ["maki", { c: 0xa68a9c, c2: 0xf6f0ee, cTete: 0xf8f4f2, cMuseau: 0xf8f4f2, cPattes: 0xb09aa8, cBas: 0x6a4a58, cOreilles: 0xa68a9c, cOreillesInt: 0xf0d8e0, ventre: true, L: 0.75, H: 0.55, W: 0.45, jambe: 0.4, jl: 0.07, tete: 1.15, museau: 1.3, oreilles: "rondes",
      queue: "maki", cAnneau: 0x5a3a52, cBoutQueue: 0x66e0e0, grosYeux: false, queueK: 0.55, cMasque: 0x34223a,
      fx: ["masqueMaki"] }],
  }, {
    // ===== le 3e stade de l'ancienne famille Marbrette : vieux lion marbré (le stade 2 ne change pas) : marbre crème, crinière blanche, sable et rosé, veines dorées =====
    Marbrette: [null, ["lionMarbre", { c: 0xe4cfb0, c2: 0xf8f2e6, cPattes: 0xdccfb4, cBas: 0xcdbd9c, L: 1.4, H: 0.98, W: 0.98, jambe: 0.62, jl: 0.15, tete: 1.15, museau: 0.65, queue: "lion", cQueue: 0xe9dfca, cBoutQueue: 0xd6bb8c, echelle: 1.05,
      oreilles: "rondes", cOreilles: 0xdccfb4, cOreillesInt: 0xe8b8a8, cVeine: 0xf0c050, cMeche: 0xf8f4ea, cMeche2: 0xd6bb8c, cMeche3: 0xe4d6bc, cMeche4: 0xdcb0a4, cPoitrine: 0xf0e6d2,
      fx: ["criniere", "veines"] }]],
    // ===== les nouvelles familles : [stade 2, stade 3] =====
    Chamoisin: [
      { L: 1.0, H: 0.72, W: 0.56, jambe: 0.72, jl: 0.1, tete: 1.05, cornesK: 0.75, c: 0xb5683c, cPattes: 0x8f5530, cBas: 0x6e4226, cOreilles: 0xb5683c, grosYeux: false, cQueue: 0x2a2018, fier: false, cBoutCornes: 0xffa840,
        fx: ["masqueChamois", "cornesCrochet", "cristalFront", "raieDos", "cristauxEpaules"], cCristal2: 0xffc050, cristalK: 0.9 },                                                           // Chamoisel
      { L: 1.22, H: 0.86, W: 0.62, jambe: 0.9, jl: 0.11, tete: 0.98, cornesK: 1.2, c: 0x9c5a32, c2: 0xf4e8d0, cPattes: 0x6e4226, cBas: 0x4a2c1a, cOreilles: 0x9c5a32, cBoutCornes: 0xffb040, details: ["poilsHerisses"],
        cCristal2: 0xffd060, cristalK: 1.2, nCristaux: 6, cMousse: 0x74a050, cMousse2: 0x96bc62, poitrail: true, bavoir: true, cBavoir: 0xf0e0c4, cCroupe: 0xf4ead2, echelle: 1.05,
        fx: ["masqueChamois", "cornesCrochet", "cristalFront", "raieDos", "cristauxDos", "croupe", "mousseCroupe"] },                                                                           // Chamoiror
    ],
    Yakinou: [
      { c: 0x46547e, c2: 0x6a7ca4, L: 1.15, H: 0.9, W: 0.95, jambe: 0.32, jl: 0.15, tete: 1.05, museau: 0.6, cFrange: 0x5a6c94, bosseK: 1.3, cBosse: 0x3c4872, cornesK: 1.25, cCornes: 0xece2cc, cBoutCornes: 0xffd04a,
        franges: 10, longFrange: 0.62, cFranges: 0x8a9cc2, cFranges2: 0x5a6c94, cOreilles: 0x34406a, cQueue: 0x3c4872, cPompon: 0x6a7ca4, cBotte: 0x5a6c94, fier: true,
        cCristal: 0xffd45a, cristalK: 1.1, nCristaux: 4,
        fx: ["cornesYak", "touffeFront", "frangeYak", "bosse", "mousseDos", "mousseCroupe", "cristauxEpaules"] },                                                                            // Yakarok
    ],
    Wallabillon: [
      { c: 0xb98274, c2: 0xf2dfc8, cape: 0x8a5a54, cPattes: 0xa06a5a, corpsK: 1.2, puissance: 1.25, tete: 1.0, queueK: 1.0, cQueue: 0xb98274, anneaux: 0xf0e4d0, boutQueue: 0x6a3e36, joueBlanche: true, boutOreille: 0x5a3430, grosYeux: false,
        cMains: 0x5a3430, cPieds: 0x6a3e36, cristalFront: true, cristalQueue: true, cristauxDos: true, cCristal: 0xeaf4ff },   // Wallaroche
    ],
    Chinchilin: [
      { c: 0x8c9cc0, c2: 0xe6eaf6, K: 1.1, dosFonce: 0x5e6c94, collerette: 0xc4cde4, toupet: 0xc4cde4, cOreilles: 0x6e7ca2, queueK: 1.15, cBoutQueue: 0xf6f8ff, tete: 1.0, cOrInt: 0xf0a0b8, cristauxDos: true, cCristal: 0xff8cb8, cCristal2: 0xffb4d0 },    // Chinchoroc
    ],
    Damanet: [
      { c: 0xb58238, c2: 0xe6cc98, cMuseau: 0xe6cc98, cPattes: 0x8a5e2a, L: 1.1, H: 0.9, W: 0.9, jambe: 0.26, jl: 0.16, tete: 1.0, cBavoir: 0xe8d4a4, cDorsal: 0xffd060, cOreilles: 0x8a5e2a, grosYeux: false, fier: true,
        cCristal: 0xffd060, cristalK: 0.9, nCristaux: 5, cMousse: 0x6f9a4a, cMousse2: 0x8fb85e, bavoir: true,
        fx: ["sourcilsDaman", "dents", "tacheDos", "cristauxDos", "mousseCroupe"] },                                                                                                            // Damanor
    ],
    Choucaillou: [
      { rond: false, c: 0x2c3558, c2: 0x56648e, cAiles: 0x232c4c, cTete: 0x343f66, nuque: 0xb4bccc, oeilPale: true, bec: "court", cBec: 0x2a2a34, cPattes: 0x3a2e36, jambe: 0.3, tete: 1.0, queue: "longue", cQueue: 0x232c4c, cBoutQueue: 0x40e0d0,
        cCollerette: 0x8896b8, grosYeux: false, fier: true, cCristal: 0x40e0d0, cristalK: 1.2,
        fx: ["cristalTete", "cristauxAiles", "collerette"] },                                                                                                                                  // Choucarok
    ],
    Murillon: [
      { rond: false, c: 0x6a7ea6, c2: 0x4a5a80, cAiles: 0xc2283c, cTete: 0x7f93b8, becK: 1.15, cBec: 0x2a2226, gorgeNoire: true, taches: true, jambe: 0.2, tete: 0.95, queue: "longue", cQueue: 0x34304a, cBoutQueue: 0xff7a9a, grosYeux: false, bandesAiles: 0xe8506a, fier: true, cBoutAiles: 0x7a1a30 },   // Murailor
    ],
    Oursinet: [
      { c: 0x5e3a80, c2: 0xb888d0, cBouts: 0xe0a8c8, cPiquants2: 0x8658a8, cBoutPiquant: 0xff8a68, nPiquants: 70, piquantL: 0.34, longs: 0.9, K: 1.05, couronne: 0xd8a0ff, cVentre: 0xe8a8c4 },    // Oursinoc
    ],
    Patellin: [
      { c: 0xb25a36, c2: 0xdc9a78, cCotes: 0xf2e2c6, cCotes2: 0x8a4226, cBandes: 0xc87a4c, hauteur: 0.95, nCotes: 14, K: 1.05, balanes: 8, cBord: 0xf2e2c6, algues: 0x5f9a4a, cPied: 0xe89a80, cPerle: 0xd8f6ff },    // Patellor
    ],
    Geckillon: [
      { c: 0x6f9a92, c2: 0xe4dcbc, cTaches: 0xf0b838, nTaches: 10, rTaches: 0.06, cOeil: 0xf0c030, bandes: 0x4e7a76, tete: 1.2, K: 1.08, cPelotes: 0xf6ead0, sourire: true, crete: true, cCrete: 0xe0a030, tachesLueur: 0.4 },    // Geckorok
      { c: 0x4c7e86, c2: 0xd8d0b4, cTaches: 0xffc83a, rTaches: 0.085, nTaches: 14, bandes: 0xe0b040, cOeil: 0xf8c830, tete: 1.18, K: 1.15, cPelotes: 0xf8ecd2, dosCristaux: true, cristalK: 1.4, cCristal: 0x70f0c0, sourire: true, cCreteOeil: 0x4c7e86,
        crete: true, cCrete: 0xffc83a, cBoutQueue: 0xffc83a, tachesLueur: 0.5 },   // Geckomur
    ],
    Makinou: [
      { L: 0.9, H: 0.62, W: 0.5, jambe: 0.55, jl: 0.075, tete: 1.1, queueK: 1.0, c: 0x9a7e92, cBas: 0x5a3a48, cBracelet: 0x3a2a38, grosYeux: false, fx: ["masqueMaki", "bracelets"] },                                          // Makirayé
      { L: 1.08, H: 0.72, W: 0.58, jambe: 0.68, jl: 0.085, tete: 1.05, queueK: 1.45, c: 0x8c7088, cBas: 0x4a2e3c, cCollerette: 0xf8f6f4, echelle: 1.05, fier: true, cCristal: 0xffb040, cCristal2: 0x66e0e0, cBoutQueue: 0x66e0e0,
        fx: ["masqueMaki", "bracelets", "ruffMaki", "cristauxEpaules"] },   // Makiroc
    ],
  });
})();
