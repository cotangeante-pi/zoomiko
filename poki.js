// poki.js : le SEUL point de passage vers le SDK Poki (window.PokiSDK). Codeur 291, phase I (préparation Poki).
// RÈGLE : si le SDK n'est pas là (double-clic sur index.html, hors ligne, tests), ce fichier ne fait rien d'autre que surveiller
// l'état du jeu : aucune erreur, aucune attente, aucun bouton ajouté. Le jeu s'ouvre exactement comme avant.
// Pour ACTIVER Poki à l'envoi : voir « ENVOI SUR POKI » dans LISEZMOI.txt (décommenter UNE ligne dans index.html, juste avant poki.js).
//
// Ce que ce fichier envoie (tout est protégé par try/catch, rien n'est bloquant) :
//   init() puis gameLoadingStart() / gameLoadingFinished()   quand le monde est construit (écran titre ou jeu)
//   gameplayStart() / gameplayStop()   gameplayStart : exploration, combat, match d'arène en cours (compte à rebours compris) ;
//                                      gameplayStop : écran titre, menus, carnet, albums, dialogues, pause, fin de match, onglet caché.
//                                      Jamais deux fois de suite le même message.
//   commercialBreak()   seulement à une pause naturelle : quand on quitte l'arène après un match fini, et au retour à l'écran titre.
//                       Le son est coupé pendant la pub puis remis comme il était (si le joueur l'avait coupé, il reste coupé).
//                       Au plus une pub toutes les POKI.intervalle secondes (90 par défaut) de notre côté (Poki règle aussi la sienne).
//   rewardedBreak()     facultatif : sur l'écran de fin d'un match d'arène, un petit bouton « Regarder une courte vidéo : doubler les pièces »
//                       DANS la boîte de fin, sous Rejouer / Retour (seulement si le SDK est là ; jamais en position fixe, jamais sur un autre bouton). Jamais obligatoire ; sans vidéo regardée jusqu'au bout, rien n'est donné.
// Interface pour les essais : window.POKI = { present(), etat(), enJeu(), pubs, intervalle }.
"use strict";

