// etatsdeleau.js : L'EAU SOUS TOUTES SES FORMES (A-FAIRE section 46, Codeur 212).
// Dans la fenêtre de l'atelier de Charlie (famille « Eau et matière ») : trois petites expériences vraies, en canvas 2D (on devine d'abord, sans pénalité, puis on regarde ;
//   tout de suite si « réduire les animations ») : (1) deux glaçons : soleil contre ombre, main contre ombre ; (2) deux soucoupes d'eau, soleil contre ombre : on les regarde « quelques heures plus tard »
//   (accéléré, dit clairement) ou le lendemain du jeu (ambiance.jour : une journée de jeu dure 12 minutes) ; (3) un verre d'eau très froide qui se couvre de buée, et un verre à la température de la pièce qui reste sec.
//   Puis un défi doux (remettre dans l'ordre : glace, eau, vapeur, gouttes ; ou le cycle de l'eau) et 4 fiches (cycle de l'eau, glace-eau-vapeur, nuages, la « fumée » de la casserole).
// Faits retenus : un glaçon fond plus vite au soleil ou dans la main qu'à l'ombre ; l'eau d'une soucoupe s'évapore plus vite au soleil ; la vapeur d'eau est invisible (les pointillés du dessin la représentent) ;
//   la « fumée » blanche d'une casserole est faite de minuscules gouttes, pas de vapeur ; la buée d'un verre froid vient de la vapeur de l'air, pas du verre qui fuit ; l'eau gèle à 0 °C dans des conditions ordinaires ;
//   la glace flotte ; un nuage est fait de minuscules gouttes ou de cristaux de glace. Aucun chiffre douteux. SÉCURITÉ : jamais d'eau chaude ni bouillante ; un adulte s'occupe de la casserole.
// INTERFACE (globales) : etatsdeleauOuvrir() ; etatsdeleauHtml() / etatsdeleauEcouter() : onglet du carnet ; etatsdeleauComplet(partie) : trophée ; etatsdeleauEssais()
// DONNÉES : partie.etatseau = { v, glacon: { s, m : 1 }, buee: { f, t : 1 }, sou: null | { jour, pred, len }, eva: jour, lend: jour, defi: jour, tour, vues: { cycle, glace, nuages, casserole : 1 }, bons, essais }.
//   Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_GLACON = 3, PIECES_SOU = 4, PIECES_LEND = 2, PIECES_BUEE = 3, PIECES_DEFI = 10, PIECES_FICHE = 2;
const SECURITE = "Pour ces expériences, on n'a jamais besoin d'eau chaude ni d'eau bouillante : elles peuvent brûler, la vapeur aussi. Si on veut chauffer de l'eau, c'est un adulte qui s'en occupe, pas un enfant.";
const W = 330, H = 160, FOND = "#f4efe2";
const IDS_FICHES = ["cycle", "glace", "nuages", "casserole"];
const FICHES = {
  cycle: { nom: "Le voyage de l'eau", ico: "🌧️",
    t: "Le Soleil réchauffe la mer, les lacs et les rivières : une partie de l'eau s'évapore et monte dans l'air sous forme de vapeur d'eau, que l'on ne voit pas. Plus haut, l'air est plus froid : la vapeur redevient de minuscules gouttes, qui forment les nuages. Quand les gouttes grossissent et deviennent trop lourdes, elles tombent : c'est la pluie (ou la neige, s'il fait très froid). L'eau de pluie coule sur le sol, dans les ruisseaux et les rivières, et retourne à la mer. Puis tout recommence : c'est le cycle de l'eau." },
  glace: { nom: "Glace, eau, vapeur", ico: "🧊",
    t: "L'eau existe sous trois formes : solide (la glace), liquide (l'eau que l'on boit) et gaz (la vapeur d'eau, invisible). Dans des conditions ordinaires, l'eau gèle à 0 °C : un glaçon est de l'eau gelée. Quand la glace se réchauffe, elle fond et redevient de l'eau ; quand l'eau se réchauffe, une partie s'évapore et devient de la vapeur. La glace flotte : en gelant, l'eau prend un peu plus de place, donc la glace est un peu plus légère que la même quantité d'eau liquide. C'est pourquoi les glaçons flottent dans un verre." },
  nuages: { nom: "Dans un nuage", ico: "☁️",
    t: "Un nuage n'est ni de la vapeur ni du coton. Il est fait de minuscules gouttelettes d'eau, ou de petits cristaux de glace quand il fait très froid en altitude, parfois des deux. Elles sont si petites et si légères qu'elles flottent dans l'air. Quand elles se rassemblent et grossissent, elles tombent : c'est la pluie. La vapeur d'eau, elle, est invisible : on ne la voit jamais." },
  casserole: { nom: "La « fumée » de la casserole", ico: "🍲",
    t: "Quand de l'eau chauffe dans une casserole, on voit une « fumée » blanche au-dessus. Ce n'est pas de la vapeur d'eau, car la vapeur est invisible : ce sont de minuscules gouttes d'eau, formées quand la vapeur chaude se refroidit dans l'air. C'est la même chose qu'un nuage, ou que la buée sur un verre froid. Sécurité : l'eau chaude et la vapeur brûlent. Chauffer de l'eau, c'est l'affaire d'un adulte : on reste loin de la casserole, et on n'essaie jamais cela seul." }
};
const SERIES = [
  { titre: "De la glace à la goutte", cartes: [
    ["🧊 Un glaçon, de la glace", "Au début, c'est de l'eau gelée : dure et froide."],
    ["💧 Le glaçon a fondu : de l'eau liquide", "Quand la glace se réchauffe, elle redevient liquide."],
    ["♨️ L'eau s'évapore : de la vapeur d'eau, invisible", "Quand l'eau liquide se réchauffe, une partie s'envole dans l'air."],
    ["🫧 La vapeur touche du froid : de petites gouttes d'eau", "En se refroidissant, la vapeur redevient liquide."]], perm: [2, 0, 3, 1] },
  { titre: "Le cycle de l'eau", cartes: [
    ["☀️ Le Soleil réchauffe la mer : l'eau s'évapore", "Tout commence par la chaleur du Soleil."],
    ["☁️ En haut, il fait froid : la vapeur forme des gouttelettes, un nuage", "L'air est plus froid en altitude."],
    ["🌧️ Les gouttes grossissent et tombent : la pluie", "Les gouttes deviennent trop lourdes."],
    ["🏞️ La pluie coule dans une rivière qui retourne à la mer", "L'eau redescend vers la mer."]], perm: [3, 1, 0, 2] }
];

