# Évaluation commerciale n°4 de Zoomiko — 79 / 100 (n°3 : 78 ; +1)

Commit noté : 35ffee2 (avec 5405cc2 silhouettes du carnet, 33830f8 accessibilité).
Méthode : Playwright via le verrou, anglais, bureau 1000x640. Monde 1 : nouvelle partie, journal (C). Mondes 2 et 3 : lecture du code (mondes.js, bateau.js, colossaux-fin.js, monde-profil.js, CONCEPTION-MONDES.md) + un coup d'œil au monde 2 en mode essai local (`?essai-mondes=1`, `MONDES.voyager(2)`). Console : 0 erreur.

| Axe | n°3 | n°4 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 12 | 12 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 11 | 12 | +1 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 12 | 12 | 0 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 7 | 7 | 0 |
| 9. Langues | 4 | 4 | 0 |

## Points gagnés
- **Visuel +1 (journal, E5 réglé)** : les cases inconnues ont maintenant une silhouette sombre sur le fond de leur élément (vert Plante, bleu Eau, gris Pierre…). L'écran donne enfin envie de remplir la grille. Reste −3 : voir E7 et E8 ; la masse des créatures reste simple.

## Ce qui n'est pas encore noté (mondes fermés)
Les mondes 2 et 3 ne sont pas visibles pour un joueur : je ne les note pas. Ce que j'en pense pour la suite :
- **Bon commercialement** : un vrai fil jusqu'à une fin (Tournoi → gardien → monde suivant → Colossium au sommet → écran de fin, puis jeu libre). C'est ce qui manquait pour décrire le jeu en une phrase avec un but : « Traverse trois mondes et réveille le grand Colossium ». Gain probable à l'ouverture : **+1 idée, +1 envie de revenir** ; le contenu est déjà haut.
- **Monde 2 vu en essai** : volcan fumant, palmiers, couleurs chaudes, ciel bleu : très différent du monde 1, ça donne envie (capture `c4_monde2_a.png`). 171 appels de dessin / 96 000 triangles : plus léger que le monde 1. Le changement de monde recharge la page (environ 10 s ici) : à cacher derrière l'écran de voyage en mer.
- **Bonne garde** : bateau fermé sans le Tournoi du monde 1, gardiens jamais perdus, capture garantie à force d'essais : pas de blocage pour un enfant.

## Erreurs
- **E7 (moyenne). Journal : la créature attrapée a MOINS d'image que les inconnues.** Tisonnet (attrapé) n'a qu'un nom sur fond blanc, alors que les créatures jamais vues ont une belle silhouette colorée. La récompense est à l'envers. Fichier : `carnet.js` : montrer la créature en couleur (miniature ou même dessin que la silhouette, mais coloré) dès qu'elle est vue ou attrapée.
- **E8 (petite, à vérifier). Certaines cases n'ont pas de silhouette** (n° 055, 056, 059, 060, 117 sur la capture, fond coloré mais vide). Peut-être un dessin progressif pas fini au moment de la capture (1,8 s). Fichier : `carnet.js`. Vérifier sur 3 s, puis sur toute la liste.
- **E9 (petite, monde 2, avant l'ouverture). Nom de zone en français dans la version anglaise** : « Port-Palmier · le lagon ». Fichier : `langue-en-mondes.js` (noms de zones des mondes 2 et 3 ; garder Port-Palmier, traduire « le lagon » → « the lagoon », etc.).

## Chantiers commerciaux
1. **E7 + E8** — `carnet.js` seul. Créatures vues / attrapées en couleur, toutes les inconnues avec silhouette.
2. **E9** — `langue-en-mondes.js`, `langue-en-monde3.js` : toutes les zones et villages des mondes 2 et 3, vérifiés avec `LANGUE.manquants()` en mode essai.
3. **Avant l'ouverture des mondes** : l'écran de voyage en mer doit couvrir tout le rechargement (pas d'écran blanc ni d'accueil entre deux) — `bateau.js`.
4. Toujours prévus : partage du défi d'un ami (lien), E6 (marqueur sous la barre d'aide), écran titre, puis espagnol / portugais.
