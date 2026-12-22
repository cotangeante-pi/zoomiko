# Évaluation n°4 de Zoomiko (Noteur 4) — jeu rejoué après les Codeurs 329 à 334

Méthode : Playwright/Chromium headless (rendu logiciel), tout via le verrou un-test-a-la-fois. Scripts et captures : `scratchpad/noteur4/` (n4.py = monde, menu, défis, carnet, combats, moment d'action, fantômes ; a4.py = arène aux 3 tailles avec la VRAIE scène `ARENE.etat().sc` ; g4.py = galerie avec 1 seule créature ; p4.py = paliers de collection et défi fini). Réutilise base.py/base2.py de noteur3. Console : 0 erreur, 0 pageerror dans TOUS les essais (bureau 1000x640, portrait 390x844, paysage 844x390).

## NOTE TOTALE : 87 / 100 (eval-3 : 83, eval-2 : 79, eval-1 : 72 ; +4)

| Axe | eval-1 | eval-2 | eval-3 | eval-4 | Écart |
|---|---|---|---|---|---|
| Plaisir et rythme /20 | 14 | 15 | 15 | 16 | +1 |
| Clarté / prise en main /15 | 10 | 12 | 13 | 14 | +1 |
| Beauté et style 3D /15 | 12 | 12 | 13 | 13 | 0 |
| Arène /15 | 11 | 13 | 14 | 14 | 0 |
| Profondeur /15 | 12 | 12 | 12 | 13 | +1 |
| Stabilité /10 | 7 | 8 | 9 | 9 | 0 |
| Finition /10 | 6 | 7 | 7 | 8 | +1 |

- **Plaisir 16 (+1)** : deux vraies raisons de jouer autrement : les « Défis du jour » (3 petits buts avec barres, pièces, bonus, halos à débloquer) et le « Super coup ! / Paré ! » qui rend les tours actifs. Pas +2 : le moment d'action n'existe que dans le combat d'exploration (ni arène ni duo), l'anneau n'a aucun texte (on le comprend en le voyant, mais seul le conseil unique l'explique), et je n'ai pu le jouer qu'avec un doigt simulé et un rendu à 3 i/s.
- **Clarté 14 (+1)** : le combat en paysage téléphone est enfin lisible (menu 27 % de la hauteur au lieu de 63 %, les deux créatures visibles, conseil sur une ligne). Chartroi entier en portrait. Mais le menu « Plus » compte maintenant 19 entrées, dont 5 qui se ressemblent (voir E3).
- **Beauté 13 (0)** : le paysage gagne beaucoup (Ondrel et Lamelot entiers) ; rien d'autre de neuf. Chartroi en portrait est entier mais petit.
- **Arène 14 (0)** : propre aux 3 tailles : flèche regroupée « ×3 · 44 m » en paysage, aide tactile sur une ligne en bas qui s'efface seule, plus de recouvrement. Le fond de jeu n'a pas changé (3e du relais au repos, aucun moment d'action en arène) : pas de point de plus.
- **Profondeur 13 (+1)** : l'onglet Objectifs donne enfin une raison de chercher (barres, paliers, ⭐ familles). Retenu : le « Prochain objectif » est mal choisi (E2).
- **Stabilité 9 (0)** : `orphelins()` = 0 partout, fuite de géométries d'arène corrigée (346 → 354 sur un match ; le Codeur 333 avait 330 → 631), 0 erreur. Pas de gain : le monde garde ~640 maillages / 220 appels de dessin au bureau.
- **Finition 8 (+1)** : combat paysage, flèches, aide tactile propres. Restent les petits défauts de texte (E4, E5, E6).

## Vérification des chantiers et erreurs d'eval-3

| Point d'eval-3 | Verdict | Preuve |
|---|---|---|
| E1 combat paysage téléphone (menu 63 %) | **Réglé** | 844x390 : menu question + 3 attaques + 3 boutons de y 281 à 384 = 27 % ; avec le conseil (question remplacée) ~33 %. Ondrel et Lamelot entiers, Chartroi entier (n_paysage_combat_Ondrel.png, _Chartroi.png). Seul le « Qualité : basse » (réglage auto de mon rendu lent) se pose sur « Lancer un panier » : artefact du test. |
| E2 flèches d'arène en paysage | **Réglé** | Mesuré sur 6 relevés : 1 à 2 flèches, jamais sous une carte ; regroupement « ×3 · 44 m » vu (a4_jeu1_paysage.png) ; en portrait « ×2 · 21 m » (3 px dépassent à droite : x 393 pour 390 de large, négligeable). Bureau : 3 flèches espacées de 120 px. |
| E3 aide tactile sur le terrain | **Réglé** | Portrait : ligne de 19 px à y 819-838 (tout en bas), paysage : y 367-386 entre joystick et boutons ; visible à 1 s (opacité 1), éteinte à 5,7 s. |
| E4 Chartroi coupé en portrait | **Réglé** | Entier (n_portrait_combat_Chartroi.png), mais petit (~1/5 de la largeur). |
| E5 trois bandeaux empilés | **Réglé (non rejoué en détail)** | 0 bulle visible en combat dans mes 9 combats ; code `arbitrer` (conseils.js) vu dans BUGS ; au démarrage 1 seule bulle à la fois. |
| E6 arène « 4 100 maillages » | **Mesure fausse d'eval-3, corrigée** | Le Codeur 333 a raison : `scene` (monde) = 4 022 à 4 032, non dessinée en arène. `ARENE.etat().sc` = 462 à 469 (choix), 576 à 598 (match), 708 à 759 après 30 s (effets) ; appels de dessin 57 à 80 (jeu), 34 à 137 (choix), triangles 73 000 à 117 000. Sous 1 500 aux 3 tailles. |
| E7 essai de la galerie avec 1 seul nom | **Réglé** | Titanor seul + `[code retiré]` : bouton actif, « 2 créatures seront tirées au hasard pour compléter. », arène lancée en 24 s, match entré en phase jeu à 41 s, 0 erreur (g4_arene.png). |
| E8 3 Majestueux à 75 % / E9 Nimbulon, Taupegéant | Pas revérifié | Limite : pas de simulation cette fois. |
| E10 dialogue d'histoire en combat | Pas reproduit | 9 combats lancés au vrai flux (fonction du jeu), aucun dialogue. |
| Pas de fantômes | **Confirmé** | `FUSION_MONDE.orphelins()` = `{groupesHorsScene:0, doublesSansGroupe:0}` après chacun des 9 combats (3 par taille d'écran : Ondrel, Chartroi, Tisonnet). |
| Chantier 2 « Défis du jour » | **Fait, testé** | voir plus bas |
| Chantier 3 « moment d'action » | **Fait, testé en partie** | voir plus bas |
| Chantier 4 « Profondeur lisible » | **Moitié** | Objectifs de collection faits ; l'écran « Pourquoi j'ai gagné » n'existe pas. |
| Chantier 5 « 3e du relais joue » | **Pas fait** | Toujours au repos. |
| Chantier 8 équilibrage | **Pas fait**, non retesté. |

## Les nouveautés jugées

**Défis du jour** (defis-du-jour.js) : fenêtre claire aux 3 tailles : titre, « Sans aucune obligation : reviens quand tu veux », 3 lignes avec étoile, barre, « 0 / 2 », « +25 pièces », deux bandeaux jaunes (bonus, série), 8 pastilles « ? » de halos à débloquer, bouton « Le grand défi du jour ». Un enfant comprend tout de suite. Les « ? » donnent envie (collection à compléter). Point ● sur « Plus ▼ ». Défi fini vérifié : bandeau « ✔ Défi réussi ! Découvre 2 nouvelles créatures dans le carnet. +30 pièces. » et pièces créditées (150 → 200 avec le palier de zone). Tirage identique toute la journée. Récompenses : 25 à 70 pièces par défi + 50 de bonus = environ 150 à 250 par jour ; les pièces n'achètent presque rien (vélo 30, barque 50, jeu.js:971-973), donc ni trop généreux ni trop chiche : plutôt **sans enjeu** (on se retrouve vite plein de pièces). Le vrai moteur est le halo (7 couleurs) : bien.
- Défaut : le défi photo dit « (touche P, tout près d'elles) » (defis-du-jour.js:66) alors que sur téléphone il n'y a pas de touche P (le bouton rond « P photo » existe en tactile) et que les touches se changent (le jeu a TOUCHES.texte pour ça). Petite.
- Défaut : 1er jour, un joueur neuf peut recevoir « Découvre 2 créatures » ou « Prends 2 photos » : faisables. « Attrape une créature de type Plante » au tout début : faisable aussi. Pas de défi impossible vu.

**Objectifs de collection** (collection.js, onglet « Objectifs ») : propre : barres par zone, 4 paliers (+20, +30 et 2 paniers, +100 et 3 paniers, +60 et 3 paniers pour 50 % attrapées), éléments, familles ⭐. Pastilles vertes « ✓ » une fois atteintes. Paliers testés : 14 créatures vues dans « Le pré » = palier « vues 25 % » vert et +20 pièces. Mais :
- le **« Prochain objectif » est presque toujours une famille** (E2) ;
- la liste (9 zones x 4 pastilles + éléments) est longue et plate : en portrait la page fait plus de 3 écrans (p4_obj_portrait.png) ; texte seul, pas d'icône ;
- « vues 100 % : +100 pièces » pour 55 créatures, « attrapées 50 % : +60 » pour 28 captures : **chiche** par rapport aux défis du jour (35 pièces pour une capture) : l'effort d'un palier de zone est 10 fois plus grand que celui d'un défi du jour pour la même somme.

**Moments d'action** (moments-action.js) : l'anneau pointillé qui se resserre + gros « ! » bleu sur Ondrel quand l'ennemi attaque est visible et rond (n_bureau_moment.png, n_paysage_moment.png, n_portrait). Au bureau `MOMENTS.etat()` = `{genre:"parade", T:800, D:200}` pendant l'attaque adverse. Lisible, pas effrayant, pénalité nulle : bon design pour 8-12 ans. Limites vues : aucun texte « Touche maintenant ! » dans l'anneau (le conseil n'apparaît qu'une fois au 2e tour) ; pendant la parade, les boutons d'attaque sont grisés (c'est normal) mais l'enfant peut croire qu'il doit attendre sans rien faire ; l'anneau du **coup** n'a pas été filmé (parade seulement). Le réglage « Moments d'action en combat » existe dans Réglages (vérifié dans le code de menu.js, non cliqué).

## ERREURS

### Bloquante
Aucune.

### Grave
Aucune.

### Moyenne
**E1. Les moments d'action n'existent pas en arène, ni dans le duo 2 contre 2.** Le joueur qui apprend « Super coup ! / Paré ! » dans le combat d'exploration retrouve en arène un combat sans aucun équivalent ; l'idée « taper au bon moment » ne se généralise pas. Pour un enfant, le jeu a deux « langages » de combat qui ne se parlent pas. Code : jeu.js `attaquer()` (~l.1349-1400) seul appelle MOMENTS ; `attaquerDuo` non.

**E2. Le « Prochain objectif » du carnet propose presque toujours une famille loin du joueur.** Capture d'un joueur neuf (n_bureau_objectifs.png) : « Famille Tisonnet au complet 1/3 : il te manque une forme (La terre volcanique) » : zone du bout du monde, encore fermée au début. Même après 16 créatures vues dans le pré (p4_obj_portrait.png), c'est la même famille qui reste en tête, car la règle de tri (collection.js `col_prochain`, ~l.110) classe sur « le plus petit reste » (2 pour une famille, 12 à 14 pour un palier de zone). L'enfant lit un objectif qu'il ne peut pas atteindre aujourd'hui : l'encart censé guider décourage. Il faut préférer un palier de la zone où l'on se trouve et ignorer les familles dont une forme est dans une zone encore fermée.

**E3. Le menu « Plus » est devenu un fourre-tout de 19 entrées dont 5 se ressemblent.** Liste vue : « Objectifs », « Mission rapide », « Défis du jour », « Grand défi du jour », « Journal », « Journal de bord », plus l'onglet « Objectifs » du carnet. Un enfant ne sait pas lequel ouvrir pour « ce que je dois faire » (menu.js:409). Les deux « Objectifs » (missions et collection) portent le même nom pour deux choses différentes.

### Petite
- **E4. Le défi photo dit « touche P »** (defis-du-jour.js:66), faux sur téléphone et si les touches sont changées.
- **E5. Un seul message à la fois** : le bandeau « ✔ Défi réussi ! +30 pièces » et le message de palier de collection arrivent presque en même temps (1,8 s de décalage) ; le deuxième remplace le premier. En test j'ai vu le défi, pas le palier (pièces pourtant créditées). Un enfant peut manquer une récompense.
- **E6. Écran « Objectifs » très long et uniforme** (4 pastilles x 9 zones en texte, aucune icône) : en portrait, 3 écrans de défilement.
- **E7. Anneau du moment d'action sans mot** : pas de « Touche ! » dans l'anneau.
- **E8. Chartroi en portrait entier mais petit** (~70 px de large dans 390).
- **E9. Aucun écran « pourquoi j'ai gagné »** (chantier 4 d'eval-3 pas terminé).
- **E10. Le 3e du relais n'entre toujours pas en jeu** (chantier 5 d'eval-3).
- Récompense « grandir » des défis compte aussi une créature neuve qui monte d'un niveau (limite déjà notée par le Codeur 331).

## 8 CHANTIERS (du plus rentable au moins)

1. **Réparer le « Prochain objectif »** (E2) : préférer les paliers de la zone actuelle ; ignorer les familles dont une forme est dans une zone fermée ; afficher une petite icône de zone. Peu de code, +1 (profondeur, clarté).
2. **Un seul « Quoi faire ? »** (E3) : regrouper Objectifs, Mission rapide, Défis du jour, Grand défi du jour dans une seule fenêtre à 3 onglets (Aujourd'hui, Collection, Missions) ; garder « Plus » à ~10 entrées. +1,5 (clarté, finition).
3. **Moments d'action en arène** (E1) : « Super ! » = touche au bon moment pendant l'attaque chargée (petit anneau sur le bouton SUPER) ou esquive parfaite (Esquive juste avant un coup = bonus). +1,5 (plaisir, arène).
4. **Écran « Pourquoi j'ai gagné »** en fin de combat/arène : élément efficace, super utilisé, super coups réussis, parades. Peu de code, utilise des compteurs. +1 (profondeur, clarté).
5. **Le 3e du relais joue** : entrée en renfort quand un coéquipier tombe, ou vrai 3 contre 3 à haut niveau. +1 (arène).
6. **Messages en file** (E5) : file d'attente de messages courts (récompense défi, palier, capture) au lieu d'un remplacement ; +0,5 (finition).
7. **Rendre les récompenses de collection plus généreuses et plus visibles** : milestone « vues 100 % » à +200 et une chose cosmétique (halo spécial « Explorateur », pas seulement des pièces) ; lien avec les halos des défis. +0,5 (plaisir, profondeur).
8. **Moments d'action : mot et son** (E7) : mot « Maintenant ! » dans l'anneau au moment juste, petit « ting » et étincelles sur un coup réussi, option « aide » qui allonge la fenêtre pour les plus jeunes. +0,5 (plaisir, finition).

## Limites de cette évaluation
Rendu logiciel (3 à 10 i/s) : fluidité non notée, et le minutage du « Super coup ! » n'a pas été joué en vrai (le Codeur 334 a mesuré à rendu coupé : x1,26 et x0,59). Anneau du coup non filmé, seulement la parade. Message « Palier atteint » non vu à l'écran (pièces créditées). Cases de réglage « Moments d'action » non cliquées. Équilibrage des Majestueux, « Fuir » après un coup reçu, invite à 5-10 m et chargement non revérifiés. Combats lancés par `lancerCombatSauvage` (boutons réels), pas par la rencontre en marchant. Galerie avec 1 nom : essai en arène jusqu'à la phase « jeu », pas de match complet. Match d'arène : ~35 s de bot par taille.
