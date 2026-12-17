# Évaluation n°8 de Zoomiko (Noteur 8) — jeu rejoué après les Codeurs 353 à 360

Méthode : Playwright/Chromium headless (rendu logiciel SwiftShader, 3 à 10 i/s), tout via le verrou un-test-a-la-fois (un seul test à la fois, 90 s de pause entre deux de mes lancements, verrou jamais supprimé ; d'autres Codeurs testaient en même temps, certains de mes lancements ont attendu 10 à 20 min leur tour). Scripts et captures : `scratchpad/n8/` (s7.py = échoppe, menu « Plus », « Quoi faire ? » ; sg2.py = Titanor / Colossium / trio ; s6b.py = 49 Majestueux ; e8.py et e9.py = effets de super après matchs enchaînés ; t8.py = bouton SUPER tactile + échoppe + village ; m6.py = bulle « moments faciles » ; c7.py = 3 matchs d'arène joués par un bot, Rejouer x2 ; test de collisions avec `--mode fus --json` puis `--mode sans --json`). Formats : bureau 1000x640, portrait 390x844, paysage 844x390. **Console : 0 erreur, 0 pageerror dans les 20 lancements.** `FUSION_MONDE.orphelins()` = `{groupesHorsScene:0, doublesSansGroupe:0}` à chaque contrôle (après chaque match, après le village, après le test de collisions). Aucune créature fantôme.

## NOTE TOTALE : 95 / 100 (eval-7 : 93, eval-6 : 91, eval-5 : 90 ; +2)

| Axe | eval-6 | eval-7 | eval-8 | Écart |
|---|---|---|---|---|
| Plaisir et rythme /20 | 18 | 18 | 18 | 0 |
| Clarté / prise en main /15 | 15 | 15 | 15 | 0 |
| Beauté et style 3D /15 | 13 | 13 | 13 | 0 |
| Arène /15 | 14 | 15 | 15 | 0 |
| Profondeur /15 | 15 | 15 | 15 | 0 |
| Stabilité /10 | 9 | 9 | 10 | +1 |
| Finition /10 | 7 | 8 | 9 | +1 |

