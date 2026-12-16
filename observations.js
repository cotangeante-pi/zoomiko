// observations.js : le carnet de terrain. En restant tranquille près d'une créature sauvage (sans la combattre), une jauge « Observation »
// se remplit ; quand elle est pleine, une petite note vraie sur le vrai animal est ajoutée à la fiche du carnet (« Mes observations »).
// Interface : majObservation(dt) (appelée à chaque image par jeu.js), observationsFiche(c) -> HTML pour la fiche du carnet (carnet.js),
//   OBSERVATIONS (2 notes par famille, clé = nom de la petite forme), totalObservations(partie).
// Données : partie.observations = { "Tisonnet": [0, 1], ... } (indices des notes découvertes). Trophée « Naturaliste » (regles.js) : 50 notes.
// Réglages pour les essais : OBS.duree (secondes), OBS.distance, OBS.distanceTimide.
"use strict";

const OBSERVATIONS = {
  // ----- les 90 familles -----
  "Tisonnet": ["Le renard roux a des pupilles en fente, comme un chat : elles l'aident, croit-on, à bien voir quand la lumière baisse.", "Pour attraper une souris cachée dans l'herbe, le renard fait un petit bond en piqué."],
  "Cendrillot": ["L'ours brun se dresse parfois sur ses pattes arrière pour mieux regarder et sentir ce qui l'entoure. Si tu en croises un dans la vraie vie, garde tes distances.", "L'ours brun mange surtout des plantes, des baies et des racines, et seulement un peu de viande."],
  "Flamichon": ["Beaucoup de lézards restent immobiles très longtemps pour guetter, puis filent d'un seul coup.", "Un lézard change de peau par morceaux en grandissant."],
  "Braisille": ["Les yeux du crabe sont au bout de petites tiges, et il peut les baisser pour les protéger.", "Quand la marée descend, le crabe se cache souvent sous une pierre ou dans un trou humide."],
  "Bouillote": ["Quand l'air devient trop sec, l'escargot rentre dans sa coquille pour garder son humidité.", "L'escargot a de petits tentacules sur la tête, et les plus grands portent les yeux au bout."],
  "Lumignon": ["Une chenille change plusieurs fois de peau pendant qu'elle grandit.", "Quand elle est prête, la chenille s'accroche à une branche et se transforme à l'abri, dans une chrysalide."],
  "Fumichat": ["Le chat ronronne souvent quand il est détendu et bien installé.", "Les moustaches du chat l'aident à sentir si un passage est assez large pour lui."],
  "Crépitin": ["Chez les grillons, ce sont les mâles qui chantent.", "Le chant du grillon est souvent plus rapide quand il fait plus chaud."],
  "Pétardou": ["Les marcassins restent près de leur maman et la suivent souvent en file.", "Le sanglier aime se rouler dans la boue : cela l'aide à se rafraîchir et à se débarrasser de petites bêtes qui le gênent."],
  "Soufrelin": ["La peau du crapaud est pleine de petites bosses.", "Le crapaud sort surtout le soir, quand l'air est plus frais et plus humide."],
  "Ondrel": ["Les têtards mangent souvent des algues, puis certains mangent aussi de petits animaux en grandissant.", "Les œufs de grenouille sont enveloppés dans une gelée transparente."],
  "Gouttelune": ["La méduse avance en ouvrant et en refermant son ombrelle, comme un parapluie.", "Les méduses se laissent beaucoup porter par les courants de la mer. On regarde une méduse sans la toucher."],
  "Clapotin": ["La grenouille a de longues pattes arrière, parfaites pour sauter loin.", "Au printemps, les grenouilles mâles coassent près de l'eau pour se faire entendre."],
  "Coquillou": ["Le bernard-l'ermite n'a pas de coquille à lui : il en prend une vide.", "Son ventre est mou et reste caché dans la coquille ; seules ses pattes et ses pinces sortent."],
  "Loutrin": ["La loutre a des pattes palmées, utiles pour nager.", "On voit parfois des loutres glisser sur une berge comme sur un toboggan."],
  "Bulleau": ["Le poisson-globe nage tout doucement, avec de petites nageoires qui battent très vite.", "Ses dents sont soudées ensemble et forment une sorte de bec."],
  "Ruisselot": ["Le corps de l'anguille est long et recouvert d'un mucus qui le rend très glissant.", "Le jour, l'anguille se cache souvent dans la vase ou sous des pierres."],
  "Perlin": ["L'hippocampe aspire sa nourriture avec son museau en forme de tube.", "Pour avancer, l'hippocampe fait battre une toute petite nageoire dans son dos."],
  "Castorin": ["La queue du castor est plate comme une rame.", "Le castor construit sa hutte dans l'eau, avec une entrée cachée sous la surface."],
  "Embrunet": ["Les nageoires du poisson volant sont grandes comme de petites ailes.", "Avant de s'envoler, le poisson volant prend de la vitesse sous l'eau en battant la queue."],
  "Pousselin": ["Le faon reste couché sans bouger dans l'herbe pendant que sa maman mange tout près.", "Le cerf a de grandes oreilles qu'il tourne pour écouter les bruits autour de lui."],
  "Moussinet": ["Le paresseux passe presque tout son temps dans les arbres et ne descend au sol que rarement.", "Il a de longues griffes en crochet pour s'accrocher aux branches."],
  "Lierrot": ["Le caméléon change de couleur pour communiquer, se réchauffer ou se rafraîchir, pas seulement pour se cacher.", "Sa queue peut s'enrouler autour d'une branche pour l'aider à se tenir."],
  "Glandinet": ["Avec ses longues pattes, l'élan avance dans la neige épaisse.", "L'élan aime manger des plantes qui poussent dans l'eau."],
  "Pétalia": ["Le colibri boit le nectar des fleurs avec une langue très fine.", "Le colibri mange très souvent dans la journée, car il dépense beaucoup d'énergie."],
  "Ronciel": ["Le koala mange presque uniquement des feuilles d'eucalyptus.", "Le bébé koala passe ses premiers mois dans la poche de sa maman, puis voyage sur son dos."],
  "Trèflet": ["Le lapin dresse ses longues oreilles pour écouter autour de lui.", "Le lapin tape parfois le sol avec sa patte arrière pour prévenir les autres."],
  "Cactinet": ["La tortue du désert mange des herbes, des fleurs et parfois des morceaux de cactus.", "Elle sort surtout tôt le matin, quand il fait moins chaud."],
  "Nénuphin": ["Quand quelque chose l'inquiète, la tortue d'étang se laisse glisser dans l'eau.", "Les tortues d'eau douce ont souvent des doigts reliés par de la peau, pour mieux nager."],
  "Pollinou": ["L'abeille transporte le pollen dans de petites corbeilles sur ses pattes arrière.", "En allant de fleur en fleur, l'abeille aide les plantes à faire des graines et des fruits."],
  "Galetou": ["La tortue pond ses œufs dans un trou qu'elle creuse dans la terre ou le sable.", "On voit parfois des anneaux sur les plaques de la carapace d'une tortue."],
  "Quartzou": ["Le hérisson sort surtout le soir et la nuit. Si tu en vois un, regarde-le sans le toucher.", "Le hérisson mange des escargots, des vers et des insectes."],
  "Graviot": ["Le wombat porte ses petits dans une poche, qui s'ouvre vers l'arrière.", "Il creuse avec ses pattes fortes et ses griffes."],
  "Silexin": ["L'iguane aime se coucher au soleil pour se réchauffer.", "Sous son menton, l'iguane a une peau qui pend, le fanon."],
  "Ardoison": ["La carapace du tatou est faite de plaques souples reliées entre elles.", "Le tatou creuse son terrier avec ses griffes puissantes."],
  "Fossilou": ["Le nautile vit en mer, et il remonte parfois vers des eaux moins profondes la nuit.", "Le nautile a de nombreux tentacules, sans ventouses."],
  "Grenatin": ["Le martin-pêcheur guette les poissons depuis une branche au-dessus de l'eau.", "Ses plumes sont bleues et orange, très brillantes."],
  "Marmottin": ["La marmotte vit en famille dans un terrier, en montagne.", "Elle se tient debout sur ses pattes arrière pour surveiller les alentours."],
  "Marbrette": ["Les lions vivent en groupe, qu'on appelle une troupe.", "Les lionceaux jouent à se poursuivre et à se mordiller, comme des chatons."],
  "Basaltin": ["Les sabots du bouquetin ont un bord dur et une semelle souple qui accroche bien la roche.", "Le bouquetin vit en montagne, souvent haut, près des rochers."],
  "Mottinet": ["Les petits tas de terre qu'on voit dans un pré sont de la terre repoussée par la taupe.", "Les pattes avant de la taupe sont larges comme des pelles."],
  "Suricou": ["Le matin, les suricates se chauffent au soleil, debout, le ventre tourné vers lui.", "Les suricates creusent leurs terriers dans le sol sec."],
  "Lapiterre": ["Les lapins de garenne sortent surtout à l'aube et au crépuscule.", "Les bébés lapins naissent sans poil, dans un nid douillet."],
  "Sabloux": ["Le fennec est le plus petit des renards.", "Il sort surtout la nuit, quand le désert est plus frais."],
  "Argilou": ["Le pangolin se nourrit de fourmis et de termites.", "Il a une très longue langue collante."],
  "Creusot": ["Le blaireau a des rayures noires et blanches sur la tête.", "Le blaireau apporte de l'herbe sèche et des feuilles dans son terrier pour faire son lit."],
  "Boueton": ["Le cochon fouille le sol avec son groin, qui est très sensible.", "Le cochon grogne de façons différentes, selon ce qu'il veut dire."],
  "Fourmigal": ["Les fourmis se reconnaissent grâce à leurs antennes.", "Les fourmis laissent une trace d'odeur pour montrer à leurs amies le chemin de la nourriture."],
  "Steppon": ["Le bison d'Europe mange de l'herbe, des feuilles et des écorces.", "Le veau reste près de sa maman, au milieu du troupeau."],
  "Séismot": ["L'éléphant agite ses grandes oreilles pour se rafraîchir.", "Les éléphants vivent en famille, souvent menée par une vieille femelle."],
  "Brisette": ["Les oisillons ouvrent grand le bec pour demander à manger.", "Un oiseau lisse ses plumes avec son bec pour les garder en bon état."],
  "Nuageon": ["L'agneau boit le lait de sa maman, puis il broute de l'herbe en grandissant.", "Les moutons restent ensemble, en troupeau."],
  "Zéphyrin": ["Le martinet a de longues ailes en forme de faux.", "Les soirs d'été, les martinets crient en groupe dans le ciel."],
  "Tourbillot": ["Le gibbon n'a pas de queue.", "Sur une branche, le gibbon marche parfois debout, les bras en l'air pour garder l'équilibre."],
  "Voletin": ["L'écureuil volant sort surtout la nuit.", "Sa queue l'aide à garder l'équilibre quand il plane."],
  "Siffloton": ["Les oiseaux de proie ont un bec en crochet.", "L'aigle fait de grands cercles dans le ciel en profitant de l'air chaud qui monte."],
  "Libellair": ["La libellule peut voler sur place, et même reculer.", "Elle attrape d'autres petits insectes en plein vol."],
  "Mouettin": ["La mouette vit souvent en groupe près de la mer.", "Elle a des pattes palmées."],
  "Cigognot": ["La cigogne n'a presque pas de voix : elle claque son bec pour se dire bonjour.", "Elle marche lentement dans les prés humides pour chercher des grenouilles et des insectes."],
  "Chouettin": ["La chouette a de très grands yeux tournés vers l'avant.", "On entend les chouettes hululer surtout la nuit."],
  "Étincelou": ["Le loup entend très bien, même de loin.", "Les louveteaux jouent à se poursuivre."],
  "Voltinet": ["La chèvre mange des feuilles, des herbes et des broussailles.", "Les chevreaux sautent et gambadent dès leurs premiers jours."],
  "Ampérin": ["L'anguille électrique doit monter à la surface pour respirer de l'air.", "Elle vit dans des rivières d'Amérique du Sud. On ne touche jamais une anguille électrique."],
  "Voltilume": ["La lumière de la luciole est une lumière froide, qui ne chauffe presque pas.", "On voit surtout les lucioles les soirs d'été."],
  "Statinou": ["Dans les élevages, on tond souvent le mouton une fois par an pour récolter sa laine.", "Les yeux du mouton sont sur les côtés de sa tête : il voit presque tout autour de lui."],
  "Grésillon": ["Le porc-épic sort surtout la nuit.", "Il mange des racines, des fruits et des écorces."],
  "Tonnerin": ["Une tortue peut rester immobile très longtemps.", "La carapace de la tortue est reliée à son dos : elle ne peut pas en sortir."],
  "Éclairot": ["Le guépard a deux lignes noires sur le visage, comme des traces de larmes.", "Le guépard chasse souvent en journée."],
  "Dynamou": ["Beaucoup de scarabées ont des couleurs brillantes, comme du métal.", "Pour voler, le scarabée soulève ses ailes dures et déplie ses ailes fines."],
  "Zigzou": ["Le furet adore se faufiler dans les tunnels et les tuyaux.", "Son corps long et souple lui permet de passer dans de tout petits trous."],
  "Boulonnet": ["Le rhinocéros se roule dans la boue pour se rafraîchir. On l'observe toujours de loin.", "Un petit oiseau, le pique-bœuf, se pose parfois sur le dos du rhinocéros."],
  "Lucanin": ["Le lucane vit près des vieux arbres.", "Les lucanes adultes boivent la sève des arbres."],
  "Ferrolin": ["Les loups marchent souvent l'un derrière l'autre, en file.", "Les loups se parlent avec leur voix, mais aussi avec leur queue et leurs oreilles."],
  "Cuivrot": ["Le lynx a de grosses pattes velues, qui l'aident à marcher sur la neige.", "Le lynx est très discret : on le voit rarement."],
  "Lamelot": ["La mante a la couleur des feuilles et des tiges, ce qui la cache bien.", "Elle reste immobile longtemps, en attendant qu'un insecte passe."],
  "Aimantin": ["Un chien qui remue la queue est souvent content, mais pas toujours : regarde aussi ses oreilles et sa posture, et demande avant de caresser un chien inconnu.", "Le chiot apprend beaucoup de choses en jouant."],
  "Clochin": ["Les oiseaux-cloches vivent dans les forêts d'Amérique.", "Les oiseaux-cloches mangent surtout des fruits."],
  "Étainot": ["Le gorille marche à quatre pattes, en s'appuyant sur le dos de ses doigts.", "Le gorille mange surtout des feuilles, des tiges et des fruits."],
  "Chromel": ["Beaucoup de lézards pondent des œufs, cachés sous une pierre ou dans la terre.", "Les petites griffes d'un lézard l'aident à grimper sur les pierres et les murs."],
  "Picoron": ["Le pic a une très longue langue pour attraper les insectes dans le bois.", "La plupart des pics ont deux doigts devant et deux derrière, pour bien s'accrocher aux troncs."],
  "Givrou": ["Sur la terre, le phoque avance en se tortillant sur le ventre.", "Le corps du phoque est allongé comme un fuseau : il glisse bien dans l'eau."],
  "Flocounet": ["Le papillon déroule sa longue trompe pour boire le nectar des fleurs.", "Un papillon a besoin de soleil pour se réchauffer avant de voler."],
  "Glaçonnet": ["Les manchots vivent en grandes colonies.", "Les manchots ne volent pas : leurs ailes leur servent de nageoires."],
  "Musquet": ["Le bœuf musqué a des cornes recourbées.", "Il vit en troupeau dans le grand nord."],
  "Morsinet": ["Les morses se serrent les uns contre les autres sur la glace ou sur la plage.", "Le morse mange surtout des coquillages qu'il trouve au fond de la mer."],
  "Neigeron": ["Le renard arctique a de petites oreilles rondes, qui gardent bien la chaleur.", "Il creuse un terrier dans la neige."],
  "Stalactin": ["Chez certains crabes, une pince est plus grosse que l'autre.", "Les petits crabes se cachent volontiers sous les pierres."],
  "Hermelin": ["L'hermine est mince et très souple : elle se glisse dans de petits trous.", "Dans la neige, l'hermine avance souvent par petits bonds."],
  "Polarin": ["L'ours polaire vit sur la banquise, tout au nord du monde.", "Ses grosses pattes larges lui servent à marcher sur la glace et à nager."],
  "Cristigel": ["La raie a le corps plat et glisse près du fond de la mer.", "Ses grandes nageoires ondulent comme des ailes."],
  // ----- les 8 rares à deux éléments -----
  "Narvalgel": ["Le narval vit dans les mers froides de l'Arctique.", "Les narvals voyagent en petits groupes."],
  "Dromafeu": ["Le dromadaire a de longs cils qui protègent ses yeux du sable.", "Il peut fermer ses narines quand le vent soulève du sable."],
  "Perrovert": ["Le perroquet a un bec courbé, qu'il utilise comme une troisième patte pour grimper.", "Un perroquet tient souvent sa nourriture dans une patte pour la manger."],
  "Cocrabe": ["Le crabe de cocotier sait grimper aux arbres. On le regarde de loin : ses pinces sont très puissantes.", "Il vit sur des îles de l'océan Pacifique et de l'océan Indien."],
  "Torpillard": ["La raie torpille vit près du fond, sur le sable. Elle peut produire de l'électricité : on ne la touche pas.", "Son corps est rond et plat, comme un disque."],
  "Harfangel": ["Le harfang des neiges a des plumes jusque sur les pattes.", "Le mâle est presque tout blanc, la femelle a de petites barres sombres."],
  "Fourmilin": ["Le tamanoir marche sur le côté de ses poings, ses longues griffes repliées.", "Son museau long et étroit lui sert à bien sentir les odeurs."],
  "Milabrase": ["Le milan a une longue queue un peu fourchue, qu'il tourne pour bien se diriger en vol.", "Le milan se nourrit souvent de petits animaux et de restes trouvés au sol."],
};

