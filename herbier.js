// herbier.js : l'HERBIER (A-FAIRE section 17) : 36 vraies plantes, 3 par zone, à trouver, à ramasser (une feuille ou une fleur déjà tombée) ou à photographier (plantes protégées, fragiles ou toxiques).
// Aucune plante n'est arrachée : on ne ramasse jamais que ce qui est déjà par terre. Rien de magique.
//
// INTERFACE (globales)
//   construireHerbier(scene, monde)   une fois, après construireGrille : pose les points lumineux (UN seul objet THREE.Points = un seul appel de dessin)
//   majHerbier(dt, t, joueurPos)      chaque image : petit scintillement doux
//   herbierProche(p)                  null ou { texte, faire } pour l'invite « Appuie sur E » (jeu.js, chercherInvite)
//   herbierHtml()                     le contenu de l'onglet « Herbier » du carnet (carnet.js)
//   herbierNb(partie), NB_HERBIER, herbierComplet(partie)   pour le trophée « Herbier complet » (regles.js) et le journal de bord
//   etatHerbier()                     petit résumé pour les tests
// Données : partie.herbier = { idPlante: 1 } (ordre = ordre de découverte). Les anciennes parties n'en ont pas : tout est à trouver.
"use strict";

// forme : dessin simple (voir hbr_svg) ; c, c2 : couleurs ; ram : « Tu ramasses ___ » ; ph : phrase de la photo (plantes à ne pas ramasser)
const HERBIER = [
  // pré
  { id: "coquelicot", nom: "Coquelicot", zone: "pré", forme: "fleur4", c: "#e0322b", c2: "#2b2b2b", ram: "un pétale rouge tombé d'un coquelicot",
    fait: "Ses graines peuvent rester très longtemps dans la terre et germent souvent quand le sol est remué. Ses pétales tombent très vite.", conseil: "On ramasse seulement ce qui est tombé, puis on se lave les mains. Ne jamais goûter une plante sauvage." },
  { id: "paquerette", nom: "Pâquerette", zone: "pré", forme: "fleur", c: "#ffffff", c2: "#f2c820", ram: "une pâquerette fanée tombée dans l'herbe",
    fait: "Ce qu'on prend pour une seule fleur est un petit bouquet de minuscules fleurs. Elle se ferme le soir et quand il fait sombre.", conseil: "On la laisse pousser dans le pré pour les insectes. Ne jamais goûter une plante sauvage." },
  { id: "trefle", nom: "Trèfle", zone: "pré", forme: "trefle", c: "#3f9a3a", c2: "#2c7a2b", ram: "une feuille de trèfle tombée au sol",
    fait: "Ses feuilles ont trois petites parties. Un trèfle à quatre feuilles est très rare. Ses fleurs attirent les abeilles.", conseil: "Ne jamais goûter une plante sauvage, même si elle est jolie." },
  // forêt
  { id: "fougere", nom: "Fougère", zone: "forêt", forme: "fougere", c: "#3f8f3a", c2: "#2c6a2b", ram: "une feuille de fougère sèche tombée au sol",
    fait: "Elle n'a pas de fleurs : elle se reproduit avec de minuscules spores cachées sous ses feuilles. Les fougères existent depuis très longtemps, bien avant les dinosaures.", conseil: "Ne jamais goûter une plante sauvage : certaines fougères peuvent rendre malade." },
  { id: "chene", nom: "Feuille de chêne", zone: "forêt", forme: "feuille", c: "#8a9a2c", c2: "#5a6a1c", ram: "une feuille tombée d'un chêne",
    fait: "Un chêne peut vivre plusieurs centaines d'années. Il donne des glands, que mangent par exemple les geais et les écureuils.", conseil: "Les glands sont pour les animaux de la forêt : on les leur laisse et on ne les goûte pas." },
  { id: "mousse", nom: "Mousse", zone: "forêt", forme: "lichen", c: "#4f9a3a", c2: "#7ac250", ram: "un petit morceau de mousse détaché, tombé avec une branche",
    fait: "La mousse n'a pas de vraies racines. Elle garde l'eau comme une éponge et abrite de minuscules animaux.", conseil: "On ne gratte jamais la mousse sur les arbres et les pierres. Ne jamais goûter une plante sauvage." },
  // étang et rivière
  { id: "nenuphar", nom: "Nénuphar", zone: "étang et rivière", forme: "nenuphar", c: "#3f9a3a", c2: "#f7a3c0", eau: true, ram: "une feuille de nénuphar échouée au bord de l'eau",
    fait: "Ses grandes feuilles rondes flottent, reliées au fond par une longue tige. Les grenouilles et les libellules s'y posent souvent.", conseil: "On reste au bord de l'eau et on ne se penche pas trop. Elle est parfois rare : on la laisse tranquille et on la prend seulement en photo." },
  { id: "roseau", nom: "Roseau", zone: "étang et rivière", forme: "epi", c: "#b5a05a", c2: "#8a7a3a", eau: true, ram: "une tige de roseau sèche tombée au bord de l'eau",
    fait: "Il pousse les pieds dans l'eau. Des oiseaux, comme la rousserolle, construisent leur nid entre ses tiges.", conseil: "Le bord de ses feuilles peut couper : on touche seulement ce qui est tombé, avec prudence." },
  { id: "iris", nom: "Iris des marais", zone: "étang et rivière", forme: "fleur3", c: "#f2c820", c2: "#c28a10", eau: true,
    ph: "Clic ! Tu photographies l'iris des marais sans le toucher ni le goûter : il peut rendre malade.",
    fait: "Cette grande fleur jaune pousse les pieds dans l'eau, au bord des étangs et des rivières. Elle fleurit en général à la fin du printemps.", conseil: "Il peut rendre malade : on ne touche pas et on ne goûte pas. On le prend seulement en photo, de loin." },
  // plage
  { id: "fucus", nom: "Algue fucus", zone: "plage", forme: "algue", c: "#8a7a2c", c2: "#5a4a1c", eau: true, ram: "un morceau d'algue brune rejeté par la mer",
    fait: "Cette algue brune a de petites bulles d'air qui l'aident à flotter dans l'eau. Les vagues la déposent parfois sur la plage.", conseil: "On se lave les mains après avoir touché des algues. Certaines algues se mangent, mais seulement avec un adulte qui s'y connaît : on ne goûte pas celles de la plage." },
  { id: "laitue-mer", nom: "Laitue de mer", zone: "plage", forme: "feuille", c: "#5fc04a", c2: "#3f9a3a", eau: true, ram: "un petit bout d'algue verte laissé par la marée",
    fait: "C'est une algue verte, fine et plissée comme une feuille. Elle pousse dans l'eau salée, près du bord, et aussi là où les rivières arrivent à la mer.", conseil: "On ne goûte jamais ce que la mer a rejeté. Certaines algues se mangent, mais seulement avec un adulte qui s'y connaît." },
  { id: "panicaut", nom: "Panicaut de mer", zone: "plage", forme: "chardon", c: "#8ab0c8", c2: "#4f7a9a",
    ph: "Clic ! Tu photographies le panicaut de mer sans le toucher : il est rare et il pique.",
    fait: "Cette plante bleu-gris, aux feuilles piquantes, pousse dans le sable près de la mer. Elle est rare dans certaines régions.", conseil: "Souvent rare et piquante : on la laisse tranquille et on la prend seulement en photo." },
  // rochers et montagne
  { id: "edelweiss", nom: "Edelweiss", zone: "rochers et montagne", forme: "etoile", c: "#f4f4ea", c2: "#d8d8c0",
    ph: "Clic ! Tu photographies l'edelweiss sans y toucher : cette fleur est rare.",
    fait: "Cette fleur de haute montagne est couverte de poils blancs et doux qui la protègent du froid et du vent. Elle est rare dans plusieurs pays.", conseil: "Elle est rare : on la laisse tranquille et on la prend seulement en photo." },
  { id: "joubarbe", nom: "Joubarbe", zone: "rochers et montagne", forme: "rosette", c: "#6aa05a", c2: "#a05a6a", ram: "une petite feuille épaisse de joubarbe tombée sur la pierre",
    fait: "Ses feuilles épaisses gardent l'eau. Elle pousse sur les rochers et sur les vieux toits. Son nom latin, Sempervivum, veut dire « toujours vivant ».", conseil: "On la laisse sur ses rochers et on ne la goûte pas." },
  { id: "lichen-jaune", nom: "Lichen jaune", zone: "rochers et montagne", forme: "lichen", c: "#e0b020", c2: "#f2d050",
    ph: "Clic ! Tu photographies un lichen jaune sans le gratter : il met des années à grandir.",
    fait: "Un lichen est un champignon qui vit avec une algue minuscule, ensemble. Il grandit très lentement sur les pierres.", conseil: "On ne gratte jamais un lichen : il a peut-être des dizaines d'années. On le photographie et on ne le goûte pas." },
  // dunes
  { id: "oyat", nom: "Oyat", zone: "dunes", forme: "touffe", c: "#b8c070", c2: "#8a9a4a", ram: "un brin d'oyat sec tombé sur le sable",
    fait: "Ses longues racines retiennent le sable : sans lui, le vent déplacerait les dunes.", conseil: "On ne marche pas sur les oyats : ils protègent la dune. On reste sur les passages." },
  { id: "immortelle", nom: "Immortelle des dunes", zone: "dunes", forme: "fleur", c: "#f2c820", c2: "#c28a10", ram: "une petite fleur jaune sèche tombée dans le sable",
    fait: "Ses petites fleurs jaunes gardent leur couleur quand elles sèchent : c'est pour cela qu'on l'appelle « immortelle ».", conseil: "On ramasse seulement ce qui est tombé. Ne jamais goûter une plante sauvage." },
  { id: "liseron-sable", nom: "Liseron des sables", zone: "dunes", forme: "entonnoir", c: "#f0a0c8", c2: "#ffffff",
    ph: "Clic ! Tu photographies le liseron des sables sans le toucher ni le goûter.",
    fait: "Ses feuilles épaisses et arrondies résistent au sable et au sel. Ses fleurs roses en forme d'entonnoir poussent presque à ras du sable. Il est rare dans certaines régions.", conseil: "Ne pas toucher ni goûter : certains liserons peuvent rendre malade. On le photographie et on évite de piétiner les dunes." },
  // champs de terre
  { id: "ble", nom: "Blé", zone: "champs de terre", forme: "epi", c: "#e0c050", c2: "#b8982c", ram: "un épi de blé tombé au bord du champ",
    fait: "Un épi porte des grains. Écrasés, ils donnent la farine qui sert à faire le pain, après le travail des agriculteurs.", conseil: "On marche au bord des champs pour ne pas abîmer les cultures. On ne goûte pas les grains crus : le pain, c'est avec un adulte et du blé préparé." },
  { id: "bleuet", nom: "Bleuet", zone: "champs de terre", forme: "fleur", c: "#3f6ad8", c2: "#1f3a98", ram: "une fleur bleue tombée au bord d'un champ",
    fait: "Autrefois, on le voyait dans beaucoup de champs de blé. Il est devenu bien plus rare dans de nombreux endroits.", conseil: "On ramasse seulement ce qui est tombé. Ne jamais goûter une plante sauvage." },
  { id: "tournesol", nom: "Tournesol", zone: "champs de terre", forme: "fleur", c: "#f2b820", c2: "#5a3a1a", ram: "un pétale jaune tombé d'un tournesol",
    fait: "Quand il est jeune, il se tourne vers le soleil au fil de la journée. Les abeilles adorent sa fleur.", conseil: "On laisse les graines aux oiseaux et au fermier. On ne goûte pas ce qu'on trouve dans un champ." },
  // neige
  { id: "epicea", nom: "Épicéa", zone: "neige", forme: "cone", c: "#8a5a2c", c2: "#5a3a1c", ram: "un petit cône d'épicéa tombé dans la neige",
    fait: "Ses branches souples laissent bien glisser la neige. Ses cônes tombent entiers au sol.", conseil: "Les graines des cônes nourrissent les oiseaux et les écureuils. Ne jamais goûter une plante sauvage." },
  { id: "saxifrage", nom: "Saxifrage pourpre", zone: "neige", forme: "fleur5", c: "#b04aa8", c2: "#f0d0f0",
    ph: "Clic ! Tu photographies la saxifrage pourpre sans y toucher : elle est fragile et parfois rare.",
    fait: "Cette minuscule fleur pousse en petit coussin dans les endroits froids et rocailleux. Elle fait partie des premières fleurs du printemps en montagne.", conseil: "Elle est fragile et parfois rare : on la laisse tranquille et on la prend seulement en photo." },
  { id: "cladonie", nom: "Lichen des rennes", zone: "neige", forme: "lichen", c: "#c8d8c0", c2: "#eef4ea",
    ph: "Clic ! Tu photographies un lichen des rennes sans le toucher : il pousse très lentement.",
    fait: "Les rennes et les caribous en mangent surtout en hiver. Il pousse très lentement et devient cassant quand il est sec.", conseil: "On ne l'arrache pas : il met très longtemps à repousser. On le photographie." },
  // terre volcanique
  { id: "vigne", nom: "Feuille de vigne", zone: "terre volcanique", forme: "feuille3", c: "#6aa83a", c2: "#3f7a2b", ram: "une feuille de vigne tombée au pied du cep",
    fait: "La terre des volcans est très bonne pour les plantes. On cultive de la vigne sur les pentes de certains volcans, comme l'Etna en Sicile.", conseil: "Les raisins ne se cueillent pas sans permission. Le raisin et les feuilles se mangent seulement avec un adulte qui s'y connaît ; on ne goûte pas ce qu'on trouve dehors." },
  { id: "genet", nom: "Genêt", zone: "terre volcanique", forme: "grappe", c: "#f2c820", c2: "#5a8a2c",
    ph: "Clic ! Tu photographies le genêt sans y toucher ni le goûter : il peut rendre malade.",
    fait: "Le genêt de l'Etna pousse sur les pentes du volcan, en Sicile, et se couvre de grappes de fleurs jaunes au début de l'été.", conseil: "Il peut rendre malade : on ne touche pas et on ne goûte pas. On le prend seulement en photo, de loin." },
  { id: "lichen-lave", nom: "Lichen des laves", zone: "terre volcanique", forme: "lichen", c: "#a8a8a0", c2: "#d8d8d0",
    ph: "Clic ! Tu photographies un lichen sur la roche de lave, sans le gratter.",
    fait: "Sur la roche de lave refroidie, les lichens et les mousses sont parmi les premiers à s'installer. Ensuite, ils aident d'autres plantes à pousser.", conseil: "On ne gratte jamais un lichen. On le photographie." },
  // hauts plateaux
  { id: "lavande", nom: "Lavande", zone: "hauts plateaux", forme: "grappe", c: "#8a6ac8", c2: "#5a8a3a", ram: "un petit épi de lavande sec tombé au sol",
    fait: "Ses fleurs sentent très bon et attirent les abeilles et les papillons. Elle aime le soleil et la terre sèche, comme sur certains plateaux du sud de la France.", conseil: "On peut la sentir doucement. On ne la goûte pas : même les plantes de cuisine se mangent seulement avec un adulte qui s'y connaît." },
  { id: "thym", nom: "Thym", zone: "hauts plateaux", forme: "touffe", c: "#6a9a5a", c2: "#c8a0d0", ram: "une petite brindille de thym tombée au sol",
    fait: "Cette petite plante aime les terrains secs, pierreux et ensoleillés. Ses toutes petites feuilles sentent fort.", conseil: "On ne goûte pas une plante sauvage, même si elle sent bon : le thym de cuisine se mange avec un adulte qui s'y connaît." },
  { id: "stipe", nom: "Stipe plumeuse", zone: "hauts plateaux", forme: "plume", c: "#e8e4d0", c2: "#b8b090",
    ph: "Clic ! Tu photographies la stipe plumeuse sans y toucher : elle est rare dans plusieurs régions.",
    fait: "Ses graines portent de longues plumes argentées que le vent emporte. Elle est rare dans plusieurs régions.", conseil: "Elle est rare : on la laisse tranquille et on la prend seulement en photo." },
  // falaises du vent
  { id: "armerie", nom: "Armérie maritime", zone: "falaises du vent", forme: "boule", c: "#f08ab0", c2: "#5a9a4a", ram: "une petite fleur rose sèche tombée de la touffe",
    fait: "Ses petites boules de fleurs roses résistent au vent salé des falaises et des côtes. Elle fleurit surtout au printemps et en été.", conseil: "On reste sur les sentiers : les bords des falaises sont dangereux." },
  { id: "ajonc", nom: "Ajonc", zone: "falaises du vent", forme: "fleur5", c: "#f2d020", c2: "#c29a10", ram: "une fleur jaune tombée au pied d'un ajonc",
    fait: "Ses épines le protègent. Ses fleurs jaunes peuvent sentir un peu la noix de coco et nourrissent les abeilles.", conseil: "Il pique : on ne touche que ce qui est tombé, doucement, et on ne se frotte pas au buisson. Ne jamais goûter." },
  { id: "bruyere", nom: "Bruyère cendrée", zone: "falaises du vent", forme: "grappe", c: "#a04a98", c2: "#4f7a3a", ram: "une petite fleur violette tombée d'une bruyère",
    fait: "Ses petites fleurs en clochettes violettes couvrent des landes en été, et les abeilles les visitent.", conseil: "On reste sur les sentiers pour ne pas écraser les landes. Ne jamais goûter une plante sauvage." },
  // vieille mine
  { id: "lierre", nom: "Lierre", zone: "vieille mine", forme: "feuille3", c: "#2f6a3a", c2: "#9ac8a0",
    ph: "Clic ! Tu photographies le lierre sans y toucher ni le goûter : il peut rendre malade.",
    fait: "Il grimpe sur les murs et les arbres en s'accrochant avec de petites racines. Ses fleurs d'automne nourrissent des insectes.", conseil: "Il peut rendre malade, surtout ses baies : on ne touche pas et on ne goûte pas. On le prend seulement en photo." },
  { id: "scolopendre", nom: "Scolopendre", zone: "vieille mine", forme: "ruban", c: "#4f9a3a", c2: "#2c6a2b", ram: "une longue feuille de scolopendre tombée au pied d'un mur",
    fait: "Cette fougère a des feuilles entières en forme de long ruban. Elle aime les endroits frais et humides, comme les vieux murs et les puits.", conseil: "Ne jamais goûter une plante sauvage. On la laisse pousser sur son mur." },
  { id: "mousse-brillante", nom: "Mousse brillante", zone: "vieille mine", forme: "lichen", c: "#a8d850", c2: "#e8f8a0",
    ph: "Clic ! Tu photographies une mousse brillante sans y toucher : elle est fragile et rare.",
    fait: "Dans certaines grottes sombres, cette mousse renvoie la lumière comme de petits miroirs et brille d'un vert doré. Elle ne fabrique pas sa lumière.", conseil: "Elle est fragile et rare : on la regarde et on la photographie, sans la toucher." },
];
const NB_HERBIER = HERBIER.length;
const HERBIER_PAR_ID = {};
HERBIER.forEach(p => { HERBIER_PAR_ID[p.id] = p; });

