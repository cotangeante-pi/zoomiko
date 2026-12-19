// langue-pt-restes.js : dictionnaire FR -> PT-BR, les « restes » trouvés par la grande vérification du portugais (Codeur 432) : textes qui n'étaient dans aucun lot (aide en morceaux, viseur photo, noms d'accessibilité du dessin), et accords au féminin (« Duas criaturas »).
// Vocabulaire fixé : en-tête de langue-pt.js. Mêmes variables que les clés françaises.
"use strict";
(function () {
  if (typeof LANGUE === "undefined" || !LANGUE.ajouterPt) return;
  LANGUE.ajouterPt({
    // viseur photo (viseur.js : la phrase d'aide est maintenant construite en morceaux)
    "Viseur : zoom avec la molette, + et −.": "Visor: zoom com a roda do mouse, + e −.",
    "{k} ou « Photo » prend la photo.": "{k} ou «Foto» tira a foto.",
    "T ou « 3 s » : photo souvenir avec ta créature (3 s).": "T ou «3 s»: foto de lembrança com a sua criatura (3 s).",
    "« 3 s » : photo souvenir avec ta créature (3 s).": "«3 s»: foto de lembrança com a sua criatura (3 s).",
    "G : grille.": "G: grade.",
    "Échap : fermer.": "Esc: fechar.",
    // aide illustrée (page « Se déplacer ») : morceaux de phrase tels qu'ils arrivent dans le DOM
    "ou les flèches pour avancer, tourner et reculer.": "ou as setas para avançar, virar e recuar.",
    "pour courir.": "para correr.",
    "pour courir,": "para correr,",
    "Comment jouer (pages illustrées)": "Como jogar (páginas ilustradas)",
    // noms d'accessibilité de la page de dessin (dessin.js)
    "Fond de la page": "Fundo da página", "Couleurs": "Cores", "Outils": "Ferramentas", "Mode": "Modo",
    // accords au féminin : « deux / trois créatures » (arène)
    "Deux créatures jouent, l'autre reste au repos : elle ne joue pas ce match, mais elle gagne quand même de l'expérience.": "Duas criaturas jogam, a outra fica descansando: ela não joga esta batalha, mas ganha experiência mesmo assim.",
    "Trois créatures jouent, l'autre reste au repos : elle ne joue pas ce match, mais elle gagne quand même de l'expérience.": "Três criaturas jogam, a outra fica descansando: ela não joga esta batalha, mas ganha experiência mesmo assim.",
    "Chacun a deux créatures, mais une seule sur le terrain : quand elle est K.O., la suivante arrive.": "Cada um tem duas criaturas, mas só uma em campo: quando ela cai K.O., a próxima entra.",
    "Chacun a trois créatures, mais une seule sur le terrain : quand elle est K.O., la suivante arrive.": "Cada um tem três criaturas, mas só uma em campo: quando ela cai K.O., a próxima entra.",
    // mots identiques en portugais (pour que LANGUE.manquants() ne les signale pas)
    "halo": "halo", "1 min": "1 min", "libre": "livre",
  });
})();
