// villages.js : les 7 villages du monde (voir VILLAGES.md) : bâtiments, habitants, fenêtres d'action.
//
// INTERFACE (trois globales seulement, tout le reste est caché dans une fonction) :
//   construireVillages(scene, monde)  construit chaque village de monde.villages = [{nom, x, z, rayon}] (terrain plat),
//                                     utilise monde.hauteurSol(x,z) et monde.ajouterObstacles([{x,z,r,cam}]).
//   majVillages(dt, t, joueurPos)     animations des habitants (seulement ceux des villages proches).
//   actionProche(joueurPos)           null, ou {texte: "Appuie sur E pour ...", faire: fonction} (bâtiment ou habitant à < 3,5).
//                                     Renvoie null si une fenêtre de village est ouverte.
// Les fenêtres (boutique, éleveur, enclos, échange, mission, carnet, dialogues) sont créées ici en HTML ;
// pendant qu'une est ouverte : etat = "village" ; à la fermeture (Échap ou bouton) : etat = "pre".
//
// DONNÉES DE PARTIE ajoutées si absentes : partie.pieces (100), partie.objets {panierBon, panierTresBon, soinPetit,
//   soinGrand, fruit}, partie.enclos [], partie.insignes [] (noms d'éléments), partie.vues [] (noms), partie.missions {}.
//   Les paniers normaux restent dans partie.paniers (jeu.js). Les créatures de l'enclos sont des objets comme ceux de equipe.
//   Pour le carnet : jeu.js peut pousser le nom dans partie.vues à chaque rencontre ; les « capturées » sont
//   déduites de equipe + enclos (+ partie.capturees [] si jeu.js la remplit).
//   Les objets (soins, fruits, bons paniers) sont achetés ici ; leur USAGE en combat est à brancher dans jeu.js.
//
// COMBAT CONTRE UNE PERSONNE : ce fichier appelle la globale (à ajouter dans jeu.js)
//   lancerCombatDresseur(dresseur, surFin)
//     dresseur = { nom, phrase, equipe: [créatures faites par nouvelleCreature(nom, niv)], recompense: pièces, insigne: "Plante"|... ou null }
//     surFin(gagne: boolean)  à appeler à la fin du combat : donne les pièces / l'insigne (et affiche un message dans une fenêtre).
//   Avant l'appel, la fenêtre est fermée (etat = "pre"). Si la fonction n'existe pas : message « Combat bientôt disponible ».
//
// Globales de jeu.js utilisées : FICHE, CREATURES, nouvelleCreature, stats, partie, sauver, majEquipe, etat, modele (modeles.js),
//   et si elles existent : COULEUR, pastille, majCompagnon.
(function () {
"use strict";

// ---------- outils ----------
const MATS = {}, GEOS = {};
function mat(c) { return MATS[c] || (MATS[c] = new THREE.MeshLambertMaterial({ color: c })); }
function geo(cle, f) { return GEOS[cle] || (GEOS[cle] = f()); }
const BOITE = (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const CYL = (r1, r2, h, n = 10) => geo(`c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
const SPH = (r, a = 10, b = 8) => geo(`s${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b));
function mesh(g, couleur, x, y, z, parent, ombre) {
  const m = new THREE.Mesh(g, mat(couleur));
  m.position.set(x, y, z);
  if (ombre) { m.castShadow = true; m.receiveShadow = true; }
  if (parent) parent.add(m);
  return m;
}
const PYR = () => geo("pyr", () => { const g = new THREE.ConeGeometry(1, 1, 4); g.rotateY(Math.PI / 4); return g; });
const PRISME = () => geo("prisme", () => {
  const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(1, 0); s.lineTo(0, 1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g;
});
let graine = 11;
let skinV = null;   // Codeur 393 : le style du village en cours de construction dans un monde à profil (villages-mondes.js), sinon null = comme avant
function hasard() { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }
function choisir(l) { return l[Math.floor(hasard() * l.length)]; }
const COUL = (el) => (typeof COULEUR !== "undefined" && COULEUR[el]) || 0xbbbbbb;
function lis(el) { return ["Air", "Glace", "Électrique", "Métal"].includes(el); }
function pastilleEl(el) {
  if (typeof pastille === "function") return pastille(el);
  return `<span class="v-past" style="background:#${COUL(el).toString(16).padStart(6, "0")}">${el}</span>`;
}
function setEtat(v) { try { etat = v; } catch (e) { /* pas de variable etat */ } }
function etatCourant() { try { return etat; } catch (e) { return "pre"; } }

// ---------- données de partie ----------
function donnees() {
  const p = partie;
  if (p.pieces == null) p.pieces = 100;
  if (!p.objets) p.objets = {};
  if (!p.objetsTenus || typeof p.objetsTenus !== "object") p.objetsTenus = {};
  for (const k of ["panierBon", "panierTresBon", "soinPetit", "soinGrand", "fruit"]) if (p.objets[k] == null) p.objets[k] = 0;
  if (!Array.isArray(p.enclos)) p.enclos = [];
  if (!Array.isArray(p.insignes)) p.insignes = [];
  if (!Array.isArray(p.vues)) p.vues = [];
  if (!p.missions || typeof p.missions !== "object") p.missions = {};
  if (p.paniers == null) p.paniers = 0;
  return p;
}
function enregistrer() {
  sauver();
  try { majEquipe(); } catch (e) { /* pas d'interface */ }
  if (typeof majCompagnon === "function") { try { majCompagnon(); } catch (e) { /* rien */ } }
}
function niveauMoyen() { const e = partie.equipe; return e.reduce((s, c) => s + c.niv, 0) / e.length; }
const toutes = () => partie.equipe.concat(donnees().enclos);
function prixVente(c) { return 15 + 10 * c.niv + (FICHE[c.nom].stade >= 2 ? 15 + 10 * c.niv : 0); } // ×2 si grande forme (ou plus)
function evolueDe(nom) { return formeDeBase(nom); }   // Codeur 247 : la forme de base, jusqu'à 4 stades

// ---------- les fenêtres HTML ----------
let ecranOuvert = null;
(function style() {
  const s = document.createElement("style");
  s.textContent = `
  .v-fen{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.55);padding:16px;z-index:50;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a1f}
  .v-boite{background:rgba(255,255,255,.96);border-radius:16px;padding:20px;max-width:640px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .v-boite h2{margin:0 0 4px;font-size:24px}
  .v-sous{opacity:.7;font-size:14px;margin-bottom:10px}
  .v-ligne{display:flex;align-items:center;gap:10px;background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:6px 0}
  .v-ligne .v-txt{flex:1;font-size:15px}
  .v-btn{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:7px 14px;cursor:pointer}
  .v-btn:hover{background:#2f7a2b}.v-btn:disabled{background:#b9c2b6;cursor:default}
  .v-btn.pasassez{background:#b9c2b6}
  .v-btn.gris{background:#6d7a6b}.v-btn.or{background:#e2b23a;color:#3a2c00}
  .v-msg{background:#fff6d8;border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px;position:sticky;top:-20px;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,.18)}   /* Codeur 241 : le message (« Merci ! », « Il te manque… ») reste en haut quand la liste est défilée */
  .v-past{display:inline-block;padding:2px 8px;border-radius:8px;color:#fff;font-size:12px;font-weight:600}
  .v-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:560px){.v-cols{grid-template-columns:1fr}}
  .v-pieces{float:right;background:#e2b23a;border-radius:10px;padding:3px 10px;font-weight:700}
  .v-pied{margin-top:12px;text-align:right;position:sticky;bottom:-20px;padding:10px 0 0;background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.96) 35%)}   /* Codeur 241 : « Fermer » reste en bas de la fenêtre même quand la liste défile (boutique au téléphone : il fallait défiler 1100 px) */
  .v-parole{font-size:17px;line-height:1.4;margin:10px 0}`;
  document.head.appendChild(s);
})();

function btn(texte, f, off, classe) {
  const b = document.createElement("button");
  b.className = "v-btn " + (classe || ""); b.textContent = texte; b.disabled = !!off;
  b.addEventListener("click", f);
  return b;
}
function ligne(html, ...boutons) {
  const l = document.createElement("div"); l.className = "v-ligne";
  const t = document.createElement("div"); t.className = "v-txt"; t.innerHTML = html; l.appendChild(t);
  for (const b of boutons) if (b) l.appendChild(b);
  return l;
}
function descCrea(c) {
  const s = stats(c);
  return `<b>${c.nom}</b> niv. ${c.niv} ${pastilleEl(FICHE[c.nom].elements || FICHE[c.nom].element)} <span style="font-size:12px;opacity:.7">PV ${Math.max(0, c.pv)}/${s.pv}</span>`;
}
function fermer() {
  if (!ecranOuvert) return;
  ecranOuvert.el.remove();
  ecranOuvert = null;
  setEtat("pre");
}
// remplir(corps, ecran) ; ecran.dire(texte) affiche un message et redessine
function ouvrir(titre, sousTitre, remplir) {
  if (ecranOuvert) fermer();
  const el = document.createElement("div"); el.className = "v-fen";
  const boite = document.createElement("div"); boite.className = "v-boite";
  el.appendChild(boite); document.body.appendChild(el);
  const ecran = { el, msg: "", rafraichir: null, dire(t) { this.msg = t; this.rafraichir(); } };
  ecran.rafraichir = function () {
    donnees();
    boite.innerHTML = "";
    const h = document.createElement("div");
    h.innerHTML = `<span class="v-pieces">${partie.pieces} pièces</span><h2>${titre}</h2>` + (sousTitre ? `<div class="v-sous">${sousTitre}</div>` : "");
    boite.appendChild(h);
    if (ecran.msg) { const m = document.createElement("div"); m.className = "v-msg"; m.textContent = ecran.msg; boite.appendChild(m); }
    remplir(boite, ecran);
    const pied = document.createElement("div"); pied.className = "v-pied";
    pied.appendChild(btn("Fermer", fermer, false, "gris")); boite.appendChild(pied);
  };
  ecranOuvert = ecran;
  setEtat("village");
  ecran.rafraichir();
  return ecran;
}
window.addEventListener("keydown", e => { if (ecranOuvert && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); fermer(); } });

function message(titre, texte, boutonTexte) {
  ouvrir(titre, "", (c) => { const p = document.createElement("div"); p.className = "v-parole"; p.textContent = texte; c.appendChild(p); });
}

// ---------- les contenus des villages ----------
const VILLAGES = [
  { cle: "pre", mots: ["pré", "pre"], elems: ["Plante"], lo: 3, hi: 6, defi: [8, 10],
    ferme: ["Moussinet", "Trèflet", "Voletin"], chef: ["Capucine"],
    dresseurs: [["Léa", "J'adore me promener entre les fleurs !", ["Trèflet", "Pollinou"]], ["Hugo", "Mon Voletin plane plus haut que les toits !", ["Voletin", "Moussinet", "Lierrot"]]],
    echange: { veut: "Trèflet", donne: "Voletin", nom: "Rose", phrase: "J'ai toujours rêvé d'un trèfle à quatre feuilles." },
    mission: { type: "montrer", nom: "Clapotin", texte: "Montre-moi un Clapotin, je n'en ai jamais vu de près !", pieces: 40, vehicule: "velo", tenus: { "Baie de soin": 1 } } },
  { cle: "port", mots: ["port"], elems: ["Eau"], lo: 5, hi: 9, defi: [11, 13],
    ferme: ["Clapotin", "Loutrin", "Castorin"], chef: ["Marin"],
    dresseurs: [["Jade", "Les vagues m'ont appris la patience.", ["Clapotin", "Gouttelune", "Bulleau"]], ["Théo", "Mes loutres adorent les bateaux !", ["Loutrin", "Coquillou"]], ["Zoé", "Tu sens l'air de la mer ? C'est le meilleur.", ["Ruisselot", "Castorin", "Perlin"]]],
    echange: { veut: "Mottinet", donne: "Coquillou", nom: "Basile", phrase: "Je cherche une petite taupe de terre pour mon jardin." },
    mission: { type: "fruits", n: 3, texte: "Rapporte-moi 3 fruits pour le goûter des pêcheurs !", pieces: 50, vehicule: "barque" } },
  { cle: "carrieres", mots: ["carrière", "carriere"], elems: ["Pierre"], lo: 6, hi: 11, defi: [13, 15],
    ferme: ["Galetou", "Marmottin", "Quartzou"], chef: ["Bastien"],
    dresseurs: [["Basile", "Les cailloux, c'est comme les amis : solides.", ["Galetou", "Graviot"]], ["Inès", "Ma marmotte dort sur un tas de pierres.", ["Marmottin", "Silexin"]], ["Tom", "Je taille la roche depuis tout petit.", ["Quartzou", "Ardoison", "Basaltin"]]],
    echange: { veut: "Perlin", donne: "Graviot", nom: "Colette", phrase: "Une perle ! J'en voudrais tant pour mon collier." },
    mission: { type: "capturer", element: "Terre", texte: "Attrape une créature de Terre, j'aimerais l'étudier.", objets: { soinPetit: 2 }, tenus: { "Coussin dur": 1 } } },
  { cle: "dunes", mots: ["dune"], elems: ["Terre"], lo: 6, hi: 11, defi: [13, 15],
    ferme: ["Suricou", "Sabloux", "Cactinet"], chef: ["Soraya"],
    dresseurs: [["Malo", "Dans le sable, on trouve de tout !", ["Suricou", "Mottinet", "Sabloux"]], ["Rose", "Chut, mon suricate fait le guet.", ["Lapiterre", "Argilou"]], ["Yanis", "Mes fourmis sont très travailleuses.", ["Creusot", "Fourmigal", "Steppon"]]],
    echange: { veut: "Lierrot", donne: "Suricou", nom: "Ezra", phrase: "Il me faudrait un peu de vert dans les dunes." },
    mission: { type: "montrer", nom: "Suricou", texte: "Montre-moi un Suricou, les miens se sont cachés !", pieces: 40, objets: { fruit: 2 }, tenus: { "Plume légère": 1 } } },
  { cle: "sapins", mots: ["sapin"], elems: ["Glace"], lo: 10, hi: 15, defi: [17, 19],
    ferme: ["Givrou", "Flocounet", "Hermelin"], chef: ["Noélie"],
    dresseurs: [["Clara", "Il neige, c'est le bon moment pour jouer !", ["Givrou", "Flocounet"]], ["Léon", "Mon manteau est tout chaud, et toi ?", ["Musquet", "Morsinet"]], ["Anaïs", "Les sapins me racontent des histoires.", ["Polarin", "Neigeron", "Hermelin"]]],
    echange: { veut: "Tisonnet", donne: "Givrou", nom: "Violette", phrase: "Un petit renard roux pour me réchauffer les mains, s'il te plaît." },
    mission: { type: "capturer", element: "Glace", texte: "Attrape une créature de Glace pour la fête de l'hiver.", objets: { panierBon: 2 } } },
  { cle: "forges", mots: ["forge"], elems: ["Feu", "Métal"], lo: 10, hi: 16, defi: [18, 21],
    ferme: ["Boulonnet", "Fumichat", "Lucanin"], chef: ["Gaspard", "Odile"],
    dresseurs: [["Sacha", "Ça chauffe ici, mais c'est un bon travail.", ["Flamichon", "Braisille", "Crépitin"]], ["Colette", "Le métal chante quand on le frappe.", ["Boulonnet", "Ferrolin"]], ["Marius", "Mon Fumichat dort près du feu.", ["Cuivrot", "Lamelot", "Fumichat"]]],
    echange: { veut: "Flocounet", donne: "Boulonnet", nom: "Tess", phrase: "Un peu de fraîcheur dans la forge, ce serait si agréable." },
    mission: { type: "montrer", nom: "Boulonnet", texte: "Montre-moi un Boulonnet, je veux voir s'il est bien poli.", pieces: 60, tenus: { "Bandeau": 1 } } },
  { cle: "hauteurs", mots: ["hauteur"], elems: ["Électrique", "Air"], lo: 9, hi: 14, defi: [17, 20],
    ferme: ["Étincelou", "Mouettin", "Voltinet"], chef: ["Ezra", "Zéphyrine"],
    dresseurs: [["Fanny", "Le vent est fort aujourd'hui, accroche ta casquette !", ["Étincelou", "Voltinet"]], ["Paulin", "Mes oiseaux connaissent tous les nuages.", ["Mouettin", "Cigognot"]], ["Alix", "J'aime regarder l'orage de loin.", ["Libellair", "Ampérin", "Chouettin"]]],
    echange: { veut: "Galetou", donne: "Étincelou", nom: "Lila", phrase: "Un caillou bien lourd pour garder mon toit." },
    mission: { type: "capturer", element: "Air", texte: "Attrape une créature de l'Air, j'aimerais la voir voler de près.", objets: { soinGrand: 1 }, tenus: { "Pot de miel": 1 } } },
];
function configDe(vil, index) {
  try { const sk = window.VILLAGES_MONDES && window.VILLAGES_MONDES.cfg(vil, index); if (sk) return sk; } catch (e) { console.error(e); }   // Codeur 393 : villages des îles
  const n = (vil.nom || "").toLowerCase();
  return VILLAGES.find(c => c.mots.some(m => n.includes(m))) || VILLAGES[index % VILLAGES.length];
}

const PRENOMS = ["Mina", "Noé", "Lucas", "Margot", "Sacha", "Fanny", "Léon", "Odile", "Gaspard", "Alix", "Capucine", "Ezra", "Lila", "Marius", "Yanis", "Violette", "Tess", "Basile"];
const PAROLES = [
  "Quelle belle journée pour se promener !", "Les créatures du coin sont très gentilles.", "Va voir le refuge de soins si ton équipe est fatiguée.",
  "Dans les hautes herbes, on croise souvent des surprises.", "J'ai planté des fleurs devant ma porte, tu les vois ?",
  "Le puits donne une eau fraîche, c'est un vrai plaisir.", "Si tu aimes les défis, va voir l'arène !", "Prends ton temps, il n'y a pas de course.",
  "Mon petit compagnon adore le soleil.", "Bonne route, et reviens nous voir !",
];

// ---------- personnages ----------
const PEAUX = [0xf2c9a0, 0xe0b088, 0xc68a5e, 0x9a6540, 0xf6d9bd];
const CORPS = [0x3a6fd8, 0xd8443a, 0x4fae46, 0xe2b23a, 0x8a5bc4, 0x2fa6a0, 0xe07aa0, 0xe0803a];
const CHEVEUX = [0x3a2a1a, 0x6a4a2a, 0xc89a4a, 0x2a2a2a, 0xa85a2a];
function personnage(opts) {
  const g = new THREE.Group();
  const robe = opts.robe;
  mesh(robe ? CYL(0.2, 0.55, 1.15, 10) : CYL(0.42, 0.5, 1.1, 10), opts.corps, 0, 0.95, 0, g);
  mesh(SPH(0.36, 12, 10), opts.peau, 0, 1.8, 0, g);
  const jambes = [];
  for (const s of [-1, 1]) {
    const gr = new THREE.Group(); gr.position.set(s * 0.18, 0.5, 0);
    mesh(geo("jambe", () => { const q = new THREE.CylinderGeometry(0.13, 0.13, 0.5, 7); q.translate(0, -0.25, 0); return q; }), robe ? opts.peau : 0x3a3a4a, 0, 0, 0, gr);
    g.add(gr); jambes.push(gr);
  }
  const hautSphere = geo("calotte", () => new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2));
  if (opts.chapeau === "casquette") {
    mesh(hautSphere, opts.couvre, 0, 1.86, 0, g); mesh(BOITE(0.5, 0.05, 0.3), opts.couvre, 0, 1.9, 0.38, g);
  } else if (opts.chapeau === "paille") {
    mesh(CYL(0.6, 0.6, 0.04, 14), 0xe8c86a, 0, 2.03, 0, g); mesh(CYL(0.28, 0.3, 0.2, 10), 0xe8c86a, 0, 2.12, 0, g);
  } else if (opts.chapeau === "bonnet") {
    mesh(hautSphere, opts.couvre, 0, 1.87, 0, g); mesh(SPH(0.08, 6, 5), 0xffffff, 0, 2.28, 0, g);
  } else mesh(hautSphere, opts.cheveux, 0, 1.85, -0.02, g);
  for (const s of [-1, 1]) mesh(SPH(0.04, 5, 4), 0x222222, s * 0.13, 1.84, 0.32, g);
  fusionnerCorps(g);   // corps, tête, chapeau, yeux : 1 seul maillage (les jambes restent à part, elles bougent)
  return { g, jambes };
}
// Fusionne les petits maillages posés directement dans g (positions locales, couleurs dans les sommets) : même image, moins d'appels de dessin.
function fusionnerCorps(g) {
  const pos = [], nor = [], col = [], liste = g.children.filter(o => o.isMesh && !o.isInstancedMesh && o.material && o.material.isMeshLambertMaterial && !o.material.map && !o.castShadow);
  if (liste.length < 2) return;
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const o of liste) {
    o.updateMatrix(); nm.getNormalMatrix(o.matrix);
    const ge = o.geometry, ind = ge.index ? ge.index.array : null, P = ge.attributes.position, N = ge.attributes.normal, n = ind ? ind.length : P.count, c = o.material.color;
    for (let i = 0; i < n; i++) {
      const k = ind ? ind[i] : i;
      v.fromBufferAttribute(P, k).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
    }
    g.remove(o);
  }
  const ge = new THREE.BufferGeometry();
  ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  ge.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  ge.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  ge.computeBoundingSphere();
  const m = new THREE.Mesh(ge, MAT_FUSION); m.userData.corps = true;
  g.add(m);
}
function aleaPerso(extra) {
  return Object.assign({
    corps: choisir(CORPS), peau: choisir(PEAUX), cheveux: choisir(CHEVEUX), couvre: choisir(CORPS),
    robe: hasard() < 0.35, chapeau: choisir(["casquette", "paille", "bonnet", "rien", "rien"]),
  }, extra || {});
}

// ---------- bâtiments ----------
function murs(g, w, d, h, mur, toit, type) {
  if (skinV && skinV.murs) return skinV.murs(g, w, d, h, mur, toit, type);   // Codeur 393 : maisons du style du village
  mesh(BOITE(w, h, d), mur, 0, h / 2, 0, g, true);
  if (type === "plat") {
    mesh(BOITE(w + 0.4, 0.3, d + 0.4), toit, 0, h + 0.15, 0, g, true);
  } else if (type === "pignon") {
    const r = mesh(PRISME(), toit, 0, h, 0, g, true); r.scale.set(w * 0.58, w * 0.5, d + 0.8);
  } else {
    const r = mesh(PYR(), toit, 0, h + w * 0.2, 0, g, true); r.scale.set(w * 0.78, w * 0.4, d * 0.78);
  }
  mesh(BOITE(0.9, 1.7, 0.1), 0x7a4a2a, 0, 0.85, d / 2 + 0.03, g);
  for (const s of [-1, 1]) if (w > 3.5) mesh(BOITE(0.7, 0.7, 0.08), 0xbfe3f2, s * (w / 2 - 1), h * 0.6, d / 2 + 0.03, g);
  mesh(BOITE(0.08, 0.7, 0.7), 0xbfe3f2, w / 2 + 0.03, h * 0.6, 0, g);
}
// Codeur 434 (E14) : chaque panneau garde son texte d'origine (français) ; à l'événement « langue », on le redessine
// dans le MÊME canvas et la même texture (needsUpdate) : rien n'est recréé, donc aucune texture ne fuit.
const panneauxTexte = [];
function dessinerTexteSprite(c, texte, fond, fg) {
  const w = c.width, h = c.height, x = c.getContext("2d");
  x.clearRect(0, 0, w, h);
  x.fillStyle = fond; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#5a3a1a"; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
  let taille = 30; x.font = `bold ${taille}px sans-serif`;
  while (x.measureText(texte).width > w - 24 && taille > 12) { taille -= 2; x.font = `bold ${taille}px sans-serif`; }
  x.fillText(texte, w / 2, h / 2 + 2);
}
function creerTexteSprite(texte, fond, fg, w = 256, h = 64) {
  const source = texte;
  texte = tr(texte);   // Codeur 375 : langue.js (en français : le même texte)
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dessinerTexteSprite(c, texte, fond, fg);
  const t = new THREE.CanvasTexture(c);
  panneauxTexte.push({ t, c, source, fond, fg });
  return t;
}
window.addEventListener("langue", function () {
  for (let i = panneauxTexte.length - 1; i >= 0; i--) {
    const p = panneauxTexte[i];
    try { dessinerTexteSprite(p.c, tr(p.source), p.fond, p.fg); p.t.needsUpdate = true; } catch (e) { /* rien */ }
  }
});

// ---------- construction d'un village ----------
const etatV = []; // un objet par village
const toutesActions = [];

// Chargement : seul le village le plus proche du départ est construit tout de suite ; les autres le sont ensuite,
// un par un en tâche de fond (le plus proche du joueur d'abord), ou aussitôt que le joueur s'en approche (majVillages).
const aConstruire = [];
let sceneV = null, mondeV = null, minuterieV = null;
function construireVillages(scene, monde) {
  panneauxTexte.length = 0; etatV.length = 0; aConstruire.length = 0; QUETES.length = 0; QA.length = 0; groupeQ = null;
  clearTimeout(minuterieV); minuterieV = null;
  sceneV = scene; mondeV = monde;
  const dep = monde.depart || { x: 0, z: 0 };
  const liste = (monde.villages || []).map((vil, index) => ({ vil, index, d: Math.hypot(vil.x - dep.x, vil.z - dep.z) })).sort((a, b) => a.d - b.d);
  liste.forEach((e, k) => { if (k === 0) construireUn(scene, monde, e.vil, e.index); else aConstruire.push(e); });
  if (aConstruire.length) minuterieV = setTimeout(tacheDeFond, 600);
}
function reposerGrille() { if (typeof reconstruireGrille === "function") { try { reconstruireGrille(); } catch (e) { /* rien */ } } }
function construireProchain(x, z) {
  if (!aConstruire.length) return false;
  let mi = 0, md = 1e12;
  aConstruire.forEach((e, i) => { const d = Math.hypot(e.vil.x - x, e.vil.z - z); if (d < md) { md = d; mi = i; } });
  const e = aConstruire.splice(mi, 1)[0];
  const g0 = graine;
  construireUn(sceneV, mondeV, e.vil, e.index);
  graine = g0;
  reposerGrille();
  return true;
}
let derniereJoueur = { x: 0, z: 0 };
function tacheDeFond() {
  minuterieV = null;
  if (!aConstruire.length) return;
  // pas pendant un combat ou une fenêtre : on retente plus tard
  let occupe = false;
  try { occupe = etat === "combat" || etat === "chargement"; } catch (e) { /* rien */ }
  if (!occupe) construireProchain(derniereJoueur.x, derniereJoueur.z);
  if (aConstruire.length) minuterieV = setTimeout(tacheDeFond, 700);
}
function construireUn(scene, monde, vil, index) {
  {
    const cfg = configDe(vil, index);
    graine = 101 + index * 37;
    const groupe = new THREE.Group();
    const hy = monde.hauteurSol ? monde.hauteurSol(vil.x, vil.z) : 0;
    groupe.position.set(vil.x, hy, vil.z);
    scene.add(groupe);
    const V = { vil, index, cfg, groupe, pnjs: [], ferme: [], actions: [], chargeFerme: false, nomAffiche: vil.nom || "Village" };
    const obst = []; V.obst = obst;
    const ob = (lx, lz, r, cam) => obst.push({ x: vil.x + lx, z: vil.z + lz, r, cam: cam || r + 0.3 });
    const principal = (cfg.elems[0]);
    try { skinV = (window.VILLAGES_MONDES && window.VILLAGES_MONDES.style(vil, index, { V, mesh, BOITE, CYL, SPH, PYR, PRISME, geo, mat, ob, hasard, choisir, creerTexteSprite, COUL })) || null; } catch (e) { console.error(e); skinV = null; }   // Codeur 393

    // sol du village : place de terre battue
    const place = mesh(CYL(15.5, 15.5, 0.06, 36), (skinV && skinV.sol) || 0xcdb487, 0, 0.03, 0, groupe);
    place.receiveShadow = true;
    const anneau = mesh(CYL(5, 5, 0.08, 24), 0xb9a77f, 0, 0.04, 0, groupe);

    // bâtiments orientés vers le centre
    function poser(lx, lz, construit, w, d) {
      const g = new THREE.Group(); g.position.set(lx, 0, lz);
      const th = Math.atan2(-lx, -lz); g.rotation.y = th;
      construit(g);
      groupe.add(g);
      const porte = { x: lx + Math.sin(th) * (d / 2 + 1.6), z: lz + Math.cos(th) * (d / 2 + 1.6) };
      ob(lx, lz, Math.max(w, d) / 2 + 0.3);
      return { g, porte, th };
    }
    const action = (get, texte, faire, r) => V.actions.push({ get, texte, faire, r: r || 3.5 });

    // refuge de soins
    const soins = poser(0, -12, g => {
      murs(g, 7, 5, 3.6, 0xf6efe0, 0xd8443a, "pyramide");
      mesh(BOITE(0.9, 0.28, 0.06), 0xd8443a, 0, 3.0, 2.54, g); mesh(BOITE(0.28, 0.9, 0.06), 0xd8443a, 0, 3.0, 2.54, g);
    }, 7, 5);
    // boutique
    const boutique = poser(-12.5, -4, g => {
      murs(g, 6, 5, 3.2, 0xdce8f5, 0x3a6fd8, "pignon");
      mesh(BOITE(5.4, 0.12, 1.6), 0xd8443a, 0, 2.5, 3.2, g, true);
      for (let i = 0; i < 4; i++) mesh(BOITE(0.67, 0.13, 1.62), 0xffffff, -2.0 + i * 1.35, 2.5, 3.2, g);
      mesh(BOITE(3, 0.9, 0.7), 0x8a5a2a, 0, 0.45, 3.2, g, true);
      mesh(SPH(0.22, 8, 6), 0xd8443a, -0.8, 1.05, 3.2, g); mesh(SPH(0.22, 8, 6), 0xe2b23a, 0, 1.05, 3.2, g); mesh(SPH(0.22, 8, 6), 0x4fae46, 0.8, 1.05, 3.2, g);
    }, 6, 5);
    // maisons variées
    const choixMurs = [0xf3ead8, 0xe8d6b8, 0xdbe7d0, 0xf1dccf];
    const choixToits = [0xc0503a, 0x7a5a3a, 0x4a6aa0, 0x8a4a6a];
    const maisons = [[-13.5, 6, 4.4, 4, "pyramide"], [-7.5, -13.5, 4, 3.6, "pignon"], [8, -13.5, 5, 4, "plat"], [13.5, 8, 4.4, 4, "pignon"]].map(([lx, lz, w, d, t]) =>
      poser(lx, lz, g => murs(g, w, d, 3 + hasard() * 0.5, choisir(choixMurs), choisir(choixToits), t), w, d));
    // ferme de l'éleveur : grange + enclos
    const grange = poser(13, -6, g => {
      murs(g, 6.5, 5, 3.4, 0xa84a3a, 0x5a3a2a, "pignon");
      mesh(BOITE(2.2, 2.4, 0.08), 0xf0e8d8, 0, 1.2, 2.53, g); mesh(BOITE(0.14, 2.4, 0.1), 0xa84a3a, 0, 1.2, 2.57, g);
      for (const s of [-1, 1]) mesh(CYL(0.6, 0.6, 0.9, 10), 0xd8b84a, s * 1.9, 0.45, 3.4, g, true);
    }, 6.5, 5);
    const EC = { x: 14, z: 5, w: 8, d: 6 };
    {
      const g = new THREE.Group(); g.position.set(EC.x, 0, EC.z); groupe.add(g);
      mesh(BOITE(EC.w - 0.4, 0.05, EC.d - 0.4), 0x8fc06a, 0, 0.06, 0, g);
      const poteaux = [], rails = [];
      const cote = (x1, z1, x2, z2) => {
        const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 1.6);
        for (let i = 0; i <= n; i++) poteaux.push([x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n]);
        const L = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(x2 - x1, z2 - z1);
        for (const hy2 of [0.45, 0.85]) {
          const r = mesh(BOITE(0.1, 0.1, L), 0xa07a4a, (x1 + x2) / 2, hy2, (z1 + z2) / 2, g); r.rotation.y = ang;
        }
      };
      const hw = EC.w / 2, hd = EC.d / 2;
      cote(-hw, -hd, hw, -hd); cote(-hw, hd, hw, hd); cote(-hw, -hd, -hw, hd); cote(hw, -hd, hw, hd);
      const inst = new THREE.InstancedMesh(BOITE(0.2, 1.1, 0.2), mat(0x7a5a3a), poteaux.length);
      const m4 = new THREE.Matrix4();
      poteaux.forEach((p, i) => { m4.makeTranslation(p[0], 0.55, p[1]); inst.setMatrixAt(i, m4); });
      inst.castShadow = true; g.add(inst);
      // obstacles le long de la clôture (sauf l'entrée côté centre)
      for (const p of poteaux) { if (Math.hypot(EC.x + p[0], EC.z + p[1]) < 11 && p[0] < -hw + 0.1 && Math.abs(p[1]) < 1.8) continue; ob(EC.x + p[0], EC.z + p[1], 0.35, 0.4); }
      mesh(BOITE(1.6, 0.5, 0.7), 0x6a4a2a, hw - 1.2, 0.25, -hd + 0.9, g, true); // abreuvoir
      V.enclosCentre = { x: EC.x, z: EC.z };
    }
    // arène du grand défi
    const AR = { x: 0, z: 13.5, r: 4.4 };
    if (skinV && skinV.defi) { const g = new THREE.Group(); g.position.set(AR.x, 0, AR.z); groupe.add(g); skinV.defi(g, AR); } else {   // Codeur 393 : bâtiment du défi propre au village
      const g = new THREE.Group(); g.position.set(AR.x, 0, AR.z); groupe.add(g);
      mesh(CYL(AR.r, AR.r + 0.2, 0.3, 28), 0xb9b2a0, 0, 0.15, 0, g, true);
      mesh(CYL(AR.r - 0.5, AR.r - 0.5, 0.34, 28), 0xe8dcc0, 0, 0.16, 0, g);
      const col = COUL(principal);
      mesh(CYL(1.4, 1.4, 0.38, 20), col, 0, 0.17, 0, g);
      mesh(CYL(0.9, 0.9, 0.4, 20), 0xffffff, 0, 0.18, 0, g);
      const pp = new THREE.Group(); pp.position.set(AR.x, 0, AR.z); pp.userData.poteauPlace = true; pp.userData.dyn = true; groupe.add(pp);   // Codeur 459 : poteaux à bannière de l'arène du défi, fusionnés à part (l'introduction peut les cacher)
      cfg.elems.forEach((el, i) => {
        const x = (i === 0 ? -1 : 1) * (cfg.elems.length === 1 ? 0 : 3.4) * (i === 0 && cfg.elems.length === 1 ? 0 : 1);
        const px = cfg.elems.length === 1 ? 0 : (i === 0 ? -3.4 : 3.4);
        mesh(CYL(0.07, 0.07, 4.2, 6), 0x7a5a3a, px, 2.1, AR.r - 0.8, pp, true);
        mesh(BOITE(1.3, 0.9, 0.05), COUL(el), px + 0.7, 3.5, AR.r - 0.8, pp);
        mesh(SPH(0.14, 6, 5), COUL(el), px, 4.3, AR.r - 0.8, pp);
        ob(AR.x + px, AR.z + AR.r - 0.8, 0.3, 0.4);
      });
      for (const s of [-1, 1]) mesh(BOITE(2.4, 0.5, 0.6), 0x8a6a40, s * 3, 0.4, -AR.r + 0.1, g, true);
    }
    // le bâtiment de l'arène de tournoi (Codeur 268) : petite enceinte de pierre et de bois, fanions aux couleurs du village ; l'entrée regarde le centre
    const batArene = (skinV && skinV.sansLigue) ? null : poser(-8.5, 10.8, g => {   // Codeur 393 : pas d'arène de ligue dans les mondes à profil
      const PIERRE = 0x9a9890, BOIS = 0x7a5a3a, SABLE = 0xe8dcc0, cols = cfg.elems.map(COUL), c0 = cols[0], c1 = cols[cols.length > 1 ? 1 : 0];
      mesh(CYL(2.75, 2.85, 0.14, 24), PIERRE, 0, 0.07, 0, g, true);
      mesh(CYL(2.35, 2.35, 0.17, 24), SABLE, 0, 0.1, 0, g);
      mesh(CYL(1.2, 1.2, 0.2, 20), c0, 0, 0.11, 0, g); mesh(CYL(0.8, 0.8, 0.22, 20), 0xffffff, 0, 0.12, 0, g);
      // murets de pierre surmontés de pieux de bois, sur trois côtés (devant : l'entrée)
      const cote = (x1, z1, x2, z2) => {
        const L = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(x2 - x1, z2 - z1), n = Math.max(2, Math.round(L / 0.55));
        const m = mesh(BOITE(0.5, 0.7, L), PIERRE, (x1 + x2) / 2, 0.45, (z1 + z2) / 2, g, true); m.rotation.y = ang;
        for (let i = 0; i <= n; i++) {
          const k = i / n, x = x1 + (x2 - x1) * k, z = z1 + (z2 - z1) * k;
          mesh(CYL(0.11, 0.13, 1.5, 6), BOIS, x, 1.45, z, g, true);
          mesh(PYR(), BOIS, x, 2.35, z, g).scale.set(0.2, 0.35, 0.2);
        }
      };
      cote(-2.5, -2.5, 2.5, -2.5); cote(-2.5, -2.5, -2.5, 1.2); cote(2.5, -2.5, 2.5, 1.2);
      // l'entrée : deux piliers de pierre, une poutre et le panneau
      for (const sx of [-1, 1]) {
        mesh(BOITE(0.8, 2.6, 0.8), PIERRE, sx * 1.55, 1.3, 2.5, g, true);
        mesh(BOITE(0.95, 0.2, 0.95), 0x7d7b74, sx * 1.55, 2.65, 2.5, g, true);
        mesh(CYL(0.09, 0.09, 4.4, 6), BOIS, sx * 2.1, 2.2, 2.5, g, true);   // mât
        mesh(SPH(0.15, 6, 5), 0xf2c94c, sx * 2.1, 4.45, 2.5, g);
        mesh(BOITE(0.9, 0.7, 0.05), sx < 0 ? c0 : c1, sx * 2.1 + sx * -0.5, 3.9, 2.5, g);   // grande bannière aux couleurs du village
        mesh(BOITE(0.9, 0.12, 0.06), 0xffffff, sx * 2.1 + sx * -0.5, 3.9, 2.5, g);
      }
      mesh(BOITE(3.9, 0.3, 0.4), BOIS, 0, 2.5, 2.5, g, true);
      // guirlande de fanions le long des deux côtés et au-dessus de l'entrée
      const fan = (x, y, z, c, rotY) => { const f = mesh(PYR(), c, x, y, z, g); f.scale.set(0.2, 0.42, 0.04); f.rotation.z = Math.PI; f.rotation.y = rotY || 0; };
      for (let i = 0; i < 7; i++) fan(-1.5 + i * 0.5, 2.25 - Math.sin(i / 6 * Math.PI) * 0.15 * -1, 2.52, [c0, 0xffffff, c1][i % 3]);
      for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) fan(sx * 2.5, 2.3 - Math.sin(i / 5 * Math.PI) * 0.1, -2.2 + i * 0.75, [c0, 0xffffff, c1][i % 3], Math.PI / 2);
      // la coupe au centre, sur son socle
      mesh(CYL(0.45, 0.55, 0.5, 12), PIERRE, 0, 0.45, 0, g, true);
      mesh(CYL(0.12, 0.12, 0.4, 8), 0xf2c94c, 0, 0.9, 0, g);
      mesh(CYL(0.4, 0.14, 0.4, 12), 0xf2c94c, 0, 1.3, 0, g);
      for (const sx of [-1, 1]) mesh(SPH(0.11, 6, 5), 0xf2c94c, sx * 0.42, 1.35, 0, g);
      mesh(SPH(0.2, 8, 6), c0, 0, 1.62, 0, g);
      // deux bancs
      for (const sx of [-1, 1]) mesh(BOITE(0.5, 0.4, 1.6), BOIS, sx * 1.9, 0.3, -0.7, g, true);
    }, 5.6, 5.6);
    // enseigne « Arène » au-dessus de l'entrée (texture : reste hors de la fusion)
    if (batArene) {
      const tex = creerTexteSprite("Arène de tournoi", "#f3e2b8", "#3a2410");
      const plan = new THREE.Mesh(geo("plan-arl", () => new THREE.PlaneGeometry(2.4, 0.6)), new THREE.MeshBasicMaterial({ map: tex }));
      plan.position.set(0, 3.0, 2.72); batArene.g.add(plan);
    }
    // puits
    if (skinV && skinV.puits) skinV.puits(groupe); else {   // Codeur 393 : puits tropical
      mesh(CYL(1.1, 1.2, 0.9, 14), 0x9a9890, 0, 0.45, 0, groupe, true);
      mesh(CYL(0.85, 0.85, 0.05, 14), 0x4a9be0, 0, 0.85, 0, groupe);
      for (const s of [-1, 1]) mesh(BOITE(0.12, 1.8, 0.12), 0x6a4a2a, s * 1, 1.8, 0, groupe, true);
      mesh(BOITE(2.4, 0.12, 0.12), 0x6a4a2a, 0, 2.7, 0, groupe);
      const t = mesh(PRISME(), 0xc0503a, 0, 2.7, 0, groupe, true); t.scale.set(1.6, 0.6, 1.8);
      ob(0, 0, 1.3, 1.5);
    }
    // bancs
    for (const [lx, lz, ry] of [[-3.8, 3.5, 0.5], [3.8, 3.8, -0.5], [4.2, -3, Math.PI / 2 + 0.3]]) {
      const b = new THREE.Group(); b.position.set(lx, 0, lz); b.rotation.y = ry; groupe.add(b);
      mesh(BOITE(1.8, 0.1, 0.5), 0x8a5a2a, 0, 0.5, 0, b, true); mesh(BOITE(1.8, 0.5, 0.08), 0x8a5a2a, 0, 0.8, -0.22, b);
      for (const s of [-0.75, 0.75]) mesh(BOITE(0.1, 0.5, 0.45), 0x5a3a1a, s, 0.25, 0, b);
      ob(lx, lz, 0.8, 0.8);
    }
    // panneau avec le nom
    {
      const pg = new THREE.Group(); pg.position.set(5.5, 0, 9); pg.rotation.y = Math.atan2(-5.5, -9) * 0 + 0.5; groupe.add(pg);
      mesh(BOITE(0.15, 2.2, 0.15), 0x6a4a2a, -0.9, 1.1, 0, pg, true); mesh(BOITE(0.15, 2.2, 0.15), 0x6a4a2a, 0.9, 1.1, 0, pg, true);
      const tex = creerTexteSprite(V.nomAffiche, "#f3e2b8", "#3a2410");
      const plan = new THREE.Mesh(geo("plan-pan", () => new THREE.PlaneGeometry(2.4, 0.6)), new THREE.MeshBasicMaterial({ map: tex }));
      plan.position.set(0, 1.9, 0.09); pg.add(plan);
      const plan2 = plan.clone(); plan2.rotation.y = Math.PI; plan2.position.z = -0.09; pg.add(plan2);
      mesh(BOITE(2.6, 0.8, 0.08), 0x7a5a3a, 0, 1.9, 0, pg, true);
      ob(5.5, 9, 1.1, 1.2);
    }
    // le musée de la nature (musee.js, Codeur 90) : seulement au village du pré
    if (cfg.cle === "pre" && typeof museeBatir === "function") { try { museeBatir(V, { poser, mesh, BOITE, CYL, SPH, PRISME, murs, creerTexteSprite, action, ajouterPnj, geo }); } catch (e) { console.error(e); } }
    // fleurs (instanciées) et arbustes
    {
      const n = 60, tetes = new THREE.InstancedMesh(SPH(0.14, 6, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
      const tiges = new THREE.InstancedMesh(CYL(0.02, 0.02, 0.35, 4), mat(0x3e8e3a), n);
      const m4 = new THREE.Matrix4(), c = new THREE.Color();
      const couleurs = [0xe0507a, 0xf2cf3a, 0xffffff, 0x8a6ad8, 0xff9a3a];
      let k = 0;
      for (let essai = 0; k < n && essai < 400; essai++) {
        const a = hasard() * 6.283, d = 4 + hasard() * 11.5, lx = Math.cos(a) * d, lz = Math.sin(a) * d;
        if (obst.some(o => Math.hypot(vil.x + lx - o.x, vil.z + lz - o.z) < o.r + 1.4)) continue;
        // pas près des portes
        m4.makeTranslation(lx, 0.4, lz); tetes.setMatrixAt(k, m4); tetes.setColorAt(k, c.setHex(choisir(couleurs)));
        m4.makeTranslation(lx, 0.18, lz); tiges.setMatrixAt(k, m4); k++;
      }
      tetes.count = k; tiges.count = k; groupe.add(tetes); groupe.add(tiges);
      for (let i = 0; i < 6; i++) { // petits buissons au bord
        const a = i / 6 * 6.283 + 0.4, d = 16.5;
        const lx = Math.cos(a) * d, lz = Math.sin(a) * d;
        if (obst.some(o => Math.hypot(vil.x + lx - o.x, vil.z + lz - o.z) < o.r + 1.5)) continue;
        mesh(SPH(0.9, 8, 6), 0x3e8e3a, lx, 0.6, lz, groupe, true); ob(lx, lz, 0.9, 1);
      }
    }

    // ----- habitants -----
    function ajouterPnj(nom, lx, lz, opts, marche, role) {
      const p = personnage(aleaPerso(opts));
      p.g.userData.dyn = true;
      p.g.position.set(lx, 0, lz);
      groupe.add(p.g);
      const o = { nom, g: p.g, jambes: p.jambes, hx: lx, hz: lz, cx: lx, cz: lz, marche, role, ph: hasard() * 6, cible: null, attente: hasard() * 3 };
      V.pnjs.push(o);
      return o;
    }
    const posPnj = (o) => ({ x: vil.x + o.g.position.x, z: vil.z + o.g.position.z });
    const regarder = (o) => { o.regard = true; };

    // soigneuse
    const inf = ajouterPnj("Mamie Prunelle", soins.porte.x + 1.4, soins.porte.z, { robe: true, corps: 0xffffff, chapeau: "rien" }, false, "soin");
    action(() => ({ x: vil.x + soins.porte.x, z: vil.z + soins.porte.z }), "Appuie sur E pour soigner ton équipe", () => ecranSoins(V), 3.5);
    V.actions[V.actions.length - 1].si = () => typeof equipeBlessee !== "function" || equipeBlessee();   // Codeur 321 : seulement si une créature est blessée ou K.O.
    // boutique
    const marchand = ajouterPnj("Monsieur Basile", boutique.porte.x - 0.2, boutique.porte.z + 0.4, { chapeau: "casquette", couvre: 0xd8443a, robe: false }, false, "boutique");
    action(() => ({ x: vil.x + boutique.porte.x, z: vil.z + boutique.porte.z }), "Appuie sur E pour entrer dans la boutique", () => ecranBoutique(V), 3.5);
    // éleveur + enclos
    const eleveur = ajouterPnj("L'éleveur", grange.porte.x, grange.porte.z, { chapeau: "paille", robe: false, corps: 0x6a8a3a }, false, "eleveur");
    action(() => posPnj(eleveur), "Appuie sur E pour parler à l'éleveur", () => ecranEleveur(V), 3.5);
    action(() => ({ x: vil.x + EC.x - EC.w / 2 - 0.5, z: vil.z + EC.z }), "Appuie sur E pour ouvrir l'enclos", () => ecranEnclos(V), 3.5);
    V.enclosPos = () => ({ x: vil.x + EC.x - EC.w / 2 - 0.5, z: vil.z + EC.z });
    // arène
    const lienArene = () => ({ x: vil.x + AR.x, z: vil.z + AR.z - 1 });
    if (!(skinV && skinV.sansDefi)) action(lienArene, vil && vil.tournoi ? "Appuie sur E pour entrer dans le Tournoi" : `Appuie sur E pour le grand défi (${cfg.elems.join(" et ")})`, () => ecranDefis(V), 4.2);   // Codeur 411 : au village du Tournoi (mondes 2 et 3), le texte dit « Tournoi » et plus « grand défi (Feu) »
    if (batArene) action(() => ({ x: vil.x + batArene.porte.x, z: vil.z + batArene.porte.z }), "Appuie sur E pour entrer dans l'arène de tournoi", () => ecranArene(V), 3.6);
    // maisons : portes décoratives, pas d'action ; dresseurs devant des maisons
    const posDresseurs = [[-5.5, 3.2], [6, -1.5], [-3.5, -7]];
    cfg.dresseurs.forEach((d, i) => {
      const o = ajouterPnj(d[0], posDresseurs[i][0], posDresseurs[i][1], {}, false, "dresseur");
      V.pnjs[V.pnjs.length - 1].regard = true;
      action(() => posPnj(o), `Appuie sur E pour parler à ${d[0]}`, () => ecranDresseur(V, i), 3.5);
    });
    // échange
    const ech = ajouterPnj(cfg.echange.nom, 4.5, 6.5, {}, true, "echange");
    action(() => posPnj(ech), `Appuie sur E pour parler à ${cfg.echange.nom}`, () => ecranEchange(V), 3.5);
    // mission
    const nomMission = PRENOMS[(index * 3 + 1) % PRENOMS.length];
    const mis = ajouterPnj(nomMission, -7.5, -8.5, {}, true, "mission");
    action(() => posPnj(mis), `Appuie sur E pour parler à ${nomMission}`, () => ecranMission(V, nomMission), 3.5);
    // carnet
    const nomCarnet = PRENOMS[(index * 3 + 7) % PRENOMS.length];
    const car = ajouterPnj(nomCarnet, 6.5, 0.5, { chapeau: "rien", robe: false }, false, "carnet");
    action(() => posPnj(car), `Appuie sur E pour montrer ton carnet à ${nomCarnet}`, () => ecranCarnet(V, nomCarnet), 3.5);
    // deux villageois qui se promènent
    for (let i = 0; i < 2; i++) {
      const nom = PRENOMS[(index * 5 + i * 4 + 2) % PRENOMS.length];
      const a = hasard() * 6.28, d = 6 + hasard() * 4;
      const o = ajouterPnj(nom, Math.cos(a) * d, Math.sin(a) * d, {}, true, "villageois");
      o.dit = [choisir(PAROLES), choisir(PAROLES)]; o.n = 0;
      action(() => posPnj(o), `Appuie sur E pour parler à ${nom}`, () => ecranParole(V, o), 3.5);
    }
    if (skinV && skinV.habitants) { try { skinV.habitants({ ajouterPnj, action, posPnj, ecranParole, creerTexteSprite }); } catch (e) { console.error(e); } }   // Codeur 393 : habitants des îles
    // nouvel habitant (boulangère, garde forestier ou vétérinaire) avec sa mission de nature
    const H = HABITANTS[cfg.cle];
    if (H) {
      const hab = ajouterPnj(H.nom, H.pos[0], H.pos[1], H.opts, false, "habitant"); hab.regard = true;
      const etiq = new THREE.Sprite(new THREE.SpriteMaterial({ map: creerTexteSprite(H.titre.replace(/^(la|le) /, "").replace(/^./, c => c.toUpperCase()), "#f3e2b8", "#3a2410", 256, 64), depthTest: true, fog: false }));
      etiq.scale.set(1.5, 0.375, 1); etiq.position.set(0, 2.6, 0); hab.g.add(etiq);
      const Q = { V, H, items: [], crea: null, nich: null, npc: hab };
      QUETES.push(Q); declarerActions(Q);
      action(() => posPnj(hab), `Appuie sur E pour parler à ${H.nom} (${H.titre})`, () => ecranHabitant(Q), 3.5);
    }
    // Codeur 448 : le marchand de créatures (marchand.js), au village des dunes du monde 1 seulement ; la graine du hasard est rendue telle quelle (les autres villages ne changent pas)
    if (cfg.cle === "dunes" && !skinV && typeof marchandBatir === "function") { const g448 = graine; try { marchandBatir({ poser, mesh, BOITE, CYL, SPH, creerTexteSprite, action, ajouterPnj, posPnj, geo }); } catch (e) { console.error(e); } graine = g448; }
    // créatures de la ferme (modèles créés quand on s'approche)
    V.fermeInfo = { EC };
    if (monde.ajouterObstacles) monde.ajouterObstacles(obst);
    fusionnerStatique(groupe);
    for (const pp of groupe.children.filter(o => o.userData.poteauPlace)) {   // Codeur 459 : un petit maillage séparé par village (2 appels de dessin), listé dans window.POTEAUX_PLACE
      pp.userData.dyn = false; fusionnerStatique(pp); pp.userData.dyn = true;
      (window.POTEAUX_PLACE || (window.POTEAUX_PLACE = [])).push(pp);
    }
    etatV.push(V);
    skinV = null;
  }
}

// Fusion : toutes les pièces fixes du village (murs, toits, portes, bancs, clôtures…) deviennent 1 à 3 meshes
// (couleurs dans les sommets) au lieu de ~150. Les habitants (jambes animées), les instances, le panneau à texture restent tels quels.
const MAT_FUSION = new THREE.MeshLambertMaterial({ vertexColors: true });
function fusionnerStatique(groupe) {
  groupe.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(groupe.matrixWorld).invert();
  const m4 = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  const seaux = {}, retirer = [];
  groupe.traverse(o => {
    if (o === groupe || !o.isMesh || o.isInstancedMesh || !o.material || !o.material.isMeshLambertMaterial || o.material.map) return;
    for (let p = o.parent; p && p !== groupe; p = p.parent) if (p.userData.dyn) return;
    if (o.userData.dyn) return;
    const cle = (o.castShadow ? 2 : 0) + (o.receiveShadow ? 1 : 0);
    const b = seaux[cle] || (seaux[cle] = { pos: [], nor: [], col: [] });
    const g = o.geometry, ind = g.index ? g.index.array : null, P = g.attributes.position, N = g.attributes.normal;
    const n = ind ? ind.length : P.count;
    m4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m4);
    const c = o.material.color;
    for (let i = 0; i < n; i++) {
      const k = ind ? ind[i] : i;
      v.fromBufferAttribute(P, k).applyMatrix4(m4); b.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z);
      b.col.push(c.r, c.g, c.b);
    }
    retirer.push(o);
  });
  for (const o of retirer) if (o.parent) o.parent.remove(o);
  // groupes vidés : on les enlève aussi
  (function nettoyer(g) {
    for (const f of g.children.slice()) if (f.isGroup || f.type === "Object3D") { nettoyer(f); if (!f.children.length && !f.userData.dyn) g.remove(f); }
  })(groupe);
  for (const cle in seaux) {
    const b = seaux[cle], g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT_FUSION);
    m.castShadow = (+cle & 2) !== 0; m.receiveShadow = (+cle & 1) !== 0;
    m.userData.fusion = true;
    groupe.add(m);
  }
}

