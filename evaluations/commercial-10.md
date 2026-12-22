# Évaluation commerciale n°10 de Zoomiko — 88 / 100 (n°9 : 87 ; +1)

Commit noté : 39ed6d8. **Mondes 2 et 3 ouverts : ils comptent maintenant dans la note.** Décisions du propriétaire (21/12) : pas de 2e vidéo récompensée, pas de modèle de langue téléchargé.
Méthode : Playwright via le verrou, nouveau joueur en anglais :
- introduction regardée à 4, 18 et 35 s, puis passée ;
- tutoriel (étape 1, puis « passer ») ;
- aide « ? Ask a question » (touche T) et 3 questions en anglais ;
- récompenses du jour, marchand, conditions du bateau ;
- galerie en anglais.

Le code (`galerie.html`, `outils/paquet-poki.py`) a été lu pour le code secret et le paquet Poki. Console : 0 erreur.

| Axe | n°9 | n°10 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 14 | 14 | 0 |
| 4. Prise en main | 9 | 9 | 0 (+1 −1) |
| 5. Envie de revenir | 14 | 15 | +1 |
| 6. Contenu | 9 | 10 | +1 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 9 | 9 | 0 |
| 9. Langues | 5 | 4 | −1 |

## Points gagnés
- **Contenu +1 (10/10)** : 3 mondes ouverts, 721 créatures, un marchand, des Tournois et des gardiens jusqu'au Colossium. Le bateau reste bien verrouillé tant que le Tournoi du monde d'avant n'est pas gagné (« First win the Tournament of the first world: the captain will take you! »). Il y a de quoi jouer des dizaines d'heures.
- **Envie de revenir +1 (15/15)** :
  - **Récompenses du jour** : un calendrier de 7 cases, visible à l'avance, avec un jour 7 attirant (halo doré et très bon panier). Un jour raté ne fait rien perdre, ce qui est sain pour des enfants.
  - **Marchand** : il donne un but d'épargne. Ses 5 offres du jour coûtent de 2 500 à 9 500 pièces et sont présentées clairement (« You are missing 2 650 coins »).
  - **Mondes 2 et 3** : ils donnent un horizon.
- **Prise en main +1** : le tutoriel est très lisible : « Tutorial 1/9 », une flèche « 8 m » vers la lumière dorée, une colonne de lumière dans le monde et « Skip the tutorial » toujours visible. Le guide Noisette se désactive, et l'aide « ? » répond sans inventer.

## Points perdus
- **Prise en main −1 : l'introduction de 56 s avant de jouer.** Sur Poki, le temps entre le clic et le premier vrai geste compte beaucoup : beaucoup de joueurs partent dans les 30 premières secondes. Le bouton « Skip » est bien visible, mais un enfant attend souvent sans oser passer. Introduction (56 s), choix de la créature puis tutoriel de 9 étapes : on joue vraiment au bout d'environ 2 minutes.
  - Dans mes images, le logo « Zoomiko » est transparent et passe derrière les arbres, et le trio est petit au milieu des troncs.
  - En rendu logiciel, la phrase « Welcome to the world of Zoomiko! » reste affichée de 4 s à au moins 35 s (barre de progression à environ 10 %). L'intro avance donc au rythme des images dessinées, pas de l'horloge. Sur un appareil lent, elle durera bien plus de 56 s.
- **Langues −1 (4/5) :**
  - **E17. La galerie, en anglais, est à moitié en français** : « 721 créatures », « Chercher une créature… », « Tri : numéro », « grande forme », « Force », « Retour au jeu », « Préparation des modèles 3D… ». La raison qui grise une créature d'un autre monde est aussi écrite en dur en français (`raisonGrise`).
  - **E18. L'aide « ? Ask a question » répond en français à un joueur anglais**, et elle ne comprend pas l'anglais : « how do I catch a creature? » donne « Je ne sais pas ça… », et « where is the boat? » donne « Je ne parle que de Zoomiko ! ». Le bandeau « The helper answers in French for now » est honnête, mais un joueur anglais, espagnol ou portugais trouve un bouton qui ne marche pas pour lui. C'est en cours chez le Chef.

