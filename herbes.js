// herbes.js : LE COIN DES HERBES QUI SENTENT BON (A-FAIRE section 43, Codeur 202).
// Au jardin, près du potager, un petit carré de 5 herbes aromatiques vraies : menthe (en pot, car elle envahit tout), basilic (l'été, il gèle en hiver), thym, lavande et romarin
// (ils résistent mieux au froid). On les plante à la bonne saison, on les arrose avec l'arrosoir de la pépinière (eau de pluie, un arrosage par jour), on récolte quelques tiges
// (jamais plus du tiers). On frotte une feuille entre ses doigts : l'odeur est dite en mots, avec un dessin de la feuille. Règle vraie : on ne goûte jamais une plante qu'on ne connaît
// pas, et même une herbe connue se lave et se mange avec un adulte. La lavande en fleur attire les abeilles (lien avec abeilles.js). On peut sécher un petit bouquet (tête en bas).
// Défi doux : récolter les 5 herbes. Trophée, onglet « Herbes » du carnet, pièces comme les autres activités.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, lieux.js, parents.js)
//   construireHerbes(scene, monde) ; majHerbes(dt, t, joueurPos) ; herbesProche(p) -> null ou { texte, faire } ; herbesOuvrir()
//   herbesHtml() / herbesEcouter() : onglet du carnet ; herbesComplet(partie) : trophée ; herbesEssais()
// DONNÉES : partie.herbes = { v, p: { id: { j (jours d'arrosage), d (dernier jour arrosé), n (récoltes) } } (plantes en terre), vues: { id: 1 } (odeur notée), stock: { id: n },
//   total: { id: n }, seche: null | { jour, ids: [..] }, bouquets (rangés), defi (0/1), gele (basilics gelés) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
// Perf : UN seul maillage instancié (12 instances : 5 touffes, 5 fleurs, 2 abeilles), un cadre fusionné, une étiquette ; le tout caché à plus de 60 m.
"use strict";

