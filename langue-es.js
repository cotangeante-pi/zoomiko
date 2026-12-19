// langue-es.js : dictionnaire FR -> ES, groupe 1 (Codeur 414, lot 1 de l'espagnol) : communs, accueil, menu et réglages, quoi-faire, aide.
// Même mécanisme que l'anglais : LANGUE.ajouterEs({ "texte français exact": "texto en español" }) (même syntaxe : {x}, {n#}, {x@}, {n?un|plusieurs}).
// Un texte sans traduction espagnole retombe sur l'anglais (langue-en-*.js), puis sur le français. LANGUE.manquants() en ES liste aussi ceux qui n'ont que l'anglais.
// Vocabulaire fixé (à garder dans tous les langue-es*.js) : Tournoi = Torneo, médaille = medalla, maître/maîtresse de zone = maestro/maestra de zona,
// refuge de soins = refugio de curación, ULTIME = DEFINITIVO/DEFINITIVA, Colossal(aux) = Colosal(es), Majestueux = Majestuoso, échoppe = tienda,
// carnet = cuaderno, dresseur = domador/domadora, panier (de capture) = cesta, PV = PS, pièces = monedas, enclos = corral, arène = arena, créature = criatura.
// Types : Feu Fuego, Eau Agua, Plante Planta, Pierre Piedra, Terre Tierra, Air Aire, Électrique Eléctrico, Métal Metal, Glace Hielo, Neutre Neutro.
// Ton : tutoiement (tú), espagnol simple et chaleureux pour enfants de 7 à 12 ans. Les NOMS des créatures, des personnages et des lieux inventés ne se traduisent pas.
"use strict";
(function () {
  if (typeof LANGUE === "undefined" || !LANGUE.ajouterEs) return;

  // ============ communs ============
  LANGUE.ajouterEs({
    "Feu": "Fuego", "Eau": "Agua", "Plante": "Planta", "Pierre": "Piedra", "Terre": "Tierra", "Air": "Aire", "Électrique": "Eléctrico", "Métal": "Metal", "Glace": "Hielo", "Neutre": "Neutro",
    "Oui": "Sí", "Non": "No", "Retour": "Volver", "Annuler": "Cancelar", "Fermer": "Cerrar", "Continuer": "Continuar", "Valider": "Aceptar", "OK": "OK",
    "Reprendre": "Seguir", "Pause": "Pausa", "Menu": "Menú", "Plus tard": "Más tarde", "Commencer": "Empezar", "Rejouer": "Jugar otra vez",
    "Basse": "Baja", "Moyenne": "Media", "Haute": "Alta", "basse": "baja", "moyenne": "media", "haute": "alta", "Automatique": "Automática",
    "Chargement…": "Cargando…",
    "pièces": "monedas", "1 pièce": "1 moneda", "{n#} pièces": "{n#} {n?moneda|monedas}", "{n#} pièce": "{n#} moneda",
    "niv. {n#}": "nv. {n#}", "niveau {n#}": "nivel {n#}", "Niveau {n#}": "Nivel {n#}", "Niveau": "Nivel",
    "PV": "PS", "XP": "XP", "{a#} / {b#} PV": "{a#} / {b#} PS",
    "Maj": "Mayús", "Échap": "Esc", "Entrée": "Intro", "Espace": "Espacio",
    "Z Q S D": "W A S D", "ZQSD": "WASD",
    "▾ encore plus bas ▾": "▾ hay más abajo ▾",
    "K.-O.": "K.O."
  });

  // ============ accueil.js ============
  LANGUE.ajouterEs({
    "Explore, rencontre, grandis, et rejoins l'arène !": "¡Explora, conoce criaturas, crece y únete a la arena!",
    "Commencer une nouvelle partie ?": "¿Empezar una partida nueva?",
    "Ta partie actuelle ({x}) sera remplacée dès que tu auras choisi ta première créature. Une copie de secours est gardée.":
      "Tu partida actual ({x}) se sustituirá en cuanto elijas tu primera criatura. Se guarda una copia de seguridad.",
    "Oui, nouvelle partie": "Sí, partida nueva",
    "Une partie n'a pas pu être lue, tu peux en commencer une nouvelle.": "No se ha podido leer una partida guardada, pero puedes empezar una nueva.",
    "Arène": "Arena", "3 contre 3, une créature à la fois": "3 contra 3, una criatura a la vez",
    "Nouvelle partie": "Partida nueva", "Jouer": "Jugar", "Nouvelle partie : choisis ta première créature": "Partida nueva: elige tu primera criatura",
    "Charger depuis un fichier": "Cargar desde un archivo", "Comment jouer": "Cómo se juega", "Réglages": "Ajustes", "Galerie des créatures": "Galería de criaturas",
    "Entrée : continuer": "Intro: continuar", "Entrée : nouvelle partie": "Intro: partida nueva", "tout reste sur cet appareil": "todo se queda en este aparato",
    "{x} · niveau {n#}": "{x} · nivel {n#}",
    "{n#} min de jeu": "{n#} min de juego", "{h#} h {m#} de jeu": "{h#} h {m#} de juego", "moins d'une minute de jeu": "menos de un minuto de juego",
    "Aperçu de {x}": "Vista previa de {x}",
    "Une créature t'attend dans la prairie : suis la flèche !": "Una criatura te espera en la pradera: ¡sigue la flecha!"
  });

  // ============ menu.js ============
  LANGUE.ajouterEs({
    "Les créatures s'étirent avant de sortir…": "Las criaturas se estiran antes de salir…",
    "On range les baies dans le panier…": "Guardamos las bayas en la cesta…",
    "Le soleil se lève sur la forêt…": "El sol sale sobre el bosque…",
    "Un petit oiseau t'ouvre le chemin…": "Un pajarito te abre el camino…",
    "On brosse les poils de ton compagnon…": "Cepillamos el pelo de tu compañero…",
    "Le ruisseau chante tout doucement…": "El arroyo canta muy bajito…",
    "Les champignons se mettent en place…": "Las setas se colocan en su sitio…",
    "On compte les étoiles pour cette nuit…": "Contamos las estrellas de esta noche…",
    "Qualité : {x}": "Calidad: {x}", "{n#} images/s": "{n#} imágenes/s",
    "Touche changée : {x} = {y}.": "Tecla cambiada: {x} = {y}.",
    "Ma photo de profil": "Mi foto de perfil",
    "Équipe": "Equipo", "Carnet": "Cuaderno", "Carte": "Mapa", "Quoi faire ?": "¿Qué hacer?", "Quoi faire ? ●": "¿Qué hacer? ●", "Mes créatures": "Mis criaturas",
    "Mon personnage": "Mi personaje", "Trophées": "Trofeos", "Mon refuge": "Mi refugio", "Ma pépinière": "Mi vivero", "Les marées": "Las mareas",
    "Moins ▲": "Menos ▲", "Plus ▼": "Más ▼", "🛒 Échoppe": "🛒 Tienda", "Photos et amis": "Fotos y amigos", "Aide et partie": "Ayuda y partida",
    "Viseur photo": "Visor de fotos", "Album photo": "Álbum de fotos", "Échanger avec un ami": "Intercambiar con un amigo", "Combat à deux": "Combate de dos",
    "Ce que je peux faire": "Lo que puedo hacer", "Guide": "Guía", "Pour les parents": "Para los padres", "Revoir le générique": "Ver otra vez los créditos",
    "Sauvegarder": "Guardar", "Partie sauvegardée": "Partida guardada", "Sauvegarde impossible": "No se ha podido guardar", "Ma partie dans un fichier": "Mi partida en un archivo",
    "Recommencer à zéro ?": "¿Empezar de cero?", "Ta partie actuelle sera effacée pour toujours. Tes réglages sont gardés.": "Tu partida actual se borrará para siempre. Tus ajustes se conservan.",
    "Non, retour": "No, volver", "Oui, tout effacer": "Sí, borrar todo",
    // réglages
    "Musique": "Música", "Effets sonores": "Efectos de sonido", "Souris / doigt": "Ratón / dedo", "Inverser le haut/bas": "Invertir arriba/abajo",
    "Manette : inverser la caméra": "Mando: invertir la cámara", "Qualité graphique": "Calidad gráfica",
    "Le jeu mesure sa vitesse et s'ajuste tout seul (niveau actuel : {x}).": "El juego mide su velocidad y se ajusta solo (nivel actual: {x}).",
    "Images par seconde": "Imágenes por segundo", "Commandes tactiles": "Controles táctiles", "Toujours": "Siempre", "Jamais": "Nunca",
    "Taille du texte": "Tamaño del texto", "Normale": "Normal", "Grande": "Grande", "Très grande": "Muy grande",
    "Vitesse des textes": "Velocidad de los textos", "Lente": "Lenta", "Rapide": "Rápida",
    "Lire les textes à voix haute": "Leer los textos en voz alta", "Bonjour ! Je peux lire les textes pour toi.": "¡Hola! Puedo leerte los textos.",
    "Ton appareil n'a pas de voix française : cette option ne marche pas ici.": "Tu aparato no tiene voz para este idioma: esta opción no funciona aquí.",
    "Vitesse de la voix": "Velocidad de la voz", "Voilà ma voix.": "Esta es mi voz.", "Voix": "Voz",
    "Réduire les mouvements (pas de secousses, caméra plus douce, fondus au lieu de mouvements rapides)": "Reducir los movimientos (sin sacudidas, cámara más suave, fundidos en vez de movimientos rápidos)",
    "Couleurs pour daltoniens (symboles ✓ ✗, rayures et couleurs sûres en plus des couleurs)": "Colores para daltónicos (símbolos ✓ ✗, rayas y colores seguros además de los colores)",
    "Contraste élevé (panneaux et textes plus nets)": "Contraste alto (paneles y textos más nítidos)",
    "Texte aéré (lettres et lignes plus espacées, police simple)": "Texto espaciado (letras y líneas más separadas, letra sencilla)",
    "Approche douce (les animaux s'écartent si tu cours vers eux ; accroupi, tu peux t'approcher plus près)": "Acercamiento suave (los animales se apartan si corres hacia ellos; agachado, puedes acercarte más)",
    "Distance de la caméra (vue de derrière)": "Distancia de la cámara (vista desde atrás)", "Proche": "Cerca", "Loin": "Lejos",
    "Montrer les conseils": "Mostrar los consejos",
    "Moments d'action en combat (toucher au bon moment pour un Coup parfait ou pour parer)": "Momentos de acción en combate (toca en el momento justo para un Golpe perfecto o para parar)",
    "Moments plus faciles (le bon moment dure plus longtemps)": "Momentos más fáciles (el momento justo dura más)",
    "Guide sonore (petit son près d'une créature rare, d'un objet caché ou d'un panneau)": "Guía sonora (un sonidito cerca de una criatura rara, un objeto escondido o un cartel)",
    "Cris des créatures (petits cris doux quand on approche, en combat, à la capture)": "Gritos de las criaturas (gritos suaves al acercarte, en combate y al capturar)",
    "Mode de jeu": "Modo de juego", "Aventure": "Aventura", "Balade tranquille": "Paseo tranquilo",
    "Balade tranquille : aucun combat, on observe, on photographie, on cueille et on aide les habitants. Tu gardes tout en repassant en Aventure.":
      "Paseo tranquilo: sin combates; observas, haces fotos, recoges fruta y ayudas a los vecinos. Lo conservas todo al volver a Aventura.",
    "Aventure : combats, captures et défis. Choisis « Balade tranquille » pour jouer sans combat.": "Aventura: combates, capturas y retos. Elige «Paseo tranquilo» para jugar sin combates.",
    "Touches du clavier": "Teclas del teclado",
    // touches
    "Touches": "Teclas",
    "Choisis une action, puis appuie sur la touche que tu veux. Échap ouvre toujours le menu, H ouvre l'aide.": "Elige una acción y pulsa la tecla que quieras. Esc siempre abre el menú y H abre la ayuda.",
    "Par défaut": "Por defecto", "Flèches": "Flechas", "Gaucher": "Zurdo",
    "Réglage « {x} » choisi.": "Ajuste «{x}» elegido.",
    "Gaucher : se déplacer avec I J K L, les actions sous la main droite.": "Zurdo: te mueves con I J K L y las acciones quedan bajo la mano derecha.",
    "Veux-tu échanger les deux touches ? « {a} » prendrait {b} et « {c} » prendrait {d}.": "¿Quieres intercambiar las dos teclas? «{a}» pasaría a {b} y «{c}» pasaría a {d}.",
    "Échanger": "Intercambiar", "Touches échangées.": "Teclas intercambiadas.", "Appuie sur une touche…": "Pulsa una tecla…",
    "Appuie sur la nouvelle touche pour « {x} ». Échap pour annuler.": "Pulsa la tecla nueva para «{x}». Esc para cancelar.",
    "Remettre par défaut": "Volver a lo de siempre", "Touches remises par défaut.": "Teclas devueltas a su sitio.",
    "Avancer": "Avanzar", "Reculer": "Retroceder", "Tourner à gauche": "Girar a la izquierda", "Tourner à droite": "Girar a la derecha",
    "Courir (garder appuyé)": "Correr (mantén pulsado)", "S'accroupir pour observer en douceur (garder appuyé)": "Agacharte para observar con calma (mantén pulsado)",
    "Agir : parler, entrer, observer, affronter": "Actuar: hablar, entrar, observar, enfrentarte", "Changer de vue": "Cambiar de vista", "Photo": "Foto",
    "Objectifs": "Objetivos", "Journal du village": "Noticias del pueblo", "Album photo (lampe dans une grotte)": "Álbum de fotos (linterna en una cueva)", "Vélo, barque ou monture": "Bici, barca o montura",
    "Couper ou remettre le son": "Quitar o poner el sonido", "Boussole et carte au trésor": "Brújula y mapa del tesoro", "Regarder le ciel (les nuages)": "Mirar el cielo (las nubes)",
    "Échap ouvre toujours le menu": "Esc siempre abre el menú", "H ouvre l'aide": "H abre la ayuda", "? ouvre l'aide": "? abre la ayuda",
    "Tab sert à choisir dans les menus": "Tab sirve para elegir en los menús", "Entrée sert à valider": "Intro sirve para aceptar", "Espace sert à continuer les textes": "Espacio sirve para seguir con los textos",
    "Action inconnue.": "Acción desconocida.",
    "Cette touche ne peut pas être utilisée. Essaie une lettre, un chiffre ou une flèche.": "Esta tecla no se puede usar. Prueba con una letra, un número o una flecha.",
    "{x} : choisis une autre touche.": "{x}: elige otra tecla.",
    "La touche {x} sert déjà à « {y} ».": "La tecla {x} ya se usa para «{y}».",
    // équipe
    "Ton équipe": "Tu equipo", "Aucune créature pour le moment.": "Todavía no hay ninguna criatura.", "{x} niv. {n#}": "{x} nv. {n#}",
    "Monter": "Subir", "Descendre": "Bajar",
    "PV : {a#} / {b#}": "PS: {a#} / {b#}", "Attaque : {n#}": "Ataque: {n#}", "Défense : {n#}": "Defensa: {n#}", "Vitesse : {n#}": "Velocidad: {n#}",
    "Trophées d'arène : {n#}": "Trofeos de arena: {n#}", "Humeur : {x}": "Humor: {x}", "amitié {n#}": "amistad {n#}",
    "contente": "contenta", "calme": "tranquila", "boude": "enfurruñada",
    "puissance {x}": "potencia {x}", "précision {x}": "precisión {x}",
    "Surnom (12 lettres)": "Apodo (12 letras)", "Nouveau surnom : {x} !": "¡Apodo nuevo: {x}!", "Le surnom est effacé.": "El apodo se ha borrado.",
    "Donner un fruit ({n#})": "Dar una fruta ({n#})", "Tu n'as plus de fruit.": "Ya no te queda fruta.", "(+{n#} PV)": "(+{n#} PS)",
    "Faire un câlin": "Hacer un mimo", "Accessoire :": "Accesorio:", "Objet tenu :": "Objeto que lleva:", "aucun": "ninguno", "aucun en poche : la boutique en vend": "ninguno en el bolsillo: la tienda los vende",
    "Quel beau look !": "¡Qué bien le queda!", "Accessoire retiré.": "Accesorio quitado.", "Objet rendu.": "Objeto devuelto."
  });

  // ============ quoi-faire.js ============
  LANGUE.ajouterEs({
    "Aujourd'hui": "Hoy", "Collection": "Colección", "Histoire": "Historia", "← Quoi faire ?": "← ¿Qué hacer?",
    "Les 3 défis du jour": "Los 3 retos del día", "✔ fait": "✔ hecho", "à faire": "por hacer",
    "Voir les défis et mes halos": "Ver los retos y mis halos", "Barres, bonus des 3 défis, série de jours": "Barras, bonus de los 3 retos, racha de días",
    "Le grand défi du jour": "El gran reto del día", "Ouvrir le grand défi": "Abrir el gran reto", "Une mission un peu plus longue, une fois par jour": "Una misión un poco más larga, una vez al día",
    "Une mission rapide": "Una misión rápida", "Pas de mission en cours : 3 à 5 minutes, sans limite de temps.": "No hay misión en curso: de 3 a 5 minutos, sin límite de tiempo.",
    "Mission rapide": "Misión rápida", "Accepter ou changer de mission": "Aceptar o cambiar de misión",
    "Ton prochain objectif de collection": "Tu próximo objetivo de colección", "Attrape et découvre des créatures : les objectifs apparaîtront ici.": "Captura y descubre criaturas: aquí aparecerán los objetivos.",
    "Tous les objectifs de collection": "Todos los objetivos de colección", "Zones, éléments et familles, dans l'onglet « Objectifs » du carnet": "Zonas, elementos y familias, en la pestaña «Objetivos» del cuaderno",
    "Mon carnet de créatures": "Mi cuaderno de criaturas",
    "Ton prochain objectif d'histoire": "Tu próximo objetivo de la historia", "Ton aventure t'attend : parle aux habitants du village !": "Tu aventura te espera: ¡habla con los vecinos del pueblo!",
    "Les objectifs de l'aventure": "Los objetivos de la aventura", "La quête en cours, les médailles et ce qu'il reste à faire": "La búsqueda en curso, las medallas y lo que queda por hacer",
    "Le journal du village": "Las noticias del pueblo", "Tes derniers exploits": "Tus últimas hazañas", "Mon journal de bord": "Mi diario de a bordo", "Ce que tu as noté pendant l'aventure": "Lo que has apuntado durante la aventura",
    "Tout ce qu'il y a à faire, au même endroit. Sans obligation.": "Todo lo que hay por hacer, en un solo sitio. Sin obligación."
  });

  // ============ aide.js ============
  LANGUE.ajouterEs({
    "Z": "W", "Q": "A",
    "Se déplacer": "Moverse", "Clavier": "Teclado", "Souris": "Ratón", "Tactile": "Táctil",
    "ou les flèches": "o las flechas", "pour avancer, tourner et reculer.": "para avanzar, girar y retroceder.", "pour courir": "para correr",
    "(garder appuyé) pour s'accroupir et approcher les animaux en douceur": "(mantén pulsado) para agacharte y acercarte a los animales con calma", "change la vue.": "cambia la vista.",
    "pour agir : parler, entrer, observer.": "para actuar: hablar, entrar, observar.", "ouvre le menu. Tu peux changer les touches : Menu, Réglages, « Touches ».": "abre el menú. Puedes cambiar las teclas: Menú, Ajustes, «Teclas».",
    "Glisse la souris pour regarder autour de toi.": "Mueve el ratón para mirar a tu alrededor.",
    "Rond de gauche : marcher. Zone de droite : glisser pour regarder. Gros bouton E : agir.": "Círculo de la izquierda: caminar. Zona de la derecha: desliza para mirar. Botón grande E: actuar.",
    "Observer et photographier": "Observar y fotografiar",
    "Ici, pas de combat. Approche-toi doucement d'une créature et reste calme : la jauge d'observation se remplit.": "Aquí no hay combates. Acércate despacito a una criatura y quédate tranquilo: la barra de observación se va llenando.",
    "observer ·": "observar ·", "photographier ·": "fotografiar ·", "voir l'album.": "ver el álbum.",
    "Chaque note apprend quelque chose de vrai sur l'animal.": "Cada nota te enseña algo verdadero sobre el animal.",
    "Approcher et combattre": "Acercarse y combatir",
    "Approche-toi d'une créature qui se promène, puis appuie sur": "Acércate a una criatura que pasee y pulsa",
    "(ou sur le bouton E).": "(o el botón E).",
    "Tour par tour : choisis une attaque. Chacun son tour.": "Por turnos: elige un ataque. Cada uno su turno.",
    "La barre verte, ce sont les PV. À zéro, la créature est fatiguée.": "La barra verde son los PS. Cuando llega a cero, la criatura está agotada.",
    "Tu peux aussi « Changer » de créature ou « Fuir ».": "También puedes «Cambiar» de criatura o «Huir».",
    "Attaques et éléments": "Ataques y elementos",
    "Chaque élément est fort contre 2 autres (dégâts doublés) et faible contre 2 autres (dégâts réduits).": "Cada elemento es fuerte contra otros 2 (el daño se duplica) y débil contra otros 2 (el daño se reduce).",
    "Attaque": "Ataque", "Fort contre": "Fuerte contra", "Faible contre": "Débil contra",
    "Les autres : dégâts normaux. Le symbole de chaque pastille aide à la reconnaître.": "Los demás: daño normal. El símbolo de cada etiqueta te ayuda a reconocerla.",
    "Capturer": "Capturar",
    "Pendant un combat, touche « Lancer un panier ».": "Durante un combate, toca «Lanzar una cesta».",
    "Plus la créature est fatiguée (barre presque vide), plus c'est facile.": "Cuanto más agotada está la criatura (barra casi vacía), más fácil es.",
    "Un Bon panier et un Très bon panier aident encore plus. On les trouve à la boutique.": "Una Buena cesta y una Muy buena cesta ayudan todavía más. Las encuentras en la tienda.",
    "Ta créature attrapée rejoint ton équipe, ou l'enclos si l'équipe est pleine.": "Tu criatura capturada se une a tu equipo, o al corral si el equipo está lleno.",
    "Soigner et villages": "Curar y pueblos", "Dans un village,": "En un pueblo,",
    "devant le refuge de soins : ton équipe retrouve ses forces.": "delante del refugio de curación: tu equipo recupera las fuerzas.",
    "À la boutique, tu dépenses tes pièces : soins, fruits, paniers.": "En la tienda gastas tus monedas: curas, frutas, cestas.",
    "À la boutique, tu dépenses tes pièces : soins, fruits.": "En la tienda gastas tus monedas: curas, frutas.",
    "Parle aux habitants : ils ont des conseils et parfois un coup de main à demander.": "Habla con los vecinos: tienen consejos y a veces te piden ayuda.",
    "Menu, « Équipe » : donne un fruit ou fais un câlin.": "Menú, «Equipo»: da una fruta o haz un mimo.",
    "Carnet et observations": "Cuaderno y observaciones",
    "ouvre le carnet : toutes les créatures vues ou capturées.": "abre el cuaderno: todas las criaturas vistas o capturadas.",
    "ouvre le carnet : toutes les créatures vues.": "abre el cuaderno: todas las criaturas vistas.",
    "Reste tranquille près d'une créature sauvage : une jauge se remplit et une note vraie sur l'animal s'ajoute à sa fiche.": "Quédate tranquilo cerca de una criatura salvaje: una barra se llena y una nota verdadera sobre el animal se añade a su ficha.",
    "prend une photo,": "hace una foto,", "ouvre l'album.": "abre el álbum.",
    "Missions et défi du jour": "Misiones y reto del día",
    "Menu, « Mission rapide » : une petite mission de quelques minutes. Pas de limite de temps, tu peux abandonner.": "Menú, «Misión rápida»: una misión pequeña de unos minutos. No hay límite de tiempo y puedes dejarla.",
    "« Défi du jour » : une mission plus longue, un nouveau défi chaque jour. Les récompenses : pièces et objets.": "«Reto del día»: una misión más larga, un reto nuevo cada día. Las recompensas: monedas y objetos.",
    "En Balade, les missions de combat ou de capture sont rangées.": "En Paseo, las misiones de combate o de captura se guardan.",
    "Modes Aventure et Balade": "Modos Aventura y Paseo",
    "Combats, captures, dresseurs et défis.": "Combates, capturas, domadores y retos.",
    "Aucun combat. On observe, on photographie, on cueille, on aide les habitants.": "Sin combates. Observas, haces fotos, recoges fruta y ayudas a los vecinos.",
    "Change de mode quand tu veux : Menu, Réglages, « Mode de jeu ». Tu gardes tout.": "Cambia de modo cuando quieras: Menú, Ajustes, «Modo de juego». Lo conservas todo.",
    "Tu es en": "Estás en",
    "Réglages utiles": "Ajustes útiles", "Texte": "Texto", "Qualité": "Calidad", "Son": "Sonido", "Sauvegarde": "Guardado",
    ": normal, grand ou très grand.": ": normal, grande o muy grande.",
    ": « Auto » règle tout seul. Mets « Basse » si le jeu est lent.": ": «Auto» lo ajusta solo. Pon «Baja» si el juego va lento.",
    ": musique et effets séparés.": ": música y efectos por separado.",
    ": montrer ou cacher les boutons à l'écran.": ": mostrar u ocultar los botones de la pantalla.",
    ": le jeu se sauvegarde tout seul. Menu, « Ma partie dans un fichier » pour en garder une copie.": ": el juego se guarda solo. Menú, «Mi partida en un archivo» para guardar una copia.",
    "Choisis un sujet.": "Elige un tema.", "(Tu es en Balade tranquille.)": "(Estás en Paseo tranquilo.)",
    "← Précédent": "← Anterior", "Suivant →": "Siguiente →", "Sommaire": "Índice"
  });
})();
