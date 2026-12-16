// arbre.js : LE GRAND CHÊNE DU VILLAGE (A-FAIRE, Codeur 147).
// Un très vieux chêne près du village du pré. Son aspect suit la saison du jeu : bourgeons et chatons au printemps, feuillage vert en été, feuilles dorées et glands en automne,
// branches nues en hiver. Touche E : observer le chêne de la saison (fiche + « Le savais-tu ? ») et la noter dans le carnet (page « Le chêne au fil des saisons » : un petit
// dessin par saison vue). « Faire le tour du tronc » : combien d'enfants bras tendus (environ 5), et une estimation PRUDENTE de l'âge (l'âge d'un arbre ne se devine qu'à peu près).
// Habitants à repérer selon la saison : écureuil roux, geai des chênes, pic épeiche, lichens, insectes.
// SÉCURITÉ : on ne grimpe pas dans l'arbre, on n'arrache pas l'écorce, on ne mange pas les glands, on ne dérange pas les animaux.
// LÉGER : un maillage pour le tronc, les branches et les lichens, un maillage de feuillage par saison (un seul visible), 3 petits animaux (un maillage chacun), 1 étiquette.
//   Écureuil et pic animés seulement de près (moins de 30 m) et jamais avec « Réduire les mouvements ».
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireArbre(scene, monde) ; majArbre(dt, t, joueurPos) ; arbreProche(p) -> null ou { texte, faire } ; ouvrirArbre()
//   arbreHtml() / arbreEcouter() : onglet « Chêne » du carnet ; arbreComplet(partie) : trophée ; arbreRetirerObstacles() ; arbreEssais()
// DONNÉES : partie.arbre = { v, saisons: { printemps|été|automne|hiver : jour où la saison a été notée }, tour (0/1 : tour du tronc fait), hab: { ecureuil, geai, pic, lichens, insectes : 1 }, bravo }.
//   Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const SAISONS = ["printemps", "été", "automne", "hiver"];
const PIECES_SAISON = 5, PIECES_TOUR = 10, PIECES_HAB = 2;
const TOUR_M = 6.5, ENFANT_M = 1.3;   // tour du tronc ~ 6,5 m = 5 enfants bras tendus (~ 1,30 m chacun)
const SECURITE = "On ne grimpe pas dans l'arbre, on n'arrache pas l'écorce, on ne mange pas les glands et on ne dérange pas les animaux : on regarde de loin, doucement.";
const ICONE = { printemps: "🌱", "été": "🌳", automne: "🍂", hiver: "❄️" };
const FICHES = {
  printemps: { t: "Le chêne au printemps", s: "Les bourgeons se sont ouverts : de toutes petites feuilles tendres, vert clair, sortent des rameaux. Regarde les chatons, ces longues fleurs jaune-vert qui pendent et dansent au vent : ce sont les fleurs mâles, pleines de pollen. Le chêne a aussi de minuscules fleurs femelles, sur le même arbre. C'est à l'automne que les fleurs femelles deviennent des glands.",
    k: "Sur un seul grand chêne vivent des centaines d'espèces d'insectes. Les chenilles mangent les jeunes feuilles, et les oiseaux, comme les mésanges, les ramassent pour nourrir leurs petits : le chêne nourrit toute une petite communauté." },
  "été": { t: "Le chêne en été", s: "Le feuillage est épais et d'un beau vert foncé. Sous le grand chêne, on est à l'ombre et il fait plus frais. Les feuilles prennent la lumière du soleil pour fabriquer la nourriture de l'arbre, et elles rejettent de la vapeur d'eau dans l'air. Sur les feuilles et les rameaux, tu peux voir de petites boules brunes : ce sont des galles, fabriquées autour d'une minuscule larve d'insecte.",
    k: "Un grand arbre comme celui-ci boit beaucoup : il envoie dans l'air des dizaines de litres d'eau par jour, et même plus par temps chaud. Ses racines vont chercher l'eau très loin dans la terre." },
  automne: { t: "Le chêne en automne", s: "Les feuilles deviennent dorées, orange puis brunes, et beaucoup tombent doucement sur le sol. Chez certains chênes, des feuilles sèches restent accrochées une bonne partie de l'hiver. Les glands sont mûrs : ce sont les fruits du chêne, chacun avec sa petite cupule, comme un chapeau. Ils tombent aussi. On ne les mange pas : crus, ils sont amers et peuvent rendre malade. Ils sont le repas de l'écureuil, du geai et de bien d'autres animaux.",
    k: "Un chêne ne fait ses premiers glands qu'après plusieurs dizaines d'années. Certaines années il y en a énormément, d'autres presque pas. Un gland oublié par un geai ou un écureuil, dans un bon coin, peut devenir un nouveau chêne !" },
  hiver: { t: "Le chêne en hiver", s: "Les branches sont presque nues (parfois quelques feuilles sèches restent accrochées) : on voit toute la forme de l'arbre, avec son tronc épais et ses grosses branches tordues. L'arbre perd ses feuilles pour passer l'hiver en économisant l'eau et l'énergie : il se repose. Sur l'écorce, on voit mieux les lichens, ces petites taches grises, vertes ou jaunes.",
    k: "Même sans feuilles, le chêne est bien vivant : les bourgeons de l'année prochaine sont déjà là, tout petits et bien fermés au bout des rameaux. Et son bois est si dur et solide qu'on en fait depuis longtemps des poutres, des tonneaux, des meubles." },
};
const HABITANTS = [
  { id: "ecureuil", nom: "L'écureuil roux", i: "🐿️", sais: SAISONS, indice: "",
    s: "L'écureuil roux grimpe très bien et saute de branche en branche, sa grande queue l'aide à garder l'équilibre. Il ne dort pas tout l'hiver : il sort chercher ses provisions. Il enterre des noisettes et des glands un peu partout, et il en oublie quelques-uns. Il se fabrique un nid rond de brindilles et de feuilles, dans une fourche de l'arbre." },
  { id: "geai", nom: "Le geai des chênes", i: "🐦", sais: ["automne", "hiver"], indice: "Le geai vient surtout quand les glands sont mûrs : reviens en automne ou en hiver.",
    s: "Le geai des chênes est un oiseau rose-brun avec une jolie tache bleue rayée sur l'aile. Il crie très fort, d'une voix rauque. En automne, il ramasse des glands et les cache dans le sol, pour les retrouver en hiver : il en cache des centaines, parfois des milliers. Il en oublie beaucoup, et certains deviennent de nouveaux petits chênes." },
  { id: "pic", nom: "Le pic épeiche", i: "🪶", sais: ["printemps", "hiver"], indice: "Le pic tambourine surtout au printemps et cherche à manger en hiver.",
    s: "Le pic épeiche est noir et blanc, avec du rouge sous la queue. Il s'accroche au tronc avec ses griffes et sa queue raide. Au printemps, il frappe très vite sur une branche sèche : toc-toc-toc-toc ! C'est sa façon de dire « ici, c'est chez moi ». En hiver, il cherche les insectes cachés sous l'écorce avec son bec et sa longue langue. Il creuse aussi son nid dans le bois." },
  { id: "lichens", nom: "Les lichens", i: "🟢", sais: SAISONS, indice: "",
    s: "Les lichens sont les taches grises, vertes ou jaunes sur l'écorce. Ce n'est pas une plante : c'est un champignon et une algue qui vivent ensemble et s'entraident. Ils poussent très lentement, de quelques millimètres par an, et ils ne font aucun mal à l'arbre. Beaucoup de lichens aiment l'air propre. On ne les arrache pas : ils mettent des années à revenir." },
  { id: "insectes", nom: "Les insectes du chêne", i: "🐛", sais: SAISONS, indice: "",
    s: "Le chêne est une vraie maison pour les insectes. Au printemps, des chenilles mangent les jeunes feuilles. En été et en automne, on voit des galles : de petites boules brunes fabriquées autour d'une minuscule larve. Dans le vieux bois vit la grosse larve du lucane cerf-volant, un gros scarabée. En hiver, les insectes se cachent sous l'écorce et dans les fentes : on ne les voit presque pas, et on ne soulève pas l'écorce pour les chercher !" },
];
const HAB_IDS = HABITANTS.map(h => h.id);
const HAB_PAR = {}; HABITANTS.forEach(h => { HAB_PAR[h.id] = h; });
const NOMS_HAB_SAISON = { insectes: { printemps: "des chenilles sur les jeunes feuilles", "été": "des galles brunes sur les rameaux", automne: "des galles brunes sur les rameaux", hiver: "cachés sous l'écorce" } };

