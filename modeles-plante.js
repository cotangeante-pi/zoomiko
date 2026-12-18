// Les modèles 3D des NOUVELLES familles de l'élément Plante (CREATURES-200.md, section « Plante ») et le 3e stade des anciennes familles Plante qui en reçoivent un
// (Sylvaroi et Parafleur). Chargé APRÈS modeles.js (voir index.html et galerie.html). Codeur 250 : première version ;
// Codeur 278 : phase G (créatures plus belles : pattes articulées, têtes expressives, fourrure et plumes en volumes, parties nouvelles à chaque stade,
// palettes variées, petit détail qui brille doucement). Les 20 familles végétales sont dans modeles-vegetaux.js (pas ici).
//
// COMMENT AJOUTER UNE FAMILLE (la marche à suivre complète est dans l'en-tête de modeles.js) :
//   ajouterEspeces(
//     { NomPetite: ["quadPlante", { c: C.orange, ... }] },                          // stade 1 : ["forme", options]
//     { NomPetite: [ { /* stade 2 : options en plus */ }, { /* stade 3 */ } ] }     // ce qui change à chaque stade
//   );
//   - Une entrée de stade peut être null (rien ne change), un objet (options ajoutées) ou ["autreForme", options].
//   - Pour une famille ANCIENNE (stade 3 ajouté) : n'écris PAS son stade 1 ni 2 : ajouterEspeces(null, { Tisonnet: [null, { ...3e stade... }] });
//   - Formes de ce fichier (noms terminés par « Pl » : aucun conflit avec les autres modeles-*.js) : tetardPl, rainettePl, phasmePl, tapirPl, pandaPl,
//     pandaAssisPl, okapiPl, cobayePl, lamaPl, loirPl, ouistitiPl, dendroPl, kiwiPl, paonPl, paradisierPl, cerfPl. Tout est dans une fonction (rien de global).
//   - Aides : pattesQuad (patte articulée : épaule/cuisse, genou ou jarret, bas, pied), fleur, feuille, lueur (matériau qui brille doucement), bandes (rayures de patte).
"use strict";