(function () {
const JOUR = 720, PIECES_RECOLTE = 3, PIECES_ODEUR = 2, PIECES_DEFI = 10, PIECES_BOUQUET = 5, STOCK_MAX = 9, SECHAGE = 3, PORTEE = 60;
const REGLE = "On ne goûte jamais une plante qu'on ne connaît pas. Même une herbe qu'on connaît se lave et se mange avec un adulte. Sentir, oui ; croquer, non.";
const HERBES = [
  { id: "menthe", nom: "Menthe", art: "de la menthe", saisons: ["printemps", "été", "automne"], jours: 2, repousse: 1, coul: "#3fa84a", c3: 0x3fa84a,
    mots: ["fraîche", "piquante", "comme un bonbon à la menthe"], odeur: "Une odeur très fraîche et piquante, qui picote le nez, comme un bonbon à la menthe.",
    feuille: "Ses feuilles sont ovales, avec des petites dents sur le bord. Roule la tige entre tes doigts : elle est carrée !",
    pousse: "La menthe pousse énormément : ses racines courent sous la terre et font de nouvelles touffes partout. C'est pourquoi on la met souvent en pot (ou on enterre le pot) : sinon elle envahit tout le jardin. Elle repousse vite après la coupe.",
    froid: "Elle aime l'eau et la fraîcheur. En hiver, ses tiges sèchent, mais ses racines dorment sous la terre et elle repart au printemps.",
    fait: "La menthe attire les abeilles et les papillons quand elle fleurit. Son odeur vient de petites gouttes d'huile cachées dans ses feuilles." },
  { id: "basilic", nom: "Basilic", art: "du basilic", saisons: ["été"], jours: 3, repousse: 1, coul: "#4fb030", c3: 0x4fb030,
    mots: ["douce", "sucrée", "un peu poivrée"], odeur: "Une odeur douce et sucrée, avec un petit côté poivré, un peu comme de l'anis. Elle fait penser à la cuisine d'été.",
    feuille: "Ses feuilles sont larges, lisses et brillantes, un peu pointues au bout.",
    pousse: "Le basilic vient de pays chauds. On le plante en été, au soleil, et on l'arrose chaque jour sans mouiller les feuilles. On pince le bout des tiges pour qu'il fasse plus de feuilles.",
    froid: "Il ne supporte pas le froid : en dessous de 10 °C il souffre, et il gèle quand la température tombe près de 0 °C. En hiver, dehors, il meurt : c'est une plante d'une seule saison.",
    fait: "Quand le basilic fleurit, ses feuilles deviennent moins bonnes : on coupe les boutons de fleurs. Ses fleurs, elles, plaisent aux abeilles." },
  { id: "thym", nom: "Thym", art: "du thym", saisons: ["printemps", "automne"], jours: 4, repousse: 2, coul: "#7a9a60", c3: 0x6f8a52,
    mots: ["chaude", "sèche", "piquante"], odeur: "Une odeur chaude et sèche, un peu piquante, qui fait penser au soleil et aux collines du sud.",
    feuille: "Ses feuilles sont minuscules, par paires le long d'une tige fine qui devient dure comme du bois.",
    pousse: "Le thym aime le soleil, les cailloux et une terre plutôt sèche : on l'arrose peu. Il forme un petit coussin. On le taille un peu après la floraison.",
    froid: "Il résiste bien au froid : il garde ses petites feuilles en hiver et repart au printemps.",
    fait: "Sur les collines du sud, le thym pousse tout seul. Ses petites fleurs roses sont adorées des abeilles : le miel de thym existe vraiment." },
  { id: "lavande", nom: "Lavande", art: "de la lavande", saisons: ["printemps", "automne"], jours: 4, repousse: 2, coul: "#8a6ad0", c3: 0x8a9a7a,
    mots: ["douce", "fleurie", "propre et calme"], odeur: "Une odeur douce, fleurie et propre, qui calme. Elle fait penser au savon et au linge frais.",
    feuille: "Ses feuilles sont fines et gris-vert, un peu duveteuses. Ses fleurs violettes forment des épis au bout de longues tiges.",
    pousse: "La lavande aime le plein soleil, une terre sèche et pierreuse, et très peu d'eau. En été, ses épis violets s'ouvrent.",
    froid: "Elle résiste bien au froid, mais déteste les pieds mouillés : trop d'eau l'abîme. Elle garde ses feuilles grises en hiver.",
    fait: "Les abeilles, les bourdons et les papillons adorent la lavande en fleur. Un bouquet séché garde son odeur pendant des mois." },
  { id: "romarin", nom: "Romarin", art: "du romarin", saisons: ["printemps", "automne"], jours: 5, repousse: 3, coul: "#4a7a4a", c3: 0x4a6a3a,
    mots: ["forte", "résineuse", "comme un petit sapin"], odeur: "Une odeur forte et résineuse, qui rappelle un petit sapin ou une forêt chaude.",
    feuille: "Ses feuilles sont de fines aiguilles dures, vertes dessus et grises dessous, serrées le long de la tige.",
    pousse: "Le romarin pousse lentement, au soleil, dans une terre sèche. Il devient un petit buisson de bois qui peut vivre de nombreuses années.",
    froid: "Il résiste au froid et garde ses aiguilles vertes toute l'année, même en hiver, sauf par très grand gel.",
    fait: "Ses petites fleurs bleu pâle s'ouvrent tôt, quand peu d'autres fleurs sont sorties : c'est une bonne aubaine pour les premières abeilles." },
];
const PAR_ID = {}; HERBES.forEach(h => { PAR_ID[h.id] = h; });
const IDS = HERBES.map(h => h.id);
const STADES = ["Petit plant", "Il prend racine", "Jeune touffe", "Belle touffe", "À récolter"];

// ---------- petits outils ----------
function hb_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function hb_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function hb_saison() { return hb_sauf(() => saisonActuelle()) || "printemps"; }
function hb_jour() { const p = hb_partie(); return Math.floor((p && isFinite(p.secondes) ? p.secondes : 0) / JOUR); }
function hb_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function hb_sol(x, z) { try { return HB.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function hb_donner(n) { const p = hb_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; hb_sauf(() => majEquipe()); hb_sauf(() => sonEffet("piece")); } }
function hb_trophee() {
  let tro = ""; const p = hb_partie();
  hb_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function hb_nb(m) { return Object.keys(m || {}).length; }
function hb_eau() { const p = hb_partie(); const e = p && p.pepiniere && p.pepiniere.eau; return isFinite(e) ? Math.max(0, Math.min(6, Math.floor(e))) : 0; }
function hb_changerEau(n) {   // l'arrosoir est celui de la pépinière et du potager (partie.pepiniere.eau, 0 à 6)
  const p = hb_partie(); if (!p) return;
  if (!p.pepiniere || typeof p.pepiniere !== "object" || Array.isArray(p.pepiniere)) p.pepiniere = {};
  p.pepiniere.eau = Math.max(0, Math.min(6, hb_eau() + n));
}
function hb_donnees() {
  const p = hb_partie(); if (!p) return null;
  let d = p.herbes;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.herbes = {};
  d.v = 1;
  for (const k of ["p", "vues", "stock", "total"]) if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {};
  for (const k of Object.keys(d.p)) {
    const q = d.p[k];
    if (!PAR_ID[k] || !q || typeof q !== "object" || Array.isArray(q)) { delete d.p[k]; continue; }
    q.j = Math.max(0, Math.min(99, Math.floor(+q.j || 0))); q.d = isFinite(q.d) ? Math.floor(q.d) : -1; q.n = Math.max(0, Math.min(9999, Math.floor(+q.n || 0)));
  }
  for (const k of Object.keys(d.vues)) if (!PAR_ID[k] || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  for (const m of ["stock", "total"]) for (const k of Object.keys(d[m])) if (!PAR_ID[k] || !(d[m][k] > 0)) delete d[m][k]; else d[m][k] = Math.min(m === "stock" ? STOCK_MAX : 9999, Math.floor(d[m][k]));
  const s = d.seche;
  if (s && typeof s === "object" && !Array.isArray(s) && Array.isArray(s.ids)) { s.ids = s.ids.filter(k => PAR_ID[k]).slice(0, 3); s.jour = isFinite(s.jour) ? Math.floor(s.jour) : 0; if (!s.ids.length) d.seche = null; } else d.seche = null;
  d.bouquets = isFinite(d.bouquets) ? Math.max(0, Math.min(9999, Math.floor(d.bouquets))) : 0;
  d.defi = d.defi ? 1 : 0; d.gele = isFinite(d.gele) ? Math.max(0, Math.min(9999, Math.floor(d.gele))) : 0;
  return d;
}
function hb_nbRecoltees(d) { return d ? IDS.filter(k => d.total[k] > 0).length : 0; }
function hb_nbOdeurs(d) { return d ? IDS.filter(k => d.vues[k]).length : 0; }
function herbesComplet(p) { try { const d = p && p.herbes; return !!d && !!d.defi && IDS.every(k => d.total && d.total[k] > 0) && IDS.every(k => d.vues && d.vues[k]); } catch (e) { return false; } }
function hb_defiTxt(d) { return d.defi ? "Défi réussi : tu as récolté les 5 herbes !" : "Défi doux : récolter les 5 herbes (" + hb_nbRecoltees(d) + " sur 5)."; }
function hb_stade(q) {
  const c = PAR_ID[q.id]; if (q.j >= c.jours) return 4;
  const r = q.j / c.jours; return r < 0.34 ? (q.j >= 1 ? 1 : 0) : r < 0.67 ? 2 : 3;
}
function hb_pret(id, d) { const q = d.p[id]; return !!q && q.j >= PAR_ID[id].jours; }
function hb_stadeDe(id, d) { return hb_stade({ id, j: d.p[id].j }); }
function hb_enFleur(id, d) {   // la plante est grande, dans la bonne saison : lavande et basilic en été, thym au printemps et en été, romarin au printemps
  const q = d.p[id]; if (!q || q.j < PAR_ID[id].jours) return false;
  const s = hb_saison();
  return id === "lavande" ? s === "été" : id === "thym" ? s === "printemps" || s === "été" : id === "romarin" ? s === "printemps" : id === "basilic" ? s === "été" : false;
}
function hb_abeilles(d) {   // la lavande en fleur, de jour, sans pluie : quelques abeilles passent
  if (!d || !hb_enFleur("lavande", d)) return false;
  const h = hb_sauf(() => ambiance.heure), m = hb_sauf(() => ambiance.meteoA(HB.pos.x, HB.pos.z));
  return (!isFinite(h) || (h >= 8 && h < 19)) && m !== "pluie" && m !== "orage";
}

// ---------- dessins 2D (feuilles, bouquet) ----------
function hb_feuille(c, ang, L, W, fill, stroke, veines) {   // une feuille qui part de l'origine vers le haut, tournée de ang
  c.save(); c.rotate(ang);
  c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(W, -L * 0.25, W * 0.9, -L * 0.8, 0, -L); c.bezierCurveTo(-W * 0.9, -L * 0.8, -W, -L * 0.25, 0, 0); c.closePath(); c.fill(); c.stroke();
  if (veines) {
    c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -L + 2);
    for (let k = 1; k <= 4; k++) { const y = -L * k / 5.2; c.moveTo(0, y); c.lineTo(W * 0.55, y - L * 0.1); c.moveTo(0, y); c.lineTo(-W * 0.55, y - L * 0.1); }
    c.stroke();
  }
  c.restore();
}
function hb_dessin(c, id, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
  if (id === "menthe") {   // tige carrée, feuilles ovales à bord denté
    c.strokeStyle = "#5a7a3a"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -8); c.stroke();
    for (const [yy, L, a] of [[14, 22, 1.0], [14, 22, -1.0], [2, 21, 0.9], [2, 21, -0.9], [-8, 15, 0.5], [-8, 15, -0.5]]) { c.save(); c.translate(0, yy); hb_feuille(c, a, L, 10, "#4cb858", "#2a7a34", true); c.restore(); }
    c.save(); c.translate(0, -8); hb_feuille(c, 0, 14, 7, "#58c464", "#2a7a34", true); c.restore();
  } else if (id === "basilic") {   // une grande feuille lisse et brillante
    c.strokeStyle = "#5a8a2a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, 14); c.stroke();
    c.save(); c.translate(0, 14); hb_feuille(c, 0, 40, 20, "#58c035", "#2f7a1a", true); c.restore();
    c.save(); c.translate(0, 22); hb_feuille(c, 1.1, 18, 8, "#6ad045", "#2f7a1a", true); c.restore();
    c.save(); c.translate(0, 22); hb_feuille(c, -1.1, 18, 8, "#6ad045", "#2f7a1a", true); c.restore();
    c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(-6, -10, 3, 8, 0.3, 0, 6.3); c.fill();
  } else if (id === "thym") {   // tige fine qui devient du bois, minuscules feuilles par paires, fleurs roses
    c.strokeStyle = "#7a5a3a"; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 26); c.quadraticCurveTo(2, 8, 0, -22); c.stroke();
    c.strokeStyle = "#8a6a4a"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-1, 6); c.quadraticCurveTo(-8, -2, -14, -12); c.moveTo(1, 0); c.quadraticCurveTo(8, -8, 14, -16); c.stroke();
    c.fillStyle = "#7a9a60"; c.strokeStyle = "#4a6a3a"; c.lineWidth = 0.8;
    for (let k = 0; k < 9; k++) { const yy = 22 - k * 5.2, xx = k * 0.1 - 2 + (k % 2); for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(xx + sg * 3.4, yy, 3.4, 1.7, sg * -0.5, 0, 6.3); c.fill(); c.stroke(); } }
    c.fillStyle = "#e08ab8"; for (const [px, py] of [[-14, -13], [14, -17], [0, -24], [-6, -20]]) { c.beginPath(); c.arc(px, py, 2.6, 0, 6.3); c.fill(); }
  } else if (id === "lavande") {   // épi de fleurs violettes sur une longue tige, feuilles fines
    c.strokeStyle = "#8a9a6a"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, -8); c.stroke();
    c.strokeStyle = "#8f9f82"; c.lineWidth = 2; for (const a of [-0.5, -0.25, 0.25, 0.5]) { c.beginPath(); c.moveTo(0, 28); c.quadraticCurveTo(a * 20, 10, a * 34, 4); c.stroke(); }
    c.fillStyle = "#8a5ad0"; c.strokeStyle = "#5a3a98"; c.lineWidth = 0.9;
    for (let k = 0; k < 8; k++) { const yy = -6 - k * 4.2; for (const sg of [-1, 0, 1]) { c.beginPath(); c.ellipse(sg * 3.6, yy + (sg ? 1.5 : 0), 2.9, 2.4, 0, 0, 6.3); c.fill(); c.stroke(); } }
    c.fillStyle = "#a888e0"; c.beginPath(); c.ellipse(0, -39, 2.2, 3, 0, 0, 6.3); c.fill();
  } else {   // romarin : tige de bois, aiguilles serrées, petites fleurs bleues
    c.strokeStyle = "#7a5a3a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 28); c.lineTo(1, -26); c.stroke();
    c.strokeStyle = "#3f6a3f"; c.lineWidth = 1.7;
    for (let k = 0; k < 13; k++) { const yy = 24 - k * 4; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(0.4, yy); c.lineTo(sg * 13, yy - 7); c.stroke(); } }
    c.strokeStyle = "#8aa88a"; c.lineWidth = 0.7; for (let k = 0; k < 13; k++) { const yy = 24 - k * 4; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(0.4, yy + 0.5); c.lineTo(sg * 12, yy - 6.5); c.stroke(); } }
    c.fillStyle = "#7a9ae0"; for (const [px, py] of [[-8, -4], [9, -12], [-7, -18], [6, 4]]) { c.beginPath(); c.arc(px, py, 2.3, 0, 6.3); c.fill(); c.fillStyle = "#a8c0f0"; c.beginPath(); c.arc(px + 1, py - 1, 1, 0, 6.3); c.fill(); c.fillStyle = "#7a9ae0"; }
  }
  c.restore();
}
const hb_cache = {};
function hb_img(id, taille, odeur) {
  const k = id + "_" + taille + (odeur ? "o" : "");
  if (hb_cache[k] != null) return hb_cache[k];
  const u = hb_sauf(() => {
    const cv = document.createElement("canvas"); cv.width = taille; cv.height = taille;
    const c = cv.getContext("2d"); c.fillStyle = "#f4f2e2"; c.fillRect(0, 0, taille, taille);
    if (odeur) {   // des petits nuages d'odeur en vagues
      c.strokeStyle = "rgba(90,120,60,.45)"; c.lineWidth = Math.max(2, taille / 70); c.lineCap = "round";
      for (let k = 0; k < 2; k++) { const x0 = taille * (0.14 + k * 0.72); c.beginPath(); c.moveTo(x0, taille * 0.2); c.bezierCurveTo(x0 + taille * 0.07, taille * 0.14, x0 - taille * 0.07, taille * 0.08, x0, taille * 0.02); c.stroke(); }
    }
    hb_dessin(c, id, taille / 2, taille / 2 + taille * 0.075, taille / 78);   // tout le dessin tient dans le cadre (de -42 à +30 unités)
    return cv.toDataURL("image/png");
  }) || "";
  hb_cache[k] = u; return u;
}
function hb_vignette(id, taille, odeur) { return "<img class='hb_im' width='" + taille + "' height='" + taille + "' alt='Dessin : " + (id === "lavande" ? "un épi de lavande" : id === "thym" ? "une tige de thym" : id === "romarin" ? "une tige de romarin" : "une feuille de " + id) + "' src='" + hb_img(id, taille, odeur) + "'>"; }
const hb_cacheB = {};
function hb_imgBouquet(ids, sec) {   // un petit bouquet attaché, tête en bas, qui sèche
  const k = ids.join(",") + (sec ? "s" : "");
  if (hb_cacheB[k] != null) return hb_cacheB[k];
  const u = hb_sauf(() => {
    const W = 320, H = 260, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"); c.fillStyle = "#f4efdc"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#8a5a2b"; c.fillRect(0, 0, W, 16);   // la poutre
    c.strokeStyle = "#a07a4a"; c.lineWidth = 3; c.beginPath(); c.moveTo(160, 16); c.lineTo(160, 62); c.stroke();
    const cols = { menthe: sec ? "#8a9a5a" : "#3fa84a", basilic: sec ? "#7a8a4a" : "#4fb030", thym: sec ? "#8a9070" : "#7a9a60", lavande: sec ? "#7a5aa0" : "#8a5ad0", romarin: sec ? "#5a7a5a" : "#3f6a3f" };
    c.lineCap = "round"; c.lineJoin = "round";
    ids.forEach((id, i) => {   // tiges serrées en haut, têtes écartées vers le bas
      const a = (i - (ids.length - 1) / 2) * 0.32;
      c.save(); c.translate(160, 66); c.rotate(a);
      c.strokeStyle = "#6a8a4a"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 120); c.stroke();
      c.fillStyle = cols[id] || "#6a8a4a"; c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1;
      if (id === "lavande") for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(0, 100 + k * 9, 7, 5, 0, 0, 6.3); c.fill(); c.stroke(); }
      else for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse((k % 2 ? 1 : -1) * 9, 70 + k * 12, 12, 6, (k % 2 ? 0.7 : -0.7), 0, 6.3); c.fill(); c.stroke(); }
      c.restore();
    });
    c.fillStyle = "#c8453a"; c.beginPath(); c.ellipse(160, 74, 13, 8, 0, 0, 6.3); c.fill();   // le ruban
    c.strokeStyle = "#c8453a"; c.lineWidth = 3; c.beginPath(); c.moveTo(160, 80); c.lineTo(148, 100); c.moveTo(160, 80); c.lineTo(172, 98); c.stroke();
    c.fillStyle = "#3a3a2a"; c.font = "bold 26px sans-serif"; c.textAlign = "center";
    c.fillText(sec ? "Bouquet sec" : "Il sèche, tête en bas", 160, H - 12);
    return cv.toDataURL("image/png");
  }) || "";
  hb_cacheB[k] = u; return u;
}

