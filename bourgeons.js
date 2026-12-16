// bourgeons.js : LES BOURGEONS D'HIVER (A-FAIRE, Codeur 183).
// En hiver seulement, quand les arbres n'ont plus de feuilles, on reconnaît 5 arbres du jeu par leurs bourgeons et leur écorce : un dessin à la loupe (canvas 2D) d'un rameau,
// 3 noms au choix, une erreur ne coûte rien (un indice). Chaque bonne réponse donne une fiche vraie : le bourgeon protège la future feuille pendant l'hiver, il s'ouvre au printemps,
// on ne casse jamais un rameau pour regarder.
// Les 5 arbres sont de VRAIS arbres du décor : chêne, hêtre et bouleau (decor.js, arbresFruitiers) et, près de la pépinière, l'érable et le noisetier (les arbres-parents de pepiniere.js).
// Le décor n'a ni frêne ni marronnier : on ne fait pas passer un chêne pour un frêne, on a pris l'érable (bourgeons face à face, comme le frêne) et le noisetier (bourgeons ronds et chatons).
// Aucun objet 3D : seulement une invite (touche E) près de l'arbre, en hiver. Hors de l'hiver : rien, sauf les fiches déjà trouvées dans le carnet.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, parents.js)
//   bourgeonsProche(p) -> null ou { texte, faire } ; bourgeonsComplet(partie) : trophée ; bourgeonsHtml() / bourgeonsEcouter() : onglet du carnet ; bourgeonsEssais()
// DONNÉES : partie.bourgeons = { v, vues: { id : 1 }, defi (0/1), essais (nombre) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_ARBRE = 2, PIECES_DEFI = 10, RAYON_PLUS = 2.6;
const PRUDENCE = "On regarde sans casser : on ne coupe et on ne tire jamais un rameau, même pour voir un bourgeon de plus près. On ne goûte rien non plus.";
const ARBRES = [
  { id: "chene", nom: "Chêne", art: "du chêne", trait: "les bourgeons sont groupés en petit bouquet tout au bout du rameau",
    indice: "Regarde le bout du rameau : les bourgeons y sont-ils serrés en petit bouquet ?",
    s: "Le chêne a ses bourgeons groupés au bout des rameaux : un bourgeon au milieu et plusieurs autres serrés autour, comme un petit bouquet. Ils sont couverts d'écailles brunes qui se chevauchent comme des tuiles. Dans chaque bourgeon, de minuscules feuilles sont déjà là, bien pliées et protégées du froid et du vent. Au printemps, le bourgeon s'ouvre et les feuilles se déplient." },
  { id: "hetre", nom: "Hêtre", art: "du hêtre", trait: "les bourgeons sont longs, fins et pointus, comme de petits cigares",
    indice: "Les bourgeons sont-ils longs, fins et pointus, comme de petits cigares écartés du rameau ?",
    s: "Le hêtre a de longs bourgeons fins et pointus, comme de petits cigares bruns : ils mesurent un à deux centimètres et s'écartent du rameau. Ils sont placés un à un, en alternance, d'un côté puis de l'autre. Chaque bourgeon cache de jeunes feuilles pliées comme un éventail, protégées par des écailles. Au printemps, les écailles s'écartent et les feuilles sortent." },
  { id: "bouleau", nom: "Bouleau", art: "du bouleau", trait: "l'écorce est blanche, avec des marques sombres",
    indice: "Regarde l'écorce, pas les bourgeons : de quelle couleur est-elle, et que vois-tu dessus ?",
    s: "On reconnaît le bouleau de loin, même sans feuilles : son écorce est blanche, avec des marques sombres. Les petits traits foncés sont des lenticelles : de minuscules ouvertures par où le tronc respire. L'écorce se détache parfois en fines bandes, comme du papier. Les rameaux fins portent de petits bourgeons bruns, qui s'ouvriront au printemps. On ne retire jamais l'écorce d'un arbre vivant : elle le protège." },
  { id: "erable", nom: "Érable", art: "de l'érable", trait: "les bourgeons sont face à face, deux par deux",
    indice: "Sur un même point du rameau, y a-t-il un bourgeon de chaque côté, face à face ?",
    s: "L'érable a ses bourgeons placés face à face, deux par deux, de chaque côté du rameau, et un petit couple tout au bout. Ils sont pointus, brun-rouge, et recouverts d'écailles. Dedans dorment les futures feuilles et parfois les fleurs, bien serrées. Au printemps, les écailles s'écartent et les feuilles sortent. D'autres arbres, comme le frêne, ont aussi des bourgeons face à face." },
  { id: "noisetier", nom: "Noisetier", art: "du noisetier", trait: "les bourgeons sont ronds et de longs chatons jaunes pendent",
    indice: "Les bourgeons sont-ils ronds et courts ? Vois-tu de longues choses jaunes qui pendent du rameau ?",
    s: "Le noisetier a de petits bourgeons ronds et brun-rouge, placés un à un le long du rameau. En hiver, il porte déjà de longs chatons jaunes qui pendent : ce sont ses fleurs mâles. À la fin de l'hiver, elles lâchent leur pollen, que le vent emporte vers les minuscules fleurs femelles. Les bourgeons, eux, protègent les futures feuilles jusqu'au printemps. Les noisettes viendront à l'automne." }
];
const PAR_ID = {}; ARBRES.forEach(a => { PAR_ID[a.id] = a; });
const IDS = ARBRES.map(a => a.id);
const GENERAL = "Le bourgeon est un petit paquet fermé qui protège la future feuille pendant l'hiver. Au printemps, il s'ouvre.";

