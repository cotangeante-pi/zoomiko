// flotte.js : FLOTTE OU COULE ? (A-FAIRE, Codeur 185).
// Au bord du ruisseau du pont (pont.js), sur la berge : l'enfant voit 8 objets vrais, prédit « il flotte » ou « il coule », puis voit l'essai dans une bassine d'eau (canvas 2D : l'objet tombe, puis
// reste en surface ou s'enfonce lentement ; petites vagues ; tout de suite avec « réduire les animations »). Une explication vraie et simple suit chaque objet. Prédire juste rapporte 1 pièce de plus ;
// se tromper n'enlève rien. Quand les 8 sont essayés : défi doux réussi, trophée, fiche finale (la matière ET la forme comptent ; les bateaux en métal flottent grâce à leur forme creuse).
// Aucun objet 3D nouveau : seulement une invite (touche E) à un endroit de la berge. On ne jette jamais rien dans la nature : à la maison, bassine, adulte, on reprend tout après.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, parents.js)
//   flotteProche(p) -> null ou { texte, faire } ; flotteOuvrir() ; flotteComplet(partie) : trophée ; flotteHtml() / flotteEcouter() : onglet du carnet ; flotteEssais()
// DONNÉES : partie.flotte = { v, obj: { id : 1 (vu, prédiction fausse) ou 2 (vu, prédiction juste) }, defi (0/1), fiche (0/1), essais }. Anciennes parties : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_OBJET = 2, PIECES_JUSTE = 1, PIECES_DEFI = 10, RAYON_E = 2.4;
const L = 600, H = 360, EAU_Y = 170, FOND_Y = 322, DUREE = 3600;   // taille du dessin, niveau de l'eau, fond de la bassine, durée de l'essai (ms)
const SECU = "Dans la vraie vie, on fait ces essais à la maison, dans une bassine, avec un adulte. On ne jette rien dans la rivière, dans l'étang ni dans la nature : un caillou, une clé ou un bout de pâte n'ont rien à y faire. Et après l'essai, on reprend tous les objets, on les sèche et on les range.";
const OBJETS = [
  { id: "bouchon", court: "Bouchon de liège", nom: "Un bouchon de liège", flotte: true, imm: 0.3,
    s: "Le bouchon flotte. Le liège est fait de minuscules bulles d'air emprisonnées dans le bois de l'écorce du chêne-liège : il est très léger pour sa taille, bien plus léger que l'eau. C'est pour cela qu'on s'en sert pour les flotteurs de pêche." },
  { id: "caillou", court: "Caillou", nom: "Un caillou", flotte: false,
    s: "Le caillou coule. La pierre est beaucoup plus lourde que la même quantité d'eau, et elle n'a pas d'air dedans : l'eau ne peut pas la porter, alors elle tombe au fond." },
  { id: "pomme", court: "Pomme", nom: "Une pomme", flotte: true, imm: 0.7,
    s: "La pomme flotte. Elle contient de l'air entre ses cellules (environ un quart de son volume), ce qui la rend un peu plus légère que l'eau. Elle flotte avec environ un quart de sa hauteur au-dessus de l'eau : le reste est sous la surface." },
  { id: "cle", court: "Clé en métal", nom: "Une clé en métal", flotte: false,
    s: "La clé coule. Le métal est plein et bien plus lourd que l'eau : une clé est beaucoup plus lourde qu'un morceau d'eau de la même taille. L'eau ne la pousse pas assez vers le haut pour la tenir à la surface." },
  { id: "feuille", court: "Feuille", nom: "Une feuille d'arbre", flotte: true, imm: 0.4,
    s: "La feuille flotte. Elle est fine et légère, et sa surface large étale son poids sur l'eau, comme un petit radeau. Sa face du dessus est un peu cireuse, ce qui l'aide à rester au sec. Une feuille qui a trempé très longtemps finit parfois par couler." },
  { id: "bois", court: "Bout de bois", nom: "Un bout de bois sec", flotte: true, imm: 0.55,
    s: "Le bois flotte, le plus souvent. Il est plus léger que l'eau parce qu'il contient de petits trous remplis d'air. Mais attention : tous les bois ne flottent pas. Quelques bois très denses, comme l'ébène, coulent, et un bois gorgé d'eau pendant très longtemps peut finir par couler." },
  { id: "boule", court: "Pâte en boule", nom: "De la pâte à modeler en boule", flotte: false,
    s: "La boule de pâte coule. La pâte à modeler est un peu plus lourde que l'eau, et la boule est serrée : elle n'écarte pas assez d'eau pour être portée. Garde bien cette idée : la même pâte va nous surprendre juste après." },
  { id: "barque", court: "Pâte en barque", nom: "La même pâte, en forme de barque", flotte: true, imm: 0.45,
    s: "La barque de pâte flotte ! C'est la MÊME pâte que la boule, mais façonnée en bateau creux avec des bords. Elle écarte beaucoup plus d'eau : l'eau pousse vers le haut avec une force égale au poids de l'eau écartée, et ça suffit à porter la barque. Il y a de l'air dans le creux, qui fait aussi partie du bateau." }
];
const PAR_ID = {}; OBJETS.forEach(o => { PAR_ID[o.id] = o; });
const IDS = OBJETS.map(o => o.id);
const FICHE_FINALE = "La matière ET la forme comptent. Ce qui décide si un objet flotte, c'est son poids par rapport à l'eau qu'il écarte : l'eau le pousse vers le haut avec une force égale au poids de l'eau écartée. Une boule de pâte serrée écarte peu d'eau et coule ; la même pâte en forme de barque creuse écarte beaucoup d'eau et flotte. C'est aussi pour cela que les grands bateaux en métal flottent : leur coque est creuse, pleine d'air, et elle écarte énormément d'eau. Mais si l'eau entre dans la coque, le bateau s'alourdit et peut couler.";

