// ferme.js : PRENDRE SOIN DES ANIMAUX DE LA FERME (A-FAIRE section 31, Codeur 121).
// Près du village du pré, un petit enclos avec de vrais animaux de ferme (2 poules, 2 lapins, 1 chèvre), une mangeoire, un abreuvoir,
// une botte de foin et un coin de paille. Dominique, un adulte du village, explique. Une fois par jour de jeu (720 s de temps de jeu) :
// choisir la bonne nourriture pour les poules, les lapins et la chèvre, remplir l'abreuvoir d'eau propre, mettre de la paille fraîche.
// Une erreur ne coûte rien : on lit pourquoi, puis on réessaie. Les animaux sont contents (petits sauts, cœurs) ; 15 pièces par jour de soins
// complets ; trophée « Soins de la ferme » après 5 jours de soins.
// (La ferme de l'éleveur de villages.js garde ses créatures du jeu : ici, ce sont de VRAIS animaux de ferme.)
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js)
//   construireFerme(scene, monde) ; majFerme(dt, t, joueurPos) ; fermeProche(p) -> null ou { texte, faire } ; ouvrirFerme()
//   fermeHtml() / fermeEcouter() : onglet « Ferme » du carnet ; fermeComplete(partie) : trophée ; fermeRetirerObstacles() ; fermeEssais()
// DONNÉES : partie.ferme = { jour (jour de jeu des soins en cours), fait: { poules, lapins, chevre, eau, paille } (booléens du jour),
//   total (jours de soins complets), fini (dernier jour complet), erreurs, vues: { poule, lapin, chevre, eau, paille }, bravo }.
//   Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const JOUR = 720, PIECES = 15, JOURS_TROPHEE = 5;
const TACHES = ["poules", "lapins", "chevre", "eau", "paille"];
const SECURITE = "Dans une vraie ferme, on demande toujours à un adulte avant de s'approcher des animaux ou de leur donner à manger, et on se lave les mains après.";

