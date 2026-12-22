// conseils.js : « Premières minutes guidées » (A-FAIRE section 8). De petites bulles en bas de l'écran, une à la fois,
// qui apprennent le jeu au bon moment. Jamais bloquantes (seule la bulle capte les clics), chaque conseil une seule fois.
//
// Quand : seulement dans une NOUVELLE partie (partie.conseilsDebut === true, posé par jeu.js au choix de la première créature),
//   donc jamais dans une ancienne sauvegarde. Réglage « Conseils : oui/non » dans Réglages (reglages.conseils, menu.js).
//   « Ne plus afficher les conseils » met ce réglage sur « non ».
// Données : partie.conseilsVus = { id: true } (sauvegardé avec la partie).
// Interface : initConseils() (appelé tout seul au chargement), conseilsEtat() -> { actif, bulle, vus } (pour les tests).
// Une bulle n'apparaît que si : etat === "pre" (ou "combat" quand c'est à toi de choisir), pas d'animation de combat en cours,
//   pas d'autre bulle, et au moins 6 secondes après la précédente. Elle disparaît si une fenêtre s'ouvre ou si un combat commence.
"use strict";

(function () {
  var CONSEILS = [
    // id, quand (fonction), texte (fonction) ; l'ordre sert de priorité
    { id: "bouger", ou: "pre", quand: function (c) { return c.tPre > 2 && !dejaJoue(); }, texte: function () {
      // Codeur 419 : phrases passées par tr() (dictionnaires FR/EN/ES, langue-en-1.js et langue-es-3.js), plus de texte en dur par langue
      var T = function (f, v) { return (typeof tr === "function") ? tr(f, v) : f.replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] !== undefined ? v[k] : m; }); };
      if (tactile()) return T("Pour avancer, pose le doigt sur le grand rond en bas à gauche et glisse.") + " " + T("Pour tourner la vue, glisse le doigt sur la partie droite de l'écran.");
      return T(TOUCHES.fleches() ? "Pour avancer, utilise {k} ou les flèches." : "Pour avancer, utilise {k}.", { k: TOUCHES.deplacement() }) + " " + T("Pour tourner la vue, bouge la souris.") + " " + T("Maintiens {k} pour courir.", { k: TOUCHES.k("courir") }); } },
    { id: "balade", ou: "pre", quand: function (c) { return c.balade && c.tPre > 2; }, texte: function () {
      return "Tu es en balade tranquille : il n'y a aucun combat. Observe les créatures, prends des photos, cueille des fruits et aide les habitants. Tu peux changer de mode dans le menu, Réglages."; } },
    { id: "approcher", ou: "pre", quand: function (c) { return c.sauvageVu && c.tPre > 2; }, texte: function () {
      if (typeof enBalade === "function" && enBalade()) return tactile() ? "Une créature est tout près ! Reste tranquille : une jauge se remplit pour la bien observer. Touche E pour l'observer, ou P pour la photographier."
        : "Une créature est tout près ! Reste tranquille : une jauge se remplit pour la bien observer. Appuie sur E pour l'observer, ou sur P pour la photographier.";
      return tactile() ? "Une créature sauvage est tout près ! Quand « Affronter » s'affiche en bas, touche le bouton E pour commencer un combat."
        : "Une créature sauvage est tout près ! Quand « Appuie sur E pour affronter » s'affiche en bas, appuie sur la touche E pour commencer un combat."; } },
    { id: "attaque", ou: "combat", quand: function (c) { return c.choix; }, texte: function () {
      return "À toi de jouer ! Touche une attaque pour la lancer. Une attaque du bon élément fait plus de dégâts : regarde les couleurs et les petits symboles."; } },
    { id: "momentsAction", ou: "combat", quand: function (c) { return c.choix && dejaVu("attaque") && typeof reglages !== "undefined" && reglages.momentsAction !== false; }, texte: function () {
      return (tactile() ? "Touche l'écran" : "Clique ou appuie sur Espace") + " quand l'anneau se referme sur l'adversaire : Coup parfait, plus de dégâts ! Quand un « ! » apparaît sur ta créature, fais pareil pour parer. Si tu rates, rien de grave."; } },
    { id: "panier", ou: "combat", quand: function (c) { return c.choix && c.sauvage && c.advFatigue; }, texte: function () {
      return "La créature est bien fatiguée. C'est le bon moment pour « Lancer un panier » et essayer de l'attraper. Plus elle est fatiguée, plus c'est facile !"; } },
    { id: "soin", ou: "pre", quand: function (c) { return c.equipeFatiguee && c.tPre > 2 && !c.balade && !(window.GUIDE && GUIDE.actif()); }, texte: function () {
      return "Ton équipe est fatiguée. Va à ta maison (ou dans un village) et " + (tactile() ? "touche le bouton E" : "appuie sur E") + " pour la soigner."; } },
    { id: "carnet", ou: "pre", quand: function (c) { return c.nbVues >= 2 && c.tPre > 2; }, texte: function () {
      return tactile() ? "Les créatures que tu rencontres sont notées dans ton carnet. Touche le bouton C pour l'ouvrir."
        : "Les créatures que tu rencontres sont notées dans ton carnet. Appuie sur la touche C pour l'ouvrir."; } },
    { id: "mission", ou: "pre", quand: function (c) { return c.tJeu > 240 && c.tPre > 2 && !c.mission; }, texte: function () {
      return "Envie d'un petit défi ? Ouvre le menu (☰ ou Échap) puis « Mission rapide » : une mission de quelques minutes, avec une récompense."; } },
  ];

  var vu = {};                       // conseils vus pendant cette session (au cas où la partie n'est pas encore là)
  var bulle = null, courant = null;  // élément affiché, conseil affiché
  var tPre = 0, tJeu = 0, derniere = -99, temps = 0, tMontre = 0, depart = null, perdu = 0;   // Codeur 329 : perdu = temps où la bulle était cachée derrière l'invite E (ne compte pas dans son âge)
  var initFait = false;

  function tactile() {
    try {
      if (typeof reglages !== "undefined" && reglages.tactile === "oui") return true;
      if (typeof reglages !== "undefined" && reglages.tactile === "non") return false;
    } catch (e) { /* rien */ }
    return ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0;
  }
  function actif() {
    try {
      if (window.TUTO && TUTO.actif()) return false;   // Codeur 449 : le tutoriel (tutoriel.js) explique déjà tout : pas de doublon
      return !!(partie && partie.conseilsDebut === true && typeof reglages !== "undefined" && reglages.conseils !== false);
    } catch (e) { return false; }
  }
  function dejaVu(id) { return !!(vu[id] || (partie && partie.conseilsVus && partie.conseilsVus[id])); }
  function noter(id) {
    vu[id] = true;
    try { if (partie) { if (!partie.conseilsVus || typeof partie.conseilsVus !== "object") partie.conseilsVus = {}; partie.conseilsVus[id] = true; if (typeof sauver === "function") sauver(); } } catch (e) { /* rien */ }
  }
  // Codeur 420 : le conseil des touches ne revient pas après un voyage en bateau (page rechargée) ni pour un joueur qui a déjà joué (il a déjà bougé : créatures vues, médailles, combats)
  function dejaJoue() {
    try {
      if (window.VOYAGE_ARRIVEE) return true;
      if (partie && ((partie.insignes && partie.insignes.length) || (partie.histoire && (partie.histoire.combats > 0 || partie.histoire.captures > 0)))) return true;
    } catch (e) { /* rien */ }
    return false;
  }
  function etatJeu() { try { return etat; } catch (e) { return null; } }

  function css() {
    if (document.getElementById("cs_css")) return;
    var s = document.createElement("style"); s.id = "cs_css";
    s.textContent =
      ".cs-bulle{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:35;width:min(460px,calc(100% - 32px));background:#fffbe6;color:#1f2a1f;border:3px solid #e2b23a;border-radius:16px;padding:12px 14px;font:600 16px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);animation:cs-entre .35s ease-out}" +
      ".cs-bulle .cs-bt{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px}" +
      ".cs-bulle button{font:inherit;font-size:15px;border:none;border-radius:10px;cursor:pointer;min-height:40px;padding:8px 18px}" +
      ".cs-bulle .cs-ok{background:#2f7a2b;color:#fff;font-weight:700}" +
      ".cs-bulle .cs-non{background:none;color:#6a3a2a;text-decoration:underline;padding:12px 8px;min-height:44px;font-weight:500;font-size:14px}" +
      "@keyframes cs-entre{from{opacity:0;transform:translateX(-50%) translateY(14px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}" +
      "@media (max-width:560px){.cs-bulle{font-size:15px}}";
    document.head.appendChild(s);
  }

  // Codeur 143 : hauteur de la bulle (--cs-h) et de l'invite E (--cs-i) pour que index.html pose l'invite et le message juste au-dessus sans chevaucher
  // Codeur 434 (E15) : la bulle ouverte suit un changement de langue (texte recalculé ; les boutons sont traduits par langue.js)
  window.addEventListener("langue", function () {
    try {
      if (!bulle || !courant) return;
      var p = bulle.firstChild; if (!p) return;
      p.textContent = TOUCHES.texte(courant.texte());
      var ok = bulle.querySelector(".cs-ok"), non = bulle.querySelector(".cs-non");
      if (ok) ok.textContent = (typeof tr === "function") ? tr("OK") : "OK";
      if (non) non.textContent = (typeof tr === "function") ? tr("Ne plus afficher les conseils") : "Ne plus afficher les conseils";
    } catch (e) { /* rien */ }
  });
  function mesurer() {
    var r = document.documentElement.style;
    if (!bulle || !bulle.classList.contains("cs-pre")) { r.removeProperty("--cs-h"); r.removeProperty("--cs-i"); return; }
    var iv = document.getElementById("invite"), ih = (iv && !iv.classList.contains("cache") && iv.offsetHeight) ? iv.getBoundingClientRect().height + 8 : 0;
    r.setProperty("--cs-h", Math.ceil(bulle.getBoundingClientRect().height) + "px"); r.setProperty("--cs-i", Math.ceil(ih) + "px");
  }
  function cacher() { if (bulle) { bulle.remove(); bulle = null; try { if (typeof VOIX !== "undefined") VOIX.arreterOrigine("conseil"); } catch (e) { /* rien */ } } courant = null; mesurer(); }
  function fermer(vuIt) {
    if (courant && vuIt) noter(courant.id);
    cacher(); derniere = temps;
  }
  function montrer(c) {
    css(); cacher();
    courant = c; tMontre = temps; depart = null; perdu = 0;
    try { depart = { x: joueur.position.x, z: joueur.position.z }; } catch (e) { /* rien */ }
    var zz = /ts-/.test(document.documentElement.className) ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1) : 1;
    bulle = document.createElement("div");
    bulle.className = "cs-bulle"; bulle.setAttribute("role", "status");
    var p = document.createElement("div"); p.textContent = TOUCHES.texte(c.texte()); bulle.appendChild(p);
    try { if (typeof VOIX !== "undefined") VOIX.lire(p.textContent, { origine: "conseil" }); } catch (e) { /* rien */ }
    var bt = document.createElement("div"); bt.className = "cs-bt";
    var ok = document.createElement("button"); ok.type = "button"; ok.className = "cs-ok"; ok.textContent = "OK";
    var non = document.createElement("button"); non.type = "button"; non.className = "cs-non"; non.textContent = "Ne plus afficher les conseils";
    ok.addEventListener("click", function () { fermer(true); });
    non.addEventListener("click", function () {
      try { reglages.conseils = false; reglages.guide = false; localStorage.setItem("nouveau-jeu-reglages-1", JSON.stringify(Object.assign({}, JSON.parse(localStorage.getItem("nouveau-jeu-reglages-1") || "{}"), { conseils: false, guide: false }))); } catch (e) { /* rien */ }   // Codeur 451 : un seul réglage : le guide (guide-compagnon.js) se tait aussi
      fermer(false);
    });
    bt.appendChild(ok); bt.appendChild(non); bulle.appendChild(bt);
    document.body.appendChild(bulle);
    // en combat, la bulle se pose juste au-dessus du panneau de boutons
    if (c.ou === "combat") {
      var h = document.getElementById("bas-combat"), hr = h ? h.getBoundingClientRect() : null;
      bulle.style.bottom = ((hr ? window.innerHeight - hr.top + 6 : 170) / zz) + "px";   // 6 px au-dessus du panneau (Codeur 143 : avant, 4 px dessus)
      // texte très grand sur téléphone : la bulle ne doit pas sortir de l'écran (elle défile s'il le faut)
      var haut = 0; ["fiche-adv", "fiche-moi"].forEach(function (i) { var f = document.getElementById(i); if (f) haut = Math.max(haut, f.getBoundingClientRect().bottom); });
      var libre = (hr ? hr.top : window.innerHeight - 160) - 10 - haut - 6;
      var z = zz;
      if (/ts-/.test(document.documentElement.className) && libre > 80) { bulle.style.maxHeight = Math.floor(libre / z) + "px"; bulle.style.overflow = "auto"; }
    }
    else { bulle.style.bottom = ((tactile() ? 190 : 150) / zz) + "px"; bulle.classList.add("cs-pre"); mesurer(); }   // cs-pre : conseil hors combat (index.html le place en bas, entre le rond et les boutons, en paysage tactile)
  }

  // ce qui se passe en ce moment dans le jeu
  function contexte() {
    var c = { tPre: tPre, tJeu: tJeu, sauvageVu: false, choix: false, sauvage: false, advFatigue: false, equipeFatiguee: false, nbVues: 0, mission: false, balade: false };
    try {
      if (typeof invite !== "undefined" && invite && invite.sauvage) c.sauvageVu = true;
      if (typeof combat !== "undefined" && combat) {
        c.sauvage = combat.mode === "sauvage";
        var boutons = document.querySelectorAll("#actions button:not([disabled])");
        c.choix = !combat.fini && (combat.duo ? boutons.length > 0 && !combat.occupe : !combat.occupe) && boutons.length > 0;
        var adv = combat.adv; if (combat.duo && combat.sl) { var s = combat.sl.a0; adv = s && s.c; }
        c.advFatigue = !!(adv && typeof stats === "function" && adv.pv > 0 && adv.pv <= stats(adv).pv * 0.6);
      }
      if (partie) {
        c.equipeFatiguee = partie.equipe.some(function (m) { return m.pv > 0 && m.pv < stats(m).pv * 0.5; }) || partie.equipe.every(function (m) { return m.pv <= 0; });
        c.nbVues = Object.keys(partie.vues || {}).length;
        c.mission = !!(partie.mission || partie.missionsFaites);
        c.balade = partie.mode === "balade";
      }
    } catch (e) { /* rien */ }
    return c;
  }

  function pas(dt) {
    temps += dt;
    var e = etatJeu();
    if (e === "pre") { tPre += dt; tJeu += dt; } else tPre = 0;
    if (!actif()) { if (bulle) cacher(); return; }
    // le carnet ou la mission déjà utilisés : on n'explique plus
    try {
      if (e === "carnet" && !dejaVu("carnet")) noter("carnet");
      if (partie && (partie.mission || partie.missionsFaites) && !dejaVu("mission")) noter("mission");
    } catch (x) { /* rien */ }
    if (bulle) {
      if (bulle.style.display === "none") perdu += dt;
      mesurer();
      // la bulle disparaît (sans être comptée comme vue) si la situation change
      var ok = courant && ((courant.ou === "pre" && e === "pre") || (courant.ou === "combat" && e === "combat" && !(typeof combat !== "undefined" && combat && combat.fini)));
      if (!ok) cacher();
      else if (courant.ou === "combat" && !contexte().choix) fermer(true);   // le joueur a joué : le conseil a servi
      else if (courant.ou === "pre") {   // Codeur 152 : un conseil hors combat ne reste plus indéfiniment (il bloquait Camille) : il se ferme seul après 25 s, ou après 6 s si le joueur s'est éloigné de 5 m (il a compris)
        var age = temps - tMontre - perdu, bouge = false;
        try { bouge = !!(depart && joueur && Math.hypot(joueur.position.x - depart.x, joueur.position.z - depart.z) > 5); } catch (x) { /* rien */ }
        if (age > 25 || (bouge && age > 6)) fermer(true);
      }
      return;
    }
    if (temps - derniere < 6) return;
    if (e !== "pre" && e !== "combat") return;
    if (window.GUIDE && GUIDE.bulleOuverte()) return;   // Codeur 451 : une seule bulle d'aide à la fois (le guide parle)
    var ctx = contexte();
    for (var i = 0; i < CONSEILS.length; i++) {
      var c = CONSEILS[i];
      if (dejaVu(c.id) || c.ou !== e) continue;
      var bon = false; try { bon = c.quand(ctx); } catch (x) { bon = false; }
      if (bon) { montrer(c); return; }
    }
  }

  // Codeur 329 : une seule bulle d'aide à la fois en exploration. Priorité : invite « E » > conseil > guide « Une créature t'attend » (accueil.js).
  // Le conseil caché derrière l'invite ne perd rien : il reste là (son âge est gelé) et se réaffiche quand l'invite part ; le guide fait de même (accueil.js).
  function arbitrer() {
    if (!bulle || !bulle.classList.contains("cs-pre")) return;
    var iv = document.getElementById("invite"), occupe = !!(iv && !iv.classList.contains("cache") && iv.textContent);
    var d = occupe ? "none" : "";
    if (bulle.style.display !== d) { bulle.style.display = d; mesurer(); }
  }

  window.conseilsEtat = function () { return { actif: actif(), bulle: courant ? courant.id : null, vus: Object.assign({}, vu), tPre: tPre, tJeu: tJeu, depuis: temps - derniere }; };
  window.initConseils = function () {
    if (initFait) return; initFait = true;
    var t0 = performance.now();
    setInterval(function () { var t = performance.now(); pas(Math.min(1, (t - t0) / 1000)); t0 = t; }, 500);
    setInterval(arbitrer, 120);
  };
  window.initConseils();
})();
