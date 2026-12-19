// Les 577 créatures du jeu : les 188 d'origine (180 + 8 rares à deux éléments, rare2, ne pas réordonner), puis les 3es stades, puis les nouvelles familles (voir CREATURES-200.md, CREATURES.md et ATTAQUES.md).
// Champs : stade (1 à 4), nstades (nombre de stades de la famille), famille (n° 1 à 235), rang (faible / normale / forte / majestueux / supergiga), evolue_en / niveau_evolution, evolue_de ;
// Totaux de départ par rang : faible 200, normale 300, forte 360, majestueux 650, supergiga 750 (Codeur 255 : les 6 anciennes familles majestueuses sont devenues fortes ; 14 Majestueux inventés n° 201 à 214 ; 20 végétales n° 215 à 234 ; Colossal n° 235, unique).
// pour les nouvelles : habitat (texte), zones (noms de zones du monde où elle vit), nocturne (true : sort la nuit).
// attaques : [niveau où elle est apprise, nom]. Une créature garde au plus 4 attaques :
// la grande attaque de l'élément (niveau 24, après l'évolution) remplace la petite.
const ATTAQUES = {
 "Coup de dents": {
  "nom": "Coup de dents",
  "element": "Neutre",
  "puissance": 60,
  "precision": 100,
  "effet": null,
  "texte": "il mord l'adversaire"
 },
 "Coup d'épaule": {
  "nom": "Coup d'épaule",
  "element": "Neutre",
  "puissance": 45,
  "precision": 100,
  "effet": null,
  "texte": "il fonce et pousse de l'épaule"
 },
 "Bousculade": {
  "nom": "Bousculade",
  "element": "Neutre",
  "puissance": 45,
  "precision": 100,
  "effet": null,
  "texte": "il pousse l'adversaire de tout son poids"
 },
 "Grosse poussée": {
  "nom": "Grosse poussée",
  "element": "Neutre",
  "puissance": 60,
  "precision": 90,
  "effet": null,
  "texte": "une poussée puissante mais moins précise"
 },
 "Attaque éclair": {
  "nom": "Attaque éclair",
  "element": "Neutre",
  "puissance": 40,
  "precision": 100,
  "effet": "frappe toujours en premier",
  "texte": "il fonce si vite qu'il frappe avant l'autre"
 },
 "Concentration": {
  "nom": "Concentration",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "son Attaque monte",
  "texte": "son Attaque monte"
 },
 "Regard perçant": {
  "nom": "Regard perçant",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "la Défense de l'adversaire baisse",
  "texte": "la Défense de l'adversaire baisse"
 },
 "Se blottir": {
  "nom": "Se blottir",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "sa Défense monte",
  "texte": "sa Défense monte"
 },
 "Échauffement": {
  "nom": "Échauffement",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "son Attaque et sa Défense montent un peu",
  "texte": "son Attaque et sa Défense montent un peu"
 },
 "Agilité": {
  "nom": "Agilité",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "sa Vitesse monte beaucoup",
  "texte": "sa Vitesse monte beaucoup"
 },
 "Sieste": {
  "nom": "Sieste",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "il dort un tour et récupère la moitié de ses PV",
  "texte": "il dort un tour et récupère la moitié de ses PV"
 },
 "Petite flamme": {
  "nom": "Petite flamme",
  "element": "Feu",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il souffle une petite flamme"
 },
 "Vague de chaleur": {
  "nom": "Vague de chaleur",
  "element": "Feu",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "une grosse vague d'air brûlant"
 },
 "Jet d'eau": {
  "nom": "Jet d'eau",
  "element": "Eau",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il crache un jet d'eau"
 },
 "Grande vague": {
  "nom": "Grande vague",
  "element": "Eau",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "une grosse vague qui renverse"
 },
 "Lasso de liane": {
  "nom": "Lasso de liane",
  "element": "Plante",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il fouette avec une liane"
 },
 "Tempête de pétales": {
  "nom": "Tempête de pétales",
  "element": "Plante",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "un tourbillon de pétales et de feuilles"
 },
 "Jet de cailloux": {
  "nom": "Jet de cailloux",
  "element": "Pierre",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il lance des petits cailloux"
 },
 "Chute de pierres": {
  "nom": "Chute de pierres",
  "element": "Pierre",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "des pierres tombent sur l'adversaire"
 },
 "Jet de boue": {
  "nom": "Jet de boue",
  "element": "Terre",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il envoie de la boue"
 },
 "Tremblement de terre": {
  "nom": "Tremblement de terre",
  "element": "Terre",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "il fait trembler tout le sol"
 },
 "Coup de vent": {
  "nom": "Coup de vent",
  "element": "Air",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "un coup d'aile ou de vent"
 },
 "Grand souffle": {
  "nom": "Grand souffle",
  "element": "Air",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "un vent très fort qui emporte tout"
 },
 "Petite décharge": {
  "nom": "Petite décharge",
  "element": "Électrique",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "une petite décharge électrique"
 },
 "Coup de foudre": {
  "nom": "Coup de foudre",
  "element": "Électrique",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "un gros éclair"
 },
 "Coup de métal": {
  "nom": "Coup de métal",
  "element": "Métal",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "il frappe avec une partie dure comme le métal"
 },
 "Charge blindée": {
  "nom": "Charge blindée",
  "element": "Métal",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "il fonce, dur comme l'acier"
 },
 "Brise gelée": {
  "nom": "Brise gelée",
  "element": "Glace",
  "puissance": 40,
  "precision": 100,
  "effet": null,
  "texte": "un petit vent glacé"
 },
 "Tempête de neige": {
  "nom": "Tempête de neige",
  "element": "Glace",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "une grosse tempête de neige"
 },
 "Queue brûlante": {
  "nom": "Queue brûlante",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de queue chaude comme une braise"
 },
 "Patte de braise": {
  "nom": "Patte de braise",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une grosse patte chaude"
 },
 "Course ardente": {
  "nom": "Course ardente",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il court en laissant de l'herbe roussie"
 },
 "Pince chauffée": {
  "nom": "Pince chauffée",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pince avec une pince brûlante"
 },
 "Bave bouillante": {
  "nom": "Bave bouillante",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il crache une bave très chaude"
 },
 "Poudre chaude": {
  "nom": "Poudre chaude",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il secoue une poudre chaude de ses ailes"
 },
 "Griffes chaudes": {
  "nom": "Griffes chaudes",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il griffe avec des griffes chaudes"
 },
 "Bond crépitant": {
  "nom": "Bond crépitant",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute en faisant crépiter l'air chaud"
 },
 "Charge brûlante": {
  "nom": "Charge brûlante",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce, poil fumant de chaleur"
 },
 "Bulle de soufre": {
  "nom": "Bulle de soufre",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il crache une bulle chaude qui pique le nez"
 },
 "Coup de nageoire": {
  "nom": "Coup de nageoire",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de nageoire mouillée"
 },
 "Danse des vagues": {
  "nom": "Danse des vagues",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il tourbillonne dans l'eau et frappe"
 },
 "Plat ventre": {
  "nom": "Plat ventre",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute et retombe à plat dans l'eau"
 },
 "Pince d'écume": {
  "nom": "Pince d'écume",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pince en faisant mousser l'eau"
 },
 "Plongeon": {
  "nom": "Plongeon",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il plonge et ressort d'un coup"
 },
 "Jet du dos": {
  "nom": "Jet du dos",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il souffle un jet d'eau par le dos"
 },
 "Coup de courant": {
  "nom": "Coup de courant",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce avec le courant"
 },
 "Tourbillon d'eau": {
  "nom": "Tourbillon d'eau",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fait tourner l'eau autour de l'autre"
 },
 "Coup de queue plate": {
  "nom": "Coup de queue plate",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe l'eau de sa queue plate"
 },
 "Saut des embruns": {
  "nom": "Saut des embruns",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute hors de l'eau en éclaboussant"
 },
 "Coup de bois": {
  "nom": "Coup de bois",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses bois feuillus"
 },
 "Câlin de mousse": {
  "nom": "Câlin de mousse",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il serre l'adversaire dans sa mousse"
 },
 "Langue collante": {
  "nom": "Langue collante",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il attrape avec sa longue langue"
 },
 "Pluie de glands": {
  "nom": "Pluie de glands",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il secoue ses bois et des glands tombent"
 },
 "Coup de bec fleuri": {
  "nom": "Coup de bec fleuri",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de bec rapide"
 },
 "Coup d'eucalyptus": {
  "nom": "Coup d'eucalyptus",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe avec une branche d'eucalyptus"
 },
 "Bond du pré": {
  "nom": "Bond du pré",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute dans l'herbe et frappe des pattes"
 },
 "Dos piquant": {
  "nom": "Dos piquant",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se retourne et pique avec son dos"
 },
 "Feuille glissante": {
  "nom": "Feuille glissante",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fait glisser l'autre sur une feuille"
 },
 "Nuage de pollen": {
  "nom": "Nuage de pollen",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un nuage de pollen qui fait éternuer"
 },
 "Carapace roulante": {
  "nom": "Carapace roulante",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il rentre dans sa carapace et roule"
 },
 "Piquants de pierre": {
  "nom": "Piquants de pierre",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se met en boule et pique"
 },
 "Roulade": {
  "nom": "Roulade",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il roule comme un rocher"
 },
 "Coup de crête": {
  "nom": "Coup de crête",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe avec sa crête dure"
 },
 "Boule de pierre": {
  "nom": "Boule de pierre",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se roule en boule et fonce"
 },
 "Coquille dure": {
  "nom": "Coquille dure",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce coquille en avant"
 },
 "Piqué": {
  "nom": "Piqué",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pique du ciel comme une pierre qui tombe"
 },
 "Sifflet des rochers": {
  "nom": "Sifflet des rochers",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il siffle et lance des cailloux"
 },
 "Saut de falaise": {
  "nom": "Saut de falaise",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute d'en haut sur l'autre"
 },
 "Coup de cornes": {
  "nom": "Coup de cornes",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de cornes très dur"
 },
 "Coup de pelle": {
  "nom": "Coup de pelle",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe avec ses griffes en pelle"
 },
 "Terrier surprise": {
  "nom": "Terrier surprise",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il creuse et ressort sous l'autre"
 },
 "Coup de pattes arrière": {
  "nom": "Coup de pattes arrière",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses grandes pattes"
 },
 "Jet de sable": {
  "nom": "Jet de sable",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il gratte et envoie du sable"
 },
 "Écailles serrées": {
  "nom": "Écailles serrées",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se roule et ses écailles frappent"
 },
 "Coup de griffes": {
  "nom": "Coup de griffes",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il griffe avec ses griffes de creuseur"
 },
 "Bain de boue": {
  "nom": "Bain de boue",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il éclabousse de boue"
 },
 "Mâchoires": {
  "nom": "Mâchoires",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pince avec ses mâchoires"
 },
 "Galop": {
  "nom": "Galop",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce au galop"
 },
 "Coup de patte au sol": {
  "nom": "Coup de patte au sol",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il tape du pied et le sol tremble"
 },
 "Piqué du faucon": {
  "nom": "Piqué du faucon",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il plonge du ciel très vite"
 },
 "Laine douce": {
  "nom": "Laine douce",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se colle à l'autre dans sa laine"
 },
 "Vol rasant": {
  "nom": "Vol rasant",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il passe en rasant et frappe d'une aile"
 },
 "Balancier": {
  "nom": "Balancier",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se balance et frappe des pieds"
 },
 "Vol plané": {
  "nom": "Vol plané",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il plane et tombe sur l'autre"
 },
 "Cri strident": {
  "nom": "Cri strident",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un cri aigu qui fait reculer"
 },
 "Battement rapide": {
  "nom": "Battement rapide",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses ailes battent très vite et frappent"
 },
 "Grandes ailes": {
  "nom": "Grandes ailes",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un énorme coup d'ailes"
 },
 "Coup de long bec": {
  "nom": "Coup de long bec",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe de son long bec"
 },
 "Vol silencieux": {
  "nom": "Vol silencieux",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il arrive sans bruit et frappe"
 },
 "Poil électrique": {
  "nom": "Poil électrique",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "son poil hérissé fait une décharge"
 },
 "Coup de cornes chargé": {
  "nom": "Coup de cornes chargé",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de cornes qui picote"
 },
 "Décharge d'anguille": {
  "nom": "Décharge d'anguille",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une vraie décharge d'anguille électrique"
 },
 "Clignotement": {
  "nom": "Clignotement",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle clignote si fort que l'autre est ébloui"
 },
 "Laine qui picote": {
  "nom": "Laine qui picote",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "sa laine frotte et fait des étincelles"
 },
 "Piquants qui grésillent": {
  "nom": "Piquants qui grésillent",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pique et ça fait une décharge"
 },
 "Grondement": {
  "nom": "Grondement",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il gronde comme le tonnerre"
 },
 "Sprint": {
  "nom": "Sprint",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il court plus vite que l'éclair"
 },
 "Carapace chargée": {
  "nom": "Carapace chargée",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce carapace en avant"
 },
 "Zigzag": {
  "nom": "Zigzag",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il court en zigzag et frappe"
 },
 "Corne d'acier": {
  "nom": "Corne d'acier",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de corne dure comme l'acier"
 },
 "Grandes mâchoires": {
  "nom": "Grandes mâchoires",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pince avec ses grandes mâchoires"
 },
 "Crocs d'acier": {
  "nom": "Crocs d'acier",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il mord avec des crocs durs"
 },
 "Bond du lynx": {
  "nom": "Bond du lynx",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il bondit et frappe des pattes"
 },
 "Bras rapides": {
  "nom": "Bras rapides",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe très vite avec ses bras"
 },
 "Coup de museau": {
  "nom": "Coup de museau",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pousse fort du museau"
 },
 "Cri de cloche": {
  "nom": "Cri de cloche",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un cri qui sonne comme une cloche"
 },
 "Coup de poing": {
  "nom": "Coup de poing",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un gros coup de poing"
 },
 "Écailles dures": {
  "nom": "Écailles dures",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe de ses écailles dures"
 },
 "Coups de bec": {
  "nom": "Coups de bec",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il tape très vite du bec, comme sur un arbre"
 },
 "Glissade": {
  "nom": "Glissade",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il glisse sur la glace et fonce"
 },
 "Ailes de givre": {
  "nom": "Ailes de givre",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses ailes froides frôlent l'autre"
 },
 "Glissade sur le ventre": {
  "nom": "Glissade sur le ventre",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il glisse sur le ventre et fonce"
 },
 "Coup de front": {
  "nom": "Coup de front",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce tête baissée"
 },
 "Coup de défenses": {
  "nom": "Coup de défenses",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses grandes défenses"
 },
 "Saut dans la neige": {
  "nom": "Saut dans la neige",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute dans la neige et retombe sur l'autre"
 },
 "Pinces gelées": {
  "nom": "Pinces gelées",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pince avec des pinces glacées"
 },
 "Course dans la neige": {
  "nom": "Course dans la neige",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il court si vite qu'il soulève la neige"
 },
 "Grosse patte froide": {
  "nom": "Grosse patte froide",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un gros coup de patte froide"
 },
 "Vague froide": {
  "nom": "Vague froide",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle soulève une vague d'eau glacée"
 },
 "Défense de glace": {
  "nom": "Défense de glace",
  "element": "Glace",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "il frappe avec sa longue défense en spirale"
 },
 "Souffle du désert": {
  "nom": "Souffle du désert",
  "element": "Feu",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "un souffle chaud comme le vent des dunes"
 },
 "Plumes d'éventail": {
  "nom": "Plumes d'éventail",
  "element": "Air",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "il ouvre ses plumes et brasse un grand vent"
 },
 "Pince d'acier": {
  "nom": "Pince d'acier",
  "element": "Métal",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "une pince puissante, dure comme l'acier"
 },
 "Décharge de raie": {
  "nom": "Décharge de raie",
  "element": "Électrique",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "une décharge électrique, comme celle de la vraie raie torpille"
 },
 "Vol de neige": {
  "nom": "Vol de neige",
  "element": "Glace",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "elle fonce en silence au ras de la neige"
 },
 "Plongeon brûlant": {
  "nom": "Plongeon brûlant",
  "element": "Feu",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "il plonge du ciel, les ailes chaudes"
 },
 "Éperon rouge": {
  "nom": "Éperon rouge",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup d'éperon rapide"
 },
 "Queue tachetée": {
  "nom": "Queue tachetée",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un large coup de queue"
 },
 "Carapace à points": {
  "nom": "Carapace à points",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle fonce sous sa carapace rouge"
 },
 "Bec corail": {
  "nom": "Bec corail",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de son bec courbé"
 },
 "Huppe rouge": {
  "nom": "Huppe rouge",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce huppe dressée"
 },
 "Queue touffue": {
  "nom": "Queue touffue",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de queue en panache"
 },
 "Saut de branche": {
  "nom": "Saut de branche",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il bondit d'une branche et retombe dessus"
 },
 "Étreinte de bras": {
  "nom": "Étreinte de bras",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses longs bras attrapent et soulèvent"
 },
 "Ruade alezane": {
  "nom": "Ruade alezane",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il rue des deux pattes arrière"
 },
 "Poitrail ardent": {
  "nom": "Poitrail ardent",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pique poitrail en avant"
 },
 "Cornes rousses": {
  "nom": "Cornes rousses",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses cornes arrondies"
 },
 "Zigzag de récif": {
  "nom": "Zigzag de récif",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il file en zigzag entre les rochers"
 },
 "Huit bras": {
  "nom": "Huit bras",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle frappe et attrape de ses huit bras"
 },
 "Saut du dauphin": {
  "nom": "Saut du dauphin",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il jaillit de l'eau et retombe sur l'autre"
 },
 "Carapace des mers": {
  "nom": "Carapace des mers",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle pousse de toute sa carapace"
 },
 "Remontée de cascade": {
  "nom": "Remontée de cascade",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute la cascade et retombe sur l'autre"
 },
 "Pince de ruisseau": {
  "nom": "Pince de ruisseau",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une pince qui serre fort"
 },
 "Étreinte étoilée": {
  "nom": "Étreinte étoilée",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle s'accroche de ses cinq bras"
 },
 "Poussée tranquille": {
  "nom": "Poussée tranquille",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pousse doucement mais très lourdement"
 },
 "Battement de cygne": {
  "nom": "Battement de cygne",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de ses ailes"
 },
 "Queue en rame": {
  "nom": "Queue en rame",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de sa queue plate"
 },
 "Poussée de berge": {
  "nom": "Poussée de berge",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pousse l'autre vers l'eau"
 },
 "Saut de feuille": {
  "nom": "Saut de feuille",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute de feuille en feuille et retombe dessus"
 },
 "Tige raide": {
  "nom": "Tige raide",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se raidit comme une branche et pousse"
 },
 "Museau souple": {
  "nom": "Museau souple",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il attrape et pousse de son museau"
 },
 "Coup de bambou": {
  "nom": "Coup de bambou",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de tige de bambou"
 },
 "Sabot rayé": {
  "nom": "Sabot rayé",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de sabot rapide"
 },
 "Roulé-boulé du pré": {
  "nom": "Roulé-boulé du pré",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il roule dans l'herbe et heurte l'autre"
 },
 "Crachat de foin": {
  "nom": "Crachat de foin",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il crache une boulette d'herbe mâchée"
 },
 "Charge de noisette": {
  "nom": "Charge de noisette",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce en lançant des noisettes"
 },
 "Saut de liane": {
  "nom": "Saut de liane",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se balance et fonce"
 },
 "Bec sonde": {
  "nom": "Bec sonde",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il plante son long bec"
 },
 "Saut d'arbre": {
  "nom": "Saut d'arbre",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute d'une branche sur l'autre"
 },
 "Roue de plumes": {
  "nom": "Roue de plumes",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il ouvre sa roue et fonce dessus"
 },
 "Bond de pierre en pierre": {
  "nom": "Bond de pierre en pierre",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute de roche en roche et retombe dessus"
 },
 "Poussée laineuse": {
  "nom": "Poussée laineuse",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une grosse poussée, toute en laine"
 },
 "Saut de roche": {
  "nom": "Saut de roche",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un bond puissant des deux pattes"
 },
 "Nuage de poussière": {
  "nom": "Nuage de poussière",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se roule et envoie un nuage de poussière grise"
 },
 "Cri du daman": {
  "nom": "Cri du daman",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand cri qui fait reculer"
 },
 "Bec de roc": {
  "nom": "Bec de roc",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de bec bien droit"
 },
 "Bec de muraille": {
  "nom": "Bec de muraille",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il grimpe et pique de son long bec fin"
 },
 "Boule de piquants": {
  "nom": "Boule de piquants",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il roule en boule piquante"
 },
 "Adhérence de roche": {
  "nom": "Adhérence de roche",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle se plaque et résiste à tout"
 },
 "Pattes ventouses": {
  "nom": "Pattes ventouses",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se colle et frappe de ses pattes"
 },
 "Queue en point d'exclamation": {
  "nom": "Queue en point d'exclamation",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de queue rayée dressée"
 },
 "Ruade d'âne": {
  "nom": "Ruade d'âne",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de sabot arrière"
 },
 "Bajoues pleines": {
  "nom": "Bajoues pleines",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il gonfle ses joues et fonce"
 },
 "Guet debout": {
  "nom": "Guet debout",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se dresse et frappe d'un coup net"
 },
 "Défenses de savane": {
  "nom": "Défenses de savane",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de défenses de côté"
 },
 "Fuite en zigzag": {
  "nom": "Fuite en zigzag",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il file et revient frapper par surprise"
 },
 "Becquetage de grain": {
  "nom": "Becquetage de grain",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une pluie de coups de bec"
 },
 "Bond de gerboise": {
  "nom": "Bond de gerboise",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand bond sur ses pattes arrière"
 },
 "Ruée du troupeau": {
  "nom": "Ruée du troupeau",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce comme tout un troupeau"
 },
 "Course du chacal": {
  "nom": "Course du chacal",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il court en cercle et mord au passage"
 },
 "Ruade d'autruche": {
  "nom": "Ruade d'autruche",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de pied qui envoie loin"
 },
 "Griffes brunes": {
  "nom": "Griffes brunes",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de griffes de côté"
 },
 "Ruade rayée": {
  "nom": "Ruade rayée",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une ruade qui éblouit par ses rayures"
 },
 "Vol en ciseaux": {
  "nom": "Vol en ciseaux",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un vol rapide en ciseaux"
 },
 "Retour au nid": {
  "nom": "Retour au nid",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup d'aile du retour en piqué"
 },
 "Danse de la grue": {
  "nom": "Danse de la grue",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle saute en battant des ailes"
 },
 "Serres de nuit": {
  "nom": "Serres de nuit",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saisit l'autre de ses serres"
 },
 "Plané de roussette": {
  "nom": "Plané de roussette",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle plane et vient frapper"
 },
 "Charge de l'oie": {
  "nom": "Charge de l'oie",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle fonce cou tendu"
 },
 "Battement azuré": {
  "nom": "Battement azuré",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses ailes bleues soulèvent un petit vent"
 },
 "Envol groupé": {
  "nom": "Envol groupé",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il s'envole d'un coup et frappe de l'aile"
 },
 "Gorge à poissons": {
  "nom": "Gorge à poissons",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il avale de l'eau et la renvoie d'un coup"
 },
 "Vrombissement": {
  "nom": "Vrombissement",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il vrombit et fonce"
 },
 "Acrobatie de branche": {
  "nom": "Acrobatie de branche",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il tourne autour de la branche et frappe"
 },
 "Trille éclatante": {
  "nom": "Trille éclatante",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un chant si fort qu'il étourdit"
 },
 "Bond tacheté": {
  "nom": "Bond tacheté",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il bondit d'une branche sur l'autre"
 },
 "Bond d'oreilles": {
  "nom": "Bond d'oreilles",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il bondit très haut sur l'autre"
 },
 "Esquive mordante": {
  "nom": "Esquive mordante",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il évite et mord en passant"
 },
 "Bondissement": {
  "nom": "Bondissement",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle bondit et frappe en retombant"
 },
 "Saut doré": {
  "nom": "Saut doré",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saute et frappe de ses pattes"
 },
 "Chant flûté": {
  "nom": "Chant flûté",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un chant flûté qui fait trembler"
 },
 "Éclat des ailes": {
  "nom": "Éclat des ailes",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses ailes jaunes éblouissent l'autre"
 },
 "Choc de barbillon": {
  "nom": "Choc de barbillon",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe et envoie un petit choc"
 },
 "Bond de tarsier": {
  "nom": "Bond de tarsier",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un bond de branche en branche"
 },
 "Huppe dressée": {
  "nom": "Huppe dressée",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il dresse sa huppe et fonce"
 },
 "Mains adroites": {
  "nom": "Mains adroites",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il saisit et retourne l'autre"
 },
 "Patte de velours": {
  "nom": "Patte de velours",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une patte douce qui cogne dur"
 },
 "Cornes en lance": {
  "nom": "Cornes en lance",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il charge, cornes baissées"
 },
 "Charge de buffle": {
  "nom": "Charge de buffle",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "une grosse charge tête baissée"
 },
 "Bec cendré": {
  "nom": "Bec cendré",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de bec bien droit"
 },
 "Torpille argentée": {
  "nom": "Torpille argentée",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce comme une torpille"
 },
 "Coup de disque": {
  "nom": "Coup de disque",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe de tout son corps plat"
 },
 "Écrasement": {
  "nom": "Écrasement",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il s'abat de tout son poids"
 },
 "Bec-lance": {
  "nom": "Bec-lance",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de long bec en lance"
 },
 "Banc argenté": {
  "nom": "Banc argenté",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce en bande et éblouit"
 },
 "Coup d'incisives": {
  "nom": "Coup d'incisives",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il mord de ses incisives dures"
 },
 "Bec courbe": {
  "nom": "Bec courbe",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de bec en faux"
 },
 "Bond poudreux": {
  "nom": "Bond poudreux",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il bondit en soulevant la neige"
 },
 "Envol dans la poudreuse": {
  "nom": "Envol dans la poudreuse",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il s'envole dans un nuage de neige"
 },
 "Sifflement des glaces": {
  "nom": "Sifflement des glaces",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un sifflement aigu qui fait reculer"
 },
 "Bois du nord": {
  "nom": "Bois du nord",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses larges bois"
 },
 "Course d'attelage": {
  "nom": "Course d'attelage",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce et frappe de l'épaule"
 },
 "Bond de l'once": {
  "nom": "Bond de l'once",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand bond silencieux"
 },
 "Boule de neige": {
  "nom": "Boule de neige",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il lance une boule de neige"
 },
 "Vol en V givré": {
  "nom": "Vol en V givré",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle fonce en vol serré"
 },
 "Ruée de lemming": {
  "nom": "Ruée de lemming",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fonce tête baissée"
 },
 "Bain de duvet": {
  "nom": "Bain de duvet",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se gonfle de duvet et amortit"
 },
 "Bond d'otarie": {
  "nom": "Bond d'otarie",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle bondit et retombe sur l'autre"
 },
 "Prestance": {
  "nom": "Prestance",
  "element": "Neutre",
  "puissance": 0,
  "precision": 100,
  "effet": "son Attaque et sa Vitesse montent un peu",
  "texte": "il se redresse de toute sa taille et impose le respect"
 },
 "Charge majestueuse": {
  "nom": "Charge majestueuse",
  "element": "Neutre",
  "puissance": 90,
  "precision": 85,
  "effet": null,
  "texte": "il fonce avec toute sa masse"
 },
 "Griffes dorées": {
  "nom": "Griffes dorées",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un large coup de patte aux griffes dorées"
 },
 "Dos de lave": {
  "nom": "Dos de lave",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pousse de son dos de roche chaude"
 },
 "Grande voile": {
  "nom": "Grande voile",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il déploie ses nageoires-voiles et pousse l'eau devant lui"
 },
 "Queue en éventail": {
  "nom": "Queue en éventail",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de sa queue en éventail"
 },
 "Carapace de mousse": {
  "nom": "Carapace de mousse",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se laisse tomber de tout son poids moussu"
 },
 "Cornes de quartz": {
  "nom": "Cornes de quartz",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un coup de ses cornes en spirale de quartz"
 },
 "Queue en pelle": {
  "nom": "Queue en pelle",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de sa queue en pelle qui lance du sable"
 },
 "Quatre pelles": {
  "nom": "Quatre pelles",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il gratte et projette la terre de ses quatre bras-pelles"
 },
 "Rubans de vent": {
  "nom": "Rubans de vent",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fouette l'air de sa queue en rubans"
 },
 "Plané duveteux": {
  "nom": "Plané duveteux",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il glisse sur ses membranes et retombe tout doux sur l'autre"
 },
 "Galop d'éclair": {
  "nom": "Galop d'éclair",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il file en zigzag et frappe de ses cornes en éclair"
 },
 "Écailles d'acier": {
  "nom": "Écailles d'acier",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se roule en boule et fonce de toutes ses écailles"
 },
 "Trois queues givrées": {
  "nom": "Trois queues givrées",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il balaie l'air de ses trois queues couvertes de givre"
 },
 "Défenses de glace": {
  "nom": "Défenses de glace",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "un grand coup de ses défenses de glace"
 },
 "Salve de glands": {
  "nom": "Salve de glands",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il secoue ses branches et fait tomber des glands"
 },
 "Fouet de branches": {
  "nom": "Fouet de branches",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fait onduler ses longues branches souples"
 },
 "Souffle de graines": {
  "nom": "Souffle de graines",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il souffle ses graines blanches comme un nuage"
 },
 "Rayon de pétales": {
  "nom": "Rayon de pétales",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il lance ses pétales dorés en tournant"
 },
 "Claquement rigolo": {
  "nom": "Claquement rigolo",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "ses feuilles-bouches claquent pour rire sans faire mal"
 },
 "Gorgée sucrée": {
  "nom": "Gorgée sucrée",
  "element": "Plante",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il envoie une gorgée de nectar sucré"
 },
 "Plouf de feuille": {
  "nom": "Plouf de feuille",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il frappe l'eau de sa large feuille ronde"
 },
 "Pétale flottant": {
  "nom": "Pétale flottant",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il envoie un pétale qui tourne sur l'eau"
 },
 "Pelote piquante": {
  "nom": "Pelote piquante",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se roule en boule et rebondit sur l'autre"
 },
 "Lancer de patate": {
  "nom": "Lancer de patate",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il roule et se lance sur l'autre comme une balle"
 },
 "Chute de datte": {
  "nom": "Chute de datte",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il laisse tomber une grappe de dattes sur l'autre"
 },
 "Aiguilles givrées": {
  "nom": "Aiguilles givrées",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il secoue ses branches et fait tomber des aiguilles givrées"
 },
 "Étoile des neiges": {
  "nom": "Étoile des neiges",
  "element": "Glace",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il lance une petite étoile de duvet blanc"
 },
 "Pointe de piment": {
  "nom": "Pointe de piment",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il pique de sa pointe de piment piquante"
 },
 "Pétale de braise": {
  "nom": "Pétale de braise",
  "element": "Feu",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il lance un pétale rouge comme une braise"
 },
 "Parachute": {
  "nom": "Parachute",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il se laisse porter par le vent puis retombe sur l'autre"
 },
 "Hélice d'érable": {
  "nom": "Hélice d'érable",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il tourne comme une hélice et frappe de ses ailes"
 },
 "Pic violet": {
  "nom": "Pic violet",
  "element": "Électrique",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il envoie une petite décharge par ses pointes violettes"
 },
 "Rosette de pierre": {
  "nom": "Rosette de pierre",
  "element": "Pierre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "elle se ferme en rosette dure et pousse"
 },
 "Tige luisante": {
  "nom": "Tige luisante",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il fouette de sa tige luisante"
 },
 "Roulade boulonnée": {
  "nom": "Roulade boulonnée",
  "element": "Métal",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il roule comme une boule d'acier"
 },
 "Pinces-câlins": {
  "nom": "Pinces-câlins",
  "element": "Métal",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "ses grosses pinces serrent fort mais doucement"
 },
 "Rayon des gros yeux": {
  "nom": "Rayon des gros yeux",
  "element": "Métal",
  "puissance": 95,
  "precision": 90,
  "effet": null,
  "texte": "ses gros yeux bleus envoient un large rayon de lumière"
 }
};

