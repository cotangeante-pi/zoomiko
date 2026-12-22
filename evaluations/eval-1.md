# Évaluation n°1 de Zoomiko (Noteur 1) — 16/12, jeu joué en vrai (Playwright, rendu logiciel)

Méthode : parties neuves au bureau (1000x640) et au téléphone (390x844 tactile, 844x390 paysage), 10 premières minutes (choix de départ, histoire, déplacement, rencontre, combat, capture), combats contre Granitaure / Titanor / Colossium, arène (écran de choix, relais, K.O., entrée du suivant, super, fin, bot qui joue un match entier), galerie + code [code retiré], vue 3D, menu, carnet, sauvegarde, console. Tous les chemins « scratchpad/noteur1/… » sont des captures et scripts de cette évaluation. Console : 0 erreur, 0 avertissement du jeu (seulement « GPU stall due to ReadPixels » du pilote logiciel). Rendu logiciel lent : fluidité non notée ; on note le nombre de maillages.

## NOTE TOTALE : 72 / 100

| Axe | Note |
|---|---|
| Plaisir et rythme | 14 / 20 |
| Clarté / prise en main | 10 / 15 |
| Beauté et style 3D | 12 / 15 |
| Arène : jouabilité, IA, équilibre | 11 / 15 |
| Profondeur / progression | 12 / 15 |
| Stabilité, erreurs, fluidité | 7 / 10 |
| Finition | 6 / 10 |

**Plaisir et rythme (14/20).** L'écran titre vivant, le choix de départ qui se joue en un clic, la capture au panier (message + trophée « Première rencontre ») et l'arène en relais donnent envie de continuer. Un match bot-contre-IA se règle en ~115 s de jeu : bon rythme, victoire nette, écran de fin clair (XP, pièces, trophées, Rejouer). Mais le combat d'exploration reste un tour par tour très simple (2 attaques au départ, mêmes clics) et le premier contact avec une créature sauvage est gâché par un bug de priorité (erreur 1).

**Clarté / prise en main (10/15).** Les bulles de conseil sont bien tournées (« Z Q S D : bouger · E : agir · H »), l'invite en bas dit quoi faire, et l'arène affiche ses commandes. Mais : E ouvre le « grand défi » (niveau 8 à 10) au lieu de la première créature (erreur 1) ; le menu pause tactile est une liste de 23 gros boutons ; le carnet s'ouvre sur 577 cases « ??? » ; l'écran de choix de l'arène déborde de l'écran. Un enfant de 8 ans va se perdre dans les menus.

**Beauté et style 3D (12/15).** C'est le point fort : créatures lisses et expressives (galerie, vue 3D : très réussies), décor cohérent, ciel/pluie/heure, arène vue de dessus lisible et colorée, Colossium en combat d'exploration impressionnant. Points faibles : les créatures de départ vues de dos en combat sont des boules (Ondrel) ou à peine visibles (Tisonnet : seulement les oreilles sous le conseil) ; le terrain de combat est un disque qui flotte au-dessus du village ; en arène un géant vu d'en haut n'est qu'un bloc jaune.

