// sablier.js : LE SABLIER (A-FAIRE section 39, Codeur 178).
// Dans la fenêtre de l'atelier de Charlie : on fabrique un vrai sablier avec deux bouteilles en plastique (questions sans pénalité, le bouchon est percé par un adulte),
//   on l'essaie (animation canvas 2D : le tas du haut baisse, le tas du bas monte en cône, une aiguille tourne à côté),
//   puis le défi : choisir la quantité de sable (et la taille du trou) pour que ça dure environ une minute. Une aiguille de vraie minute tourne à côté ;
//   le bouton « Plus vite » fait avancer le sablier ET l'aiguille ensemble (dix fois plus vite) : ils restent toujours au même rythme.
//   Usage : deux minutes pour se brosser les dents (durée conseillée en général par les dentistes).
// La physique : un sablier de sable sec coule à peu près à débit constant (les grains s'appuient les uns sur les autres et sur les parois : le sable du dessus ne pousse presque pas sur le trou),
//   donc plus de sable = plus long ; un trou plus large = beaucoup plus vite (le débit grandit environ comme la largeur à la puissance 2,5). Dans le jeu : débit = 0,5 g/s x (largeur / 3 mm)^2,5.
//   Un vrai sablier varie un peu (humidité, grains, trou) : ici le débit est parfait, c'est une simplification dite dans les fiches.
// INTERFACE (globales) : sablierOuvrir() ; sablierHtml() / sablierEcouter() : onglet du carnet ; sablierComplet(partie) : trophée ; sablierEssais()
// DONNÉES : partie.sablier = { v, fab: jour, defi: jour, vues: { coule, regle, mesure : 1 }, dents: nombre }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 8, PIECES_DEFI = 10, PIECES_FICHE = 2;
const SECURITE = "Dans l'histoire, un adulte perce le trou des bouchons avec un outil fait pour ça : on ne perce jamais seul. Le sable reste dans les bouteilles fermées, loin des yeux et de la bouche.";
const W = 330, H = 252, FOND = "#f6efdc", SABLE = "#e0b862", SABLE2 = "#c89a40", VERRE = "#4f86a8", BOUCHON = "#b0702a";
const TROUS = [{ id: "petit", nom: "Petit trou", mm: 2 }, { id: "moyen", nom: "Trou moyen", mm: 3 }, { id: "grand", nom: "Grand trou", mm: 4 }];
const Q_MIN = 5, Q_MAX = 130, Q_PAS = 5, REMPLI = 220, TAN = 0.65, VITE = 10;
const MIN_OK = 50, MAX_OK = 70;
const DEBIT = mm => 0.5 * Math.pow(mm / 3, 2.5);   // grammes par seconde
const IDS_FICHES = ["coule", "regle", "mesure"];

