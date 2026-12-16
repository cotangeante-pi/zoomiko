// comptage.js : LE COMPTAGE DES OISEAUX DE L'HIVER (A-FAIRE, Codeur 151).
// En hiver et de jour (8 h à 17 h du jeu), une mangeoire près du village du pré (et une seconde au jardin refuge si on y a posé la mangeoire).
// Touche E : « Commencer le comptage ». Pendant une minute de jeu, de petits oiseaux viennent et repartent (mésange bleue, mésange charbonnière,
// rouge-gorge, moineau, pinson, merle, tirés au hasard selon des proportions plausibles). L'enfant coche dans un tableau (un bouton par espèce, +1 par clic,
// annuler possible). À la fin : comparaison avec ce qui est vraiment venu (jamais de pénalité) et avec le comptage d'avant (graphique en barres).
// Hors de l'hiver : la mangeoire est enlevée, il reste le poteau-panneau et un message doux « reviens en hiver ».
// RÈGLES : rester calme et à distance, ne pas toucher, bonnes graines seulement (jamais de pain), ne nourrir qu'en hiver, avec un adulte.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireComptage(scene, monde) ; majComptage(dt, t, joueurPos) ; comptageProche(p) -> null ou { texte, faire } ; ouvrirComptage()
//   comptageHtml() / comptageEcouter() : onglet « Comptage » du carnet ; comptageComplet(partie) : trophée ; comptageRetirerObstacles() ; comptageEssais()
// DONNÉES : partie.comptage = { v, n (jours avec récompense), der (jour du dernier comptage récompensé), hist: [{ j, lieu, vrai: {espèce: nombre}, coche: {espèce: nombre} }] (8 derniers),
//   vues: { espèce: 1 } (fiches vues), expl: { pourquoi, comment, regles : 1 }, pos: { x, z }, bravo }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
// Perf (vieux Mac) : 1 maillage fixe (poteau + panneau), 1 maillage de mangeoire, 1 étiquette, 6 oiseaux au plus (un maillage chacun, animés seulement de près),
//   obstacle retirable : le poteau. « Réduire les mouvements » : les oiseaux apparaissent et disparaissent sans voler ni sautiller.
"use strict";

