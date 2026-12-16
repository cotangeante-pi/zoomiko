// traces.js : PISTES ET EMPREINTES (A-FAIRE section 28, Codeur 84).
// Dans chaque zone (sauf la vieille mine), une trace de vrai animal est posée au sol : empreintes dans la neige, la boue ou le sable, noisettes rongées,
// copeaux de castor, terrier, pelote de chouette... On s'approche, on appuie sur E (ou sur le gros bouton E du téléphone) : une fenêtre montre la trace
// et quatre animaux du guide d'empreintes ; on choisit. Une bonne réponse fait apparaître une piste de petites marques au sol qui mène à une créature du jeu
// inspirée de cet animal. Se tromper ne coûte rien : un indice, et après deux erreurs un choix de moins.
//
// INTERFACE (globales)
//   construireTraces(scene, monde)  une fois, après construireGrille : pose les traces (un petit plan par trace + un seul objet THREE.Points)
//   majTraces(dt, t, joueurPos)     chaque image : scintillement, pistes, apparition de la créature
//   tracesProche(p)                 null ou { texte, faire } pour l'invite « Appuie sur E » (jeu.js, chercherInvite)
//   tracesHtml()                    contenu de l'onglet « Pistes » du carnet (carnet.js) : le guide d'empreintes et les pistes suivies
//   tracesNb(partie), NB_TRACES, tracesCompletes(partie)   pour le trophée « Bon flair » (regles.js)
//   tracesOuvrir(id), tracesFermer(), etatTraces()          pour les essais
// Données : partie.traces = { idTrace: 1 (identifiée, la piste est là) | 2 (piste suivie jusqu'à la créature) }. Les anciennes parties n'en ont pas.
// Les aides internes commencent par tr_. Rien de magique : de vrais animaux et des faits simples.
"use strict";

// ---------- le guide : de petits dessins décrits une fois, dessinés en SVG (fenêtre, carnet) et en canvas (le sol du jeu) ----------
// éléments : ["e", cx, cy, rx, ry, rot, couleur] ellipse · ["c", cx, cy, r, couleur] rond · ["p", chemin, couleur] forme pleine · ["l", chemin, épaisseur, couleur] trait
// sans couleur : la couleur de l'empreinte ; "a" : une teinte plus claire de l'empreinte. Boîte de dessin : 48 x 48.
const TR_DESSINS = {
  patte4: [["e", 24, 33, 7.5, 6.5], ["e", 13, 21, 3.2, 4.6, -25], ["e", 20, 13.5, 3.2, 4.8, -8], ["e", 28, 13.5, 3.2, 4.8, 8], ["e", 35, 21, 3.2, 4.6, 25],
    ["c", 13, 16, 1.1], ["c", 19.5, 8.5, 1.1], ["c", 28.5, 8.5, 1.1], ["c", 35, 16, 1.1]],
  sabot2: [["p", "M17 6 Q8 24 15 42 Q23 38 23 25 Q23 13 17 6Z"], ["p", "M31 6 Q40 24 33 42 Q25 38 25 25 Q25 13 31 6Z"]],
  sabot4: [["p", "M16 10 Q8 22 13 36 Q22 33 22 25 Q22 16 16 10Z"], ["p", "M32 10 Q40 22 35 36 Q26 33 26 25 Q26 16 32 10Z"], ["e", 8, 43, 2.8, 2.4], ["e", 40, 43, 2.8, 2.4]],
  lievre: [["e", 13, 13, 4.2, 10.5, 8], ["e", 35, 13, 4.2, 10.5, -8], ["e", 20, 36, 3.2, 4], ["e", 29, 33, 3.2, 4]],
  oiseau3: [["l", "M24 28 L24 7", 2.6], ["l", "M24 28 L10 14", 2.6], ["l", "M24 28 L38 14", 2.6], ["l", "M24 28 L24 45", 2.6],
    ["c", 24, 6, 1.8], ["c", 9.5, 13.5, 1.8], ["c", 38.5, 13.5, 1.8]],
  palme: [["p", "M24 31 L6 11 Q24 2 42 11Z", "a"], ["l", "M24 31 L24 8", 2.4], ["l", "M24 31 L9 13", 2.4], ["l", "M24 31 L39 13", 2.4]],
  loutre: [["e", 24, 34, 9, 6.5], ["c", 8, 24, 3.6], ["c", 14, 14, 3.6], ["c", 24, 10, 3.6], ["c", 34, 14, 3.6], ["c", 40, 24, 3.6], ["l", "M8 24 Q24 17 40 24", 1.4, "a"]],
  blaireau: [["e", 24, 35, 12, 7], ["e", 9, 22, 2.8, 3.6], ["e", 16.5, 20, 2.8, 3.6], ["e", 24, 19, 2.8, 3.6], ["e", 31.5, 20, 2.8, 3.6], ["e", 39, 22, 2.8, 3.6],
    ["l", "M9 19 L8 8", 1.6], ["l", "M16.5 17 L16 6", 1.6], ["l", "M24 16 L24 5", 1.6], ["l", "M31.5 17 L32 6", 1.6], ["l", "M39 19 L40 8", 1.6]],
  hermine: [["e", 9, 41, 3, 3.8], ["e", 18, 38, 3, 3.8], ["e", 29, 21, 3, 3.8], ["e", 38, 18, 3, 3.8], ["c", 7, 36, 1], ["c", 16, 33, 1], ["c", 27, 16, 1], ["c", 36, 13, 1]],
  noisette: [["e", 24, 28, 13, 15, 0, "#c89a5a"], ["e", 24, 17, 7, 5, 0, "#4a3320"], ["l", "M16 14 L20 18 M32 14 L28 18", 1.4, "#4a3320"],
    ["e", 9, 43, 3, 1.6, 20, "#e8d2a0"], ["e", 39, 41, 3, 1.6, -20, "#e8d2a0"]],
  copeau: [["p", "M9 45 L9 23 L17 6 L25 23 L25 45Z", "#d9b878"], ["l", "M9 23 L25 23", 1.2, "#9a7a40"], ["e", 36, 38, 5.5, 2.2, -25, "#ecd9a8"],
    ["e", 39, 27, 4.6, 2, 30, "#ecd9a8"], ["e", 34, 46, 4, 1.8, 5, "#ecd9a8"]],
  terrier: [["e", 24, 37, 21, 9, 0, "#8a6a44"], ["e", 24, 32, 11, 7, 0, "#2a1c12"]],
  terrier3: [["e", 13, 33, 8, 4, 0, "#c4a068"], ["c", 13, 31, 4.2, "#2a1c12"], ["e", 31, 22, 8, 4, 0, "#c4a068"], ["c", 31, 20, 4.2, "#2a1c12"],
    ["e", 37, 40, 8, 4, 0, "#c4a068"], ["c", 37, 38, 4.2, "#2a1c12"]],
  pelote: [["e", 24, 26, 10, 15, 20, "#6d5e50"], ["l", "M18 16 L24 22 M22 11 L28 18 M17 28 L25 34 M26 22 L31 29", 1.1, "#948270"], ["l", "M20 31 L29 18", 1.8, "#efe6d2"]],
};