const CREATURES = [
 {
  "nom": "Tisonnet",
  "element": "Feu",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 1,
  "evolue_en": "Brasidor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit renard roux à queue rouge vif",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Queue brûlante"
   ]
  ]
 },
 {
  "nom": "Brasidor",
  "element": "Feu",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 1,
  "evolue_de": "Tisonnet",
  "evolue_en": "Ardenaire",
  "niveau_evolution": 32,
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand renard à crinière couleur de braise",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Queue brûlante"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Cendrillot",
  "element": "Feu",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 2,
  "evolue_en": "Volcanours",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "ourson au pelage gris cendre",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Patte de braise"
   ]
  ]
 },
 {
  "nom": "Volcanours",
  "element": "Feu",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 2,
  "evolue_de": "Cendrillot",
  "evolue_en": "Cendrursus",
  "niveau_evolution": 32,
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand ours au pelage cendre et braise",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Patte de braise"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Flamichon",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 3,
  "evolue_en": "Ardéon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit lézard rouge",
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
    "Course ardente"
   ]
  ]
 },
 {
  "nom": "Ardéon",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 3,
  "evolue_de": "Flamichon",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand varan au dos rougeoyant",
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
    "Course ardente"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Braisille",
  "element": "Feu",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 4,
  "evolue_en": "Fournacle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit crabe rouge",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pince chauffée"
   ]
  ]
 },
 {
  "nom": "Fournacle",
  "element": "Feu",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 4,
  "evolue_de": "Braisille",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "crabe géant à carapace brûlante",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pince chauffée"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Bouillote",
  "element": "Feu",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 5,
  "evolue_en": "Magmastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "escargot à coquille couleur de lave",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Bave bouillante"
   ]
  ]
 },
 {
  "nom": "Magmastre",
  "element": "Feu",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 5,
  "evolue_de": "Bouillote",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "escargot géant à coquille de roche volcanique",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Bave bouillante"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Lumignon",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 6,
  "evolue_en": "Phalénor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "chenille orange",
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
    "Poudre chaude"
   ]
  ]
 },
 {
  "nom": "Phalénor",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 6,
  "evolue_de": "Lumignon",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand papillon de nuit aux ailes orange",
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
    "Poudre chaude"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Fumichat",
  "element": "Feu",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 7,
  "evolue_en": "Chafournaise",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "chaton roux",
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
    "Griffes chaudes"
   ]
  ]
 },
 {
  "nom": "Chafournaise",
  "element": "Feu",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 7,
  "evolue_de": "Fumichat",
  "evolue_en": "Brasijaguar",
  "niveau_evolution": 32,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "panthère aux taches couleur braise",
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
    "Griffes chaudes"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Crépitin",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 8,
  "evolue_en": "Crépitaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit grillon rouge",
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
  ]
 },
 {
  "nom": "Crépitaure",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 8,
  "evolue_de": "Crépitin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand criquet rouge",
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
  ]
 },
 {
  "nom": "Pétardou",
  "element": "Feu",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 9,
  "evolue_en": "Détonaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "marcassin au poil roux",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Charge brûlante"
   ]
  ]
 },
 {
  "nom": "Détonaure",
  "element": "Feu",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 9,
  "evolue_de": "Pétardou",
  "evolue_en": "Détonarque",
  "niveau_evolution": 32,
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "sanglier aux défenses rouges",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Charge brûlante"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Soufrelin",
  "element": "Feu",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 10,
  "evolue_en": "Soufrarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "crapaud jaune",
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
    "Sieste"
   ],
   [
    12,
    "Bulle de soufre"
   ]
  ]
 },
 {
  "nom": "Soufrarque",
  "element": "Feu",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 10,
  "evolue_de": "Soufrelin",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "gros crapaud des volcans",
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
    "Sieste"
   ],
   [
    12,
    "Bulle de soufre"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Ondrel",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 11,
  "evolue_en": "Marébrame",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "têtard bleu aux grands yeux",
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
    "Coup de nageoire"
   ]
  ]
 },
 {
  "nom": "Marébrame",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 11,
  "evolue_de": "Ondrel",
  "evolue_en": "Voilamiral",
  "niveau_evolution": 32,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand poisson aux nageoires en voiles",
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
    "Coup de nageoire"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Gouttelune",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 12,
  "evolue_en": "Lagonelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite méduse bleue",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Danse des vagues"
   ]
  ]
 },
 {
  "nom": "Lagonelle",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 12,
  "evolue_de": "Gouttelune",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grande méduse bleu clair",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Danse des vagues"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Clapotin",
  "element": "Eau",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 13,
  "evolue_en": "Clapotarde",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "grenouille toute ronde",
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
    "Plat ventre"
   ]
  ]
 },
 {
  "nom": "Clapotarde",
  "element": "Eau",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 13,
  "evolue_de": "Clapotin",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "gros crapaud des marais",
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
    "Plat ventre"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Coquillou",
  "element": "Eau",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 14,
  "evolue_en": "Nacrabe",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bernard-l'ermite dans un coquillage",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pince d'écume"
   ]
  ]
 },
 {
  "nom": "Nacrabe",
  "element": "Eau",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 14,
  "evolue_de": "Coquillou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "crabe géant à carapace de nacre",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pince d'écume"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Loutrin",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 15,
  "evolue_en": "Loutrabeau",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "bébé loutre",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Plongeon"
   ]
  ]
 },
 {
  "nom": "Loutrabeau",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 15,
  "evolue_de": "Loutrin",
  "evolue_en": "Loutrarque",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grande loutre de rivière",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Plongeon"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Bulleau",
  "element": "Eau",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 16,
  "evolue_en": "Bullocéan",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit poisson-globe",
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
    "Jet du dos"
   ]
  ]
 },
 {
  "nom": "Bullocéan",
  "element": "Eau",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 16,
  "evolue_de": "Bulleau",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "baleine ronde qui souffle de l'eau",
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
    "Jet du dos"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Ruisselot",
  "element": "Eau",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 17,
  "evolue_en": "Cascador",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petite anguille de ruisseau",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de courant"
   ]
  ]
 },
 {
  "nom": "Cascador",
  "element": "Eau",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 17,
  "evolue_de": "Ruisselot",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grande anguille de cascade",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de courant"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Perlin",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 18,
  "evolue_en": "Perlanthe",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "bébé hippocampe",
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
    "Tourbillon d'eau"
   ]
  ]
 },
 {
  "nom": "Perlanthe",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 18,
  "evolue_de": "Perlin",
  "evolue_en": "Perlandor",
  "niveau_evolution": 32,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand hippocampe",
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
    "Tourbillon d'eau"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Castorin",
  "element": "Eau",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 19,
  "evolue_en": "Barrageur",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bébé castor",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Coup de queue plate"
   ]
  ]
 },
 {
  "nom": "Barrageur",
  "element": "Eau",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 19,
  "evolue_de": "Castorin",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand castor bâtisseur",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Coup de queue plate"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Embrunet",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 20,
  "evolue_en": "Tempêtrel",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit poisson volant",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut des embruns"
   ]
  ]
 },
 {
  "nom": "Tempêtrel",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 20,
  "evolue_de": "Embrunet",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand poisson volant",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut des embruns"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Pousselin",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 21,
  "evolue_en": "Sylvarbre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "faon tacheté de vert",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coup de bois"
   ]
  ]
 },
 {
  "nom": "Sylvarbre",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 21,
  "evolue_de": "Pousselin",
  "evolue_en": "Sylvaroi",
  "niveau_evolution": 32,
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "cerf aux bois couverts de feuilles",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coup de bois"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Moussinet",
  "element": "Plante",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 22,
  "evolue_en": "Moussarde",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit paresseux couvert de mousse",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Câlin de mousse"
   ]
  ]
 },
 {
  "nom": "Moussarde",
  "element": "Plante",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 22,
  "evolue_de": "Moussinet",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand paresseux au pelage de mousse",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Câlin de mousse"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Lierrot",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 23,
  "evolue_en": "Lianéléon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit caméléon vert",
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
    "Langue collante"
   ]
  ]
 },
 {
  "nom": "Lianéléon",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 23,
  "evolue_de": "Lierrot",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand caméléon couvert de lierre",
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
    "Langue collante"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Glandinet",
  "element": "Plante",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 24,
  "evolue_en": "Chênecorne",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "bébé élan",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Pluie de glands"
   ]
  ]
 },
 {
  "nom": "Chênecorne",
  "element": "Plante",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 24,
  "evolue_de": "Glandinet",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "élan aux bois en branches de chêne",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Pluie de glands"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Pétalia",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 25,
  "evolue_en": "Florinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "colibri vert et rose",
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
    "Coup de bec fleuri"
   ]
  ]
 },
 {
  "nom": "Florinelle",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 25,
  "evolue_de": "Pétalia",
  "evolue_en": "Parafleur",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand oiseau aux plumes de fleurs",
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
    "Coup de bec fleuri"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Ronciel",
  "element": "Plante",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 26,
  "evolue_en": "Ronchardon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit koala aux oreilles vertes",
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
    "Coup d'eucalyptus"
   ]
  ]
 },
 {
  "nom": "Ronchardon",
  "element": "Plante",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 26,
  "evolue_de": "Ronciel",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand koala",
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
    "Coup d'eucalyptus"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Trèflet",
  "element": "Plante",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 27,
  "evolue_en": "Trèflune",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "lapin aux oreilles vertes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bond du pré"
   ]
  ]
 },
 {
  "nom": "Trèflune",
  "element": "Plante",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 27,
  "evolue_de": "Trèflet",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand lièvre des prés",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bond du pré"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Cactinet",
  "element": "Plante",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 28,
  "evolue_en": "Saguaron",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "bébé tortue du désert",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Dos piquant"
   ]
  ]
 },
 {
  "nom": "Saguaron",
  "element": "Plante",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 28,
  "evolue_de": "Cactinet",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "grande tortue du désert au dos piquant",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Dos piquant"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Nénuphin",
  "element": "Plante",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 29,
  "evolue_en": "Lotusaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "grenouille sur un nénuphar",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Feuille glissante"
   ]
  ]
 },
 {
  "nom": "Lotusaure",
  "element": "Plante",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 29,
  "evolue_de": "Nénuphin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "tortue d'étang au dos couvert de lotus",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Feuille glissante"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Pollinou",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 30,
  "evolue_en": "Pollendor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite abeille",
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
    "Nuage de pollen"
   ]
  ]
 },
 {
  "nom": "Pollendor",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 30,
  "evolue_de": "Pollinou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grande abeille dorée",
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
    "Nuage de pollen"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Galetou",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 31,
  "evolue_en": "Rochenard",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bébé tortue à carapace grise",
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
    "Carapace roulante"
   ]
  ]
 },
 {
  "nom": "Rochenard",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 31,
  "evolue_de": "Galetou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "tortue géante à carapace de rocher",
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
    "Carapace roulante"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Quartzou",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 32,
  "evolue_en": "Quartzéon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit hérisson gris",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Piquants de pierre"
   ]
  ]
 },
 {
  "nom": "Quartzéon",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 32,
  "evolue_de": "Quartzou",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand hérisson aux piquants brillants",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Piquants de pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Graviot",
  "element": "Pierre",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 33,
  "evolue_en": "Éboulor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit wombat gris",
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
    "Roulade"
   ]
  ]
 },
 {
  "nom": "Éboulor",
  "element": "Pierre",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 33,
  "evolue_de": "Graviot",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand wombat des rochers",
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
    "Roulade"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Silexin",
  "element": "Pierre",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 34,
  "evolue_en": "Silexorne",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit iguane gris",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Coup de crête"
   ]
  ]
 },
 {
  "nom": "Silexorne",
  "element": "Pierre",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 34,
  "evolue_de": "Silexin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand iguane à crête pointue",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Coup de crête"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Ardoison",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 35,
  "evolue_en": "Ardoisaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "bébé tatou",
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
    "Boule de pierre"
   ]
  ]
 },
 {
  "nom": "Ardoisaure",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 35,
  "evolue_de": "Ardoison",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "tatou géant",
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
    "Boule de pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Fossilou",
  "element": "Pierre",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 36,
  "evolue_en": "Fossaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit nautile",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coquille dure"
   ]
  ]
 },
 {
  "nom": "Fossaure",
  "element": "Pierre",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 36,
  "evolue_de": "Fossilou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand nautile à coquille de pierre",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coquille dure"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Grenatin",
  "element": "Pierre",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 37,
  "evolue_en": "Grenarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit martin-pêcheur rouge",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Piqué"
   ]
  ]
 },
 {
  "nom": "Grenarque",
  "element": "Pierre",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 37,
  "evolue_de": "Grenatin",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand oiseau aux plumes rouge grenat",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Piqué"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Marmottin",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 38,
  "evolue_en": "Marmoroc",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "bébé marmotte",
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
    "Sifflet des rochers"
   ]
  ]
 },
 {
  "nom": "Marmoroc",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 38,
  "evolue_de": "Marmottin",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "grande marmotte des rochers",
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
    "Sifflet des rochers"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Marbrette",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 39,
  "evolue_en": "Marbrelion",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "lionceau couleur marbre",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Saut de falaise"
   ]
  ]
 },
 {
  "nom": "Marbrelion",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 39,
  "evolue_de": "Marbrette",
  "evolue_en": "Marbrimane",
  "niveau_evolution": 32,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "lion au pelage blanc et gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Saut de falaise"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Basaltin",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 40,
  "evolue_en": "Basaltor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "chevreau gris foncé",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de cornes"
   ]
  ]
 },
 {
  "nom": "Basaltor",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 40,
  "evolue_de": "Basaltin",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "bouquetin aux grandes cornes",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de cornes"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Mottinet",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 41,
  "evolue_en": "Glaisor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "bébé taupe",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de pelle"
   ]
  ]
 },
 {
  "nom": "Glaisor",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 41,
  "evolue_de": "Mottinet",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grande taupe aux griffes en pelle",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de pelle"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Suricou",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 42,
  "evolue_en": "Suricarde",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "bébé suricate",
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
  ]
 },
 {
  "nom": "Suricarde",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 42,
  "evolue_de": "Suricou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand suricate",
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
  ]
 },
 {
  "nom": "Lapiterre",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 43,
  "evolue_en": "Garenneux",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "lapin couleur terre",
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
    "Coup de pattes arrière"
   ]
  ]
 },
 {
  "nom": "Garenneux",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 43,
  "evolue_de": "Lapiterre",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "lièvre des dunes",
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
    "Coup de pattes arrière"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Sabloux",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 44,
  "evolue_en": "Dunastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit fennec",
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
    "Jet de sable"
   ]
  ]
 },
 {
  "nom": "Dunastre",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 44,
  "evolue_de": "Sabloux",
  "evolue_en": "Dunarial",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand fennec des dunes",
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
    "Jet de sable"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Argilou",
  "element": "Terre",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 45,
  "evolue_en": "Pangolor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bébé pangolin",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Écailles serrées"
   ]
  ]
 },
 {
  "nom": "Pangolor",
  "element": "Terre",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 45,
  "evolue_de": "Argilou",
  "evolue_en": "Pangolémir",
  "niveau_evolution": 32,
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand pangolin à écailles couleur terre",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Écailles serrées"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Creusot",
  "element": "Terre",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 46,
  "evolue_en": "Creusaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "bébé blaireau",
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
    "Coup de griffes"
   ]
  ]
 },
 {
  "nom": "Creusaure",
  "element": "Terre",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 46,
  "evolue_de": "Creusot",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand blaireau",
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
    "Coup de griffes"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Boueton",
  "element": "Terre",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 47,
  "evolue_en": "Bourbouffle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit cochon",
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
    "Regard perçant"
   ],
   [
    12,
    "Bain de boue"
   ]
  ]
 },
 {
  "nom": "Bourbouffle",
  "element": "Terre",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 47,
  "evolue_de": "Boueton",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "hippopotame",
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
    "Regard perçant"
   ],
   [
    12,
    "Bain de boue"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Fourmigal",
  "element": "Terre",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 48,
  "evolue_en": "Fourmarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "fourmi brune",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Mâchoires"
   ]
  ]
 },
 {
  "nom": "Fourmarque",
  "element": "Terre",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 48,
  "evolue_de": "Fourmigal",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "grande fourmi cuirassée",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Mâchoires"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Steppon",
  "element": "Terre",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 49,
  "evolue_en": "Bisonnaire",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "veau des steppes",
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
    "Regard perçant"
   ],
   [
    12,
    "Galop"
   ]
  ]
 },
 {
  "nom": "Bisonnaire",
  "element": "Terre",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 49,
  "evolue_de": "Steppon",
  "evolue_en": "Bisonmajeur",
  "niveau_evolution": 32,
  "stats": {
   "pv": 126,
   "attaque": 126,
   "defense": 126,
   "vitesse": 126
  },
  "apparence": "grand bison",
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
    "Regard perçant"
   ],
   [
    12,
    "Galop"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Séismot",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 50,
  "evolue_en": "Séismaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé éléphant",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de patte au sol"
   ]
  ]
 },
 {
  "nom": "Séismaure",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 50,
  "evolue_de": "Séismot",
  "evolue_en": "Séismonarque",
  "niveau_evolution": 32,
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "grand éléphant",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de patte au sol"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Brisette",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 51,
  "evolue_en": "Ventarel",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit oiseau en duvet",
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
    "Piqué du faucon"
   ]
  ]
 },
 {
  "nom": "Ventarel",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 51,
  "evolue_de": "Brisette",
  "evolue_en": "Pèlerivent",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand faucon",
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
    "Piqué du faucon"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Nuageon",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 52,
  "evolue_en": "Cumulor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "agneau à laine blanche",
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
    "Laine douce"
   ]
  ]
 },
 {
  "nom": "Cumulor",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 52,
  "evolue_de": "Nuageon",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand bélier des montagnes",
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
    "Laine douce"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Zéphyrin",
  "element": "Air",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 53,
  "evolue_en": "Zéphyrion",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit martinet",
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
    "Vol rasant"
   ]
  ]
 },
 {
  "nom": "Zéphyrion",
  "element": "Air",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 53,
  "evolue_de": "Zéphyrin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand martinet",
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
    "Vol rasant"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Tourbillot",
  "element": "Air",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 54,
  "evolue_en": "Tornadaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit gibbon",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Balancier"
   ]
  ]
 },
 {
  "nom": "Tornadaure",
  "element": "Air",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 54,
  "evolue_de": "Tourbillot",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand gibbon",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Balancier"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Voletin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 55,
  "evolue_en": "Planarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "écureuil volant",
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
    "Vol plané"
   ]
  ]
 },
 {
  "nom": "Planarque",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 55,
  "evolue_de": "Voletin",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand écureuil planeur",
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
    "Vol plané"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Siffloton",
  "element": "Air",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 56,
  "evolue_en": "Sifflaigle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "oisillon siffleur",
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
    "Cri strident"
   ]
  ]
 },
 {
  "nom": "Sifflaigle",
  "element": "Air",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 56,
  "evolue_de": "Siffloton",
  "evolue_en": "Aiglorial",
  "niveau_evolution": 32,
  "stats": {
   "pv": 126,
   "attaque": 126,
   "defense": 126,
   "vitesse": 126
  },
  "apparence": "grand aigle",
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
    "Cri strident"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Libellair",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 57,
  "evolue_en": "Libellastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite libellule",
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
    "Battement rapide"
   ]
  ]
 },
 {
  "nom": "Libellastre",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 57,
  "evolue_de": "Libellair",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grande libellule aux ailes transparentes",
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
    "Battement rapide"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Mouettin",
  "element": "Air",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 58,
  "evolue_en": "Albatroce",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite mouette",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Grandes ailes"
   ]
  ]
 },
 {
  "nom": "Albatroce",
  "element": "Air",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 58,
  "evolue_de": "Mouettin",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "albatros géant",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Grandes ailes"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Cigognot",
  "element": "Air",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 59,
  "evolue_en": "Cigognelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bébé cigogne",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Coup de long bec"
   ]
  ]
 },
 {
  "nom": "Cigognelle",
  "element": "Air",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 59,
  "evolue_de": "Cigognot",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grande cigogne",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Coup de long bec"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Chouettin",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 60,
  "evolue_en": "Mistraldor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite chouette",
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
    "Vol silencieux"
   ]
  ]
 },
 {
  "nom": "Mistraldor",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 60,
  "evolue_de": "Chouettin",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grande chouette",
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
    "Vol silencieux"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Étincelou",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 61,
  "evolue_en": "Orajor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "louveteau gris-jaune",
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
    "Poil électrique"
   ]
  ]
 },
 {
  "nom": "Orajor",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 61,
  "evolue_de": "Étincelou",
  "evolue_en": "Orajaure",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "loup au poil hérissé",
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
    "Poil électrique"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Voltinet",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 62,
  "evolue_en": "Voltaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "chevreau jaune",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de cornes chargé"
   ]
  ]
 },
 {
  "nom": "Voltaure",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 62,
  "evolue_de": "Voltinet",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "bouc aux cornes jaunes",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de cornes chargé"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Ampérin",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 63,
  "evolue_en": "Ampéron",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petite anguille électrique",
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
    "Décharge d'anguille"
   ]
  ]
 },
 {
  "nom": "Ampéron",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 63,
  "evolue_de": "Ampérin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grande anguille électrique",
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
    "Décharge d'anguille"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Voltilume",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 64,
  "evolue_en": "Lumifoudre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite luciole",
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
    "Clignotement"
   ]
  ]
 },
 {
  "nom": "Lumifoudre",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 64,
  "evolue_de": "Voltilume",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grande luciole jaune",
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
    "Clignotement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Statinou",
  "element": "Électrique",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 65,
  "evolue_en": "Statobélier",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "agneau à laine jaune",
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
    "Sieste"
   ],
   [
    12,
    "Laine qui picote"
   ]
  ]
 },
 {
  "nom": "Statobélier",
  "element": "Électrique",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 65,
  "evolue_de": "Statinou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "bélier à laine jaune",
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
    "Sieste"
   ],
   [
    12,
    "Laine qui picote"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Grésillon",
  "element": "Électrique",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 66,
  "evolue_en": "Grésilarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit porc-épic jaune",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Piquants qui grésillent"
   ]
  ]
 },
 {
  "nom": "Grésilarque",
  "element": "Électrique",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 66,
  "evolue_de": "Grésillon",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand porc-épic",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Piquants qui grésillent"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Tonnerin",
  "element": "Électrique",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 67,
  "evolue_en": "Tonnaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "bébé tortue à carapace jaune",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Grondement"
   ]
  ]
 },
 {
  "nom": "Tonnaure",
  "element": "Électrique",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 67,
  "evolue_de": "Tonnerin",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "grande tortue des orages",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Grondement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Éclairot",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 68,
  "evolue_en": "Éclairion",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "bébé guépard",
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
    "Sprint"
   ]
  ]
 },
 {
  "nom": "Éclairion",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 68,
  "evolue_de": "Éclairot",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "guépard",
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
    "Sprint"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Dynamou",
  "element": "Électrique",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 69,
  "evolue_en": "Dynamastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit scarabée doré",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace chargée"
   ]
  ]
 },
 {
  "nom": "Dynamastre",
  "element": "Électrique",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 69,
  "evolue_de": "Dynamou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand scarabée à carapace brillante",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace chargée"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Zigzou",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 70,
  "evolue_en": "Zigzaguar",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "furet jaune",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Zigzag"
   ]
  ]
 },
 {
  "nom": "Zigzaguar",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 70,
  "evolue_de": "Zigzou",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand furet",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Zigzag"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Boulonnet",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 71,
  "evolue_en": "Enclumor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 102,
   "defense": 120,
   "vitesse": 48
  },
  "apparence": "bébé rhinocéros gris",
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
    "Corne d'acier"
   ]
  ]
 },
 {
  "nom": "Enclumor",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 71,
  "evolue_de": "Boulonnet",
  "evolue_en": "Enclumastre",
  "niveau_evolution": 32,
  "stats": {
   "pv": 126,
   "attaque": 143,
   "defense": 168,
   "vitesse": 67
  },
  "apparence": "rhinocéros à corne d'acier",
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
    "Corne d'acier"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Lucanin",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 72,
  "evolue_en": "Lucanor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit lucane",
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
    "Grandes mâchoires"
   ]
  ]
 },
 {
  "nom": "Lucanor",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 72,
  "evolue_de": "Lucanin",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand lucane à mâchoires brillantes",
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
    "Grandes mâchoires"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Ferrolin",
  "element": "Métal",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 73,
  "evolue_en": "Ferroloup",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "louveteau gris acier",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Crocs d'acier"
   ]
  ]
 },
 {
  "nom": "Ferroloup",
  "element": "Métal",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 73,
  "evolue_de": "Ferrolin",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "loup au pelage gris acier",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Crocs d'acier"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Cuivrot",
  "element": "Métal",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 74,
  "evolue_en": "Cuivrelynx",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit lynx couleur cuivre",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond du lynx"
   ]
  ]
 },
 {
  "nom": "Cuivrelynx",
  "element": "Métal",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 74,
  "evolue_de": "Cuivrot",
  "evolue_en": "Cuivrarque",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "lynx au pelage cuivré",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond du lynx"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Lamelot",
  "element": "Métal",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 75,
  "evolue_en": "Lamentis",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petite mante argentée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bras rapides"
   ]
  ]
 },
 {
  "nom": "Lamentis",
  "element": "Métal",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 75,
  "evolue_de": "Lamelot",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grande mante argentée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bras rapides"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Aimantin",
  "element": "Métal",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 76,
  "evolue_en": "Aimantaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "chiot gris acier",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de museau"
   ]
  ]
 },
 {
  "nom": "Aimantaure",
  "element": "Métal",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 76,
  "evolue_de": "Aimantin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand chien gris acier",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de museau"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Clochin",
  "element": "Métal",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 77,
  "evolue_en": "Carillor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit oiseau-cloche",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Cri de cloche"
   ]
  ]
 },
 {
  "nom": "Carillor",
  "element": "Métal",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 77,
  "evolue_de": "Clochin",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand oiseau-cloche",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Cri de cloche"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Étainot",
  "element": "Métal",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 78,
  "evolue_en": "Étainard",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé gorille gris",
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
    "Coup de poing"
   ]
  ]
 },
 {
  "nom": "Étainard",
  "element": "Métal",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 78,
  "evolue_de": "Étainot",
  "evolue_en": "Dosargent",
  "niveau_evolution": 32,
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "grand gorille gris argent",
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
    "Coup de poing"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Chromel",
  "element": "Métal",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 79,
  "evolue_en": "Chromaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit lézard brillant",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Écailles dures"
   ]
  ]
 },
 {
  "nom": "Chromaure",
  "element": "Métal",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 79,
  "evolue_de": "Chromel",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand varan gris brillant",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Écailles dures"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Picoron",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 80,
  "evolue_en": "Foreuseur",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit pic",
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
  ]
 },
 {
  "nom": "Foreuseur",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 80,
  "evolue_de": "Picoron",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grand pic au bec gris acier",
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
  ]
 },
 {
  "nom": "Givrou",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 81,
  "evolue_en": "Frimastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit phoque blanc",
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
    "Glissade"
   ]
  ]
 },
 {
  "nom": "Frimastre",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 81,
  "evolue_de": "Givrou",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grand phoque aux moustaches givrées",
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
    "Glissade"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Flocounet",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 82,
  "evolue_en": "Flocastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit papillon blanc",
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
    "Ailes de givre"
   ]
  ]
 },
 {
  "nom": "Flocastre",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 82,
  "evolue_de": "Flocounet",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grand papillon blanc des neiges",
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
    "Ailes de givre"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Glaçonnet",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 83,
  "evolue_en": "Banquisard",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "bébé manchot tout rond",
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
    "Glissade sur le ventre"
   ]
  ]
 },
 {
  "nom": "Banquisard",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 83,
  "evolue_de": "Glaçonnet",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand manchot",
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
    "Glissade sur le ventre"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Musquet",
  "element": "Glace",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 84,
  "evolue_en": "Musquaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "bébé bœuf musqué",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de front"
   ]
  ]
 },
 {
  "nom": "Musquaure",
  "element": "Glace",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 84,
  "evolue_de": "Musquet",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "grand bœuf musqué",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Coup de front"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Morsinet",
  "element": "Glace",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 85,
  "evolue_en": "Morsaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "bébé morse",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de défenses"
   ]
  ]
 },
 {
  "nom": "Morsaure",
  "element": "Glace",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 85,
  "evolue_de": "Morsinet",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grand morse aux défenses blanches",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de défenses"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Neigeron",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 86,
  "evolue_en": "Neigarque",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "renardeau arctique",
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
    "Saut dans la neige"
   ]
  ]
 },
 {
  "nom": "Neigarque",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 86,
  "evolue_de": "Neigeron",
  "evolue_en": "Neigarial",
  "niveau_evolution": 32,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "grand renard blanc",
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
    "Saut dans la neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Stalactin",
  "element": "Glace",
  "style": "lent et dur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 87,
  "evolue_en": "Stalactor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 85,
   "defense": 100,
   "vitesse": 40
  },
  "apparence": "petit crabe des glaces",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pinces gelées"
   ]
  ]
 },
 {
  "nom": "Stalactor",
  "element": "Glace",
  "style": "lent et dur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 87,
  "evolue_de": "Stalactin",
  "stats": {
   "pv": 105,
   "attaque": 119,
   "defense": 140,
   "vitesse": 56
  },
  "apparence": "grand crabe des mers froides",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pinces gelées"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Hermelin",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 88,
  "evolue_en": "Hermelune",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petite hermine blanche",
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
    "Course dans la neige"
   ]
  ]
 },
 {
  "nom": "Hermelune",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 88,
  "evolue_de": "Hermelin",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "grande hermine blanche",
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
    "Course dans la neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Polarin",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 89,
  "evolue_en": "Polarours",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "ourson polaire",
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
    "Grosse patte froide"
   ]
  ]
 },
 {
  "nom": "Polarours",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 89,
  "evolue_de": "Polarin",
  "evolue_en": "Polarsire",
  "niveau_evolution": 32,
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "ours polaire",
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
    "Grosse patte froide"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Cristigel",
  "element": "Glace",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 90,
  "evolue_en": "Aurorelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petite raie des mers polaires",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Vague froide"
   ]
  ]
 },
 {
  "nom": "Aurorelle",
  "element": "Glace",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 90,
  "evolue_de": "Cristigel",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "grande raie des mers polaires",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Vague froide"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Narvalgel",
  "element": "Eau",
  "elements": [
   "Eau",
   "Glace"
  ],
  "style": "équilibré",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 113,
   "attaque": 113,
   "defense": 113,
   "vitesse": 113
  },
  "apparence": "baleine blanche tachetée avec une longue défense torsadée",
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
    1,
    "Brise gelée"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Défense de glace"
   ],
   [
    24,
    "Grande vague"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Dromafeu",
  "element": "Feu",
  "elements": [
   "Feu",
   "Terre"
  ],
  "style": "endurant",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 165,
   "attaque": 98,
   "defense": 120,
   "vitesse": 68
  },
  "apparence": "dromadaire roux à une bosse, pelage couleur sable chaud",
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
    1,
    "Jet de boue"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Souffle du désert"
   ],
   [
    24,
    "Vague de chaleur"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Perrovert",
  "element": "Plante",
  "elements": [
   "Plante",
   "Air"
  ],
  "style": "rapide",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 90,
   "attaque": 113,
   "defense": 83,
   "vitesse": 165
  },
  "apparence": "grand perroquet vert et jaune",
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
    1,
    "Coup de vent"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Plumes d'éventail"
   ],
   [
    24,
    "Tempête de pétales"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Cocrabe",
  "element": "Pierre",
  "elements": [
   "Pierre",
   "Métal"
  ],
  "style": "mur",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 120,
   "attaque": 105,
   "defense": 165,
   "vitesse": 60
  },
  "apparence": "très grand crabe bleu-gris aux pinces puissantes",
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
    1,
    "Coup de métal"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pince d'acier"
   ],
   [
    24,
    "Chute de pierres"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Torpillard",
  "element": "Électrique",
  "elements": [
   "Électrique",
   "Eau"
  ],
  "style": "rapide et fort",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 90,
   "attaque": 135,
   "defense": 75,
   "vitesse": 150
  },
  "apparence": "raie ronde brune, tachetée de jaune",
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
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Décharge de raie"
   ],
   [
    24,
    "Coup de foudre"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Harfangel",
  "element": "Air",
  "elements": [
   "Air",
   "Glace"
  ],
  "style": "rapide",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 90,
   "attaque": 113,
   "defense": 83,
   "vitesse": 165
  },
  "apparence": "grande chouette toute blanche aux yeux jaunes",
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
    1,
    "Brise gelée"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol de neige"
   ],
   [
    24,
    "Grand souffle"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Fourmilin",
  "element": "Terre",
  "elements": [
   "Terre",
   "Plante"
  ],
  "style": "costaud",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 135,
   "attaque": 128,
   "defense": 120,
   "vitesse": 68
  },
  "apparence": "fourmilier au long museau et à la queue en panache",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Langue collante"
   ],
   [
    24,
    "Tremblement de terre"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Milabrase",
  "element": "Feu",
  "elements": [
   "Feu",
   "Air"
  ],
  "style": "attaquant",
  "stade": 1,
  "rare2": true,
  "stats": {
   "pv": 105,
   "attaque": 143,
   "defense": 90,
   "vitesse": 113
  },
  "apparence": "rapace brun-roux aux ailes longues",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Plongeon brûlant"
   ],
   [
    24,
    "Vague de chaleur"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Ardenaire",
  "element": "Feu",
  "style": "attaquant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 1,
  "evolue_de": "Brasidor",
  "stats": {
   "pv": 123,
   "attaque": 166,
   "defense": 105,
   "vitesse": 131
  },
  "apparence": "renard roux majestueux à queue en panache, crinière de braise",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Queue brûlante"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Cendrursus",
  "element": "Feu",
  "style": "costaud",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 2,
  "evolue_de": "Volcanours",
  "stats": {
   "pv": 157,
   "attaque": 149,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand ours gris cendré, dressé sur ses pattes, braises dans la fourrure",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Patte de braise"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Brasijaguar",
  "element": "Feu",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 7,
  "evolue_de": "Chafournaise",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "jaguar au pelage roux à rosettes couleur de braise",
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
    "Griffes chaudes"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Détonarque",
  "element": "Feu",
  "style": "attaquant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 9,
  "evolue_de": "Détonaure",
  "stats": {
   "pv": 123,
   "attaque": 166,
   "defense": 105,
   "vitesse": 131
  },
  "apparence": "vieux sanglier solitaire aux grandes défenses rouges",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Charge brûlante"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ]
 },
 {
  "nom": "Voilamiral",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 11,
  "evolue_de": "Marébrame",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grand poisson-voilier bleu à immense nageoire dorsale",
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
    "Coup de nageoire"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Loutrarque",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 15,
  "evolue_de": "Loutrabeau",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "loutre de rivière géante au ventre clair",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Plongeon"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Perlandor",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 18,
  "evolue_de": "Perlanthe",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grand hippocampe doré-bleu à crête et queue enroulée",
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
    "Tourbillon d'eau"
   ],
   [
    24,
    "Grande vague"
   ]
  ]
 },
 {
  "nom": "Sylvaroi",
  "element": "Plante",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 21,
  "evolue_de": "Sylvarbre",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "cerf majestueux aux grands bois couverts de feuilles et de mousse",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coup de bois"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Parafleur",
  "element": "Plante",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 25,
  "evolue_de": "Florinelle",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "oiseau de paradis vert et rose aux longues plumes fleuries",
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
    "Coup de bec fleuri"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ]
 },
 {
  "nom": "Marbrimane",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 39,
  "evolue_de": "Marbrelion",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "vieux lion à grande crinière blanc et gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Saut de falaise"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ]
 },
 {
  "nom": "Dunarial",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 44,
  "evolue_de": "Dunastre",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "fennec des dunes adulte aux très grandes oreilles, pelage de sable pâle",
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
    "Jet de sable"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Pangolémir",
  "element": "Terre",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 45,
  "evolue_de": "Pangolor",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "pangolin géant aux écailles terre, roulé en boule imposante",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Écailles serrées"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Bisonmajeur",
  "element": "Terre",
  "style": "équilibré",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 49,
  "evolue_de": "Bisonnaire",
  "stats": {
   "pv": 158,
   "attaque": 158,
   "defense": 157,
   "vitesse": 157
  },
  "apparence": "grand bison des plaines, la bosse couverte de laine brune",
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
    "Regard perçant"
   ],
   [
    12,
    "Galop"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Séismonarque",
  "element": "Terre",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 50,
  "evolue_de": "Séismaure",
  "stats": {
   "pv": 189,
   "attaque": 179,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "éléphant d'Afrique géant aux grandes défenses",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Coup de patte au sol"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ]
 },
 {
  "nom": "Pèlerivent",
  "element": "Air",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 51,
  "evolue_de": "Ventarel",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "faucon pèlerin gris-bleu, le plus rapide des oiseaux",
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
    "Piqué du faucon"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Aiglorial",
  "element": "Air",
  "style": "équilibré",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 56,
  "evolue_de": "Sifflaigle",
  "stats": {
   "pv": 158,
   "attaque": 158,
   "defense": 157,
   "vitesse": 157
  },
  "apparence": "aigle royal brun doré aux grandes ailes",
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
    "Cri strident"
   ],
   [
    24,
    "Grand souffle"
   ]
  ]
 },
 {
  "nom": "Orajaure",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 61,
  "evolue_de": "Orajor",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand loup gris-jaune à poil hérissé, chef de meute",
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
    "Poil électrique"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ]
 },
 {
  "nom": "Enclumastre",
  "element": "Métal",
  "style": "lent et dur",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 71,
  "evolue_de": "Enclumor",
  "stats": {
   "pv": 158,
   "attaque": 178,
   "defense": 210,
   "vitesse": 84
  },
  "apparence": "rhinocéros blanc géant, la corne grise comme l'acier",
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
    "Corne d'acier"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Cuivrarque",
  "element": "Métal",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 74,
  "evolue_de": "Cuivrelynx",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "grand lynx cuivré aux oreilles à pinceaux",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond du lynx"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Dosargent",
  "element": "Métal",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 78,
  "evolue_de": "Étainard",
  "stats": {
   "pv": 189,
   "attaque": 179,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "gorille adulte au dos argenté, calme et puissant",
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
    "Coup de poing"
   ],
   [
    24,
    "Charge blindée"
   ]
  ]
 },
 {
  "nom": "Neigarial",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 86,
  "evolue_de": "Neigarque",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "renard arctique blanc à queue en panache",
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
    "Saut dans la neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Polarsire",
  "element": "Glace",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 89,
  "evolue_de": "Polarours",
  "stats": {
   "pv": 231,
   "attaque": 137,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "énorme ours polaire blanc-crème, roi de la banquise",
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
    "Grosse patte froide"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ]
 },
 {
  "nom": "Roussinot",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 92,
  "evolue_en": "Crêtardent",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "poussin au duvet roux",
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
    "Éperon rouge"
   ]
  ],
  "habitat": "le pré (près de la ferme) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Crêtardent",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 92,
  "evolue_en": "Coqueflamme",
  "niveau_evolution": 32,
  "evolue_de": "Roussinot",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune coq aux plumes orange",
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
    "Éperon rouge"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (près de la ferme) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Coqueflamme",
  "element": "Feu",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 92,
  "evolue_de": "Crêtardent",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "coq à crête rouge et grande queue rouge-orange",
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
    "Éperon rouge"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (près de la ferme) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Sallamin",
  "element": "Feu",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 93,
  "evolue_en": "Salamanor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "larve de salamandre orange à petites branchies",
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
    "Queue tachetée"
   ]
  ],
  "habitat": "la terre volcanique (pierres humides près des sources chaudes)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Salamanor",
  "element": "Feu",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 93,
  "evolue_en": "Salamandor",
  "niveau_evolution": 32,
  "evolue_de": "Sallamin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune salamandre noire à taches orange",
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
    "Queue tachetée"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (pierres humides près des sources chaudes)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Salamandor",
  "element": "Feu",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 93,
  "evolue_de": "Salamanor",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grande salamandre noire tachée d'orange vif",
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
    "Queue tachetée"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (pierres humides près des sources chaudes)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Coccinou",
  "element": "Feu",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 94,
  "evolue_en": "Coccibrase",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "larve de coccinelle sombre à taches orange",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace à points"
   ]
  ],
  "habitat": "le pré et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Coccibrase",
  "element": "Feu",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 94,
  "evolue_de": "Coccinou",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "coccinelle rouge à points noirs",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace à points"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Flamingot",
  "element": "Feu",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 95,
  "evolue_en": "Flamandine",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "poussin de flamant gris et duveteux",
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
    "Sieste"
   ],
   [
    12,
    "Bec corail"
   ]
  ],
  "habitat": "les sources chaudes de la terre volcanique",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Flamandine",
  "element": "Feu",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 95,
  "evolue_en": "Flamandor",
  "niveau_evolution": 32,
  "evolue_de": "Flamingot",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune flamant rose-orangé clair",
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
    "Sieste"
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
  "habitat": "les sources chaudes de la terre volcanique",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Flamandor",
  "element": "Feu",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 95,
  "evolue_de": "Flamandine",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand flamant rose vif, debout sur une patte",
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
    "Sieste"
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
  "habitat": "les sources chaudes de la terre volcanique",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Purpurin",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 96,
  "evolue_en": "Cardinor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit oiseau rouge sombre",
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
    "Huppe rouge"
   ]
  ],
  "habitat": "le pré (haies) et la forêt",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Cardinor",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 96,
  "evolue_de": "Purpurin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "cardinal rouge vif à huppe",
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
    "Huppe rouge"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (haies) et la forêt",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Roussipan",
  "element": "Feu",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 97,
  "evolue_en": "Pandabraise",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit panda roux, boule de poils",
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
    "Queue touffue"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Pandabraise",
  "element": "Feu",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 97,
  "evolue_de": "Roussipan",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "panda roux à queue annelée rouge et roux",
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
    "Queue touffue"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Noisillon",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 98,
  "evolue_en": "Écuraroux",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit écureuil roux",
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
    "Saut de branche"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Écuraroux",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 98,
  "evolue_de": "Noisillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "grand écureuil roux aux pinceaux d'oreilles",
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
    "Saut de branche"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Rouquinot",
  "element": "Feu",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 99,
  "evolue_en": "Rouquimane",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé orang-outan aux poils orange",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Étreinte de bras"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Rouquimane",
  "element": "Feu",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 99,
  "evolue_en": "Orangoroux",
  "niveau_evolution": 32,
  "evolue_de": "Rouquinot",
  "stats": {
   "pv": 146,
   "attaque": 138,
   "defense": 129,
   "vitesse": 73
  },
  "apparence": "jeune orang-outan qui grimpe",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Étreinte de bras"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Orangoroux",
  "element": "Feu",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 99,
  "evolue_en": "Orangobajoue",
  "niveau_evolution": 42,
  "evolue_de": "Rouquimane",
  "stats": {
   "pv": 184,
   "attaque": 173,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "orang-outan adulte roux aux longs bras",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Étreinte de bras"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Orangobajoue",
  "element": "Feu",
  "style": "costaud",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 99,
  "evolue_de": "Orangoroux",
  "stats": {
   "pv": 216,
   "attaque": 204,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "vieux mâle roux à larges bajoues",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Étreinte de bras"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Poulamber",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 100,
  "evolue_en": "Alezinot",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 90,
   "defense": 66,
   "vitesse": 132
  },
  "apparence": "poulain roux aux longues jambes",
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
    "Ruade alezane"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Alezinot",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 100,
  "evolue_en": "Alezambre",
  "niveau_evolution": 32,
  "evolue_de": "Poulamber",
  "stats": {
   "pv": 97,
   "attaque": 122,
   "defense": 89,
   "vitesse": 178
  },
  "apparence": "jeune cheval alezan",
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
    "Ruade alezane"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Alezambre",
  "element": "Feu",
  "style": "rapide",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 100,
  "evolue_en": "Étalardent",
  "niveau_evolution": 42,
  "evolue_de": "Alezinot",
  "stats": {
   "pv": 123,
   "attaque": 153,
   "defense": 112,
   "vitesse": 224
  },
  "apparence": "cheval alezan à crinière claire",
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
    "Ruade alezane"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Étalardent",
  "element": "Feu",
  "style": "rapide",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 100,
  "evolue_de": "Alezambre",
  "stats": {
   "pv": 144,
   "attaque": 180,
   "defense": 132,
   "vitesse": 264
  },
  "apparence": "grand étalon alezan à crinière lin",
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
    "Ruade alezane"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Gorginou",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 101,
  "evolue_en": "Rubigorge",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit rouge-gorge à poitrail orange",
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
    "Poitrail ardent"
   ]
  ],
  "habitat": "la forêt et le pré",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Rubigorge",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 101,
  "evolue_de": "Gorginou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "rouge-gorge au poitrail orange vif",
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
    "Poitrail ardent"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la forêt et le pré",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Roussaillon",
  "element": "Feu",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 102,
  "evolue_en": "Frangeroux",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "veau roux tout poilu",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Cornes rousses"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Frangeroux",
  "element": "Feu",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 102,
  "evolue_de": "Roussaillon",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "vache des Highlands rousse, longue frange et cornes",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Cornes rousses"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré (loin du village) et la terre volcanique",
  "zones": [
   "terre volcanique",
   "pré"
  ]
 },
 {
  "nom": "Tropicot",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 105,
  "evolue_en": "Angelazur",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit poisson de récif rayé de bleu",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Zigzag de récif"
   ]
  ],
  "habitat": "la plage (rochers et récifs)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Angelazur",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 105,
  "evolue_de": "Tropicot",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "poisson-ange bleu à nageoires en voile",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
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
  "habitat": "la plage (rochers et récifs)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Poulpillon",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 106,
  "evolue_en": "Poulpelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "bébé pieuvre bleu pâle, presque transparent",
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
    "Huit bras"
   ]
  ],
  "habitat": "la plage (rochers, flaques)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Poulpelle",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 106,
  "evolue_en": "Poulpazur",
  "niveau_evolution": 32,
  "evolue_de": "Poulpillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune pieuvre bleue aux ventouses",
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
    "Huit bras"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (rochers, flaques)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Poulpazur",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 106,
  "evolue_de": "Poulpelle",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grande pieuvre bleue aux huit bras adroits",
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
    "Huit bras"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (rochers, flaques)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Delphinot",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 107,
  "evolue_en": "Delphinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "bébé dauphin gris-bleu",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut du dauphin"
   ]
  ],
  "habitat": "la plage (vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Delphinelle",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 107,
  "evolue_en": "Delphinard",
  "niveau_evolution": 32,
  "evolue_de": "Delphinot",
  "stats": {
   "pv": 97,
   "attaque": 146,
   "defense": 81,
   "vitesse": 162
  },
  "apparence": "jeune dauphin",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut du dauphin"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Delphinard",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 107,
  "evolue_en": "Delphinor",
  "niveau_evolution": 42,
  "evolue_de": "Delphinelle",
  "stats": {
   "pv": 122,
   "attaque": 184,
   "defense": 102,
   "vitesse": 204
  },
  "apparence": "dauphin adulte gris-bleu",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut du dauphin"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Delphinor",
  "element": "Eau",
  "style": "rapide et fort",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 107,
  "evolue_de": "Delphinard",
  "stats": {
   "pv": 144,
   "attaque": 216,
   "defense": 120,
   "vitesse": 240
  },
  "apparence": "grand dauphin au dos bleu foncé",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Saut du dauphin"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Caretin",
  "element": "Eau",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 108,
  "evolue_en": "Carettelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "bébé tortue de mer qui court vers les vagues",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace des mers"
   ]
  ],
  "habitat": "la plage (sable et vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Carettelle",
  "element": "Eau",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 108,
  "evolue_en": "Carettor",
  "niveau_evolution": 32,
  "evolue_de": "Caretin",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "jeune tortue de mer à carapace bleu-vert",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace des mers"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (sable et vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Carettor",
  "element": "Eau",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 108,
  "evolue_de": "Carettelle",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "grande tortue de mer à carapace bleu-vert",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace des mers"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (sable et vagues)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Alevinot",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 4,
  "famille": 109,
  "evolue_en": "Taconel",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "tout petit alevin au ventre rond",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Remontée de cascade"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Taconel",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 4,
  "famille": 109,
  "evolue_en": "Smoltin",
  "niveau_evolution": 32,
  "evolue_de": "Alevinot",
  "stats": {
   "pv": 54,
   "attaque": 68,
   "defense": 49,
   "vitesse": 99
  },
  "apparence": "jeune tacon rayé de bleu",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Remontée de cascade"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Smoltin",
  "element": "Eau",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 4,
  "famille": 109,
  "evolue_en": "Saumonor",
  "niveau_evolution": 42,
  "evolue_de": "Taconel",
  "stats": {
   "pv": 68,
   "attaque": 85,
   "defense": 62,
   "vitesse": 125
  },
  "apparence": "jeune saumon argenté",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Remontée de cascade"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Saumonor",
  "element": "Eau",
  "style": "rapide",
  "stade": 4,
  "rang": "faible",
  "nstades": 4,
  "famille": 109,
  "evolue_de": "Smoltin",
  "stats": {
   "pv": 80,
   "attaque": 100,
   "defense": 73,
   "vitesse": 147
  },
  "apparence": "grand saumon bleu argenté à dos tacheté",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Remontée de cascade"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Écrevinet",
  "element": "Eau",
  "style": "costaud",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 110,
  "evolue_en": "Écrevastre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 57,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petite écrevisse bleue",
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
    "Pince de ruisseau"
   ]
  ],
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Écrevastre",
  "element": "Eau",
  "style": "costaud",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 110,
  "evolue_de": "Écrevinet",
  "stats": {
   "pv": 84,
   "attaque": 79,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "grande écrevisse bleue aux pinces solides",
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
    "Pince de ruisseau"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Astérin",
  "element": "Eau",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 111,
  "evolue_en": "Astéraure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petite étoile de mer bleue",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Étreinte étoilée"
   ]
  ],
  "habitat": "la plage (flaques de rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Astéraure",
  "element": "Eau",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 111,
  "evolue_de": "Astérin",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "grande étoile de mer bleue à cinq bras",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Étreinte étoilée"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la plage (flaques de rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Lamantot",
  "element": "Eau",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 112,
  "evolue_en": "Lamantarde",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé lamantin gris-bleu",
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
  "habitat": "l'étang et la rivière (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Lamantarde",
  "element": "Eau",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 112,
  "evolue_de": "Lamantot",
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "gros lamantin gris-bleu à queue en pagaie",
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
  "habitat": "l'étang et la rivière (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Cygnillon",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 113,
  "evolue_en": "Cygnelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "cygneau gris et duveteux",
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
    "Battement de cygne"
   ]
  ],
  "habitat": "l'étang",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Cygnelle",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 113,
  "evolue_en": "Cygnevoile",
  "niveau_evolution": 32,
  "evolue_de": "Cygnillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune cygne gris-blanc",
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
    "Battement de cygne"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Cygnevoile",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 113,
  "evolue_de": "Cygnelle",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grand cygne blanc aux ailes en voiles",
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
    "Battement de cygne"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Tritillon",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 114,
  "evolue_en": "Tritaline",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "larve de triton aux branchies en plumes",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en rame"
   ]
  ],
  "habitat": "l'étang (roseaux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Tritaline",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 114,
  "evolue_en": "Tritarque",
  "niveau_evolution": 32,
  "evolue_de": "Tritillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "jeune triton bleu-vert",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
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
  "habitat": "l'étang (roseaux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Tritarque",
  "element": "Eau",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 114,
  "evolue_de": "Tritaline",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "triton palmé bleu à crête dorsale",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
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
  "habitat": "l'étang (roseaux)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Capyrin",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 115,
  "evolue_en": "Capybarde",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "petit capybara brun-bleu",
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
    "Poussée de berge"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Capybarde",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 115,
  "evolue_de": "Capyrin",
  "stats": {
   "pv": 126,
   "attaque": 126,
   "defense": 126,
   "vitesse": 126
  },
  "apparence": "capybara paisible au museau carré",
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
    "Poussée de berge"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Têtavert",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 4,
  "famille": 117,
  "evolue_en": "Pattillon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "têtard vert à longue queue",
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
  "habitat": "la forêt (mares) et l'étang",
  "zones": [
   "étang et rivière",
   "forêt"
  ]
 },
 {
  "nom": "Pattillon",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 4,
  "famille": 117,
  "evolue_en": "Rainillon",
  "niveau_evolution": 32,
  "evolue_de": "Têtavert",
  "stats": {
   "pv": 54,
   "attaque": 68,
   "defense": 49,
   "vitesse": 99
  },
  "apparence": "têtard vert avec ses quatre pattes",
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
  "habitat": "la forêt (mares) et l'étang",
  "zones": [
   "étang et rivière",
   "forêt"
  ]
 },
 {
  "nom": "Rainillon",
  "element": "Plante",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 4,
  "famille": 117,
  "evolue_en": "Rainovert",
  "niveau_evolution": 42,
  "evolue_de": "Pattillon",
  "stats": {
   "pv": 68,
   "attaque": 85,
   "defense": 62,
   "vitesse": 125
  },
  "apparence": "jeune rainette verte",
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
  "habitat": "la forêt (mares) et l'étang",
  "zones": [
   "étang et rivière",
   "forêt"
  ]
 },
 {
  "nom": "Rainovert",
  "element": "Plante",
  "style": "rapide",
  "stade": 4,
  "rang": "faible",
  "nstades": 4,
  "famille": 117,
  "evolue_de": "Rainillon",
  "stats": {
   "pv": 80,
   "attaque": 100,
   "defense": 73,
   "vitesse": 147
  },
  "apparence": "rainette verte aux grands yeux dorés",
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
  "habitat": "la forêt (mares) et l'étang",
  "zones": [
   "étang et rivière",
   "forêt"
  ]
 },
 {
  "nom": "Brindillon",
  "element": "Plante",
  "style": "lent et dur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 118,
  "evolue_en": "Phasmaure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 56,
   "defense": 67,
   "vitesse": 27
  },
  "apparence": "petit phasme vert fin comme une brindille",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Tige raide"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Phasmaure",
  "element": "Plante",
  "style": "lent et dur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 118,
  "evolue_de": "Brindillon",
  "stats": {
   "pv": 70,
   "attaque": 79,
   "defense": 93,
   "vitesse": 38
  },
  "apparence": "grand phasme vert, long comme une branche",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Tige raide"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Tapiriot",
  "element": "Plante",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 119,
  "evolue_en": "Tapirande",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé tapir brun rayé de clair",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Museau souple"
   ]
  ],
  "habitat": "la forêt (près des mares)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Tapirande",
  "element": "Plante",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 119,
  "evolue_de": "Tapiriot",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "grand tapir brun-vert au museau en petite trompe",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Museau souple"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (près des mares)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Bambouli",
  "element": "Plante",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 120,
  "evolue_en": "Pandillon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "tout petit panda minuscule",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de bambou"
   ]
  ],
  "habitat": "la forêt (coin de bambous)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Pandillon",
  "element": "Plante",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 120,
  "evolue_en": "Pandabois",
  "niveau_evolution": 32,
  "evolue_de": "Bambouli",
  "stats": {
   "pv": 122,
   "attaque": 122,
   "defense": 121,
   "vitesse": 121
  },
  "apparence": "jeune panda joueur",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de bambou"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (coin de bambous)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Pandabois",
  "element": "Plante",
  "style": "équilibré",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 120,
  "evolue_en": "Pandacime",
  "niveau_evolution": 42,
  "evolue_de": "Pandillon",
  "stats": {
   "pv": 153,
   "attaque": 153,
   "defense": 153,
   "vitesse": 153
  },
  "apparence": "panda géant noir et blanc, mangeur de bambou",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de bambou"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (coin de bambous)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Pandacime",
  "element": "Plante",
  "style": "équilibré",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 120,
  "evolue_de": "Pandabois",
  "stats": {
   "pv": 180,
   "attaque": 180,
   "defense": 180,
   "vitesse": 180
  },
  "apparence": "grand panda, calme et massif",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de bambou"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (coin de bambous)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Okapinou",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 121,
  "evolue_en": "Okapirayé",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit okapi brun aux pattes rayées",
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
    "Sabot rayé"
   ]
  ],
  "habitat": "la forêt (sous-bois)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Okapirayé",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 121,
  "evolue_de": "Okapinou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "okapi brun-vert aux pattes rayées de blanc",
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
    "Sabot rayé"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (sous-bois)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Cobayou",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 122,
  "evolue_en": "Cobayor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit cobaye aux oreilles vertes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Roulé-boulé du pré"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Cobayor",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 122,
  "evolue_de": "Cobayou",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "gros cobaye à poils longs",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Roulé-boulé du pré"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Lamillon",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 123,
  "evolue_en": "Lamacrin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit lama tout laineux (cria)",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Crachat de foin"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Lamacrin",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 123,
  "evolue_en": "Lamandine",
  "niveau_evolution": 32,
  "evolue_de": "Lamillon",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune lama à laine claire",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Crachat de foin"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Lamandine",
  "element": "Plante",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 123,
  "evolue_de": "Lamacrin",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand lama à laine épaisse",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Crachat de foin"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Loirillon",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 124,
  "evolue_en": "Loirevert",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit loir gris-vert",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Charge de noisette"
   ]
  ],
  "habitat": "la forêt (noisetiers)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Loirevert",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 124,
  "evolue_de": "Loirillon",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "loir à queue en panache, aux yeux cernés",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Charge de noisette"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (noisetiers)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Ouistin",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 125,
  "evolue_en": "Ouistiflore",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "bébé ouistiti accroché à sa mère",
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
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Ouistiflore",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 125,
  "evolue_en": "Ouistidor",
  "niveau_evolution": 32,
  "evolue_de": "Ouistin",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune ouistiti aux pinceaux d'oreilles",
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
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Ouistidor",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 125,
  "evolue_de": "Ouistiflore",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "ouistiti adulte au pelage vert mousse",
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
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Kiwinet",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 126,
  "evolue_en": "Kiwivert",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit kiwi tout rond, brun-vert",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Bec sonde"
   ]
  ],
  "habitat": "la forêt (la nuit)",
  "zones": [
   "forêt"
  ],
  "nocturne": true
 },
 {
  "nom": "Kiwivert",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 126,
  "evolue_de": "Kiwinet",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "kiwi duveteux au long bec",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Bec sonde"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (la nuit)",
  "zones": [
   "forêt"
  ],
  "nocturne": true
 },
 {
  "nom": "Dendrillon",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 127,
  "evolue_en": "Dendrolor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit kangourou arboricole vert mousse",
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
    "Saut d'arbre"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Dendrolor",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 127,
  "evolue_de": "Dendrillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "dendrolague adulte à longue queue",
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
    "Saut d'arbre"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (haut des arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Paonnet",
  "element": "Plante",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 128,
  "evolue_en": "Paonelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "poussin de paon brun",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Roue de plumes"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Paonelle",
  "element": "Plante",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 128,
  "evolue_en": "Paonvert",
  "niveau_evolution": 32,
  "evolue_de": "Paonnet",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "jeune paon à plumes bleu-vert",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Roue de plumes"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Paonvert",
  "element": "Plante",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 128,
  "evolue_de": "Paonelle",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "grand paon bleu-vert, roue de plumes",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Roue de plumes"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Chamoisin",
  "element": "Pierre",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 130,
  "evolue_en": "Chamoisel",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "chevreau chamois gris-brun",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond de pierre en pierre"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Chamoisel",
  "element": "Pierre",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 130,
  "evolue_en": "Chamoiror",
  "niveau_evolution": 32,
  "evolue_de": "Chamoisin",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "jeune chamois",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond de pierre en pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Chamoiror",
  "element": "Pierre",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 130,
  "evolue_de": "Chamoisel",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "chamois adulte aux cornes en crochet",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bond de pierre en pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Yakinou",
  "element": "Pierre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 131,
  "evolue_en": "Yakarok",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé yack tout laineux",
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
    "Poussée laineuse"
   ]
  ],
  "habitat": "les rochers et la montagne (hauteurs)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Yakarok",
  "element": "Pierre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 131,
  "evolue_de": "Yakinou",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "grand yack à très long pelage gris-brun",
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
    "Poussée laineuse"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (hauteurs)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Wallabillon",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 132,
  "evolue_en": "Wallaroche",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit wallaby gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Saut de roche"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Wallaroche",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 132,
  "evolue_de": "Wallabillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "wallaby des rochers gris aux pattes puissantes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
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
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Chinchilin",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 133,
  "evolue_en": "Chinchoroc",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petit chinchilla gris perle",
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
    "Nuage de poussière"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Chinchoroc",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 133,
  "evolue_de": "Chinchilin",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "chinchilla au pelage dense gris",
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
    "Nuage de poussière"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Damanet",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 134,
  "evolue_en": "Damanor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 56,
   "defense": 67,
   "vitesse": 27
  },
  "apparence": "petit daman des rochers brun-gris",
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
    "Cri du daman"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Damanor",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 134,
  "evolue_de": "Damanet",
  "stats": {
   "pv": 70,
   "attaque": 79,
   "defense": 93,
   "vitesse": 38
  },
  "apparence": "daman des rochers, trapu",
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
    "Cri du daman"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Choucaillou",
  "element": "Pierre",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 135,
  "evolue_en": "Choucarok",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit choucas gris",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bec de roc"
   ]
  ],
  "habitat": "les rochers et la montagne (falaises)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Choucarok",
  "element": "Pierre",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 135,
  "evolue_de": "Choucaillou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "choucas gris aux yeux clairs",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bec de roc"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (falaises)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Murillon",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 136,
  "evolue_en": "Murailor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 47,
   "attaque": 63,
   "defense": 40,
   "vitesse": 50
  },
  "apparence": "petit grimpeur de murailles gris",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Bec de muraille"
   ]
  ],
  "habitat": "les rochers et la montagne (parois)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Murailor",
  "element": "Pierre",
  "style": "attaquant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 136,
  "evolue_de": "Murillon",
  "stats": {
   "pv": 65,
   "attaque": 89,
   "defense": 56,
   "vitesse": 70
  },
  "apparence": "tichodrome gris aux ailes rouges",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Bec de muraille"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (parois)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Oursinet",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 137,
  "evolue_en": "Oursinoc",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petit oursin gris-violet",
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
    "Boule de piquants"
   ]
  ],
  "habitat": "la plage (rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Oursinoc",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 137,
  "evolue_de": "Oursinet",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "gros oursin gris-violet aux piquants courts",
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
    "Boule de piquants"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "la plage (rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Patellin",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 138,
  "evolue_en": "Patellor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 56,
   "defense": 67,
   "vitesse": 27
  },
  "apparence": "petite patelle grise collée au rocher",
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
  "habitat": "la plage (rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Patellor",
  "element": "Pierre",
  "style": "lent et dur",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 138,
  "evolue_de": "Patellin",
  "stats": {
   "pv": 70,
   "attaque": 79,
   "defense": 93,
   "vitesse": 38
  },
  "apparence": "grande patelle à coquille conique",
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
  "habitat": "la plage (rochers)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Geckillon",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 139,
  "evolue_en": "Geckorok",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "bébé gecko gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Pattes ventouses"
   ]
  ],
  "habitat": "les rochers et la montagne (parois chaudes)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Geckorok",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 139,
  "evolue_en": "Geckomur",
  "niveau_evolution": 32,
  "evolue_de": "Geckillon",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "jeune gecko gris à taches sombres",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Pattes ventouses"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (parois chaudes)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Geckomur",
  "element": "Pierre",
  "style": "équilibré",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 139,
  "evolue_de": "Geckorok",
  "stats": {
   "pv": 88,
   "attaque": 88,
   "defense": 87,
   "vitesse": 87
  },
  "apparence": "gecko gris, pattes à ventouses",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Pattes ventouses"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (parois chaudes)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Makinou",
  "element": "Pierre",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 140,
  "evolue_en": "Makirayé",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "bébé maki gris",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en point d'exclamation"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Makirayé",
  "element": "Pierre",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 140,
  "evolue_en": "Makiroc",
  "niveau_evolution": 32,
  "evolue_de": "Makinou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "jeune maki à queue rayée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en point d'exclamation"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Makiroc",
  "element": "Pierre",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 140,
  "evolue_de": "Makirayé",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "maki catta gris à longue queue rayée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en point d'exclamation"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Ânillon",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 141,
  "evolue_en": "Ânadour",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit âne brun",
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
    "Ruade d'âne"
   ]
  ],
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Ânadour",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 141,
  "evolue_de": "Ânillon",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "âne brun aux grandes oreilles",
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
    "Ruade d'âne"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Hamstin",
  "element": "Terre",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 142,
  "evolue_en": "Hamstadore",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit hamster doré",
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
    "Regard perçant"
   ],
   [
    12,
    "Bajoues pleines"
   ]
  ],
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Hamstadore",
  "element": "Terre",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 142,
  "evolue_de": "Hamstin",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "hamster doré aux joues rebondies",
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
    "Regard perçant"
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
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Prairiou",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 143,
  "evolue_en": "Prairidor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit chien de prairie brun",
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
    "Guet debout"
   ]
  ],
  "habitat": "les champs de terre (terriers)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Prairidor",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 143,
  "evolue_de": "Prairiou",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "chien de prairie debout sur son terrier",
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
    "Guet debout"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (terriers)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Phacoton",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 144,
  "evolue_en": "Phacodure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit phacochère brun aux défenses naissantes",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Défenses de savane"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Phacodure",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 144,
  "evolue_de": "Phacoton",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "phacochère à défenses et crinière",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Défenses de savane"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Mulotin",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 145,
  "evolue_en": "Mulotor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit mulot brun",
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
    "Fuite en zigzag"
   ]
  ],
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Mulotor",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 145,
  "evolue_de": "Mulotin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "mulot des champs à longue queue",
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
    "Fuite en zigzag"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Poussinou",
  "element": "Terre",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 146,
  "evolue_en": "Poulenotte",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "poussin brun-jaune",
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
    "Regard perçant"
   ],
   [
    12,
    "Becquetage de grain"
   ]
  ],
  "habitat": "les champs de terre (fermes)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Poulenotte",
  "element": "Terre",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 146,
  "evolue_en": "Poulandore",
  "niveau_evolution": 32,
  "evolue_de": "Poussinou",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "jeune poule brune",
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
    "Regard perçant"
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
  "habitat": "les champs de terre (fermes)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Poulandore",
  "element": "Terre",
  "style": "équilibré",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 146,
  "evolue_de": "Poulenotte",
  "stats": {
   "pv": 88,
   "attaque": 88,
   "defense": 87,
   "vitesse": 87
  },
  "apparence": "grande poule brune dorée",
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
    "Regard perçant"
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
  "habitat": "les champs de terre (fermes)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Gerbinou",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 147,
  "evolue_en": "Gerbondor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite gerboise brune",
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
    "Bond de gerboise"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Gerbondor",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 147,
  "evolue_de": "Gerbinou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "gerboise aux longues pattes arrière",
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
    "Bond de gerboise"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Gnouillon",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 148,
  "evolue_en": "Gnoubarbe",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "veau de gnou brun",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Ruée du troupeau"
   ]
  ],
  "habitat": "les dunes (herbes sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Gnoubarbe",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 148,
  "evolue_en": "Gnoutaure",
  "niveau_evolution": 32,
  "evolue_de": "Gnouillon",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "jeune gnou",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Ruée du troupeau"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (herbes sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Gnoutaure",
  "element": "Terre",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 148,
  "evolue_de": "Gnoubarbe",
  "stats": {
   "pv": 189,
   "attaque": 179,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "gnou adulte à barbe sombre",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Ruée du troupeau"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (herbes sèches)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Chacalou",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 149,
  "evolue_en": "Chacalor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit chacal doré",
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
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Chacalor",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 149,
  "evolue_de": "Chacalou",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "chacal doré",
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
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Autruchon",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 150,
  "evolue_en": "Autrucelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "poussin d'autruche tout duveteux",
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
    "Ruade d'autruche"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Autrucelle",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 150,
  "evolue_en": "Autrubrun",
  "niveau_evolution": 32,
  "evolue_de": "Autruchon",
  "stats": {
   "pv": 97,
   "attaque": 146,
   "defense": 81,
   "vitesse": 162
  },
  "apparence": "jeune autruche aux plumes grises",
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
    "Ruade d'autruche"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Autrubrun",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 150,
  "evolue_en": "Autrunoir",
  "niveau_evolution": 42,
  "evolue_de": "Autrucelle",
  "stats": {
   "pv": 122,
   "attaque": 184,
   "defense": 102,
   "vitesse": 204
  },
  "apparence": "autruche femelle brune",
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
    "Ruade d'autruche"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Autrunoir",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 150,
  "evolue_de": "Autrubrun",
  "stats": {
   "pv": 144,
   "attaque": 216,
   "defense": 120,
   "vitesse": 240
  },
  "apparence": "autruche mâle noir et blanc, grand coureur",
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
    "Ruade d'autruche"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Oursillon",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 151,
  "evolue_en": "Brunelet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "ourson brun tout rond",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Griffes brunes"
   ]
  ],
  "habitat": "les champs de terre (près de la forêt)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Brunelet",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 151,
  "evolue_en": "Brunours",
  "niveau_evolution": 32,
  "evolue_de": "Oursillon",
  "stats": {
   "pv": 146,
   "attaque": 138,
   "defense": 129,
   "vitesse": 73
  },
  "apparence": "jeune ours brun",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Griffes brunes"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (près de la forêt)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Brunours",
  "element": "Terre",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 151,
  "evolue_en": "Brunotitan",
  "niveau_evolution": 42,
  "evolue_de": "Brunelet",
  "stats": {
   "pv": 184,
   "attaque": 173,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "ours brun adulte",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Griffes brunes"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (près de la forêt)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Brunotitan",
  "element": "Terre",
  "style": "costaud",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 151,
  "evolue_de": "Brunours",
  "stats": {
   "pv": 216,
   "attaque": 204,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "très grand ours brun d'Eurasie",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Griffes brunes"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (près de la forêt)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Zébrillon",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 152,
  "evolue_en": "Zébrelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 90,
   "defense": 66,
   "vitesse": 132
  },
  "apparence": "poulain de zèbre brun rayé",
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
    "Ruade rayée"
   ]
  ],
  "habitat": "les dunes (savane sèche)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Zébrelle",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 152,
  "evolue_en": "Zébrastre",
  "niveau_evolution": 32,
  "evolue_de": "Zébrillon",
  "stats": {
   "pv": 101,
   "attaque": 126,
   "defense": 92,
   "vitesse": 185
  },
  "apparence": "jeune zèbre rayé brun et beige",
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
    "Ruade rayée"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (savane sèche)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Zébrastre",
  "element": "Terre",
  "style": "rapide",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 152,
  "evolue_de": "Zébrelle",
  "stats": {
   "pv": 126,
   "attaque": 158,
   "defense": 115,
   "vitesse": 231
  },
  "apparence": "zèbre adulte aux rayures nettes",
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
    "Ruade rayée"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (savane sèche)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Hirondin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 154,
  "evolue_en": "Hirondelor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite hirondelle bleu nuit",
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
    "Vol en ciseaux"
   ]
  ],
  "habitat": "le pré et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Hirondelor",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 154,
  "evolue_de": "Hirondin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "hirondelle bleu nuit à queue fourchue",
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
    "Vol en ciseaux"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Pigeonnet",
  "element": "Air",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 155,
  "evolue_en": "Colombor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit pigeon gris duveteux",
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
    "Retour au nid"
   ]
  ],
  "habitat": "le pré et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Colombor",
  "element": "Air",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 155,
  "evolue_de": "Pigeonnet",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "pigeon gris-bleu au cou luisant",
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
    "Retour au nid"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Gruillon",
  "element": "Air",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 156,
  "evolue_en": "Gruelance",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petite grue cendrée duveteuse",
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
    "Danse de la grue"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Gruelance",
  "element": "Air",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 156,
  "evolue_de": "Gruillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "grue cendrée grise aux longues pattes",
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
    "Danse de la grue"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (loin du village)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Hibouton",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 157,
  "evolue_en": "Ducalin",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "poussin de hibou duveteux",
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
    "Serres de nuit"
   ]
  ],
  "habitat": "les falaises du vent (la nuit)",
  "zones": [
   "falaises du vent"
  ],
  "nocturne": true
 },
 {
  "nom": "Ducalin",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 157,
  "evolue_en": "Grandulor",
  "niveau_evolution": 32,
  "evolue_de": "Hibouton",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune hibou grand-duc",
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
    "Serres de nuit"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (la nuit)",
  "zones": [
   "falaises du vent"
  ],
  "nocturne": true
 },
 {
  "nom": "Grandulor",
  "element": "Air",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 157,
  "evolue_de": "Ducalin",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "grand-duc aux aigrettes et aux yeux orange",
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
    "Serres de nuit"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (la nuit)",
  "zones": [
   "falaises du vent"
  ],
  "nocturne": true
 },
 {
  "nom": "Roussetin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 158,
  "evolue_en": "Roussevol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite roussette brune qui mange des fruits",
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
    "Plané de roussette"
   ]
  ],
  "habitat": "les falaises du vent (la nuit)",
  "zones": [
   "falaises du vent"
  ],
  "nocturne": true
 },
 {
  "nom": "Roussevol",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 158,
  "evolue_de": "Roussetin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "roussette aux grandes ailes brunes",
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
    "Plané de roussette"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (la nuit)",
  "zones": [
   "falaises du vent"
  ],
  "nocturne": true
 },
 {
  "nom": "Oisonnet",
  "element": "Air",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 159,
  "evolue_en": "Oisavol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "oison gris duveteux",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de l'oie"
   ]
  ],
  "habitat": "le pré (loin du village) et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Oisavol",
  "element": "Air",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 159,
  "evolue_en": "Bernacor",
  "niveau_evolution": 32,
  "evolue_de": "Oisonnet",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune oie sauvage grise",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de l'oie"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (loin du village) et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Bernacor",
  "element": "Air",
  "style": "costaud",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 159,
  "evolue_de": "Oisavol",
  "stats": {
   "pv": 157,
   "attaque": 149,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "oie sauvage grise qui vole en V",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Charge de l'oie"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (loin du village) et les falaises du vent",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Azurin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 160,
  "evolue_en": "Chrysazur",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "chenille verte du papillon azuré",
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
    "Battement azuré"
   ]
  ],
  "habitat": "le pré (fleurs)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Chrysazur",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 160,
  "evolue_en": "Azurelle",
  "niveau_evolution": 32,
  "evolue_de": "Azurin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "chrysalide verte, bien accrochée",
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
    "Battement azuré"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (fleurs)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Azurelle",
  "element": "Air",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 160,
  "evolue_de": "Chrysazur",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "papillon bleu azur aux ailes tachetées",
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
    "Battement azuré"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré (fleurs)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Moinillon",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 161,
  "evolue_en": "Moinardor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit moineau brun",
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
    "Envol groupé"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Moinardor",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 161,
  "evolue_de": "Moinillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "moineau brun-gris",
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
    "Envol groupé"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Pélicot",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 162,
  "evolue_en": "Pélibec",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "poussin de pélican gris",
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
    "Gorge à poissons"
   ]
  ],
  "habitat": "les falaises du vent (côte)",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Pélibec",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 162,
  "evolue_en": "Péligrand",
  "niveau_evolution": 32,
  "evolue_de": "Pélicot",
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "jeune pélican gris",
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
    "Gorge à poissons"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (côte)",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Péligrand",
  "element": "Air",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 162,
  "evolue_de": "Pélibec",
  "stats": {
   "pv": 231,
   "attaque": 137,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "grand pélican blanc au bec-poche",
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
    "Gorge à poissons"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (côte)",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Bourdillon",
  "element": "Air",
  "style": "attaquant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 163,
  "evolue_en": "Bourdonor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 47,
   "attaque": 63,
   "defense": 40,
   "vitesse": 50
  },
  "apparence": "petit bourdon duveteux gris-bleu",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Vrombissement"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Bourdonor",
  "element": "Air",
  "style": "attaquant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 163,
  "evolue_de": "Bourdillon",
  "stats": {
   "pv": 65,
   "attaque": 89,
   "defense": 56,
   "vitesse": 70
  },
  "apparence": "gros bourdon duveteux",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de vent"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Vrombissement"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "le pré",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Mésangin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 164,
  "evolue_en": "Mésanbleu",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite mésange",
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
  "habitat": "le pré et la forêt",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Mésanbleu",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 164,
  "evolue_de": "Mésangin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "mésange bleue à calotte bleu ciel",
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
  "habitat": "le pré et la forêt",
  "zones": [
   "forêt",
   "pré"
  ]
 },
 {
  "nom": "Canarillon",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 166,
  "evolue_en": "Canarior",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit canari jaune",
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
    "Trille éclatante"
   ]
  ],
  "habitat": "les hauts plateaux des orages (buissons)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Canarior",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 166,
  "evolue_de": "Canarillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "canari jaune vif",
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
    "Trille éclatante"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (buissons)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Pardillon",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 167,
  "evolue_en": "Pardoré",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "bébé léopard doré tacheté",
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
    "Bond tacheté"
   ]
  ],
  "habitat": "les hauts plateaux des orages (arbres isolés)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Pardoré",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 167,
  "evolue_en": "Léopardor",
  "niveau_evolution": 32,
  "evolue_de": "Pardillon",
  "stats": {
   "pv": 101,
   "attaque": 151,
   "defense": 84,
   "vitesse": 168
  },
  "apparence": "jeune léopard",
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
    "Bond tacheté"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (arbres isolés)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Léopardor",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 167,
  "evolue_de": "Pardoré",
  "stats": {
   "pv": 126,
   "attaque": 189,
   "defense": 105,
   "vitesse": 210
  },
  "apparence": "léopard au pelage doré tacheté de noir",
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
    "Bond tacheté"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (arbres isolés)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Servalou",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 168,
  "evolue_en": "Servaldor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 84,
   "attaque": 114,
   "defense": 72,
   "vitesse": 90
  },
  "apparence": "petit serval jaune tacheté",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Bond d'oreilles"
   ]
  ],
  "habitat": "les hauts plateaux des orages (herbes hautes)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Servaldor",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 168,
  "evolue_de": "Servalou",
  "stats": {
   "pv": 118,
   "attaque": 159,
   "defense": 101,
   "vitesse": 126
  },
  "apparence": "serval jaune aux grandes oreilles",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Bond d'oreilles"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (herbes hautes)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Mangouti",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 169,
  "evolue_en": "Mangoustor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 47,
   "attaque": 63,
   "defense": 40,
   "vitesse": 50
  },
  "apparence": "petite mangouste brun-jaune",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Esquive mordante"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Mangoustor",
  "element": "Électrique",
  "style": "attaquant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 169,
  "evolue_de": "Mangouti",
  "stats": {
   "pv": 65,
   "attaque": 89,
   "defense": 56,
   "vitesse": 70
  },
  "apparence": "mangouste agile",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Esquive mordante"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Gazillon",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 170,
  "evolue_en": "Gazelline",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 75,
   "defense": 55,
   "vitesse": 110
  },
  "apparence": "petit faon de gazelle",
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
    "Bondissement"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Gazelline",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 170,
  "evolue_en": "Gazélor",
  "niveau_evolution": 32,
  "evolue_de": "Gazillon",
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "jeune gazelle fauve",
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
    "Bondissement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Gazélor",
  "element": "Électrique",
  "style": "rapide",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 170,
  "evolue_de": "Gazelline",
  "stats": {
   "pv": 105,
   "attaque": 131,
   "defense": 96,
   "vitesse": 193
  },
  "apparence": "gazelle fauve aux cornes en lyre",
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
    "Bondissement"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Dorillon",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 171,
  "evolue_en": "Dorabelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "minuscule grenouille dorée",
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
  "habitat": "les hauts plateaux des orages (flaques)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Dorabelle",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 171,
  "evolue_de": "Dorillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "grenouille dorée aux yeux noirs",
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
  "habitat": "les hauts plateaux des orages (flaques)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Loriolet",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 172,
  "evolue_en": "Loriotor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit loriot jaune",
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
  "habitat": "les hauts plateaux des orages (arbres)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Loriotor",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 172,
  "evolue_de": "Loriolet",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "loriot jaune vif aux ailes noires",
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
  "habitat": "les hauts plateaux des orages (arbres)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Citrillon",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 173,
  "evolue_en": "Chrysanite",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "chenille verte",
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
    "Éclat des ailes"
   ]
  ],
  "habitat": "les hauts plateaux des orages (fleurs)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Chrysanite",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 173,
  "evolue_en": "Citronaile",
  "niveau_evolution": 32,
  "evolue_de": "Citrillon",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "chrysalide verte",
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
    "Éclat des ailes"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (fleurs)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Citronaile",
  "element": "Électrique",
  "style": "équilibré",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 173,
  "evolue_de": "Chrysanite",
  "stats": {
   "pv": 88,
   "attaque": 88,
   "defense": 87,
   "vitesse": 87
  },
  "apparence": "papillon citron jaune vif",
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
    "Éclat des ailes"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (fleurs)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Barbillon",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 174,
  "evolue_en": "Barbotor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit poisson-chat brun-jaune",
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
    "Choc de barbillon"
   ]
  ],
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Barbotor",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 174,
  "evolue_de": "Barbillon",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "poisson-chat électrique brun-jaune",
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
    "Choc de barbillon"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Tarsinou",
  "element": "Électrique",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 175,
  "evolue_en": "Tarsidor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit tarsier doré aux grands yeux",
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
    "Sieste"
   ],
   [
    12,
    "Bond de tarsier"
   ]
  ],
  "habitat": "les hauts plateaux des orages (arbres isolés, la nuit)",
  "zones": [
   "hauts plateaux"
  ],
  "nocturne": true
 },
 {
  "nom": "Tarsidor",
  "element": "Électrique",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 175,
  "evolue_de": "Tarsinou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "tarsier au pelage doré",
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
    "Sieste"
   ],
   [
    12,
    "Bond de tarsier"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages (arbres isolés, la nuit)",
  "zones": [
   "hauts plateaux"
  ],
  "nocturne": true
 },
 {
  "nom": "Cacatin",
  "element": "Électrique",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 176,
  "evolue_en": "Cacatelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "oisillon blanc à petite huppe jaune",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Huppe dressée"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Cacatelle",
  "element": "Électrique",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 176,
  "evolue_en": "Cacatuor",
  "niveau_evolution": 32,
  "evolue_de": "Cacatin",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune cacatoès blanc",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Huppe dressée"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Cacatuor",
  "element": "Électrique",
  "style": "costaud",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 176,
  "evolue_de": "Cacatelle",
  "stats": {
   "pv": 157,
   "attaque": 149,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "cacatoès blanc à grande huppe jaune",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite décharge"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Huppe dressée"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux des orages",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Ratonnet",
  "element": "Métal",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 177,
  "evolue_en": "Masqueron",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit raton laveur gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Mains adroites"
   ]
  ],
  "habitat": "les champs de terre (près de la vieille mine)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Masqueron",
  "element": "Métal",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 177,
  "evolue_en": "Masquador",
  "niveau_evolution": 32,
  "evolue_de": "Ratonnet",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune raton laveur à masque noir",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Mains adroites"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre (près de la vieille mine)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Masquador",
  "element": "Métal",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 177,
  "evolue_de": "Masqueron",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "raton laveur gris argent à masque noir",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Mains adroites"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre (près de la vieille mine)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Chartrin",
  "element": "Métal",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 178,
  "evolue_en": "Chartrelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "chaton gris-bleu aux yeux orange",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Patte de velours"
   ]
  ],
  "habitat": "la vieille mine (rails)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Chartrelle",
  "element": "Métal",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 178,
  "evolue_en": "Chartroi",
  "niveau_evolution": 32,
  "evolue_de": "Chartrin",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune chat chartreux",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Patte de velours"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (rails)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Chartroi",
  "element": "Métal",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 178,
  "evolue_de": "Chartrelle",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "chat chartreux gris-bleu, au poil épais",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Patte de velours"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (rails)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Oryxinet",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 179,
  "evolue_en": "Oryxarme",
  "niveau_evolution": 16,
  "stats": {
   "pv": 96,
   "attaque": 84,
   "defense": 132,
   "vitesse": 48
  },
  "apparence": "petit oryx gris clair",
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
    "Cornes en lance"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Oryxarme",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 179,
  "evolue_de": "Oryxinet",
  "stats": {
   "pv": 134,
   "attaque": 118,
   "defense": 185,
   "vitesse": 67
  },
  "apparence": "oryx gris à longues cornes droites",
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
    "Cornes en lance"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les dunes",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Bufflon",
  "element": "Métal",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 180,
  "evolue_en": "Bufflet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "veau de buffle gris",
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
  "habitat": "les champs de terre (boue)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Bufflet",
  "element": "Métal",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 180,
  "evolue_en": "Buffalorde",
  "niveau_evolution": 32,
  "evolue_de": "Bufflon",
  "stats": {
   "pv": 146,
   "attaque": 138,
   "defense": 129,
   "vitesse": 73
  },
  "apparence": "jeune buffle gris",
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
  "habitat": "les champs de terre (boue)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Buffalorde",
  "element": "Métal",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 180,
  "evolue_en": "Bufflacier",
  "niveau_evolution": 42,
  "evolue_de": "Bufflet",
  "stats": {
   "pv": 184,
   "attaque": 173,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "buffle d'eau à cornes en croissant",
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
  "habitat": "les champs de terre (boue)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Bufflacier",
  "element": "Métal",
  "style": "costaud",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 180,
  "evolue_de": "Buffalorde",
  "stats": {
   "pv": 216,
   "attaque": 204,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "grand buffle gris argent",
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
  "habitat": "les champs de terre (boue)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Corneillon",
  "element": "Métal",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 181,
  "evolue_en": "Corneillor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite corneille grise",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bec cendré"
   ]
  ],
  "habitat": "les champs de terre et la vieille mine",
  "zones": [
   "champs de terre",
   "vieille mine"
  ]
 },
 {
  "nom": "Corneillor",
  "element": "Métal",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 181,
  "evolue_de": "Corneillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "corneille mantelée gris cendré",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Bec cendré"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "les champs de terre et la vieille mine",
  "zones": [
   "champs de terre",
   "vieille mine"
  ]
 },
 {
  "nom": "Thonillon",
  "element": "Métal",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 182,
  "evolue_en": "Thonelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 60,
   "attaque": 90,
   "defense": 50,
   "vitesse": 100
  },
  "apparence": "petit thon argenté",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Torpille argentée"
   ]
  ],
  "habitat": "la plage (au large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Thonelle",
  "element": "Métal",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 182,
  "evolue_en": "Thonlame",
  "niveau_evolution": 32,
  "evolue_de": "Thonillon",
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "jeune thon aux flancs d'argent",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Torpille argentée"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (au large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Thonlame",
  "element": "Métal",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 182,
  "evolue_de": "Thonelle",
  "stats": {
   "pv": 105,
   "attaque": 158,
   "defense": 87,
   "vitesse": 175
  },
  "apparence": "grand thon bleu argent, rapide",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Torpille argentée"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (au large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Lunillon",
  "element": "Métal",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 183,
  "evolue_en": "Lunargent",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit poisson-lune argenté",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de disque"
   ]
  ],
  "habitat": "la plage (au large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Lunargent",
  "element": "Métal",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 183,
  "evolue_de": "Lunillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "poisson-lune argent, rond comme un disque",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Coup de disque"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (au large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Trompinet",
  "element": "Métal",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 184,
  "evolue_en": "Trompillon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "bébé éléphant de mer gris",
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
    "Écrasement"
   ]
  ],
  "habitat": "la plage (loin du village)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Trompillon",
  "element": "Métal",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 184,
  "evolue_en": "Trompargent",
  "niveau_evolution": 32,
  "evolue_de": "Trompinet",
  "stats": {
   "pv": 146,
   "attaque": 138,
   "defense": 129,
   "vitesse": 73
  },
  "apparence": "jeune éléphant de mer",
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
    "Écrasement"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (loin du village)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Trompargent",
  "element": "Métal",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 184,
  "evolue_en": "Trompacier",
  "niveau_evolution": 42,
  "evolue_de": "Trompillon",
  "stats": {
   "pv": 184,
   "attaque": 173,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "éléphant de mer adulte gris argent",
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
    "Écrasement"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (loin du village)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Trompacier",
  "element": "Métal",
  "style": "costaud",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 184,
  "evolue_de": "Trompargent",
  "stats": {
   "pv": 216,
   "attaque": 204,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "grand mâle à gros nez-trompe",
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
    "Écrasement"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (loin du village)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Héronin",
  "element": "Métal",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 185,
  "evolue_en": "Héronlame",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit héron gris",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Bec-lance"
   ]
  ],
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Héronlame",
  "element": "Métal",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 185,
  "evolue_de": "Héronin",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "héron cendré à long bec en lame",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Concentration"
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
  "habitat": "l'étang et la rivière",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Sardillon",
  "element": "Métal",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 186,
  "evolue_en": "Sardarmure",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite sardine argentée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Banc argenté"
   ]
  ],
  "habitat": "la plage (large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Sardarmure",
  "element": "Métal",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 186,
  "evolue_de": "Sardillon",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "grosse sardine en armure d'argent",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Banc argenté"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la plage (large)",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Ragondinet",
  "element": "Métal",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 187,
  "evolue_en": "Ragondor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit ragondin gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coup d'incisives"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Ragondor",
  "element": "Métal",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 187,
  "evolue_de": "Ragondinet",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "ragondin gris aux dents orange",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Coup d'incisives"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Ibisel",
  "element": "Métal",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 188,
  "evolue_en": "Ibisarme",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "petit ibis blanc et gris",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bec courbe"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Ibisarme",
  "element": "Métal",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 188,
  "evolue_de": "Ibisel",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "ibis blanc à long bec courbé et tête sombre",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Coup de métal"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Bec courbe"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "l'étang et la rivière (berges)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Poudrin",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 190,
  "evolue_en": "Poudrebond",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit lièvre blanc aux oreilles noires",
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
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Poudrebond",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 190,
  "evolue_de": "Poudrin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "lièvre variable blanc de neige",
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
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Lagopin",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 191,
  "evolue_en": "Lagopor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit lagopède blanc",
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
    "Envol dans la poudreuse"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Lagopor",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 191,
  "evolue_de": "Lagopin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "lagopède blanc de neige",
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
    "Envol dans la poudreuse"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Bélugnet",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 192,
  "evolue_en": "Bélugris",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "baleineau gris",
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
    "Sifflement des glaces"
   ]
  ],
  "habitat": "la neige (lac gelé) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Bélugris",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 192,
  "evolue_en": "Bélublanc",
  "niveau_evolution": 32,
  "evolue_de": "Bélugnet",
  "stats": {
   "pv": 178,
   "attaque": 105,
   "defense": 130,
   "vitesse": 73
  },
  "apparence": "jeune béluga gris-bleu",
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
    "Sifflement des glaces"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (lac gelé) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Bélublanc",
  "element": "Glace",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 192,
  "evolue_en": "Bélugor",
  "niveau_evolution": 42,
  "evolue_de": "Bélugris",
  "stats": {
   "pv": 224,
   "attaque": 133,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "béluga blanc au front rond",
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
    "Sifflement des glaces"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (lac gelé) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Bélugor",
  "element": "Glace",
  "style": "endurant",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 192,
  "evolue_de": "Bélublanc",
  "stats": {
   "pv": 264,
   "attaque": 156,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "grand béluga blanc, il sifflote",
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
    "Sifflement des glaces"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (lac gelé) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Rennillon",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 193,
  "evolue_en": "Rennelet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "faon de renne brun-gris",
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
    "Bois du nord"
   ]
  ],
  "habitat": "la neige (sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Rennelet",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 193,
  "evolue_en": "Rennibois",
  "niveau_evolution": 32,
  "evolue_de": "Rennillon",
  "stats": {
   "pv": 178,
   "attaque": 105,
   "defense": 130,
   "vitesse": 73
  },
  "apparence": "jeune renne aux petits bois",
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
    "Bois du nord"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Rennibois",
  "element": "Glace",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 193,
  "evolue_en": "Rennivaste",
  "niveau_evolution": 42,
  "evolue_de": "Rennelet",
  "stats": {
   "pv": 224,
   "attaque": 133,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "renne adulte aux grands bois",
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
    "Bois du nord"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Rennivaste",
  "element": "Glace",
  "style": "endurant",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 193,
  "evolue_de": "Rennibois",
  "stats": {
   "pv": 264,
   "attaque": 156,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "grand renne aux bois très larges",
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
    "Bois du nord"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Huskillon",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 194,
  "evolue_en": "Huskinet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "chiot husky gris et blanc",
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
    "Course d'attelage"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Huskinet",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 194,
  "evolue_en": "Huskarde",
  "niveau_evolution": 32,
  "evolue_de": "Huskillon",
  "stats": {
   "pv": 101,
   "attaque": 151,
   "defense": 84,
   "vitesse": 168
  },
  "apparence": "jeune husky aux yeux bleus",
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
    "Course d'attelage"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Huskarde",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 194,
  "evolue_de": "Huskinet",
  "stats": {
   "pv": 126,
   "attaque": 189,
   "defense": 105,
   "vitesse": 210
  },
  "apparence": "husky adulte, grand coureur",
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
    "Course d'attelage"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Oncillon",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 195,
  "evolue_en": "Oncelune",
  "niveau_evolution": 16,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "bébé léopard des neiges au pelage tacheté de gris",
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
    "Bond de l'once"
   ]
  ],
  "habitat": "la neige (rochers)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Oncelune",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 195,
  "evolue_en": "Oncéor",
  "niveau_evolution": 32,
  "evolue_de": "Oncillon",
  "stats": {
   "pv": 101,
   "attaque": 151,
   "defense": 84,
   "vitesse": 168
  },
  "apparence": "jeune léopard des neiges",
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
    "Bond de l'once"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (rochers)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Oncéor",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 195,
  "evolue_de": "Oncelune",
  "stats": {
   "pv": 126,
   "attaque": 189,
   "defense": 105,
   "vitesse": 210
  },
  "apparence": "léopard des neiges à longue queue touffue",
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
    "Bond de l'once"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (rochers)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Macanet",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 196,
  "evolue_en": "Macaneige",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "bébé macaque des neiges aux poils gris",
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
    "Boule de neige"
   ]
  ],
  "habitat": "la neige (sources chaudes)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Macaneige",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 196,
  "evolue_en": "Macagivre",
  "niveau_evolution": 32,
  "evolue_de": "Macanet",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "jeune macaque à visage rose",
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
    "Boule de neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (sources chaudes)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Macagivre",
  "element": "Glace",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 196,
  "evolue_de": "Macaneige",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "macaque du Japon au poil épais, face rouge",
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
    "Boule de neige"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (sources chaudes)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Oiflocon",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 197,
  "evolue_en": "Oineige",
  "niveau_evolution": 16,
  "stats": {
   "pv": 50,
   "attaque": 50,
   "defense": 50,
   "vitesse": 50
  },
  "apparence": "oison blanc duveteux",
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
    "Vol en V givré"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Oineige",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 197,
  "evolue_de": "Oiflocon",
  "stats": {
   "pv": 70,
   "attaque": 70,
   "defense": 70,
   "vitesse": 70
  },
  "apparence": "oie des neiges blanche à bout d'ailes noir",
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
    "Vol en V givré"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Lemmin",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 198,
  "evolue_en": "Lemmigel",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit lemming brun-blanc",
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
    "Ruée de lemming"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Lemmigel",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 198,
  "evolue_de": "Lemmin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "lemming dodu au pelage blanc",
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
    "Ruée de lemming"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Eidillon",
  "element": "Glace",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 199,
  "evolue_en": "Eidoduvet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit eider tout gris",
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
    "Bain de duvet"
   ]
  ],
  "habitat": "la neige (bord du lac) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Eidoduvet",
  "element": "Glace",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 199,
  "evolue_de": "Eidillon",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "eider blanc au duvet très épais",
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
    "Bain de duvet"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (bord du lac) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Otarillon",
  "element": "Glace",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 200,
  "evolue_en": "Otarimane",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite otarie grise",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Bond d'otarie"
   ]
  ],
  "habitat": "la neige (bord du lac) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Otarimane",
  "element": "Glace",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 200,
  "evolue_de": "Otarillon",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "otarie à crinière blonde",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Bond d'otarie"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (bord du lac) et la plage",
  "zones": [
   "plage",
   "neige"
  ]
 },
 {
  "nom": "Braisonnet",
  "element": "Feu",
  "style": "attaquant",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 201,
  "evolue_en": "Solfauve",
  "niveau_evolution": 18,
  "stats": {
   "pv": 152,
   "attaque": 206,
   "defense": 130,
   "vitesse": 162
  },
  "apparence": "petit félin orange à la crinière de braises toute neuve",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Griffes dorées"
   ]
  ],
  "habitat": "la terre volcanique (rochers tièdes au soleil), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Solfauve",
  "element": "Feu",
  "style": "attaquant",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 201,
  "evolue_en": "Doralion",
  "niveau_evolution": 34,
  "evolue_de": "Braisonnet",
  "stats": {
   "pv": 205,
   "attaque": 278,
   "defense": 176,
   "vitesse": 219
  },
  "apparence": "jeune félin orange, crinière de braises qui grandit, rayures en flammes",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Griffes dorées"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (rochers tièdes au soleil), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Doralion",
  "element": "Feu",
  "style": "attaquant",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 201,
  "evolue_en": "Solgriffe",
  "niveau_evolution": 46,
  "evolue_de": "Solfauve",
  "stats": {
   "pv": 258,
   "attaque": 350,
   "defense": 221,
   "vitesse": 276
  },
  "apparence": "grand félin orange et or, crinière de braises, rayures en flammes",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Griffes dorées"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (rochers tièdes au soleil), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Solgriffe",
  "element": "Feu",
  "style": "attaquant",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 201,
  "evolue_de": "Doralion",
  "stats": {
   "pv": 303,
   "attaque": 412,
   "defense": 260,
   "vitesse": 325
  },
  "apparence": "Solgriffe, grand félin orange et or, crinière de braises, rayures en flammes, calme et fier",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Griffes dorées"
   ],
   [
    24,
    "Vague de chaleur"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la terre volcanique (rochers tièdes au soleil), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Lavelet",
  "element": "Feu",
  "style": "costaud",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 202,
  "evolue_en": "Magmabuffle",
  "niveau_evolution": 18,
  "stats": {
   "pv": 195,
   "attaque": 184,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petit herbivore à six pattes, dos de roche tiède",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Dos de lave"
   ]
  ],
  "habitat": "la terre volcanique (pentes tièdes), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Magmabuffle",
  "element": "Feu",
  "style": "costaud",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 202,
  "evolue_en": "Magmacorne",
  "niveau_evolution": 36,
  "evolue_de": "Lavelet",
  "stats": {
   "pv": 273,
   "attaque": 258,
   "defense": 243,
   "vitesse": 136
  },
  "apparence": "herbivore à six pattes, dos de roche volcanique fendillé de lueurs douces",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Dos de lave"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (pentes tièdes), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Magmacorne",
  "element": "Feu",
  "style": "costaud",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 202,
  "evolue_de": "Magmabuffle",
  "stats": {
   "pv": 341,
   "attaque": 322,
   "defense": 304,
   "vitesse": 171
  },
  "apparence": "Magmacorne, gros herbivore à six pattes, dos de roche volcanique fendillé de lueurs orange",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Dos de lave"
   ],
   [
    24,
    "Vague de chaleur"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la terre volcanique (pentes tièdes), très rare",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Voilinet",
  "element": "Eau",
  "style": "endurant",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 203,
  "evolue_en": "Azuronde",
  "niveau_evolution": 18,
  "stats": {
   "pv": 238,
   "attaque": 141,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petit nageur bleu nuit aux petites nageoires en voile",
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
    "Grande voile"
   ]
  ],
  "habitat": "au large de la plage (belle saison), très rare",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Azuronde",
  "element": "Eau",
  "style": "endurant",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 203,
  "evolue_en": "Houlazur",
  "niveau_evolution": 34,
  "evolue_de": "Voilinet",
  "stats": {
   "pv": 322,
   "attaque": 190,
   "defense": 234,
   "vitesse": 132
  },
  "apparence": "jeune nageur bleu nuit aux nageoires en voile, taches qui brillent",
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
    "Grande voile"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "au large de la plage (belle saison), très rare",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Houlazur",
  "element": "Eau",
  "style": "endurant",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 203,
  "evolue_en": "Voilazur",
  "niveau_evolution": 46,
  "evolue_de": "Azuronde",
  "stats": {
   "pv": 405,
   "attaque": 239,
   "defense": 295,
   "vitesse": 166
  },
  "apparence": "grand nageur bleu nuit aux grandes nageoires-voiles, taches lumineuses",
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
    "Grande voile"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "au large de la plage (belle saison), très rare",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Voilazur",
  "element": "Eau",
  "style": "endurant",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 203,
  "evolue_de": "Houlazur",
  "stats": {
   "pv": 477,
   "attaque": 282,
   "defense": 346,
   "vitesse": 195
  },
  "apparence": "Voilazur, géant des mers bleu nuit, deux immenses nageoires-voiles, taches lumineuses",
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
    "Grande voile"
   ],
   [
    24,
    "Grande vague"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "au large de la plage (belle saison), très rare",
  "zones": [
   "plage"
  ]
 },
 {
  "nom": "Fontinou",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 204,
  "evolue_en": "Rubanelle",
  "niveau_evolution": 18,
  "stats": {
   "pv": 130,
   "attaque": 163,
   "defense": 119,
   "vitesse": 238
  },
  "apparence": "petit nageur entre loutre et hippocampe, queue en éventail",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en éventail"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades calmes), très rare",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Rubanelle",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 204,
  "evolue_en": "Cascadelle",
  "niveau_evolution": 36,
  "evolue_de": "Fontinou",
  "stats": {
   "pv": 182,
   "attaque": 227,
   "defense": 167,
   "vitesse": 334
  },
  "apparence": "nageur souple entre loutre et hippocampe, crête ondulée",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en éventail"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades calmes), très rare",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Cascadelle",
  "element": "Eau",
  "style": "rapide",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 204,
  "evolue_de": "Rubanelle",
  "stats": {
   "pv": 228,
   "attaque": 284,
   "defense": 209,
   "vitesse": 417
  },
  "apparence": "Cascadelle, long nageur entre loutre et hippocampe, crête ondulée, queue en éventail",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Queue en éventail"
   ],
   [
    24,
    "Grande vague"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "l'étang et la rivière (cascades calmes), très rare",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Mousselin",
  "element": "Plante",
  "style": "mur",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 205,
  "evolue_en": "Mousseron",
  "niveau_evolution": 18,
  "stats": {
   "pv": 173,
   "attaque": 152,
   "defense": 238,
   "vitesse": 87
  },
  "apparence": "petite tortue-cerf à carapace de mousse, petits bois ronds",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace de mousse"
   ]
  ],
  "habitat": "la forêt (clairières humides), très rare",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Mousseron",
  "element": "Plante",
  "style": "mur",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 205,
  "evolue_en": "Mousseron-Roi",
  "niveau_evolution": 36,
  "evolue_de": "Mousselin",
  "stats": {
   "pv": 243,
   "attaque": 212,
   "defense": 334,
   "vitesse": 121
  },
  "apparence": "tortue-cerf à carapace de mousse et de lianes, bois ronds",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace de mousse"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (clairières humides), très rare",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Mousseron-Roi",
  "element": "Plante",
  "style": "mur",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 205,
  "evolue_de": "Mousseron",
  "stats": {
   "pv": 303,
   "attaque": 266,
   "defense": 417,
   "vitesse": 152
  },
  "apparence": "Mousseron-Roi, énorme tortue-cerf, carapace de mousse et de lianes, bois ronds",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Carapace de mousse"
   ],
   [
    24,
    "Tempête de pétales"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la forêt (clairières humides), très rare",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Granillon",
  "element": "Pierre",
  "style": "costaud",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 206,
  "evolue_en": "Quartzillon",
  "niveau_evolution": 18,
  "stats": {
   "pv": 195,
   "attaque": 184,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petit bœuf de granit, sabots de pierre",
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
    "Cornes de quartz"
   ]
  ],
  "habitat": "les rochers et la montagne (hauts pâturages), très rare",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Quartzillon",
  "element": "Pierre",
  "style": "costaud",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 206,
  "evolue_en": "Quartzaurin",
  "niveau_evolution": 34,
  "evolue_de": "Granillon",
  "stats": {
   "pv": 263,
   "attaque": 249,
   "defense": 234,
   "vitesse": 132
  },
  "apparence": "jeune bœuf de granit, début de cristal aux épaules",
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
    "Cornes de quartz"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (hauts pâturages), très rare",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Quartzaurin",
  "element": "Pierre",
  "style": "costaud",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 206,
  "evolue_en": "Granitaure",
  "niveau_evolution": 46,
  "evolue_de": "Quartzillon",
  "stats": {
   "pv": 331,
   "attaque": 313,
   "defense": 295,
   "vitesse": 166
  },
  "apparence": "bœuf massif, épaules de cristal, cornes en spirale qui se forment",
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
    "Cornes de quartz"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (hauts pâturages), très rare",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Granitaure",
  "element": "Pierre",
  "style": "costaud",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 206,
  "evolue_de": "Quartzaurin",
  "stats": {
   "pv": 390,
   "attaque": 368,
   "defense": 347,
   "vitesse": 195
  },
  "apparence": "Granitaure, bœuf massif, épaules de cristal, sabots de pierre, cornes en spirale de quartz",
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
    "Cornes de quartz"
   ],
   [
    24,
    "Chute de pierres"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les rochers et la montagne (hauts pâturages), très rare",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Sablinou",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 207,
  "evolue_en": "Dunelle",
  "niveau_evolution": 18,
  "stats": {
   "pv": 130,
   "attaque": 195,
   "defense": 108,
   "vitesse": 217
  },
  "apparence": "petit fouisseur couleur sable aux grandes oreilles",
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
    "Queue en pelle"
   ]
  ],
  "habitat": "les dunes (au coucher du soleil), très rare",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Dunelle",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 207,
  "evolue_en": "Dunarque",
  "niveau_evolution": 36,
  "evolue_de": "Sablinou",
  "stats": {
   "pv": 182,
   "attaque": 273,
   "defense": 152,
   "vitesse": 303
  },
  "apparence": "fouisseur aux oreilles géantes, motifs de dunes sur le dos",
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
    "Queue en pelle"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (au coucher du soleil), très rare",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Dunarque",
  "element": "Terre",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 207,
  "evolue_de": "Dunelle",
  "stats": {
   "pv": 228,
   "attaque": 341,
   "defense": 190,
   "vitesse": 379
  },
  "apparence": "Dunarque, grand fouisseur aux oreilles géantes, queue en pelle, couleur sable, motifs de dunes",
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
    "Queue en pelle"
   ],
   [
    24,
    "Tremblement de terre"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les dunes (au coucher du soleil), très rare",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Taupelet",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 208,
  "evolue_en": "Taupelarge",
  "niveau_evolution": 18,
  "stats": {
   "pv": 195,
   "attaque": 184,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petite taupe large aux quatre petites pelles",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Quatre pelles"
   ]
  ],
  "habitat": "les champs de terre (labours profonds), très rare",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Taupelarge",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 208,
  "evolue_en": "Taupegéant",
  "niveau_evolution": 36,
  "evolue_de": "Taupelet",
  "stats": {
   "pv": 273,
   "attaque": 258,
   "defense": 243,
   "vitesse": 136
  },
  "apparence": "taupe large à quatre bras-pelles, collerette ocre qui pousse",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Quatre pelles"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (labours profonds), très rare",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Taupegéant",
  "element": "Terre",
  "style": "costaud",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 208,
  "evolue_de": "Taupelarge",
  "stats": {
   "pv": 341,
   "attaque": 322,
   "defense": 304,
   "vitesse": 171
  },
  "apparence": "Taupegéant, large fouisseur à quatre bras-pelles, collerette de plaques ocre",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Quatre pelles"
   ],
   [
    24,
    "Tremblement de terre"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les champs de terre (labours profonds), très rare",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Brisinou",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 209,
  "evolue_en": "Brisaile",
  "niveau_evolution": 18,
  "stats": {
   "pv": 130,
   "attaque": 163,
   "defense": 119,
   "vitesse": 238
  },
  "apparence": "petit oiseau argent et bleu ciel à quatre petites ailes",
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
    "Rubans de vent"
   ]
  ],
  "habitat": "les falaises du vent (par vent fort), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Brisaile",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 209,
  "evolue_en": "Rubanvol",
  "niveau_evolution": 34,
  "evolue_de": "Brisinou",
  "stats": {
   "pv": 176,
   "attaque": 219,
   "defense": 161,
   "vitesse": 322
  },
  "apparence": "jeune oiseau à quatre ailes argent et bleu ciel",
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
    "Rubans de vent"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (par vent fort), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Rubanvol",
  "element": "Air",
  "style": "rapide",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 209,
  "evolue_en": "Ventaile",
  "niveau_evolution": 46,
  "evolue_de": "Brisaile",
  "stats": {
   "pv": 221,
   "attaque": 276,
   "defense": 203,
   "vitesse": 405
  },
  "apparence": "grand oiseau à quatre ailes, queue en rubans qui s'allonge",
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
    "Rubans de vent"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (par vent fort), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Ventaile",
  "element": "Air",
  "style": "rapide",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 209,
  "evolue_de": "Rubanvol",
  "stats": {
   "pv": 260,
   "attaque": 325,
   "defense": 238,
   "vitesse": 477
  },
  "apparence": "Ventaile, oiseau immense à quatre ailes argent et bleu ciel, queue en rubans",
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
    "Rubans de vent"
   ],
   [
    24,
    "Grand souffle"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les falaises du vent (par vent fort), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Duvetin",
  "element": "Air",
  "style": "endurant",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 210,
  "evolue_en": "Nuagelet",
  "niveau_evolution": 18,
  "stats": {
   "pv": 238,
   "attaque": 141,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petit mammifère volant tout rond et duveteux",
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
    "Plané duveteux"
   ]
  ],
  "habitat": "les falaises du vent (ciel calme), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Nuagelet",
  "element": "Air",
  "style": "endurant",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 210,
  "evolue_en": "Nimbulon",
  "niveau_evolution": 36,
  "evolue_de": "Duvetin",
  "stats": {
   "pv": 334,
   "attaque": 197,
   "defense": 243,
   "vitesse": 136
  },
  "apparence": "mammifère volant rond et duveteux, larges membranes blanches",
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
    "Plané duveteux"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (ciel calme), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Nimbulon",
  "element": "Air",
  "style": "endurant",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 210,
  "evolue_de": "Nuagelet",
  "stats": {
   "pv": 417,
   "attaque": 247,
   "defense": 303,
   "vitesse": 171
  },
  "apparence": "Nimbulon, mammifère volant rond et duveteux, larges membranes blanches",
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
    "Plané duveteux"
   ],
   [
    24,
    "Grand souffle"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les falaises du vent (ciel calme), très rare",
  "zones": [
   "falaises du vent"
  ]
 },
 {
  "nom": "Zigzinou",
  "element": "Électrique",
  "style": "rapide",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 211,
  "evolue_en": "Zigzagelle",
  "niveau_evolution": 18,
  "stats": {
   "pv": 130,
   "attaque": 163,
   "defense": 119,
   "vitesse": 238
  },
  "apparence": "petit poulain-gazelle jaune aux pattes fines",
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
    "Galop d'éclair"
   ]
  ],
  "habitat": "les hauts plateaux (avant l'orage), très rare",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Zigzagelle",
  "element": "Électrique",
  "style": "rapide",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 211,
  "evolue_en": "Éclairgalop",
  "niveau_evolution": 34,
  "evolue_de": "Zigzinou",
  "stats": {
   "pv": 176,
   "attaque": 219,
   "defense": 161,
   "vitesse": 322
  },
  "apparence": "jeune cheval-gazelle, crinière en zigzag jaune",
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
    "Galop d'éclair"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (avant l'orage), très rare",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Éclairgalop",
  "element": "Électrique",
  "style": "rapide",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 211,
  "evolue_en": "Fulgalop",
  "niveau_evolution": 46,
  "evolue_de": "Zigzagelle",
  "stats": {
   "pv": 221,
   "attaque": 276,
   "defense": 203,
   "vitesse": 405
  },
  "apparence": "cheval-gazelle aux pattes fines, crinière en zigzag, petites cornes en éclair",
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
    "Galop d'éclair"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (avant l'orage), très rare",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Fulgalop",
  "element": "Électrique",
  "style": "rapide",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 211,
  "evolue_de": "Éclairgalop",
  "stats": {
   "pv": 260,
   "attaque": 325,
   "defense": 238,
   "vitesse": 477
  },
  "apparence": "Fulgalop, cheval-gazelle aux pattes fines, crinière en zigzag jaune vif, cornes en éclair",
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
    "Galop d'éclair"
   ],
   [
    24,
    "Coup de foudre"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "les hauts plateaux (avant l'orage), très rare",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Écaillot",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 212,
  "evolue_en": "Chromaille",
  "niveau_evolution": 18,
  "stats": {
   "pv": 173,
   "attaque": 152,
   "defense": 238,
   "vitesse": 87
  },
  "apparence": "petit griffon-pangolin aux écailles qui brillent, tête d'oiseau",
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
    "Écailles d'acier"
   ]
  ],
  "habitat": "la vieille mine (galeries claires), très rare",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Chromaille",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 212,
  "evolue_en": "Aciérion",
  "niveau_evolution": 34,
  "evolue_de": "Écaillot",
  "stats": {
   "pv": 234,
   "attaque": 205,
   "defense": 322,
   "vitesse": 117
  },
  "apparence": "jeune griffon-pangolin, écailles d'acier, ailes courtes",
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
    "Écailles d'acier"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (galeries claires), très rare",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Aciérion",
  "element": "Métal",
  "style": "mur",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 212,
  "evolue_en": "Chromérion",
  "niveau_evolution": 46,
  "evolue_de": "Chromaille",
  "stats": {
   "pv": 295,
   "attaque": 258,
   "defense": 405,
   "vitesse": 147
  },
  "apparence": "griffon-pangolin aux écailles d'acier brillantes, ailes courtes blindées",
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
    "Écailles d'acier"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (galeries claires), très rare",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Chromérion",
  "element": "Métal",
  "style": "mur",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 212,
  "evolue_de": "Aciérion",
  "stats": {
   "pv": 347,
   "attaque": 303,
   "defense": 477,
   "vitesse": 173
  },
  "apparence": "Chromérion, griffon-pangolin, écailles d'acier brillantes, tête d'oiseau, ailes courtes blindées",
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
    "Écailles d'acier"
   ],
   [
    24,
    "Charge blindée"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la vieille mine (galeries claires), très rare",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Givrinou",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 213,
  "evolue_en": "Givrelune",
  "niveau_evolution": 18,
  "stats": {
   "pv": 163,
   "attaque": 163,
   "defense": 162,
   "vitesse": 162
  },
  "apparence": "petit renard blanc bleuté à une queue",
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
    "Trois queues givrées"
   ]
  ],
  "habitat": "la neige (nuits claires), très rare",
  "zones": [
   "neige"
  ],
  "nocturne": true
 },
 {
  "nom": "Givrelune",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 213,
  "evolue_en": "Argentlune",
  "niveau_evolution": 34,
  "evolue_de": "Givrinou",
  "stats": {
   "pv": 220,
   "attaque": 220,
   "defense": 219,
   "vitesse": 219
  },
  "apparence": "jeune renard blanc à deux queues, cristaux de givre",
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
    "Trois queues givrées"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (nuits claires), très rare",
  "zones": [
   "neige"
  ],
  "nocturne": true
 },
 {
  "nom": "Argentlune",
  "element": "Glace",
  "style": "équilibré",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 213,
  "evolue_en": "Givralune",
  "niveau_evolution": 46,
  "evolue_de": "Givrelune",
  "stats": {
   "pv": 277,
   "attaque": 276,
   "defense": 276,
   "vitesse": 276
  },
  "apparence": "renard blanc à trois queues qui poussent, fourrure bleutée",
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
    "Trois queues givrées"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (nuits claires), très rare",
  "zones": [
   "neige"
  ],
  "nocturne": true
 },
 {
  "nom": "Givralune",
  "element": "Glace",
  "style": "équilibré",
  "stade": 4,
  "rang": "majestueux",
  "nstades": 4,
  "famille": 213,
  "evolue_de": "Argentlune",
  "stats": {
   "pv": 325,
   "attaque": 325,
   "defense": 325,
   "vitesse": 325
  },
  "apparence": "Givralune, grand renard blanc à trois queues, cristaux de givre, fourrure bleutée",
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
    "Trois queues givrées"
   ],
   [
    24,
    "Tempête de neige"
   ],
   [
    46,
    "Prestance"
   ],
   [
    54,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la neige (nuits claires), très rare",
  "zones": [
   "neige"
  ],
  "nocturne": true
 },
 {
  "nom": "Banquillon",
  "element": "Glace",
  "style": "costaud",
  "stade": 1,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 214,
  "evolue_en": "Banquimorse",
  "niveau_evolution": 18,
  "stats": {
   "pv": 195,
   "attaque": 184,
   "defense": 173,
   "vitesse": 98
  },
  "apparence": "petit morse-mammouth tout laineux, petites défenses",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Défenses de glace"
   ]
  ],
  "habitat": "la neige (bord de la banquise du lac), très rare",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Banquimorse",
  "element": "Glace",
  "style": "costaud",
  "stade": 2,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 214,
  "evolue_en": "Banquisor",
  "niveau_evolution": 36,
  "evolue_de": "Banquillon",
  "stats": {
   "pv": 273,
   "attaque": 258,
   "defense": 243,
   "vitesse": 136
  },
  "apparence": "morse-mammouth laineux aux défenses de glace",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Défenses de glace"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (bord de la banquise du lac), très rare",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Banquisor",
  "element": "Glace",
  "style": "costaud",
  "stade": 3,
  "rang": "majestueux",
  "nstades": 3,
  "famille": 214,
  "evolue_de": "Banquimorse",
  "stats": {
   "pv": 341,
   "attaque": 322,
   "defense": 304,
   "vitesse": 171
  },
  "apparence": "Banquisor, morse-mammouth géant, défenses de glace, pelage blanc laineux",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Défenses de glace"
   ],
   [
    24,
    "Tempête de neige"
   ],
   [
    36,
    "Prestance"
   ],
   [
    44,
    "Charge majestueuse"
   ]
  ],
  "habitat": "la neige (bord de la banquise du lac), très rare",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Glandou",
  "element": "Plante",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 4,
  "famille": 215,
  "evolue_en": "Chênillon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit gland coiffé de son chapeau, avec deux petits pieds",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Salve de glands"
   ]
  ],
  "habitat": "la forêt (sous les grands arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Chênillon",
  "element": "Plante",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 4,
  "famille": 215,
  "evolue_en": "Chêneron",
  "niveau_evolution": 32,
  "evolue_de": "Glandou",
  "stats": {
   "pv": 146,
   "attaque": 138,
   "defense": 129,
   "vitesse": 73
  },
  "apparence": "jeune chêne qui marche, trois feuilles sur la tête",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Salve de glands"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (sous les grands arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Chêneron",
  "element": "Plante",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 4,
  "famille": 215,
  "evolue_en": "Chênarque",
  "niveau_evolution": 42,
  "evolue_de": "Chênillon",
  "stats": {
   "pv": 184,
   "attaque": 173,
   "defense": 163,
   "vitesse": 92
  },
  "apparence": "chêne trapu aux branches fournies, glands qui se balancent",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Salve de glands"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (sous les grands arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Chênarque",
  "element": "Plante",
  "style": "costaud",
  "stade": 4,
  "rang": "forte",
  "nstades": 4,
  "famille": 215,
  "evolue_de": "Chêneron",
  "stats": {
   "pv": 216,
   "attaque": 204,
   "defense": 192,
   "vitesse": 108
  },
  "apparence": "grand chêne bonhomme aux branches fournies, qui abrite des glands comme des billes",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Salve de glands"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (sous les grands arbres)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Salicot",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 216,
  "evolue_en": "Saulinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite pousse de saule aux feuilles fines",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Fouet de branches"
   ]
  ],
  "habitat": "l'étang et la rivière (au bord de l'eau)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Saulinelle",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 216,
  "evolue_en": "Saulerêveur",
  "niveau_evolution": 32,
  "evolue_de": "Salicot",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "jeune saule aux branches souples qui pendent",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Fouet de branches"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "l'étang et la rivière (au bord de l'eau)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Saulerêveur",
  "element": "Plante",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 216,
  "evolue_de": "Saulinelle",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "saule rêveur, longues branches souples comme une chevelure",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Fouet de branches"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "l'étang et la rivière (au bord de l'eau)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Pissenou",
  "element": "Plante",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 217,
  "evolue_en": "Duvelion",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite fleur jaune ronde comme un soleil",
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
    "Souffle de graines"
   ]
  ],
  "habitat": "le pré (herbes hautes)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Duvelion",
  "element": "Plante",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 217,
  "evolue_en": "Pissenlion",
  "niveau_evolution": 32,
  "evolue_de": "Pissenou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "pissenlit à boule de duvet blanc, qui sautille",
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
    "Souffle de graines"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (herbes hautes)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Pissenlion",
  "element": "Plante",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 217,
  "evolue_de": "Duvelion",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "pissenlit à grande crinière de duvet, ses graines dansent au vent",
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
    "Souffle de graines"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "le pré (herbes hautes)",
  "zones": [
   "pré"
  ]
 },
 {
  "nom": "Tournesillon",
  "element": "Plante",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 218,
  "evolue_en": "Tournesolet",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit tournesol qui suit la lumière",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Rayon de pétales"
   ]
  ],
  "habitat": "les champs de terre (lisières au soleil)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Tournesolet",
  "element": "Plante",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 218,
  "evolue_en": "Tournesoleil",
  "niveau_evolution": 32,
  "evolue_de": "Tournesillon",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "tournesol à grands pétales, bonne mine",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Rayon de pétales"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "les champs de terre (lisières au soleil)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Tournesoleil",
  "element": "Plante",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 218,
  "evolue_de": "Tournesolet",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grand tournesol tout doré, tête pleine de graines",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Regard perçant"
   ],
   [
    12,
    "Rayon de pétales"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "les champs de terre (lisières au soleil)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Dionillon",
  "element": "Plante",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 219,
  "evolue_en": "Dionégoinfre",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petite dionée aux deux feuilles-bouches qui font coucou",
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
    "Claquement rigolo"
   ]
  ],
  "habitat": "la forêt (sol humide)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Dionégoinfre",
  "element": "Plante",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 219,
  "evolue_de": "Dionillon",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "dionée ronde aux grandes feuilles-bouches qui claquent en rigolant",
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
    "Claquement rigolo"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (sol humide)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Népinou",
  "element": "Plante",
  "style": "endurant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 220,
  "evolue_en": "Népenette",
  "niveau_evolution": 16,
  "stats": {
   "pv": 110,
   "attaque": 65,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petit népenthès, une jolie urne verte sur des lianes",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Gorgée sucrée"
   ]
  ],
  "habitat": "la forêt (lianes et sous-bois humide)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Népenette",
  "element": "Plante",
  "style": "endurant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 220,
  "evolue_en": "Népenbedon",
  "niveau_evolution": 32,
  "evolue_de": "Népinou",
  "stats": {
   "pv": 154,
   "attaque": 91,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "népenthès aux urnes rayées de rouge, qui gargouillent",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Gorgée sucrée"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (lianes et sous-bois humide)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Népenbedon",
  "element": "Plante",
  "style": "endurant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 220,
  "evolue_de": "Népenette",
  "stats": {
   "pv": 192,
   "attaque": 114,
   "defense": 140,
   "vitesse": 79
  },
  "apparence": "gros népenthès au gros bedon-urne plein de nectar sucré",
  "attaques": [
   [
    1,
    "Coup d'épaule"
   ],
   [
    1,
    "Lasso de liane"
   ],
   [
    6,
    "Sieste"
   ],
   [
    12,
    "Gorgée sucrée"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt (lianes et sous-bois humide)",
  "zones": [
   "forêt"
  ]
 },
 {
  "nom": "Nénuplouf",
  "element": "Eau",
  "style": "endurant",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 221,
  "evolue_en": "Nénuflotte",
  "niveau_evolution": 16,
  "stats": {
   "pv": 73,
   "attaque": 44,
   "defense": 53,
   "vitesse": 30
  },
  "apparence": "petit nénuphar vert qui flotte, une petite fleur sur la tête",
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
    "Plouf de feuille"
   ]
  ],
  "habitat": "l'étang (surface calme)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Nénuflotte",
  "element": "Eau",
  "style": "endurant",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 221,
  "evolue_en": "Nénufloral",
  "niveau_evolution": 32,
  "evolue_de": "Nénuplouf",
  "stats": {
   "pv": 103,
   "attaque": 60,
   "defense": 75,
   "vitesse": 42
  },
  "apparence": "nénuphar aux larges feuilles rondes, fleur rose",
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
    "Plouf de feuille"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (surface calme)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Nénufloral",
  "element": "Eau",
  "style": "endurant",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 221,
  "evolue_de": "Nénuflotte",
  "stats": {
   "pv": 128,
   "attaque": 76,
   "defense": 93,
   "vitesse": 53
  },
  "apparence": "grand nénuphar aux feuilles-radeaux, grande fleur rose",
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
    "Plouf de feuille"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "l'étang (surface calme)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Lotinou",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 222,
  "evolue_en": "Lotinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 75,
   "attaque": 75,
   "defense": 75,
   "vitesse": 75
  },
  "apparence": "petit bourgeon de lotus rose qui flotte",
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
    "Pétale flottant"
   ]
  ],
  "habitat": "l'étang (eaux calmes)",
  "zones": [
   "étang et rivière"
  ]
 },
 {
  "nom": "Lotinelle",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 222,
  "evolue_en": "Lotuspétale",
  "niveau_evolution": 32,
  "evolue_de": "Lotinou",
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "lotus aux pétales roses qui s'ouvrent",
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
    "Pétale flottant"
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
  "nom": "Lotuspétale",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 222,
  "evolue_de": "Lotinelle",
  "stats": {
   "pv": 132,
   "attaque": 131,
   "defense": 131,
   "vitesse": 131
  },
  "apparence": "grand lotus rose et blanc aux pétales en couronne",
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
    "Pétale flottant"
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
  "nom": "Cactinou",
  "element": "Terre",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 223,
  "evolue_en": "Cactipique",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petit cactus rond avec une fleur rose sur la tête",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pelote piquante"
   ]
  ],
  "habitat": "les dunes (au soleil)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Cactipique",
  "element": "Terre",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 223,
  "evolue_en": "Cactogrand",
  "niveau_evolution": 32,
  "evolue_de": "Cactinou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "cactus à deux bras ronds, piquants doux",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pelote piquante"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (au soleil)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Cactogrand",
  "element": "Terre",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 223,
  "evolue_de": "Cactipique",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "grand cactus à plusieurs bras, fleurs roses, piquants en brosse",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Pelote piquante"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (au soleil)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Patatin",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "normale",
  "nstades": 2,
  "famille": 224,
  "evolue_en": "Patatosse",
  "niveau_evolution": 16,
  "stats": {
   "pv": 90,
   "attaque": 85,
   "defense": 80,
   "vitesse": 45
  },
  "apparence": "petite pomme de terre à pousses, deux yeux rieurs",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Lancer de patate"
   ]
  ],
  "habitat": "les champs de terre (labours)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Patatosse",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "normale",
  "nstades": 2,
  "famille": 224,
  "evolue_de": "Patatin",
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "grosse pomme de terre rustique à fleurs blanches, toute fière",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Lancer de patate"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les champs de terre (labours)",
  "zones": [
   "champs de terre"
  ]
 },
 {
  "nom": "Datillon",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 225,
  "evolue_en": "Palmillon",
  "niveau_evolution": 16,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit palmier-nain, deux palmes et une datte",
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
    "Chute de datte"
   ]
  ],
  "habitat": "les dunes (oasis)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Palmillon",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 225,
  "evolue_en": "Palmidor",
  "niveau_evolution": 32,
  "evolue_de": "Datillon",
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "palmier à palmes souples, grappes de dattes",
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
    "Chute de datte"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (oasis)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Palmidor",
  "element": "Terre",
  "style": "endurant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 225,
  "evolue_de": "Palmillon",
  "stats": {
   "pv": 231,
   "attaque": 137,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "grand palmier à palmes en éventail, grappes de dattes dorées",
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
    "Chute de datte"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "les dunes (oasis)",
  "zones": [
   "dunes"
  ]
 },
 {
  "nom": "Sapinou",
  "element": "Glace",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 226,
  "evolue_en": "Sapinelle",
  "niveau_evolution": 16,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit sapin vert tout rond, neige sur la tête",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Aiguilles givrées"
   ]
  ],
  "habitat": "la neige (lisière des sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Sapinelle",
  "element": "Glace",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 226,
  "evolue_en": "Sapigivre",
  "niveau_evolution": 32,
  "evolue_de": "Sapinou",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "sapin aux branches étagées, un peu de neige",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Aiguilles givrées"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (lisière des sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Sapigivre",
  "element": "Glace",
  "style": "costaud",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 226,
  "evolue_de": "Sapinelle",
  "stats": {
   "pv": 189,
   "attaque": 179,
   "defense": 168,
   "vitesse": 94
  },
  "apparence": "grand sapin touffu, branches chargées de givre",
  "attaques": [
   [
    1,
    "Grosse poussée"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Échauffement"
   ],
   [
    12,
    "Aiguilles givrées"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (lisière des sapins)",
  "zones": [
   "neige"
  ]
 },
 {
  "nom": "Édelinou",
  "element": "Glace",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 227,
  "evolue_en": "Édelblanche",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite fleur des neiges blanche, tout duveteuse",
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
    "Étoile des neiges"
   ]
  ],
  "habitat": "la neige (rochers de montagne)",
  "zones": [
   "neige",
   "rochers et montagne"
  ]
 },
 {
  "nom": "Édelblanche",
  "element": "Glace",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 227,
  "evolue_de": "Édelinou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "edelweiss blanche en étoile, pétales de velours",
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
    "Étoile des neiges"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la neige (rochers de montagne)",
  "zones": [
   "neige",
   "rochers et montagne"
  ]
 },
 {
  "nom": "Pimentin",
  "element": "Feu",
  "style": "attaquant",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 228,
  "evolue_en": "Pimenteau",
  "niveau_evolution": 16,
  "stats": {
   "pv": 70,
   "attaque": 95,
   "defense": 60,
   "vitesse": 75
  },
  "apparence": "petit piment rouge luisant, joues rondes",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Pointe de piment"
   ]
  ],
  "habitat": "la terre volcanique (sol chaud et sec)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Pimenteau",
  "element": "Feu",
  "style": "attaquant",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 228,
  "evolue_en": "Pimentardent",
  "niveau_evolution": 32,
  "evolue_de": "Pimentin",
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "piment rouge à queue verte, qui souffle de la chaleur",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Pointe de piment"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (sol chaud et sec)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Pimentardent",
  "element": "Feu",
  "style": "attaquant",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 228,
  "evolue_de": "Pimenteau",
  "stats": {
   "pv": 123,
   "attaque": 166,
   "defense": 105,
   "vitesse": 131
  },
  "apparence": "gros piment rouge vif, petite couronne verte",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Petite flamme"
   ],
   [
    6,
    "Concentration"
   ],
   [
    12,
    "Pointe de piment"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "la terre volcanique (sol chaud et sec)",
  "zones": [
   "terre volcanique"
  ]
 },
 {
  "nom": "Coquelinou",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 229,
  "evolue_en": "Coquelirouge",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petit bouton de coquelicot rouge",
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
    "Pétale de braise"
   ]
  ],
  "habitat": "le pré et la terre volcanique (bords des chemins)",
  "zones": [
   "pré",
   "terre volcanique"
  ]
 },
 {
  "nom": "Coquelirouge",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 229,
  "evolue_de": "Coquelinou",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "coquelicot rouge vif aux pétales de papier",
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
    "Pétale de braise"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "le pré et la terre volcanique (bords des chemins)",
  "zones": [
   "pré",
   "terre volcanique"
  ]
 },
 {
  "nom": "Aigrettin",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 230,
  "evolue_en": "Aigrevol",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite graine de pissenlit avec son parachute",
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
    "Parachute"
   ]
  ],
  "habitat": "les falaises du vent (près des herbes)",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Aigrevol",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 230,
  "evolue_en": "Aigrenuage",
  "niveau_evolution": 32,
  "evolue_de": "Aigrettin",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "graine à parachute en étoile, qui flotte",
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
    "Parachute"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (près des herbes)",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Aigrenuage",
  "element": "Air",
  "style": "rapide",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 230,
  "evolue_de": "Aigrevol",
  "stats": {
   "pv": 70,
   "attaque": 88,
   "defense": 64,
   "vitesse": 128
  },
  "apparence": "graine géante à parachute en nuage, portée par le vent",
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
    "Parachute"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent (près des herbes)",
  "zones": [
   "falaises du vent",
   "pré"
  ]
 },
 {
  "nom": "Samarelle",
  "element": "Air",
  "style": "rapide",
  "stade": 1,
  "rang": "faible",
  "nstades": 2,
  "famille": 231,
  "evolue_en": "Samarotor",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 50,
   "defense": 37,
   "vitesse": 73
  },
  "apparence": "petite samare d'érable à une aile, qui tournoie",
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
    "Hélice d'érable"
   ]
  ],
  "habitat": "les falaises du vent et la forêt (sous les érables)",
  "zones": [
   "falaises du vent",
   "forêt"
  ]
 },
 {
  "nom": "Samarotor",
  "element": "Air",
  "style": "rapide",
  "stade": 2,
  "rang": "faible",
  "nstades": 2,
  "famille": 231,
  "evolue_de": "Samarelle",
  "stats": {
   "pv": 56,
   "attaque": 70,
   "defense": 51,
   "vitesse": 103
  },
  "apparence": "samare d'érable à deux ailes, qui tourne comme une hélice",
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
    "Hélice d'érable"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les falaises du vent et la forêt (sous les érables)",
  "zones": [
   "falaises du vent",
   "forêt"
  ]
 },
 {
  "nom": "Chardinou",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 232,
  "evolue_en": "Chardélec",
  "niveau_evolution": 16,
  "stats": {
   "pv": 40,
   "attaque": 60,
   "defense": 33,
   "vitesse": 67
  },
  "apparence": "petit chardon rond à fleur violette",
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
    "Pic violet"
   ]
  ],
  "habitat": "les hauts plateaux (herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Chardélec",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 232,
  "evolue_en": "Chardonvolt",
  "niveau_evolution": 32,
  "evolue_de": "Chardinou",
  "stats": {
   "pv": 56,
   "attaque": 84,
   "defense": 47,
   "vitesse": 93
  },
  "apparence": "chardon à fleur violette qui crépite",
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
    "Pic violet"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Chardonvolt",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 232,
  "evolue_de": "Chardélec",
  "stats": {
   "pv": 70,
   "attaque": 105,
   "defense": 58,
   "vitesse": 117
  },
  "apparence": "grand chardon violet aux pointes qui étincellent",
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
    "Pic violet"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "les hauts plateaux (herbes sèches)",
  "zones": [
   "hauts plateaux"
  ]
 },
 {
  "nom": "Joubinou",
  "element": "Pierre",
  "style": "mur",
  "stade": 1,
  "rang": "normale",
  "nstades": 3,
  "famille": 233,
  "evolue_en": "Joubarette",
  "niveau_evolution": 16,
  "stats": {
   "pv": 80,
   "attaque": 70,
   "defense": 110,
   "vitesse": 40
  },
  "apparence": "petite joubarbe en rosette, serrée comme un bouton",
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
    "Rosette de pierre"
   ]
  ],
  "habitat": "les rochers et la montagne (pierres au soleil)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Joubarette",
  "element": "Pierre",
  "style": "mur",
  "stade": 2,
  "rang": "normale",
  "nstades": 3,
  "famille": 233,
  "evolue_en": "Joubarocher",
  "niveau_evolution": 32,
  "evolue_de": "Joubinou",
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "joubarbe en rosette de feuilles épaisses",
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
    "Rosette de pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pierres au soleil)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Joubarocher",
  "element": "Pierre",
  "style": "mur",
  "stade": 3,
  "rang": "normale",
  "nstades": 3,
  "famille": 233,
  "evolue_de": "Joubarette",
  "stats": {
   "pv": 140,
   "attaque": 123,
   "defense": 192,
   "vitesse": 70
  },
  "apparence": "grande joubarbe en grosse rosette gris-vert sur un rocher",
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
    "Rosette de pierre"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les rochers et la montagne (pierres au soleil)",
  "zones": [
   "rochers et montagne"
  ]
 },
 {
  "nom": "Prêlinou",
  "element": "Métal",
  "style": "mur",
  "stade": 1,
  "rang": "faible",
  "nstades": 3,
  "famille": 234,
  "evolue_en": "Prêlette",
  "niveau_evolution": 16,
  "stats": {
   "pv": 53,
   "attaque": 47,
   "defense": 73,
   "vitesse": 27
  },
  "apparence": "petite prêle verte rayée comme un petit tuyau",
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
    "Tige luisante"
   ]
  ],
  "habitat": "la vieille mine (entrée humide)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Prêlette",
  "element": "Métal",
  "style": "mur",
  "stade": 2,
  "rang": "faible",
  "nstades": 3,
  "famille": 234,
  "evolue_en": "Prêlacier",
  "niveau_evolution": 32,
  "evolue_de": "Prêlinou",
  "stats": {
   "pv": 75,
   "attaque": 65,
   "defense": 103,
   "vitesse": 37
  },
  "apparence": "prêle à tiges articulées, reflets argentés",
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
    "Tige luisante"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (entrée humide)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Prêlacier",
  "element": "Métal",
  "style": "mur",
  "stade": 3,
  "rang": "faible",
  "nstades": 3,
  "famille": 234,
  "evolue_de": "Prêlette",
  "stats": {
   "pv": 93,
   "attaque": 82,
   "defense": 128,
   "vitesse": 47
  },
  "apparence": "grande prêle aux tiges luisantes comme du métal",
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
    "Tige luisante"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "la vieille mine (entrée humide)",
  "zones": [
   "vieille mine"
  ]
 },
 {
  "nom": "Rivetin",
  "element": "Métal",
  "element2": "Électrique",
  "elements": [
   "Métal",
   "Électrique"
  ],
  "style": "costaud",
  "stade": 1,
  "rang": "supergiga",
  "nstades": 4,
  "famille": 235,
  "evolue_en": "Engrenot",
  "niveau_evolution": 20,
  "stats": {
   "pv": 420,
   "attaque": 340,
   "defense": 330,
   "vitesse": 65
  },
  "apparence": "petit robot rond et acier qui roule, gros yeux bleus lumineux, touches d'orange",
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
    3,
    "Petite décharge"
   ],
   [
    6,
    "Roulade boulonnée"
   ],
   [
    12,
    "Pinces-câlins"
   ]
  ],
  "habitat": "un seul dans tout le jeu : il garde le village du pré, une fois le grand tournoi gagné",
  "zones": []
 },
 {
  "nom": "Engrenot",
  "element": "Métal",
  "element2": "Électrique",
  "elements": [
   "Métal",
   "Électrique"
  ],
  "style": "costaud",
  "stade": 2,
  "rang": "supergiga",
  "nstades": 4,
  "famille": 235,
  "evolue_en": "Titanor",
  "niveau_evolution": 38,
  "evolue_de": "Rivetin",
  "stats": {
   "pv": 450,
   "attaque": 375,
   "defense": 350,
   "vitesse": 70
  },
  "apparence": "robot sur deux jambes, bras-pinces, gros yeux bleus, acier et orange",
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
    3,
    "Petite décharge"
   ],
   [
    6,
    "Roulade boulonnée"
   ],
   [
    12,
    "Pinces-câlins"
   ],
   [
    24,
    "Charge blindée"
   ]
  ],
  "habitat": "un seul dans tout le jeu : il garde les îles Soleil, près du Cratère, une fois le Tournoi des îles gagné",
  "zones": []
 },
 {
  "nom": "Titanor",
  "element": "Métal",
  "element2": "Électrique",
  "elements": [
   "Métal",
   "Électrique"
  ],
  "style": "costaud",
  "stade": 3,
  "rang": "supergiga",
  "nstades": 4,
  "famille": 235,
  "evolue_en": "Colossium",
  "niveau_evolution": 50,
  "evolue_de": "Engrenot",
  "stats": {
   "pv": 460,
   "attaque": 420,
   "defense": 380,
   "vitesse": 75
  },
  "apparence": "grand robot aux épaules larges, réacteurs dans le dos, gros yeux bleus",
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
    3,
    "Petite décharge"
   ],
   [
    6,
    "Roulade boulonnée"
   ],
   [
    12,
    "Pinces-câlins"
   ],
   [
    24,
    "Charge blindée"
   ],
   [
    30,
    "Coup de foudre"
   ]
  ],
  "habitat": "un seul dans tout le jeu : il garde les Cimes Boréales, près du Refuge, une fois le Tournoi des Cimes gagné",
  "zones": []
 },
 {
  "nom": "Colossium",
  "element": "Métal",
  "element2": "Électrique",
  "elements": [
   "Métal",
   "Électrique"
  ],
  "style": "costaud",
  "stade": 4,
  "rang": "supergiga",
  "nstades": 4,
  "famille": 235,
  "evolue_de": "Titanor",
  "stats": {
   "pv": 450,
   "attaque": 425,
   "defense": 400,
   "vitesse": 225
  },
  "apparence": "Colossium, robot géant, plaques dorées, antenne-couronne, gros yeux bleus doux",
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
    3,
    "Petite décharge"
   ],
   [
    6,
    "Roulade boulonnée"
   ],
   [
    12,
    "Pinces-câlins"
   ],
   [
    24,
    "Charge blindée"
   ],
   [
    36,
    "Coup de foudre"
   ],
   [
    50,
    "Rayon des gros yeux"
   ]
  ],
  "habitat": "un seul dans tout le jeu : il apparaît au sommet des Cimes Boréales, à la fin du jeu",
  "zones": []
 }
];

