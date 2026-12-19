# Évaluation commerciale n°2 de Zoomiko — 75 / 100 (n°1 : 68 ; +7)

Commit noté : 6f6ceea (vocabulaire, langue FR/EN, anglais groupe 1) + 2e653ff.
Méthode : Playwright via le verrou, dossier de travail du 17/12 vers 22 h (des changements non commités des Codeurs en cours étaient présents, dont les visages des créatures de départ). `?langue=en` : accueil (bureau + portrait), choix de la 1re créature, début, monde, Pause, arène avant / pendant. Recherche automatique de mots français dans les textes visibles. Console : 0 erreur.

| Axe | n°1 | n°2 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 12 | 12 | 0 |
| 2. Originalité et risque juridique | 6 | 8 | +2 |
| 3. Visuel et créatures | 9 | 10 | +1 |
| 4. Prise en main | 8 | 9 | +1 |
| 5. Envie de revenir | 11 | 11 | 0 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 6 | 7 | +1 |
| 9. Langues | 1 | 3 | +2 |

## Points gagnés
- **Originalité +2** : Tournoi, médaille, maître, refuge de soins, ULTIME, « redoutable » : le vocabulaire proche de la série a disparu des écrans vus (« Tournament arena », « ULTIMATE »). Reste −2 : le jeu se décrit encore par deux jeux connus (accroche à trouver, axe 1).
- **Visuel +1** : les trois créatures de départ ont maintenant un vrai visage (yeux, museau, expression) ; l'écran titre montre Colossium et un groupe de créatures : il donne envie. Reste −5 : la plupart des créatures restent en formes de base, effets d'ultime discrets.
- **Prise en main +1** : en anglais, « W A S D » s'affiche dans la barre d'aide et en arène ; menu Pause en paysage réglé (2e653ff). Reste −1 : voir E1.
- **Technique +1** : moins de 150 000 triangles à tous les départs. Reste −3 : aucun essai sur vrai téléphone / Safari ; code très lourd.
- **Langues +2** : système propre (traduction automatique du DOM, `tr()`, langue du navigateur par défaut, pastille Français / English sur l'accueil). Accueil, choix, menus, Pause, arène : 100 % anglais. Reste −2 : monde, histoire, dialogues, fiches pas encore traduits (groupes suivants).

## Points non gagnés
- **Envie de revenir 11** : défi d'un ami pas encore chargé ; toujours que des bots.
- **Argent 6** et **Idée 12** : rien de nouveau ici (normal).

## Erreurs vues
- **E1 (moyenne). Conseil de début mélangé FR/EN** : « To move, use Z Q S D ou les flèches. To turn the view, move the mouse. Maintiens Maj pour courir. » Deux problèmes : morceaux français et « Z Q S D » alors que la barre d'en bas dit « W A S D ». Le texte est construit avec `TOUCHES.deplacement()` ; fichiers : `conseils.js` (ou `aide.js` / `jeu.js`, là où ce conseil est construit) + dictionnaire anglais. C'est le PREMIER texte qu'un joueur anglais lit : très visible.
- **E2 (petite). Arène, écran avant le match** : la règle « Chaque combattant joue avec deux créatures qui se relaient… » reste en français. Le dictionnaire a un modèle avec `{w}`, mais le texte affiché ne correspond pas (`arene.js` ligne ~1993, nombre écrit en lettres). Fichier : `langue-en-1.js` (ajouter le texte entier pour 2 et 3) ou construire le texte avec `tr()`.
- **E3 (petite). « Them » pour l'équipe adverse** : maladroit en anglais. Mieux : « Foe » / « Rival ». Fichier : `langue-en-1.js` (ligne ~337).
- **E4 (à vérifier). Arène, 6 s après le départ (bureau)** : la capture montre surtout le sol ; ma créature n'est pas visible sous son marqueur jaune (dans un buisson ? caméra ?). À confirmer avant toute correction : pour un nouveau joueur, voir SA créature tout de suite est essentiel.

## Chantiers commerciaux pour la suite
1. **E1 + E2 + E3** : textes anglais de début et d'arène — `conseils.js` (+ fichier où le conseil est construit), `langue-en-1.js`. Cible : 0 mot français sur les 5 premières minutes en anglais (vérifier avec `LANGUE.manquants()`).
2. **E4** : vérifier que la créature du joueur se voit au départ d'arène aux 3 formats (captures 0 s, 3 s, 6 s) ; sinon caméra ou contour visible quand elle est cachée — `arene.js` (après les Codeurs en cours).
3. Chantiers déjà prévus (ordre du Chef) : défi d'un ami chargé, clavier, collection, premier match, ultimes spectaculaires, écran titre.
