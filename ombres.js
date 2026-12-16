// ombres.js : LES OMBRES CHINOISES (A-FAIRE section 38, Codeur 175).
// Le soir (après le coucher du soleil, 18 h, et avant l'heure du coucher, 21 h), depuis la fenêtre « Mon refuge » (bouton) :
// dans l'histoire, un adulte a posé une petite lampe électrique et accroché un drap (JAMAIS de bougie ni de flamme).
// 5 vraies ombres de mains, faciles : lapin, chien, oiseau qui vole, escargot, canard.
// Pour chacune : un canvas 2D montre les mains (dessin simple, de côté, vues par la lampe) et l'ombre sur le drap, ÉTAPE PAR ÉTAPE ;
// puis l'enfant choisit la bonne position parmi 3 (une erreur est expliquée, sans aucune pénalité) ; bravo, une ombre qui bouge, un fait vrai.
// Le DESSIN DES MAINS ET L'OMBRE VIENNENT DES MÊMES FORMES (doigts = capsules, paume = ellipse) : l'ombre est la silhouette exacte des mains dessinées.
// L'expérience : un curseur (ou deux boutons) avance ou recule les mains entre la lampe et le drap ; calcul juste (triangles semblables) :
//   taille de l'ombre = taille des mains x (distance lampe-drap / distance lampe-mains) ; bord flou (lampe de 4 cm, pas un point) = 4 cm x (D - x) / x.
// INTERFACE (globales) : ombresOuvrir() ; ombresSoir() (vrai entre 18 h et 21 h) ; ombresHtml() / ombresEcouter() : onglet du carnet ; ombresComplet(partie) : trophée ; ombresEssais()
// DONNÉES : partie.ombres = { v, faits: { lapin, chien, oiseau, escargot, canard : jour }, vues: { lumiere, taille, securite : 1 }, exp: 0 | 1, essais }.
//   Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture. Aucun objet 3D.
"use strict";

