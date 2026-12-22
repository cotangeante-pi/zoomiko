"""Gabarits de phrases par langue (fr = pour vérifier, en, es, pt) et petits textes écrits à la main (Codeur 453).
Tout ce qui existe déjà dans les fichiers de langue du jeu (noms de zones, de villages, d'éléments, de médailles, d'attaques, anecdotes...)
est repris du dictionnaire du jeu ; ici il n'y a que les phrases-modèles et les rares textes qui n'étaient traduits nulle part
(HABITATS.md, ELEMENTS.md, VILLAGES.md)."""

# ------------------------------------------------------------------ créatures (rendues par aide-ia.js : rendreCreature)
CREA = {
    "fr": dict(el1="{n} est de l'élément {e}.", el2="{n} a deux éléments : {a} et {b}.", evo1="{x} évolue en {y} au niveau {l}", fam="Cette famille : ", sep=" ; ",
               noevo="{n} n'évolue pas.", last="{n} n'évolue pas : c'est la dernière forme de sa famille.", vient="{n} vient de {p}.",
               lieu="Tu peux trouver {n} ici : {h}", mange="{n} mange : {g}", anec="À propos de {n} : {a}", app="{n} ressemble à ceci : {p}",
               att="{n} apprend : {l}", attitem="{a} (niveau {l})", stats="Au départ, {n} a {pv} points de vie, {at} en attaque, {df} en défense et {vi} en vitesse.",
               rang1="{n} est un Majestueux, une créature très forte et plus difficile à attraper.",
               rang2="{n} est une créature rare à deux éléments : on la croise rarement.",
               rang3="{n} fait partie des Colossaux : une famille unique, très grande et très forte.", et=" et "),
    "en": dict(el1="{n} is of the {e} element.", el2="{n} has two elements: {a} and {b}.", evo1="{x} evolves into {y} at level {l}", fam="This family: ", sep="; ",
               noevo="{n} does not evolve.", last="{n} does not evolve: it is the last form of its family.", vient="{n} comes from {p}.",
               lieu="You can find {n} here: {h}", mange="{n} eats: {g}", anec="About {n}: {a}", app="{n} looks like this: {p}",
               att="{n} learns: {l}", attitem="{a} (level {l})", stats="At the start, {n} has {pv} hit points, {at} attack, {df} defense and {vi} speed.",
               rang1="{n} is a Majestic, a very strong creature that is harder to catch.",
               rang2="{n} is a rare two-element creature: you rarely meet it.",
               rang3="{n} is one of the Colossals: a unique family, very big and very strong.", et=" and "),
    "es": dict(el1="{n} es del elemento {e}.", el2="{n} tiene dos elementos: {a} y {b}.", evo1="{x} evoluciona a {y} en el nivel {l}", fam="Esta familia: ", sep="; ",
               noevo="{n} no evoluciona.", last="{n} no evoluciona: es la última forma de su familia.", vient="{n} viene de {p}.",
               lieu="Puedes encontrar a {n} aquí: {h}", mange="{n} come: {g}", anec="Sobre {n}: {a}", app="{n} se ve así: {p}",
               att="{n} aprende: {l}", attitem="{a} (nivel {l})", stats="Al principio, {n} tiene {pv} puntos de vida, {at} de ataque, {df} de defensa y {vi} de velocidad.",
               rang1="{n} es un Majestuoso, una criatura muy fuerte y más difícil de atrapar.",
               rang2="{n} es una criatura rara de dos elementos: se ve muy pocas veces.",
               rang3="{n} forma parte de los Colosales: una familia única, muy grande y muy fuerte.", et=" y "),
    "pt": dict(el1="{n} é do elemento {e}.", el2="{n} tem dois elementos: {a} e {b}.", evo1="{x} evolui para {y} no nível {l}", fam="Esta família: ", sep="; ",
               noevo="{n} não evolui.", last="{n} não evolui: é a última forma da sua família.", vient="{n} vem de {p}.",
               lieu="Você pode encontrar {n} aqui: {h}", mange="{n} come: {g}", anec="Sobre {n}: {a}", app="{n} é assim: {p}",
               att="{n} aprende: {l}", attitem="{a} (nível {l})", stats="No começo, {n} tem {pv} pontos de vida, {at} de ataque, {df} de defesa e {vi} de velocidade.",
               rang1="{n} é um Majestoso, uma criatura muito forte e mais difícil de pegar.",
               rang2="{n} é uma criatura rara de dois elementos: é raro encontrá-la.",
               rang3="{n} faz parte dos Colossais: uma família única, muito grande e muito forte.", et=" e "),
}

