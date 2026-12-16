// touches.js : les touches du clavier, personnalisables (A-FAIRE section 16).
// Interface (tout est dans l'objet global TOUCHES) :
//   TOUCHES.ACTIONS                liste { id, nom, def } : avancer, reculer, gauche, droite, courir, accroupi, agir, vue, photo, carnet, carte, objectifs, journal, album, vehicule, son
//   TOUCHES.cle(id)                la touche choisie (minuscules : "e", "arrowup", "shift")
//   TOUCHES.k(id)                  son affichage pour le joueur ("E", "↑", "Maj")
//   TOUCHES.action(touche)         l'action liée à une touche (ou null)
//   TOUCHES.tenue(id, tenues)      vrai si la touche de l'action (ou une touche de secours) est enfoncée ; tenues = l'objet touches de jeu.js
//   TOUCHES.verifier(id, touche)   { ok:true } ou { ok:false, raison, avec:idAutreAction }
//   TOUCHES.changer(id, touche)    change la touche si possible (renvoie le même résultat que verifier) ; TOUCHES.echanger(id, touche) échange avec l'autre action
//   TOUCHES.preset("defaut"|"fleches"|"gaucher") ; TOUCHES.defaut() ; TOUCHES.PRESETS
//   TOUCHES.texte(s)               remplace dans un texte les anciennes touches (« sur E », « touche P »…) par les touches choisies
//   TOUCHES.deplacement()          « Z Q S D » (les 4 touches de déplacement) ; TOUCHES.fleches() vrai si les flèches marchent aussi
//   TOUCHES.depuisEvenement(e)     la touche d'un événement clavier (minuscules) ou null si elle ne peut pas servir
// Échap (menu), H et ? (aide), Tab, Entrée et Espace (menus, dialogues, combat) ne peuvent pas être choisies : on ne peut jamais être bloqué.
// Sauvegarde : localStorage « nj-touches » (hors de la partie : les anciennes sauvegardes marchent, touches par défaut).
"use strict";

