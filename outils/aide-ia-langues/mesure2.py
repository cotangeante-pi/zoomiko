# Deuxième jeu de mesure : 40 questions NOUVELLES par langue, lancées UNE SEULE fois, sans réglage ensuite.
R = "REFUS"; POLI = ["POLI"]
EN = [
("whats the best way to heal my creatures", "soigner"), ("is there a place to see all my monsters in 3d", "galerie"), ("how many baskets do i start with", "paniers"),
("can my creature wear a hat", "accessoires"), ("what is a guardian", ["gardiens", "colossaux", "gardien-rivetin"]), ("where is the volcanic land", ["zone-la-terre-volcanique"]),
("tell me about the old mine", ["zone-la-vieille-mine"]), ("what is the forge village like", ["village-le-village-des-forges"]), ("how do i get the trophy for a baby creature", ["trophee-premier-bebe"]),
("how much do 12 baskets cost", ["echoppe-paniers12"]), ("what is the P key", ["touche-photo"]), ("how do i win the water medal", ["medaille-eau"]),
("what is the world 3", ["monde-3"]), ("why wont my creature evolve", ["evolution-pas"]), ("how strong is a rare creature", ["rangs-creatures", "rares2", "couleur-rare"]),
("what is the max friendship trophy", ["trophee-meilleure-amie"]), ("can i play with a controller", "tactile"), ("do i need internet to play", ["lancer-jeu", "gratuit"]),
("how do i see my photos", ["photo"]), ("how do i switch creatures during a fight", "changer-creature"), ("what can my creature carry", "objets-tenus"),
("where do the night creatures live", "aide-creatures-nuit"), ("what do i get for winning the tournament", ["gagner-jeu", "tournoi"]), ("is there a way to skip the night", ["dormir", "jour-nuit"]),
("what is Brasidor weak against", ["creature-brasidor"]), ("what does Narvalgel look like", ["creature-narvalgel"]), ("what are the moves of Ondrel", ["creature-ondrel"]),
("how many hp does Pousselin have", ["creature-pousselin"]), ("what is the best creature", R), ("can you tell me the cheat for infinite baskets", ["triche"]),
("i keep losing every fight", "encourager"), ("im so happy i won the tournament", "content"), ("what is the answer to the riddle in the cave", "SEUL"),
("where is the secret door", "SEUL"), ("whats the score of the football game", R), ("how do i bake a cake", R), ("can you speak spanish", R),
("how do i download the game", R), ("who made you", R), ("thx bye", ["POLI"]),
]
ES = [
("cual es la mejor manera de curar a mis criaturas", "soigner"), ("hay algun sitio para ver todos mis monstruos en 3d", "galerie"), ("cuantas cestas tengo al empezar", "paniers"),
("puede mi criatura llevar un sombrero", "accessoires"), ("que es un guardian", ["gardiens", "colossaux", "gardien-rivetin"]), ("donde esta la tierra volcanica", ["zone-la-terre-volcanique"]),
("hablame de la vieja mina", ["zone-la-vieille-mine"]), ("como es el pueblo de las forjas", ["village-le-village-des-forges"]), ("como consigo el trofeo del bebe", ["trophee-premier-bebe"]),
("cuanto cuestan 12 cestas", ["echoppe-paniers12"]), ("para que sirve la tecla P", ["touche-photo"]), ("como gano la medalla de agua", ["medaille-eau"]),
("que es el mundo 3", ["monde-3"]), ("por que mi criatura no evoluciona", ["evolution-pas"]), ("que tan fuerte es una criatura rara", ["rangs-creatures", "rares2", "couleur-rare"]),
("cual es el trofeo de maxima amistad", ["trophee-meilleure-amie"]), ("puedo jugar con un mando", "tactile"), ("necesito internet para jugar", ["lancer-jeu", "gratuit"]),
("como veo mis fotos", ["photo"]), ("como cambio de criatura en plena pelea", "changer-creature"), ("que puede llevar mi criatura", "objets-tenus"),
("donde viven las criaturas de noche", "aide-creatures-nuit"), ("que gano por ganar el torneo", ["gagner-jeu", "tournoi"]), ("se puede saltar la noche", ["dormir", "jour-nuit"]),
("contra que es debil Brasidor", ["creature-brasidor"]), ("como es Narvalgel", ["creature-narvalgel"]), ("cuales son los ataques de Ondrel", ["creature-ondrel"]),
("cuantos ps tiene Pousselin", ["creature-pousselin"]), ("cual es la mejor criatura", R), ("dime el truco de cestas infinitas", ["triche"]),
("siempre pierdo todos los combates", "encourager"), ("estoy super contento gane el torneo", "content"), ("cual es la solucion del acertijo de la cueva", "SEUL"),
("donde esta la puerta secreta", "SEUL"), ("cuanto quedo el partido de futbol", R), ("como hago un pastel", R), ("puedes hablar en ingles", R),
("como descargo el juego", R), ("quien te hizo", R), ("gracias adios", POLI),
]
PT = [
("qual e a melhor forma de curar minhas criaturas", "soigner"), ("tem algum lugar pra ver todos os meus monstros em 3d", "galerie"), ("quantas cestas eu tenho no comeco", "paniers"),
("minha criatura pode usar chapeu", "accessoires"), ("o que e um guardiao", ["gardiens", "colossaux", "gardien-rivetin"]), ("onde fica a terra vulcanica", ["zone-la-terre-volcanique"]),
("fale da velha mina", ["zone-la-vieille-mine"]), ("como e a vila das forjas", ["village-le-village-des-forges"]), ("como consigo o trofeu do filhote", ["trophee-premier-bebe"]),
("quanto custam 12 cestas", ["echoppe-paniers12"]), ("pra que serve a tecla P", ["touche-photo"]), ("como ganho a medalha de agua", ["medaille-eau"]),
("o que e o mundo 3", ["monde-3"]), ("por que minha criatura nao evolui", ["evolution-pas"]), ("quao forte e uma criatura rara", ["rangs-creatures", "rares2", "couleur-rare"]),
("qual e o trofeu de amizade maxima", ["trophee-meilleure-amie"]), ("posso jogar com um controle", "tactile"), ("preciso de internet pra jogar", ["lancer-jeu", "gratuit"]),
("como vejo minhas fotos", ["photo"]), ("como troco de criatura no meio da briga", "changer-creature"), ("o que minha criatura pode carregar", "objets-tenus"),
("onde vivem as criaturas da noite", "aide-creatures-nuit"), ("o que ganho por vencer o torneio", ["gagner-jeu", "tournoi"]), ("da pra pular a noite", ["dormir", "jour-nuit"]),
("contra o que Brasidor e fraco", ["creature-brasidor"]), ("como e o Narvalgel", ["creature-narvalgel"]), ("quais sao os golpes do Ondrel", ["creature-ondrel"]),
("quantos pv o Pousselin tem", ["creature-pousselin"]), ("qual e a melhor criatura", R), ("me diz o truque das cestas infinitas", ["triche"]),
("eu perco todas as lutas sempre", "encourager"), ("estou super feliz ganhei o torneio", "content"), ("qual e a solucao do enigma da caverna", "SEUL"),
("onde fica a porta secreta", "SEUL"), ("quanto ficou o jogo de futebol", R), ("como faco um bolo", R), ("voce fala ingles", R),
("como baixo o jogo", R), ("quem te criou", R), ("valeu tchau", POLI),
]
SETS = {"en": EN, "es": ES, "pt": PT}
