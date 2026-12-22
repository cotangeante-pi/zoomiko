# Évaluation n°3 de Zoomiko (Noteur 3) — jeu rejoué après les Codeurs 323 à 328

Méthode : Playwright/Chromium headless (rendu logiciel), tout via le verrou un-test-a-la-fois. Scripts et captures : `scratchpad/noteur3/` (f1.py fantômes, c2.py caméra de combat aux 3 tailles, t3.py conseils du monde, a3.py arène aux 3 tailles + match bot, h3.py galerie + [code retiré] + supers, spec.json + sim.log/o3.json simulation). Console : 0 erreur, 0 pageerror dans TOUS les essais.

## NOTE TOTALE : 83 / 100 (eval-2 : 79, eval-1 : 72 ; +4)

| Axe | eval-1 | eval-2 | eval-3 | Écart |
|---|---|---|---|---|
| Plaisir et rythme /20 | 14 | 15 | 15 | 0 |
| Clarté / prise en main /15 | 10 | 12 | 13 | +1 |
| Beauté et style 3D /15 | 12 | 12 | 13 | +1 |
| Arène /15 | 11 | 13 | 14 | +1 |
| Profondeur /15 | 12 | 12 | 12 | 0 |
| Stabilité /10 | 7 | 8 | 9 | +1 |
| Finition /10 | 6 | 7 | 7 | 0 |

- **Plaisir 15 (0)** : aucun nouveau plaisir. Le combat reste du tour par tour à 3 attaques, l'arène reste le même match. Rien qui donne envie de revenir demain (voir chantiers 5 à 7).
- **Clarté 13 (+1)** : texte du relais enfin juste (« deux créatures qui se relaient », « l'autre reste au repos… elle gagne quand même de l'expérience ») ; conseils du monde ne cachent plus ni pièces ni mini-carte aux 2 formats téléphone. Mais en paysage téléphone le combat est étouffé (E1).
- **Beauté 13 (+1)** : Ondrel, Tisonnet, Pousselin sont vus de profil, avec visage, au bureau ; plus aucun fantôme/« chimère » (le plus gros défaut visuel du jeu depuis la fusion).
- **Arène 14 (+1)** : mini-carte ajoutée (visible aux 3 tailles), texte cohérent, fourchettes d'équilibre rétablies (3 Majestueux 75 %). Reste : flèches d'ennemis qui passent sous les cartes en paysage, le 3e du relais qui ne joue pas.
- **Profondeur 12 (0)** : inchangée.
- **Stabilité 9 (+1)** : `FUSION_MONDE.orphelins()` = 0 après 10 combats, fusion testée automatiquement, appels de dessin 61 à 72 en arène ; 0 erreur partout.
- **Finition 7 (0)** : un gain (texte, conseils) compensé par le combat paysage téléphone (la créature est coupée par la question), les flèches/étiquettes qui se chevauchent, le conseil d'arène posé sur le terrain.

## Vérification des chantiers et erreurs d'eval-2

| Point | Verdict | Preuve |
|---|---|---|
| E1 texte du relais | **Réglé** | L'écran de choix dit « Chaque combattant joue avec deux créatures… », « Deux créatures jouent, l'autre reste au repos… gagne quand même de l'expérience », « Chacun a deux créatures, mais une seule sur le terrain » : plus aucune contradiction (a3_choix_bureau.png, a3_choix_bas_bureau.png). Le 3e reste « repos » : choix de conception expliqué, plus une erreur. |
| E2 conseil de combat en paysage | **En partie** | Le conseil ne couvre plus la question (c2_paysage_Ondrel.png), mais il se pose sur l'adversaire, qui disparaît (voir E1 ci-dessous). |
| E3 bas du choix d'arène | **Réglé** | « Fais défiler » dans une barre pleine, plus de recouvrement ; Commencer visible aux 3 tailles (goBot 612/640, 822/844, 372/390 ; a3_choix_*.png). |
| E4 conseil portrait / pièces | **Réglé** | t3_portrait_monde.png : pièces et mini-carte visibles, le conseil est dessous ; paysage : conseil tout en haut au centre (t3_paysage_monde.png). |
| E5 Ondrel de dos | **Réglé au bureau, en partie ailleurs** | Bureau : Ondrel, Tisonnet, Pousselin de profil avec tête (c2_bureau_*.png, f1_*_a.png) ; Chartroi, Titanor, Colossium lisibles. Portrait : Ondrel vu de haut mais l'œil et la nageoire se lisent ; Chartroi coupé à gauche (c2_portrait_Chartroi.png). |
| E6 3e du relais jamais joué mais XP | **Réglé (expliqué)** | Le texte l'annonce. L'enfant ne peut toujours pas le faire jouer. |
| E7 conseil de départ cache le bas | Pas réglé, voulu | « Pour avancer… » (OK) occupe toujours le centre-bas ; inchangé, petite. |
| E8 invite vide à 5-10 m | Pas revérifié | Limite. |
| E9 FUSION_MONDE exposé | **Réglé** | `window.FUSION_MONDE.orphelins()` et `stats()` répondent ; test-collisions-fusion.py existe. |
| E10 3 Majestueux à 92 % | **Réglé** | 113/150 = 75 % (sim.log, niveau 50, 6 cartes), baisse de 17 points ; un peu sous les 80-85 visés, bruit ±7 points. |
| E11 3e grisé sans explication | **Réglé en partie** | Le portrait montre toujours « 3 Pousselin » en gris, mais le texte l'explique à l'écran de choix. |
| G2 charge de la scène | **En partie** | Appels de dessin arène 61 à 72 (63 avant), monde non remesuré par moi ; mais l'arène contient 4 131 à 4 166 maillages (scène propre, non fusionnée). Le Codeur 325 annonce 613 maillages au monde (non remesuré). |
| G3 chargement lourd | Pas revérifié | Limite. |
| Chantier « mini-carte » | **Réglé** | Mini-carte 124x83 px au bureau, 80 px en tactile, moi doré / alliés bleus / ennemis rouges (a3_jeu_bureau/portrait/paysage.png). |
| Équilibre des formes | **Réglé** | Majestueux seuls contre 3 : 252/502 = 50,2 % ; Titanor seul 78/150 = 52 % ; durée moyenne 95 s (3c3 niveau 12 : 128 s, 5 temps limites sur 128). Plus bas : Nimbulon 11/36 (31 %), Mousseron-Roi et Taupegéant 15/36 (42 %) : bruit ±16, à resurveiller. |

