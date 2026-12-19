// monde-plus.js : le monde du cœur du jeu (Codeur 285, phase H partie 1). Nécessite monde-plus-lieux.js (modèles 3D), chargé avant.
// CE QUE FAIT CE FICHIER (tout est ajouté sans toucher jeu.js : on « enveloppe » quelques fonctions globales au chargement) :
//  1. DENSITÉ : objets à ramasser (pièces, fruits, petits et grands soins, paniers) dans chaque zone ET le long des chemins, avec une colonne de lumière
//     visible de loin ; coffres cachés, nids de baies, créatures rares à un endroit précis (E), dresseurs qui défient (combat existant, équipe adaptée),
//     points de vue (belvédères). Tout est sauvé dans partie.monde2 ; les objets courants réapparaissent au bout de quelques minutes (voir RESP).
//  2. LIEUX MARQUANTS : 13 grands décors reconnaissables de loin (chêne creux, arche moussue, cascade, phare, épave, cercle de pierres dressées,
//     oasis, moulin, grand bonhomme de neige, orgues de basalte, tour de guet, arche du vent, tour de la mine), chacun avec une petite découverte.
//  3. OUVERTURE PAR LES RANGS D'ARÈNE : les zones hautes (PORTES) sont fermées par une barrière douce (éboulis, pont à réparer, barrière) avec un gardien
//     gentil ; elles s'ouvrent avec le rang Couronne du village indiqué (areneLigue.rangDe(cle) >= 3), ou la ligue de l'histoire gagnée, ou le mode balade.
//     Une ancienne sauvegarde qui avait déjà été dans la zone (brouillard de la carte) garde l'accès. Les rencontres des Majestueux demandent 3 Couronnes
//     (ou la ligue de l'histoire, ou en avoir déjà vu un). La condition du Colossal (sauvages.js) n'est PAS changée.
// REGLAGES : MONDE_PLUS_REGLAGES (en bas) : RESP (délais de réapparition), PORTES (zone -> village et décor), dresseurs, etc.
// DONNÉES : partie.monde2 = { trouves {id: date}, lieux {id:1}, ouvertes {zone:1}, vues {id:1}, migre, majOk }.
"use strict";
(function () {
if (typeof THREE === "undefined" || typeof MP_LIEUX === "undefined") return;
const L = MP_LIEUX, PI = Math.PI;

// ---------- réglages ----------
const RESP = { piece: 300e3, fruit: 300e3, soinPetit: 480e3, soinGrand: 900e3, panier: 720e3, coffre: 1800e3, nid: 720e3, creature: 720e3, dresseur: 1500e3 };   // millisecondes
let PORTES = {   // zone : village dont il faut le rang Couronne, et le décor de la barrière
  "rochers et montagne": { cle: "pre", decor: "eboulis", garde: "Marcel", metier: "tailleur de pierre", cou: [0x8a8e90, 0x777c80] },
  "dunes": { cle: "pre", decor: "barriere", garde: "Samia", metier: "guide des sables", titre: "Dunes : chemin fermé" },
  "falaises du vent": { cle: "port", decor: "pont", garde: "Odile", metier: "gardienne du pont" },
  "hauts plateaux": { cle: "carrieres", decor: "eboulis", garde: "Basile", metier: "ouvrier des carrières", cou: [0xa09a80, 0x8f8a70] },
  "vieille mine": { cle: "dunes", decor: "barriere", garde: "Hugo", metier: "mineur", titre: "Mine : chemin fermé" },
  "neige": { cle: "dunes", decor: "pont", garde: "Léa", metier: "randonneuse" },
  "terre volcanique": { cle: "sapins", decor: "eboulis", garde: "Sacha", metier: "forgeron", cou: [0x3a3338, 0x4a3b36] },
};
let NOM_VILLAGE = { pre: "village du pré", port: "village du port", carrieres: "village des carrières", dunes: "village des dunes", sapins: "village des sapins", forges: "village des forges", hauteurs: "village des hauteurs" };
const COURONNES_MAJESTUEUX = 3;
const ZONE_B = 0.9;   // rayon bloqué = ZONE_B x rayon de la zone

// les lieux marquants : zone, modèle, nom, découverte (tres : type et place locale), nombre de pièces en cadeau
let LIEUX = [
  { id: "chene", zone: "pré", nom: "Le grand chêne creux", f: "chene", R: 7, pos: [0.62, 0.9], tres: ["nid", 2.6, 4.2], dit: "Un énorme chêne, creux comme une petite maison !" },
  { id: "arche", zone: "forêt", nom: "L'arche de pierre moussue", f: "arche", R: 8, pos: [0.3, 0.6], tres: ["coffre", 0, 0.4], dit: "Une vieille arche de pierre couverte de mousse." },
  { id: "cascade", zone: "étang et rivière", nom: "La cascade claire", f: "cascade", R: 8, special: "cascade", tres: ["creature", 4.8, 2.4], dit: "Une cascade fraîche tombe dans un bassin." },
  { id: "phare", zone: "plage", nom: "Le vieux phare", f: "phare", R: 6, special: "phare", tres: ["coffre", 3.6, 6.2], dit: "Un grand phare rouge et blanc, il guidait les bateaux." },
  { id: "epave", zone: "plage", nom: "L'épave de la plage", f: "epave", R: 6, special: "epave", tres: ["coffre", 3.7, 0.2], dit: "Un vieux bateau échoué sur le sable." },
  { id: "menhirs", zone: "rochers et montagne", nom: "Le cercle de pierres dressées", f: "menhirs", R: 11, pos: [0.25, 0.6], tres: ["creature", 0, 0], dit: "De grandes pierres debout en rond : de simples rochers, mais quel décor !" },
  { id: "oasis", zone: "dunes", nom: "L'oasis des dunes", f: "oasis", R: 10, pos: [0.2, 0.55], tres: ["creature", 0, 6.4], dit: "Un petit lac au milieu du sable, avec des palmiers." },
  { id: "moulin", zone: "champs de terre", nom: "Le moulin à vent", f: "moulin", R: 7, pos: [0.25, 0.6], tres: ["coffre", 4.6, 3.6], dit: "Les ailes du moulin tournent doucement." },
  { id: "bonhomme", zone: "neige", nom: "Le grand bonhomme de neige", f: "bonhomme", R: 8, pos: [0.2, 0.55], tres: ["creature", 0, 6.6], dit: "Un bonhomme de neige géant, avec une écharpe rouge !" },
  { id: "basalte", zone: "terre volcanique", nom: "Les orgues de basalte", f: "basalte", R: 11, pos: [0.25, 0.6], tres: ["creature", 0, 11.6], dit: "Des colonnes de pierre sombre, tièdes au toucher." },
  { id: "tour", zone: "hauts plateaux", nom: "La tour de guet", f: "tour", R: 8, pos: [0.25, 0.6], tres: ["coffre", -4.6, 4.4], dit: "Une vieille tour de pierre, avec son drapeau." },
  { id: "archevent", zone: "falaises du vent", nom: "L'arche du vent", f: "archeVent", R: 9, pos: [0.25, 0.6], tres: ["creature", 0, 4.4], dit: "Le vent a sculpté cette arche géante." },
  { id: "chevalement", zone: "vieille mine", nom: "La tour de la mine", f: "chevalement", R: 9, pos: [0.2, 0.55], tres: ["coffre", -3.8, 6.4], dit: "La grande roue de la mine tourne encore." },
];
let PHRASES = {   // dresseurs : une phrase par zone
  "pré": ["Les prés sont parfaits pour s'entraîner !", "Mon équipe adore courir dans l'herbe."],
  "forêt": ["Sous les arbres, on apprend à être malin !", "Tu as bien regardé où tu mets les pieds ?"],
  "étang et rivière": ["L'eau m'a appris la patience.", "Un petit duel au bord de l'étang ?"],
  "plage": ["Le sable, le vent, et un bon combat !", "Les vagues me donnent de l'énergie."],
  "rochers et montagne": ["Solide comme un rocher, voilà mon équipe !", "Ici, on grimpe et on se bat."],
  "dunes": ["Dans le sable, rien ne m'arrête !", "Il fait chaud, mais pas question d'arrêter."],
  "champs de terre": ["Mes créatures aiment bien la terre fraîche.", "Un petit combat entre deux sillons ?"],
  "neige": ["Brrr ! Un combat pour se réchauffer ?", "La neige ne m'arrête jamais."],
  "terre volcanique": ["Ça chauffe, ici ! Prêt ?", "Mon équipe a le feu sacré."],
  "hauts plateaux": ["Là-haut, le vent fait grandir les maîtres.", "Tu as de bonnes jambes, voyons ton équipe !"],
  "falaises du vent": ["Accroche ta casquette, ça va souffler !", "Le vent est mon meilleur allié."],
  "vieille mine": ["Le métal chante quand on se bat !", "Dans la mine, il faut avoir du cran."],
};
const NOMS_DRESSEURS = ["Noé", "Lina", "Gabin", "Mila", "Jules", "Ambre", "Tess", "Marius", "Inaya", "Lucas", "Romane", "Eliott", "Camille", "Nolan", "Zélie", "Tiago"];
const COULEURS_DRESSEURS = [[0x3a8ae8, 0xe8453a], [0xe8a23a, 0x2a6a3a], [0x8a4fd0, 0xffd23a], [0x2f9a6a, 0xffffff], [0xd8452a, 0x2a2a35], [0x2a8ab0, 0xf08a2a]];

// ---------- état ----------
const E = { init: false, monde: null, scene: null, items: [], spec: [], lieux: [], portes: {}, ferme: {}, pts: [], im: {}, beam: null, t: 0, tFerme: 0, tSauve: 0, sale: false,
  tMsgBloque: -99, dialogue: null, derniereZone: null, pos: { x: 0, z: 0 }, nbTrouvaillesSession: 0, journalTrouvailles: [] };
const dire = (t, ms) => { try { if (typeof messageTemporaire === "function") messageTemporaire(t, ms || 3200); } catch (e) { /* rien */ } };
const son = nom => { try { if (typeof sonEffet === "function") sonEffet(nom); } catch (e) { /* rien */ } };
const balade = () => { try { return typeof enBalade === "function" && enBalade(); } catch (e) { return false; } };
function D() {
  if (typeof partie === "undefined" || !partie) return null;
  const p = partie;
  if (!p.monde2 || typeof p.monde2 !== "object") p.monde2 = {};
  const d = p.monde2;
  for (const k of ["trouves", "lieux", "ouvertes", "vues"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  return d;
}
function sauverPlusTard() { E.sale = true; if (E.tSauve <= 0) E.tSauve = 2; }
function alea(graine) { let s = graine | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function graineDe(txt) { let h = 7; for (let i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0; return h; }
const loc = (o, lx, lz) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return { x: o.x + lx * c + lz * s, z: o.z - lx * s + lz * c }; };
const dispo = (id, delai) => { const d = D(); if (!d) return true; const t = d.trouves[id]; return t === undefined || Date.now() - t > delai; };
function marquer(id) { const d = D(); if (d) { d.trouves[id] = Date.now(); sauverPlusTard(); } }

// ---------- le terrain ----------
const H = (x, z) => E.monde.hauteurSol(x, z);
const eau = (x, z) => E.monde.niveauEau(x, z);
const surTerre = (x, z, marge) => H(x, z) > eau(x, z) + (marge === undefined ? 0.55 : marge);
function dansVillage(x, z, marge) { return E.monde.villages.some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + (marge || 0)); }
function planeite(x, z, r) { const h = H(x, z); let m = 0; for (let i = 0; i < 6; i++) { const a = i * 1.047; m = Math.max(m, Math.abs(H(x + Math.cos(a) * r, z + Math.sin(a) * r) - h)); } return m; }
function obstaclePres(x, z, r) {
  let liste = [];
  try { liste = typeof obstaclesAutour === "function" ? obstaclesAutour(x - r - 3, z - r - 3, x + r + 3, z + r + 3) : []; } catch (e) { liste = []; }
  for (const o of liste) if (o.r > 0 && Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
  return false;
}
function distChemin(x, z) {   // distance au chemin le plus proche (les chemins sont des segments x_chemins [x1, z1, x2, z2])
  let best = 1e9;
  const ch = typeof x_chemins !== "undefined" ? x_chemins : [];
  for (const c of ch) { const dx = c[2] - c[0], dz = c[3] - c[1], L2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - c[0]) * dx + (z - c[1]) * dz) / L2)); best = Math.min(best, Math.hypot(x - c[0] - t * dx, z - c[1] - t * dz)); }
  return best;
}
function loinDeTout(x, z, d) { for (const p of E.pts) if (Math.hypot(x - p.x, z - p.z) < Math.max(d, p.r || 0)) return false; return true; }
function dansPorteFermee(x, z) {   // dans le disque d'une zone fermée (hors village) : rien ne se pose là sur le chemin
  for (const n in PORTES) { const Z = E.portes[n]; if (Z && Math.hypot(x - Z.zone.centre.x, z - Z.zone.centre.z) < Z.B + 2 && !dansVillage(x, z)) return true; }
  return false;
}
// cherche un point dans une zone : { a, b : fractions du rayon, libre : rayon dégagé, plat : dénivelé max, dist : écart avec les autres, test }
function choisir(zone, rng, o) {
  for (let essai = 0; essai < 500; essai++) {
    const a = rng() * PI * 2, f = (o.a || 0) + (o.b === undefined ? 0.88 : o.b - (o.a || 0)) * Math.sqrt(rng()), d = f * zone.rayon;
    const x = zone.centre.x + Math.cos(a) * d, z = zone.centre.z + Math.sin(a) * d;
    if (E.monde.zoneA(x, z) !== zone.nom || !surTerre(x, z) || dansVillage(x, z, 4)) continue;
    if (o.libre && (!surTerre(x + o.libre, z, 0.2) || !surTerre(x - o.libre, z, 0.2) || !surTerre(x, z + o.libre, 0.2) || !surTerre(x, z - o.libre, 0.2) || obstaclePres(x, z, o.libre))) continue;
    if (o.plat !== undefined && planeite(x, z, o.libre || 1.5) > o.plat) continue;
    if (!loinDeTout(x, z, o.dist || 12)) continue;
    if (o.chemin !== 0 && distChemin(x, z) < (o.chemin || 5)) continue;   // jamais sur un chemin
    if (o.test && !o.test(x, z)) continue;
    return { x, z };
  }
  return null;
}
function poser(x, z, r, genre) { E.pts.push({ x, z, r: r || 0, genre }); }

// ---------- 1. objets à ramasser ----------
const OBJ = {
  piece: { nom: "pièces", c: 0xffd23a, em: 0x7a5a00, geo: () => new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14).rotateX(PI / 2), beam: 0xffd23a },
  fruit: { nom: "fruit", c: 0xff8a2a, em: 0x7a2a00, geo: () => new THREE.SphereGeometry(0.28, 10, 8), beam: 0xff9a40 },
  soinPetit: { nom: "petit soin", c: 0xff6fa0, em: 0x7a1a3a, geo: () => new THREE.CylinderGeometry(0.17, 0.2, 0.5, 8), beam: 0xff8ab8 },
  soinGrand: { nom: "grand soin", c: 0x5aa8ff, em: 0x103a7a, geo: () => new THREE.OctahedronGeometry(0.34).scale(0.9, 1.4, 0.9), beam: 0x7ab8ff },
  panier: { nom: "bon panier", c: 0xb8803c, em: 0x4a2a0a, geo: () => new THREE.CylinderGeometry(0.34, 0.24, 0.32, 9), beam: 0xe0a860 },
};
function tirerType(rng, prof) {
  const w = { piece: 46, fruit: 18, soinPetit: 16, panier: 10 + prof * 2, soinGrand: 6 + prof * 4 };
  let tot = 0; for (const k in w) tot += w[k];
  let r = rng() * tot; for (const k in w) { r -= w[k]; if (r <= 0) return k; }
  return "piece";
}
function profondeur(zone) { return Math.max(0, Math.min(3, Math.round((zone.niveaux[1] - 8) / 4))); }
function placerObjets() {
  const m = E.monde;
  for (const zone of m.zones) {
    const rng = alea(graineDe("obj" + zone.nom)), prof = profondeur(zone), n = Math.max(2, Math.round(zone.rayon / 16));
    for (let k = 0; k < n; k++) {
      const p = choisir(zone, rng, { a: 0.08, b: 0.9, dist: 30, libre: 0.8, plat: 0.9 });
      if (!p) continue;
      const type = tirerType(rng, prof);
      E.items.push({ id: "i-" + zone.nom + "-" + k, type, x: p.x, z: p.z, y: H(p.x, p.z), ph: rng() * 6, val: type === "piece" ? 4 + Math.round(zone.niveaux[1] / 3) + Math.floor(rng() * 4) : 1, zone: zone.nom });
      poser(p.x, p.z, 0, "objet");
    }
  }
  // le long des chemins : un objet environ tous les 110 m
  const chemins = (typeof x_chemins !== "undefined" && x_chemins.length) ? x_chemins : [];
  let nr = 0;
  chemins.forEach((c, ci) => {
    const rng = alea(graineDe("route" + ci)), len = Math.hypot(c[2] - c[0], c[3] - c[1]), ux = (c[2] - c[0]) / len, uz = (c[3] - c[1]) / len;
    for (let s = 55 + rng() * 40; s < len - 20; s += 95 + rng() * 40) {
      for (let essai = 0; essai < 8; essai++) {
        const off = (rng() < 0.5 ? -1 : 1) * (3 + rng() * 5), x = c[0] + ux * s - uz * off, z = c[1] + uz * s + ux * off;
        if (!surTerre(x, z) || dansVillage(x, z, 4) || dansPorteFermee(x, z) || obstaclePres(x, z, 0.8) || !loinDeTout(x, z, 22)) continue;
        const type = tirerType(rng, 0), zn = E.monde.zoneA(x, z);
        E.items.push({ id: "r-" + (nr++), type, x, z, y: H(x, z), ph: rng() * 6, val: type === "piece" ? 5 + Math.floor(rng() * 4) : 1, zone: zn });
        poser(x, z, 0, "objet");
        break;
      }
    }
  });
}
function construireObjets() {
  const sc = E.scene, nb = {};
  for (const o of E.items) nb[o.type] = (nb[o.type] || 0) + 1;
  for (const k in OBJ) {
    const n = Math.max(1, nb[k] || 0), im = new THREE.InstancedMesh(OBJ[k].geo(), new THREE.MeshLambertMaterial({ color: OBJ[k].c, emissive: OBJ[k].em, emissiveIntensity: 0.55 }), n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; sc.add(im); E.im[k] = im;
  }
  const n = Math.max(1, E.items.length);
  const bm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 9, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }), n);
  bm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bm.frustumCulled = false; bm.count = 0; sc.add(bm); E.beam = bm;
  if (bm.instanceColor === null) bm.setColorAt(0, new THREE.Color(1, 1, 1));
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(1, 1, 1), AXE = new THREE.Vector3(0, 1, 0), C3 = new THREE.Color();
function majObjets(t, px, pz) {
  const cpt = {}; for (const k in OBJ) cpt[k] = 0; let nbB = 0;
  for (const o of E.items) {
    const dx = o.x - px, dz = o.z - pz, d2 = dx * dx + dz * dz;
    if (d2 > 70 * 70 || !dispo(o.id, RESP[o.type])) continue;
    if (d2 < 1.7 * 1.7) { ramasserObjet(o); continue; }
    const im = E.im[o.type];
    V3.set(o.x, o.y + 0.7 + Math.sin(t * 2 + o.ph) * 0.1, o.z); Q4.setFromAxisAngle(AXE, t * 1.6 + o.ph);
    im.setMatrixAt(cpt[o.type]++, M4.compose(V3, Q4, S3));
    V3.set(o.x, o.y + 4.4, o.z); Q4.identity();
    E.beam.setMatrixAt(nbB, M4.compose(V3, Q4, S3)); E.beam.setColorAt(nbB, C3.setHex(OBJ[o.type].beam)); nbB++;
  }
  for (const k in OBJ) { E.im[k].count = cpt[k]; E.im[k].instanceMatrix.needsUpdate = true; }
  E.beam.count = nbB; E.beam.instanceMatrix.needsUpdate = true; if (E.beam.instanceColor) E.beam.instanceColor.needsUpdate = true;
}
function donnerObjet(cle, n) { const p = partie; if (!p.objets) p.objets = {}; p.objets[cle] = (p.objets[cle] || 0) + n; }
function ramasserObjet(o) {
  const p = partie; if (!p) return;
  marquer(o.id);
  let msg;
  if (o.type === "piece") { p.pieces = (p.pieces || 0) + o.val; msg = `Des pièces ! (+${o.val})`; }
  else if (o.type === "fruit") { donnerObjet("fruit", 1); msg = "Un fruit juteux : il soigne un peu une créature."; }
  else if (o.type === "soinPetit") { donnerObjet("soinPetit", 1); msg = "Un petit soin pour tes créatures !"; }
  else if (o.type === "soinGrand") { donnerObjet("soinGrand", 1); msg = "Un grand soin ! Bien rangé dans ton sac."; }
  else { donnerObjet("panierBon", 1); msg = "Un bon panier pour attraper des créatures !"; }
  son("piece"); dire(msg, 2600); trouvaille();
  try { if (typeof evenementMission === "function") evenementMission("objet"); } catch (e) { /* rien */ }
}
function trouvaille() { E.nbTrouvaillesSession++; E.journalTrouvailles.push(E.t); if (typeof window !== "undefined") window.MP_TROUVAILLES = E.journalTrouvailles; }

