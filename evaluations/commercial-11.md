# Évaluation commerciale n°11 de Zoomiko — 90 / 100 (n°10 : 88 ; +2)

Commit noté : 338aa59.
Méthode : Playwright via le verrou, nouveau joueur :
- **intro** en anglais (bureau), chronométrée à l'horloge réelle ; intro en espagnol en portrait 390x844 ;
- **aide « ? Ask a question »** ouverte par la touche T, avec une question tapée en anglais ;
- **récompenses du jour** ;
- **galerie** en anglais et en portugais ;
- **code** relu pour le code secret et le bouton de la galerie.

Console : 0 erreur.

| Axe | n°10 | n°11 | Écart |
|---|---|---|---|
| 1. Idée et attrait | 13 | 13 | 0 |
| 2. Originalité et risque juridique | 8 | 8 | 0 |
| 3. Visuel et créatures | 14 | 14 | 0 |
| 4. Prise en main | 9 | 10 | +1 |
| 5. Envie de revenir | 15 | 15 | 0 |
| 6. Contenu | 10 | 10 | 0 |
| 7. Gagner de l'argent | 6 | 6 | 0 |
| 8. Technique | 9 | 9 | 0 |
| 9. Langues | 4 | 5 | +1 |

## Points gagnés
- **Prise en main +1 (10/10)** :
  - **Intro plus courte** : elle dure maintenant **30 s à l'horloge réelle**, même en rendu logiciel lent. Le premier geste est possible environ **40 s** après le clic sur « Play » (avant : environ 2 min).
  - **Intro qui enseigne** : on voit le village, Prune, puis les touches dessinées (W A S D, flèches, joystick) et « E Hablar » en portrait. Le titre est opaque, « Skip / Saltar » reste toujours visible, la barre de progression est fine.
  - **Ensemble du début** : avec le tutoriel en 9 étapes, l'aide « ? » et le guide Noisette désactivable, c'est un des débuts les plus clairs que j'aie vus pour un jeu de ce genre sur le web.
- **Langues +1 (5/5)** :
  - **E18 réglé** : l'aide « ? » répond en anglais et en détail. À « where is the boat? », elle explique les mondes 2 et 3, le Tournoi à gagner et le port, puis propose « Set marker: Harbor village ».
  - **E17 réglé** : la galerie est entièrement traduite (« Galeria de criaturas », « Procurar uma criatura… », « forma grande », « Força », « Voltar ao jogo »). Aucun mot français trouvé en anglais ni en portugais.
- **Petits points réglés** :
  - ❤️ remplace la gélule dans les récompenses du jour.
  - Le bouton de la galerie est caché dans le paquet Poki sans galerie (`window.AVEC_GALERIE`) et s'ouvre dans le même onglet (E20).

## Ce qui ne bouge pas
- **Argent 6** : c'est le plafond choisi par le propriétaire (pas de 2e vidéo récompensée).
- **Idée 13, Originalité 8** : l'accroche reste « créatures + arène ». C'est la seule marge restante sans changer de modèle de revenu.
- **Technique 9** : il reste à mesurer la fluidité sur un vrai téléphone.

## Erreurs
- **E19 (moyenne) : à moitié réglé. Le code n'est plus écrit en clair, mais c'est toujours le même code.** L'empreinte de `galerie.html` correspond à `zoomiko-galerie|[code retiré]` : je l'ai vérifié en recalculant le SHA-256. Or `[code retiré]` reste lisible dans l'historique du dépôt public (commits 63d610a et 39ed6d8). L'empreinte ne protège donc rien tant que le code n'a pas changé. Correction : choisir un **nouveau** code, plus long (au moins 10 caractères), que seul le propriétaire connaît. Puis remplacer `CODE_EMPREINTE` (et changer `CODE_SEL` au passage). Fichier : `galerie.html` seul. Le nouveau code ne doit être écrit dans aucun fichier ni aucun message de commit.
- **E21 (petite) : l'intro en anglais parle de ZQSD.** À 12 s, la phrase dit « Walk: Z Q S D (or W A S D), arrows or joystick. », alors que les touches dessinées au-dessus sont W A S D. Pour un joueur anglais, espagnol ou portugais, « Z Q S D » ne veut rien dire (c'est le clavier français). Correction : dans les langues autres que le français, dire seulement « W A S D ». Fichier : `langue-intro.js` (ou `intro.js` si le texte vient de `TOUCHES`).
- **Remarque (sans point perdu) : panneau « Photographer » géant.** À 3 s de l'intro, ce panneau, très proche de la caméra, occupe le bord droit de l'image. Il pourrait être caché pendant l'intro, comme les poteaux des places (338aa59). Fichier : `intro.js`.
- **Limite de mon test** : l'aide en espagnol et en portugais n'a pas été essayée par l'écran. Mon appel direct à `AIDE_IA.repondre` échoue tant que la fenêtre n'a pas été ouverte une fois, parce que les données se chargent à la première ouverture. Ce n'est pas un bug pour le joueur ; je me fie au contrôle du Chef pour ces deux langues.

## Chantiers commerciaux
1. **E19** — `galerie.html` seul : nouveau code choisi par le propriétaire, nouvelle empreinte et nouveau sel.
2. **E21** — `langue-intro.js` seul : « W A S D » hors du français.
3. **Panneau du photographe pendant l'intro** — `intro.js` seul.
4. **Essai sur un vrai téléphone par le propriétaire** (intro, tutoriel tactile, Port-Brume) : c'est le dernier point possible en technique.
5. **Accroche (plus tard)** : un trait visible propre aux créatures de Zoomiko, à décider avec le propriétaire. C'est le seul gros levier restant (axes 1 et 2).
