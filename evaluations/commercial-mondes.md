# Évaluation commerciale dédiée : mondes 2 et 3 (mode essai) — commit 07ea032

## VERDICT : PRÊTS À OUVRIR (avec 2 réserves non bloquantes)

Si on ouvre les mondes, la note commerciale passe à environ **86 / 100** (+1 idée : le jeu a un but et une fin qu'on peut dire en une phrase ; +1 envie de revenir : un nouveau monde à atteindre après le Tournoi 1).

## Méthode
Playwright via le verrou, anglais, bureau 1000x640, `?essai-mondes=1`. Nouvelle partie, puis `BATEAU.partir(2)`, marche dans le monde 2, puis `BATEAU.partir(3)`, marche dans le monde 3, puis `COLOSSAUX_FIN.ouvrirFin()` (écran de fin forcé). Pour la difficulté, je me fie aux mesures du Codeur 421 (BUGS.md, simulateur) : je n'ai pas rejoué les combats moi-même. **Console : 0 erreur.** Aucun mot français dans les écrans anglais vus.

## Ce qui est prêt
- **Voyage** : bel écran de mer (bateau, soleil, « Sailing to the Sun Islands! », une phrase « Le savais-tu ? »), environ 6 s, **sans repasser par l'accueil** (vérifié pour les deux mondes).
- **Monde 2 (îles Soleil)** : très réussi. Lagon turquoise, plage, palmiers penchés, îlot au loin, volcan qui fume. Très différent du monde 1 : on a envie d'explorer. Zones en anglais (« the lagoon »).
- **Monde 3 (Cimes Boréales)** : le village de Port-Brume est joli et vivant (maisons colorées sous la neige, phare rouge et blanc, habitants, panneaux).
- **Fin** : écran chaleureux, « Well done, you did it! », récapitulatif clair (mondes, Tournois, médailles, créatures, gardiens), « Keep on adventuring » et « Watch the credits » : on peut continuer à jouer. Pas de fin qui fait peur ni qui bloque.
- **Difficulté (simulée)** : plus aucun combat impossible (Tournoi 2, dernier combat : de 0 % à 60 % au 1er essai, 1,8 essai en moyenne) ; Engrenot capturé en environ 1,3 essai. Pour un jeu d'enfant, c'est la bonne direction.
- **Garde-fous** : le bateau n'emmène pas au monde 2 avant le Tournoi 1. Peu de joueurs arriveront tout de suite : ouvrir n'est pas risqué.

## Réserves (non bloquantes)
- **R1. Monde 3 trop facile avec Engrenot** (constat du Chef et du Codeur 421). Trop facile gêne moins un enfant que trop dur : on peut ouvrir et régler ensuite. Fichier : `histoire-mondes.js` (niveaux du monde 3) ou `colossaux-fin.js` (Engrenot moins fort une fois capturé, par exemple un niveau plafonné).
- **R2. La toundra est vide** : en sortant du village, la caméra ne montre qu'une grande pente grise et lisse, sans arbre, rocher, herbe ni animal (capture `c7_m3_nuit.png`, 6 s de course). Après le beau monde 2, ça déçoit. Fichier : `decor-boreal.js` : touffes d'herbe sèche, rochers, bouleaux nains, traces dans la neige, quelques congères.

## À surveiller
- **Appels de dessin** : monde 2 = 228 à 240 appels, 137 000 à 142 000 triangles ; monde 3 = 233 appels, environ 100 000 triangles. C'est au-dessus de la cible des 200 appels du monde 1 : à regarder pendant l'essai du propriétaire sur téléphone (`decor-iles.js`, `villages-mondes.js`).
- **Difficulté réelle** : le simulateur n'a ni Coups parfaits, ni objets, ni météo (limite écrite par le Codeur 421). Il faudra une vraie partie d'enfant, ou le propriétaire, pour confirmer.
- **Aurores** : je ne les ai pas vues (je n'ai pas réussi à mettre la nuit en mode essai). Non noté.

## Chantiers
1. **R2** — `decor-boreal.js` seul : peupler la toundra.
2. **R1** — `histoire-mondes.js` seul (ou `colossaux-fin.js` seul).
3. Après l'ouverture : la note commerciale normale reprend (n°7).
