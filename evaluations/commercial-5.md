# Évaluation commerciale n°5 de Zoomiko — 80 / 100 (n°4 : 79 ; +1)

Commit noté : a7b49ed. Mondes 2 et 3 toujours fermés : non notés.
Méthode : Playwright via le verrou, anglais. Bureau 1000x640 : nouvelle partie, journal (relevés à 2, 6, 12, 20 s), défi d'un ami, arène au départ. Portrait 390x844 : ouverture d'un lien `index.html?defi=CODE` par un nouveau joueur. Console : 0 erreur.

| Axe | n°4 | n°5 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 12 | 12 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 12 | 12 | 0 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 12 | 13 | +1 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 7 | 7 | 0 |
| 9. Langues | 4 | 4 | 0 |

## Points gagnés
- **Envie de revenir +1** : le journal est enfin une vraie vitrine (E7 et E8 réglés) : la créature attrapée apparaît en couleur sur le fond de son élément, toutes les inconnues ont leur silhouette (n° 055 à 060 et 117 compris). Le défi d'un ami a un bouton « Partager » et un lien. Pas plus : voir E10, le lien ne fait encore rien pour un nouveau joueur.

## Vérifié et réglé
- **E6** : la flèche de l'allié (« 10 m ») est au-dessus de la barre d'aide.
- **E7, E8** : voir plus haut. Les cases visibles sont dessinées d'abord, les autres ensuite.
- **E9, voyage par l'accueil** : non revérifiés en jeu (mondes fermés) ; je me fie au commit.

## Erreurs
- **E10 (moyenne, commerciale). Le lien de défi n'accueille pas le nouveau joueur.** Un ami qui ouvre `?defi=CODE` sans partie arrive sur l'écran titre normal, sans rien qui parle du défi. Le code est retiré de l'adresse et gardé seulement en mémoire : s'il recharge la page ou revient plus tard, le défi est perdu. Or c'est exactement le joueur qu'on veut gagner (le lien est la seule « pub » gratuite du jeu). Fichier : `defi-ami.js` seul. Correction : bandeau sur l'accueil « Un ami te lance un défi ! Choisis ta première créature, puis affronte son équipe », garder le code (localStorage) jusqu'à ce que le défi soit ouvert ; ouvrir le défi dès la fin du tout premier tutoriel.
- **E11 (petite, à vérifier sur appareil). Le journal se dessine lentement en rendu logiciel** : 4 images à 2 s, 20 à 6 s, 24 à 12 s (les 24 cases visibles). Sur une vraie carte graphique, ce sera sans doute bien plus rapide. À regarder pendant l'essai du propriétaire sur téléphone ; si c'est lent, garder les images déjà faites d'une ouverture à l'autre (`carnet.js`).

## Chantiers commerciaux
1. **E10** — `defi-ami.js` seul. C'est le plus rentable des chantiers restants : chaque partage peut amener un nouveau joueur.
2. **Écran titre qui donne envie + images de la page Poki** — `accueil.js`, `outils/capture-vignette.py` (les créatures phares sont faites).
3. **Espagnol** — `langue-es-*.js` + sélecteur dans `langue.js`.
4. **Avant l'ouverture des mondes** : je ferai une note dédiée en mode essai (voyage, monde 2, monde 3, fin avec Colossium) dès que tu me dis qu'ils sont prêts.