// ---------- nouveaux habitants : trois petites missions de nature ----------
// Camille la boulangère (village du port) : ramasser 8 déchets autour du village.
// Thibault le garde forestier (village du pré) : 3 planches au bord de la forêt, pour réparer le nichoir (un oiseau s'y installe).
// Océane la vétérinaire (village des dunes) : retrouver une petite créature égarée et la ramener.
// État : partie.missions["hab-dechets" | "hab-nichoir" | "hab-veto"] = { etat: "en cours", pris: [ids], suit: bool } puis "fait". Rien à ajouter ailleurs.
const HABITANTS = {
  port: { type: "dechets", nom: "Camille", titre: "la boulangère", pos: [-8.5, 8.5], opts: { robe: true, corps: 0xf6e8c8, peau: 0xf2c9a0, chapeau: "rien" },
    intro: "Bonjour ! Mon pain sent bon, mais regarde : le vent a éparpillé des papiers, des bouteilles et des boîtes autour du village. Ce n'est pas bon pour la nature. Tu peux m'aider à ramasser 8 déchets ?",
    fin: "Merci ! Le village est tout propre. Tiens, ta récompense, avec un petit pain tout chaud.",
    deja: "Le village est propre, grâce à toi ! Reviens goûter mon pain quand tu veux.",
    prime: { pieces: 60, objets: { soinPetit: 2 } }, journal: "Tu as aidé Camille la boulangère à nettoyer les alentours du port." },
  pre: { type: "nichoir", nom: "Thibault", titre: "le garde forestier", pos: [-8.5, 8.5], opts: { robe: false, corps: 0x4a7a3a, chapeau: "casquette", couvre: 0x3a5a2a },
    intro: "Bonjour ! Je veille sur la forêt. Le nichoir du village est tombé pendant la dernière tempête. Il me faut 3 planches : j'en ai laissé des tas au bord de la forêt, vers l'ouest. Tu peux me les rapporter ?",
    fin: "Merci ! Je répare le nichoir tout de suite… Regarde, un oiseau s'est déjà installé dedans !",
    deja: "Le nichoir est réparé et un oiseau y habite. Merci à toi !",
    prime: { pieces: 50, tenus: { "Baie de soin": 1 } }, journal: "Tu as aidé Thibault le garde forestier à réparer le nichoir : un oiseau s'y est installé." },
  dunes: { type: "veto", nom: "Océane", titre: "la vétérinaire", pos: [-8.5, 8.5], opts: { robe: true, corps: 0xffffff, peau: 0xc68a5e, chapeau: "rien" },
    intro: "Bonjour ! Une petite créature s'est égarée hors du village. Elle a sûrement soif et un peu peur. Peux-tu la trouver, la rassurer et me la ramener ? Je m'occuperai d'elle.",
    fin: "Elle est en sécurité ! Je lui donne à boire et je regarde sa patte. Merci pour ton aide !",
    deja: "Elle va bien mieux, elle se repose près de moi. Merci !",
    prime: { pieces: 70, objets: { panierBon: 2 } }, journal: "Tu as ramené une petite créature égarée à Océane la vétérinaire." },
};
const QUETES = [], QA = [];
let groupeQ = null, tQuetes = 0;
function mondeLibre(x, z) {
  if (mondeV.dansLEau(x, z)) return false;
  for (const o of (mondeV.obstacles || [])) { const dx = x - o.x, dz = z - o.z, r = o.r + 1.2; if (dx * dx + dz * dz < r * r) return false; }
  return true;
}
function pointLibre(x, z, pris) {
  for (let r = 0; r < 14; r += 1.5) for (let k = 0; k < 8; k++) {
    const a = k * 0.785 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    if (mondeLibre(px, pz) && !(pris || []).some(q => Math.hypot(q.x - px, q.z - pz) < 3)) return { x: px, z: pz };
  }
  return { x, z };
}
function petitHasard(graineQ) { let s = graineQ; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const etQ = Q => (typeof partie !== "undefined" && partie && partie.missions) ? partie.missions["hab-" + Q.H.type] : undefined;
const enCours = Q => { const e = etQ(Q); return !!e && e !== "fait"; };
function sauf(f) { try { return f(); } catch (e) { return undefined; } }
function sol(x, z) { return mondeV.hauteurSol(x, z); }
function dessus(parent, x, z) { const g = new THREE.Group(); g.position.set(x, sol(x, z), z); parent.add(g); return g; }

// les emplacements (calculés une fois, toujours les mêmes pour un village)
function emplacements(Q) {
  if (Q.spots) return Q.spots;
  const vil = Q.V.vil, pris = [], out = [];
  if (Q.H.type === "dechets") {
    const rnd = petitHasard(4001 + Q.V.index * 13);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + (rnd() - 0.5) * 0.4, d = 19 + rnd() * 16;
      let p = { x: vil.x + Math.cos(a) * d, z: vil.z + Math.sin(a) * d };
      for (const o of (Q.V.obst || [])) if (Math.hypot(p.x - o.x, p.z - o.z) < o.r + 1.5) p = { x: p.x + Math.cos(a) * 3, z: p.z + Math.sin(a) * 3 };
      p = pointLibre(p.x, p.z, pris); pris.push(p); out.push({ id: i, x: p.x, z: p.z, forme: i % 4, ang: rnd() * 6 });
    }
  } else if (Q.H.type === "nichoir") {
    const f = mondeV.zones.find(z => z.nom === "forêt") || { centre: { x: -171, z: 27 }, rayon: 63 };
    const dx = vil.x - f.centre.x, dz = vil.z - f.centre.z, n = Math.hypot(dx, dz) || 1;
    const bx = f.centre.x + dx / n * f.rayon * 0.88, bz = f.centre.z + dz / n * f.rayon * 0.88;
    for (let i = 0; i < 3; i++) {
      const p = pointLibre(bx - dz / n * (i - 1) * 9, bz + dx / n * (i - 1) * 9, pris); pris.push(p); out.push({ id: i, x: p.x, z: p.z, ang: i * 1.3 });
    }
  } else {   // veto : la créature égarée, hors du village
    for (let k = 0; k < 24; k++) {
      const a = 0.9 + k * 0.5236, p = { x: vil.x + Math.cos(a) * 54, z: vil.z + Math.sin(a) * 54 };
      const loin = mondeV.villages.every(v => v === vil || Math.hypot(p.x - v.x, p.z - v.z) > 50);
      if (loin && mondeLibre(p.x, p.z)) { out.push({ id: 0, x: p.x, z: p.z }); break; }
    }
    if (!out.length) { const p = pointLibre(vil.x + 50, vil.z, []); out.push({ id: 0, x: p.x, z: p.z }); }
  }
  return (Q.spots = out);
}
function formeDechet(g, forme) {
  if (forme === 0) { const b = mesh(CYL(0.09, 0.09, 0.4, 7), 0x4aa0d8, 0, 0.12, 0, g); b.rotation.z = 1.45; mesh(CYL(0.04, 0.04, 0.1, 6), 0xffffff, 0.24, 0.14, 0, g).rotation.z = 1.45; }
  else if (forme === 1) { mesh(BOITE(0.38, 0.03, 0.28), 0xffffff, 0, 0.03, 0, g).rotation.y = 0.4; mesh(BOITE(0.2, 0.035, 0.14), 0xe8e0a0, 0.05, 0.05, 0.03, g); }
  else if (forme === 2) { mesh(CYL(0.1, 0.1, 0.22, 8), 0xd8443a, 0, 0.11, 0, g); mesh(CYL(0.101, 0.101, 0.06, 8), 0xdddddd, 0, 0.11, 0, g); }
  else { const s = mesh(SPH(0.2, 7, 5), 0xe8e0c0, 0, 0.1, 0, g); s.scale.set(1, 0.55, 1.2); mesh(BOITE(0.12, 0.02, 0.12), 0x6a6a6a, 0.1, 0.2, 0, g); }
}
function planches(g) {
  for (let i = 0; i < 3; i++) { const p = mesh(BOITE(1.1, 0.09, 0.22), i === 1 ? 0xb88a52 : 0xc89a62, 0, 0.06 + i * 0.09, (i - 1) * 0.05, g); p.rotation.y = (i - 1) * 0.35; }
  mesh(BOITE(0.1, 0.1, 0.5), 0x7a5a3a, -0.3, 0.05, 0, g);
}
function construireNichoir(Q) {
  const vil = Q.V.vil, x = vil.x - 10.5, z = vil.z + 11.5, repare = etQ(Q) === "fait";
  if (Q.nich) { groupeQ.remove(Q.nich); Q.nich = null; }
  const g = dessus(groupeQ, x, z); Q.nich = g; Q.nichRepare = repare;
  mesh(BOITE(0.14, 1.9, 0.14), 0x6a4a2a, 0, 0.95, 0, g, true);
  const boite = new THREE.Group(); boite.position.set(0, 1.9, 0); g.add(boite);
  mesh(BOITE(0.55, 0.45, 0.45), 0xc8a064, 0, 0.23, 0, boite, true);
  mesh(CYL(0.09, 0.09, 0.03, 10), 0x2a1a0a, 0, 0.27, 0.23, boite).rotation.x = Math.PI / 2;
  const toit = mesh(PRISME(), 0x8a4a3a, 0, 0.45, 0, boite, true); toit.scale.set(0.42, 0.3, 0.62);
  if (!repare) {   // cassé : penché, avec une planche qui manque
    boite.rotation.z = 0.55; boite.position.set(0.1, 1.55, 0); toit.rotation.z = -0.5; toit.position.set(0.18, 0.35, 0);
    mesh(BOITE(0.5, 0.06, 0.18), 0xc89a62, 0.55, 0.05, 0.4, g).rotation.y = 0.5;
  } else {
    const oiseau = sauf(() => {
      const o = modele("Brisette"), b = new THREE.Box3().setFromObject(o), h = Math.max(0.1, b.max.y - b.min.y);
      o.scale.multiplyScalar(0.45 / h); const b2 = new THREE.Box3().setFromObject(o);
      o.position.set(0.02, 0.45 + 0.3 * 0.4 - b2.min.y, 0.02); o.rotation.y = 0.6; return o;
    });
    if (oiseau) boite.add(oiseau);
    else { const o = mesh(SPH(0.14, 8, 6), 0x4a8ad8, 0, 0.62, 0, boite); mesh(CYL(0.02, 0.02, 0.1, 4), 0xe8a030, 0, 0.62, 0.15, boite).rotation.x = Math.PI / 2; }
  }
}
function construireCreature(Q, x, z) {
  const nom = Q.H.type === "veto" ? "Suricou" : "Trèflet";
  const o = new THREE.Group();
  const m = sauf(() => { const c = modele(nom); const b = new THREE.Box3().setFromObject(c), h = Math.max(0.1, b.max.y - b.min.y); c.scale.multiplyScalar(0.8 / h); return c; })
    || mesh(SPH(0.35, 8, 6), 0xcc9966, 0, 0.35, 0, null);
  o.add(m); o.position.set(x, sol(x, z), z); groupeQ.add(o);
  Q.crea = { o, x, z };
}