const ETAPES = [
  { t: "Deux bouteilles", d: "Prends deux petites bouteilles en plastique, vides, propres et identiques, avec leurs bouchons.",
    q: "Pourquoi prendre deux bouteilles identiques ?",
    c: ["Pour que tout le sable du haut tienne dans celle du bas", "Parce que c'est plus joli", "Pour que le sable coule plus vite"], b: 0,
    e: ["Oui ! Quand tout le sable est descendu, il doit tenir dans la bouteille du bas.", "C'est joli, mais ce n'est pas la raison : il faut que tout le sable du haut tienne dans celle du bas.", "Non : la vitesse dépend surtout du trou, pas de la taille des bouteilles."] },
  { t: "Le bouchon percé", d: "On colle les deux bouchons face à face et un adulte perce le même petit trou dans les deux, d'environ 3 millimètres de large.",
    q: "Qui perce le trou dans le bouchon ?",
    c: ["Un adulte, avec un outil fait pour ça", "Moi, avec un couteau", "Personne : on laisse le bouchon fermé"], b: 0,
    e: ["Oui ! Percer demande un outil pointu : c'est un adulte qui le fait.", "Surtout pas : un couteau peut glisser et blesser. C'est un adulte qui perce, avec le bon outil.", "Sans trou, le sable ne pourrait pas passer d'une bouteille à l'autre. Il faut un trou, percé par un adulte."] },
  { t: "Le sable", d: "Il faut du sable bien sec, tamisé pour enlever les cailloux et les gros grains. Quelques cuillères suffisent.",
    q: "Pourquoi du sable sec et tamisé ?",
    c: ["Mouillé, il fait des paquets et reste coincé dans le trou", "Pour qu'il brille davantage", "Parce qu'il est plus lourd quand il est sec"], b: 0,
    e: ["Oui ! Les grains secs glissent un par un ; un gros caillou ou un paquet boucherait le trou.", "Non, ce n'est pas pour briller : des grains secs et petits passent un par un dans le trou.", "C'est le contraire : le sable mouillé est plus lourd, mais il colle en paquets qui bouchent le trou."] },
  { t: "Fermer le sablier", d: "On met le sable dans une bouteille (jamais jusqu'en haut), on visse les bouchons face à face et on entoure bien avec du ruban adhésif solide.",
    q: "À quoi sert le ruban adhésif ?",
    c: ["À tenir les bouchons ensemble et à garder le sable dedans", "À faire couler le sable plus vite", "À décorer le sablier"], b: 0,
    e: ["Oui ! Sans ruban, les bouteilles se sépareraient et le sable se répandrait.", "Non : la vitesse ne dépend que de la largeur du trou. Le ruban tient les bouchons ensemble.", "On peut décorer, mais le vrai travail du ruban est de tenir les bouchons ensemble."] },
  { t: "On le retourne", d: "On retourne le sablier : la bouteille pleine est en haut et le sable coule par le petit trou, un grain après l'autre.",
    q: "Que se passe-t-il quand tout le sable est en bas ?",
    c: ["Il s'arrête : on peut retourner le sablier pour recommencer", "Le sable remonte tout seul", "Le sablier est cassé pour toujours"], b: 0,
    e: ["Oui ! Le sable tombe vers le bas à cause de la pesanteur ; quand il a fini, on retourne le sablier.", "Non : le sable ne remonte jamais tout seul. C'est nous qui retournons le sablier.", "Pas du tout : il suffit de le retourner et ça recommence."] }
];
const FICHES = {
  coule: { nom: "Pourquoi le sable coule presque toujours pareil", ico: "⏳",
    t: "Dans un sablier, le sable coule à peu près à la même vitesse du début à la fin, même quand il en reste peu en haut. Les grains s'appuient les uns sur les autres et sur les parois de la bouteille : le sable du dessus ne pèse presque pas sur le trou. Avec de l'eau, ce serait différent : elle coule plus vite quand il y en a beaucoup. Comme le sable coule régulièrement, on peut s'en servir pour mesurer un temps." },
  regle: { nom: "Plus de sable, un trou plus large", ico: "⚖️",
    t: "Plus il y a de sable, plus le sablier dure longtemps : deux fois plus de sable, à peu près deux fois plus de temps. Un trou plus large laisse passer beaucoup plus de sable à la fois : le sablier dure moins longtemps. Attention : si le trou est trop petit par rapport aux grains, ils se bloquent. Dans le jeu, le sable coule parfaitement ; avec un vrai sablier, c'est un peu moins régulier." },
  mesure: { nom: "Mesurer le temps autrefois", ico: "🕰️",
    t: "Depuis très longtemps, on a utilisé des sabliers pour mesurer des durées courtes, par exemple sur des bateaux ou pour limiter un temps de parole. Un sablier n'est pas parfait : l'humidité, la forme du trou et les grains changent un peu sa durée. Aujourd'hui, les horloges sont plus précises, mais un sablier a un avantage : on voit le temps passer. C'est pratique pour se brosser les dents pendant deux minutes, matin et soir." }
};
const VOIX_OK = "Bravo, ton sablier est fabriqué !";

