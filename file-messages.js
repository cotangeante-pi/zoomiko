// file-messages.js (Codeur 335, évaluation 4, chantier 6) : file des messages courts.
// Avant : « Défi réussi » et « Palier atteint » arrivaient presque ensemble et le second remplaçait le premier.
// Maintenant : un message court reste affiché ~1,8 à 2,5 s (3 s s'il est long) ; ceux qui arrivent pendant ce temps attendent leur tour, dans l'ordre, sans se superposer.
// Le DERNIER message d'une série garde sa durée d'origine (comme avant). Rien n'est modifié dans jeu.js : on enveloppe messageTemporaire (global de jeu.js).
// À charger APRÈS jeu.js. Interface : window.FILE_MESSAGES = { enfiler(afficher, ms, effacer, cle), etat() }
//   enfiler : afficher() montre le message ; effacer() (facultatif) le retire quand le suivant prend la place ; cle : texte (évite d'empiler deux fois le même).
(function () {
  "use strict";
  const MAX = 4;          // au plus 4 messages en attente (au-delà, retard trop long) : les plus anciens sont jetés au-delà (jamais de file qui s'allonge sans fin)
  let file = [], courant = null, minuteur = 0;

  function duree(ms, texte) {
    const f = (typeof vitesseTexteFacteur === "function" ? (vitesseTexteFacteur() || 1) : 1);
    const long = texte && String(texte).length > 70;
    return Math.max(1800, Math.min(long ? 3000 : 2500, ms)) * f;
  }
  function suivant() {
    minuteur = 0;
    if (courant && courant.effacer && file.length) { try { courant.effacer(); } catch (e) { /* rien */ } }
    courant = file.shift() || null;
    if (!courant) return;
    try { courant.afficher(); } catch (e) { console.error(e); }
    minuteur = setTimeout(suivant, courant.slot);
  }
  function enfiler(afficher, ms, effacer, cle) {
    if (typeof afficher !== "function") return;
    const slot = duree(ms || 2500, cle);
    if (cle && ((courant && courant.cle === cle && minuteur) || file.some(x => x.cle === cle))) return;   // le même message déjà en cours ou en attente
    const m = { afficher, effacer, cle, slot };
    if (!courant || !minuteur) {   // personne ne parle : on affiche tout de suite
      courant = m; try { afficher(); } catch (e) { console.error(e); }
      minuteur = setTimeout(suivant, slot);
    } else {
      file.push(m); while (file.length > MAX) file.shift();
    }
  }

  function envelopper() {
    const f = window.messageTemporaire;
    if (typeof f !== "function" || f.file335) return;
    const g = function (texte, ms) {
      const args = arguments, self = this;
      try { enfiler(() => f.apply(self, args), ms === undefined ? 2500 : ms, null, String(texte)); } catch (e) { return f.apply(self, args); }
    };
    g.file335 = true; window.messageTemporaire = g;
    try { messageTemporaire = g; } catch (e) { /* rien : déjà posé par window */ }
  }
  window.FILE_MESSAGES = { enfiler, etat: () => ({ attente: file.length, courant: courant ? courant.cle : null }) };
  envelopper();
})();
