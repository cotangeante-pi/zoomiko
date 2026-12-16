// doigts.js : LES EMPREINTES DE NOS DOIGTS (A-FAIRE section 43, Codeur 201).
// À l'atelier de Charlie (famille « Eau et matière »), expérience vraie à faire avec un adulte : on frotte très fort un crayon gris sur un papier, on pose le bout du doigt sur la tache grise,
// on colle un morceau de ruban adhésif transparent sur le doigt, on le décolle et on le colle sur une feuille blanche : l'empreinte apparaît. Préparation en 5 étapes (une question sans pénalité
// à chaque étape). Ensuite on RELÈVE un doigt (les 5 doigts d'une main), on le regarde à la loupe (canvas 2D) et on RECONNAÎT le grand type de dessin parmi 3 : la boucle, le tourbillon ou l'arc
// (une erreur ne coûte rien : un indice). On peut COMPARER avec 3 personnages du jeu (Charlie, Mamie Prunelle, Léa) : leurs empreintes sont différentes de celles de l'enfant.
// TOUT EST DESSINÉ PAR LE JEU : aucune vraie empreinte de l'enfant n'est prise (rien de la caméra, rien d'envoyé, rien d'enregistré hors de la partie). Le motif de chaque doigt est tiré au
// hasard à la première ouverture, puis reste FIXE pour la partie (partie.doigts.graine).
// VRAI : les empreintes se forment avant la naissance ; chacun a les siennes, même les vrais jumeaux ; elles grandissent avec la main mais gardent leur dessin ; on se lave les mains après.
// Défi doux : relever les 5 doigts d'une main. Trophée annoncé, onglet « Empreintes » du carnet, pièces. Aucun objet 3D ; aucune animation (tout est fixe : « réduire les animations » est donc respecté).
//
// INTERFACE (globales) : doigtsOuvrir() ; doigtsHtml() / doigtsEcouter() : onglet du carnet ; doigtsComplet(partie) : trophée ; doigtsEssais()
// DONNÉES : partie.doigts = { v, graine, fab (jour), releves: { pouce... : 1 }, reconnus: { pouce... : 1 }, compar: { charlie, mamie, lea : 1 }, fiches: { avant, uniques, grandir : 1 }, defi (0/1), der (dernier doigt) }
// Anciennes parties : rien, tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_RELEVE = 2, PIECES_RECONNU = 3, PIECES_COMPAR = 1, PIECES_DEFI = 10, PIECES_FICHE = 2;
const W = 330, H = 290;
const DOIGTS = [
  { id: "pouce", nom: "le pouce", de: "du pouce" }, { id: "index", nom: "l'index", de: "de l'index" }, { id: "majeur", nom: "le majeur", de: "du majeur" },
  { id: "annulaire", nom: "l'annulaire", de: "de l'annulaire" }, { id: "auriculaire", nom: "le petit doigt", de: "du petit doigt" }
];
const DOIGT_ID = DOIGTS.map(f => f.id);
const MOTIFS = {
  boucle: { nom: "une boucle", court: "boucle", desc: "des lignes qui arrivent d'un côté, font un demi-tour en forme de U au milieu et repartent du même côté",
    indice: "Regarde le milieu du dessin : les lignes font un demi-tour en forme de U et repartent du côté d'où elles viennent. Pas de cercle complet." },
  tourbillon: { nom: "un tourbillon", court: "tourbillon", desc: "des lignes qui tournent en rond au milieu, comme des cercles emboîtés ou un escargot",
    indice: "Regarde le milieu du dessin : les lignes tournent tout autour, en cercles ou en spirale, comme un escargot." },
  arc: { nom: "un arc", court: "arc", desc: "des lignes qui traversent le doigt en faisant une petite bosse, comme des collines, sans jamais faire de tour",
    indice: "Regarde le milieu du dessin : les lignes traversent d'un bord à l'autre en faisant une petite bosse, sans demi-tour ni cercle." }
};
const MOTIF_ID = ["boucle", "tourbillon", "arc"];
// les personnages du jeu : leurs empreintes sont toujours les mêmes, et différentes de celles de l'enfant
const GENS = [
  { id: "charlie", nom: "Charlie", doigt: "l'index", motif: "boucle", s: 0.21 },
  { id: "mamie", nom: "Mamie Prunelle", doigt: "l'index", motif: "tourbillon", s: 0.64 },
  { id: "lea", nom: "Léa", doigt: "l'index", motif: "arc", s: 0.37 }
];
const GENS_ID = GENS.map(g => g.id);
const SECURITE = "On fait cette expérience avec un adulte. Ni crayon ni ruban adhésif dans la bouche. L'adulte coupe le ruban si le dévidoir a une lame. Après, on se lave les mains : le crayon tache.";
const SECURITE_PLUS = "On se lave les mains avec de l'eau et du savon.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const DONNEES_NOTE = "Les empreintes de ce jeu sont dessinées par le jeu : il ne prend jamais tes vraies empreintes, il ne regarde rien avec la caméra et n'envoie rien. Chaque doigt a son dessin tiré au hasard, qui reste le même pendant toute la partie.";
const FICHES = [
  { id: "avant", t: "Elles se forment avant la naissance", s: "Tes empreintes ne sont pas arrivées avec le temps : elles se dessinent avant même ta naissance, pendant les premiers mois passés dans le ventre de ta maman. La peau du bout des doigts se plisse alors en petites crêtes très fines, un peu comme des ondulations sur le sable. À la naissance, tout est déjà là. Avec une loupe, on voit ces crêtes sur le bout de tes doigts : ce sont elles qui laissent le dessin quand on pose le doigt sur le crayon gris, puis sur le ruban." },
  { id: "uniques", t: "Chacun a les siennes", s: "Il y a trois grands types d'empreintes : la boucle (la plus courante), le tourbillon et l'arc (le plus rare). Mais dans chaque type, les détails ne sont jamais les mêmes d'une personne à l'autre. Même les vrais jumeaux, qui se ressemblent beaucoup, ont des empreintes différentes, parce que le dessin des crêtes se forme tout seul, de façon un peu différente pour chacun. Et même tes dix doigts ont chacun leur dessin : ton pouce n'est pas pareil que ton index." },
  { id: "grandir", t: "Elles grandissent avec toi", s: "Quand tu grandis, ta main grandit, et ses empreintes aussi, comme le dessin sur un ballon qu'on gonfle : il devient plus grand, mais c'est toujours le même dessin. Les crêtes aident sans doute à mieux tenir les objets et à sentir ce qu'on touche. Si on s'écorche un peu le bout du doigt, la peau repousse avec le même dessin. Après l'expérience, on se lave les mains : le crayon gris tache et on ne veut pas le garder sur les doigts, ni dans la bouche." }
];
const FICHES_ID = FICHES.map(f => f.id);
const FAB = [
  { t: "Prends une feuille de papier et un crayon de papier ordinaire. Frotte la pointe du crayon très fort sur la feuille, en tournant, jusqu'à faire une belle tache bien grise et brillante.",
    q: "Pourquoi frotte-t-on très fort le crayon ?", c: ["Pour déposer beaucoup de poudre grise, qui va marquer le doigt", "Pour faire un trou dans le papier"], ok: 0,
    pq: "Le crayon laisse de la fine poudre grise (du graphite). Plus on frotte, plus il y en a pour marquer le bout du doigt.", non: "Pas tout à fait : on ne veut pas trouer le papier, mais déposer de la poudre grise. Essaie l'autre réponse, ce n'est pas grave !" },
  { t: "Frotte le bout de ton doigt sur la tache grise, en l'appuyant bien, puis en le tournant doucement. Le bout du doigt devient tout gris.",
    q: "Qu'est-ce qui reste collé sur la peau du doigt ?", c: ["De la poudre grise, surtout sur les petites crêtes de la peau", "Un petit morceau de papier"], ok: 0,
    pq: "La poudre se dépose sur les petites crêtes de la peau, comme de l'encre sur un tampon. Les creux, eux, restent presque propres.", non: "Non : c'est de la poudre grise qui reste. Essaie l'autre réponse." },
  { t: "Découpe un morceau de ruban adhésif transparent (avec l'adulte). Pose-le sur le bout du doigt gris et appuie doucement, sans frotter : le ruban prend la poudre.",
    q: "Pourquoi le ruban est-il transparent ?", c: ["Pour pouvoir regarder le dessin à travers", "Pour que le doigt reste collé dessus"], ok: 0,
    pq: "Transparent, il laisse voir le dessin. Le ruban prend la poudre grise parce qu'il est un peu collant.", non: "Pas pour coller le doigt (on ne veut surtout pas ça !). Il est transparent pour voir le dessin. Essaie l'autre réponse." },
  { t: "Décolle doucement le ruban du doigt. Sur le côté collant, il reste un dessin gris : c'est la forme des crêtes de ton doigt.",
    q: "Le dessin sur le ruban ressemble à quoi ?", c: ["Aux petites lignes du bout de mon doigt", "À n'importe quel dessin"], ok: 0,
    pq: "Chaque ligne grise est une crête de ta peau, qui avait pris de la poudre.", non: "Ce n'est pas n'importe quoi : c'est la forme exacte des lignes de ton doigt. Essaie l'autre réponse." },
  { t: "Colle le ruban, côté collant vers le bas, sur une feuille blanche pour mieux voir le dessin. Ensuite, lave-toi les mains avec de l'eau et du savon.",
    q: "Pourquoi colle-t-on le ruban sur du papier blanc ?", c: ["Pour que le gris se voie bien", "Pour que le ruban devienne plus transparent"], ok: 0,
    pq: "Sur du blanc, les lignes grises ressortent très bien. Et on se lave les mains pour enlever le crayon.", non: "Le blanc fait surtout mieux ressortir le gris. Essaie l'autre réponse." }
];