# ------------------------------------------------------------------ éléments : « pourquoi » (ELEMENTS.md, pas traduit dans le jeu)
POURQUOI = {
    "en": {
        "Feu": "It burns plants and melts metal; water puts it out, earth smothers it.",
        "Eau": "It puts out fire and wears down stone; plants drink it, electricity runs through it.",
        "Plante": "It drinks water and pierces the earth with its roots; fire burns it, frost kills it.",
        "Pierre": "It breaks ice and does not conduct electricity; water wears it down, the pickaxe breaks it.",
        "Terre": "It smothers fire and absorbs lightning; roots pierce it, the wind carries it away.",
        "Air": "The wind carries earth away and makes metal rust; lightning tears it, the cold freezes it.",
        "Électrique": "The current runs through water and the storm strikes the sky; stone insulates it, earth absorbs it.",
        "Métal": "The pickaxe breaks stone and the blade breaks ice; fire melts it, air rusts it.",
        "Glace": "Frost kills plants and freezes the wind; stone and metal break it."},
    "es": {
        "Feu": "Quema las plantas y funde el metal; el agua lo apaga, la tierra lo sofoca.",
        "Eau": "Apaga el fuego y desgasta la piedra; las plantas la beben, la electricidad la atraviesa.",
        "Plante": "Bebe agua y atraviesa la tierra con sus raíces; el fuego la quema, el hielo la mata.",
        "Pierre": "Rompe el hielo y no conduce la corriente; el agua la desgasta, el pico la rompe.",
        "Terre": "Sofoca el fuego y absorbe el rayo; las raíces la atraviesan, el viento se la lleva.",
        "Air": "El viento se lleva la tierra y oxida el metal; el rayo lo desgarra, el frío lo congela.",
        "Électrique": "La corriente atraviesa el agua y la tormenta golpea el cielo; la piedra lo aísla, la tierra lo absorbe.",
        "Métal": "El pico rompe la piedra y la cuchilla rompe el hielo; el fuego lo funde, el aire lo oxida.",
        "Glace": "El hielo mata las plantas y congela el viento; la piedra y el metal lo rompen."},
    "pt": {
        "Feu": "Queima as plantas e derrete o metal; a água o apaga, a terra o sufoca.",
        "Eau": "Apaga o fogo e desgasta a pedra; as plantas a bebem, a eletricidade a atravessa.",
        "Plante": "Bebe água e fura a terra com suas raízes; o fogo a queima, o gelo a mata.",
        "Pierre": "Quebra o gelo e não conduz corrente; a água a desgasta, a picareta a quebra.",
        "Terre": "Sufoca o fogo e absorve o raio; as raízes a furam, o vento a leva embora.",
        "Air": "O vento leva a terra e enferruja o metal; o raio o rasga, o frio o congela.",
        "Électrique": "A corrente atravessa a água e a tempestade atinge o céu; a pedra o isola, a terra o absorve.",
        "Métal": "A picareta quebra a pedra e a lâmina quebra o gelo; o fogo o derrete, o ar o enferruja.",
        "Glace": "O gelo mata as plantas e congela o vento; a pedra e o metal o quebram."},
}

