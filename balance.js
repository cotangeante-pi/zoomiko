// balance.js : LA BALANCE À DEUX PLATEAUX (A-FAIRE section 45, Codeur 208).
// Dans la fenêtre de l'atelier de Charlie (famille « Mesurer ») : on fabrique une vraie balance (un cintre accroché à une poignée, deux gobelets pendus
//   à des ficelles de même longueur, vérifier qu'elle est droite à vide ; une petite question à chaque étape, sans pénalité), puis on compare des objets :
//   on devine lequel est le plus lourd (sans pénalité), on pose, le fléau penche (animation canvas 2D ; tout de suite si « réduire les animations »).
//   Défi : ranger 4 objets du plus léger au plus lourd en les comparant deux à deux. Surprise vraie : un gros bouchon de liège est plus léger qu'un petit caillou.
// Les masses sont des ordres de grandeur vraisemblables, dits « environ » partout. Le fléau penche d'autant plus que la différence est grande, mais pas plus que 16 degrés
//   (une vraie balance bascule jusqu'à sa butée : c'est dit dans une fiche). Équilibre quand les deux masses sont à moins de 5 % l'une de l'autre.
// INTERFACE (globales) : balanceOuvrir() ; balanceHtml() / balanceEcouter() : onglet du carnet ; balanceComplet(partie) : trophée ; balanceEssais()
// DONNÉES : partie.balance = { v, fab: jour, defi: jour, vues: { descend, anciennes, masse, grosleger : 1 }, paires: { "a|b": 1 }, bons, essais, surprise: jour, tour }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 8, PIECES_DEFI = 10, PIECES_FICHE = 2;
const SECURITE = "Dans l'histoire, c'est un adulte qui perce les gobelets avec un outil fait pour ça : on ne perce jamais seul. On ne pèse jamais d'objets qui piquent ou qui coupent.";
const W = 330, H = 252, FOND = "#f6efdc", BOIS = "#b0702a", MAXA = 16 * Math.PI / 180, PRES = 0.05;
// masse en grammes : des ordres de grandeur vraisemblables ; val = ce qu'on affiche (toujours « environ »)
const OBJ = [
  { id: "plume", nom: "Plume", le: "la plume", de: "de la plume", m: 0.5, val: "moins d'1 g" },
  { id: "gland", nom: "Gland", le: "le gland", de: "du gland", m: 4, val: "environ 4 g" },
  { id: "bouchon", nom: "Bouchon de liège", le: "le bouchon de liège", de: "du bouchon de liège", m: 4, val: "environ 4 g" },
  { id: "piece", nom: "Pièce", le: "la pièce", de: "de la pièce", m: 7, val: "environ 7 g" },
  { id: "gros-bouchon", nom: "Gros bouchon de liège", le: "le gros bouchon de liège", de: "du gros bouchon de liège", m: 15, val: "environ 15 g" },
  { id: "cuillere", nom: "Cuillère en métal", le: "la cuillère en métal", de: "de la cuillère en métal", m: 45, val: "environ 45 g" },
  { id: "caillou", nom: "Petit caillou", le: "le petit caillou", de: "du petit caillou", m: 60, val: "environ 60 g" },
  { id: "pomme", nom: "Pomme", le: "la pomme", de: "de la pomme", m: 150, val: "environ 150 g" }
];
const PAR_ID = {}; OBJ.forEach((o, k) => { o.k = k; PAR_ID[o.id] = o; });
const SERIES = [["plume", "piece", "cuillere", "pomme"], ["piece", "gros-bouchon", "caillou", "pomme"], ["plume", "gland", "gros-bouchon", "caillou"], ["bouchon", "cuillere", "caillou", "pomme"]];
const IDS_FICHES = ["descend", "anciennes", "masse", "grosleger"];
const SURPRISE = ["gros-bouchon", "caillou"];

