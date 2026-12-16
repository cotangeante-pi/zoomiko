// super-attaques-2.js : SUPER ATTAQUES D'ARÈNE propres à chaque famille, éléments PIERRE, TERRE et AIR (Codeur 276, phase E).
// Chargé juste après super-attaques-1.js (qui donne SUPERS.ajouter, les 10 gabarits, la palette K et la marche à suivre : voir l'en-tête de ce fichier).
// Ici : 75 supers (23 Pierre, 27 Terre, 25 Air : anciennes familles, nouvelles, végétales et Majestueux) + 4 gabarits nouveaux :
//   bond    (alias de « saut » ; le lanceur saute en arc, invulnérable en l'air, et retombe avec une onde ; option retour : rebondit en arrière ; sur : atterrit pile sur la cible)
//   terrier (autre alias de « saut » : le lanceur disparaît sous terre, file jusqu'à la cible et surgit avec une onde ; option zone : gravats qui ralentissent)
//   attrape (soulève un ennemi proche, le tient un instant, puis le lance plus loin : dégâts à l'arrivée + un peu autour ; avale : l'ennemi est « dans le bec » en plus petit)
//   voile   (le lanceur devient invisible aux ennemis, plus rapide et un peu plus fort un court instant, puis une petite onde le dévoile)
//   roule   (le lanceur se met en boule et fonce 3 fois de suite, en se re-visant sur l'ennemi le plus proche)
// Réglages par défaut : SUPERS.DEF.saut / .attrape / .voile / .roule. Les nombres, la puissance par stade et les Majestueux suivent super-attaques-1.js (SUPERS.echelle).
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter) { console.error("super-attaques-2 : super-attaques-1.js doit être chargé avant"); return; }
  if (W.SUPERS.v2) return;
  const S1 = W.SUPERS, K = S1.K, S = S1.ajouter, touche = S1.touche;
  const api = () => W.ARENE.api;
  let P2 = null;   // les effets en cours (refaits quand la scène change)
  const etat = (M) => { if (!P2 || P2.sc !== M.sc) P2 = { sc: M.sc, sauts: [], prises: [], voiles: [], roules: [] }; return P2; };

  function dansArene(M, x, z) {
    let k = 0;
    while (!M.carte.dedans(x, z, 1.2) && k++ < 14) { x *= 0.92; z *= 0.92; }
    const obs = M.carte.obstacles;
    for (let i = 0; i < obs.length; i++) { const o = obs[i], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), mini = o.r + 0.9; if (d < mini) { const q = d > 0.01 ? mini / d : 1; x = o.x + (d > 0.01 ? dx : 1) * q; z = o.z + (d > 0.01 ? dz : 0) * q; } }
    return [x, z];
  }
  // une onde qui touche : dégâts, poussée, ralentissement, soin des alliés (comme la nova du gabarit « nova »)
  function onde(f, x, z, r, p, e, mult) {
    const A = api();
    A.anneau(x, z, r, p.c, 0.5); A.anneau(x, z, r * 0.62, p.c2, 0.4); A.particules(x, z, p.c, 14, 7, 3.5); A.particules(x, z, p.c2, 8, 5, 4);
    const ens = A.ennemis(f);
    for (let i = 0; i < ens.length; i++) {
      const t = ens[i]; if (t.ko) continue; const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz);
      if (d > r + t.r * 0.5) continue;
      if (mult > 0) touche(f, t, mult * e.p);
      if (p.push) A.pousser(t, dx / (d || 1), dz / (d || 1), p.push); if (p.lent) A.ralentir(t, p.lent);
    }
  }

  // ---------- bond / terrier ----------
  W.SUPERS.DEF.saut = { mode: "arc", d: 7, min: 2.4, dur: 0.6, haut: 3, r: 3.2, m: 1.7, push: 6, lent: 0, sur: false, retour: false, zone: null, c: K.OR, c2: 0xffffff };
  W.SUPERS.ALIAS.bond = ["saut", { mode: "arc" }, "ruee"];
  W.SUPERS.ALIAS.terrier = ["saut", { mode: "sous", dur: 0.75, haut: 0, cache: 0.75, zone: { dur: 2.6, ti: 0.5, m: 0, lent: 1.2, rr: 0.8 } }, "ruee"];
  function cSaut(f, v, p, e, M) {
    const st = etat(M); if (st.sauts.some(q => q.f === f)) return;   // déjà en plein bond
    const tx = v.px !== undefined ? v.px : f.x + v.dx * 5, tz = v.pz !== undefined ? v.pz : f.z + v.dz * 5;
    let dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const l = Math.max(p.min, Math.min(d - (p.sur ? 0 : 0.6), p.d * e.t));
    const L = dansArene(M, f.x + dx * l, f.z + dz * l);
    st.sauts.push({ f, p, e, y0: f.m.position.y, x0: f.x, z0: f.z, x1: L[0], z1: L[1], t: 0, dur: p.dur, haut: p.haut * e.t, ph: 0, ux: dx, uz: dz });
    f.inv = Math.max(f.inv, p.dur + 0.15);
    const A = api(); A.anneau(f.x, f.z, f.r * 2.6, p.c, 0.35); A.particules(f.x, f.z, p.c2, 8, 4, 3);
    if (p.mode === "sous") { f.m.visible = false; f.ombre.scale.setScalar(0.01); }
  }
  function majSauts(M, dt, st) {
    const A = api();
    for (let i = st.sauts.length - 1; i >= 0; i--) {
      const s = st.sauts[i], f = s.f, p = s.p, e = s.e, sous = p.mode === "sous"; s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      if (f.ko) { f.m.visible = true; f.m.position.y = s.y0; f.ombre.scale.setScalar(f.r * 1.05); st.sauts.splice(i, 1); continue; }
      f.inv = Math.max(f.inv, 0.1);
      f.x = s.x0 + (s.x1 - s.x0) * k; f.z = s.z0 + (s.z1 - s.z0) * k; f.kx = f.kz = 0;
      if (!sous) {
        f.m.position.y = s.y0 + s.haut * 4 * k * (1 - k);
        f.ombre.scale.setScalar(f.r * 1.05 * (1 - 0.35 * 4 * k * (1 - k)));
        if (Math.random() < 0.7) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1, 0.8);
      } else { f.furtifT = 0.25; if (Math.random() < 0.8) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 2, 2.2, 2.2); }   // Codeur 296 : sous terre, l'IA ennemie ne le voit pas non plus
      if (k < 1) continue;
      f.m.position.y = s.y0; f.m.visible = true; f.ombre.scale.setScalar(f.r * 1.05);
      if (s.ph === 0 && p.m > 0) {
        const r = p.r * e.t; onde(f, f.x, f.z, r, p, e, p.m);
        if (p.zone) { const zp = Object.assign({ c: p.c, c2: p.c2 }, p.zone); S1.zoneNouvelle(f, f.x, f.z, (zp.rr ? zp.rr * r : r) , zp, e); }
        if (p.retour) {   // rebond en arrière
          const B = dansArene(M, f.x - s.ux * 4.5 * e.t, f.z - s.uz * 4.5 * e.t);
          s.ph = 1; s.t = 0; s.dur = 0.5; s.haut = 1.8; s.x0 = f.x; s.z0 = f.z; s.x1 = B[0]; s.z1 = B[1]; f.inv = Math.max(f.inv, 0.65); continue;
        }
      }
      st.sauts.splice(i, 1);
    }
  }

  // ---------- attrape ----------
  W.SUPERS.DEF.attrape = { n: 1, reach: 4.2, tient: 0.7, haut: 2.2, lance: 5, m: 1.8, r: 2.2, lent: 0.8, avale: false, c: K.OR, c2: 0xffffff };
  function cAttrape(f, v, p, e, M) {
    const st = etat(M), A = api(), ens = A.ennemis(f), reach = p.reach * e.t, c = [];
    if (st.prises.some(q => q.f === f)) return;   // déjà en train de tenir quelqu'un
    for (let i = 0; i < ens.length; i++) { const t = ens[i]; if (t.ko) continue; const d = Math.hypot(t.x - f.x, t.z - f.z); if (d <= reach + t.r) c.push([d, t]); }
    c.sort((a, b) => a[0] - b[0]);
    A.anneau(f.x, f.z, reach, p.c, 0.45); A.anneau(f.x, f.z, reach * 0.6, p.c2, 0.35); A.particules(f.x, f.z, p.c2, 10, 5, 3);
    const n = Math.min(c.length, p.n + (p.n > 1 ? e.bonus : 0));
    for (let i = 0; i < n; i++) {
      const t = c[i][1], dx = t.x - f.x, dz = t.z - f.z, d = Math.hypot(dx, dz) || 1;
      st.prises.push({ f, t, p, e, y0: t.m.position.y, s0: t.m.scale.x, T: 0, ph: 0, ux: dx / d, uz: dz / d, x0: t.x, z0: t.z, x1: 0, z1: 0, i });
    }
  }
  function finPrise(pr) { pr.t.m.position.y = pr.y0; pr.t.m.scale.setScalar(pr.s0); }
  function majPrises(M, dt, st) {
    const A = api();
    for (let i = st.prises.length - 1; i >= 0; i--) {
      const q = st.prises[i], f = q.f, t = q.t, p = q.p, e = q.e; q.T += dt;
      if (t.ko || f.ko) { finPrise(q); st.prises.splice(i, 1); continue; }
      t.kx = t.kz = 0; t.cd = Math.max(t.cd, 0.35);
      if (q.ph === 0) {   // tenu devant le lanceur
        const gx = f.x + q.ux * (f.r + t.r * 0.5 + 0.5), gz = f.z + q.uz * (f.r + t.r * 0.5 + 0.5), a = Math.min(1, dt * 12);
        t.x += (gx - t.x) * a; t.z += (gz - t.z) * a;
        const lv = Math.min(1, q.T / 0.3); t.m.position.y = q.y0 + p.haut * 0.7 * lv + 0.12 * Math.sin(q.T * 14);
        if (p.avale) t.m.scale.setScalar(q.s0 * Math.max(0.4, 1 - 0.6 * lv));
        if (Math.random() < 0.6) A.particules(t.x, t.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1, 2);
        if (q.T >= p.tient) {
          const L = dansArene(M, t.x + q.ux * p.lance * e.t, t.z + q.uz * p.lance * e.t);
          q.ph = 1; q.T = 0; q.x0 = t.x; q.z0 = t.z; q.x1 = L[0]; q.z1 = L[1];
          A.anneau(t.x, t.z, 1.6, p.c2, 0.3);
        }
      } else {   // lancé
        const k = Math.min(1, q.T / 0.45);
        t.x = q.x0 + (q.x1 - q.x0) * k; t.z = q.z0 + (q.z1 - q.z0) * k;
        t.m.position.y = q.y0 + p.haut * 0.7 + (p.haut * 0.3 + 0.6) * 4 * k * (1 - k) * 1.4 * (1 - k);
        if (p.avale) t.m.scale.setScalar(q.s0 * (0.4 + 0.6 * k));
        if (Math.random() < 0.8) A.particules(t.x, t.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1.2, 1);
        if (k >= 1) {
          finPrise(q);
          const r = p.r * e.t; touche(f, t, p.m * e.p); if (p.lent) A.ralentir(t, p.lent);
          const sp = Object.assign({}, p, { push: 4, lent: p.lent * 0.5 });
          const ens = A.ennemis(f);
          A.anneau(t.x, t.z, r, p.c, 0.45); A.anneau(t.x, t.z, r * 0.6, p.c2, 0.35); A.particules(t.x, t.z, p.c, 14, 6, 3.5); A.particules(t.x, t.z, p.c2, 8, 5, 4);
          for (let j = 0; j < ens.length; j++) { const o = ens[j]; if (o.ko || o === t) continue; const dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz); if (d <= r + o.r * 0.5) { touche(f, o, p.m * 0.35 * e.p); A.pousser(o, dx / (d || 1), dz / (d || 1), sp.push); } }
          st.prises.splice(i, 1);
        }
      }
    }
  }

  // ---------- voile ----------
  W.SUPERS.DEF.voile = { dur: 2.6, vit: 1.3, atk: 1.35, fin: { r: 4, m: 0.6, push: 5 }, c: K.VIOLET, c2: 0xffffff };
  function cVoile(f, v, p, e, M) {
    const st = etat(M), A = api(); let s = null;
    for (let i = 0; i < st.voiles.length; i++) if (st.voiles[i].f === f) s = st.voiles[i];
    if (!s) { s = { f, vit0: f.vit, atk0: f.atk }; st.voiles.push(s); }
    s.p = p; s.e = e; s.t = 0; s.dur = p.dur * (0.9 + 0.1 * e.stade) * (e.t > 1.1 ? 1.1 : 1); s.pop = 0;
    f.vit = s.vit0 * (1 + (p.vit - 1) * e.p); f.atk = s.atk0 * (1 + (p.atk - 1) * e.p);
    A.anneau(f.x, f.z, f.r * 3, p.c, 0.5); A.particules(f.x, f.z, p.c2, 14, 3, 4);
  }
  function majVoiles(M, dt, st) {
    const A = api();
    for (let i = st.voiles.length - 1; i >= 0; i--) {
      const s = st.voiles[i], f = s.f, p = s.p; s.t += dt;
      if (s.t >= s.dur || f.ko) {
        f.vit = s.vit0; f.atk = s.atk0; st.voiles.splice(i, 1);
        if (!f.ko && p.fin) onde(f, f.x, f.z, p.fin.r * s.e.t, { c: p.c, c2: p.c2, push: p.fin.push, lent: 0 }, s.e, p.fin.m);
        continue;
      }
      f.vu[1 - f.equipe] = false; f.vuParEnnemi = false; f.revele = 0; f.furtifT = 0.25;   // les ennemis ne le voient plus
      s.pop -= dt; if (s.pop <= 0) { s.pop = 0.3; A.anneau(f.x, f.z, f.r * 2.2, p.c, 0.5); }
      if (Math.random() < 0.6) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 1, 1.2, 2.5);
    }
  }

  // ---------- roule ----------
  W.SUPERS.DEF.roule = { n: 3, m: 0.6, gap: 0.4, c: K.OR, c2: 0xffffff };
  function cRoule(f, v, p, e, M) {
    const st = etat(M), A = api();
    if (st.roules.some(q => q.f === f)) return;
    st.roules.push({ f, p, e, y0: f.m.position.y, s0: f.m.scale.x, k: 1, t: 0, sup0: f.super, ux: v.dx, uz: v.dz, n: Math.min(5, p.n + (e.stade >= 3 ? 1 : 0)) });
    A.foncer(f, v.dx, v.dz, p.m * e.p); A.anneau(f.x, f.z, f.r * 3, p.c, 0.35); A.particules(f.x, f.z, p.c2, 8, 5, 3);
  }
  function majRoules(M, dt, st) {
    const A = api();
    for (let i = st.roules.length - 1; i >= 0; i--) {
      const r = st.roules[i], f = r.f, p = r.p; r.t += dt;
      const fini = f.ko || (r.k >= r.n && f.fonceT <= 0 && r.t > p.gap * r.n);
      if (f.ko || fini) { f.m.rotation.x = 0; f.m.scale.setScalar(r.s0); f.m.position.y = r.y0; if (!f.ko && f.super > r.sup0 + 5) f.super = r.sup0 + 5; st.roules.splice(i, 1); continue; }
      f.m.rotation.x += dt * 16; f.m.scale.setScalar(r.s0 * 0.85); f.m.position.y = r.y0 + 0.25;
      if (f.super > r.sup0 + 5) f.super = r.sup0 + 5;   // la roulade ne remplit pas la jauge
      f.inv = Math.max(f.inv, 0.15);
      if (Math.random() < 0.8) A.particules(f.x, f.z, Math.random() < 0.5 ? p.c : p.c2, 1, 2, 1.5);
      if (r.k < r.n && f.fonceT <= 0 && r.t >= r.k * p.gap) {   // un nouvel élan, vers l'ennemi le plus proche (sinon on rebondit)
        let b = null, bd = 1e9; const ens = A.ennemis(f);
        for (let j = 0; j < ens.length; j++) { const t = ens[j]; if (t.ko) continue; const d = Math.hypot(t.x - f.x, t.z - f.z); if (d < bd) { bd = d; b = t; } }
        let dx, dz;
        if (b && bd > 0.5) { dx = (b.x - f.x) / bd; dz = (b.z - f.z) / bd; } else { dx = -r.ux; dz = -r.uz; }
        r.ux = dx; r.uz = dz; r.k++;
        A.foncer(f, dx, dz, p.m * r.e.p); A.anneau(f.x, f.z, f.r * 2.6, p.c, 0.3); A.particules(f.x, f.z, p.c2, 6, 4, 3);
      }
    }
  }

  S1.LANCEURS.saut = cSaut; S1.LANCEURS.attrape = cAttrape; S1.LANCEURS.voile = cVoile; S1.LANCEURS.roule = cRoule;
  const prev = W.SUPERS_MAJ;
  W.SUPERS_MAJ = function (M, dt) {
    if (prev) prev(M, dt);
    if (!M || !M.sc || !P2 || P2.sc !== M.sc || !W.ARENE) return;
    const st = P2;
    try { majSauts(M, dt, st); majPrises(M, dt, st); majVoiles(M, dt, st); majRoules(M, dt, st); } catch (er) { console.error(er); }
  };
  W.SUPERS.v2 = true; W.SUPERS.etat2 = () => P2;   // pour les essais

  // =====================================================================================================
  // LA TABLE : famille (petite forme) -> nom, gabarit, réglages (même principe que super-attaques-1.js)
  // =====================================================================================================
  const GRIS = 0x8e99a4, ROCHE = 0x6f7a86, SABLE = 0xe8cf8a, TERRE = 0x9c6b3e, BOUE = 0x6a4a2a, VENT = 0xd8f0ff, BLANC = 0xffffff;

  // ---------- PIERRE (23) ----------
  S("Galetou",    "Galet qui ricoche",         "rebond",  { c: GRIS, c2: 0xe6edf2, n: 2, ang: 0.4, m: 0.65, vit: 13, dur: 2.4, rebonds: 4, s: 1.6 });
  S("Quartzou",   "Éclats de cristal",         "salve",   { c: 0xd9b8ff, c2: BLANC, n: 7, ang: 1.6, m: 0.55, vit: 17, dur: 0.8, pierce: true, forme: "gemme", s: 1.1 });
  S("Graviot",    "Pluie de gravillons",       "pluie",   { c: 0xa09a90, c2: 0xe8dcc8, ou: "soi", n: 9, etal: 5.2, r: 1.4, m: 0.5 });
  S("Silexin",    "Étincelles de silex",       "salve",   { c: ROCHE, c2: K.OR, n: 3, ang: 0.35, m: 0.7, vit: 22, dur: 0.65, pierce: true, forme: "gemme", s: 0.9, delai: 0.08 });
  S("Ardoison",   "Dalles d'ardoise",          "bouclier", { c: 0x59636e, c2: 0xaab4c0, n: 3, r: 2.0, dur: 4, m: 0.4, inv: 1.0, forme: "feuille", s: 1.9 });
  S("Fossilou",   "Spirale d'ammonite",        "tourbillon", { c: 0xcdb48a, c2: 0xfff0cc, r: 4, m: 0.25, attire: 3.4, dur: 3.4 });
  S("Grenatin",   "Éclat de grenat",           "ruee",    { c: 0xc22a4a, c2: 0xff9ab0, m: 1.8, traine: "part" });
  S("Marmottin",  "Sifflet d'alerte",          "nova",    { c: 0xd9c29a, c2: BLANC, r: 6.5, m: 1.4, push: 9, vagues: 3 });
  S("Marbrette",  "Veines de marbre",          "rayon",   { c: 0xf0eef5, c2: 0x9aa0c8, len: 7, w: 1.6, dur: 1.0, balaie: 2.4, m: 0.28, ti: 0.12, push: 2 }, "cible", 7);
  S("Basaltin",   "Colonnes de basalte",       "piege",   { c: 0x4a4f58, c2: 0x9aa8c0, n: 4, m: 1.1, r: 1.9, etal: 3, forme: "pointe", s: 2.0, lent: 1.0 });
  S("Chamoisin",  "Bond du chamois",           "bond",    { c: 0xd9a860, c2: 0xfff0d0, d: 7, sur: true, retour: true, m: 2.0, r: 2.2, push: 5, lent: 1.0, haut: 3.2 }, "ruee", 8);
  S("Yakinou",    "Charge du yak",             "ruee",    { c: 0x6a5040, c2: 0xf0e8e0, m: 2.0, fin: { r: 4.6, m: 0.7, push: 9 } });
  S("Wallabillon", "Grand bond",               "bond",    { c: 0xe0a070, c2: 0xfff4e0, d: 8.5, dur: 0.7, haut: 3.8, r: 3.4, m: 1.7, push: 7 }, "ruee", 9);
  S("Chinchilin",   "Bain de poussière",         "brume",   { c: 0xb8b8c8, c2: 0xf4f4ff, r: 3.8, dur: 4.2, m: 0.15, lent: 1.6 });
  S("Damanet",    "Soleil sur le rocher",      "soin",    { c: 0xffd070, c2: 0xfff4c8, r: 4.4, dur: 4.5, heal: 0.03, lent: 0.6 });
  S("Choucaillou", "Ronde des choucas",        "suivi",   { c: 0x2a2e3a, c2: 0xaab4d0, n: 5, m: 0.6, vit: 9, s: 0.9 });
  S("Murillon",   "Camouflage du lézard",      "voile",   { c: 0x9ab070, c2: 0xe8f0c8, dur: 2.6, vit: 1.3, atk: 1.35 }, "cible", 7.5);
  S("Oursinet",   "Tapis de piquants",         "piege",   { c: 0x5a3a8a, c2: 0xd0a8ff, n: 5, m: 0.9, r: 1.8, etal: 3.2, forme: "pointe", lent: 1.4 });
  S("Patellin",   "Accroché au rocher",        "aura",    { c: 0x9a8a78, c2: 0xe8dcc8, r: 3.6, dur: 4.4, m: 0.15, repousse: 2, inv: 1.0 });
  S("Geckillon",  "Pattes collantes",          "mare",    { c: 0x7fbf6a, c2: 0xeaffd0, d: 4, r: 4, dur: 4.5, m: 0.15, lent: 2.0 });
  S("Makinou",    "Moulinet de queue rayée",   "rayon",   { c: 0xe8e8f0, c2: 0x2a2a38, len: 5, w: 1.7, dur: 1.2, balaie: 6.283, m: 0.24, ti: 0.12 }, "cible", 5.5);
  S("Granillon",  "Éboulement de granit",      "pluie",   { c: GRIS, c2: 0xffe0d0, n: 9, etal: 4.6, r: 1.8, m: 0.6 });
  S("Joubinou",   "Rosette de joubarbe",       "soin",    { c: 0x7fb890, c2: 0xd8a0c0, r: 4.2, dur: 4.4, heal: 0.032, lent: 0.6 });

  // ---------- TERRE (27) ----------
  S("Mottinet",   "Motte qui roule",           "roule",   { c: 0x8a5a34, c2: 0xd8b080, n: 3, m: 0.6 }, "ruee", 8);
  S("Suricou",    "Veille des suricates",      "soin",    { c: 0xd8b070, c2: 0xfff0d0, r: 4.4, dur: 4.2, heal: 0.03, inv: 0.5, lent: 0.7 });
  S("Lapiterre",  "Galerie du lapin",          "terrier", { c: TERRE, c2: 0xe8d0a0, d: 9, m: 1.7, r: 3.2, push: 6 }, "ruee", 9);
  S("Sabloux",    "Tempête de sable",          "tourbillon", { c: SABLE, c2: 0xfff4d0, r: 4, m: 0.28, attire: 3.2, dur: 3.4, lent: 1 });
  S("Argilou",    "Boule de pangolin",         "roule",   { c: 0xb88a60, c2: 0xf0d8b0, n: 3, m: 0.6 }, "ruee", 8);
  S("Creusot",    "Galerie secrète",           "terrier", { c: 0x7a5a3a, c2: 0xd8b88a, d: 10, m: 1.9, r: 2.6, push: 7 }, "ruee", 10);
  S("Boueton",    "Mare de boue",              "mare",    { c: BOUE, c2: 0xb08a5a, r: 4.4, dur: 4.5, m: 0.2, lent: 2.0 });
  S("Fourmigal",  "Colonne de fourmis",        "suivi",   { c: 0x3a2a22, c2: 0xc0603a, n: 7, m: 0.45, vit: 8, s: 0.55 });
  S("Steppon",    "Charge des steppes",        "ruee",    { c: 0xb08040, c2: 0xf0e0b0, m: 2.0, fin: { r: 5, m: 0.8, push: 10 } });
  S("Séismot",    "Fissure du sol",            "rayon",   { c: 0x5a4030, c2: 0xffc060, len: 11, w: 1.3, dur: 1.1, m: 0.26, push: 2.5 });
  S("Ânillon",    "Ruade amicale",             "nova",    { c: 0xc8a888, c2: 0xfff0e0, r: 4.8, m: 1.7, push: 11, vagues: 1 });
  S("Hamstin",    "Joues pleines de graines",  "salve",   { c: 0xe0b878, c2: 0xfff0c0, n: 6, ang: 1.4, m: 0.6, vit: 14, dur: 0.8, s: 0.7 });
  S("Prairiou",   "Salut de la prairie",       "nova",    { c: 0xc09860, c2: 0xfff0c8, r: 5, m: 0.6, push: 3, heal: 0.22, vagues: 1 }, "soin");
  S("Phacoton",   "Charge du phacochère",      "ruee",    { c: 0x8a6a48, c2: 0xd8c8a8, m: 1.9, traine: "zone", zr: 1.4, zm: 0.2, zl: 1.0 });
  S("Mulotin",    "Graines en cachette",       "piege",   { c: 0xe0c060, c2: 0xfff0a0, n: 5, m: 0.9, r: 1.7, etal: 3, s: 1.2, lent: 1.0 });
  S("Poussinou",  "Les poussins suivent",      "suivi",   { c: 0xffe060, c2: 0xfff8c0, n: 6, m: 0.5, vit: 7.5, s: 0.9 });
  S("Gerbinou",   "Saut de gerboise",          "bond",    { c: 0xe8c890, c2: 0xfff4d8, d: 8, dur: 0.6, haut: 3.4, r: 2.8, m: 1.6, push: 6, retour: true }, "ruee", 9);
  S("Gnouillon",  "Piétinement du troupeau",   "pluie",   { c: 0x7a6a5a, c2: 0xd8c8a8, ou: "soi", n: 9, etal: 5.2, r: 1.5, m: 0.55 });
  S("Chacalou",   "Hurlement du soir",         "nova",    { c: 0xd8a060, c2: 0xffe0b0, r: 6.5, m: 1.4, push: 6, lent: 1.5, vagues: 3 });
  S("Autruchon",  "Course en ligne",           "ruee",    { c: 0xe8d8c0, c2: 0x6a5a4a, m: 2.1, traine: "part", fin: { r: 3.6, m: 0.6, push: 7 } });
  S("Oursillon",  "Gros câlin d'ours",         "attrape", { c: 0xb07848, c2: 0xffe0b8, reach: 4, tient: 0.7, m: 1.8, lance: 3, r: 2.4 }, "cible", 4);
  S("Zébrillon",  "Mirage de rayures",         "bouclier", { c: 0x20202a, c2: BLANC, n: 6, r: 2.4, dur: 4.2, m: 0.35, inv: 0.5, forme: "feuille", s: 1.3, vang: 4.5 });
  S("Sablinou",   "Dune mouvante",             "mare",    { c: 0xe8c070, c2: 0xfff0c0, d: 4.5, r: 4.6, dur: 4.5, m: 0.25, lent: 1.4, repousse: 1.8 });
  S("Taupelet",   "Taupinière surprise",       "terrier", { c: 0x5a4a3a, c2: 0xc8a878, d: 10, m: 2.0, r: 3, push: 8 }, "ruee", 10);
  S("Cactinou",   "Couronne d'épines",         "bouclier", { c: 0x4faa5a, c2: 0xffd0e0, n: 6, r: 2.3, dur: 4.6, m: 0.4, vang: 3, forme: "pointe", s: 1.4, inv: 0.9 });
  S("Patatin",    "Patates qui roulent",       "rebond",  { c: 0xc8a060, c2: 0xf0e0b0, n: 3, ang: 0.7, m: 0.55, vit: 10, dur: 2.6, rebonds: 4, s: 1.8 });
  S("Datillon",   "Régime de dattes",          "pluie",   { c: 0x8a4a20, c2: 0xffc060, n: 7, etal: 3.8, r: 1.5, m: 0.6 });

  // ---------- AIR (25) ----------
  S("Brisette",   "Souffle de brise",          "nova",    { c: VENT, c2: BLANC, r: 7, m: 1.4, push: 12, vagues: 2 });
  S("Nuageon",    "Brume de nuage",            "brume",   { c: 0xeef4fa, c2: 0xbcd0e8, r: 4, dur: 4.4, m: 0.12, lent: 1.8 });
  S("Zéphyrin",   "Lames de vent",             "salve",   { c: 0xcfeaff, c2: BLANC, n: 5, ang: 1.0, m: 0.7, vit: 19, dur: 0.7, pierce: true, forme: "feuille", s: 1.4 });
  S("Tourbillot", "Petite tornade",            "tourbillon", { c: 0xd0e0f0, c2: BLANC, r: 3.8, m: 0.3, attire: 3.6, dur: 3.4 });
  S("Voletin",    "Vol plané",                 "bond",    { c: 0xbfe0ff, c2: BLANC, d: 9, dur: 0.8, haut: 2.2, r: 3.2, m: 1.6, push: 7 }, "ruee", 9);
  S("Siffloton",  "Piqué de l'aigle",          "bond",    { c: 0xc89a50, c2: 0xfff0c0, d: 9, dur: 0.55, haut: 4.4, sur: true, r: 2.6, m: 2.0, push: 8 }, "ruee", 9);
  S("Libellair",  "Danse des libellules",      "salve",   { c: 0x40d0d8, c2: 0xe8ffff, n: 6, ang: 2.0, m: 0.55, vit: 15, dur: 0.9, delai: 0.07, forme: "gemme", s: 0.8 });
  S("Mouettin",   "Rafale marine",             "rayon",   { c: 0xdff4ff, c2: BLANC, len: 10, w: 1.8, dur: 1.2, m: 0.2, push: 4 });
  S("Cigognot",   "Nid de cigogne",            "bouclier", { c: 0xb89060, c2: 0xfff0d0, n: 4, r: 2.2, dur: 4.4, m: 0.35, inv: 1.0, forme: "pointe", s: 1.3 });
  S("Chouettin",  "Veillée de la chouette",    "soin",    { c: 0x6a5ab8, c2: 0xffe48a, r: 4.4, dur: 4.4, heal: 0.032, lent: 0.7 });
  S("Hirondin",   "Rase-mottes",               "ruee",    { c: 0x2a3a8a, c2: 0xf0e0d0, m: 1.9, traine: "part" });
  S("Pigeonnet",  "Envol de pigeons",          "suivi",   { c: 0xaab4c0, c2: BLANC, n: 6, m: 0.55, vit: 9, s: 0.9, forme: "feuille" });
  S("Gruillon",   "Grand coup d'aile",         "rayon",   { c: 0xe8ecf0, c2: BLANC, len: 7, w: 1.8, dur: 0.9, balaie: 2.4, m: 0.28, ti: 0.12, push: 3 }, "cible", 7);
  S("Hibouton",   "Vol silencieux",            "voile",   { c: 0x8a7ab8, c2: 0xe8e0ff, dur: 2.6, vit: 1.3, atk: 1.35 }, "cible", 7.5);
  S("Roussetin",  "Cris dans la nuit",         "nova",    { c: 0x7a5aa8, c2: 0xe0c8ff, r: 6.5, m: 1.2, push: 3, lent: 1.8, vagues: 3 });
  S("Oisonnet",   "Vol en V",                  "salve",   { c: 0xf0f0f4, c2: 0xaaccee, n: 5, ang: 0.5, m: 0.7, vit: 15, dur: 0.9, delai: 0.1, forme: "feuille", s: 1.5, pierce: true });
  S("Azurin",     "Plumes d'azur",             "salve",   { c: 0x4aa8ff, c2: 0xd8f0ff, n: 7, ang: 2.4, m: 0.5, vit: 10, dur: 1.2, forme: "feuille", s: 1.1, lent: 0.8 });
  S("Moinillon",  "Mitraille de graines",      "salve",   { c: 0xb89060, c2: 0xffe8b0, n: 4, ang: 0.3, m: 0.55, vit: 21, dur: 0.6, delai: 0.08, s: 0.7 });
  S("Pélicot",    "Bec plein",                 "attrape", { c: 0xffc0b0, c2: BLANC, reach: 5, tient: 0.8, m: 1.8, lance: 6, r: 2.4, avale: true }, "cible", 5);
  S("Bourdillon", "Essaim de bourdons",        "suivi",   { c: 0xffd02a, c2: 0x2a2a2a, n: 7, m: 0.45, vit: 9, s: 0.6, lent: 0.5 });
  S("Mésangin",   "Chant du matin",            "soin",    { c: 0xffe060, c2: 0x80c8ff, r: 4.4, dur: 4.4, heal: 0.032, lent: 0.6 });
  S("Brisinou",   "Ruban tournoyant",          "rayon",   { c: 0xa8e8ff, c2: BLANC, len: 8.5, w: 1.4, dur: 1.8, balaie: 6.283, m: 0.2, ti: 0.13 }, "cible", 7);
  S("Duvetin",    "Édredon de nuages",         "soin",    { c: 0xfff4f8, c2: 0xc8d8f0, r: 4.6, dur: 4.6, heal: 0.03, m: 0.1, lent: 1.4 });
  S("Aigrettin",  "Graines planantes",         "suivi",   { c: BLANC, c2: 0xf8f0c0, n: 7, m: 0.5, vit: 5, dur: 6, s: 0.7, lent: 0.5 });
  S("Samarelle",  "Hélices d'érable",          "rebond",  { c: 0xc8a050, c2: 0xffe8a0, n: 2, ang: 0.5, m: 0.6, vit: 12, dur: 2.4, rebonds: 3, s: 1.5, forme: "feuille" });
})();
