# Évaluation n°2 de Zoomiko (Noteur 2) — jeu rejoué en vrai après les Codeurs 314 à 322

Méthode : Playwright/Chromium headless (rendu logiciel), tout via le verrou un-test-a-la-fois. Parties neuves au bureau (1000x640), tactile portrait 390x844 et paysage 844x390 ; première minute, première rencontre, combat, « Fuir » contre Granitaure / Titanor / Colossium ; écran de choix d'arène aux 3 tailles ; match entier bot contre IA ; galerie + code [code retiré] + super « Tempête d'acier » ; comparaison avec et sans `?sansfusion=1` ; simulation rapide (`ARENE.simuler`, 1 000 matchs). Captures et scripts : `scratchpad/noteur2/` (a1.py, b2.py, f2.py, f2m.py, g2.py, h2.py, t2.py, sim.py + s1.json / o1.json). Console : 0 erreur, 0 avertissement du jeu dans tous les essais.

## NOTE TOTALE : 79 / 100 (eval-1 : 72, soit +7)

| Axe | eval-1 | eval-2 | Écart |
|---|---|---|---|
| Plaisir et rythme /20 | 14 | 15 | +1 |
| Clarté / prise en main /15 | 10 | 12 | +2 |
| Beauté et style 3D /15 | 12 | 12 | 0 |
| Arène /15 | 11 | 13 | +2 |
| Profondeur /15 | 12 | 12 | 0 |
| Stabilité /10 | 7 | 8 | +1 |
| Finition /10 | 6 | 7 | +1 |

