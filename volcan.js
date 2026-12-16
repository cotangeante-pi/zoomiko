// volcan.js : LE PETIT VOLCAN DE LA CUISINE (A-FAIRE section 42, Codeur 198).
// À l'atelier de Charlie (famille « Mesurer »), expérience vraie à faire avec un adulte : un petit pot dans un « volcan » de pâte à sel ou de carton, sur un plateau, du bicarbonate dedans et du vinaigre
// coloré par-dessus : ça mousse, et selon les quantités ça déborde plus ou moins. Préparation en 5 étapes (une question sans pénalité à chaque étape), puis on RÈGLE (1 à 3 cuillères de
// bicarbonate, un peu / moyen / beaucoup de vinaigre, la couleur du colorant), on PRÉDIT sans pénalité (un peu de mousse / ça déborde / ça déborde beaucoup), puis on regarde une animation en canvas 2D :
// la mousse monte, déborde, coule sur les flancs du volcan et s'étale sur le plateau. La réaction s'arrête quand l'un des deux ingrédients est épuisé : LE PLUS PETIT DES DEUX LIMITE LA MOUSSE.
// Dans le jeu : mousse = le plus petit des deux nombres (1, 2 ou 3) : 1 un peu de mousse, 2 ça déborde, 3 ça déborde beaucoup (une simplification honnête : les vraies quantités dépendent du pot).
// VRAI : le vinaigre et le bicarbonate réagissent ensemble et fabriquent un gaz ; ce sont ses bulles qui font la mousse ; c'est le même gaz que les bulles de certaines boissons pétillantes.
// Les vrais volcans, eux, crachent de la roche fondue très chaude venue de l'intérieur de la Terre : c'est autre chose (fiche). Sécurité : adulte, plateau, pas dans les yeux ni la bouche, on ne goûte pas, on rince, on nettoie.
// Défi doux : faire déborder une fois avec le moins d'ingrédients possible (2 cuillères et du vinaigre « moyen »). Trophée, onglet du carnet, pièces. Aucun objet 3D. « Réduire les animations » : le résultat est dessiné tout de suite.
//
// INTERFACE (globales) : volcanOuvrir() ; volcanHtml() / volcanEcouter() : onglet du carnet ; volcanComplet(partie) : trophée ; volcanEssais()
// DONNÉES : partie.volcan = { v, fab (jour), essais: { "b-v" : 1 }, vus: { 0, 1, 2 : nombre }, fiches: { gaz, vrais, secu : 1 }, defi (0/1) }.
// Anciennes parties : rien, tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_ESSAI = 2, PIECES_NIVEAU = 3, PIECES_DEFI = 10, PIECES_FICHE = 2;
const W = 330, H = 290;
const NIV = ["un peu de mousse", "ça déborde", "ça déborde beaucoup"];
const VIN = ["un peu", "moyen", "beaucoup"];
const COUL = [{ n: "rouge", c: "#e0392f" }, { n: "orange", c: "#f08a1f" }, { n: "vert", c: "#4fae3f" }, { n: "bleu", c: "#2f86d8" }];
const SECURITE = "On fait cette expérience avec un adulte, sur un plateau. La mousse ne va pas dans les yeux ni dans la bouche, et on ne goûte rien. Mets un tablier : le colorant tache.";
const SECURITE_PLUS = "Si ça éclabousse, on rince à l'eau claire.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FICHES = [
  { id: "gaz", t: "D'où vient la mousse ?", s: "Le vinaigre et le bicarbonate sont deux choses très différentes. Quand elles se touchent, elles réagissent ensemble : elles se transforment et fabriquent un gaz, un gaz invisible, comme l'air. Ce gaz fait plein de petites bulles dans le liquide : c'est cela, la mousse ! Les bulles poussent la mousse vers le haut, jusqu'au bord du pot, et elle coule. C'est le même gaz que celui des bulles de certaines boissons pétillantes, celles qui chatouillent le nez. La réaction continue tant qu'il reste un peu des deux. Dès que l'un des deux est épuisé, elle s'arrête, même s'il reste de l'autre au fond du pot : c'est pourquoi le plus petit des deux limite la mousse. Ce n'est pas de la magie : c'est de la chimie de cuisine, et tout est vrai." },
  { id: "vrais", t: "Et les vrais volcans ?", s: "Un vrai volcan, c'est une montagne qui s'ouvre sur l'intérieur de la Terre. Là-dessous, la roche est si chaude qu'elle est fondue, comme du liquide épais. Quand elle sort, on l'appelle de la lave, et elle refroidit en redevenant de la roche. C'est tout autre chose que ta mousse de cuisine : ton volcan ne fabrique que des bulles, sans aucune chaleur, et ce sont la chaleur et la roche de l'intérieur de la Terre qui font les vrais volcans. Des scientifiques les observent avec des instruments pour bien les connaître, et on les regarde toujours de loin, en photo ou en film. Il y en a sur tous les continents, et certains sont même sous la mer." },
  { id: "secu", t: "Faire mousser en sécurité", s: "On fait cette expérience avec un adulte, sur un plateau, avec un tablier. On ne goûte ni la poudre, ni le vinaigre, ni la mousse, et on ne la met pas dans les yeux ni dans la bouche. Si de la mousse éclabousse près des yeux, on rince à l'eau claire et on prévient l'adulte. On ne ferme jamais le pot : le gaz doit pouvoir sortir par le haut. À la fin, on jette la mousse dans l'évier avec de l'eau, on rince le pot et on nettoie le plateau." }
];
const FICHES_ID = FICHES.map(f => f.id);
const FAB = [
  { t: "Pose sur un plateau un petit pot propre en plastique, par exemple un pot de yaourt. Un adulte t'aide à installer le plateau sur une table.",
    q: "Pourquoi fait-on l'expérience sur un plateau ?", c: ["Pour garder la mousse sur le plateau et nettoyer facilement", "Pour que la mousse monte plus haut"], ok: 0,
    pq: "Quand ça déborde, la mousse reste sur le plateau et pas sur la table : c'est bien plus facile à nettoyer.", non: "Pas tout à fait : le plateau ne change pas la mousse, il l'attrape quand elle coule. Essaie l'autre réponse, ce n'est pas grave !" },
  { t: "Avec un adulte, entoure le pot de pâte à sel ou de carton, en forme de montagne. Laisse bien l'ouverture du pot libre, tout en haut : c'est le cratère.",
    q: "Qu'est-ce qui doit rester libre au sommet ?", c: ["L'ouverture du pot, pour que la mousse puisse sortir", "Rien : on ferme bien le haut"], ok: 0,
    pq: "La mousse et le gaz sortent par le haut. On ne ferme jamais le pot.", non: "Surtout pas fermer : le gaz ne pourrait pas sortir. Essaie l'autre réponse." },
  { t: "Mets du bicarbonate de soude (une poudre blanche qu'on trouve dans les cuisines) dans le pot : une, deux ou trois cuillères à café. C'est toi qui choisiras tout à l'heure.",
    q: "Peut-on goûter la poudre ou la mousse pendant l'expérience ?", c: ["Non, on ne goûte rien pendant une expérience", "Oui, un tout petit peu"], ok: 0,
    pq: "Pendant une expérience, on ne goûte rien, jamais : on regarde seulement.", non: "Non : on ne goûte rien pendant une expérience, même si c'est de la cuisine. Essaie l'autre réponse." },
  { t: "Dans un verre, mets du vinaigre blanc (un peu, moyen ou beaucoup) et quelques gouttes de colorant alimentaire : rouge, orange, vert ou bleu. Le colorant peut tacher : tablier !",
    q: "Quand verse-t-on le vinaigre coloré dans le pot ?", c: ["En dernier, quand tout le monde est prêt, avec l'adulte", "Tout au début, avant le bicarbonate"], ok: 0,
    pq: "Dès que le vinaigre touche le bicarbonate, ça mousse tout de suite : on le verse en dernier, doucement.", non: "Pas au début : ça mousserait avant que tu sois prêt. Essaie l'autre réponse." },
  { t: "Place-toi un peu en arrière, les mains propres. On ne touche pas ses yeux. Après l'expérience, on rince le pot et on nettoie le plateau avec l'adulte.",
    q: "De la mousse t'a éclaboussé près des yeux : que fais-tu ?", c: ["Je rince à l'eau claire et je préviens l'adulte", "Je me frotte les yeux avec mes mains"], ok: 0,
    pq: "On rince à l'eau claire et on prévient l'adulte, qui regarde si tout va bien.", non: "Se frotter les yeux, ce n'est pas une bonne idée. On rince à l'eau claire. Essaie l'autre réponse." }
];