const ETAPES = [
  { t: "Le cintre", d: "On accroche un cintre par son crochet à une poignée (de placard, de porte). Le cintre pendra comme le fléau de la balance : c'est la barre qui va pencher d'un côté ou de l'autre.",
    q: "Où le cintre est-il accroché ?",
    c: ["Par le milieu : il peut pencher des deux côtés", "Tout au bout d'un côté", "Nulle part : on le tient avec la main"], b: 0,
    e: ["Oui ! Accroché par le milieu, un côté peut descendre et l'autre monter.", "Si le cintre tient par un bout, il ne peut pas pencher des deux côtés. Il faut l'accrocher par le milieu.", "Avec la main, on ne verrait pas la balance pencher toute seule. Il faut l'accrocher par le milieu."] },
  { t: "Les gobelets", d: "Deux gobelets identiques (en carton ou en plastique). Un adulte perce deux petits trous en face l'un de l'autre, près du bord de chaque gobelet.",
    q: "Qui perce les trous des gobelets ?",
    c: ["Un adulte, avec un outil fait pour ça", "Moi, avec des ciseaux pointus", "Personne : on les colle"], b: 0,
    e: ["Oui ! Percer demande un outil pointu : c'est un adulte qui le fait.", "Surtout pas : des ciseaux pointus peuvent glisser et blesser. C'est un adulte qui perce.", "Le collage ne tiendrait pas le poids des objets. On perce deux trous, avec un adulte, pour passer la ficelle."] },
  { t: "Les ficelles", d: "On coupe deux bouts de ficelle de la même longueur : chacun passe dans les deux trous d'un gobelet, avec un nœud de chaque côté.",
    q: "Pourquoi des ficelles de la même longueur ?",
    c: ["Pour que les deux gobelets pendent à la même hauteur", "Parce que c'est plus joli", "Pour que la balance penche toujours à gauche"], b: 0,
    e: ["Oui ! Avec des ficelles pareilles, les deux gobelets sont à la même hauteur quand ils sont vides.", "Ce serait joli, mais la vraie raison : les gobelets doivent pendre à la même hauteur.", "Au contraire : on veut qu'elle ne penche d'aucun côté quand elle est vide."] },
  { t: "On accroche", d: "On accroche un gobelet à chaque bout de la barre du cintre, à la même distance du milieu des deux côtés.",
    q: "À quelle distance du milieu les accroche-t-on ?",
    c: ["À la même distance des deux côtés", "Un tout près du milieu, l'autre au bout", "Peu importe"], b: 0,
    e: ["Oui ! À la même distance, la balance est juste : seule la masse décide.", "Alors un côté tirerait plus fort que l'autre, même sans objet. Il faut la même distance des deux côtés.", "Si, ça compte ! La distance au milieu change l'effet d'un côté. On accroche à la même distance."] },
  { t: "À vide : droite ?", d: "Avant de peser, on regarde la balance vide : la barre doit être bien droite, sans pencher.",
    q: "La balance vide penche un peu à droite. Que fait-on ?",
    c: ["On règle les ficelles ou les accroches jusqu'à ce qu'elle soit droite", "On pèse quand même", "On jette les gobelets"], b: 0,
    e: ["Oui ! Une balance qui penche à vide donnerait de faux résultats : on la règle d'abord.", "Alors les résultats seraient faux : elle penche déjà sans rien dedans. On la règle d'abord.", "Pas besoin de jeter : il suffit de régler les ficelles ou les accroches."] }
];
const FICHES = {
  descend: { nom: "Le côté lourd descend", ico: "⚖️",
    t: "Sur une balance à deux plateaux, le côté qui porte le plus de masse descend, et l'autre monte. Si les deux côtés ont la même masse, la balance reste droite : c'est l'équilibre. Cela marche si la balance est droite quand elle est vide et si les deux plateaux sont à la même distance du milieu. Dans le jeu, le fléau penche d'autant plus que la différence est grande, mais pas trop ; avec une vraie balance, la barre penche jusqu'à ce qu'un plateau touche sa butée." },
  anciennes: { nom: "Les balances d'autrefois", ico: "🏺",
    t: "Depuis plusieurs milliers d'années, on pèse avec des balances à deux plateaux. Pour peser, un marchand posait la marchandise sur un plateau et, sur l'autre, des petites masses marquées (des poids) : quand la barre devenait droite, les deux côtés avaient la même masse. Ces balances marchent sans électricité : elles comparent seulement deux masses." },
  masse: { nom: "Masse et poids", ico: "🌍",
    t: "La masse dit combien il y a de matière dans un objet : on la mesure en grammes et en kilogrammes. Le poids est la force avec laquelle la Terre tire cet objet vers le bas. Dans la vie de tous les jours, on dit souvent « poids » quand on pense à la masse, et ce n'est pas grave. Sur la Lune, la pesanteur est plus faible : un objet y pèserait moins, mais sa masse resterait la même. Une balance à deux plateaux compare des masses : elle donnerait le même résultat sur la Lune." },
  grosleger: { nom: "Gros ne veut pas dire lourd", ico: "🍾",
    t: "Un gros objet n'est pas toujours plus lourd qu'un petit. Un gros bouchon de liège est plus léger qu'un petit caillou : le liège est rempli de minuscules poches d'air, alors que la pierre est serrée et dense. Ce qui compte, c'est la masse de matière, pas la taille. Une plume est grande, mais elle ne pèse presque rien ; un petit caillou tient dans la main et pèse bien plus." }
};
const VOIX_OK = "Bravo, ta balance est fabriquée !";