// ---------- le décor : un carré de bois, 5 touffes (UN maillage instancié) ----------
const HB = { monde: null, scene: null, groupe: null, pos: null, pret: false, laPartie: null, dernier: 9, sig: "", fenetre: false, inst: null, obs: [], msgGel: -1, vis: false, temps: 0 };
const SLOT = { menthe: -1.3, basilic: -0.65, thym: 0, lavande: 0.65, romarin: 1.3 };
const FAC = [0.32, 0.5, 0.68, 0.86, 1];
const GAB = { menthe: [0.27, 0.2], basilic: [0.2, 0.26], thym: [0.24, 0.12], lavande: [0.2, 0.28], romarin: [0.22, 0.38] };   // rayon et hauteur d'une touffe adulte
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220, TERRE = 0x5a3c22;
const HB_V = (typeof THREE !== "undefined") ? new THREE.Vector3() : null;
function hb_libre(x, z, r) {
  const m = HB.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 4 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  for (const v of m.villages || []) if (Math.hypot(x - v.x, z - v.z) < v.rayon + 1) return false;
  const lp = hb_sauf(() => lieuxEssais().pos);
  if (lp) for (const id in lp) for (const q of lp[id] || []) if (q && id !== "potager" && Math.hypot(x - q.x, z - q.z) < 5) return false;
  const h0 = hb_sol(x, z);
  for (const [dx, dz] of [[2, 0], [-2, 0], [0, 1.2], [0, -1.2]]) if (Math.abs(hb_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function hb_chercherPlace() {   // près du potager (6 à 14 m), sinon près du tonneau de la pépinière
  const po = hb_sauf(() => potagerEssais().pos) || { x: -26, z: -18 };
  for (let r = 6.5; r <= 16; r += 1.5) for (let k = 0; k < 24; k++) {
    const a = (k * 15 + (r % 3) * 4) * Math.PI / 180, x = po.x + Math.cos(a) * r, z = po.z + Math.sin(a) * r;
    if (hb_libre(x, z, 2.2)) return { x, z };
  }
  return { x: po.x + 8, z: po.z + 2 };
}
function hb_boite(w, h, d, c, x, y, z) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); o.position.set(x, y, z); return o; }
function hb_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(240,235,255,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#7a5a9a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#2f2540"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.3, 0.46, 1);
  return spr;
}
function hb_construireDecor() {
  const c = HB.pos, g = new THREE.Group(), y0 = hb_sol(c.x, c.z);
  g.position.set(c.x, y0, c.z);
  const cadre = new THREE.Group();
  const W = 3.5, D = 1.2;
  cadre.add(hb_boite(W, 0.24, 0.1, BOIS, 0, 0.12, -D / 2)); cadre.add(hb_boite(W, 0.24, 0.1, BOIS, 0, 0.12, D / 2));
  cadre.add(hb_boite(0.1, 0.24, D - 0.1, BOIS, -W / 2, 0.12, 0)); cadre.add(hb_boite(0.1, 0.24, D - 0.1, BOIS, W / 2, 0.12, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cadre.add(hb_boite(0.14, 0.28, 0.14, BOIS2, sx * W / 2, 0.14, sz * D / 2));
  cadre.add(hb_boite(W - 0.14, 0.04, D - 0.14, TERRE, 0, 0.18, 0));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.3, 8), new THREE.MeshLambertMaterial({ color: 0xc0623a })); pot.position.set(SLOT.menthe, 0.3, 0); cadre.add(pot);   // la menthe est en pot
  hb_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(cadre); });
  g.add(cadre);
  const pan = new THREE.Group(); pan.position.set(W / 2 + 0.55, 0, 0.15);   // le panneau est au bout du carré : il ne cache pas les plantes
  pan.add(hb_boite(0.07, 0.8, 0.07, BOIS2, 0, 0.4, 0));
  hb_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(pan); });
  const et = hb_etiquette("Coin des herbes"); et.position.set(0, 1.0, 0); pan.add(et); HB.etiq = et;
  g.add(pan);
  // UN seul maillage instancié : 5 touffes (0-4), 5 fleurs (5-9), 2 abeilles (10-11)
  const geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const im = new THREE.InstancedMesh(geo, mat, 12);
  im.frustumCulled = false;
  const col = new THREE.Color(1, 1, 1);
  for (let i = 0; i < 12; i++) im.setColorAt(i, col);
  g.add(im); HB.inst = im;
  HB.groupe.add(g); HB.gp = g;
  // obstacles : on ne marche pas dans le carré (3 petits ronds le long du cadre)
  HB.obs = [];
  const L = HB.monde.obstacles;
  for (const dx of [-1.2, 0, 1.2]) hb_sauf(() => { const n = L.length; HB.monde.ajouterObstacles([{ x: c.x + dx, z: c.z, r: 0.75 }]); HB.obs.push(L[n]); });
  hb_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
