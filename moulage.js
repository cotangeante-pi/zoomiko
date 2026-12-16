// moulage.js : MOULER UNE EMPREINTE (A-FAIRE, Codeur 184).
// Après avoir reconnu une empreinte de l'étang (empreintes.js : bouton « Faire un moulage » dans la fiche), un écran en 5 étapes (canvas 2D) :
//   1 la bande de carton autour de l'empreinte, 2 le plâtre (préparé par un adulte dans l'histoire, versé doucement), 3 l'attente (petit minuteur visuel de 15 secondes ;
//   sautable si « réduire les animations »), 4 soulever doucement le moulage, 5 le nettoyer au pinceau. Une question sans pénalité à 4 étapes (une erreur donne un indice).
// Le moulage obtenu (l'empreinte EN RELIEF : le plâtre remplit le creux, c'est l'empreinte à l'envers ; dessin d'empreintes.js réutilisé, avec un ombrage simple) rejoint l'étagère
// « Mes moulages » (onglet du carnet ajouté par ce module). Défi doux : les 5 moulages. Trophée, pièces, page des parents.
// Vrai : le plâtre mélangé à l'eau durcit par une réaction chimique (l'eau se lie au plâtre, qui forme de petits cristaux) et il chauffe un peu ; en vrai il faut une demi-heure d'attente
// (ici 15 secondes, dit dans le texte). On ne moule que l'empreinte, jamais l'animal ; on remporte le carton et les déchets, on laisse le lieu propre ; le plâtre ne va ni à l'évier ni à l'étang.
// Aucun objet 3D.
//
// INTERFACE (globales) : moulageOuvrir(id) ; moulageHtml() / moulageEcouter() : onglet du carnet ; moulageComplet(partie) : trophée ; moulageEssais()
// DONNÉES : partie.moulages = { v, faits: { renard, chevreuil, lievre, sanglier, heron : 1 }, defi (0/1) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_MOULAGE = 5, PIECES_DEFI = 10, ATTENTE = 15;
const SECURITE = "Dans l'histoire, un adulte prépare le plâtre : on ne le fait jamais seul. Pas de plâtre dans les yeux ni la bouche. Jamais dans l'évier ni dans l'étang : il bouche les tuyaux.";
const ANIMAUX = [
  { id: "renard", nom: "Renard roux", art: "du renard" },
  { id: "chevreuil", nom: "Chevreuil", art: "du chevreuil" },
  { id: "lievre", nom: "Lièvre d'Europe", art: "du lièvre" },
  { id: "sanglier", nom: "Sanglier", art: "du sanglier" },
  { id: "heron", nom: "Héron cendré", art: "du héron" }
];
const IDS = ANIMAUX.map(a => a.id);
const PAR = {}; ANIMAUX.forEach(a => { PAR[a.id] = a; });
const EXPLIQUE = "Quand on mélange la poudre de plâtre avec de l'eau, il se passe une réaction chimique : l'eau se lie au plâtre, qui forme alors de petits cristaux très serrés. C'est ce qui le rend dur, et cette réaction dégage de la chaleur : le plâtre devient un peu tiède pendant qu'il durcit. L'empreinte est un creux dans la boue : le plâtre le remplit et en prend la forme. Le moulage est donc l'empreinte « à l'envers » : en relief, en bosse.";
const NATURE = "Un vrai pisteur ne moule que l'empreinte, jamais l'animal : on ne le suit pas et on ne le dérange pas. Après le moulage, on remporte le carton, le seau et les déchets, on rebouche le petit trou et on laisse le lieu propre. En vrai, il faut attendre environ une demi-heure, puis laisser le moulage sécher longtemps ; ici, l'attente est raccourcie.";