## Ce qui ne bouge pas
- **Argent 6** : le propriétaire a refusé la 2e vidéo récompensée, c'est son choix (public d'enfants). Les récompenses du jour font revenir les joueurs, donc plus de pauses publicitaires Poki, mais sans nouvel emplacement de pub l'axe reste à 6. C'est le plafond de cet axe tant qu'il n'y a pas d'autre forme de revenu.
- **Idée 13, Originalité 8** : l'introduction pose bien le contexte (village, Prune, 9 médailles, Tournoi), mais l'accroche reste « créatures + arène ».

## Erreurs
- **E17 (moyenne)** — `galerie.html` : passer par `tt()` tous les textes visibles (titre du compte, recherche, tri, « grande forme », « Force », « Retour au jeu », préparation des modèles, `raisonGrise`) et ajouter leurs traductions anglaise, espagnole et portugaise.
- **E18 (moyenne, en cours)** — `aide-ia.js` + données : en attendant les réponses en anglais, espagnol et portugais, cacher « ? Pose une question » (menu, touche T, étape 8 du tutoriel) hors du français. C'est mieux qu'un bouton qui répond dans une autre langue.
- **E19 (moyenne, commerciale). Le code secret est en clair** : `galerie.html`, ligne 539, `CODE_SECRET = "[code retiré]"`, dans un dépôt public. Il ouvre « Avoir des créatures » : n'importe quelle créature jusqu'au niveau 50, écrite dans la vraie sauvegarde. Un tel code finit sur YouTube et dans les cours d'école, et il vide de son sens le marchand (9 500 pièces), les captures et les Tournois. La galerie n'est pas dans le paquet Poki par défaut (`paquet-poki.py`, sans `--galerie`), donc le risque est surtout sur la version publique du dépôt. Correction : ne garder ce mode que hors ligne (adresse spéciale non publiée, ou fichier non commité), ou au minimum comparer une empreinte du code au lieu du texte.
- **E20 (à vérifier) : le bouton « Galerie des créatures » dans le paquet Poki.** L'accueil ouvre `galerie.html` dans un nouvel onglet (`accueil.js`, ligne 275). Sans `--galerie`, la page n'est pas dans le paquet : le lien est mort. Avec `--galerie`, c'est une ouverture d'onglet hors du jeu, mal vue sur Poki. Correction : cacher ce bouton dans le paquet Poki (ou ouvrir la galerie dans le jeu).
- **Petit point pour un public d'enfants** : dans les récompenses du jour, l'icône des soins est une gélule 💊. Un cœur ou une baie conviendrait mieux à des enfants. Fichier : `recompenses-jour.js`.

## Chantiers commerciaux
1. **Introduction plus courte avant de jouer** — `intro.js` seul. Viser environ 15 à 20 s au premier lancement : logo, trio, Colossium, « Welcome ». Mettre les gestes de base dans le tutoriel, qui les montre déjà. Faire avancer l'intro au rythme de l'horloge, pas des images. Garder « Revoir l'introduction » pour la version longue. Logo bien opaque et au-dessus des arbres.
2. **E17** — `galerie.html` + un fichier de langue nouveau (`langue-galerie.js`).
3. **E18** — `aide-ia.js` (cacher hors du français tant que la traduction n'est pas prête) ; ne pas toucher aux données en cours.
4. **E19** — `galerie.html` (code secret) : à faire par un autre Codeur que celui d'E17, après lui, pour ne pas toucher le même fichier en même temps.
5. **E20** — `accueil.js` + `outils/paquet-poki.py` : cacher le bouton de la galerie dans le paquet.
6. **Icône des soins** — `recompenses-jour.js` seul.
