// lumiere.js : LA PLANTE QUI CHERCHE LA LUMIÈRE (A-FAIRE section 42, Codeur 199).
// À l'atelier de Charlie (famille « Mesurer »), on fabrique en 6 étapes une boîte à chaussures avec un trou d'un côté, deux cloisons en carton (un petit labyrinthe), un pot avec un haricot
// qui a germé et un couvercle (une question sans pénalité à chaque étape ; le trou et le carton se découpent avec un adulte). On devine d'abord par où la tige va passer (sans pénalité),
// puis on la REGARDE un jour du jeu après l'autre (un regard par jour au plus) : dans le noir, la tige s'allonge vers la lueur du trou, contourne les cloisons ; ses feuilles sont petites et pâles,
// et plus vertes près de la sortie. Au bout de 6 à 8 jours (selon la boîte), elle sort : on ouvre, on remet la plante au jour et on l'arrose. RÈGLE VRAIE : la plante a besoin de lumière pour fabriquer
// sa nourriture, elle pousse vers elle ; dans le noir la tige s'allonge et pâlit (elle vit un moment sur les réserves de la graine, d'où l'importance de la ressortir). Rien de magique.
// La longueur de la tige ne dépend que du nombre de jours passés depuis la fabrication (jour du jeu - jour de la fabrication), pas du nombre de regards.
// Défi doux : voir la tige sortir de la boîte. Trophée, onglet du carnet (la série des dessins jour après jour), pièces. Aucun objet 3D. « Réduire les animations » : la tige est dessinée tout de suite.
//
// INTERFACE (globales) : lumiereOuvrir() ; lumiereHtml() / lumiereEcouter() : onglet du carnet ; lumiereComplet(partie) : trophée ; lumiereEssais()
// DONNÉES : partie.lumiere = { v, fab (jour), n (jours à attendre : 6, 7 ou 8), jours: { jour : 1 }, piecesFab (0/1), pred (0 pas encore, 1, 2 ou 3), sortie (jour de la sortie, ou absent), nbSorties, predOk (0/1),
//   fiches: { lumiere, pale, nature : 1 }, defi (0/1) }. Anciennes parties : rien, tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_REGARD = 2, PIECES_PRED = 3, PIECES_SORTIE = 10, PIECES_FICHE = 2, MAXJ = 400;
const W = 330, H = 250;
const SECURITE = "Le trou et le carton se découpent avec un adulte (ciseaux ou cutter : jamais seul). On se lave les mains après la terre, et on ne mange ni la graine ni la terre.";
const FICHES = [
  { id: "lumiere", t: "Pourquoi les plantes cherchent la lumière", s: "Une plante ne mange pas comme nous : elle fabrique elle-même sa nourriture, dans ses feuilles, avec de l'eau, de l'air et surtout de la lumière. Sans lumière, elle ne peut presque rien fabriquer. C'est pour cela qu'elle pousse vers la lumière : sa tige se penche et s'allonge du côté où il y a le plus de clarté. Dans ta boîte, la seule lumière vient du trou : la tige l'a suivie, elle a passé au-dessus de la première cloison, sous la deuxième, et elle est sortie. Les plantes n'ont pas d'yeux : elles ne « voient » pas, mais elles sentent de quel côté il y a plus de lumière." },
  { id: "pale", t: "Pourquoi la tige est longue et pâle dans le noir", s: "Dans le noir, la plante ne fabrique presque pas de vert. Les feuilles restent petites et la tige devient pâle, presque blanche ou jaune, et fine. Elle s'allonge le plus vite possible pour essayer d'atteindre une lumière, comme quelqu'un qui tend le bras. Pour cela, elle utilise les réserves de la graine, mais elles ne durent pas toujours : c'est pourquoi on ressort la plante au jour dès que la tige est sortie. Au jour, ses feuilles verdissent en quelques jours, et elle se remet à fabriquer sa nourriture." },
  { id: "nature", t: "Et dans la nature, ou à la maison ?", s: "Dans une forêt, les petits arbres poussent vers les trouées où le soleil passe entre les grands. Une plante posée sur le rebord d'une fenêtre se penche vers le dehors : si on tourne son pot d'un demi-tour, quelques jours plus tard elle s'est redressée et se penche de l'autre côté. Les tournesols jeunes suivent aussi le Soleil pendant la journée. Les haricots du potager de Charlie montent le long de leur tuteur vers la lumière, eux aussi. Et une pomme de terre oubliée dans un placard sombre fait de longues pousses pâles, qui cherchent la lumière." }
];
const FICHES_ID = FICHES.map(f => f.id);
const FAB = [
  { t: "Prends une boîte à chaussures et pose-la à plat, sur un des petits côtés : c'est ta boîte noire. Garde son couvercle.",
    q: "Pourquoi une boîte fermée, avec un couvercle ?", c: ["Pour qu'il fasse noir dedans, sauf par le trou", "Pour garder la plante au chaud"], ok: 0,
    pq: "Oui : fermée, la boîte est noire. La seule lumière viendra du trou, et on verra où va la tige.", non: "Pas tout à fait : le couvercle sert surtout à faire le noir. Essaie l'autre réponse." },
  { t: "Avec un adulte, découpe un trou rond, de la taille d'une pièce, sur le petit côté opposé au pot, assez bas. Les ciseaux, c'est avec un adulte.",
    q: "Qui découpe le trou dans le carton ?", c: ["Un adulte, ou moi avec lui", "Moi, tout seul, avec un cutter"], ok: 0,
    pq: "Oui : les ciseaux et les cutters, on les utilise avec un adulte.", non: "Non : on ne se sert jamais seul d'un cutter. Essaie l'autre réponse." },
  { t: "Découpe une cloison dans du carton : colle-la au fond de la boîte, debout, comme un petit mur qui monte aux deux tiers de la hauteur.",
    q: "Cette première cloison part du fond de la boîte. Où la tige passera-t-elle ?", c: ["Par-dessus la cloison, là où il y a de la place", "À travers le carton"], ok: 0,
    pq: "Oui : une tige ne traverse pas le carton, elle le contourne par un passage libre.", non: "Une tige est trop tendre pour percer le carton. Essaie l'autre réponse." },
  { t: "Découpe une deuxième cloison et colle-la au couvercle (ou au plafond), plus loin, qui descend et laisse un passage en bas.",
    q: "Pourquoi laisser un passage ?", c: ["Pour que la lumière et la tige puissent passer", "Pour rien, c'est pour décorer"], ok: 0,
    pq: "Oui : sans passage, la boîte serait fermée de tous les côtés et la plante n'aurait pas de chemin.", non: "Il y a une vraie raison : sans passage, la tige serait bloquée. Essaie l'autre réponse." },
  { t: "Mets un petit pot de terreau humide dans le coin, à l'opposé du trou, avec un haricot qui a germé (mis dans du coton humide quelques jours avant, avec une petite pousse blanche).",
    q: "De quoi la graine a-t-elle besoin pour germer ?", c: ["D'eau et d'un peu de chaleur", "D'une grosse lumière chaude"], ok: 0,
    pq: "Oui : une graine germe avec de l'eau et de la chaleur. La lumière, elle en aura besoin plus tard, pour les feuilles.", non: "Pas tout à fait : c'est l'eau qui réveille la graine. Essaie l'autre réponse." },
  { t: "Ferme la boîte avec son couvercle et pose-la près d'une fenêtre claire, trou tourné vers la fenêtre. Il fait noir dedans, sauf par le trou : prête pour l'observation !",
    q: "Dans la boîte fermée, d'où vient la lumière ?", c: ["Seulement du trou", "De partout"], ok: 0,
    pq: "Oui : seulement du trou. La plante va chercher ce petit coin de clarté.", non: "Le couvercle est fermé : la lumière ne passe que par le trou. Essaie l'autre réponse." }
];
const PREDS = [
  "Elle passe par-dessus la 1re cloison, puis sous la 2e, et sort par le trou",
  "Elle monte tout droit jusqu'au couvercle et reste là",
  "Elle reste toute petite et ne cherche rien"
];
const STADES = ["Avant la première cloison", "Entre les deux cloisons", "Après la deuxième cloison, près du trou"];