// ---------- petits outils ----------
function vo_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function vo_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function vo_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function vo_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function vo_ou() { return window.atelierOutils || null; }
function vo_jour() { const a = vo_amb(); return a && vo_num(a.jour) ? Math.floor(a.jour) : 0; }
function vo_reduit() {
  try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
function vo_donner(n) { const p = vo_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; vo_sauf(() => majEquipe()); vo_sauf(() => sonEffet("piece")); } }
function vo_trophee() {
  let tro = ""; const p = vo_partie();
  vo_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function vo_donnees() {
  const p = vo_partie(); if (!p) return null;
  let d = p.volcan;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.volcan = {};
  d.v = 1;
  if (!(vo_num(d.fab) && d.fab >= 0)) delete d.fab; else d.fab = Math.floor(d.fab);
  const E = d.essais && typeof d.essais === "object" && !Array.isArray(d.essais) ? d.essais : {}, en = {};
  for (let b = 1; b <= 3; b++) for (let v = 1; v <= 3; v++) if (E[b + "-" + v]) en[b + "-" + v] = 1;
  d.essais = en;
  const V = d.vus && typeof d.vus === "object" && !Array.isArray(d.vus) ? d.vus : {}, vn = {};
  for (const k of ["0", "1", "2"]) vn[k] = vo_num(V[k]) ? Math.max(0, Math.min(999, Math.floor(V[k]))) : 0;
  d.vus = vn;
  const F = d.fiches && typeof d.fiches === "object" && !Array.isArray(d.fiches) ? d.fiches : {}, fn = {};
  for (const k of FICHES_ID) if (F[k]) fn[k] = 1;
  d.fiches = fn;
  d.defi = d.defi === 1 || d.defi === true ? 1 : 0;
  return d;
}
function vo_nbEssais(d) { return d ? Object.keys(d.essais).length : 0; }
function vo_nbNiveaux(d) { return d ? ["0", "1", "2"].filter(k => d.vus[k] > 0).length : 0; }
function vo_nbFiches(d) { return d ? FICHES_ID.filter(k => d.fiches[k]).length : 0; }
function volcanComplet(p) {
  try { const d = p && p.volcan; return !!d && vo_num(d.fab) && d.fab >= 0 && !!d.vus && typeof d.vus === "object" && [0, 1, 2].every(k => d.vus[k] > 0) && !!d.fiches && FICHES_ID.every(k => d.fiches[k]); } catch (e) { return false; }
}

// ---------- la règle du jeu : le plus petit des deux limite la mousse ----------
function vo_niveau(b, v) { return Math.min(b, v) - 1; }
function vo_limite(b, v) { return b < v ? "bic" : v < b ? "vin" : "egal"; }
function vo_explique(b, v) {
  const l = vo_limite(b, v);
  if (l === "bic") return "Il y avait plus de vinaigre que de bicarbonate : le bicarbonate s'est épuisé le premier, alors la réaction s'est arrêtée, et il est resté du vinaigre au fond du pot, sans rien à faire réagir. Le plus petit des deux limite la mousse.";
  if (l === "vin") return "Il y avait plus de bicarbonate que de vinaigre : le vinaigre s'est épuisé le premier, alors la réaction s'est arrêtée et un peu de poudre est restée au fond du pot. Le plus petit des deux limite la mousse.";
  return "Il y avait juste assez de chacun : les deux se sont épuisés en même temps. " + (b >= 3 ? "C'est le plus que ton volcan peut avoir : le plus petit des deux limite la mousse." : "Pour avoir plus de mousse, il faut plus des deux : le plus petit des deux limite la mousse.");
}
function vo_regl(R) { return R.b + (R.b > 1 ? " cuillères" : " cuillère") + " de bicarbonate, du vinaigre « " + VIN[R.v - 1] + " », colorant " + COUL[R.c].n; }
const DUREE = [3.4, 4.4, 5.6], AMAX = [0.72, 1.5, 2.55], FIN_APRES = 4.2;

// ---------- le dessin ----------
function vo_alea(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function vo_mix(hex, t) {   // mélange avec du blanc (t : 0 = la couleur, 1 = blanc)
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return "rgb(" + Math.round(r + (255 - r) * t) + "," + Math.round(g + (255 - g) * t) + "," + Math.round(b + (255 - b) * t) + ")";
}
const CX = 165, CY = 128, CR = 30, BASE_Y = 250;
function vo_cone(ctx) { ctx.beginPath(); ctx.moveTo(CX - CR, CY); ctx.lineTo(60, BASE_Y); ctx.ellipse(CX, BASE_Y, 105, 13, 0, Math.PI, 0, true); ctx.lineTo(CX + CR, CY); ctx.ellipse(CX, CY, CR, 8, 0, 0, Math.PI, true); ctx.closePath(); }
function vo_decor(ctx) {
  const mur = ctx.createLinearGradient(0, 0, 0, 232); mur.addColorStop(0, "#fbf4e4"); mur.addColorStop(1, "#f0e3c6"); ctx.fillStyle = mur; ctx.fillRect(0, 0, W, 232);
  ctx.strokeStyle = "rgba(160,130,80,.18)"; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 232); ctx.stroke(); }
  for (let y = 0; y <= 232; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const pl = ctx.createLinearGradient(0, 226, 0, H); pl.addColorStop(0, "#d6a76c"); pl.addColorStop(1, "#b88650"); ctx.fillStyle = pl; ctx.fillRect(0, 226, W, H - 226);
  ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 226, W, 3);
  ctx.strokeStyle = "rgba(90,55,20,.2)"; ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const y = 236 + i * 10 + vo_alea(i) * 4; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(90, y + 3, 210, y - 3, W, y + 2); ctx.stroke(); }
  // le plateau
  ctx.fillStyle = "rgba(60,40,20,.22)"; ctx.beginPath(); ctx.ellipse(CX + 4, 262, 142, 21, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = "#c9d2d9"; ctx.beginPath(); ctx.ellipse(CX, 256, 140, 21, 0, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = "#8d99a3"; ctx.lineWidth = 3; ctx.stroke();
  const pi = ctx.createLinearGradient(0, 240, 0, 270); pi.addColorStop(0, "#f2f5f7"); pi.addColorStop(1, "#dde4e9"); ctx.fillStyle = pi; ctx.beginPath(); ctx.ellipse(CX, 256, 127, 15, 0, 0, 6.2832); ctx.fill();
}
function vo_pot(ctx) {   // un petit pot de yaourt en plastique
  ctx.fillStyle = "rgba(60,40,20,.18)"; ctx.beginPath(); ctx.ellipse(CX + 3, 252, 34, 7, 0, 0, 6.2832); ctx.fill();
  ctx.beginPath(); ctx.moveTo(CX - 30, 196); ctx.lineTo(CX - 22, 250); ctx.ellipse(CX, 250, 22, 6, 0, Math.PI, 0, true); ctx.lineTo(CX + 30, 196); ctx.closePath();
  const g = ctx.createLinearGradient(CX - 30, 0, CX + 30, 0); g.addColorStop(0, "#e9eef2"); g.addColorStop(.35, "#ffffff"); g.addColorStop(1, "#cfd8de"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#8d99a3"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#5b8ed6"; ctx.fillRect(CX - 27, 208, 54, 14);
  ctx.fillStyle = "#4a3322"; ctx.beginPath(); ctx.ellipse(CX, 196, 30, 7, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "#8d99a3"; ctx.stroke();
}
function vo_volcan(ctx, peint, poudre) {
  ctx.save(); vo_cone(ctx);
  const g = ctx.createLinearGradient(CX - 105, 0, CX + 105, 0);
  if (peint) { g.addColorStop(0, "#6e4f37"); g.addColorStop(.3, "#9a7452"); g.addColorStop(.6, "#8a6847"); g.addColorStop(1, "#5e4330"); } else { g.addColorStop(0, "#d9c9a8"); g.addColorStop(.4, "#f0e4c6"); g.addColorStop(1, "#cdbb97"); }
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  for (let i = 0; i < 70; i++) { const y = 136 + vo_alea(i + 5) * 120, hw = CR + (60 - CR) * 0 + (y - CY) * 0.615, x = CX + (vo_alea(i + 80) - 0.5) * 2 * hw;
    ctx.fillStyle = peint ? (i % 2 ? "rgba(255,230,190,.2)" : "rgba(30,15,5,.22)") : (i % 2 ? "rgba(255,255,255,.35)" : "rgba(120,100,60,.18)"); ctx.beginPath(); ctx.ellipse(x, y, 2 + vo_alea(i + 160) * 3.5, 1.6 + vo_alea(i + 200) * 2, 0, 0, 6.2832); ctx.fill(); }
  if (peint) { ctx.strokeStyle = "rgba(40,20,5,.28)"; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(CX - 40 + k * 28, CY + 14); ctx.quadraticCurveTo(CX - 55 + k * 38, 190, CX - 80 + k * 52, BASE_Y); ctx.stroke(); } }
  ctx.restore();
  vo_cone(ctx); ctx.strokeStyle = peint ? "#4a3322" : "#a89368"; ctx.lineWidth = 2.5; ctx.stroke();
  // le cratère
  ctx.fillStyle = "#3a2616"; ctx.beginPath(); ctx.ellipse(CX, CY, CR, 8, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = peint ? "#b89268" : "#c8b88f"; ctx.lineWidth = 3; ctx.stroke();
  if (poudre) { ctx.fillStyle = "#fbfbf6"; ctx.beginPath(); ctx.ellipse(CX, CY + 1, CR - 7, 5.2, 0, 0, 6.2832); ctx.fill(); for (let i = 0; i < 14; i++) { ctx.fillStyle = "rgba(190,190,180,.5)"; ctx.fillRect(CX - 20 + vo_alea(i + 11) * 40, CY - 2 + vo_alea(i + 31) * 5, 2, 1.4); } }
}
function vo_verre(ctx, col) {   // le verre de vinaigre coloré, posé sur le plateau à droite
  const x0 = 268, x1 = 300, y0 = 190, y1 = 246;
  ctx.fillStyle = "rgba(60,40,20,.2)"; ctx.beginPath(); ctx.ellipse(x0 + 18, y1 + 3, 22, 5, 0, 0, 6.2832); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 3, y1); ctx.lineTo(x1 - 3, y1); ctx.lineTo(x1, y0); ctx.closePath(); ctx.fillStyle = "rgba(235,246,252,.55)"; ctx.fill();
  ctx.fillStyle = col; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(x0 + 1, y0 + 16); ctx.lineTo(x0 + 3, y1 - 1); ctx.lineTo(x1 - 3, y1 - 1); ctx.lineTo(x1 - 1, y0 + 16); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x0 + 5, y0 + 20, 4, 30);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 3, y1); ctx.lineTo(x1 - 3, y1); ctx.lineTo(x1, y0); ctx.strokeStyle = "rgba(70,120,150,.9)"; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = "rgba(70,120,150,.9)"; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y0, 16, 3, 0, 0, 6.2832); ctx.stroke();
}
const FLUX = [[], [[-58, 0], [46, 0.25]], [[-90, 0.0], [-50, 0.15], [-8, 0.3], [40, 0.1], [88, 0.22]]];
function vo_mousse(ctx, niv, col, T) {
  const dur = DUREE[niv], p = Math.min(1, T / dur), q = 1 - (1 - p) * (1 - p), calme = Math.max(0, Math.min(1, (T - dur) / 3));
  const A = AMAX[niv] * q * (1 - 0.12 * calme), hm = 6 + 38 * Math.min(A, 1.2), over = Math.max(0, A - 0.9);
  if (A < 0.015) return;
  const clair = vo_mix(col, .42), vif = vo_mix(col, .05);
  // les coulées sur les flancs
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  FLUX[niv].forEach(([ex, dl], j) => {
    const s = Math.max(0, Math.min(1, (over - dl * 0.2) * 1.2)); if (s <= 0.01) return;
    const sx = CX + ex * 0.28, wid = 15 + (j % 3) * 3, N = 30;
    const pt = u => [sx + (ex - ex * 0.28) * u + Math.sin(u * 7 + j * 1.7) * 3.2, 134 + (BASE_Y + 2 - 134) * u];
    ctx.strokeStyle = vif; ctx.lineWidth = wid; ctx.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = pt(s * i / N); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = clair; ctx.globalAlpha = .75; ctx.lineWidth = wid * 0.45; ctx.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = pt(s * i / N); i ? ctx.lineTo(x - wid * 0.12, y) : ctx.moveTo(x - wid * 0.12, y); } ctx.stroke(); ctx.globalAlpha = 1;
    const [hx, hy] = pt(s); ctx.fillStyle = vif; ctx.beginPath(); ctx.arc(hx, hy, wid * 0.62, 0, 6.2832); ctx.fill();
    for (let i = 1; i < 6; i++) { const u = s * i / 6, [x, y] = pt(u), r = wid * (0.3 + vo_alea(i + j * 9) * 0.2), off = (vo_alea(i * 3 + j) - 0.5) * wid * 0.8;
      ctx.fillStyle = clair; ctx.beginPath(); ctx.arc(x + off, y, r, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 0.9; ctx.stroke(); }
  });
  // la flaque sur le plateau
  const ps = Math.max(0, Math.min(1, (over * 1.2 - 1) / 0.9));
  if (ps > 0.01) {
    ctx.fillStyle = vif; ctx.globalAlpha = .88; ctx.beginPath(); ctx.ellipse(CX, 259, 26 + ps * 98, 3 + ps * 7, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(CX, 258, 22 + ps * 90, 2 + ps * 5, 0, Math.PI * 1.05, Math.PI * 1.9); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = vo_alea(i + 400) * 6.2832, rr = vo_alea(i + 430); ctx.fillStyle = clair; ctx.beginPath(); ctx.arc(CX + Math.cos(a) * rr * (22 + ps * 88), 259 + Math.sin(a) * rr * (3 + ps * 6), 2 + vo_alea(i + 470) * 2.4, 0, 6.2832); ctx.fill(); }
  }
  // le tas de mousse au sommet
  ctx.fillStyle = vo_mix(col, .25); ctx.beginPath(); ctx.ellipse(CX, CY - hm * 0.32, CR * 1.18, hm * 0.5 + 6, 0, 0, 6.2832); ctx.fill();
  const act = p < 1 ? 1 : 0.3, ech = Math.min(1, A * 3);
  for (let i = 0; i < 120; i++) {
    const u = vo_alea(i * 3 + 1), w = vo_alea(i * 3 + 2), r = (4.6 + vo_alea(i * 3 + 3) * 6.2) * (0.85 + 0.35 * (1 - u)) * ech;
    const xr = CR * (1.2 - 0.62 * u), x = CX + (w - 0.5) * 2 * xr + Math.sin(T * 2.4 + i) * 0.8 * act, y = CY + 3 - u * hm + Math.sin(T * 5 + i * 1.3) * 1.3 * act;
    ctx.fillStyle = vo_mix(col, 0.28 + 0.5 * vo_alea(i * 7 + 4)); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r * 0.62, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  }
  // les petites bulles qui pétillent au-dessus
  if (p < 1) for (let i = 0; i < 16; i++) {
    const tt = (((T * 0.9 + vo_alea(i + 20)) % 1) + 1) % 1, x = CX + (vo_alea(i + 50) - 0.5) * CR * 1.5 + (tt - 0.5) * (vo_alea(i + 80) - 0.5) * 46, y = CY - hm - tt * 36;
    ctx.globalAlpha = (1 - tt) * 0.9; ctx.fillStyle = clair; ctx.beginPath(); ctx.arc(x, y, 1.3 + vo_alea(i + 30) * 2, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
  }
}
function vo_scene(cv, S) {   // S : { stage (0 à 4 : préparation), mousse (0, 1, 2 : niveau) , col, t }
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W, stage = S.stage === undefined ? 4 : S.stage, col = COUL[S.col || 0].c;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  vo_decor(ctx);
  if (stage === 0) vo_pot(ctx);
  else vo_volcan(ctx, stage >= 2, stage >= 2 && S.mousse === undefined);
  if ((stage === 3 || stage === 4) && S.mousse === undefined) vo_verre(ctx, col);
  if (S.mousse !== undefined) vo_mousse(ctx, S.mousse, col, S.t || 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function vo_css() {
  if (document.getElementById("vo_css")) return;
  const s = document.createElement("style"); s.id = "vo_css";
  s.textContent = ".vo_cv{display:block;width:auto;height:auto;max-width:min(100%,340px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:#fbf4e4}" +
    ".vo_g{border-collapse:collapse;margin:6px 0;font-size:.92em}.vo_g th,.vo_g td{border:1px solid #c8a878;padding:3px 7px;text-align:center}" +
    ".vo_hist{list-style:none;margin:6px 0;padding:0}.vo_hist li{padding:3px 0}.vo_bar{display:inline-block;letter-spacing:2px}";
  document.head.appendChild(s);
}
function vo_cvHtml(alt) { return "<canvas id='vo_cv' class='vo_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(alt) + "'></canvas>"; }

// ---------- animation (arrêtée quand la fenêtre change ; immédiate si on réduit les animations) ----------
let BOUCLE = null, SAUTER = false;
function vo_animer(niv, col, fin) {
  const jeton = BOUCLE = {}; SAUTER = false;
  const cv = () => document.getElementById("vo_cv");
  if (!cv()) return;
  const fini = DUREE[niv] + FIN_APRES;
  if (vo_reduit()) { vo_scene(cv(), { stage: 5, mousse: niv, col, t: fini }); fin(); return; }
  vo_scene(cv(), { stage: 5, mousse: niv, col, t: 0 });
  const t0 = performance.now(); let dit = false;
  (function pas(now) {
    if (BOUCLE !== jeton) return;
    const el = cv(); if (!el) return;
    const T = SAUTER ? fini : ((now || performance.now()) - t0) / 1000;
    vo_scene(el, { stage: 5, mousse: niv, col, t: T });
    if (!dit && T >= DUREE[niv] + 0.8) { dit = true; fin(); }
    if (T >= fini) { if (!dit) fin(); return; }
    requestAnimationFrame(pas);
  })(t0);
}

// ---------- la fenêtre ----------
let R = { b: 2, v: 2, c: 0 };
function vo_accueil(message) {
  const o = vo_ou(), d = vo_donnees(); if (!o || !d) return;
  vo_css(); BOUCLE = null;
  const fait = vo_num(d.fab);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Avec un adulte, on peut faire mousser un tout petit volcan dans la cuisine ! Mais attention, ce n'est pas un vrai volcan : c'est une expérience avec du vinaigre et du bicarbonate. Prépare-le, choisis les quantités, devine ce qui va se passer, puis regarde ! »</p>";
  h += "<p class='ate_p'>🌋 Volcan : <b>" + (fait ? "préparé" : "à préparer") + "</b> · réglages essayés : <b>" + vo_nbEssais(d) + "</b> sur 9 · résultats vus : <b>" + vo_nbNiveaux(d) + "</b> sur 3 · fiches lues : <b>" + vo_nbFiches(d) + "</b> sur " + FICHES.length + (volcanComplet(vo_partie()) ? " · 🏆 Trophée « Petit volcan »" : "") + "</p>";
  h += "<p class='ate_p'>Défi doux : faire déborder le volcan avec le moins d'ingrédients possible " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(un indice : deux de chaque, c'est tout juste assez).") + "</p>";
  const b = [], tF = {}; let n = 0;
  const ajoute = (t, cl, f) => { b.push({ t, cl, f, dans: true }); tF[String(++n)] = f; };
  if (!fait) ajoute("Préparer le petit volcan", "ate_v", () => vo_fab(0, "", false));
  else { ajoute("Faire mousser le volcan", "ate_v", () => vo_bic("")); ajoute("Refaire la préparation", "ate_g", () => vo_fab(0, "", false)); }
  ajoute("Les fiches de Charlie", "", () => vo_fiche(0));
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Le petit volcan de la cuisine", h, b, (message || "") + " Le petit volcan de la cuisine. " + SECURITE + " Volcan " + (fait ? "préparé" : "à préparer") + ". Réglages essayés : " + vo_nbEssais(d) + " sur 9.", tF);
}
function vo_fab(i, retour, ok) {
  const o = vo_ou(), d = vo_donnees(); if (!o || !d) return;
  vo_css(); BOUCLE = null; i = Math.max(0, Math.min(FAB.length - 1, i | 0));
  const F = FAB[i], dernier = i === FAB.length - 1;
  let h = "<p class='ate_p'><b>🌋 Préparer le volcan : étape " + (i + 1) + " sur " + FAB.length + "</b></p>";
  h += vo_cvHtml("Le petit volcan, étape " + (i + 1) + " : " + F.t);
  h += "<div class='ate_pt' aria-hidden='true'>" + FAB.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(F.t) + "</p>";
  if (!ok) h += "<p class='ate_p'><b>" + esc(F.q) + "</b></p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const suite = () => (dernier ? vo_fabFin() : vo_fab(i + 1, "", false));
    b.push({ t: dernier ? "Le volcan est prêt !" : "Étape suivante", cl: "ate_v", dans: true, f: suite }); tF["1"] = suite;
  } else {
    F.c.forEach((t, n) => { const f = () => (n === F.ok ? vo_fab(i, "Oui ! " + F.pq, true) : vo_fab(i, F.non, false)); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => vo_fab(i - 1, "", true) });
  b.push({ t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() });
  o.fenetre("Préparer le volcan : " + (i + 1) + " sur " + FAB.length, h, b, "Étape " + (i + 1) + ". " + F.t + " " + (ok ? "" : F.q + " " + F.c.map((t, n) => (n + 1) + ". " + t).join(". ")) + " " + (retour || ""), tF);
  setTimeout(() => vo_scene(document.getElementById("vo_cv"), { stage: ok ? i : Math.max(0, i - 1), col: 0 }), 20);
}
function vo_fabFin() {
  const o = vo_ou(), d = vo_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!vo_num(d.fab)) {
    d.fab = vo_jour(); vo_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    vo_sauf(() => ajouterAuJournal("J'ai préparé un petit volcan de cuisine à l'atelier avec Charlie : un pot dans une montagne de pâte à sel, sur un plateau, avec un adulte."));
    vo_sauf(() => sauver()); tro = vo_trophee();
  }
  vo_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>🌋 Ton petit volcan est prêt !</b></p>" + vo_cvHtml("Le petit volcan prêt : un pot de bicarbonate dans une montagne de pâte à sel, sur un plateau, avec un verre de vinaigre coloré");
  h += "<p class='ate_p ate_ok' role='status'>" + (rec ? "Bravo, ton volcan est prêt ! Tu gagnes" + esc(rec) + "." : "Ton volcan était déjà prêt : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, choisis tes quantités : combien de bicarbonate, combien de vinaigre ? Devine ce qui va se passer, puis regarde !</p>";
  const f1 = () => vo_bic("");
  o.fenetre("Le volcan est prêt !", h, [{ t: "Choisir les quantités", cl: "ate_v", dans: true, f: f1 }, { t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() }], "Bravo, ton volcan est prêt. " + rec + tro, { "1": f1 });
  setTimeout(() => vo_scene(document.getElementById("vo_cv"), { stage: 3, col: 0 }), 20);
}
// réglages : 1. le bicarbonate, 2. le vinaigre, 3. la couleur, 4. la prédiction
function vo_etape(titre, intro, choix, suivant, precedent, stage) {
  const o = vo_ou(); if (!o) return;
  vo_css(); BOUCLE = null;
  let h = "<p class='ate_p'><b>🌋 " + esc(titre) + "</b></p>" + vo_cvHtml("Le petit volcan prêt, sur son plateau : " + titre);
  h += "<p class='ate_p'>" + esc(intro) + "</p>";
  const b = [], tF = {};
  choix.forEach((t, n) => { const f = () => suivant(n); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  if (precedent) b.push({ t: "Étape précédente", cl: "ate_g", f: precedent });
  b.push({ t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() });
  o.fenetre(titre, h, b, titre + ". " + intro + " " + choix.map((t, n) => (n + 1) + ". " + t).join(". "), tF);
  setTimeout(() => vo_scene(document.getElementById("vo_cv"), { stage, col: R.c }), 20);
}
function vo_bic(retour) {
  const d = vo_donnees(); if (!d) return; if (!vo_num(d.fab)) return vo_fab(0, "", false);
  vo_etape("Réglage 1 sur 4 : le bicarbonate", (retour ? retour + " " : "") + "Combien de cuillères à café de bicarbonate de soude (la poudre blanche) mets-tu dans le pot ?", ["1 cuillère", "2 cuillères", "3 cuillères"], n => { R.b = n + 1; vo_vin(); }, null, 2);
}
function vo_vin() {
  vo_etape("Réglage 2 sur 4 : le vinaigre", "Tu as choisi " + R.b + (R.b > 1 ? " cuillères" : " cuillère") + " de bicarbonate. Quelle quantité de vinaigre blanc prépares-tu dans le verre ?", ["Un peu (un fond de verre)", "Moyen (la moitié du verre)", "Beaucoup (le verre bien rempli)"], n => { R.v = n + 1; vo_col(); }, () => vo_bic(""), 2);
}
function vo_col() {
  vo_etape("Réglage 3 sur 4 : le colorant", "Quelques gouttes de colorant alimentaire dans le vinaigre : ça ne change pas la mousse, c'est juste pour le plaisir des yeux. Quelle couleur choisis-tu ?", COUL.map(c => c.n.charAt(0).toUpperCase() + c.n.slice(1)), n => { R.c = n; vo_prevoir(); }, () => vo_vin(), 3);
}
function vo_prevoir() {
  const o = vo_ou(); if (!o) return;
  vo_css(); BOUCLE = null;
  let h = "<p class='ate_p'><b>🌋 Réglage 4 sur 4 : qu'est-ce qui va se passer ?</b></p>" + vo_cvHtml("Le petit volcan prêt, avec un verre de vinaigre " + COUL[R.c].n);
  h += "<p class='ate_p'>Ton réglage : " + esc(vo_regl(R)) + ".</p>";
  h += "<p class='ate_p'>Quand tu verseras le vinaigre dans le pot, <b>qu'est-ce qui va se passer à ton avis ?</b> (Tu peux te tromper, ça ne coûte rien !)</p>";
  const b = [], tF = {};
  NIV.forEach((t, n) => { const f = () => vo_reaction(n); b.push({ t: (n + 1) + ". " + t.charAt(0).toUpperCase() + t.slice(1), cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  b.push({ t: "Étape précédente", cl: "ate_g", f: () => vo_col() });
  b.push({ t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() });
  o.fenetre("Réglage 4 sur 4 : ta prédiction", h, b, "Ton réglage : " + vo_regl(R) + ". Qu'est-ce qui va se passer ? " + NIV.map((t, n) => (n + 1) + ". " + t).join(". "), tF);
  setTimeout(() => vo_scene(document.getElementById("vo_cv"), { stage: 3, col: R.c }), 20);
}
function vo_reaction(pred) {
  const o = vo_ou(), d = vo_donnees(); if (!o || !d) return;
  vo_css();
  const reg = { b: R.b, v: R.v, c: R.c }, niv = vo_niveau(reg.b, reg.v);
  let h = "<p class='ate_p'><b>🌋 Le vinaigre est versé… regarde !</b></p>" + vo_cvHtml("Le petit volcan mousse : la mousse " + COUL[reg.c].n + " monte, déborde et coule, ou pas, selon les quantités");
  h += "<div id='vo_res' aria-live='polite'><p class='ate_p'>Ton réglage : " + esc(vo_regl(reg)) + ". Regarde bien la mousse…</p></div>";
  const b = [], tF = {};
  const sauter = () => { SAUTER = true; };
  if (!vo_reduit()) { b.push({ t: "Voir le résultat tout de suite", cl: "ate_g", dans: true, f: sauter }); tF["1"] = sauter; }
  const fe = () => vo_bic("");
  b.push({ t: "Un autre essai", cl: "", f: fe, dans: true }); tF[vo_reduit() ? "1" : "2"] = fe;
  b.push({ t: "Les fiches", cl: "", f: () => vo_fiche(0) });
  b.push({ t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() });
  o.fenetre("Le volcan mousse", h, b, "Le vinaigre est versé. Ton réglage : " + vo_regl(reg) + ". Regarde la mousse.", tF);
  setTimeout(() => vo_animer(niv, reg.c, () => vo_resultat(pred, reg)), 20);
}
function vo_resultat(pred, reg) {
  const d = vo_donnees(), el = document.getElementById("vo_res"); if (!d) return;
  const niv = vo_niveau(reg.b, reg.v), cle = reg.b + "-" + reg.v, juste = pred === niv;
  let gain = 0, defi = false; const nouveau = !d.essais[cle], nouvNiv = d.vus[String(niv)] === 0;
  if (nouveau) { d.essais[cle] = 1; gain += PIECES_ESSAI; }
  d.vus[String(niv)] = Math.min(999, d.vus[String(niv)] + 1);
  if (nouvNiv) gain += PIECES_NIVEAU;
  if (!d.defi && niv >= 1 && reg.b + reg.v <= 4) { d.defi = 1; gain += PIECES_DEFI; defi = true; }
  if (gain) vo_donner(gain);
  if (nouveau) vo_sauf(() => ajouterAuJournal("J'ai fait mousser le petit volcan de cuisine (" + reg.b + " cuillère" + (reg.b > 1 ? "s" : "") + " de bicarbonate, vinaigre « " + VIN[reg.v - 1] + " ») : " + NIV[niv] + "."));
  vo_sauf(() => sauver());
  const tro = gain ? vo_trophee() : "";
  vo_sauf(() => sonEffet("soin"));
  const pieces = gain ? " Tu gagnes " + gain + " pièces" + (nouveau ? " (un nouveau réglage : +" + PIECES_ESSAI + ")" : "") + (nouvNiv ? " (un résultat que tu n'avais pas vu : +" + PIECES_NIVEAU + ")" : "") + (defi ? " ; défi réussi : déborder avec le moins d'ingrédients : +" + PIECES_DEFI : "") + "." : "";
  const barre = n => "<span class='vo_bar' aria-hidden='true'>" + "■".repeat(n) + "□".repeat(3 - n) + "</span>";
  if (el) el.innerHTML = "<p class='ate_p'><b>" + esc(juste ? "Bien deviné !" : "Pas tout à fait, mais bien essayé !") + "</b> " + esc("Avec " + vo_regl(reg) + " : " + NIV[niv] + ".") + "</p>" +
    "<p class='ate_p'>Bicarbonate " + barre(reg.b) + " · Vinaigre " + barre(reg.v) + "</p>" +
    "<p class='ate_p'>" + esc(vo_explique(reg.b, reg.v)) + "</p>" +
    "<p class='ate_p'><b>Pourquoi ça mousse ?</b> Le vinaigre et le bicarbonate réagissent ensemble et fabriquent un gaz. Les bulles de ce gaz font la mousse, qui monte et coule. C'est le même gaz que dans les bulles de certaines boissons pétillantes.</p>" +
    (pieces || tro ? "<p class='ate_p ate_ok' role='status'>" + esc(pieces + tro) + "</p>" : "") +
    "<p class='ate_p'>Pense à rincer le pot et à nettoyer le plateau avec l'adulte.</p>";
  vo_sauf(() => { const cv = document.getElementById("vo_cv"); if (cv) cv.setAttribute("aria-label", "Le petit volcan après la réaction : " + NIV[niv] + ", mousse " + COUL[reg.c].n); });
  vo_sauf(() => { for (const bt of document.querySelectorAll("#ate_boite button")) if (/^Voir le résultat/.test(bt.textContent)) bt.style.display = "none"; });
  return { niv, juste, gain };
}
function vo_fiche(i) {
  const o = vo_ou(), d = vo_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(FICHES.length - 1, i | 0));
  const F = FICHES[i]; let rec = "";
  if (!d.fiches[F.id]) { d.fiches[F.id] = 1; vo_donner(PIECES_FICHE); vo_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + vo_trophee(); }
  vo_css(); BOUCLE = null;
  const h = "<p class='ate_p'><b>🌋 " + esc(F.t) + "</b> (fiche " + (i + 1) + " sur " + FICHES.length + ")</p><p class='ate_p'>" + esc(F.s) + "</p>" + (F.id === "secu" ? "" : "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>") + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const dernier = i === FICHES.length - 1, b = [], tF = {};
  const f1 = dernier ? () => vo_accueil() : () => vo_fiche(i + 1);
  b.push({ t: dernier ? "Le petit volcan" : "Fiche suivante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  if (i > 0) b.push({ t: "Fiche précédente", cl: "ate_g", f: () => vo_fiche(i - 1) });
  if (!dernier) b.push({ t: "Le petit volcan", cl: "ate_g", f: () => vo_accueil() });
  o.fenetre(F.t, h, b, F.t + ". " + F.s + " " + rec, tF);
}
function volcanOuvrir() { vo_accueil(); }

// ---------- l'onglet « Petit volcan » du carnet ----------
function volcanHtml() {
  const d = vo_donnees(); vo_css();
  let h = "<div id='vo_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌋 Le petit volcan de la cuisine</h3><button type='button' class='k_btn' onclick='volcanEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le petit volcan apparaît quand une partie est lancée.</p></div>";
  h += "<p>À l'atelier de Charlie, on prépare un petit volcan avec un adulte et on le fait mousser avec du vinaigre et du bicarbonate. Volcan : <b>" + (vo_num(d.fab) ? "préparé" : "à préparer à l'atelier") + "</b> · réglages essayés : <b>" + vo_nbEssais(d) + "</b> sur 9" + (d.defi ? " · défi réussi" : "") + (volcanComplet(vo_partie()) ? " · 🏆 Trophée « Petit volcan »" : "") + "</p>";
  h += "<table class='vo_g'><caption style='text-align:left'>Ce que j'ai essayé (lignes : cuillères de bicarbonate, colonnes : vinaigre)</caption><tr><th></th>" + VIN.map(v => "<th>" + esc(v) + "</th>").join("") + "</tr>";
  for (let b = 1; b <= 3; b++) { h += "<tr><th>" + b + "</th>"; for (let v = 1; v <= 3; v++) h += "<td>" + (d.essais[b + "-" + v] ? esc(NIV[vo_niveau(b, v)]) : "–") + "</td>"; h += "</tr>"; }
  h += "</table>";
  h += "<p><b>Ce qui se passe :</b> le vinaigre et le bicarbonate réagissent ensemble et fabriquent un gaz ; ses bulles font la mousse. Quand l'un des deux est épuisé, la réaction s'arrête : le plus petit des deux limite la mousse.</p>";
  for (const F of FICHES) h += d.fiches[F.id] ? "<p><b>" + esc(F.t) + (/[?!]$/.test(F.t) ? "" : ".") + "</b> " + esc(F.s) + "</p>" : "<p><i>Une fiche reste à lire à l'atelier de Charlie : « " + esc(F.t) + " ».</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(SECURITE + " " + SECURITE_PLUS) + "</p></div>";
}
function volcanEcouter() { vo_sauf(() => { const el = document.getElementById("vo_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "volcan" }); }); }

function volcanEssais() {
  return { donnees: vo_donnees, accueil: vo_accueil, fab: vo_fab, fabFin: vo_fabFin, bic: vo_bic, prevoir: vo_prevoir, reaction: vo_reaction, resultat: vo_resultat, fiche: vo_fiche, niveau: vo_niveau, scene: vo_scene,
    regler: r => { R = { b: r.b, v: r.v, c: r.c || 0 }; }, html: volcanHtml, FAB, FICHES, NIV, DUREE };
}
window.volcanOuvrir = volcanOuvrir; window.volcanHtml = volcanHtml; window.volcanEcouter = volcanEcouter; window.volcanComplet = volcanComplet; window.volcanEssais = volcanEssais;
vo_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("volcan", "Petit volcan", volcanHtml, "village"); });
})();