// ---------- petits outils ----------
function fl_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function fl_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function fl_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function fl_donner(n) { const p = fl_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; fl_sauf(() => majEquipe()); fl_sauf(() => sonEffet("piece")); } }
function fl_trophee() {
  let tro = ""; const p = fl_partie();
  fl_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function fl_donnees() {
  const p = fl_partie(); if (!p) return null;
  let d = p.flotte;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.flotte = {};
  d.v = 1;
  if (!d.obj || typeof d.obj !== "object" || Array.isArray(d.obj)) d.obj = {};
  for (const k of Object.keys(d.obj)) if (!PAR_ID[k] || (d.obj[k] !== 1 && d.obj[k] !== 2)) delete d.obj[k];
  d.defi = d.defi ? 1 : 0; d.fiche = d.fiche ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  return d;
}
function fl_nb(d) { return d ? IDS.filter(k => d.obj[k]).length : 0; }
function fl_juste(d) { return d ? IDS.filter(k => d.obj[k] === 2).length : 0; }
function flotteComplet(p) { try { const d = p && p.flotte; return !!d && !!d.defi && IDS.every(k => d.obj && (d.obj[k] === 1 || d.obj[k] === 2)); } catch (e) { return false; } }
function fl_defiTxt(d) { return d.defi ? "Défi réussi : tu as essayé les 8 objets !" : "Défi doux : essayer les 8 objets (" + fl_nb(d) + " sur 8)."; }

// ---------- les dessins (canvas 2D) ----------
// Chaque objet est dessiné autour de (0, 0). « hh » : demi-hauteur, pour que la ligne d'eau tombe au bon endroit.
const DIM = { bouchon: 24, caillou: 21, pomme: 34, cle: 16, feuille: 12, bois: 17, boule: 30, barque: 22 };
function fl_objet(c, id) {
  c.lineJoin = "round"; c.lineCap = "round";
  if (id === "bouchon") {
    c.fillStyle = "#c79a5c"; c.strokeStyle = "#7a5530"; c.lineWidth = 3; c.beginPath(); c.rect(-22, -24, 44, 48); c.fill(); c.stroke();
    c.fillStyle = "rgba(110,75,35,.55)"; [[-12, -14], [8, -10], [-4, 4], [12, 12], [-14, 14], [4, -18]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], 3, 2, 0.4, 0, 6.3); c.fill(); });
  } else if (id === "caillou") {
    c.fillStyle = "#8f9094"; c.strokeStyle = "#4f5054"; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 8); c.quadraticCurveTo(-34, -16, -10, -21); c.quadraticCurveTo(18, -24, 30, -4); c.quadraticCurveTo(34, 16, 10, 20); c.quadraticCurveTo(-20, 22, -30, 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-8, -9, 10, 5, -0.4, 0, 6.3); c.fill();
    c.strokeStyle = "rgba(60,60,64,.6)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, 4); c.lineTo(14, 10); c.moveTo(-16, 8); c.lineTo(-8, 13); c.stroke();
  } else if (id === "pomme") {
    c.fillStyle = "#c8372d"; c.strokeStyle = "#7a1a14"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(22, -40, 40, -14, 33, 8); c.bezierCurveTo(28, 30, 10, 36, 0, 30); c.bezierCurveTo(-10, 36, -28, 30, -33, 8); c.bezierCurveTo(-40, -14, -22, -40, 0, -26); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(-14, -8, 6, 11, 0.4, 0, 6.3); c.fill();
    c.strokeStyle = "#5a3a1c"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(2, -36, 7, -42); c.stroke();
    c.fillStyle = "#4f9a3a"; c.strokeStyle = "#2c5a20"; c.lineWidth = 2; c.beginPath(); c.moveTo(5, -36); c.quadraticCurveTo(20, -48, 30, -36); c.quadraticCurveTo(18, -30, 5, -36); c.fill(); c.stroke();
  } else if (id === "cle") {
    c.fillStyle = "#b9bcc2"; c.strokeStyle = "#5a5d63"; c.lineWidth = 3;
    c.beginPath(); c.arc(-34, 0, 14, 0, 6.3); c.fill(); c.stroke();
    c.fillStyle = "#e4efe4"; c.beginPath(); c.arc(-34, 0, 6, 0, 6.3); c.fill(); c.stroke();
    c.fillStyle = "#b9bcc2"; c.beginPath(); c.rect(-22, -4, 56, 8); c.fill(); c.stroke();
    c.beginPath(); c.rect(18, 4, 7, 12); c.rect(30, 4, 5, 9); c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-20, -1.5); c.lineTo(14, -1.5); c.stroke();
  } else if (id === "feuille") {
    c.fillStyle = "#58a43c"; c.strokeStyle = "#2e6a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(-48, 0); c.quadraticCurveTo(-10, -22, 46, -2); c.quadraticCurveTo(-4, 14, -48, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#2e6a22"; c.lineWidth = 2; c.beginPath(); c.moveTo(-48, 0); c.quadraticCurveTo(0, -4, 44, -2); c.stroke();
    c.beginPath(); c.moveTo(-60, 2); c.lineTo(-48, 0); c.stroke();
    c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const x = -28 + i * 18; c.beginPath(); c.moveTo(x, -3); c.lineTo(x + 8, -11 + i); c.moveTo(x, -3); c.lineTo(x + 8, 5); c.stroke(); }
  } else if (id === "bois") {
    c.fillStyle = "#a8763a"; c.strokeStyle = "#5a3a18"; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, -14); c.lineTo(40, -17); c.lineTo(46, 15); c.lineTo(-42, 17); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(90,58,24,.6)"; c.lineWidth = 1.6; [[-34, -6, 30, -6], [-30, 4, 38, 5], [-36, 10, 20, 11]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    c.fillStyle = "#d9b27a"; c.strokeStyle = "#5a3a18"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(-46, 0, 7, 16, 0, 0, 6.3); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-46, 0, 3, 8, 0, 0, 6.3); c.stroke();
  } else if (id === "boule") {
    c.fillStyle = "#e08a2b"; c.strokeStyle = "#8a4c10"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 30, 0, 6.3); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(-10, -11, 9, 6, -0.6, 0, 6.3); c.fill();
  } else {   // barque de pâte : une coque creuse vue de côté
    c.fillStyle = "#e08a2b"; c.strokeStyle = "#8a4c10"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-58, -14); c.quadraticCurveTo(-52, 18, -14, 22); c.lineTo(14, 22); c.quadraticCurveTo(52, 18, 58, -14); c.lineTo(46, -8); c.lineTo(-46, -8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#b86a1a"; c.beginPath(); c.moveTo(-46, -8); c.lineTo(46, -8); c.lineTo(42, -14); c.lineTo(-42, -14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-24, 8, 14, 4, -0.1, 0, 6.3); c.fill();
  }
}
// la hauteur et l'inclinaison de l'objet à l'instant t (ms) : { y, rot, immerge (0 à 1), bulles }
function fl_pose(o, t) {
  const hh = DIM[o.id], T_CHUTE = 650, tt = Math.max(0, Math.min(DUREE, t));
  const y0 = 66, yS = EAU_Y - hh;   // en l'air, puis posé sur l'eau
  if (tt < T_CHUTE) { const u = tt / T_CHUTE; return { y: y0 + (yS - y0) * u * u, rot: 0.08 * (1 - u), spl: 0 }; }
  const s = (tt - T_CHUTE) / 1000;
  if (o.flotte) {
    const yf = EAU_Y - hh + 2 * hh * o.imm;   // au repos, la partie sous l'eau est la fraction « imm »
    const e = Math.exp(-s * 2.3), osc = Math.cos(s * 7.5) * e;
    return { y: yf + (yS + 18 - yf) * osc * 0.9 + (o.id === "feuille" ? Math.sin(s * 1.8) * 1.2 : 0), rot: o.id === "feuille" || o.id === "barque" ? Math.sin(s * 4.5) * 0.05 * e : Math.sin(s * 3) * 0.1 * e, spl: s < 1.2 ? 1 - s / 1.2 : 0 };
  }
  const prof = FOND_Y - hh - 4, u = Math.min(1, s / 2.4), glisse = u * u * (3 - 2 * u);   // l'objet s'enfonce lentement, puis se pose au fond
  const lent = o.id === "cle" ? 0.45 + 0.55 * glisse : 1;
  return { y: yS + (prof - yS) * glisse * (o.id === "cle" ? 1 : 1), rot: o.id === "cle" ? 0.5 * glisse * lent : o.id === "caillou" ? 0.35 * glisse : 0, spl: s < 1.2 ? 1 - s / 1.2 : 0, bulles: s < 2.6 ? 1 : 0, s };
}
function fl_scene(c, id, t, grisee) {
  const o = PAR_ID[id]; if (!o) return;
  c.save();
  const ciel = c.createLinearGradient(0, 0, 0, EAU_Y); ciel.addColorStop(0, "#d9ecf5"); ciel.addColorStop(1, "#f1f5ee"); c.fillStyle = ciel; c.fillRect(0, 0, L, H);
  c.fillStyle = "#eee7d6"; c.fillRect(0, EAU_Y - 8, L, H);   // la table
  // l'arrière de la bassine
  const x0 = 70, x1 = 530;
  c.fillStyle = "#2f6f9a"; c.strokeStyle = "#1b4a6a"; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, EAU_Y - 64); c.lineTo(x1, EAU_Y - 64); c.lineTo(x1 - 14, FOND_Y + 14); c.quadraticCurveTo(x1 - 16, FOND_Y + 22, x1 - 30, FOND_Y + 22); c.lineTo(x0 + 30, FOND_Y + 22); c.quadraticCurveTo(x0 + 16, FOND_Y + 22, x0 + 14, FOND_Y + 14); c.closePath(); c.fill(); c.stroke();
  const p = fl_pose(o, t);
  // l'objet
  c.save(); c.translate(L / 2, p.y); c.rotate(p.rot || 0); fl_objet(c, id); c.restore();
  // l'eau par-dessus (transparente) : la partie sous l'eau paraît plus bleue
  const ond = (x, tt) => EAU_Y + Math.sin(x * 0.045 + tt * 0.004) * 2.6 + Math.sin(x * 0.11 - tt * 0.0027) * 1.4;
  const amp = p.spl ? 1 + p.spl * 3.2 : 1;
  c.beginPath(); c.moveTo(x0 + 8, ond(x0 + 8, t));
  for (let x = x0 + 8; x <= x1 - 8; x += 6) { const d = Math.abs(x - L / 2); c.lineTo(x, EAU_Y + (ond(x, t) - EAU_Y) * amp + (p.spl ? Math.sin(d * 0.12 - t * 0.012) * 5 * p.spl * Math.exp(-d / 110) : 0)); }
  c.lineTo(x1 - 16, FOND_Y + 10); c.lineTo(x0 + 16, FOND_Y + 10); c.closePath();
  const eau = c.createLinearGradient(0, EAU_Y, 0, FOND_Y); eau.addColorStop(0, "rgba(90,175,225,.62)"); eau.addColorStop(1, "rgba(40,110,170,.72)"); c.fillStyle = eau; c.fill();
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2.4; c.beginPath();
  for (let x = x0 + 8; x <= x1 - 8; x += 6) { const d = Math.abs(x - L / 2), yy = EAU_Y + (ond(x, t) - EAU_Y) * amp + (p.spl ? Math.sin(d * 0.12 - t * 0.012) * 5 * p.spl * Math.exp(-d / 110) : 0); if (x === x0 + 8) c.moveTo(x, yy); else c.lineTo(x, yy); }
  c.stroke();
  // des bulles quand un objet coule
  if (p.bulles) { c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const u = ((t * 0.0005 + i * 0.37) % 1), bx = L / 2 - 20 + ((i * 17) % 40) + Math.sin(u * 9 + i) * 3, by = p.y - 10 - u * 90; if (by > EAU_Y + 6) { c.beginPath(); c.arc(bx, by, 2 + (i % 3), 0, 6.3); c.stroke(); } } }
  // le devant de la bassine (bord et reflet)
  c.fillStyle = "#2f6f9a"; c.strokeStyle = "#1b4a6a"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x0 - 6, EAU_Y - 76); c.lineTo(x1 + 6, EAU_Y - 76); c.lineTo(x1 + 6, EAU_Y - 64); c.lineTo(x0 - 6, EAU_Y - 64); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 16, EAU_Y + 40); c.lineTo(x0 + 22, FOND_Y - 6); c.stroke();
  c.fillStyle = "rgba(60,50,30,.18)"; c.beginPath(); c.ellipse(L / 2, FOND_Y + 28, 230, 7, 0, 0, 6.3); c.fill();
  c.restore();
}
function fl_img(id, larg) {
  return fl_sauf(() => { const cv = document.createElement("canvas"); cv.width = larg; cv.height = Math.round(larg * H / L); const c = cv.getContext("2d"); c.scale(larg / L, larg / L); fl_scene(c, id, DUREE, false); return cv.toDataURL("image/png"); }) || "";
}
function fl_vignette(id, larg, cls, sens) {
  const o = PAR_ID[id]; if (!o) return "";
  return "<img " + (cls ? "class='" + cls + "' " : "") + "width='" + larg + "' height='" + Math.round(larg * H / L) + "' alt='" + esc("Dessin : " + o.nom.toLowerCase() + " " + (o.flotte ? "qui flotte à la surface de l'eau d'une bassine" : "qui est tombé au fond de l'eau d'une bassine")) + "' src='" + fl_img(id, larg) + "'>";
}