(function () {
const DUREE = 60, HEURE_DEB = 8, HEURE_FIN = 17, PIECES = 8, FICHE_MAX = 8, RAYON_STOP = 22;
const SECURITE = "On regarde les oiseaux sans bruit et à distance, sans les toucher. On ne leur donne que de bonnes graines (tournesol, millet), jamais de pain, et seulement en hiver, avec un adulte.";
const ESP = [
  { id: "bleue", nom: "Mésange bleue", court: "M. bleue", taille: "environ 11 cm", poids: 22, sol: false, s: 0.95, dos: 0x7aa098, ventre: 0xf2d840, tete: 0x3a78c8, joue: 0xffffff, bec: 0x222222, aile: 0x4a78c0,
    indice: "la tête avec une calotte bleue, des joues blanches et une petite ligne noire sur l'œil, le ventre jaune",
    fait: "C'est une petite acrobate : elle se suspend souvent la tête en bas aux branches. Elle mange des graines et de petits insectes." },
  { id: "charb", nom: "Mésange charbonnière", court: "M. charb.", taille: "environ 14 cm", poids: 18, sol: false, s: 1.1, dos: 0x6a8a6a, ventre: 0xf2d030, tete: 0x222222, joue: 0xffffff, bec: 0x222222, aile: 0x5a7a9a,
    indice: "la tête noire avec de grandes joues blanches, le ventre jaune avec une bande noire au milieu",
    fait: "C'est la plus grosse de nos mésanges. Elle attrape une graine, la tient entre ses pattes et la casse avec son bec." },
  { id: "rouge", nom: "Rouge-gorge", court: "Rouge-gorge", taille: "environ 14 cm", poids: 10, sol: true, s: 1.15, dos: 0x8a6a4a, ventre: 0xe8782a, tete: 0x8a6a4a, joue: 0xe8782a, bec: 0x222222, aile: 0x7a5a3a,
    indice: "le visage et la poitrine orange, le dos brun, un grand œil noir",
    fait: "Il chante même en hiver, pour garder son coin de jardin. Il vient souvent seul, et il aime fouiller par terre." },
  { id: "moineau", nom: "Moineau", court: "Moineau", taille: "environ 15 cm", poids: 28, sol: false, s: 1.15, dos: 0x8a6a4a, ventre: 0xcfc4b0, tete: 0x8a8a8a, joue: 0xd8d0c0, bec: 0x6a5a4a, aile: 0x7a5a3a,
    indice: "brun et gris, avec une tache noire sous le bec chez le mâle",
    fait: "Les moineaux vivent en petites bandes bruyantes, souvent près des maisons. Ils arrivent à plusieurs et repartent ensemble." },
  { id: "pinson", nom: "Pinson des arbres", court: "Pinson", taille: "environ 15 cm", poids: 12, sol: true, s: 1.15, dos: 0x8a6a4a, ventre: 0xe8a890, tete: 0x7a9ab0, joue: 0xe8a890, bec: 0xc8a8a0, aile: 0x6a5a4a,
    indice: "la poitrine rosée, la tête gris-bleu (chez le mâle) et deux barres blanches sur l'aile",
    fait: "Il picore surtout par terre, sous les arbres et sous la mangeoire, les graines qui tombent." },
  { id: "merle", nom: "Merle noir", court: "Merle", taille: "environ 25 cm", poids: 10, sol: true, s: 1.5, dos: 0x222222, ventre: 0x2a2a2a, tete: 0x222222, joue: null, bec: 0xf0a020, aile: 0x1a1a1a,
    indice: "tout noir avec un bec orange (le mâle) ; l'autre est brun foncé",
    fait: "C'est le plus gros des six. Il cherche surtout par terre, des vers, des baies, et passe sous la mangeoire." },
];
const ESP_ID = ESP.map(e => e.id);
const PAGES = [
  { id: "pourquoi", t: "Pourquoi compter les oiseaux ?", s: "Compter les oiseaux, c'est les regarder avec attention et noter ce qu'on voit. De vrais comptages d'oiseaux ont lieu en hiver : des personnes de tous âges observent leur jardin ou un parc et notent ce qu'elles voient. En réunissant tous ces chiffres, les scientifiques peuvent savoir comment vont les oiseaux : y en a-t-il plus ou moins que les années d'avant ?" },
  { id: "comment", t: "Comment bien compter ?", s: "Les oiseaux bougent, partent et reviennent : c'est difficile ! Dans le jeu, on coche chaque oiseau qui arrive. Pour un vrai comptage, on note plutôt le plus grand nombre d'oiseaux de la même espèce vus en même temps, pour ne pas compter deux fois le même. Et d'un jour à l'autre, ou d'un jardin à l'autre, les chiffres ne sont jamais pareils : c'est normal." },
  { id: "regles", t: "Les règles de la mangeoire", s: SECURITE + " Une mangeoire se nettoie souvent, et on la place loin des chats." },
];
const PAGES_ID = PAGES.map(p => p.id);

// ---------- petits outils ----------
function cp_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cp_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function cp_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function cp_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function cp_jour() { const a = cp_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function cp_heure() { const a = cp_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function cp_hiver() { return (cp_sauf(() => saisonActuelle()) || "") === "hiver"; }
function cp_jourOk() { const h = cp_heure(); return h >= HEURE_DEB && h < HEURE_FIN; }
function cp_reduit() { return cp_sauf(() => typeof mouvementsReduits === "function" && mouvementsReduits()) === true; }
function cp_esp(id) { return ESP.find(e => e.id === id); }
function cp_fus(g) { cp_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }

function cp_donnees() {
  const p = cp_partie(); if (!p) return null;
  let d = p.comptage;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.comptage = {};
  d.v = 1;
  d.n = entier(d.n, 0, 99999); d.der = (typeof d.der === "number" && isFinite(d.der)) ? Math.floor(d.der) : -1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (ESP_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  if (!d.expl || typeof d.expl !== "object" || Array.isArray(d.expl)) d.expl = {};
  for (const k of Object.keys(d.expl)) if (PAGES_ID.indexOf(k) < 0 || !d.expl[k]) delete d.expl[k]; else d.expl[k] = 1;
  const net = o => { const r = {}; for (const k of ESP_ID) r[k] = o && typeof o === "object" && !Array.isArray(o) ? entier(o[k], 0, 99) : 0; return r; };
  d.hist = (Array.isArray(d.hist) ? d.hist : []).filter(h => h && typeof h === "object" && typeof h.j === "number" && isFinite(h.j)).slice(-FICHE_MAX).map(h => ({ j: Math.floor(h.j), lieu: h.lieu === "refuge" ? "refuge" : "pre", vrai: net(h.vrai), coche: net(h.coche) }));
  if (d.pos && !(typeof d.pos === "object" && typeof d.pos.x === "number" && typeof d.pos.z === "number" && isFinite(d.pos.x) && isFinite(d.pos.z) && Math.abs(d.pos.x) < 5000 && Math.abs(d.pos.z) < 5000)) delete d.pos;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function comptageComplet(p) { try { return !!p && !!p.comptage && p.comptage.n >= 3; } catch (e) { return false; } }
function cp_donner(n) { const p = cp_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cp_sauf(() => majEquipe()); cp_sauf(() => sonEffet("piece")); } }
function cp_trophee() {
  let tro = ""; const p = cp_partie();
  cp_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function cp_page(id) { const d = cp_donnees(); if (d && !d.expl[id]) { d.expl[id] = 1; cp_sauf(() => sauver()); } }
function cp_fiche(id) { const d = cp_donnees(); if (d && !d.vues[id]) { d.vues[id] = 1; cp_sauf(() => sauver()); } }

// ---------- les dessins (SVG) ----------
function cp_svg(e, taille) {
  const j = e.joue ? "<ellipse cx='74' cy='46' rx='7' ry='5' fill='" + cp_css(e.joue) + "'/>" : "";
  let x = "";
  if (e.id === "bleue") x = "<path d='M66 38 L84 40' stroke='#222' stroke-width='2'/><path d='M40 52 Q52 46 62 56' stroke='" + cp_css(e.aile) + "' stroke-width='6' fill='none'/>";
  else if (e.id === "charb") x = "<path d='M60 52 L60 80' stroke='#222' stroke-width='4'/>";
  else if (e.id === "moineau") x = "<ellipse cx='77' cy='53' rx='5' ry='4' fill='#222'/>";
  else if (e.id === "pinson") x = "<path d='M38 56 L50 52 M44 62 L56 58' stroke='#fff' stroke-width='3'/>";
  else if (e.id === "merle") x = "<circle cx='76' cy='40' r='4.5' fill='none' stroke='#f0a020' stroke-width='1.5'/>";
  return "<svg width='" + taille + "' height='" + taille + "' viewBox='0 0 100 100' role='img' aria-label='" + esc(e.nom) + "'><path d='M12 58 L34 52 L34 66 Z' fill='" + cp_css(e.dos) + "'/><ellipse cx='52' cy='60' rx='26' ry='19' fill='" + cp_css(e.dos) + "'/>" +
    "<ellipse cx='56' cy='66' rx='20' ry='13' fill='" + cp_css(e.ventre) + "'/><circle cx='72' cy='42' r='14' fill='" + cp_css(e.tete) + "'/>" + j + x +
    "<circle cx='76' cy='40' r='2.4' fill='#111'/><path d='M85 42 L97 46 L85 50 Z' fill='" + cp_css(e.bec) + "'/><path d='M48 78 L46 91 M58 78 L60 91' stroke='#6a4a2a' stroke-width='2.5'/></svg>";
}
function cp_css(n) { return "#" + ("000000" + n.toString(16)).slice(-6); }

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function cp_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function cp_geo(k, f) { return GE[k] || (GE[k] = f()); }
function cp_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function cp_boite(w, h, d, c, x, y, z) { return cp_mesh(cp_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), cp_mat(c), x, y, z); }
function cp_cyl(r, h, c, x, y, z, seg) { return cp_mesh(cp_geo("c" + r + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(r, r, h, seg || 8, 1)), cp_mat(c), x, y, z); }
function cp_sph(r, c, x, y, z, sx, sy, sz) { const o = cp_mesh(cp_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), cp_mat(c), x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4a2c, CLAIR = 0xc09a5e, TOIT = 0x7a8c9a;

// un oiseau : un maillage (couleurs dans les sommets), il regarde vers +x ; base à y = 0
function cp_oiseau(e) {
  const g = new THREE.Group();
  g.add(cp_sph(0.1, e.dos, 0, 0.11, 0, 1.35, 1, 1));
  g.add(cp_sph(0.085, e.ventre, 0.03, 0.08, 0, 1.2, 0.9, 0.95));
  g.add(cp_sph(0.065, e.tete, 0.14, 0.2, 0));
  if (e.joue) { g.add(cp_sph(0.035, e.joue, 0.16, 0.18, 0.05)); g.add(cp_sph(0.035, e.joue, 0.16, 0.18, -0.05)); }
  const b = cp_mesh(cp_geo("cone", () => new THREE.ConeGeometry(0.02, 0.06, 5)), cp_mat(e.bec), 0.215, 0.195, 0); b.rotation.z = -Math.PI / 2; g.add(b);
  const q = cp_boite(0.17, 0.015, 0.06, e.dos, -0.2, 0.13, 0); q.rotation.z = 0.3; g.add(q);
  g.add(cp_boite(0.15, 0.025, 0.05, e.aile, -0.02, 0.13, 0.085)); g.add(cp_boite(0.15, 0.025, 0.05, e.aile, -0.02, 0.13, -0.085));
  g.add(cp_sph(0.014, 0x111111, 0.185, 0.225, 0.04)); g.add(cp_sph(0.014, 0x111111, 0.185, 0.225, -0.04));
  cp_fus(g);
  return g.children.find(o => o.isMesh) || g.children[0];
}

// ---------- l'étiquette ----------
function cp_etiquette(texte, w) {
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
function cp_fonduEtiquettes() {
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
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, spots: [], oiseaux: [], geos: {}, mat: null, hiverAff: null, duree: DUREE, alea: null };
let C = null;   // le comptage en cours : { spot, t, D, visites, vrai, coche, pile, fini, slots }

function cp_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = cp_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7]]) if (Math.abs(cp_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function cp_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  cp_sauf(() => ajoute(potagerEssais().pos)); cp_sauf(() => ajoute(pepiniereEssais().table));
  cp_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  cp_sauf(() => ajoute(fetesEssais().spot)); cp_sauf(() => ajoute(feucampEssais().pos)); cp_sauf(() => ajoute(etatRefuge().centre));
  cp_sauf(() => ajoute(fermeEssais().pos)); cp_sauf(() => ajoute(meteoEssais().pos)); cp_sauf(() => ajoute(nocturneEssais().pos)); cp_sauf(() => ajoute(solEssais().c));
  cp_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  cp_sauf(() => ajoute(mareEssais().pos));
  cp_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.moulin); ajoute(e.lampes); });
  cp_sauf(() => ajoute(atelierEssais().centre)); cp_sauf(() => ajoute(arbreEssais().pos));
  cp_sauf(() => { const b = biblioEssais(); ajoute(b.pos); ajoute(b.centre); });
  return L;
}
function cp_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const d = cp_donnees();
  if (d && d.pos && cp_libre(d.pos.x, d.pos.z, 3.2)) return { x: d.pos.x, z: d.pos.z, vil };   // même place après rechargement
  const autres = cp_autresLieux();
  for (const [r0, r1, ecart, rr] of [[16, 48, 11, 4.2], [14, 70, 8, 4.2], [14, 80, 5, 3.6]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.61 + 2.1, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart + 4)) continue;
      if (cp_libre(x, z, rr)) return { x, z, vil };
    }
  }
  return { x: vil.x + 20, z: vil.z - 20, vil };
}

