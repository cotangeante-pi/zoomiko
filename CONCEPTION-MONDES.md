# Conception : les TROIS MONDES de Zoomiko (Codeur 383, étude seulement, aucun fichier du jeu modifié)

Décision du propriétaire (A-FAIRE.md, « TROIS MONDES ») : monde 1 = l'actuel ; monde 2 (îles et volcans) ; monde 3 (montagnes glacées et aurores). Chaque monde a son paysage, ses villages, des sauvages plus forts, ses médailles et son Tournoi. Un bateau mène au monde suivant après le Tournoi, on peut revenir. Gardiens : Rivetin (fin du monde 1), Engrenot (fin du monde 2), Titanor (fin du monde 3, n'évolue plus). But final : capturer Colossium après le monde 3.
Règles : vrais animaux, mignon, rien d'effrayant ni de magique, rien copié, léger (Poki), téléphone, tout texte par tr().

## 0. Ce que j'ai constaté dans le code (chiffres mesurés)

**Comment le monde est construit.** `jeu.js` > `construireTout()` (ligne 280) construit UNE fois, au chargement de la page et AVANT de lire la sauvegarde (`partie = charger()` vient après, ligne 2678) : `construireMonde(scene)` (monde.js) > `initGrottes` > `construireAmbiance` > `construireVillages` > `initTour` > `construireDecor` > `initSaisons` > `initSauvages`. Puis, au premier `commencer()` (avec `partie`) : `initExploration` (exploration.js), que monde-plus.js et monde-trous.js « enveloppent » pour ajouter leur contenu. Rien n'est jamais déchargé : seuls `decor.js`, `ambiance.js`, `saisons.js`, `sauvages.js` ont un `dispose` ; monde.js, villages.js, grottes.js, monde-plus.js, exploration.js n'en ont aucun.

**Tout est codé en dur pour le monde 1 :**
- monde.js (85 Ko) : carte 800 x 800 (`TAILLE = 400`), 12 ZONES (nom, élément, centre, rayon, niveaux, couleurs), 7 VILLAGES (nom, x, z, rayon 40), l'étang, la rivière `RIV`, le pont, la mer (`SEA`, `m_rivage`), le lac gelé et son trou, les chemins `CHEMINS`, le volcan, le relief `m_naturel`. Les aides (bruit, hasard) sont privées dans la fonction. Valeurs de retour exposées : `taille, depart, maison, obstacles, zones, zoneA, hauteurSol, dansLEau, pointsHabitat, maj, majTerrain, niveauEau, niveauMer, eaux, villages, ajouterObstacles...`.
- decor.js (59 Ko) : la végétation est choisie par nom de zone. villages.js (92 Ko) : les 7 villages, `HABITANTS` par nom de village, défis par élément. monde-plus.js + monde-plus-lieux.js (59 + 29 Ko) : `PORTES` (zone -> village), 13 lieux marquants, coffres, dresseurs. monde-trous.js (17 Ko), lieux.js (17 Ko), tour.js (18 Ko, tour des défis dans « village des hauteurs »), grottes.js (26 Ko, 4 grottes), exploration.js (35 Ko : carte 50 x 50 cases de 16 m, brouillard dans `partie.carte`, barque, vélo), sauvages.js (46 Ko : table zone -> créatures lue dans `FICHES[nom].habitat` par des motifs `S_MOTIFS` ; `SUPERGIGA` = rencontre unique de Rivetin, zone « vieille mine », niveau 22, chance 1/12, seulement après `partie.histoire.ligue.gagnee`).
- Les noms de zones et de villages sont aussi écrits dans : regles.js (`ZONES` pour les trophées « Tour du monde »), histoire.js (`ELEMENTS_INSIGNES` = 9 éléments, `LIEUX_INSIGNES`, quêtes `QUETES`, tournoi `ouvrirLigue`), arene-ligue.js (`ORDRE` = 7 villages), fiches.js (98 habitats en texte), balade.js, herbier.js, musee.js, traces.js, saisons.js, journalbord.js, cailloux.js, calendrier.js, orientation.js, compost.js, maree.js (port).
- Taille : le « bloc monde » (monde, decor, villages, monde-plus, monde-plus-lieux, monde-trous, lieux, tour, grottes, exploration, sauvages, fusion) fait environ 510 Ko de source sur 7,4 Mo de scripts du dossier. creatures.js = 390 Ko pour 844 créatures (environ 460 octets chacune) ; les modèles 3D (modeles*.js) environ 1,5 Ko par créature.
- Mémoire (BUGS.md) : tas JS 53 à 87 Mo, environ 1 600 enfants de scène, 650 à 1 900 géométries. Un deuxième monde construit en plus ajouterait de l'ordre de 40 Mo : inacceptable sur un téléphone. **Un seul monde en mémoire à la fois.**

