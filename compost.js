// compost.js : LE COMPOST ET LE TRI (A-FAIRE section 30, Codeur 113).
// Près du potager, un bac à compost en bois. On y met les épluchures des récoltes du potager, des feuilles mortes ramassées en automne
// (et, une fois par jour, du marc de café et des coquilles d'œufs écrasées). Si on essaie d'y mettre de la viande, du poisson, du plastique
// ou du métal, le jeu explique gentiment pourquoi. Au fil des jours de jeu le compost se fait : on voit des vers de terre, des cloportes et de
// petits champignons (fiches vraies), puis on prend du terreau. Une poignée de terreau dans un carré du potager ou un pot de la pépinière
// les fait pousser un peu plus vite (une fois par semis). Au village du pré, une poubelle de tri à 3 bacs (papier et carton, emballages,
// verre) : on y trie les déchets ramassés dans la nature (gardiens.js, village du port) ou on s'entraîne ; une erreur ne coûte rien.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, potager.js, pepiniere.js, gardiens.js, villages.js)
//   construireCompost(scene, monde)   une fois, après construirePotager
//   majCompost(dt, t, joueurPos)      chaque image (léger : décisions 2 fois par seconde)
//   compostProche(p)                  null ou { texte, faire } pour l'invite « Appuie sur E »
//   ouvrirCompost() / ouvrirTri()     les deux fenêtres
//   compostHtml() / compostEcouter()  l'onglet « Compost et tri » du carnet
//   compostEpluchures(n)              le potager donne des épluchures à chaque récolte (renvoie le nombre vraiment ajouté)
//   compostDechet(forme)              un déchet ramassé dans la nature (formes 0 bouteille, 1 papier, 2 canette, 3 boîte en carton)
//   compostTerreau() / compostUtiliserTerreau()   le stock de terreau (potager.js, pepiniere.js)
//   compostComplet(partie)            trophée : un terreau fait et 10 déchets bien triés
//   compostRetirerObstacles(), compostEssais()
// DONNÉES : partie.compost = { sac: { epl, feu } (ce que le joueur porte), bac: { epl, feu, debut } (jour de jeu du 1er ajout, -1 si vide),
//   terreau, nbTerreau, restes (jour), tas: { i: jour }, dechets: { bouteille, papier, canette, carton }, bons, essais, serie (entraînements finis),
//   vues: { id: 1 }, refus: { id: 1 }, bravo: 1 }. Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
// Temps : un « jour de jeu » = 720 s de temps de jeu (partie.secondes) ; la saison vient de saisonActuelle().
"use strict";

