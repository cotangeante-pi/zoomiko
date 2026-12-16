// orientation.js : ORIENTATION ET BOUSSOLE (A-FAIRE section 28, Codeur 86).
// - une boussole à l'écran (près du « ? ») : le N rouge montre le NORD VRAI du monde du jeu (le nord = -z, l'est = +x, comme la
//   mini-carte, la carte et le soleil de ambiance.js : il se lève à l'est, il est vers le sud à midi, il se couche à l'ouest) ;
//   un petit soleil jaune sur la boussole montre où est le vrai soleil du moment.
// - Lou, au village du pré, propose 3 chasses au trésor nature : une carte dessinée (2D) avec des repères (grand chêne, gros rocher,
//   petit pont, étang, vieux saule, pin parasol), des consignes de cap (« Marche vers le nord jusqu'au grand chêne »), un coffre à la fin.
//   Sans danger : la chasse ne fait jamais perdre quoi que ce soit ; si on s'éloigne trop, la bannière et la boussole montrent
//   gentiment le chemin du retour.
// - une page « Orientation » dans le carnet : points cardinaux, soleil, boussole, lire une carte, rester avec un adulte en vrai, et les trouvailles.
//
// INTERFACE (globales)
//   preparerOrientation(scene, monde)   une fois, au chargement, AVANT construireGrille (les repères sont des obstacles)
//   majOrientation(dt, t, joueurPos)    à chaque image (la boussole ; le reste est vérifié 4 fois par seconde)
//   orientationProche(joueurPos)        null ou { texte, faire } pour « Appuie sur E » (le coffre)
//   orientationHtml()                   le contenu de l'onglet « Orientation » du carnet (carnet.js)
//   ouvrirOrientation() / fermerOrientation()   la carte au trésor (touche G, ou toucher la boussole)
//   orientationEcouter()                lit la page du carnet à voix haute (bouton « Écouter »)
//   orientationPourEssais()             petit résumé pour les tests
// DONNÉES : partie.orientation = { carte (Lou a donné la première carte), actuelle (id de la chasse en cours ou null),
//   etape (index du prochain repère), faites {id:true}, trouvailles [ids], cache (boussole cachée), bonus }.
// Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié au premier appel (o_init).
"use strict";
(function () {

// ---------- petits outils ----------
function o_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function o_etat() { try { return etat; } catch (e) { return "pre"; } }
function o_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function o_sauver() { o_sauf(() => sauver()); }
function o_msg(t, ms) { o_sauf(() => messageTemporaire(t, ms || 4500)); }
function o_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function o_eau(x, z) { try { return monde.dansLEau(x, z); } catch (e) { return false; } }
function o_cap() { try { return typeof cap === "number" ? cap : 0; } catch (e) { return 0; } }
function o_dans_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function o_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function o_tel() { try { return typeof reglages !== "undefined" && reglages.tactile === "oui" || ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0; } catch (e) { return false; } }

const VENTS = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
const VENTS_COURTS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const PI2 = Math.PI * 2;
// cap compas (0 = nord, 90 degrés = est) d'un vecteur (dx, dz) : le nord est vers -z, l'est vers +x
function o_relevement(dx, dz) { return ((Math.atan2(dx, -dz) % PI2) + PI2) % PI2; }
function o_vent(rel) { return Math.round(rel / (Math.PI / 4)) % 8; }
function o_dirTexte(dx, dz) { return VENTS[o_vent(o_relevement(dx, dz))]; }
// le joueur regarde vers (sin cap, cos cap)
function o_regard() { return o_relevement(Math.sin(o_cap()), Math.cos(o_cap())); }
function o_vers(v) { return v === "est" || v === "ouest" ? "l'" + v : "le " + v; }
function o_arrondi5(d) { return Math.max(5, Math.round(d / 5) * 5); }

// le soleil (même formule que ambiance.js) : relèvement du soleil ou null s'il est couché
function o_heure() { try { return typeof ambiance !== "undefined" && typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function o_soleil() {
  const h = o_heure(); if (h < 6 || h > 18) return null;
  const ang = (h - 6) / 12 * Math.PI;
  return o_relevement(Math.cos(ang) * 0.8, Math.sin(ang) * 0.35);
}
function o_soleilTexte() {
  const h = o_heure(), hh = Math.floor(h), s = o_soleil();
  if (s === null) return `Il est ${hh} h : c'est la nuit, le soleil est caché de l'autre côté de la Terre. Il se lèvera à l'est.`;
  return `Il est ${hh} h : le soleil est ${hh < 9 || hh >= 16 ? "bas dans le ciel" : "haut dans le ciel"}, vers ${o_vers(VENTS[o_vent(s)])}.`;
}

// ---------- les emplacements (calculés une fois, d'après les vrais obstacles du monde) ----------
const PONT = { x: -33, z: 270 };   // le petit pont de la rivière (monde.js)
const CASE = 16;
let grilleObs = null;
function o_grille() {
  if (grilleObs) return grilleObs;
  grilleObs = new Map();
  let liste = []; try { liste = monde.obstacles || []; } catch (e) { liste = []; }
  for (const o of liste) {
    if (!o || !isFinite(o.x) || !isFinite(o.z)) continue;
    const k = Math.floor(o.x / CASE) + "," + Math.floor(o.z / CASE);
    let l = grilleObs.get(k); if (!l) grilleObs.set(k, l = []); l.push(o);
  }
  return grilleObs;
}
function o_obstacleProche(x, z, marge) {
  const g = o_grille(), i = Math.floor(x / CASE), j = Math.floor(z / CASE);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) {
    const l = g.get(a + "," + b); if (!l) continue;
    for (const o of l) if (Math.hypot(x - o.x, z - o.z) < (o.r || 0) + marge) return true;
  }
  return false;
}
function o_eauProche(x, z, d) { for (let k = 0; k < 8; k++) if (o_eau(x + Math.cos(k * 0.785) * d, z + Math.sin(k * 0.785) * d)) return true; return false; }
function o_dansVillage(x, z, marge) { try { return (monde.villages || []).some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + marge); } catch (e) { return false; } }
function o_ok(x, z, opt) {
  if (o_eau(x, z)) return false;
  if (opt.bord) { if (!o_eauProche(x, z, 5)) return false; if (o_eauProche(x, z, 1.8)) return false; } else if (o_eauProche(x, z, 2.5)) return false;
  const h = o_sol(x, z);
  if (Math.abs(o_sol(x + 2, z) - h) > 0.8 || Math.abs(o_sol(x, z + 2) - h) > 0.8) return false;
  if (o_obstacleProche(x, z, opt.marge || 3.5)) return false;
  if (opt.eviter && opt.eviter.some(q => Math.hypot(q.x - x, q.z - z) < 6)) return false;
  return true;
}
// le point libre le plus proche (en spirale) du point voulu
function o_ancrer(nx, nz, opt) {
  opt = opt || {};
  for (let r = 0; r <= 24; r += 1.5) {
    const n = r === 0 ? 1 : 8;
    for (let k = 0; k < n; k++) {
      const a = k * 0.785 + r * 0.3, x = nx + Math.cos(a) * r, z = nz + Math.sin(a) * r;
      if (o_ok(x, z, opt)) return { x, z };
    }
  }
  return { x: nx, z: nz };
}

// ---------- les 3 chasses ----------
// wps : le départ, les repères, le coffre. rel [dx, dz] = à partir du repère d'avant (pour que « vers le nord » soit vrai) ; abs = place fixe.
// k : sorte de repère ; jusqu : la fin de la consigne.
const CHASSES = [
  { id: "pre", titre: "Le tour du pré", resume: "Trois consignes pour apprendre le nord, l'est et le sud, près du village.",
    trouvaille: "feuille", prime: { pieces: 60, objets: { soinPetit: 2 } },
    wps: [
      { k: "lou", nom: "Lou", jusqu: "jusqu'à Lou", auto: true },
      { k: "chene", nom: "le grand chêne", jusqu: "jusqu'au grand chêne", rel: [0, -52], marge: 5 },
      { k: "rocher", nom: "le gros rocher", jusqu: "jusqu'au gros rocher", rel: [42, 0], marge: 5 },
      { k: "coffre", nom: "le coffre", jusqu: "jusqu'au coffre au trésor", rel: [0, 42], marge: 3 },
    ] },
  { id: "pont", titre: "Du port à l'étang", resume: "Ouest, nord, nord-ouest : on suit la rivière, on passe le petit pont jusqu'à l'étang.",
    trouvaille: "galet", prime: { pieces: 90, objets: { soinGrand: 1 } },
    wps: [
      { k: "borne", nom: "la borne de départ", jusqu: "jusqu'à la borne de départ", lieu: "sur la place du village du port", abs: [24, 266], marge: 4 },
      { k: "pont", nom: "le petit pont", jusqu: "jusqu'au petit pont", abs: [PONT.x + 11, PONT.z], marge: 3 },
      { k: "saule", nom: "le vieux saule", jusqu: "jusqu'au vieux saule", rel: [0, -55], marge: 5 },
      { k: "etang", nom: "le bord de l'étang", jusqu: "jusqu'au bord de l'étang", rel: [-20, -17], bord: true, marge: 2 },
      { k: "coffre", nom: "le coffre", jusqu: "jusqu'au coffre au trésor", rel: [0, -40], marge: 3 },
    ] },
  { id: "plage", titre: "Le trésor de la plage", resume: "Est, sud, ouest : un grand tour sur le sable, avec le soleil pour t'aider.",
    trouvaille: "coquillage", prime: { pieces: 120, objets: { panierBon: 2 } },
    wps: [
      { k: "borne", nom: "la borne de départ", jusqu: "jusqu'à la borne de départ", lieu: "au bord de la plage, au sud du village du port", abs: [36, 318], marge: 4 },
      { k: "rocher", nom: "le gros rocher", jusqu: "jusqu'au gros rocher", rel: [44, 0], marge: 5 },
      { k: "pin", nom: "le pin parasol", jusqu: "jusqu'au pin parasol", rel: [0, 34], marge: 5 },
      { k: "coffre", nom: "le coffre", jusqu: "jusqu'au coffre au trésor", rel: [-35, 0], marge: 3 },
    ] },
];
const CH_PAR_ID = {}; CHASSES.forEach(c => { CH_PAR_ID[c.id] = c; });
const TROUVAILLES = {
  feuille: { nom: "Feuille de chêne", ic: "🍃", texte: "Les feuilles du chêne ont des bords arrondis, en vagues. Un chêne peut vivre plusieurs centaines d'années." },
  galet: { nom: "Galet lisse", ic: "🪨", texte: "L'eau d'une rivière roule les pierres pendant très, très longtemps : leurs bords s'arrondissent et elles deviennent lisses." },
  coquillage: { nom: "Coquillage vide", ic: "🐚", texte: "C'était la maison d'un petit animal de la mer, qui ne vit plus dedans. On ne ramasse que les coquillages vides, jamais ceux où un animal habite encore." },
};
const RAYON = 7;           // distance pour « arriver » à un repère
const RAYON_COFFRE = 3.8;  // distance pour ouvrir le coffre
const LOIN = 60;           // plus loin que ça de la route : la carte guide gentiment
let LOU = null;            // { x, z }
let prets = false;

function o_calculer() {
  if (prets) return;
  const eviter = [];
  LOU = o_ancrer(-12, 9, { marge: 3, eviter });
  eviter.push(LOU);
  for (const c of CHASSES) {
    let prec = null;
    c.wps.forEach((w, i) => {
      let p;
      if (w.k === "lou") p = { x: LOU.x, z: LOU.z };
      else if (w.abs) p = o_ancrer(w.abs[0], w.abs[1], { marge: w.marge, bord: w.bord, eviter });
      else p = o_ancrer(prec.x + w.rel[0], prec.z + w.rel[1], { marge: w.marge, bord: w.bord, eviter });
      w.x = p.x; w.z = p.z; prec = p; eviter.push(p);
    });
  }
  prets = true;
}

// ---------- la consigne d'un repère ----------
function o_consigne(ch, i) {
  const w = ch.wps[i];
  if (i === 0) return `Va ${w.jusqu}, ${w.lieu || "tout près"} : c'est le départ de la carte.`;
  const a = ch.wps[i - 1], dx = w.x - a.x, dz = w.z - a.z, d = o_arrondi5(Math.hypot(dx, dz));
  const dir = o_dirTexte(dx, dz);
  if (i === ch.wps.length - 1) return `Marche vers ${o_vers(dir)} ${w.jusqu} (environ ${d} m). Cherche le grand drapeau doré !`;
  return `Marche vers ${o_vers(dir)} ${w.jusqu} (environ ${d} m).`;
}

// ---------- l'état de la partie ----------
function o_init() {
  const p = o_partie(); if (!p) return null;
  const o = p.orientation && typeof p.orientation === "object" && !Array.isArray(p.orientation) ? p.orientation : (p.orientation = {});
  o.carte = o.carte === true; o.cache = o.cache === true; o.bonus = o.bonus === true;
  if (!CH_PAR_ID[o.actuelle]) o.actuelle = null;
  const ch = o.actuelle ? CH_PAR_ID[o.actuelle] : null;
  o.etape = Number.isInteger(o.etape) && o.etape >= 0 ? o.etape : 0;
  if (ch) o.etape = Math.min(o.etape, ch.wps.length - 1); else o.etape = 0;
  const f = o.faites && typeof o.faites === "object" && !Array.isArray(o.faites) ? o.faites : {};
  o.faites = {}; for (const id in f) if (CH_PAR_ID[id] && f[id] === true) o.faites[id] = true;
  o.trouvailles = (Array.isArray(o.trouvailles) ? o.trouvailles : []).filter((v, i, t) => TROUVAILLES[v] && t.indexOf(v) === i);
  return o;
}
function o_chasse() { const o = o_init(); return o && o.actuelle ? CH_PAR_ID[o.actuelle] : null; }
function o_noter(texte) { o_sauf(() => ajouterAuJournal(texte)); }
function o_son(n) { o_sauf(() => sonEffet(n)); }
function o_lire(texte) { o_sauf(() => VOIX.lire(texte, { origine: "orientation" })); }

function o_commencer(id) {
  o_calculer();
  const o = o_init(), ch = CH_PAR_ID[id]; if (!o || !ch) return;
  o.actuelle = id; o.etape = ch.wps[0].auto ? 1 : 0; o.carte = true;
  o_sauver(); o_synchro(true);
  o_msg("Nouvelle carte : « " + ch.titre + " ». " + o_consigne(ch, o.etape), 6500);
  o_lire(o_consigne(ch, o.etape));
}
function o_abandonner() {
  const o = o_init(); if (!o) return;
  o.actuelle = null; o.etape = 0; o_sauver(); o_synchro(true);
}
function o_recommencer() { const o = o_init(); if (o && o.actuelle) o_commencer(o.actuelle); }

// arrivée à un repère
function o_atteint(ch, i) {
  const o = o_init(); if (!o) return;
  const w = ch.wps[i];
  o.etape = i + 1; o_sauver(); o_son("piece");
  const suite = o_consigne(ch, o.etape);
  o_msg((i === 0 ? "Tu es au départ. " : "Bravo, tu as atteint " + w.nom + " ! ") + suite, 7000);
  o_lire(suite);
  o_synchro(false);
}

// ---------- le coffre ----------
function o_recompenser(r) {
  const p = o_partie(), bits = [];
  if (!p || !r) return bits;
  if (r.pieces) { p.pieces = (p.pieces || 0) + r.pieces; bits.push(r.pieces + " pièces"); }
  if (r.paniers) { p.paniers = (p.paniers || 0) + r.paniers; bits.push(r.paniers + " paniers"); }
  if (r.objets) {
    if (!p.objets) p.objets = {};
    const noms = { soinPetit: "petits soins", soinGrand: "grands soins", panierBon: "bons paniers" };
    for (const k in r.objets) { p.objets[k] = (p.objets[k] || 0) + r.objets[k]; bits.push(r.objets[k] + " " + (noms[k] || k)); }
  }
  return bits;
}
function o_ouvrirCoffre() {
  const o = o_init(), ch = o_chasse(), p = o_partie(); if (!o || !ch || !p) return;
  const premiere = !o.faites[ch.id], tr = TROUVAILLES[ch.trouvaille];
  const lignes = [{ p: "Le coffre", t: "Clic ! Le coffre s'ouvre doucement. Tu as suivi ta carte jusqu'au bout, bravo !" }];
  if (premiere) {
    const bits = o_recompenser(ch.prime);
    if (tr && !o.trouvailles.includes(ch.trouvaille)) o.trouvailles.push(ch.trouvaille);
    o.faites[ch.id] = true;
    lignes.push({ p: "Le coffre", t: `Dedans, il y a : ${tr ? "« " + tr.nom + " » (rangé dans la page Orientation de ton carnet)" : ""}${bits.length ? ", et " + bits.join(", ") : ""}.` });
    if (tr) lignes.push({ p: "Le coffre", t: tr.texte });
    o_noter(`Tu as trouvé le trésor de la carte « ${ch.titre} » en suivant ta boussole.`);
    if (!o.bonus && CHASSES.every(c => o.faites[c.id])) {
      o.bonus = true;
      const b2 = o_recompenser({ pieces: 100, paniers: 3 });
      lignes.push({ p: "Lou", t: `Tu as fini les trois cartes ! Tu sais lire une carte et suivre un cap. Je te donne ${b2.join(" et ")}. Et ne l'oublie pas : en vrai, on part toujours avec un adulte.` });
      o_noter("Tu sais maintenant te repérer avec une boussole et une carte !");
    }
  } else {
    lignes.push({ p: "Le coffre", t: "Tu l'avais déjà trouvé, mais c'est toujours un plaisir de refaire le chemin ! Cette fois, il est vide : la récompense ne se gagne qu'une fois." });
  }
  o.actuelle = null; o.etape = 0;
  o_sauver(); o_son("niveau"); o_synchro(true);
  o_sauf(() => dialogue("Le coffre", lignes));
}

function orientationProche(jp) {
  const o = o_init(); if (!o || !o.actuelle || o_etat() !== "pre" || o_dans_grotte()) return null;
  const ch = CH_PAR_ID[o.actuelle];
  if (o.etape !== ch.wps.length - 1) return null;
  const w = ch.wps[o.etape];
  if (Math.hypot(jp.x - w.x, jp.z - w.z) < RAYON_COFFRE) return { texte: "Appuie sur E pour ouvrir le coffre au trésor", faire: o_ouvrirCoffre };
  return null;
}

// ---------- Lou et les repères dans le monde ----------
const GEO = {}; let MAT = null;
function o_mat() { return MAT || (MAT = new THREE.MeshLambertMaterial({ vertexColors: true })); }
function o_g(cle, f) { return GEO[cle] || (GEO[cle] = f()); }
const CYL = (a, b, h, n) => o_g(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
const BOX = (w, h, d) => o_g(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const SPH = (r) => o_g(`s${r}`, () => new THREE.SphereGeometry(r, 8, 6));
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _v = new THREE.Vector3();
function P(g, c, x, y, z, o) { return Object.assign({ g, c, x, y, z }, o || {}); }
function o_fusion(pieces) {
  let nv = 0, ni = 0;
  for (const p of pieces) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const p of pieces) {
    _e.set(p.rx || 0, p.ry || 0, p.rz || 0); _q.setFromEuler(_e);
    _m4.compose(_p.set(p.x, p.y, p.z), _q, _s.set(p.sx || 1, p.sy || 1, p.sz || 1)); _c.set(p.c);
    const a = p.g.attributes.position, b = p.g.attributes.normal, n = a.count;
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(a, i).applyMatrix4(_m4); pos[(ov + i) * 3] = _v.x; pos[(ov + i) * 3 + 1] = _v.y; pos[(ov + i) * 3 + 2] = _v.z;
      _v.fromBufferAttribute(b, i).transformDirection(_m4); nor[(ov + i) * 3] = _v.x; nor[(ov + i) * 3 + 1] = _v.y; nor[(ov + i) * 3 + 2] = _v.z;
      col[(ov + i) * 3] = _c.r; col[(ov + i) * 3 + 1] = _c.g; col[(ov + i) * 3 + 2] = _c.b;
    }
    for (let i = 0; i < p.g.index.count; i++) idx[oi + i] = p.g.index.array[i] + ov;
    ov += n; oi += p.g.index.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
  return new THREE.Mesh(geo, o_mat());
}
function o_chene(pi, x, z, s) {
  const y = o_sol(x, z);
  pi.push(P(CYL(0.5 * s, 0.85 * s, 5 * s, 8), 0x6b4a2b, x, y + 2.5 * s, z),
    P(SPH(3.6 * s), 0x3f8f3a, x, y + 6.3 * s, z, { sx: 1.25, sy: 0.9, sz: 1.25 }),
    P(SPH(2.5 * s), 0x4aa044, x + 2.3 * s, y + 5.2 * s, z + 1.1 * s), P(SPH(2.4 * s), 0x4aa044, x - 2.2 * s, y + 5.4 * s, z - 1.3 * s),
    P(SPH(2.3 * s), 0x55ad52, x + 0.4 * s, y + 8.2 * s, z - 0.3 * s));
}
function o_saule(pi, x, z) {
  const y = o_sol(x, z);
  pi.push(P(CYL(0.45, 0.8, 4, 8), 0x6a5a3a, x, y + 2, z), P(SPH(3.2), 0x8fbf5a, x, y + 4.8, z, { sx: 1.1, sy: 0.75, sz: 1.1 }));
  for (let i = 0; i < 10; i++) { const a = i * 0.628, dx = Math.cos(a) * 3.1, dz = Math.sin(a) * 3.1; pi.push(P(CYL(0.05, 0.05, 3.2, 4), 0x7aad4a, x + dx, y + 3.4, z + dz)); }
}
function o_pin(pi, x, z) {
  const y = o_sol(x, z);
  pi.push(P(CYL(0.25, 0.4, 6.4, 7), 0x7a5a3a, x, y + 3.2, z, { rz: 0.08 }), P(SPH(3.4), 0x2f7a3a, x - 0.2, y + 6.6, z, { sx: 1, sy: 0.38, sz: 1 }), P(SPH(2.2), 0x3a8a45, x + 0.7, y + 7.3, z + 0.4, { sx: 1, sy: 0.4, sz: 1 }));
}
function o_rocher(pi, x, z) {
  const y = o_sol(x, z);
  pi.push(P(SPH(2.2), 0x8a8a84, x, y + 0.9, z, { sx: 1.4, sy: 0.8, sz: 1.1, ry: 0.5 }), P(SPH(1.4), 0x9a9a92, x + 2, y + 0.55, z + 0.9, { sx: 1, sy: 0.85, sz: 1 }), P(SPH(1), 0x7a7a74, x - 1.9, y + 0.4, z - 0.7));
}
function o_borne(pi, x, z) {
  const y = o_sol(x, z);
  pi.push(P(CYL(0.95, 0.95, 0.06, 12), 0xe8d8a0, x, y + 0.03, z), P(CYL(0.1, 0.12, 2.4, 6), 0x6a4a2a, x, y + 1.2, z), P(BOX(1.3, 0.5, 0.08), 0xf2d27a, x, y + 2.0, z),
    P(BOX(0.5, 0.35, 0.04), 0xd8443a, x + 0.3, y + 2.6, z), P(BOX(0.7, 0.12, 0.05), 0x3a6aa8, x, y + 1.45, z));
}
function o_pieceCoffre(pi) {
  pi.push(P(BOX(1.1, 0.55, 0.75), 0x8a5a2a, 0, 0.28, 0), P(BOX(1.14, 0.2, 0.79), 0x6a4220, 0, 0.64, 0), P(BOX(0.13, 0.78, 0.8), 0xd8b040, 0.35, 0.4, 0), P(BOX(0.13, 0.78, 0.8), 0xd8b040, -0.35, 0.4, 0),
    P(BOX(0.16, 0.22, 0.06), 0xf2d060, 0, 0.5, 0.4), P(CYL(0.04, 0.04, 4.2, 5), 0x7a5a3a, 0.7, 2.1, 0), P(BOX(0.9, 0.55, 0.05), 0xe2b23a, 1.15, 3.8, 0));
}
let groupe = null, meshCoffre = null;
function o_poserMonde(scene) {
  groupe = new THREE.Group(); groupe.name = "orientation"; scene.add(groupe);
  const pi = [], obs = [];
  const vus = {};
  for (const c of CHASSES) for (const w of c.wps) {
    if (w.k === "lou" || w.k === "coffre" || w.k === "pont" || w.k === "etang") continue;
    const cle = w.k + Math.round(w.x) + "," + Math.round(w.z); if (vus[cle]) continue; vus[cle] = true;
    if (w.k === "chene") { o_chene(pi, w.x, w.z, 1.15); obs.push({ x: w.x, z: w.z, r: 1.3 }); }
    else if (w.k === "saule") { o_saule(pi, w.x, w.z); obs.push({ x: w.x, z: w.z, r: 1.2 }); }
    else if (w.k === "pin") { o_pin(pi, w.x, w.z); obs.push({ x: w.x, z: w.z, r: 0.9 }); }
    else if (w.k === "rocher") { o_rocher(pi, w.x, w.z); obs.push({ x: w.x, z: w.z, r: 2.6 }); }
    else if (w.k === "borne") { o_borne(pi, w.x, w.z); obs.push({ x: w.x, z: w.z, r: 0.6 }); }
  }
  if (pi.length) { const m = o_fusion(pi); m.name = "reperes"; groupe.add(m); }
  const pc = []; o_pieceCoffre(pc); meshCoffre = o_fusion(pc); meshCoffre.visible = false; groupe.add(meshCoffre);
  try { monde.ajouterObstacles(obs); } catch (e) { /* rien */ }
}
// Lou : un habitant du village du pré, comme le fermier (jeu.js : panneaux, fabriquerPersonnage, etiquetteTexte)
function o_poserLou() {
  if (typeof fabriquerPersonnage !== "function" || typeof etiquetteTexte !== "function" || typeof panneaux === "undefined") return;
  const g = fabriquerPersonnage(0x2f7a6a, 0xe2b23a);
  const et = etiquetteTexte("Lou, l'orientation"); et.position.y = 2.7; g.add(et);
  g.position.set(LOU.x, o_sol(LOU.x, LOU.z), LOU.z);
  g.rotation.y = Math.atan2(monde.depart.x - LOU.x, monde.depart.z - LOU.z);
  groupe.add(g);
  panneaux.push({ x: LOU.x, z: LOU.z, texte: "Appuie sur E pour parler à Lou (cartes au trésor et boussole)", faire: o_parler, prioritaire: true });
  try { monde.ajouterObstacles([{ x: LOU.x, z: LOU.z, r: 0.6 }]); } catch (e) { /* rien */ }
}
// le coffre n'apparaît que pendant la dernière consigne
function o_synchro(force) {
  if (!meshCoffre) return;
  const o = o_init(), ch = o && o.actuelle ? CH_PAR_ID[o.actuelle] : null;
  const veut = !!(ch && o.etape === ch.wps.length - 1);
  if (veut) { const w = ch.wps[o.etape]; meshCoffre.position.set(w.x, o_sol(w.x, w.z), w.z); }
  if (meshCoffre.visible !== veut) meshCoffre.visible = veut;
}

// ---------- Lou parle ----------
function o_libreDeParler() {
  return o_etat() === "pre" && typeof dialogue === "function" && !(typeof histoireOuverte === "function" && histoireOuverte()) && !document.querySelector(".h-fen,.v-fen,.t-fen,#o-fond,#g_fond");
}
function o_parler() {
  if (!o_libreDeParler()) return;
  o_calculer();
  const o = o_init(); if (!o) return;
  const ouvrir = () => setTimeout(() => { if (o_etat() === "pre") ouvrirOrientation(); }, 0);
  if (!o.carte) {
    const l = [
      "Salut ! Moi, c'est Lou. J'adore les cartes et les chasses au trésor dans la nature.",
      "Regarde en haut de l'écran, près du point d'interrogation : c'est ta boussole. Son N rouge montre toujours le nord. Le petit soleil jaune montre où est le vrai soleil.",
      "Les quatre points cardinaux, c'est le nord, l'est, le sud et l'ouest. Le matin, le soleil se lève à peu près à l'est. À midi, il est vers le sud. Le soir, il se couche à peu près à l'ouest.",
      "Je te donne mes cartes au trésor. Chaque carte te dit par exemple : marche vers le nord jusqu'au grand chêne. Au bout, un coffre t'attend !",
      "Aucun danger : si tu t'éloignes, ta carte te ramène doucement. Et en vrai, une chasse au trésor se fait toujours avec un adulte, sur les sentiers.",
    ];
    o.carte = true; o_sauver();
    dialogue("Lou", l, ouvrir);
  } else if (o.actuelle) {
    dialogue("Lou", ["Alors, ta chasse avance ? Regarde bien ta carte et ta boussole. Tu peux toujours changer de carte si tu veux."], ouvrir);
  } else {
    const fini = CHASSES.every(c => o.faites[c.id]);
    dialogue("Lou", [fini ? "Tu as réussi mes trois cartes ! Tu peux les refaire quand tu veux, juste pour le plaisir de marcher." : "Tu veux une nouvelle carte au trésor ? Choisis !"], ouvrir);
  }
}

// ---------- la boussole à l'écran ----------
let bouton = null, svgRose = null, svgSoleil = null, svgCible = null, svgCentre = null, dernierAng = 1e9, dernierSol = 1e9, dernierCible = 1e9, dernierVisible = null, dernierVent = -1;
function o_creerBoussole() {
  if (typeof document === "undefined" || bouton) return;
  const st = document.createElement("style");
  st.textContent = `
  #o-boussole{position:fixed;top:6px;right:118px;z-index:19;width:58px;height:58px;padding:0;border:none;border-radius:50%;background:transparent;cursor:pointer;display:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
  #o-boussole:focus-visible{outline:3px solid #e2b23a;outline-offset:2px}
  #o-guide{position:fixed;top:164px;left:50%;transform:translateX(-50%);z-index:14;background:rgba(255,248,225,.95);color:#2a2418;border:2px solid #b08a3a;border-radius:12px;padding:6px 14px;font:600 15px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:min(460px,calc(100% - 40px));text-align:center;pointer-events:none;display:none}
  #o-guide.loin{background:rgba(255,236,200,.97);border-color:#d27a2a}
  @media (max-width:600px){#o-guide{top:296px;font-size:14px}}
  #o-fond{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:12px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a1f}
  #o-boite{background:#fffdf4;border-radius:16px;padding:16px 18px;max-width:640px;width:100%;max-height:94vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4)}
  #o-boite h2{margin:0;font-size:24px}#o-boite h3{margin:14px 0 4px;font-size:18px}
  .o-haut{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}.o-haut h2{flex:1;min-width:140px}
  .o-b{font:inherit;font-size:16px;font-weight:600;min-height:44px;padding:8px 14px;border:none;border-radius:10px;background:#e4ecd8;color:#1f2a1f;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}
  .o-b:hover,.o-b:focus-visible{outline:3px solid #2f7a2b}.o-b.vert{background:#2f7a2b;color:#fff}.o-b.gris{background:#f0f0ea}
  #o-boite canvas{width:100%;height:auto;border:3px solid #8a6a3a;border-radius:10px;background:#f3e5b8;display:block;margin:8px 0}
  #o-liste{margin:6px 0 4px;padding-left:24px;line-height:1.5;font-size:16px}#o-liste li.fait{opacity:.6;text-decoration:line-through}#o-liste li.ici{font-weight:700;background:#fff3c4;border-radius:6px;padding:2px 4px}
  .o-carte{border:2px solid #d8d0b0;border-radius:12px;padding:8px 12px;margin:8px 0;background:#fff}.o-carte p{margin:2px 0;font-size:15px}.o-ok{color:#2f7a2b;font-weight:700}
  .o-soleil{background:#fff3c4;border-radius:10px;padding:6px 10px;font-size:15px;margin:6px 0}
  .o-rangee{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .o-page h3{margin:14px 0 4px}.o-page p,.o-page li{font-size:15px;line-height:1.5}.o-page ul{margin:4px 0 8px;padding-left:20px}
  .o-adulte{background:#e8f4fc;border-left:5px solid #3a86d8;border-radius:8px;padding:8px 12px;margin:10px 0}
  .o-trouv{display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid #d8d0b0;border-radius:10px;padding:4px 10px;margin:3px 6px 3px 0;font-size:15px}`;
  document.head.appendChild(st);
  bouton = document.createElement("button"); bouton.type = "button"; bouton.id = "o-boussole";
  bouton.title = "Boussole : touche " + (() => { try { return TOUCHES.k("boussole"); } catch (x) { return "G"; } })() + " ou un toucher pour ouvrir ta carte";
  bouton.setAttribute("aria-label", "Boussole. Ouvrir ta carte au trésor.");
  bouton.innerHTML = `<svg viewBox="-4 -6 64 66" width="58" height="58" aria-hidden="true">
    <circle cx="28" cy="28" r="26" fill="rgba(255,255,255,.94)" stroke="#2f5a8a" stroke-width="3"/>
    <g id="o-rose">
      <polygon points="28,9 33,28 23,28" fill="#d23c2f"/><polygon points="28,47 33,28 23,28" fill="#8a96a6"/>
      <text x="28" y="8.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="#d23c2f" font-family="system-ui,sans-serif">N</text>
      <text x="48.5" y="31" font-size="7" font-weight="700" text-anchor="middle" fill="#2a3a4a" font-family="system-ui,sans-serif">E</text>
      <text x="28" y="53" font-size="7" font-weight="700" text-anchor="middle" fill="#2a3a4a" font-family="system-ui,sans-serif">S</text>
      <text x="7.5" y="31" font-size="7" font-weight="700" text-anchor="middle" fill="#2a3a4a" font-family="system-ui,sans-serif">O</text>
      <g id="o-sol" style="display:none"><circle cx="28" cy="16" r="3.4" fill="#f2b820" stroke="#fff" stroke-width="1"/></g>
      <g id="o-cible" style="display:none"><polygon points="28,13 32,21 24,21" fill="#1fa86a" stroke="#fff" stroke-width="1"/></g>
    </g>
    <circle cx="28" cy="28" r="9.5" fill="#fff" stroke="#2f5a8a" stroke-width="1.5"/>
    <text id="o-centre" x="28" y="31" font-size="9" font-weight="700" text-anchor="middle" fill="#1f2a1f" font-family="system-ui,sans-serif">N</text>
    <polygon points="28,-5 23,3 33,3" fill="#2a3a2a" stroke="#fff" stroke-width="1"/></svg>`;
  document.body.appendChild(bouton);
  svgRose = bouton.querySelector("#o-rose"); svgSoleil = bouton.querySelector("#o-sol"); svgCible = bouton.querySelector("#o-cible"); svgCentre = bouton.querySelector("#o-centre");
  bouton.addEventListener("click", () => { if (o_etat() === "pre") ouvrirOrientation(); });
}
function o_majBoussole() {
  if (!bouton) return;
  const p = o_partie(), o = p ? o_init() : null;
  const visible = !!(p && o && !o.cache && o_etat() === "pre" && !o_dans_grotte());
  if (visible !== dernierVisible) { dernierVisible = visible; bouton.style.display = visible ? "block" : "none"; }
  if (!visible) return;
  const rel = o_regard();
  if (Math.abs(rel - dernierAng) > 0.012) {
    dernierAng = rel; svgRose.setAttribute("transform", `rotate(${(-rel * 180 / Math.PI).toFixed(1)} 28 28)`);
    const v = o_vent(rel);
    if (v !== dernierVent) { dernierVent = v; svgCentre.textContent = VENTS_COURTS[v]; bouton.setAttribute("aria-label", `Boussole : tu regardes vers ${o_vers(VENTS[v])}. Ouvrir ta carte au trésor.`); }
  }
  const s = o_soleil(), sv = s === null ? -1 : Math.round(s * 100);
  if (sv !== dernierSol) { dernierSol = sv; if (s === null) svgSoleil.style.display = "none"; else { svgSoleil.style.display = ""; svgSoleil.setAttribute("transform", `rotate(${(s * 180 / Math.PI).toFixed(1)} 28 28)`); } }
  const cv = cibleLoin === null ? -1 : Math.round(cibleLoin * 100);
  if (cv !== dernierCible) { dernierCible = cv; if (cibleLoin === null) svgCible.style.display = "none"; else { svgCible.style.display = ""; svgCible.setAttribute("transform", `rotate(${(cibleLoin * 180 / Math.PI).toFixed(1)} 28 28)`); } }
}

// ---------- la consigne en haut de l'écran, et le guidage doux ----------
let banniere = null, cibleLoin = null, tCtl = 0, dernierTexteBan = "";
function o_distSegment(px, pz, a, b) {
  const vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a.x) * vx + (pz - a.z) * vz) / l2)) : 0;
  return Math.hypot(px - a.x - vx * t, pz - a.z - vz * t);
}
function o_banniere(txt, loin) {
  if (!banniere) { banniere = document.createElement("div"); banniere.id = "o-guide"; document.body.appendChild(banniere); }
  if (!txt) { if (banniere.style.display !== "none") banniere.style.display = "none"; return; }
  if (banniere.style.display !== "block") banniere.style.display = "block";
  if (banniere.textContent !== txt) banniere.textContent = txt;
  banniere.className = loin ? "loin" : "";
}
const FLECHES = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
function o_ctl(jp) {
  const o = o_init(); cibleLoin = null;
  o_synchro(false);   // le coffre suit l'état de la partie (chargée après le monde)
  if (!o || !o.actuelle || o_etat() !== "pre" || o_dans_grotte() || document.querySelector("#o-fond")) { o_banniere(""); return; }
  o_calculer();
  const ch = CH_PAR_ID[o.actuelle], i = o.etape, w = ch.wps[i], last = ch.wps.length - 1;
  const d = Math.hypot(w.x - jp.x, w.z - jp.z);
  if (i < last && d < RAYON && o_libreDeParler()) { o_atteint(ch, i); return; }
  if (i === last && d < RAYON_COFFRE + 6) { o_banniere("Le coffre est tout près ! Cherche le grand drapeau doré, puis appuie sur " + TOUCHES.k("agir") + ".", false); return; }
  const dx = w.x - jp.x, dz = w.z - jp.z, rel = o_relevement(dx, dz);
  let ecart = d;
  if (i > 0) ecart = Math.min(d, o_distSegment(jp.x, jp.z, ch.wps[i - 1], w));
  const loin = i === 0 ? d > 25 : ecart > LOIN;
  let txt;
  if (i === 0) txt = `${FLECHES[o_vent(rel)]} Va ${w.jusqu} : vers ${o_vers(VENTS[o_vent(rel)])}, à environ ${o_arrondi5(d)} m.`;
  else if (loin) txt = `${FLECHES[o_vent(rel)]} Tu es un peu loin de ta carte, pas de souci ! Tourne-toi vers ${o_vers(VENTS[o_vent(rel)])} : ${w.nom} est à environ ${o_arrondi5(d)} m.`;
  else txt = `🧭 ${o_consigne(ch, i).replace(/ \(environ \d+ m\)/, ` (il reste environ ${o_arrondi5(d)} m)`)}`;
  if (loin || i === 0) cibleLoin = rel;
  o_banniere(txt, loin && i > 0);
}
function majOrientation(dt, t, jp) {
  if (!bouton) return;
  tCtl -= dt;
  if (tCtl <= 0) { tCtl = 0.25; try { o_ctl(jp); } catch (e) { console.error(e); } }
  o_majBoussole();
}

