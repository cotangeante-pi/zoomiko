// super-attaques-3.js : SUPER ATTAQUES D'ARÈNE propres à chaque famille, éléments ÉLECTRIQUE, MÉTAL et GLACE + le SUPERGIGA (Codeur 281, phase E).
// Chargé APRÈS super-attaques-1.js (SUPERS.ajouter, gabarits, palette) et super-attaques-2.js (s'il est là). Même principe : S(petiteForme, nom, gabarit, réglages, quand, portéeIA).
// 72 supers (23 Électrique, 24 Métal, 25 Glace : anciennes familles, nouvelles, végétales et Majestueux) + « Tempête d'acier » du Supergiga (famille Rivetin, 4 stades).
// 7 gabarits nouveaux, définis ici (SUPERS.DEF.<nom> donne les réglages par défaut) :
//   cri        (une onde sonore autour de soi : dégâts, poussée ; en plus : étourdit `stun` s, révèle les cachés `reveal` s, ralentit, secoue la caméra `sec`)
//   vol        (le lanceur « chipe » un bonus : vole `jauge` points de jauge de super à l'ennemi touché et se soigne un peu `soin`)
//   bondir     (grand bond en arc, invulnérable en l'air, onde à l'atterrissage ; `sur` : atterrit sur la cible ; `zone` : zone qui reste ; `stun`, `lent`, `sec`)
//   chaine     (éclair en chaîne : saute d'un ennemi à l'autre `n` fois, dégâts qui diminuent un peu, étourdit un instant)
//   orage      (coups de foudre / glaçons qui tombent : avertissement au sol, colonne de lumière, dégâts, étourdissement ou ralentissement)
//   embuscade  (le lanceur devient discret et plus rapide quelques instants, puis bondit sur l'ennemi le plus proche)
//   tempete    (Supergiga : plante les poings, ondes de choc en anneaux successifs, arcs bleu-blanc, secousse de caméra)
// Étourdissement : l'ennemi ne se déplace plus et n'attaque plus pendant quelques instants (petites étoiles au-dessus de lui).
// Rien n'est créé pendant le jeu : les colonnes, arcs et anneaux sont des réserves faites une fois par match (comme dans super-attaques-1.js).
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter) { console.error("super-attaques-3 : super-attaques-1.js doit être chargé avant"); return; }
  if (W.SUPERS.v3) return;
  const S1 = W.SUPERS, S = S1.ajouter, touche = S1.touche, DEF = S1.DEF, LAN = S1.LANCEURS;
  const api = () => W.ARENE.api;
  const C = { ELEC: 0xf2cf3a, ECL: 0xfff27a, CLAIR: 0xfffbd0, AZUR: 0x6fc8ff, BLEU: 0x3a8aff, ACIER: 0xa9b3bd, ARGENT: 0xe6edf4, CUIVRE: 0xc87a4a, GLACE: 0x5ab8f0, GIVRE: 0x3a9ae0, NEIGE: 0xffffff, OR: 0xffc83a, ROSE: 0xff8fb8, VERT: 0x4fae46, PRE: 0xa7e07a, VIOLET: 0xb07af0 };

  let P3 = null, G3 = null;   // l'état du match en cours (refait si la scène change) ; géométries partagées
  function creer(M) {
    const sc = M.sc;
    if (!G3) G3 = { cyl: new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), boite: new THREE.BoxGeometry(1, 1, 1), anneau: new THREE.RingGeometry(0.84, 1, 56), fin: new THREE.RingGeometry(0.94, 1, 56), disque: new THREE.CircleGeometry(1, 40) };
    const mat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    const st = { sc, stuns: [], bonds: [], embs: [], orages: [], cols: [], arcs: [], vagues: [], pose: 0 };
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group(); g.visible = false; const a = new THREE.Mesh(G3.cyl, mat(0xffffff, 0.5)), b = new THREE.Mesh(G3.cyl, mat(0xffffff, 0.95));
      g.add(a, b); sc.add(g); st.cols.push({ act: false, g, a, b, t: 0, dur: 0.3, r: 0.6 });
    }
    for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(G3.boite, mat(0xffffff, 1)); m.visible = false; sc.add(m); st.arcs.push({ act: false, m, t: 0, dur: 0.3 }); }
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(); g.visible = false;
      const d = new THREE.Mesh(G3.disque, mat(0xffffff, 0.2)), a = new THREE.Mesh(G3.anneau, mat(0xffffff, 0.95)), b = new THREE.Mesh(G3.fin, mat(0xffffff, 1));
      for (const m of [d, a, b]) { m.rotation.x = -Math.PI / 2; g.add(m); } a.position.y = 0.02; b.position.y = 0.05; sc.add(g);
      st.vagues.push({ act: false, g, d, a, b, f: null, x: 0, z: 0, t: 0, v: 14, R: 8, m: 0.4, push: 6, stun: 0.5, lent: 0, hit: null, e: null, c: 0, c2: 0 });
    }
    return st;
  }
  const etat = (M) => { if (!P3 || P3.sc !== M.sc) P3 = creer(M); return P3; };
  function dansArene(M, x, z) {
    let k = 0;
    while (!M.carte.dedans(x, z, 1.2) && k++ < 14) { x *= 0.92; z *= 0.92; }
    const obs = M.carte.obstacles;
    for (let i = 0; i < obs.length; i++) { const o = obs[i], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), mini = o.r + 0.9; if (d < mini) { const q = d > 0.01 ? mini / d : 1; x = o.x + (d > 0.01 ? dx : 1) * q; z = o.z + (d > 0.01 ? dz : 0) * q; } }
    return [x, z];
  }
  function secousse(M, s) { M.secousse = Math.max(M.secousse || 0, s); }
  function etourdir(M, t, s) {   // étourdit l'ennemi t pendant s secondes
    if (t.ko || s <= 0) return;
    const st = etat(M);
    for (let i = 0; i < st.stuns.length; i++) if (st.stuns[i].t === t) { st.stuns[i].left = Math.max(st.stuns[i].left, s); return; }
    st.stuns.push({ t, left: s, a: 0 });
  }
  function arc(M, x1, z1, x2, z2, c, ep, dur, y) {   // un éclair posé : une boîte fine qui s'éteint
    const st = etat(M); let o = null;
    for (let i = 0; i < st.arcs.length; i++) if (!st.arcs[i].act) { o = st.arcs[i]; break; }
    if (!o) return;
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 0.01;
    o.act = true; o.t = 0; o.dur = dur || 0.3; o.m.visible = true; o.m.material.color.setHex(c); o.m.material.opacity = 1;
    o.m.position.set((x1 + x2) / 2, y || 1.1, (z1 + z2) / 2); o.m.rotation.set(0, Math.atan2(dx, dz), 0); o.m.scale.set(ep || 0.2, ep || 0.2, L);
  }
  function choc(f, x, z, r, p, e, mult) {   // une onde qui touche : dégâts, poussée, ralentissement, étourdissement
    const A = api(), M = A.M;
    A.anneau(x, z, r, p.c, 0.5); A.anneau(x, z, r * 0.62, p.c2, 0.4); A.particules(x, z, p.c, 14, 7, 3.5); A.particules(x, z, p.c2, 8, 5, 4);
    const ens = A.ennemis(f);
    for (let i = 0; i < ens.length; i++) {
      const t = ens[i]; if (t.ko) continue; const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz);
      if (d > r + t.r * 0.5) continue;
      if (mult > 0) touche(f, t, mult * e.p);
      if (p.push) A.pousser(t, dx / (d || 1), dz / (d || 1), p.push);
      if (p.lent) A.ralentir(t, p.lent); if (p.stun) etourdir(M, t, p.stun * e.p);
    }
  }

  // ---------- cri : onde sonore (étourdit, révèle, ralentit) ----------
  DEF.cri = Object.assign({}, DEF.nova, { stun: 0, reveal: 0, sec: 0, c: C.ELEC, c2: C.NEIGE });
  function cCri(f, v, p, e, M) {
    LAN.nova(f, v, p, e, M);   // anneaux, particules, dégâts et poussée : ceux du gabarit « nova »
    const r = p.r * e.t, A = api();
    if (p.sec) secousse(M, p.sec * (0.8 + 0.2 * e.stade));
    A.plan(0.12, () => {
      const ens = A.ennemis(f);
      for (let i = 0; i < ens.length; i++) {
        const t = ens[i]; if (t.ko) continue; if (Math.hypot(t.x - f.x, t.z - f.z) > r - 0.4 + t.r) continue;
        if (p.stun) etourdir(M, t, p.stun * e.p);
        if (p.reveal) { t.revele = Math.max(t.revele, p.reveal * e.p); A.particules(t.x, t.z, p.c2, 6, 2, 3); A.anneau(t.x, t.z, t.r * 2.2, p.c2, 0.6); }
      }
    });
  }

  // ---------- vol : le lanceur chipe un bonus (jauge de super) ----------
  DEF.vol = { reach: 6, n: 1, m: 0.9, jauge: 40, soin: 0.05, lent: 0.6, c: C.ACIER, c2: C.ARGENT };
  function cVol(f, v, p, e, M) {
    const A = api(), ens = A.ennemis(f), reach = p.reach * e.t, c = [];
    for (let i = 0; i < ens.length; i++) { const t = ens[i]; if (t.ko) continue; const d = Math.hypot(t.x - f.x, t.z - f.z); if (d <= reach + t.r) c.push([d, t]); }
    c.sort((a, b) => a[0] - b[0]);
    A.anneau(f.x, f.z, reach, p.c, 0.45); A.anneau(f.x, f.z, f.r * 2.4, p.c2, 0.35);
    if (!c.length) { A.particules(f.x, f.z, p.c2, 10, 4, 3); return; }
    const n = Math.min(c.length, p.n + (p.n > 1 ? e.bonus : 0)); let gain = 0;
    for (let i = 0; i < n; i++) {
      const t = c[i][1], x0 = t.x, z0 = t.z;
      for (let k = 0; k < 9; k++) A.plan(0.04 * k, () => { const q = k / 8; A.particules(x0 + (f.x - x0) * q, z0 + (f.z - z0) * q, k % 2 ? p.c2 : p.c, 2, 1, 1.6); });
      A.anneau(x0, z0, 1.8 * e.t, p.c2, 0.35); A.particules(x0, z0, p.c, 8, 4, 3);
      touche(f, t, p.m * e.p); if (p.lent) A.ralentir(t, p.lent);
      const vole = Math.min(Math.max(t.super, 0), p.jauge * e.p); t.super -= vole; gain += vole;
    }
    if (gain < p.jauge * 0.3) gain = p.jauge * 0.3;   // même si l'ennemi n'avait rien, on trouve toujours un petit quelque chose
    f.super = Math.min(55, Math.max(0, f.super) + gain);
    if (p.soin) A.soigner(f, f.pvMax * p.soin * e.p);
    A.particules(f.x, f.z, p.c2, 10, 3, 4);
  }

  // ---------- bondir : grand saut, onde à l'atterrissage ----------
  DEF.bondir = { d: 7, min: 2.4, dur: 0.6, haut: 3, r: 3.2, m: 1.7, push: 6, lent: 0, stun: 0, sur: false, sec: 0, zone: null, c: C.ELEC, c2: C.NEIGE };
  function cBondir(f, v, p, e, M) {
    const st = etat(M), A = api(), tx = v.px !== undefined ? v.px : f.x + v.dx * 5, tz = v.pz !== undefined ? v.pz : f.z + v.dz * 5;
    let dx = tx - f.x, dz = tz - f.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const l = Math.max(p.min, Math.min(d - (p.sur ? 0 : 0.6), p.d * e.t)), L = dansArene(M, f.x + dx * l, f.z + dz * l);
    st.bonds.push({ f, p, e, y0: f.m.position.y, x0: f.x, z0: f.z, x1: L[0], z1: L[1], t: 0, dur: p.dur * (0.8 + 0.2 * Math.min(1.5, l / 5)), haut: p.haut * e.t });
    f.inv = Math.max(f.inv, p.dur + 0.2); f.fonceT = 0;
    A.anneau(f.x, f.z, f.r * 2.6, p.c, 0.35); A.particules(f.x, f.z, p.c2, 10, 5, 3);
  }
  function majBonds(M, dt, st) {
    const A = api();
    for (let i = st.bonds.length - 1; i >= 0; i--) {
      const s = st.bonds[i], f = s.f, p = s.p; s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      if (f.ko) { f.m.position.y = s.y0; f.ombre.scale.setScalar(f.r * 1.05); st.bonds.splice(i, 1); continue; }
      f.inv = Math.max(f.inv, 0.1); f.x = s.x0 + (s.x1 - s.x0) * k; f.z = s.z0 + (s.z1 - s.z0) * k; f.kx = f.kz = 0;
      f.m.position.y = s.y0 + s.haut * 4 * k * (1 - k); f.ombre.scale.setScalar(f.r * 1.05 * (1 - 0.35 * 4 * k * (1 - k)));
      if (Math.random() < 0.8) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1, 0.8);
      if (k < 1) continue;
      f.m.position.y = s.y0; f.ombre.scale.setScalar(f.r * 1.05);
      const r = p.r * s.e.t; choc(f, f.x, f.z, r, p, s.e, p.m);
      if (p.sec) secousse(M, p.sec);
      if (p.zone) S1.zoneNouvelle(f, f.x, f.z, r * (p.zone.rr || 0.8), Object.assign({ c: p.c, c2: p.c2 }, p.zone), s.e);
      st.bonds.splice(i, 1);
    }
  }

  // ---------- chaine : éclair qui saute d'un ennemi à l'autre ----------
  DEF.chaine = { n: 3, portee: 11, saut: 6.5, m: 0.62, decay: 0.92, delai: 0.11, stun: 0.4, lent: 0, c: C.ECL, c2: C.NEIGE };
  function cChaine(f, v, p, e, M) {
    const A = api(), ens = A.ennemis(f), n = Math.min(6, p.n + e.bonus), deja = []; let cx = f.x, cz = f.z, last = null;
    for (let k = 0; k < n; k++) {
      let b = null, md = k === 0 ? p.portee * e.t : p.saut * e.t;
      if (k === 0 && v.cible && !v.cible.ko) { b = v.cible; }
      else for (let i = 0; i < ens.length; i++) { const t = ens[i]; if (t.ko || deja.indexOf(t) >= 0 || !t.vu[f.equipe]) continue; const d = Math.hypot(t.x - cx, t.z - cz); if (d < md) { md = d; b = t; } }
      if (!b) { if (last && !last.ko) b = last; else break; }   // plus personne d'autre : l'éclair frappe encore celui-ci
      if (deja.indexOf(b) < 0) deja.push(b);
      const t = b, x0 = cx, z0 = cz, dm = p.m * Math.pow(p.decay, k) * e.p;
      A.plan(k * p.delai, () => {
        arc(M, x0, z0, t.x, t.z, p.c, 0.3, 0.3, 1.2); arc(M, x0, z0, t.x, t.z, p.c2, 0.13, 0.22, 1.25);
        A.eclair(x0, z0, t.x, t.z, p.c);
        touche(f, t, dm); if (p.stun) etourdir(M, t, p.stun * e.p); if (p.lent) A.ralentir(t, p.lent);
        A.particules(t.x, t.z, p.c, 10, 5, 3.5); A.particules(t.x, t.z, p.c2, 5, 4, 4); A.anneau(t.x, t.z, 1.9 * e.t, p.c2, 0.3);
      });
      cx = t.x; cz = t.z; last = t;
    }
    A.anneau(f.x, f.z, f.r * 2.6, p.c, 0.3);
    if (!deja.length) { const x2 = f.x + v.dx * p.portee * 0.6, z2 = f.z + v.dz * p.portee * 0.6; arc(M, f.x, f.z, x2, z2, p.c, 0.3, 0.3, 1.2); A.eclair(f.x, f.z, x2, z2, p.c); }
  }

  // ---------- orage : coups de foudre / glaçons qui tombent ----------
  DEF.orage = { ou: "cible", n: 6, r: 1.5, etal: 4, avert: 0.55, delai: 0.17, m: 0.55, stun: 0.35, lent: 0, sec: 0, c: C.ECL, c2: C.NEIGE };
  function colonne(M, x, z, r, c, c2) {
    const st = etat(M); let o = null;
    for (let i = 0; i < st.cols.length; i++) if (!st.cols[i].act) { o = st.cols[i]; break; }
    if (!o) return;
    o.act = true; o.t = 0; o.dur = 0.34; o.r = r * 0.55; o.g.visible = true; o.g.position.set(x, 8.5, z); o.a.material.color.setHex(c); o.b.material.color.setHex(c2);
    o.a.scale.set(o.r, 17, o.r); o.b.scale.set(o.r * 0.4, 17, o.r * 0.4);
  }
  function cOrage(f, v, p, e, M) {
    const A = api(), L0 = S1.lieu(M, f, v, p, e), n = Math.min(10, p.n + e.bonus), r = p.r * Math.sqrt(e.t), et = p.etal * e.t;
    A.anneau(L0[0], L0[1], et, p.c2, 0.4);
    for (let k = 0; k < n; k++) {
      const an = Math.random() * 6.283, rr = k === 0 ? 0 : Math.sqrt(Math.random()) * et, pt = k === 0 ? [L0[0], L0[1]] : dansArene(M, L0[0] + Math.cos(an) * rr, L0[1] + Math.sin(an) * rr);
      A.plan(k * p.delai, () => { S1.zoneNouvelle(f, pt[0], pt[1], r, { dur: p.avert, ti: 9, m: 0, fin: 0, c: p.c, c2: p.c2 }, e); });
      A.plan(k * p.delai + p.avert, () => {
        colonne(M, pt[0], pt[1], r, p.c, p.c2); A.anneau(pt[0], pt[1], r * 1.5, p.c, 0.35); A.particules(pt[0], pt[1], p.c, 10, 6, 5); A.particules(pt[0], pt[1], p.c2, 6, 4, 6);
        if (p.sec) secousse(M, p.sec);
        const ens = A.ennemis(f);
        for (let i = 0; i < ens.length; i++) {
          const t = ens[i]; if (t.ko) continue; if (Math.hypot(t.x - pt[0], t.z - pt[1]) > r + t.r * 0.6) continue;
          touche(f, t, p.m * e.p); if (p.stun) etourdir(M, t, p.stun * e.p); if (p.lent) A.ralentir(t, p.lent);
        }
      });
    }
  }

  // ---------- embuscade : discret et rapide, puis bond sur l'ennemi le plus proche ----------
  DEF.embuscade = { dur: 1.7, vit: 1.4, atk: 1.15, m: 2.0, c: C.ARGENT, c2: C.NEIGE };
  function cEmbuscade(f, v, p, e, M) {
    const st = etat(M), A = api(); let s = null;
    for (let i = 0; i < st.embs.length; i++) if (st.embs[i].f === f) s = st.embs[i];
    if (!s) { s = { f, vit0: f.vit, atk0: f.atk }; st.embs.push(s); }
    s.p = p; s.e = e; s.t = 0; s.dur = p.dur * (0.9 + 0.1 * e.stade); s.pop = 0;
    f.vit = s.vit0 * (1 + (p.vit - 1) * e.p); f.atk = s.atk0 * (1 + (p.atk - 1) * e.p);
    A.anneau(f.x, f.z, f.r * 3, p.c, 0.5); A.particules(f.x, f.z, p.c2, 14, 3, 4);
  }
  function majEmbs(M, dt, st) {
    const A = api();
    for (let i = st.embs.length - 1; i >= 0; i--) {
      const s = st.embs[i], f = s.f, p = s.p; s.t += dt;
      if (s.t >= s.dur || f.ko) {
        f.vit = s.vit0; f.atk = s.atk0; st.embs.splice(i, 1);
        if (!f.ko) {   // le bond : vers l'ennemi le plus proche
          let b = null, bd = 1e9; const ens = A.ennemis(f);
          for (let j = 0; j < ens.length; j++) { const t = ens[j]; if (t.ko) continue; const d = Math.hypot(t.x - f.x, t.z - f.z); if (d < bd) { bd = d; b = t; } }
          if (b && bd > 0.3) { A.foncer(f, (b.x - f.x) / bd, (b.z - f.z) / bd, p.m * s.e.p); A.anneau(f.x, f.z, f.r * 3.2, p.c, 0.4); A.anneau(f.x, f.z, f.r * 2, p.c2, 0.3); A.particules(f.x, f.z, p.c2, 14, 6, 3); }
        }
        continue;
      }
      f.vu[1 - f.equipe] = false; f.vuParEnnemi = false; f.revele = 0; f.furtifT = 0.25;   // Codeur 287 : furtifT = l'IA ennemie ne le voit plus non plus (sauf de très près : arene-ia.js)
      s.pop -= dt; if (s.pop <= 0) { s.pop = 0.28; A.anneau(f.x, f.z, f.r * 2.2, p.c, 0.5); }
      if (Math.random() < 0.7) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1.2, 2.5);
    }
  }

  // ---------- tempete : « Tempête d'acier » du Supergiga ----------
  DEF.tempete = { m: 0.42, push: 7, stun: 0.5, lent: 1.0, c: C.AZUR, c2: C.NEIGE };
  function cTempete(f, v, p, e, M) {
    const st = etat(M), A = api(), stade = e.stade, nb = 2 + stade, ec = 0.3, x = f.x, z = f.z;
    const R0 = 5.2 + 1.1 * (stade - 1);   // Codeur 287 : 7 + 1,6 par stade avant (jusqu'à 16,8 m : toute la hauteur du terrain) ; maintenant 5,2 à 8,5 m, et jusqu'à 12 m pour la dernière onde
    f.atkT = 1.0; f.inv = Math.max(f.inv, 0.5); f.fonceT = 0;
    // les poings plantés : un cratère lumineux sous lui, des arcs au sol, la caméra qui tremble
    S1.zoneNouvelle(f, x, z, Math.max(3.4, f.r * 1.5) + stade * 0.4, { dur: 0.8 + nb * ec + 0.5, ti: 9, m: 0, fin: 0, c: p.c, c2: p.c2 }, e);
    secousse(M, 0.55); A.particules(x, z, p.c2, 16, 8, 6); A.particules(x, z, p.c, 12, 6, 7);
    for (let k = 0; k < nb; k++) {
      A.plan(k * ec, () => {
        if (f.ko) return;
        let w = null; for (let i = 0; i < st.vagues.length; i++) if (!st.vagues[i].act) { w = st.vagues[i]; break; } if (!w) return;
        const R = R0 + 0.7 * k, sp = 15 + 1.5 * k;
        w.act = true; w.f = f; w.x = x; w.z = z; w.t = 0; w.v = sp; w.R = R; w.m = p.m * e.p; w.push = p.push; w.stun = p.stun + 0.08 * stade; w.lent = p.lent; w.hit = {}; w.e = e; w.c = p.c; w.c2 = p.c2;
        for (const m of [w.d, w.a]) m.material.color.setHex(k % 2 ? p.c2 : p.c); w.b.material.color.setHex(k % 2 ? p.c : p.c2);
        w.g.visible = true; w.g.position.set(x, 0.12, z); w.g.scale.set(f.r, 1, f.r);
        secousse(M, 0.32 + 0.04 * stade);
        for (let q = 0; q < 6; q++) { const an = (q / 6 + k * 0.09) * 6.283, L1 = R * 0.5; arc(M, x + Math.cos(an) * f.r, z + Math.sin(an) * f.r, x + Math.cos(an + 0.15) * L1, z + Math.sin(an + 0.15) * L1, q % 2 ? p.c2 : p.c, 0.2, 0.3, 0.5); }
        A.particules(x, z, p.c, 8, 8, 3); A.particules(x, z, p.c2, 6, 9, 4);
      });
    }
    f.super = -60;   // temps de charge plus long : il faudra environ 60 % de coups en plus pour la refaire
  }
  function majVagues(M, dt, st) {
    const A = api();
    for (let i = 0; i < st.vagues.length; i++) {
      const w = st.vagues[i]; if (!w.act) continue;
      w.t += dt; const r = w.t * w.v, f = w.f;
      if (r >= w.R + 1 || !f) { w.act = false; w.g.visible = false; continue; }
      const q = r / w.R, fade = q < 0.75 ? 1 : Math.max(0, (1 - q) / 0.25 + 0.0);
      w.g.scale.set(r, 1, r); w.d.material.opacity = 0.22 * fade; w.a.material.opacity = 0.95 * fade; w.b.material.opacity = fade;
      const ens = A.ennemis(f);
      for (let j = 0; j < ens.length; j++) {
        const t = ens[j]; if (t.ko || w.hit[t.id]) continue; const dx = t.x - w.x, dz = t.z - w.z, d = Math.hypot(dx, dz);
        if (d > r + t.r * 0.6) continue;
        w.hit[t.id] = true;
        const s0 = f.super; A.blesser(f, t, w.m); f.super = s0;   // les ondes ne remplissent pas la jauge
        A.pousser(t, dx / (d || 1), dz / (d || 1), w.push); if (w.lent) A.ralentir(t, w.lent); etourdir(M, t, w.stun);
        arc(M, f.x, f.z, t.x, t.z, w.c, 0.34, 0.35, 1.3); arc(M, f.x, f.z, t.x, t.z, w.c2, 0.14, 0.28, 1.35); A.eclair(f.x, f.z, t.x, t.z, w.c2);
        A.particules(t.x, t.z, w.c, 10, 5, 4); A.particules(t.x, t.z, w.c2, 6, 4, 5); A.anneau(t.x, t.z, 2.2, w.c2, 0.3);
      }
    }
  }

  // ---------- chaque image ----------
  function majEffets3(M, dt) {
    const st = P3, A = api();
    // les étourdis : plus de déplacement propre, plus d'attaque ; des étoiles tournent au-dessus d'eux
    for (let i = st.stuns.length - 1; i >= 0; i--) {
      const s = st.stuns[i], t = s.t; s.left -= dt;
      if (t.ko || s.left <= 0) { st.stuns.splice(i, 1); continue; }
      const k = Math.exp(-9 * dt), kx = t.kx / k, kz = t.kz / k;
      t.x -= (t.vx - kx) * dt; t.z -= (t.vz - kz) * dt;   // on annule seulement son propre mouvement (la poussée reste)
      t.cd = Math.max(t.cd, 0.3); t.mx = 0; t.mz = 0;
      s.a -= dt; if (s.a <= 0) { s.a = 0.18; A.particules(t.x, t.z, 0xfff27a, 2, 1.4, 2); }
    }
    for (let i = 0; i < st.cols.length; i++) {
      const o = st.cols[i]; if (!o.act) continue; o.t += dt;
      if (o.t >= o.dur) { o.act = false; o.g.visible = false; continue; }
      const k = o.t / o.dur, s = 1 + k * 0.5; o.a.material.opacity = 0.55 * (1 - k); o.b.material.opacity = 1 - k * k;
      o.a.scale.set(o.r * s, 17, o.r * s);
    }
    for (let i = 0; i < st.arcs.length; i++) {
      const o = st.arcs[i]; if (!o.act) continue; o.t += dt;
      if (o.t >= o.dur) { o.act = false; o.m.visible = false; continue; }
      o.m.material.opacity = (o.t < 0.06 ? 1 : 1 - (o.t - 0.06) / (o.dur - 0.06)) * (Math.random() < 0.3 ? 0.55 : 1);
    }
    majBonds(M, dt, st); majEmbs(M, dt, st); majVagues(M, dt, st);
  }
  LAN.cri = cCri; LAN.vol = cVol; LAN.bondir = cBondir; LAN.chaine = cChaine; LAN.orage = cOrage; LAN.embuscade = cEmbuscade; LAN.tempete = cTempete;
  const prev = W.SUPERS_MAJ;
  W.SUPERS_MAJ = function (M, dt) {
    if (prev) prev(M, dt);
    if (!M || !M.sc || !P3 || P3.sc !== M.sc || !W.ARENE) return;
    try { majEffets3(M, dt); } catch (er) { console.error(er); }
  };
  W.SUPERS.v3 = true; W.SUPERS.etat3 = () => P3;   // pour les essais

  // =====================================================================================================
  // LA TABLE : famille (petite forme) -> nom, gabarit, réglages
  // =====================================================================================================
  // ---------- ÉLECTRIQUE (23) ----------
  S("Étincelou",    "Poil qui crépite",          "chaine",  { c: C.ELEC, c2: C.CLAIR, n: 3, m: 0.62 }, "cible", 10);
  S("Voltinet",   "Cornes chargées",           "ruee",    { c: C.ELEC, c2: C.ECL, m: 1.8, fin: { r: 4, m: 0.6, push: 8 } });
  S("Ampérin",    "Décharge d'anguille",       "rayon",   { c: C.AZUR, c2: C.ECL, len: 9, w: 1.3, dur: 1.1, m: 0.24, ti: 0.12, lent: 0.8 });
  S("Voltilume",   "Clignotement des lucioles", "suivi",   { c: C.ECL, c2: C.CLAIR, n: 5, m: 0.62, vit: 7.5, s: 0.7 });
  S("Statinou",   "Laine qui picote",          "aura",    { c: C.ELEC, c2: C.CLAIR, r: 4, dur: 4.2, m: 0.27, repousse: 2.6 });
  S("Grésillon",  "Piquants qui grésillent",   "salve",   { c: C.ELEC, c2: C.ECL, n: 8, ang: 2.5, m: 0.5, vit: 14, dur: 0.8, forme: "pointe", pierce: true });
  S("Tonnerin",   "Grondement d'orage",        "orage",   { c: C.ECL, c2: C.CLAIR, n: 5, r: 1.6, etal: 3.8, m: 0.6, stun: 0.5, sec: 0.18 }, "groupe", 9);
  S("Éclairot",   "Sprint éclair",             "ruee",    { c: C.ELEC, c2: C.CLAIR, m: 1.9, traine: "part" });
  S("Dynamou",    "Carapace chargée",          "bouclier",{ c: C.ELEC, c2: C.CLAIR, n: 4, r: 2.3, dur: 4.2, m: 0.4, inv: 0.7, forme: "gemme" });
  S("Zigzou",     "Zigzag du furet",           "rebond",  { c: C.ECL, c2: C.ELEC, n: 2, ang: 0.5, m: 0.6, vit: 15, dur: 2.3, rebonds: 5, s: 1.2 });
  S("Canarillon", "Trille éclatante",          "cri",     { c: C.ECL, c2: C.CLAIR, r: 5.6, m: 0.9, push: 4, stun: 0.7, vagues: 2 }, "groupe", 5.4);
  S("Pardillon",  "Bond tacheté",              "bondir",  { c: C.OR, c2: C.ECL, d: 7.5, haut: 3.2, r: 3.2, m: 1.7, push: 6 }, "ruee", 9);
  S("Servalou",   "Grand bond d'oreilles",     "bondir",  { c: C.ELEC, c2: C.NEIGE, d: 9.5, haut: 4.8, dur: 0.75, r: 3.4, m: 1.8, push: 7, stun: 0.6 }, "ruee", 10.5);
  S("Mangouti",   "Esquive mordante",          "ruee",    { c: C.ELEC, c2: C.NEIGE, m: 1.7, traine: "part", fin: { r: 3.6, m: 0.5, push: 5 } });
  S("Gazillon",   "Sauts de gazelle",          "rebond",  { c: C.ELEC, c2: C.CLAIR, n: 3, ang: 0.9, m: 0.55, vit: 14, dur: 2.2, rebonds: 4, s: 1.1 });
  S("Dorillon",   "Saut doré",                 "bondir",  { c: C.OR, c2: C.CLAIR, d: 5.5, haut: 2.4, r: 3.0, m: 1.5, push: 5, lent: 0.8 }, "ruee", 7);
  S("Loriolet",   "Chant flûté",               "cri",     { c: C.ELEC, c2: C.CLAIR, r: 6, m: 0.7, push: 3, stun: 0.6, vagues: 3 }, "groupe", 5.8);
  S("Citrillon",  "Éclat des ailes",           "pluie",   { c: C.ELEC, c2: C.CLAIR, ou: "soi", n: 7, etal: 4.6, r: 1.5, m: 0.5 });
  S("Barbillon",  "Choc de barbillon",         "chaine",  { c: C.AZUR, c2: C.CLAIR, n: 3, saut: 6, m: 0.66, stun: 0.45 }, "cible", 10);
  S("Tarsinou",   "Bond de tarsier",           "bondir",  { c: C.ELEC, c2: C.CLAIR, d: 6.5, haut: 3.6, r: 3.0, m: 1.6, push: 5, stun: 0.5, sur: true }, "ruee", 8);
  S("Cacatin",    "Cri du cacatoès",           "cri",     { c: C.ELEC, c2: C.NEIGE, r: 6.6, m: 1.2, push: 6, stun: 1.0, vagues: 2, sec: 0.25 }, "groupe", 6.3);
  S("Chardinou",  "Chardons électriques",      "piege",   { c: C.VIOLET, c2: C.ECL, n: 4, m: 1.0, r: 1.9, etal: 3.2, forme: "pointe", lent: 1.3 });
  S("Zigzinou",   "Galop de foudre",           "ruee",    { c: C.ELEC, c2: C.AZUR, m: 2.0, traine: "zone", zr: 1.5, zm: 0.26, zl: 0.5, fin: { r: 5, m: 0.8, push: 9, vagues: 1 } });

  // ---------- MÉTAL (24) ----------
  S("Boulonnet",  "Charge du rhinocéros",      "ruee",    { c: C.ACIER, c2: C.ARGENT, m: 2.1, fin: { r: 4.2, m: 0.65, push: 11 } });
  S("Lucanin",    "Grandes mâchoires",         "rayon",   { c: C.ACIER, c2: C.ARGENT, len: 5, w: 1.9, balaie: 2.4, dur: 0.8, m: 0.3, ti: 0.1, push: 3 }, "cible", 5.2);
  S("Ferrolin",   "Hurlement d'acier",         "cri",     { c: C.ACIER, c2: C.ARGENT, r: 6, m: 1.0, push: 5, stun: 0.6, vagues: 2 }, "groupe", 5.8);
  S("Cuivrot",    "Bond du lynx",              "bondir",  { c: C.CUIVRE, c2: C.OR, d: 8.5, haut: 3.4, r: 3.2, m: 1.7, push: 6 }, "ruee", 9.5);
  S("Lamelot",    "Faux de la mante",          "rayon",   { c: C.ARGENT, c2: C.NEIGE, len: 6.2, w: 1.2, balaie: 3.1, dur: 0.8, m: 0.3, ti: 0.1 }, "cible", 6.2);
  S("Aimantin",   "Aimant joueur",             "tourbillon", { c: 0xd85050, c2: 0x6a9aef, r: 4.3, dur: 3.4, m: 0.26, attire: 3.6 });
  S("Clochin",    "Cri de cloche",             "cri",     { c: C.OR, c2: C.NEIGE, r: 6.5, m: 1.0, push: 5, stun: 0.9, vagues: 3, sec: 0.2 }, "groupe", 6.2);
  S("Étainot",    "Tambour sur la poitrine",   "cri",     { c: C.ACIER, c2: C.NEIGE, r: 5.2, m: 1.3, push: 9, stun: 0.5, vagues: 1, sec: 0.3 }, "defense", 4.2);
  S("Chromel",    "Écailles miroir",           "bouclier",{ c: C.ARGENT, c2: C.GLACE, n: 5, r: 2.2, dur: 4.2, m: 0.38, inv: 0.8, forme: "gemme" });
  S("Picoron",    "Roulement du pic",          "salve",   { c: C.ACIER, c2: C.ARGENT, n: 6, ang: 0.45, delai: 0.08, m: 0.5, vit: 20, dur: 0.7, forme: "pointe", pierce: true });
  S("Ratonnet",   "Mains adroites",            "vol",     { c: C.ACIER, c2: C.OR, reach: 6.2, m: 0.9, jauge: 40, soin: 0.05 }, "cible", 6.2);
  S("Chartrin",   "Patte de velours",          "embuscade", { c: C.ACIER, c2: C.ARGENT, dur: 1.7, vit: 1.4, atk: 1.15, m: 2.0 }, "cible", 9);
  S("Oryxinet",   "Cornes en lance",           "rayon",   { c: C.ARGENT, c2: C.ACIER, len: 9.5, w: 1.1, dur: 0.9, m: 0.32, ti: 0.12, push: 3 });
  S("Bufflon",    "Ruée du troupeau",          "ruee",    { c: C.ACIER, c2: C.CUIVRE, m: 2.1, traine: "zone", zr: 1.6, zm: 0.3, zl: 0.6, fin: { r: 5, m: 0.8, push: 11 } });
  S("Corneillon", "Bec cendré",                "vol",     { c: C.ACIER, c2: C.NEIGE, reach: 7, m: 0.8, jauge: 34, soin: 0.04, lent: 0.8 }, "cible", 7);
  S("Thonillon",  "Torpille argentée",         "ruee",    { c: C.ARGENT, c2: C.AZUR, m: 2.0, traine: "part" });
  S("Lunillon",   "Disque de lune",            "rebond",  { c: C.ARGENT, c2: C.NEIGE, n: 1, m: 0.85, vit: 13, dur: 2.7, rebonds: 5, s: 2.2, forme: "gemme" });
  S("Trompinet",  "Écrasement",                "bondir",  { c: C.ACIER, c2: C.CUIVRE, d: 3.5, min: 1.5, haut: 2.2, r: 4.4, m: 1.9, push: 10, stun: 0.5, sec: 0.3 }, "defense", 4.5);
  S("Héronin",    "Bec-lance",                 "rayon",   { c: C.ARGENT, c2: C.GLACE, len: 11.5, w: 0.8, dur: 0.9, m: 0.36, ti: 0.12 });
  S("Sardillon",  "Banc argenté",              "suivi",   { c: C.ARGENT, c2: C.AZUR, n: 7, m: 0.45, vit: 8.5, s: 0.55 });
  S("Ragondinet", "Coup d'incisives",          "salve",   { c: C.CUIVRE, c2: C.NEIGE, n: 3, ang: 0.4, delai: 0.1, m: 0.8, vit: 16, forme: "pointe", s: 1.1 });
  S("Ibisel",     "Bec courbe",                "suivi",   { c: C.ARGENT, c2: C.ROSE, n: 4, m: 0.7, vit: 8, forme: "feuille", s: 1.0 });
  S("Prêlinou",   "Tiges d'acier",             "piege",   { c: C.ACIER, c2: C.PRE, n: 5, m: 0.95, r: 1.7, etal: 3.4, forme: "pointe", lent: 1.4 });
  S("Écaillot",   "Armure miroir",             "bouclier",{ c: C.ARGENT, c2: C.AZUR, n: 6, r: 2.8, dur: 4.6, m: 0.42, inv: 1.0, forme: "gemme", s: 1.5 });

  // ---------- GLACE (25) ----------
  S("Givrou",     "Souffle moustachu",         "rayon",   { c: C.GLACE, c2: C.NEIGE, len: 7.5, w: 1.5, dur: 1.2, m: 0.22, ti: 0.12, lent: 1.6 });
  S("Flocounet",  "Poudre de givre",           "brume",   { c: C.GLACE, c2: C.NEIGE, r: 3.6, dur: 4, m: 0.16, lent: 1.8 });
  S("Glaçonnet",  "Toboggan de manchot",       "ruee",    { c: C.GLACE, c2: C.NEIGE, m: 1.8, traine: "part", fin: { r: 4.2, m: 0.6, push: 7, lent: 1.2, vagues: 1 } });
  S("Musquet",    "Coup de front glacé",       "ruee",    { c: C.GIVRE, c2: C.NEIGE, m: 2.0, fin: { r: 4.4, m: 0.65, push: 10, lent: 1.0 } });
  S("Morsinet",   "Défenses blanches",         "salve",   { c: C.NEIGE, c2: C.GLACE, n: 2, ang: 0.5, m: 0.9, vit: 18, dur: 0.7, forme: "pointe", s: 1.5, pierce: true, lent: 0.8 });
  S("Neigeron",    "Plongeon dans la neige",    "bondir",  { c: C.GLACE, c2: C.NEIGE, d: 8, haut: 3, r: 3.2, m: 1.6, push: 5, lent: 1.2, zone: { dur: 2.8, ti: 0.5, m: 0.12, lent: 1.4, rr: 0.9 } }, "ruee", 9);
  S("Stalactin",  "Stalactites qui tombent",   "orage",   { c: C.GIVRE, c2: C.NEIGE, n: 6, r: 1.5, etal: 4, m: 0.6, stun: 0, lent: 1.6 }, "groupe", 9);
  S("Hermelin",   "Bonds d'hermine",           "rebond",  { c: C.NEIGE, c2: C.GLACE, n: 2, ang: 0.5, m: 0.6, vit: 15, dur: 2.3, rebonds: 4, s: 1.2 });
  S("Polarin",    "Grosse patte froide",       "bondir",  { c: C.GIVRE, c2: C.NEIGE, d: 3.5, min: 1.6, haut: 2.0, r: 4.4, m: 1.5, push: 8, lent: 2.0, sec: 0.2 }, "defense", 4.5);
  S("Cristigel",  "Vague froide",              "cri",     { c: C.GIVRE, c2: C.NEIGE, r: 7, m: 1.2, push: 7, lent: 1.8, vagues: 3 }, "groupe", 6.6);
  S("Poudrin",    "Bond poudreux",             "bondir",  { c: C.NEIGE, c2: C.GLACE, d: 7, haut: 3, r: 3.2, m: 1.5, push: 5, lent: 1.2 }, "ruee", 8.5);
  S("Lagopin",    "Envol dans la poudreuse",   "tourbillon", { c: C.NEIGE, c2: C.GLACE, r: 3.8, dur: 3.2, m: 0.22, attire: 2.8, lent: 1.0 });
  S("Bélugnet",   "Écho du béluga",            "cri",     { c: C.GIVRE, c2: C.NEIGE, r: 8.5, m: 0.5, push: 2, lent: 1.0, reveal: 3.2, vagues: 4 }, "groupe", 8);
  S("Rennillon",  "Traîneau de givre",         "ruee",    { c: C.GLACE, c2: C.NEIGE, m: 1.9, traine: "zone", zr: 1.7, zm: 0.22, zl: 1.8, fin: { r: 4.8, m: 0.6, push: 8, lent: 1.6, vagues: 1 } });
  S("Huskillon",  "Meute de givre",            "suivi",   { c: C.NEIGE, c2: C.GIVRE, n: 5, m: 0.62, vit: 8.5, s: 0.9, lent: 0.8 });
  S("Oncillon",   "Bond de l'once",            "embuscade", { c: C.NEIGE, c2: C.GIVRE, dur: 1.9, vit: 1.4, atk: 1.2, m: 2.1 }, "cible", 9);
  S("Macanet",    "Boule de neige",            "salve",   { c: C.NEIGE, c2: C.GLACE, n: 1, m: 1.5, rayon: 2.2, s: 3.2, vit: 14, dur: 0.95, pierce: true, push: 6, lent: 1.2 }, "cible", 11);
  S("Oiflocon",   "Vol en V givré",            "salve",   { c: C.NEIGE, c2: C.GIVRE, n: 5, ang: 0.8, m: 0.62, vit: 13, dur: 0.9, forme: "feuille", s: 1.2, pierce: true, lent: 0.8 });
  S("Lemmin",     "Ronde de lemmings",         "orbite",  { c: C.GLACE, c2: C.NEIGE, n: 6, r: 2.4, dur: 4.2, m: 0.36, vang: 4, s: 0.9 });
  S("Eidillon",   "Bain de duvet",             "soin",    { c: C.NEIGE, c2: C.GLACE, r: 4.4, heal: 0.034, lent: 0.7 });
  S("Otarillon",  "Bond d'otarie",             "bondir",  { c: C.GIVRE, c2: C.NEIGE, d: 6.5, haut: 2.8, r: 3.4, m: 1.6, push: 6, lent: 1.0 }, "ruee", 8);
  S("Sapinou",    "Neige du sapin",            "pluie",   { c: C.NEIGE, c2: C.PRE, ou: "soi", n: 8, etal: 5, r: 1.5, m: 0.5, lent: 0.8 });
  S("Édelinou",   "Étoiles des neiges",        "bouclier",{ c: C.NEIGE, c2: C.OR, n: 5, r: 2.3, dur: 4.2, m: 0.36, inv: 0.6, forme: "etoile" });
  S("Banquillon", "Banquise qui s'élève",      "mare",    { c: C.GLACE, c2: C.NEIGE, d: 4.5, r: 5, dur: 5, m: 0.26, lent: 2.0 });
  S("Givrinou",   "Tourbillon d'aurore",       "rayon",   { c: C.GIVRE, c2: C.ROSE, len: 9, w: 1.4, dur: 2.0, balaie: 6.283, m: 0.22, ti: 0.12, lent: 1.2 }, "defense", 7);

  // ---------- SUPERGIGA : Rivetin > Engrenot > Titanor > Colossium (Métal + Électrique) ----------
  S("Rivetin",    "Tempête d'acier",           "tempete", { c: C.AZUR, c2: C.NEIGE, ou: "soi", r: 6.5, m: 0.42, push: 7, stun: 0.5, lent: 1.0 }, "groupe", 6.5);
})();