(function () {
  var P = { pubs: 0, intervalle: 90, derniere: -1e9, chargementFini: false, enJeuEnvoye: false, enPub: false, initFait: false, initLance: false,
            matchFini: false, avantEtat: null, aJoue: false, tStart: Date.now() };

  function sdk() { return (typeof window !== "undefined" && window.PokiSDK) ? window.PokiSDK : null; }
  // appelle une fonction du SDK sans jamais laisser passer une exception ; renvoie son résultat (souvent une promesse) ou undefined
  function appeler(nom) {
    var s = sdk(); if (!s || typeof s[nom] !== "function") return undefined;
    try { return s[nom].apply(s, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; }
  }
  // attend un résultat qui peut être une promesse ; suite(valeur) ou suite(undefined) en cas d'échec ; toujours appelée une seule fois
  function attendre(valeur, suite) {
    var fait = false;
    function fin(v) { if (fait) return; fait = true; try { suite(v); } catch (e) { /* rien */ } }
    if (valeur && typeof valeur.then === "function") { try { valeur.then(fin, function () { fin(undefined); }); } catch (e) { fin(undefined); } }
    else fin(valeur);
  }
  function maintenant() { return Date.now() / 1000; }

  // ---------- l'état du jeu vu de Poki ----------
  function etatJeu() { try { return typeof etat !== "undefined" ? etat : ""; } catch (e) { return ""; } }
  function matchArene() { try { return (window.ARENE && typeof window.ARENE.etat === "function") ? window.ARENE.etat() : null; } catch (e) { return null; } }
  // vrai quand le joueur joue vraiment : exploration, combat, match d'arène en cours (pas en pause, pas à l'écran de fin)
  function enJeu() {
    if (typeof document !== "undefined" && document.hidden) return false;
    var e = etatJeu();
    if (e === "pre" || e === "combat") return true;
    if (e === "arene") { var M = matchArene(); return !!(M && (M.phase === "jeu" || M.phase === "compte") && !M.pause); }
    return false;
  }

  // ---------- son coupé pendant une pub ----------
  function coupeSon(oui) {
    try {
      if (typeof SONS === "undefined" || !SONS || typeof SONS.couper !== "function") return;
      if (oui) { P.sonAvant = !!(SONS._volumes && SONS._volumes().coupe); SONS.couper(true); }
      else { SONS.couper(!!P.sonAvant); }
    } catch (e) { /* pas de son */ }
  }

  // ---------- gameplayStart / gameplayStop ----------
  function envoyerEtat(voulu) {
    if (voulu === P.enJeuEnvoye) return;
    P.enJeuEnvoye = voulu;
    appeler(voulu ? "gameplayStart" : "gameplayStop");
  }

  // ---------- les pubs : gameplayStop, son coupé, pub, son remis, puis l'état d'avant ----------
  function pub(nomSdk, suite) {
    if (P.enPub || !sdk()) { suite(undefined); return; }
    P.enPub = true;
    envoyerEtat(false);
    coupeSon(true);
    P.pubs++;
    attendre(appeler(nomSdk), function (r) {
      P.enPub = false;
      coupeSon(false);
      P.derniere = maintenant();
      P.enJeuEnvoye = false;            // l'état est recalculé au prochain tour de surveillance
      suite(r);
    });
  }
  function pauseNaturelle() {
    if (!sdk() || P.enPub) return;
    if (maintenant() - P.derniere < P.intervalle) return;
    pub("commercialBreak", function () { /* le jeu n'attendait rien : la pub ne bloque personne */ });
  }

  // ---------- pub récompensée : doubler les pièces d'un match d'arène ----------
  var bouton = null;
  function retirerBouton() { if (bouton) { try { bouton.remove(); } catch (e) { /* rien */ } bouton = null; } }
  function majBouton(M) {
    var ok = !!(sdk() && M && M.phase === "fin" && M.fin && M.fin.pret && M.resultat && M.resultat.pieces > 0 && !M.resultat.piecesDoublees && !P.enPub);
    if (!ok) { if (bouton && !(M && M.resultat && M.resultat.piecesDoublees && bouton.dataset.fait === "1")) retirerBouton(); return; }
    if (bouton && !bouton.isConnected) bouton = null;   // la boîte de fin a été refaite : on remet le bouton dedans
    if (bouton) return;
    var boite = M.ui && M.ui.fen ? M.ui.fen.querySelector(".ar-boite") : null;
    if (!boite) return;                                 // jamais par-dessus l'interface : seulement DANS la boîte de fin (Codeur 339)
    var n = M.resultat.pieces;
    bouton = document.createElement("button"); bouton.type = "button"; bouton.id = "poki-doubler";
    // dans le flux de la boîte, sous « Rejouer » / « Retour », plus discret qu'eux (Codeur 339) : jamais position:fixed
    bouton.style.cssText = "display:block;position:static;margin:12px auto 2px;font:600 13px system-ui,sans-serif;padding:8px 14px;border:2px solid #e0b020;border-radius:12px;background:#fff6d0;color:#3a2a00;cursor:pointer;max-width:100%;box-sizing:border-box;pointer-events:auto";
    bouton.textContent = "▶ Regarder une courte vidéo : doubler les pièces (+" + n + ")";
    bouton.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var m = M;
      bouton.disabled = true;
      pub("rewardedBreak", function (gagne) {
        if (gagne === true && m && m.resultat && !m.resultat.piecesDoublees) {
          m.resultat.piecesDoublees = true;
          try { partie.pieces = (partie.pieces || 0) + n; } catch (e) { /* rien */ }
          try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
          try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ }
          try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (e) { /* rien */ }
          if (bouton) { bouton.dataset.fait = "1"; bouton.textContent = "Pièces doublées : +" + n + " !"; var b = bouton; setTimeout(function () { if (bouton === b) retirerBouton(); }, 2500); }
        } else if (bouton) { bouton.disabled = false; bouton.textContent = "La vidéo n'a pas pu être montrée. Réessayer ?"; }
      });
    });
    (boite.querySelector(".ar-bas-fin") || boite).appendChild(bouton);   // dans le pied collant de la boîte (Codeur 344)
  }

  // ---------- la surveillance (4 fois par seconde, très léger) ----------
  function demarrerSdk() {
    if (P.initLance || !sdk()) return;
    P.initLance = true;
    attendre(appeler("init"), function () { P.initFait = true; appeler("gameLoadingStart"); });
  }
  function tour() {
    demarrerSdk();
    var e = etatJeu(), M = e === "arene" ? matchArene() : null;
    if (e && e !== "chargement") P.aJoue = P.aJoue || (e !== "depart");
    // le monde est construit : le jeu est chargé (une seule fois, même si l'init du SDK a échoué)
    if (!P.chargementFini && P.initLance && e && e !== "chargement" && (P.initFait || maintenant() - P.tStart / 1000 > 8)) {
      P.chargementFini = true; appeler("gameLoadingFinished");
    }
    if (M && M.phase === "fin") P.matchFini = true;
    // pauses naturelles
    if (P.avantEtat === "arene" && e !== "arene" && P.matchFini) { P.matchFini = false; pauseNaturelle(); }
    else if (P.avantEtat && P.avantEtat !== "depart" && P.avantEtat !== "arene" && e === "depart" && P.aJoue) pauseNaturelle();   // retour à l'écran titre
    P.avantEtat = e;
    if (!P.enPub) envoyerEtat(P.chargementFini && enJeu());
    majBouton(M);
  }
  setInterval(tour, 250);
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", function () { try { tour(); } catch (e) { /* rien */ } });

  window.POKI = {
    present: function () { return !!sdk(); },
    etat: function () { return { enJeuEnvoye: P.enJeuEnvoye, enPub: P.enPub, chargementFini: P.chargementFini, pubs: P.pubs, initFait: P.initFait }; },
    enJeu: enJeu,
    get intervalle() { return P.intervalle; },
    set intervalle(v) { if (isFinite(v)) P.intervalle = +v; },
    get pubs() { return P.pubs; },
    tour: tour
  };
  demarrerSdk();
})();
