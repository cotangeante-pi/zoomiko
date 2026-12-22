// LOT A (Codeur 446) : 19 familles (n° 256 à 274), 50 créatures de plus pour le MONDE 1 (rangs faible, normale, forte ; ni Majestueux ni Colossaux).
// De vrais animaux pas encore dans le jeu (coati, perdrix, canard colvert, carpe koï, ornithorynque, pic vert, sauterelle, mouflon, moule, dingo, ver de terre,
// huppe, albatros, chardonneret, tamarin lion doré, esturgeon, pintade, poney islandais, petit pingouin). Voir CREATURES-LOT-A.md.
// Même format que creatures.js (stats : 200 / 300 / 360 au départ, x1,4 au 2e stade, x1,75 au 3e ; attaques : seulement celles qui existent déjà dans ATTAQUES).
// ATTENTION : comme CREATURES_MONDE2 / 3, ces créatures sont ajoutées à la FIN de CREATURES par ajouterCreaturesLotA() (les n° des anciennes ne bougent pas :
// codes d'échange, sauvegardes). Elles n'ont PAS de champ « monde » : ce sont des créatures du monde 1 (sauvages.js les lit via leur champ `zones`, petiteCourante() les accepte).
// Pour le jeu : creatures-lot-a.js APRES creatures.js, puis appeler ajouterCreaturesLotA() APRES ajouterCreaturesMonde3() et AVANT jeu.js (FICHE est construite sur CREATURES) ;
// modeles-lot-a.js après modeles-boreal.js. Fichier généré par scratchpad/c446/gen.py : les textes sont dans data1.py / data2.py.
"use strict";
const CREATURES_LOT_A = [
 {
  "nom": "Coatinou",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 256,
  "evolue_en": "Coatiroux",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit coati roux au long museau et à la queue rayée de braise",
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
    "Queue touffue"
   ]
  ],
  "habitat": "la forêt (sous-bois chauds)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Coatiroux",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 256,
  "evolue_en": "Coatambre",
  "niveau_evolution": 32,
  "evolue_de": "Coatinou",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "coati roux aux anneaux de queue bien marqués et aux joues claires",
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
    "Queue touffue"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (sous-bois chauds)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Coatambre",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 256,
  "evolue_de": "Coatiroux",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand coati roux et ambré, queue annelée dressée, masque clair",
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
    "Queue touffue"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (sous-bois chauds)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Perdrinou",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 257,
  "evolue_en": "Perdrivif",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit poussin de perdrix au duvet roux et au bec corail",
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
    "Bec corail"
   ]
  ],
  "habitat": "le pré (champs secs et chauds)",
  "zones": [
   "pré",
   "terre volcanique"
  ]
 },
 {
  "nom": "Perdrivif",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 257,
  "evolue_en": "Perdrambre",
  "niveau_evolution": 32,
  "evolue_de": "Perdrinou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "jeune perdrix rousse aux flancs rayés de brun, bec et pattes rouges",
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
    "Bec corail"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (champs secs et chauds)",
  "zones": [
   "pré",
   "terre volcanique"
  ]
 },
 {
  "nom": "Perdrambre",
  "element": "Feu",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 257,
  "evolue_de": "Perdrivif",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "grande perdrix rouge au collier noir, flancs rayés, bec et pattes rouge corail",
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
    "Bec corail"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (champs secs et chauds)",
  "zones": [
   "pré",
   "terre volcanique"
  ]
 },
 {
  "nom": "Cancanou",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 258,
  "evolue_en": "Cancanelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit caneton jaune au bec orange et aux pieds palmés",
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
    "Queue en rame"
   ]
  ],
  "habitat": "l'étang (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Cancanelle",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 258,
  "evolue_en": "Colvertor",
  "niveau_evolution": 32,
  "evolue_de": "Cancanou",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "jeune canard gris-brun au bec jaune, aux plumes qui poussent",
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
    "Queue en rame"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Colvertor",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 258,
  "evolue_de": "Cancanelle",
  "stats": {
   "pv": 88,
   "attaque": 88,
   "defense": 87,
   "vitesse": 87
  },
  "apparence": "grand canard à tête vert bouteille, collier blanc et miroir bleu sur l'aile",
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
    "Queue en rame"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Carpinou",
  "element": "Eau",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 259,
  "evolue_en": "Carpelune",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite carpe orange et blanche aux petites moustaches",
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
    "Sieste"
   ],
   [
    12,
    "Poussée tranquille"
   ]
  ],
  "habitat": "l'étang (eaux claires)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Carpelune",
  "element": "Eau",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 259,
  "evolue_en": "Carpadore",
  "niveau_evolution": 32,
  "evolue_de": "Carpinou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "carpe koï aux grandes taches orange, blanches et noires",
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
    "Sieste"
   ],
   [
    12,
    "Poussée tranquille"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (eaux claires)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Carpadore",
  "element": "Eau",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 259,
  "evolue_de": "Carpelune",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grande carpe koï aux écailles brillantes, taches rouges et dorées, nageoires en voiles",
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
    "Sieste"
   ],
   [
    12,
    "Poussée tranquille"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (eaux claires)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Platypinou",
  "element": "Eau",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 260,
  "evolue_en": "Platyrive",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit ornithorynque brun au bec de canard tout mou et à la queue plate",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de queue plate"
   ]
  ],
  "habitat": "la rivière (berges calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Platyrive",
  "element": "Eau",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 260,
  "evolue_de": "Platypinou",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "ornithorynque brun-roux au large bec plat, pattes palmées et queue de castor",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de queue plate"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la rivière (berges calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Piverdin",
  "element": "Plante",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 261,
  "evolue_en": "Piverdon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit pic vert au duvet clair et à la petite tache rouge sur la tête",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de bois"
   ]
  ],
  "habitat": "la forêt (vieux arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Piverdon",
  "element": "Plante",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 261,
  "evolue_en": "Piverdor",
  "niveau_evolution": 32,
  "evolue_de": "Piverdin",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "pic vert aux ailes olive et à la calotte rouge, bec solide",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de bois"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (vieux arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Piverdor",
  "element": "Plante",
  "style": "attaquant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 261,
  "evolue_de": "Piverdon",
  "stats": {
   "pv": 123,
   "attaque": 166,
   "defense": 105,
   "vitesse": 131
  },
  "apparence": "grand pic vert et jaune, calotte rouge vif, masque noir, bec droit",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de bois"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (vieux arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Herbillon",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 262,
  "evolue_en": "Herbasaut",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite sauterelle verte aux longues antennes fines",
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
    "Bond du pré"
   ]
  ],
  "habitat": "le pré (hautes herbes)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Herbasaut",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 262,
  "evolue_de": "Herbillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "grande sauterelle verte aux longues pattes de saut, ailes repliées",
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
    "Bond du pré"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (hautes herbes)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Mouflinou",
  "element": "Pierre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 263,
  "evolue_en": "Mouflorn",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit agneau de mouflon brun, avec deux minuscules bosses de cornes",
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
    "Coup de cornes"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes caillouteuses)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Mouflorn",
  "element": "Pierre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 263,
  "evolue_en": "Moufloroc",
  "niveau_evolution": 32,
  "evolue_de": "Mouflinou",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "jeune mouflon brun-roux au ventre clair, cornes qui s'enroulent",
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
    "Coup de cornes"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes caillouteuses)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Moufloroc",
  "element": "Pierre",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 263,
  "evolue_de": "Mouflorn",
  "stats": {
   "pv": 189,
   "attaque": 179,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "grand mouflon aux grandes cornes en spirale, pelage brun et selle claire",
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
    "Coup de cornes"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pentes caillouteuses)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Mouletin",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 264,
  "evolue_en": "Moulenoir",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petite moule bleu-noir toute ronde, qui entrouvre ses coquilles",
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
    "Coquille dure"
   ]
  ],
  "habitat": "la plage (rochers au bord de la mer)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Moulenoir",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 264,
  "evolue_de": "Mouletin",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "grande moule bleu-noir aux coquilles lisses, accrochée par de petits fils",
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
    "Coquille dure"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "la plage (rochers au bord de la mer)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Dingolin",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 265,
  "evolue_en": "Dingoroux",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit chiot dingo couleur sable, oreilles dressées, bout de queue blanc",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Course du chacal"
   ]
  ],
  "habitat": "les dunes (terres sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Dingoroux",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 265,
  "evolue_en": "Dingomeute",
  "niveau_evolution": 32,
  "evolue_de": "Dingolin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune dingo roux et sable aux pattes blanches",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Course du chacal"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (terres sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Dingomeute",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 265,
  "evolue_de": "Dingoroux",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand dingo roux doré, museau fin, pattes et bout de queue blancs",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Course du chacal"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (terres sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Lombrinou",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 266,
  "evolue_en": "Lombrisol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "tout petit ver de terre rose, deux yeux ronds et un grand sourire",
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
    "Terrier surprise"
   ]
  ],
  "habitat": "les champs de terre (sol humide)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Lombrisol",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 266,
  "evolue_de": "Lombrinou",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "grand ver de terre rose à anneaux, avec une bande plus claire au milieu",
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
    "Terrier surprise"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (sol humide)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Huppelin",
  "element": "Air",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 267,
  "evolue_en": "Huppasol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit oiseau beige à la petite huppe en éventail et au bec courbe",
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
    "Coup de long bec"
   ]
  ],
  "habitat": "les falaises du vent (pelouses ouvertes)",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Huppasol",
  "element": "Air",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 267,
  "evolue_de": "Huppelin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "huppe beige rosé, grande huppe en éventail à bout noir, ailes rayées de noir et de blanc",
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
    "Coup de long bec"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (pelouses ouvertes)",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Albatrin",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 268,
  "evolue_en": "Albaplane",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit albatros tout duveteux, gris clair, au gros bec rose",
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
    "Sieste"
   ],
   [
    12,
    "Grandes ailes"
   ]
  ],
  "habitat": "les falaises du vent (bord de mer)",
  "zones": [
   "falaises du vent",
   "plage"
  ]
 },
 {
  "nom": "Albaplane",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 268,
  "evolue_en": "Albagrand",
  "niveau_evolution": 32,
  "evolue_de": "Albatrin",
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "jeune albatros blanc et brun aux longues ailes",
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
    "Sieste"
   ],
   [
    12,
    "Grandes ailes"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (bord de mer)",
  "zones": [
   "falaises du vent",
   "plage"
  ]
 },
 {
  "nom": "Albagrand",
  "element": "Air",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 268,
  "evolue_de": "Albaplane",
  "stats": {
   "pv": 231,
   "attaque": 137,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "grand albatros blanc aux immenses ailes noires et au bec rose, qui plane sur la mer",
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
    "Sieste"
   ],
   [
    12,
    "Grandes ailes"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (bord de mer)",
  "zones": [
   "falaises du vent",
   "plage"
  ]
 },
 {
  "nom": "Carduelin",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 269,
  "evolue_en": "Carduelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit oisillon beige au bec pointu et au front clair",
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
    "Chant flûté"
   ]
  ],
  "habitat": "les hauts plateaux (chardons et herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Carduelle",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 269,
  "evolue_en": "Carduéclat",
  "niveau_evolution": 32,
  "evolue_de": "Carduelin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "jeune chardonneret aux ailes jaunes et noires, visage rouge qui apparaît",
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
    "Chant flûté"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (chardons et herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Carduéclat",
  "element": "Électrique",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 269,
  "evolue_de": "Carduelle",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "chardonneret au visage rouge vif, bande jaune sur l'aile noire, bec fin",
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
    "Chant flûté"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (chardons et herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Tamarinou",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 270,
  "evolue_en": "Tamarisol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit singe tamarin doré tout léger, au poil soyeux",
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
    "Saut doré"
   ]
  ],
  "habitat": "la forêt (cimes des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Tamarisol",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 270,
  "evolue_en": "Tamarimane",
  "niveau_evolution": 32,
  "evolue_de": "Tamarinou",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "tamarin doré à la crinière soyeuse autour du visage",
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
    "Saut doré"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "la forêt (cimes des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Tamarimane",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 270,
  "evolue_de": "Tamarisol",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand tamarin doré à la crinière de lion flamboyante, aux longs doigts fins",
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
    "Saut doré"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "la forêt (cimes des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Esturinou",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 271,
  "evolue_en": "Esturplaque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit esturgeon argenté au museau pointu et aux petites moustaches",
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
    "Écailles dures"
   ]
  ],
  "habitat": "la rivière (fonds sableux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Esturplaque",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 271,
  "evolue_en": "Esturgrand",
  "niveau_evolution": 32,
  "evolue_de": "Esturinou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "esturgeon gris acier avec des rangées de plaques sur le dos et les flancs",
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
    "Écailles dures"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la rivière (fonds sableux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Esturgrand",
  "element": "Métal",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 271,
  "evolue_de": "Esturplaque",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "grand esturgeon gris acier brillant, plaques en armure, long museau",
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
    "Écailles dures"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la rivière (fonds sableux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Pintadin",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 272,
  "evolue_en": "Pintargent",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 56,
   "defense": 67,
   "vitesse": 27
  },
  "apparence": "petit pintadeau brun rayé, à la tête bleutée et à la petite crête",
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
    "Coups de bec"
   ]
  ],
  "habitat": "les champs de terre (bords des fermes)",
  "zones": [
   "champs de terre",
   "pré"
  ]
 },
 {
  "nom": "Pintargent",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 272,
  "evolue_de": "Pintadin",
  "stats": {
   "pv": 70,
   "attaque": 79,
   "defense": 93,
   "vitesse": 38
  },
  "apparence": "grande pintade grise mouchetée de blanc, casque sur la tête et joues bleues",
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
    "Coups de bec"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre (bords des fermes)",
  "zones": [
   "champs de terre",
   "pré"
  ]
 },
 {
  "nom": "Poniflocon",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 273,
  "evolue_en": "Ponineige",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit poulain tout poilu à la crinière blonde et aux joues rondes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Course dans la neige"
   ]
  ],
  "habitat": "la neige (prairies d'altitude)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Ponineige",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 273,
  "evolue_de": "Poniflocon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "poney trapu à la crinière épaisse, fourrure d'hiver et queue touffue",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Course dans la neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (prairies d'altitude)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Pingelin",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 274,
  "evolue_en": "Pinguelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit oisillon duveteux noir et blanc, au bec court et rond",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Glissade"
   ]
  ],
  "habitat": "la neige (falaises au bord de la mer)",
  "zones": [
   "neige",
   "plage"
  ]
 },
 {
  "nom": "Pinguelle",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 274,
  "evolue_en": "Pinguival",
  "niveau_evolution": 32,
  "evolue_de": "Pingelin",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune oiseau noir et blanc au bec aplati et aux ailes courtes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Glissade"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (falaises au bord de la mer)",
  "zones": [
   "neige",
   "plage"
  ]
 },
 {
  "nom": "Pinguival",
  "element": "Glace",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 274,
  "evolue_de": "Pinguelle",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand petit pingouin noir et blanc, bec large rayé de blanc, debout sur les rochers",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Glissade"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (falaises au bord de la mer)",
  "zones": [
   "neige",
   "plage"
  ]
 }
]
;
// ajoute (une seule fois) les créatures du lot A à la fin de CREATURES : renvoie le nombre ajouté (0 si c'était déjà fait)
function ajouterCreaturesLotA() {
  if (ajouterCreaturesLotA.fait) return 0;
  ajouterCreaturesLotA.fait = true;
  let n = 0;
  for (const c of CREATURES_LOT_A) if (!CREATURES_PAR_NOM[c.nom]) { CREATURES.push(c); CREATURES_PAR_NOM[c.nom] = c; n++; }
  return n;
}
