# Évaluation commerciale n°1 de Zoomiko — 68 / 100 (17/12)

Question posée : le jeu peut-il trouver des joueurs et rapporter, face au marché (Poki surtout) ?
Base : eval-8.md (95/100 technique), captures du Noteur 8 et des Codeurs 361/363, dossier du jeu (commit 3eb9446).

| Axe | Note |
|---|---|
| 1. Idée et attrait sur le marché | 12 / 15 |
| 2. Originalité et risque juridique | 6 / 10 |
| 3. Visuel et attrait des créatures | 9 / 15 |
| 4. Prise en main (30 premières secondes) | 8 / 10 |
| 5. Boucle de jeu et envie de revenir | 11 / 15 |
| 6. Contenu | 9 / 10 |
| 7. Gagner de l'argent | 6 / 10 |
| 8. Technique sur vrais appareils | 6 / 10 |
| 9. Public touché (langues) | 1 / 5 |

## Points gagnés / perdus
1. **Idée 12** : + créatures + arène en équipe, genres parmi les plus rentables, rares en 3D sur le web ; + matchs courts (3-6 min). − 3 : pas d'accroche à lui, on le décrit avec deux jeux connus.
2. **Originalité 6** : + noms inventés, 7 renommés, Colossal original. − 2 vocabulaire ligue / insigne / champion / centre de soins ; − 2 bouton « SUPER » à jauge comme le jeu d'arène connu (risque de refus Poki).
3. **Visuel 9** : + 3D simple propre, lisible, écrans soignés. − 4 créatures en formes de base (Colossium = pile de boîtes), alors que la créature fait vendre ; − 2 effets de super discrets.
4. **Prise en main 8** : + aides, « Quoi faire ? », « Maintenant ! », « Pourquoi tu as gagné », tactile / manette / clavier. − 1 menu Pause à 13 boutons ; − 1 aide « ZQSD » seulement.
5. **Envie de revenir 11** : + collection, évolution, trophées, échoppe, défis du jour, fidélité, Couronne. − 3 que des bots, pas de joueurs contre joueurs ; − 1 sauvegarde seulement dans le navigateur.
6. **Contenu 9** : + 577 créatures, 12 zones, villages, supers, 3 IA, équilibre mesuré. − 1 plus de 100 activités cachées qui alourdissent.
7. **Argent 6** : + SDK Poki bien placé (pub après match, vidéo pour doubler les pièces). − 4 seul revenu = pubs Poki ; version téléphone = gros travail.
8. **Technique 6** : + 0 erreur, mémoire stable, paquet 3,6 Mo. − 2 jamais testé sur vrai téléphone ni Safari, village ~160 000 triangles / 217 appels ; − 2 106 000 lignes, 160 fichiers, 94 scripts chargés en version de travail.
9. **Langues 1** : + 1 public enfant rassurant. − 4 français seulement.

## Décisions du propriétaire après cette note
Anglais maintenant (sélecteur FR/EN) ; Tournoi / médaille / maître / refuge ; SUPER → ULTIME ; créatures phares refaites et ultimes plus spectaculaires ; essai téléphone et Safari par le propriétaire.

## Chantiers commerciaux envoyés au Chef
1. Aide clavier ZQSD / WASD selon disposition — controles-arene.js.
2. Écran titre qui donne envie + images Poki — accueil.js, outils/capture-vignette.py (après les créatures phares).
3. Envie de collectionner (silhouettes « ? », compteur, éclat des rares) — collection.js, mescreatures.js.
4. Défi d'un ami sans serveur (code d'équipe) — defi-ami.js (+ ligne index.html par le Chef).
5. Premier match réussi (victoire > 85 % au tout premier) — arene-ia.js.
6. Paquet Poki sans activités cachées — outils/paquet-poki.py.
