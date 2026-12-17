# Évaluation n°6 de Zoomiko (Noteur 6) — jeu rejoué après les Codeurs 339 à 343

Méthode : Playwright/Chromium headless (rendu logiciel SwiftShader, 3 à 10 i/s), tout via le verrou un-test-a-la-fois. Scripts et captures : `scratchpad/n6/` (s6.py / s6b.py = simulations d'équilibre `ARENE.simuler` ; s7.py = échoppe, menu « Plus », « Quoi faire ? » aux 3 tailles ; c6.py / c7.py = matchs d'arène complets joués par un bot (avec faux SDK Poki), Rejouer x3, mesure des géométries ; m6.py = moments d'action jamais tapés, bulle « plus faciles »). Trois tailles : bureau 1000x640, portrait 390x844, paysage 844x390. Console : **0 erreur, 0 pageerror** dans tous les lancements (9 lancements). `FUSION_MONDE.orphelins()` = `{groupesHorsScene:0, doublesSansGroupe:0}` à chaque contrôle (après chaque match, après chaque combat, à la fin de chaque script).

## NOTE TOTALE : 91 / 100 (eval-5 : 90, eval-4 : 87, eval-3 : 83 ; +1)

| Axe | eval-4 | eval-5 | eval-6 | Écart |
|---|---|---|---|---|
| Plaisir et rythme /20 | 16 | 17 | 18 | +1 |
| Clarté / prise en main /15 | 14 | 15 | 15 | 0 |
| Beauté et style 3D /15 | 13 | 13 | 13 | 0 |
| Arène /15 | 14 | 14 | 14 | 0 |
| Profondeur /15 | 13 | 14 | 15 | +1 |
| Stabilité /10 | 9 | 9 | 9 | 0 |
| Finition /10 | 8 | 8 | 7 | -1 |

- **Plaisir 18 (+1)** : la « Super parfaite » en arène est une vraie idée : un anneau se resserre autour de la créature tant que la super est prête, la lancer dans la fenêtre donne « Super parfaite ! » et +15 %. Mesuré avec un bot qui attend l'anneau vert : 4 super parfaites sur 11 supers (portrait), 3 sur 6 (paysage), 6 sur 13 puis 8 sur 22 en cumul sur 3 matchs. Le texte « Super parfaite ! » fait 332 px dans 390 (portrait) : il ne déborde pas. Les moments de combat suivent maintenant « Prêt… » (bleu) puis « Maintenant ! » (vert) : séquence relevée à l'écran « Prêt… / Maintenant ! / (rien) » trois fois de suite. La fenêtre de ±0,3 s est plus juste pour un enfant. Pas +2 : je n'ai pas pu juger le geste au vrai doigt (3 i/s) ni la fluidité.
- **Clarté 15 (0)** : l'onglet Histoire de « Quoi faire ? » donne enfin le vrai objectif (« Gagner l'insigne Plante (0 / 9) / Va au village du pré… ») : réglé. Le « Pourquoi tu as gagné ? » parle maintenant des super parfaites. Mais la bulle « Moments plus faciles ? » couvre les boutons d'attaque (E1) : un pas en arrière qui annule le gain.
- **Beauté 13 (0)** : rien de neuf en 3D. L'échoppe est jolie et lisible (cartes crème, pastilles de couleur pour les halos, boutons verts de 44 px), la boussole (pastille blanche + flèche) est discrète et bien placée aux 3 tailles.
- **Arène 14 (0)** : + Super parfaite, + bouton vidéo maintenant DANS la boîte (plus de bouton jaune qui couvre Rejouer, G1 d'eval-5 réglé). Mais en paysage téléphone Rejouer / Retour sont coupés en bas de l'écran (G1), l'équilibre mesuré est à 43 % (14 formes sur 49 ne gagnent jamais) et la fuite de géométries n'est pas à zéro.
- **Profondeur 15 (+1)** : l'échoppe donne enfin un but aux pièces : 7 articles (paniers, baies, boussole des curieux, 3 halos de 250 à 450, halo Voie lactée 1 500) avec message clair à chaque achat et « Il te manque 830 pièces. » quand on ne peut pas. Les achats fonctionnent (pièces et paniers bien décomptés : 2000 -> 1910 -> 1760 -> 1720 pièces, +5 paniers, 3 baies dans `objetsTenus`, boussole « Inconnue : 17 m · 1:54 »).
- **Stabilité 9 (0)** : 0 erreur, 0 fantôme, 3 matchs d'arène d'affilée + Rejouer sans souci. Fuite de géométries petite mais réelle (voir M3). Fluidité toujours non mesurée (rendu logiciel : 646 à 701 maillages, 270 à 308 appels de dessin, 167 à 209 mille triangles dans le monde au départ).
- **Finition 7 (-1)** : bulle sur les boutons, fin d'arène coupée en paysage, bouton « Mon journal de bord » qui touche « Fermer » en paysage, un guillemet seul sur sa ligne dans l'échoppe.

## Ce qui est vérifié et réglé depuis eval-5

| Point | Verdict | Preuve |
|---|---|---|
| G1 d'eval-5 : bouton vidéo couvre Rejouer/Retour | **Réglé** | poki.js:100 : bouton en `position:static` dans la boîte. Bureau : Rejouer y 467-513, Retour idem, vidéo y 529-565 ; portrait : Rejouer y 579-625, vidéo y 641-693 : aucun chevauchement. (Mais voir G1 ci-dessous : en paysage la boîte est trop haute.) |
| E3/E4 « Quoi faire ? » Histoire | **Réglé** | Onglet Histoire : « Ton prochain objectif d'histoire / Gagner l'insigne Plante (0 / 9) ». Onglets sur une ligne aux 3 tailles ; en portrait « Aujourd'hui ● » tient sur une ligne (36-138 px). |
| Menu « Plus » + échoppe | **OK** | « 🛒 Échoppe » dans « Plus » (16 entrées avec « Mon personnage », etc. : liste longue, 975 px, il faut défiler au bureau comme en portrait), ouvre la fenêtre, Fermer revient au menu (`etat === "menu"`). |
| Échoppe aux 3 tailles | **OK** | Boîte 560x420 (bureau), 374x612 (portrait), 560x383 (paysage, 9 px de défilement). 0 chevauchement de boutons. |
| Moments : « Prêt… » puis « Maintenant ! » | **OK** | Séquence relevée (m6) aux 2 formats ; largeur max du mot 205 px (paysage), 233 px (portrait), jamais hors écran. |
| Bulle « plus faciles » après 3 ratés | **Fonctionne, mais mal placée** | Apparaît à `ratesSuite = 3`, « Oui » met `momentsFaciles` = vrai et `FENETRE` passe de 0,6 à 0,96 s. Voir E1. |
| Super parfaite en arène | **OK** | Événement `superParfaite` reçu, compté dans « Pourquoi » : « Tu as lancé 4 Super parfaites au bon moment : bravo ! ». Un bot qui lance la super dès qu'elle est prête (sans attendre l'anneau) n'en réussit jamais : normal, l'anneau recommence à zéro et la fenêtre s'ouvre à 0,7 s. |
| Fantômes | **0** | `orphelins()` = 0 après 5 matchs d'arène (3 formats + 2 Rejouer) et 6 combats. |
| Défis du jour, collection, file de messages | **OK** | La file affiche « Halo aurore : ton compagnon le porte déjà ! » dans une pastille sombre, lisible, sans recouvrir le conseil. |