// ---------- fenêtre ----------
const ME = { fenetre: false, spot: null, a: 0, obj: null, jeton: 0, rafId: 0, dernier: "" };
let fond = null, cleTouche = null, etatAvant = "pre";
function fl_css() {
  if (document.getElementById("fl_css")) return;
  const s = document.createElement("style"); s.id = "fl_css";
  s.textContent =
    "#fl_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(22,30,38,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#fl_boite{background:#f3f5f4;color:#232a2a;border-radius:16px;border:6px solid #3f7fa8;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#fl_boite h2{margin:0 0 8px;text-align:center}.fl_p{margin:6px 0;line-height:1.45}.fl_s{font-size:.9em;opacity:.88}.fl_ok{color:#1f6a3a;font-weight:700}.fl_no{color:#8a4a1a;font-weight:700}" +
    ".fl_im{display:block;border-radius:12px;border:3px solid #3f7fa8;margin:8px auto;width:min(100%,560px);height:auto}" +
    ".fl_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".fl_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#d6e4ec;color:#232a2a}" +
    ".fl_b.fl_v{background:#2f6a92;color:#fff}.fl_b.fl_g{background:#66707a;color:#fff}.fl_b.fl_f{background:#2f7a52;color:#fff}.fl_b[disabled]{opacity:.5;cursor:default}.fl_b:focus{outline:3px solid #d58a1a}" +
    ".fl_liste{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.fl_liste .fl_b{text-align:left}" +
    "@media (max-width:560px){#fl_boite{padding:12px}.fl_liste{grid-template-columns:1fr}}@media (max-height:520px){.fl_im{max-height:42vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function fl_touches() { try { return touches; } catch (e) { return {}; } }
function fl_stopAnim() { ME.jeton++; if (ME.rafId) { fl_sauf(() => cancelAnimationFrame(ME.rafId)); ME.rafId = 0; } }
function fl_fermer() {
  if (!fond) return;
  fl_stopAnim();
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  fl_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function fl_fenetre(titre, html, boutons, texteVoix, touchesF) {
  fl_css(); fl_stopAnim();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  fl_sauf(() => { for (const k in fl_touches()) fl_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "fl_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "fl_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "fl_nav"; nav.id = "fl_nav"; b.appendChild(nav);
  const grille = document.createElement("div"); grille.className = "fl_liste"; grille.id = "fl_grille";
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "fl_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    (x.g ? grille : nav).appendChild(bt);
  });
  if (grille.children.length) b.insertBefore(grille, nav);
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "fl_b fl_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "flotte" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "fl_b fl_g"; fer.id = "fl_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => fl_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fl_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function fl_versCarnet() {
  fl_fermer(); fl_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "flotte"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- la liste des 8 objets ----------
function fl_liste(message) {
  const d = fl_donnees(); if (!d) return;
  const boutons = [], touchesF = {};
  OBJETS.forEach((o, i) => {
    const v = d.obj[o.id];
    boutons.push({ t: (i + 1) + " : " + o.court + (v ? (v === 2 ? "  ✔ juste" : "  ✔ essayé") : ""), id: "fl_o_" + o.id, g: 1, cl: v ? "fl_f" : "fl_v", f: () => fl_objet_ecran(o.id) });
    touchesF[String(i + 1)] = () => fl_objet_ecran(o.id);
  });
  const fin = fl_nb(d) >= IDS.length;
  let h = "<p class='fl_p'>Au bord du ruisseau, on prépare une bassine d'eau. Pour chaque objet, tu dis d'abord ce que tu crois : il <b>flotte</b> ou il <b>coule</b> ? Puis on regarde l'essai. Si tu devines juste, tu gagnes une pièce de plus ; si tu te trompes, tu ne perds rien et tu apprends pourquoi.</p>" +
    (message ? "<p class='fl_p fl_ok' role='status'>" + esc(message) + "</p>" : "") +
    "<p class='fl_p'><b>" + esc(fl_defiTxt(d)) + "</b> Bien deviné : " + fl_juste(d) + ".</p>" +
    "<p class='fl_p fl_s'>" + esc(SECU) + "</p>";
  const nav = boutons.slice();
  if (fin) { nav.push({ t: "9 : La fiche : matière et forme", cl: "fl_f", id: "fl_fiche", f: () => fl_fiche("") }); touchesF["9"] = () => fl_fiche(""); }
  nav.push({ t: "Voir le carnet (0)", f: () => fl_versCarnet() }); touchesF["0"] = () => fl_versCarnet();
  fl_fenetre("Flotte ou coule ?", h, nav, "Flotte ou coule ? Pour chaque objet, dis d'abord si tu crois qu'il flotte ou qu'il coule, puis regarde l'essai dans la bassine. Se tromper ne coûte rien. " + SECU, touchesF);
}

// ---------- un objet : prédire, puis regarder ----------
function fl_objet_ecran(id) {
  const o = PAR_ID[id]; if (!o) return;
  const d = fl_donnees(); if (!d) return;
  ME.dernier = id;
  const touchesF = { "1": () => choisir(true), "2": () => choisir(false), "3": () => fl_liste("") };
  const boutons = [{ t: "1 : Il flotte", id: "fl_flotte", cl: "fl_v", f: () => choisir(true) }, { t: "2 : Il coule", id: "fl_coule", cl: "fl_v", f: () => choisir(false) }, { t: "3 : Retour à la liste", id: "fl_liste", f: () => fl_liste("") }];
  const h = "<canvas id='fl_cv' class='fl_im' width='" + L + "' height='" + H + "' role='img' aria-label='" + esc("Une bassine d'eau. Au-dessus, " + o.nom.toLowerCase() + ".") + "'></canvas>" +
    "<p class='fl_p' id='fl_msg' role='status' aria-live='polite'><b>" + esc(o.nom) + ".</b> À ton avis, que va-t-il se passer quand on le pose sur l'eau ? Choisis : il flotte, ou il coule ? (Se tromper ne coûte rien.)</p>";
  fl_fenetre(o.nom, h, boutons, o.nom + ". Que va-t-il se passer quand on le pose sur l'eau ? Il flotte, ou il coule ?", touchesF);
  fl_dessiner(id, 0);
  let fait = false;
  function choisir(pense) {
    if (fait) return; fait = true;
    const dd = fl_donnees(); if (!dd) return;
    dd.essais = Math.min(99999, dd.essais + 1);
    const juste = pense === o.flotte, nouveau = !dd.obj[id];
    let plus = juste ? "Bien deviné !" : "Pas tout à fait, et ce n'est pas grave : regarde.";
    if (nouveau) {
      dd.obj[id] = juste ? 2 : 1;
      const n = PIECES_OBJET + (juste ? PIECES_JUSTE : 0); fl_donner(n); plus += " +" + n + " pièce" + (n > 1 ? "s" : "") + ".";
      fl_sauf(() => ajouterAuJournal("J'ai essayé « " + o.nom.toLowerCase() + " » dans la bassine : il " + (o.flotte ? "flotte" : "coule") + "."));
      if (!dd.defi && fl_nb(dd) >= IDS.length) { dd.defi = 1; fl_donner(PIECES_DEFI); plus += " Défi réussi : les 8 objets essayés ! +" + PIECES_DEFI + " pièces."; fl_sauf(() => ajouterAuJournal("J'ai essayé les 8 objets de Flotte ou coule : la matière et la forme comptent.")); }
      plus += fl_trophee();
    }
    fl_sauf(() => sauver());
    const b1 = document.getElementById("fl_flotte"), b2 = document.getElementById("fl_coule"); if (b1) b1.disabled = true; if (b2) b2.disabled = true;
    const m = document.getElementById("fl_msg");
    if (m) { m.className = "fl_p"; m.innerHTML = "<span class='" + (juste ? "fl_ok" : "fl_no") + "'>Tu pensais : il " + (pense ? "flotte" : "coule") + ". Regarde…</span>"; }
    fl_sauf(() => sonEffet("menu"));
    const suite = () => fl_resultat(id, juste, plus, touchesF);
    fl_jouer(id, suite);
  }
}
function fl_resultat(id, juste, plus, touchesF) {
  const o = PAR_ID[id], d = fl_donnees(); if (!o || !d) return;
  const i = IDS.indexOf(id), suivant = IDS[(i + 1) % IDS.length], fin = fl_nb(d) >= IDS.length;
  const m = document.getElementById("fl_msg");
  const txt = o.s;
  if (m) { m.className = "fl_p"; m.innerHTML = "<span class='" + (juste ? "fl_ok" : "fl_no") + "'>" + esc(plus) + "</span><br>" + esc(txt) + "<br><span class='fl_s'>" + esc("On reprend l'objet après l'essai, on le sèche et on le range. " + fl_defiTxt(d)) + "</span>"; }
  const nav = document.getElementById("fl_nav"); if (!nav) return;
  const mk = (t, idb, cl, f) => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "fl_b " + cl; bt.id = idb; bt.textContent = t; bt.addEventListener("click", f); return bt; };
  const nvB = [mk("1 : Objet suivant", "fl_suiv", "fl_v", () => fl_objet_ecran(suivant)), mk("2 : Revoir l'essai", "fl_revoir", "", () => fl_revoir(id)), mk("3 : La liste", "fl_liste", "", () => fl_liste(""))];
  let k = 4; if (fin) { nvB.push(mk("4 : La fiche finale", "fl_fiche", "fl_f", () => fl_fiche(""))); k = 5; }
  nvB.push(mk(k + " : Le carnet", "fl_carnet", "", () => fl_versCarnet()));
  nav.querySelectorAll("button").forEach(b => { if (/^fl_(flotte|coule|liste)$/.test(b.id)) b.remove(); });
  nvB.slice().reverse().forEach(b => nav.insertBefore(b, nav.firstChild));
  for (const k of Object.keys(touchesF)) delete touchesF[k];
  touchesF["1"] = () => fl_objet_ecran(suivant); touchesF["2"] = () => fl_revoir(id); touchesF["3"] = () => fl_liste("");
  if (fin) { touchesF["4"] = () => fl_fiche(""); touchesF["5"] = () => fl_versCarnet(); } else touchesF["4"] = () => fl_versCarnet();
  fl_sauf(() => VOIX.lire((juste ? "Bien deviné. " : "Pas tout à fait. ") + txt, { origine: "flotte" }));
  const s = document.getElementById("fl_suiv"); if (s) s.focus();
  fl_sauf(() => sonEffet("soin"));
  if (d.defi && fin && !d.fiche) { d.fiche = 1; fl_sauf(() => sauver()); }
}
function fl_revoir(id) { fl_objet_ecran(id); }

// ---------- le dessin vivant ----------
function fl_dessiner(id, t) {
  const cv = document.getElementById("fl_cv"); if (!cv) return;
  const c = cv.getContext("2d"); fl_sauf(() => fl_scene(c, id, t, false));
}
function fl_jouer(id, fin) {
  fl_stopAnim();
  const jeton = ++ME.jeton;
  if (fl_reduit()) { fl_dessiner(id, DUREE); fin(); return; }
  const t0 = performance.now();
  function image(now) {
    if (jeton !== ME.jeton || !fond) return;
    const t = now - t0;
    if (t >= DUREE) { fl_dessiner(id, DUREE); ME.rafId = 0; fin(); return; }
    fl_dessiner(id, t); ME.rafId = requestAnimationFrame(image);
  }
  ME.rafId = requestAnimationFrame(image);
}

// ---------- la fiche finale ----------
function fl_fiche(plus) {
  const d = fl_donnees(); if (!d) return;
  const h = fl_vignette("barque", 560, "fl_im") + (plus ? "<p class='fl_p fl_ok' role='status'>" + esc(plus) + "</p>" : "") +
    "<p class='fl_p'><b>La boule de pâte coule, la barque de pâte flotte : c'est la même pâte !</b></p><p class='fl_p'>" + esc(FICHE_FINALE) + "</p><p class='fl_p fl_s'>" + esc(SECU) + "</p><p class='fl_p fl_s'>" + esc(fl_defiTxt(d)) + "</p>";
  fl_fenetre("Matière et forme", h, [{ t: "1 : La liste des objets", cl: "fl_v", f: () => fl_liste("") }, { t: "2 : Le carnet", f: () => fl_versCarnet() }],
    "La boule de pâte coule, la barque de pâte flotte : c'est la même pâte ! " + FICHE_FINALE + " " + SECU, { "1": () => fl_liste(""), "2": () => fl_versCarnet() });
}

// ---------- l'invite, au bord du ruisseau ----------
function fl_point() {
  if (ME.spot) return ME.spot;
  const sp = fl_sauf(() => pontEssais().spot); if (!sp || !isFinite(sp.x) || !isFinite(sp.z)) return null;
  const a = sp.a || 0, loc = (lx, lz) => ({ x: sp.x + lx * Math.cos(a) + lz * Math.sin(a), z: sp.z - lx * Math.sin(a) + lz * Math.cos(a) });
  let choix = null;
  for (const lz of [2.7, -2.7, 3.4, -3.4]) {   // un point de berge, à 6 m du pont le long du ruisseau, hors de l'eau
    const q = loc(6, lz), eau = fl_sauf(() => monde.dansLEau(q.x, q.z));
    if (!eau) { choix = q; break; }
  }
  if (!choix) choix = loc(6, 2.7);
  ME.spot = choix; return choix;
}
function flotteProche(p) {
  if (!p || ME.fenetre || !fl_partie()) return null;
  const s = fl_point(); if (!s) return null;
  if (Math.hypot(p.x - s.x, p.z - s.z) > RAYON_E) return null;
  return { texte: "Appuie sur E pour jouer à Flotte ou coule ?", faire: () => flotteOuvrir() };
}
function flotteOuvrir() { if (!fl_donnees()) return; fl_liste(""); }

// ---------- l'onglet « Flotte ou coule » du carnet ----------
function flotteHtml() {
  const d = fl_donnees();
  let h = "<div id='fl_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪣 Flotte ou coule ?</h3><button type='button' class='k_btn' onclick='flotteEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Flotte ou coule apparaît quand une partie est lancée.</p></div>";
  h += "<p>Au bord du ruisseau, près du pont, on devine puis on regarde si 8 objets flottent ou coulent dans une bassine. Ce qui compte, c'est la matière et la forme.</p>";
  h += "<p><b>" + esc(fl_defiTxt(d)) + "</b> Bien devinés : " + fl_juste(d) + ".</p>";
  OBJETS.forEach(o => {
    const v = d.obj[o.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap'>" +
      (v ? fl_vignette(o.id, 150).replace("<img ", "<img style='border-radius:10px;border:2px solid #3f7fa8;flex:none;max-width:100%;height:auto' ") : "<span style='font-size:2em;width:72px;text-align:center;flex:none' aria-hidden='true'>❓</span>") +
      "<div style='flex:1;min-width:200px'><b>" + esc(v ? o.nom + (o.flotte ? " : il flotte" : " : il coule") : "Objet à essayer") + "</b><br>" + (v ? esc(o.s) : "À essayer au bord du ruisseau (touche E).") + "</div></div>";
  });
  if (fl_nb(d) >= IDS.length) h += "<p><b>Matière et forme.</b> " + esc(FICHE_FINALE) + "</p>";
  return h + "<p style='font-size:.9em'>" + esc(SECU) + "</p></div>";
}
function flotteEcouter() { fl_sauf(() => { const el = document.getElementById("fl_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "flotte" }); }); }

function flotteEssais() {
  return { donnees: fl_donnees(), fenetre: ME.fenetre, point: fl_point(), OBJETS: OBJETS, liste: fl_liste, objet: fl_objet_ecran, fiche: fl_fiche, pose: fl_pose, proche: flotteProche, DUREE: DUREE, reduit: fl_reduit };
}

fl_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("flotte", "Flotte ou coule", flotteHtml, "village"); });
window.flotteProche = flotteProche; window.flotteOuvrir = flotteOuvrir; window.flotteComplet = flotteComplet; window.flotteHtml = flotteHtml; window.flotteEcouter = flotteEcouter; window.flotteEssais = flotteEssais;
})();