// ---------- 2. lieux marquants et petits objets ----------
function ajouter(g, x, z, yaw, y) { g.position.set(x, y === undefined ? H(x, z) : y, z); g.rotation.y = yaw || 0; E.scene.add(g); return g; }
function ajouterObstacles(liste) {   // retourne les obstacles réellement créés (copies faites par monde.js) : on peut ensuite changer leur rayon
  if (!liste.length) return [];
  const avant = E.monde.obstacles.length;
  try { if (E.monde.ajouterObstacles) E.monde.ajouterObstacles(liste); else E.monde.obstacles.push(...liste); } catch (e) { /* rien */ }
  return E.monde.obstacles.slice(avant);
}
function siteSpecial(L0, zone, rng) {
  const m = E.monde;
  if (L0.special === "phare" || L0.special === "epave") {
    const dx = L0.special === "phare" ? 0 : -34, cx = zone.centre.x + dx;
    for (let z = zone.centre.z + 30; z > zone.centre.z - 30; z -= 1) {
      const x = cx + (rng() - 0.5) * 6;
      if (m.zoneA(x, z) !== zone.nom) continue;
      const h = H(x, z) - eau(x, z);
      if (h > (L0.special === "phare" ? 1.3 : 0.6) && surTerre(x, z + 3, 0.2) && !dansVillage(x, z, 3)) return { x, z: z + (L0.special === "phare" ? 4 : 1.5), yaw: PI };
    }
    return null;
  }
  if (L0.special === "cascade") {
    for (let essai = 0; essai < 400; essai++) {
      const a = rng() * PI * 2, d = 27 + rng() * 14, x = -63 + Math.cos(a) * d, z = 180 + Math.sin(a) * d;
      if (m.zoneA(x, z) !== zone.nom || !surTerre(x, z) || !surTerre(x + 7, z, 0) || obstaclePres(x, z, 6) || dansVillage(x, z, 4) || !loinDeTout(x, z, 18)) continue;
      return { x, z, yaw: Math.atan2(-63 - x, 180 - z) + PI };   // le bassin regarde l'étang
    }
  }
  return null;
}
function construireLieux() {
  const m = E.monde;
  for (const L0 of LIEUX) {
    const zone = m.zones.find(z => z.nom === L0.zone); if (!zone || !L[L0.f]) continue;
    const rng = alea(graineDe("lieu" + L0.id));
    let site = L0.special ? siteSpecial(L0, zone, rng) : null;
    if (!site) {
      const p = choisir(zone, rng, { a: L0.pos ? L0.pos[0] : 0.2, b: L0.pos ? L0.pos[1] : 0.7, libre: L0.R, plat: 2.2, dist: 28, chemin: L0.R + 4,
        test: (x, z) => { const dx = x - zone.centre.x, dz = z - zone.centre.z, d = Math.hypot(dx, dz) || 1; return (dx / d) * zone.dir.x + (dz / d) * zone.dir.z > 0.1; } })
        || choisir(zone, rng, { a: 0.1, b: 0.85, libre: Math.max(4, L0.R - 3), plat: 3.5, dist: 20, chemin: L0.R })
        || choisir(zone, rng, { a: 0.0, b: 0.95, libre: Math.max(4, L0.R - 5), plat: 5, dist: 10, chemin: L0.R + 1 })   // Codeur 292 : plus loin d'un chemin avant d'être tolérant
        || choisir(zone, rng, { a: 0.0, b: 0.95, libre: 4, plat: 6, dist: 8, chemin: L0.R - 2 })
        || choisir(zone, rng, { a: 0.05, b: 0.9, libre: 4, plat: 5, dist: 12, chemin: 6 });
      if (p) site = { x: p.x, z: p.z, yaw: zone.yaw };
    }
    if (!site) { console.warn("monde-plus : pas de place pour", L0.id); continue; }
    const mod = L[L0.f](), g = mod.g, y0 = H(site.x, site.z);
    let ymin = y0; for (let i = 0; i < 8; i++) ymin = Math.min(ymin, H(site.x + Math.cos(i * 0.785) * L0.R * 0.7, site.z + Math.sin(i * 0.785) * L0.R * 0.7));
    ajouter(g, site.x, site.z, site.yaw, Math.min(y0, ymin) + 0.05);
    const lieu = { id: L0.id, def: L0, zone: zone.nom, x: site.x, z: site.z, yaw: site.yaw, g, anim: mod.anim, nom: L0.nom, vu: false };
    g.traverse(o => { o.matrixAutoUpdate = true; });
    E.lieux.push(lieu); poser(site.x, site.z, L0.R + 4, "lieu");
    ajouterObstacles(mod.obs.map(([dx, dz, r]) => { const w = loc(lieu, dx, dz); return { x: w.x, z: w.z, r }; }));
    // la découverte du lieu : un coffre, un nid ou une créature rare tout près
    const [genre, lx, lz] = L0.tres, w = loc(lieu, lx, lz);
    creerSpecial(genre, L0.id + "-tres", w.x, w.z, zone, { yaw: site.yaw, lieu });
  }
}
function creerSpecial(genre, id, x, z, zone, o) {
  o = o || {}; const y = H(x, z);
  if (genre === "coffre") {
    const g = L.coffre(); ajouter(g, x, z, o.yaw === undefined ? 0 : o.yaw + PI, y);
    E.spec.push({ id, kind: "coffre", x, z, g, r: 3.6, zone: zone.nom, ouvert: null }); poser(x, z, 6, "coffre"); return;
  }
  if (genre === "nid") {
    const g = L.nid(); ajouter(g, x, z, 0, y);
    E.spec.push({ id, kind: "nid", x, z, g, r: 3.4, zone: zone.nom, ouvert: null }); poser(x, z, 6, "nid"); return;
  }
  if (genre === "creature") {
    const g = new THREE.Group(); ajouter(g, x, z, o.yaw === undefined ? 0 : o.yaw + PI, y);
    const anneau = L.mesh(new THREE.TorusGeometry(1.3, 0.07, 6, 24), L.mat(0xfff2a0, 0xffe070, 1), 0, 0.12, 0, [PI / 2, 0, 0], false); g.add(anneau);
    E.spec.push({ id, kind: "creature", x, z, g, r: 5, zone: zone.nom, modele: null, nom: null, anneau }); poser(x, z, 6, "creature");
  }
}
function majLieux(t, px, pz) {
  for (const l of E.lieux) {
    const d2 = (l.x - px) ** 2 + (l.z - pz) ** 2;
    const vis = d2 < 300 * 300; if (l.g.visible !== vis) l.g.visible = vis;
    if (vis && l.anim && d2 < 180 * 180) l.anim(t);
    if (!l.vu && d2 < 16 * 16) {   // découverte du lieu
      l.vu = true; const d = D();
      if (d && !d.lieux[l.id]) {
        d.lieux[l.id] = 1; const p = partie; const pc = 10 + Math.round(profondeur(E.monde.zones.find(z => z.nom === l.zone)) * 5); p.pieces = (p.pieces || 0) + pc;
        dire(`Lieu découvert : ${l.nom} ! ${l.def.dit} (+${pc} pièces)`, 5200); son("piece"); trouvaille(); sauverPlusTard();
        try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as découvert : ${l.nom}.`); } catch (e) { /* rien */ }
        try { if (typeof x_decouvrir === "function") x_decouvrir(l.x, l.z, 5); } catch (e) { /* rien */ }
      }
    }
  }
}

// ---------- coffres, nids, créatures rares ----------
const REC_COFFRE = [
  { pieces: 40, o: { soinGrand: 1 } }, { pieces: 30, o: { panierBon: 2 } }, { pieces: 25, t: "Bandeau" }, { pieces: 25, t: "Coussin dur" }, { pieces: 25, t: "Plume légère" },
  { pieces: 35, t: "Baie de soin", o: { soinPetit: 1 } }, { pieces: 30, t: "Pot de miel" }, { pieces: 45, o: { soinGrand: 2 } }, { pieces: 50, t: "Pelote porte-bonheur" },
];
function ouvrirCoffre(s) {
  const p = partie, rng = alea(graineDe(s.id) + Math.floor(Date.now() / 1800e3)), r = REC_COFFRE[Math.floor(rng() * REC_COFFRE.length)], mult = 1 + profondeur(E.monde.zones.find(z => z.nom === s.zone)) * 0.5;
  const pc = Math.round(r.pieces * mult), txt = [`${pc} pièces`];
  p.pieces = (p.pieces || 0) + pc;
  for (const k in (r.o || {})) { donnerObjet(k, r.o[k]); txt.push(`${r.o[k]} ${({ soinPetit: "petit soin", soinGrand: "grand soin", panierBon: "bon panier" })[k] || k}`); }
  if (r.t) { if (!p.objetsTenus) p.objetsTenus = {}; p.objetsTenus[r.t] = (p.objetsTenus[r.t] || 0) + 1; txt.push(r.t + " (objet à faire tenir)"); }
  marquer(s.id); son("piece"); dire("Tu ouvres le coffre : " + txt.join(", ") + " !", 5200); trouvaille();
  try { if (typeof ajouterAuJournal === "function") ajouterAuJournal("Coffre trouvé : " + txt.join(", ") + "."); } catch (e) { /* rien */ }
}
function ouvrirNid(s) {
  const p = partie, rng = alea(graineDe(s.id) + Math.floor(Date.now() / 720e3));
  const a = rng(); let txt;
  if (a < 0.45) { donnerObjet("fruit", 2); txt = "2 fruits"; } else if (a < 0.75) { donnerObjet("soinPetit", 1); p.pieces = (p.pieces || 0) + 10; txt = "un petit soin et 10 pièces"; } else { donnerObjet("panierBon", 1); txt = "un bon panier"; }
  marquer(s.id); son("piece"); dire("Dans le nid de baies, tu trouves " + txt + " !", 4200); trouvaille();
}
function poolZone(zone) {
  let noms = [];
  try { noms = (SV.table.get(zone.nom) || []).filter(c => c.stade === 1 && c.rang !== "supergiga" && !S_DEPARTS.includes(c.nom)).map(c => c.nom); } catch (e) { noms = []; }
  if (!noms.length) noms = CREATURES.filter(c => !c.monde && c.stade === 1 && c.element === zone.element && !c.rang_special && c.rang !== "majestueux" && c.rang !== "supergiga").map(c => c.nom);
  return noms;
}
function creatureRare(zone, id) {   // une des rares à deux éléments de la zone si elle existe, sinon une créature ordinaire à la couleur rare
  let rares = [];
  try { rares = Object.keys(S_RARES2).filter(n => S_RARES2[n].includes(zone.nom) && FICHE[n]); } catch (e) { rares = []; }
  const rng = alea(graineDe(id)), usees = E.spec.filter(s => s.kind === "creature" && s.nom).map(s => s.nom);
  const libres = rares.filter(n => !usees.includes(n));
  if (libres.length) return { nom: libres[Math.floor(rng() * libres.length)], rare2: true };
  const pool = poolZone(zone); if (!pool.length) return null;
  return { nom: pool[Math.floor(rng() * pool.length)], rare2: false };
}
function niveauMoyen() { try { const v = partie.equipe.filter(c => c.pv > 0).map(c => c.niv).sort((a, b) => b - a).slice(0, 3); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 5; } catch (e) { return 5; } }
function preparerCreature(s) {
  if (s.nom) return;
  const zone = E.monde.zones.find(z => z.nom === s.zone), c = creatureRare(zone, s.id); if (!c) { s.nom = "-"; return; }
  s.nom = c.nom; s.rare2 = c.rare2;
  try {
    const mod = typeof s_creerModele === "function" ? s_creerModele(c.nom) : modele(c.nom, c.rare2 ? undefined : { couleurRare: true });
    const h = new THREE.Box3().setFromObject(mod).max.y; if (h > 3.2) mod.scale.multiplyScalar(3.2 / h);
    s.g.add(mod); s.modele = mod;
  } catch (e) { s.modele = null; }
}
function lancerCreature(s) {
  const zone = E.monde.zones.find(z => z.nom === s.zone);
  const niv = Math.max(zone.niveaux[0], Math.min(zone.niveaux[1] + 2, Math.round(niveauMoyen())));
  const c = nouvelleCreature(s.nom, niv); if (!s.rare2) c.rare = true;
  marquer(s.id); dire(`Une créature rare ! ${s.nom} (niv. ${niv}) se retourne vers toi.`, 3000);
  try { if (typeof lancerCombatSauvage === "function") lancerCombatSauvage(c, null); } catch (e) { console.error(e); }
}
function specialsMaj(t, px, pz) {
  for (const s of E.spec) {
    const d2 = (s.x - px) ** 2 + (s.z - pz) ** 2, proche = d2 < 90 * 90;
    if (s.g.visible !== proche) s.g.visible = proche;
    if (!proche) continue;
    const delai = RESP[s.kind] || 1e9, dsp = dispo(s.id, delai);
    if (s.kind === "coffre") {
      const u = s.g.userData, ouv = !dsp;
      if (s.ouvert !== ouv) { s.ouvert = ouv; u.couvercle.rotation.x = ouv ? -1.15 : 0; u.etoiles.forEach(e => { e.visible = !ouv; }); }
      if (!ouv) u.etoiles.forEach((e, i) => { e.position.y = 1.3 + Math.sin(t * 2 + i * 2) * 0.2; e.rotation.y = t * 2; });
    } else if (s.kind === "nid") {
      if (s.ouvert !== !dsp) { s.ouvert = !dsp; s.g.userData.baies.forEach(b => { b.visible = dsp; }); }
    } else if (s.kind === "creature") {
      if (!s.nom && d2 < 70 * 70) preparerCreature(s);
      const vis = dsp && s.modele; if (s.modele) s.modele.visible = !!dsp; s.anneau.visible = !!dsp;
      if (vis) { try { animerModele(s.modele, t + s.x, "repos", 1); } catch (e) { /* rien */ } s.anneau.scale.setScalar(1 + Math.sin(t * 2.4) * 0.06); }
    }
  }
}

// ---------- points de vue (belvédères) ----------
function placerVues() {
  for (const zone of E.monde.zones) {
    const rng = alea(graineDe("vue" + zone.nom));
    let best = null;
    for (let essai = 0; essai < 260; essai++) {
      const p = choisir(zone, rng, { a: 0.25, b: 0.85, libre: 2.2, plat: 0.7, dist: 20 }); if (!p) break;
      const h = H(p.x, p.z); if (!best || h > best.h) best = { x: p.x, z: p.z, h };
      if (essai > 40 && best) break;
    }
    if (!best) continue;
    const g = L.vue(); ajouter(g, best.x, best.z, zone.yaw + PI, best.h);
    E.spec.push({ id: "vue-" + zone.nom, kind: "vue", x: best.x, z: best.z, g, r: 3.4, zone: zone.nom }); poser(best.x, best.z, 10, "vue");
    ajouterObstacles([{ x: best.x, z: best.z, r: 0.7 }]);
  }
}
function vueMaj(t) {
  for (const s of E.spec) if (s.kind === "vue" && s.g.visible && s.g.userData.fan) s.g.userData.fan.rotation.y = Math.sin(t * 2.5) * 0.4;
}
function regarderVue(s) {
  const d = D(), id = s.id; if (!d) return;
  if (!d.vues[id]) {
    d.vues[id] = 1; const p = partie; p.pieces = (p.pieces || 0) + 15;
    try { if (typeof x_decouvrir === "function") x_decouvrir(s.x, s.z, 9); } catch (e) { /* rien */ }
    dire(`Quelle belle vue sur ${s.zone === "pré" ? "le pré" : "la zone « " + s.zone + " »"} ! Tu repères les alentours sur ta carte. (+15 pièces)`, 5200); son("piece"); trouvaille(); sauverPlusTard();
  } else dire("Quelle belle vue ! Tu respires un bon coup.", 3000);
}

// ---------- dresseurs qui défient ----------
function dresseursPlacer() {
  for (const zone of E.monde.zones) {
    const rng = alea(graineDe("dress" + zone.nom));
    const p = choisir(zone, rng, { a: 0.25, b: 0.8, libre: 1.5, plat: 0.9, dist: 24 }); if (!p) continue;
    const nom = NOMS_DRESSEURS[Math.floor(rng() * NOMS_DRESSEURS.length)], cc = COULEURS_DRESSEURS[Math.floor(rng() * COULEURS_DRESSEURS.length)], phr = PHRASES[zone.nom] || ["Un combat ?"];
    const g = new THREE.Group(); let perso;
    try { perso = fabriquerPersonnage(cc[0], cc[1]); } catch (e) { perso = L.mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.7, 8), cc[0], 0, 0.85, 0); }
    g.add(perso);
    const mq = L.marqueur(0xffd23a); mq.position.y = 3.0; g.add(mq);
    ajouter(g, p.x, p.z, rng() * 6.28);
    E.spec.push({ id: "dresseur-" + zone.nom, kind: "dresseur", x: p.x, z: p.z, g, r: 4, zone: zone.nom, nom, phrase: phr[Math.floor(rng() * phr.length)], marqueur: mq, annonce: false });
    poser(p.x, p.z, 8, "dresseur");
    ajouterObstacles([{ x: p.x, z: p.z, r: 0.6 }]);
  }
}
function equipeDresseur(s) {
  const zone = E.monde.zones.find(z => z.nom === s.zone), pool = poolZone(zone), rng = alea(graineDe(s.id) + Math.floor(Date.now() / 60e3));
  const vivants = partie.equipe.filter(c => c.pv > 0).length;
  const n = Math.max(1, Math.min(1 + (zone.niveaux[1] >= 9 ? 1 : 0) + (zone.niveaux[1] >= 14 ? 1 : 0), vivants + (vivants >= 3 ? 0 : 0)));
  const niv = Math.max(zone.niveaux[0], Math.min(zone.niveaux[1] + 3, Math.round(niveauMoyen()) - 1));
  const choisis = [];
  while (choisis.length < n && pool.length > choisis.length) { const nm = pool[Math.floor(rng() * pool.length)]; if (!choisis.includes(nm)) choisis.push(nm); }
  if (!choisis.length) choisis.push(zone.element === "Eau" ? "Ondrel" : "Pousselin");
  return { equipe: choisis.map((nm, i) => { const nv = niv - (n > 1 ? 1 : 0) + i; let forme = nm; try { forme = formeAuNiveau(nm, nv); } catch (e) { /* rien */ } return nouvelleCreature(forme, nv); }), niv, n };
}
function defierDresseur(s) {
  if (typeof etat !== "undefined" && etat !== "pre") return;
  const dsp = dispo(s.id, RESP.dresseur);
  if (balade()) { ouvrirDialogue(s.nom, "Aujourd'hui, on se promène tranquillement ! Quelle belle journée, n'est-ce pas ?", [{ t: "Oui !" }]); return; }
  if (!dsp) { ouvrirDialogue(s.nom, "Merci pour le beau combat ! Je m'entraîne encore un peu. Reviens plus tard pour la revanche.", [{ t: "À bientôt" }]); return; }
  const info = equipeDresseur(s), recompense = 18 + info.niv * 4 * info.n;
  ouvrirDialogue(s.nom, `« ${s.phrase} Un petit combat ? »<br><small>${info.n} créature${info.n > 1 ? "s" : ""} (niveau ${info.niv} environ) · récompense : ${recompense} pièces.</small>`, [
    { t: "On y va !", c: "or", f: () => {
      const dres = { nom: s.nom, phrase: s.phrase, equipe: info.equipe, recompense, insigne: null };
      const zone = E.monde.zones.find(z => z.nom === s.zone);
      try {
        lancerCombatDresseur(dres, (gagne) => {
          if (!gagne) { dire(`${s.nom} : « Bien essayé ! Va te reposer et reviens. »`, 4500); return; }
          marquer(s.id);
          const p = partie; p.pieces = (p.pieces || 0) + recompense;
          const cle = profondeur(zone) >= 2 ? "soinGrand" : "soinPetit"; donnerObjet(cle, 1);
          dire(`${s.nom} : « Bravo, tu gagnes ! » +${recompense} pièces et ${cle === "soinGrand" ? "un grand soin" : "un petit soin"}.`, 5200); trouvaille();
          try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as battu ${s.nom}, un dresseur de la zone « ${s.zone} ».`); } catch (e) { /* rien */ }
        });
      } catch (e) { console.error(e); }
    } },
    { t: "Pas maintenant" },
  ]);
}
function dresseursMaj(t, px, pz, dt) {
  for (const s of E.spec) {
    if (s.kind !== "dresseur" || !s.g.visible) continue;
    const dsp = dispo(s.id, RESP.dresseur), d = Math.hypot(s.x - px, s.z - pz);
    s.marqueur.visible = dsp && !balade(); s.marqueur.position.y = 3.0 + Math.sin(t * 3) * 0.12; s.marqueur.rotation.y = t * 2;
    if (d < 22) { const cible = Math.atan2(px - s.x, pz - s.z); let da = cible - s.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); s.g.rotation.y += da * Math.min(1, dt * 4); }
    if (dsp && !balade() && !s.annonce && d < 14) { s.annonce = true; dire(`${s.nom}, un dresseur, te fait signe : il veut un combat ! (E pour lui parler)`, 4500); }
    if (d > 40) s.annonce = false;
  }
}

