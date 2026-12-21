# Évaluation commerciale n°9 de Zoomiko — 87 / 100 (n°8 : 87 ; 0)

Commit noté : 8c8d7a3. Mondes 2 et 3 toujours fermés : ils ne comptent pas dans la note.
Méthode : Playwright via le verrou. Partie lancée en anglais, puis passée en portugais et en espagnol pendant le jeu. Monde 3 en mode essai : arrivée et 4 endroits, chaque fois avec 2,5 s de marche. Soins de la boutique comparés au code du combat. Console : 0 erreur.

| Axe | n°8 | n°9 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 14 | 14 | 0 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 14 | 14 | 0 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 9 | 9 | 0 |
| 9. Langues | 5 | 5 | 0 |

## Vérifié et réglé
- **E16 réglé** : partie lancée en anglais, le panneau du photographe devient « …ógrafo » (Fotógrafo) en portugais, à côté de « Arena do torneio ».
- **Colline du fjord** : (55, 95) donne 89 appels de dessin et 163 000 triangles, 118 000 en marchant (230 000 à la n°8). Colline ouest (−55, 100) : 88 appels et 113 000 triangles. Port-Brume : 137 à 162 appels et 117 000 à 140 000 triangles.
- **Bande brune de Port-Brume réglée** : au même endroit (0, 60), la caméra montre maintenant le refuge en entier (toit rouge, croix, fenêtres), avant et après la marche.
- **Soins de la boutique** : la boutique annonce 20 et 60 PV dans les 4 langues, et le combat rend bien 20 et 60 (`jeu.js`, ligne 1705). Plus de promesse fausse à l'achat.
- **Monde 3 sans Engrenot** : d'après la simulation du Chef, tous les combats se gagnent en 2,3 essais ou moins. Je ne l'ai pas rejoué moi-même. Cela règle la réserve R1 de `commercial-mondes.md`, mais dans le sens « facile », ce qui convient à un public d'enfants.

## Pourquoi la note ne bouge pas
Ces corrections rendent le jeu propre, mais elles réparent des défauts que je n'avais pas comptés comme des points perdus (E16, la bande brune, la valeur des soins), ou elles touchent les mondes fermés. Le jeu est maintenant au plafond de ce qu'il peut atteindre **sans décision du propriétaire**. Les points restants sont ailleurs :
- **Contenu 9 et Envie de revenir 14** : ouvrir les mondes 2 et 3 → environ +2 (89).
- **Argent 6** : la 2e vidéo récompensée (« une vidéo pour un panier de plus », plafonnée, facultative) → +1 à +2.
- **Technique 9** : une mesure sur un vrai téléphone (fluidité au monde 1, à Port-Brume et au fjord) → +1 si c'est fluide.
- **Idée 13 et Originalité 8** : il faudrait une accroche plus unique que « créatures + arène ». C'est un gros chantier de conception, pas une correction.

## Erreurs
Aucune nouvelle erreur trouvée sur les écrans vus.

## Chantiers commerciaux
1. **Ouvrir les mondes 2 et 3** (décision du propriétaire) — `mondes.js` seul.
2. **2e vidéo récompensée** (accord du propriétaire) — `poki.js` + l'endroit où l'on manque de paniers.
3. **Essai sur téléphone par le propriétaire** : mesurer la fluidité (monde 1, Port-Brume, fjord). Aucun fichier à changer.
4. **Vignette pour Poki** : choisir `vignette-trio-1`. Aucun fichier à changer.
5. **Plus tard, idée** : une accroche propre au jeu (par exemple un trait que seules les créatures de Zoomiko ont, visible dès la vignette). Fichiers à décider avec le propriétaire.
