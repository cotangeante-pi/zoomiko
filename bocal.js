// bocal.js : LE BOCAL-JARDIN (A-FAIRE section 41, Codeur 193).
// À l'atelier de Charlie (famille « Mesurer »), on fabrique un petit jardin fermé dans un bocal en verre, en 6 étapes (cailloux, terre, mousse, petite plante, un peu d'eau, couvercle ;
// une question sans pénalité à chaque étape), dessiné en canvas 2D. Puis on l'OBSERVE jour après jour du jeu (un regard par jour au plus) : selon la chaleur et le soleil du moment (les valeurs
// de meteo.js : température et ciel), de la buée se forme sur le verre, des gouttes coulent et retombent sur la terre. L'enfant note ce qu'il voit : beaucoup de buée / un peu / pas de buée
// (se tromper ne coûte rien : un indice, on regarde encore). C'est un petit cycle de l'eau : l'eau s'évapore avec la chaleur, se condense en gouttes sur le verre plus frais, puis retombe,
// comme dans le ciel avec les nuages et la pluie. RÈGLE VRAIE : on n'enferme JAMAIS d'animal dans un bocal. Si la plante manque de lumière (3 regards de jour de suite sous un ciel couvert), ses feuilles
// jaunissent un peu et un conseil doux est donné (la poser près d'une fenêtre, mais pas en plein soleil brûlant) ; elle reverdit au premier jour de lumière.
// Défi doux : observer 5 jours différents. Trophée, onglet du carnet, pièces. Aucun objet 3D. « Réduire les animations » : les gouttes ne bougent pas (dessin fixe).
//
// INTERFACE (globales) : bocalOuvrir() ; bocalHtml() / bocalEcouter() : onglet du carnet ; bocalComplet(partie) : trophée ; bocalEssais()
// DONNÉES : partie.bocal = { v, fab (jour), jours: { jour : 0 | 1 | 2 (pas / un peu / beaucoup de buée) }, vus: { 0, 1, 2 : nombre }, fiches: { cycle, animal, soleil : 1 }, defi (0/1), sombres (jours sombres de suite) }.
// Anciennes parties : rien, tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_NOTE = 2, PIECES_NIVEAU = 3, PIECES_DEFI = 10, PIECES_FICHE = 2, JOURS_DEFI = 5, MAXJ = 400;
const W = 330, H = 290;
const NIV = ["pas de buée", "un peu de buée", "beaucoup de buée"];
const SECURITE = "Le bocal est en verre : avec un adulte, jamais un bocal ébréché ou fêlé. On se lave les mains après avoir touché la terre. On n'enferme JAMAIS d'animal dans le bocal.";
const FICHES = [
  { id: "cycle", t: "Un petit cycle de l'eau dans un bocal", s: "Dans ton bocal fermé, la terre et la mousse sont humides. Quand il fait chaud, et surtout quand le soleil réchauffe le bocal, un peu de cette eau s'évapore : elle devient de la vapeur d'eau, un gaz invisible qui monte dans l'air du bocal. Le verre est plus frais que l'air à l'intérieur : la vapeur s'y refroidit et se condense, c'est-à-dire qu'elle redevient de toutes petites gouttes d'eau. Ces gouttes forment la buée. Elles grossissent, deviennent lourdes, coulent le long du verre et retombent sur la terre : c'est comme une petite pluie. Comme le couvercle est fermé, l'eau ne s'échappe pas : elle recommence le voyage, encore et encore. C'est le même cycle que dans le ciel : l'eau des mers, des lacs et des plantes s'évapore, se condense en gouttelettes qui forment les nuages, puis retombe en pluie. Ton bocal est un tout petit morceau de ce grand cycle de l'eau." },
  { id: "animal", t: "Un bocal, jamais pour un animal", s: "Un bocal fermé est fait pour une plante, pas pour un animal. Une coccinelle, un escargot, une grenouille ou un insecte enfermé n'a pas assez d'air frais, pas assez de nourriture, pas assez de place, et il a trop chaud dès que le soleil tape sur le verre : il peut mourir. Les petites bêtes vivent dehors, et c'est là qu'on les regarde, doucement, sans les toucher et sans les déranger. Si un petit animal se trouve par hasard dans le bocal avant qu'on le ferme, on le laisse repartir dehors, là où il était." },
  { id: "soleil", t: "De la lumière, mais pas trop de soleil", s: "Une plante a besoin de lumière pour fabriquer sa nourriture. Sans assez de lumière, ses feuilles pâlissent et jaunissent peu à peu. Le bon endroit pour un bocal-jardin, c'est près d'une fenêtre claire, où il y a de la lumière du jour. Mais pas en plein soleil brûlant, derrière une vitre en été : le verre fermé garde la chaleur comme une petite serre, l'air devient beaucoup trop chaud et la plante peut se faner ou brûler. Si les feuilles jaunissent, on rapproche doucement le bocal de la fenêtre ; si elles brunissent et se fanent, on l'éloigne un peu du soleil direct." }
];
const FICHES_ID = FICHES.map(f => f.id);
const FAB = [
  { t: "Dans un bocal propre en verre, avec un grand couvercle, verse une couche de petits cailloux ou de billes d'argile, épaisse de deux ou trois centimètres. Un adulte t'aide à tenir le bocal en verre.",
    q: "À quoi servent les cailloux au fond ?", c: ["À garder une petite réserve pour l'eau en trop, pour que les racines ne baignent pas", "Seulement à faire joli"], ok: 0,
    pq: "Les cailloux laissent un petit espace où l'eau en trop peut descendre : les racines restent humides, mais ne pourrissent pas.", non: "Presque : c'est joli, mais ils ont un vrai rôle. Où va l'eau en trop ? Essaie l'autre réponse, ce n'est pas grave !" },
  { t: "Ajoute une couche de terreau, épaisse comme ta main à plat environ, un peu humide, sans la tasser trop fort.",
    q: "Quelle terre mettre pour la plante ?", c: ["Du terreau souple, où les racines peuvent s'installer", "Encore des cailloux, sans terre"], ok: 0,
    pq: "Les racines boivent l'eau de la terre et s'y accrochent : il leur faut une terre souple et un peu humide.", non: "Pas encore : avec des cailloux seulement, les racines n'auraient presque rien à boire ni à manger. Essaie l'autre réponse." },
  { t: "Pose de la mousse sur la terre, comme un petit tapis vert (de la mousse du jardin, prise avec l'accord d'un adulte, ou achetée).",
    q: "À quoi sert la mousse sur la terre ?", c: ["À garder la terre humide, et c'est joli aussi", "À remplacer l'eau"], ok: 0,
    pq: "La mousse garde l'humidité comme une petite éponge : la terre sèche moins vite.", non: "Pas tout à fait : la mousse ne remplace pas l'eau, elle aide seulement à la garder. Essaie l'autre réponse." },
  { t: "Plante une petite plante qui aime l'humidité et la lumière douce (une petite fougère, par exemple), en tassant doucement la terre autour de ses racines.",
    q: "Quelle plante vit bien dans un bocal fermé et humide ?", c: ["Une petite plante qui aime l'humidité, comme une fougère", "Un cactus, qui aime le sec"], ok: 0,
    pq: "Dans un bocal fermé, l'air est très humide : une fougère s'y plaît, alors qu'un cactus, habitué au sec, pourrirait.", non: "Pas tout à fait : un cactus vit dans le désert, il déteste l'air très humide. Essaie l'autre réponse." },
  { t: "Arrose très peu : deux ou trois cuillères d'eau, pas plus. La terre doit être humide, pas noyée.",
    q: "Combien d'eau faut-il mettre ?", c: ["Juste quelques cuillères : la terre humide, pas noyée", "Jusqu'en haut du bocal"], ok: 0,
    pq: "Il n'en faut pas beaucoup : l'eau va tourner en cycle à l'intérieur, sans qu'on la remplace.", non: "Trop d'eau noierait les racines et la plante pourrirait. Essaie l'autre réponse." },
  { t: "Ferme le bocal avec son couvercle. Pose-le près d'une fenêtre claire, mais pas en plein soleil brûlant. Il est prêt à être observé.",
    q: "Peut-on enfermer un petit animal dans le bocal, avec la plante ?", c: ["Non, jamais : il manquerait d'air et de nourriture", "Oui, une coccinelle y sera bien"], ok: 0,
    pq: "Un bocal fermé, c'est pour une plante seulement : un animal y serait en danger. Les petites bêtes, on les regarde dehors.", non: "Surtout pas : un animal enfermé manquerait d'air et de nourriture, et il aurait trop chaud. Essaie l'autre réponse." }
];

