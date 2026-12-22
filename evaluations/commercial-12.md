# Évaluation commerciale n°12 de Zoomiko — 90 / 100 (n°11 : 90 ; 0)

Commit noté : 69f6e1e.
Méthode : Playwright via le verrou.
- Intro en anglais à 3 et 12 s (horloge réelle).
- Galerie : 3 des créatures embellies cherchées par leur nom (Dingolin, Platyrive, Moufloroc).
- Nouveau joueur en espagnol sur téléphone, en paysage 844x390 et en portrait 390x844 : tutoriel étape 1, en texte normal puis en très grand texte (ts-2).

Console : 0 erreur. L'ancien code secret n'est pas écrit ici.

| Axe | n°11 | n°12 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 14 | 14 | 0 |
| 4. Prise en main | 10 | 10 | 0 |
| 5. Envie de revenir | 15 | 15 | 0 |
| 6. Contenu | 10 | 10 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 9 | 9 | 0 |
| 9. Langues | 5 | 5 | 0 |

## Vérifié et réglé
- **E21 réglé** : l'intro en anglais dit « Walk: W A S D, arrows or joystick. », comme les touches dessinées au-dessus.
- **Panneau du photographe caché pendant l'intro** : à 3 s, le bord droit est dégagé, et on voit le village, Prune et Tisonnet.
- **Chevauchements sur téléphone** : rien ne se chevauche, ni en portrait ni en paysage, en texte normal comme en très grand texte. Le tutoriel, « Saltar el tutorial », le joystick (cerclé en jaune, avec une flèche), les touches P/B/C/M/O, V et E, la mini-carte et le lieu ont chacun leur place. En paysage avec le très grand texte, la bulle du tutoriel devient étroite et haute, mais elle reste lisible.
- **Créatures embellies** : visibles dans la galerie (Dingolin, Platyrive). Je ne peux pas comparer avec l'avant sur ces petites vignettes. Ce travail est utile, mais il ne change pas la note de l'axe Visuel, qui dépend surtout du trio et des créatures phares.

## Pourquoi la note ne bouge pas
Ces corrections finissent le polissage de points déjà comptés. Les seuls points encore possibles sont ceux de la note n°11 :
- **Technique** : un essai sur un vrai téléphone, s'il est fluide.
- **Idée et Originalité** : une accroche propre au jeu.
- **Argent** : un nouveau modèle de revenu (le propriétaire a dit non à la 2e vidéo).

## Erreurs
- **E19 (moyenne), toujours ouvert** : le code secret de la galerie doit être remplacé par un nouveau code choisi par le propriétaire. L'actuel reste lisible dans l'historique public. En attente de son choix.
- **E22 (petite) : deux messages à la fois pour un nouveau joueur.** Dans les 4 premières secondes d'une nouvelle partie, la notification « ★ Desafíos del día : Te esperan 3 desafíos nuevos (menú, Más, Desafíos del día) » s'affiche en même temps que l'étape 1 du tutoriel. En portrait, elle est empilée juste au-dessus. Le joueur doit lire deux choses, et la notification l'envoie vers un menu dont le tutoriel ne parle pas encore. Correction : pas de notification des défis du jour tant que le tutoriel est actif (`TUTO.actif()`), comme pour les conseils. Fichier : celui qui pose cette notification (à trouver, sans doute `defis-jour.js` ou `menu.js`).
- **Remarque (sans point perdu) : paysage sur téléphone.** Avec le tutoriel, la barre des défis et le panneau du lieu, la moitié haute de l'écran est couverte pendant le début. Une fois la notification partie (E22), c'est acceptable.

## Chantiers commerciaux
1. **E22** — le fichier de la notification des défis du jour, seul : rien pendant le tutoriel.
2. **E19** — `galerie.html` seul, dès que le propriétaire a choisi son nouveau code.
3. **Essai sur un vrai téléphone par le propriétaire** : intro, tutoriel tactile, Port-Brume, colline du fjord.
4. **Accroche (plus tard)** : à décider avec le propriétaire.