const OBS = { duree: 10, distance: 8, distanceTimide: 14, courant: null, t: 0, jauge: null, pause: 0, dernierMsg: 0 };

function o_famille(s) { return s && (s.base || s.nom); }
function o_donnees() {
  if (typeof partie === "undefined" || !partie) return null;
  if (!partie.observations || typeof partie.observations !== "object" || Array.isArray(partie.observations)) partie.observations = {};
  return partie.observations;
}
function totalObservations(p) {
  const o = (p || (typeof partie !== "undefined" ? partie : null) || {}).observations;
  if (!o || typeof o !== "object") return 0;
  let n = 0;
  for (const k in o) if (Array.isArray(o[k])) n += o[k].length;
  return n;
}
function o_restantes(fam) {
  const d = o_donnees(), notes = OBSERVATIONS[fam];
  if (!d || !notes) return [];
  const connues = Array.isArray(d[fam]) ? d[fam] : [];
  return notes.map((_, i) => i).filter(i => !connues.includes(i));
}

// ---------- la fiche du carnet ----------
function observationsFiche(c) {
  const fam = c && formeDeBase(c.nom);   // Codeur 247 : jusqu'à 4 stades
  const notes = OBSERVATIONS[fam]; if (!notes) return "";
  const d = o_donnees(), connues = d && Array.isArray(d[fam]) ? d[fam] : [];
  const liste = connues.slice().sort().map(i => `<li>${notes[i]}</li>`).join("");
  return `<div class="o_fiche"><b>Mes observations</b> <span class="o_compte">${connues.length} / ${notes.length}</span>` +
    (liste ? `<ul>${liste}</ul>` : "") +
    (connues.length < notes.length ? `<div class="o_aide">Reste tranquille près d'elle, dans la nature, pour en découvrir plus.</div>` : "") + `</div>`;
}