const HB_M = (typeof THREE !== "undefined") ? new THREE.Matrix4() : null, HB_Q = (typeof THREE !== "undefined") ? new THREE.Quaternion() : null;
const HB_P = (typeof THREE !== "undefined") ? new THREE.Vector3() : null, HB_S = (typeof THREE !== "undefined") ? new THREE.Vector3() : null, HB_C = (typeof THREE !== "undefined") ? new THREE.Color() : null;
function hb_poser(i, x, y, z, sx, sy, sz, hex) {
  HB_P.set(x, y, z); HB_S.set(sx, sy, sz); HB_M.compose(HB_P, HB_Q, HB_S); HB.inst.setMatrixAt(i, HB_M);
  if (hex != null) { HB_C.setHex(hex); HB.inst.setColorAt(i, HB_C); HB.inst.instanceColor.needsUpdate = true; }
}
function hb_dessiner(force) {   // met à jour les 12 instances quand l'état change
  const d = hb_donnees(); if (!d || !HB.inst) return;
  const sa = hb_saison(), ab = hb_abeilles(d);
  const sig = IDS.map(k => d.p[k] ? k + d.p[k].j : "-").join(",") + sa + (ab ? "a" : "");
  if (!force && sig === HB.sig) return;
  HB.sig = sig;
  const hiv = sa === "hiver";
  IDS.forEach((id, i) => {
    const q = d.p[id], x = SLOT[id], base = id === "menthe" ? 0.45 : 0.2;
    if (!q) { hb_poser(i, x, base, 0, 0, 0, 0, 0xffffff); hb_poser(5 + i, x, base, 0, 0, 0, 0, 0xffffff); return; }
    let f = FAC[hb_stade({ id, j: q.j })];
    let hex = PAR_ID[id].c3;
    if (hiv && id === "menthe") { f *= 0.5; hex = 0x8a7a4a; }   // la menthe sèche en hiver, ses racines dorment
    else if (hiv) hex = new THREE.Color(hex).multiplyScalar(0.8).getHex();
    const [r, h] = GAB[id];
    hb_poser(i, x, base + h * f * 0.5, 0, r * f, h * f, r * f, hex);
    const fl = hb_enFleur(id, d) && !hiv;
    const fc = { lavande: 0x8a5ad0, thym: 0xe08ab8, romarin: 0x7a9ae0, basilic: 0xf2f2e6 }[id];
    if (fl && fc) hb_poser(5 + i, x, base + h * f * (id === "lavande" ? 1.05 : 0.85), 0, r * f * (id === "lavande" ? 0.55 : 0.8), h * f * (id === "lavande" ? 0.5 : 0.2), r * f * (id === "lavande" ? 0.55 : 0.8), fc);
    else hb_poser(5 + i, x, base, 0, 0, 0, 0, 0xffffff);
  });
  HB.abeilles = ab;
  if (ab) hb_animer(0.6, true);
  if (!ab) { hb_poser(10, 0, 0.4, 0, 0, 0, 0, 0xf0c020); hb_poser(11, 0, 0.4, 0, 0, 0, 0, 0x403010); }
  HB.inst.instanceMatrix.needsUpdate = true;
}
function hb_animer(t, force) {   // deux abeilles tournent doucement au-dessus de la lavande en fleur
  if (!HB.abeilles || !HB.inst || (!HB.vis && !force)) return;
  for (let k = 0; k < 2; k++) {
    const a = t * (1.4 + k * 0.5) + k * 2.4;
    hb_poser(10 + k, SLOT.lavande + Math.cos(a) * 0.42, 0.62 + Math.sin(t * 3 + k) * 0.05, Math.sin(a) * 0.3, 0.07, 0.05, 0.07, k ? 0x403010 : 0xf0c020);
  }
  HB.inst.instanceMatrix.needsUpdate = true;
}
function hb_fondu() {
  if (!HB.etiq || typeof camera === "undefined") return;
  HB.etiq.getWorldPosition(HB_V);
  const dd = camera.position.distanceTo(HB_V);
  HB.etiq.material.opacity = dd < 3 ? 0.25 : dd < 6 ? 0.25 + 0.75 * (dd - 3) / 3 : 1;
}