// ---------- la carte au trésor (dessin 2D) ----------
const COULEURS_ZONES = {};
function o_couleurSol(x, z) {
  try {
    const nom = monde.zoneA(x, z); if (!nom) return "#cfe0a0";
    if (COULEURS_ZONES[nom]) return COULEURS_ZONES[nom];
    const zn = monde.zones.find(q => q.nom === nom); if (!zn || !zn.col) return "#cfe0a0";
    const c = zn.col.clone().lerp(new THREE.Color(0xf3e5b8), 0.55);
    return (COULEURS_ZONES[nom] = "#" + c.getHexString());
  } catch (e) { return "#cfe0a0"; }
}
function o_dessinerCarte(cv, ch, etape, jp) {
  const W = cv.width, H = cv.height, g = cv.getContext("2d");
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const w of ch.wps) { x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); z0 = Math.min(z0, w.z); z1 = Math.max(z1, w.z); }
  let bw = Math.max(x1 - x0, 40), bh = Math.max(z1 - z0, 40);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  bw *= 1.45; bh *= 1.45;
  if (bw / bh < W / H) bw = bh * W / H; else bh = bw * H / W;
  const ox = cx - bw / 2, oz = cz - bh / 2, s = W / bw;
  const X = x => (x - ox) * s, Z = z => (z - oz) * s;
  g.fillStyle = "#f3e5b8"; g.fillRect(0, 0, W, H);
  // le terrain : on regarde le sol tous les 4 m (eau, couleur de la zone)
  const pas = Math.max(3, Math.round(bw / 130));
  for (let z = Math.floor(oz / pas) * pas; z < oz + bh; z += pas) for (let x = Math.floor(ox / pas) * pas; x < ox + bw; x += pas) {
    const mx = x + pas / 2, mz = z + pas / 2;
    g.fillStyle = o_eau(mx, mz) ? "#9fd0ea" : o_couleurSol(mx, mz);
    g.fillRect(X(x) - 0.5, Z(z) - 0.5, pas * s + 1, pas * s + 1);
  }
  g.fillStyle = "rgba(243,229,184,.25)"; g.fillRect(0, 0, W, H);
  g.lineJoin = "round"; g.lineCap = "round";
  const ecrire = (t, x, y, taille, col) => { g.font = `bold ${taille}px system-ui,sans-serif`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(255,250,235,.95)"; g.strokeText(t, x, y); g.fillStyle = col || "#3a2a18"; g.fillText(t, x, y); };
  // villages et pont
  try { for (const v of monde.villages) if (v.x > ox && v.x < ox + bw && v.z > oz && v.z < oz + bh) {
    g.strokeStyle = "rgba(138,90,50,.55)"; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.arc(X(v.x), Z(v.z), v.rayon * s, 0, PI2); g.stroke(); g.setLineDash([]);
    o_maison(g, X(v.x), Z(v.z), 1.2); ecrire(v.nom, X(v.x), Z(v.z) + 22, 18, "#7a4a20");
  } } catch (e) { /* rien */ }
  if (PONT.x > ox && PONT.x < ox + bw && PONT.z > oz && PONT.z < oz + bh) { o_icone(g, "pont", X(PONT.x), Z(PONT.z), 1); ecrire("petit pont", X(PONT.x), Z(PONT.z) + 24, 17, "#6a4a20"); }
  // la route : faite (trait plein), à faire (pointillés)
  const pts = ch.wps;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], fait = i < etape;
    g.strokeStyle = fait ? "#2f7a2b" : i === etape ? "#d23c2f" : "#8a5a3a"; g.lineWidth = fait || i === etape ? 4 : 3; g.setLineDash(fait ? [] : [9, 7]);
    g.beginPath(); g.moveTo(X(a.x), Z(a.z)); g.lineTo(X(b.x), Z(b.z)); g.stroke(); g.setLineDash([]);
    const mx = (X(a.x) + X(b.x)) / 2, mz = (Z(a.z) + Z(b.z)) / 2, ang = Math.atan2(X(b.x) - X(a.x), -(Z(b.z) - Z(a.z)));
    g.save(); g.translate(mx, mz); g.rotate(ang); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 4); g.lineTo(-6, 4); g.closePath(); g.fill(); g.restore();
  }
  // les repères
  pts.forEach((w, i) => {
    const px = X(w.x), pz = Z(w.z);
    if (w.k === "coffre") { g.strokeStyle = "#c01818"; g.lineWidth = 6; g.beginPath(); g.moveTo(px - 12, pz - 12); g.lineTo(px + 12, pz + 12); g.moveTo(px + 12, pz - 12); g.lineTo(px - 12, pz + 12); g.stroke(); ecrire("Trésor", px, pz + 34, 19, "#a01010"); return; }
    if (w.k === "etang") { o_icone(g, "etang", px, pz, 1); ecrire("l'étang", px, pz + 28, 18); return; }
    if (w.k !== "pont") o_icone(g, w.k, px, pz, 1);
    if (w.k !== "lou" && w.k !== "pont") ecrire(w.nom.replace(/^le bord de /, ""), px, pz + 32, 18);
    if (w.k === "lou") ecrire("Lou (départ)", px, pz + 34, 18);
  });
  // le joueur
  if (jp) {
    let px = X(jp.x), pz = Z(jp.z), dehors = px < 12 || pz < 12 || px > W - 12 || pz > H - 12;
    px = Math.max(14, Math.min(W - 14, px)); pz = Math.max(14, Math.min(H - 14, pz));
    g.save(); g.translate(px, pz); g.rotate(o_regard());
    g.fillStyle = "#2a62d8"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill(); g.restore();
    // au départ, « Toi » ne doit pas recouvrir « Lou (départ) » (écrit 34 px sous le repère)
    const lou = pts.find(w => w.k === "lou"), proche = lou && Math.abs(X(lou.x) - px) < 90 && Math.abs(Z(lou.z) - pz) < 40;
    ecrire(dehors ? "Toi (plus loin)" : "Toi", px, proche ? (pz > H - 70 ? pz - 24 : pz + 58) : pz + (pz > H - 40 ? -22 : 32), 18, "#1f46a8");
  }
  // la rose des vents (le nord est en haut de la carte) et l'échelle
  const rx = W - 42, rz = 46;
  g.fillStyle = "rgba(255,250,235,.9)"; g.strokeStyle = "#8a6a3a"; g.lineWidth = 2; g.beginPath(); g.arc(rx, rz, 32, 0, PI2); g.fill(); g.stroke();
  g.fillStyle = "#d23c2f"; g.beginPath(); g.moveTo(rx, rz - 24); g.lineTo(rx + 6, rz); g.lineTo(rx - 6, rz); g.closePath(); g.fill();
  g.fillStyle = "#8a96a6"; g.beginPath(); g.moveTo(rx, rz + 24); g.lineTo(rx + 6, rz); g.lineTo(rx - 6, rz); g.closePath(); g.fill();
  g.font = "bold 15px system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#d23c2f"; g.fillText("N", rx, rz - 26); g.fillStyle = "#2a3a4a"; g.fillText("S", rx, rz + 37); g.fillText("E", rx + 24, rz + 4); g.fillText("O", rx - 24, rz + 4);
  const l20 = 20 * s; g.strokeStyle = "#3a2a18"; g.lineWidth = 3; g.beginPath(); g.moveTo(14, H - 18); g.lineTo(14 + l20, H - 18); g.moveTo(14, H - 24); g.lineTo(14, H - 12); g.moveTo(14 + l20, H - 24); g.lineTo(14 + l20, H - 12); g.stroke();
  ecrire("20 m", 14 + l20 / 2, H - 30, 16);
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
}
function o_maison(g, x, z, k) {
  g.fillStyle = "#e8d0a0"; g.fillRect(x - 9 * k, z - 4 * k, 18 * k, 12 * k);
  g.fillStyle = "#c0523a"; g.beginPath(); g.moveTo(x - 12 * k, z - 4 * k); g.lineTo(x, z - 15 * k); g.lineTo(x + 12 * k, z - 4 * k); g.closePath(); g.fill();
  g.strokeStyle = "#5a3a20"; g.lineWidth = 1.5; g.strokeRect(x - 9 * k, z - 4 * k, 18 * k, 12 * k);
}
function o_icone(g, k, x, z, e) {
  g.save(); g.translate(x, z); g.scale(e, e); g.lineWidth = 2; g.strokeStyle = "#3a2a18";
  if (k === "chene" || k === "saule" || k === "pin") {
    g.fillStyle = "#7a5a3a"; g.fillRect(-3, -2, 6, 14); g.strokeRect(-3, -2, 6, 14);
    g.fillStyle = k === "saule" ? "#9fcf6a" : k === "pin" ? "#2f7a3a" : "#4aa044";
    g.beginPath(); if (k === "pin") g.ellipse(0, -9, 15, 7, 0, 0, PI2); else g.arc(0, -10, 13, 0, PI2); g.fill(); g.stroke();
    if (k === "saule") { g.strokeStyle = "#5a8a3a"; for (let i = -10; i <= 10; i += 5) { g.beginPath(); g.moveTo(i, -4); g.lineTo(i, 6); g.stroke(); } }
  } else if (k === "rocher") {
    g.fillStyle = "#9a9a92"; g.beginPath(); g.moveTo(-16, 8); g.lineTo(-10, -8); g.lineTo(2, -13); g.lineTo(14, -6); g.lineTo(17, 8); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3, -12); g.lineTo(-1, 8); g.stroke();
  } else if (k === "borne") {
    g.fillStyle = "#6a4a2a"; g.fillRect(-2, -12, 4, 22); g.fillStyle = "#f2d27a"; g.fillRect(-12, -14, 24, 9); g.strokeRect(-12, -14, 24, 9);
    g.fillStyle = "#d23c2f"; g.beginPath(); g.moveTo(2, -14); g.lineTo(2, -24); g.lineTo(14, -19); g.closePath(); g.fill();
  } else if (k === "pont") {
    g.strokeStyle = "#6a4a20"; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, 2); g.quadraticCurveTo(0, -14, 18, 2); g.stroke();
    g.lineWidth = 2; for (let i = -12; i <= 12; i += 8) { g.beginPath(); g.moveTo(i, -2); g.lineTo(i, 6); g.stroke(); }
  } else if (k === "etang") {
    g.strokeStyle = "#3f7a3a"; g.lineWidth = 3; for (let i = -8; i <= 8; i += 8) { g.beginPath(); g.moveTo(i, 8); g.lineTo(i + 1, -12); g.stroke(); g.fillStyle = "#7a5a3a"; g.fillRect(i - 2, -16, 4, 8); }
  } else if (k === "lou") {
    g.fillStyle = "#2f7a6a"; g.beginPath(); g.arc(0, 4, 9, 0, PI2); g.fill(); g.stroke(); g.fillStyle = "#f2c9a0"; g.beginPath(); g.arc(0, -8, 7, 0, PI2); g.fill(); g.stroke();
    g.fillStyle = "#e2b23a"; g.fillRect(-8, -15, 16, 5);
  }
  g.restore();
}