// ---------- petits outils ----------
function ee_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ee_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function ee_cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function ee_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ee_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ee_ou() { return window.atelierOutils || null; }
function ee_jour() { const a = ee_amb(); return a && ee_num(a.jour) ? Math.floor(a.jour) : 0; }
function ee_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function ee_donner(n) { const p = ee_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ee_sauf(() => majEquipe()); ee_sauf(() => sonEffet("piece")); } }
function ee_trophee() {
  let tro = ""; const p = ee_partie();
  ee_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) ee_sauf(() => sauver());
  return tro;
}
function ee_donnees() {
  const p = ee_partie(); if (!p) return null;
  let d = p.etatseau;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.etatseau = {};
  d.v = 1;
  ["eva", "lend", "defi"].forEach(k => { if (!(ee_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = ee_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = ee_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = ee_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  [["glacon", ["s", "m"]], ["buee", ["f", "t"]], ["vues", IDS_FICHES]].forEach(c => {
    if (!d[c[0]] || typeof d[c[0]] !== "object" || Array.isArray(d[c[0]])) d[c[0]] = {};
    for (const k of Object.keys(d[c[0]])) { if (c[1].indexOf(k) < 0 || !d[c[0]][k]) delete d[c[0]][k]; else d[c[0]][k] = 1; }
  });
  const s = d.sou;
  if (!s || typeof s !== "object" || Array.isArray(s) || !(ee_num(s.jour) && s.jour >= 0)) d.sou = null;
  else d.sou = { jour: Math.min(99999, Math.floor(s.jour)), pred: s.pred === 2 ? 2 : 1, len: s.len ? 1 : 0 };
  return d;
}
function ee_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function ee_glaconOk(d) { return !!d && !!d.glacon.s && !!d.glacon.m; }
function ee_bueeOk(d) { return !!d && !!d.buee.f && !!d.buee.t; }
function etatsdeleauComplet(p) { try { const d = p && p.etatseau; return !!d && !!d.glacon && !!d.glacon.s && !!d.glacon.m && !!d.buee && !!d.buee.f && !!d.buee.t && ee_num(d.eva) && d.eva >= 0 && ee_num(d.defi) && d.defi >= 0 && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function ee_txt(ctx, txt, x, y, taille, coul) { ctx.save(); ctx.font = "bold " + (taille || 13) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function ee_pilule(ctx, txt, x, y) { ctx.save(); ctx.font = "bold 12px system-ui,sans-serif"; const w = ctx.measureText(txt).width + 12; ctx.fillStyle = "rgba(255,255,255,.8)"; ee_rond(ctx, x - w / 2, y - 12, w, 17, 8); ctx.fill(); ctx.restore(); ee_txt(ctx, txt, x, y, 12, "#444"); }
function ee_rond(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function ee_cube(ctx, cx, bas, taille) {
  if (taille < 1.5) return;
  ctx.save(); ctx.fillStyle = "rgba(200,232,250,.88)"; ctx.strokeStyle = "#5a9ac0"; ctx.lineWidth = 2;
  ee_rond(ctx, cx - taille / 2, bas - taille, taille, taille, Math.max(2, taille * 0.18)); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - taille * 0.3, bas - taille * 0.78); ctx.lineTo(cx - taille * 0.3, bas - taille * 0.4); ctx.stroke();
  ctx.restore();
}
function ee_flaque(ctx, cx, y, prog) { if (prog <= 0.02) return; ctx.save(); ctx.fillStyle = "rgba(110,170,225,.65)"; ctx.beginPath(); ctx.ellipse(cx, y, 8 + 40 * prog, 2.5 + 5 * prog, 0, 0, 7); ctx.fill(); ctx.restore(); }
function ee_vapeur(ctx, x, y, alpha, n) {   // vapeur d'eau : invisible en vrai, dessinée en pointillés
  if (alpha <= 0.02) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.strokeStyle = "#6b7a96"; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]);
  for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 20; ctx.beginPath(); ctx.moveTo(xx, y); ctx.bezierCurveTo(xx - 6, y - 10, xx + 6, y - 20, xx, y - 30); ctx.stroke(); }
  ctx.restore();
}
function ee_panelGlacon(ctx, x0, genre, p, nom) {   // genre : "s" soleil, "o" ombre, "m" main
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, 165, H); ctx.clip();
  const vite = genre !== "o", prog = Math.min(1, p * (vite ? 1 : 0.42));
  ctx.fillStyle = genre === "s" ? "#fff2bd" : genre === "o" ? "#cfd8e6" : "#f3e6d8"; ctx.fillRect(x0, 0, 165, H);
  if (genre === "s") { ctx.fillStyle = "#ffd23a"; ctx.beginPath(); ctx.arc(x0 + 130, 44, 13, 0, 7); ctx.fill(); ctx.strokeStyle = "#ffb800"; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = k * 0.628; ctx.beginPath(); ctx.moveTo(x0 + 130 + Math.cos(a) * 17, 44 + Math.sin(a) * 17); ctx.lineTo(x0 + 130 + Math.cos(a) * 24, 44 + Math.sin(a) * 24); ctx.stroke(); } }
  if (genre === "o") { ctx.fillStyle = "#6b8a66"; [[30, 34, 40, 20], [70, 26, 46, 22], [112, 36, 40, 18]].forEach(e => { ctx.beginPath(); ctx.ellipse(x0 + e[0], e[1], e[2], e[3], 0, 0, 7); ctx.fill(); }); ctx.fillStyle = "rgba(60,80,110,.18)"; ctx.fillRect(x0, 60, 165, 70); }
  let bas = 128;
  if (genre === "m") {
    bas = 112; ctx.fillStyle = "#e6b08c"; ctx.strokeStyle = "#a8714c"; ctx.lineWidth = 2;
    ee_rond(ctx, x0 + 30, 110, 105, 36, 16); ctx.fill(); ctx.stroke();
    [[44, 0], [66, 1], [88, 1], [110, 0]].forEach((f, i) => { ee_rond(ctx, x0 + f[0], 98 - (i === 1 || i === 2 ? 2 : 0), 18, 20, 8); ctx.fill(); ctx.stroke(); });
  } else { ctx.fillStyle = "#d9c49a"; ctx.fillRect(x0, 128, 165, 32); ctx.fillStyle = "#c2aa7c"; ctx.fillRect(x0, 128, 165, 3); }
  ee_flaque(ctx, x0 + 82, bas + (genre === "m" ? 0 : 1), prog);
  ee_cube(ctx, x0 + 82, bas, 36 * (1 - 0.92 * prog));
  ee_txt(ctx, nom, x0 + 82, 152, 14);
  ee_pilule(ctx, p > 0.02 ? "Un peu plus tard" : "Au début", x0 + 82, 14);
  ctx.restore();
}
function ee_panelSou(ctx, x0, soleil, p, goutte) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, 165, H); ctx.clip();
  ctx.fillStyle = soleil ? "#fff2bd" : "#cfd8e6"; ctx.fillRect(x0, 0, 165, H);
  if (soleil) { ctx.fillStyle = "#ffd23a"; ctx.beginPath(); ctx.arc(x0 + 132, 40, 12, 0, 7); ctx.fill(); ctx.strokeStyle = "#ffb800"; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = k * 0.628; ctx.beginPath(); ctx.moveTo(x0 + 132 + Math.cos(a) * 16, 40 + Math.sin(a) * 16); ctx.lineTo(x0 + 132 + Math.cos(a) * 22, 40 + Math.sin(a) * 22); ctx.stroke(); } }
  else { ctx.fillStyle = "#6b8a66"; [[30, 30, 40, 18], [74, 24, 44, 20], [116, 32, 38, 16]].forEach(e => { ctx.beginPath(); ctx.ellipse(x0 + e[0], e[1], e[2], e[3], 0, 0, 7); ctx.fill(); }); ctx.fillStyle = "rgba(60,80,110,.18)"; ctx.fillRect(x0, 60, 165, 70); }
  ctx.fillStyle = "#d9c49a"; ctx.fillRect(x0, 124, 165, 36); ctx.fillStyle = "#c2aa7c"; ctx.fillRect(x0, 124, 165, 3);
  const reste = 1 - goutte * p;
  ctx.fillStyle = "#f7f7f0"; ctx.strokeStyle = "#7a7a70"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x0 + 82, 118, 56, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e6e6dc"; ctx.beginPath(); ctx.ellipse(x0 + 82, 117, 46, 10, 0, 0, 7); ctx.fill();
  if (reste > 0.03) { ctx.fillStyle = "rgba(90,160,225,.85)"; ctx.beginPath(); ctx.ellipse(x0 + 82, 117, 46 * Math.sqrt(reste), 10 * Math.sqrt(reste), 0, 0, 7); ctx.fill(); }
  ee_vapeur(ctx, x0 + 82, 98, p * (soleil ? 1 : 0.5) * 1.4, soleil ? 3 : 2);
  if (p > 0.3) ee_txt(ctx, "vapeur invisible", x0 + 82, 62, 10, "#556");
  ee_txt(ctx, soleil ? "Au soleil" : "À l'ombre", x0 + 82, 150, 14);
  ee_pilule(ctx, p > 0.02 ? (p >= 1 ? "Plus tard" : "...") : "Au début", x0 + 82, 14);
  ctx.restore();
}
const GTS = [[-26, -18], [-14, -34], [-4, -12], [8, -30], [18, -16], [-20, -4], [24, -4], [0, -22], [-10, -44], [14, -46], [-24, -34], [22, -34], [4, -4], [-6, -26], [12, -8], [-16, -48], [20, -26]];
function ee_peintBuee(ctx, froid, p) {
  ctx.fillStyle = "#f4efe2"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#d9c49a"; ctx.fillRect(0, 132, W, 28); ctx.fillStyle = "#c2aa7c"; ctx.fillRect(0, 132, W, 3);
  const cx = 165;
  // vapeur de l'air : invisible, dessinée en pointillés qui vont vers le verre
  ctx.save(); ctx.strokeStyle = "#6b7a96"; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]); ctx.globalAlpha = 0.8;
  [[-110, 64], [-110, 90], [110, 64], [110, 90]].forEach((v, i) => { const sg = v[0] < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(cx + v[0], v[1]); ctx.bezierCurveTo(cx + v[0] + sg * 20, v[1] - 10, cx + v[0] + sg * 36, v[1] + 10, cx + v[0] + sg * (froid ? 52 : 40), v[1]); ctx.stroke(); });
  ctx.restore();
  ee_txt(ctx, "vapeur d'eau de l'air", cx - 106, 40, 11, "#556"); ee_txt(ctx, "(on ne la voit pas)", cx + 106, 40, 11, "#556");
  // le verre
  ctx.save(); ctx.fillStyle = "rgba(190,225,245,.35)"; ctx.strokeStyle = "#5a7a94"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - 36, 52); ctx.lineTo(cx - 29, 132); ctx.lineTo(cx + 29, 132); ctx.lineTo(cx + 36, 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = froid ? "rgba(70,140,215,.75)" : "rgba(110,170,225,.6)";
  ctx.beginPath(); ctx.moveTo(cx - 34, 70); ctx.lineTo(cx - 29, 130); ctx.lineTo(cx + 29, 130); ctx.lineTo(cx + 34, 70); ctx.closePath(); ctx.fill();
  if (froid && p > 0) { ctx.fillStyle = "rgba(255,255,255," + (0.35 * p) + ")"; ctx.beginPath(); ctx.moveTo(cx - 36, 52); ctx.lineTo(cx - 29, 132); ctx.lineTo(cx + 29, 132); ctx.lineTo(cx + 36, 52); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(cx - 36, 52); ctx.lineTo(cx - 29, 132); ctx.lineTo(cx + 29, 132); ctx.lineTo(cx + 36, 52); ctx.stroke(); ctx.restore();
  if (froid) {
    const n = Math.floor(p * GTS.length + 0.001);
    ctx.save(); for (let i = 0; i < n; i++) { const x = cx + GTS[i][0] * 0.85, y = 124 + GTS[i][1] * 1.2; ctx.fillStyle = "rgba(235,248,255,.95)"; ctx.strokeStyle = "#5a9ac0"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 2.7, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
  }
  ee_txt(ctx, froid ? "Eau très froide" : "Eau à la température de la pièce", cx, 152, 14);
  ee_pilule(ctx, p > 0.02 ? "Un peu plus tard" : "Au début", cx, 18);
}
// S : { type: "glacon" | "sou" | "buee", p, cas, gauche, goutte, froid }
function ee_scene(ctx, S) {
  if (S.type === "glacon") {
    const g = S.cas === "m" ? "m" : "s", n1 = g === "s" ? "Au soleil" : "Dans la main", ex = [[0, g, n1], [165, "o", "À l'ombre"]];
    if (!S.gauche) ex.reverse();
    ee_panelGlacon(ctx, 0, ex[0][1], S.p, ex[0][2]); ee_panelGlacon(ctx, 165, ex[1][1], S.p, ex[1][2]);
    ctx.fillStyle = "rgba(60,40,20,.5)"; ctx.fillRect(164, 0, 2, H);
  } else if (S.type === "sou") {
    const g = S.goutte || 0.8, so = S.gauche;
    ee_panelSou(ctx, 0, so, S.p, so ? g : g * 0.3); ee_panelSou(ctx, 165, !so, S.p, !so ? g : g * 0.3);
    ctx.fillStyle = "rgba(60,40,20,.5)"; ctx.fillRect(164, 0, 2, H);
  } else ee_peintBuee(ctx, S.froid !== false, S.p);
}
function ee_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); ee_scene(ctx, S); }
const IMG = {};
function ee_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = ee_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; ee_peindre(cv, { type: "buee", froid: true, p: 1 }); return cv.toDataURL("image/png"); }) || "";
}
function ee_css() {
  if (document.getElementById("ee_css")) return;
  const s = document.createElement("style"); s.id = "ee_css";
  s.textContent = ".ee_cv{display:block;width:min(100%,360px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #2a6ab0;background:" + FOND + "}" +
    "@media (max-height:450px){.ee_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/160}}" +
    ".ee_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #2a6ab0}" +
    ".ee_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.ee_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".ee_cd{display:flex;flex-direction:column;gap:8px;margin:8px 0}.ee_cd .ate_b{text-align:left;white-space:normal;width:100%;min-height:48px}.ee_cd .ate_b[disabled]{opacity:.55}" +
    ".ee_su{margin:6px 0;padding:6px 8px 6px 28px;background:#fffdf5;border:2px dashed #2a6ab0;border-radius:8px;min-height:2.4em}.ee_su li{margin:3px 0}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "glacon" | "sou" | "buee" | "defi", ... }
let JET = 0;
function ee_stop() { JET++; if (ES) ES.anime = false; }
function ee_g(id) { return document.getElementById(id); }
function ee_message(t) { const m = ee_g("ee_msg"); if (m) m.textContent = t; }
function ee_voir() { ee_sauf(() => { const c = ee_g(innerHeight > 450 ? "ee_cv" : "ee_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function ee_repeindre() { const cv = ee_g("ee_cv"); if (cv && ES) ee_sauf(() => ee_peindre(cv, ES)); }
function ee_anim(fin) {   // fait avancer ES.p de 0 à 1 (tout de suite si « réduire les animations »)
  const jeton = ++JET; ES.jeton = jeton;
  if (ee_reduit()) { ES.p = 1; ES.anime = false; ee_repeindre(); fin(); ee_maj(); return; }
  ES.anime = true; ES.p = 0; ee_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !ee_g("ee_cv")) return;
    const s = (now - t0) / 1900;
    if (s >= 1) { ES.p = 1; ES.anime = false; ee_repeindre(); fin(); ee_maj(); return; }
    ES.p = s; ee_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function ee_accueil(message) {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « L'eau change de forme sans arrêt : glace, eau, vapeur. Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🧊</span><div><b>Deux glaçons</b> " + (ee_glaconOk(d) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>Soleil ou ombre, main ou ombre : lequel fond le plus vite ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🥣</span><div><b>Deux soucoupes d'eau</b> " + (ee_num(d.eva) ? "<span class='ate_ok'>Vu !</span>" : d.sou ? "<span class='ate_ok'>Posées</span>" : "") + "<div class='ate_s'>Où l'eau disparaît-elle le plus vite ? On regarde plus tard, ou le lendemain du jeu.</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🥛</span><div><b>La buée sur un verre froid</b> " + (ee_bueeOk(d) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>D'où viennent les gouttes ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : remettre dans l'ordre</b> " + (ee_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Glace, eau, vapeur, gouttes.</div></div></div>";
  h += "<p class='ate_p'>Glaçons : <b>" + (ee_glaconOk(d) ? "vus" : "pas encore") + "</b> · soucoupes : <b>" + (ee_num(d.eva) ? "vues" : d.sou ? "posées" : "pas encore") + "</b> · buée : <b>" + (ee_bueeOk(d) ? "vue" : "pas encore") + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · défi : <b>" + (ee_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ee_nbVues(d) + " sur 4</b>" + (etatsdeleauComplet(ee_partie()) ? " · 🏆 Trophée « Eau en voyage »" : "") + "</p>";
  const b = [
    { t: "Deux glaçons", cl: ee_glaconOk(d) ? "" : "ate_v", f: () => ee_glacon() },
    { t: "Deux soucoupes d'eau", cl: ee_num(d.eva) ? "" : "ate_v", f: () => ee_sou() },
    { t: "La buée sur un verre froid", cl: ee_bueeOk(d) ? "" : "ate_v", f: () => ee_buee() },
    { t: "Défi : remettre dans l'ordre", cl: ee_num(d.defi) ? "" : "ate_v", f: () => ee_defi() },
    { t: "Les fiches", cl: "", f: () => ee_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("L'eau sous toutes ses formes", h, b, (message || "") + " L'eau sous toutes ses formes. Charlie : devine d'abord, puis regarde. " + SECURITE, { "1": () => ee_glacon(), "2": () => ee_sou(), "3": () => ee_buee(), "4": () => ee_defi(), "5": () => ee_fiches() });
}
function ee_cv(label) { return "<canvas id='ee_cv' class='ee_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + label.replace(/'/g, "&#39;") + "'></canvas>"; }
function ee_maj() {
  if (!ES) return;
  const off = !!ES.anime;
  ["ee_p1", "ee_p2", "ee_c1", "ee_c2", "ee_re"].forEach(i => { const e = ee_g(i); if (e) e.disabled = off; });
  if (ES.mode === "sou") {
    const d = ee_donnees(), s = d && d.sou, lend = !!s && ee_jour() > s.jour;
    const aff = (id, v) => { const e = ee_g(id); if (e) { e.style.display = v ? "" : "none"; e.disabled = off; } };
    aff("ee_p1", !s); aff("ee_p2", !s); aff("ee_acc", !!s); aff("ee_len", !!s && lend); aff("ee_neuf", !!s && !!s.len);
    const pr = ee_g("ee_pr"); if (pr) pr.style.display = s ? "none" : "";
  }
  if (ES.mode === "defi") {
    for (let i = 0; i < 4; i++) { const c = ee_g("ee_k" + i); if (c) c.disabled = ES.suite.indexOf(i) >= 0 || ES.fini; }
    const su = ee_g("ee_su"); if (su) su.innerHTML = ES.suite.map(i => "<li>" + esc(ES.serie.cartes[i][0]) + "</li>").join("");
  }
  ee_repeindre();
}
function ee_fini(ok, msg, label) {   // fin commune d'une devinette
  ee_message(msg); const cv = ee_g("ee_cv"); if (cv && label) cv.setAttribute("aria-label", label);
  ee_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  ee_sauf(() => sonEffet(ok ? "soin" : "clic")); ee_voir();
}
function ee_compte(d, ok) { d.essais++; if (ok) d.bons++; }
// --- deux glaçons ---
const NOMS = { s: "Celui du soleil", m: "Celui de la main" };
function ee_glacon(cas) {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop();
  ES = { mode: "glacon", type: "glacon", cas: cas === "m" ? "m" : "s", gauche: Math.random() < 0.5, p: 0, pred: null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>🧊 Deux glaçons</b> : deux glaçons identiques, au même moment. Un seul des deux change de place.</p>" + ee_cv("Deux glaçons identiques posés côte à côte, avant de fondre");
  h += "<p class='ate_dom' id='ee_msg' role='status' aria-live='polite'></p>";
  h += "<div class='ee_rg' role='group' aria-label='Choisir la comparaison'><button type='button' class='ate_b' id='ee_c1'>Soleil ou ombre</button><button type='button' class='ate_b' id='ee_c2'>Main ou ombre</button></div>";
  h += "<p class='ate_p'><b>Lequel va fondre le plus vite ?</b></p><div class='ee_rg'><button type='button' class='ate_b ate_v' id='ee_p1'></button><button type='button' class='ate_b ate_v' id='ee_p2'>2. Celui de l'ombre</button></div>";
  const b = [{ t: "Deux soucoupes d'eau", cl: "", f: () => ee_sou() }, { t: "L'eau", cl: "ate_g", f: () => ee_accueil() }];
  o.fenetre("Deux glaçons", h, b, "Deux glaçons. Devine lequel fond le plus vite : 1 celui du soleil ou de la main, 2 celui de l'ombre. 3 change la comparaison.", { "1": () => ee_predG(1), "2": () => ee_predG(2), "3": () => ee_glacon(ES && ES.cas === "s" ? "m" : "s") });
  ee_g("ee_c1").addEventListener("click", () => ee_glacon("s")); ee_g("ee_c2").addEventListener("click", () => ee_glacon("m"));
  ee_g("ee_p1").addEventListener("click", () => ee_predG(1)); ee_g("ee_p2").addEventListener("click", () => ee_predG(2));
  ee_g("ee_p1").textContent = "1. " + NOMS[ES.cas]; ee_g(ES.cas === "s" ? "ee_c1" : "ee_c2").classList.add("ate_v");
  ee_message(ES.cas === "s" ? "Un glaçon est posé au soleil, l'autre à l'ombre (dans le dessin, ils sont dans un ordre au hasard). Devine lequel fondra le plus vite." : "Un glaçon est tenu dans la main, l'autre est posé à l'ombre. Devine lequel fondra le plus vite.");
  ee_maj();
}
function ee_predG(choix) {
  const dn = ee_donnees(); if (!ES || ES.mode !== "glacon" || ES.anime || !dn) return;
  const cas = ES.cas; ES.pred = choix; ee_message("Tu as deviné. Voyons...");
  ee_anim(() => {
    const ok = choix === 1, avant = ee_glaconOk(dn), neuf = !dn.glacon[cas]; dn.glacon[cas] = 1; if (neuf) ee_compte(dn, ok);
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + (cas === "s" ? "Le glaçon du soleil fond le plus vite : le soleil le réchauffe. À l'ombre, l'air est plus frais, donc il fond aussi, mais plus doucement." : "Le glaçon de la main fond le plus vite : la chaleur de ta peau passe dans la glace et la réchauffe. À l'ombre, il fond plus doucement.") + " Un glaçon qui fond ne disparaît pas : il devient de l'eau.";
    if (!avant && ee_glaconOk(dn)) { ee_donner(PIECES_GLACON); msg += " Tu as vu les deux cas : +" + PIECES_GLACON + " pièces !" + ee_trophee(); }
    else if (ee_glaconOk(dn)) msg += ee_trophee();
    ee_sauf(() => sauver());
    ee_fini(ok, msg, cas === "s" ? "Le glaçon du soleil a presque fondu, celui de l'ombre est encore là, un peu plus petit" : "Le glaçon de la main a presque fondu, celui de l'ombre est encore là, un peu plus petit");
  });
}
// --- deux soucoupes ---
function ee_sou() {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop();
  const s = d.sou;
  ES = { mode: "sou", type: "sou", gauche: Math.random() < 0.5, goutte: 0.8, p: 0, pred: s ? s.pred : null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>🥣 Deux soucoupes d'eau</b> : la même quantité d'eau, sur une table à l'abri de la pluie. Une soucoupe est au soleil, l'autre à l'ombre.</p>" + ee_cv("Deux soucoupes pleines d'eau, une au soleil et une à l'ombre");
  h += "<p class='ate_dom' id='ee_msg' role='status' aria-live='polite'></p>";
  h += "<p class='ate_p' id='ee_pr'><b>Plus tard, laquelle aura le moins d'eau ?</b></p><div class='ee_rg'><button type='button' class='ate_b ate_v' id='ee_p1'>1. Celle du soleil</button><button type='button' class='ate_b ate_v' id='ee_p2'>2. Celle de l'ombre</button></div>";
  h += "<div class='ee_rg'><button type='button' class='ate_b ate_v' id='ee_acc' style='display:none'>Voir quelques heures plus tard (accéléré)</button><button type='button' class='ate_b ate_v' id='ee_len' style='display:none'>Voir le lendemain du jeu</button><button type='button' class='ate_b' id='ee_neuf' style='display:none'>Poser de nouvelles soucoupes</button></div>";
  const b = [{ t: "Deux glaçons", cl: "", f: () => ee_glacon() }, { t: "La buée sur un verre froid", cl: "", f: () => ee_buee() }, { t: "L'eau", cl: "ate_g", f: () => ee_accueil() }];
  o.fenetre("Deux soucoupes d'eau", h, b, "Deux soucoupes d'eau. Devine laquelle aura le moins d'eau plus tard : 1 celle du soleil, 2 celle de l'ombre. Puis regarde quelques heures plus tard, ou le lendemain du jeu.", { "1": () => ee_predS(1), "2": () => ee_predS(2), "3": () => ee_voirS(false), "4": () => ee_voirS(true) });
  ee_g("ee_p1").addEventListener("click", () => ee_predS(1)); ee_g("ee_p2").addEventListener("click", () => ee_predS(2));
  ee_g("ee_acc").addEventListener("click", () => ee_voirS(false)); ee_g("ee_len").addEventListener("click", () => ee_voirS(true));
  ee_g("ee_neuf").addEventListener("click", () => { const dn = ee_donnees(); if (dn) { dn.sou = null; ee_sauf(() => sauver()); } ee_sou(); });
  if (!s) ee_message("Les deux soucoupes viennent d'être remplies d'eau. Devine : plus tard, laquelle en aura le moins ?");
  else if (ee_jour() > s.jour) ee_message("Tes soucoupes sont posées depuis hier (un jour de jeu a passé, et une journée de jeu dure environ 12 minutes). Tu peux regarder le lendemain, ou voir quelques heures plus tard en accéléré.");
  else ee_message("Tes soucoupes sont posées. Tu peux les regarder tout de suite quelques heures plus tard (c'est accéléré), ou revenir demain dans le jeu pour les voir le lendemain.");
  ee_maj();
}
function ee_predS(choix) {
  const dn = ee_donnees(); if (!ES || ES.mode !== "sou" || ES.anime || !dn || dn.sou) return;
  dn.sou = { jour: ee_jour(), pred: choix === 2 ? 2 : 1, len: 0 }; ES.pred = dn.sou.pred; ee_sauf(() => sauver());
  ee_message("Tu as deviné. Les soucoupes sont posées. Regardons quelques heures plus tard (c'est accéléré)...");
  ee_voirS(false);
}
function ee_voirS(lendemain) {
  const dn = ee_donnees(); if (!ES || ES.mode !== "sou" || ES.anime || !dn || !dn.sou) return;
  if (lendemain && ee_jour() <= dn.sou.jour) return;
  ES.goutte = lendemain ? 0.9 : 0.8; ee_message(lendemain ? "Le lendemain..." : "Quelques heures plus tard (accéléré)...");
  ee_anim(() => {
    const s = dn.sou, ok = s.pred === 1, premier = !ee_num(dn.eva); if (premier) { dn.eva = ee_jour(); ee_compte(dn, ok); }
    let msg = (premier ? (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") : "") + (lendemain ? "Le lendemain : " : "Quelques heures plus tard (c'est accéléré : en vrai, il faut attendre) : ") + "il reste moins d'eau dans la soucoupe du soleil. Au soleil, l'eau est plus chaude et s'évapore plus vite ; à l'ombre aussi, mais moins vite. L'eau n'a pas disparu : elle est partie dans l'air sous forme de vapeur d'eau, un gaz invisible (les pointillés du dessin).";
    if (premier) { ee_donner(PIECES_SOU); msg += " +" + PIECES_SOU + " pièces !"; }
    if (lendemain && !ee_num(dn.lend)) { dn.lend = ee_jour(); s.len = 1; ee_donner(PIECES_LEND); msg += " Tu as attendu le lendemain du jeu : +" + PIECES_LEND + " pièces !"; }
    if (lendemain) s.len = 1;
    if (!lendemain) msg += " Tes soucoupes restent posées : reviens demain dans le jeu pour les voir le lendemain.";
    msg += ee_trophee(); ee_sauf(() => sauver());
    ee_fini(ok, msg, "Il reste très peu d'eau dans la soucoupe du soleil et plus d'eau dans celle de l'ombre ; de la vapeur invisible est dessinée en pointillés");
  });
}
// --- la buée ---
function ee_buee(cas) {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop();
  ES = { mode: "buee", type: "buee", froid: cas !== "t", p: 0, pred: null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>🥛 La buée sur un verre</b> : un verre d'eau, posé sur une table dans une pièce, et on attend un peu. Il n'y a pas de glaçon dans l'eau et le verre n'est pas fêlé.</p>" + ee_cv("Un verre d'eau posé sur une table, avec de la vapeur d'eau invisible dessinée en pointillés autour");
  h += "<p class='ate_dom' id='ee_msg' role='status' aria-live='polite'></p>";
  h += "<div class='ee_rg' role='group' aria-label='Choisir le verre'><button type='button' class='ate_b' id='ee_c1'>Eau très froide</button><button type='button' class='ate_b' id='ee_c2'>Eau à la température de la pièce</button></div>";
  h += "<p class='ate_p'><b>Que va-t-il se passer à l'extérieur du verre ?</b></p><div class='ee_rg'><button type='button' class='ate_b ate_v' id='ee_p1'>1. Des gouttes apparaissent</button><button type='button' class='ate_b ate_v' id='ee_p2'>2. Il reste sec</button></div>";
  const b = [{ t: "Deux soucoupes d'eau", cl: "", f: () => ee_sou() }, { t: "Défi : remettre dans l'ordre", cl: "", f: () => ee_defi() }, { t: "L'eau", cl: "ate_g", f: () => ee_accueil() }];
  o.fenetre("La buée sur un verre", h, b, "La buée sur un verre. Devine ce qui se passe dehors du verre : 1 des gouttes apparaissent, 2 il reste sec. 3 change de verre.", { "1": () => ee_predB(true), "2": () => ee_predB(false), "3": () => ee_buee(ES && ES.froid ? "t" : "f") });
  ee_g("ee_c1").addEventListener("click", () => ee_buee("f")); ee_g("ee_c2").addEventListener("click", () => ee_buee("t"));
  ee_g("ee_p1").addEventListener("click", () => ee_predB(true)); ee_g("ee_p2").addEventListener("click", () => ee_predB(false));
  ee_g(ES.froid ? "ee_c1" : "ee_c2").classList.add("ate_v");
  ee_message(ES.froid ? "Le verre contient de l'eau très froide, sortie du réfrigérateur. La pièce est tiède. Devine ce qui se passe à l'extérieur du verre." : "Le verre contient de l'eau à la température de la pièce. Devine ce qui se passe à l'extérieur du verre.");
  ee_maj();
}
function ee_predB(choix) {
  const dn = ee_donnees(); if (!ES || ES.mode !== "buee" || ES.anime || !dn) return;
  const froid = ES.froid; ES.pred = choix; ee_message("Tu as deviné. Voyons...");
  ee_anim(() => {
    const ok = choix === froid, avant = ee_bueeOk(dn), cle = froid ? "f" : "t", neuf = !dn.buee[cle]; dn.buee[cle] = 1; if (neuf) ee_compte(dn, ok);
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + (froid ? "De fines gouttes d'eau apparaissent à l'extérieur du verre. Elles ne viennent pas de l'intérieur : le verre ne fuit pas ! Dans l'air de la pièce, il y a de la vapeur d'eau, un gaz invisible. En touchant le verre très froid, elle se refroidit et redevient de petites gouttes : c'est la buée. C'est la même idée que dans ton bocal-jardin." : "Le verre reste sec : il est à peu près aussi chaud que l'air de la pièce, donc la vapeur d'eau de l'air ne redevient pas liquide sur lui. Essaie avec le verre d'eau très froide !");
    if (!avant && ee_bueeOk(dn)) { ee_donner(PIECES_BUEE); msg += " Tu as vu les deux verres : +" + PIECES_BUEE + " pièces !" + ee_trophee(); }
    else if (ee_bueeOk(dn)) msg += ee_trophee();
    ee_sauf(() => sauver());
    ee_fini(ok, msg, froid ? "Le verre d'eau très froide est couvert de petites gouttes à l'extérieur" : "Le verre à la température de la pièce reste sec");
  });
}
// --- le défi : remettre dans l'ordre ---
function ee_defi() {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop();
  const serie = SERIES[d.tour % SERIES.length];
  ES = { mode: "defi", type: "defi", serie, suite: [], fini: false, anime: false, p: 0, jeton: 0 };
  let h = "<p class='ate_p'><b>🏅 Défi : " + esc(serie.titre) + "</b> : appuie sur les quatre étapes dans le bon ordre, de la première à la dernière. Si ce n'est pas la bonne, on réessaie, sans rien perdre.</p>";
  h += "<p class='ate_dom' id='ee_msg' role='status' aria-live='polite'>Quelle est la première étape ?</p><div class='ee_cd'>";
  serie.perm.forEach((v, i) => { h += "<button type='button' class='ate_b' id='ee_k" + i + "'>" + (i + 1) + ". " + esc(serie.cartes[v][0]) + "</button>"; });
  h += "</div><p class='ate_p'><b>Ton ordre :</b></p><ol class='ee_su' id='ee_su'></ol><div class='ee_rg'><button type='button' class='ate_b ate_v' id='ee_re' style='display:none'>Une autre série</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => ee_fiches() }, { t: "L'eau", cl: "ate_g", f: () => ee_accueil() }];
  o.fenetre("Défi : remettre dans l'ordre", h, b, "Défi : " + serie.titre + ". Appuie sur les étapes dans l'ordre, avec les touches 1 à 4.", { "1": () => ee_carte(0), "2": () => ee_carte(1), "3": () => ee_carte(2), "4": () => ee_carte(3) });
  serie.perm.forEach((v, i) => { ee_g("ee_k" + i).addEventListener("click", () => ee_carte(i)); });
  ee_g("ee_re").addEventListener("click", () => { const dn = ee_donnees(); if (dn) { dn.tour++; ee_sauf(() => sauver()); } ee_defi(); });
  ee_maj();
}
function ee_carte(i) {
  const dn = ee_donnees(); if (!ES || ES.mode !== "defi" || ES.fini || !dn || ES.suite.indexOf(i) >= 0) return;
  const k = ES.suite.length, v = ES.serie.perm[i];
  if (v !== k) { ee_message("Pas tout à fait, ce n'est pas grave ! Un petit indice pour l'étape " + (k + 1) + " : " + ES.serie.cartes[k][1]); ee_voir(); ee_sauf(() => sonEffet("clic")); return; }
  ES.suite.push(i);
  if (ES.suite.length < 4) { ee_message("Bien vu ! Quelle est l'étape suivante ?"); ee_sauf(() => sonEffet("soin")); ee_maj(); ee_voir(); return; }
  ES.fini = true;
  let msg = "Bravo, les quatre étapes sont dans l'ordre !";
  if (!ee_num(dn.defi)) { dn.defi = ee_jour(); ee_donner(PIECES_DEFI); ee_sauf(() => ajouterAuJournal("J'ai remis dans l'ordre les étapes du voyage de l'eau, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + ee_trophee(); }
  ee_sauf(() => sauver()); ee_maj(); ee_message(msg); const r = ee_g("ee_re"); if (r) r.style.display = "";
  ee_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); }); ee_sauf(() => sonEffet("soin")); ee_voir();
}

// ---------- les fiches ----------
function ee_fiches(id) {
  const o = ee_ou(), d = ee_donnees(); if (!o || !d) return;
  ee_css(); ee_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + ee_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => ee_fiches(k) }));
    b.push({ t: "L'eau", cl: "ate_g", f: () => ee_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => ee_fiches(k); });
    return o.fenetre("Les fiches de l'eau", h, b, "Les fiches de l'eau. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; ee_donner(PIECES_FICHE); ee_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + ee_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "casserole" ? "" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => ee_fiches() }, { t: "L'eau", cl: "ate_g", f: () => ee_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => ee_fiches() });
}
function etatsdeleauOuvrir() { ee_accueil(); }

// ---------- l'onglet « L'eau » du carnet ----------
function etatsdeleauHtml() {
  const d = ee_donnees();
  let h = "<div id='ee_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>💧 L'eau sous toutes ses formes</h3><button type='button' class='k_btn' onclick='etatsdeleauEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'eau apparaît quand une partie est lancée.</p></div>";
  ee_css();
  h += "<p>À l'atelier de Charlie, tu regardes la glace, l'eau et la vapeur : on devine d'abord, puis on regarde. Glaçons : <b>" + (ee_glaconOk(d) ? "vus" : "pas encore") + "</b> · soucoupes : <b>" + (ee_num(d.eva) ? "vues" : d.sou ? "posées" : "pas encore") + "</b>" + (ee_num(d.lend) ? " (et revues le lendemain)" : "") + " · buée : <b>" + (ee_bueeOk(d) ? "vue" : "pas encore") + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · défi : <b>" + (ee_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ee_nbVues(d) + " sur 4</b>" + (etatsdeleauComplet(ee_partie()) ? " · 🏆 Trophée « Eau en voyage »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = ee_image(); if (im && ee_bueeOk(d)) h += "<img class='ee_im' alt='Un verre d&#39;eau très froide couvert de petites gouttes' src='" + im + "'>";
  const L = [];
  if (d.glacon.s) L.push("Un glaçon fond plus vite au soleil qu'à l'ombre.");
  if (d.glacon.m) L.push("Un glaçon fond plus vite dans la main qu'à l'ombre.");
  if (ee_num(d.eva)) L.push("L'eau d'une soucoupe disparaît plus vite au soleil : elle s'évapore et part dans l'air sous forme de vapeur d'eau, invisible.");
  if (d.buee.f) L.push("La buée sur un verre froid vient de la vapeur d'eau de l'air, qui redevient de l'eau sur le verre froid.");
  if (L.length) h += "<p><b>Ce que tu as vu :</b></p><ul>" + L.map(t => "<li>" + esc(t) + "</li>").join("") + "</ul>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function etatsdeleauEcouter() { ee_sauf(() => { const el = document.getElementById("ee_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "etatsdeleau" }); }); }

function etatsdeleauEssais() {
  return { donnees: ee_donnees, accueil: ee_accueil, glacon: ee_glacon, sou: ee_sou, buee: ee_buee, defi: ee_defi, fiches: ee_fiches, etat: () => ES, series: SERIES,
    html: etatsdeleauHtml, predG: ee_predG, predS: ee_predS, voirS: ee_voirS, predB: ee_predB, carte: ee_carte };
}
window.etatsdeleauOuvrir = etatsdeleauOuvrir; window.etatsdeleauHtml = etatsdeleauHtml; window.etatsdeleauEcouter = etatsdeleauEcouter; window.etatsdeleauComplet = etatsdeleauComplet; window.etatsdeleauEssais = etatsdeleauEssais;
ee_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("etatsdeleau", "L'eau", etatsdeleauHtml, "village"); });
})();