// ---------- petits outils ----------
function bg_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function bg_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function bg_saison() { return bg_sauf(() => saisonActuelle()) || "printemps"; }
function bg_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function bg_donner(n) { const p = bg_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; bg_sauf(() => majEquipe()); bg_sauf(() => sonEffet("piece")); } }
function bg_trophee() {
  let tro = ""; const p = bg_partie();
  bg_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function bg_donnees() {
  const p = bg_partie(); if (!p) return null;
  let d = p.bourgeons;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.bourgeons = {};
  d.v = 1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (!PAR_ID[k] || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.defi = d.defi ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  return d;
}
function bg_nb(d) { return d ? IDS.filter(k => d.vues[k]).length : 0; }
function bourgeonsComplet(p) { try { const d = p && p.bourgeons; return !!d && !!d.defi && IDS.every(k => d.vues && d.vues[k]); } catch (e) { return false; } }
function bg_defiTxt(d) { return d.defi ? "Défi réussi : tu reconnais les 5 arbres par leurs bourgeons et leur écorce !" : "Défi doux : reconnaître les 5 arbres en hiver (" + bg_nb(d) + " sur 5)."; }

// ---------- les dessins (canvas 2D) ----------
const L = 600, H = 360;   // taille du dessin
function bg_rg(s, i) { return bg_hash(s * 7.1 + 1.3, i * 3.7 + 0.9); }
// un bourgeon : de la base (x, y) vers l'angle « ang », longueur « len », largeur « wid » ; pointu (p < 1) ou rond (p = 1) ; « ecailles » : nombre de rangées d'écailles
function bg_bourgeon(c, x, y, ang, len, wid, col, bord, p, ecailles, pointe) {
  const ca = Math.cos(ang), sa = Math.sin(ang), N = 22, hl = [], hr = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, h = wid / 2 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, p))), 0.9);
    const ax = t * len, bx = ax * ca, by = ax * sa;
    hl.push([x + bx - sa * h, y + by + ca * h]); hr.push([x + bx + sa * h, y + by - ca * h]);
  }
  c.beginPath(); c.moveTo(hl[0][0], hl[0][1]); hl.forEach(q => c.lineTo(q[0], q[1])); for (let i = N; i >= 0; i--) c.lineTo(hr[i][0], hr[i][1]); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = bord; c.lineWidth = Math.max(1, wid / 14); c.stroke();
  for (let k = 1; k <= (ecailles || 0); k++) {   // les écailles qui se chevauchent comme des tuiles
    const t = k / (ecailles + 1), i = Math.round(t * N), a = hl[i], b = hr[i], tx = x + t * len * ca + ca * len * 0.06, ty = y + t * len * sa + sa * len * 0.06;
    c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(tx, ty, b[0], b[1]); c.strokeStyle = bord; c.lineWidth = Math.max(0.8, wid / 22); c.stroke();
  }
  if (pointe) { const q = hl[N - 3], r = hr[N - 3]; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(x + len * ca, y + len * sa); c.lineTo(r[0], r[1]); c.closePath(); c.fillStyle = pointe; c.fill(); }
}
function bg_tige(c, pts, w0, w1, col, bord) {   // un rameau : segments épais qui s'affinent
  for (let pass = 0; pass < 2; pass++) {
    c.lineCap = "round"; c.lineJoin = "round";
    for (let i = 0; i < pts.length - 1; i++) {
      const w = w0 + (w1 - w0) * i / (pts.length - 1);
      c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]);
      c.strokeStyle = pass === 0 ? bord : col; c.lineWidth = pass === 0 ? w + 3 : w; c.stroke();
    }
  }
}
function bg_dir(pts, i) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
function bg_cible(c, x, y, cx, cy) {   // un petit rond et un trait vers la loupe
  c.strokeStyle = "rgba(60,50,30,.6)"; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, y); c.lineTo(cx - 70, cy + 70); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.arc(x, y, 13, 0, 6.3); c.strokeStyle = "rgba(60,50,30,.8)"; c.stroke();
}
const LOUPE = { x: 440, y: 125, r: 105 };
function bg_loupe(c, dessinerZoom) {
  c.save(); c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r, 0, 6.3); c.clip();
  c.fillStyle = "#f7f4e6"; c.fillRect(LOUPE.x - LOUPE.r, LOUPE.y - LOUPE.r, LOUPE.r * 2, LOUPE.r * 2);
  c.translate(LOUPE.x, LOUPE.y); dessinerZoom(c); c.restore();
  c.save(); c.lineWidth = 9; c.strokeStyle = "#7a5a32"; c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r, 0, 6.3); c.stroke();
  c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r - 8, 3.6, 4.4); c.stroke();
  c.lineWidth = 15; c.lineCap = "round"; c.strokeStyle = "#5a3e20"; c.beginPath(); c.moveTo(LOUPE.x + LOUPE.r * 0.72, LOUPE.y + LOUPE.r * 0.72); c.lineTo(LOUPE.x + LOUPE.r * 1.1, LOUPE.y + LOUPE.r * 1.1); c.stroke();
  c.restore();
}
function bg_dessin(c, id) {
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#e4edf1"); g.addColorStop(1, "#f3f0e6"); c.fillStyle = g; c.fillRect(0, 0, L, H);
  c.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(bg_rg(1, i) * L, bg_rg(2, i) * H, 1.6 + bg_rg(3, i) * 1.6, 0, 6.3); c.fill(); }   // quelques flocons
  if (id === "chene") {   // petits bourgeons ovales, bruns, serrés au bout du rameau (pas d'écailles en spirale)
    const P = [[20, 330], [95, 290], [150, 296], [225, 252], [275, 258], [330, 215]];
    bg_tige(c, P, 11, 6, "#7a6650", "#4a3a2a");
    for (let i = 1; i < P.length - 1; i++) { const a = bg_dir(P, i) + (i % 2 ? -0.75 : 0.75); bg_bourgeon(c, P[i][0], P[i][1], a, 15, 8, "#a2723e", "#5a3a1c", 1, 0); }
    const b = P[P.length - 1], d = bg_dir(P, P.length - 1);
    [-0.8, 0.8, -0.4, 0.4, 0].forEach((da, k) => bg_bourgeon(c, b[0], b[1], d + da, k === 4 ? 22 : 19, 10, k % 2 ? "#a2723e" : "#b0804a", "#5a3a1c", 1, 0));
    bg_cible(c, b[0] + 12, b[1] - 4, LOUPE.x, LOUPE.y);
    // dans la loupe : le bout du rameau et 7 petits bourgeons ovales, bruns, serrés les uns contre les autres
    bg_loupe(c, z => { bg_tige(z, [[-130, 95], [-30, 30]], 34, 30, "#7a6650", "#4a3a2a"); const dd = -0.62, nx = -Math.sin(dd), ny = Math.cos(dd);
      [[-24, -0.9, 50], [24, 0.9, 50], [-14, -0.45, 60], [14, 0.45, 60], [0, 0, 66]].forEach((q, k) => bg_bourgeon(z, -30 + nx * q[0], 30 + ny * q[0], dd + q[1], q[2], 42, k % 2 ? "#a2723e" : "#b8834a", "#5a3a1c", 1, 0)); });
  } else if (id === "hetre") {
    const P = [[20, 320], [90, 275], [135, 292], [205, 235], [255, 250], [330, 190]];
    bg_tige(c, P, 7, 4, "#8a5a38", "#4e3220");
    for (let i = 1; i < P.length - 1; i++) { const a = bg_dir(P, i) + (i % 2 ? -0.5 : 0.5); bg_bourgeon(c, P[i][0], P[i][1], a, 52, 8, "#b8935a", "#6a4a22", 0.7, 5); }
    const b = P[P.length - 1]; bg_bourgeon(c, b[0], b[1], bg_dir(P, P.length - 1), 60, 9, "#b8935a", "#6a4a22", 0.7, 6);
    bg_cible(c, b[0] + 45, b[1] - 12, LOUPE.x, LOUPE.y);
    bg_loupe(c, z => { bg_tige(z, [[-150, 80], [-70, 50]], 28, 24, "#8a5a38", "#4e3220"); bg_bourgeon(z, -80, 55, -0.45, 200, 44, "#b8935a", "#6a4a22", 0.7, 9); });
  } else if (id === "bouleau") {
    // un morceau de tronc blanc (en travers) et un fin rameau
    c.save(); c.translate(130, 290); c.rotate(-0.36);
    c.fillStyle = "#f3f0e6"; c.strokeStyle = "#a8a498"; c.lineWidth = 3; c.beginPath(); c.rect(-190, -40, 480, 80); c.fill(); c.stroke();
    c.fillStyle = "rgba(150,145,130,.25)"; c.fillRect(-190, 20, 480, 20);
    for (let i = 0; i < 46; i++) { const x = -180 + bg_rg(4, i) * 460, y = -34 + bg_rg(5, i) * 68, w = 12 + bg_rg(6, i) * 26; c.beginPath(); c.ellipse(x, y, w, 2.4 + bg_rg(7, i) * 1.2, 0, 0, 6.3); c.fillStyle = bg_rg(8, i) > 0.3 ? "#3a332a" : "#6a6256"; c.fill(); }
    c.restore();
    bg_tige(c, [[250, 215], [300, 175], [330, 185], [380, 150]], 4, 2.5, "#4a3426", "#2a1c12");
    [[300, 175, -1.2], [330, 185, 0.1], [380, 150, -0.5]].forEach(q => bg_bourgeon(c, q[0], q[1], q[2], 12, 6, "#8a5a30", "#4a2e14", 0.8, 1));
    bg_cible(c, 200, 262, LOUPE.x, LOUPE.y);
    bg_loupe(c, z => {
      z.fillStyle = "#f3f0e6"; z.fillRect(-110, -110, 220, 220);
      for (let i = 0; i < 14; i++) { const x = -90 + bg_rg(11, i) * 180, y = -90 + bg_rg(12, i) * 180, w = 20 + bg_rg(13, i) * 26; z.beginPath(); z.ellipse(x, y, w, 4.5 + bg_rg(14, i) * 2, 0, 0, 6.3); z.fillStyle = "#3a332a"; z.fill(); }
      z.strokeStyle = "#cfcabb"; z.lineWidth = 3; for (let i = 0; i < 5; i++) { z.beginPath(); z.moveTo(-100, -80 + i * 42); z.quadraticCurveTo(0, -70 + i * 42 + (i % 2 ? 8 : -8), 100, -82 + i * 42); z.stroke(); }
      z.fillStyle = "#e8e2cf"; z.strokeStyle = "#a8a498"; z.lineWidth = 2; z.beginPath(); z.moveTo(40, 70); z.quadraticCurveTo(90, 55, 100, 85); z.quadraticCurveTo(70, 90, 40, 70); z.fill(); z.stroke();   // un petit bout d'écorce qui se décolle
    });
  } else if (id === "erable") {
    const P = [[20, 330], [100, 290], [190, 270], [260, 232], [330, 205]];
    bg_tige(c, P, 8, 5, "#7a5a3a", "#43301d");
    for (let i = 1; i < P.length - 1; i++) { const d = bg_dir(P, i); [-1, 1].forEach(sg => bg_bourgeon(c, P[i][0], P[i][1], d + sg * 0.95, 26, 13, "#8c4030", "#4a1c12", 0.7, 3, "#5a2418")); }
    const b = P[P.length - 1], d = bg_dir(P, P.length - 1);
    [-0.55, 0.55].forEach(sg => bg_bourgeon(c, b[0], b[1], d + sg, 28, 14, "#8c4030", "#4a1c12", 0.7, 3, "#5a2418"));
    bg_bourgeon(c, b[0], b[1], d, 32, 14, "#9a4a38", "#4a1c12", 0.7, 3, "#5a2418");
    bg_cible(c, P[2][0], P[2][1] - 6, LOUPE.x, LOUPE.y);
    bg_loupe(c, z => { bg_tige(z, [[-130, 10], [130, 10]], 22, 20, "#7a5a3a", "#43301d"); [-1, 1].forEach(sg => bg_bourgeon(z, -10, 10, sg * 1.05 - 0.3 + (sg < 0 ? 0 : 0.3), 95, 48, "#8c4030", "#4a1c12", 0.7, 4, "#5a2418")); });
  } else {   // noisetier
    const P = [[20, 285], [95, 262], [175, 252], [245, 224], [320, 184]];
    bg_tige(c, P, 7, 4, "#7a6a3a", "#42381c");
    for (let i = 1; i < P.length - 1; i++) { const a = bg_dir(P, i) + (i % 2 ? -0.9 : 0.9); bg_bourgeon(c, P[i][0], P[i][1], a, 16, 12, "#a8603a", "#5e3418", 1, 2); }
    const b = P[P.length - 1]; bg_bourgeon(c, b[0], b[1], bg_dir(P, P.length - 1), 18, 12, "#a8603a", "#5e3418", 1, 2);
    [[175, 252], [245, 224], [320, 184]].forEach((q, k) => {   // les chatons qui pendent
      const x = q[0] + 4, y = q[1] + 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 40, x + 2, y + 78); c.strokeStyle = "#6a6a38"; c.lineWidth = 2; c.stroke();
      for (let j = 0; j < 9; j++) { const t = (j + 0.6) / 9.4, cx = x + 3.5 * t, cy = y + 6 + t * 74; c.beginPath(); c.ellipse(cx, cy, 6.5 - t * 1.5, 5, 0, 0, 6.3); c.fillStyle = j % 2 ? "#cfc470" : "#dbd283"; c.fill(); c.strokeStyle = "#8a8238"; c.lineWidth = 1; c.stroke(); }
    });
    bg_cible(c, 245, 224, LOUPE.x, LOUPE.y);
    bg_loupe(c, z => { bg_tige(z, [[-140, 70], [140, 30]], 20, 18, "#7a6a3a", "#42381c"); bg_bourgeon(z, -20, 55, -1.3, 100, 70, "#a8603a", "#5e3418", 1, 5); bg_bourgeon(z, 50, 40, -0.5, 60, 46, "#a8603a", "#5e3418", 1, 3);
      z.beginPath(); z.moveTo(70, 35); z.quadraticCurveTo(80, 70, 78, 110); z.strokeStyle = "#6a6a38"; z.lineWidth = 4; z.stroke(); });
  }
  c.restore();
}
const bg_cacheImg = {};
function bg_img(id, larg) {
  const k = id + "_" + larg;
  if (bg_cacheImg[k] != null) return bg_cacheImg[k];
  const u = bg_sauf(() => { const cv = document.createElement("canvas"); cv.width = larg; cv.height = Math.round(larg * H / L); const c = cv.getContext("2d"); c.scale(larg / L, larg / L); bg_dessin(c, id); return cv.toDataURL("image/png"); }) || "";
  bg_cacheImg[k] = u; return u;
}
function bg_vignette(id, larg, cls) { return "<img " + (cls ? "class='" + cls + "' " : "") + "width='" + larg + "' height='" + Math.round(larg * H / L) + "' alt='Dessin à la loupe : un rameau de " + esc(PAR_ID[id].nom.toLowerCase()) + " en hiver' src='" + bg_img(id, larg) + "'>"; }