// ---------- petits outils ----------
function dg_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function dg_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function dg_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function dg_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function dg_ou() { return window.atelierOutils || null; }
function dg_jour() { const a = dg_amb(); return a && dg_num(a.jour) ? Math.floor(a.jour) : 0; }
function dg_donner(n) { const p = dg_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; dg_sauf(() => majEquipe()); dg_sauf(() => sonEffet("piece")); } }
function dg_trophee() {
  let tro = ""; const p = dg_partie();
  dg_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) dg_sauf(() => sauver());   // le trophée vient d'être marqué après la sauvegarde de l'étape : on sauve encore (Codeur 203)
  return tro;
}
function dg_donnees() {
  const p = dg_partie(); if (!p) return null;
  let d = p.doigts;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.doigts = {};
  d.v = 1;
  if (!dg_num(d.graine) || d.graine < 1) d.graine = 1000 + Math.floor(Math.random() * 90000);
  d.graine = Math.floor(d.graine);
  if (!dg_num(d.fab)) delete d.fab;
  const nett = (src, ids) => { const o = src && typeof src === "object" && !Array.isArray(src) ? src : {}, r = {}; for (const k of ids) if (o[k]) r[k] = 1; return r; };
  d.releves = nett(d.releves, DOIGT_ID); d.reconnus = nett(d.reconnus, DOIGT_ID); d.compar = nett(d.compar, GENS_ID); d.fiches = nett(d.fiches, FICHES_ID);
  d.defi = d.defi && dg_nbReleves(d) >= DOIGTS.length ? 1 : 0;
  if (DOIGT_ID.indexOf(d.der) < 0) delete d.der;
  return d;
}
function dg_nbReleves(d) { return d ? DOIGT_ID.filter(k => d.releves[k]).length : 0; }
function dg_nbReconnus(d) { return d ? DOIGT_ID.filter(k => d.reconnus[k]).length : 0; }
function dg_nbFiches(d) { return d ? FICHES_ID.filter(k => d.fiches[k]).length : 0; }
function dg_nbCompar(d) { return d ? GENS_ID.filter(k => d.compar[k]).length : 0; }
function doigtsComplet(p) {
  try { const d = p && p.doigts; return !!d && dg_num(d.fab) && !!d.releves && !!d.fiches && typeof d.releves === "object" && typeof d.fiches === "object" && DOIGT_ID.every(k => d.releves[k]) && FICHES_ID.every(k => d.fiches[k]); } catch (e) { return false; }
}
function dg_doigt(id) { return DOIGTS.find(f => f.id === id) || DOIGTS[0]; }
function dg_hash(i, j, s) { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }
// le motif de chaque doigt : tiré au hasard avec la graine de la partie, puis fixe (boucle plus courante, arc plus rare)
function dg_motifs(d) {
  const g = d && d.graine ? d.graine : 1234, m = {};
  DOIGT_ID.forEach((id, i) => { const r = dg_hash(g * 0.37, i * 3.1 + 1, 2); m[id] = { motif: r < 0.5 ? "boucle" : r < 0.8 ? "tourbillon" : "arc", s: dg_hash(g * 0.11, i * 5.3 + 2, 9) }; });
  if (DOIGT_ID.every(k => m[k].motif === m[DOIGT_ID[0]].motif)) m.majeur.motif = MOTIF_ID[(MOTIF_ID.indexOf(m.majeur.motif) + 1) % 3];   // jamais cinq fois la même chose
  return m;
}
function dg_de(id) { const d = dg_donnees(); return dg_motifs(d)[id] || { motif: "boucle", s: 0.5 }; }
function dg_reduit() {
  try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}

