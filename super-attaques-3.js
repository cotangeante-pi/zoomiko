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
//   tempete    (Supergiga : se cabre et se charge, frappe le sol des deux poings, ondes de choc en anneaux, fissures, éclairs du ciel en zigzag, débris, dôme électrique pour Colossium ; Codeur 312)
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
  function secousse(M, s) {   // Codeur 312 : respecte « mouvements réduits » et SENSATION.actif (comme secousseMixte de arene.js)
    try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return; if (W.SENSATION && W.SENSATION.actif === false) return; } catch (e) { return; }
    M.secousse = Math.max(M.secousse || 0, s);
  }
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
  // Codeur 312 : tout le visuel est refait (les dégâts, la poussée, l'étourdissement, le ralentissement et les rayons des ondes sont ceux du Codeur 281 ; seul le départ des ondes est décalé de la durée de la charge).
  //   1. CHARGE (0,5 à 0,6 s) : le robot se cabre (le modèle lit objet.userData.superPose, voir modeles-majestueux.js), bobines qui s'allument, boule d'énergie qui grossit, anneaux qui se resserrent, arcs qui crépitent autour de lui, léger grondement de la caméra
  //   2. FRAPPE : les deux poings sur le sol : flash, colonne de lumière, onde de choc en anneaux (les ondes du jeu), fissures lumineuses qui rayonnent, arcs au ras du sol, débris de métal, étincelles bleues et dorées, secousse de caméra
  //   3. ÉCLAIRS : des éclairs bleu-blanc (parfois dorés) tombent du ciel en zigzag dans la zone (visuel seulement)
  //   4. COLOSSIUM : un dôme électrique couvre la zone, des arcs courent dessus, puis une dernière pluie d'éclairs et un grand flash
  // Plus le stade est haut, plus tout est grand et nombreux (TP). Durée totale : 2,0 s (Rivetin) à 2,45 s (Colossium). Réserves faites une fois par match (à la première Tempête), géométries partagées, tout est caché à la fin.
  DEF.tempete = { m: 0.42, push: 7, stun: 0.5, lent: 1.0, c: C.AZUR, c2: C.NEIGE };
  const TP = [null,
    { nb: 3, ciel: 3, fiss: 5, deb: 8, sec: 1.0, tc: 0.5, dome: false, fin: 1.5 },
    { nb: 4, ciel: 5, fiss: 7, deb: 12, sec: 1.4, tc: 0.5, dome: false, fin: 1.6 },
    { nb: 5, ciel: 8, fiss: 10, deb: 16, sec: 1.8, tc: 0.55, dome: false, fin: 1.7 },
    { nb: 6, ciel: 14, fiss: 14, deb: 22, sec: 2.4, tc: 0.6, dome: true, fin: 1.85 }];
  const EC = 0.22;   // secondes entre deux ondes (0,3 avant : plus serré pour tenir en 2,5 s)
  const UP = new THREE.Vector3(0, 1, 0), vD = new THREE.Vector3(), vU = new THREE.Vector3(), vV = new THREE.Vector3();
  const lisse = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function tpool(M) {
    const st = etat(M); if (st.tp) return st.tp;
    const sc = M.sc, T = st.tp = { seqs: [], bolts: [], slots: [], fiss: [], fn: 0, fa: -1, debris: [], flashs: [] };
    if (!G3.sph) { G3.sph = new THREE.SphereGeometry(1, 14, 9); G3.dome = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); }
    const bm = (c, o, add, wire) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, wireframe: !!wire });
    const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; sc.add(m); return m; };
    T.halo = [bm(C.AZUR, 0.65, true), bm(C.OR, 0.7, true)]; T.core = bm(0xffffff, 1);
    for (let i = 0; i < 190; i++) T.slots.push({ h: mk(G3.boite, T.halo[0]), c: mk(G3.boite, T.core), used: false });
    for (let i = 0; i < 40; i++) T.bolts.push({ act: false, t: 0, dur: 0.3, w: 0.3, amp: 1, rj: 0, slots: null, pts: null, p: [0, 0, 0, 0, 0, 0] });
    T.mFC = bm(0xfff3c0, 1, true); T.mFG = bm(C.AZUR, 0.55, true);
    for (let i = 0; i < 36; i++) T.fiss.push({ g: mk(G3.boite, T.mFG), c: mk(G3.boite, T.mFC) });
    const md = [new THREE.MeshPhongMaterial({ color: 0x9aa7b8, specular: 0xffffff, shininess: 90 }), new THREE.MeshPhongMaterial({ color: 0x46546a, specular: 0x99aabb, shininess: 60 }), new THREE.MeshPhongMaterial({ color: 0xe6b73c, specular: 0xfff0b8, shininess: 120, emissive: 0x2a1c00 })];
    for (let i = 0; i < 36; i++) { const m = mk(G3.boite, md[i % 3]); m.castShadow = false; T.debris.push({ m, act: false, t: 0, life: 1, vx: 0, vy: 0, vz: 0, s: 1, wx: 0, wy: 0 }); }
    for (let i = 0; i < 8; i++) { const m = mk(G3.disque, bm(0xffffff, 0.8, true)); m.rotation.x = -Math.PI / 2; T.flashs.push({ m, act: false, t: 0, dur: 0.3, R: 5, op: 0.7 }); }
    T.glow = mk(G3.sph, bm(0x9fe4ff, 0.5, true)); T.glow2 = mk(G3.sph, bm(0xffffff, 0.6, true));
    T.dome = mk(G3.dome, bm(C.AZUR, 0.2, true)); T.domeF = mk(G3.dome, bm(0xcfeeff, 0.4, true, true));
    T.brule = mk(G3.disque, bm(0x0b1018, 0.5)); T.brule.rotation.x = -Math.PI / 2; T.bruleT = -1; T.bruleR = 4;
    return T;
  }
  function segment(m, ax, ay, az, bx, by, bz, w) {
    vD.set(bx - ax, by - ay, bz - az); const L = vD.length() || 0.01;
    m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); m.quaternion.setFromUnitVectors(UP, vD.multiplyScalar(1 / L)); m.scale.set(w, L, w);
  }
  function rejoue(b) {   // les points intermédiaires d'un éclair en zigzag (retirés au sort)
    const n = b.slots.length, P = b.p, pts = b.pts;
    vD.set(P[3] - P[0], P[4] - P[1], P[5] - P[2]); vD.multiplyScalar(1 / (vD.length() || 1));
    vU.set(-vD.z, 0, vD.x); if (vU.lengthSq() < 1e-4) vU.set(1, 0, 0); vU.normalize(); vV.crossVectors(vD, vU);
    for (let k = 0; k <= n; k++) {
      const u = k / n, off = b.amp * Math.sin(Math.PI * u) * (k & 1 ? 1 : 0.7), r1 = (Math.random() * 2 - 1) * off, r2 = (Math.random() * 2 - 1) * off * 0.6;
      pts[k * 3] = P[0] + (P[3] - P[0]) * u + vU.x * r1 + vV.x * r2; pts[k * 3 + 1] = P[1] + (P[4] - P[1]) * u + vU.y * r1 + vV.y * r2; pts[k * 3 + 2] = P[2] + (P[5] - P[2]) * u + vU.z * r1 + vV.z * r2;
    }
  }
  function eclair3(M, x1, y1, z1, x2, y2, z2, o) {   // un éclair en zigzag en 3D : o = { n (segments), amp, w (épaisseur), dur, or (halo doré) }
    const T = tpool(M); let b = null;
    for (let i = 0; i < T.bolts.length; i++) if (!T.bolts[i].act) { b = T.bolts[i]; break; }
    if (!b) return;
    const n = o.n || 8, got = [];
    for (let i = 0; i < T.slots.length && got.length < n; i++) if (!T.slots[i].used) got.push(T.slots[i]);
    if (got.length < 3) return;
    for (const s of got) { s.used = true; s.h.material = T.halo[o.or ? 1 : 0]; s.h.visible = s.c.visible = true; }
    b.act = true; b.t = 0; b.dur = o.dur || 0.35; b.w = o.w || 0.3; b.amp = o.amp || 1; b.rj = 0; b.slots = got; b.pts = new Float32Array((got.length + 1) * 3);
    b.p[0] = x1; b.p[1] = y1; b.p[2] = z1; b.p[3] = x2; b.p[4] = y2; b.p[5] = z2; rejoue(b);
  }
  function majBolts(T, dt) {
    for (let j = 0; j < T.bolts.length; j++) {
      const b = T.bolts[j]; if (!b.act) continue; b.t += dt;
      if (b.t >= b.dur) { b.act = false; for (const s of b.slots) { s.used = false; s.h.visible = s.c.visible = false; } continue; }
      b.rj -= dt; if (b.rj <= 0) { b.rj = 0.055; rejoue(b); }
      const k = b.t / b.dur, th = b.w * (k < 0.2 ? 1 : 1 - (k - 0.2) / 0.8 * 0.8) * (0.8 + 0.4 * Math.random()), vis = Math.random() > 0.1, P = b.pts;
      for (let i = 0; i < b.slots.length; i++) {
        const s = b.slots[i]; s.h.visible = s.c.visible = vis;
        segment(s.c, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], P[i * 3 + 3], P[i * 3 + 4], P[i * 3 + 5], th);
        s.h.position.copy(s.c.position); s.h.quaternion.copy(s.c.quaternion); s.h.scale.set(th * 3.6, s.c.scale.y, th * 3.6);
      }
    }
  }
  function flash(T, x, z, R, op, dur) {
    for (const o of T.flashs) if (!o.act) { o.act = true; o.t = 0; o.dur = dur; o.R = R; o.op = op; o.m.visible = true; o.m.position.set(x, 0.09, z); o.m.scale.set(R * 0.5, R * 0.5, 1); return; }
  }
  function debris(T, x, z, vx, vz, vy, s) {
    for (const o of T.debris) if (!o.act) {
      o.act = true; o.t = 0; o.life = 0.9 + Math.random() * 0.4; o.vx = vx; o.vy = vy; o.vz = vz; o.s = s; o.wx = (Math.random() - 0.5) * 14; o.wy = (Math.random() - 0.5) * 14;
      o.m.visible = true; o.m.position.set(x, 0.5, z); o.m.scale.set(s, s * (0.6 + Math.random() * 0.8), s * (0.8 + Math.random() * 0.6)); return;
    }
  }
  function majTempeteFx(T, dt) {
    for (const o of T.flashs) if (o.act) {
      o.t += dt; if (o.t >= o.dur) { o.act = false; o.m.visible = false; continue; }
      const k = o.t / o.dur; o.m.scale.set(o.R * (0.5 + 0.5 * Math.sqrt(k)), o.R * (0.5 + 0.5 * Math.sqrt(k)), 1); o.m.material.opacity = o.op * (1 - k) * (1 - k);
    }
    for (const o of T.debris) if (o.act) {
      o.t += dt; if (o.t >= o.life) { o.act = false; o.m.visible = false; continue; }
      o.vy -= 26 * dt; const m = o.m; m.position.x += o.vx * dt; m.position.z += o.vz * dt; m.position.y += o.vy * dt;
      if (m.position.y < 0.12 && o.vy < 0) { m.position.y = 0.12; o.vy *= -0.35; o.vx *= 0.6; o.vz *= 0.6; o.wx *= 0.5; o.wy *= 0.5; }
      m.rotation.x += o.wx * dt; m.rotation.y += o.wy * dt;
    }
    if (T.fa >= 0) {   // les fissures : elles brillent, vacillent, puis s'éteignent
      T.fa += dt; const k = T.fa, o = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.9;
      if (o <= 0) { T.fa = -1; for (const q of T.fiss) q.g.visible = q.c.visible = false; }
      else { const fl = 0.8 + 0.2 * Math.sin(k * 40) + (Math.random() < 0.1 ? -0.2 : 0); T.mFC.opacity = Math.max(0, Math.min(1, o * fl)); T.mFG.opacity = 0.6 * o * fl; }
    }
    if (T.bruleT >= 0) {
      T.bruleT += dt; const k = T.bruleT; if (k > 1.8) { T.bruleT = -1; T.brule.visible = false; } else { T.brule.material.opacity = 0.5 * (k < 1.0 ? 1 : 1 - (k - 1.0) / 0.8); T.brule.scale.set(T.bruleR * Math.min(1, 0.5 + k * 3), T.bruleR * Math.min(1, 0.5 + k * 3), 1); }
    }
  }
  function fissures(T, x, z, r0, R, n) {
    T.fn = 0; T.fa = 0; for (const q of T.fiss) q.g.visible = q.c.visible = false;
    for (let i = 0; i < n && T.fn + 2 <= T.fiss.length; i++) {
      const an = (i / n) * 6.283 + (Math.random() - 0.5) * 0.35, L = R * (0.55 + 0.45 * Math.random()), c = Math.cos(an), s = Math.sin(an), px = -s, pz = c;
      const kx = (Math.random() - 0.5) * L * 0.25, a = r0, m = r0 + L * 0.5, e = r0 + L;
      const p = [[x + c * a, z + s * a], [x + c * m + px * kx, z + s * m + pz * kx], [x + c * e - px * kx * 0.6, z + s * e - pz * kx * 0.6]];
      for (let j = 0; j < 2; j++) {
        const q = T.fiss[T.fn++], w = 0.28 * (1 - j * 0.35);
        // à plat : une boîte longue posée au sol, tournée vers le point suivant
        const dx = p[j + 1][0] - p[j][0], dz = p[j + 1][1] - p[j][1], L2 = Math.hypot(dx, dz) || 0.01;
        for (const mm of [q.c, q.g]) { mm.position.set((p[j][0] + p[j + 1][0]) / 2, 0.07, (p[j][1] + p[j + 1][1]) / 2); mm.rotation.set(0, Math.atan2(dx, dz), 0); mm.quaternion.setFromEuler(mm.rotation); mm.visible = true; }
        q.c.scale.set(w, 0.05, L2); q.g.scale.set(w * 3.2, 0.03, L2 * 1.04);
      }
    }
  }
  function frappeCiel(M, T, x, z, st, or) {   // un éclair du ciel qui tombe en zigzag au point (x, z)
    const A = api(), col = or ? C.OR : C.AZUR;
    eclair3(M, x + (Math.random() - 0.5) * 5, 25, z + (Math.random() - 0.5) * 3, x, 0.1, z, { n: 9, amp: 1.5 + 0.2 * st, w: 0.26 + 0.05 * st, dur: 0.38, or });
    if (st >= 3 && Math.random() < 0.7) { const bx = x + (Math.random() - 0.5) * 4, bz = z + (Math.random() - 0.5) * 4; eclair3(M, x + (Math.random() - 0.5) * 1.5, 9 + Math.random() * 4, z, bx, 0.1, bz, { n: 5, amp: 0.9, w: 0.14, dur: 0.3, or }); }
    colonne(M, x, z, 0.9 + 0.25 * st, col, C.NEIGE);
    A.anneau(x, z, 1.9 + 0.5 * st, 0xffffff, 0.35, 0.3); A.anneau(x, z, 1.1 + 0.3 * st, col, 0.45, 0.2);
    A.particules(x, z, C.NEIGE, 5 + st, 5, 5); A.particules(x, z, col, 6, 6, 4); if (st >= 3) A.particules(x, z, C.OR, 4, 7, 5, 1.2);
    flash(T, x, z, 1.8 + 0.5 * st, 0.55, 0.3); secousse(M, 0.28 + 0.06 * st);
    if (st >= 2) { const an = Math.random() * 6.283, v = 4 + Math.random() * 3; debris(T, x, z, Math.cos(an) * v, Math.sin(an) * v, 6 + Math.random() * 4, 0.16 + 0.04 * st); }
  }
  function lancerVague(M, st, sq, k) {   // une onde de choc : exactement les réglages du Codeur 281 (rayon 5,2 + 1,1 par stade, +0,7 par onde ; vitesse 15 + 1,5 par onde)
    const A = api(), f = sq.f, p = sq.p, e = sq.e, stade = sq.stade, x = sq.x, z = sq.z;
    let w = null; for (let i = 0; i < st.vagues.length; i++) if (!st.vagues[i].act) { w = st.vagues[i]; break; } if (!w) return;
    const R = sq.R0 + 0.7 * k, sp = 15 + 1.5 * k, or = stade >= 3 && k === sq.cfg.nb - 1;
    w.act = true; w.f = f; w.x = x; w.z = z; w.t = 0; w.v = sp; w.R = R; w.m = p.m * e.p; w.push = p.push; w.stun = p.stun + 0.08 * stade; w.lent = p.lent; w.hit = {}; w.e = e; w.c = or ? C.OR : p.c; w.c2 = p.c2;
    for (const m of [w.d, w.a]) m.material.color.setHex(or ? C.OR : k % 2 ? p.c2 : p.c); w.b.material.color.setHex(or ? C.NEIGE : k % 2 ? p.c : p.c2);
    w.g.visible = true; w.g.position.set(x, 0.12, z); w.g.scale.set(f.r, 1, f.r);
    secousse(M, 0.2 + 0.03 * stade);
    for (let q = 0; q < 6; q++) { const an = (q / 6 + k * 0.09) * 6.283, L1 = R * 0.5; arc(M, x + Math.cos(an) * f.r, z + Math.sin(an) * f.r, x + Math.cos(an + 0.15) * L1, z + Math.sin(an + 0.15) * L1, q % 2 ? p.c2 : p.c, 0.2, 0.3, 0.5); }
    A.particules(x, z, p.c, 8, 8, 3); A.particules(x, z, p.c2, 6, 9, 4);
  }
  function charge(M, T, sq, dt) {   // avant la frappe : boule d'énergie, arcs qui crépitent, anneaux qui se resserrent
    const A = api(), f = sq.f, c = sq.cfg, k = sq.t / c.tc, sz = Math.max(0.7, f.h / 4), r = Math.max(1, f.r);
    T.glow.visible = T.glow2.visible = true;
    const pul = 0.9 + 0.1 * Math.sin(sq.t * 40);
    T.glow.position.set(f.x, f.h * 0.58, f.z); T.glow.scale.setScalar(r * (0.3 + 1.0 * k) * pul); T.glow.material.opacity = 0.1 + 0.25 * k;
    T.glow2.position.copy(T.glow.position); T.glow2.scale.setScalar(r * (0.12 + 0.45 * k) * pul); T.glow2.material.opacity = 0.2 + 0.35 * k;
    if (!sq.r1) { sq.r1 = true; A.anneau(f.x, f.z, r * 0.9, C.AZUR, c.tc * 0.95, r * (4 + sq.stade)); }
    if (!sq.r2 && sq.t > c.tc * 0.35) { sq.r2 = true; A.anneau(f.x, f.z, r * 0.9, C.OR, c.tc * 0.6, r * (3 + sq.stade)); }
    if (sq.stade >= 3 && !sq.r3 && sq.t > c.tc * 0.6) { sq.r3 = true; A.anneau(f.x, f.z, r * 0.9, 0xffffff, c.tc * 0.4, r * (3 + sq.stade)); }
    sq.ca -= dt;
    if (sq.ca <= 0) {
      sq.ca = 0.075 - 0.01 * sq.stade;
      const nb = 1 + (sq.stade >> 1) + (k > 0.6 ? 1 : 0);
      for (let i = 0; i < nb; i++) {
        const an = Math.random() * 6.283, rr = r * (1.2 + Math.random() * 1.0), y1 = f.h * (0.08 + 0.8 * Math.random()), an2 = an + (Math.random() - 0.5) * 1.2;
        eclair3(M, f.x + Math.cos(an) * rr, y1, f.z + Math.sin(an) * rr, f.x + Math.cos(an2) * r * 0.45, f.h * (0.4 + 0.3 * Math.random()), f.z + Math.sin(an2) * r * 0.45, { n: 5, amp: 0.3 * sz * (0.6 + k), w: 0.05 * sz + 0.04, dur: 0.14, or: Math.random() < 0.25 });
      }
      A.particules(f.x, f.z, Math.random() < 0.5 ? C.OR : C.NEIGE, 2, 3 + 2 * k, 3);
    }
  }
  function frappe(M, T, sq) {   // le grand moment : les deux poings au sol
    const A = api(), f = sq.f, c = sq.cfg, st = sq.stade, x = sq.x, z = sq.z, r = Math.max(1, f.r), R0 = sq.R0;
    T.glow.visible = T.glow2.visible = false;
    const fx = Math.sin(f.dir || 0), fz = Math.cos(f.dir || 0), sx = fz, sz2 = -fx, mains = [];
    for (const sg of [-1, 1]) mains.push([x + fx * r * 0.9 + sx * sg * r * 0.75, z + fz * r * 0.9 + sz2 * sg * r * 0.75]);
    secousse(M, c.sec);
    try { if (W.SENSATION && W.SENSATION.jouer) { W.SENSATION.jouer("impact-fort"); if (st >= 3) W.SENSATION.jouer("super-lancee"); } } catch (er) { /* sons facultatifs */ }
    for (const mp of mains) {
      A.anneau(mp[0], mp[1], 2.6 + 0.9 * st + r * 0.4, 0xffffff, 0.4, 0.4); A.anneau(mp[0], mp[1], 1.8 + 0.7 * st + r * 0.3, C.AZUR, 0.55, 0.2);
      A.particules(mp[0], mp[1], C.OR, 8 + 3 * st, 8, 6, 1.2 + 0.2 * st); A.particules(mp[0], mp[1], C.NEIGE, 6 + 2 * st, 7, 7, 1 + 0.2 * st); A.particules(mp[0], mp[1], C.AZUR, 6 + 2 * st, 9, 5, 1);
      for (let q = 0; q < Math.ceil(c.deb / 2); q++) { const an = Math.random() * 6.283, v = 3 + Math.random() * (5 + st); debris(T, mp[0], mp[1], Math.cos(an) * v, Math.sin(an) * v, 8 + Math.random() * (5 + 2 * st), (0.22 + 0.07 * st) * (0.6 + Math.random() * 0.8) * Math.max(0.8, r / 2)); }
    }
    colonne(M, x, z, Math.max(2.4, r * 1.6), C.AZUR, 0xffffff);
    flash(T, x, z, R0 * 0.85, 0.75, 0.4); flash(T, x, z, r * 3, 0.9, 0.2);
    T.brule.visible = true; T.brule.position.set(x, 0.05, z); T.bruleT = 0; T.bruleR = r * 1.5 + st * 0.7;
    fissures(T, x, z, r * 0.7, Math.min(R0 * 0.9, 4 + 2.3 * st), c.fiss);
    const nb = 4 + 2 * st;
    for (let q = 0; q < nb; q++) { const an = (q / nb) * 6.283 + Math.random() * 0.4, a = r * 0.9, b = r * 0.9 + (2.5 + 1.6 * st) * (0.6 + 0.6 * Math.random()); eclair3(M, x + Math.cos(an) * a, 0.3, z + Math.sin(an) * a, x + Math.cos(an) * b, 0.3, z + Math.sin(an) * b, { n: 6, amp: 0.55, w: 0.12 + 0.03 * st, dur: 0.45, or: q % 3 === 0 }); }
    // les éclairs du ciel : d'abord près des ennemis (visuel seulement), puis au hasard dans la zone ; les derniers de Colossium forment une pluie finale
    const ens = A.ennemis(f), pts = [], ts = c.tc; let kk = 0;
    for (let i = 0; i < ens.length && pts.length < 2; i++) { const t = ens[i]; if (t.ko || Math.hypot(t.x - x, t.z - z) > R0 + 4) continue; pts.push([t.x + (Math.random() - 0.5) * 2.4, t.z + (Math.random() - 0.5) * 2.4]); }
    sq.ciel = [];
    for (let i = 0; i < c.ciel; i++) {
      let pt = pts[i];
      if (!pt) { const an = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * R0 * 0.95; pt = dansArene(M, x + Math.cos(an) * rr, z + Math.sin(an) * rr); }
      const final = c.dome && i >= c.ciel - 5, t0 = final ? ts + 1.2 + (i - (c.ciel - 5)) * 0.06 : ts + 0.1 + (final ? 0 : kk++) * (c.dome ? 0.1 : 0.62 / c.ciel + 0.05);
      sq.ciel.push({ t: t0, x: pt[0], z: pt[1], or: i % 3 === 2 || final, fait: false });
    }
  }
  function tempeteMaj(M, dt, st) {
    const T = st.tp; if (!T) return;
    const A = api();
    for (let i = T.seqs.length - 1; i >= 0; i--) {
      const sq = T.seqs[i], f = sq.f, c = sq.cfg, tc = c.tc; sq.t += dt;
      if (f.m && f.m.userData && f.m.userData.superPose) f.m.userData.superPose.age = sq.t;
      if (sq.t >= tc + c.fin || (f.ko && sq.t > tc + 0.4)) {
        T.seqs.splice(i, 1); T.glow.visible = T.glow2.visible = false; T.dome.visible = T.domeF.visible = false;
        if (f.m && f.m.userData) f.m.userData.superPose = null; continue;
      }
      if (sq.t < tc) { charge(M, T, sq, dt); continue; }
      if (!sq.frappe) { sq.frappe = true; frappe(M, T, sq); }
      while (sq.wk < c.nb && sq.t >= tc + sq.wk * EC) { if (!f.ko) lancerVague(M, st, sq, sq.wk); sq.wk++; }
      for (const q of sq.ciel) if (!q.fait && sq.t >= q.t) { q.fait = true; frappeCiel(M, T, q.x, q.z, sq.stade, q.or); }
      if (c.dome) {   // Colossium : le dôme électrique
        const a = sq.t - tc - 0.4, Rd = Math.min(sq.R0 * 0.85, 10);
        if (a > 0 && a < 1.15) {
          const g = lisse(a / 0.3), fl = 0.85 + 0.15 * Math.sin(a * 50), fin = a > 0.95 ? Math.max(0, 1 - (a - 0.95) / 0.2) : 1;
          for (const m of [T.dome, T.domeF]) { m.visible = true; m.position.set(sq.x, 0, sq.z); m.scale.set(Rd * g, Rd * g * 0.8, Rd * g); }
          T.dome.material.opacity = 0.2 * fl * fin; T.domeF.material.opacity = 0.35 * fl * fin;
          sq.da -= dt;
          if (sq.da <= 0 && g > 0.6) {
            sq.da = 0.07;
            for (let q = 0; q < 2; q++) {
              const an = Math.random() * 6.283, an2 = an + (Math.random() - 0.5) * 0.9, ex = sq.x + Math.cos(an) * Rd * 0.97, ez = sq.z + Math.sin(an) * Rd * 0.97, mx = sq.x + Math.cos(an2) * Rd * 0.7, mz = sq.z + Math.sin(an2) * Rd * 0.7;
              eclair3(M, sq.x, Rd * 0.8, sq.z, mx, Rd * 0.58, mz, { n: 4, amp: 0.9, w: 0.12, dur: 0.16 });
              eclair3(M, mx, Rd * 0.58, mz, ex, 0.2, ez, { n: 4, amp: 0.9, w: 0.12, dur: 0.16, or: q === 1 });
            }
          }
        } else T.dome.visible = T.domeF.visible = false;
        if (!sq.grand && sq.t >= tc + 1.2) {   // le final : grand flash, anneaux, étincelles, secousse
          sq.grand = true; secousse(M, 1.5);
          flash(T, sq.x, sq.z, sq.R0 * 1.1, 0.95, 0.4); flash(T, sq.x, sq.z, 3 + f.r, 1, 0.25);
          A.anneau(sq.x, sq.z, sq.R0 * 1.1, 0xffffff, 0.5, 1); A.anneau(sq.x, sq.z, sq.R0 * 0.8, C.OR, 0.6, 0.5);
          A.particules(sq.x, sq.z, C.OR, 14, 11, 8, 1.6); A.particules(sq.x, sq.z, C.NEIGE, 12, 10, 9, 1.4); A.particules(sq.x, sq.z, C.AZUR, 12, 8, 7, 1.3);
          try { if (W.SENSATION && W.SENSATION.jouer) W.SENSATION.jouer("super-lancee"); } catch (er) { /* facultatif */ }
        }
      }
    }
  }
  function cTempete(f, v, p, e, M) {
    const st = etat(M), A = api(), stade = e.stade, cfg = TP[Math.max(1, Math.min(4, stade))], x = f.x, z = f.z;
    const R0 = 5.2 + 1.1 * (stade - 1);   // Codeur 287 : 7 + 1,6 par stade avant (jusqu'à 16,8 m : toute la hauteur du terrain) ; maintenant 5,2 à 8,5 m, et jusqu'à 12 m pour la dernière onde
    f.atkT = cfg.tc + 0.9; f.inv = Math.max(f.inv, cfg.tc + 0.25); f.fonceT = 0;   // la charge le rend intouchable un instant (0,5 s avant ; 0,75 à 0,85 s maintenant)
    // le cratère lumineux sous lui (le même qu'avant, mais il reste pendant la charge)
    S1.zoneNouvelle(f, x, z, Math.max(3.4, f.r * 1.5) + stade * 0.4, { dur: cfg.tc + cfg.nb * EC + 0.6, ti: 9, m: 0, fin: 0, c: p.c, c2: p.c2 }, e);
    if (!M.sim) {
      const T = tpool(M);
      for (let i = T.seqs.length - 1; i >= 0; i--) if (T.seqs[i].f === f) T.seqs.splice(i, 1);   // une seule Tempête à la fois par combattant
      const sq = { f, p, e, stade, cfg, x, z, R0, t: 0, wk: 0, ca: 0, frappe: false, ciel: [], da: 0, grand: false };
      T.seqs.push(sq);
      if (f.m && f.m.userData) f.m.userData.superPose = { age: 0, tc: cfg.tc, stade };
      secousse(M, 0.3);
      A.particules(x, z, p.c2, 10, 5, 4); A.particules(x, z, C.OR, 8, 4, 5);
    } else {   // simulation sans image : seulement les ondes (mêmes dégâts), lancées d'un coup selon l'horloge du jeu
      for (let k = 0; k < cfg.nb; k++) {
        A.plan(cfg.tc + k * EC, () => {
          if (f.ko) return;
          lancerVague(M, st, { f, p, e, stade, cfg, x, z, R0 }, k);
        });
      }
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
    if (st.tp) { majBolts(st.tp, dt); majTempeteFx(st.tp, dt); tempeteMaj(M, dt, st); }   // Codeur 312 : la Tempête d'acier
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