(function () {
const SOIR_DEB = 18, SOIR_FIN = 21;
const D_DRAP = 200, T_MAINS = 18, T_LAMPE = 4, X_MIN = 50, X_MAX = 150, X_DEPART = 100;   // cm
const P_ANIMAL = 6, P_FICHE = 2, P_EXP = 5;
const SECURITE = "Dans l'histoire, un adulte pose la lampe (électrique, jamais une bougie) et accroche le drap. On ne touche pas l'ampoule, elle peut être chaude, et on ne la regarde pas fixement.";
const W = 330, HS = 210;   // taille (en unités) du dessin des étapes

// ---------- les formes : cap = doigt ou bras (une capsule), ell = paume ou poing (une ellipse) ----------
const cap = (x1, y1, x2, y2, r, e) => ({ k: "c", a: [x1, y1, x2, y2, r], e });
const ell = (cx, cy, rx, ry, rot, e) => ({ k: "o", a: [cx, cy, rx, ry, rot || 0], e });
function dir(bx, by, ang, len) { return [bx + Math.sin(ang) * len, by - Math.cos(ang) * len]; }   // ang = 0 : vers le haut ; positif : vers la droite
const tige = (bx, by, ang, len, r, e) => { const p = dir(bx, by, ang, len); return cap(bx, by, p[0], p[1], r, e); };

// t = temps en secondes (0 = position de repos). e = l'étape où la forme apparaît.
function poseLapin(t) {
  const w = Math.sin(t * 7) * 0.12;
  return [cap(82, 214, 99, 172, 17, 0), ell(106, 148, 34, 28, 0, 0),
    tige(94, 128, -0.12 + w, 100, 9.5, 1), tige(118, 126, 0.2 - w, 104, 9.5, 1),
    cap(132, 146, 168, 156, 10, 2), cap(124, 170, 164, 164, 9, 2)];
}
function poseChien(t) {
  const j = 0.1 + 0.1 * Math.sin(t * 6);
  return [cap(30, 228, 92, 178, 18, 0), ell(112, 150, 40, 33, 0, 0),
    ell(98, 104, 13, 30, -0.2, 1), ell(94, 80, 7, 9, -0.2, 1),
    cap(138, 146, 196, 142, 14, 2), ell(200, 141, 11, 10, 0, 2),
    cap(134, 177, 134 + 50 * Math.cos(j), 177 + 50 * Math.sin(j), 11, 3)];
}
function poseOiseau(t) {
  const f = Math.sin(t * 7) * 0.3, P = [cap(143, 232, 160, 198, 13, 0), cap(187, 232, 170, 198, 13, 0), ell(165, 175, 24, 30, 0, 0),
    cap(162, 152, 165, 115, 8, 1), ell(168, 106, 13, 11, 0, 1), cap(178, 106, 194, 111, 4, 1)];
  const A = [-0.95, -1.12, -1.29, -1.46], L = [72, 84, 80, 66];
  for (let i = 0; i < 4; i++) {
    const a = A[i] - f, g = tige(146 - i * 1.5, 150 + i * 5, a, L[i], 7.5, 2);
    P.push(g);
    P.push(cap(330 - g.a[0], g.a[1], 330 - g.a[2], g.a[3], 7.5, 2));
  }
  return P;
}
function poseEscargot(t) {
  const s = Math.sin(t * 5) * 0.1, a1 = dir(150, 194, 0.3 + s, 72), a2 = dir(170, 196, 0.62 - s, 72);
  return [cap(32, 205, 70, 205, 14, 0), ell(100, 203, 32, 15, 0, 0), cap(128, 205, 200, 206, 11, 0),
    cap(20, 178, 74, 152, 14, 1), ell(110, 158, 40, 36, 0, 1), ell(80, 146, 13, 11, 0, 1),   /* Codeur 177 : l'avant-bras du poing part du bas à gauche (comme celui de la main à plat) au lieu de pointer en haut à gauche, ce qui faisait un bec */
   
    cap(150, 194, a1[0], a1[1], 6.5, 2), ell(a1[0], a1[1], 8, 8, 0, 2), cap(170, 196, a2[0], a2[1], 6.5, 2), ell(a2[0], a2[1], 8, 8, 0, 2)];
}
function poseCanard(t) {
  const o = 0.1 + 0.08 * Math.sin(t * 5);
  return [cap(150, 226, 153, 132, 12, 1), cap(75, 196, 22, 168, 13, 0), ell(118, 190, 50, 24, 0, 0),
    ell(160, 118, 19, 17, 0, 2), cap(176, 114, 222, 116, 6, 2), cap(176, 128, 176 + 44 * Math.cos(o), 128 + 44 * Math.sin(o), 5, 2)];
}

const ANIMAUX = [
  { id: "lapin", nom: "Le lapin", ico: "🐰", un: "un lapin", le: "le lapin", pose: poseLapin,
    desc: "une main de côté : deux doigts levés, le pouce touche les deux derniers doigts",
    trait: "deux doigts levés font les longues oreilles, le pouce touche les deux derniers doigts pour faire le museau",
    etapes: [
      { e: 0, t: "Lève une main devant la lampe, tournée de côté, le bras bien droit." },
      { e: 1, t: "Lève l'index et le majeur, un peu écartés : ce sont les deux longues oreilles." },
      { e: 2, t: "Replie l'annulaire et l'auriculaire, et touche-les avec le pouce : voilà le museau." },
      { e: 2, t: "Fais bouger doucement les deux oreilles : le lapin écoute.", anim: true }],
    fait: "Le lapin de garenne a de grandes oreilles qui bougent dans tous les sens : elles l'aident à entendre un danger de très loin." },
  { id: "chien", nom: "Le chien", ico: "🐶", un: "un chien", le: "le chien", pose: poseChien,
    desc: "une main de côté : le pouce levé, deux doigts collés devant, deux doigts collés dessous",
    trait: "le pouce levé fait l'oreille, deux doigts collés devant font le museau et les deux autres font la mâchoire",
    etapes: [
      { e: 0, t: "Tends le bras à l'horizontale, la main de côté devant la lampe." },
      { e: 1, t: "Lève le pouce : c'est l'oreille. Plie un peu son bout pour qu'elle retombe." },
      { e: 2, t: "Garde l'index et le majeur collés, tendus vers l'avant : c'est le museau." },
      { e: 3, t: "Tends l'annulaire et l'auriculaire collés sous le museau : c'est la mâchoire. Ouvre et ferme doucement : le chien aboie !", anim: true }],
    fait: "Un chien entend beaucoup mieux que nous, et surtout les sons très aigus que nous n'entendons pas du tout." },
  { id: "oiseau", nom: "L'oiseau qui vole", ico: "🕊️", un: "un oiseau", le: "l'oiseau", pose: poseOiseau,
    desc: "deux mains croisées, les pouces accrochés, tous les doigts écartés",
    trait: "les deux mains sont croisées, les pouces accrochés font la tête, les doigts écartés font les ailes",
    etapes: [
      { e: 0, t: "Croise les deux poignets devant la lampe, les paumes vers toi : c'est le corps de l'oiseau." },
      { e: 1, t: "Accroche les deux pouces l'un à l'autre, vers le haut : c'est le cou et la tête." },
      { e: 2, t: "Écarte tous les doigts de chaque côté : ce sont les ailes." },
      { e: 2, t: "Bats des ailes en pliant les poignets : l'oiseau vole !", anim: true }],
    fait: "Quand un oiseau bat des ailes, il pousse l'air vers le bas : l'air le pousse alors vers le haut et vers l'avant, et il vole." },
  { id: "escargot", nom: "L'escargot", ico: "🐌", un: "un escargot", le: "l'escargot", pose: poseEscargot,
    desc: "un poing posé sur le dos d'une main à plat, deux doigts levés devant",
    trait: "un poing posé sur le dos d'une main à plat fait la coquille, et deux doigts levés font les antennes",
    etapes: [
      { e: 0, t: "Mets une main à plat devant la lampe, les doigts vers l'avant : c'est le pied de l'escargot." },
      { e: 1, t: "Pose l'autre main en poing sur le dos de la première : c'est la coquille." },
      { e: 2, t: "Lève l'index et le majeur de la main à plat : ce sont les antennes." },
      { e: 2, t: "Fais-les bouger doucement : l'escargot avance.", anim: true }],
    fait: "Les deux grandes antennes de l'escargot portent ses yeux au bout. Il peut les rentrer comme un doigt de gant s'il a peur." },
  { id: "canard", nom: "Le canard", ico: "🦆", un: "un canard", le: "le canard", pose: poseCanard,
    desc: "deux mains : un poing à plat comme un petit bateau, et un bras levé dont la main fait un bec plat",
    trait: "un poing à plat fait le corps, un bras levé fait le long cou, et la main au bout fait le bec : quatre doigts collés en haut, le pouce en bas",
    etapes: [
      { e: 0, t: "Mets un poing à plat devant la lampe, le dos en haut : c'est le corps du canard. Son avant-bras reste en arrière : c'est la queue." },
      { e: 1, t: "Lève l'autre bras derrière le corps : c'est le long cou." },
      { e: 2, t: "Au bout, fais le bec : les quatre doigts collés en haut, le pouce en bas." },
      { e: 2, t: "Ouvre et ferme le bec : coin-coin !", anim: true }],
    fait: "Le canard graisse ses plumes avec son bec : l'eau glisse dessus et ne les mouille pas." },
];
const IDS = ANIMAUX.map(a => a.id);
const FICHES = [
  { id: "lumiere", nom: "L'ombre, c'est quoi ?", ico: "🔦",
    t: "La lumière va toujours tout droit. Tes mains sont en travers de son chemin : elles bloquent la lumière, qui ne peut ni les traverser ni tourner autour. Derrière tes mains, le drap reste sombre : c'est l'ombre. Une ombre, c'est un endroit où la lumière n'arrive pas, et sa forme est la forme de ce qui bloque la lumière." },
  { id: "taille", nom: "Grande ou petite, nette ou floue", ico: "📏",
    t: "La lumière part de la lampe en lignes droites. Plus tes mains sont près de la lampe, plus l'ombre est grande : avec un drap à 200 cm de la lampe, des mains à 50 cm font une ombre 4 fois plus grande (200 divisé par 50), et à 100 cm elle est 2 fois plus grande. Elle est aussi plus floue, parce qu'une ampoule n'est pas un point : sa lumière arrive de plusieurs côtés. Plus les mains sont près du drap, plus l'ombre est petite et nette." },
  { id: "securite", nom: "Pour jouer en sécurité", ico: "🛡️", t: SECURITE + " On garde les fils de la lampe à l'écart pour ne pas trébucher." },
];
const FI = FICHES.map(f => f.id);
const VOIX_OK = "Bravo, tu as trouvé la bonne position !";

function om_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function om_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function om_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function om_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function om_jour() { const a = om_amb(); return a && om_num(a.jour) ? Math.floor(a.jour) : 0; }
function om_heure() { const a = om_amb(); return a && om_num(a.heure) ? a.heure : 12; }
function om_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function ombresSoir() { const h = om_heure(); return h >= SOIR_DEB && h < SOIR_FIN; }
function om_donner(n) { const p = om_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; om_sauf(() => majEquipe()); om_sauf(() => sonEffet("piece")); } }
function om_trophee() {
  let tro = ""; const p = om_partie();
  om_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function om_donnees() {
  const p = om_partie(); if (!p) return null;
  let d = p.ombres;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ombres = {};
  d.v = 1;
  for (const [cle, ids] of [["faits", IDS], ["vues", FI]]) {
    if (!d[cle] || typeof d[cle] !== "object" || Array.isArray(d[cle])) d[cle] = {};
    for (const k of Object.keys(d[cle])) {
      if (ids.indexOf(k) < 0) delete d[cle][k];
      else if (cle === "faits") { if (om_num(d.faits[k]) && d.faits[k] >= 0) d.faits[k] = Math.floor(d.faits[k]); else delete d.faits[k]; }
      else if (!d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
    }
  }
  d.exp = d.exp ? 1 : 0;
  d.essais = om_num(d.essais) ? Math.max(0, Math.min(9999, Math.floor(d.essais))) : 0;
  return d;
}
function om_nbFaits(d) { return d ? IDS.filter(k => om_num(d.faits[k])).length : 0; }
function om_nbVues(d) { return d ? FI.filter(k => d.vues[k]).length : 0; }
function ombresComplet(p) { try { const d = p && p.ombres; return !!d && !!d.faits && !!d.vues && !!d.exp && IDS.every(k => om_num(d.faits[k]) && d.faits[k] >= 0) && FI.every(k => !!d.vues[k]); } catch (e) { return false; } }
function om_cherche(id) { return ANIMAUX.find(a => a.id === id); }
function om_pct(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }

// ---------- le dessin ----------
function om_bbox(K) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let s = 0; s < 9; s++) for (const p of K.pose(s * 0.2)) {
    if (p.k === "c") { const r = p.a[4]; x0 = Math.min(x0, p.a[0] - r, p.a[2] - r); x1 = Math.max(x1, p.a[0] + r, p.a[2] + r); y0 = Math.min(y0, p.a[1] - r, p.a[3] - r); y1 = Math.max(y1, p.a[1] + r, p.a[3] + r); }
    else { const r = Math.max(p.a[2], p.a[3]); x0 = Math.min(x0, p.a[0] - r); x1 = Math.max(x1, p.a[0] + r); y0 = Math.min(y0, p.a[1] - r); y1 = Math.max(y1, p.a[1] + r); }
  }
  return { x0, y0, x1, y1 };
}
function om_ajuste(K, px, py, pw, ph, mult) {   // le dessin tient dans le rectangle (px, py, pw, ph)
  const b = om_bbox(K), s = Math.min(pw / (b.x1 - b.x0), ph / (b.y1 - b.y0)) * (mult || 1);
  return { s, ox: px + (pw - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy: py + (ph - (b.y1 - b.y0) * s) / 2 - b.y0 * s };
}
function om_trace(ctx, T, p, plus) {   // le chemin d'une forme (plus = épaisseur ajoutée, en unités)
  if (p.k === "c") { ctx.beginPath(); ctx.moveTo(T.ox + p.a[0] * T.s, T.oy + p.a[1] * T.s); ctx.lineTo(T.ox + p.a[2] * T.s, T.oy + p.a[3] * T.s); }
  else { ctx.beginPath(); ctx.ellipse(T.ox + p.a[0] * T.s, T.oy + p.a[1] * T.s, (p.a[2] + plus / 2) * T.s, (p.a[3] + plus / 2) * T.s, p.a[4], 0, Math.PI * 2); }
}
function om_peau(ctx, k, T, parts, n) {   // les mains en couleur chair, avec un contour
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const p of parts) {
    if (p.e > n) continue;
    om_trace(ctx, T, p, 3);
    if (p.k === "c") { ctx.strokeStyle = "#9a5f3a"; ctx.lineWidth = (2 * p.a[4] + 3) * T.s; ctx.stroke(); } else { ctx.fillStyle = "#9a5f3a"; ctx.fill(); }
  }
  for (const p of parts) {
    if (p.e > n) continue;
    om_trace(ctx, T, p, 0);
    const c = p.e === n ? "#ffd2a8" : "#f2b98e";
    if (p.k === "c") { ctx.strokeStyle = c; ctx.lineWidth = 2 * p.a[4] * T.s; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); }
  }
  ctx.restore();
}
let SIL = null;
function om_ombre(ctx, k, T, parts, n, flou, rect) {   // l'ombre : la silhouette exacte des mêmes formes, floutée ; une seule couche (pas plus noir là où ça se recouvre)
  const cv = ctx.canvas;
  if (!SIL) SIL = document.createElement("canvas");
  SIL.width = cv.width; SIL.height = cv.height;
  const s = SIL.getContext("2d"); s.setTransform(k, 0, 0, k, 0, 0); s.lineCap = "round"; s.lineJoin = "round"; s.fillStyle = s.strokeStyle = "#000";
  for (const p of parts) {
    if (p.e > n) continue;
    om_trace(s, T, p, 0);
    if (p.k === "c") { s.lineWidth = 2 * p.a[4] * T.s; s.stroke(); } else s.fill();
  }
  const OFF = cv.width + 60;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath(); ctx.rect(rect[0] * k, rect[1] * k, rect[2] * k, rect[3] * k); ctx.clip();
  ctx.shadowColor = "rgba(22,20,52,0.9)"; ctx.shadowBlur = Math.max(0, flou) * k; ctx.shadowOffsetX = OFF; ctx.shadowOffsetY = 0;
  ctx.drawImage(SIL, -OFF, 0);
  ctx.restore();
}
function om_drap(ctx, k, r) {   // le drap éclairé par la lampe
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
  const g = ctx.createRadialGradient(r[0] + r[2] * 0.45, r[1] + r[3] * 0.45, 8, r[0] + r[2] * 0.5, r[1] + r[3] * 0.5, Math.max(r[2], r[3]) * 0.8);
  g.addColorStop(0, "#fff8dc"); g.addColorStop(1, "#d9c78f");
  ctx.fillStyle = g; ctx.fillRect(r[0], r[1], r[2], r[3]);
  ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 2; ctx.strokeRect(r[0], r[1], r[2], r[3]);
  ctx.restore();
}
function om_texte(ctx, k, t, x, y, c, taille, al) {
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.fillStyle = c || "#fff"; ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.textAlign = al || "center"; ctx.fillText(t, x, y); ctx.restore();
}
function om_fond(ctx, k, w, h) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#1c2038"; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
// les étapes : à gauche les mains, à droite l'ombre sur le drap
function om_scene(cv, K, n, t) {
  const ctx = cv.getContext("2d"), k = cv.width / W, parts = K.pose(t);
  om_fond(ctx, k);
  const L = [5, 24, 155, 176], R = [170, 24, 155, 176];
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.fillStyle = "#343c63"; ctx.fillRect(L[0], L[1], L[2], L[3]); ctx.restore();
  om_texte(ctx, k, "Tes mains (vues de côté)", L[0] + L[2] / 2, 17, "#ffe9c8", 12);
  om_texte(ctx, k, "L'ombre sur le drap", R[0] + R[2] / 2, 17, "#ffe9c8", 12);
  const T1 = om_ajuste(K, L[0] + 6, L[1] + 6, L[2] - 12, L[3] - 12), T2 = om_ajuste(K, R[0] + 6, R[1] + 6, R[2] - 12, R[3] - 12);
  om_peau(ctx, k, T1, parts, n);
  om_drap(ctx, k, R);
  om_ombre(ctx, k, T2, parts, n, 3, R);
}
function om_choix(cv, K, t) {   // l'ombre seule, grande
  const ctx = cv.getContext("2d"), k = cv.width / W, R = [5, 5, 320, 190];
  om_fond(ctx, k); om_drap(ctx, k, R);
  om_ombre(ctx, k, om_ajuste(K, 20, 12, 290, 176), K.pose(t), 9, 3, R);
}
function om_main(cv, K) {   // une position de mains (pour un choix)
  const ctx = cv.getContext("2d"), k = cv.width / 150;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#343c63"; ctx.fillRect(0, 0, cv.width, cv.height);
  om_peau(ctx, k, om_ajuste(K, 6, 6, 138, 128), K.pose(0), 9);
}
let ANIM = null;
function om_anime(cv, dessine, anime) {   // dessine ; si anime, boucle (30 images par seconde au plus) tant que le canvas est dans la page
  if (!cv || !cv.getContext) return;
  const token = ANIM = {};
  if (!anime || om_reduit()) { dessine(0); return; }
  const t0 = performance.now(); let der = 0;
  (function pas(now) {
    if (ANIM !== token || !document.body.contains(cv)) return;
    now = now || performance.now();
    if (now - der > 33) { der = now; dessine((now - t0) / 1000); }
    requestAnimationFrame(pas);
  })(t0);
}
const IMG = {};
function om_image(K) {   // image fixe finale (mains + ombre), pour le carnet
  if (IMG[K.id]) return IMG[K.id];
  return IMG[K.id] = om_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = HS * 2; om_scene(cv, K, 9, 0); return cv.toDataURL("image/png"); }) || "";
}

