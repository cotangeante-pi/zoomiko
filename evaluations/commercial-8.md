# Évaluation commerciale n°8 de Zoomiko — 87 / 100 (n°7 : 86 ; +1)

Commit noté : 051bfa2. Mondes 2 et 3 toujours fermés : ils ne comptent pas dans la note (verdict « prêts à ouvrir » dans `commercial-mondes.md`).
Méthode : Playwright via le verrou. Partie lancée en anglais, puis langue changée pendant le jeu : en → pt → es → fr → en, avec une bulle de conseil ouverte. Écran des touches (H) en espagnol. Monde 3 en mode essai : arrivée à Port-Brume et 4 endroits (bord du village, sortie, toundra, colline du fjord). Console : 0 erreur.

| Axe | n°7 | n°8 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 14 | 14 | 0 |
| 4. Prise en main | 9 | 9 | 0 |
| 5. Envie de revenir | 14 | 14 | 0 |
| 6. Contenu | 9 | 9 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 8 | 9 | +1 |
| 9. Langues | 5 | 5 | 0 |

## Points gagnés
- **Technique +1 (Port-Brume allégé)** : nombre d'appels de dessin, mesuré en rendu logiciel. Reste −1 : rien n'est encore mesuré sur un vrai téléphone, et le nombre de triangles est monté sur la colline du fjord (voir les points à surveiller).

  | Endroit | n°7 | n°8 |
  |---|---|---|
  | Arrivée à Port-Brume | — | 158 |
  | Bord du village | 322 | 137 |
  | Sortie du village | — | 122 |
  | Toundra | 94 | 60 |
  | Colline du fjord | 170 | 94 |

- **E14 réglé** : le panneau de l'arène suit la langue : « Arena do torneio » en portugais, « Arena del Torneo » en espagnol, « Tournament arena » de retour en anglais. Les étiquettes des habitants suivent aussi.
- **E15 réglé** : la bulle de conseil ouverte change de langue sur place : « Para andar, use W A S D ou as setas… » en portugais, puis « To move, use W A S D… » en anglais. Après es → fr → en, il ne reste aucun mot espagnol ni français à l'écran.
- **Écran des touches en espagnol** : il est entièrement traduit (« mantén pulsado: visor con zoom y cuadrícula »), avec le bouton « Cómo jugar (páginas ilustradas) ».

## Erreurs
- **E16 (petite). Le panneau du photographe ne suit pas la langue** : partie lancée en anglais, il reste « Photographer » en portugais et en espagnol. La traduction existe (« Fotógrafo » dans les dictionnaires), mais ce panneau est posé par `jeu.js` (`poserPanneau("Photographe", …)`, vers la ligne 970). Le changement 517e932 n'a traité que les panneaux de `villages.js`. Fichier : `jeu.js` (redessiner les panneaux posés par `poserPanneau` à l'événement `langue`).

## Points à surveiller (sans points perdus)
- **Colline du fjord** : 230 000 triangles (163 000 à la n°7). Les appels de dessin ont baissé, mais le nombre de triangles a monté : les détails fusionnés coûtent peut-être plus cher en géométrie. Sur un téléphone d'entrée de gamme, c'est la colline qu'il faut essayer.
- **Bord du village (0, 60)** : une grande bande brun foncé couvre le haut de l'image. C'est sans doute la caméra placée sous un toit après ma téléportation : ce n'est pas un vrai déplacement du joueur. À vérifier en marchant : si un toit disparaît ou s'assombrit, c'est le masquage des objets de 051bfa2.

## Ce qui ne bouge pas
- **Contenu 9, Envie de revenir 14** : ouvrir les mondes 2 et 3 donnerait environ +2 (89).
- **Argent 6** : la 2e vidéo récompensée attend toujours l'accord du propriétaire.

## Chantiers commerciaux
1. **E16** — `jeu.js` seul. Vérifier en passant en → pt → es : « Fotógrafo » sur le panneau.
2. **Ouvrir les mondes 2 et 3** (décision du propriétaire) — `mondes.js` seul.
3. **Colline du fjord** — `decor-boreal.js` seul. Mesurer les triangles autour de (55, 95) et revenir sous 170 000 si les détails fusionnés en sont la cause. Vérifier aussi en marchant au bord de Port-Brume qu'aucun toit ne disparaît.
4. **Vignettes** — aucun fichier : proposer `vignette-trio-1` au propriétaire pour Poki.
5. **2e vidéo récompensée** — en attente de l'accord du propriétaire.