// ---------- petits outils ----------
function ba_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ba_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function ba_cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function ba_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ba_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ba_ou() { return window.atelierOutils || null; }
function ba_jour() { const a = ba_amb(); return a && ba_num(a.jour) ? Math.floor(a.jour) : 0; }
function ba_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function ba_donner(n) { const p = ba_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ba_sauf(() => majEquipe()); ba_sauf(() => sonEffet("piece")); } }
function ba_trophee() {
  let tro = ""; const p = ba_partie();
  ba_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) ba_sauf(() => sauver());
  return tro;
}
function ba_cle(a, b) { return PAR_ID[a].k < PAR_ID[b].k ? a + "|" + b : b + "|" + a; }
function ba_donnees() {
  const p = ba_partie(); if (!p) return null;
  let d = p.balance;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.balance = {};
  d.v = 1;
  ["fab", "defi", "surprise"].forEach(k => { if (!(ba_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = ba_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = ba_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = ba_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  if (!d.paires || typeof d.paires !== "object" || Array.isArray(d.paires)) d.paires = {};
  for (const k of Object.keys(d.paires)) {
    const s = k.split("|");
    if (s.length !== 2 || !PAR_ID[s[0]] || !PAR_ID[s[1]] || s[0] === s[1] || ba_cle(s[0], s[1]) !== k || !d.paires[k]) delete d.paires[k]; else d.paires[k] = 1;
  }
  return d;
}
function ba_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function ba_fabrique(d) { return !!d && ba_num(d.fab); }
function balanceComplet(p) { try { const d = p && p.balance; return !!d && ba_num(d.fab) && d.fab >= 0 && ba_num(d.defi) && d.defi >= 0 && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }
// compare deux objets : -1 si le premier est plus léger, 1 plus lourd, 0 presque pareil
function ba_comp(a, b) { const x = PAR_ID[a].m, y = PAR_ID[b].m; if (Math.abs(x - y) <= PRES * Math.max(x, y)) return 0; return x > y ? 1 : -1; }
function ba_angle(a, b) {   // négatif : la gauche descend ; limité à 16 degrés
  const c = ba_comp(a, b); if (!c) return 0;
  const x = PAR_ID[a].m, y = PAR_ID[b].m, r = Math.log(Math.max(x, y) / Math.min(x, y));
  const mag = MAXA * Math.min(1, 0.25 + r / Math.log(30));
  return c > 0 ? -mag : mag;
}

// ---------- le dessin ----------
function ba_etiquette(ctx, txt, x, y, taille) { ctx.save(); ctx.font = "bold " + (taille || 14) + "px system-ui,sans-serif"; ctx.fillStyle = "#3a2a1a"; ctx.textAlign = "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function ba_objet(ctx, id, x, y) {   // dessine un objet posé : (x, y) = milieu du bas
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.5; ctx.strokeStyle = "#3a2a1a"; ctx.lineJoin = "round";
  if (id === "plume") { ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -3); ctx.quadraticCurveTo(0, -30, 28, -26); ctx.stroke(); ctx.fillStyle = "#e8d8f0"; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-6, -34, 26, -26); ctx.quadraticCurveTo(10, -10, -22, -4); ctx.fill(); ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 1; ctx.stroke(); }
  else if (id === "gland") { ctx.fillStyle = "#b07a3a"; ctx.beginPath(); ctx.ellipse(0, -9, 6.5, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#6a4a22"; ctx.beginPath(); ctx.ellipse(0, -17, 8, 5, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  else if (id === "bouchon") { ctx.fillStyle = "#d8b27a"; ctx.fillRect(-6, -22, 12, 22); ctx.strokeRect(-6, -22, 12, 22); ctx.fillStyle = "#c29a5e"; ctx.fillRect(-3, -17, 2, 2); ctx.fillRect(1, -9, 2, 2); }
  else if (id === "gros-bouchon") { ctx.fillStyle = "#d8b27a"; ctx.fillRect(-14, -38, 28, 38); ctx.strokeRect(-14, -38, 28, 38); ctx.fillStyle = "#c29a5e"; [[-8, -30], [3, -24], [-5, -14], [6, -8], [-9, -6], [4, -34]].forEach(p => ctx.fillRect(p[0], p[1], 3, 3)); }
  else if (id === "piece") { ctx.fillStyle = "#e0b83a"; ctx.beginPath(); ctx.ellipse(0, -9, 12, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c89a20"; ctx.beginPath(); ctx.ellipse(0, -9, 7, 5, 0, 0, 7); ctx.fill(); }
  else if (id === "cuillere") { ctx.fillStyle = "#c8ccd0"; ctx.beginPath(); ctx.ellipse(-16, -8, 11, 6, -0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = "#aeb3b8"; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(28, -22); ctx.stroke(); }
  else if (id === "caillou") { ctx.fillStyle = "#8a8f94"; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-18, -16, -6, -22); ctx.quadraticCurveTo(8, -26, 15, -12); ctx.quadraticCurveTo(18, -2, 12, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#a8adb2"; ctx.fillRect(-6, -17, 7, 3); }
  else if (id === "pomme") { ctx.fillStyle = "#cf3a30"; ctx.beginPath(); ctx.arc(-9, -20, 15, 0, 7); ctx.arc(9, -20, 15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -18, 22, 18, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(2, -42); ctx.stroke(); ctx.fillStyle = "#4a9a3a"; ctx.beginPath(); ctx.ellipse(8, -40, 7, 3.5, -0.5, 0, 7); ctx.fill(); }
  ctx.restore();
}
function ba_gobelet(ctx, x, y, id, trous) {   // le gobelet : (x, y) = milieu du bord du haut ; un objet dedans
  ctx.save(); ctx.fillStyle = "rgba(244,244,236,.92)"; ctx.strokeStyle = "#7a6a58"; ctx.lineWidth = 3; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x - 38, y); ctx.lineTo(x + 38, y); ctx.lineTo(x + 28, y + 40); ctx.lineTo(x - 28, y + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#d8443a"; ctx.fillRect(x - 33, y + 28, 66, 5);
  if (trous) { ctx.fillStyle = "#2a1a0a"; ctx.beginPath(); ctx.arc(x - 30, y + 7, 3.5, 0, 7); ctx.arc(x + 30, y + 7, 3.5, 0, 7); ctx.fill(); }
  ctx.restore();
  if (id) ba_objet(ctx, id, x, y + 24);   // l'objet repose dans le gobelet et dépasse du bord, bien visible
}
// o : { theta (radians, positif = la droite descend), g, d (identifiants d'objets ou null), parties: { gobelets, ficelles }, sol (gobelets posés), marques }
function ba_balance(ctx, o) {
  const th = o.theta || 0, L = 110, PX = 165, PY = 46, BAR = 30, P = o.parties || { gobelets: true, ficelles: true };
  // la poignée et le crochet
  ctx.save(); ctx.fillStyle = "#8a8f94"; ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.fillRect(PX - 60, 8, 120, 9); ctx.strokeRect(PX - 60, 8, 120, 9);
  ctx.strokeStyle = "#555"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PX, 17); ctx.lineTo(PX, PY - 4); ctx.stroke();
  ctx.restore();
  // le cintre (tourne autour du crochet)
  ctx.save(); ctx.translate(PX, PY); ctx.rotate(th);
  ctx.strokeStyle = BOIS; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-L, BAR); ctx.lineTo(0, 0); ctx.lineTo(L, BAR); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "#c9894a"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  ctx.restore();
  const ex = s => ({ x: PX + Math.cos(th) * s * L - Math.sin(th) * BAR, y: PY + Math.sin(th) * s * L + Math.cos(th) * BAR });
  const E = [ex(-1), ex(1)], ids = [o.g, o.d];
  for (let k = 0; k < 2; k++) {
    const e = E[k];
    if (o.sol) { if (P.gobelets) ba_gobelet(ctx, k ? 255 : 75, 188, null, true); continue; }
    if (!P.gobelets) continue;
    const top = e.y + 62;
    if (P.ficelles) { ctx.strokeStyle = "#6a5a40"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x - 34, top); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + 34, top); ctx.stroke(); }
    ba_gobelet(ctx, e.x, top, ids[k]);
  }
  if (o.marques === "distance") {
    ctx.save(); ctx.strokeStyle = "#2a6ab0"; ctx.fillStyle = "#2a6ab0"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(PX - 110, 192); ctx.lineTo(PX - 110, 236); ctx.moveTo(PX, 192); ctx.lineTo(PX, 236); ctx.moveTo(PX + 110, 192); ctx.lineTo(PX + 110, 236); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(PX - 108, 214); ctx.lineTo(PX - 4, 214); ctx.moveTo(PX + 4, 214); ctx.lineTo(PX + 108, 214); ctx.stroke(); ctx.restore();
    ba_etiquette(ctx, "même distance", PX - 55, 208, 12); ba_etiquette(ctx, "même distance", PX + 55, 208, 12);
  }
  if (o.marques === "droite") {
    ctx.save(); ctx.strokeStyle = "#2a8a3a"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(30, PY + BAR); ctx.lineTo(300, PY + BAR); ctx.stroke(); ctx.restore();
    ba_etiquette(ctx, "droite quand elle est vide", PX, PY + 20, 13);
  }
}
function ba_dessinFab(cv, i) {
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H);
  if (i === 0) { ba_balance(ctx, { parties: {} }); ba_etiquette(ctx, "le cintre, accroché par le milieu", 165, 160); ba_etiquette(ctx, "à la poignée", 165, 178); }
  else if (i === 1) { ba_balance(ctx, { parties: { gobelets: true }, sol: true }); ba_etiquette(ctx, "deux gobelets identiques", 165, 248, 13); ba_etiquette(ctx, "deux trous percés par un adulte", 165, 140); }
  else if (i === 2) { ba_balance(ctx, { parties: { gobelets: true, ficelles: true } }); ba_etiquette(ctx, "ficelles de la même longueur", 165, 244, 13); }
  else if (i === 3) { ba_balance(ctx, { parties: { gobelets: true, ficelles: true }, marques: "distance" }); }
  else { ba_balance(ctx, { parties: { gobelets: true, ficelles: true }, marques: "droite" }); ba_etiquette(ctx, "vide : pas de penchement", 165, 244, 13); }
}
function ba_dessinEssai(cv, S) {
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H);
  ba_balance(ctx, { theta: S.theta, g: S.g, d: S.d, parties: { gobelets: true, ficelles: true } });
  ba_etiquette(ctx, PAR_ID[S.g].nom, 82, 246, 12); ba_etiquette(ctx, PAR_ID[S.d].nom, 248, 246, 12);
}
const IMG = {};
function ba_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = ba_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; const ctx = cv.getContext("2d"); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); ba_balance(ctx, { theta: -0.17, g: "pomme", d: "gland", parties: { gobelets: true, ficelles: true } }); return cv.toDataURL("image/png"); }) || "";
}
function ba_css() {
  if (document.getElementById("ba_css")) return;
  const s = document.createElement("style"); s.id = "ba_css";
  s.textContent = ".ba_cv{display:block;width:min(100%,360px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:" + FOND + "}" +
    "@media (max-height:450px){.ba_cv{width:auto;max-width:100%;max-height:46vh}}" +
    ".ba_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b0702a}" +
    ".ba_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.ba_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".ba_cy{flex-wrap:nowrap}.ba_cy .ba_val{flex:1 1 0;min-width:0;max-width:16em}.ba_val{font-weight:700;min-width:9em;text-align:center}.ba_li{margin:2px 0;padding:0;list-style:none;text-align:center}.ba_ordre{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}" +
    ".ba_ordre span{border:2px dashed #b0702a;border-radius:8px;padding:6px 8px;min-width:4em;text-align:center;font-weight:700;background:#fffdf5}";
  document.head.appendChild(s);
}

