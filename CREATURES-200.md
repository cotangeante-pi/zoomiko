# Les 200 familles de créatures (conception du Codeur 246)

**Mise à jour (Codeur 247) : le total de départ d'un Majestueux est 650 (et non 450) ; les tableaux 1.2 et 1.3 sont à jour. Les 6 anciennes familles majestueuses gardent 300 / 420 et un 3e stade à 750 pour l'instant. La constante est DEP dans scratchpad du Codeur 247 (gen.py) ; les stats sont écrites en dur dans creatures.js.**

Document de **conception seulement** : aucun code n'a été modifié. Il ne remplace pas CREATURES.md (les 90 familles actuelles restent décrites là-bas) ; il le complète : 200 familles, de 2 à 4 stades, de la plus faible à la « Majestueuse ». Les 8 rares à deux éléments (RARES.md) restent en plus, inchangées.
Règles qui ne changent pas : **vrais animaux** à chaque stade, couleurs de l'élément, rien de magique, rien d'effrayant, aucun nom ni dessin venu d'un autre jeu. Tous les noms sont inventés, uniques dans le jeu (vérifiés par programme contre `creatures.js`, sans tenir compte des accents) et prononçables par un enfant.

## 0. MISE À JOUR du 15/12 soir (Codeur 255) : décisions du propriétaire

Ce paragraphe **remplace** tout ce que dit le reste du document sur les Majestueux (sections 1.5, 2, 3, 4, 5, 6 : lire « 8 nouvelles familles Majestueuses réelles » comme « supprimées »).

- **Les 8 Majestueux réels (tigre, baleine bleue, requin-baleine, crocodile marin, puma, condor, girafe, orque) sont retirés du jeu** : familles n° 91, 103, 104, 116, 129, 153, 165, 189 (25 créatures, 8 attaques) ; les lignes correspondantes ont disparu des tableaux. Les numéros ne sont pas réutilisés. Les modèles 3D déjà faits pour eux (modeles-feu.js pour le tigre, par exemple) restent dans les fichiers de modèles, simplement jamais appelés.
- **Les 6 anciennes Majestueuses (Steppon, Séismot, Siffloton, Boulonnet, Étainot, Polarin : bison, éléphant, aigle royal, rhinocéros, gorille, ours polaire) sont devenues des familles « fortes »** : 360 / 504 / 630 aux trois stades, plus de règles Majestueux (ni Prestance, ni Charge majestueuse, ni expérience ×1,5, ni capture plus dure), évolution du 2e stade au 3e au niveau 32, mêmes noms, mêmes missions.
- **14 Majestueux INVENTÉS** (n° 201 à 214), 1er stade à 650, 3 ou 4 stades (7 de chaque), évolutions 18 et 36 (3 stades) ou 18, 34 et 46 (4 stades). Règles de la section 1.5 inchangées (1 rencontre sur 150, bon moment, petit ou jeune seulement, capture deux fois plus dure, Prestance + Charge majestueuse au dernier stade). Nom du dernier stade = nom donné par le propriétaire, sauf **Nuageon** (déjà pris par l'agneau de la famille Nuageon → Cumulor) : le Majestueux s'appelle **Nimbulon**.

| N° | Élément | Stades | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|---|
| 201 | Feu | **Braisonnet** → **Solfauve** → **Doralion** → **Solgriffe** | 4 | majestueux | attaquant | petit félin orange à la crinière de braises toute neuve → jeune félin orange, crinière de braises qui grandit, rayures en flammes → grand félin orange et or, crinière de braises, rayures en flammes → Solgriffe, grand félin orange et or, crinière de braises, rayures en flammes, calme et fier | 18, 34, 46 | la terre volcanique (rochers tièdes au soleil), très rare | **Griffes dorées** |
| 202 | Feu | **Lavelet** → **Magmabuffle** → **Magmacorne** | 3 | majestueux | costaud | petit herbivore à six pattes, dos de roche tiède → herbivore à six pattes, dos de roche volcanique fendillé de lueurs douces → Magmacorne, gros herbivore à six pattes, dos de roche volcanique fendillé de lueurs orange | 18 et 36 | la terre volcanique (pentes tièdes), très rare | **Dos de lave** |
| 203 | Eau | **Voilinet** → **Azuronde** → **Houlazur** → **Voilazur** | 4 | majestueux | endurant | petit nageur bleu nuit aux petites nageoires en voile → jeune nageur bleu nuit aux nageoires en voile, taches qui brillent → grand nageur bleu nuit aux grandes nageoires-voiles, taches lumineuses → Voilazur, géant des mers bleu nuit, deux immenses nageoires-voiles, taches lumineuses | 18, 34, 46 | au large de la plage (belle saison), très rare | **Grande voile** |
| 204 | Eau | **Fontinou** → **Rubanelle** → **Cascadelle** | 3 | majestueux | rapide | petit nageur entre loutre et hippocampe, queue en éventail → nageur souple entre loutre et hippocampe, crête ondulée → Cascadelle, long nageur entre loutre et hippocampe, crête ondulée, queue en éventail | 18 et 36 | l'étang et la rivière (cascades calmes), très rare | **Queue en éventail** |
| 205 | Plante | **Mousselin** → **Mousseron** → **Mousseron-Roi** | 3 | majestueux | mur | petite tortue-cerf à carapace de mousse, petits bois ronds → tortue-cerf à carapace de mousse et de lianes, bois ronds → Mousseron-Roi, énorme tortue-cerf, carapace de mousse et de lianes, bois ronds | 18 et 36 | la forêt (clairières humides), très rare | **Carapace de mousse** |
| 206 | Pierre | **Granillon** → **Quartzillon** → **Quartzaurin** → **Granitaure** | 4 | majestueux | costaud | petit bœuf de granit, sabots de pierre → jeune bœuf de granit, début de cristal aux épaules → bœuf massif, épaules de cristal, cornes en spirale qui se forment → Granitaure, bœuf massif, épaules de cristal, sabots de pierre, cornes en spirale de quartz | 18, 34, 46 | les rochers et la montagne (hauts pâturages), très rare | **Cornes de quartz** |
| 207 | Terre | **Sablinou** → **Dunelle** → **Dunarque** | 3 | majestueux | rapide et fort | petit fouisseur couleur sable aux grandes oreilles → fouisseur aux oreilles géantes, motifs de dunes sur le dos → Dunarque, grand fouisseur aux oreilles géantes, queue en pelle, couleur sable, motifs de dunes | 18 et 36 | les dunes (au coucher du soleil), très rare | **Queue en pelle** |
| 208 | Terre | **Taupelet** → **Taupelarge** → **Taupegéant** | 3 | majestueux | costaud | petite taupe large aux quatre petites pelles → taupe large à quatre bras-pelles, collerette ocre qui pousse → Taupegéant, large fouisseur à quatre bras-pelles, collerette de plaques ocre | 18 et 36 | les champs de terre (labours profonds), très rare | **Quatre pelles** |
| 209 | Air | **Brisinou** → **Brisaile** → **Rubanvol** → **Ventaile** | 4 | majestueux | rapide | petit oiseau argent et bleu ciel à quatre petites ailes → jeune oiseau à quatre ailes argent et bleu ciel → grand oiseau à quatre ailes, queue en rubans qui s'allonge → Ventaile, oiseau immense à quatre ailes argent et bleu ciel, queue en rubans | 18, 34, 46 | les falaises du vent (par vent fort), très rare | **Rubans de vent** |
| 210 | Air | **Duvetin** → **Nuagelet** → **Nimbulon** | 3 | majestueux | endurant | petit mammifère volant tout rond et duveteux → mammifère volant rond et duveteux, larges membranes blanches → Nimbulon, mammifère volant rond et duveteux, larges membranes blanches | 18 et 36 | les falaises du vent (ciel calme), très rare | **Plané duveteux** |
| 211 | Électrique | **Zigzinou** → **Zigzagelle** → **Éclairgalop** → **Fulgalop** | 4 | majestueux | rapide | petit poulain-gazelle jaune aux pattes fines → jeune cheval-gazelle, crinière en zigzag jaune → cheval-gazelle aux pattes fines, crinière en zigzag, petites cornes en éclair → Fulgalop, cheval-gazelle aux pattes fines, crinière en zigzag jaune vif, cornes en éclair | 18, 34, 46 | les hauts plateaux (avant l'orage), très rare | **Galop d'éclair** |
| 212 | Métal | **Écaillot** → **Chromaille** → **Aciérion** → **Chromérion** | 4 | majestueux | mur | petit griffon-pangolin aux écailles qui brillent, tête d'oiseau → jeune griffon-pangolin, écailles d'acier, ailes courtes → griffon-pangolin aux écailles d'acier brillantes, ailes courtes blindées → Chromérion, griffon-pangolin, écailles d'acier brillantes, tête d'oiseau, ailes courtes blindées | 18, 34, 46 | la vieille mine (galeries claires), très rare | **Écailles d'acier** |
| 213 | Glace | **Givrinou** → **Givrelune** → **Argentlune** → **Givralune** | 4 | majestueux | équilibré | petit renard blanc bleuté à une queue → jeune renard blanc à deux queues, cristaux de givre → renard blanc à trois queues qui poussent, fourrure bleutée → Givralune, grand renard blanc à trois queues, cristaux de givre, fourrure bleutée | 18, 34, 46 | la neige (nuits claires), très rare | **Trois queues givrées** |
| 214 | Glace | **Banquillon** → **Banquimorse** → **Banquisor** | 3 | majestueux | costaud | petit morse-mammouth tout laineux, petites défenses → morse-mammouth laineux aux défenses de glace → Banquisor, morse-mammouth géant, défenses de glace, pelage blanc laineux | 18 et 36 | la neige (bord de la banquise du lac), très rare | **Défenses de glace** |

- **20 familles VÉGÉTALES** (n° 215 à 234), mignonnes et drôles (les plantes carnivores claquent « pour rire », jamais menaçantes) : 8 faibles, 9 normales, 3 fortes ; 2 à 4 stades.

| N° | Élément | Stades | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|---|
| 215 | Plante | **Glandou** → **Chênillon** → **Chêneron** → **Chênarque** | 4 | forte | costaud | petit gland coiffé de son chapeau, avec deux petits pieds → jeune chêne qui marche, trois feuilles sur la tête → chêne trapu aux branches fournies, glands qui se balancent → grand chêne bonhomme aux branches fournies, qui abrite des glands comme des billes | 16, 32, 42 | la forêt (sous les grands arbres) | **Salve de glands** |
| 216 | Plante | **Salicot** → **Saulinelle** → **Saulerêveur** | 3 | normale | endurant | petite pousse de saule aux feuilles fines → jeune saule aux branches souples qui pendent → saule rêveur, longues branches souples comme une chevelure | 16 et 32 | l'étang et la rivière (au bord de l'eau) | **Fouet de branches** |
| 217 | Plante | **Pissenou** → **Duvelion** → **Pissenlion** | 3 | faible | rapide | petite fleur jaune ronde comme un soleil → pissenlit à boule de duvet blanc, qui sautille → pissenlit à grande crinière de duvet, ses graines dansent au vent | 16 et 32 | le pré (herbes hautes) | **Souffle de graines** |
| 218 | Plante | **Tournesillon** → **Tournesolet** → **Tournesoleil** | 3 | normale | équilibré | petit tournesol qui suit la lumière → tournesol à grands pétales, bonne mine → grand tournesol tout doré, tête pleine de graines | 16 et 32 | les champs de terre (lisières au soleil) | **Rayon de pétales** |
| 219 | Plante | **Dionillon** → **Dionégoinfre** | 2 | normale | attaquant | petite dionée aux deux feuilles-bouches qui font coucou → dionée ronde aux grandes feuilles-bouches qui claquent en rigolant | 16 | la forêt (sol humide) | **Claquement rigolo** |
| 220 | Plante | **Népinou** → **Népenette** → **Népenbedon** | 3 | normale | endurant | petit népenthès, une jolie urne verte sur des lianes → népenthès aux urnes rayées de rouge, qui gargouillent → gros népenthès au gros bedon-urne plein de nectar sucré | 16 et 32 | la forêt (lianes et sous-bois humide) | **Gorgée sucrée** |
| 221 | Eau | **Nénuplouf** → **Nénuflotte** → **Nénufloral** | 3 | faible | endurant | petit nénuphar vert qui flotte, une petite fleur sur la tête → nénuphar aux larges feuilles rondes, fleur rose → grand nénuphar aux feuilles-radeaux, grande fleur rose | 16 et 32 | l'étang (surface calme) | **Plouf de feuille** |
| 222 | Eau | **Lotinou** → **Lotinelle** → **Lotuspétale** | 3 | normale | équilibré | petit bourgeon de lotus rose qui flotte → lotus aux pétales roses qui s'ouvrent → grand lotus rose et blanc aux pétales en couronne | 16 et 32 | l'étang (eaux calmes) | **Pétale flottant** |
| 223 | Terre | **Cactinou** → **Cactipique** → **Cactogrand** | 3 | normale | mur | petit cactus rond avec une fleur rose sur la tête → cactus à deux bras ronds, piquants doux → grand cactus à plusieurs bras, fleurs roses, piquants en brosse | 16 et 32 | les dunes (au soleil) | **Pelote piquante** |
| 224 | Terre | **Patatin** → **Patatosse** | 2 | normale | costaud | petite pomme de terre à pousses, deux yeux rieurs → grosse pomme de terre rustique à fleurs blanches, toute fière | 16 | les champs de terre (labours) | **Lancer de patate** |
| 225 | Terre | **Datillon** → **Palmillon** → **Palmidor** | 3 | forte | endurant | petit palmier-nain, deux palmes et une datte → palmier à palmes souples, grappes de dattes → grand palmier à palmes en éventail, grappes de dattes dorées | 16 et 32 | les dunes (oasis) | **Chute de datte** |
| 226 | Glace | **Sapinou** → **Sapinelle** → **Sapigivre** | 3 | forte | costaud | petit sapin vert tout rond, neige sur la tête → sapin aux branches étagées, un peu de neige → grand sapin touffu, branches chargées de givre | 16 et 32 | la neige (lisière des sapins) | **Aiguilles givrées** |
| 227 | Glace | **Édelinou** → **Édelblanche** | 2 | faible | rapide | petite fleur des neiges blanche, tout duveteuse → edelweiss blanche en étoile, pétales de velours | 16 | la neige (rochers de montagne) | **Étoile des neiges** |
| 228 | Feu | **Pimentin** → **Pimenteau** → **Pimentardent** | 3 | normale | attaquant | petit piment rouge luisant, joues rondes → piment rouge à queue verte, qui souffle de la chaleur → gros piment rouge vif, petite couronne verte | 16 et 32 | la terre volcanique (sol chaud et sec) | **Pointe de piment** |
| 229 | Feu | **Coquelinou** → **Coquelirouge** | 2 | faible | rapide | petit bouton de coquelicot rouge → coquelicot rouge vif aux pétales de papier | 16 | le pré et la terre volcanique (bords des chemins) | **Pétale de braise** |
| 230 | Air | **Aigrettin** → **Aigrevol** → **Aigrenuage** | 3 | faible | rapide | petite graine de pissenlit avec son parachute → graine à parachute en étoile, qui flotte → graine géante à parachute en nuage, portée par le vent | 16 et 32 | les falaises du vent (près des herbes) | **Parachute** |
| 231 | Air | **Samarelle** → **Samarotor** | 2 | faible | rapide | petite samare d'érable à une aile, qui tournoie → samare d'érable à deux ailes, qui tourne comme une hélice | 16 | les falaises du vent et la forêt (sous les érables) | **Hélice d'érable** |
| 232 | Électrique | **Chardinou** → **Chardélec** → **Chardonvolt** | 3 | faible | rapide et fort | petit chardon rond à fleur violette → chardon à fleur violette qui crépite → grand chardon violet aux pointes qui étincellent | 16 et 32 | les hauts plateaux (herbes sèches) | **Pic violet** |
| 233 | Pierre | **Joubinou** → **Joubarette** → **Joubarocher** | 3 | normale | mur | petite joubarbe en rosette, serrée comme un bouton → joubarbe en rosette de feuilles épaisses → grande joubarbe en grosse rosette gris-vert sur un rocher | 16 et 32 | les rochers et la montagne (pierres au soleil) | **Rosette de pierre** |
| 234 | Métal | **Prêlinou** → **Prêlette** → **Prêlacier** | 3 | faible | mur | petite prêle verte rayée comme un petit tuyau → prêle à tiges articulées, reflets argentés → grande prêle aux tiges luisantes comme du métal | 16 et 32 | la vieille mine (entrée humide) | **Tige luisante** |

- **Le COLOSSAL** (n° 235), famille unique, robot géant, élément Métal, rang « supergiga » : **Rivetin** → **Engrenot** → **Titanor** → **Colossium** (4 stades, évolutions 20, 38, 50), totaux 750 / 1013 / 1275 / 1500 (style costaud). Le nom 1er stade demandé, « Boulonnet », est déjà celui du rhinocéros de métal : le robot rond s'appelle **Rivetin**. Jamais sauvage dans les tirages ordinaires. **Une seule rencontre par sauvegarde** : pour le moment, seulement APRÈS avoir battu la grande ligue, à la vieille mine, 1 apparition sur 12 une fois la condition remplie, au niveau 22 (stade 1) ; la condition, l'endroit, la chance, le stade et le niveau sont dans l'objet `COLOSSAL` en tête de sauvages.js (un seul endroit à changer). La rencontre est « consommée » (`partie.supergigaVu`) dès que le combat commence. Capture très difficile (x0,3), expérience x2 (en plus du x1,2 des 4 stades), jamais de copain en combat. 3 attaques à lui : Roulade boulonnée (niv. 6), Pinces-câlins (niv. 12), Rayon des gros yeux (au 4e stade, niv. 50), plus la grande attaque Métal au niveau 24.
- **Bilan** : 227 familles (200 − 8 + 14 + 20 + 1 ; le « 220 » de la demande ne tient pas avec 14 Majestueux à la place de 8), 577 créatures au total (avec les 8 rares), 267 attaques ; rangs : 56 faibles, 123 normales, 33 fortes, 14 Majestueux, 1 colossal.
- **Rang « colossal » (valeur interne « supergiga »)** : affiché « COLOSSAL » dans la galerie ; le tri « du plus fort au moins fort » le met en tête, puis les Majestueux. Codes d'échange : n° de créature jusqu'à 1023 et attaques jusqu'à 65535 (deuxjoueurs.js : bits 64 et 128 de l'octet « drapeaux », les anciens codes restent lisibles).