// l'animal : id, nom, dessin, k (échelle du dessin), taille, indice (ce qu'on regarde pour le reconnaître), fait (vrai et simple), pas (animaux avec qui on le confond trop)
const TR_ANIMAUX = [
  { id: "renard", nom: "Renard", art: "un renard", dessin: "patte4", k: 0.8, taille: "environ 5 cm de long",
    indice: "4 doigts avec de petites griffes, et une trace en ligne bien droite.",
    fait: "Le renard a de grandes oreilles et il entend très bien. Il peut même repérer une souris qui court sous la neige, puis il bondit dessus. Le renard polaire a des poils sous les pattes qui l'aident à ne pas avoir froid.", pas: ["loup"] },
  { id: "loup", nom: "Loup", art: "un loup", dessin: "patte4", k: 1, taille: "environ 10 cm de long, presque comme ta paume",
    indice: "4 doigts avec des griffes, comme celle d'un renard mais en plus grosse. Un grand chien laisse presque la même trace.",
    fait: "Le loup vit en famille, la meute. Les loups se parlent en hurlant, et un hurlement s'entend parfois de très loin.", pas: ["renard"] },
  { id: "chevreuil", nom: "Chevreuil", art: "un chevreuil", dessin: "sabot2", k: 1, taille: "environ 5 cm de long",
    indice: "2 doigts en forme de virgules face à face : un sabot fendu en deux.",
    fait: "Le chevreuil mange des feuilles, des bourgeons et des herbes, surtout le matin et le soir. Le mâle porte des bois qui tombent chaque année et repoussent.", pas: ["sanglier"] },
  { id: "sanglier", nom: "Sanglier", art: "un sanglier", dessin: "sabot4", k: 1, taille: "environ 6 cm de long",
    indice: "2 sabots larges, et souvent 2 petites marques derrière : les ergots, qui touchent le sol quand la terre est molle.",
    fait: "Le sanglier fouille la terre avec son groin pour trouver des racines, des vers et des glands. Il aime se rouler dans la boue : cela le rafraîchit.", pas: ["chevreuil"] },
  { id: "lievre", nom: "Lièvre", art: "un lièvre", dessin: "lievre", k: 1, taille: "les grandes empreintes font environ 10 cm",
    indice: "2 longues empreintes placées devant 2 petites : en bondissant, le lièvre pose ses grandes pattes arrière devant ses petites pattes avant.",
    fait: "Le lièvre ne creuse pas de terrier : il se couche dans un petit creux de l'herbe. Ses petits naissent déjà les yeux ouverts. Il court très vite pour échapper à ses ennemis.", pas: [] },
  { id: "mouette", nom: "Mouette", art: "une mouette", dessin: "palme", k: 1, taille: "environ 6 cm de large",
    indice: "3 doigts réunis par une peau, la palme : une patte qui sait marcher sur la plage et nager.",
    fait: "La mouette vit près de la mer. Elle mange des poissons, des crabes, des vers. Elle sait taper des pattes sur le sable mouillé pour faire sortir les vers.", pas: ["oiseau"] },
  { id: "oiseau", nom: "Petit oiseau", art: "un petit oiseau", dessin: "oiseau3", k: 0.7, taille: "environ 3 cm",
    indice: "3 doigts qui vont vers l'avant et 1 doigt vers l'arrière, tout fins, sans palme.",
    fait: "Un oiseau qui se perche a un doigt derrière : il lui sert à bien s'accrocher à la branche.", pas: ["mouette"] },
  { id: "ecureuil", nom: "Écureuil", art: "un écureuil", dessin: "noisette", k: 0.8, taille: "une noisette d'environ 2 cm",
    indice: "une noisette ouverte en deux, comme fendue, avec des traces de petites dents sur le bord.",
    fait: "L'écureuil roux cache des graines et des noisettes dans le sol pour l'hiver. Il en oublie souvent quelques-unes, et de petits arbres peuvent en pousser.", pas: [] },
  { id: "blaireau", nom: "Blaireau", art: "un blaireau", dessin: "blaireau", k: 0.85, taille: "environ 6 cm de large",
    indice: "5 doigts en ligne, avec de longues griffes qui marquent la terre devant.",
    fait: "Le blaireau creuse un grand terrier avec plusieurs entrées. Il sort surtout la nuit et mange des vers de terre, des fruits et des racines.", pas: [] },
  { id: "loutre", nom: "Loutre", art: "une loutre", dessin: "loutre", k: 0.85, taille: "environ 6 cm, ronde",
    indice: "5 doigts bien ronds, avec une peau entre eux, tout près de l'eau.",
    fait: "La loutre nage très bien, grâce à ses pattes palmées et à sa longue queue. Elle mange surtout des poissons. Elle aime les rivières propres.", pas: [] },
  { id: "castor", nom: "Castor", art: "un castor", dessin: "copeau", k: 0.85, taille: "des copeaux de 3 à 8 cm",
    indice: "du bois clair, taillé en pointe comme un crayon, avec des copeaux tout autour.",
    fait: "Le castor coupe des arbres avec ses grandes dents, les incisives, qui sont orange. Il construit des barrages et une hutte dans l'eau. Ses dents repoussent toute sa vie.", pas: [] },
  { id: "hermine", nom: "Hermine", art: "une hermine", dessin: "hermine", k: 0.85, taille: "environ 2 cm chacune",
    indice: "de toutes petites empreintes groupées par deux, séparées par un bond.",
    fait: "L'hermine devient blanche en hiver dans les endroits froids, mais le bout de sa queue reste noir. Elle est fine, rapide et elle chasse des campagnols jusque dans les petits trous.", pas: [] },
  { id: "marmotte", nom: "Marmotte", art: "une marmotte", dessin: "terrier", k: 0.9, taille: "une entrée d'environ 25 cm, avec un gros tas de terre",
    indice: "un grand trou, avec un gros tas de terre rejetée devant.",
    fait: "La marmotte vit en famille dans un terrier. En cas de danger, l'une d'elles siffle fort pour prévenir les autres. L'hiver, elle dort plusieurs mois.", pas: ["suricate"] },
  { id: "suricate", nom: "Suricate", art: "un suricate", dessin: "terrier3", k: 0.9, taille: "des trous d'environ 8 cm",
    indice: "plusieurs petits trous tout proches, creusés ensemble.",
    fait: "Les suricates vivent en groupe. Pendant que les autres cherchent à manger, l'un d'eux monte la garde, debout, pour surveiller le ciel.", pas: ["marmotte"] },
  { id: "chouette", nom: "Chouette", art: "une chouette", dessin: "pelote", k: 0.9, taille: "environ 4 cm",
    indice: "une boule grise de poils, avec quelques tout petits os : c'est une pelote de réjection (le mot veut dire « rejetée »).",
    fait: "La chouette avale ses proies entières, sans les mâcher. Plus tard, elle rejette en pelote ce qu'elle ne digère pas : poils et petits os. On apprend ainsi ce qu'elle a mangé.", pas: [] },
];
const TR_ANIMAL = {};
TR_ANIMAUX.forEach(a => { TR_ANIMAL[a.id] = a; });

