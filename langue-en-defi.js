// langue-en-defi.js : dictionnaire FR -> EN du « Défi d'un ami » (defi-ami.js, Codeur 374). Mode d'emploi : en-tête de langue.js.
"use strict";
(function () {
  if (typeof LANGUE === "undefined") return;
  LANGUE.ajouter({
    "Défi d'un ami": "Friend's challenge",
    "Mon code": "My code",
    "Copier": "Copy",
    "Copié !": "Copied!",
    "Partager": "Share",
    "Un ami te lance un défi ! Choisis ta première créature, puis affronte son équipe.": "A friend challenges you! Pick your first creature, then face their team.",
    "Un ami te lance un défi ! Il t'attend dans le jeu.": "A friend challenges you! They are waiting for you in the game.",
    "Lien copié !": "Link copied!",
    "Copie impossible : recopie le code à la main.": "Could not copy: please write the code down by hand.",
    "Viens affronter mon équipe dans Zoomiko !": "Come and take on my team in Zoomiko!",
    "Ce lien de défi n'est pas bon. Demande à ton ami de t'en envoyer un autre !": "This challenge link is not right. Ask your friend to send you another one!",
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

  // Codeur 445 : calendrier des récompenses du jour (recompenses-jour.js)
  LANGUE.ajouter({
    "🎁 Récompenses du jour": "🎁 Daily rewards",
    "🎁 Récompenses du jour ●": "🎁 Daily rewards ●",
    "Récompenses du jour": "Daily rewards",
    "Une récompense par jour. Si tu rates un jour, ce n'est pas grave : tu reprends à la case suivante !": "One reward every day. If you miss a day, no problem: you just carry on with the next box!",
    "Jour": "Day",
    "Prendre": "Take it",
    "Pris": "Taken",
    "Fermé": "Locked",
    "Bravo ! Tu as gagné :": "Well done! You won:",
    "Tu as pris ta récompense du jour. Reviens demain pour la case suivante !": "You took today's reward. Come back tomorrow for the next box!",
    "L'horloge de ton appareil est en retard : reviens quand le jour sera arrivé !": "Your device's clock is behind: come back when the day has arrived!",
    "50 pièces": "50 coins",
    "100 pièces": "100 coins",
    "300 pièces": "300 coins",
    "3 paniers": "3 baskets",
    "1 bon panier": "1 good basket",
    "2 petits soins": "2 small heals",
    "3 fruits": "3 fruits",
    "Un halo pour ton compagnon": "A halo for your companion",
    "+ 1 très bon panier": "+ 1 great basket"
  });
})();