// ---------- petits outils ----------
function ar_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ar_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ar_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ar_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function ar_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function ar_jour() { const a = ar_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
let FORCE = null;
function ar_saison() {
  if (FORCE) return FORCE;
  const a = ar_amb(); const s = (a && ar_sauf(() => a.saisonNom())) || ar_sauf(() => saisonActuelle()) || "printemps";
  return SAISONS.indexOf(s) >= 0 ? s : "printemps";
}
function ar_donnees() {
  const p = ar_partie(); if (!p) return null;
  let d = p.arbre;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.arbre = {};
  d.v = 1;
  const s0 = d.saisons && typeof d.saisons === "object" && !Array.isArray(d.saisons) ? d.saisons : {}, s1 = {};
  for (const k of SAISONS) if (s0[k] !== undefined && s0[k] !== null && s0[k] !== false && isFinite(+s0[k])) s1[k] = entier(s0[k], 0, 99999999);
  d.saisons = s1;
  const h0 = d.hab && typeof d.hab === "object" && !Array.isArray(d.hab) ? d.hab : {}, h1 = {};
  for (const k of HAB_IDS) if (h0[k]) h1[k] = 1;
  d.hab = h1;
  d.tour = d.tour ? 1 : 0; d.bravo = d.bravo ? 1 : 0;
  if (d.pos && typeof d.pos === "object" && isFinite(d.pos.x) && isFinite(d.pos.z) && Math.abs(d.pos.x) < 5000 && Math.abs(d.pos.z) < 5000) d.pos = { x: +d.pos.x, z: +d.pos.z }; else delete d.pos;
  return d;
}
function ar_nbSaisons(d) { return d ? SAISONS.filter(s => d.saisons[s] !== undefined).length : 0; }
function arbreComplet(p) { try { return !!p && !!p.arbre && !!p.arbre.saisons && SAISONS.every(s => p.arbre.saisons[s] !== undefined && p.arbre.saisons[s] !== null && p.arbre.saisons[s] !== false); } catch (e) { return false; } }
function ar_donner(n) { const p = ar_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ar_sauf(() => majEquipe()); ar_sauf(() => sonEffet("piece")); } }
function ar_trophee() {
  let tro = ""; const p = ar_partie();
  ar_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function ar_age() {   // estimation PRUDENTE : environ 2 à 3 cm de tour par an quand l'arbre pousse à l'aise
  const cm = TOUR_M * 100;
  return { min: Math.round(cm / 3 / 10) * 10, max: Math.round(cm / 2 / 10) * 10 };
}
function ar_texteAge() {
  const a = ar_age();
  return "Un chêne qui pousse à l'aise gagne en moyenne 2 à 3 centimètres de tour de tronc par an. Le tour de ce chêne fait environ " + TOUR_M.toString().replace(".", ",") + " mètres, soit " + Math.round(TOUR_M * 100) + " centimètres. En divisant, on trouve à peu près " + a.min + " à " + a.max + " ans. Ce n'est qu'une estimation : un arbre qui a beaucoup d'eau et de bonne terre grossit plus vite, un arbre qui a eu des années dures grossit moins. Pour connaître l'âge exact, il faudrait compter les cernes d'un tronc coupé, et on ne coupe pas ce chêne !";
}

// ---------- fusion de petits morceaux en un seul maillage (couleurs dans les sommets) ----------
function ar_rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ar_h(x, y, z, s) { const q = Math.sin(x * (12.9898 + s) + y * (78.233 - s) + z * (37.719 + s * 2)) * 43758.5453; return q - Math.floor(q); }
const F_V = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], F_A = new THREE.Vector3(), F_B = new THREE.Vector3(), F_N = new THREE.Vector3();
function F_nouveau() { return { p: [], n: [], c: [] }; }
function F_ajoute(F, geo, m, hex, o) {
  o = o || {};
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
  const nm = new THREE.Matrix3().getNormalMatrix(m), base = new THREE.Color(hex), rnd = o.rnd || Math.random, jit = o.jit || 0, vr = o.vr || 0, plat = !!o.plat;
  for (let i = 0; i + 2 < P.count; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = F_V[k].fromBufferAttribute(P, i + k);
      if (jit) { const x = v.x, y = v.y, z = v.z; v.x += (ar_h(x, y, z, 0) - 0.5) * jit; v.y += (ar_h(x, y, z, 1) - 0.5) * jit; v.z += (ar_h(x, y, z, 2) - 0.5) * jit; }
      v.applyMatrix4(m);
    }
    F_A.subVectors(F_V[1], F_V[0]); F_B.subVectors(F_V[2], F_V[0]); F_N.crossVectors(F_A, F_B).normalize();
    const f = 1 + (vr ? (rnd() - 0.5) * vr : 0), r = Math.min(1, base.r * f), gg = Math.min(1, base.g * f), b = Math.min(1, base.b * f);
    for (let k = 0; k < 3; k++) {
      F.p.push(F_V[k].x, F_V[k].y, F_V[k].z);
      if (plat || !N) F.n.push(F_N.x, F_N.y, F_N.z); else { const q = new THREE.Vector3().fromBufferAttribute(N, i + k).applyMatrix3(nm).normalize(); F.n.push(q.x, q.y, q.z); }
      F.c.push(r, gg, b);
    }
  }
  if (g !== geo) g.dispose();
}
let MAT_FUS = null;
function F_maillage(F) {
  const ge = new THREE.BufferGeometry();
  ge.setAttribute("position", new THREE.Float32BufferAttribute(F.p, 3));
  ge.setAttribute("normal", new THREE.Float32BufferAttribute(F.n, 3));
  ge.setAttribute("color", new THREE.Float32BufferAttribute(F.c, 3));
  ge.computeBoundingSphere();
  const m = new THREE.Mesh(ge, MAT_FUS || (MAT_FUS = new THREE.MeshLambertMaterial({ vertexColors: true })));
  m.matrixAutoUpdate = false; m.updateMatrix();
  return m;
}
const GEO = {};
function ar_geo(k, f) { return GEO[k] || (GEO[k] = f()); }
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), PS = new THREE.Vector3(), SC = new THREE.Vector3(), YU = new THREE.Vector3(0, 1, 0);
function ar_matrice(x, y, z, sx, sy, sz, rx, ry, rz) { QT.setFromEuler(EU.set(rx || 0, ry || 0, rz || 0, "YXZ")); return M4.clone().compose(PS.set(x, y, z), QT, SC.set(sx, sy, sz)); }
function ar_bloc(F, hex, x, y, z, sx, sy, sz, o, rx, ry, rz, detail) {   // petit volume arrondi (icosaèdre, facettes)
  F_ajoute(F, ar_geo("ico" + (detail === 0 ? 0 : 1), () => new THREE.IcosahedronGeometry(1, detail === 0 ? 0 : 1)), ar_matrice(x, y, z, sx, sy, sz, rx, ry, rz), hex, o);
}
function ar_boite(F, hex, x, y, z, sx, sy, sz, o, rx, ry, rz) { F_ajoute(F, ar_geo("box", () => new THREE.BoxGeometry(1, 1, 1)), ar_matrice(x, y, z, sx, sy, sz, rx, ry, rz), hex, o); }
function ar_tige(F, a, b, r0, r1, hex, o) {   // un tronc de cône entre deux points
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 0.01;
  const q = new THREE.Quaternion().setFromUnitVectors(YU, new THREE.Vector3(dx / L, dy / L, dz / L));
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1));
  const g = new THREE.CylinderGeometry(r1, r0, L, 6, 1, false);
  F_ajoute(F, g, m, hex, o); g.dispose();
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, pos: null, y0: 0, vil: null, angV: 0,
  base: null, gSai: {}, gEcu: null, gGeai: null, gPic: null, saisonAff: "", t: 0, pan: null, limbes: [] };