// ---------- la mangeoire du village (le poteau-panneau reste toute l'année ; la mangeoire ne vient qu'en hiver) ----------
function cp_construire() {
  const b = cp_place(ME.monde), y0 = cp_sol(b.x, b.z);
  const d = cp_donnees(); if (d) d.pos = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10 };
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z);
  const fix = new THREE.Group();
  fix.add(cp_cyl(0.05, 1.3, BOIS2, 0, 0.65, 0)); fix.add(cp_cyl(0.22, 0.06, 0x7a6a50, 0, 0.03, 0, 10));
 
  cp_fus(fix); g.add(fix);
  const fe = new THREE.Group();
  fe.add(cp_boite(0.7, 0.05, 0.45, CLAIR, 0, 1.3, 0));
  fe.add(cp_boite(0.7, 0.1, 0.03, BOIS, 0, 1.36, 0.22)); fe.add(cp_boite(0.7, 0.1, 0.03, BOIS, 0, 1.36, -0.22));
  fe.add(cp_boite(0.03, 0.1, 0.45, BOIS, -0.34, 1.36, 0)); fe.add(cp_boite(0.03, 0.1, 0.45, BOIS, 0.34, 1.36, 0));
  for (let i = 0; i < 6; i++) fe.add(cp_sph(0.04, i % 2 ? 0x3a3a2a : 0xe0c850, -0.22 + i * 0.09, 1.34, (i % 3 - 1) * 0.1, 1.4, 0.6, 1));
  fe.add(cp_boite(0.04, 0.04, 0.6, BOIS2, -0.3, 1.65, 0)); fe.add(cp_boite(0.04, 0.04, 0.6, BOIS2, 0.3, 1.65, 0));
  fe.add(cp_boite(0.9, 0.04, 0.6, TOIT, 0, 1.97, 0));
  cp_fus(fe); g.add(fe);
  const et = cp_etiquette("Comptage des oiseaux", 3.0); et.position.set(0, 2.6, 0); g.add(et);
  ME.groupe.add(g);
  ME.spots.push({ id: "pre", x: b.x, z: b.z, y: y0, lieu: "pre", g, feeder: fe, nom: "la mangeoire du village" });
  const L = ME.monde.obstacles, n = L.length;
  cp_sauf(() => { ME.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 0.6 }]); ME.obs.push(L[n]); });
}
function cp_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  cp_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function cp_spotRefuge() {   // la seconde place : la mangeoire du jardin refuge, si elle est posée
  const p = cp_partie(); if (!p || !p.refuge || !p.refuge.pose || p.refuge.pose.mangeoire == null) return null;
  const e = cp_sauf(() => etatRefuge().emp);
  const m = Array.isArray(e) ? e.find(q => q && q.id === "mangeoire") : null;
  if (!m || !isFinite(m.x) || !isFinite(m.z)) return null;
  return { id: "refuge", x: m.x, z: m.z, y: cp_sol(m.x, m.z), lieu: "refuge", nom: "la mangeoire du jardin refuge" };
}
function cp_spotProche(p) {
  let s = null, dm = 4.6;
  const R = cp_spotRefuge(), L = ME.spots.slice(); if (R && cp_hiver()) L.push(R);
  for (const q of L) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < dm) { dm = d; s = q; } }
  return s;
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function cp_css_() {
  if (document.getElementById("cpt_css")) return;
  const s = document.createElement("style"); s.id = "cpt_css";
  s.textContent =
    "#cpt_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,8,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#cpt_boite{background:#fbf5e8;color:#2a2014;border-radius:16px;border:6px solid #4a78b0;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#cpt_boite h2{margin:0 0 8px;text-align:center}.cpt_p{margin:6px 0;line-height:1.45}.cpt_dom{background:#fff;border-left:6px solid #4a78b0;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".cpt_dom.cpt_no{border-left-color:#c07a00;background:#fff4dc}.cpt_dom.cpt_oui{border-left-color:#2a8a4a;background:#effaf0}.cpt_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #a8b8c8;padding:6px 0}.cpt_l>div{flex:1;min-width:0}.cpt_i{flex:none;width:56px;height:56px}" +
    ".cpt_s{font-size:.88em;opacity:.85;margin-top:2px}.cpt_ok{color:#1f6a2a;font-weight:700}" +
    ".cpt_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".cpt_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#cfe0f2;color:#10243c;text-align:center}" +
    ".cpt_b.cpt_v{background:#2f6aa8;color:#fff}.cpt_b.cpt_g{background:#6d7a86;color:#fff}.cpt_b[disabled]{opacity:.5;cursor:default}.cpt_b:focus{outline:3px solid #e8a020}" +
    ".cpt_t{width:100%;border-collapse:collapse;margin:6px 0}.cpt_t td,.cpt_t th{padding:4px 6px;border-bottom:1px dashed #a8b8c8;text-align:center}.cpt_t td:first-child,.cpt_t th:first-child{text-align:left}.cpt_t .cpt_eg{color:#1f6a2a;font-weight:700}" +
    ".cpt_gr{display:flex;gap:4px;align-items:flex-end;height:112px;margin:8px 0 0;border-bottom:2px solid #6d7a86}.cpt_gc{flex:1;display:flex;gap:2px;align-items:flex-end;justify-content:center;height:100%}" +
    ".cpt_bar{flex:1;max-width:22px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font-size:11px;font-weight:700;height:100%}.cpt_bar b{display:block;width:100%;border-radius:4px 4px 0 0;background:#2a8a4a}.cpt_bar.cpt_av b{background:#c08a30}" +
    ".cpt_ec{display:flex;gap:4px}.cpt_ec span{flex:1;text-align:center;font-size:11px;line-height:1.15;padding-top:2px}.cpt_leg{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:.88em;margin:6px 0}.cpt_leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:#2a8a4a}.cpt_leg i.cpt_av{background:#c08a30}" +
    ".cpt_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.cpt_pt i{width:12px;height:12px;border-radius:50%;background:#c8d4e0}.cpt_pt i.on{background:#2f6aa8}" +
    "#cpt_hud{position:fixed;left:8px;right:8px;bottom:8px;z-index:60;background:rgba(251,245,232,.97);color:#2a2014;border:4px solid #4a78b0;border-radius:14px;padding:8px;box-sizing:border-box;max-width:760px;margin:0 auto;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.45)}" +
    "#cpt_hud .cpt_h{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}#cpt_hud .cpt_h b{flex:1;min-width:120px;font-size:15px}#cpt_hud .cpt_pb{height:6px;background:#d8e2ec;border-radius:3px;margin-bottom:6px;overflow:hidden}#cpt_hud .cpt_pb i{display:block;height:100%;width:0;background:#2f6aa8}" +
    "#cpt_hud .cpt_gl{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#cpt_hud .cpt_e{font:inherit;border:2px solid #8aa8c8;background:#fff;border-radius:10px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;min-height:76px;color:#2a2014}#cpt_hud .cpt_e:active{background:#e0eefc}#cpt_hud .cpt_e:focus{outline:3px solid #e8a020}" +
    "#cpt_hud .cpt_e span{font-size:11px;line-height:1.1;text-align:center}#cpt_hud .cpt_e em{font-style:normal;font-weight:800;font-size:19px;line-height:1}#cpt_hud .cpt_hb{font:inherit;font-weight:700;border:0;border-radius:10px;padding:6px 10px;min-height:36px;background:#cfe0f2;color:#10243c;cursor:pointer}#cpt_hud .cpt_hb.cpt_g{background:#6d7a86;color:#fff}" +
    "@media (max-width:560px){#cpt_boite{padding:12px}#cpt_hud .cpt_gl{grid-template-columns:repeat(3,1fr)}#cpt_hud .cpt_e{min-height:64px;flex-direction:row;gap:4px;justify-content:center}#cpt_hud .cpt_e svg{width:32px;height:32px}#cpt_hud .cpt_e span{display:none}#cpt_hud .cpt_e em{font-size:22px}}" +
    "@media (max-height:480px){#cpt_hud{padding:6px 8px}#cpt_hud .cpt_h{margin-bottom:4px}#cpt_hud .cpt_pb{margin-bottom:4px}#cpt_hud .cpt_e{min-height:50px;flex-direction:row;gap:4px;justify-content:center;padding:2px}#cpt_hud .cpt_e svg{width:30px;height:30px}#cpt_hud .cpt_e span{display:none}#cpt_hud .cpt_e em{font-size:22px}}" +
    "#cpt_hud .cpt_con{margin:0 0 6px;font-size:13px;line-height:1.25}@media (max-height:480px){#cpt_hud .cpt_con{display:none}}" +
    "body.cpt_on #u_tact,body.cpt_on #invite,body.cpt_on #aide{display:none !important}";   // Codeur 154 : pendant le comptage, ni l'invite d'un autre lieu ni les commandes tactiles (menu.js remet #u_tact à « block » à chaque image) ne passent sous le tableau
  document.head.appendChild(s);
}
function cp_touches() { try { return touches; } catch (e) { return {}; } }
function cp_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  cp_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function cp_fenetre(titre, html, boutons, texteVoix, touchesF) {
  cp_css_();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  cp_sauf(() => { for (const k in cp_touches()) cp_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "cpt_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "cpt_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "cpt_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "cpt_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "cpt_b cpt_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "comptage" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "cpt_b cpt_g"; fer.id = "cpt_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", cp_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cp_fermer(); }
    else if (touchesF && touchesF[e.key]) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- la fenêtre d'accueil ----------
function cp_ouvrir(spot, message) {
  const d = cp_donnees(); if (!d) return;
  spot = spot || ME.spots[0];
  const jourOk = cp_jourOk(), hiver = cp_hiver();
  let h = "";
  if (message) h += "<p class='cpt_p cpt_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='cpt_dom cpt_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='cpt_p'>Ici, on compte les petits oiseaux qui viennent manger à " + esc(spot.nom) + ". Pendant une minute, regarde bien : à chaque oiseau qui arrive, touche son dessin dans le tableau. À la fin, on regarde ensemble ce qui est vraiment venu. Pas de note : on s'entraîne !</p>";
  if (!hiver) h += "<p class='cpt_dom cpt_no'>Les oiseaux ne viennent à la mangeoire qu'en hiver. Reviens en hiver pour un comptage !</p>";
  else if (!jourOk) h += "<p class='cpt_dom cpt_no'>Les oiseaux se couchent tôt. Reviens de jour, entre " + HEURE_DEB + " h et " + HEURE_FIN + " h !</p>";
  h += "<p class='cpt_p'>Comptages faits : <b>" + d.n + "</b> (récompense une fois par jour, trophée après 3)" + (comptageComplet(cp_partie()) ? " · 🏆 Comptage des oiseaux" : "") + "</p>";
  const b = [{ t: "Commencer le comptage", cl: "cpt_v", off: !(hiver && jourOk), f: () => cp_commencer(spot) },
    { t: "Les 6 oiseaux", cl: "", f: () => cp_fiches(0, spot) }, { t: "À quoi ça sert ?", cl: "", f: () => cp_expliquer(0, spot) }, { t: "Voir le carnet", cl: "cpt_g", f: () => cp_versCarnet() }];
  cp_fenetre("Le comptage des oiseaux", h, b, (message || "") + " Le comptage des oiseaux. Pendant une minute, regarde les oiseaux de la mangeoire et touche leur dessin quand ils arrivent. " + SECURITE + (!hiver ? " Reviens en hiver !" : ""),
    { "1": () => { if (hiver && jourOk) cp_commencer(spot); } });
}
function cp_versCarnet() {
  cp_fermer(); cp_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "comptage"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function cp_expliquer(i, spot) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  cp_page(P.id);
  let h = "<div class='cpt_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='cpt_dom'><b>" + esc(P.t) + "</b><p class='cpt_p'>" + esc(P.s) + "</p></div>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "cpt_g", f: () => cp_expliquer(i - 1, spot) });
  b.push(dernier ? { t: "Terminé", cl: "cpt_v", f: () => cp_ouvrir(spot) } : { t: "Suivant", cl: "cpt_v", f: () => cp_expliquer(i + 1, spot) });
  cp_fenetre("À quoi ça sert : " + (i + 1) + " sur " + PAGES.length, h, b, P.t + ". " + P.s, { "1": () => (dernier ? cp_ouvrir(spot) : cp_expliquer(i + 1, spot)) });
}
function cp_fiches(i, spot) {
  i = entier(i, 0, ESP.length - 1);
  const e = ESP[i]; cp_fiche(e.id);
  let h = "<div class='cpt_pt' aria-hidden='true'>" + ESP.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='cpt_l'><span class='cpt_i'>" + cp_svg(e, 56) + "</span><div><b>" + esc(e.nom) + "</b> · " + esc(e.taille) + "<div class='cpt_s'>On la reconnaît à : " + esc(e.indice) + ".</div></div></div>";
  h += "<p class='cpt_p'>" + esc(e.fait) + "</p><p class='cpt_p cpt_s'>" + (e.sol ? "Cet oiseau vient souvent par terre, sous la mangeoire." : "Cet oiseau vient volontiers sur la mangeoire.") + " Les oiseaux de la mangeoire sont comptés sans les déranger.</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "cpt_g", f: () => cp_fiches(i - 1, spot) });
  b.push(i < ESP.length - 1 ? { t: "Suivant", cl: "cpt_v", f: () => cp_fiches(i + 1, spot) } : { t: "Terminé", cl: "cpt_v", f: () => cp_ouvrir(spot) });
  cp_fenetre("Fiche " + (i + 1) + " sur " + ESP.length, h, b, e.nom + ", " + e.taille + ". On la reconnaît à : " + e.indice + ". " + e.fait, { "1": () => (i < ESP.length - 1 ? cp_fiches(i + 1, spot) : cp_ouvrir(spot)) });
}
function ouvrirComptage() { if (ME.pret && cp_partie()) cp_ouvrir(); }

// ---------- le comptage : visites d'oiseaux ----------
function cp_alea() { return ME.alea ? ME.alea() : Math.random(); }
function cp_tirer() {
  let tot = 0; for (const e of ESP) tot += e.poids;
  let r = cp_alea() * tot;
  for (const e of ESP) { r -= e.poids; if (r < 0) return e.id; }
  return ESP[0].id;
}
const SL = [[-0.22, -0.1], [0.22, -0.1], [-0.22, 0.12], [0.22, 0.12], [1.15, 0.75], [-1.25, -0.6]];   // 4 places sur la mangeoire, 2 par terre (par rapport au poteau)
function cp_planifier(D) {
  const N = Math.max(5, Math.round((14 + cp_alea() * 9) * D / 60)), V = [], libre = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < N; i++) V.push({ sp: cp_tirer(), t0: 1.2 + (D - 7) * ((i + cp_alea() * 0.9) / N), dur: (3.5 + cp_alea() * 4.5) * Math.min(1, D / 40 + 0.4), slot: -1, a: cp_alea() * 6.283, arr: false });
  V.sort((p, q) => p.t0 - q.t0);
  const R = [];
  for (const v of V) {
    const e = cp_esp(v.sp), pref = e.sol ? [4, 5, 0, 1, 2, 3] : [0, 1, 2, 3, 4, 5];
    let s = pref.find(k => libre[k] <= v.t0);
    if (s === undefined) { s = pref.reduce((a, k) => (libre[k] < libre[a] ? k : a), pref[0]); v.t0 = libre[s] + 0.2; }
    if (v.t0 > D - 4.5) continue;
    v.slot = s; libre[s] = v.t0 + v.dur + 2.6; R.push(v);
  }
  return R;
}
function cp_zero() { const r = {}; for (const k of ESP_ID) r[k] = 0; return r; }
function cp_commencer(spot) {
  if (C || !ME.pret || !cp_hiver() || !cp_jourOk()) return;
  const p = typeof joueur !== "undefined" ? joueur.position : null; if (!p) return;
  cp_fermer();
  // on se place à 3,4 m de la mangeoire, du côté où on était, en la regardant
  let dx = p.x - spot.x, dz = p.z - spot.z, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const px = spot.x + dx * 4.5, pz = spot.z + dz * 4.5;
  cp_sauf(() => { joueur.position.x = px; joueur.position.z = pz; joueur.position.y = sol(px, pz); });
  cp_sauf(() => { cap = Math.atan2(spot.x - px, spot.z - pz); });
  cp_sauf(() => { ME.vue = { pp: premierePersonne, inc: inclinaison }; premierePersonne = true; inclinaison = (window.innerHeight < 500 ? -0.34 : -0.2); joueur.visible = false; });   // on regarde à hauteur d'yeux : le corps du joueur ne cache pas la mangeoire
  C = { spot, t: 0, D: ME.duree, visites: cp_planifier(ME.duree), vrai: cp_zero(), coche: cp_zero(), pile: [], fini: false, aff: 0 };
  cp_hud();
}
function cp_clic(id) {
  if (!C || C.fini || ESP_ID.indexOf(id) < 0) return;
  if (C.coche[id] >= 99) return;
  C.coche[id]++; C.pile.push(id); cp_majHud(true);
}
function cp_annuler() {
  if (!C || !C.pile.length) return;
  const id = C.pile.pop(); if (C.coche[id] > 0) C.coche[id]--; cp_majHud(true);
}

// ---------- le tableau pendant le comptage ----------
let hud = null, cleHud = null, uTactAvant = null;
function cp_hud() {
  cp_css_();
  cp_sauf(() => document.body.classList.add("cpt_on")); hud = document.createElement("div"); hud.id = "cpt_hud"; hud.setAttribute("role", "group"); hud.setAttribute("aria-label", "Tableau du comptage");
  let h = "<div class='cpt_h'><b id='cpt_tps' role='timer'>Comptage : 1:00</b><button type='button' class='cpt_hb' id='cpt_ann'>↶ Annuler le dernier</button><button type='button' class='cpt_hb' id='cpt_fin'>J'ai fini</button><button type='button' class='cpt_hb cpt_g' id='cpt_stop'>Arrêter</button></div><div class='cpt_pb'><i id='cpt_pb'></i></div><p class='cpt_con'>" + (cp_sauf(() => typeof estTactile === "function" && estTactile()) ? "Touche un dessin à chaque oiseau qui arrive." : "Touche un dessin à chaque oiseau qui arrive (ou les touches 1 à 6).") + "</p><div class='cpt_gl'>";
  ESP.forEach((e, k) => { h += "<button type='button' class='cpt_e' data-e='" + e.id + "' aria-label='" + esc(e.nom) + " : touche pour ajouter 1 (touche " + (k + 1) + ")'>" + cp_svg(e, 40) + "<span>" + esc(e.court) + "</span><em id='cpt_n_" + e.id + "'>0</em></button>"; });
  hud.innerHTML = h + "</div>";
  hud.addEventListener("click", ev => {
    const bt = ev.target.closest("button"); if (!bt) return;
    if (bt.dataset.e) cp_clic(bt.dataset.e); else if (bt.id === "cpt_ann") cp_annuler(); else if (bt.id === "cpt_fin") cp_finir(true); else if (bt.id === "cpt_stop") cp_stopper("Comptage arrêté, ce n'est pas grave. On recommencera !");
    try { bt.blur(); } catch (e) { /* rien */ }
  });
  document.body.appendChild(hud);
  const ut = document.getElementById("u_tact"); if (ut) { uTactAvant = ut.style.display; ut.style.display = "none"; }
  cleHud = function (e) {
    if (!C) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cp_stopper("Comptage arrêté, ce n'est pas grave. On recommencera !"); }
    else if (/^[1-6]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); cp_clic(ESP[+e.key - 1].id); }
    else if (e.key === "Backspace" || e.key === "z" || e.key === "Z") { e.preventDefault(); e.stopPropagation(); cp_annuler(); }
    else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); cp_finir(true); }
  };
  window.addEventListener("keydown", cleHud, true);
  cp_majHud(true);
  }
