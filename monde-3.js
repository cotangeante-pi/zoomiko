// monde-3.js : le profil du MONDE 3, « Les Cimes Boréales » (Codeur 395, étape 4 du projet TROIS MONDES, voir CONCEPTION-MONDES.md 4.2).
// Terrain seulement (montagnes enneigées, glacier, lac gelé, fjord, toundra, col, sommet, zones, villages placés, chemins, couleurs) :
// pas de décor (sapins enneigés, rochers...), de bâtiments ni de créatures ici.
// Lu par monde-profil.js (construireMondeProfil(scene, PROFILS_MONDE[3])). Chargé seulement par essai-profil.html?profil=3 pour l'instant (jamais index.html).
// Pour le brancher plus tard : <script src="monde-3.js"> dans index.html APRÈS monde-profil.js (même endroit que monde-2.js) ; bateau.js ne
// branche MONDES.profils[3] que si le monde 3 est déclaré prêt (comme MONDE2_PRET) ; voir BUGS.md, section « Codeur 395 ».
// Codeur 397 : le décor (`profil.decor`) est branché par decor-boreal.js (il pose PROFILS_MONDE[3].decor, à charger APRÈS ce fichier) ; les styles des 6 villages sont dans
//   villages-mondes.js (STYLES3, choisis par le NOM des villages ci-dessous : ne pas les renommer sans changer STYLES3). En essai (?essai-mondes=1), bateau.js charge ces fichiers.
// Carte : 600 m (taille 300). x vers l'est, z vers le sud.
//   - le FJORD entre à pied par le sud : une baie étroite qui remonte jusqu'à z = 95 ; Port-Brume est à sa tête, le quai est dans l'eau (0, 118) ; large de 36 m, long de 90 m ;
//   - deux lobes de terre (ouest : la vallée des Mélèzes et le glacier ; est : la toundra et les pentes de roche), reliés par les terres du lac gelé ;
//   - au nord : le col (entre deux épaules), le Refuge (Tournoi) au pied du massif, le gardien Titanor à côté, puis le SOMMET (grand plateau plat à pied).
//   - tout est atteignable à pied depuis le quai ; seuls trois petits îlots de l'horizon ne le sont pas (décor).
"use strict";
var PROFILS_MONDE = (typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE) || {};
PROFILS_MONDE[3] = {
  nom: "Les Cimes Boréales", graine: 33, taille: 300,
  niveauMer: -1, base: 3.4, fond: -7, amplitude: 1.7,
  depart: { x: 3, z: 64 }, maison: { x: 0, z: 60 },
  // l'arrivée du bateau : le quai de Port-Brume, dans l'eau du fjord (cap = direction du large, vers le sud) ; debarque = la grève enneigée où l'on pose le joueur
  quai: { x: 0, z: 118, cap: 0, debarque: { x: 0, z: 84 } },
  iles: [
    { x: -125, z: 0, r: 150, irreg: 0.1 },                  // le lobe ouest
    { x: 125, z: 0, r: 150, irreg: 0.1 },                   // le lobe est
    { x: 0, z: -60, r: 130, irreg: 0.08 },                  // les terres du centre (lac gelé)
    { x: 0, z: -170, r: 118, irreg: 0.06 },                 // le massif du nord (col, refuge, sommet)
    { x: -52, z: 105, r: 32, irreg: 0.06 },                 // les rives du FJORD : deux chaînes de terre qui laissent un bras de mer étroit (x -18 à 18)
    { x: 52, z: 105, r: 32, irreg: 0.06 },
    { x: -52, z: 135, r: 32, irreg: 0.06 },
    { x: 52, z: 135, r: 32, irreg: 0.06 },
    { x: -62, z: 163, r: 26, irreg: 0.06 },
    { x: 62, z: 163, r: 26, irreg: 0.06 },
    { x: -75, z: 232, r: 15, irreg: 0.1, base: 2.4 },       // trois îlots de roche dans la mer froide (décor)
    { x: 95, z: 225, r: 19, irreg: 0.1, base: 2.6 },
    { x: 235, z: 160, r: 14, irreg: 0.1, base: 2.2 },
  ],
  reliefs: [
    // le SOMMET : une grosse montagne ronde à dôme plat ; son plateau est aplati par `plats` (grand terrain de combat)
    { type: "cone", x: 0, z: -205, r: 108, h: 42, bruit: 3,
      teinte: [{ h0: 14, h1: 30, couleur: 0xb4c8da, force: 0.5 }, { h0: 6, h1: 18, couleur: 0x848c95, force: 0.45 }] },
    // le pic du glacier (ouest) : bleuté, couvert de glace
    { type: "cone", x: -125, z: -132, r: 78, h: 40, bruit: 5,
      teinte: [{ h0: 6, h1: 26, couleur: 0x8cb8d8, force: 0.65 }, { h0: 4, h1: 12, couleur: 0x7a828b, force: 0.3 }] },
    // le pic de roche (est) : gris, rayé de neige
    { type: "cone", x: 125, z: -132, r: 78, h: 36, bruit: 5,
      teinte: [{ h0: 4, h1: 22, couleur: 0x777f88, force: 0.62 }, { h0: 28, h1: 38, couleur: 0xc2d2e0, force: 0.55 }] },
    // les deux épaules du col (le col = le passage de 50 m entre elles)
    { type: "cone", x: -64, z: -90, r: 38, h: 22, bruit: 3, teinte: [{ h0: 8, h1: 22, couleur: 0xb0c6d8, force: 0.5 }] },
    { type: "cone", x: 64, z: -90, r: 38, h: 20, bruit: 3, teinte: [{ h0: 8, h1: 20, couleur: 0x7c848d, force: 0.45 }] },
    // les parois du fjord : deux collines hautes de chaque côté de l'eau
    { type: "cone", x: -62, z: 100, r: 46, h: 17, bruit: 3, teinte: [{ h0: 6, h1: 17, couleur: 0x7a828b, force: 0.5 }, { h0: 12, h1: 20, couleur: 0xb8cade, force: 0.5 }] },
    { type: "cone", x: 62, z: 100, r: 46, h: 15, bruit: 3, teinte: [{ h0: 6, h1: 15, couleur: 0x7a828b, force: 0.5 }, { h0: 11, h1: 18, couleur: 0xb8cade, force: 0.5 }] },
    // la butte des Mélèzes et un plateau de toundra
    { type: "plateau", x: -150, z: 70, r: 34, h: 6, teinte: [{ h0: 6, h1: 10, couleur: 0x9fb4b4, force: 0.3 }] },
    { type: "plateau", x: 170, z: 60, r: 30, h: 5, teinte: [{ h0: 5, h1: 9, couleur: 0xaba68e, force: 0.3 }] },
  ],
  // un petit lac d'eau libre (froide, claire) dans la vallée des Mélèzes ; le lac GELÉ, lui, est une surface où l'on marche (glaces + plats)
  lacs: [{ x: -100, z: 5, r: 12 }],
  plats: [
    { x: 8, z: -38, r0: 22, r1: 38, niveau: 3.4 },          // le lac gelé : tout plat
    { x: 0, z: -205, r0: 34, r1: 74, niveau: 41 },          // le plateau du SOMMET : plat, large rampe douce tout autour
    { x: 38, z: -152, r0: 9, r1: 22 },                      // l'emplacement de Titanor
    // Codeur 397 : les villages du Col et du Refuge sont si proches que leurs « villages » (aplatis avant les `plats`) se tiraient l'un l'autre, et la rampe du sommet
    // soulevait le nord du Refuge : on les aplatit de nouveau APRÈS le reste (même sol naturel), pour que maisons et arène soient posées à plat.
    { x: 0, z: -142, r0: 20, r1: 44, niveau: 22 },          // le Refuge du sommet (plat à 22 m ; pente du chemin Col -> Refuge -> sommet : 1,26 au plus, mesurée)
    { x: 0, z: -80, r0: 21, r1: 44 },                       // le village du Col (déplacé de 8 m vers le sud : l'arène ne touche plus le lac gelé)
  ],
  glaces: [
    { x: 8, z: -38, r: 24, couleur: 0x9ccfec },             // le lac gelé des aurores
    { x: -115, z: -105, r: 34, couleur: 0x80b6da, force: 0.9 },   // la langue du glacier bleu (sur la pente)
    { x: -128, z: -145, r: 22, couleur: 0x78b0d8, force: 0.9 },
  ],
  zones: [
    { nom: "la vallée des mélèzes", element: "Plante", aussi: ["Glace", "Terre"], centre: { x: -120, z: 25 }, rayon: 80, niveaux: [32, 38], sol: 0x5c8870, alt: 0xa6bccd, fin: 0.45,
      ancres: [{ x: -118, z: 38, r: 24, poids: 2 }, { x: -85, z: 5, r: 20 }, { x: -150, z: 5, r: 20 }, { x: -140, z: 60, r: 16 }, { x: -100, z: 50, r: 16 }] },
    { nom: "la toundra", element: "Terre", aussi: ["Glace", "Plante"], centre: { x: 125, z: 25 }, rayon: 85, niveaux: [34, 40], sol: 0x8c8870, alt: 0xaec0d0, fin: 0.5,
      ancres: [{ x: 120, z: 40, r: 24, poids: 2 }, { x: 90, z: 0, r: 20 }, { x: 160, z: 10, r: 20 }, { x: 150, z: 55, r: 16 }, { x: 105, z: 70, r: 14 }] },
    { nom: "le lac gelé des aurores", element: "Glace", aussi: ["Eau", "Électrique"], centre: { x: 5, z: -35 }, rayon: 70, niveaux: [36, 42], sol: 0xa4bcd0, alt: 0x94b2ca, fin: 0.5,
      ancres: [{ x: 8, z: -38, r: 22, poids: 2 }, { x: -30, z: -50, r: 16 }, { x: 40, z: -20, r: 16 }, { x: 5, z: -2, r: 14 }] },
    { nom: "le glacier bleu", element: "Glace", aussi: ["Eau", "Pierre"], centre: { x: -120, z: -118 }, rayon: 66, niveaux: [40, 46], sol: 0x9cc6e2, alt: 0x6ea4cc, fin: 0.5,
      ancres: [{ x: -110, z: -100, r: 22, poids: 2 }, { x: -150, z: -120, r: 18 }, { x: -95, z: -140, r: 16 }, { x: -125, z: -75, r: 14 }] },
    { nom: "les pentes de roche", element: "Pierre", aussi: ["Métal", "Terre"], centre: { x: 125, z: -118 }, rayon: 66, niveaux: [40, 46], sol: 0x7b828b, alt: 0x98a2ac, fin: 0.45,
      ancres: [{ x: 120, z: -100, r: 22, poids: 2 }, { x: 150, z: -125, r: 18 }, { x: 95, z: -135, r: 16 }, { x: 125, z: -72, r: 14 }] },
    { nom: "les cols venteux", element: "Air", aussi: ["Pierre", "Glace"], centre: { x: 0, z: -105 }, rayon: 54, niveaux: [42, 48], sol: 0xa0b2c2, alt: 0x8798a8, fin: 0.5,
      ancres: [{ x: 0, z: -90, r: 18, poids: 2 }, { x: -60, z: -105, r: 14 }, { x: 60, z: -105, r: 14 }, { x: 0, z: -125, r: 14 }] },
    { nom: "le sommet des aurores", element: "Électrique", aussi: ["Glace", "Air"], centre: { x: 0, z: -205 }, rayon: 56, niveaux: [46, 50], sol: 0xb2c6d8, alt: 0xa2bad0, fin: 0.5,
      ancres: [{ x: 0, z: -205, r: 26, poids: 2 }, { x: -25, z: -180, r: 14 }, { x: 25, z: -230, r: 14 }, { x: 0, z: -160, r: 14 }] },
  ],
  // 6 villages : Port-Brume (arrivée du bateau), les Mélèzes (défi Plante, Givre), la Toundra (défi Terre, Roche), le Col (défi Air, Souffle),
  // le village du Lac (défi Électrique, Aurore), le Refuge du sommet (Tournoi de 4 combats)
  villages: [
    { nom: "Port-Brume", x: 0, z: 68, rayon: 28, port: true },
    { nom: "le village des Mélèzes", x: -122, z: 38, rayon: 30, defi: "Plante", medaille: "Givre" },
    { nom: "le village de la Toundra", x: 122, z: 40, rayon: 30, defi: "Terre", medaille: "Roche" },
    { nom: "le village du Col", x: 0, z: -80, rayon: 22, defi: "Air", medaille: "Souffle" },
    { nom: "le village du Lac", x: -52, z: -26, rayon: 24, defi: "Électrique", medaille: "Aurore" },
    { nom: "le Refuge du sommet", x: 0, z: -142, rayon: 26, tournoi: true },
  ],
  // le gardien Titanor : près du Refuge (Tournoi), au pied du sommet ; le SOMMET : le grand plateau du combat final contre Colossium (accessible à pied)
  gardien: { x: 38, z: -152 },
  sommet: { x: 0, z: -205, r: 32 },
  chemins: [
    [0, 100, 0, 84], [0, 84, 0, 68], [0, 68, 0, 36],                                          // la grève, Port-Brume
    [0, 36, -52, -26], [0, 36, 40, -20],                                     // vers le village du Lac, et la berge du lac gelé
    [0, 68, -122, 38], [0, 68, 122, 40],                                     // les Mélèzes, la Toundra
    [-52, -26, -30, -62], [-30, -62, -18, -75], [-18, -75, 0, -80],          // du Lac au Col (en contournant la glace)
    [0, -80, 0, -142],                                                        // le Col -> le Refuge
    [0, -142, 38, -152], [0, -142, -22, -168], [-22, -168, 0, -190], [0, -190, 0, -205],   // le Refuge -> Titanor, puis la montée au sommet
    [-52, -26, -100, -70], [-100, -70, -112, -102],                          // vers le glacier bleu
    [40, -20, 90, -80], [90, -80, 115, -105],                                // vers les pentes de roche
    [-122, 38, -100, 10], [122, 40, 150, 15],                                // dans les vallées
  ],
  // neige légèrement bleutée, roches grises ; le « sable » des rivages est une grève de galets gris-bleu et de neige tassée
  couleurs: { sable: 0xb4c2cc, sableMouille: 0x78858f, chemin: 0xb8b4a6, roche: 0x78808a, mer1: 0x6fb4cc, mer2: 0x24607f, lac: 0x8fcbe6 },
  // la neige selon l'altitude : plus on monte, plus elle est claire et bleutée ; les sommets sont presque blancs
  altitudes: [{ h0: 12, h1: 24, couleur: 0xb2c6d8, force: 0.6 }, { h0: 30, h1: 48, couleur: 0xc4d4e2, force: 0.8 }],
  pente: 0.74,
  fumees: [
    { x: -75, z: -58 },                                                      // des sources chaudes (vapeur douce)
    { x: -66, z: -50 },
    { x: 78, z: -28 },
    { x: -140, z: 60 },
    { x: 150, z: 28 },
  ],
  // L'IDÉE DU CIEL (le moteur ne lit pas encore `ciel` au-delà de fond/brume ; ambiance.js / un futur « aurores.js » lira `aurores`) :
  //   le jour : ciel bleu pâle froid, brume courte et bleutée ; la nuit : étoiles + des RUBANS D'AURORE (vert pomme 0x6dffb4, turquoise 0x59d8ff,
  //   un peu de violet doux 0xb08cff) qui ondulent lentement au nord (z négatif), au-dessus du sommet : 3 rubans (bandes verticales dégradées,
  //   additives, transparentes), hauteur 120 à 220 m, mouvement lent (période ~ 20 s), plus intenses au-dessus du sommet et du lac gelé ;
  //   rien de brillant ou d'effrayant, comme une lumière de veilleuse.
  ciel: {
    fond: 0xa9cdea, brume: 0xdbeaf5, brumeDebut: 90, brumeFin: 300,
    nuit: { fond: 0x0b1633, brume: 0x1a2c4e, etoiles: true },
    aurores: { couleurs: [0x6dffb4, 0x59d8ff, 0xb08cff], rubans: 3, hauteur: [120, 220], direction: { x: 0, z: -1 }, centre: { x: 0, z: -205 }, periode: 20, nuitSeulement: true },
  },
  meteo: { neige: true, chaleur: false, flocons: "doux", aurores: true },
  zonesNoms: ["La vallée des mélèzes", "La toundra", "Le lac gelé des aurores", "Le glacier bleu", "Les pentes de roche", "Les cols venteux", "Le sommet des aurores"],
  // Codeur 400 : les créatures sauvages de chaque zone (format de sauvages.js, comme monde-2.js). `nouveaux` = les créatures du monde 3 (creatures.js, CREATURES_MONDE3,
  // index.html appelle ajouterCreaturesMonde3()) ; `anciens` = des créatures du monde 1 qui vivent aussi en montagne et dans le froid. Pas de `niv` : les niveaux de la zone
  // (32 à 50) s'appliquent. Les troisièmes stades (Loutrégal, Chevrigel) s'obtiennent en faisant évoluer, pas en rencontre.
  sauvages: {
    "la vallée des mélèzes": { nouveaux: ["Martrelin", "Martrelor", "Vigognet", "Bruantin", "Bruantiel"], anciens: ["Poudrin", "Oursillon", "Loirillon", "Noisillon"] },
    "la toundra": { nouveaux: ["Manulin", "Manuloré", "Vigognet", "Vigognor", "Bruantin", "Bruantiel"], anciens: ["Rennillon", "Lagopin", "Lemmin", "Huskillon"] },
    "le lac gelé des aurores": { nouveaux: ["Macarino", "Macaroi", "Loutrelin", "Loutremor", "Sternelin", "Sternaurore"], anciens: ["Eidillon", "Otarillon", "Oiflocon"] },
    "le glacier bleu": { nouveaux: ["Macarino", "Macaroi", "Chevrinou", "Chevrimont"], anciens: ["Chamoisin", "Oncillon", "Huskillon", "Poudrin"] },
    "les pentes de roche": { nouveaux: ["Pikarin", "Pikarond", "Manulin", "Manuloré", "Chevrinou", "Chevrimont"], anciens: ["Yakinou", "Chamoisin", "Chinchilin", "Murillon"] },
    "les cols venteux": { nouveaux: ["Pikarin", "Pikarond", "Condorin", "Condoral"], anciens: ["Murillon", "Hibouton", "Lamillon", "Macanet"] },
    "le sommet des aurores": { nouveaux: ["Condorin", "Condoral", "Sternelin", "Sternaurore"], anciens: ["Oncillon", "Oiflocon", "Hibouton"] },
  },
};