// ---------- 3. portes : les zones hautes s'ouvrent avec les rangs d'arène ----------
const rang = cle => { try { return window.areneLigue ? areneLigue.rangDe(cle) : 0; } catch (e) { return 0; } };
const histoireGagnee = () => { try { return !!(partie.histoire && partie.histoire.ligue && partie.histoire.ligue.gagnee); } catch (e) { return false; } };
let COURONNES = ["pre", "port", "carrieres", "dunes", "sapins", "forges", "hauteurs"];   // Codeur 386 : les villages dont on compte la Couronne (monde.profil.couronnes les remplace)
const nbCouronnes = () => COURONNES.filter(c => rang(c) >= 3).length;
function calculerOuvert(nom) {
  const d = D(), P = PORTES[nom]; if (!d || !P) return true;
  if (d.ouvertes[nom]) return true;
  if (balade() || histoireGagnee() || rang(P.cle) >= 3) { d.ouvertes[nom] = 1; sauverPlusTard(); return true; }
  return false;
}
function migrer() {   // une sauvegarde d'avant ce fichier : les zones où la carte montre qu'on est déjà allé restent ouvertes (une seule fois)
  const d = D(); if (!d || d.migre) return;
  d.migre = 1;
  for (const n in PORTES) {
    const z = E.monde.zones.find(zz => zz.nom === n);
    try { if (z && typeof x_connue === "function" && x_connue(z.centre.x, z.centre.z)) d.ouvertes[n] = 1; } catch (e) { /* rien */ }
  }
  try { const pos = partie.pos; if (pos) for (const n in PORTES) { const z = E.monde.zones.find(zz => zz.nom === n); if (z && Math.hypot(pos.x - z.centre.x, pos.z - z.centre.z) < z.rayon) d.ouvertes[n] = 1; } } catch (e) { /* rien */ }
  try { if (partie.vues && partie.vues.some(nm => typeof estMajestueux === "function" && estMajestueux(nm))) d.majOk = 1; } catch (e) { /* rien */ }
  sauverPlusTard();
}
function majestueuxOuvert() {
  const d = D(); if (!d) return true;
  if (d.majOk) return true;
  if (balade() || histoireGagnee() || nbCouronnes() >= COURONNES_MAJESTUEUX) { d.majOk = 1; sauverPlusTard(); return true; }
  return false;
}
function construirePortes() {
  const m = E.monde, sc = E.scene;
  const rocs = []; // positions des rochers de la haie
  for (const nom in PORTES) {
    const zone = m.zones.find(z => z.nom === nom); if (!zone) continue;
    const P = PORTES[nom], B = zone.rayon * ZONE_B;
    const Z = { zone, P, B, nom, ouvert: calculerOuvert(nom), g: null, garde: null, obs: [], rocs: [], yaw: zone.yaw };
    E.portes[nom] = Z; E.ferme[nom] = !Z.ouvert;
    if (Z.ouvert) continue;
    // la barrière : sur le disque, du côté de la maison
    const gx = zone.centre.x + zone.dir.x * (B - 0.5), gz = zone.centre.z + zone.dir.z * (B - 0.5);
    Z.gx = gx; Z.gz = gz;
    let g;
    if (P.decor === "eboulis") g = L.eboulis(P.cou[0], P.cou[1]); else if (P.decor === "pont") g = L.pont(); else g = L.barriere(P.titre);
    ajouter(g, gx, gz, zone.yaw, H(gx, gz) + 0.02); Z.g = g;
    const lo = []; for (let i = -2; i <= 2; i++) { const w = loc({ x: gx, z: gz, yaw: zone.yaw }, i * 2.9, 0); lo.push({ x: w.x, z: w.z, r: 1.7 }); }
    Z.obs = ajouterObstacles(lo);
    // le gardien, à côté
    const w = loc({ x: gx, z: gz, yaw: zone.yaw }, 8.3, 2.2), gg = new THREE.Group();
    let perso; try { perso = fabriquerPersonnage(0x4a8a4a, 0xd0a030); } catch (e) { perso = L.mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.7, 8), 0x4a8a4a, 0, 0.85, 0); }
    gg.add(perso); ajouter(gg, w.x, w.z, zone.yaw + PI);
    Z.garde = gg; E.spec.push({ id: "garde-" + nom, kind: "garde", x: w.x, z: w.z, g: gg, r: 5, zone: nom, porte: Z }); ajouterObstacles([{ x: w.x, z: w.z, r: 0.6 }]);
    // la limite visible : haie / barrière / rochers tout le long du cercle bloqué (sauf devant la barrière de la porte et dans les villages)
    try { Z.lim = construireLimite(Z); } catch (e) { console.error("limite de zone :", e); }
  }
}
// ---------- la limite visible d'une zone fermée (Codeur 309) ----------
// Une seule poignée de maillages instanciés par zone : poteaux + 2 lisses (ou rochers serrés) + panneaux « Zone fermée ».
// Elle suit le cercle où blocage() arrête vraiment le joueur, et s'enfonce dans le sol quand la zone s'ouvre.
const LIMITE_STYLE = {   // décor de la zone -> couleurs (poteau, lisse)
  barriere: { poteau: 0x7a5028, lisse: 0x9a6a38 },
  pont: { poteau: 0x6a4a28, lisse: 0xd8bc78 },     // corde claire
  neige: { poteau: 0x8a6a48, lisse: 0xf0f4f8 },
};
const TEX_LIMITE = {};
function texLimite(l1, l2, cle) {
  l1 = l1 || "Zone fermée"; l2 = l2 === undefined ? "(couronne)" : l2; cle = cle || "zone";
  if (TEX_LIMITE[cle] !== undefined) return TEX_LIMITE[cle] || null;
  try {
    const c = document.createElement("canvas"); c.width = 256; c.height = 96; const x = c.getContext("2d");
    x.fillStyle = "#e8cf9a"; x.fillRect(0, 0, 256, 96); x.strokeStyle = "#a0301e"; x.lineWidth = 8; x.strokeRect(4, 4, 248, 88);
    x.fillStyle = "#7a1e12"; x.font = "bold 34px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(tr(l1), 128, l2 ? 36 : 48); x.font = "bold 26px sans-serif"; if (l2) x.fillText(tr(l2), 128, 68);
    TEX_LIMITE[cle] = new THREE.CanvasTexture(c);
  } catch (e) { TEX_LIMITE[cle] = false; }
  return TEX_LIMITE[cle] || null;
}
function construireLimite(Z) {
  const { zone, P, B } = Z, cx = zone.centre.x, cz = zone.centre.z, rr = B - 0.15;
  const roc = P.decor === "eboulis", pas = roc ? 2.0 : 2.4, n = Math.max(12, Math.ceil(PI * 2 * rr / pas)), da = PI * 2 / n, demi = 8.5 / B;
  const rng = alea(graineDe("limite" + Z.nom)), pts = [];
  for (let i = 0; i < n; i++) {
    const a = i * da, dxa = Math.atan2(Math.sin(a - zone.yaw2), Math.cos(a - zone.yaw2));
    const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    const ok = Math.abs(dxa) >= demi && !dansVillage(x, z, 0.6) && H(x, z) > eau(x, z) - 0.8;
    pts.push({ a, x, z, y: H(x, z), ok });
  }
  const grp = new THREE.Group(); grp.name = "limite-" + Z.nom;
  const st = LIMITE_STYLE[P.decor === "pont" && Z.nom === "neige" ? "neige" : P.decor] || LIMITE_STYLE.barriere;
  const vus = pts.filter(p => p.ok);
  const mk = (geo, mt, nb) => { const im = new THREE.InstancedMesh(geo, mt, Math.max(1, nb)); im.frustumCulled = false; im.count = 0; grp.add(im); return im; };
  const poser = (im, pos, quat, sc, col) => { M4.compose(pos, quat, sc); const k = im.count++; im.setMatrixAt(k, M4); if (col !== undefined) im.setColorAt(k, C3.setHex(col)); };
  const Q0 = new THREE.Quaternion(), U = new THREE.Vector3(), Vd = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0);
  if (roc) {
    const imR = mk(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), vus.length);
    for (const p of vus) {
      const s = 0.85 + rng() * 0.6, ry = rng() * 3, col = (P.cou || [0x8a8e90, 0x777c80])[rng() < 0.5 ? 0 : 1];
      poser(imR, V3.set(p.x, p.y + s * 0.3, p.z), Q4.setFromEuler(new THREE.Euler(ry * 0.4, ry * 2, ry * 0.3)), S3.set(s * 1.5, s * 1.0, s * 1.3), col);
    }
  } else {
    const imP = mk(new THREE.BoxGeometry(0.2, 1.1, 0.2), new THREE.MeshLambertMaterial({ color: st.poteau }), vus.length);
    const imL = mk(new THREE.BoxGeometry(1, 0.1, 0.08), new THREE.MeshLambertMaterial({ color: st.lisse }), vus.length * 2);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n]; if (!p.ok) continue;
      poser(imP, V3.set(p.x, p.y + 0.5, p.z), Q0.identity(), S3.set(1, 1, 1));
      if (!q.ok) continue;
      Vd.set(q.x - p.x, q.y - p.y, q.z - p.z); const len = Vd.length(); Vd.normalize();
      Q4.setFromUnitVectors(AX, Vd);
      for (const h of [0.4, 0.8]) poser(imL, U.set((p.x + q.x) / 2, (p.y + q.y) / 2 + h, (p.z + q.z) / 2), Q4, S3.set(len * 1.02, 1, 1));
    }
  }
  // panneaux : un tous les ~40 m, et un à chaque chemin qui traverse la limite
  const tex = texLimite(), cadence = Math.max(3, Math.round(40 / pas)), enP = [];
  let dernier = -99;
  for (let i = 0; i < n; i++) {
    const p = pts[i]; if (!p.ok) continue;
    const surChemin = distChemin(p.x, p.z) < 2.5;
    if ((i % cadence === 0 && i - dernier >= 4) || (surChemin && i - dernier >= 6)) { enP.push(p); dernier = i; }
  }
  if (enP.length) {
    const imS = mk(new THREE.BoxGeometry(0.12, 1.9, 0.12), new THREE.MeshLambertMaterial({ color: 0x5a3a20 }), enP.length);
    const imB = mk(new THREE.PlaneGeometry(1.7, 0.64), tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ color: 0xe8cf9a, side: THREE.DoubleSide }), enP.length);
    for (const p of enP) {
      const nx = Math.cos(p.a), nz = Math.sin(p.a), px = p.x - nx * 0.3, pz = p.z - nz * 0.3, y = H(px, pz);
      poser(imS, V3.set(px, y + 0.95, pz), Q0.identity(), S3.set(1, 1, 1));
      poser(imB, V3.set(px + nx * 0.1, y + 1.55, pz + nz * 0.1), Q4.setFromAxisAngle(AXE, Math.atan2(nx, nz)), S3.set(1, 1, 1));
    }
  }
  grp.children.forEach(im => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  E.scene.add(grp);
  return grp;
}