function cp_majHud(force) {
  if (!hud || !C) return;
  for (const e of ESP) { const n = document.getElementById("cpt_n_" + e.id); if (n) n.textContent = C.coche[e.id]; }
  const r = Math.max(0, Math.ceil(C.D - C.t)), t = document.getElementById("cpt_tps");
  if (t) t.textContent = "Comptage : " + Math.floor(r / 60) + ":" + ("0" + (r % 60)).slice(-2) + " · " + C.pile.length + " coché" + (C.pile.length > 1 ? "s" : "");
  const pb = document.getElementById("cpt_pb"); if (pb) pb.style.width = Math.min(100, C.t / C.D * 100) + "%";
}
function cp_retirerHud() {
  cp_sauf(() => document.body.classList.remove("cpt_on"));
  if (cleHud) window.removeEventListener("keydown", cleHud, true);
  cleHud = null;
  if (hud) { hud.remove(); hud = null; }
  if (ME.vue) { const v = ME.vue; ME.vue = null; cp_sauf(() => { premierePersonne = v.pp; inclinaison = v.inc; joueur.visible = !v.pp; }); }
  const ut = document.getElementById("u_tact"); if (ut && uTactAvant !== null) ut.style.display = uTactAvant;
  uTactAvant = null;
  for (const o of ME.oiseaux) if (o) { o.visible = false; o.userData.v = null; }
}
function cp_stopper(msg) {
  if (!C) return;
  C = null; cp_retirerHud();
  cp_sauf(() => messageTemporaire(msg || "Comptage arrêté.", 4000));
}

