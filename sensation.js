// sensation.js (Codeur 290, phase F partie 1) : la « sensation de jeu » en arène et en combat classique.
//   - retours de coup : petit gel d'image (hit-stop 40 à 70 ms) sur les gros coups, éclair blanc sur la créature touchée, léger recul visuel,
//     secousse de caméra proportionnelle (coupée si « mouvements réduits »), chiffres de dégâts qui sautent (doré et plus gros si très efficace, gris si peu efficace), « K.O. » doux ;
//   - sons synthétisés (WebAudio via SONS.ajouterEffet, rien à télécharger, volume = bus des effets du réglage existant) : tir, impact, impact-fort, super-prete, super-lancee, graine, victoire, defaite, compte, compte-final, clic ; le « ko » est adouci ;
//   - ralenti de victoire : le dernier K.O. d'un match d'arène passe au ralenti (~1 s) avec un zoom doux vers la créature, puis l'écran de fin.
// Branchement : ARENE.surEvenement (coup, ko, super, attaque, fin), une enveloppe autour de window.majArene (gel et ralenti = on réduit le dt donné à l'arène),
// une enveloppe autour de rendu.render (caméra, éclairs, chiffres : même point pour l'arène et le combat classique), et deux crochets dans jeu.js (SENSATION.coupClassique, SENSATION.koClassique).
// Rien n'est alloué dans les boucles d'images (objets et éléments réutilisés). Le jeu marche très bien sans ce fichier.
(function () {
  "use strict";
  const W = window;
  const S = W.SENSATION = { gels: 0, coups: 0, nombres: 0, ralentis: 0, sons: {}, erreurs: 0, actif: true, msEnveloppe: 0, nImages: 0 };
  const reduit = () => { try { return typeof W.mouvementsReduits === "function" && W.mouvementsReduits(); } catch (e) { return false; } };
  const maintenant = () => performance.now() / 1000;

  // ---------------- sons ----------------
  function ajouterSons() {
    if (typeof SONS === "undefined" || !SONS.ajouterEffet) return;
    const O = () => SONS.outils();   // osc(type, hz, t, dur, gain, ?, hzFin), bruit(t, dur, gain, filtre, hz, q, ?, hzFin), nt(midi, dur, t, gain, type)
    const def = (nom, f) => SONS.ajouterEffet(nom, function (t) { S.sons[nom] = (S.sons[nom] || 0) + 1; f(O(), t); });
    def("tir", (o, t) => { o.osc("sine", 760, t, 0.1, 0.08, null, 320); o.bruit(t, 0.05, 0.05, "bandpass", 2600, 1); });
    def("impact", (o, t) => { o.osc("sine", 170, t, 0.12, 0.2, null, 70); o.bruit(t, 0.06, 0.12, "lowpass", 900, 1); });
    def("impact-fort", (o, t) => { o.osc("sine", 130, t, 0.22, 0.28, null, 45); o.bruit(t, 0.1, 0.18, "bandpass", 1800, 0.8); o.osc("triangle", 90, t + 0.02, 0.12, 0.1, null, 50); });
    def("super-prete", (o, t) => { [79, 84, 88].forEach((m, i) => o.nt(m, 0.35, t + i * 0.09, 0.08, "sine")); o.osc("sine", 3000, t + 0.3, 0.2, 0.03, null, 3600); });
    def("super-lancee", (o, t) => { o.osc("sawtooth", 180, t, 0.4, 0.07, null, 820); o.bruit(t, 0.35, 0.08, "bandpass", 800, 1.2, null, 3200); o.nt(72, 0.5, t + 0.12, 0.1, "triangle"); o.nt(79, 0.5, t + 0.14, 0.08, "sine"); });
    def("graine", (o, t) => { o.osc("sine", 1200, t, 0.07, 0.1, null, 1700); o.osc("sine", 1800, t + 0.06, 0.12, 0.08); });
    def("victoire", (o, t) => { [67, 72, 76, 79].forEach((m, i) => o.nt(m, 0.25, t + i * 0.13, 0.11, "triangle")); [72, 76, 79, 84].forEach(m => o.nt(m, 1.0, t + 0.6, 0.07, "sine")); });
    def("defaite", (o, t) => { [72, 69, 65].forEach((m, i) => o.nt(m, 0.5, t + i * 0.28, 0.08, "sine")); });
    def("compte", (o, t) => { o.osc("sine", 660, t, 0.12, 0.13); });
    def("compte-final", (o, t) => { o.osc("sine", 990, t, 0.35, 0.14); o.osc("triangle", 1485, t, 0.3, 0.05); });
    def("clic", (o, t) => { o.osc("triangle", 1000, t, 0.04, 0.07, null, 720); });
    // « K.O. » plus doux que l'ancien : descente de sinus, sans bruit
    SONS.ajouterEffet("ko", function (t) { const o = O(); S.sons.ko = (S.sons.ko || 0) + 1; o.osc("sine", 440, t, 0.5, 0.11, null, 170); o.osc("sine", 262, t + 0.25, 0.5, 0.07, null, 110); });
  }
  const dernierSon = {};
  function jouer(nom) {
    const t = maintenant(); if (dernierSon[nom] && t - dernierSon[nom] < 0.06) return; dernierSon[nom] = t;
    try { if (typeof SONS !== "undefined" && SONS.effet) SONS.effet(nom); } catch (e) { S.erreurs++; }
  }
  S.jouer = jouer;

  // ---------------- réserves d'objets réutilisés ----------------
  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), q4 = new THREE.Quaternion();
  const camSauve = new THREE.Vector3();
  let sceneFlash = null, geoFlash = null;
  const flashs = [];   // { mesh, mat, t, dur, max, x, y, z, ax, ay, az }
  const nombres = [];  // { el, act, x, y, z, t, dur, genre, dx, taille }
  const reculs = [];   // { obj, dx, dz, t, dur, amp, ox, oy, oz, applique }
  let conteneur = null;

  function creerReserves() {
    if (!geoFlash) {
      geoFlash = new THREE.SphereGeometry(1, 12, 8);
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
        const mesh = new THREE.Mesh(geoFlash, mat); mesh.visible = false; mesh.renderOrder = 20; mesh.frustumCulled = false;
        flashs.push({ mesh, mat, t: 0, dur: 0, max: 0, x: 0, y: 0, z: 0, ax: 1, ay: 1, az: 1, act: false });
      }
      for (let i = 0; i < 4; i++) reculs.push({ obj: null, dx: 0, dz: 0, t: 0, dur: 0.14, amp: 0, ox: 0, oy: 0, oz: 0, applique: false, act: false });
    }
    if (!conteneur && document.body) {
      conteneur = document.createElement("div"); conteneur.id = "sensation-nombres";
      conteneur.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:59;overflow:hidden";
      document.body.appendChild(conteneur);
      const st = document.createElement("style");   // l'arène cache les enfants du body (arene.js : body.en-arene > *) : on se déclare visible
      st.textContent = "body.en-arene > #sensation-nombres#sensation-nombres#sensation-nombres { display:block !important }"; document.head.appendChild(st);
      for (let i = 0; i < 14; i++) {
        const el = document.createElement("div");
        el.style.cssText = "position:absolute;left:0;top:0;display:none;font:900 26px/1 system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.55),0 0 6px rgba(0,0,0,.5);white-space:nowrap;will-change:transform,opacity";
        conteneur.appendChild(el);
        nombres.push({ el, act: false, x: 0, y: 0, z: 0, t: 0, dur: 1, genre: 0, dx: 0, taille: 26 });
      }
    }
  }

  // ---------------- caméra ----------------
  const cam = { secT: 0, secDur: 0.2, secAmp: 0 };
  const ral = { actif: false, t: 0, fx: 0, fy: 0, fz: 0, focus: false };
  let gel = 0, dernierGel = -9, dernierKO = null;

  // ---------------- événements d'arène ----------------
  function hauteur(f) { return (f && f.h) || (f && f.g && f.g.userData && f.g.userData.h) || 1.5; }

  function lancerFlash(x, y, z, rx, ry, rz, couleur, dur, max) {
    let e = null;
    for (let i = 0; i < flashs.length; i++) if (!flashs[i].act) { e = flashs[i]; break; }
    if (!e) e = flashs[0];
    e.act = true; e.t = 0; e.dur = dur; e.max = max; e.x = x; e.y = y; e.z = z; e.ax = rx; e.ay = ry; e.az = rz; e.mat.color.setHex(couleur);
    e.mesh.visible = true;
  }
  function lancerNombre(x, y, z, texte, genre) {   // genre : 0 normal, 1 très efficace, 2 peu efficace, 3 K.O.
    let n = null;
    for (let i = 0; i < nombres.length; i++) if (!nombres[i].act) { n = nombres[i]; break; }
    if (!n) return;
    n.act = true; n.t = 0; n.x = x; n.y = y; n.z = z; n.genre = genre; n.dx = (Math.random() - 0.5) * 36;
    n.dur = genre === 3 ? 1.5 : genre === 1 ? 1.1 : 0.9;
    n.taille = genre === 1 ? 40 : genre === 2 ? 20 : genre === 3 ? 30 : 28;
    const s = n.el.style; n.el.textContent = texte; s.display = "block"; s.fontSize = n.taille + "px";
    s.color = genre === 1 ? "#ffd84a" : genre === 2 ? "#c9cfcc" : genre === 3 ? "#e9f1ff" : "#ffffff";
    s.letterSpacing = genre === 3 ? "2px" : "0";
    s.opacity = "0";
    S.nombres++;
  }
  function lancerRecul(obj, dx, dz, amp) {
    if (!obj || reduit()) return;
    let r = null;
    for (let i = 0; i < reculs.length; i++) { if (!reculs[i].act) { r = reculs[i]; break; } if (reculs[i].obj === obj) { r = reculs[i]; break; } }
    if (!r) return;
    const n = Math.hypot(dx, dz) || 1;
    r.act = true; r.obj = obj; r.dx = dx / n; r.dz = dz / n; r.t = 0; r.amp = amp; r.applique = false;
  }
  function secousse(amp) { if (reduit()) return; if (amp > cam.secAmp * (cam.secT > 0 ? cam.secT / cam.secDur : 0)) { cam.secAmp = amp; cam.secT = cam.secDur = 0.22; } }

  function coup(src, dst, degats, ef, pvMax, positionMonde) {
    S.coups++;
    const ratio = degats / Math.max(1, pvMax);
    const genre = ef > 1 ? 1 : ef < 1 ? 2 : 0;
    const gros = ratio >= 0.1 || ef > 1;
    // éclair blanc sur la créature touchée + recul + secousse
    lancerFlash(positionMonde.x, positionMonde.y, positionMonde.z, positionMonde.rx, positionMonde.ry, positionMonde.rz, 0xffffff, 0.14, ef > 1 ? 0.6 : 0.45);
    if (positionMonde.obj && src) lancerRecul(positionMonde.obj, positionMonde.dx, positionMonde.dz, Math.min(0.5, 0.12 + ratio * 0.9));
    secousse(Math.min(0.2, 0.03 + ratio * 0.5 + (ef > 1 ? 0.03 : 0)));
    lancerNombre(positionMonde.x, positionMonde.y + positionMonde.ry * 0.9, positionMonde.z, String(Math.max(1, Math.round(degats))), genre);
    jouer(ef > 1 || ratio >= 0.2 ? "impact-fort" : "impact");
    return gros ? ratio : -1;
  }

  const pm = { x: 0, y: 0, z: 0, rx: 1, ry: 1, rz: 1, obj: null, dx: 0, dz: 1 };
  function surEvenement(type, d) {
    if (!S.actif) return;
    try {
      const M = W.ARENE && W.ARENE.etat && W.ARENE.etat();
      if (type === "coup" && d && d.dst) {
        const dst = d.dst, src = d.src, h = hauteur(dst), r = dst.r || 0.8;
        pm.x = dst.x; pm.z = dst.z; pm.y = h * 0.5; pm.rx = r * 1.15; pm.ry = h * 0.6; pm.rz = r * 1.15; pm.obj = dst.g; pm.dx = src ? dst.x - src.x : 0; pm.dz = src ? dst.z - src.z : 1;
        const ratio = coup(src, dst, d.degats, d.efficacite, dst.pvMax, pm);
        if (ratio >= 0 && M && M.phase === "jeu" && !reduit()) {
          const t = maintenant();
          if (t - dernierGel > 0.3 && gel <= 0) { gel = 0.04 + Math.min(0.03, ratio * 0.1); dernierGel = t; S.gels++; }
        }
      } else if (type === "ko" && d && d.f) {
        dernierKO = d.f;
        lancerNombre(d.f.x, hauteur(d.f) * 1.05 + 0.3, d.f.z, "K.O.", 3);
      } else if (type === "attaque" && d && d.f && d.f.dist) {
        jouer("tir");
      } else if (type === "super") {
        jouer("super-lancee");
      } else if (type === "fin" && d && M) {
        jouer(d.gagnant === 0 ? "victoire" : "defaite");
        if (!M.tempsEcoule && dernierKO && !reduit()) {   // le dernier K.O. : ralenti d'une seconde et zoom doux
          ral.actif = true; ral.t = 0; ral.focus = true; ral.fx = dernierKO.x; ral.fy = hauteur(dernierKO) * 0.5; ral.fz = dernierKO.z;
          M.ts = 1; S.ralentis++;
        }
      }
    } catch (e) { S.erreurs++; console.error(e); }
  }

  // ---------------- combat classique (crochets de jeu.js) ----------------
  S.coupClassique = function (obj, degats, ef, lanceur, pvMax) {
    if (!S.actif || !obj) return;
    try {
      creerReserves();
      obj.getWorldPosition(v3);
      const h = (obj.userData && obj.userData.h) || 1.5;
      pm.x = v3.x; pm.y = v3.y + h * 0.5; pm.z = v3.z; pm.rx = h * 0.45; pm.ry = h * 0.6; pm.rz = h * 0.45; pm.obj = obj;
      if (lanceur) { lanceur.getWorldPosition(v3b); pm.dx = v3.x - v3b.x; pm.dz = v3.z - v3b.z; } else { pm.dx = 0; pm.dz = 1; }
      coup(lanceur, null, degats, ef, pvMax > 0 ? pvMax : degats * 4, pm);
    } catch (e) { S.erreurs++; }
  };
  S.koClassique = function (obj) {
    if (!S.actif || !obj) return;
    try { creerReserves(); obj.getWorldPosition(v3); lancerNombre(v3.x, v3.y + ((obj.userData && obj.userData.h) || 1.5) * 1.1, v3.z, "K.O.", 3); } catch (e) { S.erreurs++; }
  };

  // ---------------- enveloppe de majArene : gel d'image, ralenti, sons « d'état » ----------------
  const suivi = { phase: "", compte: -1, allez: false };
  function sonsEtat(M) {
    // compte à rebours
    if (M.phase === "compte") {
      const n = Math.floor(M.tPhase / 0.9);
      if (n !== suivi.compte && M.tPhase < 3 * 0.9 + 0.05) { suivi.compte = n; jouer("compte"); }
    } else if (suivi.phase === "compte" && M.phase === "jeu") jouer("compte-final");
    suivi.phase = M.phase;
    if (M.phase !== "jeu" && M.phase !== "compte") return;
    const tous = M.tous;
    for (let i = 0; i < tous.length; i++) {
      const f = tous[i];
      if (f.equipe === 0) {   // super prête (jauge pleine) : carillon + lueur dorée
        if (f.super >= 100 && !f.ko) { if (!f._sensPret) { f._sensPret = true; jouer("super-prete"); lancerFlash(f.x, hauteur(f) * 0.5, f.z, (f.r || 0.8) * 1.3, hauteur(f) * 0.65, (f.r || 0.8) * 1.3, 0xffe27a, 0.6, 0.5); } }
        else f._sensPret = false;
      }
      const g = f.graines || 0;   // ramassage de graine
      if (g > (f._sensG || 0) && f.equipe === 0) jouer("graine");
      f._sensG = g;
    }
  }
  function envelopperArene() {
    const orig = W.majArene; if (typeof orig !== "function" || orig._sens) return false;
    const nouveau = function (dtBrut) {
      let e = 1;
      try {
        const M = W.ARENE && W.ARENE.etat && W.ARENE.etat();
        if (S.actif && M && !M.sim && !M.pause) {
          sonsEtat(M);
          if (gel > 0) { gel -= dtBrut; e = 0; }
          else if (ral.actif) e = facteurRalenti();
        }
      } catch (er) { S.erreurs++; }
      return orig(dtBrut * e);
    };
    nouveau._sens = true; W.majArene = nouveau; return true;
  }
  function facteurRalenti() {   // 0,22 pendant ~1 s réelle, puis retour doux à 1
    const t = ral.t;
    if (t < 1) return 0.22;
    if (t < 1.4) { const k = (t - 1) / 0.4; return 0.22 + (1 - 0.22) * k * k * (3 - 2 * k); }
    return 1;
  }

  // ---------------- enveloppe de rendu.render : caméra, éclairs, reculs, chiffres ----------------
  let tPrec = 0, installe = false;
  function installerRendu() {
    if (installe || typeof rendu === "undefined" || !rendu || typeof rendu.render !== "function") return;
    installe = true;
    const orig = rendu.render.bind(rendu);
    rendu.render = function (sc, ca) {
      if (!S.actif || !sc || !ca) return orig(sc, ca);
      let dt = 0; const c0 = performance.now();
      try { dt = avant(sc, ca); } catch (e) { S.erreurs++; }
      const c1 = performance.now();
      orig(sc, ca);
      const c2 = performance.now();
      try { apres(ca, dt); } catch (e) { S.erreurs++; }
      S.msEnveloppe += (c1 - c0) + (performance.now() - c2); S.nImages++;
    };
  }
  let camModifiee = false;
  function avant(sc, ca) {
    creerReserves();
    const t = performance.now() / 1000; let dt = tPrec ? t - tPrec : 0.016; tPrec = t; if (dt > 0.1) dt = 0.1; if (dt < 0) dt = 0;
    if (ral.actif) { ral.t += dt; if (ral.t > 1.6) { ral.actif = false; ral.focus = false; } }
    // éclairs
    for (let i = 0; i < flashs.length; i++) {
      const e = flashs[i]; if (!e.act) continue;
      e.t += dt; const k = e.t / e.dur;
      if (k >= 1) { e.act = false; e.mesh.visible = false; continue; }
      if (e.mesh.parent !== sc) sc.add(e.mesh);
      const s = 1 + k * 0.25;
      e.mesh.position.set(e.x, e.y, e.z); e.mesh.scale.set(e.ax * s, e.ay * s, e.az * s);
      e.mat.opacity = e.max * (1 - k) * (1 - k * 0.3);
    }
    // reculs : on décale l'objet pour le dessin seulement, puis on le remet
    for (let i = 0; i < reculs.length; i++) {
      const r = reculs[i]; if (!r.act) continue;
      r.t += dt; const k = r.t / r.dur;
      if (k >= 1 || !r.obj) { r.act = false; r.obj = null; continue; }
      const c = Math.sin(k * Math.PI) * r.amp;
      r.ox = r.obj.position.x; r.oz = r.obj.position.z; r.applique = true;
      r.obj.position.x += r.dx * c; r.obj.position.z += r.dz * c;
    }
    // caméra : secousse (proportionnelle) et zoom doux du ralenti
    camModifiee = false;
    let sx = 0, sy = 0, zoom = 0;
    if (cam.secT > 0) { cam.secT -= dt; const a = cam.secAmp * Math.max(0, cam.secT / cam.secDur); sx = (Math.random() - 0.5) * a; sy = (Math.random() - 0.5) * a * 0.6; }
    if (ral.focus) { const t2 = ral.t; zoom = t2 < 0.45 ? t2 / 0.45 : t2 < 1.0 ? 1 : Math.max(0, 1 - (t2 - 1.0) / 0.6); zoom = zoom * zoom * (3 - 2 * zoom) * 0.3; }
    if (sx || sy || zoom) {
      camSauve.copy(ca.position); camModifiee = true;
      if (zoom) { v3.set(ral.fx, ral.fy, ral.fz).sub(ca.position); ca.position.addScaledVector(v3, zoom); }
      ca.position.x += sx; ca.position.y += sy;
    }
    return dt;
  }
  function apres(ca, dt) {
    if (camModifiee) { ca.position.copy(camSauve); camModifiee = false; }
    for (let i = 0; i < reculs.length; i++) { const r = reculs[i]; if (r.applique && r.obj) { r.obj.position.x = r.ox; r.obj.position.z = r.oz; } r.applique = false; }
    // chiffres : projetés à l'écran, qui sautent puis s'effacent
    const w = window.innerWidth, h = window.innerHeight, rd = reduit();
    for (let i = 0; i < nombres.length; i++) {
      const n = nombres[i]; if (!n.act) continue;
      n.t += dt; const k = n.t / n.dur;
      if (k >= 1) { n.act = false; n.el.style.display = "none"; continue; }
      v3.set(n.x, n.y, n.z).project(ca);
      if (v3.z > 1 || v3.z < -1) { n.el.style.opacity = "0"; continue; }
      const px = (v3.x * 0.5 + 0.5) * w + (rd ? 0 : n.dx * k), py = (-v3.y * 0.5 + 0.5) * h;
      let saut;
      if (rd) saut = -k * 18;
      else if (n.genre === 3) saut = -k * 40;
      else { const u = Math.min(1, k * 1.6); saut = -(Math.sin(u * Math.PI) * 38 + k * 14); }
      const pop = k < 0.12 ? 0.6 + (k / 0.12) * 0.55 : k < 0.25 ? 1.15 - ((k - 0.12) / 0.13) * 0.15 : 1;
      const s = n.el.style;
      s.opacity = String(k < 0.1 ? k / 0.1 : k > 0.7 ? (1 - k) / 0.3 : 1);
      s.transform = "translate3d(" + Math.round(px) + "px," + Math.round(py + saut) + "px,0) translate(-50%,-50%) scale(" + pop.toFixed(2) + ")";
    }
  }

  // ---------------- branchements ----------------
  function brancher() {
    try { ajouterSons(); } catch (e) { S.erreurs++; }
    // clic des boutons de l'arène (les menus du monde ont déjà leur « menu »)
    document.addEventListener("click", function (ev) {
      try { const b = ev.target && ev.target.closest && ev.target.closest("button"); if (b && typeof etat !== "undefined" && etat === "arene") jouer("clic"); } catch (e) { /* rien */ }
    }, true);
    const prec = W.ARENE && W.ARENE.surEvenement;
    if (W.ARENE) W.ARENE.surEvenement = function (type, d) { if (typeof prec === "function") { try { prec(type, d); } catch (e) { S.erreurs++; } } surEvenement(type, d); };
    envelopperArene();
    const att = setInterval(() => { try { installerRendu(); } catch (e) { S.erreurs++; } if (installe) clearInterval(att); }, 100);
  }
  brancher();
  S.etat = () => ({ secousse: cam.secT, gel, ral: { actif: ral.actif, t: ral.t }, nombresActifs: nombres.filter(n => n.act).length, flashsActifs: flashs.filter(f => f.act).length });
})();