// la surface : couleur du sol marqué (fond), de l'empreinte, et la phrase qui décrit l'endroit
const TR_SURFACES = {
  neige: { fond: "#b4cad9", trait: "#46657d", phrase: "dans la neige fraîche" },
  boue: { fond: "#7a5a3a", trait: "#33200f", phrase: "dans la terre molle" },
  sable: { fond: "#cdb272", trait: "#6e531f", phrase: "dans le sable" },
  terre: { fond: "#7a6040", trait: "#2e2216", phrase: "sur un coin de terre nue" },
  cendre: { fond: "#7a6560", trait: "#1a0f0c", phrase: "dans la terre sombre" },
  herbe: { fond: "#58763c", trait: "#243a15", phrase: "dans l'herbe couchée" },
};
// les 14 pistes : zone, animal du guide, surface, disposition (ligne / tas / unique), marque de la piste, créature au bout de la piste
const TRACES = [
  { id: "lievre-pre", zone: "pré", animal: "lievre", surface: "terre", dispo: "ligne", marque: "lievre", creature: "Trèflet", lieu: "dans le pré" },
  { id: "chevreuil-foret", zone: "forêt", animal: "chevreuil", surface: "boue", dispo: "ligne", marque: "sabot2", creature: "Pousselin", lieu: "dans la forêt" },
  { id: "ecureuil-foret", zone: "forêt", animal: "ecureuil", surface: "herbe", dispo: "tas", marque: "patte4", creature: "Voletin", lieu: "au pied d'un arbre" },
  { id: "castor-etang", zone: "étang et rivière", animal: "castor", surface: "herbe", dispo: "tas", marque: "palme", creature: "Castorin", lieu: "au bord de l'eau", eau: true },
  { id: "loutre-etang", zone: "étang et rivière", animal: "loutre", surface: "boue", dispo: "ligne", marque: "loutre", creature: "Loutrin", lieu: "sur la berge", eau: true },
  { id: "mouette-plage", zone: "plage", animal: "mouette", surface: "sable", dispo: "ligne", marque: "palme", creature: "Mouettin", lieu: "sur la plage" },
  { id: "marmotte-rochers", zone: "rochers et montagne", animal: "marmotte", surface: "terre", dispo: "unique", marque: "blaireau", creature: "Marmottin", lieu: "entre les rochers" },
  { id: "suricate-dunes", zone: "dunes", animal: "suricate", surface: "sable", dispo: "unique", marque: "blaireau", creature: "Suricou", lieu: "dans les dunes" },
  { id: "blaireau-champs", zone: "champs de terre", animal: "blaireau", surface: "boue", dispo: "ligne", marque: "blaireau", creature: "Creusot", lieu: "au bord d'un champ" },
  { id: "renard-neige", zone: "neige", animal: "renard", surface: "neige", dispo: "ligne", marque: "patte4", creature: "Neigeron", lieu: "près des sapins" },
  { id: "hermine-neige", zone: "neige", animal: "hermine", surface: "neige", dispo: "ligne", marque: "hermine", creature: "Hermelin", lieu: "près du lac gelé" },
  { id: "sanglier-volcan", zone: "terre volcanique", animal: "sanglier", surface: "cendre", dispo: "ligne", marque: "sabot4", creature: "Pétardou", lieu: "sur la terre sombre" },
  { id: "loup-plateaux", zone: "hauts plateaux", animal: "loup", surface: "terre", dispo: "ligne", marque: "patte4", creature: "Étincelou", lieu: "dans l'herbe haute" },
  { id: "chouette-falaises", zone: "falaises du vent", animal: "chouette", surface: "herbe", dispo: "unique", marque: "oiseau3", creature: "Chouettin", lieu: "au pied d'un rocher" },
];
const NB_TRACES = TRACES.length;
const TR_PAR_ID = {};
TRACES.forEach(t => { TR_PAR_ID[t.id] = t; });

function tr_liste(p) { return p && p.traces && typeof p.traces === "object" && !Array.isArray(p.traces) ? p.traces : {}; }
function tracesNb(p) { const l = tr_liste(p); return TRACES.filter(t => l[t.id] >= 1).length; }
function tracesCompletes(p) { return tracesNb(p) >= NB_TRACES; }
function tr_part() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }

