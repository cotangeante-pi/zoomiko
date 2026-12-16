// reglages-activites.js : LE réglage qui montre ou cache les activités de nature et de sciences (Codeur 263, phase B).
// Chargé en premier (index.html, galerie non concernée). Un seul interrupteur :
//
//     ACTIVITES_VISIBLES = false  ->  le cœur du jeu seul : explorer, attraper, faire grandir, se battre en arène.
//                                     Les 72 fichiers listés plus bas (herbier, atelier, mare, météo, étoiles, instruments, balance,
//                                     aimants, circuits, potager, refuge, etc.) ne sont PAS chargés : aucun bouton, panneau, objet du monde,
//                                     marqueur, trophée, onglet du carnet, texte d'aide ne mène à eux. Fichiers, code et sauvegardes sont intacts.
//     ACTIVITES_VISIBLES = true   ->  tout redevient comme avant (mêmes fichiers, même ordre de chargement).
//
// Restent toujours visibles : le guide sonore (guide.js), « Le savais-tu ? » (savais.js, observations.js, balade.js) et le mode photo (viseur.js).
// Les anciennes sauvegardes gardent leurs progrès (partie.herbier, partie.atelier, trophées déjà gagnés...) : le jeu sauve l'objet « partie » en entier,
// les fichiers cachés n'y touchent pas ; au jour où on rallume, tout est là.
// Pour changer : modifier la valeur ci-dessous, puis recharger la page. Rien d'autre à faire.
"use strict";
var ACTIVITES_VISIBLES = false;

// Les fichiers d'activités, dans l'ordre exact où index.html les chargeait.
var ACTIVITES_FICHIERS = [
  "herbier.js",
  "traces.js",
  "gardiens.js",
  "refuge.js",
  "approche.js",
  "orientation.js",
  "calendrier.js",
  "nuages.js",
  "etoiles.js",
  "musee.js",
  "pepiniere.js",
  "maree.js",
  "cycle.js",
  "feucamp.js",
  "potager.js",
  "compost.js",
  "fetes.js",
  "ferme.js",
  "abeilles.js",
  "meteo.js",
  "energie.js",
  "nocturne.js",
  "sol.js",
  "mare.js",
  "empreintes.js",
  "cerfvolant.js",
  "pluvio.js",
  "graines.js",
  "bourgeons.js",
  "cailloux.js",
  "ombre-arbre.js",
  "herbes.js",
  "ricochets.js",
  "arcenciel.js",
  "lune.js",
  "ecoute.js",
  "noeuds.js",
  "sablier.js",
  "balance.js",
  "aimants.js",
  "levier.js",
  "etatsdeleau.js",
  "instruments.js",
  "telficelle.js",
  "statique.js",
  "poulie.js",
  "planincline.js",
  "engrenages.js",
  "ludion.js",
  "cristaux.js",
  "miroirs.js",
  "circuit.js",
  "boussole.js",
  "anemometre.js",
  "flotte.js",
  "chaine.js",
  "ombres.js",
  "moulage.js",
  "tissage.js",
  "bocal.js",
  "couleurs.js",
  "volcan.js",
  "doigts.js",
  "lumiere.js",
  "arbre.js",
  "biblio.js",
  "atelier.js",
  "papier.js",
  "comptage.js",
  "cadran.js",
  "pont.js",
  "decouverte.js"
];

try { document.documentElement.classList.toggle("sans-activites", !ACTIVITES_VISIBLES); } catch (e) { /* rien */ }

// Appelée par index.html à la place des anciennes balises <script> : charge les fichiers donnés SEULEMENT si les activités sont visibles.
// (document.write pendant le chargement de la page : le fichier s'exécute à cet endroit, exactement comme une balise <script>.)
function activitesCharger() {
  if (!ACTIVITES_VISIBLES) return;
  for (var i = 0; i < arguments.length; i++) document.write('<script src="' + arguments[i] + '"><\/script>');
}

// Appelée par index.html juste avant jeu.js : quand les activités sont cachées, retire de la liste TROPHEES (regles.js) les trophées qui
// ne peuvent venir que d'elles (leur test appelle une fonction de fichier caché). Les trophées déjà gagnés restent dans partie.trophees
// (jamais effacés) ; la salle des trophées et le compteur « n sur total » ne comptent que les trophées visibles.
var ACTIVITES_TROPHEES_CACHES = [];
function activitesMasquer() {
  if (ACTIVITES_VISIBLES) return;
  try {
    if (typeof TROPHEES === "undefined" || !Array.isArray(TROPHEES)) return;
    var EXTRA = ["gardiens-nature", "bon-flair"];   // trophées qui lisent seulement des données de partie (suite des gardiens, 14 traces)
    var garde = TROPHEES.filter(function (t) {
      var src = String(t.test), m, re = /typeof\s+([A-Za-z_]\w*)\s*===\s*"function"/g, cache = EXTRA.indexOf(t.id) >= 0;
      while (!cache && (m = re.exec(src))) { var ok = false; try { ok = new Function("return typeof " + m[1])() === "function"; } catch (e) { /* rien */ } if (!ok) cache = true; }
      if (cache) ACTIVITES_TROPHEES_CACHES.push(t.id);
      return !cache;
    });
    TROPHEES.length = 0;
    garde.forEach(function (t) { TROPHEES.push(t); });
  } catch (e) { console.error(e); }
}