// ---------- l'expérience ----------
function om_geo(x) {   // les calculs (cm) : triangles semblables
  const f = D_DRAP / x, ombre = T_MAINS * f, flou = T_LAMPE * (D_DRAP - x) / x;
  return { x, fois: f, ombre, flou, ombreNette: Math.max(0, ombre - flou) };
}
function om_exp(cv, K, x, t) {
  const ctx = cv.getContext("2d"), k = cv.width / W, G = om_geo(x);
  om_fond(ctx, k);
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
  const X0 = 22, X1 = 300, pc = (X1 - X0) / D_DRAP, cy = 76, xh = X0 + x * pc;
  const hh = T_MAINS * pc / 2, yE = hh * G.fois, yP = Math.min(74, (G.ombre + G.flou) / 2 * pc), yU = Math.min(74, Math.max(0, G.ombreNette) / 2 * pc);
  // le drap vu de dessus (un trait vertical), puis l'ombre dessus : bords flous (gris) et ombre pleine (sombre)
  ctx.fillStyle = "#f8f1d8"; ctx.fillRect(X1 - 3, 2, 7, 148);
  ctx.fillStyle = "#8d8a9a"; ctx.fillRect(X1 - 3, cy - yP, 7, 2 * yP);
  ctx.fillStyle = "#1e1b36"; ctx.fillRect(X1 - 3, cy - yU, 7, 2 * yU);
  // les rayons : de la lampe, par le haut et le bas des mains, jusqu'au drap
  ctx.lineWidth = 1.5;
  for (const sg of [-1, 1]) {
    ctx.strokeStyle = "rgba(255,225,120,.9)"; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(X0, cy); ctx.lineTo(xh, cy + sg * hh); ctx.stroke();
    ctx.strokeStyle = "rgba(255,225,120,.45)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xh, cy + sg * hh); ctx.lineTo(X1 - 3, cy + sg * Math.min(74, yE)); ctx.stroke(); ctx.setLineDash([]);
  }
  // les mains (une barre de 18 cm)
  ctx.fillStyle = "#f2b98e"; ctx.strokeStyle = "#9a5f3a"; ctx.lineWidth = 2; ctx.fillRect(xh - 3, cy - hh, 6, 2 * hh); ctx.strokeRect(xh - 3, cy - hh, 6, 2 * hh);
  // la lampe
  const gl = ctx.createRadialGradient(X0, cy, 1, X0, cy, 16); gl.addColorStop(0, "#fff6b0"); gl.addColorStop(1, "rgba(255,230,120,0)");
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(X0, cy, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe46a"; ctx.beginPath(); ctx.arc(X0, cy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b6f86"; ctx.fillRect(X0 - 10, cy + 10, 8, 5);
  ctx.restore();
  om_texte(ctx, k, "lampe", X0 + 4, 12, "#ffe9c8", 11);
  om_texte(ctx, k, "mains", xh, 150, "#ffd2a8", 11);
  om_texte(ctx, k, "drap", X1 - 6, 12, "#ffe9c8", 11, "right");
  om_texte(ctx, k, "mains à " + Math.round(x) + " cm · drap à " + D_DRAP + " cm de la lampe", 165, 164, "#ffffff", 11);
  // l'ombre sur le drap : même échelle partout (f = 1 pour 3,5 fois la taille des mains)
  const R = [5, 172, 320, 126];
  om_drap(ctx, k, R);
  const u = 150 / T_MAINS / 4.8, fit = om_ajuste(K, 0, 0, 150, 150), s0 = fit.s * (G.fois / 4.8), bb = om_bbox(K);
  const T = { s: s0, ox: R[0] + R[2] / 2 - (bb.x0 + bb.x1) / 2 * s0, oy: R[1] + R[3] / 2 - (bb.y0 + bb.y1) / 2 * s0 };
  om_ombre(ctx, k, T, K.pose(t), 9, Math.min(20, G.flou * u * 0.5), R);
}

// ---------- la fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function om_css() {
  if (document.getElementById("om_css")) return;
  const s = document.createElement("style"); s.id = "om_css";
  s.textContent =
    "#om_fond{position:fixed;inset:0;z-index:71;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(8,10,28,.86);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#om_boite{background:#fbf6e6;color:#2a2418;border-radius:16px;border:6px solid #3d4a8a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    "#om_boite h2{margin:0 0 8px;text-align:center}.om_p{margin:6px 0;line-height:1.45}.om_dom{background:#fff;border-left:6px solid #3d4a8a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".om_dom.om_no{border-left-color:#c07a00;background:#fff4dc}.om_dom.om_oui{border-left-color:#2a8a4a;background:#effaf0}.om_ok{color:#1f6a2a;font-weight:700}.om_s{font-size:.88em;opacity:.85;margin-top:2px}" +
    ".om_cv{display:block;width:min(100%,560px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #3d4a8a;background:#1c2038}" +
    "#om_cv[height='600']{width:min(100%,440px)}" +
    ".om_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".om_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#ddd3b0;color:#2a2418;text-align:center}" +
    ".om_b.om_v{background:#3d4a8a;color:#fff}.om_b.om_g{background:#6d7a86;color:#fff}.om_b[disabled]{opacity:.5;cursor:default}.om_b:focus{outline:3px solid #e2a21a}" +
    ".om_l{display:flex;flex-direction:column;gap:8px;margin:8px 0}.om_l .om_b{text-align:left;white-space:normal;width:100%}" +
    ".om_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.om_pt i{width:12px;height:12px;border-radius:50%;background:#cfc7a8}.om_pt i.on{background:#3d4a8a}" +
    ".om_g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(76px * var(--z,1)),1fr));gap:8px;margin:8px 0}" +
    ".om_t{display:flex;flex-direction:column;align-items:center;gap:4px;font:inherit;border:3px solid #3d4a8a;border-radius:12px;padding:6px;background:#fff;color:#2a2418;cursor:pointer;min-height:48px}" +
    ".om_t canvas{width:100%;max-width:170px;height:auto;border-radius:8px;display:block}.om_t span{font-size:.85em;line-height:1.3}.om_t:focus{outline:3px solid #e2a21a}.om_t.om_x{opacity:.5;border-style:dashed}" +
    ".om_cur{display:flex;gap:8px;align-items:center;margin:8px 0}.om_cur input{flex:1;min-height:44px;accent-color:#3d4a8a}" +
    ".om_im{display:block;width:min(100%,420px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #3d4a8a}" +
    "@media (max-width:560px){#om_boite{padding:12px}}";
  document.head.appendChild(s);
}
function om_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ANIM = null;
  om_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function om_fenetre(titre, html, boutons, texteVoix, touchesF) {
  om_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  om_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "om_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "om_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "om_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "om_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    if (x.dans) { let ch = b.querySelector(".om_l"); if (!ch) { ch = document.createElement("div"); ch.className = "om_l"; b.insertBefore(ch, nav); } ch.appendChild(bt); }
    else nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "om_b om_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "ombres" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "om_b om_g"; fer.id = "om_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", om_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    const saisie = /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "");
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); om_fermer(); }
    else if (touchesF && touchesF[e.key] && !saisie) { e.preventDefault(); e.stopImmediatePropagation(); touchesF[e.key](); }
    else if (!saisie) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function om_toile(id, aria, h) { return "<canvas id='" + id + "' class='om_cv' width='" + (W * 2) + "' height='" + (h * 2) + "' role='img' aria-label='" + esc(aria) + "'></canvas>"; }