// ---------- dessins ----------
function tr_clair(hex) {   // teinte plus claire d'une couleur #rrggbb
  const n = parseInt(hex.slice(1), 16), m = c => Math.round(c + (255 - c) * 0.45);
  return "rgb(" + m(n >> 16) + "," + m((n >> 8) & 255) + "," + m(n & 255) + ")";
}
function tr_couleur(c, trait) { return c === undefined ? trait : c === "a" ? tr_clair(trait) : c; }
function tr_primSvg(d, trait) {
  const o = "rgba(0,0,0,.18)";
  switch (d[0]) {
    case "e": return `<ellipse cx="${d[1]}" cy="${d[2]}" rx="${d[3]}" ry="${d[4]}" fill="${tr_couleur(d[6], trait)}"${d[5] ? ` transform="rotate(${d[5]} ${d[1]} ${d[2]})"` : ""}/>`;
    case "c": return `<circle cx="${d[1]}" cy="${d[2]}" r="${d[3]}" fill="${tr_couleur(d[4], trait)}"/>`;
    case "p": return `<path d="${d[1]}" fill="${tr_couleur(d[2], trait)}" stroke="${o}" stroke-width=".6"/>`;
    default: return `<path d="${d[1]}" fill="none" stroke="${tr_couleur(d[3], trait)}" stroke-width="${d[2]}" stroke-linecap="round"/>`;
  }
}
function tr_dessinSvg(dessin, trait, k) {   // un dessin dans la boîte 48 x 48 (k = échelle autour du centre)
  const g = TR_DESSINS[dessin] || [];
  return `<g transform="translate(24 24) scale(${k || 1}) translate(-24 -24)">${g.map(d => tr_primSvg(d, trait)).join("")}</g>`;
}
// disposition de plusieurs exemplaires dans une boîte de 100 x 100 : [x, y, angle (degrés), échelle]
function tr_disposition(dispo) {
  if (dispo === "ligne") return [[34, 80, -4, 0.38], [66, 50, 5, 0.38], [34, 20, -3, 0.38]];
  if (dispo === "tas") return [[32, 62, 20, 0.42], [68, 36, -35, 0.42], [64, 74, 80, 0.34]];
  return [[50, 50, 0, 0.85]];
}
function tr_sceneSvg(t, taille) {   // la trace vue de haut, sur son sol (fenêtre et guide)
  const s = TR_SURFACES[t.surface], a = TR_ANIMAL[t.animal], px = taille || 150;
  let g = "";
  for (const [x, y, ang, e] of tr_disposition(t.dispo)) g += `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${e * 100 / 48}) translate(-24 -24)">${tr_dessinSvg(a.dessin, s.trait, a.k)}</g>`;
  return `<svg viewBox="0 0 100 100" width="${px}" height="${px}" role="img" aria-label="Dessin de la trace" style="border-radius:16px;background:${s.fond};display:block;flex:none">${g}</svg>`;
}
function tr_carteSvg(a, px) {   // le petit dessin d'un animal du guide
  const fond = a.dessin === "noisette" || a.dessin === "copeau" || a.dessin === "terrier" || a.dessin === "terrier3" || a.dessin === "pelote" ? "#d9cdb0" : "#eef0e6";
  return `<svg viewBox="0 0 48 48" width="${px || 56}" height="${px || 56}" role="img" aria-label="Dessin : ${a.nom}" style="border-radius:12px;background:${fond};flex:none">${tr_dessinSvg(a.dessin, "#4b4338", a.k)}</svg>`;
}

// canvas : le sol marqué dans le monde, et une petite marque pour la piste
function tr_canvasPrim(g, d, trait) {
  const c = tr_couleur(d[d[0] === "c" ? 4 : d[0] === "e" ? 6 : d[0] === "p" ? 2 : 3], trait);
  if (d[0] === "e") { g.fillStyle = c; g.beginPath(); g.ellipse(d[1], d[2], d[3], d[4], (d[5] || 0) * Math.PI / 180, 0, 6.2832); g.fill(); }
  else if (d[0] === "c") { g.fillStyle = c; g.beginPath(); g.arc(d[1], d[2], d[3], 0, 6.2832); g.fill(); }
  else if (d[0] === "p") { g.fillStyle = c; g.fill(new Path2D(d[1])); }
  else { g.strokeStyle = c; g.lineWidth = d[2]; g.lineCap = "round"; g.stroke(new Path2D(d[1])); }
}
function tr_canvasDessin(g, dessin, trait, k, x, y, ang, e) {   // e : taille finale d'une boîte de 48 (en pixels / 48)
  g.save(); g.translate(x, y); g.rotate(ang * Math.PI / 180); g.scale(e * (k || 1), e * (k || 1)); g.translate(-24, -24);
  for (const d of TR_DESSINS[dessin] || []) tr_canvasPrim(g, d, trait);
  g.restore();
}
const tr_cache = { sol: {}, marque: {} };
function tr_textureSol(t) {
  if (tr_cache.sol[t.id]) return tr_cache.sol[t.id];
  const s = TR_SURFACES[t.surface], a = TR_ANIMAL[t.animal], N = 192, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d"), r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  r.addColorStop(0, s.fond); r.addColorStop(0.72, s.fond); r.addColorStop(1, "rgba(0,0,0,0)");
  g.globalAlpha = 0.95; g.fillStyle = r; g.fillRect(0, 0, N, N); g.globalAlpha = 1;
  for (const [x, y, ang, e] of tr_disposition(t.dispo)) tr_canvasDessin(g, a.dessin, s.trait, a.k, x * N / 100, y * N / 100, ang, e * N / 48);
  const tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; tr_cache.sol[t.id] = tex; return tex;
}
function tr_textureMarque(t) {
  const cle = t.marque + "|" + t.surface;
  if (tr_cache.marque[cle]) return tr_cache.marque[cle];
  const s = TR_SURFACES[t.surface], c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, s.fond); r.addColorStop(0.7, s.fond); r.addColorStop(1, "rgba(0,0,0,0)");
  g.globalAlpha = 0.8; g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.globalAlpha = 1;
  tr_canvasDessin(g, t.marque, s.trait, 1, 32, 32, 0, 0.9);
  const tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; tr_cache.marque[cle] = tex; return tex;
}

