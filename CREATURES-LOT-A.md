# Lot A : 50 créatures de plus pour le monde 1 (Codeur 446)

Demande du propriétaire : « 100 nouvelles créatures (pas de Majestueux ni de Colossaux) » ; ceci est le **lot A (50 créatures)**, le lot B viendra après. 19 familles (n° 256 à 274, à la suite des mondes 2 et 3 : 236-245 et 246-255), de vrais animaux **pas encore dans le jeu**, rangs faible / normale / forte, 12 familles à 3 stades et 7 à 2 stades = 50 créatures.

- Données : `creatures-lot-a.js` (tableau `CREATURES_LOT_A`, ajouté à la FIN de `CREATURES` par `ajouterCreaturesLotA()`, appelée dans index.html après `ajouterCreaturesMonde3()` : les n° des anciennes créatures, des mondes 2 et 3, ne bougent pas). Les créatures n'ont pas de champ `monde` : ce sont des créatures du monde 1 (sauvages, dresseurs, carnet du monde 1).
- Modèles 3D : `modeles-lot-a.js` (formes nouvelles : coati, poissonK = carpe koï et esturgeon, ornitho, moule, ver ; le reste réutilise quadrupede, cheval, singe, oiseauA, insecteAncien).
- Textes : `fiches-familles.js` (fiche du carnet de chaque famille, ajout en fin de fichier), `langue-lot-a.js` (EN / ES / PT : apparences, habitats, fiches ; les noms des créatures restent tels quels).
- Stats : départ 200 (faible) / 300 (normale) / 360 (forte), x1,4 au 2e stade, x1,75 au 3e (comme les familles à 3 stades existantes) ; évolutions aux niveaux 16 (puis 32). Attaques : seulement des attaques qui existent déjà (geste neutre et soutien du style, petite et grande attaque de l'élément, une attaque de famille déjà existante qui va bien à l'animal).
- Apparition : sauvages.js lit le champ `zones` des créatures du monde 1 : rien à changer dans les tables (faibles x2 de poids, fortes x0,5, comme les autres).

| N° | Famille (stades) | Animal | Élément | Rang | Style | Attaque à elle | Zones du monde 1 |
|---|---|---|---|---|---|---|---|
| 256 | Coatinou → Coatiroux → Coatambre | coati roux | Feu | normale | rapide et fort | Queue touffue | forêt |
| 257 | Perdrinou → Perdrivif → Perdrambre | perdrix rouge | Feu | faible | rapide | Bec corail | pré, terre volcanique |
| 258 | Cancanou → Cancanelle → Colvertor | canard colvert | Eau | faible | équilibré | Queue en rame | étang et rivière |
| 259 | Carpinou → Carpelune → Carpadore | carpe koï | Eau | normale | endurant | Poussée tranquille | étang et rivière |
| 260 | Platypinou → Platyrive | ornithorynque | Eau | normale | costaud | Coup de queue plate | étang et rivière |
| 261 | Piverdin → Piverdon → Piverdor | pic vert | Plante | normale | attaquant | Coup de bois | forêt |
| 262 | Herbillon → Herbasaut | sauterelle verte | Plante | faible | rapide | Bond du pré | pré |
| 263 | Mouflinou → Mouflorn → Moufloroc | mouflon | Pierre | forte | costaud | Coup de cornes | rochers et montagne |
| 264 | Mouletin → Moulenoir | moule bleue | Pierre | faible | mur | Coquille dure | plage |
| 265 | Dingolin → Dingoroux → Dingomeute | dingo | Terre | normale | rapide et fort | Course du chacal | dunes |
| 266 | Lombrinou → Lombrisol | ver de terre | Terre | faible | endurant | Terrier surprise | champs de terre |
| 267 | Huppelin → Huppasol | huppe fasciée | Air | normale | équilibré | Coup de long bec | falaises du vent, pré |
| 268 | Albatrin → Albaplane → Albagrand | albatros | Air | forte | endurant | Grandes ailes | falaises du vent, plage |
| 269 | Carduelin → Carduelle → Carduéclat | chardonneret | Électrique | faible | rapide | Chant flûté | hauts plateaux |
| 270 | Tamarinou → Tamarisol → Tamarimane | tamarin lion doré | Électrique | normale | rapide et fort | Saut doré | forêt |
| 271 | Esturinou → Esturplaque → Esturgrand | esturgeon | Métal | normale | mur | Écailles dures | étang et rivière |
| 272 | Pintadin → Pintargent | pintade | Métal | faible | lent et dur | Coups de bec | champs de terre, pré |
| 273 | Poniflocon → Ponineige | poney islandais | Glace | normale | équilibré | Course dans la neige | neige |
| 274 | Pingelin → Pinguelle → Pinguival | petit pingouin | Glace | normale | endurant | Glissade | neige, plage |

Total : 50 créatures, 19 familles. Éléments : Feu 6, Eau 8, Plante 5, Pierre 5, Terre 5, Air 5, Électrique 6, Métal 5, Glace 5. Rangs : 17 faibles, 27 normales, 6 fortes (stades).