// ---------- le bord du monde : une barrière basse tout le long du carré où deplacer() arrête le joueur (taille - 3) ----------
// Sur la terre seulement (la mer est déjà un bord visible). Affichée seulement quand on est à moins de 90 m du bord.
function construireBordMonde() {
  const m = E.monde, T = (m.taille || 400) - 3 + 0.35, pas = 2.6, n = Math.ceil(T * 2 / pas);
  const pts = [];   // quatre côtés, dans l'ordre
  for (let c = 0; c < 4; c++) for (let i = 0; i < n; i++) {
    const u = -T + i * (T * 2 / n), x = c === 0 ? u : c === 1 ? T : c === 2 ? -u : -T, z = c === 0 ? -T : c === 1 ? u : c === 2 ? T : -u;
    pts.push({ x, z, y: H(x, z), ok: H(x, z) > eau(x, z) - 0.8 && !m.dansLEau(x, z), coin: i === n - 1 });
  }
  const N = pts.length, grp = new THREE.Group(); grp.name = "bord-du-monde";
  const nbOk = pts.filter(p => p.ok).length; if (!nbOk) return null;
  const mk = (geo, mt, nb) => { const im = new THREE.InstancedMesh(geo, mt, Math.max(1, nb)); im.frustumCulled = false; im.count = 0; grp.add(im); return im; };
  const poser = (im, pos, quat, sc) => { M4.compose(pos, quat, sc); im.setMatrixAt(im.count++, M4); };
  const imP = mk(new THREE.BoxGeometry(0.2, 1.1, 0.2), new THREE.MeshLambertMaterial({ color: 0x7a5028 }), nbOk);
  const imL = mk(new THREE.BoxGeometry(1, 0.1, 0.08), new THREE.MeshLambertMaterial({ color: 0x9a6a38 }), nbOk * 2);
  const Q0 = new THREE.Quaternion(), U = new THREE.Vector3(), Vd = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0), enP = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], q = pts[(i + 1) % N]; if (!p.ok) continue;
    poser(imP, V3.set(p.x, p.y + 0.5, p.z), Q0.identity(), S3.set(1, 1, 1));
    if (i % 22 === 5) enP.push(p);
    if (!q.ok || p.coin) continue;
    Vd.set(q.x - p.x, q.y - p.y, q.z - p.z); const len = Vd.length(); Vd.normalize(); Q4.setFromUnitVectors(AX, Vd);
    for (const h of [0.4, 0.8]) poser(imL, U.set((p.x + q.x) / 2, (p.y + q.y) / 2 + h, (p.z + q.z) / 2), Q4, S3.set(len * 1.02, 1, 1));
  }
  if (enP.length) {
    const tex = texLimite("Bout du monde", "Fais demi-tour !", "bord");
    const imS = mk(new THREE.BoxGeometry(0.12, 1.9, 0.12), new THREE.MeshLambertMaterial({ color: 0x5a3a20 }), enP.length);
    const imB = mk(new THREE.PlaneGeometry(1.7, 0.64), tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ color: 0xe8cf9a, side: THREE.DoubleSide }), enP.length);
    for (const p of enP) {
      const ix = Math.abs(p.x) > Math.abs(p.z) ? -Math.sign(p.x) : 0, iz = ix ? 0 : -Math.sign(p.z), px = p.x + ix * 0.3, pz = p.z + iz * 0.3;   // vers l'intérieur
      poser(imS, V3.set(px, p.y + 0.95, pz), Q0.identity(), S3.set(1, 1, 1));
      poser(imB, V3.set(px + ix * 0.1, p.y + 1.55, pz + iz * 0.1), Q4.setFromAxisAngle(AXE, Math.atan2(ix, iz)), S3.set(1, 1, 1));
    }
  }
  grp.children.forEach(im => { im.instanceMatrix.needsUpdate = true; });
  grp.visible = false; E.scene.add(grp);
  return grp;
}
function blocage(x, z) {
  for (const n in E.ferme) {
    if (!E.ferme[n]) continue;
    const Z = E.portes[n];
    if (Math.hypot(x - Z.zone.centre.x, z - Z.zone.centre.z) < Z.B && !dansVillage(x, z, 0)) return true;
  }
  return false;
}
function nomRang(n) { return ["aucun rang", "Pousse", "Rameau", "Couronne"][Math.max(0, Math.min(3, n))]; }
function parlerGarde(s) {
  const Z = s.porte, P = Z.P, r = rang(P.cle), v = NOM_VILLAGE[P.cle];
  const txt = `Je suis ${P.garde}, ${P.metier}. Ici, c'est fermé pour l'instant : le chemin est rude et les créatures de « ${Z.nom} » sont fortes.<br><br>
    Reviens quand tu auras <b>la Couronne du ${v}</b>, et je te laisserai passer avec plaisir !<br><small>Ton rang dans ce village : ${nomRang(r)}${r >= 1 && r < 3 ? " (continue, tu y es presque)" : r === 0 ? " (va voir l'arène du village)" : ""}.</small>`;
  ouvrirDialogue(P.garde, txt, [{ t: "D'accord, merci !" }]);
}
function ouvrirPorte(Z) {
  E.ferme[Z.nom] = false; Z.ouvert = true; Z.anim = 0;
  for (const o of Z.obs) o.r = -0.6;
  if (Z.garde) { const s = E.spec.find(q => q.id === "garde-" + Z.nom); if (s) s.libere = true; }
}
function portesMaj(t, dt, px, pz) {
  E.tFerme -= dt;
  if (E.tFerme <= 0) {
    E.tFerme = 0.6;
    for (const n in E.portes) {
      const Z = E.portes[n]; if (Z.ouvert) continue;
      const dedans = Math.hypot(px - Z.zone.centre.x, pz - Z.zone.centre.z) < Z.B - 2 && !dansVillage(px, pz, 0);
      if (dedans) { const d = D(); if (d) { d.ouvertes[n] = 1; sauverPlusTard(); } }   // déjà dans la zone (téléportation, sauvegarde) : elle est à toi
      if (calculerOuvert(n)) {
        ouvrirPorte(Z);
        if (Math.hypot(px - Z.zone.centre.x, pz - Z.zone.centre.z) < Z.zone.rayon + 90) dire(`Le gardien te laisse passer : « ${n} » est ouverte !`, 4500);
        else dire(`Une nouvelle zone s'ouvre : « ${n} » !`, 4500);
        son("piece"); trouvaille();
      } else if (Math.hypot(px - Z.zone.centre.x, pz - Z.zone.centre.z) < Z.B + 2.2 && !dansVillage(px, pz, 0) && t - E.tMsgBloque > 14) {
        E.tMsgBloque = t;
        const pres = Z.gx !== undefined && Math.hypot(px - Z.gx, pz - Z.gz) < 14;
        dire(`Zone fermée : il faut la Couronne du ${NOM_VILLAGE[Z.P.cle]} (gagne 6 matchs à son arène).` + (pres ? " Le gardien t'expliquera (E)." : ""), 5200);
      }
    }
  }
  // barrières de zone : pas dessinées (30 000 triangles en tout) quand le joueur est à plus de 135 m de l'anneau (poteaux de 1 m : invisibles à cette distance)
  E.tLim = (E.tLim || 0) - dt;
  if (E.tLim <= 0) {
    E.tLim = 0.4;
    for (const n in E.portes) {
      const Z = E.portes[n]; if (!Z.lim || Z.fini) continue;
      Z.lim.visible = Math.abs(Math.hypot(px - Z.zone.centre.x, pz - Z.zone.centre.z) - Z.B) < 135;
    }
  }
  if (E.bord) E.bord.visible = Math.max(Math.abs(px), Math.abs(pz)) > (E.monde.taille || 400) - 90;
  for (const n in E.portes) {   // la barrière s'efface doucement une fois la zone ouverte
    const Z = E.portes[n]; if (!Z.ouvert || Z.anim === undefined || Z.fini) continue;
    Z.anim += dt; const k = Math.max(0, 1 - Z.anim / 2.2);
    if (Z.g) { Z.g.scale.y = Math.max(0.001, k); if (k <= 0) Z.g.visible = false; }
    if (Z.lim) { Z.lim.position.y = -2.6 * (1 - k); if (k <= 0) Z.lim.visible = false; }
    if (k <= 0) Z.fini = true;
  }
  for (const s of E.spec) if (s.kind === "garde" && s.g.visible) {
    const d = Math.hypot(s.x - px, s.z - pz);
    if (d < 20) { const c = Math.atan2(px - s.x, pz - s.z); let da = c - s.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); s.g.rotation.y += da * Math.min(1, dt * 4); }
    const fan = Z_fan(s.porte); if (fan) fan.forEach((f, i) => { f.rotation.z = Math.sin(t * 4 + i) * 0.25; });
  }
}
function Z_fan(Z) { return Z && Z.g && Z.g.userData ? Z.g.userData.fan : null; }

