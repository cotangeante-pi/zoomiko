// Les modèles 3D de l'élément GLACE : 11 nouvelles familles (n° 190 à 200 de CREATURES-200.md, sans les Majestueux Givrinou et Banquillon, sans les
// végétales Sapinou et Édelinou) et le 3e stade des anciennes familles Neigeron (Neigarial) et Polarin (Polarsire).
// Chargé APRÈS modeles.js (voir index.html et galerie.html). Mode d'emploi : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Codeur 277 : phase G (créatures plus belles : pattes articulées, fourrure en volumes, têtes expressives, parties nouvelles à chaque stade, palettes variées,
// petits cristaux de givre qui brillent doucement).
// Les formes propres à l'élément sont créées ICI (FORMES.xxx / ANIM.xxx), tout est dans une fonction pour ne rien ajouter aux noms globaux :
//   quadGlace (mammifère à quatre pattes soigné : épaule/cuisse, genou, pied à doigts / fendu / fourré / patte à griffes, tête à joues, iris, oreilles de plusieurs sortes)
//   qui sert à : renne, husky, once (léopard des neiges), lemming, renardGivre (3e stade de Neigeron), oursRoi (3e stade de Polarin) ;
//   lievre, belouga, macaque (bras et jambes articulés), otarie (nageoires à coude).
// Les oiseaux (lagopède, oie, eider) utilisent la forme « oiseauA » de modeles-air.js (chargé avant) : si elle disparaît, ils tombent sur le modèle de secours.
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
  function pieds(g, tip, Xp, Zp, jl, o, cPied) {
    if (tip === "fendu") {
      for (const dd of COTES) boule(g, jl * 0.72, o.cSabots ?? 0x2a2622, Xp + dd * jl * 0.38, 0.045, Zp + 0.03, 0.95, 0.6, 1.3);
      boule(g, jl * 0.9, cPied, Xp, 0.12, Zp, 1, 0.55, 1);                                                                       // le paturon
    } else if (tip === "sabot") {
      tube(g, jl * 0.8, jl * 1.02, 0.13, o.cSabots ?? 0x2a2622, Xp, 0.065, Zp + 0.02);
      boule(g, jl * 0.92, cPied, Xp, 0.16, Zp, 1, 0.6, 1);
    } else if (tip === "fourre") {                                                                                                 // grosse patte touffue (léopard des neiges, lemming)
      boule(g, jl * 1.25, cPied, Xp, 0.07, Zp + jl * 0.5, 1.1, 0.62, 1.5);
      for (const dd of [-1, 0, 1]) boule(g, jl * 0.4, cPied, Xp + dd * jl * 0.62, 0.05, Zp + jl * 1.5, 1, 0.8, 1);
      for (const dd of COTES) pic(g, jl * 0.2, jl * 0.7, cPied, Xp + dd * jl * 0.9, 0.12, Zp + jl * 0.1, dd * 0.8, -0.3, -0.2, 4);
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

  function quadGlace(o, grand, stade) {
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
    if (o.cIris) for (const s of COTES) {                                                                                         // l'iris coloré, la pupille et le reflet
      boule(g, 0.058 * hs, o.cIris, s * 0.135 * hs, yT + 0.07 * hs, zT + 0.285 * hs, 1, 1, 0.6, true);
      boule(g, 0.03 * hs, 0x14161c, s * 0.135 * hs, yT + 0.07 * hs, zT + 0.318 * hs, 1, 1, 0.6);
      boule(g, 0.014 * hs, 0xffffff, s * 0.15 * hs, yT + 0.09 * hs, zT + 0.335 * hs);
    }
    const or = o.oreilles || "pointues", cO = o.cOreilles ?? cT, cOi = o.cOreillesInt ?? c2, ek = o.oreillesK || 1;
    for (const s of COTES) {
      if (or === "pointues" || or === "courtes") {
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
      } else if (or === "tombantes") {                                                                                            // oreilles de chiot qui pendent
        const e = boule(g, 0.13 * hs * ek, cO, s * 0.3 * hs, yT + 0.1 * hs, zT - 0.04, 0.45, 1.35, 0.9); e.rotation.z = s * 0.35;
        const i = boule(g, 0.09 * hs * ek, cOi, s * 0.26 * hs, yT + 0.1 * hs, zT - 0.02, 0.3, 1.2, 0.7); i.rotation.z = s * 0.35;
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
  const forme = extra => (o, grand, stade) => { const g = quadGlace(o, grand, stade); if (extra) extra(g, o, grand, stade, g.userData.m); return fin(g); };
  const ANIMQ = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // ----- aides de l'élément Glace -----
  const GIVRE = 0xeaf4fb, BLEUG = 0x9cc9e8, CRISTAL = 0xbfe6f6, LAVANDE = 0xb9b4e0, TURQ = 0x3ab8b0;
  // un cristal de givre : un petit prisme clair qui brille doucement ; il pointe dans la direction (dx, dy, dz)
  function cristal(g, x, y, z, dx, dy, dz, h, r, coul, k = 0.5) {
    const m = pic(g, r, h, coul ?? CRISTAL, x, y, z, dx, dy, dz, 5); m.material = matLueur(coul ?? CRISTAL, k); return m;
  }
  // un point sur le flanc du corps de quadGlace (t : -1 arrière, 1 avant ; ph : angle ; s : côté) et sa normale
  function flanc(m, t, ph, s) {
    const a = m.W * 0.5, b = m.H * 0.5, c = m.L * 0.65, r = Math.sqrt(Math.max(0.03, 1 - t * t));
    const x = s * Math.cos(ph) * a * r, y = m.yCorps + Math.sin(ph) * b * r, z = t * c;
    return [x, y, z, x / (a * a), (y - m.yCorps) / (b * b), z / (c * c)];
  }
  // une tache ronde (ou ovale) posée sur le flanc, des deux côtés
  function tache(g, m, t, ph, s, r, col, ex = 1, ep = 0.3, lu) {
    const f = flanc(m, t, ph, s), n = Math.hypot(f[3], f[4], f[5]) || 1;
    const q = plat(g, r, col, f[0] + f[3] / n * 0.008, f[1] + f[4] / n * 0.008, f[2] + f[5] / n * 0.008, f[3], f[4], f[5], ex, ep);
    if (lu) q.material = matLueur(col, lu); return q;
  }
  // des taches sur les deux flancs (semis régulier mais pas aligné)
  function semis(g, m, col, n, r, opts = {}) {
    for (let i = 0; i < n; i++) for (const s of COTES) {
      const t = -0.78 + 1.5 * ((i + (s > 0 ? 0.5 : 0)) / n), ph = (opts.ph0 ?? 0.15) + ((i * 0.37 + (s > 0 ? 0.2 : 0)) % 1) * (opts.phA ?? 1.2);
      tache(g, m, t, ph, s, r * (0.8 + 0.4 * ((i * 7) % 3) / 2), col, 1.1, 0.3);
    }
  }
  // une collerette : un anneau de touffes autour du cou (axe z), centre (0, cy, cz), rayon R
  function fraise(g, cy, cz, R, n, rr, col, col2, ry = 0.95, sz = 0.8) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3;
      boule(g, rr, i % 2 && col2 ? col2 : col, Math.sin(a) * R, cy + Math.cos(a) * R * ry, cz - (i % 2) * 0.03, 1, 1, sz);
    }
  }
  // une chaîne de segments qui suit des points ; r(u) = rayon, col(u) = couleur
  function chaine(g, pts, r, col, faces = 8) {
    for (let i = 0; i < pts.length - 1; i++) { const u = i / (pts.length - 1), u2 = (i + 1) / (pts.length - 1); lien(g, pts[i], pts[i + 1], r(u), r(u2), col(u), faces); boule(g, r(u2) * 1.02, col(u2), pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]); }
  }

  // =====================================================================================================
  // RENNE (Rennillon -> Rennelet -> Rennibois -> Rennivaste) : faon tacheté, puis bois bruns de plus en plus grands, collerette claire, bois givrés
  // =====================================================================================================
  function ramure(g, s, bx, by, bz, k, col, colB, grand, palme) {
    const lg = palme ? 1.7 : grand ? 1.2 : 1, P = t => [bx + s * k * (0.1 + 0.34 * lg * t), by + k * (0.1 + 1.0 * t), bz - k * (0.34 * t - 0.4 * t * t)];
    const pts = []; for (let i = 0; i <= 6; i++) pts.push(P(i / 6));
    courbe(g, pts, 0.09 * k + 0.03, 0.035, col, 6);
    const tines = grand ? [0.34, 0.52, 0.7, 0.88] : [0.55, 0.85];
    tines.forEach((t, i) => {
      const p = P(t), e = [p[0] + s * 0.17 * k * lg, p[1] + (0.3 - i * 0.03) * k, p[2] + 0.12 * k];
      lien(g, p, e, 0.045 + 0.012 * k, 0.015, col, 5);
      if (colB) cristal(g, e[0], e[1] - 0.02, e[2], s * 0.3, 1, 0.1, 0.1 * k + 0.03, 0.025, colB);
    });
    const p0 = P(0.06), b = [p0[0] + s * 0.03 * k, p0[1] + 0.12 * k, p0[2] + 0.5 * k];                 // l'andouiller de front, vers l'avant
    lien(g, p0, b, 0.045 * k, 0.02, col, 5);
    if (palme) lien(g, [p0[0], p0[1] + 0.04 * k, p0[2] + 0.2 * k], [p0[0] + s * 0.16 * k, b[1] + 0.12 * k, b[2] - 0.05 * k], 0.04 * k, 0.015, col, 5);
    const top = P(1); if (colB) cristal(g, top[0], top[1], top[2], s * 0.15, 1, 0.3, 0.14 * k, 0.035, colB);
  }
  FORMES.renne = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, jl } = m;
    if (o.taches) semis(g, m, o.cTaches ?? C.creme, 7, 0.055);                                           // les taches du faon, des deux côtés
    boule(g, 0.5, o.cCroupe ?? C.blanc, 0, yC + H * 0.05, -L * 0.57, W * 0.62, H * 0.62, L * 0.3);     // la croupe claire
    boule(g, 0.5, o.collier ?? C.creme, 0, yC - H * 0.02, L * 0.5, W * 0.6, H * 0.74, L * 0.32);        // le poitrail clair et touffu
    en(g, "tete", () => {
      if (o.ramure) for (const s of COTES) ramure(g, s, s * 0.14 * hs, yT + 0.25 * hs, zT - 0.05, o.ramure * hs, o.cBois ?? 0x8a6a48, o.cPointes, st >= 3, st >= 4);
      fraise(g, yT - 0.36 * hs, zT - 0.22, 0.17 * hs, 9, (0.1 + 0.025 * st) * hs, o.collier ?? C.creme, C.blanc, 0.9, 0.9);   // le col épais et clair
      for (const s of COTES) boule(g, 0.1 * hs, o.cMuseauClair ?? C.blanc, s * 0.05 * hs, yT - 0.1 * hs, m.zMus + 0.02, 1, 0.9, 1.0);
    });
    if (o.sabotsBleus) for (const s of COTES) for (const av of [1, -1]) boule(g, jl * 1.0, o.sabotsBleus, s * W * 0.3 * 1.03, 0.2, av * L * 0.4, 1, 0.45, 1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // des bracelets de givre au bas des pattes
    if (st >= 3) for (const s of COTES) for (let i = 0; i < 3; i++) boule(g, 0.1, o.collier ?? C.creme, s * W * 0.2, yC - H * 0.3 + i * 0.01, L * (0.46 - i * 0.07), 1, 1.2, 1).userData.p = "corps";
    if (o.couverture) {                                                                                 // un tapis givré le long du dos, avec sa frange et ses cristaux
      for (let i = 0; i < 5; i++) for (const s of COTES) {
        const t = -0.55 + i * 0.27, r = Math.sqrt(1 - t * t);
        boule(g, 0.14, o.couverture, s * W * 0.5 * r * 0.74, yC + H * 0.5 * r * 0.86, t * L * 0.65, 1.2, 0.4, 1.5);
        pic(g, 0.04, 0.2, o.couverture2 ?? LAVANDE, s * W * 0.5 * r * 0.93, yC + H * 0.5 * r * 0.55, t * L * 0.65, s * 0.4, -1, 0, 4);   // la frange qui pend
      }
      boule(g, 0.5, o.couverture, 0, yC + H * 0.5 - 0.02, 0, W * 0.18, 0.1, L * 1.1);
      for (let i = 0; i < 4; i++) cristal(g, 0, yC + H * 0.5 * Math.sqrt(1 - (i * 0.25 - 0.4) ** 2), (i * 0.25 - 0.4) * L * 0.65, 0, 1, 0, 0.2 - Math.abs(i - 1.5) * 0.04, 0.04, CRISTAL);
    }
  });
  ANIM.renne = ANIMQ;

  // =====================================================================================================
  // HUSKY (Huskillon -> Huskinet -> Huskarde) : chiot aux oreilles tombantes, calotte grise, joues blanches, yeux bleus, queue en faucille, foulard turquoise puis harnais
  // =====================================================================================================
  FORMES.husky = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m;
    en(g, "tete", () => {
      boule(g, 0.325 * hs, o.cCasque, 0, yT + 0.05 * hs, zT - 0.02 * hs, 1.0, 0.86, 1.0);                           // la calotte grise du masque
      boule(g, 0.1 * hs, C.blanc, 0, yT + 0.2 * hs, zT + 0.22 * hs, 0.5, 1.5, 0.6);                                  // la flamme blanche du front
      for (const s of COTES) {
        boule(g, 0.04 * hs, C.blanc, s * 0.1 * hs, yT + 0.17 * hs, zT + 0.2 * hs, 1, 0.8, 0.6);                      // les « sourcils » blancs
        boule(g, 0.14 * hs, C.blanc, s * 0.17 * hs, yT - 0.16 * hs, zT + 0.15 * hs, 0.9, 0.8, 1.0);                   // les joues blanches
      }
    });
    en(g, "queue", () => {
      const pts = [[0, yq, zq], [0, yq + 0.17, zq - 0.2], [0, yq + 0.4, zq - 0.22], [0, yq + 0.62, zq - 0.08], [0, yq + 0.72, zq + 0.15]];
      chaine(g, pts, u => (0.06 + 0.06 * Math.sin(u * Math.PI * 0.9 + 0.2)) * (grand ? 1.1 : 1), u => u > 0.8 ? C.blanc : o.cQueue ?? o.c, 8);   // la queue en faucille, enroulée sur le dos
    });
    boule(g, 0.5, C.blanc, 0, yC - H * 0.08, L * 0.38, W * 0.62, H * 0.9, L * 0.28);                                   // le plastron blanc
    if (st >= 2) en(g, "tete", () => {                                                                                  // le foulard turquoise noué
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; boule(g, 0.07 * hs, o.cFoulard ?? TURQ, Math.sin(a) * 0.2 * hs, yT - 0.34 * hs + Math.cos(a) * 0.17 * hs, zT - 0.2, 1, 1, 0.9); }
      pointe(g, 0.17 * hs, 0.3 * hs, o.cFoulard ?? TURQ, 0, yT - 0.55 * hs, zT - 0.03, Math.PI - 0.25, 0, 0, 4);
      cristal(g, 0, yT - 0.56 * hs, zT + 0.02, 0, -0.3, 1, 0.1, 0.03, CRISTAL, 0.6);
    });
    if (st >= 3) {                                                                                                      // le harnais de traîneau, sa clochette et un badge de givre
      boule(g, 0.5, o.cHarnais, 0, yC, L * 0.2, W * 1.03, H * 1.03, 0.09);
      boule(g, 0.5, o.cHarnais, 0, yC, -L * 0.12, W * 1.03, H * 1.03, 0.07);
      boule(g, 0.07, C.or, 0, yC - H * 0.52, L * 0.2, 1, 1, 1, true);
      for (const s of COTES) lien(g, [s * 0.18 * W, yC + H * 0.5, L * 0.2], [s * 0.18 * W, yC + H * 0.5, -L * 0.12], 0.025, 0.025, o.cHarnais, 5);
      boule(g, 0.1, C.or, 0, yC + H * 0.52, L * 0.04, 1.1, 0.6, 1.1, true);
      cristal(g, 0, yC + H * 0.55, -L * 0.02, 0, 1, 0, 0.16, 0.035, CRISTAL, 0.65);
      boule(g, 0.3 * hs, C.blanc, 0, yC + H * 0.25, L * 0.4, W * 0.6, 0.8, 0.5);                                         // le col de poils blancs sur les épaules
    }
  });
  ANIM.husky = ANIMQ;

  // =====================================================================================================
  // LÉOPARD DES NEIGES (Oncillon -> Oncelune -> Oncéor) : chaton à taches pleines et petite queue ; rosettes, joues touffues ; collerette, crête du dos, longue queue annelée
  // =====================================================================================================
  FORMES.once = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, k = o.queueK ?? 1, sombre = o.cAnneau;
    if (o.rosettes) {
      const n = o.rosettes;
      for (let i = 0; i < n; i++) for (const s of COTES) {                                                                // des rosettes sur les deux flancs : anneau sombre, cœur clair
        const t = -0.74 + 1.5 * ((i + (s > 0 ? 0.4 : 0)) / n), ph = 0.3 + ((i * 0.43 + (s > 0 ? 0.25 : 0)) % 1) * 0.85, r = 0.1 + (i % 2) * 0.03;
        tache(g, m, t, ph, s, r, sombre, 1.0, 0.3); tache(g, m, t, ph, s, r * 0.5, o.cCentre ?? 0xdde2e7, 1.0, 0.34).position.y += 0.002;
      }
    } else semis(g, m, sombre, 8, 0.055);                                                                                 // le chaton : des taches pleines
    for (const s of COTES) for (const av of [1, -1]) {                                                                    // des anneaux sombres en haut des pattes
      boule(g, m.jl * 1.1, sombre, s * W * 0.3 * 1.03, m.jambe * 0.62 + 0.05, av * L * 0.4, 1, 0.38, 1).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);
    }
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.05 * hs, 0x3a3f48, s * 0.075 * hs, yT + 0.08 * hs, zT + 0.27 * hs, 0.7, 0.35, 0.7);                   // le trait sombre au coin de l'œil
        boule(g, 0.07 * hs, 0x3a3f48, s * 0.2 * hs, yT + 0.25 * hs, zT - 0.06, 1, 1, 0.4);                              // l'arrière sombre des oreilles
        boule(g, 0.17 * hs * (st >= 2 ? 1.2 : 1), o.cCol ?? o.c2, s * 0.24 * hs, yT - 0.12 * hs, zT + 0.02, 0.8, 0.9, 1);      // les joues touffues
      }
      boule(g, 0.05 * hs, 0xe09aa6, 0, yT - 0.03 * hs, m.zMus + 0.12 * hs * m.kMus, 1.2, 0.9, 1);                     // le nez rose
      boule(g, 0.12 * hs, C.blanc, 0, yT - 0.16 * hs, m.zMus + 0.04, 1.2, 0.7, 1.0);                                  // le menton blanc
      if (st >= 3) {
        fraise(g, yT - 0.3 * hs, zT - 0.2, 0.2 * hs, 10, 0.12 * hs, o.cCol, C.blanc, 0.95, 0.9);                      // la grande collerette de poils
        for (let i = 0; i < 3; i++) cristal(g, (i - 1) * 0.1 * hs, yT - 0.44 * hs - (i % 2) * 0.02, zT + 0.02 + (i % 2) * 0.03, 0, -0.4, 1, 0.13 * hs, 0.03, CRISTAL, 0.6);   // le collier de givre
      } else if (st >= 2) fraise(g, yT - 0.28 * hs, zT - 0.18, 0.17 * hs, 7, 0.1 * hs, o.cCol, o.c2, 0.95, 0.9);
    });
    en(g, "queue", () => {                                                                                                // la queue : courte et touffue, puis longue et annelée
      const n = 10, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([0, yq - 0.02 - 0.13 * k * Math.sin(u * 2.3) + 0.5 * k * u * u * u, zq - 0.05 - 1.0 * k * u]); }
      chaine(g, pts, u => (0.1 + 0.05 * Math.sin(u * 2.6)) * (grand ? 1.1 : 1), u => (u > 0.5 && ((u * 10) | 0) % 2 === 1) ? sombre : o.cQueue ?? o.c, 8);
      boule(g, 0.13 * (grand ? 1.1 : 1), sombre, ...pts[n], 1, 1, 1.2);
    });
    if (st >= 3) {
      for (let i = 0; i < 7; i++) { const t = -0.6 + i * 0.2, r = Math.sqrt(1 - t * t); boule(g, 0.08, sombre, 0, yC + H * 0.5 * r * 0.98, t * L * 0.65, 1, 0.5, 1.8); }   // la ligne sombre du dos
      boule(g, 0.4, o.cCol, 0, yC + H * 0.05, L * 0.42, W * 0.55, H * 0.85, 0.35);                                       // le poitrail touffu
    } else if (st >= 2) boule(g, 0.4, o.cCol, 0, yC + H * 0.02, L * 0.42, W * 0.5, H * 0.75, 0.3);
  });
  ANIM.once = ANIMQ;

  // =====================================================================================================
  // LEMMING (Lemmin -> Lemmigel) : boule de poils brune ; puis dodu, blanc, écharpe bleue, longues griffes claires, cristal de givre
  // =====================================================================================================
  FORMES.lemming = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, jl } = m;
    for (let i = 0; i < 8; i++) {                                                                                       // la raie sombre du dos
      const t = -0.7 + i * 0.2, r = Math.sqrt(1 - t * t);
      boule(g, 0.07, o.cRaie, 0, yC + H * 0.5 * r * 0.99, t * L * 0.65, 1, 0.45, 2.0);
    }
    for (const s of COTES) for (let i = 0; i < 3; i++) tache(g, m, -0.1 + i * 0.4, 0.35 + (i % 2) * 0.3, s, 0.06, o.cRaie, 1.2, 0.3);   // des petits traits sur les flancs
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.17 * hs, o.c2, s * 0.2 * hs, yT - 0.1 * hs, zT + 0.08 * hs, 0.8, 0.95, 1);                         // les grosses joues
        boule(g, 0.05 * hs, o.cJoue ?? 0x8a6a50, s * 0.17 * hs, yT + 0.12 * hs, zT + 0.2 * hs, 1, 0.7, 0.5);
        boule(g, 0.04 * hs, 0xf2a0a8, s * 0.25 * hs, yT - 0.1 * hs, zT + 0.2 * hs, 1, 0.8, 0.5);                      // la joue rose
      }
      for (const s of COTES) for (const a of [-0.2, 0.1]) lien(g, [s * 0.1 * hs, yT - 0.12 * hs, m.zMus + 0.06], [s * 0.34 * hs, yT - 0.12 * hs + a, m.zMus + 0.08], 0.005, 0.003, C.blanc, 4);   // les moustaches
      if (o.toupet) for (let i = 0; i < 3; i++) pic(g, 0.05, 0.16, o.toupet, (i - 1) * 0.07, yT + 0.3 * hs, zT + 0.03, (i - 1) * 0.35, 1, 0.3, 4);
    });
    if (o.mante) {                                                                                                      // le manteau d'hiver, tout duveteux
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; boule(g, 0.17, i % 2 ? o.mante : o.c, Math.sin(a) * W * 0.46, yC - H * 0.22 + (i % 2) * 0.03, Math.cos(a) * L * 0.5, 1, 0.8, 1); }
      for (let i = 0; i < 5; i++) boule(g, 0.17, o.mante, Math.sin(i * 2.4) * W * 0.3, yC + H * 0.4 + (i % 2) * 0.04, L * 0.2 - (i % 3) * 0.14);
      en(g, "tete", () => {
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; boule(g, 0.06 * hs, o.cEcharpe ?? BLEUG, Math.sin(a) * 0.22 * hs, yT - 0.32 * hs + Math.cos(a) * 0.17 * hs, zT - 0.15, 1, 1, 0.9); }
        cristal(g, 0.12 * hs, yT - 0.36 * hs, zT + 0.02, 0.3, -0.3, 1, 0.13, 0.03, CRISTAL, 0.6);
      });
    }
    if (o.longuesGriffes) for (const s of COTES) for (const av of [1, -1]) for (const dd of [-1, 0, 1]) pic(g, 0.022, 0.15, C.creme, s * W * 0.3 * 1.03 + dd * 0.05, 0.04, av * L * 0.4 + jl * 1.8, 0, 0, 1, 4).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);
  });
  ANIM.lemming = ANIMQ;

  // =====================================================================================================
  // RENARD ARCTIQUE ROI (Neigarial, 3e stade de Neigeron) : fin, queue en panache blanc -> bleu glacier, joues touffues, éclats de givre
  // =====================================================================================================
  FORMES.renardGivre = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs, yq, zq } = m, n = 8;
    en(g, "queue", () => {                                                                                              // le panache : large au milieu, il s'effile
      const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([0, yq + 0.04 + 0.4 * Math.sin(u * Math.PI * 0.75), zq - 0.12 - 1.0 * u]); }
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = 0.15 + 0.2 * Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.9), col = u > 0.8 ? CRISTAL : u > 0.55 ? 0xdcebf8 : o.c;
        boule(g, r, col, ...pts[i], 0.85, 1.0, 1.35);
        if (i % 2 && i < n) for (const s of COTES) boule(g, r * 0.6, col, s * r * 0.55, pts[i][1] - r * 0.1, pts[i][2], 0.9, 0.9, 1.3);   // les poils des côtés
      }
      for (let i = 0; i < 4; i++) cristal(g, 0, yq + 0.04 + 0.4 * Math.sin((0.35 + i * 0.2) * Math.PI * 0.75) + 0.28, zq - 0.12 - (0.35 + i * 0.2), 0, 1, -0.2, 0.2, 0.04);
    });
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.15 * hs, 0xdcebf8, s * 0.24 * hs, yT - 0.1 * hs, zT + 0.02, 0.8, 0.9, 1.1);                          // les joues en touffes
        for (let i = 0; i < 2; i++) pic(g, 0.045 * hs, 0.16 * hs, 0xdcebf8, s * 0.3 * hs, yT - 0.08 * hs - i * 0.07 * hs, zT - 0.02, s * 1, -0.2 - i * 0.3, -0.2, 4);
        cristal(g, s * 0.12 * hs, yT + 0.3 * hs, zT + 0.02, s * 0.25, 1, 0.3, 0.2 * hs, 0.04);
        boule(g, 0.05 * hs, o.cOeilSombre ?? 0x4a6a8a, s * 0.13 * hs, yT + 0.13 * hs, zT + 0.24 * hs, 1.1, 0.35, 0.5);   // le trait au-dessus de l'œil
      }
      cristal(g, 0, yT + 0.3 * hs, zT + 0.12 * hs, 0, 1, 0.5, 0.22 * hs, 0.045);
      fraise(g, yT - 0.33 * hs, zT - 0.2, 0.19 * hs, 10, 0.12 * hs, o.cCriniere ?? 0xdcebf8, C.blanc, 0.95, 0.9);        // la crinière de givre
      for (let i = 0; i < 3; i++) cristal(g, (i - 1) * 0.1 * hs, yT - 0.5 * hs, zT + 0.0 + (i % 2) * 0.03, 0, -0.4, 1, 0.13 * hs, 0.03, CRISTAL, 0.6);
    });
    for (const s of COTES) for (const av of [1, -1]) boule(g, m.jl * 1.2, o.cBotte ?? BLEUG, s * W * 0.3 * 1.03, 0.14, av * L * 0.4, 1, 0.8, 1.2).userData.p = "patte" + (av > 0 ? "Av" : "Ar") + cote(s);   // les chaussettes bleutées
    boule(g, 0.4, 0xdcebf8, 0, yC + H * 0.05, L * 0.4, W * 0.5, H * 0.8, 0.3);                                          // le plastron
  });
  ANIM.renardGivre = ANIMQ;

  // =====================================================================================================
  // OURS POLAIRE ROI (Polarsire, 3e stade de Polarin) : énorme, calme ; large col de fourrure, cape bleu pâle à frange, cristaux sur les épaules, longues griffes claires
  // =====================================================================================================
  FORMES.oursRoi = forme((g, o, grand, st, m) => {
    const { L, H, W, yCorps: yC, yTete: yT, zTete: zT, hs } = m;
    for (let i = 0; i < 5; i++) for (const s of COTES) {                                                                // la cape bleu pâle posée sur les épaules et le dos, avec sa frange
      const t = -0.45 + i * 0.28, r = Math.sqrt(1 - t * t);
      boule(g, 0.16, o.cCape, s * W * 0.5 * r * 0.72, yC + H * 0.5 * r * 0.78, t * L * 0.65 + 0.15, 1.4, 0.45, 1.5);
      pic(g, 0.05, 0.2 + (i % 2) * 0.06, o.cCape2 ?? LAVANDE, s * W * 0.5 * r * 0.92, yC + H * 0.5 * r * 0.5, t * L * 0.65 + 0.15, s * 0.4, -1, 0, 4);
    }
    boule(g, 0.4, o.cCape, 0, yC + H * 0.46, L * 0.24, W * 0.7, 0.35, 1.5);
    for (let i = 0; i < 4; i++) for (const s of COTES)                                                                  // les cristaux de givre, en deux rangées
      cristal(g, s * (0.1 + (i % 2) * 0.12) * W, yC + H * 0.5 * Math.sqrt(1 - (-0.1 + i * 0.22) ** 2) * 0.9 + 0.1, (-0.1 + i * 0.22) * L * 0.65 + 0.15, s * 0.25, 1, -0.1, 0.28 - i * 0.03, 0.06, CRISTAL, 0.5);
    boule(g, 0.45, o.c, 0, yC + H * 0.3, L * 0.32, W * 0.7, H * 0.5, 0.35);                                              // l'épaule haute, puissante
    en(g, "tete", () => {
      for (const s of COTES) {
        boule(g, 0.04 * hs, 0x4a6a8a, s * 0.12 * hs, yT + 0.1 * hs, zT + 0.255 * hs, 0.9, 0.4, 0.5);                    // des paupières paisibles
        cristal(g, s * 0.1 * hs, yT + 0.3 * hs, zT + 0.02, s * 0.2, 1, 0.1, 0.16 * hs, 0.035);
        boule(g, 0.13 * hs, o.c2, s * 0.2 * hs, yT - 0.12 * hs, zT + 0.12, 0.8, 0.8, 1);                                // les joues larges
      }
      cristal(g, 0, yT + 0.32 * hs, zT + 0.05, 0, 1, 0.1, 0.24 * hs, 0.045);
      fraise(g, yT - 0.36 * hs, zT - 0.25, 0.26 * hs, 11, 0.15 * hs, C.blanc, o.c2, 0.9, 1.0);                           // le large col de fourrure
    });
  });
  ANIM.oursRoi = ANIMQ;

  // un sous-groupe nommé (macaque, otarie, lièvre, béluga)
  function G(g, nom) { const s = new THREE.Group(); s.userData.p = nom; g.add(s); return s; }
  function oeil(g, x, y, z, r, couleur) {
    boule(g, r * 1.25, 0xffffff, x, y, z);
    boule(g, r, couleur ?? 0x14161c, x + Math.sign(x) * r * 0.2, y, z + r * 0.3, 1, 1, 1, true);
    boule(g, r * 0.32, 0xffffff, x + Math.sign(x) * r * 0.5, y + r * 0.4, z + r * 0.95);
  }

  // ----- les oiseaux : la forme « oiseauA » (modeles-air.js) + des détails posés sur la tête / le cou (mêmes calculs que oiseauA pour retrouver la tête) -----
  function reperesOiseau(o) {
    const K = o.K ?? 1, a = o.tilt ?? 0.3, ca = Math.cos(a), sa = Math.sin(a);
    const bh = (o.bh ?? 0.45) * K, bl = (o.bl ?? 0.62) * K, J = (o.jambe ?? 0.2) * K, hr = (o.hr ?? 0.3) * K, yb = J + bh * 0.9 + sa * bl * 0.35;
    const P = (y, z) => [yb + y * ca + z * sa, -y * sa + z * ca];
    const [y0, z0] = P(bh * 0.55 + hr * 0.5, bl * 0.6 + hr * 0.3), cou = (o.cou ?? 0) * K;
    const hy = y0 + cou, hz = z0 + cou * (o.couAv ?? 0.18) + (o.hAv ?? 0) * K, [by, bz] = P(bh * 0.35, bl * 0.55);
    return { K, hy, hz, hr, pt: u => [0, by + (hy - by) * u, bz + (hz - bz) * u + (o.coS ?? 0) * K * Math.sin(u * Math.PI * 1.6) * (1 - 0.3 * u)] };
  }
  function oiseauG(nom, extra) {
    FORMES[nom] = (o, grand, st) => { const g = FORMES.oiseauA(o, grand, st); const n0 = g.children.length; extra(g, o, st, reperesOiseau(o)); for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = "tete"; return g; };
    ANIM[nom] = (o, grand, g) => ANIM.oiseauA(o, grand, g);
  }
  oiseauG("lagopedeGl", (g, o, st, r) => {                                                                              // le sourcil rouge (adulte) et la houppette de givre
    const { hy, hz, hr } = r;
    if (o.sourcil) for (const s of COTES) { boule(g, hr * 0.15, o.sourcil, s * hr * 0.5, hy + hr * 0.36, hz + hr * 0.7, 1.9, 0.5, 0.9); boule(g, hr * 0.1, o.sourcil, s * hr * 0.3, hy + hr * 0.42, hz + hr * 0.78, 1.3, 0.5, 0.8); }
    if (o.sourcil) for (let i = 0; i < 3; i++) cristal(g, (i - 1) * hr * 0.16, hy + hr * 0.85, hz - hr * 0.1 - Math.abs(i - 1) * hr * 0.1, (i - 1) * 0.3, 1, -0.3, hr * (0.55 - Math.abs(i - 1) * 0.12), hr * 0.1, CRISTAL, 0.55);
  });
  oiseauG("oieGl", (g, o, st, r) => {                                                                                   // l'écharpe lavande de l'oie, nouée avec un pendentif de givre
    if (!o.echarpe) return;
    const { hr } = r, c = r.pt(0.3), R = hr * 0.6 * (1 - 0.4 * 0.3) + 0.03;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; boule(g, hr * 0.2, o.echarpe, Math.sin(a) * R, c[1], c[2] + Math.cos(a) * R, 1, 0.9, 1); }
    pointe(g, hr * 0.16, hr * 0.7, o.echarpe, 0.0, c[1] - hr * 0.3, c[2] + R + hr * 0.05, Math.PI + 0.3, 0, 0, 4);
    cristal(g, 0, c[1] - hr * 0.1, c[2] + R + hr * 0.18, 0, -1, 0.5, hr * 0.3, hr * 0.07, CRISTAL, 0.65);
  });
  oiseauG("eiderGl", (g, o, st, r) => {                                                                                 // le bec de l'eider remonte en deux lobes sur le front
    if (st < 2) return;
    const { hy, hz, hr } = r;
    for (const s of COTES) boule(g, hr * 0.13, o.cBec, s * hr * 0.2, hy + hr * 0.12, hz + hr * 0.9, 0.8, 1.5, 2.0);
    for (const s of COTES) boule(g, hr * 0.08, 0x252a33, s * hr * 0.55, hy + hr * 0.1, hz + hr * 0.75, 0.6, 0.5, 1.5);
  });

  // =====================================================================================================
  // LIÈVRE VARIABLE (Poudrin -> Poudrebond) : accroupi, longues oreilles à bout noir, grosses cuisses, longs pieds, queue pompon, joues et poitrail touffus
  // =====================================================================================================
  FORMES.lievre = (o, grand, stade) => {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? C.blanc, cd = o.cDos ?? c, ek = grand ? 1.3 : 1, hy = grand ? 0.14 : 0;
    boule(g, 0.5, c, 0, 0.62 + hy * 0.4, -0.05, 0.7, 0.72, 1.2);
    boule(g, 0.5, c2, 0, 0.5 + hy * 0.3, 0.12, 0.55, 0.5, 1.0);                                                         // le ventre clair
    if (o.cDos) boule(g, 0.5, cd, 0, 0.7 + hy * 0.4, -0.12, 0.62, 0.58, 1.05);                                           // la selle bleutée du dos
    boule(g, 0.3, c, 0, 0.72 + hy * 0.6, 0.38, 0.9, 1.0, 0.9);                                                           // le poitrail
    if (grand) { boule(g, 0.24, c2, 0, 0.7 + hy, 0.5, 1.0, 1.1, 0.8); for (let i = 0; i < 3; i++) cristal(g, (i - 1) * 0.1, 0.55 + hy, 0.6, 0, -0.3, 1, 0.14, 0.03, CRISTAL, 0.6); }   // le plastron touffu et son collier de givre
    const Q = G(g, "queue");
    boule(Q, 0.15 * (grand ? 1.15 : 1), c2, 0, 0.66, -0.78);                                                             // la queue pompon
    boule(Q, 0.1 * (grand ? 1.15 : 1), c2, 0, 0.72, -0.9, 1, 1, 0.9);
    for (const s of [-1, 1]) {
      const A = G(g, "patteAr" + cote(s));                                                                              // cuisse + longue jambe + long pied
      boule(A, 0.3, c, s * 0.32, 0.46, -0.28, 0.72, 1.1, 1.25);
      lien(A, [s * 0.3, 0.4, -0.3], [s * 0.3, 0.09, -0.12], 0.13, 0.095, c);
      boule(A, 0.1, c, s * 0.3, 0.2, -0.22);
      boule(A, 0.11, c2, s * 0.3, 0.07, 0.08, 0.95, 0.55, 3.0);
      const V = G(g, "patteAv" + cote(s));
      lien(V, [s * 0.17, 0.62 + hy * 0.5, 0.4], [s * 0.17, 0.07, 0.52], 0.115, 0.085, c);
      boule(V, 0.08, c2, s * 0.17, 0.06, 0.58, 1, 0.6, 1.6);
    }
    const T = G(g, "tete"), yT = 1.02 + hy, zT = 0.64;
    boule(T, 0.29, c, 0, yT, zT, 0.95, 0.95, 1.1);
    boule(T, 0.14, c2, 0, yT - 0.08, zT + 0.25, 1, 0.8, 1);
    boule(T, 0.045, 0xe7a3b5, 0, yT - 0.03, zT + 0.38, 1.2, 0.9, 1);
    for (const s of [-1, 1]) {
      boule(T, 0.16 + (grand ? 0.03 : 0), c2, s * 0.17, yT - 0.1, zT + 0.12, 0.8, 1, 1);                                  // les joues
      if (grand) pic(T, 0.04, 0.14, c2, s * 0.26, yT - 0.12, zT + 0.05, s * 1, -0.3, -0.2, 4);                            // les favoris en pointes
      const ex = s * 0.13, ey = yT + 0.3 + 0.2 * ek, ez = zT - 0.1;
      const e = boule(T, 0.1, c, ex, ey, ez, 0.7, 2.9 * ek, 0.45); e.rotation.set(-0.2, 0, -s * 0.18);                    // l'oreille longue
      const i = boule(T, 0.06, o.cOreille ?? LAVANDE, ex, ey, ez + 0.035, 0.65, 2.3 * ek, 0.3); i.rotation.set(-0.2, 0, -s * 0.18);
      const b = boule(T, 0.085, C.noir, ex - s * 0.012, ey + 0.23 * ek, ez - 0.045, 0.85, 1.6 * ek, 0.6); b.rotation.set(-0.2, 0, -s * 0.18);   // le bout noir
      if (grand) cristal(T, ex, yT + 0.2, ez + 0.0, s * 0.2, 1, 0.1, 0.14, 0.03, CRISTAL, 0.6);                          // un éclat de givre à la base de l'oreille
    }
    yeux(T, 0.15, yT + 0.05, zT + 0.21, 0.055, true);
    marquerTete(g, yT, zT, 0.3, yT - 0.2, zT - 0.15, -0.5);
    return g;
  };
  ANIM.lievre = () => {
    const p = { tete: [0, 0.95, 0.5], queue: [0, 0.66, -0.7] };
    for (const s of [-1, 1]) { p["patteAr" + cote(s)] = [s * 0.3, 0.5, -0.28]; p["patteAv" + cote(s)] = [s * 0.17, 0.6, 0.4]; }
    return { mode: "quad", p, c: () => null };
  };

  // =====================================================================================================
  // BÉLUGA (Bélugnet -> Bélugris -> Bélublanc -> Bélugor) : grand front rond (le melon), petit bec souriant, nageoires épaisses, queue à deux lobes bien charnus
  // =====================================================================================================
  FORMES.belouga = (o, grand, stade) => {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cF = o.cF ?? c, y = 0.95, st = stade || 1, mk = 0.9 + st * 0.06;
    boule(g, 0.75, c, 0, y, -0.1, 0.88, 0.9, 1.4);
    boule(g, 0.65, c2, 0, y - 0.2, 0.05, 0.78, 0.6, 1.3);
    const T = G(g, "tete");
    boule(T, 0.58 * mk, c, 0, y + 0.18, 0.85, 0.98, 1.0, 0.95);                                                          // le melon : le front rond
    boule(T, 0.26, c2, 0, y - 0.04, 1.4, 1.1, 0.75, 1.05);                                                              // le petit bec
    courbe(T, [[-0.3, y - 0.05, 1.12], [-0.15, y - 0.1, 1.4], [0, y - 0.11, 1.56], [0.15, y - 0.1, 1.4], [0.3, y - 0.05, 1.12]], 0.018, 0.018, 0x24415f, 5);   // le sourire
    for (const s of [-1, 1]) { oeil(T, s * 0.46, y + 0.04, 0.98, 0.068); boule(T, 0.05, 0xf4a8b4, s * 0.5, y - 0.1, 0.95, 1, 0.6, 0.5); }   // les joues roses
    const Q = G(g, "queue");
    courbe(Q, [[0, y, -0.9], [0, y + 0.05, -1.3], [0, y + 0.12, -1.7]], 0.55, 0.16, c, 8);
    boule(Q, 0.2, c, 0, y + 0.12, -1.78, 1.0, 0.8, 1.3);                                                                 // le pédoncule charnu
    for (const s of [-1, 1]) {
      const f = boule(Q, 0.42, cF, s * 0.6, y + 0.2, -1.95, 1.7, 0.34, 0.75); f.rotation.set(-0.25, s * 0.35, s * 0.1);       // les deux lobes de la queue, épais
      const b = boule(Q, 0.2, cF, s * 1.2, y + 0.26, -2.0, 1.1, 0.4, 0.8); b.rotation.set(-0.25, s * 0.5, 0);               // le bord arrondi du lobe
      const N = G(g, "nageoire" + cote(s));
      const n = boule(N, 0.34, cF, s * 0.85, y - 0.33, 0.5, 0.95, 0.24, 0.9); n.rotation.set(0, s * 0.25, -s * 0.45);     // nageoires larges et rondes
      boule(N, 0.22, c, s * 0.7, y - 0.28, 0.45, 1, 0.8, 1.2);
    }
    for (let i = 0; i < 5; i++) boule(g, 0.1 - i * 0.004, c, 0, y + 0.74 - i * 0.03, -0.35 - i * 0.2, 1, 0.7, 1.6);      // la bosse basse du dos
    if (st >= 3) {
      for (let i = 0; i < 6; i++) boule(g, 0.09 - i * 0.004, o.cCrete ?? c, 0, y + 0.8 - i * 0.04, -0.1 - i * 0.18, 1, 1.1, 1.6);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) boule(g, 0.07, c2, s * 0.62, y + 0.1 - i * 0.08, 0.7 - i * 0.04, 0.5, 1.4, 1.0);   // plis du cou
    }
    if (st >= 4) {                                                                                                          // le grand béluga : motifs turquoise, couronne de givre sur le front
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
        const z = -0.5 + i * 0.4, x = s * 0.4 * Math.sqrt(Math.max(0.1, 1 - (z / 1.4) * (z / 1.4)));
        boule(g, 0.07, o.cMotif ?? C.turquoise, x, y + 0.55 * Math.sqrt(Math.max(0.1, 1 - (z / 1.4) * (z / 1.4))) - 0.03, z, 1.2, 0.3, 1.5, true);
      }
      for (let i = 0; i < 5; i++) cristal(T, (i - 2) * 0.11, y + 0.5 * mk, 0.95 - Math.abs(i - 2) * 0.08, (i - 2) * 0.3, 1, 0.1, 0.24 - Math.abs(i - 2) * 0.04, 0.045);
    }
    marquerTete(g, y + 0.45, 1.0, 0.5, y + 0.2, 0.5, -0.4);
    return g;
  };
  ANIM.belouga = () => {
    const p = { queue: [0, 0.95, -0.95], tete: [0, 0.95, 0.8] };
    for (const s of [-1, 1]) p["nageoire" + cote(s)] = [s * 0.65, 0.7, 0.55];
    return { mode: "poisson", p, c: () => null };
  };

  // =====================================================================================================
  // MACAQUE DES NEIGES (Macanet -> Macaneige -> Macagivre) : assis, bras à épaule/coude/main, jambes repliées, face rose puis rouge, boule de neige
  // =====================================================================================================
  FORMES.macaque = (o, grand, stade) => {
    const g = new THREE.Group();
    const c = o.c, c2 = o.c2 ?? c, cV = o.cVisage, cM = o.cMains ?? cV, st = stade || 1;
    boule(g, 0.5, c, 0, 0.72, -0.1, 0.95, 0.95, 0.9);                                                                  // le bassin
    boule(g, 0.42, c, 0, 1.0, -0.02, 0.9, 0.9, 0.8);                                                                   // la poitrine
    boule(g, 0.36, c2, 0, 0.84, 0.2, 0.78, 0.95, 0.55);                                                                // le ventre clair
    for (const s of [-1, 1]) {
      const A = G(g, "patteAr" + cote(s));                                                                             // jambe repliée : cuisse, genou, jambe, pied à plat
      boule(A, 0.24, c, s * 0.4, 0.4, 0.0, 0.9, 0.85, 1.2);
      lien(A, [s * 0.4, 0.5, -0.05], [s * 0.46, 0.4, 0.42], 0.23, 0.16, c);
      boule(A, 0.16, c, s * 0.46, 0.4, 0.44);
      lien(A, [s * 0.46, 0.4, 0.44], [s * 0.42, 0.1, 0.62], 0.14, 0.11, c);
      boule(A, 0.13, cM, s * 0.42, 0.07, 0.7, 1, 0.55, 1.5);
      for (const d of [-1, 0, 1]) boule(A, 0.045, cM, s * 0.42 + d * 0.07, 0.05, 0.86, 1, 0.8, 1.2);
      const V = G(g, "patteAv" + cote(s)), lev = st >= 3 && s > 0;                                                    // le bras : épaule, coude, avant-bras, main à doigts
      const E = lev ? [s * 0.74, 1.08, 0.2] : [s * 0.58, 0.78, 0.06], M = lev ? [s * 0.66, 1.34, 0.4] : [s * 0.5, 0.52, 0.4];
      boule(V, 0.18, c, s * 0.42, 1.1, 0.02);
      lien(V, [s * 0.42, 1.1, 0.02], E, 0.15, 0.12, c);
      boule(V, 0.125, c, ...E);
      lien(V, E, M, 0.12, 0.095, c);
      boule(V, 0.115, cM, M[0], M[1] - 0.02, M[2], 1, 0.9, 1.1);
      for (const d of [-1, 0, 1]) boule(V, 0.04, cM, M[0] + d * 0.06, M[1] - 0.06, M[2] + 0.1, 1, 1, 1.3);
      if (lev) {
        boule(V, 0.22, C.blanc, M[0], M[1] + 0.22, M[2] + 0.05);
        boule(V, 0.15, 0xeef6fc, M[0] + 0.1, M[1] + 0.32, M[2] + 0.05);
        for (let i = 0; i < 3; i++) cristal(V, M[0] + (i - 1) * 0.09, M[1] + 0.4, M[2] + 0.1 - (i % 2) * 0.08, (i - 1) * 0.3, 1, 0.1, 0.12, 0.028, CRISTAL, 0.65);
      }
    }
    const T = G(g, "tete"), yT = 1.6 + (st >= 3 ? 0.04 : 0);
    boule(T, 0.4, c, 0, yT, 0.1);
    boule(T, 0.3, cV, 0, yT - 0.05, 0.4, 1, 0.95, 0.55);                                                                // la face nue
    boule(T, 0.14, o.cMuseau ?? cV, 0, yT - 0.13, 0.55, 1.2, 0.8, 0.7);
    for (const s of [-1, 1]) boule(T, 0.03, 0x5a3a40, s * 0.04, yT - 0.12, 0.65, 1, 1.3, 1);
    courbe(T, [[-0.09, yT - 0.2, 0.62], [0, yT - 0.23, 0.66], [0.09, yT - 0.2, 0.62]], 0.012, 0.012, 0x7a4a52, 4);        // le sourire
    boule(T, 0.34, c, 0, yT + 0.12, 0.08, 1.0, 0.7, 1.0);                                                               // le dessus de la tête, poil épais
    boule(T, 0.2, c2, 0, yT + 0.2, 0.3, 1.2, 0.35, 0.7);                                                                // les sourcils
    for (const s of [-1, 1]) {
      boule(T, 0.1, cV, s * 0.4, yT - 0.02, 0.08, 0.5, 1, 1);                                                          // les oreilles
      boule(T, 0.15, c2, s * 0.32, yT - 0.14, 0.2, 0.7, 1, 0.8);                                                       // les favoris
      for (let i = 0; i < 2; i++) pic(T, 0.05, 0.16, c2, s * 0.34, yT - 0.18 - i * 0.08, 0.14, s * 1, -0.5, 0, 4);
      oeil(T, s * 0.125, yT + 0.03, 0.545, 0.046, 0x3a2418);
    }
    const Q = G(g, "queue"); chaine(Q, [[0, 0.5, -0.5], [0, 0.45, -0.7], [0, 0.55, -0.88]], u => 0.07 - u * 0.02, () => c, 6);
    if (st >= 2) for (let i = 0; i < (st >= 3 ? 14 : 8); i++) {                                                          // le poil qui s'épaissit : une collerette de touffes
      const n = st >= 3 ? 14 : 8, a = i / n * Math.PI * 2, rr = st >= 3 ? 0.46 : 0.4;
      boule(g, 0.17, i % 2 ? c2 : c, Math.sin(a) * rr * 1.1, 1.24 - Math.cos(a * 2) * 0.05, Math.cos(a) * rr * 0.8 - 0.02, 1, 0.8, 1);
    }
    if (st >= 3) {
      boule(T, 0.2, C.blanc, 0, yT + 0.32, 0.08, 1.3, 0.45, 1.1);
      for (const s of [-1, 1]) boule(T, 0.07, C.blanc, s * 0.2, yT + 0.3, 0.2);                                         // un bonnet de neige sur la tête
      for (let i = 0; i < 3; i++) cristal(T, (i - 1) * 0.08, yT + 0.34, 0.05 + (i % 2) * 0.1, (i - 1) * 0.3, 1, 0.1, 0.14, 0.03, CRISTAL, 0.65);
    }
    marquerTete(g, yT, 0.1, 0.34, yT - 0.28, 0.0, -1.0);
    return g;
  };
  ANIM.macaque = () => {
    const p = { tete: [0, 1.4, 0.15], queue: [0, 0.5, -0.5] };
    for (const s of [-1, 1]) { p["patteAv" + cote(s)] = [s * 0.42, 1.1, 0.02]; p["patteAr" + cote(s)] = [s * 0.4, 0.5, -0.05]; }
    return { mode: "quad", p, c: () => null };
  };

  // =====================================================================================================
  // OTARIE (Otarillon -> Otarimane) : buste redressé sur ses nageoires à coude, dos en courbe, nageoires arrière en éventail ; l'adulte a une crinière blonde et un collier de givre
  // =====================================================================================================
  FORMES.otarie = (o, grand, stade) => {
    const g = new THREE.Group();
    const ad = stade >= 2, c = o.c, c2 = o.c2 ?? c, cF = o.cNage ?? c;
    for (let i = 0; i <= 12; i++) {                                                                                     // le corps en courbe : bas et fin derrière, haut et large devant
      const u = i / 12, r = 0.26 + 0.3 * Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.62);
      boule(g, r, c, 0, 0.3 + 0.55 * u * u, -1.25 + 1.85 * u, 0.9, 1.0, 1.0);
    }
    boule(g, 0.5, c2, 0, 0.62, 0.15, 0.7, 0.85, 1.2);                                                                    // le ventre clair
    boule(g, 0.4, c2, 0, 0.78, 0.5, 0.75, 0.85, 0.7);                                                                    // la gorge claire
    const T = G(g, "tete"), yT = ad ? 1.72 : 1.6, zT = ad ? 0.8 : 0.72;
    lien(T, [0, 1.0, 0.4], [0, yT - 0.1, zT - 0.12], 0.36, 0.25, c, 9);                                                  // le cou épais
    boule(T, 0.27, c, 0, yT, zT, 1, 1, 1.05);
    boule(T, 0.13, c2, 0, yT - 0.1, zT + 0.26, 1.2, 0.85, 1.3);
    boule(T, 0.055, C.noir, 0, yT - 0.04, zT + 0.45, 1.2, 0.9, 1);
    courbe(T, [[-0.07, yT - 0.15, zT + 0.4], [0, yT - 0.18, zT + 0.43], [0.07, yT - 0.15, zT + 0.4]], 0.01, 0.01, 0x4a3a3a, 4);   // le sourire
    for (const s of [-1, 1]) {
      pointe(T, 0.045, 0.14, c, s * 0.24, yT + 0.1, zT - 0.12, 0.3, -s * 0.8, 0, 5);                                    // la petite oreille enroulée
      oeil(T, s * 0.14, yT + 0.07, zT + 0.2, 0.06);
      boule(T, 0.1, c2, s * 0.15, yT - 0.1, zT + 0.28, 1, 0.9, 0.9);                                                    // les coussinets des moustaches
      for (let k = 0; k < 3; k++) tube(T, 0.008, 0.008, 0.36, o.moustaches ?? C.blanc, s * 0.2, yT - 0.1 - k * 0.035, zT + 0.34, 0, s * 1.35, 0.15 * (k - 1));
      const V = G(g, "patteAv" + cote(s));                                                                              // la nageoire avant : épaule, coude, poignet, large palette à doigts
      const S = [s * 0.45, 0.95, 0.35], E = [s * 0.78, 0.55, 0.5], W = [s * 0.9, 0.18, 0.74];
      lien(V, S, E, 0.27, 0.19, c); boule(V, 0.2, c, ...E); lien(V, E, W, 0.19, 0.12, c);
      const pd = boule(V, 0.22, cF, s * 0.97, 0.06, 0.9, 1.0, 0.2, 1.7); pd.rotation.y = -s * 0.4;
      for (const d of [-1, 0, 1]) { const f = boule(V, 0.06, cF, s * (0.97 + d * 0.13 + 0.07), 0.06, 1.2 - Math.abs(d) * 0.04, 1, 0.5, 1.5); f.rotation.y = -s * 0.4; }
      const Q = G(g, "queue");                                                                                          // les nageoires arrière : deux éventails à plat, derrière
      lien(Q, [s * 0.1, 0.3, -1.25], [s * 0.25, 0.15, -1.55], 0.17, 0.13, c);
      const f = boule(Q, 0.28, cF, s * 0.38, 0.1, -1.82, 1.0, 0.18, 1.5); f.rotation.y = s * 0.42;
      for (const d of [-1, 0, 1]) { const t = boule(Q, 0.07, cF, s * (0.44 + d * 0.13), 0.09, -2.12 + Math.abs(d) * 0.04, 1, 0.5, 1.4); t.rotation.y = s * 0.42; }
    }
    if (ad) {                                                                                                           // la crinière blonde et le collier de givre
      boule(T, 0.42, o.cMane, 0, yT - 0.32, zT - 0.3, 1.25, 1.1, 1.0);
      for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325; pic(T, 0.07, 0.24, o.cMane, Math.sin(a) * 0.36, yT - 0.18 + Math.cos(a) * 0.1, zT - 0.34 - Math.abs(Math.sin(a)) * 0.05, Math.sin(a), -0.15, -0.6, 5); }
      boule(g, 0.4, o.cMane, 0, 1.0, 0.3, 1.2, 0.85, 0.9);
      for (let i = 0; i < 3; i++) cristal(T, (i - 1) * 0.12, yT - 0.56 - (i % 2) * 0.03, zT + 0.08, 0, -0.4, 1, 0.14, 0.032, CRISTAL, 0.6);
    }
    marquerTete(g, yT, zT, 0.27, yT - 0.3, zT - 0.3, -0.9);
    return g;
  };
  ANIM.otarie = () => {
    const p = { tete: [0, 1.1, 0.4], queue: [0, 0.3, -1.1] };
    for (const s of [-1, 1]) p["patteAv" + cote(s)] = [s * 0.5, 0.95, 0.4];
    return { mode: "quad", p, c: () => null };
  };

  // =====================================================================================================
  // LES FAMILLES (un seul appel : les stades 2 à 4 sont les changements par rapport au stade d'avant)
  // =====================================================================================================
  const OISEAU = (q, plus) => Object.assign({ K: 1 }, q, plus);
  ajouterEspeces({
    // ----- 190 : levraut gris-lavande -> lièvre variable blanc, selle bleutée, longues oreilles à bout noir
    Poudrin: ["lievre", { c: 0xb7b4c9, c2: C.blanc }],
    // ----- 191 : poussin de lagopède moucheté de brun -> lagopède blanc de neige, sourcil rouge, bottes de plumes
    Lagopin: ["lagopedeGl", { K: 0.9, c: 0xb39a78, c2: 0xe9dfca, cAiles: 0x9a8264, cTete: 0xa38a68, bw: 0.5, bh: 0.5, bl: 0.5, tilt: 0.25, jambe: 0.1, hr: 0.37, grosYeux: true,
      duvet: 0xc9b690, duvet2: 0xa38a68, nDuvet: 30, duvetL: 0.1, taches: { n: 12, col: 0x5e4a38, r: 0.05 }, toupet: 0xa38a68, bec: "court", cBec: C.noir, cPattes: 0xe9dfca, epPattes: 1.6, cCulotte: 0xe9dfca,
      queue: { n: 3, spread: 0.12, tl: 0.2, up: 0.2 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x8a7456 }],
    // ----- 192 : baleineau gris -> béluga gris-bleu -> béluga blanc au front rond -> grand béluga blanc aux motifs turquoise
    Bélugnet: ["belouga", { c: 0x8f9bab, c2: 0xaab5c3, cF: 0x7d8a9b }],
    // ----- 193 : faon tacheté -> jeune renne -> renne aux grands bois bruns -> grand renne aux bois très larges givrés
    Rennillon: ["renne", { c: 0x9c8e7d, c2: C.creme, L: 1.05, H: 0.7, W: 0.6, jambe: 0.5, jl: 0.11, tete: 1.1, museau: 0.6, cou: 0.1, oreilles: "larges", cOreilles: 0x9c8e7d, cOreillesInt: C.creme, queue: "courte", cQueue: C.blanc, pied: "fendu", cSabots: 0x3a2e28, cPattes: 0x8a7b6a, cBas: 0x7e705f, ventre: true, taches: true, cTaches: C.creme, cNez: 0x3a2e2e, grosYeux: true, collier: C.creme }],
    // ----- 194 : chiot husky aux oreilles tombantes -> jeune husky au foulard turquoise -> grand husky de traîneau
    Huskillon: ["husky", { c: 0x7d8895, c2: C.blanc, cTete: 0x7d8895, cMuseau: C.blanc, cCasque: 0x5c6672, cQueue: 0x6c7683, L: 0.92, H: 0.78, W: 0.74, jambe: 0.3, jl: 0.13, tete: 1.3, museau: 0.6, oreilles: "tombantes", cOreilles: 0x5c6672, queue: "aucune", ventre: true, cPattes: 0x7d8895, cBas: C.blanc, cPieds: C.blanc, cIris: 0x4fa8e8, grosYeux: true, cNez: 0x24262a }],
    // ----- 195 : chaton des neiges tacheté -> jeune léopard des neiges -> léopard des neiges à longue queue
    Oncillon: ["once", { c: 0xc9cfd6, c2: 0xeef1f4, ventre: true, L: 0.95, H: 0.85, W: 0.8, jambe: 0.22, jl: 0.15, pied: "fourre", tete: 1.4, museau: 0.35, oreilles: "rondes", cOreilles: 0xc9cfd6, cOreillesInt: 0xe9d4d8, queue: "aucune", cQueue: 0xc9cfd6, queueK: 0.45, grosYeux: true, cCentre: 0xe2e6ea, cAnneau: 0x58606b, cIris: 0x9ed0e0, cCol: 0xf2f4f6 }],
    // ----- 196 : bébé macaque gris -> jeune macaque -> macaque du Japon au poil épais, boule de neige
    Macanet: ["macaque", { c: 0xa9acba, c2: 0xcfd2dc, cVisage: 0xf2a9ac, cMuseau: 0xf5bcbc }],
    // ----- 197 : oison blanc tout rond, houppe bleutée -> oie des neiges au long cou, bouts d'ailes noirs, bec rose, écharpe lavande
    Oiflocon: ["oieGl", { K: 0.95, c: 0xf4f1da, c2: 0xfbf9ec, cAiles: 0xe8e3c0, cTete: 0xf6f0d6, bw: 0.55, bh: 0.5, bl: 0.5, tilt: 0.35, jambe: 0.1, hr: 0.32, grosYeux: true, cou: 0.1, blush: 0xf6b0a0,
      duvet: 0xfffbea, duvet2: 0xe9e1b8, nDuvet: 30, duvetL: 0.1, huppe: 0xdceaf7, nHuppe: 3, huppeK: 0.8, bec: "court", cBec: 0xf4a0b0, cPattes: 0xf4a0b0, palmes: true, queue: { n: 3, spread: 0.12, tl: 0.2, up: 0.3 }, wlK: 0.8, pointeL: 0.1, cPrim: 0xd8d2a8 }],
    // ----- 198 : lemming brun et blanc -> lemming dodu au pelage blanc, écharpe bleue
    Lemmin: ["lemming", { c: 0xa98a63, c2: 0xf0e6d2, L: 0.85, H: 0.85, W: 0.9, jambe: 0.14, jl: 0.1, pied: "fourre", tete: 1.3, museau: 0.3, oreilles: "petites", cOreilles: 0xa98a63, queue: "courte", cQueue: 0xa98a63, grosYeux: true, cRaie: 0x4a3626, ventre: true, cPattes: 0xc9b08a, cPieds: 0xf0e6d2, cNez: 0x6a4a40 }],
    // ----- 199 : caneton gris -> eider blanc, ventre noir, nuque vert pâle
    Eidillon: ["eiderGl", { K: 0.9, c: 0x9aa3b0, c2: 0xe2dccd, cAiles: 0x8a94a2, cTete: 0x9aa3b0, bw: 0.5, bh: 0.44, bl: 0.6, tilt: 0.05, jambe: 0.08, hr: 0.3, grosYeux: true, cou: 0.12,
      duvet: 0xb4bcc8, duvet2: 0x8a94a2, nDuvet: 28, duvetL: 0.1, bec: "spatule", cBec: 0x6c7480, cOnglet: 0xa4adba, cPattes: 0x6c7480, palmes: true, queue: { n: 3, spread: 0.1, tl: 0.18, up: 0.1 }, wlK: 0.8, pointeL: 0.1, cPrim: 0x7c8694 }],
    // ----- 200 : otarillon gris -> otarie à crinière blonde
    Otarillon: ["otarie", { c: 0x8f98a6, c2: 0xb9c0cb, cNage: 0x6e7888 }],
  }, {
    Poudrin: [{ c: C.blanc, cDos: 0xb2bfdc }],
    Lagopin: [{ K: 1.05, c: 0xf4f6f8, c2: 0xe6eef7, cAiles: 0xeef3f8, cTete: 0xf4f6f8, bl: 0.62, tilt: 0.3, jambe: 0.12, hr: 0.3, grosYeux: false, duvet: null, taches: null, toupet: null, sourcil: 0xe0382a,
      cPattes: 0xf4f6f8, epPattes: 2.2, cCulotte: 0xf4f6f8, poitrine: 1.1, cPoitrine: 0xf0f5fa, cPrim: 0xdce6f2, cLueur: CRISTAL, collier: 0xe6eef7,
      queue: { n: 5, spread: 0.12, tl: 0.34, up: 0.1, bout: C.noir }, wlK: 1, pointeL: 0.25 }],
    Bélugnet: [
      { c: 0xa9bccd, c2: 0xc6d6e3, cF: 0x8ea3b8 },
      { c: 0xeef3f8, c2: C.blanc, cF: 0xa7bfd6, cCrete: 0xe2ecf5 },
      { c: 0xf6f9fc, c2: C.blanc, cF: 0x9fc7e0, cMotif: C.turquoise, cCrete: 0xdcecf8 }],
    Rennillon: [
      { taches: false, ramure: 0.4, cBois: 0xa88a68, collier: C.creme, c: 0x93836f, cou: 0.18, jambe: 0.54, L: 1.1, H: 0.74, cCroupe: C.blanc },
      { ramure: 0.62, cBois: 0x7e5e3e, collier: C.blanc, c: 0x87755f, L: 1.15, H: 0.8, jambe: 0.58, cou: 0.26, cPointes: BLEUG, cSabots: 0x2e2622 },
      { ramure: 0.82, cBois: 0x6e4e32, cPointes: CRISTAL, couverture: 0xb9d6ee, couverture2: LAVANDE, sabotsBleus: 0x8fa6c8, c: 0x7c6a58, L: 1.2, H: 0.86, jambe: 0.62, cou: 0.34 }],
    Huskillon: [
      { oreilles: "pointues", L: 1.0, H: 0.8, jambe: 0.45, tete: 1.1, cFoulard: TURQ },
      { L: 1.12, H: 0.86, W: 0.76, jambe: 0.6, tete: 1.0, cHarnais: TURQ, cQueue: 0x7d8895 }],
    Oncillon: [
      { rosettes: 6, L: 1.1, H: 0.88, W: 0.82, jambe: 0.34, tete: 1.15, grosYeux: false, queueK: 0.85, c: 0xbcc3cc, cQueue: 0xbcc3cc, cOreilles: 0xbcc3cc, cCol: 0xe6eaee, cIris: 0x8fd8e0 },
      { rosettes: 7, L: 1.3, H: 0.98, W: 0.86, jambe: 0.5, jl: 0.17, tete: 1.0, queueK: 1.3, c: 0xaab2bd, cQueue: 0xaab2bd, cOreilles: 0xaab2bd, cCol: 0xe0e6eb, cIris: 0x7fe0e8, cAnneau: 0x454b55 }],
    Macanet: [
      { c: 0x9c9fae, cVisage: 0xee8f95, cMuseau: 0xf2a6aa },
      { c: 0x8f93a4, c2: 0xe6e8f0, cVisage: 0xe0585c, cMuseau: 0xe87478, cMains: 0xe0585c }],
    Oiflocon: [{ K: 1.05, c: C.blanc, c2: 0xf4f8fc, cAiles: C.blanc, cTete: C.blanc, cCou: C.blanc, bl: 0.82, bw: 0.5, bh: 0.48, tilt: 0.3, jambe: 0.3, hr: 0.26, cou: 0.66, couAv: 0.12, coS: 0.1, coR: 0.55, grosYeux: false, duvet: null, huppe: null, blush: null,
      bec: "oie", cBec: 0xf08aa0, cOnglet: C.blanc, cPattes: 0xf08aa0, cPrim: 0x26282e, cPrim2: 0x3a3d46, echarpe: LAVANDE, cLueur: 0xd0e8f8,
      queue: { n: 5, spread: 0.1, tl: 0.3, up: 0.15 }, wlK: 1, pointeL: 0.35, cQueue: C.blanc }],
    Lemmin: [{ c: 0xf2f0ec, c2: C.blanc, cOreilles: 0xf2f0ec, cQueue: C.blanc, cRaie: 0x9db6d6, cPattes: 0xf2f0ec, L: 0.95, H: 0.95, W: 1.0, jambe: 0.18, tete: 1.2, mante: C.blanc, cEcharpe: BLEUG, longuesGriffes: true, toupet: C.blanc, cJoue: 0xb5c4dd, grosYeux: false }],
    Eidillon: [{ K: 1.05, c: 0xf6f6f2, c2: 0x252a33, cAiles: 0xf6f6f2, cTete: 0xf6f6f2, cCap: 0x252a33, cNuque: 0xb4e0cc, bw: 0.5, bh: 0.44, bl: 0.74, tilt: 0.08, jambe: 0.1, hr: 0.3, grosYeux: false, cou: 0.18, poitrine: 1.0, cPoitrine: 0xf8f8f4,
      duvet: null, bec: "large", cBec: 0xd4e0b0, cPattes: 0x7a8a6a, cPrim: 0x252a33, cLueur: CRISTAL, queue: { n: 3, spread: 0.1, tl: 0.26, up: 0.15, bout: 0x252a33 }, wlK: 1, pointeL: 0.3 }],
    Otarillon: [{ c: 0xb9936a, c2: 0xd6b88e, cNage: 0x6a5642, cMane: 0xe8cf94, moustaches: C.blanc }],
  });
  ajouterEspeces(null, {
    Neigeron: [null, ["renardGivre", { c: C.blanc, c2: C.glace, queue: "aucune", L: 1.2, H: 0.9, W: 0.78, jambe: 0.42, jl: 0.11, tete: 1.15, museau: 1.1, cou: 0.14, oreilles: "pointues", cOreilles: C.blanc, cOreillesInt: LAVANDE, pied: "doigts", cBas: BLEUG, cPieds: BLEUG, cBotte: BLEUG, cCriniere: 0xdcebf8, cNez: 0x24262a, ventre: true }]],
    Polarin: [null, ["oursRoi", { c: C.blanc, c2: 0xf3efe2, L: 1.4, H: 1.15, W: 1.1, jambe: 0.45, jl: 0.2, tete: 1.05, museau: 1.1, oreilles: "petites", cOreilles: C.blanc, queue: "courte", pied: "patte", cGriffes: C.creme, cCape: 0xcfe0f2, cCape2: LAVANDE, echelle: 1.1, cNez: 0x24262a }]],
  });
})();