const ECART = 16;

function ar_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 10 || Math.abs(z) > m.taille - 10) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 5 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = ar_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]]) if (Math.abs(ar_sol(x + dx, z + dz) - h0) > 0.5) return false;
  return true;
}
function ar_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  ar_sauf(() => ajoute(potagerEssais().pos)); ar_sauf(() => ajoute(pepiniereEssais().table));
  ar_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  ar_sauf(() => ajoute(fetesEssais().spot)); ar_sauf(() => ajoute(feucampEssais().pos)); ar_sauf(() => ajoute(etatRefuge().centre));
  ar_sauf(() => ajoute(fermeEssais().pos)); ar_sauf(() => ajoute(meteoEssais().pos)); ar_sauf(() => ajoute(nocturneEssais().pos)); ar_sauf(() => ajoute(solEssais().c));
  ar_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  ar_sauf(() => ajoute(mareEssais().pos));
  ar_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.moulin); ajoute(e.lampes); });
  ar_sauf(() => { const a = atelierEssais(); ajoute(a.centre); ajoute(a.banc); ajoute(a.pos); });
  return L;
}
function ar_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  ME.vil = { x: vil.x, z: vil.z };
  const autres = ar_autresLieux();
  for (const [libre, r0, r1, ecart] of [[9, 22, 60, ECART], [7, 20, 80, 12], [5, 16, 100, 8]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.43 + 1.1, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart)) continue;
      if (ar_libre(x, z, libre)) return { x, z };
    }
  }
  return { x: vil.x - 30, z: vil.z + 26 };
}