// remet le monde en accord avec l'état de la mission (lancé de temps en temps et après chaque action)
function synchroQuete(Q) {
  if (!groupeQ) { groupeQ = new THREE.Group(); groupeQ.name = "quetes"; sceneV.add(groupeQ); }
  const e = etQ(Q), sp = emplacements(Q), type = Q.H.type;
  if (type === "dechets" || type === "nichoir") {
    const veut = enCours(Q) ? sp.filter(s => !(e.pris || []).includes(s.id)) : [];
    for (const it of Q.items.slice()) if (!veut.some(s => s.id === it.id)) { groupeQ.remove(it.g); Q.items.splice(Q.items.indexOf(it), 1); }
    for (const s of veut) if (!Q.items.some(it => it.id === s.id)) {
      const g = dessus(groupeQ, s.x, s.z); g.rotation.y = s.ang || 0;
      if (type === "dechets") formeDechet(g, s.forme); else planches(g);
      if (type === "dechets") g.scale.setScalar(1.9);
      Q.items.push({ id: s.id, x: s.x, z: s.z, g });
    }
  }
  if (type === "nichoir" && (!Q.nich || Q.nichRepare !== (e === "fait"))) construireNichoir(Q);
  if (type === "veto") {
    if (e === "fait") {
      const vil = Q.V.vil, x = vil.x - 6.8, z = vil.z + 9.5;
      if (!Q.crea) construireCreature(Q, x, z);
      Q.crea.fixe = { x, z };
    } else if (enCours(Q)) {
      if (!Q.crea) { const jp = derniereJoueur; construireCreature(Q, e.suit ? jp.x + 2 : sp[0].x, e.suit ? jp.z + 2 : sp[0].z); }
      Q.crea.fixe = null;
    } else if (Q.crea) { groupeQ.remove(Q.crea.o); Q.crea = null; }
  }
}
function majQuetes(dt, t, jp) {
  if (typeof partie === "undefined" || !partie || !sceneV) return;
  tQuetes -= dt;
  if (tQuetes <= 0) { tQuetes = 0.5; for (const Q of QUETES) { try { synchroQuete(Q); } catch (err) { /* rien */ } } }
  for (const Q of QUETES) {
    const c = Q.crea; if (!c) continue;
    const e = etQ(Q), cible = c.fixe || (e && e.suit ? jp : null);
    if (cible) {
      const dx = cible.x - c.x, dz = cible.z - c.z, d = Math.hypot(dx, dz), garde = c.fixe ? 0.2 : 2.4;
      if (d > 45) { c.x = cible.x + 2; c.z = cible.z + 2; }
      else if (d > garde) { const pas = Math.min(d - garde, 5.5 * dt); c.x += dx / d * pas; c.z += dz / d * pas; c.o.rotation.y = Math.atan2(dx, dz); }
    }
    c.o.position.set(c.x, sol(c.x, c.z) + Math.abs(Math.sin(t * 2 + c.x)) * 0.02, c.z);
  }
  sauf(() => majGuideVeto(jp));
}
// guidage de la mission d'Océane : un petit cadre avec une flèche (boussole : le haut = nord) et la distance
let cadreGuide = null;
function majGuideVeto(jp) {
  let txt = "";
  const Q = QUETES.find(q => q.H.type === "veto");
  if (Q && enCours(Q) && Q.crea && jp) {
    const e = etQ(Q), cible = e.suit ? sauf(() => posPnj0(Q)) : { x: Q.crea.x, z: Q.crea.z };
    if (cible) {
      const dx = cible.x - jp.x, dz = cible.z - jp.z, d = Math.round(Math.hypot(dx, dz) / 5) * 5;
      if (d > 5) {
        const fl = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][((Math.round(Math.atan2(dx, -dz) / 0.7854) % 8) + 8) % 8];
        txt = `${fl} ${e.suit ? "Ramène la petite créature à Océane" : "Petite créature égarée"} : à environ ${d} m (${directionVers({ x: jp.x, z: jp.z }, cible)})`;
      }
    }
  }
  if (!txt) { if (cadreGuide) cadreGuide.style.display = "none"; return; }
  if (!cadreGuide) {
    cadreGuide = document.createElement("div"); cadreGuide.id = "v-guide";
    cadreGuide.style.cssText = "position:fixed;top:92px;left:50%;transform:translateX(-50%);z-index:14;background:rgba(255,255,255,.92);color:#1f2a1f;border-radius:12px;padding:5px 12px;font:600 14px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:min(420px,calc(100% - 40px));text-align:center;pointer-events:none";
    document.body.appendChild(cadreGuide);
  }
  cadreGuide.style.display = "block"; if (cadreGuide.textContent !== txt) cadreGuide.textContent = txt;
}
function plusProche(liste, jp) {
  let m = null, md = 1e9;
  for (const it of liste) { const d = Math.hypot(jp.x - it.x, jp.z - it.z); if (d < md) { md = d; m = it; } }
  return m;
}
// les actions « ramasser », « rassurer » : cherchées par actionProche
function declarerActions(Q) {
  const type = Q.H.type, tot = type === "dechets" ? 8 : 3;
  if (type !== "veto") {
    QA.push({ r: 2.6, ok: () => enCours(Q) && Q.items.length > 0,
      get: () => plusProche(Q.items, derniereJoueur) || { x: 1e6, z: 1e6 },
      texte: () => type === "dechets" ? `Appuie sur E pour ramasser ce déchet (${(etQ(Q).pris || []).length} / 8)` : `Appuie sur E pour prendre ces planches (${(etQ(Q).pris || []).length} / 3)`,
      faire: () => {
        const it = plusProche(Q.items, derniereJoueur); if (!it) return;
        const e = etQ(Q); if (!Array.isArray(e.pris)) e.pris = [];
        if (!e.pris.includes(it.id)) { e.pris.push(it.id); if (type === "dechets") sauf(() => { if (typeof compostDechet === "function") compostDechet(it.forme); }); }   // compost.js : à trier
        synchroQuete(Q); enregistrer();
        sauf(() => sonEffet("piece"));
        const n = e.pris.length;
        sauf(() => messageTemporaire(n >= tot ? (type === "dechets" ? "Tout est ramassé ! Retourne voir Camille." : "Les 3 planches sont là ! Retourne voir Thibault.") : (type === "dechets" ? `Déchet ramassé : ${n} / 8` : `Planches prises : ${n} / 3`), 3500));
      } });
  } else {
    QA.push({ r: 3.2, ok: () => { const e = etQ(Q); return enCours(Q) && !e.suit && !!Q.crea; },
      get: () => Q.crea ? { x: Q.crea.x, z: Q.crea.z } : { x: 1e6, z: 1e6 },
      texte: () => "Appuie sur E pour rassurer la petite créature égarée",
      faire: () => {
        const e = etQ(Q); e.suit = true; enregistrer();
        sauf(() => sonEffet("soin"));
        sauf(() => messageTemporaire("Elle te suit. Ramène-la à Océane, la vétérinaire, aux dunes.", 5000));
      } });
  }
}
// pour les essais : l'état des trois missions d'habitants
window.quetesPourEssais = () => QUETES.map(Q => ({ type: Q.H.type, nom: Q.H.nom, npc: posPnj0(Q), items: Q.items.map(i => ({ x: i.x, z: i.z })), crea: Q.crea && { x: Q.crea.x, z: Q.crea.z }, nich: !!Q.nich, nichRepare: Q.nichRepare, bird: !!(Q.nich && Q.nich.children.some(c => c.children.length > 4)) }));
function posPnj0(Q) { return { x: Q.V.vil.x + Q.npc.g.position.x, z: Q.V.vil.z + Q.npc.g.position.z }; }
function directionVers(vil, p) {
  const dx = p.x - vil.x, dz = p.z - vil.z;   // nord = z négatif, est = x positif
  const ns = Math.abs(dz) > Math.abs(dx) * 0.4 ? (dz < 0 ? "nord" : "sud") : "", eo = Math.abs(dx) > Math.abs(dz) * 0.4 ? (dx > 0 ? "est" : "ouest") : "";
  return (ns && eo ? `${ns}-${eo}` : ns || eo);
}
function ecranHabitant(Q) {
  const H = Q.H, V = Q.V, cle = "hab-" + H.type;
  ouvrir(`${H.nom}, ${H.titre}`, `${V.nomAffiche} · une mission pour la nature`, (c, ec) => {
    const p = document.createElement("div"); p.className = "v-parole";
    const e = partie.missions[cle];
    if (e === "fait") { p.textContent = `${H.nom} : « ${H.deja} »`; c.appendChild(p); return; }
    const prime = [H.prime.pieces ? `${H.prime.pieces} pièces` : null, ...Object.keys(H.prime.tenus || {}), ...Object.keys(H.prime.objets || {}).map(k => nomQuantite(k, H.prime.objets[k]))].filter(Boolean).join(" + ");
    p.innerHTML = `${H.nom} : « ${H.intro} »<br><span style="font-size:14px;opacity:.75">Récompense : ${prime}</span>`; c.appendChild(p);
    if (!e) {
      c.appendChild(ligne("Tu veux bien m'aider ?", btn("Avec plaisir !", () => {
        partie.missions[cle] = { etat: "en cours", pris: [], suit: false }; synchroQuete(Q); enregistrer();
        const sp = emplacements(Q)[0];
        ec.dire(H.type === "dechets" ? "Merci ! Les déchets sont autour du village : cherche les petits objets posés par terre."
          : H.type === "nichoir" ? "Merci ! Les planches sont au bord de la forêt, à l'ouest du village, dans l'herbe."
          : `Merci ! Elle s'est cachée vers le ${directionVers(V.vil, sp)}, à environ 50 pas du village.`);
      })));
      return;
    }
    const n = (e.pris || []).length;
    let ok = false, txt = "", libelle = "Voilà !";
    if (H.type === "dechets") { ok = n >= 8; txt = `Déchets ramassés : ${n} / 8`; libelle = "J'ai tout ramassé"; }
    else if (H.type === "nichoir") { ok = n >= 3; txt = `Planches rapportées : ${n} / 3`; libelle = "Réparer le nichoir"; }
    else { ok = !!e.suit; txt = e.suit ? "La petite créature est avec toi." : `Elle est vers le ${directionVers(V.vil, emplacements(Q)[0])} du village.`; libelle = "Elle est là !"; }
    c.appendChild(ligne(txt, btn(libelle, () => {
      if (!ok) { ec.dire("Pas encore tout à fait, prends ton temps."); return; }
      const r = recompenser(H.prime); partie.missions[cle] = "fait"; synchroQuete(Q); enregistrer();
      sauf(() => ajouterAuJournal(H.journal));
      sauf(() => sonEffet("niveau"));
      ec.dire(`${H.fin} (${r})`);
    }, !ok)));
  });
}