// ---------- le placement ----------
const tr_etat = { pret: false, scene: null, monde: null, liste: [], points: null, geoSol: null, geoMarque: null, pistes: {}, spawn: {}, delai: 0, t: 0 };
function tr_alea(graine) {
  let s = graine | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function tr_hash(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
function tr_libre(monde, x, z, zn, marge) {   // un point de terre ferme, plat, dans la zone, hors village, sans arbre ni rocher
  if (monde.zoneA(x, z) !== zn.nom || monde.dansLEau(x, z)) return false;
  if ((monde.villages || []).some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + 4)) return false;
  if (monde.maison && Math.hypot(x - monde.maison.x, z - monde.maison.z) < 10) return false;
  const h0 = monde.hauteurSol(x, z);
  if (Math.abs(monde.hauteurSol(x + 1.5, z) - h0) > 0.7 || Math.abs(monde.hauteurSol(x, z + 1.5) - h0) > 0.7) return false;
  let obs = []; try { obs = obstaclesAutour(x - 5, z - 5, x + 5, z + 5); } catch (e) { obs = []; }
  return !obs.some(o => Math.hypot(x - o.x, z - o.z) < o.r + (marge || 1));
}
function tr_placer(monde, t, deja) {
  const zn = monde.zones.find(z => z.nom === t.zone); if (!zn) return null;
  const rng = tr_alea(tr_hash(t.id)), mini = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const eauProche = (x, z) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (const d of [3, 5, 8]) if (monde.dansLEau(x + Math.cos(a) * d, z + Math.sin(a) * d)) return true; } return false; };
  let hb = []; try { hb = typeof etatHerbier === "function" ? etatHerbier().liste : []; } catch (e) { hb = []; }
  for (let essai = 0; essai < 900; essai++) {
    const a = rng() * 6.2832, d = (0.2 + 0.7 * Math.sqrt(rng())) * zn.rayon;
    const x = zn.centre.x + Math.cos(a) * d, z = zn.centre.z + Math.sin(a) * d;
    if (Math.hypot(x, z + 3) < 14) continue;
    if (deja.some(o => mini(o, { x, z }) < 14) || hb.some(o => mini(o, { x, z }) < 5)) continue;
    if (!tr_libre(monde, x, z, zn, 1.4)) continue;
    if (t.eau && essai < 700 && !eauProche(x, z)) continue;
    return { x, z };
  }
  return null;
}
// la piste : une ligne de petites marques vers un point de la même zone, à 28 à 38 mètres
// Codeur 87 : la piste CONTOURNE l'eau (elle tourne un peu pour rester sur la terre ferme) ; si aucun chemin sec n'est trouvé, l'ancienne ligne droite (marques dans l'eau sautées) sert de secours.
function tr_pisteDe(monde, t) {
  const zn = monde.zones.find(z => z.nom === t.zone), rng = tr_alea(tr_hash(t.id + "piste")), o = t.pos, pas = 2.3;
  for (let essai = 0; essai < 80; essai++) {
    const a = rng() * 6.2832, d = 28 + rng() * 10, cx = o.x + Math.cos(a) * d, cz = o.z + Math.sin(a) * d;
    if (!tr_libre(monde, cx, cz, zn, 1.8)) continue;
    const marques = []; let x = o.x, z = o.z, tourne = 1, ok = false;
    for (let i = 1; i <= 45; i++) {
      const vers = Math.atan2(cz - z, cx - x);
      let bon = null;
      for (const dl of [0, 0.45 * tourne, -0.45 * tourne, 0.9 * tourne, -0.9 * tourne, 1.4 * tourne, -1.4 * tourne]) {
        const ang = vers + dl, nx = x + Math.cos(ang) * pas, nz = z + Math.sin(ang) * pas;
        if (monde.dansLEau(nx, nz) || monde.dansLEau(nx + Math.cos(ang) * 1.6, nz + Math.sin(ang) * 1.6) || monde.zoneA(nx, nz) !== zn.nom) continue;
        bon = { ang, nx, nz, dl }; break;
      }
      if (!bon) break;
      if (bon.dl !== 0) tourne = Math.sign(bon.dl) * tourne;
      const lat = (i % 2 ? 1 : -1) * 0.22, px = bon.nx - Math.sin(bon.ang) * lat, pz = bon.nz + Math.cos(bon.ang) * lat;
      marques.push({ x: px, z: pz, y: monde.hauteurSol(px, pz) + 0.1, yaw: Math.atan2(-Math.cos(bon.ang), -Math.sin(bon.ang)) });
      x = bon.nx; z = bon.nz;
      if (Math.hypot(cx - x, cz - z) < pas * 1.2) { ok = true; break; }
    }
    if (ok && marques.length >= 8) return { fin: { x: cx, z: cz }, marques, yaw: marques[0].yaw };
  }
  return tr_pisteDroite(monde, t);
}
function tr_pisteDroite(monde, t) {
  const zn = monde.zones.find(z => z.nom === t.zone), rng = tr_alea(tr_hash(t.id + "piste"));
  const o = t.pos;
  for (let essai = 0; essai < 80; essai++) {
    const a = rng() * 6.2832, d = 28 + rng() * 10, x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d;
    if (!tr_libre(monde, x, z, zn, 1.8)) continue;
    const marques = [], pas = 2.3, n = Math.floor(d / pas), yaw = Math.atan2(-(Math.cos(a)), -(Math.sin(a)));
    for (let i = 1; i <= n; i++) {
      const lat = (i % 2 ? 1 : -1) * 0.22, px = o.x + Math.cos(a) * i * pas - Math.sin(a) * lat, pz = o.z + Math.sin(a) * i * pas + Math.cos(a) * lat;
      if (monde.dansLEau(px, pz) || monde.zoneA(px, pz) !== zn.nom) continue;
      marques.push({ x: px, z: pz, y: monde.hauteurSol(px, pz) + 0.1 });
    }
    if (marques.length < 8) continue;
    return { fin: { x, z }, marques, yaw };
  }
  return null;
}

