"""Fiches de sujets (éléments, zones, villages, médailles, mondes, gardiens, touches, trophées, échoppe, Tournoi) en en/es/pt.
Les faits (nombres, listes, éléments) sont lus dans les fiches FRANÇAISES (donc vrais) ; les noms viennent du dictionnaire du jeu."""
import re
import gabarits as G

ART = {"en": "the ", "es": "el ", "pt": "a "}
ET = {"en": " and ", "es": " y ", "pt": " e "}
ELEMS = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace"]

S = {
    "en": dict(
        ele_t="The {e} element is strong against {s} (damage ×2) and weak against {w} (damage ×0.5). Against the other elements, damage is normal.",
        ele_fort="{e} is strong against {s}: damage is doubled (×2).", ele_faible="{e} is weak against {w}: damage is halved (×0.5).",
        ele_lieu="{e} creatures mostly live here: {z}.", ele_titre="The {e} element",
        eles_t="There are {n} elements: {l}. Each one is strong against 2 elements (damage ×2) and weak against 2 (damage ×0.5): none is better than the others. An attack of the right element does more damage.",
        eles_titre="The elements",
        zone_t="“{z}” is a zone of world 1. Main element: {el}{ex}. It looks like this: {asp}. Creatures stay {ou}.", zone_ex=", a little {l}",
        zones_t="World 1 has {n} zones: {l}. The farther a zone is from the starting village, the stronger the creatures are.", zones_titre="The zones of world 1",
        vil_t="{v} is a village of world 1, {ou}. Its big challenge: {d} (it gives a medal). You can heal your team for free, buy in the shop, face people and take the big challenge.",
        vil_port=" It is also where you get the boat (fishermen's mission, or 50 coins) and where you take the ship to the other worlds (E key in front of it) once the Tournament is won.",
        vil_d1="{e}", vil_d2="challenges {a} and {b}", vil_dep="(start)",
        vils_t="World 1 has {n} villages: {l}. In a village you can heal your team, buy, battle, swap and take the big challenge.", vils_titre="The villages",
        med_t="The {e} medal is won {l}, by taking the village's big challenge.", med_titre="The {e} medal",
        meds_t="There are 9 medals, one per element: {l}. You win a medal by taking the big challenge of a village (3 to 4 creatures of the village's element). With all 9 medals you can enter the big Tournament.",
        meds_titre="The medals",
        mz_t="{z} is a zone of world {n} ({w}). Main element: {el}{ex}. Creatures there are level {a} to {b}. To go there, take the ship to {q}, then walk; the “Set marker” button puts a marker when you are in this world.",
        mz_ex=", also {l}",
        mv_port="{v} is the port of world {n} ({w}): this is where the ship arrives. You can heal your team, buy in the shop and take the ship back. ",
        mv_tour="{v} is a village of world {n} ({w}): this is where the world's big Tournament takes place (4 battles in a row), after winning the village medals. The guardian {g} stays very close, once the Tournament is won. ",
        mv_vil="{v} is a village of world {n} ({w}). Its big challenge: {e} element (it gives the {m} medal). You can heal your team, buy in the shop, face people and take the big challenge. ",
        mv_fin="You have to take the ship from the port to reach world {n}; the “Set marker” button puts a marker when you are in this world.",
        mm_t="The {m} medal is in world {n} ({w}): you win it at the big challenge: {v} ({e} element).", mm_titre="The {m} medal (world {n})",
        mon_t="World {n}, “{w}”, is open. To go there: {c}, then take the ship at the port (E key in front of it), and choose “{w}”. It has {nz} zones: {zs}. You arrive at the port ({p}). It has {nv} villages with a big challenge ({vs}) and the Tournament: {t}. The guardian is {g}.",
        mon_c2="win the Tournament of world 1", mon_c3="win the Tournament of world 2 (the Sun Islands)", mon_titre="World {n}: {w}",
        mon_g2="Engrenot at the Crater village", mon_g3="Titanor at the Summit Refuge, then Colossium at the summit of the auroras", mon_vs="{v}: {m} medal",
        mondes_t="Zoomiko has 3 worlds, all open: world 1 (the starting world), world 2 “{w2}” and world 3 “{w3}”. You travel from one to another by ship, from the port: the ship is moored near the port village (world 1), at Port-Palmier (world 2) and at Port-Brume (world 3). To go to the Sun Islands you must have won the Tournament of world 1; to go to the Northern Peaks, the Tournament of the Sun Islands. You can go back whenever you like.",
        mondes_titre="The worlds",
        gar_t="{g} is the guardian of world {n}. It stays {l}, at level {lv}. It appears when you have won the Tournament of this world. It cannot be knocked out: it stays at 1 hit point, and that is the moment to throw a basket. Each missed basket raises your chance to catch it. Losing costs nothing: it stays there.",
        gar_titre="The guardian {g}",
        col_t="{g} is the last Colossal of the game: it appears at level {lv}, {l} (world {n}), once the guardian Titanor is caught. The battle is hard but you can win it, and you end up catching it.",
        gars_t="The guardians are Colossals: {l1}, then {g4} at the end of the game. {g1} is {p1} (world 1), {g2} {p2} (world 2), {g3} {p3} (world 3) and {g4} {p4} (world 3). Each guardian appears when you have won the Tournament of its world; to go to worlds 2 and 3, you take the ship at the port. A guardian cannot be knocked out: it stays at 1 hit point, and losing against it costs nothing.",
        gars_titre="The guardians",
        tou_t="The big Tournament opens when you have the 9 medals (“Enter the tournament” button of the Goals panel). There are 4 battles in a row, and your team is healed between each one. You face {l}, then your rival for a last battle between friends. If you win, you get 500 coins and the tournament cup for your house.",
        tou_titre="The big Tournament",
        key_t="{n}: {k} key. You can change this key in the settings.", key_titre="Key: {n}",
        keys_t="The keys: {l}. To move forward, the arrow keys work too. You can change everything in the settings, and on a phone there are on-screen buttons.", keys_titre="The keyboard keys",
        tro_t="The trophy “{n}” is won like this: {d}.", tro_titre="Trophy “{n}”",
        tros_t="Trophies are rewards you win by playing (catching, evolving, winning battles, medals, climbing the tower...). They are all in the trophy room: the ones not won yet are grayed out, with the sentence that tells you what to do. For creatures and the adventure, there are {n}.",
        tros_titre="The trophies",
        shop_t="At the shop, “{n}” costs {p} coins. {d}", shops_t="The shop is in the menu. You buy with coins: baskets, healing berries, a curious compass, scarves for your character and halos for your companion.",
        shops_titre="The shop", shop_coin="coins", at="at the", name_on="the shop"),
    "es": dict(
        ele_t="El elemento {e} es fuerte contra {s} (daño ×2) y débil contra {w} (daño ×0,5). Contra los demás elementos, el daño es normal.",
        ele_fort="{e} es fuerte contra {s}: el daño se duplica (×2).", ele_faible="{e} es débil contra {w}: el daño se reduce a la mitad (×0,5).",
        ele_lieu="Las criaturas de {e} viven sobre todo aquí: {z}.", ele_titre="El elemento {e}",
        eles_t="Hay {n} elementos: {l}. Cada uno es fuerte contra 2 elementos (daño ×2) y débil contra 2 (daño ×0,5): ninguno es mejor que los demás. Un ataque del elemento adecuado hace más daño.",
        eles_titre="Los elementos",
        zone_t="«{z}» es una zona del mundo 1. Elemento principal: {el}{ex}. Se ve así: {asp}. Las criaturas se quedan {ou}.", zone_ex=", un poco de {l}",
        zones_t="El mundo 1 tiene {n} zonas: {l}. Cuanto más lejos está una zona del pueblo de inicio, más fuertes son las criaturas.", zones_titre="Las zonas del mundo 1",
        vil_t="{v} es un pueblo del mundo 1, {ou}. Su gran desafío: {d} (da una medalla). Puedes curar a tu equipo gratis, comprar en la tienda, enfrentarte a la gente y hacer el gran desafío.",
        vil_port=" También es donde consigues la barca (misión de los pescadores, o 50 monedas) y donde tomas el barco hacia los otros mundos (tecla E delante de él) cuando has ganado el Torneo.",
        vil_d1="{e}", vil_d2="desafíos {a} y {b}", vil_dep="(inicio)",
        vils_t="El mundo 1 tiene {n} pueblos: {l}. En un pueblo puedes curar a tu equipo, comprar, combatir, intercambiar y hacer el gran desafío.", vils_titre="Los pueblos",
        med_t="La medalla {e} se gana {l}, haciendo el gran desafío del pueblo.", med_titre="La medalla {e}",
        meds_t="Hay 9 medallas, una por elemento: {l}. Se gana una medalla haciendo el gran desafío de un pueblo (3 o 4 criaturas del elemento del pueblo). Con las 9 medallas puedes entrar en el gran Torneo.",
        meds_titre="Las medallas",
        mz_t="{z} es una zona del mundo {n} ({w}). Elemento principal: {el}{ex}. Las criaturas de allí son de nivel {a} a {b}. Para ir, toma el barco hasta {q} y luego camina; el botón «Marcar» pone una marca cuando estás en este mundo.",
        mz_ex=", y también {l}",
        mv_port="{v} es el puerto del mundo {n} ({w}): aquí llega el barco. Puedes curar a tu equipo, comprar en la tienda y volver a tomar el barco. ",
        mv_tour="{v} es un pueblo del mundo {n} ({w}): aquí se celebra el gran Torneo del mundo (4 combates seguidos), después de ganar las medallas de los pueblos. El guardián {g} está muy cerca, cuando has ganado el Torneo. ",
        mv_vil="{v} es un pueblo del mundo {n} ({w}). Su gran desafío: elemento {e} (da la medalla {m}). Puedes curar a tu equipo, comprar en la tienda, enfrentarte a la gente y hacer el gran desafío. ",
        mv_fin="Hay que tomar el barco del puerto para llegar al mundo {n}; el botón «Marcar» pone una marca cuando estás en este mundo.",
        mm_t="La medalla {m} está en el mundo {n} ({w}): se gana en el gran desafío: {v} (elemento {e}).", mm_titre="La medalla {m} (mundo {n})",
        mon_t="El mundo {n}, «{w}», está abierto. Para ir: {c}, luego tomar el barco en el puerto (tecla E delante de él) y elegir «{w}». Tiene {nz} zonas: {zs}. Llegas al puerto ({p}). Tiene {nv} pueblos con un gran desafío ({vs}) y el Torneo: {t}. El guardián es {g}.",
        mon_c2="haber ganado el Torneo del mundo 1", mon_c3="haber ganado el Torneo del mundo 2 (las islas del Sol)", mon_titre="El mundo {n}: {w}",
        mon_g2="Engrenot en el pueblo del Cráter", mon_g3="Titanor en el Refugio de la cumbre y después Colossium en la cumbre de las auroras", mon_vs="{v}: medalla {m}",
        mondes_t="Zoomiko tiene 3 mundos, todos abiertos: el mundo 1 (el mundo de inicio), el mundo 2 «{w2}» y el mundo 3 «{w3}». Se viaja de uno a otro en barco, desde el puerto: el barco está amarrado cerca del pueblo del puerto (mundo 1), en Port-Palmier (mundo 2) y en Port-Brume (mundo 3). Para ir a las islas del Sol hay que haber ganado el Torneo del mundo 1; para ir a las Cumbres Boreales, el Torneo de las islas del Sol. Puedes volver atrás cuando quieras.",
        mondes_titre="Los mundos",
        gar_t="{g} es el guardián del mundo {n}. Está {l}, en el nivel {lv}. Aparece cuando has ganado el Torneo de este mundo. No se le puede dejar K.O.: se queda con 1 punto de vida, y es el momento de lanzar una cesta. Cada cesta fallada aumenta tu probabilidad de atraparlo. Perder no cuesta nada: se queda ahí.",
        gar_titre="El guardián {g}",
        col_t="{g} es el último Colosal del juego: aparece en el nivel {lv}, {l} (mundo {n}), cuando se ha atrapado al guardián Titanor. El combate es difícil pero se puede ganar, y al final se consigue atraparlo.",
        gars_t="Los guardianes son Colosales: {l1}, y {g4} al final del juego. {g1} está {p1} (mundo 1), {g2} {p2} (mundo 2), {g3} {p3} (mundo 3) y {g4} {p4} (mundo 3). Cada guardián aparece cuando has ganado el Torneo de su mundo; para ir a los mundos 2 y 3 se toma el barco del puerto. Un guardián no se puede dejar K.O.: se queda con 1 punto de vida, y perder contra él no cuesta nada.",
        gars_titre="Los guardianes",
        tou_t="El gran Torneo se abre cuando tienes las 9 medallas (botón «Entrar en el torneo» del panel de Objetivos). Hay 4 combates seguidos y tu equipo se cura entre cada uno. Te enfrentas a {l} y después a tu rival para un último combate entre amigos. Si ganas, recibes 500 monedas y la copa del torneo para tu casa.",
        tou_titre="El gran Torneo",
        key_t="{n}: tecla {k}. Puedes cambiar esta tecla en los ajustes.", key_titre="Tecla: {n}",
        keys_t="Las teclas: {l}. Para avanzar también funcionan las flechas. Puedes cambiarlo todo en los ajustes, y en el móvil hay botones en la pantalla.", keys_titre="Las teclas del teclado",
        tro_t="El trofeo «{n}» se gana así: {d}.", tro_titre="Trofeo «{n}»",
        tros_t="Los trofeos son recompensas que se ganan jugando (atrapar, hacer evolucionar, ganar combates, medallas, subir la torre...). Están todos en la sala de trofeos: los que aún no has ganado salen en gris, con la frase que dice qué hacer. Para las criaturas y la aventura hay {n}.",
        tros_titre="Los trofeos",
        shop_t="En la tienda, «{n}» cuesta {p} monedas. {d}", shops_t="La tienda está en el menú. Se compra con monedas: cestas, bayas curativas, una brújula de curiosos, bufandas para tu personaje y halos para tu compañero.",
        shops_titre="La tienda", shop_coin="monedas", at="en la", name_on="la tienda"),
    "pt": dict(
        ele_t="O elemento {e} é forte contra {s} (dano ×2) e fraco contra {w} (dano ×0,5). Contra os outros elementos, o dano é normal.",
        ele_fort="{e} é forte contra {s}: o dano é dobrado (×2).", ele_faible="{e} é fraco contra {w}: o dano é dividido por dois (×0,5).",
        ele_lieu="As criaturas de {e} vivem principalmente aqui: {z}.", ele_titre="O elemento {e}",
        eles_t="Existem {n} elementos: {l}. Cada um é forte contra 2 elementos (dano ×2) e fraco contra 2 (dano ×0,5): nenhum é melhor que os outros. Um ataque do elemento certo causa mais dano.",
        eles_titre="Os elementos",
        zone_t="“{z}” é uma zona do mundo 1. Elemento principal: {el}{ex}. Ela é assim: {asp}. As criaturas ficam {ou}.", zone_ex=", um pouco de {l}",
        zones_t="O mundo 1 tem {n} zonas: {l}. Quanto mais longe uma zona está da vila inicial, mais fortes são as criaturas.", zones_titre="As zonas do mundo 1",
        vil_t="{v} é uma vila do mundo 1, {ou}. Seu grande desafio: {d} (dá uma medalha). Você pode curar sua equipe de graça, comprar na loja, enfrentar as pessoas e fazer o grande desafio.",
        vil_port=" É também onde você consegue o barco pequeno (missão dos pescadores, ou 50 moedas) e onde pega o navio para os outros mundos (tecla E na frente dele) depois de ganhar o Torneio.",
        vil_d1="{e}", vil_d2="desafios {a} e {b}", vil_dep="(início)",
        vils_t="O mundo 1 tem {n} vilas: {l}. Em uma vila você pode curar sua equipe, comprar, lutar, trocar e fazer o grande desafio.", vils_titre="As vilas",
        med_t="A medalha {e} é ganha {l}, fazendo o grande desafio da vila.", med_titre="A medalha {e}",
        meds_t="Existem 9 medalhas, uma por elemento: {l}. Você ganha uma medalha fazendo o grande desafio de uma vila (3 a 4 criaturas do elemento da vila). Com as 9 medalhas você pode entrar no grande Torneio.",
        meds_titre="As medalhas",
        mz_t="{z} é uma zona do mundo {n} ({w}). Elemento principal: {el}{ex}. As criaturas de lá são de nível {a} a {b}. Para ir, pegue o navio até {q} e depois ande; o botão “Marcar” coloca uma marca quando você está neste mundo.",
        mz_ex=", e também {l}",
        mv_port="{v} é o porto do mundo {n} ({w}): é aqui que o navio chega. Você pode curar sua equipe, comprar na loja e pegar o navio de volta. ",
        mv_tour="{v} é uma vila do mundo {n} ({w}): é aqui que acontece o grande Torneio do mundo (4 lutas seguidas), depois de ganhar as medalhas das vilas. O guardião {g} fica bem perto, depois que você ganha o Torneio. ",
        mv_vil="{v} é uma vila do mundo {n} ({w}). Seu grande desafio: elemento {e} (dá a medalha {m}). Você pode curar sua equipe, comprar na loja, enfrentar as pessoas e fazer o grande desafio. ",
        mv_fin="É preciso pegar o navio do porto para chegar ao mundo {n}; o botão “Marcar” coloca uma marca quando você está neste mundo.",
        mm_t="A medalha {m} está no mundo {n} ({w}): você a ganha no grande desafio: {v} (elemento {e}).", mm_titre="A medalha {m} (mundo {n})",
        mon_t="O mundo {n}, “{w}”, está aberto. Para ir: {c}, depois pegar o navio no porto (tecla E na frente dele) e escolher “{w}”. Ele tem {nz} zonas: {zs}. Você chega ao porto ({p}). Tem {nv} vilas com um grande desafio ({vs}) e o Torneio: {t}. O guardião é {g}.",
        mon_c2="ter vencido o Torneio do mundo 1", mon_c3="ter vencido o Torneio do mundo 2 (as Ilhas do Sol)", mon_titre="O mundo {n}: {w}",
        mon_g2="Engrenot na vila da Cratera", mon_g3="Titanor no Refúgio do topo e depois Colossium no topo das auroras", mon_vs="{v}: medalha {m}",
        mondes_t="Zoomiko tem 3 mundos, todos abertos: o mundo 1 (o mundo inicial), o mundo 2 “{w2}” e o mundo 3 “{w3}”. Você viaja de um para o outro de navio, a partir do porto: o navio fica perto da vila do porto (mundo 1), em Port-Palmier (mundo 2) e em Port-Brume (mundo 3). Para ir às Ilhas do Sol é preciso ter vencido o Torneio do mundo 1; para ir aos Cumes Boreais, o Torneio das Ilhas do Sol. Você pode voltar quando quiser.",
        mondes_titre="Os mundos",
        gar_t="{g} é o guardião do mundo {n}. Ele está {l}, no nível {lv}. Aparece quando você ganhou o Torneio deste mundo. Ele não pode ser nocauteado: fica com 1 ponto de vida, e é a hora de lançar uma cesta. Cada cesta errada aumenta sua chance de pegá-lo. Perder não custa nada: ele continua lá.",
        gar_titre="O guardião {g}",
        col_t="{g} é o último Colossal do jogo: aparece no nível {lv}, {l} (mundo {n}), quando o guardião Titanor é pego. A luta é difícil, mas dá para ganhar, e no fim você consegue pegá-lo.",
        gars_t="Os guardiões são Colossais: {l1}, e depois {g4} no fim do jogo. {g1} fica {p1} (mundo 1), {g2} {p2} (mundo 2), {g3} {p3} (mundo 3) e {g4} {p4} (mundo 3). Cada guardião aparece quando você ganhou o Torneio do seu mundo; para ir aos mundos 2 e 3, pega-se o navio do porto. Um guardião não pode ser nocauteado: fica com 1 ponto de vida, e perder contra ele não custa nada.",
        gars_titre="Os guardiões",
        tou_t="O grande Torneio abre quando você tem as 9 medalhas (botão “Entrar no torneio” do painel de Objetivos). São 4 lutas seguidas, e sua equipe é curada entre cada uma. Você enfrenta {l} e depois seu rival para uma última luta entre amigos. Se ganhar, recebe 500 moedas e a taça do torneio para sua casa.",
        tou_titre="O grande Torneio",
        key_t="{n}: tecla {k}. Você pode mudar essa tecla nas configurações.", key_titre="Tecla: {n}",
        keys_t="As teclas: {l}. Para avançar, as setas também funcionam. Você pode mudar tudo nas configurações, e no celular há botões na tela.", keys_titre="As teclas do teclado",
        tro_t="O troféu “{n}” é ganho assim: {d}.", tro_titre="Troféu “{n}”",
        tros_t="Os troféus são recompensas que você ganha jogando (pegar, fazer evoluir, ganhar lutas, medalhas, subir a torre...). Estão todos na sala de troféus: os que você ainda não ganhou ficam cinza, com a frase que diz o que fazer. Para as criaturas e a aventura, há {n}.",
        tros_titre="Os troféus",
        shop_t="Na loja, “{n}” custa {p} moedas. {d}", shops_t="A loja fica no menu. Você compra com moedas: cestas, frutas de cura, uma bússola dos curiosos, lenços para seu personagem e halos para seu companheiro.",
        shops_titre="A loja", shop_coin="moedas", at="na", name_on="a loja"),
}


def liste(l, lang):
    l = list(l)
    if len(l) <= 1:
        return "".join(l)
    return ", ".join(l[:-1]) + ET[lang] + l[-1]


def bas(s):
    return s[:1].lower() + s[1:] if s else s


def maj(s):
    return s[:1].upper() + s[1:] if s else s
