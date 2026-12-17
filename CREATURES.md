# Les créatures : 90 familles, 180 créatures (les 90 familles d'origine)

**Mise à jour (Codeur 255, 15/12) : le jeu compte maintenant 227 familles et 577 créatures (2, 3 ou 4 stades, rangs faible / normale / forte / majestueux / colossal, valeur interne « supergiga ») : 14 Majestueux inventés, 20 familles végétales, le Colossal (robot géant unique) ; les 6 anciennes familles « majestueuses » sont redevenues fortes. Voir le § 0 de CREATURES-200.md. Avant : (Codeur 247) 200 familles et 493 créatures (2, 3 ou 4 stades, rangs faible / normale / forte / majestueux). Tout est décrit dans CREATURES-200.md ; ce fichier-ci décrit les 90 familles d'origine, dont les deux premiers stades n'ont pas changé. Les nouveaux champs de `creatures.js` (stade, nstades, famille, rang, habitat, zones, nocturne) sont expliqués en tête de ce fichier de données.**

10 familles par élément (voir ELEMENTS.md). Chaque petite créature **évolue au niveau 16** en une grande.
Ce sont toutes de **vrais animaux**, avec les couleurs de leur élément : rien qui fait peur, rien de magique.
En 3D, chacune est faite de formes simples (boules, cônes, cylindres). Les attaques sont dans ATTAQUES.md, les données dans `creatures.js`.

## Les styles (statistiques au niveau 1 : PV / Attaque / Défense / Vitesse, total 300 ; ×1,4 après l'évolution)

| Style | PV | Att | Déf | Vit |
|---|---|---|---|---|
| attaquant | 70 | 95 | 60 | 75 |
| équilibré | 75 | 75 | 75 | 75 |
| mur | 80 | 70 | 110 | 40 |
| costaud | 90 | 85 | 80 | 45 |
| rapide | 60 | 75 | 55 | 110 |
| rapide et fort | 60 | 90 | 50 | 100 |
| lent et dur | 75 | 85 | 100 | 40 |
| endurant | 110 | 65 | 80 | 45 |

## Départ du joueur

Le joueur choisit entre **Tisonnet** (Feu), **Ondrel** (Eau) et **Pousselin** (Plante) : Feu bat Plante, Plante bat Eau, Eau bat Feu.

## Feu

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Tisonnet** → **Brasidor** | attaquant | petit renard roux à queue rouge vif → grand renard à crinière couleur de braise | Queue brûlante |
| **Cendrillot** → **Volcanours** | costaud | ourson au pelage gris cendre → grand ours au pelage cendre et braise | Patte de braise |
| **Flamichon** → **Ardéon** | rapide | petit lézard rouge → grand varan au dos rougeoyant | Course ardente |
| **Braisille** → **Fournacle** | mur | petit crabe rouge → crabe géant à carapace brûlante | Pince chauffée |
| **Bouillote** → **Magmastre** | lent et dur | escargot à coquille couleur de lave → escargot géant à coquille de roche volcanique | Bave bouillante |
| **Lumignon** → **Phalénor** | rapide et fort | chenille orange → grand papillon de nuit aux ailes orange | Poudre chaude |
| **Fumichat** → **Chafournaise** | équilibré | chaton roux → panthère aux taches couleur braise | Griffes chaudes |
| **Crépitin** → **Crépitaure** | rapide et fort | petit grillon rouge → grand criquet rouge | Bond crépitant |
| **Pétardou** → **Détonaure** | attaquant | marcassin au poil roux → sanglier aux défenses rouges | Charge brûlante |
| **Soufrelin** → **Soufrarque** | endurant | crapaud jaune → gros crapaud des volcans | Bulle de soufre |

## Eau

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Ondrel** → **Marébrame** | équilibré | têtard bleu aux grands yeux → grand poisson aux nageoires en voiles | Coup de nageoire |
| **Gouttelune** → **Lagonelle** | rapide | petite méduse bleue → grande méduse bleu clair | Danse des vagues |
| **Clapotin** → **Clapotarde** | endurant | grenouille toute ronde → gros crapaud des marais | Plat ventre |
| **Coquillou** → **Nacrabe** | mur | bernard-l'ermite dans un coquillage → crabe géant à carapace de nacre | Pince d'écume |
| **Loutrin** → **Loutrabeau** | rapide et fort | bébé loutre → grande loutre de rivière | Plongeon |
| **Bulleau** → **Bullocéan** | costaud | petit poisson-globe → baleine ronde qui souffle de l'eau | Jet du dos |
| **Ruisselot** → **Cascador** | attaquant | petite anguille de ruisseau → grande anguille de cascade | Coup de courant |
| **Perlin** → **Perlanthe** | équilibré | bébé hippocampe → grand hippocampe | Tourbillon d'eau |
| **Castorin** → **Barrageur** | mur | bébé castor → grand castor bâtisseur | Coup de queue plate |
| **Embrunet** → **Tempêtrel** | rapide | petit poisson volant → grand poisson volant | Saut des embruns |