function construireTraces(scene, monde) {
  if (tr_etat.pret) return;
  tr_etat.pret = true; tr_etat.scene = scene; tr_etat.monde = monde;
  const deja = [];
  tr_etat.geoSol = new THREE.PlaneGeometry(2.3, 2.3); tr_etat.geoSol.rotateX(-Math.PI / 2);
  tr_etat.geoMarque = new THREE.PlaneGeometry(0.75, 0.75); tr_etat.geoMarque.rotateX(-Math.PI / 2);
  for (const t of TRACES) {
    const p = tr_placer(monde, t, deja); if (!p) continue;
    deja.push(p); t.pos = p;
    const y = monde.hauteurSol(p.x, p.z);
    const mat = new THREE.MeshLambertMaterial({ map: tr_textureSol(t), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const m = new THREE.Mesh(tr_etat.geoSol, mat); m.position.set(p.x, y + 0.1, p.z); m.rotation.y = tr_alea(tr_hash(t.id + "r"))() * 6.28; m.name = "trace-" + t.id;
    scene.add(m);
    t.piste = tr_pisteDe(monde, t);
    tr_etat.liste.push({ id: t.id, x: p.x, z: p.z, y: y + 0.3, mesh: m });
  }
  // un seul objet Points : un petit éclat doux sur chaque trace pas encore identifiée
  const n = tr_etat.liste.length, pos = new Float32Array(n * 3);
  tr_etat.liste.forEach((o, i) => { pos[i * 3] = o.x; pos[i * 3 + 1] = o.y; pos[i * 3 + 2] = o.z; });
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.7)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.8, map: new THREE.CanvasTexture(c), color: 0xfff4c8, transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.name = "traces"; scene.add(pts);
  tr_etat.points = pts; tr_etat.geo = geo;
  tr_synchro();
}

// ---------- la vie des pistes ----------
function tr_etatDe(id) { return tr_liste(tr_part())[id] || 0; }
function tr_synchro() {   // remet à jour : éclats, pistes affichées, selon partie.traces (nouvelle partie, chargement)
  if (!tr_etat.pret) return;
  const a = tr_etat.geo.attributes.position;
  tr_etat.liste.forEach((o, i) => { a.setY(i, tr_etatDe(o.id) >= 1 ? -500 : o.y); });
  a.needsUpdate = true;
  for (const t of TRACES) {
    const veut = tr_etatDe(t.id) === 1 && t.piste, a2 = tr_etat.pistes[t.id];
    if (veut && !a2) tr_poserPiste(t);
    else if (!veut && a2) tr_retirerPiste(t);
  }
}
function tr_poserPiste(t) {
  const n = t.piste.marques.length, mat = new THREE.MeshLambertMaterial({ map: tr_textureMarque(t), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const im = new THREE.InstancedMesh(tr_etat.geoMarque, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), ax = new THREE.Vector3(0, 1, 0);
  t.piste.marques.forEach((p, i) => { q.setFromAxisAngle(ax, (p.yaw !== undefined ? p.yaw : t.piste.yaw) + (i % 2 ? 0.12 : -0.12)); v.set(p.x, p.y, p.z); m4.compose(v, q, sc); im.setMatrixAt(i, m4); });
  im.frustumCulled = false; im.name = "piste-" + t.id; tr_etat.scene.add(im); tr_etat.pistes[t.id] = im;
}
function tr_retirerPiste(t) {
  const im = tr_etat.pistes[t.id]; if (!im) return;
  tr_etat.scene.remove(im); im.material.dispose(); im.dispose(); delete tr_etat.pistes[t.id];
}
function tr_vivante(s) { return !!s && !s.retiree && typeof SV !== "undefined" && SV.liste.indexOf(s) >= 0; }
function tr_spawn(t) {   // fait apparaître la créature au bout de la piste (la bonne famille, pas une grande forme rare)
  if (typeof s_apparaitre1 !== "function" || typeof SV === "undefined" || !SV.monde) return null;
  const zone = SV.monde.zones.find(z => z.nom === t.zone); if (!zone) return null;
  const fin = t.piste.fin, pt = { x: fin.x, z: fin.z, y: SV.monde.hauteurSol(fin.x, fin.z) };
  const oc = s_choisirNom, om = s_milieu;
  let ret = null;
  try {
    s_choisirNom = () => t.creature; s_milieu = () => "sol";
    for (let i = 0; i < 10 && !ret; i++) {
      const s = s_apparaitre1(zone, pt); if (!s) break;
      if (s.nom === t.creature && !s.rare) ret = s;
      else { const k = SV.liste.indexOf(s); if (k >= 0) SV.liste.splice(k, 1); s_detruire(s); }
    }
  } catch (e) { console.error(e); } finally { s_choisirNom = oc; s_milieu = om; }
  if (ret) { ret.trace = t.id; }
  return ret;
}
function majTraces(dt, t, joueurPos) {
  if (!tr_etat.pret) return;
  tr_etat.t = t;
  if (tr_etat.points) tr_etat.points.material.opacity = 0.55 + 0.35 * Math.sin(t * 2.4);
  tr_etat.delai -= dt;
  if (tr_etat.delai > 0) return;
  tr_etat.delai = 0.5;
  tr_synchro();
  const j = joueurPos;
  for (const o of tr_etat.liste) { const v = Math.hypot(j.x - o.x, j.z - o.z) < 90; if (o.mesh.visible !== v) o.mesh.visible = v; }
  if (typeof etat !== "undefined" && etat !== "pre") return;
  for (const t0 of TRACES) {
    if (tr_etatDe(t0.id) !== 1 || !t0.piste) continue;
    let s = tr_etat.spawn[t0.id];
    if (!tr_vivante(s)) {
      s = null; tr_etat.spawn[t0.id] = null;
      if (Math.hypot(j.x - t0.piste.fin.x, j.z - t0.piste.fin.z) < 70) tr_etat.spawn[t0.id] = s = tr_spawn(t0);
    }
    if (s && Math.hypot(j.x - s.x, j.z - s.z) < 7) tr_suivie(t0, s);
  }
}
function tr_suivie(t, s) {
  const p = tr_part(); if (!p || !p.traces || p.traces[t.id] !== 1) return;
  p.traces[t.id] = 2; tr_synchro();
  const a = TR_ANIMAL[t.animal];
  let msg = `Tu as suivi la piste : ${s.nom} est là ! Cette créature fait penser à ${a.art}.`;
  try { if (typeof sonEffet === "function") sonEffet("soin"); } catch (e) { /* pas de son */ }
  try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as suivi une piste de ${a.nom.toLowerCase()} jusqu'à ${s.nom}.`); } catch (e) { /* rien */ }
  try { if (typeof verifierTrophees === "function") for (const tr of verifierTrophees(p) || []) msg += `  —  Trophée : ${String(tr.nom).replace(/\s*!+\s*$/, "")} !`; } catch (e) { /* rien */ }
  try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
  try { if (typeof evenementMission === "function") evenementMission("piste"); } catch (e) { /* rien */ }   // missions rapides (Codeur 87)
  if (typeof messageTemporaire === "function") messageTemporaire(msg, 7000);
  try { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "traces" }); } catch (e) { /* rien */ }
}

function tracesProche(p) {
  if (!tr_etat.pret || !tr_part()) return null;
  let best = null, bd = 2.8 * 2.8;
  for (const o of tr_etat.liste) {
    if (tr_etatDe(o.id) >= 1) continue;
    const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2;
    if (d < bd) { bd = d; best = o; }
  }
  if (!best) return null;
  return { texte: "Appuie sur E pour examiner une trace d'animal", faire: () => tracesOuvrir(best.id) };
}

// ---------- la fenêtre ----------
let tr_fond = null, tr_avant = null, tr_cour = null, tr_mode = "", tr_essais = 0, tr_ecartes = [];
function tr_css() {
  if (document.getElementById("tr_css")) return;
  const s = document.createElement("style"); s.id = "tr_css";
  s.textContent = `
  #tr_fond{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:12px}
  #tr_boite{background:rgba(255,255,255,.97);border-radius:16px;padding:16px;max-width:600px;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);color:#1f2a1f;font-size:16px;line-height:1.4}
  #tr_boite h2{margin:0;font-size:21px}.tr_tete{display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap}.tr_tete h2{flex:1;min-width:150px}
  .tr_scene{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.tr_scene p{margin:0 0 8px}
  .tr_choix{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}
  .tr_bt{font:inherit;font-size:16px;font-weight:600;padding:8px 10px;border:2px solid #cfd8c8;border-radius:12px;background:#f4f6f1;cursor:pointer;color:inherit;min-height:48px;display:flex;align-items:center;gap:8px;text-align:left}
  .tr_bt:hover,.tr_bt:focus{outline:3px solid #3f8f3a}.tr_bt.v{background:#2f7a2b;border-color:#2f7a2b;color:#fff;justify-content:center}.tr_bt:disabled{opacity:.4;cursor:default}
  .tr_note{background:#fff7dd;border-radius:10px;padding:8px 10px;margin:8px 0}.tr_bon{background:#e4f6dc;border-radius:10px;padding:8px 10px;margin:8px 0}
  .tr_nav{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.tr_nav .tr_bt{flex:1;justify-content:center;min-width:130px}
  .tr_guide{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:8px 0}
  .tr_carte{background:#f4f6f1;border-radius:12px;padding:10px;display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
  .tr_carte b{font-size:15px;display:block}.tr_carte p{margin:3px 0 0}.tr_carte .tr_ok{color:#2f7a2b;font-weight:700}
  .tr_carte.pris{background:#e4f6dc}.tr_cle{font-size:13px;color:#4f5f4c;margin:0 0 10px}
  @media (max-width:520px){.tr_choix,.tr_guide{grid-template-columns:1fr}#tr_boite{padding:12px}}
  html[class*=ts-] #tr_fond>*{zoom:var(--z);max-width:min(100%,760px) !important;max-height:calc((100vh - 24px)/var(--z)) !important;overflow:auto}`;
  document.head.appendChild(s);
}
function tr_melange(l, rng) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function tr_choix(t) {   // le bon animal et 3 autres, toujours dans le même ordre pour une même trace
  const bon = TR_ANIMAL[t.animal], rng = tr_alea(tr_hash(t.id + "choix"));
  const autres = tr_melange(TR_ANIMAUX.filter(a => a.id !== bon.id && !(bon.pas || []).includes(a.id)), rng).slice(0, 3);
  return tr_melange([bon].concat(autres), rng);
}
function tr_texteScene(t) {
  const s = TR_SURFACES[t.surface], a = TR_ANIMAL[t.animal];
  const quoi = t.dispo === "ligne" ? "une ligne de marques" : t.animal === "ecureuil" ? "des noisettes ouvertes" : t.animal === "castor" ? "des morceaux de bois taillés" :
    t.animal === "chouette" ? "une petite boule grise" : "un trou dans le sol";
  const lieu = t.lieu.charAt(0).toUpperCase() + t.lieu.slice(1);
  return `${lieu}, tu vois ${quoi} ${s.phrase}. Taille : ${a.taille}. Quel animal est passé par là ?`;
}
function tr_dessiner() {
  if (!tr_fond) return;
  const b = tr_fond.firstChild; let h = "";
  const part = tr_part(), t = tr_cour ? TR_PAR_ID[tr_cour] : null;
  if (tr_mode === "guide") {
    h = `<div class="tr_tete"><h2>Guide d'empreintes</h2></div><p class="tr_cle">Compare la trace avec ces dessins. Chaque animal laisse une marque différente. Dans la vraie nature, on observe de loin, sans toucher les animaux sauvages.</p><div class="tr_guide">${tr_guideCartes()}</div>
      <div class="tr_nav">${t && tr_etatDe(t.id) < 1 ? '<button type="button" class="tr_bt v" id="tr_retour">Revenir à la trace</button>' : ""}<button type="button" class="tr_bt" id="tr_fermer">Fermer</button></div>`;
  } else if (tr_mode === "reussi") {
    const a = TR_ANIMAL[t.animal];
    h = `<div class="tr_tete"><h2>Bravo, c'est ${a.art} !</h2></div><div class="tr_scene">${tr_sceneSvg(t, 110)}<div style="flex:1;min-width:200px"><div class="tr_bon"><b>${a.nom}</b><p>${a.fait}</p></div>
      <p>Une piste de petites marques part de la trace. Suis-la : elle te mène à une créature qui ressemble à ${a.art}.</p></div></div>
      <div class="tr_nav"><button type="button" class="tr_bt v" id="tr_fermer">Suivre la piste</button></div>`;
  } else {
    const ch = tr_choix(t).filter(a => !tr_ecartes.includes(a.id));
    h = `<div class="tr_tete"><h2>Une trace d'animal !</h2></div><div class="tr_scene">${tr_sceneSvg(t, 150)}<div style="flex:1;min-width:200px"><p id="tr_texte">${tr_texteScene(t)}</p>
      <div class="tr_note" id="tr_retour_msg"${tr_essais ? "" : ' hidden'}></div></div></div>
      <div class="tr_choix">${ch.map((a, i) => `<button type="button" class="tr_bt" data-a="${a.id}">${tr_carteSvg(a, 44)}<span>${i + 1}. ${a.nom}</span></button>`).join("")}</div>
      <div class="tr_nav"><button type="button" class="tr_bt" id="tr_guide">Guide d'empreintes${tr_tel() ? "" : " (G)"}</button><button type="button" class="tr_bt" id="tr_fermer">Fermer</button></div>`;
  }
  b.innerHTML = h;
  const q = id => b.querySelector("#" + id);
  b.querySelectorAll("[data-a]").forEach(x => x.addEventListener("click", () => tr_repondre(x.getAttribute("data-a"))));
  if (q("tr_fermer")) q("tr_fermer").addEventListener("click", tracesFermer);
  if (q("tr_guide")) q("tr_guide").addEventListener("click", () => { tr_mode = "guide"; tr_dessiner(); });
  if (q("tr_retour")) q("tr_retour").addEventListener("click", () => { tr_mode = "examen"; tr_dessiner(); });
  const f = b.querySelector("[data-a]") || q("tr_retour") || q("tr_fermer"); if (f) f.focus();
  b.scrollTop = 0;
  try {
    if (typeof VOIX !== "undefined") {
      VOIX.arreter();
      const tete = b.querySelector(".tr_tete"), bv = VOIX.bouton(() => b.querySelector(".tr_tete h2").textContent + ". " + (b.querySelector("#tr_texte") || b.querySelector(".tr_bon") || b).textContent, "tr_bt");
      if (bv && tete) tete.appendChild(bv);
      if (tr_mode === "examen" && !tr_essais) VOIX.lire("Une trace d'animal ! " + tr_texteScene(t), { origine: "traces" });
      else if (tr_mode === "reussi") VOIX.lire("Bravo, c'est " + TR_ANIMAL[t.animal].art + " ! " + TR_ANIMAL[t.animal].fait, { origine: "traces" });
    }
  } catch (e) { /* rien */ }
}
function tr_guideCartes() {
  const l = tr_liste(tr_part());
  return TR_ANIMAUX.map(a => {
    const pris = TRACES.filter(t => t.animal === a.id && l[t.id] >= 1);
    return `<div class="tr_carte${pris.length ? " pris" : ""}">${tr_carteSvg(a, 56)}<div><b>${a.nom}</b><p>${a.taille.charAt(0).toUpperCase() + a.taille.slice(1)}.</p><p><i>Pour la reconnaître : ${a.indice}</i></p><p>${a.fait}</p>${pris.length ? `<p class="tr_ok">Trouvée : ${pris.map(t => t.zone).join(", ")}</p>` : ""}</div></div>`;
  }).join("");
}
function tr_repondre(id) {
  const t = TR_PAR_ID[tr_cour]; if (!t || tr_mode !== "examen") return;
  const a = TR_ANIMAL[id];
  if (id === t.animal) {
    const p = tr_part(); if (!p) return;
    if (!p.traces || typeof p.traces !== "object" || Array.isArray(p.traces)) p.traces = {};
    const neuve = !p.traces[t.id];
    if (!p.traces[t.id]) p.traces[t.id] = 1;
    tr_synchro();
    try { if (typeof sonEffet === "function") sonEffet("soin"); } catch (e) { /* pas de son */ }
    const ani = TR_ANIMAL[t.animal];
    try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as reconnu une trace de ${ani.nom.toLowerCase()} (${tracesNb(p)} / ${NB_TRACES}).`); } catch (e) { /* rien */ }
    try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
    tr_mode = "reussi"; tr_dessiner();
    if (neuve) { try { if (typeof evenementMission === "function") evenementMission("trace", { sansErreur: tr_essais === 0 }); } catch (e) { /* rien */ } }   // missions rapides (Codeur 87)
    try { if (typeof verifierTrophees === "function") { const tt = verifierTrophees(p) || []; if (tt.length && typeof messageTemporaire === "function") messageTemporaire("Trophée : " + tt.map(x => String(x.nom).replace(/\s*!+\s*$/, "")).join(", ") + " !", 6000); } } catch (e) { /* rien */ }
    return;
  }
  tr_essais++;
  const cacher = tr_essais >= 2 ? TR_ANIMAUX.map(x => x.id).filter(x => x !== t.animal && x !== id && !tr_ecartes.includes(x) && tr_choix(t).some(c => c.id === x)) : [];
  tr_ecartes.push(id);
  if (cacher.length) tr_ecartes.push(cacher[0]);
  tr_dessiner();
  const m = tr_fond.querySelector("#tr_retour_msg");
  const texte = `Pas tout à fait : ce n'est pas ${a.art}. Regarde bien la trace. Indice : ${TR_ANIMAL[t.animal].indice}`;
  if (m) { m.hidden = false; m.textContent = texte; }
  try { if (typeof VOIX !== "undefined") VOIX.lire(texte, { origine: "traces" }); } catch (e) { /* rien */ }
}
function tr_tel() { try { if (typeof reglages !== "undefined" && reglages.tactile === "non") return false; return (typeof reglages !== "undefined" && reglages.tactile === "oui") || ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0; } catch (e) { return false; } }   // téléphone ou tablette : pas de « (G) »
function tr_touche(e) {
  if (!tr_fond) return;
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); tracesFermer(); return; }
  if (tr_mode === "examen") {
    if ((e.key === "g" || e.key === "G") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); tr_mode = "guide"; tr_dessiner(); }
    else if (/^[1-4]$/.test(e.key)) { const bs = tr_fond.querySelectorAll("[data-a]"), b = bs[+e.key - 1]; if (b) b.click(); }
  }
  e.stopPropagation();
}
function tr_toucheHaut(e) { if (tr_fond) e.stopPropagation(); }
function tracesOuvrir(id) {
  if (tr_fond || !TR_PAR_ID[id]) return;
  tr_css();
  tr_avant = typeof etat === "undefined" ? null : etat;
  if (tr_avant === "menu" || tr_avant === "traces") tr_avant = "pre";
  try { etat = "traces"; } catch (e) { /* rien */ }
  tr_cour = id; tr_mode = "examen"; tr_essais = 0; tr_ecartes = [];
  tr_fond = document.createElement("div"); tr_fond.id = "tr_fond"; tr_fond.innerHTML = '<div id="tr_boite" role="dialog" aria-label="Trace d\'animal"></div>';
  tr_fond.addEventListener("pointerdown", e => { if (e.target === tr_fond) tracesFermer(); });
  document.body.appendChild(tr_fond);
  window.addEventListener("keydown", tr_touche, true); window.addEventListener("keyup", tr_toucheHaut, true);
  if (typeof touches !== "undefined") for (const k in touches) touches[k] = false;
  tr_dessiner();
}
function tracesFermer() {
  if (!tr_fond) return;
  window.removeEventListener("keydown", tr_touche, true); window.removeEventListener("keyup", tr_toucheHaut, true);
  try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
  tr_fond.remove(); tr_fond = null;
  try { etat = tr_avant || "pre"; } catch (e) { /* rien */ }
}