## Équilibre mesuré (ARENE.simuler, `?arene_sim=1`)

- **Un Majestueux seul (niveau 50) contre 3 relais de 2 formes ordinaires** (méthode des Codeurs 302-326) : **125 victoires sur 294 = 43 %**, durée moyenne **95 s** (cible : ~50 %, ~130 s). Cause principale : 14 formes sur 49 perdent TOUJOURS (0/6) : Braisonnet, Lavelet, Voilinet, Fontinou, Granillon, Sablinou, Taupelet, Brisinou, Brisaile, Zigzinou, Zigzagelle, Écaillot, Givrinou, Banquillon ; à l'inverse Cascadelle, Mousseron, Quartzaurin, Nuagelet, Aciérion gagnent 6/6. Les formes de début de famille (« -inou », « -let », « -illon ») sont les faibles : le rang « majestueux » est donné aux petites formes aussi. Écart de 0 % à 100 % entre formes : l'équilibre par famille n'est pas tenu.
- Contre 3 ordinaires seuls (sans relais, niveau 60) : 283/294 = 96 %, 62 s : trop facile, sans objet pour le jeu réel (relais de 2), donné pour mémoire.
- Matchs joués (3 contre 3, bot qui esquive et attend l'anneau) : 4 matchs gagnés 3 contre 0, 65 à 100 s. Le bot n'est pas un enfant : à mesurer avec de vrais joueurs.

## ERREURS

### Bloquante
Aucune.

### Grave

**G1. Fin d'arène sur téléphone en paysage : les boutons Rejouer et Retour sont coupés en bas de l'écran.** Mesuré à 844x390 (capture `c_paysage_fin.png`) : la boîte de fin fait 366 px visibles pour 472 de contenu ; Rejouer = y 376-422 et Retour = y 376-422 alors que l'écran s'arrête à 390 : on ne voit que le haut des deux boutons, `elementFromPoint` renvoie autre chose que le bouton. Le bouton vidéo est en dessous (y 438-474), donc invisible. Cause : la nouvelle carte « Pourquoi tu as gagné ? » (≈ 105 px) a rallongé la boîte ; `#ar-ui .ar-boite` est limité à `calc(100vh - 24px)` avec défilement (arene.js:448) mais rien ne garde les boutons visibles. Pour un enfant : « le match est fini et il n'y a pas de bouton », il ne pense pas à faire défiler (une petite flèche « def » existe, arene.js:575, mais elle est discrète). Correction : arene.js:448-459, mettre les deux boutons dans un pied `position:sticky; bottom:0` de la boîte (fond de la boîte), ou, quand `max-height:520px`, mettre le texte XP et la carte « Pourquoi » dans une zone qui défile et Rejouer/Retour hors de la zone ; poser le bouton vidéo de poki.js:100 dans le même pied.

### Moyenne

**E1. La bulle « Tu veux des moments plus faciles ? » couvre les boutons d'attaque.** Mesuré : paysage, bulle x 280-564, y 303-384 sur la barre d'actions x 32-812, y 281-384 : elle cache deux attaques et « Fuir » (capture `m_paysage_bulle.png`) ; portrait : bulle x 98-293, y 636-830 sur la barre y 566-830. Elle reste 12 s, apparaît juste après le 3e raté, donc au moment où l'enfant veut taper une attaque. Si l'enfant touche l'écran à cet endroit, il appuie sur « Oui/Non » sans le vouloir (boutons de 84x40 px). Cause : moments-action.js:48 (`.ma-prop{position:fixed;left:50%;bottom:calc(14px + …)}`) ; le bloc paysage ligne 51 ne change que la taille. Correction : placer la bulle en haut au centre (sous le nom de la créature adverse), ou au-dessus de `#bas-combat` en mesurant sa hauteur (`getBoundingClientRect().top - bulle.height - 8`), et la rendre plus étroite en paysage ; ajouter un petit « × » de fermeture.

**E2. Équilibre : 43 % et 95 s pour un Majestueux seul, et 14 formes ne gagnent jamais** (voir plus haut). Fichier : arene-equilibre.js (facteurs par forme, ex. `"Aigrenuage": 1.599`) ; mesure : `ARENE.simuler({equipes:[[[{nom,niv:50}]], 3 relais de 2], ia:[1,1], mode:'dernier'})`. Pour un enfant : il choisit une petite forme « majestueuse » (Lavelet, Fontinou…) et perd à chaque fois sans comprendre pourquoi. Correction : refaire un tour de calibrage par forme (6 matchs par forme ne suffisent pas : viser 30) et monter les facteurs des 14 formes à 0, et baisser ceux des 5 formes à 6/6 ; viser 45-60 % par forme.

**E3. Petite fuite de géométries à chaque « Rejouer ».** Mesuré (c7, paysage) : `renderer.info.memory.geometries` au début de l'écran de choix : 353, 353, puis 361 : +8 par match enchaîné, et 355 -> 363 -> 376 en fin de match (+13). Les Codeurs 333 et 310 avaient déjà fermé de grosses fuites (arene.js:384-387) ; il en reste une petite (formes de projectiles/effets créées par match, ou géométrie de la carte non rendue dans `m.carte.liberer()`, arene.js:386). 100 matchs d'affilée = +800 géométries : lent sur un petit téléphone, sans plantage visible dans mes essais.

**E4. « Quoi faire ? » en paysage : « Mon journal de bord » touche « Fermer »** (chevauchement de 95x4 px relevé en paysage, onglet Histoire) ; la liste défile dans 233 px (`.qf-sc` : 371 de contenu pour 233 visibles). Fichier : quoi-faire.js:20 (`.t-boite.qf`, `.qf-sc`, `.t-pied`). Pour un enfant : le bouton « Fermer » est à moitié caché par le dernier bouton de la liste.

### Petite

- **P1. « Rareté » et « Utile » dans l'échoppe, en paysage : la boîte défile de 9 px** (383 pour 374) : le haut de la boîte est collé à l'écran (y 8-10). echoppe.js (CSS de `.ec-boite`).
- **P2. Message d'achat de halo : « Halo aurore : ton compagnon le porte déjà ! »** juste après l'achat : on dirait une erreur, alors que le halo vient d'être mis. echoppe.js:62. Dire « Halo aurore acheté : ton compagnon le porte ! ».
- **P3. Sous-titre de l'échoppe : le guillemet fermant « » » passe seul sur sa ligne en portrait** (capture `e_portrait_ech_Décor.png`). echoppe.js (`.ec-sous`) : mettre un espace insécable avant le « » » ou raccourcir la phrase.
- **P4. L'achat n'a pas de confirmation visible pour les gros prix** (Halo Voie lactée 1 500 pièces) : `confirmation` existe dans le code, à vérifier sur un vrai doigt (non testé : mes achats passent par `ECHOPPE.acheter`).
- **P5. Menu « Plus » : 16 entrées, 975 px de haut** (au bureau comme en portrait, seul « Reprendre/Équipe/… » est visible au début) : « Échoppe » est tout en bas, avec « Aide et partie ». Mettre « Échoppe » plus haut ou lui donner un bouton dans « Quoi faire ? ». menu.js:425.
- **P6. Le bot gagne toujours 3 contre 0 en paysage/portrait** (65-100 s) : non représentatif d'un enfant (voir « Limites »).

## 8 CHANTIERS (du plus rentable au moins ; fichiers disjoints entre chantiers)

1. **Fin d'arène lisible en paysage + dernière fuite (G1, E3)** — fichiers : `arene.js` (CSS `.ar-boite` ligne 448-460, bloc de fin lignes 1676-1688, `quitter`/`liberer` lignes 378-394) et `poki.js` (bouton vidéo ligne 90-110). Pied de boîte collant avec Rejouer / Retour / vidéo ; carte « Pourquoi » repliée en paysage ; mesurer 10 matchs enchaînés : géométries constantes. +0,5 finition, +0,5 stabilité.
2. **Bulle « Moments plus faciles » qui ne cache rien (E1)** — fichier : `moments-action.js` seulement (lignes 48-51 CSS, 153-170 `proposer`). Bulle en haut ou au-dessus de la barre d'actions, bouton « × », la bulle ne reste que si l'enfant ne touche pas les attaques. Ajouter aussi un réglage visible dans la bulle « Plus tard ». +0,5 finition, +0,5 clarté.
3. **Rééquilibrer les 49 formes Majestueuses (E2)** — fichier : `arene-equilibre.js` (+ `arene-ia.js` si la durée reste à 95 s : viser 120-140 s). Calibrage par forme avec `ARENE.simuler` (30 matchs par forme), table des résultats à écrire dans `BUGS.md`. +1 arène.
4. **« Quoi faire ? » en paysage + retour partout (E4)** — fichier : `quoi-faire.js` seulement. Pied collant (« Fermer » toujours visible, hors de la liste qui défile), boutons de liste plus bas, « ← Quoi faire ? » vérifié dans les 8 fenêtres. +0,5 clarté / finition.
5. **Échoppe : plus de choix et textes (P1 à P5)** — fichier : `echoppe.js` seulement (+ `menu.js:425` si l'on déplace l'entrée : chantier réservé à ce Codeur pour ce fichier précis). Messages d'achat, boîte qui tient en paysage, accessoires pour le héros (chapeau, écharpe) ou couleur du compagnon, confirmation des gros prix, entrée « Échoppe » plus haut dans le menu. +0,5 profondeur.
6. **« Pourquoi tu as gagné ? » plus parlant en arène** — fichier : `pourquoi.js` seulement (lignes 259-280). Remplacer « Dégâts : 1149 infligés · 606 reçus » par une barre « tu as fait 65 % des dégâts », garder un seul conseil à la fois, ajouter un conseil sur la Super parfaite quand elle n'a jamais réussi (« lance ta super quand l'anneau devient vert »). +0,5 clarté.
7. **Alléger le monde et mesurer la vraie fluidité** — fichiers : `monde-fusion.js`, `decor.js`, `monde.js` (maillages : 646 à 701 mesurés au départ, 270 à 308 appels de dessin, 167-209 mille triangles). Fusionner plus d'arbres/fleurs en un seul maillage, réduire les appels de dessin sous 200, garder `FUSION_MONDE.orphelins()` à 0. +0,5 stabilité.
8. **L'indice « Super prête » aussi sur le bouton, pour le tactile** — fichier : `controles-arene.js` seulement. Un anneau ou un halo qui tourne sur le bouton SUPER en même temps que sur la créature : l'enfant regarde son pouce, pas la créature ; mot « Maintenant ! » repris sur le bouton. +0,5 plaisir.

## Limites de cette évaluation
Rendu logiciel (3 à 10 i/s) : fluidité non notée ; les moments de combat et la Super parfaite sont joués par un bot (anneau vert détecté dans le DOM) : le geste réel d'un enfant (temps de réaction 0,3 à 0,5 s) reste à confirmer sur appareil. Les moments au bureau et le duo n'ont pas été rejoués (seulement paysage et portrait pour la bulle). Écran de fin mesuré avec un faux SDK Poki (le bouton vidéo n'existe que si le SDK est présent). Équilibre simulé avec `ia:[1,1]` et 6 matchs par forme : bruit de ±10 points, les écarts par forme (0/6 contre 6/6) sont toutefois trop grands pour être du bruit. Non revérifiés : carnet Objectifs en portrait, clavier, Chartroi, achats au vrai doigt, quête réelle dans un village (bouton « L'échoppe » de la boutique, villages.js:1079, lu mais pas cliqué).