// ---------- la fenêtre (celle de l'atelier : voix, touches et « texte très grand » déjà gérés) ----------
let ST = null;     // fabrication : { i, retour, ok }
let ES = null;     // essai ou défi : { mode, pool, g, d, pred, theta, cible, jeton, anime, vus, ordre, serie }
let JET = 0;
function ba_stop() { JET++; if (ES) ES.anime = false; }
function ba_accueil(message) {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d) return;
  ba_css(); ST = null; ba_stop();
  const fab = ba_fabrique(d);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Une balance, c'est une barre et deux plateaux : le côté le plus lourd descend. Fabrique la tienne, puis compare des objets ! »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🛠️</span><div><b>Fabriquer la balance</b> " + (fab ? "<span class='ate_ok'>Fabriquée !</span>" : "") + "<div class='ate_s'>Cinq étapes, avec une petite question à chaque fois (on ne perd rien si on se trompe).</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>⚖️</span><div><b>Comparer deux objets</b><div class='ate_s'>" + (fab ? "On devine lequel est le plus lourd, puis on pose et on regarde pencher." : "À débloquer en fabriquant la balance.") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : ranger quatre objets</b> " + (ba_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>" + (fab ? "Du plus léger au plus lourd, en les comparant deux à deux." : "À débloquer en fabriquant la balance.") + "</div></div></div>";
  h += "<p class='ate_p'>Fabriquée : <b>" + (fab ? "oui" : "pas encore") + "</b> · pesées différentes : <b>" + Object.keys(d.paires).length + "</b> · défi du rangement : <b>" + (ba_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ba_nbVues(d) + " sur 4</b>" + (balanceComplet(ba_partie()) ? " · 🏆 Trophée « Bonne balance »" : "") + "</p>";
  const b = [
    { t: fab ? "Refaire la fabrication" : "Fabriquer la balance", cl: fab ? "" : "ate_v", f: () => ba_fab(0) },
    { t: "Comparer deux objets", cl: fab ? "ate_v" : "", off: !fab, f: () => ba_essai() },
    { t: "Défi : ranger quatre objets", cl: fab && !ba_num(d.defi) ? "ate_v" : "", off: !fab, f: () => ba_defi() },
    { t: "Les fiches", cl: "", f: () => ba_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("La balance à deux plateaux", h, b, (message || "") + " La balance à deux plateaux. Charlie : fabrique une balance avec un cintre et deux gobelets, puis compare des objets : le côté le plus lourd descend. " + SECURITE, { "1": () => ba_fab(0), "2": () => { if (fab) ba_essai(); }, "3": () => { if (fab) ba_defi(); }, "4": () => ba_fiches() });
}
function ba_fab(i) {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d) return;
  ba_css(); ba_stop();
  i = Math.max(0, Math.min(ETAPES.length - 1, i | 0));
  if (!ST || ST.i !== i) ST = { i, retour: "", ok: false };
  const E = ETAPES[i];
  let h = ST.retour && ST.ok ? "<p class='ate_dom ate_oui' role='status'>Bien joué ! " + esc(ST.retour) + "</p>" : "";
  h += "<p class='ate_p'><b>🛠️ Étape " + (i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</b></p>";
  h += "<canvas id='ba_cv' class='ba_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Étape " + (i + 1) + " : " + E.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(E.d) + "</p><p class='ate_p'><b>" + esc(E.q) + "</b></p>";
  if (ST.retour && !ST.ok) h += "<p class='ate_dom ate_no' role='status'>" + esc(ST.retour) + "</p>";
  const b = E.c.map((c, k) => ({ t: (k + 1) + ". " + c, cl: "ate_v", dans: true, f: () => ba_repondre(i, k) }));
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => ba_fab(i - 1) });
  b.push({ t: "La balance", cl: "ate_g", f: () => ba_accueil() });
  const tF = {}; E.c.forEach((c, k) => { tF[String(k + 1)] = () => ba_repondre(i, k); });
  o.fenetre("Fabriquer la balance : " + (i + 1) + " sur " + ETAPES.length, h, b, E.t + ". " + E.d + " " + E.q + " " + E.c.map((c, k) => (k + 1) + ". " + c).join(". ") + ". " + (ST.retour || ""), tF);
  setTimeout(() => { const cv = document.getElementById("ba_cv"); if (cv) ba_sauf(() => ba_dessinFab(cv, i)); }, 15);
}
function ba_repondre(i, k) {
  const E = ETAPES[i]; if (!E) return;
  if (k === E.b) {
    if (i === ETAPES.length - 1) return ba_finFab(E.e[k]);
    ST = { i: i + 1, retour: E.e[k], ok: true };
    return ba_fab(i + 1);
  }
  ST = { i, retour: "Pas tout à fait, ce n'est pas grave ! " + E.e[k] + " Essaie une autre réponse.", ok: false };
  ba_fab(i);
}
function ba_finFab(bravo) {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!ba_fabrique(d)) {
    d.fab = ba_jour(); ba_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    ba_sauf(() => ajouterAuJournal("J'ai fabriqué une balance à deux plateaux avec un cintre et deux gobelets à l'atelier de Charlie."));
    ba_sauf(() => sauver()); tro = ba_trophee();
  }
  ba_sauf(() => sonEffet("soin")); ST = null;
  let h = "<p class='ate_p'><b>⚖️ Ta balance est fabriquée !</b></p><canvas id='ba_cv' class='ba_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une balance faite d&#39;un cintre et de deux gobelets, le côté de la pomme descend'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + esc(bravo) + " " + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà fabriquée : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, on compare des objets !</p>";
  const b = [{ t: "Comparer deux objets", cl: "ate_v", f: () => ba_essai() }, { t: "La balance", cl: "ate_g", f: () => ba_accueil() }];
  o.fenetre("Balance fabriquée : bravo !", h, b, VOIX_OK + (rec ? rec : "") + "." + tro, { "1": () => ba_essai() });
  setTimeout(() => { const cv = document.getElementById("ba_cv"); if (cv) ba_sauf(() => { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); ba_balance(ctx, { theta: -0.17, g: "pomme", d: "gland", parties: { gobelets: true, ficelles: true } }); }); }, 15);
}