// ---------- fenêtre (même style que les autres lieux, préfixe hb_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function hb_css() {
  if (document.getElementById("hb_css")) return;
  const s = document.createElement("style"); s.id = "hb_css";
  s.textContent =
    "#hb_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(26,18,34,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#hb_boite{background:#f6f3e6;color:#2a2a1a;border-radius:16px;border:6px solid #7a5a9a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#hb_boite h2{margin:0 0 8px;text-align:center}#hb_boite h3{margin:14px 0 6px}.hb_p{margin:6px 0;line-height:1.45}.hb_s{font-size:.9em;opacity:.88}.hb_ok{color:#1f6a3a;font-weight:700}.hb_no{opacity:.65}" +
    ".hb_st{position:sticky;top:-16px;background:#f6f3e6;margin:0 -4px;padding:6px 4px;z-index:2;border-bottom:2px solid #c8bde0}" +
    ".hb_regle{background:#efe6fa;border:2px solid #b49ad4;border-radius:12px;padding:8px 10px;margin:10px 0;line-height:1.4}" +
    ".hb_im{display:block;border-radius:12px;border:3px solid #7a5a9a;flex:none;max-width:100%;height:auto}" +
    ".hb_l{display:flex;gap:10px;align-items:flex-start;border-bottom:1px dashed #c8b8dc;padding:8px 0}.hb_l>div{flex:1;min-width:0}" +
    ".hb_bar{height:12px;background:#e0d8c8;border-radius:8px;overflow:hidden;margin:4px 0 2px}.hb_bar>i{display:block;height:100%;background:#5a9a3a}" +
    ".hb_mots{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.hb_mots span{background:#e6dcf4;border:2px solid #9a7ac0;border-radius:14px;padding:3px 10px;font-weight:700}" +
    ".hb_act{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}" +
    ".hb_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".hb_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e4d8f2;color:#2a1a40}" +
    ".hb_b.hb_v{background:#5a8a3a;color:#fff}.hb_b.hb_e{background:#3a7ab0;color:#fff}.hb_b.hb_f{background:#7a5a9a;color:#fff}.hb_b.hb_g{background:#66707a;color:#fff}.hb_b[disabled]{opacity:.5;cursor:default}.hb_b:focus{outline:3px solid #d58a1a}" +
    "@media (max-height:520px){.hb_fi .hb_im{width:130px;height:130px}}" +
    "@media (max-width:560px){#hb_boite{padding:12px}.hb_im.hb_pt{width:64px;height:64px}}";
  document.head.appendChild(s);
}
function hb_touches() { try { return touches; } catch (e) { return {}; } }
function hb_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; HB.fenetre = false;
  hb_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function hb_fenetre(titre, html, boutons, texteVoix, gardeFocus) {
  hb_css();
  let st = 0;
  if (fond) { const b0 = fond.querySelector("#hb_boite"); if (b0 && gardeFocus) st = b0.scrollTop; window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  hb_sauf(() => { for (const k in hb_touches()) hb_touches()[k] = false; });
  HB.fenetre = true;
  fond = document.createElement("div"); fond.id = "hb_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "hb_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "hb_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "hb_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "hb_b hb_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "herbes" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "hb_b hb_g"; fer.id = "hb_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", hb_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hb_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  b.scrollTop = st;
  if (gardeFocus) { const m = b.querySelector("[data-a='" + gardeFocus.a + "'][data-i='" + gardeFocus.i + "']") || b.querySelector("[data-i='" + gardeFocus.i + "']:not([disabled])"); if (m) { m.focus({ preventScroll: true }); return; } }
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus({ preventScroll: true });
}
function hb_versCarnet() {
  hb_fermer(); hb_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "herbes"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- les gestes : planter, arroser, récolter, frotter, sécher ----------
function hb_planter(id) {
  const d = hb_donnees(), H = PAR_ID[id]; if (!d || !H) return;
  const sa = hb_saison();
  if (d.p[id]) return hb_ouvrir(H.nom + " est déjà planté" + (id === "menthe" || id === "lavande" ? "e" : "") + " ici.", id);
  if (H.saisons.indexOf(sa) < 0) return hb_ouvrir(sa === "hiver" ? "C'est l'hiver : la terre dort, on ne plante rien dehors." : H.nom + " : on le plante en " + H.saisons.join(" ou en ") + ", pas en " + sa + ".", id);
  d.p[id] = { j: 0, d: -1, n: 0 };
  hb_sauf(() => ajouterAuJournal("J'ai planté " + H.art + " dans le coin des herbes."));
  hb_sauf(() => sonEffet("soin")); hb_sauf(() => sauver()); hb_dessiner(true);
  hb_ouvrir("Tu as planté " + H.nom.toLowerCase() + (id === "menthe" ? " dans son pot" : "") + ". Arrose chaque jour (une fois).", id, "arroser");
}
function hb_arroser(id) {
  const d = hb_donnees(), H = PAR_ID[id]; if (!d || !H || !d.p[id]) return;
  const q = d.p[id], jour = hb_jour();
  if (hb_saison() === "hiver") return hb_ouvrir("C'est l'hiver : la terre dort, inutile d'arroser.", id);
  if (hb_pret(id, d)) return hb_ouvrir(H.nom + " : tu peux récolter.", id);
  if (q.d >= jour) return hb_ouvrir("Déjà arrosé aujourd'hui : un arrosage par jour suffit (trop d'eau abîme " + (id === "lavande" || id === "thym" || id === "romarin" ? "cette plante qui aime la terre sèche" : "les racines") + ").", id);
  if (hb_eau() < 1) return hb_ouvrir("L'arrosoir est vide. Remplis-le au tonneau d'eau de pluie de la pépinière.", id);
  hb_changerEau(-1); q.d = jour; q.j++;
  hb_sauf(() => sonEffet("soin")); hb_sauf(() => sauver()); hb_dessiner(true);
  hb_ouvrir("Tu as arrosé " + H.nom.toLowerCase() + (hb_pret(id, d) ? " : tu peux récolter !" : "."), id, hb_pret(id, d) ? "recolter" : "arroser");
}
function hb_recolter(id) {
  const d = hb_donnees(), H = PAR_ID[id]; if (!d || !H || !d.p[id] || !hb_pret(id, d)) return;
  const q = d.p[id], nouveau = !d.total[id];
  d.stock[id] = Math.min(STOCK_MAX, (d.stock[id] || 0) + 1); d.total[id] = (d.total[id] || 0) + 1; q.n++;
  q.j = Math.max(0, H.jours - H.repousse - 1); if (id === "menthe") q.j = H.jours - 1;   // on ne coupe que le bout des tiges : la plante repousse
  let plus = "";
  if (nouveau) {
    hb_donner(PIECES_RECOLTE); plus = " Première récolte : +" + PIECES_RECOLTE + " pièces.";
    hb_sauf(() => ajouterAuJournal("J'ai récolté ma première tige de " + H.nom.toLowerCase() + "."));
    if (!d.defi && hb_nbRecoltees(d) >= IDS.length) { d.defi = 1; hb_donner(PIECES_DEFI); plus += " Défi réussi : les 5 herbes ! +" + PIECES_DEFI + " pièces."; hb_sauf(() => ajouterAuJournal("J'ai récolté les 5 herbes : menthe, basilic, thym, lavande et romarin.")); }
    plus += hb_trophee();
  }
  hb_sauf(() => sonEffet("soin")); hb_sauf(() => sauver()); hb_dessiner(true);
  hb_ouvrir("Tu as coupé quelques tiges de " + H.nom.toLowerCase() + " (jamais plus du tiers de la plante : elle repousse). Lave-toi les mains après." + plus, id);
}
function hb_frotter(id) {
  const d = hb_donnees(), H = PAR_ID[id]; if (!d || !H) return;
  if (!d.p[id]) return hb_ouvrir("Plante d'abord cette herbe : il faut une feuille à frotter.", id);
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  let plus = "";
  if (nouveau) {
    hb_donner(PIECES_ODEUR); plus = "Nouvelle fiche dans le carnet ! +" + PIECES_ODEUR + " pièces.";
    hb_sauf(() => ajouterAuJournal("J'ai frotté une feuille de " + H.nom.toLowerCase() + " : odeur " + H.mots[0] + ", " + H.mots[1] + "."));
    plus += hb_trophee(); hb_sauf(() => sauver());
  }
  hb_sauf(() => sonEffet("soin"));
  hb_fiche(id, plus);
}
function hb_fiche(id, plus) {
  const d = hb_donnees(), H = PAR_ID[id]; if (!d || !H) return;
  const l = id === "lavande";
  const mots = "<div class='hb_mots' role='list'>" + H.mots.map(m => "<span role='listitem'>" + esc(m) + "</span>").join("") + "</div>";
  const corps = (plus ? "<p class='hb_p hb_ok' role='status'>" + esc(plus) + "</p>" : "") + "<div class='hb_fi' style='display:flex;justify-content:center'>" + hb_vignette(id, 200, true) + "</div>" +
    "<p class='hb_p'><b>Tu frottes une feuille entre tes doigts et tu sens :</b></p>" + mots + "<p class='hb_p'>" + esc(H.odeur) + "</p>" +
    "<p class='hb_p'><b>La feuille :</b> " + esc(H.feuille) + "</p><p class='hb_p'><b>Pourquoi ça sent ?</b> En frottant, tu écrases de minuscules poches pleines d'huile. Cette odeur éloigne les bêtes qui voudraient manger la plante et attire les insectes qui la visitent.</p>" +
    "<p class='hb_p'><b>Le savais-tu ?</b> " + esc(H.fait) + "</p><div class='hb_regle'><b>Règle d'or :</b> " + esc(REGLE) + "</div>";
  hb_fenetre(H.nom + " : l'odeur d'une feuille", corps,
    [{ t: "Retour au coin des herbes (1)", cl: "hb_v", f: () => hb_ouvrir("", id) }].concat(l ? [{ t: "Voir les abeilles (2)", cl: "hb_f", f: () => { hb_fermer(); if (typeof ouvrirAbeilles === "function") hb_sauf(() => ouvrirAbeilles()); } }] : [{ t: "Voir le carnet (2)", f: () => hb_versCarnet() }]),
    H.nom + ". " + (plus || "") + " Tu sens une odeur " + H.mots.join(", ") + ". " + H.odeur + " " + H.feuille + " " + H.fait + " " + REGLE);
}
function hb_secher() {
  const d = hb_donnees(); if (!d || d.seche) return;
  const dispo = IDS.filter(k => d.stock[k] > 0);
  if (dispo.length < 2) return hb_ouvrir("Pour un bouquet, il faut au moins 2 sortes d'herbes récoltées.", "bouquet");
  const ids = dispo.slice(0, 3);
  ids.forEach(k => { d.stock[k]--; if (d.stock[k] <= 0) delete d.stock[k]; });
  d.seche = { jour: hb_jour(), ids };
  hb_sauf(() => ajouterAuJournal("J'ai attaché un petit bouquet d'herbes, tête en bas, pour le faire sécher."));
  hb_sauf(() => sonEffet("soin")); hb_sauf(() => sauver());
  hb_ouvrir("Le bouquet est attaché, tête en bas, à l'abri du soleil. Reviens dans " + SECHAGE + " jours.", "bouquet");
}
function hb_ranger() {
  const d = hb_donnees(); if (!d || !d.seche || hb_jour() - d.seche.jour < SECHAGE) return;
  const premier = d.bouquets === 0; d.bouquets++; d.seche = null;
  let plus = "";
  if (premier) { hb_donner(PIECES_BOUQUET); plus = " +" + PIECES_BOUQUET + " pièces."; }
  hb_sauf(() => ajouterAuJournal("Mon bouquet d'herbes est sec : je l'ai rangé dans un sachet."));
  hb_sauf(() => sonEffet("soin")); hb_sauf(() => sauver());
  hb_ouvrir("Le bouquet est sec : il est rangé dans un sachet. Il sentira bon pendant des mois." + plus, "bouquet");
}
function hb_regardeBouquet(d) {
  if (d.seche) {
    const reste = Math.max(0, SECHAGE - (hb_jour() - d.seche.jour)), sec = reste === 0;
    return "<div class='hb_l' style='flex-wrap:wrap'><img class='hb_im' width='200' height='163' style='width:200px;max-width:45vw;height:auto' alt='Dessin : un petit bouquet d" + "'herbes attaché, tête en bas' src='" + hb_imgBouquet(d.seche.ids, sec) + "'><div style='flex:1 1 150px'><b>Mon bouquet</b> (" + d.seche.ids.map(k => PAR_ID[k].nom.toLowerCase()).join(", ") + ")<div class='hb_s'>" + (sec ? "Il est sec : on peut le ranger dans un sachet." : "Il sèche : encore " + reste + " jour" + (reste > 1 ? "s" : "") + " dans le jeu.") +
      " En vrai, il faut une à deux semaines, tête en bas, au sec et à l'ombre.</div><div class='hb_act'>" + (sec ? "<button type='button' class='hb_b hb_v' data-a='ranger' data-i='bouquet'>Ranger dans un sachet</button>" : "") + "</div></div></div>";
  }
  const dispo = IDS.filter(k => d.stock[k] > 0).length;
  return "<div class='hb_l'><div><div class='hb_s'>Un bouquet sec garde son parfum. Récolte 2 sortes d'herbes, attache-les par la tige et suspends-les tête en bas, à l'abri du soleil.</div><div class='hb_act'><button type='button' class='hb_b hb_f' data-a='secher' data-i='bouquet'" + (dispo < 2 ? " disabled" : "") + ">Attacher un bouquet</button></div>" +
    (dispo < 2 ? "<div class='hb_s hb_no'>Il te faut 2 sortes d'herbes récoltées.</div>" : "") + "</div></div>";
}
function hb_texteSaison() {
  const s = hb_saison();
  return s === "hiver" ? "C'est l'hiver : la terre dort. Le basilic ne résiste pas au gel ; le thym, le romarin et la lavande tiennent mieux, et la menthe repartira au printemps." :
    s === "printemps" ? "Au printemps, on plante la menthe, le thym, la lavande et le romarin." :
    s === "été" ? "En été, on plante le basilic (il adore la chaleur) et la menthe. La lavande est en fleur : les abeilles arrivent." :
    "En automne, on peut encore planter la menthe, le thym, la lavande et le romarin. Le basilic ne passera pas l'hiver.";
}
function hb_ouvrir(message, focus, suite) {
  const d = hb_donnees(); if (!d) return;
  const jour = hb_jour(), hiv = hb_saison() === "hiver";
  let h = "";
  if (message) h += "<p class='hb_p hb_ok hb_st' role='status'>" + esc(message) + "</p>";
  h += "<p class='hb_p'>" + esc(hb_texteSaison()) + "</p>";
  h += "<p class='hb_p'>Arrosoir : <b>" + hb_eau() + " / 6</b> (à remplir au tonneau d'eau de pluie de la pépinière, comme pour le potager).</p>";
  HERBES.forEach(H => {
    const q = d.p[H.id], bon = H.saisons.indexOf(hb_saison()) >= 0;
    let info, btns = "";
    if (!q) {
      info = "<span class='hb_no'>Pas encore plantée</span><div class='hb_s'>À planter en " + esc(H.saisons.join(", ")) + ".</div>";
      btns = "<button type='button' class='hb_b hb_v' data-a='planter' data-i='" + H.id + "'" + (bon ? "" : " disabled") + ">" + (bon ? "Planter" : (hiv ? "Rien à planter en hiver" : "Pas la bonne saison")) + "</button>";
    } else {
      const s = hb_stade({ id: H.id, j: q.j }), pret = s === 4;
      info = (pret ? "<span class='hb_ok'>" + STADES[s] + "</span>" : STADES[s]) + "<div class='hb_bar' aria-hidden='true'><i style='width:" + Math.min(100, Math.round(100 * q.j / H.jours)) + "%'></i></div><div class='hb_s'>" +
        (pret ? "Tu peux couper quelques tiges." : hiv ? "La terre dort en hiver." : (q.d >= jour ? "Arrosée aujourd'hui. " : "À arroser aujourd'hui. ") + q.j + " jour" + (q.j > 1 ? "s" : "") + " d'eau sur " + H.jours + ".") + "</div>";
      btns = (pret ? "<button type='button' class='hb_b hb_v' data-a='recolter' data-i='" + H.id + "'>Récolter</button>" : "<button type='button' class='hb_b hb_e' data-a='arroser' data-i='" + H.id + "'>Arroser</button>") +
        "<button type='button' class='hb_b hb_f' data-a='frotter' data-i='" + H.id + "'>Frotter une feuille</button>";
    }
    h += "<div class='hb_l'>" + hb_vignette(H.id, 72, false).replace("class='hb_im'", "class='hb_im hb_pt'") + "<div><b>" + esc(H.nom) + "</b>" + (d.total[H.id] ? " <span class='hb_ok'>(" + d.total[H.id] + " récolte" + (d.total[H.id] > 1 ? "s" : "") + ")</span>" : "") + " · " + info +
      "<div class='hb_act'>" + btns + "</div></div></div>";
  });
  h += "<h3>Un petit bouquet à sécher</h3>" + hb_regardeBouquet(d);
  h += "<p class='hb_p'><b>" + esc(hb_defiTxt(d)) + "</b> Odeurs notées : " + hb_nbOdeurs(d) + " sur 5." + (herbesComplet(hb_partie()) ? " · 🏆 Coin des herbes" : "") + "</p>";
  h += "<div class='hb_regle'><b>Règle d'or :</b> " + esc(REGLE) + "</div>";
  const nb = IDS.filter(k => d.p[k]).length;
  const voix = "Le coin des herbes. " + (message || "") + " " + hb_texteSaison() + " Arrosoir : " + hb_eau() + " sur 6. " + (nb ? nb + (nb > 1 ? " herbes plantées" : " herbe plantée") + " sur 5." : "Aucune herbe plantée.") + " " + hb_defiTxt(d) + " " + REGLE;
  hb_fenetre("Le coin des herbes", h, [{ t: "Voir le carnet (2)", f: () => hb_versCarnet() }], voix, focus ? { a: suite || "", i: focus } : null);
  const b = document.getElementById("hb_boite");
  if (b) b.querySelectorAll("[data-a]").forEach(bt => bt.addEventListener("click", () => {
    const a = bt.dataset.a, i = bt.dataset.i;
    if (a === "planter") hb_planter(i); else if (a === "arroser") hb_arroser(i); else if (a === "recolter") hb_recolter(i); else if (a === "frotter") hb_frotter(i); else if (a === "secher") hb_secher(); else if (a === "ranger") hb_ranger();
  }));
}
function herbesOuvrir() { hb_ouvrir(""); }

// ---------- chaque image ----------
function hb_pluie(d) {   // la pluie arrose les herbes (une fois par jour, comme au potager)
  const m = hb_sauf(() => ambiance.meteoA(HB.pos.x, HB.pos.z));
  if ((m !== "pluie" && m !== "orage") || hb_saison() === "hiver") return false;
  const jour = hb_jour(); let n = 0;
  for (const k of IDS) { const q = d.p[k]; if (q && !hb_pret(k, d) && q.d < jour) { q.d = jour; q.j++; n++; } }
  if (n) hb_sauf(() => sauver());
  return n > 0;
}
function hb_gel(d) {   // le basilic ne passe pas l'hiver dehors
  if (hb_saison() !== "hiver" || !d.p.basilic) return false;
  delete d.p.basilic; d.gele++;
  if (HB.msgGel !== hb_jour()) { HB.msgGel = hb_jour(); hb_sauf(() => messageTemporaire("Le basilic a gelé cette nuit : il n'aime pas le froid. On le replantera en été.", 5200)); }
  hb_sauf(() => sauver());
  return true;
}
function majHerbes(dt, t, jp) {
  if (!HB.pret || !jp) return;
  const p = hb_partie();
  if (HB.laPartie !== p) { HB.laPartie = p; HB.sig = ""; HB.dernier = 9; }
  HB.dernier += dt || 0;
  if (HB.dernier < 0.5) { if (HB.vis && !hb_reduit()) hb_animer(t); return; }
  HB.dernier = 0;
  const loin = Math.hypot(jp.x - HB.pos.x, jp.z - HB.pos.z) > PORTEE;
  HB.vis = !loin; HB.groupe.visible = !loin;
  const d = hb_donnees(); if (!d) return;
  if (!loin) { hb_pluie(d); hb_gel(d); hb_dessiner(false); hb_fondu(); }
}
function herbesProche(p) {
  if (!HB.pret || !p || !HB.pos || HB.fenetre || !hb_partie()) return null;
  if (Math.hypot(p.x - HB.pos.x, p.z - HB.pos.z) < 3.2) return { texte: "Appuie sur E pour ouvrir « Le coin des herbes »", faire: () => hb_ouvrir("") };
  return null;
}
function construireHerbes(scene, monde) {
  HB.scene = scene; HB.monde = monde;
  if (HB.groupe && HB.groupe.parent) HB.groupe.parent.remove(HB.groupe);
  if (HB.obs.length) { HB.obs.forEach(o => { const L = monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); }); HB.obs = []; }
  HB.groupe = new THREE.Group(); scene.add(HB.groupe);
  HB.pos = hb_chercherPlace();
  hb_construireDecor();
  HB.laPartie = null; HB.sig = ""; HB.fenetre = false; HB.pret = true;
}

// ---------- l'onglet « Herbes » du carnet ----------
function herbesHtml() {
  const d = hb_donnees();
  let h = "<div id='hb_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌿 Le coin des herbes</h3><button type='button' class='k_btn' onclick='herbesEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le coin des herbes apparaît quand une partie est lancée.</p></div>";
  h += "<p>Au jardin, près du potager, cinq herbes qui sentent bon : on les plante à la bonne saison, on les arrose, on récolte quelques tiges, puis on frotte une feuille entre ses doigts pour sentir. " + esc(REGLE) + "</p>";
  h += "<p><b>" + esc(hb_defiTxt(d)) + "</b> · Odeurs notées : " + hb_nbOdeurs(d) + " sur 5 · Bouquets séchés : " + d.bouquets + (herbesComplet(hb_partie()) ? " · 🏆 Trophée « Coin des herbes »" : "") + "</p>";
  h += "<p><button type='button' class='k_btn' onclick='herbesOuvrirDepuisCarnet()'>Ouvrir le coin des herbes</button></p>";
  HERBES.forEach(H => {
    const v = !!d.vues[H.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a;display:flex;gap:10px;align-items:flex-start'>" + (v ? hb_vignette(H.id, 90, true).replace("class='hb_im'", "style='border-radius:10px;border:2px solid #7a5a9a;flex:none'") : "<span style='font-size:2em;width:90px;text-align:center;flex:none' aria-hidden='true'>❔</span>") +
      "<div><b>" + esc(v ? H.nom : "Une herbe à découvrir") + "</b><br>" + (v ?
        "<b>Odeur :</b> " + esc(H.mots.join(", ")) + ". " + esc(H.odeur) + "<br><b>La feuille :</b> " + esc(H.feuille) + "<br><b>Comment ça pousse :</b> " + esc(H.pousse) + "<br><b>Et l'hiver ?</b> " + esc(H.froid) + "<br><b>Le savais-tu ?</b> " + esc(H.fait) :
        "Indice : on la plante en " + esc(H.saisons.join(" ou en ")) + ". Plante-la, puis frotte une de ses feuilles.") + "</div></div>";
  });
  return h + "<p style='font-size:.9em'>" + esc(REGLE) + "</p></div>";
}
function herbesEcouter() { hb_sauf(() => { const el = document.getElementById("hb_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "herbes" }); }); }
function herbesOuvrirDepuisCarnet() { hb_sauf(() => fermerCarnet()); setTimeout(() => { try { if (etat === "pre") hb_ouvrir(""); } catch (e) { /* rien */ } }, 0); }

function herbesEssais() {
  const d = hb_donnees();
  return { pret: HB.pret, pos: HB.pos, donnees: d, fenetre: HB.fenetre, groupe: HB.groupe, sig: HB.sig, abeilles: !!HB.abeilles, obstacles: HB.obs.length, inst: HB.inst, visible: !!(HB.groupe && HB.groupe.visible),
    planter: hb_planter, arroser: hb_arroser, recolter: hb_recolter, frotter: hb_frotter, secher: hb_secher, ranger: hb_ranger, ouvrir: herbesOuvrir, fiche: hb_fiche, dessiner: hb_dessiner, gel: () => { const d2 = hb_donnees(); return hb_gel(d2); }, jour: hb_jour,
    echelle: () => { const a = []; for (let i = 0; i < 12; i++) { HB.inst.getMatrixAt(i, HB_M); a.push(Math.round(HB_M.elements[0] * 100) / 100); } return a; } };
}

hb_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("herbes", "Herbes", herbesHtml, "plantes"); });
window.construireHerbes = construireHerbes; window.majHerbes = majHerbes; window.herbesProche = herbesProche; window.herbesOuvrir = herbesOuvrir;
window.herbesHtml = herbesHtml; window.herbesEcouter = herbesEcouter; window.herbesComplet = herbesComplet; window.herbesEssais = herbesEssais; window.herbesOuvrirDepuisCarnet = herbesOuvrirDepuisCarnet;
})();
