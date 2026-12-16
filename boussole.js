// boussole.js : FABRIQUER UNE BOUSSOLE (A-FAIRE section 49, Codeur 235).
// Dans la fenêtre de l'atelier de Charlie (famille « Lumière, aimants et électricité ») : on aimante une aiguille en la frottant plusieurs fois, toujours dans le même sens, sur un aimant ; on la pose sur un petit
//   bouchon qui flotte dans une assiette d'eau (on devine d'abord ce qu'elle va faire, sans pénalité) ; elle tourne, balance un peu, puis s'aligne à peu près nord-sud ; on tourne l'assiette (l'aiguille garde le même nord) ;
//   on approche un aimant ou un clou en fer : elle dévie. Défi doux : retrouver le nord puis l'est avec sa boussole (on tourne sur place, comme avec une vraie boussole en main).
// FAITS VRAIS ET PRUDENTS : frotter une aiguille d'acier plusieurs fois, dans le même sens, sur un aimant l'aimante un peu ; posée sur un bouchon qui flotte, elle est libre de tourner et s'aligne à peu près nord-sud ;
//   la Terre se comporte comme un très grand aimant ; l'aiguille montre le nord magnétique, proche du nord géographique (aucun chiffre) ; un aimant ou un objet en fer posé tout près la fait dévier ;
//   les marins, les randonneuses et les randonneurs s'en servent. SÉCURITÉ : l'aiguille pique, c'est un adulte qui la manipule ; ne jamais avaler d'aimant ni d'aiguille. Ici, tout est dessiné.
// LIEN AVEC LE VRAI NORD DU JEU : même convention qu'orientation.js : le nord est vers -z, l'est vers +x, le cap compas 0 = nord, 90 degrés = est, croissant vers la droite. Le défi lit le cap réel du joueur (le même calcul
//   que o_regard() : atan2(sin cap, -cos cap)) pour partir de la direction où il regardait dans le jeu ; la boussole dessinée a son N rouge en haut quand on regarde le nord, comme celle de l'écran du jeu.
// INTERFACE (globales) : boussoleOuvrir() ; boussoleHtml() / boussoleEcouter() : onglet du carnet ; boussoleComplet(partie) : trophée ; boussoleEssais()
// DONNÉES : partie.aiguille = { v, aimante, nord, devie, defi : jour (événements), frotter, aimant, terre, tourner : jour (devinettes vues), bons, essais, tour, vues : { id : 1 } }
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, PIECES_ETAPE = 3;
const W = 330, H = 280, FOND = "#f4f1ea", CXY = [165, 140], FORT = 5;
const EVT = ["aimante", "nord", "devie", "defi"], CLES = ["frotter", "aimant", "terre", "tourner"];
const IDS_FICHES = ["aiguille", "terre", "trompe", "repere"];
const SECURITE = "L'aiguille pique : c'est un adulte qui la manipule. Ne mets jamais un aimant ni une aiguille dans ta bouche. Les aimants se rangent loin des petits enfants. Ici, tout est dessiné.";
const SECURITE_PLUS = "L'adulte range l'aiguille tout de suite dans un étui ou un coussin à aiguilles. Si une aiguille ou un aimant va dans la bouche, préviens tout de suite un adulte.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FICHES = {
  aiguille: { nom: "Aimanter une aiguille", ico: "🧲",
    t: "Une aiguille en acier peut devenir un petit aimant : on la frotte sur un aimant, toujours dans le même sens, en la soulevant à chaque retour. Il faut le faire beaucoup de fois, et elle est alors un peu aimantée seulement. Si on la frotte tantôt dans un sens, tantôt dans l'autre, cela ne marche pas bien. Posée ensuite sur un petit bouchon qui flotte dans de l'eau, elle est libre de tourner : elle s'aligne à peu près nord-sud. Une aiguille qui n'a pas été frottée reste comme on l'a posée." },
  terre: { nom: "La Terre, un grand aimant", ico: "🌍",
    t: "La Terre se comporte comme un très grand aimant. Une aiguille aimantée, libre de tourner, s'aligne sur lui : un de ses bouts montre le nord. C'est le nord « magnétique » (celui que montre l'aiguille), qui est proche du nord des cartes : pour se repérer, on peut s'en servir. L'aiguille ne tourne pas toute seule sans fin : elle balance un peu d'un côté et de l'autre, puis elle s'arrête." },
  trompe: { nom: "Quand la boussole se trompe", ico: "⚠️",
    t: "Un aimant ou un objet en fer posé tout près de la boussole la fait dévier : l'aiguille se tourne vers lui (ou s'en détourne, selon le bout de l'aimant, son pôle, tourné vers elle) et ne montre plus le nord. Plus il est près, plus elle dévie ; loin, on ne le voit presque pas. Pour bien lire sa boussole, on l'éloigne des aimants et des gros objets en fer, et on la tient à plat." },
  repere: { nom: "Se repérer avec une boussole", ico: "🧭",
    t: "Les marins, les randonneuses et les randonneurs se servent d'une boussole : l'aiguille montre le nord, et les autres directions s'en déduisent. Quand on regarde vers le nord, l'est est à droite ; quand on regarde vers l'est, le nord est à gauche. Dans ce jeu, la boussole en haut de l'écran fait pareil : son N rouge montre le nord du monde du jeu. En vrai, on part toujours avec un adulte, une carte et de l'eau." }
};
const DEFI = { ph: "Retrouve le nord, puis l'est, avec ta boussole", ind: "Tourne-toi (flèches gauche et droite) jusqu'à ce que le N rouge soit en haut, juste devant toi : tu regardes le nord. Pour regarder l'est, tourne-toi d'un quart de tour vers la droite (deux crans) : le E arrive en haut, et le nord reste à ta gauche." };
const ANGS = [70, 250, 150, 300];
const SUJETS = { frotter: "l'aiguille frottée ou pas", aimant: "l'aimant qui s'approche", terre: "pourquoi elle montre le nord", tourner: "l'assiette qu'on tourne" };
const COTES = ["à gauche", "en haut", "à droite", "en bas"], DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

// ---------- petits outils ----------
function aig_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function aig_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function aig_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function aig_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function aig_ou() { return window.atelierOutils || null; }
function aig_jour() { const a = aig_amb(); return a && aig_num(a.jour) ? Math.max(0, Math.floor(a.jour)) : 0; }
function aig_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function aig_donner(n) { const p = aig_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; aig_sauf(() => majEquipe()); aig_sauf(() => sonEffet("piece")); } }
function aig_trophee() {
  let tro = ""; const p = aig_partie();
  aig_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) aig_sauf(() => sauver());
  return tro;
}
function aig_norm(a) { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; }   // (-180, 180]
function aig_vent(h) { return ["le nord", "le nord-est", "l'est", "le sud-est", "le sud", "le sud-ouest", "l'ouest", "le nord-ouest"][Math.round(((h % 360) + 360) % 360 / 45) % 8]; }
// le cap réel du joueur dans le jeu, en degrés compas (0 = nord, 90 = est) : même calcul qu'orientation.js (o_regard)
function aig_capReel() {
  try { if (typeof orientationPourEssais === "function") { const r = orientationPourEssais().regard; if (aig_num(r)) return r * 180 / Math.PI; } } catch (e) { /* repli */ }
  try { if (typeof cap === "number" && isFinite(cap)) return ((Math.atan2(Math.sin(cap), -Math.cos(cap)) * 180 / Math.PI) % 360 + 360) % 360; } catch (e) { /* rien */ }
  return 0;
}