// ---------- fenêtre ----------
const ME = { fenetre: false, arbres: null, parents: null, essaisParents: 0 };
let fond = null, cleTouche = null, etatAvant = "pre";
function bg_css() {
  if (document.getElementById("bg_css")) return;
  const s = document.createElement("style"); s.id = "bg_css";
  s.textContent =
    "#bg_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(22,30,38,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#bg_boite{background:#f4f3ea;color:#262b22;border-radius:16px;border:6px solid #6a8a8e;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#bg_boite h2{margin:0 0 8px;text-align:center}.bg_p{margin:6px 0;line-height:1.45}.bg_s{font-size:.9em;opacity:.88}.bg_ok{color:#1f6a3a;font-weight:700}.bg_no{color:#8a4a1a;font-weight:700}" +
    ".bg_im{display:block;border-radius:12px;border:3px solid #6a8a8e;margin:8px auto;width:min(100%,560px);height:auto}" +
    ".bg_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".bg_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#d9e6e4;color:#262b22}" +
    ".bg_b.bg_v{background:#3f6f74;color:#fff}.bg_b.bg_g{background:#66707a;color:#fff}.bg_b[disabled]{opacity:.5;cursor:default}.bg_b:focus{outline:3px solid #d58a1a}" +
    "@media (max-width:560px){#bg_boite{padding:12px}}@media (max-height:520px){.bg_im{max-height:46vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function bg_touches() { try { return touches; } catch (e) { return {}; } }
function bg_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  bg_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function bg_fenetre(titre, html, boutons, texteVoix, touchesF) {
  bg_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  bg_sauf(() => { for (const k in bg_touches()) bg_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "bg_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "bg_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "bg_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "bg_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "bg_b bg_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "bourgeons" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "bg_b bg_g"; fer.id = "bg_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => bg_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); bg_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function bg_versCarnet() {
  bg_fermer(); bg_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "bourgeons"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le jeu : choisir le bon nom ----------
function bg_trois(id, graine) {   // la bonne réponse et deux autres, dans un ordre qui dépend de l'arbre (toujours le même pour le même arbre)
  const autres = IDS.filter(k => k !== id).map((k, i) => ({ k, h: bg_hash(graine + i * 3.1, i + 1.7) })).sort((a, b) => a.h - b.h).slice(0, 2).map(x => x.k);
  const l = [id].concat(autres).map((k, i) => ({ k, h: bg_hash(graine * 1.7 + i, 5.5 + i) })).sort((a, b) => a.h - b.h);
  return l.map(x => x.k);
}
function bg_regarder(id, graine) {
  const d = bg_donnees(), A = PAR_ID[id]; if (!d || !A) return;
  const trois = bg_trois(id, graine || 1), faux = {};
  const boutons = trois.map((k, i) => ({ t: (i + 1) + " : " + PAR_ID[k].nom, id: "bg_ch_" + k, cl: "bg_v", f: () => choisir(k) }));
  let ou = "<p class='bg_p'>En hiver, l'arbre n'a plus de feuilles. Mais regarde bien : tout est déjà là ! Voici un rameau de cet arbre vu à la loupe. De quel arbre vient-il ?</p>" + bg_vignette(id, 560, "bg_im") + "<p class='bg_p' id='bg_msg' role='status' aria-live='polite'>Choisis un nom. Si tu te trompes, ce n'est pas grave : tu reçois un indice et tu peux réessayer.</p>";
  const touchesF = {}; trois.forEach((k, i) => { touchesF[String(i + 1)] = () => choisir(k); });
  bg_fenetre("Un arbre sans feuilles", ou, boutons, "Un arbre sans feuilles. En hiver, l'arbre n'a plus de feuilles, mais regarde bien. De quel arbre vient ce rameau ? Choisis entre " + trois.map(k => PAR_ID[k].nom).join(", ") + ".", touchesF);
  function choisir(k) {
    const dd = bg_donnees(); if (!dd) return;
    dd.essais = Math.min(99999, dd.essais + 1);
    if (k === id) { bg_trouve(id); return; }
    faux[k] = 1;
    const bt = document.getElementById("bg_ch_" + k); if (bt) { bt.disabled = true; }
    const m = document.getElementById("bg_msg");
    if (m) { m.className = "bg_p bg_no"; m.textContent = "Pas tout à fait, ce n'est pas " + PAR_ID[k].art.replace(/^du /, "le ").replace(/^de l'/, "l'") + ". Indice : " + A.indice; }
    bg_sauf(() => sonEffet("menu"));
    const reste = trois.filter(x => !faux[x]); if (reste.length === 1) { const b2 = document.getElementById("bg_ch_" + reste[0]); if (b2) b2.focus(); }
  }
}
function bg_trouve(id) {
  const d = bg_donnees(), A = PAR_ID[id]; if (!d || !A) return;
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  let plus = "Bravo ! C'est un " + A.nom.toLowerCase() + ".";
  if (nouveau) {
    bg_donner(PIECES_ARBRE); plus += " Nouvelle fiche dans le carnet ! +" + PIECES_ARBRE + " pièces.";
    bg_sauf(() => ajouterAuJournal("J'ai reconnu un " + A.nom.toLowerCase() + " en hiver grâce à ses bourgeons : " + A.trait + "."));
    if (!d.defi && bg_nb(d) >= IDS.length) { d.defi = 1; bg_donner(PIECES_DEFI); plus += " Défi réussi : les 5 arbres reconnus ! +" + PIECES_DEFI + " pièces."; bg_sauf(() => ajouterAuJournal("J'ai reconnu les 5 arbres de l'hiver par leurs bourgeons et leur écorce.")); }
    plus += bg_trophee();
    bg_sauf(() => sauver());
  }
  bg_sauf(() => sonEffet("soin"));
  bg_fiche(id, plus);
}
function bg_fiche(id, plus) {
  const d = bg_donnees(), A = PAR_ID[id]; if (!d || !A) return;
  bg_fenetre(A.nom + " : l'arbre de l'hiver",
    bg_vignette(id, 560, "bg_im") + "<p class='bg_p bg_ok' role='status'>" + (plus ? esc(plus) : "") + "</p><p class='bg_p'><b>Pour le reconnaître : " + esc(A.trait) + ".</b></p><p class='bg_p'>" + esc(A.s) + "</p><p class='bg_p'>" + esc(GENERAL) + "</p><p class='bg_p bg_s'>" + esc(PRUDENCE) + "</p><p class='bg_p bg_s'>" + esc(bg_defiTxt(d)) + "</p>",
    [{ t: "Voir le carnet (1)", cl: "bg_v", f: () => bg_versCarnet() }],
    A.nom + ". Pour le reconnaître : " + A.trait + ". " + A.s + " " + GENERAL + " " + PRUDENCE,
    { "1": () => bg_versCarnet() });
}

// ---------- les arbres du décor et l'invite ----------
function bg_listeArbres() {
  if (!ME.arbres) ME.arbres = (bg_sauf(() => arbresFruitiers()) || []).filter(a => PAR_ID[a.nom]).map(a => ({ id: a.nom, x: a.x, z: a.z, r: a.r || 0.5 }));
  // les arbres-parents de la pépinière (érable, noisetier) : l'arbre est posé à côté de ses graines, à (x - 1,1 ; z - 0,6)
  if (!ME.parents || (ME.parents.length < 2 && ME.essaisParents < 20)) {
    ME.essaisParents++;
    const tas = bg_sauf(() => pepiniereEssais().tas) || [];
    ME.parents = tas.filter(q => q.parent && (q.id === "erable" || q.id === "noisetier")).map(q => ({ id: q.id, x: q.x - 1.1, z: q.z - 0.6, r: 0.9 }));
  }
  return ME.arbres.concat(ME.parents);
}
function bg_plusProche(p) {
  let m = null, dm = 1e9;
  for (const a of bg_listeArbres()) {
    const dd = Math.hypot(p.x - a.x, p.z - a.z);
    if (dd < a.r + RAYON_PLUS && dd < dm) { dm = dd; m = a; }
  }
  return m;
}
function bourgeonsProche(p) {
  if (!p || ME.fenetre || bg_saison() !== "hiver") return null;
  const a = bg_plusProche(p); if (!a) return null;
  const d = bg_donnees(); if (!d) return null;
  if (d.vues[a.id] && typeof ombreArbreProche === "function" && ombreArbreProche(p)) return null;   // bourgeons de cette espèce déjà trouvés ET jour de soleil : on laisse la place à la mesure de l'ombre (ombre-arbre.js)
  return { texte: "Appuie sur E pour regarder les bourgeons de cet arbre à la loupe", faire: () => bg_regarder(a.id, Math.round(a.x * 7 + a.z * 13)) };
}

// ---------- l'onglet « Bourgeons » du carnet ----------
function bourgeonsHtml() {
  const d = bg_donnees();
  let h = "<div id='bg_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🔍 Les bourgeons d'hiver</h3><button type='button' class='k_btn' onclick='bourgeonsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les bourgeons apparaissent quand une partie est lancée.</p></div>";
  h += "<p>" + esc(GENERAL) + " En hiver, sans feuilles, on peut reconnaître un arbre à ses bourgeons et à son écorce. Cherche un arbre en hiver et appuie sur E pour le regarder à la loupe.</p>";
  h += "<p><b>" + esc(bg_defiTxt(d)) + "</b></p>";
  ARBRES.forEach(A => {
    const v = !!d.vues[A.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap'>" + (v ? bg_vignette(A.id, 150).replace("<img ", "<img style='border-radius:10px;border:2px solid #6a8a8e;flex:none;max-width:100%;height:auto' ") : "<span style='font-size:2em;width:72px;text-align:center;flex:none' aria-hidden='true'>❄️</span>") +
      "<div style='flex:1;min-width:200px'><b>" + esc(v ? A.nom : "Arbre à reconnaître") + "</b><br>" + (v ? "Pour le reconnaître : " + esc(A.trait) + ". " + esc(A.s) : "À trouver en hiver, près d'un arbre du jeu (touche E).") + "</div></div>";
  });
  return h + "<p style='font-size:.9em'>" + esc(PRUDENCE) + "</p></div>";
}
function bourgeonsEcouter() { bg_sauf(() => { const el = document.getElementById("bg_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "bourgeons" }); }); }

function bourgeonsEssais() {
  return { donnees: bg_donnees(), fenetre: ME.fenetre, saison: bg_saison(), arbres: bg_listeArbres().map(a => ({ id: a.id, x: a.x, z: a.z, r: a.r })), regarder: bg_regarder, trouve: bg_trouve, fiche: bg_fiche, trois: bg_trois, ARBRES: ARBRES, plusProche: bg_plusProche };
}

bg_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("bourgeons", "Bourgeons", bourgeonsHtml, "plantes"); });
window.bourgeonsProche = bourgeonsProche; window.bourgeonsComplet = bourgeonsComplet; window.bourgeonsHtml = bourgeonsHtml; window.bourgeonsEcouter = bourgeonsEcouter; window.bourgeonsEssais = bourgeonsEssais;
})();