// ---------- fenêtre de dialogue simple ----------
function fermerDialogue() {
  if (E.dialogue) { E.dialogue.remove(); E.dialogue = null; try { if (typeof etat !== "undefined" && etat === "carte" && E.etatDialogue) etat = "pre"; } catch (e) { /* rien */ } E.etatDialogue = false; }
}
function ouvrirDialogue(titre, html, boutons) {
  if (typeof document === "undefined") return;
  try { if (typeof etat !== "undefined" && etat !== "pre") return; } catch (e) { return; }
  fermerDialogue();
  const fond = document.createElement("div");
  fond.style.cssText = "position:fixed;inset:0;background:rgba(10,15,25,.45);z-index:45;display:flex;align-items:center;justify-content:center;padding:12px";
  const bo = document.createElement("div");
  bo.style.cssText = "max-width:440px;width:100%;background:#fff8e6;border:4px solid #c9a24a;border-radius:18px;padding:16px 18px;font:17px/1.4 sans-serif;color:#3a2a14;box-shadow:0 6px 22px rgba(0,0,0,.45)";
  const h = document.createElement("div"); h.style.cssText = "font:bold 22px sans-serif;margin-bottom:8px"; h.textContent = titre; bo.appendChild(h);
  const p = document.createElement("div"); p.innerHTML = html; bo.appendChild(p);
  const ligne = document.createElement("div"); ligne.style.cssText = "display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"; bo.appendChild(ligne);
  (boutons || []).forEach(b => {
    const bt = document.createElement("button"); bt.textContent = b.t;
    bt.style.cssText = "flex:1;min-width:120px;padding:10px 14px;font:bold 17px sans-serif;border:3px solid " + (b.c === "or" ? "#b8862a" : "#8a7a5a") + ";border-radius:12px;background:" + (b.c === "or" ? "#ffd23a" : "#f0e6c8") + ";color:#3a2a14;cursor:pointer";
    bt.onclick = () => { fermerDialogue(); if (b.f) setTimeout(b.f, 30); };
    ligne.appendChild(bt);
  });
  fond.appendChild(bo); document.body.appendChild(fond); E.dialogue = fond;
  try { etat = "carte"; E.etatDialogue = true; } catch (e) { /* rien */ }
}
if (typeof window !== "undefined") window.addEventListener("keydown", e => { if (E.dialogue && (e.key === "Escape")) { fermerDialogue(); e.stopPropagation(); } }, true);