// ---------- animations ----------
const _v = { x: 0, z: 0 };
function majVillages(dt, t, joueurPos) {
  derniereJoueur.x = joueurPos.x; derniereJoueur.z = joueurPos.z;
  majQuetes(dt, t, joueurPos);
  // un village pas encore construit dont le joueur s'approche (< 150 m) : on le bâtit tout de suite
  for (let i = 0; i < aConstruire.length; i++) {
    const e = aConstruire[i];
    if (Math.hypot(joueurPos.x - e.vil.x, joueurPos.z - e.vil.z) < 150) { construireProchain(joueurPos.x, joueurPos.z); break; }
  }
  for (const V of etatV) {
    const dx = joueurPos.x - V.vil.x, dz = joueurPos.z - V.vil.z, d = Math.hypot(dx, dz);
    V.groupe.visible = d < 110;
    if (!V.groupe.visible) continue;
    if (d < 70 && !V.chargeFerme) chargerFerme(V);
    if (d > 60) continue;
    for (const p of V.pnjs) {
      const g = p.g;
      let bouge = false;
      if (p.marche) {
        if (!p.cible) {
          p.attente -= dt;
          if (p.attente <= 0) {
            const a = hasard() * 6.28, r = 0.6 + hasard() * 1.4;
            p.cible = { x: p.hx + Math.cos(a) * r, z: p.hz + Math.sin(a) * r };
          }
        } else {
          const ex = p.cible.x - g.position.x, ez = p.cible.z - g.position.z, dist = Math.hypot(ex, ez);
          if (dist < 0.1) { p.cible = null; p.attente = 1.5 + hasard() * 3; }
          else {
            const pas = Math.min(dist, 0.9 * dt);
            g.position.x += ex / dist * pas; g.position.z += ez / dist * pas;
            g.rotation.y = Math.atan2(ex, ez); bouge = true;
          }
        }
      }
      const proche = Math.hypot(joueurPos.x - (V.vil.x + g.position.x), joueurPos.z - (V.vil.z + g.position.z)) < 5;
      if (!bouge && (proche || p.regard)) {
        const ang = Math.atan2(joueurPos.x - (V.vil.x + g.position.x), joueurPos.z - (V.vil.z + g.position.z));
        if (proche) { let da = ang - g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y += da * Math.min(1, dt * 4); }
      }
      const s = bouge ? Math.sin(t * 8 + p.ph) * 0.5 : 0;
      p.jambes[0].rotation.x = s; p.jambes[1].rotation.x = -s;
      g.position.y = bouge ? Math.abs(Math.sin(t * 8 + p.ph)) * 0.04 : Math.sin(t * 1.6 + p.ph) * 0.012;
    }
    for (const f of V.ferme) {
      f.t -= dt;
      if (f.t <= 0) { f.t = 2 + hasard() * 4; f.cible = { x: f.hx + (hasard() - 0.5) * 3, z: f.hz + (hasard() - 0.5) * 2 }; }
      const ex = f.cible.x - f.o.position.x, ez = f.cible.z - f.o.position.z, dist = Math.hypot(ex, ez);
      if (dist > 0.1) {
        const pas = Math.min(dist, 0.6 * dt);
        f.o.position.x += ex / dist * pas; f.o.position.z += ez / dist * pas; f.o.rotation.y = Math.atan2(ex, ez);
      }
      f.o.position.y = f.y0 + Math.sin(t * 2 + f.hx) * 0.015;
      // Codeur 140 : ombre coupée au-delà de 25 m de la caméra (remise en deçà de 23 m : pas de va-et-vient au bord) ; une ombre si loin ne se voit presque pas
      try {
        const dc = Math.hypot(camera.position.x - (V.vil.x + f.o.position.x), camera.position.z - (V.vil.z + f.o.position.z));
        const veut = window.sansCoupeOmbre ? true : f.ombre === false ? dc < 23 : dc <= 25;   // (sansCoupeOmbre : seulement pour comparer avant / après dans les essais)
        if (veut !== (f.ombre !== false)) { f.ombre = veut; f.o.traverse(m => { if (m.isMesh) m.castShadow = veut; }); }
      } catch (e) { /* caméra pas prête */ }
    }
  }
}
// Codeur 132 : dans un modèle de créature, les pièces posées directement dans un même groupe (la tête, une patte, le corps...) bougent
// ensemble : on les fusionne en 1 maillage par groupe (couleurs dans les sommets ; les groupes nommés restent, donc animerModele marche toujours).
// Même image, mais ~70 maillages avec ombres (dessinés 2 fois) deviennent ~20 pour les 3 créatures de la ferme.
let MAT_FUSION_BRILLANT = null;
function fusionnerRigide(racine) {
  racine.updateMatrixWorld(true);
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  (function rec(g) {
    for (const f of g.children.slice()) if (f.isGroup || f.type === "Object3D") rec(f);
    const seaux = [];   // 0 : Lambert, 1 : Phong brillant
    for (const o of g.children.slice()) {
      const m = o.material;
      if (!o.isMesh || o.isInstancedMesh || !m || Array.isArray(m) || m.map || m.transparent || !o.castShadow || !o.receiveShadow) continue;
      const k = m.isMeshLambertMaterial ? 0 : (m.isMeshPhongMaterial && !m.map && !m.emissiveMap ? 1 : -1);
      if (k < 0 || (m.emissive && m.emissive.getHex() !== 0)) continue;
      const b = seaux[k] || (seaux[k] = { pos: [], nor: [], col: [], n: 0, liste: [] });
      o.updateMatrix(); nm.getNormalMatrix(o.matrix);
      const ge = o.geometry, ind = ge.index ? ge.index.array : null, P = ge.attributes.position, N = ge.attributes.normal, n = ind ? ind.length : P.count, c = m.color;
      for (let i = 0; i < n; i++) {
        const q = ind ? ind[i] : i;
        v.fromBufferAttribute(P, q).applyMatrix4(o.matrix); b.pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, q).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z);
        b.col.push(c.r, c.g, c.b);
      }
      b.liste.push(o);
    }
    seaux.forEach((b, k) => {
      if (!b || b.liste.length < 2) return;
      for (const o of b.liste) g.remove(o);
      const ge = new THREE.BufferGeometry();
      ge.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
      ge.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3));
      ge.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
      ge.computeBoundingSphere();
      const mat = k === 0 ? MAT_FUSION : (MAT_FUSION_BRILLANT || (MAT_FUSION_BRILLANT = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 80 })));
      const me = new THREE.Mesh(ge, mat); me.castShadow = true; me.receiveShadow = true;
      g.add(me);
    });
  })(racine);
}
function chargerFerme(V) {
  V.chargeFerme = true;
  if (typeof modele !== "function") return;
  const { EC } = V.fermeInfo;
  V.cfgFerme = V.cfg.ferme;
  V.cfg.ferme.forEach((nom, i) => {
    try {
      const o = modele(nom); o.scale.multiplyScalar(0.8); if (!window.sansFusionFerme) fusionnerRigide(o);   // (sansFusionFerme : seulement pour comparer avant / après dans les essais)
      const hx = EC.x + (i - 1) * 2.2, hz = EC.z + (i % 2 ? 0.8 : -0.5);
      o.position.set(hx, 0.06, hz); V.groupe.add(o);
      V.ferme.push({ o, hx, hz, y0: 0.06, t: hasard() * 3, cible: { x: hx, z: hz } });
    } catch (e) { /* modèle manquant */ }
  });
}

