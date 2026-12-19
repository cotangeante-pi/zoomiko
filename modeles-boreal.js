// Les modèles 3D du MONDE 3 « Les Cimes Boréales » (Codeur 396) : 10 familles de vrais animaux des montagnes froides, de la toundra, des fjords et du Grand Nord.
// Chargé APRÈS modeles.js, modeles-air.js (oiseauA) et modeles-iles.js (même méthode) : voir galerie.html.
// Mode d'emploi des formes : l'en-tête de modeles.js (ajouterEspeces, stades, formes).
// Formes nouvelles créées ICI (chacune = une forme existante + des pièces en plus : peu de triangles) :
//   macareuxBo : oiseauA sans bec + le bec triangulaire rayé du macareux, le masque clair, la huppe dorée du grand
//   loutreMer  : quadrupede bas et long + un coquillage tenu sur le ventre, une algue enroulée, un bonnet de givre
//   pikaBo     : quadrupede tout rond, sans queue + un brin de foin (petit) ou un tas de foin fleuri sur le dos (grand)
//   manulBo    : quadrupede trapu au visage plat + grosses joues touffues rayées de gris foncé
//   vigogneBo  : quadrupede à long cou + un grand jabot blanc
//   martreBo   : quadrupede long et bas + le bavoir jaune et une touffe d'aiguilles de mélèze
//   chevreNeiges : quadrupede blanc + petites cornes noires lisses, barbichette, culottes touffues
// Les autres familles utilisent oiseauA tel quel (condor, sterne, bruant) avec d'autres couleurs et d'autres détails.
// Les noms de chaque stade sont aussi donnés à modeles.js (_QUI) : modele("Condoral") trouve sa famille même si creatures.js ne la connaît pas encore.
"use strict";