// ---------- l'invite « E » (enveloppe de objetProche) ----------
function proche(pos) {
  if (!E.init) return null;
  let best = null, bd = 1e9;
  for (const s of E.spec) {
    if (!s.g.visible) continue;
    const d = Math.hypot(s.x - pos.x, s.z - pos.z);
    if (d > s.r || d >= bd) continue;
    let texte = null, faire = null;
    if (s.kind === "coffre") { if (!dispo(s.id, RESP.coffre)) continue; texte = "Ouvrir le coffre (E)"; faire = () => ouvrirCoffre(s); }
    else if (s.kind === "nid") { if (!dispo(s.id, RESP.nid)) continue; texte = "Regarder dans le nid (E)"; faire = () => ouvrirNid(s); }
    else if (s.kind === "creature") { if (!s.nom || s.nom === "-" || !s.modele || !dispo(s.id, RESP.creature)) continue; texte = `Approcher la créature rare (E)`; faire = () => lancerCreature(s); }
    else if (s.kind === "vue") { texte = "Admirer la vue (E)"; faire = () => regarderVue(s); }
    else if (s.kind === "dresseur") { texte = `Parler à ${s.nom} (E)`; faire = () => defierDresseur(s); }
    else if (s.kind === "garde") { texte = s.libere ? `Saluer ${s.porte.P.garde} (E)` : `Parler à ${s.porte.P.garde} (E)`; faire = () => (s.libere ? ouvrirDialogue(s.porte.P.garde, "Bravo, tu as la Couronne ! Le passage est libre : bonne route, et fais attention là-bas !", [{ t: "Merci !" }]) : parlerGarde(s)); }
    if (texte) { best = { texte, faire }; bd = d; }
  }
  return best;
}

