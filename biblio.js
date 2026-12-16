// biblio.js : LA PETITE BIBLIOTHÈQUE DU VILLAGE (A-FAIRE, Codeur 150).
// Une petite cabane en bois avec une étagère de livres, sur une place libre loin du village (loin de l'atelier, du chêne et des panneaux).
// Touche E devant : on choisit un livre parmi 7 (l'abeille, la goutte d'eau, le pain, les animaux de la nuit, les saisons, les étoiles et la Lune, le ver de terre).
// Chaque livre : 4 pages (un dessin simple + 2 à 4 phrases), pages suivante / précédente (flèches, souris, toucher, manette), bouton « Écouter » (voix.js),
// 3 à 5 mots difficiles soulignés (un clic = une explication), puis 2 questions (une erreur est expliquée, sans pénalité, on réessaie).
// Le livre lu va sur l'étagère « Mes lectures » du carnet (onglet « Lectures ») et peut être relu. 10 pièces par livre lu la première fois ; trophée « Lectures du village » après les 7.
// Tous les dessins sont en SVG dans le code (rien n'est téléchargé). Pas d'animation : rien à réduire.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireBiblio(scene, monde) ; majBiblio(dt, t, joueurPos) ; biblioProche(p) -> null ou { texte, faire } ; ouvrirBiblio()
//   biblioHtml() / biblioEcouter() / biblioRelire(id) : onglet « Lectures » du carnet ; biblioComplet(partie) : trophée ; biblioRetirerObstacles() ; biblioEssais()
// DONNÉES : partie.biblio = { v, lus: { idLivre : jour }, n, pos: {x,z}, bravo }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_LIVRE = 10;
const AUTEUR = "Livres écrits pour le jeu";

// ---------- petits dessins (SVG) ----------
const S = {
  r: (x, y, w, h, f, rx) => "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' fill='" + f + "'" + (rx ? " rx='" + rx + "'" : "") + "/>",
  c: (x, y, r, f, s, sw) => "<circle cx='" + x + "' cy='" + y + "' r='" + r + "' fill='" + f + "'" + (s ? " stroke='" + s + "' stroke-width='" + (sw || 1) + "'" : "") + "/>",
  e: (x, y, rx, ry, f, rot, s) => "<ellipse cx='" + x + "' cy='" + y + "' rx='" + rx + "' ry='" + ry + "' fill='" + f + "'" + (rot ? " transform='rotate(" + rot + " " + x + " " + y + ")'" : "") + (s ? " stroke='" + s + "' stroke-width='1.5'" : "") + "/>",
  p: (d, f, s, w, extra) => "<path d='" + d + "' fill='" + (f || "none") + "'" + (s ? " stroke='" + s + "' stroke-width='" + (w || 2) + "' stroke-linecap='round' stroke-linejoin='round'" : "") + (extra || "") + "/>",
  l: (x1, y1, x2, y2, s, w) => "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' stroke='" + s + "' stroke-width='" + (w || 2) + "' stroke-linecap='round'/>",
  hex: (x, y, r, f, s) => { let d = ""; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; d += (i ? "L" : "M") + (x + Math.cos(a) * r).toFixed(1) + " " + (y + Math.sin(a) * r).toFixed(1); } return S.p(d + "Z", f, s || "#b9770e", 2); },
  etoile: (x, y, r, f) => S.c(x, y, r, f),
  points: (liste, f, r) => liste.map(q => S.c(q[0], q[1], r || 1.5, f || "#fff")).join(""),
};
function lune(cx, cy, r, t, base, clair) {   // t : 0.7 croissant fin, 0 quartier, -0.6 gibbeuse ; t = 2 pleine lune ; t = -2 nouvelle lune
  let s = S.c(cx, cy, r, base, "#8a93b8", 1.5);
  if (t === 2) return S.c(cx, cy, r, clair, "#8a93b8", 1.5);
  if (t === -2) return s;
  const rx = Math.abs(t) * r;
  const d = "M" + cx + " " + (cy - r) + " A" + r + " " + r + " 0 0 1 " + cx + " " + (cy + r) + (t === 0 ? "" : " A" + rx + " " + r + " 0 0 " + (t > 0 ? 0 : 1) + " " + cx + " " + (cy - r)) + "Z";
  return s + S.p(d, clair);
}
function rayons(x, y, r1, r2, n, s) { let o = ""; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; o += S.l((x + Math.cos(a) * r1).toFixed(1), (y + Math.sin(a) * r1).toFixed(1), (x + Math.cos(a) * r2).toFixed(1), (y + Math.sin(a) * r2).toFixed(1), s, 2.5); } return o; }
const NUIT = "#1d2a4d", NUIT2 = "#14213f", CLAIR = "#f5f0c8";
const ETOILES = [[20, 20], [55, 12], [90, 30], [130, 14], [165, 24], [215, 14], [30, 50], [75, 55], [200, 55], [150, 50], [105, 8]];