// ---------- le contenu vrai ----------
const T = {
  poules: { nom: "Les poules", fiche: "poule", question: "Les poules ont faim. Que leur donne-t-on ?",
    intro: "Dominique : « Les poules picorent presque toute la journée. À toi de choisir leur repas ! »",
    choix: [
      { t: "Des grains de blé et de maïs", ok: 1, e: "Bonne idée ! Les poules picorent des grains toute la journée. Elles aiment aussi un peu de verdure et de petits graviers, qui les aident à digérer." },
      { t: "Un peu de salade verte", ok: 1, e: "Oui, un peu de verdure leur fait du bien, en plus des grains. Les grains restent leur repas principal." },
      { t: "Du pain", ok: 0, e: "Le pain n'est pas bon pour les poules : il gonfle, il remplit sans bien nourrir et il prend la place des bons grains." },
      { t: "Du chocolat", ok: 0, e: "Le chocolat est dangereux pour beaucoup d'animaux, poules comprises. Jamais de chocolat ni de bonbons pour les animaux." },
    ] },
  lapins: { nom: "Les lapins", fiche: "lapin", question: "Les lapins attendent leur repas. Que leur donne-t-on ?",
    intro: "Dominique : « Un lapin mange surtout du foin. Qu'est-ce qui convient aussi ? »",
    choix: [
      { t: "Beaucoup de foin", ok: 1, e: "Parfait ! Le foin est la base du repas d'un lapin : il aide son ventre et il use ses dents, qui poussent toute sa vie." },
      { t: "Quelques feuilles de persil et de salade", ok: 1, e: "Oui, un peu de légumes verts est bon, en plus du foin. On les donne en petite quantité, propres et bien frais." },
      { t: "Du pain", ok: 0, e: "Le pain n'est pas bon pour les lapins : il gonfle dans leur ventre et leur donne mal au ventre. Ils ont besoin de foin, qui est plein de fibres." },
      { t: "Des biscuits sucrés", ok: 0, e: "Le sucre rend les lapins malades de la digestion. Les biscuits n'usent pas les dents, et ils sont mauvais pour le ventre." },
    ] },
  chevre: { nom: "La chèvre", fiche: "chevre", question: "La chèvre bêle près de la mangeoire. Que lui donne-t-on ?",
    intro: "Dominique : « Une chèvre est curieuse, mais elle ne mange pas n'importe quoi ! »",
    choix: [
      { t: "Du foin", ok: 1, e: "Bien vu ! Le foin est son repas de base. La chèvre est une ruminante : son ventre a besoin de beaucoup de fibres (foin, herbe, feuilles)." },
      { t: "De l'herbe fraîche et quelques feuilles", ok: 1, e: "Oui, elle adore ça. On en donne un peu au début : trop d'herbe fraîche d'un coup peut donner mal au ventre." },
      { t: "Du pain", ok: 0, e: "Le pain n'est pas bon pour la chèvre : il lui donne mal au ventre. Elle a besoin de foin et d'herbe." },
      { t: "Des restes de gâteau", ok: 0, e: "Le sucre et la crème ne conviennent pas du tout à son ventre de ruminante. Foin et herbe, c'est ce qu'elle préfère." },
    ] },
  eau: { nom: "L'abreuvoir", fiche: "eau", question: "L'abreuvoir est presque vide. Que met-on dedans ?",
    intro: "Dominique : « On vide et on rince l'abreuvoir, puis on le remplit. Avec quoi ? »",
    choix: [
      { t: "De l'eau propre et fraîche", ok: 1, e: "Exact ! Les animaux ont besoin d'eau propre tous les jours. On change l'eau chaque jour : une eau qui reste au chaud se salit vite." },
      { t: "L'eau d'une flaque", ok: 0, e: "Une eau de flaque est pleine de microbes : elle pourrait rendre les animaux malades. On leur donne de l'eau propre, comme celle qu'on boit." },
      { t: "Du jus de fruits", ok: 0, e: "Le jus est trop sucré pour les animaux et il leur ferait mal au ventre. Pour eux, rien ne remplace l'eau propre." },
    ] },
  paille: { nom: "Le coin de paille", fiche: "paille", question: "Le coin des animaux est un peu sale. Que fait-on ?",
    intro: "Dominique : « On enlève la vieille paille avec la fourche (toi, tu demandes à un adulte de la prendre !). Et ensuite ? »",
    choix: [
      { t: "Mettre de la paille sèche et propre", ok: 1, e: "Voilà ! La paille sèche garde les animaux au chaud et absorbe l'humidité. Un coin propre chaque jour, c'est moins d'odeurs et des animaux en bonne santé." },
      { t: "Mettre de la paille mouillée", ok: 0, e: "La paille mouillée devient froide et moisit : les microbes et les moisissures adorent ça, pas les animaux. Il faut de la paille bien sèche." },
      { t: "Laisser la vieille paille sale", ok: 0, e: "La paille sale garde l'humidité et sent fort. Elle peut abîmer les pattes des animaux. On la change chaque jour." },
    ] },
};
const FICHES = [
  { id: "poule", nom: "La poule", ou: "dans la basse-cour, avec le poulailler",
    texte: "La poule picore des grains, un peu de verdure et de petits graviers qui l'aident à digérer. La nuit, elle dort perchée. Elle gratte la terre pour trouver de bonnes choses à picorer.",
    fait: "Une poule pond presque un œuf par jour quand les jours sont longs, mais beaucoup moins quand les jours raccourcissent en hiver. Elle n'a pas besoin d'un coq pour pondre." },
  { id: "lapin", nom: "Le lapin", ou: "dans un enclos avec du foin et un abri",
    texte: "Le lapin mange du foin à volonté, et un peu de légumes verts. Jamais de pain ni de biscuits : son ventre est fragile. Il lui faut un coin sec, de l'eau propre et de la compagnie.",
    fait: "Les dents d'un lapin poussent toute sa vie. En mâchant du foin, il les use juste assez. Ses grandes oreilles lui servent à entendre de très loin." },
  { id: "chevre", nom: "La chèvre", ou: "à la ferme, dans un pré avec un abri",
    texte: "La chèvre est une ruminante : elle mange du foin, de l'herbe et des feuilles. Elle est curieuse, adore grimper et goûte les choses du bout des lèvres, mais elle ne mange pas n'importe quoi.",
    fait: "La pupille d'une chèvre est une petite barre horizontale, et non ronde : elle voit presque tout autour d'elle sans bouger la tête. Son estomac a quatre poches." },
  { id: "eau", nom: "L'eau propre", ou: "dans l'abreuvoir",
    texte: "Tous les animaux de la ferme doivent avoir de l'eau propre à volonté. On change l'eau chaque jour et on rince l'abreuvoir pour enlever la saleté.",
    fait: "Quand il fait chaud, les animaux boivent beaucoup plus. En hiver, il faut surveiller que l'eau ne gèle pas." },
  { id: "paille", nom: "La paille fraîche", ou: "dans le coin où dorment les animaux",
    texte: "La paille est la tige sèche des céréales, comme le blé, une fois les grains récoltés. Étalée au sol, elle tient chaud et garde le coin sec. On enlève la paille sale chaque jour et on remet de la paille propre.",
    fait: "Le foin et la paille ne sont pas la même chose : le foin, c'est de l'herbe séchée qui se mange ; la paille sert surtout de litière." },
];
const PAR_FICHE = {}; FICHES.forEach(f => { PAR_FICHE[f.id] = f; });

// ---------- petits outils ----------
function fm_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function fm_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function fm_msg(t, ms) { fm_sauf(() => messageTemporaire(t, ms || 3500)); }
function fm_jour() { const p = fm_partie(); return Math.floor((p && p.secondes ? p.secondes : 0) / JOUR); }
function fm_enJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function fm_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function fm_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }

