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
  // Codeur 443 : galerie (Essai arène ouvert à tous, « Avoir des créatures » avec code secret)
  LANGUE.ajouterPt({
    "Essai arène": "Teste na arena",
    "Essai arène : fermer": "Teste na arena: fechar",
    "Avoir des créatures": "Ganhar criaturas",
    "Avoir des créatures : fermer": "Ganhar criaturas: fechar",
    "Code secret": "Código secreto",
    "Code secret :": "Código secreto:",
    "Code incorrect, essaie encore.": "Código errado, tente de novo.",
    "Essai en arène ouvert : touche 1 à 3 créatures (les autres sont tirées au hasard), puis « Essayer en arène ». On ne gagne rien en essai.": "Teste na arena aberto: toque em 1 a 3 criaturas (as outras são sorteadas) e depois em \"Testar na arena\". Num teste você não ganha nada.",
    "Mode « Avoir des créatures » ouvert : touche les créatures à ajouter, choisis un niveau (1 à 50), puis « Ajouter à ma partie ».": "Modo \"Ganhar criaturas\" aberto: toque nas criaturas para adicionar, escolha um nível (de 1 a 50) e depois \"Adicionar ao meu jogo\".",
    "Touche les créatures à ajouter.": "Toque nas criaturas para adicionar.",
    "Retirer {x}": "Remover {x}",
    "Ajouter à ma partie": "Adicionar ao meu jogo",
    "Ajoutée à ta partie !": "Adicionada ao seu jogo!",
    "Ajoutées à ta partie !": "Adicionadas ao seu jogo!",
    "Commence d'abord une partie": "Comece antes um jogo",
    "Impossible d'écrire dans la sauvegarde (stockage plein ou interdit).": "Não foi possível gravar no jogo salvo (armazenamento cheio ou bloqueado).",
    "dans ton équipe": "na sua equipe",
    "dans l'enclos": "no cercado",
    "Cette créature vient du monde 2 : elle ne peut être ajoutée que dans une partie qui se joue dans ce monde.": "Esta criatura vem do mundo 2: só pode ser adicionada em um jogo que se joga nesse mundo.",
    "Cette créature vient du monde 3 : elle ne peut être ajoutée que dans une partie qui se joue dans ce monde.": "Esta criatura vem do mundo 3: só pode ser adicionada em um jogo que se joga nesse mundo.",
    "Niveau des créatures (1 à 50)": "Nível das criaturas (de 1 a 50)"
  });
  LANGUE.ajouterPt({
    "Essayer en arène": "Testar na arena",
    "Essai en arène : pour tous, on ne gagne rien": "Teste na arena: para todos, você não ganha nada",
    "Avoir des créatures (code secret)": "Ganhar criaturas (código secreto)"
  });

  // Codeur 445 : calendrier des récompenses du jour (recompenses-jour.js)
  LANGUE.ajouterPt({
    "🎁 Récompenses du jour": "🎁 Recompensas do dia",
    "🎁 Récompenses du jour ●": "🎁 Recompensas do dia ●",
    "Récompenses du jour": "Recompensas do dia",
    "Une récompense par jour. Si tu rates un jour, ce n'est pas grave : tu reprends à la case suivante !": "Uma recompensa por dia. Se você perder um dia, tudo bem: continua na casa seguinte!",
    "Jour": "Dia",
    "Prendre": "Pegar",
    "Pris": "Pego",
    "Fermé": "Fechado",
    "Bravo ! Tu as gagné :": "Muito bem! Você ganhou:",
    "Tu as pris ta récompense du jour. Reviens demain pour la case suivante !": "Você já pegou a recompensa de hoje. Volte amanhã para a casa seguinte!",
    "L'horloge de ton appareil est en retard : reviens quand le jour sera arrivé !": "O relógio do seu aparelho está atrasado: volte quando o dia chegar!",
    "50 pièces": "50 moedas",
    "100 pièces": "100 moedas",
    "300 pièces": "300 moedas",
    "3 paniers": "3 cestas",
    "1 bon panier": "1 boa cesta",
    "2 petits soins": "2 cuidados pequenos",
    "3 fruits": "3 frutas",
    "Un halo pour ton compagnon": "Um halo para o seu companheiro",
    "+ 1 très bon panier": "+ 1 cesta muito boa"
  });
})();