// ---------- la fenêtre de la carte ----------
let fond = null, etatAvant = "pre";
function o_texteListe(ch, o) {
  return ch.wps.map((w, i) => {
    if (i === 0 && w.auto) return null;
    return { i, t: i === ch.wps.length - 1 ? o_consigne(ch, i) : o_consigne(ch, i) };
  }).filter(Boolean);
}
function o_rendre() {
  if (!fond) return;
  const o = o_init(), ch = o && o.actuelle ? CH_PAR_ID[o.actuelle] : null, jp = o_sauf(() => joueur.position) || null;
  let h = `<div class="o-haut"><h2>${ch ? "🗺️ " + o_esc(ch.titre) : "🧭 Ma carte au trésor"}</h2><button type="button" class="o-b gris" id="o-ecouter">🔊 Écouter</button><button type="button" class="o-b" id="o-fermer">Fermer</button></div>`;
  h += `<div class="o-soleil">☀ ${o_esc(o_soleilTexte())} Tu regardes vers <b>${o_vers(VENTS[o_vent(o_regard())])}</b>.</div>`;
  if (ch) {
    h += `<canvas id="o-canvas" width="640" height="440" role="img" aria-label="Carte au trésor : ${o_esc(ch.titre)}. Le nord est en haut."></canvas><ol id="o-liste">`;
    for (const it of o_texteListe(ch, o)) h += `<li class="${it.i < o.etape ? "fait" : it.i === o.etape ? "ici" : ""}">${o_esc(it.t)}</li>`;
    h += `</ol><p style="margin:4px 0;font-size:14px">Le haut de la carte, c'est le <b>nord</b>. Ta flèche bleue montre où tu regardes.${o.faites[ch.id] ? " Tu as déjà trouvé ce trésor : tu peux refaire la chasse pour le plaisir." : ""}</p>`;
    h += `<div class="o-rangee"><button type="button" class="o-b" id="o-recommencer">Recommencer cette carte</button><button type="button" class="o-b" id="o-ranger">Ranger la carte</button></div>`;
  } else if (!o.carte) {
    h += `<p>Tu n'as pas encore de carte au trésor. Va voir <b>Lou</b>, au village du pré : Lou t'explique la boussole et te donne ta première carte.</p>`;
  } else h += `<p>Choisis une carte au trésor. Chaque carte te donne des consignes avec les points cardinaux.</p>`;
  if (o.carte) {
    h += `<h3>Mes cartes</h3>`;
    for (const c of CHASSES) {
      const actuelle = o.actuelle === c.id, f = !!o.faites[c.id];
      h += `<div class="o-carte"><b>${o_esc(c.titre)}</b> ${f ? '<span class="o-ok">✔ trésor trouvé</span>' : ""}<p>${o_esc(c.resume)}</p>${actuelle ? "<p><i>En cours</i></p>" : `<button type="button" class="o-b vert" data-chasse="${c.id}">${o.actuelle ? "Changer pour cette carte" : f ? "Refaire cette carte" : "Prendre cette carte"}</button>`}</div>`;
    }
  }
  h += `<div class="o-rangee"><button type="button" class="o-b gris" id="o-boussole-bas">${o.cache ? "Montrer la boussole à l'écran" : "Cacher la boussole à l'écran"}</button></div>`;
  h += `<p style="font-size:13px;margin:8px 0 0">Touche ${(()=>{try{return TOUCHES.k("boussole");}catch(x){return "G";}})()} ou la boussole : ouvrir cette carte · Échap : fermer · Les explications sont dans le carnet, onglet « Orientation ».</p>`;
  fond.querySelector("#o-boite").innerHTML = h;
  const cv = fond.querySelector("#o-canvas");
  if (cv && ch) o_sauf(() => o_dessinerCarte(cv, ch, o.etape, jp));
}
function o_clic(e) {
  if (e.target === fond) { fermerOrientation(); return; }
  const b = e.target.closest("button"); if (!b) return;
  const o = o_init(); if (!o) return;
  if (b.id === "o-fermer") fermerOrientation();
  else if (b.id === "o-ecouter") o_sauf(() => { const t = fond.querySelector("#o-boite").innerText; VOIX.lire(t, { force: true, origine: "orientation" }); });
  else if (b.id === "o-recommencer") { o_recommencer(); o_rendre(); }
  else if (b.id === "o-ranger") { o_abandonner(); o_rendre(); }
  else if (b.id === "o-boussole-bas") { o.cache = !o.cache; o_sauver(); o_rendre(); }
  else if (b.dataset.chasse) { o_commencer(b.dataset.chasse); o_rendre(); }
  const f = fond && fond.querySelector("#o-fermer"); if (f && b.id !== "o-fermer" && document.activeElement === document.body) f.focus();
}
function o_touche(e) {
  if (!fond) return;
  e.stopPropagation();
  if (e.key === "Escape") { e.preventDefault(); fermerOrientation(); }
}
function o_toucheHaut(e) { if (fond) e.stopPropagation(); }
function ouvrirOrientation() {
  if (fond || o_etat() !== "pre" || typeof document === "undefined") return;
  o_calculer();
  etatAvant = o_etat(); try { etat = "orientation"; } catch (e) { /* rien */ }
  fond = document.createElement("div"); fond.id = "o-fond";
  fond.innerHTML = '<div id="o-boite" role="dialog" aria-label="Carte au trésor et boussole"></div>';
  fond.addEventListener("click", o_clic);
  document.body.appendChild(fond);
  window.addEventListener("keydown", o_touche, true); window.addEventListener("keyup", o_toucheHaut, true);
  o_banniere("");
  o_rendre();
  const f = fond.querySelector("#o-fermer"); if (f) f.focus();
}
function fermerOrientation() {
  if (!fond) return;
  window.removeEventListener("keydown", o_touche, true); window.removeEventListener("keyup", o_toucheHaut, true);
  o_sauf(() => VOIX.arreterOrigine("orientation"));
  fond.remove(); fond = null;
  try { if (etat === "orientation") etat = etatAvant; } catch (e) { /* rien */ }
  tCtl = 0;
}
// la touche G (si elle n'est pas déjà prise par une autre action) ouvre la carte
window.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = (e.key || "").toLowerCase();
  if (o_etat() !== "pre" || fond || !bouton) return;
  if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
  let a = null; try { a = TOUCHES.action(k); } catch (x) { /* rien */ }
  if (a !== "boussole") return;   // la touche de la boussole se choisit dans Réglages > Touches (G au départ)
  if (document.documentElement.classList.contains("v-ouvert")) return;   // dans le viseur, G sert à la grille
  ouvrirOrientation();
});