// ---------- la pesée (essai libre et défi) ----------
function ba_message(t) { const m = document.getElementById("ba_msg"); if (m) m.textContent = t; }
function ba_voir() { ba_sauf(() => { const c = document.getElementById(innerHeight > 450 ? "ba_cv" : "ba_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }   // sur téléphone, la réponse est au-dessus des boutons : on remonte pour la voir
function ba_peindre() { const cv = document.getElementById("ba_cv"); if (cv && ES) ba_sauf(() => ba_dessinEssai(cv, ES)); }
function ba_suivant(sens, cote) {   // change l'objet d'un plateau (jamais le même des deux côtés)
  if (!ES || ES.anime) return;
  const pool = ES.pool, autre = cote === "g" ? ES.d : ES.g;
  let k = pool.indexOf(ES[cote]);
  for (let n = 0; n < pool.length; n++) { k = (k + sens + pool.length) % pool.length; if (pool[k] !== autre) break; }
  ES[cote] = pool[k]; ES.pred = null; ES.theta = 0; ES.cible = 0;
  ba_maj(); ba_message(ES.mode === "defi" ? "Choisis deux objets et pèse-les." : "Devine : quel côté va descendre ?");
}
function ba_maj() {
  if (!ES) return;
  const g = id => document.getElementById(id); if (!g("ba_gn")) return;
  g("ba_gn").textContent = PAR_ID[ES.g].nom; g("ba_dn").textContent = PAR_ID[ES.d].nom;
  ["ba_gm", "ba_gp", "ba_dm", "ba_dp"].forEach(id => { g(id).disabled = !!ES.anime; });
  if (ES.mode === "essai") { ["ba_p1", "ba_p2", "ba_p3"].forEach(id => { g(id).disabled = !!ES.anime; }); }
  else {
    g("ba_peser").disabled = !!ES.anime;
    g("ba_vus").innerHTML = ES.vus.length ? ES.vus.map(v => "<li class='ba_li'>" + esc(v) + "</li>").join("") : "<li class='ba_li'><i>Rien encore : pèse deux objets.</i></li>";
    g("ba_ordre").innerHTML = [0, 1, 2, 3].map(k => "<span>" + (k + 1) + ". " + (ES.ordre[k] ? esc(PAR_ID[ES.ordre[k]].nom) : "…") + "</span>").join("");
    ES.pool.forEach(id => { const b = g("ba_c_" + id); if (b) b.disabled = ES.ordre.indexOf(id) >= 0; });
    g("ba_eff").disabled = !ES.ordre.length; g("ba_ver").disabled = ES.ordre.length < 4;
  }
  ba_peindre();
}
function ba_poser(fin) {   // le fléau penche vers sa cible (immédiat si « réduire les animations »)
  const jeton = ++JET; ES.jeton = jeton; ES.cible = ba_angle(ES.g, ES.d);
  if (ba_reduit()) { ES.theta = ES.cible; ES.anime = false; fin(); ba_maj(); return; }
  ES.anime = true; ES.theta = 0; ba_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !document.getElementById("ba_cv")) return;
    const s = (now - t0) / 1000;
    if (s >= 1.7) { ES.theta = ES.cible; ES.anime = false; ba_peindre(); fin(); ba_maj(); return; }
    ES.theta = Math.max(-MAXA, Math.min(MAXA, ES.cible * (1 - Math.exp(-3.2 * s) * Math.cos(9 * s))));
    ba_peindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function ba_resume(g, d) {   // phrase vraie sur le résultat, sans accord de genre
  const A = PAR_ID[g], B = PAR_ID[d], c = ba_comp(g, d);
  if (c === 0) return "La balance reste droite : les deux côtés ont presque la même masse (" + A.val + " et " + B.val + "). C'est l'équilibre.";
  return "Le côté " + (c > 0 ? "gauche (" + A.le + ")" : "droit (" + B.le + ")") + " descend : c'est le côté le plus lourd. " + ba_cap(A.le) + " : " + A.val + ". " + ba_cap(B.le) + " : " + B.val + ".";
}
function ba_enregistrer(g, d, d0) {   // retient la paire ; renvoie vrai si c'est la première fois
  const k = ba_cle(g, d), neuf = !d0.paires[k]; d0.paires[k] = 1; return neuf;
}
function ba_essai() {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d || !ba_fabrique(d)) return;
  ba_css(); ba_stop();
  ES = { mode: "essai", pool: OBJ.map(x => x.id), g: "pomme", d: "gland", pred: null, theta: 0, cible: 0, jeton: 0, anime: false, vus: [], ordre: [] };
  let h = "<p class='ate_p'><b>⚖️ Comparer deux objets</b> : choisis un objet pour chaque plateau, devine lequel est le plus lourd, puis regarde pencher la balance. Se tromper ne coûte rien.</p>";
  h += "<canvas id='ba_cv' class='ba_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une balance à deux plateaux avec un objet dans chaque gobelet'></canvas>";
  h += "<p class='ate_dom' id='ba_msg' role='status' aria-live='polite'>Devine : quel côté va descendre ?</p>";
  h += "<div class='ba_rg ba_cy' role='group' aria-label='Objet du plateau de gauche'><button type='button' class='ate_b' id='ba_gm' aria-label='Objet précédent à gauche'>‹</button><span class='ba_val' id='ba_gn' aria-live='polite'></span><button type='button' class='ate_b' id='ba_gp' aria-label='Objet suivant à gauche'>›</button></div>";
  h += "<div class='ba_rg ba_cy' role='group' aria-label='Objet du plateau de droite'><button type='button' class='ate_b' id='ba_dm' aria-label='Objet précédent à droite'>‹</button><span class='ba_val' id='ba_dn' aria-live='polite'></span><button type='button' class='ate_b' id='ba_dp' aria-label='Objet suivant à droite'>›</button></div>";
  h += "<p class='ate_p'><b>Quel côté va descendre ?</b></p>";
  h += "<div class='ba_rg'><button type='button' class='ate_b ate_v' id='ba_p1'>1. Le côté gauche</button><button type='button' class='ate_b ate_v' id='ba_p2'>2. Le côté droit</button><button type='button' class='ate_b ate_v' id='ba_p3'>3. Aucun : pareil</button></div>";
  const b = [{ t: "Défi : ranger quatre objets", cl: "", f: () => ba_defi() }, { t: "Les fiches", cl: "", f: () => ba_fiches() }, { t: "La balance", cl: "ate_g", f: () => ba_accueil() }];
  o.fenetre("Comparer deux objets", h, b, "Comparer deux objets. Choisis un objet pour chaque plateau, devine lequel est le plus lourd : 1 le côté gauche, 2 le côté droit, 3 pareil. Puis regarde pencher la balance.", { "1": () => ba_pred("g"), "2": () => ba_pred("d"), "3": () => ba_pred("e") });
  const g = id => document.getElementById(id);
  g("ba_gm").addEventListener("click", () => ba_suivant(-1, "g")); g("ba_gp").addEventListener("click", () => ba_suivant(1, "g"));
  g("ba_dm").addEventListener("click", () => ba_suivant(-1, "d")); g("ba_dp").addEventListener("click", () => ba_suivant(1, "d"));
  g("ba_p1").addEventListener("click", () => ba_pred("g")); g("ba_p2").addEventListener("click", () => ba_pred("d")); g("ba_p3").addEventListener("click", () => ba_pred("e"));
  ba_maj();
}
function ba_pred(choix) {
  const dn = ba_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  ES.pred = choix; const gg = ES.g, dd = ES.d;
  ba_message("Tu as deviné. Voyons ce que fait la balance...");
  ba_poser(() => {
    const c = ba_comp(gg, dd), vrai = c > 0 ? "g" : c < 0 ? "d" : "e", ok = choix === vrai, neuf = ba_enregistrer(gg, dd, dn);
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + ba_resume(gg, dd);
    if (neuf) { dn.essais++; if (ok) dn.bons++; }
    const sur = ba_cle(gg, dd) === ba_cle(SURPRISE[0], SURPRISE[1]);
    if (sur) { msg += " Surprise : " + PAR_ID["gros-bouchon"].le + " est plus gros, mais plus léger que " + PAR_ID["caillou"].le + " : le liège est rempli de petites poches d'air."; if (!ba_num(dn.surprise)) dn.surprise = ba_jour(); }
    ba_sauf(() => sauver());
    ba_message(msg);
    const cv = document.getElementById("ba_cv"); if (cv) cv.setAttribute("aria-label", c ? "Le côté " + (c > 0 ? "gauche" : "droit") + " de la balance descend" : "La balance est droite : équilibre");
    ba_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    ba_sauf(() => sonEffet(ok ? "soin" : "clic")); ba_voir();
  });
}

// ---------- le défi : ranger quatre objets ----------
function ba_defi() {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d || !ba_fabrique(d)) return;
  ba_css(); ba_stop();
  const serie = SERIES[d.tour % SERIES.length].slice();
  const m = [serie[2], serie[0], serie[3], serie[1]];   // l'ordre affiché n'est pas l'ordre des masses
  ES = { mode: "defi", pool: m, serie, g: m[0], d: m[1], pred: null, theta: 0, cible: 0, jeton: 0, anime: false, vus: [], ordre: [], pesees: {} };
  let h = "<p class='ate_p'><b>🏅 Défi : ranger quatre objets</b> du plus léger au plus lourd. Compare-les deux à deux avec la balance (au moins trois pesées), puis range-les.</p>";
  h += "<canvas id='ba_cv' class='ba_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une balance à deux plateaux avec un objet dans chaque gobelet'></canvas>";
  h += "<p class='ate_dom' id='ba_msg' role='status' aria-live='polite'>Choisis deux objets et pèse-les.</p>";
  h += "<div class='ba_rg ba_cy' role='group' aria-label='Objet du plateau de gauche'><button type='button' class='ate_b' id='ba_gm' aria-label='Objet précédent à gauche'>‹</button><span class='ba_val' id='ba_gn' aria-live='polite'></span><button type='button' class='ate_b' id='ba_gp' aria-label='Objet suivant à gauche'>›</button></div>";
  h += "<div class='ba_rg ba_cy' role='group' aria-label='Objet du plateau de droite'><button type='button' class='ate_b' id='ba_dm' aria-label='Objet précédent à droite'>‹</button><span class='ba_val' id='ba_dn' aria-live='polite'></span><button type='button' class='ate_b' id='ba_dp' aria-label='Objet suivant à droite'>›</button></div>";
  h += "<div class='ba_rg'><button type='button' class='ate_b ate_v' id='ba_peser'>Peser ces deux objets</button></div>";
  h += "<p class='ate_p'><b>Ce que tu as vu :</b></p><ul id='ba_vus' style='margin:0;padding:0'></ul>";
  h += "<p class='ate_p'><b>Ton rangement, du plus léger au plus lourd :</b> touche les objets dans l'ordre.</p><div class='ba_ordre' id='ba_ordre' aria-live='polite'></div>";
  h += "<div class='ba_rg' role='group' aria-label='Les quatre objets'>" + m.map(id => "<button type='button' class='ate_b' id='ba_c_" + id + "'>" + esc(PAR_ID[id].nom) + "</button>").join("") + "</div>";
  h += "<div class='ba_rg'><button type='button' class='ate_b' id='ba_eff'>Effacer le rangement</button><button type='button' class='ate_b ate_v' id='ba_ver'>Vérifier mon rangement</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => ba_fiches() }, { t: "La balance", cl: "ate_g", f: () => ba_accueil() }];
  o.fenetre("Défi : ranger quatre objets", h, b, "Défi : ranger quatre objets du plus léger au plus lourd. Compare-les deux à deux avec la balance, puis touche les objets dans l'ordre, du plus léger au plus lourd.", { "1": () => ba_peser() });
  const g = id => document.getElementById(id);
  g("ba_gm").addEventListener("click", () => ba_suivant(-1, "g")); g("ba_gp").addEventListener("click", () => ba_suivant(1, "g"));
  g("ba_dm").addEventListener("click", () => ba_suivant(-1, "d")); g("ba_dp").addEventListener("click", () => ba_suivant(1, "d"));
  g("ba_peser").addEventListener("click", () => ba_peser());
  m.forEach(id => g("ba_c_" + id).addEventListener("click", () => { if (ES && ES.mode === "defi" && ES.ordre.length < 4 && ES.ordre.indexOf(id) < 0) { ES.ordre.push(id); ba_maj(); } }));
  g("ba_eff").addEventListener("click", () => { if (ES) { ES.ordre = []; ba_maj(); ba_message("Rangement effacé. Tu peux peser encore ou recommencer."); } });
  g("ba_ver").addEventListener("click", () => ba_verifier());
  ba_maj();
}
function ba_peser() {
  const dn = ba_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || !dn) return;
  const gg = ES.g, dd = ES.d; ba_message("Voyons ce que fait la balance...");
  ba_poser(() => {
    const c = ba_comp(gg, dd), A = PAR_ID[gg], B = PAR_ID[dd];
    ba_enregistrer(gg, dd, dn); ES.pesees[ba_cle(gg, dd)] = 1;
    const ligne = ba_cap(c > 0 ? B.le : A.le) + " pèse moins que " + (c > 0 ? A.le : B.le) + ".";
    if (ES.vus.indexOf(ligne) < 0) ES.vus.push(ligne);
    const sur = ba_cle(gg, dd) === ba_cle(SURPRISE[0], SURPRISE[1]);
    if (sur && !ba_num(dn.surprise)) dn.surprise = ba_jour();
    ba_sauf(() => sauver());
    ba_message("Le côté " + (c > 0 ? "gauche (" + A.le + ")" : "droit (" + B.le + ")") + " descend : il est plus lourd." + (sur ? " Surprise : le plus gros n'est pas le plus lourd !" : ""));
    const cv = document.getElementById("ba_cv"); if (cv) cv.setAttribute("aria-label", "Le côté " + (c > 0 ? "gauche" : "droit") + " de la balance descend");
    ba_voir();
  });
}
function ba_verifier() {
  const dn = ba_donnees(); if (!ES || ES.mode !== "defi" || ES.ordre.length < 4 || !dn) return;
  if (Object.keys(ES.pesees).length < 3) { ba_message("Compare d'abord au moins trois paires d'objets avec la balance : c'est elle qui sait !"); ba_voir(); return; }
  const bon = ES.serie.slice().sort((a, b) => PAR_ID[a].m - PAR_ID[b].m);
  const ok = bon.every((id, k) => id === ES.ordre[k]);
  if (!ok) { ba_message("Pas encore, mais ce n'est pas grave ! Regarde ce que tu as vu : chaque objet doit être plus léger que celui d'après. Efface le rangement et réessaie, ou pèse d'autres paires."); ba_voir(); return; }
  const detail = bon.map(id => PAR_ID[id].nom + " (" + PAR_ID[id].val + ")").join(", ");
  let rec = "";
  if (!ba_num(dn.defi)) { dn.defi = ba_jour(); ba_donner(PIECES_DEFI); ba_sauf(() => ajouterAuJournal("J'ai rangé quatre objets du plus léger au plus lourd avec ma balance à l'atelier.")); ba_sauf(() => sauver()); rec = " Tu gagnes " + PIECES_DEFI + " pièces !" + ba_trophee(); }
  const msg = "Bravo, bien rangé ! Du plus léger au plus lourd : " + detail + "." + rec;
  ba_message(msg); ba_voir(); ba_sauf(() => sonEffet("soin")); ba_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  const o = ba_ou(), r = document.getElementById("ba_ver");
  if (r) { r.textContent = "Une autre série"; r.disabled = false; r.onclick = () => { dn.tour++; ba_sauf(() => sauver()); ba_defi(); }; }
  void o;
}

// ---------- les fiches ----------
function ba_fiches(id) {
  const o = ba_ou(), d = ba_donnees(); if (!o || !d) return;
  ba_css(); ba_stop();
  if (!id) {
    let h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + ba_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => ba_fiches(k) }));
    b.push({ t: "La balance", cl: "ate_g", f: () => ba_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => ba_fiches(k); });
    return o.fenetre("Les fiches de la balance", h, b, "Les fiches de la balance. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; ba_donner(PIECES_FICHE); ba_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + ba_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>";
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => ba_fiches() }, { t: "La balance", cl: "ate_g", f: () => ba_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => ba_fiches() });
}
function balanceOuvrir() { ba_accueil(); }

