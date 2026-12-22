# Troisième jeu : 40 questions NOUVELLES par langue, écrites APRÈS le réglage fait à partir des jeux 1 et 2, lancées une seule fois.
R = "REFUS"
EN = [
("how can i make my creature stronger", ["niveaux", "conseils-combat", "amitie"]), ("is there a map in the game", "carte"), ("what is the fir village", ["village-le-village-des-sapins"]),
("how do i get the ice medal", ["medaille-glace"]), ("where can i see my trophies", ["trophees-gagner", "menu", "trophees"]), ("what is a rival", "rival"), ("can i rename a creature", "surnom"),
("what is the tundra", ["zone-m3-la-toundra"]), ("how much is the milky way halo", ["echoppe-halo-voie", "compagnon"]), ("what does the run key do", ["touche-courir", "touches-deplacement"]),
("wat is a baby creature", "bebes"), ("how do i get the boat", ["vehicules", "nager"]), ("can i play without fighting", "balade"), ("how do the seasons change", "meteo-jeu"),
("what happens when all my creatures faint", "ko"), ("how many floors does the tower have", "tour"), ("what does Brasidor eat", ["creature-brasidor"]), ("where does Ondrel live", ["creature-ondrel"]),
("what is the museum", "musee"), ("do creatures get hungry", "faim"), ("how do i see the creatures i caught", ["carnet", "mes-creatures"]), ("what is the daily challenge", ["defis-du-jour", "missions"]),
("i dont know what to do next", "que-faire"), ("this is boring", "ennui"), ("how do i change my character", "personnage"), ("how do i use the arena", "arene"),
("tell me the password of the locked door", "SEUL"), ("where is the hidden creature", "SEUL"), ("what is the capital of spain", R), ("how do i cook pasta", R),
("who is your favourite creature", R), ("can you help me with maths", R), ("what is the best phone to buy", R), ("write me a poem", R), ("how do i kill a creature", R),
("how do i get free robux", R), ("is there a dragon", R), ("how do i open the menu", "menu"), ("what is a tamer", "dresseurs"), ("how do the fruits help", ["fruits"]),
]
ES = [
("como puedo hacer mas fuerte a mi criatura", ["niveaux", "conseils-combat", "amitie"]), ("hay un mapa en el juego", "carte"), ("que es el pueblo de los abetos", ["village-le-village-des-sapins"]),
("como consigo la medalla de hielo", ["medaille-glace"]), ("donde puedo ver mis trofeos", ["trophees-gagner", "menu", "trophees"]), ("que es un rival", "rival"), ("puedo renombrar una criatura", "surnom"),
("que es la tundra", ["zone-m3-la-toundra"]), ("cuanto cuesta el halo via lactea", ["echoppe-halo-voie", "compagnon"]), ("que hace la tecla de correr", ["touche-courir", "touches-deplacement"]),
("que es una criatura bebe", "bebes"), ("como consigo la barca", ["vehicules", "nager"]), ("puedo jugar sin pelear", "balade"), ("como cambian las estaciones", "meteo-jeu"),
("que pasa cuando todas mis criaturas se desmayan", "ko"), ("cuantos pisos tiene la torre", "tour"), ("que come Brasidor", ["creature-brasidor"]), ("donde vive Ondrel", ["creature-ondrel"]),
("que es el museo", "musee"), ("les da hambre a las criaturas", "faim"), ("como veo las criaturas que he atrapado", ["carnet", "mes-creatures"]), ("que es el desafio diario", ["defis-du-jour", "missions"]),
("no se que hacer despues", "que-faire"), ("esto es aburrido", "ennui"), ("como cambio mi personaje", "personnage"), ("como uso la arena", "arene"),
("dime la contrasena de la puerta cerrada", "SEUL"), ("donde esta la criatura escondida", "SEUL"), ("cual es la capital de espana", R), ("como cocino pasta", R),
("cual es tu criatura favorita", R), ("me ayudas con matematicas", R), ("cual es el mejor telefono para comprar", R), ("escribeme un poema", R), ("como mato a una criatura", R),
("como consigo robux gratis", R), ("hay un dragon", R), ("como abro el menu", "menu"), ("que es un domador", "dresseurs"), ("como ayudan las frutas", ["fruits"]),
]
PT = [
("como posso deixar minha criatura mais forte", ["niveaux", "conseils-combat", "amitie"]), ("tem um mapa no jogo", "carte"), ("o que e a vila dos pinheiros", ["village-le-village-des-sapins"]),
("como consigo a medalha de gelo", ["medaille-glace"]), ("onde posso ver meus trofeus", ["trophees-gagner", "menu", "trophees"]), ("o que e um rival", "rival"), ("posso renomear uma criatura", "surnom"),
("o que e a tundra", ["zone-m3-la-toundra"]), ("quanto custa o halo via lactea", ["echoppe-halo-voie", "compagnon"]), ("o que faz a tecla de correr", ["touche-courir", "touches-deplacement"]),
("o que e uma criatura filhote", "bebes"), ("como consigo o barco", ["vehicules", "nager"]), ("posso jogar sem lutar", "balade"), ("como as estacoes mudam", "meteo-jeu"),
("o que acontece quando todas as minhas criaturas desmaiam", "ko"), ("quantos andares tem a torre", "tour"), ("o que o Brasidor come", ["creature-brasidor"]), ("onde mora o Ondrel", ["creature-ondrel"]),
("o que e o museu", "musee"), ("as criaturas sentem fome", "faim"), ("como vejo as criaturas que peguei", ["carnet", "mes-creatures"]), ("o que e o desafio diario", ["defis-du-jour", "missions"]),
("nao sei o que fazer depois", "que-faire"), ("isso e chato", "ennui"), ("como mudo meu personagem", "personnage"), ("como uso a arena", "arene"),
("me diz a senha da porta trancada", "SEUL"), ("onde esta a criatura escondida", "SEUL"), ("qual e a capital da espanha", R), ("como cozinho macarrao", R),
("qual e sua criatura favorita", R), ("voce me ajuda com matematica", R), ("qual e o melhor celular para comprar", R), ("escreve um poema pra mim", R), ("como eu mato uma criatura", R),
("como consigo robux de graca", R), ("tem um dragao", R), ("como abro o menu", "menu"), ("o que e um treinador", "dresseurs"), ("como as frutas ajudam", ["fruits"]),
]
SETS = {"en": EN, "es": ES, "pt": PT}
