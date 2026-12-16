// statique.js : L'ÉLECTRICITÉ STATIQUE (A-FAIRE section 47, Codeur 217).
// Dans la fenêtre de l'atelier de Charlie (famille « Lumière, aimants et électricité ») : on frotte un ballon sur de la laine ou dans les cheveux, on devine (sans pénalité) ce que le ballon attire
//   (petits bouts de papier, plume, cheveux, filet d'eau, canette vide, ballon contre un mur) ou n'attire pas (caillou, livre), puis on le voit en canvas 2D (tout de suite si « réduire les animations »).
//   Trois essais : « Essayer le ballon », « Deux ballons » (se repoussent, ou s'approchent si un seul est frotté), « Air sec ou humide ». Défi doux : trier 5 objets. 4 fiches.
// FAITS VRAIS ET PRUDENTS : frotter fait passer de minuscules grains d'électricité d'un objet à l'autre (on dessine des petits « − » et « + », sans dire plus). Le ballon chargé attire les objets LÉGERS
//   (papier, plume, cheveux, filet d'eau qui se courbe, canette vide qui roule) mais pas les lourds (caillou, livre : la force est trop petite). Deux ballons frottés de la même façon se repoussent.
//   Le ballon reste collé un moment au mur. Ça marche SOUVENT moins bien quand l'air est humide. La petite étincelle d'une poignée de porte, c'est la même chose en tout petit ; l'éclair en énorme (à l'abri).
//   Jamais jouer avec les prises ni les fils électriques. Rien de 3D, rien ne s'entend.
// INTERFACE (globales) : statiqueOuvrir() ; statiqueHtml() / statiqueEcouter() : onglet du carnet ; statiqueComplet(partie) : trophée ; statiqueEssais()
// DONNÉES : partie.statique = { v, frotte, deux, air, defi: jour, objs: { id : 1 }, vues: { frotte, attire, etincelle, eclair : 1 }, bons, essais, tour }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FROTTE = 3, PIECES_OBJ = 1, PIECES_DEUX = 3, PIECES_AIR = 3, PIECES_DEFI = 10, PIECES_FICHE = 2, OBJ_TROPHEE = 6;
const SECURITE = "On joue seulement avec un ballon, de la laine, du papier. Jamais avec les prises ni les fils électriques : c'est dangereux. Pendant un orage, on reste à l'abri dans une maison.";
const W = 330, H = 176, FOND = "#eef3f6", COUL = "#2a62c0";
const IDS_FICHES = ["frotte", "attire", "etincelle", "eclair"];
const SURFACES = [{ id: "laine", nom: "un pull en laine", court: "la laine", de: "de la laine", en: "en a", ph: "sur un pull en laine" }, { id: "cheveux", nom: "des cheveux", court: "les cheveux", de: "des cheveux", en: "en ont", ph: "dans des cheveux" }];
// att : le ballon frotté l'attire-t-il ? mv : pour les objets qui bougent
const OBJETS = [
  { id: "papier", nom: "Petits bouts de papier", att: true, e: "Les petits bouts de papier sont très légers : ils sautent vers le ballon." },
  { id: "plume", nom: "Une plume", att: true, e: "Une plume est très légère : elle se soulève vers le ballon." },
  { id: "cheveux", nom: "Des cheveux fins", att: true, e: "Des cheveux fins sont très légers : ils se dressent vers le ballon." },
  { id: "eau", nom: "Un mince filet d'eau", att: true, e: "Le filet d'eau du robinet se courbe vers le ballon, sans le toucher (garde le ballon sec : il ne faut pas le mouiller)." },
  { id: "canette", nom: "Une canette vide", att: true, e: "Une canette vide est légère et peut rouler : elle roule lentement vers le ballon." },
  { id: "mur", nom: "Le mur de la chambre", att: true, e: "Le ballon frotté peut rester collé au mur un moment : c'est lui qui est attiré par le mur, puis les grains d'électricité finissent par repartir et il tombe." },
  { id: "caillou", nom: "Un gros caillou", att: false, e: "Un gros caillou est trop lourd : la force du ballon est bien trop petite pour le faire bouger." },
  { id: "livre", nom: "Un gros livre", att: false, e: "Un gros livre est trop lourd : la force du ballon est bien trop petite pour le faire bouger." }
];
const DEFIS = [[0, 6, 3, 7, 4], [1, 7, 5, 6, 2], [4, 6, 0, 7, 3], [2, 5, 7, 1, 6]];
const PAIRES = [
  { id: "deux", nom: "Deux ballons frottés", v: "ecartent", e: "Les deux ballons ont reçu le même genre de grains d'électricité : ils se repoussent et s'écartent l'un de l'autre." },
  { id: "un", nom: "Un ballon frotté, un ballon pas frotté", v: "approchent", e: "Le ballon frotté attire l'autre ballon, même pas frotté : ils se rapprochent un peu." },
  { id: "aucun", nom: "Deux ballons pas frottés", v: "rien", e: "Aucun ballon n'a été frotté : rien ne les pousse ni ne les tire, ils pendent tout droit." }
];
const FICHES = {
  frotte: { nom: "Frotter fait passer des charges", ico: "🎈",
    t: "Tout est fait de minuscules morceaux, et dans la matière il y a de minuscules grains d'électricité, trop petits pour qu'on les voie. Quand on frotte un ballon sur de la laine ou dans des cheveux, un peu de ces grains passe d'un objet à l'autre. Le ballon en a alors un peu de trop (on dessine des « − »), la laine ou les cheveux en ont un peu de moins (on dessine des « + »). On dit que le ballon est « chargé ». Ces signes sont un dessin pour comprendre : on ne les voit pas pour de vrai." },
  attire: { nom: "Pourquoi le ballon attire", ico: "🧲",
    t: "Un ballon chargé attire les choses légères : petits bouts de papier, plume, cheveux fins, un mince filet d'eau qui se courbe, une canette vide qui roule. Il n'attire pas un caillou ni un gros livre : la force est petite et le lourd ne bouge pas. Deux ballons frottés de la même façon se repoussent. Souvent, ça marche moins bien quand l'air est humide : les grains repartent plus vite du ballon. Attention : ce n'est pas la même chose qu'un aimant, qui attire le fer." },
  etincelle: { nom: "La petite étincelle du pull", ico: "✨",
    t: "Quand on enlève un pull en laine, ou qu'on touche une poignée de porte après avoir marché sur un tapis, on sent parfois un petit « pic » et on entend un petit « crac ». C'est la même chose que le ballon, en tout petit : des grains d'électricité repartent d'un coup. C'est sans danger, mais c'est une raison de plus de ne jamais jouer avec les prises ni les fils électriques : là, c'est très dangereux." },
  eclair: { nom: "L'éclair, en très grand", ico: "⛈️",
    t: "Dans un nuage d'orage, des grains d'électricité se séparent et s'accumulent. Quand il y en a beaucoup, ils repartent d'un coup : c'est l'éclair, une énorme étincelle qui chauffe l'air et fait le tonnerre. C'est le même genre de chose que l'étincelle du pull, en beaucoup, beaucoup plus grand. Pendant un orage, on reste à l'abri, à l'intérieur d'une maison, loin de l'eau et des fenêtres ouvertes. Un adulte regarde la météo avec toi." }
};