// ---------- fin du comptage : comparaison, encouragements, graphique ----------
function cp_graphe(now, av) {   // barres par espèce : ce comptage (vert) et le comptage d'avant (orange)
  let max = 4; for (const e of ESP) max = Math.max(max, now[e.id] || 0, av ? av[e.id] || 0 : 0);
  const hb = v => Math.round(3 + (v / max) * 72);
  let h = "<div class='cpt_gr' role='img' aria-label='" + esc("Oiseaux par espèce. " + ESP.map(e => e.nom + " : " + (now[e.id] || 0) + (av ? ", avant : " + (av[e.id] || 0) : "")).join(" ; ")) + "'>";
  for (const e of ESP) {
    h += "<div class='cpt_gc'><div class='cpt_bar'><span>" + (now[e.id] || 0) + "</span><b style='height:" + hb(now[e.id] || 0) + "px'></b></div>";
    if (av) h += "<div class='cpt_bar cpt_av'><span>" + (av[e.id] || 0) + "</span><b style='height:" + hb(av[e.id] || 0) + "px'></b></div>";
    h += "</div>";
  }
  h += "</div><div class='cpt_ec' aria-hidden='true'>" + ESP.map(e => "<span>" + esc(e.court) + "</span>").join("") + "</div>";
  h += "<div class='cpt_leg'><span><i></i>Ce comptage (vraiment venus)</span>" + (av ? "<span><i class='cpt_av'></i>Le comptage d'avant</span>" : "") + "</div>";
  return h;
}
function cp_quand(j0, j1) { const n = j1 - j0; return n <= 0 ? "aujourd'hui" : n === 1 ? "hier" : "il y a " + n + " jours"; }
function cp_finir(tot) {
  if (!C) return;
  const c = C; C = null; cp_retirerHud();
  const d = cp_donnees(); if (!d) return;
  const jour = cp_jour(), complet = c.t >= c.D * 0.8;
  const avant = d.hist.length ? d.hist[d.hist.length - 1] : null;
  const totV = ESP_ID.reduce((s, k) => s + c.vrai[k], 0), totC = ESP_ID.reduce((s, k) => s + c.coche[k], 0);
  const ecart = ESP_ID.reduce((s, k) => s + Math.abs(c.vrai[k] - c.coche[k]), 0);
  if (totV > 0) {
    d.hist.push({ j: jour, lieu: c.spot.lieu, vrai: Object.assign({}, c.vrai), coche: Object.assign({}, c.coche) });
    d.hist = d.hist.slice(-FICHE_MAX);
    for (const k of ESP_ID) if (c.vrai[k] > 0) d.vues[k] = 1;
  }
  let rec = "";
  const premiere = complet && totV >= 3 && d.der !== jour;
  if (premiere) {
    d.der = jour; d.n++; cp_donner(PIECES); rec = " (+" + PIECES + " pièces)";
    cp_sauf(() => ajouterAuJournal("J'ai compté les oiseaux de la mangeoire en hiver."));
  }
  const tro = premiere ? cp_trophee() : "";
  cp_sauf(() => sauver());
  let enc;
  if (totV === 0) enc = "Aucun oiseau n'est venu cette fois : ça arrive, les oiseaux sont libres ! Tu peux réessayer plus tard.";
  else if (ecart === 0) enc = "Tout juste : ton tableau est parfait ! Quels yeux !";
  else if (ecart <= 3) enc = "Presque parfait ! Il y a juste un petit écart de " + ecart + ".";
  else enc = "Bravo d'avoir regardé si attentivement ! Compter des oiseaux qui bougent est difficile, même pour les grandes personnes. Ce n'est pas grave, tu peux recommencer.";
  let plus = "";
  const manque = ESP.filter(e => c.vrai[e.id] > c.coche[e.id]).sort((a, b) => (c.vrai[b.id] - c.coche[b.id]) - (c.vrai[a.id] - c.coche[a.id]))[0];
  if (manque && totV > 0 && ecart > 0) plus = " Il y a eu plus d'oiseaux de l'espèce « " + manque.nom + " » que dans ton tableau : regarde bien la fiche !";
  let h = "<p class='cpt_p cpt_ok' role='status'>" + esc(enc + plus) + "</p>";
  h += "<table class='cpt_t'><tr><th>Oiseau</th><th>Ton tableau</th><th>Vraiment venus</th></tr>" +
    ESP.map(e => "<tr><td>" + cp_svg(e, 28) + " " + esc(e.nom) + "</td><td>" + c.coche[e.id] + "</td><td" + (c.coche[e.id] === c.vrai[e.id] ? " class='cpt_eg'" : "") + ">" + c.vrai[e.id] + (c.coche[e.id] === c.vrai[e.id] ? " ✔" : "") + "</td></tr>").join("") +
    "<tr><th>Total</th><th>" + totC + "</th><th>" + totV + "</th></tr></table>";
  if (totV > 0) {
    h += "<h3 style='margin:10px 0 0'>" + (avant ? "Avec le comptage d'avant (" + cp_quand(avant.j, jour) + ")" : "Le graphique de ce comptage") + "</h3>";
    h += cp_graphe(c.vrai, avant ? avant.vrai : null);
    h += avant ? "<p class='cpt_p cpt_s'>D'un comptage à l'autre, les chiffres changent : les oiseaux vont et viennent, et c'est pour ça que les scientifiques comptent souvent, au même endroit.</p>" : "<p class='cpt_p cpt_s'>C'est ton premier comptage : il sert de point de départ. Reviens un autre jour pour comparer !</p>";
  }
  if (premiere) h += "<p class='cpt_p cpt_ok'>Comptage fini ! Récompense du jour" + esc(rec) + "." + esc(tro) + "</p>";
  else if (totV > 0) h += "<p class='cpt_p cpt_s'>" + (d.der === jour ? "Tu as déjà eu la récompense du jour : celui-ci est un entraînement, bien joué !" : "Pour la récompense, va jusqu'au bout de la minute avec au moins 3 oiseaux.") + "</p>";
  const spot = c.spot;
  cp_fenetre("Le comptage est fini !", h, [{ t: "Refaire un comptage", cl: "cpt_v", off: !(cp_hiver() && cp_jourOk()), f: () => cp_commencer(spot) }, { t: "Les fiches", f: () => cp_fiches(0, spot) }, { t: "Voir le carnet", cl: "cpt_g", f: () => cp_versCarnet() }],
    enc + plus + " Tu as noté " + totC + " oiseaux, et il en est vraiment venu " + totV + "." + (premiere ? " Récompense du jour" + rec + "." : ""), { "1": () => cp_commencer(spot) });
}