const ETAPES = [
  { t: "La bande de carton", d: "Un adulte t'aide : on pose une bande de carton en rond autour de l'empreinte, sans toucher l'empreinte. Elle retiendra le plâtre quand il est liquide.", act: "Poser la bande de carton",
    q: { q: "À quoi sert la bande de carton ?", ch: [{ t: "À retenir le plâtre liquide autour de l'empreinte", ok: 1 }, { t: "À protéger l'animal", ok: 0 }, { t: "À faire joli", ok: 0 }],
      bon: "Oui ! Sans elle, le plâtre liquide s'étalerait partout.", ind: "Pense à la forme du plâtre quand il est encore liquide : il coule. Qu'est-ce qui le retient ?" } },
  { t: "Le plâtre", d: "Le plâtre a été préparé par un adulte : il a mélangé la poudre blanche et de l'eau dans un seau. On le verse tout doucement, en le laissant couler sur le côté, pour ne pas abîmer l'empreinte.", act: "Verser doucement le plâtre",
    q: { q: "Qui prépare le plâtre ?", ch: [{ t: "Un adulte, qui mélange la poudre et l'eau", ok: 1 }, { t: "Moi, tout seul, très vite", ok: 0 }, { t: "L'animal qui est passé", ok: 0 }],
      bon: "Oui ! Un adulte le prépare, et il garde ce qui reste : le plâtre ne se jette ni dans l'évier ni dans l'étang.", ind: "Le plâtre n'est pas un jouet : qui sait le préparer sans danger ?" } },
  { t: "L'attente", d: "On attend que le plâtre durcisse, sans y toucher. En vrai, il faut environ une demi-heure ; ici, l'attente est de " + ATTENTE + " secondes.", act: "",
    q: { q: "Pourquoi le plâtre devient-il un peu tiède en durcissant ?", ch: [{ t: "Une réaction chimique avec l'eau dégage de la chaleur", ok: 1 }, { t: "Le soleil le chauffe", ok: 0 }, { t: "Il est vivant", ok: 0 }],
      bon: "Oui ! L'eau se lie au plâtre : c'est une réaction chimique, et elle chauffe un peu.", ind: "Regarde les petits traits qui montent : c'est de la chaleur. Elle vient de ce qui se passe quand l'eau rencontre le plâtre." } },
  { t: "Soulever doucement", d: "Le plâtre est dur. L'adulte enlève la bande de carton, puis on soulève le moulage tout doucement, sans tirer fort.", act: "Soulever doucement", q: null },
  { t: "Le pinceau", d: "Le moulage est couvert de terre. On le brosse doucement avec un pinceau doux : petit à petit, l'empreinte apparaît, en relief.", act: "Passer le pinceau",
    q: { q: "Le moulage est fini. Que laisse-t-on au bord de l'étang ?", ch: [{ t: "Rien : on remporte tout et on rebouche le trou", ok: 1 }, { t: "Le carton et le seau", ok: 0 }, { t: "Le plâtre en trop", ok: 0 }],
      bon: "Oui ! Un bon pisteur laisse le lieu aussi propre qu'avant.", ind: "Un lieu propre : pense à tout ce qu'on a apporté avec nous." } }
];

