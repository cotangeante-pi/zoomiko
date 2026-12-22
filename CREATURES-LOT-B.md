# Lot B : 50 créatures de plus pour le monde 1 (Codeur 450)

Demande du propriétaire : « 100 nouvelles créatures (pas de Majestueux ni de Colossaux) » ; ceci est le **lot B (50 créatures)**, à la suite du lot A (Codeur 446, 50 créatures, familles 256 à 274). 18 familles (n° 275 à 292), de vrais animaux **pas encore dans le jeu** (ni dans les mondes 1, 2, 3, ni dans le lot A), rangs faible / normale (aucune forte, aucun Majestueux ni Colossal), 14 familles à 3 stades et 4 à 2 stades = 50 créatures.

- Données : `creatures-lot-b.js` (tableau `CREATURES_LOT_B`, ajouté à la FIN de `CREATURES` par `ajouterCreaturesLotB()`, appelée dans index.html et galerie.html juste après `ajouterCreaturesLotA()` : les n° des anciennes créatures ne bougent pas, total 721). Pas de champ `monde` : ce sont des créatures du monde 1.
- Modèles 3D : `modeles-lot-b.js` (formes nouvelles : caracal, chevreuil, bouquetin, girafe, loupArctique, chevalTrait = quadrupède / cheval étendus ; gallinule, cormoran, oiseauAiles = oiseauA étendu ; rainette = grenouilleAncien étendu ; quokka ; bigorneau ; grandes ailes larges pour les oiseaux qui ouvrent les ailes). Poisson-clown = poissonRecif, monarque = chenilleA puis papillonA.
- Textes : `fiches-familles.js` (fiche du carnet de chaque famille, ajout en fin de fichier), `langue-lot-b.js` (EN / ES / PT : apparences, habitats, fiches ; les noms restent tels quels).
- Stats : départ 200 (faible) / 300 (normale), x1,4 au 2e stade, x1,75 au 3e ; évolutions aux niveaux 16 (puis 32). Attaques : seulement des attaques qui existent déjà (geste neutre et soutien du style, petite et grande attaque de l'élément, une attaque de famille déjà existante qui va bien à l'animal).
- Apparition : sauvages.js lit le champ `zones` des créatures du monde 1 (rien à changer dans les tables) ; les formes poule d'eau et cormoran sont « nageur » (sur l'eau), l'albatros et les oiseaux aux ailes déployées « oiseau ».
- Retouches du lot A (modeles-lot-a.js) : voir BUGS.md, section Codeur 450.

| N° | Famille (stades) | Animal | Élément | Rang | Style | Attaque à elle | Zones du monde 1 |
|---|---|---|---|---|---|---|---|
| 275 | Caraflou → Caraflamme → Caralynx | caracal | Feu | normale | rapide et fort | Bond crépitant | dunes, terre volcanique |
| 276 | Bouvrinou → Bouvrelin → Bouvrosé | bouvreuil | Feu | faible | équilibré | Poitrail ardent | forêt, pré |
| 277 | Clownillon → Clownador | poisson-clown | Eau | faible | équilibré | Zigzag de récif | plage |
| 278 | Gallinou → Gallinade | poule d'eau | Eau | faible | équilibré | Plongeon | étang et rivière |
| 279 | Brocarou → Brocarlin → Brocardor | chevreuil | Plante | normale | rapide | Saut de feuille | forêt |
| 280 | Rubinou → Rubinelle → Rubinade | rainette aux yeux rouges | Plante | normale | rapide | Saut de liane | forêt |
| 281 | Bouquetou → Bouquerin → Bouquaroc | bouquetin | Pierre | normale | costaud | Saut de roche | rochers et montagne |
| 282 | Bigornou → Bigornelle → Bigornacle | bigorneau | Pierre | faible | mur | Adhérence de roche | plage |
| 283 | Quokinou → Quokalin → Quokasol | quokka | Terre | faible | endurant | Bajoues pleines | pré, dunes |
| 284 | Faisanou → Faisanelle → Faisandor | faisan | Terre | normale | attaquant | Becquetage de grain | champs de terre, forêt |
| 285 | Ondulou → Ondulette → Ondulor | perruche ondulée | Air | faible | rapide | Acrobatie de branche | pré, hauts plateaux |
| 286 | Monarquet → Monarquelle | papillon monarque | Air | normale | équilibré | Envol groupé | pré |
| 287 | Girafinou → Girafelle → Girafoudre | girafe | Électrique | normale | équilibré | Bondissement | dunes, hauts plateaux |
| 288 | Guépinou → Guépiazur | guêpier d'Europe | Électrique | faible | rapide | Éclat des ailes | dunes, pré |
| 289 | Percherou → Percherelle → Percherond | percheron | Métal | normale | costaud | Charge de buffle | champs de terre, pré |
| 290 | Cormorin → Cormoline → Cormoranor | cormoran | Métal | faible | lent et dur | Bec-lance | plage, étang et rivière |
| 291 | Louvarin → Louvargent → Louvarctic | loup arctique | Glace | normale | rapide et fort | Bond poudreux | neige |
| 292 | Pétrelin → Pétrelune → Pétrelaile | pétrel des neiges | Glace | faible | rapide | Vol en V givré | neige, falaises du vent |

Total : 50 créatures, 18 familles. Éléments : Feu 6, Eau 4, Plante 6, Pierre 6, Terre 6, Air 5, Électrique 5, Métal 6, Glace 6. Rangs : 24 faibles, 26 normales (stades).
Avec le lot A : 100 créatures, 37 familles ; éléments des deux lots réunis : Feu 12, Eau 12, Plante 11, Pierre 11, Terre 11, Air 10, Électrique 11, Métal 11, Glace 11.
