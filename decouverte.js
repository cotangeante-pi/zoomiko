// decouverte.js : DÉCOUVERTE PROGRESSIVE des activités du village (A-FAIRE section 31, Codeur 122).
// Camille (un adulte du village) présente UNE activité à la fois, dans un ordre logique : pistes, refuge, pépinière, potager, abeilles, compost, feu de camp,
// musée, orientation (Lou), nuages, étoiles, marées, métamorphoses, fêtes, ferme. Chaque présentation = 2 ou 3 bulles courtes (dialogue() d'histoire.js,
// lues à voix haute si la voix est activée), une petite quête d'introduction (bandeau « Quête : ... » avec la distance), une ligne au journal.
// Quand : le joueur a joué un peu depuis la précédente (10 min de jeu, 5 min au début) OU il passe tout près du lieu (12 m, au moins 90 s après la précédente).
// Jamais pendant une fenêtre, un combat, une bulle de conseil ; jamais une activité que le joueur utilise déjà.
// Réglage : « Montrer les conseils » (reglages.conseils, menu.js) coupe aussi ces présentations. Écran « Ce que je peux faire au village » (menu pause).
// INTERFACE : ouvrirDecouverte() / fermerDecouverte() ; decouverteEssais() pour les tests.
// DONNÉES : partie.decouverte = { v:1, vues:{id:1} (présentées ou déjà utilisées), quete:id|null, queteDebut:secondes, der:secondes de la dernière présentation, fin:{id:1} }.
// Anciennes parties : au premier passage, les activités déjà utilisées sont marquées « vues » sans aucun message. Rien n'est magique ; textes courts.
"use strict";
(function () {
  var GUIDE = "Camille";
  var PREMIERE = 300, ENTRE = 600, PROCHE = 12, ENTRE_PROCHE = 90, ABANDON = 900, ARRIVEE = 9;

  function nb(o) { return o && typeof o === "object" ? Object.keys(o).length : 0; }
  function somme(o) { var s = 0; if (o && typeof o === "object") for (var k in o) s += +o[k] || 0; return s; }
  function sauf(f, d) { try { return f(); } catch (e) { return d; } }
  function touche(id, defaut) { return sauf(function () { return TOUCHES.k(id); }, defaut); }
  function posLieu(id) { return sauf(function () { return lieuxEssais().pos[id] || []; }, []); }
  function posDe(o) { return o && isFinite(o.x) && isFinite(o.z) ? [{ x: +o.x, z: +o.z }] : []; }

  // id, nom, phrase (écran), ou (où la trouver), bulles, quête, ligne du journal, utilisée(p), positions()
  var ACTS = [
    { id: "traces", nom: "Les empreintes", ou: "Dans l'herbe, un peu partout. Appuie sur E devant une empreinte.",
      phrase: "Chaque animal laisse une trace différente. On la compare avec le guide d'empreintes.",
      bulles: ["Regarde par terre quand tu marches dans l'herbe : les animaux laissent des empreintes.", "Appuie sur E devant une empreinte, puis compare-la avec le guide. Tu peux même suivre la piste jusqu'à l'animal !"],
      quete: "Cherche une empreinte dans l'herbe et appuie sur E dessus.", journal: "Camille m'a appris à lire les empreintes des animaux.",
      utilisee: function (p) { return nb(p.traces) > 0; }, pos: function () { return []; } },
    { id: "refuge", nom: "Mon refuge", ou: "Près de ta maison, à côté du panneau « Mon refuge ». Aussi dans le menu.",
      phrase: "Un coin de jardin à aménager (nichoir, mare, fleurs) pour attirer de vrais animaux de jardin.",
      bulles: ["Près de ta maison, il y a un coin de jardin vide. Tu peux l'aménager pour les petits animaux.", "Un nichoir, une petite mare, des fleurs sauvages... Chaque aménagement aide de vrais animaux. Ils viendront peu à peu !"],
      quete: "Va voir le panneau du refuge, près de ta maison.", journal: "Camille m'a montré le jardin refuge, près de ma maison.",
      utilisee: function (p) { return nb(p.refuge && p.refuge.pose) > 0 || nb(p.refuge && p.refuge.vus) > 0; }, pos: function () { return posLieu("refuge"); } },
    { id: "pepiniere", nom: "La pépinière", ou: "À l'ouest de ta maison : une table avec 6 pots. Aussi dans le menu « Ma pépinière ».",
      phrase: "On ramasse de vraies graines, on les plante dans des pots, on arrose, puis on replante les arbres.",
      bulles: ["À l'ouest de ta maison, il y a une table avec des pots. C'est la pépinière !", "En automne, ramasse des graines sous les arbres. Plante-les, arrose-les chaque jour, et replante le petit arbre quand il est prêt."],
      quete: "Va voir la table aux pots, à l'ouest de ta maison.", journal: "Camille m'a présenté la petite pépinière.",
      utilisee: function (p) { var q = p.pepiniere; return !!q && (somme(q.graines) > 0 || (Array.isArray(q.pots) && q.pots.some(Boolean)) || (Array.isArray(q.arbres) && q.arbres.length > 0) || nb(q.vues) > 0); }, pos: function () { return posLieu("pepiniere"); } },
    { id: "potager", nom: "Le potager", ou: "Près du tonneau d'eau de la pépinière : 4 petits carrés de terre.",
      phrase: "On sème de vrais légumes à la bonne saison, on arrose, puis on récolte.",
      bulles: ["Près de la pépinière, tu vois 4 carrés de terre : c'est le potager.", "Chaque saison a ses légumes : des radis au printemps, des tomates en été. Arrose une fois par jour, puis récolte !"],
      quete: "Va voir les 4 carrés du potager, près du tonneau d'eau.", journal: "Camille m'a montré le potager de saison.",
      utilisee: function (p) { var q = p.potager; return !!q && ((Array.isArray(q.carres) && q.carres.some(Boolean)) || somme(q.total) > 0 || somme(q.recoltes) > 0); }, pos: function () { return posLieu("potager"); } },
    { id: "abeilles", nom: "Les abeilles", ou: "Dans le pré, près du village : le panneau « Les pollinisateurs » et un coin de fleurs. Le rucher se regarde de loin.",
      phrase: "Abeilles, bourdons et papillons portent le pollen d'une fleur à l'autre. On les observe doucement, sans les toucher.",
      bulles: ["Dans le pré, près du village, des abeilles et d'autres insectes visitent les fleurs. Ils portent le pollen : c'est la pollinisation !", "Approche-toi doucement, sans courir, et appuie sur E. Pour la ruche, on regarde de loin avec Sacha, qui s'occupe des ruches."],
      quete: "Va voir le panneau des pollinisateurs, dans le pré près du village.", journal: "Camille m'a montré les abeilles et les fleurs du pré.",
      utilisee: function (p) { var q = p.abeilles; return !!q && (nb(q.vues) > 0 || (q.obs || 0) > 0 || !!q.rucher || nb(q.jeu) > 0 && ((q.jeu.n || 0) > 0)); }, pos: function () { return sauf(function () { return posDe(abeillesEssais().panneau); }, []); } },
    { id: "compost", nom: "Le compost et le tri", ou: "Près du potager : un bac en bois. La poubelle de tri est au village du pré.",
      phrase: "Les épluchures deviennent du terreau. La poubelle de tri apprend où va chaque déchet.",
      bulles: ["Les épluchures et les feuilles mortes ne sont pas perdues : elles deviennent du terreau dans le bac à compost.", "À côté, la poubelle de tri a 3 bacs. Si tu te trompes, ce n'est pas grave : on t'explique !"],
      quete: "Va voir le bac à compost, près du potager.", journal: "Camille m'a expliqué le compost et le tri.",
      utilisee: function (p) { var q = p.compost; return !!q && ((q.bac && q.bac.debut >= 0 && q.bac.debut != null) || somme(q.sac) > 0 || (q.terreau || 0) > 0 || (q.nbTerreau || 0) > 0 || (q.essais || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return posLieu("compost"); } },
    { id: "feu", nom: "Le feu de camp", ou: "Au village du pré, le soir (à partir de 18 h). Camille est assise à côté.",
      phrase: "Le soir, on s'assoit près du feu et Camille pose des questions sur ce que tu as noté dans ton carnet.",
      bulles: ["Le soir, au village du pré, on allume un petit feu de camp. Je suis toujours à côté : un adulte reste près du feu.", "Assieds-toi : je te poserai des questions sur ton carnet. Une erreur ne coûte rien !"],
      quete: "Va voir le feu de camp, au village du pré. Il s'allume le soir.", journal: "Camille m'a parlé du feu de camp du soir.",
      utilisee: function (p) { return !!p.feucamp && (p.feucamp.soirs || 0) > 0; }, pos: function () { return posLieu("feu"); } },
    { id: "musee", nom: "Le musée de la nature", ou: "Au village du pré : le bâtiment avec des colonnes. Appuie sur E devant la porte.",
      phrase: "4 salles avec des vitrines pour exposer tes photos, plantes, nuages, empreintes et créatures.",
      bulles: ["Au village du pré, un petit musée attend tes trouvailles : photos, plantes, nuages, empreintes...", "Il y a 4 salles. Tu choisis ce que tu exposes. Rien ne disparaît de ton album !"],
      quete: "Va jusqu'à la porte du musée, au village du pré.", journal: "Camille m'a montré le musée de la nature.",
      utilisee: function (p) { return !!p.musee && (p.musee.visites || 0) > 0; }, pos: function () { return posLieu("musee"); } },
    { id: "orientation", nom: "Les cartes au trésor", ou: "Lou t'attend (cherche le L sur la carte). Touche G pour ta carte au trésor.",
      phrase: "Lou donne des cartes au trésor. On suit la boussole et le soleil pour trouver un coffre.",
      bulles: ["As-tu rencontré Lou ? Elle connaît des chasses au trésor dans la nature.", "Avec sa carte, sa boussole et le soleil, tu trouveras un coffre. C'est une belle façon d'apprendre à t'orienter !"],
      quete: "Va dire bonjour à Lou. Cherche le L sur la carte.", journal: "Camille m'a parlé de Lou et de ses chasses au trésor.",
      utilisee: function (p) { var q = p.orientation; return !!q && (!!q.carte || nb(q.faites) > 0 || !!q.actuelle); }, pos: function () { return posLieu("lou"); } },
    { id: "nuages", nom: "Les nuages", ou: "N'importe où dehors : touche R (ou le bouton « Regarder le ciel »).",
      phrase: "On lève les yeux pour reconnaître les vrais nuages et ce qu'ils annoncent.",
      bulles: ["Lève les yeux ! Les nuages racontent le temps qu'il va faire.", "Regarde le ciel, puis choisis le nom du nuage que tu vois. Chaque nuage reconnu est noté dans ton carnet."],
      quete: function () { return "Appuie sur " + touche("ciel", "R") + " pour regarder le ciel et reconnaître un nuage."; }, journal: "Camille m'a appris à reconnaître les nuages.",
      utilisee: function (p) { return nb(p.nuages && p.nuages.reconnus) > 0; }, pos: function () { return []; } },
    { id: "etoiles", nom: "Les étoiles", ou: "La nuit, par temps clair : touche R (ou le bouton « Regarder le ciel »).",
      phrase: "La nuit, on reconnaît de vraies constellations et l'étoile Polaire, qui montre le nord.",
      bulles: ["La nuit, quand le ciel est clair, des étoiles apparaissent.", "Certaines forment de vraies constellations. L'étoile Polaire t'indique le nord. Pour de vrai, on observe avec un adulte, en s'habillant chaudement !"],
      quete: function () { return "Attends la nuit, par temps clair, puis appuie sur " + touche("ciel", "R") + " pour regarder les étoiles."; }, journal: "Camille m'a montré comment regarder les étoiles.",
      utilisee: function (p) { var q = p.etoiles; return !!q && (nb(q.reconnues) > 0 || !!q.polaire || nb(q.animaux) > 0); }, pos: function () { return []; } },
    { id: "maree", nom: "Les marées", ou: "Au port : le panneau des marées. Aussi dans le menu « Les marées ».",
      phrase: "La mer monte et descend. À marée basse, on découvre des flaques pleines de petits animaux.",
      bulles: ["Au port, la mer monte et descend deux fois par jour. Ce sont les marées.", "À marée basse, des flaques apparaissent sur la plage. Regarde les petits animaux sans les emporter, et reste loin de l'eau qui monte !"],
      quete: "Va voir le panneau des marées, au port.", journal: "Camille m'a expliqué les marées.",
      utilisee: function (p) { var q = p.maree; return !!q && (nb(q.vues) > 0 || !!q.regles); }, pos: function () { return posLieu("maree"); } },
    { id: "cycle", nom: "Les métamorphoses", ou: "Près de la mare de ton refuge ou au bord de l'étang, et sur les fleurs.",
      phrase: "On observe la grenouille, le papillon et la libellule changer au fil des saisons.",
      bulles: ["Une grenouille commence sa vie sous forme d'œuf, puis de têtard. Un papillon est d'abord une chenille !", "Approche-toi doucement d'une mare ou d'une fleur, puis appuie sur E : on regarde sans toucher."],
      quete: "Approche-toi doucement de la mare ou d'une fleur et appuie sur E pour observer.", journal: "Camille m'a parlé des métamorphoses.",
      utilisee: function (p) { return nb(p.cycle && p.cycle.vues) > 0 || nb(p.cycle && p.cycle.finis) > 0; }, pos: function () { return []; } },
    { id: "fetes", nom: "Les fêtes du village", ou: "Au village du pré : le panneau des fêtes. Une fête par saison.",
      phrase: "Une petite fête par saison : troc de graines, beau légume, feuilles, mangeoire pour les oiseaux.",
      bulles: ["Le village fait une petite fête à chaque saison !", "Le panneau des fêtes la prévient 3 jours avant. Il y a des jeux pour tout le monde."],
      quete: "Va voir le panneau des fêtes, au village du pré.", journal: "Camille m'a parlé des fêtes du village.",
      utilisee: function (p) { return !!p.fetes && ((p.fetes.nb || 0) > 0 || nb(p.fetes.faites) > 0); }, pos: function () { return sauf(function () { return posDe(fetesEssais().spot); }, []); } },
    { id: "ferme", nom: "La ferme", ou: "Près du village du pré : un enclos avec des poules, des lapins et une chèvre.",
      phrase: "On donne la bonne nourriture et de l'eau propre aux animaux de la ferme, une fois par jour.",
      bulles: ["Près du village, des animaux de ferme ont besoin de toi : des poules, des lapins et une chèvre.", "Chacun mange quelque chose de différent. Dominique t'expliquera. Une fois par jour, c'est suffisant !"],
      quete: "Va voir l'enclos de la ferme, près du village du pré.", journal: "Camille m'a présenté les animaux de la ferme.",
      utilisee: function (p) { var q = p.ferme; return !!q && ((q.total || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { var q = fermeEssais().pos; return Array.isArray(q) ? q.filter(function (o) { return o && isFinite(o.x); }) : posDe(q); }, []); } },
    { id: "meteo", nom: "La station météo", ou: "Près du village du pré : un petit abri blanc, une girouette et une manche à air.",
      phrase: "Une fois par jour, on relève la température, la pluie et le vent, et on les note dans le carnet.",
      bulles: ["Près du village, une petite station météo mesure le temps qu'il fait : un thermomètre, un pluviomètre, une girouette et une manche à air.", "Alix t'explique chaque instrument. Chaque jour, tu peux faire le relevé et suivre la semaine dans ton carnet. S'il y a de l'orage, on rentre !"],
      quete: "Va voir l'abri blanc de la station météo, près du village du pré.", journal: "Camille m'a montré la station météo.",
      utilisee: function (p) { var q = p.meteo; return !!q && ((q.n || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { return posDe(meteoEssais().pos); }, []); } },
    { id: "sol", nom: "Les petites bêtes du sol", ou: "Près du compost : une vieille planche et une pierre plate à soulever doucement.",
      phrase: "On soulève doucement une planche, on regarde les petites bêtes à la loupe, puis on la repose comme avant.",
      bulles: ["Près du compost, une vieille planche et une pierre plate cachent de petites bêtes : vers de terre, cloportes, escargots...", "Soulève-les doucement, regarde sans écraser ni emporter, puis repose tout comme avant. Et on se lave les mains après !"],
      quete: "Va voir la planche près du compost.", journal: "Camille m'a montré les petites bêtes du sol.",
      utilisee: function (p) { var q = p.sol; return !!q && ((q.lev || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { return posDe(solEssais().c); }, []); } },
    { id: "nocturne", nom: "La balade du soir", ou: "Près du village du pré : un panneau « Balade du soir » et Noa avec sa lampe rouge, à partir de 18 h.",
      phrase: "Le soir, avec Noa et une lampe rouge, on suit un petit sentier pour écouter et observer les animaux de la nuit.",
      bulles: ["Le soir, quand le jour baisse, une petite balade part du village avec Noa et sa lampe rouge. On écoute et on regarde les animaux de la nuit : hérisson, chouette, chauve-souris, renard...", "La nuit, on ne sort jamais sans adulte : c'est pour ça que Noa t'accompagne. On marche doucement, on reste sur le sentier et on ne touche à rien."],
      quete: "Va voir le panneau de la balade du soir, près du village du pré (on part à partir de 18 h).", journal: "Camille m'a parlé de la balade du soir avec Noa.",
      utilisee: function (p) { var q = p.nocturne; return !!q && (!!q.rencontre || nb(q.vues) > 0 || (q.nb || 0) > 0); }, pos: function () { return sauf(function () { return posDe(nocturneEssais().pos); }, []); } },
    { id: "mare", nom: "La mare et ses petites bêtes", ou: "Au bord de l'étang, au sud du pré : un petit ponton avec une épuisette et un bac blanc.",
      phrase: "Avec un adulte, on plonge doucement l'épuisette, on regarde les petites bêtes de l'eau à la loupe, puis on les remet dans l'eau.",
      bulles: ["Au bord de l'étang, un petit ponton, une épuisette et un bac blanc t'attendent : gerris, têtards, larves de libellule, escargots d'eau...", "On observe toujours avec un adulte, on ne se penche pas, on n'entre pas dans l'eau. On regarde quelques minutes, puis on remet toutes les bêtes dans l'eau, là où on les a prises !"],
      quete: "Va voir le ponton de l'étang, au sud du pré, avec un adulte.", journal: "Camille m'a montré les petites bêtes de la mare.",
      utilisee: function (p) { var q = p.mare; return !!q && ((q.n || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { return posDe(mareEssais().c); }, []); } },
    { id: "energie", nom: "Le moulin et l'éolienne", ou: "Près du village du pré : une éolienne, Morgan et trois lampadaires. Le moulin à eau est au bord de la rivière, au sud.",
      phrase: "L'eau qui coule et le vent font tourner des roues. On allume les lampes du village avec la bonne machine.",
      bulles: ["Près du village, une petite éolienne tourne quand il y a du vent. Plus loin, au bord de la rivière, un moulin à eau a une grande roue en bois.", "Morgan t'explique comment l'eau et le vent font tourner une roue, pour moudre le grain ou produire de l'électricité. Reste toujours loin d'une roue qui tourne !"],
      quete: "Va voir l'éolienne et Morgan, près du village du pré.", journal: "Camille m'a montré le moulin et l'éolienne.",
      utilisee: function (p) { var q = p.energie; return !!q && ((q.n || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { return posDe(energieEssais().eoli); }, []); } },
    { id: "arbre", nom: "Le grand chêne", ou: "Près du village du pré : un très vieux chêne, grand et large, qui change avec les saisons.",
      phrase: "On observe le chêne à chaque saison, on fait le tour de son tronc avec des enfants bras tendus et on repère ceux qui y vivent.",
      bulles: ["Près du village, il y a un très vieux chêne. Au printemps il a des bourgeons, en été un feuillage épais, en automne des glands, et en hiver ses branches sont nues.", "On l'observe à chaque saison et on note ce qu'on voit dans le carnet. On ne grimpe pas dans l'arbre et on n'arrache pas son écorce : on regarde doucement !"],
      quete: "Va voir le grand chêne, près du village du pré.", journal: "Camille m'a montré le grand chêne du village.",
      utilisee: function (p) { var q = p.arbre; return !!q && (!!q.tour || nb(q.saisons) > 0 || nb(q.hab) > 0); }, pos: function () { return sauf(function () { return posDe(arbreEssais().pos); }, []); } },
    { id: "atelier", nom: "L'atelier de réparation", ou: "Près du village du pré, un petit atelier ouvert, de jour. Charlie y aide à réparer des objets.",
      phrase: "On remet les étapes dans l'ordre et on choisit le bon outil pour réparer un objet au lieu de le jeter.",
      bulles: ["Près du village, il y a un petit atelier ouvert. Charlie y répare des objets cassés : un jouet, un vélo, un livre, un pull.", "Réparer, c'est garder un objet plus longtemps et jeter moins. Les outils, la colle et l'aiguille, c'est toujours avec un adulte !"],
      quete: "Va voir l'atelier de réparation, près du village du pré, de jour.", journal: "Camille m'a montré l'atelier de réparation.",
      utilisee: function (p) { var q = p.atelier; return !!q && ((q.n || 0) > 0 || nb(q.vues) > 0); }, pos: function () { return sauf(function () { return posDe(atelierEssais().centre); }, []); } },
    { id: "comptage", nom: "Le comptage des oiseaux", ou: "En hiver, de jour, près du village du pré : une mangeoire avec un petit panneau.",
      phrase: "On compte les petits oiseaux qui viennent manger en hiver, puis on compare avec ce qui est vraiment venu.",
      bulles: ["En hiver, il y a une mangeoire près du village. Des petits oiseaux viennent y manger : des mésanges, des rouges-gorges, des moineaux, des pinsons, des merles.", "On s'assoit sans bruit, à distance, et on touche le dessin de chaque oiseau qui arrive. Ensuite, on compare avec ce qui est vraiment venu. De vrais comptages d'oiseaux aident les scientifiques à savoir comment vont les oiseaux.", "On ne touche pas les oiseaux et on ne leur donne que de bonnes graines, jamais de pain. Et on ne les nourrit qu'en hiver, avec un adulte."],
      quete: "En hiver, de jour, va compter les oiseaux à la mangeoire du village.", journal: "Camille m'a montré le comptage des oiseaux.",
      utilisee: function (p) { var q = p.comptage; return !!q && ((q.n || 0) > 0 || nb(q.vues) > 0 || (Array.isArray(q.hist) && q.hist.length > 0)); }, pos: function () { return sauf(function () { return [].concat.apply([], comptageEssais().spots.map(function (s) { return posDe(s); })); }, []); } },
    { id: "biblio", nom: "La petite bibliothèque", ou: "Une petite cabane en bois, un peu à l'écart du village du pré. Regarde la carte : son icône est un livre ouvert.",
      phrase: "On lit de courts livres sur la nature avec des dessins, on écoute les pages, on apprend des mots nouveaux et on répond à 2 questions.",
      bulles: ["Un peu à l'écart du village, il y a une petite cabane en bois pleine de livres. C'est la petite bibliothèque !", "Il y a 7 livres de 4 pages : l'abeille, la goutte d'eau, le pain, les animaux de la nuit, les saisons, les étoiles et la Lune, et le ver de terre. Les mots soulignés s'expliquent d'un clic, et tu peux écouter chaque page.", "Les livres que tu as lus se rangent sur ton étagère « Mes lectures », dans le carnet. Tu peux les relire quand tu veux !"],
      quete: "Va voir la petite bibliothèque, la cabane en bois un peu à l'écart du village du pré.", journal: "Camille m'a montré la petite bibliothèque.",
      utilisee: function (p) { var q = p.biblio; return !!q && ((q.n || 0) > 0 || (q.lus && typeof q.lus === "object" && Object.keys(q.lus).length > 0)); }, pos: function () { return sauf(function () { return posDe(biblioEssais().centre); }, []); } },
    { id: "cadran", nom: "Le cadran solaire", ou: "Sur une place libre, un peu à l'écart du village du pré : un cadran en pierre avec un bâton. Regarde la carte : son icône est un rond jaune (D).",
      phrase: "On lit l'heure sur l'ombre d'un bâton, on apprend pourquoi l'ombre bouge, et on joue à « Quelle heure est-il ? ».",
      bulles: ["Près du village, il y a un cadran solaire : un cadran en pierre avec un bâton planté au milieu. L'ombre du bâton tourne pendant la journée et montre l'heure !", "Pourquoi l'ombre bouge-t-elle ? Parce que la Terre tourne sur elle-même, et le Soleil semble se déplacer dans le ciel. Le matin et le soir, l'ombre est longue ; vers midi, elle est la plus courte.", "Il n'y a pas d'ombre la nuit, ni quand le ciel est couvert. Et attention : on ne regarde jamais le Soleil, seulement l'ombre sur le sol !"],
      quete: "Va voir le cadran solaire, un peu à l'écart du village du pré, de jour.", journal: "Camille m'a montré le cadran solaire.",
      utilisee: function (p) { var q = p.cadran; return !!q && ((q.n || 0) > 0 || (q.jeux || 0) > 0 || nb(q.expl) > 0); }, pos: function () { return sauf(function () { return posDe(cadranEssais().spot); }, []); } },
    { id: "pont", nom: "Les ponts du ruisseau", ou: "Sur une place libre près du village du pré : un petit ruisseau et un petit pont de bois. Regarde la carte : son icône est un pont (Y).",
      phrase: "On construit un petit pont de carton, de bois ou de ficelle, on pose des poids un par un et on voit comment le pont plie et tient.",
      bulles: ["Près du village, un petit ruisseau passe sous un petit pont de bois. À côté, tu peux jouer à l'atelier des ponts !", "Tu choisis une forme (une planche, un arc, des triangles ou des câbles) et un matériau, puis tu poses des poids sur une petite voiture. Des flèches rouges montrent ce qui se serre, des flèches bleues ce qui s'étire.", "Pour de vrai, on ne joue pas sur un pont qui n'est pas fait pour ça, et au bord de l'eau on reste toujours avec un adulte."],
      quete: "Va voir le petit pont de bois sur le ruisseau, près du village du pré.", journal: "Camille m'a montré les ponts du ruisseau.",
      utilisee: function (p) { var q = p.ponts; return !!q && ((q.n || 0) > 0 || nb(q.ok) > 0 || nb(q.expl) > 0); }, pos: function () { return sauf(function () { return posDe(pontEssais().spot); }, []); } },
  ];
  var PAR_ID = {}; ACTS.forEach(function (a) { PAR_ID[a.id] = a; });

  // ---------- données ----------
  function donnees() {
    try {
      if (typeof partie === "undefined" || !partie) return null;
      var d = partie.decouverte;
      if (!d || typeof d !== "object" || Array.isArray(d)) {
        d = partie.decouverte = { v: 1, vues: {}, quete: null, queteDebut: 0, der: 0, fin: {} };
        // ancienne partie : ce qui est déjà utilisé est déjà connu, sans aucun message
        ACTS.forEach(function (a) { if (sauf(function () { return a.utilisee(partie); }, false)) d.vues[a.id] = 1; });
        d.der = secondes();
      }
      if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
      if (!d.fin || typeof d.fin !== "object" || Array.isArray(d.fin)) d.fin = {};
      if (typeof d.der !== "number" || !isFinite(d.der)) d.der = 0;
      if (typeof d.queteDebut !== "number" || !isFinite(d.queteDebut)) d.queteDebut = 0;
      if (d.quete && !PAR_ID[d.quete]) d.quete = null;
      return d;
    } catch (e) { return null; }
  }
  function secondes() { return sauf(function () { return typeof partie.secondes === "number" && isFinite(partie.secondes) ? partie.secondes : 0; }, 0); }
  function etatJeu() { return sauf(function () { return etat; }, null); }
  function conseilsOui() { return sauf(function () { return reglages.conseils !== false; }, true); }
  function joueurPos() { return sauf(function () { return joueur.position; }, null); }
  function distance(a) {
    var jp = joueurPos(); if (!jp) return null;
    var l = a.pos(), m = null;
    for (var i = 0; i < l.length; i++) { var d = Math.hypot(l[i].x - jp.x, l[i].z - jp.z); if (m === null || d < m) m = d; }
    return m;
  }
  function texteQuete(a) { return TOUCHES_T(typeof a.quete === "function" ? a.quete() : a.quete); }
  function TOUCHES_T(t) { return sauf(function () { return TOUCHES.texte(t); }, t); }
  function sauver_() { sauf(function () { sauver(); }); }

  // ---------- bandeau de quête ----------
  var bandeau = null;
  function css() {
    if (document.getElementById("dc_style")) return;
    var s = document.createElement("style"); s.id = "dc_style";
    s.textContent = [
      "#dc_quete{position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:28;max-width:min(520px,calc(100% - 32px));background:rgba(255,251,230,.95);color:#1f2a1f;border:3px solid #e2b23a;border-radius:14px;padding:8px 14px;font:600 15px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;pointer-events:none;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.25)}",
      "#dc_quete small{display:block;font-weight:500;opacity:.8}",
      "#dc_fond{position:fixed;inset:0;z-index:60;background:rgba(10,20,10,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f}",
      "#dc_boite{background:#fffdf4;border-radius:16px;padding:18px 20px;width:100%;max-width:640px;max-height:92vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4)}",
      "#dc_boite h2{margin:0 0 4px;font-size:24px}",
      "#dc_boite .dc_sous{opacity:.75;font-size:14px;margin-bottom:10px}",
      ".dc_act{border:2px solid #d9cfa0;border-radius:12px;padding:10px 12px;margin:8px 0;background:#fff}",
      ".dc_act b{font-size:17px}",
      ".dc_act .dc_ou{display:block;margin-top:4px;font-size:14px;color:#4a5a46}",
      ".dc_act .dc_ok{float:right;font-size:13px;background:#dff0d8;color:#2b5d27;border-radius:10px;padding:2px 8px;font-weight:700}",
      "#dc_boite .dc_ligne{display:flex;align-items:center;gap:10px;margin:12px 0 6px;flex-wrap:wrap}",
      "#dc_boite select{font:inherit;padding:6px 8px;border-radius:8px;min-height:40px}",
      "#dc_boite .dc_btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}",
      "#dc_boite button{font:inherit;font-weight:700;border:none;border-radius:10px;min-height:44px;padding:8px 18px;cursor:pointer;background:#2f7a2b;color:#fff}",
      "#dc_boite button.dc_2{background:#e8e2c8;color:#1f2a1f}",
      "#dc_boite button:focus-visible,#dc_boite select:focus-visible{outline:3px solid #1b6fd1;outline-offset:2px}",
      "@media (max-width:560px){#dc_quete{font-size:14px;top:auto;bottom:190px;max-width:calc(100% - 120px)}#dc_boite{padding:14px}}",
    ].join("");
    document.head.appendChild(s);
  }
  function majBandeau() {
    var d = donnees(), voir = !!(d && d.quete && conseilsOui() && etatJeu() === "pre");
    if (!voir) { if (bandeau) { bandeau.remove(); bandeau = null; } return; }
    var a = PAR_ID[d.quete]; css();
    if (!bandeau) { bandeau = document.createElement("div"); bandeau.id = "dc_quete"; bandeau.setAttribute("role", "status"); document.body.appendChild(bandeau); }
    var m = distance(a), t = "<span aria-hidden='true'>🧭</span> Quête : " + esc(texteQuete(a));
    if (m !== null && isFinite(m) && m > ARRIVEE) t += "<small>Encore environ " + Math.round(m / 5) * 5 + " m</small>";
    if (bandeau.innerHTML !== t) bandeau.innerHTML = t;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- déroulement ----------
  var encours = false;
  function terminerQuete(d, a, avecPrix) {
    d.fin[a.id] = 1; d.quete = null;
    if (avecPrix) {
      sauf(function () { partie.pieces = (partie.pieces || 0) + 10; majEquipe(); });
      sauf(function () { sonEffet("piece"); });
      sauf(function () { messageTemporaire("Bravo ! Quête finie : " + a.nom + ". +10 pièces", 4500); });
    }
    sauver_(); majBandeau();
  }
  function presenter(a) {
    var d = donnees(); if (!d || encours) return;
    encours = true;
    var lignes = ["Coucou ! C'est Camille. Je voudrais te montrer quelque chose : " + a.nom.toLowerCase() + "."].concat(a.bulles.slice(0, 2).map(function (t) { return TOUCHES_T(t); }));   // 3 bulles au plus
    var fin = function () {
      encours = false;
      d = donnees(); if (!d) return;
      d.vues[a.id] = 1; d.der = secondes(); d.queteDebut = secondes(); d.quete = a.id;
      sauf(function () { ajouterAuJournal(a.journal); });
      sauver_(); majBandeau();
    };
    try { dialogue(GUIDE, lignes, fin); } catch (e) { fin(); }
  }
  function verifier() {
    var d = donnees(); if (!d || encours) return;
    var e = etatJeu(), s = secondes();
    // ce que le joueur utilise déjà est connu (jamais re-présenté)
    var change = false;
    ACTS.forEach(function (a) { if (!d.vues[a.id] && sauf(function () { return a.utilisee(partie); }, false)) { d.vues[a.id] = 1; change = true; } });
    if (change) sauver_();
    // quête en cours
    if (d.quete) {
      var q = PAR_ID[d.quete], m = distance(q);
      if (sauf(function () { return q.utilisee(partie); }, false) || (m !== null && m < ARRIVEE)) terminerQuete(d, q, true);
      else if (s - d.queteDebut > ABANDON || s < d.queteDebut) terminerQuete(d, q, false);
    }
    majBandeau();
    if (!conseilsOui() || e !== "pre") return;
    if (sauf(function () { return !!grotteActive; }, false)) return;
    if (sauf(function () { return !!conseilsEtat().bulle; }, false)) return;
    if (sauf(function () { return conseilsEtat().depuis < 4; }, false)) return;   // Codeur 152 : Camille attend 4 s après la fermeture d'un conseil (jamais l'un sur l'autre)
    if (s < PREMIERE) return;
    // toute première présentation = toujours les pistes ; « par proximité » seulement après (anciennes parties : inchangé)
    var premiereFaite = !!d.vues.traces || nb(d.vues) > 0;
    var suivante = null, proche = null;
    for (var i = 0; i < ACTS.length; i++) {
      var a = ACTS[i]; if (d.vues[a.id]) continue;
      if (!suivante) suivante = a;
      if (!proche && premiereFaite && s - d.der >= ENTRE_PROCHE) { var dd = distance(a); if (dd !== null && dd < PROCHE) proche = a; }
    }
    if (proche && (!d.quete || d.quete === proche.id)) return presenter(proche);
    if (suivante && !d.quete && s - d.der >= ENTRE) presenter(suivante);
  }
  setInterval(function () { try { verifier(); } catch (e) { /* ne gêne jamais le jeu */ } }, 1000);

  // ---------- l'écran « Ce que je peux faire au village » ----------
  var fenetre = null, etatAvant = null;
  function clavier(ev) {
    if (!fenetre) return;
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); fermer(); return; }
    if (ev.key === "Tab") { var f = Array.prototype.slice.call(fenetre.querySelectorAll("button,select")); if (f.length) { var i = f.indexOf(document.activeElement); ev.preventDefault(); ev.stopPropagation(); f[(i + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return; } }
    ev.stopPropagation();   // le jeu ne réagit pas
  }
  function clavierHaut(ev) { if (fenetre) ev.stopPropagation(); }
  function fermer() {
    if (!fenetre) return;
    window.removeEventListener("keydown", clavier, true); window.removeEventListener("keyup", clavierHaut, true);
    sauf(function () { VOIX.arreter(); });
    fenetre.remove(); fenetre = null;
    sauf(function () { etat = etatAvant; });
  }
  function texteListe() {
    var d = donnees(), vues = ACTS.filter(function (a) { return d && d.vues[a.id]; });
    return vues.map(function (a) { return a.nom + ". " + a.phrase + " " + TOUCHES_T(a.ou); }).join(" ");
  }
  function dessiner() {
    var d = donnees(), b = fenetre.firstChild, vues = ACTS.filter(function (a) { return d && d.vues[a.id]; });
    var h = "<h2>Ce que je peux faire au village</h2><div class='dc_sous'>" + vues.length + " activité" + (vues.length > 1 ? "s" : "") + " sur " + ACTS.length + ". Camille t'en montre une nouvelle de temps en temps.</div>";
    if (!vues.length) h += "<p>Camille ne t'a encore rien présenté. Continue à te promener : elle viendra te voir bientôt !</p>";
    vues.forEach(function (a) {
      var ok = sauf(function () { return a.utilisee(partie); }, false);
      h += "<div class='dc_act'>" + (ok ? "<span class='dc_ok'>Déjà essayé</span>" : "") + "<b>" + esc(a.nom) + "</b><br>" + esc(a.phrase) + "<span class='dc_ou'>Où : " + esc(TOUCHES_T(a.ou)) + "</span></div>";
    });
    h += "<div class='dc_ligne'><label for='dc_cons'><b>Montrer les conseils</b></label><select id='dc_cons'><option value='oui'>Oui</option><option value='non'>Non</option></select></div>";
    h += "<div class='dc_btns'>" + (sauf(function () { return VOIX.actif(); }, false) && vues.length ? "<button type='button' class='dc_2' id='dc_lire'>🔊 Écouter</button>" : "") + "<button type='button' id='dc_ferme'>Retour au jeu</button></div>";
    b.innerHTML = h;
    var sel = b.querySelector("#dc_cons"); sel.value = conseilsOui() ? "oui" : "non";
    sel.addEventListener("change", function () {
      var oui = sel.value === "oui";
      sauf(function () { reglages.conseils = oui; localStorage.setItem("nouveau-jeu-reglages-1", JSON.stringify(Object.assign({}, JSON.parse(localStorage.getItem("nouveau-jeu-reglages-1") || "{}"), { conseils: oui }))); });
    });
    b.querySelector("#dc_ferme").addEventListener("click", fermer);
    var l = b.querySelector("#dc_lire"); if (l) l.addEventListener("click", function () { sauf(function () { VOIX.lire(texteListe(), { force: true }); }); });
    b.scrollTop = 0; b.querySelector("#dc_ferme").focus();
  }
  window.fermerDecouverte = fermer;
  window.ouvrirDecouverte = function () {
    if (fenetre) return;
    css();
    sauf(function () { etatAvant = typeof etat === "undefined" ? null : etat; etat = "decouverte"; });
    sauf(function () { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; });
    fenetre = document.createElement("div"); fenetre.id = "dc_fond";
    fenetre.innerHTML = "<div id='dc_boite' role='dialog' aria-modal='true' aria-label='Ce que je peux faire au village'></div>";
    document.body.appendChild(fenetre);
    window.addEventListener("keydown", clavier, true); window.addEventListener("keyup", clavierHaut, true);
    fenetre.addEventListener("click", function (ev) { if (ev.target === fenetre) fermer(); });
    dessiner();
  };
  window.decouverteEssais = function () { return { acts: ACTS.map(function (a) { return a.id; }), donnees: donnees(), verifier: verifier, quete: bandeau ? bandeau.textContent : "", encours: encours, ouverte: !!fenetre }; };
})();