// ---------- boucle ----------
let derniereT = 0;
function maj(dt, t, pos) {
  if (!E.init) return;
  const px = pos.x, pz = pos.z; E.t = t; E.pos.x = px; E.pos.z = pz;
  try {
    majObjets(t, px, pz); majLieux(t, px, pz); specialsMaj(t, px, pz); vueMaj(t); dresseursMaj(t, px, pz, dt); portesMaj(t, dt, px, pz);
  } catch (e) { if (!E.erreurVue) { E.erreurVue = true; console.error("monde-plus :", e); } }
  if (E.tSauve > 0) { E.tSauve -= dt; if (E.tSauve <= 0 && E.sale) { E.sale = false; try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } } }
}

// ---------- mise en route ----------
// Codeur 386 : un monde « profil » (monde.profil, voir CONCEPTION-MONDES.md) donne ses propres listes ; sans profil, rien ne change (monde 1).
//   monde.profil.portes = { zone: { cle, decor, garde, metier, cou, titre } } (comme PORTES) ; .lieux = [ comme LIEUX ] ; .phrases = { zone: [phrases] } ;
//   .nomsVillages = { cle: "village des ..." } ; .couronnes = [ cles de villages ]. Une clé absente du profil = liste vide (pas de portes, pas de lieux...).
function lireProfil(monde) {
  const P = monde && monde.profil; if (!P) return;
  PORTES = P.portes || {}; LIEUX = P.lieux || []; PHRASES = P.phrases || {}; NOM_VILLAGE = P.nomsVillages || {}; COURONNES = P.couronnes || [];
}
function init(scene, monde) {
  if (E.init) return;
  E.scene = scene; E.monde = monde;
  lireProfil(monde);
  for (const z of monde.zones) z.yaw2 = Math.atan2(z.dir.z, z.dir.x);   // angle de la direction vers la maison (repère x, z) pour la haie
  D(); migrer();
  // Codeur 309 : les gardes de la côte (monde.js, { eau: true }, posés au trait de côte de MARÉE HAUTE) arrêtaient le joueur
  // jusqu'à 18 m avant l'eau visible (l'estran découvert à marée basse, les flaques). L'eau profonde est déjà gardée par
  // peutAller() / dansLEau() : on les neutralise ici, après la pose du décor (leur rôle dans la génération du monde reste le même).
  try {
    if (typeof monde.rivageZ === "function") for (const ob of monde.obstacles) if (ob.eau && ob.r > 0 && ob.z > monde.rivageZ(ob.x) - 0.4) { ob.r = -0.5; ob.estran = true; }
  } catch (e) { /* rien */ }
  const chemins = typeof x_chemins !== "undefined" ? x_chemins : [];
  try { for (const o of (typeof x_objets !== "undefined" ? x_objets : [])) poser(o.x, o.z, 5, "ancien"); } catch (e) { /* rien */ }
  try { E.bord = construireBordMonde(); } catch (e) { console.error("bord du monde :", e); }
  construirePortes();        // d'abord : les zones fermées ne reçoivent pas d'objets sur le chemin
  construireLieux();
  placerVues();
  dresseursPlacer();
  // coffres et nids cachés en plus des lieux : un de chaque par zone, loin du centre
  for (const zone of monde.zones) {
    const rng = alea(graineDe("cach" + zone.nom));
    const pc = choisir(zone, rng, { a: 0.45, b: 0.9, libre: 1.5, plat: 1.0, dist: 22 });
    if (pc) creerSpecial("coffre", "cache-" + zone.nom, pc.x, pc.z, zone, { yaw: rng() * 6 });
    const pn = choisir(zone, rng, { a: 0.15, b: 0.85, libre: 1.5, plat: 1.0, dist: 22 });
    if (pn) creerSpecial("nid", "nid-" + zone.nom, pn.x, pn.z, zone);
  }
  placerObjets();
  construireObjets();
  try { if (typeof reconstruireGrille === "function") reconstruireGrille(); } catch (e) { /* rien */ }
  E.init = true; majObjets(0, 1e5, 1e5);
  window.MONDE_PLUS = { etat: E, dispo, proche, poolZone, LIEUX, PORTES, RESP, blocage, nbCouronnes, majestueuxOuvert, ouvrirDialogue, fermerDialogue, rang, calculerOuvert };
}