// ---------- petits outils ----------
function st_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function st_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function st_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function st_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function st_ou() { return window.atelierOutils || null; }
function st_jour() { const a = st_amb(); return a && st_num(a.jour) ? Math.floor(a.jour) : 0; }
function st_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function st_donner(n) { const p = st_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; st_sauf(() => majEquipe()); st_sauf(() => sonEffet("piece")); } }
function st_trophee() {
  let tro = ""; const p = st_partie();
  st_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) st_sauf(() => sauver());
  return tro;
}
function st_donnees() {
  const p = st_partie(); if (!p) return null;
  let d = p.statique;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.statique = {};
  d.v = 1;
  ["frotte", "deux", "air", "defi"].forEach(k => { if (!(st_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = st_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = st_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = st_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.objs || typeof d.objs !== "object" || Array.isArray(d.objs)) d.objs = {};
  for (const k of Object.keys(d.objs)) { if (!OBJETS.some(o => o.id === k) || !d.objs[k]) delete d.objs[k]; else d.objs[k] = 1; }
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function st_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function st_nbObjs(d) { return d ? Object.keys(d.objs).length : 0; }
function statiqueComplet(p) {
  try { const d = p && p.statique; return !!d && ["frotte", "deux", "air", "defi"].every(k => st_num(d[k]) && d[k] >= 0) && !!d.objs && Object.keys(d.objs).filter(k => OBJETS.some(o => o.id === k) && d.objs[k]).length >= OBJ_TROPHEE && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; }
}

// ---------- le dessin ----------
function st_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#2a2a3a"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function st_signe(ctx, x, y, plus) {   // petit « + » (rouge) ou « − » (bleu) dans un rond blanc
  ctx.save(); ctx.fillStyle = "#fff"; ctx.strokeStyle = plus ? "#c0392b" : COUL; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); if (plus) { ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); } ctx.stroke(); ctx.restore();
}
const POS_MOINS = [[-10, -14], [9, -16], [-17, 0], [15, -2], [-8, 12], [8, 14], [0, -2]];
function st_ballon(ctx, x, y, ch, rx, ry) {   // ch : 0 à 1, combien de « − » sont affichés
  rx = rx || 26; ry = ry || 32;
  ctx.save(); ctx.fillStyle = "#e8708a"; ctx.strokeStyle = "#8a2a44"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(x - rx * 0.4, y - ry * 0.4, rx * 0.2, ry * 0.3, -0.5, 0, 7); ctx.fill();
  ctx.fillStyle = "#c04a68"; ctx.beginPath(); ctx.moveTo(x, y + ry); ctx.lineTo(x - 4, y + ry + 6); ctx.lineTo(x + 4, y + ry + 6); ctx.closePath(); ctx.fill();
  ctx.restore();
  const n = Math.round(Math.max(0, Math.min(1, ch)) * POS_MOINS.length);
  for (let k = 0; k < n; k++) st_signe(ctx, x + POS_MOINS[k][0] * rx / 26, y + POS_MOINS[k][1] * ry / 32, false);
}
function st_surface(ctx, s, cx, cy, ch) {   // la laine ou les cheveux, avec des « + » quand le ballon a pris des grains
  ctx.save();
  if (s === 0) {
    ctx.fillStyle = "#6f98c4"; ctx.strokeStyle = "#3f6890"; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(cx - 24, cy - 24, 48, 48); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#9bbbdc"; ctx.lineWidth = 2; for (let i = -18; i <= 18; i += 9) { ctx.beginPath(); ctx.moveTo(cx + i, cy - 22); ctx.lineTo(cx + i, cy + 22); ctx.stroke(); }
  } else {
    ctx.fillStyle = "#f0c8a0"; ctx.strokeStyle = "#a0703a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy + 6, 17, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 3.6, cy - 6); ctx.quadraticCurveTo(cx + i * 6 + 4, cy - 26, cx + i * 7, cy - 38); ctx.stroke(); }
  }
  ctx.restore();
  const n = Math.round(Math.max(0, Math.min(1, ch)) * 3);
  for (let k = 0; k < n; k++) st_signe(ctx, cx - 12 + k * 12, cy + 8 + (k % 2) * 6, true);
}
function st_sol(ctx) { ctx.save(); ctx.fillStyle = "#c9b693"; ctx.fillRect(140, 142, W - 140, 8); ctx.strokeStyle = "#7a6a4a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(140, 142); ctx.lineTo(W, 142); ctx.stroke(); ctx.restore(); }
// dessine un objet ; mv : 0 (au repos) à 1 (arrivé près du ballon) ; ch : le ballon est chargé ; signes : montre « + » et « − » sur l'objet
function st_objet(ctx, id, mv, signes) {
  ctx.save(); ctx.lineJoin = "round";
  const sp = (cx, cy, dem) => { if (signes) { st_signe(ctx, cx - dem, cy, true); st_signe(ctx, cx + dem, cy, false); } };
  if (id === "papier") {
    ctx.fillStyle = "#fffdf4"; ctx.strokeStyle = "#8a8a7a"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { const sx = 200 + i * 15, sy = 136, tx = 134 + (i % 2) * 9, ty = 42 + i * 13, x = sx + mv * (tx - sx), y = sy + mv * (ty - sy) + (mv > 0 ? 0 : 0); ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.7 - mv * 0.5); ctx.fillRect(-6, -4, 12, 8); ctx.strokeRect(-6, -4, 12, 8); ctx.restore(); }
  } else if (id === "plume") {
    const x = 226 + mv * (140 - 226), y = 134 + mv * (66 - 134);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5 - mv * 0.5); ctx.fillStyle = "#f4f1e6"; ctx.strokeStyle = "#8a8a7a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 24, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(26, 0); ctx.stroke(); ctx.restore(); sp(x, y - 14, 10);
  } else if (id === "cheveux") {
    ctx.fillStyle = "#f0c8a0"; ctx.strokeStyle = "#a0703a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(236, 128, 16, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = -3; i <= 3; i++) { const x0 = 236 + i * 4.5; ctx.beginPath(); ctx.moveTo(x0, 113); ctx.quadraticCurveTo(x0 - mv * 14, 90, x0 - mv * (48 - Math.abs(i) * 3) + i * 2, 70 + Math.abs(i) * 3); ctx.stroke(); }
  } else if (id === "eau") {
    ctx.fillStyle = "#9aa4ad"; ctx.fillRect(218, 0, 36, 10); ctx.fillRect(232, 10, 8, 8);
    ctx.strokeStyle = "#4a9ad8"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath();
    for (let y = 18; y <= 136; y += 6) { const u = (y - 18) / 118, x = 236 - mv * 42 * Math.pow(u, 1.6); if (y === 18) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.fillStyle = "#cfe0ee"; ctx.strokeStyle = "#5a7a9a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(236 - mv * 34, 140, 44, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
  } else if (id === "canette") {
    const x = 226 + mv * (150 - 226), y = 130;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#cfd6dc"; ctx.strokeStyle = "#5a6a78"; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(-22, -12, 44, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d04a4a"; const dx = (mv * 76) % 22; ctx.fillRect(-11 + dx - 6, -12, 8, 24); ctx.beginPath(); ctx.ellipse(22, 0, 4, 12, 0, 0, 7); ctx.fillStyle = "#aab4bc"; ctx.fill(); ctx.stroke(); ctx.restore(); sp(x, y - 22, 14);
  } else if (id === "mur") {
    ctx.fillStyle = "#d9b99a"; ctx.fillRect(280, 14, W - 280, 128); ctx.strokeStyle = "#a07a58"; ctx.lineWidth = 1.2;
    for (let y = 14; y <= 142; y += 16) { ctx.beginPath(); ctx.moveTo(280, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = 280 + ((y / 16) % 2 ? 0 : 12); x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(142, y + 16)); ctx.stroke(); } }
  } else if (id === "caillou") {
    ctx.fillStyle = "#9a9a94"; ctx.strokeStyle = "#4a4a46"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(204, 142); ctx.lineTo(206, 118); ctx.lineTo(224, 104); ctx.lineTo(250, 108); ctx.lineTo(262, 128); ctx.lineTo(258, 142); ctx.closePath(); ctx.fill(); ctx.stroke(); sp(233, 124, 14);
  } else if (id === "livre") {
    ctx.fillStyle = "#3a7ca5"; ctx.strokeStyle = "#1a3a55"; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(204, 112, 60, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fffdf4"; ctx.fillRect(210, 116, 52, 22); ctx.strokeRect(210, 116, 52, 22); ctx.fillStyle = "#3a7ca5"; ctx.fillRect(204, 112, 6, 30); sp(234, 127, 14);
  }
  ctx.restore();
}
// S : { k: "obj" | "deux" | "air", s (surface), ch (charge 0 à 1), rub (temps de frottement 0 à 1 ou -1), o (indice objet), p (0 à 1 : l'objet bouge, -1 : au repos), pair, air }
function st_scene(ctx, S) {
  if (S.k === "deux") return st_deux(ctx, S);
  if (S.k === "air") return st_air(ctx, S);
  const o = OBJETS[S.o], charge = S.ch >= 1, mv = charge && o.att && S.p > 0 ? Math.min(1, S.p) : 0;
  let bx = 96; if (o.id === "mur") bx = 96 + mv * (250 - 96);
  st_sol(ctx);
  st_objet(ctx, o.id, o.id === "mur" ? 0 : mv, charge && S.p >= 0 && o.id !== "eau" && o.id !== "papier" && o.id !== "cheveux" && o.id !== "mur");
  if (o.id === "mur") { ctx.save(); ctx.strokeStyle = "#8a2a44"; ctx.lineWidth = 1; ctx.restore(); }
  // la laine ou les cheveux : au repos en bas à gauche, ou contre le ballon pendant le frottement
  if (S.rub >= 0 && S.rub < 1) st_surface(ctx, S.s, bx - 26 + 8 * Math.sin(S.rub * 40), 74, S.ch);
  else st_surface(ctx, S.s, 36, 120, S.ch);
  st_ballon(ctx, bx, 60, S.ch);
  st_txt(ctx, charge ? "Ballon frotté " + SURFACES[S.s].ph : "Ballon pas encore frotté", W / 2, 14, 12, "#3a3a4a");
  st_txt(ctx, SURFACES[S.s].court.charAt(0).toUpperCase() + SURFACES[S.s].court.slice(1), 36, 170, 11, "#3a3a4a");
  if (S.p >= 1 && charge) st_txt(ctx, o.att ? (o.id === "mur" ? "Le ballon est collé au mur" : "Attiré !") : "Ne bouge pas", 240, 168, 12, o.att ? "#2a8a4a" : "#8a4a2a");
}
function st_deux(ctx, S) {
  const P = PAIRES[S.pair], p = Math.max(0, Math.min(1, S.p)), L = 84;
  const ang = P.v === "ecartent" ? 0.27 : P.v === "approchent" ? 0.13 : 0, A = ang * p;
  const cg = P.v === "rien" ? 0 : 1, cd = P.v === "ecartent" ? 1 : 0;   // quels ballons portent des « − »
  [[132, -1, cg], [198, 1, cd]].forEach(h => {
    const hx = h[0], sens = h[1], th = P.v === "approchent" ? -sens * A : sens * A, x = hx + L * Math.sin(th), y = 14 + L * Math.cos(th);
    ctx.save(); ctx.strokeStyle = "#6a6a7a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx, 14); ctx.lineTo(x, y - 29); ctx.stroke(); ctx.restore();
    st_ballon(ctx, x, y, h[2] && S.ch >= 1 ? 1 : 0, 22, 28);
  });
  ctx.save(); ctx.fillStyle = "#8a7a5a"; ctx.fillRect(112, 8, 106, 6); ctx.restore();
  st_txt(ctx, P.nom, W / 2, 168, 12, "#2a2a3a");
  if (S.p >= 1) st_txt(ctx, P.v === "ecartent" ? "Ils s'écartent" : P.v === "approchent" ? "Ils se rapprochent" : "Rien ne bouge", W / 2, 154, 12, "#2a8a4a");
}
function st_air(ctx, S) {
  const p = Math.max(0, Math.min(1, S.p));
  ctx.save(); ctx.strokeStyle = "#9aa8b4"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(W / 2, 20); ctx.lineTo(W / 2, 140); ctx.stroke(); ctx.restore();
  [[0, "Air sec", 1], [1, "Air humide", 0.3]].forEach(a => {
    const cx = 82 + a[0] * 166, lift = a[0] ? 7 : 76;
    st_ballon(ctx, cx, 54, a[2] * (S.ch >= 1 ? 1 : 0), 24, 30);
    for (let i = 0; i < 3; i++) {
      const sx = cx - 22 + i * 22, sy = 138, ty = 100 - i * 8; ctx.save(); ctx.translate(sx, sy - p * (lift * (0.7 + 0.15 * i)) * (S.ch >= 1 ? 1 : 0) * 0.9); ctx.rotate(i * 0.6); ctx.fillStyle = "#fffdf4"; ctx.strokeStyle = "#8a8a7a"; ctx.lineWidth = 1.2; ctx.fillRect(-6, -4, 12, 8); ctx.strokeRect(-6, -4, 12, 8); ctx.restore();
    }
    st_txt(ctx, a[1], cx, 14, 12, "#2a2a3a");
    if (a[0]) { ctx.save(); ctx.fillStyle = "#7ab4e0"; for (let k = 0; k < 6; k++) { const x = cx - 60 + k * 24, y = 24 + (k % 2) * 80 + 14; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + 5, y + 1, x, y + 5); ctx.quadraticCurveTo(x - 5, y + 1, x, y - 6); ctx.fill(); } ctx.restore(); }
  });
  st_sol(ctx); ctx.save(); ctx.fillStyle = "#c9b693"; ctx.fillRect(0, 142, 140, 8); ctx.beginPath(); ctx.moveTo(0, 142); ctx.lineTo(140, 142); ctx.strokeStyle = "#7a6a4a"; ctx.stroke(); ctx.restore();
  if (p >= 1 && S.ch >= 1) st_txt(ctx, "Souvent, le papier bouge moins à droite", W / 2, 168, 12, "#2a2a3a");
}
function st_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); st_scene(ctx, S); }
const IMG = {};
function st_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = st_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; st_peindre(cv, { k: "obj", s: 0, ch: 1, rub: -1, o: 0, p: 1 }); return cv.toDataURL("image/png"); }) || "";
}
function st_css() {
  if (document.getElementById("st_css")) return;
  const s = document.createElement("style"); s.id = "st_css";
  s.textContent = ".st_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid " + COUL + ";background:" + FOND + "}" +
    "@media (max-height:450px){.st_intro{display:none}}" +
    ".st_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid " + COUL + "}" +
    ".st_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.st_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".st_cy{flex-wrap:nowrap}.st_cy .st_val{flex:1 1 0;min-width:0;max-width:17em}.st_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "deux" | "air" | "defi", s, o, pair, ch, rub, p, anime, jeton, ... }