**Sauvegarde.** Une seule clé `nouveau-jeu-sauvegarde-1` (jeu.js `sauver`, `charger`, `completerPartie`). Champs par monde aujourd'hui, à la racine de `partie` : `pos`, `carte`, `objetsRamasses`, `pointsDeVue`, `secrets`, `monde2` (monde-plus : coffres, nids, dresseurs, portes), `lieux`, `grottes`, `arene` (ligue des villages), `tour`, `insignes` (9 éléments), `histoire` (quêtes, rival, `ligue.gagnee`, maison), `supergigaVu`, `fidelite`. Communs : `equipe`, `enclos`, `pieces`, `objets`, `paniers`, `vues`, `capturees`, `collection`, `stats`, `trophees`, `carnetBord`, `look`, `mode`, `album`, `dessins`, `maison`, `herbier`, `journal`.

## 1. Architecture proposée

### 1.1 Principe : UN monde en mémoire, on change de monde en RECHARGEANT la page
Décharger proprement des centaines d'objets Three.js éparpillés dans une douzaine de fichiers (aucun n'a de `dispose`) est le plus gros risque de fuite mémoire et de bug. Solution simple et sûre : **voyager = sauvegarder, écrire le monde voulu, puis `location.reload()`** (le jeu le fait déjà dans sauvegarde-fichier.js et menu.js). Le navigateur libère tout, la mémoire est identique à aujourd'hui, et l'écran de chargement sert d'écran de voyage. Coût : 3 à 8 s de chargement par voyage (acceptable : on y met une belle image de bateau).
Pour que `construireTout()` sache quel monde bâtir AVANT de lire la partie : une petite clé `zoomiko-monde-actif` (« 1 », « 2 » ou « 3 ») dans localStorage, écrite en même temps que `partie.monde`. Si au démarrage `partie.monde` (lu par `charger()`) diffère du monde construit (cas : import de fichier, « Nouvelle partie », sauvegarde copiée), on corrige la clé et on recharge une fois (garde-fou anti-boucle : `sessionStorage`).

### 1.2 La sauvegarde : « bascule » des champs propres à un monde
Idée qui évite de modifier 40 fichiers : **le code continue de lire `partie.carte`, `partie.insignes`, `partie.monde2`... : ces champs contiennent toujours ceux du monde ACTIF.** Au moment du voyage (une seule fonction, atomique, dans un nouveau fichier `mondes.js`) on les range et on met ceux du monde d'arrivée :

```
partie.monde = 1 | 2 | 3                 // absent = 1 (vieilles sauvegardes : rien à faire)
partie.mondes = { 1: {...rangé}, 2: {...}, 3: {...} }   // créé au premier voyage
MONDES.CLES_PAR_MONDE = ["pos","carte","objetsRamasses","pointsDeVue","secrets","monde2","lieux","grottes","arene","tour","insignes","panneauxLus"]
voyager(n): partie.mondes[actif] = copie des CLES de partie ; pour chaque cle : partie[cle] = partie.mondes[n][cle] (ou valeur vide : les modules recréent leurs champs « si absents ») ; partie.monde = n ; sauver() ; écrire la clé locale ; reload.
```
- Vieille sauvegarde : `partie.monde` absent = monde 1, `partie.mondes` absent. Rien n'est migré avant le premier voyage. Un joueur qui ne voyage jamais garde exactement le même fichier qu'avant.
- `histoire` (quêtes du monde 1, rival, maison) reste commun et reste celui du monde 1 : monde 1 conserve ses 9 médailles et sa ligue. Pour les mondes 2 et 3 : un petit module `histoire-mondes.js` (objectifs, Tournoi) qui lit `partie.mondes[n]` (voir 2). `partie.insignes` en monde 2 = les 4 médailles du monde 2 (grâce à la bascule) ; les compteurs globaux (trophées, générique, journal) lisent un total « tous mondes » via une fonction `MONDES.totalMedailles()`.
- Pièges à tester : tout module qui garde en mémoire une copie d'un champ basculé (exploration `x_partie`, monde-plus `D()`) : comme on recharge la page, il n'y en a pas. C'est un 2e avantage du rechargement.
- Commun (jamais basculé) : `equipe, enclos, pieces, objets, paniers, vues, capturees, collection, stats, trophees, carnetBord, look, mode, album, histoire, maison, fidelite, vehicules` (la barque et le vélo suivent le joueur).
- Nouveaux champs : `partie.mondes[n].tournoi = { victoires, gagnee }`, `.gardien = "absent" | "vu" | "capture"`, `.arrive` (bateau découvert), `partie.colossium = { etat: "ferme" | "attend" | "vu" | "capture" }`, `partie.finDuJeu`.