// ---------- aides sur les familles (Codeur 247) : pas de données ici, seulement des fonctions qui lisent CREATURES ----------
// la fiche d'une créature par son nom
const CREATURES_PAR_NOM = Object.fromEntries(CREATURES.map(c => [c.nom, c]));
// le premier stade de la famille (la « petite » forme) : suit evolue_de jusqu'au bout
function formeDeBase(nom) {
  let f = CREATURES_PAR_NOM[nom];
  for (let i = 0; f && f.evolue_de && i < 6; i++) f = CREATURES_PAR_NOM[f.evolue_de];
  return f ? f.nom : nom;
}
// la forme d'une créature créée directement à ce niveau (créature neuve : sauvage, dresseur, bébé) : prend les évolutions déjà permises
// ATTENTION : ne sert PAS à faire évoluer une créature existante (une sauvegarde au-dessus du niveau d'un nouveau stade garde sa forme ;
// elle évolue au gain de niveau suivant, voir gagnerXp dans jeu.js)
function formeAuNiveau(nom, niv) {
  let f = CREATURES_PAR_NOM[nom];
  for (let i = 0; f && f.evolue_en && niv >= f.niveau_evolution && CREATURES_PAR_NOM[f.evolue_en] && i < 6; i++) f = CREATURES_PAR_NOM[f.evolue_en];
  return f ? f.nom : nom;
}
// la créature est-elle majestueuse ? (expérience en plus, capture plus difficile) ; Codeur 255 : les 6 anciennes sont fortes, il reste les 14 Majestueux inventés
function estMajestueux(nom) { const f = CREATURES_PAR_NOM[nom]; return !!f && f.rang === "majestueux"; }
// facteur d'expérience : 1 (2 stades), 1,1 (3 stades), 1,2 (4 stades), puis ×1,5 de plus pour un majestueux
function facteurExperience(nom) {
  const f = CREATURES_PAR_NOM[nom];
  if (!f) return 1;
  return ({ 3: 1.1, 4: 1.2 }[f.nstades] || 1) * (f.rang === "majestueux" ? 1.5 : 1) * (f.rang === "supergiga" ? 2 : 1);   // le Colossal : expérience x2
}
// une « petite forme » qu'on peut croiser partout, donner à un dresseur ou tirer au hasard (ni rare à deux éléments, ni une des 8 nouvelles familles majestueuses,
// qui ont leur propre rencontre très rare : voir sauvages.js)
function petiteCourante(c) { return !!c && c.stade === 1 && !c.rare2 && !c.monde && c.rang !== "majestueux" && c.rang !== "supergiga"; }   // Codeur 388 : !c.monde = pas les créatures du monde 2 (CREATURES_MONDE2, plus bas)
// nom du stade, pour l'affichage : « petite forme », « grande forme », « 3e stade »…
function nomDuStade(c) { return c.rare2 ? "rare" : c.stade === 1 ? "petite forme" : c.stade === 2 ? "grande forme" : c.stade + "e stade"; }
// le Colossal (famille unique, robot géant) : jamais sauvage dans les tirages ordinaires, une seule rencontre par sauvegarde (voir SUPERGIGA dans sauvages.js)
function estSupergiga(nom) { const f = CREATURES_PAR_NOM[nom]; return !!f && f.rang === "supergiga"; }
// nom du rang, pour l'affichage
function nomDuRang(c) { return c.rang === "majestueux" ? "majestueux" : c.rang === "supergiga" ? "supergiga" : c.rang || ""; }

