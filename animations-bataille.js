// animations-bataille.js (Codeur 313) : l'animation de bataille PROPRE à chaque créature, de plus en plus avancée avec la force.
// Elle se joue quand une créature attaque : en combat d'exploration (jouerAttaque, jeu.js) ET en arène (arene.js).
// Rien n'est édité ailleurs : tout passe par des crochets posés depuis ce fichier.
//   - exploration : enveloppe autour de window.jouerAttaque (effets.js) ; window.modele est enveloppée pour noter le nom de la créature dans objet.userData.nomZ ;
//   - arène : détection du début de chaque coup de base (f.atkT qui repart, f.atkFait faux) dans l'enveloppe de rendu.render, et ARENE.surEvenement("coup") pour l'impact réel ;
//   - le Colossal (f.mixte, rang supergiga) garde ses animations (Codeurs 310 et 312) : il n'est jamais touché ici.
// NIVEAUX (niveauDe(nom)) : 1 = stade 1 / rang faible ; 2 = stade 2 ; 3 = stade 3 ou rang forte ; 4 = stade 4 ; 5 = Majestueux.
//   1 : élan adapté à la forme + petite trace ; 2 : + traînée colorée de l'élément + petit impact ; 3 : enchaînement en 2 temps, particules, anneau d'impact, légère secousse ;
//   4 : pose, aura de l'élément, trail lumineux, impact stylé, secousse ; 5 : + halo doré et ralenti d'une fraction de seconde à l'impact.
// FORME (userData.anim.mode : quad, bipede, oiseau, poisson, serpent, meduse, nautile, crabe, insecte, ramper, saut) x ÉLÉMENT (9 jeux de particules) x famille (graine = n° de famille : sens, pose, couleurs, amplitude).
// « Mouvements réduits » : gestes plus sobres (amplitude réduite, moitié moins de particules), pas de secousse ni de ralenti ni d'aura.
// Technique : une seule réserve partagée (96 particules, 12 traînées, 8 anneaux, 2 auras) créée au premier usage, géométries et matières partagées (caches par couleur),
// rien ne reste après : tout est caché, le groupe est retiré de la scène et le corps de la créature retrouve sa pose de départ. Aucune lumière dynamique.
// Test / réglage : window.ANIM_BATAILLE (etat(), actif, pause). Le jeu marche très bien sans ce fichier.
(function () {
  "use strict";
  const W = window;
  const Z = W.ANIM_BATAILLE = { actif: true, lancees: 0, impacts: 0, erreurs: 0, pause: false, parNiveau: [0, 0, 0, 0, 0, 0], derniere: null, ralentiArene: false };
  const reduit = () => { try { return typeof W.mouvementsReduits === "function" && W.mouvementsReduits(); } catch (e) { return false; } };
  const cl = (x, a, b) => x < a ? a : x > b ? b : x;
  const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = k => { k = c01(k); return k * k * (3 - 2 * k); };
  const sansAccent = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const V = () => new THREE.Vector3();
  const ALEA = (a, b) => a + Math.random() * (b - a);

  // ---------------- niveau, élément, graine ----------------
  function fiche(nom) { try { return typeof CREATURES_PAR_NOM !== "undefined" ? CREATURES_PAR_NOM[nom] : null; } catch (e) { return null; } }
  function niveauDe(nom) {   // 0 = pas pour nous (Colossal), 1 à 5
    const c = fiche(nom); if (!c) return 1;
    if (c.rang === "supergiga") return 0;
    if (c.rang === "majestueux") return 5;
    let n = cl(c.stade || 1, 1, 4);
    if (c.rang === "forte") n = Math.max(n, 3);
    return n;
  }
  const PAL = {
    feu: { c: [0xff8a1e, 0xffd23a, 0xe8431c], tr: 0xff7a2a, lu: 0xffc060 },
    eau: { c: [0x4aa8e8, 0x7cc4f2, 0xbfe6ff], tr: 0x6fc0f0, lu: 0xa8dcff },
    plante: { c: [0x58b04a, 0x8fd16a, 0x3f8f3a, 0xf4a6c0], tr: 0x7cd05a, lu: 0xb8f080 },
    pierre: { c: [0x8a8a84, 0xa5a29a, 0x6f6c66], tr: 0xb5b0a4, lu: 0xe0d8c0 },
    terre: { c: [0x7a5230, 0x5e3d22, 0x93663a], tr: 0xa0763f, lu: 0xd8b070 },
    air: { c: [0xe8f6ff, 0xc9e6f5, 0xffffff], tr: 0xdff3ff, lu: 0xf0faff },
    electrique: { c: [0xffe14a, 0xfff6a0, 0xffffff], tr: 0xffe85a, lu: 0xfff6a0 },
    metal: { c: [0xd8dde6, 0xaab4c4, 0xffffff], tr: 0xe2e8f2, lu: 0xffffff },
    glace: { c: [0xbfeaff, 0x8fd4f5, 0xeaf9ff], tr: 0xa8e2fb, lu: 0xd8f4ff },
    neutre: { c: [0xf2eee4, 0xd8d0c0, 0xffffff], tr: 0xf2eee4, lu: 0xffffff },
  };
  const OR = 0xffd24a;
  function elemDe(nomElem) { const k = sansAccent(nomElem); return PAL[k] ? k : "neutre"; }
  function graine(nom) { const c = fiche(nom); return c && c.famille ? c.famille : 1; }

  // ---------------- réserve partagée ----------------
  let G = null;   // { root, geo, parts, streaks, rings, auras }
  const matCache = new Map();
  function mat(hex, add) {
    const k = hex + (add ? "a" : "n"); let m = matCache.get(k);
    if (!m) { m = add ? new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }); matCache.set(k, m); }
    return m;
  }
  function feuilleGeo() {
    try { if (typeof e_feuilleGeo === "function") return e_feuilleGeo(); } catch (e) { /* tant pis */ }
    return new THREE.PlaneGeometry(1, 0.5);
  }
  function reserve() {
    if (G) return G;
    const geo = { tetra: new THREE.TetrahedronGeometry(1), sphere: new THREE.SphereGeometry(1, 6, 5), box: new THREE.BoxGeometry(1, 1, 1), leaf: feuilleGeo(), disc: new THREE.CircleGeometry(1, 16), ring: new THREE.RingGeometry(0.78, 1, 24) };
    const root = new THREE.Group(); root.name = "animations-bataille";
    const mk = (n, f) => { const a = []; for (let i = 0; i < n; i++) { const o = f(i); o.m.visible = false; o.act = false; root.add(o.m); a.push(o); } return a; };
    const parts = mk(96, () => ({ m: new THREE.Mesh(geo.tetra, mat(0xffffff)), v: V(), sc: [1, 1, 1] }));
    const streaks = mk(12, () => ({ m: new THREE.Mesh(geo.box, mat(0xffffff, true)), a: V(), b: V() }));
    const rings = mk(8, () => { const mm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }); return { m: new THREE.Mesh(geo.ring, mm), c: V(), suit: null }; });
    const auras = mk(2, () => { const mm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }); return { m: new THREE.Mesh(geo.sphere, mm) }; });
    G = { root, geo, parts, streaks, rings, auras };
    return G;
  }
  const libre = tab => { for (let i = 0; i < tab.length; i++) if (!tab[i].act) return tab[i]; return null; };

  // une particule : o = { p, v, col, taille, vie, grav, geo, spin, env, sc, add, spirale:{w,r,mont}, ang, drag }
  function part(o) {
    const g = reserve(), p = libre(g.parts); if (!p) return null;
    p.act = true; p.t = 0; p.vie = o.vie || 0.5; p.grav = o.grav || 0; p.taille = o.taille || 0.1; p.env = o.env || "pop"; p.spin = o.spin || 0; p.drag = o.drag || 0;
    p.sp = o.spirale || null; if (p.sp) { p.cx = o.p.x; p.cz = o.p.z; p.ang = o.ang || 0; p.rad = p.sp.r; }
    p.sc = o.sc || [1, 1, 1];
    p.m.geometry = g.geo[o.geo || "tetra"]; p.m.material = mat(o.col, o.add);
    p.m.position.copy(o.p); if (o.v) p.v.copy(o.v); else p.v.set(0, 0, 0);
    p.m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    p.m.visible = true; p.m.scale.set(0.001, 0.001, 0.001);
    return p;
  }
  const zAxe = new THREE.Vector3(0, 0, 1), vq = V();
  function streak(A, B, col, larg, vie) {
    const g = reserve(), s = libre(g.streaks); if (!s) return;
    s.act = true; s.t = 0; s.vie = vie; s.larg = larg; s.m.material = mat(col, true); s.m.visible = true;
    const L = Math.max(0.05, A.distanceTo(B)); s.L = L;
    s.m.position.copy(A).add(B).multiplyScalar(0.5); s.m.quaternion.setFromUnitVectors(zAxe, vq.subVectors(B, A).normalize());
    s.m.scale.set(0.001, 0.001, L);
  }
  const camQ = () => { try { return typeof camera !== "undefined" && camera ? camera.quaternion : null; } catch (e) { return null; } };
  // anneau : mode "bill" (face à la caméra) ou "sol" (à plat) ; suit = objet à suivre (halo) ; disc = disque plein (éclat)
  function anneau(C, r1, col, vie, mode, suit, dy, r0, disc) {
    const g = reserve(), a = libre(g.rings); if (!a) return;
    a.act = true; a.t = 0; a.vie = vie; a.r0 = r0 || 0.2; a.r1 = r1; a.mode = mode || "bill"; a.suit = suit || null; a.dy = dy || 0; a.c.copy(C);
    a.m.geometry = disc ? g.geo.disc : g.geo.ring; a.disc = !!disc;
    a.m.material.color.setHex(col); a.m.visible = true; a.m.scale.set(a.r0, a.r0, 1);
    if (a.mode === "sol") a.m.rotation.set(-Math.PI / 2, 0, 0);
  }
  const v1 = V(), v2 = V(), v3 = V(), vA = V();
  function majPool(dt, sc) {
    const g = G; if (!g) return false;
    let n = 0;
    for (const p of g.parts) if (p.act) {
      p.t += dt; const k = p.t / p.vie; if (k >= 1) { p.act = false; p.m.visible = false; continue; } n++;
      if (p.sp) { p.ang += p.sp.w * dt; p.rad = p.sp.r * (1 - 0.35 * k) + 0.1; p.m.position.set(p.cx + Math.cos(p.ang) * p.rad, p.m.position.y + p.sp.mont * dt, p.cz + Math.sin(p.ang) * p.rad); }
      else {
        if (p.drag) { const d = Math.max(0, 1 - p.drag * dt); p.v.x *= d; p.v.z *= d; }
        p.v.y -= p.grav * dt; p.m.position.addScaledVector(p.v, dt);
        if (p.m.position.y < 0.03 && p.grav > 0) { p.m.position.y = 0.03; p.v.y = 0; p.v.x *= 0.6; p.v.z *= 0.6; }
      }
      if (p.spin) { p.m.rotation.x += p.spin * dt; p.m.rotation.y += p.spin * 0.8 * dt; }
      let s = p.taille * (k < 0.12 ? k / 0.12 : 1);
      if (p.env === "shrink") s *= (1 - k); else if (p.env === "grow") s *= (0.5 + k) * (1 - k * 0.7); else s *= (1 - k * k);
      p.m.scale.set(s * p.sc[0], s * p.sc[1], s * p.sc[2]);
    }
    for (const s of g.streaks) if (s.act) {
      s.t += dt; const k = s.t / s.vie; if (k >= 1) { s.act = false; s.m.visible = false; continue; } n++;
      const w = s.larg * (1 - k) * (k < 0.15 ? k / 0.15 : 1); s.m.scale.set(w, w, s.L * Math.min(1, 0.4 + k * 4));
    }
    const q = camQ();
    for (const a of g.rings) if (a.act) {
      a.t += dt; const k = a.t / a.vie; if (k >= 1) { a.act = false; a.m.visible = false; continue; } n++;
      if (a.suit) { a.suit.getWorldPosition(a.c); a.c.y += a.dy; }
      a.m.position.copy(a.c);
      const r = a.r0 + (a.r1 - a.r0) * (1 - (1 - k) * (1 - k)); a.m.scale.set(r, r, 1);
      if (a.mode === "bill" && q) a.m.quaternion.copy(q);
      a.m.material.opacity = (a.suit ? 0.6 : a.disc ? 0.7 : 0.8) * (1 - k * k) * (a.suit && k < 0.2 ? k / 0.2 : 1);
    }
    for (const a of g.auras) if (a.act) {
      a.t += dt; const k = a.t / a.vie; if (k >= 1) { a.act = false; a.m.visible = false; continue; } n++;
      a.suit.getWorldPosition(vA); a.m.position.set(vA.x, vA.y + a.dy, vA.z);
      const e = a.r * (1 + 0.08 * Math.sin(a.t * 18)) * (0.7 + 0.3 * Math.min(1, k * 5)); a.m.scale.set(e, e * 1.15, e);
      a.m.material.opacity = 0.2 * Math.min(1, k * 6) * (1 - ease((k - 0.7) / 0.3));
    }
    if (n === 0) { if (g.root.parent) g.root.parent.remove(g.root); }
    else if (sc && g.root.parent !== sc) sc.add(g.root);
    return n > 0;
  }
  function aura(suit, dy, r, col, vie) {
    const g = reserve(), a = libre(g.auras); if (!a) return;
    a.act = true; a.t = 0; a.vie = vie; a.suit = suit; a.dy = dy; a.r = r; a.m.material.color.setHex(col); a.m.visible = true;
  }

  // ---------------- particules d'élément ----------------
  // E : { key, cols (palette tournée), seed, kn } ; P = point ; n = nombre ; pw = taille ; dir = direction (unitaire, horizontale)
  function emettre(E, P, n, pw, dir, vif) {
    const cols = E.cols, red = reduit(); n = Math.max(1, Math.round(n * (red ? 0.5 : 1) * E.kn));
    for (let i = 0; i < n; i++) {
      const col = cols[i % cols.length], an = Math.random() * 6.283, rx = Math.cos(an), rz = Math.sin(an), p = P.clone();
      p.x += rx * 0.1; p.z += rz * 0.1;
      const base = { p, col };
      switch (E.key) {
        case "feu": part(Object.assign(base, { geo: "tetra", v: new THREE.Vector3(rx * 0.9 + dir.x * 0.8, ALEA(1.2, 2.8) * pw, rz * 0.9 + dir.z * 0.8), grav: -1.6, taille: 0.15 * pw, vie: ALEA(0.4, 0.7), spin: 5, env: "shrink" })); break;
        case "eau": part(Object.assign(base, { geo: "sphere", v: new THREE.Vector3(rx * 1.7, ALEA(2.4, 4.2) * pw, rz * 1.7), grav: 9, taille: 0.1 * pw, vie: ALEA(0.5, 0.75) })); break;
        case "plante": part(Object.assign(base, { geo: "leaf", v: new THREE.Vector3(rx * 1.4 + dir.x * 0.5, ALEA(1.3, 2.4) * pw, rz * 1.4 + dir.z * 0.5), grav: 1.6, taille: 0.2 * pw, vie: ALEA(0.6, 0.9), spin: 7, drag: 1.5 })); break;
        case "pierre": part(Object.assign(base, { geo: i % 2 ? "box" : "tetra", v: new THREE.Vector3(rx * 2.6, ALEA(2.2, 3.8) * pw, rz * 2.6), grav: 10, taille: 0.14 * pw, vie: ALEA(0.5, 0.75), spin: 9 })); break;
        case "terre": part(Object.assign(base, { geo: "sphere", v: new THREE.Vector3(rx * 1.9, ALEA(0.6, 1.6) * pw, rz * 1.9), grav: 1.2, taille: 0.26 * pw, vie: ALEA(0.55, 0.85), env: "grow", drag: 1.2, sc: [1, 0.75, 1] })); break;
        case "air": part(Object.assign(base, { geo: "sphere", spirale: { w: (E.seed % 2 ? 1 : -1) * ALEA(9, 13), r: ALEA(0.5, 1.3) * pw, mont: ALEA(1.2, 2.4) }, ang: an, taille: 0.1 * pw, vie: ALEA(0.5, 0.75), env: "shrink" })); break;
        case "electrique": part(Object.assign(base, { geo: "box", v: new THREE.Vector3(rx * 6, ALEA(-0.5, 3) * pw, rz * 6), taille: 0.09 * pw, vie: ALEA(0.16, 0.3), spin: 14, sc: [0.5, 0.5, 2.6], add: true })); break;
        case "metal": part(Object.assign(base, { geo: "tetra", v: new THREE.Vector3(rx * 3, ALEA(1.6, 3.2) * pw, rz * 3), grav: 5, taille: 0.1 * pw, vie: ALEA(0.3, 0.5), spin: 16, add: true })); break;
        case "glace": part(Object.assign(base, { geo: "tetra", v: new THREE.Vector3(rx * 2, ALEA(1.6, 3) * pw, rz * 2), grav: 5, taille: 0.15 * pw, vie: ALEA(0.5, 0.8), spin: 3, sc: [0.55, 1.5, 0.55] })); break;
        default: part(Object.assign(base, { geo: "sphere", v: new THREE.Vector3(rx * 1.8, ALEA(0.8, 2) * pw, rz * 1.8), grav: 3, taille: 0.14 * pw, vie: ALEA(0.4, 0.6), env: "shrink" }));
      }
    }
    if (E.key === "electrique" && vif && !red) {   // petits éclairs en zigzag
      for (let i = 0; i < 2; i++) { const an = Math.random() * 6.283, e = P.clone(); e.x += Math.cos(an) * 1.2 * pw; e.z += Math.sin(an) * 1.2 * pw; e.y += ALEA(-0.3, 0.8); streak(P, e, 0xffffff, 0.06 * pw, 0.16); }
    }
  }

  // ---------------- le geste du corps, selon la forme ----------------
  // B = élan en arrière (0 à 1), F = élan en avant (0 à 1) ; H = hauteur locale ; résultat dans D : x y z rx ry rz sx sy sz
  const D = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 };
  function geste(mode, B, F, H, t, a) {
    D.x = D.y = D.z = D.rx = D.ry = D.rz = 0; D.sx = D.sy = D.sz = 1;
    const am = a.amp, bf = B + F, sd = a.side;
    switch (mode) {
      case "bipede": D.z = H * (0.38 * F - 0.22 * B) * am; D.rx = (0.42 * F - 0.3 * B) * am; D.sy = 1 - 0.07 * B + 0.04 * F; D.y = H * 0.05 * F; break;
      case "oiseau": D.y = H * (0.4 * B - 0.1 * F) * am; D.z = H * 0.55 * F * am; D.rx = (0.55 * F - 0.2 * B) * am; D.sx = 1 + 0.14 * Math.sin(t * 38) * (0.4 + bf); D.rz = 0.15 * sd * F; break;
      case "poisson": D.z = H * 0.7 * F * am - H * 0.15 * B; D.rz = 0.38 * Math.sin(t * 30) * bf * am; D.ry = 0.22 * Math.sin(t * 22) * bf * am; D.y = H * 0.1 * F; break;
      case "serpent": D.z = H * (0.8 * F - 0.28 * B) * am; D.sy = 1 - 0.16 * B; D.rx = 0.3 * F - 0.12 * B; D.rz = 0.26 * Math.sin(t * 26) * bf * am; D.ry = 0.2 * sd * Math.sin(t * 18) * bf * am; break;
      case "meduse": D.sy = 1 - 0.28 * B + 0.3 * F; D.sx = D.sz = 1 + 0.16 * B - 0.14 * F; D.y = H * 0.22 * F * am; D.z = H * 0.35 * F * am; break;
      case "nautile": D.z = H * 0.4 * F * am; D.ry = sd * 3.1 * ease(a.prog) * am; D.rx = 0.2 * F; D.y = H * 0.1 * B; break;
      case "crabe": D.x = sd * H * 0.3 * (F - B) * am; D.rz = sd * 0.26 * F - sd * 0.12 * B; D.z = H * 0.3 * F * am; D.sy = 1 - 0.06 * B; break;
      case "insecte": D.y = H * (0.45 * B - 0.1 * F) * am; D.x = Math.sin(t * 34) * 0.14 * H * bf * am; D.z = H * 0.75 * F * am; D.rx = 0.45 * F; D.rz = 0.2 * sd * bf; break;
      case "ramper": D.sz = 1 + 0.45 * F; D.z = H * 0.5 * F * am - H * 0.1 * B; D.sy = 1 - 0.12 * F - 0.08 * B; D.rx = 0.12 * F; break;
      case "saut": D.y = H * (0.7 * Math.sin(Math.PI * c01(a.prog * 1.6)) + 0.1 * B) * am; D.z = H * 0.65 * F * am; D.rx = 0.32 * F - 0.14 * B; D.sy = 1 - 0.14 * B; break;
      default: D.z = H * (0.5 * F - 0.2 * B) * am; D.rx = (0.3 * F - 0.18 * B) * am; D.y = H * (0.07 * F - 0.04 * B); D.sy = 1 - 0.06 * B; D.sz = 1 + 0.06 * F;
    }
    if (a.variante === 1) { D.ry += sd * 0.5 * F * am; D.rz += sd * 0.12 * F; }        // coup de biais
    else if (a.variante === 2) { D.y += H * 0.18 * F * am; D.rx += 0.14 * F * am; }    // petit bond en plus
    if (a.lvl >= 4) {   // la pose de prestige : on se redresse, on gonfle, on tourne un peu
      const pose = a.pose; D.y += H * 0.1 * pose * am; D.sx *= 1 + 0.05 * pose; D.sy *= 1 + 0.05 * pose; D.sz *= 1 + 0.05 * pose; D.ry += sd * 0.35 * pose * am;
    }
  }
  function beatEnv(t, b) {   // B (élan arrière) et F (élan avant) à ce temps
    const B = ease((t - b.s) / Math.max(0.02, b.w - b.s)) * (1 - ease((t - b.w) / 0.08));
    const F = ease((t - b.w) / Math.max(0.03, b.i - b.w + 0.04)) * (1 - ease((t - (b.i + 0.04)) / b.r));
    return [B, F];
  }

  // ---------------- une animation en cours ----------------
  const anims = [];
  function taille(o) { const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); return s.y || 1; }
  function creer(o, sc, nom, elemNom, opt) {
    const lvl = opt.lvl, seed = graine(nom), key = elemDe(elemNom), pal = PAL[key];
    const g = o.children && o.children[0]; if (!g) return null;
    // Codeur 381 : si une attaque précédente de ce corps tourne encore, on la termine AVANT de copier la pose de repos : sinon la copie contenait sa pose penchée (rotation, échelle) et la remise « au repos » la gardait, d'où une créature qui basculait un peu plus à chaque attaque
    for (let k = anims.length - 1; k >= 0; k--) if (anims[k].g === g) terminer(anims[k]);
    const rot = seed % 3, cols = pal.c.map((c, i) => pal.c[(i + rot) % pal.c.length]);
    const a = {
      o, g, sc, nom, lvl, seed, key, pal, f: opt.f || null, exp: !opt.f, t: 0, real: 0, T: 0.8, beats: [], pose: 0, dtc: 0,
      mode: (o.userData.anim && o.userData.anim.mode) || "quad", side: (seed >> 1) & 1 ? 1 : -1, variante: seed % 3, amp: (0.92 + ((seed * 7) % 5) / 25) * (reduit() ? 0.45 : 1),
      E: { key, cols, seed, kn: 0.85 + (seed % 4) * 0.1 }, snap: { p: g.position.clone(), r: g.rotation.clone(), s: g.scale.clone() },
      H: opt.H, Hm: opt.Hm, ech: cl(opt.Hm / 1.3, 0.9, 1.8), A: V(), Bp: V(), dir: V(), reach: opt.reach || 3, hit: false, acc: 0, slow: 0, fin: false, prog: 0, cibleG: null,
    };
    a.dir.copy(opt.dir).setY(0); if (a.dir.lengthSq() < 1e-4) a.dir.set(0, 0, 1); a.dir.normalize();
    // chronologie : exploration (l'effet d'effets.js touche la cible vers 0,5 s) ou arène (le coup part ~0,14 s après le début)
    if (a.exp) {
      if (lvl < 3) { a.beats = [{ s: 0, w: 0.36, i: 0.5, r: 0.26, k: 1, hit: true, p: 1 }]; a.T = 0.78; }
      else { a.beats = [{ s: 0, w: 0.2, i: 0.34, r: 0.18, k: 0.55, hit: false, p: 0.6 }, { s: 0.4, w: 0.47, i: 0.58, r: 0.24, k: 1, hit: true, p: 1 }]; a.T = 0.88 + (lvl >= 4 ? 0.05 : 0); }
    } else if (lvl < 3) { a.beats = [{ s: 0, w: 0.06, i: 0.2, r: 0.3, k: 1, hit: true, p: 1 }]; a.T = 0.62; }
    else { a.beats = [{ s: 0, w: 0.06, i: 0.2, r: 0.14, k: 1, hit: true, p: 1 }, { s: 0.3, w: 0.34, i: 0.44, r: 0.24, k: 1, hit: false, p: 0.8 }]; a.T = 0.8; }
    return a;
  }
  function demarrer(a) {
    const old = a.f ? anims.find(x => x.f === a.f) : anims.find(x => x.o === a.o); if (old) terminer(old);
    anims.push(a); Z.lancees++; Z.parNiveau[a.lvl]++; Z.derniere = { nom: a.nom, lvl: a.lvl, mode: a.mode, elem: a.key, seed: a.seed, variante: a.variante };
    if (a.lvl >= 4 && !reduit()) {   // aura de l'élément dès la pose ; halo doré pour les Majestueux
      aura(a.o, a.Hm * 0.5, a.Hm * 0.62, a.lvl >= 5 ? OR : a.pal.lu, a.T);
      if (a.lvl >= 5) {
        v1.set(0, 0, 0);
        anneau(v1, a.Hm * 0.42, OR, a.T, "bill", a.o, a.Hm * 1.08, a.Hm * 0.3);
        anneau(v1, a.Hm * 0.62, 0xfff0b0, a.T * 0.8, "bill", a.o, a.Hm * 1.08, a.Hm * 0.45);
      }
    }
    reserve();
  }
  function terminer(a) {
    if (a.fin) return; a.fin = true;
    try { a.g.position.copy(a.snap.p); a.g.rotation.copy(a.snap.r); a.g.scale.copy(a.snap.s); } catch (e) { /* objet retiré */ }
    const i = anims.indexOf(a); if (i >= 0) anims.splice(i, 1);
  }

  function trace(a, k) {   // la traînée du geste : des particules de l'élément le long du chemin
    const lvl = a.lvl; if (lvl < 2 || reduit()) return;
    const tip = v2.copy(a.A).lerp(a.Bp, k);
    a.acc += [0, 0, 26, 40, 56, 72][lvl] * a.E.kn * a.dtc; const n = Math.floor(a.acc); a.acc -= n;
    for (let i = 0; i < n; i++) {
      part({ p: tip.clone().add(new THREE.Vector3(ALEA(-0.15, 0.15), ALEA(-0.15, 0.2), ALEA(-0.15, 0.15))), v: new THREE.Vector3(ALEA(-0.4, 0.4), ALEA(-0.2, 0.6), ALEA(-0.4, 0.4)), col: lvl >= 5 && i % 2 ? OR : a.pal.tr, geo: "sphere", taille: (0.1 + 0.03 * lvl) * a.ech, vie: 0.28 + 0.03 * lvl, env: "shrink", add: lvl >= 4 });
    }
  }
  function swing(a, b) {   // au début de la frappe : le trait du geste
    const lvl = a.lvl, from = v1.copy(a.A).lerp(a.Bp, 0.18), to = v2.copy(a.A).lerp(a.Bp, b.k);
    const larg = [0, 0.05, 0.1, 0.15, 0.24, 0.3][lvl] * a.ech;
    streak(from, to, lvl >= 5 ? 0xfff0b0 : lvl >= 2 ? a.pal.tr : 0xffffff, larg, 0.22 + 0.03 * lvl);
    if (lvl >= 4 && !reduit()) { v3.copy(from); v3.y += 0.25 * a.side; streak(v3, to, a.pal.lu, larg * 0.6, 0.3); }
    if (lvl >= 5 && !reduit()) { v3.copy(from); v3.y -= 0.25 * a.side; streak(v3, to, OR, larg * 0.5, 0.34); }
    if (lvl === 1) emettre(a.E, to, 3, 0.8 * a.ech, a.dir, false);   // la petite trace
  }
  function impact(a, P, puis) {   // P = point touché, puis = 0 à 1
    const lvl = a.lvl, red = reduit(), gr = a.ech, pw = gr * (0.8 + 0.2 * lvl) * puis;
    Z.impacts++;
    emettre(a.E, P, [0, 4, 8, 13, 19, 26][lvl] * (0.6 + 0.4 * puis), pw, a.dir, lvl >= 3);
    if (lvl >= 2) anneau(P, [0, 0.8, 1.1, 1.9, 2.6, 3.1][lvl] * gr * (0.7 + 0.3 * puis), lvl >= 5 ? OR : a.pal.lu, lvl >= 4 ? 0.45 : 0.32, lvl >= 3 ? "sol" : "bill", null, 0, 0.2);
    if (lvl >= 3) anneau(P, [0, 0, 0, 1.4, 2.2, 2.6][lvl] * gr, a.pal.c[0], 0.3, "bill", null, 0, 0.1);
    if (lvl >= 4) {   // éclat stylé : disque lumineux qui claque + étincelles brillantes
      anneau(P, 1.6 * gr, lvl >= 5 ? 0xfff6c8 : 0xffffff, 0.16, "bill", null, 0, 0.3, true);
      if (!red) emettre({ key: "metal", cols: [lvl >= 5 ? OR : a.pal.lu, 0xffffff], seed: a.seed, kn: 1 }, P, lvl >= 5 ? 14 : 8, 0.9, a.dir, false);
    }
    if (lvl >= 5 && !red) for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; part({ p: P.clone(), v: new THREE.Vector3(Math.cos(an) * 3.2, 1.4, Math.sin(an) * 3.2), col: OR, geo: "tetra", taille: 0.14, vie: 0.5, grav: 3, spin: 8, add: true }); }
    if (lvl >= 3 && !red) {   // secousse : caméra d'arène (M.secousse) ; en exploration, la cible tremble un instant
      if (!a.exp) { try { const M = W.ARENE && W.ARENE.etat && W.ARENE.etat(); if (M && !(W.SENSATION && W.SENSATION.actif === false)) M.secousse = Math.max(M.secousse || 0, 0.06 + 0.035 * lvl); } catch (e) { Z.erreurs++; } }
      else if (a.cibleG) secouerCible(a);
    }
    if (lvl >= 5 && !red) a.slow = 0.16;   // ralenti d'une fraction de seconde (Majestueux)
  }
  const secousses = [];
  function secouerCible(a) {
    const g = a.cibleG; for (const s of secousses) if (s.g === g) { s.t = 0; return; }
    secousses.push({ g, x: g.position.x, t: 0, dur: 0.24, amp: 0.05 + 0.025 * a.lvl });
  }
  function majSecousses(dt) {
    for (let i = secousses.length - 1; i >= 0; i--) {
      const s = secousses[i]; s.t += dt; const k = s.t / s.dur;
      if (k >= 1) { s.g.position.x = s.x; secousses.splice(i, 1); continue; }
      s.g.position.x = s.x + Math.sin(s.t * 70) * s.amp * (1 - k);
    }
  }

  function majAnims(dt, rdt, sc) {
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i];
      a.real += rdt;
      if (a.sc !== sc) { if (a.real > 3) terminer(a); continue; }
      if (!a.o.parent || (a.f && a.f.ko) || a.real > 4) { terminer(a); continue; }
      let d = dt; if (a.slow > 0) { a.slow -= rdt; d *= 0.4; }   // ralenti d'impact (Majestueux)
      a.t += d; a.dtc = d; a.prog = c01(a.t / a.T);
      let B = 0, F = 0;
      for (const b of a.beats) {
        const e = beatEnv(a.t, b); if (e[0] > B) B = e[0]; if (e[1] > F) F = e[1];
        if (!b.vu && a.t >= b.w) { b.vu = true; swing(a, b); }
        if (a.t >= b.w && a.t < b.i + 0.05) trace(a, c01((a.t - b.w) / (b.i - b.w + 0.05)) * b.k);
        if (!b.fait && a.t >= b.i) {
          b.fait = true;
          if (a.exp) impact(a, (b.hit ? v1.copy(a.Bp) : v1.copy(a.A).lerp(a.Bp, b.k)), b.p);
          else if (!b.hit) impact(a, v1.copy(a.A).addScaledVector(a.dir, a.reach * 0.9), b.p * 0.7);
        }
      }
      a.pose = a.lvl >= 4 ? c01(a.t / 0.18) * (1 - ease((a.t - a.beats[0].w) / 0.25)) : 0;
      try {
        geste(a.mode, B, F, a.H, a.t, a);
        const g = a.g, s = a.snap;
        g.position.set(s.p.x + D.x, s.p.y + D.y, s.p.z + D.z);
        g.rotation.set(s.r.x + D.rx, s.r.y + D.ry, s.r.z + D.rz);
        g.scale.set(s.s.x * D.sx, s.s.y * D.sy, s.s.z * D.sz);
      } catch (e) { Z.erreurs++; }
      if (a.t >= a.T) terminer(a);
    }
  }

  // ---------------- exploration ----------------
  function nomDeObjet(o) {
    if (o && o.userData && o.userData.nomZ) return o.userData.nomZ;
    try { if (typeof combat !== "undefined" && combat && combat.objets) { if (combat.objets.moi === o && combat.moi) return combat.moi.nom; if (combat.objets.adv === o && combat.adv) return combat.adv.nom; } } catch (e) { /* rien */ }
    return null;
  }
  function lancerExploration(scene, lanceur, cible, nomAtt) {
    if (!Z.actif || !lanceur || !cible) return;
    const at = (typeof ATTAQUES !== "undefined" && ATTAQUES[nomAtt]) || null;
    if (at && !at.puissance) return;   // un soutien n'est pas une attaque
    const nom = nomDeObjet(lanceur); if (!nom) return;
    const lvl = niveauDe(nom); if (!lvl) return;
    let el = at && sansAccent(at.element) !== "neutre" ? at.element : null;
    if (!el) { const c = fiche(nom); el = c ? c.element : "Neutre"; }
    const H = taille(lanceur), a0 = new THREE.Vector3(), b0 = new THREE.Vector3();
    lanceur.getWorldPosition(a0); a0.y += H * 0.5; cible.getWorldPosition(b0); b0.y += taille(cible) * 0.5;
    const dir = b0.clone().sub(a0);
    const a = creer(lanceur, scene, nom, el, { lvl, H: H / Math.max(0.2, lanceur.scale.y), Hm: H, dir, reach: dir.length() });
    if (!a) return;
    a.A.copy(a0).addScaledVector(a.dir, 0.2); a.Bp.copy(b0); a.cibleG = cible.children && cible.children[0];
    demarrer(a);
  }

  // ---------------- arène ----------------
  function detecterArene(M, sc) {
    if (!M || M.sc !== sc || M.sim || !M.tous) return;
    for (const f of M.tous) {
      if (f.mixte || f.ko || !f.m) { f._z313 = false; continue; }
      if (f.atkT > 0 && !f.atkFait) {
        if (f._z313) continue;
        f._z313 = true;
        const lvl = niveauDe(f.nom); if (!lvl) continue;
        const sy = f.m.scale.y || 1;
        const a = creer(f.m, sc, f.nom, f.elem, { lvl, f, H: f.h / sy, Hm: f.h, dir: new THREE.Vector3(f.ax, 0, f.az), reach: f.dist ? f.r + 2 : f.reach });
        if (!a) continue;
        a.A.set(f.x, f.h * 0.5, f.z).addScaledVector(a.dir, f.r * 0.6); a.Bp.set(f.x, f.h * 0.5, f.z).addScaledVector(a.dir, a.reach * 0.95);
        demarrer(a);
        if (f.dist) tirDistance(a);
      } else if (f.atkT <= 0) f._z313 = false;
    }
  }
  function tirDistance(a) {   // attaque à distance : le souffle part devant la bouche, le projectile du jeu suit
    const P = a.A.clone().addScaledVector(a.dir, a.f.r * 0.5), lvl = a.lvl, geo = a.key === "plante" ? "leaf" : (a.key === "glace" || a.key === "pierre" || a.key === "feu") ? "tetra" : "sphere";
    for (let i = 0, n = Math.round((3 + lvl * 2) * (reduit() ? 0.5 : 1)); i < n; i++) {
      const sp = ALEA(5, 9);
      part({ p: P.clone().add(new THREE.Vector3(ALEA(-0.2, 0.2), ALEA(-0.15, 0.2), ALEA(-0.2, 0.2))), v: new THREE.Vector3(a.dir.x * sp + ALEA(-0.8, 0.8), ALEA(-0.3, 0.9), a.dir.z * sp + ALEA(-0.8, 0.8)), col: a.E.cols[i % a.E.cols.length], geo, taille: 0.1 + 0.02 * lvl, vie: 0.28, env: "shrink", spin: 6, add: a.key === "electrique" || a.key === "metal" });
    }
  }
  function surEvenement(type, d) {
    if (type !== "coup" || !d || !d.src || !d.dst) return;
    const a = anims.find(x => x.f === d.src && !x.hit && x.t < 0.9);
    if (!a) return;
    a.hit = true;
    a.dir.set(d.dst.x - d.src.x, 0, d.dst.z - d.src.z).normalize();
    impact(a, new THREE.Vector3(d.dst.x, Math.max(0.5, d.dst.h * 0.5), d.dst.z), d.efficacite > 1 ? 1.15 : d.efficacite < 1 ? 0.8 : 1);
  }

  // ---------------- boucle : dans l'enveloppe de rendu.render ----------------
  let tPrec = 0, installe = false;
  function installer() {
    if (installe || typeof rendu === "undefined" || !rendu || typeof rendu.render !== "function") return;
    installe = true;
    const orig = rendu.render.bind(rendu);
    rendu.render = function (sc, ca) {
      if (Z.actif && sc) { try { avantRendu(sc); } catch (e) { Z.erreurs++; if (Z.erreurs < 4) console.error(e); } }
      return orig(sc, ca);
    };
  }
  function avantRendu(sc) {
    const t = performance.now() / 1000; let rdt = tPrec ? t - tPrec : 0.016; tPrec = t; rdt = cl(rdt, 0, 0.05);
    let M = null; try { M = W.ARENE && W.ARENE.etat && W.ARENE.etat(); } catch (e) { M = null; }
    const arene = !!(M && M.sc === sc);
    if (arene) detecterArene(M, sc);
    if (!anims.length && !secousses.length && !(G && G.root.parent)) return;
    let dt = rdt; if (arene) dt = M.pause ? 0 : rdt * (M.ts === undefined ? 1 : M.ts); if (Z.pause) dt = 0;
    if (arene && M.phase === "jeu" && !reduit()) {   // ralenti d'impact en arène : M.ts baisse un instant (jamais pendant la fin du match)
      const lent = anims.some(a => a.slow > 0 && a.sc === sc);
      if (lent && M.ts === 1) { M.ts = 0.4; Z.ralentiArene = true; } else if (!lent && Z.ralentiArene) { if (M.ts === 0.4) M.ts = 1; Z.ralentiArene = false; }
    }
    majAnims(dt, Z.pause ? 0 : rdt, sc);
    majSecousses(dt);
    majPool(dt, sc);
  }
  Z.etat = function () {
    const g = G, n = tab => g ? tab.filter(p => p.act).length : 0;
    return { anims: anims.map(a => ({ nom: a.nom, lvl: a.lvl, t: +a.t.toFixed(2), T: a.T, mode: a.mode, elem: a.key })), actives: g ? n(g.parts) : 0, traits: g ? n(g.streaks) : 0, anneaux: g ? n(g.rings) : 0, auras: g ? n(g.auras) : 0, dansScene: !!(g && g.root.parent), secousses: secousses.length };
  };
  Z.niveauDe = niveauDe;
  Z.essai = function (scene, lanceur, cible, nomAtt) { lancerExploration(scene, lanceur, cible, nomAtt); };   // pour les tests : l'animation seule, sans l'effet d'effets.js

  // ---------------- branchements ----------------
  function brancher() {
    if (typeof W.modele === "function") {   // retient le nom de la créature dans son objet (sert à retrouver niveau, élément et famille)
      const m0 = W.modele;
      W.modele = function (nom) { const r = m0.apply(this, arguments); try { if (r && r.userData) r.userData.nomZ = nom; } catch (e) { /* rien */ } return r; };
    }
    if (typeof W.jouerAttaque === "function") {
      const j0 = W.jouerAttaque;
      W.jouerAttaque = function (scene, lanceur, cible, nomAtt) {
        const p = j0.apply(this, arguments);
        try { lancerExploration(scene, lanceur, cible, nomAtt); } catch (e) { Z.erreurs++; console.error(e); }
        return p;
      };
    }
    if (W.ARENE) { const prec = W.ARENE.surEvenement; W.ARENE.surEvenement = function (type, d) { if (typeof prec === "function") { try { prec(type, d); } catch (e) { Z.erreurs++; } } try { surEvenement(type, d); } catch (e) { Z.erreurs++; } }; }
    const att = setInterval(() => { try { installer(); } catch (e) { Z.erreurs++; } if (installe) clearInterval(att); }, 100);
  }
  brancher();
})();