// ---------- on se branche sur les fonctions du jeu (sans toucher à leurs fichiers) ----------
function envelopper() {
  if (typeof initExploration === "function") { const o = initExploration; window.initExploration = function (scene, monde) { const r = o.apply(this, arguments); try { init(scene, monde); } catch (e) { console.error("monde-plus init :", e); } return r; }; }
  if (typeof majExploration === "function") { const o = majExploration; window.majExploration = function (dt, t, pos) { o.apply(this, arguments); maj(dt, t, pos); }; }
  if (typeof objetProche === "function") { const o = objetProche; window.objetProche = function (pos) { const a = proche(pos); return a || o.apply(this, arguments); }; }
  if (typeof peutAller === "function") { const o = peutAller; window.peutAller = function (mode, x, z) { if (E.init && blocage(x, z)) return false; return o.apply(this, arguments); }; }
  if (typeof s_tirerMajestueux === "function") { const o = s_tirerMajestueux; window.s_tirerMajestueux = function () { if (E.init && !majestueuxOuvert()) return null; return o.apply(this, arguments); }; }
  if (typeof lieuxDessiner === "function") {
    const o = lieuxDessiner;
    window.lieuxDessiner = function (g, versPx, r, avecLettre) {
      o.apply(this, arguments);
      try {
        const d = D(); if (!d || !E.init) return;
        for (const l of E.lieux) if (d.lieux[l.id]) {
          const q = versPx(l.x, l.z); if (!q) continue;
          g.save(); g.fillStyle = "#ffe066"; g.strokeStyle = "#000"; g.lineWidth = avecLettre ? 2 : 1.5; g.beginPath();
          for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.5 : r * 1.1; g.lineTo(q[0] + Math.cos(a) * rr, q[1] + Math.sin(a) * rr); }
          g.closePath(); g.fill(); g.stroke();
          if (avecLettre) { g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "rgba(20,25,35,.9)"; g.strokeText(l.nom, q[0], q[1] + r * 2 + 4); g.fillStyle = "#fff0a0"; g.fillText(l.nom, q[0], q[1] + r * 2 + 4); }
          g.restore();
        }
      } catch (e) { /* rien */ }
    };
  }
}
envelopper();
})();