(function () {
  var CLE = "nj-touches";
  var ACTIONS = [
    { id: "avancer", nom: "Avancer", def: "z" },
    { id: "reculer", nom: "Reculer", def: "s" },
    { id: "gauche", nom: "Tourner à gauche", def: "q" },
    { id: "droite", nom: "Tourner à droite", def: "d" },
    { id: "courir", nom: "Courir (garder appuyé)", def: "shift" },
    { id: "accroupi", nom: "S'accroupir pour observer en douceur (garder appuyé)", def: "x" },
    { id: "agir", nom: "Agir : parler, entrer, observer, affronter", def: "e" },
    { id: "vue", nom: "Changer de vue", def: "v" },
    { id: "photo", nom: "Photo", def: "p" },
    { id: "carnet", nom: "Carnet", def: "c" },
    { id: "carte", nom: "Carte", def: "m" },
    { id: "objectifs", nom: "Objectifs", def: "o" },
    { id: "journal", nom: "Journal du village", def: "j" },
    { id: "album", nom: "Album photo (lampe dans une grotte)", def: "l" },
    { id: "vehicule", nom: "Vélo, barque ou monture", def: "b" },
    { id: "son", nom: "Couper ou remettre le son", def: "n" },
    { id: "boussole", nom: "Boussole et carte au trésor", def: "g", alt: ["x", "k", "u"] },
    { id: "ciel", nom: "Regarder le ciel (les nuages)", def: "r", alt: ["y", "u", "k", "x"] }
  ];
  var PAR_ID = {};
  ACTIONS.forEach(function (a) { PAR_ID[a.id] = a; });
  // touches de secours des déplacements (comme avant) : elles ne marchent que si la touche de l'action est restée celle par défaut
  var SECOURS = { avancer: ["arrowup", "w"], reculer: ["arrowdown"], gauche: ["arrowleft", "a"], droite: ["arrowright"] };
  var RESERVEES = { escape: "Échap ouvre toujours le menu", h: "H ouvre l'aide", "?": "? ouvre l'aide", tab: "Tab sert à choisir dans les menus", enter: "Entrée sert à valider", " ": "Espace sert à continuer les textes" };
  var PRESETS = {
    defaut: { nom: "Par défaut" },
    fleches: { nom: "Flèches", avancer: "arrowup", reculer: "arrowdown", gauche: "arrowleft", droite: "arrowright" },
    gaucher: { nom: "Gaucher", avancer: "i", reculer: "k", gauche: "j", droite: "l", agir: "u", vue: "y", photo: "p", carnet: "o", carte: "m", objectifs: ",", journal: ".", album: "/", vehicule: ";", son: "n" }
  };
  var AFFICHE = { arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→", shift: "Maj" };

  var choix = {};
  function defaut() { choix = {}; ACTIONS.forEach(function (a) { choix[a.id] = a.def; }); }
  defaut();

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(choix)); } catch (e) { /* pas de stockage */ }
    try { window.dispatchEvent(new Event("touches-changees")); } catch (e) { /* rien */ }   // jeu.js remet la barre d'aide à jour
  }
  function valide(t) { return typeof t === "string" && t && !RESERVEES[t] && (t.length === 1 || AFFICHE[t]); }
  function lire() {
    try {
      var o = JSON.parse(localStorage.getItem(CLE));
      if (!o || typeof o !== "object") return;
      var essai = {}, pris = {};
      ACTIONS.forEach(function (a) { var t = o[a.id]; if (valide(t) && !pris[t]) { essai[a.id] = t; pris[t] = true; } });
      // une action sans touche valable retrouve sa touche par défaut si elle est libre ; sinon tout revient aux touches par défaut
      var ok = true;
      ACTIONS.forEach(function (a) { if (!essai[a.id]) { if (!pris[a.def]) { essai[a.id] = a.def; pris[a.def] = true; } else { var l = (a.alt || []).filter(function (x) { return !pris[x]; })[0]; if (l) { essai[a.id] = l; pris[l] = true; } else ok = false; } } });   // une action ajoutée plus tard (boussole, ciel) prend une autre touche libre si la sienne est déjà prise
      if (ok) choix = essai;
    } catch (e) { /* rien : touches par défaut */ }
  }
  lire();

  function cle(id) { return choix[id] || (PAR_ID[id] && PAR_ID[id].def); }
  function etiquette(t) { return AFFICHE[t] || String(t).toUpperCase(); }
  function k(id) { return etiquette(cle(id)); }
  function nom(id) { return PAR_ID[id] ? PAR_ID[id].nom : id; }
  function action(t) {
    for (var i = 0; i < ACTIONS.length; i++) if (choix[ACTIONS[i].id] === t) return ACTIONS[i].id;
    return null;
  }
  function secours(id) {
    var s = SECOURS[id];
    if (!s || choix[id] !== PAR_ID[id].def) return [];
    return s.filter(function (t) { return !action(t); });
  }
  function tenue(id, tenues) {
    if (tenues[cle(id)]) return true;
    var s = secours(id);
    for (var i = 0; i < s.length; i++) if (tenues[s[i]]) return true;
    return false;
  }
  function depuisEvenement(e) {
    var t = e && e.key;
    if (typeof t !== "string") return null;
    t = t.toLowerCase();
    if (t === "escape" || t === "esc") return "escape";
    if (t === "tab" || t === "enter" || t === " ") return t;
    if (t.length === 1 || AFFICHE[t]) return t;
    return null;
  }
  function verifier(id, t) {
    if (!PAR_ID[id]) return { ok: false, raison: "Action inconnue." };
    if (!t) return { ok: false, raison: "Cette touche ne peut pas être utilisée. Essaie une lettre, un chiffre ou une flèche." };
    if (RESERVEES[t]) return { ok: false, raison: RESERVEES[t] + " : choisis une autre touche." };
    if (!valide(t)) return { ok: false, raison: "Cette touche ne peut pas être utilisée. Essaie une lettre, un chiffre ou une flèche." };
    var autre = action(t);
    if (autre && autre !== id) return { ok: false, avec: autre, raison: "La touche " + etiquette(t) + " sert déjà à « " + nom(autre) + " »." };
    return { ok: true };
  }
  function changer(id, t) {
    var r = verifier(id, t);
    if (r.ok) { choix[id] = t; sauver(); }
    return r;
  }
  function echanger(id, t) {
    var autre = action(t);
    if (!autre || autre === id) return changer(id, t);
    if (!valide(t)) return verifier(id, t);
    var ancienne = choix[id];
    choix[id] = t; choix[autre] = ancienne;
    sauver();
    return { ok: true };
  }
  function preset(n) {
    var p = PRESETS[n]; if (!p) return false;
    defaut();
    ACTIONS.forEach(function (a) { if (p[a.id]) choix[a.id] = p[a.id]; });
    sauver();
    return true;
  }
  function presetActuel() {
    for (var n in PRESETS) {
      var ok = true;
      ACTIONS.forEach(function (a) { var v = PRESETS[n][a.id] || a.def; if (choix[a.id] !== v) ok = false; });
      if (ok) return n;
    }
    return null;
  }
  function deplacement() { return [k("avancer"), k("gauche"), k("reculer"), k("droite")].join(" "); }
  function fleches() {
    return ["avancer", "reculer", "gauche", "droite"].every(function (id) {
      var s = secours(id).filter(function (t) { return t.indexOf("arrow") === 0; });
      return choix[id].indexOf("arrow") === 0 || s.length > 0;
    });
  }
  // les anciens textes parlent des touches par défaut : on met celles que le joueur a choisies
  var LETTRES = { E: "agir", V: "vue", P: "photo", C: "carnet", M: "carte", O: "objectifs", J: "journal", L: "album", B: "vehicule", N: "son" };
  function texte(s) {
    if (typeof s !== "string") return s;
    return s.replace(/\b(sur|touche|Touche) ([EVPCMOJLBN])\b(?!['’])/g, function (m, avant, l) { return avant + " " + k(LETTRES[l]); })
      .replace(/\(([EVPCMOJLBN])\)/g, function (m, l) { return "(" + k(LETTRES[l]) + ")"; });
  }

  window.TOUCHES = {
    ACTIONS: ACTIONS, PRESETS: PRESETS, cle: cle, k: k, nom: nom, etiquette: etiquette, action: action, tenue: tenue,
    verifier: verifier, changer: changer, echanger: echanger, preset: preset, presetActuel: presetActuel, defaut: function () { defaut(); sauver(); },
    texte: texte, deplacement: deplacement, fleches: fleches, depuisEvenement: depuisEvenement, relire: function () { defaut(); lire(); }
  };
})();