(function () {
const JOUR = 720, CAP_BAC = 8, CAP_SAC = 8, JOURS_COMPOST = 3, STOCK_TERREAU = 12;
const PIECES_TERREAU1 = 20, PIECES_TERREAU = 5, PIECES_TRI = 3, PIECES_SERIE = 15;
const NB_SERIE = 5;
const VOISINS = 1.25;
const SECURITE_TRI = "Dans la nature, on ne ramasse jamais un déchet pointu, cassé ou du verre brisé : on le montre à un adulte. Les règles du tri changent un peu selon les communes : regarde les consignes de la tienne.";
const SECURITE_CO = "Au compost, on met seulement des restes de plantes et du papier non gras. Après avoir touché le compost ou le terreau, on se lave les mains.";

// ---------- le contenu vrai ----------
const BACS = {
  papier: { nom: "Papier et carton", coul: "#3a6ac0", sym: "▤", court: "papier / carton" },
  emballages: { nom: "Emballages", coul: "#d9a81c", sym: "▲", court: "emballages" },
  verre: { nom: "Verre", coul: "#3a9a4a", sym: "●", court: "verre" },
};
const ORDRE_BACS = ["papier", "emballages", "verre"];
// les déchets de la nature (gardiens.js : forme 0 à 3)
const FORMES = { 0: "bouteille", 1: "papier", 2: "canette", 3: "carton" };
const OBJETS = {
  bouteille: { nom: "une bouteille en plastique", bac: "emballages", pourquoi: "Les bouteilles en plastique vont avec les emballages. On les vide, on les écrase pour gagner de la place, et on les trie : elles peuvent devenir d'autres objets en plastique." },
  papier: { nom: "une feuille de papier", bac: "papier", pourquoi: "Le papier propre se recycle : il est trié, mis en pâte avec de l'eau, puis devient du papier neuf. Un papier très gras ou très sale, lui, ne se recycle pas." },
  canette: { nom: "une canette en métal", bac: "emballages", pourquoi: "Le métal des canettes se recycle bien, plusieurs fois de suite : une vieille canette peut redevenir une canette." },
  carton: { nom: "une boîte en carton", bac: "papier", pourquoi: "Le carton va avec le papier. On le plie ou on l'aplatit pour qu'il prenne moins de place." },
};
const ENTRAINEMENT = [
  { id: "journal", nom: "un vieux journal", bac: "papier", pourquoi: "Le papier se recycle : il devient de la pâte à papier, puis du papier neuf." },
  { id: "cereales", nom: "une boîte de céréales en carton", bac: "papier", pourquoi: "Le carton va avec le papier. On aplatit la boîte pour gagner de la place." },
  { id: "oeufs", nom: "une boîte à œufs en carton", bac: "papier", pourquoi: "Le carton propre se recycle avec le papier." },
  { id: "conserve", nom: "une boîte de conserve vide", bac: "emballages", pourquoi: "Le métal va avec les emballages : il se recycle bien. On la vide, on n'a pas besoin de la laver à grande eau." },
  { id: "eau", nom: "une bouteille d'eau en plastique", bac: "emballages", pourquoi: "Les bouteilles en plastique vont avec les emballages. Le bouchon se laisse sur la bouteille." },
  { id: "brique", nom: "une brique de jus de fruits", bac: "emballages", pourquoi: "Dans la plupart des communes, les briques vont avec les emballages. Si tu as un doute, regarde les consignes de ta commune." },
  { id: "bouteilleverre", nom: "une bouteille en verre", bac: "verre", pourquoi: "Le verre se recycle encore et encore : une bouteille peut redevenir une bouteille. On la met sans son bouchon." },
  { id: "confiture", nom: "un pot de confiture en verre", bac: "verre", pourquoi: "Le pot en verre va avec le verre ; son couvercle en métal va, lui, avec les emballages." },
  { id: "bocal", nom: "un bocal en verre", bac: "verre", pourquoi: "Le verre des bocaux et des bouteilles se recycle sans perdre sa qualité." },
  { id: "enveloppe", nom: "une enveloppe en papier", bac: "papier", pourquoi: "Le papier se trie avec les papiers et les cartons." },
  { id: "flacon", nom: "un flacon de savon vide en plastique", bac: "emballages", pourquoi: "Les flacons en plastique vont avec les emballages, une fois vidés." },
  { id: "prospectus", nom: "un prospectus", bac: "papier", pourquoi: "Les journaux et les prospectus vont avec le papier." },
];
// ce qu'on essaie de mettre dans le compost (interdit) : le jeu explique gentiment
const INTERDITS = [
  { id: "viande", nom: "un reste de poulet", texte: "Pas de viande au compost. Elle sent fort, elle attire les rats et les mouches, et elle pourrit mal. Mets-la à la poubelle des déchets." },
  { id: "poisson", nom: "des arêtes de poisson", texte: "Pas de poisson non plus : comme la viande, il sent mauvais et attire les animaux qu'on ne veut pas dans un compost de jardin." },
  { id: "plastique", nom: "un sachet en plastique", texte: "Le plastique ne se transforme pas en terreau. Les vers et les champignons ne savent pas le manger : il resterait des morceaux dans la terre. Il va dans le tri des emballages." },
  { id: "metal", nom: "une canette en métal", texte: "Le métal ne pourrit pas. Une canette ne peut pas devenir du terreau, mais elle se recycle : va la trier à la poubelle de tri." },
];
const ACCEPTES = "Dans le compost : des épluchures de légumes et de fruits, des feuilles mortes, du marc de café, des coquilles d'œufs écrasées, un peu de papier non gras.";
const HABITANTS = [
  { id: "ver", nom: "Ver de terre", ou: "dans le compost, quand il est bien humide", dej: 1,
    texte: "Il avale des feuilles mortes et de la terre, et il rend un terreau très fin, plein de bonnes choses pour les plantes. Il n'a ni yeux, ni pattes.",
    fait: "Un ver de terre respire par la peau, qui doit rester humide. Au soleil, il sèche : il se cache donc sous les feuilles et la terre." },
  { id: "cloporte", nom: "Cloporte", ou: "sous les feuilles, dans les coins sombres et humides", dej: 1,
    texte: "Il grignote les feuilles mortes et le bois qui pourrit. Il aide à les défaire en tout petits morceaux. Il se cache de la lumière.",
    fait: "Le cloporte n'est pas un insecte : c'est un petit crustacé, un lointain cousin des crevettes et des crabes. Il respire avec des sortes de petites branchies, et il lui faut de l'humidité." },
  { id: "champignon", nom: "Petits champignons", ou: "sur le compost, après quelques jours", dej: 2,
    texte: "De très fins fils blancs, cachés dans le compost, défont les feuilles et le bois : ce sont des champignons. Parfois, un petit chapeau pousse au-dessus.",
    fait: "Les champignons ne sont ni des plantes ni des animaux. On ne goûte jamais un champignon trouvé dehors : certains rendent très malade." },
];
const PAR_HAB = {}; HABITANTS.forEach(h => { PAR_HAB[h.id] = h; });
const FICHES_EXTRA = ["compost", "terreau", "tri"];

// ---------- petits outils ----------
function co_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function co_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function co_msg(t, ms) { co_sauf(() => messageTemporaire(t, ms || 3500)); }
function co_saison() { return co_sauf(() => saisonActuelle()) || "printemps"; }
function co_jour() { const p = co_partie(); return Math.floor((p && p.secondes ? p.secondes : 0) / JOUR); }
function co_enJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function co_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function co_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
function maj1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }

function co_donnees() {
  const p = co_partie(); if (!p) return null;
  let d = p.compost;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.compost = {};
  for (const k of ["sac", "bac", "tas", "dechets", "vues", "refus"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  d.sac.epl = entier(d.sac.epl, 0, CAP_SAC); d.sac.feu = entier(d.sac.feu, 0, CAP_SAC);
  d.bac.epl = entier(d.bac.epl, 0, CAP_BAC); d.bac.feu = entier(d.bac.feu, 0, CAP_BAC);
  if (d.bac.epl + d.bac.feu > CAP_BAC) d.bac.feu = Math.max(0, CAP_BAC - d.bac.epl);
  d.bac.debut = d.bac.epl + d.bac.feu > 0 && isFinite(d.bac.debut) ? Math.floor(d.bac.debut) : (d.bac.epl + d.bac.feu > 0 ? co_jour() : -1);
  for (const k of Object.keys(d.tas)) if (!isFinite(d.tas[k])) delete d.tas[k];
  for (const k of Object.keys(d.dechets)) if (!OBJETS[k] || !(d.dechets[k] > 0)) delete d.dechets[k]; else d.dechets[k] = entier(d.dechets[k], 0, 99);
  for (const k of Object.keys(d.vues)) if (!PAR_HAB[k] && FICHES_EXTRA.indexOf(k) < 0) delete d.vues[k]; else d.vues[k] = 1;
  for (const k of Object.keys(d.refus)) if (!INTERDITS.some(x => x.id === k)) delete d.refus[k]; else d.refus[k] = 1;
  d.terreau = entier(d.terreau, 0, STOCK_TERREAU); d.nbTerreau = entier(d.nbTerreau, 0, 9999);
  d.restes = isFinite(d.restes) ? Math.floor(d.restes) : -1;
  d.bons = entier(d.bons, 0, 99999); d.essais = entier(d.essais, 0, 99999); d.serie = entier(d.serie, 0, 99999);
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function co_total(d) { return d.bac.epl + d.bac.feu; }
function co_age(d) { return co_total(d) ? Math.max(0, co_jour() - d.bac.debut) : 0; }
function co_melange(d) { return d.bac.epl >= 1 && d.bac.feu >= 1 && co_total(d) >= 4; }
function co_pret(d) { return co_melange(d) && co_age(d) >= JOURS_COMPOST; }
// ce qu'on voit dans le bac (selon l'âge)
function co_visibles(d) { const a = co_age(d), t = co_total(d); return { ver: t > 0 && a >= 1, cloporte: t > 0 && a >= 1, champignon: t > 0 && a >= 2 }; }
function compostTerreau() { const d = co_donnees(); return d ? d.terreau : 0; }
function compostUtiliserTerreau() {
  const d = co_donnees(); if (!d || d.terreau <= 0) return false;
  d.terreau--; co_sauf(() => sauver()); return true;
}
function compostComplet(p) { try { const d = p && p.compost; return !!d && d.nbTerreau >= 1 && d.bons >= 10; } catch (e) { return false; } }

function co_fiche(d, id) {
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  if (nouveau) {
    const nom = PAR_HAB[id] ? PAR_HAB[id].nom.toLowerCase() : id === "compost" ? "le compost" : id === "terreau" ? "le terreau" : "le tri";
    co_sauf(() => ajouterAuJournal("Nouvelle fiche : " + nom + " (carnet, onglet Compost et tri)."));
  }
  return nouveau;
}
function co_donner(n) { const p = co_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; co_sauf(() => majEquipe()); co_sauf(() => sonEffet("piece")); } }
function co_trophee() {
  let tro = ""; const p = co_partie();
  co_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}

// ---------- ce que d'autres fichiers appellent ----------
function compostEpluchures(n) {
  const d = co_donnees(); if (!d) return 0;
  const avant = d.sac.epl; d.sac.epl = Math.min(CAP_SAC, avant + Math.max(0, Math.floor(n) || 0));
  return d.sac.epl - avant;
}
function compostDechet(forme) {
  const d = co_donnees(); if (!d) return;
  const k = FORMES[forme]; if (!k) return;
  d.dechets[k] = Math.min(99, (d.dechets[k] || 0) + 1);
}
function co_nbDechets(d) { return Object.keys(d.dechets).reduce((n, k) => n + d.dechets[k], 0); }

// ---------- matériaux et géométries partagés ----------
const MA = {}, GE = {};
function co_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function co_geo(k, f) { return GE[k] || (GE[k] = f()); }
function co_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function co_boite(w, h, d, c, x, y, z) { return co_mesh(co_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), co_mat(c), x, y, z); }
function co_cyl(rh, rb, h, c, x, y, z, seg) { return co_mesh(co_geo("c" + rh + "," + rb + "," + h + "," + (seg || 6), () => new THREE.CylinderGeometry(rh, rb, h, seg || 6)), co_mat(c), x, y, z); }
function co_sphere(r, c, x, y, z, sx, sy, sz) { const o = co_mesh(co_geo("s" + r, () => new THREE.SphereGeometry(r, 7, 5)), co_mat(c), x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220;


// Codeur 118 : les étiquettes sont transparentes quand la caméra en est tout près (elles cachaient les plantes et les pots).
const CO_ETIQ = [], CO_V = new THREE.Vector3();
function co_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of CO_ETIQ) {
    if (!s.parent) continue;
    s.getWorldPosition(CO_V);
    const d = camera.position.distanceTo(CO_V);
    s.material.opacity = d < 3.5 ? 0.25 : d < 6.5 ? 0.25 + 0.75 * (d - 3.5) / 3 : 1;
    s.visible = d < 55;   // Codeur 132 : une étiquette à plus de 55 m est illisible, un dessin de moins
  }
}

function co_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,240,205,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#7a5a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.2, 0.44, 1);
  CO_ETIQ.push(spr);
  return spr;
}

const CO = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 0, sig: "", posBac: null, posTri: null, obs: [], remplissage: null, vivants: null, tas: [], tasPos: [], fenetre: false };
function co_libre(x, z, r) {
  const m = CO.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = co_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(co_sol(x + dx, z + dz) - h0) > 0.45) return false;
  return true;
}
function co_placeBac() {
  let c = null; co_sauf(() => { c = potagerEssais().pos; });
  if (!c) c = { x: -26, z: -12 };
  for (let r = 5.0; r <= 12; r += 1.0) for (let k = 0; k < 16; k++) {
    const a = (k * 22.5 + 40) * Math.PI / 180, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
    if (co_libre(x, z, 2.3)) return { x, z };
  }
  return { x: c.x + 6, z: c.z + 6 };
}
function co_placeTri(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  for (let r = 16; r <= 30; r += 1.5) for (let k = 0; k < 16; k++) {   // au bord du village, pas au milieu des habitants
    const a = (k / 16) * 6.283 + 2.4, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
    if (co_libre(x, z, 2.6)) return { x, z };
  }
  return { x: vil.x + 10, z: vil.z + 10 };
}