## Plante

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Pousselin** → **Sylvarbre** | endurant | faon tacheté de vert → cerf aux bois couverts de feuilles | Coup de bois |
| **Moussinet** → **Moussarde** | mur | petit paresseux couvert de mousse → grand paresseux au pelage de mousse | Câlin de mousse |
| **Lierrot** → **Lianéléon** | rapide et fort | petit caméléon vert → grand caméléon couvert de lierre | Langue collante |
| **Glandinet** → **Chênecorne** | costaud | bébé élan → élan aux bois en branches de chêne | Pluie de glands |
| **Pétalia** → **Florinelle** | rapide | colibri vert et rose → grand oiseau aux plumes de fleurs | Coup de bec fleuri |
| **Ronciel** → **Ronchardon** | attaquant | petit koala aux oreilles vertes → grand koala | Coup d'eucalyptus |
| **Trèflet** → **Trèflune** | équilibré | lapin aux oreilles vertes → grand lièvre des prés | Bond du pré |
| **Cactinet** → **Saguaron** | lent et dur | bébé tortue du désert → grande tortue du désert au dos piquant | Dos piquant |
| **Nénuphin** → **Lotusaure** | équilibré | grenouille sur un nénuphar → tortue d'étang au dos couvert de lotus | Feuille glissante |
| **Pollinou** → **Pollendor** | rapide | petite abeille → grande abeille dorée | Nuage de pollen |

## Pierre

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Galetou** → **Rochenard** | mur | bébé tortue à carapace grise → tortue géante à carapace de rocher | Carapace roulante |
| **Quartzou** → **Quartzéon** | attaquant | petit hérisson gris → grand hérisson aux piquants brillants | Piquants de pierre |
| **Graviot** → **Éboulor** | costaud | petit wombat gris → grand wombat des rochers | Roulade |
| **Silexin** → **Silexorne** | rapide et fort | petit iguane gris → grand iguane à crête pointue | Coup de crête |
| **Ardoison** → **Ardoisaure** | lent et dur | bébé tatou → tatou géant | Boule de pierre |
| **Fossilou** → **Fossaure** | endurant | petit nautile → grand nautile à coquille de pierre | Coquille dure |
| **Grenatin** → **Grenarque** | rapide | petit martin-pêcheur rouge → grand oiseau aux plumes rouge grenat | Piqué |
| **Marmottin** → **Marmoroc** | lent et dur | bébé marmotte → grande marmotte des rochers | Sifflet des rochers |
| **Marbrette** → **Marbrelion** | équilibré | lionceau couleur marbre → lion au pelage blanc et gris | Saut de falaise |
| **Basaltin** → **Basaltor** | attaquant | chevreau gris foncé → bouquetin aux grandes cornes | Coup de cornes |

## Terre

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Mottinet** → **Glaisor** | costaud | bébé taupe → grande taupe aux griffes en pelle | Coup de pelle |
| **Suricou** → **Suricarde** | endurant | bébé suricate → grand suricate | Terrier surprise |
| **Lapiterre** → **Garenneux** | rapide | lapin couleur terre → lièvre des dunes | Coup de pattes arrière |
| **Sabloux** → **Dunastre** | rapide et fort | petit fennec → grand fennec des dunes | Jet de sable |
| **Argilou** → **Pangolor** | mur | bébé pangolin → grand pangolin à écailles couleur terre | Écailles serrées |
| **Creusot** → **Creusaure** | attaquant | bébé blaireau → grand blaireau | Coup de griffes |
| **Boueton** → **Bourbouffle** | équilibré | petit cochon → hippopotame | Bain de boue |
| **Fourmigal** → **Fourmarque** | lent et dur | fourmi brune → grande fourmi cuirassée | Mâchoires |
| **Steppon** → **Bisonnaire** | équilibré | veau des steppes → grand bison | Galop |
| **Séismot** → **Séismaure** | costaud | bébé éléphant → grand éléphant | Coup de patte au sol |