// ---------- le modèle ----------
// S : { aim (aiguille aimantée), ang (cap de l'aiguille posée, degrés), obj : "rien" | "aimant" | "fer", cote 0..3, pres, ret (aimant retourné), tl (aimant très loin) }
function aig_k(S) { return S.obj === "aimant" ? (S.tl ? 0.05 : S.pres ? 3 : 0.35) : S.obj === "fer" ? (S.pres ? 0.6 : 0.12) : 0; }
function aig_cible(S) {   // le cap où l'aiguille va s'arrêter (la Terre tire vers le nord, l'objet tire vers lui ou s'en détourne)
  if (!S.aim) return ((S.ang % 360) + 360) % 360;
  const k = aig_k(S), s = S.obj === "aimant" && S.ret ? -1 : 1, d = DIRS[S.cote] || DIRS[1];
  const x = s * k * d[0], y = 1 + s * k * d[1];
  return ((Math.atan2(x, y) * 180 / Math.PI) % 360 + 360) % 360;
}
function aig_devie(S) { return Math.abs(aig_norm(aig_cible(S))); }
function aig_scene0(x) { return Object.assign({ aim: true, ang: 0, plate: 0, obj: "rien", cote: 2, pres: true, ret: false, tl: false }, x || {}); }
function aig_phraseObjet(S) {
  const dv = Math.round(aig_devie(S));
  if (S.obj === "rien") return "Rien n'est près de l'assiette : l'aiguille montre le nord.";
  const nom = S.obj === "aimant" ? "L'aimant" : "Le clou en fer";
  const dist = S.tl ? "très loin" : S.pres ? "tout près" : "un peu plus loin";
  if (dv < 10) return nom + " est " + dist + " " + COTES[S.cote] + " : l'aiguille ne bouge presque pas, elle montre toujours à peu près le nord.";
  if (S.obj === "fer") return nom + " est " + dist + " " + COTES[S.cote] + " : l'aiguille dévie un peu vers lui. Le fer, tout près, trompe la boussole.";
  return nom + " est " + dist + " " + COTES[S.cote] + " : l'aiguille dévie, elle " + (S.ret ? "se détourne de l'aimant (on l'a retourné : l'autre bout, l'autre pôle, est face à elle)" : "se tourne vers l'aimant") + " et ne montre plus le nord.";
}