function co_construireDecor() {
  const fus = (o) => { try { if (typeof fusionnerPetits === "function") fusionnerPetits(o); } catch (e) { /* tant pis */ } };
  // le bac à compost : trois murs de planches, devant ouvert à demi
  const b = CO.posBac, g = new THREE.Group(), y0 = co_sol(b.x, b.z);
  g.position.set(b.x, y0, b.z);
  const fixe = new THREE.Group();
  const W = 1.5, D = 1.1, H = 0.95;
  for (let i = 0; i < 4; i++) {
    const y = 0.12 + i * 0.24, c = i % 2 ? BOIS : BOIS2;
    fixe.add(co_boite(W, 0.2, 0.06, c, 0, y, -D / 2));
    fixe.add(co_boite(0.06, 0.2, D, c, -W / 2, y, 0));
    fixe.add(co_boite(0.06, 0.2, D, c, W / 2, y, 0));
    if (i < 2) fixe.add(co_boite(W, 0.2, 0.06, c, 0, y, D / 2));
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) fixe.add(co_boite(0.1, H, 0.1, BOIS2, sx * W / 2, H / 2, sz * D / 2));
  fus(fixe); g.add(fixe);
  const et = co_etiquette("Compost"); et.position.set(0, 1.6, 0); g.add(et);
  // le tas qui change (une seule forme, redimensionnée) et les petits habitants
  const rem = co_mesh(co_geo("remp", () => new THREE.BoxGeometry(W - 0.14, 1, D - 0.14)), co_mat(0x7a6a3a), 0, 0.1, 0);
  rem.visible = false; g.add(rem); CO.remplissage = rem;
  const viv = new THREE.Group(); g.add(viv); CO.vivants = viv;
  // les tas de feuilles mortes (visibles en automne, un par groupe de 3 petites formes)
  CO.tas = []; CO.tasPos = [];
  const spots = [[-2.7, 0.3], [2.7, -0.2], [0.4, -2.5]];   // sur les côtés et derrière : le devant du bac reste libre
  spots.forEach((s, i) => {
    const tg = new THREE.Group(), sy = co_sol(b.x + s[0], b.z + s[1]) - y0;
    tg.position.set(s[0], sy, s[1]);
    tg.add(co_sphere(0.5, 0xc8742a, 0, 0.02, 0, 1, 0.38, 1)); tg.add(co_sphere(0.3, 0xa8561e, 0.3, 0.02, 0.2, 1, 0.45, 1)); tg.add(co_sphere(0.28, 0xd4a030, -0.28, 0.02, -0.12, 1, 0.45, 1));
    fus(tg); tg.visible = false; g.add(tg); CO.tas.push(tg); CO.tasPos.push({ x: b.x + s[0], z: b.z + s[1] });
  });
  CO.groupe.add(g);
  // la poubelle de tri : trois bacs de couleur sur le côté du village
  const t = CO.posTri, y1 = co_sol(t.x, t.z), g2 = new THREE.Group();
  g2.position.set(t.x, y1, t.z);
  const coul = [0x3a6ac0, 0xd9a81c, 0x3a9a4a], f2 = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.95, c = coul[i];
    f2.add(co_boite(0.8, 0.95, 0.65, c, x, 0.5, 0)); f2.add(co_boite(0.88, 0.1, 0.72, 0x3a3a40, x, 1.0, 0));
    f2.add(co_boite(0.5, 0.06, 0.02, 0xf4f4ee, x, 0.8, 0.34));   // petite plaque blanche
    if (i === 0) f2.add(co_boite(0.3, 0.05, 0.02, c, x, 0.8, 0.355));
    else if (i === 1) { f2.add(co_boite(0.05, 0.3, 0.02, c, x, 0.8, 0.355)); }
    else { const r = co_cyl(0.08, 0.08, 0.02, c, x, 0.8, 0.355, 8); r.rotation.x = Math.PI / 2; f2.add(r); }
    f2.add(co_boite(0.34, 0.04, 0.2, 0x1a1a1a, x, 1.06, 0));   // fente
  }
  f2.add(co_boite(3.0, 0.08, 0.1, BOIS2, 0, 1.6, -0.35)); f2.add(co_boite(0.1, 1.5, 0.1, BOIS2, -1.4, 0.8, -0.35)); f2.add(co_boite(0.1, 1.5, 0.1, BOIS2, 1.4, 0.8, -0.35));
  fus(f2); g2.add(f2);
  const et2 = co_etiquette("Poubelle de tri"); et2.position.set(0, 2.2, -0.35); g2.add(et2);
  CO.groupe.add(g2);
  // obstacles (références gardées pour pouvoir les retirer)
  CO.obs = [];
  const L = CO.monde.obstacles;
  co_sauf(() => { const n = L.length; CO.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 0.95 }]); CO.obs.push(L[n]); });
  co_sauf(() => { const n = L.length; CO.monde.ajouterObstacles([{ x: t.x, z: t.z, r: 1.5 }]); CO.obs.push(L[n]); });
  co_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function co_retirerObstacles() {
  if (!CO.monde) return;
  CO.obs.forEach(o => { const L = CO.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  CO.obs = [];
  co_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- dessin du bac et des tas (seulement quand l'état change) ----------
function co_vider(g) { while (g.children.length) g.remove(g.children[0]); }
function co_dessiner() {
  const d = co_donnees(); if (!d || !CO.remplissage) return;
  const jour = co_jour(), aut = co_saison() === "automne";
  const t = co_total(d), a = co_age(d), pret = co_pret(d);
  const sig = [d.bac.epl, d.bac.feu, a, pret ? 1 : 0, aut ? 1 : 0, [0, 1, 2].map(i => d.tas[i] === jour ? 1 : 0).join("")].join("/");
  if (sig === CO.sig) return;
  CO.sig = sig;
  CO.remplissage.visible = t > 0;
  if (t > 0) {
    const h = 0.12 + 0.62 * Math.min(1, t / CAP_BAC);
    CO.remplissage.scale.y = h; CO.remplissage.position.y = 0.06 + h / 2;
    CO.remplissage.material = co_mat(pret ? 0x3a2616 : a >= 2 ? 0x55401f : d.bac.feu >= d.bac.epl ? 0x8a6a30 : 0x6e7a34);
  }
  co_vider(CO.vivants);
  const vis = co_visibles(d), top = t > 0 ? 0.12 + 0.62 * Math.min(1, t / CAP_BAC) + 0.07 : 0;
  if (t > 0 && vis.ver) for (let i = 0; i < 3; i++) { const v = co_cyl(0.022, 0.022, 0.26, 0xd88a8a, -0.35 + i * 0.32, top, -0.1 + (i % 2) * 0.28, 5); v.rotation.z = 1.45; v.rotation.y = i * 1.1; CO.vivants.add(v); }
  if (t > 0 && vis.cloporte) for (let i = 0; i < 4; i++) CO.vivants.add(co_sphere(0.05, 0x6a6a72, -0.5 + i * 0.3, top - 0.01, 0.3 - (i % 2) * 0.5, 1.0, 0.55, 1.6));
  if (t > 0 && vis.champignon) for (let i = 0; i < 2; i++) { const x = 0.45 - i * 0.7, z = 0.15 + i * 0.12; CO.vivants.add(co_cyl(0.012, 0.014, 0.1, 0xefe8d8, x, top + 0.04, z, 5)); CO.vivants.add(co_sphere(0.045, 0xd8c8a8, x, top + 0.09, z, 1, 0.55, 1)); }
  try { if (typeof fusionnerPetits === "function") fusionnerPetits(CO.vivants); } catch (e) { /* tant pis */ }   // Codeur 132
  CO.tas.forEach((g, i) => { g.visible = aut && d.tas[i] !== jour; });
}

// ---------- fenêtres ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function co_css() {
  if (document.getElementById("co_css")) return;
  const s = document.createElement("style"); s.id = "co_css";
  s.textContent =
    "#co_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,6,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#co_boite{background:#f4efdc;color:#2f2a14;border-radius:16px;border:6px solid #7a6a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#co_boite h2{margin:0 0 8px;text-align:center}#co_boite h3{margin:14px 0 6px}.co_p{margin:6px 0;line-height:1.4}" +
    ".co_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8b47a;padding:8px 0}.co_l>div{flex:1;min-width:0}" +
    ".co_s{font-size:.85em;opacity:.8;margin-top:2px}.co_ok{color:#2a6a1a;font-weight:700}.co_no{opacity:.65}.co_mal{color:#8a4a10;font-weight:700}" +
    ".co_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".co_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".co_b.co_v{background:#4a8a3a;color:#fff}.co_b.co_g{background:#6d7a6b;color:#fff}.co_b.co_e{background:#3a7ab0;color:#fff}.co_b[disabled]{opacity:.45;cursor:default}.co_b:focus{outline:3px solid #2f5a8a}" +
    ".co_bar{height:12px;background:#e0d8b8;border-radius:8px;overflow:hidden;margin:4px 0 2px}.co_bar>i{display:block;height:100%;background:#8a6a30}" +
    ".co_act{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}" +
    ".co_bacs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0}.co_bacs .co_b{flex:1 1 150px;min-height:64px;color:#fff;font-size:1.05em;border:3px solid #2a2a2a}" +
    ".co_obj{text-align:center;font-size:1.25em;font-weight:700;margin:12px 0;padding:14px;background:#fff;border-radius:12px;border:2px dashed #9a8a5a}" +
    "@media (max-width:560px){#co_boite{padding:12px}.co_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function co_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; CO.fenetre = false;
  co_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function co_fenetre(titre, html, boutons, texteVoix, apres, touches) {
  co_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  co_sauf(() => { for (const k in touches_jeu()) touches_jeu()[k] = false; });
  CO.fenetre = true;
  fond = document.createElement("div"); fond.id = "co_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "co_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "co_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "co_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "co_b co_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "compost" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "co_b co_g"; fer.id = "co_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", co_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); co_fermer(); }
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

// ---------- le compost : actions ----------
function co_mettre(genre) {   // "epl" ou "feu" : du sac vers le bac
  const d = co_donnees(); if (!d) return;
  if (co_pret(d)) { co_ouvrir("Le terreau est prêt : prends-le d'abord, puis tu pourras remplir le bac à nouveau."); return; }
  if (d.sac[genre] <= 0) { co_ouvrir(genre === "epl" ? "Tu n'as pas d'épluchures. Chaque récolte du potager en donne." : "Tu n'as pas de feuilles mortes. En automne, il y en a des tas près du compost."); return; }
  if (co_total(d) >= CAP_BAC) { co_ouvrir("Le bac est plein. Attends que le compost soit fait."); return; }
  const place = CAP_BAC - co_total(d), n = Math.min(d.sac[genre], place);
  if (co_total(d) === 0) d.bac.debut = co_jour();
  d.sac[genre] -= n; d.bac[genre] += n;
  co_sauf(() => sonEffet("soin")); co_sauf(() => sauver()); co_dessiner();
  co_ouvrir(genre === "epl" ? "Tu mets " + pl(n, "épluchure", "épluchures") + " dans le bac. Les épluchures apportent de l'humidité." : "Tu mets " + pl(n, "poignée de feuilles mortes", "poignées de feuilles mortes") + " dans le bac. Les feuilles apportent de l'air et font un tas moins collant.");
}
function co_restes() {
  const d = co_donnees(); if (!d) return;
  if (co_pret(d)) { co_ouvrir("Le terreau est prêt : prends-le d'abord."); return; }
  if (d.restes >= co_jour()) { co_ouvrir("Tu as déjà ajouté tes restes de cuisine aujourd'hui. Reviens demain."); return; }
  if (co_total(d) >= CAP_BAC) { co_ouvrir("Le bac est plein. Attends que le compost soit fait."); return; }
  if (co_total(d) === 0) d.bac.debut = co_jour();
  d.restes = co_jour(); d.bac.epl++;
  co_sauf(() => sonEffet("soin")); co_sauf(() => sauver()); co_dessiner();
  co_ouvrir("Tu ajoutes du marc de café (avec son filtre en papier) et des coquilles d'œufs écrasées. Les coquilles s'écrasent pour pourrir plus vite.");
}
function co_essayer(id) {
  const d = co_donnees(), x = INTERDITS.find(i => i.id === id); if (!d || !x) return;
  d.refus[id] = 1; co_sauf(() => sauver());
  co_fenetre("On ne met pas ça !", "<p class='co_p co_mal' role='status'>Tu voulais mettre " + esc(x.nom) + " dans le compost.</p><p class='co_p'>" + esc(x.texte) + "</p><p class='co_p co_s'>Ce n'est pas grave : tu n'as rien cassé. On apprend. " + esc(ACCEPTES) + "</p>",
    [{ t: "Retour au compost", cl: "co_v", f: () => co_ouvrir() }], "On ne met pas ça au compost. " + x.texte + " " + ACCEPTES);
}
function co_choixInterdit() {
  let h = "<p class='co_p'>Que veux-tu essayer de mettre dans le bac ? (Tu verras si c'est une bonne idée.)</p>";
  INTERDITS.forEach(x => { h += "<div class='co_l'><div><b>" + esc(maj1(x.nom)) + "</b></div><button type='button' class='co_b' data-x='" + x.id + "'>Essayer</button></div>"; });
  co_fenetre("Essayer autre chose", h, [{ t: "Retour au compost", cl: "co_g", f: () => co_ouvrir() }], "Que veux-tu essayer de mettre dans le bac ? Un reste de poulet, des arêtes de poisson, un sachet en plastique ou une canette en métal.", b => {
    b.querySelectorAll("[data-x]").forEach(bt => bt.addEventListener("click", () => co_essayer(bt.dataset.x)));
  });
}
function co_prendre() {
  const d = co_donnees(); if (!d || !co_pret(d)) return;
  const n = Math.max(2, Math.ceil(co_total(d) / 2)), place = STOCK_TERREAU - d.terreau, gain = Math.min(n, place);
  if (gain <= 0) { co_ouvrir("Tu as déjà beaucoup de terreau : utilise-le dans ton potager ou tes pots."); return; }
  const premier = d.nbTerreau === 0;
  d.terreau += gain; d.nbTerreau++;
  d.bac.epl = 0; d.bac.feu = 0; d.bac.debut = -1;
  co_fiche(d, "terreau");
  co_donner(premier ? PIECES_TERREAU1 : PIECES_TERREAU);
  co_sauf(() => ajouterAuJournal(premier ? "Premier terreau fait avec le compost (+" + PIECES_TERREAU1 + " pièces)." : "Du terreau de plus, fait avec le compost."));
  co_sauf(() => sauver()); co_dessiner();
  co_ouvrir("Quel beau terreau ! Tu en prends " + pl(gain, "poignée", "poignées") + " (+" + (premier ? PIECES_TERREAU1 : PIECES_TERREAU) + " pièces)." + co_trophee());
}
function co_ramasserFeuilles(i) {
  const d = co_donnees(); if (!d) return;
  d.tas[i] = co_jour();
  const avant = d.sac.feu; d.sac.feu = Math.min(CAP_SAC, avant + 2);
  co_sauf(() => sonEffet("piece")); co_sauf(() => sauver()); co_dessiner();
  co_msg(d.sac.feu > avant ? "Feuilles ramassées (" + d.sac.feu + " / " + CAP_SAC + "). Va les mettre dans le compost." : "Tu portes déjà assez de feuilles mortes : mets-les dans le bac.", 4000);
}
function co_regarder(id) {
  const d = co_donnees(), h = PAR_HAB[id]; if (!d || !h) return;
  const nouveau = co_fiche(d, id); co_sauf(() => sonEffet("soin")); co_sauf(() => sauver());
  const html = "<div class='co_l'>" + co_svg(id, 72) + "<div><b>" + esc(h.nom) + "</b><div class='co_s'>On le trouve " + esc(h.ou) + ".</div></div></div><p class='co_p'>" + esc(h.texte) + "</p><p class='co_p co_s'>Le savais-tu ? " + esc(h.fait) + "</p>" +
    "<p class='co_p co_s'>On regarde sans toucher, et on laisse les petits habitants tranquilles." + (nouveau ? " Nouvelle fiche dans le carnet !" : "") + "</p>";
  co_fenetre(h.nom + " au compost", html, [{ t: "Retour au compost", cl: "co_v", f: () => co_ouvrir() }], h.nom + ". " + h.texte + " Le savais-tu ? " + h.fait);
}
function co_ouvrir(message) {
  const d = co_donnees(); if (!d) return;
  const t = co_total(d), a = co_age(d), pret = co_pret(d), vis = co_visibles(d), aut = co_saison() === "automne";
  let etatTxt;
  if (!t) etatTxt = "Le bac est vide. Mets-y des épluchures (humides) et des feuilles mortes (sèches) : il faut un peu des deux.";
  else if (pret) etatTxt = "Le compost est fait ! Il est brun foncé, il sent la forêt après la pluie. C'est du terreau.";
  else if (!co_melange(d)) etatTxt = d.bac.feu < 1 ? "Il manque des feuilles mortes : sans elles le tas devient collant et sent mauvais." : d.bac.epl < 1 ? "Il manque des épluchures : sans elles, il n'y a pas assez d'humidité." : "Il faut au moins 4 poignées en tout pour que le compost chauffe doucement et se fasse.";
  else etatTxt = "Le compost se fait : jour " + Math.min(a, JOURS_COMPOST) + " sur " + JOURS_COMPOST + ". En vrai, il faut plusieurs mois ; ici, on accélère.";
  let h = "";
  if (message) h += "<p class='co_p co_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='co_p'>" + esc(etatTxt) + "</p>";
  h += "<p class='co_p'>Dans le bac : <b>" + d.bac.epl + "</b> épluchures, <b>" + d.bac.feu + "</b> feuilles mortes (" + t + " / " + CAP_BAC + ")</p><div class='co_bar' aria-hidden='true'><i style='width:" + Math.round(100 * t / CAP_BAC) + "%'></i></div>";
  h += "<p class='co_p'>Dans mon sac : <b>" + d.sac.epl + "</b> épluchures, <b>" + d.sac.feu + "</b> feuilles mortes · Terreau : <b>" + d.terreau + "</b></p>";
  if (!aut && !d.sac.feu) h += "<p class='co_p co_s'>Les feuilles mortes se ramassent en automne, près du bac. Tu peux aussi attendre.</p>";
  const gens = HABITANTS.filter(x => vis[x.id === "ver" ? "ver" : x.id]);
  h += "<h3>Les petits habitants</h3>";
  if (gens.length) h += "<div class='co_act'>" + gens.map(x => "<button type='button' class='co_b' data-r='" + x.id + "'>Regarder : " + esc(x.nom.toLowerCase()) + "</button>").join("") + "</div>";
  else h += "<p class='co_p co_no'>Pas encore : quand le compost a un ou deux jours, des vers de terre et des cloportes arrivent tout seuls.</p>";
  h += "<h3>Ajouter</h3><div class='co_act'>" +
    "<button type='button' class='co_b co_v' data-a='epl'" + (d.sac.epl && !pret && t < CAP_BAC ? "" : " disabled") + ">Mettre des épluchures (" + d.sac.epl + ")</button>" +
    "<button type='button' class='co_b co_v' data-a='feu'" + (d.sac.feu && !pret && t < CAP_BAC ? "" : " disabled") + ">Mettre des feuilles mortes (" + d.sac.feu + ")</button>" +
    "<button type='button' class='co_b co_v' data-a='restes'" + (d.restes < co_jour() && !pret && t < CAP_BAC ? "" : " disabled") + ">Marc de café et coquilles d'œufs (1 par jour)</button>" +
    "<button type='button' class='co_b co_e' data-a='autre'>Essayer de mettre autre chose</button></div>";
  h += "<div class='co_act'><button type='button' class='co_b co_v' data-a='prendre'" + (pret ? "" : " disabled") + ">Prendre le terreau</button></div>";
  h += "<p class='co_p co_s'>" + esc(ACCEPTES) + " " + esc(SECURITE_CO) + "</p>";
  const voix = "Le compost. " + (message || "") + " " + etatTxt + " Dans le bac, " + d.bac.epl + " épluchures et " + d.bac.feu + " feuilles mortes. Dans ton sac, " + d.sac.epl + " épluchures et " + d.sac.feu + " feuilles. Terreau : " + d.terreau + ". " + ACCEPTES;
  co_fenetre("Le compost", h, [{ t: "Voir les fiches", cl: "co_g", f: () => { co_fermer(); co_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "compost"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix, b => {
    co_fiche(d, "compost");
    b.querySelectorAll("[data-a]").forEach(bt => bt.addEventListener("click", () => {
      const a = bt.dataset.a;
      if (a === "epl" || a === "feu") co_mettre(a); else if (a === "restes") co_restes(); else if (a === "autre") co_choixInterdit(); else co_prendre();
    }));
    b.querySelectorAll("[data-r]").forEach(bt => bt.addEventListener("click", () => co_regarder(bt.dataset.r)));
  });
}
function ouvrirCompost() { co_ouvrir(); }

// ---------- la poubelle de tri ----------
let TRI = null;   // { mode: "trouves" | "entrainement", reste: [...], i, bons }
function co_prochainTrouve(d) { for (const k of Object.keys(OBJETS)) if (d.dechets[k] > 0) return k; return null; }
function co_tri(message) {
  const d = co_donnees(); if (!d) return;
  TRI = null;
  const n = co_nbDechets(d);
  let h = "";
  if (message) h += "<p class='co_p co_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='co_p'>Dans le jeu, on trie : <b>papier et carton</b> (bac bleu), <b>emballages</b> (bac jaune), <b>verre</b> (bac vert) : les couleurs changent un peu selon les communes. Trier, c'est donner une nouvelle vie aux matières. " + esc(SECURITE_TRI) + "</p>";
  h += "<p class='co_p'>Déchets ramassés dans la nature : <b>" + n + "</b>" + (n ? " (" + Object.keys(d.dechets).map(k => d.dechets[k] + " " + esc(OBJETS[k].nom.replace(/^une? /, ""))).join(", ") + ")" : " <span class='co_no'>(ramasse des déchets avec les gardiens de la nature ou au village du port)</span>") + "</p>";
  h += "<p class='co_p'>Objets bien triés : <b>" + d.bons + "</b>" + (compostComplet(co_partie()) ? " · 🏆 Pro du compost et du tri" : "") + "</p>";
  h += "<div class='co_act'><button type='button' class='co_b co_v' data-a='trouves'" + (n ? "" : " disabled") + ">Trier mes déchets (" + n + ")</button><button type='button' class='co_b co_e' data-a='entrainer'>S'entraîner (" + NB_SERIE + " objets)</button></div>";
  const voix = "La poubelle de tri. " + (message || "") + " Il y a trois bacs : papier et carton, emballages, verre. " + SECURITE_TRI + " Tu as " + n + " déchets à trier.";
  co_fenetre("La poubelle de tri", h, [{ t: "Voir les fiches", cl: "co_g", f: () => { co_fermer(); co_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "compost"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix, b => {
    co_fiche(d, "tri");
    b.querySelectorAll("[data-a]").forEach(bt => bt.addEventListener("click", () => {
      if (bt.dataset.a === "trouves") { TRI = { mode: "trouves", i: 0, bons: 0 }; co_objet(); }
      else { const tous = ENTRAINEMENT.slice(), choix = []; let s = co_jour() * 7 + d.serie * 3 + d.essais; while (choix.length < NB_SERIE) { s = (s * 31 + 17) % 1000003; const o = tous.splice(s % tous.length, 1)[0]; choix.push(o); } TRI = { mode: "entrainement", reste: choix, i: 0, bons: 0 }; co_objet(); }
    }));
  });
}
function ouvrirTri() { co_tri(); }
function co_objetCourant(d) {
  if (!TRI) return null;
  if (TRI.mode === "trouves") { const k = co_prochainTrouve(d); return k ? Object.assign({ id: k, trouve: true }, OBJETS[k]) : null; }
  return TRI.reste[TRI.i] || null;
}
function co_objet(retour) {
  const d = co_donnees(); if (!d || !TRI) return;
  const o = co_objetCourant(d);
  if (!o) { co_finTri(); return; }
  let h = "";
  if (retour) h += "<p class='co_p " + (retour.ok ? "co_ok" : "co_mal") + "' role='status'>" + esc(retour.t) + "</p>";
  h += "<p class='co_p'>" + (TRI.mode === "entrainement" ? "Objet " + (TRI.i + 1) + " sur " + NB_SERIE + "." : "Un déchet trouvé dans la nature.") + " Dans quel bac va-t-il ?</p><div class='co_obj'>" + esc(maj1(o.nom)) + "</div><div class='co_bacs'>";
  ORDRE_BACS.forEach((k, i) => { h += "<button type='button' class='co_b' style='background:" + BACS[k].coul + "' data-b='" + k + "'><span aria-hidden='true'>" + BACS[k].sym + "</span> " + (i + 1) + ". " + esc(BACS[k].nom) + "</button>"; });
  h += "</div><p class='co_p co_s'>Touches 1, 2 ou 3. Une erreur ne coûte rien : on lit l'explication et on recommence. " + (o.trouve ? "On tient un déchet de la nature avec précaution." : "") + "</p>";
  const tch = {}; ORDRE_BACS.forEach((k, i) => { tch[String(i + 1)] = () => co_trier(k); });
  co_fenetre("Trier", h, [{ t: "Arrêter", cl: "co_g", f: () => co_tri() }], (retour ? retour.t + " " : "") + "Dans quel bac va " + o.nom + " ? Papier et carton, emballages, ou verre.", b => {
    b.querySelectorAll("[data-b]").forEach(bt => bt.addEventListener("click", () => co_trier(bt.dataset.b)));
  }, tch);
}
function co_trier(bac) {
  const d = co_donnees(); if (!d || !TRI) return;
  const o = co_objetCourant(d); if (!o) { co_finTri(); return; }
  d.essais++;
  if (bac === o.bac) {
    d.bons++; TRI.bons++;
    let t = "Bien trié ! " + maj1(o.nom) + " va dans le bac « " + BACS[o.bac].nom.toLowerCase() + " ». " + o.pourquoi;
    if (o.trouve) { d.dechets[o.id]--; if (d.dechets[o.id] <= 0) delete d.dechets[o.id]; co_donner(PIECES_TRI); t += " (+" + PIECES_TRI + " pièces)"; }
    else TRI.i++;
    const tro = co_trophee(); if (tro) t += tro;
    co_sauf(() => sonEffet("niveau")); co_sauf(() => sauver());
    if (TRI.mode === "trouves" && !co_prochainTrouve(d)) { co_finTri(t); return; }
    if (TRI.mode === "entrainement" && TRI.i >= NB_SERIE) { co_finTri(t); return; }
    co_objet({ ok: true, t });
  } else {
    co_sauf(() => sonEffet("erreur")); co_sauf(() => sauver());
    co_objet({ ok: false, t: "Pas tout à fait : " + o.nom + " va dans le bac « " + BACS[o.bac].nom.toLowerCase() + " ». " + o.pourquoi + " Essaie encore, ça ne coûte rien !" });
  }
}
function co_finTri(texte) {
  const d = co_donnees(); if (!d) return;
  let msg = texte || "";
  if (TRI && TRI.mode === "entrainement") {
    d.serie++;
    if (!d.bravo) { d.bravo = 1; co_donner(PIECES_SERIE); co_sauf(() => ajouterAuJournal("Premier entraînement au tri des déchets terminé (+" + PIECES_SERIE + " pièces).")); msg += " Entraînement terminé : +" + PIECES_SERIE + " pièces !"; }
    else msg += " Entraînement terminé, bravo !";
  } else if (TRI && TRI.mode === "trouves") msg += " Tous tes déchets sont triés, merci pour la nature !";
  co_sauf(() => sauver());
  co_tri(msg);
}

// ---------- petits dessins SVG ----------
function co_svg(id, taille) {
  const s = taille || 56, o = "<svg viewBox='0 0 64 64' width='" + s + "' height='" + s + "' aria-hidden='true' style='flex:none'>";
  if (id === "ver") return o + "<rect width='64' height='64' rx='10' fill='#6b4a2a'/><path d='M8 40 Q18 22 28 38 T50 30' fill='none' stroke='#d88a8a' stroke-width='8' stroke-linecap='round'/><path d='M30 36 Q33 34 36 36' fill='none' stroke='#b86a6a' stroke-width='3'/></svg>";
  if (id === "cloporte") return o + "<rect width='64' height='64' rx='10' fill='#5a3e24'/><ellipse cx='32' cy='34' rx='20' ry='12' fill='#7a7a84'/><path d='M18 28 Q32 20 46 28 M14 34 Q32 24 50 34 M18 40 Q32 32 46 40' fill='none' stroke='#55555e' stroke-width='2'/><path d='M52 30 L60 24 M52 36 L60 40 M12 30 L6 24 M12 38 L6 42' stroke='#55555e' stroke-width='2'/></svg>";
  if (id === "champignon") return o + "<rect width='64' height='64' rx='10' fill='#6b4a2a'/><rect x='28' y='32' width='8' height='20' rx='3' fill='#efe8d8'/><path d='M16 34 Q32 10 48 34 Z' fill='#d8c8a8'/><circle cx='30' cy='26' r='2' fill='#efe8d8'/></svg>";
  if (id === "terreau") return o + "<rect width='64' height='64' rx='10' fill='#a8d08a'/><path d='M10 54 Q32 20 54 54 Z' fill='#3a2616'/><circle cx='28' cy='46' r='2.5' fill='#5a4026'/><circle cx='38' cy='48' r='2' fill='#5a4026'/><path d='M32 28 q-6 -10 -12 -8 q4 8 12 8 M32 28 q6 -10 12 -8 q-4 8 -12 8' fill='#4a9a3a'/></svg>";
  if (id === "tri") return o + "<rect x='4' y='14' width='16' height='38' rx='3' fill='#3a6ac0'/><rect x='24' y='14' width='16' height='38' rx='3' fill='#d9a81c'/><rect x='44' y='14' width='16' height='38' rx='3' fill='#3a9a4a'/><rect x='2' y='10' width='20' height='6' fill='#3a3a40'/><rect x='22' y='10' width='20' height='6' fill='#3a3a40'/><rect x='42' y='10' width='20' height='6' fill='#3a3a40'/></svg>";
  return o + "<rect width='64' height='64' rx='10' fill='#7a6a3a'/><rect x='10' y='24' width='44' height='26' fill='#8a5a2b'/><rect x='12' y='20' width='40' height='12' fill='#6a4220'/><path d='M16 22 q8 -8 16 0 q8 -8 16 0' fill='none' stroke='#8aa03a' stroke-width='3'/></svg>";
}

// ---------- l'invite « Appuie sur E » ----------
function compostProche(p) {
  if (!CO.pret || !p || !co_partie() || !CO.posBac) return null;
  const d = co_donnees();
  if (d && co_saison() === "automne") {
    const jour = co_jour();
    for (let i = 0; i < CO.tasPos.length; i++) {
      const q = CO.tasPos[i];
      if (d.tas[i] !== jour && Math.hypot(p.x - q.x, p.z - q.z) < 1.5) return { texte: "Appuie sur E pour ramasser des feuilles mortes", faire: () => co_ramasserFeuilles(i) };
    }
  }
  if (Math.hypot(p.x - CO.posBac.x, p.z - CO.posBac.z) < 3.0) return { texte: "Appuie sur E pour ouvrir « Le compost »", faire: () => co_ouvrir() };
  if (CO.posTri && Math.hypot(p.x - CO.posTri.x, p.z - CO.posTri.z) < 3.6) return { texte: "Appuie sur E pour ouvrir « La poubelle de tri »", faire: () => co_tri() };
  return null;
}

// ---------- chaque image ----------
function majCompost(dt, t, jp) {
  if (!CO.pret || !jp) return;
  const p = co_partie();
  if (CO.laPartie !== p) { CO.laPartie = p; CO.sig = ""; co_dessiner(); }   // partie chargée APRÈS la construction du monde
  CO.dernier += dt;
  if (CO.dernier < 0.5) return;
  CO.dernier = 0;
  const loin = Math.hypot(jp.x - CO.posBac.x, jp.z - CO.posBac.z) > 95 && Math.hypot(jp.x - CO.posTri.x, jp.z - CO.posTri.z) > 95;
  CO.groupe.visible = !loin;
  if (!loin) { co_dessiner(); co_fonduEtiquettes(); }
}
function construireCompost(scene, monde) {
  CO.scene = scene; CO.monde = monde;
  if (CO.groupe && CO.groupe.parent) CO.groupe.parent.remove(CO.groupe);
  CO.groupe = new THREE.Group(); scene.add(CO.groupe);
  CO.posBac = co_placeBac(); CO.posTri = co_placeTri(monde);
  co_construireDecor();
  CO.pret = true; CO.laPartie = null; CO.sig = "";
}

// ---------- l'onglet « Compost et tri » du carnet ----------
function compostHtml() {
  const d = co_donnees();
  let h = "<div id='co_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌱 Compost et tri</h3><button type='button' class='k_btn' onclick='compostEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le compost apparaît quand une partie est lancée.</p></div>";
  h += "<p>Près du potager, un bac à compost : les restes de plantes y deviennent du terreau. Au village du pré, une poubelle de tri pour apprendre à trier. " + esc(SECURITE_CO) + "</p>";
  h += "<p><b>Terreau fait : " + d.nbTerreau + " fois</b> · terreau en stock : " + d.terreau + " · <b>Objets bien triés : " + d.bons + "</b>" + (compostComplet(co_partie()) ? " · 🏆 Trophée « Pro du compost et du tri »" : "") + "</p>";
  const carte = (id, titre, texte, fait, cache, indice) => !d.vues[id] ?
    "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:56px;text-align:center'>❔</span><span><b>Une fiche à découvrir</b><br>Indice : " + esc(indice) + "</span></div>" :
    "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'>" + co_svg(id, 56) + "<div><b style='font-size:1.1em'>" + esc(titre) + "</b><br>" + texte + (fait ? "<br><b>Le savais-tu ?</b> " + esc(fait) : "") + "</div></div>";
  h += "<h4 style='margin:10px 0 2px'>Le compost</h4>";
  h += carte("compost", "Le compost", esc(ACCEPTES) + "<br><b>On n'y met jamais :</b> viande, poisson, plastique, métal. Il faut un mélange de matières humides (épluchures) et sèches (feuilles mortes). Les vers de terre, les cloportes, de petits champignons et d'autres êtres minuscules le transforment en terreau en quelques mois.", "Dans le jeu, on accélère : trois jours de jeu suffisent.", 0, "ouvre le compost près du potager.");
  h += carte("terreau", "Le terreau", "Le terreau est la terre noire et légère qui sort du compost. Mis dans un carré du potager ou dans un pot, il nourrit la plante, qui pousse un peu plus vite (une fois par semis).", "Le terreau garde l'eau comme une éponge et laisse passer l'air.", 0, "prends ton premier terreau au compost.");
  h += "<h4 style='margin:10px 0 2px'>Les petits habitants du compost</h4>";
  HABITANTS.forEach(x => { h += carte(x.id, x.nom, esc(x.texte), x.fait, 0, "on le trouve " + x.ou + ". Ouvre le compost et regarde-le."); });
  h += "<h4 style='margin:10px 0 2px'>Le tri</h4>";
  h += carte("tri", "Les trois bacs", "<b>Bac bleu : papier et carton</b> (journaux, boîtes en carton). <b>Bac jaune : emballages</b> (bouteilles et flacons en plastique, canettes, boîtes de conserve, briques). <b>Bac vert : verre</b> (bouteilles, pots, bocaux, sans leurs bouchons ni couvercles). " + esc(SECURITE_TRI), "Le verre peut être recyclé encore et encore, sans perdre sa qualité.", 0, "ouvre la poubelle de tri au village du pré.");
  h += "<p><button type='button' class='k_btn' onclick='compostOuvrirDepuisCarnet()'>Ouvrir le compost</button></p></div>";
  return h;
}
function compostEcouter() { co_sauf(() => { const el = document.getElementById("co_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "compost" }); }); }
function compostOuvrirDepuisCarnet() {
  co_sauf(() => fermerCarnet());
  setTimeout(() => { if (co_enJeu()) co_ouvrir(); }, 0);
}

function compostEssais() {
  const d = co_donnees();
  return { pret: CO.pret, posBac: CO.posBac, posTri: CO.posTri, obstacles: CO.obs.length, donnees: d, pret_compost: d ? co_pret(d) : false, age: d ? co_age(d) : 0,
    visibles: d ? co_visibles(d) : null, vivants: CO.vivants ? CO.vivants.children.length : 0, tas: CO.tas.map(g => g.visible), fenetre: CO.fenetre, tasPos: CO.tasPos,
    remplissage: CO.remplissage ? { v: CO.remplissage.visible, h: CO.remplissage.scale.y } : null,
    ouvrirTri: ouvrirTri, ouvrirCompost: ouvrirCompost, trier: (b) => co_trier(b), prendre: () => co_prendre() };
}

window.construireCompost = construireCompost; window.majCompost = majCompost; window.compostProche = compostProche; window.ouvrirCompost = ouvrirCompost; window.ouvrirTri = ouvrirTri;
window.compostHtml = compostHtml; window.compostEcouter = compostEcouter; window.compostOuvrirDepuisCarnet = compostOuvrirDepuisCarnet;
window.compostEpluchures = compostEpluchures; window.compostDechet = compostDechet; window.compostTerreau = compostTerreau; window.compostUtiliserTerreau = compostUtiliserTerreau;
window.compostComplet = compostComplet; window.compostEssais = compostEssais; window.compostRetirerObstacles = co_retirerObstacles;
})();