function fm_donnees() {
  const p = fm_partie(); if (!p) return null;
  let d = p.ferme;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ferme = {};
  for (const k of ["fait", "vues"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  for (const k of Object.keys(d.fait)) if (TACHES.indexOf(k) < 0 || !d.fait[k]) delete d.fait[k]; else d.fait[k] = true;
  for (const k of Object.keys(d.vues)) if (!PAR_FICHE[k]) delete d.vues[k]; else d.vues[k] = 1;
  const j = fm_jour();
  d.jour = (typeof d.jour === "number" && isFinite(d.jour)) ? Math.floor(d.jour) : j;
  if (d.jour !== j) { d.jour = j; d.fait = {}; }   // un nouveau jour : tout est à refaire
  d.total = entier(d.total, 0, 99999); d.erreurs = entier(d.erreurs, 0, 99999);
  d.fini = isFinite(d.fini) ? Math.floor(d.fini) : -1;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function fm_nbFaits(d) { return TACHES.filter(k => d.fait[k]).length; }
function fm_toutFait(d) { return fm_nbFaits(d) === TACHES.length; }
function fermeComplete(p) { try { return !!p && !!p.ferme && p.ferme.total >= JOURS_TROPHEE; } catch (e) { return false; } }
function fm_donner(n) { const p = fm_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; fm_sauf(() => majEquipe()); fm_sauf(() => sonEffet("piece")); } }
function fm_trophee() {
  let tro = ""; const p = fm_partie();
  fm_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}

// ---------- matériaux et formes partagés ----------
const MA = {}, GE = {};
function fm_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function fm_geo(k, f) { return GE[k] || (GE[k] = f()); }
function fm_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function fm_boite(w, h, d, c, x, y, z) { return fm_mesh(fm_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), fm_mat(c), x, y, z); }
function fm_cyl(rh, rb, h, c, x, y, z, seg) { return fm_mesh(fm_geo("c" + rh + "," + rb + "," + h + "," + (seg || 6), () => new THREE.CylinderGeometry(rh, rb, h, seg || 6)), fm_mat(c), x, y, z); }
function fm_sphere(r, c, x, y, z, sx, sy, sz) { const o = fm_mesh(fm_geo("s" + r, () => new THREE.SphereGeometry(r, 7, 5)), fm_mat(c), x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
function fm_cone(r, h, c, x, y, z) { return fm_mesh(fm_geo("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 5)), fm_mat(c), x, y, z); }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220;
function fm_fus(g) { try { if (typeof fusionnerPetits === "function") fusionnerPetits(g); } catch (e) { /* tant pis */ } }

// ---------- les animaux (corps + tête, 2 maillages chacun une fois fusionnés) ----------
function fm_poule(corps, crete) {
  const g = new THREE.Group(), c = new THREE.Group(), t = new THREE.Group();
  c.add(fm_sphere(0.2, corps, 0, 0.3, 0, 1, 0.85, 1.2)); c.add(fm_sphere(0.1, corps, 0, 0.4, -0.27, 0.7, 1, 1)); c.add(fm_cone(0.07, 0.2, 0x6a3a1a, 0, 0.5, -0.32));
  c.add(fm_cyl(0.015, 0.015, 0.2, 0xe0a020, -0.07, 0.1, 0.02, 4)); c.add(fm_cyl(0.015, 0.015, 0.2, 0xe0a020, 0.07, 0.1, 0.02, 4));
  t.position.set(0, 0.46, 0.2);
  t.add(fm_sphere(0.09, corps, 0, 0.1, 0.02)); t.add(fm_cone(0.03, 0.08, 0xe8a020, 0, 0.09, 0.13)); t.children[1].rotation.x = Math.PI / 2;
  t.add(fm_boite(0.025, 0.07, 0.07, crete, 0, 0.2, 0.0)); t.add(fm_sphere(0.025, crete, 0, 0.03, 0.1));
  fm_fus(c); fm_fus(t); g.add(c); g.add(t);
  return { g, tete: t };
}
function fm_lapin(corps, ventre) {
  const g = new THREE.Group(), c = new THREE.Group(), t = new THREE.Group();
  c.add(fm_sphere(0.19, corps, 0, 0.2, 0, 1, 0.9, 1.4)); c.add(fm_sphere(0.06, ventre, 0, 0.22, -0.3));
  c.add(fm_boite(0.06, 0.04, 0.14, corps, -0.1, 0.03, 0.15)); c.add(fm_boite(0.06, 0.04, 0.14, corps, 0.1, 0.03, 0.15));
  t.position.set(0, 0.28, 0.24);
  t.add(fm_sphere(0.11, corps, 0, 0.04, 0.04, 1, 1, 1.1)); t.add(fm_sphere(0.02, 0x2a1a14, 0.06, 0.07, 0.13)); t.add(fm_sphere(0.02, 0x2a1a14, -0.06, 0.07, 0.13));
  t.add(fm_sphere(0.025, 0xe89aa0, 0, 0.03, 0.15));
  t.add(fm_boite(0.045, 0.22, 0.025, corps, -0.05, 0.22, -0.01)); t.add(fm_boite(0.045, 0.22, 0.025, corps, 0.05, 0.22, -0.01));
  fm_fus(c); fm_fus(t); g.add(c); g.add(t);
  return { g, tete: t };
}
function fm_chevre() {
  const g = new THREE.Group(), c = new THREE.Group(), t = new THREE.Group(), P = 0xece0c4;
  c.add(fm_sphere(0.3, P, 0, 0.55, 0, 0.85, 0.8, 1.6));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.add(fm_cyl(0.035, 0.03, 0.4, 0x5a4a3a, sx * 0.12, 0.2, sz * 0.3, 5));
  c.add(fm_cone(0.05, 0.14, P, 0, 0.66, -0.5)); c.children[c.children.length - 1].rotation.x = -1.2;
  c.add(fm_cyl(0.07, 0.1, 0.35, P, 0, 0.78, 0.4, 6)); c.children[c.children.length - 1].rotation.x = -0.6;
  t.position.set(0, 0.95, 0.52);
  t.add(fm_sphere(0.11, P, 0, 0, 0.02, 0.9, 1, 1.3)); t.add(fm_cone(0.04, 0.12, 0x6a5a48, 0.05, 0.12, -0.03)); t.add(fm_cone(0.04, 0.12, 0x6a5a48, -0.05, 0.12, -0.03));
  t.children[1].rotation.x = -0.4; t.children[2].rotation.x = -0.4;
  t.add(fm_boite(0.1, 0.03, 0.07, P, 0.14, 0.04, -0.03)); t.add(fm_boite(0.1, 0.03, 0.07, P, -0.14, 0.04, -0.03));
  t.add(fm_sphere(0.015, 0x2a1a14, 0.07, 0.04, 0.12)); t.add(fm_sphere(0.015, 0x2a1a14, -0.07, 0.04, 0.12));
  t.add(fm_cone(0.025, 0.1, 0xd8ccae, 0, -0.1, 0.1)); t.children[t.children.length - 1].rotation.x = Math.PI;
  fm_fus(c); fm_fus(t); g.add(c); g.add(t); g.scale.setScalar(0.85);
  return { g, tete: t };
}

// ---------- état du monde ----------
const FE = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 0, sig: "", pos: null, obs: [], animaux: [], paillePropre: null, pailleSale: null, eauPropre: null, eauSale: null, remplissage: null, etiq: null, coeurs: null, fenetre: false, visible: true, jourVu: -1 };
function fm_libre(x, z, r) {
  const m = FE.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = fm_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) if (Math.abs(fm_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function fm_autresLieux() {   // positions des autres lieux près du village, à éviter
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  fm_sauf(() => ajoute(potagerEssais().pos)); fm_sauf(() => ajoute(pepiniereEssais().table));
  fm_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  fm_sauf(() => ajoute(fetesEssais().spot)); fm_sauf(() => ajoute(feucampEssais().pos)); fm_sauf(() => ajoute(etatRefuge().centre));
  return L;
}
function fm_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = fm_autresLieux();
  for (let r = 22; r <= 44; r += 2) for (let k = 0; k < 20; k++) {
    const a = (k / 20) * 6.283 + 0.7, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
    if (autres.some(q => Math.hypot(q.x - x, q.z - z) < 11)) continue;
    if (fm_libre(x, z, 4.6)) return { x, z };
  }
  return { x: vil.x - 24, z: vil.z + 14 };
}

function fm_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,240,205,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#7a5a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.2, 0.44, 1);
  return spr;
}
function fm_texCoeur() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#e8506a";
  g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 8, 8, 32, 22); g.bezierCurveTo(56, 8, 60, 36, 32, 56); g.fill();
  return new THREE.CanvasTexture(c);
}

const W = 7, D = 5;   // taille de l'enclos
function fm_construire() {
  const b = FE.pos, g = new THREE.Group(), y0 = fm_sol(b.x, b.z);
  g.position.set(b.x, y0, b.z);
  // clôture : 4 côtés (une barrière ouverte devant), poteaux et deux lisses, le tout en 1 maillage
  const cl = new THREE.Group();
  const lisse = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), m = fm_boite(L, 0.07, 0.05, BOIS, (x1 + x2) / 2, 0, (z1 + z2) / 2); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    for (const y of [0.35, 0.72]) { const c = m.clone(); c.position.y = y; cl.add(c); }
  };
  const hx = W / 2, hz = D / 2;
  lisse(-hx, -hz, hx, -hz); lisse(-hx, -hz, -hx, hz); lisse(hx, -hz, hx, hz); lisse(-hx, hz, -0.9, hz); lisse(0.9, hz, hx, hz);
  for (let x = -hx; x <= hx + 0.01; x += W / 6) { cl.add(fm_boite(0.1, 0.9, 0.1, BOIS2, x, 0.45, -hz)); if (Math.abs(x) > 0.8) cl.add(fm_boite(0.1, 0.9, 0.1, BOIS2, x, 0.45, hz)); }
  for (const z of [-hz / 2, 0, hz / 2]) { cl.add(fm_boite(0.1, 0.9, 0.1, BOIS2, -hx, 0.45, z)); cl.add(fm_boite(0.1, 0.9, 0.1, BOIS2, hx, 0.45, z)); }
  cl.add(fm_boite(0.1, 0.95, 0.1, BOIS2, -0.9, 0.47, hz)); cl.add(fm_boite(0.1, 0.95, 0.1, BOIS2, 0.9, 0.47, hz));
  fm_fus(cl); g.add(cl);
  // paille propre (jaune) ou sale (brune), selon l'état du jour
  const ps = fm_mesh(fm_geo("pailleP", () => new THREE.BoxGeometry(5.2, 0.06, 3.2)), fm_mat(0xe2c25a), 0, 0.03, 0.2); g.add(ps); FE.paillePropre = ps;
  const pv = fm_mesh(fm_geo("pailleS", () => new THREE.BoxGeometry(5.2, 0.05, 3.2)), fm_mat(0x7a6232), 0, 0.03, 0.2); g.add(pv); FE.pailleSale = pv;
  // mangeoire, abreuvoir (dans le fond), botte de foin
  const fix = new THREE.Group();
  fix.add(fm_boite(1.6, 0.3, 0.45, BOIS, -1.6, 0.15, -1.9)); fix.add(fm_boite(1.45, 0.05, 0.3, BOIS2, -1.6, 0.31, -1.9));
  fix.add(fm_boite(1.2, 0.3, 0.5, 0x7a8a96, 1.5, 0.15, -1.9)); fix.add(fm_boite(1.05, 0.04, 0.36, 0x4a5a66, 1.5, 0.3, -1.9));
  const botte = fm_cyl(0.42, 0.42, 0.7, 0xd8b84a, 3.05, 0.45, -1.5, 10); botte.rotation.z = Math.PI / 2; botte.rotation.y = 0.3; fix.add(botte);
  fix.add(fm_boite(0.9, 0.06, 0.06, 0x9a7a2a, 3.05, 0.56, -1.5));
  fm_fus(fix); g.add(fix);
  FE.remplissage = fm_mesh(fm_geo("remp", () => new THREE.BoxGeometry(1.35, 0.1, 0.26)), fm_mat(0xe0b64a), -1.6, 0.37, -1.9); g.add(FE.remplissage);
  FE.eauPropre = fm_mesh(fm_geo("eauP", () => new THREE.BoxGeometry(0.98, 0.05, 0.3)), fm_mat(0x4aa8e0), 1.5, 0.33, -1.9); g.add(FE.eauPropre);
  FE.eauSale = fm_mesh(fm_geo("eauS", () => new THREE.BoxGeometry(0.98, 0.04, 0.3)), fm_mat(0x7a7a4a), 1.5, 0.3, -1.9); g.add(FE.eauSale);
  // les animaux
  const H = fm_texCoeur(), mc = new THREE.SpriteMaterial({ map: H, transparent: true, depthTest: true, fog: false });
  FE.animaux = [];
  const defs = [
    ["poules", fm_poule(0xb5651d, 0xd8302a), -2.3, -0.6, 0.4], ["poules", fm_poule(0xf2eee0, 0xd8302a), -1.2, 0.9, 3.8],
    ["lapins", fm_lapin(0x9a8a78, 0xf4f0e8), 0.3, -0.5, 0.2], ["lapins", fm_lapin(0xf0ece4, 0xf8f6f0), 1.1, 0.9, 2.6],
    ["chevre", fm_chevre(), 2.2, 0.9, 4.4],
  ];
  defs.forEach((df, i) => {
    const a = df[1]; a.g.position.set(df[2], 0.06, df[3]); a.g.rotation.y = df[4]; g.add(a.g);
    const h = new THREE.Sprite(mc); h.scale.set(0.3, 0.3, 1); h.position.set(df[2], df[0] === "chevre" ? 1.55 : df[0] === "poules" ? 0.95 : 0.8, df[3]); h.visible = false; g.add(h);
    FE.animaux.push({ tache: df[0], g: a.g, tete: a.tete, coeur: h, x: df[2], z: df[3], rot: df[4], y0: 0.06, t0: i * 1.7, content: 0 });
  });
  const et = fm_etiquette("La ferme"); et.position.set(0, 2.4, hz + 0.2); g.add(et); FE.etiq = et;
  // Dominique, l'adulte du village qui s'occupe des animaux
  fm_sauf(() => {
    const v = creerPersonnage({ peau: 0xd8a070, coiffure: "courte", cheveux: 0x3a2818, coiffe: "chapeau", coiffeCouleur: 0xc8a050, tenue: 0x5a8a3a, bas: "salopette", basCouleur: 0x4a5a7a });
    v.position.set(hx + 1.1, 0, hz - 0.6); v.rotation.y = Math.atan2(-(hx + 1.1), -(hz - 0.6)); v.userData.villageois = "Dominique"; g.add(v);
  });
  FE.groupe.add(g);
  // obstacles (références gardées pour pouvoir les retirer)
  FE.obs = [];
  const L = FE.monde.obstacles;
  for (const dx of [-1.8, 1.8]) fm_sauf(() => { const n = L.length; FE.monde.ajouterObstacles([{ x: b.x + dx, z: b.z, r: 2.3 }]); FE.obs.push(L[n]); });
  fm_sauf(() => { const n = L.length; FE.monde.ajouterObstacles([{ x: b.x + hx + 1.1, z: b.z + hz - 0.6, r: 0.5 }]); FE.obs.push(L[n]); });
  fm_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function fm_retirerObstacles() {
  if (!FE.monde) return;
  FE.obs.forEach(o => { const L = FE.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  FE.obs = [];
  fm_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- ce qu'on voit, selon l'état du jour ----------
function fm_dessiner() {
  const d = fm_donnees(); if (!d || !FE.paillePropre) return;
  const sig = TACHES.map(k => d.fait[k] ? 1 : 0).join("") + "/" + d.jour;
  if (sig === FE.sig) return;
  FE.sig = sig;
  FE.paillePropre.visible = !!d.fait.paille; FE.pailleSale.visible = !d.fait.paille;
  FE.eauPropre.visible = !!d.fait.eau; FE.eauSale.visible = !d.fait.eau;
  FE.remplissage.visible = !!(d.fait.poules || d.fait.lapins || d.fait.chevre);
  FE.remplissage.material = fm_mat(d.fait.chevre || d.fait.lapins ? 0xd8b84a : 0xe8c85a);
  for (const a of FE.animaux) a.coeur.visible = !!d.fait[a.tache];
}
function fm_contents(tache, duree) { for (const a of FE.animaux) if (a.tache === tache || tache === "tous") a.content = duree; }
function fm_animer(dt, t) {
  const reduit = fm_reduit();
  for (const a of FE.animaux) {
    if (a.content > 0) a.content = Math.max(0, a.content - dt);
    let y = a.y0, ry = a.rot, tx = 0;
    if (a.content > 0) {   // content : de petits sauts doux, la tête qui hoche
      if (!reduit) { const k = Math.abs(Math.sin((t + a.t0) * (a.tache === "chevre" ? 4.5 : 7))); y += k * (a.tache === "chevre" ? 0.08 : 0.12); ry += Math.sin((t + a.t0) * 3) * 0.15; }
      tx = Math.sin((t + a.t0) * 6) * 0.2;
    } else if (!reduit) {   // calme : la poule picore, le lapin et la chèvre remuent la tête de temps en temps
      const c = ((t + a.t0 * 2) % 6) / 6;
      if (c < 0.3) tx = (a.tache === "poules" ? 0.6 : 0.25) * Math.abs(Math.sin(c * 31));
    }
    a.g.position.y = y; a.g.rotation.y = ry; if (a.tete) a.tete.rotation.x = tx;
    if (a.coeur.visible) a.coeur.position.y = (a.tache === "chevre" ? 1.55 : a.tache === "poules" ? 0.95 : 0.8) + (reduit ? 0 : Math.sin(t * 2 + a.t0) * 0.04);
  }
}

// ---------- fenêtres ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function fm_css() {
  if (document.getElementById("fm_css")) return;
  const s = document.createElement("style"); s.id = "fm_css";
  s.textContent =
    "#fm_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,6,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#fm_boite{background:#f6f0dc;color:#2f2a14;border-radius:16px;border:6px solid #8a6a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#fm_boite h2{margin:0 0 8px;text-align:center}.fm_p{margin:6px 0;line-height:1.4}.fm_dom{background:#fff;border-left:6px solid #5a8a3a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".fm_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8b47a;padding:8px 0}.fm_l>div{flex:1;min-width:0}" +
    ".fm_s{font-size:.85em;opacity:.8;margin-top:2px}.fm_ok{color:#2a6a1a;font-weight:700}.fm_mal{color:#8a4a10;font-weight:700}" +
    ".fm_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".fm_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".fm_b.fm_v{background:#4a8a3a;color:#fff}.fm_b.fm_g{background:#6d7a6b;color:#fff}.fm_b[disabled]{opacity:.5;cursor:default}.fm_b:focus{outline:3px solid #2f5a8a}" +
    ".fm_ch{display:flex;flex-direction:column;gap:8px;margin:10px 0}.fm_ch .fm_b{text-align:left;background:#fff;border:3px solid #b89a5a;color:#2f2a14;font-size:1.05em}" +
    ".fm_bar{height:12px;background:#e0d8b8;border-radius:8px;overflow:hidden;margin:4px 0 2px}.fm_bar>i{display:block;height:100%;background:#5a9a3a}" +
    "@media (max-width:560px){#fm_boite{padding:12px}.fm_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function fm_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; FE.fenetre = false;
  fm_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function fm_fenetre(titre, html, boutons, texteVoix, apres, touches) {
  fm_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  fm_sauf(() => { const tj = touches_jeu(); for (const k in tj) tj[k] = false; });
  FE.fenetre = true;
  fond = document.createElement("div"); fond.id = "fm_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "fm_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "fm_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "fm_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "fm_b fm_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "ferme" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "fm_b fm_g"; fer.id = "fm_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", fm_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fm_fermer(); }
    else if (touches && touches[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touches[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function touches_jeu() { try { return touches; } catch (e) { return {}; } }

function fm_svg(id, taille) {
  const s = taille || 56, o = "<svg viewBox='0 0 64 64' width='" + s + "' height='" + s + "' aria-hidden='true' style='flex:none'>";
  if (id === "poule" || id === "poules") return o + "<rect width='64' height='64' rx='10' fill='#bfe0a0'/><ellipse cx='30' cy='38' rx='19' ry='14' fill='#b5651d'/><circle cx='46' cy='24' r='8' fill='#b5651d'/><path d='M43 14 q3 -6 6 0 q3 -4 4 2' fill='#d8302a'/><path d='M53 24 l7 3 l-7 3 z' fill='#e8a020'/><circle cx='48' cy='22' r='1.6' fill='#222'/><path d='M12 34 q-6 -10 2 -14 q2 8 6 12' fill='#8a4a10'/><path d='M28 52 v6 M36 52 v6' stroke='#e0a020' stroke-width='3'/></svg>";
  if (id === "lapin" || id === "lapins") return o + "<rect width='64' height='64' rx='10' fill='#bfe0a0'/><ellipse cx='30' cy='42' rx='20' ry='13' fill='#9a8a78'/><circle cx='46' cy='32' r='9' fill='#9a8a78'/><rect x='42' y='8' width='5' height='20' rx='2.5' fill='#9a8a78'/><rect x='50' y='10' width='5' height='18' rx='2.5' fill='#9a8a78'/><circle cx='49' cy='31' r='1.6' fill='#222'/><circle cx='52' cy='35' r='1.6' fill='#e89aa0'/><circle cx='10' cy='40' r='5' fill='#f4f0e8'/></svg>";
  if (id === "chevre") return o + "<rect width='64' height='64' rx='10' fill='#bfe0a0'/><ellipse cx='28' cy='38' rx='20' ry='11' fill='#ece0c4'/><path d='M44 34 L52 14 L58 24 L52 38 Z' fill='#ece0c4'/><path d='M50 14 l-2 -8 M54 14 l3 -7' stroke='#6a5a48' stroke-width='3' stroke-linecap='round'/><circle cx='54' cy='24' r='1.6' fill='#222'/><path d='M56 36 l2 8 l-4 -4' fill='#d8ccae'/><path d='M14 46 v12 M22 46 v12 M34 46 v12 M42 46 v12' stroke='#5a4a3a' stroke-width='3'/></svg>";
  if (id === "eau") return o + "<rect width='64' height='64' rx='10' fill='#dff0fa'/><rect x='8' y='34' width='48' height='18' rx='4' fill='#7a8a96'/><rect x='12' y='30' width='40' height='8' fill='#4aa8e0'/><path d='M32 6 q-10 14 0 20 q10 -6 0 -20' fill='#4aa8e0'/></svg>";
  return o + "<rect width='64' height='64' rx='10' fill='#d8c8a0'/><path d='M8 52 L16 20 M16 52 L22 24 M24 52 L28 18 M32 52 L38 22 M40 52 L44 18 M48 52 L54 24 M56 52 L58 30' stroke='#e2b23a' stroke-width='4' stroke-linecap='round'/></svg>";
}

// ---------- les soins ----------
function fm_fiche(d, id) {
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  if (nouveau) fm_sauf(() => ajouterAuJournal("Nouvelle fiche : " + PAR_FICHE[id].nom.toLowerCase() + " (carnet, onglet Ferme)."));
  return nouveau;
}
function fm_ouvrir(message) {
  const d = fm_donnees(); if (!d) return;
  const n = fm_nbFaits(d), tout = fm_toutFait(d);
  let h = "";
  if (message) h += "<p class='fm_p fm_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='fm_dom'><b>Dominique</b>, qui s'occupe de la ferme : « " + (tout ? "Bravo, les animaux sont bien soignés pour aujourd'hui ! Reviens demain." : "Une fois par jour, les animaux comptent sur nous : nourriture, eau propre et un coin bien propre.") + " »</div>";
  h += "<p class='fm_p'>Soins d'aujourd'hui : <b>" + n + " sur " + TACHES.length + "</b> · Jours de soins complets : <b>" + d.total + "</b> sur " + JOURS_TROPHEE + " pour le trophée</p><div class='fm_bar' aria-hidden='true'><i style='width:" + Math.round(100 * n / TACHES.length) + "%'></i></div>";
  TACHES.forEach((k, i) => {
    const fait = !!d.fait[k];
    h += "<div class='fm_l'>" + fm_svg(k, 48) + "<div><b>" + esc(T[k].nom) + "</b><div class='fm_s'>" + (fait ? "C'est fait pour aujourd'hui !" : "À faire aujourd'hui") + "</div></div>" +
      "<button type='button' class='fm_b " + (fait ? "" : "fm_v") + "' data-t='" + k + "'" + (fait ? " disabled" : "") + ">" + (fait ? "✓ Fait" : (i + 1) + " · Commencer") + "</button></div>";
  });
  h += "<p class='fm_p fm_s'>" + esc(SECURITE) + "</p>";
  const voix = "La ferme. " + (message || "") + " Dominique, qui s'occupe de la ferme, explique : une fois par jour, les animaux comptent sur nous, pour la nourriture, l'eau propre et un coin bien propre. Soins d'aujourd'hui : " + n + " sur " + TACHES.length + ". " + SECURITE;
  const touches = {};
  TACHES.forEach((k, i) => { touches[String(i + 1)] = () => { if (!d.fait[k]) fm_question(k); }; });
  fm_fenetre("La ferme", h, [{ t: "Voir les fiches", cl: "fm_g", f: () => { fm_fermer(); fm_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "ferme"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix, b => {
    b.querySelectorAll("[data-t]").forEach(bt => bt.addEventListener("click", () => fm_question(bt.dataset.t)));
  }, touches);
}
function fm_melanger(a) { const r = a.map((x, i) => ({ x, i })); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function fm_question(k, essai) {
  const d = fm_donnees(), q = T[k]; if (!d || !q) return;
  const ordre = fm_melanger(q.choix);
  let h = "<div class='fm_dom'>" + esc(q.intro) + "</div>";
  if (essai) h += "<p class='fm_p fm_s'>Pas de souci : on réessaie.</p>";
  h += "<p class='fm_p'><b>" + esc(q.question) + "</b></p><div class='fm_ch'>" +
    ordre.map((o, i) => "<button type='button' class='fm_b' data-c='" + i + "'>" + (i + 1) + " · " + esc(o.x.t) + "</button>").join("") + "</div>";
  const voix = q.intro + " " + q.question + " " + ordre.map((o, i) => (i + 1) + ", " + o.x.t).join(". ");
  const touches = {};
  ordre.forEach((o, i) => { touches[String(i + 1)] = () => fm_repondre(k, o.x); });
  fm_fenetre(q.nom, h, [{ t: "Retour", cl: "fm_g", f: () => fm_ouvrir() }], voix, b => {
    b.querySelectorAll("[data-c]").forEach(bt => bt.addEventListener("click", () => fm_repondre(k, ordre[+bt.dataset.c].x)));
  }, touches);
}
function fm_repondre(k, c) {
  const d = fm_donnees(); if (!d) return;
  if (!c.ok) {
    d.erreurs++; fm_sauf(() => sauver());
    fm_fenetre("Pas tout à fait", "<p class='fm_p fm_mal' role='status'>Ce n'est pas le bon choix, mais ce n'est pas grave : rien n'est cassé.</p><div class='fm_dom'><b>Dominique</b> t'explique : « " + esc(c.e) + " »</div>",
      [{ t: "Réessayer", cl: "fm_v", f: () => fm_question(k, true) }], "Pas tout à fait. Dominique t'explique : " + c.e + " On réessaie.", null, { "1": () => fm_question(k, true) });
    return;
  }
  d.fait[k] = true; d.jour = fm_jour();
  const nouvelle = fm_fiche(d, T[k].fiche);
  fm_contents(k === "poules" || k === "lapins" || k === "chevre" ? k : "tous", 6);
  fm_sauf(() => sonEffet("soin")); fm_dessiner();
  let fin = "";
  if (fm_toutFait(d) && d.fini !== d.jour) {
    d.fini = d.jour; d.total++; fm_donner(PIECES); fm_contents("tous", 10);
    fm_sauf(() => ajouterAuJournal("Soins complets à la ferme (" + d.total + " jour" + (d.total > 1 ? "s" : "") + ") : +" + PIECES + " pièces."));
    fin = " Tous les soins du jour sont faits : +" + PIECES + " pièces !" + fm_trophee();
    if (d.total >= JOURS_TROPHEE && !d.bravo) { d.bravo = 1; fin += " Bravo, tu prends bien soin des animaux !"; }
  }
  fm_sauf(() => sauver());
  const suite = fm_toutFait(d) ? "Retour à la ferme" : "Soin suivant";
  fm_fenetre("Bravo !", "<p class='fm_p fm_ok' role='status'>Les animaux sont contents !" + esc(fin) + "</p><div class='fm_dom'><b>Dominique</b> t'explique : « " + esc(c.e) + " »</div><p class='fm_p fm_s'>" + (nouvelle ? "Nouvelle fiche dans le carnet (onglet Ferme). " : "") + "Après les animaux, on se lave les mains.</p>",
    [{ t: suite, cl: "fm_v", f: () => fm_ouvrir() }], "Bravo ! Les animaux sont contents." + fin + " Dominique t'explique : " + c.e + " Après les animaux, on se lave les mains.", null, { "1": () => fm_ouvrir() });
}
function ouvrirFerme() { if (FE.pret && fm_partie()) fm_ouvrir(); }

// ---------- l'invite « Appuie sur E » et le temps qui passe ----------
function fermeProche(p) {
  if (!FE.pret || !p || !fm_partie() || !FE.pos) return null;
  if (Math.hypot(p.x - FE.pos.x, p.z - FE.pos.z) < 5.6) { const d = fm_donnees(); return { texte: d && fm_toutFait(d) ? "Appuie sur E pour voir la ferme (soins faits aujourd'hui)" : "Appuie sur E pour prendre soin des animaux de la ferme", faire: () => fm_ouvrir() }; }
  return null;
}
const FM_V = new THREE.Vector3();
function majFerme(dt, t, jp) {
  if (!FE.pret || !jp) return;
  const p = fm_partie();
  if (FE.laPartie !== p) { FE.laPartie = p; FE.sig = ""; fm_dessiner(); }   // partie chargée APRÈS la construction du monde
  FE.dernier += dt;
  if (FE.dernier >= 0.5) {
    FE.dernier = 0;
    FE.visible = Math.hypot(jp.x - FE.pos.x, jp.z - FE.pos.z) < 95;
    FE.groupe.visible = FE.visible;
    if (FE.visible) {
      fm_dessiner();
      if (typeof camera !== "undefined" && FE.etiq) { FE.etiq.getWorldPosition(FM_V); const dd = camera.position.distanceTo(FM_V); FE.etiq.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1; FE.etiq.visible = dd < 55; }
    }
  }
  if (FE.visible && Math.hypot(jp.x - FE.pos.x, jp.z - FE.pos.z) < 60) fm_animer(Math.min(dt, 0.1), t || 0);
}
function construireFerme(scene, monde) {
  FE.scene = scene; FE.monde = monde;
  if (FE.groupe && FE.groupe.parent) FE.groupe.parent.remove(FE.groupe);
  FE.groupe = new THREE.Group(); scene.add(FE.groupe);
  FE.pos = fm_place(monde);
  fm_construire();
  FE.pret = true; FE.laPartie = null; FE.sig = "";
}

// ---------- l'onglet « Ferme » du carnet ----------
function fermeHtml() {
  const d = fm_donnees();
  let h = "<div id='fm_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🐔 Ferme</h3><button type='button' class='k_btn' onclick='fermeEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La ferme apparaît quand une partie est lancée.</p></div>";
  h += "<p>Près du village du pré, un enclos avec des poules, des lapins et une chèvre. Une fois par jour de jeu, on leur donne la bonne nourriture, de l'eau propre et de la paille fraîche. " + esc(SECURITE) + "</p>";
  h += "<p><b>Jours de soins complets : " + d.total + "</b> sur " + JOURS_TROPHEE + (fermeComplete(fm_partie()) ? " · 🏆 Trophée « Soins de la ferme »" : "") + "</p>";
  FICHES.forEach(x => {
    h += !d.vues[x.id] ?
      "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:56px;text-align:center'>❔</span><span><b>Une fiche à découvrir</b><br>Indice : fais bien ce soin à la ferme (" + esc(x.ou) + ").</span></div>" :
      "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'>" + fm_svg(x.id, 56) + "<div><b style='font-size:1.1em'>" + esc(x.nom) + "</b><br>" + esc(x.texte) + "<br><b>Le savais-tu ?</b> " + esc(x.fait) + "</div></div>";
  });
  h += "<p><button type='button' class='k_btn' onclick='fermeOuvrirDepuisCarnet()'>Aller à la ferme</button></p></div>";
  return h;
}
function fermeEcouter() { fm_sauf(() => { const el = document.getElementById("fm_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ferme" }); }); }
function fermeOuvrirDepuisCarnet() {
  fm_sauf(() => fermerCarnet());
  setTimeout(() => { if (fm_enJeu()) ouvrirFerme(); }, 0);
}
function fermeEssais() {
  const d = fm_donnees();
  return { pret: FE.pret, pos: FE.pos, obstacles: FE.obs.length, donnees: d, fenetre: FE.fenetre, nbAnimaux: FE.animaux.length, contents: FE.animaux.map(a => a.content > 0), coeurs: FE.animaux.map(a => a.coeur.visible),
    paille: FE.paillePropre ? FE.paillePropre.visible : null, eau: FE.eauPropre ? FE.eauPropre.visible : null, remplissage: FE.remplissage ? FE.remplissage.visible : null, visible: FE.visible,
    ouvrir: ouvrirFerme, question: (k) => fm_question(k), animaux: FE.animaux };
}

window.construireFerme = construireFerme; window.majFerme = majFerme; window.fermeProche = fermeProche; window.ouvrirFerme = ouvrirFerme;
window.fermeHtml = fermeHtml; window.fermeEcouter = fermeEcouter; window.fermeOuvrirDepuisCarnet = fermeOuvrirDepuisCarnet;
window.fermeComplete = fermeComplete; window.fermeEssais = fermeEssais; window.fermeRetirerObstacles = fm_retirerObstacles;
})();
