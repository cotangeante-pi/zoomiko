// aimants.js : LES AIMANTS (A-FAIRE section 46, Codeur 211).
// Dans la fenêtre de l'atelier de Charlie (famille « Lumière, aimants et électricité ») : on essaie un aimant sur des objets (on devine d'abord « attiré ou pas », sans pénalité, puis on regarde :
//   l'objet glisse vers l'aimant ou reste en place ; animation canvas 2D, tout de suite si « réduire les animations »), on essaie deux aimants (pôles différents : ils s'attirent ; pôles identiques : ils se repoussent),
//   on vérifie que l'aimant agit à travers une feuille de papier, puis défi doux : trier 6 objets en « attirés / pas attirés ». Surprise vraie : l'aluminium et les pièces de 20 centimes ne sont pas attirés.
// Faits retenus : l'aimant attire le fer, le nickel, le cobalt et la plupart des aciers ; trombone, clou, pièce de 1 centime (acier recouvert de cuivre), boîte de conserve (acier) : attirés ;
//   pièce de 20 centimes (alliage à base de cuivre), aluminium, gomme, bouchon de liège, crayon en bois, bille de verre, plastique, caoutchouc : pas attirés. Les pièces de 1 et 2 euros, les cuillères en inox, les clés : ça varie, donc absents du jeu.
// INTERFACE (globales) : aimantsOuvrir() ; aimantsHtml() / aimantsEcouter() : onglet du carnet ; aimantsComplet(partie) : trophée ; aimantsEssais()
// DONNÉES : partie.aimants = { v, defi: jour, papier: jour, surprise: jour, poles: { a: 1, r: 1 }, objets: { id: 1 }, vues: { attire, poles, papier, terre : 1 }, bons, essais, tour }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_POLES = 3, PIECES_PAPIER = 3, PIECES_FICHE = 2;
const SECURITE = "Ne mets jamais un aimant dans ta bouche. Si un petit enfant en avale un, préviens tout de suite un adulte. Les petits aimants se rangent loin des petits enfants.";
const W = 330, H = 160, HW = { trombone: 12, clou: 24, piece1: 14, piece20: 14, conserve: 14, alu: 20, gomme: 18, bouchon: 9, crayon: 24, bille: 13, brique: 20, elastique: 18 }, FOND = "#f2efe6";
const OBJ = [
  { id: "trombone", nom: "Trombone", le: "le trombone", oui: true, t: "Un trombone est en acier, un métal qui contient du fer : l'aimant l'attire." },
  { id: "clou", nom: "Clou", le: "le clou", oui: true, t: "Un clou est en fer ou en acier : l'aimant l'attire." },
  { id: "piece1", nom: "Pièce de 1 centime", le: "la pièce de 1 centime", oui: true, t: "Les pièces de 1, 2 et 5 centimes sont faites d'acier recouvert de cuivre : l'acier est attiré par l'aimant." },
  { id: "conserve", nom: "Boîte de conserve", le: "la boîte de conserve", oui: true, t: "Une boîte de conserve est en acier (recouvert d'une très fine couche d'étain) : l'aimant l'attire." },
  { id: "piece20", nom: "Pièce de 20 centimes", le: "la pièce de 20 centimes", oui: false, sur: true, t: "Les pièces de 10, 20 et 50 centimes sont faites d'un alliage à base de cuivre : l'aimant ne les attire pas. Surprise : c'est du métal, mais pas attiré !" },
  { id: "alu", nom: "Papier d'aluminium", le: "le papier d'aluminium", oui: false, sur: true, t: "L'aluminium est un métal, mais l'aimant ne l'attire pas. Surprise : tous les métaux ne sont pas attirés !" },
  { id: "gomme", nom: "Gomme", le: "la gomme", oui: false, t: "Une gomme est en caoutchouc ou en plastique : l'aimant ne l'attire pas." },
  { id: "bouchon", nom: "Bouchon de liège", le: "le bouchon de liège", oui: false, t: "Le liège vient de l'écorce d'un arbre : l'aimant ne l'attire pas." },
  { id: "crayon", nom: "Crayon en bois", le: "le crayon en bois", oui: false, t: "Le bois n'est pas attiré par l'aimant." },
  { id: "bille", nom: "Bille de verre", le: "la bille de verre", oui: false, t: "Le verre n'est pas attiré par l'aimant." },
  { id: "brique", nom: "Brique en plastique", le: "la brique en plastique", oui: false, t: "Le plastique n'est pas attiré par l'aimant." },
  { id: "elastique", nom: "Élastique", le: "l'élastique", oui: false, t: "Un élastique est en caoutchouc : l'aimant ne l'attire pas." }
];
const PAR_ID = {}; OBJ.forEach((o, k) => { o.k = k; PAR_ID[o.id] = o; });
const SERIES = [["trombone", "piece20", "gomme", "clou", "alu", "piece1"], ["conserve", "bouchon", "trombone", "alu", "piece20", "clou"], ["bille", "piece1", "conserve", "crayon", "piece20", "clou"], ["brique", "clou", "alu", "trombone", "elastique", "conserve"]];
const IDS_FICHES = ["attire", "poles", "papier", "terre"];
const FICHES = {
  attire: { nom: "Ce que l'aimant attire", ico: "🧲",
    t: "Un aimant attire le fer, le nickel, le cobalt et la plupart des aciers (l'acier est du fer mélangé à un peu de carbone). Un trombone et un clou sont attirés. Le bois, le papier, le plastique, le verre, le caoutchouc et l'aluminium ne le sont pas. Pour les pièces d'euro, ça dépend : celles de 1, 2 et 5 centimes sont en acier recouvert de cuivre, donc attirées ; celles de 10, 20 et 50 centimes sont en alliage à base de cuivre, donc pas attirées. Pour les pièces de 1 et 2 euros et pour les cuillères en inox, on ne peut pas savoir d'avance : cela dépend des métaux utilisés." },
  poles: { nom: "Les deux pôles", ico: "🔴",
    t: "Un aimant a deux pôles (ses deux bouts) : un pôle nord et un pôle sud. Deux pôles identiques se repoussent (nord contre nord, ou sud contre sud). Deux pôles différents s'attirent (nord contre sud). C'est pour cela qu'un aimant retourné ne se comporte plus pareil face à un autre." },
  papier: { nom: "À travers le papier", ico: "📄",
    t: "La force d'un aimant passe à travers une feuille de papier, du plastique mince ou du tissu : le papier n'est pas attiré, mais il ne l'arrête pas. Plus l'aimant est loin, plus sa force est faible, et à travers quelque chose de très épais, il n'attire presque plus rien." },
  terre: { nom: "La Terre, un grand aimant", ico: "🌍",
    t: "La Terre se comporte comme un très grand aimant. C'est grâce à cela que la boussole marche : son aiguille est un petit aimant, libre de tourner, qui s'aligne sur ce grand aimant et dont un bout montre à peu près le nord. Près d'un autre aimant ou d'un gros morceau de fer, la boussole peut se tromper." }
};