// ---------- petits outils ----------
function lm_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function lm_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function lm_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function lm_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function lm_ou() { return window.atelierOutils || null; }
function lm_jour() { const a = lm_amb(); return a && lm_num(a.jour) ? Math.floor(a.jour) : 0; }
function lm_reduit() {
  try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
function lm_donner(n) { const p = lm_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; lm_sauf(() => majEquipe()); lm_sauf(() => sonEffet("piece")); } }
function lm_trophee() {
  let tro = ""; const p = lm_partie();
  lm_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function lm_donnees() {
  const p = lm_partie(); if (!p) return null;
  let d = p.lumiere;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.lumiere = {};
  d.v = 1;
  if (!(lm_num(d.fab) && d.fab >= 0)) { delete d.fab; delete d.n; } else d.fab = Math.floor(d.fab);
  if (d.fab !== undefined) d.n = (d.n === 6 || d.n === 7 || d.n === 8) ? d.n : 6 + (d.fab % 3);
  const J = d.jours && typeof d.jours === "object" && !Array.isArray(d.jours) ? d.jours : {}, jn = {};
  for (const k of Object.keys(J)) { const n = Number(k); if (Object.keys(jn).length >= MAXJ) break; if (Number.isInteger(n) && n >= 0 && n < 1e6 && J[k]) jn[n] = 1; }
  d.jours = jn;
  d.pred = d.pred === 1 || d.pred === 2 || d.pred === 3 ? d.pred : 0;
  if (lm_num(d.sortie) && d.sortie >= 0) d.sortie = Math.floor(d.sortie); else delete d.sortie;
  d.nbSorties = lm_num(d.nbSorties) ? Math.max(d.sortie !== undefined ? 1 : 0, Math.min(99, Math.floor(d.nbSorties))) : (d.sortie !== undefined ? 1 : 0);
  d.predOk = d.predOk ? 1 : 0; d.piecesFab = d.piecesFab ? 1 : 0;
  const F = d.fiches && typeof d.fiches === "object" && !Array.isArray(d.fiches) ? d.fiches : {}, fn = {};
  for (const k of FICHES_ID) if (F[k]) fn[k] = 1;
  d.fiches = fn;
  d.defi = d.sortie !== undefined ? 1 : 0;
  return d;
}
function lm_nbJours(d) { return d ? Object.keys(d.jours).length : 0; }
function lm_nbFiches(d) { return d ? FICHES_ID.filter(k => d.fiches[k]).length : 0; }
function lumiereComplet(p) {
  try { const d = p && p.lumiere; return !!d && lm_num(d.fab) && d.fab >= 0 && lm_num(d.sortie) && !!d.fiches && typeof d.fiches === "object" && FICHES_ID.every(k => d.fiches[k]); } catch (e) { return false; }
}

// ---------- le chemin de la tige (courbe lisse qui passe par-dessus la cloison 1, sous la cloison 2, puis par le trou) ----------
const BX0 = 24, BX1 = 278, BY0 = 62, BY1 = 222;     // l'intérieur de la boîte
const AX0 = 120, AX1 = 128, AHAUT = 118;             // cloison 1 : collée au fond, monte jusqu'à AHAUT
const BXa = 190, BXb = 198, BBAS = 152;              // cloison 2 : collée au plafond, descend jusqu'à BBAS
const TROU0 = 160, TROU1 = 190;                      // le trou dans la paroi de droite
const PTS = [[66, 196], [68, 160], [84, 122], [112, 100], [148, 98], [170, 122], [186, 160], [208, 175], [240, 176], [292, 176], [318, 172]];
let CH = null;
function lm_chemin() {
  if (CH) return CH;
  const P = [PTS[0]].concat(PTS, [PTS[PTS.length - 1]]), L = [];
  for (let i = 1; i < P.length - 2; i++) for (let s = 0; s < 14; s++) {
    const t = s / 14, a = P[i - 1], b = P[i], c = P[i + 1], e = P[i + 2];
    const f = k => 0.5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + e[k]) * t * t * t);
    L.push([f(0), f(1)]);
  }
  L.push(PTS[PTS.length - 1].slice());
  const cum = [0]; for (let i = 1; i < L.length; i++) cum.push(cum[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  return (CH = { L, cum, tot: cum[cum.length - 1] });
}
function lm_pointe(f) {   // le point du bout de la tige quand elle a fait la fraction f du chemin
  const c = lm_chemin(), s = Math.max(0, Math.min(1, f)) * c.tot; let i = 1;
  while (i < c.L.length - 1 && c.cum[i] < s) i++;
  const u = (s - c.cum[i - 1]) / Math.max(0.0001, c.cum[i] - c.cum[i - 1]);
  const x = c.L[i - 1][0] + (c.L[i][0] - c.L[i - 1][0]) * u, y = c.L[i - 1][1] + (c.L[i][1] - c.L[i - 1][1]) * u;
  return { x, y, i, ang: Math.atan2(c.L[i][1] - c.L[i - 1][1], c.L[i][0] - c.L[i - 1][0]) };
}
function lm_frac(d, jour) {   // la fraction du chemin faite, selon les jours passés depuis la fabrication
  if (!d || !lm_num(d.fab)) return 0;
  const e = Math.max(0, jour - d.fab), n = d.n || 7;
  return e >= n ? 1 : 0.05 + 0.95 * e / n;
}
function lm_stade(f) { const x = lm_pointe(f).x; return x < 124 ? 0 : x < 194 ? 1 : 2; }
function lm_vert(x) { return Math.max(0, Math.min(1, (x - 196) / 90)); }   // 0 dans le noir, 1 près du trou
function lm_mix(a, b, t) { return "rgb(" + a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(",") + ")"; }
const PALE = [232, 226, 150], VERT = [84, 170, 62];

// ---------- le dessin ----------
function lm_feuille(ctx, x, y, ang, len, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -len * 0.5, len, 0); ctx.quadraticCurveTo(len * 0.45, len * 0.5, 0, 0); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke();
  ctx.restore();
}
function lm_boite(ctx, n) {
  const sombre = n >= 6;
  // l'intérieur
  ctx.fillStyle = sombre ? "#2a2520" : "#7a6a58"; ctx.fillRect(BX0, BY0, BX1 - BX0, BY1 - BY0);
  if (n >= 1) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(BX0, BY1 - 6, BX1 - BX0, 6); }
}
function lm_lueur(ctx, n) {
  if (n < 2) return;
  const sombre = n >= 6;
  ctx.save(); ctx.beginPath(); ctx.rect(BX0, BY0, BX1 - BX0, BY1 - BY0); ctx.clip();
  const g = ctx.createLinearGradient(BX1, 175, 120, 175); g.addColorStop(0, "rgba(255,240,150," + (sombre ? 0.55 : 0.3) + ")"); g.addColorStop(1, "rgba(255,240,150,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(BX1, TROU0 - 2); ctx.lineTo(BX1, TROU1 + 2); ctx.lineTo(112, BY1); ctx.lineTo(112, 168); ctx.closePath(); ctx.fill();
  const r = ctx.createRadialGradient(BX1 - 2, 175, 2, BX1 - 2, 175, 70); r.addColorStop(0, "rgba(255,245,170," + (sombre ? 0.6 : 0.35) + ")"); r.addColorStop(1, "rgba(255,245,170,0)");
  ctx.fillStyle = r; ctx.fillRect(BX1 - 72, 105, 72, 117);
  ctx.restore();
}
function lm_carton(ctx, x, y, w, h, sombre) {
  ctx.fillStyle = sombre ? "#8c6b40" : "#c9a06a"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(0,0,0,.14)"; for (let k = y + 4; k < y + h; k += 6) ctx.fillRect(x, k, w, 1.2);
  ctx.strokeStyle = sombre ? "#5e4526" : "#8a6130"; ctx.lineWidth = 1.4; ctx.strokeRect(x, y, w, h);
}
function lm_pot(ctx, n) {
  const x0 = 40, x1 = 94, top = 194;
  ctx.fillStyle = "#b8643a"; ctx.beginPath(); ctx.moveTo(x0 - 3, top); ctx.lineTo(x1 + 3, top); ctx.lineTo(x1 - 4, BY1); ctx.lineTo(x0 + 4, BY1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fillRect(x0 + 2, top + 4, 5, 20); ctx.strokeStyle = "#7d3f20"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#4a2f1c"; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, top, (x1 - x0) / 2 + 2, 5, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "#6a4528"; for (let i = 0; i < 9; i++) ctx.fillRect(x0 + 4 + i * 5.5, top - 1 + (i % 2), 2.4, 1.6);
  // le haricot qui a germé : la graine entrouverte et la petite racine
  ctx.fillStyle = "#e9d6a4"; ctx.beginPath(); ctx.ellipse(60, top - 2, 7, 4.2, -0.3, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(73, top - 2, 7, 4.2, 0.3, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = "rgba(120,90,40,.7)"; ctx.lineWidth = 0.8; ctx.stroke();
}
function lm_tige(ctx, f, n) {
  const c = lm_chemin(), fin = f * c.tot; if (f <= 0) return;
  const P = []; P.push([c.L[0][0], c.L[0][1]]);
  for (let i = 1; i < c.L.length && c.cum[i] <= fin; i++) P.push(c.L[i]);
  const T = lm_pointe(f); P.push([T.x, T.y]);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < P.length; i++) {
    const u = i / P.length, x = P[i][0], g = lm_vert(x);
    ctx.lineWidth = (pass === 0 ? 2 : 0) + 5.4 - 2 * u;
    ctx.strokeStyle = pass === 0 ? "rgba(40,30,10,.55)" : lm_mix(PALE, VERT, g * 0.9);
    ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
  }
  // les petites feuilles le long de la tige (petites et pâles dans le noir)
  for (const [s, cote] of [[0.45, 1], [0.7, -1]]) if (f > 0.2) {
    const q = lm_pointe(f * s), g = lm_vert(q.x), L = 5 + 9 * g;
    lm_feuille(ctx, q.x, q.y, q.ang + cote * 1.0, L, lm_mix(PALE, VERT, g));
  }
  // les deux feuilles du bout : petites et pâles dans le noir, plus grandes et vertes près de la sortie
  const g = lm_vert(T.x), L = 8 + 10 * g + (f >= 1 ? 6 : 0), col = lm_mix(PALE, VERT, g);
  lm_feuille(ctx, T.x, T.y, T.ang - 0.75, L, col); lm_feuille(ctx, T.x, T.y, T.ang + 0.75, L, col); lm_feuille(ctx, T.x, T.y, T.ang, L * 0.7, col);
}
function lm_scene(cv, S) {   // S : { n (étapes de fabrication 0 à 6), f (0 à 1 : longueur de la tige), t, indic }
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W, n = S.n === undefined ? 6 : S.n, f = S.f || 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fond = ctx.createLinearGradient(0, 0, 0, cv.height); fond.addColorStop(0, "#e4f1fa"); fond.addColorStop(1, "#f1e6cc");
  ctx.fillStyle = fond; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // le soleil dehors, côté du trou
  const so = ctx.createRadialGradient(312, 110, 4, 312, 110, 70); so.addColorStop(0, "rgba(255,230,120,.9)"); so.addColorStop(1, "rgba(255,230,120,0)"); ctx.fillStyle = so; ctx.fillRect(250, 40, 80, 150);
  ctx.fillStyle = "#ffd85a"; ctx.beginPath(); ctx.arc(318, 40, 13, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "#b98a54"; ctx.fillRect(0, 232, W, 18); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 232, W, 3);
  ctx.fillStyle = "rgba(60,40,20,.22)"; ctx.beginPath(); ctx.ellipse(150, 234, 150, 5, 0, 0, 6.2832); ctx.fill();
  if (n < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); return; }
  lm_boite(ctx, n);
  lm_lueur(ctx, n);
  const sombre = n >= 6;
  if (n >= 3) lm_carton(ctx, AX0, AHAUT, AX1 - AX0, BY1 - AHAUT, sombre);
  if (n >= 4) lm_carton(ctx, BXa, BY0, BXb - BXa, BBAS - BY0, sombre);
  if (n >= 5) lm_pot(ctx, n);
  // les parois (la droite est percée du trou), le fond et le couvercle
  const paroi = sombre ? "#9a7545" : "#c9a06a";
  ctx.fillStyle = paroi; ctx.strokeStyle = "#6e4c24"; ctx.lineWidth = 1.6;
  ctx.fillRect(BX0 - 10, BY0, 10, BY1 - BY0 + 10); ctx.strokeRect(BX0 - 10, BY0, 10, BY1 - BY0 + 10);
  ctx.fillRect(BX0 - 10, BY1, BX1 - BX0 + 20, 10); ctx.strokeRect(BX0 - 10, BY1, BX1 - BX0 + 20, 10);
  const hole = n >= 2;
  ctx.fillRect(BX1, BY0, 10, (hole ? TROU0 : BY1) - BY0); ctx.strokeRect(BX1, BY0, 10, (hole ? TROU0 : BY1) - BY0);
  if (hole) { ctx.fillRect(BX1, TROU1, 10, BY1 + 10 - TROU1); ctx.strokeRect(BX1, TROU1, 10, BY1 + 10 - TROU1); }
  if (n >= 6) {
    const lg = ctx.createLinearGradient(0, 44, 0, BY0); lg.addColorStop(0, "#d9b27a"); lg.addColorStop(1, "#b08550");
    ctx.fillStyle = lg; ctx.fillRect(BX0 - 14, 46, BX1 - BX0 + 28, 16); ctx.strokeRect(BX0 - 14, 46, BX1 - BX0 + 28, 16);
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(BX0 - 6, 49, 70, 3);
  } else {
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(BX0 - 10, BY0 - 3, BX1 - BX0 + 20, 3);
    if (S.indic) { ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(110,76,36,.8)"; ctx.lineWidth = 2; ctx.strokeRect(BX0 - 14, 46, BX1 - BX0 + 28, 16); ctx.setLineDash([]); }
  }
  // le rebord du trou, brillant : de la lumière entre
  if (hole) { ctx.strokeStyle = "rgba(255,235,140,.95)"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(BX1 + 10, TROU0); ctx.lineTo(BX1 + 10, TROU1); ctx.stroke(); }
  if (n >= 5 && f > 0) lm_tige(ctx, f, n);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function lm_auJour(cv, S) {   // la plante remise au jour sur le rebord de la fenêtre, arrosée
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W, t = S.t || 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fond = ctx.createLinearGradient(0, 0, 0, cv.height); fond.addColorStop(0, "#bfe3f7"); fond.addColorStop(1, "#eaf6fb");
  ctx.fillStyle = fond; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = "#ffd85a"; ctx.beginPath(); ctx.arc(268, 46, 18, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(70, 52, 34, 11, 0, 0, 6.2832); ctx.ellipse(94, 44, 22, 10, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "#c79a5e"; ctx.fillRect(0, 214, W, 36); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 214, W, 3);
  const px = 165;
  ctx.fillStyle = "#b8643a"; ctx.beginPath(); ctx.moveTo(px - 36, 176); ctx.lineTo(px + 36, 176); ctx.lineTo(px + 28, 214); ctx.lineTo(px - 28, 214); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#7d3f20"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#3c2815"; ctx.beginPath(); ctx.ellipse(px, 176, 37, 6, 0, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = "#4f9a3a"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px, 176); ctx.quadraticCurveTo(px + 4, 130, px + 14, 96); ctx.stroke();
  const col = "#58b043", col2 = "#3f9a3a";
  lm_feuille(ctx, px + 1, 150, -2.5, 34, col2); lm_feuille(ctx, px + 2, 140, -0.4, 36, col2);
  lm_feuille(ctx, px + 8, 118, -2.3, 36, col); lm_feuille(ctx, px + 9, 112, -0.7, 38, col);
  lm_feuille(ctx, px + 14, 96, -1.9, 32, col); lm_feuille(ctx, px + 14, 96, -1.2, 34, col); lm_feuille(ctx, px + 14, 96, -1.57, 24, col2);
  // l'arrosoir et l'eau
  ctx.fillStyle = "#4f86c6"; ctx.fillRect(40, 132, 46, 30); ctx.strokeStyle = "#2c4f7c"; ctx.lineWidth = 1.6; ctx.strokeRect(40, 132, 46, 30);
  ctx.strokeStyle = "#4f86c6"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(86, 148); ctx.lineTo(122, 126); ctx.stroke();
  ctx.fillStyle = "#4f86c6"; ctx.fillRect(116, 120, 12, 7);
  for (let i = 0; i < 7; i++) { const u = ((t * 0.9 + i / 7) % 1), x = 124 + u * 28 + (i % 2) * 3, y = 126 + u * u * 54; ctx.fillStyle = "rgba(90,160,225,.9)"; ctx.beginPath(); ctx.ellipse(x, y, 2, 3.2, 0, 0, 6.2832); ctx.fill(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- animation douce : la tige pousse un peu sous les yeux (arrêtée si on réduit les animations) ----------
let BOUCLE = null;
function lm_animer(id, f0, f1, extra) {
  const jeton = BOUCLE = {};
  const peindre = f => { const cv = document.getElementById(id); if (!cv) return false; lm_scene(cv, Object.assign({ n: 6, f }, extra || {})); return true; };
  if (!peindre(lm_reduit() ? f1 : f0)) return;
  if (lm_reduit() || f1 <= f0 + 0.001) { peindre(f1); return; }
  const t0 = performance.now();
  (function pas(now) {
    if (BOUCLE !== jeton) return;
    const u = Math.min(1, ((now || performance.now()) - t0) / 1600), e = u * u * (3 - 2 * u);
    if (!peindre(f0 + (f1 - f0) * e)) return;
    if (u < 1) requestAnimationFrame(pas);
  })(t0);
}
function lm_animerJour(id) {
  const jeton = BOUCLE = {};
  const peindre = t => { const cv = document.getElementById(id); if (!cv) return false; lm_auJour(cv, { t }); return true; };
  if (!peindre(0) || lm_reduit()) return;
  const t0 = performance.now();
  (function pas(now) { if (BOUCLE !== jeton) return; if (!peindre(((now || performance.now()) - t0) / 1000)) return; requestAnimationFrame(pas); })(t0);
}
function lm_css() {
  if (document.getElementById("lm_css")) return;
  const s = document.createElement("style"); s.id = "lm_css";
  s.textContent = ".lm_cv{display:block;width:auto;height:auto;max-width:min(100%,340px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #a8814e;background:#e4f1fa}" +
    ".lm_serie{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;padding:0;list-style:none}.lm_serie li{width:calc(50% - 3px);max-width:170px;font-size:.85em;text-align:center}" +
    ".lm_serie img{display:block;width:100%;height:auto;border-radius:8px;border:2px solid #a8814e}";
  document.head.appendChild(s);
}
const CV = (id, lab) => "<canvas id='" + id + "' class='lm_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(lab) + "'></canvas>";

// ---------- le texte de ce qu'on voit, selon la tige ----------
function lm_voit(f) {
  const T = lm_pointe(f), st = lm_stade(f), g = lm_vert(T.x);
  let t;
  if (f >= 1) t = "La tige est sortie par le trou, dehors ! Ses feuilles sont déjà bien vertes.";
  else if (st === 0) t = f < 0.12 ? "Un tout petit bout de tige blanc-jaune sort du pot. Il se tourne déjà du côté du trou, d'où vient un peu de clarté." : "La tige monte et se penche vers le trou, mais la première cloison est devant elle : elle grimpe pour la contourner par le haut.";
  else if (st === 1) t = T.y < 140 ? "La tige a passé par-dessus la première cloison. Elle avance maintenant entre les deux cloisons, vers la lueur, et commence à descendre pour passer sous la deuxième." : "La tige est entre les deux cloisons et se faufile sous la deuxième, là où il y a un passage.";
  else t = "La tige a passé sous la deuxième cloison : elle n'est plus qu'à quelques centimètres du trou, et la lumière est plus forte.";
  t += g < 0.15 ? " Ses feuilles sont petites et pâles : dans le noir, elle ne fabrique presque pas de vert." : g < 0.75 ? " Ses feuilles sont un peu plus grandes et un peu plus vertes : il y a plus de lumière ici." : " Ses feuilles sont plus grandes et bien vertes : ici, la lumière est forte.";
  return t;
}

// ---------- la fenêtre ----------
function lm_accueil(message) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  lm_css(); BOUCLE = null;
  const nJ = lm_nbJours(d), fait = lm_num(d.fab), sortie = d.sortie !== undefined, enCours = fait && !sortie, auj = enCours && d.jours[lm_jour()] !== undefined;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Une plante a besoin de lumière. Dans une boîte noire avec un trou et deux cloisons, que va-t-elle faire ? Fabrique la boîte, devine, puis regarde-la pousser jour après jour. »</p>";
  h += "<p class='ate_p'>🌱 Boîte : <b>" + (fait ? (sortie ? "la tige est sortie" : "fabriquée") : "à fabriquer") + "</b> · regards : <b>" + nJ + "</b>" + (enCours ? (auj ? " (aujourd'hui : fait)" : " (aujourd'hui : à regarder)") : "") + " · fiches lues : <b>" + lm_nbFiches(d) + "</b> sur " + FICHES.length + (lumiereComplet(lm_partie()) ? " · 🏆 Trophée « Plante en quête de lumière »" : "") + "</p>";
  h += "<p class='ate_p'>Défi doux : voir la tige sortir de la boîte " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(en 6 à 8 jours du jeu).") + "</p>";
  const b = [], tF = {}; let n = 0;
  const ajoute = (t, cl, f) => { b.push({ t, cl, f, dans: true }); tF[String(++n)] = f; };
  if (!fait) ajoute("Fabriquer la boîte à lumière", "ate_v", () => lm_fab(0, "", false));
  else if (enCours) { ajoute(auj ? "Voir ma boîte" : "Regarder ma plante aujourd'hui", "ate_v", () => lm_observer("")); ajoute("Refaire la fabrication", "ate_g", () => lm_fab(0, "", false)); }
  else { ajoute("Revoir ma plante au jour", "ate_v", () => lm_sortie(true)); ajoute("Une nouvelle boîte avec un autre haricot", "ate_g", () => lm_fab(0, "", false)); }
  ajoute("Les fiches de Charlie", "", () => lm_fiche(0));
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("La plante qui cherche la lumière", h, b, (message || "") + " La plante qui cherche la lumière. " + SECURITE + " Boîte " + (fait ? (sortie ? "terminée" : "fabriquée") : "à fabriquer") + ". Regards : " + nJ + ".", tF);
}
function lm_fab(i, retour, ok) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  lm_css(); BOUCLE = null; i = Math.max(0, Math.min(FAB.length - 1, i | 0));
  const F = FAB[i], dernier = i === FAB.length - 1, couches = ok ? i + 1 : i;
  let h = "<p class='ate_p'><b>🌱 Fabriquer la boîte : étape " + (i + 1) + " sur " + FAB.length + "</b></p>";
  h += CV("lm_cv", "La boîte à lumière, étape " + (i + 1) + " : " + F.t);
  h += "<div class='ate_pt' aria-hidden='true'>" + FAB.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(F.t) + "</p>";
  if (!ok) h += "<p class='ate_p'><b>" + esc(F.q) + "</b></p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const suite = () => (dernier ? lm_fabFin() : lm_fab(i + 1, "", false));
    b.push({ t: dernier ? "La boîte est prête !" : "Étape suivante", cl: "ate_v", dans: true, f: suite }); tF["1"] = suite;
  } else {
    F.c.forEach((t, n) => { const f = () => (n === F.ok ? lm_fab(i, "Oui ! " + F.pq, true) : lm_fab(i, F.non, false)); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  if (i > 0) { const f = () => lm_fab(i - 1, "", true); b.push({ t: "Étape précédente", cl: "ate_g", f }); }
  b.push({ t: "La plante et la lumière", cl: "ate_g", f: () => lm_accueil() });
  o.fenetre("Fabriquer la boîte : " + (i + 1) + " sur " + FAB.length, h, b, "Étape " + (i + 1) + ". " + F.t + " " + (ok ? "" : F.q + " " + F.c.map((t, n) => (n + 1) + ". " + t).join(". ")) + " " + (retour || ""), tF);
  setTimeout(() => lm_scene(document.getElementById("lm_cv"), { n: couches, f: 0, indic: i === 5 && !ok }), 20);
}
function lm_fabFin() {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!lm_num(d.fab) || d.sortie !== undefined) {   // une première boîte, ou une nouvelle boîte après une réussite
    d.fab = lm_jour(); d.n = 6 + (d.fab % 3); d.jours = {}; d.pred = 0; delete d.sortie;
    lm_sauf(() => ajouterAuJournal("J'ai fabriqué une boîte noire avec un trou et deux cloisons, et j'y ai mis un haricot qui a germé : elle va chercher la lumière."));
  }
  if (!d.piecesFab) { d.piecesFab = 1; lm_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)"; }
  lm_sauf(() => sauver()); tro = lm_trophee();
  lm_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>🌱 Ta boîte à lumière est prête !</b></p>" + CV("lm_cv", "La boîte fermée : un trou d'un côté, deux cloisons en carton, un pot avec un haricot qui a germé, un couvercle");
  h += "<p class='ate_p ate_ok' role='status'>" + (rec ? "Bravo, tu as fabriqué ta boîte ! Tu gagnes" + esc(rec) + "." : "Ta boîte est prête !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Pose-la près d'une fenêtre, trou tourné vers le jour. Elle va rester fermée : tu regarderas dedans un jour du jeu après l'autre. Mais d'abord : devine !</p>";
  const f1 = () => lm_predire();
  o.fenetre("La boîte est prête !", h, [{ t: "Deviner par où elle va passer", cl: "ate_v", dans: true, f: f1 }, { t: "La plante et la lumière", cl: "ate_g", f: () => lm_accueil() }], "Bravo, ta boîte est prête. " + rec + tro, { "1": f1 });
  setTimeout(() => lm_scene(document.getElementById("lm_cv"), { n: 6, f: 0 }), 20);
}
function lm_predire(retour) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  if (!lm_num(d.fab)) return lm_fab(0, "", false);
  lm_css(); BOUCLE = null;
  let h = "<p class='ate_p'><b>🌱 Devine : par où la tige va-t-elle passer ?</b></p>" + CV("lm_cv", "La boîte vue de côté : le pot à gauche, une première cloison qui monte du fond, une deuxième qui descend du couvercle, le trou à droite");
  h += "<p class='ate_p'>Dans la boîte, il y a le pot à gauche, une première cloison qui monte du fond, une deuxième qui descend du couvercle, et le trou à droite. Il fait noir, sauf par le trou. Qu'est-ce qui va se passer ? (Se tromper ne coûte rien : on regardera, et on saura !)</p>";
  const b = [], tF = {};
  PREDS.forEach((t, k) => { const f = () => { d.pred = k + 1; lm_sauf(() => sauver()); lm_observer("Tu as choisi : « " + t + " ». On va voir !"); }; b.push({ t: (k + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(k + 1)] = f; });
  b.push({ t: "La plante et la lumière", cl: "ate_g", f: () => lm_accueil() });
  o.fenetre("Devine !", h, b, "Devine : par où la tige va-t-elle passer ? " + PREDS.map((t, k) => (k + 1) + ". " + t).join(". "), tF);
  setTimeout(() => lm_scene(document.getElementById("lm_cv"), { n: 6, f: 0 }), 20);
}
function lm_fiche(i) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(FICHES.length - 1, i | 0));
  const F = FICHES[i]; let rec = "";
  if (!d.fiches[F.id]) { d.fiches[F.id] = 1; lm_donner(PIECES_FICHE); lm_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + lm_trophee(); }
  lm_css(); BOUCLE = null;
  const h = "<p class='ate_p'><b>🌱 " + esc(F.t) + "</b> (fiche " + (i + 1) + " sur " + FICHES.length + ")</p><p class='ate_p'>" + esc(F.s) + "</p><p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const dernier = i === FICHES.length - 1, b = [], tF = {};
  const f1 = dernier ? () => lm_accueil() : () => lm_fiche(i + 1);
  b.push({ t: dernier ? "La plante et la lumière" : "Fiche suivante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  if (i > 0) b.push({ t: "Fiche précédente", cl: "ate_g", f: () => lm_fiche(i - 1) });
  if (!dernier) b.push({ t: "La plante et la lumière", cl: "ate_g", f: () => lm_accueil() });
  o.fenetre(F.t, h, b, F.t + ". " + F.s + " " + rec, tF);
}

// ---------- le regard du jour ----------
function lm_observer(retour) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  if (!lm_num(d.fab)) return lm_fab(0, "", false);
  if (d.sortie !== undefined) return lm_sortie(true);
  if (!d.pred) return lm_predire();
  lm_css();
  const jour = lm_jour(), deja = d.jours[jour] !== undefined, f = lm_frac(d, jour), f0 = Math.min(f, Math.max(0, lm_frac(d, jour - 1))), sort = f >= 1;
  let h = "<p class='ate_p'><b>🌱 Ta boîte à lumière, jour " + (jour + 1) + "</b> (boîte fabriquée le jour " + (d.fab + 1) + ")</p>";
  h += CV("lm_cv", "Ta boîte vue de côté, couvercle soulevé : " + lm_voit(f));
  if (retour) h += "<p class='ate_dom ate_no' role='status'>" + esc(retour) + "</p>";
  h += "<p class='ate_p'>" + esc(lm_voit(f)) + "</p>";
  const b = [], tF = {};
  if (sort) {
    h += "<p class='ate_p ate_ok' role='status'>C'est le grand moment : la tige a trouvé la lumière ! Ouvre la boîte, remets la plante au jour et arrose-la.</p>";
    const f1 = () => lm_noterJour(); b.push({ t: "1. Ouvrir la boîte et arroser la plante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  } else if (deja) {
    h += "<p class='ate_p ate_ok' role='status'>Tu as déjà regardé ta boîte aujourd'hui. Reviens demain, quand un nouveau jour se lève dans le jeu : la tige aura grandi !</p>";
  } else {
    h += "<p class='ate_p'><b>Où est le bout de la tige ?</b> (Un seul regard par jour. Si ce n'est pas ça, ce n'est pas grave : regarde encore et essaie l'autre réponse.)</p>";
    STADES.forEach((t, k) => { const g = () => lm_noter(k); b.push({ t: (k + 1) + ". " + t, cl: "ate_v", dans: true, f: g }); tF[String(k + 1)] = g; });
  }
  b.push({ t: "Les fiches", cl: "", f: () => lm_fiche(0) });
  b.push({ t: "La plante et la lumière", cl: "ate_g", f: () => lm_accueil() });
  o.fenetre("Ma boîte à lumière", h, b, (retour || "") + " Ta boîte à lumière. " + lm_voit(f) + (sort ? " La tige est sortie ! 1. Ouvrir la boîte et arroser la plante." : deja ? " Déjà regardé aujourd'hui." : " Où est le bout de la tige ? " + STADES.map((t, k) => (k + 1) + ". " + t).join(". ")), tF);
  setTimeout(() => lm_animer("lm_cv", deja || f0 >= f ? f : f0, f), 20);
}
function lm_noter(k) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  const jour = lm_jour(); if (d.jours[jour] !== undefined) return lm_observer("");
  const f = lm_frac(d, jour), T = lm_pointe(f), proche = [lm_stade(f), T.x - 8 < 124 ? 0 : T.x - 8 < 194 ? 1 : 2, T.x + 8 < 124 ? 0 : T.x + 8 < 194 ? 1 : 2];
  if (proche.indexOf(k) < 0) return lm_observer("Pas tout à fait ! " + (k < lm_stade(f) ? "Elle est allée plus loin que ça : cherche le bout de la tige, après les cloisons." : "Elle n'est pas encore si loin : cherche le bout de la tige, plus près du pot.") + " Essaie encore, sans souci.");
  d.jours[jour] = 1;
  lm_donner(PIECES_REGARD);
  lm_sauf(() => ajouterAuJournal("J'ai regardé ma boîte noire : la tige du haricot cherche la lumière du trou."));
  lm_sauf(() => sauver());
  const tro = lm_trophee();
  lm_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>🌱 Bien vu !</b></p>" + CV("lm_cv", "Ta boîte, couvercle soulevé : " + lm_voit(f));
  h += "<p class='ate_p ate_ok' role='status'>Tu gagnes " + PIECES_REGARD + " pièces." + esc(tro) + "</p><p class='ate_p'>" + esc(lm_voit(f)) + "</p>";
  h += "<p class='ate_p'><b>Pourquoi ?</b> La plante a besoin de lumière pour fabriquer sa nourriture. Elle s'allonge et se penche vers le trou, la seule lumière de la boîte. Dans le noir, la tige est pâle et les feuilles restent petites.</p>";
  const f1 = () => lm_accueil(), f2 = () => lm_fiche(0);
  o.fenetre("Bien vu !", h, [{ t: "Lire une fiche", cl: "ate_v", dans: true, f: f2 }, { t: "La plante et la lumière", cl: "ate_g", f: f1 }], "Bien vu. Tu gagnes " + PIECES_REGARD + " pièces. " + lm_voit(f) + tro, { "1": f2 });
  setTimeout(() => lm_animer("lm_cv", Math.max(0, lm_frac(d, jour - 1)) < f ? Math.max(0, lm_frac(d, jour - 1)) : f, f), 20);
}
function lm_noterJour() {   // la tige est sortie : on note le regard du jour, puis la scène finale
  const d = lm_donnees(); if (!d) return;
  const jour = lm_jour();
  if (d.jours[jour] === undefined) { d.jours[jour] = 1; lm_donner(PIECES_REGARD); }
  lm_sortie(false);
}
function lm_sortie(revoir) {
  const o = lm_ou(), d = lm_donnees(); if (!o || !d) return;
  if (!lm_num(d.fab)) return lm_fab(0, "", false);
  let gain = 0, tro = "", pOk = false;
  if (d.sortie === undefined) {
    if (lm_frac(d, lm_jour()) < 1) return lm_observer("");
    d.sortie = lm_jour(); d.nbSorties = Math.min(99, d.nbSorties + 1); d.defi = 1; gain += PIECES_SORTIE;
    if (d.pred === 1 && !d.predOk) { d.predOk = 1; gain += PIECES_PRED; pOk = true; }
    lm_donner(gain);
    lm_sauf(() => ajouterAuJournal("La tige de mon haricot est sortie de la boîte noire en suivant la lumière : je l'ai remise au jour et arrosée."));
    lm_sauf(() => sauver()); tro = lm_trophee(); lm_sauf(() => sonEffet("soin"));
  }
  lm_css();
  const jours = d.sortie - d.fab, juste = d.pred === 1;
  let h = "<p class='ate_p'><b>🌱 Ta plante a trouvé la lumière !</b></p>" + CV("lm_cv", "La plante remise au jour sur le rebord de la fenêtre, avec de grandes feuilles vertes, et un arrosoir qui l'arrose");
  if (gain) h += "<p class='ate_p ate_ok' role='status'>Tu gagnes " + gain + " pièces (le défi est réussi" + (pOk ? ", et ta prédiction était juste : +" + PIECES_PRED : "") + ")." + esc(tro) + "</p>";
  h += "<p class='ate_p'>Il a fallu " + jours + " jours : la tige est passée par-dessus la première cloison, sous la deuxième, puis elle est sortie par le trou. " + (d.pred ? (juste ? "C'est ce que tu avais deviné !" : "Tu avais pensé autre chose (« " + PREDS[d.pred - 1].charAt(0).toLowerCase() + PREDS[d.pred - 1].slice(1) + " ») : et voilà, c'est comme ça que les plantes se comportent. Se tromper, c'est comment on apprend.") : "") + "</p>";
  h += "<p class='ate_p'>Tu as ouvert la boîte, remis la plante au jour et arrosé : ses feuilles vont verdir en quelques jours, et elle va pouvoir fabriquer sa nourriture. Dans le noir, elle utilisait les réserves de la graine, qui ne durent pas toujours.</p>";
  h += "<p class='ate_p'><b>Pourquoi ?</b> Les plantes ont besoin de lumière pour fabriquer leur nourriture, et elles poussent vers elle. Dans le noir, la tige s'allonge pour la chercher et reste pâle.</p>";
  const f1 = () => lm_fiche(0), f2 = () => lm_accueil();
  o.fenetre("Elle a trouvé la lumière !", h, [{ t: "Lire une fiche", cl: "ate_v", dans: true, f: f1 }, { t: "La plante et la lumière", cl: "ate_g", f: f2 }], "Ta plante a trouvé la lumière ! " + (gain ? "Tu gagnes " + gain + " pièces. " : "") + "Il a fallu " + jours + " jours. Tu as ouvert la boîte, remis la plante au jour et arrosé. " + tro, { "1": f1 });
  setTimeout(() => lm_animerJour("lm_cv"), 20);
}
function lumiereOuvrir() { lm_accueil(); }

// ---------- l'onglet « Plante et lumière » du carnet (la série des dessins, jour après jour) ----------
function lm_mini(f, taille) {
  try {
    const cv = document.createElement("canvas"); cv.width = W * taille; cv.height = H * taille;
    lm_scene(cv, { n: 6, f }); return cv.toDataURL("image/png");
  } catch (e) { return ""; }
}
function lumiereHtml() {
  const d = lm_donnees();
  let h = "<div id='lm_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌱 La plante qui cherche la lumière</h3><button type='button' class='k_btn' onclick='lumiereEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Cette page apparaît quand une partie est lancée.</p></div>";
  lm_css();
  h += "<p>À l'atelier de Charlie, on fabrique une boîte noire avec un trou et deux cloisons, on y met un haricot qui a germé, et on regarde la tige chercher la lumière. Boîte : <b>" + (lm_num(d.fab) ? "fabriquée" : "à fabriquer à l'atelier") + "</b> · regards : <b>" + lm_nbJours(d) + "</b>" + (d.sortie !== undefined ? " · la tige est sortie" : "") + (lumiereComplet(lm_partie()) ? " · 🏆 Trophée « Plante en quête de lumière »" : "") + "</p>";
  const J = Object.keys(d.jours).map(Number).sort((a, b) => a - b).slice(0, 12);
  if (J.length && lm_num(d.fab)) h += "<ul class='lm_serie'>" + J.map(j => { const f = lm_frac(d, j), src = lm_mini(f, 0.5); return "<li>" + (src ? "<img src='" + src + "' alt='" + esc("Jour " + (j + 1) + " : " + lm_voit(f)) + "'>" : "") + "Jour " + (j + 1) + "</li>"; }).join("") + "</ul>";
  else h += "<p><i>Tes dessins, jour après jour, apparaîtront ici.</i></p>";
  h += "<p><b>Ce qui se passe :</b> les plantes ont besoin de lumière pour fabriquer leur nourriture, et elles poussent vers elle. Dans le noir, la tige s'allonge et pâlit, et les feuilles restent petites.</p>";
  for (const F of FICHES) h += d.fiches[F.id] ? "<p><b>" + esc(F.t) + ".</b> " + esc(F.s) + "</p>" : "<p><i>Une fiche reste à lire à l'atelier de Charlie : « " + esc(F.t) + " ».</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(SECURITE) + "</p></div>";
}
function lumiereEcouter() { lm_sauf(() => { const el = document.getElementById("lm_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "lumiere" }); }); }

function lumiereEssais() {
  return { donnees: lm_donnees, accueil: lm_accueil, fab: lm_fab, fabFin: lm_fabFin, predire: lm_predire, observer: lm_observer, noter: lm_noter, sortie: lm_sortie, fiche: lm_fiche, frac: lm_frac, pointe: lm_pointe,
    avancer: n => { const a = lm_amb(); if (a) a.jour = lm_jour() + (n === undefined ? 1 : n); return lm_jour(); },
    html: lumiereHtml, FAB, FICHES, PREDS, STADES };
}
window.lumiereOuvrir = lumiereOuvrir; window.lumiereHtml = lumiereHtml; window.lumiereEcouter = lumiereEcouter; window.lumiereComplet = lumiereComplet; window.lumiereEssais = lumiereEssais;
lm_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("lumiere", "Plante et lumière", lumiereHtml, "village"); });
})();