// ---------- le dessin de l'empreinte : champ de lignes (chaque ligne = un niveau d'une phase), fabriqué par le jeu ----------
const PER = 0.125;
function dg_vn(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = dg_hash(i, j, s), b = dg_hash(i + 1, j, s), c = dg_hash(i, j + 1, s), e = dg_hash(i + 1, j + 1, s);
  return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v;
}
function dg_phase(motif, s, x, y) {   // nombre de lignes depuis le centre (x de -1 à 1, y de -1,2 à 1,2)
  const a = k => dg_hash(k, 3.3, s * 50);
  const ang = (a(1) - 0.5) * 0.5, ca = Math.cos(ang), sa = Math.sin(ang);
  let xr = x * ca - y * sa, yr = x * sa + y * ca;
  xr += 0.022 * Math.sin(4 * yr + 6 * a(2)); yr += 0.022 * Math.sin(4 * xr + 6 * a(3));
  if (motif === "tourbillon") {
    const cx = (a(4) - 0.5) * 0.12, cy = (a(5) - 0.5) * 0.12 - 0.02, dx = xr - cx, dy = (yr - cy) * 1.1;
    const r = Math.sqrt(dx * dx + dy * dy), th = Math.atan2(dy, dx), spi = a(6) > 0.45 ? (a(7) > 0.5 ? 1 : -1) : 0;
    return (r * (1 + 0.1 * Math.cos(2 * (th - a(8) * 3)))) / PER + spi * th / 6.2832;
  }
  if (motif === "arc") {
    const A = 0.42 + 0.18 * a(4), bosse = a(5) > 0.5 ? Math.exp(-(Math.sqrt(xr * xr + 0.05) - 0.22) * 2.0) : Math.exp(-(xr / 0.7) * (xr / 0.7));
    return (yr + A * bosse * (1 - 0.35 * (yr + 1.2) / 2.4) + 0.03 * xr * (a(6) - 0.5)) / PER;
  }
  // boucle : des U emboîtés autour d'un rayon qui part de la pointe vers le côté ouvert
  const dir = a(6) > 0.5 ? 1 : -1, px = -0.08 * dir + (a(4) - 0.5) * 0.15, py = -0.08 + (a(5) - 0.5) * 0.1, tilt = 0.25 * (a(7) - 0.3);
  const yy = yr - tilt * dir * (xr - px), ex = (xr - px) * dir;
  const d = ex >= 0 ? Math.abs(yy - py) : Math.sqrt((xr - px) * (xr - px) + (yy - py) * (yy - py));
  return d / PER + 0.5;
}
function dg_sm(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
const CACHE = {};
function dg_print(motif, s, sw, sh, opt) {   // un petit canevas hors écran, lignes grises sur fond transparent
  opt = opt || {};
  const cle = [motif, s, sw, sh, opt.ax || 1, opt.ay || 1.2, opt.masque === false ? 0 : 1].join("|");
  if (CACHE[cle]) return CACHE[cle];
  const cv = document.createElement("canvas"); cv.width = sw; cv.height = sh;
  const ctx = cv.getContext("2d"); if (!ctx) return cv;
  const im = ctx.createImageData(sw, sh), px = im.data, ax = opt.ax || 1, ay = opt.ay || 1.2, masque = opt.masque !== false;
  const largeur = 0.12;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const u = (i + 0.5) / sw * 2 - 1, v = (j + 0.5) / sh * 2 - 1, x = u * ax, y = v * ay;
    const c = Math.cos(6.2832 * dg_phase(motif, s, x, y));
    const n = dg_vn(x * 3.2 + 9, y * 3.2 + 4, s * 31), t0 = -0.18 + 0.5 * (n - 0.5);
    let ink = dg_sm(t0 - largeur, t0 + largeur, c);
    let m = 1;
    if (masque) { const e = Math.sqrt(u * u + v * v * 0.98) + 0.07 * (dg_vn(x * 4, y * 4, s * 7 + 2) - 0.5); m = 1 - dg_sm(0.8, 0.96, e); }
    const amp = (0.78 + 0.22 * dg_vn(x * 2 + 5, y * 2 + 1, s * 13)) * (0.88 + 0.12 * dg_hash(i, j, 7));
    const al = ink * m * amp * 0.94, p = (j * sw + i) * 4;
    px[p] = 48; px[p + 1] = 50; px[p + 2] = 58; px[p + 3] = Math.round(al * 255);
  }
  ctx.putImageData(im, 0, 0);
  CACHE[cle] = cv; return cv;
}