// hors du soir : on n'ouvre pas, gentiment
function om_garde() {
  if (ombresSoir()) return true;
  const h = om_heure();
  const msg = h < SOIR_DEB ? "Il fait encore jour : avec la lumière du jour, on ne verrait pas bien l'ombre de nos mains. Reviens le soir, quand le soleil est couché (à partir de 18 h) et que l'adulte a posé la lampe."
    : "Il se fait tard : l'adulte range la lampe et le drap, et il est l'heure d'aller se coucher. On rejouera demain soir !";
  om_fenetre("Les ombres chinoises", "<p class='om_p'>🌙 " + esc(msg) + "</p>", [], msg);
  return false;
}

// ---------- les écrans ----------
function om_accueil(message) {
  const d = om_donnees(); if (!d || !om_garde()) return;
  ANIM = null;
  let h = "";
  if (message) h += "<p class='om_p om_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='om_dom om_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='om_p'>🔦 C'est le soir. Un adulte a posé une petite lampe électrique sur la table et accroché un drap blanc au mur. Entre la lampe et le drap, tes mains vont devenir des animaux ! Regarde la position, puis retrouve-la parmi trois.</p>";
  const b = [];
  for (const K of ANIMAUX) { const fait = om_num(d.faits[K.id]); b.push({ t: K.ico + " " + K.nom + (fait ? " : réussi !" : ""), cl: fait ? "" : "om_v", dans: true, f: () => om_voir(K.id, 0) }); }
  b.push({ t: "🔬 L'expérience : grande ou petite ?" + (d.exp ? " (faite)" : ""), cl: d.exp ? "" : "om_v", dans: true, f: () => om_experience() });
  b.push({ t: "📖 Comprendre les ombres (" + om_nbVues(d) + " fiche" + (om_nbVues(d) > 1 ? "s" : "") + " lue" + (om_nbVues(d) > 1 ? "s" : "") + " sur 3)", cl: "", dans: true, f: () => om_fiche(FI.find(k => !d.vues[k]) || FI[0]) });
  h += "<p class='om_p'>Ombres réussies : <b>" + om_nbFaits(d) + " sur " + ANIMAUX.length + "</b> · expérience : <b>" + (d.exp ? "faite" : "à faire") + "</b>" + (ombresComplet(om_partie()) ? " · 🏆 Trophée « Théâtre d'ombres »" : "") + "</p>";
  const tF = {}; ANIMAUX.forEach((K, i) => { tF[String(i + 1)] = () => om_voir(K.id, 0); });
  om_fenetre("Les ombres chinoises", h, b, (message || "") + " Les ombres chinoises. C'est le soir : un adulte a posé la lampe et accroché un drap. Choisis un animal : " + ANIMAUX.map((K, i) => (i + 1) + ", " + K.nom).join(". ") + ". " + SECURITE, tF);
}
function om_voir(id, i) {
  const K = om_cherche(id), d = om_donnees(); if (!K || !d || !om_garde()) return;
  i = Math.max(0, Math.min(K.etapes.length - 1, i | 0));
  const E = K.etapes[i], dernier = i === K.etapes.length - 1;
  let h = "<p class='om_p'><b>" + K.ico + " " + esc(K.nom) + " : étape " + (i + 1) + " sur " + K.etapes.length + "</b></p>";
  h += om_toile("om_cv", K.nom + ", étape " + (i + 1) + " : " + E.t + " À gauche les mains, à droite leur ombre sur le drap.", HS);
  h += "<div class='om_pt' aria-hidden='true'>" + K.etapes.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='om_p'>" + esc(E.t) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Étape précédente", cl: "om_g", f: () => om_voir(id, i - 1) });
  b.push(dernier ? { t: "À toi : quelle position ?", cl: "om_v", f: () => om_choisir(id, true) } : { t: "Étape suivante", cl: "om_v", f: () => om_voir(id, i + 1) });
  b.push({ t: "Les ombres", cl: "om_g", f: () => om_accueil() });
  const suite = () => (dernier ? om_choisir(id, true) : om_voir(id, i + 1));
  om_fenetre(K.nom + " : " + (i + 1) + " sur " + K.etapes.length, h, b, K.nom + ". Étape " + (i + 1) + ". " + E.t, { "1": suite, "ArrowRight": suite, "ArrowLeft": () => { if (i > 0) om_voir(id, i - 1); } });
  setTimeout(() => om_anime(document.getElementById("om_cv"), t => om_scene(document.getElementById("om_cv"), K, E.e, t), !!E.anim), 20);
}
let ST = null;
function om_ordre(id) {   // les 3 positions : la bonne et deux autres animaux, dans un ordre qui change selon le jour
  const autres = IDS.filter(k => k !== id), j = om_jour() + IDS.indexOf(id);
  const a = autres[j % 4], b = autres[(j + 1 + (j % 2)) % 4] === a ? autres[(j + 2) % 4] : autres[(j + 1 + (j % 2)) % 4];
  const o = [a, b]; o.splice(j % 3, 0, id); return o;
}
function om_choisir(id, debut) {
  const K = om_cherche(id), d = om_donnees(); if (!K || !d || !om_garde()) return;
  if (debut || !ST || ST.id !== id) ST = { id, ordre: om_ordre(id), rate: {}, retour: "", fini: false, fautes: 0 };
  let h = "<p class='om_p'><b>" + K.ico + " Cette ombre, c'est " + esc(K.le) + ".</b> Quelle position de mains la fait ? Choisis parmi trois.</p>";
  h += om_toile("om_cv", "L'ombre de " + K.le + " sur le drap", 200);
  if (ST.retour) h += "<p class='om_dom om_no' role='status'>" + esc(ST.retour) + "</p>";
  h += "<div class='om_g3' role='group' aria-label='Les trois positions'>" + ST.ordre.map((k, n) => {
    const A = om_cherche(k);
    return "<button type='button' class='om_t" + (ST.rate[k] ? " om_x" : "") + "' data-n='" + n + "' aria-label='Position " + (n + 1) + " : " + esc(A.desc) + "'><canvas width='300' height='280' aria-hidden='true'></canvas><span><b>" + (n + 1) + ".</b> " + esc(A.desc) + "</span></button>";
  }).join("") + "</div>";
  const b = [{ t: "Revoir les étapes", cl: "om_g", f: () => om_voir(id, 0) }, { t: "Les ombres", cl: "om_g", f: () => om_accueil() }];
  const tF = {}; ST.ordre.forEach((k, n) => { tF[String(n + 1)] = () => om_tester(k); });
  om_fenetre("Quelle position ? " + K.nom.toLowerCase(), h, b, K.nom + ". Quelle position de mains fait cette ombre ? " + ST.ordre.map((k, n) => (n + 1) + ". " + om_cherche(k).desc).join(". ") + ". " + (ST.retour || ""), tF);
  const bt = fond.querySelectorAll(".om_t");
  bt.forEach((el, n) => { om_main(el.querySelector("canvas"), om_cherche(ST.ordre[n])); el.addEventListener("click", () => om_tester(ST.ordre[n])); });
  setTimeout(() => om_anime(document.getElementById("om_cv"), t => om_choix(document.getElementById("om_cv"), K, t), false), 20);
}
function om_tester(k) {
  if (!ST || ST.fini) return;
  const K = om_cherche(ST.id), A = om_cherche(k); if (!K || !A) return;
  if (k === K.id) { ST.fini = true; return om_fin(K); }
  ST.fautes++; ST.rate[k] = 1; const d = om_donnees(); if (d) d.essais = Math.min(9999, d.essais + 1);
  ST.retour = "Pas encore, ce n'est pas grave ! Cette position fait " + A.un + " : " + A.trait + ". Pour " + K.le + " : " + K.trait + ". Essaie une autre position.";
  om_choisir(K.id, false);
}
function om_fin(K) {
  const d = om_donnees(); if (!d) return;
  let rec = "", tro = "";
  if (!om_num(d.faits[K.id])) {
    d.faits[K.id] = om_jour(); om_donner(P_ANIMAL); rec = " (+" + P_ANIMAL + " pièces)";
    om_sauf(() => ajouterAuJournal("J'ai fait " + K.un + " en ombre chinoise avec mes mains, le soir."));
    om_sauf(() => sauver()); tro = om_trophee();
  }
  om_sauf(() => sonEffet("soin"));
  let h = "<p class='om_p'><b>" + K.ico + " " + esc(K.nom) + " : réussi !</b></p>" + om_toile("om_cv", K.nom + " : les mains et leur ombre, qui bougent", HS);
  h += "<p class='om_p om_ok' role='status'>" + (ST && ST.fautes ? "Bravo, tu as trouvé la bonne position ! " : "Bravo, du premier coup ! ") + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà réussi : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='om_p'><b>Le savais-tu ?</b> " + esc(K.fait) + "</p>";
  const suivant = ANIMAUX.find(a => !om_num(d.faits[a.id]));
  const b = [];
  if (suivant) b.push({ t: "Ombre suivante : " + suivant.nom.toLowerCase(), cl: "om_v", f: () => om_voir(suivant.id, 0) });
  b.push({ t: "Revoir les étapes", cl: "", f: () => om_voir(K.id, 0) }, { t: "Les ombres", cl: "om_g", f: () => om_accueil() });
  om_fenetre(K.nom + " : bravo !", h, b, VOIX_OK + " " + K.nom + (rec || "") + ". " + K.fait + tro, { "1": () => (suivant ? om_voir(suivant.id, 0) : om_accueil()) });
  setTimeout(() => om_anime(document.getElementById("om_cv"), t => om_scene(document.getElementById("om_cv"), K, 9, t), true), 20);
}
function om_fiche(id) {
  const d = om_donnees(), F = FICHES.find(f => f.id === id); if (!d || !F || !om_garde()) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; om_donner(P_FICHE); om_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + P_FICHE + " pièces)" + om_trophee(); }
  const n = FI.indexOf(id), suite = FICHES[(n + 1) % FICHES.length];
  const h = "<p class='om_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='om_p'>" + esc(F.t) + "</p>" + (rec ? "<p class='om_p om_ok' role='status'>" + esc(rec) + "</p>" : "");
  const b = [{ t: "Fiche suivante : " + suite.nom, cl: "om_v", f: () => om_fiche(suite.id) }, { t: "L'expérience", cl: "", f: () => om_experience() }, { t: "Les ombres", cl: "om_g", f: () => om_accueil() }];
  om_fenetre(F.nom, h, b, F.nom + ". " + F.t + " " + rec, { "1": () => om_fiche(suite.id) });
}
let EX = null;
function om_experience(reprise) {
  const d = om_donnees(); if (!d || !om_garde()) return;
  if (!reprise || !EX) EX = { x: X_DEPART, a: EX ? EX.a : 0, min: X_DEPART, max: X_DEPART, fait: false };
  const K = ANIMAUX[EX.a % ANIMAUX.length];
  let h = "<p class='om_p'><b>🔬 L'expérience : avance et recule tes mains</b></p>";
  h += "<p class='om_p'>Déplace tes mains entre la lampe et le drap (le drap reste où il est). Regarde la taille de l'ombre et la netteté de ses bords. Essaie tout près de la lampe, puis tout près du drap !</p>";
  h += om_toile("om_cv", "Schéma vu de dessus : la lampe, les mains et le drap, avec les rayons de lumière qui vont tout droit, et l'ombre sur le drap", 300);
  h += "<div class='om_cur'><span aria-hidden='true'>🔦</span><input id='om_cur' type='range' min='" + X_MIN + "' max='" + X_MAX + "' step='5' value='" + EX.x + "' aria-label='Distance entre la lampe et tes mains, en centimètres'><span aria-hidden='true'>🖼️</span></div>";
  h += "<p class='om_dom' id='om_txt' role='status' aria-live='polite'></p>";
  h += "<p class='om_s'>Animal : " + esc(K.nom.toLowerCase()) + ". Les mains font ici " + T_MAINS + " cm de haut ; la lampe est une petite ampoule de " + T_LAMPE + " cm.</p>";
  const b = [{ t: "◀ Plus près de la lampe", cl: "", f: () => om_bouge(-10) }, { t: "Plus près du drap ▶", cl: "", f: () => om_bouge(10) }, { t: "Changer d'animal", cl: "om_g", f: () => { EX.a = (EX.a + 1) % ANIMAUX.length; om_experience(true); } }, { t: "Les ombres", cl: "om_g", f: () => om_accueil() }];
  om_fenetre("L'expérience : grande ou petite ?", h, b, "L'expérience. Avance et recule tes mains entre la lampe et le drap, avec le curseur ou les deux boutons. Plus les mains sont près de la lampe, plus l'ombre est grande et floue.", { "ArrowLeft": () => om_bouge(-5), "ArrowRight": () => om_bouge(5) });
  const cur = document.getElementById("om_cur");
  cur.addEventListener("input", () => { EX.x = +cur.value; om_exp_maj(); });
  setTimeout(() => om_anime(document.getElementById("om_cv"), t => om_exp(document.getElementById("om_cv"), ANIMAUX[EX.a % ANIMAUX.length], EX.x, t), !om_reduit()), 20);
  om_exp_maj(true);
}
function om_bouge(dx) { if (!EX) return; EX.x = Math.max(X_MIN, Math.min(X_MAX, EX.x + dx)); const c = document.getElementById("om_cur"); if (c) c.value = EX.x; om_exp_maj(); }
function om_exp_maj(muet) {
  if (!EX) return;
  const G = om_geo(EX.x), el = document.getElementById("om_txt"), d = om_donnees(); if (!el || !d) return;
  EX.min = Math.min(EX.min, EX.x); EX.max = Math.max(EX.max, EX.x);
  const flouTxt = G.flou < 3 ? "très net" : G.flou < 8 ? "un peu flou" : "bien flou";
  let t = "Mains à <b>" + Math.round(EX.x) + " cm</b> de la lampe : l'ombre mesure " + T_MAINS + " × (" + D_DRAP + " ÷ " + Math.round(EX.x) + ") = <b>" + om_pct(G.ombre) + " cm</b>, soit <b>" + om_pct(G.fois) + " fois</b> les mains. Bord flou d'environ " + om_pct(G.flou) + " cm : <b>" + flouTxt + "</b>.";
  if (!d.exp && EX.min <= 60 && EX.max >= 140 && !EX.fait) {
    EX.fait = true; d.exp = 1; om_donner(P_EXP); om_sauf(() => sauver());
    om_sauf(() => ajouterAuJournal("J'ai fait l'expérience de l'ombre : plus les mains sont près de la lampe, plus l'ombre est grande."));
    t += " <br><span class='om_ok'>Bravo, tu as compris : plus les mains sont près de la lampe, plus l'ombre est grande et floue ! (+" + P_EXP + " pièces)" + esc(om_trophee()) + "</span>";
    om_sauf(() => sonEffet("soin"));
  } else if (!d.exp) t += " <br>Essaie tout près de la lampe, puis tout près du drap.";
  el.innerHTML = t;
}
function ombresOuvrir() { om_accueil(); }