## Points demandés

1. **Aucun fantôme : CONFIRMÉ.** 10 combats d'exploration enchaînés au vrai flux (fuite x4, K.O. x3, capture x3, « Changer » x4, équipe Ondrel/Tisonnet/Pousselin/Kiwinet niv. 8, ennemis Lamelot, Pousselin, Ondrel, Tisonnet, Chartroi, Kiwinet, Sallamin, Huskarde, Mulotin, Moinillon) : `orphelins()` = `{groupesHorsScene: 0, doublesSansGroupe: 0}` à chaque étape, 0 combattant restant en scène après chaque fin, fiches fusionnées 53 stables (54 une fois, pendant une scène d'histoire, retour à 53 ensuite). Captures vues : f1_03, f1_06, f1_07, f1_09 (une seule créature par côté, aucun double gris/bleu).
2. **Caméra de combat par forme** (bureau / portrait / paysage) : Ondrel, Tisonnet, Pousselin, Chartroi, Titanor, Colossium. Bureau : tous lisibles ; Chartroi (long) entier, Colossium haut. Portrait : correct sauf Chartroi coupé. Paysage : voir E1.
3. **Conseils** : portrait et paysage au monde ne cachent rien (E4 réglé). En combat portrait : le conseil recouvre le haut de l'adversaire sans toucher la question. En combat paysage : il couvre l'adversaire.
4. **Arène** : texte du relais cohérent, mini-carte aux 3 tailles, flèches rouges (distance) et bleues, écran de choix entier. Match bot de 80 s au bureau, 0 erreur. Défaut : voir E4.
5. **Équilibre** : voir tableau (50 %, 52 %, 75 %).
6. **Galerie + code `[code retiré]` + supers** : Rivetin (eval-2), Titanor niv. 50 (« Titanor : Tempête d'acier », h3_Titanor_*_0_a.png) et Colossium niv. 50 lancés chacun 2 fois, 0 erreur. Les trois Supergiga sont maintenant vérifiés.

## ERREURS

### Bloquante
Aucune.

### Grave
Aucune.

### Moyenne
**E1. Combat en paysage téléphone (844x390) : les créatures sont écrasées dans le tiers haut et la question coupe la tienne.**
- Le joueur voit le menu (question + 3 à 4 boutons + 3 gros boutons) sur 63 % de l'écran (y 145 à 390) ; sa créature n'est vue qu'à moitié (Ondrel : seul le dos dépasse, c2_paysage_Ondrel_ok.png ; Chartroi : seulement la queue ; Titanor : la tête). Avec le conseil actif, l'adversaire est entièrement caché derrière (c2_paysage_Ondrel.png, t3_paysage_combat1.png).
- Pour un enfant : il joue sans voir qui il combat ni son propre compagnon, donc le combat perd tout son intérêt visuel (le cœur du jeu). Peu d'enfants jouent un jeu 3D de créatures en paysage sur téléphone : c'est pourtant le format le plus courant sur Poki mobile.
- Code : jeu.js autour de la boucle caméra de combat / règle `cb315` (l.94, Codeur 324) : l'image « monte de 24 % », ce n'est pas suffisant ; le menu doit passer sur 2 colonnes à droite ou la question disparaître en paysage bas.

**E2. Arène en paysage : flèches et étiquettes sous les cartes.** Les flèches rouges se glissent sous les cartes « Eux » à droite, une étiquette « 36 m » en recouvre une autre (« 45 m ») et la flèche du haut est à moitié cachée (a3_jeu_paysage.png). L'enfant ne sait plus combien d'ennemis il y a de ce côté. Code : arene.js:447-453 (`.ar-fl`), place des flèches contre la colonne des cartes.

**E3. Le texte d'aide de l'arène tactile se pose sur le terrain, au centre.** « Joystick : bouger · bouton Attaque… » recouvre la zone juste sous ton combattant, en portrait comme en paysage (a3_jeu_portrait.png, a3_jeu_paysage.png). Il disparaît avec le temps mais au démarrage il cache ce qu'on doit viser.

### Petite
- **E4. Chartroi (et les longues créatures) coupé à gauche en portrait** (c2_portrait_Chartroi.png). Limite connue du Codeur 324.
- **E5. Le conseil du bas du monde (« Pour avancer ») + le guide + l'invite « Appuie sur E » peuvent s'empiler au bureau** (f1_02_capture_fin.png) : trois bandeaux sur le même écran.
- **E6. L'arène (scène propre) a encore 4 100 maillages** : les 61 à 72 appels sont corrects mais le CPU navigateur lent dessine 77 000 à 87 000 triangles.
- **E7. L'essai de la galerie avec un seul nom** ne lance pas l'arène (attente de 240 s, deux essais) ; avec 3 noms, tout marche. Probablement la règle « il faut 3 créatures » non affichée dans la galerie (outil de dev). À vérifier.
- **E8. 3 Majestueux à 75 %** : légèrement sous la fourchette visée 80-85 mais sans conséquence.
- **E9. Nimbulon (31 %, 11/36) et Taupegéant/Mousseron-Roi (42 %)** les plus faibles des Majestueux ; échantillon de 36, à confirmer par une série plus longue.
- **E10. Un dialogue d'histoire (Prune, « Cinq créatures ! ») est apparu par-dessus le menu de combat** dans mon test (f1_06, f1_07) : très probablement dû au fait que mon script force `etat='pre'` après une capture ; non reproduit en vrai flux. Note à garder : l'histoire ne doit jamais apparaître pendant un combat (couvre Changer et Fuir).

## 8 CHANTIERS (du plus rentable au moins)

1. **Combat lisible en paysage téléphone** (E1) : menu en colonne à droite (ou question masquée, attaques sur 2 colonnes à droite), les deux créatures au centre-gauche, conseil replié en icône « ? ». +1,5 (clarté, beauté, finition) ; format réel de nombreux joueurs.
2. **Une raison de revenir demain** (plaisir, +2) : un « défi du jour » qui change (créature à attraper, ennemi à battre, médaille d'arène), visible dès l'accueil, avec une petite récompense cosmétique (chapeau, trace colorée) ; aujourd'hui rien ne différencie le 2e jour du 1er.
3. **Faire jouer les créatures hors du combat tour par tour** (plaisir, +1,5) : un petit coup d'action en exploration (esquive d'une attaque en touchant au bon moment : bonus de dégâts ou de capture) pour que le combat n'enchaîne pas trois fois le même bouton.
4. **Profondeur lisible** (+1,5) : un écran « Pourquoi j'ai gagné » en fin de combat/arène (élément efficace, super utilisé, relais) et des objectifs de collection visibles (carnet : « 12/30 du pré »). 200 familles existent mais le joueur n'en voit pas la raison de les chercher.
5. **Arène : le 3e du relais joue, ou un 3 contre 3 vrai** (+1) : option « relais complet » à 3 pour les niveaux élevés, ou simplement le 3e entre en renfort à 25 % des PV ; supprime le « repos » inexpliqué pour un enfant.
6. **Flèches et conseils d'arène sans recouvrement** (E2, E3) : espacer les flèches, les ranger entre les cartes ; replier l'aide tactile au bout de 4 secondes ou au premier mouvement. +1 (arène, finition).
7. **Alléger l'arène** (E6) : fusion statique des arbres/rochers de la carte, comme au monde ; viser 1 500 maillages. +1 (stabilité, mobile Poki).
8. **Équilibrage fin** (E8, E9) : Nimbulon, Taupegéant, Mousseron-Roi ; relancer 1 000 matchs par famille de Majestueux. +0,5 (arène).

## Limites de cette évaluation
Rendu logiciel (~10 i/s) : fluidité non notée. Monde : maillages non remesurés (chiffres du Codeur 325 repris). « Fuir » après un coup reçu non testé. Combats d'exploration lancés par `lancerCombatSauvage` (pas par la rencontre en marchant), boutons réels cliqués. Première minute, invite à 5-10 m, G3 (chargement) et carnet de zone non revérifiés. K.O. des créatures du joueur approximé par `pv = 1` ; une partie des K.O. a mené au « Changer » plutôt qu'à la fin du combat. Simulation : 502 matchs (±4 points), 150 pour 3 Majestueux et Titanor (±8 points), 36 par forme (±16).