// ---------- le carnet : onglet « Pistes » ----------
function tracesHtml() {
  tr_css();
  const p = tr_part(), l = tr_liste(p);
  let h = `<p class="tr_cle">Pistes : <b>${tracesNb(p)} / ${NB_TRACES}</b> traces reconnues. Dans chaque zone, une trace d'animal t'attend : approche-toi et appuie sur E. Voici le guide d'empreintes pour comparer. Dans la vraie nature, sors avec un adulte et ne touche pas les animaux sauvages.</p>`;
  const faites = TRACES.filter(t => l[t.id] >= 1);
  if (faites.length) {
    h += `<h3 style="margin:8px 0 4px">Tes pistes</h3><div class="tr_guide">` + faites.map(t => {
      const a = TR_ANIMAL[t.animal];
      return `<div class="tr_carte pris">${tr_carteSvg(a, 48)}<div><b>${a.nom} · ${t.zone}</b><p>${l[t.id] >= 2 ? `Tu as suivi la piste jusqu'à ${t.creature}.` : `La piste mène vers ${t.creature}.`}</p></div></div>`;
    }).join("") + `</div>`;
  }
  h += `<h3 style="margin:8px 0 4px">Guide d'empreintes</h3><div class="tr_guide">${tr_guideCartes()}</div>`;
  return h;
}

function etatTraces() {
  const l = tr_liste(tr_part());
  return { nb: tr_etat.liste.length, total: NB_TRACES, reconnues: tracesNb(tr_part()), fenetre: !!tr_fond, mode: tr_mode, objets: tr_etat.liste.length + 1 + Object.keys(tr_etat.pistes).length,
    liste: TRACES.map(t => ({ id: t.id, zone: t.zone, pos: t.pos || null, fin: t.piste ? t.piste.fin : null, nbMarques: t.piste ? t.piste.marques.length : 0, etat: l[t.id] || 0, creature: t.creature, spawn: !!(tr_etat.spawn[t.id] && tr_vivante(tr_etat.spawn[t.id])) })) };
}
