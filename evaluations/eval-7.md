# Évaluation n°7 de Zoomiko (Noteur 7) — jeu rejoué après les Codeurs 344 à 352

Méthode : Playwright/Chromium headless (rendu logiciel SwiftShader, 3 à 10 i/s), tout via le verrou un-test-a-la-fois (un seul test à la fois, 90 s de pause, jamais de suppression du verrou). Scripts et captures : `scratchpad/n7/` (s7.py = échoppe, menu « Plus », « Quoi faire ? » ; m6.py = bulle « plus faciles » ; c7.py = matchs d'arène complets joués par un bot avec faux SDK Poki, Rejouer x3 ; t8.py = bouton SUPER tactile + onglets Habits/Halos + monde ; s6b.py = équilibre des 49 Majestueux ; sg.py / sg2.py = Titanor, Colossium, trio). Trois tailles : bureau 1000x640, portrait 390x844, paysage 844x390. **Console : 0 erreur, 0 pageerror dans les 16 lancements.** `FUSION_MONDE.orphelins()` = `{groupesHorsScene:0, doublesSansGroupe:0}` à chaque contrôle (après chaque match, en fin de chaque script). Aucune créature fantôme.

## NOTE TOTALE : 93 / 100 (eval-6 : 91, eval-5 : 90, eval-4 : 87 ; +2)

| Axe | eval-5 | eval-6 | eval-7 | Écart |
|---|---|---|---|---|
| Plaisir et rythme /20 | 17 | 18 | 18 | 0 |
| Clarté / prise en main /15 | 15 | 15 | 15 | 0 |
| Beauté et style 3D /15 | 13 | 13 | 13 | 0 |
| Arène /15 | 14 | 14 | 15 | +1 |
| Profondeur /15 | 14 | 15 | 15 | 0 |
| Stabilité /10 | 9 | 9 | 9 | 0 |
| Finition /10 | 8 | 7 | 8 | +1 |

- **Plaisir 18 (0)** : le bouton SUPER tactile dit « Prête ! » puis « Maintenant ! » (vert-jaune) dans la fenêtre de la Super parfaite : relevé sur les deux formats tactiles (portrait : « SUPER » grisé, « Prête ! », « Maintenant ! », alternance régulière ; l'élément reste au premier plan, `elementFromPoint` = le bouton). Le pouce sait quand lancer : bonne idée, mais je n'ai pas pu juger le geste au vrai doigt (3 i/s). Les « Super parfaites » du bot : 2 à 4 par match. Pas +1 : Colossium est trop facile (82 %, voir M1).
- **Clarté 15 (0)** : « Pourquoi tu as gagné ? » devient vraiment lisible (« Tu as fait 63 % des dégâts » + barre verte, puces colorées Feu/Plante). « Fermer » séparé dans « Quoi faire ? » (paysage : liste coupée avant le pied, plus aucun recouvrement réel). Bulle « plus faciles » enfin au bon endroit. Déjà au plafond de l'axe ; le menu « Plus » (16 entrées) reste long.
- **Beauté 13 (0)** : écharpes 3D (3 couleurs) ajoutées, mais je n'ai pas pu en voir une nettement sur capture (caméra de départ) ; les trois icônes d'écharpe sont la même icône rouge (P2). Rien d'autre de neuf en 3D.
- **Arène 15 (+1)** : fin d'arène en paysage réglée (Rejouer/Retour/vidéo dans un pied collant, tous au premier plan à 3 formats) ; équilibre des 49 Majestueux remesuré à **54 %** (158/294, 134 s) contre 43 % / 95 s en eval-6. Reste Colossium qui monte à 82 %.
- **Profondeur 15 (0)** : échoppe passée à 14 articles (paniers 5/12, baies, 2 boussoles, 3 écharpes, 5 halos, Voie lactée) : tous les achats testés décomptent bien les pièces, messages justes (« Halo aurore acheté : ton compagnon le porte ! », « Il te manque 200 pièces. »). Axe déjà au plafond.
- **Stabilité 9 (0)** : 0 erreur, 0 fantôme, 3 matchs enchaînés aux 3 formats, fusion : 3003 obstacles identiques avec/sans fusion, grille identique, 7 zones fermées identiques. Mais le test de collisions donne 2 ÉCHECS (trajet sud, trajet est) qui viennent d'un test instable et non d'une collision (M2). Géométries : 291 -> 312 (bureau), 302 -> 329 (paysage) sur 3 matchs : petit cache qui grandit (P3).
- **Finition 8 (+1)** : trois défauts d'eval-6 réglés (G1, E1, E4). Reste le pied « Fermer » de l'échoppe qui couvre le dernier bouton en paysage (M3), les icônes d'écharpes identiques, le menu « Plus » long.

## Ce qui est vérifié et réglé depuis eval-6

| Point | Verdict | Preuve |
|---|---|---|
| G1 fin d'arène paysage | **Réglé** | Paysage 844x390 : Rejouer y 284-330, Retour idem, vidéo y 340-370 : tous `sur-top=true`, boîte de 366 px visibles pour 445 de contenu qui défile sous le pied collant (capture `c_paysage_fin.png`). Portrait : Rejouer y 575-621, vidéo 637-689 ; bureau : y 463-509 / 525-561. Aucun chevauchement. |
| E1 bulle « plus faciles » | **Réglé** | Portrait : bulle y 345-539 au-dessus de la barre d'actions (y 547-830) ; paysage : bulle y 188-273, barre y 281-384 ; Oui/Non 84x44 ; « Oui » met `momentsFaciles` = vrai, `FENETRE` = 0,96, bulle fermée. Séquence « Prêt… / Maintenant ! / (rien) » toujours bonne. |
| E4 « Quoi faire ? » paysage | **Réglé** | Pied « Fermer » hors de la liste (y 331-366). Le script voit encore « Mon journal de bord / Fermer 95x4 » : c'est le bouton qui défile sous le bord de la liste (coupé), pas un recouvrement visible (capture `e_paysage_qf_hist.png`). |
| Échoppe 14 articles | **OK** (sauf M3, P2) | 4 onglets Utile / Habits / Halos / Rareté. Achats : 2000 -> 1910 (5 paniers) -> 1710 (12) -> 1560 (3 baies, `objetsTenus` {"Baie de soin":3}) -> 1520 (boussole) ; écharpes 120/120/180, halos 250/300/350 ; « Ta boussole marche encore. » si déjà active ; grande boussole 5 min. Portrait : boîte 374x800, 0 chevauchement. Bureau : 560x602. |
| « Pourquoi » avec % et barre | **OK** | « Tu as fait 68 % / 63 % / 69 % des dégâts » + barre ; un seul conseil ; carte de 95 px en paysage. |
| Bouton SUPER tactile | **OK** | `ac-b ac-s gris` « SUPER » -> `pret` « Prête ! » -> `pret bon` « Maintenant ! », portrait (84x84) et paysage (78x78) ; pas de chevauchement avec Attaque / Esquive. |
| Monde allégé | **Partiel** | Appels de dessin au départ : bureau 226 (eval-6 : 270-308) ; portrait 168, paysage 238 ; maillages 528-565 (avant 646-701). Mais triangles inchangés : 196 000 (bureau), 184 000 (portrait), 209 000 (paysage) contre 167-209 mille (P4). Avec/sans fusion : 218 appels contre 474. |
| Fusion / collisions | **OK sur le fond** | obstacles 3003 / 24266,07 identiques ; grille identique (189 points bloqués) ; 7 zones fermées bloquent au même point ; nord, ouest, bord-est : écart 0,00 ; ajout/retrait de 16 groupes : aucun orphelin. 2 échecs de test : voir M2. |
| Fantômes | **0** | `orphelins()` = 0 après 9 matchs d'arène (3 formats x 3), 3 combats, fusion. |

## Équilibre mesuré (`?arene_sim=1`, `ARENE.simuler`, IA « normal » plus lente)

- **49 Majestueux seuls (niveau 50) contre 3 relais de 2 formes ordinaires** : **158/294 = 54 %**, durée moyenne **134 s** (eval-6 : 43 %, 95 s ; cible ~50 %, ~130 s). Formes à 0 victoire sur 6 : 1 seule (Mousselin 0/6) contre 14 ; à 6/6 : Zigzagelle, Givrinou. Les 6 matchs par forme donnent ±17 points : écarts compatibles avec le bruit sauf Mousselin et Dunarque/Brisaile/Ventaile/Zigzinou/Nuagelet à 1/6.
- **Titanor seul** : 102/200 = **51 %**, 104 s (cible 50-57 %) : tenu.
- **Colossium seul** : 163/200 = **82 %**, 111 s (cible ≈ 63 %) : **trop facile** (M1). Premier essai à 40 matchs : 80 %.
- **Trio Titanor + Colossium + Solgriffe** : 147/183 = **80 %**, 102 s (cible 75-81 %) : tenu (premier essai à 40 matchs : 72 %).
- Matchs joués au bot (3 contre 3, il esquive et attend l'anneau) : 9 victoires 3-0 en 63 à 126 s, un match en paysage a duré 330 s (fin à 1 contre 1). Le bot n'est pas un enfant.

## ERREURS

### Bloquante
Aucune.

### Grave
Aucune.

### Moyenne

**M1. Colossium est devenu trop facile : 82 % de victoires seul (cible ≈ 63 %).** Mesuré sur 200 matchs (sg2.py), 163 victoires. Cause probable : l'IA « normal » plus lente (arene-ia.js:20, `cd: 1,5` au lieu de 1) profite le plus au géant qui tape fort et lentement ; son facteur arene-equilibre.js:171 (`"Colossium": 0.485`) n'a pas été recalibré après ce changement (le Codeur 346 l'écrit lui-même). Pour un enfant : le choix « géant » gagne presque toujours, les autres formes paraissent faibles. Correction : remonter le facteur de Colossium (vers 0,56-0,6) et remesurer 200 matchs jusqu'à 60-66 %, puis recontrôler Titanor (51 % : bon) et le trio (80 %).

**M2. Le test de collisions `outils/test-collisions-fusion.py` n'est pas fiable : 2 échecs qui ne viennent pas des collisions.** « trajet sud » : avec fusion 13,3 m, sans fusion 187,7 m (lors d'un autre lancement avec fusion : 193,6 m) ; « trajet est » : 112,9 contre 110,2 (tolérance 2,2). Ce sont des courses libres dont le résultat dépend d'une créature ou d'un villageois posé sur le chemin et du nombre d'images (rendu logiciel lent). Mesure à côté : obstacles et grille identiques. Pour la suite : un Codeur qui voit « ECHEC » risque de défaire un travail juste. Correction : `outils/test-collisions-fusion.py` : avant chaque course, figer ou retirer les créatures et PNJ mobiles, fixer la graine aléatoire, mesurer en distance parcourue au lieu d'images, lancer chaque trajet deux fois et ne comparer que si les deux se ressemblent.

**M3. Échoppe en paysage : le pied « Fermer » (collant) recouvre le dernier bouton de prix tant qu'on n'a pas défilé.** Mesuré 844x390, onglet Utile : « 40 pièces » et « Fermer » se recouvrent de 83x22 px (capture `e_paysage_ech_Utile.png` : on voit « Boussole des curieux » coupée en bas et son prix caché derrière « Fermer »). Fichier : echoppe.js:102-103 (`.ec-pied{position:sticky;bottom:-14px}`, `@media (max-height:520px)` bottom -6px) et la boîte `.ec-boite` ligne 92 (`overflow:auto`). Pour un enfant : le bouton qu'il voudrait taper est à moitié caché, il doit deviner qu'il faut faire défiler. Correction : donner une zone `.ec-liste` qui défile (hauteur = boîte - tête - onglets - pied) avec le pied hors de la zone, comme dans « Quoi faire ? », plus une ombre en bas pour montrer qu'on peut défiler.

### Petite

- **P1. Le menu « Plus » compte toujours 16 entrées (975 px au bureau)** et « 🛒 Échoppe » est tout en bas (y 863-916) sous « Combat à deux », juste avant « Aide et partie ». Fichier : menu.js:425. L'échoppe est la seule raison de dépenser ses pièces : la mettre plus haut (après « Trophées ») ou dans « Quoi faire ? ».
- **P2. Les trois écharpes ont la même icône (rouge, &#129507;)** : le rouge, le bleu ciel et le soleil se ressemblent dans la liste (capture `t8_portrait_ec_Habits.png`). Fichier : echoppe.js:20-22. Colorer l'icône (pastille ronde de la bonne couleur à gauche, comme pour les halos) ou ajouter la couleur au nom.
- **P3. Les géométries du moteur ne reviennent pas à leur niveau de départ après chaque match.** Mesuré : bureau 291 (avant 1) -> 297 (avant 2) -> 303 (avant 3), 306/305/312 en fin ; paysage 302 -> 305 -> 316 puis 311/305/329 ; portrait 171 -> 185 -> 188 ; fin 214/233/229. Le Codeur 344 l'a expliqué par le cache des formes de créatures (borné), mais je mesure encore +10 à +25 par série de 3 matchs. Sans plantage visible. Fichier : arene.js (`quitter`/`liberer`, vers 378-394) : plafonner le cache ou le vider au retour au menu.
- **P4. Les appels de dessin baissent mais pas les triangles** : 184 000 à 209 000 au départ du village (avant : 167-209 mille). Sur un petit téléphone le nombre de triangles compte autant. Fichiers : monde.js, monde-fusion.js, decor.js : niveaux de détail plus agressifs au loin (arbres, rochers) ; 214-227 appels au départ du bureau, objectif 200 pas encore tenu.
- **P5. Équilibre fin des Majestueux : Mousselin 0/6, Dunarque / Brisaile / Ventaile / Zigzinou / Nuagelet 1/6 ; Zigzagelle et Givrinou 6/6.** Peut être du bruit (±17 points), à vérifier avec 30 matchs par forme avant de toucher les facteurs. arene-equilibre.js.
- **P6. Dans l'échoppe, l'onglet « Décor » est devenu « Halos »** : sans conséquence pour le joueur (mes scripts d'eval-6 cliquaient « Décor » : l'onglet n'a donc pas été testé deux fois), mais la doc/BUGS.md peut encore parler de « Décor ». Ne pas confondre avec `RAYONS` (echoppe.js, menu.js:30).

## 8 CHANTIERS (fichiers disjoints entre chantiers ; 4 Codeurs en parallèle : 1-4 d'abord, 5-8 ensuite)

1. **Recalibrer Colossium et vérifier tout l'équilibre (M1, P5)** — fichiers : `arene-equilibre.js` seulement (+ `arene-ia.js` uniquement si la durée repasse sous 110 s). Colossium de 82 % vers 60-66 % (200 matchs), Titanor 50-57 %, trio 75-81 %, 49 formes 45-60 % ; 30 matchs par forme pour Mousselin, Dunarque, Brisaile, Ventaile, Zigzinou, Nuagelet, Zigzagelle, Givrinou. Écrire la table dans BUGS.md. +0,5 arène.
2. **Échoppe : liste qui défile sous un pied fixe, icônes d'écharpe (M3, P2, P6)** — fichier : `echoppe.js` seulement. Zone `.ec-liste` défilante + ombre, pied hors de la zone, icône colorée par écharpe, mesure aux 3 formats (aucun chevauchement bouton/pied, y compris onglet Halos qui défile de 761 pour 761). +0,5 finition.
3. **Menu « Plus » plus court, échoppe plus visible (P1)** — fichier : `menu.js` seulement. Remonter « Échoppe » juste après « Trophées », regrouper « Viseur photo / Album photo » ou « Échanger / Combat à deux » pour passer sous 12 entrées, pastille du nombre de pièces à côté de « Échoppe ». +0,5 clarté.
4. **Test de collisions fiable (M2)** — fichier : `outils/test-collisions-fusion.py` seulement. Figer créatures et PNJ, graine fixe, deux lancements par trajet, comparaison en distance ; documenter « TOUT PASSE » dans BUGS.md. +0,5 stabilité.
5. **Dernière petite fuite de géométries en arène (P3)** — fichier : `arene.js` seulement (`quitter`, `liberer`, cache des formes de créatures, projectiles). Mesure : 10 « Rejouer » d'affilée, `renderer.info.memory.geometries` doit se stabiliser (±3). +0,5 stabilité.
6. **Moins de triangles dans le village (P4)** — fichiers : `monde.js`, `monde-fusion.js`, `decor.js`. Niveaux de détail plus courts pour arbres, rochers et toits lointains ; viser sous 150 000 triangles et sous 200 appels au départ du bureau ; `FUSION_MONDE.orphelins()` = 0, `test-collisions-fusion.py` inchangé (chantier 4). +0,5 stabilité.
7. **Réglage « Moments faciles » pour la Super parfaite et les tout-petits** — fichier : `moments-action.js` seulement. La bulle « plus faciles » ne parle que des moments d'attaque : l'étendre à la fenêtre de la Super parfaite (fenêtre élargie), bouton « Plus tard » qui ne revient pas pendant 3 combats, option visible dans les réglages. +0,5 plaisir.
8. **Bouton SUPER tactile plus doux et « Quoi faire ? » qui montre qu'on peut défiler** — fichiers : `controles-arene.js` (alternance « Prête ! / Maintenant ! » pas trop rapide, jamais de clignotement, vibration courte si disponible) et `quoi-faire.js` (ombre/flèche en bas de la liste en paysage où l'onglet Histoire défile dans 226 px). Mesurer aux 2 formats tactiles. +0,5 plaisir / finition.

## Limites de cette évaluation
Rendu logiciel (3 à 10 i/s) : fluidité non notée ; le geste réel du doigt sur le bouton SUPER et sur « Maintenant ! » (réaction 0,3 à 0,5 s) reste à confirmer sur appareil. Écharpe 3D non vue nettement (caméra du village). Équilibre : 200 matchs pour Titanor/Colossium (± 7 points), 183 pour le trio, 6 par forme pour les 49 (± 17). Le bot gagne toujours 3-0 : durées non représentatives. Non revérifiés : carnet Objectifs en portrait, clavier, Chartroi, achats au vrai doigt, villages, mode Récolte, boutique des villages.
