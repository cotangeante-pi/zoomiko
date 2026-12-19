# Évaluation commerciale n°7 de Zoomiko — 86 / 100 (n°6 : 84 ; +2)

Commit noté : ffdbeda. Mondes 2 et 3 toujours fermés : ils ne comptent pas dans la note (voir `commercial-mondes.md` : prêts à ouvrir).
Méthode : Playwright via le verrou. Accueil en paysage téléphone (844x390), en français et en anglais. Portugais (bureau) : accueil, choix, dialogue de Prune, monde, journal, `LANGUE.manquants()`. Changement de langue es → fr → en, jeu ouvert. Toundra du monde 3 en mode essai (4 endroits). Les 36 nouvelles vignettes de `vignettes-poki/` regardées. Console : 0 erreur.

| Axe | n°6 | n°7 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 13 | 14 | +1 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 14 | 14 | 0 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 7 | 8 | +1 |
| 9. Langues | 5 | 5 | 0 |

## Points gagnés
- **Visuel +1 (E13 réglé)** : les vignettes « trio » sont maintenant de vraies vignettes de vitrine : 3 créatures en gros plan qui regardent le joueur, ciel bleu, eau, logo et accroche lisibles, dans la bonne langue. `vignette-trio-1` est la meilleure dans les 3 formats. Les vignettes « arène » montrent l'action (anneaux d'équipe, éclats), mais elles sont plus chargées. Reste −1 : le reste des créatures est moins soigné que le trio.
- **Technique +1 (E12 réglé, langues propres)** : en paysage 844x390, le logo est entier, les 5 boutons sont visibles (2 colonnes) et le trio est à droite, en français comme en anglais. Le cache des traductions est vidé au changement : après es → fr → en, le journal est entièrement en anglais. Reste −2 : le décor du monde 3 est lourd au bord de Port-Brume (322 appels de dessin, 147 000 triangles, mesure logicielle), et rien n'a encore été mesuré sur un vrai téléphone.
- **Langues (déjà 5/5)** : le portugais du Brésil est complet sur les écrans vus. `LANGUE.manquants()` ne renvoie aucun texte manquant, et le bouton « Português » est visible. 4 langues : c'est très bien pour Poki (le Brésil y est un gros public). Seuls défauts trouvés : E14 et E15 ci-dessous.

## Ce qui ne bouge pas
- **Contenu 9 et Envie de revenir 14** : les mondes 2 et 3 sont prêts et la toundra est maintenant peuplée (bouleaux nains, rochers enneigés, herbes jaunes, sapins). Mais tant qu'ils sont fermés, un joueur ne les voit pas. Les ouvrir donnerait environ +1 à chacun de ces deux axes (88/100).
- **Argent 6** : la 2e vidéo récompensée attend toujours l'accord du propriétaire.

## Erreurs
- **E14 (petite). Les panneaux en 3D ne changent pas de langue** : la page s'est ouverte en anglais. Après le passage au portugais, le panneau de l'arène dit toujours « Tournament arena » (au lieu de « Arena do torneio »), et « Photographer » est coupé à gauche, à côté d'un dialogue en portugais. Les panneaux sont dessinés une seule fois au chargement. Fichier : `villages.js` (redessiner les textures des panneaux à l'événement `langue` sur window).
- **E15 (petite). Le conseil déjà affiché reste dans l'ancienne langue** : après es → fr → en, la bulle dit « Para avanzar, usa W A S D o las flechas… », avec un lien « Stop showing tips » en anglais juste en dessous. Le texte est calculé une seule fois, à l'affichage. Fichier : `conseils.js` (recalculer le texte de la bulle ouverte à l'événement `langue`).

## Chantiers commerciaux
1. **E14** — `villages.js` seul. Vérifier en passant fr → pt → en : le panneau de l'arène et celui du photographe suivent la langue.
2. **E15** — `conseils.js` seul. Vérifier en passant es → fr → en avec une bulle ouverte.
3. **Ouvrir les mondes 2 et 3** (décision du propriétaire) — `mondes.js` seul (MONDE2_PRET, MONDE3_PRET). C'est le gain le plus facile : environ +2.
4. **Poids du bord de Port-Brume** — `decor-boreal.js` seul. Viser moins de 250 appels de dessin à l'entrée du village (village + vie de la toundra), par exemple en fusionnant les petits objets proches ou en masquant les plus lointains. À mesurer sur téléphone pendant l'essai du propriétaire.
5. **Vignettes** — aucun fichier à changer. Proposer au propriétaire `vignette-trio-1` pour les 3 formats, avec `vignette-arene-1` en 2e choix (dans les vignettes arène, le phoque blanc de l'équipe adverse se lit mal), puis les envoyer à Poki.
6. **2e vidéo récompensée** — toujours en attente de l'accord du propriétaire (`poki.js` + l'endroit où l'on manque de paniers).
