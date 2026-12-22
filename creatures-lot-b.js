// LOT B (Codeur 450) : 18 familles (n° 275 à 292), 50 créatures de plus pour le MONDE 1 (rangs faible, normale, forte ; ni Majestueux ni Colossaux).
// De vrais animaux pas encore dans le jeu (caracal, bouvreuil, poisson-clown, poule d'eau, chevreuil, rainette aux yeux rouges, bouquetin, bigorneau, quokka, faisan,
// perruche ondulée, papillon monarque, girafe, guêpier, percheron, cormoran, loup arctique, pétrel des neiges). Voir CREATURES-LOT-B.md.
// Même format que creatures-lot-a.js (stats : 200 / 300 au départ, x1,4 au 2e stade, x1,75 au 3e ; attaques : seulement celles qui existent déjà dans ATTAQUES).
// ATTENTION : comme le lot A, ces créatures sont ajoutées à la FIN de CREATURES par ajouterCreaturesLotB() (les n° des anciennes ne bougent pas : codes d'échange, sauvegardes).
// Elles n'ont PAS de champ « monde » : ce sont des créatures du monde 1 (sauvages.js les lit via leur champ `zones`, petiteCourante() les accepte).
// Pour le jeu : creatures-lot-b.js APRES creatures-lot-a.js, puis appeler ajouterCreaturesLotB() APRES ajouterCreaturesLotA() et AVANT jeu.js (FICHE est construite sur CREATURES) ;
// modeles-lot-b.js après modeles-lot-a.js. Fichier généré par scratchpad/c450/genb.py : les textes sont dans datab1.py / datab2.py.
"use strict";
const CREATURES_LOT_B = [
 {
  "nom": "Caraflou",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 275,
  "evolue_en": "Caraflamme",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit caracal sable aux oreilles rondes et à la queue courte",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond crépitant"
   ]
  ],
  "habitat": "les dunes chaudes (buissons secs)",
  "zones": [
   "dunes",
   "terre volcanique"
  ]
 },
 {
  "nom": "Caraflamme",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 275,
  "evolue_en": "Caralynx",
  "niveau_evolution": 32,
  "evolue_de": "Caraflou",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune caracal roux aux oreilles qui s'allongent, bouts noirs et joues blanches",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond crépitant"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "les dunes chaudes (buissons secs)",
  "zones": [
   "dunes",
   "terre volcanique"
  ]
 },
 {
  "nom": "Caralynx",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 275,
  "evolue_de": "Caraflamme",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand caracal roux aux longues oreilles à pinceaux noirs, tête haute et poitrail clair",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond crépitant"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "les dunes chaudes (buissons secs)",
  "zones": [
   "dunes",
   "terre volcanique"
  ]
 },
 {
  "nom": "Bouvrinou",
  "element": "Feu",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 276,
  "evolue_en": "Bouvrelin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit oiseau tout rond au duvet gris et au poitrail rose",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Poitrail ardent"
   ]
  ],
  "habitat": "la forêt (lisières et vergers)",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Bouvrelin",
  "element": "Feu",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 276,
  "evolue_en": "Bouvrosé",
  "niveau_evolution": 32,
  "evolue_de": "Bouvrinou",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "jeune bouvreuil à la calotte noire et au poitrail rose orangé",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Poitrail ardent"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (lisières et vergers)",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Bouvrosé",
  "element": "Feu",
  "style": "équilibré",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 276,
  "evolue_de": "Bouvrelin",
  "stats": {
   "pv": 88,
   "attaque": 88,
   "defense": 87,
   "vitesse": 87
  },
  "apparence": "grand bouvreuil au poitrail rouge vif, calotte noire, dos gris et ailes barrées",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Poitrail ardent"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (lisières et vergers)",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Clownillon",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 277,
  "evolue_en": "Clownador",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit poisson-clown orange à une seule bande blanche",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Zigzag de récif"
   ]
  ],
  "habitat": "la plage (eaux claires et anémones)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Clownador",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 277,
  "evolue_de": "Clownillon",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "grand poisson-clown orange à trois bandes blanches cerclées de noir et aux nageoires bordées",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Zigzag de récif"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (eaux claires et anémones)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Gallinou",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 278,
  "evolue_en": "Gallinade",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit poussin noir au crâne rouge et au bec jaune",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Plongeon"
   ]
  ],
  "habitat": "l'étang (roseaux et berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Gallinade",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 278,
  "evolue_de": "Gallinou",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "poule d'eau grise et noire au bouclier rouge sur le front, flancs rayés de blanc et longues pattes vertes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Plongeon"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (roseaux et berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Brocarou",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 279,
  "evolue_en": "Brocarlin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit faon de chevreuil roux tacheté de crème",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de feuille"
   ]
  ],
  "habitat": "la forêt (clairières et sous-bois)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Brocarlin",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 279,
  "evolue_en": "Brocardor",
  "niveau_evolution": 32,
  "evolue_de": "Brocarou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "jeune chevreuil brun-roux aux premières petites cornes et au miroir blanc",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de feuille"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (clairières et sous-bois)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Brocardor",
  "element": "Plante",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 279,
  "evolue_de": "Brocarlin",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "grand chevreuil brun aux cornes branchues, masque clair et miroir blanc sur la croupe",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de feuille"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (clairières et sous-bois)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Rubinou",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 280,
  "evolue_en": "Rubinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite rainette verte aux gros yeux rouges et aux orteils orange",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de liane"
   ]
  ],
  "habitat": "la forêt (feuilles larges et mares)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Rubinelle",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 280,
  "evolue_en": "Rubinade",
  "niveau_evolution": 32,
  "evolue_de": "Rubinou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "rainette verte aux yeux rouges, flancs bleus rayés de jaune et pieds orange",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de liane"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (feuilles larges et mares)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Rubinade",
  "element": "Plante",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 280,
  "evolue_de": "Rubinelle",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "grande rainette vert vif aux yeux rouges éclatants, flancs bleus et jaunes, grosses ventouses orange",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut de liane"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (feuilles larges et mares)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Bouquetou",
  "element": "Pierre",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 281,
  "evolue_en": "Bouquerin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit chevreau brun clair aux deux petites bosses de cornes",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Saut de roche"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes raides)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Bouquerin",
  "element": "Pierre",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 281,
  "evolue_en": "Bouquaroc",
  "niveau_evolution": 32,
  "evolue_de": "Bouquetou",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune bouquetin brun aux cornes qui se recourbent vers l'arrière et à la barbiche",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Saut de roche"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes raides)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Bouquaroc",
  "element": "Pierre",
  "style": "costaud",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 281,
  "evolue_de": "Bouquerin",
  "stats": {
   "pv": 157,
   "attaque": 149,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand bouquetin brun gris aux immenses cornes striées en arc, barbiche et dos puissant",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Saut de roche"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes raides)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Bigornou",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 282,
  "evolue_en": "Bigornelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petit bigorneau gris à la petite coquille en pointe",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Adhérence de roche"
   ]
  ],
  "habitat": "la plage (rochers à marée basse)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Bigornelle",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 282,
  "evolue_en": "Bigornacle",
  "niveau_evolution": 32,
  "evolue_de": "Bigornou",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "bigorneau à la coquille en spirale côtelée, bandes sombres et gros pied",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Adhérence de roche"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "la plage (rochers à marée basse)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Bigornacle",
  "element": "Pierre",
  "style": "mur",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 282,
  "evolue_de": "Bigornelle",
  "stats": {
   "pv": 93,
   "attaque": 82,
   "defense": 128,
   "vitesse": 47
  },
  "apparence": "grand bigorneau à la coquille haute à crêtes, couverte de petites balanes blanches",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Adhérence de roche"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "la plage (rochers à marée basse)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Quokinou",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 283,
  "evolue_en": "Quokalin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit quokka rond, brun-roux, tout petit museau et petites oreilles",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Bajoues pleines"
   ]
  ],
  "habitat": "le pré (buissons et herbes hautes)",
  "zones": [
   "pré",
   "dunes"
  ]
 },
 {
  "nom": "Quokalin",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 283,
  "evolue_en": "Quokasol",
  "niveau_evolution": 32,
  "evolue_de": "Quokinou",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "jeune quokka brun-roux au visage souriant et au ventre clair",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Bajoues pleines"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "le pré (buissons et herbes hautes)",
  "zones": [
   "pré",
   "dunes"
  ]
 },
 {
  "nom": "Quokasol",
  "element": "Terre",
  "style": "endurant",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 283,
  "evolue_de": "Quokalin",
  "stats": {
   "pv": 128,
   "attaque": 76,
   "defense": 93,
   "vitesse": 53
  },
  "apparence": "grand quokka roux dodu, large sourire, pattes avant potelées et queue courte",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Bajoues pleines"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "le pré (buissons et herbes hautes)",
  "zones": [
   "pré",
   "dunes"
  ]
 },
 {
  "nom": "Faisanou",
  "element": "Terre",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 284,
  "evolue_en": "Faisanelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit poussin de faisan brun-jaune rayé de sombre",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Becquetage de grain"
   ]
  ],
  "habitat": "les champs de terre (haies et lisières)",
  "zones": [
   "champs de terre",
   "forêt"
  ]
 },
 {
  "nom": "Faisanelle",
  "element": "Terre",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 284,
  "evolue_en": "Faisandor",
  "niveau_evolution": 32,
  "evolue_de": "Faisanou",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "jeune faisan brun tacheté au visage rouge et à la queue qui s'allonge",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Becquetage de grain"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (haies et lisières)",
  "zones": [
   "champs de terre",
   "forêt"
  ]
 },
 {
  "nom": "Faisandor",
  "element": "Terre",
  "style": "attaquant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 284,
  "evolue_de": "Faisanelle",
  "stats": {
   "pv": 123,
   "attaque": 166,
   "defense": 105,
   "vitesse": 131
  },
  "apparence": "grand faisan cuivré au collier blanc, tête verte, joues rouges et très longue queue barrée",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Becquetage de grain"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (haies et lisières)",
  "zones": [
   "champs de terre",
   "forêt"
  ]
 },
 {
  "nom": "Ondulou",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 285,
  "evolue_en": "Ondulette",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite perruche toute ronde, jaune pâle, au bec rose",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Acrobatie de branche"
   ]
  ],
  "habitat": "le pré (herbes sèches et arbustes)",
  "zones": [
   "pré",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Ondulette",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 285,
  "evolue_en": "Ondulor",
  "niveau_evolution": 32,
  "evolue_de": "Ondulou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "jeune perruche jaune et verte au dos strié de noir et aux joues bleues",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Acrobatie de branche"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (herbes sèches et arbustes)",
  "zones": [
   "pré",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Ondulor",
  "element": "Air",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 285,
  "evolue_de": "Ondulette",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "grande perruche verte et jaune à la tête jaune, joues bleues, points noirs et longue queue bleue",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Acrobatie de branche"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (herbes sèches et arbustes)",
  "zones": [
   "pré",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Monarquet",
  "element": "Air",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 286,
  "evolue_en": "Monarquelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petite chenille rayée de jaune, de blanc et de noir, avec deux petites antennes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Envol groupé"
   ]
  ],
  "habitat": "le pré (fleurs et asclépiades)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Monarquelle",
  "element": "Air",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 286,
  "evolue_de": "Monarquet",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand papillon monarque orange veiné de noir, bord des ailes noir tacheté de blanc",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Envol groupé"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (fleurs et asclépiades)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Girafinou",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 287,
  "evolue_en": "Girafelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit girafon doré aux taches brunes, au cou court et aux deux petites cornes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bondissement"
   ]
  ],
  "habitat": "les dunes et les hauts plateaux (savane)",
  "zones": [
   "dunes",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Girafelle",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 287,
  "evolue_en": "Girafoudre",
  "niveau_evolution": 32,
  "evolue_de": "Girafinou",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune girafe dorée au cou qui s'allonge, taches brunes et cornes à touffes sombres",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bondissement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les dunes et les hauts plateaux (savane)",
  "zones": [
   "dunes",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Girafoudre",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 287,
  "evolue_de": "Girafelle",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grande girafe au très long cou, robe dorée à grandes taches brunes, cornes à touffes et crinière brune",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bondissement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les dunes et les hauts plateaux (savane)",
  "zones": [
   "dunes",
   "hauts plateaux"
  ]
 },
 {
  "nom": "Guépinou",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 288,
  "evolue_en": "Guépiazur",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit oiseau tout rond, vert-jaune, au bec fin un peu courbe",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Éclat des ailes"
   ]
  ],
  "habitat": "les dunes (talus de sable et prés)",
  "zones": [
   "dunes",
   "pré"
  ]
 },
 {
  "nom": "Guépiazur",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 288,
  "evolue_de": "Guépinou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "guêpier vif aux couleurs éclatantes : gorge jaune, ventre bleu-vert, calotte brune, bandeau noir et longs brins à la queue",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Éclat des ailes"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les dunes (talus de sable et prés)",
  "zones": [
   "dunes",
   "pré"
  ]
 },
 {
  "nom": "Percherou",
  "element": "Métal",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 289,
  "evolue_en": "Percherelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit poulain gris pommelé aux grosses pattes et à la crinière courte",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de buffle"
   ]
  ],
  "habitat": "les champs de terre (prés et fermes)",
  "zones": [
   "champs de terre",
   "pré"
  ]
 },
 {
  "nom": "Percherelle",
  "element": "Métal",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 289,
  "evolue_en": "Percherond",
  "niveau_evolution": 32,
  "evolue_de": "Percherou",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune cheval de trait gris pommelé, large poitrail et crinière épaisse",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de buffle"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre (prés et fermes)",
  "zones": [
   "champs de terre",
   "pré"
  ]
 },
 {
  "nom": "Percherond",
  "element": "Métal",
  "style": "costaud",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 289,
  "evolue_de": "Percherelle",
  "stats": {
   "pv": 157,
   "attaque": 149,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand cheval de trait gris acier, très large, crinière et queue fournies, fanons aux sabots",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de buffle"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre (prés et fermes)",
  "zones": [
   "champs de terre",
   "pré"
  ]
 },
 {
  "nom": "Cormorin",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 290,
  "evolue_en": "Cormoline",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 56,
   "defense": 67,
   "vitesse": 27
  },
  "apparence": "petit cormoran tout noir et duveteux, au bec gris à crochet",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Bec-lance"
   ]
  ],
  "habitat": "la plage et la rivière (rochers et pontons)",
  "zones": [
   "plage",
   "étang et rivière"
  ]
 },
 {
  "nom": "Cormoline",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 290,
  "evolue_en": "Cormoranor",
  "niveau_evolution": 32,
  "evolue_de": "Cormorin",
  "stats": {
   "pv": 70,
   "attaque": 79,
   "defense": 93,
   "vitesse": 38
  },
  "apparence": "jeune cormoran brun sombre au ventre clair et à la gorge jaune",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Bec-lance"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage et la rivière (rochers et pontons)",
  "zones": [
   "plage",
   "étang et rivière"
  ]
 },
 {
  "nom": "Cormoranor",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 290,
  "evolue_de": "Cormoline",
  "stats": {
   "pv": 87,
   "attaque": 99,
   "defense": 117,
   "vitesse": 47
  },
  "apparence": "grand cormoran noir luisant, gorge jaune et joues blanches, ailes grandes ouvertes pour sécher",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Bec-lance"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage et la rivière (rochers et pontons)",
  "zones": [
   "plage",
   "étang et rivière"
  ]
 },
 {
  "nom": "Louvarin",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 291,
  "evolue_en": "Louvargent",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit louveteau blanc crème aux grandes pattes et aux oreilles rondes",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond poudreux"
   ]
  ],
  "habitat": "la neige (toundra et banquise)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Louvargent",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 291,
  "evolue_en": "Louvarctic",
  "niveau_evolution": 32,
  "evolue_de": "Louvarin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune loup blanc au museau long, aux oreilles dressées et à la queue touffue",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond poudreux"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (toundra et banquise)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Louvarctic",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 291,
  "evolue_de": "Louvargent",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand loup arctique tout blanc, épaisse fourrure aux joues, queue fournie et tête haute",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond poudreux"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (toundra et banquise)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Pétrelin",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 292,
  "evolue_en": "Pétrelune",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit poussin de pétrel tout blanc et duveteux, au bec noir",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol en V givré"
   ]
  ],
  "habitat": "la neige et les falaises du vent (glace et rochers)",
  "zones": [
   "neige",
   "falaises du vent"
  ]
 },
 {
  "nom": "Pétrelune",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 292,
  "evolue_en": "Pétrelaile",
  "niveau_evolution": 32,
  "evolue_de": "Pétrelin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "jeune pétrel blanc aux ailes bordées de gris et au bec noir",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol en V givré"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige et les falaises du vent (glace et rochers)",
  "zones": [
   "neige",
   "falaises du vent"
  ]
 },
 {
  "nom": "Pétrelaile",
  "element": "Glace",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 292,
  "evolue_de": "Pétrelune",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "grand pétrel des neiges tout blanc aux grandes ailes déployées, bec et yeux noirs, queue blanche",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol en V givré"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige et les falaises du vent (glace et rochers)",
  "zones": [
   "neige",
   "falaises du vent"
  ]
 }
]
;
// ajoute (une seule fois) les créatures du lot B à la fin de CREATURES : renvoie le nombre ajouté (0 si c'était déjà fait)
function ajouterCreaturesLotB() {
  if (ajouterCreaturesLotB.fait) return 0;
  ajouterCreaturesLotB.fait = true;
  let n = 0;
  for (const c of CREATURES_LOT_B) if (!CREATURES_PAR_NOM[c.nom]) { CREATURES.push(c); CREATURES_PAR_NOM[c.nom] = c; n++; }
  return n;
}
