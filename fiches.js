// Fiches des 90 familles (+ les 8 rares à deux éléments, à la fin) : où elles vivent, ce qu'elles mangent, une anecdote vraie sur l'animal.
// Clé = nom de la petite créature (la grande a sa propre anecdote). Lu par carnet.js.
const FICHES = {
 "Tisonnet": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des souris, des fruits et des insectes",
  "anecdote": "Le renard s'enroule dans sa queue touffue comme dans une écharpe pour dormir.",
  "grande": {
   "anecdote": "Le renard entend une souris qui bouge sous la neige."
  }
 },
 "Cendrillot": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des baies, des racines et du poisson",
  "anecdote": "L'ours brun passe l'hiver surtout endormi dans sa tanière.",
  "grande": {
   "anecdote": "L'ours a un odorat très fin, qui lui permet de sentir de la nourriture de très loin."
  }
 },
 "Flamichon": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des insectes",
  "anecdote": "Certains lézards peuvent perdre leur queue pour échapper à un danger, et une nouvelle repousse.",
  "grande": {
   "anecdote": "Le varan goûte l'air avec sa langue fourchue."
  }
 },
 "Braisille": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des algues et de petits animaux morts",
  "anecdote": "Le crabe marche de côté, sur ses pattes.",
  "grande": {
   "anecdote": "Un crabe a dix pattes, pinces comprises."
  }
 },
 "Bouillote": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des feuilles et des herbes",
  "anecdote": "L'escargot porte sa maison sur son dos et la fait grandir avec lui.",
  "grande": {
   "anecdote": "Un escargot avance sur un ruban de bave qui l'aide à glisser."
  }
 },
 "Lumignon": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des feuilles",
  "anecdote": "La chenille mange beaucoup puis devient papillon.",
  "grande": {
   "anecdote": "Un papillon de nuit boit le nectar avec une longue trompe qu'il garde enroulée."
  }
 },
 "Fumichat": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des souris et des oiseaux",
  "anecdote": "Un chat dort entre douze et seize heures par jour.",
  "grande": {
   "anecdote": "La panthère grimpe très bien aux arbres et s'y repose souvent."
  }
 },
 "Crépitin": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "de l'herbe et de petits insectes",
  "anecdote": "Le grillon chante en frottant ses ailes l'une contre l'autre.",
  "grande": {
   "anecdote": "Le criquet a des oreilles sur le ventre."
  }
 },
 "Pétardou": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des glands, des racines et des vers",
  "anecdote": "Le marcassin a des rayures sur le dos pour se cacher dans les feuilles.",
  "grande": {
   "anecdote": "Le sanglier fouille la terre avec son groin pour trouver à manger."
  }
 },
 "Soufrelin": {
  "habitat": "La terre volcanique, autour des sources chaudes",
  "mange": "des insectes et des vers",
  "anecdote": "Le crapaud attrape ses proies avec une langue collante.",
  "grande": {
   "anecdote": "Le crapaud marche souvent au lieu de sauter."
  }
 },
 "Ondrel": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des algues et de minuscules plantes",
  "anecdote": "Le têtard devient grenouille : ses pattes poussent et sa queue disparaît.",
  "grande": {
   "anecdote": "Un poisson respire sous l'eau grâce à ses branchies."
  }
 },
 "Gouttelune": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "de minuscules animaux de la mer",
  "anecdote": "La méduse est faite d'eau presque en entier.",
  "grande": {
   "anecdote": "La méduse n'a ni cerveau ni cœur."
  }
 },
 "Clapotin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des mouches et des petits insectes",
  "anecdote": "La grenouille ferme les yeux pour avaler : ses yeux l'aident à pousser la nourriture.",
  "grande": {
   "anecdote": "Les grenouilles et les crapauds respirent aussi par la peau."
  }
 },
 "Coquillou": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "des algues et des restes",
  "anecdote": "Le bernard-l'ermite change de coquillage quand il devient trop grand.",
  "grande": {
   "anecdote": "Un crabe change de carapace en grandissant."
  }
 },
 "Loutrin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des poissons et des écrevisses",
  "anecdote": "Les bébés loutres apprennent à nager avec leurs parents.",
  "grande": {
   "anecdote": "La loutre a un pelage très épais qui garde sa peau au sec."
  }
 },
 "Bulleau": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "des escargots et des crustacés",
  "anecdote": "Le poisson-globe peut se gonfler comme un ballon quand il se sent en danger. On le regarde sans l'embêter.",
  "grande": {
   "anecdote": "La baleine respire par un trou sur le haut de la tête."
  }
 },
 "Ruisselot": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des vers et de petits poissons",
  "anecdote": "On pense que l'anguille d'Europe naît très loin, dans la mer des Sargasses.",
  "grande": {
   "anecdote": "L'anguille peut ramper un moment sur l'herbe mouillée."
  }
 },
 "Perlin": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "de minuscules crevettes",
  "anecdote": "Chez l'hippocampe, c'est le papa qui porte les bébés.",
  "grande": {
   "anecdote": "L'hippocampe nage debout et s'accroche aux algues avec sa queue."
  }
 },
 "Castorin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "de l'écorce, des feuilles et des plantes d'eau",
  "anecdote": "Le castor a des dents orange et très solides.",
  "grande": {
   "anecdote": "Le castor construit des barrages avec des branches et de la boue."
  }
 },
 "Embrunet": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "du plancton",
  "anecdote": "Le poisson volant sort de l'eau pour échapper à ses poursuivants.",
  "grande": {
   "anecdote": "Il peut planer sur plusieurs dizaines de mètres au-dessus des vagues."
  }
 },
 "Pousselin": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "de l'herbe, des feuilles et des bourgeons",
  "anecdote": "Les taches du faon l'aident à se cacher dans les sous-bois.",
  "grande": {
   "anecdote": "Les bois du cerf tombent chaque année et repoussent."
  }
 },
 "Moussinet": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des feuilles et des fruits",
  "anecdote": "Des algues peuvent pousser dans le poil du paresseux, ce qui lui donne une teinte verte.",
  "grande": {
   "anecdote": "Le paresseux sait très bien nager."
  }
 },
 "Lierrot": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des insectes",
  "anecdote": "Les yeux du caméléon bougent chacun de leur côté.",
  "grande": {
   "anecdote": "Sa langue peut être presque aussi longue que son corps."
  }
 },
 "Glandinet": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des feuilles et des plantes d'eau",
  "anecdote": "L'élan est un très bon nageur.",
  "grande": {
   "anecdote": "L'élan est le plus grand des cerfs, et ses bois repoussent chaque année."
  }
 },
 "Pétalia": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "le nectar des fleurs",
  "anecdote": "Le colibri bat des ailes si vite qu'il peut rester immobile en l'air.",
  "grande": {
   "anecdote": "Le colibri sait voler en marche arrière."
  }
 },
 "Ronciel": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des feuilles d'eucalyptus",
  "anecdote": "Le koala dort presque toute la journée.",
  "grande": {
   "anecdote": "Le koala a des empreintes digitales, comme nous."
  }
 },
 "Trèflet": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "de l'herbe et du trèfle",
  "anecdote": "Les dents du lapin ne s'arrêtent jamais de pousser.",
  "grande": {
   "anecdote": "Le bébé lièvre naît déjà avec du poil et les yeux ouverts."
  }
 },
 "Cactinet": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "des herbes, des fleurs et des cactus",
  "anecdote": "La tortue du désert creuse un terrier pour se protéger de la chaleur.",
  "grande": {
   "anecdote": "Une tortue du désert peut vivre jusqu'à environ cinquante ans, parfois plus."
  }
 },
 "Nénuphin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des mouches et des moustiques",
  "anecdote": "La grenouille se pose sur les nénuphars pour guetter les insectes.",
  "grande": {
   "anecdote": "La tortue d'étang se réchauffe au soleil sur un tronc."
  }
 },
 "Pollinou": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "le nectar et le pollen des fleurs",
  "anecdote": "L'abeille indique à ses amies où sont les fleurs en dansant.",
  "grande": {
   "anecdote": "Dans une ruche, il peut y avoir des dizaines de milliers d'abeilles."
  }
 },
 "Galetou": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "des herbes, des fleurs et des fruits",
  "anecdote": "La carapace de la tortue fait partie de son squelette.",
  "grande": {
   "anecdote": "Certaines tortues géantes peuvent vivre plus de cent ans."
  }
 },
 "Quartzou": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "des insectes, des vers et des escargots",
  "anecdote": "Le hérisson se met en boule quand il a peur.",
  "grande": {
   "anecdote": "Le hérisson passe l'hiver endormi, dans un abri. Si tu en vois un, regarde-le sans le toucher."
  }
 },
 "Graviot": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "de l'herbe et des racines",
  "anecdote": "Le wombat fait des crottes en forme de petits cubes.",
  "grande": {
   "anecdote": "Le wombat creuse de longs terriers."
  }
 },
 "Silexin": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "des feuilles et des fleurs",
  "anecdote": "L'iguane vert mange des plantes.",
  "grande": {
   "anecdote": "L'iguane vert nage très bien."
  }
 },
 "Ardoison": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "des fourmis et des insectes",
  "anecdote": "Certains tatous se roulent en boule.",
  "grande": {
   "anecdote": "Le tatou géant mange des fourmis et des termites."
  }
 },
 "Fossilou": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "de petits crabes et des crevettes",
  "anecdote": "Les nautiles ressemblent beaucoup à des animaux qui vivaient il y a des centaines de millions d'années.",
  "grande": {
   "anecdote": "La coquille du nautile est enroulée en spirale."
  }
 },
 "Grenatin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des petits poissons",
  "anecdote": "Le martin-pêcheur plonge pour attraper ses poissons.",
  "grande": {
   "anecdote": "Il creuse son nid dans la berge d'une rivière."
  }
 },
 "Marmottin": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "de l'herbe et des fleurs",
  "anecdote": "La marmotte siffle pour prévenir les autres quand un danger approche.",
  "grande": {
   "anecdote": "La marmotte dort plusieurs mois en hiver."
  }
 },
 "Marbrette": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "de la viande",
  "anecdote": "Les lionceaux ont des taches sur le pelage quand ils sont petits.",
  "grande": {
   "anecdote": "Le lion dort la plus grande partie de la journée."
  }
 },
 "Basaltin": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "de l'herbe et des feuilles",
  "anecdote": "Les cornes du bouquetin grandissent toute sa vie.",
  "grande": {
   "anecdote": "Le bouquetin grimpe sur des falaises très raides."
  }
 },
 "Mottinet": {
  "habitat": "Les champs de terre, dans la boue et les mottes",
  "mange": "des vers de terre",
  "anecdote": "La taupe creuse des galeries sous la terre.",
  "grande": {
   "anecdote": "La taupe voit très mal, mais elle sent et touche très bien."
  }
 },
 "Suricou": {
  "habitat": "Les dunes, près des terriers",
  "mange": "des insectes et de petits lézards",
  "anecdote": "Un suricate monte la garde, debout, pendant que les autres mangent.",
  "grande": {
   "anecdote": "Les suricates vivent en grande famille."
  }
 },
 "Lapiterre": {
  "habitat": "Les dunes, près des terriers",
  "mange": "de l'herbe et des racines",
  "anecdote": "Les lapins de garenne vivent ensemble dans de grands terriers.",
  "grande": {
   "anecdote": "Le lièvre ne creuse pas de terrier : il se couche dans un creux."
  }
 },
 "Sabloux": {
  "habitat": "Les dunes, près des terriers",
  "mange": "des insectes, des petits rongeurs et des fruits",
  "anecdote": "Le fennec a de très grandes oreilles qui l'aident à se rafraîchir.",
  "grande": {
   "anecdote": "Il a des poils sous les pattes pour marcher sur le sable chaud."
  }
 },
 "Argilou": {
  "habitat": "Les dunes, près des terriers",
  "mange": "des fourmis et des termites",
  "anecdote": "Les écailles du pangolin sont faites comme nos ongles.",
  "grande": {
   "anecdote": "Le pangolin se roule en boule pour se protéger."
  }
 },
 "Creusot": {
  "habitat": "Les champs de terre, dans la boue et les mottes",
  "mange": "des vers de terre, des fruits et des insectes",
  "anecdote": "Le blaireau vit dans un grand terrier à plusieurs pièces, souvent habité par sa famille depuis longtemps.",
  "grande": {
   "anecdote": "Le blaireau sort surtout la nuit."
  }
 },
 "Boueton": {
  "habitat": "Les champs de terre, dans la boue et les mottes",
  "mange": "des racines, des fruits et des glands",
  "anecdote": "Le cochon se roule dans la boue pour se rafraîchir.",
  "grande": {
   "anecdote": "L'hippopotame reste dans l'eau le jour et mange de l'herbe la nuit."
  }
 },
 "Fourmigal": {
  "habitat": "Les champs de terre, dans la boue et les mottes",
  "mange": "des graines et de petits insectes",
  "anecdote": "La fourmi peut porter bien plus que son poids.",
  "grande": {
   "anecdote": "Les fourmis vivent en grande colonie, avec une reine."
  }
 },
 "Steppon": {
  "habitat": "Les champs de terre, dans la boue et les mottes",
  "mange": "de l'herbe",
  "anecdote": "Le veau se met debout très peu de temps après sa naissance.",
  "grande": {
   "anecdote": "Le bison d'Europe est le plus lourd animal terrestre d'Europe."
  }
 },
 "Séismot": {
  "habitat": "Les dunes, près des terriers",
  "mange": "de l'herbe, des feuilles et de l'écorce",
  "anecdote": "Un bébé éléphant apprend petit à petit à se servir de sa trompe.",
  "grande": {
   "anecdote": "L'éléphant boit en aspirant l'eau avec sa trompe, puis la verse dans sa bouche."
  }
 },
 "Brisette": {
  "habitat": "Les falaises du vent, en vol et dans les nids",
  "mange": "des insectes",
  "anecdote": "Les oisillons sont couverts de duvet pour avoir chaud.",
  "grande": {
   "anecdote": "Le faucon pèlerin peut plonger jusqu'à environ trois cents kilomètres à l'heure."
  }
 },
 "Nuageon": {
  "habitat": "Les falaises du vent, en vol et dans les nids",
  "mange": "de l'herbe",
  "anecdote": "L'agneau reconnaît sa maman à sa voix et à son odeur.",
  "grande": {
   "anecdote": "Les cornes du bélier de montagne sont enroulées en spirale."
  }
 },
 "Zéphyrin": {
  "habitat": "Les falaises du vent, en vol et dans les nids",
  "mange": "des insectes attrapés en vol",
  "anecdote": "Le martinet passe presque toute sa vie en l'air, et on pense qu'il peut même dormir en volant.",
  "grande": {
   "anecdote": "Un martinet peut voler plusieurs mois sans se poser."
  }
 },
 "Tourbillot": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des fruits et des feuilles",
  "anecdote": "Le gibbon se balance de branche en branche avec ses longs bras.",
  "grande": {
   "anecdote": "Les gibbons chantent, parfois en duo."
  }
 },
 "Voletin": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des noix et des bourgeons",
  "anecdote": "L'écureuil volant plane grâce à une peau tendue entre ses pattes.",
  "grande": {
   "anecdote": "Il peut planer sur plusieurs dizaines de mètres."
  }
 },
 "Siffloton": {
  "habitat": "Les falaises du vent, en vol et dans les nids",
  "mange": "des insectes et des vers",
  "anecdote": "Les parents apportent à manger à leurs oisillons toute la journée.",
  "grande": {
   "anecdote": "L'aigle voit extrêmement loin."
  }
 },
 "Libellair": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des moustiques et d'autres petits insectes",
  "anecdote": "La libellule passe sa jeunesse dans l'eau avant de s'envoler.",
  "grande": {
   "anecdote": "Une libellule peut bouger chacune de ses quatre ailes séparément."
  }
 },
 "Mouettin": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "des poissons et des restes",
  "anecdote": "La mouette peut boire de l'eau de mer.",
  "grande": {
   "anecdote": "L'albatros a les ailes les plus longues parmi les oiseaux de mer, et il plane longtemps sans les battre."
  }
 },
 "Cigognot": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "des grenouilles, des insectes et des souris",
  "anecdote": "La cigogne blanche fait son nid sur les toits et les cheminées.",
  "grande": {
   "anecdote": "Beaucoup de cigognes voyagent jusqu'en Afrique pour passer l'hiver."
  }
 },
 "Chouettin": {
  "habitat": "Les falaises du vent, en vol et dans les nids",
  "mange": "des souris et des insectes",
  "anecdote": "La chouette vole presque sans bruit.",
  "grande": {
   "anecdote": "La chouette peut tourner la tête très loin sur le côté."
  }
 },
 "Étincelou": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de la viande",
  "anecdote": "Les loups hurlent pour se retrouver.",
  "grande": {
   "anecdote": "Les loups vivent en famille, qu'on appelle une meute."
  }
 },
 "Voltinet": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de l'herbe, des feuilles et des buissons",
  "anecdote": "La chèvre grimpe partout, même sur des rochers raides.",
  "grande": {
   "anecdote": "Les pupilles des chèvres sont en forme de barre horizontale."
  }
 },
 "Ampérin": {
  "habitat": "L'étang et la rivière, dans l'eau ou sur la berge",
  "mange": "des poissons et des crustacés",
  "anecdote": "L'anguille électrique n'est pas une vraie anguille : elle est cousine du poisson-couteau.",
  "grande": {
   "anecdote": "Elle peut produire de l'électricité pour chasser."
  }
 },
 "Voltilume": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "des escargots et des petits vers, quand elle est petite",
  "anecdote": "La luciole fabrique sa lumière dans son ventre.",
  "grande": {
   "anecdote": "Les lucioles s'éclairent pour se retrouver entre elles."
  }
 },
 "Statinou": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de l'herbe",
  "anecdote": "La laine de l'agneau pousse toute l'année.",
  "grande": {
   "anecdote": "Le mouton peut se souvenir longtemps du visage d'autres moutons."
  }
 },
 "Grésillon": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "des racines, de l'écorce et des fruits",
  "anecdote": "Le porc-épic ne lance pas ses piquants : il les dresse.",
  "grande": {
   "anecdote": "Les piquants du porc-épic sont des poils très durs."
  }
 },
 "Tonnerin": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de l'herbe et des fleurs",
  "anecdote": "Beaucoup de tortues terrestres rentrent leur tête et leurs pattes dans leur carapace.",
  "grande": {
   "anecdote": "La tortue n'a pas de dents, mais un bec bien dur."
  }
 },
 "Éclairot": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de la viande, comme des gazelles",
  "anecdote": "Le guépard est l'un des animaux les plus rapides sur terre, sur de courtes distances.",
  "grande": {
   "anecdote": "Le guépard ne rugit pas : il ronronne."
  }
 },
 "Dynamou": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "des feuilles et du pollen",
  "anecdote": "Les ailes dures du scarabée protègent ses ailes fines.",
  "grande": {
   "anecdote": "Les scarabées forment le groupe d'insectes qui compte le plus d'espèces."
  }
 },
 "Zigzou": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de la viande, comme des petits rongeurs",
  "anecdote": "Le furet dort la plus grande partie de la journée.",
  "grande": {
   "anecdote": "Le furet fait des bonds joyeux quand il joue."
  }
 },
 "Boulonnet": {
  "habitat": "Les hauts plateaux des orages, dans l'herbe haute",
  "mange": "de l'herbe",
  "anecdote": "La corne du rhinocéros est faite comme nos ongles.",
  "grande": {
   "anecdote": "Le rhinocéros voit mal, mais il sent et entend très bien."
  }
 },
 "Lucanin": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "de la sève et du jus de fruits",
  "anecdote": "La larve du lucane vit plusieurs années dans le vieux bois.",
  "grande": {
   "anecdote": "Les mâchoires du lucane mâle ressemblent aux bois d'un cerf."
  }
 },
 "Ferrolin": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "de la viande",
  "anecdote": "Les louveteaux naissent sans voir ni entendre.",
  "grande": {
   "anecdote": "Un loup peut marcher des dizaines de kilomètres dans une journée."
  }
 },
 "Cuivrot": {
  "habitat": "Les rochers et la montagne, sur les rochers",
  "mange": "des lièvres et de petits animaux",
  "anecdote": "Le lynx a des touffes de poils au bout des oreilles.",
  "grande": {
   "anecdote": "Le lynx a une queue très courte."
  }
 },
 "Lamelot": {
  "habitat": "Le pré, dans les hautes herbes",
  "mange": "d'autres insectes",
  "anecdote": "La mante religieuse garde ses pattes repliées comme pour prier.",
  "grande": {
   "anecdote": "La mante peut tourner la tête pour regarder derrière elle."
  }
 },
 "Aimantin": {
  "habitat": "La vieille mine, près des filons et des rails",
  "mange": "de la viande et des croquettes",
  "anecdote": "Le chiot naît les yeux fermés.",
  "grande": {
   "anecdote": "Le chien sent beaucoup mieux que nous."
  }
 },
 "Clochin": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des fruits",
  "anecdote": "Le mâle de l'oiseau-cloche chante si fort qu'on l'entend de très loin.",
  "grande": {
   "anecdote": "Son chant ressemble au son d'une cloche."
  }
 },
 "Étainot": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des feuilles, des tiges et des fruits",
  "anecdote": "Le gorille fait un nouveau nid de feuilles chaque soir.",
  "grande": {
   "anecdote": "Dans la famille des gorilles, le chef est un grand mâle au dos argenté."
  }
 },
 "Chromel": {
  "habitat": "La vieille mine, près des filons et des rails",
  "mange": "des insectes",
  "anecdote": "Un lézard se réchauffe au soleil sur une pierre.",
  "grande": {
   "anecdote": "Le plus grand des lézards est un varan."
  }
 },
 "Picoron": {
  "habitat": "La forêt, entre les arbres et les fougères",
  "mange": "des insectes cachés dans le bois",
  "anecdote": "Le pic tape sur les troncs pour trouver des insectes.",
  "grande": {
   "anecdote": "Un pic peut taper jusqu'à environ vingt fois par seconde."
  }
 },
 "Givrou": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des poissons",
  "anecdote": "Certains bébés phoques ont un pelage tout blanc et très doux.",
  "grande": {
   "anecdote": "Un phoque peut retenir son souffle très longtemps sous l'eau."
  }
 },
 "Flocounet": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "le nectar des fleurs",
  "anecdote": "Un papillon goûte avec ses pattes.",
  "grande": {
   "anecdote": "Les ailes des papillons sont couvertes de minuscules écailles."
  }
 },
 "Glaçonnet": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des poissons et de petites crevettes",
  "anecdote": "Le papa manchot empereur garde l'œuf sur ses pattes pour le tenir au chaud.",
  "grande": {
   "anecdote": "Les manchots glissent sur le ventre dans la neige."
  }
 },
 "Musquet": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "de l'herbe, de la mousse et des lichens",
  "anecdote": "Le bœuf musqué a un très long poil qui descend jusqu'au sol.",
  "grande": {
   "anecdote": "Quand un danger approche, les adultes se mettent en cercle autour des petits."
  }
 },
 "Morsinet": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des palourdes et d'autres coquillages",
  "anecdote": "Le morse trouve sa nourriture avec ses moustaches très sensibles.",
  "grande": {
   "anecdote": "Les défenses du morse l'aident à se hisser sur la glace."
  }
 },
 "Neigeron": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des petits rongeurs, comme les lemmings",
  "anecdote": "Le renard arctique est blanc l'hiver et brun l'été.",
  "grande": {
   "anecdote": "Il a du poil sous les pattes pour ne pas avoir froid."
  }
 },
 "Stalactin": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des algues et de petits animaux",
  "anecdote": "Un crabe change de carapace quand il grandit.",
  "grande": {
   "anecdote": "Le crabe marche de côté, sur ses pattes."
  }
 },
 "Hermelin": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des souris et des campagnols",
  "anecdote": "L'hermine est blanche l'hiver, mais le bout de sa queue reste noir.",
  "grande": {
   "anecdote": "L'hermine est toute petite, mais elle peut chasser des animaux plus gros qu'elle."
  }
 },
 "Polarin": {
  "habitat": "La neige, sur la neige et au bord du lac gelé",
  "mange": "des phoques et des poissons",
  "anecdote": "L'ourson polaire naît dans une tanière creusée dans la neige.",
  "grande": {
   "anecdote": "L'ours polaire nage très bien, et sa peau est noire sous son poil blanc."
  }
 },
 "Cristigel": {
  "habitat": "La plage, dans les vagues et sur le sable",
  "mange": "des crevettes et des petits poissons",
  "anecdote": "La raie est une cousine du requin.",
  "grande": {
   "anecdote": "Les raies n'ont pas d'os : leur squelette est fait de cartilage, comme notre nez."
  }
 },
 "Narvalgel": {
  "habitat": "La neige, au bord du lac gelé, et la plage",
  "mange": "des poissons, des calmars et des crevettes",
  "anecdote": "Le narval a une seule très longue dent en spirale, qui peut mesurer jusqu'à environ trois mètres.",
  "rare2": true
 },
 "Dromafeu": {
  "habitat": "Les dunes",
  "mange": "des herbes sèches, des buissons et des feuilles épineuses",
  "anecdote": "Le dromadaire a une seule bosse : c'est une réserve de graisse, pas d'eau.",
  "rare2": true
 },
 "Perrovert": {
  "habitat": "La forêt",
  "mange": "des graines, des fruits et des noix",
  "anecdote": "Le perroquet sait imiter des sons, et même des mots.",
  "rare2": true
 },
 "Cocrabe": {
  "habitat": "La plage, parmi les rochers",
  "mange": "des fruits, des noix de coco et des crabes plus petits",
  "anecdote": "Le crabe de cocotier est le plus grand crabe qui vit sur la terre ferme.",
  "rare2": true
 },
 "Torpillard": {
  "habitat": "L'étang et la rivière, et la plage",
  "mange": "des petits poissons et des crevettes",
  "anecdote": "La raie torpille fabrique de l'électricité dans son corps pour étourdir ses proies.",
  "rare2": true
 },
 "Harfangel": {
  "habitat": "La neige",
  "mange": "des lemmings, des lièvres et des oiseaux",
  "anecdote": "Le harfang des neiges chasse aussi en plein jour, ce qui est rare chez les chouettes.",
  "rare2": true
 },
 "Fourmilin": {
  "habitat": "Les champs et la forêt",
  "mange": "des fourmis et des termites",
  "anecdote": "Le tamanoir n'a pas de dents : il attrape les fourmis avec sa très longue langue collante.",
  "rare2": true
 },
 "Milabrase": {
  "habitat": "La terre volcanique et les falaises du vent",
  "mange": "des petits animaux, des insectes et des restes trouvés au sol",
  "anecdote": "On a vu des milans emporter des brindilles encore chaudes d'un feu de brousse. Les chercheurs étudient encore pourquoi.",
  "rare2": true
 }
};
