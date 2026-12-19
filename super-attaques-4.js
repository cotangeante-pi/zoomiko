// super-attaques-4.js : les 8 dernières SUPER ATTAQUES D'ARÈNE (Codeur 295) : les familles à deux éléments, restées sur la super par élément.
// Chargé APRÈS super-attaques-1.js, -2.js et -3.js (il réutilise leurs gabarits : ruee, nova, salve, rayon, chaine, embuscade, suivi, bondir). Aucun gabarit nouveau.
// Même principe : S(petiteForme, nom, gabarit, réglages, quand, portéeIA). Puissance et taille selon le stade : voir SUPERS.echelle (super-attaques-1.js).
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter) { console.error("super-attaques-4 : super-attaques-1.js doit être chargé avant"); return; }
  if (W.SUPERS.v4) return;
  W.SUPERS.v4 = true;
  // Codeur 327 : si super-attaques-3.js n'a pas pu se charger (réseau coupé), ses gabarits (chaine, embuscade, bondir) manquent : repli propre sur un gabarit de -1, sans message
  const REPLI = { chaine: "salve", embuscade: "ruee", bondir: "ruee" };
  const S = function (petite, nom, gab, params, quand, pt) {
    const ok = W.SUPERS.DEF[gab] || (W.SUPERS.ALIAS && W.SUPERS.ALIAS[gab]);
    return W.SUPERS.ajouter(petite, nom, ok ? gab : (REPLI[gab] || "nova"), ok ? params : { c: params && params.c, c2: params && params.c2 }, quand, pt);
  };

  // Narvalgel (narval) : charge de corne de glace, une traînée de givre qui ralentit, un éclat de froid à l'arrivée
  S("Narvalgel", "Charge de corne de glace", "ruee", { c: 0x9fd8ff, c2: 0xeaf8ff, m: 1.9, traine: "zone", zr: 1.3, zm: 0.12, zl: 1.2, fin: { r: 4.6, m: 0.8, push: 8, lent: 1.2, vagues: 1 } });
  // Dromafeu (dromadaire) : vague de chaleur des dunes, trois ondes chaudes qui roulent comme l'air au-dessus du sable
  S("Dromafeu", "Vague de chaleur des dunes", "nova", { c: 0xf2a03a, c2: 0xfff0c0, r: 7, m: 1.5, push: 6, lent: 1.0, vagues: 3, par: 18 });
  // Perrovert (perroquet) : éventail de plumes colorées qui volent en tournoyant
  S("Perrovert", "Plumes de toutes les couleurs", "salve", { c: 0x4fcf5a, c2: 0xffd23a, n: 7, ang: 1.5, m: 0.62, vit: 13, dur: 0.95, forme: "feuille", s: 1.2, push: 1 });
  // Cocrabe (crabe) : de grosses pinces qui attrapent de loin et ramènent l'ennemi vers soi
  S("Cocrabe", "Pinces qui ramènent", "rayon", { c: 0x7a8aa0, c2: 0xe8d8c0, len: 8.5, w: 1.7, dur: 1.1, m: 0.3, ti: 0.15, tire: 6, push: 1 }, "cible", 8.5);
  // Torpillard (raie torpille) : la décharge saute d'un ennemi à l'autre
  S("Torpillard", "Décharge de la raie", "chaine", { c: 0xfff27a, c2: 0xb8e6ff, n: 3, portee: 10, saut: 6.5, m: 0.68, stun: 0.5 }, "cible", 10);
  // Harfangel (harfang des neiges) : vol silencieux et discret, puis une piqué douce sur l'ennemi le plus proche
  S("Harfangel", "Vol silencieux", "embuscade", { c: 0xffffff, c2: 0xcfe8ff, dur: 1.9, vit: 1.4, atk: 1.2, m: 2.1 }, "cible", 9);
  // Fourmilin (fourmilier) : une colonne de petites fourmis qui portent des graines et suivent l'ennemi
  S("Fourmilin", "Colonne de fourmis porteuses", "suivi", { c: 0x5a3a24, c2: 0x9be06a, n: 7, m: 0.5, vit: 6.5, dur: 5.5, s: 0.5, forme: "bille", lent: 0.6 });
  // Milabrase (milan) : piqué plané sur l'ennemi, des braises tombent sur place
  S("Milabrase", "Piqué de braise", "bondir", { c: 0xff7a2a, c2: 0xffe0a0, d: 10, haut: 4.6, dur: 0.7, r: 3.2, m: 1.7, push: 5, sur: true, zone: { dur: 2.6, ti: 0.5, m: 0.12, lent: 0, rr: 0.9 } }, "ruee", 10.5);
})();