(function () {
  const COTES = [-1, 1];
  const cote = s => (s > 0 ? "G" : "D");
  // en : toutes les pièces créées par f() reçoivent le nom d'une pièce mobile (tete, queue, patteAvG…)
  function en(g, nom, f) { const n = g.children.length; f(); for (let i = n; i < g.children.length; i++) g.children[i].userData.p = nom; }
  const lerp3 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

  // ----- le petit détail qui brille doucement : matériau à émission, partagé -----
  const _LUE = new Map();
  function matLueur(c, k) { const cle = c + "|" + k; let m = _LUE.get(cle); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }); _LUE.set(cle, m); } return m; }
  function lueur(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1, k = 0.5) { const m = boule(g, r, c, x, y, z, sx, sy, sz); m.material = matLueur(c, k); return m; }
  const rosee = (g, x, y, z, r = 0.03) => lueur(g, r, 0xe4f8ff, x, y, z, 1, 1, 1, 0.6);
  // une feuille : ellipsoïde plat, orienté (rx, ry, rz)
  function feuille(g, r, coul, x, y, z, rx = 0, ry = 0, rz = 0, ex = 1, ez = 2) { const m = boule(g, r, coul, x, y, z, ex * 0.55, 0.16, ez); m.rotation.set(rx, ry, rz); return m; }
  // une petite fleur : n pétales autour d'un cœur qui brille, tournée vers la normale (nx, ny, nz)
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _n1 = new THREE.Vector3();
  function fleur(g, x, y, z, r, cP, cC, nx = 0, ny = 1, nz = 0, n = 5) {
    _q1.setFromUnitVectors(_Z, _n1.set(nx, ny, nz).normalize());
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      _v1.set(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 0).applyQuaternion(_q1);
      const m = boule(g, r * 0.7, cP, x + _v1.x, y + _v1.y, z + _v1.z, 1, 0.62, 0.3);
      m.quaternion.copy(_q1).multiply(_q2.setFromAxisAngle(_Z, a));
    }
    lueur(g, r * 0.42, cC, x + _n1.x * r * 0.08, y + _n1.y * r * 0.08, z + _n1.z * r * 0.08, 1, 1, 0.8, 0.7);
  }
  // des bandes (rayures) autour d'un membre qui va de p à q (rayons r1 -> r2)
  function bandes(g, p, q, r1, r2, ts, coul, ep = 0.07) {
    for (const t of ts) { const r = r1 + (r2 - r1) * t + 0.012; lien(g, lerp3(p, q, t), lerp3(p, q, Math.min(1, t + ep)), r, r, coul, 8); }
  }
  // un point sur un ellipsoïde (demi-axes a, b, cc, centre cx, cy, cz) : t = avant/arrière (-1..1), phi = angle (0 = flanc, π/2 = dos)
  function surf(a, b, cc, cx, cy, cz, t, phi, k = 1) { const r = Math.sqrt(Math.max(0, 1 - t * t)) * k; return [cx + Math.cos(phi) * a * r, cy + Math.sin(phi) * b * r, cz + t * cc]; }
  // une tache posée à plat sur un ellipsoïde
  function tache(g, a, b, cc, cx, cy, cz, t, phi, r, coul, ex = 1, k = 1.0) {
    const p = surf(a, b, cc, cx, cy, cz, t, phi, k);
    _n1.set((p[0] - cx) / (a * a), (p[1] - cy) / (b * b), (p[2] - cz) / (cc * cc)).normalize();
    const m = boule(g, r, coul, p[0], p[1], p[2], ex, 1, 0.35);
    m.quaternion.setFromUnitVectors(_Z, _n1); return m;
  }
  const fin = g => { for (const m of g.children) if (m.userData.p === undefined) m.userData.p = "corps"; return g; };

  // =====================================================================================================
  // pattesQuad : les quatre pattes articulées d'un mammifère. P : X (écart), zAv, zAr, yAv, yAr (hauteur de l'épaule / de la cuisse), J (hauteur du genou haut),
  // jl (épaisseur), c (haut), cB (bas), cPied, pied ("sabot", "fendu", "doigts", "patte"), cSabot, jarret (recul du jarret), bandes (couleur des rayures), cGriffes
  // =====================================================================================================
  function piedPl(g, tip, x, z, jl, cP, o) {
    if (tip === "sabot") {
      tube(g, jl * 0.85, jl * 1.05, 0.12, o.cSabot ?? 0x2a2622, x, 0.06, z + 0.02);
      boule(g, jl * 0.95, cP, x, 0.15, z, 1, 0.6, 1);
    } else if (tip === "fendu") {
      for (const dd of COTES) boule(g, jl * 0.74, o.cSabot ?? 0x2a2622, x + dd * jl * 0.4, 0.05, z + 0.04, 0.95, 0.62, 1.35);
      boule(g, jl * 0.95, cP, x, 0.13, z, 1, 0.55, 1);
    } else if (tip === "patte") {
      boule(g, jl * 1.2, cP, x, 0.07, z + jl * 0.8, 1.1, 0.55, 1.7);
      for (const dd of [-1, 0, 1]) {
        boule(g, jl * 0.36, cP, x + dd * jl * 0.58, 0.05, z + jl * 1.9, 1, 0.8, 1);
        pointe(g, jl * 0.1, jl * 0.42, o.cGriffes ?? 0xe8e4d8, x + dd * jl * 0.58, 0.05, z + jl * 2.35, Math.PI / 2, 0, 0, 4);
      }
    } else {                                                                                                  // doigts
      boule(g, jl * 1.05, cP, x, 0.06, z + jl * 0.6, 1.05, 0.55, 1.5);
      for (const dd of [-1, 0, 1]) boule(g, jl * 0.38, o.cSabot ?? cP, x + dd * jl * 0.6, 0.045, z + jl * 1.55, 1, 0.8, 1);
    }
  }
  function pattesQuad(g, P) {
    const J = P.J, jl = P.jl, kn = Math.max(J * 0.45, 0.1), cB = P.cB ?? P.c, cP = P.cPied ?? cB;
    for (const sx of COTES) for (const av of [1, -1]) {
      const nom = "patte" + (av > 0 ? "Av" : "Ar") + cote(sx), X = sx * P.X, Z = av > 0 ? P.zAv : P.zAr, yH = av > 0 ? P.yAv : P.yAr;
      const A = [X, yH, Z];
      const B = av > 0 ? [X * 1.02, kn, Z + 0.02] : [X * 1.04, kn, Z - (P.jarret ?? 0.12)];
      const D = av > 0 ? [X * 1.02, 0.07, Z + 0.04] : [X * 1.03, 0.07, Z - 0.01];
      const r1 = jl * (av > 0 ? 1.35 : 1.6), r2 = jl * 0.92, r3 = jl * 0.78;
      en(g, nom, () => {
        boule(g, jl * (av > 0 ? 1.75 : 2.1), P.cH ?? P.c, X * 1.03, yH - 0.03, Z, 0.9, 1.35, 1.2);                // l'épaule ou la cuisse
        lien(g, A, B, r1, r2, P.c, 8); lien(g, B, D, r2, r3, cB, 8);
        boule(g, jl * 0.98, P.c, B[0], B[1], B[2]);                                                              // le genou ou le jarret
        if (P.bandes) { bandes(g, A, B, r1, r2, [0.12, 0.42, 0.72], P.bandes, 0.1); bandes(g, B, D, r2, r3, [0.2, 0.6], P.bandes, 0.12); }
        piedPl(g, P.pied || "doigts", D[0], D[2], jl, cP, P);
      });
    }
  }
  // animation des quadrupèdes de ce fichier : les pivots sont dans g.userData.m
  function animQuad(mode) {
    return (o, grand, g) => {
      const u = g.userData.m, p = { tete: u.pTete, queue: u.pQueue };
      for (const sx of COTES) { p["patteAv" + cote(sx)] = [sx * u.ax, u.ayAv ?? u.ay, u.zAv]; p["patteAr" + cote(sx)] = [sx * u.ax, u.ayAr ?? u.ay, u.zAr]; }
      if (u.pSol) p.sol = u.pSol;
      return { mode: mode || "quad", p, c: () => null };
    };
  }
  // une tête de mammifère simple, mignonne (crâne, museau, truffe, yeux, sourire, joues) : u = { y, z, hs, c, cM, cNez, ... }
  function teteMignonne(g, u) {
    const hs = u.hs || 1, y = u.y, z = u.z, c = u.c, cM = u.cM ?? c;
    boule(g, 0.34 * hs, c, 0, y, z, 1.05, 0.97, 1);
    boule(g, 0.17 * hs, cM, 0, y - 0.09 * hs, z + 0.28 * hs, 1.05, 0.85, 0.9);
    boule(g, 0.055 * hs, u.cNez ?? 0x25201f, 0, y - 0.05 * hs, z + 0.4 * hs, 1.25, 0.9, 1, true);
    for (const s of COTES) { boule(g, 0.015 * hs, 0x3a2a28, s * 0.05 * hs, y - 0.15 * hs, z + 0.37 * hs, 1.4, 0.8, 1); boule(g, 0.16 * hs, u.cJoue ?? c, s * 0.2 * hs, y - 0.1 * hs, z + 0.1 * hs, 0.9, 0.85, 0.95); }
    yeux(g, 0.135 * hs, y + 0.07 * hs, z + 0.26 * hs, 0.066 * hs, u.gros !== false);
  }

  // ---------- le têtard (stade 1 sans pattes, stade 2 avec ses quatre pattes) ----------
  function tetardPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, np = o.pattes || 0, tk = o.queueK || 1;
    boule(g, 0.5, c, 0, 0.5, 0.15, 1.0, 0.85, 1.12);
    boule(g, 0.42, c2, 0, 0.4, 0.28, 0.85, 0.6, 0.9);
    boule(g, 0.3, c, 0, 0.55, 0.62, 1.15, 0.8, 0.9);                                         // la tête, large
    for (let i = 0; i < (S === 1 ? 10 : 6); i++) lueur(g, 0.045, o.cTaches ?? C.or, Math.sin(i * 2.4) * 0.3, 0.74 + Math.cos(i) * 0.04, 0.5 - (i % 5) * 0.2, 1, 0.5, 1, 0.4);   // taches dorées qui brillent
    for (const s of COTES) boule(g, 0.07, 0xf4a8b0, s * 0.36, 0.5, 0.86, 1, 0.8, 0.5);       // les joues roses
    yeux(g, 0.2, 0.8, 0.72, 0.085, true);
    boule(g, 0.05, 0x2a3a2a, 0, 0.5, 0.97, 1.8, 0.4, 0.5);                                   // la petite bouche
    en(g, "queue", () => {
      const n = Math.round(10 * tk);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), z = -0.3 - i * 0.14 * (2 / tk) * 0.55;
        const x = Math.sin(i * 0.6) * 0.07 * u * 3;
        boule(g, 0.17 * (1 - u * 0.75), c, x, 0.46, z, 0.55, 0.85, 1.5);
        boule(g, 0.3 * (1 - u * 0.5), c2, x, 0.46 + 0.1, z, 0.12, 1.0 * (1 - u * 0.4), 1.1 * (1 - u * 0.2)).material = _mat(o.cNageoire ?? c2);          // la nageoire de queue
        boule(g, 0.25 * (1 - u * 0.5), c2, x, 0.46 - 0.12, z, 0.12, 0.7 * (1 - u * 0.4), 1.0);
      }
    });
    if (np) {
      for (const s of COTES) {
        en(g, "patteAr" + cote(s), () => {
          boule(g, 0.16, c, s * 0.42, 0.36, -0.15, 0.9, 1, 1.2);
          lien(g, [s * 0.4, 0.4, -0.15], [s * 0.64, 0.25, -0.25], 0.12, 0.08, c, 7);
          lien(g, [s * 0.64, 0.25, -0.25], [s * 0.6, 0.05, 0.05], 0.08, 0.06, c, 7);
          boule(g, 0.07, c2, s * 0.6, 0.04, 0.16, 1.2, 0.5, 1.8);
          for (const d of [-1, 0, 1]) boule(g, 0.03, c2, s * 0.6 + d * 0.06, 0.04, 0.3, 1, 0.7, 1);
        });
        en(g, "patteAv" + cote(s), () => {
          lien(g, [s * 0.38, 0.38, 0.5], [s * 0.45, 0.06, 0.62], 0.07, 0.05, c, 7);
          boule(g, 0.06, c2, s * 0.45, 0.04, 0.68, 1.2, 0.5, 1.5);
        });
      }
    }
    g.userData.m = { ax: 0.4, ay: 0.4, zAv: 0.5, zAr: -0.2, pTete: [0, 0.6, 0.6], pQueue: [0, 0.48, -0.3] };
    return g;
  }
  FORMES.tetardPl = tetardPl;
  ANIM.tetardPl = (o, grand, g) => {
    const u = g.userData.m;
    if (!o.pattes) return { mode: "poisson", p: { queue: u.pQueue }, c: () => null };
    return animQuad("quad")(o, grand, g);
  };

  // ---------- la rainette verte : fine, grands yeux, joues roses, doigts à ventouses ; la grande a des yeux dorés et une fleur sur sa feuille ----------
  function rainettePl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 3, c = o.c, c2 = o.c2 ?? C.creme, cO = o.cOeil ?? C.or, K = S >= 4 ? 1.1 : 1, big = S >= 4, cD = o.cDoigts ?? C.vertClair;
    boule(g, 0.5, c, 0, 0.55, -0.02, 0.98, 0.72, 1.2);                                       // le corps
    boule(g, 0.42, c2, 0, 0.42, 0.14, 0.86, 0.5, 1.0);                                       // le ventre clair
    boule(g, 0.36, c, 0, 0.72, 0.44, 1.2, 0.72, 1.0);                                        // la tête large
    boule(g, 0.17, c2, 0, 0.55, 0.78, 1.4, 0.6, 0.9);                                        // la gorge claire
    for (const s of COTES) {
      lien(g, [s * 0.5, 0.64, 0.5], [s * 0.54, 0.6, -0.3], 0.04, 0.032, c2, 5);               // la raie claire sur le flanc
      boule(g, 0.026, 0x4a6a2a, s * 0.1, 0.66, 0.84, 1, 1, 1);                                // narines
      boule(g, 0.07, 0xf4a8b0, s * 0.3, 0.64, 0.7, 1, 0.8, 0.5);                              // les joues roses
      for (let i = 0; i < 3; i++) lueur(g, 0.03, C.or, s * (0.4 + i * 0.03), 0.78 - i * 0.05, -0.05 - i * 0.14, 1, 0.6, 1, 0.3);   // petits points dorés sur le dos
    }
    boule(g, 0.032, 0x2a4a22, 0, 0.6, 0.86, 7, 0.32, 0.4);                                   // la bouche, un petit sourire
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, (big ? 0.2 : 0.17) * K, c, s * 0.27, 0.99, 0.46, 1, 1, 1);                    // le dôme de l'œil
        boule(g, (big ? 0.155 : 0.12) * K, cO, s * 0.28, 1.01, 0.56, 1, 1, 0.75, true);        // l'œil doré
        boule(g, (big ? 0.06 : 0.05) * K, 0x18181c, s * 0.28, 1.01, 0.69 + (big ? 0.02 : 0), 1.5, 0.8, 0.5);
        boule(g, 0.02, 0xffffff, s * 0.3, 1.06, 0.7, 1, 1, 1);
      }
    });
    for (const s of COTES) {
      en(g, "patteAr" + cote(s), () => {                                                     // la grande patte arrière repliée : cuisse, jambe, pied à doigts
        boule(g, 0.26, c, s * 0.5, 0.42, -0.22, 0.8, 0.9, 1.5);
        lien(g, [s * 0.58, 0.4, -0.32], [s * 0.74, 0.2, 0.18], 0.13, 0.08, c, 7);
        boule(g, 0.1, c, s * 0.74, 0.2, 0.18);
        lien(g, [s * 0.74, 0.18, 0.18], [s * 0.76, 0.06, 0.3], 0.07, 0.05, c, 7);
        boule(g, 0.1, c2, s * 0.76, 0.06, 0.34, 1.2, 0.5, 1.5);
        for (const d of [-1, 0, 1]) boule(g, 0.055, cD, s * 0.76 + d * 0.1, 0.05, 0.5, 1, 0.7, 1, true);   // ventouses
      });
      en(g, "patteAv" + cote(s), () => {
        lien(g, [s * 0.34, 0.52, 0.4], [s * 0.4, 0.1, 0.55], 0.1, 0.07, c, 7);
        boule(g, 0.07, c2, s * 0.4, 0.05, 0.62, 1.2, 0.55, 1.4);
        for (const d of [-1, 0, 1]) boule(g, 0.045, cD, s * 0.4 + d * 0.07, 0.04, 0.76, 1, 0.7, 1, true);
      });
    }
    en(g, "sol", () => {                                                                     // la feuille sur laquelle elle est posée
      const f = boule(g, big ? 1.15 : 0.95, o.cFeuille ?? C.vertFonce, 0, 0.03, 0.05, 1, 0.06, 1.15); f.receiveShadow = true;
      boule(g, 0.04, o.cNervure ?? C.vert, 0, 0.1, 0, 0.5, 0.5, 40);
      for (let i = 0; i < 3; i++) for (const s of COTES) boule(g, 0.03, o.cNervure ?? C.vert, s * 0.4, 0.1, -0.5 + i * 0.4, 1, 0.5, 1).rotation.y = s * 0.7;
    });
    if (big) fleur(g, -0.6, 0.15, -0.5, 0.14, 0xf8c0d0, C.jaune);
    if (big) for (let i = 0; i < 6; i++) rosee(g, Math.sin(i * 1.9) * 0.34, 0.9 + Math.cos(i) * 0.05, -0.2 + (i % 3) * 0.12);   // perles de rosée
    if (!big) rosee(g, 0.45, 0.14, -0.4, 0.04);
    marquerTete(g, 1.0, 0.45, 0.33, 0.7, 0.3, -0.5);
    g.userData.m = { ax: 0.4, ay: 0.4, zAv: 0.5, zAr: -0.25, pTete: [0, 0.8, 0.4], pQueue: [0, 0.5, -0.5], pSol: [0, 0.03, 0.05] };
    return g;
  }
  FORMES.rainettePl = rainettePl;
  ANIM.rainettePl = (o, grand, g) => {
    const u = g.userData.m, p = { tete: u.pTete, sol: u.pSol };
    for (const sx of COTES) { p["patteAr" + cote(sx)] = [sx * 0.5, 0.45, -0.25]; p["patteAv" + cote(sx)] = [sx * 0.34, 0.5, 0.4]; }
    return { mode: "saut", p, c: () => null };
  };

  // ---------- le phasme : un corps de brindille mais bien dodu, grosse tête ronde, six pattes à genoux, deux bras-antennes ----------
  function phasmePl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, n = S === 1 ? 9 : 12, LEN = S === 1 ? 1.4 : 1.8, rr = S === 1 ? 0.25 : 0.27;
    const yb = (u) => 0.82 + 0.14 * Math.sin(u * Math.PI) - 0.12 * u;
    const zb = (u) => 0.4 - u * LEN;
    const seg = (i, nom) => {
      const u = i / (n - 1);
      boule(g, rr * (1 - 0.3 * u) * (i === 0 ? 1.1 : 1), i % 3 === 1 ? c2 : c, 0, yb(u), zb(u), 1, 0.95, 1.55);
      if (i % 3 === 1) boule(g, rr * 0.8, c2, 0, yb(u) + rr * 0.55, zb(u), 1.1, 0.35, 1.2);        // une bande claire sur le dos
    };
    en(g, "queue", () => {
      for (let i = 5; i < n; i++) seg(i);
      pointe(g, 0.07, 0.3, c2, 0, yb(1) - 0.02, zb(1) - 0.3, -Math.PI / 2, 0, 0, 6);
    });
    for (let i = 0; i < 5; i++) seg(i);
    if (S >= 2) for (let i = 0; i < 6; i++) { const u = (i * 2 + 1) / (n - 1); pic(g, 0.03, 0.12, o.cEpine ?? C.vertFonce, 0, yb(u) + 0.15, zb(u), 0, 1, 0.25, 4); }
    if (S >= 2) for (const s of COTES) {                                                    // les petits boucliers en feuille sur les flancs, et une fleur qui brille
      feuille(g, 0.46, o.cFeuilles ?? C.vertClair, s * 0.3, yb(0.15) + 0.16, 0.0, 0.1, 0, s * 0.55, 1, 2.2);
      feuille(g, 0.34, o.cFeuilles ?? C.vertClair, s * 0.28, yb(0.45) + 0.12, -0.7, 0.1, 0, s * 0.5, 1, 2.0);
    }
    if (S >= 2) fleur(g, 0, yb(0.3) + 0.28, -0.35, 0.1, 0xf6b0c8, C.jaune);
    const pt = [[0.4, "Av"], [-0.15, "Mi"], [-0.7, "Ar"]];
    for (const s of COTES) for (let j = 0; j < 3; j++) {
      const [z, nom] = pt[j], dir = (j - 1) * -0.55, ya = yb((0.4 - z) / LEN);
      en(g, "patte" + nom + cote(s), () => {
        const hz = z + dir * 0.12 + (j === 0 ? 0.1 : 0), kx = [s * 0.5, ya + 0.12, hz + dir * 0.1], fx = [s * 0.66, 0.03, z + dir * 0.45 + (j === 0 ? 0.3 : 0)];
        lien(g, [s * 0.12, ya - 0.04, z], kx, 0.1, 0.07, c, 7);
        lien(g, kx, fx, 0.07, 0.04, c, 7);
        boule(g, 0.1, c2, kx[0], kx[1], kx[2]);
        boule(g, 0.05, c2, fx[0], fx[1], fx[2], 1, 0.6, 1.4);
        if (S >= 2) feuille(g, 0.15, o.cFeuilles ?? C.vertClair, kx[0] + s * 0.1, kx[1] + 0.03, kx[2], 0, 0, s * 0.5, 1, 1.5);
      });
    }
    const yh = yb(0);
    en(g, "tete", () => {
      boule(g, 0.34, c, 0, yh, 0.74, 1.05, 1.0, 1.15);
      boule(g, 0.12, c2, 0, yh - 0.15, 1.0, 1.3, 0.8, 1);
      yeux(g, 0.21, yh + 0.1, 0.92, 0.1, true);
      boule(g, 0.04, 0x2a3a22, 0, yh - 0.14, 1.1, 2, 0.5, 0.5);
      for (const s of COTES) boule(g, 0.07, 0xf4a8b0, s * 0.25, yh - 0.05, 0.92, 1, 0.8, 0.5);   // joues roses
      if (S >= 2) for (const s of COTES) pic(g, 0.04, 0.3, o.cEpine ?? C.vertFonce, s * 0.12, yh + 0.24, 0.6, s * 0.4, 1, -0.4, 5);
    });
    for (const s of COTES) en(g, "bras" + cote(s), () => {                                    // les deux longues antennes-bras, bout rond qui brille
      const q = [[s * 0.08, yh + 0.2, 0.9], [s * 0.3, yh + 0.46, 1.3], [s * 0.55, yh + 0.46, 1.75]];
      if (S >= 2) q.push([s * 0.75, yh + 0.3, 2.1]);
      courbe(g, q, 0.055, 0.025, c2, 5);
      const e = q[q.length - 1]; lueur(g, 0.05, o.cBout ?? 0xf6e88a, e[0], e[1], e[2], 1, 1, 1, 0.4);
    });
    marquerTete(g, yh, 0.74, 0.34, yh - 0.05, 0.45, -1.1);
    g.userData.m = { pTete: [0, yh, 0.6], pQueue: [0, yb(0.5), -0.3] };
    return g;
  }
  FORMES.phasmePl = phasmePl;
  ANIM.phasmePl = (o, grand, g) => {
    const u = g.userData.m, p = { tete: u.pTete, queue: u.pQueue };
    const zs = { Av: 0.4, Mi: -0.15, Ar: -0.7 };
    for (const sx of COTES) {
      p["bras" + cote(sx)] = [sx * 0.08, u.pTete[1] + 0.2, 0.9];
      for (const r in zs) p["patte" + r + cote(sx)] = [sx * 0.12, 0.82, zs[r]];
    }
    return { mode: "insecte", p, c: () => null };
  };

  ajouterEspeces({
    // ----- 117 : têtard doré-vert -> têtard à pattes -> rainette -> rainette à yeux dorés
    Têtavert: ["tetardPl", { c: 0x5fae3c, c2: 0xcfe89a, cTaches: C.or, cNageoire: 0xa8d870 }],
    // ----- 118 : phasme (vert pomme, puis vert feuille avec boucliers de feuilles et fleur rose)
    Brindillon: ["phasmePl", { c: 0x8ab83c, c2: 0xd4e66a, echelle: 1.25 }],
  }, {
    Têtavert: [
      ["tetardPl", { pattes: 4, queueK: 0.75, c: 0x4f9e3c }],
      ["rainettePl", { c: 0x62c24a, c2: 0xf3f0b8, cOeil: 0xe8c040, cFeuille: 0x2f7d2c }],
      { c: 0x3fbf5a, c2: 0xfaf6d0, cOeil: 0xf0b820, cFeuille: 0x1f6e3a, cNervure: 0x4fae46 },
    ],
    Brindillon: [{ c: 0x4f8a2e, c2: 0x9ac048, cFeuilles: 0xb0dc6a, cEpine: 0x3a5a1c, cBout: 0xf8b0c8 }],
  });

  // ---------- le tapir : corps en poire, dos voûté, courte trompe souple, oreilles à bord clair ; le grand a une selle claire et une crête de mousse ----------
  function tapirPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, K = S >= 2 ? 1.1 : 1, bebe = S === 1, cM = o.cMuseau ?? c2;
    const Y = 0.14, yR = 0.88 + Y, yF = 0.84 + Y;
    boule(g, 0.5, c, 0, 0.86 + Y, -0.04, 0.95 * K, 0.95 * K, 1.45 * K);                      // le tronc
    boule(g, 0.5, c, 0, yR, -0.42, 0.95 * K, 0.98 * K, 0.85 * K);                            // la croupe, grosse
    boule(g, 0.46, c, 0, yF, 0.4, 0.86 * K, 0.88 * K, 0.85 * K);                             // l'avant, plus petit
    boule(g, 0.4, c2, 0, 0.62 + Y, 0.0, 0.85 * K, 0.5, 1.5 * K);                             // le ventre
    if (bebe) for (let l = 0; l < 3; l++) for (let i = 0; i < 4; i++) for (const ph of [0.2 + l * 0.42, Math.PI - (0.2 + l * 0.42)])
      tache(g, 0.475, 0.475, 0.725, 0, 0.86 + Y, -0.04, -0.6 + i * 0.4, ph, 0.05, o.cRayures ?? C.creme, 3.4 + (i % 2), 1.01);      // les rayures du bébé, des deux côtés
    if (S >= 2) {                                                                            // la selle claire sur la croupe et le dos
      boule(g, 0.5, o.cSelle ?? 0xc8d0a0, 0, 1.0 + Y, -0.28, 1.0 * K, 0.66, 1.2 * K);
      for (let i = 0; i < 7; i++) boule(g, 0.1, o.cCrete ?? 0x3f4a2a, 0, 1.5 - Math.abs(i - 3) * 0.035, 0.5 - i * 0.2, 0.9, 0.75, 1.3);   // la crête de poils du dos
      fleur(g, 0.08, 1.6, -0.35, 0.12, 0xf6b8cc, 0xfff0a0);
      for (let i = 0; i < 3; i++) feuille(g, 0.15, o.cFeuilles ?? C.vert, Math.sin(i * 2.1) * 0.22, 1.54, 0.1 - i * 0.3, 0, i, 0, 1, 1.5);
    }
    pattesQuad(g, { X: 0.28 * K, zAv: 0.42, zAr: -0.5, yAv: 0.72, yAr: 0.78, J: 0.45, jl: 0.105, c: o.cPattes ?? c, cB: o.cPattes ?? c, cPied: o.cPattes ?? c, pied: "doigts", cSabot: o.cSabots ?? 0x4a4a3a, cH: c });
    en(g, "queue", () => boule(g, 0.07, c, 0, yR + 0.14, -0.92 * K, 1, 1, 1.2));
    const hy = 1.26, hz = 0.95 * K, hk = bebe ? 1.15 : 1;
    en(g, "tete", () => {
      lien(g, [0, yF + 0.1, 0.55], [0, hy, hz - 0.1], 0.32 * K, 0.24, c, 9);                  // le cou épais
      boule(g, 0.3 * hk, c, 0, hy, hz, 1.0, 0.95, 1.1);
      boule(g, 0.17 * hk, cM, 0, hy - 0.06, hz + 0.28 * hk, 1.0, 0.9, 1.1);                    // le museau
      const tl = bebe ? 0.2 : 0.4 + (S - 2) * 0.1;                                            // la trompe : plus longue chez le grand
      const pts = [[0, hy - 0.04, hz + 0.3], [0, hy - 0.08, hz + 0.3 + tl * 0.5], [0, hy - 0.2, hz + 0.3 + tl * 0.9]];
      courbe(g, pts, 0.13 * hk, 0.09 * hk, cM, 8);
      if (!bebe) for (const t of [0.35, 0.65]) { const p = lerp3(pts[0], pts[2], t); boule(g, 0.1 * hk, o.cMuseauFonce ?? c, p[0], p[1] - 0.01, p[2], 1, 0.35, 0.35).material = _mat(c2); }
      boule(g, 0.1 * hk, cM, 0, hy - 0.22, hz + 0.34 + tl * 0.95, 1.1, 0.9, 1);
      for (const s of COTES) {
        boule(g, 0.03, 0x2a2a22, s * 0.045, hy - 0.2, hz + 0.45 + tl * 0.95, 1, 1.4, 0.6);
        boule(g, 0.17, c, s * 0.2, hy + 0.27, hz - 0.18, 1, 1.15, 0.5);                       // les oreilles rondes
        boule(g, 0.18, o.cOreille ?? C.blanc, s * 0.2, hy + 0.3, hz - 0.2, 0.92, 1.05, 0.3);  // le bord clair
        boule(g, 0.12, c, s * 0.21, hy + 0.25, hz - 0.17, 0.9, 1.0, 0.4);
        boule(g, 0.15 * hk, c, s * 0.22, hy - 0.08, hz + 0.12, 0.85, 0.85, 1);                 // les joues
      }
      yeux(g, 0.21 * hk, hy + 0.1 * hk, hz + 0.2 * hk, 0.06 * hk, bebe);
    });
    marquerTete(g, hy, hz, 0.3, hy - 0.2, hz - 0.3, -0.6);
    g.userData.m = { ax: 0.28 * K, ayAv: 0.72, ayAr: 0.78, zAv: 0.42, zAr: -0.5, pTete: [0, yF + 0.15, 0.6], pQueue: [0, yR + 0.1, -0.9 * K] };
    return fin(g);
  }
  FORMES.tapirPl = tapirPl;
  ANIM.tapirPl = animQuad("quad");

  // ---------- le panda à quatre pattes (petit, jeune) : tête ronde, taches des yeux, pattes noires ----------
  function pandaPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c ?? C.blanc, n = o.cNoir ?? 0x2a2e2c, bb = S === 1 ? 1.3 : 1.15, yc = 0.6;
    boule(g, 0.5, c, 0, yc, 0, 0.98, 0.92, 1.22);
    boule(g, 0.5, n, 0, yc + 0.0, 0.5, 0.92, 0.86, 0.36);                                    // la bande noire sur les épaules
    boule(g, 0.42, c, 0, yc - 0.18, 0.0, 0.9, 0.5, 1.2);                                     // le ventre blanc
    pattesQuad(g, { X: 0.3, zAv: 0.45, zAr: -0.45, yAv: yc - 0.08, yAr: yc - 0.1, J: 0.3, jl: 0.13, c: n, cB: n, cPied: n, pied: "patte", cGriffes: 0xe0dcd0, jarret: 0.06, cH: n });
    en(g, "queue", () => boule(g, 0.13, c, 0, yc + 0.08, -0.66, 1, 1, 1));
    const hy = yc + 0.4, hz = 0.74;
    en(g, "tete", () => {
      boule(g, 0.36 * bb, c, 0, hy, hz, 1.1, 0.95, 1.0);
      for (const s of COTES) boule(g, 0.17 * bb, c, s * 0.3 * bb, hy - 0.1 * bb, hz + 0.12 * bb, 0.9, 0.85, 0.9);   // les grosses joues
      boule(g, 0.16 * bb, c, 0, hy - 0.1 * bb, hz + 0.3 * bb, 1.1, 0.8, 0.9);               // le museau blanc
      boule(g, 0.05 * bb, n, 0, hy - 0.04 * bb, hz + 0.43 * bb, 1.4, 0.9, 0.8);              // la truffe
      for (const s of COTES) {
        boule(g, 0.13 * bb, n, s * 0.31 * bb, hy + 0.3 * bb, hz - 0.04, 1, 1, 0.55);         // les oreilles rondes noires
        const t = boule(g, 0.11 * bb, n, s * 0.17 * bb, hy + 0.05 * bb, hz + 0.3 * bb, 0.9, 1.4, 0.45); t.rotation.z = s * 0.5;   // les taches des yeux
      }
      yeux(g, 0.17 * bb, hy + 0.05 * bb, hz + 0.34 * bb, 0.04 * bb, false);
      if (o.bambou) {                                                                       // une petite tige de bambou dans la bouche
        lien(g, [0.05, hy - 0.12 * bb, hz + 0.34], [0.4, hy + 0.2, hz + 0.78], 0.04, 0.04, C.vert, 6);
        tube(g, 0.05, 0.05, 0.03, C.vertFonce, 0.2, hy + 0.03, hz + 0.56, 0, 0, 0.9);
        feuille(g, 0.12, C.vertClair, 0.42, hy + 0.22, hz + 0.8, 0, 0.5, 0.3, 1, 1.8);
        rosee(g, 0.38, hy + 0.26, hz + 0.84);
      }
    });
    if (S >= 2) { feuille(g, 0.17, C.vert, 0.0, yc + 0.48, 0.0, 0, 0.3, 0, 1, 1.6); feuille(g, 0.14, C.vertClair, 0.14, yc + 0.46, -0.28, 0, -0.5, 0, 1, 1.6); }
    marquerTete(g, hy, hz, 0.36 * bb, hy - 0.2, hz - 0.3, -0.6);
    g.userData.m = { ax: 0.3, ayAv: yc - 0.08, ayAr: yc - 0.1, zAv: 0.45, zAr: -0.45, pTete: [0, yc + 0.15, 0.5], pQueue: [0, yc + 0.1, -0.6] };
    return fin(g);
  }
  FORMES.pandaPl = pandaPl;
  ANIM.pandaPl = animQuad("quad");

  // ---------- le panda assis (adulte) : bras qui tiennent une tige de bambou ; le grand a une couronne de feuilles et quelques bambous sur le côté ----------
  function pandaAssisPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 3, c = o.c ?? C.blanc, n = o.cNoir ?? 0x2a2e2c, P = S >= 4 ? 1.1 : 1, big = S >= 4;
    for (const s of COTES) en(g, "patteAr" + cote(s), () => {                                // jambes devant, plantes des pieds visibles
      boule(g, 0.27 * P, n, s * 0.42 * P, 0.46, -0.02, 1, 1, 1.1);
      lien(g, [s * 0.4 * P, 0.42, 0.1], [s * 0.42 * P, 0.24, 0.66], 0.26, 0.2, n, 9);
      boule(g, 0.18, n, s * 0.42 * P, 0.22, 0.74, 1, 0.85, 1.1);
      boule(g, 0.1, 0x6a7068, s * 0.42 * P, 0.24, 0.9, 1.1, 0.9, 0.45);                      // la plante du pied
      for (const d of [-1, 0, 1]) boule(g, 0.04, 0x6a7068, s * 0.42 * P + d * 0.075, 0.3, 0.92 + (d ? 0 : 0.02), 1, 1, 0.5);
    });
    boule(g, 0.62, c, 0, 0.8, -0.05, 1.0 * P, 1.05 * P, 0.95 * P);                            // le gros ventre rond
    boule(g, 0.5, n, 0, 1.28, 0.0, 1.22 * P, 0.5, 0.95 * P);                                 // la bande noire des épaules
    for (const s of COTES) en(g, "patteAv" + cote(s), () => {                                // les bras tiennent le bambou
      boule(g, 0.2, n, s * 0.55 * P, 1.28, 0, 1, 1, 1);
      lien(g, [s * 0.55 * P, 1.28, 0], [s * 0.57 * P, 1.0, 0.45], 0.2, 0.17, n, 9);
      boule(g, 0.16, n, s * 0.57 * P, 1.0, 0.45);                                           // le coude
      lien(g, [s * 0.57 * P, 1.0, 0.45], [s * 0.22, 1.2, 0.64], 0.17, 0.14, n, 9);
      boule(g, 0.15, n, s * 0.2, 1.22, 0.66, 1, 1, 1);
      for (const d of [-1, 1]) boule(g, 0.05, 0x555a58, s * 0.2 + d * 0.06, 1.3, 0.74, 1, 1, 1);
    });
    const yT = 1.82 * (big ? 1.03 : 1);
    en(g, "tete", () => {
      boule(g, 0.42, c, 0, yT, 0.08, 1.1, 0.95, 1.0);
      for (const s of COTES) boule(g, 0.2, c, s * 0.36, yT - 0.1, 0.2, 0.9, 0.85, 0.9);       // les joues
      boule(g, 0.17, c, 0, yT - 0.12, 0.44, 1.1, 0.8, 0.9);
      boule(g, 0.055, n, 0, yT - 0.05, 0.58, 1.4, 0.9, 0.8);
      for (const s of COTES) {
        boule(g, 0.15, n, s * 0.37, yT + 0.35, 0.03, 1, 1, 0.55);
        const t = boule(g, 0.12, n, s * 0.19, yT + 0.04, 0.4, 0.9, 1.4, 0.45); t.rotation.z = s * 0.5;
      }
      yeux(g, 0.2, yT + 0.04, 0.45, 0.045, false);
      boule(g, 0.04, 0xe88a98, 0, yT - 0.17, 0.5, 1.6, 0.4, 0.6);                              // un bout de langue rose
      if (big) {                                                                            // une couronne de feuilles de bambou et une fleur
        for (let i = 0; i < 5; i++) feuille(g, 0.14, i % 2 ? C.vert : C.vertClair, (i - 2) * 0.15, yT + 0.4 - Math.abs(i - 2) * 0.03, 0.0, 0, (i - 2) * 0.3, (i - 2) * 0.35, 1, 1.9);
        fleur(g, 0.28, yT + 0.4, 0.06, 0.09, 0xf6b8cc, 0xfff0a0, 0.3, 1, 0.3);
      }
    });
    en(g, "sol", () => {                                                                     // le bambou tenu : tige à nœuds, feuilles, rosée
      lien(g, [0.0, 0.3, 0.76], [0.0, 1.5, 0.72], 0.065, 0.06, C.vert, 7);
      for (let i = 0; i < 5; i++) tube(g, 0.08, 0.08, 0.035, C.vertFonce, 0, 0.5 + i * 0.24, 0.75 - i * 0.012);
      for (let i = 0; i < 3; i++) for (const s of COTES) feuille(g, 0.14, C.vertClair, s * 0.15, 1.3 + i * 0.07, 0.72, 0, s * 0.4, s * 0.9, 1, 2.2);
      rosee(g, 0.1, 1.44, 0.76);
    });
    en(g, "queue", () => boule(g, 0.1, c, 0, 0.45, -0.72));
    if (big) en(g, "sol", () => {                                                            // quelques bambous sur le côté, plus bas que lui : ils ne l'écrasent pas
      for (let i = 0; i < 4; i++) {
        const x = 1.15 + (i % 2) * 0.2 - (i > 1 ? 2.4 : 0), z = -0.35 - (i % 3) * 0.2, h = 1.2 + (i % 3) * 0.2;
        tube(g, 0.05, 0.05, h, i % 2 ? C.vert : 0x5fae46, x, h / 2, z);
        for (let j = 1; j < 4; j++) tube(g, 0.066, 0.066, 0.03, C.vertFonce, x, j * h / 4, z);
        for (let j = 0; j < 3; j++) for (const s of COTES) feuille(g, 0.13, j % 2 ? C.vertClair : C.vert, x + s * 0.13, h * (0.62 + j * 0.13), z, 0, s * 0.5, s * 0.8, 1, 2.2);
        if (i === 1) rosee(g, x + 0.1, h * 0.95, z + 0.05, 0.035);
      }
    });
    marquerTete(g, yT, 0.08, 0.42, yT - 0.4, 0.0, -1.0);
    g.userData.m = {};
    return fin(g);
  }
  FORMES.pandaAssisPl = pandaAssisPl;
  ANIM.pandaAssisPl = (o, grand, g) => {
    const p = { tete: [0, 1.5, 0.05], queue: [0, 0.45, -0.7], sol: [0, 0, 0] };
    for (const sx of COTES) { p["patteAr" + cote(sx)] = [sx * 0.4, 0.5, 0.05]; p["patteAv" + cote(sx)] = [sx * 0.55, 1.28, 0]; }
    return { mode: "quad", p, c: () => null };
  };

  // ---------- l'okapi : dos qui descend vers l'arrière, cou long, grandes oreilles, pattes et croupe rayées ----------
  function okapiPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? C.creme, cR = o.cRayures ?? C.creme, jambe = S === 1 ? 0.62 : 0.8, K = S === 1 ? 0.88 : 1;
    const yS = jambe + 0.5 * K, yR = jambe + 0.36 * K;
    boule(g, 0.5, c, 0, yS, 0.3, 0.8 * K, 0.85 * K, 1.0 * K);                                 // l'épaule, haute
    boule(g, 0.5, c, 0, (yS + yR) / 2, -0.1, 0.78 * K, 0.8 * K, 1.05 * K);                    // le milieu
    boule(g, 0.5, c, 0, yR, -0.55 * K, 0.8 * K, 0.85 * K, 0.95 * K);                          // la croupe, plus basse
    boule(g, 0.4, c2, 0, yR - 0.22, -0.1, 0.8 * K, 0.5, 1.5);                                 // le ventre clair
    for (const z of [-0.95, -0.8, -0.65, -0.5, -0.35, -0.2]) { const t = (z + 0.55 * K) / (0.95 * K * 0.5); const rr = Math.sqrt(Math.max(0.05, 1 - t * t));
      boule(g, 0.5, cR, 0, yR + 0.02, z * K, 0.8 * K * rr * 1.03, 0.85 * K * rr * 1.03, 0.045); }       // les rayures de la croupe, des deux côtés
    pattesQuad(g, { X: 0.27 * K, zAv: 0.36 * K, zAr: -0.52 * K, yAv: yS - 0.2, yAr: yR - 0.2, J: jambe + 0.1, jl: 0.085 * K + 0.01, c, cB: c2, cPied: c2, pied: "fendu", cSabot: 0x3a2a22, bandes: cR, jarret: 0.14 });
    en(g, "queue", () => { courbe(g, [[0, yR + 0.05, -1.05 * K], [0, yR - 0.15, -1.2 * K], [0, yR - 0.45, -1.2 * K]], 0.045, 0.03, c, 6); boule(g, 0.075, 0x3a2a22, 0, yR - 0.52, -1.2 * K, 0.9, 1.5, 0.9); });
    const nk = (S === 1 ? 0.75 : 1.1), hy = yS + 0.15 + nk * 0.7, hz = 0.78 + nk * 0.28, hk = S === 1 ? 1.2 : 1;
    en(g, "tete", () => {
      lien(g, [0, yS + 0.05, 0.4], [0, hy - 0.05, hz - 0.05], 0.24 * K, 0.13 * hk, c, 9);       // le cou
      for (let i = 0; i < 3; i++) boule(g, 0.028, cR, 0, yS + 0.35 + i * 0.2, 0.45 + i * 0.08, 3.5, 0.35, 0.5);   // petites rayures du cou
      boule(g, 0.17 * hk, c, 0, hy, hz, 0.95, 1.0, 1.25);
      for (const s of COTES) boule(g, 0.1 * hk, c, s * 0.12 * hk, hy - 0.04, hz + 0.1, 0.9, 0.9, 1);   // les joues
      lien(g, [0, hy - 0.02, hz + 0.1], [0, hy - 0.1, hz + 0.45], 0.14 * hk, 0.09, o.cTete ?? 0x9a7a5a, 8);          // le museau long et doux
      boule(g, 0.08, 0x3a2a22, 0, hy - 0.1, hz + 0.47, 1.1, 0.9, 1);
      boule(g, 0.1, C.beige, 0, hy - 0.13, hz + 0.36, 0.95, 0.5, 1.3);
      for (const s of COTES) {
        boule(g, 0.19, c, s * 0.25, hy + 0.1, hz - 0.1, 1.15, 0.85, 0.3).rotation.z = -s * 0.3;           // grandes oreilles
        boule(g, 0.13, C.rose, s * 0.27, hy + 0.1, hz - 0.08, 1.1, 0.7, 0.25).rotation.z = -s * 0.3;
        boule(g, 0.05 * hk, cR, s * 0.2, hy + 0.05, hz - 0.03, 1, 1.3, 0.5);                                // tache claire au-dessus de l'oeil
      }
      yeux(g, 0.13 * hk, hy + 0.04, hz + 0.1 * hk, 0.05 * hk, true);
      if (S >= 2) for (const s of COTES) { pic(g, 0.045, 0.18, o.cOssicone ?? 0x6a5a40, s * 0.08, hy + 0.14, hz - 0.03, 0, 1, -0.2, 6); lueur(g, 0.05, o.cBoutCorne ?? C.vertClair, s * 0.075, hy + 0.34, hz - 0.07, 1, 1, 1, 0.45); }       // petits ossicônes à bout de feuille qui brille
    });
    if (S >= 2) {
      for (let i = 0; i < 7; i++) boule(g, 0.07, o.cCrinière ?? 0x3f5a2a, 0, yS + 0.46 - i * 0.05 + (i < 2 ? 0.1 : 0), 0.45 - i * 0.2, 0.8, 1, 1.2);
      for (let i = 0; i < 4; i++) feuille(g, 0.12, C.vert, Math.sin(i * 2) * 0.2, yS + 0.5, 0.2 - i * 0.28, 0, i, 0.3, 1, 1.5);
      fleur(g, 0.0, yS + 0.54, 0.0, 0.09, 0xf6b8cc, 0xfff0a0);
    } else {
      for (let i = 0; i < 4; i++) boule(g, 0.045, 0x5a3a28, 0, yS + 0.42 - i * 0.03, 0.3 - i * 0.14, 0.8, 1, 1.3);     // la petite crête du bébé
    }
    marquerTete(g, hy, hz, 0.2, hy - 0.2, hz - 0.2, -0.5);
    g.userData.m = { ax: 0.27 * K, ayAv: yS - 0.2, ayAr: yR - 0.2, zAv: 0.36 * K, zAr: -0.52 * K, pTete: [0, yS + 0.1, 0.45], pQueue: [0, yR, -1.0 * K] };
    return fin(g);
  }
  FORMES.okapiPl = okapiPl;
  ANIM.okapiPl = animQuad("quad");

  // ---------- le cobaye : tout rond, sans queue, oreilles en rose, taches des deux côtés ; le grand a de longs poils en mèches et une couronne de fleurs ----------
  // Codeur 373 : un regard doux (blanc, iris brun, pupille, 2 reflets) en sphères à peu de facettes
  let _GEO_REGARD = null;
  function regardDoux(g, x, y, z, r, s, T, cIris) {
    const geo = _GEO_REGARD || (_GEO_REGARD = (() => { const q = new THREE.SphereGeometry(1, 9, 7); q.userData.partage = true; return q; })());
    const add = (rr, c, px, py, pz, sx, sy, sz, br) => { const m = _m(geo, c, br); m.scale.set(rr * sx, rr * sy, rr * sz); m.position.set(px, py, pz); m.castShadow = false; g.add(m); return T(m); };
    add(r * 1.2, 0xfaf6ee, x, y, z, 1, 1.05, 0.7);
    add(r * 0.95, cIris ?? 0x4a2c16, x + s * r * 0.05, y, z + r * 0.28, 1, 1.05, 0.8, true);
    add(r * 0.5, 0x0e0b09, x + s * r * 0.06, y - r * 0.02, z + r * 0.55, 1, 1.05, 0.6, true);
    add(r * 0.3, 0xffffff, x + s * r * 0.28, y + r * 0.35, z + r * 0.86, 1, 1, 1);
    add(r * 0.13, 0xffffff, x - s * r * 0.3, y - r * 0.3, z + r * 0.86, 1, 1, 1);
  }
  function cobayePl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, cT = o.cTaches ?? C.creme, cT2 = o.cTaches2 ?? 0x6a4a2a, long = S >= 2;
    boule(g, 0.5, c, 0, 0.5, -0.05, 0.98, 0.88, 1.12);
    boule(g, 0.4, c2, 0, 0.62, 0.52, 0.95, 0.9, 1.05);
    boule(g, 0.38, c2, 0, 0.36, 0.2, 0.9, 0.6, 1.0);                                                           // le ventre clair
    for (let i = 0; i < (long ? 5 : 3); i++) for (const ph of [0.4 + (i % 3) * 0.4, Math.PI - 0.4 - ((i + 1) % 3) * 0.4])
      tache(g, 0.49, 0.44, 0.56, 0, 0.5, -0.05, -0.5 + i * 0.25, ph, 0.15, (i + (ph > 1.6 ? 1 : 0)) % 2 ? cT : cT2, 1.2, 1.01);   // les taches, des deux côtés
    for (const s of COTES) {
      en(g, "patteAr" + cote(s), () => { boule(g, 0.13, c, s * 0.3, 0.14, -0.35, 1, 1.2, 1.3); boule(g, 0.1, C.rose, s * 0.28, 0.06, -0.24, 1.1, 0.55, 1.4); });
      en(g, "patteAv" + cote(s), () => { lien(g, [s * 0.25, 0.3, 0.45], [s * 0.27, 0.1, 0.62], 0.1, 0.075, c2, 7); boule(g, 0.09, C.rose, s * 0.27, 0.06, 0.7, 1.1, 0.6, 1.4); });
    }
    en(g, "tete", () => {
      boule(g, 0.38, c, 0, 0.66, 0.68, 0.97, 0.98, 1.0);
      for (const s of COTES) boule(g, 0.17, c2, s * 0.22, 0.58, 0.86, 0.9, 0.9, 1);                           // les joues rondes
      boule(g, 0.2, o.cMuseau ?? c2, 0, 0.56, 0.98, 1.0, 0.85, 0.85);
      boule(g, 0.06, C.rose, 0, 0.61, 1.15, 1.3, 0.9, 0.9);
      for (const s of COTES) {
        boule(g, 0.14, o.cOreilles ?? C.vertClair, s * 0.34, 0.86, 0.5, 1, 1.15, 0.45).rotation.z = -s * 0.35;
        boule(g, 0.09, C.rose, s * 0.34, 0.85, 0.54, 1, 1.1, 0.3).rotation.z = -s * 0.35;
        for (const a of [-0.2, 0.2]) lien(g, [s * 0.1, 0.57, 1.12], [s * 0.3, 0.57 + a * 0.7, 1.14], 0.006, 0.003, 0xf4f0e8, 4);   // les moustaches
      }
      for (const s of COTES) regardDoux(g, s * 0.18, 0.78, 0.98, 0.1, s, m => m);   // Codeur 373 : un vrai regard de cochon d'Inde (blanc, iris, pupille, reflets)
      boule(g, 0.17, cT, 0, 0.9, 0.9, 0.35, 1.2, 0.5);                                                       // la raie blanche du front
      if (long) for (const s of COTES) boule(g, 0.17, c, s * 0.12, 0.93, 0.92, 0.8, 0.75, 1.1);               // la frange
      if (long) for (let i = 0; i < 5; i++) pic(g, 0.035, 0.2, i % 2 ? c : c2, (i - 2) * 0.07, 0.96, 0.95, (i - 2) * 0.25, -0.5, 1, 5);   // mèches sur le front
    });
    en(g, "queue", () => boule(g, 0.01, c, 0, 0.5, -0.6));
    if (long) {                                                                                           // les longs poils : une jupe de mèches qui traîne
      boule(g, 0.5, c, 0, 0.3, -0.05, 1.05, 0.5, 1.2);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) {
        const a = (i + r * 0.5) / 14 * Math.PI * 2, zz = Math.cos(a); if (zz > 0.7) continue;
        boule(g, 0.17 - r * 0.03, (i + r) % 2 ? c : c2, Math.sin(a) * (0.55 - r * 0.02), 0.24 - r * 0.12, -0.05 + zz * 0.62, 0.85, 1.25, 1.0);
      }
      fleur(g, -0.2, 0.96, 0.62, 0.1, 0xf6b8cc, 0xfff0a0, -0.4, 1, 0.3); fleur(g, 0.22, 0.97, 0.6, 0.08, 0xf8e070, 0xffffff, 0.4, 1, 0.3);
      for (let i = 0; i < 3; i++) feuille(g, 0.12, o.cFeuilles ?? C.vert, (i - 1) * 0.15, 0.98, 0.15 - i * 0.2, 0, i, 0, 1, 1.5);
      rosee(g, 0.1, 1.0, 0.0);
    } else {
      for (let i = 0; i < 6; i++) pic(g, 0.04, 0.1, c2, Math.sin(i * 2.4) * 0.28, 0.92 - (i % 2) * 0.05, -0.3 + (i % 3) * 0.2, 0, 1, 0.3, 5);   // quelques poils dressés
    }
    marquerTete(g, 0.7, 0.68, 0.38, 0.5, 0.4, -0.5);
    g.userData.m = { ax: 0.28, ayAv: 0.3, ayAr: 0.3, zAv: 0.45, zAr: -0.35, pTete: [0, 0.6, 0.45], pQueue: [0, 0.5, -0.6] };
    return fin(g);
  }
  FORMES.cobayePl = cobayePl;
  ANIM.cobayePl = animQuad("quad");

  // ---------- le lama : cou long et mince, oreilles en banane, laine en boules ; le grand porte un tapis tissé et une guirlande ----------
  function lamaPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, cV = o.cVisage ?? 0xb8946a, nl = S === 1 ? 14 : S === 2 ? 20 : 30, jambe = S === 1 ? 0.5 : 0.7, K = S === 1 ? 0.85 : 1;
    const yc = jambe + 0.5 * K;
    boule(g, 0.5, c, 0, yc, 0, 0.8 * K, 0.85 * K, 1.35 * K);
    pattesQuad(g, { X: 0.2 * K, zAv: 0.42 * K, zAr: -0.45 * K, yAv: yc - 0.22, yAr: yc - 0.18, J: jambe + 0.2, jl: 0.062, c: S === 1 ? c : cV, cB: S === 1 ? c2l(o) : cV, cPied: cV, pied: "fendu", cSabot: 0x4a3a2a, jarret: 0.1, cH: c });
    en(g, "queue", () => { boule(g, 0.1, c, 0, yc + 0.28 * K, -0.82 * K, 1, 1.1, 1); pic(g, 0.06, 0.18, c, 0, yc + 0.3 * K, -0.88 * K, 0, 0.8, -0.5, 6); });
    const nk = S === 1 ? 0.55 : 0.95, hy = yc + 0.3 + nk * 0.95, hz = 0.62 * K + nk * 0.18;
    en(g, "tete", () => {
      lien(g, [0, yc + 0.15, 0.5 * K], [0, hy - 0.05, hz - 0.03], 0.19, 0.12, S === 1 ? c : cV, 9);
      boule(g, 0.17, cV, 0, hy, hz, 0.95, 1.0, 1.25);
      for (const s of COTES) boule(g, 0.1, cV, s * 0.1, hy - 0.04, hz + 0.08, 0.9, 0.9, 1);
      boule(g, 0.1, o.cMuseau ?? C.beige, 0, hy - 0.08, hz + 0.24, 1.0, 0.85, 1.0);
      boule(g, 0.035, 0x3a2a22, 0, hy - 0.06, hz + 0.33, 1.4, 0.9, 0.9);
      for (const s of COTES) {
        pic(g, 0.075, 0.37, cV, s * 0.1, hy + 0.1, hz - 0.08, s * 0.05, 1, -0.1, 7);                  // les oreilles en banane, droites
        lueur(g, 0.045, o.cGland ?? C.vert, s * 0.1, hy + 0.5 + (S >= 2 ? 0.05 : 0), hz - 0.1, 1, 1.3, 1, 0.4);   // le pompon d'oreille qui brille
      }
      yeux(g, 0.13, hy + 0.05, hz + 0.1, 0.05, true);
      boule(g, 0.19, c, 0, hy + 0.17, hz - 0.1, 1.1, 0.85, 1.1);                                          // le toupet
      if (S >= 2) for (let i = 0; i < 5; i++) boule(g, 0.08, c, (i - 2) * 0.07, hy + 0.3, hz - 0.1);
    });
    for (let i = 0; i < nl; i++) {                                                                        // la laine, en boules
      const t = ((i * 0.381966) % 1) * 1.7 - 0.85, ph = i % 3 === 0 ? Math.PI / 2 - 0.1 : (i % 2 ? 0.15 + ((i * 0.618) % 0.5) : Math.PI - 0.15 - ((i * 0.618) % 0.5));
      const p = surf(0.8 * K * 0.5, 0.85 * K * 0.5, 1.35 * K * 0.5, 0, yc, 0, t, ph, 1.02);
      boule(g, (S >= 3 ? 0.2 : 0.17) * K, i % 4 ? c : o.cLaine2 ?? c, p[0], p[1], p[2]);
    }
    if (S >= 2) for (let i = 0; i < 6; i++) boule(g, (S >= 3 ? 0.14 : 0.1), c, (i % 2 ? 0.05 : -0.05), yc + 0.15 + nk * 0.15 * i / 5 + i * 0.1, 0.45 * K + i * 0.04, 1, 1, 1).userData.p = "tete";   // la laine du cou
    if (S >= 2) for (const s of COTES) for (let i = 0; i < 3; i++) boule(g, 0.075, o.cGland ?? C.vert, s * 0.34 * K, yc - 0.2 - i * 0.09, -0.1 + i * 0.1, 1, 1.1, 1);    // des pompons de laine verts sur les flancs
    if (S >= 3) {                                                                                         // un tapis tissé des deux côtés, et une guirlande de fleurs
      boule(g, 0.5, o.cTapis ?? C.vert, 0, yc + 0.37, -0.05, 0.8 * K * 1.02, 0.14, 0.8);
      for (const s of COTES) {
        boule(g, 0.3, o.cTapis ?? C.vert, s * 0.37 * K, yc + 0.08, -0.05, 0.16, 0.85, 1.1);
        for (let i = 0; i < 3; i++) boule(g, 0.3, [0xf0c04a, 0xe8788a, 0xfaf0d6][i], s * 0.385 * K, yc + 0.08, -0.05 + (i - 1) * 0.3, 0.1, 0.8 - i * 0.04, 0.2);
      }
      for (let i = 0; i < 5; i++) fleur(g, (i - 2) * 0.14, yc + 0.5, -0.05, 0.065, i % 2 ? C.rose : C.jaune, 0xffffff);
    }
    marquerTete(g, hy, hz, 0.2, hy - 0.2, hz - 0.2, -0.4);
    g.userData.m = { ax: 0.2 * K, ayAv: yc - 0.22, ayAr: yc - 0.18, zAv: 0.42 * K, zAr: -0.45 * K, pTete: [0, yc + 0.3, 0.5 * K], pQueue: [0, yc + 0.28 * K, -0.8 * K] };
    return fin(g);
  }
  const c2l = o => o.cBas ?? o.c;
  FORMES.lamaPl = lamaPl;
  ANIM.lamaPl = animQuad("quad");

  // ---------- le loir : petit rongeur grimpeur, énormes yeux noirs cernés de sombre, oreilles rondes, longue queue touffue en panache ----------
  function loirPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? C.creme, cQ = o.cQueue ?? c, cMa = o.cMasque ?? 0x3a3a34, K = S === 1 ? 1 : 1.12, yc = 0.46;
    boule(g, 0.4, c, 0, yc, -0.05, 0.85 * K, 0.85 * K, 1.3 * K);
    boule(g, 0.3, c2, 0, yc - 0.1, 0.18, 0.8 * K, 0.7, 1.05);                                               // le ventre crème
    boule(g, 0.3, c, 0, yc + 0.02, -0.36, 0.95 * K, 0.95 * K, 0.9);                                          // la croupe ronde
    pattesQuad(g, { X: 0.22 * K, zAv: 0.3, zAr: -0.34, yAv: yc - 0.08, yAr: yc - 0.1, J: 0.26, jl: 0.058, c, cB: c2, cPied: c2, pied: "doigts", cSabot: 0xe8c8c0, jarret: 0.08 });
    const hy = yc + 0.22, hz = 0.52;
    en(g, "tete", () => {
      boule(g, 0.3, c, 0, hy, hz, 1.0, 0.95, 1.05);
      for (const s of COTES) boule(g, 0.14, c2, s * 0.17, hy - 0.08, hz + 0.1, 0.9, 0.85, 1);              // les joues crème
      boule(g, 0.12, c2, 0, hy - 0.09, hz + 0.26, 1.0, 0.8, 1);                                              // le museau
      boule(g, 0.04, 0x3a2a28, 0, hy - 0.04, hz + 0.36, 1.3, 0.9, 0.9, true);
      for (const s of COTES) {
        boule(g, 0.1, cMa, s * 0.14, hy + 0.07, hz + 0.19, 0.8, 1.35, 0.6).rotation.z = s * 0.3;           // le masque sombre autour des yeux
        boule(g, 0.17, c, s * 0.21, hy + 0.26, hz - 0.07, 1, 1, 0.4);                                       // les oreilles rondes
        boule(g, 0.11, C.rose, s * 0.21, hy + 0.26, hz - 0.045, 1, 1, 0.3);
        for (const a of [-0.2, 0.05, 0.28]) lien(g, [s * 0.07, hy - 0.08, hz + 0.34], [s * 0.4, hy - 0.08 + a * 0.5, hz + 0.34], 0.006, 0.003, 0xf4f0e8, 4);   // les moustaches
      }
      yeux(g, 0.14, hy + 0.07, hz + 0.22, 0.085, false);
      if (S === 1) { feuille(g, 0.16, C.vertClair, 0.0, hy + 0.34, hz - 0.12, 0.3, 0.3, 0.2, 1, 1.4); rosee(g, 0.02, hy + 0.37, hz - 0.05); }   // un petit chapeau de feuille
      else { for (let i = 0; i < 3; i++) pic(g, 0.03, 0.14, c2, (i - 1) * 0.1, hy + 0.28, hz + 0.05, (i - 1) * 0.5, 1, -0.2, 4); }
    });
    en(g, "queue", () => {                                                                                    // le panache : une courbe en S, de plus en plus touffue, bout blanc
      const n = S === 1 ? 7 : 9, pts = [];
      for (let i = 0; i < n; i++) { const u = i / (n - 1); pts.push([Math.sin(u * 3) * 0.1, yc + 0.15 + u * (S === 1 ? 0.65 : 0.85) - 0.25 * Math.sin(u * 2.4), -0.62 - 0.35 * Math.sin(u * 2.2) - 0.1 * u]); }
      pts.forEach((p, i) => { const u = i / (n - 1); boule(g, (0.1 + 0.11 * Math.sin(u * 2.5)) * (S === 1 ? 1 : 1.2), i === n - 1 ? (o.boutQueue ?? C.blanc) : i % 2 ? cQ : c, p[0], p[1], p[2], 1, 1.1, 1.15); });
    });
    if (S === 2) {                                                                                            // le grand : une noisette et du lierre qui brille
      boule(g, 0.1, 0xb8864a, 0.0, 0.11, 0.98, 1, 1.1, 1); boule(g, 0.08, 0x6a4a2a, 0.0, 0.17, 0.98, 1.1, 0.6, 1.1);
      for (let i = 0; i < 4; i++) feuille(g, 0.1, i % 2 ? C.vert : C.vertClair, Math.sin(i * 2) * 0.2, yc + 0.34, 0.1 - i * 0.2, 0, i, 0.2, 1, 1.5);
      lueur(g, 0.04, 0xf6b8cc, 0.12, yc + 0.37, -0.1, 1, 1, 1, 0.5);
    }
    marquerTete(g, hy, hz, 0.3, hy - 0.2, hz - 0.3, -0.6);
    g.userData.m = { ax: 0.22 * K, ayAv: yc - 0.08, ayAr: yc - 0.1, zAv: 0.3, zAr: -0.34, pTete: [0, yc + 0.12, 0.4], pQueue: [0, yc + 0.1, -0.6] };
    return fin(g);
  }
  FORMES.loirPl = loirPl;
  ANIM.loirPl = animQuad("quad");

  // ---------- le ouistiti : petit singe accroupi, jambes à genoux, mains à doigts, longue queue annelée, aigrettes blanches aux oreilles ----------
  function ouistitiPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, cV = o.cVisage ?? 0xe8c8a8, cB = o.cBlanc ?? C.blanc, hk = S === 1 ? 1.3 : 1, K = S === 1 ? 0.85 : 1;
    const y0 = S === 1 ? 0.52 : 0.0, yc = y0 + 0.5;
    if (S === 1) {                                                                                         // le bébé s'accroche à une branche moussue
      en(g, "sol", () => {
        tube(g, 0.1, 0.12, 2.0, o.cBranche ?? 0x7a5a38, 0, y0 - 0.06, -0.05, 0, Math.PI / 2, 0);
        for (let i = 0; i < 6; i++) boule(g, 0.1, o.cMere ?? 0x6a9a42, -0.8 + i * 0.32, y0 + 0.01, 0.0, 1.2, 0.5, 1.3);
        lien(g, [0.7, y0 - 0.04, -0.1], [1.05, y0 + 0.3, -0.3], 0.05, 0.03, o.cBranche ?? 0x7a5a38, 6);
        feuille(g, 0.16, C.vert, 1.1, y0 + 0.34, -0.3, 0.2, 0.5, 0.4, 1, 2);
        fleur(g, -0.85, y0 + 0.12, 0.05, 0.09, 0xf6b8cc, 0xfff0a0);
      });
    }
    boule(g, 0.4, c, 0, yc, -0.05, 0.8 * K, 0.85 * K, 1.2 * K);
    boule(g, 0.3, c2, 0, yc - 0.08, 0.15, 0.7 * K, 0.7 * K, 0.9);
    for (const s of COTES) {
      en(g, "patteAr" + cote(s), () => {                                                                   // la jambe accroupie : cuisse, genou en avant, jambe qui revient, pied long
        const A = [s * 0.3, yc - 0.12, -0.28], B = [s * 0.4, yc - 0.2, 0.1], D = [s * 0.38, y0 + 0.1, -0.12];
        boule(g, 0.19, c, A[0], A[1], A[2], 0.9, 1.1, 1.2);
        lien(g, A, B, 0.15, 0.1, c, 8); boule(g, 0.1, c, B[0], B[1], B[2]);
        lien(g, B, D, 0.1, 0.07, c, 8);
        boule(g, 0.085, cV, s * 0.38, y0 + 0.05, 0.04, 1, 0.55, 1.9);
        for (const d of [-1.5, -0.5, 0.5, 1.5]) boule(g, 0.03, cV, s * 0.38 + d * 0.035, y0 + 0.04, 0.22, 1, 0.8, 1.2);
      });
      en(g, "patteAv" + cote(s), () => {                                                                   // le bras : épaule, coude, poignet, main à doigts
        const A = [s * 0.27, yc + 0.04, 0.3], B = [s * 0.34, yc - 0.2, 0.42], D = [s * 0.3, y0 + 0.14, 0.56];
        boule(g, 0.12, c, A[0], A[1], A[2]);
        lien(g, A, B, 0.095, 0.075, c, 8); boule(g, 0.075, c, B[0], B[1], B[2]);
        lien(g, B, D, 0.075, 0.055, c2, 8);
        boule(g, 0.065, cV, D[0], y0 + 0.08, D[2] + 0.04, 1, 0.65, 1.3);
        for (const d of [-1, 0, 1]) boule(g, 0.022, cV, D[0] + d * 0.04, y0 + 0.05, D[2] + 0.14, 1, 0.9, 1.5);
      });
    }
    en(g, "queue", () => {                                                                                 // la longue queue annelée qui remonte en S
      const n = 12 + S * 2, pts = [];
      for (let i = 0; i < n; i++) { const u = i / (n - 1); pts.push([Math.sin(u * 5) * 0.12, yc - 0.1 + 1.0 * u * (S === 1 ? 0.7 : 1) - 0.25 * Math.sin(u * 3), -0.45 - 0.5 * Math.sin(u * 2.4) - 0.2 * u]); }
      pts.forEach((p, i) => boule(g, (0.085 - 0.022 * i / n) * (S >= 3 ? 1.2 : 1), i % 2 ? o.cAnneau ?? 0x3a3a30 : c, p[0], p[1], p[2], 1, 1, 1.1));
    });
    const hy = yc + 0.55, hz = 0.28;
    en(g, "tete", () => {
      boule(g, 0.3 * hk, c, 0, hy, hz, 1.05, 1, 1);
      boule(g, 0.2 * hk, cV, 0, hy - 0.04, hz + 0.18 * hk, 1.0, 0.95, 0.8);                                // le visage clair
      for (const s of COTES) boule(g, 0.1 * hk, cV, s * 0.16 * hk, hy - 0.07, hz + 0.2 * hk, 0.9, 0.9, 0.9);   // les joues
      boule(g, 0.1 * hk, o.cMuseau ?? 0xd8a888, 0, hy - 0.12 * hk, hz + 0.34 * hk, 1.1, 0.7, 0.9);
      boule(g, 0.04, 0x3a2a28, 0, hy - 0.09 * hk, hz + 0.41 * hk, 1.5, 0.9, 0.8);
      boule(g, 0.1 * hk, cB, 0, hy + 0.2 * hk, hz + 0.2 * hk, 1.2, 0.5, 0.7);                              // la tache blanche du front
      yeux(g, 0.13 * hk, hy + 0.06 * hk, hz + 0.27 * hk, 0.055 * hk, true);
      for (const s of COTES) {
        boule(g, 0.1 * hk, cV, s * 0.29 * hk, hy, hz - 0.02, 0.5, 1, 1);
        const nb = S === 1 ? 2 : S === 2 ? 5 : 7;                                                          // les aigrettes blanches : de plus en plus fournies
        for (let i = 0; i < nb; i++) pic(g, 0.045, (S === 1 ? 0.2 : 0.3 + 0.05 * S), cB, s * 0.28 * hk, hy + 0.04 * hk + i * 0.01, hz - 0.02 - i * 0.025, s * (0.7 + i * 0.18), 0.55 - i * 0.07, -0.25, 4);
      }
      if (S >= 3) { fleur(g, -0.1, hy + 0.3, hz - 0.03, 0.08, C.rose, 0xfff0a0, 0, 1, 0.3); fleur(g, 0.12, hy + 0.3, hz - 0.03, 0.07, 0xf8e070, 0xffffff, 0, 1, 0.3); feuille(g, 0.1, C.vertClair, 0.0, hy + 0.33, hz - 0.03, 0, 0, 0.3, 1, 1.5); }
    });
    if (S >= 2) for (let i = 0; i < 5; i++) boule(g, 0.1, o.cMousse ?? C.vertClair, Math.sin(i * 2.3) * 0.18, yc + 0.28, 0.1 - i * 0.14, 1.1, 0.5, 1.2);       // des plaques de mousse sur le dos
    if (S >= 2) lueur(g, 0.04, 0xf6b8cc, 0.12, yc + 0.34, -0.05, 1, 1, 1, 0.5);
    marquerTete(g, hy, hz, 0.3 * hk, hy - 0.25, 0.1, -0.9);
    g.userData.m = { ax: 0.3, ayAv: yc + 0.04, ayAr: yc - 0.12, zAv: 0.3, zAr: -0.28, pTete: [0, yc + 0.35, 0.1], pQueue: [0, yc, -0.45], pSol: [0, y0, 0] };
    return fin(g);
  }
  FORMES.ouistitiPl = ouistitiPl;
  ANIM.ouistitiPl = animQuad("quad");

  // ---------- le dendrolague : kangourou des arbres, accroupi sur une branche, bras à griffes, pieds qui agrippent, longue queue épaisse annelée ----------
  function dendroPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, K = S === 1 ? 0.95 : 1.1, yb = 0.32, cG = o.cGriffes ?? 0xe8e0c8;
    en(g, "sol", () => {                                                                       // la branche, avec de la mousse et des feuilles
      tube(g, 0.11, 0.13, 2.1, o.cBranche ?? C.brun, 0, yb - 0.12, 0.2).rotation.set(Math.PI / 2, 0, 0);
      lien(g, [0, yb - 0.1, -0.3], [0.1, yb + 0.15, -1.4 * K], 0.07, 0.04, o.cBranche ?? C.brun, 6);
      feuille(g, 0.22, C.vert, 0.05, yb + 0.2, -1.2 * K, 0.2, 0.4, 0.5, 1, 2); feuille(g, 0.2, C.vertClair, 0.05, yb + 0.35, -1.45 * K, 0, 1, 0, 1, 2);
      for (let i = 0; i < 4; i++) boule(g, 0.1, o.cMousse ?? C.vertClair, 0.02, yb - 0.02, 0.9 - i * 0.7, 1.2, 0.5, 1.3);
    });
    boule(g, 0.45, c, 0, yb + 0.55 * K, -0.08, 0.95 * K, 1.2 * K, 0.95 * K);
    boule(g, 0.34, c2, 0, yb + 0.5 * K, 0.15, 0.8 * K, 1.1 * K, 0.6);
    for (const s of COTES) {
      en(g, "patteAr" + cote(s), () => {                                                       // la grosse patte arrière : cuisse, genou, grand pied à griffes
        boule(g, 0.24 * K, c, s * 0.36 * K, yb + 0.32, -0.2, 0.8, 1.0, 1.4);
        lien(g, [s * 0.36 * K, yb + 0.34, -0.15], [s * 0.42 * K, yb + 0.3, 0.28], 0.15, 0.09, c, 8);
        boule(g, 0.1, c, s * 0.42 * K, yb + 0.3, 0.28);
        lien(g, [s * 0.42 * K, yb + 0.28, 0.28], [s * 0.38 * K, yb + 0.06, 0.2], 0.09, 0.065, c, 8);
        boule(g, 0.1, o.cPieds ?? 0x4a3a2a, s * 0.38 * K, yb + 0.03, 0.26, 1.0, 0.55, 2.0);
        for (const d of [-1, 0, 1]) pointe(g, 0.025, 0.14, cG, s * 0.38 * K + d * 0.055, yb + 0.02, 0.5, Math.PI / 2, 0, 0, 4);
      });
      en(g, "patteAv" + cote(s), () => {                                                       // le bras : épaule, coude, main à trois griffes
        lien(g, [s * 0.35 * K, yb + 0.85 * K, 0.12], [s * 0.42 * K, yb + 0.55 * K, 0.3], 0.12, 0.09, c, 8);
        boule(g, 0.09, c, s * 0.42 * K, yb + 0.55 * K, 0.3);
        lien(g, [s * 0.42 * K, yb + 0.55 * K, 0.3], [s * 0.36 * K, yb + 0.32, 0.52], 0.09, 0.07, c2, 8);
        boule(g, 0.085, o.cPieds ?? 0x4a3a2a, s * 0.36 * K, yb + 0.28, 0.56, 1.1, 0.8, 1.2);
        for (const d of [-1, 0, 1]) pointe(g, 0.02, 0.12, cG, s * 0.36 * K + d * 0.045, yb + 0.24, 0.7, Math.PI / 2 + 0.5, 0, 0, 4);
      });
    }
    en(g, "queue", () => {                                                                     // la queue épaisse, pendante, annelée, avec un panache qui brille
      const pts = [[0, yb + 0.35, -0.5], [0, yb + 0.15, -0.8 * K], [0, yb - 0.25, -1.0 * K], [0, yb - 0.7, -0.95 * K], [0, yb - 0.95, -0.85 * K]];
      courbe(g, pts, 0.16 * K, 0.07, c, 8);
      pts.forEach((p, i) => { boule(g, (0.15 - i * 0.015) * K, c, p[0], p[1], p[2]); if (i % 2 && i < 4) boule(g, (0.155 - i * 0.015) * K, o.cAnneauQ ?? c2, p[0], p[1], p[2], 1, 0.25, 1); });
      lueur(g, 0.11 * K, o.cBoutQueue ?? c2, 0, yb - 1.02, -0.82 * K, 1, 1.5, 1, 0.3);
    });
    const hy = yb + 1.3 * K, hz = 0.22;
    en(g, "tete", () => {
      boule(g, 0.3 * K, c, 0, hy, hz, 1.0, 1.0, 1.0);
      for (const s of COTES) boule(g, 0.14 * K, c2, s * 0.17 * K, hy - 0.09 * K, hz + 0.12 * K, 0.9, 0.9, 1);     // joues claires
      boule(g, 0.16 * K, o.cMuseau ?? c2, 0, hy - 0.08, hz + 0.26 * K, 1.0, 0.85, 1.0);
      boule(g, 0.06, 0x2a2a28, 0, hy - 0.03, hz + 0.38 * K, 1.3, 1, 0.9);
      for (const s of COTES) {
        boule(g, 0.12, c, s * 0.24 * K, hy + 0.27 * K, hz - 0.05, 1, 1.2, 0.5);
        boule(g, 0.075, c2, s * 0.24 * K, hy + 0.27 * K, hz - 0.02, 1, 1.2, 0.4);
      }
      yeux(g, 0.14 * K, hy + 0.06 * K, hz + 0.24 * K, 0.06 * K, true);
      if (S >= 2) { boule(g, 0.1 * K, o.cMarque ?? C.vertClair, 0, hy + 0.2 * K, hz + 0.12, 0.6, 1.4, 0.7); for (const s of COTES) boule(g, 0.05, o.cMarque ?? C.vertClair, s * 0.15 * K, hy - 0.05, hz + 0.24, 0.8, 1.7, 0.6); }
      if (S >= 2) fleur(g, 0.24 * K, hy + 0.36 * K, hz - 0.05, 0.075, 0xf6b8cc, 0xfff0a0, 0.3, 1, 0.3);
    });
    for (let i = 0; i < (S === 1 ? 3 : 6); i++) boule(g, 0.1, o.cMousse ?? C.vertClair, Math.sin(i * 2.2) * 0.3 * K, yb + 0.95 * K + Math.cos(i * 1.4) * 0.15, -0.1 - (i % 3) * 0.12, 1.2, 0.5, 1.2);       // la mousse du dos
    for (let i = 0; i < 5; i++) pic(g, 0.05, 0.14, c2, (i - 2) * 0.07, yb + 0.9 * K - i * 0.04, 0.3, 0, -0.3, 1, 5);    // poils clairs du torse
    marquerTete(g, hy, hz, 0.3 * K, hy - 0.3, hz - 0.1, -1.0);
    g.userData.m = { ax: 0.35 * K, ayAv: yb + 0.85 * K, ayAr: yb + 0.35, zAv: 0.15, zAr: -0.15, pTete: [0, yb + 1.05 * K, 0.1], pQueue: [0, yb + 0.35, -0.5], pSol: [0, yb, 0] };
    return fin(g);
  }
  FORMES.dendroPl = dendroPl;
  ANIM.dendroPl = animQuad("quad");

  // ---------- le kiwi : boule de plumes en poils qui retombent, très long bec fin à moustaches, petites pattes fortes à quatre doigts ----------
  function kiwiPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, K = S === 1 ? 1 : 1.12, cPl = o.cPlumes ?? c2, cPa = o.cPattes ?? 0x8a6a4a;
    boule(g, 0.55, c, 0, 0.64, -0.05, 0.95 * K, 0.95 * K, 1.0 * K);
    boule(g, 0.4, c2, 0, 0.5, 0.2, 0.75, 0.8, 0.8);
    const n = S === 1 ? 20 : 34;
    for (let i = 0; i < n; i++) {                                                           // les plumes-poils : elles tombent vers l'arrière, des deux côtés
      const t = ((i * 0.381966) % 1) * 1.6 - 0.8, ph = 0.1 + ((i * 0.618034) % 1) * 1.3, p = surf(0.52 * K, 0.52 * K, 0.55 * K, 0, 0.64, -0.05, t, i % 2 ? ph : Math.PI - ph, 0.97);
      pic(g, 0.06, S === 1 ? 0.2 : 0.3, i % 3 ? c : cPl, p[0], p[1], p[2], p[0] * 0.5, -0.12 + (p[1] - 0.64) * 0.2, -1, 5);
    }
    for (const s of COTES) en(g, "patte" + cote(s), () => {
      boule(g, 0.14, c, s * 0.22, 0.34, 0.0, 0.9, 1.1, 1.2);                                  // la cuisse cachée dans les plumes
      tube(g, 0.065, 0.05, 0.3, cPa, s * 0.21, 0.19, 0.05);
      boule(g, 0.07, cPa, s * 0.21, 0.05, 0.1, 1, 0.5, 1.5);
      for (const d of [-1, 0, 1]) pointe(g, 0.025, 0.15, o.cGriffes ?? 0x5a4a3a, s * 0.21 + d * 0.06, 0.03, 0.2, Math.PI / 2, 0, d * 0.25);
      pointe(g, 0.025, 0.1, o.cGriffes ?? 0x5a4a3a, s * 0.21, 0.03, -0.06, -Math.PI / 2, 0, 0);
    });
    const hy = 0.97, hz = 0.7;
    en(g, "tete", () => {
      boule(g, 0.24, o.cTete ?? c, 0, hy, hz, 1, 1, 1.1);
      for (const s of COTES) boule(g, 0.12, c2, s * 0.14, hy - 0.06, hz + 0.1, 0.9, 0.9, 1);    // joues
      const bl = S === 1 ? 0.7 : 1.1;                                                         // le long bec fin, un peu courbé vers le bas
      courbe(g, [[0, hy - 0.05, hz + 0.15], [0, hy - 0.1, hz + 0.15 + bl * 0.5], [0, hy - 0.22, hz + 0.15 + bl]], 0.065, 0.018, o.cBec ?? 0xe8d8a8, 7);
      boule(g, 0.028, 0x3a3a30, 0, hy - 0.22, hz + 0.18 + bl, 1, 1, 1);
      for (const s of COTES) for (const a of [-0.15, 0.05, 0.25]) lien(g, [s * 0.05, hy - 0.08, hz + 0.3], [s * 0.3, hy - 0.08 + a * 0.5, hz + 0.45], 0.008, 0.004, C.grisFonce, 4);   // les moustaches
      yeux(g, 0.15, hy + 0.06, hz + 0.18, 0.058, true);
      if (S >= 2) { for (let i = 0; i < 3; i++) pic(g, 0.04, 0.2 + i * 0.03, o.cCrete ?? C.vertClair, (i - 1) * 0.07, hy + 0.2, hz - 0.08, (i - 1) * 0.3, 1, -0.5, 5); feuille(g, 0.1, C.vert, 0.12, hy + 0.3, hz - 0.2, 0.3, 0, 0.3, 1, 1.6); }
    });
    en(g, "queue", () => boule(g, 0.06, c, 0, 0.5, -0.66));
    if (S >= 2) {
      for (let i = 0; i < 4; i++) feuille(g, 0.14, o.cFeuilles ?? C.vert, Math.sin(i * 2.2) * 0.25, 0.97 + (i % 2) * 0.04, -0.15 - i * 0.1, 0, i, 0, 1, 1.5);
      fleur(g, 0.0, 1.17, 0.1, 0.1, 0xf6b8cc, 0xfff0a0);
      for (let i = 0; i < 4; i++) rosee(g, Math.sin(i * 1.9) * 0.3, 1.03 + (i % 2) * 0.03, -0.3 + i * 0.1);
    } else { rosee(g, 0.12, 1.2, -0.05, 0.04); }
    marquerTete(g, hy, hz, 0.24, hy - 0.2, hz - 0.2, -1.0);
    g.userData.m = { yCorps: 0.62, jambe: 0.2, pliees: true };
    return fin(g);
  }
  FORMES.kiwiPl = kiwiPl;
  ANIM.kiwiPl = () => ({ mode: "oiseau", p: { tete: [0, 0.85, 0.5], queue: [0, 0.5, -0.5], patteG: [0.2, 0.3, 0.05], patteD: [-0.2, 0.3, 0.05] }, c: () => null });

  // ---------- le paon : poussin duveteux, jeune paon à long cou bleu-vert et petite traîne, grand paon qui ouvre sa roue de plumes à « yeux » ----------
  function aileP(g, s, nom, x, y, z, L, c, cB, p3) {                                          // une aile repliée en plumes qui se chevauchent
    en(g, nom, () => {
      boule(g, L * 0.45, c, x, y, z, 0.3, 0.8, 1.15);
      for (let i = 0; i < 4; i++) boule(g, L * 0.3, i % 2 ? cB : c, x + s * 0.03, y - 0.04 - i * L * 0.07, z - L * 0.35 - i * L * 0.2, 0.28, 0.6, 1.4);
      if (p3) for (let i = 0; i < 3; i++) boule(g, L * 0.16, p3, x + s * 0.06, y - 0.02, z + L * 0.3 - i * L * 0.3, 0.3, 0.55, 0.9);
    });
  }
  function paonPl(o, grand, stade) {
    const g = new THREE.Group();
    const S = stade || 1, c = o.c, c2 = o.c2 ?? c, cN = o.cCou ?? c, jambe = S === 1 ? 0.22 : S === 2 ? 0.42 : 0.55, cPa = o.cPattes ?? 0x8a7a6a;
    const yc = jambe + 0.46;
    if (S === 1) {                                                                           // le poussin : un gros oeuf duveteux, petite tête ronde, ailerons, houppette
      boule(g, 0.52, c, 0, yc + 0.06, -0.02, 1, 1.08, 1.02);
      boule(g, 0.4, c2, 0, yc - 0.02, 0.24, 0.8, 0.92, 0.8);
      for (let i = 0; i < 12; i++) { const t = ((i * 0.381966) % 1) * 1.6 - 0.8, ph = 0.2 + ((i * 0.618) % 1) * 1.1, p = surf(0.52, 0.56, 0.53, 0, yc + 0.06, -0.02, t, i % 2 ? ph : Math.PI - ph, 0.97); boule(g, 0.075, i % 3 ? c : c2, p[0] * 1.02, p[1], p[2], 1, 0.8, 1.2); }
      for (const s of COTES) aileP(g, s, "aile" + cote(s), s * 0.5, yc + 0.06, -0.04, 0.5, o.cAiles ?? c, c, C.creme);
    } else {
      boule(g, 0.5, c, 0, yc, -0.05, 0.8, 0.8, 1.35);
      boule(g, 0.4, cN, 0, yc + 0.05, 0.35, 0.78, 0.9, 0.9);                                  // la poitrine
      boule(g, 0.3, c2, 0, yc - 0.06, -0.1, 0.75, 0.6, 1.2);
      for (const s of COTES) aileP(g, s, "aile" + cote(s), s * 0.4, yc + 0.04, -0.05, 0.62, o.cAiles ?? c, o.cAiles2 ?? 0xc8a050, 0xf0d890);
    }
    for (const s of COTES) en(g, "patte" + cote(s), () => {
      if (S >= 2) boule(g, 0.13, c, s * 0.2, yc - 0.25, 0.0, 0.9, 1.3, 1.1);
      tube(g, 0.042, 0.036, jambe + 0.1, cPa, s * 0.16, (jambe + 0.1) / 2, 0.05);
      boule(g, 0.05, cPa, s * 0.16, jambe * 0.6, 0.06);
      for (const a of [-0.55, 0, 0.55]) pointe(g, 0.026, 0.15, cPa, s * 0.16 + Math.sin(a) * 0.07, 0.03, 0.15 + Math.cos(a) * 0.04, Math.PI / 2, 0, a);
      pointe(g, 0.026, 0.1, cPa, s * 0.16, 0.03, -0.06, -Math.PI / 2, 0, 0);
    });
    const nk = S === 1 ? 0.0 : S === 2 ? 0.5 : 0.7, hy = S === 1 ? yc + 0.66 : yc + 0.45 + nk * 0.9, hz = S === 1 ? 0.3 : 0.62 + nk * 0.1;
    en(g, "tete", () => {
      if (S >= 2) courbe(g, [[0, yc + 0.15, 0.35], [0, yc + 0.4 + nk * 0.4, 0.5 + nk * 0.05], [0, hy - 0.03, hz]], 0.2, 0.09, cN, 8);
      boule(g, S === 1 ? 0.27 : 0.16, S === 1 ? c : cN, 0, hy, hz, 1.0, 1.05, 1.15);
      if (S === 1) for (const s of COTES) boule(g, 0.1, c2, s * 0.16, hy - 0.08, hz + 0.1, 0.9, 0.9, 1);   // petites joues
      pointe(g, S === 1 ? 0.07 : 0.06, S === 1 ? 0.18 : 0.2, o.cBec ?? 0xd8c8a0, 0, hy - 0.03, hz + (S === 1 ? 0.3 : 0.2), Math.PI / 2);
      yeux(g, S === 1 ? 0.13 : 0.08, hy + 0.04, hz + (S === 1 ? 0.2 : 0.1), S === 1 ? 0.075 : 0.04, S === 1);
      if (S >= 2) for (const s of COTES) { boule(g, 0.035, C.blanc, s * 0.07, hy + 0.1, hz + 0.1, 1.8, 0.55, 0.7); boule(g, 0.035, C.blanc, s * 0.07, hy - 0.02, hz + 0.1, 1.8, 0.5, 0.7); }  // les traits blancs de part et d'autre de l'oeil
      const nc = S === 1 ? 3 : S === 2 ? 5 : 7;                                                // la huppe d'aigrettes, bout qui brille
      for (let i = 0; i < nc; i++) {
        const a = (i - (nc - 1) / 2) * 0.22, h = (S === 1 ? 0.2 : 0.28) * (1 - Math.abs(i - (nc - 1) / 2) * 0.06);
        const yb0 = hy + (S === 1 ? 0.22 : 0.14);
        lien(g, [Math.sin(a) * 0.04, yb0, hz - 0.03], [Math.sin(a) * 0.2, yb0 + h * Math.cos(a), hz - 0.07], 0.014, 0.01, C.noir, 4);
        lueur(g, S === 1 ? 0.06 : 0.045, o.cHuppe ?? cN, Math.sin(a) * 0.2, yb0 + 0.01 + h * Math.cos(a), hz - 0.07, 1, 1.2, 0.7, 0.35);
      }
    });
    en(g, "queue", () => {
      if (S === 1) { for (let i = 0; i < 3; i++) pic(g, 0.06, 0.3, i === 1 ? 0xe0c898 : c, (i - 1) * 0.1, yc - 0.05, -0.5, (i - 1) * 0.4, 0.7, -1, 5); for (let i = 0; i < 3; i++) lueur(g, 0.05, o.cTraine ?? 0x3fb8a0, (i - 1) * 0.2, yc + 0.18, -0.74, 1, 1, 1, 0.35); return; }
      if (S === 2) {                                                                           // une traîne qui commence à pousser, bouts à petit oeil doré
        for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.2, L = 0.9 + (i === 2 ? 0.15 : 0);
          courbe(g, [[0, yc - 0.05, -0.5], [Math.sin(a) * L * 0.5, yc - 0.12, -0.5 - L * 0.55], [Math.sin(a) * L, yc - 0.2, -0.5 - L]], 0.04, 0.03, o.cTige ?? 0x4a6a3a, 5);
          boule(g, 0.11, i % 2 ? c2 : o.cTraine ?? c, Math.sin(a) * L, yc - 0.2, -0.5 - L, 0.8, 0.5, 1.5);
          lueur(g, 0.05, 0xe8c040, Math.sin(a) * L, yc - 0.18, -0.5 - L - 0.04, 1, 0.8, 1, 0.3); }
        return;
      }
      for (let i = 0; i < 3; i++) for (let k = 0; k <= 4; k++) boule(g, 0.1 - 0.01 * k, o.cTraine ?? C.vertFonce, (i - 1) * 0.15 * (1 + k * 0.1), yc - 0.1 - k * 0.05, -0.55 - k * 0.36, 0.7, 0.4, 1.4);   // la traîne basse
      // la roue : un éventail de plumes bien ouvert derrière le corps, couvert d'yeux (deux rangs)
      for (let r = 0; r < 2; r++) {
        const nF = r ? 12 : 15, R = r ? 1.25 : 1.7, step = r ? 0.25 : 0.22;
        for (let i = 0; i < nF; i++) {
          const a = (i - (nF - 1) / 2) * step + (r ? 0.0 : 0), by = yc + 0.1, bz = -0.5 - r * 0.02;
          const tx = Math.sin(a) * R, ty = by + Math.cos(a) * R * 0.95, tz = bz - 0.25 - r * 0.1;
          if (!r) lien(g, [0, by, bz], [tx * 0.55, by + (ty - by) * 0.55, bz - 0.08], 0.03, 0.025, o.cTige ?? 0x4a6a3a, 5);
          boule(g, 0.16, r ? 0x2fae6a : 0x3fa04a, tx * 0.8, by + (ty - by) * 0.8, bz - 0.2 - r * 0.05, 0.8, 1.7, 0.18);       // le plumage
          boule(g, 0.17, o.cOr ?? 0xd8a82a, tx, ty, tz, 0.85, 1.2, 0.2, true);                                               // l'oeil de la plume
          lueur(g, 0.11, o.cOeilB ?? 0x1f7fd0, tx, ty, tz + 0.03 + r * 0.01, 0.85, 1.2, 0.2, 0.3);                           // le bleu qui brille doucement
        }
      }
    });
    marquerTete(g, hy, hz, 0.2, hy - 0.2, hz - 0.1, -1.0);
    g.userData.m = { yCorps: yc, jambe, pliees: true };
    return fin(g);
  }
  FORMES.paonPl = paonPl;
  ANIM.paonPl = (o, grand, g) => {
    const u = g.userData.m, yc = u.yCorps, J = u.jambe, p = { tete: [0, yc + 0.5, 0.3], queue: [0, yc, -0.5] };
    for (const sx of COTES) { p["aile" + cote(sx)] = [sx * 0.3, yc + 0.3, -0.02]; p["patte" + cote(sx)] = [sx * 0.16, J + 0.1, 0.05]; }
    return { mode: "oiseau", p, vol: { amp: 1.0, pend: true, vite: 9 }, c: () => null };
  };

  // ---------- l'oiseau de paradis (Parafleur) : élégant, grande queue de rubans fleuris, cascade de plumes de flancs en pétales, huppe de fils à fleurs ----------
  function paradisierPl(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cF = o.cFleur ?? C.rose, jambe = 0.42, yc = jambe + 0.62;
    boule(g, 0.55, c, 0, yc, 0, 0.78, 0.8, 1.3);
    boule(g, 0.44, c2, 0, yc - 0.05, 0.3, 0.76, 0.85, 0.85);                                   // la poitrine rose
    for (let i = 0; i < 7; i++) boule(g, 0.1, i % 2 ? c2 : C.blanc, Math.sin(i * 1.8) * 0.22, yc - 0.2 + (i % 3) * 0.05, 0.5 - (i >> 1) * 0.1, 1, 0.8, 1.3);       // duvet de la poitrine, en petits volumes
    for (const s of COTES) {
      en(g, "patte" + cote(s), () => {
        tube(g, 0.045, 0.036, jambe + 0.1, 0x6a5a4a, s * 0.17, (jambe + 0.1) / 2, 0.08);
        boule(g, 0.08, c, s * 0.17, jambe + 0.1, 0.08, 1, 1.2, 1.1);
        for (const a of [-0.5, 0, 0.5]) pointe(g, 0.026, 0.16, 0x6a5a4a, s * 0.17 + Math.sin(a) * 0.07, 0.03, 0.2, Math.PI / 2, 0, a);
        pointe(g, 0.026, 0.1, 0x6a5a4a, s * 0.17, 0.03, -0.04, -Math.PI / 2, 0, 0);
      });
      aileP(g, s, "aile" + cote(s), s * 0.43, yc + 0.08, -0.05, 0.78, o.cAiles ?? c, c, C.jaune);
    }
    const hy = yc + 0.9, hz = 0.58;
    en(g, "tete", () => {
      courbe(g, [[0, yc + 0.2, 0.3], [0, yc + 0.55, 0.45], [0, hy - 0.05, hz]], 0.22, 0.1, o.cCou ?? c2, 8);
      boule(g, 0.22, o.cTete ?? C.vertClair, 0, hy, hz, 1, 1.05, 1.15);
      for (const s of COTES) boule(g, 0.1, o.cTete ?? C.vertClair, s * 0.12, hy - 0.06, hz + 0.1, 0.9, 0.9, 1);
      pointe(g, 0.06, 0.3, o.cBec ?? 0xd8d070, 0, hy - 0.03, hz + 0.3, Math.PI / 2);
      yeux(g, 0.12, hy + 0.05, hz + 0.15, 0.05, true);
      for (let i = 0; i < 3; i++) { const e = [(i - 1) * 0.07, hy + 0.5, hz - 0.17 - (i === 1 ? 0.1 : 0)]; lien(g, [0, hy + 0.17, hz - 0.03], e, 0.013, 0.01, C.noir, 4); lueur(g, 0.07, i === 1 ? C.rose : cF, e[0], e[1] + 0.02, e[2], 1.2, 0.8, 0.6, 0.35); }   // la huppe : trois fils à fleur qui brille
    });
    en(g, "queue", () => {
      for (const s of COTES) {                                                                 // deux rubans de queue qui bouclent, bout fleuri
        const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([s * (0.12 + 0.5 * Math.sin(u * 3.2)), yc - 0.25 - 0.3 * u + 0.14 * Math.sin(u * 7), -0.5 - 1.1 * u]); }
        courbe(g, pts, 0.045, 0.018, o.cRuban ?? 0x2a7a4a, 5);
        const e = pts[12]; fleur(g, e[0], e[1], e[2], 0.13, cF, C.jaune, 0, 1, 0.2);
        for (const t of [5, 8]) { const p = pts[t]; boule(g, 0.07, cF, p[0], p[1], p[2], 1.3, 0.5, 1.4); }
      }
      boule(g, 0.24, o.cAiles ?? c, 0, yc - 0.1, -0.75, 0.7, 0.22, 1.6);
      for (let i = 0; i < 3; i++) boule(g, 0.16, i % 2 ? o.cAiles ?? c : c2, 0, yc - 0.12 - i * 0.02, -1.0 - i * 0.2, 0.5, 0.2, 1.4);
    });
    for (const s of COTES) for (let i = 0; i < 9; i++) {                                       // les plumes des flancs : une cascade de pétales, des deux côtés
      const t = i / 8, col = i % 3 === 0 ? C.jaune : i % 3 === 1 ? cF : 0xf8c8d8;
      const x = s * (0.4 + 0.1 * Math.sin(t * 3)), y = yc - 0.02 - t * 0.12 - (i % 2) * 0.1, z = 0.2 - t * 0.55;
      const pe = boule(g, 0.17 - 0.01 * t, col, x, y, z - 0.3 * (0.4 + t * 0.6), 0.4, 0.55, 1.7 + t * 0.8);
      pe.rotation.x = 0.35 + t * 0.2; pe.rotation.z = s * 0.15; pe.material = matLueur(col, 0.15);
    }
    en(g, "sol", () => {                                                                       // la branche fleurie
      lien(g, [-0.85, jambe - 0.12, 0.1], [0.85, jambe - 0.12, 0.1], 0.08, 0.08, C.brun, 6);
      lien(g, [0.7, jambe - 0.1, 0.1], [1.0, jambe + 0.2, 0.0], 0.05, 0.03, C.brun, 6);
      feuille(g, 0.18, C.vert, 0.62, jambe - 0.02, 0.1, 0, 0.6, 0.3, 1, 2); feuille(g, 0.16, C.vertClair, -0.6, jambe - 0.02, 0.1, 0, -0.4, -0.3, 1, 2); feuille(g, 0.16, C.vert, 1.05, jambe + 0.22, 0.0, 0, 1, 0.3, 1, 2);
      fleur(g, -0.78, jambe - 0.02, 0.15, 0.1, cF, C.jaune); fleur(g, 0.55, jambe - 0.02, 0.2, 0.08, C.jaune, 0xffffff);
    });
    marquerTete(g, hy, hz, 0.22, hy - 0.2, hz - 0.1, -0.9);
    g.userData.m = { yCorps: yc, jambe, pliees: true };
    return fin(g);
  }
  FORMES.paradisierPl = paradisierPl;
  ANIM.paradisierPl = (o, grand, g) => {
    const u = g.userData.m, yc = u.yCorps, J = u.jambe, p = { tete: [0, yc + 0.5, 0.3], queue: [0, yc, -0.5], sol: [0, J, 0.1] };
    for (const sx of COTES) { p["aile" + cote(sx)] = [sx * 0.3, yc + 0.3, -0.02]; p["patte" + cote(sx)] = [sx * 0.17, J + 0.1, 0.08]; }
    return { mode: "oiseau", p, vol: { amp: 1.0, pend: true, vite: 11 }, c: () => null };
  };

  // ---------- le cerf majestueux (Sylvaroi) : fines pattes articulées, robe tachetée, grande ramure épaisse, fleurie et feuillue, collier de mousse ----------
  function cerfPl(o, grand, stade) {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? C.creme, cB = o.cBois ?? C.brun, cF = o.cFeuilleBois ?? o.feuillesBois ?? C.vert, cFl = o.cFleur ?? C.rose, cTa = o.cTaches ?? 0xf4ead0, cMo = o.cMousse ?? 0x4a8a3a;
    const yC = 1.2;
    boule(g, 0.5, c, 0, yC, 0, 0.66, 0.72, 1.55);                                              // le tronc
    boule(g, 0.46, c, 0, yC + 0.08, 0.5, 0.62, 0.78, 0.8);                                     // le poitrail
    boule(g, 0.46, c, 0, yC - 0.02, -0.48, 0.66, 0.74, 0.8);                                   // la croupe
    boule(g, 0.4, c2, 0, yC - 0.24, 0.05, 0.6, 0.45, 1.6);                                     // le ventre clair
    for (let i = 0; i < 9; i++) for (const ph of [0.55 + (i % 3) * 0.3, Math.PI - 0.5 - ((i + 1) % 3) * 0.3])
      tache(g, 0.33, 0.36, 0.78, 0, yC, 0, -0.75 + i * 0.19, ph, 0.055, cTa, 1.1, 1.0);       // les taches, des deux côtés
    boule(g, 0.1, c2, 0, yC + 0.05, -0.93, 1.1, 1.3, 0.6);                                     // le miroir clair sous la queue
    pattesQuad(g, { X: 0.2, zAv: 0.55, zAr: -0.55, yAv: yC - 0.12, yAr: yC - 0.12, J: 0.95, jl: 0.065, c, cB: o.cPattes ?? 0x6a4a2e, cPied: o.cPattes ?? 0x6a4a2e, pied: "fendu", cSabot: 0x2a2622, jarret: 0.16, cH: c });
    en(g, "queue", () => { pointe(g, 0.09, 0.26, c2, 0, yC + 0.1, -0.98, -2.2, 0, 0, 6); });
    const hy = yC + 0.85, hz = 1.0;
    en(g, "tete", () => {
      lien(g, [0, yC + 0.2, 0.55], [0, hy - 0.05, hz - 0.12], 0.3, 0.16, c, 9);              // le cou
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.35; boule(g, 0.12, i % 2 ? C.vertClair : cMo, Math.sin(a) * 0.28, hy - 0.3 - Math.abs(a) * 0.04, hz - 0.45 - Math.cos(a) * 0.02, 1, 1.1, 1); }   // collier de mousse
      boule(g, 0.21, c, 0, hy, hz, 0.95, 1.0, 1.2);
      for (const s of COTES) boule(g, 0.11, c, s * 0.12, hy - 0.05, hz + 0.1, 0.9, 0.9, 1);
      lien(g, [0, hy - 0.02, hz + 0.12], [0, hy - 0.1, hz + 0.45], 0.15, 0.1, o.cMuseau ?? c2, 8);
      boule(g, 0.075, 0x2a2622, 0, hy - 0.1, hz + 0.49, 1.15, 0.9, 1);
      for (const s of COTES) {
        feuille(g, 0.2, c, s * 0.3, hy + 0.06, hz - 0.1, 0, s * 0.2, -s * 0.9, 1.2, 1.8);       // les grandes oreilles
        feuille(g, 0.13, 0xe8b8a8, s * 0.31, hy + 0.06, hz - 0.08, 0, s * 0.2, -s * 0.9, 1, 1.5);
      }
      yeux(g, 0.13, hy + 0.05, hz + 0.1, 0.055, true);
      for (const s of COTES) {                                                                // une grande ramure : perche épaisse et courbe, 5 andouillers feuillus et fleuris
        const pt = (t) => [s * (0.14 + 1.15 * t * (1 - 0.25 * t)), hy + 0.2 + 1.0 * t, hz - 0.1 - 0.32 * t + 0.4 * t * t], pts = [];
        for (let i = 0; i <= 6; i++) pts.push(pt(i / 6));
        courbe(g, pts, 0.1, 0.04, cB, 7);
        for (let i = 1; i <= 5; i++) boule(g, 0.1 - i * 0.008, cB, pts[i][0], pts[i][1], pts[i][2], 1, 0.9, 1);   // noeuds pour que ça paraisse épais
        for (const t of [0.22, 0.38, 0.54, 0.7, 0.86]) {
          const p = pt(t), e = [p[0] + s * 0.3, p[1] + 0.36, p[2] + 0.24];
          lien(g, p, e, 0.06, 0.025, cB, 6);
          feuille(g, 0.12, cF, e[0], e[1] + 0.02, e[2], 0, s * 0.4, s * 0.5, 1.2, 1.3);
          lueur(g, 0.06, t > 0.5 ? cFl : C.jaune, e[0], e[1] + 0.08, e[2], 1, 0.8, 1, 0.35);
        }
        const top = pt(1); feuille(g, 0.17, cF, top[0], top[1] + 0.04, top[2], 0, s, 0.2, 1.2, 1.2); fleur(g, top[0], top[1] + 0.14, top[2], 0.1, cFl, C.jaune);
      }
    });
    for (let i = 0; i < 9; i++) boule(g, 0.13, cMo, Math.sin(i * 2.5) * 0.18, yC + 0.52, (i / 9 - 0.45) * 1.7, 1.2, 0.4, 1.2);     // la mousse du dos
    fleur(g, 0.1, yC + 0.6, -0.1, 0.1, cFl, C.jaune);
    marquerTete(g, hy, hz, 0.21, hy - 0.2, hz - 0.2, -0.5);
    g.userData.m = { ax: 0.2, ayAv: yC - 0.12, ayAr: yC - 0.12, zAv: 0.55, zAr: -0.55, pTete: [0, yC + 0.3, 0.6], pQueue: [0, yC + 0.1, -0.95] };
    return fin(g);
  }
  FORMES.cerfPl = cerfPl;
  ANIM.cerfPl = animQuad("quad");

  ajouterEspeces({
    // ----- 119 : tapir (bébé roux rayé de clair -> grand vert mousse à selle claire et petite trompe)
    Tapiriot: ["tapirPl", { c: 0x8a4a2e, c2: 0xc89a6a, cMuseau: 0xb89070, cOreille: C.blanc, cRayures: 0xf0e0b8 }],
    // ----- 120 : panda (minuscule -> jeune -> assis mangeur de bambou -> massif calme, couronné de bambou)
    Bambouli: ["pandaPl", { cNoir: 0x2e3a34 }],
    // ----- 121 : okapi
    Okapinou: ["okapiPl", { c: 0x8a4e32, c2: 0xece0c0, cRayures: 0xf3ead2 }],
    // ----- 122 : cobaye
    Cobayou: ["cobayePl", { c: 0xc89a5a, c2: 0xe8cf9a, cTaches: C.creme, cTaches2: 0x7a4a2a, cOreilles: C.vertClair }],
    // ----- 123 : lama
    Lamillon: ["lamaPl", { c: 0xf4eedc, cVisage: 0xd8bf94, cGland: C.vert }],
    // ----- 124 : loir
    Loirillon: ["loirPl", { c: 0x8f9a86, c2: 0xece8d8, cQueue: 0x7a8a6e, cMasque: 0x3a3a34 }],
    // ----- 125 : ouistiti
    Ouistin: ["ouistitiPl", { c: 0x8a8a4a, c2: 0xb8b078, cMere: 0x6a9a42, cAnneau: 0x4a4a32 }],
    // ----- 126 : kiwi
    Kiwinet: ["kiwiPl", { c: 0x7a6a42, c2: 0x9a8a5a, cPlumes: 0x6a7a3a }],
    // ----- 127 : dendrolague
    Dendrillon: ["dendroPl", { c: 0x7a9a4a, c2: 0xd8d8a0, cMuseau: 0xd8d8a0 }],
    // ----- 128 : paon
    Paonnet: ["paonPl", { c: 0xc8a870, c2: 0xe8d8a8, cAiles: 0x9a7a48, cHuppe: 0x3fb8a0, cTraine: 0x3fb8a0 }],
  }, {
    Tapiriot: [{ c: 0x4f6a3e, c2: 0x8a9460, cMuseau: 0x8a9066, cOreille: 0xf4f0d8, cPattes: 0x4a5a34, cCrete: 0x38482a, cFeuilles: C.vert, cSelle: 0xcfd8a8, echelle: 1.05 }],
    Bambouli: [
      { cNoir: 0x2e3a34, bambou: true },
      ["pandaAssisPl", { cNoir: 0x2e3a34 }],
      { echelle: 1.02 },
    ],
    Okapinou: [{ c: 0x4d4630, c2: 0xe8e0bc, cRayures: 0xf3ead2, cTete: 0x8a7a50, cCrinière: 0x3f5a2a, cOssicone: 0x6a5a38, cBoutCorne: 0x9be07a }],
    Cobayou: [{ c: 0xa8744a, c2: 0xd8b078, cTaches: 0xf4e8c8, cTaches2: 0x4a3a2a, cOreilles: 0x7fc860, cFeuilles: C.vert }],
    Lamillon: [
      { c: 0xf0e6c8, cVisage: 0xc8a878, cGland: 0x7fc860 },
      { c: 0xfaf0d6, cLaine2: 0xe8d8b0, cVisage: 0xb89a6e, cGland: C.vert, cTapis: 0x4fae46, cMuseau: 0xe8d8b0 },
    ],
    Loirillon: [{ c: 0x8a7a5e, c2: 0xf0e4c8, cQueue: 0x5a6a4a, boutQueue: 0xf6f2e4, cMasque: 0x2a2a26 }],
    Ouistin: [
      { c: 0x6f7f3e, c2: 0xc8c088, cAnneau: 0x3a3a28, cMousse: C.vertClair },
      { c: 0x5f8a3e, c2: 0xd8d090, cMousse: 0x7fc860, cAnneau: 0x2f3a22, cVisage: 0xf0d0b0 },
    ],
    Kiwinet: [{ c: 0x8a9a52, c2: 0xb8c070, cPlumes: 0x7fa83c, cBec: 0xf0e0a8, cCrete: C.vertClair }],
    Dendrillon: [{ c: 0x4f8a3a, c2: 0xe8e0a8, cMuseau: 0xe8e0a8, cBoutQueue: 0xd8c050, cMarque: 0xf0e8b8, cMousse: 0x7fc860, cAnneauQ: 0x3a6a2a }],
    Paonnet: [
      { c: 0x2f9a8a, c2: 0x3fb8a0, cCou: 0x1f8ac0, cAiles: 0x8a6a42, cAiles2: 0xc8a050, cHuppe: 0x1f8ac0, cTraine: 0x2fae6a },
      { c: 0x1f6fa0, c2: 0x2f8ac0, cCou: 0x1f9ad0, cAiles: 0xa87838, cAiles2: 0xe0b868, cHuppe: 0x1f9ad0, cTraine: 0x1f7f3a },
    ],
  });

  // ===== les anciennes familles Plante : seul le 3e stade (2e case) est nouveau =====
  ajouterEspeces(null, {
    // Sylvaroi : cerf majestueux, grande ramure fleurie et feuillue, crinière de mousse
    Pousselin: [null, ["cerfPl", { c: 0x7a5a36, c2: 0xefe0b8, cBois: 0x6a4a2e, cFeuilleBois: C.vert, cFleur: 0xf0a0b8, cMousse: 0x4a8a3a, cTaches: 0xf4ead0, cPattes: 0x5a3e24 }]],
    // Parafleur : oiseau de paradis vert et rose
    Pétalia: [null, ["paradisierPl", { c: 0x3fae5a, c2: 0xf0a0b8, cTete: 0xe8e060, cCou: 0x4fbe6a, cAiles: 0x2f8a4a, cFleur: 0xf06a98, cRuban: 0x2a7a4a, echelle: 1.25 }]],
  });
})();
