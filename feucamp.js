// feucamp.js : LE FEU DE CAMP DU SOIR (A-FAIRE, Codeur 106).
// Le soir (de 18 h à 5 h 30 du jeu), au village du pré, un petit feu de camp : flammes basses, entouré de pierres, un adulte du village (Camille)
// est assis à côté. Le joueur s'assoit (E). Camille pose 3 questions vraies et simples, tirées UNIQUEMENT de ce que le joueur a déjà noté dans son
// carnet (pistes, nuages, étoiles, herbier, bord de mer, métamorphoses) ; s'il n'a presque rien noté, des questions très simples sur la nature.
// 3 ou 4 choix mélangés ; une erreur ne coûte rien : on lit l'explication. Petite récompense une fois par soir (ligne au journal).
// Puis « Bonne nuit ! » et, au choix, « Dormir jusqu'au matin » : l'heure passe à 6 h 48 du matin suivant, le numéro du jour (ambiance.jour : saisons,
// calendrier, métamorphoses) avance d'un jour si on passe minuit, le temps de jeu (partie.secondes : pépinière) avance du même temps ; les marées
// ne dépendent que de l'heure, elles suivent seules.
// Rappel dit à voix haute et écrit : en vrai on ne fait jamais de feu sans adulte.
// Légèreté : 1 groupe d'une quinzaine de petits maillages (formes et matières partagées), pas de lumière dynamique (une lueur dessinée),
// animation seulement quand le feu est visible, à moins de 150 m ; « Réduire les mouvements » : flammes figées.
// INTERFACE (globales, toutes appelées avec « typeof ») :
//   construireFeucamp(scene, monde)  une fois (après construireCycle) ; majFeucamp(dt, t, joueurPos) ; feucampProche(p) -> null ou { texte, faire }
//   ouvrirFeucamp()  ouvre l'échange (pour les essais) ; feucampEssais() petit résumé ; feucampNb(partie) nombre de soirées
// DONNÉES : partie.feucamp = { dernier: numéro de la dernière soirée récompensée, soirs: nombre, bonnes: nombre }. Les anciennes parties n'ont rien : créé
//   à la demande et vérifié ; rien n'est dessiné d'après la partie (le feu ne dépend que de l'heure), donc rien à restaurer après un rechargement.
"use strict";
(function () {

const PIECES = 20, VOISIN = 4.6;
const F = { pret: false, groupe: null, flammes: [], lueur: null, sol: null, pos: null, visible: false, derniere: 0, allume: false };

// ---------- petits outils ----------
function f_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function f_sauf(g) { try { return g(); } catch (e) { return undefined; } }
function f_msg(t, ms) { f_sauf(() => messageTemporaire(t, ms || 4500)); }
function f_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function f_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function f_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function f_heure() { try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function f_jour() { try { return typeof ambiance.jour === "number" ? ambiance.jour : 0; } catch (e) { return 0; } }
function f_soir() { const h = f_heure(); return h >= 18 || h < 5.5; }       // on peut s'asseoir
function f_allume() { const h = f_heure(); return h >= 17.5 || h < 6; }     // les flammes sont visibles
function f_numeroSoir() { return f_heure() >= 12 ? f_jour() : f_jour() - 1; }
function f_melanger(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }

function f_init(p) {
  p = p || f_partie(); if (!p) return null;
  let o = p.feucamp;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.feucamp = {};
  if (!isFinite(o.dernier)) o.dernier = -99999; else o.dernier = Math.floor(o.dernier);
  o.soirs = isFinite(o.soirs) ? Math.max(0, Math.min(99999, Math.floor(o.soirs))) : 0;
  o.bonnes = isFinite(o.bonnes) ? Math.max(0, Math.min(999999, Math.floor(o.bonnes))) : 0;
  return o;
}
function feucampNb(p) { const o = f_init(p); return o ? o.soirs : 0; }

// ---------- les questions ----------
// Une question : { q, ok, faux: [3 mauvais choix], expl }. Les banques sont indexées par ce que le carnet contient.
function Q(q, ok, faux, expl) { return { q, ok, faux, expl }; }
const B_TRACES = {
  lievre: Q("Tu as suivi la piste d'un lièvre. À quoi lui servent ses longues pattes arrière ?", "À courir très vite et à bondir", ["À nager sous l'eau", "À grimper aux arbres", "À creuser de profonds tunnels"], "Le lièvre n'a pas de terrier : il se cache dans l'herbe, et si on le dérange, ses longues pattes arrière le font filer à plus de 60 kilomètres à l'heure."),
  chevreuil: Q("Les empreintes du chevreuil ont deux pointes, comme deux petits sabots. Que mange le chevreuil ?", "Des feuilles, des bourgeons et des herbes", ["Des poissons", "De la viande", "Des cailloux"], "Le chevreuil est un animal végétarien : il broute des feuilles, des bourgeons, des herbes et des baies."),
  ecureuil: Q("Où l'écureuil cache-t-il ses noisettes ?", "Il les enterre à plusieurs endroits", ["Il les jette dans l'eau", "Il les garde toutes dans sa bouche", "Il les donne aux chevreuils"], "L'écureuil enterre ses provisions à plusieurs endroits. Il en oublie souvent quelques-unes, et de nouveaux arbres peuvent pousser à partir de ces graines oubliées."),
  castor: Q("Que fait le castor avec ses grandes dents ?", "Il coupe des branches pour sa hutte et son barrage", ["Il perce la glace pour pêcher", "Il casse des cailloux pour les manger", "Il creuse des trous dans les plages"], "Les dents du castor poussent toute sa vie : en rongeant le bois, il les use juste ce qu'il faut. Avec les branches, il construit sa hutte et son barrage."),
  loutre: Q("Pourquoi la loutre a-t-elle une fourrure très épaisse ?", "Pour garder son corps au chaud dans l'eau froide", ["Pour faire peur aux autres animaux", "Pour pouvoir voler", "Pour mieux creuser la terre"], "La fourrure de la loutre est très dense : elle retient de l'air qui l'isole du froid, et c'est ce qui lui permet de nager même quand l'eau est fraîche."),
  mouette: Q("Les traces de mouette montrent trois doigts reliés par une petite peau. À quoi sert cette peau ?", "À nager", ["À creuser le sable", "À mieux attraper les poissons avec les doigts", "À faire du bruit en marchant"], "Cette petite peau entre les doigts s'appelle une palmure : elle fait de la patte une petite pagaie. Le canard aussi a les pattes palmées."),
  marmotte: Q("Que fait la marmotte pendant l'hiver ?", "Elle dort dans son terrier presque tout l'hiver", ["Elle voyage vers la mer", "Elle cherche des graines dans la neige", "Elle nage dans les rivières"], "Quand il fait froid et qu'il n'y a plus d'herbe, la marmotte hiberne : son cœur et sa respiration ralentissent beaucoup, et elle vit sur la graisse qu'elle a mise en réserve."),
  renard: Q("Quand le renard chasse-t-il surtout ?", "Le soir et la nuit", ["Seulement en plein midi", "Seulement l'hiver", "Jamais : il ne mange que des fruits"], "Le renard chasse surtout au crépuscule et la nuit. Il mange des petits animaux comme les mulots, des insectes, et aussi des fruits."),
  loup: Q("Comment vivent les loups ?", "En groupe, qu'on appelle une meute", ["Toujours tout seuls", "Dans un nid sur les arbres", "Dans les mares"], "Les loups vivent en famille, la meute. Ils se parlent par des petits cris et des hurlements, et ils s'occupent ensemble des louveteaux."),
  sanglier: Q("Pourquoi le sanglier retourne-t-il la terre avec son groin ?", "Pour trouver des racines, des vers et des glands", ["Pour construire un nid", "Pour attraper des poissons", "Pour faire de la musique"], "Le sanglier mange presque de tout : racines, glands, vers, insectes. Son groin très fort et sensible retourne la terre à la recherche de nourriture."),
  hermine: Q("Que se passe-t-il pour le pelage de l'hermine, dans les endroits où il neige l'hiver ?", "Il devient tout blanc", ["Il devient rouge vif", "Il tombe complètement", "Il ne change jamais"], "Dans les régions froides, l'hermine devient blanche en hiver, avec le bout de la queue noir. C'est un bon camouflage dans la neige."),
  blaireau: Q("Où vit le blaireau ?", "Dans un terrier qu'il creuse lui-même", ["Dans un nid au sommet d'un arbre", "Dans l'eau d'une rivière", "Il n'a jamais d'abri"], "Le blaireau creuse de grands terriers avec plusieurs entrées et des chambres tapissées d'herbe sèche. Il sort surtout la nuit."),
  suricate: Q("Que fait un suricate debout sur ses pattes arrière, qui regarde au loin ?", "Il fait le guet pour prévenir les autres", ["Il danse", "Il cherche l'eau", "Il dort"], "Dans un groupe de suricates, l'un d'eux monte la garde et prévient les autres d'un petit cri si un danger approche, pendant que les autres cherchent à manger."),
  chouette: Q("Que contient une pelote de chouette ?", "Les os et les poils qu'elle n'a pas pu digérer", ["Des œufs", "Des graines de fleurs", "De la laine pour son nid"], "La chouette avale ses proies en entier. Ce qu'elle ne digère pas (os, poils, plumes) forme une petite boule qu'elle recrache : une pelote. Elle montre ce que la chouette a mangé."),
  oiseau: Q("Que peut-on faire pour aider les petits oiseaux en hiver ?", "Leur laisser de l'eau propre et un coin tranquille", ["Les attraper pour les réchauffer", "Leur donner du chocolat", "Les chasser du jardin"], "Les petits oiseaux ont besoin d'eau propre et d'un endroit tranquille. Avec un adulte, on peut aussi leur mettre des graines pour oiseaux. On les observe de loin, sans les attraper."),
};
const B_NUAGES = {
  cumulus: Q("Quel nuage ressemble à de gros morceaux de coton blanc, souvent quand il fait beau ?", "Le cumulus", ["Le cirrus", "Le stratus", "Le cumulonimbus"], "Le cumulus est un nuage de beau temps, avec un dessus bombé et un dessous plat. S'il grossit très haut, il peut devenir un cumulonimbus."),
  cirrus: Q("Quel nuage est fait de fins filaments très hauts, composés de petits cristaux de glace ?", "Le cirrus", ["Le cumulus", "Le stratus", "Le cumulonimbus"], "Le cirrus est un nuage très haut et très fin, fait de cristaux de glace. Il annonce parfois que le temps va changer."),
  stratus: Q("Quel nuage forme un grand voile gris, bas, qui peut donner un ciel tout gris ou de la bruine ?", "Le stratus", ["Le cirrus", "Le cumulus", "Le cumulonimbus"], "Le stratus ressemble à un brouillard qui flotte un peu au-dessus du sol : il couvre tout le ciel et le rend gris."),
  cumulonimbus: Q("Quel nuage très haut, comme une montagne sombre, peut apporter l'orage ?", "Le cumulonimbus", ["Le cirrus", "Le stratus", "Le cumulus"], "Le cumulonimbus est un très gros nuage d'orage. En cas d'orage, on se met à l'abri dans un bâtiment, jamais sous un arbre isolé."),
};
const B_ETOILES = {
  polaire: Q("L'étoile Polaire montre à peu près quelle direction ?", "Le nord", ["Le sud", "L'est", "L'ouest"], "L'étoile Polaire est presque exactement au-dessus du nord : elle bouge très peu dans le ciel pendant que les autres étoiles tournent autour. Elle aide à s'orienter la nuit."),
  "grande-ourse": Q("Pour trouver la Polaire avec la Grande Ourse, on prolonge l'écart entre deux étoiles du bord de la « casserole ». Combien de fois ?", "5 fois", ["2 fois", "10 fois", "20 fois"], "On prend l'écart entre les deux étoiles du bord de la casserole, on le prolonge environ 5 fois, et on arrive à la Polaire."),
  "petite-ourse": Q("Que sait-on de l'étoile Polaire ?", "Elle bouge très peu dans le ciel", ["C'est l'étoile la plus brillante du ciel", "Elle change de place toutes les heures", "Elle n'existe que l'été"], "La Polaire n'est pas la plus brillante, mais elle ne bouge presque pas : c'est pour ça qu'elle sert de repère."),
  cassiopee: Q("Cassiopée dessine une grande lettre dans le ciel. Laquelle ?", "Un W", ["Un A", "Un O", "Un T"], "Cassiopée forme un grand W (ou un M, selon l'heure de la nuit). Elle se trouve de l'autre côté de la Polaire par rapport à la Grande Ourse."),
  orion: Q("Orion a trois étoiles alignées au milieu. Comment les appelle-t-on ?", "La ceinture", ["La couronne", "Le chapeau", "Le pied"], "Les trois étoiles alignées d'Orion forment sa ceinture. À côté, Bételgeuse est orangée et Rigel est bleutée : les étoiles n'ont pas toutes la même couleur."),
};
const B_HERBIER = {
  coquelicot: Q("De quelle couleur sont les pétales du coquelicot, fins comme du papier ?", "Rouge", ["Bleu", "Noir", "Vert"], "Le coquelicot a des pétales rouges très fragiles. Il pousse dans les champs et au bord des chemins, et ses fleurs tombent vite quand on les cueille."),
  trefle: Q("Combien de petites feuilles a le plus souvent un trèfle ?", "Trois", ["Une", "Sept", "Douze"], "Le trèfle a le plus souvent trois petites feuilles. Un trèfle à quatre feuilles est très rare : c'est amusant d'en trouver un, mais c'est juste une petite variation de la plante."),
  paquerette: Q("Que fait la pâquerette le soir, ou quand le ciel est sombre ?", "Ses fleurs se referment", ["Elle change de couleur", "Elle s'enfonce dans la terre", "Elle se met à pousser très vite"], "La pâquerette se referme le soir et par temps sombre, puis s'ouvre au soleil. Son nom vient de Pâques, car elle fleurit souvent à cette époque."),
  nenuphar: Q("Les feuilles du nénuphar flottent sur l'eau. Où sont ses racines ?", "Dans la vase, au fond de l'eau", ["Elle n'en a pas du tout", "Dans l'air", "Sur les rives, très loin"], "Une longue tige relie la feuille flottante aux racines, plantées dans la vase. Les grenouilles aiment se poser sur les feuilles."),
  roseau: Q("À quoi servent les roseaux aux oiseaux de l'étang ?", "À cacher leur nid", ["À fabriquer de la glace", "À faire de l'ombre aux poissons", "À rien du tout"], "Des oiseaux comme la rousserolle accrochent leur nid aux tiges de roseaux, bien cachés. Les roseaux nettoient aussi un peu l'eau."),
  tournesol: Q("Que font les jeunes tournesols dans la journée ?", "Ils se tournent vers le soleil", ["Ils se couchent sur le sol", "Ils s'enfoncent dans la terre", "Ils changent de couleur"], "Les jeunes tournesols suivent le soleil avec leur tête, du matin au soir. Quand la fleur est grande, elle reste tournée vers l'est."),
  ble: Q("Avec quoi fabrique-t-on la farine du pain ?", "Avec les grains du blé", ["Avec les racines du blé", "Avec les fleurs de la pâquerette", "Avec des feuilles de chêne"], "On écrase les grains de blé pour faire la farine, puis le boulanger fait la pâte et la cuit en pain."),
  lavande: Q("Quels insectes aiment beaucoup les fleurs de lavande ?", "Les abeilles et les bourdons", ["Les libellules", "Les fourmis rouges", "Aucun"], "Les abeilles butinent le nectar de la lavande et en font un miel parfumé. Les fleurs sentent bon, c'est ce qui attire aussi les papillons."),
  fucus: Q("À quoi servent les petites bulles d'air du fucus ?", "À le faire flotter dans l'eau", ["À faire du bruit", "À attraper des crabes", "À rien"], "Les bulles d'air flottent et gardent l'algue dressée vers la lumière. Le fucus s'accroche aux rochers par un crampon, pas par des racines."),
  oyat: Q("À quoi sert l'oyat, cette herbe des dunes ?", "Ses racines retiennent le sable", ["Il donne des fruits sucrés", "Il fait fuir les crabes", "Il fait pousser la mer"], "Les longues racines de l'oyat tiennent le sable en place, et le vent n'emporte pas toute la dune. On évite de marcher dessus."),
  epicea: Q("Que cache un cône d'épicéa ?", "Des graines", ["Des fleurs", "Un petit animal", "De l'eau"], "Les cônes protègent les graines. Quand il fait sec, les écailles s'ouvrent et libèrent les graines qui volent au vent."),
  chene: Q("Quel fruit donne le chêne ?", "Le gland", ["La noix", "La châtaigne", "La cerise"], "Les glands nourrissent les écureuils, les geais et les sangliers. Un gland peut devenir un grand chêne, mais cela prend très longtemps."),
  mousse: Q("Où la mousse pousse-t-elle le mieux ?", "Dans un endroit humide et ombragé", ["Sur le sable brûlant", "Au sommet des nuages", "Seulement dans l'eau salée"], "La mousse aime l'humidité et l'ombre. Elle n'a pas de vraies racines : elle boit l'eau avec toute sa surface."),
  "lichen-jaune": Q("Un lichen est fait de deux êtres vivants qui vivent ensemble : un champignon et...", "Une algue minuscule", ["Un petit insecte", "Une fleur", "Un poisson"], "Le champignon protège l'algue, et l'algue fabrique de la nourriture avec la lumière. Les lichens poussent très lentement sur les pierres."),
  fougere: Q("Une fougère fait-elle des fleurs ?", "Non, elle fait de minuscules spores sous ses feuilles", ["Oui, de grandes fleurs rouges", "Oui, mais seulement l'hiver", "Elle fait des fruits sucrés"], "Les fougères n'ont ni fleurs ni graines : elles ont des spores, de minuscules grains, sous leurs feuilles."),
  edelweiss: Q("Pourquoi l'edelweiss est-elle couverte de petits poils blancs ?", "Pour se protéger du froid et du vent", ["Pour attirer les poissons", "Pour faire peur aux oiseaux", "Pour faire de l'ombre aux pierres"], "Les poils de l'edelweiss la protègent du froid, du vent et du soleil fort, en haute montagne. Elle est rare : on la regarde sans la cueillir."),
};
const B_MAREE = {
  crabe: Q("Comment marche le crabe vert ?", "De côté", ["En reculant seulement", "Sur deux pattes", "Il ne marche jamais"], "Les pattes du crabe se plient sur les côtés, alors il avance de côté. Il change de carapace en grandissant."),
  etoile: Q("Combien de bras a le plus souvent une étoile de mer ?", "Cinq", ["Trois", "Huit", "Douze"], "La plupart des étoiles de mer ont cinq bras. Dessous, elles ont des centaines de petits pieds mous qui les aident à glisser."),
  bigorneau: Q("Le bigorneau est un petit...", "Escargot de mer", ["Poisson", "Crabe", "Ver"], "Le bigorneau est un escargot de mer. Quand la mer se retire, il ferme sa coquille avec un petit couvercle."),
  anemone: Q("L'anémone de mer ressemble à une fleur. Est-ce une plante ?", "Non, c'est un animal", ["Oui, une plante d'eau salée", "Oui, une algue", "Non, c'est une pierre"], "L'anémone de mer est un animal : elle attrape de minuscules proies avec ses tentacules. Quand la mer se retire, elle se replie."),
  crevette: Q("Que fait la crevette grise pour se cacher ?", "Elle s'enfouit dans le sable", ["Elle monte sur un arbre", "Elle change de forme", "Elle se met à voler"], "Seuls ses yeux et ses antennes dépassent du sable. Elle sort surtout la nuit, ce qui la protège des poissons."),
  algue: Q("Qu'est-ce que la « laisse de mer » ?", "La ligne d'algues et de coquilles poussée par la dernière marée haute", ["Une grosse vague", "Un poisson très long", "Un pont de sable"], "La laisse de mer nourrit des petits animaux et des oiseaux, et aide la plage à tenir en place : on la laisse où elle est."),
  coquille: Q("Avant d'emporter une coquille, que vérifie-t-on ?", "Qu'elle est bien vide", ["Qu'elle est très grosse", "Qu'elle brille", "Qu'elle est tiède"], "Un petit animal, comme un bernard-l'ermite, peut habiter une coquille. Si quelqu'un y vit, on la laisse."),
  seiche: Q("À quoi sert l'os de seiche à la seiche, quand elle est vivante ?", "À monter et descendre dans l'eau", ["À casser les coquillages", "À se défendre avec des piquants", "À faire de la musique"], "L'os est plein de petites chambres : en changeant le gaz et l'eau dedans, la seiche monte ou descend. Il flotte quand elle meurt."),
};
const B_CYCLE = {
  "g-ponte": Q("Comment s'appelle le paquet d'œufs de grenouille ?", "Le frai", ["Le nid", "La ruche", "Le cocon"], "Le frai est un paquet de petits œufs entourés de gelée, dans l'eau calme. On ne le touche pas."),
  "g-tetard": Q("Comment respire un têtard ?", "Avec des branchies, comme un poisson", ["Avec des poumons dès le début", "Il ne respire pas", "Avec ses pattes"], "Le têtard vit sous l'eau et respire par des branchies. Plus tard, des poumons se forment, et il sort de l'eau."),
  "g-pattes": Q("Quelles pattes poussent d'abord au têtard ?", "Celles de derrière", ["Celles de devant", "Aucune", "Les quatre en même temps"], "Les pattes arrière poussent en premier, puis les pattes avant. La queue rétrécit peu à peu."),
  "g-grenouille": Q("Que mange la petite grenouille ?", "De petits insectes", ["Des feuilles de nénuphar", "Des cailloux", "Du lait"], "Elle attrape les insectes avec sa langue collante, qu'elle lance très vite."),
  "p-chenille": Q("Que mange surtout une chenille ?", "Des feuilles", ["Du nectar", "De la viande", "Des pierres"], "Une chenille passe son temps à manger des feuilles pour grandir. C'est le papillon, plus tard, qui boit le nectar."),
  "p-chrysalide": Q("Que se passe-t-il dans la chrysalide ?", "La chenille se transforme en papillon", ["Le papillon dort sans changer", "Une fleur pousse", "Rien du tout"], "Dans la chrysalide, le corps de la chenille se réorganise complètement : c'est la métamorphose."),
  "p-papillon": Q("Avec quoi le papillon boit-il le nectar des fleurs ?", "Avec sa trompe", ["Avec ses ailes", "Avec ses antennes", "Avec ses pattes"], "La trompe du papillon est comme une paille qu'il enroule quand il ne s'en sert pas."),
  "l-larve": Q("Où vit la larve de libellule ?", "Dans l'eau", ["Dans un arbre", "Dans un nid d'oiseau", "Sous une pierre sèche, loin de l'eau"], "La larve de libellule vit sous l'eau pendant des mois, voire des années, et mange de petits animaux aquatiques."),
  "l-libellule": Q("Qu'a laissé la libellule sur la tige, en sortant de l'eau ?", "Sa vieille peau", ["Un nid", "Un œuf géant", "Une feuille"], "La larve sort de l'eau, grimpe sur une tige, et sa peau se fend : la libellule en sort. La vieille peau vide s'appelle l'exuvie."),
};
// questions très simples (aucune dépendance au carnet)
const B_SIMPLES = [
  Q("Qui doit toujours être là quand on fait un feu de camp ?", "Un adulte", ["Personne", "Un petit animal", "Un autre enfant seulement"], "En vrai, on ne fait jamais de feu sans adulte, et on garde de l'eau tout près. Ici, Camille s'occupe du feu."),
  Q("Quel animal fabrique du miel ?", "L'abeille", ["La fourmi", "La coccinelle", "La libellule"], "Les abeilles transforment le nectar des fleurs en miel, qu'elles gardent dans la ruche pour l'hiver."),
  Q("De quel côté le soleil se couche-t-il à peu près ?", "À l'ouest", ["À l'est", "Au nord", "Au sud"], "Le soleil se lève à peu près à l'est et se couche à l'ouest. Le jour dure plus longtemps en été."),
  Q("De quoi une plante a-t-elle besoin pour pousser ?", "De lumière, d'eau et d'air", ["De chocolat", "De bruit", "De pierres seulement"], "Avec la lumière, l'eau et l'air, la plante fabrique sa nourriture. Ses racines trouvent aussi de petits éléments dans la terre."),
  Q("Quel oiseau est réveillé la nuit et chasse les petits animaux ?", "La chouette", ["Le moineau", "La mouette", "Le canard"], "La chouette voit très bien dans la pénombre et entend le moindre bruit. Ses plumes douces la rendent presque silencieuse."),
  Q("Que fait-on quand on regarde un petit animal dans la nature ?", "On le regarde sans le toucher", ["On l'attrape pour le garder", "On lui crie dessus", "On le suit longtemps"], "On regarde de loin, doucement, sans toucher : l'animal est chez lui, et il peut avoir peur."),
  Q("Que mange le hérisson ?", "Des insectes et des vers", ["Du lait", "Du pain", "Des carottes seulement"], "Le hérisson mange des insectes, des limaces et des vers. Le lait n'est pas bon pour lui."),
  Q("La Lune fabrique-t-elle sa propre lumière ?", "Non, elle renvoie la lumière du Soleil", ["Oui, comme une lampe", "Oui, comme le feu", "Non, elle reçoit la lumière des étoiles"], "La Lune est une grosse boule de roche : ce qu'on voit, c'est la lumière du Soleil qui l'éclaire."),
  Q("Que faut-il faire avec les braises d'un feu qu'on quitte ?", "Les éteindre avec de l'eau, avec un adulte", ["Les laisser dans l'herbe", "Les cacher sous les feuilles", "Souffler dessus pour voir"], "Un feu doit être complètement éteint avant de partir. Un adulte verse de l'eau jusqu'à ce qu'il n'y ait plus de chaleur."),
];

function f_fabrique(q, source, nom) { return { q: q.q, ok: q.ok, faux: q.faux, expl: q.expl, source, nom }; }
// le choix des 3 questions : d'abord ce qui est noté dans le carnet (une par catégorie si possible), puis des questions simples
function f_choisirQuestions() {
  const p = f_partie() || {}, pool = [];
  const cat = (nom, ids, banque, premier) => {
    const l = [];
    ids.forEach(id => { const k = premier ? String(id).split("-")[0] : id; if (banque[k]) l.push(f_fabrique(banque[k], nom, k)); });
    if (l.length) pool.push({ nom, l: f_melanger(l) });
  };
  const cles = o => (o && typeof o === "object" && !Array.isArray(o)) ? Object.keys(o).filter(k => o[k]) : [];
  cat("tes pistes", cles(p.traces), B_TRACES, true);
  cat("tes nuages", cles(p.nuages && p.nuages.reconnus), B_NUAGES);
  const eto = cles(p.etoiles && p.etoiles.reconnues); if (p.etoiles && p.etoiles.polaire) eto.push("polaire");
  cat("tes étoiles", eto, B_ETOILES);
  cat("ton herbier", cles(p.herbier), B_HERBIER);
  cat("ton bord de mer", cles(p.maree && p.maree.vues), B_MAREE);
  cat("tes métamorphoses", cles(p.cycle && p.cycle.vues), B_CYCLE);
  const res = [], dejaQ = {};
  const mel = f_melanger(pool);
  // un tour par catégorie
  for (let tour = 0; res.length < 3 && tour < 12; tour++) {
    let ajoute = false;
    for (const c of mel) { if (res.length >= 3) break; const x = c.l[tour]; if (x && !dejaQ[x.q]) { res.push(x); dejaQ[x.q] = 1; ajoute = true; } }
    if (!ajoute) break;
  }
  const simples = f_melanger(B_SIMPLES.map(q => f_fabrique(q, "la nature", null)));
  // une question sur le feu de camp en premier quand on n'a rien noté (c'est la plus utile)
  for (const s of simples) { if (res.length >= 3) break; if (!dejaQ[s.q]) { res.push(s); dejaQ[s.q] = 1; } }
  return res;
}

// ---------- le décor : le feu, les pierres, les bûches, Camille ----------
let GL = null, GE = {}, MA = {};
function f_mat(c, o) { const k = c + JSON.stringify(o || {}); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}))); }
function f_basic(c, o) { const k = "b" + c + JSON.stringify(o || {}); return MA[k] || (MA[k] = new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}))); }
function f_geo(k, fn) { return GE[k] || (GE[k] = fn()); }
function f_texLueur() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,190,90,0.95)"); r.addColorStop(0.35, "rgba(255,130,40,0.45)"); r.addColorStop(1, "rgba(255,100,20,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); return t;
}
function f_sol(x, z) { try { return F.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function f_libre(x, z) {
  try {
    const mo = F.monde;
    if (mo.dansLEau(x, z)) return false;
    for (const o of (mo.obstacles || [])) { const r = (o.r || 1) + 4.2; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return false; }
    const h = f_sol(x, z);
    return Math.abs(h - f_sol(x + 2.5, z)) < 0.45 && Math.abs(h - f_sol(x, z + 2.5)) < 0.45 && Math.abs(h - f_sol(x - 2.5, z)) < 0.45 && Math.abs(h - f_sol(x, z - 2.5)) < 0.45;
  } catch (e) { return false; }
}
function f_trouverLieu(monde) {
  let vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  // anneaux autour du centre du village : on prend le premier endroit dégagé, plutôt côté sud-est (hors du chemin du départ)
  const essais = [];
  for (let r = 17; r <= 32; r += 2) for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283 + 0.7; essais.push({ x: vil.x + Math.cos(a) * r, z: vil.z + Math.sin(a) * r }); }
  for (const e of essais) if (f_libre(e.x, e.z)) return e;
  return { x: vil.x + 12, z: vil.z + 12 };
}
function f_fabriquer() {
  const g = new THREE.Group(); GL = {};
  // pierres autour du feu (8 pierres grises, 1 matière)
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283, r = 0.78 + (i % 2) * 0.05;
    const m = new THREE.Mesh(f_geo("pierre", () => new THREE.DodecahedronGeometry(0.2, 0)), f_mat(i % 3 === 0 ? 0x8e8a84 : i % 3 === 1 ? 0x77746f : 0x9a968e, { flatShading: true }));
    m.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); m.scale.set(1.2 + (i % 3) * 0.1, 0.8, 1); m.rotation.y = i; g.add(m);
  }
  // cendres, bûches croisées
  const cendre = new THREE.Mesh(f_geo("cendre", () => new THREE.CylinderGeometry(0.7, 0.7, 0.03, 12)), f_mat(0x2e2824)); cendre.position.y = 0.03; g.add(cendre);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(f_geo("buche", () => new THREE.CylinderGeometry(0.07, 0.07, 0.95, 6)), f_mat(i === 0 ? 0x4a3020 : i === 1 ? 0x56381f : 0x3e2a1a));
    b.rotation.z = Math.PI / 2; b.rotation.y = i * 1.05 + 0.3; b.position.y = 0.12 + (i % 2) * 0.09; g.add(b);
  }
  // braises (un petit disque orange)
  const br = new THREE.Mesh(f_geo("braise", () => new THREE.CircleGeometry(0.42, 10).rotateX(-Math.PI / 2)), f_basic(0xff6a1a, { transparent: true, opacity: 0.85 })); br.position.y = 0.075; g.add(br); GL.braise = br;
  // flammes : 3 petits cônes (rouge-orange, orange, jaune), 1 matière par couleur
  F.flammes = [];
  [[0xff5a14, 0, 0, 0.9, 0.42], [0xffa020, 0.12, -0.08, 0.72, 0.3], [0xffe070, -0.08, 0.08, 0.5, 0.2]].forEach((d, i) => {
    const f = new THREE.Mesh(f_geo("flamme" + i, () => new THREE.ConeGeometry(d[4], d[3], 7).translate(0, d[3] / 2, 0)), f_basic(d[0], { transparent: true, opacity: 0.88 }));
    f.position.set(d[1], 0.16, d[2]); g.add(f); F.flammes.push(f);
  });
  // lueur (sprite additif, pas de lumière dynamique)
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: f_texLueur(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8, fog: false }));
  sp.scale.set(7, 7, 1); sp.position.y = 0.8; g.add(sp); F.lueur = sp;
  // la tache de lumière sur l'herbe (disque additif posé au sol)
  const ls = new THREE.Mesh(f_geo("lueurSol", () => new THREE.CircleGeometry(4.2, 18).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: sp.material.map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.35, fog: false }));
  ls.position.y = 0.06; g.add(ls); F.sol = ls;
  return g;
}
function f_banc(x, z, ry) {
  const b = new THREE.Group();
  const t = new THREE.Mesh(f_geo("tronc", () => new THREE.CylinderGeometry(0.2, 0.2, 1.7, 8)), f_mat(0x6a4a2c)); t.rotation.z = Math.PI / 2; t.position.y = 0.2; b.add(t);
  b.position.set(x, 0, z); b.rotation.y = ry; return b;
}
function f_camille() {
  let g = null;
  try {
    g = creerPersonnage({ peau: 0xc68642, coiffure: "chignon", cheveux: 0x5a3820, coiffe: "rien", coiffeCouleur: 0x8a5a30, tenue: 0x8a5ac8, bas: "pantalon", basCouleur: 0x3a3a4a });
    poserAccroupi(g, true, 0, true);
  } catch (e) { g = null; }
  return g;
}
function construireFeucamp(scene, monde) {
  if (F.pret) return;
  F.scene = scene; F.monde = monde;
  try {
    const lieu = f_trouverLieu(monde);
    const g = new THREE.Group(); F.groupe = g;
    const feu = f_fabriquer(); g.add(feu); F.feu = feu;
    const y = f_sol(lieu.x, lieu.z);
    g.position.set(lieu.x, y, lieu.z);
    // deux troncs pour s'asseoir, et Camille (adulte du village) assis sur l'un d'eux, tourné vers le feu
    g.add(f_banc(-2.1, 0.4, 0.15)); g.add(f_banc(0.5, 2.2, Math.PI / 2 + 0.2));
    const c = f_camille();
    if (c) { c.position.set(-2.1, 0.3, 0.1); c.rotation.y = Math.PI / 2; g.add(c); F.camille = c; }
    scene.add(g);
    F.pos = { x: lieu.x, z: lieu.z, y };
    // le feu et Camille sont des obstacles (on ne marche pas dans le feu) ; la grille de collisions est refaite
    try { if (monde.obstacles) { monde.obstacles.push({ x: lieu.x, z: lieu.z, r: 1.0, cam: 1.2 }); monde.obstacles.push({ x: lieu.x - 2.1, z: lieu.z + 0.1, r: 0.55, cam: 0.8 }); if (typeof reconstruireGrille === "function") reconstruireGrille(); } } catch (e) { /* rien */ }
    feu.visible = true; F.flammes.forEach(f => { f.visible = false; }); F.lueur.visible = false; F.sol.visible = false; GL.braise.visible = false;
    F.allume = false; F.pret = true;
  } catch (err) { console.error(err); }
}
function f_regler(allume) {
  if (F.allume === allume) return;
  F.allume = allume;
  F.flammes.forEach(f => { f.visible = allume; }); F.lueur.visible = allume; F.sol.visible = allume; GL.braise.visible = allume;
}
function majFeucamp(dt, t, p) {
  if (!F.pret || !p) return;
  const n = performance.now();
  if (n - F.derniere > 500) {
    F.derniere = n;
    const d = Math.hypot(p.x - F.pos.x, p.z - F.pos.z);
    F.visible = d < 150 && !f_grotte();
    F.groupe.visible = F.visible;
    if (F.visible) f_regler(f_allume());
  }
  if (!F.visible || !F.allume) return;
  const red = f_reduit(), tt = red ? 0 : t;
  F.flammes.forEach((f, i) => {
    const s = 1 + 0.16 * Math.sin(tt * (9 + i * 2.3) + i * 1.7) + 0.08 * Math.sin(tt * 17 + i);
    f.scale.set(1 + 0.08 * Math.sin(tt * 11 + i), s, 1 + 0.08 * Math.cos(tt * 13 + i));
    f.rotation.y = tt * (1.5 + i);
  });
  const fl = 0.78 + 0.12 * Math.sin(tt * 13) + 0.06 * Math.sin(tt * 31);
  F.lueur.material.opacity = Math.min(1, fl); F.sol.material.opacity = 0.3 + (fl - 0.7) * 0.5;
}
function feucampProche(p) {
  if (!F.pret || !p || !f_partie() || f_grotte()) return null;
  const d = Math.hypot(p.x - F.pos.x, p.z - F.pos.z);
  if (d > VOISIN) return null;
  if (!f_soir()) return { d, texte: "Le feu de camp est éteint : reviens le soir, après 18 h", faire: () => f_msg("Le feu de camp s'allume le soir. Reviens après 18 h !", 5000) };
  return { d, texte: "Appuie sur E pour t'asseoir près du feu de camp", faire: () => ouvrirFeucamp() };
}