// vrai si le joueur est assez près d'un enclos de village (pour échanger équipe et enclos dans « Mes créatures »)
// pour les essais : positions des enclos et ouverture de la fenêtre de l'enclos
window.enclosPourEssais = () => etatV.filter(V => V.enclosPos).map(V => Object.assign({ ouvrir: () => ecranEnclos(V) }, V.enclosPos()));
window.auEnclos = function () {
  try {
    if (typeof joueur === "undefined" || !joueur) return false;
    for (const V of etatV) if (V.enclosPos) { const p = V.enclosPos(); if (Math.hypot(joueur.position.x - p.x, joueur.position.z - p.z) <= 5) return true; }
  } catch (e) { /* rien */ }
  return false;
};

// ---------- action proche ----------
function actionProche(joueurPos) {
  if (ecranOuvert || typeof partie === "undefined" || !partie) return null;
  let meilleure = null, md = 1e9;
  for (const V of etatV) {
    if (Math.hypot(joueurPos.x - V.vil.x, joueurPos.z - V.vil.z) > 40) continue;
    for (const a of V.actions) {
      if (a.si && !a.si()) continue;
      const p = a.get();
      const d = Math.hypot(joueurPos.x - p.x, joueurPos.z - p.z);
      if (d <= a.r && d / a.r < md) { md = d / a.r; meilleure = a; }
    }
  }
  for (const a of QA) {   // ramasser, rassurer : partout dans le monde
    if (!a.ok()) continue;
    const p = a.get(), d = Math.hypot(joueurPos.x - p.x, joueurPos.z - p.z);
    if (d <= a.r && d / a.r < md) { md = d / a.r; meilleure = { texte: a.texte(), faire: a.faire }; }
  }
  return meilleure ? { texte: meilleure.texte, faire: meilleure.faire } : null;
}