let JET = 0;
function st_g(id) { return document.getElementById(id); }
function st_stop() { JET++; if (ES) ES.anime = false; }
function st_message(t) { const m = st_g("st_msg"); if (m) m.textContent = t; }
function st_voir() { st_sauf(() => { const c = st_g(innerHeight > 450 ? "st_cv" : "st_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function st_scene_etat() {
  if (!ES) return null;
  if (ES.mode === "deux") return { k: "deux", pair: ES.pair, ch: 1, p: ES.p, s: 0, o: 0, rub: -1 };
  if (ES.mode === "air") return { k: "air", ch: ES.ch, p: ES.p, s: 0, o: 0, rub: -1 };
  return { k: "obj", s: ES.s, ch: ES.ch, rub: ES.rub, o: ES.o, p: ES.p };
}
function st_repeindre() { const cv = st_g("st_cv"), S = st_scene_etat(); if (cv && S) st_sauf(() => st_peindre(cv, S)); }
function st_anim(dur, maj, fin) {   // maj(s) pour s de 0 à 1 ; immédiat si « réduire les animations »
  const jeton = ++JET; ES.jeton = jeton;
  if (st_reduit()) { maj(1); ES.anime = false; st_repeindre(); fin(); st_maj(); return; }
  ES.anime = true; st_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !st_g("st_cv")) return;
    const s = (now - t0) / dur;
    if (s >= 1) { maj(1); ES.anime = false; st_repeindre(); fin(); st_maj(); return; }
    maj(s); st_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function st_maj() {
  if (!ES) return;
  const a = st_g("st_sv"), b = st_g("st_ov"), c = st_g("st_pv");
  if (a) a.textContent = "Frotter " + SURFACES[ES.s].ph;
  if (b) b.textContent = "Objet : " + OBJETS[ES.o].nom.toLowerCase();
  if (c) c.textContent = PAIRES[ES.pair].nom;
  ["st_sm", "st_sp", "st_om", "st_op", "st_pm", "st_pp", "st_fr", "st_p1", "st_p2", "st_p3", "st_nx"].forEach(i => { const x = st_g(i); if (x) x.disabled = !!ES.anime; });
  if (ES.mode === "defi" && ES.rep) ["st_p1", "st_p2"].forEach(i => { const x = st_g(i); if (x) x.disabled = true; });
  st_repeindre();
}
function st_regler(quoi, sens) {
  if (!ES || ES.anime) return;
  const n = quoi === "s" ? SURFACES.length : quoi === "o" ? OBJETS.length : PAIRES.length;
  ES[quoi] = (ES[quoi] + sens + n) % n;
  ES.p = -1; if (quoi === "s") { ES.ch = 0; ES.rub = -1; }
  st_maj();
  if (ES.mode === "essai") st_message(quoi === "s" ? "Tu as changé ce qui frotte : le ballon n'est plus chargé. Appuie sur « Frotter le ballon »." : ES.ch >= 1 ? "Le ballon est frotté. Devine : va-t-il attirer cet objet ?" : "Frotte d'abord le ballon, puis devine ce qu'il attire.");
  else if (ES.mode === "deux") st_message("Devine : que feront les deux ballons ?");
}
function st_sel(k, nom, lm, lp) {
  return "<div class='st_rg st_cy' role='group' aria-label='" + nom + "'><button type='button' class='ate_b' id='st_" + k + "m' aria-label='" + lm + "'>‹</button><span class='st_val' id='st_" + k + "v' aria-live='polite'></span><button type='button' class='ate_b' id='st_" + k + "p' aria-label='" + lp + "'>›</button></div>";
}
function st_branche(ks) { ks.forEach(x => { st_g("st_" + x[0] + "m").addEventListener("click", () => st_regler(x[1], -1)); st_g("st_" + x[0] + "p").addEventListener("click", () => st_regler(x[1], 1)); }); }
const CV = "<canvas id='st_cv' class='st_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Dessin : un ballon frotté et un objet qu&#39;il peut attirer'></canvas>";
function st_accueil(message) {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Tu as déjà vu un ballon qui fait dresser les cheveux ? Frotte-le, et il attire des choses sans les toucher ! Devine d'abord, puis regarde. Ici, tout se voit sur l'écran. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🎈</span><div><b>Essayer le ballon</b><div class='ate_s'>Frotte le ballon, puis devine ce qu'il attire ou pas. (" + st_nbObjs(d) + (st_nbObjs(d) > 1 ? " objets essayés" : " objet essayé") + " sur " + OBJETS.length + ")</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🎈</span><div><b>Deux ballons</b> " + (st_num(d.deux) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>Que font deux ballons frottés l'un près de l'autre ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>💧</span><div><b>Air sec ou humide</b> " + (st_num(d.air) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>Le ballon attire-t-il pareil partout ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : attiré ou pas ?</b> " + (st_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Trie 5 objets, sans stress : tu peux recommencer.</div></div></div>";
  h += "<p class='ate_p'>Ballon frotté : <b>" + (st_num(d.frotte) ? "oui" : "pas encore") + "</b> · deux ballons : <b>" + (st_num(d.deux) ? "vu" : "pas encore") + "</b> · air sec ou humide : <b>" + (st_num(d.air) ? "vu" : "pas encore") + "</b> · défi : <b>" + (st_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + st_nbVues(d) + " sur 4</b>" + (statiqueComplet(st_partie()) ? " · 🏆 Trophée « Ballon qui attire »" : "") + "</p>";
  const b = [
    { t: "Essayer le ballon", cl: "ate_v", f: () => st_essai() },
    { t: "Deux ballons", cl: "", f: () => st_deux_ouvrir() },
    { t: "Air sec ou humide", cl: "", f: () => st_air_ouvrir() },
    { t: "Défi : attiré ou pas ?", cl: st_num(d.defi) ? "" : "ate_v", f: () => st_defi() },
    { t: "Les fiches", cl: "", f: () => st_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("L'électricité statique", h, b, (message || "") + " L'électricité statique. Charlie : un ballon frotté attire les choses légères sans les toucher. Devine d'abord, puis regarde. " + SECURITE, { "1": () => st_essai(), "2": () => st_deux_ouvrir(), "3": () => st_air_ouvrir(), "4": () => st_defi(), "5": () => st_fiches() });
}
// --- essai libre avec le ballon ---
function st_essai() {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop();
  ES = { mode: "essai", s: 0, o: 0, pair: 0, ch: 0, rub: -1, p: -1, anime: false, jeton: 0 };
  let h = "<p class='ate_p st_intro'><b>🎈 Essayer le ballon</b> : frotte le ballon, choisis un objet, puis devine si le ballon va l'attirer. Les petits « − » et « + » sont un dessin pour comprendre.</p>" + CV;
  h += "<p class='ate_dom' id='st_msg' role='status' aria-live='polite'>Le ballon n'est pas encore frotté. Appuie sur « Frotter le ballon », puis choisis un objet.</p>";
  h += st_sel("s", "Choisir ce qui frotte", "Ce qui frotte, précédent", "Ce qui frotte, suivant") + st_sel("o", "Choisir l&#39;objet", "Objet précédent", "Objet suivant");
  h += "<div class='st_rg'><button type='button' class='ate_b ate_v' id='st_fr'>Frotter le ballon</button></div>";
  h += "<p class='ate_p'><b>Le ballon frotté va-t-il attirer cet objet ?</b></p><div class='st_rg'><button type='button' class='ate_b ate_v' id='st_p1'>1. Attiré</button><button type='button' class='ate_b ate_v' id='st_p2'>2. Pas attiré</button></div>";
  const b = [{ t: "Défi : attiré ou pas ?", cl: "", f: () => st_defi() }, { t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  o.fenetre("Essayer le ballon", h, b, "Essayer le ballon. Frotte le ballon, choisis un objet avec les boutons flèches, puis devine : 1 attiré, 2 pas attiré. " + SECURITE.split(".")[0] + ".", { "1": () => st_pred(true), "2": () => st_pred(false) });
  st_branche([["s", "s"], ["o", "o"]]); st_g("st_fr").addEventListener("click", () => st_frotter());
  st_g("st_p1").addEventListener("click", () => st_pred(true)); st_g("st_p2").addEventListener("click", () => st_pred(false));
  st_maj();
}
function st_frotter() {
  const dn = st_donnees(); if (!ES || ES.anime || !dn || (ES.mode !== "essai")) return;
  ES.p = -1; ES.ch = 0; ES.rub = 0;
  st_message("Tu frottes le ballon " + SURFACES[ES.s].ph + "...");
  st_anim(1500, s => { ES.rub = s; ES.ch = Math.min(1, s * 1.3); }, () => {
    ES.rub = -1; ES.ch = 1;
    let msg = "Le ballon est frotté ! De minuscules grains d'électricité sont passés " + SURFACES[ES.s].de + " au ballon : il en a un peu de trop (les « − »), et " + SURFACES[ES.s].court + " " + SURFACES[ES.s].en + " un peu de moins (les « + »). Maintenant, choisis un objet et devine.";
    if (!st_num(dn.frotte)) { dn.frotte = st_jour(); st_donner(PIECES_FROTTE); msg += " Tu as frotté ton premier ballon : +" + PIECES_FROTTE + " pièces !" + st_trophee(); st_sauf(() => ajouterAuJournal("J'ai frotté un ballon : il attire les petits bouts de papier, c'est de l'électricité statique.")); }
    st_sauf(() => sauver()); st_message(msg);
    st_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    st_sauf(() => sonEffet("clic")); st_voir();
  });
}
function st_pred(choix) {
  const dn = st_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  if (ES.ch < 1) { st_message("Le ballon n'est pas encore frotté : appuie d'abord sur « Frotter le ballon »."); st_voir(); return; }
  const ob = OBJETS[ES.o], ok = choix === ob.att;
  ES.p = 0; st_message("Tu as deviné. Regardons ce que fait le ballon...");
  st_anim(ob.att ? 1800 : 900, s => { ES.p = s; }, () => {
    ES.p = 1; dn.essais++; if (ok) dn.bons++;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + ob.e;
    if (!dn.objs[ob.id]) { dn.objs[ob.id] = 1; st_donner(PIECES_OBJ); msg += " Nouvel objet essayé : +" + PIECES_OBJ + " pièce !" + st_trophee(); }
    st_sauf(() => sauver()); st_message(msg);
    const cv = st_g("st_cv"); if (cv) cv.setAttribute("aria-label", "Un ballon frotté " + SURFACES[ES.s].ph + " : " + ob.nom.toLowerCase() + (ob.att ? " est attiré" : " ne bouge pas"));
    st_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    st_sauf(() => sonEffet(ok ? "soin" : "clic")); st_voir();
  });
}
// --- deux ballons ---
function st_deux_ouvrir() {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop();
  ES = { mode: "deux", s: 0, o: 0, pair: 0, ch: 1, rub: -1, p: 0, anime: false, jeton: 0 };
  let h = "<p class='ate_p st_intro'><b>🎈 Deux ballons</b> : deux ballons pendent à des ficelles, côte à côte. Choisis comment ils ont été frottés, puis devine ce qu'ils vont faire.</p>" + CV;
  h += "<p class='ate_dom' id='st_msg' role='status' aria-live='polite'>Choisis les ballons avec les flèches, puis devine ce qu'ils vont faire.</p>";
  h += st_sel("p", "Choisir les ballons", "Ballons, précédent", "Ballons, suivant");
  h += "<p class='ate_p'><b>Que vont faire les deux ballons ?</b></p><div class='st_rg'><button type='button' class='ate_b ate_v' id='st_p1'>1. S'écarter</button><button type='button' class='ate_b ate_v' id='st_p2'>2. Se rapprocher</button><button type='button' class='ate_b ate_v' id='st_p3'>3. Ne pas bouger</button></div>";
  const b = [{ t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  o.fenetre("Deux ballons", h, b, "Deux ballons. Choisis les ballons avec les boutons flèches, puis devine : 1 s'écarter, 2 se rapprocher, 3 ne pas bouger.", { "1": () => st_predDeux("ecartent"), "2": () => st_predDeux("approchent"), "3": () => st_predDeux("rien") });
  st_branche([["p", "pair"]]);
  st_g("st_p1").addEventListener("click", () => st_predDeux("ecartent")); st_g("st_p2").addEventListener("click", () => st_predDeux("approchent")); st_g("st_p3").addEventListener("click", () => st_predDeux("rien"));
  st_maj();
}
function st_predDeux(choix) {
  const dn = st_donnees(); if (!ES || ES.mode !== "deux" || ES.anime || !dn) return;
  const P = PAIRES[ES.pair], ok = choix === P.v;
  ES.p = 0; st_message("Tu as deviné. Regardons les ballons...");
  st_anim(1600, s => { ES.p = s; }, () => {
    ES.p = 1; dn.essais++; if (ok) dn.bons++;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + P.e;
    if (P.v === "ecartent" && !st_num(dn.deux)) { dn.deux = st_jour(); st_donner(PIECES_DEUX); msg += " Tu l'as vu : +" + PIECES_DEUX + " pièces !" + st_trophee(); }
    st_sauf(() => sauver()); st_message(msg);
    const cv = st_g("st_cv"); if (cv) cv.setAttribute("aria-label", "Deux ballons suspendus : " + P.nom.toLowerCase() + ", " + (P.v === "ecartent" ? "ils s'écartent" : P.v === "approchent" ? "ils se rapprochent" : "rien ne bouge"));
    st_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    st_sauf(() => sonEffet(ok ? "soin" : "clic")); st_voir();
  });
}
// --- air sec ou humide ---
function st_air_ouvrir() {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop();
  ES = { mode: "air", s: 0, o: 0, pair: 0, ch: 1, rub: -1, p: 0, anime: false, jeton: 0 };
  let h = "<p class='ate_p st_intro'><b>💧 Air sec ou humide</b> : deux ballons frottés de la même façon, l'un dans une pièce sèche, l'autre dans une pièce très humide (comme une salle de bain après la douche). Où le ballon attire-t-il le mieux le papier ?</p>" + CV;
  h += "<p class='ate_dom' id='st_msg' role='status' aria-live='polite'>Devine où le papier sera le mieux attiré.</p>";
  h += "<p class='ate_p'><b>Où le ballon attire-t-il le mieux ?</b></p><div class='st_rg'><button type='button' class='ate_b ate_v' id='st_p1'>1. Air sec</button><button type='button' class='ate_b ate_v' id='st_p2'>2. Air humide</button><button type='button' class='ate_b ate_v' id='st_p3'>3. Pareil</button></div>";
  const b = [{ t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  o.fenetre("Air sec ou humide", h, b, "Air sec ou humide. Devine où le ballon attire le mieux le papier : 1 air sec, 2 air humide, 3 pareil.", { "1": () => st_predAir("sec"), "2": () => st_predAir("humide"), "3": () => st_predAir("pareil") });
  st_g("st_p1").addEventListener("click", () => st_predAir("sec")); st_g("st_p2").addEventListener("click", () => st_predAir("humide")); st_g("st_p3").addEventListener("click", () => st_predAir("pareil"));
  st_maj();
}
function st_predAir(choix) {
  const dn = st_donnees(); if (!ES || ES.mode !== "air" || ES.anime || !dn) return;
  const ok = choix === "sec";
  ES.p = 0; st_message("Tu as deviné. Regardons le papier...");
  st_anim(1800, s => { ES.p = s; }, () => {
    ES.p = 1; dn.essais++; if (ok) dn.bons++;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + "Souvent, ça marche mieux dans l'air sec : quand l'air est humide, les grains d'électricité repartent plus vite du ballon, et il attire moins bien. C'est pour ça qu'on sent souvent plus de petites étincelles de pull en hiver, quand l'air est sec.";
    if (!st_num(dn.air)) { dn.air = st_jour(); st_donner(PIECES_AIR); msg += " Tu l'as vu : +" + PIECES_AIR + " pièces !" + st_trophee(); }
    st_sauf(() => sauver()); st_message(msg);
    const cv = st_g("st_cv"); if (cv) cv.setAttribute("aria-label", "À gauche, air sec : le papier est attiré par le ballon. À droite, air humide : le papier bouge à peine");
    st_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    st_sauf(() => sonEffet(ok ? "soin" : "clic")); st_voir();
  });
}
// --- le défi ---
function st_defi() {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop();
  const set = DEFIS[d.tour % DEFIS.length];
  ES = { mode: "defi", s: 0, o: set[0], pair: 0, ch: 1, rub: -1, p: -1, anime: false, jeton: 0, set, i: 0, err: 0, rep: false, fini: false };
  st_defiEcran();
}
function st_defiEcran(message) {
  const o = st_ou(), d = st_donnees(); if (!o || !d || !ES) return;
  const i = ES.i, ob = OBJETS[ES.o];
  let h = "<p class='ate_p st_intro'><b>🏅 Défi : attiré ou pas ?</b> Le ballon est déjà frotté. Pour chaque objet, devine s'il sera attiré. Si tu te trompes une seule fois, ce n'est pas grave. Au bout de 5 objets, tu as réussi si tu as au plus une erreur : sinon, on recommence.</p>" + CV;
  h += "<p class='ate_p' id='st_best' style='text-align:center;font-weight:700' aria-live='polite'>Objet " + (i + 1) + " sur " + ES.set.length + " : " + esc(ob.nom) + "</p>";
  h += "<p class='ate_dom' id='st_msg' role='status' aria-live='polite'>" + esc(message || "Le ballon frotté va-t-il attirer cet objet ?") + "</p>";
  h += "<div class='st_rg'><button type='button' class='ate_b ate_v' id='st_p1'>1. Attiré</button><button type='button' class='ate_b ate_v' id='st_p2'>2. Pas attiré</button></div><div class='st_rg'><button type='button' class='ate_b ate_v' id='st_nx' style='display:none'>Suivant</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => st_fiches() }, { t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  o.fenetre("Défi : attiré ou pas ?", h, b, "Défi : attiré ou pas ? Objet " + (i + 1) + " sur " + ES.set.length + " : " + ob.nom + ". 1 attiré, 2 pas attiré.", { "1": () => st_repDefi(true), "2": () => st_repDefi(false), "3": () => st_suiteDefi() });
  st_g("st_p1").addEventListener("click", () => st_repDefi(true)); st_g("st_p2").addEventListener("click", () => st_repDefi(false)); st_g("st_nx").addEventListener("click", () => st_suiteDefi());
  st_maj();
}
function st_repDefi(choix) {
  const dn = st_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.rep || ES.fini || !dn) return;
  const ob = OBJETS[ES.o], ok = choix === ob.att; ES.rep = true;
  st_message("Regardons ce que fait le ballon...");
  st_anim(ob.att ? 1500 : 800, s => { ES.p = s; }, () => {
    ES.p = 1; if (!ok) ES.err++;
    st_message((ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + ob.e);
    const nx = st_g("st_nx"); if (nx) { nx.style.display = ""; nx.textContent = ES.i >= ES.set.length - 1 ? "Voir le résultat" : "Objet suivant"; }
    ["st_p1", "st_p2"].forEach(k => { const x = st_g(k); if (x) x.disabled = true; });
    st_sauf(() => sonEffet(ok ? "soin" : "clic")); st_voir();
  });
}
function st_suiteDefi() {
  const dn = st_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || !ES.rep || !dn) return;
  if (ES.i < ES.set.length - 1) { ES.i++; ES.o = ES.set[ES.i]; ES.p = -1; ES.rep = false; return st_defiEcran(); }
  const o = st_ou(); if (!o) return;
  const bon = ES.err <= 1; let msg;
  if (bon) {
    msg = ES.err ? "Bravo ! Une seule erreur, et c'est très bien : tu sais ce que le ballon frotté attire." : "Bravo ! Aucune erreur : tu sais ce que le ballon frotté attire.";
    dn.essais++; dn.bons++;
    if (!st_num(dn.defi)) { dn.defi = st_jour(); st_donner(PIECES_DEFI); st_sauf(() => ajouterAuJournal("J'ai trié des objets que le ballon frotté attire ou pas, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + st_trophee(); }
    dn.tour++;
  } else { msg = "Pas encore, ce n'est pas grave : le ballon frotté attire les choses légères (papier, plume, cheveux, filet d'eau, canette vide) et pas les gros objets lourds. Essaie encore, tu peux relire la fiche."; dn.essais++; }
  st_sauf(() => sauver());
  const h = "<p class='ate_p ate_ok' role='status'>" + esc(msg) + "</p>";
  const b = [{ t: bon ? "Un autre défi" : "Recommencer", cl: "ate_v", f: () => st_defi() }, { t: "Les fiches", cl: "", f: () => st_fiches() }, { t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  st_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  st_sauf(() => sonEffet(bon ? "soin" : "clic"));
  ES = null; st_stop();
  o.fenetre("Défi : " + (bon ? "réussi" : "on recommence"), h, b, msg, { "1": () => st_defi(), "2": () => st_fiches() });
}

// ---------- les fiches ----------
function st_fiches(id) {
  const o = st_ou(), d = st_donnees(); if (!o || !d) return;
  st_css(); st_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + st_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => st_fiches(k) }));
    b.push({ t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => st_fiches(k); });
    return o.fenetre("Les fiches de l'électricité statique", h, b, "Les fiches de l'électricité statique. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; st_donner(PIECES_FICHE); st_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + st_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "etincelle" || id === "eclair" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => st_fiches() }, { t: "L'électricité statique", cl: "ate_g", f: () => st_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => st_fiches() });
}
function statiqueOuvrir() { st_accueil(); }

// ---------- l'onglet « Électricité statique » du carnet ----------
function statiqueHtml() {
  const d = st_donnees();
  let h = "<div id='st_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🎈 L'électricité statique</h3><button type='button' class='k_btn' onclick='statiqueEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'électricité statique apparaît quand une partie est lancée.</p></div>";
  st_css();
  h += "<p>À l'atelier de Charlie, un ballon frotté sur la laine ou dans les cheveux attire les choses légères, sans les toucher. Ballon frotté : <b>" + (st_num(d.frotte) ? "oui" : "pas encore") + "</b> · objets essayés : <b>" + st_nbObjs(d) + " sur " + OBJETS.length + "</b> · deux ballons : <b>" + (st_num(d.deux) ? "vu" : "pas encore") + "</b> · air sec ou humide : <b>" + (st_num(d.air) ? "vu" : "pas encore") + "</b> · défi : <b>" + (st_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + st_nbVues(d) + " sur 4</b>" + (statiqueComplet(st_partie()) ? " · 🏆 Trophée « Ballon qui attire »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = st_image(); if (im && (st_num(d.frotte) || d.essais)) h += "<img class='st_im' alt='Un ballon frotté sur un pull en laine attire de petits bouts de papier' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function statiqueEcouter() { st_sauf(() => { const el = document.getElementById("st_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "statique" }); }); }

function statiqueEssais() {
  return { donnees: st_donnees, accueil: st_accueil, essai: st_essai, deux: st_deux_ouvrir, air: st_air_ouvrir, defi: st_defi, fiches: st_fiches, etat: () => ES, html: statiqueHtml, frotter: st_frotter, pred: st_pred, regler: st_regler, objets: OBJETS, defis: DEFIS };
}
window.statiqueOuvrir = statiqueOuvrir; window.statiqueHtml = statiqueHtml; window.statiqueEcouter = statiqueEcouter; window.statiqueComplet = statiqueComplet; window.statiqueEssais = statiqueEssais;
st_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("statique", "Électricité statique", statiqueHtml, "village"); });
})();