## 1. Les règles

### 1.1 Nombre de stades

Une famille a **2, 3 ou 4 stades** (1, 2 ou 3 évolutions). Le dernier stade d'une famille à 2 stades est la « grande forme » actuelle. Les 90 familles actuelles gardent leurs deux premiers stades tels quels ; 22 reçoivent un **3e stade ajouté après** leur grande forme (jamais avant, jamais entre).

### 1.2 Rangs de force au départ (décision du propriétaire)

Les familles ne partent plus toutes du même total : il y a **quatre rangs**. Le total est la somme PV + Attaque + Défense + Vitesse du **1er stade** ; la répartition entre les quatre statistiques suit le style de la famille (tableau des styles de CREATURES.md, proportions gardées, total mis à l'échelle du rang).

| Rang | Total au 1er stade | Combien | Remarque |
|---|---|---|---|
| faible | 200 | 48 | petits animaux courants, plus fréquents dans la nature |
| normale | 300 | 114 | **les 90 familles actuelles** (inchangées) + 24 nouvelles |
| forte | 360 | 24 | gros animaux : cheval, orang-outan, bison… |
| méga forte (« Majestueux ») | 650 | 14 | très rares, voir 1.5 |

### 1.3 Multiplicateurs par stade (décision du propriétaire : chaque stade de plus rend plus fort)

| Stades | 1er | 2e | 3e | 4e |
|---|---|---|---|---|
| 2 stades | ×1 | ×1,4 | | |
| 3 stades | ×1 | ×1,4 | ×1,75 | |
| 4 stades | ×1 | ×1,35 | ×1,7 | ×2,0 |

Le 2e stade d'une famille à 2 ou 3 stades est toujours ×1,4 : **les 90 familles actuelles ne bougent donc pas**, et leur 3e stade ajouté est ×1,75 comme toute famille à 3 stades. Une famille à 4 stades monte moins vite au début (×1,35) mais finit plus haut (×2,0) : c'est la récompense de l'avoir fait grandir longtemps. Les statistiques sont arrondies à l'entier.

**Totaux de statistiques (PV + Att + Déf + Vit) par rang et par stade :**

| Rang (départ) | 2 stades | 3 stades | 4 stades |
|---|---|---|---|
| faible (200) | 200 / 280 | 200 / 280 / 350 | 200 / 270 / 340 / 400 |
| normale (300) | 300 / 420 | 300 / 420 / 525 | 300 / 405 / 510 / 600 |
| forte (360) | 360 / 504 | 360 / 504 / 630 | 360 / 486 / 612 / 720 |
| méga forte (650) | 650 / 910 | 650 / 910 / 1138 | 650 / 878 / 1105 / 1300 |

Vérification de la règle du propriétaire : le **4e stade de la plus faible** famille (200 × 2,0 = **400**) est un peu en dessous du **1er stade de la meilleure** (méga forte, **450**). Chiffres gardés tels quels. Autre repère : une famille normale à 2 stades finit à 420, une faible à 4 stades à 400 (le long chemin d'une petite créature rattrape à peine une normale « courte ») ; une normale à 4 stades finit à 600 ; une méga forte à 4 stades à 900.

**Ce que ça change pour les 6 familles actuelles devenues Majestueuses** : leurs deux premiers stades sont à 300 / 420 (inchangés). Elles ne peuvent pas partir à 450, donc leur 3e stade est fixé à **750** (au lieu de 525), ce qui les met au niveau d'une méga forte à 3 stades (450 / 630 / 788) : c'est le seul cas particulier du document.

### 1.4 Niveaux d'évolution (+ contrepartie : plus de stades, évolution plus tardive, plus longue à faire grandir)

| Stades | Famille normale (faible, normale, forte) | Majestueux |
|---|---|---|
| 2 stades | niveau 16 | (aucun, toujours 3 ou 4 stades) |
| 3 stades | 16 et 32 | 18 et 36 |
| 4 stades | 16, 32 et 42 | 18, 34 et 46 |

Pourquoi : le 2e stade arrive toujours au niveau 16 pour que le début reste comme aujourd'hui ; le 3e stade à 32 (vers la moitié de la partie, la grande attaque de l'élément est apprise à 24) ; le 4e à 42, vraiment tard, car il est le plus fort (×2,0). Le niveau maximum observé dans le code est 60 pour les sauvages ; **à vérifier** que le niveau maximum d'une créature du joueur permet 46 (sinon : 4 stades à 16, 30 et 40).

Autres contreparties (à régler par les Codeurs, valeurs proposées) : l'expérience nécessaire pour monter d'un niveau est multipliée par **1** (2 stades), **1,1** (3 stades), **1,2** (4 stades), ×1,5 de plus pour un Majestueux ; chaque créature apprend sa grande attaque à 24 comme aujourd'hui ; un stade évolué ne s'attrape pas à l'état sauvage sauf indication (voir 1.5 et plan en 4).

### 1.5 Les « Majestueux » (méga fortes) : 14 familles

**Nom de la catégorie : « Majestueux »** (une famille Majestueuse, une créature majestueuse ; une petite étoile ou une couronne de feuilles sur sa fiche). Ce sont de grands animaux impressionnants mais calmes : aucun n'est méchant.

- **Force** : rang « méga forte » = 650 au 1er stade (voir 1.3 ; décision du propriétaire : un peu au-dessus du 4e stade d'une famille normale, 600), toujours 3 ou 4 stades, donc l'adulte vaut 1138 (3 stades) ou 1300 (4 stades) : environ le double d'une famille normale à 2 stades.
- **Où et comment on les rencontre (rien de magique)** : seulement dans leur vrai milieu (précisé dans chaque ligne), **1 rencontre sur 150** environ dans cette zone (au lieu d'1 sur 60 pour les rares à deux éléments), à un moment précis du jour, de la saison ou de la météo (la baleine à la belle saison, le condor au vent fort, la girafe au crépuscule…). On la voit de loin et elle ne reste que quelques minutes ; si le joueur court, elle s'éloigne. On l'approche **lentement** (marcher, pas courir) sans autre créature qui poursuit.
- **Quel stade on trouve** : le petit se croise comme une très rare rencontre (niveau 8 à 14) ; le jeune (niveau 16 à 24) dans la même zone, plus loin du village ; **l'adulte** (dernier stade) ne se rencontre **pas en liberté** : il se « fait grandir » depuis le jeune, sauf pour les 6 familles actuelles dont l'adulte devrait aussi rester à faire évoluer. Cela garde l'équilibre : un Majestueux adulte se mérite.
- **Capture** : taux de capture plus bas (environ la moitié de celui des autres), mais jamais agressif. Pas de combat à deux contre un.
- Attaques propres : en plus de leur attaque à elle, une fois au dernier stade, **Prestance** (soutien) puis **Charge majestueuse** (voir 3).

Les 14 familles Majestueuses :

| N° | Élément | Famille | Animal | Origine |
|---|---|---|---|---|
| 49 | Terre | Steppon → Bisonnaire → Bisonmajeur | grand bison des plaines | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |
| 50 | Terre | Séismot → Séismaure → Séismonarque | éléphant d'Afrique géant aux grandes défenses | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |
| 56 | Air | Siffloton → Sifflaigle → Aiglorial | aigle royal brun doré aux grandes ailes | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |
| 71 | Métal | Boulonnet → Enclumor → Enclumastre | rhinocéros blanc géant | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |
| 78 | Métal | Étainot → Étainard → Dosargent | gorille adulte au dos argenté | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |
| 89 | Glace | Polarin → Polarours → Polarsire | énorme ours polaire blanc-crème | famille actuelle, 3e stade ajouté ; **devenue « forte » (Codeur 255)** |

## 2. Les 200 familles

Numérotation : **n° 1 à 90** = familles actuelles, dans l'ordre actuel (Feu 1-10, Eau 11-20, Plante 21-30, Pierre 31-40, Terre 41-50, Air 51-60, Électrique 61-70, Métal 71-80, Glace 81-90) ; **n° 91 à 200** = nouvelles familles, rangées par élément (Feu 91-102, Eau 103-115, Plante 116-128, Pierre 129-140, Terre 141-152, Air 153-164, Électrique 165-176, Métal 177-188, Glace 189-200). Ces numéros sont ceux des **familles** ; le numéro du carnet de chaque créature suit l'ordre des créatures dans `creatures.js` (voir 4a).

Colonnes : **Rang** (faible = 200, normale = 300, forte = 360, Majestueux = 650 au 1er stade) ; **S** = nombre de stades ; **Évolutions** = niveaux ; **Animal à chaque stade** : le vrai animal et ses couleurs. Pour les familles 1 à 90 : style, deux premiers stades, attaque et habitat sont ceux déjà en place (CREATURES.md, ATTAQUES.md, HABITATS.md) ; seul le 3e stade (repéré par ➕) est nouveau.

### Feu (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 1 | **Tisonnet** → **Brasidor** → **Ardenaire** | 3 | normale | attaquant | petit renard roux à queue rouge vif → grand renard à crinière couleur de braise → ➕ renard roux majestueux à queue en panache, crinière de braise | 16 et 32 | déjà en place | Queue brûlante |
| 2 | **Cendrillot** → **Volcanours** → **Cendrursus** | 3 | normale | costaud | ourson au pelage gris cendre → grand ours au pelage cendre et braise → ➕ grand ours gris cendré, dressé sur ses pattes, braises dans la fourrure | 16 et 32 | déjà en place | Patte de braise |
| 3 | **Flamichon** → **Ardéon** | 2 | normale | rapide | petit lézard rouge → grand varan au dos rougeoyant | 16 | déjà en place | Course ardente |
| 4 | **Braisille** → **Fournacle** | 2 | normale | mur | petit crabe rouge → crabe géant à carapace brûlante | 16 | déjà en place | Pince chauffée |
| 5 | **Bouillote** → **Magmastre** | 2 | normale | lent et dur | escargot à coquille couleur de lave → escargot géant à coquille de roche volcanique | 16 | déjà en place | Bave bouillante |
| 6 | **Lumignon** → **Phalénor** | 2 | normale | rapide et fort | chenille orange → grand papillon de nuit aux ailes orange | 16 | déjà en place | Poudre chaude |
| 7 | **Fumichat** → **Chafournaise** → **Brasijaguar** | 3 | normale | équilibré | chaton roux → panthère aux taches couleur braise → ➕ jaguar au pelage roux à rosettes couleur de braise | 16 et 32 | déjà en place | Griffes chaudes |
| 8 | **Crépitin** → **Crépitaure** | 2 | normale | rapide et fort | petit grillon rouge → grand criquet rouge | 16 | déjà en place | Bond crépitant |
| 9 | **Pétardou** → **Détonaure** → **Détonarque** | 3 | normale | attaquant | marcassin au poil roux → sanglier aux défenses rouges → ➕ vieux sanglier solitaire aux grandes défenses rouges | 16 et 32 | déjà en place | Charge brûlante |
| 10 | **Soufrelin** → **Soufrarque** | 2 | normale | endurant | crapaud jaune → gros crapaud des volcans | 16 | déjà en place | Bulle de soufre |
| 92 | **Roussinot** → **Crêtardent** → **Coqueflamme** | 3 | normale | rapide et fort | poussin au duvet roux → jeune coq aux plumes orange → coq à crête rouge et grande queue rouge-orange | 16 et 32 | le pré (près de la ferme) et la terre volcanique | **Éperon rouge** : un coup d'éperon rapide |
| 93 | **Sallamin** → **Salamanor** → **Salamandor** | 3 | normale | équilibré | larve de salamandre orange à petites branchies → jeune salamandre noire à taches orange → grande salamandre noire tachée d'orange vif | 16 et 32 | la terre volcanique (pierres humides près des sources chaudes) | **Queue tachetée** : un large coup de queue |
| 94 | **Coccinou** → **Coccibrase** | 2 | faible | mur | larve de coccinelle sombre à taches orange → coccinelle rouge à points noirs | 16 | le pré et la terre volcanique | **Carapace à points** : elle fonce sous sa carapace rouge |
| 95 | **Flamingot** → **Flamandine** → **Flamandor** | 3 | normale | endurant | poussin de flamant gris et duveteux → jeune flamant rose-orangé clair → grand flamant rose vif, debout sur une patte | 16 et 32 | les sources chaudes de la terre volcanique | **Bec corail** : un coup de son bec courbé |
| 96 | **Purpurin** → **Cardinor** | 2 | faible | rapide | petit oiseau rouge sombre → cardinal rouge vif à huppe | 16 | le pré (haies) et la forêt | **Huppe rouge** : il fonce huppe dressée |
| 97 | **Roussipan** → **Pandabraise** | 2 | normale | équilibré | petit panda roux, boule de poils → panda roux à queue annelée rouge et roux | 16 | la forêt | **Queue touffue** : un coup de queue en panache |
| 98 | **Noisillon** → **Écuraroux** | 2 | faible | rapide | petit écureuil roux → grand écureuil roux aux pinceaux d'oreilles | 16 | la forêt | **Saut de branche** : il bondit d'une branche et retombe dessus |
| 99 | **Rouquinot** → **Rouquimane** → **Orangoroux** → **Orangobajoue** | 4 | forte | costaud | bébé orang-outan aux poils orange → jeune orang-outan qui grimpe → orang-outan adulte roux aux longs bras → vieux mâle roux à larges bajoues | 16, 32 et 42 | la forêt (haut des arbres) | **Étreinte de bras** : ses longs bras attrapent et soulèvent |
| 100 | **Poulamber** → **Alezinot** → **Alezambre** → **Étalardent** | 4 | forte | rapide | poulain roux aux longues jambes → jeune cheval alezan → cheval alezan à crinière claire → grand étalon alezan à crinière lin | 16, 32 et 42 | le pré (loin du village) et la terre volcanique | **Ruade alezane** : il rue des deux pattes arrière |
| 101 | **Gorginou** → **Rubigorge** | 2 | faible | rapide | petit rouge-gorge à poitrail orange → rouge-gorge au poitrail orange vif | 16 | la forêt et le pré | **Poitrail ardent** : il pique poitrail en avant |
| 102 | **Roussaillon** → **Frangeroux** | 2 | forte | costaud | veau roux tout poilu → vache des Highlands rousse, longue frange et cornes | 16 | le pré (loin du village) et la terre volcanique | **Cornes rousses** : un coup de ses cornes arrondies |

### Eau (23 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 11 | **Ondrel** → **Marébrame** → **Voilamiral** | 3 | normale | équilibré | têtard bleu aux grands yeux → grand poisson aux nageoires en voiles → ➕ grand poisson-voilier bleu à immense nageoire dorsale | 16 et 32 | déjà en place | Coup de nageoire |
| 12 | **Gouttelune** → **Lagonelle** | 2 | normale | rapide | petite méduse bleue → grande méduse bleu clair | 16 | déjà en place | Danse des vagues |
| 13 | **Clapotin** → **Clapotarde** | 2 | normale | endurant | grenouille toute ronde → gros crapaud des marais | 16 | déjà en place | Plat ventre |
| 14 | **Coquillou** → **Nacrabe** | 2 | normale | mur | bernard-l'ermite dans un coquillage → crabe géant à carapace de nacre | 16 | déjà en place | Pince d'écume |
| 15 | **Loutrin** → **Loutrabeau** → **Loutrarque** | 3 | normale | rapide et fort | bébé loutre → grande loutre de rivière → ➕ loutre de rivière géante au ventre clair | 16 et 32 | déjà en place | Plongeon |
| 16 | **Bulleau** → **Bullocéan** | 2 | normale | costaud | petit poisson-globe → baleine ronde qui souffle de l'eau | 16 | déjà en place | Jet du dos |
| 17 | **Ruisselot** → **Cascador** | 2 | normale | attaquant | petite anguille de ruisseau → grande anguille de cascade | 16 | déjà en place | Coup de courant |
| 18 | **Perlin** → **Perlanthe** → **Perlandor** | 3 | normale | équilibré | bébé hippocampe → grand hippocampe → ➕ grand hippocampe doré-bleu à crête et queue enroulée | 16 et 32 | déjà en place | Tourbillon d'eau |
| 19 | **Castorin** → **Barrageur** | 2 | normale | mur | bébé castor → grand castor bâtisseur | 16 | déjà en place | Coup de queue plate |
| 20 | **Embrunet** → **Tempêtrel** | 2 | normale | rapide | petit poisson volant → grand poisson volant | 16 | déjà en place | Saut des embruns |
| 105 | **Tropicot** → **Angelazur** | 2 | faible | rapide | petit poisson de récif rayé de bleu → poisson-ange bleu à nageoires en voile | 16 | la plage (rochers et récifs) | **Zigzag de récif** : il file en zigzag entre les rochers |
| 106 | **Poulpillon** → **Poulpelle** → **Poulpazur** | 3 | normale | équilibré | bébé pieuvre bleu pâle, presque transparent → jeune pieuvre bleue aux ventouses → grande pieuvre bleue aux huit bras adroits | 16 et 32 | la plage (rochers, flaques) | **Huit bras** : elle frappe et attrape de ses huit bras |
| 107 | **Delphinot** → **Delphinelle** → **Delphinard** → **Delphinor** | 4 | forte | rapide et fort | bébé dauphin gris-bleu → jeune dauphin → dauphin adulte gris-bleu → grand dauphin au dos bleu foncé | 16, 32 et 42 | la plage (vagues) | **Saut du dauphin** : il jaillit de l'eau et retombe sur l'autre |
| 108 | **Caretin** → **Carettelle** → **Carettor** | 3 | normale | mur | bébé tortue de mer qui court vers les vagues → jeune tortue de mer à carapace bleu-vert → grande tortue de mer à carapace bleu-vert | 16 et 32 | la plage (sable et vagues) | **Carapace des mers** : elle pousse de toute sa carapace |
| 109 | **Alevinot** → **Taconel** → **Smoltin** → **Saumonor** | 4 | faible | rapide | tout petit alevin au ventre rond → jeune tacon rayé de bleu → jeune saumon argenté → grand saumon bleu argenté à dos tacheté | 16, 32 et 42 | l'étang et la rivière (cascades) | **Remontée de cascade** : il saute la cascade et retombe sur l'autre |
| 110 | **Écrevinet** → **Écrevastre** | 2 | faible | costaud | petite écrevisse bleue → grande écrevisse bleue aux pinces solides | 16 | l'étang et la rivière | **Pince de ruisseau** : une pince qui serre fort |
| 111 | **Astérin** → **Astéraure** | 2 | faible | mur | petite étoile de mer bleue → grande étoile de mer bleue à cinq bras | 16 | la plage (flaques de rochers) | **Étreinte étoilée** : elle s'accroche de ses cinq bras |
| 112 | **Lamantot** → **Lamantarde** | 2 | forte | endurant | bébé lamantin gris-bleu → gros lamantin gris-bleu à queue en pagaie | 16 | l'étang et la rivière (eaux calmes) | **Poussée tranquille** : il pousse doucement mais très lourdement |
| 113 | **Cygnillon** → **Cygnelle** → **Cygnevoile** | 3 | normale | équilibré | cygneau gris et duveteux → jeune cygne gris-blanc → grand cygne blanc aux ailes en voiles | 16 et 32 | l'étang | **Battement de cygne** : un grand coup de ses ailes |
| 114 | **Tritillon** → **Tritaline** → **Tritarque** | 3 | faible | rapide | larve de triton aux branchies en plumes → jeune triton bleu-vert → triton palmé bleu à crête dorsale | 16 et 32 | l'étang (roseaux) | **Queue en rame** : un coup de sa queue plate |
| 115 | **Capyrin** → **Capybarde** | 2 | forte | équilibré | petit capybara brun-bleu → capybara paisible au museau carré | 16 | l'étang et la rivière (berges) | **Poussée de berge** : il pousse l'autre vers l'eau |

### Plante (23 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 21 | **Pousselin** → **Sylvarbre** → **Sylvaroi** | 3 | normale | endurant | faon tacheté de vert → cerf aux bois couverts de feuilles → ➕ cerf majestueux aux grands bois couverts de feuilles et de mousse | 16 et 32 | déjà en place | Coup de bois |
| 22 | **Moussinet** → **Moussarde** | 2 | normale | mur | petit paresseux couvert de mousse → grand paresseux au pelage de mousse | 16 | déjà en place | Câlin de mousse |
| 23 | **Lierrot** → **Lianéléon** | 2 | normale | rapide et fort | petit caméléon vert → grand caméléon couvert de lierre | 16 | déjà en place | Langue collante |
| 24 | **Glandinet** → **Chênecorne** | 2 | normale | costaud | bébé élan → élan aux bois en branches de chêne | 16 | déjà en place | Pluie de glands |
| 25 | **Pétalia** → **Florinelle** → **Parafleur** | 3 | normale | rapide | colibri vert et rose → grand oiseau aux plumes de fleurs → ➕ oiseau de paradis vert et rose aux longues plumes fleuries | 16 et 32 | déjà en place | Coup de bec fleuri |
| 26 | **Ronciel** → **Ronchardon** | 2 | normale | attaquant | petit koala aux oreilles vertes → grand koala | 16 | déjà en place | Coup d'eucalyptus |
| 27 | **Trèflet** → **Trèflune** | 2 | normale | équilibré | lapin aux oreilles vertes → grand lièvre des prés | 16 | déjà en place | Bond du pré |
| 28 | **Cactinet** → **Saguaron** | 2 | normale | lent et dur | bébé tortue du désert → grande tortue du désert au dos piquant | 16 | déjà en place | Dos piquant |
| 29 | **Nénuphin** → **Lotusaure** | 2 | normale | équilibré | grenouille sur un nénuphar → tortue d'étang au dos couvert de lotus | 16 | déjà en place | Feuille glissante |
| 30 | **Pollinou** → **Pollendor** | 2 | normale | rapide | petite abeille → grande abeille dorée | 16 | déjà en place | Nuage de pollen |
| 117 | **Têtavert** → **Pattillon** → **Rainillon** → **Rainovert** | 4 | faible | rapide | têtard vert à longue queue → têtard vert avec ses quatre pattes → jeune rainette verte → rainette verte aux grands yeux dorés | 16, 32 et 42 | la forêt (mares) et l'étang | **Saut de feuille** : il saute de feuille en feuille et retombe dessus |
| 118 | **Brindillon** → **Phasmaure** | 2 | faible | lent et dur | petit phasme vert fin comme une brindille → grand phasme vert, long comme une branche | 16 | la forêt | **Tige raide** : il se raidit comme une branche et pousse |
| 119 | **Tapiriot** → **Tapirande** | 2 | forte | costaud | bébé tapir brun rayé de clair → grand tapir brun-vert au museau en petite trompe | 16 | la forêt (près des mares) | **Museau souple** : il attrape et pousse de son museau |
| 120 | **Bambouli** → **Pandillon** → **Pandabois** → **Pandacime** | 4 | forte | équilibré | tout petit panda minuscule → jeune panda joueur → panda géant noir et blanc, mangeur de bambou → grand panda, calme et massif | 16, 32 et 42 | la forêt (coin de bambous) | **Coup de bambou** : un coup de tige de bambou |
| 121 | **Okapinou** → **Okapirayé** | 2 | normale | rapide | petit okapi brun aux pattes rayées → okapi brun-vert aux pattes rayées de blanc | 16 | la forêt (sous-bois) | **Sabot rayé** : un coup de sabot rapide |
| 122 | **Cobayou** → **Cobayor** | 2 | faible | endurant | petit cobaye aux oreilles vertes → gros cobaye à poils longs | 16 | le pré | **Roulé-boulé du pré** : il roule dans l'herbe et heurte l'autre |
| 123 | **Lamillon** → **Lamacrin** → **Lamandine** | 3 | normale | endurant | petit lama tout laineux (cria) → jeune lama à laine claire → grand lama à laine épaisse | 16 et 32 | le pré (loin du village) | **Crachat de foin** : il crache une boulette d'herbe mâchée |
| 124 | **Loirillon** → **Loirevert** | 2 | faible | endurant | petit loir gris-vert → loir à queue en panache, aux yeux cernés | 16 | la forêt (noisetiers) | **Charge de noisette** : il fonce en lançant des noisettes |
| 125 | **Ouistin** → **Ouistiflore** → **Ouistidor** | 3 | normale | rapide et fort | bébé ouistiti accroché à sa mère → jeune ouistiti aux pinceaux d'oreilles → ouistiti adulte au pelage vert mousse | 16 et 32 | la forêt (haut des arbres) | **Saut de liane** : il se balance et fonce |
| 126 | **Kiwinet** → **Kiwivert** | 2 | faible | endurant | petit kiwi tout rond, brun-vert → kiwi duveteux au long bec | 16 | la forêt (la nuit) | **Bec sonde** : il plante son long bec |
| 127 | **Dendrillon** → **Dendrolor** | 2 | faible | rapide | petit kangourou arboricole vert mousse → dendrolague adulte à longue queue | 16 | la forêt (haut des arbres) | **Saut d'arbre** : il saute d'une branche sur l'autre |
| 128 | **Paonnet** → **Paonelle** → **Paonvert** | 3 | normale | mur | poussin de paon brun → jeune paon à plumes bleu-vert → grand paon bleu-vert, roue de plumes | 16 et 32 | le pré (loin du village) | **Roue de plumes** : il ouvre sa roue et fonce dessus |

### Pierre (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 31 | **Galetou** → **Rochenard** | 2 | normale | mur | bébé tortue à carapace grise → tortue géante à carapace de rocher | 16 | déjà en place | Carapace roulante |
| 32 | **Quartzou** → **Quartzéon** | 2 | normale | attaquant | petit hérisson gris → grand hérisson aux piquants brillants | 16 | déjà en place | Piquants de pierre |
| 33 | **Graviot** → **Éboulor** | 2 | normale | costaud | petit wombat gris → grand wombat des rochers | 16 | déjà en place | Roulade |
| 34 | **Silexin** → **Silexorne** | 2 | normale | rapide et fort | petit iguane gris → grand iguane à crête pointue | 16 | déjà en place | Coup de crête |
| 35 | **Ardoison** → **Ardoisaure** | 2 | normale | lent et dur | bébé tatou → tatou géant | 16 | déjà en place | Boule de pierre |
| 36 | **Fossilou** → **Fossaure** | 2 | normale | endurant | petit nautile → grand nautile à coquille de pierre | 16 | déjà en place | Coquille dure |
| 37 | **Grenatin** → **Grenarque** | 2 | normale | rapide | petit martin-pêcheur rouge → grand oiseau aux plumes rouge grenat | 16 | déjà en place | Piqué |
| 38 | **Marmottin** → **Marmoroc** | 2 | normale | lent et dur | bébé marmotte → grande marmotte des rochers | 16 | déjà en place | Sifflet des rochers |
| 39 | **Marbrette** → **Marbrelion** → **Marbrimane** | 3 | normale | équilibré | lionceau couleur marbre → lion au pelage blanc et gris → ➕ vieux lion à grande crinière blanc et gris | 16 et 32 | déjà en place | Saut de falaise |
| 40 | **Basaltin** → **Basaltor** | 2 | normale | attaquant | chevreau gris foncé → bouquetin aux grandes cornes | 16 | déjà en place | Coup de cornes |
| 130 | **Chamoisin** → **Chamoisel** → **Chamoiror** | 3 | normale | rapide | chevreau chamois gris-brun → jeune chamois → chamois adulte aux cornes en crochet | 16 et 32 | les rochers et la montagne | **Bond de pierre en pierre** : il saute de roche en roche et retombe dessus |
| 131 | **Yakinou** → **Yakarok** | 2 | forte | costaud | bébé yack tout laineux → grand yack à très long pelage gris-brun | 16 | les rochers et la montagne (hauteurs) | **Poussée laineuse** : une grosse poussée, toute en laine |
| 132 | **Wallabillon** → **Wallaroche** | 2 | normale | équilibré | petit wallaby gris → wallaby des rochers gris aux pattes puissantes | 16 | les rochers et la montagne | **Saut de roche** : un bond puissant des deux pattes |
| 133 | **Chinchilin** → **Chinchoroc** | 2 | faible | mur | petit chinchilla gris perle → chinchilla au pelage dense gris | 16 | les rochers et la montagne | **Nuage de poussière** : il se roule et envoie un nuage de poussière grise |
| 134 | **Damanet** → **Damanor** | 2 | faible | lent et dur | petit daman des rochers brun-gris → daman des rochers, trapu | 16 | les rochers et la montagne | **Cri du daman** : un grand cri qui fait reculer |
| 135 | **Choucaillou** → **Choucarok** | 2 | faible | rapide | petit choucas gris → choucas gris aux yeux clairs | 16 | les rochers et la montagne (falaises) | **Bec de roc** : un coup de bec bien droit |
| 136 | **Murillon** → **Murailor** | 2 | faible | attaquant | petit grimpeur de murailles gris → tichodrome gris aux ailes rouges | 16 | les rochers et la montagne (parois) | **Bec de muraille** : il grimpe et pique de son long bec fin |
| 137 | **Oursinet** → **Oursinoc** | 2 | faible | mur | petit oursin gris-violet → gros oursin gris-violet aux piquants courts | 16 | la plage (rochers) | **Boule de piquants** : il roule en boule piquante |
| 138 | **Patellin** → **Patellor** | 2 | faible | lent et dur | petite patelle grise collée au rocher → grande patelle à coquille conique | 16 | la plage (rochers) | **Adhérence de roche** : elle se plaque et résiste à tout |
| 139 | **Geckillon** → **Geckorok** → **Geckomur** | 3 | faible | équilibré | bébé gecko gris → jeune gecko gris à taches sombres → gecko gris, pattes à ventouses | 16 et 32 | les rochers et la montagne (parois chaudes) | **Pattes ventouses** : il se colle et frappe de ses pattes |
| 140 | **Makinou** → **Makirayé** → **Makiroc** | 3 | normale | rapide | bébé maki gris → jeune maki à queue rayée → maki catta gris à longue queue rayée | 16 et 32 | les rochers et la montagne | **Queue en point d'exclamation** : un coup de queue rayée dressée |

### Terre (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 41 | **Mottinet** → **Glaisor** | 2 | normale | costaud | bébé taupe → grande taupe aux griffes en pelle | 16 | déjà en place | Coup de pelle |
| 42 | **Suricou** → **Suricarde** | 2 | normale | endurant | bébé suricate → grand suricate | 16 | déjà en place | Terrier surprise |
| 43 | **Lapiterre** → **Garenneux** | 2 | normale | rapide | lapin couleur terre → lièvre des dunes | 16 | déjà en place | Coup de pattes arrière |
| 44 | **Sabloux** → **Dunastre** → **Dunarial** | 3 | normale | rapide et fort | petit fennec → grand fennec des dunes → ➕ fennec des dunes adulte aux très grandes oreilles, pelage de sable pâle | 16 et 32 | déjà en place | Jet de sable |
| 45 | **Argilou** → **Pangolor** → **Pangolémir** | 3 | normale | mur | bébé pangolin → grand pangolin à écailles couleur terre → ➕ pangolin géant aux écailles terre, roulé en boule imposante | 16 et 32 | déjà en place | Écailles serrées |
| 46 | **Creusot** → **Creusaure** | 2 | normale | attaquant | bébé blaireau → grand blaireau | 16 | déjà en place | Coup de griffes |
| 47 | **Boueton** → **Bourbouffle** | 2 | normale | équilibré | petit cochon → hippopotame | 16 | déjà en place | Bain de boue |
| 48 | **Fourmigal** → **Fourmarque** | 2 | normale | lent et dur | fourmi brune → grande fourmi cuirassée | 16 | déjà en place | Mâchoires |
| 49 | **Steppon** → **Bisonnaire** → **Bisonmajeur** | 3 | Majestueux (3e stade 750) | équilibré | veau des steppes → grand bison → ➕ grand bison des plaines, la bosse couverte de laine brune | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Galop |
| 50 | **Séismot** → **Séismaure** → **Séismonarque** | 3 | Majestueux (3e stade 750) | costaud | bébé éléphant → grand éléphant → ➕ éléphant d'Afrique géant aux grandes défenses | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Coup de patte au sol |
| 141 | **Ânillon** → **Ânadour** | 2 | normale | endurant | petit âne brun → âne brun aux grandes oreilles | 16 | les champs de terre | **Ruade d'âne** : un coup de sabot arrière |
| 142 | **Hamstin** → **Hamstadore** | 2 | faible | équilibré | petit hamster doré → hamster doré aux joues rebondies | 16 | les champs de terre | **Bajoues pleines** : il gonfle ses joues et fonce |
| 143 | **Prairiou** → **Prairidor** | 2 | faible | endurant | petit chien de prairie brun → chien de prairie debout sur son terrier | 16 | les champs de terre (terriers) | **Guet debout** : il se dresse et frappe d'un coup net |
| 144 | **Phacoton** → **Phacodure** | 2 | forte | costaud | petit phacochère brun aux défenses naissantes → phacochère à défenses et crinière | 16 | les dunes | **Défenses de savane** : un coup de défenses de côté |
| 145 | **Mulotin** → **Mulotor** | 2 | faible | rapide | petit mulot brun → mulot des champs à longue queue | 16 | les champs de terre | **Fuite en zigzag** : il file et revient frapper par surprise |
| 146 | **Poussinou** → **Poulenotte** → **Poulandore** | 3 | faible | équilibré | poussin brun-jaune → jeune poule brune → grande poule brune dorée | 16 et 32 | les champs de terre (fermes) | **Becquetage de grain** : une pluie de coups de bec |
| 147 | **Gerbinou** → **Gerbondor** | 2 | faible | rapide | petite gerboise brune → gerboise aux longues pattes arrière | 16 | les dunes | **Bond de gerboise** : un grand bond sur ses pattes arrière |
| 148 | **Gnouillon** → **Gnoubarbe** → **Gnoutaure** | 3 | forte | costaud | veau de gnou brun → jeune gnou → gnou adulte à barbe sombre | 16 et 32 | les dunes (herbes sèches) | **Ruée du troupeau** : il fonce comme tout un troupeau |
| 149 | **Chacalou** → **Chacalor** | 2 | normale | rapide | petit chacal doré → chacal doré | 16 | les dunes | **Course du chacal** : il court en cercle et mord au passage |
| 150 | **Autruchon** → **Autrucelle** → **Autrubrun** → **Autrunoir** | 4 | forte | rapide et fort | poussin d'autruche tout duveteux → jeune autruche aux plumes grises → autruche femelle brune → autruche mâle noir et blanc, grand coureur | 16, 32 et 42 | les dunes | **Ruade d'autruche** : un coup de pied qui envoie loin |
| 151 | **Oursillon** → **Brunelet** → **Brunours** → **Brunotitan** | 4 | forte | costaud | ourson brun tout rond → jeune ours brun → ours brun adulte → très grand ours brun d'Eurasie | 16, 32 et 42 | les champs de terre (près de la forêt) | **Griffes brunes** : un grand coup de griffes de côté |
| 152 | **Zébrillon** → **Zébrelle** → **Zébrastre** | 3 | forte | rapide | poulain de zèbre brun rayé → jeune zèbre rayé brun et beige → zèbre adulte aux rayures nettes | 16 et 32 | les dunes (savane sèche) | **Ruade rayée** : une ruade qui éblouit par ses rayures |

### Air (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 51 | **Brisette** → **Ventarel** → **Pèlerivent** | 3 | normale | rapide | petit oiseau en duvet → grand faucon → ➕ faucon pèlerin gris-bleu, le plus rapide des oiseaux | 16 et 32 | déjà en place | Piqué du faucon |
| 52 | **Nuageon** → **Cumulor** | 2 | normale | endurant | agneau à laine blanche → grand bélier des montagnes | 16 | déjà en place | Laine douce |
| 53 | **Zéphyrin** → **Zéphyrion** | 2 | normale | rapide et fort | petit martinet → grand martinet | 16 | déjà en place | Vol rasant |
| 54 | **Tourbillot** → **Tornadaure** | 2 | normale | attaquant | petit gibbon → grand gibbon | 16 | déjà en place | Balancier |
| 55 | **Voletin** → **Planarque** | 2 | normale | rapide | écureuil volant → grand écureuil planeur | 16 | déjà en place | Vol plané |
| 56 | **Siffloton** → **Sifflaigle** → **Aiglorial** | 3 | Majestueux (3e stade 750) | équilibré | oisillon siffleur → grand aigle → ➕ aigle royal brun doré aux grandes ailes | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Cri strident |
| 57 | **Libellair** → **Libellastre** | 2 | normale | rapide | petite libellule → grande libellule aux ailes transparentes | 16 | déjà en place | Battement rapide |
| 58 | **Mouettin** → **Albatroce** | 2 | normale | costaud | petite mouette → albatros géant | 16 | déjà en place | Grandes ailes |
| 59 | **Cigognot** → **Cigognelle** | 2 | normale | mur | bébé cigogne → grande cigogne | 16 | déjà en place | Coup de long bec |
| 60 | **Chouettin** → **Mistraldor** | 2 | normale | endurant | petite chouette → grande chouette | 16 | déjà en place | Vol silencieux |
| 154 | **Hirondin** → **Hirondelor** | 2 | faible | rapide | petite hirondelle bleu nuit → hirondelle bleu nuit à queue fourchue | 16 | le pré et les falaises du vent | **Vol en ciseaux** : un vol rapide en ciseaux |
| 155 | **Pigeonnet** → **Colombor** | 2 | faible | équilibré | petit pigeon gris duveteux → pigeon gris-bleu au cou luisant | 16 | le pré et les falaises du vent | **Retour au nid** : un coup d'aile du retour en piqué |
| 156 | **Gruillon** → **Gruelance** | 2 | normale | équilibré | petite grue cendrée duveteuse → grue cendrée grise aux longues pattes | 16 | le pré (loin du village) | **Danse de la grue** : elle saute en battant des ailes |
| 157 | **Hibouton** → **Ducalin** → **Grandulor** | 3 | normale | endurant | poussin de hibou duveteux → jeune hibou grand-duc → grand-duc aux aigrettes et aux yeux orange | 16 et 32 | les falaises du vent (la nuit) | **Serres de nuit** : il saisit l'autre de ses serres |
| 158 | **Roussetin** → **Roussevol** | 2 | faible | rapide | petite roussette brune qui mange des fruits → roussette aux grandes ailes brunes | 16 | les falaises du vent (la nuit) | **Plané de roussette** : elle plane et vient frapper |
| 159 | **Oisonnet** → **Oisavol** → **Bernacor** | 3 | normale | costaud | oison gris duveteux → jeune oie sauvage grise → oie sauvage grise qui vole en V | 16 et 32 | le pré (loin du village) et les falaises du vent | **Charge de l'oie** : elle fonce cou tendu |
| 160 | **Azurin** → **Chrysazur** → **Azurelle** | 3 | faible | rapide | chenille verte du papillon azuré → chrysalide verte, bien accrochée → papillon bleu azur aux ailes tachetées | 16 et 32 | le pré (fleurs) | **Battement azuré** : ses ailes bleues soulèvent un petit vent |
| 161 | **Moinillon** → **Moinardor** | 2 | faible | rapide | petit moineau brun → moineau brun-gris | 16 | le pré | **Envol groupé** : il s'envole d'un coup et frappe de l'aile |
| 162 | **Pélicot** → **Pélibec** → **Péligrand** | 3 | forte | endurant | poussin de pélican gris → jeune pélican gris → grand pélican blanc au bec-poche | 16 et 32 | les falaises du vent (côte) | **Gorge à poissons** : il avale de l'eau et la renvoie d'un coup |
| 163 | **Bourdillon** → **Bourdonor** | 2 | faible | attaquant | petit bourdon duveteux gris-bleu → gros bourdon duveteux | 16 | le pré | **Vrombissement** : il vrombit et fonce |
| 164 | **Mésangin** → **Mésanbleu** | 2 | faible | rapide | petite mésange → mésange bleue à calotte bleu ciel | 16 | le pré et la forêt | **Acrobatie de branche** : il tourne autour de la branche et frappe |

### Électrique (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 61 | **Étincelou** → **Orajor** → **Orajaure** | 3 | normale | rapide et fort | louveteau gris-jaune → loup au poil hérissé → ➕ grand loup gris-jaune à poil hérissé, chef de meute | 16 et 32 | déjà en place | Poil électrique |
| 62 | **Voltinet** → **Voltaure** | 2 | normale | attaquant | chevreau jaune → bouc aux cornes jaunes | 16 | déjà en place | Coup de cornes chargé |
| 63 | **Ampérin** → **Ampéron** | 2 | normale | équilibré | petite anguille électrique → grande anguille électrique | 16 | déjà en place | Décharge d'anguille |
| 64 | **Voltilume** → **Lumifoudre** | 2 | normale | rapide | petite luciole → grande luciole jaune | 16 | déjà en place | Clignotement |
| 65 | **Statinou** → **Statobélier** | 2 | normale | endurant | agneau à laine jaune → bélier à laine jaune | 16 | déjà en place | Laine qui picote |
| 66 | **Grésillon** → **Grésilarque** | 2 | normale | costaud | petit porc-épic jaune → grand porc-épic | 16 | déjà en place | Piquants qui grésillent |
| 67 | **Tonnerin** → **Tonnaure** | 2 | normale | lent et dur | bébé tortue à carapace jaune → grande tortue des orages | 16 | déjà en place | Grondement |
| 68 | **Éclairot** → **Éclairion** | 2 | normale | rapide et fort | bébé guépard → guépard | 16 | déjà en place | Sprint |
| 69 | **Dynamou** → **Dynamastre** | 2 | normale | mur | petit scarabée doré → grand scarabée à carapace brillante | 16 | déjà en place | Carapace chargée |
| 70 | **Zigzou** → **Zigzaguar** | 2 | normale | attaquant | furet jaune → grand furet | 16 | déjà en place | Zigzag |
| 166 | **Canarillon** → **Canarior** | 2 | faible | rapide | petit canari jaune → canari jaune vif | 16 | les hauts plateaux des orages (buissons) | **Trille éclatante** : un chant si fort qu'il étourdit |
| 167 | **Pardillon** → **Pardoré** → **Léopardor** | 3 | forte | rapide et fort | bébé léopard doré tacheté → jeune léopard → léopard au pelage doré tacheté de noir | 16 et 32 | les hauts plateaux des orages (arbres isolés) | **Bond tacheté** : il bondit d'une branche sur l'autre |
| 168 | **Servalou** → **Servaldor** | 2 | forte | attaquant | petit serval jaune tacheté → serval jaune aux grandes oreilles | 16 | les hauts plateaux des orages (herbes hautes) | **Bond d'oreilles** : il bondit très haut sur l'autre |
| 169 | **Mangouti** → **Mangoustor** | 2 | faible | attaquant | petite mangouste brun-jaune → mangouste agile | 16 | les hauts plateaux des orages | **Esquive mordante** : il évite et mord en passant |
| 170 | **Gazillon** → **Gazelline** → **Gazélor** | 3 | normale | rapide | petit faon de gazelle → jeune gazelle fauve → gazelle fauve aux cornes en lyre | 16 et 32 | les hauts plateaux des orages | **Bondissement** : elle bondit et frappe en retombant |
| 171 | **Dorillon** → **Dorabelle** | 2 | faible | rapide | minuscule grenouille dorée → grenouille dorée aux yeux noirs | 16 | les hauts plateaux des orages (flaques) | **Saut doré** : il saute et frappe de ses pattes |
| 172 | **Loriolet** → **Loriotor** | 2 | faible | rapide | petit loriot jaune → loriot jaune vif aux ailes noires | 16 | les hauts plateaux des orages (arbres) | **Chant flûté** : un chant flûté qui fait trembler |
| 173 | **Citrillon** → **Chrysanite** → **Citronaile** | 3 | faible | équilibré | chenille verte → chrysalide verte → papillon citron jaune vif | 16 et 32 | les hauts plateaux des orages (fleurs) | **Éclat des ailes** : ses ailes jaunes éblouissent l'autre |
| 174 | **Barbillon** → **Barbotor** | 2 | normale | rapide et fort | petit poisson-chat brun-jaune → poisson-chat électrique brun-jaune | 16 | l'étang et la rivière | **Choc de barbillon** : il frappe et envoie un petit choc |
| 175 | **Tarsinou** → **Tarsidor** | 2 | normale | endurant | petit tarsier doré aux grands yeux → tarsier au pelage doré | 16 | les hauts plateaux des orages (arbres isolés, la nuit) | **Bond de tarsier** : un bond de branche en branche |
| 176 | **Cacatin** → **Cacatelle** → **Cacatuor** | 3 | normale | costaud | oisillon blanc à petite huppe jaune → jeune cacatoès blanc → cacatoès blanc à grande huppe jaune | 16 et 32 | les hauts plateaux des orages | **Huppe dressée** : il dresse sa huppe et fonce |

### Métal (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 71 | **Boulonnet** → **Enclumor** → **Enclumastre** | 3 | Majestueux (3e stade 750) | lent et dur | bébé rhinocéros gris → rhinocéros à corne d'acier → ➕ rhinocéros blanc géant, la corne grise comme l'acier | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Corne d'acier |
| 72 | **Lucanin** → **Lucanor** | 2 | normale | mur | petit lucane → grand lucane à mâchoires brillantes | 16 | déjà en place | Grandes mâchoires |
| 73 | **Ferrolin** → **Ferroloup** | 2 | normale | attaquant | louveteau gris acier → loup au pelage gris acier | 16 | déjà en place | Crocs d'acier |
| 74 | **Cuivrot** → **Cuivrelynx** → **Cuivrarque** | 3 | normale | rapide | petit lynx couleur cuivre → lynx au pelage cuivré → ➕ grand lynx cuivré aux oreilles à pinceaux | 16 et 32 | déjà en place | Bond du lynx |
| 75 | **Lamelot** → **Lamentis** | 2 | normale | rapide et fort | petite mante argentée → grande mante argentée | 16 | déjà en place | Bras rapides |
| 76 | **Aimantin** → **Aimantaure** | 2 | normale | équilibré | chiot gris acier → grand chien gris acier | 16 | déjà en place | Coup de museau |
| 77 | **Clochin** → **Carillor** | 2 | normale | endurant | petit oiseau-cloche → grand oiseau-cloche | 16 | déjà en place | Cri de cloche |
| 78 | **Étainot** → **Étainard** → **Dosargent** | 3 | Majestueux (3e stade 750) | costaud | bébé gorille gris → grand gorille gris argent → ➕ gorille adulte au dos argenté, calme et puissant | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Coup de poing |
| 79 | **Chromel** → **Chromaure** | 2 | normale | attaquant | petit lézard brillant → grand varan gris brillant | 16 | déjà en place | Écailles dures |
| 80 | **Picoron** → **Foreuseur** | 2 | normale | mur | petit pic → grand pic au bec gris acier | 16 | déjà en place | Coups de bec |
| 177 | **Ratonnet** → **Masqueron** → **Masquador** | 3 | normale | équilibré | petit raton laveur gris → jeune raton laveur à masque noir → raton laveur gris argent à masque noir | 16 et 32 | les champs de terre (près de la vieille mine) | **Mains adroites** : il saisit et retourne l'autre |
| 178 | **Chartrin** → **Chartrelle** → **Chartroi** | 3 | normale | équilibré | chaton gris-bleu aux yeux orange → jeune chat chartreux → chat chartreux gris-bleu, au poil épais | 16 et 32 | la vieille mine (rails) | **Patte de velours** : une patte douce qui cogne dur |
| 179 | **Oryxinet** → **Oryxarme** | 2 | forte | mur | petit oryx gris clair → oryx gris à longues cornes droites | 16 | les dunes | **Cornes en lance** : il charge, cornes baissées |
| 180 | **Bufflon** → **Bufflet** → **Buffalorde** → **Bufflacier** | 4 | forte | costaud | veau de buffle gris → jeune buffle gris → buffle d'eau à cornes en croissant → grand buffle gris argent | 16, 32 et 42 | les champs de terre (boue) | **Charge de buffle** : une grosse charge tête baissée |
| 181 | **Corneillon** → **Corneillor** | 2 | faible | rapide | petite corneille grise → corneille mantelée gris cendré | 16 | les champs de terre et la vieille mine | **Bec cendré** : un coup de bec bien droit |
| 182 | **Thonillon** → **Thonelle** → **Thonlame** | 3 | normale | rapide et fort | petit thon argenté → jeune thon aux flancs d'argent → grand thon bleu argent, rapide | 16 et 32 | la plage (au large) | **Torpille argentée** : il fonce comme une torpille |
| 183 | **Lunillon** → **Lunargent** | 2 | normale | équilibré | petit poisson-lune argenté → poisson-lune argent, rond comme un disque | 16 | la plage (au large) | **Coup de disque** : il frappe de tout son corps plat |
| 184 | **Trompinet** → **Trompillon** → **Trompargent** → **Trompacier** | 4 | forte | costaud | bébé éléphant de mer gris → jeune éléphant de mer → éléphant de mer adulte gris argent → grand mâle à gros nez-trompe | 16, 32 et 42 | la plage (loin du village) | **Écrasement** : il s'abat de tout son poids |
| 185 | **Héronin** → **Héronlame** | 2 | normale | attaquant | petit héron gris → héron cendré à long bec en lame | 16 | l'étang et la rivière | **Bec-lance** : un coup de long bec en lance |
| 186 | **Sardillon** → **Sardarmure** | 2 | faible | rapide | petite sardine argentée → grosse sardine en armure d'argent | 16 | la plage (large) | **Banc argenté** : il fonce en bande et éblouit |
| 187 | **Ragondinet** → **Ragondor** | 2 | faible | endurant | petit ragondin gris → ragondin gris aux dents orange | 16 | l'étang et la rivière (berges) | **Coup d'incisives** : il mord de ses incisives dures |
| 188 | **Ibisel** → **Ibisarme** | 2 | faible | équilibré | petit ibis blanc et gris → ibis blanc à long bec courbé et tête sombre | 16 | l'étang et la rivière (berges) | **Bec courbe** : un coup de bec en faux |

### Glace (22 familles)

| N° | Stades (petit → … → dernier) | S | Rang | Style | Animal à chaque stade | Évolutions | Habitat | Attaque à elle |
|---|---|---|---|---|---|---|---|---|
| 81 | **Givrou** → **Frimastre** | 2 | normale | équilibré | petit phoque blanc → grand phoque aux moustaches givrées | 16 | déjà en place | Glissade |
| 82 | **Flocounet** → **Flocastre** | 2 | normale | rapide | petit papillon blanc → grand papillon blanc des neiges | 16 | déjà en place | Ailes de givre |
| 83 | **Glaçonnet** → **Banquisard** | 2 | normale | endurant | bébé manchot tout rond → grand manchot | 16 | déjà en place | Glissade sur le ventre |
| 84 | **Musquet** → **Musquaure** | 2 | normale | attaquant | bébé bœuf musqué → grand bœuf musqué | 16 | déjà en place | Coup de front |
| 85 | **Morsinet** → **Morsaure** | 2 | normale | costaud | bébé morse → grand morse aux défenses blanches | 16 | déjà en place | Coup de défenses |
| 86 | **Neigeron** → **Neigarque** → **Neigarial** | 3 | normale | rapide et fort | renardeau arctique → grand renard blanc → ➕ renard arctique blanc à queue en panache | 16 et 32 | déjà en place | Saut dans la neige |
| 87 | **Stalactin** → **Stalactor** | 2 | normale | lent et dur | petit crabe des glaces → grand crabe des mers froides | 16 | déjà en place | Pinces gelées |
| 88 | **Hermelin** → **Hermelune** | 2 | normale | rapide | petite hermine blanche → grande hermine blanche | 16 | déjà en place | Course dans la neige |
| 89 | **Polarin** → **Polarours** → **Polarsire** | 3 | Majestueux (3e stade 750) | endurant | ourson polaire → ours polaire → ➕ énorme ours polaire blanc-crème, roi de la banquise | 16 et 36 | déjà en place ; l'adulte devient rare, voir « Majestueux » | Grosse patte froide |
| 90 | **Cristigel** → **Aurorelle** | 2 | normale | mur | petite raie des mers polaires → grande raie des mers polaires | 16 | déjà en place | Vague froide |
| 190 | **Poudrin** → **Poudrebond** | 2 | faible | rapide | petit lièvre blanc aux oreilles noires → lièvre variable blanc de neige | 16 | la neige | **Bond poudreux** : il bondit en soulevant la neige |
| 191 | **Lagopin** → **Lagopor** | 2 | faible | rapide | petit lagopède blanc → lagopède blanc de neige | 16 | la neige | **Envol dans la poudreuse** : il s'envole dans un nuage de neige |
| 192 | **Bélugnet** → **Bélugris** → **Bélublanc** → **Bélugor** | 4 | forte | endurant | baleineau gris → jeune béluga gris-bleu → béluga blanc au front rond → grand béluga blanc, il sifflote | 16, 32 et 42 | la neige (lac gelé) et la plage | **Sifflement des glaces** : un sifflement aigu qui fait reculer |
| 193 | **Rennillon** → **Rennelet** → **Rennibois** → **Rennivaste** | 4 | forte | endurant | faon de renne brun-gris → jeune renne aux petits bois → renne adulte aux grands bois → grand renne aux bois très larges | 16, 32 et 42 | la neige (sapins) | **Bois du nord** : un coup de ses larges bois |
| 194 | **Huskillon** → **Huskinet** → **Huskarde** | 3 | forte | rapide et fort | chiot husky gris et blanc → jeune husky aux yeux bleus → husky adulte, grand coureur | 16 et 32 | la neige | **Course d'attelage** : il fonce et frappe de l'épaule |
| 195 | **Oncillon** → **Oncelune** → **Oncéor** | 3 | forte | rapide et fort | bébé léopard des neiges au pelage tacheté de gris → jeune léopard des neiges → léopard des neiges à longue queue touffue | 16 et 32 | la neige (rochers) | **Bond de l'once** : un grand bond silencieux |
| 196 | **Macanet** → **Macaneige** → **Macagivre** | 3 | normale | équilibré | bébé macaque des neiges aux poils gris → jeune macaque à visage rose → macaque du Japon au poil épais, face rouge | 16 et 32 | la neige (sources chaudes) | **Boule de neige** : il lance une boule de neige |
| 197 | **Oiflocon** → **Oineige** | 2 | faible | équilibré | oison blanc duveteux → oie des neiges blanche à bout d'ailes noir | 16 | la neige | **Vol en V givré** : elle fonce en vol serré |
| 198 | **Lemmin** → **Lemmigel** | 2 | faible | rapide | petit lemming brun-blanc → lemming dodu au pelage blanc | 16 | la neige | **Ruée de lemming** : il fonce tête baissée |
| 199 | **Eidillon** → **Eidoduvet** | 2 | faible | endurant | petit eider tout gris → eider blanc au duvet très épais | 16 | la neige (bord du lac) et la plage | **Bain de duvet** : il se gonfle de duvet et amortit |
| 200 | **Otarillon** → **Otarimane** | 2 | normale | costaud | petite otarie grise → otarie à crinière blonde | 16 | la neige (bord du lac) et la plage | **Bond d'otarie** : elle bondit et retombe sur l'autre |

Les 8 rares à deux éléments (Narvalgel, Dromafeu, Perrovert, Cocrabe, Torpillard, Harfangel, Fourmilin, Milabrase) ne changent pas : elles n'évoluent pas, sont ajoutées **en plus** des 200 familles et restent à la fin de leur liste actuelle.

## 3. Les nouvelles attaques

**110 attaques à elles** (une par nouvelle famille, de l'élément de la famille), toutes dans le moule d'ATTAQUES.md : **puissance 75, précision 95, sans effet**, donnée par la famille au niveau 12 ; la grande attaque de l'élément (90) vient à 24 ; les 3e et 4e stades n'ont **pas** d'attaque de plus (sauf les Majestueux ci-dessous), pour ne pas dépasser 4 attaques. Les 22 familles actuelles qui gagnent un 3e stade gardent leur attaque. Les gestes neutres, soutiens et attaques de petit/grand élément sont réutilisés tels quels.

**2 attaques neutres pour les Majestueux** (au dernier stade, niveau de son évolution et niveau de son évolution + 8) :

| Nom | Élément | Puissance | Précision | Effet | Texte |
|---|---|---|---|---|---|
| **Prestance** | Neutre | 0 | 100 | son Attaque et sa Vitesse montent un peu | il se redresse de toute sa taille et impose le respect |
| **Charge majestueuse** | Neutre | 90 | 85 | | il fonce avec toute sa masse |

Liste des 110 attaques à elles (puissance 75, précision 95, sans effet ; le texte est dans le tableau de la famille) :

- **Feu** : Bond du tigre (Rayonnet, n° 91) ; Éperon rouge (Roussinot, n° 92) ; Queue tachetée (Sallamin, n° 93) ; Carapace à points (Coccinou, n° 94) ; Bec corail (Flamingot, n° 95) ; Huppe rouge (Purpurin, n° 96) ; Queue touffue (Roussipan, n° 97) ; Saut de branche (Noisillon, n° 98) ; Étreinte de bras (Rouquinot, n° 99) ; Ruade alezane (Poulamber, n° 100) ; Poitrail ardent (Gorginou, n° 101) ; Cornes rousses (Roussaillon, n° 102)
- **Eau** : Souffle géant (Baleinot, n° 103) ; Gorgée géante (Mouchetin, n° 104) ; Zigzag de récif (Tropicot, n° 105) ; Huit bras (Poulpillon, n° 106) ; Saut du dauphin (Delphinot, n° 107) ; Carapace des mers (Caretin, n° 108) ; Remontée de cascade (Alevinot, n° 109) ; Pince de ruisseau (Écrevinet, n° 110) ; Étreinte étoilée (Astérin, n° 111) ; Poussée tranquille (Lamantot, n° 112) ; Battement de cygne (Cygnillon, n° 113) ; Queue en rame (Tritillon, n° 114) ; Poussée de berge (Capyrin, n° 115)
- **Plante** : Claquement de mâchoires (Crocolet, n° 116) ; Saut de feuille (Têtavert, n° 117) ; Tige raide (Brindillon, n° 118) ; Museau souple (Tapiriot, n° 119) ; Coup de bambou (Bambouli, n° 120) ; Sabot rayé (Okapinou, n° 121) ; Roulé-boulé du pré (Cobayou, n° 122) ; Crachat de foin (Lamillon, n° 123) ; Charge de noisette (Loirillon, n° 124) ; Saut de liane (Ouistin, n° 125) ; Bec sonde (Kiwinet, n° 126) ; Saut d'arbre (Dendrillon, n° 127) ; Roue de plumes (Paonnet, n° 128)
- **Pierre** : Bond du puma (Pumillon, n° 129) ; Bond de pierre en pierre (Chamoisin, n° 130) ; Poussée laineuse (Yakinou, n° 131) ; Saut de roche (Wallabillon, n° 132) ; Nuage de poussière (Chinchilin, n° 133) ; Cri du daman (Damanet, n° 134) ; Bec de roc (Choucaillou, n° 135) ; Bec de muraille (Murillon, n° 136) ; Boule de piquants (Oursinet, n° 137) ; Adhérence de roche (Patellin, n° 138) ; Pattes ventouses (Geckillon, n° 139) ; Queue en point d'exclamation (Makinou, n° 140)
- **Terre** : Ruade d'âne (Ânillon, n° 141) ; Bajoues pleines (Hamstin, n° 142) ; Guet debout (Prairiou, n° 143) ; Défenses de savane (Phacoton, n° 144) ; Fuite en zigzag (Mulotin, n° 145) ; Becquetage de grain (Poussinou, n° 146) ; Bond de gerboise (Gerbinou, n° 147) ; Ruée du troupeau (Gnouillon, n° 148) ; Course du chacal (Chacalou, n° 149) ; Ruade d'autruche (Autruchon, n° 150) ; Griffes brunes (Oursillon, n° 151) ; Ruade rayée (Zébrillon, n° 152)
- **Air** : Envergure géante (Andillon, n° 153) ; Vol en ciseaux (Hirondin, n° 154) ; Retour au nid (Pigeonnet, n° 155) ; Danse de la grue (Gruillon, n° 156) ; Serres de nuit (Hibouton, n° 157) ; Plané de roussette (Roussetin, n° 158) ; Charge de l'oie (Oisonnet, n° 159) ; Battement azuré (Azurin, n° 160) ; Envol groupé (Moinillon, n° 161) ; Gorge à poissons (Pélicot, n° 162) ; Vrombissement (Bourdillon, n° 163) ; Acrobatie de branche (Mésangin, n° 164)
- **Électrique** : Coup de cou (Girafillon, n° 165) ; Trille éclatante (Canarillon, n° 166) ; Bond tacheté (Pardillon, n° 167) ; Bond d'oreilles (Servalou, n° 168) ; Esquive mordante (Mangouti, n° 169) ; Bondissement (Gazillon, n° 170) ; Saut doré (Dorillon, n° 171) ; Chant flûté (Loriolet, n° 172) ; Éclat des ailes (Citrillon, n° 173) ; Choc de barbillon (Barbillon, n° 174) ; Bond de tarsier (Tarsinou, n° 175) ; Huppe dressée (Cacatin, n° 176)
- **Métal** : Mains adroites (Ratonnet, n° 177) ; Patte de velours (Chartrin, n° 178) ; Cornes en lance (Oryxinet, n° 179) ; Charge de buffle (Bufflon, n° 180) ; Bec cendré (Corneillon, n° 181) ; Torpille argentée (Thonillon, n° 182) ; Coup de disque (Lunillon, n° 183) ; Écrasement (Trompinet, n° 184) ; Bec-lance (Héronin, n° 185) ; Banc argenté (Sardillon, n° 186) ; Coup d'incisives (Ragondinet, n° 187) ; Bec courbe (Ibisel, n° 188)
- **Glace** : Saut d'orque (Orquinou, n° 189) ; Bond poudreux (Poudrin, n° 190) ; Envol dans la poudreuse (Lagopin, n° 191) ; Sifflement des glaces (Bélugnet, n° 192) ; Bois du nord (Rennillon, n° 193) ; Course d'attelage (Huskillon, n° 194) ; Bond de l'once (Oncillon, n° 195) ; Boule de neige (Macanet, n° 196) ; Vol en V givré (Oiflocon, n° 197) ; Ruée de lemming (Lemmin, n° 198) ; Bain de duvet (Eidillon, n° 199) ; Bond d'otarie (Otarillon, n° 200)

## 4. Plan de fabrication pour les Codeurs suivants

**(a) Données dans `creatures.js`** (sans toucher à l'ordre ni aux noms existants) :

1. Ne rien déplacer : les 180 créatures actuelles puis les 8 rares restent en tête (carnet 1 à 188).
2. Pour les 22 familles actuelles qui évoluent encore : dans la fiche de la grande forme, **ajouter** `evolue_en` (3e stade) et `niveau_evolution` (32, ou 36 pour les 6 Majestueuses) ; ne rien changer d'autre. Les stats de la grande forme restent. Ajouter les 22 fiches du 3e stade (`stade: 3`, `evolue_de`, stats = total du tableau 1.3 réparti selon le style) **juste après les 188**, dans l'ordre des familles (carnet 189 à 210).
3. Ajouter ensuite les 110 nouvelles familles (carnet 211 à 493), famille après famille, stade après stade, dans l'ordre des numéros 91 à 200. Nouveaux champs : `rang` (faible/normale/forte/majestueux), `stade` jusqu'à 4, `famille` (n° 1 à 200). Les statistiques se calculent par une petite fonction à partir du style, du rang et du stade (une seule formule, testée), pas à la main.
4. Attaques : ajouter les 110 attaques à elles et les 2 neutres de la section 3 dans `ATTAQUES`.
5. **Sauvegardes** : une créature enregistrée est identifiée par son nom ; aucun nom actuel ne change, donc rien ne casse. Attention : `regles.js` prend directement la grande forme si le niveau dépasse celui de l'évolution : sans précaution, un Brasidor sauvegardé au niveau 40 deviendrait Ardenaire au chargement. Solution : l'évolution vers un 3e stade n'a lieu qu'**au moment d'un gain de niveau** (jamais au chargement).

**(b) Modèles 3D dans `modeles.js`**, par lots d'élément (un Codeur par lot, un lot = un élément, 22 ou 23 familles) : d'abord les 22 troisièmes stades des familles actuelles (réutiliser le modèle de la grande forme en plus grand et plus fourni : crinière, bois, défenses…), puis les nouvelles familles. Pour chaque famille : une forme de base par animal, les stades suivants plus grands ou plus détaillés, couleurs de l'élément. Ordre conseillé : Majestueux d'abord (14), puis les familles à 4 stades (13), puis le reste. Chaque lot vérifié dans `galerie.html`.

**(c) Rencontres, carnet, galerie** : rencontres dans `sauvages.js` selon la colonne « Habitat » (jour/nuit, saison ; fréquences : faible plus courante, forte moins, Majestueux 1 sur 150 comme en 1.5) ; carnet : fiches (habitat, ce que mange le vrai animal, une anecdote vraie) pour les créatures nouvelles ; carnet et `mescreatures.js` prêts pour 493 entrées (défilement, filtres par élément et par stade, mention « Majestueux ») ; `galerie.html` : afficher les 493 créatures, filtre par rang. Équilibrage : zones lointaines pour les rangs forts.

**(d) Tests** : un test automatique de données (noms uniques, aucune fiche manquante, chaque évolution pointe vers la bonne fiche, totaux de statistiques conformes au tableau 1.3, 110 attaques présentes, aucune créature sauvage sans habitat) ; un test de sauvegarde ancienne (ouvrir une sauvegarde de la version à 188 créatures, tout est intact) ; un test d'évolution (2, 3 et 4 stades, niveaux 16 / 32 / 42 et 18 / 36 / 46) ; un test de rencontre Majestueuse (fréquence, conditions) ; un test de chargement et de fluidité avec 493 modèles (créer à la demande, pas tous d'un coup) ; un test de la galerie.

## 5. Bilan chiffré

| Élément | Familles | 2 stades | 3 stades | 4 stades | Majestueux |
|---|---|---|---|---|---|
| Feu | 22 | 12 | 8 | 2 | 1 |
| Eau | 23 | 12 | 8 | 3 | 2 |
| Plante | 23 | 15 | 6 | 2 | 1 |
| Pierre | 22 | 17 | 5 | 0 | 1 |
| Terre | 22 | 13 | 7 | 2 | 2 |
| Air | 22 | 15 | 7 | 0 | 2 |
| Électrique | 22 | 16 | 6 | 0 | 1 |
| Métal | 22 | 14 | 6 | 2 | 2 |
| Glace | 22 | 14 | 6 | 2 | 2 |
| **Total** | **200** | **128** | **59** | **13** | **14** |

- Rangs : 48 faibles, 114 normales (dont les 90 actuelles), 24 fortes, 14 Majestueux.
- Créatures : **485** dans les 200 familles (180 actuelles + 22 troisièmes stades + 283 nouvelles), plus les 8 rares = **493 créatures** au total dans le jeu (aujourd'hui 188).
- Familles nouvelles : 110 (Feu 12, Eau 13, Plante 13, les six autres éléments 12 chacun) ; familles actuelles qui gagnent un 3e stade : 22 (dont 6 Majestueuses).
- Vérifications faites par programme : 305 nouveaux noms (283 nouvelles créatures + 22 troisièmes stades), tous différents entre eux et des 188 actuels ; 110 attaques à elles, toutes différentes des 126 existantes.

## 6. Points où le propriétaire doit trancher

1. Les 6 familles actuelles devenues Majestueuses (éléphant, bison, gorille, rhinocéros, ours polaire, aigle royal) : 3e stade fixé à 750 faute de pouvoir partir à 450. OK, ou préfère-t-il en faire de simples familles à 3 stades (525) et créer 6 Majestueux de plus ?
2. Niveaux d'évolution des 4 stades (16, 32, 42) et niveau maximum du joueur (à vérifier pour 46).
3. L'adulte Majestueux jamais sauvage (on le fait grandir) : accepté ?
4. Le crocodile marin (Plante) et l'orque (Glace) : jugés non effrayants s'ils sont dessinés calmes ; à confirmer.
5. Rangs : 48 faibles / 114 normales / 24 fortes : la répartition de chaque famille est modifiable (colonne Rang).
6. Expérience supplémentaire par stade (×1,1 / ×1,2) : à confirmer ou supprimer.