// ---------- écrans ----------
function ecranSoins(V) {
  donnees();
  for (const c of partie.equipe) c.pv = stats(c).pv;
  enregistrer();
  ouvrir("Refuge de soins", V.nomAffiche, (c) => {
    const p = document.createElement("div"); p.className = "v-parole";
    p.textContent = "Mamie Prunelle : « Voilà, toute ton équipe est en pleine forme. À bientôt ! »"; c.appendChild(p);
    for (const cr of partie.equipe) c.appendChild(ligne(descCrea(cr)));
  });
}

// « 2 petits soins », « 1 bon panier » : le nom d'un objet accordé selon la quantité
const PLURIELS = { panierBon: "bons paniers", panierTresBon: "très bons paniers", soinPetit: "petits soins", soinGrand: "grands soins", fruit: "fruits", paniers: "paniers" };
function nomQuantite(id, n) {
  const a = ARTICLES.find(x => x.id === id), nom = a ? a.nom.toLowerCase() : id;
  return `${n} ${n > 1 && PLURIELS[id] ? PLURIELS[id] : nom}`;
}
const ARTICLES = [
  { id: "paniers", nom: "Panier", prix: 20, desc: "Pour attraper une créature." },
  { id: "panierBon", nom: "Bon panier", prix: 50, desc: "Attrape mieux qu'un panier simple." },
  { id: "panierTresBon", nom: "Très bon panier", prix: 120, desc: "Le meilleur panier du village." },
  { id: "soinPetit", nom: "Petit soin", prix: 30, desc: "Rend 20 PV." },
  { id: "soinGrand", nom: "Grand soin", prix: 80, desc: "Rend 60 PV." },
  { id: "fruit", nom: "Fruit", prix: 10, desc: "Un fruit bien mûr : rend des PV." },
];
const PRIX_TENUS = { "Baie de soin": 60, "Bandeau": 150, "Coussin dur": 150, "Plume légère": 150, "Pelote porte-bonheur": 220, "Pot de miel": 180 };
const nbTenu = (n) => (donnees().objetsTenus[n] || 0);
const nbObjet = (id) => id === "paniers" ? partie.paniers : partie.objets[id];
function ecranBoutique(V) {
  ouvrir("La boutique", `${V.nomAffiche} · « Bonjour ! Prends ce qu'il te faut. »`, (c, ec) => {
    if (window.ECHOPPE) c.appendChild(ligne("<b>L'échoppe</b><br><span style=\"font-size:13px\">Boussole, halos pour ton compagnon, objet rare</span>", btn("Voir l'échoppe", () => { fermer(); ECHOPPE.ouvrir({ retour: () => ecranBoutique(V) }); }, false, "gris")));
    for (const a of ARTICLES) {
      c.appendChild(ligne(`<b>${a.nom}</b> <span style="opacity:.7">(tu en as ${nbObjet(a.id)})</span><br><span style="font-size:13px">${a.desc}</span>`,
        btn(`Acheter ${a.prix} pièces`, () => {
          if (partie.pieces < a.prix) { ec.dire("Il te manque quelques pièces, reviens plus tard !"); return; }
          partie.pieces -= a.prix;
          if (a.id === "paniers") partie.paniers++; else partie.objets[a.id]++;
          enregistrer(); ec.dire(`Merci ! Tu as acheté : ${a.nom}.`);
        }, false, partie.pieces < a.prix ? "pasassez" : "")));
    }
    if (typeof OBJETS_TENUS !== "undefined") {
      const t = document.createElement("div"); t.className = "v-sous"; t.textContent = "Objets à faire tenir à une créature (menu Équipe : Échap ou ☰)"; c.appendChild(t);
      for (const n of Object.keys(OBJETS_TENUS)) {
        const prix = PRIX_TENUS[n] || 150;
        c.appendChild(ligne(`<b>${n}</b> <span style="opacity:.7">(tu en as ${nbTenu(n)})</span><br><span style="font-size:13px">${OBJETS_TENUS[n].texte}</span>`,
          btn(`Acheter ${prix} pièces`, () => {
            if (partie.pieces < prix) { ec.dire("Il te manque quelques pièces, reviens plus tard !"); return; }
            partie.pieces -= prix; partie.objetsTenus[n] = nbTenu(n) + 1;
            enregistrer(); ec.dire(`Merci ! Tu as acheté : ${n}. Donne-le à une créature dans le menu Équipe.`);
          }, false, partie.pieces < prix ? "pasassez" : "")));
      }
    }
  });
}