// ---------- la page du carnet ----------
function orientationHtml() {
  const o = o_init();
  let h = `<div class="o-page" id="o-page"><div class="o-haut"><h3 style="margin:0;flex:1">🧭 Orientation et boussole</h3><button type="button" class="o-b gris" onclick="orientationEcouter()">🔊 Écouter</button>${o ? '<button type="button" class="o-b vert" onclick="orientationOuvrirDepuisCarnet()">Ouvrir ma carte</button>' : ""}</div>
  <div class="o-soleil">☀ ${o_esc(o_soleilTexte())}</div>
  <h3>Les quatre points cardinaux</h3>
  <p>Pour savoir où l'on va, on utilise quatre directions : le <b>nord</b>, l'<b>est</b>, le <b>sud</b> et l'<b>ouest</b>. Pour t'en souvenir : <b>N</b>ord, <b>E</b>st, <b>S</b>ud, <b>O</b>uest, dans le sens des aiguilles d'une montre. Entre deux, il y a le nord-est, le sud-est, le sud-ouest et le nord-ouest.</p>
  <svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="Rose des vents : nord en haut, est à droite, sud en bas, ouest à gauche" style="display:block;margin:4px auto"><g font-family="system-ui,sans-serif" font-weight="700" text-anchor="middle"><circle cx="110" cy="75" r="52" fill="#fff" stroke="#8a6a3a" stroke-width="3"/><polygon points="110,28 118,75 102,75" fill="#d23c2f"/><polygon points="110,122 118,75 102,75" fill="#8a96a6"/><polygon points="62,75 110,67 110,83" fill="#8a96a6"/><polygon points="158,75 110,67 110,83" fill="#8a96a6"/><text x="110" y="20" font-size="16" fill="#d23c2f">Nord</text><text x="110" y="144" font-size="16">Sud</text><text x="190" y="80" font-size="16">Est</text><text x="30" y="80" font-size="16">Ouest</text></g></svg>
  <h3>Le soleil, un bon repère</h3>
  <ul><li>Le matin, le soleil se lève à peu près à l'<b>est</b>.</li><li>À midi, il est haut dans le ciel, vers le <b>sud</b> (chez nous, dans la moitié nord de la Terre).</li><li>Le soir, il se couche à peu près à l'<b>ouest</b>.</li><li>Sur ta boussole du jeu, le petit soleil jaune te montre où il est.</li></ul>
  <p><b>Attention :</b> on ne regarde jamais le soleil en face, même avec des lunettes de soleil : ça abîme les yeux. On regarde plutôt l'ombre des arbres.</p>
  <h3>La boussole</h3>
  <p>Une vraie boussole a une petite aiguille aimantée (une aiguille qui est un petit aimant). La Terre est un peu comme un gros aimant : l'aiguille se tourne toute seule vers le nord. Une fois que tu sais où est le nord, tu trouves les trois autres directions. Dans le jeu, le <b>N rouge</b> montre le nord, et la lettre au centre dit vers où tu regardes.</p>
  <p>On dit parfois que la mousse pousse seulement du côté nord des arbres. Ce n'est pas sûr : elle pousse surtout là où il y a de l'humidité et de l'ombre. Mieux vaut se fier à une vraie boussole !</p>
  <h3>Lire une carte</h3>
  <ul><li>Le <b>haut</b> de la carte est le nord.</li><li>Les petits <b>dessins</b> (arbre, rocher, pont, étang) sont des repères : ils servent à vérifier que tu es au bon endroit.</li><li>Les <b>pointillés</b> sont le chemin à suivre, et la croix rouge marque le trésor.</li><li>La barre « <b>20 m</b> » montre la taille de 20 mètres : on s'en sert pour savoir si c'est loin.</li><li>Tourne-toi pour que ce que tu vois devant toi soit en haut de ta carte : tout devient plus simple.</li></ul>
  <div class="o-adulte"><b>Dans la vraie vie</b><ul><li>On part toujours avec un adulte, et on dit où on va.</li><li>On reste sur les sentiers et on ne s'éloigne pas du groupe.</li><li>Si on ne sait plus où on est, on s'arrête, on reste calme et on appelle l'adulte.</li><li>On ne touche pas aux nids et on ne dérange pas les animaux.</li></ul></div>
  <h3>Mes trouvailles</h3>`;
  const tv = o ? o.trouvailles : [];
  if (!tv.length) h += `<p>Aucune pour l'instant. Parle à Lou, au village du pré : au bout de chaque carte au trésor, un coffre t'attend.</p>`;
  else h += tv.map(id => `<div class="o-trouv"><span aria-hidden="true">${TROUVAILLES[id].ic}</span><span><b>${o_esc(TROUVAILLES[id].nom)}</b> : ${o_esc(TROUVAILLES[id].texte)}</span></div>`).join("");
  const nf = o ? CHASSES.filter(c => o.faites[c.id]).length : 0;
  h += `<p>Cartes au trésor réussies : <b>${nf} / ${CHASSES.length}</b>.</p></div>`;
  return h;
}
function orientationEcouter() { o_sauf(() => { const el = document.getElementById("o-page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "orientation" }); }); }
function orientationOuvrirDepuisCarnet() {
  o_sauf(() => fermerCarnet());
  setTimeout(() => { if (o_etat() === "pre") ouvrirOrientation(); }, 0);
}

// ---------- mise en route ----------
function preparerOrientation(scene, mondeJeu) {
  if (prets && groupe) return;
  o_calculer();
  o_poserMonde(scene);
  o_poserLou();
  o_creerBoussole();
  o_init();
  o_synchro(true);
}

window.preparerOrientation = preparerOrientation;
window.majOrientation = majOrientation;
window.orientationProche = orientationProche;
window.orientationHtml = orientationHtml;
window.ouvrirOrientation = ouvrirOrientation;
window.fermerOrientation = fermerOrientation;
window.orientationEcouter = orientationEcouter;
window.orientationOuvrirDepuisCarnet = orientationOuvrirDepuisCarnet;
window.orientationPourEssais = () => ({
  lou: LOU, chasses: CHASSES.map(c => ({ id: c.id, wps: c.wps.map(w => ({ k: w.k, x: +w.x.toFixed(1), z: +w.z.toFixed(1) })), consignes: c.wps.map((w, i) => o_consigne(c, i)) })),
  o: o_init(), banniere: banniere ? banniere.textContent : "", cibleLoin, ouverte: !!fond, coffreVisible: !!(meshCoffre && meshCoffre.visible),
  soleil: o_soleil(), regard: o_regard(),
  ouvrirCoffre: o_ouvrirCoffre, commencer: o_commencer, ctl: o_ctl, rendre: o_rendre,
});
})();