// Codeur 388 : les 10 familles du monde 2 « Les îles Soleil » (créatures de CREATURES_MONDE2, creatures.js) : une super chacune, avec les gabarits ci-dessus. Sans effet tant que ces créatures ne sont pas dans le jeu.
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter || W.SUPERS.v4iles) return;
  W.SUPERS.v4iles = true;
  const REPLI = { chaine: "salve", embuscade: "ruee", bondir: "ruee" };
  const S = function (petite, nom, gab, params, quand, pt) {
    const ok = W.SUPERS.DEF[gab] || (W.SUPERS.ALIAS && W.SUPERS.ALIAS[gab]);
    return W.SUPERS.ajouter(petite, nom, ok ? gab : (REPLI[gab] || "nova"), ok ? params : { c: params && params.c, c2: params && params.c2 }, quand, pt);
  };
  // Bécorin (poisson-perroquet) : des éclats de corail et de sable fin qui jaillissent en éventail
  S("Bécorin", "Éclats de corail", "salve", { c: 0xf08ab0, c2: 0xfff0d8, n: 6, ang: 1.2, m: 0.6, vit: 12, dur: 0.9, forme: "bille", s: 0.9, push: 1 });
  // Mantinelle (raie manta) : un grand vol sous l'eau, deux ondes douces qui poussent
  S("Mantinelle", "Grand vol de la manta", "nova", { c: 0x6a8ac8, c2: 0xe8eef8, r: 6.5, m: 1.5, push: 6, lent: 0.8, vagues: 2, par: 16 });
  // Toucanet (toucan) : charge de gros bec coloré, éclat d'arc-en-ciel à l'arrivée
  S("Toucanet", "Charge du gros bec", "ruee", { c: 0xf2a02a, c2: 0xfff0b0, m: 1.7, fin: { r: 4.2, m: 0.6, push: 6, lent: 0.8, vagues: 1 } });
  // Azurpied (fou à pieds bleus) : piqué tête la première, des éclaboussures qui ralentissent
  S("Azurpied", "Plongeon de l'oiseau fou", "bondir", { c: 0x2f9be8, c2: 0xeaf6ff, d: 10, haut: 4.6, dur: 0.7, r: 3.2, m: 1.7, push: 5, sur: true, zone: { dur: 2.4, ti: 0.5, m: 0.1, lent: 0.5, rr: 0.9 } }, "ruee", 10.5);
  // Arapiou (ara) : une pluie de plumes de toutes les couleurs, en éventail
  S("Arapiou", "Pluie de plumes d'ara", "salve", { c: 0xd83a2a, c2: 0xf8c820, n: 7, ang: 1.5, m: 0.62, vit: 13, dur: 0.95, forme: "feuille", s: 1.2, push: 1 });
  // Iguanelle (iguane marin) : un gros éternuement de sel autour de lui
  S("Iguanelle", "Grand éternuement de sel", "nova", { c: 0xf4f1ea, c2: 0xb8c4d8, r: 5, m: 1.3, push: 5, lent: 1.0, vagues: 1, par: 22 });
  // Pincocot (crabe de cocotier) : des noix de coco qui roulent derrière l'ennemi
  S("Pincocot", "Noix de coco qui roulent", "suivi", { c: 0x7a5232, c2: 0xe0c898, n: 3, m: 0.7, vit: 6, dur: 4.5, s: 0.7, forme: "bille", lent: 0.4 });
  // Lavertin (lézard des laves) : un sprint sur la roche chaude, une traînée tiède
  S("Lavertin", "Sprint sur la roche chaude", "ruee", { c: 0xf06a3a, c2: 0xffe0a0, m: 1.6, traine: "zone", zr: 1.2, zm: 0.1, zl: 0.8, fin: { r: 3.6, m: 0.5, push: 5, lent: 0.6, vagues: 1 } });
  // Vasiot (poisson sauteur) : un grand saut qui éclabousse de vase
  S("Vasiot", "Grand saut dans la vase", "bondir", { c: 0x8a6a40, c2: 0xd8c898, d: 8, haut: 3.2, dur: 0.6, r: 3.4, m: 1.5, push: 4, sur: true, zone: { dur: 2.6, ti: 0.5, m: 0.1, lent: 0.6, rr: 1.2 } }, "ruee", 9);
  // Singelet (singe-araignée) : sa longue queue attrape de loin et ramène l'ennemi
  S("Singelet", "Queue qui attrape", "rayon", { c: 0x6a8a3a, c2: 0xe8d8b8, len: 8, w: 1.5, dur: 1.0, m: 0.3, ti: 0.15, tire: 5, push: 1 }, "cible", 8);
})();

