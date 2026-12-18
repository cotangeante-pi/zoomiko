// potager.js : LE POTAGER DE SAISON (A-FAIRE section 30, Codeur 110).
// Près de la pépinière, 4 petits carrés de potager. On y sème de vrais légumes à la bonne saison (radis et salade au printemps, tomates et
// haricots en été, potiron en été ou en automne ; en hiver, rien à semer dehors), on les arrose avec l'arrosoir rempli au tonneau d'eau de pluie
// de la pépinière (un arrosage par jour suffit), ils grandissent en quelques jours de jeu, puis on les récolte. Les récoltes se lavent et se
// mangent avec un adulte, ou s'offrent aux villageois (petite récompense). Des visiteurs vrais passent : coccinelle (mange les pucerons), ver de
// terre (aère la terre), abeille (sur les fleurs de courge). Fiches dans l'onglet « Potager » du carnet ; trophée « Jardin du potager ».
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, villages.js, carnet.js, regles.js)
//   construirePotager(scene, monde)  une fois, après construirePepiniere
//   majPotager(dt, t, joueurPos)     chaque image (léger : décisions 2 fois par seconde)
//   potagerProche(p)                 null ou { texte, faire } pour l'invite « Appuie sur E »
//   ouvrirPotager()                  le panneau « Mon potager »
//   potagerHtml() / potagerEcouter() l'onglet du carnet
//   potagerCadeau(nomVillageois)     élément HTML (bouton « Offrir une récolte ») ou null, pour villages.js
//   potagerComplet(partie)           trophée : une récolte au printemps, en été et en automne
//   potagerEssais()                  petit résumé pour les tests
// DONNÉES : partie.potager = { carres: [4 x null | { c, jours, dernier }], recoltes: { id: n } (stock), total: { id: n }, saisons: { printemps, été, automne },
//   vues: { id: 1 } (fiches), dons: { nomVillageois: jourDeJeu }, nbDons }. Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
// Temps : un « jour de jeu » = 720 s (partie.secondes), comme la pépinière ; la saison vient de saisonActuelle(). L'arrosoir est celui de la pépinière
// (partie.pepiniere.eau, 0 à 6).
"use strict";