// ---------- les oiseaux à l'écran ----------
function cp_geoEsp(id) {
  if (ME.geos[id]) return ME.geos[id];
  const m = cp_oiseau(cp_esp(id)); ME.geos[id] = m.geometry; if (!ME.mat) ME.mat = m.material;
  return ME.geos[id];
}
function cp_slotOiseau(k) {
  if (ME.oiseaux[k]) return ME.oiseaux[k];
  cp_geoEsp(ESP[0].id);
  const o = new THREE.Mesh(ME.geos[ESP[0].id], ME.mat); o.visible = false; o.frustumCulled = false;
  ME.groupe.add(o); ME.oiseaux[k] = o; return o;
}
function cp_pos(c, v, t, out) {   // position (x, y, z) et cap de l'oiseau de la visite v à l'instant t
  const sp = c.spot, s = SL[v.slot], cx = sp.x + s[0], cz = sp.z + s[1];
  const cy = v.slot < 4 ? sp.y + 1.35 : cp_sol(cx, cz);
  const dir = v.slot < 4 ? (v.a > 3.14 ? 0 : Math.PI) : Math.atan2(-(sp.z - cz), sp.x - cx);   // sur la mangeoire : tourné vers un côté ; par terre : vers le poteau
  const red = cp_reduit(), age = t - v.t0, fin = v.dur + 1.2;
  let x = cx, y = cy, z = cz, mode = 0;
  if (age < 1.2 && !red) { const e = age / 1.2, ee = e * e * (3 - 2 * e); x = cx + Math.cos(v.a) * 6 * (1 - ee); z = cz + Math.sin(v.a) * 6 * (1 - ee); y = cy + 2.2 * (1 - ee) + Math.sin(Math.PI * ee) * 0.35; mode = 1; }
  else if (age > fin && !red) { const e = Math.min(1, (age - fin) / 1.2), ee = e * e; x = cx - Math.cos(v.a) * 7 * ee; z = cz - Math.sin(v.a) * 7 * ee; y = cy + 2.4 * ee; mode = 2; }
  else if (!red && age > 1.2) { const hop = Math.sin(age * 3.1 + v.a * 5); if (hop > 0.93) y += (hop - 0.93) * 1.2; }
  out.x = x; out.y = y; out.z = z; out.cap = mode === 1 ? Math.atan2(-(cz - z), cx - x) : mode === 2 ? Math.atan2(cz - z, x - cx) : dir + (red ? 0 : Math.sin(age * 1.7 + v.a * 3) * 0.25); out.vol = mode;
}
const PT = { x: 0, y: 0, z: 0, cap: 0, vol: 0 };
function cp_majOiseaux(dt, jp) {
  const c = C; if (!c) return;
  c.t += dt;
  const proche = Math.hypot(jp.x - c.spot.x, jp.z - c.spot.z) < 30;
  for (const v of c.visites) {
    const age = c.t - v.t0, fin = v.dur + 1.2 + 1.2;
    if (!v.arr && age >= 0) { v.arr = true; c.vrai[v.sp]++; }
    const o = cp_slotOiseau(v.slot);
    // un seul oiseau par place : celui dont la visite est en cours
    if (age >= 0 && age <= fin) {
      if (o.userData.v !== v) { o.userData.v = v; o.geometry = cp_geoEsp(v.sp); const e = cp_esp(v.sp); o.scale.setScalar(e.s * 1.2); }
      cp_pos(c, v, c.t, PT);
      o.position.set(PT.x, PT.y, PT.z); o.rotation.y = PT.cap; o.scale.y = (PT.vol && proche) ? cp_esp(v.sp).s * 1.2 * (1 + Math.sin(c.t * 34) * 0.12) : cp_esp(v.sp).s * 1.2;
      o.visible = true;
    } else if (o.userData.v === v) { o.visible = false; o.userData.v = null; }
  }
  if (c.t >= c.D) cp_finir(false);
}