// ---------- l'onglet « Balance » du carnet ----------
function balanceHtml() {
  const d = ba_donnees();
  let h = "<div id='ba_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>⚖️ La balance</h3><button type='button' class='k_btn' onclick='balanceEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La balance apparaît quand une partie est lancée.</p></div>";
  ba_css();
  h += "<p>À l'atelier de Charlie, tu fabriques une balance avec un cintre et deux gobelets, puis tu compares des objets : le côté le plus lourd descend. Fabriquée : <b>" + (ba_fabrique(d) ? "oui" : "pas encore") + "</b> · pesées différentes : <b>" + Object.keys(d.paires).length + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · défi du rangement : <b>" + (ba_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ba_nbVues(d) + " sur 4</b>" + (balanceComplet(ba_partie()) ? " · 🏆 Trophée « Bonne balance »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  if (ba_fabrique(d)) { const im = ba_image(); if (im) h += "<img class='ba_im' alt='Une balance faite d&#39;un cintre et de deux gobelets : le côté de la pomme descend' src='" + im + "'>"; }
  const vus = {}; Object.keys(d.paires).forEach(k => k.split("|").forEach(x => { vus[x] = 1; }));
  const L = OBJ.filter(x => vus[x.id]);
  if (L.length) h += "<p><b>Des objets que tu as pesés (masses environ) :</b></p><ul style='margin:0 0 6px;padding-left:20px'>" + L.map(x => "<li>" + esc(x.nom) + " : " + esc(x.val) + "</li>").join("") + "</ul>";
  if (ba_num(d.surprise)) h += "<p><b>Surprise :</b> un gros bouchon de liège est plus léger qu'un petit caillou.</p>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function balanceEcouter() { ba_sauf(() => { const el = document.getElementById("ba_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "balance" }); }); }

function balanceEssais() {
  return { donnees: ba_donnees, accueil: ba_accueil, fab: ba_fab, repondre: ba_repondre, essai: ba_essai, defi: ba_defi, fiches: ba_fiches, etat: () => ES, objets: OBJ, series: SERIES, comp: ba_comp, angle: ba_angle,
    html: balanceHtml, pred: ba_pred, peser: ba_peser, verifier: ba_verifier };
}
window.balanceOuvrir = balanceOuvrir; window.balanceHtml = balanceHtml; window.balanceEcouter = balanceEcouter; window.balanceComplet = balanceComplet; window.balanceEssais = balanceEssais;
ba_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("balance", "Balance", balanceHtml, "village"); });
})();