### 1.3 Un « profil de monde » (données) et deux moteurs
- **Monde 1 : on ne touche presque pas à monde.js.** Il reste tel quel (zéro régression). Il est enveloppé par un profil minimal (`MONDES.profils[1]`) qui décrit ses zones/villages pour le reste du jeu (carte, trophées, sauvages).
- **Mondes 2 et 3 : un moteur de terrain commun, dirigé par des données**, nouveau fichier `monde-profil.js` (environ 40 Ko) : `construireMondeProfil(scene, profil)` renvoie EXACTEMENT la même interface que `construireMonde` (taille, depart, zones, villages, hauteurSol, dansLEau, pointsHabitat, maj, majTerrain, niveauEau, ajouterObstacles, obstacles...). Le profil contient : taille (mondes plus petits : 280 à 320 de demi-côté, soit 560 à 640 m ; moins de mémoire que le monde 1), zones (nom, élément, centre, rayon, niveaux, couleurs, décor), villages, relief (liste de reliefs : îles = disques déformés par du bruit, montagnes = cônes ; eau = hauteur sous 0), chemins, ponts, `ciel` (couleurs, soleil, brume, aurore), `meteo`. On copie du monde.js (sans le modifier) les ~150 lignes d'aides (hasard déterministe, bruit, maillage de terrain par morceaux).
- Le reste (decor, villages, sauvages, exploration, monde-plus...) devient « lisible par profil » : chaque fichier cherche ses tables dans `monde.profil` quand il existe, sinon garde ses tables actuelles (monde 1). C'est la seule modification des vieux fichiers, petite et localisée.

## 2. Fichiers à modifier et nouveaux fichiers

**Nouveaux fichiers**
| Fichier | Rôle |
|---|---|
| `mondes.js` (~15 Ko) | `MONDES` : monde actif, `profils`, `voyager(n)`, bascule des champs, clé locale, migration douce, `estFini`, `gardiens`, `totalMedailles()`. Chargé avant `jeu.js`. |
| `monde-profil.js` (~40 Ko) | moteur de terrain et d'eau piloté par un profil (mondes 2 et 3). |
| `monde-2.js`, `monde-3.js` (~12 Ko chacun) | les profils (zones, villages, reliefs, lieux marquants, dresseurs, coffres, grandes quêtes). |
| `decor-mondes.js` (~35 Ko) | végétation et décors des nouveaux biomes (palmiers, lianes, mangrove, coraux d'échouage, cônes de lave, mélèzes, rochers de glace...), en InstancedMesh comme decor.js ; branché par `monde.profil.decor`. |
| `villages-mondes.js` (~35 Ko) | habitants, boutiques, grands défis, textes des villages des mondes 2 et 3, avec les mêmes bâtiments que villages.js (réutilise ses fonctions de bâtiments). |
| `histoire-mondes.js` (~15 Ko) | objectifs de chaque monde (5 à 6 petites quêtes), 4 médailles, Tournoi (4 combats), récompenses, passage au bateau. |
| `bateau.js` (~10 Ko) | le quai, le bateau, la fenêtre « Prendre le bateau », l'écran de voyage. |
| `creatures-mondes.js` ou ajout à `creatures.js` + `modeles-mondes.js` | les nouvelles créatures (voir 4). |
| `langue-en-mondes.js` | traductions anglaises de tout le nouveau texte. |
| `colossium-fin.js` (~12 Ko) | gardiens, rencontre finale, protection de Colossium, générique de fin. |

**Fichiers existants à modifier (petites touches)**
- `jeu.js` : lire `MONDES.actif()` dans `construireTout()` et choisir `construireMonde` ou `construireMondeProfil` ; sauter `initGrottes`/`initTour` si le profil ne les a pas ; après `charger()` comparer `partie.monde` et le monde construit (1.1) ; `completerPartie` : champs `monde`, `mondes`, `colossium` si absents ; migration de la fin (voir 3.4). Aucune autre modification d'ampleur.
- `index.html` : les nouveaux scripts (et vérifier le paquet Poki : `outils/paquet-poki.sh`, les « lots »).
- `exploration.js` : la taille de la carte vient de `monde.taille` (déjà le cas), `X_L`/`X_PX` par profil si le monde est plus petit ; fond de carte et zones colorées lus dans `monde.zones` (déjà) ; barque : `peutAller` doit utiliser `monde.niveauEau` (déjà) ; point d'arrivée de bateau = lieu de la carte.
- `decor.js` : à la fin de `construireDecor`, `if (monde.profil && monde.profil.decor) monde.profil.decor(scene, monde)` puis retour (aucune autre ligne).
- `villages.js` : `construireVillages` : si `monde.profil`, déléguer à `construireVillagesMondes` ; la table `HABITANTS` et le grand défi (autour de la ligne 1319 : `insigne: el`) deviennent extensibles ; refuser la vente de Colossium (3.3).
- `sauvages.js` : `s_construireTable(zones)` : si `monde.profil.sauvages` existe, l'utiliser (zone -> liste de noms + bonus de niveau) au lieu de `S_MOTIFS`/`FICHES.habitat` ; `SUPERGIGA` devient `GARDIENS` par monde (3.2) ; niveaux : `zone.niveaux`.
- `monde-plus.js`, `monde-trous.js`, `lieux.js` : lire leurs listes (lieux marquants, coffres, dresseurs, portes) dans `monde.profil` si présent ; en monde 2 et 3, les `PORTES` s'ouvrent avec les médailles du monde (pas les rangs d'arène).
- `regles.js` : `ZONES` des trophées par monde (« Tour du monde » = les zones du monde ACTIF, un trophée par monde) ; nouveaux trophées : « Voyageur » (monde 2), « Grand voyageur » (monde 3), « Ami des Colossaux » (fin).
- `histoire.js` : seulement l'entrée « Voyager » dans le panneau Objectifs et l'objectif du monde actif via `histoireObjectif`.
- `arene-ligue.js` : en mondes 2 et 3 la ligue d'arène par village est désactivée (hors périmètre) ; `quoi-faire.js` : l'objectif vient du monde actif ; `carnet.js`/`collection.js` : filtre « créatures de ce monde » facultatif.
- `fidelite.js` : la boussole colossale pointe le gardien du monde actif quand son Tournoi est gagné, sinon 500 pièces (voir questions).
- `sauvegarde-fichier.js` : l'import contrôle `partie.monde` (si hors 1 à 3 : 1) et recharge ; un fichier d'un autre monde est accepté.
- `ambiance.js`, `saisons.js`, `maree.js` : paramètres de ciel/brume par profil (aurore en monde 3, pas de neige en monde 2, marée de la mer des îles) ; pas de nouveau comportement.
- `accueil.js` : l'écran titre continue de montrer le décor du monde actif (pas d'autre changement) ; `generique.js` : la fin.
- `langue-en-*.js` : rien d'existant ; tout dans `langue-en-mondes.js`.