// ---------- petits outils ----------
function mg_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function mg_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function mg_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function mg_hiver() { return mg_sauf(() => saisonActuelle()) === "hiver"; }
function mg_reduit() { return !!mg_sauf(() => (typeof mouvementsReduits === "function" && mouvementsReduits()) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)); }
function mg_donner(n) { const p = mg_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; mg_sauf(() => majEquipe()); mg_sauf(() => sonEffet("piece")); } }
function mg_trophee() {
  let tro = ""; const p = mg_partie();
  mg_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function mg_donnees() {
  const p = mg_partie(); if (!p) return null;
  let d = p.moulages;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.moulages = {};
  d.v = 1;
  if (!d.faits || typeof d.faits !== "object" || Array.isArray(d.faits)) d.faits = {};
  for (const k of Object.keys(d.faits)) if (!PAR[k] || !d.faits[k]) delete d.faits[k]; else d.faits[k] = 1;
  d.defi = d.defi ? 1 : 0;
  return d;
}
function mg_nb(d) { return d ? IDS.filter(k => d.faits[k]).length : 0; }
function moulageComplet(p) { try { const d = p && p.moulages; return !!d && !!d.defi && IDS.every(k => d.faits && d.faits[k]); } catch (e) { return false; } }
function mg_defiTxt(d) { return d.defi ? "Défi réussi : tu as moulé les 5 empreintes !" : "Défi doux : mouler les 5 empreintes (" + mg_nb(d) + " sur 5)."; }

// ---------- les dessins (canvas 2D) ----------
const W = 330, H = 252, CX = 165, CY = 128, R = 90;
function mg_empreinte(c, id, x0, y0, S, col) {
  if (typeof empreintesDessiner === "function") { empreintesDessiner(c, id, x0, y0, S, col); return; }
  c.fillStyle = col; c.beginPath(); c.ellipse(x0 + S / 2, y0 + S / 2, S * 0.3, S * 0.38, 0, 0, 6.2832); c.fill();   // secours : une tache ovale
}
function mg_sol(c, id, neige) {
  c.fillStyle = neige ? "#e4ecf4" : "#b79b72"; c.fillRect(0, 0, W, H);
  c.fillStyle = neige ? "#d3deea" : "#a68a63";
  for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(mg_hash(i, 1) * W, mg_hash(i, 2) * H, 1.5 + mg_hash(i, 3) * 3.5, 0, 6.2832); c.fill(); }
  const S = R * 1.55; mg_empreinte(c, id, CX - S / 2, CY - S / 2, S, neige ? "#6f86a6" : "#4a3322");
}
function mg_carton(c, p) {   // la bande de carton vue de dessus : un anneau qui se ferme
  if (p <= 0) return;
  c.save(); c.lineCap = "butt";
  c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = 9; c.beginPath(); c.arc(CX + 2, CY + 3, R + 4, -1.5708, -1.5708 + 6.2832 * p); c.stroke();
  c.strokeStyle = "#c8a066"; c.lineWidth = 8; c.beginPath(); c.arc(CX, CY, R + 4, -1.5708, -1.5708 + 6.2832 * p); c.stroke();
  c.strokeStyle = "#9a7440"; c.lineWidth = 1.4;
  c.beginPath(); c.arc(CX, CY, R + 0.2, -1.5708, -1.5708 + 6.2832 * p); c.stroke(); c.beginPath(); c.arc(CX, CY, R + 8, -1.5708, -1.5708 + 6.2832 * p); c.stroke();
  c.strokeStyle = "rgba(120,86,40,.5)"; c.lineWidth = 1;
  for (let i = 0; i < 28 * p; i++) { const a = -1.5708 + i * 0.2244; c.beginPath(); c.moveTo(CX + Math.cos(a) * (R + 1), CY + Math.sin(a) * (R + 1)); c.lineTo(CX + Math.cos(a) * (R + 7), CY + Math.sin(a) * (R + 7)); c.stroke(); }
  if (p >= 1) { c.fillStyle = "#e8e0c8"; c.fillRect(CX - 7, CY - R - 8, 14, 12); c.strokeStyle = "#a89c78"; c.lineWidth = 1; c.strokeRect(CX - 7, CY - R - 8, 14, 12); }   // un bout de ruban adhésif
  c.restore();
}
function mg_pot(c, x, y) {   // le seau du plâtre, penché, et son filet qui coule
  c.save(); c.translate(x, y); c.rotate(-0.5);
  c.fillStyle = "#6a8aa8"; c.strokeStyle = "#3a5068"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-18, -16); c.lineTo(18, -16); c.lineTo(14, 22); c.lineTo(-14, 22); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#f1ece0"; c.beginPath(); c.ellipse(0, -16, 18, 5, 0, 0, 6.2832); c.fill(); c.stroke();
  c.restore();
}
function mg_platre(c, p, ep, vide) {   // le plâtre qui remplit la bande : de plus en plus large ; « ep » : durcissement (0 liquide brillant, 1 mat)
  if (p <= 0) return;
  const r = (R - 1) * Math.sqrt(Math.min(1, p));
  const g = c.createRadialGradient(CX - r * 0.3, CY - r * 0.3, 2, CX, CY, Math.max(4, r));
  const m = ep || 0;
  g.addColorStop(0, m < 1 ? "#fbf9f2" : "#f6f2e6"); g.addColorStop(1, m < 1 ? "#e6e0cf" : "#ddd6c2");
  c.fillStyle = g; c.beginPath(); c.arc(CX, CY, r, 0, 6.2832); c.fill();
  if (m < 0.6 && !vide) { c.strokeStyle = "rgba(255,255,255," + (0.8 - m) + ")"; c.lineWidth = 3; c.beginPath(); c.arc(CX, CY, r * 0.7, 3.5, 4.4); c.stroke(); c.beginPath(); c.arc(CX, CY, r * 0.5, 3.7, 4.2); c.stroke(); }
  if (m >= 0.6) { c.fillStyle = "rgba(160,150,125,.18)"; for (let i = 0; i < 18; i++) { const a = mg_hash(i, 7) * 6.28, d = Math.sqrt(mg_hash(i, 8)) * r * 0.9; c.beginPath(); c.arc(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 1.2 + mg_hash(i, 9) * 1.5, 0, 6.2832); c.fill(); } }
}
// le moulage fini vu de dessus : un disque de plâtre avec l'empreinte EN RELIEF (lumière en haut à gauche : bord clair en haut à gauche, bord ombré en bas à droite) ; « boue » : 1 sale, 0 propre
function mg_moulage(c, id, cx, cy, r, boue, ombre, neige) {
  c.save();
  if (ombre) { c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(cx + ombre, cy + ombre * 1.4, r, 0, 6.2832); c.fill(); }
  const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, "#fbf8f0"); g.addColorStop(1, "#e0d8c4");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.fill();
  c.strokeStyle = "#c2b89e"; c.lineWidth = Math.max(1.5, r * 0.03); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = Math.max(1, r * 0.02); c.beginPath(); c.arc(cx, cy, r * 0.93, 3.3, 4.7); c.stroke();
  const S = r * 1.55, x0 = cx - S / 2, y0 = cy - S / 2, o = Math.max(1.6, r * 0.034);
  mg_empreinte(c, id, x0 + o * 1.6, y0 + o * 1.6, S, "#857a60");   // le côté dans l'ombre (bas, droite)
  mg_empreinte(c, id, x0 - o, y0 - o, S, "#ffffff");               // le côté éclairé (haut, gauche)
  mg_empreinte(c, id, x0, y0, S, "#e9dec4");                       // le relief lui-même
  if (boue > 0) {
    for (let i = 0; i < 46; i++) {
      const a = mg_hash(i, 11) * 6.2832, d = Math.sqrt(mg_hash(i, 12)) * r * 0.92, rr = Math.max(1, r * (0.012 + mg_hash(i, 13) * 0.035));
      c.fillStyle = "rgba(" + (neige ? "120,135,160" : "128,98,62") + "," + (Math.min(1, boue * 1.15 * (0.55 + mg_hash(i, 14) * 0.45))).toFixed(2) + ")";
      c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rr * 1.3, rr, a, 0, 6.2832); c.fill();
    }
  }
  c.restore();
}
function mg_pinceau(c, x, y) {   // un pinceau doux : manche en bois, virole, poils
  c.save(); c.translate(x, y); c.rotate(-0.7);
  c.fillStyle = "#b07a3a"; c.strokeStyle = "#6a4620"; c.lineWidth = 1.5; c.beginPath(); c.roundRect ? c.roundRect(-4, -62, 8, 46, 4) : c.rect(-4, -62, 8, 46); c.fill(); c.stroke();
  c.fillStyle = "#b8bcc2"; c.fillRect(-5, -18, 10, 12); c.strokeRect(-5, -18, 10, 12);
  c.fillStyle = "#f0d8a0"; c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, -6); c.lineTo(3, 10); c.lineTo(-3, 10); c.closePath(); c.fill(); c.stroke();
  c.restore();
}
function mg_chaleur(c, t) {   // trois petits traits qui montent : le plâtre chauffe un peu
  c.save(); c.strokeStyle = "rgba(205,90,40,.75)"; c.lineWidth = 2.4; c.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const x = CX - 36 + k * 36, y = CY - 18 - ((t * 20 + k * 9) % 24);
    c.globalAlpha = 0.85 - ((t * 20 + k * 9) % 24) / 40;
    c.beginPath(); c.moveTo(x, y + 10); c.quadraticCurveTo(x - 5, y + 4, x, y - 2); c.quadraticCurveTo(x + 5, y - 8, x, y - 14); c.stroke();
  }
  c.restore();
}
function mg_scene(c, id, ST) {
  const neige = mg_hiver(), P = ST.p, e = ST.etape;
  c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H);
  if (e <= 3) mg_sol(c, id, neige);
  else { c.fillStyle = "#e9dfc6"; c.fillRect(0, 0, W, H); c.fillStyle = "#d9cdb0"; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(mg_hash(i, 21) * W, mg_hash(i, 22) * H, 2 + mg_hash(i, 23) * 3, 0, 6.2832); c.fill(); } }   // la table de travail
  if (e === 0) mg_carton(c, P.carton);
  else if (e === 1) { mg_carton(c, 1); mg_platre(c, P.platre, 0); if (P.platre > 0 && P.platre < 1) { mg_pot(c, CX + 75, CY - R - 14); c.strokeStyle = "#f1ece0"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(CX + 62, CY - R + 2); c.lineTo(CX + 30, CY - R * 0.6 + P.platre * 20); c.stroke(); } else if (P.platre <= 0) mg_pot(c, CX + 80, CY - R - 16); }
  else if (e === 2) {
    const att = P.attente;
    mg_carton(c, 1); mg_platre(c, 1, Math.min(1, att * 1.4));
    if (att > 0.15 && att < 0.95) mg_chaleur(c, ST.t);
    c.strokeStyle = "rgba(74,154,96,.95)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.arc(CX, CY, R + 15, -1.5708, -1.5708 + 6.2832 * att); c.stroke();   // le petit minuteur
    c.strokeStyle = "rgba(90,70,40,.25)"; c.lineWidth = 1.5; c.beginPath(); c.arc(CX, CY, R + 15, 0, 6.2832); c.stroke();
  } else if (e === 3) {
    const l = P.leve;
    const dx = l * 85, dy = -l * 10, ombre = 3 + l * 9, r3 = R - 1 - l * 18, cx3 = CX + dx, cy3 = CY + dy;   // le moulage glisse vers la droite : l'empreinte vide reste visible dans la boue
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(cx3 + ombre, cy3 + ombre * 1.4, r3, 0, 6.2832); c.fill();
    const gd = c.createRadialGradient(cx3 - r3 * 0.3, cy3 - r3 * 0.3, 4, cx3, cy3, r3); gd.addColorStop(0, "#fbf9f2"); gd.addColorStop(1, "#e2dac6");
    c.fillStyle = gd; c.beginPath(); c.arc(cx3, cy3, r3, 0, 6.2832); c.fill();   // on voit le dos du moulage, lisse
    c.strokeStyle = "#c2b89e"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "rgba(160,150,125,.22)"; for (let i = 0; i < 16; i++) { const a = mg_hash(i, 31) * 6.28, d = Math.sqrt(mg_hash(i, 32)) * r3 * 0.85; c.beginPath(); c.arc(cx3 + Math.cos(a) * d, cy3 + Math.sin(a) * d, 1.3 + mg_hash(i, 33) * 1.6, 0, 6.2832); c.fill(); }
    if (l < 1) { c.fillStyle = "rgba(74,154,96,.9)"; const ax = cx3 - r3 - 30, y = cy3; c.beginPath(); c.moveTo(ax, y - 3); c.lineTo(ax + 14, y - 3); c.lineTo(ax + 14, y - 9); c.lineTo(ax + 27, y); c.lineTo(ax + 14, y + 9); c.lineTo(ax + 14, y + 3); c.lineTo(ax, y + 3); c.closePath(); c.fill(); }   // une flèche : on le fait glisser doucement
  } else {
    const boue = 1 - P.pinceau;
    mg_moulage(c, id, CX, CY, R, boue, 4, neige);
    if (ST.pinceauActif) { const k = ST.pinceauX; mg_pinceau(c, CX - R * 0.7 + k * R * 1.4, CY + 10 + Math.sin(k * 12) * 14); }
  }
}
const mg_cache = {};
function mg_img(id, w) {
  const k = id + "_" + w + (mg_hiver() ? "n" : "");
  if (mg_cache[k] != null) return mg_cache[k];
  const u = mg_sauf(() => {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = w; const c = cv.getContext("2d");
    c.fillStyle = "#e9dfc6"; c.fillRect(0, 0, w, w);
    c.save(); c.scale(w / 200, w / 200); mg_moulage(c, id, 100, 100, 88, 0, 3, mg_hiver()); c.restore();
    return cv.toDataURL("image/png");
  }) || "";
  mg_cache[k] = u; return u;
}

