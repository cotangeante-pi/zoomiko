// accueil.js : l'écran de démarrage (A-FAIRE section 11, idée 4).
// Après le chargement : une vue 3D lente d'un pré au bord de l'étang, à l'heure dorée, avec quatre créatures calmes (modèles existants,
// aucune géométrie ajoutée au monde), le titre du jeu et les boutons Continuer / Nouvelle partie / Charger depuis un fichier / Comment jouer / Réglages.
// Qualité Basse : la caméra reste fixe. Pendant le chargement lui-même, l'écran garde son fond uni avec le titre (rien n'est encore construit).
//
// TITRE : une seule constante NOM_DU_JEU, dans nom-du-jeu.js. Elle sert au titre de l'onglet, à l'écran de chargement et à l'écran de démarrage.
// Interface (appelée par jeu.js) : accueilMontrer(sauvegarde) ; accueilMajCamera(dt, t) -> true si la caméra est gérée ici ;
//   accueilFin() (appelée par commencer()) ; accueilRetour() (bouton « Retour » du choix de la première créature) ; accueilEtat() pour les essais.
// Pour sauter l'accueil (essais automatiques) : ajouter ?direct=1 à l'adresse de la page.
"use strict";

// NOM_DU_JEU : défini dans nom-du-jeu.js (chargé en premier par index.html) ; Codeur 289