# ------------------------------------------------------------------ zones du monde 1 : (à quoi elle ressemble, où se tiennent les créatures) (HABITATS.md)
ZONES1 = {
    "en": {
        "Le pré": ("grass, flowers, a few trees, tall grass", "in the tall grass, around the flowers"),
        "La forêt": ("big trees close together, ferns, mushrooms, darker undergrowth", "between the trees, in the ferns"),
        "L'étang et la rivière": ("water, reeds, water lilies, sandy banks", "in the water (fish, jellyfish, eels) or on the bank (frogs, beaver, otter)"),
        "La plage": ("sand, waves, rocks, shells", "in the waves and on the sand (crabs, hermit crabs)"),
        "Les rochers et la montagne": ("cliffs, big rocks, scree, short grass", "on the rocks and in the scree"),
        "Les dunes": ("golden sand, dry bushes, burrows", "near the burrows, on the dunes"),
        "Les champs de terre": ("plowed earth, clods, mud, hedges", "in the mud and the clods"),
        "La neige": ("white ground, snowy fir trees, frozen lake, snowfall", "on the snow and at the edge of the frozen lake"),
        "La terre volcanique": ("dark rock, hot reddish ground, smoking hot springs", "around the hot springs"),
        "Les hauts plateaux des orages": ("yellow grass, gray sky, lightning far away (real storms, no magic)", "in the tall grass and under the lone trees"),
        "Les falaises du vent": ("high places, rocks, nests, wind that flattens the grass", "flying above the cliffs, in the nests"),
        "La vieille mine": ("mine entrance, rails, mine carts, shiny veins of ore", "near the veins and the rails")},
    "es": {
        "Le pré": ("hierba, flores, algunos árboles, hierba alta", "en la hierba alta, alrededor de las flores"),
        "La forêt": ("árboles grandes y juntos, helechos, setas, sotobosque más oscuro", "entre los árboles, en los helechos"),
        "L'étang et la rivière": ("agua, juncos, nenúfares, orillas de arena", "en el agua (peces, medusas, anguilas) o en la orilla (ranas, castor, nutria)"),
        "La plage": ("arena, olas, rocas, conchas", "en las olas y sobre la arena (cangrejos, cangrejos ermitaños)"),
        "Les rochers et la montagne": ("acantilados, rocas grandes, pedregal, hierba corta", "sobre las rocas y en el pedregal"),
        "Les dunes": ("arena dorada, arbustos secos, madrigueras", "cerca de las madrigueras, sobre las dunas"),
        "Les champs de terre": ("tierra arada, terrones, barro, setos", "en el barro y los terrones"),
        "La neige": ("suelo blanco, abetos nevados, lago helado, nieva", "sobre la nieve y a la orilla del lago helado"),
        "La terre volcanique": ("roca oscura, suelo caliente y rojizo, aguas termales que humean", "alrededor de las aguas termales"),
        "Les hauts plateaux des orages": ("hierba amarilla, cielo gris, rayos a lo lejos (tormentas de verdad, sin magia)", "en la hierba alta y bajo los árboles solitarios"),
        "Les falaises du vent": ("alturas, rocas, nidos, viento que tumba la hierba", "volando sobre los acantilados, en los nidos"),
        "La vieille mine": ("entrada de mina, raíles, vagonetas, filones de mineral que brillan", "cerca de los filones y de los raíles")},
    "pt": {
        "Le pré": ("grama, flores, algumas árvores, grama alta", "na grama alta, em volta das flores"),
        "La forêt": ("árvores grandes e juntas, samambaias, cogumelos, mata mais escura", "entre as árvores, nas samambaias"),
        "L'étang et la rivière": ("água, juncos, vitórias-régias, margens de areia", "na água (peixes, águas-vivas, enguias) ou na margem (sapos, castor, lontra)"),
        "La plage": ("areia, ondas, pedras, conchas", "nas ondas e na areia (caranguejos, ermitões)"),
        "Les rochers et la montagne": ("penhascos, pedras grandes, pedregulhos, grama baixa", "em cima das pedras e nos pedregulhos"),
        "Les dunes": ("areia dourada, arbustos secos, tocas", "perto das tocas, nas dunas"),
        "Les champs de terre": ("terra arada, torrões, lama, cercas vivas", "na lama e nos torrões"),
        "La neige": ("chão branco, pinheiros cobertos de neve, lago congelado, está nevando", "na neve e na beira do lago congelado"),
        "La terre volcanique": ("rocha escura, chão quente e avermelhado, fontes quentes que soltam fumaça", "em volta das fontes quentes"),
        "Les hauts plateaux des orages": ("grama amarela, céu cinza, relâmpagos ao longe (tempestades de verdade, sem mágica)", "na grama alta e debaixo das árvores isoladas"),
        "Les falaises du vent": ("lugares altos, pedras, ninhos, vento que deita a grama", "voando sobre os penhascos, nos ninhos"),
        "La vieille mine": ("entrada de mina, trilhos, vagonetes, veios de minério que brilham", "perto dos veios e dos trilhos")},
}