// =====================================================================================================
// LE MONDE 2 « Les îles Soleil » (Codeur 388) : 10 familles (n° 236 à 245), 22 créatures, de vrais animaux des îles tropicales, des mangroves, des plages et des volcans.
// ATTENTION : ces créatures ne sont PAS dans CREATURES tant qu'on n'appelle pas ajouterCreaturesMonde2() (monde 1 = exactement comme avant : mêmes tirages, mêmes totaux
// de collection et de carnet, mêmes tables de sauvages). Elles portent monde: 2 (et petiteCourante() les refuse : pas de dresseur ni d'arène ordinaire qui les tire).
// Pour le jeu : appeler ajouterCreaturesMonde2() APRES creatures.js et AVANT jeu.js (FICHE est construite sur CREATURES) ; ajouter modeles-iles.js après modeles-anciens.js.
// Elles viennent à la FIN de CREATURES (les n° des anciennes ne bougent pas : codes défi-ami / deux joueurs). Niveaux : zones 18 à 36 ; évolutions au niveau 20 puis 34 (3 stades) ou 22 (2 stades).
// Les nouvelles attaques de famille vont à la fin de ATTAQUES (ATTAQUES_MONDE2), pour la même raison.
// =====================================================================================================
const ATTAQUES_MONDE2 = {
 "Croque-récif": {
  "nom": "Croque-récif",
  "element": "Eau",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il croque le récif et lance un nuage de sable"
 },
 "Vol sous-marin": {
  "nom": "Vol sous-marin",
  "element": "Eau",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "elle glisse dans l'eau comme un grand oiseau"
 },
 "Gros bec coloré": {
  "nom": "Gros bec coloré",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il donne un grand coup de son gros bec"
 },
 "Piqué de fou": {
  "nom": "Piqué de fou",
  "element": "Air",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il plonge du ciel, ailes serrées, tête la première"
 },
 "Plumes de la canopée": {
  "nom": "Plumes de la canopée",
  "element": "Plante",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "elle lance des plumes colorées tombées des arbres"
 },
 "Éternuement de sel": {
  "nom": "Éternuement de sel",
  "element": "Terre",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "il éternue un nuage de sel dans les yeux de l'adversaire"
 },
 "Pince à noix": {
  "nom": "Pince à noix",
  "element": "Terre",
  "puissance": 75,
  "precision": 95,
  "effet": null,
  "texte": "il serre de toute sa grosse pince, assez fort pour casser une noix de coco"
 },
 "Course sur la lave": {
  "nom": "Course sur la lave",
  "element": "Feu",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "il file sur la roche chaude sans s'arrêter"
 },
 "Saut de vase": {
  "nom": "Saut de vase",
  "element": "Eau",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "il saute de la vase en éclaboussant tout autour"
 },
 "Queue qui s'enroule": {
  "nom": "Queue qui s'enroule",
  "element": "Plante",
  "puissance": 75,
  "precision": 100,
  "effet": null,
  "texte": "sa longue queue s'enroule autour de l'adversaire"
 }
};
const CREATURES_MONDE2 = [
 {
  "nom": "Bécorin",
  "element": "Eau",
  "style": "attaquant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 236,
  "evolue_en": "Bécorail",
  "niveau_evolution": 20,
  "stats": {
   "pv": 84,
   "attaque": 114,
   "defense": 72,
   "vitesse": 90
  },
  "apparence": "petit poisson-perroquet turquoise au ventre rose",
  "attaques": [
   [
    1,
    "Coup de dents"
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
    "Croque-récif"
   ]
  ],
  "habitat": "le lagon (récifs de corail)",
  "zones": [
   "le lagon"
  ],
  "monde": 2
 },
 {
  "nom": "Bécorail",
  "element": "Eau",
  "style": "attaquant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 236,
  "evolue_en": "Bécorarc",
  "niveau_evolution": 34,
  "evolue_de": "Bécorin",
  "stats": {
   "pv": 118,
   "attaque": 160,
   "defense": 101,
   "vitesse": 126
  },
  "apparence": "poisson-perroquet au front bombé et au visage rayé",
  "attaques": [
   [
    1,
    "Coup de dents"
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
    "Croque-récif"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "le lagon (récifs de corail)",
  "zones": [
   "le lagon"
  ],
  "monde": 2
 },
 {
  "nom": "Bécorarc",
  "element": "Eau",
  "style": "attaquant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 236,
  "evolue_de": "Bécorail",
  "stats": {
   "pv": 147,
   "attaque": 200,
   "defense": 126,
   "vitesse": 158
  },
  "apparence": "grand poisson-perroquet aux écailles bleues, roses et dorées",
  "attaques": [
   [
    1,
    "Coup de dents"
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
    "Croque-récif"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "le lagon (récifs de corail)",
  "zones": [
   "le lagon"
  ],
  "monde": 2
 },
 {
  "nom": "Mantinelle",
  "element": "Eau",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 237,
  "evolue_en": "Mantazur",
  "niveau_evolution": 22,
  "stats": {
   "pv": 72,
   "attaque": 90,
   "defense": 66,
   "vitesse": 132
  },
  "apparence": "jeune raie manta bleu-ardoise aux épaules blanches",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol sous-marin"
   ]
  ],
  "habitat": "le lagon (eaux claires)",
  "zones": [
   "le lagon"
  ],
  "monde": 2
 },
 {
  "nom": "Mantazur",
  "element": "Eau",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 237,
  "evolue_de": "Mantinelle",
  "stats": {
   "pv": 101,
   "attaque": 126,
   "defense": 92,
   "vitesse": 185
  },
  "apparence": "grande raie manta aux ailes pointues bordées de bleu clair",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Vol sous-marin"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "le lagon (eaux claires)",
  "zones": [
   "le lagon"
  ],
  "monde": 2
 },
 {
  "nom": "Toucanet",
  "element": "Air",
  "style": "attaquant",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 238,
  "evolue_en": "Toucabec",
  "niveau_evolution": 20,
  "stats": {
   "pv": 84,
   "attaque": 114,
   "defense": 72,
   "vitesse": 90
  },
  "apparence": "petit toucan noir au bavoir crème et au bec jaune",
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
    "Prestance"
   ],
   [
    12,
    "Gros bec coloré"
   ]
  ],
  "habitat": "l'île aux oiseaux (arbres et palmiers)",
  "zones": [
   "l'île aux oiseaux",
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Toucabec",
  "element": "Air",
  "style": "attaquant",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 238,
  "evolue_en": "Toucarmin",
  "niveau_evolution": 34,
  "evolue_de": "Toucanet",
  "stats": {
   "pv": 118,
   "attaque": 160,
   "defense": 101,
   "vitesse": 126
  },
  "apparence": "toucan au grand bec orange rayé de rouge",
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
    "Prestance"
   ],
   [
    12,
    "Gros bec coloré"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "l'île aux oiseaux (arbres et palmiers)",
  "zones": [
   "l'île aux oiseaux",
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Toucarmin",
  "element": "Air",
  "style": "attaquant",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 238,
  "evolue_de": "Toucabec",
  "stats": {
   "pv": 147,
   "attaque": 200,
   "defense": 126,
   "vitesse": 158
  },
  "apparence": "grand toucan noir au bec énorme orange, vert et bleu",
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
    "Prestance"
   ],
   [
    12,
    "Gros bec coloré"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "l'île aux oiseaux (arbres et palmiers)",
  "zones": [
   "l'île aux oiseaux",
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Azurpied",
  "element": "Air",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 239,
  "evolue_en": "Fouazur",
  "niveau_evolution": 22,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "petit fou blanc aux pieds bleus et au duvet clair",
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
    "Concentration"
   ],
   [
    12,
    "Piqué de fou"
   ]
  ],
  "habitat": "l'île aux oiseaux (falaises au bord de la mer)",
  "zones": [
   "l'île aux oiseaux"
  ],
  "monde": 2
 },
 {
  "nom": "Fouazur",
  "element": "Air",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 239,
  "evolue_de": "Azurpied",
  "stats": {
   "pv": 101,
   "attaque": 151,
   "defense": 84,
   "vitesse": 168
  },
  "apparence": "grand fou blanc à pieds bleu vif et aux ailes brunes",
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
    "Concentration"
   ],
   [
    12,
    "Piqué de fou"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "l'île aux oiseaux (falaises au bord de la mer)",
  "zones": [
   "l'île aux oiseaux"
  ],
  "monde": 2
 },
 {
  "nom": "Arapiou",
  "element": "Plante",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 240,
  "evolue_en": "Aracolor",
  "niveau_evolution": 22,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "jeune ara rouge aux ailes jaunes et bleues",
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
    "Prestance"
   ],
   [
    12,
    "Plumes de la canopée"
   ]
  ],
  "habitat": "la forêt des lianes (cimes des arbres)",
  "zones": [
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Aracolor",
  "element": "Plante",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 240,
  "evolue_de": "Arapiou",
  "stats": {
   "pv": 126,
   "attaque": 126,
   "defense": 126,
   "vitesse": 126
  },
  "apparence": "grand ara rouge, jaune et bleu à très longue queue",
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
    "Prestance"
   ],
   [
    12,
    "Plumes de la canopée"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt des lianes (cimes des arbres)",
  "zones": [
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Iguanelle",
  "element": "Terre",
  "style": "endurant",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 241,
  "evolue_en": "Iguamarée",
  "niveau_evolution": 22,
  "stats": {
   "pv": 132,
   "attaque": 78,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit iguane marin gris-bleu à croûte de sel blanche",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Éternuement de sel"
   ]
  ],
  "habitat": "la plage de sable noir (rochers de lave)",
  "zones": [
   "la plage de sable noir"
  ],
  "monde": 2
 },
 {
  "nom": "Iguamarée",
  "element": "Terre",
  "style": "endurant",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 241,
  "evolue_de": "Iguanelle",
  "stats": {
   "pv": 185,
   "attaque": 109,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "grand iguane marin aux flancs rouges et à la crête claire",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Jet de boue"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Éternuement de sel"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "la plage de sable noir (rochers de lave)",
  "zones": [
   "la plage de sable noir"
  ],
  "monde": 2
 },
 {
  "nom": "Pincocot",
  "element": "Terre",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 242,
  "evolue_en": "Pincocotier",
  "niveau_evolution": 22,
  "stats": {
   "pv": 108,
   "attaque": 102,
   "defense": 96,
   "vitesse": 54
  },
  "apparence": "petit crabe de cocotier bleu-violet portant une demi-noix de coco",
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
    "Se blottir"
   ],
   [
    12,
    "Pince à noix"
   ]
  ],
  "habitat": "la plage de sable noir et la mangrove (au pied des cocotiers)",
  "zones": [
   "la plage de sable noir",
   "la mangrove"
  ],
  "monde": 2
 },
 {
  "nom": "Pincocotier",
  "element": "Terre",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 242,
  "evolue_de": "Pincocot",
  "stats": {
   "pv": 151,
   "attaque": 143,
   "defense": 134,
   "vitesse": 76
  },
  "apparence": "gros crabe de cocotier aux pinces énormes et à la noix de coco sur le dos",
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
    "Se blottir"
   ],
   [
    12,
    "Pince à noix"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "la plage de sable noir et la mangrove (au pied des cocotiers)",
  "zones": [
   "la plage de sable noir",
   "la mangrove"
  ],
  "monde": 2
 },
 {
  "nom": "Lavertin",
  "element": "Feu",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 243,
  "evolue_en": "Lavertor",
  "niveau_evolution": 22,
  "stats": {
   "pv": 72,
   "attaque": 90,
   "defense": 66,
   "vitesse": 132
  },
  "apparence": "petit lézard des laves brun à rayures claires",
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
    "Course sur la lave"
   ]
  ],
  "habitat": "les coulées de lave refroidie et le grand volcan (roches chaudes)",
  "zones": [
   "les coulées de lave refroidie",
   "le grand volcan"
  ],
  "monde": 2
 },
 {
  "nom": "Lavertor",
  "element": "Feu",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 243,
  "evolue_de": "Lavertin",
  "stats": {
   "pv": 101,
   "attaque": 126,
   "defense": 92,
   "vitesse": 185
  },
  "apparence": "lézard des laves à la gorge orange et à la crête de roche",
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
    "Course sur la lave"
   ],
   [
    24,
    "Vague de chaleur"
   ]
  ],
  "habitat": "les coulées de lave refroidie et le grand volcan (roches chaudes)",
  "zones": [
   "les coulées de lave refroidie",
   "le grand volcan"
  ],
  "monde": 2
 },
 {
  "nom": "Vasiot",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 244,
  "evolue_en": "Vasaut",
  "niveau_evolution": 22,
  "stats": {
   "pv": 90,
   "attaque": 90,
   "defense": 90,
   "vitesse": 90
  },
  "apparence": "petit poisson sauteur olive aux yeux sur le dessus de la tête",
  "attaques": [
   [
    1,
    "Bousculade"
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
    "Saut de vase"
   ]
  ],
  "habitat": "la mangrove (vase et racines)",
  "zones": [
   "la mangrove"
  ],
  "monde": 2
 },
 {
  "nom": "Vasaut",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 244,
  "evolue_de": "Vasiot",
  "stats": {
   "pv": 126,
   "attaque": 126,
   "defense": 126,
   "vitesse": 126
  },
  "apparence": "grand poisson sauteur à la grande voile orange sur le dos",
  "attaques": [
   [
    1,
    "Bousculade"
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
    "Saut de vase"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "la mangrove (vase et racines)",
  "zones": [
   "la mangrove"
  ],
  "monde": 2
 },
 {
  "nom": "Singelet",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 245,
  "evolue_en": "Singelor",
  "niveau_evolution": 22,
  "stats": {
   "pv": 72,
   "attaque": 108,
   "defense": 60,
   "vitesse": 120
  },
  "apparence": "jeune singe-araignée brun au masque clair",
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
    "Queue qui s'enroule"
   ]
  ],
  "habitat": "la forêt des lianes (grands arbres)",
  "zones": [
   "la forêt des lianes"
  ],
  "monde": 2
 },
 {
  "nom": "Singelor",
  "element": "Plante",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 245,
  "evolue_de": "Singelet",
  "stats": {
   "pv": 101,
   "attaque": 151,
   "defense": 84,
   "vitesse": 168
  },
  "apparence": "grand singe-araignée à longs bras et longue queue enroulée",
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
    "Queue qui s'enroule"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la forêt des lianes (grands arbres)",
  "zones": [
   "la forêt des lianes"
  ],
  "monde": 2
 }
];
// ajoute (une seule fois) les attaques et les créatures du monde 2 : renvoie le nombre de créatures ajoutées (0 si c'était déjà fait)
function ajouterCreaturesMonde2() {
  if (ajouterCreaturesMonde2.fait) return 0;
  ajouterCreaturesMonde2.fait = true;
  for (const k in ATTAQUES_MONDE2) if (!ATTAQUES[k]) ATTAQUES[k] = ATTAQUES_MONDE2[k];
  let n = 0;
  for (const c of CREATURES_MONDE2) if (!CREATURES_PAR_NOM[c.nom]) { CREATURES.push(c); CREATURES_PAR_NOM[c.nom] = c; n++; }
  return n;
}
// vrai pour une créature des mondes 2 et 3 (les compteurs du monde 1 peuvent s'en servir pour les ignorer)
function estDuMondePlus(c) { return !!c && c.monde > 1; }