## 3. Passage d'un monde à l'autre et fin du jeu

### 3.1 Le bateau
- **Quai** dans le village d'arrivée de chaque monde (le « port »), toujours là. Monde 1 : au village du port (déjà un quai et la barque existent) ; le bateau n'est utilisable qu'après `partie.histoire.ligue.gagnee` (Tournoi du monde 1). Monde 2 : quai du village d'arrivée (vers le monde 3) après le Tournoi 2, et même quai (retour vers 1) toujours ouvert. Monde 3 : retour toujours ouvert.
- Fenêtre « Prendre le bateau » : liste des mondes ouverts (1, 2, 3), le monde actuel grisé, « Les mondes que tu n'as pas ouverts restent fermés, avec un cadenas et la phrase qui dit quoi faire ». On sauve automatiquement, on avertit gentiment si l'équipe est blessée (« Soigne-toi d'abord ? », bouton « Partir quand même »).
- Écran de voyage : le grand écran de chargement existant avec un dessin de bateau, le nom du monde, et UNE phrase d'astuce (tr()). Arrivée : le joueur est posé au quai d'arrivée (`profil.arrivee`), pas à `partie.pos` de l'autre monde. Retour : à la dernière position sauvée de ce monde (`partie.mondes[n].pos`) ; si absente ou invalide, au quai.
- Sécurité : si le voyage est interrompu (onglet fermé) la sauvegarde reste cohérente car la bascule et `partie.monde` s'écrivent dans le même `localStorage.setItem` ; la clé locale n'est qu'un indice, corrigé au démarrage.

### 3.2 Les gardiens et la fin (Colossium)
- `GARDIENS = {1: "Rivetin", 2: "Engrenot", 3: "Titanor"}` (nouveau, dans colossium-fin.js, remplace `SUPERGIGA`). Une rencontre **posée à un endroit fixe** (zone du monde, repère lumineux, flèche sur la carte) et non plus une chance de 1/12 : visible une fois le Tournoi du monde gagné. Niveaux : Rivetin 22 (comme avant), Engrenot 36, Titanor 50.
- Garantie de ne pas la rater : l'état est dans `partie.mondes[n].gardien` ; si le joueur fuit, perd ou s'éloigne, le gardien reste ou revient au même endroit à chaque visite jusqu'à `capture` ; il ne fuit jamais ; pas de mort : si l'équipe tombe, retour au refuge sans pénalité ; chance de capture avec « indulgence » (+8 % de base à chaque panier raté, jusqu'à 90 %) ; un panier « très bon » est offert avant le combat.
- **Fin du monde 3 : Colossium.** Quand `mondes[3].tournoi.gagnee` ET `mondes[3].gardien === "capture"` : `partie.colossium.etat = "attend"` ; scène courte, Colossium apparaît au sommet (monde 3), au niveau 60. Même garanties que ci-dessus : jamais aléatoire, ne fuit pas, reste en place s'il n'est pas capturé, indulgence de capture, paniers offerts (3 paniers « très bon »), retour libre. À la capture : `etat = "capture"`, `finDuJeu = true`, générique (generique.js existe), trophée, et le jeu continue (monde libre, tout reste jouable).
- Titanor n'évolue plus : retirer `evolue_en: "Colossium"` et `niveau_evolution: 50` de la fiche Titanor dans creatures.js ; vérifier jeu.js (ligne 1598), tour.js (ligne 201), evolution.js, arbre/fiches (ne pas afficher une évolution qui n'existe plus) et `arene-equilibre.js` (Colossium garde ses facteurs). La fiche de Colossium garde `evolue_de` retiré ou « (gardien final) ».

### 3.3 Ne jamais perdre Colossium
- Refuser sa vente à l'éleveur (villages.js) et le « confier à la ferme » sans confirmation ; message doux : « Colossium est ton grand ami, il reste avec toi. »
- Pas de suppression en lot ; si `partie.colossium.etat === "capture"` mais qu'aucune créature nommée Colossium n'est dans `equipe` ou `enclos` (bug, import abîmé), un bouton « Retrouver mon Colossium » dans le carnet le redonne (niveau 60). Même filet de secours pour les gardiens capturés.
- Les échanges (villages.js) ne proposent jamais Colossium ni un gardien capturé ; l'enclos le garde.

### 3.4 Vieilles sauvegardes : que deviennent les Colossium déjà obtenus par évolution ?
Solution douce, « on ne retire jamais rien » :
1. Les créatures existantes (Colossium, Titanor, Engrenot, Rivetin) restent telles quelles dans l'équipe et l'enclos. Un Titanor de niveau 50 ou plus qui attendait d'évoluer reste Titanor (pas de blocage, pas de message d'erreur) et on lui dit gentiment dans la fiche : « Titanor est un gardien, il reste comme il est ! ».
2. Migration au chargement (`completerPartie`) : si la partie contient une créature Colossium (équipe, enclos) alors `partie.colossium.etat = "capture"` et `finDuJeu = true` ; de même un gardien présent (Rivetin, Engrenot ou Titanor, ou leur nom dans `capturees`) donne `mondes[n].gardien = "capture"` pour ce monde (monde 1 pour Rivetin/Engrenot/Titanor : le Tournoi du monde 1 gagné + `supergigaVu` suffit pour « vu »).
3. Ce joueur n'a donc rien à refaire ; quand il arrive à la fin du monde 3, Colossium sauvage apparaît quand même (un ami de plus : un deuxième Colossium est autorisé) avec la même scène ; la récompense est le générique et un trophée « Ami des Colossaux ». S'il ne veut pas : bouton « Plus tard ».
4. Aucune donnée n'est supprimée : si on revient d'une version future, tout reste lisible.

