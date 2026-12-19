// arene-ia.js : l'IA D'ARÈNE intelligente (Codeur 287, phase E, fin). Chargé après arene.js et les super-attaques-*.js.
// arene.js appelle window.AREN_IA.penser(f, dt) à la place de son ancienne IA (ARENE.reglages.iaAncienne = true la remet, pour comparer en simulation).
//
// TROIS NIVEAUX (f.iaN, choisi par arene.js : ARENE.niveauIA) : 0 doux, 1 normal, 2 fort.
//   - doux   : réfléchit lentement, vise un peu à côté, esquive rarement, ne se cache pas, n'utilise sa super que de temps en temps, frappe 20 % moins fort (iaDeg)
//              et attaque moins vite : un enfant qui débute peut gagner. Ligue : les premiers rangs ; match libre : moins de 10 trophées en moyenne.
//   - normal : se cache dans les buissons pour une embuscade, vérifie un buisson suspect, vise bien, esquive les tirs, protège un coéquipier blessé.
//   - fort   : en plus, concentre ses coups sur le plus faible (ou sur celui que ses coéquipiers visent), recule pour recharger, esquive les supers vues,
//              se regroupe, soigne ses coéquipiers avec sa super de soin, garde sa super pour un bon moment.
// COMPORTEMENTS (voir aussi BUGS.md, « Codeur 287 ») : buissons (embuscade, repos, vérification), cible (le plus faible, le porteur de graines en Récolte),
//   protéger un coéquipier (s'interposer, le soigner), reculer pendant le rechargement, contourner les obstacles sans rester coincé, super au bon moment (SUPER_QUAND),
//   s'écarter des supers adverses visibles, se regrouper. Les créatures « invisibles » (voile, embuscade : f.furtifT) ne sont vues que de très près (arene.js : vuIA).
(function () {
  "use strict";
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const NIV = [
    { nom: "doux",   pense: [0.45, 0.8],  erreur: 0.30, avance: 0,   esq: 0.08, esqSuper: 0.05, vit: 0.88, cd: 1.35, super: 0.3,  embuscade: false, verifie: false, protege: false, recule: false, focus: false, regroupe: false, fuite: 0.18, soigne: false },
    // Codeur 346 : « normal » attend 50 % de plus entre deux attaques (cd 1 -> 1,5) : matchs plus longs (cible ~130 s au lieu de ~105 s), sans toucher aux REG d'arene.js
    { nom: "normal", pense: [0.2, 0.3],   erreur: 0.08, avance: 0.6, esq: 0.6,  esqSuper: 0.3,  vit: 1,    cd: 1.5,  super: 1,    embuscade: true,  verifie: true,  protege: true,  recule: true,  focus: false, regroupe: true,  fuite: 0.28, soigne: true },
    { nom: "fort",   pense: [0.1, 0.18],  erreur: 0.02, avance: 1,   esq: 1,    esqSuper: 0.75, vit: 1,    cd: 1,    super: 1,    embuscade: true,  verifie: true,  protege: true,  recule: true,  focus: true,  regroupe: true,  fuite: 0.3,  soigne: true },
  ];
  // Codeur 377 : PREMIER MATCH d'une partie (et seulement lui) : l'adversaire est plus doux que le niveau « doux » (il reste vivant et attaque, mais réagit plus lentement,
  // vise moins bien, lance rarement son ultime et frappe moins fort) pour que la fin soit serrée et que la victoire du joueur soit très probable.
  // Mémoire : partie.arenePremierFait = true, posé à la fin du match (événement « fin »). Une partie qui a déjà joué des matchs (partie.arene.matchs > 0) n'est pas concernée.
  const PREMIER = Object.assign({}, NIV[0], { nom: "premier", pense: [0.5, 0.9], erreur: 0.4, esq: 0.04, esqSuper: 0.03, vit: 0.85, cd: 1.6, super: 0.1, fuite: 0.15 });
  const PREMIER_DEG = 0.6;
  const partieCourante = () => { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } };
  function premierMatch(M) {   // calculé une fois par match ; en simulation (M.sim) seulement si AREN_IA.forcerPremier === true
    if (M.premier !== undefined) return M.premier;
    let v = false;
    if (M.sim) v = !!(window.AREN_IA && window.AREN_IA.forcerPremier === true);
    else {
      const P = partieCourante();
      v = !!(P && !P.arenePremierFait && !(P.arene && P.arene.matchs > 0) && !(M.options && M.options.defiAmi));
    }
    return (M.premier = v);
  }
  let A = null, X = null;   // ARENE.api, ARENE.interne
  const voit = (f, e) => (e.vuIA ? e.vuIA[f.equipe] : e.vu[f.equipe]);
  const unit = (x, z) => { const n = Math.hypot(x, z) || 1; return { x: x / n, z: z / n }; };
  const ROLES_SOIN = (famille) => { const T = window.SUPERS && window.SUPERS.TAB && window.SUPERS.TAB[famille]; return T && T.q === "soin" ? T : null; };

  function init(f) {
    return { t: 0, penseT: Math.random() * 0.2, cible: null, mem: {}, strafe: Math.random() < 0.5 ? 1 : -1, strafeT: 1 + Math.random() * 2, sansCible: 0,
      pos: { x: f.x, z: f.z, t: 0 }, contourne: 0, contSens: 1, cote: 0, obsPour: null, embT: 0, embPause: 0, bush: null, verif: null, visites: [], suspect: null,
      fuiteSuper: null, role: "", proteger: null, soigner: null, pause: 0 };
  }

  // ---------- se déplacer en contournant les rochers et les arbres (un cap ; arene.js : eviter() adoucit ensuite) ----------
  function diriger(M, f, st, tx, tz) {
    const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz) || 1;
    let meilleur = null, bt = 1e9;
    const obs = M.carte.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i], t = ((o.x - f.x) * dx + (o.z - f.z) * dz) / (d * d);
      if (t <= 0.02 || t >= 1) continue;
      const lim = o.r + f.r * 0.8 + 0.9, px = f.x + dx * t, pz = f.z + dz * t;
      if (Math.hypot(px - o.x, pz - o.z) < lim && t * d < bt) { bt = t * d; meilleur = o; }
    }
    if (meilleur && bt < 14) {
      const o = meilleur, nx = -dz / d, nz = dx / d;
      if (st.obsPour !== o) { st.obsPour = o; const cr = (o.x - f.x) * dz - (o.z - f.z) * dx; st.cote = cr > 0 ? -1 : 1; }
      let wx = o.x + nx * st.cote * (o.r + f.r + 1.3), wz = o.z + nz * st.cote * (o.r + f.r + 1.3);
      if (!M.carte.dedans(wx, wz, 1.5)) { st.cote = -st.cote; wx = o.x + nx * st.cote * (o.r + f.r + 1.3); wz = o.z + nz * st.cote * (o.r + f.r + 1.3); }
      return unit(wx - f.x, wz - f.z);
    }
    st.obsPour = null;
    return { x: dx / d, z: dz / d };
  }

  // ---------- ce que l'ordinateur sait des adversaires ----------
  function memoire(M, f, st) {
    for (const e of M.eq[1 - f.equipe]) {
      if (e.ko) { delete st.mem[e.id]; continue; }
      if (voit(f, e)) st.mem[e.id] = { x: e.x, z: e.z, t: st.t, vu: true };
      else if (st.mem[e.id]) st.mem[e.id].vu = false;
    }
    // touché par quelqu'un qu'on ne voit pas : on note d'où ça vient (un buisson suspect)
    const tp = f.touchePar;
    if (tp && M.t - tp.t < 0.5 && !(M.eq[1 - f.equipe].some(e => e.id === tp.id && voit(f, e)))) st.suspect = { x: tp.x, z: tp.z, t: st.t };
  }
  function plusRecente(st) { let b = null; for (const k in st.mem) { const m = st.mem[k]; if (!m.vu && (!b || m.t > b.t)) b = m; } return b; }

  function choisirCible(M, f, st, N) {
    let mieux = null, ms = 1e9;
    const copains = M.eq[f.equipe];
    for (const e of M.eq[1 - f.equipe]) {
      if (e.ko || !voit(f, e)) continue;
      const d = Math.hypot(e.x - f.x, e.z - f.z), pf = e.pv / e.pvMax;
      let s = d + pf * (N.focus ? 7 : 4) - (X.efficaciteArene(f.elem, e.elems) - 1) * 4;
      if (e === st.cible) s -= 2.5;
      if (N.focus) {
        for (const a of copains) if (a !== f && !a.ko && a.ia && a.ia.cible === e) s -= 2.5;                          // on vise ce que les coéquipiers visent
        for (const a of copains) if (!a.ko && a.pv < a.pvMax * 0.5 && Math.hypot(e.x - a.x, e.z - a.z) < 8) s -= 3;   // celui qui menace un coéquipier blessé
        if (f.dist && !X.ligneLibre(f.x, f.z, e.x, e.z)) s += 4;
      }
      if (M.rec) { s -= e.graines * 3; for (const g of copains) if (!g.ko && g.graines >= 2 && Math.hypot(e.x - g.x, e.z - g.z) < 9) s -= 5; }
      if (s < ms) { ms = s; mieux = e; }
    }
    st.cible = mieux; f.cible = mieux;
  }

  // ---------- les buissons ----------
  function buissonProche(M, f, x, z, rayonMax) {
    let b = null, bd = rayonMax || 1e9;
    for (const u of M.carte.buissons) { const d = Math.hypot(u.x - x, u.z - z); if (d < bd) { bd = d; b = u; } }
    return b ? { b, d: Math.hypot(b.x - f.x, b.z - f.z) } : null;
  }
  function dansBuisson(M, f) { for (const u of M.carte.buissons) if (Math.hypot(f.x - u.x, f.z - u.z) < u.r * 0.9) return u; return null; }
  // un buisson pour l'embuscade : proche de moi, et sur le chemin des adversaires (ni à côté de notre départ ni derrière eux)
  function buissonEmbuscade(M, f, ennemiX, ennemiZ) {
    let b = null, bs = 1e9;
    for (const u of M.carte.buissons) {
      const dm = Math.hypot(u.x - f.x, u.z - f.z), de = Math.hypot(u.x - ennemiX, u.z - ennemiZ);
      if (dm > 20) continue;
      const s = dm + Math.abs(de - 10) * 0.8;
      if (s < bs) { bs = s; b = u; }
    }
    return b;
  }

  function reflechir(M, f, st, N) {
    memoire(M, f, st);
    choisirCible(M, f, st, N);
    // fuite : peu de vie
    const pf = f.pv / f.pvMax;
    if (!f.fuite && pf < N.fuite) f.fuite = true;
    if (f.fuite && pf > 0.58) f.fuite = false;
    // un coéquipier blessé à protéger / à soigner
    st.proteger = null; st.soigner = null;
    const copains = M.eq[f.equipe];
    if (N.protege && !M.rec && !f.fuite) {
      const T = N.soigne && f.super >= 100 ? ROLES_SOIN(f.famille) : null;
      let bas = null, br = 0.5;
      for (const a of copains) if (a !== f && !a.ko && a.pv / a.pvMax < br) { br = a.pv / a.pvMax; bas = a; }
      if (bas) {
        if (T) st.soigner = bas;
        else {
          // le menaçant : l'adversaire visible le plus proche du blessé, à moins de 8 m
          let me = null, md = 8;
          for (const e of M.eq[1 - f.equipe]) if (!e.ko && voit(f, e)) { const d = Math.hypot(e.x - bas.x, e.z - bas.z); if (d < md) { md = d; me = e; } }
          if (me) {
            // le protecteur est le plus proche des coéquipiers en bonne forme ; il passe devant, sauf un tireur qui reste à distance
            let pr = null, pd = 1e9;
            for (const a of copains) if (a !== bas && !a.ko && a.pv / a.pvMax >= 0.5) { const d = Math.hypot(a.x - bas.x, a.z - bas.z); if (d < pd) { pd = d; pr = a; } }
            if (pr === f && pd < 16) st.proteger = { ami: bas, ennemi: me };
          }
        }
      }
    }
  }

  // ---------- les supers adverses : s'écarter ----------
  function eviterSupers(M, f, st, N, dt) {
    const sv = M.supersVues; if (!sv || !sv.length || N.esqSuper <= 0) return null;
    for (let i = 0; i < sv.length; i++) {
      const s = sv[i];
      if (s.equipe === f.equipe || M.t - s.t > 0.8) continue;
      if (s.vus && s.vus[f.id] !== undefined) { if (s.vus[f.id]) return s; continue; }
      (s.vus || (s.vus = {}))[f.id] = false;
      if (!voit(f, s.f)) continue;
      const rx = f.x - s.x, rz = f.z - s.z, d = Math.hypot(rx, rz), along = rx * s.dx + rz * s.dz, perp = Math.abs(rx * s.dz - rz * s.dx);
      const enLigne = along > -1 && along < 18 && perp < 3.6, autour = d < 8.5;
      if (!(enLigne || autour)) continue;
      if (Math.random() < N.esqSuper) { s.vus[f.id] = true; s.enLigne = enLigne; return s; }
    }
    return null;
  }

  // ---------- la pensée de chaque image ----------
  function penser(f, dt) {
    A = A || window.ARENE.api; X = X || window.ARENE.interne;
    const M = window.ARENE.etat(); if (!M) return false;
    const prem = f.equipe === 1 && premierMatch(M);
    const N = prem ? PREMIER : (NIV[f.iaN] || NIV[1]);
    if (prem && f.iaDeg > PREMIER_DEG) f.iaDeg = PREMIER_DEG;
    const st = f.ia || (f.ia = init(f));
    st.t += dt; st.pause -= dt;
    st.penseT -= dt; if (st.penseT <= 0) { st.penseT = rnd(N.pense[0], N.pense[1]); reflechir(M, f, st, N); }
    st.strafeT -= dt; if (st.strafeT <= 0) { st.strafeT = 1.2 + Math.random() * 2; st.strafe = -st.strafe; }
    const e = st.cible && !st.cible.ko && voit(f, st.cible) ? st.cible : null;
    let mx = 0, mz = 0, tir = false, ax = 0, az = 1, role = "";
    const pf = f.pv / f.pvMax;

    // --- coincé ? (on veut avancer mais on ne bouge pas)
    st.pos.t += dt;
    if (st.pos.t >= 0.6) {
      const dep = Math.hypot(f.x - st.pos.x, f.z - st.pos.z), voulu = Math.hypot(f.mx, f.mz);
      if (voulu > 0.5 && dep < 0.5 && f.atkT <= 0 && f.esqT <= 0 && f.fonceT <= 0 && f.lent <= 0) { st.contourne = 0.9; st.contSens = Math.random() < 0.5 ? 1 : -1; st.obsPour = null; }
      st.pos.x = f.x; st.pos.z = f.z; st.pos.t = 0;
    }

    // --- esquive des projectiles
    if (f.esqCd <= 0 && f.esqT <= 0 && N.esq > 0) {
      for (const p of M.proj) {
        if (!p.act || p.f.equipe === f.equipe) continue;
        const rx = f.x - p.x, rz = f.z - p.z, d = Math.hypot(rx, rz), v = Math.hypot(p.vx, p.vz) || 1;
        if (d > 5.5 || d < 0.5) continue;
        if ((rx * p.vx + rz * p.vz) / (d * v) < 0.93) continue;
        if (Math.random() < 16.8 * dt * N.esq) { X.faireEsquive(f, -p.vz / v, p.vx / v); break; }
      }
    }
    // --- s'écarter d'une super adverse
    if (st.fuiteSuper && st.fuiteSuper.t > 0) st.fuiteSuper.t -= dt;
    if (!st.fuiteSuper || st.fuiteSuper.t <= 0) {
      const s = eviterSupers(M, f, st, N, dt);
      if (s) {
        st.fuiteSuper = { t: 0.75, s };
        if (f.esqCd <= 0 && f.esqT <= 0) { const rx = f.x - s.x, rz = f.z - s.z; if (s.enLigne) X.faireEsquive(f, -s.dz * Math.sign(rx * s.dz - rz * s.dx || 1), s.dx * Math.sign(rx * s.dz - rz * s.dx || 1)); else X.faireEsquive(f, rx, rz); }
      }
    }

    const ghost = !e ? plusRecente(st) : null;
    if (st.fuiteSuper && st.fuiteSuper.t > 0) {   // on s'écarte : de côté si la super arrive en ligne, sinon on s'éloigne
      const s = st.fuiteSuper.s, rx = f.x - s.x, rz = f.z - s.z, sg = Math.sign(rx * s.dz - rz * s.dx) || 1;
      if (s.enLigne) { mx = -s.dz * sg; mz = s.dx * sg; } else { const u = unit(rx, rz); mx = u.x; mz = u.z; }
      role = "ecarte";
    } else if (e) {
      st.sansCible = 0; st.verif = null; st.embT = 0; st.suspect = null;
      const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz) || 0.01, ux = dx / d, uz = dz / d;
      const portee = window.ARENE.reglages.porteeDist;
      // la visée (un peu à côté pour le niveau doux, en avance sur la cible pour les autres)
      if (f.dist) { const k = d / window.ARENE.reglages.vitProj * 0.6 * N.avance, px = dx + e.vx * k, pz = dz + e.vz * k, pd = Math.hypot(px, pz) || 1; ax = px / pd; az = pz / pd; } else { ax = ux; az = uz; }
      if (st.erreurT === undefined || st.erreurT <= 0) { st.erreur = (Math.random() * 2 - 1) * N.erreur; st.erreurT = 0.5; } st.erreurT -= dt;
      if (st.erreur) { const c = Math.cos(st.erreur), s2 = Math.sin(st.erreur), nx = ax * c - az * s2, nz = ax * s2 + az * c; ax = nx; az = nz; }
      const refroidit = f.cd > 0.35;
      let cx = ux, cz = uz;   // le cap pour aller vers la cible
      if (st.proteger && st.proteger.ennemi === e && !f.dist) {   // s'interposer : se mettre entre le blessé et l'adversaire, puis le combattre
        const a = st.proteger.ami, ex = e.x - a.x, ez = e.z - a.z, el = Math.hypot(ex, ez) || 1, tx = a.x + ex / el * 2.6, tz = a.z + ez / el * 2.6;
        if (Math.hypot(tx - f.x, tz - f.z) > 1.5 && d > f.reach + e.r) { const w = diriger(M, f, st, tx, tz); cx = w.x; cz = w.z; role = "protege"; }
      }
      if (f.fuite && d > 3.2) {   // peu de vie : on s'éloigne vers un buisson pour se reposer, ou vers les coéquipiers
        const bu = buissonProche(M, f, f.x, f.z, 22);
        if (bu) { const w = diriger(M, f, st, bu.b.x, bu.b.z), bd = Math.hypot(bu.b.x - f.x, bu.b.z - f.z); if (bd > bu.b.r * 0.3) { mx = w.x - ux * 0.35; mz = w.z - uz * 0.35; } }
        else { mx = -ux; mz = -uz; }
        role = "fuite";
      } else if (f.dist) {
        if (d > portee * 0.88) { const w = diriger(M, f, st, e.x, e.z); mx = w.x; mz = w.z; }
        else if (d < portee * 0.45 || (N.recule && refroidit && d < portee * 0.7) || (N.recule && d < portee * 0.62 && Math.hypot(e.vx, e.vz) > 3 && !e.dist)) {
          // reculer (pour recharger, ou parce qu'un adversaire de près arrive) : vers l'arrière, un peu de côté, sans sortir du terrain
          let bx = -ux * 0.9 - uz * st.strafe * 0.4, bz = -uz * 0.9 + ux * st.strafe * 0.4;
          if (!M.carte.dedans(f.x + bx * 4, f.z + bz * 4, 2)) { bx = -uz * st.strafe; bz = ux * st.strafe; }
          mx = bx; mz = bz; role = "recule";
        } else { mx = -uz * st.strafe * 0.65; mz = ux * st.strafe * 0.65; }
        if (d <= portee) { if (X.ligneLibre(f.x, f.z, e.x, e.z)) tir = true; else { mx += -uz * st.strafe; mz += ux * st.strafe; } }
      } else {
        const pm = f.reach + e.r;
        if (N.recule && N.focus && refroidit && !e.dist && d < pm * 1.2) { mx = -ux * 0.7 - uz * st.strafe * 0.7; mz = -uz * 0.7 + ux * st.strafe * 0.7; role = "recule"; }   // le fort frappe et se dégage
        else if (d > pm * 0.75) { const w = d > pm * 2 ? diriger(M, f, st, e.x, e.z) : { x: cx, z: cz }; mx = w.x; mz = w.z; }
        else { mx = -uz * st.strafe * 0.4; mz = ux * st.strafe * 0.4; }
        if (d <= pm) tir = true;
        else if (f.mixte && d <= window.ARENE.reglages.mixte.portee * 0.95 && X.ligneLibre(f.x, f.z, e.x, e.z)) tir = true;   // Codeur 310 : le Supergiga lance son éclair en zigzag en s'approchant (de près : le poing)
      }
      // coéquipier à soigner : on s'en approche pour que la zone de soin l'atteigne
      if (st.soigner && !f.fuite && d > 3.5) { const a = st.soigner, T = ROLES_SOIN(f.famille), zr = (T && T.p.r || 4) * 0.7; const da = Math.hypot(a.x - f.x, a.z - f.z); if (da > zr) { const w = diriger(M, f, st, a.x, a.z); mx = w.x; mz = w.z; role = "soigne"; } }
      // la super, au bon moment
      if (f.super >= 100 && !(N.focus && e.pv < e.pvMax * 0.1 && !f.dist)) {
        const quand = window.SUPER_QUAND && window.SUPER_QUAND[f.famille];
        if (quand) {
          let v = null; try { v = quand(A, f, e, ux, uz, d, dt); } catch (er) { v = null; }
          if (v && Math.random() < (0.1 + dt * 3) * N.super) X.lancerSuper(f, v);
        } else if (!f.fuite) {
          const type = window.ARENE.SUPER_DE[f.elem], loin = type === "nova" ? 5 : type === "charge" ? 8 : type === "eclair" ? 12 : 11;
          if (d < loin && (type !== "charge" || d > 2.5) && Math.random() < (0.06 + dt * 2) * N.super) X.lancerSuper(f, { dx: ux, dz: uz, cible: e, px: e.x, pz: e.z });
        }
      }
      if (f.fuite && d < 3.4) tir = true;   // acculé : on se défend
      if (!role) role = "combat";
    } else {
      // pas d'adversaire en vue
      st.sansCible += dt;
      const bu = buissonProche(M, f, f.x, f.z, 1e9), mon = dansBuisson(M, f);
      if (f.fuite) {   // on se repose dans un buisson, hors de vue
        if (bu) { const bd = bu.d; if (bd > bu.b.r * 0.35) { const w = diriger(M, f, st, bu.b.x, bu.b.z); mx = w.x; mz = w.z; } }
        if (mon && !f.vuParEnnemi && pf < 0.6) f.pv = Math.min(f.pvMax * 0.6, f.pv + f.pvMax * window.ARENE.reglages.soinBuisson * dt);
        role = "repos";
      } else if (st.soigner || (N.protege && st.proteger)) {
        const a = st.soigner || st.proteger.ami; if (Math.hypot(a.x - f.x, a.z - f.z) > 3.5) { const w = diriger(M, f, st, a.x, a.z); mx = w.x; mz = w.z; } role = "soigne";
      } else if (N.embuscade && !M.rec && ambusheur(M, f) && st.embPause <= 0 && st.sansCible < 25 && embuscade(M, f, st, ghost, dt)) {
        // embuscade : un buisson sur le chemin des adversaires ; on y attend (au plus 9 s), puis on repart
        const b = st.bush, bd = Math.hypot(b.x - f.x, b.z - f.z);
        if (bd > b.r * 0.4) { const w = diriger(M, f, st, b.x, b.z); mx = w.x; mz = w.z; }
        role = "embuscade";
      } else if (N.verifie && (st.suspect || ghost) && st.sansCible < 30) {
        // on cherche : d'abord là où on l'a vu (ou d'où est venu le coup), puis les buissons autour
        const p = st.suspect && (!ghost || st.suspect.t >= ghost.t) ? st.suspect : ghost;
        if (st.verif && st.t - st.verif.t0 > 6) { st.visites.push(st.verif.b); st.verif = null; }
        if (!st.verif && Math.hypot(p.x - f.x, p.z - f.z) < 4.5) {
          let b = null, bd = 16; for (const u of M.carte.buissons) { if (st.visites.indexOf(u) >= 0) continue; const d = Math.hypot(u.x - p.x, u.z - p.z); if (d < bd) { bd = d; b = u; } }
          if (b) st.verif = { b, t0: st.t }; else { st.suspect = null; for (const k in st.mem) delete st.mem[k]; st.visites.length = 0; }
        }
        const cible = st.verif ? st.verif.b : p, bd = Math.hypot(cible.x - f.x, cible.z - f.z);
        if (st.verif && bd < 4.5) { st.visites.push(st.verif.b); st.verif = null; }
        else if (bd > 3) { const w = diriger(M, f, st, cible.x, cible.z); mx = w.x; mz = w.z; }
        role = "verifie";
      } else if (st.sansCible > (N.verifie ? 14 : 4)) {   // on part à leur recherche (on entend du bruit)
        let c = null, cd = 1e9; for (const x of M.eq[1 - f.equipe]) if (!x.ko) { const d = Math.hypot(x.x - f.x, x.z - f.z); if (d < cd) { cd = d; c = x; } }
        if (c) { const w = diriger(M, f, st, c.x + (f.idx - 1) * 3, c.z); if (cd > window.ARENE.reglages.vue * 0.8) { mx = w.x; mz = w.z; } }
        role = "cherche";
      } else {
        // se regrouper : près de ses coéquipiers (ou du chef de l'équipe), sinon vers le centre
        let gx = 0, gz = 0, n = 0;
        if (f.equipe === 0 && M.hum && M.hum !== f && !M.hum.ko) { gx = M.hum.x; gz = M.hum.z + (f.idx - 1) * 4; n = 1; }
        else if (N.regroupe) for (const a of M.eq[f.equipe]) if (a !== f && !a.ko) { gx += a.x; gz += a.z; n++; }
        if (n && N.regroupe) { gx /= n; gz /= n; if (Math.hypot(gx - f.x, gz - f.z) > 7) { const w = diriger(M, f, st, gx, gz); mx = w.x; mz = w.z; } else { gx = (f.equipe === 0 ? -3 : 3); gz = (f.idx - 1) * 7; const d = Math.hypot(gx - f.x, gz - f.z); if (d > 2.5) { const w = diriger(M, f, st, gx, gz); mx = w.x; mz = w.z; } } }
        else { const gx2 = (f.equipe === 0 ? -3 : 3), gz2 = (f.idx - 1) * 7, d = Math.hypot(gx2 - f.x, gz2 - f.z); if (d > 2.5) { const w = diriger(M, f, st, gx2, gz2); mx = w.x; mz = w.z; } }
        role = "regroupe";
      }
      if (role !== "embuscade") { st.bush = null; if (role !== "cherche") st.embT = 0; }
      if (st.embPause > 0) st.embPause -= dt;
    }
    // Récolte : on garde les rôles du mode (porteur, ramasseur, protecteur)
    if (M.rec && !f.fuite) { const r = X.recolteMouvement(f, e); if (r) { mx = r.mx; mz = r.mz; role = "recolte"; } }
    // coincé : on tourne autour
    if (st.contourne > 0) { st.contourne -= dt; const c = Math.cos(1.1 * st.contSens), s2 = Math.sin(1.1 * st.contSens), nx = mx * c - mz * s2, nz = mx * s2 + mz * c; if (Math.hypot(mx, mz) > 0.1) { mx = nx; mz = nz; } }
    const k = N.vit; f.mx = mx * k; f.mz = mz * k; st.role = role;
    if (tir && f.cd <= 0 && f.atkT <= 0) { if (X.attaquer(f, ax, az) && N.cd !== 1) f.cd *= N.cd; }
    else if (e && f.atkT <= 0 && !f.humain) { f.dir = Math.atan2(ax, az); }
    return true;
  }
  function embuscade(M, f, st, ghost, dt) {   // vrai tant qu'on a un buisson où attendre (le temps d'attente est compté ici)
    const g = ghost || { x: f.equipe === 0 ? 14 : -14, z: 0 };
    if (!st.bush || st.bushT <= 0) { st.bush = buissonEmbuscade(M, f, g.x, g.z); st.bushT = 8; }
    st.bushT -= dt;
    if (!st.bush) return false;
    if (Math.hypot(st.bush.x - f.x, st.bush.z - f.z) <= st.bush.r * 0.4) st.embT += dt;
    if (st.embT > 9) { st.embPause = 14; st.embT = 0; st.bush = null; return false; }
    return true;
  }
  // un seul tireur (ou discret) par équipe se cache en embuscade : le premier de l'équipe qui a une attaque de loin, ou une super furtive
  function ambusheur(M, f) {
    if (f.cacheur2 !== undefined) return f.cacheur2;
    const T = window.SUPERS && window.SUPERS.TAB && window.SUPERS.TAB[f.famille];
    const discret = T && (T.g === "voile" || T.g === "embuscade");
    const ok = f.dist || discret;
    if (!ok) return false;
    for (const a of M.eq[f.equipe]) if (a !== f && a.cacheur2 === true) return false;   // déjà un
    f.cacheur2 = true; return true;
  }
  // mémoriser que le premier match est joué (à la fin du match), en chaînant l'éventuel gestionnaire déjà posé
  (function () {
    const Ar = window.ARENE; if (!Ar) return;
    const prec = Ar.surEvenement;
    Ar.surEvenement = function (type, d) {
      if (typeof prec === "function") { try { prec(type, d); } catch (e) { /* rien */ } }
      if (type !== "fin") return;
      try {
        const M = Ar.etat(), P = partieCourante();
        if (M && !M.sim && M.premier && P) { P.arenePremierFait = true; if (typeof sauver === "function") sauver(); }
      } catch (e) { /* rien */ }
    };
  })();
  window.AREN_IA = { penser, NIV, PREMIER, forcerPremier: undefined };
})();