// ---------- la jauge au-dessus de la créature ----------
function o_css() {
  if (document.getElementById("o_css")) return;
  const st = document.createElement("style"); st.id = "o_css";
  st.textContent = "#o_jauge{position:fixed;z-index:12;transform:translate(-50%,-100%);pointer-events:none;background:rgba(255,255,255,.93);color:#1f2a1f;border-radius:10px;padding:4px 10px 6px;font:600 12px system-ui,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.3);display:none;min-width:84px}" +
    "#o_jauge .o_b{height:6px;background:#d8ddd4;border-radius:3px;overflow:hidden;margin-top:3px}#o_jauge .o_b>div{height:100%;width:0;background:#3f8f3a}" +
    "#o_jauge.o_ok{background:#e4f6dc}" +
    ".o_fiche{background:#eef6ea;border-radius:12px;padding:10px 12px;margin-top:10px}.o_fiche ul{margin:6px 0 0;padding-left:20px}.o_fiche li{margin:3px 0;line-height:1.35}" +
    ".o_compte{font-size:12px;color:#3f6a3c;font-weight:600}.o_aide{font-size:13px;opacity:.75;margin-top:6px}";
  document.head.appendChild(st);
}
function o_el() {
  if (!OBS.jauge) {
    o_css();
    const el = document.createElement("div"); el.id = "o_jauge";
    el.innerHTML = '<span>Observation</span><div class="o_b"><div></div></div>';
    document.body.appendChild(el); OBS.jauge = el;
  }
  return OBS.jauge;
}
function o_cacher() { if (OBS.jauge) { OBS.jauge.style.display = "none"; OBS.jauge.classList.remove("o_ok"); } }
const o_v = typeof THREE !== "undefined" ? new THREE.Vector3() : null;
function o_placer(s) {
  const el = o_el();
  o_v.set(s.objet.position.x, s.objet.position.y + (s.haut || 1) + 1.1, s.objet.position.z).project(camera);
  if (o_v.z > 1 || o_v.z < -1) { el.style.display = "none"; return; }
  el.style.left = ((o_v.x + 1) / 2 * window.innerWidth) + "px";
  el.style.top = ((1 - o_v.y) / 2 * window.innerHeight) + "px";
  el.style.display = "block";
  // Codeur 242 : la jauge suit la créature à l'écran ; si elle tombe sur l'étiquette lieu / heure / météo, elle se pose juste en dessous
  try {
    const inf = document.getElementById("info");
    if (inf && !inf.classList.contains("cache") && inf.offsetParent !== null) {
      const a = el.getBoundingClientRect(), b = inf.getBoundingClientRect();
      if (a.right > b.left - 4 && a.left < b.right + 4 && a.bottom > b.top - 4 && a.top < b.bottom + 4) el.style.top = (b.bottom + 6 + a.height) + "px";
    }
  } catch (e) { /* rien */ }
}

