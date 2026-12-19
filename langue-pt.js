// langue-pt.js : dictionnaire FR -> PT-BR (portugais du Brésil), groupe 1 (Codeur 428, lot 1 du portugais) : communs, accueil, menu et réglages, quoi-faire, aide.
// Même mécanisme que l'anglais et l'espagnol : LANGUE.ajouterPt({ "texte français exact": "texto em português" }) (même syntaxe : {x}, {n#}, {x@}, {n?un|plusieurs}).
// Un texte sans traduction portugaise retombe sur l'anglais (langue-en-*.js), puis sur le français (PAS sur l'espagnol). LANGUE.manquants() en PT liste aussi ceux qui n'ont que l'anglais.
// Le bouton « Português » reste caché tant que LANGUE.PT_PRET est faux (langue.js) ; on l'ouvre avec ?langue=pt.
// Vocabulaire fixé (à garder dans tous les langue-pt*.js) : Tournoi = Torneio, médaille = medalha, maître/maîtresse de zone = mestre/mestra de zona,
// refuge de soins = refúgio de cura, ULTIME = DEFINITIVO/DEFINITIVA, Colossal(aux) = Colossal(is), Majestueux = Majestoso, échoppe / boutique = loja,
// carnet = caderno, dresseur = treinador/treinadora, panier (de capture) = cesta, PV = PV, pièces = moedas, enclos = curral, arène = arena, créature = criatura,
// fruit = fruta, baie = fruta silvestre, câlin = carinho, observer = observar, photo = foto, équipe = equipe, vue = visão, touche (clavier) = tecla, sauvegarder = salvar.
// Types : Feu Fogo, Eau Água, Plante Planta, Pierre Pedra, Terre Terra, Air Ar, Électrique Elétrico, Métal Metal, Glace Gelo, Neutre Neutro.
// Ton : « você » (impératif à la 3e personne : Toque, Escolha, Aperte), portugais du Brésil simple et chaleureux pour enfants de 7 à 12 ans. Les NOMS des créatures, des personnages et des lieux inventés ne se traduisent pas.
"use strict";
(function () {
  if (typeof LANGUE === "undefined" || !LANGUE.ajouterPt) return;

  // ============ communs ============
  LANGUE.ajouterPt({
    "Feu": "Fogo", "Eau": "Água", "Plante": "Planta", "Pierre": "Pedra", "Terre": "Terra", "Air": "Ar", "Électrique": "Elétrico", "Métal": "Metal", "Glace": "Gelo", "Neutre": "Neutro",
    "Oui": "Sim", "Non": "Não", "Retour": "Voltar", "Annuler": "Cancelar", "Fermer": "Fechar", "Continuer": "Continuar", "Valider": "Confirmar", "OK": "OK",
    "Reprendre": "Continuar", "Pause": "Pausa", "Menu": "Menu", "Plus tard": "Mais tarde", "Commencer": "Começar", "Rejouer": "Jogar de novo",
    "Basse": "Baixa", "Moyenne": "Média", "Haute": "Alta", "basse": "baixa", "moyenne": "média", "haute": "alta", "Automatique": "Automática",
    "Chargement…": "Carregando…",
    "pièces": "moedas", "1 pièce": "1 moeda", "{n#} pièces": "{n#} {n?moeda|moedas}", "{n#} pièce": "{n#} moeda",
    "niv. {n#}": "nv. {n#}", "niveau {n#}": "nível {n#}", "Niveau {n#}": "Nível {n#}", "Niveau": "Nível",
    "PV": "PV", "XP": "XP", "{a#} / {b#} PV": "{a#} / {b#} PV",
    "Maj": "Shift", "Échap": "Esc", "Entrée": "Enter", "Espace": "Espaço",
    "Z Q S D": "W A S D", "ZQSD": "WASD",
    "▾ encore plus bas ▾": "▾ tem mais abaixo ▾",
    "K.-O.": "K.O."
  });

  // ============ accueil.js ============
  LANGUE.ajouterPt({
    "Explore, rencontre, grandis, et rejoins l'arène !": "Explore, conheça criaturas, cresça e entre na arena!",
    "Commencer une nouvelle partie ?": "Começar um jogo novo?",
    "Ta partie actuelle ({x}) sera remplacée dès que tu auras choisi ta première créature. Une copie de secours est gardée.":
      "Seu jogo atual ({x}) será substituído assim que você escolher sua primeira criatura. Uma cópia de segurança fica guardada.",
    "Oui, nouvelle partie": "Sim, jogo novo",
    "Une partie n'a pas pu être lue, tu peux en commencer une nouvelle.": "Não foi possível ler um jogo salvo, mas você pode começar um novo.",
    "Arène": "Arena", "3 contre 3, une créature à la fois": "3 contra 3, uma criatura de cada vez",
    "Nouvelle partie": "Jogo novo", "Jouer": "Jogar", "Nouvelle partie : choisis ta première créature": "Jogo novo: escolha sua primeira criatura",
    "Charger depuis un fichier": "Carregar de um arquivo", "Comment jouer": "Como jogar", "Réglages": "Configurações", "Galerie des créatures": "Galeria de criaturas",
    "Entrée : continuer": "Enter: continuar", "Entrée : nouvelle partie": "Enter: jogo novo", "tout reste sur cet appareil": "tudo fica neste aparelho",
    "{x} · niveau {n#}": "{x} · nível {n#}",
    "{n#} min de jeu": "{n#} min de jogo", "{h#} h {m#} de jeu": "{h#} h {m#} de jogo", "moins d'une minute de jeu": "menos de um minuto de jogo",
    "Aperçu de {x}": "Prévia de {x}",
    "Une créature t'attend dans la prairie : suis la flèche !": "Uma criatura espera você na campina: siga a seta!"
  });

  // ============ menu.js ============
  LANGUE.ajouterPt({
    "Les créatures s'étirent avant de sortir…": "As criaturas se espreguiçam antes de sair…",
    "On range les baies dans le panier…": "Guardamos as frutinhas na cesta…",
    "Le soleil se lève sur la forêt…": "O sol nasce sobre a floresta…",
    "Un petit oiseau t'ouvre le chemin…": "Um passarinho abre o caminho para você…",
    "On brosse les poils de ton compagnon…": "Escovamos o pelo do seu companheiro…",
    "Le ruisseau chante tout doucement…": "O riacho canta baixinho…",
    "Les champignons se mettent en place…": "Os cogumelos vão para o lugar deles…",
    "On compte les étoiles pour cette nuit…": "Contamos as estrelas desta noite…",
    "Qualité : {x}": "Qualidade: {x}", "{n#} images/s": "{n#} quadros/s",
    "Touche changée : {x} = {y}.": "Tecla alterada: {x} = {y}.",
    "Ma photo de profil": "Minha foto de perfil",
    "Équipe": "Equipe", "Carnet": "Caderno", "Carte": "Mapa", "Quoi faire ?": "O que fazer?", "Quoi faire ? ●": "O que fazer? ●", "Mes créatures": "Minhas criaturas",
    "Mon personnage": "Meu personagem", "Trophées": "Troféus", "Mon refuge": "Meu refúgio", "Ma pépinière": "Meu viveiro", "Les marées": "As marés",
    "Moins ▲": "Menos ▲", "Plus ▼": "Mais ▼", "🛒 Échoppe": "🛒 Loja", "Photos et amis": "Fotos e amigos", "Aide et partie": "Ajuda e jogo",
    "Viseur photo": "Visor de fotos", "Album photo": "Álbum de fotos", "Échanger avec un ami": "Trocar com um amigo", "Combat à deux": "Batalha em dupla",
    "Ce que je peux faire": "O que posso fazer", "Guide": "Guia", "Pour les parents": "Para os pais", "Revoir le générique": "Rever os créditos",
    "Sauvegarder": "Salvar", "Partie sauvegardée": "Jogo salvo", "Sauvegarde impossible": "Não foi possível salvar", "Ma partie dans un fichier": "Meu jogo em um arquivo",
    "Recommencer à zéro ?": "Recomeçar do zero?", "Ta partie actuelle sera effacée pour toujours. Tes réglages sont gardés.": "Seu jogo atual será apagado para sempre. Suas configurações são mantidas.",
    "Non, retour": "Não, voltar", "Oui, tout effacer": "Sim, apagar tudo",
    // réglages
    "Musique": "Música", "Effets sonores": "Efeitos sonoros", "Souris / doigt": "Mouse / dedo", "Inverser le haut/bas": "Inverter cima/baixo",
    "Manette : inverser la caméra": "Controle: inverter a câmera", "Qualité graphique": "Qualidade gráfica",
    "Le jeu mesure sa vitesse et s'ajuste tout seul (niveau actuel : {x}).": "O jogo mede a própria velocidade e se ajusta sozinho (nível atual: {x}).",
    "Images par seconde": "Quadros por segundo", "Commandes tactiles": "Controles de toque", "Toujours": "Sempre", "Jamais": "Nunca",
    "Taille du texte": "Tamanho do texto", "Normale": "Normal", "Grande": "Grande", "Très grande": "Muito grande",
    "Vitesse des textes": "Velocidade dos textos", "Lente": "Lenta", "Rapide": "Rápida",
    "Lire les textes à voix haute": "Ler os textos em voz alta", "Bonjour ! Je peux lire les textes pour toi.": "Olá! Eu posso ler os textos para você.",
    "Ton appareil n'a pas de voix française : cette option ne marche pas ici.": "Seu aparelho não tem voz para este idioma: esta opção não funciona aqui.",
    "Vitesse de la voix": "Velocidade da voz", "Voilà ma voix.": "Esta é a minha voz.", "Voix": "Voz",
    "Réduire les mouvements (pas de secousses, caméra plus douce, fondus au lieu de mouvements rapides)": "Reduzir os movimentos (sem tremores, câmera mais suave, transições suaves em vez de movimentos rápidos)",
    "Couleurs pour daltoniens (symboles ✓ ✗, rayures et couleurs sûres en plus des couleurs)": "Cores para daltônicos (símbolos ✓ ✗, listras e cores seguras além das cores)",
    "Contraste élevé (panneaux et textes plus nets)": "Contraste alto (painéis e textos mais nítidos)",
    "Texte aéré (lettres et lignes plus espacées, police simple)": "Texto espaçado (letras e linhas mais separadas, fonte simples)",
    "Approche douce (les animaux s'écartent si tu cours vers eux ; accroupi, tu peux t'approcher plus près)": "Aproximação suave (os animais se afastam se você corre até eles; agachado, você pode chegar mais perto)",
    "Distance de la caméra (vue de derrière)": "Distância da câmera (visão por trás)", "Proche": "Perto", "Loin": "Longe",
    "Montrer les conseils": "Mostrar as dicas",
    "Moments d'action en combat (toucher au bon moment pour un Coup parfait ou pour parer)": "Momentos de ação na batalha (toque na hora certa para um Golpe perfeito ou para se defender)",
    "Moments plus faciles (le bon moment dure plus longtemps)": "Momentos mais fáceis (a hora certa dura mais)",
    "Guide sonore (petit son près d'une créature rare, d'un objet caché ou d'un panneau)": "Guia sonoro (um sonzinho perto de uma criatura rara, de um objeto escondido ou de uma placa)",
    "Cris des créatures (petits cris doux quand on approche, en combat, à la capture)": "Sons das criaturas (sons suaves quando você se aproxima, na batalha e na captura)",
    "Mode de jeu": "Modo de jogo", "Aventure": "Aventura", "Balade tranquille": "Passeio tranquilo",
    "Balade tranquille : aucun combat, on observe, on photographie, on cueille et on aide les habitants. Tu gardes tout en repassant en Aventure.":
      "Passeio tranquilo: sem batalhas; você observa, tira fotos, colhe frutas e ajuda os moradores. Você mantém tudo ao voltar para a Aventura.",
    "Aventure : combats, captures et défis. Choisis « Balade tranquille » pour jouer sans combat.": "Aventura: batalhas, capturas e desafios. Escolha «Passeio tranquilo» para jogar sem batalhas.",
    "Touches du clavier": "Teclas do teclado",
    // touches
    "Touches": "Teclas",
    "Choisis une action, puis appuie sur la touche que tu veux. Échap ouvre toujours le menu, H ouvre l'aide.": "Escolha uma ação e aperte a tecla que quiser. Esc sempre abre o menu e H abre a ajuda.",
    "Par défaut": "Padrão", "Flèches": "Setas", "Gaucher": "Canhoto",
    "Réglage « {x} » choisi.": "Configuração «{x}» escolhida.",
    "Gaucher : se déplacer avec I J K L, les actions sous la main droite.": "Canhoto: você anda com I J K L e as ações ficam sob a mão direita.",
    "Veux-tu échanger les deux touches ? « {a} » prendrait {b} et « {c} » prendrait {d}.": "Quer trocar as duas teclas? «{a}» passaria a ser {b} e «{c}» passaria a ser {d}.",
    "Échanger": "Trocar", "Touches échangées.": "Teclas trocadas.", "Appuie sur une touche…": "Aperte uma tecla…",
    "Appuie sur la nouvelle touche pour « {x} ». Échap pour annuler.": "Aperte a nova tecla para «{x}». Esc para cancelar.",
    "Remettre par défaut": "Voltar ao padrão", "Touches remises par défaut.": "Teclas de volta ao padrão.",
    "Avancer": "Avançar", "Reculer": "Recuar", "Tourner à gauche": "Virar à esquerda", "Tourner à droite": "Virar à direita",
    "Courir (garder appuyé)": "Correr (segure apertado)", "S'accroupir pour observer en douceur (garder appuyé)": "Agachar para observar com calma (segure apertado)",
    "Agir : parler, entrer, observer, affronter": "Agir: falar, entrar, observar, enfrentar", "Changer de vue": "Mudar a visão", "Photo": "Foto",
    "Objectifs": "Objetivos", "Journal du village": "Notícias da vila", "Album photo (lampe dans une grotte)": "Álbum de fotos (lanterna numa caverna)", "Vélo, barque ou monture": "Bicicleta, barco ou montaria",
    "Couper ou remettre le son": "Desligar ou ligar o som", "Boussole et carte au trésor": "Bússola e mapa do tesouro", "Regarder le ciel (les nuages)": "Olhar o céu (as nuvens)",
    "Échap ouvre toujours le menu": "Esc sempre abre o menu", "H ouvre l'aide": "H abre a ajuda", "? ouvre l'aide": "? abre a ajuda",
    "Tab sert à choisir dans les menus": "Tab serve para escolher nos menus", "Entrée sert à valider": "Enter serve para confirmar", "Espace sert à continuer les textes": "Espaço serve para continuar os textos",
    "Action inconnue.": "Ação desconhecida.",
    "Cette touche ne peut pas être utilisée. Essaie une lettre, un chiffre ou une flèche.": "Esta tecla não pode ser usada. Tente uma letra, um número ou uma seta.",
    "{x} : choisis une autre touche.": "{x}: escolha outra tecla.",
    "La touche {x} sert déjà à « {y} ».": "A tecla {x} já é usada para «{y}».",
    // équipe
    "Ton équipe": "Sua equipe", "Aucune créature pour le moment.": "Nenhuma criatura por enquanto.", "{x} niv. {n#}": "{x} nv. {n#}",
    "Monter": "Subir", "Descendre": "Descer",
    "PV : {a#} / {b#}": "PV: {a#} / {b#}", "Attaque : {n#}": "Ataque: {n#}", "Défense : {n#}": "Defesa: {n#}", "Vitesse : {n#}": "Velocidade: {n#}",
    "Trophées d'arène : {n#}": "Troféus da arena: {n#}", "Humeur : {x}": "Humor: {x}", "amitié {n#}": "amizade {n#}",
    "contente": "contente", "calme": "tranquila", "boude": "emburrada",
    "puissance {x}": "poder {x}", "précision {x}": "precisão {x}",
    "Surnom (12 lettres)": "Apelido (12 letras)", "Nouveau surnom : {x} !": "Novo apelido: {x}!", "Le surnom est effacé.": "O apelido foi apagado.",
    "Donner un fruit ({n#})": "Dar uma fruta ({n#})", "Tu n'as plus de fruit.": "Você não tem mais frutas.", "(+{n#} PV)": "(+{n#} PV)",
    "Faire un câlin": "Fazer um carinho", "Accessoire :": "Acessório:", "Objet tenu :": "Objeto que leva:", "aucun": "nenhum", "aucun en poche : la boutique en vend": "nenhum no bolso: a loja vende",
    "Quel beau look !": "Que visual lindo!", "Accessoire retiré.": "Acessório retirado.", "Objet rendu.": "Objeto devolvido."
  });

  // ============ quoi-faire.js ============
  LANGUE.ajouterPt({
    "Aujourd'hui": "Hoje", "Collection": "Coleção", "Histoire": "História", "← Quoi faire ?": "← O que fazer?",
    "Les 3 défis du jour": "Os 3 desafios do dia", "✔ fait": "✔ feito", "à faire": "para fazer",
    "Voir les défis et mes halos": "Ver os desafios e meus halos", "Barres, bonus des 3 défis, série de jours": "Barras, bônus dos 3 desafios, sequência de dias",
    "Le grand défi du jour": "O grande desafio do dia", "Ouvrir le grand défi": "Abrir o grande desafio", "Une mission un peu plus longue, une fois par jour": "Uma missão um pouco mais longa, uma vez por dia",
    "Une mission rapide": "Uma missão rápida", "Pas de mission en cours : 3 à 5 minutes, sans limite de temps.": "Nenhuma missão em andamento: de 3 a 5 minutos, sem limite de tempo.",
    "Mission rapide": "Missão rápida", "Accepter ou changer de mission": "Aceitar ou trocar de missão",
    "Ton prochain objectif de collection": "Seu próximo objetivo de coleção", "Attrape et découvre des créatures : les objectifs apparaîtront ici.": "Capture e descubra criaturas: os objetivos vão aparecer aqui.",
    "Tous les objectifs de collection": "Todos os objetivos de coleção", "Zones, éléments et familles, dans l'onglet « Objectifs » du carnet": "Zonas, elementos e famílias, na aba «Objetivos» do caderno",
    "Mon carnet de créatures": "Meu caderno de criaturas",
    "Ton prochain objectif d'histoire": "Seu próximo objetivo da história", "Ton aventure t'attend : parle aux habitants du village !": "Sua aventura espera por você: fale com os moradores da vila!",
    "Les objectifs de l'aventure": "Os objetivos da aventura", "La quête en cours, les médailles et ce qu'il reste à faire": "A busca em andamento, as medalhas e o que falta fazer",
    "Le journal du village": "As notícias da vila", "Tes derniers exploits": "Suas últimas façanhas", "Mon journal de bord": "Meu diário de bordo", "Ce que tu as noté pendant l'aventure": "O que você anotou durante a aventura",
    "Tout ce qu'il y a à faire, au même endroit. Sans obligation.": "Tudo o que há para fazer, num só lugar. Sem obrigação."
  });

  // ============ aide.js ============
  LANGUE.ajouterPt({
    "Z": "W", "Q": "A",
    "Se déplacer": "Andar", "Clavier": "Teclado", "Souris": "Mouse", "Tactile": "Toque",
    "ou les flèches": "ou as setas", "pour avancer, tourner et reculer.": "para avançar, virar e recuar.", "pour courir": "para correr",
    "(garder appuyé) pour s'accroupir et approcher les animaux en douceur": "(segure apertado) para agachar e se aproximar dos animais com calma", "change la vue.": "muda a visão.",
    "pour agir : parler, entrer, observer.": "para agir: falar, entrar, observar.", "ouvre le menu. Tu peux changer les touches : Menu, Réglages, « Touches ».": "abre o menu. Você pode mudar as teclas: Menu, Configurações, «Teclas».",
    "Glisse la souris pour regarder autour de toi.": "Mexa o mouse para olhar ao seu redor.",
    "Rond de gauche : marcher. Zone de droite : glisser pour regarder. Gros bouton E : agir.": "Círculo da esquerda: andar. Área da direita: deslize para olhar. Botão grande E: agir.",
    "Observer et photographier": "Observar e fotografar",
    "Ici, pas de combat. Approche-toi doucement d'une créature et reste calme : la jauge d'observation se remplit.": "Aqui não há batalhas. Chegue devagarinho perto de uma criatura e fique calmo: a barra de observação vai enchendo.",
    "observer ·": "observar ·", "photographier ·": "fotografar ·", "voir l'album.": "ver o álbum.",
    "Chaque note apprend quelque chose de vrai sur l'animal.": "Cada anotação ensina algo verdadeiro sobre o animal.",
    "Approcher et combattre": "Aproximar-se e batalhar",
    "Approche-toi d'une créature qui se promène, puis appuie sur": "Chegue perto de uma criatura que está passeando e aperte",
    "(ou sur le bouton E).": "(ou o botão E).",
    "Tour par tour : choisis une attaque. Chacun son tour.": "Por turnos: escolha um ataque. Cada um na sua vez.",
    "La barre verte, ce sont les PV. À zéro, la créature est fatiguée.": "A barra verde são os PV. Quando chega a zero, a criatura fica cansada.",
    "Tu peux aussi « Changer » de créature ou « Fuir ».": "Você também pode «Trocar» de criatura ou «Fugir».",
    "Attaques et éléments": "Ataques e elementos",
    "Chaque élément est fort contre 2 autres (dégâts doublés) et faible contre 2 autres (dégâts réduits).": "Cada elemento é forte contra outros 2 (dano dobrado) e fraco contra outros 2 (dano reduzido).",
    "Attaque": "Ataque", "Fort contre": "Forte contra", "Faible contre": "Fraco contra",
    "Les autres : dégâts normaux. Le symbole de chaque pastille aide à la reconnaître.": "Os outros: dano normal. O símbolo de cada etiqueta ajuda a reconhecê-la.",
    "Capturer": "Capturar",
    "Pendant un combat, touche « Lancer un panier ».": "Durante uma batalha, toque em «Lançar uma cesta».",
    "Plus la créature est fatiguée (barre presque vide), plus c'est facile.": "Quanto mais cansada a criatura está (barra quase vazia), mais fácil fica.",
    "Un Bon panier et un Très bon panier aident encore plus. On les trouve à la boutique.": "Uma Boa cesta e uma Ótima cesta ajudam ainda mais. Elas estão à venda na loja.",
    "Ta créature attrapée rejoint ton équipe, ou l'enclos si l'équipe est pleine.": "A criatura capturada entra na sua equipe, ou no curral se a equipe estiver cheia.",
    "Soigner et villages": "Curar e vilas", "Dans un village,": "Em uma vila,",
    "devant le refuge de soins : ton équipe retrouve ses forces.": "na frente do refúgio de cura: sua equipe recupera as forças.",
    "À la boutique, tu dépenses tes pièces : soins, fruits, paniers.": "Na loja, você gasta suas moedas: curas, frutas, cestas.",
    "À la boutique, tu dépenses tes pièces : soins, fruits.": "Na loja, você gasta suas moedas: curas, frutas.",
    "Parle aux habitants : ils ont des conseils et parfois un coup de main à demander.": "Fale com os moradores: eles têm dicas e, às vezes, pedem uma ajudinha.",
    "Menu, « Équipe » : donne un fruit ou fais un câlin.": "Menu, «Equipe»: dê uma fruta ou faça um carinho.",
    "Carnet et observations": "Caderno e observações",
    "ouvre le carnet : toutes les créatures vues ou capturées.": "abre o caderno: todas as criaturas vistas ou capturadas.",
    "ouvre le carnet : toutes les créatures vues.": "abre o caderno: todas as criaturas vistas.",
    "Reste tranquille près d'une créature sauvage : une jauge se remplit et une note vraie sur l'animal s'ajoute à sa fiche.": "Fique tranquilo perto de uma criatura selvagem: uma barra enche e uma anotação verdadeira sobre o animal é adicionada à ficha dela.",
    "prend une photo,": "tira uma foto,", "ouvre l'album.": "abre o álbum.",
    "Missions et défi du jour": "Missões e desafio do dia",
    "Menu, « Mission rapide » : une petite mission de quelques minutes. Pas de limite de temps, tu peux abandonner.": "Menu, «Missão rápida»: uma missãozinha de alguns minutos. Sem limite de tempo, e você pode desistir.",
    "« Défi du jour » : une mission plus longue, un nouveau défi chaque jour. Les récompenses : pièces et objets.": "«Desafio do dia»: uma missão mais longa, um desafio novo todo dia. As recompensas: moedas e objetos.",
    "En Balade, les missions de combat ou de capture sont rangées.": "No Passeio, as missões de batalha ou de captura ficam guardadas.",
    "Modes Aventure et Balade": "Modos Aventura e Passeio",
    "Combats, captures, dresseurs et défis.": "Batalhas, capturas, treinadores e desafios.",
    "Aucun combat. On observe, on photographie, on cueille, on aide les habitants.": "Sem batalhas. Você observa, tira fotos, colhe frutas e ajuda os moradores.",
    "Change de mode quand tu veux : Menu, Réglages, « Mode de jeu ». Tu gardes tout.": "Mude de modo quando quiser: Menu, Configurações, «Modo de jogo». Você mantém tudo.",
    "Tu es en": "Você está no modo",
    "Réglages utiles": "Configurações úteis", "Texte": "Texto", "Qualité": "Qualidade", "Son": "Som", "Sauvegarde": "Salvamento",
    ": normal, grand ou très grand.": ": normal, grande ou muito grande.",
    ": « Auto » règle tout seul. Mets « Basse » si le jeu est lent.": ": «Auto» ajusta sozinho. Coloque «Baixa» se o jogo estiver lento.",
    ": musique et effets séparés.": ": música e efeitos separados.",
    ": montrer ou cacher les boutons à l'écran.": ": mostrar ou esconder os botões na tela.",
    ": le jeu se sauvegarde tout seul. Menu, « Ma partie dans un fichier » pour en garder une copie.": ": o jogo salva sozinho. Menu, «Meu jogo em um arquivo» para guardar uma cópia.",
    "Choisis un sujet.": "Escolha um assunto.", "(Tu es en Balade tranquille.)": "(Você está no Passeio tranquilo.)",
    "← Précédent": "← Anterior", "Suivant →": "Próximo →", "Sommaire": "Índice"
  });
})();