// ---------- le décor (canvas 2D) ----------
function dg_table(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#dcbf92"); g.addColorStop(1, "#c8a06c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(120,80,40,.13)"; ctx.lineWidth = 1.3;
  for (let i = 0; i < 9; i++) { const y = 18 + i * 34; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(90, y - 6, 210, y + 8, W, y - 2); ctx.stroke(); }
}
function dg_feuille(ctx, x, y, w, h, rot) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot || 0);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
  ctx.fillStyle = "#fbfaf6"; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = "rgba(120,110,90,.35)"; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}
function dg_tacheGrise(ctx, cx, cy, rx, ry) {
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -0.2, 0, 6.2832); ctx.clip();
  ctx.fillStyle = "#6a6d75"; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.strokeStyle = "#3f4249"; ctx.lineWidth = 1.6;
  for (let i = -14; i < 14; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 6 - ry, cy - ry); ctx.lineTo(cx + i * 6 + ry, cy + ry); ctx.stroke(); }
  ctx.strokeStyle = "rgba(190,196,205,.55)"; ctx.lineWidth = 1.2;
  for (let i = -8; i < 8; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 9 - ry * 0.9, cy + ry); ctx.lineTo(cx + i * 9 + ry * 0.9, cy - ry); ctx.stroke(); }
  ctx.restore();
}
function dg_crayon(ctx, x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = "#e6b23c"; ctx.fillRect(0, -7, 120, 14); ctx.strokeStyle = "#8a6a1e"; ctx.lineWidth = 1.4; ctx.strokeRect(0, -7, 120, 14);
  ctx.fillStyle = "#e8b0a4"; ctx.fillRect(112, -7, 8, 14);
  ctx.fillStyle = "#f2d9a8"; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(-22, 0); ctx.lineTo(0, 7); ctx.fill();
  ctx.fillStyle = "#3d4046"; ctx.beginPath(); ctx.moveTo(-14, -2.5); ctx.lineTo(-22, 0); ctx.lineTo(-14, 2.5); ctx.fill();
  ctx.restore();
}
function dg_doigtDessin(ctx, x, y, gris, ruban) {   // un doigt vu de dessus, qui descend vers (x, y) : le bout est en bas
  ctx.save();
  ctx.fillStyle = "#f0c19c"; ctx.strokeStyle = "#c58a62"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 27, y - 150); ctx.lineTo(x - 27, y - 24); ctx.quadraticCurveTo(x - 27, y + 4, x, y + 4); ctx.quadraticCurveTo(x + 27, y + 4, x + 27, y - 24); ctx.lineTo(x + 27, y - 150); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f8dcc6"; ctx.strokeStyle = "#d3a584"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x - 17, y - 56); ctx.lineTo(x - 17, y - 28); ctx.quadraticCurveTo(x - 17, y - 14, x, y - 14); ctx.quadraticCurveTo(x + 17, y - 14, x + 17, y - 28); ctx.lineTo(x + 17, y - 56); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (gris) { ctx.fillStyle = "rgba(70,73,80,.8)"; ctx.beginPath(); ctx.ellipse(x, y - 1, 21, 8, 0, 0, 6.2832); ctx.fill(); }
  if (ruban) {
    ctx.fillStyle = "rgba(205,226,240,.5)"; ctx.fillRect(x - 40, y - 48, 80, 36);
    ctx.strokeStyle = "rgba(120,150,170,.8)"; ctx.lineWidth = 1.5; ctx.strokeRect(x - 40, y - 48, 80, 36);
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 30, y - 42); ctx.lineTo(x - 18, y - 18); ctx.stroke();
  }
  ctx.restore();
}
// le ruban avec son empreinte (cx, cy : centre ; tw, th : taille du ruban)
function dg_ruban(ctx, k, cx, cy, tw, th, motif, s, rot, collant) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
  ctx.fillStyle = collant ? "rgba(214,232,244,.5)" : "rgba(214,232,244,.38)"; ctx.fillRect(-tw / 2, -th / 2, tw, th);
  const pw = tw * 0.78, ph = pw * 1.2 > th * 0.9 ? th * 0.9 : pw * 1.2, pw2 = ph / 1.2;
  ctx.drawImage(dg_print(motif, s, Math.round(pw2 * k), Math.round(ph * k)), -pw2 / 2, -ph / 2, pw2, ph);
  ctx.strokeStyle = "rgba(115,145,168,.85)"; ctx.lineWidth = 1.5; ctx.strokeRect(-tw / 2, -th / 2, tw, th);
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-tw / 2 + 7, -th / 2 + 8); ctx.lineTo(-tw / 2 + 7, -th / 2 + th * 0.4); ctx.stroke();
  ctx.restore();
}
function dg_scene(cv, S) {
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  dg_table(ctx);
  if (S.mode === "prep") {
    const st = S.stage | 0;
    if (st <= 2) {
      dg_feuille(ctx, 40, 150, 200, 124, -0.03);
      dg_tacheGrise(ctx, 128, 214, 62, 34);
      if (st === 0) dg_crayon(ctx, 232, 178, 3.45);
      if (st === 1) dg_doigtDessin(ctx, 128, 214, true, false);
      if (st === 2) dg_doigtDessin(ctx, 128, 214, true, true);
    } else if (st === 3) {
      dg_feuille(ctx, 40, 150, 200, 124, -0.03); dg_tacheGrise(ctx, 128, 214, 62, 34);
      dg_ruban(ctx, k, 215, 100, 110, 140, S.motif || "boucle", S.s || 0.3, -0.25, false);
      dg_doigtDessin(ctx, 85, 225, true, false);
    } else {
      dg_feuille(ctx, 62, 18, 206, 258, 0.02);
      dg_ruban(ctx, k, 165, 142, 118, 150, S.motif || "boucle", S.s || 0.3, 0.02, true);
    }
  } else if (S.mode === "feuille") {
    dg_feuille(ctx, 60, 14, 210, 262, 0.0);
    dg_ruban(ctx, k, 165, 145, 140, 178, S.motif, S.s, 0.0, true);
  } else if (S.mode === "loupe") {
    const cx = 140, cy = 128, R = 112;
    dg_feuille(ctx, 40, 14, 200, 252, 0);
    ctx.save(); ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx + R * 0.72, cy + R * 0.72); ctx.lineTo(300, 272); ctx.stroke();
    ctx.strokeStyle = "#a07848"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx + R * 0.74, cy + R * 0.74); ctx.lineTo(298, 270); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.clip();
    ctx.fillStyle = "#f7f6f0"; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    const sz = Math.round(R * 2 * k);
    ctx.drawImage(dg_print(S.motif, S.s, sz, sz, { ax: 0.86, ay: 0.86, masque: false }), cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "#c39a62"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R - 14, 3.55, 4.25); ctx.stroke();
  } else if (S.mode === "compar") {
    const un = (cx, e) => { dg_feuille(ctx, cx - 76, 16, 152, 200, 0); dg_ruban(ctx, k, cx, 108, 100, 126, e.motif, e.s, 0, true);
      ctx.fillStyle = "#3a2c1b"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center"; ctx.fillText(e.nom, cx, 244); ctx.font = "13px sans-serif"; ctx.fillText(e.leg, cx, 264); };
    un(88, S.a); un(242, S.b);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function dg_cvHtml(alt) { return "<canvas id='dg_cv' class='dg_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(alt) + "'></canvas>"; }
function dg_css() {
  if (document.getElementById("dg_css")) return;
  const s = document.createElement("style"); s.id = "dg_css";
  s.textContent = ".dg_cv{display:block;width:auto;height:auto;max-width:min(100%,340px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #a8865a;background:#d8b98c}" +
    ".dg_im{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.dg_im figure{margin:0;width:104px;text-align:center;font-size:.85em}" +
    ".dg_im img{display:block;width:96px;height:116px;margin:0 auto 3px;background:#fbfaf6;border:2px solid rgba(120,110,90,.55);border-radius:6px}";
  document.head.appendChild(s);
}
function dg_scn(S, delai) { setTimeout(() => dg_scene(document.getElementById("dg_cv"), S), delai || 20); }

// ---------- la fenêtre ----------
function dg_accueil(message) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  const fait = dg_num(d.fab), nR = dg_nbReleves(d);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Tes doigts cachent un dessin ! Avec un crayon gris et un ruban adhésif, on peut le faire apparaître. Relève les doigts d'une main, regarde-les à la loupe et trouve leur dessin. »</p>";
  h += "<p class='ate_p'>🔍 Relevé : <b>" + (fait ? "préparé" : "à préparer") + "</b> · doigts relevés : <b>" + nR + " sur " + DOIGTS.length + "</b> · dessins reconnus : <b>" + dg_nbReconnus(d) + "</b> · comparaisons : <b>" + dg_nbCompar(d) + " sur " + GENS.length + "</b> · fiches lues : <b>" + dg_nbFiches(d) + " sur " + FICHES.length + "</b>" + (doigtsComplet(dg_partie()) ? " · 🏆 Trophée « Empreintes »" : "") + "</p>";
  h += "<p class='ate_p'>Défi doux : relever les " + DOIGTS.length + " doigts d'une main " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(" + nR + " sur " + DOIGTS.length + ").") + "</p>";
  h += "<p class='ate_p' style='font-size:.9em'>" + esc(DONNEES_NOTE) + "</p>";
  const b = [], tF = {}; let n = 0;
  const ajoute = (t, cl, f) => { b.push({ t, cl, f, dans: true }); tF[String(++n)] = f; };
  if (!fait) ajoute("Préparer le relevé", "ate_v", () => dg_fab(0, "", false));
  else {
    ajoute("Relever un doigt", "ate_v", () => dg_choisir(""));
    if (nR > 0) ajoute("Comparer avec la famille du jeu", "", () => dg_comparer(""));
    ajoute("Refaire la préparation", "ate_g", () => dg_fab(0, "", false));
  }
  ajoute("Les fiches de Charlie", "", () => dg_fiche(0));
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Les empreintes de nos doigts", h, b, (message || "") + " Les empreintes de nos doigts. " + SECURITE + " " + DONNEES_NOTE + " Doigts relevés : " + nR + " sur 5.", tF);
}
function dg_fab(i, retour, ok) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css(); i = Math.max(0, Math.min(FAB.length - 1, i | 0));
  const F = FAB[i], dernier = i === FAB.length - 1;
  let h = "<p class='ate_p'><b>🔍 Préparer le relevé : étape " + (i + 1) + " sur " + FAB.length + "</b></p>";
  h += dg_cvHtml("Étape " + (i + 1) + " du relevé d'empreinte : " + F.t);
  h += "<div class='ate_pt' aria-hidden='true'>" + FAB.map((x, kk) => "<i" + (kk <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(F.t) + "</p>";
  if (!ok) h += "<p class='ate_p'><b>" + esc(F.q) + "</b></p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const suite = () => (dernier ? dg_fabFin() : dg_fab(i + 1, "", false));
    b.push({ t: dernier ? "Le relevé est prêt !" : "Étape suivante", cl: "ate_v", dans: true, f: suite }); tF["1"] = suite;
  } else {
    F.c.forEach((t, n) => { const f = () => (n === F.ok ? dg_fab(i, "Oui ! " + F.pq, true) : dg_fab(i, F.non, false)); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => dg_fab(i - 1, "", true) });
  b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre("Préparer le relevé : " + (i + 1) + " sur " + FAB.length, h, b, "Étape " + (i + 1) + ". " + F.t + " " + (ok ? "" : F.q + " " + F.c.map((t, n) => (n + 1) + ". " + t).join(". ")) + " " + (retour || ""), tF);
  const m = dg_de("index"); dg_scn({ mode: "prep", stage: ok ? i : Math.max(0, i - 1), motif: m.motif, s: m.s });
}
function dg_fabFin() {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!dg_num(d.fab)) {
    d.fab = dg_jour(); dg_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    dg_sauf(() => ajouterAuJournal("J'ai appris à relever les empreintes de mes doigts à l'atelier avec Charlie : du crayon gris, du ruban adhésif transparent et une feuille blanche."));
    dg_sauf(() => sauver()); tro = dg_trophee();
  }
  dg_sauf(() => sonEffet("soin"));
  const m = dg_de("index");
  let h = "<p class='ate_p'><b>🔍 Le relevé est prêt !</b></p>" + dg_cvHtml("Une empreinte relevée avec du ruban adhésif transparent collé sur une feuille blanche");
  h += "<p class='ate_p ate_ok' role='status'>" + (rec ? "Bravo, tu sais relever une empreinte ! Tu gagnes" + esc(rec) + "." : "Tu savais déjà le faire : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, choisis un doigt à relever : chaque doigt a son propre dessin.</p>";
  const f1 = () => dg_choisir("");
  o.fenetre("Le relevé est prêt !", h, [{ t: "Relever un doigt", cl: "ate_v", dans: true, f: f1 }, { t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() }], "Bravo, le relevé est prêt. " + rec + tro, { "1": f1 });
  dg_scn({ mode: "prep", stage: 4, motif: m.motif, s: m.s });
}
function dg_choisir(message) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='ate_p'><b>🔍 Quel doigt veux-tu relever ?</b></p><p class='ate_p'>Pose le doigt gris sur le ruban, décolle, colle sur la feuille blanche. Doigts relevés : <b>" + dg_nbReleves(d) + " sur " + DOIGTS.length + "</b>.</p>";
  const b = [], tF = {};
  DOIGTS.forEach((F, n) => { const f = () => dg_releve(F.id); b.push({ t: (n + 1) + ". " + F.nom.replace(/^l'|^le /, m => m.toUpperCase()) + (d.releves[F.id] ? " (fait)" : ""), cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre("Relever un doigt", h, b, "Quel doigt veux-tu relever ? " + DOIGTS.map((F, n) => (n + 1) + ". " + F.nom).join(". "), tF);
}
function dg_releve(id, retour) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  const F = dg_doigt(id), m = dg_de(id); d.der = id;
  let gain = 0, defi = false; const nouveau = !d.releves[id];
  if (nouveau) { d.releves[id] = 1; gain += PIECES_RELEVE; }
  if (!d.defi && dg_nbReleves(d) >= DOIGTS.length) { d.defi = 1; gain += PIECES_DEFI; defi = true; }
  if (gain) dg_donner(gain);
  if (nouveau) dg_sauf(() => ajouterAuJournal("À l'atelier, j'ai relevé l'empreinte " + F.de + " avec du crayon gris et du ruban adhésif."));
  dg_sauf(() => sauver());
  const tro = gain ? dg_trophee() : "";
  dg_sauf(() => sonEffet("soin"));
  const pieces = gain ? " Tu gagnes " + gain + " pièces" + (nouveau ? " (un nouveau doigt : +" + PIECES_RELEVE + ")" : "") + (defi ? " ; le défi des " + DOIGTS.length + " doigts est réussi : +" + PIECES_DEFI : "") + "." : "";
  let h = "<p class='ate_p'><b>🔍 L'empreinte " + esc(F.de) + "</b></p>" + dg_cvHtml("Le ruban adhésif collé sur une feuille blanche, avec l'empreinte grise " + F.de + " : un dessin de petites lignes très serrées");
  h += "<p class='ate_p'>Voilà le relevé ! Ce sont les petites crêtes de la peau " + esc(F.de) + ", qui ont laissé de la poudre grise. Le dessin est tout petit : prends ta loupe pour reconnaître son type.</p>";
  if (pieces || tro) h += "<p class='ate_p ate_ok' role='status'>" + esc(pieces + tro) + "</p>";
  const b = [], tF = {};
  const f1 = () => dg_loupe(id, "", false), f2 = () => dg_choisir(""), f3 = () => dg_comparer("");
  b.push({ t: "Regarder à la loupe", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  b.push({ t: "Un autre doigt", cl: "", dans: true, f: f2 }); tF["2"] = f2;
  b.push({ t: "Comparer avec la famille du jeu", cl: "", f: f3 });
  b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre("Empreinte : " + F.nom, h, b, "L'empreinte " + F.de + ". Un dessin de petites lignes grises, très serrées. " + pieces + tro, tF);
  dg_scn({ mode: "feuille", motif: m.motif, s: m.s });
}
function dg_loupe(id, retour, ok) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  const F = dg_doigt(id), m = dg_de(id), M = MOTIFS[m.motif];
  const rot = (d.graine + DOIGT_ID.indexOf(id)) % 3, ordre = MOTIF_ID.map((x, i) => MOTIF_ID[(i + rot) % 3]);
  let h = "<p class='ate_p'><b>🔎 À la loupe : " + esc(F.nom) + "</b></p>" + dg_cvHtml("À la loupe, les lignes de l'empreinte " + F.de + " en gros : " + (ok ? M.desc : "on cherche si elles font des cercles, des demi-tours ou des bosses"));
  h += "<p class='ate_p'>" + (ok ? "C'est <b>" + esc(M.nom) + "</b> ! On y voit " + esc(M.desc) + "." : "Regarde bien le milieu du dessin. <b>Quel type de dessin vois-tu ?</b> (Tu peux te tromper, ça ne coûte rien !)") + "</p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const f1 = () => dg_choisir(""), f2 = () => dg_comparer("");
    b.push({ t: "Un autre doigt", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
    b.push({ t: "Comparer avec la famille du jeu", cl: "", dans: true, f: f2 }); tF["2"] = f2;
  } else {
    ordre.forEach((mid, n) => { const f = () => (mid === m.motif ? dg_bonne(id) : dg_loupe(id, MOTIFS[m.motif].indice + " Essaie encore, ce n'est pas grave !", false)); b.push({ t: (n + 1) + ". " + MOTIFS[mid].nom.replace(/^./, c => c.toUpperCase()) + " : " + MOTIFS[mid].desc, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre("À la loupe : " + F.nom, h, b, "À la loupe, l'empreinte " + F.de + ". " + (ok ? "C'est " + M.nom + " : " + M.desc + "." : "Quel type de dessin vois-tu ? " + ordre.map((mid, n) => (n + 1) + ". " + MOTIFS[mid].nom + " : " + MOTIFS[mid].desc).join(". ")) + " " + (retour || ""), tF);
  dg_scn({ mode: "loupe", motif: m.motif, s: m.s });
}
function dg_bonne(id) {
  const d = dg_donnees(); if (!d) return;
  const F = dg_doigt(id), m = dg_de(id), M = MOTIFS[m.motif]; let msg = "Bravo, c'est " + M.nom + " !";
  if (!d.reconnus[id]) {
    d.reconnus[id] = 1; dg_donner(PIECES_RECONNU); msg += " Tu gagnes " + PIECES_RECONNU + " pièces.";
    dg_sauf(() => ajouterAuJournal("J'ai reconnu à la loupe le dessin " + F.de + " : " + M.nom + "."));
    dg_sauf(() => sauver()); msg += dg_trophee();
  }
  dg_sauf(() => sonEffet("soin"));
  dg_loupe(id, msg + " Chaque doigt a son dessin : les tiens ne sont pas tous pareils.", true);
}
function dg_comparer(message) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  const id = d.der || DOIGT_ID.find(k => d.releves[k]) || "index", F = dg_doigt(id);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='ate_p'><b>👪 Comparer avec la famille du jeu</b></p><p class='ate_p'>On compare ton relevé " + esc(F.de) + " avec l'index de quelqu'un du jeu. Avec qui ?</p>";
  const b = [], tF = {};
  GENS.forEach((g, n) => { const f = () => dg_compar(g.id, id); b.push({ t: (n + 1) + ". " + g.nom + (d.compar[g.id] ? " (fait)" : ""), cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre("Comparer les empreintes", h, b, "Avec qui veux-tu comparer ? " + GENS.map((g, n) => (n + 1) + ". " + g.nom).join(". "), tF);
}
function dg_compar(gid, id) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  dg_css();
  const g = GENS.find(x => x.id === gid) || GENS[0], F = dg_doigt(id), m = dg_de(id), M = MOTIFS[m.motif], G = MOTIFS[g.motif];
  let gain = 0, tro = "";
  if (!d.compar[g.id]) { d.compar[g.id] = 1; gain = PIECES_COMPAR; dg_donner(gain); dg_sauf(() => sauver()); tro = dg_trophee(); }
  dg_sauf(() => sonEffet("soin"));
  const meme = m.motif === g.motif;
  const t = meme ? "Vous avez tous les deux " + M.nom + ", mais regarde bien : les lignes ne se placent pas pareil, les détails sont différents. Ce n'est pas le même dessin !"
    : "Toi, tu as " + M.nom + " ; " + g.nom + " a " + G.nom + ". Les dessins ne se ressemblent pas du tout !";
  let h = "<p class='ate_p'><b>👪 Toi et " + esc(g.nom) + "</b></p>" + dg_cvHtml("À gauche, ton empreinte " + F.de + " ; à droite, l'empreinte de l'index de " + g.nom + " : ce ne sont pas les mêmes dessins");
  h += "<p class='ate_p'>" + esc(t) + " Personne n'a exactement les mêmes empreintes : même les vrais jumeaux ont des dessins différents.</p>";
  if (gain || tro) h += "<p class='ate_p ate_ok' role='status'>" + esc((gain ? "Tu gagnes " + gain + " pièce. " : "") + tro) + "</p>";
  const f1 = () => dg_comparer(""), f2 = () => dg_choisir("");
  o.fenetre("Toi et " + g.nom, h, [{ t: "Quelqu'un d'autre", cl: "ate_v", dans: true, f: f1 }, { t: "Relever un autre doigt", cl: "", dans: true, f: f2 }, { t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() }], "Toi et " + g.nom + ". " + t + " " + (gain ? "Tu gagnes une pièce. " : "") + tro, { "1": f1, "2": f2 });
  dg_scn({ mode: "compar", a: { motif: m.motif, s: m.s, nom: "Toi", leg: F.nom }, b: { motif: g.motif, s: g.s, nom: g.nom, leg: g.doigt } });
}
function dg_fiche(i) {
  const o = dg_ou(), d = dg_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(FICHES.length - 1, i | 0));
  const F = FICHES[i]; let rec = "";
  if (!d.fiches[F.id]) { d.fiches[F.id] = 1; dg_donner(PIECES_FICHE); dg_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + dg_trophee(); }
  dg_css();
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>🔍 " + esc(F.t) + "</b> (fiche " + (i + 1) + " sur " + FICHES.length + ")</p><p class='ate_p'>" + esc(F.s) + "</p><p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>";   // message (et trophée) en haut : en paysage il restait sous la ligne de défilement (Codeur 203)
  const dernier = i === FICHES.length - 1, b = [], tF = {};
  const f1 = dernier ? () => dg_accueil() : () => dg_fiche(i + 1);
  b.push({ t: dernier ? "Les empreintes" : "Fiche suivante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  if (i > 0) b.push({ t: "Fiche précédente", cl: "ate_g", f: () => dg_fiche(i - 1) });
  if (!dernier) b.push({ t: "Les empreintes", cl: "ate_g", f: () => dg_accueil() });
  o.fenetre(F.t, h, b, F.t + ". " + F.s + " " + rec, tF);
}
function doigtsOuvrir() { dg_accueil(); }

// ---------- l'onglet « Empreintes » du carnet ----------
function dg_mini(id) {
  const m = dg_de(id), cv = document.createElement("canvas"); cv.width = 96; cv.height = 116;
  const ctx = cv.getContext("2d"); ctx.fillStyle = "#fbfaf6"; ctx.fillRect(0, 0, 96, 116);
  ctx.fillStyle = "rgba(214,232,244,.5)"; ctx.fillRect(8, 8, 80, 100);
  ctx.drawImage(dg_print(m.motif, m.s, 72, 86), 12, 15, 72, 86);
  return cv.toDataURL("image/png");
}
function doigtsHtml() {
  const d = dg_donnees(); dg_css();
  let h = "<div id='dg_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🔍 Les empreintes de nos doigts</h3><button type='button' class='k_btn' onclick='doigtsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les empreintes apparaissent quand une partie est lancée.</p></div>";
  h += "<p>À l'atelier de Charlie, on relève les empreintes des doigts avec du crayon gris et du ruban adhésif. Doigts relevés : <b>" + dg_nbReleves(d) + " sur " + DOIGTS.length + "</b> · dessins reconnus : <b>" + dg_nbReconnus(d) + "</b> · fiches lues : <b>" + dg_nbFiches(d) + " sur " + FICHES.length + "</b>" + (d.defi ? " · défi réussi" : "") + ".</p>";
  const fait = DOIGTS.filter(F => d.releves[F.id]);
  if (fait.length) {
    h += "<div class='dg_im'>" + fait.map(F => { const m = dg_de(F.id), nom = (d.reconnus[F.id] ? MOTIFS[m.motif].court : "dessin à reconnaître"); return "<figure><img alt='" + esc("Empreinte " + F.de + " : " + (d.reconnus[F.id] ? MOTIFS[m.motif].nom : "un dessin de lignes")) + "' src='" + dg_mini(F.id) + "'><figcaption>" + esc(F.nom.replace(/^l'|^le /, "")) + " : " + esc(nom) + "</figcaption></figure>"; }).join("") + "</div>";
  } else h += "<p><i>Tes empreintes apparaîtront ici.</i></p>";
  h += "<p><b>Ce qu'on a compris :</b> chaque doigt a son dessin, avec trois grands types : la boucle, le tourbillon et l'arc.</p>";
  for (const F of FICHES) h += d.fiches[F.id] ? "<p><b>" + esc(F.t) + ".</b> " + esc(F.s) + "</p>" : "<p><i>Une fiche reste à lire à l'atelier de Charlie : « " + esc(F.t) + " ».</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(DONNEES_NOTE) + " " + esc(SECURITE + " " + SECURITE_PLUS) + "</p></div>";
}
function doigtsEcouter() { dg_sauf(() => { const el = document.getElementById("dg_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "doigts" }); }); }

function doigtsEssais() {
  return { donnees: dg_donnees, accueil: dg_accueil, fab: dg_fab, choisir: dg_choisir, releve: dg_releve, loupe: dg_loupe, comparer: dg_comparer, compar: dg_compar, fiche: dg_fiche, scene: dg_scene, motifs: () => dg_motifs(dg_donnees()), print: dg_print, html: doigtsHtml, MOTIFS, GENS, FICHES, DOIGTS };
}
window.doigtsOuvrir = doigtsOuvrir; window.doigtsHtml = doigtsHtml; window.doigtsEcouter = doigtsEcouter; window.doigtsComplet = doigtsComplet; window.doigtsEssais = doigtsEssais;
dg_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("doigts", "Empreintes", doigtsHtml, "village"); });
})();