# ------------------------------------------------------------------ villages du monde 1 : où ils sont (VILLAGES.md)
VILLAGES1_OU = {
    "en": {"pré": "in the center, around the house", "port": "between the beach and the pond", "carrières": "at the foot of the mountain",
           "dunes": "at the edge of the dunes and the fields", "sapins": "at the entrance of the snow", "forges": "between the volcanic land and the old mine",
           "hauteurs": "between the stormy highlands and the windy cliffs"},
    "es": {"pré": "en el centro, alrededor de la casa", "port": "entre la playa y el estanque", "carrières": "al pie de la montaña",
           "dunes": "al borde de las dunas y de los campos", "sapins": "a la entrada de la nieve", "forges": "entre la tierra volcánica y la vieja mina",
           "hauteurs": "entre las mesetas de las tormentas y los acantilados del viento"},
    "pt": {"pré": "no centro, em volta da casa", "port": "entre a praia e a lago", "carrières": "ao pé da montanha",
           "dunes": "na beira das dunas e dos campos", "sapins": "na entrada da neve", "forges": "entre a terra vulcânica e a velha mina",
           "hauteurs": "entre os planaltos das tempestades e os penhascos do vento"},
}

# ------------------------------------------------------------------ médailles du monde 1 : la fin de la phrase « se gagne au village du X, ... »
MEDREST = {
    "en": {"là où tout commence": "where it all begins", "entre la plage et l'étang": "between the beach and the pond", "au pied de la montagne": "at the foot of the mountain",
           "près des champs": "near the fields", "à l'entrée de la neige": "at the entrance of the snow", "(la forge du feu)": "(the fire forge)", "(la forge du métal)": "(the metal forge)",
           "vers les plateaux des orages": "towards the stormy highlands", "vers les falaises du vent": "towards the windy cliffs"},
    "es": {"là où tout commence": "donde todo empieza", "entre la plage et l'étang": "entre la playa y el estanque", "au pied de la montagne": "al pie de la montaña",
           "près des champs": "cerca de los campos", "à l'entrée de la neige": "a la entrada de la nieve", "(la forge du feu)": "(la forja del fuego)", "(la forge du métal)": "(la forja del metal)",
           "vers les plateaux des orages": "hacia las mesetas de las tormentas", "vers les falaises du vent": "hacia los acantilados del viento"},
    "pt": {"là où tout commence": "onde tudo começa", "entre la plage et l'étang": "entre a praia e a lago", "au pied de la montagne": "ao pé da montanha",
           "près des champs": "perto dos campos", "à l'entrée de la neige": "na entrada da neve", "(la forge du feu)": "(a forja do fogo)", "(la forge du métal)": "(a forja do metal)",
           "vers les plateaux des orages": "em direção aos planaltos das tempestades", "vers les falaises du vent": "em direção aos penhascos do vento"},
}
AU_VILLAGE = {"en": "at the", "es": "en el", "pt": "na"}   # + nom du village traduit (avec article pour es : « el pueblo… »)