function ecranEleveur(V) {
  ouvrir("L'éleveur", `${V.nomAffiche} · « Je m'occupe très bien des créatures. »`, (c, ec) => {
    const info = document.createElement("div"); info.className = "v-sous";
    info.textContent = "Confie-moi une créature dont tu ne veux plus : je t'en donne des pièces (plus elle a de niveaux, plus j'en donne)."; c.appendChild(info);
    const vendre = (cr, liste) => () => {
      if (liste === partie.equipe && partie.equipe.length <= 1) { ec.dire("Garde au moins une créature avec toi !"); return; }
      liste.splice(liste.indexOf(cr), 1);
      partie.pieces += prixVente(cr);
      enregistrer(); ec.dire(`${cr.nom} sera bien chez moi. (${cr.nom} : +${prixVente(cr)} pièces)`);
    };
    const t1 = document.createElement("div"); t1.innerHTML = "<b>Mon équipe</b>"; c.appendChild(t1);
    for (const cr of partie.equipe.slice()) c.appendChild(ligne(descCrea(cr), btn(`Confier +${prixVente(cr)}`, vendre(cr, partie.equipe), partie.equipe.length <= 1)));
    if (partie.enclos.length) {
      const t2 = document.createElement("div"); t2.innerHTML = "<b style='margin-top:8px;display:block'>Dans l'enclos</b>"; c.appendChild(t2);
      for (const cr of partie.enclos.slice()) c.appendChild(ligne(descCrea(cr), btn(`Confier +${prixVente(cr)}`, vendre(cr, partie.enclos))));
    }
  });
}

function ecranEnclos(V) {
  ouvrir("L'enclos", `${V.nomAffiche} · gardées ici, elles sont heureuses.`, (c, ec) => {
    const cols = document.createElement("div"); cols.className = "v-cols";
    const a = document.createElement("div"), b = document.createElement("div");
    a.innerHTML = `<b>Mon équipe (${partie.equipe.length}/6)</b>`; b.innerHTML = `<b>Dans l'enclos (${partie.enclos.length})</b>`;
    for (const cr of partie.equipe.slice()) a.appendChild(ligne(descCrea(cr), btn("Déposer", () => {
      if (partie.equipe.length <= 1) { ec.dire("Il faut garder au moins une créature avec toi."); return; }
      partie.equipe.splice(partie.equipe.indexOf(cr), 1); partie.enclos.push(cr); enregistrer(); ec.dire(`${cr.nom} est dans l'enclos.`);
    }, partie.equipe.length <= 1)));
    for (const cr of partie.enclos.slice()) b.appendChild(ligne(descCrea(cr), btn("Reprendre", () => {
      if (partie.equipe.length >= 6) { ec.dire("Ton équipe est pleine (6 au plus)."); return; }
      partie.enclos.splice(partie.enclos.indexOf(cr), 1); partie.equipe.push(cr); enregistrer(); ec.dire(`${cr.nom} revient avec toi.`);
    }, partie.equipe.length >= 6)));
    if (!partie.enclos.length) b.appendChild(ligne("<i>L'enclos est vide.</i>"));
    cols.appendChild(a); cols.appendChild(b); c.appendChild(cols);
    if (typeof ouvrirMesCreatures === "function") c.appendChild(ligne("Trier, chercher, choisir les favorites, échanger.", btn("Mes créatures", () => { fermer(); ouvrirMesCreatures({ enclos: true, retour: () => ecranEnclos(V) }); })));
    // bébés : deux créatures de la même famille dans l'enclos, une fois toutes les deux minutes
    if (typeof peutAvoirBebe === "function" && typeof bebe === "function") {
      let paire = null;
      for (let i = 0; i < partie.enclos.length && !paire; i++) for (let j = i + 1; j < partie.enclos.length && !paire; j++) if (peutAvoirBebe(partie.enclos[i], partie.enclos[j])) paire = [partie.enclos[i], partie.enclos[j]];
      if (paire) {
        const reste = Math.ceil(((partie.dernierBebe || 0) + 120000 - Date.now()) / 1000);
        c.appendChild(ligne(`${paire[0].nom} et ${paire[1].nom} s'entendent très bien.`, btn(reste > 0 ? `Patience (${reste} s)` : "Un bébé ?", () => {
          if (reste > 0) { ec.dire("Il faut un peu de patience…"); return; }
          const p = bebe(paire[0], paire[1]);
          partie.dernierBebe = Date.now();
          const lieu = partie.equipe.length < 6 ? (partie.equipe.push(p), "avec toi") : (partie.enclos.push(p), "dans l'enclos");
          if (typeof noterCapturee === "function") noterCapturee(p.nom);
          if (typeof compter === "function") compter(partie, "bebes");
          enregistrer(); ec.dire(`Un bébé ${p.nom} est né ! Il est ${lieu}.`);
        }, reste > 0)));
      }
    }
  });
}

// ----- échange -----
function ecranEchange(V) {
  const e = V.cfg.echange, cle = "echange-" + V.cfg.cle;
  ouvrir(e.nom, `${V.nomAffiche} · échange`, (c, ec) => {
    const p = document.createElement("div"); p.className = "v-parole";
    if (partie.missions[cle] === "fait") { p.textContent = `${e.nom} : « Merci encore pour l'échange, je le garde bien ! »`; c.appendChild(p); return; }
    p.innerHTML = `${e.nom} : « ${e.phrase} Je te donne un <b>${e.donne}</b> contre un <b>${e.veut}</b>. »`; c.appendChild(p);
    const liste = toutes().filter(cr => cr.nom === e.veut);
    if (!liste.length) { c.appendChild(ligne(`<i>Tu n'as pas de ${e.veut} pour le moment.</i>`)); return; }
    for (const cr of liste) c.appendChild(ligne(descCrea(cr), btn(`Donner contre ${e.donne}`, () => {
      const nouv = nouvelleCreature(e.donne, cr.niv);
      for (const l of [partie.equipe, partie.enclos]) { const i = l.indexOf(cr); if (i >= 0) { l[i] = nouv; break; } }
      partie.missions[cle] = "fait";
      if (typeof noterCapturee === "function") { try { noterCapturee(e.donne); } catch (x) { /* rien */ } }   // le carnet connaît la créature reçue
      enregistrer();
      ec.dire(`Échange fait ! Tu as maintenant un ${e.donne} niv. ${cr.niv}.`);
    })));
  });
}

// ----- missions -----
function compte(elem) { return toutes().filter(c => (FICHE[c.nom].elements || [FICHE[c.nom].element]).includes(elem)).length; }
function recompenser(m) {
  const txt = [];
  if (m.pieces) { partie.pieces += m.pieces; txt.push(`${m.pieces} pièces`); }
  for (const k in (m.objets || {})) { partie.objets[k] += m.objets[k]; txt.push(nomQuantite(k, m.objets[k])); }
  for (const k in (m.tenus || {})) { partie.objetsTenus[k] = nbTenu(k) + m.tenus[k]; txt.push(`${m.tenus[k]} ${k}`); }
  if (m.vehicule && typeof donnerVehicule === "function") { try { donnerVehicule(m.vehicule); txt.push(m.vehicule === "velo" ? "un vélo (touche " + TOUCHES.k("vehicule") + ")" : "une barque (touche " + TOUCHES.k("vehicule") + ")"); } catch (e) { /* rien */ } }
  return txt.join(" et ");
}
function ecranMission(V, nom) {
  const m = V.cfg.mission, cle = "mission-" + V.cfg.cle;
  ouvrir(nom, `${V.nomAffiche} · petite mission`, (c, ec) => {
    const p = document.createElement("div"); p.className = "v-parole";
    const etat = partie.missions[cle];
    const prime = [m.vehicule ? (m.vehicule === "velo" ? "un vélo" : "une barque") : null, m.pieces ? `${m.pieces} pièces` : null,
      ...Object.keys(m.tenus || {}), ...Object.keys(m.objets || {}).map(k => nomQuantite(k, m.objets[k]))].filter(Boolean).join(" + ");
    if (etat === "fait") { p.textContent = `${nom} : « Merci encore pour ton aide, tu es formidable ! »`; c.appendChild(p); return; }
    p.innerHTML = `${nom} : « ${m.texte} »<br><span style="font-size:14px;opacity:.75">Récompense : ${prime}</span>`; c.appendChild(p);
    if (!etat) { c.appendChild(ligne("Tu veux bien m'aider ?", btn("Avec plaisir !", () => {
      partie.missions[cle] = { etat: "en cours", base: m.type === "capturer" ? compte(m.element) : 0 };
      enregistrer(); ec.dire("Merci ! Reviens me voir quand tu auras ce qu'il faut."); })));
      return; }
    let ok = false, etatTxt = "";
    if (m.type === "montrer") { ok = toutes().some(cr => evolueDe(cr.nom) === m.nom); etatTxt = ok ? `Tu as un ${m.nom} !` : `Il te faut un ${m.nom} (ou sa grande forme).`; }
    else if (m.type === "fruits") { ok = partie.objets.fruit >= m.n; etatTxt = `Fruits : ${Math.min(partie.objets.fruit, m.n)} / ${m.n}`; }
    else { ok = compte(m.element) > (etat.base || 0); etatTxt = ok ? `Tu as une nouvelle créature de ${m.element} !` : `Il te faut attraper une créature de ${m.element}.`; }
    c.appendChild(ligne(etatTxt, btn("Je te montre", () => {
      if (!ok) { ec.dire("Pas encore tout à fait, prends ton temps."); return; }
      if (m.type === "fruits") partie.objets.fruit -= m.n;
      const r = recompenser(m); partie.missions[cle] = "fait"; enregistrer();
      ec.dire(`Merci beaucoup ! Voici ta récompense : ${r}.`);
    }, !ok)));
  });
}