// ---------- l'invite « Appuie sur E » ----------
function comptageProche(p) {
  if (!ME.pret || !p || !cp_partie() || C) return null;
  const s = cp_spotProche(p); if (!s) return null;
  if (!cp_hiver()) return { texte: "Le comptage des oiseaux est un jeu d'hiver : appuie sur E pour savoir pourquoi, et reviens en hiver !", faire: () => cp_sauf(() => messageTemporaire("La mangeoire revient en hiver. Reviens alors compter les oiseaux !", 3500)) };
  if (!cp_jourOk()) return { texte: "Les oiseaux se couchent tôt. Reviens de jour, entre 8 h et 17 h, pour les compter !", faire: () => cp_sauf(() => messageTemporaire("Les oiseaux se couchent tôt : reviens de jour !", 3000)) };
  return { texte: "Appuie sur E pour compter les oiseaux de la mangeoire", faire: () => cp_ouvrir(s) };
}

// ---------- chaque image ----------
function majComptage(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = cp_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; if (C) cp_stopper("Comptage arrêté."); }
  if (C) {
    if (Math.hypot(jp.x - C.spot.x, jp.z - C.spot.z) > RAYON_STOP) { cp_stopper("Tu es trop loin : comptage arrêté, ce n'est pas grave."); }
    else if (!cp_hiver()) cp_stopper("L'hiver est fini : comptage arrêté.");
    else if (typeof etat === "undefined" || etat === "pre") { cp_majOiseaux(Math.min(dt, 0.1), jp); if (C) { C.aff += dt; if (C.aff > 0.25) { C.aff = 0; cp_majHud(); } } }
  }
  ME.dernier += dt;
  if (ME.dernier >= 1) {
    ME.dernier = 0;
    const s = ME.spots[0], d = s ? Math.hypot(jp.x - s.x, jp.z - s.z) : 9999, h = cp_hiver();
    if (s) { s.g.visible = d < 170; s.feeder.visible = h; }
    ME.hiverAff = h;
    cp_fonduEtiquettes();
  }
}

