// etoiles.js : LA NUIT DES ÉTOILES (A-FAIRE section 29, Codeur 97).
// - la nuit, par temps clair (beau ou venteux), un ciel étoilé : un seul maillage de petits rectangles tournés vers l'écran (une quarantaine de vraies étoiles : les
//   constellations de la Grande Ourse, de la Petite Ourse (avec l'étoile Polaire), de Cassiopée et d'Orion, plus quelques étoiles
//   brillantes) et un seul maillage pour les traits (les lignes des constellations, allumées seulement pour celles qu'on a reconnues).
//   Les positions viennent de vraies coordonnées (ascension droite, déclinaison), pour une latitude de 45 degrés nord : l'étoile
//   Polaire est juste au-dessus du NORD du jeu (le nord = -z, l'est = +x, comme la boussole d'orientation.js) à 45 degrés de hauteur,
//   et le ciel tourne doucement autour d'elle pendant la nuit (le jour du jeu dure 12 minutes).
// - la nuit, le bouton « Regarder le ciel » (et sa touche, R au départ ; nuages.js) ouvre le ciel étoilé au lieu des nuages :
//   reconnaître une constellation (petit choix, une erreur ne coûte rien : un indice, puis un mauvais choix est écarté ; les lignes
//   s'allument quand on trouve), trouver l'étoile Polaire grâce à la Grande Ourse (elle indique le nord), les animaux de la nuit
//   (chouette hulotte, hérisson, chauve-souris : fiches vraies, sans rien d'effrayant) et les conseils pour observer
//   (avec un adulte, loin des lumières, bien couvert).
// - une page « Étoiles » dans le carnet et un trophée « Étoiles du ciel » (regles.js) pour les 4 constellations.
//
// INTERFACE (globales)
//   majEtoiles(dt, t, joueurPos)    à chaque image (ciel étoilé, bouton, caméra qui se lève)
//   etoilesOuvrir()                 appelé par nuages.js (ouvrirCiel) la nuit ; renvoie true si le ciel étoilé s'est ouvert
//   etoilesFermer()                 baisser les yeux
//   etoilesHtml(), etoilesEcouter() la page du carnet (carnet.js)
//   etoilesNb(partie), NB_CONSTELLATIONS, etoilesCompletes(partie)   pour le trophée (regles.js)
//   etoilesPourEssais()             petit résumé pour les tests
// DONNÉES : partie.etoiles = { reconnues: { id: 1 }, polaire: 1 si trouvée, animaux: { id: 1 }, conseils: 1 }.
// Les anciennes parties n'en ont pas : créé à la demande et vérifié.
"use strict";
(function () {

function e_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function e_etat() { try { return etat; } catch (e) { return "pre"; } }
function e_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function e_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function e_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function e_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function e_tel() { try { return (typeof reglages !== "undefined" && reglages.tactile === "oui") || (!(typeof reglages !== "undefined" && reglages.tactile === "non") && (("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0)); } catch (e) { return false; } }
function e_touche(id, defaut) { try { return TOUCHES.k(id); } catch (e) { return defaut; } }
function e_heure() { try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function e_meteo() { try { return ambiance.meteoActuelle() || "beau"; } catch (e) { return "beau"; } }
function e_saison() { try { return ambiance.saisonNom(); } catch (e) { return "printemps"; } }
function e_nuit() { const h = e_heure(); return h < 5.5 || h >= 20.5; }
function e_clair() { const m = e_meteo(); return m === "beau" || m === "vent"; }

// ---------- les vraies étoiles : [clé, nom, ascension droite (heures), déclinaison (degrés), magnitude, couleur] ----------
const BLANC = [0.92, 0.95, 1], BLEU = [0.75, 0.85, 1], ORANGE = [1, 0.72, 0.5], JAUNE = [1, 0.93, 0.75];
const CONSTELLATIONS = [
  { id: "grande-ourse", nom: "Grande Ourse", art: "la Grande Ourse",
    etoiles: [["dubhe", "Dubhé", 11.062, 61.75, 1.8, ORANGE], ["merak", "Mérak", 11.031, 56.38, 2.4, BLANC], ["phecda", "Phecda", 11.897, 53.69, 2.4, BLANC],
      ["megrez", "Megrez", 12.257, 57.03, 3.3, BLANC], ["alioth", "Alioth", 12.9, 55.96, 1.8, BLANC], ["mizar", "Mizar", 13.399, 54.93, 2.2, BLANC], ["alkaid", "Alkaïd", 13.792, 49.31, 1.9, BLEU]],
    lignes: [["dubhe", "merak"], ["merak", "phecda"], ["phecda", "megrez"], ["megrez", "dubhe"], ["megrez", "alioth"], ["alioth", "mizar"], ["mizar", "alkaid"]],
    indice: "sept étoiles brillantes qui dessinent une grande casserole avec un long manche",
    forme: "Cherche sept étoiles brillantes qui dessinent une grande casserole, avec un long manche.",
    fiche: "La Grande Ourse est une constellation : un groupe d'étoiles qu'on a relié par des traits imaginaires, il y a très longtemps, pour les reconnaître plus facilement. Ses sept étoiles les plus brillantes forment une grande casserole, qu'on appelle aussi le Grand Chariot. Elle est dans le ciel toute l'année, mais plus ou moins haute selon l'heure et la saison. Les étoiles d'une constellation ne sont pas voisines : elles sont en réalité très, très loin les unes des autres !",
    astuce: "Astuce : les deux étoiles du bord de la casserole, à l'opposé du manche, montrent le chemin. Prolonge leur ligne vers le haut, cinq fois leur écart : tu arrives à l'étoile Polaire, qui indique le nord." },
  { id: "petite-ourse", nom: "Petite Ourse", art: "la Petite Ourse",
    etoiles: [["polaire", "Polaire", 2.53, 89.26, 2, JAUNE], ["yildun", "Yildun", 17.537, 86.59, 4.4, BLANC], ["epsilon", "Epsilon", 16.766, 82.04, 4.2, BLANC], ["zeta", "Zêta", 15.734, 77.79, 4.3, BLANC],
      ["eta", "Êta", 16.292, 75.76, 5, BLANC], ["pherkad", "Pherkad", 15.345, 71.83, 3, BLANC], ["kochab", "Kochab", 14.845, 74.16, 2.1, ORANGE]],
    lignes: [["polaire", "yildun"], ["yildun", "epsilon"], ["epsilon", "zeta"], ["zeta", "eta"], ["eta", "pherkad"], ["pherkad", "kochab"], ["kochab", "zeta"]],
    indice: "une petite casserole aux étoiles plus pâles, avec l'étoile Polaire au bout du manche",
    forme: "Cherche une petite casserole aux étoiles plus pâles que celles de la Grande Ourse, avec une étoile au bout du manche.",
    fiche: "La Petite Ourse ressemble à une petite casserole, plus petite et plus pâle que la Grande Ourse. Il faut un ciel bien noir pour voir toutes ses étoiles. Au bout de son manche brille l'étoile Polaire. Ce n'est pas la plus brillante du ciel, mais elle est très importante parce qu'elle ne bouge presque pas.",
    astuce: "Astuce : retrouve d'abord l'étoile Polaire avec la Grande Ourse, puis cherche la petite casserole à côté d'elle." },
  { id: "cassiopee", nom: "Cassiopée", art: "Cassiopée",
    etoiles: [["caph", "Caph", 0.153, 59.15, 2.3, JAUNE], ["schedar", "Schedar", 0.675, 56.54, 2.2, ORANGE], ["gamma", "Gamma", 0.945, 60.72, 2.5, BLEU], ["ruchbah", "Ruchbah", 1.43, 60.24, 2.7, BLANC], ["segin", "Segin", 1.907, 63.67, 3.4, BLEU]],
    lignes: [["caph", "schedar"], ["schedar", "gamma"], ["gamma", "ruchbah"], ["ruchbah", "segin"]],
    indice: "cinq étoiles en forme de grand W (ou de M, selon l'heure)",
    forme: "Cherche cinq étoiles qui dessinent un grand W, ou un M quand le ciel a tourné.",
    fiche: "Cassiopée est une constellation de cinq étoiles brillantes qui dessinent un grand W, ou un M quand elle est à l'envers. Elle porte un nom de reine, donné il y a très longtemps. On la trouve de l'autre côté de l'étoile Polaire par rapport à la Grande Ourse : quand l'une est basse, l'autre est haute.",
    astuce: "Astuce : si tu ne vois pas la Grande Ourse, cherche Cassiopée de l'autre côté de l'étoile Polaire." },
  { id: "orion", nom: "Orion", art: "Orion",
    etoiles: [["betelgeuse", "Bételgeuse", 5.919, 7.41, 0.5, ORANGE], ["bellatrix", "Bellatrix", 5.419, 6.35, 1.6, BLEU], ["meissa", "Meissa", 5.585, 9.93, 3.5, BLEU],
      ["mintaka", "Mintaka", 5.533, -0.3, 2.2, BLEU], ["alnilam", "Alnilam", 5.604, -1.2, 1.7, BLEU], ["alnitak", "Alnitak", 5.679, -1.94, 1.8, BLEU],
      ["saiph", "Saiph", 5.796, -9.67, 2.1, BLEU], ["rigel", "Rigel", 5.242, -8.2, 0.1, BLEU]],
    lignes: [["betelgeuse", "bellatrix"], ["betelgeuse", "meissa"], ["bellatrix", "meissa"], ["betelgeuse", "alnitak"], ["bellatrix", "mintaka"], ["mintaka", "alnilam"], ["alnilam", "alnitak"], ["alnitak", "saiph"], ["mintaka", "rigel"]],
    indice: "trois étoiles alignées au milieu (la ceinture), entourées de quatre étoiles brillantes",
    forme: "Cherche trois étoiles alignées (la ceinture), avec quatre étoiles brillantes autour, comme un grand sablier.",
    fiche: "Orion est une constellation d'hiver : on la voit le soir et la nuit, surtout en hiver. Au milieu, trois étoiles alignées forment sa ceinture. Autour, quatre étoiles brillantes : Bételgeuse, qui est orangée, et Rigel, qui est bleutée, en sont les deux plus célèbres. Les trois étoiles de la ceinture se lèvent à peu près à l'est et se couchent à peu près à l'ouest.",
    astuce: "Astuce : repère d'abord les trois étoiles alignées, elles sont faciles à voir." },
];
const NB_CONSTELLATIONS = CONSTELLATIONS.length;
const C_PAR_ID = {}; CONSTELLATIONS.forEach(c => { C_PAR_ID[c.id] = c; });
// quelques autres vraies étoiles brillantes (pour un ciel plus vrai ; pas de choix à leur sujet)
const AUTRES = [["sirius", 6.752, -16.72, -1.4, BLANC], ["capella", 5.278, 46, 0.1, JAUNE], ["arcturus", 14.261, 19.18, 0, ORANGE], ["vega", 18.616, 38.78, 0, BLANC], ["deneb", 20.69, 45.28, 1.2, BLANC],
  ["altair", 19.846, 8.87, 0.8, BLANC], ["aldebaran", 4.599, 16.51, 0.9, ORANGE], ["procyon", 7.655, 5.22, 0.4, JAUNE], ["pollux", 7.755, 28.03, 1.1, ORANGE], ["castor", 7.577, 31.89, 1.6, BLANC],
  ["regulus", 10.139, 11.97, 1.4, BLEU], ["spica", 13.42, -11.16, 1, BLEU], ["fomalhaut", 22.96, -29.62, 1.2, BLANC]];

// ---------- les animaux de la nuit (fiches vraies, douces) ----------
const ANIMAUX = [
  { id: "chouette", nom: "La chouette hulotte", court: "Chouette",
    texte: "La chouette hulotte vit dans les bois, les parcs et les vieux arbres. Elle dort le jour, bien cachée, et chasse la nuit : des souris, des campagnols et parfois des insectes. Ses plumes sont très douces, alors elle vole sans faire de bruit. Elle voit bien dans la pénombre et elle entend très bien. Son chant est un « hou, hou-hou-hououou » tout doux : c'est comme ça qu'elle dit « ce coin est à moi ».",
    savais: "Elle peut tourner la tête très loin pour regarder derrière elle, parce que ses yeux ne bougent presque pas." },
  { id: "herisson", nom: "Le hérisson", court: "Hérisson",
    texte: "Le hérisson sort le soir et la nuit pour chercher sa nourriture : des escargots, des limaces, des vers et des insectes. Il vit dans les haies, les jardins et les tas de feuilles. S'il a peur, il se roule en boule et ses piquants le protègent. En hiver, il dort longtemps dans un nid de feuilles : on dit qu'il hiberne. On le regarde de loin et on ne le touche pas.",
    savais: "Pour l'aider, on laisse un petit passage dans la clôture du jardin et un coin de feuilles. Il n'a pas besoin de lait : ça lui fait mal au ventre." },
  { id: "chauve-souris", nom: "La chauve-souris", court: "Chauve-souris",
    texte: "La chauve-souris est un mammifère qui sait voler ! La nuit, la petite pipistrelle chasse des moustiques et d'autres petits insectes : elle en mange des centaines chaque nuit. Pour se repérer dans le noir, elle fait de tout petits cris trop aigus pour nos oreilles et écoute leur écho. Le jour, elle dort la tête en bas, dans un grenier, une grotte ou un arbre creux. Elle n'est pas dangereuse si on la laisse tranquille. Elle est protégée : on la regarde de loin et on ne la touche pas.",
    savais: "Les chauves-souris ne s'accrochent pas dans les cheveux : leur écho leur permet d'éviter tout ce qui est devant elles." },
];
const A_PAR_ID = {}; ANIMAUX.forEach(a => { A_PAR_ID[a.id] = a; });
const CONSEILS = {
  titre: "Pour observer les étoiles : avec un adulte, loin des lumières, bien couvert",
  points: [
    "On sort toujours avec un adulte, et on reste près de lui.",
    "On s'éloigne des lampadaires et des lumières de la ville : plus il fait noir, plus on voit d'étoiles.",
    "On s'habille chaudement, même en été : bonnet, écharpe, manteau, et une couverture pour s'allonger.",
    "On attend une vingtaine de minutes : nos yeux s'habituent peu à peu à l'obscurité. On évite de regarder un écran, et on éclaire avec une lampe douce, orientée vers le sol.",
    "Une nuit sans nuages est la meilleure. Quand la Lune est ronde, elle éclaire tout le ciel et les petites étoiles sont plus difficiles à voir.",
    "On ne dérange pas les animaux de la nuit : on parle doucement et on ne les éclaire pas dans les yeux.",
  ],
};
function e_texteConseils() { return CONSEILS.titre + ". " + CONSEILS.points.join(" "); }
const POLAIRE = {
  titre: "L'étoile Polaire indique le nord",
  texte: [
    "L'étoile Polaire est presque exactement au-dessus du nord. Pendant la nuit, tout le ciel semble tourner autour d'elle, parce que la Terre tourne sur elle-même. Elle, elle reste presque toujours au même endroit : on peut donc s'en servir pour trouver le nord.",
    "Pour la trouver : repère la Grande Ourse, la grande casserole. Prends les deux étoiles du bord de la casserole, à l'opposé du manche, et prolonge leur ligne vers le haut, environ cinq fois leur écart. La première étoile que tu rencontres, un peu isolée, c'est la Polaire.",
    "Quand tu regardes l'étoile Polaire, tu fais face au nord : l'est est à ta droite, l'ouest à ta gauche et le sud dans ton dos. Dans le jeu, elle est juste au-dessus du N rouge de ta boussole.",
    "Elle n'est pas la plus brillante du ciel : c'est son immobilité qui la rend précieuse.",
  ],
};
function e_textePolaire() { return POLAIRE.titre + ". " + POLAIRE.texte.join(" "); }

// ---------- la sauvegarde (créée à la demande, vérifiée) ----------
function e_init(p) {
  p = p || e_partie(); if (!p) return null;
  let o = p.etoiles;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.etoiles = {};
  if (!o.reconnues || typeof o.reconnues !== "object" || Array.isArray(o.reconnues)) o.reconnues = {};
  for (const k of Object.keys(o.reconnues)) if (!C_PAR_ID[k] || !o.reconnues[k]) delete o.reconnues[k];
  if (!o.animaux || typeof o.animaux !== "object" || Array.isArray(o.animaux)) o.animaux = {};
  for (const k of Object.keys(o.animaux)) if (!A_PAR_ID[k] || !o.animaux[k]) delete o.animaux[k];
  o.polaire = o.polaire ? 1 : 0; o.conseils = o.conseils ? 1 : 0;
  return o;
}
function etoilesNb(p) { const o = e_init(p); return o ? CONSTELLATIONS.filter(c => o.reconnues[c.id]).length : 0; }
function etoilesCompletes(p) { return etoilesNb(p) >= NB_CONSTELLATIONS; }

// ---------- où sont les étoiles ? (latitude 45 degrés nord ; sud = +z, est = +x, nord = -z) ----------
const RAD = Math.PI / 180, LAT = 45 * RAD, SLAT = Math.sin(LAT), CLAT = Math.cos(LAT);
const DEC0 = { hiver: 84, "printemps": 174, "été": 264, automne: 354 };   // le temps sidéral à minuit selon la saison (degrés)
function e_theta(h, s) { return (DEC0[s] !== undefined ? DEC0[s] : 84) * RAD + h * 15 * RAD; }
const SORTIE = { x: 0, y: 0, z: 0, u: 0 };
function e_dir(raH, dec, theta, o) {   // direction (unitaire) dans le monde du jeu ; o.u = la hauteur (sinus) au-dessus de l'horizon
  const H = theta - raH * 15 * RAD, d = dec * RAD, cd = Math.cos(d), sd = Math.sin(d);
  const x = cd * Math.cos(H), w = cd * Math.sin(H), z = sd;
  const sud = x * SLAT - z * CLAT, haut = x * CLAT + z * SLAT;
  o.x = -w; o.y = haut; o.z = sud; o.u = haut; return o;
}

// ---------- le ciel 3D : un maillage d'étoiles + un maillage de traits ----------
let RAYON = 270;   // le rayon du ciel : toujours en deçà de camera.far (la qualité Basse raccourcit la vue : menu.js)
let groupe = null, pts = null, lignes = null, mP = null, mL = null;   // pts : les étoiles (un maillage), lignes : les traits (un maillage)
let LISTE = [];     // toutes les étoiles : { c (id ou null), cle, ra, dec, mag, col, base (taille) }
let SEGS = [];      // les traits : { c, a, b }
let niveau = {};    // la luminosité des lignes de chaque constellation (0 à 1) : { cible, v }
let thetaAff = null, thetaPos = -99, derniereOp = 0, opac = 0, derniereMaj = 0, luminosite = 0;
function e_construireListe() {
  if (LISTE.length) return;
  for (const c of CONSTELLATIONS) {
    for (const s of c.etoiles) LISTE.push({ c: c.id, cle: s[0], nom: s[1], ra: s[2], dec: s[3], mag: s[4], col: s[5], base: Math.max(3.2, 8.6 - 1.7 * s[4]) });
    niveau[c.id] = { cible: 0, v: 0 };
  }
  for (const s of AUTRES) LISTE.push({ c: null, cle: s[0], nom: s[0], ra: s[1], dec: s[2], mag: s[3], col: s[4], base: Math.max(3.2, 8.6 - 1.7 * s[3]) });
  for (const c of CONSTELLATIONS) for (const l of c.lignes) {
    const a = LISTE.findIndex(x => x.c === c.id && x.cle === l[0]), b = LISTE.findIndex(x => x.c === c.id && x.cle === l[1]);
    SEGS.push({ c: c.id, a, b });
  }
}
function e_construire() {
  if (groupe || typeof THREE === "undefined") return;
  let sc = null; try { sc = scene; } catch (e) { /* rien */ }
  if (!sc) return;
  e_construireListe();
  // Les étoiles et les lignes sont de petits rectangles tournés vers l'écran (un seul maillage chacun) : ça marche partout,
  // sans la limite de taille des « points » de certaines cartes graphiques.
  const n = LISTE.length, ns = SEGS.length;
  const g = new THREE.BufferGeometry();
  const P = new Float32Array(n * 12), K = new Float32Array(n * 8), S = new Float32Array(n * 4), F = new Float32Array(n * 4), C = new Float32Array(n * 12), I = [];
  const coins = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  LISTE.forEach((s, i) => {
    for (let j = 0; j < 4; j++) { K[i * 8 + j * 2] = coins[j][0]; K[i * 8 + j * 2 + 1] = coins[j][1]; C[i * 12 + j * 3] = s.col[0]; C[i * 12 + j * 3 + 1] = s.col[1]; C[i * 12 + j * 3 + 2] = s.col[2]; }
    I.push(i * 4, i * 4 + 1, i * 4 + 3, i * 4, i * 4 + 3, i * 4 + 2);
  });
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("aCorner", new THREE.BufferAttribute(K, 2));
  g.setAttribute("aSize", new THREE.BufferAttribute(S, 1));
  g.setAttribute("aFlag", new THREE.BufferAttribute(F, 1));
  g.setAttribute("aCol", new THREE.BufferAttribute(C, 3));
  g.setIndex(I);
  const U = () => ({ uOp: { value: 0 }, uPx: { value: 1 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1000, 640) } });
  mP = new THREE.ShaderMaterial({
    uniforms: U(), transparent: false, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,   // dessiné juste après le dôme du ciel (avant le sol et les maisons, qui le cachent)
    vertexShader: "attribute vec2 aCorner; attribute float aSize; attribute float aFlag; attribute vec3 aCol; uniform float uPx; uniform float uT; uniform vec2 uRes; varying vec3 vC; varying float vF; varying vec2 vU;" +
      "void main(){ vC = aCol; vF = aFlag; vU = aCorner * 0.5; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);" +
      "float s = aSize * uPx * (1.0 + aFlag * (0.45 + 0.2 * sin(uT * 3.0))); p.xy += aCorner * s / uRes * p.w; gl_Position = p; }",
    fragmentShader: "uniform float uOp; varying vec3 vC; varying float vF; varying vec2 vU;" +
      "void main(){ float r = length(vU); float a = 1.0 - smoothstep(0.05, 0.5, r); float anneau = vF * smoothstep(0.33, 0.4, r) * (1.0 - smoothstep(0.44, 0.5, r)) * 0.9;" +
      "gl_FragColor = vec4(vC * (a + anneau), uOp); }",
  });
  pts = new THREE.Mesh(g, mP); pts.frustumCulled = false; pts.renderOrder = -900;
  // les lignes : un rectangle fin par trait
  const gl = new THREE.BufferGeometry();
  const LP = new Float32Array(ns * 12), LQ = new Float32Array(ns * 12), LS = new Float32Array(ns * 4), LC = new Float32Array(ns * 12), LI = [];
  const cotes = [-1, 1, 1, -1];   // v0 (A, -), v1 (A, +), v2 (B, +), v3 (B, -)
  SEGS.forEach((sg, i) => { for (let j = 0; j < 4; j++) LS[i * 4 + j] = cotes[j]; LI.push(i * 4, i * 4 + 1, i * 4 + 3, i * 4, i * 4 + 3, i * 4 + 2); });
  gl.setAttribute("position", new THREE.BufferAttribute(LP, 3));
  gl.setAttribute("aOther", new THREE.BufferAttribute(LQ, 3));
  gl.setAttribute("aSide", new THREE.BufferAttribute(LS, 1));
  gl.setAttribute("aCol", new THREE.BufferAttribute(LC, 3));
  gl.setIndex(LI);
  mL = new THREE.ShaderMaterial({
    uniforms: U(), transparent: false, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,   // dessiné juste après le dôme du ciel (avant le sol et les maisons, qui le cachent)
    vertexShader: "attribute vec3 aOther; attribute float aSide; attribute vec3 aCol; uniform float uPx; uniform vec2 uRes; varying vec3 vC; varying float vS;" +
      "void main(){ vC = aCol; vS = aSide; vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec4 b = projectionMatrix * modelViewMatrix * vec4(aOther, 1.0);" +
      "if (a.w < 0.05 || b.w < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }" +
      "vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; float l = length(d); if (l < 0.0001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } d /= l;" +
      "vec2 n = vec2(-d.y, d.x); a.xy += n * aSide * 2.4 * uPx / uRes * a.w; gl_Position = a; }",
    fragmentShader: "uniform float uOp; varying vec3 vC; varying float vS; void main(){ gl_FragColor = vec4(vC, uOp); }",
  });
  lignes = new THREE.Mesh(gl, mL); lignes.frustumCulled = false; lignes.renderOrder = -899;
  groupe = new THREE.Group(); groupe.name = "etoiles"; groupe.visible = false;
  groupe.add(pts); groupe.add(lignes); sc.add(groupe);
  thetaPos = -99;
}
const vu = {};    // les positions courantes (une par étoile) : { x, y, z, u }
function e_flags() {   // les étoiles à mettre en valeur (anneau qui bat doucement)
  const f = {};
  if (mode === "choix" && focus) f[focus] = 1;
  else if (mode === "polaire") { f["petite-ourse:polaire"] = 1; f["grande-ourse:dubhe"] = 1; f["grande-ourse:merak"] = 1; }
  return f;
}
function e_majPositions(force) {
  const th = thetaAff;
  if (!force && Math.abs(th - thetaPos) < 0.0015) return;
  thetaPos = th;
  const pa = pts.geometry.attributes.position, sa = pts.geometry.attributes.aSize, fa = pts.geometry.attributes.aFlag;
  const fl = e_flags();
  LISTE.forEach((s, i) => {
    const v = vu[i] || (vu[i] = {}); e_dir(s.ra, s.dec, th, v);
    const f = Math.max(0, Math.min(1, (v.u + 0.02) / 0.2));   // près de l'horizon, l'étoile s'efface (et le sol la cache)
    const taille = s.base * 2 * (0.5 + 0.5 * f) * (f > 0.01 ? 1 : 0), drap = f > 0.05 && s.c && (fl[s.c] || fl[s.c + ":" + s.cle]) ? 1 : 0;
    for (let j = 0; j < 4; j++) { pa.setXYZ(i * 4 + j, v.x * RAYON, v.y * RAYON, v.z * RAYON); sa.setX(i * 4 + j, taille); fa.setX(i * 4 + j, drap); }
    s.f = f;
  });
  pa.needsUpdate = true; sa.needsUpdate = true; fa.needsUpdate = true;
  majLignes(true);
}
function majLignes(force) {
  if (!lignes) return;
  const pa = lignes.geometry.attributes.position, qa = lignes.geometry.attributes.aOther, ca = lignes.geometry.attributes.aCol;
  let chg = !!force;
  for (const id in niveau) { const n = niveau[id]; if (Math.abs(n.v - n.cible) > 0.003) { chg = true; n.v += Math.max(-0.02, Math.min(0.02, n.cible - n.v)); } }
  if (!chg) return;
  SEGS.forEach((sg, i) => {
    const a = vu[sg.a], b = vu[sg.b]; if (!a || !b) return;
    const k = niveau[sg.c].v * Math.min(LISTE[sg.a].f, LISTE[sg.b].f);
    for (let j = 0; j < 4; j++) {
      const p = j < 2 ? a : b, q = j < 2 ? b : a;
      pa.setXYZ(i * 4 + j, p.x * RAYON, p.y * RAYON, p.z * RAYON); qa.setXYZ(i * 4 + j, q.x * RAYON, q.y * RAYON, q.z * RAYON);
      ca.setXYZ(i * 4 + j, 0.45 * k, 0.65 * k, 1 * k);
    }
  });
  pa.needsUpdate = true; qa.needsUpdate = true; ca.needsUpdate = true;
}
function e_niveaux() {   // la luminosité visée pour les lignes de chaque constellation
  const o = e_init();
  for (const c of CONSTELLATIONS) {
    let v = o && o.reconnues[c.id] ? 0.32 : 0;
    if (mode === "fiche" && focus === c.id) v = 1;
    else if (mode === "polaire" && (c.id === "grande-ourse")) v = 0.85;
    else if (mode === "polaire" && c.id === "petite-ourse") v = 0.55;
    niveau[c.id].cible = v;
  }
}
// l'éclat du ciel : 1 la nuit par temps clair, 0 le jour ou par temps couvert
let clairV = 1;
function e_facteurNuit() { const h = e_heure(); return h >= 21.5 || h < 4.5 ? 1 : h >= 19.5 ? (h - 19.5) / 2 : h < 6 ? 1 - (h - 4.5) / 1.5 : 0; }
function e_majCiel3D(dt, t, jp) {
  e_construire(); if (!groupe) return;
  const cible = e_grotte() || !jp ? 0 : e_facteurNuit();
  clairV += Math.max(-dt * 0.3, Math.min(dt * 0.3, (e_clair() ? 1 : 0) - clairV));
  const voulu = cible * clairV;
  opac += Math.max(-dt * 0.5, Math.min(dt * 0.5, voulu - opac));
  groupe.visible = opac > 0.01;
  if (!groupe.visible) return;
  if (jp && typeof camera !== "undefined") groupe.position.copy(camera.position);
  const rr = e_sauf(() => Math.max(30, Math.min(270, camera.far * 0.9))) || 270; if (Math.abs(rr - RAYON) > 1) { RAYON = rr; thetaPos = -99; majLignes(true); }
  // le ciel tourne avec l'heure ; il s'arrête quand on le regarde (panneau ouvert) puis rattrape doucement
  const cibleTh = e_theta(e_heure(), e_saison());
  if (thetaAff === null) thetaAff = cibleTh;
  if (!panneau) { let d = ((cibleTh - thetaAff) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; thetaAff += Math.abs(d) < 0.003 ? d : d * Math.min(1, dt * 1.5); }
  e_majPositions(false);
  e_niveaux(); majLignes(false);
  const px = e_sauf(() => rendu.getPixelRatio()) || 1, sz = e_sauf(() => rendu.getDrawingBufferSize(new THREE.Vector2())) || null;
  for (const m of [mP, mL]) { m.uniforms.uPx.value = px; m.uniforms.uT.value = t; if (sz) m.uniforms.uRes.value.copy(sz); }
  mP.uniforms.uOp.value = opac * 0.95; mL.uniforms.uOp.value = opac * 0.85;
}

// ---------- la caméra qui se lève (même idée que nuages.js) ----------
const cam = { t: 1, depart: null, fin: null, origine: null, ferme: false };
function e_vers(dir) {
  if (typeof camera === "undefined" || !dir) return;
  const eye = camera.position, m = new THREE.Matrix4(), d = new THREE.Vector3(dir.x, dir.y, dir.z);
  if (d.y > 0.97) d.set(d.x, 0.97, d.z - 0.2).normalize();
  m.lookAt(eye, eye.clone().add(d), new THREE.Vector3(0, 1, 0));
  cam.depart = camera.quaternion.clone(); cam.fin = new THREE.Quaternion().setFromRotationMatrix(m); cam.t = 0; cam.ferme = false;
}
function e_majCamera(dt) {
  if (cam.t >= 1 && !cam.ferme) return;
  const dur = e_reduit() ? 2.4 : 1.6;
  cam.t = Math.min(1, cam.t + dt / dur);
  const k = cam.t * cam.t * (3 - 2 * cam.t);
  if (cam.depart && cam.fin) camera.quaternion.copy(cam.depart).slerp(cam.fin, k);
  if (cam.t >= 1 && cam.ferme) { cam.ferme = false; fin(); }
}
function e_centre(id) {   // la direction du milieu d'une constellation (maintenant)
  e_construireListe();
  let x = 0, y = 0, z = 0, n = 0;
  const c = C_PAR_ID[id], v = {};
  for (const s of c.etoiles) { e_dir(s[2], s[3], thetaAff === null ? e_theta(e_heure(), e_saison()) : thetaAff, v); x += v.x; y += v.y; z += v.z; n++; }
  const l = Math.hypot(x, y, z) || 1; return { x: x / l, y: y / l, z: z / l };
}
function e_hauteur(id) { const d = e_centre(id); return Math.asin(Math.max(-1, Math.min(1, d.y))) / RAD; }
function e_polaire() { const v = {}; e_dir(2.53, 89.26, thetaAff === null ? e_theta(e_heure(), e_saison()) : thetaAff, v); return { x: v.x, y: v.y, z: v.z }; }

// ---------- dessins SVG ----------
function e_proj(c0, d0, ra, dec) {   // projection sur une carte du ciel (nord en haut, est à gauche)
  const a = (ra - c0) * 15 * RAD, d = dec * RAD, D = d0 * RAD;
  const cosc = Math.sin(D) * Math.sin(d) + Math.cos(D) * Math.cos(d) * Math.cos(a);
  return { x: -(Math.cos(d) * Math.sin(a)) / cosc, y: (Math.cos(D) * Math.sin(d) - Math.sin(D) * Math.cos(d) * Math.cos(a)) / cosc };
}
function e_svgCarte(liste, segs, w, h, opts) {   // liste = [{ra, dec, mag, nom?, fort?}], segs = [[i, j, dash]]
  opts = opts || {};
  const ra0 = liste.reduce((s, e) => s + e.ra, 0) / liste.length, de0 = liste.reduce((s, e) => s + e.dec, 0) / liste.length;
  const P = liste.map(e => e_proj(ra0, de0, e.ra, e.dec));
  const mx = Math.min(...P.map(p => p.x)), Mx = Math.max(...P.map(p => p.x)), my = Math.min(...P.map(p => p.y)), My = Math.max(...P.map(p => p.y));
  const marge = 22, k = Math.min((w - 2 * marge) / Math.max(1e-6, Mx - mx), (h - 2 * marge) / Math.max(1e-6, My - my));
  const ox = (w - (Mx - mx) * k) / 2, oy = (h - (My - my) * k) / 2;
  const X = i => (ox + (P[i].x - mx) * k).toFixed(1), Y = i => (h - oy - (P[i].y - my) * k).toFixed(1);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${e_esc(opts.alt || "Carte du ciel")}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" rx="8" fill="#14203f"/>`;
  for (let q = 0; q < 14; q++) s += `<circle cx="${(q * 37.7 + 11) % w}" cy="${(q * 53.3 + 7) % h}" r="0.8" fill="#8896c8" opacity=".6"/>`;
  segs.forEach(g => { s += `<line x1="${X(g[0])}" y1="${Y(g[0])}" x2="${X(g[1])}" y2="${Y(g[1])}" stroke="${g[2] ? "#ffd86b" : "#7fa2ff"}" stroke-width="${g[2] ? 1.6 : 1.4}"${g[2] ? ' stroke-dasharray="5 4"' : ""}/>`; });
  liste.forEach((e, i) => {
    const r = Math.max(1.8, 5.2 - 0.9 * e.mag);
    s += `<circle cx="${X(i)}" cy="${Y(i)}" r="${r.toFixed(1)}" fill="${e.fort ? "#ffd86b" : "#fff"}"/>`;
    if (e.fort) s += `<circle cx="${X(i)}" cy="${Y(i)}" r="${(r + 4).toFixed(1)}" fill="none" stroke="#ffd86b" stroke-width="1.2"/>`;
    if (e.nom) { const tx = Math.min(w - 4, Math.max(4, +X(i))), anc = tx > w - 50 ? "end" : tx < 50 ? "start" : "middle"; s += `<text x="${tx}" y="${(e.bas ? +Y(i) + r + 12 : +Y(i) - r - 6).toFixed(1)}" font-size="10" font-family="system-ui,sans-serif" font-weight="700" fill="#ffe9a8" text-anchor="${anc}">${e_esc(e.nom)}</text>`; }
  });
  return s + "</svg>";
}
function e_svgConst(id, w, h) {
  const c = C_PAR_ID[id]; if (!c) return "";
  const L = c.etoiles.map(s => ({ ra: s[2], dec: s[3], mag: s[4] }));
  const idx = {}; c.etoiles.forEach((s, i) => { idx[s[0]] = i; });
  return e_svgCarte(L, c.lignes.map(l => [idx[l[0]], idx[l[1]]]), w, h, { alt: "Dessin de " + c.art + " : " + c.indice });
}
function e_svgPolaire(w, h) {   // la Grande Ourse, la Petite Ourse et la ligne qui mène à la Polaire
  const gu = CONSTELLATIONS[0], pu = CONSTELLATIONS[1], L = [], idx = {};
  gu.etoiles.forEach(s => { idx["g" + s[0]] = L.length; L.push({ ra: s[2], dec: s[3], mag: s[4] }); });
  pu.etoiles.forEach(s => { idx["p" + s[0]] = L.length; L.push({ ra: s[2], dec: s[3], mag: s[4], fort: s[0] === "polaire", nom: s[0] === "polaire" ? "Polaire" : "" }); });
  const segs = gu.lignes.map(l => [idx["g" + l[0]], idx["g" + l[1]]]).concat(pu.lignes.map(l => [idx["p" + l[0]], idx["p" + l[1]]]));
  segs.push([idx.gmerak, idx.gdubhe, 1], [idx.gdubhe, idx.ppolaire, 1]);
  L[idx.gmerak].nom = "Mérak"; L[idx.gmerak].bas = 1; L[idx.gdubhe].nom = "Dubhé";
  return e_svgCarte(L, segs, w, h, { alt: "Carte : la ligne des deux étoiles du bord de la Grande Ourse mène à l'étoile Polaire" });
}
function e_svgAnimal(id, w, h) {
  const fond = `<rect width="200" height="110" rx="8" fill="#1c2a55"/><circle cx="168" cy="26" r="13" fill="#f4eed0"/><circle cx="174" cy="22" r="11" fill="#1c2a55"/><circle cx="30" cy="20" r="1.5" fill="#fff"/><circle cx="70" cy="12" r="1.2" fill="#fff"/><circle cx="110" cy="24" r="1.4" fill="#fff"/><circle cx="140" cy="10" r="1.2" fill="#fff"/>`;
  let d = "";
  if (id === "chouette") d = `<rect x="0" y="92" width="200" height="18" fill="#2c3a2a"/><rect x="58" y="70" width="84" height="8" rx="4" fill="#6a4a2a"/><ellipse cx="100" cy="52" rx="26" ry="28" fill="#9a7a52"/><ellipse cx="100" cy="64" rx="15" ry="15" fill="#d9c49a"/><circle cx="100" cy="36" r="22" fill="#a98a5e"/><circle cx="90" cy="36" r="9" fill="#efe3c0"/><circle cx="110" cy="36" r="9" fill="#efe3c0"/><circle cx="90" cy="36" r="5" fill="#241a10"/><circle cx="110" cy="36" r="5" fill="#241a10"/><circle cx="92" cy="34" r="1.6" fill="#fff"/><circle cx="112" cy="34" r="1.6" fill="#fff"/><polygon points="96,43 104,43 100,51" fill="#e0a840"/><path d="M76 52 q-8 14 2 26 q6 -12 4 -24z M124 52 q8 14 -2 26 q-6 -12 -4 -24z" fill="#7d5f3a"/>`;
  else if (id === "herisson") d = `<rect x="0" y="86" width="200" height="24" fill="#2c3a2a"/><ellipse cx="108" cy="68" rx="48" ry="26" fill="#5a4030"/>` + Array.from({ length: 22 }, (_, i) => { const a = Math.PI + i / 21 * Math.PI * 0.95 + 0.1, x = 108 + Math.cos(a) * 46, y = 74 + Math.sin(a) * 28; return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + Math.cos(a) * 8).toFixed(1)}" y2="${(y + Math.sin(a) * 8).toFixed(1)}" stroke="#7a5a40" stroke-width="2.4" stroke-linecap="round"/>`; }).join("") + `<path d="M62 74 q-24 6 -26 16 q18 0 34 -6z" fill="#d9b88a"/><ellipse cx="46" cy="84" rx="3" ry="3.4" fill="#2b1a10"/><circle cx="52" cy="76" r="2.6" fill="#241a10"/><rect x="82" y="88" width="9" height="10" rx="3" fill="#d9b88a"/><rect x="126" y="88" width="9" height="10" rx="3" fill="#d9b88a"/>`;
  else d = `<path d="M100 58 q-18 -34 -62 -34 q16 12 14 26 q10 -10 22 -4 q8 -10 20 -4 q4 8 6 16z M100 58 q18 -34 62 -34 q-16 12 -14 26 q-10 -10 -22 -4 q-8 -10 -20 -4 q-4 8 -6 16z" fill="#3a2f45" stroke="#6a5a78" stroke-width="1.4"/><ellipse cx="100" cy="62" rx="9" ry="14" fill="#5a4a66"/><circle cx="100" cy="48" r="9" fill="#5a4a66"/><path d="M93 42 l-3 -9 l8 5z M107 42 l3 -9 l-8 5z" fill="#5a4a66"/><circle cx="96.5" cy="47" r="1.6" fill="#fff"/><circle cx="103.5" cy="47" r="1.6" fill="#fff"/><circle cx="48" cy="80" r="2" fill="#ffe9a8" opacity=".8"/><circle cx="150" cy="84" r="2" fill="#ffe9a8" opacity=".8"/><circle cx="60" cy="40" r="1.6" fill="#ffe9a8" opacity=".8"/>`;
  return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="Dessin : ${e_esc(A_PAR_ID[id].nom.toLowerCase())}" xmlns="http://www.w3.org/2000/svg">${fond}${d}</svg>`;
}

// ---------- l'interface ----------
let bouton = null, panneau = null, etatAvant = "pre", mode = "accueil", focus = null, fautes = 0, ecartes = [], ordre = CONSTELLATIONS.map(c => c.id), animal = null, texteLu = "", indexCiel = 0, dernierLabel = null, tHulotte = 0;
function e_css() {
  if (document.getElementById("e-style")) return;
  const st = document.createElement("style"); st.id = "e-style";
  st.textContent = `
  #e-panneau{position:fixed;left:0;right:0;margin:0 auto;bottom:8px;z-index:44;width:min(700px,calc(100% - 16px));box-sizing:border-box;display:flex;flex-direction:column;background:#14203f;color:#f2f4ff;border:3px solid #8aa0ff;border-radius:16px;padding:12px 16px;box-shadow:0 6px 24px rgba(0,0,0,.5);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
  #e-panneau h2{margin:0;font-size:21px}#e-panneau p{margin:6px 0;font-size:16px;line-height:1.45}#e-panneau ul{margin:4px 0;padding-left:20px}#e-panneau li{font-size:16px;line-height:1.45;margin:3px 0}
  .e-haut{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.e-haut h2{flex:1;min-width:120px}
  .e-b{font:inherit;font-size:16px;font-weight:600;min-height:46px;padding:8px 14px;border:none;border-radius:10px;background:#e4ecff;color:#14203f;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.4)}
  .e-b:hover,.e-b:focus-visible{outline:3px solid #ffd86b}.e-b.vert{background:#ffd86b;color:#14203f}.e-b.gris{background:#3a4a7a;color:#f2f4ff}
  .e-b[disabled]{opacity:.45;cursor:default;text-decoration:line-through}
  .e-choix{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}
  .e-rangee{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .e-def{overflow:auto;max-height:calc(58vh - 90px);min-height:60px}
  .e-dessin{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.e-dessin svg{flex:0 0 auto;border-radius:10px;max-width:100%}
  .e-msg{background:#3a3a1c;border-radius:10px;padding:6px 10px}
  .e-note{background:#22336a;border-left:5px solid #ffd86b;border-radius:8px;padding:6px 12px;margin:8px 0}
  .e-page h3{margin:14px 0 4px}.e-page p,.e-page li{font-size:15px;line-height:1.5}
  .e-grille{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:8px 0}
  .e-carte{border:2px solid #44558a;border-radius:12px;padding:8px 10px;background:#1c2a55;color:#f2f4ff}.e-carte.vide{opacity:.85}.e-carte svg{width:100%;height:auto;border-radius:8px;display:block;margin-bottom:4px}.e-carte p{margin:4px 0}
  .e-troph{background:#fff3c4;border:2px solid #e2b23a;border-radius:12px;padding:8px 12px;margin:8px 0;font-weight:600;color:#1f2a1f}
  .e-conseil{background:#22336a;color:#f2f4ff;border-left:5px solid #ffd86b;border-radius:8px;padding:6px 12px;margin:8px 0}
  @media (max-width:600px){#e-panneau{padding:10px 12px}.e-def{max-height:calc(64vh - 90px)}.e-dessin svg{width:150px;height:auto}#e-panneau h2{font-size:19px}.e-choix{grid-template-columns:1fr 1fr}}`;
  document.head.appendChild(st);
}
function e_lire(texte, force) { e_sauf(() => VOIX.lire(texte, { origine: "etoiles", force: !!force })); }
function e_melanger() { const a = CONSTELLATIONS.map(c => c.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } ordre = a; }
function e_enHaut() { return CONSTELLATIONS.filter(c => e_hauteur(c.id) >= 18).map(c => c.id); }
function e_options() { return ordre.filter(id => id !== "orion" || e_hauteur("orion") >= 5 || id === focus); }   // Orion n'est proposé que si on peut la voir
function e_choisir() {   // la constellation à reconnaître : une que l'on voit bien dans le ciel, pas encore reconnue de préférence
  const o = e_init(); let liste = e_enHaut();
  if (!liste.length) liste = CONSTELLATIONS.map(c => c.id).sort((a, b) => e_hauteur(b) - e_hauteur(a)).slice(0, 1);
  const inconnus = liste.filter(id => !(o && o.reconnues[id]));
  const l = inconnus.length ? inconnus : liste;
  return l[indexCiel % l.length];
}
function e_btn(a, txt, cls, dis) { return `<button type="button" class="e-b ${cls || ""}" data-e="${a}"${dis ? " disabled" : ""}>${txt}</button>`; }
function e_dessinerPanneau() {
  if (!panneau) return;
  const o = e_init(), tel = e_tel(), nb = etoilesNb();
  let h = "", lire = "";
  const clair = e_clair();
  if (mode === "accueil") {
    lire = clair ? "Le ciel étoilé. Il fait nuit et le ciel est clair : on voit les étoiles. Que veux-tu faire ?" : "Le ciel est couvert de nuages : on ne voit pas les étoiles. Reviens par temps clair. En attendant, tu peux découvrir les animaux de la nuit.";
    h = `<div class="e-haut"><h2>✨ Le ciel étoilé</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
    <p>${e_esc(clair ? "Il fait nuit et le ciel est clair : on voit les étoiles ! Que veux-tu faire ?" : lire)}</p>
    <p>Constellations reconnues : <b>${nb} / ${NB_CONSTELLATIONS}</b>${nb >= NB_CONSTELLATIONS ? " 🏆" : ""}.</p>
    <div class="e-choix">${e_btn("reco", "🔭 Reconnaître une constellation", "vert", !clair)}${e_btn("polaire", "⭐ Trouver l'étoile Polaire", "", !clair)}${e_btn("animaux", "🦉 Les animaux de la nuit", "")}${e_btn("conseils", "🧣 Pour bien observer", "")}</div>
    <div class="e-rangee">${e_btn("baisser", "Baisser les yeux")}</div>`;
  } else if (mode === "choix" && focus) {
    const c = C_PAR_ID[focus], propos = e_options().filter(id => !ecartes.includes(id)).map(id => C_PAR_ID[id]);
    lire = "Quelle constellation est-ce ? " + c.forme;
    h = `<div class="e-haut"><h2>👀 Quelle constellation est-ce ?</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
    <p>Les étoiles entourées d'un anneau qui bat doucement sont celles à reconnaître. ${e_esc(c.forme)}</p>
    <p style="font-size:14px">${tel ? "" : "Tu peux aussi choisir avec les touches 1 à " + propos.length + ". "}Si tu te trompes, ce n'est pas grave !</p>
    <div class="e-choix" role="group" aria-label="Choisis le nom de la constellation">${propos.map((x, i) => `<button type="button" class="e-b" data-choix="${x.id}">${tel ? "" : (i + 1) + ". "}${e_esc(x.nom)}</button>`).join("")}</div>
    <p class="e-msg" id="e-retour" hidden role="status"></p>
    <div class="e-rangee">${e_btn("accueil", "Retour au ciel", "gris")}${e_btn("baisser", "Baisser les yeux")}</div>`;
  } else if (mode === "fiche" && focus) {
    const c = C_PAR_ID[focus], autres = e_enHaut().filter(id => id !== focus).length > 0;
    lire = `${c.nom}. ${c.fiche} ${c.astuce}`;
    h = `<div class="e-haut"><h2>✨ ${e_esc(c.nom)}</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
    <p class="e-bon" style="color:#ffd86b;font-weight:700">Bravo, les lignes de la constellation s'allument dans le ciel !</p>
    <div class="e-dessin">${e_svgConst(focus, 150, 88)}<p style="flex:1;min-width:150px">${e_esc(c.fiche)}</p></div>
    <p class="e-note">${e_esc(c.astuce)}</p>
    <p>Mes constellations : <b>${nb} / ${NB_CONSTELLATIONS}</b>${nb >= NB_CONSTELLATIONS ? " 🏆" : ""}.</p>
    <div class="e-rangee">${autres ? e_btn("autre", "Une autre constellation", "vert") : ""}${e_btn("polaire", "⭐ Trouver l'étoile Polaire")}${e_btn("accueil", "Retour au ciel", "gris")}${e_btn("baisser", "Baisser les yeux")}</div>`;
  } else if (mode === "polaire") {
    lire = e_textePolaire();
    h = `<div class="e-haut"><h2>⭐ ${e_esc(POLAIRE.titre)}</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
    <div class="e-dessin">${e_svgPolaire(180, 110)}<div style="flex:1;min-width:170px">${POLAIRE.texte.slice(0, 2).map(t => `<p>${e_esc(t)}</p>`).join("")}</div></div>
    ${POLAIRE.texte.slice(2).map(t => `<p>${e_esc(t)}</p>`).join("")}
    <p class="e-note">Les deux étoiles et l'étoile Polaire sont entourées dans le ciel. Regarde vers le nord : c'est là qu'elle brille.</p>
    <div class="e-rangee">${e_btn("reco", "🔭 Reconnaître une constellation", "vert")}${e_btn("accueil", "Retour au ciel", "gris")}${e_btn("baisser", "Baisser les yeux")}</div>`;
  } else if (mode === "animaux") {
    if (animal && A_PAR_ID[animal]) {
      const a = A_PAR_ID[animal];
      lire = `${a.nom}. ${a.texte} Le savais-tu ? ${a.savais}`;
      h = `<div class="e-haut"><h2>${e_esc(a.nom)}</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
      <div class="e-dessin">${e_svgAnimal(a.id, 170, 94)}<p style="flex:1;min-width:150px">${e_esc(a.texte)}</p></div>
      <p class="e-note"><b>Le savais-tu ?</b> ${e_esc(a.savais)}</p>
      <div class="e-rangee">${a.id === "chouette" ? e_btn("hulule", "🔊 Son chant (tout doux)", "vert") : ""}${e_btn("animaux", "Les autres animaux", "gris")}${e_btn("accueil", "Retour au ciel", "gris")}${e_btn("baisser", "Baisser les yeux")}</div>`;
    } else {
      lire = "Les animaux de la nuit. Quand les étoiles brillent, certains animaux se réveillent : la chouette, le hérisson et la chauve-souris. Choisis-en un.";
      h = `<div class="e-haut"><h2>🌙 Les animaux de la nuit</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div>
      <p>Quand les étoiles brillent, certains animaux se réveillent. Choisis-en un pour lire sa fiche.</p>
      <div class="e-choix">${ANIMAUX.map(a => `<button type="button" class="e-b" data-animal="${a.id}">${o.animaux[a.id] ? "✔ " : ""}${e_esc(a.court)}</button>`).join("")}</div>
      <div class="e-rangee">${e_btn("accueil", "Retour au ciel", "gris")}${e_btn("baisser", "Baisser les yeux")}</div>`;
    }
  } else if (mode === "conseils") {
    lire = e_texteConseils();
    h = `<div class="e-haut"><h2>🧣 ${e_esc(CONSEILS.titre)}</h2>${e_btn("ecouter", "🔊 Écouter", "gris")}</div><ul>${CONSEILS.points.map(p => `<li>${e_esc(p)}</li>`).join("")}</ul>
    <div class="e-rangee">${e_btn("accueil", "Compris, retour au ciel", "vert")}${e_btn("baisser", "Baisser les yeux")}</div>`;
  }
  const cut = h.lastIndexOf('<div class="e-rangee">');
  panneau.innerHTML = cut > 0 ? `<div class="e-def">${h.slice(0, cut)}</div>${h.slice(cut)}` : h;   // le texte défile, les boutons restent visibles
  texteLu = lire;
  if (lire) e_lire(lire);
  panneau.tabIndex = -1;
  const b = mode === "choix" ? panneau : panneau.querySelector(".e-b.vert:not([disabled]), [data-e=baisser]"); if (b) b.focus({ preventScroll: true });   // au choix, rien n'est présélectionné
  thetaPos = -99;   // remet à jour les anneaux autour des étoiles mises en valeur
}
function e_aller(m) {   // change de page ; la caméra suit
  mode = m;
  if (m === "choix") { if (!focus || !C_PAR_ID[focus] || fautes < 0) focus = e_choisir(); }
  if (m === "accueil") { focus = null; const p = e_polaire(); e_vers({ x: p.x * 0.55, y: 0.62, z: p.z * 0.55 + 0.0 }); }
  if (m === "choix" && focus) e_vers(e_centre(focus));
  if (m === "polaire") { const p = e_polaire(), g = e_centre("grande-ourse"); e_vers({ x: (p.x * 2 + g.x) / 3, y: (p.y * 2 + g.y) / 3, z: (p.z * 2 + g.z) / 3 }); const o = e_init(); if (o && !o.polaire) { o.polaire = 1; e_sauf(() => sauver()); } }
  e_dessinerPanneau();
}
function etoilesOuvrir() {
  if (panneau || e_etat() !== "pre" || e_grotte() || typeof camera === "undefined" || !e_nuit() || !e_partie()) return false;
  e_css(); e_construire();
  etatAvant = e_etat(); try { etat = "ciel"; } catch (e) { return false; }
  if (typeof touches !== "undefined") for (const k in touches) touches[k] = false;
  cam.origine = camera.quaternion.clone();
  panneau = document.createElement("div"); panneau.id = "e-panneau"; panneau.setAttribute("role", "dialog"); panneau.setAttribute("aria-label", "Regarder le ciel : les étoiles");
  panneau.addEventListener("click", e_clic);
  document.body.appendChild(panneau);
  window.addEventListener("keydown", e_cle, true); window.addEventListener("keyup", e_cleHaut, true);
  fautes = 0; ecartes = []; indexCiel = 0; focus = null; animal = null; e_melanger();
  e_aller("accueil");
  return true;
}
function etoilesFermer() {
  if (!panneau) return;
  e_sauf(() => VOIX.arreterOrigine("etoiles"));
  window.removeEventListener("keydown", e_cle, true); window.removeEventListener("keyup", e_cleHaut, true);
  panneau.remove(); panneau = null; mode = "accueil"; focus = null;
  if (cam.origine) { cam.depart = camera.quaternion.clone(); cam.fin = cam.origine; cam.t = 0; cam.ferme = true; } else fin();
}
function fin() {
  cam.origine = null; cam.depart = null; cam.fin = null; cam.t = 1;
  try { if (etat === "ciel") etat = etatAvant || "pre"; } catch (e) { /* rien */ }
}
function e_bonneReponse(id) {
  const o = e_init(), neuf = o && !o.reconnues[id];
  if (o) o.reconnues[id] = 1;
  if (neuf) {
    const nb = etoilesNb(), c = C_PAR_ID[id];
    e_sauf(() => ajouterAuJournal(`Tu as reconnu ${c.art} dans le ciel étoilé (${nb} / ${NB_CONSTELLATIONS}).`));
    e_sauf(() => sauver());
    e_sauf(() => sonEffet("niveau"));
    e_sauf(() => { const tt = verifierTrophees(e_partie()) || []; if (tt.length) messageTemporaire("Trophée : " + tt.map(x => String(x.nom).replace(/\s*!+\s*$/, "")).join(", ") + " !", 6000); });
  }
  mode = "fiche"; e_dessinerPanneau();
}
function e_reponse(id) {
  if (mode !== "choix" || !focus) return;
  if (id === focus) { e_bonneReponse(id); return; }
  fautes++; ecartes.push(id);
  if (fautes >= 2) { const x = e_options().find(i => i !== focus && !ecartes.includes(i)); if (x && e_options().length - ecartes.length > 2) ecartes.push(x); }   // une erreur ne coûte rien : un mauvais choix s'efface
  e_dessinerPanneau();
  const m = panneau && panneau.querySelector("#e-retour");
  const t = `Pas tout à fait : ce n'est pas ${C_PAR_ID[id].art}. Regarde bien : cette constellation, c'est ${C_PAR_ID[focus].indice}.`;
  if (m) { m.hidden = false; m.textContent = t; }
  e_lire(t);
  if (panneau) panneau.focus({ preventScroll: true });
}
function e_hulule() { e_sauf(() => sonEffet("hulotte")); }
function e_clic(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.choix) { e_reponse(b.dataset.choix); return; }
  if (b.dataset.animal) {
    animal = b.dataset.animal; const o = e_init();
    if (o && !o.animaux[animal]) { o.animaux[animal] = 1; e_sauf(() => ajouterAuJournal("Tu as lu la fiche : " + A_PAR_ID[animal].nom.toLowerCase() + ", un animal de la nuit.")); e_sauf(() => sauver()); }
    e_aller("animaux"); if (animal === "chouette") setTimeout(e_hulule, 700); return;
  }
  const a = b.dataset.e; if (b.disabled) return;
  if (a === "baisser") etoilesFermer();
  else if (a === "ecouter") e_lire(texteLu, true);
  else if (a === "accueil") e_aller("accueil");
  else if (a === "reco") { fautes = 0; ecartes = []; focus = e_choisir(); e_aller("choix"); }
  else if (a === "autre") { indexCiel++; fautes = 0; ecartes = []; e_melanger(); focus = e_choisir(); e_aller("choix"); }
  else if (a === "polaire") e_aller("polaire");
  else if (a === "animaux") { animal = null; e_aller("animaux"); }
  else if (a === "conseils") { const o = e_init(); if (o && !o.conseils) { o.conseils = 1; e_sauf(() => sauver()); } e_aller("conseils"); }
  else if (a === "hulule") e_hulule();
}
function e_cle(e) {
  if (!panneau) return;
  const k = (e.key || "").toLowerCase();
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); etoilesFermer(); return; }
  let a = null; try { a = TOUCHES.action(k); } catch (x) { /* rien */ }
  if (a === "ciel" && !e.repeat && !e.ctrlKey && !e.metaKey) { e.preventDefault(); etoilesFermer(); }
  else if (/^[1-4]$/.test(e.key) && mode === "choix") { const bs = panneau.querySelectorAll("[data-choix]"), b = bs[+e.key - 1]; if (b) b.click(); }
  e.stopPropagation();   // le jeu ne bouge pas pendant qu'on regarde le ciel
}
function e_cleHaut(e) { if (panneau) e.stopPropagation(); }

// le bouton de nuages.js : la nuit, il parle d'étoiles
function e_majBouton() {
  const b = document.getElementById("n-ciel"); if (!b) return;
  const nuit = e_nuit(); if (nuit === dernierLabel) return;
  dernierLabel = nuit;
  const sp = b.querySelectorAll("span"); if (sp.length < 2) return;
  sp[1].textContent = nuit ? "Regarder les étoiles" : "Regarder le ciel";
  b.title = (nuit ? "Lever les yeux pour reconnaître les étoiles (touche " : "Lever les yeux pour reconnaître les nuages (touche ") + e_touche("ciel", "R") + ")";
  b.setAttribute("aria-label", nuit ? "Regarder les étoiles : reconnaître les constellations" : "Regarder le ciel : reconnaître les nuages");
}

// ---------- la page du carnet ----------
function etoilesHtml() {
  e_css();
  const o = e_init(), nb = etoilesNb();
  let h = `<div class="e-page" id="e-page"><div class="e-haut" style="display:flex;gap:8px;align-items:center"><h3 style="margin:0;flex:1">✨ Mes étoiles</h3><button type="button" class="e-b gris" onclick="etoilesEcouter()">🔊 Écouter</button></div>
  <p>La nuit, par temps clair, appuie sur « Regarder les étoiles » (touche ${e_esc(e_touche("ciel", "R"))}) : on lève les yeux et on essaie de reconnaître une constellation. Une constellation est un groupe d'étoiles relié par des traits imaginaires.</p>
  <p>Constellations reconnues : <b>${nb} / ${NB_CONSTELLATIONS}</b>.</p>${nb >= NB_CONSTELLATIONS ? `<div class="e-troph">🏆 Étoiles du ciel : tu connais les quatre constellations !</div>` : ""}
  <div class="e-grille">`;
  for (const c of CONSTELLATIONS) {
    if (o && o.reconnues[c.id]) h += `<div class="e-carte">${e_svgConst(c.id, 200, 120)}<b>${e_esc(c.nom)}</b><p>${e_esc(c.fiche)}</p><p><i>${e_esc(c.astuce)}</i></p></div>`;
    else h += `<div class="e-carte vide"><svg viewBox="0 0 200 120" role="img" aria-label="Constellation pas encore reconnue"><rect width="200" height="120" rx="8" fill="#14203f"/><text x="100" y="78" font-size="48" text-anchor="middle" fill="#8896c8" font-family="system-ui,sans-serif" font-weight="700">?</text></svg><b>Constellation à découvrir</b><p>Indice : ${e_esc(c.indice.charAt(0).toUpperCase() + c.indice.slice(1))}.</p></div>`;
  }
  h += `</div><h3>⭐ ${e_esc(POLAIRE.titre)}</h3>${o && o.polaire ? `<div class="e-dessin" style="display:flex;gap:10px;flex-wrap:wrap">${e_svgPolaire(210, 130)}<div style="flex:1;min-width:200px">${POLAIRE.texte.slice(0, 2).map(t => `<p>${e_esc(t)}</p>`).join("")}</div></div>${POLAIRE.texte.slice(2).map(t => `<p>${e_esc(t)}</p>`).join("")}` : `<p>Pas encore trouvée ! La nuit, choisis « Trouver l'étoile Polaire » en regardant les étoiles : la Grande Ourse t'aidera.</p>`}
  <h3>🌙 Les animaux de la nuit</h3><div class="e-grille">`;
  for (const a of ANIMAUX) {
    if (o && o.animaux[a.id]) h += `<div class="e-carte">${e_svgAnimal(a.id, 200, 110)}<b>${e_esc(a.nom)}</b><p>${e_esc(a.texte)}</p><p><i>${e_esc(a.savais)}</i></p></div>`;
    else h += `<div class="e-carte vide"><svg viewBox="0 0 200 110" role="img" aria-label="Animal de la nuit pas encore découvert"><rect width="200" height="110" rx="8" fill="#14203f"/><text x="100" y="72" font-size="48" text-anchor="middle" fill="#8896c8" font-family="system-ui,sans-serif" font-weight="700">?</text></svg><b>Animal à découvrir</b><p>Lis sa fiche en regardant les étoiles, la nuit.</p></div>`;
  }
  h += `</div><div class="e-conseil"><b>${e_esc(CONSEILS.titre)}</b><ul>${CONSEILS.points.map(p => `<li>${e_esc(p)}</li>`).join("")}</ul></div></div>`;
  return h;
}
function etoilesEcouter() { e_sauf(() => { const el = document.getElementById("e-page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "etoiles" }); }); }

// ---------- à chaque image ----------
function majEtoiles(dt, t, jp) {
  try {
    dt = Math.min(dt, 0.3);
    if (e_partie()) { e_majCiel3D(dt, t, jp); e_majCamera(dt); }
    if (!(Math.floor(t * 2) === derniereMaj)) { derniereMaj = Math.floor(t * 2); e_majBouton(); }
  } catch (e) { if (!majEtoiles.erreur) { majEtoiles.erreur = true; console.error(e); } }
}

window.majEtoiles = majEtoiles;
window.etoilesOuvrir = etoilesOuvrir;
window.etoilesFermer = etoilesFermer;
window.etoilesHtml = etoilesHtml;
window.etoilesEcouter = etoilesEcouter;
window.etoilesNb = etoilesNb;
window.etoilesCompletes = etoilesCompletes;
window.NB_CONSTELLATIONS = NB_CONSTELLATIONS;
window.etoilesPourEssais = () => ({
  o: e_init(), ouvert: !!panneau, mode, focus, fautes, ecartes: ecartes.slice(), anim: { t: cam.t, ferme: cam.ferme },
  opac: +opac.toFixed(2), visible: !!(groupe && groupe.visible), nbEtoiles: LISTE.length, nbTraits: SEGS.length, texteLu,
  hauteurs: CONSTELLATIONS.map(c => [c.id, Math.round(e_hauteur(c.id))]), polaire: e_polaire(), niveaux: Object.keys(niveau).map(k => [k, +niveau[k].v.toFixed(2)]),
  reponse: e_reponse, aller: e_aller, ecranPolaire: e_sauf(() => { const p = e_polaire(), v = new THREE.Vector3(p.x * RAYON, p.y * RAYON, p.z * RAYON).add(camera.position).project(camera); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(3)]; }), objets: groupe ? groupe.children.length : 0,
});
})();