- **Plaisir 15 (+1)** : la première minute marche enfin : le joueur apparaît face à la créature, une flèche « suis la flèche » le guide, E lance le combat voulu, le combat a 3 attaques. Match bot en arène de 79 s, victoire nette. Freine encore : le combat reste du tour par tour simple et Ondrel de dos est toujours une boule bleue.
- **Clarté 12 (+2)** : G1 réglé, menu de 23 boutons -> 6 + « Plus ▼ », carnet par zone, invite « soigner » conditionnelle, écran de choix d'arène entier avec bouton fixe. Retirent des points : le texte du relais incohérent (E1), les conseils qui se superposent sur téléphone (E4, E5).
- **Beauté 12 (0)** : rien de cassé par la fusion (comparée avec et sans : images identiques à l'œil). Pas de gain : mêmes créatures superbes, mêmes boules de dos, arbres qui cachent les petits combattants.
- **Arène 13 (+2)** : flèches d'ennemis (rouges, avec la distance) et d'alliés (bleues) visibles aux 3 tailles ; caméra plus ouverte ; écran de choix complet ; Majestueux seul dans la fourchette. Reste : le 3e du relais ne joue jamais, 3 Majestueux ensemble à 92 %.
- **Profondeur 12 (0)** : inchangée (contenu énorme, mieux rangé par le carnet de zone et le menu).
- **Stabilité 8 (+1)** : appels de dessin -33 % au monde (295 contre 441), 63 en arène ; 0 erreur partout ; mais 4 300 maillages (6 700 avant : -36 %) et 235 000 triangles : encore lourd.
- **Finition 7 (+1)** : paquet Poki concaténé (29 fichiers, 3,5 Mo), choix d'arène réparé. Reste : incohérence de texte, 3 superpositions tactiles, bandeau de conseil qui cache la question du combat en paysage.

## Chantiers de eval-1

| Chantier | Verdict | Preuve |
|---|---|---|
| G1 première rencontre | **Réglé** | Départ orienté vers la créature (cap = direction, écart 0), invite « Appuie sur E pour affronter Lamelot (niv. 4) » dès 3,7 m (et rien d'autre avant), E ouvre le combat. d04_depart.png, e03_combat.png, a1.py. Limite : à 5 à 10 m aucune invite (voulu : la flèche guide). |
| G2 charge de la scène | **En partie** | Appels de dessin : accueil 519 (1 070 avant), monde 293 à 329 (250 à 750), arène 63 en match (130 à 600) ; sans fusion 441 au départ : -33 %. Mais maillages 4 144 à 4 360 (6 700), triangles 235 000 : seulement -36 % de maillages. Le rendu logiciel reste à ~10 i/s (rAF), non noté. |
| G3 chargement lourd | **En partie** | paquet-poki : 29 fichiers / 3,5 Mo (vérifié par le Codeur 320, non revérifié par moi) ; mais index.html garde 80 balises script ; chargement accueil 9 s (7 à 9 avant). |
| M1 combat lisible | **En partie** | Conseil en haut à gauche au bureau (ne cache plus rien), 3 attaques, caméra 3/4 : Tisonnet visible (e03_combat.png). Mais Ondrel de dos reste une boule bleue (t2_portrait_combat_ok.png) et en paysage le conseil couvre la question « Que doit faire ? » (t2_paysage_combat.png). |
| M2 ennemis en arène | **Réglé** | Flèches rouges + distance (« 44 m ») au bord (b_jeu_portrait.png, b_jeu_paysage.png), flèches d'alliés bleues, caméra plus haute. Pas de mini-carte. |
| M3 écran de choix coupé | **Réglé** | Titre « Arène » visible, bouton Commencer entièrement visible aux 3 tailles (goBot 612/640, 822/844, 372/390), indice « Fais défiler ». b_choix_bureau.png. Reste : le bas se superpose au texte (E3). |
| M4 menu 23 boutons | **Réglé** | 6 boutons + « Plus ▼ » (t2 : Reprendre, Équipe, Mes créatures, Carnet, Carte, Réglages, Plus). |
| M5 carnet 577 cases | **Réglé** (code) | Codeur 316 : carnet par zone ; je ne l'ai pas rouvert en capture (non revérifié). |
| M6 bandeaux portrait arène | **Réglé** | Cartes compactes de 132 px, chrono petit, Esquive à droite des portraits sans les couvrir (b_jeu_portrait.png). |
| M7 géant vu d'en haut | **Non revérifié en capture** | Le super de Rivetin niv. 50 est lisible (h2_super_1_a.png) ; Colossium dirigé non filmé (limite). |
| M8 départ face au mur | **Réglé** | cap vers la créature, invite « soigner » absente quand l'équipe est saine (invite vide au départ). |
| P2 aperçu 3D des cartes | **Réglé** (Codeur 316), non rouvert. |

## Points demandés

1. **Texte du relais incohérent : CONFIRMÉ.** L'écran de choix affiche « Chaque combattant a trois créatures qui se relaient : quand l'une est à bout de forces… la suivante la remplace. L'équipe qui a encore une créature en réserve gagne » puis « Tes créatures… (les 2 premières jouent, l'autre se repose) ». Le texte du mode vient de arene.js:1883 (en dur « trois »), l'autre de arene.js:529 (REG.relais.taille = 2). En match le 3e (Pousselin) ne joue jamais (« Poussx »).
2. **Majestueux seul contre 3 (niv. 50, 6 cartes, 800 matchs, deux séries) : 52 % (417/800 ; 54,5 % puis 49,8 %).** Dans la fourchette 50-60 mais en bas ; bruit ±3,5 points. Par forme (28 matchs chacune, bruit ±18) : Banquisor 21/57, Fulgalop 23/56, Chromérion 23/56 sont à ~40 %, Solgriffe 35/58 à 60 %. Titanor seul : 57/100. **3 Majestueux ensemble : 92/100 (le Codeur 319 en avait 85 %), toujours très favorable** (non réglé, jamais en jeu normal).
3. **Tempête d'acier (Supergiga, galerie [code retiré], Rivetin/Titanor/Colossium niv. 50)** : 3 supers lancées sur `index.html` (essai en arène), bandeau « Rivetin : Tempête d'acier », 0 erreur console, 0 pageerror (h2_super_*.png). Limite : seul Rivetin (le combattant dirigé) a été lancé ; Titanor et Colossium n'ont pas pu être dirigés (la touche 2/3 change le relais, pas le slot).
4. **Fusion du décor** : `FUSION_MONDE` n'est pas exposé en global (`window.FUSION_MONDE` = undefined dans l'essai, donc pas de `stats()` mesurable depuis la page). Visuel : mêmes images avec et sans (village du pré, village des carrières ; f2_fus_* contre f2_sans_*). Collisions : 3 003 obstacles dans les deux cas ; marche vers la maison arrêtée à z = -1,2 dans les deux. Course vers le sud 25 s : arrêt à z = 101 (fusion) contre 113 (sans) : écart de temps de rendu logiciel, pas de limite différente (invite « Admirer la vue » dans les deux) ; non prouvé plus finement. Appels 293 contre 441 au départ (-34 %), 329 contre 512 au village (-36 %). Rien de cassé.
5. **« Fuir » contre un géant** : **marche.** Contre Granitaure niv. 40, Titanor niv. 40, Colossium niv. 50 : bouton actif au premier tour, message « Tu t'éloignes doucement… », retour à l'état « pre » en moins de 1 s, équipe intacte, aucun combat relancé (g2.py). Limite : testé au premier tour seulement, pas après un coup reçu (le code jeu.js:1682 ne refuse que pendant une animation `occupe`).
6. **Bureau / portrait / paysage** : voir E4 à E6. Menu, choix de départ, monde, combat et arène tous utilisables au doigt, 0 erreur.

## ERREURS

### Bloquante
Aucune.