// ---------- les données ----------
function aig_donnees() {
  const p = aig_partie(); if (!p) return null;
  let d = p.aiguille;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.aiguille = {};
  d.v = 1;
  EVT.concat(CLES).forEach(k => { if (!(aig_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = aig_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = aig_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = aig_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function aig_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function aig_nbDev(d) { return d ? CLES.filter(k => aig_num(d[k])).length : 0; }
function boussoleComplet(p) {
  try {
    const d = p && p.aiguille; if (!d || typeof d !== "object") return false;
    return EVT.concat(CLES).every(k => aig_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]);
  } catch (e) { return false; }
}

// ---------- le dessin ----------
function aig_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 11) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
function aig_aiguille(ctx, x, y, deg, L, gris) {   // le bout rouge montre le cap deg (0 = en haut)
  ctx.save(); ctx.translate(x, y); ctx.rotate(deg * Math.PI / 180); ctx.lineJoin = "round"; ctx.lineWidth = 1.5; ctx.strokeStyle = "#3a2a1a";
  ctx.fillStyle = gris ? "#9aa3ab" : "#d23c2f"; ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(4.5, 0); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#9aa3ab"; ctx.beginPath(); ctx.moveTo(0, L); ctx.lineTo(4.5, 0); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function aig_aimant(ctx, x, y, l, h, vertical, inv) {   // aimant droit : une moitié rouge (N), une moitié bleue (S)
  ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2); if (inv) ctx.rotate(Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = "#3a2a1a";
  ctx.fillStyle = "#d8403a"; ctx.fillRect(-l / 2, -h / 2, l / 2, h); ctx.fillStyle = "#2a62c0"; ctx.fillRect(0, -h / 2, l / 2, h); ctx.strokeRect(-l / 2, -h / 2, l, h); ctx.restore();
}
function aig_fer(ctx, x, y, l, h, vertical) {   // un clou
  ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2); ctx.lineWidth = 1.5; ctx.strokeStyle = "#3a2a1a"; ctx.fillStyle = "#7c8288";
  ctx.fillRect(-l / 2 + 4, -2, l - 4, 4); ctx.strokeRect(-l / 2 + 4, -2, l - 4, 4); ctx.fillStyle = "#9aa0a6"; ctx.fillRect(-l / 2 - 1, -h / 2, 5, h); ctx.strokeRect(-l / 2 - 1, -h / 2, 5, h); ctx.restore();
}
function aig_scFrotter(ctx, S) {
  aig_txt(ctx, "Aimantation de l'aiguille", 165, 34, 11, "#3a2a1a", "center");
  ctx.save(); ctx.fillStyle = "#e3dcc8"; ctx.fillRect(65, 44, 200, 12); ctx.fillStyle = S.pass >= FORT ? "#2f8a46" : "#f0b400"; ctx.fillRect(65, 44, 200 * Math.min(1, S.pass / FORT), 12); ctx.strokeStyle = "#8a7a50"; ctx.lineWidth = 1; ctx.strokeRect(65, 44, 200, 12); ctx.restore();
  aig_txt(ctx, S.pass >= FORT ? "aimantée (un peu)" : S.pass > 0 ? "un peu aimantée, continue" : "pas encore aimantée", 165, 74, 11, S.pass >= FORT ? "#2f6a3a" : "#7a5a2a", "center");
  aig_aimant(ctx, 165, 190, 220, 44, false, false);
  aig_txt(ctx, "N", 112, 197, 20, "#fff", "center"); aig_txt(ctx, "S", 218, 197, 20, "#fff", "center"); aig_txt(ctx, "aimant", 165, 232, 12, "#3a2a1a", "center");
  const t = S.t === null || S.t === undefined ? 1 : Math.max(0, Math.min(1, S.t)), dir = S.dir || 1, px = dir > 0 ? 95 + 140 * t : 235 - 140 * t, py = 150 - (t > 0 && t < 1 ? 10 : 0) * Math.sin(Math.PI * t);
  const lev = t > 0 && t < 1 ? 1 : 0;   // l'aiguille se soulève un peu en route
  ctx.save(); ctx.strokeStyle = "#8d949a"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px - 38, py + 12 - lev * 4); ctx.lineTo(px + 38, py + 12 - lev * 4); ctx.stroke();
  ctx.fillStyle = "#8d949a"; ctx.beginPath(); ctx.moveTo(px + 38, py + 9 - lev * 4); ctx.lineTo(px + 46, py + 12 - lev * 4); ctx.lineTo(px + 38, py + 15 - lev * 4); ctx.fill(); ctx.restore();
  aig_txt(ctx, "aiguille", px, py - 2, 11, "#3a2a1a", "center");
  ctx.save(); ctx.strokeStyle = S.dir < 0 ? "#c0473a" : "#2f8a46"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 108); ctx.lineTo(220, 108); ctx.stroke();
  ctx.beginPath(); if (S.dir < 0) { ctx.moveTo(105, 108); ctx.lineTo(117, 102); ctx.lineTo(117, 114); } else { ctx.moveTo(225, 108); ctx.lineTo(213, 102); ctx.lineTo(213, 114); } ctx.fill(); ctx.restore();
  aig_txt(ctx, S.dir < 0 ? "dans l'autre sens : cela défait" : "toujours dans le même sens", 165, 98, 11, S.dir < 0 ? "#a0392e" : "#2f6a3a", "center");
}
function aig_scFlotte(ctx, S) {
  const cx = CXY[0], cy = CXY[1], rot = (S.plate || 0) * Math.PI / 180;
  // les points cardinaux du jeu : le nord est en haut, l'est à droite (ils ne tournent pas avec l'assiette)
  [["N", 0, -94, "#d23c2f"], ["E", 94, 0, "#2a3a4a"], ["S", 0, 94, "#2a3a4a"], ["O", -94, 0, "#2a3a4a"]].forEach(l => aig_txt(ctx, l[0], cx + l[1], cy + l[2] + 5, 14, l[3], "center"));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = "#cfe8f2"; ctx.strokeStyle = "#6a8aa0"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 60, 0.3, 1.2); ctx.stroke();
  ctx.fillStyle = "#8a5a2a"; ctx.fillRect(-7, -86, 14, 12); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5; ctx.strokeRect(-7, -86, 14, 12);   // la poignée de l'assiette
  ctx.restore();
  // l'objet près de l'assiette (il ne tourne pas avec elle)
  if (S.obj !== "rien") {
    const d = DIRS[S.cote] || DIRS[1], r = S.tl ? 118 : S.pres ? 52 : 112, x = cx + d[0] * r, y = cy - d[1] * r, vert = d[0] === 0;
    if (S.obj === "aimant") aig_aimant(ctx, x, y, 30, 14, vert, S.ret); else aig_fer(ctx, x, y, 30, 12, vert);
  }
  ctx.save(); ctx.fillStyle = "#d8b27a"; ctx.strokeStyle = "#6a4a20"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  aig_aiguille(ctx, cx, cy, S.ang, 36, !S.aim);
  ctx.save(); ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, 7); ctx.fill(); ctx.restore();
}
function aig_scDefi(ctx, S) {
  const cx = CXY[0], cy = CXY[1], h = S.h || 0;
  ctx.save(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2f5a8a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 104, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-h * Math.PI / 180);
  for (let k = 0; k < 16; k++) { ctx.save(); ctx.rotate(k * Math.PI / 8); ctx.strokeStyle = "#9aa7b4"; ctx.lineWidth = k % 4 ? 1.5 : 2.5; ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(0, k % 4 ? -93 : -88); ctx.stroke(); ctx.restore(); }
  [["N", 0, "#d23c2f"], ["E", 90, "#2a3a4a"], ["S", 180, "#2a3a4a"], ["O", 270, "#2a3a4a"]].forEach(l => { ctx.save(); ctx.rotate(l[1] * Math.PI / 180); aig_txt(ctx, l[0], 0, -70, 18, l[2], "center"); ctx.restore(); });
  aig_aiguille(ctx, 0, 0, 0, 52, false); ctx.restore();
  ctx.save(); ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2f5a8a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();   // la lettre au centre, comme sur l'écran du jeu
  aig_txt(ctx, ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round(((h % 360) + 360) % 360 / 45) % 8], cx, cy + 6, 16, "#1f2a1f", "center");
  ctx.save(); ctx.fillStyle = "#2f7a2b"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, 28); ctx.lineTo(cx - 9, 10); ctx.lineTo(cx + 9, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  aig_txt(ctx, "devant toi", cx + 16, 21, 10, "#2f6a3a", "left");
  aig_txt(ctx, "Tu regardes vers " + aig_vent(h), cx, 272, 12, "#3a2a1a", "center");
}
function aig_peindre(cv, S) {
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H);
  if (S.mode === "frotter") aig_scFrotter(ctx, S); else if (S.mode === "defi") aig_scDefi(ctx, S); else aig_scFlotte(ctx, S);
}
const IMG = {};
function aig_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = aig_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; aig_peindre(cv, Object.assign({ mode: "flotte" }, aig_scene0({ ang: 0, plate: 20 }))); return cv.toDataURL("image/png"); }) || "";
}
function aig_css() {
  if (document.getElementById("aig_css")) return;
  const s = document.createElement("style"); s.id = "aig_css";
  s.textContent = ".aig_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #8a7a4a;background:" + FOND + "}" +
    "@media (max-height:450px){.aig_intro{display:none}.aig_cv{width:auto;max-width:100%;height:40vh;aspect-ratio:330/280}}" +
    ".aig_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #8a7a4a}" +
    ".aig_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.aig_rg[hidden]{display:none}.aig_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let AS = null;     // { mode: "libre" | "defi" | "devine", ... }
let JET = 0;
function aig_g(id) { return document.getElementById(id); }
function aig_message(t) { const m = aig_g("aig_msg"); if (m) m.textContent = t; }
function aig_voir() { aig_sauf(() => { const c = aig_g(innerHeight > 450 ? "aig_cv" : "aig_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function aig_actif(id, on) { const e = aig_g(id); if (e) { e.classList.toggle("ate_v", !!on); e.setAttribute("aria-pressed", on ? "true" : "false"); } }
function aig_angle(now) {   // le cap affiché de l'aiguille : oscille (ressort amorti) puis se stabilise
  const a = AS && AS.anim; if (!a) return AS ? AS.ang : 0;
  const dt = ((now === undefined ? performance.now() : now) - a.t0) / 1000;
  if (aig_reduit() || dt >= a.dur) return a.to;
  return a.to + aig_norm(a.from - a.to) * Math.exp(-dt / 1.3) * Math.cos(dt * 4.4);
}
function aig_etat() {
  if (!AS) return null;
  const now = performance.now();
  if (AS.mode === "defi") return { mode: "defi", h: AS.h };
  if (AS.mode === "devine") return Object.assign({ mode: "flotte" }, AS.scene, AS.anim && AS.scene.mode !== "defi" ? { ang: aig_angle(now) } : {});
  if (!AS.flot) { const r = AS.rub, t = r ? (now - r.t0) / 700 : 0; return { mode: "frotter", pass: AS.pass, t: aig_reduit() ? (r ? 1 : 0) : t, dir: r ? r.dir : 1 }; }
  return Object.assign({ mode: "flotte" }, aig_scene0({ aim: AS.pass >= FORT, ang: aig_angle(now), plate: AS.plate, obj: AS.obj, cote: AS.cote, pres: AS.pres, ret: AS.ret }));
}
function aig_aria() {
  const cv = aig_g("aig_cv"), S = aig_etat(); if (!cv || !S) return;
  let t;
  if (S.mode === "defi") t = "Une boussole en main. Tu regardes vers " + aig_vent(S.h) + ". Le N rouge est " + (Math.abs(aig_norm(S.h)) < 1 ? "en haut, devant toi." : Math.abs(aig_norm(S.h) - 90) < 1 ? "à ta gauche, et le E est devant toi." : "dans la direction du nord, repérée par la lettre N.");
  else if (S.mode === "frotter") t = "Une aiguille qu'on frotte sur un aimant, toujours dans le même sens. " + (S.pass >= FORT ? "Elle est aimantée, un peu." : S.pass > 0 ? "Elle est un peu aimantée." : "Elle n'est pas encore aimantée.");
  else t = "Une assiette d'eau vue de dessus, avec un bouchon qui flotte et une aiguille. " + (S.aim ? "Le bout rouge de l'aiguille montre " + (aig_devie(S) < 10 ? "à peu près le nord, en haut." : "une direction qui dévie du nord.") : "L'aiguille n'est pas aimantée : elle reste comme on l'a posée.") + (S.obj === "rien" ? "" : " " + (S.obj === "aimant" ? "Un aimant" : "Un clou en fer") + " est " + (S.pres ? "tout près " : "plus loin ") + COTES[S.cote] + ".");
  cv.setAttribute("aria-label", t);
}
function aig_repeindre() { const cv = aig_g("aig_cv"), S = aig_etat(); if (!cv || !S) return; aig_sauf(() => aig_peindre(cv, S)); }
function aig_boucle() {
  const jeton = ++JET; let der = 0;
  const f = now => {
    if (!AS || JET !== jeton || !aig_g("aig_cv")) return;
    const bouge = !!(AS.anim || AS.rub);
    if (AS.rub && now - AS.rub.t0 > 750) { AS.rub = null; aig_repeindre(); }
    if (AS.anim && (aig_reduit() || now - AS.anim.t0 >= AS.anim.dur)) aig_arrive();
    if (bouge && !aig_reduit() && now - der > 33) { der = now; aig_repeindre(); }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function aig_stop() { JET++; }
function aig_pret(mode, etat) {
  const o = aig_ou(), d = aig_donnees(); if (!o || !d) return null;
  aig_css(); aig_stop();
  AS = Object.assign({ mode }, etat);
  return { o, d };
}
const CV = "<canvas id='aig_cv' class='aig_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une aiguille aimantée sur un bouchon qui flotte dans une assiette d&#39;eau'></canvas>";
function aig_maj() {
  if (!AS) return;
  if (AS.mode === "libre") {
    const fort = AS.pass >= FORT, flot = AS.flot;
    const vis = { aig_gr: !flot, aig_gp: !flot, aig_gf: flot, aig_go: flot && fort, aig_gc: flot && fort && AS.obj !== "rien", aig_gz: flot && fort && AS.obj !== "rien" };
    Object.keys(vis).forEach(i => { const e = aig_g(i); if (e) e.hidden = !vis[i]; });
    ["rien", "aimant", "fer"].forEach((o, k) => aig_actif("aig_o" + k, AS.obj === o));
    for (let k = 0; k < 4; k++) aig_actif("aig_c" + k, AS.cote === k);
    const pr = aig_g("aig_pr"); if (pr) pr.textContent = AS.pres ? "Plus loin" : "Plus près";
    const rt = aig_g("aig_rt"); if (rt) { rt.disabled = AS.obj !== "aimant"; rt.setAttribute("aria-pressed", AS.ret ? "true" : "false"); }
    const fi = aig_g("aig_fi"); if (fi) fi.disabled = AS.pass <= 0;
    const lib = aig_reps().l; [1, 2, 3].forEach(n => { const e = aig_g("aig_p" + n); if (e) e.textContent = n + ". " + lib[n - 1]; });
  } else if (AS.mode === "devine") {
    const lib = aig_reps().l;
    ["aig_p1", "aig_p2", "aig_p3"].forEach((i, n) => { const e = aig_g(i); if (e) { e.textContent = (n + 1) + ". " + lib[n]; e.disabled = !!AS.repondu; } });
    const s = aig_g("aig_sj"); if (s) s.textContent = "Je devine : " + SUJETS[AS.sujet] + " (changer)";
    const q = aig_g("aig_q"); if (q) q.textContent = AS.cfg.q;
  } else if (AS.mode === "defi") {
    const v = aig_g("aig_ok"); if (v) v.textContent = AS.etape === 0 ? "Je regarde le nord (V)" : "Je regarde l'est (V)";
  }
  aig_repeindre(); aig_aria();
}
// ---------- Ma boussole ----------
function aig_libre() {
  const c = aig_pret("libre", { pass: 0, flot: false, ang: ANGS[0], plate: 0, obj: "rien", cote: 2, pres: true, ret: false, anim: null, rub: null, np: 0 });
  if (!c) return;
  let h = "<p class='ate_p aig_intro'><b>🧭 Ma boussole</b> : frotte l'aiguille sur l'aimant, pose-la sur le bouchon qui flotte, puis regarde ce qu'elle fait. Devine d'abord : se tromper ne coûte rien.</p>" + CV;
  h += "<p class='ate_dom' id='aig_msg' role='status' aria-live='polite'></p>";
  h += "<div class='aig_rg' id='aig_gr' role='group' aria-label='Aimanter l&#39;aiguille'><button type='button' class='ate_b ate_v' id='aig_f'>Frotter dans le même sens (F)</button><button type='button' class='ate_b' id='aig_fi'>Frotter dans l'autre sens (I)</button></div>";
  h += "<p class='ate_p' id='aig_gp' style='text-align:center'><b>Poser l'aiguille sur le bouchon. Que va-t-elle faire ?</b> (1, 2 ou 3)<span class='aig_rg'><button type='button' class='ate_b ate_v' id='aig_p1'></button><button type='button' class='ate_b ate_v' id='aig_p2'></button><button type='button' class='ate_b ate_v' id='aig_p3'></button></span></p>";
  h += "<div class='aig_rg' id='aig_gf'><button type='button' class='ate_b' id='aig_tp'>Tourner l'assiette (T)</button><button type='button' class='ate_b' id='aig_rp'>Reprendre l'aiguille (R)</button></div>";
  h += "<div class='aig_rg' id='aig_go' role='group' aria-label='Approcher un objet'><button type='button' class='ate_b' id='aig_o0' aria-pressed='false'>Rien (N)</button><button type='button' class='ate_b' id='aig_o1' aria-pressed='false'>Aimant (A)</button><button type='button' class='ate_b' id='aig_o2' aria-pressed='false'>Clou en fer (C)</button></div>";
  h += "<div class='aig_rg' id='aig_gc' role='group' aria-label='De quel côté'>" + COTES.map((t, k) => "<button type='button' class='ate_b' id='aig_c" + k + "' aria-pressed='false'>" + t[0].toUpperCase() + t.slice(1) + "</button>").join("") + "</div>";
  h += "<div class='aig_rg' id='aig_gz'><button type='button' class='ate_b' id='aig_pr'>Plus loin</button><button type='button' class='ate_b' id='aig_rt' aria-pressed='false'>Retourner l'aimant (O)</button></div>";
  const b = [{ t: "Le défi du nord et de l'est", cl: "", f: () => aig_defi() }, { t: "La boussole", cl: "ate_g", f: () => aig_accueil() }];
  const T = { f: () => aig_frotter(1), i: () => aig_frotter(-1), "1": () => aig_poser(0), "2": () => aig_poser(1), "3": () => aig_poser(2), t: () => aig_tourner(), r: () => aig_reprendre(), n: () => aig_objet("rien"), a: () => aig_objet("aimant"), c: () => aig_objet("fer"), o: () => aig_retourner(), p: () => aig_pres(), ArrowLeft: () => aig_cote(0), ArrowUp: () => aig_cote(1), ArrowRight: () => aig_cote(2), ArrowDown: () => aig_cote(3) };
  c.o.fenetre("Ma boussole", h, b, "Ma boussole. Frotte l'aiguille toujours dans le même sens sur l'aimant, pose-la sur le bouchon qui flotte, puis regarde. " + SECURITE.split(".")[0] + ".", T);
  aig_g("aig_f").addEventListener("click", () => aig_frotter(1)); aig_g("aig_fi").addEventListener("click", () => aig_frotter(-1));
  [0, 1, 2].forEach(n => aig_g("aig_p" + (n + 1)).addEventListener("click", () => aig_poser(n)));
  aig_g("aig_tp").addEventListener("click", () => aig_tourner()); aig_g("aig_rp").addEventListener("click", () => aig_reprendre());
  ["rien", "aimant", "fer"].forEach((o, k) => aig_g("aig_o" + k).addEventListener("click", () => aig_objet(o)));
  for (let k = 0; k < 4; k++) { const kk = k; aig_g("aig_c" + kk).addEventListener("click", () => aig_cote(kk)); }
  aig_g("aig_pr").addEventListener("click", () => aig_pres()); aig_g("aig_rt").addEventListener("click", () => aig_retourner());
  aig_maj(); aig_boucle();
  aig_message("L'aiguille n'est pas encore aimantée. Frotte-la sur l'aimant, toujours dans le même sens (une vraie aiguille pique : en vrai, c'est un adulte qui la tient).");
}
function aig_reps() {   // les 3 choix « Poser l'aiguille » (Ma boussole) ou ceux de la devinette, la bonne réponse à une place qui change
  if (AS && AS.mode === "devine") { const c = AS.cfg, r = (CLES.indexOf(AS.sujet) + (AS.v || 0)) % 3, out = []; c.base.forEach((t, k) => { out[(k + r) % 3] = t; }); return { l: out, vrai: (c.vrai + r) % 3 }; }
  const base = ["Elle va s'aligner à peu près nord-sud", "Elle va rester comme je l'ai posée", "Elle va tourner sans jamais s'arrêter"], r = AS ? AS.np % 3 : 0, out = [];
  base.forEach((t, k) => { out[(k + r) % 3] = t; });
  return { l: out, vrai: ((AS && AS.pass >= FORT ? 0 : 1) + r) % 3 };
}
function aig_frotter(dir) {
  if (!AS || AS.mode !== "libre" || AS.flot) return;
  const dn = aig_donnees(); if (!dn) return;
  let msg;
  if (dir > 0) {
    AS.pass = Math.min(FORT + 3, AS.pass + 1); AS.rub = { t0: performance.now(), dir: 1 };
    if (AS.pass < FORT) msg = "Tu frottes l'aiguille sur l'aimant, toujours dans le même sens. Elle devient un peu aimantée, mais pas encore assez. Continue ! En vrai, il faut frotter beaucoup de fois.";
    else { msg = "L'aiguille est maintenant un peu aimantée. Pose-la sur le bouchon qui flotte : devine d'abord ce qu'elle va faire."; if (!aig_num(dn.aimante)) { dn.aimante = aig_jour(); aig_sauf(() => sauver()); } }
  } else {
    if (AS.pass <= 0) return;
    AS.pass = Math.max(0, AS.pass - 1); AS.rub = { t0: performance.now(), dir: -1 };
    msg = "Tu frottes dans l'autre sens : cela défait un peu ce que tu avais fait. Pour aimanter une aiguille, on la frotte toujours dans le même sens.";
  }
  aig_maj(); aig_message(msg); aig_voir();
}
function aig_poser(choix) {
  const dn = aig_donnees(); if (!AS || AS.mode !== "libre" || AS.flot || !dn) return;
  const rep = aig_reps(), ok = choix === rep.vrai, fort = AS.pass >= FORT;
  AS.flot = true; dn.essais++; if (ok) dn.bons++;
  AS.ang = ANGS[AS.np % ANGS.length]; AS.np++; AS.plate = 0;
  AS.obj = "rien"; AS.ret = false;
  let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ");
  if (fort) { msg += "Tu poses l'aiguille aimantée sur le bouchon qui flotte : elle tourne, balance un peu d'un côté et de l'autre, puis s'arrête."; AS.anim = { t0: performance.now(), from: AS.ang, to: 0, dur: 6000 }; if (aig_reduit()) aig_arrive(); }
  else { AS.anim = null; msg += "L'aiguille n'est pas assez aimantée : posée sur le bouchon, elle reste comme tu l'as mise. Reprends-la et frotte-la encore, toujours dans le même sens."; }
  aig_sauf(() => sauver()); aig_maj(); aig_message(msg); aig_voir();
}
function aig_arrive() {   // l'aiguille s'est stabilisée
  const dn = aig_donnees(); if (!AS || !AS.anim) return;
  AS.ang = AS.anim.to; AS.anim = null;
  if (AS.mode === "devine") { aig_maj(); return; }
  if (!dn) { aig_maj(); return; }
  const S = aig_scene0({ aim: true, obj: AS.obj, cote: AS.cote, pres: AS.pres, ret: AS.ret });
  let msg = "";
  if (AS.obj === "rien") {
    msg = "L'aiguille s'est stabilisée : son bout rouge montre à peu près le nord, en haut, comme le N rouge de la boussole du jeu. Elle s'aligne sur la Terre, qui se comporte comme un grand aimant.";
    if (!aig_num(dn.nord)) { dn.nord = aig_jour(); aig_donner(PIECES_ETAPE); msg += " Tu l'as fait : +" + PIECES_ETAPE + " pièces !"; }
  } else {
    msg = aig_phraseObjet(S);
    if (aig_devie(S) >= 25 && !aig_num(dn.devie)) { dn.devie = aig_jour(); aig_donner(PIECES_ETAPE); msg += " Tu as vu la boussole se tromper : +" + PIECES_ETAPE + " pièces !"; }
  }
  msg += aig_trophee(); aig_sauf(() => sauver()); aig_maj(); aig_message(msg); aig_voir();
  aig_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
}
function aig_aller() {   // l'aiguille part vers sa nouvelle position d'équilibre
  const S = aig_scene0({ aim: true, obj: AS.obj, cote: AS.cote, pres: AS.pres, ret: AS.ret }), to = aig_cible(S), from = aig_angle();
  AS.ang = from; AS.anim = { t0: performance.now(), from, to, dur: 4500 }; if (aig_reduit()) aig_arrive(); else { aig_maj(); aig_message(aig_phraseObjet(S) + " (elle bouge...)"); aig_voir(); }
}
function aig_ok() { return !!AS && AS.mode === "libre" && AS.flot && AS.pass >= FORT; }
function aig_objet(o) { if (!aig_ok() || AS.obj === o) return; AS.obj = o; if (o !== "aimant") AS.ret = false; aig_aller(); aig_voir(); }
function aig_cote(k) { if (!aig_ok() || AS.obj === "rien" || AS.cote === k) return; AS.cote = k; aig_aller(); }
function aig_pres() { if (!aig_ok() || AS.obj === "rien") return; AS.pres = !AS.pres; aig_aller(); }
function aig_retourner() { if (!aig_ok() || AS.obj !== "aimant") return; AS.ret = !AS.ret; aig_aller(); }
function aig_tourner() {
  if (!AS || AS.mode !== "libre" || !AS.flot) return;
  AS.plate = (AS.plate + 90) % 360;
  const msg = AS.pass >= FORT ? "Tu tournes l'assiette d'un quart de tour : l'aiguille garde le même nord, elle ne tourne pas avec l'assiette. C'est pour cela qu'une boussole montre toujours la même direction." : "Tu tournes l'assiette : l'aiguille n'est pas aimantée, elle reste simplement comme elle est posée.";
  aig_maj(); aig_message(msg); aig_voir();
}
function aig_reprendre() {
  if (!AS || AS.mode !== "libre" || !AS.flot) return;
  AS.flot = false; AS.anim = null; AS.obj = "rien"; AS.plate = 0; AS.ret = false; aig_maj();
  aig_message(AS.pass >= FORT ? "Tu as repris l'aiguille. Elle est déjà aimantée : pose-la de nouveau si tu veux." : "Tu as repris l'aiguille. Frotte-la encore sur l'aimant, toujours dans le même sens.");
}
// ---------- le défi : le nord, puis l'est ----------
function aig_defi() {
  const base = Math.round(aig_capReel() / 45) * 45, h0 = (base % 360 === 0) ? 180 : (base % 360 === 90 ? 270 : base % 360);
  const c = aig_pret("defi", { h: h0, etape: 0, fini: false, vent0: aig_vent(aig_capReel()) });
  if (!c) return;
  let h = "<p class='ate_p aig_intro'><b>🏅 Défi</b> : " + esc(DEFI.ph) + ". Dans le jeu, le nord est vers le N rouge de la boussole de l'écran (tu regardais vers " + esc(AS.vent0) + "). Ici, tu tournes sur place avec les flèches : le but est de mettre le N rouge devant toi, puis le E.</p>" + CV;
  h += "<p class='ate_dom' id='aig_msg' role='status' aria-live='polite'></p>";
  h += "<div class='aig_rg'><button type='button' class='ate_b' id='aig_tg'>⟲ Tourner à gauche (←)</button><button type='button' class='ate_b' id='aig_td'>Tourner à droite (→) ⟳</button></div>";
  h += "<div class='aig_rg'><button type='button' class='ate_b ate_v' id='aig_ok'></button><button type='button' class='ate_b' id='aig_ind'>Un indice (I)</button></div>";
  h += "<div class='aig_rg'><button type='button' class='ate_b ate_v' id='aig_nv' style='display:none'>Refaire le défi</button></div>";
  const b = [{ t: "Ma boussole", cl: "", f: () => aig_libre() }, { t: "La boussole", cl: "ate_g", f: () => aig_accueil() }];
  c.o.fenetre("Le défi du nord et de l'est", h, b, "Défi : " + DEFI.ph + ". Tourne avec les flèches, puis valide quand le N rouge est devant toi.", { ArrowLeft: () => aig_virer(-45), ArrowRight: () => aig_virer(45), v: () => aig_valider(), i: () => aig_indice() });
  aig_g("aig_tg").addEventListener("click", () => aig_virer(-45)); aig_g("aig_td").addEventListener("click", () => aig_virer(45));
  aig_g("aig_ok").addEventListener("click", () => aig_valider()); aig_g("aig_ind").addEventListener("click", () => aig_indice());
  aig_g("aig_nv").addEventListener("click", () => aig_defi());
  aig_maj();
  aig_message("D'abord le nord : tourne-toi jusqu'à ce que le N rouge soit en haut, juste devant toi, puis appuie sur « Je regarde le nord ». Tu regardes maintenant vers " + aig_vent(AS.h) + ".");
}
function aig_virer(d) { if (!AS || AS.mode !== "defi") return; AS.h = ((AS.h + d) % 360 + 360) % 360; aig_maj(); aig_voir(); aig_message("Tu te tournes " + (d > 0 ? "à droite" : "à gauche") + " : tu regardes vers " + aig_vent(AS.h) + ". Le N rouge est " + (Math.abs(aig_norm(-AS.h)) < 1 ? "devant toi." : Math.abs(aig_norm(-AS.h)) > 179 ? "derrière toi." : aig_norm(-AS.h) < 0 ? "à ta gauche." : "à ta droite.")); }
function aig_indice() { if (AS && AS.mode === "defi") { aig_message("Un indice : " + DEFI.ind); aig_voir(); } }
function aig_valider() {
  const dn = aig_donnees(); if (!AS || AS.mode !== "defi" || AS.fini || !dn) return;
  const cible = AS.etape === 0 ? 0 : 90, bon = Math.abs(aig_norm(AS.h - cible)) < 1;
  if (!bon) { aig_message("Pas encore, ce n'est pas grave ! " + (AS.etape === 0 ? "Tu regardes vers " + aig_vent(AS.h) + ". Tourne-toi jusqu'à ce que le N rouge soit en haut, devant toi." : "Tu regardes vers " + aig_vent(AS.h) + ". Pour l'est, le E doit être en haut, devant toi (le nord est alors à ta gauche).")); aig_voir(); return; }
  if (AS.etape === 0) {
    AS.etape = 1; aig_maj();
    aig_message("Bravo, tu regardes le nord : le N rouge est devant toi, et l'est est à ta droite. Maintenant, tourne-toi pour regarder l'est : le E doit arriver en haut, devant toi."); aig_voir();
    return;
  }
  AS.fini = true;
  let msg = "Réussi ! Tu regardes l'est : le E est devant toi et le nord est à ta gauche. Dans le jeu, c'est la même chose : le soleil se lève du côté de l'est, et le N rouge de la boussole de l'écran montre le nord.";
  if (!aig_num(dn.defi)) { dn.defi = aig_jour(); aig_donner(PIECES_DEFI); aig_sauf(() => ajouterAuJournal("J'ai fabriqué une boussole à l'atelier et retrouvé le nord puis l'est.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !"; }
  msg += aig_trophee(); aig_sauf(() => sauver());
  aig_message(msg); aig_voir(); const nv = aig_g("aig_nv"); if (nv) nv.style.display = "";
  aig_sauf(() => sonEffet("soin"));
}
// ---------- les devinettes ----------
function aig_config(sujet, v) {
  const A = aig_scene0;
  if (sujet === "frotter") {
    const aim = !v, avant = A({ aim, ang: 70 }), apres = A({ aim, ang: aig_cible(A({ aim, ang: 70 })) });
    return { q: aim ? "Une aiguille frottée beaucoup de fois, toujours dans le même sens, sur un aimant, est posée sur un bouchon qui flotte. Elle va…" : "Une aiguille qui n'a jamais été frottée sur un aimant est posée sur un bouchon qui flotte. Elle va…", base: ["s'aligner à peu près nord-sud", "rester comme on l'a posée", "tourner sans jamais s'arrêter"], vrai: aim ? 0 : 1, avant, apres };
  }
  if (sujet === "aimant") {
    const S = A({ obj: "aimant", cote: v ? 0 : 2, pres: !v, tl: !!v }), dev = aig_devie(S) > 25;
    return { q: v ? "L'aiguille montre le nord. On pose un aimant très loin d'elle, à l'autre bout de la table. Elle va…" : "L'aiguille montre le nord. On pose un aimant tout près de l'assiette, à droite. Elle va…", base: ["rester tournée vers le nord", "dévier : se tourner vers l'aimant (ou s'en détourner)", "se mettre à tourner sans s'arrêter"], vrai: dev ? 1 : 0, avant: A({ ang: 0 }), apres: Object.assign({}, S, { ang: aig_cible(S) }) };
  }
  if (sujet === "terre") {
    if (!v) return { q: "Libre de tourner, une aiguille aimantée finit par montrer le nord. C'est parce que…", base: ["la Terre se comporte comme un très grand aimant", "l'eau de l'assiette coule vers le nord", "le bouchon est plus lourd d'un côté"], vrai: 0, avant: A({ ang: 70 }), apres: A({ ang: 0 }), texte: " La Terre se comporte comme un très grand aimant : l'aiguille aimantée s'aligne sur lui, et un de ses bouts montre le nord." };
    const rel = aig_norm(0 - 90);
    return { q: "Tu regardes vers l'est avec ta boussole. Où est le nord par rapport à toi ?", base: ["À ta gauche", "À ta droite", "Derrière toi"], vrai: Math.abs(rel + 90) < 1 ? 0 : Math.abs(rel - 90) < 1 ? 1 : 2, mode: "defi", h: 90, texte: " Quand on regarde vers l'est, le nord est à gauche (et le sud à droite). C'est comme sur la boussole du jeu : le N rouge est alors à ta gauche." };
  }
  const ap = A({ plate: v ? 90 : 180, ang: 0 });
  return { q: v ? "L'aiguille aimantée flotte et montre le nord. Je tourne l'assiette d'un quart de tour. L'aiguille va…" : "L'aiguille aimantée flotte et montre le nord. Je tourne l'assiette d'un demi-tour. L'aiguille va…", base: ["montrer toujours le même nord", "tourner avec l'assiette", "partir vers le sud"], vrai: 0, avant: A({ plate: 0, ang: 0 }), apres: ap, texte: " L'aiguille aimantée garde sa direction : elle suit la Terre, pas l'assiette. C'est pour cela qu'on peut tourner sa boussole dans la main sans que le nord bouge." };
}
function aig_texteSujet(sujet, cfg) {
  if (cfg.texte) return cfg.texte;
  if (sujet === "frotter") return cfg.vrai === 0 ? " Frottée beaucoup de fois dans le même sens, l'aiguille est un peu aimantée : posée sur un bouchon qui flotte, elle tourne, balance un peu, puis s'aligne à peu près nord-sud." : " Une aiguille qui n'a pas été frottée n'est pas aimantée : elle reste comme on l'a posée, elle ne montre pas le nord.";
  return cfg.vrai === 1 ? " Un aimant tout près la fait dévier : l'aiguille se tourne vers lui (ou s'en détourne, selon le bout (le pôle) tourné vers elle) et ne montre plus le nord." : " Un aimant très loin ne change presque rien : l'aiguille montre toujours à peu près le nord. Plus il est près, plus elle dévie.";
}
function aig_scDev(cfg, apres) { const s = apres ? cfg.apres : cfg.avant; return cfg.mode === "defi" ? { mode: "defi", h: cfg.h } : s; }
function aig_devine() {
  const dn = aig_donnees(); if (!dn) return;
  const cfg = aig_config("frotter", 0);
  const c = aig_pret("devine", { sujet: "frotter", v: 0, cfg, scene: cfg.avant, repondu: false });
  if (!c) return;
  let h = "<p class='ate_p aig_intro'><b>🧭 Les devinettes</b> : devine d'abord, puis regarde. Se tromper ne coûte rien. Choisis 1, 2 ou 3.</p>" + CV;
  h += "<p class='ate_dom' id='aig_msg' role='status' aria-live='polite'>Devine, puis regarde le dessin.</p>";
  h += "<div class='aig_rg'><button type='button' class='ate_b' id='aig_sj'></button></div><p class='ate_p'><b id='aig_q'></b></p><div class='aig_rg'><button type='button' class='ate_b ate_v' id='aig_p1'></button><button type='button' class='ate_b ate_v' id='aig_p2'></button><button type='button' class='ate_b ate_v' id='aig_p3'></button></div>";
  h += "<div class='aig_rg'><button type='button' class='ate_b' id='aig_nv'>Une autre situation (N)</button></div>";
  const b = [{ t: "Ma boussole", cl: "", f: () => aig_libre() }, { t: "La boussole", cl: "ate_g", f: () => aig_accueil() }];
  c.o.fenetre("Les devinettes", h, b, "Les devinettes sur la boussole. Devine : 1, 2 ou 3. " + SECURITE.split(".")[0] + ".", { "1": () => aig_pred(0), "2": () => aig_pred(1), "3": () => aig_pred(2), n: () => aig_autre() });
  [0, 1, 2].forEach(n => aig_g("aig_p" + (n + 1)).addEventListener("click", () => aig_pred(n)));
  aig_g("aig_sj").addEventListener("click", () => { if (!AS) return; aig_sujet(CLES[(CLES.indexOf(AS.sujet) + 1) % CLES.length], 0); aig_message("Tu devines maintenant : " + SUJETS[AS.sujet] + "."); });
  aig_g("aig_nv").addEventListener("click", () => aig_autre());
  aig_maj(); aig_boucle();
}
function aig_sujet(sujet, v) { AS.anim = null; AS.sujet = sujet; AS.v = v; AS.cfg = aig_config(sujet, v); AS.repondu = false; AS.mode = "devine"; AS.scene = aig_scDev(AS.cfg, false); aig_maj(); }
function aig_autre() { if (!AS || AS.mode !== "devine") return; aig_sujet(AS.sujet, AS.v ? 0 : 1); aig_message("Une autre situation : devine, puis regarde."); }
function aig_pred(choix) {
  const dn = aig_donnees(); if (!AS || AS.mode !== "devine" || AS.repondu || !dn || choix > 2) return;
  const sujet = AS.sujet, rep = aig_reps(), ok = choix === rep.vrai;
  AS.repondu = true; AS.scene = aig_scDev(AS.cfg, true); AS.anim = null;
  if (AS.scene.mode !== "defi" && !aig_reduit() && Math.abs(aig_norm(AS.cfg.avant.ang - AS.cfg.apres.ang)) > 1) AS.anim = { t0: performance.now(), from: AS.cfg.avant.ang, to: AS.cfg.apres.ang, dur: 4500 };
  dn.essais++; if (ok) dn.bons++;
  let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + aig_texteSujet(sujet, AS.cfg).trim(), nouveau = 0;
  if (!aig_num(dn[sujet])) { dn[sujet] = aig_jour(); aig_donner(PIECES_VU); nouveau += PIECES_VU; }
  const reste = CLES.filter(k => !aig_num(dn[k]));
  if (reste.length) msg += " Essaie aussi : " + reste.map(k => SUJETS[k]).join(", ") + " (bouton « Je devine »).";
  if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + aig_trophee();
  aig_sauf(() => sauver()); aig_maj(); aig_message(msg);
  aig_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  aig_sauf(() => sonEffet(ok ? "soin" : "clic")); aig_voir();
}
// ---------- l'accueil et les fiches ----------
function aig_accueil(message) {
  const o = aig_ou(), d = aig_donnees(); if (!o || !d) return;
  aig_css(); aig_stop(); AS = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Une aiguille, un aimant, un bouchon et une assiette d'eau : on peut fabriquer une boussole ! Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🧭</span><div><b>Ma boussole</b> " + (aig_num(d.nord) ? "<span class='ate_ok'>Nord trouvé !</span>" : "") + "<div class='ate_s'>Aimanter l'aiguille, la poser sur le bouchon, approcher un aimant ou un clou en fer.</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Le défi du nord et de l'est</b> " + (aig_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Un défi doux, avec un indice.</div></div></div>";
  h += "<p class='ate_p'>Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · sujets vus : <b>" + aig_nbDev(d) + " sur 4</b> · nord trouvé : <b>" + (aig_num(d.nord) ? "oui" : "pas encore") + "</b> · boussole qui dévie : <b>" + (aig_num(d.devie) ? "vu" : "pas encore") + "</b> · défi : <b>" + (aig_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + aig_nbVues(d) + " sur 4</b>" + (boussoleComplet(aig_partie()) ? " · 🏆 Trophée « Nord trouvé »" : "") + "</p>";
  const b = [
    { t: "Ma boussole", cl: "ate_v", f: () => aig_libre() },
    { t: "Le défi du nord et de l'est", cl: aig_num(d.defi) ? "" : "ate_v", f: () => aig_defi() },
    { t: "Les devinettes", cl: "ate_v", f: () => aig_devine() },
    { t: "Les fiches", cl: "", f: () => aig_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Fabriquer une boussole", h, b, (message || "") + " Fabriquer une boussole. Charlie : une aiguille, un aimant, un bouchon et une assiette d'eau. 1, ma boussole. 2, le défi du nord et de l'est. 3, les devinettes. 4, les fiches. " + SECURITE, { "1": () => aig_libre(), "2": () => aig_defi(), "3": () => aig_devine(), "4": () => aig_fiches() });
}
function aig_fiches(id) {
  const o = aig_ou(), d = aig_donnees(); if (!o || !d) return;
  aig_css(); aig_stop(); AS = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + aig_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => aig_fiches(k) }));
    b.push({ t: "La boussole", cl: "ate_g", f: () => aig_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => aig_fiches(k); });
    return o.fenetre("Les fiches de la boussole", h, b, "Les fiches de la boussole. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; aig_donner(PIECES_FICHE); aig_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + aig_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "aiguille" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => aig_fiches() }, { t: "La boussole", cl: "ate_g", f: () => aig_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => aig_fiches() });
}
function boussoleOuvrir() { aig_accueil(); }

// ---------- l'onglet « Boussole » du carnet ----------
function boussoleHtml() {
  const d = aig_donnees();
  let h = "<div id='aig_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🧭 Fabriquer une boussole</h3><button type='button' class='k_btn' onclick='boussoleEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La boussole apparaît quand une partie est lancée.</p></div>";
  aig_css();
  h += "<p>À l'atelier de Charlie, on aimante une aiguille en la frottant plusieurs fois, toujours dans le même sens, sur un aimant, puis on la pose sur un petit bouchon qui flotte dans une assiette d'eau : elle tourne, balance un peu, puis s'aligne à peu près nord-sud. La Terre se comporte comme un très grand aimant, et l'aiguille montre à peu près le nord des cartes. Un aimant ou un objet en fer posé tout près la fait dévier. Les marins, les randonneuses et les randonneurs s'en servent. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · nord trouvé : <b>" + (aig_num(d.nord) ? "oui" : "pas encore") + "</b> · boussole qui dévie : <b>" + (aig_num(d.devie) ? "vu" : "pas encore") + "</b> · défi du nord et de l'est : <b>" + (aig_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + aig_nbVues(d) + " sur 4</b>" + (boussoleComplet(aig_partie()) ? " · 🏆 Trophée « Nord trouvé »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  const im = aig_image(); if (im && (d.essais || aig_num(d.nord) || aig_num(d.defi))) h += "<img class='aig_im' alt='Une assiette d&#39;eau vue de dessus avec un bouchon et une aiguille aimantée dont le bout rouge montre le nord, en haut' src='" + im + "'>";
  IDS_FICHES.forEach(k => { h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>"; });
  return h + "</div>";
}
function boussoleEcouter() { aig_sauf(() => { const el = document.getElementById("aig_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "boussole" }); }); }

function boussoleEssais() {
  return { donnees: aig_donnees, accueil: aig_accueil, libre: aig_libre, defi: aig_defi, devine: aig_devine, fiches: aig_fiches, etat: () => AS, cible: aig_cible, devie: aig_devie, scene0: aig_scene0, config: aig_config, reps: aig_reps,
    frotter: aig_frotter, poser: aig_poser, objet: aig_objet, cote: aig_cote, pres: aig_pres, retourner: aig_retourner, tourner: aig_tourner, reprendre: aig_reprendre, virer: aig_virer, valider: aig_valider, pred: aig_pred, capReel: aig_capReel, html: boussoleHtml, SECURITE, FORT };
}
window.boussoleOuvrir = boussoleOuvrir; window.boussoleHtml = boussoleHtml; window.boussoleEcouter = boussoleEcouter; window.boussoleComplet = boussoleComplet; window.boussoleEssais = boussoleEssais;
aig_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("aiguille", "Boussole", boussoleHtml, "village"); });
})();