// ---------- la fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre", minuterie = 0;
function f_css() {
  if (document.getElementById("fc_css")) return;
  const s = document.createElement("style"); s.id = "fc_css";
  s.textContent =
    "#fc_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-end;justify-content:center;padding:12px;background:rgba(10,8,22,.7);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#fc_boite{background:#2b2230;color:#fbeedd;border-radius:16px;border:6px solid #c7773a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    "#fc_boite h2{margin:0 0 8px;text-align:center;color:#ffd08a}.fc_p{margin:6px 0;line-height:1.45}.fc_s{font-size:.88em;opacity:.85}" +
    ".fc_ok{color:#9be58a;font-weight:700}.fc_non{color:#ffc9a0;font-weight:700}.fc_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".fc_cs{display:flex;flex-direction:column;gap:8px;margin-top:10px}" +
    ".fc_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e2b23a;color:#3a2c00;text-align:left}" +
    ".fc_cs .fc_b{background:#f3e3c4;color:#2b2230}.fc_cs .fc_b.fc_bon{background:#4aa86a;color:#fff}.fc_cs .fc_b.fc_mauvais{background:#b8b0a8;color:#4a4048;text-decoration:line-through}" +
    ".fc_b.fc_v{background:#3a8a5a;color:#fff;text-align:center}.fc_b.fc_g{background:#5d6f7d;color:#fff;text-align:center}.fc_b:focus{outline:3px solid #8ac4ff}" +
    "#fc_nuit{position:fixed;inset:0;z-index:90;background:#05050f;color:#ffd9a0;display:flex;align-items:center;justify-content:center;font:700 26px system-ui,sans-serif;opacity:0;transition:opacity 1.1s;pointer-events:none;text-align:center;padding:20px}" +
    "@media (max-width:560px){#fc_boite{padding:12px}}";
  document.head.appendChild(s);
}
function f_fermer() {
  if (fond) {
    window.removeEventListener("keydown", cleTouche, true);
    fond.remove(); fond = null; cleTouche = null;
    f_sauf(() => VOIX.arreter());
    try { etat = etatAvant; } catch (e) { /* rien */ }
  }
}
function f_fenetre(titre, html, boutons, voix, choix, surChoix) {
  f_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  f_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "fc_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "fc_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + f_esc(titre) + "</h2>" + html;
  const bc = [];
  if (choix) {
    const cs = document.createElement("div"); cs.className = "fc_cs"; cs.setAttribute("role", "group"); b.appendChild(cs);
    choix.forEach((c, i) => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "fc_b"; bt.textContent = (i + 1) + ". " + c; bt.addEventListener("click", () => surChoix(i, bt, bc)); cs.appendChild(bt); bc.push(bt); });
  }
  const nav = document.createElement("div"); nav.className = "fc_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "fc_b " + (x.cl || ""); bt.textContent = x.t; bt.addEventListener("click", x.f); nav.appendChild(bt); });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => voix || b.innerText, "fc_b fc_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (voix) VOIX.lire(voix, { origine: "feucamp" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "fc_b fc_g"; fer.id = "fc_fermer"; fer.textContent = "Me lever"; fer.addEventListener("click", f_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); f_fermer(); return; }
    if (choix && /^[1-9]$/.test(e.key) && bc[+e.key - 1] && !bc[+e.key - 1].disabled) { e.preventDefault(); e.stopPropagation(); bc[+e.key - 1].click(); return; }
    if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = bc[0] || b.querySelector(".fc_nav button") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- le déroulement ----------
let S = null;   // { qs, i, bonnes, tentees, recompense }
const RAPPEL = "Rappel : en vrai, on ne fait jamais de feu sans adulte. Ici, Camille, un adulte du village, reste juste à côté, le feu est tout petit et entouré de pierres.";
function f_accueil() {
  const o = f_init(); if (!o) return;
  const deja = o.dernier === f_numeroSoir();
  const qs = f_choisirQuestions();
  const nbCarnet = qs.filter(q => q.nom).length;
  S = { qs, i: 0, bonnes: 0, recompense: !deja };
  const intro = deja ? "Te revoilà près du feu ! On a déjà bien discuté ce soir. Si tu veux, je te repose trois questions, pour le plaisir, ou tu peux aller dormir."
    : "Bonsoir ! Assieds-toi sur le tronc, on est bien près du feu. J'ai trois questions pour toi" + (nbCarnet ? ", sur ce que tu as noté dans ton carnet." : ", très simples, sur la nature : ton carnet est encore presque vide, mais il va se remplir !") + " Si tu te trompes, ce n'est pas grave : je t'explique.";
  const html = "<p class='fc_p'><b>Camille :</b> " + f_esc(intro) + "</p><p class='fc_p fc_s'>" + f_esc(RAPPEL) + "</p>";
  f_fenetre("Le feu de camp", html, [{ t: deja ? "Trois questions pour le plaisir" : "C'est parti !", cl: "fc_v", f: () => f_question() }, { t: "Bonne nuit", f: f_fin }], intro + " " + RAPPEL);
}
function f_question() {
  const q = S.qs[S.i];
  const choix = f_melanger([q.ok].concat(q.faux.slice(0, 3)));
  const src = q.nom ? "Question tirée de " + q.source + "." : "Une question sur la nature.";
  let rep = false;
  const html = "<p class='fc_p fc_s'>Question " + (S.i + 1) + " sur " + S.qs.length + " · " + f_esc(src) + "</p><p class='fc_p'><b>Camille :</b> " + f_esc(q.q) + "</p>";
  f_fenetre("Question " + (S.i + 1), html, [], q.q + " " + choix.map((c, i) => (i + 1) + ". " + c + ".").join(" "), choix, (i, bt, bc) => {
    if (rep) return; rep = true;
    const bon = choix[i] === q.ok;
    if (bon) { S.bonnes++; bt.classList.add("fc_bon"); } else { bt.classList.add("fc_mauvais"); bc.forEach((x, k) => { if (choix[k] === q.ok) x.classList.add("fc_bon"); }); }
    bc.forEach(x => { x.disabled = true; });
    f_sauf(() => sonEffet(bon ? "soin" : "menu"));
    const b = document.getElementById("fc_boite"), r = document.createElement("div"); r.setAttribute("role", "status");
    r.innerHTML = "<p class='fc_p " + (bon ? "fc_ok" : "fc_non") + "'>" + (bon ? "Bravo, c'est ça !" : "Pas tout à fait, ce n'est pas grave : la bonne réponse est « " + f_esc(q.ok) + " ».") + "</p><p class='fc_p'>" + f_esc(q.expl) + "</p>";
    const nav = b.querySelector(".fc_nav"); b.insertBefore(r, nav);
    const dern = S.i >= S.qs.length - 1;
    const bn = document.createElement("button"); bn.type = "button"; bn.className = "fc_b fc_v"; bn.textContent = dern ? "Terminer" : "Question suivante";
    bn.addEventListener("click", () => { if (dern) f_resultat(); else { S.i++; f_question(); } });
    nav.insertBefore(bn, nav.firstChild); bn.focus(); r.scrollIntoView && r.scrollIntoView({ block: "nearest" });
    f_sauf(() => { VOIX.arreter(); VOIX.lire((bon ? "Bravo, c'est ça ! " : "Pas tout à fait. La bonne réponse est : " + q.ok + ". ") + q.expl, { origine: "feucamp" }); });
  });
}
function f_resultat() {
  const o = f_init();
  let txt = "Tu as trouvé " + S.bonnes + " bonne" + (S.bonnes > 1 ? "s" : "") + " réponse" + (S.bonnes > 1 ? "s" : "") + " sur " + S.qs.length + ".";
  let rec = "";
  if (o && S.recompense) {
    o.dernier = f_numeroSoir(); o.soirs++; o.bonnes += S.bonnes;
    const p = f_partie(); if (p) p.pieces = (p.pieces || 0) + PIECES;
    f_sauf(() => ajouterAuJournal("Une soirée près du feu de camp, avec Camille : " + S.bonnes + " bonne" + (S.bonnes > 1 ? "s" : "") + " réponse" + (S.bonnes > 1 ? "s" : "") + " sur " + S.qs.length + ", +" + PIECES + " pièces."));
    f_sauf(() => sonEffet("niveau"));
    f_sauf(() => sauver());
    rec = "Camille te donne " + PIECES + " pièces : un petit merci pour cette soirée. ";
    S.recompense = false;
  } else rec = "La récompense du soir, tu l'as déjà reçue : cette fois, c'est juste pour le plaisir. ";
  S.fini = true;
  const bonsoir = "Bonne nuit ! Dors bien. Demain, il y aura encore plein de choses à observer dehors.";
  const html = "<p class='fc_p fc_ok' role='status'>" + f_esc(txt) + "</p><p class='fc_p'><b>Camille :</b> " + f_esc(rec + bonsoir) + "</p><p class='fc_p fc_s'>Tu peux rester près du feu, ou dormir jusqu'au matin.</p>";
  f_fenetre("Bonne nuit !", html, [{ t: "Dormir jusqu'au matin", cl: "fc_v", f: f_dormir }, { t: "Rester près du feu", f: f_fermer }], txt + " " + rec + bonsoir);
}
function f_fin() {
  const html = "<p class='fc_p'><b>Camille :</b> Bonne nuit ! Dors bien.</p>";
  f_fenetre("Bonne nuit !", html, [{ t: "Dormir jusqu'au matin", cl: "fc_v", f: f_dormir }, { t: "Rester près du feu", f: f_fermer }], "Bonne nuit ! Dors bien.");
}
// passer au matin : l'heure, le numéro du jour et le temps de jeu avancent ensemble
function f_matin() {
  const h = f_heure(), cible = 6.8;
  const delta = ((cible - h) % 24 + 24) % 24;               // heures qui passent
  const passeMinuit = h >= 12;                                // le soir : on traverse minuit ; après minuit : même jour
  try {
    if (passeMinuit && typeof ambiance.jour === "number") ambiance.jour = ambiance.jour + 1;
    ambiance.heure = cible;
  } catch (e) { /* rien */ }
  const p = f_partie();
  if (p) {                                                    // pépinière, refuge : un « jour de jeu » = 720 s de temps de jeu
    const s0 = p.secondes || 0; let s1 = s0 + delta * 30;
    if (Math.floor(s1 / 720) <= Math.floor(s0 / 720)) s1 = (Math.floor(s0 / 720) + 1) * 720 + 1;
    p.secondes = s1;
  }
  f_sauf(() => sauver());
  return { delta, passeMinuit };
}
function f_dormir() {
  f_fermer();
  let n = document.getElementById("fc_nuit");
  if (!n) { n = document.createElement("div"); n.id = "fc_nuit"; document.body.appendChild(n); }
  n.textContent = "Bonne nuit ! Zzz...";
  try { etatAvant = etat; if (etat === "pre") etat = "album"; } catch (e) { /* rien */ }
  requestAnimationFrame(() => { n.style.opacity = "1"; });
  clearTimeout(minuterie);
  minuterie = setTimeout(() => {
    f_matin();
    n.textContent = "Bonjour ! Un nouveau jour commence.";
    minuterie = setTimeout(() => {
      n.style.opacity = "0";
      try { if (etat === "album") etat = "pre"; } catch (e) { /* rien */ }
      f_msg("Bonjour ! C'est le matin. Un nouveau jour commence.", 4500);
      minuterie = setTimeout(() => { n.remove(); minuterie = 0; }, 1300);
    }, 1200);
  }, 1500);
}
function ouvrirFeucamp() {
  if (!F.pret || !f_partie()) return;
  if (!f_soir()) { f_msg("Le feu de camp s'allume le soir, après 18 h.", 3500); return; }
  f_accueil();
}
function feucampEssais() {
  const o = f_partie() ? f_init() : null;
  return { pret: F.pret, pos: F.pos, allume: F.allume, visible: F.visible, soir: f_soir(), numeroSoir: f_numeroSoir(), donnees: o, fenetre: !!fond, questions: S ? S.qs.map(q => ({ q: q.q, source: q.source, ok: q.ok })) : null,
    camille: !!F.camille, nuit: !!document.getElementById("fc_nuit"), tirer: () => f_choisirQuestions().map(q => ({ q: q.q, source: q.source })) };
}

window.construireFeucamp = construireFeucamp; window.majFeucamp = majFeucamp; window.feucampProche = feucampProche; window.ouvrirFeucamp = ouvrirFeucamp;
window.feucampEssais = feucampEssais; window.feucampNb = feucampNb;
})();
