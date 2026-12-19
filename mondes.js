// mondes.js : les TROIS MONDES, étape 1A (Codeur 384) : le monde actif et la sauvegarde. Voir CONCEPTION-MONDES.md (sections 1.1, 1.2, 5).
// Principe : UN seul monde en mémoire ; voyager = ranger les champs du monde quitté dans partie.mondes[n], mettre ceux du monde
// d'arrivée à la racine de partie (le reste du jeu continue de lire partie.carte, partie.insignes...), écrire la sauvegarde et la clé
// locale « zoomiko-monde-actif », puis recharger la page. Monde 1 : rien ne change (partie.monde absent, aucune clé écrite, aucun champ ajouté).
// Chargé AVANT jeu.js. Ne dépend de rien d'autre (partie, sauver, CLE sont lus au moment de l'appel).
// Interface (window.MONDES) :
//   MONDES.actif()            -> 1, 2 ou 3 : le monde à BÂTIR (clé locale ; fixé une fois pour toute la page ; absent/faux = 1)
//   MONDES.profils            -> { 2: profil, 3: profil } rempli par monde-2.js / monde-3.js (absent = monde pas encore fait)
//   MONDES.profilActif()      -> le profil du monde actif si monde ≠ 1 et profil existant, sinon null (jeu.js : construireMondeProfil sinon construireMonde)
//   MONDES.CLES_PAR_MONDE     -> les champs de partie propres à un monde (la bascule les range / les remet)
//   MONDES.basculer(p, n)     -> fonction pure sur un objet partie : range les champs du monde p.monde||1 dans p.mondes[...], charge ceux de n, p.monde = n
//   MONDES.completer(p)       -> appelée par completerPartie : p.monde invalide -> retiré (= monde 1) ; p.mondes invalide -> retiré. N'ajoute RIEN d'autre.
//   MONDES.accorder(p)        -> appelée après charger() : si le monde bâti ≠ celui de la partie, corrige la clé et recharge UNE fois (garde-fou sessionStorage)
//   MONDES.voyager(n, opts)   -> sauvegarde + bascule + clé + rechargement. Renvoie { ok, raison } (ok:true : le rechargement est lancé).
//   MONDES.estOuvert(n)       -> le monde n peut-il être visité ? (1 toujours ; 2 et 3 : profil existant ou mode essai)
//   MONDES.essai()            -> vrai si le mode d'essai est actif (voyager vers un monde sans profil : le monde 1 est reconstruit mais la partie bascule bien)
// Mode d'essai (pas de monde 2 ni 3 tant que les vagues suivantes ne sont pas faites) : adresse avec ?essai-mondes=1 ou window.MONDES_ESSAI = true avant jeu.js.
// Sans essai, voyager(2) refuse ({ok:false, raison:"pas-pret"}) : un enfant ne tombe jamais sur un faux monde.
"use strict";