// ---------- les 7 livres ----------
const LIVRES = [
  { id: "abeille", titre: "La vie d'une abeille", icone: "🐝", couleur: "#e8a92a",
    pages: [
      { t: "L'œuf", s: "Dans la ruche, la reine pond un petit œuf dans une alvéole, une case en cire. Au bout de quelques jours, une larve blanche sort de l'œuf. Des ouvrières, d'autres abeilles, la nourrissent.", alt: "Des cases en cire à six côtés ; dans l'une d'elles, un petit œuf blanc.",
        d: () => S.r(0, 0, 240, 130, "#f6d57a") + [[60, 38], [105, 38], [150, 38], [195, 38], [82, 77], [127, 77], [172, 77], [37, 77]].map(q => S.hex(q[0], q[1], 26, "#e8a92a")).join("") + S.e(105, 38, 6, 12, "#fff9e6", 0, "#c9a050") },
      { t: "La jeune abeille", s: "La larve grandit, puis elle se transforme dans sa case fermée. Quand elle en sort, c'est une jeune abeille. Elle commence par nettoyer la ruche et soigner les autres larves.", alt: "Trois cases : une larve blanche, une case fermée, une jeune abeille qui sort.",
        d: () => S.r(0, 0, 240, 130, "#f6d57a") + S.hex(55, 65, 34, "#e8a92a") + S.hex(120, 65, 34, "#e8a92a") + S.hex(185, 65, 34, "#e8a92a") + S.p("M44 72 Q36 56 54 52 Q72 52 68 68 Q62 80 48 76", "none", "#fffaf0", 10) + S.c(120, 65, 26, "#f3d98a", "#c9a050", 2) + S.e(185, 72, 13, 9, "#f2b705", 0, "#3a2a14") + S.c(185, 56, 8, "#3a2a14") + S.e(176, 52, 5, 3, "#d8eefc", -30) + S.e(194, 52, 5, 3, "#d8eefc", 30) },
      { t: "La butineuse", s: "Plus tard, l'abeille sort de la ruche pour butiner. Elle boit le nectar des fleurs et récolte du pollen. Sans le vouloir, elle porte du pollen d'une fleur à l'autre. Regarde-la de loin.", alt: "Une abeille volant près d'une fleur rose.",
        d: () => S.r(0, 0, 240, 100, "#bfe6ff") + S.r(0, 100, 240, 30, "#7cc060") + S.l(70, 102, 70, 66, "#3f8a30", 4) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => S.c((70 + Math.cos(i * 0.785) * 15).toFixed(1), (58 + Math.sin(i * 0.785) * 15).toFixed(1), 9, "#f08cb4")).join("") + S.c(70, 58, 9, "#f2c200") + S.l(205, 102, 205, 80, "#3f8a30", 3) + S.c(205, 74, 8, "#fff", "#e0e0e0") + S.c(205, 74, 3.5, "#f2c200") +
          S.e(160, 52, 24, 15, "#f2b705", 0, "#3a2a14") + S.r(148, 39, 6, 26, "#3a2a14") + S.r(162, 38, 6, 28, "#3a2a14") + S.c(134, 52, 9, "#3a2a14") + S.e(156, 34, 11, 6, "rgba(255,255,255,.85)", -20) + S.e(170, 34, 11, 6, "rgba(255,255,255,.85)", 15) + S.c(160, 70, 3, "#ffd23a") + S.c(168, 71, 3, "#ffd23a") },
      { t: "Le miel", s: "À la ruche, le nectar est transformé en miel avec l'aide d'autres abeilles. Le miel est une réserve de nourriture pour l'hiver. Une abeille n'en fait qu'une toute petite quantité dans sa vie.", alt: "Un pot de miel et quelques cases en cire.",
        d: () => S.r(0, 0, 240, 130, "#fff0c8") + S.hex(34, 48, 20, "#e8a92a") + S.hex(70, 48, 20, "#e8a92a") + S.hex(52, 80, 20, "#e8a92a") + S.r(100, 40, 80, 78, "#e9a21a", 12) + S.r(106, 28, 68, 16, "#8a5a2b", 5) + S.r(116, 66, 48, 32, "#fff3d0", 5) + S.hex(140, 82, 11, "#e9a21a") + S.p("M104 64 q-2 16 6 20", "none", "#fff", 3, " opacity='.5'") + S.e(204, 50, 9, 6, "#f2b705", 0, "#3a2a14") + S.c(194, 50, 5, "#3a2a14") },
    ],
    mots: [{ m: "alvéole", d: "Une petite case en cire, à six côtés, où la reine pond un œuf." }, { m: "larve", d: "Le petit être qui sort de l'œuf. Il n'a pas d'ailes et ne ressemble pas encore à une abeille." }, { m: "butiner", d: "Visiter les fleurs pour récolter le nectar et le pollen." }, { m: "nectar", d: "Un liquide sucré que les fleurs fabriquent." }, { m: "pollen", d: "Une fine poudre, souvent jaune, qui se trouve dans les fleurs." }],
    quiz: [
      { q: "Que récolte une abeille dans les fleurs ?", c: ["Du nectar et du pollen", "Des feuilles et des graines", "De l'eau salée"], bon: 0, non: [null, "Les abeilles ne mangent pas de feuilles. Elles visitent les fleurs pour leur nectar et leur pollen.", "Les abeilles cherchent un liquide sucré, le nectar, pas de l'eau salée."], ok: "Oui ! Le nectar sert à faire le miel, et le pollen nourrit les larves." },
      { q: "Comment s'appelle la petite case en cire où grandit la larve ?", c: ["Un terrier", "Une branche", "Une alvéole"], bon: 2, non: ["Un terrier est un trou dans la terre : les abeilles domestiques vivent dans une ruche.", "Une branche est une partie de l'arbre, pas une case de la ruche.", null], ok: "Oui ! Les alvéoles sont rangées côte à côte, ce qui forme un rayon de cire." },
    ] },
  { id: "eau", titre: "Le voyage d'une goutte d'eau", icone: "💧", couleur: "#2a7fc4",
    pages: [
      { t: "Au soleil", s: "Le soleil réchauffe la mer, les rivières et les lacs. Un peu d'eau devient de la vapeur d'eau, un gaz invisible. Elle monte dans l'air : c'est l'évaporation.", alt: "Le soleil au-dessus de la mer ; de la vapeur monte vers le ciel.",
        d: () => S.r(0, 0, 240, 130, "#cfeaff") + S.c(200, 28, 16, "#ffd23a") + rayons(200, 28, 21, 30, 12, "#ffd23a") + S.r(0, 92, 240, 38, "#2a7fc4") + S.p("M0 100 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "none", "#8fc4ee", 2.5) + [50, 95, 140].map(x => S.p("M" + x + " 86 q-9 -9 0 -18 q9 -9 0 -18 q-9 -9 0 -18", "none", "#ffffff", 3, " stroke-dasharray='1 6'")).join("") },
      { t: "Dans le nuage", s: "En montant, l'air se refroidit. La vapeur d'eau se change en toutes petites gouttes. Ces gouttes forment un nuage : on dit que la vapeur se condense.", alt: "Un gros nuage blanc dans le ciel bleu, avec de petits points en dessous.",
        d: () => S.r(0, 0, 240, 130, "#7fb4e0") + S.c(90, 62, 24, "#ffffff") + S.c(122, 50, 32, "#ffffff") + S.c(158, 64, 24, "#ffffff") + S.r(90, 62, 68, 24, "#ffffff", 12) + S.points([[80, 108], [100, 100], [120, 112], [140, 102], [160, 110], [110, 120], [130, 94], [90, 120]], "#ffffff", 2.5) },
      { t: "La pluie", s: "Quand les gouttes d'un nuage deviennent trop lourdes, elles tombent. C'est la pluie. Quand il fait très froid, l'eau peut aussi tomber en neige.", alt: "Un nuage gris d'où tombent des gouttes de pluie.",
        d: () => S.r(0, 0, 240, 130, "#aebccb") + S.c(90, 38, 22, "#8f9bab") + S.c(120, 28, 28, "#8f9bab") + S.c(155, 40, 22, "#8f9bab") + S.r(90, 38, 66, 20, "#8f9bab", 10) + [60, 78, 96, 114, 132, 150, 168].map((x, i) => S.l(x, 68 + (i % 2) * 8, x - 5, 86 + (i % 2) * 8, "#2a7fc4", 3)).join("") + S.r(0, 118, 240, 12, "#6aa850") },
      { t: "Le retour", s: "L'eau coule sur le sol et dans la terre. Elle rejoint un ruisseau, une rivière, puis la mer. Ensuite, le voyage recommence : c'est le cycle de l'eau.", alt: "Une montagne, une rivière qui descend vers la mer.",
        d: () => S.r(0, 0, 240, 130, "#d9efff") + S.r(0, 96, 150, 34, "#7cc060") + S.p("M0 98 L52 30 L100 98Z", "#9aa7b3") + S.p("M52 30 L41 49 L63 49Z", "#ffffff") + S.p("M54 50 C66 66 44 78 72 92 S120 100 150 108", "none", "#2a7fc4", 6) + S.r(140, 96, 100, 34, "#2a7fc4") + S.p("M150 106 q10 -5 20 0 t20 0 t20 0 t20 0", "none", "#8fc4ee", 2.5) + S.c(205, 28, 12, "#ffd23a") },
    ],
    mots: [{ m: "vapeur d'eau", d: "De l'eau sous forme de gaz, comme une buée invisible." }, { m: "évaporation", d: "Quand de l'eau devient de la vapeur invisible qui monte dans l'air." }, { m: "condense", d: "Se change en toutes petites gouttes d'eau, comme la buée sur un miroir." }, { m: "cycle de l'eau", d: "Le grand voyage de l'eau, qui recommence toujours : mer, nuage, pluie, rivière." }],
    quiz: [
      { q: "Qu'est-ce qui fait monter l'eau dans l'air ?", c: ["Le froid", "La chaleur du soleil", "Les poissons"], bon: 1, non: ["Le froid ne fait pas monter l'eau : c'est la chaleur du soleil qui la fait s'évaporer.", null, "Les poissons n'ont aucun rôle ici. C'est la chaleur du soleil qui fait monter l'eau."], ok: "Oui ! Chauffée par le soleil, l'eau devient de la vapeur invisible." },
      { q: "Que devient la vapeur d'eau quand l'air se refroidit ?", c: ["De toutes petites gouttes", "Du sable", "De la fumée noire"], bon: 0, non: [null, "L'eau ne se change pas en sable. Elle redevient des gouttes minuscules.", "La vapeur d'eau n'est pas de la fumée : en se refroidissant, elle redevient des gouttes."], ok: "Oui ! Ces petites gouttes se rassemblent et forment un nuage." },
    ] },
  { id: "pain", titre: "Du blé au pain", icone: "🍞", couleur: "#c8873a",
    pages: [
      { t: "Le champ", s: "Souvent, on sème les grains de blé à l'automne. Le blé pousse pendant l'hiver et le printemps. En été, les épis deviennent dorés.", alt: "Un champ : des tiges de blé avec leurs épis dorés.",
        d: () => S.r(0, 0, 240, 130, "#cfeaff") + S.r(0, 98, 240, 32, "#8a5a2b") + [30, 56, 82, 108, 134, 160, 186, 212].map((x, i) => S.l(x, 100, x, 52 + (i % 3) * 5, "#6aa850", 3) + S.e(x, 44 + (i % 3) * 5, 5, 13, "#d9a93a")).join("") + S.c(210, 24, 12, "#ffd23a") },
      { t: "La moisson", s: "En été, c'est la moisson. Quand les épis sont mûrs, une grosse machine les coupe et sépare les grains de la paille. Les grains sont mis de côté.", alt: "Une machine rouge qui coupe le blé doré.",
        d: () => S.r(0, 0, 240, 130, "#fbeaa8") + S.r(0, 70, 240, 60, "#e0b84a") + [14, 30, 46, 62, 78, 94].map(x => S.l(x, 110, x, 70, "#c9962a", 3) + S.e(x, 64, 4, 10, "#d9a93a")).join("") + S.r(116, 46, 76, 38, "#c8442a", 5) + S.r(162, 30, 30, 22, "#a8d4f0", 4) + S.r(98, 70, 22, 16, "#a8a8a8", 2) + S.c(134, 92, 15, "#333333") + S.c(134, 92, 6, "#999") + S.c(178, 92, 11, "#333333") + S.c(178, 92, 4, "#999") },
      { t: "La farine", s: "Les grains sont écrasés pour faire de la farine. Autrefois, on le faisait dans un moulin, avec une grosse meule en pierre. Aujourd'hui, ce sont souvent des machines qui le font.", alt: "Une meule en pierre et un tas de farine.",
        d: () => S.r(0, 0, 240, 130, "#efe3cc") + S.e(100, 92, 56, 15, "#8f8f8f") + S.r(44, 76, 112, 16, "#8f8f8f") + S.e(100, 76, 56, 15, "#b9b9b9") + S.e(100, 72, 10, 3, "#6a6a6a") + S.points([[96, 40], [104, 30], [100, 52], [92, 22], [108, 46]], "#d9a93a", 3) + S.p("M160 112 Q186 66 220 112Z", "#fff9ec", "#d8cdb8", 1.5) },
      { t: "Le pain", s: "Au fournil, on mélange la farine, de l'eau, du sel et de la levure. La pâte repose et gonfle, puis elle cuit dans un four. Voilà le pain !", alt: "Un pain doré sur une table, avec un épi de blé.",
        d: () => S.r(0, 0, 240, 130, "#fbe9c8") + S.r(0, 104, 240, 26, "#8a5a2b") + S.e(105, 84, 62, 28, "#b9772e") + S.p("M75 70 q10 -9 20 5", "none", "#ecbb78", 5) + S.p("M100 66 q10 -9 20 5", "none", "#ecbb78", 5) + S.p("M125 70 q10 -9 20 5", "none", "#ecbb78", 5) + S.l(205, 108, 205, 56, "#6aa850", 3) + S.e(205, 46, 6, 14, "#d9a93a") + S.e(197, 62, 5, 10, "#d9a93a", -30) + S.e(213, 62, 5, 10, "#d9a93a", 30) },
    ],
    mots: [{ m: "épis", d: "La partie du blé où poussent les grains." }, { m: "moisson", d: "La récolte des céréales, comme le blé, en été." }, { m: "meule", d: "Une grosse roue en pierre qui écrase les grains." }, { m: "levure", d: "De minuscules êtres vivants, des champignons, qui font gonfler la pâte." }],
    quiz: [
      { q: "Avec quoi fait-on la farine ?", c: ["Avec des feuilles de salade", "Avec du sable fin", "Avec des grains de blé écrasés"], bon: 2, non: ["Les feuilles de salade ne donnent pas de farine. On l'obtient avec des grains.", "Le sable ne se mange pas. La farine vient de grains écrasés.", null], ok: "Oui ! Le blé est une céréale : ses grains, une fois écrasés, donnent la farine." },
      { q: "À quoi sert la levure dans la pâte à pain ?", c: ["À la faire gonfler", "À la colorier en rouge", "À la rendre très dure"], bon: 0, non: [null, "La levure ne sert pas à colorier. Elle sert à faire gonfler la pâte.", "C'est le contraire : grâce à la levure, le pain est moelleux et plein de petits trous."], ok: "Oui ! La levure fabrique du gaz dans la pâte, et la pâte gonfle." },
    ] },
  { id: "nuit", titre: "Les animaux de la nuit", icone: "🦉", couleur: "#4a4a8a",
    pages: [
      { t: "Qui est nocturne ?", s: "Certains animaux dorment le jour et sortent la nuit. On dit qu'ils sont nocturnes. Ils profitent du calme et de la fraîcheur de la nuit.", alt: "Un ciel de nuit avec la Lune, des étoiles et un arbre.",
        d: () => S.r(0, 0, 240, 130, NUIT) + S.c(190, 30, 16, CLAIR) + S.points(ETOILES, "#fff", 1.6) + S.p("M0 130 L0 100 Q60 82 120 100 T240 96 L240 130Z", "#12203a") + S.r(38, 62, 9, 44, "#0b1426") + S.c(42, 54, 22, "#0b1426") + S.c(36, 54, 2.5, "#ffd23a") + S.c(46, 54, 2.5, "#ffd23a") },
      { t: "La chouette", s: "La chouette hulotte a de grands yeux et voit bien dans la pénombre. Ses plumes douces rendent son vol presque silencieux. On l'entend surtout : hou, hou !", alt: "Une chouette sur une branche, la nuit.",
        d: () => S.r(0, 0, 240, 130, NUIT) + S.c(200, 26, 13, CLAIR) + S.points(ETOILES.slice(0, 6), "#fff", 1.5) + S.r(20, 106, 200, 9, "#5a3d22", 4) + S.e(120, 72, 29, 36, "#8a6a45") + S.e(120, 82, 18, 24, "#cdb68f") + S.c(107, 56, 14, "#e8dcc0") + S.c(133, 56, 14, "#e8dcc0") + S.c(107, 56, 8, "#f2c200") + S.c(133, 56, 8, "#f2c200") + S.c(107, 56, 4, "#111") + S.c(133, 56, 4, "#111") + S.p("M120 59 l-5 9 l10 0Z", "#e08a3a") + S.p("M96 40 l6 8 l-10 2Z", "#8a6a45") + S.p("M144 40 l-6 8 l10 2Z", "#8a6a45") },
      { t: "Le hérisson", s: "Le hérisson cherche des insectes, des limaces et des vers dans le jardin. S'il a peur, il se met en boule avec ses piquants. En hiver, il dort : il hiberne. Regarde-le sans le toucher.", alt: "Un hérisson dans l'herbe, la nuit.",
        d: () => { let pics = ""; for (let a = 190; a <= 350; a += 10) { const r = a * Math.PI / 180, x0 = 130 + Math.cos(r) * 44, y0 = 86 + Math.sin(r) * 28; pics += S.l(x0.toFixed(1), y0.toFixed(1), (130 + Math.cos(r) * 56).toFixed(1), (86 + Math.sin(r) * 38).toFixed(1), "#4a3018", 3); }
          return S.r(0, 0, 240, 130, "#2c4a34") + S.c(200, 24, 12, CLAIR) + S.r(0, 100, 240, 30, "#3d5a2a") + pics + S.e(130, 88, 46, 28, "#6b4a2a") + S.e(80, 98, 20, 12, "#d9b68c") + S.c(62, 98, 4, "#111") + S.c(84, 92, 2.5, "#111") + S.e(100, 112, 6, 3, "#6b4a2a") + S.e(150, 114, 6, 3, "#6b4a2a"); } },
      { t: "La chauve-souris", s: "La chauve-souris chasse des insectes en volant. Elle émet de petits cris très aigus et écoute leur écho. Ainsi, elle sait où sont les obstacles et les insectes.", alt: "Une chauve-souris qui vole devant la Lune.",
        d: () => S.r(0, 0, 240, 130, NUIT) + S.c(176, 56, 32, CLAIR) + S.p("M106 68 Q86 46 54 58 Q66 60 68 72 Q78 64 86 74 Q96 66 104 76Z", "#0b1426") + "<g transform='translate(212,0) scale(-1,1)'>" + S.p("M106 68 Q86 46 54 58 Q66 60 68 72 Q78 64 86 74 Q96 66 104 76Z", "#0b1426") + "</g>" + S.e(106, 72, 7, 11, "#0b1426") + S.c(106, 58, 6, "#0b1426") + S.p("M101 54 l1 -9 l5 6Z", "#0b1426") + S.p("M111 54 l-1 -9 l-5 6Z", "#0b1426") + S.p("M130 66 q10 6 0 14", "none", "#cfd8ff", 2) + S.p("M142 62 q16 10 0 22", "none", "#cfd8ff", 2) + S.p("M154 58 q22 14 0 30", "none", "#cfd8ff", 2) },
    ],
    mots: [{ m: "nocturnes", d: "Qui sont éveillés la nuit." }, { m: "pénombre", d: "Une lumière très faible, quand il ne fait pas tout à fait noir." }, { m: "hiberne", d: "Dort une grande partie de l'hiver, très calmement, pour garder ses forces." }, { m: "écho", d: "Un son qui rebondit sur quelque chose et revient vers nous." }],
    quiz: [
      { q: "Que veut dire « nocturne » ?", c: ["Qui dort pendant la nuit", "Qui est éveillé la nuit", "Qui n'a pas d'yeux"], bon: 1, non: ["C'est le contraire : un animal nocturne est éveillé la nuit et dort le jour.", null, "Les animaux nocturnes ont des yeux, souvent très grands, pour voir un peu dans le noir."], ok: "Oui ! La chouette, le hérisson et la chauve-souris sont des animaux nocturnes." },
      { q: "Comment la chauve-souris repère-t-elle les insectes ?", c: ["Elle écoute l'écho de ses petits cris", "Elle les sent avec ses pattes", "Elle attend qu'ils tombent dans sa bouche"], bon: 0, non: [null, "Ses pattes ne servent pas à sentir les insectes en vol : elle les repère avec ses cris et leur écho.", "Elle ne reste pas à attendre : elle vole et chasse activement les insectes."], ok: "Oui ! Le son revient vers elle, et elle comprend où se trouve l'insecte." },
    ] },
  { id: "saisons", titre: "Les quatre saisons", icone: "🍂", couleur: "#d6781f",
    pages: [
      { t: "Pourquoi les saisons ?", s: "La Terre fait le tour du Soleil en un an. Elle est un peu inclinée, comme une toupie qui penche. Selon le moment de l'année, notre région reçoit plus ou moins de lumière du Soleil.", alt: "Le Soleil, la Terre un peu penchée et le chemin en pointillés autour du Soleil.",
        d: () => S.r(0, 0, 240, 130, NUIT) + S.p("M40 13 A130 52 0 0 1 40 117", "none", "#9fb0e0", 1.5, " stroke-dasharray='4 5'") + S.p("M40 117 A130 52 0 0 1 40 13", "none", "#9fb0e0", 1.5, " stroke-dasharray='4 5'") + S.c(40, 65, 28, "#ffc02a") + rayons(40, 65, 32, 40, 14, "#ffc02a") + S.c(172, 65, 17, "#2a7fc4") + S.p("M166 54 q8 -4 12 4 q-2 8 -10 6 q-6 -2 -2 -10Z", "#5aa84a") + S.p("M174 72 q8 0 8 8 q-6 4 -10 -2Z", "#5aa84a") + S.l(162, 36, 182, 94, "#ffffff", 1.8) + S.points([[205, 20], [215, 100], [120, 20], [110, 112]], "#fff", 1.5) },
      { t: "Printemps et été", s: "Au printemps, les jours rallongent, les bourgeons s'ouvrent et les oiseaux font leurs nids. En été, les jours sont longs et chauds, et beaucoup de fruits mûrissent.", alt: "À gauche un arbre fleuri au printemps ; à droite un arbre avec des fruits en été.",
        d: () => S.r(0, 0, 240, 130, "#cfeaff") + S.r(0, 100, 240, 30, "#7cc060") + S.r(56, 62, 9, 42, "#7a5230") + S.c(60, 50, 26, "#a8d878") + S.points([[48, 42], [62, 36], [70, 52], [52, 58], [66, 62], [42, 54]], "#f4a6c0", 4) + S.r(176, 62, 10, 42, "#7a5230") + S.c(181, 50, 30, "#3f9a3a") + S.points([[168, 46], [186, 38], [194, 54], [172, 60], [184, 66]], "#d8352a", 4.5) + S.c(220, 20, 11, "#ffd23a") },
      { t: "Automne", s: "En automne, les jours raccourcissent. Les feuilles de beaucoup d'arbres changent de couleur, puis tombent. Des oiseaux migrateurs partent vers des pays plus chauds.", alt: "Un arbre aux feuilles orange, des feuilles qui tombent et des oiseaux qui partent.",
        d: () => S.r(0, 0, 240, 130, "#f6e1b0") + S.r(0, 106, 240, 24, "#a8743a") + S.r(114, 56, 11, 52, "#6a4526") + S.c(118, 46, 32, "#e07a1f") + S.c(96, 58, 20, "#c8501a") + S.c(142, 58, 20, "#e8a02a") + S.e(62, 78, 6, 3, "#e07a1f", 30) + S.e(188, 86, 6, 3, "#c8501a", -25) + S.e(76, 100, 6, 3, "#e8a02a", 10) + S.e(170, 102, 6, 3, "#e07a1f", 40) + S.p("M20 28 q6 -7 12 0 q6 -7 12 0", "none", "#4a3a2a", 2.5) + S.p("M190 22 q5 -6 10 0 q5 -6 10 0", "none", "#4a3a2a", 2.5) + S.p("M205 40 q5 -6 10 0 q5 -6 10 0", "none", "#4a3a2a", 2.5) },
      { t: "Hiver", s: "En hiver, il fait plus froid et les jours sont courts. Certains animaux dorment longtemps, d'autres cherchent de la nourriture. Sous la terre, les graines attendent le retour du printemps.", alt: "Un arbre sans feuilles, de la neige au sol et des flocons.",
        d: () => S.r(0, 0, 240, 130, "#dce8f2") + S.r(0, 98, 240, 32, "#ffffff") + S.p("M0 100 Q60 90 120 100 T240 98 L240 104 L0 104Z", "#ffffff") + S.r(114, 54, 9, 48, "#5a4030") + S.p("M118 70 L96 48 M118 62 L142 40 M105 58 L92 56 M133 52 L148 54", "none", "#5a4030", 3.5) + S.points([[30, 20], [60, 44], [90, 16], [150, 24], [180, 52], [210, 28], [40, 76], [200, 80], [170, 14], [14, 52]], "#ffffff", 3.2) + S.c(214, 16, 9, "#f3ecc8") },
    ],
    mots: [{ m: "inclinée", d: "Penchée sur le côté, pas bien droite." }, { m: "bourgeons", d: "De petites boules sur les branches : ce sont de futures feuilles ou de futures fleurs." }, { m: "migrateurs", d: "Des oiseaux qui font un long voyage chaque année pour trouver un climat plus doux." }],
    quiz: [
      { q: "Quelle saison a les jours les plus courts ?", c: ["L'été", "Le printemps", "L'hiver"], bon: 2, non: ["En été, c'est le contraire : les jours sont les plus longs.", "Au printemps, les jours rallongent de plus en plus.", null], ok: "Oui ! En hiver, le Soleil reste moins longtemps dans le ciel." },
      { q: "Que font les feuilles de beaucoup d'arbres en automne ?", c: ["Elles changent de couleur, puis tombent", "Elles deviennent plus grosses", "Elles se transforment en fleurs"], bon: 0, non: [null, "Elles ne grossissent pas : elles jaunissent ou rougissent, puis tombent.", "Les feuilles ne se transforment pas en fleurs. Elles tombent, et de nouvelles feuilles poussent au printemps."], ok: "Oui ! Au printemps suivant, de nouvelles feuilles poussent." },
    ] },
  { id: "etoiles", titre: "Les étoiles et la Lune", icone: "🌙", couleur: "#5a6ab8",
    pages: [
      { t: "Les étoiles", s: "Les étoiles sont de très grosses boules de gaz très chaudes. Elles paraissent toutes petites parce qu'elles sont très, très loin. Le Soleil est l'étoile la plus proche de nous. Ne le regarde jamais en face.", alt: "Une grande étoile jaune, le Soleil, et la petite Terre bleue au loin.",
        d: () => S.r(0, 0, 240, 130, NUIT) + S.c(56, 62, 24, "#ffc02a") + rayons(56, 62, 28, 38, 16, "#ffc02a") + S.points([[110, 20], [140, 40], [170, 16], [215, 36], [130, 100], [180, 112], [96, 70], [230, 80], [30, 120]], "#fff", 1.6) + S.c(196, 78, 9, "#2a7fc4") + S.p("M191 74 q5 -3 8 2 q-3 5 -7 3Z", "#5aa84a") },
      { t: "Les constellations", s: "Depuis très longtemps, on relie des étoiles par des traits imaginaires pour reconnaître des dessins dans le ciel. Ce sont les constellations, comme la Grande Ourse. L'étoile Polaire indique à peu près le nord.", alt: "Des étoiles reliées par des traits, et l'étoile Polaire en haut.",
        d: () => { const q = [[24, 96], [52, 104], [80, 100], [106, 88], [148, 92], [150, 62], [108, 58]]; const pts = q.map(a => a.join(",")).join(" ");
          return S.r(0, 0, 240, 130, NUIT2) + "<polyline points='" + pts + " 106,88' fill='none' stroke='#9fb0e0' stroke-width='1.5'/>" + S.l(150, 62, 170, 22, "#9fb0e0", 1.2) + S.points(q, "#fff", 3.4) + S.c(172, 18, 5, "#fff", "#ffd23a", 2) + S.points([[20, 20], [60, 30], [210, 70], [200, 110], [90, 20], [230, 20]], "#fff", 1.5); } },
      { t: "La Lune", s: "La Lune est le satellite naturel de la Terre : elle tourne autour de notre planète. Elle ne fabrique pas de lumière : elle renvoie celle du Soleil. C'est un gros astre rocheux, qui brille quand le Soleil l'éclaire.", alt: "Le Soleil, la Terre et la Lune qui tourne autour d'elle ; la Lune est éclairée du côté du Soleil.",
        d: () => S.r(0, 0, 240, 130, NUIT2) + S.c(24, 65, 20, "#ffc02a") + rayons(24, 65, 24, 32, 12, "#ffc02a") + [40, 58, 76].map(y => S.l(62, y + 7, 100, y + 7, "#ffe27a", 1.5)).join("") + S.p("M130 65 m-52 0 a52 52 0 1 0 104 0 a52 52 0 1 0 -104 0", "none", "#9fb0e0", 1.2, " stroke-dasharray='3 5'") + S.c(130, 65, 16, "#2a7fc4") + S.p("M124 56 q7 -4 12 3 q-3 7 -9 5 q-6 -3 -3 -8Z", "#5aa84a") + S.c(190, 65, 9, "#444a60") + S.p("M190 56 A9 9 0 0 0 190 74Z", "#f2eed2") },
      { t: "Les phases", s: "Nous ne voyons pas toujours la même partie éclairée de la Lune. Cela change en un peu moins d'un mois : croissant, quartier, pleine Lune. Ce sont les phases de la Lune. La nuit, on regarde le ciel avec un adulte.", alt: "Cinq Lunes : nouvelle Lune, croissant, quartier, presque pleine, pleine Lune.",
        d: () => S.r(0, 0, 240, 130, NUIT2) + [[28, -2], [74, 0.6], [120, 0], [166, -0.6], [212, 2]].map(a => lune(a[0], 62, 19, a[1], "#2c3558", CLAIR)).join("") + S.points([[20, 20], [100, 18], [180, 24], [60, 110], [150, 112], [220, 104]], "#fff", 1.5) },
    ],
    mots: [{ m: "constellations", d: "Des groupes d'étoiles que l'on relie par un dessin imaginaire." }, { m: "satellite", d: "Un astre qui tourne autour d'une planète." }, { m: "phases", d: "Les formes différentes de la partie éclairée de la Lune." }],
    quiz: [
      { q: "Quelle est l'étoile la plus proche de nous ?", c: ["La Lune", "L'étoile Polaire", "Le Soleil"], bon: 2, non: ["La Lune n'est pas une étoile : elle tourne autour de la Terre.", "L'étoile Polaire est très loin. L'étoile la plus proche est le Soleil.", null], ok: "Oui ! Le Soleil est une étoile. Il nous paraît énorme parce qu'il est tout près, comparé aux autres." },
      { q: "Pourquoi voit-on la Lune briller ?", c: ["Elle renvoie la lumière du Soleil", "Elle est allumée par les villes de la Terre", "Elle fabrique de la lumière comme une lampe"], bon: 0, non: [null, "Non : la lumière des villes est bien trop faible. C'est le Soleil qui éclaire la Lune.", "La Lune ne fabrique pas de lumière. Elle renvoie celle du Soleil."], ok: "Oui ! La partie de la Lune tournée vers le Soleil est éclairée." },
    ] },
  { id: "ver", titre: "Le ver de terre jardinier", icone: "🪱", couleur: "#b8645a",
    pages: [
      { t: "Sous la terre", s: "Le ver de terre vit dans le sol. Il n'a ni pattes ni yeux, mais il sent sa route avec sa peau. Il sort surtout quand la terre est bien humide.", alt: "Une coupe de terre : l'herbe en haut et un ver rose qui avance dans le sol.",
        d: () => S.r(0, 0, 240, 34, "#cfeaff") + S.r(0, 34, 240, 10, "#6aa850") + S.r(0, 44, 240, 86, "#8a5a2b") + S.r(0, 96, 240, 34, "#6a4526") + S.points([[30, 60], [70, 108], [190, 62], [210, 112], [120, 116]], "#a89070", 3) + S.p("M30 82 Q62 60 96 82 T164 82 T214 72", "none", "#d98a8a", 10) + S.p("M30 82 Q62 60 96 82 T164 82 T214 72", "none", "#f0b8b0", 2, " stroke-dasharray='2 7'") + S.c(214, 72, 5.5, "#c97878") },
      { t: "Il creuse", s: "En avançant, il creuse de petites galeries. L'air et l'eau passent mieux dans la terre. Les racines des plantes respirent et boivent plus facilement.", alt: "De la terre avec des petits tunnels, des racines et un ver.",
        d: () => S.r(0, 0, 240, 130, "#8a5a2b") + S.r(0, 0, 240, 9, "#6aa850") + S.p("M20 40 Q60 62 72 92 T130 112", "none", "#4a2f18", 12) + S.p("M130 22 Q140 60 176 70 T224 104", "none", "#4a2f18", 12) + S.p("M184 8 q-8 20 4 36 q-6 8 -12 14", "none", "#efe0b0", 2.5) + S.p("M206 8 q8 18 -2 32", "none", "#efe0b0", 2.5) + S.p("M44 8 q-6 14 2 26", "none", "#efe0b0", 2.5) + S.p("M74 96 Q96 108 126 112", "none", "#e0959a", 8) },
      { t: "Il mange", s: "Le ver de terre mange des feuilles mortes et d'autres restes de plantes. Ce qu'il rejette est un engrais naturel pour les plantes. Il aide ainsi à faire du bon terreau.", alt: "Un ver qui tire une feuille morte dans son trou, avec de petits tas de terre.",
        d: () => S.r(0, 0, 240, 52, "#cfeaff") + S.r(0, 52, 240, 78, "#7a5230") + S.e(90, 50, 34, 9, "#b0602a", -6) + S.l(58, 52, 122, 48, "#7a3c18", 1.5) + S.e(150, 53, 14, 5, "#3a2410") + S.p("M150 56 Q166 74 196 78", "none", "#e0959a", 9) + S.points([[196, 50], [206, 48], [214, 51], [202, 44]], "#4a3018", 4.5) },
      { t: "Un ami du jardin", s: "Au potager et dans le compost, des vers de terre aident à garder une terre vivante. Si tu en vois un, regarde-le sans l'écraser et laisse-le dans sa terre. Après avoir touché la terre, on se lave les mains.", alt: "Un coin de potager avec des plantes, un bac à compost et un ver qui sort de terre.",
        d: () => S.r(0, 0, 240, 130, "#cfeaff") + S.r(0, 86, 240, 44, "#7a5230") + S.c(30, 24, 13, "#ffd23a") + [34, 84].map(x => S.p("M" + x + " 88 q-14 -20 -4 -34 q4 14 4 34 q10 -22 24 -28 q-8 16 -24 28Z", "#4aa040")).join("") + S.c(60, 74, 7, "#d8352a") + S.r(150, 48, 62, 44, "#a07a40", 3) + [160, 172, 184, 196].map(x => S.l(x, 50, x, 90, "#7a5a28", 2)).join("") + S.r(148, 44, 66, 6, "#8a6a30", 2) + S.p("M118 104 q4 -22 16 -16", "none", "#e0959a", 8) + S.c(134, 88, 4.5, "#c97878") },
    ],
    mots: [{ m: "galeries", d: "De petits tunnels creusés sous la terre." }, { m: "engrais", d: "Une matière qui aide les plantes à bien pousser." }, { m: "compost", d: "Un tas d'épluchures et de feuilles qui devient du terreau." }],
    quiz: [
      { q: "Que fait le ver de terre dans le sol ?", c: ["Il fabrique du miel", "Il creuse des galeries", "Il tisse une toile"], bon: 1, non: ["Le miel, ce sont les abeilles qui le font.", null, "Les toiles, ce sont les araignées qui les tissent. Le ver de terre creuse la terre."], ok: "Oui ! Grâce à ses galeries, l'air et l'eau passent mieux dans le sol." },
      { q: "Que mange le ver de terre ?", c: ["Des cailloux", "Des insectes qu'il attrape", "Des feuilles mortes et des restes de plantes"], bon: 2, non: ["Les cailloux ne se mangent pas. Il mange des feuilles mortes et des restes de plantes.", "Le ver de terre n'attrape pas d'insectes : il mange surtout des restes de plantes.", null], ok: "Oui ! Il transforme les feuilles mortes en bon terreau pour le jardin." },
    ] },
];
const IDS = LIVRES.map(l => l.id);
const PAR = {}; LIVRES.forEach(l => { PAR[l.id] = l; });

// ---------- petits outils ----------
function bb_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function bb_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function bb_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function bb_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function bb_fus(g) { bb_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function bb_jour() { const a = bb_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }

function bb_donnees() {
  const p = bb_partie(); if (!p) return null;
  let d = p.biblio;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.biblio = {};
  d.v = 1;
  if (!d.lus || typeof d.lus !== "object" || Array.isArray(d.lus)) d.lus = {};
  for (const k of Object.keys(d.lus)) if (IDS.indexOf(k) < 0 || !isFinite(d.lus[k])) delete d.lus[k]; else d.lus[k] = Math.floor(d.lus[k]);
  d.n = Object.keys(d.lus).length;
  d.bravo = d.bravo ? 1 : 0;
  if (d.pos && !(d.pos && isFinite(d.pos.x) && isFinite(d.pos.z))) delete d.pos;
  return d;
}
function biblioComplet(p) { try { return !!p && !!p.biblio && !!p.biblio.lus && IDS.every(k => isFinite(p.biblio.lus[k])); } catch (e) { return false; } }
function bb_donner(n) { const p = bb_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; bb_sauf(() => majEquipe()); bb_sauf(() => sonEffet("piece")); } }
function bb_trophee() {
  let tro = ""; const p = bb_partie();
  bb_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function bb_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function bb_geo(k, f) { return GE[k] || (GE[k] = f()); }
function bb_boite(w, h, d, c, x, y, z) { const o = new THREE.Mesh(bb_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), bb_mat(c)); o.position.set(x, y, z); return o; }
const BOIS = 0x8a5a2b, BOIS_CLAIR = 0xc09a5e, PLANCHE = 0xb68a50, TOIT = 0x9a4a30, TOIT2 = 0x7a3a28;

// ---------- l'étiquette ----------
function bb_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,247,226,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#a0602a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2410"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.4, (w || 2.4) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const AV = new THREE.Vector3();
function bb_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(AV);
    const dd = camera.position.distanceTo(AV);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 50;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, pos: null, rot: 0, g: null, centre: null };