// ----- carnet -----
const noms = l => Array.isArray(l) ? l : Object.keys(l || {});
const PALIERS = [[10, 40], [25, 100], [50, 200], [90, 400]];
function ecranCarnet(V, nom) {
  ouvrir(nom, `${V.nomAffiche} · le carnet`, (c, ec) => {
    const vues = new Set(partie.vues.concat(toutes().map(x => x.nom), noms(partie.capturees)));
    const prises = new Set(toutes().map(x => x.nom).concat(noms(partie.capturees)));
    const total = CREATURES.filter(c => !c.monde).length;   // Codeur 394 : sans les créatures du monde 2
    const p = document.createElement("div"); p.className = "v-parole";
    const n = vues.size;
    const felicite = n < 5 ? "C'est un beau début, continue à explorer !" : n < 25 ? "Tu en as déjà vu beaucoup, bravo !" : n < 60 ? "Quelle belle exploration ! Ton carnet se remplit bien." : "Incroyable, tu connais presque tout le monde !";
    p.innerHTML = `${nom} : « Voyons ton carnet… <b>${vues.size}</b> ${vues.size > 1 ? "créatures vues" : "créature vue"} et <b>${prises.size}</b> ${prises.size > 1 ? "capturées" : "capturée"} sur ${total}. ${felicite} »`;
    c.appendChild(p);
    for (const [seuil, prime] of PALIERS) {
      const cle = "carnet-" + seuil, fait = partie.missions[cle] === "fait";
      c.appendChild(ligne(`Voir ${seuil} créatures : ${prime} pièces`, btn(fait ? "Reçu" : "Récupérer", () => {
        partie.pieces += prime; partie.missions[cle] = "fait"; enregistrer(); ec.dire(`Bravo ! +${prime} pièces.`);
      }, fait || n < seuil)));
    }
  });
}

// ----- dialogue simple -----
function ecranParole(V, o) {
  const phrase = o.dit[o.n++ % o.dit.length];
  ouvrir(o.nom, V.nomAffiche, (c) => { const p = document.createElement("div"); p.className = "v-parole"; p.textContent = `« ${phrase} »`; c.appendChild(p);
    if (typeof potagerCadeau === "function") { try { const b = potagerCadeau(o.nom); if (b) c.appendChild(b); } catch (e) { /* rien */ } } });   // potager.js : offrir une récolte
}

// ----- combats contre des personnes -----
function creerEquipe(liste, niveau, plus) {
  return liste.map((nom, i) => {
    let n = nom, niv = niveau + (plus ? i : 0);
    const f = FICHE[n];
    if (f.stade === 1 && f.evolue_en) n = formeAuNiveau(n, niv);   // Codeur 247 : 2, 3 ou 4 stades
    return nouvelleCreature(n, niv);
  });
}
function lancerDresseur(V, d, cleDuel) {
  const dej = cleDuel && partie.missions[cleDuel] === "fait";
  const dresseur = {
    nom: d.nom, phrase: d.phrase, equipe: d.equipe(),
    recompense: dej ? Math.ceil(d.pieces / 4) : d.pieces, insigne: d.insigne || null, duo: !!d.duo,
  };
  fermer();
  if (typeof lancerCombatDresseur !== "function") { message("Combat", "Combat bientôt disponible."); return; }
  let fait = false;
  lancerCombatDresseur(dresseur, (gagne) => {
    if (fait) return; fait = true;
    donnees();
    if (!gagne) { message(d.nom, "Dommage, ce sera pour une autre fois ! Va te reposer au centre de soins, puis reviens."); return; }
    partie.pieces += dresseur.recompense;
    let txt = `${d.nom} : « Bravo, tu as gagné ! » Tu reçois ${dresseur.recompense} pièces.`;
    if (cleDuel) partie.missions[cleDuel] = "fait";
    if (d.insigne && !partie.insignes.includes(d.insigne)) { partie.insignes.push(d.insigne); txt += ` Et la médaille ${d.insigne} !`; }
    enregistrer();
    message(d.nom, txt);
  });
}
function ecranDresseur(V, i) {
  const [nom, phrase, pool] = V.cfg.dresseurs[i];
  if (typeof enBalade === "function" && enBalade()) {   // balade tranquille : un mot gentil à la place du défi
    ouvrir(nom, V.nomAffiche, (c) => { const p = document.createElement("div"); p.className = "v-parole"; p.textContent = phraseGentille(nom).replace(/^[^:]*: /, ""); c.appendChild(p); });
    return;
  }
  const n = V.cfg.dresseurs.length, cle = `duel-${V.cfg.cle}-${i}`;
  const niv = V.cfg.lo + Math.round(i * (V.cfg.hi - V.cfg.lo) / Math.max(1, n - 1));
  const nb = Math.min(pool.length, i + 1);
  const d = { nom, phrase, pieces: 20 + niv * 6 * nb, equipe: () => creerEquipe(pool.slice(0, nb), niv - (nb > 1 ? 1 : 0), true), insigne: null };
  ouvrir(nom, `${V.nomAffiche} · ${nb} créature${nb > 1 ? "s" : ""}`, (c) => {
    const p = document.createElement("div"); p.className = "v-parole"; p.textContent = `« ${phrase} Un petit combat ? »`; c.appendChild(p);
    c.appendChild(ligne(partie.missions[cle] === "fait" ? "Déjà battu : petite récompense seulement." : `Récompense : ${d.pieces} pièces`, btn("On y va !", () => lancerDresseur(V, d, cle))));
    // certains habitants proposent aussi un combat en duo (2 contre 2) : il faut deux créatures en forme et que la personne en ait deux
    if (pool.length >= 2 && (i + V.cfg.cle.length) % 2 === 0) {
      const cleDuo = `duo-${V.cfg.cle}-${i}`, nbd = Math.max(2, nb);
      const dd = { nom, phrase: "Et si on se battait en duo ? Deux contre deux !", pieces: Math.round((20 + niv * 6 * nbd) * 1.3), duo: true, insigne: null,
        equipe: () => creerEquipe(pool.slice(0, nbd), niv - 1, true) };
      const prets = partie.equipe.filter(x => x.pv > 0).length >= 2;
      c.appendChild(ligne(partie.missions[cleDuo] === "fait" ? "<b>Combat en duo</b> (2 contre 2) : déjà gagné, petite récompense seulement."
        : `<b>Combat en duo</b> (2 contre 2) : ${nbd} créatures chacun, ${dd.pieces} pièces.${prets ? "" : " Il te faut au moins 2 créatures en forme."}`,
        btn("Combat en duo", () => lancerDresseur(V, dd, cleDuo), !prets, "or")));
    }
  });
}
function ecranDefis(V) {
  try { if (window.HISTOIRE_MONDES && window.HISTOIRE_MONDES.actif()) return window.HISTOIRE_MONDES.ouvrirVillage(V.vil); } catch (e) { console.error(e); }   // Codeur 391 : monde à profil (grand défi / Tournoi du monde)
  const cfg = V.cfg;
  if (typeof enBalade === "function" && enBalade()) {
    ouvrir("L'arène du grand défi", V.nomAffiche, (c) => { const p = document.createElement("div"); p.className = "v-parole"; p.textContent = "« Aujourd'hui, l'arène se repose : profite de la balade ! Reviens en mode Aventure quand tu veux relever le défi. »"; c.appendChild(p); });
    return;
  }
  ouvrir("L'arène du grand défi", V.nomAffiche, (c, ec) => {
    const p = document.createElement("div"); p.className = "v-parole";
    p.textContent = cfg.elems.length > 1 ? "Deux maîtres t'attendent ici. Lequel veux-tu défier ?" : "Le meilleur du village t'attend. On commence le grand défi ?";
    c.appendChild(p);
    cfg.elems.forEach((el, k) => {
      const nom = cfg.chef[k] || cfg.chef[0];
      const hi = cfg.defi[1] - (cfg.elems.length > 1 && k === 0 ? 1 : 0) + (k ? 0 : 0), lo = cfg.defi[0] + k;
      const nb = cfg.elems.length > 1 || cfg.defi[0] >= 17 ? 4 : 3;
      const niveaux = Array.from({ length: nb }, (_, j) => Math.round(lo + (hi - lo) * j / (nb - 1)));
      const aInsigne = partie.insignes.includes(el);
      const d = {
        nom: `${nom}, ${/^(Capucine|Soraya|Noélie|Odile|Zéphyrine)$/.test(nom) ? "maîtresse" : "maître"} ${el === "Plante" || el === "Terre" || el === "Eau" || el === "Glace" || el === "Pierre" ? "de la " : "du "}${el.toLowerCase()}`.replace("de la air", "de l'air").replace("de la eau", "de l'eau").replace("du air", "de l'air").replace("du électrique", "de l'électrique"),
        phrase: `Montre-moi ce que tu sais faire avec tes créatures de ${el} !`,
        pieces: aInsigne ? 30 : 100 + hi * 12, insigne: el,
        equipe: () => {
          const pool = CREATURES.filter(x => !x.monde && x.element === el && petiteCourante(x)).map(x => x.nom);
          const dec = (((Math.floor(V.vil.x * 7 + k) % pool.length) + pool.length) % pool.length);
          return niveaux.map((niv, j) => {
            let n = pool[((dec + j * 3) % pool.length + pool.length) % pool.length];
            const f = FICHE[n];
            if (f.evolue_en) n = formeAuNiveau(n, niv);   // Codeur 247 : 2, 3 ou 4 stades
            return nouvelleCreature(n, niv);
          });
        },
      };
      c.appendChild(ligne(`<b>${nom}</b> · ${pastilleEl(el)} · ${nb} créatures, niv. ${niveaux[0]} à ${niveaux[nb - 1]}<br><span style="font-size:13px">${aInsigne ? "Médaille obtenue. Tu peux le défier encore pour t'entraîner." : "Gagne la médaille " + el + " !"}</span>`,
        btn(aInsigne ? "Revoir le combat" : "Relever le défi", () => lancerDresseur(V, d, null), false, aInsigne ? "gris" : "or")));
    });
    const mes = document.createElement("div"); mes.className = "v-sous"; mes.style.marginTop = "10px";
    mes.textContent = `Tes médailles (${partie.insignes.length}/9) : ${partie.insignes.join(", ") || "aucun pour l'instant"}`; c.appendChild(mes);
  });
}

// ---------- l'arène de tournoi du village (Codeur 268) : rangs, trophées, matchs libres, boutique (progression : arene-ligue.js) ----------
function ecranArene(V) {
  try { if (window.HISTOIRE_MONDES && window.HISTOIRE_MONDES.actif()) return window.HISTOIRE_MONDES.ouvrirArene(); } catch (e) { console.error(e); }   // Codeur 391 : pas de ligue d'arène dans les mondes à profil
  const L = window.areneLigue, cle = V.cfg.cle;
  if (typeof enBalade === "function" && enBalade()) {
    ouvrir("L'arène de ligue", V.nomAffiche, (c) => { const p = document.createElement("div"); p.className = "v-parole"; p.textContent = "« L'arène se repose pendant la balade tranquille. Reviens en mode Aventure ! »"; c.appendChild(p); });
    return;
  }
  if (!L || typeof lancerArene !== "function") { message("L'arène", "L'arène n'est pas disponible."); return; }
  donnees(); L.donnees();
  const rang = L.rangDe(cle), v = L.victoires(cle), ouverte = L.debloque(cle), idx = Math.max(0, L.ORDRE.indexOf(cle));
  const lancer = (opts) => { fermer(); opts.origine = "monde"; opts.surFin = () => { setTimeout(() => ecranArene(V), 50); }; lancerArene(opts); };
  ouvrir(`L'arène de ${V.nomAffiche}`, "Tournoi d'arène : trois rangs à gagner, deux manches par rang", (c, ec) => {
    const eq = partie.equipe;
    const p = document.createElement("div"); p.className = "v-parole";
    p.textContent = ouverte ? (rang >= 3 ? "« Tu as le rang Couronne ici ! Tu peux toujours t'entraîner en match libre. »" : "« Bienvenue dans l'arène ! Trois contre trois, chacun avec trois créatures qui se relaient : gagne des manches pour monter de rang. »") : "« Le tournoi de ce village n'est pas encore ouvert pour toi. »";
    c.appendChild(p);
    // les trois rangs
    L.RANGS.forEach((R, i) => {
      const fait = rang > i, encours = rang === i && ouverte;
      c.appendChild(ligne(`<b style="color:${R.couleur};text-shadow:0 0 1px #000">Rang ${R.nom}</b> ${fait ? "obtenu" : encours ? `en cours : ${v - i * L.PAR_RANG} sur ${L.PAR_RANG} manches` : "à venir"}<br><span style="font-size:13px">Récompense : ${R.pieces} pièces et ${Object.keys(R.objets).map(k => nomQuantite(k, R.objets[k])).join(", ")}${R.tenu ? " et un objet à faire tenir" : ""}</span>`));
    });
    if (ouverte && rang < 3) {
      const o = L.optionsLigue(cle, eq, V.nomAffiche, V.cfg, idx);
      const a = o.adverses();
      c.appendChild(ligne(`<b>Prochaine manche du tournoi</b><br><span style="font-size:13px">En face : ${a.map(x => `${x.nom} niv. ${x.niv}`).join(", ")}</span>`, btn("Jouer la manche", () => lancer(o), false, "or")));
    } else if (!ouverte) {
      const prec = etatV.find(x => x.cfg.cle === L.ORDRE[idx - 1]);
      c.appendChild(ligne(`Pour ouvrir ce tournoi, obtiens le rang Couronne à l'arène de ${prec ? prec.nomAffiche : "l'autre village"}.`));
    }
    const bonus = L.bonusNiveau(eq);
    c.appendChild(ligne(`<b>Match libre</b> (tu choisis le mode et la carte)<br><span style="font-size:13px">Les adversaires suivent tes niveaux et tes trophées${bonus ? ` (+${bonus} niveau${bonus > 1 ? "x" : ""})` : ""}. Les pièces : plus en victoire.</span>`, btn("Match libre", () => lancer({ titre: `Arène de ${V.nomAffiche}` }))));
    const t = document.createElement("div"); t.className = "v-sous"; t.style.marginTop = "10px";
    t.innerHTML = "<b>Trophées de tes créatures</b> : " + (eq.map(x => `${x.nom} ${L.trophees(x)}`).join(" · ") || "aucune");
    c.appendChild(t);
    c.appendChild(ligne("Avec tes pièces, la boutique du village vend des soins, des paniers et des objets à faire tenir.", btn("Aller à la boutique", () => ecranBoutique(V), false, "gris")));
  });
}

window.construireVillages = construireVillages;
window.majVillages = majVillages;
window.actionProche = actionProche;
window.panneauxTexteEssais = () => panneauxTexte.map(p => p.c);   // Codeur 434 : pour les essais (canvas des panneaux redessinés à la langue)// Codeur 315 : la liste des actions de village (texte, position, rayon), pour que jeu.js puisse comparer la distance d'une créature sauvage (première rencontre, priorité de l'invite)
window.actionsVillages = function () { const L = []; for (const V of etatV) for (const a of V.actions) { try { const p = a.get(); L.push({ texte: a.texte, x: p.x, z: p.z, r: a.r }); } catch (e) { /* rien */ } } return L; };
})();
