// monde-2.js : le profil du MONDE 2, « Les îles Soleil » (Codeur 387, étape 3A du projet TROIS MONDES, voir CONCEPTION-MONDES.md 4.1).
// Terrain seulement (îles, mer chaude, volcans, zones, villages placés, chemins, couleurs) : pas de décor, de bâtiments ni de créatures ici.
// Lu par monde-profil.js (construireMondeProfil(scene, PROFILS_MONDE[2])). Chargé seulement par essai-profil.html?profil=2 pour l'instant (jamais index.html).
// Carte : 600 m (taille 300). x vers l'est, z vers le sud. La grande île est au centre ; l'île des Sables noirs y est reliée par un banc de sable
// (à pied) ; l'île aux Oiseaux (Mouettes) est seulement atteignable en barque ; trois îlots sans village décorent l'horizon.
"use strict";
var PROFILS_MONDE = (typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE) || {};
PROFILS_MONDE[2] = {
  nom: "Les îles Soleil", graine: 22, taille: 300,
  niveauMer: -1, base: 3.2, fond: -6, amplitude: 2.4,
  depart: { x: 3, z: 98 }, maison: { x: 0, z: 94 },
  // le point d'arrivée du bateau : le quai de Port-Palmier, juste dans l'eau (cap = direction du large) ; debarque = le sable où l'on pose le joueur
  quai: { x: 0, z: 176, cap: 0, debarque: { x: 0, z: 160 } },
  iles: [
    { x: 5, z: 0, r: 165, irreg: 0.12 },                    // la grande île centrale
    { x: 170, z: 47, r: 16, irreg: 0.05, base: 1.2 },       // le banc de sable vers l'île des Sables noirs (3 disques qui se recouvrent)
    { x: 190, z: 49, r: 16, irreg: 0.05, base: 1.2 },
    { x: 207, z: 50, r: 16, irreg: 0.05, base: 1.2 },
    { x: 228, z: 52, r: 45, irreg: 0.1 },                   // l'île des Sables noirs
    { x: -225, z: -120, r: 52, irreg: 0.1 },                // l'île aux Oiseaux (en barque)
    { x: -70, z: 228, r: 16, irreg: 0.1, base: 2.2 },       // trois îlots sans village
    { x: 150, z: 228, r: 14, irreg: 0.1, base: 2.2 },
    { x: 240, z: -170, r: 22, irreg: 0.1, base: 2.4 },
  ],
  reliefs: [
    // le grand volcan : paisible, une fumée douce qui monte du cratère
    { type: "cone", x: 10, z: -115, r: 66, h: 40, bruit: 5, cratere: { r: 10, prof: 9 },
      teinte: [{ h0: 10, h1: 22, couleur: 0x7e746a, force: 0.8 }, { h0: 28, h1: 40, couleur: 0x9c6c4e, force: 0.55 }] },
    // un petit volcan endormi dans les coulées refroidies
    { type: "cone", x: 125, z: -95, r: 32, h: 14, bruit: 3, cratere: { r: 6, prof: 5 },
      teinte: [{ h0: 6, h1: 14, couleur: 0x80766e, force: 0.7 }] },
    // la falaise des Lianes, au nord-ouest de la forêt
    { type: "plateau", x: -100, z: -62, r: 40, h: 11, teinte: [{ h0: 8, h1: 14, couleur: 0xa09684, force: 0.45 }] },
  ],
  // le lagon (turquoise, près de Port-Palmier) et une mare dans la forêt
  lacs: [{ x: 100, z: 108, r: 26 }, { x: -62, z: 58, r: 13 }],
  plats: [],
  zones: [
    { nom: "le lagon", element: "Eau", aussi: ["Plante", "Air"], centre: { x: 62, z: 108 }, rayon: 82, niveaux: [18, 24], sol: 0x8fdc6a, alt: 0x7acb62, fin: 0.5,
      ancres: [{ x: 62, z: 128, r: 22, poids: 2 }, { x: 128, z: 90, r: 20 }, { x: 98, z: 75, r: 18 }, { x: 40, z: 90, r: 16 }] },
    { nom: "la forêt des lianes", element: "Plante", aussi: ["Terre", "Air"], centre: { x: -72, z: 8 }, rayon: 88, niveaux: [20, 26], sol: 0x34a050, alt: 0x2a8a45, fin: 0.4,
      ancres: [{ x: -70, z: -15, r: 28, poids: 2 }, { x: -108, z: 32, r: 26 }, { x: -48, z: 42, r: 22 }, { x: -118, z: -20, r: 20 }, { x: -30, z: 10, r: 18 }] },
    { nom: "la mangrove", element: "Eau", aussi: ["Terre", "Plante"], centre: { x: -112, z: 108 }, rayon: 52, niveaux: [22, 28], sol: 0x5fa86a, alt: 0x4c9560, fin: 0.5,
      ancres: [{ x: -98, z: 95, r: 20, poids: 2 }, { x: -125, z: 75, r: 18 }, { x: -70, z: 118, r: 16 }] },
    { nom: "la plage de sable noir", element: "Terre", aussi: ["Eau", "Air"], centre: { x: 228, z: 52 }, rayon: 52, niveaux: [24, 30], sol: 0x6a6672, alt: 0x7a7480, fin: 0.5,
      ancres: [{ x: 228, z: 30, r: 20, poids: 2 }, { x: 214, z: 75, r: 18 }, { x: 247, z: 55, r: 14 }] },
    { nom: "l'île aux oiseaux", element: "Air", aussi: ["Eau", "Plante"], centre: { x: -225, z: -120 }, rayon: 52, niveaux: [22, 28], sol: 0x9bd860, alt: 0x86c854, fin: 0.5,
      ancres: [{ x: -205, z: -138, r: 22, poids: 2 }, { x: -245, z: -105, r: 18 }, { x: -228, z: -95, r: 14 }] },
    { nom: "les coulées de lave refroidie", element: "Pierre", aussi: ["Feu", "Terre"], centre: { x: 108, z: -82 }, rayon: 62, niveaux: [28, 34], sol: 0x6e6670, alt: 0x80766f, fin: 0.5,
      ancres: [{ x: 90, z: -60, r: 22, poids: 2 }, { x: 140, z: -62, r: 20 }, { x: 70, z: -105, r: 18 }, { x: 125, z: -125, r: 16 }] },
    { nom: "le grand volcan", element: "Feu", aussi: ["Pierre", "Air"], centre: { x: 10, z: -115 }, rayon: 62, niveaux: [30, 36], sol: 0x77706a, alt: 0x8a7a68, fin: 0.5,
      ancres: [{ x: -30, z: -100, r: 20 }, { x: 50, z: -105, r: 20 }, { x: 10, z: -75, r: 20, poids: 2 }, { x: -5, z: -145, r: 16 }] },
  ],
  // 6 villages : Port-Palmier (arrivée du bateau, soin, boutique), les Pilotis (défi Eau, Corail), les Lianes (Plante, Liane),
  // les Sables noirs (Terre/Feu, Cendre), les Mouettes (Air, Brise des îles), le Cratère (Tournoi de 4 combats)
  villages: [
    { nom: "Port-Palmier", x: 0, z: 118, rayon: 34, port: true },
    { nom: "les Pilotis", x: -115, z: 98, rayon: 30, defi: "Eau", medaille: "Corail" },
    { nom: "le village des Lianes", x: -82, z: 8, rayon: 32, defi: "Plante", medaille: "Liane" },
    { nom: "le village des Sables noirs", x: 230, z: 52, rayon: 28, defi: "Terre", medaille: "Cendre" },
    { nom: "le village des Mouettes", x: -225, z: -120, rayon: 28, defi: "Air", medaille: "Brise des îles" },
    { nom: "le village du Cratère", x: 28, z: -42, rayon: 32, tournoi: true },
  ],
  // le gardien Engrenot (colossaux-fin.js, Codeur 398) : près du Cratère (Tournoi), un peu vers l'est ; posé là une fois le Tournoi du monde 2 gagné
  gardien: { x: 56, z: -62 },
  chemins: [
    [3, 98, 0, 118], [0, 118, 0, 140],                       // le quai
    [0, 118, -115, 98], [-115, 98, -125, 78],                // Port-Palmier -> les Pilotis
    [3, 98, -30, 40], [-30, 40, -82, 8], [-82, 8, -100, -20],  // vers la forêt des lianes
    [3, 98, 28, 30], [28, 30, 28, -42], [28, -42, 10, -75],  // vers le Cratère, puis au pied du volcan
    [28, -42, 90, -58], [90, -58, 128, -90],                 // les coulées de lave
    [3, 98, 62, 128], [62, 128, 98, 134],                    // la berge du lagon
    [3, 98, 80, 70], [80, 70, 150, 50], [150, 50, 230, 52],  // vers le banc de sable et l'île des Sables noirs
  ],
  couleurs: { sable: 0xf5e6b4, sableMouille: 0xc7b27c, chemin: 0xd8b878, roche: 0x8e867c, mer1: 0x4fdcd2, mer2: 0x1f90c8, lac: 0x42d6cc },
  sables: [{ x: 228, z: 52, r: 64, couleur: 0x4f4b58 }],        // sable noir autour de l'île des Sables noirs
  altitudes: [{ h0: 14, h1: 22, couleur: 0x8d8478, force: 0.35 }],
  pente: 0.78,
  fumees: [
    { x: 10, z: -115, grand: true },                            // le cratère : fumée douce
    { x: 125, z: -95 },                                         // le petit volcan
    { x: 70, z: -100 }, { x: -38, z: -88 },                     // deux sources chaudes
  ],
  ciel: { fond: 0x8fdaf4, brume: 0xcfeff5, brumeDebut: 110, brumeFin: 340 },
  meteo: { neige: false, chaleur: true },
  // Codeur 394 : les noms affichés des 7 zones (dans l'ordre de `zones` : jeu.js lit ZONES[i], regles.js les lit ici)
  zonesNoms: ["Le lagon", "La forêt des lianes", "La mangrove", "La plage de sable noir", "L'île aux oiseaux", "Les coulées de lave refroidie", "Le grand volcan"],
  // Codeur 394 : les créatures sauvages de chaque zone (lues par sauvages.js, format du Codeur 386). `nouveaux` = les créatures des îles (creatures.js, CREATURES_MONDE2,
  // jeu.js appelle ajouterCreaturesMonde2() sans condition) ; `anciens` = des créatures du monde 1 qui vivent aussi dans les îles chaudes. Pas de `niv` : les niveaux
  // de la zone (18 à 36) s'appliquent. Les troisièmes stades (Bécorarc, Toucarmin) s'obtiennent en faisant évoluer, pas en rencontre.
  sauvages: {
    "le lagon": { nouveaux: ["Bécorin", "Bécorail", "Mantinelle", "Mantazur"], anciens: ["Tropicot", "Angelazur", "Caretin", "Carettelle", "Delphinelle"] },
    "la forêt des lianes": { nouveaux: ["Arapiou", "Aracolor", "Singelet", "Singelor", "Toucanet", "Toucabec"], anciens: ["Okapinou", "Népenette", "Dorillon", "Tarsinou"] },
    "la mangrove": { nouveaux: ["Vasiot", "Vasaut", "Pincocot", "Pincocotier"], anciens: ["Capyrin", "Gruillon", "Oisonnet"] },
    "la plage de sable noir": { nouveaux: ["Iguanelle", "Iguamarée", "Pincocot", "Pincocotier"], anciens: ["Poulpelle", "Oursinoc", "Patellor", "Astéraure"] },
    "l'île aux oiseaux": { nouveaux: ["Toucanet", "Toucabec", "Azurpied", "Fouazur"], anciens: ["Canarillon", "Oisonnet", "Gruillon"] },
    "les coulées de lave refroidie": { nouveaux: ["Lavertin", "Lavertor"], anciens: ["Salamanor", "Coccibrase", "Pimenteau", "Makinou"] },
    "le grand volcan": { nouveaux: ["Lavertin", "Lavertor"], anciens: ["Crêtardent", "Flamandine", "Alezinot", "Frangeroux"] },
  },
};
