# Évaluation commerciale n°3 de Zoomiko — 78 / 100 (n°2 : 75 ; +3)

Commit noté : 5433350 (avec 533847c, 558e3a7, 4892349, df987d6).
Méthode : Playwright via le verrou, `?langue=en&langue_manquants=1`, bureau 1000x640 : nouvelle partie, dialogue de début, monde, journal (C), touches (T), défi d'un ami, arène (avant, 0 s, 3 s, 6 s). Console : 0 erreur. Recherche de mots français visibles : **0 sur tous les écrans vus** ; `LANGUE.manquants()` ne liste que des phrases déjà en anglais et des noms inventés (faux positifs).

| Axe | n°2 | n°3 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 12 | 12 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 10 | 11 | +1 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 11 | 12 | +1 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 7 | 7 | 0 |
| 9. Langues | 3 | 4 | +1 |

## Points gagnés
- **Visuel +1** : créatures phares refaites avec visages (départs, Majestueux) et ultimes plus spectaculaires (commit 533847c ; je n'ai pas capturé d'ultime, je me fie au commit). Tisonnet en arène est lisible et mignon. Reste −4 : la masse des 577 créatures reste simple ; le journal est une grille de cases « ??? » vides (voir E5).
- **Envie de revenir +1** : défi d'un ami propre et clair (code 4x4, « Copy », rien de personnel, récompense limitée). Pas +2 : il faut recopier 16 signes à la main, c'est un frein pour un enfant (voir chantier 2).
- **Langues +1** : anglais complet sur tout ce que j'ai vu (dialogue de Prune, journal, défi, arène, conseils). E1, E2, E3 réglés (« To move, use W A S D or the arrow keys », règle du relais traduite, « Rival »). Reste −1 : deux langues seulement ; espagnol et portugais sont de très gros publics sur les sites de jeux web.

## Points non gagnés
- **Prise en main 9** : premier match plus doux non mesuré par moi ; le journal a 3 rangées d'onglets + 10 filtres : dense pour un enfant.
- **Idée 12** : les trois mondes (CONCEPTION-MONDES.md) sont un projet, pas encore noté. Commercialement, c'est surtout du contenu (axe 6, déjà haut) : ils ne règlent pas l'accroche.
- **Technique 7** : gel près de la tour réglé, 0 erreur ; toujours pas d'essai sur vrai téléphone / Safari.

## Erreurs
- **E4 : non reproduite.** Créature du joueur bien visible à 0 s, 3 s, 6 s (capture : Tisonnet au centre de son cercle jaune). La fois précédente, elle était sans doute dans un buisson. À classer.
- **E5 (moyenne, commerciale). Journal = grille de « ??? »** : 576 cases blanches identiques sur 577. C'est l'écran qui doit donner envie de collectionner, et il n'en donne pas. Fichier : `carnet.js` (lignes ~242 et ~280). Montrer une silhouette sombre de la créature (vue seulement de loin) ou au moins la couleur de son élément ; éclat sur les rares.
- **E6 (petite). Arène : le marqueur d'un allié hors écran (« 10 m ») passe sous la barre d'aide du bas** (capture 0 s). Fichier : là où sont placés les marqueurs de bord (`arene.js`) ou la barre d'aide (`controles-arene.js`) : garder les marqueurs au-dessus de la barre.

## Chantiers commerciaux
1. **E5, silhouettes du journal** — `carnet.js` seul (remplace l'ancien chantier 3, qui citait collection.js / mescreatures.js : c'est carnet.js qui dessine la grille). Silhouette ou teinte de l'élément, compteur « 1 / 577 » déjà là, éclat des rares.
2. **Défi d'un ami en un geste** — `defi-ami.js` + `langue-en-defi.js`. Bouton « Partager » (navigator.share quand il existe, sinon copier un lien `index.html?defi=XXXX-…`) ; ouvrir ce lien lance directement l'écran du défi avec le code rempli. Attention Poki : le lien doit pointer vers la page du jeu ; à vérifier avant publication.
3. **E6** — `arene.js` ou `controles-arene.js` (un seul des deux), après les Codeurs en cours.
4. **Plus tard : espagnol puis portugais** — nouveaux fichiers `langue-es-*.js`, `langue-pt-*.js` + sélecteur dans `langue.js`. +1 langues chacun environ.
5. Toujours prévus : écran titre, clavier selon disposition (le titre et l'aide anglais sont déjà en WASD : ce chantier devient petit).

## Projet noté pour plus tard
Trois mondes (îles Soleil, Cimes Boréales) : bon pour le contenu et la durée de vie ; poids prévu +400 Ko de scripts, à garder sous contrôle pour le chargement Poki.