// Codeur 396 : les 10 familles du monde 3 « Les Cimes Boréales » (créatures de CREATURES_MONDE3, creatures.js) : une super chacune, avec les gabarits ci-dessus. Sans effet tant que ces créatures ne sont pas dans le jeu.
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter || W.SUPERS.v4boreal) return;
  W.SUPERS.v4boreal = true;
  const REPLI = { chaine: "salve", embuscade: "ruee", bondir: "ruee" };
  const S = function (petite, nom, gab, params, quand, pt) {
    const ok = W.SUPERS.DEF[gab] || (W.SUPERS.ALIAS && W.SUPERS.ALIAS[gab]);
    return W.SUPERS.ajouter(petite, nom, ok ? gab : (REPLI[gab] || "nova"), ok ? params : { c: params && params.c, c2: params && params.c2 }, quand, pt);
  };
  // Macarino (macareux) : une rafale de petits poissons argentés lancés en éventail
  S("Macarino", "Rafale de petits poissons", "salve", { c: 0xa8d8f0, c2: 0xffffff, n: 6, ang: 1.2, m: 0.6, vit: 12, dur: 0.9, forme: "bille", s: 0.8, push: 1 });
  // Loutrelin (loutre de mer) : des cailloux et des coquillages qui roulent derrière l'ennemi
  S("Loutrelin", "Cailloux et coquillages", "suivi", { c: 0x8a8f98, c2: 0xf3d4c8, n: 3, m: 0.7, vit: 6, dur: 4.5, s: 0.7, forme: "bille", lent: 0.4 });
  // Pikarin (pika) : le tas de foin s'écroule tout autour de lui
  S("Pikarin", "Tas de foin qui s'écroule", "nova", { c: 0xd4b25a, c2: 0x9a8a6a, r: 5, m: 1.3, push: 5, lent: 0.8, vagues: 1, par: 20 });
  // Manulin (chat de Pallas) : sa fourrure épaisse se secoue, deux ondes de flocons
  S("Manulin", "Secousse de fourrure givrée", "nova", { c: 0xcfe6f2, c2: 0xffffff, r: 6.5, m: 1.4, push: 5, lent: 1.2, vagues: 2, par: 18 });
  // Vigognet (vigogne) : un sprint sur le haut plateau, une traînée de poussière
  S("Vigognet", "Sprint du haut plateau", "ruee", { c: 0xe0b878, c2: 0xfaf0d8, m: 1.7, traine: "zone", zr: 1.1, zm: 0.1, zl: 0.8, fin: { r: 3.6, m: 0.5, push: 5, lent: 0.6, vagues: 1 } });
  // Condorin (condor) : un grand plané sur l'ennemi, un coup de vent à l'arrivée
  S("Condorin", "Grand plané du condor", "bondir", { c: 0xe8e4da, c2: 0x4a4c58, d: 11, haut: 5, dur: 0.8, r: 3.4, m: 1.8, push: 6, sur: true, zone: { dur: 2.2, ti: 0.5, m: 0.1, lent: 0.5, rr: 1.0 } }, "ruee", 11);
  // Sternelin (sterne arctique) : l'éclair vert des aurores saute d'un ennemi à l'autre
  S("Sternelin", "Éclair des aurores", "chaine", { c: 0x6dffb4, c2: 0xb8e6ff, n: 3, portee: 10, saut: 6.5, m: 0.68, stun: 0.5 }, "cible", 10);
  // Martrelin (martre) : des sauts de branche en branche, puis une retombée douce sur l'ennemi
  S("Martrelin", "Sauts de branche en branche", "embuscade", { c: 0x6aa84a, c2: 0xe0b040, dur: 1.7, vit: 1.4, atk: 1.2, m: 2.0 }, "cible", 9);
  // Chevrinou (chèvre des neiges) : un grand saut de falaise, du givre qui ralentit à l'arrivée
  S("Chevrinou", "Saut de falaise gelée", "bondir", { c: 0xbfe6f8, c2: 0xffffff, d: 9, haut: 4.2, dur: 0.7, r: 3.4, m: 1.6, push: 5, sur: true, zone: { dur: 2.4, ti: 0.5, m: 0.1, lent: 0.8, rr: 1.0 } }, "ruee", 9.5);
  // Bruantin (bruant des neiges) : un envol dans un tourbillon de flocons
  S("Bruantin", "Tourbillon de flocons", "salve", { c: 0xffffff, c2: 0xcfe8ff, n: 8, ang: 1.6, m: 0.5, vit: 11, dur: 1.0, forme: "bille", s: 0.7, push: 1 });
})();