// ---------- petits outils ----------
function bc_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function bc_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function bc_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function bc_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function bc_ou() { return window.atelierOutils || null; }
function bc_jour() { const a = bc_amb(); return a && bc_num(a.jour) ? Math.floor(a.jour) : 0; }
function bc_reduit() {
  try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
function bc_donner(n) { const p = bc_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; bc_sauf(() => majEquipe()); bc_sauf(() => sonEffet("piece")); } }
function bc_trophee() {
  let tro = ""; const p = bc_partie();
  bc_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function bc_donnees() {
  const p = bc_partie(); if (!p) return null;
  let d = p.bocal;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.bocal = {};
  d.v = 1;
  if (!(bc_num(d.fab) && d.fab >= 0)) delete d.fab; else d.fab = Math.floor(d.fab);
  const J = d.jours && typeof d.jours === "object" && !Array.isArray(d.jours) ? d.jours : {}, jn = {};
  for (const k of Object.keys(J)) { const n = Number(k), v = J[k]; if (Object.keys(jn).length >= MAXJ) break; if (Number.isInteger(n) && n >= 0 && n < 1e6 && (v === 0 || v === 1 || v === 2)) jn[n] = v; }
  d.jours = jn;
  const V = d.vus && typeof d.vus === "object" && !Array.isArray(d.vus) ? d.vus : {}, vn = {};
  for (const k of ["0", "1", "2"]) vn[k] = bc_num(V[k]) ? Math.max(0, Math.min(999, Math.floor(V[k]))) : 0;
  d.vus = vn;
  const F = d.fiches && typeof d.fiches === "object" && !Array.isArray(d.fiches) ? d.fiches : {}, fn = {};
  for (const k of FICHES_ID) if (F[k]) fn[k] = 1;
  d.fiches = fn;
  d.defi = d.defi ? 1 : 0;
  d.sombres = bc_num(d.sombres) ? Math.max(0, Math.min(99, Math.floor(d.sombres))) : 0;
  return d;
}
function bc_nbJours(d) { return d ? Object.keys(d.jours).length : 0; }
function bc_nbFiches(d) { return d ? FICHES_ID.filter(k => d.fiches[k]).length : 0; }
function bocalComplet(p) {
  try { const d = p && p.bocal; return !!d && bc_num(d.fab) && d.fab >= 0 && !!d.jours && typeof d.jours === "object" && Object.keys(d.jours).length >= JOURS_DEFI && !!d.fiches && FICHES_ID.every(k => d.fiches[k]); } catch (e) { return false; }
}

// ---------- ce que le bocal « voit » : chaleur et soleil ----------
let FORCE = null;   // { temp, ciel, heure } : pour les essais
function bc_conditions() {
  const a = bc_amb();
  let heure = a && bc_num(a.heure) ? a.heure : 12, temp = 12, ciel = "beau";
  bc_sauf(() => { if (a && typeof a.meteoActuelle === "function") { const m = a.meteoActuelle(); if (typeof m === "string") ciel = m; } });
  bc_sauf(() => { if (typeof meteoEssais === "function") { const m = meteoEssais().mesures(); if (m && bc_num(m.t)) { temp = m.t; if (typeof m.m === "string") ciel = m.m; } } });
  if (FORCE) { if (bc_num(FORCE.temp)) temp = FORCE.temp; if (typeof FORCE.ciel === "string") ciel = FORCE.ciel; if (bc_num(FORCE.heure)) heure = FORCE.heure; }
  const jourJ = heure >= 7.5 && heure < 19;
  return { temp, ciel, heure, jourJ, soleil: jourJ && ciel === "beau", clair: jourJ && (ciel === "beau" || ciel === "vent") };
}
// la buée : chaleur (0 à 2 points) + soleil (1 point) ; 3 points : beaucoup, 1 ou 2 : un peu, 0 : pas
function bc_niveau(c) {
  const pts = (c.temp >= 18 ? 2 : c.temp >= 11 ? 1 : 0) + (c.soleil ? 1 : 0);
  return pts >= 3 ? 2 : pts >= 1 ? 1 : 0;
}
function bc_raison(c, n) {
  const t = c.temp + " °C", sol = c.soleil ? "le soleil brille" : c.jourJ ? "le ciel est couvert ou gris" : "c'est la nuit, sans soleil";
  if (n === 2) return "Il fait chaud (" + t + ") et " + sol + " : le bocal se réchauffe, beaucoup d'eau s'évapore, puis elle se condense en gouttes sur le verre, plus frais. Les gouttes grossissent, coulent et retombent sur la terre : une petite pluie !";
  if (n === 1) return "Il fait " + t + " et " + sol + " : un peu d'eau s'évapore et se condense sur le verre en fine buée, avec quelques petites gouttes.";
  return "Il fait frais (" + t + ") et " + sol + " : l'eau s'évapore très lentement, il y a trop peu de vapeur pour faire de la buée. Le verre reste clair. Reviens un jour où il fera plus chaud et où le soleil brillera !";
}

// ---------- le dessin ----------
function bc_alea(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
const JX0 = 82, JX1 = 248, JY0 = 78, JY1 = 262, SOL_Y = 196;
function bc_corps(ctx) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(JX0, JY0, JX1 - JX0, JY1 - JY0, 26); else ctx.rect(JX0, JY0, JX1 - JX0, JY1 - JY0); }
function bc_scene(cv, S) {   // S : { couches (0 à 6), buee (0, 1, 2), jaune, t (secondes), indic }
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W, n = S.couches === undefined ? 6 : S.couches;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fond = ctx.createLinearGradient(0, 0, 0, cv.height); fond.addColorStop(0, "#dff0fb"); fond.addColorStop(1, "#f3ead2");
  ctx.fillStyle = fond; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // la fenêtre, derrière (un peu de ciel) et le rebord
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(16, 12, 62, 70); ctx.strokeStyle = "rgba(120,90,50,.55)"; ctx.lineWidth = 3; ctx.strokeRect(16, 12, 62, 70); ctx.beginPath(); ctx.moveTo(47, 12); ctx.lineTo(47, 82); ctx.moveTo(16, 47); ctx.lineTo(78, 47); ctx.stroke();
  ctx.fillStyle = "#b98a54"; ctx.fillRect(0, 262, W, 28); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 262, W, 3);
  ctx.fillStyle = "rgba(60,40,20,.22)"; ctx.beginPath(); ctx.ellipse((JX0 + JX1) / 2 + 6, 264, 96, 7, 0, 0, 6.2832); ctx.fill();
  // l'intérieur : dessiné dans le corps du bocal
  ctx.save(); bc_corps(ctx); ctx.clip();
  ctx.fillStyle = "rgba(235,248,255,.5)"; ctx.fillRect(JX0, JY0, JX1 - JX0, JY1 - JY0);
  if (n >= 1) {   // les cailloux
    ctx.fillStyle = "#a9a39a"; ctx.fillRect(JX0, 236, JX1 - JX0, 30);
    for (let i = 0; i < 40; i++) { const x = JX0 + 6 + bc_alea(i) * (JX1 - JX0 - 12), y = 238 + bc_alea(i + 50) * 24, r = 5 + bc_alea(i + 99) * 4, g = 120 + Math.floor(bc_alea(i + 7) * 90);
      ctx.fillStyle = "rgb(" + g + "," + (g - 6) + "," + (g - 16) + ")"; ctx.beginPath(); ctx.ellipse(x, y, r + 1, r, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x - r * 0.5, y - r * 0.6, r * 0.7, 1.6); }
  }
  if (n >= 5) {   // un peu d'eau entre les cailloux
    ctx.fillStyle = "rgba(70,150,215,.55)"; ctx.fillRect(JX0, 250, JX1 - JX0, 14);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(JX0 + 18 + i * 26, 253, 6, 2, 0, 0, 6.2832); ctx.fill(); }
  }
  if (n >= 2) {   // la terre (plus sombre quand elle est mouillée)
    const hum = n >= 5; const g = ctx.createLinearGradient(0, SOL_Y, 0, 238); g.addColorStop(0, hum ? "#4a2f1c" : "#6b4527"); g.addColorStop(1, hum ? "#3a2415" : "#583519");
    ctx.fillStyle = g; ctx.fillRect(JX0, SOL_Y, JX1 - JX0, 42);
    for (let i = 0; i < 46; i++) { ctx.fillStyle = "rgba(" + (i % 2 ? "255,235,200" : "20,10,0") + ",.22)"; ctx.fillRect(JX0 + 4 + bc_alea(i + 300) * (JX1 - JX0 - 8), SOL_Y + 6 + bc_alea(i + 400) * 30, 3, 2.4); }
  }
  if (n >= 3) {   // la mousse
    for (let i = 0; i < 22; i++) { const x = JX0 + 4 + i * 8, r = 6 + bc_alea(i + 20) * 5; ctx.fillStyle = i % 3 ? "#4f9b3e" : "#6bb34a"; ctx.beginPath(); ctx.ellipse(x, SOL_Y + 1, r + 2, r * 0.9, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - r - 2, SOL_Y, 2 * r + 4, 4); }
    ctx.fillStyle = "rgba(255,255,255,.22)"; for (let i = 0; i < 12; i++) ctx.fillRect(JX0 + 8 + i * 13, SOL_Y - 5, 5, 2);
  }
  if (n >= 4) bc_plante(ctx, !!S.jaune);
  ctx.restore();
  // les gouttes (la buée), sous le verre
  if (n >= 6 && S.buee > 0) bc_buee(ctx, S.buee, S.t || 0);
  // le verre : reflets et contour
  bc_corps(ctx); ctx.strokeStyle = "rgba(70,120,150,.85)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); bc_corps(ctx); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(JX0 + 9, JY0 + 22, 7, 140); ctx.fillRect(JX0 + 9, JY0 + 170, 7, 6);
  ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(JX1 - 20, JY0 + 24, 5, 110);
  ctx.restore();
  // le col et le couvercle
  ctx.fillStyle = "rgba(210,235,248,.7)"; ctx.fillRect(JX0 + 12, JY0 - 12, JX1 - JX0 - 24, 14); ctx.strokeStyle = "rgba(70,120,150,.85)"; ctx.lineWidth = 2.4; ctx.strokeRect(JX0 + 12, JY0 - 12, JX1 - JX0 - 24, 14);
  if (n >= 6) {
    const lg = ctx.createLinearGradient(0, 52, 0, 70); lg.addColorStop(0, "#e6c35c"); lg.addColorStop(1, "#b88f2c");
    ctx.fillStyle = lg; ctx.fillRect(JX0 + 6, 52, JX1 - JX0 - 12, 20); ctx.strokeStyle = "#7a5a14"; ctx.lineWidth = 2; ctx.strokeRect(JX0 + 6, 52, JX1 - JX0 - 12, 20);
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(JX0 + 12, 55, 60, 3); ctx.fillStyle = "rgba(0,0,0,.18)"; for (let x = JX0 + 12; x < JX1 - 14; x += 9) ctx.fillRect(x, 64, 2, 6);
  } else if (S.indic) {
    ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(120,90,50,.7)"; ctx.lineWidth = 2; ctx.strokeRect(JX0 + 6, 52, JX1 - JX0 - 12, 20); ctx.setLineDash([]);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function bc_plante(ctx, jaune) {
  const x = 165, y0 = SOL_Y;
  const tige = jaune ? "#9a9a3a" : "#3c8a34", f1 = jaune ? "#d9c64a" : "#58b043", f2 = jaune ? "#c8b13c" : "#3f9a3a";
  ctx.strokeStyle = tige; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x - 4, y0 - 36, x + 2, y0 - 62); ctx.stroke();
  const fr = (cx, cy, ang, len, col) => {   // une feuille (de fougère) : un petit axe avec des folioles
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.strokeStyle = tige; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
    ctx.fillStyle = col; for (let i = 1; i <= 6; i++) { const px = len * i / 6.4, r = (7 - i * 0.7) * 1.2; ctx.beginPath(); ctx.ellipse(px, -r * 0.7, r * 0.5, r, -0.5, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(px, r * 0.7, r * 0.5, r, 0.5, 0, 6.2832); ctx.fill(); }
    ctx.restore();
  };
  fr(x, y0 - 4, -2.35, 46, f2); fr(x, y0 - 4, -0.8, 46, f2);
  fr(x - 1, y0 - 26, -2.7, 44, f1); fr(x - 1, y0 - 26, -0.45, 44, f1);
  fr(x + 2, y0 - 62, -1.9, 38, f1); fr(x + 2, y0 - 62, -1.2, 38, f1); fr(x + 2, y0 - 58, -2.9, 30, f2); fr(x + 2, y0 - 58, -0.2, 30, f2);
}
function bc_buee(ctx, niv, t) {   // buée sur la face intérieure du verre, gouttes qui coulent et retombent sur la terre
  ctx.save(); bc_corps(ctx); ctx.clip();
  const fort = niv === 2;
  // le voile de buée : plus dense en haut, sur les côtés et sous le couvercle
  for (const [x0, x1] of [[JX0, JX0 + 34], [JX1 - 34, JX1]]) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(x0 === JX0 ? 0 : 1, "rgba(255,255,255," + (fort ? 0.72 : 0.34) + ")"); g.addColorStop(x0 === JX0 ? 1 : 0, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(x0, JY0, x1 - x0, SOL_Y - JY0 + 40); }
  const gh = ctx.createLinearGradient(0, JY0, 0, SOL_Y); gh.addColorStop(0, "rgba(255,255,255," + (fort ? 0.9 : 0.4) + ")"); gh.addColorStop(1, "rgba(255,255,255," + (fort ? 0.5 : 0.1) + ")");
  ctx.fillStyle = gh; ctx.fillRect(JX0, JY0, JX1 - JX0, SOL_Y - JY0);
  // fines gouttelettes
  const nb = fort ? 150 : 46;
  for (let i = 0; i < nb; i++) { const x = JX0 + 4 + bc_alea(i * 3 + 1) * (JX1 - JX0 - 8), y = JY0 + 4 + bc_alea(i * 3 + 2) * (SOL_Y - JY0 + 14), r = 0.9 + bc_alea(i * 3 + 3) * (fort ? 2.1 : 1.3);
    ctx.fillStyle = "rgba(255,255,255," + (fort ? 0.85 : 0.7) + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(90,140,175,.3)"; ctx.lineWidth = 0.6; ctx.stroke(); }
  // gouttes pendues sous le couvercle
  const pend = fort ? 9 : 3;
  for (let i = 0; i < pend; i++) { const x = JX0 + 22 + (JX1 - JX0 - 44) * (i + 0.5) / pend, r = 2.6 + bc_alea(i + 70) * 1.6, y = JY0 + 4 + bc_alea(i + 90) * 4;
    ctx.fillStyle = "rgba(235,248,255,.95)"; ctx.beginPath(); ctx.ellipse(x, y + r, r * 0.8, r * 1.25, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(70,130,175,.8)"; ctx.lineWidth = 0.9; ctx.stroke(); }
  // les grosses gouttes qui coulent et retombent
  const coul = fort ? 7 : 2;
  for (let i = 0; i < coul; i++) {
    const x = JX0 + 18 + (JX1 - JX0 - 36) * ((i + 0.5 + (bc_alea(i + 11) - 0.5) * 0.5) / coul), vit = 0.13 + bc_alea(i + 30) * 0.07, ph = bc_alea(i + 60);
    const u = ((t * vit + ph) % 1 + 1) % 1, y0 = JY0 + 12, y1 = SOL_Y - 4, y = y0 + (y1 - y0) * (u * u * 0.6 + u * 0.4), r = 3.4 + bc_alea(i + 40) * 1.8;
    const grad = ctx.createLinearGradient(0, y0, 0, y); grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(1, "rgba(255,255,255,.7)");
    ctx.strokeStyle = grad; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y - r); ctx.stroke();
    ctx.fillStyle = "rgba(235,248,255,.98)"; ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r * 1.3, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(60,120,170,.9)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fillRect(x - r * 0.4, y - r * 0.6, 1.6, 2.6);
    if (u > 0.9) { ctx.strokeStyle = "rgba(235,248,255,.9)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, SOL_Y + 1, (u - 0.9) * 90, (u - 0.9) * 22, 0, 0, 6.2832); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- animation douce des gouttes (arrêtée quand la fenêtre change, ou si on réduit les animations) ----------
let BOUCLE = null;
function bc_animer(id, F) {   // F() renvoie l'état S à dessiner
  const jeton = BOUCLE = {};
  const peindre = t => { const cv = document.getElementById(id); if (!cv) return false; bc_scene(cv, Object.assign({}, F(), { t })); return true; };
  if (!peindre(0)) return;
  if (bc_reduit()) return;
  const t0 = performance.now();
  (function pas(now) { if (BOUCLE !== jeton) return; if (!peindre(((now || performance.now()) - t0) / 1000)) return; requestAnimationFrame(pas); })(t0);
}
function bc_css() {
  if (document.getElementById("bc_css")) return;
  const s = document.createElement("style"); s.id = "bc_css";
  s.textContent = ".bc_cv{display:block;width:auto;height:auto;max-width:min(100%,340px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #5d93b0;background:#dff0fb}" +
    ".bc_hist{list-style:none;margin:6px 0;padding:0}.bc_hist li{padding:3px 0}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
function bc_accueil(message) {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  bc_css(); BOUCLE = null;
  const nJ = bc_nbJours(d), fait = bc_num(d.fab), auj = fait && d.jours[bc_jour()] !== undefined;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Dans un bocal fermé, l'eau fait un tout petit voyage : elle monte, se pose sur le verre, puis retombe, comme dans le ciel. Fabrique ton bocal-jardin, puis regarde-le chaque jour. »</p>";
  h += "<p class='ate_p'>🫙 Bocal : <b>" + (fait ? "fabriqué" : "à fabriquer") + "</b> · jours observés : <b>" + nJ + "</b>" + (fait ? (auj ? " (aujourd'hui : fait)" : " (aujourd'hui : à regarder)") : "") + " · fiches lues : <b>" + bc_nbFiches(d) + "</b> sur " + FICHES.length + (bocalComplet(bc_partie()) ? " · 🏆 Trophée « Jardin sous verre »" : "") + "</p>";
  h += "<p class='ate_p'>Défi doux : observer ton bocal " + JOURS_DEFI + " jours différents " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(" + Math.min(nJ, JOURS_DEFI) + " sur " + JOURS_DEFI + ").") + "</p>";
  const b = [], tF = {}; let n = 0;
  const ajoute = (t, cl, f) => { b.push({ t, cl, f, dans: true }); tF[String(++n)] = f; };
  if (!fait) ajoute("Fabriquer le bocal-jardin", "ate_v", () => bc_fab(0, "", false));
  else {
    ajoute(auj ? "Voir mon bocal" : "Observer mon bocal aujourd'hui", "ate_v", () => bc_observer(""));
    ajoute("Refaire la fabrication", "ate_g", () => bc_fab(0, "", false));
  }
  ajoute("Les fiches de Charlie", "", () => bc_fiche(0));
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Le bocal-jardin", h, b, (message || "") + " Le bocal-jardin. " + SECURITE + " Bocal " + (fait ? "fabriqué" : "à fabriquer") + ". Jours observés : " + nJ + ".", tF);
}
function bc_fab(i, retour, ok) {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  bc_css(); i = Math.max(0, Math.min(FAB.length - 1, i | 0));
  const F = FAB[i], dernier = i === FAB.length - 1, couches = ok ? i + 1 : i;
  let h = "<p class='ate_p'><b>🫙 Fabriquer le bocal : étape " + (i + 1) + " sur " + FAB.length + "</b></p>";
  h += "<canvas id='bc_cv' class='bc_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Le bocal-jardin, étape " + (i + 1) + " : " + F.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + FAB.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(F.t) + "</p>";
  if (!ok) h += "<p class='ate_p'><b>" + esc(F.q) + "</b></p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const suite = () => (dernier ? bc_fabFin() : bc_fab(i + 1, "", false));
    b.push({ t: dernier ? "Le bocal est prêt !" : "Étape suivante", cl: "ate_v", dans: true, f: suite }); tF["1"] = suite;
  } else {
    F.c.forEach((t, n) => { const f = () => (n === F.ok ? bc_fab(i, "Oui ! " + F.pq, true) : bc_fab(i, F.non, false)); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  if (i > 0) { const f = () => bc_fab(i - 1, "", true); b.push({ t: "Étape précédente", cl: "ate_g", f }); }
  b.push({ t: "Le bocal-jardin", cl: "ate_g", f: () => bc_accueil() });
  o.fenetre("Fabriquer le bocal : " + (i + 1) + " sur " + FAB.length, h, b, "Étape " + (i + 1) + ". " + F.t + " " + (ok ? "" : F.q + " " + F.c.map((t, n) => (n + 1) + ". " + t).join(". ")) + " " + (retour || ""), tF);
  setTimeout(() => bc_scene(document.getElementById("bc_cv"), { couches, buee: 0, indic: i === 5 && !ok }), 20);
}
function bc_fabFin() {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!bc_num(d.fab)) {
    d.fab = bc_jour(); bc_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    bc_sauf(() => ajouterAuJournal("J'ai fabriqué un bocal-jardin à l'atelier avec Charlie : une plante, de la mousse et un peu d'eau sous un couvercle."));
    bc_sauf(() => sauver()); tro = bc_trophee();
  }
  bc_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>🫙 Ton bocal-jardin est prêt !</b></p><canvas id='bc_cv' class='bc_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Le bocal-jardin fermé : cailloux, terre, mousse, une petite plante, un peu d eau et un couvercle'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + (rec ? "Bravo, tu as fabriqué ton bocal ! Tu gagnes" + esc(rec) + "." : "Ton bocal était déjà fabriqué : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Pose-le près d'une fenêtre claire, mais pas en plein soleil brûlant. Regarde-le chaque jour : un jour par jour, tu noteras s'il y a de la buée sur le verre.</p>";
  const f1 = () => bc_observer("");
  o.fenetre("Le bocal est prêt !", h, [{ t: "Observer mon bocal", cl: "ate_v", dans: true, f: f1 }, { t: "Le bocal-jardin", cl: "ate_g", f: () => bc_accueil() }], "Bravo, ton bocal est prêt. " + rec + tro, { "1": f1 });
  setTimeout(() => bc_scene(document.getElementById("bc_cv"), { couches: 6, buee: 0 }), 20);
}
function bc_fiche(i) {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(FICHES.length - 1, i | 0));
  const F = FICHES[i]; let rec = "";
  if (!d.fiches[F.id]) { d.fiches[F.id] = 1; bc_donner(PIECES_FICHE); bc_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + bc_trophee(); }
  bc_css();
  const h = "<p class='ate_p'><b>🫙 " + esc(F.t) + "</b> (fiche " + (i + 1) + " sur " + FICHES.length + ")</p><p class='ate_p'>" + esc(F.s) + "</p><p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const dernier = i === FICHES.length - 1, b = [], tF = {};
  const f1 = dernier ? () => bc_accueil() : () => bc_fiche(i + 1);
  b.push({ t: dernier ? "Le bocal-jardin" : "Fiche suivante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  if (i > 0) b.push({ t: "Fiche précédente", cl: "ate_g", f: () => bc_fiche(i - 1) });
  if (!dernier) b.push({ t: "Le bocal-jardin", cl: "ate_g", f: () => bc_accueil() });
  o.fenetre(F.t, h, b, F.t + ". " + F.s + " " + rec, tF);
}

// ---------- l'observation du jour ----------
function bc_observer(retour) {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  if (!bc_num(d.fab)) return bc_fab(0, "", false);
  bc_css();
  const jour = bc_jour(), deja = d.jours[jour] !== undefined, c = bc_conditions(), vrai = deja ? d.jours[jour] : bc_niveau(c), jaune = d.sombres >= 3;
  let h = "<p class='ate_p'><b>🫙 Ton bocal-jardin, jour " + (jour + 1) + "</b></p>";
  h += "<canvas id='bc_cv' class='bc_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Ton bocal-jardin fermé" + (deja ? ", il y a " + NIV[vrai] + " sur le verre" : ", regarde bien le verre") + (jaune ? ". Les feuilles de la plante sont un peu jaunes." : ". La plante est verte.")) + "'></canvas>";
  if (retour) h += "<p class='ate_dom ate_no' role='status'>" + esc(retour) + "</p>";
  if (jaune) h += "<p class='ate_dom ate_no'>🌿 Les feuilles de ta plante jaunissent un peu : elle manque de lumière. Pose doucement le bocal près d'une fenêtre claire, mais pas en plein soleil brûlant. Elle reverdira.</p>";
  const b = [], tF = {};
  if (deja) {
    h += "<p class='ate_p ate_ok' role='status'>Tu as déjà regardé ton bocal aujourd'hui : tu as noté « " + esc(NIV[vrai]) + " ». Reviens demain, quand un nouveau jour se lève dans le jeu !</p>";
    h += "<p class='ate_p'>" + esc(bc_raison(c, vrai)) + "</p>";
  } else {
    h += "<p class='ate_p'>Regarde bien le verre du bocal : qu'est-ce que tu vois ? (Un seul regard par jour. Si ce n'est pas ça, ce n'est pas grave : regarde encore et essaie l'autre réponse.)</p>";
    NIV.slice().reverse().forEach((t, k) => { const niv = 2 - k, f = () => bc_noter(niv); b.push({ t: (k + 1) + ". " + t.charAt(0).toUpperCase() + t.slice(1), cl: "ate_v", dans: true, f }); tF[String(k + 1)] = f; });
  }
  b.push({ t: "Les fiches", cl: "", f: () => bc_fiche(0) });
  b.push({ t: "Le bocal-jardin", cl: "ate_g", f: () => bc_accueil() });
  o.fenetre("Mon bocal-jardin", h, b, (retour || "") + " Ton bocal-jardin. " + (deja ? "Déjà noté aujourd'hui : " + NIV[vrai] + "." : "Qu'est-ce que tu vois sur le verre ? 1. beaucoup de buée. 2. un peu de buée. 3. pas de buée.") + (jaune ? " Les feuilles jaunissent un peu : pose le bocal près d'une fenêtre claire." : ""), tF);
  setTimeout(() => bc_animer("bc_cv", () => ({ couches: 6, buee: vrai, jaune })), 20);
}
function bc_noter(niv) {
  const o = bc_ou(), d = bc_donnees(); if (!o || !d) return;
  const jour = bc_jour(); if (d.jours[jour] !== undefined) return bc_observer("");
  const c = bc_conditions(), vrai = bc_niveau(c);
  if (niv !== vrai) {
    const indice = niv > vrai ? "Il y a moins de buée que ça : regarde bien le verre." : "Il y a plus de buée que ça : regarde bien le verre, en haut et sur les côtés.";
    return bc_observer("Pas tout à fait ! " + indice + " Essaie encore, sans souci.");
  }
  d.jours[jour] = vrai;
  const nouveau = d.vus[String(vrai)] === 0; d.vus[String(vrai)] = Math.min(999, d.vus[String(vrai)] + 1);
  let gain = PIECES_NOTE, defi = false;
  if (nouveau) gain += PIECES_NIVEAU;
  if (c.jourJ) { if (c.clair) d.sombres = 0; else d.sombres = Math.min(99, d.sombres + 1); }
  if (!d.defi && bc_nbJours(d) >= JOURS_DEFI) { d.defi = 1; gain += PIECES_DEFI; defi = true; }
  bc_donner(gain);
  bc_sauf(() => ajouterAuJournal("J'ai regardé mon bocal-jardin : " + NIV[vrai] + " sur le verre."));
  bc_sauf(() => sauver());
  const tro = bc_trophee();
  bc_sauf(() => sonEffet("soin"));
  const jaune = d.sombres >= 3;
  let h = "<p class='ate_p'><b>🫙 Bien vu : " + esc(NIV[vrai]) + " !</b></p>";
  h += "<canvas id='bc_cv' class='bc_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Ton bocal-jardin : " + NIV[vrai] + " sur le verre") + "'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>Tu gagnes " + gain + " pièces" + (nouveau ? " (une buée que tu n'avais pas encore vue : +" + PIECES_NIVEAU + ")" : "") + (defi ? " (le défi des " + JOURS_DEFI + " jours est réussi !)" : "") + "." + esc(tro) + "</p>";
  h += "<p class='ate_p'><b>Pourquoi ?</b> " + esc(bc_raison(c, vrai)) + "</p>";
  h += "<p class='ate_p'>C'est un petit cycle de l'eau : l'eau s'évapore avec la chaleur, se condense en gouttes sur le verre plus frais, puis retombe. Dans le ciel, c'est pareil avec les nuages et la pluie.</p>";
  if (jaune) h += "<p class='ate_dom ate_no'>🌿 Les feuilles jaunissent un peu : la plante manque de lumière. Pose le bocal près d'une fenêtre claire, mais pas en plein soleil brûlant.</p>";
  const f1 = () => bc_fiche(0), f2 = () => bc_accueil();
  o.fenetre("Bien vu !", h, [{ t: "Lire une fiche", cl: "ate_v", dans: true, f: f1 }, { t: "Le bocal-jardin", cl: "ate_g", f: f2 }], "Bien vu : " + NIV[vrai] + ". Tu gagnes " + gain + " pièces. " + bc_raison(c, vrai) + (jaune ? " Les feuilles jaunissent un peu : pose le bocal près d'une fenêtre claire." : "") + tro, { "1": f1 });
  setTimeout(() => bc_animer("bc_cv", () => ({ couches: 6, buee: vrai, jaune })), 20);
}
function bocalOuvrir() { bc_accueil(); }

// ---------- l'onglet « Bocal-jardin » du carnet ----------
function bocalHtml() {
  const d = bc_donnees();
  let h = "<div id='bc_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🫙 Le bocal-jardin</h3><button type='button' class='k_btn' onclick='bocalEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le bocal-jardin apparaît quand une partie est lancée.</p></div>";
  h += "<p>À l'atelier de Charlie, on fabrique un petit jardin fermé dans un bocal et on le regarde chaque jour. Bocal : <b>" + (bc_num(d.fab) ? "fabriqué" : "à fabriquer à l'atelier") + "</b> · jours observés : <b>" + bc_nbJours(d) + "</b>" + (d.defi ? " · défi des " + JOURS_DEFI + " jours réussi" : "") + (bocalComplet(bc_partie()) ? " · 🏆 Trophée « Jardin sous verre »" : "") + "</p>";
  const J = Object.keys(d.jours).map(Number).sort((a, b) => b - a).slice(0, 12);
  if (J.length) h += "<ul class='bc_hist'>" + J.map(j => "<li>Jour " + (j + 1) + " : " + (d.jours[j] === 2 ? "💧💧💧 " : d.jours[j] === 1 ? "💧 " : "▫️ ") + esc(NIV[d.jours[j]]) + "</li>").join("") + "</ul>" + (Object.keys(d.jours).length > 12 ? "<p style='font-size:.9em'>Les 12 derniers jours sont montrés.</p>" : "");
  else h += "<p><i>Tes observations apparaîtront ici.</i></p>";
  h += "<p><b>Ce qui se passe :</b> l'eau s'évapore avec la chaleur, se condense en gouttes sur le verre plus frais, puis retombe : un petit cycle de l'eau, comme les nuages et la pluie.</p>";
  for (const F of FICHES) h += d.fiches[F.id] ? "<p><b>" + esc(F.t) + ".</b> " + esc(F.s) + "</p>" : "<p><i>Une fiche reste à lire à l'atelier de Charlie : « " + esc(F.t) + " ».</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(SECURITE) + "</p></div>";
}
function bocalEcouter() { bc_sauf(() => { const el = document.getElementById("bc_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "bocal" }); }); }

function bocalEssais() {
  return { donnees: bc_donnees, accueil: bc_accueil, fab: bc_fab, fabFin: bc_fabFin, observer: bc_observer, noter: bc_noter, fiche: bc_fiche, niveau: bc_niveau, conditions: bc_conditions,
    forcer: f => { FORCE = f || null; }, html: bocalHtml, FAB, FICHES, NIV, JOURS_DEFI };
}
window.bocalOuvrir = bocalOuvrir; window.bocalHtml = bocalHtml; window.bocalEcouter = bocalEcouter; window.bocalComplet = bocalComplet; window.bocalEssais = bocalEssais;
bc_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("bocal", "Bocal-jardin", bocalHtml, "village"); });
})();
