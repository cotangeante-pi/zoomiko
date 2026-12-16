// pepiniere.js : LA PETITE PÉPINIÈRE (A-FAIRE section 28, Codeur 91).
// Le joueur ramasse de vraies graines d'arbres (gland, faîne, noisette, châtaigne, samare d'érable) au bon endroit et à la bonne saison,
// les plante dans 6 pots posés sur une table près de la maison, les arrose (arrosoir à remplir au tonneau d'eau de pluie), les voit germer
// puis grandir (graine, germe, pousse, jeune plant ; pas de croissance en hiver : la plante dort). Quand un plant est prêt, il choisit
// une zone qui manque d'arbres et le replante : un petit arbre apparaît pour de bon et grandit encore un peu. Chaque essence a une fiche
// vraie (feuille, fruit, qui le mange) dans l'onglet « Pépinière » du carnet. Récompense, ligne au journal, trophée pour 5 essences.
//
// INTERFACE (globales, toutes appelées avec « typeof » par jeu.js, menu.js, carnet.js, regles.js)
//   construirePepiniere(scene, monde)  une fois, après construireDecor : table, pots, tonneau, tas de graines
//   majPepiniere(dt, t, joueurPos)     chaque image (léger : tout le reste 2 fois par seconde)
//   pepiniereProche(p)                 null ou { texte, faire } pour l'invite « Appuie sur E »
//   ouvrirPepiniere()                  le panneau « Ma pépinière » (menu pause, ou la table)
//   pepiniereHtml() / pepiniereEcouter()   l'onglet du carnet
//   pepiniereNb(partie), NB_PEPINIERE, pepiniereComplete(partie)   pour le trophée (regles.js)
//   pepiniereEssais()                  petit résumé pour les tests
// DONNÉES : partie.pepiniere = { graines: { id: n }, pris: { cleDuTas: jourDeJeu }, pots: [6 x null | { e, jours, dernier }], eau: 0..6,
//   arbres: [{ e, x, z, zn, t }], vues: { id: 1 } (fiches débloquées), replantes: { id: n } }. Les anciennes parties n'ont rien de tout cela.
// Temps : un « jour de jeu » = 720 s de temps de jeu (partie.secondes), comme une journée d'ambiance.js ; la saison vient de saisonActuelle().
// Rendu : les petits arbres réutilisent les géométries et matériaux d'arbres du décor (decorModeleArbre, decor.js), un InstancedMesh d'1 instance
// chacun, au plus 10 / 16 / 24 selon la qualité (Basse / Moyenne / Haute), masqués quand ils sont loin.
"use strict";