- **Plaisir 18 (0)** : bouton SUPER plus doux, mesuré : « SUPER » grisé, puis « Prête ! » / « Maintenant ! » en alternance lente (portrait 84x84 et paysage 78x78, au premier plan, aucun chevauchement avec Attaque / Esquive). Bulle « moments plus faciles » maintenant avec trois boutons Oui / Plus tard / Non (84x44 et 104x44), bien placée aux deux formats tactiles. Le Colossium n'écrase plus tout le monde (65 %). Je ne monte pas l'axe : le geste au vrai doigt reste à confirmer sur appareil, et le village n'a toujours pas de petite récompense « surprise » qui donne envie de continuer à explorer (voir idées, chantiers 6 et 7).
- **Clarté 15 (0)** : menu « Plus » passé de 16 à 13 boutons, échoppe en tête, page « Photos et amis » claire. Mais en paysage la liste de « Pause » ne montre que 5 boutons sur 13 sans aucune flèche pour dire qu'on peut défiler (M1) : au plafond de l'axe, pas de gain.
- **Beauté 13 (0)** : le village à 148-166 mille triangles garde le même aspect (captures comparées : arbres, sol, mer, fumée identiques de près). Les icônes d'écharpe sont maintenant colorées (rouge, bleu ciel, jaune), très lisibles. Arène : très joli en bureau et portrait. Je n'ai pas vu d'écharpe 3D nette et les effets de super restent discrets sur capture lente. Pas de point gagné ici.
- **Arène 15 (0)** : équilibre revenu dans les cibles (voir plus bas). Fin d'arène : Rejouer / Retour / vidéo au premier plan aux 3 formats (`sur-top=true`). Effets de super toujours visibles après plusieurs matchs (vérification demandée, voir plus bas).
- **Profondeur 15 (0)** : 14 articles d'échoppe, achats tous justes (5 paniers 2000 -> 1910, 12 paniers -> 1710, 3 baies -> 1560 avec `objetsTenus`, boussole -> 1520, « Ta boussole marche encore. », 3 écharpes 120/120/180, 3 halos achetés, « Il te manque 200 pièces. » pour les trop chers).
- **Stabilité 10 (+1)** : 0 erreur, 0 fantôme ; test de collisions « TOUT PASSE » avec écart 0,00 m partout (M2 d'eval-7 réglé) ; fuite de géométries réglée (voir plus bas) ; 3 matchs enchaînés aux 3 formats sans problème.
- **Finition 9 (+1)** : échoppe en paysage réglée (liste défilante + indice « ▾ encore plus bas ▾ », pied « Fermer » fixe), icônes d'écharpe colorées, indice de défilement dans « Quoi faire ? ». Il reste le menu « Pause » en paysage sans indice (M1) et quelques petits points.

## Ce qui est vérifié et réglé depuis eval-7

| Point | Verdict | Preuve |
|---|---|---|
| M1 Colossium trop facile | **Réglé** | Colossium seul : 130/200 = **65 %** (109 s) (eval-7 : 82 %). Cible 63 % tenue. |
| M2 test de collisions instable | **Réglé** | `--mode fus` puis `--mode sans` : « RESULTAT : TOUT PASSE » ; obstacles 3003 / 24266,07 identiques ; trajets nord [0 ; -1,2], sud [0 ; 13,3], est [105,4 ; -0,3], ouest, bord-est : écart 0,00 ; 7 zones fermées identiques ; maillages 474 (avec fusion) / 6800 (sans), appels 196 / 324. |
| M3 échoppe paysage | **Réglé** (un faux positif) | Boîte en colonne : tête, 4 onglets, `.ec-zone` / `.ec-liste` qui défile, pied « Fermer » hors zone. Paysage Utile : liste 345 px pour une zone de 217 px, indice affiché (capture `e_paysage_ech_Utile.png`). Mon script voit « 40 pièces / Fermer » qui se recouvrent de 83x33 px : c'est le bouton qui défile et est coupé par la zone, pas un vrai recouvrement. |
| P1 menu « Plus » long | **Réglé** (sauf paysage, M1) | « Plus » déplié = 13 boutons (avant 16). « 🛒 Échoppe » est la 1re entrée, « Photos et amis » regroupe Viseur / Album / Échanger / Combat à deux. Les 4 portrait / bureau tiennent dans l'écran. |
| P2 icônes d'écharpe | **Réglé** | Rouge, bleu ciel et jaune bien distincts (capture `e_portrait_ech_Habits.png`). |
| P3 fuite de géométries | **Réglé** | `renderer.info.memory.geometries` fin de chaque match : bureau 282 / 308 / 300 ; portrait 208 / 222 / 220 ; paysage 299 / 320 / 309 (eval-7 : 297 -> 312 -> 329, hausse continue). Bruit de ±15, plus de dérive. Programmes stables (44-45). |
| Effets des supers après plusieurs matchs (matériaux libérés) | **OK** | e9.py bureau : super lancée au match 1 : triangles de base 106 800, pic 110 200, 246 appels ; super lancée au match 3 (après 2 matchs complets + Rejouer) : base 76 400, pic 88 000 (+11 600), 108 appels. Les captures `e9_bureau_m1_1.png` et `e9_bureau_m3_1.png` montrent bien le texte « Gerbe de braises », les zones translucides de l'attaque et l'anneau « Maintenant ! ». three.js recrée tout seul un matériau libéré qu'on réutilise. Pas de super disparue. |
| Village allégé | **Partiel** | Au départ : bureau 217 appels / 161 900 triangles (eval-7 : 226 / 196 000), portrait 160 / 147 700 (168 / 184 000), paysage 223 / 165 600 (238 / 209 000). Village monde fini (portrait) 163 / 154 500, (paysage) 229 / 174 500. Objectif « sous 150 000 » tenu seulement en portrait, « 200 appels » pas tenu au bureau ni en paysage (P3). |
| Moments faciles + Super parfaite | **OK** | Portrait : bulle y 312-558 au-dessus de la barre (566) ; paysage : y 188-273, barre 281 ; « Oui » met `momentsFaciles` = vrai, `FENETRE` = 0,96, bulle fermée ; séquence « Prêt… / Maintenant ! / (rien) ». Match d'arène : 2 à 14 « Super parfaites » comptées par le bot. |
| Bouton SUPER plus doux | **OK** | « Prête ! » / « Maintenant ! » alternent plus lentement, pas de clignotement vu sur 40 relevés toutes les 250 ms. |

## Équilibre mesuré (`?arene_sim=1`, `ARENE.simuler`)

- **Titanor seul** : 115/200 = **58 %** (113 s) : juste au-dessus de la cible 50-57 % (eval-7 : 51 %). Bruit ±7 points : plausible, à surveiller (P5).
- **Colossium seul** : 130/200 = **65 %** (109 s) : tenu (cible ≈ 63 %).
- **Trio Titanor + Colossium + Solgriffe** : 136/178 = **76 %** (107 s) : tenu (cible 75-81 %).
- **49 Majestueux seuls (niveau 50) contre 3 relais** : **160/294 = 54 %**, **130 s** : tenu (cible 50-55 % / 130-140 s). Formes à 6/6 : Solgriffe, Nimbulon, Banquisor ; à 1/6 : Granitaure, Brisaile, Nuagelet, Zigzinou, Givrelune, Givralune ; aucune à 0/6. Avec 6 matchs par forme, c'est ±17 points : compatible avec le bruit ; Granitaure et Givralune apparaissent aussi chez le Codeur 353 comme bas (3/12 pour Givrelune), à vérifier à 30 matchs.
- Matchs du bot (3 contre 3) : 9 victoires en 76 à 148 s, aucun problème de fin d'arène.

## Mesures d'interface (3 formats)

- Échoppe : bureau 560x618, portrait 374x816, paysage 560x374 ; en bureau et portrait tout tient sans défilement ; en paysage Utile et Halos défilent avec indice ; aucun vrai chevauchement.
- « Quoi faire ? » : paysage 371 px de contenu dans 226 px, indice affiché ; « Fermer » dans l'écran à chaque format.
- Menu « Pause » paysage : 13 boutons sur 730 px dans 390 px d'écran, aucun indice de défilement (M1, capture `e_paysage_plus.png`).
- Triangles et appels de dessin : voir tableau plus haut ; arène 58 à 92 appels pour 68 000 à 79 000 triangles, mais 4 270 maillages dans la scène (beaucoup d'effets cachés en réserve, P4).

## ERREURS

### Bloquante
Aucune.

### Grave
Aucune.

### Moyenne

**M1. Menu « Pause » en paysage : seuls 5 boutons sur 13 sont visibles et rien n'indique qu'on peut défiler.** Mesuré 844x390 : boutons Reprendre, Équipe, Carnet, Carte, « Quoi faire ? » visibles ; « Plus ▼ » et l'échoppe (y 471-524 une fois « Plus » ouvert) sont hors écran (capture `e_paysage_plus.png`, la liste est coupée en bas au milieu d'un bouton). Fichier : `menu.js` (construction de la liste, autour de la ligne 425) ; le même motif d'indice « ▾ encore plus bas ▾ » existe déjà dans `echoppe.js` (`.ec-zone`) et `quoi-faire.js` (`.qf-zone`). Pour un enfant sur téléphone couché : il ne trouve ni « Plus » ni l'échoppe, donc ne dépense jamais ses pièces. Correction : mettre la liste du menu dans une zone qui défile avec le même indice et un pied « Reprendre » toujours visible ; en paysage, mettre les boutons en deux colonnes.

**M2. Les triangles du village restent hauts : 148 à 175 mille, et 217-229 appels de dessin au bureau et en paysage.** Au départ : bureau 161 900 / 217 appels ; paysage 165 600 / 223 ; village fini paysage 174 500 / 229. Le Codeur 360 a nommé les restes : les barrières « limite-* » de `monde-plus.js` (~30 000 triangles, `frustumCulled = false` aux lignes 177, 181, 554, 608) et les têtes de fleurs de `abeilles.js` (~7 900, ligne 257), plus les 4 morceaux de sol qui se rejoignent au départ. Sur un petit téléphone le jeu chauffe et peut saccader. Correction : cacher les barrières au-delà de ~120 m de la caméra (ou leur donner une sphère d'englobage), idem pour les fleurs d'abeilles ; viser sous 140 000 triangles et 200 appels au départ.

### Petite

- **P1. Fin d'arène : la liste d'expérience défile sous le pied collant mais sans indice** (paysage : boîte de 366 px pour 445 de contenu). On voit les trois lignes d'expérience coupées, rien ne dit qu'il y a autre chose en dessous (capture `c_paysage_fin.png`). Fichier : `arene.js` (boîte `.ar-boite`, vers 1696). Ajouter le même indice « ▾ encore plus bas ▾ ».
- **P2. Même bouton « Rejouer » en vert mais « Retour » a l'anneau de focus jaune épais dès l'ouverture** (capture `c_paysage_fin.png`) : on dirait que « Retour » est le bon choix. Fichier : `arene.js` (focus automatique de la fin). Donner le focus à « Rejouer » ou retirer l'anneau au toucher.
- **P3. Appels de dessin : l'objectif de 200 au départ n'est pas tenu (217 bureau, 223 paysage).** Voir M2 ; surtout les bâtiments fusionnés doubles sans version simplifiée.
- **P4. 4 270 maillages dans la scène d'arène (appels : 58 à 92).** Réserves d'effets (super-attaques, animations) créées dès le départ. Sans conséquence visible aujourd'hui, mais coûte de la mémoire et du temps au chargement de l'arène sur téléphone. Fichiers : `super-attaques-1.js` à `-4.js`, `animations-bataille.js` : créer les effets à la demande.
- **P5. Équilibre fin** : Titanor 58 % (cible 50-57), Granitaure, Brisaile, Nuagelet, Zigzinou, Givrelune, Givralune à 1/6. À vérifier avec 30 matchs par forme avant de toucher `arene-equilibre.js`.
- **P6. Pas de pastille de pièces à côté de « Échoppe » dans le menu** (le Codeur 355 le note). L'enfant ne voit pas qu'il a de quoi acheter. Fichier : `menu.js`.
- **P7. Les 3 « Quoi faire ? » restent tous visibles tout en haut (« Aujourd'hui ● ») avec une pastille noire « ● » sans sens clair** pour un enfant. Fichier : `quoi-faire.js`. Remplacer par une pastille « Nouveau » ou un chiffre.

## IDÉES POUR RENDRE LE JEU PLUS AMUSANT ET PLUS BEAU (rien d'effrayant, rien de copié)

- **Récompense de fin de match qui se voit** : un petit défilé de confettis de feuilles dans le ton du biome et une courte danse des créatures de l'équipe gagnante dans l'écran « Victoire ! » (les créatures sont déjà animées en 3D). Fichiers : `arene.js` (fin) + `effets.js`.
- **Écharpe et halo visibles dans l'écran d'échoppe** : aperçu 3D tournant du personnage avec l'écharpe essayée avant d'acheter. Fichier : `echoppe.js` (+ `personnage.js` en lecture).
- **« Photo du jour » dans le village** : un petit défi de cadrer une créature précise avec le viseur pour gagner des pièces, avec un cadre rigolo qui apparaît sur la photo. Fichiers : `defis-du-jour.js`, `viseur.js`.
- **Compagnon qui réagit** : la créature qui suit l'enfant s'assoit, bâille ou saute de joie selon l'heure, la météo ou une victoire. Fichiers : `sensation.js`, `ambiance.js`.
- **Petits coffres de graines dans le village** (cachés près des barrières « limite-* ») : de quoi donner envie de regarder dans les coins, et un son doux quand on est tout près. Fichiers : `monde-plus-lieux.js`, `sons.js`.

## 8 CHANTIERS (fichiers disjoints entre chantiers ; 4 Codeurs en parallèle : 1-4 d'abord, 5-8 ensuite)

1. **Menu « Pause » défilant avec indice, et pastille de pièces (M1, P6)** — fichier : `menu.js` seulement. Zone de liste qui défile avec « ▾ encore plus bas ▾ », pied « Reprendre » fixe, deux colonnes en paysage, pastille « 123 pièces » à côté de « Échoppe ». Mesure aux 3 formats (toutes les entrées atteignables, aucun chevauchement). +0,5 clarté.
2. **Moins de triangles : barrières et fleurs d'abeilles (M2, P3)** — fichiers : `monde-plus.js`, `abeilles.js` seulement. Cacher les barrières « limite-* » et les têtes de fleurs au-delà d'une distance (ou sphère d'englobage) ; viser sous 140 000 triangles et 200 appels au départ aux 3 formats ; `FUSION_MONDE.orphelins()` = 0 et `test-collisions-fusion.py` « TOUT PASSE ». +0,5 stabilité.
3. **Fin d'arène : indice de défilement, bon bouton en avant, confettis (P1, P2 + idée)** — fichier : `arene.js` seulement (fin de match uniquement). Indice « ▾ encore plus bas ▾ », focus sur « Rejouer », pluie de confettis de feuilles et petite danse de l'équipe gagnante (légère, sans toucher aux scores). Mesure aux 3 formats. +0,5 plaisir.
4. **Équilibre fin et vérification à 30 matchs (P5)** — fichier : `arene-equilibre.js` seulement (+ `arene-ia.js` seulement si la durée passe sous 110 s). Titanor vers 52-55 %, 30 matchs par forme pour Granitaure, Brisaile, Nuagelet, Zigzinou, Givrelune, Givralune, Solgriffe, Nimbulon, Banquisor ; table dans BUGS.md ; Colossium 60-66 %, trio 75-81 %. +0,5 arène.
5. **Effets d'arène créés à la demande (P4)** — fichiers : `super-attaques-1.js`, `super-attaques-2.js`, `super-attaques-3.js`, `super-attaques-4.js`, `animations-bataille.js`. Moins de maillages cachés au départ de l'arène (4 270 -> moins de 1 500), effets toujours visibles après 3 matchs enchaînés (re-test avec e9.py) ; temps d'ouverture de l'arène mesuré avant / après. +0,5 stabilité.
6. **Aperçu 3D des écharpes et halos dans l'échoppe (idée)** — fichiers : `echoppe.js`, `personnage.js` (lecture seule de l'écharpe : ajouter seulement une fonction d'aperçu). Petite vitrine tournante du personnage avec l'écharpe ou le halo sélectionné avant d'acheter ; aux 3 formats la vitrine ne cache aucun bouton de prix. +0,5 beauté.
7. **Compagnon qui réagit et « photo du jour » (idées)** — fichiers : `sensation.js`, `defis-du-jour.js`. Réactions douces (bâille la nuit, saute de joie après une victoire, se met à l'abri quand il pleut) et un défi photo du jour avec cadre rigolo, récompense en pièces. Rien d'effrayant, pas de texte long. +0,5 plaisir.
8. **« Quoi faire ? » : pastille « Nouveau » et indices du village (P7 + idée)** — fichiers : `quoi-faire.js`, `monde-plus-lieux.js`. Remplacer la pastille noire « ● » par « Nouveau » ou un chiffre, ajouter 3 petits coffres de graines cachés dans le village avec un son doux quand on s'approche (`sons.js` non modifié : réutiliser un son existant). +0,5 clarté.

## Limites de cette évaluation
Rendu logiciel (3 à 10 i/s) : fluidité non notée ; geste réel du doigt sur le bouton SUPER et sur « Maintenant ! » non confirmé. Les effets de super après plusieurs matchs sont jugés par le nombre de triangles (pic de +3 400 au match 1, +11 600 au match 3) et par des captures prises à 0,45 s ; je n'ai pas isolé visuellement chaque super (la 1re capture du match 3 montre l'anneau « Maintenant ! » avant le lancer). Test e9 en paysage : super au match 1 base 90 100, pic 104 800 ; au match 3 base 74 500, pic 92 400 (effets bien présents), géométries 339 / 338. Équilibre : 200 matchs pour Titanor / Colossium (±7 points), 178 pour le trio, 6 par forme pour les 49 (±17 points). Non revérifiés : Chartroi, clavier, villages et mode Récolte, achats au vrai doigt, écharpe 3D en gros plan. D'autres Codeurs (c361, c363) ont modifié ou testé le jeu en même temps : mes mesures datent de la même heure que les leurs.