(function () {
  const COTES = [-1, 1];
  const marque = (g, n0, nom) => { for (let i = n0; i < g.children.length; i++) g.children[i].userData.p = nom; };

  // =====================================================================================================
  // macareuxBo : le macareux. Dos noir, ventre blanc, masque clair autour des yeux, bec haut et plat en triangle
  // (base gris-bleu, bout orange-rouge, petite rosace jaune au coin), pattes orange. Le grand a la huppe dorée qui part des yeux vers l'arrière.
  // =====================================================================================================
  function macareuxBo(o, grand, stade) {
    const g = FORMES.oiseauA(Object.assign({}, o, { bec: "aucun" }), grand, stade);
    const t = g.userData.tete; if (!t) return g;
    const hr = t.r, hy = t.y, hz = t.z, n0 = g.children.length, k = o.becK ?? 1;
    for (const s of COTES) boule(g, hr * 0.72, o.cFace ?? 0xe6eaee, s * hr * 0.42, hy - hr * 0.02, hz + hr * 0.42, 0.62, 0.95, 0.9);                        // le masque clair
    for (const s of COTES) boule(g, hr * 0.12, o.cOeilTache ?? 0x8a9098, s * hr * 0.5, hy + hr * 0.02, hz + hr * 0.62, 0.5, 1.5, 0.5);               // la petite marque grise de l'œil
    const b1 = pic(g, hr * 0.52, hr * 0.8 * k, o.cBecBase ?? 0x8fb0c4, 0, hy - hr * 0.12, hz + hr * 0.7, 0, 0, 1, 6); b1.scale.set(0.5, 1, 1.45);      // le bec : deux triangles hauts et plats
    const b2 = pic(g, hr * 0.46, hr * 0.85 * k, o.cBec ?? 0xf0782a, 0, hy - hr * 0.1, hz + hr * 0.7 + hr * 0.55 * k, 0, 0, 1, 6); b2.scale.set(0.48, 1, 1.3);
    for (const s of COTES) boule(g, hr * 0.13, o.cRosace ?? 0xf6d24a, s * hr * 0.25, hy - hr * 0.2, hz + hr * 0.72, 1, 1, 0.6);                             // la rosace jaune
    if (o.huppeDoree) for (const s of COTES) for (let i = 0; i < 3; i++)                                                                                       // la huppe dorée
      pic(g, hr * 0.13, hr * (1.1 - i * 0.15) * (o.huppeK ?? 1), o.cHuppe ?? 0xf2c24a, s * hr * (0.48 + i * 0.06), hy + hr * (0.32 - i * 0.18), hz - hr * 0.05, s * (0.6 + i * 0.1), 0.25 - i * 0.25, -1, 5);
    marque(g, n0, "tete");
    return g;
  }
  FORMES.macareuxBo = macareuxBo;
  ANIM.macareuxBo = ANIM.oiseauA;

  // =====================================================================================================
  // loutreMer : la loutre de mer. Corps long et bas, tête crème, un coquillage tenu sur le ventre (petite : coquillage ;
  // la 2e forme s'est enroulée dans une algue ; la grande porte un bonnet de givre, une écharpe d'algues et des cristaux de glace).
  // =====================================================================================================
  function loutreMer(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, yC = m.yCorps, W = m.W, H = m.H, L = m.L, hs = m.hs, yT = m.yTete, zT = m.zTete;
    const zs = L * 0.66 + 0.1, ys = yC - H * 0.02, r = 0.12 + 0.02 * (stade - 1);
    for (const s of COTES) boule(g, 0.075 * hs, o.cMuseau ?? 0xf3e8d2, s * 0.09 * hs, yT - 0.1 * hs, zT + 0.3 * hs, 1.1, 0.9, 0.9);                       // les bajoues à moustaches
    // Codeur 401 : une vraie loutre. Longue queue épaisse et aplatie qui traîne, palmes arrière plates, moustaches fines, petite tête ronde crème
    const zq = m.zq, cQ = o.cQueue ?? o.c, kq = 1 + 0.12 * (stade - 1);
    for (let i = 0; i < 6; i++) boule(g, 0.17 * kq * (1 - i * 0.07), cQ, 0, 0.12 + (i > 3 ? 0.02 * (i - 3) : 0), zq - 0.02 - i * 0.14 * kq, 1.15, 0.5, 1.5);     // la queue épaisse, large et plate
    for (const s of COTES) boule(g, 0.13, o.cPattes ?? o.c, s * W * 0.3, 0.05, -L * 0.42 - 0.1, 1.1, 0.3, 1.9);                                           // les palmes arrière à plat
    for (const s of COTES) boule(g, 0.06, o.cPattes ?? o.c, s * W * 0.3, 0.04, L * 0.42 + 0.06, 1.1, 0.4, 1.5);                                          // les petites mains devant
    boule(g, 0.1 * hs, o.cMuseau ?? 0xf3e8d2, 0, yT - 0.06 * hs, zT + 0.24 * hs, 1.5, 0.9, 1.0);                                                        // le museau rond et large
    for (const s of COTES) for (let i = 0; i < 3; i++) pic(g, 0.006, 0.2 * hs, 0xf6f2e6, s * 0.1 * hs, yT - (0.07 + (i - 1) * 0.03) * hs, zT + 0.32 * hs, s * 1, (i - 1) * 0.18, 0.25, 3);   // les moustaches
    for (const s of COTES) boule(g, 0.1 * hs, o.cTete ?? o.c, s * 0.17 * hs, yT + 0.2 * hs, zT - 0.05 * hs, 1, 1, 0.6);                                   // les petites oreilles rondes
    boule(g, 0.17 * hs, o.cTete ?? o.c, 0, yT + 0.16 * hs, zT - 0.12 * hs, 1.3, 0.8, 1);                                                                 // le dessus du crâne, bien rond
    boule(g, r, o.cShell ?? 0xf3d4c8, 0, ys, zs, 1.1, 0.95, 0.85);                                                                                       // le coquillage
    for (let i = -2; i <= 2; i++) boule(g, r * 0.2, o.cShell2 ?? 0xe8a8a0, i * r * 0.36, ys + r * 0.15, zs + r * 0.62, 0.5, 1.6, 0.3);
    for (const s of COTES) boule(g, 0.07, o.cMains ?? o.cPattes ?? o.c, s * (r + 0.05), ys - 0.02, zs - 0.05, 1, 0.85, 1.2);                                  // les petites mains qui le tiennent
    if (stade >= 2) {                                                                                                                                      // l'algue enroulée autour du corps
      const pts = [], a = 0.5 * W + 0.05, b = 0.5 * H + 0.05;
      for (let i = 0; i <= 10; i++) { const u = Math.PI * i / 10; pts.push([Math.cos(u) * a, yC + Math.sin(u) * b * 1.02 - (i === 0 || i === 10 ? 0.05 : 0), -0.05 - Math.sin(u * 3) * 0.04]); }
      courbe(g, pts, 0.045, 0.045, o.cKelp ?? 0x4f8a48, 5);
      for (let i = 1; i <= 3; i++) boule(g, 0.04, o.cKelp2 ?? 0x7ab060, (i - 2) * a * 0.55, yC + b * 1.03, -0.05, 1.2, 0.8, 0.5);
    }
    if (stade >= 3) {                                                                                                                                      // bonnet de givre et cristaux
      boule(g, 0.3 * hs, o.cBonnet ?? 0xf4f1ea, 0, yT + 0.12 * hs, zT - 0.04, 1.0, 0.7, 1.0);
      for (const [x, y, z, rr] of [[-0.16, 0.28, -0.04, 0.07], [0.16, 0.28, -0.04, 0.07], [0, 0.34, -0.1, 0.09], [-0.08, 0.3, 0.1, 0.05]]) boule(g, rr * hs, o.cFrost ?? 0xbfe6f8, x * hs, yT + y * hs, zT + z, 1, 0.9, 1);   // des perles de givre sur le bonnet
      for (let i = 0; i < 4; i++) boule(g, 0.06, o.cFrost ?? 0xbfe6f8, (i - 1.5) * 0.18 * W, yC + H * 0.5, -0.3 - (i % 2) * 0.12);
    }
    marque(g, n0, "corps");
    return g;
  }
  FORMES.loutreMer = loutreMer;
  ANIM.loutreMer = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // pikaBo : le pika. Une boule de poils sans queue, de grandes oreilles rondes ; il tient un brin de foin ; le grand a son tas de foin sec fleuri sur le dos.
  // =====================================================================================================
  function pikaBo(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, yC = m.yCorps, H = m.H, L = m.L, W = m.W, hs = m.hs, yT = m.yTete, zT = m.zTete;
    const cF = o.cFoin ?? 0xd4b25a;
    if (!grand) {                                                                                                                                          // un brin de foin dans la gueule
      courbe(g, [[0.05, yT - 0.12 * hs, zT + 0.28 * hs], [0.12, yT - 0.1 * hs, zT + 0.45 * hs], [0.18, yT - 0.02 * hs, zT + 0.6 * hs]], 0.016, 0.01, cF, 4);
      boule(g, 0.035, o.cFleur ?? 0xb48ae0, 0.18, yT, zT + 0.62 * hs);
    } else {                                                                                                                                               // le tas de foin sur le dos
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, rr = 0.1 + (i % 3) * 0.035;
        boule(g, 0.26 - i * 0.012, i % 2 ? cF : (o.cFoin2 ?? 0xb8964a), Math.cos(a) * W * 0.25, yC + H * 0.5 + (i % 4) * 0.06, -L * 0.12 + Math.sin(a) * L * 0.2, 1.1, 0.8 + rr, 1.1);
      }
      for (let i = 0; i < 6; i++) pic(g, 0.012, 0.22, cF, (i - 2.5) * 0.06, yC + H * 0.5 + 0.2, -L * 0.12 + ((i % 3) - 1) * 0.1, (i - 2.5) * 0.15, 1, (i % 3 - 1) * 0.2, 4);
      [[-0.12, 0xb48ae0], [0.08, 0xf0a0c0], [0.0, 0xffffff]].forEach(([x, c], i) => boule(g, 0.05, c, x * 1.4, yC + H * 0.5 + 0.42 - i * 0.02, -L * 0.12 + (i - 1) * 0.09));
    }
    marque(g, n0, "corps");
    return g;
  }
  FORMES.pikaBo = pikaBo;
  ANIM.pikaBo = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // manulBo : le chat de Pallas. Gris, trapu, visage plat, petites oreilles rondes posées bas, grosses joues touffues rayées de sombre, queue annelée.
  // =====================================================================================================
  function manulBo(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, hs = m.hs, yT = m.yTete, zT = m.zTete, kk = grand ? 1.25 : 1;
    for (const s of COTES) {
      boule(g, 0.19 * hs * kk, o.cJoues ?? 0xe4e0d6, s * 0.27 * hs, yT - 0.1 * hs, zT + 0.06 * hs, 0.85, 0.95, 0.8);                                          // les joues touffues
      boule(g, 0.1 * hs * kk, o.cJoues ?? 0xe4e0d6, s * 0.3 * hs, yT - 0.2 * hs, zT + 0.02 * hs, 0.9, 0.8, 0.9);
      for (let i = 0; i < 2; i++) boule(g, 0.02 * hs, o.cRaies ?? 0x4a4a52, s * (0.25 + i * 0.03) * hs, yT - (0.03 + i * 0.07) * hs, zT + 0.22 * hs, 1.2, 0.5, 2.2);   // les traits sombres des joues
    }
    boule(g, 0.1 * hs, o.cFront ?? o.cTete ?? o.c, 0, yT + 0.22 * hs, zT + 0.12 * hs, 1.6, 0.5, 0.9);                                                     // le front bombé
    const yq = m.yq, zq = m.zq, kq = 1;                                                                                                                    // la queue touffue annelée de sombre
    for (let i = 0; i < 4; i++) boule(g, 0.2 * kq, o.cAnneau ?? 0x4a4a52, 0, yq + 0.05, zq - 0.25 * kq - 0.3 + i * 0.19, 0.93, 0.93, 0.22);
    boule(g, 0.17, o.cBoutQueue ?? 0x34343c, 0, yq + 0.05, zq - 0.25 * kq - 0.48, 0.9, 0.9, 0.5);
    marque(g, n0, "tete");
    for (let i = n0 + 6 * 2; i < g.children.length; i++) g.children[i].userData.p = "queue";
    return g;
  }
  FORMES.manulBo = manulBo;
  ANIM.manulBo = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // vigogneBo : la vigogne. Fine, fauve, long cou, petites oreilles pointues, grand jabot de poils blancs sur la poitrine.
  // =====================================================================================================
  function vigogneBo(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, yC = m.yCorps, L = m.L, H = m.H, W = m.W, f = 1 + 0.35 * (stade - 1);
    const cB = o.cBib ?? 0xfbf6e8;
    boule(g, 0.17 * f, cB, 0, yC + H * 0.02, L * 0.58, 0.9 * W * 1.5, 1.2, 0.9);
    for (let i = 0; i < 3 + stade; i++) boule(g, 0.075 * f, cB, (i - (2 + stade) / 2) * 0.06 * f, yC - 0.1 - (i % 2) * 0.05, L * 0.6 + 0.08, 1, 1.5, 0.9);          // le jabot, en touffes rondes
    if (stade >= 2) {                                                                                                                                      // une toison fine sur la croupe
      for (let i = 0; i < 4; i++) boule(g, 0.11, o.cLaine ?? o.c, (i % 2 ? 1 : -1) * W * 0.28, yC + H * 0.15 - (i >> 1) * 0.06, -L * 0.28 - i * 0.04, 1, 1, 1);
    }
    // Codeur 401 : cou long et fin, petite tête aux grands yeux, longues oreilles pointues, poitrail laineux, pattes fines
    const hs = m.hs, yT = m.yTete, zT = m.zTete, cT = o.cTete ?? o.c, cO = o.cOreilles ?? o.c;
    for (const s of COTES) {
      pic(g, 0.07 * hs, 0.42 * hs, cO, s * 0.1 * hs, yT + 0.2 * hs, zT - 0.06 * hs, s * 0.42, 1, -0.28, 6);                                                // les longues oreilles pointues
      pic(g, 0.04 * hs, 0.26 * hs, o.cOreillesInt ?? 0xf2d2c4, s * 0.1 * hs, yT + 0.22 * hs, zT - 0.02 * hs, s * 0.42, 1, -0.28, 5);
      boule(g, 0.092 * hs, 0x18181c, s * 0.165 * hs, yT + 0.07 * hs, zT + 0.235 * hs, 1, 1.15, 0.9, true);                                              // les grands yeux ronds
      boule(g, 0.03 * hs, 0xffffff, s * 0.185 * hs, yT + 0.11 * hs, zT + 0.295 * hs);
    }
    boule(g, 0.1 * hs, o.cMuseau ?? 0xf0e0c4, 0, yT - 0.12 * hs, zT + 0.28 * hs, 1.0, 0.8, 1.0);                                                          // le petit museau clair
    boule(g, 0.2 * f, cB, 0, yC + H * 0.12, L * 0.52, W * 1.5, 1.5, 0.9);                                                                                   // le haut du poitrail, laine claire
    for (let i = 0; i < 5; i++) boule(g, 0.09 * f, cB, (i - 2) * 0.075 * f, yC + H * 0.28 - (i % 2) * 0.06, L * 0.62 + 0.1, 1, 1.2, 0.9);                    // les touffes bien visibles de face
    marque(g, n0, "corps");
    return g;
  }
  FORMES.vigogneBo = vigogneBo;
  ANIM.vigogneBo = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // martreBo : la martre des pins. Longue et basse, queue en panache, bavoir jaune, oreilles rondes ; touffe d'aiguilles de mélèze sur la tête.
  // =====================================================================================================
  function martreBo(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, yC = m.yCorps, L = m.L, hs = m.hs, yT = m.yTete, zT = m.zTete, W = m.W, H = m.H;
    boule(g, 0.17 * hs, o.cBib ?? 0xf7c85a, 0, yT - 0.27 * hs, zT + 0.14 * hs, 1.1, 0.7, 1.0);                                                           // le bavoir
    boule(g, 0.22, o.cBib ?? 0xf7c85a, 0, yC - H * 0.04, L * 0.6, W * 1.1, 1.0, 0.8);
    const n = stade >= 2 ? 6 : 3;
    for (let i = 0; i < n; i++) {                                                                                                                          // les aiguilles de mélèze
      const u = i - (n - 1) / 2;
      pic(g, 0.022 * hs, (0.24 + (i % 2) * 0.05) * hs, i % 3 === 2 ? (o.cAig2 ?? 0xe0b040) : (o.cAig ?? 0x6aa84a), u * 0.05 * hs, yT + 0.28 * hs, zT - 0.04, u * 0.28, 1, -0.15, 4);
    }
    // Codeur 401 : corps très allongé, museau pointu, oreilles rondes bordées de clair, plastron jaune-orangé jusqu'au poitrail, queue touffue
    const cB = o.cBib ?? 0xf7c85a, cT = o.cTete ?? o.c;
    pic(g, 0.085 * hs, 0.24 * hs, o.cMuseau ?? 0xeadbbd, 0, yT - 0.06 * hs, zT + 0.3 * hs, 0, -0.08, 1, 8);                                               // le museau pointu
    boule(g, 0.032 * hs, C.noir, 0, yT - 0.08 * hs, zT + 0.55 * hs);
    for (const s of COTES) {
      boule(g, 0.125 * hs, cT, s * 0.2 * hs, yT + 0.24 * hs, zT - 0.06 * hs, 1, 1.1, 0.5);                                                               // les oreilles rondes
      boule(g, 0.085 * hs, o.cOreillesBord ?? 0xf0e2c4, s * 0.2 * hs, yT + 0.24 * hs, zT - 0.03 * hs, 1, 1.1, 0.4);
    }
    boule(g, 0.19 * hs, cB, 0, yT - 0.2 * hs, zT + 0.1 * hs, 1.1, 0.9, 1.0);                                                                             // le plastron : gorge, puis poitrail
    boule(g, 0.2, cB, 0, yC + H * 0.0, L * 0.58, W * 1.3, 1.25, 0.9);
    boule(g, 0.14, cB, 0, yC - H * 0.1, L * 0.38, W * 1.3, 0.9, 1.4);
    marque(g, n0, "tete");
    return g;
  }
  FORMES.martreBo = martreBo;
  ANIM.martreBo = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // chevreNeiges : la chèvre des neiges. Blanche et laineuse, petites cornes noires lisses et recourbées, barbichette, grosses culottes touffues, sabots noirs.
  // =====================================================================================================
  function chevreNeiges(o, grand, stade) {
    const g = FORMES.quadrupede(o, grand, stade);
    const m = g.userData.m; if (!m) return g;
    const n0 = g.children.length, yC = m.yCorps, L = m.L, W = m.W, H = m.H, hs = m.hs, yT = m.yTete, zT = m.zTete, k = o.hornK ?? 1, cW = o.c;
    for (const s of COTES) {                                                                                                                               // les cornes : petites, lisses, un peu recourbées vers l'arrière
      courbe(g, [[s * 0.1 * hs, yT + 0.26 * hs, zT - 0.06], [s * 0.13 * hs, yT + (0.26 + 0.12 * k) * hs, zT - 0.12], [s * 0.12 * hs, yT + (0.26 + 0.18 * k) * hs, zT - (0.16 + 0.14 * k) * hs], [s * 0.11 * hs, yT + (0.26 + 0.17 * k) * hs, zT - (0.26 + 0.2 * k) * hs]],
        0.045 * hs, 0.014 * hs, o.cCorne ?? 0x2c2c34, 6);
      boule(g, 0.02 * hs, o.cBoutCorne ?? o.cCorne ?? 0x2c2c34, s * 0.11 * hs, yT + (0.26 + 0.17 * k) * hs, zT - (0.26 + 0.2 * k) * hs);
    }
    for (let i = 0; i < 3; i++) boule(g, (0.07 - i * 0.015 + 0.012 * (o.beardK ?? 1)) * hs, o.cBarbe ?? 0xf4f4f0, 0, yT - (0.2 + i * 0.07 * (0.6 + 0.4 * (o.beardK ?? 1))) * hs, zT + (0.2 - i * 0.02) * hs, 1, 1.15, 1);   // la barbichette : trois perles de laine, rien de pointu
    for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) boule(g, 0.13 + 0.02 * stade, cW, px * W * 0.28, m.jambe * 0.85 + 0.08, pz * L * 0.42, 1.2, 1.3, 1.2);   // les culottes touffues
    for (const s of COTES) boule(g, 0.09 * hs, o.cOreillesInt ?? 0xf2d0d0, s * 0.3 * hs, yT + 0.12 * hs, zT - 0.04, 0.6, 1, 0.5);                                    // l'intérieur rose des oreilles
    boule(g, 0.17 * hs, o.cMuseau2 ?? 0xcfd4da, 0, yT - 0.1 * hs, zT + 0.28 * hs, 1.0, 0.8, 1.0);                                                       // le museau gris clair
    if (stade >= 2) { boule(g, 0.2, cW, 0, yC + H * 0.5, L * 0.18, W * 1.4, 0.7, 1.3); boule(g, 0.22, o.cBarbe ?? cW, 0, yC + H * 0.05, L * 0.55, W * 1.3, 1.1, 0.9); }   // bosse de laine, plastron                                                                       // la bosse de laine sur les épaules
    if (stade >= 3) for (let i = 0; i < 5; i++) boule(g, 0.065, o.cFrost ?? 0xbfe6f8, (i - 2) * 0.09, yC + H * 0.6 + 0.04, L * 0.2 - (i % 2) * 0.1, 1, 0.9, 1);   // des perles de givre bleu sur le dos (rondes, douces)
    marque(g, n0, "corps");
    return g;
  }
  FORMES.chevreNeiges = chevreNeiges;
  ANIM.chevreNeiges = (o, grand, g) => ANIM.quadrupede(o, grand, g);

  // =====================================================================================================
  // LES 10 FAMILLES. ajouterEspeces({ Petite: [forme, options du stade 1] }, { Petite: [options ajoutées au stade 2, options ajoutées au stade 3] })
  // =====================================================================================================
  const FAMILLES_BO = [
    ["Macarino", "Macaroi"],
    ["Loutrelin", "Loutremor", "Loutrégal"],
    ["Pikarin", "Pikarond"],
    ["Manulin", "Manuloré"],
    ["Vigognet", "Vigognor"],
    ["Condorin", "Condoral"],
    ["Sternelin", "Sternaurore"],
    ["Martrelin", "Martrelor"],
    ["Chevrinou", "Chevrimont", "Chevrigel"],
    ["Bruantin", "Bruantiel"],
  ];
  if (typeof _QUI !== "undefined") for (const f of FAMILLES_BO) f.forEach((n, i) => _QUI.set(n, [f[0], i + 1, f.length]));

  ajouterEspeces({
    // ----- 246 : macareux (lac gelé, glacier) : dos noir-bleu, ventre blanc, masque clair, bec rayé
    "Macarino": ["macareuxBo", { K: 0.95, c: 0x2b3040, c2: 0xfaf8f4, cAiles: 0x242838, cTete: 0x2b3040, bw: 0.46, bh: 0.5, bl: 0.55, tilt: 0.85, jambe: 0.12, hr: 0.35, grosYeux: true,
      cPattes: 0xf08a2a, queue: { n: 3, spread: 0.1, tl: 0.26 }, wlK: 0.85, pointeL: 0.2, cFace: 0xe6eaee }],
    // ----- 247 : loutre de mer (lac gelé) : brune, tête crème, coquillage sur le ventre
    "Loutrelin": ["loutreMer", { c: 0x5c4030, c2: 0x7a5a42, ventre: true, cTete: 0xeadcc0, cMuseau: 0xf3e8d2, cPattes: 0x4a3226, L: 1.35, H: 0.52, W: 0.62, jambe: 0.07, jl: 0.085, tete: 0.8, teteH: 0.95, museau: 0.6,
      oreilles: "aucune", cOreilles: 0x5c4030, queue: "aucune", cQueue: 0x4a3226, grosYeux: true, nez: 1.6 }],
    // ----- 248 : pika (pentes de roche, cols) : sable, énormes oreilles rondes, pas de queue
    "Pikarin": ["pikaBo", { c: 0xa88a66, c2: 0xe8d8b8, ventre: true, cTete: 0xb69772, cMuseau: 0xe8d8b8, cPattes: 0x8f7352, L: 0.6, H: 0.72, W: 0.76, jambe: 0.1, jl: 0.1, tete: 1.25, museau: 0.3,
      oreilles: "grandesRondes", cOreilles: 0x9a7c5a, queue: "aucune", grosYeux: true }],
    // ----- 249 : chat de Pallas (toundra, pentes) : gris, visage plat, queue annelée
    "Manulin": ["manulBo", { c: 0x9c9a92, c2: 0xdad6cc, ventre: true, cTete: 0xa5a39b, cMuseau: 0xe8e4da, cPattes: 0x8a8880, L: 0.85, H: 0.7, W: 0.85, jambe: 0.2, jl: 0.12, tete: 1.25, teteL: 1.2, teteP: 0.8, museau: 0.25,
      oreilles: "rondes", cOreilles: 0x8a8880, queue: "touffue", cQueue: 0x9c9a92, grosYeux: true }],
    // ----- 250 : vigogne (toundra, vallée) : fauve, long cou, jabot blanc
    "Vigognet": ["vigogneBo", { c: 0xc89a62, c2: 0xf6edda, ventre: true, cPattes: 0xd8b684, L: 0.95, H: 0.5, W: 0.42, jambe: 0.42, jl: 0.055, cou: 0.7, tete: 0.62, teteL: 0.85, teteP: 1.1, museau: 0.5,
      oreilles: "aucune", cOreilles: 0xc89a62, queue: "courte", cQueue: 0xc89a62, grosYeux: true, cBib: 0xfbf6e8, cMuseau: 0xf0e0c4 }],
    // ----- 251 : condor des Andes (cols, sommet) : petit duveteux gris au collier blanc
    "Condorin": ["oiseauA", { K: 0.95, c: 0xb4b0a8, c2: 0xcfcac2, cAiles: 0x8f8a82, cTete: 0xd8ccc0, bw: 0.5, bh: 0.5, bl: 0.65, tilt: 0.5, jambe: 0.15, hr: 0.33, grosYeux: true,
      bec: "crochu", cBec: 0xe8e2d4, cPattes: 0x8a8480, duvet: 0xcfcac2, nDuvet: 34, duvetL: 0.1, collier: 0xf8f6f0, queue: { n: 5, spread: 0.08, tl: 0.4 }, wlK: 1.0, pointeL: 0.3, ewK: 1.3 }],
    // ----- 252 : sterne arctique (lac gelé, sommet) : blanche, calotte noire, bec rouge
    "Sternelin": ["oiseauA", { K: 0.85, c: 0xf4f7f9, c2: 0xffffff, cAiles: 0xbdc9d4, cTete: 0xf4f7f9, cCap: 0x20242c, bw: 0.36, bh: 0.36, bl: 0.6, tilt: 0.15, jambe: 0.12, hr: 0.29, grosYeux: true,
      bec: "fin", cBec: 0xe8452a, cPattes: 0xe8452a, duvet: 0xf8fafc, nDuvet: 24, duvetL: 0.08, queue: { n: 3, spread: 0.09, tl: 0.38, fork: 0.8 }, wlK: 1.1, pointeL: 0.5 }],
    // ----- 253 : martre des pins (vallée des mélèzes) : brune, bavoir jaune
    "Martrelin": ["martreBo", { c: 0x6b4a32, c2: 0x8a6244, cTete: 0x6b4a32, cMuseau: 0xeadbbd, cPattes: 0x3d2a1e, L: 1.5, H: 0.4, W: 0.4, jambe: 0.16, jl: 0.07, tete: 0.85, teteL: 0.85, teteP: 1.05, museau: 1.6,
      oreilles: "aucune", cOreilles: 0x6b4a32, queue: "touffue", queueK: 1.5, cQueue: 0x3d2a1e, grosYeux: true }],
    // ----- 254 : chèvre des neiges (glacier, pentes) : blanche, petites cornes noires
    "Chevrinou": ["chevreNeiges", { c: 0xf7f6f2, c2: 0xe4ecf2, ventre: true, cTete: 0xf4f4f0, cMuseau: 0xf0f0ec, cPattes: 0xe9edf0, L: 0.75, H: 0.55, W: 0.5, jambe: 0.38, jl: 0.07, tete: 1.15, museau: 0.5,
      oreilles: "courtes", cOreilles: 0xf0f0ec, queue: "courte", cQueue: 0xf7f6f2, sabots: true, grosYeux: true, hornK: 0.5, beardK: 0.6 }],
    // ----- 255 : bruant des neiges (toundra, vallée) : blanc et brun, tout rond
    "Bruantin": ["oiseauA", { K: 0.8, c: 0xd9c4a4, c2: 0xffffff, cAiles: 0x7a5c3e, cTete: 0xf8f2e8, cCap: 0xd08a48, cCouv: 0xf4ece0, taches: { n: 12, col: 0x6b5036, r: 0.045 }, bw: 0.44, bh: 0.46, bl: 0.5, tilt: 0.3, jambe: 0.08, hr: 0.33, grosYeux: true,
      bec: "conique", cBec: 0xf0b830, cPattes: 0x3a3430, duvet: 0xfaf8f4, nDuvet: 24, duvetL: 0.08, queue: { n: 3, spread: 0.08, tl: 0.3, c2: 0x3a3028 }, wlK: 0.85, pointeL: 0.2 }],
  }, {
    "Macarino": [
      { K: 1.0, c: 0x20242e, cAiles: 0x1c2028, cTete: 0x20242e, cFace: 0xf4f4f2, becK: 1.3, cBec: 0xe8402a, cBecBase: 0xf2c43a, cRosace: 0xf6d24a, huppeDoree: true, cHuppe: 0xf2c24a, huppeK: 1.1, cPattes: 0xff7a1e,
        queue: { n: 5, spread: 0.08, tl: 0.34, c2: 0x20242e }, wlK: 0.95, pointeL: 0.3 },
    ],
    "Loutrelin": [
      { c: 0x4e3628, cTete: 0xf1e6cc, L: 1.5, cKelp: 0x4f8a48, cQueue: 0x3e2a1e },
      { c: 0x5a4a44, c2: 0x7d6a60, cTete: 0xf7f1e4, L: 1.6, cQueue: 0x4a3c36, cKelp: 0x3f7a58, cBonnet: 0xf4f1ea, cFrost: 0xbfe6f8 },
    ],
    "Pikarin": [
      { c: 0x9a7a58, cTete: 0xa88a66, cOreilles: 0x8a6c4c, cFoin: 0xd4b25a },
    ],
    "Manulin": [
      { c: 0x8d98a6, c2: 0xe2e6ec, cTete: 0x98a2ae, cMuseau: 0xf0f2f4, cPattes: 0x7a8490, cOreilles: 0x7a8490, cQueue: 0x8d98a6, cJoues: 0xf0f4f8, details: ["poilsHerisses"], cPoils: 0xcfe6f2, L: 0.95, W: 0.95 },
    ],
    "Vigognet": [
      { c: 0xd9a64e, c2: 0xfaf0d8, cPattes: 0xe6c488, cOreilles: 0xd9a64e, cQueue: 0xd9a64e, cou: 0.95, L: 1.05, jambe: 0.5, cLaine: 0xe8b860 },
    ],
    "Condorin": [
      { K: 1.2, c: 0x24262e, c2: 0x30323c, cAiles: 0x24262e, cTete: 0xd9a090, cCou: 0xd9a090, duvet: undefined, collier: 0xfaf8f2, cCouv: 0xf2f2f2, cBec: 0xece6d6, cPattes: 0x5a5658, wlK: 1.2, pointeL: 0.5, ewK: 1.7, cSec2: 0xeeeee8, nCouv: 4, cBarre: 0xf2f2f2,
        queue: { n: 5, spread: 0.07, tl: 0.5, c2: 0x30323c } },
    ],
    "Sternelin": [
      { K: 1.0, cAiles: 0xd2dce4, cPrim: 0x6dffb4, cLueur: 0x59d8ff, duvet: undefined, bl: 0.66, wlK: 1.3, pointeL: 0.8, queue: { n: 5, spread: 0.06, tl: 0.8, fork: 1.0, c2: 0x6dffb4, pointu: true } },
    ],
    "Martrelin": [
      { c: 0x5a3d28, c2: 0x7a5238, cTete: 0x5a3d28, L: 1.7, queueK: 1.5, cBib: 0xf5a83a, cAig2: 0xe8b838 },
    ],
    "Chevrinou": [
      { L: 1.0, H: 0.7, W: 0.6, jambe: 0.5, jl: 0.08, hornK: 0.9, beardK: 1.0, c2: 0xeaf0f4, cTete: 0xf1efe6 },
      { L: 1.1, H: 0.78, W: 0.66, jambe: 0.55, hornK: 1.15, beardK: 1.3, cBarbe: 0xe6f2f8, cBoutCorne: 0x6a8ab0, cFrost: 0xbfe6f8, tete: 1.05 },
    ],
    "Bruantin": [
      { K: 0.95, c: 0xf2e4cc, cAiles: 0x2a2a30, cPrim: 0x2a2a30, cCouv: 0xffffff, cCap: 0xe8b44a, taches: undefined, duvet: undefined, wlK: 1.05, pointeL: 0.4, queue: { n: 5, spread: 0.07, tl: 0.42, c2: 0x25252b } },
    ],
  });
})();