### Grave
Aucune nouvelle. (G1, G2 d'eval-1 sont réglé et en partie ; voir tableau.)

### Moyenne
**E1. Le texte de l'écran de choix d'arène se contredit.**
- Le joueur lit « trois créatures qui se relaient… la suivante la remplace » puis « les 2 premières jouent, l'autre se repose » ; il cherche à quel moment sa 3e va entrer, elle ne vient jamais, et elle est écrite « repos » d'un bout à l'autre.
- Pour un enfant de 8 ans : promesse non tenue, il pense que son match est bugué quand la 2e tombe et que le jeu s'arrête.
- Code : arene.js:1883 (texte du mode « trois créatures ») contre arene.js:529 (« les N premières jouent ») et REG.relais.taille = 2 (arene.js:285). Correctif : construire le texte avec REG.relais.taille, ou passer la taille à 3.

**E2. Le conseil de combat cache la question « Que doit faire… ? » en paysage tactile.** Bandeau jaune qui couvre le titre des attaques et la créature (t2_paysage_combat.png). Le joueur ne sait pas quoi toucher avant d'avoir tapé OK. Code : règle CSS `cb315` (jeu.js ~l.94) : n'a de règle compacte que pour le portrait.

**E3. L'écran de choix d'arène : le bas de la liste passe sous la barre « Commencer » et l'indice se superpose au texte** (b_choix_bureau.png : « Une seule créature par combattant… » coupée sous « Fais défiler »). Gênant, pas bloquant. Code : arene.js `.ar-bas` / `#ar-def` (Codeur 322).

**E4. Portrait : le conseil « Une créature t'attend… » couvre la mini-carte et les « Pièces : 15x » (t2_portrait_monde_ok.png).** Le joueur ne voit plus ses pièces au premier écran. Code : bandeau du guide (accueil.js, flèche-guide du Codeur 316) sans règle portrait.

**E5. Ondrel (et les créatures « rondes ») de dos en combat restent un gros disque bleu** (t2_portrait_combat_ok.png) : le joueur ne voit ni visage ni pattes de sa propre créature, la caméra 3/4 du Codeur 315 ne suffit pas pour la forme d'Ondrel. Code : caméra de combat jeu.js (décalage latéral 3,4 m).

### Petite
- **E6.** Le 3e du relais ne joue jamais mais gagne de l'XP (P1 d'eval-1, non traité).
- **E7.** Le conseil de départ du bureau (« Pour avancer… ») couvre le centre-bas de l'écran pendant que la créature est devant : il faut cliquer OK avant de voir (d04_depart.png).
- **E8.** À 5 à 10 m de la première créature l'invite est vide : seule la flèche en haut guide ; bien, mais un enfant qui ne lit pas la flèche ne sait pas qu'il doit s'approcher.
- **E9.** `FUSION_MONDE` non exposé : impossible de vérifier à la main combien de groupes sont fusionnés (le BUGS.md du Codeur 317 dit le contraire).
- **E10.** 3 Majestueux ensemble à 92 % : si un mode le permet un jour, trop facile.
- **E11.** La 3e créature (le « repos ») sur la mini-carte de portrait est grisée sans explication (« 3 Pousselin » en gris).

## 8 CHANTIERS (du plus rentable au moins)

1. **Texte de relais cohérent + 3e créature utile** (E1, E6) : écrire le texte à partir de REG.relais.taille, ou faire entrer la 3e ; XP seulement si elle a joué. +1 (clarté, arène). Très bon rapport : 5 lignes.
2. **Conseils qui ne cachent rien sur téléphone** (E2, E4, E7) : règles portrait ET paysage pour `cb315` et le bandeau guide, les placer en haut sous la mini-carte. +1 à +2 (clarté, finition).
3. **Alléger encore la scène** (G2) : 4 300 maillages restent construits ; masquer les sauvages et décors loin, instancier maisons et créatures ; viser < 2 500. +2 (stabilité, Poki).
4. **Combat d'exploration : voir sa créature** (E5) : caméra qui s'adapte à la forme (rond = plus haut et plus de face), animations d'attaque plus visibles. +1 à +2 (beauté, plaisir).
5. **Chargement différé** (G3) : charger modeles-majestueux.js et les familles rares après l'écran titre, minifier vraiment (renommage). +1 (stabilité).
6. **Mini-carte d'arène** (M2 reste) : en plus des flèches, un petit plan ; +1 (arène).
7. **Équilibrer les formes dans la queue** : Banquisor, Fulgalop, Chromérion ~40 % seuls, 3 Majestueux à 92 % ; +0,5 (arène).
8. **Exposer `FUSION_MONDE` + test automatique de collisions** (E9) : garantir que la fusion ne casse pas un mur ou une limite de zone à l'avenir. +0,5 (stabilité).

## Limites de cette évaluation
Rendu logiciel (10 i/s) : fluidité non notée. Colossium et Titanor dirigés en arène non filmés ; Fuir testé au premier tour seulement ; carnet de zone non rouvert ; limites de zones non prouvées au-delà de l'égalité des obstacles ; paquet-poki repris du rapport du Codeur 320 ; simulation : fourchette ±3,5 points sur 800 matchs.