(function () {
const JOUR = 720, NB = 4, EAU_MAX = 6, PIECES_CADEAU = 8, STOCK_MAX = 12;
const TONNEAU = { x: -19.4, z: -9.4 }, TABLE = { x: -21, z: -6 };
const SAISONS_RECOLTE = ["printemps", "été", "automne"];

// ---------- les 5 cultures (vraies) ----------
const CULTURES = [
  { id: "radis", nom: "Radis", art: "un radis", pluriel: "radis", semis: ["printemps"], jours: 3, gain: 4, coul: "#d8344a", feu: "#4f9a3a", emoji: "🌱",
    sem: "Au printemps (de mars à septembre en vrai, mais il aime la fraîcheur).",
    pousse: "La graine germe en quelques jours. La racine gonfle sous la terre et devient la petite boule rouge. Il pousse vite : environ un mois en vrai.",
    visiteur: "ver", fait: "Le radis est l'un des légumes les plus rapides. On mange la racine (et même les feuilles, en soupe). Lave-le bien avant de le croquer." },
  { id: "salade", nom: "Salade (laitue)", art: "une salade", pluriel: "salades", semis: ["printemps"], jours: 4, gain: 2, coul: "#6ab04a", feu: "#6ab04a", emoji: "🥬",
    sem: "Au printemps (aussi à la fin de l'été en vrai).",
    pousse: "Les feuilles s'ouvrent en rosette, de plus en plus grande. On récolte avant que la salade ne monte en fleur, car elle devient alors dure et amère.",
    visiteur: "coccinelle", fait: "Une salade, ce sont surtout des feuilles remplies d'eau. Les limaces l'adorent aussi : le hérisson, lui, mange les limaces." },
  { id: "tomate", nom: "Tomate", art: "une tomate", pluriel: "tomates", semis: ["été"], jours: 5, gain: 4, coul: "#d9342b", feu: "#3f8a2e", emoji: "🍅",
    sem: "On la sème au chaud, puis on la plante dehors après les dernières gelées, en été pour le jeu.",
    pousse: "La tige monte et s'appuie sur un tuteur. De petites fleurs jaunes apparaissent, puis des fruits verts qui deviennent rouges au soleil.",
    visiteur: "coccinelle", fait: "La tomate est un fruit, même si on la mange avec les légumes. Seuls les fruits mûrs se mangent : les feuilles et les tiges, non. Lave-la et mange-la avec un adulte." },
  { id: "haricot", nom: "Haricot vert", art: "un haricot", pluriel: "haricots", semis: ["été"], jours: 4, gain: 4, coul: "#4f9a3a", feu: "#3f8a2e", emoji: "🫘",
    sem: "En été (de mai à juillet en vrai), quand la terre est chaude.",
    pousse: "La tige grimpe en s'enroulant autour d'un tuteur. Les fleurs fanent et laissent de longues gousses vertes pleines de graines.",
    visiteur: "abeille", fait: "Les racines du haricot portent de minuscules boules qui aident à nourrir la terre. Les haricots ne se mangent pas crus : ils se cuisent, avec un adulte." },
  { id: "potiron", nom: "Potiron", art: "un potiron", pluriel: "potirons", semis: ["été", "automne"], jours: 5, gain: 1, coul: "#e8821e", feu: "#4f8a2e", emoji: "🎃",
    sem: "En vrai, on le sème au printemps (mai) et on le récolte en automne. Dans le jeu, on peut le semer dès l'été.",
    pousse: "Les longues tiges rampent au sol. De grandes fleurs jaunes s'ouvrent : après la visite des abeilles, un petit fruit vert grossit et devient orange.",
    visiteur: "abeille", fait: "Le potiron est une courge. Sa fleur donne du nectar et du pollen aux abeilles, et c'est grâce à elles que le fruit se forme. Il se conserve très bien tout l'hiver." },
];
const PAR_ID = {}; CULTURES.forEach(c => { PAR_ID[c.id] = c; });
const VISITEURS = [
  { id: "coccinelle", nom: "Coccinelle", art: "une coccinelle", ou: "sur les feuilles de salade, de tomate ou de haricot",
    texte: "La coccinelle est un petit scarabée rond, souvent rouge à points noirs. Elle et ses larves mangent des pucerons, ces minuscules insectes qui sucent la sève des plantes : c'est la meilleure amie du jardinier.",
    fait: "Sans produit pour tuer les insectes, les coccinelles viennent d'elles-mêmes. On les regarde sans les écraser ni les attraper." },
  { id: "ver", nom: "Ver de terre", art: "un ver de terre", ou: "dans la terre humide, après l'arrosage",
    texte: "Le ver de terre creuse de petites galeries : l'air et l'eau entrent mieux dans la terre. Il mange des feuilles mortes et laisse une terre riche, bonne pour les racines.",
    fait: "Il n'a ni yeux ni pattes. Quand la terre est mouillée, il remonte près de la surface. Les merles et les hérissons en raffolent." },
  { id: "abeille", nom: "Abeille", art: "une abeille", ou: "sur les fleurs de courge (potiron) et de haricot, le jour",
    texte: "L'abeille boit le nectar des fleurs et ramasse leur pollen. En passant de fleur en fleur, elle le transporte : c'est ce qui permet au fruit de se former.",
    fait: "Une abeille ne pique que si on l'écrase ou si elle a peur. On reste calme, à distance, et on la laisse travailler." },
];
const VIS_PAR_ID = {}; VISITEURS.forEach(v => { VIS_PAR_ID[v.id] = v; });
const SECURITE = "Les légumes du potager se lavent bien avant de les manger, avec un adulte. Dans la nature, on ne goûte jamais rien : ni graines, ni baies, ni feuilles.";

// ---------- petits outils ----------
function pg_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function pg_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pg_msg(t, ms) { pg_sauf(() => messageTemporaire(t, ms || 3500)); }
function pg_saison() { return pg_sauf(() => saisonActuelle()) || "printemps"; }
function pg_jour() { const p = pg_partie(); return Math.floor((p && p.secondes ? p.secondes : 0) / JOUR); }
function pg_enJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function pg_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function pg_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
function pg_maj1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function pg_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }

function pg_donnees() {
  const p = pg_partie(); if (!p) return null;
  let d = p.potager;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.potager = {};
  for (const k of ["recoltes", "total", "saisons", "vues", "dons"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  for (const k of Object.keys(d.recoltes)) if (!PAR_ID[k] || !(d.recoltes[k] > 0)) delete d.recoltes[k]; else d.recoltes[k] = Math.min(STOCK_MAX, Math.floor(d.recoltes[k]));
  for (const k of Object.keys(d.total)) if (!PAR_ID[k] || !(d.total[k] > 0)) delete d.total[k]; else d.total[k] = Math.min(9999, Math.floor(d.total[k]));
  for (const k of Object.keys(d.saisons)) if (SAISONS_RECOLTE.indexOf(k) < 0) delete d.saisons[k]; else d.saisons[k] = 1;
  for (const k of Object.keys(d.vues)) if (!PAR_ID[k] && !VIS_PAR_ID[k]) delete d.vues[k]; else d.vues[k] = 1;
  for (const k of Object.keys(d.dons)) if (!isFinite(d.dons[k])) delete d.dons[k];
  d.nbDons = isFinite(d.nbDons) ? Math.max(0, Math.floor(d.nbDons)) : 0;
  if (!Array.isArray(d.carres)) d.carres = [];
  d.carres.length = NB;
  for (let i = 0; i < NB; i++) {
    const q = d.carres[i];
    if (!q || typeof q !== "object" || !PAR_ID[q.c]) d.carres[i] = null;
    else { q.jours = Math.max(0, Math.min(99, Math.floor(+q.jours || 0))); q.dernier = isFinite(q.dernier) ? Math.floor(q.dernier) : -1; }
  }
  return d;
}
function pg_eau() { const p = pg_partie(); const e = p && p.pepiniere && p.pepiniere.eau; return isFinite(e) ? Math.max(0, Math.min(EAU_MAX, Math.floor(e))) : 0; }
function pg_changerEau(n) {   // l'arrosoir de la pépinière (créé à la demande si la pépinière n'a jamais été ouverte)
  const p = pg_partie(); if (!p) return;
  if (!p.pepiniere || typeof p.pepiniere !== "object" || Array.isArray(p.pepiniere)) p.pepiniere = {};
  p.pepiniere.eau = Math.max(0, Math.min(EAU_MAX, pg_eau() + n));
}
function pg_pret(q) { return !!q && q.jours >= PAR_ID[q.c].jours; }
function pg_stade(q) {   // 0 graine, 1 levée, 2 jeune plant, 3 grand (fleurs), 4 prêt à récolter
  if (!q) return -1;
  const c = PAR_ID[q.c]; if (q.jours >= c.jours) return 4;
  const r = q.jours / c.jours; return r < 0.34 ? (q.jours >= 1 ? 1 : 0) : r < 0.67 ? 2 : 3;
}
const STADES = ["Graine", "Levée", "Jeune plant", "Grande plante", "Prêt à récolter"];
function pg_visiteur(q) {   // quel visiteur passe sur ce carré (ou null)
  if (!q || pg_saison() === "hiver") return null;   // en hiver, coccinelles, vers et abeilles se cachent ou dorment
  const s = pg_stade(q), arrose = q.dernier === pg_jour(), h = pg_sauf(() => ambiance.heure);
  const jourH = !isFinite(h) || (h >= 8 && h < 19);
  if ((q.c === "potiron" && s >= 3 || q.c === "haricot" && s >= 3) && jourH && pg_saison() !== "hiver") return "abeille";
  if ((q.c === "salade" || q.c === "tomate" || q.c === "haricot") && s >= 2) return "coccinelle";
  if (arrose || s >= 1) return "ver";
  return null;
}
function pg_nbSaisons(p) { try { const s = p && p.potager && p.potager.saisons; return s && typeof s === "object" ? SAISONS_RECOLTE.filter(k => s[k]).length : 0; } catch (e) { return 0; } }
function potagerComplet(p) { return pg_nbSaisons(p) >= SAISONS_RECOLTE.length; }

// ---------- matériaux et géométries partagés ----------
const MA = {}, GE = {};
function pg_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function pg_geo(k, f) { return GE[k] || (GE[k] = f()); }
function pg_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function pg_boite(w, h, d, c, x, y, z) { return pg_mesh(pg_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), pg_mat(c), x, y, z); }
function pg_cyl(rh, rb, h, c, x, y, z, seg) { return pg_mesh(pg_geo("c" + rh + "," + rb + "," + h + "," + (seg || 6), () => new THREE.CylinderGeometry(rh, rb, h, seg || 6)), pg_mat(c), x, y, z); }
function pg_sphere(r, c, x, y, z, sx, sy, sz) { const o = pg_mesh(pg_geo("s" + r, () => new THREE.SphereGeometry(r, 7, 5)), pg_mat(c), x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
function pg_cone(r, h, c, x, y, z) { return pg_mesh(pg_geo("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 5)), pg_mat(c), x, y, z); }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220, TERRE = 0x5a3c22, TERRE_HUM = 0x3a2414;

// ---------- le décor : 4 carrés, un panneau ----------

// Codeur 118 : les étiquettes sont transparentes quand la caméra en est tout près (elles cachaient les plantes et les pots).
const PT_ETIQ = [], PT_V = new THREE.Vector3();
function pg_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of PT_ETIQ) {
    if (!s.parent) continue;
    s.getWorldPosition(PT_V);
    const d = camera.position.distanceTo(PT_V);
    s.material.opacity = d < 3.5 ? 0.25 : d < 6.5 ? 0.25 + 0.75 * (d - 3.5) / 3 : 1;
    s.visible = d < 55;   // Codeur 132 : une étiquette à plus de 55 m est illisible, un dessin de moins
  }
}

function pg_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,240,205,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#9a6a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.2, 0.44, 1);
  PT_ETIQ.push(spr);
  return spr;
}
const PT = { scene: null, monde: null, groupe: null, carres: [], pos: null, obs: [], pret: false, laPartie: null, sig: "", dernier: 0, proche: null, fenetre: null, vis: {} };
const COTE = 1.7, ECART = 1.3;   // un carré fait 1,7 m ; centres à ±1,3 m du centre du potager
function pg_posCarre(i) { return { x: (i % 2 ? 1 : -1) * ECART, z: (i < 2 ? -1 : 1) * ECART }; }

function pg_libre(x, z, r) {
  const m = PT.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 2), z + Math.sin(a * 0.785) * (r + 2))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 4 + r) return false;
  for (const o of m.obstacles || []) { const rr = o.r + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = pg_sol(x, z);   // sol à peu près plat
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(pg_sol(x + dx, z + dz) - h0) > 0.5) return false;
  return true;
}
function pg_chercherPlace() {
  const cx = TONNEAU.x, cz = TONNEAU.z;
  for (let r = 6; r <= 26; r += 2) for (let k = 0; k < 18; k++) {
    const a = (k * 20 + (r % 4) * 5) * Math.PI / 180, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (pg_libre(x, z, 3.4)) return { x, z };
  }
  return { x: cx - 8, z: cz - 6 };
}
function pg_construireDecor() {
  const c = PT.pos, g = new THREE.Group();
  g.position.set(c.x, 0, c.z);
  const fus = (o) => { try { if (typeof fusionnerPetits === "function") fusionnerPetits(o); } catch (e) { /* tant pis */ } };
  for (let i = 0; i < NB; i++) {
    const p = pg_posCarre(i), y = pg_sol(c.x + p.x, c.z + p.z), cg = new THREE.Group();
    cg.position.set(p.x, y, p.z);
    const e = COTE / 2;
    cg.add(pg_boite(COTE, 0.22, 0.1, BOIS, 0, 0.11, -e)); cg.add(pg_boite(COTE, 0.22, 0.1, BOIS, 0, 0.11, e));
    cg.add(pg_boite(0.1, 0.22, COTE - 0.1, BOIS, -e, 0.11, 0)); cg.add(pg_boite(0.1, 0.22, COTE - 0.1, BOIS, e, 0.11, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cg.add(pg_boite(0.14, 0.26, 0.14, BOIS2, sx * e, 0.13, sz * e));
    fus(cg);
    const terre = pg_mesh(pg_geo("terre", () => new THREE.BoxGeometry(COTE - 0.14, 0.04, COTE - 0.14)), pg_mat(TERRE), 0, 0.16, 0);
    cg.add(terre);
    const plantes = new THREE.Group(); plantes.position.y = 0.18; cg.add(plantes);
    const vis = new THREE.Group(); vis.position.y = 0.18; vis.userData.fusionNon = true; cg.add(vis);   // Codeur 382 : l'abeille bouge
    g.add(cg);
    PT.carres.push({ groupe: cg, terre, plantes, vis, sig: "", hx: c.x + p.x, hz: c.z + p.z, y });
  }
  // le panneau et un petit tas de paille / un seau
  const pan = new THREE.Group(); pan.position.set(0, pg_sol(c.x, c.z), 0);
  pan.add(pg_cyl(0.05, 0.05, 1.2, BOIS2, 0, 0.6, 0, 6)); pan.add(pg_boite(0.9, 0.5, 0.06, 0xd9b36a, 0, 1.15, 0));
  fus(pan);
  const et = pg_etiquette("Mon potager"); et.position.set(0, 1.9, 0); pan.add(et);
  g.add(pan);
  PT.groupe.add(g);
  // obstacles (références gardées pour pouvoir les retirer)
  PT.obs = [];
  const L = PT.monde.obstacles;
  for (let i = 0; i < NB; i++) { const p = pg_posCarre(i); pg_sauf(() => { const n = L.length; PT.monde.ajouterObstacles([{ x: c.x + p.x, z: c.z + p.z, r: 0.95 }]); PT.obs.push(L[n]); }); }
  pg_sauf(() => { const n = L.length; PT.monde.ajouterObstacles([{ x: c.x, z: c.z, r: 0.2 }]); PT.obs.push(L[n]); });
  pg_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function pg_retirerObstacles() {   // pour une reconstruction : plus d'obstacle fantôme
  if (!PT.monde) return;
  PT.obs.forEach(o => { const L = PT.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  PT.obs = [];
  pg_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- les plantes (rebuilt quand l'état d'un carré change) ----------
function pg_hex(s) { return parseInt(s.slice(1), 16); }
function pg_fabriquerPlante(q, g) {
  const c = PAR_ID[q.c], s = pg_stade(q), col = pg_hex(c.coul), fe = pg_hex(c.feu);
  if (s === 0) { for (let k = 0; k < 4; k++) g.add(pg_sphere(0.05, 0x3a2a18, -0.4 + k * 0.27, 0.02, (k % 2 ? 0.25 : -0.25), 1, 0.5, 1)); return; }
  const pousses = (n, h, ray) => { for (let k = 0; k < n; k++) { const a = k * 2.4, r = ray * (0.3 + 0.7 * ((k * 0.37) % 1)); g.add(pg_cone(0.07 + h * 0.15, h, fe, Math.cos(a) * r, h / 2, Math.sin(a) * r)); } };
  if (s === 1) { pousses(5, 0.14, 0.55); return; }
  if (c.id === "radis") {
    pousses(s === 4 ? 6 : 8, s === 2 ? 0.25 : 0.34, 0.6);
    if (s === 4) for (let k = 0; k < 6; k++) { const a = k * 1.05; g.add(pg_sphere(0.1, col, Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45, 1, 0.9, 1)); }
  } else if (c.id === "salade") {
    const n = s === 2 ? 2 : s === 3 ? 4 : 5, h = s === 2 ? 0.14 : 0.22;
    for (let k = 0; k < 4; k++) { const x = (k % 2 ? 0.4 : -0.4), z = (k < 2 ? -0.4 : 0.4); for (let j = 0; j < n; j++) { const a = j * 1.26, f = pg_sphere(0.12, fe, x + Math.cos(a) * 0.1, h * (0.6 + 0.12 * j % 0.5), z + Math.sin(a) * 0.1, 1.4, 0.4, 1); f.rotation.y = a; f.rotation.z = 0.35; g.add(f); } }
  } else if (c.id === "tomate") {
    const h = s === 2 ? 0.5 : 0.9;
    for (const sx of [-0.4, 0.4]) { g.add(pg_cyl(0.025, 0.025, h + 0.2, BOIS2, sx, (h + 0.2) / 2, 0, 5)); g.add(pg_cyl(0.03, 0.03, h, 0x4f8a2e, sx, h / 2, 0.06, 5)); for (let k = 0; k < 3; k++) g.add(pg_sphere(0.11, fe, sx + (k - 1) * 0.1, h * (0.45 + 0.2 * k), 0.12, 1.5, 0.5, 1)); }
    if (s === 3) for (const sx of [-0.4, 0.4]) g.add(pg_sphere(0.05, 0xf4d03a, sx + 0.08, h * 0.8, 0.15));
    if (s === 4) for (const sx of [-0.4, 0.4]) for (let k = 0; k < 3; k++) g.add(pg_sphere(0.1, col, sx + (k - 1) * 0.14, h * (0.35 + 0.18 * k), 0.2));
  } else if (c.id === "haricot") {
    const h = s === 2 ? 0.55 : 1.0;
    for (const sx of [-0.45, 0, 0.45]) { g.add(pg_cyl(0.025, 0.025, h + 0.25, BOIS2, sx, (h + 0.25) / 2, 0, 5)); g.add(pg_cyl(0.03, 0.03, h, 0x4f8a2e, sx + 0.04, h / 2, 0, 5)); for (let k = 0; k < 3; k++) g.add(pg_sphere(0.1, fe, sx + (k % 2 ? 0.1 : -0.1), h * (0.3 + 0.22 * k), 0.04, 1.3, 0.4, 1)); }
    if (s === 3) for (const sx of [-0.45, 0.45]) g.add(pg_sphere(0.05, 0xf3e6f0, sx + 0.1, h * 0.8, 0.06));
    if (s === 4) for (const sx of [-0.45, 0, 0.45]) for (let k = 0; k < 2; k++) g.add(pg_cyl(0.02, 0.02, 0.28, col, sx + (k ? 0.12 : -0.1), h * (0.5 - 0.15 * k), 0.07, 5));
  } else {   // potiron
    const n = s === 2 ? 4 : 6;
    for (let k = 0; k < n; k++) { const a = k * 1.05, f = pg_sphere(0.17, fe, Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45, 1.5, 0.3, 1.1); f.rotation.y = -a; g.add(f); }
    g.add(pg_cyl(0.03, 0.03, 0.9, fe, 0, 0.04, 0, 5)).rotation.z = Math.PI / 2;
    if (s === 3) { g.add(pg_sphere(0.1, 0xf8c82a, 0.25, 0.28, 0.1, 1.3, 1, 1.3)); g.add(pg_sphere(0.08, 0xf8c82a, -0.3, 0.26, -0.2, 1.3, 1, 1.3)); g.add(pg_sphere(0.09, 0x5f9a3a, 0.05, 0.12, 0.35)); }
    if (s === 4) g.add(pg_sphere(0.32, col, 0.05, 0.28, 0.05, 1.15, 0.85, 1.15));
  }
}
function pg_fabriquerVisiteur(id, g, i) {
  if (id === "coccinelle") { g.add(pg_sphere(0.05, 0xd8302a, 0.3, 0.45, 0.2, 1.1, 0.8, 1)); g.add(pg_sphere(0.025, 0x1a1a1a, 0.34, 0.47, 0.2)); }
  else if (id === "ver") { for (let k = 0; k < 4; k++) g.add(pg_sphere(0.045, 0xd8909a, -0.6 + k * 0.08, 0.0, 0.62 + Math.sin(k * 1.2) * 0.04, 1.1, 0.8, 1)); }
  else { g.add(pg_sphere(0.06, 0xf2c230, 0, 0.9, 0, 1.2, 1, 1)); g.add(pg_sphere(0.035, 0x3a2a18, 0.07, 0.9, 0)); g.add(pg_sphere(0.05, 0xdde8f0, 0, 0.98, 0.04, 1, 0.3, 1.4)); }
}
function pg_vider(g) { while (g.children.length) g.remove(g.children[0]); }
function pg_dessiner() {
  const d = pg_donnees(); if (!d) return;
  const jour = pg_jour();
  PT.carres.forEach((C, i) => {
    const q = d.carres[i], v = pg_visiteur(q), sig = q ? q.c + ":" + pg_stade(q) + ":" + (q.dernier === jour ? 1 : 0) + ":" + (v || "") : "";
    if (sig === C.sig) return;
    C.sig = sig;
    pg_vider(C.plantes); pg_vider(C.vis); C.vis.userData.v = null;
    C.terre.material = pg_mat(q && q.dernier === jour ? TERRE_HUM : TERRE);
    if (q) {
      pg_fabriquerPlante(q, C.plantes); if (v) { pg_fabriquerVisiteur(v, C.vis, i); C.vis.userData.v = v; }
      // Codeur 132 : les dizaines de petites formes d'un carré = 1 maillage (la plante ne bouge plus entre deux changements d'état)
      pg_sauf(() => { if (typeof fusionnerPetits === "function" && !window.sansFusionPlantes) { fusionnerPetits(C.plantes); fusionnerPetits(C.vis); } });
    }
  });
}

// ---------- fenêtre (même style que la pépinière, préfixe pg_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function pg_css() {
  if (document.getElementById("pg_css")) return;
  const s = document.createElement("style"); s.id = "pg_css";
  s.textContent =
    "#pg_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,6,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#pg_boite{background:#f8f2dc;color:#2f2a14;border-radius:16px;border:6px solid #9a7a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#pg_boite h2{margin:0 0 8px;text-align:center}#pg_boite h3{margin:14px 0 6px}.pg_p{margin:6px 0;line-height:1.4}" +
    ".pg_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8b47a;padding:8px 0}.pg_l>div{flex:1;min-width:0}" +
    ".pg_s{font-size:.85em;opacity:.8;margin-top:2px}.pg_ok{color:#2a6a1a;font-weight:700}.pg_no{opacity:.65}" +
    ".pg_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".pg_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".pg_b.pg_v{background:#4a8a3a;color:#fff}.pg_b.pg_g{background:#6d7a6b;color:#fff}.pg_b.pg_e{background:#3a7ab0;color:#fff}.pg_b[disabled]{opacity:.45;cursor:default}.pg_b:focus{outline:3px solid #2f5a8a}" +
    ".pg_bar{height:12px;background:#e0d8b8;border-radius:8px;overflow:hidden;margin:4px 0 2px}.pg_bar>i{display:block;height:100%;background:#5a9a3a}.pg_bar.pg_eau>i{background:#4a8ac0}" +
    ".pg_act{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}" +
    "@media (max-width:560px){#pg_boite{padding:12px}.pg_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function pg_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null;
  pg_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function pg_fenetre(titre, html, boutons, texteVoix, apres) {
  pg_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  pg_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "pg_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "pg_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "pg_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "pg_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "pg_b pg_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "potager" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "pg_b pg_g"; fer.id = "pg_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", pg_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pg_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- petits dessins SVG ----------
function pg_svg(id, taille) {
  const t = taille || 56, w = "<svg width='" + t + "' height='" + t + "' viewBox='0 0 56 56' aria-hidden='true' style='flex:none'>";
  const sol = "<rect x='4' y='46' width='48' height='6' rx='3' fill='#6a4a2a'/>";
  const f = {
    radis: "<path d='M28 46 C16 44 18 26 28 22 C38 26 40 44 28 46Z' fill='#d8344a'/><path d='M28 22 L20 8 M28 22 L28 6 M28 22 L36 8' stroke='#4f9a3a' stroke-width='4' stroke-linecap='round'/>",
    salade: "<ellipse cx='28' cy='34' rx='22' ry='12' fill='#6ab04a'/><ellipse cx='28' cy='30' rx='15' ry='12' fill='#8ccb60'/><ellipse cx='28' cy='26' rx='8' ry='9' fill='#b6e08a'/>",
    tomate: "<circle cx='28' cy='32' r='15' fill='#d9342b'/><path d='M28 17 L22 12 M28 17 L34 12 M28 17 L28 9' stroke='#3f8a2e' stroke-width='4' stroke-linecap='round'/>",
    haricot: "<path d='M10 44 C22 38 32 24 46 12' stroke='#4f9a3a' stroke-width='9' stroke-linecap='round' fill='none'/><path d='M14 30 C24 26 34 20 44 28' stroke='#3f8a2e' stroke-width='6' stroke-linecap='round' fill='none'/>",
    potiron: "<ellipse cx='28' cy='32' rx='22' ry='15' fill='#e8821e'/><path d='M18 20 C14 32 18 44 24 46 M38 20 C42 32 38 44 32 46 M28 18 L28 47' stroke='#c4631a' stroke-width='2' fill='none'/><rect x='25' y='12' width='6' height='8' rx='2' fill='#4f8a2e'/>",
    coccinelle: "<ellipse cx='28' cy='30' rx='18' ry='15' fill='#d8302a'/><path d='M28 15 L28 45' stroke='#1a1a1a' stroke-width='2'/><circle cx='20' cy='26' r='3' fill='#1a1a1a'/><circle cx='36' cy='26' r='3' fill='#1a1a1a'/><circle cx='20' cy='37' r='3' fill='#1a1a1a'/><circle cx='36' cy='37' r='3' fill='#1a1a1a'/><circle cx='28' cy='13' r='7' fill='#1a1a1a'/>",
    ver: "<path d='M6 38 C14 24 22 48 30 34 C38 20 44 44 50 30' stroke='#d8909a' stroke-width='9' stroke-linecap='round' fill='none'/>",
    abeille: "<ellipse cx='28' cy='32' rx='16' ry='11' fill='#f2c230'/><path d='M22 22 L22 42 M30 22 L30 42' stroke='#2a2018' stroke-width='5'/><ellipse cx='24' cy='19' rx='9' ry='6' fill='#dde8f0' opacity='.85'/><circle cx='43' cy='32' r='5' fill='#2a2018'/>",
  };
  return w + (VIS_PAR_ID[id] ? "<rect width='56' height='56' rx='8' fill='#e8f0d8'/>" : sol) + (f[id] || "") + "</svg>";
}
function pg_stadeSvg(s, coul) {
  const w = "<svg width='48' height='48' viewBox='0 0 48 48' aria-hidden='true' style='flex:none'><rect x='3' y='38' width='42' height='6' rx='3' fill='#6a4a2a'/>";
  if (s < 0) return w + "<text x='24' y='30' text-anchor='middle' font-size='12' fill='#7a6a4a'>vide</text></svg>";
  const h = [4, 9, 16, 24, 28][s];
  return w + (s === 0 ? "<circle cx='24' cy='36' r='3' fill='#3a2a18'/>" : "<path d='M24 38 L24 " + (38 - h) + "' stroke='#4f8a2e' stroke-width='3'/><ellipse cx='" + 18 + "' cy='" + (38 - h) + "' rx='7' ry='4' fill='#6ab04a'/><ellipse cx='30' cy='" + (38 - h) + "' rx='7' ry='4' fill='#6ab04a'/>") + (s === 4 ? "<circle cx='24' cy='32' r='6' fill='" + coul + "'/>" : "") + "</svg>";
}

// ---------- jouer : semer, arroser, récolter, offrir ----------
function pg_gagnerFiche(d, id) {
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  if (nouveau) {
    const nom = PAR_ID[id] ? PAR_ID[id].nom.toLowerCase() : VIS_PAR_ID[id].nom.toLowerCase();
    pg_sauf(() => ajouterAuJournal("Nouvelle fiche du potager : " + nom + " (carnet, onglet Potager)."));
  }
  return nouveau;
}
function pg_semer(i, id) {
  const d = pg_donnees(), c = PAR_ID[id]; if (!d || !c || d.carres[i]) return;
  if (c.semis.indexOf(pg_saison()) < 0) { pg_ouvrir("Ce n'est pas la bonne saison pour semer des " + c.pluriel + "."); return; }
  d.carres[i] = { c: id, jours: 0, dernier: -1 };
  pg_gagnerFiche(d, id);
  pg_sauf(() => sonEffet("menu"));
  pg_sauf(() => sauver());
  pg_dessiner();
  pg_ouvrir("Tu sèmes des " + c.pluriel + " dans le carré " + (i + 1) + ". Il faut maintenant arroser chaque jour.");
}
function pg_arroser(i) {
  const d = pg_donnees(); if (!d) return;
  const q = d.carres[i]; if (!q) return;
  const jour = pg_jour();
  let info = "";
  if (pg_pret(q)) info = "Ce carré est prêt : il n'a plus besoin d'eau, tu peux récolter.";
  else if (pg_saison() === "hiver") info = "En hiver, la terre dort : presque rien ne pousse dehors.";
  else if (q.dernier >= jour) info = "Ce carré est déjà arrosé aujourd'hui : un arrosage par jour suffit, on ne gaspille pas l'eau.";
  else if (pg_eau() <= 0) info = "L'arrosoir est vide. Va le remplir au tonneau d'eau de pluie, près de la table de la pépinière.";
  else {
    pg_changerEau(-1); q.dernier = jour; q.jours++;
    pg_sauf(() => sonEffet("soin"));
    pg_sauf(() => sauver());
    pg_dessiner();
    info = pg_pret(q) ? "Bravo, c'est prêt à récolter !" : "Tu arroses doucement : la terre boit l'eau de pluie. À demain !";
  }
  pg_ouvrir(info);
}
function pg_recolter(i) {
  const d = pg_donnees(); if (!d) return;
  const q = d.carres[i]; if (!q || !pg_pret(q)) return;
  const c = PAR_ID[q.c];
  const stock = d.recoltes[q.c] || 0;
  d.recoltes[q.c] = Math.min(STOCK_MAX, stock + c.gain);
  d.total[q.c] = (d.total[q.c] || 0) + c.gain;
  d.carres[i] = null;
  const saison = pg_saison(), nouvelleSaison = SAISONS_RECOLTE.indexOf(saison) >= 0 && !d.saisons[saison];
  if (SAISONS_RECOLTE.indexOf(saison) >= 0) d.saisons[saison] = 1;
  pg_gagnerFiche(d, q.c);
  const epl = pg_sauf(() => typeof compostEpluchures === "function" ? compostEpluchures(c.gain >= 4 ? 2 : 1) : 0) || 0;   // compost.js : les épluchures
  const premiere = d.total[q.c] === c.gain;
  if (premiere) pg_sauf(() => ajouterAuJournal("Première récolte au potager : " + c.gain + " " + (c.gain > 1 ? c.pluriel : c.nom.toLowerCase()) + " (" + saison + ")."));
  if (nouvelleSaison) pg_sauf(() => ajouterAuJournal("Une récolte au potager en " + saison + " (" + pg_nbSaisons(pg_partie()) + " saison" + (pg_nbSaisons(pg_partie()) > 1 ? "s" : "") + " sur 3)."));
  pg_sauf(() => sonEffet("niveau"));
  pg_sauf(() => sauver());
  pg_dessiner();
  let tro = ""; pg_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(pg_partie()) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  pg_ouvrir("Tu récoltes " + c.gain + " " + (c.gain > 1 ? c.pluriel : c.nom.toLowerCase()) + " ! Lave-" + (c.gain > 1 ? "les" : "le") + " bien et mange-" + (c.gain > 1 ? "les" : "le") + " avec un adulte, ou offre-" + (c.gain > 1 ? "les" : "le") + " à un villageois." + (epl ? " Les épluchures vont dans ton sac pour le compost." : "") + tro);
}
function pg_terreau(i) {   // compost.js : une poignée de terreau, une seule fois par semis (1 jour de croissance en plus)
  const d = pg_donnees(); if (!d) return;
  const q = d.carres[i]; if (!q || q.terreau || pg_pret(q)) return;
  if (!pg_sauf(() => compostUtiliserTerreau())) { pg_ouvrir("Tu n'as pas de terreau. Fais-en au compost, près du potager."); return; }
  q.terreau = 1; q.jours = Math.min(PAR_ID[q.c].jours, q.jours + 1);
  pg_sauf(() => sonEffet("soin")); pg_sauf(() => sauver()); pg_dessiner();
  pg_ouvrir("Tu étales une poignée de terreau autour des racines : la plante est mieux nourrie, elle pousse un peu plus vite.");
}
function pg_regarderVisiteur(id) {
  const d = pg_donnees(), v = VIS_PAR_ID[id]; if (!d || !v) return;
  const nouveau = pg_gagnerFiche(d, id);
  pg_sauf(() => sonEffet("soin")); pg_sauf(() => sauver());
  const h = "<div class='pg_l'>" + pg_svg(id, 72) + "<div><b>" + esc(v.nom) + "</b><div class='pg_s'>On la trouve " + esc(v.ou) + ".</div></div></div><p class='pg_p'>" + esc(v.texte) + "</p><p class='pg_p pg_s'>Le savais-tu ? " + esc(v.fait) + "</p>" +
    "<p class='pg_p pg_s'>On regarde sans toucher, et on laisse le visiteur tranquille." + (nouveau ? " Nouvelle fiche dans le carnet !" : "") + "</p>";
  pg_fenetre(v.nom + " au potager", h, [{ t: "Mon potager", cl: "pg_v", f: () => pg_ouvrir() }], v.nom + ". " + v.texte + " Le savais-tu ? " + v.fait);
}
function pg_choixCulture(i) {
  const d = pg_donnees(); if (!d) return;
  const s = pg_saison(), ok = CULTURES.filter(c => c.semis.indexOf(s) >= 0);
  let h = "<p class='pg_p'>Que veux-tu semer dans le carré " + (i + 1) + " ?</p>";
  CULTURES.forEach(c => {
    const bon = c.semis.indexOf(s) >= 0;
    h += "<div class='pg_l'>" + pg_svg(c.id, 48) + "<div><b>" + esc(c.nom) + "</b><div class='pg_s'>" + esc(c.sem) + " Prêt après " + pl(c.jours, "jour d'arrosage", "jours d'arrosage") + ".</div></div><button type='button' class='pg_b " + (bon ? "pg_v" : "") + "' data-c='" + c.id + "'" + (bon ? "" : " disabled") + ">" + (bon ? "Semer" : "Pas de saison") + "</button></div>";
  });
  if (!ok.length) h += "<p class='pg_p pg_no'>Rien à semer dehors en hiver.</p>";
  pg_fenetre("Semer au potager", h, [{ t: "Mon potager", cl: "pg_g", f: () => pg_ouvrir() }], "Que veux-tu semer dans le carré " + (i + 1) + " ? À cette saison : " + (ok.length ? ok.map(c => c.nom).join(", ") : "rien, c'est l'hiver") + ".", b => {
    b.querySelectorAll("[data-c]").forEach(bt => bt.addEventListener("click", () => pg_semer(i, bt.dataset.c)));
  });
}
function pg_texteSaison() {
  const s = pg_saison();
  return s === "hiver" ? "C'est l'hiver : la terre se repose, rien à semer dehors. Les plantes en cours attendent le printemps." :
    s === "printemps" ? "Au printemps, on sème des radis et des salades." :
    s === "été" ? "En été, on sème des tomates, des haricots et des potirons. La terre sèche vite : arrose chaque jour, mais une seule fois." :
    "En automne, on récolte les tomates, les haricots et les potirons, et on peut encore semer un potiron.";
}
function pg_ouvrir(message) {
  const d = pg_donnees(); if (!d) return;
  const jour = pg_jour(), hiver = pg_saison() === "hiver";
  let h = "";
  if (message) h += "<p class='pg_p pg_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='pg_p'>" + esc(pg_texteSaison()) + "</p>";
  h += "<p class='pg_p'>Arrosoir : <b>" + pg_eau() + " / " + EAU_MAX + "</b> (à remplir au tonneau d'eau de pluie de la pépinière)</p><div class='pg_bar pg_eau' aria-hidden='true'><i style='width:" + Math.round(100 * pg_eau() / EAU_MAX) + "%'></i></div>";
  const st = CULTURES.filter(c => d.recoltes[c.id] > 0);
  h += "<p class='pg_p'>Mes récoltes : " + (st.length ? st.map(c => "<b>" + d.recoltes[c.id] + "</b> " + esc(d.recoltes[c.id] > 1 ? c.pluriel : c.nom.toLowerCase())).join(", ") + " (à offrir aux villageois)" : "<span class='pg_no'>rien pour l'instant</span>") + "</p>";
  h += "<h3>Les 4 carrés</h3>";
  d.carres.forEach((q, i) => {
    if (!q) { h += "<div class='pg_l'>" + pg_stadeSvg(-1) + "<div><b>Carré " + (i + 1) + "</b> <span class='pg_no'>vide</span><div class='pg_act'><button type='button' class='pg_b pg_v' data-a='semer' data-i='" + i + "'" + (hiver ? " disabled" : "") + ">" + (hiver ? "Rien à semer en hiver" : "Semer") + "</button></div></div></div>"; return; }
    const c = PAR_ID[q.c], s = pg_stade(q), pret = s === 4, arrose = q.dernier >= jour, v = pg_visiteur(q);
    h += "<div class='pg_l'>" + pg_stadeSvg(s, c.coul) + "<div><b>Carré " + (i + 1) + " : " + esc(c.nom) + "</b> · " + STADES[s] + (pret ? " <span class='pg_ok'>(prêt)</span>" : "") +
      "<div class='pg_bar' aria-hidden='true'><i style='width:" + Math.min(100, Math.round(100 * q.jours / c.jours)) + "%'></i></div><div class='pg_s'>" +
      (pret ? "Prêt : tu peux récolter." : (hiver ? "La terre dort en hiver." : arrose ? "Arrosé aujourd'hui." : "À arroser aujourd'hui.") + " " + q.jours + " jour" + (q.jours > 1 ? "s" : "") + " d'eau sur " + c.jours + ".") + (v ? " Un visiteur : " + esc(VIS_PAR_ID[v].nom.toLowerCase()) + "." : "") + "</div>" +
      "<div class='pg_act'>" + (pret ? "<button type='button' class='pg_b pg_v' data-a='recolter' data-i='" + i + "'>Récolter</button>" : "<button type='button' class='pg_b pg_e' data-a='arroser' data-i='" + i + "'>Arroser</button>") +
      (!pret && !q.terreau && !hiver && typeof compostTerreau === "function" && compostTerreau() > 0 ? "<button type='button' class='pg_b pg_v' data-a='terreau' data-i='" + i + "'>Mettre du terreau</button>" : "") +
      (v ? "<button type='button' class='pg_b' data-a='visiteur' data-v='" + v + "'>Regarder " + esc(VIS_PAR_ID[v].art) + "</button>" : "") + "</div></div></div>";
  });
  h += "<p class='pg_p pg_s'>" + esc(SECURITE) + "</p>";
  h += "<p class='pg_p'>Récoltes faites en : <b>" + pg_nbSaisons(pg_partie()) + " saison" + (pg_nbSaisons(pg_partie()) > 1 ? "s" : "") + " sur 3</b> (printemps, été, automne)" + (potagerComplet(pg_partie()) ? " · 🏆 Jardin du potager" : "") + "</p>";
  const nb = d.carres.filter(Boolean).length;
  const voix = "Mon potager. " + (message || "") + " " + pg_texteSaison() + " Arrosoir : " + pg_eau() + " sur " + EAU_MAX + ". " + (nb ? pl(nb, "carré planté", "carrés plantés") + " sur " + NB + "." : "Aucun carré planté.") + " " + SECURITE;
  pg_fenetre("Mon potager", h, [{ t: "Voir les fiches", cl: "pg_g", f: () => { pg_fermer(); pg_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "potager"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix, b => {
    b.querySelectorAll("[data-a]").forEach(bt => bt.addEventListener("click", () => {
      const a = bt.dataset.a, i = +bt.dataset.i;
      if (a === "semer") pg_choixCulture(i); else if (a === "arroser") pg_arroser(i); else if (a === "recolter") pg_recolter(i); else if (a === "terreau") pg_terreau(i); else pg_regarderVisiteur(bt.dataset.v);
    }));
  });
}
function ouvrirPotager() { pg_ouvrir(); }

// offrir une récolte : bouton à ajouter dans la fenêtre de parole d'un villageois (villages.js)
function potagerCadeau(nom) {
  const d = pg_donnees(); if (!d || !nom) return null;
  const stock = CULTURES.filter(c => d.recoltes[c.id] > 0);
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "pg_b pg_v";
  btn.style.cssText = "margin:8px 4px 0 0;font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#4a8a3a;color:#fff";
  const deja = d.dons[nom] != null && d.dons[nom] >= pg_jour();
  if (!stock.length) return null;
  btn.textContent = deja ? "Déjà offert aujourd'hui" : "Offrir une récolte (" + stock.map(c => d.recoltes[c.id] + " " + (d.recoltes[c.id] > 1 ? c.pluriel : c.nom.toLowerCase())).join(", ") + ")";
  if (deja) { btn.disabled = true; btn.style.opacity = ".6"; return btn; }
  btn.addEventListener("click", () => {
    const d2 = pg_donnees(), s2 = CULTURES.filter(c => d2.recoltes[c.id] > 0); if (!s2.length) return;
    const c = s2[Math.floor(Math.random() * s2.length)];
    d2.recoltes[c.id]--; if (d2.recoltes[c.id] <= 0) delete d2.recoltes[c.id];
    d2.dons[nom] = pg_jour(); d2.nbDons++;
    const p = pg_partie(); if (p) p.pieces = (p.pieces || 0) + PIECES_CADEAU;
    pg_sauf(() => ajouterAuJournal("Tu as offert " + c.art + " du potager à " + nom + " : +" + PIECES_CADEAU + " pièces."));
    pg_sauf(() => sonEffet("niveau")); pg_sauf(() => sauver());
    const dit = nom + " : « Merci beaucoup ! " + pg_maj1(c.art) + " du potager, quelle belle récolte. Je le laverai bien avant de le manger. » (+" + PIECES_CADEAU + " pièces)";
    btn.disabled = true; btn.style.opacity = ".6"; btn.textContent = "Offert, merci !";
    const rep = document.createElement("p"); rep.setAttribute("role", "status"); rep.style.cssText = "margin:8px 0 0;line-height:1.4"; rep.textContent = dit;
    if (btn.parentNode) btn.parentNode.appendChild(rep);
    pg_sauf(() => VOIX.lire(dit, { origine: "potager" }));
  });
  return btn;
}

// ---------- l'invite « Appuie sur E » ----------
function potagerProche(p) {
  if (!PT.pret || !p || !pg_partie() || !PT.pos) return null;
  if (Math.hypot(p.x - PT.pos.x, p.z - PT.pos.z) < 4.2) return { texte: "Appuie sur E pour ouvrir « Mon potager »", faire: () => pg_ouvrir() };
  return null;
}

// ---------- chaque image ----------
// La pluie arrose les carrés semés (une seule fois par jour de jeu, jamais en plus d'un arrosage déjà fait) et les pots de la pépinière, et remplit le tonneau.
let PT_msgPluie = -1;
function pg_pluie() {
  const m = pg_sauf(() => ambiance.meteoA(PT.pos.x, PT.pos.z));
  if (m !== "pluie" && m !== "orage") return;
  const d = pg_donnees(); if (!d) return;
  const jour = pg_jour(); let n = 0;
  if (pg_saison() !== "hiver") for (const q of d.carres) { if (q && !pg_pret(q) && q.dernier < jour) { q.dernier = jour; q.jours++; n++; } }
  const pots = pg_sauf(() => typeof pepiniereArroserPluie === "function" ? pepiniereArroserPluie() : 0) || 0;
  if (n) pg_dessiner();
  if ((n || pots) && PT_msgPluie !== jour) {
    PT_msgPluie = jour;
    pg_sauf(() => messageTemporaire("La pluie a arrosé ton potager. Le tonneau d'eau de pluie est plein.", 4500));
  }
  if (n || pots) pg_sauf(() => sauver());
}
function majPotager(dt, t, jp) {
  if (!PT.pret || !jp) return;
  const p = pg_partie();
  if (PT.laPartie !== p) { PT.laPartie = p; PT.sig = ""; PT.carres.forEach(C => { C.sig = "#"; }); pg_dessiner(); }   // partie chargée APRÈS la construction du monde
  PT.dernier += dt;
  if (PT.dernier < 0.5) { if (!pg_reduit()) pg_animer(t); return; }
  PT.dernier = 0;
  pg_pluie();
  const loin = Math.hypot(jp.x - PT.pos.x, jp.z - PT.pos.z) > 95;
  PT.groupe.visible = !loin;
  if (!loin) { pg_dessiner(); pg_fonduEtiquettes(); }
}
function pg_animer(t) {   // l'abeille bourdonne tout doucement (arrêté avec « Réduire les mouvements »)
  if (!PT.groupe.visible) return;
  PT.carres.forEach((C, i) => { if (C.vis.userData.v === "abeille" && C.vis.children.length) { C.vis.position.y = 0.18 + Math.sin(t * 3 + i) * 0.05; C.vis.rotation.y = t * 0.8 + i; } });
}

function construirePotager(scene, monde) {
  PT.scene = scene; PT.monde = monde;
  PT.groupe = new THREE.Group(); scene.add(PT.groupe);
  PT.pos = pg_chercherPlace();
  pg_construireDecor();
  PT.pret = true;
  PT.laPartie = null;
}

// ---------- l'onglet « Potager » du carnet ----------
function potagerHtml() {
  const d = pg_donnees();
  let h = "<div id='pg_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🥕 Le potager de saison</h3><button type='button' class='k_btn' onclick='potagerEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le potager apparaît quand une partie est lancée.</p></div>";
  h += "<p>Près de la pépinière, 4 carrés de potager : on sème chaque légume à sa saison, on arrose une fois par jour avec l'eau de pluie, puis on récolte. En hiver, rien à semer dehors : la terre se repose. " + esc(SECURITE) + "</p>";
  h += "<p><b>Récoltes en " + pg_nbSaisons(pg_partie()) + " saison" + (pg_nbSaisons(pg_partie()) > 1 ? "s" : "") + " sur 3</b>" + (potagerComplet(pg_partie()) ? " · 🏆 Trophée « Jardin du potager »" : "") + " · " + pl(d.nbDons, "cadeau offert", "cadeaux offerts") + "</p>";
  h += "<h4 style='margin:10px 0 2px'>Les légumes</h4>";
  CULTURES.forEach(c => {
    if (!d.vues[c.id]) { h += "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:56px;text-align:center'>❔</span><span><b>Un légume à découvrir</b><br>Indice : à semer en " + esc(c.semis.join(" ou en ")) + ".</span></div>"; return; }
    h += "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'>" + pg_svg(c.id, 56) + "<div><b style='font-size:1.1em'>" + esc(c.nom) + "</b>" + (d.total[c.id] ? " <b style='color:#2a6a1a'>(" + d.total[c.id] + " récolté" + (d.total[c.id] > 1 ? "s" : "") + ")</b>" : "") +
      "<br><b>Quand semer :</b> " + esc(c.sem) + "<br><b>Comment ça pousse :</b> " + esc(c.pousse) + "<br><b>Visiteur :</b> " + esc(VIS_PAR_ID[c.visiteur].nom.toLowerCase()) + "<br><b>Le savais-tu ?</b> " + esc(c.fait) + "</div></div>";
  });
  h += "<h4 style='margin:10px 0 2px'>Les visiteurs du potager</h4>";
  VISITEURS.forEach(v => {
    if (!d.vues[v.id]) { h += "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:56px;text-align:center'>❔</span><span><b>Un visiteur à découvrir</b><br>Indice : on le trouve " + esc(v.ou) + ". Ouvre le potager et regarde-le.</span></div>"; return; }
    h += "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'>" + pg_svg(v.id, 56) + "<div><b style='font-size:1.1em'>" + esc(v.nom) + "</b><br>" + esc(v.texte) + "<br><b>Le savais-tu ?</b> " + esc(v.fait) + "</div></div>";
  });
  h += "<p><button type='button' class='k_btn' onclick='potagerOuvrirDepuisCarnet()'>Ouvrir mon potager</button></p></div>";
  return h;
}
function potagerEcouter() { pg_sauf(() => { const el = document.getElementById("pg_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "potager" }); }); }
function potagerOuvrirDepuisCarnet() {
  pg_sauf(() => fermerCarnet());
  setTimeout(() => { if (pg_enJeu()) pg_ouvrir(); }, 0);
}

function potagerEssais() {
  const d = pg_donnees() || { carres: [], recoltes: {}, total: {}, saisons: {}, vues: {}, dons: {}, nbDons: 0 };
  return { pret: PT.pret, pos: PT.pos, carres: d.carres, recoltes: d.recoltes, total: d.total, saisons: d.saisons, vues: d.vues, dons: d.dons, nbDons: d.nbDons, eau: pg_eau(), jour: pg_jour(), obstacles: PT.obs.length,
    dessines: PT.carres.map(C => ({ sig: C.sig, nb: C.plantes.children.length, vis: C.vis.children.length, v: C.vis.userData.v || null })), fenetre: !!fond };
}

window.construirePotager = construirePotager; window.majPotager = majPotager; window.potagerProche = potagerProche; window.ouvrirPotager = ouvrirPotager;
window.potagerHtml = potagerHtml; window.potagerEcouter = potagerEcouter; window.potagerOuvrirDepuisCarnet = potagerOuvrirDepuisCarnet; window.potagerCadeau = potagerCadeau;
window.potagerComplet = potagerComplet; window.potagerEssais = potagerEssais; window.potagerRetirerObstacles = pg_retirerObstacles;
})();