// ---------- la fenêtre ----------
const ME = { fenetre: false, ST: null };
let fond = null, cleTouche = null, etatAvant = "pre";
function mg_css() {
  if (document.getElementById("mg_css")) return;
  const s = document.createElement("style"); s.id = "mg_css";
  s.textContent =
    "#mg_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(30,24,16,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#mg_boite{background:#f6f1e3;color:#33281a;border-radius:16px;border:6px solid #a08860;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#mg_boite h2{margin:0 0 8px;text-align:center}.mg_p{margin:6px 0;line-height:1.45}.mg_s{font-size:.9em;opacity:.88}.mg_ok{color:#1f6a3a;font-weight:700}.mg_no{color:#8a4a1a;font-weight:700}" +
    ".mg_cv{display:block;margin:6px auto;width:min(100%,430px,46vh);height:auto;aspect-ratio:330/252;border-radius:12px;border:4px solid #a08860;background:#e9dfc6}" +
    ".mg_im{display:block;margin:8px auto;width:min(100%,260px);height:auto;border-radius:14px;border:4px solid #a08860}" +
    ".mg_points{display:flex;gap:6px;justify-content:center;margin:2px 0 6px}.mg_pt{width:14px;height:14px;border-radius:50%;background:#d9cfb6;border:2px solid #a08860}.mg_pt.on{background:#4a9a60}.mg_pt.ici{background:#f0b040}" +
    ".mg_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px;position:sticky;bottom:-16px;padding:8px 0 4px;background:#f6f1e3}" +
    ".mg_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e6dcc0;color:#33281a}" +
    ".mg_b.mg_v{background:#7a5a2a;color:#fff}.mg_b.mg_g{background:#66707a;color:#fff}.mg_b.mg_bon{background:#4a9a60;color:#fff}.mg_b[disabled]{opacity:.5;cursor:default}.mg_b:focus{outline:3px solid #2d6fb0}" +
    ".mg_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.mg_ch .mg_b{text-align:left}" +
    ".mg_q{margin-top:10px;padding:8px 10px;border:2px dashed #a08860;border-radius:12px;background:#fffaf0}" +
    ".mg_gr{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:8px 0}" +
    ".mg_et{flex:1 1 130px;max-width:170px;text-align:center;font-size:.92em;padding:6px 6px 0;border-bottom:12px solid #8a6a3a;border-radius:6px 6px 0 0;background:linear-gradient(#f3ead2,#eadfc0)}.mg_et img{width:100%;height:auto;border-radius:10px;display:block}" +
    "@media (max-width:560px){#mg_boite{padding:12px}.mg_et{flex:1 1 40%}}@media (max-height:520px){.mg_im{max-height:40vh;width:auto}}";
  document.head.appendChild(s);
}
function mg_touches() { try { return touches; } catch (e) { return {}; } }
function mg_stop() {
  const S = ME.ST; if (!S) return;
  if (S.timer) { clearInterval(S.timer); S.timer = null; }
  if (S.anim) { clearInterval(S.anim); S.anim = null; }
}
function mg_fermer() {
  mg_stop();
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  mg_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function mg_fenetre(titre, html, boutons, texteVoix, touchesF) {
  mg_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  mg_sauf(() => { for (const k in mg_touches()) mg_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "mg_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "mg_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "mg_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "mg_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "mg_b mg_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "moulage" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "mg_b mg_g"; fer.id = "mg_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => mg_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); mg_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function mg_versCarnet() {
  mg_fermer(); mg_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "moulage"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le moulage en 5 étapes ----------
function mg_redessiner() { const S = ME.ST, cv = document.getElementById("mg_cv"); if (S && cv) mg_sauf(() => mg_scene(cv.getContext("2d"), S.id, S)); }
function mg_anime(champ, dur, fin, avant) {   // fait passer P[champ] de 0 à 1 en « dur » secondes (tout de suite avec « réduire les animations »)
  const S = ME.ST; if (!S) return;
  if (S.anim) { clearInterval(S.anim); S.anim = null; }
  if (mg_reduit()) { S.p[champ] = 1; mg_redessiner(); if (fin) fin(); return; }
  const t0 = Date.now(), de = S.p[champ];
  S.anim = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / (dur * 1000)); S.p[champ] = de + (1 - de) * k; S.t = (Date.now() - t0) / 1000;
    if (avant) avant(k);
    mg_redessiner();
    if (k >= 1) { clearInterval(S.anim); S.anim = null; if (fin) fin(); }
  }, 33);
}
function mg_etat(msg, cl) { const m = document.getElementById("mg_msg"); if (m) { m.className = "mg_p " + (cl || ""); m.textContent = msg; } }
function mg_pret() {   // l'action de l'étape est faite : on peut continuer
  const S = ME.ST; if (!S) return;
  S.fait[S.etape] = 1;
  const n = document.getElementById("mg_next"), a = document.getElementById("mg_act");
  if (n) { n.disabled = false; try { n.focus({ preventScroll: true }); } catch (e) { /* rien */ } }
  if (a) a.disabled = true;
}
function mg_question(Q) {
  const zone = document.getElementById("mg_qz"); if (!zone || !Q) return;
  zone.innerHTML = "<div class='mg_q'><p class='mg_p'><b>Question : " + esc(Q.q) + "</b> <span class='mg_s'>(sans risque : une erreur ne coûte rien)</span></p><div class='mg_ch' id='mg_chx'></div><p class='mg_p' id='mg_qm' role='status' aria-live='polite'></p></div>";
  const ch = document.getElementById("mg_chx"), m = document.getElementById("mg_qm");
  Q.ch.forEach((x, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "mg_b"; b.id = "mg_q" + i; b.textContent = x.t;
    b.addEventListener("click", () => {
      if (x.ok) { m.className = "mg_p mg_ok"; m.textContent = Q.bon; ch.querySelectorAll("button").forEach(z => { z.disabled = true; }); mg_sauf(() => sonEffet("soin")); if (ME.ST) ME.ST.qok[ME.ST.etape] = 1; }
      else { b.disabled = true; m.className = "mg_p mg_no"; m.textContent = "Pas tout à fait, ce n'est pas grave ! Indice : " + Q.ind; mg_sauf(() => sonEffet("menu")); }
    });
    ch.appendChild(b);
  });
}
function mg_etape(id, n) {
  const A = PAR[id]; if (!A) return;
  const E = ETAPES[n]; mg_stop();
  const S = ME.ST;
  S.etape = n; S.pinceauActif = false; S.t = 0;
  if (n === 2 && !S.p.attente) S.p.attente = 0;
  let points = "<div class='mg_points' role='img' aria-label='Étape " + (n + 1) + " sur 5'>"; for (let i = 0; i < 5; i++) points += "<span class='mg_pt " + (i < n ? "on" : i === n ? "ici" : "") + "'></span>"; points += "</div>";
  const html = points + "<p class='mg_p mg_s' style='text-align:center'>Moulage de l'empreinte " + esc(A.art) + " · étape " + (n + 1) + " sur 5</p>" +
    "<canvas id='mg_cv' class='mg_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Étape " + (n + 1) + " : " + E.t) + "'></canvas>" +
    "<p class='mg_p'>" + esc(E.d) + "</p><p class='mg_p' id='mg_msg' role='status' aria-live='polite'></p><div id='mg_qz'></div>";
  const suiv = n < 4 ? "Étape suivante (2)" : "Terminer le moulage (2)";
  const boutons = [];
  if (E.act) boutons.push({ t: E.act + (n === 4 ? " (1 sur 3)" : "") + " (1)", id: "mg_act", cl: "mg_v", f: () => mg_agir() });
  if (n === 2 && mg_reduit()) boutons.push({ t: "Passer l'attente (1)", id: "mg_act", cl: "mg_v", f: () => mg_attenteFinie(true) });
  boutons.push({ t: suiv, id: "mg_next", cl: "mg_bon", off: true, f: () => mg_suite() });
  mg_fenetre("Mouler une empreinte", html, boutons, "Mouler une empreinte, étape " + (n + 1) + " sur 5 : " + E.t + ". " + E.d + (E.q ? " Question : " + E.q.q : ""), { "1": () => mg_agir(), "2": () => mg_suite() });
  if (E.q) mg_question(E.q);
  mg_redessiner();
  if (n === 2) mg_attente();
  if (S.fait[n]) { const x = document.getElementById("mg_next"), a = document.getElementById("mg_act"); if (x) x.disabled = false; if (a) a.disabled = true; }
}
function mg_suite() {
  const S = ME.ST; if (!S || !S.fait[S.etape]) return;
  if (S.etape < 4) mg_etape(S.id, S.etape + 1); else mg_fini(S.id);
}
function mg_agir() {
  const S = ME.ST; if (!S || S.fait[S.etape] || S.anim) return;
  const n = S.etape;
  if (n === 0) { mg_etat("Tu poses la bande de carton, bien droite, tout autour de l'empreinte."); mg_anime("carton", 1.3, () => { mg_etat("La bande est en place : l'empreinte est entourée.", "mg_ok"); mg_pret(); }); }
  else if (n === 1) { mg_etat("Le plâtre coule doucement sur le côté de l'empreinte..."); mg_anime("platre", 2.2, () => { mg_etat("C'est plein : le plâtre est bien rentré dans le creux de l'empreinte.", "mg_ok"); mg_pret(); }); }
  else if (n === 3) { mg_etat("Tu soulèves tout doucement, sans tirer fort..."); mg_anime("leve", 1.6, () => { mg_etat("Le moulage est dans tes mains. Il est lisse de ce côté : l'empreinte est de l'autre côté, couverte de terre.", "mg_ok"); mg_pret(); }); }
  else if (n === 4) {
    const passes = (S.passes || 0) + 1; S.passes = passes;
    const a = document.getElementById("mg_act"); if (a) a.textContent = "Passer le pinceau (" + Math.min(3, passes + 1) + " sur 3) (1)";
    const de = S.p.pinceau, vers = passes / 3;
    S.pinceauActif = true; S.pinceauX = 0;
    if (mg_reduit()) { S.p.pinceau = vers; S.pinceauActif = false; mg_redessiner(); fin(); return; }
    const t0 = Date.now();
    S.anim = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / 800); S.pinceauX = k; S.p.pinceau = de + (vers - de) * k; mg_redessiner();
      if (k >= 1) { clearInterval(S.anim); S.anim = null; S.pinceauActif = false; mg_redessiner(); fin(); }
    }, 33);
    function fin() {
      if (passes < 3) mg_etat("Encore un coup de pinceau : la terre part petit à petit.");
      else { mg_etat("Propre ! L'empreinte apparaît en relief.", "mg_ok"); mg_pret(); }
    }
  }
}
function mg_attente() {
  const S = ME.ST; if (!S) return;
  if (S.fait[2]) { S.p.attente = 1; mg_redessiner(); return; }
  if (mg_reduit()) { mg_etat("Le mouvement est réduit : tu peux passer l'attente. En vrai, il faudrait attendre environ une demi-heure."); return; }
  const t0 = Date.now() - S.p.attente * ATTENTE * 1000;
  mg_etat("Le plâtre durcit... encore " + Math.ceil(ATTENTE * (1 - S.p.attente)) + " secondes.");
  S.timer = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / (ATTENTE * 1000)); S.p.attente = k; S.t = (Date.now() - t0) / 1000;
    mg_redessiner();
    if (k < 1) mg_etat("Le plâtre durcit... encore " + Math.ceil(ATTENTE * (1 - k)) + " secondes.");
    else mg_attenteFinie();
  }, 100);
}
function mg_attenteFinie(saut) {
  const S = ME.ST; if (!S || S.etape !== 2) return;
  mg_stop(); S.p.attente = 1; mg_redessiner();
  mg_etat(saut ? "Attente passée : le plâtre est dur (en vrai, il faut environ une demi-heure)." : "Le plâtre est dur et un peu tiède. C'est prêt !", "mg_ok"); mg_pret();
}
function mg_demarrer(id) {
  ME.ST = { id, etape: 0, p: { carton: 0, platre: 0, attente: 0, leve: 0, pinceau: 0 }, fait: {}, qok: {}, t: 0, passes: 0, timer: null, anim: null };
  mg_etape(id, 0);
}
function mg_fini(id) {
  mg_stop();
  const d = mg_donnees(), A = PAR[id]; if (!d || !A) return;
  const nouveau = !d.faits[id]; d.faits[id] = 1;
  let plus = "Bravo ! Ton moulage de l'empreinte " + A.art + " est fini.";
  if (nouveau) {
    mg_donner(PIECES_MOULAGE); plus += " Il rejoint l'étagère « Mes moulages ». +" + PIECES_MOULAGE + " pièces.";
    mg_sauf(() => ajouterAuJournal("J'ai moulé en plâtre une empreinte " + A.art + " : le moulage est en relief, et j'ai laissé le lieu propre."));
    if (!d.defi && mg_nb(d) >= IDS.length) { d.defi = 1; mg_donner(PIECES_DEFI); plus += " Défi réussi : les 5 moulages ! +" + PIECES_DEFI + " pièces."; mg_sauf(() => ajouterAuJournal("J'ai moulé les 5 empreintes de l'étang.")); }
    plus += mg_trophee();
    mg_sauf(() => sauver());
  }
  mg_sauf(() => sonEffet("soin"));
  mg_fiche(id, plus);
}
function mg_fiche(id, plus) {
  const d = mg_donnees(), A = PAR[id]; if (!d || !A) return;
  mg_fenetre("Mon moulage : " + A.nom.toLowerCase(),
    "<img class='mg_im' src='" + mg_img(id, 260) + "' alt='Un moulage en plâtre : l&#39;empreinte " + esc(A.art) + " en relief, avec un ombrage'>" +
    "<p class='mg_p mg_ok' role='status'>" + (plus ? esc(plus) : "") + "</p><p class='mg_p'>" + esc(EXPLIQUE) + "</p><p class='mg_p'>" + esc(NATURE) + "</p><p class='mg_p mg_s'>" + esc(SECURITE) + "</p><p class='mg_p mg_s'>" + esc(mg_defiTxt(d)) + "</p>",
    [{ t: "Mes moulages (1)", cl: "mg_v", f: () => mg_versCarnet() }],
    "Mon moulage. " + (plus || "") + " " + EXPLIQUE + " " + NATURE + " " + SECURITE, { "1": () => mg_versCarnet() });
}
function moulageOuvrir(id, force) {
  const p = mg_partie(); if (!p) return;
  const d = mg_donnees(); if (!d) return;
  const A = PAR[id] || ANIMAUX[0];
  const ed = mg_sauf(() => p.empreintes && p.empreintes.devine) || {};
  if (!force && !ed[A.id]) { mg_sauf(() => messageTemporaire("Reconnais d'abord l'empreinte près de l'étang, avec la touche E.", 4500)); return; }
  mg_demarrer(A.id);
}