function herbierListe(p) { return p && p.herbier && typeof p.herbier === "object" && !Array.isArray(p.herbier) ? p.herbier : {}; }
function herbierNb(p) { const l = herbierListe(p); return HERBIER.filter(x => l[x.id]).length; }
function herbierComplet(p) { return herbierNb(p) >= NB_HERBIER; }
function herbierPremier(p) { const l = herbierListe(p), k = Object.keys(l).find(i => HERBIER_PAR_ID[i]); return k ? HERBIER_PAR_ID[k] : null; }

// ---------- les points lumineux dans le monde ----------
const hbr_etat = { points: null, geo: null, liste: [], t: 0, delai: 0 };
function hbr_alea(graine) {
  let s = graine | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hbr_hash(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
function hbr_placer(monde, plante, deja) {
  const zn = monde.zones.find(z => z.nom === plante.zone); if (!zn) return null;
  const rng = hbr_alea(hbr_hash(plante.id)), villages = monde.villages || [];
  const eauProche = (x, z) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (const d of [3, 6]) if (monde.dansLEau(x + Math.cos(a) * d, z + Math.sin(a) * d)) return true; } return false; };
  let meilleur = null;
  for (let essai = 0; essai < 700; essai++) {
    const strict = essai < 450;
    const a = rng() * Math.PI * 2, d = (0.15 + 0.75 * Math.sqrt(rng())) * zn.rayon;
    const x = zn.centre.x + Math.cos(a) * d, z = zn.centre.z + Math.sin(a) * d;
    if (monde.zoneA(x, z) !== zn.nom || monde.dansLEau(x, z)) continue;
    if (villages.some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + 4)) continue;
    if (monde.maison && Math.hypot(x - monde.maison.x, z - monde.maison.z) < 10) continue;
    if (Math.hypot(x, z + 3) < 12) continue;
    if (deja.some(o => Math.hypot(x - o.x, z - o.z) < 14)) continue;
    const h0 = monde.hauteurSol(x, z);
    if (Math.abs(monde.hauteurSol(x + 1.5, z) - h0) > 0.9 || Math.abs(monde.hauteurSol(x, z + 1.5) - h0) > 0.9) continue;
    let obs = []; try { obs = obstaclesAutour(x - 7, z - 7, x + 7, z + 7); } catch (e) { obs = []; }
    if (obs.some(o => Math.hypot(x - o.x, z - o.z) < o.r + 1)) continue;
    if (strict) {
      if (!obs.some(o => Math.hypot(x - o.x, z - o.z) < o.r + 6)) continue;   // près d'un arbre, d'un rocher ou d'un autre décor
      if (plante.eau && !eauProche(x, z)) continue;
    }
    meilleur = { x, z }; break;
  }
  return meilleur;
}
function hbr_texture() {
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.95)"); r.addColorStop(0.6, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(c); return t;
}
function construireHerbier(scene, monde) {
  if (hbr_etat.points) return;
  const deja = []; hbr_etat.liste = [];
  for (const pl of HERBIER) {
    const p = hbr_placer(monde, pl, deja); if (!p) continue;
    deja.push(p);
    hbr_etat.liste.push({ id: pl.id, x: p.x, z: p.z, y: monde.hauteurSol(p.x, p.z) + 0.4, photo: !pl.ram });
  }
  const n = hbr_etat.liste.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  hbr_etat.liste.forEach((o, i) => {
    pos[i * 3] = o.x; pos[i * 3 + 1] = o.y; pos[i * 3 + 2] = o.z;
    // or doux : plante à ramasser ; bleu clair : plante à photographier
    const c = o.photo ? [0.25, 0.65, 1] : [1, 0.75, 0.1]; col.set(c, i * 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1.3, map: hbr_texture(), vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.name = "herbier"; scene.add(pts);
  hbr_etat.points = pts; hbr_etat.geo = geo;
  hbr_cacherTrouvees();
}
function hbr_cacherTrouvees() {
  if (!hbr_etat.geo) return;
  const l = herbierListe(typeof partie !== "undefined" ? partie : null), a = hbr_etat.geo.attributes.position;
  hbr_etat.liste.forEach((o, i) => { a.setY(i, l[o.id] ? -500 : o.y); });
  a.needsUpdate = true;
}
function majHerbier(dt, t, joueurPos) {
  if (!hbr_etat.points) return;
  hbr_etat.points.material.opacity = 0.8 + 0.18 * Math.sin(t * 2.2);
  hbr_etat.delai -= dt;
  if (hbr_etat.delai <= 0) { hbr_etat.delai = 1; hbr_cacherTrouvees(); }   // une nouvelle partie ou un chargement remet les points à jour
}

// ---------- ramasser / photographier ----------
function herbierProche(p) {
  if (!hbr_etat.points || typeof partie === "undefined" || !partie) return null;
  const l = herbierListe(partie);
  let best = null, bd = 3 * 3;
  for (const o of hbr_etat.liste) {
    if (l[o.id]) continue;
    const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2;
    if (d < bd) { bd = d; best = o; }
  }
  if (!best) return null;
  const pl = HERBIER_PAR_ID[best.id];
  const texte = pl.ram ? `Appuie sur E pour ramasser (herbier) : ${pl.nom}` : `Appuie sur E pour photographier (herbier) : ${pl.nom}`;
  return { texte, faire: () => herbierTrouver(pl.id) };
}
function herbierTrouver(id) {
  const pl = HERBIER_PAR_ID[id]; if (!pl || !partie) return false;
  if (!partie.herbier || typeof partie.herbier !== "object" || Array.isArray(partie.herbier)) partie.herbier = {};
  if (partie.herbier[id]) return false;
  const premiere = herbierNb(partie) === 0;
  partie.herbier[id] = 1;
  hbr_cacherTrouvees();
  let msg = pl.ram ? `Tu ramasses ${pl.ram}.` : pl.ph;
  msg += ` ${pl.nom} est dans ton herbier (${herbierNb(partie)} / ${NB_HERBIER}).`;
  try { if (typeof sonEffet === "function") sonEffet(pl.ram ? "soin" : "menu"); } catch (e) { /* pas de son */ }
  try { if (premiere && typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as commencé ton herbier avec : ${pl.nom}.`); } catch (e) { /* rien */ }
  try {
    if (typeof verifierTrophees === "function") for (const t of verifierTrophees(partie) || []) msg += `  —  Trophée : ${String(t.nom).replace(/\s*!+\s*$/, "")} !`;
  } catch (e) { /* rien */ }
  try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
  try { if (typeof noterJournalDeBord === "function") noterJournalDeBord(); } catch (e) { /* rien */ }
  if (typeof messageTemporaire === "function") messageTemporaire(msg, 7000);
  return true;
}

// ---------- le carnet : onglet « Herbier » ----------
function hbr_svg(pl) {
  const c = pl.c, c2 = pl.c2, ombre = "rgba(0,0,0,.25)";
  const petales = (n, rx, ry, cy, fill) => { let s = ""; for (let i = 0; i < n; i++) s += `<ellipse cx="24" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ombre}" stroke-width=".8" transform="rotate(${i * 360 / n} 24 24)"/>`; return s; };
  let f = "";
  switch (pl.forme) {
    case "fleur": f = petales(8, 3.6, 8, 12, c) + `<circle cx="24" cy="24" r="5.5" fill="${c2}"/>`; break;
    case "fleur3": f = petales(3, 7, 10, 13, c) + petales(3, 3.5, 7, 13, c2).replace(/rotate\((\d+)/g, (m, a) => `rotate(${+a + 60}`); break;
    case "fleur4": f = petales(4, 9, 10, 15, c) + `<circle cx="24" cy="24" r="4.5" fill="${c2}"/>`; break;
    case "fleur5": f = petales(5, 5.5, 8.5, 13, c) + `<circle cx="24" cy="24" r="4" fill="${c2}"/>`; break;
    case "etoile": f = petales(8, 3, 11, 12, c) + petales(8, 2.2, 7, 15, c2) + `<circle cx="24" cy="24" r="3" fill="#e8c840"/>`; break;
    case "entonnoir": f = `<path d="M6 12 Q24 4 42 12 Q36 34 24 40 Q12 34 6 12Z" fill="${c}" stroke="${ombre}"/><path d="M24 40 Q18 26 24 14 Q30 26 24 40Z" fill="${c2}" opacity=".7"/>`; break;
    case "feuille": f = `<path d="M8 40 Q6 10 40 8 Q44 40 8 40Z" fill="${c}" stroke="${ombre}"/><path d="M8 40 Q22 26 38 12" stroke="${c2}" stroke-width="2" fill="none"/>`; break;
    case "feuille3": f = `<path d="M24 42 L24 28" stroke="${c2}" stroke-width="3"/><path d="M24 30 L8 26 L12 14 L20 16 L24 4 L28 16 L36 14 L40 26Z" fill="${c}" stroke="${ombre}" stroke-linejoin="round"/><path d="M24 30 L24 10 M24 28 L13 18 M24 28 L35 18" stroke="${c2}" stroke-width="1.4" fill="none"/>`; break;
    case "trefle": f = [[24, 14], [14, 28], [34, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="${ombre}"/>`).join("") + `<path d="M24 28 L24 44" stroke="${c2}" stroke-width="3"/>`; break;
    case "fougere": f = `<path d="M24 44 Q24 20 30 4" stroke="${c2}" stroke-width="2.4" fill="none"/>` + [0, 1, 2, 3, 4, 5].map(i => { const y = 38 - i * 6, x = 24 + (38 - y) * 0.16, w = 12 - i * 1.4; return `<path d="M${x} ${y} l${-w} -5 M${x} ${y} l${w} -5" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; }).join(""); break;
    case "nenuphar": f = `<path d="M24 24 L40 14 A18 18 0 1 1 24 6Z" fill="${c}" stroke="${ombre}" transform="rotate(30 24 24)"/><circle cx="35" cy="34" r="4" fill="${c2}"/>`; break;
    case "epi": f = `<path d="M24 46 L24 10" stroke="${c2}" stroke-width="2.4"/>` + [0, 1, 2, 3, 4].map(i => `<ellipse cx="19.5" cy="${34 - i * 6.5}" rx="3" ry="5" fill="${c}" transform="rotate(-25 19.5 ${34 - i * 6.5})"/><ellipse cx="28.5" cy="${34 - i * 6.5}" rx="3" ry="5" fill="${c}" transform="rotate(25 28.5 ${34 - i * 6.5})"/>`).join("") + `<ellipse cx="24" cy="7" rx="3" ry="5" fill="${c}"/>`; break;
    case "touffe": f = [[-14, 12], [-7, 6], [0, 2], [7, 6], [14, 12]].map(([dx, tx]) => `<path d="M${24 + dx / 3} 44 Q${24 + dx / 2} 24 ${24 + dx} ${tx + 2}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("") + `<circle cx="14" cy="14" r="2" fill="${c2}"/><circle cx="34" cy="14" r="2" fill="${c2}"/>`; break;
    case "lichen": f = [[14, 28, 9], [26, 22, 10], [34, 32, 8], [22, 34, 8], [12, 16, 5], [36, 16, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ombre}" stroke-width=".8"/>`).join("") + [[20, 24], [30, 30], [26, 16], [14, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c2}"/>`).join(""); break;
    case "cone": f = `<path d="M24 4 L24 8" stroke="${c2}" stroke-width="3"/><ellipse cx="24" cy="26" rx="11" ry="18" fill="${c}" stroke="${ombre}"/>` + [14, 22, 30, 38].map(y => `<path d="M14 ${y} Q24 ${y + 8} 34 ${y}" stroke="${c2}" stroke-width="1.6" fill="none"/>`).join(""); break;
    case "algue": f = `<path d="M24 46 Q10 30 18 18 Q8 12 14 4 M24 46 Q34 30 28 18 Q40 12 34 4 M24 46 L24 10" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>` + [[16, 26], [32, 26], [24, 20], [14, 12], [34, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c2}"/>`).join(""); break;
    case "chardon": f = `<path d="M24 46 L24 24" stroke="${c2}" stroke-width="3"/><ellipse cx="24" cy="18" rx="8" ry="10" fill="${c}" stroke="${ombre}"/>` + petales(7, 2, 8, 6, c2).replace(/cy="6"/g, 'cy="8"'); break;
    case "rosette": f = petales(10, 3.6, 12, 12, c) + petales(6, 3, 8, 15, c2) + `<circle cx="24" cy="24" r="3" fill="${c}"/>`; break;
    case "grappe": f = `<path d="M24 46 L24 8" stroke="${c2}" stroke-width="2.4"/>` + [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${19 + (i % 2) * 10}" cy="${12 + i * 5.5}" r="4" fill="${c}" stroke="${ombre}" stroke-width=".8"/>`).join("") + `<circle cx="24" cy="8" r="3.4" fill="${c}"/>`; break;
    case "plume": f = `<path d="M18 46 Q22 24 36 6" stroke="${c2}" stroke-width="2" fill="none"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${19 + i * 2.4} ${40 - i * 5} l-8 -3 M${19 + i * 2.4} ${40 - i * 5} l8 -6" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join(""); break;
    case "boule": f = `<path d="M24 46 Q24 36 24 28" stroke="${c2}" stroke-width="2.6"/>` + petales(9, 3.4, 8, 16, c) + `<circle cx="24" cy="24" r="6" fill="${c}"/>`; break;
    case "ruban": f = `<path d="M10 44 Q8 20 22 4 Q30 20 28 44Z" fill="${c}" stroke="${ombre}"/><path d="M19 42 Q18 24 22 10" stroke="${c2}" stroke-width="1.6" fill="none"/><path d="M30 44 Q30 28 38 16 Q42 30 38 44Z" fill="${c}" stroke="${ombre}" opacity=".85"/>`; break;
    default: f = `<circle cx="24" cy="24" r="14" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="Dessin : ${pl.nom}">${f}</svg>`;
}
function hbr_css() {
  if (document.getElementById("hbr_css")) return;
  const s = document.createElement("style"); s.id = "hbr_css";
  s.textContent = `
  .hbr_zone{margin:0 0 16px}.hbr_zone h3{margin:0 0 4px;font-size:17px}
  .hbr_cle{font-size:13px;color:#4f5f4c;margin:0 0 10px;line-height:1.4}
  .hbr_grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
  .hbr_carte{background:#f4f6f1;border-radius:12px;padding:10px;display:flex;gap:10px;align-items:flex-start;line-height:1.4;font-size:14px}
  .hbr_carte.pas{opacity:.78;filter:grayscale(1);align-items:center}
  .hbr_dessin{flex:none;width:52px;height:52px;border-radius:50%;background:#fff;border:2px solid #cfd8c8;display:flex;align-items:center;justify-content:center}
  .hbr_carte b{font-size:15px;display:block}
  .hbr_how{font-size:12px;color:#2f7a2b;font-weight:600}
  .hbr_fait{margin:4px 0 0}.hbr_cons{margin:4px 0 0;background:#fff7dd;border-radius:8px;padding:4px 8px;font-size:13px}
  @media (max-width:480px){.hbr_grille{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
}
function herbierHtml() {
  hbr_css();
  const l = herbierListe(typeof partie !== "undefined" ? partie : null), zones = [];
  HERBIER.forEach(p => { if (!zones.includes(p.zone)) zones.push(p.zone); });
  let h = `<p class="hbr_cle">Herbier : <b>${herbierNb(typeof partie !== "undefined" ? partie : null)} / ${NB_HERBIER}</b> plantes. On ramasse seulement une feuille ou une fleur déjà tombée, jamais on n'arrache. Les plantes rares, fragiles ou qui peuvent rendre malade, on les prend seulement en photo. Cherche les petits points lumineux dans chaque zone (jaunes : à ramasser, bleus : à photographier) et appuie sur ${typeof TOUCHES !== "undefined" ? TOUCHES.k("agir") : "E"}.</p>`;
  for (const z of zones) {
    const plantes = HERBIER.filter(p => p.zone === z), nb = plantes.filter(p => l[p.id]).length;
    h += `<section class="hbr_zone"><h3>${z.charAt(0).toUpperCase() + z.slice(1)}</h3><p class="hbr_cle">${nb} / ${plantes.length} plantes</p><div class="hbr_grille">`;
    for (const p of plantes) {
      if (!l[p.id]) { h += `<div class="hbr_carte pas"><span class="hbr_dessin" aria-hidden="true">?</span><div><b>???</b><span class="hbr_how">Pas encore trouvée</span></div></div>`; continue; }
      h += `<div class="hbr_carte"><span class="hbr_dessin">${hbr_svg(p)}</span><div><b>${p.nom}</b><span class="hbr_how">${p.ram ? "Ramassée" : "Photographiée"} · ${p.zone}</span><p class="hbr_fait">${p.fait}</p><p class="hbr_cons">${p.conseil}</p></div></div>`;
    }
    h += "</div></section>";
  }
  return h;
}

function etatHerbier() {
  const l = herbierListe(typeof partie !== "undefined" ? partie : null);
  return { nb: hbr_etat.liste.length, total: NB_HERBIER, trouvees: herbierNb(typeof partie !== "undefined" ? partie : null), objets: hbr_etat.points ? 1 : 0,
    liste: hbr_etat.liste.map(o => ({ id: o.id, x: o.x, z: o.z, photo: o.photo, trouvee: !!l[o.id] })) };
}