function bb_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = bb_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7]]) if (Math.abs(bb_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function bb_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  bb_sauf(() => ajoute(potagerEssais().pos)); bb_sauf(() => ajoute(pepiniereEssais().table));
  bb_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  bb_sauf(() => ajoute(fetesEssais().spot)); bb_sauf(() => ajoute(feucampEssais().pos)); bb_sauf(() => ajoute(etatRefuge().centre));
  bb_sauf(() => ajoute(fermeEssais().pos)); bb_sauf(() => ajoute(meteoEssais().pos)); bb_sauf(() => ajoute(nocturneEssais().pos)); bb_sauf(() => ajoute(solEssais().c));
  bb_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  bb_sauf(() => ajoute(mareEssais().pos));
  bb_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.moulin); ajoute(e.lampes); });
  bb_sauf(() => ajoute(atelierEssais().centre)); bb_sauf(() => ajoute(arbreEssais().pos));
  bb_sauf(() => ajoute(comptageEssais().spots));
  return L;
}
function bb_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = bb_autresLieux();
  for (const [r0, r1, ecart, rr] of [[26, 70, 16, 4.2], [24, 90, 11, 4.0], [22, 110, 7, 3.6]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.61 + 2.3, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart + 4)) continue;
      if (bb_libre(x, z, rr)) return { x, z, vil };
    }
  }
  return { x: vil.x + 34, z: vil.z - 30, vil };
}
function bb_monde(lx, lz) {   // repère local de la cabane -> monde
  const c = Math.cos(ME.rot), s = Math.sin(ME.rot);
  return { x: ME.pos.x + lx * c + lz * s, z: ME.pos.z - lx * s + lz * c };
}

