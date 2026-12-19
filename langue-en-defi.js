// langue-en-defi.js : dictionnaire FR -> EN du « Défi d'un ami » (defi-ami.js, Codeur 374). Mode d'emploi : en-tête de langue.js.
"use strict";
(function () {
  if (typeof LANGUE === "undefined") return;
  LANGUE.ajouter({
    "Défi d'un ami": "Friend's challenge",
    "Mon code": "My code",
    "Copier": "Copy",
    "Copié !": "Copied!",
    "Donne ce code à un ami : il pourra affronter ton équipe dans son jeu. Il ne contient rien sur toi, seulement tes créatures et leurs niveaux.": "Give this code to a friend: they can take on your team in their own game. It says nothing about you, only your creatures and their levels.",
    "Attrape d'abord une créature : ton code apparaîtra ici.": "Catch a creature first: your code will show up here.",
    "Le code d'un ami": "A friend's code",
    "Tape le code de ton ami, puis affronte son équipe en arène.": "Type your friend's code, then face their team in the arena.",
    "Affronter": "Challenge",
    "Fermer": "Close",
    "Tape d'abord le code de ton ami.": "Type your friend's code first.",
    "Ce code n'est pas bon, vérifie-le.": "This code is not right, please check it.",
    "Ce code vient d'une autre version du jeu : demande à ton ami de mettre son jeu à jour.": "This code comes from another version of the game: ask your friend to update their game.",
    "Il te faut au moins une créature dans ton équipe.": "You need at least one creature on your team.",
    "L'arène n'est pas prête : réessaie dans un instant.": "The arena is not ready: try again in a moment.",
    "L'équipe de ton ami : {liste}.": "Your friend's team: {liste}.",
    "Pour que le défi reste équitable, ses créatures sont ramenées au niveau {n#} au plus (ton niveau moyen + 3).": "To keep the challenge fair, their creatures are brought down to level {n#} at most (your average level + 3).",
    "Si tu gagnes, tu reçois {n#} pièces (une fois par équipe et par jour). Si tu perds, tu ne perds rien.": "If you win, you get {n#} coins (once per team and per day). If you lose, you lose nothing.",
    "victoire ! Mais c'est ton propre code : pas de pièces cette fois.": "victory! But this is your own code: no coins this time.",
    "victoire !": "victory!",
    "victoire ! Tu as déjà reçu les pièces de cette équipe aujourd'hui : reviens demain.": "victory! You already got the coins for this team today: come back tomorrow.",
    "victoire ! Tu as déjà reçu les pièces de {n#} équipes d'amis aujourd'hui : reviens demain.": "victory! You already got the coins for {n#} friend teams today: come back tomorrow.",
    "victoire ! +{n#} pièces (tu en as {m#})": "victory! +{n#} coins (you have {m#})",
    "tu ne perds rien, ni pièces ni trophées. Retente ta chance !": "you lose nothing, no coins and no trophies. Try again!"
  });
})();
