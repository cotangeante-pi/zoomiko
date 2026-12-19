# Évaluation commerciale n°6 de Zoomiko — 84 / 100 (n°5 : 80 ; +4)

Commit noté : 0daa39c. Mondes 2 et 3 toujours fermés : non notés.
Méthode : Playwright via le verrou. Espagnol (bureau) : accueil, choix, dialogue, monde, journal. Lien `?defi=CODE` (portrait 390x844) : accueil puis rechargement. Accueil en paysage téléphone (844x390). Vignettes de `vignettes-poki/` regardées une à une. Console : 0 erreur. Aucun mot français ni anglais trouvé dans les écrans espagnols vus.

| Axe | n°5 | n°6 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 12 | 13 | +1 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 12 | 13 | +1 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 13 | 14 | +1 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 7 | 7 | 0 |
| 9. Langues | 4 | 5 | +1 |

## Points gagnés
- **Idée +1** : l'écran titre dit enfin ce qu'est le jeu en un coup d'œil : logo chaleureux, phrase dans un ruban, trio de départ qui regarde le joueur, Colossium en fond. Reste −2 : l'accroche reste « créatures + arène ».
- **Visuel +1** : le trio de départ a des visages expressifs et mignons (gros yeux, moustaches, joues). Les vignettes Poki existent. Reste −2 : cadrage des vignettes (E13), créatures moins travaillées hors des phares.
- **Envie de revenir +1 (E10 réglé)** : un nouveau joueur qui ouvre le lien voit « A friend challenges you! Pick your first creature, then face their team. », et le bandeau reste après un rechargement. Le partage devient une vraie porte d'entrée gratuite.
- **Langues +1 (5/5)** : français, anglais, espagnol complets sur les écrans vus (accueil, choix, dialogue de Prune, conseils, journal), voix espagnole. Ces trois langues couvrent une très grande part du public des sites de jeux web.

## Erreurs
- **E12 (moyenne). Accueil en paysage sur téléphone (844x390)** : le logo est coupé en haut et passe derrière le sélecteur de langue ; le trio de départ est caché derrière les boutons ; « Creature gallery » sort de l'écran sans indice. Sur Poki, beaucoup de joueurs sur téléphone jouent couchés : c'est leur premier écran. Fichier : `accueil.js`. Correction : en paysage bas, logo plus petit à gauche, boutons en colonne à gauche et trio à droite (comme au bureau), ou liste défilante avec indice.
- **E13 (moyenne, commerciale). Vignettes Poki mal cadrées** : la moitié basse n'est que de l'herbe vide ; Colossium n'est visible que par ses jambes, coupé en haut ; le lion est coupé au bord droit ; un feuillage sombre mange le coin en haut à gauche. Une vignette doit être pleine : créatures en gros plan qui remplissent le cadre, fond lumineux, contraste fort, si possible une action (une ultime en arène). Fichier : `outils/capture-vignette.py` (position de la caméra, zoom, choix de la scène). Refaire les 3 formats x 3 langues.

## Chantiers commerciaux
1. **E12** — `accueil.js` seul. Vérifier aux 3 formats (bureau, portrait, paysage 844x390) : logo entier, trio visible, tous les boutons atteignables.
2. **E13** — `outils/capture-vignette.py` seul (+ nouvelles images dans `vignettes-poki/`). Deux propositions par format : « trio en gros plan » et « moment d'arène avec ultime ».
3. **Monétisation (axe 7, le plus bas)** : l'axe reste à 6 car tout le revenu dépend des pubs Poki. Idée simple, sans payer : un 2e emplacement de vidéo récompensée bien placé (par exemple « regarder une vidéo pour un panier de plus » quand on n'en a plus devant une créature rare), plafonné et facultatif. Fichiers : `poki.js` + l'endroit où l'on manque de paniers (à trouver ; un seul fichier par Codeur). À valider avec le propriétaire : public enfant.
4. **Note mondes** : dès que la difficulté des mondes 2 et 3 est mesurée, je fais une note dédiée en mode essai.