## Air

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Brisette** → **Ventarel** | rapide | petit oiseau en duvet → grand faucon | Piqué du faucon |
| **Nuageon** → **Cumulor** | endurant | agneau à laine blanche → grand bélier des montagnes | Laine douce |
| **Zéphyrin** → **Zéphyrion** | rapide et fort | petit martinet → grand martinet | Vol rasant |
| **Tourbillot** → **Tornadaure** | attaquant | petit gibbon → grand gibbon | Balancier |
| **Voletin** → **Planarque** | rapide | écureuil volant → grand écureuil planeur | Vol plané |
| **Siffloton** → **Sifflaigle** | équilibré | oisillon siffleur → grand aigle | Cri strident |
| **Libellair** → **Libellastre** | rapide | petite libellule → grande libellule aux ailes transparentes | Battement rapide |
| **Mouettin** → **Albatroce** | costaud | petite mouette → albatros géant | Grandes ailes |
| **Cigognot** → **Cigognelle** | mur | bébé cigogne → grande cigogne | Coup de long bec |
| **Chouettin** → **Mistraldor** | endurant | petite chouette → grande chouette | Vol silencieux |

## Électrique

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Étincelou** → **Orajor** | rapide et fort | louveteau gris-jaune → loup au poil hérissé | Poil électrique |
| **Voltinet** → **Voltaure** | attaquant | chevreau jaune → bouc aux cornes jaunes | Coup de cornes chargé |
| **Ampérin** → **Ampéron** | équilibré | petite anguille électrique → grande anguille électrique | Décharge d'anguille |
| **Voltilume** → **Lumifoudre** | rapide | petite luciole → grande luciole jaune | Clignotement |
| **Statinou** → **Statobélier** | endurant | agneau à laine jaune → bélier à laine jaune | Laine qui picote |
| **Grésillon** → **Grésilarque** | costaud | petit porc-épic jaune → grand porc-épic | Piquants qui grésillent |
| **Tonnerin** → **Tonnaure** | lent et dur | bébé tortue à carapace jaune → grande tortue des orages | Grondement |
| **Éclairot** → **Éclairion** | rapide et fort | bébé guépard → guépard | Sprint |
| **Dynamou** → **Dynamastre** | mur | petit scarabée doré → grand scarabée à carapace brillante | Carapace chargée |
| **Zigzou** → **Zigzaguar** | attaquant | furet jaune → grand furet | Zigzag |

## Métal

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Boulonnet** → **Enclumor** | lent et dur | bébé rhinocéros gris → rhinocéros à corne d'acier | Corne d'acier |
| **Lucanin** → **Lucanor** | mur | petit lucane → grand lucane à mâchoires brillantes | Grandes mâchoires |
| **Ferrolin** → **Ferroloup** | attaquant | louveteau gris acier → loup au pelage gris acier | Crocs d'acier |
| **Cuivrot** → **Cuivrelynx** | rapide | petit lynx couleur cuivre → lynx au pelage cuivré | Bond du lynx |
| **Lamelot** → **Lamentis** | rapide et fort | petite mante argentée → grande mante argentée | Bras rapides |
| **Aimantin** → **Aimantaure** | équilibré | chiot gris acier → grand chien gris acier | Coup de museau |
| **Clochin** → **Carillor** | endurant | petit oiseau-cloche → grand oiseau-cloche | Cri de cloche |
| **Étainot** → **Étainard** | costaud | bébé gorille gris → grand gorille gris argent | Coup de poing |
| **Chromel** → **Chromaure** | attaquant | petit lézard brillant → grand varan gris brillant | Écailles dures |
| **Picoron** → **Foreuseur** | mur | petit pic → grand pic au bec gris acier | Coups de bec |

## Glace

| Petite → grande | Style | À quoi elle ressemble | Attaque à elle |
|---|---|---|---|
| **Givrou** → **Frimastre** | équilibré | petit phoque blanc → grand phoque aux moustaches givrées | Glissade |
| **Flocounet** → **Flocastre** | rapide | petit papillon blanc → grand papillon blanc des neiges | Ailes de givre |
| **Glaçonnet** → **Banquisard** | endurant | bébé manchot tout rond → grand manchot | Glissade sur le ventre |
| **Musquet** → **Musquaure** | attaquant | bébé bœuf musqué → grand bœuf musqué | Coup de front |
| **Morsinet** → **Morsaure** | costaud | bébé morse → grand morse aux défenses blanches | Coup de défenses |
| **Neigeron** → **Neigarque** | rapide et fort | renardeau arctique → grand renard blanc | Saut dans la neige |
| **Stalactin** → **Stalactor** | lent et dur | petit crabe des glaces → grand crabe des mers froides | Pinces gelées |
| **Hermelin** → **Hermelune** | rapide | petite hermine blanche → grande hermine blanche | Course dans la neige |
| **Polarin** → **Polarours** | endurant | ourson polaire → ours polaire | Grosse patte froide |
| **Cristigel** → **Aurorelle** | mur | petite raie des mers polaires → grande raie des mers polaires | Vague froide |