// ---------- la cabane ----------
function bb_construire() {
  // la place est gardée dans la sauvegarde : la cabane ne bouge pas d'une ouverture à l'autre
  const dd = bb_donnees(); let b = null;
  const vil = (ME.monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  if (dd && dd.pos && bb_libre(dd.pos.x, dd.pos.z, 3.2)) b = { x: dd.pos.x, z: dd.pos.z, vil };
  if (!b) { b = bb_place(ME.monde); if (dd) { dd.pos = { x: b.x, z: b.z }; bb_sauf(() => sauver()); } }
  const y0 = bb_sol(b.x, b.z);
  ME.pos = { x: b.x, z: b.z }; ME.rot = Math.atan2(vil.x - b.x, vil.z - b.z);
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z); g.rotation.y = ME.rot;
  const fix = new THREE.Group();
  fix.add(bb_boite(3.8, 0.3, 3.0, PLANCHE, 0, 0.05, 0));                                       // plancher
  fix.add(bb_boite(3.6, 2.1, 0.12, BOIS_CLAIR, 0, 1.2, -1.4));                                 // mur du fond
  fix.add(bb_boite(0.12, 2.1, 2.9, BOIS_CLAIR, -1.75, 1.2, 0)); fix.add(bb_boite(0.12, 2.1, 2.9, BOIS_CLAIR, 1.75, 1.2, 0));   // murs de côté
  for (const x of [-1.75, 1.75]) fix.add(bb_boite(0.2, 2.3, 0.2, BOIS, x, 1.3, 1.45));            // poteaux de devant
  for (let k = 0; k < 4; k++) fix.add(bb_boite(3.6, 0.03, 0.02, BOIS, 0, 0.6 + k * 0.5, -1.33)); // lames du fond
  const t1 = bb_boite(4.3, 0.12, 2.0, TOIT, 0, 2.6, 0.9); t1.rotation.x = 0.5; fix.add(t1);       // toit à deux pans
  const t2 = bb_boite(4.3, 0.12, 2.0, TOIT2, 0, 2.6, -0.9); t2.rotation.x = -0.5; fix.add(t2);
  fix.add(bb_boite(2.8, 0.45, 0.1, BOIS_CLAIR, 0, 2.35, 1.42)); fix.add(bb_boite(1.6, 0.4, 0.1, BOIS_CLAIR, 0, 2.75, 1.42));   // pignon de devant
  // comptoir de devant
  fix.add(bb_boite(3.2, 0.12, 0.55, BOIS, 0, 1.0, 1.4)); fix.add(bb_boite(3.0, 0.7, 0.08, BOIS, 0, 0.62, 1.64));
  // étagère de livres au fond (3 rangées)
  const cols = [0xc8442a, 0x2a7fc4, 0x3a9a5a, 0xe8c040, 0x7a4ab8, 0xe08a3a, 0x4ab8b8];
  for (let r = 0; r < 3; r++) {
    fix.add(bb_boite(3.2, 0.06, 0.45, BOIS, 0, 0.75 + r * 0.55, -1.1));
    let x = -1.45, k = r * 3;
    while (x < 1.4) { const w = 0.1 + ((k * 7) % 4) * 0.03, h = 0.34 + ((k * 5) % 3) * 0.06; fix.add(bb_boite(w, h, 0.28, cols[k % cols.length], x + w / 2, 0.78 + r * 0.55 + h / 2, -1.1)); x += w + 0.02; k++; }
  }
  fix.add(bb_boite(0.08, 1.7, 0.45, BOIS, -1.6, 1.5, -1.1)); fix.add(bb_boite(0.08, 1.7, 0.45, BOIS, 1.6, 1.5, -1.1));
  // quelques livres sur le comptoir et une pile devant, un petit banc
  fix.add(bb_boite(0.3, 0.08, 0.22, 0x2a7fc4, -0.9, 1.1, 1.4)); fix.add(bb_boite(0.3, 0.08, 0.22, 0xc8442a, -0.9, 1.18, 1.4)); fix.add(bb_boite(0.26, 0.08, 0.2, 0xe8c040, -0.88, 1.26, 1.42));
  fix.add(bb_boite(0.4, 0.07, 0.3, 0xf4f0e0, 0.7, 1.08, 1.4)); fix.add(bb_boite(0.38, 0.02, 0.28, 0x3a9a5a, 0.7, 1.12, 1.4));
  fix.add(bb_boite(1.4, 0.08, 0.4, BOIS, 2.7, 0.5, 1.2)); fix.add(bb_boite(0.1, 0.45, 0.3, BOIS, 2.2, 0.25, 1.2)); fix.add(bb_boite(0.1, 0.45, 0.3, BOIS, 3.2, 0.25, 1.2));
  bb_fus(fix); g.add(fix);
  const et = bb_etiquette("Petite bibliothèque", 3.2); et.position.set(0, 3.7, 1.3); g.add(et);
  ME.groupe.add(g); ME.g = g;
  // obstacles retirables : trois petits cercles au fond et sur les côtés (l'entrée reste libre)
  const L = ME.monde.obstacles, pts = [[-1.1, -0.3, 1.0], [1.1, -0.3, 1.0], [0, -0.9, 0.9], [2.7, 1.2, 0.7]];
  for (const [lx, lz, r] of pts) { const q = bb_monde(lx, lz); bb_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: q.x, z: q.z, r }]); ME.obs.push(L[n]); }); }
  ME.centre = bb_monde(0, 2.6);
}
function bb_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  bb_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre", retourCarnet = false, ST = null;
function bb_css() {
  if (document.getElementById("bib_css")) return;
  const s = document.createElement("style"); s.id = "bib_css";
  s.textContent =
    "#bib_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(20,14,8,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#bib_boite{background:#fffaf0;color:#2a2014;border-radius:16px;border:6px solid #8a5a2b;padding:14px 16px;width:100%;max-width:680px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:19px;line-height:1.55}" +
    "#bib_boite h2{margin:0 0 6px;text-align:center;font-size:1.15em}#bib_boite h3{margin:6px 0 4px;font-size:1.05em}.bib_p{margin:6px 0}" +
    ".bib_dessin{border-radius:12px;overflow:hidden;border:3px solid #c8a878;line-height:0;background:#fff;margin:0 auto;width:min(100%,calc(34vh*1.846))}.bib_dessin svg{display:block;width:100%;height:auto}" +
    ".bib_texte{font-size:1.06em;margin:8px 0}" +
    ".bib_m{font:inherit;color:#0b4f9a;background:#e6f1ff;border:0;border-bottom:3px solid #0b4f9a;border-radius:4px 4px 0 0;padding:0 3px;cursor:pointer;font-weight:700}.bib_m:focus{outline:3px solid #2a6ab0}" +
    ".bib_def{background:#eaf4ff;border-left:6px solid #0b4f9a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".bib_ok{background:#effaf0;border-left:6px solid #2a8a4a;border-radius:8px;padding:8px 10px;margin:8px 0}.bib_no{background:#fff4dc;border-left:6px solid #c07a00;border-radius:8px;padding:8px 10px;margin:8px 0}.bib_g{color:#1f6a2a;font-weight:700}" +
    ".bib_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}" +
    ".bib_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#f0cf9a;color:#3a2410;text-align:center}.bib_b.bib_v{background:#8a5a2b;color:#fff}.bib_b.bib_gr{background:#6d7a86;color:#fff}.bib_b[disabled]{opacity:.5;cursor:default}.bib_b:focus{outline:3px solid #2a6ab0}" +
    ".bib_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.bib_ch .bib_b{text-align:left;width:100%;white-space:normal}" +
    ".bib_pt{display:flex;gap:6px;justify-content:center;margin:4px 0}.bib_pt i{width:12px;height:12px;border-radius:50%;background:#e0cfae}.bib_pt i.on{background:#8a5a2b}" +
    ".bib_liv{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8a878;padding:8px 0}.bib_liv>div{flex:1;min-width:0}.bib_ic{flex:none;width:54px;height:54px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:30px;color:#fff}" +
    ".bib_liv .bib_b{flex:none;min-width:92px}" +
    "html[class*=ts-] #bib_boite{zoom:var(--z);max-height:calc((100vh - 20px)/var(--z))}" +
    "html.ac-contraste #bib_fond{background:rgba(0,0,0,.92)}html.ac-contraste #bib_boite{background:#fff;color:#000;border:4px solid #000}html.ac-contraste #bib_boite .bib_b{background:#ffd400;color:#000;border:3px solid #000}html.ac-contraste #bib_boite .bib_b.bib_gr{background:#fff}" +
    "html.ac-contraste #bib_boite .bib_m{background:#fff;color:#000;border-bottom:4px solid #000}html.ac-contraste #bib_boite :is(.bib_def,.bib_ok,.bib_no){background:#fff;border:3px solid #000;color:#000}html.ac-contraste #bib_boite .bib_g{color:#000}" +
    "html.ac-aere #bib_boite,html.ac-aere #bib_boite *{font-family:Verdana,Tahoma,'Trebuchet MS','DejaVu Sans',system-ui,sans-serif !important;letter-spacing:.05em;word-spacing:.12em}html.ac-aere #bib_boite .bib_texte{line-height:1.9}" +
    "html.ac-dalto #bib_boite .bib_b{border:2px solid #000}html.ac-dalto #bib_boite .bib_ok{border-left-style:double}html.ac-dalto #bib_boite .bib_no{border-left-style:dashed}" +
    "@media (max-width:560px){#bib_boite{padding:10px 12px;font-size:18px}.bib_dessin{width:min(100%,calc(26vh*1.846))}.bib_b{padding:8px 12px}}" +
    "@media (max-height:480px){.bib_dessin{width:min(100%,calc(30vh*1.846))}#bib_boite{font-size:17px}}";
  document.head.appendChild(s);
}
function bb_touches() { try { return touches; } catch (e) { return {}; } }
function bb_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false; ST = null;
  bb_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
  if (retourCarnet) { retourCarnet = false; setTimeout(() => { bb_sauf(() => { ouvrirCarnet(); k_onglet = "biblio"; k_dessinerListe(); }); }, 40); }
}
function bb_fenetre(titre, html, boutons, texteVoix, touchesF, opt) {
  bb_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  bb_sauf(() => { for (const k in bb_touches()) bb_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "bib_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "bib_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "bib_nav"; b.appendChild(nav);
  let premier = null;
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "bib_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    if (x.dans) { let ch = b.querySelector(".bib_ch"); if (!ch) { ch = document.createElement("div"); ch.className = "bib_ch"; b.insertBefore(ch, nav); } ch.appendChild(bt); }
    else nav.appendChild(bt);
    if (x.prem && !x.off) premier = bt;
  });
  b.querySelectorAll(".bib_m").forEach(el => el.addEventListener("click", () => { if (opt && opt.mot) opt.mot(+el.getAttribute("data-m")); }));
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "bib_b bib_gr"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "biblio" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "bib_b bib_gr"; fer.id = "bib_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", bb_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); bb_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  // glisser le doigt : page suivante / précédente
  if (opt && opt.glisse) {
    let x0 = null, y0 = null;
    b.addEventListener("touchstart", e => { const t = e.changedTouches && e.changedTouches[0]; if (t) { x0 = t.clientX; y0 = t.clientY; } }, { passive: true });
    b.addEventListener("touchend", e => { const t = e.changedTouches && e.changedTouches[0]; if (!t || x0 === null) return; const dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) opt.glisse(dx < 0 ? 1 : -1); }, { passive: true });
  }
  document.body.appendChild(fond);
  const prem = premier || b.querySelector(".bib_nav button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- l'étagère (liste des livres) ----------
function bb_etagere(message) {
  const d = bb_donnees(); if (!d) return;
  ST = null;
  let h = "";
  if (message) h += "<p class='bib_p bib_g' role='status'>" + esc(message) + "</p>";
  h += "<p class='bib_p'>Bienvenue à la petite bibliothèque ! Choisis un livre. Chaque livre a 4 pages, puis 2 questions pour s'amuser. Tu peux écouter chaque page.</p>";
  const b = [];
  LIVRES.forEach((l, i) => {
    const lu = isFinite(d.lus[l.id]);
    h += "<div class='bib_liv'><span class='bib_ic' style='background:" + l.couleur + "' aria-hidden='true'>" + l.icone + "</span><div><b>" + esc(l.titre) + "</b><br><span class='" + (lu ? "bib_g" : "") + "'>" + (lu ? "✓ Lu" : "Pas encore lu") + "</span></div></div>";
    b.push({ t: (lu ? "Relire : " : "Lire : ") + l.titre, cl: lu ? "" : "bib_v", dans: true, prem: i === 0, f: () => bb_lire(l.id, 0) });
  });
  h += "<p class='bib_p'>Livres lus : <b>" + d.n + " sur " + LIVRES.length + "</b>" + (biblioComplet(bb_partie()) ? " · 🏆 Lectures du village" : "") + "</p>";
  b.push({ t: "Voir le carnet", cl: "bib_gr", f: () => bb_versCarnet() });
  const touchesF = {}; LIVRES.forEach((l, i) => { touchesF[String(i + 1)] = () => bb_lire(l.id, 0); });
  bb_fenetre("La petite bibliothèque", h, b, (message || "") + " La petite bibliothèque. Choisis un livre : " + LIVRES.map(l => l.titre).join(", ") + ".", touchesF);
}
function bb_versCarnet() {
  bb_fermer(); bb_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "biblio"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- la lecture, page par page ----------
function bb_texteHtml(texte, mots) {
  const bas = texte.toLowerCase(), trouves = [];
  mots.forEach((w, i) => {
    let a = bas.indexOf(w.m.toLowerCase());
    while (a >= 0) {
      const av = a > 0 ? texte[a - 1] : " ", ap = a + w.m.length < texte.length ? texte[a + w.m.length] : " ";
      if (!/\p{L}/u.test(av) && !/\p{L}/u.test(ap)) { trouves.push({ i, a, b: a + w.m.length }); break; }
      a = bas.indexOf(w.m.toLowerCase(), a + 1);
    }
  });
  trouves.sort((x, y) => x.a - y.a);
  let h = "", pos = 0;
  for (const t of trouves) { if (t.a < pos) continue; h += esc(texte.slice(pos, t.a)) + "<button type='button' class='bib_m' data-m='" + t.i + "' aria-label='Mot expliqué : " + esc(mots[t.i].m) + "'>" + esc(texte.slice(t.a, t.b)) + "</button>"; pos = t.b; }
  return h + esc(texte.slice(pos));
}
function bb_lire(id, page, mot) {
  const l = PAR[id], d = bb_donnees(); if (!l || !d) return;
  page = Math.max(0, Math.min(l.pages.length - 1, Math.floor(+page) || 0));
  const P = l.pages[page], dernier = page === l.pages.length - 1;
  ST = { mode: "page", id, page, mot: mot === undefined ? null : mot };
  let h = "<div class='bib_pt' aria-hidden='true'>" + l.pages.map((x, k) => "<i class='" + (k <= page ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='bib_dessin' role='img' aria-label='" + esc("Dessin : " + P.alt) + "'><svg viewBox='0 0 240 130' preserveAspectRatio='xMidYMid meet' aria-hidden='true'>" + P.d() + "</svg></div>";
  h += "<h3>" + esc(P.t) + "</h3><p class='bib_texte'>" + bb_texteHtml(P.s, l.mots) + "</p>";
  if (ST.mot !== null && l.mots[ST.mot]) h += "<div class='bib_def' role='status'><b>" + esc(l.mots[ST.mot].m) + "</b> : " + esc(l.mots[ST.mot].d) + "</div>";
  else h += "<p class='bib_p' style='font-size:.8em;opacity:.8'>Les mots soulignés s'expliquent d'un clic.</p>";
  const prec = () => bb_lire(id, page - 1), suiv = () => (dernier ? bb_quiz(id, 0, true) : bb_lire(id, page + 1));
  const b = [];
  b.push({ t: "◀ Page précédente", cl: "bib_gr", off: page === 0, f: prec });
  b.push({ t: dernier ? "Les 2 questions ▶" : "Page suivante ▶", cl: "bib_v", prem: true, f: suiv });
  b.push({ t: "Étagère", cl: "bib_gr", f: () => bb_etagere() });
  const voix = P.t + ". " + P.s;
  const tf = { ArrowRight: suiv, ArrowLeft: () => { if (page > 0) prec(); } };
  bb_fenetre(l.titre + " (page " + (page + 1) + " sur " + l.pages.length + ")", h, b, (ST.mot !== null && l.mots[ST.mot] ? l.mots[ST.mot].m + " : " + l.mots[ST.mot].d : (page === 0 ? l.titre + ". " : "") + voix), tf,
    { mot: i => bb_lire(id, page, i), glisse: s => { if (s > 0) suiv(); else if (page > 0) prec(); } });
}
// ---------- les 2 questions ----------
function bb_quiz(id, q, debut, retour, ok) {
  const l = PAR[id]; if (!l) return;
  if (debut) ST = { mode: "quiz", id, q: 0, ok: false, retour: "", fautes: 0 };
  if (!ST || ST.mode !== "quiz") ST = { mode: "quiz", id, q: 0, ok: false, retour: "", fautes: 0 };
  ST.q = q === undefined ? ST.q : q;
  const Q = l.quiz[ST.q];
  let h = "<p class='bib_p'><b>" + l.icone + " " + esc(l.titre) + "</b> · Question " + (ST.q + 1) + " sur " + l.quiz.length + "</p>";
  if (ST.retour) h += "<p class='" + (ST.ok ? "bib_ok" : "bib_no") + "' role='status'>" + esc(ST.retour) + "</p>";
  h += "<p class='bib_p'><b>" + esc(Q.q) + "</b></p>";
  const b = Q.c.map((t, n) => ({ t: (n + 1) + ". " + t, cl: "bib_v", off: ST.ok, dans: true, prem: !ST.ok && n === 0, f: () => bb_repondre(n) }));
  const suite = () => bb_suiteQuiz();
  if (ST.ok) b.push({ t: ST.q + 1 < l.quiz.length ? "Question suivante ▶" : "Terminer le livre ▶", cl: "bib_v", prem: true, f: suite });
  b.push({ t: "Revoir le livre", cl: "bib_gr", f: () => bb_lire(id, l.pages.length - 1) });
  const tf = {};
  if (ST.ok) { tf["1"] = suite; tf.Enter = suite; } else Q.c.forEach((t, n) => { tf[String(n + 1)] = () => bb_repondre(n); });
  bb_fenetre("Questions : " + l.titre, h, b, (ST.retour || "") + " " + Q.q + " " + Q.c.map((t, n) => (n + 1) + ". " + t).join(". "), tf);
}
function bb_repondre(n) {
  if (!ST || ST.mode !== "quiz" || ST.ok) return;
  const l = PAR[ST.id], Q = l.quiz[ST.q];
  if (n === Q.bon) { ST.ok = true; ST.retour = "✓ Bravo ! " + Q.ok; bb_sauf(() => sonEffet("soin")); }
  else { ST.ok = false; ST.fautes++; ST.retour = "Pas tout à fait, ce n'est pas grave ! " + Q.non[n] + " Essaie une autre réponse."; }
  bb_quiz(ST.id, ST.q);
}
function bb_suiteQuiz() {
  if (!ST || ST.mode !== "quiz" || !ST.ok) return;
  const l = PAR[ST.id];
  if (ST.q + 1 < l.quiz.length) { ST.q++; ST.ok = false; ST.retour = ""; bb_quiz(ST.id, ST.q); return; }
  bb_finLivre();
}
function bb_finLivre() {
  const d = bb_donnees(); if (!d || !ST) return;
  const l = PAR[ST.id], premiere = !isFinite(d.lus[l.id]);
  let msg = "Tu as fini « " + l.titre + " » !";
  if (premiere) {
    d.lus[l.id] = bb_jour(); d.n = Object.keys(d.lus).length;
    bb_donner(PIECES_LIVRE); msg += " Il est sur l'étagère « Mes lectures » du carnet. (+" + PIECES_LIVRE + " pièces)";
    bb_sauf(() => ajouterAuJournal("J'ai lu un livre à la petite bibliothèque : " + l.titre + "."));
    bb_sauf(() => sauver());
    msg += bb_trophee();
  } else msg += " Tu l'avais déjà lu : bien joué !";
  ST = null;
  bb_etagere(msg);
}
function ouvrirBiblio() { if (ME.pret && bb_partie() && !fond) bb_etagere(); }

// ---------- l'invite « Appuie sur E » ----------
function biblioProche(p) {
  if (!ME.pret || !p || !ME.centre || !bb_partie()) return null;
  if (Math.hypot(p.x - ME.centre.x, p.z - ME.centre.z) > 4.2) return null;
  return { texte: "Appuie sur E pour entrer dans la petite bibliothèque et choisir un livre", faire: () => bb_etagere() };
}

// ---------- chaque image ----------
function majBiblio(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = bb_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.dernier += dt;
  if (ME.dernier >= 1) {
    ME.dernier = 0;
    const d = ME.centre ? Math.hypot(jp.x - ME.centre.x, jp.z - ME.centre.z) : 9999;
    if (ME.g) ME.g.visible = d < 140;
    bb_fonduEtiquettes();
  }
}
function construireBiblio(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.laPartie = null; ME.g = null; ME.centre = null; ST = null;
  bb_sauf(() => bb_construire());
  bb_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  ME.pret = true;
}

// ---------- l'onglet « Lectures » du carnet ----------
function biblioHtml() {
  const d = bb_donnees();
  let h = "<div id='bib_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>📚 Mes lectures</h3><button type='button' class='k_btn' onclick='biblioEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La petite bibliothèque apparaît quand une partie est lancée.</p></div>";
  h += "<p>La petite bibliothèque du village est une cabane en bois, un peu à l'écart. Les livres que tu as lus jusqu'au bout sont sur ton étagère.</p>";
  h += "<p>Livres lus : <b>" + d.n + " sur " + LIVRES.length + "</b>" + (biblioComplet(bb_partie()) ? " · 🏆 Trophée « Lectures du village »" : "") + "</p>";
  h += "<div style='display:flex;gap:4px;align-items:flex-end;margin:8px 0;padding:8px 8px 0;border-bottom:8px solid #8a5a2b;background:#f4e8d0;border-radius:6px 6px 0 0;min-height:70px'>" + LIVRES.map(l => isFinite(d.lus[l.id]) ? "<span title='" + esc(l.titre) + "' style='display:flex;align-items:center;justify-content:center;width:34px;height:" + (52 + (IDS.indexOf(l.id) % 3) * 8) + "px;background:" + l.couleur + ";color:#fff;border-radius:4px 4px 0 0;font-size:20px'>" + l.icone + "</span>" : "<span style='display:block;width:34px;height:52px;border:2px dashed #b0a080;border-bottom:0;border-radius:4px 4px 0 0;opacity:.6'></span>").join("") + "</div>";
  for (const l of LIVRES) {
    if (isFinite(d.lus[l.id])) h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #c8a878'>" + l.icone + " <b>" + esc(l.titre) + "</b> · " + esc(l.pages.map(p => p.t).join(" · ")) + "<div><button type='button' class='k_btn' onclick=\"biblioRelire('" + l.id + "')\">📖 Relire ce livre</button></div></div>";
    else h += "<div style='margin:10px 0;opacity:.7'>❔ <b>Un livre à emprunter</b><br>Indice : va à la petite bibliothèque et choisis un livre.</div>";
  }
  return h + "</div>";
}
function biblioEcouter() { bb_sauf(() => { const el = document.getElementById("bib_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "biblio" }); }); }
function biblioRelire(id) {
  if (!PAR[id] || !bb_donnees()) return;
  const encarnet = bb_sauf(() => typeof k_fenetre !== "undefined" && !!k_fenetre);
  if (encarnet) { bb_sauf(() => fermerCarnet()); retourCarnet = true; }
  else retourCarnet = false;
  bb_lire(id, 0);
}

function biblioEssais() {
  const d = bb_donnees();
  return { pret: ME.pret, pos: ME.pos, centre: ME.centre, rot: ME.rot, obstacles: ME.obs.length, donnees: d, fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    ouvrir: bb_etagere, lire: bb_lire, quiz: bb_quiz, repondre: bb_repondre, suiteQuiz: bb_suiteQuiz, etat: () => ST, proche: biblioProche, LIVRES, finLivre: bb_finLivre, fermer: bb_fermer };
}

window.construireBiblio = construireBiblio; window.majBiblio = majBiblio; window.biblioProche = biblioProche; window.ouvrirBiblio = ouvrirBiblio;
window.biblioHtml = biblioHtml; window.biblioEcouter = biblioEcouter; window.biblioRelire = biblioRelire; window.biblioComplet = biblioComplet; window.biblioEssais = biblioEssais; window.biblioRetirerObstacles = bb_retirerObstacles;
})();