(function () {
const JOUR = 720, NB_POTS = 6, EAU_MAX = 6, JOURS_PRET = 4, CROISSANCE = 3 * JOUR, PAR_ZONE = 4;
const TABLE = { x: -21, z: -6 };            // la table aux 6 pots (à l'ouest de la maison, au bord ouest du village du pré, sans rien autour) ; place cherchée par un essai
const TONNEAU = { x: -19.4, z: -9.4 };

// ---------- les 5 essences ----------
const ESSENCES = [
  { id: "chene", nom: "Chêne", graine: "gland", art: "un gland", pluriel: "glands", saisons: ["automne"], ou: "sous un chêne du pré ou de la forêt",
    modele: "chene", echelle: 0.85, teinte: 0xffffff, zones: ["pré", "forêt", "champs de terre"], coul: "#5f9a34", fcoul: "#a2702a",
    feuille: "Sa feuille a de gros lobes arrondis, comme des vagues sur les côtés.",
    fruit: "Son fruit est le gland, une noix lisse avec un petit chapeau. Il tombe en automne.",
    mangeurs: ["le geai", "l'écureuil", "le sanglier", "le mulot"],
    fait: "Le geai cache des glands dans le sol pour l'hiver et en oublie beaucoup : certains deviennent de nouveaux chênes. Un chêne peut vivre plusieurs siècles." },
  { id: "hetre", nom: "Hêtre", graine: "faîne", art: "une faîne", pluriel: "faînes", saisons: ["automne"], ou: "sous un hêtre de la forêt ou du pré",
    modele: "hetre", echelle: 0.85, teinte: 0xffffff, zones: ["forêt", "pré"], coul: "#6fa83e", fcoul: "#8a5a2a",
    feuille: "Sa feuille est ovale et lisse, avec un bord un peu ondulé et de fines nervures bien alignées.",
    fruit: "Son fruit est la faîne : une petite graine à trois pans, cachée dans une bogue hérissée qui s'ouvre en quatre.",
    mangeurs: ["le geai", "l'écureuil", "le sanglier", "les mulots et les pinsons"],
    fait: "Le hêtre aime l'ombre : ses petits poussent bien sous les grands arbres. Son tronc gris et lisse ressemble à la peau d'un éléphant." },
  { id: "noisetier", nom: "Noisetier", graine: "noisette", art: "une noisette", pluriel: "noisettes", saisons: ["été", "automne"], ou: "sous un noisetier, au bord du pré ou de la forêt",
    modele: "hetre", echelle: 0.55, teinte: 0xdcf5b8, zones: ["pré", "forêt", "étang et rivière"], coul: "#7ab040", fcoul: "#b87a3a",
    feuille: "Sa feuille est ronde et un peu velue, avec un bord denté et une petite pointe au bout.",
    fruit: "Son fruit est la noisette, dans une collerette verte. Elle devient brune quand elle est mûre.",
    mangeurs: ["l'écureuil", "le geai", "la sittelle", "le mulot"],
    fait: "Le noisetier est un arbuste à plusieurs tiges. Dès la fin de l'hiver, il porte de longues fleurs jaunes qui pendent (les chatons) : le vent emporte leur pollen. L'écureuil enterre des noisettes, et celles qu'il oublie peuvent germer." },
  { id: "chataignier", nom: "Châtaignier", graine: "châtaigne", art: "une châtaigne", pluriel: "châtaignes", saisons: ["automne"], ou: "sous un châtaignier, en lisière de la forêt",
    modele: "chene", echelle: 0.95, teinte: 0xe6ffd2, zones: ["forêt", "pré", "champs de terre"], coul: "#4f8a30", fcoul: "#6a3a1a",
    feuille: "Sa feuille est longue et étroite, avec de grandes dents pointues sur les bords.",
    fruit: "Son fruit est la châtaigne, brune et brillante, protégée dans une bogue pleine de piquants qui s'ouvre en automne.",
    mangeurs: ["le sanglier", "l'écureuil", "le cerf", "le mulot"],
    fait: "La bogue pique : les animaux attendent qu'elle s'ouvre et tombe. Le châtaignier peut devenir très gros et très vieux." },
  { id: "erable", nom: "Érable", graine: "graine d'érable", art: "une graine d'érable", pluriel: "graines d'érable", saisons: ["automne"], ou: "sous un érable, au bord du pré",
    modele: "hetre", echelle: 0.8, teinte: 0xffeebb, zones: ["pré", "forêt", "étang et rivière"], coul: "#c8802a", fcoul: "#b8a060",
    feuille: "Sa feuille a cinq pointes, comme une main ouverte aux doigts pointus.",
    fruit: "Son fruit s'appelle une samare : deux graines, chacune avec une aile. On dit aussi « hélicoptère ».",
    mangeurs: ["l'écureuil", "le mulot", "les petits oiseaux des bois"],
    fait: "Quand la samare tombe, son aile la fait tourner comme une hélice : elle descend doucement et le vent l'emporte loin de l'arbre." },
];
const PAR_ID = {}; ESSENCES.forEach(e => { PAR_ID[e.id] = e; });
const NB_PEPINIERE = ESSENCES.length;
const STADES = ["Graine", "Germe", "Pousse", "Jeune plant"];
const PRUDENCE = "Ne goûte jamais une graine ramassée dans la nature, et ne ramasse rien dans une zone protégée : là, on regarde seulement.";

// ---------- petits outils ----------
function pe_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pe_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function pe_msg(t, ms) { pe_sauf(() => messageTemporaire(t, ms || 3500)); }
function pe_saison() { return pe_sauf(() => saisonActuelle()) || "printemps"; }
function pe_secondes() { const p = pe_partie(); return p && p.secondes ? p.secondes : 0; }
function pe_jour() { return Math.floor(pe_secondes() / JOUR); }
function pe_etatJeu() { try { return etat; } catch (e) { return "pre"; } }
function pe_enJeu() { return pe_etatJeu() === "pre"; }
function pe_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
function pe_maj1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function pe_liste(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
function pe_qualite() { return pe_sauf(() => niveauQualite()) || "haute"; }
function pe_plafondArbres() { const q = pe_qualite(); return q === "basse" ? 10 : q === "moyenne" ? 16 : 24; }
function pe_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }

function pe_donnees() {
  const p = pe_partie(); if (!p) return null;
  let d = p.pepiniere;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.pepiniere = {};
  for (const k of ["graines", "pris", "vues", "replantes"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  for (const k of Object.keys(d.graines)) if (!PAR_ID[k] || !(d.graines[k] > 0)) delete d.graines[k]; else d.graines[k] = Math.min(20, Math.floor(d.graines[k]));
  for (const k of Object.keys(d.vues)) if (!PAR_ID[k]) delete d.vues[k];
  for (const k of Object.keys(d.replantes)) if (!PAR_ID[k]) delete d.replantes[k];
  if (!Array.isArray(d.pots)) d.pots = [];
  d.pots.length = NB_POTS;
  for (let i = 0; i < NB_POTS; i++) {
    const q = d.pots[i];
    if (!q || typeof q !== "object" || !PAR_ID[q.e]) d.pots[i] = null;
    else { q.jours = Math.max(0, Math.min(99, Math.floor(+q.jours || 0))); q.dernier = isFinite(q.dernier) ? Math.floor(q.dernier) : -1; }
  }
  d.eau = isFinite(d.eau) ? Math.max(0, Math.min(EAU_MAX, Math.floor(d.eau))) : 0;
  if (!Array.isArray(d.arbres)) d.arbres = [];
  d.arbres = d.arbres.filter(a => a && PAR_ID[a.e] && isFinite(a.x) && isFinite(a.z) && Math.abs(a.x) < 1000 && Math.abs(a.z) < 1000).slice(0, 60);
  d.arbres.forEach(a => { a.t = isFinite(a.t) ? a.t : 0; if (typeof a.zn !== "string") a.zn = ""; });
  return d;
}
function pe_stade(q) { return !q ? -1 : q.jours >= JOURS_PRET ? 3 : q.jours >= 2 ? 2 : q.jours >= 1 ? 1 : 0; }
function pe_nbGraines(d) { return Object.keys(d.graines).reduce((n, k) => n + d.graines[k], 0); }
function pe_nbReplantees(d) { return Object.keys(d.replantes).filter(k => d.replantes[k] > 0).length; }
function pepiniereNb(p) { try { const r = p && p.pepiniere && p.pepiniere.replantes; return r && typeof r === "object" ? ESSENCES.filter(e => r[e.id] > 0).length : 0; } catch (e) { return 0; } }
function pepiniereComplete(p) { return pepiniereNb(p) >= NB_PEPINIERE; }

// ---------- matériaux et géométries partagés ----------
const MA = {}, GE = {};
function pe_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function pe_geo(k, f) { return GE[k] || (GE[k] = f()); }
function pe_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function pe_cyl(rh, rb, h, c, x, y, z, seg) { return pe_mesh(pe_geo("c" + rh + "," + rb + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(rh, rb, h, seg || 8)), pe_mat(c), x, y, z); }
function pe_boite(w, h, d, c, x, y, z) { return pe_mesh(pe_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), pe_mat(c), x, y, z); }
function pe_sphere(r, c, x, y, z, sx, sy, sz) { const o = pe_mesh(pe_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), pe_mat(c), x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220, CLAIR = 0xc9a064, TERRE = 0x5a3c22, POT = 0xc4693a;

// ---------- les graines posées au sol (un petit tas) ----------
function pe_graineMesh(id) {
  const g = new THREE.Group();
  if (id === "chene") { g.add(pe_sphere(0.06, 0x9a6a2a, 0, 0.05, 0, 1, 1.5, 1)); g.add(pe_sphere(0.05, 0x6a4a1a, 0, 0.1, 0, 1.1, 0.6, 1.1)); }
  else if (id === "hetre") { const c = pe_mesh(pe_geo("faine", () => new THREE.ConeGeometry(0.06, 0.14, 3)), pe_mat(0x7a4a24), 0, 0.07, 0); g.add(c); }
  else if (id === "noisetier") { g.add(pe_sphere(0.07, 0xc08040, 0, 0.06, 0, 1, 1, 1)); g.add(pe_sphere(0.06, 0x5a9a3a, 0, 0.1, 0, 1.1, 0.5, 1.1)); }
  else if (id === "chataignier") { g.add(pe_sphere(0.08, 0x6a3a1a, 0, 0.05, 0, 1.15, 0.7, 1)); }
  else { g.add(pe_boite(0.12, 0.01, 0.04, 0xc8b070, 0, 0.03, 0)); g.add(pe_sphere(0.03, 0x8a6a30, -0.05, 0.04, 0)); }
  return g;
}
function pe_tas(id) {
  const g = new THREE.Group();
  g.add(pe_mesh(pe_geo("tasrond", () => new THREE.CylinderGeometry(0.75, 0.75, 0.02, 12)), pe_mat(0xcdb678, { transparent: true, opacity: 0.8 }), 0, 0.02, 0));
  [[0, 0, 0], [0.3, 0.15, 1.1], [-0.25, 0.25, 2.2], [0.1, -0.3, 3.3], [-0.3, -0.2, 4.4]].forEach(a => { const s = pe_graineMesh(id); s.position.set(a[0], 0.02, a[1]); s.rotation.y = a[2]; s.scale.setScalar(2.6); g.add(s); });
  return g;
}

// ---------- la table, les pots, le tonneau ----------

// Codeur 118 : les étiquettes sont transparentes quand la caméra en est tout près (elles cachaient les plantes et les pots).
const PE_ETIQ = [], PE_V = new THREE.Vector3();
function pe_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of PE_ETIQ) {
    if (!s.parent) continue;
    s.getWorldPosition(PE_V);
    const d = camera.position.distanceTo(PE_V);
    s.material.opacity = d < 3.5 ? 0.25 : d < 6.5 ? 0.25 + 0.75 * (d - 3.5) / 3 : 1;
    s.visible = d < 55;   // Codeur 132 : une étiquette à plus de 55 m est illisible, un dessin de moins
  }
}

function pe_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(225,245,210,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#3a7a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.6, 0.52, 1);
  PE_ETIQ.push(spr);
  return spr;
}
const PE = { scene: null, monde: null, groupe: null, pots: [], tas: [], arbres: [], pret: false, laPartie: null, dernier: 0, surTable: false, proche: null };
function pe_posPot(i) { return { x: -0.9 + (i % 3) * 0.9, z: i < 3 ? -0.3 : 0.3 }; }
function pe_construirePlante(q, e) {
  const g = new THREE.Group(), s = pe_stade(q);
  if (s < 0) return g;
  const col = parseInt(e.coul.slice(1), 16);
  if (s === 0) { g.add(pe_sphere(0.05, e.fcoul ? parseInt(e.fcoul.slice(1), 16) : 0x8a5a2a, 0, 0.0, 0, 1, 0.6, 1)); return g; }
  if (s === 1) { g.add(pe_cyl(0.012, 0.016, 0.12, 0xe8e4c0, 0, 0.06, 0, 5)); g.add(pe_sphere(0.025, 0xe8e4c0, 0, 0.13, 0, 1, 1, 1)); return g; }
  if (s === 2) {
    g.add(pe_cyl(0.012, 0.016, 0.22, 0x6aaa3a, 0, 0.11, 0, 5));
    for (const k of [-1, 1]) { const f = pe_sphere(0.06, col, k * 0.07, 0.22, 0, 1.4, 0.3, 0.8); f.rotation.z = -k * 0.4; g.add(f); }
    return g;
  }
  g.add(pe_cyl(0.015, 0.02, 0.4, 0x7a5a3a, 0, 0.2, 0, 5));
  for (let k = 0; k < 6; k++) { const a = k * 1.05, f = pe_sphere(0.075, col, Math.cos(a) * 0.1, 0.22 + (k % 3) * 0.08, Math.sin(a) * 0.1, 1.4, 0.3, 0.9); f.rotation.y = -a; f.rotation.z = 0.3; g.add(f); }
  g.add(pe_sphere(0.07, col, 0, 0.44, 0, 1.3, 0.4, 0.9));
  return g;
}
function pe_dessinerPots() {
  const d = pe_donnees();
  PE.pots.forEach((P, i) => {
    if (P.plante) { P.groupe.remove(P.plante); P.plante = null; }
    const q = d ? d.pots[i] : null;
    P.terre.material = pe_mat(q && q.dernier === pe_jour() ? 0x3a2414 : TERRE);
    if (q) { P.plante = pe_construirePlante(q, PAR_ID[q.e]); try { if (typeof fusionnerPetits === "function" && !window.sansFusionPlantes) fusionnerPetits(P.plante); } catch (e) { /* tant pis */ } P.plante.position.y = 0.3; P.groupe.add(P.plante); }
  });
}
function pe_construireTable(scene) {
  const g = new THREE.Group();
  const cy = pe_sol(TABLE.x, TABLE.z);
  g.position.set(TABLE.x, cy, TABLE.z); g.rotation.y = Math.atan2(0 - TABLE.x, 0 - TABLE.z);   // le devant regarde la maison
  g.add(pe_boite(2.9, 0.08, 1.3, CLAIR, 0, 0.8, 0));
  for (const sx of [-1.3, 1.3]) for (const sz of [-0.5, 0.5]) g.add(pe_boite(0.1, 0.8, 0.1, BOIS2, sx, 0.4, sz));
  g.add(pe_boite(2.9, 0.04, 0.05, BOIS2, 0, 0.3, 0.55));
  const et = pe_etiquette("Ma pépinière"); et.position.set(0, 2.0, 0); g.add(et);
  g.add(pe_cyl(0.04, 0.05, 1.4, BOIS2, -1.45, 0.7 + 0.5, -0.55)); g.add(pe_cyl(0.04, 0.05, 1.4, BOIS2, 1.45, 0.7 + 0.5, -0.55));
  g.add(pe_boite(3.0, 0.05, 0.05, BOIS2, 0, 1.75, -0.55));
  const fus = (o) => { try { if (typeof fusionnerPetits === "function") fusionnerPetits(o); } catch (e) { /* tant pis */ } };   // refuge.js : pièces fixes en 1 maillage
  // Codeur 132 : les corps des 6 pots et l'arrosoir (fixes) rejoignent la table dans le même maillage fusionné
  for (let i = 0; i < NB_POTS; i++) {
    const pp = pe_posPot(i);
    g.add(pe_mesh(pe_geo("pot", () => new THREE.CylinderGeometry(0.26, 0.19, 0.3, 10)), pe_mat(POT), pp.x, 0.84 + 0.15, pp.z));
    g.add(pe_cyl(0.28, 0.28, 0.04, 0xa8532a, pp.x, 0.84 + 0.3, pp.z, 10));
  }
  g.add(pe_cyl(0.13, 0.15, 0.24, 0x4a7aa8, 1.25, 0.84 + 0.12, 0.45, 10));
  const bec = pe_cyl(0.025, 0.035, 0.3, 0x4a7aa8, 1.25 + 0.22, 0.84 + 0.2, 0.45, 6); bec.rotation.z = -0.9; g.add(bec);
  const anse = pe_mesh(pe_geo("anse", () => new THREE.TorusGeometry(0.1, 0.014, 5, 10, Math.PI)), pe_mat(0x3a5a80), 1.25 - 0.12, 0.84 + 0.24, 0.45); anse.rotation.z = Math.PI / 2 + 0.2; g.add(anse);
  fus(g);
  // les 6 pots (la terre et la plante changent : groupes séparés)
  for (let i = 0; i < NB_POTS; i++) {
    const pp = pe_posPot(i), pg = new THREE.Group(); pg.position.set(pp.x, 0.84, pp.z);
    const terre = pe_mesh(pe_geo("terrepot", () => new THREE.CylinderGeometry(0.23, 0.23, 0.02, 10)), pe_mat(TERRE), 0, 0.3, 0);
    pg.add(terre); g.add(pg);
    PE.pots.push({ groupe: pg, terre, plante: null });
  }
  // l'arrosoir posé au bout de la table : fusionné avec la table (plus haut)
  PE.groupe.add(g);
  // le tonneau d'eau de pluie
  const t = new THREE.Group(); t.position.set(TONNEAU.x, pe_sol(TONNEAU.x, TONNEAU.z), TONNEAU.z);
  t.add(pe_cyl(0.42, 0.36, 0.9, BOIS, 0, 0.45, 0, 12));
  for (const y of [0.15, 0.7]) t.add(pe_cyl(0.43, 0.43, 0.04, 0x4a4a48, 0, y, 0, 12));
  t.add(pe_cyl(0.37, 0.37, 0.02, 0x3f86b8, 0, 0.9, 0, 12));
  fus(t);
  const et2 = pe_etiquette("Eau de pluie"); et2.scale.set(2, 0.4, 1); et2.position.set(0, 1.5, 0); t.add(et2);
  PE.groupe.add(t);
  PE.table = { x: TABLE.x, z: TABLE.z };
  const obst = [{ x: TABLE.x, z: TABLE.z, r: 1.3 }, { x: TONNEAU.x, z: TONNEAU.z, r: 0.5 }];
  pe_sauf(() => PE.monde.ajouterObstacles(obst));
}

// ---------- où poser les graines et les arbres-parents ----------
function pe_zone(nom) { return (PE.monde.zones || []).find(z => z.nom === nom) || null; }
function pe_dansVillage(x, z, m) { for (const v of PE.monde.villages || []) if (Math.hypot(x - v.x, z - v.z) < v.rayon + m) return true; return false; }
function pe_libre(x, z, r, nomZone) {
  const m = PE.monde;
  if (Math.abs(x) > m.taille - 6 || Math.abs(z) > m.taille - 6) return false;
  if (nomZone && m.zoneA(x, z) !== nomZone) return false;
  try {
    if (m.dansLEau(x, z)) return false;
    for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (m.dansLEau(x + dx, z + dz)) return false;
  } catch (e) { /* garde */ }
  if (pe_dansVillage(x, z, r)) return false;
  if (Math.hypot(x - TABLE.x, z - TABLE.z) < 4) return false;
  if (Math.hypot(x - m.depart.x, z - m.depart.z) < 4 + r) return false;
  for (const o of m.obstacles || []) { const rr = o.r + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  return true;
}
// cherche une place libre : anneau autour de (cx, cz), de r0 à r1
function pe_chercher(cx, cz, r0, r1, r, nomZone, graine) {
  for (let k = 0; k < 500; k++) {
    const a = pe_hash(graine + k, 1.7) * 6.2832, d = r0 + (r1 - r0) * Math.sqrt(pe_hash(graine + k, 9.1));
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (pe_libre(x, z, r, nomZone)) return { x, z };
  }
  return null;
}
function pe_placerTas() {
  const maison = { x: 0, z: -6 }, gros = (pe_sauf(() => arbresFruitiers()) || []);
  const proches = (nom) => gros.filter(a => a.nom === nom && (PE.monde.zoneA(a.x, a.z) === "pré" || PE.monde.zoneA(a.x, a.z) === "forêt"))
    .sort((a, b) => Math.hypot(a.x - maison.x, a.z - maison.z) - Math.hypot(b.x - maison.x, b.z - maison.z));
  const liste = [];
  const sous = (id, arbre, idx) => {
    const a = pe_hash(idx, arbre.x) * 6.28, d = arbre.r + 1.0;
    const x = arbre.x + Math.cos(a) * d, z = arbre.z + Math.sin(a) * d;
    liste.push({ id, cle: id + idx, x, z });
  };
  // chênes et hêtres : sous de vrais arbres du décor (les 3 les plus proches de la maison, dans le pré ou la forêt)
  proches("chene").slice(0, 3).forEach((a, i) => sous("chene", a, i));
  proches("hetre").slice(0, 3).forEach((a, i) => sous("hetre", a, i));
  // noisetier, châtaignier, érable : un petit arbre-parent posé à un endroit libre (mêmes modèles du décor)
  const parents = [["noisetier", "pré", 0, -6, 46, 62], ["noisetier", "forêt", -171, 27, 12, 40], ["chataignier", "forêt", -171, 27, 14, 45], ["chataignier", "pré", 0, -6, 48, 66],
    ["erable", "pré", 0, -6, 44, 60], ["erable", "pré", 0, -6, 50, 68]];
  parents.forEach((p, i) => {
    const pos = pe_chercher(p[2], p[3], p[4], p[5], 2.0, p[1], 100 + i * 17);
    if (!pos) return;
    liste.push({ id: p[0], cle: p[0] + "p" + i, x: pos.x + 1.1, z: pos.z + 0.6, parent: { x: pos.x, z: pos.z } });
  });
  liste.forEach(L => {
    L.y = pe_sol(L.x, L.z);
    const g = pe_tas(L.id); g.position.set(L.x, L.y, L.z); g.visible = false; PE.groupe.add(g);
    L.groupe = g; PE.tas.push(L);
    if (L.parent) {
      const E = PAR_ID[L.id], mod = pe_sauf(() => decorModeleArbre(E.modele));
      if (mod) {
        const m = pe_instance(mod, E, L.parent.x, L.parent.z, E.echelle * (0.95 + pe_hash(L.x, L.z) * 0.15));
        L.arbre = m; m.visible = false;
        pe_sauf(() => PE.monde.ajouterObstacles([{ x: L.parent.x, z: L.parent.z, r: 0.5 }]));
      }
    }
  });
}
const pe_M = new THREE.Matrix4(), pe_Q = new THREE.Quaternion(), pe_P = new THREE.Vector3(), pe_S = new THREE.Vector3(), pe_C = new THREE.Color(), pe_Eu = new THREE.Euler();
function pe_instance(mod, E, x, z, s) {
  const im = new THREE.InstancedMesh(mod.g, mod.mat, 1);
  pe_Eu.set(0, pe_hash(x, z) * 6.283, 0); pe_Q.setFromEuler(pe_Eu); pe_P.set(x, pe_sol(x, z), z); pe_S.setScalar(s);
  pe_M.compose(pe_P, pe_Q, pe_S); im.setMatrixAt(0, pe_M);
  im.setColorAt(0, pe_C.setHex(E.teinte)); im.frustumCulled = false; im.userData = { x, z, ry: pe_Eu.y };
  PE.groupe.add(im);
  return im;
}

// ---------- les arbres replantés ----------
function pe_echelleArbre(a) { const age = Math.max(0, pe_secondes() - a.t); return 0.22 + 0.78 * Math.min(1, age / CROISSANCE); }
function pe_poserArbre(a) {
  const E = PAR_ID[a.e], mod = pe_sauf(() => decorModeleArbre(E.modele));
  if (!mod) return null;
  const im = pe_instance(mod, E, a.x, a.z, E.echelle * pe_echelleArbre(a));
  const A = { a, im, s: pe_echelleArbre(a) };
  im.userData.obstacle = true;
  pe_sauf(() => { const L = PE.monde.obstacles, n = L.length; PE.monde.ajouterObstacles([{ x: a.x, z: a.z, r: 0.45 }]); A.obs = L[n]; });   // référence gardée pour pouvoir le retirer
  if (typeof reconstruireGrille === "function") pe_sauf(() => reconstruireGrille());
  PE.arbres.push(A);
  return A;
}
function pe_reconstruire() {
  PE.arbres.forEach(A => {
    PE.groupe.remove(A.im); A.im.dispose();
    if (A.obs && PE.monde) pe_sauf(() => { const L = PE.monde.obstacles, k = L.indexOf(A.obs); if (k >= 0) L.splice(k, 1); });   // plus d'obstacle fantôme
  });
  PE.arbres = [];
  if (typeof reconstruireGrille === "function") pe_sauf(() => reconstruireGrille());
  PE.laPartie = pe_partie(); PE.cap = pe_plafondArbres();   // le plafond suit la qualité (refait si elle change en jeu)
  const d = pe_donnees(); if (!d) return;
  d.arbres.slice(0, pe_plafondArbres()).forEach(a => pe_poserArbre(a));
  pe_dessinerPots();
}
function pe_majArbres(p) {
  const base = (A) => PAR_ID[A.a.e].echelle * pe_echelleArbre(A.a);
  PE.arbres.forEach(A => {
    const s = base(A), vis = Math.hypot(p.x - A.a.x, p.z - A.a.z) < 150;
    if (A.im.visible !== vis) A.im.visible = vis;
    if (vis && Math.abs(s - A.s) > 0.004) {
      A.s = s; pe_P.set(A.a.x, pe_sol(A.a.x, A.a.z), A.a.z); pe_Eu.set(0, A.im.userData.ry, 0); pe_Q.setFromEuler(pe_Eu); pe_S.setScalar(s);
      pe_M.compose(pe_P, pe_Q, pe_S); A.im.setMatrixAt(0, pe_M); A.im.instanceMatrix.needsUpdate = true;
    }
  });
}
function pe_majTas(p) {
  const d = pe_donnees(), saison = pe_saison(), jour = pe_jour();
  PE.tas.forEach(L => {
    const E = PAR_ID[L.id], dist = Math.hypot(p.x - L.x, p.z - L.z);
    const ouvert = !!d && E.saisons.indexOf(saison) >= 0 && !(d.pris[L.cle] >= jour && d.pris[L.cle] != null);
    const vis = ouvert && dist < 110;
    if (L.groupe.visible !== vis) L.groupe.visible = vis;
    if (L.arbre) { const v = dist < 130; if (L.arbre.visible !== v) L.arbre.visible = v; }
    L.ouvert = ouvert;
  });
}

function construirePepiniere(scene, monde) {
  if (PE.pret) return;
  PE.scene = scene; PE.monde = monde;
  PE.groupe = new THREE.Group(); scene.add(PE.groupe);
  pe_construireTable(scene);
  pe_placerTas();
  PE.pret = true;
  pe_reconstruire();
}
function majPepiniere(dt, t, p) {
  if (!PE.pret || !p) return;
  const n = performance.now();
  if (n - PE.dernier < 500) return;
  PE.dernier = n;
  if (PE.laPartie !== pe_partie() || PE.cap !== pe_plafondArbres()) pe_reconstruire();
  if (!pe_partie()) return;
  pe_fonduEtiquettes();
  pe_majTas(p); pe_majArbres(p);
  // les pots changent de couleur à minuit (la terre sèche) : on les redessine quand le jour change
  const d = pe_donnees(), j = pe_jour(), sig = j + ":" + d.pots.map(q => q ? q.e + q.jours : "-").join("|");
  if (sig !== PE.sig) { PE.sig = sig; pe_dessinerPots(); }
}

// ---------- les dessins (feuilles, fruits, étapes) ----------
function pe_svg(contenu, taille) { return "<svg viewBox='0 0 80 80' width='" + (taille || 72) + "' height='" + (taille || 72) + "' role='img' aria-hidden='true' style='flex:none'>" + contenu + "</svg>"; }
function pe_feuilleSvg(id, coul) {
  const v = "stroke='#2f4a1a' stroke-width='1.6' stroke-linejoin='round'", f = "fill='" + coul + "'", nerv = "stroke='#2f4a1a' stroke-width='1.2' fill='none' stroke-linecap='round'";
  let s;
  if (id === "chene") s = "<path " + f + " " + v + " d='M40 74 L40 62 C30 62 26 55 32 51 C21 49 21 38 31 37 C25 31 29 21 37 25 C37 16 46 12 47 23 C55 19 59 29 52 35 C62 37 60 48 50 50 C56 55 52 62 42 62 Z'/><path " + nerv + " d='M40 74 L40 24 M40 56 L30 48 M40 56 L50 48 M40 42 L31 38 M40 42 L49 38'/>";
  else if (id === "hetre") s = "<path " + f + " " + v + " d='M40 74 C19 62 19 30 40 8 C61 30 61 62 40 74 Z'/><path " + nerv + " d='M40 74 L40 14 M40 62 L28 52 M40 62 L52 52 M40 46 L28 36 M40 46 L52 36 M40 30 L33 24 M40 30 L47 24'/>";
  else if (id === "noisetier") s = "<path " + f + " " + v + " d='M40 74 C16 64 10 40 25 27 L22 20 L30 22 L33 14 L40 8 L47 14 L50 22 L58 20 L55 27 C70 40 64 64 40 74 Z'/><path " + nerv + " d='M40 74 L40 14 M40 60 L26 48 M40 60 L54 48 M40 44 L28 34 M40 44 L52 34'/>";
  else if (id === "chataignier") s = "<path " + f + " " + v + " d='M40 76 L38 66 L30 66 L34 58 L24 55 L32 48 L22 42 L32 37 L25 28 L35 28 L33 18 L40 8 L47 18 L45 28 L55 28 L48 37 L58 42 L48 48 L56 55 L46 58 L50 66 L42 66 Z'/><path " + nerv + " d='M40 76 L40 12 M40 62 L30 55 M40 62 L50 55 M40 46 L28 42 M40 46 L52 42 M40 32 L34 28 M40 32 L46 28'/>";
  else s = "<path " + f + " " + v + " d='M40 74 L40 60 L21 64 L27 50 L11 43 L27 37 L21 21 L36 29 L40 8 L44 29 L59 21 L53 37 L69 43 L53 50 L59 64 L40 60 Z'/><path " + nerv + " d='M40 74 L40 14 M40 58 L22 56 M40 58 L58 56 M40 44 L16 43 M40 44 L64 43 M40 32 L26 26 M40 32 L54 26'/>";
  return pe_svg(s);
}
function pe_fruitSvg(id, taille) {
  const v = "stroke='#3a2a14' stroke-width='1.6' stroke-linejoin='round'";
  let s;
  if (id === "chene") s = "<path fill='#a2702a' " + v + " d='M40 70 C28 62 26 46 30 38 L50 38 C54 46 52 62 40 70 Z'/><path fill='#6a4a1a' " + v + " d='M27 40 C27 24 53 24 53 40 Z'/><path stroke='#3a2a14' stroke-width='1' fill='none' d='M31 36 L36 28 M38 36 L43 27 M46 36 L50 30'/><path stroke='#3a2a14' stroke-width='2' d='M40 25 L40 16'/>";
  else if (id === "hetre") s = "<path fill='#a89048' " + v + " d='M12 58 C10 36 30 20 40 22 C50 20 70 36 68 58 Z'/><path stroke='#5a4a20' stroke-width='2' d='M18 42 L12 38 M26 32 L22 24 M40 28 L40 18 M54 32 L58 24 M62 42 L68 38'/><path fill='#8a5a2a' " + v + " d='M30 64 L38 40 L46 64 Z'/><path fill='#9a6a30' " + v + " d='M44 66 L52 44 L60 66 Z'/>";
  else if (id === "noisetier") s = "<circle cx='40' cy='48' r='17' fill='#c08040' " + v + "/><path fill='#6aa044' " + v + " d='M20 40 L24 30 L30 36 L34 26 L40 34 L46 26 L50 36 L56 30 L60 40 C54 46 26 46 20 40 Z'/><path stroke='#e0b070' stroke-width='3' stroke-linecap='round' fill='none' d='M30 52 C32 58 38 62 44 62'/>";
  else if (id === "chataignier") s = "<circle cx='34' cy='40' r='20' fill='#7a9a3a' " + v + "/><path stroke='#5a6a20' stroke-width='2.4' stroke-linecap='round' d='M34 14 L34 8 M52 22 L58 16 M60 40 L68 40 M52 58 L58 64 M34 66 L34 72 M16 58 L10 64 M8 40 L14 40 M16 22 L10 16'/><ellipse cx='56' cy='56' rx='12' ry='9' fill='#6a3a1a' " + v + "/><path fill='#c8a070' d='M52 54 C54 51 58 51 60 54 Z'/>";
  else s = "<path fill='#d8c078' " + v + " d='M40 44 C28 30 14 18 8 22 C6 34 20 50 40 46 Z'/><path fill='#d8c078' " + v + " d='M40 44 C52 58 66 70 72 66 C74 54 60 38 40 42 Z'/><circle cx='40' cy='44' r='7' fill='#8a6a30' " + v + "/><path stroke='#8a6a30' stroke-width='1.2' fill='none' d='M14 24 C22 32 30 40 38 44 M66 64 C58 56 50 48 42 44'/>";
  return pe_svg(s, taille);
}
function pe_stadeSvg(n, coul, taille) {
  let s = "<path d='M6 62 L74 62 L74 74 L6 74 Z' fill='#7a5230'/><path d='M6 62 L74 62' stroke='#5a3c22' stroke-width='3'/>";
  if (n < 0) { /* pot vide : seulement la terre */ }
  else if (n === 0) s += "<ellipse cx='40' cy='66' rx='9' ry='5' fill='#9a6a2a' stroke='#3a2a14' stroke-width='1.4'/>";
  else if (n === 1) s += "<path d='M40 62 C40 54 42 50 46 46' stroke='#e8e4c0' stroke-width='4' fill='none' stroke-linecap='round'/><ellipse cx='47' cy='44' rx='5' ry='4' fill='#e8e4c0' stroke='#6a6a3a' stroke-width='1'/>";
  else if (n === 2) s += "<path d='M40 62 L40 34' stroke='#5a9a3a' stroke-width='3.5' stroke-linecap='round'/><ellipse cx='30' cy='34' rx='11' ry='5' fill='" + coul + "' stroke='#2f4a1a' stroke-width='1.2' transform='rotate(-25 30 34)'/><ellipse cx='50' cy='34' rx='11' ry='5' fill='" + coul + "' stroke='#2f4a1a' stroke-width='1.2' transform='rotate(25 50 34)'/>";
  else s += "<path d='M40 62 L40 20' stroke='#7a5a3a' stroke-width='3.5' stroke-linecap='round'/>" + [[28, 30, -30], [52, 30, 30], [28, 44, -20], [52, 44, 20], [36, 18, -60], [46, 16, 50]].map(l => "<ellipse cx='" + l[0] + "' cy='" + l[1] + "' rx='10' ry='4.6' fill='" + coul + "' stroke='#2f4a1a' stroke-width='1.2' transform='rotate(" + l[2] + " " + l[0] + " " + l[1] + ")'/>").join("");
  return pe_svg(s, taille || 56);
}

// ---------- les fenêtres ----------
let fond = null, etatAvant = null, cleTouche = null;
function pe_css() {
  if (document.getElementById("pe_css")) return;
  const s = document.createElement("style"); s.id = "pe_css";
  s.textContent =
    "#pe_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,20,10,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#pe_boite{background:#f6f3e0;color:#2f2a14;border-radius:16px;border:6px solid #6a8a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#pe_boite h2{margin:0 0 8px;text-align:center}#pe_boite h3{margin:14px 0 6px}.pe_p{margin:6px 0;line-height:1.4}" +
    ".pe_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #b8c48a;padding:8px 0}.pe_l>div{flex:1;min-width:0}" +
    ".pe_s{font-size:.85em;opacity:.8;margin-top:2px}.pe_ok{color:#2a6a1a;font-weight:700}.pe_no{opacity:.65}" +
    ".pe_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".pe_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".pe_b.pe_v{background:#4a8a3a;color:#fff}.pe_b.pe_g{background:#6d7a6b;color:#fff}.pe_b.pe_e{background:#3a7ab0;color:#fff}.pe_b[disabled]{opacity:.45;cursor:default}.pe_b:focus{outline:3px solid #2f5a8a}" +
    ".pe_bar{height:12px;background:#d8dcc0;border-radius:8px;overflow:hidden;margin:4px 0 2px}.pe_bar>i{display:block;height:100%;background:#5a9a3a}.pe_bar.pe_eau>i{background:#4a8ac0}" +
    ".pe_act{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}" +
    "@media (max-width:560px){#pe_boite{padding:12px}.pe_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function pe_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null;
  pe_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function pe_fenetre(titre, html, boutons, texteVoix, apres) {
  pe_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  pe_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "pe_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "pe_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "pe_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "pe_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "pe_b pe_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "pepiniere" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "pe_b pe_g"; fer.id = "pe_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", pe_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pe_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- ramasser, planter, arroser ----------
function pe_gagnerFiche(d, id, graine) {
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  if (nouveau && graine) pe_sauf(() => ajouterAuJournal("Tu as ramassé ta première " + PAR_ID[id].graine + " : " + PAR_ID[id].nom.toLowerCase() + ", fiche dans le carnet (Pépinière)."));
  return nouveau;
}
function pe_ramasser(L) {
  const d = pe_donnees(), E = PAR_ID[L.id]; if (!d) return;
  if (E.saisons.indexOf(pe_saison()) < 0) { pe_msg("Il n'y a plus de " + E.pluriel + " à cette saison."); return; }
  if (d.pris[L.cle] != null && d.pris[L.cle] >= pe_jour()) { pe_msg("Tu en as déjà pris ici aujourd'hui."); return; }
  if ((d.graines[L.id] || 0) >= 8) { pe_msg("Tu as déjà assez de " + E.pluriel + " : plante-les d'abord."); return; }
  d.graines[L.id] = (d.graines[L.id] || 0) + 1; d.pris[L.cle] = pe_jour();
  const nouveau = pe_gagnerFiche(d, L.id, true);
  pe_sauf(() => sonEffet("soin"));
  pe_msg("Tu ramasses " + E.art + ". Les autres sont pour l'écureuil et le geai." + (nouveau ? " Nouvelle fiche dans le carnet !" : ""), 4500);
  pe_majTas(pe_sauf(() => joueur.position) || { x: 0, z: 0 });
  pe_sauf(() => sauver());
}
function pe_remplir() {
  const d = pe_donnees(); if (!d) return;
  if (d.eau >= EAU_MAX) { pe_msg("L'arrosoir est déjà plein."); return; }
  d.eau = EAU_MAX; pe_sauf(() => sonEffet("menu")); pe_msg("Tu remplis l'arrosoir avec l'eau de pluie du tonneau.", 3000); pe_sauf(() => sauver());
}
function pe_planter(i, id) {
  const d = pe_donnees(), E = PAR_ID[id]; if (!d || d.pots[i] || !(d.graines[id] > 0)) return;
  d.graines[id]--; if (!d.graines[id]) delete d.graines[id];
  d.pots[i] = { e: id, jours: 0, dernier: -1 };
  pe_sauf(() => sonEffet("menu"));
  pe_dessinerPots(); pe_sauf(() => sauver());
  const m = id === "gland";   // « gland » est masculin, les autres graines sont féminines
  pe_msg("Tu enterres " + E.art + " dans le pot " + (i + 1) + ". Arrose-" + (m ? "le" : "la") + " !", 3500);
  pe_ouvrir("Pot " + (i + 1) + " : " + E.art + (m ? " est planté" : " est plantée") + ". Pense à l'arroser.");
}
function pe_terreau(i) {   // compost.js : une poignée de terreau, une seule fois par semis (1 jour de croissance en plus)
  const d = pe_donnees(); const q = d && d.pots[i]; if (!q || q.terreau || pe_stade(q) >= 3) return;
  if (!pe_sauf(() => compostUtiliserTerreau())) { pe_ouvrir("Tu n'as pas de terreau. Fais-en au compost, près du potager."); return; }
  q.terreau = 1; q.jours = Math.min(JOURS_PRET, q.jours + 1);
  pe_sauf(() => sonEffet("soin")); pe_dessinerPots(); pe_sauf(() => sauver());
  pe_ouvrir("Pot " + (i + 1) + " : tu ajoutes une poignée de terreau, la plante est mieux nourrie et pousse un peu plus vite.");
}
function pe_arroser(i) {
  const d = pe_donnees(); const q = d && d.pots[i]; if (!q) return;
  const E = PAR_ID[q.e], avant = pe_stade(q);
  let info;
  if (pe_stade(q) === 3) info = "Ce plant est prêt : il n'a plus besoin d'eau, tu peux le replanter.";
  else if (pe_saison() === "hiver") info = "En hiver, la plante dort : elle a très peu besoin d'eau. Elle repartira au printemps.";
  else if (q.dernier >= pe_jour()) info = "Ce pot est déjà arrosé aujourd'hui. Reviens demain : la plante pousse tout doucement.";
  else if (d.eau <= 0) info = "L'arrosoir est vide. Va le remplir au tonneau d'eau de pluie.";
  else {
    d.eau--; q.dernier = pe_jour(); q.jours++;
    const ap = pe_stade(q);
    pe_sauf(() => sonEffet("soin"));
    info = ap > avant ? (ap === 1 ? "Ça germe ! Une petite racine pointe sous la terre." : ap === 2 ? "Une pousse sort de terre, avec ses deux premières feuilles." : "Bravo, c'est un jeune plant solide, prêt à être replanté dehors !")
      : "Tu arroses doucement. " + (E.graine === "gland" ? "Le " : "La ") + E.graine.replace("graine d'érable", "graine") + " continue de grandir.";
    if (ap === 3) pe_sauf(() => ajouterAuJournal("Un plant de " + E.nom.toLowerCase() + " est prêt à être replanté."));
    pe_dessinerPots(); pe_sauf(() => sauver());
  }
  pe_ouvrir("Pot " + (i + 1) + " : " + info);
}

// ---------- replanter ----------
function pe_direction(p, x, z) {
  const noms = ["au nord", "au nord-est", "à l'est", "au sud-est", "au sud", "au sud-ouest", "à l'ouest", "au nord-ouest"];
  const a = Math.atan2(x - p.x, -(z - p.z)), i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  return noms[i];
}
function pe_nbDansZone(d, nom) { return d.arbres.filter(a => a.zn === nom).length; }
function pe_fenetreReplanter(i) {
  const d = pe_donnees(), q = d && d.pots[i]; if (!d || !q || pe_stade(q) < 3) return;
  const E = PAR_ID[q.e], plein = d.arbres.length >= pe_plafondArbres();
  let h = "<p class='pe_p'>Ton jeune plant de <b>" + esc(E.nom.toLowerCase()) + "</b> est prêt. Dans la nature, un arbre a besoin de place et de lumière. Choisis une zone qui manque d'arbres :</p>";
  const bts = [];
  E.zones.forEach(nz => {
    const n = pe_nbDansZone(d, nz), manque = n < PAR_ZONE;
    h += "<div class='pe_l'><div><b>" + esc(pe_maj1(nz)) + "</b><div class='pe_s'>" + (manque ? "<span class='pe_ok'>Il y manque des arbres</span>" : "Déjà bien fournie") + " · " + pl(n, "arbre replanté ici", "arbres replantés ici") + "</div></div>" +
      "<button type='button' class='pe_b pe_v' data-z='" + esc(nz) + "'" + (!manque || plein ? " disabled" : "") + ">Replanter ici</button></div>";
  });
  if (plein) h += "<p class='pe_p pe_no'>Tes arbres replantés sont déjà nombreux : le jeu n'en dessine pas plus pour rester fluide.</p>";
  h += "<p class='pe_p pe_s'>Tu recevras une petite récompense pour chaque arbre.</p>";
  pe_fenetre("Replanter un " + E.nom.toLowerCase(), h, [{ t: "Ma pépinière", cl: "pe_g", f: () => pe_ouvrir() }], "Replanter un " + E.nom.toLowerCase() + ". Choisis une zone qui manque d'arbres.", b => {
    b.querySelectorAll("[data-z]").forEach(bt => bt.addEventListener("click", () => pe_replanter(i, bt.dataset.z)));
  });
}
function pe_replanter(i, nomZone) {
  const d = pe_donnees(), q = d && d.pots[i], p0 = pe_sauf(() => joueur.position); if (!d || !q || pe_stade(q) < 3 || !p0) return;
  const E = PAR_ID[q.e], zn = pe_zone(nomZone);
  if (!zn || d.arbres.length >= pe_plafondArbres() || pe_nbDansZone(d, nomZone) >= PAR_ZONE) { pe_msg("Cette zone n'a plus besoin d'arbres pour l'instant."); return; }
  // près du joueur s'il est dans la zone, sinon autour du centre de la zone
  let pos = PE.monde.zoneA(p0.x, p0.z) === nomZone ? pe_chercher(p0.x, p0.z, 5, 14, 1.8, nomZone, d.arbres.length * 7 + i) : null;
  if (!pos) pos = pe_chercher(zn.centre.x, zn.centre.z, 0, zn.rayon * 0.6, 2.0, nomZone, d.arbres.length * 11 + i + 3);
  if (!pos) { pe_msg("Pas de place libre ici. Essaie une autre zone."); return; }
  const a = { e: q.e, x: +pos.x.toFixed(2), z: +pos.z.toFixed(2), zn: nomZone, t: pe_secondes() };
  d.arbres.push(a); d.pots[i] = null;
  const premiere = !(d.replantes[q.e] > 0);
  d.replantes[q.e] = (d.replantes[q.e] || 0) + 1; d.vues[q.e] = 1;
  PE.arbres.length < pe_plafondArbres() && pe_poserArbre(a);
  const p = pe_partie(), gain = premiere ? 25 : 10;
  if (p) p.pieces = (p.pieces || 0) + gain;
  pe_sauf(() => majEquipe()); pe_sauf(() => sonEffet("piece"));
  pe_sauf(() => ajouterAuJournal("Tu as replanté un " + E.nom.toLowerCase() + " dans " + (nomZone === "pré" ? "le pré" : nomZone === "forêt" ? "la forêt" : "la zone « " + nomZone + " »") + "."));
  let fin = "";
  pe_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) fin += "  Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  pe_sauf(() => { if (pepiniereComplete(p) && !d.fini) { d.fini = 1; pe_sauf(() => ajouterAuJournal("Tu as replanté les 5 sortes d'arbres de la pépinière !")); } });
  pe_dessinerPots(); pe_sauf(() => sauver());
  const dir = pe_direction(p0, a.x, a.z), dist = Math.round(Math.hypot(a.x - p0.x, a.z - p0.z));
  const h = "<p class='pe_p pe_ok'>Ton petit " + esc(E.nom.toLowerCase()) + " est planté !</p><p class='pe_p'>Tu le trouveras " + esc(dir) + ", à environ " + dist + " mètres de toi, dans " + (nomZone === "pré" ? "le pré" : nomZone === "forêt" ? "la forêt" : "la zone « " + esc(nomZone) + " »") +
    ". Il est encore tout petit et va grandir tout seul.</p><p class='pe_p'>+" + gain + " pièces." + esc(fin) + "</p><p class='pe_p pe_s'>" + esc(E.fait) + "</p>";
  pe_fenetre("Un arbre de plus !", h, [{ t: "Ma pépinière", cl: "pe_v", f: () => pe_ouvrir() }], "Ton petit " + E.nom.toLowerCase() + " est planté " + dir + ", à environ " + dist + " mètres. Il va grandir tout seul. Plus " + gain + " pièces." + fin);
}

// ---------- le panneau « Ma pépinière » ----------
function pe_choixGraine(i) {
  const d = pe_donnees(); if (!d) return;
  const dispo = ESSENCES.filter(e => d.graines[e.id] > 0);
  let h = "<p class='pe_p'>Quelle graine veux-tu planter dans le pot " + (i + 1) + " ?</p>";
  if (!dispo.length) h += "<p class='pe_p pe_no'>Tu n'as pas de graine. Cherche-en dehors, sous les arbres.</p>";
  dispo.forEach(e => { h += "<div class='pe_l'>" + pe_fruitSvg(e.id, 48) + "<div><b>" + esc(pe_maj1(e.graine)) + "</b> <span class='pe_s'>(" + d.graines[e.id] + ")</span></div><button type='button' class='pe_b pe_v' data-g='" + e.id + "'>Planter</button></div>"; });
  pe_fenetre("Planter une graine", h, [{ t: "Ma pépinière", cl: "pe_g", f: () => pe_ouvrir() }], "Quelle graine veux-tu planter dans le pot " + (i + 1) + " ?", b => {
    b.querySelectorAll("[data-g]").forEach(bt => bt.addEventListener("click", () => pe_planter(i, bt.dataset.g)));
  });
}
function pe_texteSaison() {
  const s = pe_saison();
  return s === "hiver" ? "C'est l'hiver : les plantes dorment, elles ne poussent presque pas et ont très peu besoin d'eau." : s === "printemps" ? "Au printemps, tout se réveille : c'est une bonne saison pour planter et arroser." : s === "été" ? "En été, la terre sèche vite : arrose chaque jour." : "En automne, les arbres laissent tomber leurs graines : c'est le moment d'en ramasser.";
}
function ouvrirPepiniere() { pe_ouvrir(); }
function pe_ouvrir(message) {
  const d = pe_donnees(); if (!d) return;
  const n = d.pots.filter(Boolean).length, jour = pe_jour();
  let h = "";
  if (message) h += "<p class='pe_p pe_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='pe_p'>Ici, tu fais pousser de jeunes arbres à partir de vraies graines, puis tu les replantes dehors. " + esc(pe_texteSaison()) + "</p>";
  h += "<p class='pe_p'>Arrosoir : <b>" + d.eau + " / " + EAU_MAX + "</b> (à remplir au tonneau d'eau de pluie, à côté de la table)</p><div class='pe_bar pe_eau' aria-hidden='true'><i style='width:" + Math.round(100 * d.eau / EAU_MAX) + "%'></i></div>";
  const gr = ESSENCES.filter(e => d.graines[e.id] > 0);
  h += "<p class='pe_p'>Mes graines : " + (gr.length ? gr.map(e => "<b>" + d.graines[e.id] + "</b> " + esc(d.graines[e.id] > 1 ? e.pluriel : e.graine)).join(", ") : "<span class='pe_no'>aucune pour l'instant. En automne, cherche sous les chênes, les hêtres et d'autres arbres.</span>") + "</p>";
  h += "<h3>Les 6 pots</h3>";
  d.pots.forEach((q, i) => {
    if (!q) { h += "<div class='pe_l'>" + pe_stadeSvg(-1, "#000") + "<div><b>Pot " + (i + 1) + "</b> <span class='pe_no'>vide</span><div class='pe_act'><button type='button' class='pe_b pe_v' data-a='planter' data-i='" + i + "'" + (pe_nbGraines(d) ? "" : " disabled") + ">Planter une graine</button></div></div></div>"; return; }
    const E = PAR_ID[q.e], s = pe_stade(q), pret = s === 3, arrose = q.dernier >= jour;
    h += "<div class='pe_l'>" + pe_stadeSvg(s, E.coul) + "<div><b>Pot " + (i + 1) + " : " + esc(E.nom) + "</b> · " + STADES[s] + (pret ? " <span class='pe_ok'>(prêt)</span>" : "") +
      "<div class='pe_bar' aria-hidden='true'><i style='width:" + Math.min(100, Math.round(100 * q.jours / JOURS_PRET)) + "%'></i></div><div class='pe_s'>" + (pret ? "Prêt à être replanté dehors." : (arrose ? "Arrosé aujourd'hui." : "À arroser aujourd'hui.") + " " + q.jours + " jour" + (q.jours > 1 ? "s" : "") + " d'eau sur " + JOURS_PRET + ".") + "</div>" +
      "<div class='pe_act'>" + (pret ? "<button type='button' class='pe_b pe_v' data-a='replanter' data-i='" + i + "'>Replanter dehors</button>" : "<button type='button' class='pe_b pe_e' data-a='arroser' data-i='" + i + "'>Arroser</button>") +
      (!pret && !q.terreau && pe_saison() !== "hiver" && typeof compostTerreau === "function" && compostTerreau() > 0 ? "<button type='button' class='pe_b pe_v' data-a='terreau' data-i='" + i + "'>Mettre du terreau</button>" : "") + "</div></div></div>";
  });
  h += "<p class='pe_p pe_s'>" + esc(PRUDENCE) + "</p>";
  h += "<p class='pe_p'>Arbres replantés : <b>" + d.arbres.length + "</b> · sortes d'arbres : <b>" + pe_nbReplantees(d) + " sur " + NB_PEPINIERE + "</b></p>";
  const voix = "Ma pépinière. " + (message || "") + " Arrosoir : " + d.eau + " sur " + EAU_MAX + ". " + (n ? pl(n, "pot planté", "pots plantés") + " sur " + NB_POTS + "." : "Aucun pot planté.") + " " + pe_texteSaison();
  pe_fenetre("Ma pépinière", h, [{ t: "Voir les fiches", cl: "pe_g", f: () => { pe_fermer(); pe_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "pepiniere"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix, b => {
    b.querySelectorAll("[data-a]").forEach(bt => bt.addEventListener("click", () => {
      const i = +bt.dataset.i, a = bt.dataset.a;
      if (a === "planter") pe_choixGraine(i); else if (a === "arroser") pe_arroser(i); else if (a === "terreau") pe_terreau(i); else pe_fenetreReplanter(i);
    }));
  });
}

// ---------- l'invite « Appuie sur E » ----------
function pepiniereProche(p) {
  if (!PE.pret || !p || !pe_partie()) return null;
  for (const L of PE.tas) {
    if (!L.ouvert || !L.groupe.visible) continue;
    if (Math.hypot(p.x - L.x, p.z - L.z) < 2.6) return { texte: "Appuie sur E pour ramasser : " + PAR_ID[L.id].art, faire: () => pe_ramasser(L) };
  }
  if (Math.hypot(p.x - TONNEAU.x, p.z - TONNEAU.z) < 2.6) return { texte: "Appuie sur E pour remplir l'arrosoir (eau de pluie)", faire: pe_remplir };
  if (Math.hypot(p.x - TABLE.x, p.z - TABLE.z) < 3.6) return { texte: "Appuie sur E pour ouvrir « Ma pépinière »", faire: () => pe_ouvrir() };
  return null;
}

// ---------- l'onglet « Pépinière » du carnet ----------
function pepiniereHtml() {
  const d = pe_donnees();
  let h = "<div id='pe_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌱 La petite pépinière</h3><button type='button' class='k_btn' onclick='pepiniereEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La pépinière apparaît quand une partie est lancée.</p></div>";
  h += "<p>Ramasse de vraies graines d'arbres au bon endroit et à la bonne saison, plante-les dans les pots de la table (à l'ouest de ta maison), arrose-les, puis replante les jeunes plants dehors. " + esc(PRUDENCE) + "</p>";
  h += "<p><b>" + pl(pe_nbReplantees(d), "essence replantée", "essences replantées") + " sur " + NB_PEPINIERE + "</b> · " + pl(d.arbres.length, "arbre replanté", "arbres replantés") + (pepiniereComplete(pe_partie()) ? " · 🏆 Trophée « Replanter les arbres »" : "") + "</p>";
  ESSENCES.forEach(e => {
    const vue = d.vues[e.id], rep = d.replantes[e.id] > 0;
    if (!vue) { h += "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:72px;text-align:center'>❔</span><span><b>Un arbre à découvrir</b><br>Indice : sa graine se ramasse " + esc(e.ou) + (e.saisons.length > 1 ? ", en " + esc(e.saisons.join(" ou en ")) : ", en " + esc(e.saisons[0])) + ".</span></div>"; return; }
    h += "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'><div style='display:flex;flex-direction:column;gap:4px;flex:none'>" + pe_feuilleSvg(e.id, e.coul) + pe_fruitSvg(e.id) + "</div><div><b style='font-size:1.1em'>" + esc(e.nom) + "</b>" + (rep ? " <b style='color:#2a6a1a'>✔ replanté</b>" : "") +
      "<br><b>Feuille :</b> " + esc(e.feuille) + "<br><b>Fruit :</b> " + esc(e.fruit) + "<br><b>Qui le mange :</b> " + esc(pe_liste(e.mangeurs)) + "." +
      "<br><b>Où et quand ramasser :</b> " + esc(e.ou) + ", " + (e.saisons.length > 1 ? "en " + esc(e.saisons.join(" ou en ")) : "en " + esc(e.saisons[0])) + "." +
      "<br><b>Le savais-tu ?</b> " + esc(e.fait) + "</div></div>";
  });
  h += "<p><button type='button' class='k_btn' onclick='pepiniereOuvrirDepuisCarnet()'>Ouvrir ma pépinière</button></p></div>";
  return h;
}
function pepiniereEcouter() { pe_sauf(() => { const el = document.getElementById("pe_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "pepiniere" }); }); }
function pepiniereOuvrirDepuisCarnet() {
  pe_sauf(() => fermerCarnet());
  setTimeout(() => { if (pe_enJeu()) pe_ouvrir(); }, 0);
}

// La pluie arrose les pots (au plus une fois par jour de jeu et par pot ; rien en hiver, rien si le plant est déjà prêt) et remplit le tonneau (l'arrosoir). Renvoie le nombre de pots arrosés.
function pepiniereArroserPluie() {
  const d = pe_donnees(); if (!d || !PE.pret) return 0;
  const j = pe_jour(); let n = 0;
  if (pe_saison() !== "hiver") for (const q of d.pots) {
    if (!q || !PAR_ID[q.e] || pe_stade(q) === 3 || q.dernier >= j) continue;
    q.dernier = j; q.jours++; n++;
  }
  if (d.eau < EAU_MAX) { d.eau = EAU_MAX; n += 0.001; }
  if (n >= 1) { pe_dessinerPots(); PE.sig = ""; }
  return Math.floor(n);
}

function pepiniereEssais() {
  const d = pe_donnees() || { graines: {}, pots: [], arbres: [], eau: 0, vues: {}, replantes: {} };
  return { pret: PE.pret, graines: d.graines, pots: d.pots, eau: d.eau, arbres: d.arbres, replantes: d.replantes, vues: d.vues, tas: PE.tas.map(L => ({ id: L.id, cle: L.cle, x: L.x, z: L.z, ouvert: !!L.ouvert, visible: L.groupe.visible, parent: !!L.parent })),
    dessines: PE.arbres.map(A => ({ e: A.a.e, vis: A.im.visible, s: A.s })), table: TABLE, tonneau: TONNEAU, jour: pe_jour(), fenetre: !!fond };
}

window.construirePepiniere = construirePepiniere; window.majPepiniere = majPepiniere; window.pepiniereProche = pepiniereProche; window.ouvrirPepiniere = ouvrirPepiniere;
window.pepiniereHtml = pepiniereHtml; window.pepiniereEcouter = pepiniereEcouter; window.pepiniereOuvrirDepuisCarnet = pepiniereOuvrirDepuisCarnet;
window.pepiniereNb = pepiniereNb; window.pepiniereComplete = pepiniereComplete; window.NB_PEPINIERE = NB_PEPINIERE; window.pepiniereEssais = pepiniereEssais; window.pepiniereArroserPluie = pepiniereArroserPluie;
})();