// la créature observable la plus proche (null si aucune)
function o_cherche() {
  if (typeof listeSauvages !== "function" || typeof joueur === "undefined" || !joueur) return null;
  let meilleure = null, md = 1e9;
  for (const s of listeSauvages()) {
    if (s.retiree || !s.objet || !s.objet.visible || s.obsFaite) continue;
    const d = Math.hypot(joueur.position.x - s.x, joueur.position.z - s.z);
    const lim = s.caractere === "timide" && !(typeof enBalade === "function" && enBalade()) ? OBS.distanceTimide : OBS.distance;
    if (d < lim && d < md) { md = d; meilleure = s; }
  }
  return meilleure;
}

// temps réel (le dt du jeu est plafonné à 0,05 s : à 5 images par seconde la jauge mettrait 40 s au lieu de 10)
let o_t0 = performance.now(), o_tCherche = 0, o_cand = null;
function majObservation(dt) {
  const maintenant = performance.now(), vrai = Math.min(1, Math.max(0, (maintenant - o_t0) / 1000));
  o_t0 = maintenant;
  if (typeof etat === "undefined" || etat !== "pre" || typeof partie === "undefined" || !partie) {
    if (OBS.courant && etat !== "pre") { OBS.courant = null; OBS.t = 0; }   // combat, menu : on reprend à zéro
    o_cand = null; o_tCherche = 0;
    if (OBS.jauge && OBS.jauge.style.display !== "none") o_cacher();
    return;
  }
  // la recherche (boucle sur les sauvages) se fait 5 fois par seconde, pas à chaque image
  o_tCherche -= vrai;
  if (o_tCherche <= 0 || (o_cand && (o_cand.retiree || !o_cand.objet || !o_cand.objet.visible))) {
    o_tCherche = 0.2;
    o_cand = o_cherche();
    if (o_cand && o_restantes(o_famille(o_cand)).length === 0) { o_cand.obsFaite = true; o_cand = null; }   // tout est déjà noté pour cette famille
  }
  const s = o_cand;
  if (s && typeof enBalade === "function" && enBalade() && typeof noterVue === "function") noterVue(s.nom);   // balade : une créature qu'on regarde de près est notée « vue »
  if (!s) { OBS.courant = null; OBS.t = 0; if (OBS.jauge && OBS.jauge.style.display !== "none") o_cacher(); return; }
  if (s !== OBS.courant) { OBS.courant = s; OBS.t = 0; }
  if (s.fuit) {            // elle s'enfuit : la jauge s'arrête et repart de zéro
    OBS.t = 0; o_cacher(); return;
  }
  OBS.t += vrai;
  const el = o_el(), k = Math.min(1, OBS.t / OBS.duree), w = Math.round(k * 100) + "%";
  if (o_w !== w) { o_w = w; el.querySelector(".o_b > div").style.width = w; }
  o_placer(s);
  if (k >= 1) { o_terminer(s); o_cand = null; o_tCherche = 0; }
}
let o_w = "";