// =====================================================================================================
// LE MONDE 3 « Les Cimes Boréales » (Codeur 396) : 10 familles (n° 246 à 255), 22 créatures, de vrais animaux des montagnes froides, de la toundra, des fjords et du Grand Nord
// (aucun n'est déjà dans le monde 1 : macareux, loutre de mer, pika, chat de Pallas, vigogne, condor, sterne arctique, martre, chèvre des neiges, bruant des neiges).
// ATTENTION : ces créatures ne sont PAS dans CREATURES tant qu'on n'appelle pas ajouterCreaturesMonde3() (monde 1 et 2 = exactement comme avant : mêmes tirages, mêmes totaux
// de collection et de carnet, mêmes tables de sauvages). Elles portent monde: 3 (et petiteCourante() les refuse : pas de dresseur ni d'arène ordinaire qui les tire).
// Pour le jeu : appeler ajouterCreaturesMonde3() APRES ajouterCreaturesMonde2() et AVANT jeu.js (FICHE est construite sur CREATURES) ; ajouter modeles-boreal.js après modeles-iles.js.
// Elles viennent à la FIN de CREATURES (les n° des anciennes ne bougent pas : codes défi-ami / deux joueurs). Niveaux : zones 32 à 50 ; rang « forte » (stats x1,4 de celles du monde 2 à style égal) ;
// évolutions aux niveaux 36 à 48 (champ niveau_evolution). Les noms de zones de `zones` sont ceux de monde-3.js (en minuscules).
// Les nouvelles attaques de famille vont à la fin de ATTAQUES (ATTAQUES_MONDE3), pour la même raison.
// =====================================================================================================
const ATTAQUES_MONDE3 = {
 "Pluie de petits poissons": {
  "nom": "Pluie de petits poissons",
  "element": "Glace",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "il lance en l'air les petits poissons qu'il tient dans son bec"
 },
 "Caillou sur le ventre": {
  "nom": "Caillou sur le ventre",
  "element": "Eau",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "elle casse un coquillage avec un caillou posé sur son ventre, et ça éclabousse"
 },
 "Foin en tas": {
  "nom": "Foin en tas",
  "element": "Pierre",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "il lance un tas de foin sec qu'il avait rangé pour l'hiver"
 },
 "Poils de givre": {
  "nom": "Poils de givre",
  "element": "Glace",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "il secoue sa fourrure épaisse et envoie des flocons partout"
 },
 "Course des hauts plateaux": {
  "nom": "Course des hauts plateaux",
  "element": "Terre",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "elle court très vite, comme sur les hauts plateaux de la montagne"
 },
 "Ailes immenses": {
  "nom": "Ailes immenses",
  "element": "Air",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "il ouvre ses ailes immenses et pousse l'adversaire avec un grand vent"
 },
 "Plongeon des aurores": {
  "nom": "Plongeon des aurores",
  "element": "Électrique",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "elle plonge comme un éclair, entourée de lueurs vertes"
 },
 "Saut de sapin en sapin": {
  "nom": "Saut de sapin en sapin",
  "element": "Plante",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "elle saute de branche en branche et retombe sur l'adversaire"
 },
 "Sabots sur la roche gelée": {
  "nom": "Sabots sur la roche gelée",
  "element": "Glace",
  "puissance": 80,
  "precision": 95,
  "effet": null,
  "texte": "elle s'accroche à la roche gelée et pousse d'un seul coup"
 },
 "Envol de flocons": {
  "nom": "Envol de flocons",
  "element": "Glace",
  "puissance": 80,
  "precision": 100,
  "effet": null,
  "texte": "il s'envole dans un tourbillon de flocons"
 }
};
const CREATURES_MONDE3 = [
 {
  "nom": "Macarino",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 246,
  "evolue_en": "Macaroi",
  "niveau_evolution": 42,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "petit macareux au bec rayé de gris et d'orange et aux pattes orange",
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
    "Pluie de petits poissons"
   ]
  ],
  "habitat": "le lac gelé des aurores et le glacier bleu (bords de l'eau et falaises de glace)",
  "zones": [
   "le lac gelé des aurores",
   "le glacier bleu"
  ],
  "monde": 3
 },
 {
  "nom": "Macaroi",
  "element": "Glace",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 246,
  "evolue_de": "Macarino",
  "stats": {
   "pv": 118,
   "attaque": 169,
   "defense": 98,
   "vitesse": 196
  },
  "apparence": "macareux à la grande huppe dorée et au gros bec rouge et jaune",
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
    "Pluie de petits poissons"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "le lac gelé des aurores et le glacier bleu (bords de l'eau et falaises de glace)",
  "zones": [
   "le lac gelé des aurores",
   "le glacier bleu"
  ],
  "monde": 3
 },
 {
  "nom": "Loutrelin",
  "element": "Eau",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 247,
  "evolue_en": "Loutremor",
  "niveau_evolution": 36,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "petite loutre de mer brune à la tête crème, qui tient un coquillage",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Caillou sur le ventre"
   ]
  ],
  "habitat": "le lac gelé des aurores (eaux calmes et algues)",
  "zones": [
   "le lac gelé des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Loutremor",
  "element": "Eau",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 247,
  "evolue_en": "Loutrégal",
  "niveau_evolution": 46,
  "evolue_de": "Loutrelin",
  "stats": {
   "pv": 147,
   "attaque": 141,
   "defense": 147,
   "vitesse": 147
  },
  "apparence": "loutre de mer à la tête crème, enroulée dans une algue",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Caillou sur le ventre"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "le lac gelé des aurores (eaux calmes et algues)",
  "zones": [
   "le lac gelé des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Loutrégal",
  "element": "Eau",
  "style": "équilibré",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 247,
  "evolue_de": "Loutremor",
  "stats": {
   "pv": 184,
   "attaque": 169,
   "defense": 184,
   "vitesse": 184
  },
  "apparence": "grande loutre de mer au bonnet de fourrure givré, avec son coquillage et son écharpe d'algues",
  "attaques": [
   [
    1,
    "Coup de dents"
   ],
   [
    1,
    "Jet d'eau"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Caillou sur le ventre"
   ],
   [
    24,
    "Grande vague"
   ]
  ],
  "habitat": "le lac gelé des aurores (eaux calmes et algues)",
  "zones": [
   "le lac gelé des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Pikarin",
  "element": "Pierre",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 248,
  "evolue_en": "Pikarond",
  "niveau_evolution": 40,
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "petit pika rond aux grandes oreilles rondes, avec un brin de foin",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Foin en tas"
   ]
  ],
  "habitat": "les pentes de roche et les cols (éboulis de pierres)",
  "zones": [
   "les pentes de roche",
   "les cols venteux"
  ],
  "monde": 3
 },
 {
  "nom": "Pikarond",
  "element": "Pierre",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 248,
  "evolue_de": "Pikarin",
  "stats": {
   "pv": 118,
   "attaque": 141,
   "defense": 108,
   "vitesse": 216
  },
  "apparence": "gros pika aux grandes oreilles, devant son tas de foin sec fleuri",
  "attaques": [
   [
    1,
    "Attaque éclair"
   ],
   [
    1,
    "Jet de cailloux"
   ],
   [
    6,
    "Agilité"
   ],
   [
    12,
    "Foin en tas"
   ],
   [
    24,
    "Chute de pierres"
   ]
  ],
  "habitat": "les pentes de roche et les cols (éboulis de pierres)",
  "zones": [
   "les pentes de roche",
   "les cols venteux"
  ],
  "monde": 3
 },
 {
  "nom": "Manulin",
  "element": "Glace",
  "style": "costaud",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 249,
  "evolue_en": "Manuloré",
  "niveau_evolution": 40,
  "stats": {
   "pv": 126,
   "attaque": 119,
   "defense": 112,
   "vitesse": 63
  },
  "apparence": "petit chat de Pallas gris, tout rond, au visage plat et aux petites oreilles basses",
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
    "Se blottir"
   ],
   [
    12,
    "Poils de givre"
   ]
  ],
  "habitat": "la toundra et les pentes de roche (rochers et steppe froide)",
  "zones": [
   "la toundra",
   "les pentes de roche"
  ],
  "monde": 3
 },
 {
  "nom": "Manuloré",
  "element": "Glace",
  "style": "costaud",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 249,
  "evolue_de": "Manulin",
  "stats": {
   "pv": 176,
   "attaque": 160,
   "defense": 157,
   "vitesse": 88
  },
  "apparence": "chat de Pallas à la fourrure épaisse et aux joues touffues, givrées de blanc",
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
    "Se blottir"
   ],
   [
    12,
    "Poils de givre"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la toundra et les pentes de roche (rochers et steppe froide)",
  "zones": [
   "la toundra",
   "les pentes de roche"
  ],
  "monde": 3
 },
 {
  "nom": "Vigognet",
  "element": "Terre",
  "style": "rapide",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 250,
  "evolue_en": "Vigognor",
  "niveau_evolution": 42,
  "stats": {
   "pv": 84,
   "attaque": 105,
   "defense": 77,
   "vitesse": 154
  },
  "apparence": "jeune vigogne fauve au long cou et au jabot blanc",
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
    "Course des hauts plateaux"
   ]
  ],
  "habitat": "la toundra et la vallée (hauts plateaux, herbe rase)",
  "zones": [
   "la toundra",
   "la vallée des mélèzes"
  ],
  "monde": 3
 },
 {
  "nom": "Vigognor",
  "element": "Terre",
  "style": "rapide",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 250,
  "evolue_de": "Vigognet",
  "stats": {
   "pv": 118,
   "attaque": 141,
   "defense": 108,
   "vitesse": 216
  },
  "apparence": "vigogne dorée au grand jabot blanc et à la laine fine",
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
    "Course des hauts plateaux"
   ],
   [
    24,
    "Tremblement de terre"
   ]
  ],
  "habitat": "la toundra et la vallée (hauts plateaux, herbe rase)",
  "zones": [
   "la toundra",
   "la vallée des mélèzes"
  ],
  "monde": 3
 },
 {
  "nom": "Condorin",
  "element": "Air",
  "style": "attaquant",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 251,
  "evolue_en": "Condoral",
  "niveau_evolution": 46,
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "petit condor duveteux gris au collier blanc naissant",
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
    "Prestance"
   ],
   [
    12,
    "Ailes immenses"
   ]
  ],
  "habitat": "les cols venteux et le sommet (courants d'air des hautes montagnes)",
  "zones": [
   "les cols venteux",
   "le sommet des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Condoral",
  "element": "Air",
  "style": "attaquant",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 251,
  "evolue_de": "Condorin",
  "stats": {
   "pv": 137,
   "attaque": 179,
   "defense": 118,
   "vitesse": 147
  },
  "apparence": "condor noir au collier de plumes blanc et aux grandes ailes à bandes blanches",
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
    "Prestance"
   ],
   [
    12,
    "Ailes immenses"
   ],
   [
    24,
    "Grand souffle"
   ]
  ],
  "habitat": "les cols venteux et le sommet (courants d'air des hautes montagnes)",
  "zones": [
   "les cols venteux",
   "le sommet des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Sternelin",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 252,
  "evolue_en": "Sternaurore",
  "niveau_evolution": 44,
  "stats": {
   "pv": 84,
   "attaque": 126,
   "defense": 70,
   "vitesse": 140
  },
  "apparence": "petite sterne blanche à la calotte noire et au bec rouge",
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
    "Concentration"
   ],
   [
    12,
    "Plongeon des aurores"
   ]
  ],
  "habitat": "le lac gelé des aurores et le sommet (rives et ciel dégagé)",
  "zones": [
   "le lac gelé des aurores",
   "le sommet des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Sternaurore",
  "element": "Électrique",
  "style": "rapide et fort",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 252,
  "evolue_de": "Sternelin",
  "stats": {
   "pv": 118,
   "attaque": 169,
   "defense": 98,
   "vitesse": 196
  },
  "apparence": "sterne aux longues plumes de queue et aux bouts d'ailes verts comme une aurore",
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
    "Concentration"
   ],
   [
    12,
    "Plongeon des aurores"
   ],
   [
    24,
    "Coup de foudre"
   ]
  ],
  "habitat": "le lac gelé des aurores et le sommet (rives et ciel dégagé)",
  "zones": [
   "le lac gelé des aurores",
   "le sommet des aurores"
  ],
  "monde": 3
 },
 {
  "nom": "Martrelin",
  "element": "Plante",
  "style": "attaquant",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 253,
  "evolue_en": "Martrelor",
  "niveau_evolution": 38,
  "stats": {
   "pv": 98,
   "attaque": 133,
   "defense": 84,
   "vitesse": 105
  },
  "apparence": "petite martre brune au bavoir jaune et aux oreilles rondes",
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
    "Agilité"
   ],
   [
    12,
    "Saut de sapin en sapin"
   ]
  ],
  "habitat": "la vallée des mélèzes (forêt de conifères)",
  "zones": [
   "la vallée des mélèzes"
  ],
  "monde": 3
 },
 {
  "nom": "Martrelor",
  "element": "Plante",
  "style": "attaquant",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 253,
  "evolue_de": "Martrelin",
  "stats": {
   "pv": 137,
   "attaque": 179,
   "defense": 118,
   "vitesse": 147
  },
  "apparence": "martre à la queue en panache, au bavoir doré et à la touffe d'aiguilles de mélèze",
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
    "Agilité"
   ],
   [
    12,
    "Saut de sapin en sapin"
   ],
   [
    24,
    "Tempête de pétales"
   ]
  ],
  "habitat": "la vallée des mélèzes (forêt de conifères)",
  "zones": [
   "la vallée des mélèzes"
  ],
  "monde": 3
 },
 {
  "nom": "Chevrinou",
  "element": "Glace",
  "style": "mur",
  "stade": 1,
  "rang": "forte",
  "nstades": 3,
  "famille": 254,
  "evolue_en": "Chevrimont",
  "niveau_evolution": 38,
  "stats": {
   "pv": 112,
   "attaque": 98,
   "defense": 154,
   "vitesse": 56
  },
  "apparence": "petit chevreau blanc à barbichette et aux petites cornes noires",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Sabots sur la roche gelée"
   ]
  ],
  "habitat": "le glacier bleu et les pentes de roche (falaises et corniches)",
  "zones": [
   "le glacier bleu",
   "les pentes de roche"
  ],
  "monde": 3
 },
 {
  "nom": "Chevrimont",
  "element": "Glace",
  "style": "mur",
  "stade": 2,
  "rang": "forte",
  "nstades": 3,
  "famille": 254,
  "evolue_en": "Chevrigel",
  "niveau_evolution": 48,
  "evolue_de": "Chevrinou",
  "stats": {
   "pv": 157,
   "attaque": 132,
   "defense": 216,
   "vitesse": 78
  },
  "apparence": "chèvre des neiges à longue fourrure blanche, à barbe et à culottes touffues",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Sabots sur la roche gelée"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "le glacier bleu et les pentes de roche (falaises et corniches)",
  "zones": [
   "le glacier bleu",
   "les pentes de roche"
  ],
  "monde": 3
 },
 {
  "nom": "Chevrigel",
  "element": "Glace",
  "style": "mur",
  "stade": 3,
  "rang": "forte",
  "nstades": 3,
  "famille": 254,
  "evolue_de": "Chevrimont",
  "stats": {
   "pv": 196,
   "attaque": 158,
   "defense": 270,
   "vitesse": 98
  },
  "apparence": "grande chèvre des neiges à la crinière givrée et aux cornes noires lisses",
  "attaques": [
   [
    1,
    "Bousculade"
   ],
   [
    1,
    "Brise gelée"
   ],
   [
    6,
    "Se blottir"
   ],
   [
    12,
    "Sabots sur la roche gelée"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "le glacier bleu et les pentes de roche (falaises et corniches)",
  "zones": [
   "le glacier bleu",
   "les pentes de roche"
  ],
  "monde": 3
 },
 {
  "nom": "Bruantin",
  "element": "Glace",
  "style": "équilibré",
  "stade": 1,
  "rang": "forte",
  "nstades": 2,
  "famille": 255,
  "evolue_en": "Bruantiel",
  "niveau_evolution": 38,
  "stats": {
   "pv": 105,
   "attaque": 105,
   "defense": 105,
   "vitesse": 105
  },
  "apparence": "petit bruant des neiges blanc et brun, tout rond",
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
    "Prestance"
   ],
   [
    12,
    "Envol de flocons"
   ]
  ],
  "habitat": "la toundra et la vallée (landes enneigées)",
  "zones": [
   "la toundra",
   "la vallée des mélèzes"
  ],
  "monde": 3
 },
 {
  "nom": "Bruantiel",
  "element": "Glace",
  "style": "équilibré",
  "stade": 2,
  "rang": "forte",
  "nstades": 2,
  "famille": 255,
  "evolue_de": "Bruantin",
  "stats": {
   "pv": 147,
   "attaque": 141,
   "defense": 147,
   "vitesse": 147
  },
  "apparence": "bruant des neiges blanc aux ailes noires et à la calotte dorée",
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
    "Prestance"
   ],
   [
    12,
    "Envol de flocons"
   ],
   [
    24,
    "Tempête de neige"
   ]
  ],
  "habitat": "la toundra et la vallée (landes enneigées)",
  "zones": [
   "la toundra",
   "la vallée des mélèzes"
  ],
  "monde": 3
 }
];
// ajoute (une seule fois) les attaques et les créatures du monde 3 : renvoie le nombre de créatures ajoutées (0 si c'était déjà fait)
function ajouterCreaturesMonde3() {
  if (ajouterCreaturesMonde3.fait) return 0;
  ajouterCreaturesMonde3.fait = true;
  for (const k in ATTAQUES_MONDE3) if (!ATTAQUES[k]) ATTAQUES[k] = ATTAQUES_MONDE3[k];
  let n = 0;
  for (const c of CREATURES_MONDE3) if (!CREATURES_PAR_NOM[c.nom]) { CREATURES.push(c); CREATURES_PAR_NOM[c.nom] = c; n++; }
  return n;
}
