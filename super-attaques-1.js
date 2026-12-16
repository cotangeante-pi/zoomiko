// super-attaques-1.js : SUPER ATTAQUES D'ARÈNE propres à chaque famille, éléments FEU, EAU et PLANTE (Codeur 269, phase E).
// Chargé juste après arene.js. Chaque famille (clé = nom de la PETITE FORME, formeDeBase) a UNE super : un nom doux, un gabarit d'effet et ses réglages.
// La puissance grandit avec le stade (stade 4 = environ 1,3 x plus fort et 1,24 x plus large que le stade 1), les Majestueux sont un peu plus grands.
// Une famille sans entrée garde la super par élément de arene.js (onde / nova / éclair / charge).
//
// ===================== COMMENT AJOUTER UNE SUPER (marche à suivre, 3 lignes) =====================
//   1. Ouvrir une ligne dans la table (en bas de ce fichier, ou dans super-attaques-2.js / -3.js chargé APRÈS celui-ci) :
//        SUPERS.ajouter("PetiteForme", "Nom doux de la super", "gabarit", { c: SUPERS.K.BLEU, c2: SUPERS.K.ECUME, ...réglages... }, "quand", portéeIA);
//   2. gabarit = nova | zone | salve | rebond | ruee | rayon | pluie | orbite | piege | suivi
//                (alias de zone : soin, brume, tourbillon, aura, mare ; alias d'orbite : bouclier) ; les réglages manquants viennent de SUPERS.DEF[gabarit].
//   3. quand (facultatif, lu par l'IA de l'arène via window.SUPER_QUAND) : "cible" (un ennemi à portée), "groupe" (2 ennemis ou plus proches l'un de l'autre),
//        "soin" (un allié sous 55 % de vie tout près), "defense" (un ennemi collé à moi ou ma vie basse), "piege" (ennemi à 3-11 m), "ruee" (ennemi à 2,8-8 m).
//        portéeIA = distance maximale (m) de l'ennemi visé. Sans quand : celui du gabarit.
// Réglages par gabarit (SUPERS.DEF) : voir plus bas ; c / c2 = couleurs (SUPERS.K en a une vingtaine) ; m = dégâts (x le coup de base, avant le stade) ;
// tout est en mètres et en secondes ; les nombres d'objets (n) augmentent d'un à partir du stade 3.
// Rien n'est créé pendant le jeu : des réserves (pools) d'objets sont faites une seule fois au début du match (36 objets, 14 zones, 4 rayons)
// et l'effet n'alloue plus rien à chaque image ; les particules et anneaux viennent de arene.js (ARENE.api).
// Branchements dans arene.js (petits) : window.SUPERS_MAJ(M, dt) chaque image ; window.SUPER_QUAND[famille](api, f, e, ux, uz, d, dt) pour l'IA ; window.SUPER_NOMS[famille] pour le message.
(function () {
  "use strict";
  const W = window;
  W.SUPER_ATTAQUES = W.SUPER_ATTAQUES || {};
  W.SUPER_QUAND = W.SUPER_QUAND || {};
  W.SUPER_NOMS = W.SUPER_NOMS || {};
  if (W.SUPERS && W.SUPERS.ajouter) return;   // déjà chargé

  const K = {   // palette (les couleurs des éléments sont reprises, avec des nuances)
    ROUGE: 0xe0603a, BRAISE: 0xff7a2a, OR: 0xffc83a, JAUNE: 0xffe36a, CREME: 0xfff4d6, CENDRE: 0xbfae9e, ROSE: 0xff8fb8, ORANGE: 0xf2a03a, BRUN: 0x9a7448,
    BLEU: 0x3a86d8, CIEL: 0x9fd8ff, ECUME: 0xeaf8ff, TURQ: 0x3ac7c0, NUIT: 0x2a5ab8, ENCRE: 0x35307a, PERLE: 0xf3e6ff, LOTUS: 0xff9ccf, CORAIL: 0xff8a70,
    VERT: 0x4fae46, PRE: 0xa7e07a, MOUSSE: 0x6fae4a, VIOLET: 0x9a7ad8, LAVE: 0xff6a3a,
  };

  // ---------- réglages par défaut de chaque gabarit ----------
  const DEF = {
    nova:   { ou: "soi", r: 6, m: 1.7, push: 7, lent: 0, heal: 0, par: 16, vagues: 0, c: K.BLEU, c2: 0xffffff },
    zone:   { ou: "cible", d: 4, r: 3.4, dur: 3.8, ti: 0.5, m: 0.28, lent: 0, heal: 0, attire: 0, repousse: 0, suit: false, fin: 0, inv: 0, c: K.BLEU, c2: 0xffffff },
    salve:  { n: 5, ang: 0.9, m: 0.8, vit: 16, rayon: 0.8, dur: 0.75, s: 1.1, forme: "bille", push: 0, lent: 0, pierce: false, rebonds: 0, delai: 0, c: K.BLEU, c2: 0xffffff },
    rebond: { n: 1, ang: 0, m: 0.7, vit: 12, rayon: 1.0, dur: 2.6, s: 1.7, forme: "bille", push: 1.5, lent: 0, pierce: true, rebonds: 4, delai: 0, c: K.BLEU, c2: 0xffffff },
    ruee:   { m: 1.9, traine: null, zr: 1.3, zm: 0.2, zl: 0, fin: null, c: K.BLEU, c2: 0xffffff },
    rayon:  { len: 9, w: 1.0, dur: 1.3, balaie: 0, m: 0.22, ti: 0.15, lent: 0, tire: 0, push: 0, c: K.BLEU, c2: 0xffffff },
    pluie:  { ou: "cible", n: 7, r: 1.7, etal: 4, delai: 0.13, avert: 0.4, m: 0.55, lent: 0, c: K.BLEU, c2: 0xffffff },
    orbite: { n: 3, r: 2.4, dur: 4, m: 0.45, vang: 3.6, inv: 0, forme: "bille", s: 1.3, lent: 0, push: 3, c: K.BLEU, c2: 0xffffff },
    piege:  { n: 4, etal: 3.2, m: 1.1, r: 1.8, dur: 7, lent: 1.5, arme: 0.5, forme: "gemme", s: 1.5, c: K.BLEU, c2: 0xffffff },
    suivi:  { n: 4, m: 0.75, vit: 8, dur: 5, forme: "bille", s: 0.9, lent: 0, r: 0.9, arme: 0.4, c: K.BLEU, c2: 0xffffff },
  };
  const ALIAS = {   // alias : (gabarit de base, réglages en plus, « quand » par défaut)
    soin:       ["zone",   { ou: "soi", r: 4.4, dur: 4.2, heal: 0.03, m: 0, lent: 0.7 }, "soin"],
    brume:      ["zone",   { ou: "cible", m: 0.2, lent: 1.4 }, "groupe"],
    tourbillon: ["zone",   { ou: "cible", m: 0.25, attire: 3.2, dur: 3.2 }, "groupe"],
    aura:       ["zone",   { ou: "soi", suit: true, repousse: 2.5, m: 0.26, r: 3.8, dur: 4, ti: 0.4 }, "defense"],
    mare:       ["zone",   { ou: "devant", d: 4.5, r: 4.2, lent: 1.4 }, "groupe"],
    bouclier:   ["orbite", { inv: 0.8 }, "defense"],
  };
  const QUAND = { nova: "groupe", zone: "groupe", salve: "cible", rebond: "cible", ruee: "ruee", rayon: "cible", pluie: "groupe", orbite: "defense", piege: "piege", suivi: "cible" };
  const PORTEE = { nova: 5, zone: 9, salve: 11, rebond: 10, ruee: 8, rayon: 9, pluie: 10, orbite: 4.5, piege: 11, suivi: 10 };

  let API = null;      // ARENE.api (arene.js)
  let P = null;        // les réserves d'objets du match en cours (refaites si la scène change)
  let G = null;        // géométries partagées (créées une fois)
  const TAB = {};      // petiteForme -> { nom, g, p, q, pt }

  function geos() {
    if (G) return G;
    G = {
      disque: new THREE.CircleGeometry(1, 28), anneau: new THREE.RingGeometry(0.9, 1, 36), arc: new THREE.RingGeometry(0.55, 0.68, 24, 1, 0, 2.2),
      bille: new THREE.SphereGeometry(0.3, 10, 8), gemme: new THREE.OctahedronGeometry(0.34, 0), pointe: new THREE.ConeGeometry(0.2, 0.7, 6), etoile: new THREE.TetrahedronGeometry(0.4, 0),
      boite: new THREE.BoxGeometry(1, 1, 1),
    };
    return G;
  }
  // formes des objets : géométrie + proportions (feuille = bille aplatie, bulle = bille translucide)
  const FORMES = { bille: ["bille", 1, 1, 1, 1], gemme: ["gemme", 1, 1, 1, 1], pointe: ["pointe", 1, 1, 1, 1], etoile: ["etoile", 1, 1, 1, 1], feuille: ["bille", 1.3, 0.3, 0.75, 1], bulle: ["bille", 1, 1, 1, 0.55] };

  // ---------- les réserves ----------
  function init(M) {
    const g = geos(), sc = M.sc;
    P = { sc, obj: [], zones: [], rayons: [], t: 0 };
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false });
      const mesh = new THREE.Mesh(g.bille, mat); mesh.visible = false; sc.add(mesh);
      P.obj.push({ act: false, mesh, mat, k: 0, f: null, x: 0, z: 0, vx: 0, vz: 0, t: 0, dur: 1, s: 1, sx: 1, sy: 1, sz: 1, op: 1, m: 0, r: 1, lent: 0, push: 0, reb: 0, pierce: false, trail: 0, cd: [0, 0, 0, 0, 0, 0], ang: 0, rad: 0, vang: 0, arme: 0, vit: 0, c: 0, c2: 0, burstR: 1 });
    }
    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group(); grp.visible = false;
      const mk = (geo, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; grp.add(m); return m; };
      const disc = mk(g.disque, 0.34), ring = mk(g.anneau, 0.95), arc = mk(g.arc, 0.95), arc2 = mk(g.arc, 0.9), edge = mk(g.anneau, 0.7); edge.scale.set(1.07, 1.07, 1); edge.material.color.setHex(0xffffff); edge.position.y = 0.01;   // Codeur 276 : disque plus plein et contour clair
      disc.position.y = 0; ring.position.y = 0.02; ring.scale.set(1.03, 1.03, 1); arc.position.y = 0.04; arc2.position.y = 0.04;
      sc.add(grp);
      P.zones.push({ act: false, grp, disc, ring, arc, arc2, edge, f: null, x: 0, z: 0, r: 3, t: 0, dur: 1, ti: 0.5, tt: 0, m: 0, lent: 0, heal: 0, attire: 0, repousse: 0, suit: false, fin: 0, rise: 0, c: 0, c2: 0 });
    }
    for (let i = 0; i < 4; i++) {
      const piv = new THREE.Group(); piv.visible = false;
      const m1 = new THREE.Mesh(g.boite, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
      const m2 = new THREE.Mesh(g.boite, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
      piv.add(m1, m2); sc.add(piv);
      P.rayons.push({ act: false, piv, m1, m2, f: null, a0: 0, sweep: 0, len: 8, w: 1, t: 0, dur: 1, ti: 0.15, tt: 0, m: 0.2, lent: 0, tire: 0, push: 0, c: 0, c2: 0, pt: 0 });
    }
  }

  // ---------- aides ----------
  const libreObj = () => { const a = P.obj; for (let i = 0; i < a.length; i++) if (!a[i].act) return a[i]; return null; };
  const libreZone = () => { const a = P.zones; for (let i = 0; i < a.length; i++) if (!a[i].act) return a[i]; return null; };
  const libreRayon = () => { const a = P.rayons; for (let i = 0; i < a.length; i++) if (!a[i].act) return a[i]; return null; };
  function touche(f, e, m) {   // un coup de super : comme blesser, mais sans remplir la jauge de super de celui qui frappe
    const s0 = f.super, d = API.blesser(f, e, m);
    f.super = Math.min(100, s0 + 2.5);   // Codeur 276 : un petit gain par coup (avant 0,5 : la jauge ne montait presque pas avec les éventails et rebonds)
    return d;
  }
  function dansArene(M, x, z) {   // ramène un point dans le terrain et hors des obstacles
    let k = 0;
    while (!M.carte.dedans(x, z, 1.2) && k++ < 14) { x *= 0.92; z *= 0.92; }
    const obs = M.carte.obstacles;
    for (let i = 0; i < obs.length; i++) { const o = obs[i], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), mini = o.r + 0.9; if (d < mini) { const q = d > 0.01 ? mini / d : 1; x = o.x + (d > 0.01 ? dx : 1) * q; z = o.z + (d > 0.01 ? dz : 0) * q; } }
    return [x, z];
  }
  function echelle(f) {   // puissance (p) et taille (t) selon le stade et le rang
    const c = typeof CREATURES_PAR_NOM !== "undefined" ? CREATURES_PAR_NOM[f.nom] : null;
    const stade = c ? c.stade || 1 : 1, maj = c && c.rang === "majestueux";
    return { p: (0.9 + 0.1 * stade) * (maj ? 1.1 : 1), t: (0.92 + 0.08 * stade) * (maj ? 1.1 : 1), bonus: stade >= 3 ? 1 : 0, stade };
  }
  function lieu(M, f, v, p, e) {   // où l'effet se pose : sur moi, devant moi ou sur la cible
    let x, z;
    if (p.ou === "soi") { x = f.x; z = f.z; }
    else if (p.ou === "devant") { x = f.x + v.dx * p.d * e.t; z = f.z + v.dz * p.d * e.t; }
    else { x = v.px !== undefined ? v.px : f.x + v.dx * 5; z = v.pz !== undefined ? v.pz : f.z + v.dz * 5; const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d > 11) { x = f.x + dx / d * 11; z = f.z + dz / d * 11; } }
    return dansArene(M, x, z);
  }

  // ---------- les zones ----------
  function zoneNouvelle(f, x, z, r, p, e) {   // p : dur, ti, m, lent, heal, attire, repousse, suit, fin, c, c2
    const Z = libreZone(); if (!Z) return null;
    Z.act = true; Z.f = f; Z.x = x; Z.z = z; Z.r = r; Z.t = 0; Z.dur = p.dur; Z.ti = p.ti || 0.5; Z.tt = Math.min(0.2, Z.ti);
    Z.m = (p.m || 0) * e.p; Z.lent = p.lent || 0; Z.heal = (p.heal || 0) * e.p; Z.attire = p.attire || 0; Z.repousse = p.repousse || 0; Z.suit = !!p.suit; Z.fin = (p.fin || 0) * e.p; Z.rise = 0;
    Z.c = p.c; Z.c2 = p.c2;
    Z.disc.material.color.setHex(p.c); Z.ring.material.color.setHex(p.c2); Z.arc.material.color.setHex(p.c2); Z.arc2.material.color.setHex(p.c);
    Z.grp.visible = true; Z.grp.position.set(x, 0.09, z); Z.grp.scale.set(r * 0.6, 1, r * 0.6);
    return Z;
  }
  function zoneFin(Z) {   // l'éclatement de fin d'une zone (pluie : l'impact)
    const f = Z.f;
    API.anneau(Z.x, Z.z, Z.r * 1.15, Z.c, 0.35); API.particules(Z.x, Z.z, Z.c, 9, 4, 3); API.particules(Z.x, Z.z, Z.c2, 5, 3, 4);
    const ens = API.ennemis(f);
    for (let i = 0; i < ens.length; i++) { const e = ens[i]; if (e.ko) continue; if (Math.hypot(e.x - Z.x, e.z - Z.z) <= Z.r + e.r * 0.6) { touche(f, e, Z.fin); if (Z.lent) API.ralentir(e, Z.lent); } }
  }
  function majZones(M, dt) {
    for (let i = 0; i < P.zones.length; i++) {
      const Z = P.zones[i]; if (!Z.act) continue;
      Z.t += dt; const f = Z.f;
      if (Z.t >= Z.dur || (Z.suit && f.ko)) { if (Z.fin > 0) zoneFin(Z); Z.act = false; Z.grp.visible = false; continue; }
      if (Z.suit) { Z.x = f.x; Z.z = f.z; Z.grp.position.x = f.x; Z.grp.position.z = f.z; }
      const reste = Z.dur - Z.t, a = Z.t < 0.2 ? Z.t / 0.2 : reste < 0.4 ? reste / 0.4 : 1;
      const k = Z.t < 0.25 ? 0.6 + 0.4 * (Z.t / 0.25) : 1;
      Z.grp.scale.set(Z.r * k, 1, Z.r * k);
      const pulse = 0.85 + 0.15 * Math.sin(Z.t * 6);
      Z.disc.material.opacity = 0.34 * a * pulse; Z.edge.material.opacity = 0.7 * a; Z.ring.material.opacity = 0.95 * a; Z.arc.material.opacity = 0.9 * a; Z.arc2.material.opacity = 0.7 * a;
      Z.arc.rotation.z = Z.t * 2.2; Z.arc2.rotation.z = -Z.t * 1.6 + 3.1; Z.arc2.scale.set(0.62, 0.62, 1);
      // forces continues
      if (Z.attire || Z.repousse) {
        const ens = API.ennemis(f);
        for (let j = 0; j < ens.length; j++) {
          const e = ens[j]; if (e.ko) continue; const dx = Z.x - e.x, dz = Z.z - e.z, d = Math.hypot(dx, dz); if (d > Z.r + e.r * 0.5 || d < 0.01) continue;
          if (Z.attire && d > 0.9) API.pousser(e, dx / d, dz / d, Z.attire * 9 * dt);
          if (Z.repousse) API.pousser(e, -dx / d, -dz / d, Z.repousse * 9 * dt);
        }
      }
      // un tic : dégâts, ralentissement, soin
      Z.tt -= dt;
      if (Z.tt <= 0) {
        Z.tt += Z.ti;
        const ens = API.ennemis(f);
        for (let j = 0; j < ens.length; j++) { const e = ens[j]; if (e.ko) continue; if (Math.hypot(e.x - Z.x, e.z - Z.z) <= Z.r + e.r * 0.5) { if (Z.m > 0) touche(f, e, Z.m); if (Z.lent) API.ralentir(e, Z.lent); } }
        if (Z.heal > 0) { const als = API.allies(f); for (let j = 0; j < als.length; j++) { const al = als[j]; if (!al.ko && Math.hypot(al.x - Z.x, al.z - Z.z) <= Z.r + al.r * 0.5) API.soigner(al, al.pvMax * Z.heal); } }
      }
      // petites particules qui montent
      Z.rise -= dt;
      if (Z.rise <= 0) { Z.rise = 0.09; const an = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * Z.r * 0.95; API.particules(Z.x + Math.cos(an) * rr, Z.z + Math.sin(an) * rr, Math.random() < 0.5 ? Z.c : Z.c2, 1, 0.25, 2.2); }
    }
  }

  // ---------- les objets : tirs, orbites, pièges, graines qui suivent ----------
  function objetNouveau(f, k, x, z, p, e, forme) {
    const o = libreObj(); if (!o) return null;
    const F = FORMES[forme || "bille"] || FORMES.bille;
    o.act = true; o.k = k; o.f = f; o.x = x; o.z = z; o.vx = 0; o.vz = 0; o.t = 0; o.trail = 0; o.cd[0] = o.cd[1] = o.cd[2] = o.cd[3] = o.cd[4] = o.cd[5] = 0;
    o.mesh.geometry = geos()[F[0]]; o.sx = F[1]; o.sy = F[2]; o.sz = F[3]; o.op = F[4]; o.mat.opacity = o.op; o.mat.color.setHex(p.c);
    o.c = p.c; o.c2 = p.c2; o.m = (p.m || 0) * e.p; o.lent = p.lent || 0; o.push = p.push || 0; o.pierce = !!p.pierce; o.reb = p.rebonds || 0; o.ang = 0; o.mesh.rotation.set(0, 0, 0);
    o.mesh.visible = true; o.mesh.position.set(x, 0.8, z);
    return o;
  }
  function objetFin(o, eclat) {
    if (eclat) { API.particules(o.x, o.z, o.c, 6, 3, 2.5); API.particules(o.x, o.z, o.c2, 3, 2.5, 3); }
    o.act = false; o.mesh.visible = false;
  }
  function majObjets(M, dt) {
    const obs = M.carte.obstacles;
    for (let i = 0; i < P.obj.length; i++) {
      const o = P.obj[i]; if (!o.act) continue;
      const f = o.f; o.t += dt;
      for (let j = 0; j < 6; j++) if (o.cd[j] > 0) o.cd[j] -= dt;
      if (o.t >= o.dur || (o.k === 1 && f.ko)) { objetFin(o, o.k !== 1); continue; }
      const ens = M.eq[1 - f.equipe], reste = o.dur - o.t, fade = reste < 0.3 ? reste / 0.3 : 1;
      let fini = false;
      if (o.k === 0) {   // tir (peut rebondir) : avance par petits pas (pas de traversée d'un ennemi quand l'image est longue)
        const ns = Math.min(8, Math.ceil(Math.hypot(o.vx, o.vz) * dt / 0.6)), hh = dt / ns;
        for (let ss = 0; ss < ns && !fini; ss++) {
        o.x += o.vx * hh; o.z += o.vz * hh;
        for (let j = 0; j < obs.length; j++) {
          const ob = obs[j], dx = o.x - ob.x, dz = o.z - ob.z, d = Math.hypot(dx, dz);
          if (d < ob.r + 0.2) {
            if (o.reb > 0 && d > 0.01) { const nx = dx / d, nz = dz / d, dot = o.vx * nx + o.vz * nz; if (dot < 0) { o.vx -= 2 * dot * nx; o.vz -= 2 * dot * nz; o.reb--; API.particules(o.x, o.z, o.c, 3, 2, 2); } o.x = ob.x + nx * (ob.r + 0.25); o.z = ob.z + nz * (ob.r + 0.25); }
            else fini = true;
            break;
          }
        }
        if (!fini && !M.carte.dedans(o.x, o.z, 0.2)) {
          if (o.reb > 0) { const d0 = Math.hypot(o.x, o.z) || 1, nx = -o.x / d0, nz = -o.z / d0, dot = o.vx * nx + o.vz * nz; if (dot < 0) { o.vx -= 2 * dot * nx; o.vz -= 2 * dot * nz; o.reb--; API.particules(o.x, o.z, o.c, 3, 2, 2); } o.x += nx * 0.4; o.z += nz * 0.4; }
          else fini = true;
        }
        if (!fini) for (let j = 0; j < ens.length; j++) {
          const e = ens[j]; if (e.ko || o.cd[e.id] > 0 || e.inv > 0) continue;
          if (Math.hypot(e.x - o.x, e.z - o.z) < o.r + e.r * 0.85) {
            touche(f, e, o.m); const n = Math.hypot(o.vx, o.vz) || 1;
            if (o.push) API.pousser(e, o.vx / n, o.vz / n, o.push); if (o.lent) API.ralentir(e, o.lent);
            o.cd[e.id] = 0.6; API.particules(e.x, e.z, o.c2, 3, 2.5, 2);
            if (!o.pierce) { fini = true; break; }
          }
        }
        }
        o.trail -= dt; if (o.trail <= 0) { o.trail = o.s > 1.8 ? 0.03 : 0.06; API.particules(o.x, o.z, Math.random() < 0.6 ? o.c : o.c2, 1, 0.8, 0.5); }
        o.mesh.position.set(o.x, 0.8 + 0.12 * Math.sin(o.t * 9), o.z); o.mesh.rotation.x += dt * 6; o.mesh.rotation.y += dt * 5;
      } else if (o.k === 1) {   // orbite autour de celui qui lance
        const a = o.ang + o.vang * o.t, rr = o.rad * (o.t < 0.25 ? 0.4 + 2.4 * o.t : 1);
        o.x = f.x + Math.cos(a) * rr; o.z = f.z + Math.sin(a) * rr; o.mesh.position.set(o.x, Math.max(1.4, 0.8 + f.r * 1.1) + 0.2 * Math.sin(o.t * 3 + o.ang), o.z);   // Codeur 276 : billes levées (elles étaient cachées sous la créature)
        o.mesh.rotation.y += dt * 4; o.mesh.rotation.x += dt * 2;
        for (let j = 0; j < ens.length; j++) {
          const e = ens[j]; if (e.ko || o.cd[e.id] > 0 || e.inv > 0) continue;
          if (Math.hypot(e.x - o.x, e.z - o.z) < o.r + e.r * 0.7) {
            touche(f, e, o.m); const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz) || 1;
            if (o.push) API.pousser(e, dx / d, dz / d, o.push); if (o.lent) API.ralentir(e, o.lent); o.cd[e.id] = 0.7; API.particules(o.x, o.z, o.c2, 3, 2.5, 2);
          }
        }
        o.trail -= dt; if (o.trail <= 0) { o.trail = 0.1; API.particules(o.x, o.z, o.c2, 1, 0.5, 0.8); }
      } else if (o.k === 2) {   // piège : il s'arme, puis se déclenche quand un ennemi passe
        const armee = o.t > o.arme, pul = armee ? 1 + 0.12 * Math.sin(o.t * 7) : 0.5 + 0.5 * (o.t / o.arme);
        o.mesh.position.set(o.x, 0.35, o.z); o.mesh.rotation.y += dt * 1.5; o.mesh.scale.set(o.sx * o.s * pul, o.sy * o.s * pul, o.sz * o.s * pul);
        if (armee) {
          o.trail -= dt; if (o.trail <= 0) { o.trail = 0.35; API.particules(o.x, o.z, o.c2, 1, 0.3, 1.6); }
          for (let j = 0; j < ens.length; j++) {
            const e = ens[j]; if (e.ko || Math.hypot(e.x - o.x, e.z - o.z) > o.r * 0.7 + e.r * 0.5) continue;
            API.anneau(o.x, o.z, o.r * 1.1, o.c, 0.4); API.particules(o.x, o.z, o.c, 12, 4, 3); API.particules(o.x, o.z, o.c2, 6, 3, 4);
            for (let q = 0; q < ens.length; q++) { const e2 = ens[q]; if (e2.ko) continue; const dx = e2.x - o.x, dz = e2.z - o.z, d = Math.hypot(dx, dz); if (d <= o.r + e2.r * 0.6) { touche(f, e2, o.m); if (o.lent) API.ralentir(e2, o.lent); API.pousser(e2, dx / (d || 1), dz / (d || 1), 3.5); } }
            fini = true; break;
          }
        }
        if (fini) { o.act = false; o.mesh.visible = false; continue; }
        continue;   // l'échelle est déjà posée
      } else {   // graines et lumières qui suivent un ennemi
        let cb = null, bd = 1e9;
        for (let j = 0; j < ens.length; j++) { const e = ens[j]; if (e.ko || !e.vu[f.equipe]) continue; const d = Math.hypot(e.x - o.x, e.z - o.z); if (d < bd) { bd = d; cb = e; } }
        if (cb) { const dx = cb.x - o.x, dz = cb.z - o.z, d = bd || 1, k2 = Math.min(1, dt * 3.5); o.vx += (dx / d * o.vit - o.vx) * k2; o.vz += (dz / d * o.vit - o.vz) * k2; }
        else { o.vx *= 0.97; o.vz *= 0.97; }
        o.x += o.vx * dt; o.z += o.vz * dt; o.mesh.position.set(o.x, 0.8 + 0.25 * Math.sin(o.t * 6 + o.ang), o.z); o.mesh.rotation.y += dt * 5;
        if (o.t > o.arme && cb && bd < o.r + cb.r * 0.8 && cb.inv <= 0) {
          touche(f, cb, o.m); if (o.lent) API.ralentir(cb, o.lent); API.pousser(cb, o.vx / (o.vit || 1), o.vz / (o.vit || 1), 2); fini = true;
        }
        o.trail -= dt; if (o.trail <= 0) { o.trail = 0.08; API.particules(o.x, o.z, o.c2, 1, 0.5, 0.8); }
      }
      if (fini) { objetFin(o, true); continue; }
      const sc = o.s * fade; o.mesh.scale.set(o.sx * sc, o.sy * sc, o.sz * sc);
    }
  }

  // ---------- les rayons (jet droit ou qui balaie) ----------
  function majRayons(M, dt) {
    for (let i = 0; i < P.rayons.length; i++) {
      const R = P.rayons[i]; if (!R.act) continue;
      const f = R.f; R.t += dt;
      if (R.t >= R.dur || f.ko) { R.act = false; R.piv.visible = false; continue; }
      const a = R.a0 + R.sweep * (R.t / R.dur), sa = Math.sin(a), ca = Math.cos(a), reste = R.dur - R.t, al = R.t < 0.1 ? R.t / 0.1 : reste < 0.25 ? reste / 0.25 : 1;
      R.piv.position.set(f.x, 0.8, f.z); R.piv.rotation.y = a;
      const pul = 0.9 + 0.1 * Math.sin(R.t * 30);
      R.m1.scale.set(R.w * pul, 0.5, R.len); R.m1.position.set(0, 0, R.len / 2); R.m1.material.opacity = 0.45 * al;
      R.m2.scale.set(R.w * 0.38, 0.3, R.len); R.m2.position.set(0, 0, R.len / 2); R.m2.material.opacity = 0.85 * al;
      // quelques particules le long du jet
      const lp = Math.random() * R.len; API.particules(f.x + sa * lp, f.z + ca * lp, Math.random() < 0.5 ? R.c : R.c2, 1, 0.6, 1.2);
      R.tt -= dt;
      if (R.tt <= 0) {
        R.tt += R.ti; const ens = API.ennemis(f);
        for (let j = 0; j < ens.length; j++) {
          const e = ens[j]; if (e.ko) continue; const ex = e.x - f.x, ez = e.z - f.z, al2 = ex * sa + ez * ca, lat = ex * ca - ez * sa;
          if (al2 < 0 || al2 > R.len + e.r || Math.abs(lat) > R.w / 2 + e.r * 0.6) continue;
          touche(f, e, R.m); if (R.lent) API.ralentir(e, R.lent);
          if (R.push) API.pousser(e, sa, ca, R.push); if (R.tire) { const d = Math.hypot(ex, ez) || 1; if (d > 2) API.pousser(e, -ex / d, -ez / d, R.tire); }
        }
      }
    }
  }

  // ---------- chaque image ----------
  W.SUPERS_MAJ = function (M, dt) {
    if (!M || !M.sc) return;
    if (!API && W.ARENE) API = W.ARENE.api;
    if (!API || typeof THREE === "undefined") return;
    if (!P || P.sc !== M.sc) init(M);
    P.t += dt;
    majObjets(M, dt); majZones(M, dt); majRayons(M, dt);
  };

  // ---------- les gabarits (lanceurs) ----------
  function cNova(f, v, p, e, M) {
    const x = f.x, z = f.z, r = p.r * e.t;
    API.anneau(x, z, r, p.c, 0.5); API.anneau(x, z, r * 0.7, p.c2, 0.4);
    for (let k = 1; k <= p.vagues; k++) API.plan(k * 0.14, () => API.anneau(f.x, f.z, r * (1 - k * 0.12), k % 2 ? p.c : p.c2, 0.4));
    API.particules(x, z, p.c, p.par, 7, 3); API.particules(x, z, p.c2, Math.floor(p.par / 2), 5, 4);
    API.plan(0.12, () => {
      const ens = API.ennemis(f), als = API.allies(f);
      for (let i = 0; i < ens.length; i++) {
        const t = ens[i]; if (t.ko) continue; const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz);
        if (d > r - 0.4 + t.r) continue;
        touche(f, t, p.m * e.p); API.pousser(t, dx / (d || 1), dz / (d || 1), p.push); if (p.lent) API.ralentir(t, p.lent);
      }
      if (p.heal > 0) for (let i = 0; i < als.length; i++) { const al = als[i]; if (!al.ko && Math.hypot(al.x - x, al.z - z) < r) API.soigner(al, al.pvMax * p.heal * e.p); }
    });
  }
  function cZone(f, v, p, e, M) {
    const L = lieu(M, f, v, p, e), r = p.r * e.t;
    zoneNouvelle(f, L[0], L[1], r, p, e);
    API.anneau(L[0], L[1], r * 1.1, p.c, 0.45); API.particules(L[0], L[1], p.c, 10, 5, 3);
    if (p.inv) f.inv = Math.max(f.inv, Math.min(1.1, p.inv * e.p));
  }
  function tirNouveau(f, a, p, e) {
    const dx = Math.sin(a), dz = Math.cos(a), o = objetNouveau(f, 0, f.x + dx * (f.r + 0.3), f.z + dz * (f.r + 0.3), p, e, p.forme); if (!o) return;
    o.vx = dx * p.vit; o.vz = dz * p.vit; o.dur = p.dur; o.r = p.rayon * Math.sqrt(e.t); o.s = p.s * Math.sqrt(e.t);
  }
  function cSalve(f, v, p, e, M) {
    const n = Math.min(9, p.n + (p.n > 1 ? e.bonus : 0)), base = Math.atan2(v.dx, v.dz);
    API.anneau(f.x, f.z, f.r * 2.5, p.c, 0.3);
    for (let i = 0; i < n; i++) {
      const a = base + (n > 1 ? (i / (n - 1) - 0.5) * p.ang : 0);
      if (p.delai > 0 && i > 0) API.plan(i * p.delai, () => { if (!f.ko) tirNouveau(f, a, p, e); }); else tirNouveau(f, a, p, e);
    }
  }
  function cRuee(f, v, p, e, M) {
    API.foncer(f, v.dx, v.dz, p.m * e.p); API.anneau(f.x, f.z, f.r * 3, p.c, 0.35); API.particules(f.x, f.z, p.c2, 8, 5, 3);
    if (p.traine === "zone") { for (let k = 1; k <= 5; k++) API.plan(k * 0.07, () => zoneNouvelle(f, f.x, f.z, p.zr * e.t, { dur: 2.6, ti: 0.5, m: p.zm, lent: p.zl, c: p.c, c2: p.c2 }, e)); }
    else if (p.traine === "part") { for (let k = 1; k <= 9; k++) API.plan(k * 0.04, () => { API.particules(f.x, f.z, p.c, 3, 2.5, 1.5); API.particules(f.x, f.z, p.c2, 2, 2, 1.5); }); }
    if (p.fin) API.plan(0.4, () => { if (!f.ko) cNova(f, v, p.fin, e, M); });
  }
  function cRayon(f, v, p, e, M) {
    const R = libreRayon(); if (!R) return;
    const a = Math.atan2(v.dx, v.dz);
    R.act = true; R.f = f; R.t = 0; R.dur = p.dur; R.ti = p.ti; R.tt = 0.05; R.len = p.len * e.t; R.w = p.w * e.t; R.m = p.m * e.p; R.lent = p.lent; R.tire = p.tire; R.push = p.push; R.c = p.c; R.c2 = p.c2;
    R.sweep = p.balaie; R.a0 = a - p.balaie / 2;
    R.m1.material.color.setHex(p.c); R.m2.material.color.setHex(p.c2); R.piv.visible = true;
    API.anneau(f.x, f.z, f.r * 2.5, p.c2, 0.3);
  }
  function cPluie(f, v, p, e, M) {
    const L = lieu(M, f, v, p, e), n = Math.min(10, p.n + e.bonus), r = p.r * Math.sqrt(e.t), et = p.etal * e.t;
    for (let k = 0; k < n; k++) {
      const an = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * et, pt = dansArene(M, L[0] + Math.cos(an) * rr, L[1] + Math.sin(an) * rr);
      API.plan(k * p.delai, () => { zoneNouvelle(f, pt[0], pt[1], r, { dur: p.avert, ti: 9, m: 0, fin: p.m, lent: p.lent, c: p.c, c2: p.c2 }, e); });
    }
    API.anneau(L[0], L[1], et, p.c2, 0.4);
  }
  function cOrbite(f, v, p, e, M) {
    const n = Math.min(8, p.n + e.bonus), sg = Math.random() < 0.5 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const o = objetNouveau(f, 1, f.x, f.z, p, e, p.forme); if (!o) break;
      o.ang = i * 6.283 / n; o.rad = p.r * e.t; o.vang = p.vang * sg; o.dur = p.dur + 0.4 * (e.stade - 1); o.r = 0.55 * p.s * Math.sqrt(e.t); o.s = p.s * Math.sqrt(e.t);
    }
    if (p.inv) f.inv = Math.max(f.inv, Math.min(1.1, p.inv * e.p));
    API.anneau(f.x, f.z, p.r * e.t, p.c, 0.4); API.particules(f.x, f.z, p.c2, 8, 4, 3);
  }
  function cPiege(f, v, p, e, M) {
    const L = lieu(M, f, v, { ou: "cible" }, e), n = Math.min(7, p.n + e.bonus), et = p.etal * e.t;
    for (let i = 0; i < n; i++) {
      const an = i * 6.283 / n + Math.random() * 0.8, rr = (n === 1 ? 0 : 0.4 + 0.6 * Math.random()) * et, pt = dansArene(M, L[0] + Math.cos(an) * rr, L[1] + Math.sin(an) * rr);
      const o = objetNouveau(f, 2, pt[0], pt[1], p, e, p.forme); if (!o) break;
      o.dur = p.dur; o.r = p.r * Math.sqrt(e.t); o.s = p.s * Math.sqrt(e.t); o.arme = p.arme; o.mesh.scale.set(0.01, 0.01, 0.01);
      API.particules(pt[0], pt[1], p.c2, 4, 2, 2);
    }
  }
  function cSuivi(f, v, p, e, M) {
    const n = Math.min(9, p.n + e.bonus), base = Math.atan2(v.dx, v.dz);
    for (let i = 0; i < n; i++) {
      const a = base + (i / n - 0.5) * 3.2 + Math.random() * 0.2, o = objetNouveau(f, 3, f.x + Math.sin(a) * f.r, f.z + Math.cos(a) * f.r, p, e, p.forme); if (!o) break;
      o.vx = Math.sin(a) * 9; o.vz = Math.cos(a) * 9; o.vit = p.vit; o.dur = p.dur; o.r = p.r * Math.sqrt(e.t); o.s = p.s * Math.sqrt(e.t); o.arme = p.arme; o.ang = i * 1.3;
    }
    API.anneau(f.x, f.z, f.r * 2.5, p.c, 0.35); API.particules(f.x, f.z, p.c2, 8, 4, 3);
  }
  const LANCEURS = { nova: cNova, zone: cZone, salve: cSalve, rebond: cSalve, ruee: cRuee, rayon: cRayon, pluie: cPluie, orbite: cOrbite, piege: cPiege, suivi: cSuivi };

  // ---------- l'entrée dans arene.js : SUPER_ATTAQUES[famille](api, tireur, visee) ----------
  function lancerFamille(def, api, f, v) {
    API = api;
    const M = api.M; if (!M) return false;
    if (!P || P.sc !== M.sc) init(M);
    const e = echelle(f);
    LANCEURS[def.g](f, v, def.p, e, M);
    f.atkT = 0.45; f.atkFait = true; f.revele = 1.5; f.cd = Math.max(f.cd, 0.5); f.sqT = 0;
    try { if (W.ARENE && typeof W.ARENE.surEvenement === "function") W.ARENE.surEvenement("super", { f, type: def.g, nom: def.nom }); } catch (er) { /* rien */ }
    return true;
  }

  // ---------- « quand l'utiliser » : lu par l'IA de l'arène (renvoie une visée ou null) ----------
  function visee(ux, uz, e, px, pz) { return { dx: ux, dz: uz, cible: e, px: px, pz: pz }; }
  function decider(api, f, e, ux, uz, d, dt, def) {
    const q = def.q, pt = def.pt, ens = api.ennemis(f), als = api.allies(f), p = def.p;
    f.sqT = (f.sqT || 0) + dt;
    if (f.fuite && q !== "soin" && q !== "defense") return null;   // en fuite : seulement soigner ou se protéger
    if (q === "cible") return d <= pt ? visee(ux, uz, e, e.x, e.z) : null;
    if (q === "ruee") return d <= pt && d > 2.8 ? visee(ux, uz, e, e.x, e.z) : null;
    if (q === "piege") return d >= 3 && d <= pt ? visee(ux, uz, e, e.x, e.z) : null;
    if (q === "defense") {
      if (d < pt || (f.pv < f.pvMax * 0.5 && d < pt * 2)) return visee(ux, uz, e, e.x, e.z);
      return null;
    }
    if (q === "soin") {
      let bas = null, rb = 0.55; const zr = (p.r || 4) * 1.0;
      for (let i = 0; i < als.length; i++) { const a = als[i]; if (a.ko) continue; const r = a.pv / a.pvMax; if (r < rb && Math.hypot(a.x - f.x, a.z - f.z) < zr) { rb = r; bas = a; } }
      if (bas) return visee(ux, uz, e, e.x, e.z);
      if (f.sqT > 8 && d < 7) return visee(ux, uz, e, e.x, e.z);   // personne à soigner depuis longtemps : on s'en sert quand même
      return null;
    }
    // « groupe » : au moins deux ennemis visibles, proches l'un de l'autre (ou autour de moi pour les effets centrés sur moi)
    const rg = (p.r || p.etal || 3.5) * (p.etal ? 0.9 : 1.0);
    const autour = p.ou === "soi";
    let n = 0, sx = 0, sz = 0;
    for (let i = 0; i < ens.length; i++) {
      const t = ens[i]; if (t.ko || !t.vu[f.equipe]) continue;
      const c = autour ? Math.hypot(t.x - f.x, t.z - f.z) : Math.hypot(t.x - e.x, t.z - e.z);
      if (c <= rg) { n++; sx += t.x; sz += t.z; }
    }
    if (n >= 2) { if (autour || d <= pt) return visee(ux, uz, e, autour ? f.x : sx / n, autour ? f.z : sz / n); return null; }
    if (f.sqT > 3.5 && d <= (autour ? Math.min(pt, rg) : pt)) return visee(ux, uz, e, e.x, e.z);   // un seul ennemi, mais on attend depuis un moment
    return null;
  }

  function ajouter(petite, nom, gab, params, quand, pt) {
    let g = gab, base = {}, qd = null;
    if (ALIAS[gab]) { g = ALIAS[gab][0]; base = ALIAS[gab][1]; qd = ALIAS[gab][2]; }
    if (!DEF[g]) { console.error("super-attaques : gabarit inconnu", gab, petite); return; }
    const p = Object.assign({}, DEF[g], base, params || {});
    if (p.fin && typeof p.fin === "object") p.fin = Object.assign({}, DEF.nova, { c: p.c, c2: p.c2 }, p.fin);
    const def = { nom, g, p, q: quand || qd || QUAND[g], pt: pt || PORTEE[g], petite };
    TAB[petite] = def;
    W.SUPER_ATTAQUES[petite] = function (api, f, v) { return lancerFamille(def, api, f, v); };
    W.SUPER_QUAND[petite] = function (api, f, e, ux, uz, d, dt) { return decider(api, f, e, ux, uz, d, dt, def); };
    W.SUPER_NOMS[petite] = nom;
  }
  W.SUPERS = { etat: () => P, ajouter, K, DEF, ALIAS, TAB, LANCEURS, echelle, touche, zoneNouvelle, lieu };
  const S = ajouter;

  // =====================================================================================================
  // LA TABLE : famille (petite forme) -> nom, gabarit, réglages
  // =====================================================================================================
  // ---------- FEU (25) ----------
  S("Tisonnet",   "Gerbe de braises",        "salve",  { c: K.ROUGE, c2: K.OR, n: 5, ang: 0.95, m: 0.8 });
  S("Cendrillot", "Nuage de cendres",        "brume",  { c: K.CENDRE, c2: K.BRAISE, r: 3.6, dur: 4, m: 0.2, lent: 1.4 });
  S("Flamichon",  "Boule roulante",          "rebond", { c: K.BRAISE, c2: K.OR, s: 1.9, m: 0.7, vit: 12, rebonds: 4 });
  S("Braisille",  "Carapace de braises",     "bouclier", { c: K.BRAISE, c2: K.OR, n: 4, r: 2.2, m: 0.4, inv: 0.7, forme: "gemme" });
  S("Bouillote",  "Bain tiède",              "soin",   { c: 0xffa860, c2: K.CREME, r: 4.2, heal: 0.03, lent: 0.8 });
  S("Lumignon",   "Danse des lueurs",        "suivi",  { c: K.JAUNE, c2: K.CREME, n: 4, m: 0.7, vit: 7.5, s: 0.8 });
  S("Fumichat",   "Coup de patte de fumée",  "rayon",  { c: K.CENDRE, c2: K.BRAISE, len: 6, w: 1.7, balaie: 1.6, dur: 0.8, m: 0.3, ti: 0.1 }, "cible", 6);
  S("Crépitin",   "Pluie d'étincelles",      "pluie",  { c: K.OR, c2: K.JAUNE, ou: "soi", n: 8, r: 1.5, etal: 5, m: 0.5 });
  S("Pétardou",   "Pétards farceurs",        "piege",  { c: K.ROUGE, c2: K.JAUNE, n: 3, m: 1.2, r: 2.0, etal: 2.6, lent: 0.6 });
  S("Soufrelin",  "Brume de soufre",         "brume",  { c: 0xd8d04a, c2: K.CREME, r: 3.4, m: 0.22, lent: 1.0 });
  S("Roussinot",  "Cocorico du matin",       "nova",   { c: K.OR, c2: K.CREME, r: 6.5, m: 1.5, push: 9, vagues: 2 });
  S("Sallamin",   "Pas de braise",           "ruee",   { c: K.BRAISE, c2: K.ROUGE, m: 1.7, traine: "zone", zr: 1.5, zm: 0.25, zl: 0.6 });
  S("Coccinou",   "Ronde des points",        "bouclier", { c: K.ROUGE, c2: 0x3a2a2a, n: 5, r: 2.0, dur: 4.5, m: 0.35, inv: 0.4 });
  S("Flamingot",  "Aurore rose",             "soin",   { c: K.ROSE, c2: 0xffd0dc, r: 4.6, heal: 0.032, lent: 0.8 });
  S("Purpurin",   "Chant rouge",             "salve",  { c: K.ROUGE, c2: K.ROSE, n: 3, ang: 0.5, m: 0.7, vit: 20, dur: 0.7, pierce: true, forme: "gemme", s: 0.9 });
  S("Roussipan",  "Roulade du panda roux",   "ruee",   { c: K.ORANGE, c2: K.CREME, m: 2.0, traine: "part", fin: { r: 4, m: 0.7, push: 7 } });
  S("Noisillon",  "Pluie de noisettes",      "pluie",  { c: K.BRUN, c2: K.OR, n: 7, etal: 3.6, r: 1.5, m: 0.55 });
  S("Rouquinot",  "Tambour de la canopée",   "nova",   { c: K.ORANGE, c2: K.BRUN, r: 7, m: 1.6, push: 10, vagues: 2 });
  S("Poulamber",  "Galop ambré",             "ruee",   { c: K.OR, c2: K.BRAISE, m: 1.9, traine: "part" });
  S("Gorginou",   "Chant du rouge-gorge",    "nova",   { c: K.ROUGE, c2: K.CREME, r: 5.5, m: 0.7, push: 3, heal: 0.2, vagues: 1 }, "soin");
  S("Roussaillon","Charge laineuse",         "ruee",   { c: 0xd9703a, c2: K.CREME, m: 2.0, fin: { r: 4.4, m: 0.7, push: 9 } });
  S("Braisonnet", "Crinière de soleil",      "aura",   { c: K.OR, c2: K.BRAISE, r: 4.2, dur: 4.2, m: 0.28, repousse: 2.5 });
  S("Lavelet",    "Mare de lave douce",      "mare",   { c: K.LAVE, c2: K.OR, r: 4.4, dur: 4.5, m: 0.26, lent: 1.5 });
  S("Pimentin",   "Pointe de piment",        "rayon",  { c: K.ROUGE, c2: 0x7fd04a, len: 11, w: 0.9, dur: 1.2, m: 0.26 });
  S("Coquelinou", "Pétales de braise",       "salve",  { c: K.ROUGE, c2: K.CREME, n: 7, ang: 1.9, m: 0.6, vit: 11, dur: 0.9, forme: "feuille" });

  // ---------- EAU (25) ----------
  S("Ondrel",     "Remous de marée",         "tourbillon", { c: K.BLEU, c2: K.ECUME, r: 3.8, m: 0.25, attire: 3.2 });
  S("Gouttelune", "Rosée de lune",           "soin",   { c: 0xbfd8ff, c2: K.PERLE, r: 4.2, heal: 0.032, lent: 0.7 });
  S("Clapotin",   "Éclaboussure ronde",      "nova",   { c: K.BLEU, c2: K.ECUME, r: 6, m: 1.4, push: 8, lent: 1.5, vagues: 2 });
  S("Coquillou",  "Coquille fermée",         "bouclier", { c: 0xf3e0d0, c2: K.CIEL, n: 3, r: 1.9, m: 0.35, inv: 1.0, forme: "feuille", s: 1.6 });
  S("Loutrin",    "Glissade de loutre",      "ruee",   { c: K.BLEU, c2: K.ECUME, m: 1.8, traine: "zone", zr: 1.3, zm: 0.12, zl: 1.0 });
  S("Bulleau",    "Bulles géantes",          "suivi",  { c: K.CIEL, c2: K.ECUME, n: 4, m: 0.75, vit: 5.5, s: 1.6, forme: "bulle", lent: 1.2, dur: 5.5 });
  S("Ruisselot",  "Jet de cascade",          "rayon",  { c: K.BLEU, c2: K.ECUME, len: 12, w: 1.3, dur: 1.2, m: 0.22, push: 2.5 });
  S("Perlin",     "Perles d'écume",          "rebond", { c: K.PERLE, c2: K.ECUME, n: 2, ang: 0.5, m: 0.6, vit: 11, dur: 2.4, rebonds: 3, s: 1.2 });
  S("Castorin",   "Barrage de branches",     "mare",   { c: 0x8a6a44, c2: K.BLEU, d: 4, r: 3.6, dur: 4, m: 0.1, lent: 1.6, repousse: 3 }, "defense", 5.5);
  S("Embrunet",   "Embruns du large",        "pluie",  { c: K.CIEL, c2: K.ECUME, ou: "soi", n: 8, etal: 5.2, r: 1.6, m: 0.5 });
  S("Tropicot",   "Ballet des écailles",     "orbite", { c: K.TURQ, c2: K.OR, n: 4, r: 2.6, m: 0.4, vang: 4.5, forme: "gemme" });
  S("Poulpillon", "Nuage d'encre",           "brume",  { c: K.ENCRE, c2: 0x6a5ab8, r: 4.2, dur: 4.5, m: 0.1, lent: 2.0 });
  S("Delphinot",  "Bond du dauphin",         "ruee",   { c: K.BLEU, c2: K.ECUME, m: 1.9, traine: "part", fin: { r: 4.8, m: 0.8, push: 8, lent: 1, vagues: 1 } });
  S("Caretin",    "Carapace d'eau",          "aura",   { c: K.TURQ, c2: K.CIEL, r: 3, dur: 4, ti: 0.5, m: 0, heal: 0.02, repousse: 2, inv: 1.0 });
  S("Alevinot",   "Bonds de saumon",         "rebond", { c: K.CORAIL, c2: K.ECUME, n: 2, ang: 0.35, m: 0.6, vit: 13, dur: 2.2, rebonds: 3, s: 1.2 });
  S("Écrevinet",  "Pinces qui attirent",     "tourbillon", { c: 0xd8604a, c2: K.ECUME, ou: "soi", r: 4.2, dur: 2.6, ti: 0.4, m: 0.3, attire: 4 });
  S("Astérin",    "Étoile tournante",        "orbite", { c: 0xffb070, c2: K.CORAIL, n: 5, r: 2.9, dur: 4.2, m: 0.38, forme: "etoile" });
  S("Lamantot",   "Chant du lamantin",       "soin",   { c: 0x7fb8d8, c2: K.ECUME, r: 5.6, dur: 4.5, heal: 0.034, lent: 0.8 });
  S("Cygnillon",  "Coup d'aile gracieux",    "rayon",  { c: K.ECUME, c2: K.CIEL, len: 6.5, w: 1.5, dur: 0.9, balaie: 2.2, m: 0.3, ti: 0.12, push: 3 }, "cible", 6.5);
  S("Tritillon",  "Bulles-pièges",           "piege",  { c: K.CIEL, c2: K.ECUME, n: 4, m: 0.9, r: 1.9, etal: 3, forme: "bulle", lent: 1.6 });
  S("Capyrin",    "Bain des capybaras",      "soin",   { c: 0x6fb5c8, c2: K.ECUME, r: 5.2, dur: 5, heal: 0.03, lent: 1.2 });
  S("Nénuplouf",  "Radeau de feuille",       "soin",   { c: 0x5fbf6a, c2: K.ROSE, ou: "soi", suit: true, r: 3.2, dur: 4, heal: 0.03, m: 0.1 });
  S("Lotinou",    "Cercle de lotus",         "soin",   { c: K.LOTUS, c2: K.CREME, r: 4.6, dur: 4.5, heal: 0.034, lent: 0.6 });
  S("Voilinet",   "Grande voile",            "salve",  { c: K.NUIT, c2: K.ECUME, n: 1, m: 1.7, rayon: 2.4, s: 3.4, vit: 14, dur: 0.9, pierce: true, push: 7 }, "cible", 11);
  S("Fontinou",   "Éventail de cascade",     "salve",  { c: K.BLEU, c2: K.ECUME, n: 7, ang: 1.8, m: 0.6, vit: 15, dur: 0.8, pierce: true, push: 3 });

  // ---------- PLANTE (29) ----------
  S("Pousselin",  "Racines tendues",         "piege",  { c: K.BRUN, c2: K.VERT, n: 4, m: 1.0, r: 2.0, etal: 3, forme: "pointe", lent: 2.0 });
  S("Moussinet",  "Coussin de mousse",       "soin",   { c: K.MOUSSE, c2: K.PRE, r: 3.8, heal: 0.03, lent: 0.6 });
  S("Lierrot",    "Liane tire-tire",         "rayon",  { c: K.VERT, c2: K.PRE, len: 10, w: 0.8, dur: 1.0, m: 0.25, tire: 5 });
  S("Glandinet",  "Salve de glands",         "salve",  { c: K.BRUN, c2: K.PRE, n: 5, ang: 0.8, m: 0.85, forme: "gemme", s: 1.0 });
  S("Pétalia",    "Tourbillon de pétales",   "bouclier", { c: K.ROSE, c2: K.CREME, n: 6, r: 2.7, dur: 4.2, m: 0.34, vang: 5, forme: "feuille", inv: 0.5 });
  S("Ronciel",    "Ronces douces",           "piege",  { c: 0x5a8a3a, c2: K.ROSE, n: 5, m: 0.9, r: 1.7, etal: 3.4, forme: "pointe", lent: 1.6 });
  S("Trèflet",    "Trèfle porte-bonheur",    "nova",   { c: K.VERT, c2: 0xd8ffb0, r: 5.5, m: 0.8, push: 4, heal: 0.2, vagues: 1 }, "soin");
  S("Cactinet",   "Pelote piquante",         "bouclier", { c: 0x5fbf6a, c2: K.ROSE, n: 6, r: 2.2, dur: 4.5, m: 0.36, vang: 3, forme: "pointe", inv: 0.8 });
  S("Nénuphin",   "Radeau fleuri",           "soin",   { c: 0x62c28a, c2: K.ROSE, r: 4.4, heal: 0.032, lent: 0.6 });
  S("Pollinou",   "Nuage de pollen",         "brume",  { c: K.JAUNE, c2: K.CREME, r: 3.6, dur: 4, m: 0.18, lent: 1.5 });
  S("Têtavert",   "Grand saut",              "ruee",   { c: K.VERT, c2: K.ECUME, m: 1.7, fin: { r: 4, m: 0.6, push: 6 } });
  S("Brindillon", "Brindilles en garde",     "bouclier", { c: K.BRUN, c2: K.PRE, n: 3, r: 1.8, m: 0.4, inv: 1.0, forme: "pointe" });
  S("Tapiriot",   "Trot du tapir",           "ruee",   { c: 0x8a7a68, c2: K.PRE, m: 2.0, fin: { r: 5, m: 0.8, push: 10 } });
  S("Bambouli",   "Bambous qui poussent",    "pluie",  { c: 0x7fcf5a, c2: K.PRE, n: 7, etal: 3.8, r: 1.4, m: 0.6 });
  S("Okapinou",   "Course rayée",            "ruee",   { c: 0xa0703f, c2: K.CREME, m: 1.8, traine: "part" });
  S("Cobayou",    "Câlin de poils",          "nova",   { c: 0xf2c08a, c2: K.CREME, r: 4.6, m: 0.5, push: 2, heal: 0.24 }, "soin");
  S("Lamillon",   "Nuage de laine",          "brume",  { c: K.CREME, c2: K.PRE, r: 3.8, dur: 4, m: 0.12, lent: 1.8 });
  S("Loirillon",  "Petit somme",             "soin",   { c: 0xb8c8a0, c2: K.CREME, ou: "soi", suit: true, r: 2.8, dur: 4, heal: 0.04, inv: 0.8, m: 0, lent: 0.5 });
  S("Ouistin",    "Sauts de branche en branche", "rebond", { c: K.VERT, c2: K.JAUNE, n: 2, ang: 0.4, m: 0.6, vit: 15, dur: 2.2, rebonds: 4, s: 1.1 });
  S("Kiwinet",    "Petites graines de kiwi", "suivi",  { c: 0x3a6a2a, c2: K.PRE, n: 6, m: 0.5, vit: 7, s: 0.6 });
  S("Dendrillon", "Gouttes colorées",        "pluie",  { c: K.TURQ, c2: K.JAUNE, n: 6, etal: 3.4, r: 1.5, m: 0.6, lent: 1.0 });
  S("Paonnet",    "Roue du paon",            "rayon",  { c: 0x2fb8a0, c2: 0xffd23a, len: 7.5, w: 1.7, dur: 1.1, balaie: 2.8, m: 0.28, ti: 0.12 }, "cible", 7.5);
  S("Mousselin",  "Carapace de mousse",      "aura",   { c: K.VERT, c2: K.PRE, r: 4, dur: 4.5, ti: 0.5, m: 0.15, heal: 0.03, repousse: 2, inv: 1.1 });
  S("Glandou",    "Chute de glands",         "pluie",  { c: K.BRUN, c2: K.PRE, ou: "soi", n: 8, etal: 5, r: 1.5, m: 0.55 });
  S("Salicot",    "Fouet de branches",       "rayon",  { c: 0x8fcf6a, c2: K.PRE, len: 7, w: 0.9, dur: 1.0, balaie: 2.2, m: 0.3, ti: 0.12, push: 2 }, "cible", 7);
  S("Pissenou",   "Souffle de graines",      "salve",  { c: K.CREME, c2: K.JAUNE, n: 8, ang: 2.6, m: 0.45, vit: 7, dur: 1.6, pierce: true, s: 0.7, lent: 0.8 });
  S("Tournesillon","Rayon de soleil",        "rayon",  { c: K.JAUNE, c2: K.CREME, len: 8.5, w: 1.2, dur: 1.8, balaie: 6.283, m: 0.2, ti: 0.13 }, "defense", 6.5);
  S("Dionillon",  "Claquement rigolo",       "piege",  { c: K.VERT, c2: 0xe0507a, n: 2, m: 1.4, r: 2.3, etal: 2.2, forme: "feuille", lent: 1.0, arme: 0.3, dur: 6 });
  S("Népinou",    "Mare de nectar",          "soin",   { c: K.ORANGE, c2: K.JAUNE, r: 4, dur: 4, heal: 0.03, lent: 1.8 });
})();