// ---------- l'onglet « Moulages » du carnet ----------
function moulageHtml() {
  const d = mg_donnees();
  let h = "<div id='mg_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🏺 Mes moulages</h3><button type='button' class='k_btn' onclick='moulageEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'étagère apparaît quand une partie est lancée.</p></div>";
  h += "<p>Quand tu reconnais une empreinte près de l'étang (touche E), tu peux en faire un moulage en plâtre, avec un adulte dans l'histoire. Le moulage est l'empreinte « à l'envers » : en relief.</p><p><b>" + esc(mg_defiTxt(d)) + "</b>" + (moulageComplet(mg_partie()) ? " · 🏆 Trophée « Moulages d'empreintes »" : "") + "</p><div class='mg_gr' style='display:flex;flex-wrap:wrap;gap:12px;justify-content:center'>";
  ANIMAUX.forEach(A => {
    const v = !!d.faits[A.id];
    h += "<div style='flex:1 1 130px;max-width:170px;text-align:center;font-size:.92em;padding:6px 6px 0;border-bottom:12px solid #8a6a3a;border-radius:6px 6px 0 0;background:linear-gradient(#f3ead2,#eadfc0);color:#33281a'>" +
      (v ? "<img src='" + mg_img(A.id, 150) + "' alt='Moulage en plâtre : l&#39;empreinte " + esc(A.art) + " en relief' style='width:100%;height:auto;border-radius:10px;display:block'><b>" + esc(A.nom) + "</b>" : "<div style='font-size:2.4em;padding:18px 0' aria-hidden='true'>🕳️</div><b>Place libre</b><br>Reconnais l'empreinte, puis moule-la.") + "</div>";
  });
  return h + "</div><p style='font-size:.9em'>" + esc(EXPLIQUE) + "</p><p style='font-size:.9em'>" + esc(NATURE) + "</p><p style='font-size:.9em'>" + esc(SECURITE) + "</p></div>";
}
function moulageEcouter() { mg_sauf(() => { const el = document.getElementById("mg_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "moulage" }); }); }

function moulageEssais() {
  return { donnees: mg_donnees(), fenetre: ME.fenetre, etat: () => ME.ST ? { etape: ME.ST.etape, fait: ME.ST.fait, p: ME.ST.p } : null, ouvrir: id => moulageOuvrir(id, true), fiche: mg_fiche, ETAPES: ETAPES, img: mg_img, scene: mg_scene, ATTENTE: ATTENTE };
}

mg_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("moulage", "Moulages", moulageHtml, "animaux"); });
window.moulageOuvrir = moulageOuvrir; window.moulageComplet = moulageComplet; window.moulageHtml = moulageHtml; window.moulageEcouter = moulageEcouter; window.moulageEssais = moulageEssais;
})();