// ---------- petits outils ----------
function sb_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function sb_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function sb_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function sb_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function sb_ou() { return window.atelierOutils || null; }
function sb_jour() { const a = sb_amb(); return a && sb_num(a.jour) ? Math.floor(a.jour) : 0; }
function sb_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function sb_donner(n) { const p = sb_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; sb_sauf(() => majEquipe()); sb_sauf(() => sonEffet("piece")); } }
function sb_trophee() {
  let tro = ""; const p = sb_partie();
  sb_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function sb_donnees() {
  const p = sb_partie(); if (!p) return null;
  let d = p.sablier;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.sablier = {};
  d.v = 1;
  if (!(sb_num(d.fab) && d.fab >= 0)) delete d.fab; else d.fab = Math.min(99999, Math.floor(d.fab));
  if (!(sb_num(d.defi) && d.defi >= 0)) delete d.defi; else d.defi = Math.min(99999, Math.floor(d.defi));
  d.dents = sb_num(d.dents) ? Math.max(0, Math.min(99999, Math.floor(d.dents))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function sb_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function sb_fabrique(d) { return !!d && sb_num(d.fab); }
function sablierComplet(p) { try { const d = p && p.sablier; return !!d && sb_num(d.fab) && d.fab >= 0 && sb_num(d.defi) && d.defi >= 0 && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }
function sb_debit(i) { return DEBIT(TROUS[Math.max(0, Math.min(2, i | 0))].mm); }
function sb_duree(q, i) { return q / sb_debit(i); }
function sb_qPour(sec, i) { return Math.max(Q_MIN, Math.min(Q_MAX, Math.round(sec * sb_debit(i) / Q_PAS) * Q_PAS)); }
function sb_sec(s) { s = Math.round(s); return s >= 60 ? Math.floor(s / 60) + " min" + (s % 60 ? " " + (s % 60) + " s" : "") : s + " s"; }

// ---------- le dessin ----------
// Géométrie (le sablier est centré en x = 0, le haut est la bouteille 1, le bas son image dans un miroir autour de y = 126)
const HW = 37, Y0 = 33, Y1 = 88, YN = 114, HN = 5;
function largeurHaut(y) { return y <= Y1 ? HW : HW + (HN - HW) * (y - Y1) / (YN - Y1); }
function surfaceHaut(niveau) {   // surface (aire) du sable situé sous le niveau y dans la bouteille du haut
  let a = 0; const n = 40, h = (YN - niveau) / n;
  for (let k = 0; k < n; k++) a += 2 * largeurHaut(niveau + (k + 0.5) * h) * h;
  return a;
}
const A_TOT = surfaceHaut(Y0);
function niveauHaut(aire) {   // y de la surface du sable pour une aire donnée
  let lo = Y0, hi = YN;
  for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (surfaceHaut(m) > aire) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function tasBas(aire) {   // le tas du bas : cône (angle de repos) puis couche ; renvoie l'ordonnée du sommet et les points du polygone (y du bas = 252 - ...)
  const base = H - Y0;   // sol de la bouteille du bas (219)
  const A0 = HW * 2 * (HW * TAN) / 2;
  if (aire <= 0) return null;
  if (aire <= A0) { const h = Math.sqrt(aire * TAN), r = h / TAN; return [[-r, base], [0, base - h], [r, base]]; }
  const e = (aire - A0) / (2 * HW), h0 = HW * TAN;
  return [[-HW, base], [-HW, base - e], [0, base - e - h0], [HW, base - e], [HW, base]];
}
function sb_bouteille(ctx, haut) {   // le verre d'une bouteille (le haut ; le bas est dessiné par un miroir)
  ctx.beginPath(); ctx.moveTo(-40, 30); ctx.lineTo(40, 30); ctx.lineTo(40, Y1); ctx.lineTo(8, YN); ctx.lineTo(8, 116); ctx.lineTo(-8, 116); ctx.lineTo(-8, YN); ctx.lineTo(-40, Y1); ctx.closePath();
}
function sb_inter(ctx) {   // l'intérieur de la bouteille du haut
  ctx.beginPath(); ctx.moveTo(-HW, Y0); ctx.lineTo(HW, Y0); ctx.lineTo(HW, Y1); ctx.lineTo(HN, YN); ctx.lineTo(-HN, YN); ctx.lineTo(-HW, Y1); ctx.closePath();
}
function sb_grains(ctx, x0, y0, x1, y1, graine) {   // quelques points plus foncés pour que le sable ressemble à du sable
  ctx.fillStyle = SABLE2;
  let g = graine * 13 + 7;
  for (let k = 0; k < 46; k++) { g = (g * 1103515245 + 12345) & 0x7fffffff; const x = x0 + (g % 1000) / 1000 * (x1 - x0); g = (g * 1103515245 + 12345) & 0x7fffffff; const y = y0 + (g % 1000) / 1000 * (y1 - y0); ctx.fillRect(x, y, 1.6, 1.6); }
}
// o : { ox (centre x), gap (écart entre les deux bouteilles), fillTop (0 à 1 : part du sable encore en haut, 1 = tout), q (quantité en g), coule (bool), t (secondes, pour les grains), bouchon: 0 rien / 1 trou, ruban (bool) }
function sb_sablier(ctx, o) {
  const fill = Math.max(0, Math.min(1, o.q / REMPLI)), reste = Math.max(0, Math.min(1, o.hautFrac == null ? 1 : o.hautFrac)), gap = o.gap || 0;
  const aireH = fill * reste * A_TOT, aireB = fill * (1 - reste) * A_TOT;
  ctx.save(); ctx.translate(o.ox, 0);
  // bouteille du haut
  ctx.save(); ctx.translate(0, -gap / 2);
  if (aireH > 1) {
    ctx.save(); sb_inter(ctx); ctx.clip();
    const y = niveauHaut(aireH);
    ctx.fillStyle = SABLE; ctx.beginPath(); ctx.rect(-HW - 2, y, 2 * HW + 4, YN - y + 2);
    ctx.fill();
    if (o.coule && reste > 0.002) {   // petit creux en entonnoir au milieu de la surface
      ctx.fillStyle = "rgba(160,200,225,.35)"; ctx.beginPath(); ctx.moveTo(-9, y - 1); ctx.lineTo(0, y + 7); ctx.lineTo(9, y - 1); ctx.closePath(); ctx.fill();
    }
    sb_grains(ctx, -HW, y, HW, YN, 1);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(190,225,242,.28)"; sb_bouteille(ctx); ctx.fill(); ctx.strokeStyle = VERRE; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
  ctx.fillStyle = BOUCHON; ctx.fillRect(-14, 116, 28, 9);
  if (o.bouchon) { ctx.fillStyle = "#2a1a0a"; ctx.fillRect(-3, 116, 6, 9); }
  ctx.restore();
  // bouteille du bas (le miroir de celle du haut)
  ctx.save(); ctx.translate(0, gap / 2);
  ctx.save(); ctx.translate(0, H); ctx.scale(1, -1);
  ctx.fillStyle = "rgba(190,225,242,.28)"; sb_bouteille(ctx); ctx.fill(); ctx.strokeStyle = VERRE; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = BOUCHON; ctx.fillRect(-14, 116, 28, 9);
  if (o.bouchon) { ctx.fillStyle = "#2a1a0a"; ctx.fillRect(-3, 116, 6, 9); }
  ctx.restore();
  const tas = tasBas(aireB);
  if (tas) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(-HW, H - Y0); ctx.lineTo(HW, H - Y0); ctx.lineTo(HW, H - Y1); ctx.lineTo(HN, H - YN); ctx.lineTo(-HN, H - YN); ctx.lineTo(-HW, H - Y1); ctx.closePath(); ctx.clip();
    ctx.fillStyle = SABLE; ctx.beginPath(); tas.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.clip();
    const sommet = Math.min.apply(null, tas.map(p => p[1])); sb_grains(ctx, -HW, sommet, HW, H - Y0, 2);
    ctx.restore();
  }
  if (o.coule && reste > 0.002) {   // le filet de sable qui tombe
    const bas = tas ? Math.min.apply(null, tas.map(p => p[1])) : H - Y0;
    ctx.strokeStyle = SABLE; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 125); ctx.lineTo(0, bas); ctx.stroke();
    if (!o.fixe) { ctx.fillStyle = SABLE2; const dec = ((o.t || 0) * 70) % 9; for (let y = 128 + dec; y < bas - 2; y += 9) ctx.fillRect(-1.2, y, 2.4, 2.4); }
  }
  ctx.restore();
  if (o.ruban) { ctx.fillStyle = "rgba(205,205,205,.95)"; ctx.fillRect(-16, 114, 32, 24); ctx.strokeStyle = "#8a8a8a"; ctx.lineWidth = 1; ctx.strokeRect(-16, 114, 32, 24); }
  ctx.restore();
}
function sb_horloge(ctx, cx, cy, r, t, tour) {   // une aiguille qui fait un tour en « tour » secondes
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#5b4630"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  const frac = (t % tour) / tour;
  ctx.fillStyle = "rgba(216,68,58,.14)"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 6, -Math.PI / 2, -Math.PI / 2 + frac * 2 * Math.PI); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5b4630"; ctx.fillStyle = "#3a2a1a"; ctx.font = "bold 15px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 - Math.PI / 2; ctx.lineWidth = k % 3 ? 2 : 3.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)); ctx.lineTo(Math.cos(a) * (r - (k % 3 ? 10 : 14)), Math.sin(a) * (r - (k % 3 ? 10 : 14))); ctx.stroke(); }
  [["60", 0], ["15", 1], ["30", 2], ["45", 3]].forEach(z => { const a = z[1] * Math.PI / 2 - Math.PI / 2; ctx.fillText(z[0], Math.cos(a) * (r - 27), Math.sin(a) * (r - 27)); });
  const a = frac * 2 * Math.PI - Math.PI / 2;
  ctx.strokeStyle = "#d8443a"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 10, -Math.sin(a) * 10); ctx.lineTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14)); ctx.stroke();
  ctx.fillStyle = "#d8443a"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  ctx.restore();
}
function sb_etiquette(ctx, txt, x, y) { ctx.save(); ctx.font = "bold 14px system-ui,sans-serif"; ctx.fillStyle = "#3a2a1a"; ctx.textAlign = "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function sb_fond(ctx) { ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); }
function sb_dessinFab(cv, i) {   // l'étape i de la fabrication
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); sb_fond(ctx);
  ctx.save(); ctx.translate(0, 8); ctx.scale(0.88, 0.88);
  if (i <= 2) {
    sb_sablier(ctx, { ox: 105, gap: 44, q: 0, hautFrac: 1, bouchon: i >= 1 });
    ctx.restore();
    if (i === 1) { sb_etiquette(ctx, "trou d'environ 3 mm", 105, 246); sb_etiquette(ctx, "percé par un adulte", 250, 130); }
    if (i === 0) sb_etiquette(ctx, "deux bouteilles identiques", 105, 246);
    if (i === 2) {   // un bol de sable sec
      ctx.fillStyle = SABLE; ctx.beginPath(); ctx.moveTo(215, 170); ctx.quadraticCurveTo(250, 130, 285, 170); ctx.closePath(); ctx.fill(); sb_grains(ctx, 222, 150, 278, 170, 3);
      ctx.fillStyle = "#c9b79a"; ctx.strokeStyle = "#7a6648"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(200, 168); ctx.lineTo(300, 168); ctx.quadraticCurveTo(295, 210, 250, 210); ctx.quadraticCurveTo(205, 210, 200, 168); ctx.closePath(); ctx.fill(); ctx.stroke();
      sb_etiquette(ctx, "sable sec et tamisé", 250, 232);
    }
  } else {
    sb_sablier(ctx, { ox: 165, q: 70, hautFrac: 1, ruban: i === 3, bouchon: false, coule: i === 4, fixe: true });
    ctx.restore();
    if (i === 3) sb_etiquette(ctx, "ruban adhésif autour des bouchons", 165, 246);
    if (i === 4) sb_etiquette(ctx, "le sable coule par le petit trou", 165, 246);
  }
}
function sb_dessinEssai(cv, S) {
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); sb_fond(ctx);
  const dur = sb_duree(S.q, S.trou), reste = S.run || S.fini ? Math.max(0, 1 - S.t / dur) : 1;
  sb_sablier(ctx, { ox: 90, q: S.q, hautFrac: reste, coule: S.run && reste > 0, t: S.t, fixe: sb_reduit() });
  sb_horloge(ctx, 245, 118, 66, S.t, 60);
  sb_etiquette(ctx, "une minute : un tour", 245, 214);
  sb_etiquette(ctx, sb_sec(S.t), 245, 236);
}
const IMG = {};
function sb_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = sb_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; sb_dessinFab(cv, 4); return cv.toDataURL("image/png"); }) || "";
}
function sb_css() {
  if (document.getElementById("sb_css")) return;
  const s = document.createElement("style"); s.id = "sb_css";
  s.textContent = ".sb_cv{display:block;width:min(100%,360px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:" + FOND + "}" +
    ".sb_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b0702a}" +
    ".sb_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.sb_rg .ate_b{flex:0 1 auto;min-width:48px}" +
    ".sb_rg .sb_on{background:#2a6ab0;color:#fff}.sb_val{font-weight:700;min-width:5.5em;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre (celle de l'atelier : voix, touches et « texte très grand » déjà gérés) ----------
let ST = null;     // fabrication : { i, retour, ok }
let ES = null;     // essai : { q, trou, t, run, vite, fini, mode, jeton }
let JET = 0;
function sb_accueil(message) {
  const o = sb_ou(), d = sb_donnees(); if (!o || !d) return;
  sb_css(); ST = null; sb_stop();
  const fab = sb_fabrique(d);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un sablier, c'est deux bouteilles et du sable : le sable coule, et on voit le temps passer. Fabrique le tien, puis essaie d'en régler un qui dure une minute ! »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🛠️</span><div><b>Fabriquer le sablier</b> " + (fab ? "<span class='ate_ok'>Fabriqué !</span>" : "") + "<div class='ate_s'>Cinq étapes, avec une petite question à chaque fois (on ne perd rien si on se trompe).</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>⏳</span><div><b>Essayer et régler</b> " + (sb_num(d.defi) ? "<span class='ate_ok'>Une minute réussie !</span>" : "") + "<div class='ate_s'>" + (fab ? "Quantité de sable, taille du trou, une aiguille de vraie minute à côté. Défi : durer environ une minute." : "À débloquer en fabriquant le sablier.") + "</div></div></div>";
  h += "<p class='ate_p'>Fabriqué : <b>" + (fab ? "oui" : "pas encore") + "</b> · défi de la minute : <b>" + (sb_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + sb_nbVues(d) + " sur 3</b> · brossages de 2 minutes : <b>" + d.dents + "</b>" + (sablierComplet(sb_partie()) ? " · 🏆 Trophée « Le temps en main »" : "") + "</p>";
  const b = [
    { t: fab ? "Refaire la fabrication" : "Fabriquer le sablier", cl: fab ? "" : "ate_v", f: () => sb_fab(0) },
    { t: "Essayer et régler", cl: fab && !sb_num(d.defi) ? "ate_v" : "", off: !fab, f: () => sb_essai() },
    { t: "Les fiches", cl: "", f: () => sb_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le sablier", h, b, (message || "") + " Le sablier. Charlie : fabrique un sablier avec deux bouteilles et du sable, puis règle-le pour qu'il dure une minute. " + SECURITE, { "1": () => sb_fab(0), "2": () => { if (fab) sb_essai(); }, "3": () => sb_fiches() });
}
function sb_fab(i) {
  const o = sb_ou(), d = sb_donnees(); if (!o || !d) return;
  sb_css(); sb_stop();
  i = Math.max(0, Math.min(ETAPES.length - 1, i | 0));
  if (!ST || ST.i !== i) ST = { i, retour: "", ok: false };
  const E = ETAPES[i];
  let h = ST.retour && ST.ok ? "<p class='ate_dom ate_oui' role='status'>Bien joué ! " + esc(ST.retour) + "</p>" : "";
  h += "<p class='ate_p'><b>🛠️ Étape " + (i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</b></p>";
  h += "<canvas id='sb_cv' class='sb_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Étape " + (i + 1) + " : " + E.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(E.d) + "</p><p class='ate_p'><b>" + esc(E.q) + "</b></p>";
  if (ST.retour && !ST.ok) h += "<p class='ate_dom ate_no' role='status'>" + esc(ST.retour) + "</p>";
  const b = E.c.map((c, k) => ({ t: (k + 1) + ". " + c, cl: "ate_v", dans: true, f: () => sb_repondre(i, k) }));
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => sb_fab(i - 1) });
  b.push({ t: "Le sablier", cl: "ate_g", f: () => sb_accueil() });
  const tF = {}; E.c.forEach((c, k) => { tF[String(k + 1)] = () => sb_repondre(i, k); });
  o.fenetre("Fabriquer le sablier : " + (i + 1) + " sur " + ETAPES.length, h, b, E.t + ". " + E.d + " " + E.q + " " + E.c.map((c, k) => (k + 1) + ". " + c).join(". ") + ". " + (ST.retour || ""), tF);
  setTimeout(() => { const cv = document.getElementById("sb_cv"); if (cv) sb_sauf(() => sb_dessinFab(cv, i)); }, 15);
}
function sb_repondre(i, k) {
  const E = ETAPES[i]; if (!E) return;
  if (k === E.b) {
    if (i === ETAPES.length - 1) return sb_finFab(E.e[k]);
    ST = { i: i + 1, retour: E.e[k], ok: true };
    return sb_fab(i + 1);
  }
  ST = { i, retour: "Pas tout à fait, ce n'est pas grave ! " + E.e[k] + " Essaie une autre réponse.", ok: false };
  sb_fab(i);
}
function sb_finFab(bravo) {
  const o = sb_ou(), d = sb_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!sb_fabrique(d)) {
    d.fab = sb_jour(); sb_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    sb_sauf(() => ajouterAuJournal("J'ai fabriqué un sablier avec deux bouteilles à l'atelier de Charlie."));
    sb_sauf(() => sauver()); tro = sb_trophee();
  }
  sb_sauf(() => sonEffet("soin")); ST = null;
  let h = "<p class='ate_p'><b>⏳ Ton sablier est fabriqué !</b></p><canvas id='sb_cv' class='sb_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Un sablier fait de deux bouteilles, le sable coule'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + esc(bravo) + " " + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà fabriqué : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, on l'essaie : combien de sable pour durer une minute ?</p>";
  const b = [{ t: "Essayer et régler", cl: "ate_v", f: () => sb_essai() }, { t: "Le sablier", cl: "ate_g", f: () => sb_accueil() }];
  o.fenetre("Sablier fabriqué : bravo !", h, b, VOIX_OK + (rec ? rec : "") + "." + tro, { "1": () => sb_essai() });
  setTimeout(() => { const cv = document.getElementById("sb_cv"); if (cv) sb_sauf(() => sb_dessinFab(cv, 4)); }, 15);
}

// ---------- l'essai et le défi ----------
function sb_stop() { JET++; if (ES) ES.run = false; }
function sb_texteReglage() {
  const dur = sb_duree(ES.q, ES.trou);
  return "Avec ce réglage, il y a " + ES.q + " g de sable et un " + TROUS[ES.trou].nom.toLowerCase() + " (" + TROUS[ES.trou].mm + " mm) : on pense que ça dure à peu près " + sb_sec(dur) + ". À toi de vérifier en retournant le sablier !";
}
function sb_essai(msg) {
  const o = sb_ou(), d = sb_donnees(); if (!o || !d || !sb_fabrique(d)) return;
  sb_css(); sb_stop();
  const garde = ES ? { q: ES.q, trou: ES.trou, vite: ES.vite } : null;
  ES = { q: garde ? garde.q : 20, trou: garde ? garde.trou : 1, t: 0, run: false, vite: garde ? garde.vite : false, fini: false, mode: "minute", jeton: ++JET, msg: msg || "" };
  let h = "<p class='ate_p'><b>⏳ Essayer et régler</b> : défi, que le sablier dure <b>environ une minute</b> (entre " + MIN_OK + " et " + MAX_OK + " secondes). L'aiguille fait un tour en une vraie minute.</p>";
  h += "<canvas id='sb_cv' class='sb_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Le sablier et une aiguille qui tourne'></canvas>";
  h += "<p class='ate_dom' id='sb_msg' role='status' aria-live='polite'></p>";
  h += "<div class='sb_rg' role='group' aria-label='Quantité de sable'><button type='button' class='ate_b' id='sb_qm' aria-label='Moins de sable'>− sable</button><span class='sb_val' id='sb_q' aria-live='polite'></span><button type='button' class='ate_b' id='sb_qp' aria-label='Plus de sable'>+ sable</button></div>";
  h += "<div class='sb_rg' role='group' aria-label='Taille du trou'>" + TROUS.map((t, k) => "<button type='button' class='ate_b' id='sb_t" + k + "'>" + esc(t.nom) + " (" + t.mm + " mm)</button>").join("") + "</div>";
  h += "<div class='sb_rg'><button type='button' class='ate_b ate_v' id='sb_go'>Retourner le sablier</button><button type='button' class='ate_b' id='sb_vite' aria-pressed='false'>Plus vite (×" + VITE + ")</button><button type='button' class='ate_b' id='sb_dents'>Régler pour 2 minutes (dents)</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => sb_fiches() }, { t: "Le sablier", cl: "ate_g", f: () => sb_accueil() }];
  o.fenetre("Essayer et régler le sablier", h, b, "Essayer et régler. Choisis la quantité de sable et la taille du trou, puis retourne le sablier. L'aiguille fait un tour en une minute. Le défi : environ une minute.", { "1": () => sb_go(), "2": () => sb_plusVite() });
  const g = id => document.getElementById(id);
  g("sb_qm").addEventListener("click", () => sb_regler(-Q_PAS)); g("sb_qp").addEventListener("click", () => sb_regler(Q_PAS));
  TROUS.forEach((t, k) => g("sb_t" + k).addEventListener("click", () => sb_trou(k)));
  g("sb_go").addEventListener("click", () => sb_go()); g("sb_vite").addEventListener("click", () => sb_plusVite());
  g("sb_dents").addEventListener("click", () => sb_dents());
  sb_maj(); sb_message(ES.msg || sb_texteReglage());
}
function sb_message(t) { const m = document.getElementById("sb_msg"); if (m) m.textContent = t; }
function sb_maj() {
  if (!ES) return;
  const g = id => document.getElementById(id); if (!g("sb_q")) return;
  g("sb_q").textContent = "Sable : " + ES.q + " g";
  g("sb_qm").disabled = ES.q <= Q_MIN || ES.run; g("sb_qp").disabled = ES.q >= Q_MAX || ES.run;
  TROUS.forEach((t, k) => { const e = g("sb_t" + k); e.disabled = ES.run; e.classList.toggle("sb_on", k === ES.trou); e.setAttribute("aria-pressed", k === ES.trou ? "true" : "false"); });
  g("sb_go").textContent = ES.run ? "Arrêter" : ES.fini ? "Retourner encore" : "Retourner le sablier";
  g("sb_dents").disabled = ES.run;
  const v = g("sb_vite"); v.classList.toggle("sb_on", ES.vite); v.setAttribute("aria-pressed", ES.vite ? "true" : "false");
  sb_peindre();
}
function sb_peindre() { const cv = document.getElementById("sb_cv"); if (cv && ES) sb_sauf(() => sb_dessinEssai(cv, ES)); }
function sb_regler(dq) { if (!ES || ES.run) return; ES.q = Math.max(Q_MIN, Math.min(Q_MAX, ES.q + dq)); ES.t = 0; ES.fini = false; ES.mode = "minute"; sb_maj(); sb_message(sb_texteReglage()); }
function sb_trou(k) { if (!ES || ES.run) return; ES.trou = k; ES.t = 0; ES.fini = false; ES.mode = "minute"; sb_maj(); sb_message(sb_texteReglage()); }
function sb_dents() {
  if (!ES || ES.run) return;
  ES.q = sb_qPour(120, ES.trou); ES.t = 0; ES.fini = false; ES.mode = "dents"; sb_maj();
  sb_message("Réglé pour environ 2 minutes (" + ES.q + " g avec ce trou : on pense que ça dure " + sb_sec(sb_duree(ES.q, ES.trou)) + "). Retourne le sablier et brosse-toi les dents jusqu'à la fin du sable : les dentistes conseillent en général 2 minutes, matin et soir.");
}
function sb_plusVite() {
  if (!ES) return; ES.vite = !ES.vite; sb_maj();
  sb_message(ES.vite ? "Le sablier et l'aiguille vont dix fois plus vite, tous les deux, au même rythme : une minute passe en six secondes." : "On revient à la vitesse normale : une vraie minute pour un tour d'aiguille.");
}
function sb_go() {
  if (!ES) return;
  if (ES.run) { ES.run = false; JET++; sb_message("Arrêté. Tu peux changer le réglage ou retourner le sablier."); ES.t = 0; ES.fini = false; sb_maj(); return; }
  ES.t = 0; ES.fini = false; ES.run = true; const jeton = ++JET; ES.jeton = jeton;
  sb_sauf(() => sonEffet("clic"));
  sb_message(ES.mode === "dents" ? "C'est parti ! Brosse en haut à gauche." : "Le sable coule... Regarde le tas du haut baisser et celui du bas monter.");
  sb_maj();
  let der = performance.now(), derTxt = -1;
  const dur = sb_duree(ES.q, ES.trou);
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !ES.run || !document.getElementById("sb_cv")) return;
    const dt = Math.min(0.5, (now - der) / 1000) * (ES.vite ? VITE : 1); der = now;
    ES.t = Math.min(dur, ES.t + dt);
    sb_peindre();
    const s = Math.floor(ES.t);
    if (s !== derTxt) {
      derTxt = s;
      if (ES.mode === "dents" && s < 120) { const quart = Math.min(3, Math.floor(ES.t / 30)); sb_message(["Brosse en haut à gauche.", "Brosse en haut à droite.", "Brosse en bas à gauche.", "Brosse en bas à droite."][quart] + " (" + sb_sec(ES.t) + " sur 2 min)"); }
    }
    if (ES.t >= dur) { sb_termine(); return; }
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function sb_termine() {
  const d = sb_donnees(); if (!ES || !d) return;
  ES.run = false; ES.fini = true;
  const dur = sb_duree(ES.q, ES.trou); let msg = "Fini ! Le sable a mis " + sb_sec(dur) + ". L'aiguille a fait " + (dur / 60 >= 1 ? "environ " + (Math.round(dur / 6) / 10).toString().replace(".", ",") + " tour" + (dur >= 120 ? "s" : "") : "un peu moins d'un tour") + ".";
  let rec = "";
  if (ES.mode === "dents") {
    if (dur >= 105 && dur <= 135) { d.dents = Math.min(99999, d.dents + 1); sb_sauf(() => sauver()); msg += " Bravo, deux minutes de brossage ! Pense à t'en servir le matin et le soir."; }
    else msg += " Ce n'est pas tout à fait deux minutes : appuie sur « Régler pour 2 minutes ».";
  } else if (dur >= MIN_OK && dur <= MAX_OK) {
    msg += " Bravo, c'est environ une minute !";
    if (!sb_num(d.defi)) { d.defi = sb_jour(); sb_donner(PIECES_DEFI); sb_sauf(() => ajouterAuJournal("J'ai réglé un sablier pour qu'il dure une minute à l'atelier.")); sb_sauf(() => sauver()); rec = " Tu gagnes " + PIECES_DEFI + " pièces !" + sb_trophee(); }
    sb_sauf(() => sonEffet("soin"));
  } else if (dur < MIN_OK) msg += " C'est un peu court pour une minute : essaie avec plus de sable, ou un trou plus petit.";
  else msg += " C'est un peu long pour une minute : essaie avec moins de sable, ou un trou plus grand.";
  sb_maj(); sb_message(msg + rec);
  const cv = document.getElementById("sb_cv"); if (cv) cv.setAttribute("aria-label", "Le sablier est vide en haut : le sable a coulé pendant " + sb_sec(dur));
  sb_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg + rec, { origine: "atelier" }); });
}