(function () {
  var A = { visible: false, objets: [], ancien: null, t0: 0, dernierEtat: "", aFocus: null, ancienne: null, vue: "boutons", fixe: false };
  // la vue : au nord de l'étang (côté du départ), la caméra regarde vers le sud, le soleil bas est à droite
  var CIBLE = { x: -63, z: 151.5 };
  // Codeur 289 : écran titre vivant : les trois créatures de départ qui jouent, un Majestueux au repos, une promeneuse, et au loin la silhouette de Colossium
  // Codeur 418 : mise en scène : les trois créatures de départ en triangle au centre, face à la caméra ; décalages x, z autour de CIBLE
  var BETES = [["Ondrel", -1.7, 0.7, 0, "joie"], ["Tisonnet", 0.1, -0.9, 0, "joie"], ["Pousselin", 1.9, 0.6, 0, "joie"], ["Doralion", -6.2, 4.2, 2.6, "repos"], ["Castorin", 3.6, 5.2, 2.4, "marche"]];
  // la caméra tourne lentement autour du trio : distance, hauteur, demi-arc (radians), vitesse ; décalage du trio à l'écran (fractions de demi-écran)
  var VUE = { dist: 7.4, haut: 2.2, arc: 0.4, vit: 0.09, bureau: { dx: 0.36, dy: 0.04 }, portrait: { dx: 0, dy: 0.3, k: 1.4 }, carre: { dx: 0, dy: 0.12 }, bas: { dy: 0.08, plus: 0, k: 0.85 }, t: 0 };
  window.accueilVue = VUE;   // réglage pour les essais
  var GEANT = ["Colossium", -16, 64];   // nom, décalage x, décalage z par rapport à CIBLE (loin, dans la brume)
  // Codeur 296 : Colossium plus près, plus grand et bien visible au-dessus des arbres ; téléphone en hauteur : au centre (sinon il sort du cadre) : [décalage x, décalage z, hauteur en mètres]
  var GEANT_VUE = { large: [-24, 48, 30], haut: [-30, 80, 46] };
  var NB_FEUILLES = 26;

  (function titreChargement() {
    var c = document.getElementById("chargement");
    if (c && !document.getElementById("chargement-titre")) {
      var h = document.createElement("div"); h.id = "chargement-titre"; h.textContent = NOM_DU_JEU; c.insertBefore(h, c.firstChild);
    }
  })();

  function $(id) { return document.getElementById(id); }
  function echapper(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function css() {
    if ($("acc_css")) return;
    var s = document.createElement("style"); s.id = "acc_css";
    s.textContent =
      "#chargement{background:radial-gradient(ellipse at 50% 35%,#35563a 0%,#1d2b1f 70%)}" +
      "#chargement-titre{font-size:clamp(30px,7vw,54px);font-weight:800;letter-spacing:.5px;text-align:center;padding:0 16px;text-shadow:0 3px 12px rgba(0,0,0,.45);margin-bottom:6px}" +
      "#accueil{position:fixed;inset:0;z-index:30;overflow:auto;color:#fff;" +
      "background:linear-gradient(to bottom,rgba(10,20,10,.55) 0%,rgba(10,20,10,0) 28%,rgba(10,20,10,0) 45%,rgba(10,20,10,.72) 100%)}" +
      "#acc_page{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:16px;padding:max(20px,5vh) 16px max(18px,4vh)}" +
      // Codeur 418 : le logo-titre : lettres dorées à orangées, contour brun, ombre douce, petit rebond et reflet qui passe (coupés si « réduire les animations »)
      "#acc_titre{margin:0;text-align:center;font-size:clamp(50px,15vw,86px);line-height:1.02;font-weight:900;letter-spacing:1px;font-family:'Trebuchet MS','Avenir Next','Segoe UI',system-ui,sans-serif;" +
      "background:linear-gradient(100deg,#ffe27a 0%,#ffb93a 38%,#ff8a3a 52%,#ffd25a 70%,#fff0a0 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;" +
      "-webkit-text-stroke:4px #6b3314;paint-order:stroke fill;filter:drop-shadow(0 5px 0 #4a210c) drop-shadow(0 10px 14px rgba(0,0,0,.45));animation:acc_rebond 4.2s ease-in-out infinite,acc_reflet 7s linear infinite}" +
      "@keyframes acc_rebond{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-6px) rotate(1deg)}}@keyframes acc_reflet{0%{background-position:0% 0}100%{background-position:220% 0}}" +
      "@media (prefers-reduced-motion:reduce){#acc_titre{animation:none}}" +
      "#acc_sous{display:inline-block;margin:12px 0 0;padding:6px 16px;text-align:center;font-size:clamp(16px,2.6vw,20px);font-weight:700;border-radius:999px;background:rgba(40,20,8,.55);border:2px solid rgba(255,214,110,.7);text-shadow:0 2px 6px rgba(0,0,0,.7)}" +
      "#acc_bas{width:min(420px,100%);display:flex;flex-direction:column;gap:12px}#acc_bas .sv_boite{width:100%}" +
      "#acc_boite{width:100%;display:flex;flex-direction:column;gap:10px}" +
      ".acc_bt{display:block;width:100%;min-height:52px;font:inherit;font-size:18px;font-weight:700;padding:12px 16px;border:none;border-radius:14px;cursor:pointer;" +
      "background:rgba(255,255,255,.95);color:#1f2a1f;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.28),0 6px 14px rgba(0,0,0,.3);transition:transform .12s}" +
      ".acc_bt small{display:block;font-size:14px;font-weight:500;opacity:.85;margin-top:2px}" +
      ".acc_bt.acc_v{background:linear-gradient(#45a83c,#2a7527);color:#fff;font-size:22px;min-height:62px;box-shadow:0 4px 0 #1b4f19,0 6px 16px rgba(0,0,0,.4);text-shadow:0 1px 3px rgba(0,0,0,.45)}.acc_bt.acc_v small{font-size:14px}" +
      ".acc_bt.acc_r{background:#c94a3a;color:#fff}" +
      ".acc_bt:hover{filter:brightness(1.06);transform:translateY(-2px)}.acc_bt:active{transform:translateY(2px)}.acc_bt:focus,.acc_bt:focus-visible{outline:4px solid #ffd23a;outline-offset:2px}" +
      ".acc_rang{display:flex;gap:10px}.acc_rang .acc_bt{min-height:48px;font-size:16px}" +
      "#acc_conf{background:rgba(255,255,255,.95);color:#1f2a1f;border-radius:14px;padding:14px;font-size:16px;line-height:1.4;box-shadow:0 3px 10px rgba(0,0,0,.35)}" +
      "#acc_conf p{margin:0 0 10px}" +
      "#acc_langue{position:fixed;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:2;display:flex;gap:4px;background:rgba(10,20,10,.55);border-radius:12px;padding:4px}" +
      "#acc_langue button{font:inherit;font-size:15px;font-weight:700;min-height:40px;min-width:48px;padding:6px 12px;border:none;border-radius:9px;cursor:pointer;background:transparent;color:#fff}" +
      "#acc_langue button[aria-pressed=true]{background:#fff;color:#1f2a1f}#acc_langue button:focus-visible{outline:3px solid #ffd23a}" +
      "@media (max-width:520px){#acc_langue{gap:2px;padding:3px}#acc_langue button{font-size:13px;min-width:0;padding:6px 7px}}" +   // Codeur 428 : 4 boutons de langue sur un téléphone en portrait (390 px)
      "@media (max-width:899px){#acc_page{padding-top:max(60px,7vh)}}@media (max-height:520px){#acc_langue button{min-height:34px;font-size:14px;padding:4px 10px}#acc_page{padding-top:12px}}" +
      "#acc_pied{text-align:center;font-size:13px;opacity:.85;margin-top:2px;text-shadow:0 1px 4px rgba(0,0,0,.8)}" +
      "html.ts-1 #acc_page{zoom:1.2}html.ts-2 #acc_page{zoom:1.4}" +
      "@media (min-width:900px) and (min-aspect-ratio:4/3){#accueil{background:linear-gradient(to right,rgba(10,20,10,.72) 0%,rgba(10,20,10,.35) 38%,rgba(10,20,10,0) 62%),linear-gradient(to bottom,rgba(10,20,10,.35) 0%,rgba(10,20,10,0) 30%)}" +
      "#acc_page{align-items:flex-start;padding-left:6vw}#acc_page>div:first-child{max-width:min(520px,50vw)}#acc_titre,#acc_sous{text-align:left}}" +
      "@media (max-height:520px){#acc_titre{font-size:40px;-webkit-text-stroke-width:5px}#acc_page{gap:8px;padding:10px 16px}}" +
      // Codeur 423 : paysage bas (téléphone couché) : logo petit en haut à gauche, boutons en grille de 2 colonnes à gauche (sous le logo), trio 3D à droite ; le sélecteur de langue reste en haut à droite
      "@media (max-height:520px) and (min-aspect-ratio:1/1){" +
      "#accueil{background:linear-gradient(to right,rgba(10,20,10,.74) 0%,rgba(10,20,10,.5) 46%,rgba(10,20,10,0) 64%)}" +
      "#acc_page{align-items:flex-start;justify-content:center;gap:8px;padding:14px 12px 10px max(12px,3vw)}" +
      "#acc_page>div:first-child,#acc_bas{width:min(380px,50vw);max-width:none}#acc_titre,#acc_sous{text-align:left}" +
      "#acc_titre{font-size:42px;line-height:1.1;-webkit-text-stroke-width:4px;animation-name:acc_rebond,acc_reflet;filter:drop-shadow(0 3px 0 #4a210c) drop-shadow(0 5px 8px rgba(0,0,0,.45))}" +
      "#acc_sous{margin:4px 0 0;padding:3px 10px;font-size:12px;border-width:1px}" +
      "#acc_boite{display:grid;grid-template-columns:1fr 1fr;gap:6px}" +
      ".acc_bt{min-height:42px;font-size:15px;line-height:1.15;padding:5px 8px;border-radius:11px;box-shadow:0 3px 0 rgba(0,0,0,.28),0 4px 10px rgba(0,0,0,.3)}.acc_bt small{font-size:11px;margin-top:1px}.acc_bt:not(.acc_v) small{display:none}" +
      ".acc_bt.acc_v{grid-column:1/-1;font-size:19px;min-height:52px;padding:4px 8px}.acc_bt.acc_v small{font-size:12px}" +
      "#acc_conf,#acc_abimee{grid-column:1/-1}#acc_conf{padding:8px 10px;font-size:14px}#acc_conf p{margin:0 0 6px}.acc_rang .acc_bt{min-height:40px;font-size:14px}#acc_abimee{font-size:13px;margin:0 0 4px}" +
      "#acc_pied,#acc_savais{display:none}" +
      "#acc_langue{top:max(6px,env(safe-area-inset-top))}" +
      // le bandeau du défi d'un ami (defi-ami.js, non modifié) : en bas à droite, sous le trio, au lieu de couvrir le haut et le sélecteur de langue ; seulement tant que l'accueil est là (classe acc-on)
      "html.acc-on #da-bandeau{left:auto;right:10px;top:auto;bottom:8px;transform:none;max-width:min(330px,calc(100vw - 440px));font-size:13px;padding:6px 12px;border-width:2px;border-radius:12px}" +
      "}";
    document.head.appendChild(s);
  }

  function dureeTexte(sec) {
    var m = Math.floor((sec || 0) / 60);
    if (m < 1) return "moins d'une minute";
    if (m < 60) return m + " min";
    var h = Math.floor(m / 60), r = m % 60;
    return h + " h " + (r < 10 ? "0" : "") + r;
  }
  function resume(p) {
    if (!p || !p.equipe || !p.equipe.length) return "";
    var c = p.equipe[0], nom = typeof nomAffiche === "function" ? nomAffiche(c) : (c.surnom || c.nom);
    var s = nom + " · niveau " + c.niv;
    if (p.secondes > 30) s += " · " + dureeTexte(p.secondes) + " de jeu";
    return s;
  }

  // ---------- la scène : quatre créatures calmes au bord de l'étang ----------
  function poserScene() {
    var amb = typeof ambiance !== "undefined" ? ambiance : null;
    A.ancien = amb ? { heure: amb.heure, vitesse: amb.vitesseJour } : null;
    if (amb) { amb.heure = 17.4; amb.vitesseJour = 0; if (amb.forcerMeteo) amb.forcerMeteo("beau"); }
    A.fixe = typeof niveauQualite === "function" && niveauQualite() === "basse";
    A.objets = [];
    try {
      for (var i = 0; i < BETES.length; i++) {
        var b = BETES[i], o = modele(b[0]);
        var x = CIBLE.x + b[1], z = CIBLE.z + b[2];
        o.position.set(x, monde.hauteurSol(x, z), z);
        o.rotation.y = i < 3 ? faceCamera(x, z) : b[3];
        scene.add(o);
        A.objets.push({ o: o, action: b[4], phase: i * 1.7, x: x, z: z, cap: b[3], face: i < 3 });
      }
    } catch (e) { console.warn("accueil : créatures impossibles à poser", e && e.message); }
    try {   // la silhouette lointaine de Colossium
      var gv = window.innerHeight > window.innerWidth * 1.1 ? GEANT_VUE.haut : GEANT_VUE.large;
      var g = modele(GEANT[0]), gx = CIBLE.x + gv[0], gz = CIBLE.z + gv[1], bb = new THREE.Box3().setFromObject(g), hh = bb.max.y - bb.min.y;
      if (hh > 0) g.scale.setScalar(gv[2] / hh);
      g.position.set(gx, monde.hauteurSol(gx, gz), gz); g.rotation.y = Math.PI;
      scene.add(g); A.geant = g;
      A.objets.push({ o: g, action: "repos", phase: 0.5, x: gx, z: gz, cap: Math.PI });
    } catch (e) { console.warn("accueil : Colossium impossible à poser", e && e.message); }
    try {   // des feuilles qui volent : petits rectangles verts et dorés (une seule géométrie), emportés par une brise lente
      var fg = new THREE.PlaneGeometry(0.22, 0.14), cols = [0x7cc04a, 0xa9d65a, 0xe7c34a, 0xd9a03a, 0x5fa83e];
      A.feuilles = [];
      for (var f = 0; f < NB_FEUILLES; f++) {
        var fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: cols[f % cols.length], side: THREE.DoubleSide }));
        scene.add(fm); A.feuilles.push({ m: fm, u: Math.random(), y0: 0.6 + Math.random() * 4.2, z0: -4 + Math.random() * 14, v: 0.35 + Math.random() * 0.4, ph: Math.random() * 6.28, tr: 0.8 + Math.random() * 1.6 });
      }
      A.feuGeo = fg;
    } catch (e) { console.warn("accueil : feuilles impossibles", e && e.message); }
    A.t0 = performance.now() / 1000;
  }
  // retour d'une fenêtre (aide, réglages, fichier) : le focus revient sur le dernier bouton
  function surveillerFocus() {
    if (!A.visible || typeof etat === "undefined") return;
    if (etat === "depart" && A.dernierEtat !== "depart" && A.dernierEtat !== "" && A.aFocus && document.body.contains(A.aFocus) && A.aFocus.offsetParent) { try { A.aFocus.focus(); } catch (e) { /* rien */ } }
    A.dernierEtat = etat;
  }
  setInterval(surveillerFocus, 150);

  // ---------- musique d'accueil : douce, fabriquée par sons.js ; elle démarre au premier clic, toucher ou touche (règle des navigateurs) ----------
  function sonsOk() { return typeof SONS !== "undefined" && SONS && typeof SONS.arreterMusique === "function"; }
  function audible() {   // pas de musique si elle est coupée dans les réglages ou si le son est coupé (touche N)
    try { if (typeof reglages !== "undefined" && reglages && reglages.volumeMusique <= 0) return false; } catch (e) { /* rien */ }
    try { if (SONS._volumes().coupe) return false; } catch (e) { /* rien */ }
    return true;
  }
  function geste() {
    if (A.geste || !sonsOk()) return;
    A.geste = true;
    try { SONS.activer(); } catch (e) { /* pas de son */ }
    majMusique();
  }
  function majMusique() {
    if (!sonsOk() || !A.geste) return;
    try {
      var en = SONS._musiqueEnCours();
      if (A.visible && audible()) { if (en !== "accueil") SONS.musique("accueil"); }
      else if (en === "accueil") SONS.arreterMusique(0.6);
    } catch (e) { /* pas de son */ }
  }
  window.addEventListener("pointerdown", geste, true);
  window.addEventListener("keydown", geste, true);
  setInterval(majMusique, 300);
  function enleverScene() {
    for (var i = 0; i < A.objets.length; i++) {
      var o = A.objets[i].o; scene.remove(o);
      o.traverse(function (n) { if (n.geometry) n.geometry.dispose(); });
    }
    A.objets = []; A.geant = null;
    if (A.feuilles) { for (var q = 0; q < A.feuilles.length; q++) { scene.remove(A.feuilles[q].m); A.feuilles[q].m.material.dispose(); } if (A.feuGeo) A.feuGeo.dispose(); A.feuilles = null; }
    var amb = typeof ambiance !== "undefined" ? ambiance : null;
    if (amb) { if (A.ancien) { amb.heure = A.ancien.heure; amb.vitesseJour = A.ancien.vitesse; } if (amb.forcerMeteo) amb.forcerMeteo(null); }
    A.ancien = null;
  }

  var cp = { x: 0, y: 0, z: 0 };
  function faceCamera(x, z) { return Math.atan2(cp.x - x, cp.z - z); }   // la créature se tourne vers l'objectif
  function posCamera(tt) {
    // un lent va-et-vient en arc autour du trio (fixe en qualité Basse), avec un petit balancement de hauteur
    var th = A.fixe ? 0 : Math.sin(tt * VUE.vit) * VUE.arc, d = VUE.dist * (window.innerHeight > window.innerWidth * 1.1 ? VUE.portrait.k : (window.innerHeight <= 520 && window.innerWidth > window.innerHeight ? VUE.bas.k : 1));
    cp.x = CIBLE.x + Math.sin(th) * d; cp.z = CIBLE.z - Math.cos(th) * d;
    cp.y = monde.hauteurSol(cp.x, cp.z) + VUE.haut + (A.fixe ? 0 : Math.sin(tt * 0.05) * 0.2);
  }
  // Codeur 423 : paysage bas (téléphone couché, hauteur <= 520) : colonne de boutons à gauche (largeur min(380px, 50vw) + marge max(12px, 3vw), voir css()), trio centré dans le reste
  function basMode(w) { var col = Math.max(12, w * 0.03) + Math.min(380, w * 0.5); return { dx: Math.min(0.62, col / w + VUE.bas.plus), dy: VUE.bas.dy }; }
  window.accueilMajCamera = function (dt, t) {
    if (!A.visible) return false;
    var tt = t - A.t0 + VUE.t;
    posCamera(tt);
    camera.position.set(cp.x, cp.y, cp.z);
    // le trio est décalé à l'écran : à droite sur un grand écran (le texte est à gauche), en haut sur un portrait (les boutons sont en bas)
    var w = window.innerWidth, h = window.innerHeight, asp = w / h, mode = h > w * 1.1 ? VUE.portrait : (h <= 520 && w > h ? basMode(w) : (w >= 900 && asp > 1.3 ? VUE.bureau : VUE.carre));
    var dx = CIBLE.x - cp.x, dz = CIBLE.z - cp.z, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L;
    var demiH = Math.tan(27.5 * Math.PI / 180) * L, demiL = demiH * asp, sh = mode.dx * demiL, sv = mode.dy * demiH;
    camera.lookAt(CIBLE.x + fz * sh, monde.hauteurSol(CIBLE.x, CIBLE.z) + 0.55 - sv, CIBLE.z - fx * sh);
    for (var i = 0; i < A.objets.length; i++) {
      var s = A.objets[i], m = s.o;
      if (s.action === "marche") {
        // une promenade lente le long de la berge, avec demi-tour sans à-coup
        var u = Math.sin(tt * 0.12 + s.phase), x2 = s.x + u * 2.6, z2 = s.z;
        m.position.set(x2, monde.hauteurSol(x2, z2), z2);
        m.rotation.y = Math.cos(tt * 0.12 + s.phase) > 0 ? Math.PI / 2 : -Math.PI / 2;
        animerModele(m, tt + s.phase, "marche", 0.45);
      } else if (s.action === "joie") {
        // une petite danse : on joue un moment, on se repose un moment (décalé d'une créature à l'autre)
        var cyc = (tt * 0.22 + s.phase * 0.37) % 1;
        if (s.face) m.rotation.y = faceCamera(s.x, s.z);
        animerModele(m, tt + s.phase, cyc < 0.6 ? "joie" : "repos", cyc < 0.6 ? 0.8 : 1);
      } else {
        animerModele(m, tt + s.phase, "repos", 1);
      }
    }
    if (A.feuilles && !A.fixe) {
      for (var j = 0; j < A.feuilles.length; j++) {
        var f = A.feuilles[j], u = (f.u + tt * 0.012 * f.v) % 1;
        f.m.position.set(CIBLE.x - 12 + u * 26, monde.hauteurSol(CIBLE.x, CIBLE.z) + f.y0 + Math.sin(tt * f.tr + f.ph) * 0.5 - u * 0.8, CIBLE.z + f.z0 + Math.sin(tt * 0.5 + f.ph) * 1.2);
        f.m.rotation.set(tt * f.tr + f.ph, tt * 0.7 * f.tr, tt * 1.1 + f.ph);
      }
    } else if (A.feuilles) {   // qualité Basse : feuilles posées, immobiles
      for (var j2 = 0; j2 < A.feuilles.length; j2++) { var f2 = A.feuilles[j2]; f2.m.position.set(CIBLE.x - 10 + j2 * 0.8, monde.hauteurSol(CIBLE.x, CIBLE.z) + f2.y0, CIBLE.z + f2.z0); }
    }
    return true;
  };

  // ---------- l'interface ----------
  function bouton(parent, texte, f, classe, petit) {
    var b = document.createElement("button"); b.type = "button"; b.className = "acc_bt " + (classe || "");
    b.innerHTML = echapper(texte) + (petit ? "<small>" + echapper(petit) + "</small>" : "");
    b.addEventListener("click", function () { A.aFocus = b; f(); });
    parent.appendChild(b); return b;
  }
  function dessiner() {
    var boite = $("acc_boite"); if (!boite) return;
    boite.innerHTML = "";
    var premier = null;
    if (A.vue === "confirmer") {
      var d = document.createElement("div"); d.id = "acc_conf"; d.setAttribute("role", "alertdialog");
      d.innerHTML = "<p><b>Commencer une nouvelle partie ?</b></p><p>Ta partie actuelle (" + echapper(resume(A.ancienne)) + ") sera remplacée dès que tu auras choisi ta première créature. Une copie de secours est gardée.</p>";
      boite.appendChild(d);
      var r = document.createElement("div"); r.className = "acc_rang"; d.appendChild(r);
      var non = bouton(r, "Annuler", function () { A.vue = "boutons"; dessiner(); }, "acc_v");
      bouton(r, "Oui, nouvelle partie", nouvelle, "acc_r");
      non.focus();
      return;
    }
    if (!A.ancienne && typeof window.sauvegardeAbimee === "function" && window.sauvegardeAbimee()) {   // Codeur 240 : message doux, la sauvegarde n'est pas effacée
      var ab = document.createElement("p"); ab.id = "acc_abimee"; ab.setAttribute("role", "status");
      ab.style.cssText = "margin:0 0 10px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.88);color:#2a3a2a;font-size:15px;line-height:1.35;text-align:center";
      ab.textContent = "Une partie n'a pas pu être lue, tu peux en commencer une nouvelle."; boite.appendChild(ab);
    }
    if (A.ancienne) premier = bouton(boite, "Continuer", continuer, "acc_v", resume(A.ancienne));
    if (A.ancienne && typeof lancerArene === "function") bouton(boite, "Arène", function () { partie = A.ancienne; $("accueil").classList.add("cache"); if (!lancerArene({ origine: "accueil" })) $("accueil").classList.remove("cache"); }, "", "3 contre 3, une créature à la fois");   // arene.js (Codeur 261)
    // Codeur 291 (Poki) : sans partie enregistrée, le gros bouton vert s'appelle « Jouer » (un clic, puis une créature : on est dans le monde)
    var np = bouton(boite, A.ancienne ? "Nouvelle partie" : "Jouer", function () { if (A.ancienne) { A.vue = "confirmer"; dessiner(); } else nouvelle(); }, A.ancienne ? "" : "acc_v", A.ancienne ? "" : "Nouvelle partie : choisis ta première créature");
    if (!premier) premier = np;
    bouton(boite, "Charger depuis un fichier", function () { if (typeof ouvrirSauvegardeFichier === "function") ouvrirSauvegardeFichier({ seulementCharger: true }); });
    // Codeur 447 : revoir l'introduction (intro.js) ; à la fin, l'écran de démarrage revient tel quel
    if (window.INTRO && typeof INTRO.jouer === "function" && !/[?&](direct|arene)=1/.test(location.search)) bouton(boite, "Revoir l'introduction", function () { $("accueil").classList.add("cache"); if (!INTRO.jouer(function () { $("accueil").classList.remove("cache"); dessiner(); })) $("accueil").classList.remove("cache"); });
    bouton(boite, "Comment jouer", function () { if (typeof ouvrirAideIllustree === "function") ouvrirAideIllustree(); });
    bouton(boite, "Réglages", function () { if (typeof ouvrirReglages === "function") ouvrirReglages(); });
    // Codeur 458 : le paquet Poki sans --galerie pose window.AVEC_GALERIE = false (pas de page galerie.html : pas de lien mort) ; même onglet (la galerie a son « Retour au jeu »)
    if (window.AVEC_GALERIE !== false) bouton(boite, "Galerie des créatures", function () { try { location.href = "galerie.html"; } catch (e) { /* rien */ } });
    var pied = document.createElement("div"); pied.id = "acc_pied"; pied.textContent = "Entrée : " + (A.ancienne ? "continuer" : "nouvelle partie") + " · tout reste sur cet appareil"; boite.appendChild(pied);
    A.aFocus = premier;
    premier.focus();
  }
  function continuer() {
    if (!A.ancienne) return;
    A.nouvelle = false;
    try { if (typeof activerSon === "function") activerSon(); } catch (e) { /* rien */ }
    partie = A.ancienne;
    if (typeof initHistoire === "function") initHistoire();
    $("accueil").classList.add("cache");
    commencer();
  }
  function nouvelle() {
    var ancienne = A.ancienne;
    A.nouvelle = true;   // Codeur 449 : le tutoriel (tutoriel.js) démarre après le choix de la 1re créature de CETTE nouvelle partie
    $("accueil").classList.add("cache");
    partie = null;                 // l'ancienne partie reste dans le navigateur jusqu'au choix de la première créature (elle est alors copiée en secours)
    var suite = function () { ecranDepart(); A.ancienne = ancienne; };
    // Codeur 447 : au premier lancement d'une nouvelle partie, l'introduction (intro.js, passable) passe avant le choix de la première créature
    if (window.INTRO && typeof INTRO.doitJouer === "function" && INTRO.doitJouer() && INTRO.jouer(suite)) return;
    suite();
  }
  window.accueilRetour = function () {
    $("depart").classList.add("cache");
    if (A.ancienne) partie = A.ancienne;
    A.vue = "boutons";
    $("accueil").classList.remove("cache");
    dessiner();
  };

  window.accueilMontrer = function (sauvegarde) {
    var t00 = performance.now();
    css();
    A.ancienne = sauvegarde || null; A.vue = "boutons"; A.visible = true; A.dernierEtat = "";
    var e = $("accueil");
    if (!e) {
      e = document.createElement("div"); e.id = "accueil";
      e.innerHTML = '<div id="acc_page"><div><h1 id="acc_titre"></h1><p id="acc_sous">Explore, rencontre, grandis, et rejoins l&#39;arène !</p></div><div id="acc_bas"><div id="acc_boite"></div></div></div>';
      if (typeof SAVAIS !== "undefined") e.querySelector("#acc_bas").appendChild(SAVAIS.creer("acc_savais"));
      document.body.appendChild(e);
      if (typeof LANGUE !== "undefined") {   // Codeur 370 : sélecteur FR / EN (langue.js), en haut à droite ; le changement est immédiat
        var sel = document.createElement("div"); sel.id = "acc_langue"; sel.setAttribute("role", "group"); sel.setAttribute("aria-label", "Langue / Language"); sel.setAttribute("data-no-tr", "1");
        [["fr", "Français"], ["en", "English"], ["es", "Español"], ["pt", "Português"]].forEach(function (x) {
          if (x[0] === "pt" && !(LANGUE.ptVisible && LANGUE.ptVisible())) return;   // Codeur 428 : Português caché tant que LANGUE.PT_PRET est faux (visible avec ?langue=pt)
          var bl = document.createElement("button"); bl.type = "button"; bl.textContent = x[1]; bl.setAttribute("lang", x[0]); bl.setAttribute("aria-pressed", LANGUE.code === x[0] ? "true" : "false");
          bl.addEventListener("click", function () { LANGUE.choisir(x[0]); majLangue(); dessiner(); });
          sel.appendChild(bl);
        });
        e.appendChild(sel);
        // Codeur 422 : le bouton en surbrillance suit TOUJOURS LANGUE.code (changement venu d'ailleurs : Réglages, LANGUE.choisir, autre onglet de code), pas seulement le clic
        var majLangue = function () { Array.prototype.forEach.call(sel.children, function (b2) { b2.setAttribute("aria-pressed", b2.getAttribute("lang") === LANGUE.code ? "true" : "false"); }); };
        if (LANGUE.surChangement) LANGUE.surChangement(majLangue);
        window.addEventListener("langue", majLangue);
        majLangue();
      }
      $("acc_titre").textContent = NOM_DU_JEU;
      window.addEventListener("keydown", touche, true);
    }
    e.classList.remove("cache");
    if (!e.__accOn && typeof MutationObserver === "function") {   // Codeur 423 : html.acc-on = l'accueil est affiché (sert au bandeau du défi en paysage bas)
      e.__accOn = true;
      var maj = function () { document.documentElement.classList.toggle("acc-on", A.visible && !e.classList.contains("cache")); };
      new MutationObserver(maj).observe(e, { attributes: true, attributeFilter: ["class"] }); maj();
    }
    partie = null;                  // rien n'est sauvegardé tant qu'on est sur l'accueil
    poserScene();
    dessiner();
    A.ms = Math.round(performance.now() - t00);
  };
  // ---- Codeur 316 (évaluation 1, chantier 8 : accroche du début) ----
  // 1. Cartes de choix de départ : un petit aperçu 3D (vue-3d.js, vue3DApercu) au-dessus du texte de chaque carte (jeu.js les fabrique, on les complète ici).
  function apercuCartes() {
    var c = $("choix-depart"); if (!c || typeof window.vue3DApercu !== "function") return;
    Array.prototype.forEach.call(c.querySelectorAll(".carte-choix"), function (b) {
      if (b.querySelector(".acc_apercu") || !b.dataset.nom) return;
      var u = ""; try { u = window.vue3DApercu(b.dataset.nom, 140); } catch (e) { u = ""; }
      if (!u) return;
      var im = document.createElement("img"); im.className = "acc_apercu"; im.src = u; im.width = 112; im.height = 112; im.alt = "Aperçu de " + b.dataset.nom;
      im.style.cssText = "display:block;margin:0 auto 4px;width:112px;height:112px;object-fit:contain;pointer-events:none";
      b.insertBefore(im, b.firstChild);
    });
  }
  (function () {
    function brancher() {
      var c = $("choix-depart"); if (!c) return;
      if (window.MutationObserver) new MutationObserver(function () { if (!c.querySelector(".acc_apercu")) apercuCartes(); }).observe(c, { childList: true });
      apercuCartes();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", brancher); else brancher();
  })();
  // 2. L'invite « soigner ton équipe à la maison » seulement si une créature est blessée (jeu.js, chercherInvite : on l'enveloppe une fois jeu.js chargé).
  function equipeBlessee() {
    try {
      if (typeof partie === "undefined" || !partie || !partie.equipe) return true;
      return partie.equipe.some(function (c) { return c && typeof c.pv === "number" && c.pv < stats(c).pv; });
    } catch (e) { return true; }
  }
  window.equipeBlessee = equipeBlessee;   // Codeur 321 : réutilisée par jeu.js et villages.js (invites « soigner »)
  var inviteBranchee = false;
  function brancherInvite() {
    if (inviteBranchee || typeof window.chercherInvite !== "function") return;
    inviteBranchee = true;
    var orig = window.chercherInvite;
    window.chercherInvite = function () {
      var r = orig.apply(this, arguments);
      try { if (r && typeof soignerEquipe === "function" && r.faire === soignerEquipe && !equipeBlessee()) return null; } catch (e) { /* rien */ }
      return r;
    };
  }
  // 3. Guide vers la prairie au tout début d'une nouvelle partie : une flèche qui montre la créature sauvage la plus proche (la première rencontre, posée devant le joueur par jeu.js),
  //    qui disparaît dès qu'on a avancé de 12 m, qu'on est tout près d'elle, ou après 25 s de jeu libre. Cachée pendant l'histoire, les fenêtres et les combats.
  function guidePrairie() {
    try {
      if (typeof partie === "undefined" || !partie || partie.conseilsDebut !== true || partie.guidePrairie) return;
      partie.guidePrairie = true;
      var g = document.createElement("div"); g.id = "acc_guide"; g.setAttribute("role", "status");
      g.innerHTML = '<span class="acc_fl" aria-hidden="true">&#9650;</span><span>Une créature t&#39;attend dans la prairie : suis la flèche !</span>';
      var st = document.createElement("style"); st.textContent = "#acc_guide{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:30;max-width:min(92vw,440px);display:flex;align-items:center;gap:10px;background:#fff8dc;color:#33410f;border:3px solid #e2b23a;border-radius:16px;padding:6px 14px;font:700 16px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3);pointer-events:none}.acc_fl{display:inline-block;font-size:30px;line-height:1;color:#2f7a2b;transition:transform .15s linear}" +
        // Codeur 324 : sur téléphone le conseil ne couvre ni la mini-carte, ni les Pièces, ni le lieu : portrait = sous les Pièces, à gauche de la mini-carte ; paysage = en haut entre la carte de ma créature et les boutons ? et menu
        "@media (max-width:520px) and (orientation:portrait){#acc_guide{left:12px;top:112px;transform:none;max-width:calc(100% - 160px);padding:5px 10px;font-size:14px;gap:8px}.acc_fl{font-size:24px}}" +
        "@media (max-height:520px) and (orientation:landscape){#acc_guide{left:228px;top:8px;transform:none;max-width:calc(100% - 228px - 120px);padding:4px 10px;font-size:14px}.acc_fl{font-size:24px}}";
      g.appendChild(st); document.body.appendChild(g);
      var fl = g.querySelector(".acc_fl"), x0 = null, z0 = null, libre = 0;
      var iv = setInterval(function () {
        var fini = false;
        try {
          if (typeof etat === "undefined" || etat !== "pre" || (typeof joueur === "undefined") || !joueur) { g.style.display = "none"; return; }
          // Codeur 329 : une seule bulle d'aide à la fois : l'invite « E » et le conseil (conseils.js) passent avant ce guide ; il attend (son temps ne compte pas) et revient ensuite
          var inv = document.getElementById("invite"), autre = (inv && !inv.classList.contains("cache") && inv.textContent) || document.querySelector(".cs-bulle.cs-pre");
          if (autre) { g.style.display = "none"; return; }
          g.style.display = "flex"; libre += 150;
          if (x0 === null) { x0 = joueur.position.x; z0 = joueur.position.z; }
          if (Math.hypot(joueur.position.x - x0, joueur.position.z - z0) > 12 || libre > 25000) fini = true;
          var best = null, bd = 1e9, L = typeof listeSauvages === "function" ? listeSauvages() : [];
          for (var i = 0; i < L.length; i++) { var q = L[i]; if (q.milieu !== "sol") continue; var d = Math.hypot(q.x - joueur.position.x, q.z - joueur.position.z); if (d < bd) { bd = d; best = q; } }
          if (best && bd < 6) fini = true;
          if (best) {
            var dx = best.x - joueur.position.x, dz = best.z - joueur.position.z, c = cap;
            var ang = Math.atan2(-dx * Math.cos(c) + dz * Math.sin(c), dx * Math.sin(c) + dz * Math.cos(c));
            fl.style.transform = "rotate(" + ang + "rad)";
          }
        } catch (e) { fini = true; }
        if (fini) { clearInterval(iv); g.remove(); }
      }, 150);
    } catch (e) { /* rien */ }
  }
  window.accueilFin = function () {
    // Codeur 449 : nouvelle partie (après l'introduction et le choix de la créature) = le tutoriel interactif ; il remplace le guide « Une créature t'attend » (guidePrairie)
    try { if (A.nouvelle && typeof partie !== "undefined" && partie && partie.conseilsDebut === true && !partie.tuto && window.TUTO) TUTO.demarrer(); } catch (e) { console.error(e); }
    A.nouvelle = false;
    brancherInvite(); setTimeout(guidePrairie, 600);
    if (!A.visible) return;
    A.visible = false;
    try { if (sonsOk() && SONS._musiqueEnCours() === "accueil") SONS.arreterMusique(1.5); } catch (e) { /* rien */ }   // fondu, puis la musique de la zone prend la suite
    try { if (typeof musiqueCourante !== "undefined") musiqueCourante = null; } catch (e) { /* rien */ }
    var e = $("accueil"); if (e) e.classList.add("cache");
    enleverScene();
  };
  window.accueilEtat = function () { return { visible: A.visible, vue: A.vue, creatures: A.objets.length, fixe: A.fixe, ms: A.ms, resume: resume(A.ancienne) }; };

  function touche(e) {
    if (!A.visible || (typeof etat !== "undefined" && etat !== "depart")) return;
    var vis = $("accueil") && !$("accueil").classList.contains("cache");
    if (!vis) return;
    var bs = Array.prototype.slice.call(document.querySelectorAll("#acc_boite .acc_bt")), i = bs.indexOf(document.activeElement);
    if (e.key === "Enter" && i < 0) { e.preventDefault(); e.stopPropagation(); if (bs.length) { var cible = A.vue === "confirmer" ? bs[0] : bs[0]; cible.click(); } }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (A.vue !== "boutons") return;
      var n = bs.length; if (!n) return;
      bs[(i < 0 ? 0 : (i + (e.key === "ArrowDown" ? 1 : n - 1)) % n)].focus();
    }
    else if (e.key === "Escape" && A.vue === "confirmer") { A.vue = "boutons"; dessiner(); }
  }
})();