(function () {
  var CLE_MONDE = "zoomiko-monde-actif", CLE_GARDE = "zoomiko-monde-rechargements", MAX_RELOAD = 2;
  var CLES = ["pos", "carte", "objetsRamasses", "pointsDeVue", "secrets", "monde2", "lieux", "grottes", "arene", "tour", "insignes", "panneauxLus", "tournoiMonde", "defiJour", "mission"];   // Codeur 412 : le grand défi du jour (defiJour) et la mission en cours (mission), de missions.js, sont propres à chaque monde

  function valide(n) { return n === 1 || n === 2 || n === 3; }
  function lireCle() {
    try { var n = parseInt(localStorage.getItem(CLE_MONDE), 10); if (valide(n)) return n; } catch (e) { /* rien */ }
    return 1;
  }
  var bati = lireCle();   // le monde construit pour toute la durée de cette page
  function essai() { try { return window.MONDES_ESSAI === true || /[?&]essai-mondes=1/.test(location.search); } catch (e) { return false; } }
  function monde1(p) { var n = p && p.monde; return valide(n) ? n : 1; }
  function garde(delta) {
    try {
      var n = delta === 0 ? 0 : (+sessionStorage.getItem(CLE_GARDE) || 0) + delta;
      if (delta === 0) sessionStorage.removeItem(CLE_GARDE); else sessionStorage.setItem(CLE_GARDE, String(n));
      return n;
    } catch (e) { return delta === 0 ? 0 : MAX_RELOAD; }   // sessionStorage interdit : pas de rechargement automatique (plutôt rater que boucler)
  }

  var M = {
    CLES_PAR_MONDE: CLES,
    profils: {},
    actif: function () { return bati; },
    profilActif: function () { return bati !== 1 && M.profils[bati] ? M.profils[bati] : null; },
    essai: essai,
    // DRAPEAU UNIQUE (Codeur 390) : le monde 2 est-il fini (décor, villages, créatures) ? false = le bateau (bateau.js) ne propose le voyage QU'EN MODE D'ESSAI et dit « bientôt prêt » ; true = ouvert à qui a gagné le Tournoi du monde 1.
    MONDE2_PRET: false,
    // Codeur 400 : idem pour le monde 3 (Les Cimes Boréales) : false = voyage seulement en essai ; true = ouvert à qui a gagné le Tournoi du monde 2 (HISTOIRE_MONDES.tournoiGagne(2)).
    MONDE3_PRET: false,
    estOuvert: function (n) { return valide(n) && (n === 1 || !!M.profils[n] || essai()); },

    // Fonction pure : range les champs du monde actuel de p, charge ceux du monde « vers ». Déplace (pas de copie) : rien n'est en double.
    basculer: function (p, vers) {
      var de = monde1(p);
      if (!p || !valide(vers) || vers === de) return p;
      if (!p.mondes || typeof p.mondes !== "object" || Array.isArray(p.mondes)) p.mondes = {};
      var rangeDe = p.mondes[de] && typeof p.mondes[de] === "object" ? p.mondes[de] : (p.mondes[de] = {});
      var rangeVers = p.mondes[vers] && typeof p.mondes[vers] === "object" ? p.mondes[vers] : (p.mondes[vers] = {});
      CLES.forEach(function (k) {
        if (p[k] !== undefined) rangeDe[k] = p[k]; else delete rangeDe[k];
        if (rangeVers[k] !== undefined) { p[k] = rangeVers[k]; delete rangeVers[k]; } else delete p[k];   // absent : les modules recréent leurs champs « si absents »
      });
      p.monde = vers;
      return p;
    },

    completer: function (p) {
      if (!p || typeof p !== "object") return p;
      if ("monde" in p && !valide(p.monde)) delete p.monde;
      if ("mondes" in p && (!p.mondes || typeof p.mondes !== "object" || Array.isArray(p.mondes))) delete p.mondes;
      if (p.mondes) for (var k in p.mondes) if (!valide(+k) || !p.mondes[k] || typeof p.mondes[k] !== "object") delete p.mondes[k];
      return p;
    },

    // Après charger() : le monde bâti doit être celui de la partie (import de fichier, nouvelle partie, clé perdue). Un seul rechargement, jamais de boucle.
    accorder: function (p) {
      var voulu = p ? monde1(p) : 1;
      if (voulu === bati) { garde(0); return true; }
      try { localStorage.setItem(CLE_MONDE, String(voulu)); } catch (e) { /* rien */ }
      if (garde(1) > MAX_RELOAD) { console.warn("mondes.js : le monde bâti (" + bati + ") ne correspond pas à la partie (" + voulu + "), pas de nouveau rechargement."); return false; }
      try { window.importEnCours = true; location.reload(); } catch (e) { /* rien */ }
      return false;
    },

    voyager: function (n, opts) {
      n = +n;
      var p = null; try { p = partie; } catch (e) { /* rien */ }
      if (!p) return { ok: false, raison: "pas-de-partie" };
      if (!valide(n)) return { ok: false, raison: "monde-inconnu" };
      var de = monde1(p);
      if (n === de) return { ok: false, raison: "deja-la" };
      if (!M.estOuvert(n)) return { ok: false, raison: "pas-pret" };
      try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }   // pose partie.pos du monde quitté
      M.basculer(p, n);
      var texte;
      try {
        texte = JSON.stringify(p);
        localStorage.setItem(typeof CLE !== "undefined" ? CLE : "nouveau-jeu-sauvegarde-1", texte);   // un seul setItem pour la partie ; la clé locale n'est qu'un indice corrigé au démarrage
      } catch (e) {
        M.basculer(p, de);   // stockage plein : on remet tout comme avant
        return { ok: false, raison: "stockage" };
      }
      try { localStorage.setItem(CLE_MONDE, String(n)); } catch (e) { /* rien : accorder() corrigera */ }
      window.importEnCours = true;   // sauver() (4 s, beforeunload) ne réécrit plus rien avant le rechargement
      garde(0);
      if (!opts || !opts.sansRecharger) { try { location.reload(); } catch (e) { /* rien */ } }
      return { ok: true, de: de, vers: n };
    }
  };
  window.MONDES = M;
})();
