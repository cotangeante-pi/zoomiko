// essai-arene.js : l'ESSAI EN ARÈNE depuis la galerie (Codeur 306).
// La galerie (galerie.html), une fois le code secret entré, laisse choisir 3 créatures (même pas attrapées) et ouvre
//   index.html?direct=1&essai=Nom1,Nom2,Nom3&niv=50
// Ce fichier ne fait RIEN sans ce paramètre (et sans le laissez-passer que la galerie a posé dans sessionStorage).
// Il lance alors un match d'arène (lancerArene, arene.js, inchangé) avec ces 3 créatures sur une PARTIE JETABLE, en mémoire :
//   - la vraie sauvegarde n'est ni lue ni écrite (localStorage : la clé de la partie renvoie « rien », toute écriture est ignorée) ;
//   - donc ni créatures ajoutées, ni pièces, ni trophées, ni progression de ligue : tout reste dans la partie jetable ;
//   - Codeur 310 : pas d'évolution après un match gagné en mode essai (arene.js regarde window.ESSAI_ARENE) ;
//   - à la fin du match (ou si on quitte), on revient à la galerie (galerie.html), où le mode essai reste ouvert.
"use strict";

(function () {
  const m = /[?&]essai=([^&]*)/.exec(location.search);
  if (!m) return;
  let laissezPasser = false;
  try { laissezPasser = sessionStorage.getItem("galerie-essai-ok") === "1"; } catch (e) { /* rien */ }
  if (!laissezPasser) return;   // adresse tapée à la main, sans le code : on ignore, le jeu démarre normalement
  window.ESSAI_ARENE = true;

  // ---------- la vraie sauvegarde est intouchable ----------
  try {
    const P = Storage.prototype, lire = P.getItem, ecrire = P.setItem, ôter = P.removeItem, vider = P.clear;
    P.getItem = function (k) { if (this === window.localStorage) return null; return lire.call(this, k); };   // la partie n'est pas lue : le jeu démarre « vide »
    P.setItem = function (k, v) { if (this === window.localStorage) return; return ecrire.call(this, k, v); };
    P.removeItem = function (k) { if (this === window.localStorage) return; return ôter.call(this, k); };
    P.clear = function () { if (this === window.localStorage) return; return vider.call(this); };
  } catch (e) { console.error(e); }

  const noms = decodeURIComponent(m[1]).split(",").map(s => s.trim()).filter(Boolean).slice(0, 3);
  const mn = /[?&]niv=(\d+)/.exec(location.search);
  const niv = Math.max(1, Math.min(100, mn ? parseInt(mn[1], 10) : 50));
  function retour() { try { location.replace("galerie.html"); } catch (e) { location.href = "galerie.html"; } }

  let essais = 0;
  const attente = setInterval(function () {
    let pretJeu = false;
    try { pretJeu = !!pret && (etat === "depart" || etat === "pre") && typeof lancerArene === "function"; } catch (e) { pretJeu = false; }
    if (!pretJeu) { if (++essais > 400) { clearInterval(attente); retour(); } return; }
    clearInterval(attente);
    try {
      if (noms.length < 1 || noms.some(n => !FICHE[n])) { retour(); return; }
      const reste = Object.keys(FICHE).filter(n => !noms.includes(n));   // Codeur 330 : moins de 3 noms : on complète au hasard
      while (noms.length < 3 && reste.length) noms.push(reste.splice(Math.floor(Math.random() * reste.length), 1)[0]);
      const eq = noms.map(n => nouvelleCreature(n, niv));
      partie = completerPartie({ equipe: eq, paniers: 10 });   // partie jetable : rien n'est écrit (voir plus haut)
      const d = document.getElementById("depart"); if (d) d.classList.add("cache");
      const a = document.getElementById("accueil"); if (a) a.classList.add("cache");
      if (typeof initHistoire === "function") initHistoire();
      commencer();
      if (!lancerArene({ origine: "monde", equipe: eq })) { retour(); return; }
      const guet = setInterval(function () {   // le match est fini et quitté (bouton « Quitter » ou menu pause) : retour à la galerie
        let M = null; try { M = window.ARENE && window.ARENE.etat && window.ARENE.etat(); } catch (e) { M = null; }
        if (!M) { clearInterval(guet); retour(); }
      }, 300);
    } catch (e) { console.error(e); retour(); }
  }, 150);
})();