// ---------- petits outils ----------
function am_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function am_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function am_att(o) { return /^l[ae] /.test(o.le) && !/^le /.test(o.le) || /^la /.test(o.le) ? "attirée" : "attiré"; }
function am_cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function am_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function am_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function am_ou() { return window.atelierOutils || null; }
function am_jour() { const a = am_amb(); return a && am_num(a.jour) ? Math.floor(a.jour) : 0; }
function am_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function am_donner(n) { const p = am_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; am_sauf(() => majEquipe()); am_sauf(() => sonEffet("piece")); } }
function am_trophee() {
  let tro = ""; const p = am_partie();
  am_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) am_sauf(() => sauver());
  return tro;
}
function am_donnees() {
  const p = am_partie(); if (!p) return null;
  let d = p.aimants;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.aimants = {};
  d.v = 1;
  ["defi", "papier", "surprise"].forEach(k => { if (!(am_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = am_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = am_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = am_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  [["vues", IDS_FICHES], ["poles", ["a", "r"]]].forEach(c => {
    if (!d[c[0]] || typeof d[c[0]] !== "object" || Array.isArray(d[c[0]])) d[c[0]] = {};
    for (const k of Object.keys(d[c[0]])) { if (c[1].indexOf(k) < 0 || !d[c[0]][k]) delete d[c[0]][k]; else d[c[0]][k] = 1; }
  });
  if (!d.objets || typeof d.objets !== "object" || Array.isArray(d.objets)) d.objets = {};
  for (const k of Object.keys(d.objets)) { if (!PAR_ID[k] || !d.objets[k]) delete d.objets[k]; else d.objets[k] = 1; }
  return d;
}
function am_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function am_polesOk(d) { return !!d && !!d.poles.a && !!d.poles.r; }
function aimantsComplet(p) { try { const d = p && p.aimants; return !!d && am_num(d.defi) && d.defi >= 0 && am_num(d.papier) && d.papier >= 0 && !!d.poles && !!d.poles.a && !!d.poles.r && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function am_etiquette(ctx, txt, x, y, taille, coul) { ctx.save(); ctx.font = "bold " + (taille || 14) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function am_objet(ctx, id, x, y) {   // objet posé : (x, y) = milieu du bas
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.5; ctx.strokeStyle = "#3a2a1a"; ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (id === "trombone") { ctx.strokeStyle = "#8d949a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-5, -26); ctx.arc(0, -26, 5, Math.PI, 0); ctx.lineTo(5, -8); ctx.arc(0, -8, 5, 0, Math.PI); ctx.lineTo(-10, -26); ctx.arc(-3, -26, 7, Math.PI, 0); ctx.stroke(); }
  else if (id === "clou") { ctx.fillStyle = "#7c8288"; ctx.fillRect(-22, -5, 36, 3); ctx.strokeRect(-22, -5, 36, 3); ctx.fillStyle = "#9aa0a6"; ctx.fillRect(-26, -9, 5, 11); ctx.strokeRect(-26, -9, 5, 11); ctx.beginPath(); ctx.moveTo(14, -5); ctx.lineTo(24, -3.5); ctx.lineTo(14, -2); ctx.fill(); }
  else if (id === "piece1" || id === "piece20") { const cu = id === "piece1"; ctx.fillStyle = cu ? "#c4713d" : "#d8b24a"; ctx.beginPath(); ctx.ellipse(0, -14, 14, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = cu ? "#a65a2c" : "#b8922c"; ctx.beginPath(); ctx.ellipse(0, -14, 9, 9, 0, 0, 7); ctx.fill(); am_etiquette(ctx, cu ? "1" : "20", 0, -10, 12, "#fff7e0"); }
  else if (id === "conserve") { ctx.fillStyle = "#b9c0c6"; ctx.fillRect(-14, -34, 28, 34); ctx.strokeRect(-14, -34, 28, 34); ctx.fillStyle = "#d44a3a"; ctx.fillRect(-14, -24, 28, 12); ctx.strokeRect(-14, -24, 28, 12); ctx.beginPath(); ctx.ellipse(0, -34, 14, 4, 0, 0, 7); ctx.fillStyle = "#d9dee2"; ctx.fill(); ctx.stroke(); }
  else if (id === "alu") { ctx.fillStyle = "#d6dadd"; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-20, -14); ctx.lineTo(-8, -26); ctx.lineTo(4, -20); ctx.lineTo(16, -28); ctx.lineTo(20, -10); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#9ca3a8"; ctx.beginPath(); ctx.moveTo(-8, -26); ctx.lineTo(-4, -8); ctx.lineTo(4, -20); ctx.moveTo(-4, -8); ctx.lineTo(10, -6); ctx.stroke(); }
  else if (id === "gomme") { ctx.fillStyle = "#f2a6b6"; ctx.fillRect(-18, -16, 36, 16); ctx.strokeRect(-18, -16, 36, 16); ctx.fillStyle = "#4a6ab8"; ctx.fillRect(-18, -16, 12, 16); ctx.strokeRect(-18, -16, 12, 16); }
  else if (id === "bouchon") { ctx.fillStyle = "#d8b27a"; ctx.fillRect(-9, -26, 18, 26); ctx.strokeRect(-9, -26, 18, 26); ctx.fillStyle = "#c29a5e"; ctx.fillRect(-5, -20, 2, 2); ctx.fillRect(2, -10, 2, 2); }
  else if (id === "crayon") { ctx.fillStyle = "#e8b82a"; ctx.fillRect(-26, -9, 38, 9); ctx.strokeRect(-26, -9, 38, 9); ctx.fillStyle = "#f0d6a6"; ctx.beginPath(); ctx.moveTo(12, -9); ctx.lineTo(24, -4.5); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#3a3a3a"; ctx.beginPath(); ctx.moveTo(21, -5.8); ctx.lineTo(24, -4.5); ctx.lineTo(21, -3.2); ctx.fill(); ctx.fillStyle = "#e07a8a"; ctx.fillRect(-26, -9, 6, 9); }
  else if (id === "bille") { ctx.fillStyle = "rgba(120,190,230,.75)"; ctx.beginPath(); ctx.arc(0, -13, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(-3, -16, 7, 3.4, 4.6); ctx.stroke(); ctx.strokeStyle = "#e0507a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.quadraticCurveTo(0, -20, 9, -10); ctx.stroke(); }
  else if (id === "brique") { ctx.fillStyle = "#d8403a"; ctx.fillRect(-20, -16, 40, 16); ctx.strokeRect(-20, -16, 40, 16); ctx.fillRect(-14, -21, 9, 5); ctx.strokeRect(-14, -21, 9, 5); ctx.fillRect(5, -21, 9, 5); ctx.strokeRect(5, -21, 9, 5); }
  else if (id === "elastique") { ctx.strokeStyle = "#d89a2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -10, 18, 9, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -10, 12, 5, 0, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function am_barre(ctx, x, y, w, h, gauche, droite, etiq) {   // aimant droit : deux moitiés (N rouge, S bleue)
  const c = l => l === "N" ? "#d8403a" : "#2a62c0";
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = "#3a2a1a";
  ctx.fillStyle = c(gauche); ctx.fillRect(x, y, w / 2, h); ctx.fillStyle = c(droite); ctx.fillRect(x + w / 2, y, w / 2, h); ctx.strokeRect(x, y, w, h);
  am_etiquette(ctx, gauche, x + w / 4, y + h / 2 + 6, 18, "#fff"); am_etiquette(ctx, droite, x + 3 * w / 4, y + h / 2 + 6, 18, "#fff");
  if (etiq) am_etiquette(ctx, etiq, x + w / 2, y + h + 17, 12);
  ctx.restore();
}
function am_gros(ctx, id, x) { ctx.save(); ctx.translate(x, 150); ctx.scale(1.4, 1.4); am_objet(ctx, id, 0, 0); ctx.restore(); }
// S : { type: "obj" | "poles" | "papier", id, p (0..1 : avancement), oui (bool), flip }
function am_scene(ctx, S) {
  ctx.save(); ctx.translate(0, -26);
  ctx.fillStyle = "#e2d6bd"; ctx.fillRect(0, 150, W, 40);
  ctx.fillStyle = "#cdbf9f"; ctx.fillRect(0, 150, W, 3);
  const e = S.p < 0.5 ? 2 * S.p * S.p : 1 - Math.pow(-2 * S.p + 2, 2) / 2;
  if (S.type === "poles") {
    const gap = 60 - (S.oui ? 60 * e : 0) + (S.oui ? 0 : 50 * e);
    am_barre(ctx, 20, 110, 90, 40, "N", "S", "aimant fixe");
    am_barre(ctx, 110 + gap, 110, 90, 40, S.flip ? "S" : "N", S.flip ? "N" : "S", "aimant mobile");
    ctx.fillStyle = "#3a2a1a"; [40, 90, 130 + gap, 180 + gap].forEach(c => { ctx.beginPath(); ctx.arc(c, 154, 5, 0, 7); ctx.fill(); });
    ctx.restore(); return;
  }
  const mx = 215;
  am_barre(ctx, mx, 112, 90, 38, "S", "N", "aimant");
  if (S.type === "papier") {
    const x1 = mx - 14 - 12 * 1.4 - 1, x = 60 + (x1 - 60) * (S.oui ? e : 0);
    ctx.save(); ctx.fillStyle = "#fffefa"; ctx.strokeStyle = "#8a8a80"; ctx.lineWidth = 1.5; ctx.fillRect(mx - 14, 60, 6, 90); ctx.strokeRect(mx - 14, 60, 6, 90); ctx.restore();
    am_etiquette(ctx, "feuille de papier", mx - 11, 52, 12);
    am_gros(ctx, "trombone", x);
    ctx.restore(); return;
  }
  const x0 = 60, x1 = mx - 1 - (HW[S.id] || 16) * 1.4, x = x0 + (x1 - x0) * (S.oui ? e : 0);
  am_gros(ctx, S.id, x); ctx.restore();
}
function am_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); am_scene(ctx, S); }
const IMG = {};
function am_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = am_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; am_peindre(cv, { type: "obj", id: "trombone", p: 1, oui: true }); return cv.toDataURL("image/png"); }) || "";
}
function am_css() {
  if (document.getElementById("am_css")) return;
  const s = document.createElement("style"); s.id = "am_css";
  s.textContent = ".am_cv{display:block;width:min(100%,360px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b04030;background:" + FOND + "}" +
    "@media (max-height:450px){.am_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/160}}" +
    ".am_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b04030}" +
    ".am_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.am_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".am_cy{flex-wrap:nowrap}.am_cy .am_val{flex:1 1 0;min-width:0;max-width:16em}.am_val{font-weight:700;min-width:9em;text-align:center}" +
    ".am_tri{display:flex;gap:8px;margin:6px 0}.am_tri div{flex:1 1 0;min-width:0;border:2px dashed #b04030;border-radius:8px;padding:6px 8px;background:#fffdf5;font-size:.92em}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "obj" | "poles" | "papier" | "defi", id, flip, pred, p, anime, jeton, ... }
let JET = 0;
function am_stop() { JET++; if (ES) ES.anime = false; }
function am_message(t) { const m = document.getElementById("am_msg"); if (m) m.textContent = t; }
function am_voir() { am_sauf(() => { const c = document.getElementById(innerHeight > 450 ? "am_cv" : "am_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function am_repeindre() { const cv = document.getElementById("am_cv"); if (cv && ES) am_sauf(() => am_peindre(cv, ES)); }
function am_anim(fin) {   // fait avancer ES.p de 0 à 1 (tout de suite si « réduire les animations »)
  const jeton = ++JET; ES.jeton = jeton;
  if (am_reduit()) { ES.p = 1; ES.anime = false; am_repeindre(); fin(); am_maj(); return; }
  ES.anime = true; ES.p = 0; am_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !document.getElementById("am_cv")) return;
    const s = (now - t0) / 1300;
    if (s >= 1) { ES.p = 1; ES.anime = false; am_repeindre(); fin(); am_maj(); return; }
    ES.p = s; am_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function am_accueil(message) {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un aimant attire certains objets, mais pas tous ! Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🧲</span><div><b>Essayer l'aimant</b><div class='ate_s'>Un objet, un aimant : attiré ou pas ? (" + Object.keys(d.objets).length + " objets sur " + OBJ.length + " essayés)</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🔴</span><div><b>Deux aimants</b> " + (am_polesOk(d) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>Ils s'attirent ou se repoussent, selon les pôles.</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>📄</span><div><b>À travers le papier</b> " + (am_num(d.papier) ? "<span class='ate_ok'>Vu !</span>" : "") + "<div class='ate_s'>L'aimant agit-il à travers une feuille ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : trier six objets</b> " + (am_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Attirés ou pas attirés ?</div></div></div>";
  h += "<p class='ate_p'>Objets essayés : <b>" + Object.keys(d.objets).length + " sur " + OBJ.length + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · deux aimants : <b>" + (am_polesOk(d) ? "vu" : "pas encore") + "</b> · papier : <b>" + (am_num(d.papier) ? "vu" : "pas encore") + "</b> · défi : <b>" + (am_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + am_nbVues(d) + " sur 4</b>" + (aimantsComplet(am_partie()) ? " · 🏆 Trophée « Attire ou pas »" : "") + "</p>";
  const b = [
    { t: "Essayer l'aimant", cl: "ate_v", f: () => am_obj() },
    { t: "Deux aimants", cl: am_polesOk(d) ? "" : "ate_v", f: () => am_poles() },
    { t: "À travers le papier", cl: am_num(d.papier) ? "" : "ate_v", f: () => am_papier() },
    { t: "Défi : trier six objets", cl: am_num(d.defi) ? "" : "ate_v", f: () => am_defi() },
    { t: "Les fiches", cl: "", f: () => am_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Les aimants", h, b, (message || "") + " Les aimants. Charlie : devine d'abord si l'aimant attire l'objet, puis regarde. " + SECURITE, { "1": () => am_obj(), "2": () => am_poles(), "3": () => am_papier(), "4": () => am_defi(), "5": () => am_fiches() });
}
const CV = "<canvas id='am_cv' class='am_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Un aimant et un objet posés sur une table'></canvas>";
function am_selecteur() {
  return "<div class='am_rg am_cy' role='group' aria-label='Choisir l&#39;objet'><button type='button' class='ate_b' id='am_pm' aria-label='Objet précédent'>‹</button><span class='am_val' id='am_nom' aria-live='polite'></span><button type='button' class='ate_b' id='am_pp' aria-label='Objet suivant'>›</button></div>";
}
function am_g(id) { return document.getElementById(id); }
function am_maj() {
  if (!ES) return;
  const nom = am_g("am_nom"); if (nom && ES.id) nom.textContent = PAR_ID[ES.id].nom;
  ["am_pm", "am_pp", "am_p1", "am_p2", "am_flip", "am_re"].forEach(i => { const e = am_g(i); if (e) e.disabled = !!ES.anime; });
  if (ES.mode === "defi") {
    const dn = ES.fini;
    ["am_p1", "am_p2"].forEach(i => { const e = am_g(i); if (e) e.disabled = !!ES.anime || !!ES.attente || dn; });
    const sv = am_g("am_suiv"); if (sv) { sv.disabled = !!ES.anime || (!ES.attente && !dn); sv.style.display = ES.attente || dn ? "" : "none"; }
    const t = am_g("am_tri"); if (t) t.innerHTML = "<div><b>Attirés :</b> " + (ES.tri.oui.map(i => esc(PAR_ID[i].nom)).join(", ") || "…") + "</div><div><b>Pas attirés :</b> " + (ES.tri.non.map(i => esc(PAR_ID[i].nom)).join(", ") || "…") + "</div>";
  }
  am_repeindre();
}
function am_suivant(sens) {
  if (!ES || ES.anime) return;
  const k = (OBJ.findIndex(o => o.id === ES.id) + sens + OBJ.length) % OBJ.length;
  ES.id = OBJ[k].id; ES.pred = null; ES.p = 0; ES.oui = false;
  am_maj(); am_message("Devine : l'aimant va-t-il attirer cet objet ?");
}
// --- essai libre d'un objet ---
function am_obj() {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop();
  ES = { mode: "obj", type: "obj", id: "trombone", p: 0, oui: false, pred: null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>🧲 Essayer l'aimant</b> : choisis un objet, devine, puis regarde. Se tromper ne coûte rien.</p>" + CV;
  h += "<p class='ate_dom' id='am_msg' role='status' aria-live='polite'>Devine : l'aimant va-t-il attirer cet objet ?</p>" + am_selecteur();
  h += "<p class='ate_p'><b>L'aimant attire-t-il cet objet ?</b></p><div class='am_rg'><button type='button' class='ate_b ate_v' id='am_p1'>1. Oui, attiré</button><button type='button' class='ate_b ate_v' id='am_p2'>2. Non, pas attiré</button></div>";
  const b = [{ t: "Deux aimants", cl: "", f: () => am_poles() }, { t: "Défi : trier six objets", cl: "", f: () => am_defi() }, { t: "Les aimants", cl: "ate_g", f: () => am_accueil() }];
  o.fenetre("Essayer l'aimant", h, b, "Essayer l'aimant. Choisis un objet, puis devine : 1 attiré, 2 pas attiré. Regarde ensuite ce que fait l'aimant. " + SECURITE.split(".")[0] + ".", { "1": () => am_pred(true), "2": () => am_pred(false) });
  am_g("am_pm").addEventListener("click", () => am_suivant(-1)); am_g("am_pp").addEventListener("click", () => am_suivant(1));
  am_g("am_p1").addEventListener("click", () => am_pred(true)); am_g("am_p2").addEventListener("click", () => am_pred(false));
  am_maj();
}
function am_pred(choix) {
  const dn = am_donnees(); if (!ES || ES.mode !== "obj" || ES.anime || !dn) return;
  const ob = PAR_ID[ES.id], id = ES.id; ES.pred = choix; ES.oui = ob.oui;
  am_message("Tu as deviné. Voyons ce que fait l'aimant...");
  am_anim(() => {
    const ok = choix === ob.oui, neuf = !dn.objets[id]; dn.objets[id] = 1;
    if (neuf) { dn.essais++; if (ok) dn.bons++; }
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + am_cap(ob.le) + (ob.oui ? " est " : " n'est pas ") + am_att(ob) + " par l'aimant. " + ob.t;
    if (ob.sur && !am_num(dn.surprise)) dn.surprise = am_jour();
    am_sauf(() => sauver()); am_message(msg);
    const cv = am_g("am_cv"); if (cv) cv.setAttribute("aria-label", am_cap(ob.le) + (ob.oui ? " glisse vers l'aimant et colle." : " reste en place : l'aimant ne l'attire pas."));
    am_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    am_sauf(() => sonEffet(ok ? "soin" : "clic")); am_voir();
  });
}
// --- deux aimants ---
function am_poles() {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop();
  ES = { mode: "poles", type: "poles", flip: false, p: 0, oui: true, pred: null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>🔴 Deux aimants</b> : le rouge est le pôle nord (N), le bleu est le pôle sud (S). L'aimant de droite peut être retourné. Les deux sont sur de petits chariots.</p>" + CV;
  h += "<p class='ate_dom' id='am_msg' role='status' aria-live='polite'>Devine : que vont faire les deux aimants ?</p>";
  h += "<div class='am_rg'><button type='button' class='ate_b' id='am_flip'>Retourner l'aimant de droite</button></div>";
  h += "<p class='ate_p'><b>Que vont-ils faire ?</b></p><div class='am_rg'><button type='button' class='ate_b ate_v' id='am_p1'>1. Ils s'attirent</button><button type='button' class='ate_b ate_v' id='am_p2'>2. Ils se repoussent</button></div>";
  const b = [{ t: "Essayer l'aimant", cl: "", f: () => am_obj() }, { t: "Les aimants", cl: "ate_g", f: () => am_accueil() }];
  o.fenetre("Deux aimants", h, b, "Deux aimants. Le rouge est le pôle nord, le bleu le pôle sud. Tu peux retourner l'aimant de droite. Devine : 1 ils s'attirent, 2 ils se repoussent.", { "1": () => am_predP(true), "2": () => am_predP(false), "3": () => am_flip() });
  am_g("am_flip").addEventListener("click", () => am_flip());
  am_g("am_p1").addEventListener("click", () => am_predP(true)); am_g("am_p2").addEventListener("click", () => am_predP(false));
  am_maj();
}
function am_flip() {
  if (!ES || ES.mode !== "poles" || ES.anime) return;
  ES.flip = !ES.flip; ES.p = 0; ES.pred = null; am_maj(); am_message("L'aimant de droite est retourné. Devine : que vont-ils faire ?");
  const cv = am_g("am_cv"); if (cv) cv.setAttribute("aria-label", "Deux aimants face à face : " + (ES.flip ? "sud contre sud" : "sud contre nord"));
}
function am_predP(choix) {
  const dn = am_donnees(); if (!ES || ES.mode !== "poles" || ES.anime || !dn) return;
  const att = !ES.flip, flip = ES.flip; ES.oui = att; ES.pred = choix;
  am_message("Tu as deviné. Voyons...");
  am_anim(() => {
    const ok = choix === att, avant = am_polesOk(dn); dn.poles[att ? "a" : "r"] = 1;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + (att ? "Un pôle sud face à un pôle nord : deux pôles différents s'attirent. Les aimants se rapprochent." : "Un pôle sud face à un pôle sud : deux pôles identiques se repoussent. Les aimants s'éloignent.");
    if (!avant && am_polesOk(dn)) { am_donner(PIECES_POLES); msg += " Tu as vu les deux cas : +" + PIECES_POLES + " pièces !" + am_trophee(); }
    am_sauf(() => sauver()); am_message(msg);
    const cv = am_g("am_cv"); if (cv) cv.setAttribute("aria-label", att ? "Les deux aimants se rapprochent et se collent" : "Les deux aimants s'éloignent l'un de l'autre");
    am_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    am_sauf(() => sonEffet(ok ? "soin" : "clic")); am_voir(); void flip;
  });
}
// --- à travers le papier ---
function am_papier() {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop();
  ES = { mode: "papier", type: "papier", p: 0, oui: true, pred: null, anime: false, jeton: 0 };
  let h = "<p class='ate_p'><b>📄 À travers le papier</b> : on glisse une feuille de papier entre l'aimant et un trombone.</p>" + CV;
  h += "<p class='ate_dom' id='am_msg' role='status' aria-live='polite'>Devine : le trombone va-t-il quand même être attiré, malgré la feuille ?</p>";
  h += "<div class='am_rg'><button type='button' class='ate_b ate_v' id='am_p1'>1. Oui, il est attiré</button><button type='button' class='ate_b ate_v' id='am_p2'>2. Non, la feuille bloque</button></div><div class='am_rg'><button type='button' class='ate_b' id='am_re'>Recommencer</button></div>";
  const b = [{ t: "Essayer l'aimant", cl: "", f: () => am_obj() }, { t: "Les aimants", cl: "ate_g", f: () => am_accueil() }];
  o.fenetre("À travers le papier", h, b, "À travers le papier. Une feuille est entre l'aimant et un trombone. Devine : 1 il est attiré quand même, 2 la feuille bloque.", { "1": () => am_predPa(true), "2": () => am_predPa(false) });
  am_g("am_p1").addEventListener("click", () => am_predPa(true)); am_g("am_p2").addEventListener("click", () => am_predPa(false));
  am_g("am_re").addEventListener("click", () => { if (ES && !ES.anime) { ES.p = 0; ES.pred = null; am_maj(); am_message("Devine : le trombone va-t-il quand même être attiré ?"); } });
  am_maj();
}
function am_predPa(choix) {
  const dn = am_donnees(); if (!ES || ES.mode !== "papier" || ES.anime || !dn) return;
  ES.pred = choix; am_message("Tu as deviné. Voyons...");
  am_anim(() => {
    const ok = choix === true; let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + "Le trombone glisse vers l'aimant et se colle contre la feuille : la force de l'aimant passe à travers le papier.";
    if (!am_num(dn.papier)) { dn.papier = am_jour(); am_donner(PIECES_PAPIER); msg += " +" + PIECES_PAPIER + " pièces !" + am_trophee(); }
    am_sauf(() => sauver()); am_message(msg);
    const cv = am_g("am_cv"); if (cv) cv.setAttribute("aria-label", "Le trombone s'est collé contre la feuille, du côté opposé à l'aimant");
    am_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    am_sauf(() => sonEffet(ok ? "soin" : "clic")); am_voir();
  });
}
// --- le défi : trier six objets ---
function am_defi() {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop();
  const serie = SERIES[d.tour % SERIES.length].slice();
  ES = { mode: "defi", type: "obj", serie, k: 0, id: serie[0], p: 0, oui: false, anime: false, jeton: 0, tri: { oui: [], non: [] }, attente: false, fini: false, ratees: 0 };
  let h = "<p class='ate_p'><b>🏅 Défi : trier six objets</b> : pour chaque objet, dis si l'aimant l'attire ou pas. Si ce n'est pas le bon, on réessaie, sans rien perdre.</p>" + CV;
  h += "<p class='ate_p' id='am_nom' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='am_msg' role='status' aria-live='polite'>Objet 1 sur 6. L'aimant l'attire-t-il ?</p>";
  h += "<div class='am_rg'><button type='button' class='ate_b ate_v' id='am_p1'>1. Attiré</button><button type='button' class='ate_b ate_v' id='am_p2'>2. Pas attiré</button></div><div class='am_rg'><button type='button' class='ate_b ate_v' id='am_suiv' style='display:none'>Objet suivant</button></div><div class='am_tri' id='am_tri'></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => am_fiches() }, { t: "Les aimants", cl: "ate_g", f: () => am_accueil() }];
  o.fenetre("Défi : trier six objets", h, b, "Défi : trier six objets. Pour chaque objet, 1 attiré ou 2 pas attiré. Appuie sur 3 pour l'objet suivant.", { "1": () => am_repDefi(true), "2": () => am_repDefi(false), "3": () => am_suivDefi() });
  am_g("am_p1").addEventListener("click", () => am_repDefi(true)); am_g("am_p2").addEventListener("click", () => am_repDefi(false)); am_g("am_suiv").addEventListener("click", () => am_suivDefi());
  am_maj(); am_defiNom();
}
function am_defiNom() { const n = am_g("am_nom"); if (n && ES) n.textContent = PAR_ID[ES.id].nom; }
function am_repDefi(choix) {
  const dn = am_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.attente || ES.fini || !dn) return;
  const ob = PAR_ID[ES.id];
  if (choix !== ob.oui) { ES.ratees++; am_message("Pas tout à fait, ce n'est pas grave ! Pense à la matière de " + ob.le + " (métal, bois, plastique…) et essaie l'autre réponse."); am_voir(); am_sauf(() => sonEffet("clic")); return; }
  ES.oui = ob.oui; ES.attente = true; am_message("Oui ! Regardons...");
  am_anim(() => {
    (ob.oui ? ES.tri.oui : ES.tri.non).push(ob.id); dn.objets[ob.id] = 1;
    let msg = "Bien vu ! " + ob.t;
    if (ob.sur && !am_num(dn.surprise)) dn.surprise = am_jour();
    if (ES.tri.oui.length + ES.tri.non.length >= 6) {
      ES.fini = true;
      msg += " Les six objets sont triés, bravo !";
      if (!am_num(dn.defi)) { dn.defi = am_jour(); am_donner(PIECES_DEFI); am_sauf(() => ajouterAuJournal("J'ai trié six objets en « attirés » et « pas attirés » avec un aimant à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + am_trophee(); }
      const r = am_g("am_suiv"); if (r) { r.style.display = ""; r.disabled = false; r.textContent = "Une autre série"; r.onclick = () => { dn.tour++; am_sauf(() => sauver()); am_defi(); }; }
    }
    am_sauf(() => sauver()); am_message(msg); am_voir();
    am_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    am_sauf(() => sonEffet("soin"));
    if (ES.fini) ES.attente = false;
  });
}
function am_suivDefi() {
  if (!ES || ES.mode !== "defi" || ES.anime || !ES.attente || ES.fini) return;
  ES.k++; ES.id = ES.serie[ES.k]; ES.p = 0; ES.oui = false; ES.attente = false;
  am_maj(); am_defiNom(); am_message("Objet " + (ES.k + 1) + " sur 6. L'aimant l'attire-t-il ?"); am_voir();
}

// ---------- les fiches ----------
function am_fiches(id) {
  const o = am_ou(), d = am_donnees(); if (!o || !d) return;
  am_css(); am_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + am_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => am_fiches(k) }));
    b.push({ t: "Les aimants", cl: "ate_g", f: () => am_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => am_fiches(k); });
    return o.fenetre("Les fiches des aimants", h, b, "Les fiches des aimants. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; am_donner(PIECES_FICHE); am_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + am_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "attire" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => am_fiches() }, { t: "Les aimants", cl: "ate_g", f: () => am_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => am_fiches() });
}
function aimantsOuvrir() { am_accueil(); }

// ---------- l'onglet « Aimants » du carnet ----------
function aimantsHtml() {
  const d = am_donnees();
  let h = "<div id='am_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🧲 Les aimants</h3><button type='button' class='k_btn' onclick='aimantsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les aimants apparaissent quand une partie est lancée.</p></div>";
  am_css();
  h += "<p>À l'atelier de Charlie, tu essaies un aimant sur des objets : on devine d'abord, puis on regarde. Objets essayés : <b>" + Object.keys(d.objets).length + " sur " + OBJ.length + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · deux aimants : <b>" + (am_polesOk(d) ? "vu" : "pas encore") + "</b> · à travers le papier : <b>" + (am_num(d.papier) ? "vu" : "pas encore") + "</b> · défi du tri : <b>" + (am_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + am_nbVues(d) + " sur 4</b>" + (aimantsComplet(am_partie()) ? " · 🏆 Trophée « Attire ou pas »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = am_image(); if (im && Object.keys(d.objets).length) h += "<img class='am_im' alt='Un trombone collé à un aimant' src='" + im + "'>";
  const E = OBJ.filter(x => d.objets[x.id]);
  if (E.length) {
    h += "<p><b>Attirés par l'aimant :</b> " + (E.filter(x => x.oui).map(x => esc(x.nom)).join(", ") || "rien encore") + ".</p>";
    h += "<p><b>Pas attirés :</b> " + (E.filter(x => !x.oui).map(x => esc(x.nom)).join(", ") || "rien encore") + ".</p>";
  }
  if (am_num(d.surprise)) h += "<p><b>Surprise :</b> l'aluminium et les pièces de 20 centimes sont en métal, mais l'aimant ne les attire pas.</p>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function aimantsEcouter() { am_sauf(() => { const el = document.getElementById("am_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "aimants" }); }); }

function aimantsEssais() {
  return { donnees: am_donnees, accueil: am_accueil, obj: am_obj, poles: am_poles, papier: am_papier, defi: am_defi, fiches: am_fiches, etat: () => ES, objets: OBJ, series: SERIES,
    html: aimantsHtml, pred: am_pred, predP: am_predP, predPa: am_predPa, flip: am_flip, rep: am_repDefi, suiv: am_suivDefi };
}
window.aimantsOuvrir = aimantsOuvrir; window.aimantsHtml = aimantsHtml; window.aimantsEcouter = aimantsEcouter; window.aimantsComplet = aimantsComplet; window.aimantsEssais = aimantsEssais;
am_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("aimants", "Aimants", aimantsHtml, "village"); });
})();