// ---------- le carnet ----------
function ombresHtml() {
  const d = om_donnees();
  let h = "<div id='om_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🔦 Les ombres chinoises</h3><button type='button' class='k_btn' onclick='ombresEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les ombres apparaissent quand une partie est lancée.</p></div>";
  om_css();
  h += "<p>Le soir (de 18 h à 21 h), depuis « Mon refuge », tu fais des ombres d'animaux avec tes mains. Ombres réussies : <b>" + om_nbFaits(d) + " sur " + ANIMAUX.length + "</b> · expérience : <b>" + (d.exp ? "faite" : "à faire") + "</b> · fiches lues : <b>" + om_nbVues(d) + " sur 3</b>" + (ombresComplet(om_partie()) ? " · 🏆 Trophée « Théâtre d'ombres »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  ANIMAUX.forEach(K => {
    const fait = om_num(d.faits[K.id]);
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + K.ico + " " + esc(K.nom) + "</b>" + (fait ? " · ✅ réussi" : " · à faire le soir");
    if (fait) {
      const im = om_image(K);
      if (im) h += "<img class='om_im' alt='" + esc(K.nom + " : les mains à gauche, l'ombre sur le drap à droite") + "' src='" + im + "'>";
      h += "<ol>" + K.etapes.map(e => "<li>" + esc(e.t) + "</li>").join("") + "</ol><p>" + esc(K.fait) + "</p>";
    }
    h += "</div>";
  });
  h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>🔬 L'expérience</b> : " + (d.exp ? "✅ faite. Taille de l'ombre = taille des mains × (distance lampe-drap ÷ distance lampe-mains). Avec un drap à 200 cm, des mains à 50 cm donnent une ombre 4 fois plus grande, à 100 cm 2 fois plus grande, et plus floue de près." : "à faire le soir, dans « Les ombres chinoises ».") + "</div>";
  FICHES.forEach(F => { h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + F.ico + " " + esc(F.nom) + "</b><br>" + (d.vues[F.id] ? esc(F.t) : "<i>Fiche à lire dans « Les ombres chinoises », le soir.</i>") + "</div>"; });
  return h + "</div>";
}
function ombresEcouter() { om_sauf(() => { const el = document.getElementById("om_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ombres" }); }); }

function ombresEssais() {
  return { donnees: om_donnees, accueil: om_accueil, voir: om_voir, choisir: om_choisir, tester: om_tester, fiche: om_fiche, experience: om_experience, bouge: om_bouge, etat: () => ST, exp: () => EX, ANIMAUX, geo: om_geo, html: ombresHtml,
    image: id => om_image(om_cherche(id)), ordre: om_ordre, soir: ombresSoir, scene: (cv, id, n, t) => om_scene(cv, om_cherche(id), n, t) };
}
window.ombresOuvrir = ombresOuvrir; window.ombresSoir = ombresSoir; window.ombresHtml = ombresHtml; window.ombresEcouter = ombresEcouter; window.ombresComplet = ombresComplet; window.ombresEssais = ombresEssais;
})();