function construireComptage(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (C) { C = null; cp_retirerHud(); }
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.spots = []; ME.oiseaux = []; ME.laPartie = null; ME.hiverAff = null;
  cp_sauf(() => cp_construire());
  cp_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  ME.pret = true;
}

// ---------- l'onglet « Comptage » du carnet ----------
function comptageHtml() {
  const d = cp_donnees();
  let h = "<div id='cpt_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🐦 Le comptage des oiseaux</h3><button type='button' class='k_btn' onclick='comptageEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le comptage apparaît quand une partie est lancée.</p></div>";
  h += "<p>En hiver, de " + HEURE_DEB + " h à " + HEURE_FIN + " h, une mangeoire t'attend près du village du pré (et une autre au jardin refuge si tu y as posé la mangeoire). " + esc(SECURITE) + "</p>";
  if (!cp_hiver()) h += "<p><i>Ce n'est pas l'hiver : la mangeoire n'est pas là. Reviens en hiver pour compter les oiseaux !</i></p>";
  h += "<p>Comptages avec récompense : <b>" + d.n + "</b> (trophée après 3)" + (comptageComplet(cp_partie()) ? " · 🏆 Trophée « Comptage des oiseaux »" : "") + "</p>";
  const L = d.hist.slice().reverse();
  if (L.length) {
    h += "<h4 style='margin:14px 0 2px'>Mes comptages</h4>";
    L.slice(0, 4).forEach((c, i) => {
      const av = L[i + 1], tv = ESP_ID.reduce((s, k) => s + c.vrai[k], 0), tc = ESP_ID.reduce((s, k) => s + c.coche[k], 0);
      h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a8b8c8'><b>Jour " + (c.j + 1) + "</b>" + (c.lieu === "refuge" ? " (jardin refuge)" : "") + " : " + tv + " oiseaux vraiment venus, " + tc + " dans ton tableau." + cp_graphe(c.vrai, av ? av.vrai : null) + "</div>";
    });
  } else h += "<p>Pas encore de comptage : va à la mangeoire en hiver, de jour, et appuie sur E.</p>";
  h += "<h4 style='margin:14px 0 2px'>Les 6 oiseaux de la mangeoire</h4>";
  for (const e of ESP) {
    if (d.vues[e.id]) h += "<div class='cpt_l' style='display:flex;gap:10px;align-items:center;border-top:1px dashed #a8b8c8;padding:8px 0'><span style='flex:none;width:56px'>" + cp_svg(e, 56) + "</span><div><b>" + esc(e.nom) + "</b> (" + esc(e.taille) + ")<br>On la reconnaît à : " + esc(e.indice) + ".<br>" + esc(e.fait) + "</div></div>";
    else h += "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : lis les fiches à la mangeoire, ou compte tous les oiseaux qui viennent.</div>";
  }
  h += "<h4 style='margin:14px 0 2px'>À quoi ça sert ?</h4>";
  PAGES.forEach(P => { h += d.expl[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a8b8c8'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : choisis « À quoi ça sert ? » à la mangeoire.</div>"; });
  return h + "</div>";
}
function comptageEcouter() { cp_sauf(() => { const el = document.getElementById("cpt_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "comptage" }); }); }

function comptageEssais() {
  const d = cp_donnees();
  return { pret: ME.pret, spots: ME.spots.map(s => ({ id: s.id, x: s.x, z: s.z, y: s.y })), obstacles: ME.obs.length, donnees: d, fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    feeder: ME.spots[0] ? ME.spots[0].feeder.visible : null, etat: () => C, hud: () => !!hud, vue: () => ME.vue, visibles: () => ME.oiseaux.filter(o => o.visible).length, oiseaux: ME.oiseaux,
    duree: v => { if (v) ME.duree = v; return ME.duree; }, alea: f => { ME.alea = f; }, ouvrir: cp_ouvrir, commencer: cp_commencer, clic: cp_clic, annuler: cp_annuler, finir: cp_finir, stopper: cp_stopper,
    expliquer: cp_expliquer, fiches: cp_fiches, proche: comptageProche, refuge: cp_spotRefuge, ESP, svg: cp_svg, graphe: cp_graphe, planifier: cp_planifier, majOiseaux: cp_majOiseaux, pos: cp_pos };
}

window.construireComptage = construireComptage; window.majComptage = majComptage; window.comptageProche = comptageProche; window.ouvrirComptage = ouvrirComptage;
window.comptageHtml = comptageHtml; window.comptageEcouter = comptageEcouter; window.comptageComplet = comptageComplet; window.comptageEssais = comptageEssais; window.comptageRetirerObstacles = cp_retirerObstacles;
})();