// ---------- les fiches ----------
function sb_fiches(id) {
  const o = sb_ou(), d = sb_donnees(); if (!o || !d) return;
  sb_css(); sb_stop();
  if (!id) {
    let h = "<p class='ate_p'>Trois petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + sb_nbVues(d) + " sur 3 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => sb_fiches(k) }));
    b.push({ t: "Le sablier", cl: "ate_g", f: () => sb_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => sb_fiches(k); });
    return o.fenetre("Les fiches du sablier", h, b, "Les fiches du sablier. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; sb_donner(PIECES_FICHE); sb_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + sb_trophee(); }
  const h = "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => sb_fiches() }, { t: "Le sablier", cl: "ate_g", f: () => sb_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + F.t + " " + rec, { "1": () => sb_fiches() });
}
function sablierOuvrir() { sb_accueil(); }

// ---------- l'onglet « Sablier » du carnet ----------
function sablierHtml() {
  const d = sb_donnees();
  let h = "<div id='sb_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>⏳ Le sablier</h3><button type='button' class='k_btn' onclick='sablierEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le sablier apparaît quand une partie est lancée.</p></div>";
  sb_css();
  h += "<p>À l'atelier de Charlie, tu fabriques un sablier avec deux bouteilles et du sable, puis tu le règles pour qu'il dure environ une minute. Fabriqué : <b>" + (sb_fabrique(d) ? "oui" : "pas encore") + "</b> · défi de la minute : <b>" + (sb_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + sb_nbVues(d) + " sur 3</b> · brossages de 2 minutes : <b>" + d.dents + "</b>" + (sablierComplet(sb_partie()) ? " · 🏆 Trophée « Le temps en main »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  if (sb_fabrique(d)) { const im = sb_image(); if (im) h += "<img class='sb_im' alt='Un sablier fait de deux bouteilles, le sable coule' src='" + im + "'>"; }
  h += "<p>Règle du jeu : le sable coule à peu près à débit constant, donc plus de sable = plus de temps ; un trou plus large = beaucoup plus vite (3 mm : 0,5 g par seconde, donc 30 g pour une minute). Un vrai sablier est un peu moins régulier.</p>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function sablierEcouter() { sb_sauf(() => { const el = document.getElementById("sb_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "sablier" }); }); }

function sablierEssais() {
  return { donnees: sb_donnees, accueil: sb_accueil, fab: sb_fab, repondre: sb_repondre, essai: sb_essai, fiches: sb_fiches, etat: () => ES, etapes: ETAPES, debit: sb_debit, duree: sb_duree, qPour: sb_qPour,
    termine: () => { if (ES) { ES.t = sb_duree(ES.q, ES.trou); sb_termine(); } }, html: sablierHtml, tas: tasBas, niveau: niveauHaut, aireTotale: A_TOT };
}
window.sablierOuvrir = sablierOuvrir; window.sablierHtml = sablierHtml; window.sablierEcouter = sablierEcouter; window.sablierComplet = sablierComplet; window.sablierEssais = sablierEssais;
})();