// =====================================================================================================
// Codeur 372 : les attaques ULTIMES en mettent plein les yeux (effets VISUELS seulement : ni dégâts, ni équilibre).
// Toutes les ultimes d'arène passent par window.SUPER_ATTAQUES[famille] : on enveloppe chacune ici (ce fichier est chargé en dernier).
//   1. ANTICIPATION (0,24 s avant le coup) : un halo au sol, une colonne de lumière qui monte, un anneau qui se resserre, des étincelles qui convergent vers la créature (couleurs de la famille).
//   2. IMPACT : une onde de choc double, une colonne de lumière, des rayons au sol, une gerbe d'étincelles, un léger tremblement de caméra, un flash doux (jamais de clignotement : une seule montée-descente de 0,3 s, 22 % au plus),
//      et un petit ralenti de 0,12 s quand c'est l'ultime du joueur.
//   « Réduire les mouvements » (ou SENSATION coupée) : pas de tremblement, pas de flash, pas de ralenti, moitié moins d'étincelles. Simulations (M.sim) : rien du tout (ni attente, ni objets).
// Réserve faite une fois par scène (2 colonnes, 2 anneaux, 2 halos, 24 étincelles) ; géométries partagées ; rien n'est créé pendant le jeu.
// Mesures et captures : BUGS.md, section « Codeur 372 ».
// =====================================================================================================
(function () {
  "use strict";
  const W = window;
  if (W.SUPERS.fx372) return;
  const CH = 0.24;   // durée de l'anticipation (s)
  let P = null, G = null, flashEl = null;
  const reduit = () => { try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; if (W.SENSATION && W.SENSATION.actif === false) return true; } catch (e) { return true; } return false; };
  const cl = (x, a, b) => x < a ? a : x > b ? b : x;
  function geos() {
    if (G) return G;
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true); cyl.translate(0, 0.5, 0);
    G = { cyl, anneau: new THREE.RingGeometry(0.86, 1, 40), disque: new THREE.CircleGeometry(1, 32), etincelle: new THREE.OctahedronGeometry(0.16, 0) };
    for (const k in G) G[k].userData.partage = true;
    return G;
  }
  function mat(op, add) { return new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); }   // normal : garde la couleur de l'élément sur fond clair ; additif seulement pour les étincelles
  function init(M) {
    const g = geos(), sc = M.sc;
    P = { sc, cols: [], anneaux: [], halos: [], etin: [], fx: [] };
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(g.cyl, mat(0)); m.visible = false; sc.add(m); P.cols.push({ m, act: false, t: 0, dur: 1, x: 0, z: 0, r0: 1, r1: 1, h0: 0, h1: 1, suit: null, op: 0.6, mode: 0 }); }
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(g.anneau, mat(0)); m.rotation.x = -Math.PI / 2; m.visible = false; sc.add(m); P.anneaux.push({ m, act: false, t: 0, dur: 1, x: 0, z: 0, r0: 1, r1: 1, suit: null }); }
    for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(g.disque, mat(0)); m.rotation.x = -Math.PI / 2; m.visible = false; sc.add(m); P.halos.push({ m, act: false, t: 0, dur: 1, x: 0, z: 0, r0: 1, r1: 1, suit: null, op: 0.5 }); }
    for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(g.etincelle, mat(0, true)); m.visible = false; sc.add(m); P.etin.push({ m, act: false, t: 0, dur: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gr: 0, in: null, ax: 0, az: 0, r: 0, s: 1 }); }
  }
  const libre = (a) => { for (let i = 0; i < a.length; i++) if (!a[i].act) return a[i]; return null; };
  function colonne(x, z, r0, r1, h0, h1, dur, c, op, suit) {
    const o = libre(P.cols); if (!o) return;
    o.act = true; o.t = 0; o.dur = dur; o.x = x; o.z = z; o.r0 = r0; o.r1 = r1; o.h0 = h0; o.h1 = h1; o.op = op; o.suit = suit || null; o.m.material.color.setHex(c); o.m.visible = true;
  }
  function anneauFlat(x, z, r0, r1, dur, c, suit) {
    const o = libre(P.anneaux); if (!o) return;
    o.act = true; o.t = 0; o.dur = dur; o.x = x; o.z = z; o.r0 = r0; o.r1 = r1; o.suit = suit || null; o.m.material.color.setHex(c); o.m.visible = true;
  }
  function halo(x, z, r0, r1, dur, c, op, suit) {
    const o = libre(P.halos); if (!o) return;
    o.act = true; o.t = 0; o.dur = dur; o.x = x; o.z = z; o.r0 = r0; o.r1 = r1; o.op = op; o.suit = suit || null; o.m.material.color.setHex(c); o.m.visible = true;
  }
  function etincelle(x, y, z, vx, vy, vz, gr, dur, c, s, vers) {
    const o = libre(P.etin); if (!o) return;
    o.act = true; o.t = 0; o.dur = dur; o.x = x; o.y = y; o.z = z; o.vx = vx; o.vy = vy; o.vz = vz; o.gr = gr; o.in = vers || null; o.s = s; o.m.material.color.setHex(c); o.m.visible = true; o.m.scale.setScalar(s); o.m.position.set(x, y, z); return o;
  }
  function majFx(dt) {
    for (const o of P.cols) if (o.act) {
      o.t += dt; const k = o.t / o.dur; if (k >= 1) { o.act = false; o.m.visible = false; continue; }
      if (o.suit) { o.x = o.suit.x; o.z = o.suit.z; }
      const e = k * k * (3 - 2 * k), r = o.r0 + (o.r1 - o.r0) * e, h = o.h0 + (o.h1 - o.h0) * Math.sqrt(k);
      o.m.position.set(o.x, 0.05, o.z); o.m.scale.set(r, Math.max(0.01, h), r);
      o.m.material.opacity = o.op * (o.mode ? 1 : Math.min(1, k * 3) * (k > 0.8 ? (1 - k) / 0.2 : 1)); o.m.rotation.y += dt * 2;
    }
    for (const o of P.anneaux) if (o.act) {
      o.t += dt; const k = o.t / o.dur; if (k >= 1) { o.act = false; o.m.visible = false; continue; }
      if (o.suit) { o.x = o.suit.x; o.z = o.suit.z; }
      const r = o.r0 + (o.r1 - o.r0) * k * (2 - k); o.m.position.set(o.x, 0.14, o.z); o.m.scale.set(r, r, 1); o.m.material.opacity = 0.9 * Math.min(1, k * 4) * (1 - k * 0.5);
    }
    for (const o of P.halos) if (o.act) {
      o.t += dt; const k = o.t / o.dur; if (k >= 1) { o.act = false; o.m.visible = false; continue; }
      if (o.suit) { o.x = o.suit.x; o.z = o.suit.z; }
      const r = o.r0 + (o.r1 - o.r0) * k; o.m.position.set(o.x, 0.12, o.z); o.m.scale.set(r, r, 1); o.m.material.opacity = o.op * Math.sin(Math.PI * Math.min(1, k * 0.95 + 0.03));
    }
    for (const o of P.etin) if (o.act) {
      o.t += dt; const k = o.t / o.dur; if (k >= 1) { o.act = false; o.m.visible = false; continue; }
      if (o.in) {   // converge vers la créature en spirale
        const f = o.in, a = o.ax + k * 3.5, r = o.r * (1 - k * k);
        o.m.position.set(f.x + Math.cos(a) * r, 0.3 + k * (0.6 + f.h * 0.4), f.z + Math.sin(a) * r);
      } else { o.vy -= o.gr * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < 0.1) { o.y = 0.1; o.vy = 0; } o.m.position.set(o.x, o.y, o.z); }
      o.m.rotation.y += dt * 8; o.m.material.opacity = Math.min(1, k * 6) * (1 - k * k);
    }
  }
  function flashDoux(c, op) {   // un voile de couleur, une montée-descente de 0,3 s (jamais plus de 22 % d'opacité)
    try {
      const ui = document.getElementById("ar-ui"); if (!ui) return;
      if (!flashEl || !flashEl.isConnected) {
        flashEl = document.createElement("div"); flashEl.setAttribute("aria-hidden", "true");
        flashEl.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:0;";
        ui.insertBefore(flashEl, ui.firstChild);
      }
      const h = "#" + ("000000" + c.toString(16)).slice(-6);
      flashEl.style.background = "radial-gradient(circle at 50% 55%, #ffffff 0%, " + h + " 45%, rgba(255,255,255,0) 80%)";
      flashEl.style.transition = "none"; flashEl.style.opacity = "0"; void flashEl.offsetWidth;
      flashEl.style.transition = "opacity .1s ease-out"; flashEl.style.opacity = String(op);
      const el = flashEl; setTimeout(() => { el.style.transition = "opacity .22s ease-in"; el.style.opacity = "0"; }, 110);
    } catch (e) { /* rien */ }
  }
  function centre(def, f, v) {   // où tombe le coup : sur soi pour les effets centrés sur la créature, sinon vers la cible (au plus 8 m)
    const p = def.p || {}, soi = p.ou === "soi" || def.g === "nova" || def.g === "orbite" || def.g === "cri" || def.g === "voile";
    if (soi || !v) return [f.x, f.z, true];
    let x = v.px !== undefined ? v.px : f.x + (v.dx || 0) * 5, z = v.pz !== undefined ? v.pz : f.z + (v.dz || 0) * 5;
    const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz);
    if (d > 8) { x = f.x + dx / d * 8; z = f.z + dz / d * 8; }
    return [x, z, false];
  }
  function anticipation(M, f, c, c2, red) {
    const r = f.r || 1, n = red ? 5 : 10;
    halo(f.x, f.z, r * 1.2, r * 3.4, CH + 0.1, c, 0.55, f);
    colonne(f.x, f.z, r * 1.5, r * 0.55, 0.3, 4 + (f.h || 2) * 1.2, CH + 0.05, c2, 0.5, f);
    anneauFlat(f.x, f.z, r * 5.5, r * 1.1, CH, c2, f);
    for (let i = 0; i < n; i++) { const o = etincelle(f.x, 0.3, f.z, 0, 0, 0, 0, CH + 0.02, i % 2 ? c : c2, 1.1, f); if (o) { o.r = r * (3.5 + Math.random() * 2); o.ax = Math.random() * 6.283; } }
  }
  function impactFx(M, f, def, v, c, c2, red) {
    const A = W.ARENE.api, C = centre(def, f, v), x = C[0], z = C[1], st = (W.SUPERS.echelle ? W.SUPERS.echelle(f).stade : 1);
    const R = 5 + st * 0.6;
    A.anneau(x, z, R, c, 0.55, 0.5); A.plan(0.07, () => { if (A.M === M) A.anneau(x, z, R * 0.7, c2, 0.5, 0.4); });
    anneauFlat(x, z, 0.6, R * 1.15, 0.5, 0xffffff);
    colonne(x, z, 1.7, 0.7, 0.5, 9 + st, 0.42, c2, 0.5, null);
    halo(x, z, 1, R * 0.8, 0.45, c, 0.5, null);
    const nb = red ? 2 : 5, a0 = Math.random() * 6.283;
    for (let i = 0; i < nb; i++) { const a = a0 + i * 6.283 / nb; A.eclair(x, z, x + Math.cos(a) * 3.6, z + Math.sin(a) * 3.6, i % 2 ? c2 : c); }
    const ne = red ? 6 : 14;
    for (let i = 0; i < ne; i++) { const a = Math.random() * 6.283, s = 4 + Math.random() * 4; etincelle(x, 0.5, z, Math.cos(a) * s, 3 + Math.random() * 4, Math.sin(a) * s, 11, 0.55 + Math.random() * 0.25, i % 2 ? c : c2, 1 + Math.random() * 0.8, null); }
    A.particules(x, z, c, red ? 6 : 12, 7, 4, 1.4); A.particules(x, z, c2, red ? 3 : 7, 5, 5, 1.2);
    if (!red) {
      M.secousse = Math.max(M.secousse || 0, 0.3 + 0.04 * st);
      flashDoux(c2, 0.2);
      if (f.humain && !M.sim) M.lentT = Math.max(M.lentT || 0, 0.12);   // petit ralenti de l'ultime du joueur (comme l'esquive parfaite)
    }
  }
  function envelopper(nom, orig) {
    if (orig.__u372) return orig;
    const w = function (api, f, v) {
      const M = api && api.M;
      if (!M || M.sim || typeof THREE === "undefined" || !M.sc || !W.SUPERS.TAB[nom]) return orig(api, f, v);
      try {
        if (!P || P.sc !== M.sc) init(M);
        const def = W.SUPERS.TAB[nom], c = def.p.c, c2 = def.p.c2, red = reduit();
        anticipation(M, f, c, c2, red);
        f.atkT = CH + 0.45; f.atkFait = true; f.cd = Math.max(f.cd, CH + 0.5); f.sqT = 0; f.revele = 1.5;
        api.plan(CH, () => {
          try {
            if (api.M !== M || f.ko || M.phase === "fin") return;
            const sl = M.slots && M.slots[f.equipe]; if (sl && sl.relais && sl.relais[0] && sl.relais[0] !== f) return;   // changée de créature pendant la charge
            orig(api, f, v); impactFx(M, f, def, v, c, c2, red);
          } catch (e) { console.error(e); }
        });
        return true;
      } catch (e) { console.error(e); return orig(api, f, v); }
    };
    w.__u372 = true; return w;
  }
  for (const k of Object.keys(W.SUPER_ATTAQUES)) if (typeof W.SUPER_ATTAQUES[k] === "function") W.SUPER_ATTAQUES[k] = envelopper(k, W.SUPER_ATTAQUES[k]);
  const maj0 = W.SUPERS_MAJ;
  W.SUPERS_MAJ = function (M, dt) { maj0(M, dt); if (P && P.sc === M.sc) majFx(dt); };
  W.SUPERS.fx372 = { etat: () => P, flash: flashDoux };
})();
