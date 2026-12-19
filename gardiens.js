// gardiens.js : la suite de l'histoire « Les gardiens de la nature » (6 quêtes avec Prune), après la victoire à la grande ligue.
// Aucun combat : tout se joue en Balade comme en Aventure.
//   1. Nettoyer la plage (8 déchets)          4. Replanter au bord de l'étang (5 jeunes arbres)
//   2. Recenser 3 créatures rares (les voir)  5. Libérer une créature prise dans un vieux filet, la ramener à la vétérinaire
//   3. Aider les oiseaux migrateurs (3 points) 6. La fête des gardiens au village du pré (titre, badge, trophée, journal)
//
// INTERFACE (globales) :
//   majGardiens(dt, t, joueurPos)   à appeler à chaque image (très léger : tout est vérifié 2 fois par seconde).
//   gardiensProche(joueurPos)       null, ou {texte, faire} pour l'invite « Appuie sur E ».
//   gardiensObjectif()              null, ou {titre, texte, a, t, quete} : l'objectif du moment (panneau Objectifs).
//   gardiensPanneau(boite)          ajoute la section « Les gardiens de la nature » au panneau Objectifs.
// DONNÉES : partie.gardiens = { etape (0 à 6), intro (le dialogue de l'étape a été dit), pris[] (ids faits dans l'étape),
//   poses{eau[], arbres[]} (restent visibles), suit (la créature du filet te suit), fini }.
// Rendu : 4 objets au plus (déchets, points d'eau et mangeoires, jeunes arbres, filet), chacun en UN maillage fusionné
//   (couleurs par sommet, un seul matériau partagé) ; la créature du filet est le modèle habituel de modeles.js.
(function () {
"use strict";

function g_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function g_etat() { try { return etat; } catch (e) { return "pre"; } }
function g_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function g_eau(x, z) { try { return monde.dansLEau(x, z); } catch (e) { return false; } }
function g_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function g_sauver() { g_sauf(() => sauver()); }
function g_msg(t, ms) { g_sauf(() => messageTemporaire(t, ms || 3500)); }
const PRUNE = "Prune";

// ---------- les emplacements (toujours les mêmes) ----------
function g_alea(graine) { let s = graine; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
// seulement l'eau compte : les arbres et les maisons arrivent peu à peu au chargement, et les emplacements doivent être
// les mêmes à chaque lancement du jeu
function g_libre(x, z) { return !g_eau(x, z) && !g_eau(x + 1, z) && !g_eau(x, z + 1) && !g_eau(x - 1, z) && !g_eau(x, z - 1); }
function g_pointLibre(x, z, pris, dmin) {
  for (let r = 0; r < 30; r += 1.5) for (let k = 0; k < 8; k++) {
    const a = k * 0.785 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    if (g_libre(px, pz) && !pris.some(q => Math.hypot(q.x - px, q.z - pz) < dmin)) return { x: px, z: pz };
  }
  return { x, z };
}
// points de terre ferme tout près de l'eau, autour d'un centre (n points écartés d'au moins dmin)
function g_rives(cx, cz, rmax, n, dmin, depart) {
  const cand = [];
  for (let a = 0; a < 6.283; a += 0.2618) for (let r = 4; r <= rmax; r += 2) {
    const x = cx + Math.cos(a + depart) * r, z = cz + Math.sin(a + depart) * r;
    if (!g_libre(x, z)) continue;
    let eauProche = false;
    for (let k = 0; k < 8 && !eauProche; k++) eauProche = g_eau(x + Math.cos(k * 0.785) * 3.5, z + Math.sin(k * 0.785) * 3.5);
    if (eauProche) cand.push({ x, z });
  }
  const out = [];
  for (const c of cand) if (out.length < n && !out.some(q => Math.hypot(q.x - c.x, q.z - c.z) < dmin)) out.push(c);
  for (let i = 0; out.length < n; i++) out.push(g_pointLibre(cx + i * 7, cz + 12, out, dmin));
  return out;
}
const ETANG = { x: -63, z: 180 }, PLAGE = { x: 36, z: 351 }, PRE = { x: 0, z: -3 };
let SP = null;   // emplacements, calculés une fois le monde construit
function g_spots() {
  if (SP) return SP;
  // POSITIONS FIXES (identiques à chaque partie), vérifiées contre les vrais décors et villages après chargement complet :
  // au moins 3,5 m de tout arbre, maison, rocher ou autre obstacle, hors de l'eau, hors des villages (marge 3,5 m).
  const D = [[68, 344], [62, 364], [40, 358], [7, 363], [23, 348], [15, 332], [32, 316], [46, 332]];
  const dech = D.map((p, i) => ({ id: i, x: p[0], z: p[1], forme: i % 4, ang: (i * 2.3 + 0.7) % 6.28 }));
  const eau = [
    { id: 0, x: 33, z: -32, type: "eau", lieu: "au pré" },
    { id: 1, x: -84, z: 202, type: "mangeoire", lieu: "à l'étang" },
    { id: 2, x: 28, z: 361, type: "eau", lieu: "à la plage" },
  ];
  const PL = [[-38, 172], [-46, 199], [-52, 208], [-70, 214], [-69, 228]];
  const plant = PL.map((p, i) => ({ id: i, x: p[0], z: p[1], type: i % 2 ? "roseau" : "arbre" }));
  const rf = { x: -85, z: 174 };   // le filet : de l'autre côté de l'étang
  const veto = (monde.villages || []).find(v => v.nom === "village des dunes") || { x: 112, z: 72 };
  SP = { dech, eau, plant, filet: { x: rf.x, z: rf.z }, veto: { x: veto.x - 8.5 + 3, z: veto.z + 8.5 + 3 } };
  return SP;
}

// ---------- maillages fusionnés (couleurs par sommet) ----------
const GEO = {};
let MAT = null;
function g_mat() { return MAT || (MAT = new THREE.MeshLambertMaterial({ vertexColors: true })); }
function g_geo(cle, f) { return GEO[cle] || (GEO[cle] = f()); }
const BOITE = (w, h, d) => g_geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const CYL = (r1, r2, h, n) => g_geo(`c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
const CONE = (r, h, n) => g_geo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
const SPH = (r) => g_geo(`s${r}`, () => new THREE.SphereGeometry(r, 7, 5));
// liste de pièces {g, c, x, y, z, rx, ry, rz, sx, sy, sz} -> un seul Mesh
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _col = new THREE.Color();
function g_fusion(pieces) {
  if (!pieces.length) return null;
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const p of pieces) {
    _e.set(p.rx || 0, p.ry || 0, p.rz || 0); _q.setFromEuler(_e);
    _m4.compose(_p.set(p.x, p.y, p.z), _q, _s.set(p.sx || 1, p.sy || 1, p.sz || 1));
    _col.set(p.c);
    const a = p.g.attributes.position, b = p.g.attributes.normal, n = a.count, v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(_m4); pos[(ov + i) * 3] = v.x; pos[(ov + i) * 3 + 1] = v.y; pos[(ov + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(b, i).transformDirection(_m4); nor[(ov + i) * 3] = v.x; nor[(ov + i) * 3 + 1] = v.y; nor[(ov + i) * 3 + 2] = v.z;
      col[(ov + i) * 3] = _col.r; col[(ov + i) * 3 + 1] = _col.g; col[(ov + i) * 3 + 2] = _col.b;
    }
    for (let i = 0; i < p.g.index.count; i++) idx[oi + i] = p.g.index.array[i] + ov;
    ov += n; oi += p.g.index.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, g_mat()); m.frustumCulled = true;
  return m;
}
function P(g, c, x, y, z, o) { return Object.assign({ g, c, x, y, z }, o || {}); }
// pièces d'un déchet (comme ceux du village, en plus gros)
function g_dechet(pi, s) {
  const x = s.x, z = s.z, y = g_sol(x, z), k = 1.9;
  if (s.forme === 0) { pi.push(P(CYL(0.09, 0.09, 0.4, 7), 0x4aa0d8, x, y + 0.12 * k, z, { rz: 1.45, ry: s.ang, sx: k, sy: k, sz: k })); }
  else if (s.forme === 1) { pi.push(P(BOITE(0.38, 0.03, 0.28), 0xffffff, x, y + 0.06, z, { ry: s.ang, sx: k, sy: k, sz: k }), P(BOITE(0.2, 0.035, 0.14), 0xe8e0a0, x, y + 0.1, z, { ry: s.ang, sx: k, sy: k, sz: k })); }
  else if (s.forme === 2) { pi.push(P(CYL(0.1, 0.1, 0.22, 8), 0xd8443a, x, y + 0.11 * k, z, { sx: k, sy: k, sz: k })); }
  else { pi.push(P(SPH(0.2), 0xe8e0c0, x, y + 0.2, z, { sx: k, sy: k * 0.55, sz: k * 1.2, ry: s.ang })); }
}
// un marqueur : petit piquet avec un fanion jaune bien visible
function g_marqueur(pi, x, z, couleur) {
  const y = g_sol(x, z);
  pi.push(P(CYL(0.05, 0.05, 1.4, 5), 0x7a5a3a, x, y + 0.7, z), P(BOITE(0.5, 0.3, 0.04), couleur || 0xf2c94c, x + 0.27, y + 1.2, z));
}
function g_pointEau(pi, s) {
  const x = s.x, z = s.z, y = g_sol(x, z);
  if (s.type === "eau") {   // une vasque en pierre avec de l'eau
    pi.push(P(CYL(0.55, 0.65, 0.3, 10), 0x9a9a92, x, y + 0.15, z), P(CYL(0.46, 0.46, 0.04, 10), 0x5ab4e8, x, y + 0.3, z));
  } else {                  // mangeoire sur un poteau
    pi.push(P(CYL(0.05, 0.05, 1.5, 5), 0x6a4a2a, x, y + 0.75, z), P(BOITE(0.7, 0.08, 0.5), 0xc89a62, x, y + 1.5, z), P(BOITE(0.7, 0.14, 0.04), 0xb88a52, x, y + 1.58, z + 0.23), P(BOITE(0.7, 0.14, 0.04), 0xb88a52, x, y + 1.58, z - 0.23), P(BOITE(0.55, 0.05, 0.3), 0xe8c860, x, y + 1.55, z));
  }
}
function g_jeunePlante(pi, s) {
  const x = s.x, z = s.z, y = g_sol(x, z);
  if (s.type === "arbre") pi.push(P(CYL(0.05, 0.07, 0.9, 5), 0x7a5a3a, x, y + 0.45, z), P(CONE(0.42, 0.9, 6), 0x3f9a45, x, y + 1.15, z), P(CONE(0.3, 0.6, 6), 0x52ad52, x, y + 1.6, z));
  else for (let i = 0; i < 4; i++) { const a = i * 1.7, dx = Math.cos(a) * 0.18, dz = Math.sin(a) * 0.18; pi.push(P(CYL(0.025, 0.03, 1.3 - i * 0.12, 4), 0x6aa84a, x + dx, y + 0.6, z + dz, { rz: dx * 0.8, rx: -dz * 0.8 }), P(CYL(0.05, 0.05, 0.22, 5), 0x7a5a30, x + dx * 1.2, y + 1.25 - i * 0.12, z + dz * 1.2)); }
}
function g_filet(pi, f) {
  const x = f.x, z = f.z, y = g_sol(x, z);
  for (let i = -3; i <= 3; i++) {
    pi.push(P(BOITE(2.2, 0.03, 0.05), 0x6f8a6a, x, y + 0.45 - Math.abs(i) * 0.02, z + i * 0.3, { ry: 0.2 }), P(BOITE(0.05, 0.03, 2.2), 0x6f8a6a, x + i * 0.3, y + 0.45 - Math.abs(i) * 0.02, z, { ry: 0.2 }));
  }
  pi.push(P(SPH(0.12), 0xe8a030, x + 1.1, y + 0.2, z + 0.6), P(SPH(0.12), 0xe8a030, x - 1.1, y + 0.2, z - 0.7), P(BOITE(0.9, 0.05, 0.12), 0x6f8a6a, x + 1.2, y + 0.1, z - 1.0, { ry: 0.7 }));
}

// ---------- état de la partie ----------
function g_init() {
  const p = g_partie(); if (!p) return null;
  const g = p.gardiens && typeof p.gardiens === "object" ? p.gardiens : (p.gardiens = {});
  if (typeof g.etape !== "number") g.etape = 0;
  g.ouvert = g.ouvert === true; g.intro = !!g.intro; g.suit = !!g.suit; g.fini = !!g.fini;
  // identifiants connus seulement (entiers, sans doublon) : déchets 0-7 (étape 0), points d'eau 0-2 (étape 2), plantations 0-4 (étape 3)
  const bons = (t, n) => Array.isArray(t) ? t.filter((v, i) => Number.isInteger(v) && v >= 0 && v < n && t.indexOf(v) === i) : [];
  g.pris = bons(g.pris, [8, 0, 3, 5, 0, 0][g.etape] || 0);
  if (!g.poses || typeof g.poses !== "object") g.poses = {};
  g.poses.eau = bons(g.poses.eau, 3);
  g.poses.arbres = bons(g.poses.arbres, 5);
  return g;
}
// la suite est ouverte : ligue gagnée (Aventure), ou, en Balade (où la ligue est impossible), 12 panneaux nature lus
// ou 60 créatures différentes vues (le premier atteint) ; une fois ouverte en Balade, elle le reste (partie.gardiens.ouvert)
function g_ligue(p) { return !!(p && ((p.histoire && p.histoire.ligue && p.histoire.ligue.gagnee) || (p.gardiens && p.gardiens.ouvert === true))); }
function g_nbVues(p) { const v = p && p.vues; return !v ? 0 : Array.isArray(v) ? new Set(v).size : Object.keys(v).filter(k => v[k]).length; }
function g_balade() { try { return typeof enBalade === "function" && enBalade(); } catch (e) { return false; } }
function g_ouvrirBalade(p) {
  if (g_ligue(p) || !g_balade()) return;
  let np = 0; try { np = typeof panneauxLus === "function" ? panneauxLus(p) : 0; } catch (e) { np = 0; }
  const nm = typeof NB_PANNEAUX_NATURE === "number" ? NB_PANNEAUX_NATURE : 12;
  if (np < nm && g_nbVues(p) < 60) return;
  if (!p.gardiens || typeof p.gardiens !== "object") p.gardiens = {};
  p.gardiens.ouvert = true; g_init(); g_sauver();
  g_msg("Prune : « Tu connais bien la nature ! J'ai des missions pour toi. »", 6000);
}
// les créatures rares (à deux éléments) déjà vues, sur 3 demandées
function g_raresVues(p) {
  let n = 0; const vues = p.vues || {};
  try { for (const c of CREATURES) if (c.rare2 && (Array.isArray(vues) ? vues.includes(c.nom) : vues[c.nom])) n++; } catch (e) { /* rien */ }
  return n;
}
function g_saison() { try { return typeof saisonActuelle === "function" ? saisonActuelle() : "printemps"; } catch (e) { return "printemps"; } }

// les 6 quêtes : pas() -> [fait, total] ; debut / fin = dialogues ; prime = récompense ; fait = un fait vrai
const QUETES = [
  { id: "plage", titre: "Nettoyer la plage", obj: "Ramasser les 8 déchets sur la plage (touche E près de chacun).",
    debut: ["Ah, tu es là ! Je t'attendais. Une bonne nouvelle : le monde a besoin de gardiennes et de gardiens de la nature, et je pense à toi.",
      "On commence en douceur. Des déchets se sont posés sur la plage : bouteilles, papiers, boîtes. Tu veux bien les ramasser ?"],
    fin: ["Quelle belle plage toute propre ! Écoute ce petit secret : des oiseaux de mer prennent parfois des bouts de plastique pour de la nourriture.", "Chaque déchet ramassé, c'est un danger en moins pour les animaux. Merci ! Dans la vraie vie, on met des gants et on demande à un adulte."],
    pas: (g, p) => [Math.min(g.pris.length, 8), 8], prime: { pieces: 80, paniers: 3 },
    journal: "Tu as nettoyé la plage avec Prune." },
  { id: "rares", titre: "Recenser les créatures rares", obj: "Voir 3 créatures rares différentes (étoilées). Tu peux juste les observer, sans rien attraper.",
    debut: ["Deuxième mission : le recensement ! Ça veut dire compter les animaux pour savoir qui a besoin d'aide.", "Cherche 3 créatures rares différentes. Elles sont timides : regarde-les de loin, doucement. Pas besoin de les attraper, et en Balade tranquille, tu peux les observer avec E."],
    fin: ["Trois créatures rares dans mon carnet ! Les scientifiques font ça pour de vrai : compter et observer de loin aide à protéger les espèces qui sont peu nombreuses.", "Regarder sans déranger, c'est déjà un beau geste."],
    pas: (g, p) => [Math.min(g_raresVues(p), 3), 3], prime: { pieces: 100, objets: { soinGrand: 2 } },
    journal: "Tu as aidé Prune à recenser trois créatures rares." },
  { id: "migrateurs", titre: "Aider les oiseaux migrateurs", obj: "Installer 3 points d'eau ou mangeoires, aux piquets jaunes (touche E) : au pré, à l'étang et à la plage.",
    debut: ["Troisième mission. Chaque année, des oiseaux migrateurs voyagent très loin : au printemps vers le nord, en automne vers le sud.", "Ils ont besoin de s'arrêter pour boire, manger et se reposer. Installons 3 petits points d'eau ou mangeoires : un au pré, un à l'étang et un à la plage. Cherche les piquets jaunes !"],
    fin: ["Les voilà installés ! Certains oiseaux migrateurs parcourent des milliers de kilomètres. Une halte avec de l'eau propre leur donne des forces pour continuer.", "Dans la vraie nature, on garde les mangeoires propres et on remplit l'eau souvent. Tu es déjà une experte ou un expert !"],
    pas: (g, p) => [Math.min(g.pris.length, 3), 3], prime: { pieces: 100, paniers: 3 },
    journal: "Tu as installé des points d'eau et des mangeoires pour les oiseaux migrateurs." },
  { id: "etang", titre: "Replanter au bord de l'étang", obj: "Planter 5 jeunes arbres et roseaux aux piquets jaunes, au bord de l'étang (touche E).",
    debut: ["Quatrième mission : l'étang ! Ses bords ont perdu beaucoup de plantes. J'ai là de jeunes arbres et des roseaux.", "Plante-les aux piquets jaunes, au bord de l'eau. Doucement : les jeunes plantes sont fragiles."],
    fin: ["Magnifique ! Les racines des plantes retiennent la terre au bord de l'eau, et les roseaux servent de cachette aux grenouilles, aux libellules et aux oiseaux.", "Dans quelques années, ce sera tout vert, et plein de vie."],
    pas: (g, p) => [Math.min(g.pris.length, 5), 5], prime: { pieces: 120, objets: { soinPetit: 3 } },
    journal: "Tu as replanté des arbres et des roseaux au bord de l'étang." },
  { id: "filet", titre: "Une créature dans un vieux filet", obj: "Libérer doucement la créature prise dans le vieux filet, puis la ramener à Océane, la vétérinaire, au village des dunes.",
    debut: ["Oh, j'ai un message d'un pêcheur : une petite créature s'est prise dans un vieux filet abandonné, de l'autre côté de l'étang !", "Va la rassurer et dégage-la doucement. Ensuite, ramène-la à Océane, la vétérinaire du village des dunes. Elle saura quoi faire."],
    fin: ["Elle est sauvée ! Océane m'a écrit : tout va bien.", "Sache que les vieux filets perdus peuvent piéger des animaux. Si tu en vois un dans la vraie vie, ne t'en approche pas : préviens un adulte, qui appellera des gens qui savent faire."],
    pas: (g, p) => [g.etape > 4 || g.livre ? 1 : 0, 1], prime: { pieces: 150, objets: { panierBon: 2 } },
    journal: "Tu as sauvé une créature prise dans un vieux filet." },
  { id: "fete", titre: "La fête des gardiens", obj: "Aller à la fête des gardiens, sur la place du village du pré.",
    debut: ["Dernière étape ! Tout le monde au village du pré parle de ce que tu as fait pour la nature.", "Ils ont préparé une fête pour toi sur la place du village. Viens vite !"],
    fin: [],
    pas: (g, p) => [g.fini ? 1 : 0, 1], prime: {}, journal: "" },
];

// ---------- les dialogues et les récompenses ----------
function g_recompenser(r) {
  const p = g_partie(); const bits = [];
  if (!r) return bits;
  if (r.pieces) { p.pieces = (p.pieces || 0) + r.pieces; bits.push(r.pieces + " pièces"); }
  if (r.paniers) { p.paniers = (p.paniers || 0) + r.paniers; bits.push(r.paniers + " paniers"); }
  if (r.objets) {
    if (!p.objets) p.objets = {};
    const noms = { soinPetit: "petits soins", soinGrand: "grands soins", panierBon: "bons paniers" };
    for (const k in r.objets) { p.objets[k] = (p.objets[k] || 0) + r.objets[k]; bits.push(r.objets[k] + " " + (noms[k] || k)); }
  }
  return bits;
}
function g_libreDeParler() {
  return g_etat() === "pre" && typeof dialogue === "function" && !(typeof histoireOuverte === "function" && histoireOuverte())
    && !document.querySelector(".h-fen,.v-fen,.t-fen,#g_fond");
}
function g_noter(texte) { if (texte) g_sauf(() => ajouterAuJournal(texte)); }
let enDialogue = false;
// l'étape est réussie : dialogue de fin, récompense, étape suivante et son dialogue de début (une seule bulle)
function g_terminer(g, p) {
  const q = QUETES[g.etape];
  if (g.etape >= 5) { g_fete(g, p); return; }
  const lignes = q.fin.map(t => ({ p: PRUNE, t }));
  const bits = g_recompenser(q.prime);
  if (bits.length) lignes.push({ p: "Récompense", t: `Pour « ${q.titre} », tu reçois : ${bits.join(", ")}.` });
  g_noter(q.journal);
  g.etape++; g.intro = true; g.pris = []; g.suit = false; g.livre = false;
  const sv = QUETES[g.etape];
  if (sv) sv.debut.forEach(t => lignes.push({ p: PRUNE, t }));
  g_sauver(); sonOk();
  enDialogue = true;
  dialogue(PRUNE, lignes, () => { enDialogue = false; g_sauf(() => majHistoire("verifier")); });
}
function sonOk() { g_sauf(() => sonEffet("niveau")); }
function g_debut(g) {
  const q = QUETES[g.etape]; if (!q) return;
  g.intro = true; g_sauver(); enDialogue = true;
  dialogue(PRUNE, q.debut.map(t => ({ p: PRUNE, t })), () => { enDialogue = false; });
}

// ---------- la fête finale ----------
function g_fete(g, p) {
  const noa = (typeof RIVAL !== "undefined" && RIVAL.nom) || "Noa";
  g.fini = true; g.etape = 6; g.intro = true; g.pris = [];
  const bits = g_recompenser({ pieces: 300, paniers: 5 });
  g_noter("Tu as fêté avec les gardiens de la nature : tu protèges la nature !");
  g_sauf(() => verifierTrophees(p));
  g_sauver(); sonOk();
  enDialogue = true;
  dialogue(PRUNE, [
    { p: PRUNE, t: "Regardez, tout le village est là ! Guirlandes, gâteaux, et même des grenouilles qui chantent." },
    { p: noa, t: "Tu as nettoyé, compté, replanté et sauvé… Moi, j'ai juste mangé des gâteaux. Bravo !" },
    { p: PRUNE, t: "Voici un titre rien que pour toi. Il ne se gagne pas avec des combats : il se gagne avec un grand cœur." },
  ], () => g_panneauFete(bits));
}
function g_panneauFete(bits) {
  const H = window.histoireFenetre;
  if (!H) { enDialogue = false; return; }
  const b = H.boite("Tu protèges la nature !", "La fête des gardiens");
  const f = document.createElement("div"); f.className = "h-fete";
  const couleurs = ["#e2b23a", "#e07a7a", "#5aa6d9", "#6fbf6a", "#b58ad9"];
  let confettis = "";
  for (let i = 0; i < 26; i++) confettis += `<span class="h-conf" style="left:${(i * 37) % 100}%;background:${couleurs[i % 5]};animation-delay:${(i % 9) * 0.45}s"></span>`;
  f.innerHTML = `${confettis}<div class="fan">&#10047; &#10047; &#10047;</div>
    <div class="g-badge" role="img" aria-label="Badge Gardiens de la nature"><span>&#127807;</span><b>Gardiens<br>de la nature</b></div>
    <p><b>Tu protèges la nature !</b></p>
    <p>Merci pour la plage, les rares, les oiseaux, l'étang et la petite créature du filet. Chaque petit geste compte, et tu l'as bien montré. La nature te dit merci !</p>
    <p>Tu reçois le badge « Gardiens de la nature » et un nouveau trophée.${bits && bits.length ? ` En cadeau : ${h_esc(bits.join(" et "))}.` : ""}</p>`;
  b.appendChild(f);
  b.appendChild(H.pied(H.btn("Continuer l'aventure", () => H.fermer(() => { enDialogue = false; g_sauf(() => majHistoire("verifier")); }), "or")));
  H.ouvrirEl(b);
}
function h_esc(t) { return String(t).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
(function g_style() {
  if (typeof document === "undefined") return;
  const s = document.createElement("style");
  s.textContent = `.g-badge{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:130px;height:130px;border-radius:50%;background:radial-gradient(#7fd06a,#3f8f3a);color:#fff;border:6px solid #e2b23a;box-shadow:0 4px 12px rgba(0,0,0,.3);margin:6px 0}.g-badge span{font-size:40px;line-height:1}.g-badge b{font-size:15px;line-height:1.15;text-shadow:0 1px 2px rgba(0,0,0,.4)}
  #g-guide{position:fixed;top:128px;left:50%;transform:translateX(-50%);z-index:14;background:rgba(255,255,255,.92);color:#1f2a1f;border-radius:12px;padding:5px 12px;font:600 14px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:min(420px,calc(100% - 40px));text-align:center;pointer-events:none}
  @media (max-width:600px){#g-guide{top:262px}}`;
  document.head.appendChild(s);
})();

// ---------- le monde : 4 maillages au plus, refaits seulement quand l'état change ----------
let groupe = null, objets = {}, signature = {}, tCtl = 0, crea = null, tElig = 0;
const dernier = { x: 0, z: 0 };
function g_groupe() {
  if (!groupe) { groupe = new THREE.Group(); groupe.name = "gardiens"; scene.add(groupe); }
  return groupe;
}
function g_poser(cle, sig, pieces) {
  if (signature[cle] === sig) return;
  signature[cle] = sig;
  if (objets[cle]) { groupe.remove(objets[cle]); objets[cle].geometry.dispose(); objets[cle] = null; }
  const m = g_fusion(pieces);
  if (m) { groupe.add(m); objets[cle] = m; }
}
function g_synchro(p, g) {
  const sp = g_spots(); g_groupe();
  const e = g.etape, actif = g_ligue(p) && !g.fini && g.intro;
  // 1. déchets de la plage
  { const pi = []; if (actif && e === 0) for (const s of sp.dech) if (!g.pris.includes(s.id)) g_dechet(pi, s); g_poser("dech", "d" + (actif && e === 0 ? g.pris.join(",") : "x"), pi); }
  // 2. points d'eau : posés (toujours visibles) + piquets
  { const pi = []; const poses = g.poses.eau;
    for (const s of sp.eau) if (poses.includes(s.id) || (e > 2 && g_ligue(p))) g_pointEau(pi, s); else if (actif && e === 2) g_marqueur(pi, s.x, s.z);
    g_poser("eau", "e" + e + "|" + poses.join(","), pi); }
  // 3. plantations
  { const pi = []; const poses = g.poses.arbres;
    for (const s of sp.plant) if (poses.includes(s.id) || (e > 3 && g_ligue(p))) g_jeunePlante(pi, s); else if (actif && e === 3) g_marqueur(pi, s.x, s.z);
    g_poser("plant", "p" + e + "|" + poses.join(","), pi); }
  // 4. le filet (tant que la créature n'est pas libérée)
  { const pi = []; if (actif && e === 4 && !g.suit && !g.livre) g_filet(pi, sp.filet); g_poser("filet", "f" + (actif && e === 4 && !g.suit && !g.livre), pi); }
  // la créature
  const veut = actif && e === 4 && !g.livre;
  if (veut && !crea) {
    const nom = g_nomCreature();
    const o = new THREE.Group();
    const m = g_sauf(() => { const c = modele(nom); const b = new THREE.Box3().setFromObject(c), h = Math.max(0.1, b.max.y - b.min.y); c.scale.multiplyScalar(0.8 / h); return c; });
    if (m) o.add(m);
    else { const s = new THREE.Mesh(SPH(0.35), new THREE.MeshLambertMaterial({ color: 0x7aa0c8 })); s.position.y = 0.35; o.add(s); }
    const x = g.suit ? dernier.x + 2 : sp.filet.x, z = g.suit ? dernier.z + 2 : sp.filet.z;
    o.position.set(x, g_sol(x, z), z); groupe.add(o); crea = { o, x, z };
  } else if (!veut && crea) { groupe.remove(crea.o); crea = null; }
}
function g_nomCreature() {
  try { const c = CREATURES.find(c => !c.monde && c.element === "Eau" && c.stade === 1 && !c.rare2 && c.nom !== "Ondrel"); return c ? c.nom : "Ondrel"; } catch (e) { return "Ondrel"; }
}
function g_animer(dt, t, jp) {
  if (!crea) return;
  const g = g_init();
  if (g.suit) {
    const dx = jp.x - crea.x, dz = jp.z - crea.z, d = Math.hypot(dx, dz);
    if (d > 45) { crea.x = jp.x + 2; crea.z = jp.z + 2; }
    else if (d > 2.4) { const pas = Math.min(d - 2.4, 5.5 * dt); crea.x += dx / d * pas; crea.z += dz / d * pas; crea.o.rotation.y = Math.atan2(dx, dz); }
  }
  crea.o.position.set(crea.x, g_sol(crea.x, crea.z) + (g.suit ? Math.abs(Math.sin(t * 6)) * 0.05 : 0), crea.z);
}

// ---------- les actions (touche E) ----------
function g_plusProche(liste, jp) {
  let m = null, md = 1e9;
  for (const it of liste) { const d = Math.hypot(jp.x - it.x, jp.z - it.z); if (d < md) { md = d; m = it; } }
  return m ? { s: m, d: md } : null;
}
function g_restants(g, liste) { return liste.filter(s => !g.pris.includes(s.id)); }
function gardiensProche(jp) {
  const p = g_partie(); if (!p || !g_ligue(p) || enDialogue) return null;
  const g = g_init(); if (g.fini || !g.intro) return null;
  const sp = g_spots(), e = g.etape;
  if (e === 0) {
    const r = g_plusProche(g_restants(g, sp.dech), jp);
    if (r && r.d < 2.8) return { texte: `Appuie sur E pour ramasser ce déchet (${g.pris.length} / 8)`, faire: () => {
      g.pris.push(r.s.id); g_sauf(() => { if (typeof compostDechet === "function") compostDechet(r.s.forme); }); g_sauver(); g_sauf(() => sonEffet("piece"));
      g_msg(g.pris.length >= 8 ? "Toute la plage est propre ! Merci !" : `Déchet ramassé : ${g.pris.length} / 8`);
      g_synchro(p, g); g_verifier(); } };
  } else if (e === 2) {
    const r = g_plusProche(g_restants(g, sp.eau), jp);
    if (r && r.d < 3) return { texte: `Appuie sur E pour installer ${r.s.type === "eau" ? "un point d'eau" : "une mangeoire"} (${g.pris.length} / 3)`, faire: () => {
      g.pris.push(r.s.id); g.poses.eau.push(r.s.id); g_sauver(); g_sauf(() => sonEffet("soin"));
      g_msg(g.pris.length >= 3 ? "Les 3 haltes pour les oiseaux sont prêtes !" : `Installé ${r.s.lieu} : ${g.pris.length} / 3`);
      g_synchro(p, g); g_verifier(); } };
  } else if (e === 3) {
    const r = g_plusProche(g_restants(g, sp.plant), jp);
    if (r && r.d < 3) return { texte: `Appuie sur E pour planter ${r.s.type === "arbre" ? "un jeune arbre" : "des roseaux"} (${g.pris.length} / 5)`, faire: () => {
      g.pris.push(r.s.id); g.poses.arbres.push(r.s.id); g_sauver(); g_sauf(() => sonEffet("soin"));
      g_msg(g.pris.length >= 5 ? "Tout est planté au bord de l'étang !" : `Planté : ${g.pris.length} / 5`);
      g_synchro(p, g); g_verifier(); } };
  } else if (e === 4) {
    if (!g.suit && crea && Math.hypot(jp.x - crea.x, jp.z - crea.z) < 3.4) return { texte: "Appuie sur E pour dégager doucement la créature du filet", faire: () => {
      g.suit = true; g_sauver(); g_sauf(() => sonEffet("soin")); g_synchro(p, g);
      g_msg("Elle te suit. Ramène-la à Océane, la vétérinaire, aux dunes.", 5500); } };
    if (g.suit && Math.hypot(jp.x - sp.veto.x, jp.z - sp.veto.z) < 6) return { texte: "Appuie sur E pour confier la créature à Océane", faire: () => {
      g.livre = true; g.suit = false; g_sauver(); g_synchro(p, g);
      enDialogue = true;
      dialogue("Océane", ["Oh, la pauvre petite ! Elle a juste de petites écorchures. Je vais bien m'en occuper.", "Merci de l'avoir libérée avec douceur. Elle va vite repartir dans l'eau."], () => { enDialogue = false; g_verifier(); }); } };
  }
  return null;
}
function g_verifier() { g_ctl(true); }

// ---------- le suivi (2 fois par seconde) ----------
function g_ctl(force) {
  const p = g_partie(); if (!p || typeof monde === "undefined" || !monde) return;
  g_sauf(() => g_ouvrirBalade(p));
  if (!g_ligue(p)) { if (groupe && !force) g_retirerTout(); return; }
  const g = g_init();
  if (!g.fini) g_synchro(p, g);
  else if (!signature.fin) { signature.fin = true; g_synchro(p, g); }
  const libre = g_libreDeParler();
  // le démarrage : la ligue est gagnée, et le générique n'est plus à l'écran
  if (!g.fini && g.etape === 0 && !g.intro) {
    if (libre) { tElig += force ? 0 : 0.5; if (tElig >= 3.5 || p.generiqueVu) { tElig = 0; g_debut(g); } } else tElig = 0;
    return;
  }
  if (g.fini || !libre || !g.intro) return;
  const q = QUETES[g.etape]; if (!q) return;
  const [a, t] = q.pas(g, p);
  if (g.etape === 4) { if (g.livre) g_terminer(g, p); return; }
  if (g.etape === 5) {
    if (Math.hypot(dernier.x - PRE.x, dernier.z - PRE.z) < 16) g_terminer(g, p);
    return;
  }
  if (a >= t) g_terminer(g, p);
}
function g_retirerTout() { for (const k in objets) if (objets[k]) { groupe.remove(objets[k]); objets[k] = null; } signature = {}; if (crea) { groupe.remove(crea.o); crea = null; } }
function majGardiens(dt, t, jp) {
  dernier.x = jp.x; dernier.z = jp.z;
  tCtl -= dt;
  if (tCtl <= 0) { tCtl = 0.5; try { g_ctl(false); } catch (e) { console.error(e); } }
  g_animer(dt, t, jp);
  g_guide(jp);
}

// ---------- guidage : une petite flèche et la distance ----------
let cadre = null;
function g_cible(g, jp) {
  const sp = g_spots(), e = g.etape;
  if (e === 0) { const r = g_plusProche(g_restants(g, sp.dech), jp); return r && { s: r.s, nom: `Déchets sur la plage : ${8 - g.pris.length} à ramasser` }; }
  if (e === 2) { const r = g_plusProche(g_restants(g, sp.eau), jp); return r && { s: r.s, nom: `Piquet jaune ${r.s.lieu}` }; }
  if (e === 3) { const r = g_plusProche(g_restants(g, sp.plant), jp); return r && { s: r.s, nom: "Piquet jaune au bord de l'étang" }; }
  if (e === 4) return g.livre ? null : g.suit ? { s: sp.veto, nom: "Ramène la créature à Océane" } : { s: sp.filet, nom: "Créature dans le filet" };
  if (e === 5) return { s: PRE, nom: "La fête des gardiens, au village du pré" };
  return null;
}
function g_dir(dx, dz) {
  const ns = Math.abs(dz) > Math.abs(dx) * 0.4 ? (dz < 0 ? "nord" : "sud") : "", eo = Math.abs(dx) > Math.abs(dz) * 0.4 ? (dx > 0 ? "est" : "ouest") : "";
  return ns && eo ? `${ns}-${eo}` : ns || eo;
}
function g_guide(jp) {
  let txt = "";
  const p = g_partie();
  if (p && g_ligue(p) && !enDialogue && g_etat() === "pre") {
    const g = g_init();
    if (!g.fini && g.intro && g.etape !== 1) {
      const c = g_cible(g, jp);
      if (c) {
        const dx = c.s.x - jp.x, dz = c.s.z - jp.z, d = Math.round(Math.hypot(dx, dz) / 5) * 5;
        if (d > 5) txt = `${["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][((Math.round(Math.atan2(dx, -dz) / 0.7854) % 8) + 8) % 8]} ${c.nom} : à environ ${d} m (${g_dir(dx, dz)})`;
      }
    }
  }
  if (!txt) { if (cadre) cadre.style.display = "none"; return; }
  if (!cadre) { cadre = document.createElement("div"); cadre.id = "g-guide"; document.body.appendChild(cadre); }
  cadre.style.display = "block"; if (cadre.textContent !== txt) cadre.textContent = txt;
}

// ---------- le panneau Objectifs ----------
function gardiensObjectif() {
  const p = g_partie(); if (!p || !g_ligue(p)) return null;
  const g = g_init(); if (g.fini || g.etape > 5) return null;
  const q = QUETES[g.etape]; if (!q) return null;
  const [a, t] = q.pas(g, p);
  let texte = q.obj;
  if (g.etape === 2) { const s = g_saison(); texte += s === "printemps" || s === "automne" ? " Les oiseaux migrateurs passent en ce moment !" : " Les oiseaux migrateurs passeront au printemps et en automne : préparons leur halte."; }
  if (g.etape === 4) texte += g.suit ? " Elle est avec toi." : "";
  return { titre: `Gardiens de la nature : ${q.titre}`, texte, a, t, quete: q.titre };
}
function gardiensPanneau(boite) {
  const p = g_partie(); if (!p || !g_ligue(p)) return;
  const g = g_init();
  if (g.fini) { boite.insertAdjacentHTML("beforeend", `<h3>Les gardiens de la nature</h3><div class="h-msg">Tu protèges la nature ! Les 6 quêtes sont finies. Merci !</div>`); return; }
  const o = gardiensObjectif(); if (!o) return;
  const pc = Math.round(100 * Math.max(0, Math.min(1, o.a / o.t)));
  boite.insertAdjacentHTML("beforeend", `<h3>Les gardiens de la nature (${Math.min(g.etape + 1, 6)} / 6)</h3><div class="h-msg"><b>${h_esc(o.quete)}</b><br>${h_esc(o.texte)}</div>
    <div>${Math.min(o.a, o.t)} / ${o.t}</div><div class="h-barre"><div style="width:${pc}%"></div></div>`);
}

window.majGardiens = majGardiens;
window.gardiensProche = gardiensProche;
window.gardiensObjectif = gardiensObjectif;
window.gardiensPanneau = gardiensPanneau;
window.gardiensPourEssais = () => ({ spots: g_spots(), g: g_init(), crea: crea && { x: crea.x, z: crea.z }, enDialogue, nbObjets: Object.keys(objets).filter(k => objets[k]).length });
})();