// ---------- construction du chêne ----------
const ECORCE = 0x6b5640, ECORCE_FONCEE = 0x4e3d2d, RAMEAU = 0x5a4634;
function ar_construire() {
  // la place est gardée dans la sauvegarde : le chêne ne bouge pas d'une ouverture à l'autre
  const dd = ar_donnees(); let b = null;
  if (dd && dd.pos && ar_libre(dd.pos.x, dd.pos.z, 4)) { b = { x: dd.pos.x, z: dd.pos.z }; ME.vil = { x: 0, z: -3 }; ar_sauf(() => { const v = (ME.monde.villages || []).find(q => /pré/.test(q.nom || "")); if (v) ME.vil = { x: v.x, z: v.z }; }); }
  if (!b) { b = ar_place(ME.monde); if (dd) { dd.pos = { x: b.x, z: b.z }; ar_sauf(() => sauver()); } }
  const y0 = ar_sol(b.x, b.z);
  ME.pos = { x: b.x, z: b.z }; ME.y0 = y0;
  ME.angV = Math.atan2(ME.vil.z - b.z, ME.vil.x - b.x);
  const rnd = ar_rng(147), g = new THREE.Group(); g.position.set(b.x, y0, b.z);
  // tronc : profil de chêne très vieux (pied évasé), 1 m de rayon à hauteur d'enfant (tour d'environ 6,5 m)
  const F = F_nouveau();
  const prof = [[1.75, -0.4], [1.5, 0.25], [1.2, 0.8], [1.06, 1.3], [1.02, 2.2], [0.98, 3.2], [0.9, 4.0], [0.72, 4.8]].map(q => new THREE.Vector2(q[0], q[1]));
  F_ajoute(F, new THREE.LatheGeometry(prof, 14), ar_matrice(0, 0, 0, 1, 1, 1), ECORCE, { jit: 0.07, plat: true, vr: 0.2, rnd });
  // grosses branches : 5 maîtresses, 2 fourches chacune, 2 rameaux au bout (rameaux fins = hiver et début de printemps)
  const FOL = [], limbes = [];
  for (let i = 0; i < 5; i++) {
    const az = i * 1.2566 + 0.35 + (rnd() - 0.5) * 0.3, el = 0.6 + rnd() * 0.18, L = 5.8 + rnd() * 1.2, y1 = 3.5 + (i % 2) * 0.6;
    const A = [Math.cos(az) * 0.5, y1, Math.sin(az) * 0.5], B = [A[0] + Math.cos(az) * Math.cos(el) * L, y1 + Math.sin(el) * L, A[2] + Math.sin(az) * Math.cos(el) * L];
    ar_tige(F, A, B, 0.6, 0.3, ECORCE, { jit: 0.0, plat: true, vr: 0.2, rnd }); limbes.push({ A, B, az });
    for (const s of [-1, 1]) {
      const az2 = az + s * (0.5 + rnd() * 0.25), el2 = el * 0.5 + 0.35 + rnd() * 0.15, L2 = 3.8 + rnd() * 0.9;
      const C = [B[0] + Math.cos(az2) * Math.cos(el2) * L2, B[1] + Math.sin(el2) * L2, B[2] + Math.sin(az2) * Math.cos(el2) * L2];
      ar_tige(F, B, C, 0.28, 0.12, RAMEAU, { plat: true, vr: 0.2, rnd });
      for (const s2 of [-1, 1]) {
        const az3 = az2 + s2 * (0.45 + rnd() * 0.3), el3 = el2 * 0.5 + 0.3 + rnd() * 0.2, L3 = 2.2 + rnd() * 0.8;
        const D = [C[0] + Math.cos(az3) * Math.cos(el3) * L3, C[1] + Math.sin(el3) * L3, C[2] + Math.sin(az3) * Math.cos(el3) * L3];
        ar_tige(F, C, D, 0.1, 0.04, RAMEAU, { plat: true, rnd });
        FOL.push({ x: D[0], y: D[1] + 0.6, z: D[2], r: 2.0 + rnd() * 0.7 });
        // quelques brindilles fines au bout (visibles surtout en hiver)
        for (let q = 0; q < 2; q++) { const aq = rnd() * 6.28, E = [D[0] + Math.cos(aq) * 1.3, D[1] + 0.5 + rnd() * 0.9, D[2] + Math.sin(aq) * 1.3]; ar_tige(F, D, E, 0.035, 0.015, RAMEAU, { plat: true, rnd }); }
      }
      FOL.push({ x: C[0], y: C[1] + 0.3, z: C[2], r: 2.3 + rnd() * 0.5, milieu: true });
    }
  }
  ar_tige(F, [0, 4.4, 0], [0.2, 8.6, 0.1], 0.6, 0.22, ECORCE, { plat: true, vr: 0.2, rnd });   // la flèche, au centre
  FOL.push({ x: 0.2, y: 9.6, z: 0.1, r: 2.9, milieu: true }, { x: 1.6, y: 8.4, z: -1.0, r: 2.4, milieu: true }, { x: -1.6, y: 8.2, z: 1.0, r: 2.4, milieu: true });
  // lichens sur l'écorce, du côté du village (toujours là, mieux vus l'hiver) : gris-vert, vert pâle, quelques taches jaunes
  const coulL = [0xb8c49a, 0x9fb08a, 0xcfd6b0, 0xd8b040];
  for (let k = 0; k < 14; k++) {
    const a = ME.angV + (rnd() - 0.5) * 2.4, y = 0.9 + rnd() * 3.1, r = 1.0 + (y < 1.3 ? 0.08 : 0), c = coulL[k % 10 === 9 ? 3 : k % 3], s = 0.14 + rnd() * 0.2;
    ar_bloc(F, c, Math.cos(a) * r, y, Math.sin(a) * r, s, s * (0.8 + rnd() * 0.5), 0.05, { jit: 0.25, plat: true, rnd }, 0, -a + Math.PI / 2, 0, 0);
  }
  ME.base = F_maillage(F); g.add(ME.base);
  ME.limbes = limbes;
  // le feuillage de chaque saison : un seul maillage chacun (un seul visible à la fois)
  const sol0 = (x, z) => ar_sol(b.x + x, b.z + z) - y0;
  const vert = [0x3f7f2c, 0x4a8a32, 0x36702a, 0x56932f];
  const doree = [0xd0a02c, 0xcf7e2a, 0xb85e22, 0xa0642a, 0xdcb43c];
  const gP = new THREE.Group(), gE = new THREE.Group(), gA = new THREE.Group(), gH = new THREE.Group();
  { // printemps : bourgeons et jeunes feuilles clairsemés + chatons
    const Fp = F_nouveau(), r2 = ar_rng(11), cl = [0xb4d65c, 0xa2c84c, 0xc8e078, 0x96c04a];
    for (const f of FOL) {
      for (let k = 0; k < 4; k++) { const a = r2() * 6.28, e = r2() * 3.14 - 1.2, d = f.r * (0.4 + r2() * 0.6); ar_bloc(Fp, cl[k], f.x + Math.cos(a) * Math.cos(e) * d, f.y + Math.sin(e) * d * 0.8, f.z + Math.sin(a) * Math.cos(e) * d, 0.5 + r2() * 0.3, 0.4 + r2() * 0.2, 0.5 + r2() * 0.3, { jit: 0.3, vr: 0.2, rnd: r2 }, 0, 0, 0, 0); }
      const a = r2() * 6.28, d = f.r * 0.6, cx = f.x + Math.cos(a) * d, cz = f.z + Math.sin(a) * d;
      ar_tige(Fp, [cx, f.y - 0.1, cz], [cx + 0.1, f.y - 1.0, cz], 0.05, 0.05, 0xc8c866, { plat: true, rnd: r2 });
    }
    gP.add(F_maillage(Fp));
  }
  { // été : feuillage épais
    const Fe = F_nouveau(), r2 = ar_rng(22);
    for (const f of FOL) ar_bloc(Fe, vert[Math.floor(r2() * 4)], f.x, f.y, f.z, f.r * 1.15, f.r * 0.85, f.r * 1.15, { jit: 0.35, vr: 0.22, rnd: r2 }, 0, r2() * 3, 0, 1);
    for (const f of FOL) if (!f.milieu) ar_bloc(Fe, vert[Math.floor(r2() * 4)], f.x * 0.7, f.y - 0.6, f.z * 0.7, f.r * 0.9, f.r * 0.7, f.r * 0.9, { jit: 0.35, vr: 0.22, rnd: r2 }, 0, r2() * 3, 0, 1);
    // quelques galles brunes sur les rameaux
    for (let k = 0; k < 7; k++) { const f = FOL[(k * 4 + 1) % FOL.length]; ar_bloc(Fe, 0x9a6a3a, f.x * 0.9 + 0.5, f.y - 1.2, f.z * 0.9, 0.09, 0.09, 0.09, { plat: true }, 0, 0, 0, 0); }
    gE.add(F_maillage(Fe));
  }
  { // automne : feuilles dorées, glands, feuilles et glands tombés
    const Fa = F_nouveau(), r2 = ar_rng(33);
    FOL.forEach((f, i) => { if (i % 7 === 3) return; ar_bloc(Fa, doree[Math.floor(r2() * 5)], f.x, f.y - 0.1, f.z, f.r * 1.05, f.r * 0.75, f.r * 1.05, { jit: 0.4, vr: 0.3, rnd: r2 }, 0, r2() * 3, 0, 1); });
    for (let k = 0; k < 14; k++) { const f = FOL[(k * 3 + 2) % FOL.length], a = r2() * 6.28; ar_bloc(Fa, 0x8a6428, f.x + Math.cos(a) * f.r * 0.6, f.y - f.r * 0.5, f.z + Math.sin(a) * f.r * 0.6, 0.1, 0.14, 0.1, { plat: true }, 0, 0, 0, 0); }
    for (let k = 0; k < 24; k++) {   // feuilles tombées autour du pied
      const a = r2() * 6.28, d = 2.2 + r2() * 7, x = Math.cos(a) * d, z = Math.sin(a) * d;
      ar_bloc(Fa, doree[Math.floor(r2() * 5)], x, sol0(x, z) + 0.05, z, 0.28 + r2() * 0.15, 0.025, 0.2 + r2() * 0.1, { plat: true, vr: 0.2, rnd: r2 }, 0, r2() * 3, 0, 0);
    }
    for (let k = 0; k < 16; k++) {   // glands par terre : on regarde, on ne mange pas
      const a = r2() * 6.28, d = 2.4 + r2() * 5, x = Math.cos(a) * d, z = Math.sin(a) * d, y = sol0(x, z);
      ar_bloc(Fa, 0xa0742c, x, y + 0.09, z, 0.07, 0.11, 0.07, { plat: true }, 0, 0, 0, 0); ar_bloc(Fa, 0x6a4a26, x, y + 0.17, z, 0.075, 0.04, 0.075, { plat: true }, 0, 0, 0, 0);
    }
    gA.add(F_maillage(Fa));
  }
  // les habitants : écureuil (sur une grosse branche), geai (sur une fourche), pic (sur le tronc, côté village)
  const lim0 = limbes[0], lim2 = limbes[2];
  const pointLimbe = (l, t, dy) => [l.A[0] + (l.B[0] - l.A[0]) * t, l.A[1] + (l.B[1] - l.A[1]) * t + dy, l.A[2] + (l.B[2] - l.A[2]) * t];
  {
    const Fc = F_nouveau(), pl = { plat: true }, c = 0xb8582a;
    ar_bloc(Fc, c, 0, 0, 0, 0.17, 0.1, 0.09, pl, 0, 0, 0, 1); ar_bloc(Fc, 0xf0e4d0, 0.03, -0.04, 0, 0.12, 0.05, 0.08, pl, 0, 0, 0, 0);
    ar_bloc(Fc, c, 0.17, 0.08, 0, 0.065, 0.06, 0.06, pl, 0, 0, 0, 1);
    ar_bloc(Fc, 0x3a2a20, 0.19, 0.15, 0.035, 0.015, 0.045, 0.015, pl, 0, 0, 0, 0); ar_bloc(Fc, 0x3a2a20, 0.19, 0.15, -0.035, 0.015, 0.045, 0.015, pl, 0, 0, 0, 0);
    ar_bloc(Fc, 0x20201c, 0.23, 0.08, 0, 0.02, 0.02, 0.02, pl, 0, 0, 0, 0);
    ar_bloc(Fc, 0xc86a30, -0.2, 0.17, 0, 0.12, 0.2, 0.07, pl, 0, 0, 0.5, 1);
    ar_bloc(Fc, c, -0.1, -0.03, 0, 0.1, 0.09, 0.1, pl, 0, 0, 0, 0);
    const e = F_maillage(Fc), G = new THREE.Group(); G.add(e); G.scale.setScalar(1.5);
    const p = pointLimbe(lim0, 0.7, 0.45); G.position.set(p[0], p[1], p[2]); G.rotation.y = -lim0.az + 0.6; g.add(G); ME.gEcu = G;
  }
  {
    const Fc = F_nouveau(), pl = { plat: true };
    ar_bloc(Fc, 0xc09080, 0, 0, 0, 0.17, 0.09, 0.08, pl, 0, 0, 0, 1); ar_bloc(Fc, 0xc8a090, 0.17, 0.06, 0, 0.07, 0.07, 0.065, pl, 0, 0, 0, 1);
    ar_bloc(Fc, 0xeae2d0, 0.17, 0.12, 0, 0.05, 0.02, 0.045, pl, 0, 0, 0, 0); ar_boite(Fc, 0x20201c, 0.2, 0.03, 0.05, 0.04, 0.025, 0.012, pl);
    ar_boite(Fc, 0x20201c, 0.26, 0.05, 0, 0.07, 0.025, 0.025, pl);
    for (const s of [-1, 1]) { ar_boite(Fc, 0x2c70c8, -0.01, 0.025, s * 0.082, 0.1, 0.05, 0.015, pl); ar_boite(Fc, 0x1a1a1a, 0.02, 0.03, s * 0.09, 0.012, 0.05, 0.012, pl); ar_boite(Fc, 0xf4f4f4, -0.03, 0.03, s * 0.09, 0.012, 0.05, 0.012, pl); ar_boite(Fc, 0x6a5a50, -0.12, 0.03, s * 0.08, 0.1, 0.05, 0.015, pl); }
    ar_boite(Fc, 0xf4f0e8, -0.19, 0.01, 0, 0.05, 0.04, 0.07, pl); ar_boite(Fc, 0x202020, -0.27, 0, 0, 0.14, 0.025, 0.07, pl);
    const e = F_maillage(Fc), G = new THREE.Group(); G.add(e); G.scale.setScalar(1.5);
    const p = pointLimbe(lim2, 0.55, 0.45); G.position.set(p[0], p[1], p[2]); G.rotation.y = -lim2.az - 0.8; g.add(G); ME.gGeai = G;
  }
  {
    const Fc = F_nouveau(), pl = { plat: true }, a = ME.angV + 0.45, rt = 0.98;
    ar_bloc(Fc, 0x1c1c1c, 0, 0, 0.05, 0.075, 0.13, 0.06, pl, 0, 0, 0, 1);
    for (const s of [-1, 1]) ar_boite(Fc, 0xf4f4f4, s * 0.06, 0.03, 0.085, 0.02, 0.09, 0.03, pl);
    ar_bloc(Fc, 0x1c1c1c, 0, 0.15, 0.07, 0.055, 0.055, 0.055, pl, 0, 0, 0, 1); ar_bloc(Fc, 0xf0f0ec, 0, 0.145, 0.11, 0.045, 0.04, 0.02, pl, 0, 0, 0, 0);
    ar_bloc(Fc, 0xc82020, 0, 0.2, 0.05, 0.04, 0.02, 0.03, pl, 0, 0, 0, 0);
    ar_boite(Fc, 0x303030, 0, 0.17, 0.16, 0.014, 0.014, 0.08, pl);
    ar_boite(Fc, 0xc82020, 0, -0.14, 0.07, 0.05, 0.05, 0.03, pl); ar_boite(Fc, 0x1c1c1c, 0, -0.23, 0.035, 0.05, 0.14, 0.02, pl);
    const e = F_maillage(Fc), G = new THREE.Group(); G.add(e); G.scale.setScalar(1.5);
    G.position.set(Math.cos(a) * rt, 3.1, Math.sin(a) * rt); G.rotation.y = Math.PI / 2 - a; g.add(G); ME.gPic = G;
  }
  g.add(gP, gE, gA, gH); ME.gSai = { printemps: gP, "été": gE, automne: gA, hiver: gH };
  // petite étiquette
  const et = ar_etiquette("Grand chêne", 3.0); et.position.set(0, 12.8, 0); g.add(et);
  ME.groupe.add(g); ME.gArbre = g;
  // le tronc est un obstacle (retirable) ; on ne se promène pas dans le tronc, on peut tourner autour
  const L = ME.monde.obstacles;
  ar_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 1.9 }]); ME.obs.push(L[n]); });
  const ap = { x: b.x + Math.cos(ME.angV) * 4.0, z: b.z + Math.sin(ME.angV) * 4.0 };
  ME.pan = ap;
  ar_majSaison(true);
}
function ar_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  ar_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function ar_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(244,248,228,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#5a7a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#2a3a1a"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 3, (w || 3) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const ME_V = new THREE.Vector3();
function ar_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(ME_V);
    const dd = camera.position.distanceTo(ME_V);
    s.material.opacity = dd < 6 ? 0.2 : dd < 12 ? 0.2 + 0.8 * (dd - 6) / 6 : 1;
    s.visible = dd < 70;
  }
}
// quelle saison on voit ; les habitants de la saison apparaissent
function ar_majSaison(force) {
  const s = ar_saison();
  if (!force && s === ME.saisonAff) return;
  ME.saisonAff = s;
  for (const k of SAISONS) if (ME.gSai[k]) ME.gSai[k].visible = k === s;
  if (ME.gEcu) ME.gEcu.visible = HAB_PAR.ecureuil.sais.indexOf(s) >= 0;
  if (ME.gGeai) ME.gGeai.visible = HAB_PAR.geai.sais.indexOf(s) >= 0;
  if (ME.gPic) ME.gPic.visible = HAB_PAR.pic.sais.indexOf(s) >= 0;
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function ar_css() {
  if (document.getElementById("ar_css")) return;
  const s = document.createElement("style"); s.id = "ar_css";
  s.textContent =
    "#ar_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,22,10,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ar_boite{background:#f6f6e8;color:#26301a;border-radius:16px;border:6px solid #6a8a2a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#ar_boite h2{margin:0 0 8px;text-align:center}.ar_p{margin:6px 0;line-height:1.45}.ar_dom{background:#fff;border-left:6px solid #6a8a2a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".ar_dom.ar_no{border-left-color:#c07a00;background:#fff8e8}.ar_dom.ar_sv{border-left-color:#8a5a2a;background:#fbf3e4}.ar_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #a4b480;padding:8px 0}.ar_l>div{flex:1;min-width:0}.ar_i{font-size:2em;flex:none;width:52px;text-align:center}" +
    ".ar_s{font-size:.88em;opacity:.85;margin-top:2px}.ar_ok{color:#2a6a1a;font-weight:700}" +
    ".ar_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ar_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#c4d89a;color:#26381a}" +
    ".ar_b.ar_v{background:#5a8a2a;color:#fff}.ar_b.ar_g{background:#6d7a86;color:#fff}.ar_b[disabled]{opacity:.55;cursor:default}.ar_b:focus{outline:3px solid #c06a00}" +
    ".ar_cases{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.ar_cases>div{text-align:center;font-size:.8em}.ar_cases svg{width:100%;height:auto;display:block;border-radius:8px}" +
    ".ar_ti{display:flex;gap:6px;justify-content:center;font-size:2em;margin:6px 0;flex-wrap:wrap}.ar_ti span{filter:grayscale(1);opacity:.4}.ar_ti span.on{filter:none;opacity:1}" +
    "@media (max-width:560px){#ar_boite{padding:12px}.ar_l{align-items:flex-start}.ar_b{padding:10px 10px}}";
  document.head.appendChild(s);
}
function ar_touches() { try { return touches; } catch (e) { return {}; } }
function ar_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  ar_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function ar_fenetre(titre, html, boutons, texteVoix, touchesF) {
  ar_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  ar_sauf(() => { for (const k in ar_touches()) ar_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "ar_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ar_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ar_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ar_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ar_b ar_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "arbre" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ar_b ar_g"; fer.id = "ar_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", ar_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ar_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function ar_pastilles(d) { return "<div class='ar_ti' role='img' aria-label='" + ar_nbSaisons(d) + " saisons notées sur 4'>" + SAISONS.map(s => "<span class='" + (d.saisons[s] !== undefined ? "on" : "") + "' title='" + esc(s) + "'>" + ICONE[s] + "</span>").join("") + "</div>"; }

// ---------- le petit dessin d'une saison (carnet) ----------
function ar_dessin(s, vu) {
  const fond = { printemps: "#e6f2d4", "été": "#dcecf6", automne: "#f6e8cc", hiver: "#e6edf4" }[s], sol = { printemps: "#8cc060", "été": "#6aa845", automne: "#b8964a", hiver: "#f4f6fa" }[s];
  let h = "<svg viewBox='0 0 120 120' role='img' aria-label='" + (vu ? "Dessin du chêne : " + esc(s) : "Saison pas encore vue : " + esc(s)) + "'><rect width='120' height='120' fill='" + (vu ? fond : "#ececec") + "'/>";
  if (!vu) return h + "<rect x='3' y='3' width='114' height='114' fill='none' stroke='#9a9a9a' stroke-width='3' stroke-dasharray='6 5'/><text x='60' y='70' text-anchor='middle' font-size='44' fill='#9a9a9a' font-family='sans-serif'>?</text></svg>";
  h += "<rect y='96' width='120' height='24' fill='" + sol + "'/>";
  const br = "stroke='#5a4634' stroke-linecap='round' fill='none'";
  const lignes = [[60, 70, 30, 44, 4], [60, 66, 90, 42, 4], [60, 60, 60, 26, 4], [30, 44, 16, 30, 2.5], [30, 44, 40, 22, 2.5], [90, 42, 104, 28, 2.5], [90, 42, 80, 22, 2.5]];
  if (s === "hiver" || s === "printemps") h += lignes.map(l => "<line x1='" + l[0] + "' y1='" + l[1] + "' x2='" + l[2] + "' y2='" + l[3] + "' " + br + " stroke-width='" + l[4] + "'/>").join("");
  else h += lignes.slice(0, 3).map(l => "<line x1='" + l[0] + "' y1='" + l[1] + "' x2='" + l[2] + "' y2='" + l[3] + "' " + br + " stroke-width='" + l[4] + "'/>").join("");
  h += "<path d='M50 100 Q54 80 55 62 L65 62 Q66 80 70 100 Z' fill='#6b5640'/>";
  const blobs = [[60, 34, 24], [34, 48, 18], [86, 46, 18], [60, 54, 18], [20, 62, 11], [100, 62, 11]];
  if (s === "été") h += blobs.map((b, i) => "<circle cx='" + b[0] + "' cy='" + b[1] + "' r='" + b[2] + "' fill='" + ["#3f7f2c", "#4a8a32", "#36702a"][i % 3] + "'/>").join("");
  else if (s === "automne") h += blobs.map((b, i) => "<circle cx='" + b[0] + "' cy='" + b[1] + "' r='" + (b[2] - 2) + "' fill='" + ["#d0a02c", "#cf7e2a", "#b85e22"][i % 3] + "'/>").join("") + "<circle cx='30' cy='104' r='3' fill='#8a6428'/><circle cx='86' cy='108' r='3' fill='#8a6428'/><circle cx='44' cy='112' r='3' fill='#8a6428'/><ellipse cx='98' cy='102' rx='6' ry='2' fill='#cf7e2a'/><ellipse cx='20' cy='108' rx='6' ry='2' fill='#d0a02c'/>";
  else if (s === "printemps") { const pts = [[30, 40], [18, 32], [42, 24], [90, 38], [102, 30], [80, 24], [60, 22], [58, 40], [44, 50], [76, 50]]; h += pts.map((q, i) => "<circle cx='" + q[0] + "' cy='" + q[1] + "' r='" + (4 + i % 3) + "' fill='" + (i % 2 ? "#a2c84c" : "#b4d65c") + "'/>").join("") + "<line x1='36' y1='36' x2='36' y2='48' stroke='#c8c866' stroke-width='2'/><line x1='84' y1='34' x2='84' y2='46' stroke='#c8c866' stroke-width='2'/>"; }
  else h += "<circle cx='54' cy='80' r='2.5' fill='#b8c49a'/><circle cx='64' cy='88' r='2' fill='#d8b040'/>";
  return h + "</svg>";
}

// ---------- fenêtre principale : observer le chêne de la saison ----------
function ar_ouvrir(message) {
  const d = ar_donnees(); if (!d) return;
  const s = ar_saison(), F = FICHES[s], note = d.saisons[s] !== undefined;
  let h = "";
  if (message) h += "<p class='ar_p ar_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='ar_p'><b>" + ICONE[s] + " Saison du jeu : " + esc(s) + "</b></p>";
  h += "<div class='ar_dom'><b>" + esc(F.t) + "</b><p class='ar_p'>" + esc(F.s) + "</p></div>";
  h += "<div class='ar_dom'><b>Le savais-tu ?</b><p class='ar_p'>" + esc(F.k) + "</p></div>";
  h += "<p class='ar_p ar_s'>" + esc(SECURITE) + "</p>";
  h += ar_pastilles(d) + "<p class='ar_p ar_s' style='text-align:center'>Saisons notées : <b>" + ar_nbSaisons(d) + " sur 4</b>" + (arbreComplet(ar_partie()) ? " · 🏆 Trophée « Saisons du grand chêne »" : "") + "</p>";
  const voix = (message ? message + " " : "") + F.t + ". " + F.s + " Le savais-tu ? " + F.k + " " + SECURITE;
  ar_fenetre("Le grand chêne", h, [
    { t: note ? "Saison déjà notée ✓" : "Noter la saison dans mon carnet", cl: "ar_v", off: note, f: () => ar_noter() },
    { t: "Qui vit dans le chêne ?", cl: "ar_v", f: () => ar_habitants() },
    { t: "Faire le tour du tronc", cl: "ar_v", f: () => ar_tour(0) },
    { t: "Voir le carnet", cl: "ar_g", f: () => ar_versCarnet() },
  ], voix, { "1": () => { if (!note) ar_noter(); }, "2": () => ar_habitants(), "3": () => ar_tour(0) });
}
function ar_noter() {
  const d = ar_donnees(); if (!d) return;
  const s = ar_saison(); if (d.saisons[s] !== undefined) return ar_ouvrir();
  d.saisons[s] = ar_jour(); ar_donner(PIECES_SAISON);
  ar_sauf(() => ajouterAuJournal("J'ai observé le grand chêne du village : " + (s === "été" ? "en été" : s === "printemps" ? "au printemps" : s === "automne" ? "en automne" : "en hiver") + "."));
  ar_sauf(() => sauver());
  const tro = ar_trophee();
  ar_ouvrir("Saison notée dans le carnet : " + s + " ! (+" + PIECES_SAISON + " pièces)" + tro);
}
function ar_versCarnet() {
  ar_fermer(); ar_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "arbre"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
// qui vit dans le chêne ? (selon la saison)
function ar_habitants(vu, message) {
  const d = ar_donnees(); if (!d) return;
  const s = ar_saison();
  let h = "<p class='ar_p'>Regarde de loin, doucement. Voici ce qu'on peut chercher dans le chêne en ce moment (saison : <b>" + esc(s) + "</b>).</p>";
  if (message) h += "<p class='ar_p ar_ok' role='status'>" + esc(message) + "</p>";
  if (vu) { const H = HAB_PAR[vu]; h += "<div class='ar_dom'><b>" + H.i + " " + esc(H.nom) + "</b><p class='ar_p'>" + esc(H.s) + "</p></div>"; }
  const b = [];
  HABITANTS.forEach(H => {
    const la = H.sais.indexOf(s) >= 0, ok = d.hab[H.id];
    let suite = la ? (NOMS_HAB_SAISON[H.id] ? " : " + NOMS_HAB_SAISON[H.id][s] : "") : "";
    h += "<div class='ar_l'><span class='ar_i' aria-hidden='true'>" + H.i + "</span><div><b>" + esc(H.nom) + "</b>" + (ok ? " <span class='ar_ok'>✓ repéré</span>" : "") + "<div class='ar_s'>" + (la ? "À repérer en ce moment" + esc(suite) + "." : esc(H.indice)) + "</div></div></div>";
    if (la) b.push({ t: "Regarder : " + H.nom.replace(/^(Le |La |Les |L')/, "").replace(/^./, c => c.toUpperCase()), cl: "ar_v", f: () => ar_repere(H.id) });
  });
  b.push({ t: "Retour", cl: "ar_g", f: () => ar_ouvrir() });
  const voix = "Qui vit dans le chêne ? " + HABITANTS.filter(H => H.sais.indexOf(s) >= 0).map(H => H.nom).join(", ") + ". " + (vu ? HAB_PAR[vu].nom + ". " + HAB_PAR[vu].s : "");
  ar_fenetre("Qui vit dans le chêne ?", h, b, voix, {});
}
function ar_repere(id) {
  const d = ar_donnees(); if (!d || !HAB_PAR[id]) return;
  let msg = "";
  if (!d.hab[id]) { d.hab[id] = 1; ar_donner(PIECES_HAB); msg = "Repéré ! Il est noté dans le carnet. (+" + PIECES_HAB + " pièces)"; ar_sauf(() => sauver()); msg += ar_trophee(); }
  ar_habitants(id, msg);
}
// le tour du tronc : combien d'enfants bras tendus ?
function ar_tour(etape, choix) {
  const d = ar_donnees(); if (!d) return;
  const n = Math.round(TOUR_M / ENFANT_M);
  if (etape === 0) {
    let h = "<p class='ar_p'>Pour mesurer un gros tronc, on peut l'entourer avec les bras ! Des enfants se tiennent debout autour de l'arbre, bras tendus, doigts contre doigts. Chaque enfant mesure à peu près <b>1 mètre 30</b> bras tendus. Les enfants restent par terre : on ne grimpe pas sur l'arbre.</p>";
    h += "<div class='ar_dom'><b>Combien d'enfants faudra-t-il, à ton avis, pour faire le tour du tronc ?</b></div>";
    ar_fenetre("Faire le tour du tronc", h, [
      { t: "1. Trois enfants", cl: "ar_v", f: () => ar_tour(1, 3) }, { t: "2. Cinq enfants", cl: "ar_v", f: () => ar_tour(1, 5) }, { t: "3. Huit enfants", cl: "ar_v", f: () => ar_tour(1, 8) }, { t: "Retour", cl: "ar_g", f: () => ar_ouvrir() },
    ], "Faire le tour du tronc. Chaque enfant mesure environ un mètre trente bras tendus. Combien d'enfants faudra-t-il pour faire le tour du tronc ? Trois, cinq ou huit ?", { "1": () => ar_tour(1, 3), "2": () => ar_tour(1, 5), "3": () => ar_tour(1, 8) });
    return;
  }
  const premier = !d.tour; let rec = "";
  if (premier) { d.tour = 1; ar_donner(PIECES_TOUR); rec = " (+" + PIECES_TOUR + " pièces)"; ar_sauf(() => ajouterAuJournal("J'ai fait le tour du grand chêne avec des enfants bras tendus : il en faut 5 !")); ar_sauf(() => sauver()); }
  const juste = choix === n;
  let enfants = ""; for (let i = 1; i <= n; i++) enfants += "<span aria-hidden='true'>🧒</span>";
  let h = "<div class='ar_ti' aria-hidden='true'>" + enfants.replace(/<span/g, "<span class='on'") + "</div>";
  h += "<p class='ar_p ar_ok' role='status'>" + (juste ? "Bravo, c'est exactement ça ! Il faut <b>" : "Pas tout à fait, mais on a compté ensemble : il faut <b>") + n + " enfants</b> bras tendus. Le tronc fait environ <b>" + TOUR_M.toString().replace(".", ",") + " mètres de tour</b>." + esc(rec) + "</p>";
  h += "<div class='ar_dom'><b>Quel âge a ce chêne ?</b><p class='ar_p'>" + esc(ar_texteAge()) + "</p></div>";
  const a = ar_age();
  h += "<p class='ar_p'>En mots simples : ce chêne a <b>à peu près " + a.min + " à " + a.max + " ans</b>. C'est très vieux : il était déjà là bien avant la naissance de tes arrière-grands-parents !</p>";
  ar_fenetre("Le tour du tronc", h, [{ t: "Retour au chêne", cl: "ar_v", f: () => ar_ouvrir() }, { t: "Voir le carnet", cl: "ar_g", f: () => ar_versCarnet() }],
    (juste ? "Bravo ! " : "") + "Il faut " + n + " enfants bras tendus. Le tronc fait environ " + TOUR_M.toString().replace(".", ",") + " mètres de tour. " + ar_texteAge() + " Donc ce chêne a à peu près " + a.min + " à " + a.max + " ans.", { "1": () => ar_ouvrir() });
  ar_trophee();
}
function ouvrirArbre() { if (ME.pret && ar_partie()) ar_ouvrir(); }

// ---------- l'invite « Appuie sur E » ----------
function arbreProche(p) {
  if (!ME.pret || !p || !ar_partie() || !ME.pos) return null;
  if (Math.hypot(p.x - ME.pos.x, p.z - ME.pos.z) < 6.5) return { texte: "Appuie sur E pour observer le grand chêne", faire: () => ar_ouvrir() };
  return null;
}

// ---------- chaque image ----------
function majArbre(dt, t, jp) {
  if (!ME.pret || !jp || !ME.pos) return;
  const p = ar_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; const d0 = ar_donnees(); if (d0 && !d0.pos) { d0.pos = { x: ME.pos.x, z: ME.pos.z }; ar_sauf(() => sauver()); } }
  ME.t = t || 0;
  ME.dernier += dt;
  const dd = Math.hypot(jp.x - ME.pos.x, jp.z - ME.pos.z);
  if (ME.dernier >= 1) {
    ME.dernier = 0;
    if (ME.gArbre) ME.gArbre.visible = dd < 170;
    ar_majSaison(false);
    ar_fonduEtiquettes();
  }
  // écureuil et pic : animés seulement de près (moins de 30 m), jamais avec « Réduire les mouvements »
  if (dd < 30 && !ar_reduit()) {
    const tt = ME.t;
    if (ME.gEcu && ME.gEcu.visible) { ME.gEcu.rotation.z = Math.sin(tt * 1.7) * 0.04; ME.gEcu.position.y += 0; ME.gEcu.scale.y = 1.5 + Math.max(0, Math.sin(tt * 2.3)) * 0.07; }
    if (ME.gPic && ME.gPic.visible) { const k = (tt % 4) < 1.2 ? Math.abs(Math.sin(tt * 14)) : 0; ME.gPic.rotation.x = -k * 0.25; }
  }
}

function construireArbre(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.laPartie = null; ME.pos = null; ME.base = null; ME.gSai = {}; ME.gEcu = null; ME.gGeai = null; ME.gPic = null; ME.gArbre = null; ME.pan = null; ME.saisonAff = ""; ME.limbes = [];
  ar_sauf(() => ar_construire());
  ar_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  ME.pret = true;
}

// ---------- l'onglet « Chêne » du carnet ----------
function arbreHtml() {
  const d = ar_donnees();
  let h = "<div id='ar_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌳 Le chêne au fil des saisons</h3><button type='button' class='k_btn' onclick='arbreEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le grand chêne apparaît quand une partie est lancée.</p></div>";
  ar_css();
  h += "<p>Le grand chêne est près du village du pré. Appuie sur E devant lui pour l'observer et noter la saison : un dessin s'ajoute ici. " + esc(SECURITE) + "</p>";
  h += "<div class='ar_cases'>" + SAISONS.map(s => "<div>" + ar_dessin(s, d.saisons[s] !== undefined) + "<b>" + (d.saisons[s] !== undefined ? ICONE[s] + " " + esc(s) : "À voir : " + esc(s)) + "</b></div>").join("") + "</div>";
  h += "<p>Saisons notées : <b>" + ar_nbSaisons(d) + " sur 4</b>" + (arbreComplet(ar_partie()) ? " · 🏆 Trophée « Saisons du grand chêne »" : "") + "</p>";
  const a = ar_age();
  h += "<h4 style='margin:14px 0 2px'>Le tour du tronc</h4>";
  h += d.tour ? "<p>Il faut " + Math.round(TOUR_M / ENFANT_M) + " enfants bras tendus (environ 1 mètre 30 chacun) pour en faire le tour : environ " + String(TOUR_M).replace(".", ",") + " mètres. Âge estimé : à peu près " + a.min + " à " + a.max + " ans (une estimation, pas une mesure exacte).</p>" : "<p style='opacity:.7'>❔ À découvrir : fais le tour du tronc avec des enfants bras tendus devant le chêne.</p>";
  h += "<h4 style='margin:14px 0 2px'>Les habitants du chêne</h4>";
  HABITANTS.forEach(H => { h += d.hab[H.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a4b480'><b>" + H.i + " " + esc(H.nom) + "</b><br>" + esc(H.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À repérer</b><br>Indice : " + esc(H.sais.length === 4 ? "on peut le chercher toute l'année, dans le chêne du village." : H.indice) + "</div>"; });
  h += "<h4 style='margin:14px 0 2px'>Les fiches des saisons</h4>";
  SAISONS.forEach(s => { h += d.saisons[s] !== undefined ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a4b480'><b>" + ICONE[s] + " " + esc(FICHES[s].t) + "</b><br>" + esc(FICHES[s].s) + "<br><i>Le savais-tu ? " + esc(FICHES[s].k) + "</i></div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Reviens voir le chêne en " + esc(s) + ".</div>"; });
  return h + "</div>";
}
function arbreEcouter() { ar_sauf(() => { const el = document.getElementById("ar_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "arbre" }); }); }

function arbreEssais() {
  return { pret: ME.pret, pos: ME.pos, vil: ME.vil, pan: ME.pan, y0: ME.y0, angV: ME.angV, obstacles: ME.obs.length, donnees: ar_donnees(), fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    saisonAff: () => ME.saisonAff, forcer: s => { FORCE = s || null; ar_majSaison(true); }, ouvrir: ar_ouvrir, noter: ar_noter, habitants: ar_habitants, repere: ar_repere, tour: ar_tour, proche: arbreProche,
    visibles: () => Object.keys(ME.gSai).filter(k => ME.gSai[k].visible), animaux: () => [ME.gEcu, ME.gGeai, ME.gPic].map(g => !!(g && g.visible)), ecuY: () => ME.gEcu ? ME.gEcu.rotation.z : null, picX: () => ME.gPic ? ME.gPic.rotation.x : null,
    age: ar_age, dessin: ar_dessin, tris: () => { let n = 0; if (ME.gArbre) ME.gArbre.traverse(o => { if (o.isMesh && o.visible) { let v = true, q = o; while (q) { if (!q.visible) v = false; q = q.parent; } if (v) n += o.geometry.attributes.position.count / 3; } }); return Math.round(n); },
    meshs: () => { let n = 0; if (ME.gArbre) ME.gArbre.traverse(o => { if (o.isMesh) n++; }); return n; }, retirer: ar_retirerObstacles };
}

window.construireArbre = construireArbre; window.majArbre = majArbre; window.arbreProche = arbreProche; window.ouvrirArbre = ouvrirArbre;
window.arbreHtml = arbreHtml; window.arbreEcouter = arbreEcouter; window.arbreComplet = arbreComplet; window.arbreEssais = arbreEssais; window.arbreRetirerObstacles = ar_retirerObstacles;
})();