function o_terminer(s) {
  const fam = o_famille(s), d = o_donnees(), rest = o_restantes(fam);
  s.obsFaite = true; OBS.courant = null; OBS.t = 0;
  if (!d || !rest.length) { o_cacher(); return; }
  if (typeof joieCompagnon === "function") joieCompagnon(3.5);
  const i = rest[0];
  if (!Array.isArray(d[fam])) d[fam] = [];
  d[fam].push(i);
  o_cacher();
  if (typeof noterVue === "function") noterVue(s.nom);
  try { if (typeof sonEffet === "function") sonEffet("soin"); } catch (e) { /* pas de son */ }
  let msg = `Nouvelle observation dans ton carnet (${fam}) : ${OBSERVATIONS[fam][i]}`;
  try {
    if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as observé un ${fam} tranquillement.`);
    if (typeof verifierTrophees === "function") {
      const nv = verifierTrophees(partie) || [];
      for (const t of nv) msg += `  —  Trophée : ${String(t.nom).replace(/\s*!+\s*$/, "")} !`;
    }
  } catch (e) { /* rien */ }
  try { sauver(); } catch (e) { /* rien */ }
  if (typeof messageTemporaire === "function") messageTemporaire(msg, 7000);
  OBS.dernierMsg = performance.now();
}