**Arène (11/15).** Le relais (une créature à la fois, la suivante entre à la base 1,4 s après le K.O.) marche : K.O. -> « Tisonnet rentre se reposer » -> « Tu diriges Ondrel » ; super, esquive, clic/tactile OK. L'IA se bat sans bug visible, les deux équipes s'usent de façon crédible (match de 115 s). Mais le joueur ne voit presque jamais les ennemis (caméra serrée, pas d'indicateur hors-champ), le 3e de l'équipe ne joue jamais (« repos » permanent mais il gagne la même XP), et sur téléphone vertical les bandeaux se chevauchent.

**Profondeur / progression (12/15).** Énorme contenu : 577 formes, carnet, évolutions, 9 insignes, ligue, grottes, villages, activités, 6 cartes d'arène, trophées, 4 stades « Supergiga ». La boucle explorer -> attraper -> évoluer -> arène est là. Le risque est l'inverse : trop de menus et d'objectifs d'un coup (23 entrées de menu) pour un enfant ; la progression de l'arène (trophées par créature) est peu expliquée.

**Stabilité, erreurs, fluidité (7/10).** 0 erreur console sur toutes les pages (accueil, monde, combats, arène, galerie, essai [code retiré], vue 3D, tactile). Mais la scène compte 6 000 à 7 100 maillages en permanence (même sur l'accueil et en arène : tout le monde est construit), 250 à 1 070 appels de dessin et 100 000 à 260 000 triangles par image, et 81 fichiers JS (~7 Mo non minifiés ; 18 Mo de dossier) : lourd pour un PC modeste ou un téléphone et pour la règle de chargement de Poki. Chargement : 7 à 9 s au démarrage en rendu logiciel.

**Finition (6/10).** Textes en bon français, sons/rewarded Poki branchés, tactile complet (joystick, E, V, P, B, C, M, O, Attaque, Super, Esquive), galerie et code d'essai impeccables (mauvais code -> « Code incorrect, essaie encore. »). Mais plusieurs superpositions (conseil sur la créature, bandeaux d'arène sur téléphone, bouton Esquive sur les portraits de relais), l'écran de choix d'arène coupé en haut, invites qui ne correspondent pas à la situation.

## ERREURS (classées par gravité) — aucune erreur bloquante trouvée

### Bloquant
Aucune. Le jeu démarre, se joue, se sauvegarde (clés nouveau-jeu-sauvegarde-1, -reglages-1) et se termine dans tous les scénarios testés.

### Grave
**G1. La première créature sauvage est collée au « grand défi » : E ouvre le mauvais écran.**
- Reproduire : nouvelle partie, aller vers la créature amenée devant soi (premiereRencontre). À 4 à 8 m, et même à 3 m selon la créature, l'invite dit « Appuie sur E pour le grand défi (Plante) » ; E ouvre « Relever le défi : Capucine, niv. 8 à 10 » avec une équipe de niv. 5. Mesuré avec 3 créatures différentes (Picoron, Trèflet, Cigognot) : à 3 m une seule fois « affronter », sinon toujours le défi. Captures : scratchpad/noteur1/e01_pres_sauvage.png, e02_apres_E.png (journal des distances dans scratchpad/noteur1/c2.log).
- Pourquoi : c'est LA première minute du jeu ; l'enfant croit que le jeu est cassé ou se fait écraser par un combat trop dur.
- Code : jeu.js:2510-2530 (placement à 12 m devant le départ, sans tester la distance aux panneaux) ; jeu.js:791 (panneauProche passe avant sauvageProche à jeu.js:795) ; villages.js:556 (rayon 4,2 m du panneau d'arène) contre jeu.js:832-835 (rayon de 3,2 m).
- Piste : dans premiereRencontre, rejeter toute position à moins de 8 m d'un panneau/bâtiment ; et dans chercherInvite préférer la créature sauvage visible si elle est plus proche que le panneau.

**G2. Charge de la scène : 6 000 à 7 100 maillages et jusqu'à 1 070 appels de dessin, même à l'accueil et en arène.**
- Reproduire : mesure `scene.traverse` + `rendu.info.render` : accueil 6 095 maillages / 1 070 appels / 217 000 triangles ; monde 6 700 à 6 950 / 250 à 750 ; arène 6 700 à 7 140 / 130 à 600 (index.html?arene=1 construit quand même tout le monde) ; combat Colossium 7 100 / 828 / 215 000. Fichiers : scratchpad/noteur1/b1.log, c2.log, f1.log, j1.log.
- Pourquoi : PC d'école, Chromebook ou téléphone d'entrée de gamme (cible Poki) décrochent ; la mesure rAF sous rendu logiciel donne ~10 i/s (indicatif seulement).
- Code : jeu.js (construction du monde au chargement), arene.js (lancerArene ne masque pas le monde), accueil.js.
- Piste : fusionner/instancier les décors (InstancedMesh), cacher le monde hors du rayon de vue et en arène (visible=false), plafonner à ~2 500 maillages ; viser < 300 appels de dessin.

**G3. Chargement lourd : 81 fichiers JS non minifiés (~7 Mo) + creatures.js 26 000 lignes.**
- Pourquoi : temps de chargement avant le premier écran sur connexion moyenne (Poki mesure cela).
- Code : index.html (81 balises script), outils/paquet-poki.sh (le paquet-poki/ est une copie à régénérer).
- Piste : concaténer + minifier en 3 ou 4 fichiers dans le paquet Poki, charger créatures/modèles rares à la demande.

### Moyen
**M1. En combat, ma créature est cachée ou méconnaissable au premier combat.** Le conseil « À toi de jouer ! » couvre exactement Tisonnet (seules les oreilles dépassent) ; Ondrel vu de dos est une boule bleue. Captures : e03_combat.png, e04_attaque.png, t08_combat_ok.png. Code : jeu.js (caméra de combat, boucle du combat) et la boîte `#cs-*` des conseils. Piste : conseil en haut de l'écran, caméra de combat un peu de 3/4 pour voir le visage.

**M2. L'arène n'indique pas où sont les ennemis.** La caméra suit seulement ma créature : au début on ne voit aucun adversaire (a02_debut.png, p03_jeu.png). Un enfant ne sait pas où aller. Code : arene.js (caméra), arene-carte.js (en cours par un autre Codeur, peut changer). Piste : flèches de bord d'écran vers l'ennemi le plus proche + mini-carte, ou dézoom automatique au départ.

**M3. Écran de choix de l'arène coupé.** Au bureau 1000x640 le haut (titre « Arène », « Le mode ») sort de l'écran ; en tactile paysage (844x390) il faut faire défiler pour trouver « Commencer » ; en portrait la boîte fait 1 219 px de haut. Captures : a01_choix.png, at01_choix.png, p01_choix.png. Code : arene.js (CSS `.ar-boite`). Piste : bouton « Commencer » collé en bas (sticky), tailles réduites, un seul bloc d'explications.

**M4. Menu pause tactile = 23 gros boutons.** (Reprendre, Équipe, Mes créatures, Mon personnage, Carnet, Carte, Objectifs, Mission rapide, Défi du jour, Journal, Journal de bord, Trophées, Viseur photo, Album, Échanger, Combat à deux, Comment jouer, Guide, Réglages, Parents, Sauvegarder, Fichier, Nouvelle partie.) t06_menu.png. Code : menu.js. Piste : 6 boutons principaux + « Plus… » ; ranger « Nouvelle partie » (effaçable ?) derrière une confirmation.

**M5. Carnet : 577 cases « ??? » dès la première minute.** m02_carnet.png (« Vues 1/577, Capturées 1/577 »). Décourage au lieu d'inciter. Code : carnet.js. Piste : n'afficher que les familles de la zone en cours, objectifs « 10 créatures vues » par palier.

**M6. Sur téléphone vertical, bandeaux d'arène qui se chevauchent.** Le chrono couvre le nom d'un adversaire, le bouton Esquive recouvre le portrait « 3 » du relais et la zone de jeu (p03_jeu.png). Code : arene.js (CSS `.ar-g`, `.ar-d`, `#ar-ctl`), controles-arene.js. Piste : en portrait, bandeaux en une seule ligne compacte, boutons décalés au-dessus des portraits.

**M7. Géant en arène vu d'en haut = bloc jaune illisible** (Colossium joueur, g08_arene_geants.png) et gros arbres qui cachent les petits combattants (a03_jeu_06.png). Code : arene.js caméra ; plafond de 9 m à passer à 14 m pour Colossium (noté par le Codeur 307) ; arene.js en cours de modification par le Codeur 310 : à revérifier.

**M8. Départ du monde face à un mur.** On apparaît face à la maison, Z fait buter le personnage contre la porte et le conseil + l'invite « soigner ton équipe à la maison » (équipe déjà en pleine forme) masquent l'écran (d05_pre_attente.png, d07_course.png). Code : jeu.js commencer() (cap = Math.PI, ligne ~2498), chercherInvite (jeu.js:810). Piste : orienter vers la prairie, ne proposer « soigner » que si une créature est blessée.

### Petit
- P1. Le 3e de l'équipe d'arène (« repos ») gagne quand même +83 XP sans avoir joué (a18_ecran_fin.png) ; REG.relais.taille = 2 : le 3e ne joue jamais, ce qui n'est expliqué que par « (les 2 premières jouent, l'autre se repose) ».
- P2. Carte de choix de départ : texte seul, pas d'aperçu 3D des 3 créatures alors que la vue 3D est superbe (d02_apres_nouvelle.png). Piste : mini-modèle sur chaque carte.
- P3. Galerie : bouton « Essai arène » grisé pendant « Préparation des modèles 3D : 384 sur 577 » (g03_recherche.png), et clic automatique sur 1re tuile masquée par filtre (le premier bouton du DOM est caché) : ok pour un humain, mais le filtre laisse des boutons invisibles dans le DOM.
- P4. Avertissement pilote « GPU stall due to ReadPixels » : une lecture de pixels (preserveDrawingBuffer: true dans generique.js:318, musee.js:272, personnage.js:234,297 ; capture de modèle) bloque le GPU à l'ouverture. Piste : n'activer preserveDrawingBuffer qu'au moment de la capture.
- P5. Texte d'aide « Appuie sur E » affiché aussi sur téléphone alors que le bouton est un « E » rond (correct mais « Appuie sur le bouton E » serait plus clair).
- P6. Disque de combat qui flotte au-dessus du village (x_Colossium.png : le dessous du disque et les maisons visibles).
- P7. Après Échap depuis la vue 3D ouverte par le menu Équipe, `etat` reste « menu » : la vue 3D se ferme bien, rien de visible, vérifié seulement par le journal (i1.log).

## 8 CHANTIERS LES PLUS RENTABLES

1. **Réparer la première rencontre** (G1 : priorité créature sur panneau, placement loin des panneaux, invite juste). +2 à +3 (clarté, plaisir).
2. **Alléger la scène** (G2 : instancier/fusionner les décors, masquer le monde en arène, < 300 appels de dessin). +3 (stabilité, plaisir, Poki).
3. **Paquet Poki léger** (G3 : concaténer + minifier, chargement différé des modèles rares). +1 à +2 (stabilité).
4. **Indicateurs d'ennemis et caméra d'arène** (M2, M7 : flèches de bord, mini-carte, dézoom au départ, géant lisible). +2 à +3 (arène, clarté).
5. **Menus de débutant** (M4, M5 : 6 boutons + « Plus », carnet par zone). +2 (clarté, finition).
6. **Écran de choix d'arène + tactile portrait** (M3, M6 : bouton Commencer fixe, bandeaux compacts). +1 à +2 (finition, arène).
7. **Combat d'exploration plus lisible et plus vivant** (M1 : caméra 3/4 face, conseil en haut, plus d'attaques/animations de départ, choix d'une cible pour la capture). +2 (plaisir, beauté).
8. **Accroche du début** (M8, P2 : départ vers la prairie, cartes de départ avec modèle 3D qui bouge, invite « soigner » conditionnelle). +1 à +2 (clarté, plaisir).

## Captures qui prouvent chaque point (dossier scratchpad/noteur1/)
- Accueil : d01_accueil.png ; choix : d02_apres_nouvelle.png, t02_choix.png ; histoire : d03_apres_choix.png.
- Monde / départ : d05_pre_attente.png, d07_course.png, t05_monde_ok.png (tactile).
- Première rencontre et défi : e01_pres_sauvage.png, e02_apres_E.png (G1) ; journal c2.log.
- Combat sauvage : e03_combat.png, e04_attaque.png, e06_fin.png, t08_combat_ok.png, t10_panier_1.png (capture), x_Granitaure.png, x_Granitaure_attaque.png, x_Titanor.png, x_Colossium.png.
- Menu / carnet / équipe / 3D / sauvegarde : t06_menu.png, m01_menu.png, m02_carnet.png, m03_equipe.png, m04_vue3d.png, m05_vue3d_tourne.png ; journal i1.log.
- Arène bureau : a01_choix.png, a02_debut.png, a03_jeu_06.png, a05_fin_ou_cours.png (Victoire), a10_choix_haut.png, a14_ko.png, a15_entree.png, a16_adv_suivant.png, a17_victoire.png, a18_ecran_fin.png ; journal f1.log (match bot 115 s), g1.log.
- Arène téléphone : at01_choix.png, at03_jeu.png, at04_ko.png (paysage) ; p01_choix.png, p03_jeu.png (portrait).
- Galerie / code [code retiré] / essai : g01_galerie.png, g02_detail.png, g03_recherche.png, g05_mauvais_code.png, g06_essai_choix.png, g07_arene_essai.png, g08_arene_geants.png ; journal h1.log.
- Mesures maillages : b1.log, c2.log, f1.log, j1.log.
- Scripts : base.py, base2.py, b1.py, c1.py, c2.py, d1.py, f1.py, g1.py, h1.py, i1.py, j1.py, k1.py.

Note : arene.js / arene-ia.js (310), arene-carte.js (311), monde-plus.js (309) sont en cours de modification par d'autres Codeurs ; aucune casse constatée dans ces zones, mais M2, M6, M7 sont à revérifier après leurs changements.