## 4. Contenu proposé

Échelle de niveaux (monde 1 : sauvages 2 à 20, Colossal 22, tour 50 étages) : monde 2 sauvages **18 à 36**, grands défis 30 à 38, Tournoi 40 à 44, gardien Engrenot 36 ; monde 3 sauvages **32 à 50**, grands défis 46 à 52, Tournoi 54 à 58, gardien Titanor 50, Colossium 60. À vérifier avec `equipeTour`/`recompenseTour` et `arene-equilibre.js` avant de figer.

### 4.1 Monde 2 : « Les îles Soleil » (îles, mer chaude, volcans)
Un archipel : une grande île centrale et 2 petites îles reliées par ponts de bois ou atteintes en barque (la barque existante devient utile). Mer chaude, lagons, récifs, un grand volcan fumant au fond (comme monde 1 : fumée, sources chaudes, jamais d'éruption effrayante).
**7 zones (élément ; niveaux)** : le lagon (Eau ; 18-24) · la forêt des lianes (Plante ; 20-26) · la mangrove (Eau/Terre ; 22-28) · la plage de sable noir (Terre ; 24-30) · l'île aux oiseaux (Air ; 22-28) · les coulées de lave refroidie (Pierre/Feu ; 28-34) · le grand volcan (Feu ; 30-36).
**6 villages** : Port-Palmier (arrivée du bateau, boutique, soin) · les Pilotis (mangrove ; défi Eau, médaille « Corail ») · le village des Lianes (forêt ; défi Plante, médaille « Liane ») · le village des Sables noirs (défi Terre/Feu, médaille « Cendre ») · le village des Mouettes (île aux oiseaux ; défi Air, médaille « Brise des îles ») · le village du Cratère (pied du volcan ; **Tournoi** de 4 combats).
**4 médailles + Tournoi.** Gardien : Engrenot (au bord du cratère).
**Nouvelles créatures : 10 familles** (2 ou 3 stades, environ 24 créatures), de vrais animaux : Tortillon (tortue marine), Lamantinou (lamantin), Raiette (raie manta), Perroquel (ara), Toucanet (toucan), Fregatin (oiseau frégate), Iguanelle (iguane marin), Crabillon (crabe des cocotiers), Singelet (singe-araignée), Varanelle (petit varan). Noms inventés à vérifier contre creatures.js, renommages.js et NOMS-PROPOSES.md (j'ai vérifié qu'ils ne sont pas déjà pris dans creatures.js).
**Réutilisation :** les familles déjà dans le jeu apparaissent avec leur 2e ou 3e forme à de hauts niveaux (par exemple les familles d'Eau, de Feu, de Plante et d'Air du monde 1 en `stade >= 2`), via la table `profil.sauvages = { zone: { nouveaux: [...], anciens: [...], niv: [a, b] } }` : 6 à 8 nouvelles espèces par zone, 3 à 4 anciennes. Les 3 créatures de départ ne réapparaissent pas.

### 4.2 Monde 3 : « Les Cimes Boréales » (montagnes glacées, aurores)
Un grand massif : fjord d'arrivée, vallées, glacier, lac gelé, sommet. Les aurores sont le vrai phénomène de lumière (rubans verts dans le ciel de nuit, particules solaires : rien de magique). Neige douce, pas de tempête effrayante.
**7 zones** : la vallée des mélèzes (Plante/Glace ; 32-38) · la toundra (Terre/Glace ; 34-40) · le lac gelé des aurores (Glace/Eau ; 36-42) · le glacier bleu (Glace ; 40-46) · les pentes de roche (Pierre/Métal ; 40-46) · les cols venteux (Air ; 42-48) · le sommet des aurores (Électrique/Glace ; 46-50).
**6 villages** : Port-Brume (arrivée, fjord) · le village des Mélèzes (défi Plante/Glace, médaille « Givre ») · le village de la Toundra (défi Terre, médaille « Roche ») · le village du Col (défi Air, médaille « Souffle ») · le village du Lac (défi Électrique/Glace, médaille « Aurore ») · le Refuge du sommet (**Tournoi**).
**Gardien :** Titanor (au pied du sommet). **Colossium :** sur le sommet.
**Nouvelles créatures : 10 familles**, environ 24 créatures : Harfangin (harfang des neiges), Lagopinou (lagopède), Isardin (chamois), Caribinou (caribou), Lynxinou (lynx), Marmotin (marmotte), Condorin (condor), Vigognet (vigogne), Phoquet (phoque), Loupinou (petit loup blanc, très doux).
**Réutilisation :** familles de Glace, Pierre, Métal, Électrique et Air déjà dans le jeu, formes évoluées, comme au 4.1.

### 4.3 Poids estimé
Monde 2 : 12 Ko (profil) + 12 Ko (créatures) + 36 Ko (modèles 3D) + dialogues et traduction 20 Ko + décor et villages partagés ; environ 150 Ko de plus, monde 3 pareil, moteur et fin 90 Ko : **environ 400 à 450 Ko de scripts en plus** (5 à 6 % de plus), sans image ni son. Les modèles de créatures sont déjà en code, donc rien de lourd.

## 5. Découpage en étapes (Codeurs Sonnet, 2 à 4 en parallèle)

Toujours : un Codeur neuf par tâche ; tests via `sh "../jeu éducatifs/outils/un-test-a-la-fois.sh" <commande>` ; jamais rm ; ne pas toucher aux fichiers d'un autre Codeur de la même vague.

**Vague 1 : l'ossature (3 Codeurs en parallèle)**
- [x] **1A (le monde actif et la sauvegarde)** (fait par le Codeur 384, voir BUGS.md) : `mondes.js`, `jeu.js` (construireTout, completerPartie, contrôle après charger), `sauvegarde-fichier.js`, `index.html`. Tests : (1) une vieille sauvegarde (monde absent) se charge identique, `partie.monde` reste absent tant qu'on ne voyage pas ; (2) `voyager(2)` puis retour : tous les champs de `CLES_PAR_MONDE` reviennent à l'identique ; (3) import d'un fichier avec `monde: 2` ; (4) clé locale absente ou fausse : pas de boucle de rechargement ; (5) aucune erreur console ; (6) mémoire stable.
- [x] FAIT (Codeur 385, voir BUGS.md) **1B (le profil de monde et son moteur)** : `monde-profil.js` et un profil d'essai minimal (1 zone, 1 village) ; interface identique à `construireMonde`. Tests : `hauteurSol`, `zoneA`, `dansLEau`, `pointsHabitat` sur 1 000 points ; marche, barque, collision ; mémoire et images par seconde (téléphone simulé 390 x 844) ; aucune erreur.
- [x] FAIT (Codeur 386, voir BUGS.md) **1C (rendre les anciens fichiers lisibles par profil)** : `decor.js`, `sauvages.js` (table par profil), `monde-plus.js`/`monde-trous.js`/`lieux.js` (listes par profil), `regles.js` (ZONES par monde), `exploration.js` (taille). Tests : le monde 1 doit rester **pixel-identique** (comparer captures avant/après à 5 endroits), les tables du monde 1 inchangées (mêmes créatures par zone), trophées inchangés.
Ces trois n'ont aucun fichier en commun ; 1A et 1C touchent des fonctions différentes de jeu.js : 1C ne touche pas jeu.js.

**Vague 2 : voyage et bateau (2 Codeurs)**
- [x] FAIT (Codeur 390, voir BUGS.md) **2A** : `bateau.js` + écran de voyage + quai du monde 1 (au village du port, `villages.js` : une entrée) ; texte et `langue-en-mondes.js`. Tests : voyage 1 -> profil d'essai -> 1 ; arrivée au quai ; bateau fermé tant que le Tournoi n'est pas gagné ; équipe blessée ; téléphone (boutons tactiles).
- [x] FAIT (Codeur 391, voir BUGS.md) **2B** : `histoire-mondes.js` (objectifs, 4 médailles, Tournoi générique piloté par un profil) + `arene`/`villages` : le grand défi donne la médaille du monde actif ; `generique.js`/`regles.js` : totaux tous mondes. Tests : 4 médailles puis Tournoi en monde d'essai ; compteurs du monde 1 intacts ; retour au monde 1 conserve ses 9 médailles.

**Vague 3 : le monde 2 (3 Codeurs, après la vague 2)**
- **3A** : `monde-2.js` (terrain, eau, ponts, chemins, volcan, ciel) + `decor-mondes.js` (biomes tropicaux). **3B** : `villages-mondes.js` (6 villages, habitants, boutiques, défis) + `profil.lieux/coffres/dresseurs`. **3C** : les 10 familles (creatures + modèles + fiches + cris + `langue-en-mondes.js`) et la table `sauvages` du monde 2. Tests : parcours complet du monde 2 (4 médailles, Tournoi), 5 minutes de marche sans fuite (tas JS < 120 Mo, géométries stables), niveaux des sauvages par zone, créatures visibles et mignonnes (galerie.html), traduction anglaise sans texte français, téléphone.
  - [x] FAIT (Codeur 393, voir BUGS.md) **3B, villages et décor du monde 2** : `villages-mondes.js` (style, créatures et habitants des 6 villages ; branchements « si style, sinon comme avant » dans `villages.js`) + `decor-iles.js` (palmiers, fougères, buissons, rochers de lave, coquillages, coraux, pontons, barques). `profil.lieux/coffres/dresseurs` ne sont PAS faits ici.

**Vague 4 : le monde 3 (3 Codeurs, même schéma)** : `monde-3.js` + biomes glacés + aurores ; villages ; 10 familles ; mêmes tests, plus : retour 3 -> 2 -> 1 et la neige/aurore de l'ambiance sans effet sur les autres mondes.

**Vague 5 : la fin (2 Codeurs)**
- [x] FAIT (Codeur 398, voir BUGS.md) **étape 5 : gardiens et fin** dans `colossaux-fin.js` (gardiens fixes, indulgence, Colossium final, protections 3.3, écran de fin, Titanor figé sans toucher à creatures.js) ; `fidelite.js` adapté. Restent : migration fine des vieilles sauvegardes (5B) et test réel du monde 3 (pas encore dans index.html).
- **5A** : `colossium-fin.js` (gardiens fixes, indulgence de capture, Colossium final, protections 3.3, générique) + `creatures.js` (Titanor n'évolue plus) + `jeu.js` (une ligne) + `fidelite.js` + `sauvages.js` (retrait de `SUPERGIGA`). **5B** : migration des vieilles sauvegardes (3.4) et jeu complet de bout en bout. Tests : une sauvegarde avec Colossium déjà évolué (aucune perte, trophée donné) ; sans aucun colossal ; avec Titanor niveau 60 ; perdre, fuir et revenir : le gardien est toujours là ; 20 captures simulées du Colossium avec indulgence (jamais bloqué) ; essayer de vendre Colossium ; « Retrouver mon Colossium » ; fin et reprise du jeu.

**Vague 6 : finition (2 Codeurs)** : équilibre (parcours de niveaux), paquet Poki (poids, lots), traduction, téléphone, tests de régression du monde 1 (toutes les fenêtres, tournoi, tour).

## 6. Risques et comment les éviter
- **Mémoire sur téléphone** : un seul monde chargé (rechargement), mondes 2 et 3 plus petits (600 m), InstancedMesh, brume plus courte, fusion `monde-fusion.js` gardée ; mesurer le tas JS et les appels de dessin dans chaque monde (cible : pas plus que le monde 1 : environ 90 Mo, 450 appels).
- **Poids Poki** : environ 450 Ko de scripts en plus, aucune image ; passer `paquet-poki.sh` à chaque vague ; modèles en code, pas de fichiers lourds ; ne rien télécharger.
- **Traduction anglaise** : tous les textes nouveaux passent par `tr()` ou par le DOM traduit ; un seul fichier `langue-en-mondes.js` (pas de conflit entre Codeurs) ; test final : mode anglais, chercher les textes français restants (noms inventés exceptés).
- **Régressions dans le monde 1** : ne pas refactorer monde.js ; changements des vieux fichiers de la forme « si profil, sinon comme avant » ; comparer captures et statistiques avant/après (vague 1C) ; un test de non-régression (tables de sauvages, zones, villages, 9 médailles, tournoi, tour des défis) rejoué à chaque vague ; vieille sauvegarde d'essai gardée.
- **Sauvegarde** : bascule atomique et testée dans les deux sens ; un seul `setItem` ; ancienne clé conservée (« sauvegarde-avant-nouvelle ») ; limite du `localStorage` (environ 5 Mo) : `partie.mondes` double `carte` et `monde2` (peu) mais pas les photos ; suivre la taille de la sauvegarde.
- **Temps de chargement** : 3 à 8 s par voyage : écran de voyage illustré ; ne pas recharger sans avoir sauvé ; garde-fou anti-boucle.
- **Collisions de fichiers entre Codeurs** : un fichier = un Codeur par vague (tableau du chapitre 5).
- **Équilibre** : le joueur arrive en monde 2 avec une équipe niveau ~35-50 (selon le monde 1) : sauvages 18-36 ne doivent pas être trop faciles ; option « niveau suggéré » sur le quai et bonus de niveau d'équipe adverse selon la moyenne de l'équipe (comme `bonusNiveau`).
- **Règles du jeu** : rien d'effrayant (volcan = fumée et sources chaudes, pas d'éruption ; glace = neige douce) ; chaque nouvelle créature relue (vrai animal, mignon, noms uniques).

## 7. Questions pour le propriétaire (4 au plus)
1. **Rivetin et Engrenot évoluent-ils encore** (Rivetin -> Engrenot au niveau 20, Engrenot -> Titanor au 38), ou chaque Colossal devient-il lui aussi « figé » comme gardien ? Ma proposition : seul Titanor est figé (comme décidé), les autres gardent leur évolution.
2. **La boussole colossale de fidélité** : proposition = elle ne montre qu'un gardien dont le Tournoi du monde est déjà gagné (sinon 500 pièces), pour ne pas sauter les mondes. D'accord ?
3. **Un joueur qui a déjà un Colossium** : accepte-t-on qu'il puisse en capturer un deuxième à la fin (proposition, avec le générique), ou la fin est-elle simplement offerte sans combat ?
4. **Poids et durée** : y a-t-il une limite de poids pour Poki (ma proposition : au plus +0,5 Mo de scripts) et peut-on accepter 3 à 8 secondes d'écran de voyage entre les mondes (rechargement de la page, qui garantit la mémoire légère sur téléphone) ?

## Réponses du propriétaire (18/12) — font foi
1. Rivetin et Engrenot gardent leur évolution (Rivetin → Engrenot → Titanor) ; SEUL Titanor est figé (n'évolue plus en Colossium).
2. Un joueur qui a déjà un Colossium (évolution) garde le sien ET affronte quand même le Colossium final pour le capturer (vrai défi de fin).
3. Boussole colossale (fidélité) : montre seulement un gardien dont le monde est déjà gagné ; sinon 500 pièces.
4. Voyage par rechargement de page (un seul monde en mémoire), écran de voyage de 3 à 8 s : accepté.
