// pont.js : LES PONTS DU RUISSEAU (A-FAIRE, Codeur 163).
// Dans le monde 3D : un petit ruisseau (ruban d'eau qui s'affine aux deux bouts) et un petit pont de bois réel (planches, poutres, garde-fous),
// sur une place libre près du village du pré, loin des autres lieux. Touche E : fenêtre « Atelier des ponts » (dessin 2D en SVG) :
// un ruisseau à franchir et une petite voiture-jouet ; on choisit une forme (poutre, arc, treillis, suspendu) et un matériau (carton, bois ; ficelle
// pour les câbles), on pose des poids un par un sur la voiture : le dessin plie doucement, des flèches montrent les forces (rouge = compression,
// bleu = traction, gris = poussée sur les appuis), puis le pont tient (la voiture passe) ou « s'affaisse doucement » (rien ne casse, personne ne tombe).
// Petit défi : faire passer 3 poids avec le moins de matériau. Les chiffres du jeu sont inventés pour jouer (dit dans la fenêtre).
// SÉCURITÉ (dite dans le jeu) : on ne joue pas sur un vrai pont qui n'est pas fait pour ça ; au bord de l'eau, toujours avec un adulte.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, lieux.js, decouverte.js, parents.js, regles.js)
//   construirePont(scene, monde) ; majPont(dt, t, joueurPos) ; pontProche(p) -> null ou { texte, faire } ; ouvrirPont()
//   pontHtml() / pontEcouter() : onglet « Ponts » du carnet (carnetAjouterOnglet, famille « Village et activités »)
//   pontsComplet(partie) : trophée ; pontRetirerObstacles() ; pontEssais() ; pontsLu(partie) : pour la page des parents
// DONNÉES : partie.ponts = { v, ok: { poutre, arc, treillis, suspendu : 1 }, n (traversées réussies), defi (meilleur matériau, 0 = rien),
//   defiOk (0/1), expl: { serrer, poutre, arc, triangles, cables, secu : 1 }, pos: { x, z, a } }. Anciennes parties : tout est créé et vérifié à la lecture.
// Perf (vieux Mac) : 2 rubans plats (eau, berge), 1 maillage fusionné (bois, pierres), 1 étiquette, quelques obstacles retirables.
"use strict";

(function () {
const PIECES_FORME = 5, PIECES_DEFI = 8, PIECES_FICHE = 2, DEFI_MAX = 5, DEFI_MIN = 4, POIDS_MAX = 10;
const SECURITE = "Sur un vrai pont qui n'est pas fait pour jouer : ne saute pas, ne grimpe pas sur les rambardes. Au bord de l'eau, reste toujours avec un adulte.";
const FORMES = ["poutre", "arc", "treillis", "suspendu"];
const NOM_FORME = { poutre: "Pont poutre", arc: "Pont en arc", treillis: "Pont à treillis", suspendu: "Pont suspendu" };
const AIDE_FORME = { poutre: "une planche", arc: "une courbe", treillis: "des triangles", suspendu: "des câbles" };
const MATS = ["carton", "bois", "ficelle"];
const NOM_MAT = { carton: "Carton", bois: "Bois", ficelle: "Ficelle (câbles)" };
// dans ce jeu : combien de poids chaque pont peut porter, et combien de matériau il utilise (nombres inventés pour jouer)
const CAP = { poutre: { carton: 1, bois: 3 }, arc: { carton: 3, bois: 6 }, treillis: { carton: 4, bois: 8 }, suspendu: { ficelle: 7 } };
const COUT = { poutre: { carton: 2, bois: 4 }, arc: { carton: 4, bois: 6 }, treillis: { carton: 6, bois: 9 }, suspendu: { ficelle: 5 } };
const DMAX = { poutre: 19, arc: 8, treillis: 7, suspendu: 12 };   // creux (en pixels du dessin) quand le pont porte tout ce qu'il peut
const HOLD = {
  poutre: "Regarde : le dessus de la planche se serre (flèches rouges : compression) et le dessous s'étire (flèches bleues : traction).",
  arc: "Dans l'arc, la matière est serrée tout le long de la courbe (flèches rouges). L'arc pousse aussi vers l'extérieur sur ses appuis (flèches grises) : il lui faut des rives solides.",
  treillis: "Dans le treillis, les barres du haut sont serrées (rouge), celles du bas sont tirées (bleu), et les barres en biais se partagent le travail : certaines sont serrées, d'autres tirées. Un triangle ne se déforme pas facilement.",
  suspendu: "Les câbles sont tendus (flèches bleues) : ils tirent vers le haut et ils sont attachés solidement aux rives. Les deux tours sont serrées par le poids (rouge).",
};
const SAG = {
  poutre: "Une seule planche plie vite : le dessus se serre trop et le dessous s'étire trop. Un pont plus épais ou une autre forme résiste mieux.",
  arc: "L'arc est fort quand il est serré, mais il y a une limite : ici la matière ne peut pas porter autant de poids.",
  treillis: "Même avec des triangles, la matière a une limite : quand le poids devient trop grand, les barres plient.",
  suspendu: "Les câbles ont une limite : quand le poids devient trop grand pour la ficelle, elle s'allonge trop.",
};
const NOTE_MAT = {
  carton: "Le carton est léger mais il plie facilement.",
  bois: "Le bois est en général plus raide et plus solide que le carton.",
  ficelle: "La ficelle se laisse tirer mais pas pousser : c'est ce qu'il faut pour des câbles.",
};
const PAGES = [
  { id: "serrer", t: "Serrer et tirer", s: "Quand on pose un poids sur un pont, la matière du pont est soit serrée (on dit comprimée), soit tirée (on dit tendue). Dans ce jeu : rouge = compression, la matière se serre ; bleu = traction, la matière s'étire. Dans la vraie vie, on ne voit pas ces forces : on les dessine pour les comprendre." },
  { id: "poutre", t: "Le pont poutre : une planche", s: "Un pont poutre, c'est une planche posée d'une rive à l'autre. Quand elle porte du poids, elle plie un peu vers le bas. Le dessus se raccourcit et se serre (compression), le dessous s'allonge et s'étire (traction). Plus la planche est épaisse, moins elle plie. Et plus le pont est long, plus c'est difficile pour une seule planche." },
  { id: "arc", t: "Le pont en arc", s: "Dans un pont en arc, la forme courbe change le poids en pression qui suit la courbe jusqu'aux appuis : toute la matière est serrée. L'arc pousse aussi sur les côtés, sur ses appuis, donc il lui faut des rives solides. Beaucoup de vieux ponts de pierre sont des arcs, car la pierre résiste très bien quand on la serre." },
  { id: "triangles", t: "Les triangles sont solides", s: "Un triangle ne se déforme pas facilement : pour le changer de forme, il faudrait allonger ou raccourcir l'un de ses côtés. Un carré, lui, peut se pencher et devenir un losange. C'est pourquoi les ponts à treillis sont faits de triangles : les barres se partagent le poids, certaines sont serrées (rouge) et d'autres tirées (bleu)." },
  { id: "cables", t: "Le pont suspendu : des câbles", s: "Dans un pont suspendu, la route est accrochée à de grands câbles. Un câble ne peut que tirer : il est tendu (bleu). Les câbles passent au-dessus de grandes tours, qui sont serrées par le poids (rouge), et ils sont attachés très solidement aux rives. Les vrais câbles sont faits de nombreux fils d'acier très résistants." },
  { id: "secu", t: "Pour de vrai : la sécurité", s: SECURITE + " Pour t'entraîner, avec un adulte, tu peux construire un petit pont avec du carton, des feuilles de papier pliées et des livres, sur une table, et poser dessus de petits objets l'un après l'autre." },
];
const PAGES_ID = PAGES.map(p => p.id);

// ---------- petits outils ----------
function pt_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function pt_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pt_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function pt_fus(g) { pt_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function pt_calme() { return !!pt_sauf(() => typeof mouvementsReduits === "function" && mouvementsReduits()) || !!pt_sauf(() => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }

// ---------- données ----------
function pt_donnees() {
  const p = pt_partie(); if (!p) return null;
  let d = p.ponts;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ponts = {};
  d.v = 1;
  if (!d.ok || typeof d.ok !== "object" || Array.isArray(d.ok)) d.ok = {};
  for (const k of Object.keys(d.ok)) if (FORMES.indexOf(k) < 0 || !d.ok[k]) delete d.ok[k]; else d.ok[k] = 1;
  d.n = entier(d.n, 0, 99999);
  d.defi = entier(d.defi, 0, 99);
  d.defiOk = d.defiOk ? 1 : 0;
  if (!d.expl || typeof d.expl !== "object" || Array.isArray(d.expl)) d.expl = {};
  for (const k of Object.keys(d.expl)) if (PAGES_ID.indexOf(k) < 0 || !d.expl[k]) delete d.expl[k]; else d.expl[k] = 1;
  if (d.pos && !(typeof d.pos === "object" && isFinite(d.pos.x) && isFinite(d.pos.z) && Math.abs(d.pos.x) < 5000 && Math.abs(d.pos.z) < 5000)) delete d.pos;
  if (d.pos && !isFinite(d.pos.a)) d.pos.a = 0;
  return d;
}
function pontsComplet(p) { try { return !!p && !!p.ponts && !!p.ponts.ok && FORMES.every(f => p.ponts.ok[f]); } catch (e) { return false; } }
function pontsLu(p) {
  try { const q = p || pt_partie(), d = q && q.ponts, ok = d && d.ok && typeof d.ok === "object" ? FORMES.filter(f => d.ok[f]).length : 0, ex = d && d.expl && typeof d.expl === "object" ? PAGES_ID.filter(k => d.expl[k]).length : 0; return { formes: ok, fiches: ex, total: PAGES.length, defi: !!(d && d.defiOk) }; } catch (e) { return { formes: 0, fiches: 0, total: PAGES.length, defi: false }; }
}
function pt_donner(n) { const p = pt_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; pt_sauf(() => majEquipe()); pt_sauf(() => sonEffet("piece")); } }
function pt_trophee() {
  let tro = ""; const p = pt_partie();
  pt_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function pt_page(id) {
  const d = pt_donnees(); if (!d || d.expl[id]) return "";
  d.expl[id] = 1; pt_donner(PIECES_FICHE); pt_sauf(() => sauver());
  return "Nouvelle fiche ! (+" + PIECES_FICHE + " pièces)";
}

// ---------- le dessin 2D du pont (SVG) ----------
const X0 = 60, X1 = 340, SP = X1 - X0, YD = 120, YEAU = 188;
const COL_R = "#d6281a", COL_B = "#1f5fd0", COL_G = "#3a3a3a";
function pt_uX(u) { return X0 + SP * u; }
function pt_Y(u, dy) { const c = cl(u, 0, 1); return YD + dy * 4 * c * (1 - c); }
function pt_f(n) { return (Math.round(n * 10) / 10).toString(); }
function pt_fleche(x1, y1, x2, y2, col, t) {
  const sw = 1.8 + 2.2 * t, op = 0.4 + 0.6 * t, m = col === COL_R ? "ptm_r" : col === COL_B ? "ptm_b" : "ptm_g";
  const l = "x1='" + pt_f(x1) + "' y1='" + pt_f(y1) + "' x2='" + pt_f(x2) + "' y2='" + pt_f(y2) + "'";
  return "<line " + l + " stroke='#fff' stroke-width='" + pt_f(sw + 3) + "' stroke-linecap='round' opacity='" + pt_f(op * 0.8) + "'/><line " + l + " stroke='" + col + "' stroke-width='" + pt_f(sw) + "' stroke-linecap='round' opacity='" + pt_f(op) + "' marker-end='url(#" + m + ")'/>";
}
function pt_serre(cx, cy, ang, t, long) {   // deux flèches qui se rapprochent : compression
  const c = Math.cos(ang), s = Math.sin(ang), g = 4, L = long || 24;
  return pt_fleche(cx - c * (g + L), cy - s * (g + L), cx - c * g, cy - s * g, COL_R, t) + pt_fleche(cx + c * (g + L), cy + s * (g + L), cx + c * g, cy + s * g, COL_R, t);
}
function pt_tire(cx, cy, ang, t, long) {   // deux flèches qui s'éloignent : traction
  const c = Math.cos(ang), s = Math.sin(ang), g = 4, L = long || 24;
  return pt_fleche(cx - c * g, cy - s * g, cx - c * (g + L), cy - s * (g + L), COL_B, t) + pt_fleche(cx + c * g, cy + s * g, cx + c * (g + L), cy + s * (g + L), COL_B, t);
}
function pt_coulBois(mat) { return mat === "carton" ? { f: "#dcbf90", s: "#a98650" } : mat === "ficelle" ? { f: "#d8bc78", s: "#9a7a30" } : { f: "#b9803f", s: "#6e4519" }; }

function pt_structure(forme, mat, dy, t) {   // le pont (déformé de dy au milieu) et ses flèches
  const C = pt_coulBois(mat), epais = mat === "carton" ? 7 : 12;
  let s = "", fl = "";
  if (forme === "poutre") {
    const th = mat === "carton" ? 8 : 14, hauts = [], bas = [];
    for (let i = 0; i <= 28; i++) { const u = i / 28, x = pt_uX(u); hauts.push(pt_f(x) + "," + pt_f(pt_Y(u, dy))); bas.unshift(pt_f(x) + "," + pt_f(pt_Y(u, dy) + th)); }
    s += "<polygon points='" + pt_f(X0 - 8) + "," + YD + " " + hauts.join(" ") + " " + pt_f(X1 + 8) + "," + YD + " " + pt_f(X1 + 8) + "," + (YD + th) + " " + bas.join(" ") + " " + pt_f(X0 - 8) + "," + (YD + th) + "' fill='" + C.f + "' stroke='" + C.s + "' stroke-width='2' stroke-linejoin='round'/>";
    if (mat === "carton") s += "<polyline points='" + hauts.map(p => { const q = p.split(","); return q[0] + "," + pt_f(+q[1] + th / 2); }).join(" ") + "' fill='none' stroke='" + C.s + "' stroke-width='1.2' stroke-dasharray='4 3'/>";
    const ym = pt_Y(0.5, dy);
    fl += pt_serre(200, ym + 3.5, 0, t, 34) + pt_tire(200, ym + th - 3.5, 0, t, 34);
    fl += "<text x='200' y='18' text-anchor='middle' font-size='11' fill='#222'>dessus : se serre (rouge) · dessous : s'étire (bleu)</text>";
  } else if (forme === "arc") {
    const Yf = 178, H = 46, arche = u => Yf - (H - dy) * 4 * u * (1 - u), n = 24, pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt_f(pt_uX(i / n)) + "," + pt_f(arche(i / n)));
    const th = mat === "carton" ? 7 : 11, deckTh = 6, yd = u => pt_Y(u, dy * 0.8);
    for (const u of [0.15, 0.3, 0.5, 0.7, 0.85]) s += "<line x1='" + pt_f(pt_uX(u)) + "' y1='" + pt_f(yd(u) + deckTh) + "' x2='" + pt_f(pt_uX(u)) + "' y2='" + pt_f(arche(u)) + "' stroke='" + C.s + "' stroke-width='3'/>";
    const dh = [], db = []; for (let i = 0; i <= n; i++) { const u = i / n; dh.push(pt_f(pt_uX(u)) + "," + pt_f(yd(u))); db.unshift(pt_f(pt_uX(u)) + "," + pt_f(yd(u) + deckTh)); }
    s += "<polygon points='" + dh.join(" ") + " " + db.join(" ") + "' fill='" + C.f + "' stroke='" + C.s + "' stroke-width='2'/>";
    s += "<polyline points='" + pts.join(" ") + "' fill='none' stroke='" + C.s + "' stroke-width='" + (th + 4) + "' stroke-linecap='round' stroke-linejoin='round'/><polyline points='" + pts.join(" ") + "' fill='none' stroke='" + C.f + "' stroke-width='" + th + "' stroke-linecap='round' stroke-linejoin='round'/>";
    for (const u of [0.18, 0.5, 0.82]) {
      const x = pt_uX(u), y = arche(u), e = 0.02, ang = Math.atan2(arche(u + e) - arche(u - e), pt_uX(u + e) - pt_uX(u - e));
      fl += pt_serre(x, y, ang, t, 20);
    }
    fl += pt_fleche(62, Yf - 8, 34, Yf - 8, COL_G, t) + pt_fleche(338, Yf - 8, 366, Yf - 8, COL_G, t);
    fl += "<text x='32' y='" + (Yf + 8) + "' font-size='10' fill='#fff' stroke='#222' stroke-width='.4'>poussée</text><text x='344' y='" + (Yf + 8) + "' font-size='10' fill='#fff' stroke='#222' stroke-width='.4'>poussée</text>";
  } else if (forme === "treillis") {
    const N = 6, haut = 58, ep = mat === "carton" ? 3 : 5, bn = [], tn = [];
    for (let i = 0; i <= N; i++) { const u = i / N; bn.push([pt_uX(u), pt_Y(u, dy)]); }
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; tn.push([pt_uX(u), pt_Y(u, dy) - haut]); }
    const barre = (a, b, col) => {
      const l = "x1='" + pt_f(a[0]) + "' y1='" + pt_f(a[1]) + "' x2='" + pt_f(b[0]) + "' y2='" + pt_f(b[1]) + "'";
      return "<line " + l + " stroke='" + C.s + "' stroke-width='" + (ep + 2) + "' stroke-linecap='round'/><line " + l + " stroke='" + C.f + "' stroke-width='" + ep + "' stroke-linecap='round'/>" + "<line " + l + " stroke='" + col + "' stroke-width='" + pt_f(1 + 2 * t) + "' stroke-linecap='round' opacity='" + pt_f(0.35 + 0.65 * t) + "'/>";
    };
    for (let i = 0; i < N; i++) {
      const g = i < N / 2;   // moitié gauche : la barre qui monte vers le milieu se serre ; moitié droite : l'inverse
      s += barre(bn[i], tn[i], g ? COL_R : COL_B) + barre(tn[i], bn[i + 1], g ? COL_B : COL_R);
      s += barre(bn[i], bn[i + 1], COL_B);
      if (i < N - 1) s += barre(tn[i], tn[i + 1], COL_R);
    }
    const dh = [], db = []; for (let i = 0; i <= 12; i++) { const u = i / 12; dh.push(pt_f(pt_uX(u)) + "," + pt_f(pt_Y(u, dy))); db.unshift(pt_f(pt_uX(u)) + "," + pt_f(pt_Y(u, dy) + 6)); }
    s += "<polygon points='" + dh.join(" ") + " " + db.join(" ") + "' fill='" + C.f + "' stroke='" + C.s + "' stroke-width='2'/>";
    fl += pt_serre(200, pt_Y(0.5, dy) - haut - 9, 0, t, 26) + pt_tire(200, pt_Y(0.5, dy) + 13, 0, t, 26);
  } else {   // suspendu
    const tx = [pt_uX(0.2), pt_uX(0.8)], ty = 44, dec = u => pt_Y(u, dy), cab = x => { const v = (x - tx[0]) / (tx[1] - tx[0]); return ty + (30 + dy * 0.4) * 4 * v * (1 - v); };
    const cp = []; for (let i = 0; i <= 20; i++) { const x = tx[0] + (tx[1] - tx[0]) * i / 20; cp.push(pt_f(x) + "," + pt_f(cab(x))); }
    const ligne = (a, b, col, w) => "<line x1='" + pt_f(a[0]) + "' y1='" + pt_f(a[1]) + "' x2='" + pt_f(b[0]) + "' y2='" + pt_f(b[1]) + "' stroke='" + col + "' stroke-width='" + w + "'/>";
    for (const x of tx) s += "<rect x='" + (x - 5) + "' y='" + ty + "' width='10' height='" + (YD + 4 - ty) + "' rx='2' fill='#9a8a74' stroke='#5a4a38' stroke-width='2'/>";
    const st = "stroke='" + C.s + "' fill='none' stroke-width='3' stroke-linecap='round'";
    s += "<line x1='" + tx[0] + "' y1='" + ty + "' x2='" + (X0 - 4) + "' y2='" + (YD + 6) + "' " + st + "/><line x1='" + tx[1] + "' y1='" + ty + "' x2='" + (X1 + 4) + "' y2='" + (YD + 6) + "' " + st + "/><polyline points='" + cp.join(" ") + "' " + st + "/>";
    for (let x = tx[0] + 12; x < tx[1] - 6; x += 14) { const u = (x - X0) / SP; s += ligne([x, cab(x)], [x, dec(u)], C.s, 1.6); }
    s += "<polyline points='" + cp.join(" ") + "' fill='none' stroke='" + COL_B + "' stroke-width='" + pt_f(1 + 2 * t) + "' opacity='" + pt_f(0.35 + 0.65 * t) + "'/>";
    s += "<line x1='" + tx[0] + "' y1='" + ty + "' x2='" + (X0 - 4) + "' y2='" + (YD + 6) + "' stroke='" + COL_B + "' stroke-width='" + pt_f(1 + 2 * t) + "' opacity='" + pt_f(0.35 + 0.65 * t) + "'/><line x1='" + tx[1] + "' y1='" + ty + "' x2='" + (X1 + 4) + "' y2='" + (YD + 6) + "' stroke='" + COL_B + "' stroke-width='" + pt_f(1 + 2 * t) + "' opacity='" + pt_f(0.35 + 0.65 * t) + "'/>";
    const dh = [], db = []; for (let i = 0; i <= 20; i++) { const u = i / 20; dh.push(pt_f(pt_uX(u)) + "," + pt_f(dec(u))); db.unshift(pt_f(pt_uX(u)) + "," + pt_f(dec(u) + 7)); }
    s += "<polygon points='" + dh.join(" ") + " " + db.join(" ") + "' fill='" + pt_coulBois("bois").f + "' stroke='" + pt_coulBois("bois").s + "' stroke-width='2'/>";
    fl += pt_tire(200, cab(200) - 8, 0, t, 24);
    fl += pt_fleche(tx[0] - 4, ty + 10, tx[0] - 28, ty + 4, COL_B, t) + pt_fleche(tx[1] + 4, ty + 10, tx[1] + 28, ty + 4, COL_B, t);
    for (const x of tx) fl += pt_fleche(x, ty - 2 + 2, x, ty + 24, COL_R, t) + pt_fleche(x, YD - 26, x, YD - 4, COL_R, t);
  }
  return { s, fl };
}
function pt_voiture(u, dy, forme, w) {   // la petite voiture-jouet (et ses sacs), posée sur le pont
  const x = pt_uX(u), y = forme === "arc" ? pt_Y(u, dy * 0.8) : pt_Y(u, dy), e = 0.02;
  const y2 = forme === "arc" ? pt_Y(u + e, dy * 0.8) : pt_Y(u + e, dy), y1 = forme === "arc" ? pt_Y(u - e, dy * 0.8) : pt_Y(u - e, dy);
  const ang = (u > 0 && u < 1) ? Math.atan2(y2 - y1, pt_uX(u + e) - pt_uX(u - e)) * 180 / Math.PI : 0;
  let g = "<g transform='translate(" + pt_f(x) + " " + pt_f(y) + ") rotate(" + pt_f(ang) + ")'>";
  for (let i = 0; i < w; i++) { const c = i % 2, r = Math.floor(i / 2); g += "<rect x='" + pt_f(-21 + c * 13.5) + "' y='" + (-14 - (r + 1) * 8.5) + "' width='13' height='8.5' rx='3' fill='#8d99a6' stroke='#4a5560' stroke-width='1.2'/>"; }
  g += "<rect x='-22' y='-14' width='44' height='9' rx='3' fill='#e0534a' stroke='#8a2a22' stroke-width='1.5'/><path d='M8 -14 L11 -22 L21 -22 L22 -14z' fill='#bfe3f5' stroke='#8a2a22' stroke-width='1.5'/>";
  g += "<circle cx='-12' cy='-5' r='5' fill='#333'/><circle cx='12' cy='-5' r='5' fill='#333'/><circle cx='-12' cy='-5' r='1.6' fill='#bbb'/><circle cx='12' cy='-5' r='1.6' fill='#bbb'/></g>";
  return g;
}
function pt_svg(forme, mat, dy, w, u, t, descr) {
  let s = "<svg class='pt_dessin' viewBox='0 0 400 240' role='img' aria-label='" + esc(descr || "Un pont au-dessus d'un ruisseau") + "' xmlns='http://www.w3.org/2000/svg'>";
  s += "<defs>" + [["ptm_r", COL_R], ["ptm_b", COL_B], ["ptm_g", COL_G]].map(m => "<marker id='" + m[0] + "' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='8' markerHeight='8' markerUnits='userSpaceOnUse' orient='auto'><path d='M0 0L10 5L0 10z' fill='" + m[1] + "'/></marker>").join("") + "</defs>";
  s += "<rect width='400' height='240' fill='#e6f3fb'/><rect x='0' y='" + (YD + 30) + "' width='400' height='" + (240 - YD - 30) + "' fill='#e6f3fb'/>";
  s += "<rect x='" + X0 + "' y='" + YEAU + "' width='" + SP + "' height='" + (240 - YEAU) + "' fill='#79b5e0'/><path class='pt_vague' d='M" + (X0 + 6) + " " + (YEAU + 12) + " q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0' fill='none' stroke='#fff' stroke-width='2' opacity='.7'/><path class='pt_vague' d='M" + (X0 + 16) + " " + (YEAU + 30) + " q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0' fill='none' stroke='#fff' stroke-width='2' opacity='.5'/>";
  s += "<rect x='0' y='" + YD + "' width='" + X0 + "' height='" + (240 - YD) + "' fill='#9a7a52'/><rect x='" + X1 + "' y='" + YD + "' width='" + (400 - X1) + "' height='" + (240 - YD) + "' fill='#9a7a52'/><rect x='0' y='" + YD + "' width='" + X0 + "' height='7' fill='#6fae4e'/><rect x='" + X1 + "' y='" + YD + "' width='" + (400 - X1) + "' height='7' fill='#6fae4e'/>";
  const st = pt_structure(forme, mat, dy, t);
  s += st.s + st.fl + pt_voiture(u, dy, forme, w);
  return s + "</svg>";
}

// ---------- géométries et matériaux partagés (monde 3D) ----------
const MA = {}, GE = {};
function pt_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function pt_geo(k, f) { return GE[k] || (GE[k] = f()); }
function pt_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function pt_boite(w, h, d, c, x, y, z) { return pt_mesh(pt_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), pt_mat(c), x, y, z); }
function pt_pierre(r, c, x, y, z) { return pt_mesh(pt_geo("p" + r, () => new THREE.DodecahedronGeometry(r, 0)), pt_mat(c), x, y, z); }
function pt_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,247,226,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#a0602a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2410"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.4, (w || 2.4) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const AV = new THREE.Vector3();
function pt_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(AV);
    const dd = camera.position.distanceTo(AV);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 50;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, spot: null };
const LONG = 20, LARG = 1.3;   // le ruisseau : 20 m de long, 2,6 m de large au plus

function pt_locale(x, z, a, lx, lz) { return { x: x + lx * Math.cos(a) + lz * Math.sin(a), z: z - lx * Math.sin(a) + lz * Math.cos(a) }; }
function pt_raison(x, z, a) {   // "" si la place est libre, sinon pourquoi elle ne l'est pas
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 14 || Math.abs(z) > m.taille - 14) return "bord";
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 8) return "depart";
  const h0 = pt_sol(x, z);
  for (let lx = -LONG / 2 - 1; lx <= LONG / 2 + 1; lx += 2.5) for (const lz of [-3.2, 0, 3.2]) {
    const q = pt_locale(x, z, a, lx, lz);
    try { if (m.dansLEau(q.x, q.z) || m.dansLEau(q.x + 1.5, q.z) || m.dansLEau(q.x - 1.5, q.z) || m.dansLEau(q.x, q.z + 1.5) || m.dansLEau(q.x, q.z - 1.5)) return "eau"; } catch (e) { /* garde */ }
    if (Math.abs(pt_sol(q.x, q.z) - h0) > 0.45) return "pente";
    for (const o of m.obstacles || []) { if (ME.obs.indexOf(o) >= 0) continue; const rr = (o.r || 1) + 1.6; if ((q.x - o.x) * (q.x - o.x) + (q.z - o.z) * (q.z - o.z) < rr * rr) return "obstacle " + (o.r || 1) + " en " + Math.round(o.x) + "," + Math.round(o.z); }
  }
  return "";
}
function pt_libre(x, z, a) { return pt_raison(x, z, a) === ""; }
function pt_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  pt_sauf(() => ajoute(potagerEssais().pos)); pt_sauf(() => ajoute(pepiniereEssais().table));
  pt_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  pt_sauf(() => ajoute(fetesEssais().spot)); pt_sauf(() => ajoute(feucampEssais().pos)); pt_sauf(() => ajoute(etatRefuge().centre));
  pt_sauf(() => ajoute(fermeEssais().pos)); pt_sauf(() => ajoute(meteoEssais().pos)); pt_sauf(() => ajoute(nocturneEssais().pos)); pt_sauf(() => ajoute(solEssais().c));
  pt_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  pt_sauf(() => ajoute(mareEssais().pos));
  pt_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.moulin); ajoute(e.lampes); });
  pt_sauf(() => ajoute(atelierEssais().centre)); pt_sauf(() => ajoute(arbreEssais().pos));
  pt_sauf(() => { const b = biblioEssais(); ajoute(b.pos); ajoute(b.centre); });
  pt_sauf(() => ajoute(comptageEssais().spots)); pt_sauf(() => ajoute(cadranEssais().spot));
  pt_sauf(() => ajoute(museePorte()));
  return L;
}
function pt_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const d = pt_donnees();
  if (d && d.pos && pt_libre(d.pos.x, d.pos.z, d.pos.a)) return { x: d.pos.x, z: d.pos.z, a: d.pos.a, vil };   // même place après rechargement
  const autres = pt_autresLieux();
  for (const [r0, r1, ecart] of [[22, 60, 14], [18, 76, 10], [14, 90, 7]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const b = (k / 24) * 6.283 + r * 0.31 + 2.1, x = vil.x + Math.cos(b) * r, z = vil.z + Math.sin(b) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart + 6)) continue;
      for (let j = 0; j < 4; j++) { const a = b + 1.5708 + j * 0.785; if (pt_libre(x, z, a)) return { x, z, a, vil }; }
    }
  }
  return { x: vil.x + 24, z: vil.z - 24, a: 0, vil };
}

// ---------- construction ----------
function pt_ruban(g, largeur, y, couleur, dy0) {   // un ruban plat qui suit le sol, large au milieu et fin aux deux bouts
  const n = 18, pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, lx = -LONG / 2 + LONG * t, hw = Math.max(0.08, largeur * Math.pow(Math.sin(Math.PI * t), 0.55));
    for (const sg of [-1, 1]) { const q = pt_locale(g.position.x, g.position.z, g.rotation.y, lx, sg * hw); pos.push(lx, pt_sol(q.x, q.z) - g.position.y + y + dy0, sg * hw); }
  }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const o = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: couleur, side: THREE.DoubleSide })); o.frustumCulled = false;
  return o;
}
function pt_construire() {
  const b = pt_place(ME.monde), y0 = pt_sol(b.x, b.z);
  const d = pt_donnees(); if (d) d.pos = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, a: Math.round(b.a * 1000) / 1000 };
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z); g.rotation.y = b.a;
  g.add(pt_ruban(g, LARG + 0.4, 0.03, 0x8c7b5c, 0));    // la berge (terre et cailloux)
  g.add(pt_ruban(g, LARG, 0.06, 0x4a9fd4, 0));          // l'eau du ruisseau, peu profonde
  const fix = new THREE.Group();
  for (let i = 0; i < 16; i++) {   // des cailloux le long des berges
    const lx = -8 + i * 1.05 + ((i * 7) % 5) * 0.08, hw = (LARG + 0.5) * Math.pow(Math.sin(Math.PI * (lx + LONG / 2) / LONG), 0.55), sg = i % 2 ? 1 : -1;
    if (Math.abs(lx) < 2.4) continue;
    fix.add(pt_pierre(0.1 + (i % 3) * 0.05, i % 2 ? 0x8a8a84 : 0x9c978a, lx, 0.06, sg * hw));
  }
  // le petit pont de bois : planches, deux poutres dessous, garde-fous
  for (let i = 0; i < 12; i++) fix.add(pt_boite(1.9, 0.07, 0.3, i % 2 ? 0xa8763a : 0xb9843f, 0, 0.17, -1.95 + i * 0.355));
  for (const sx of [-0.6, 0.6]) fix.add(pt_boite(0.16, 0.14, 4.4, 0x7a5028, sx, 0.08, 0));
  for (const sx of [-0.88, 0.88]) {
    for (const z of [-2, -1, 0, 1, 2]) fix.add(pt_boite(0.1, 0.8, 0.1, 0x7a5028, sx, 0.5, z));
    fix.add(pt_boite(0.08, 0.08, 4.1, 0x8a5e30, sx, 0.88, 0)); fix.add(pt_boite(0.06, 0.06, 4.1, 0x8a5e30, sx, 0.5, 0));
  }
  for (const sz of [-2.35, 2.35]) fix.add(pt_boite(1.9, 0.1, 0.5, 0x9c7a50, 0, 0.05, sz));
  pt_fus(fix); g.add(fix);
  const et = pt_etiquette("Les ponts du ruisseau", 2.9); et.position.set(0, 1.9, 0); g.add(et);
  ME.groupe.add(g);
  ME.spot = { x: b.x, z: b.z, y: y0, a: b.a, g };
  // obstacles : le ruisseau (on ne marche pas dans l'eau) et les garde-fous du pont ; le passage reste libre sur le pont
  const liste = [];
  const cercle = (lx, lz, r) => { const q = pt_locale(b.x, b.z, b.a, lx, lz); liste.push({ x: q.x, z: q.z, r }); };
  for (const sg of [-1, 1]) {
    for (const lx of [1.3, 2.7, 4.1, 5.5, 6.9, 8.3, 9.4]) cercle(sg * lx, 0, lx < 6 ? 0.72 : 0.5);
    for (const lz of [-1.9, -0.65, 0.65, 1.9]) cercle(sg * 0.88, lz, 0.3);
  }
  const L = ME.monde.obstacles, n = L.length;
  pt_sauf(() => { ME.monde.ajouterObstacles(liste); for (let i = n; i < L.length; i++) ME.obs.push(L[i]); });
}
function pt_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  pt_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function pt_noterPlace() {   // la partie peut naître après la construction du monde : on y note la place réelle (pour la retrouver après rechargement)
  const s = ME.spot, d = s ? pt_donnees() : null;
  if (d && (!d.pos || Math.abs(d.pos.x - s.x) > 0.2 || Math.abs(d.pos.z - s.z) > 0.2)) d.pos = { x: Math.round(s.x * 10) / 10, z: Math.round(s.z * 10) / 10, a: Math.round(s.a * 1000) / 1000 };
}
function pt_proche(p) {
  const s = ME.spot; if (!s || !p) return false;
  return Math.hypot(p.x - s.x, p.z - s.z) < 5.4;
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre", jeton = 0;
function pt_css_() {
  if (document.getElementById("pt_css")) return;
  const s = document.createElement("style"); s.id = "pt_css";
  s.textContent =
    "#pt_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,8,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#pt_boite{background:#f6fafd;color:#1c2a36;border-radius:16px;border:6px solid #3a7ab8;padding:16px;width:100%;max-width:680px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#pt_boite h2{margin:0 0 8px;text-align:center}.pt_p{margin:6px 0;line-height:1.45}.pt_dom{background:#fff;border-left:6px solid #3a7ab8;border-radius:8px;padding:8px 10px;margin:8px 0;line-height:1.45}" +
    ".pt_dom.pt_no{border-left-color:#c07a00;background:#fff4dc}.pt_dom.pt_oui{border-left-color:#2a8a4a;background:#effaf0}" +
    ".pt_s{font-size:.88em;opacity:.9;margin-top:2px}.pt_ok{color:#1f6a2a;font-weight:700}.pt_c{text-align:center}.pt_dessin{display:block;max-width:100%;width:100%;height:auto;max-height:34vh;border-radius:12px;border:3px solid #3a7ab8;box-sizing:border-box;background:#e6f3fb}" +
    ".pt_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px;position:sticky;bottom:-12px;background:#f6fafd;padding:8px 0;z-index:2;max-height:42dvh;overflow:auto}.pt_nav>button:last-child{position:sticky;bottom:0;z-index:3}.pt_grp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:8px 0}.pt_grp3{grid-template-columns:repeat(3,minmax(0,1fr))}" +
    ".pt_poids{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:8px 0}.pt_poids b{min-width:5.5em;text-align:center}" +
    ".pt_b{min-width:0;overflow-wrap:anywhere;font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 12px;min-height:48px;cursor:pointer;background:#d9e8f5;color:#12304a;text-align:center}" +
    ".pt_b small{display:block;font-weight:400;font-size:.8em}.pt_b.pt_v{background:#2f6aa8;color:#fff}.pt_b.pt_g{background:#6d7a86;color:#fff}.pt_b.pt_go{background:#1f7a3a;color:#fff}.pt_b[disabled]{opacity:.45;cursor:default}.pt_b:focus{outline:3px solid #e08a00}" +
    ".pt_b[aria-pressed=true]{background:#2f6aa8;color:#fff;box-shadow:inset 0 0 0 3px #fff}" +
    ".pt_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.pt_pt i{width:12px;height:12px;border-radius:50%;background:#cbdbe8}.pt_pt i.on{background:#2f6aa8}" +
    ".pt_leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.88em;margin:6px 0}.pt_leg span{display:inline-flex;align-items:center;gap:4px}.pt_leg svg{width:34px;height:12px}" +
    "@keyframes pt_onde{0%,100%{transform:translateX(0)}50%{transform:translateX(8px)}}.pt_vague{animation:pt_onde 3.2s ease-in-out infinite}" +
    ".pt_calme .pt_vague{animation:none}@media (prefers-reduced-motion:reduce){.pt_vague{animation:none}}" +
    "@media (max-height:800px){.pt_dessin{max-height:25vh}}" +
    "@media (max-width:560px){#pt_boite{padding:12px}.pt_grp{grid-template-columns:repeat(2,minmax(0,1fr))}.pt_grp3{grid-template-columns:repeat(3,minmax(0,1fr))}}";
  document.head.appendChild(s);
}
function pt_touches() { try { return touches; } catch (e) { return {}; } }
function pt_fermer() {
  if (!fond) return;
  jeton++; window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false; S = null;
  pt_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function pt_fenetre(titre, html, boutons, texteVoix, touchesF) {
  pt_css_(); jeton++;
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  pt_sauf(() => { for (const k in pt_touches()) pt_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "pt_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "pt_boite"; if (pt_calme()) b.className = "pt_calme"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "pt_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "pt_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "pt_b pt_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "pont" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "pt_b pt_g"; fer.id = "pt_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", pt_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pt_fermer(); }
    else if (touchesF && touchesF[e.key]) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
  return b;
}
function pt_parler(txt) { pt_sauf(() => { if (typeof VOIX !== "undefined") { VOIX.arreter(); VOIX.lire(txt, { origine: "pont" }); } }); }

// ---------- l'accueil ----------
function pt_ouvrir(message) {
  const d = pt_donnees(); if (!d) return;
  S = null;
  const lu = pontsLu(pt_partie());
  let h = "";
  if (message) h += "<p class='pt_p pt_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='pt_dom pt_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='pt_p'>Un petit ruisseau, une voiture-jouet : construis un pont, pose des poids un par un et regarde comment le pont plie. Il y a quatre formes : la poutre (une planche), l'arc (une courbe), le treillis (des triangles) et le pont suspendu (des câbles).</p>";
  h += "<ul class='pt_p' aria-label='Les ponts réussis'>" + FORMES.map(f => "<li>" + esc(NOM_FORME[f]) + " : " + (d.ok[f] ? "<b>réussi ✔</b>" : "à essayer") + "</li>").join("") + "</ul>";
  h += "<p class='pt_p'>Formes réussies : <b>" + lu.formes + " sur 4</b> · Fiches lues : <b>" + lu.fiches + " sur " + PAGES.length + "</b> · Défi des 3 poids : " + (d.defi ? "<b>" + d.defi + " unités</b> de matériau" + (d.defiOk ? " ✔" : "") : "pas encore fait") + (pontsComplet(pt_partie()) ? " · 🏆 Ponts du ruisseau" : "") + "</p>";
  h += "<p class='pt_p pt_s'>Les chiffres de l'atelier sont inventés pour jouer : les vrais ponts se calculent avec des mesures et de la science.</p>";
  const b = [{ t: "Construire un pont", cl: "pt_v", f: () => pt_atelier(false) }, { t: "Défi : 3 poids", f: () => pt_atelier(true) }, { t: "Comment ça marche ?", f: () => pt_expliquer(0) }, { t: "Voir le carnet", cl: "pt_g", f: () => pt_versCarnet() }];
  pt_fenetre("Atelier des ponts", h, b, (message || "") + " Atelier des ponts. " + SECURITE + " Un petit ruisseau, une voiture-jouet : construis un pont, pose des poids un par un et regarde comment le pont plie.", { "1": () => pt_atelier(false) });
}
function pt_versCarnet() {
  pt_fermer(); pt_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "pont"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function pt_expliquer(i) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  const rec = pt_page(P.id);
  let h = "<div class='pt_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='pt_dom" + (P.id === "secu" ? " pt_no" : "") + "'><b>" + esc(P.t) + "</b><p class='pt_p'>" + esc(P.s) + "</p></div>";
  const dem = { poutre: ["poutre", "bois", 14, 2], arc: ["arc", "bois", 5, 3], triangles: ["treillis", "bois", 5, 4], cables: ["suspendu", "ficelle", 8, 5] }[P.id];
  if (dem) h += "<div class='pt_c'>" + pt_svg(dem[0], dem[1], dem[2], 0, 0.5, 0.8, "Dessin du " + NOM_FORME[dem[0]].toLowerCase() + " avec les forces : rouge pour la compression, bleu pour la traction") + "</div>";
  if (P.id === "serrer") h += pt_legende();
  if (rec) h += "<p class='pt_p pt_ok' role='status'>" + esc(rec) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "pt_g", f: () => pt_expliquer(i - 1) });
  b.push(dernier ? { t: "Terminé", cl: "pt_v", f: () => pt_ouvrir() } : { t: "Suivant", cl: "pt_v", f: () => pt_expliquer(i + 1) });
  pt_fenetre("Les ponts : " + (i + 1) + " sur " + PAGES.length, h, b, P.t + ". " + P.s + " " + rec, { "1": () => (dernier ? pt_ouvrir() : pt_expliquer(i + 1)) });
}
function pt_legende() {
  const ar = (col, m, d) => "<svg viewBox='0 0 34 12' aria-hidden='true'><path d='" + d + "' stroke='" + col + "' stroke-width='3' fill='none'/><path d='" + m + "' fill='" + col + "'/></svg>";
  return "<div class='pt_leg' role='group' aria-label='Légende des flèches'><span>" + ar(COL_R, "M12 6 L6 2 V10z M22 6 L28 2 V10z", "M1 6H6 M33 6H28") + " <b>Rouge</b> : compression (ça se serre)</span><span>" + ar(COL_B, "M2 6 L8 2 V10z M32 6 L26 2 V10z", "M8 6H14 M26 6H20") + " <b>Bleu</b> : traction (ça s'étire)</span><span>" + ar(COL_G, "M30 6 L24 2 V10z", "M6 6H25") + " <b>Gris</b> : poussée sur les appuis</span></div>";
}
function ouvrirPont() { if (ME.pret && pt_partie()) pt_ouvrir(); }

// ---------- l'atelier : le dessin qui plie ----------
let S = null;   // { forme, mat, w, dy, u, t, defi, busy, croise }
function pt_matsOk(f) { return Object.keys(CAP[f]); }
function pt_cap(s) { return CAP[s.forme][s.mat] || 0; }
function pt_dyCible(s) {
  const cap = pt_cap(s) || 1, D = DMAX[s.forme];
  if (!s.surPont) return D * 0.06;
  if (s.w <= cap) return D * (0.08 + 0.92 * Math.pow(s.w / cap, 1.1));
  return D * (1 + 0.55 * Math.min(1, (s.w - cap) / Math.max(2, cap)));
}
function pt_trop(s) { return s.w > pt_cap(s); }
function pt_texte(s) {
  const cap = pt_cap(s), n = s.w;
  if (s.fin) return s.fin;
  if (!s.surPont) return "La voiture est de l'autre côté. Le pont se redresse : il ne porte plus rien. Tu peux la ramener au milieu pour recommencer.";
  if (n === 0) return "Le pont est vide : il plie à peine, il porte juste son propre poids. Pose des poids sur la voiture, un par un." + (s.defi ? " (Pour le défi, il en faut 3.)" : "");
  if (n > cap) return "Trop de poids : le pont s'affaisse doucement. Il plie beaucoup, mais rien ne casse et personne ne tombe. La voiture reste au milieu. " + SAG[s.forme] + " " + NOTE_MAT[s.mat] + " Retire un poids et le pont se redresse.";
  return "Il y a " + n + " poids sur la voiture. Le pont plie un peu, mais il tient. " + HOLD[s.forme];
}
function pt_descr(s) { return NOM_FORME[s.forme] + " en " + (s.mat === "ficelle" ? "ficelle et bois" : s.mat) + (s.surPont ? " avec " + s.w + " poids sur la voiture : " + (pt_trop(s) ? "il s'affaisse doucement" : s.w ? "il plie un peu et il tient" : "il est vide") : " : la voiture est de l'autre côté"); }
function pt_tween(de, a, ms, f, fin) {
  const j = jeton;
  if (pt_calme() || ms <= 0) { f(a); if (fin) fin(); return; }
  const t0 = performance.now();
  const pas = now => {
    if (j !== jeton || !fond) return;
    const k = cl((now - t0) / ms, 0, 1), e = k * k * (3 - 2 * k);
    f(de + (a - de) * e);
    if (k < 1) requestAnimationFrame(pas); else if (fin) fin();
  };
  requestAnimationFrame(pas);
}
function pt_dessiner() {
  const s = S, el = document.getElementById("pt_scene"); if (!s || !el) return;
  el.innerHTML = pt_svg(s.forme, s.mat, s.dy, s.w, s.u, s.surPont ? cl(s.w / Math.max(1, pt_cap(s)), 0.12, 1) : 0.1, pt_descr(s));
}
function pt_majBoutons() {
  const s = S, b = document.getElementById("pt_boite"); if (!s || !b) return;
  b.querySelectorAll("[data-forme]").forEach(x => x.setAttribute("aria-pressed", x.dataset.forme === s.forme ? "true" : "false"));
  b.querySelectorAll("[data-mat]").forEach(x => { const ok = pt_matsOk(s.forme).indexOf(x.dataset.mat) >= 0; x.disabled = !ok || s.busy; x.setAttribute("aria-pressed", x.dataset.mat === s.mat ? "true" : "false"); });
  b.querySelectorAll("[data-forme]").forEach(x => { x.disabled = s.busy; });
  const mo = b.querySelector("[data-w='-1']"), pl = b.querySelector("[data-w='1']"), go = document.getElementById("pt_go"), wn = document.getElementById("pt_wn");
  if (mo) mo.disabled = s.busy || s.defi || !s.surPont || s.w <= 0;
  if (pl) pl.disabled = s.busy || s.defi || !s.surPont || s.w >= POIDS_MAX;
  if (wn) wn.textContent = s.w + " poids";
  if (go) { go.textContent = !s.surPont ? "Ramener la voiture au milieu" : "Faire rouler la voiture"; go.disabled = s.busy || (s.surPont && pt_trop(s)); }
  const cout = document.getElementById("pt_cout"); if (cout) cout.textContent = "Matériau utilisé par ce pont : " + COUT[s.forme][s.mat] + " unités (nombres inventés pour jouer)";
  const msg = document.getElementById("pt_msg");
  if (msg) { msg.textContent = pt_texte(s); msg.className = "pt_dom " + (s.fin ? "pt_oui" : (s.surPont && pt_trop(s)) ? "pt_no" : ""); }
}
function pt_actualiser(anim) {
  const s = S; if (!s) return;
  const cible = pt_dyCible(s);
  s.cible = cible;
  if (anim && Math.abs(cible - s.dy) > 0.2) { const de = s.dy; pt_tween(de, cible, 450, v => { s.dy = v; pt_dessiner(); }, () => { s.dy = cible; pt_dessiner(); }); }
  else { s.dy = cible; pt_dessiner(); }
  pt_majBoutons();
}
function pt_atelier(defi) {
  const premier = !S;
  S = { forme: "poutre", mat: "bois", w: defi ? 3 : 0, dy: 0, u: 0.5, defi: !!defi, busy: false, surPont: true, fin: "" };
  S.dy = pt_dyCible(S);
  pt_construireFenetre();
  if (defi) pt_sauf(() => pt_parler("Défi : fais passer 3 poids avec le moins de matériau possible."));
}
function pt_construireFenetre() {
  const s = S;
  let h = "";
  if (s.defi) h += "<p class='pt_dom'><b>Défi :</b> fais passer <b>3 poids</b> avec le moins de matériau possible. Essaie plusieurs formes et plusieurs matériaux ! (Sous le dessin, tu vois ce que coûte chaque pont.)</p>";
  h += "<div id='pt_scene'></div>";
  h += "<p class='pt_p pt_s' id='pt_cout'></p><div id='pt_msg' class='pt_dom' role='status' aria-live='polite'></div>";
  h += "<div class='pt_grp' role='group' aria-label='Forme du pont'>" + FORMES.map((f, k) => "<button type='button' class='pt_b' data-forme='" + f + "' aria-pressed='false' aria-label='" + NOM_FORME[f] + " : " + AIDE_FORME[f] + " (touche " + (k + 1) + ")'>" + NOM_FORME[f] + "<small>" + AIDE_FORME[f] + "</small></button>").join("") + "</div>";
  h += "<div class='pt_grp pt_grp3' role='group' aria-label='Matériau'>" + MATS.map(m => "<button type='button' class='pt_b' data-mat='" + m + "' aria-pressed='false'>" + NOM_MAT[m] + "</button>").join("") + "</div>";
  if (!s.defi) h += "<div class='pt_poids' role='group' aria-label='Poids sur la voiture'><button type='button' class='pt_b' data-w='-1' aria-label='Retirer un poids (touche moins)'>− Retirer un poids</button><b id='pt_wn' aria-live='polite'>0 poids</b><button type='button' class='pt_b pt_v' data-w='1' aria-label='Poser un poids (touche plus)'>+ Poser un poids</button><button type='button' class='pt_b pt_go' id='pt_go'>Faire rouler la voiture</button></div>";
  else h += "<div class='pt_poids'><b id='pt_wn'>3 poids</b> sur la voiture<button type='button' class='pt_b pt_go' id='pt_go'>Faire rouler la voiture</button></div>";
  h += pt_legende();
  const tch = { "1": () => pt_forme("poutre"), "2": () => pt_forme("arc"), "3": () => pt_forme("treillis"), "4": () => pt_forme("suspendu"), "+": () => pt_poids(1), "=": () => pt_poids(1), "-": () => pt_poids(-1), "_": () => pt_poids(-1) };
  const b = pt_fenetre(s.defi ? "Atelier des ponts : le défi" : "Atelier des ponts", h, [{ t: "Retour", cl: "pt_g", f: () => pt_ouvrir() }], "Atelier des ponts. Choisis une forme de pont et un matériau, pose des poids sur la voiture un par un, puis fais-la rouler. Rouge : compression. Bleu : traction.", tch);
  b.querySelectorAll("[data-forme]").forEach(x => x.addEventListener("click", () => pt_forme(x.dataset.forme)));
  b.querySelectorAll("[data-mat]").forEach(x => x.addEventListener("click", () => pt_materiau(x.dataset.mat)));
  b.querySelectorAll("[data-w]").forEach(x => x.addEventListener("click", () => pt_poids(+x.dataset.w)));
  document.getElementById("pt_go").addEventListener("click", pt_rouler);
  pt_actualiser(false);
}
function pt_forme(f) {
  const s = S; if (!s || s.busy || FORMES.indexOf(f) < 0) return;
  s.forme = f; s.fin = "";
  if (pt_matsOk(f).indexOf(s.mat) < 0) s.mat = f === "suspendu" ? "ficelle" : "bois";
  s.surPont = true; s.u = 0.5;
  pt_actualiser(true);
}
function pt_materiau(m) {
  const s = S; if (!s || s.busy || pt_matsOk(s.forme).indexOf(m) < 0) return;
  s.mat = m; s.fin = ""; s.surPont = true; s.u = 0.5;
  pt_actualiser(true);
}
function pt_poids(n) {
  const s = S; if (!s || s.busy || s.defi || !s.surPont) return;
  const w = cl(s.w + n, 0, POIDS_MAX); if (w === s.w) return;
  s.w = w; s.fin = "";
  pt_sauf(() => sonEffet(n > 0 ? "clic" : "pas"));
  pt_actualiser(true);
  if (pt_trop(s) && n > 0) pt_parler("Trop de poids : le pont s'affaisse doucement. Rien ne casse. Retire un poids.");
}
function pt_rouler() {
  const s = S; if (!s || s.busy) return;
  if (!s.surPont) { s.surPont = true; s.fin = ""; pt_tween(s.u, 0.5, 700, v => { s.u = v; pt_dessiner(); }, () => { s.u = 0.5; pt_actualiser(true); }); pt_majBoutons(); return; }
  if (pt_trop(s)) return;
  s.busy = true; s.fin = ""; pt_majBoutons();
  pt_tween(0.5, 1.12, 1800, v => { s.u = v; if (v > 1 && s.surPont) { s.surPont = false; s.dy = pt_dyCible(s); } pt_dessiner(); }, () => { s.busy = false; s.u = 1.12; s.surPont = false; pt_reussi(); });
}
function pt_reussi() {
  const s = S, d = pt_donnees(); if (!s || !d) return;
  const f = s.forme, cout = COUT[f][s.mat];
  d.n = Math.min(99999, d.n + 1);
  let msg = "La voiture est passée de l'autre côté ! ", rec = "";
  if (s.w >= 2) {
    if (!d.ok[f]) { d.ok[f] = 1; pt_donner(PIECES_FORME); rec += " (+" + PIECES_FORME + " pièces pour le " + NOM_FORME[f].toLowerCase() + ")"; pt_sauf(() => ajouterAuJournal("J'ai fait passer une voiture-jouet sur un " + NOM_FORME[f].toLowerCase() + " à l'atelier des ponts.")); }
    msg += HOLD[f] + " " + NOTE_MAT[s.mat];
  } else msg += "Elle ne portait presque rien : pour que ce pont compte comme réussi, pose au moins 2 poids sur la voiture.";
  if (s.defi && s.w === 3) {
    if (!d.defi || cout < d.defi) d.defi = cout;
    msg += " Défi : 3 poids avec " + cout + " unités de matériau.";
    if (cout <= DEFI_MAX) {
      if (!d.defiOk) { d.defiOk = 1; pt_donner(PIECES_DEFI); rec += " (+" + PIECES_DEFI + " pièces pour le défi)"; }
      msg += cout <= DEFI_MIN ? " Bravo, c'est le plus petit pont possible ici !" : " Bravo ! Peux-tu faire encore plus petit ? Dans l'atelier, il existe des ponts qui n'utilisent que " + DEFI_MIN + " unités.";
    } else msg += " Ça passe ! Peux-tu faire passer les 3 poids avec moins de matériau ? Essaie une autre forme ou un autre matériau.";
  }
  const tro = (rec ? pt_trophee() : "");
  pt_sauf(() => sauver());
  s.fin = msg + rec + tro;
  pt_actualiser(true);
  pt_parler(s.fin);
}

// ---------- l'invite « Appuie sur E » ----------
function pontProche(p) {
  if (!ME.pret || !p || !pt_partie() || !pt_proche(p)) return null;
  return { texte: "Appuie sur E pour jouer à l'atelier des ponts", faire: () => pt_ouvrir() };
}

// ---------- chaque image ----------
function majPont(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = pt_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; pt_noterPlace(); }
  ME.dernier += dt;
  if (ME.dernier >= 0.5) {
    ME.dernier = 0;
    const s = ME.spot, d = s ? Math.hypot(jp.x - s.x, jp.z - s.z) : 9999;
    if (s) s.g.visible = d < 170;
    pt_fonduEtiquettes();
  }
}

function construirePont(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.spot = null; ME.laPartie = null; S = null;
  pt_sauf(() => pt_construire());
  pt_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  pt_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("pont", "Ponts", pontHtml, "village"); });
  ME.pret = true;
}

// ---------- l'onglet « Ponts » du carnet ----------
function pontHtml() {
  const d = pt_donnees();
  let h = "<div id='pt_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌉 Les ponts du ruisseau</h3><button type='button' class='k_btn' onclick='pontEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'atelier des ponts apparaît quand une partie est lancée.</p></div>";
  h += "<p>Près du village du pré, un petit pont de bois enjambe un ruisseau. À côté, un atelier de maquettes : on construit un pont, on pose des poids et on regarde les forces. " + esc(SECURITE) + "</p>";
  h += "<p>Formes réussies : <b>" + FORMES.filter(f => d.ok[f]).length + " sur 4</b> (" + FORMES.map(f => esc(NOM_FORME[f]) + (d.ok[f] ? " ✔" : "")).join(", ") + ")" + (d.defi ? " · Défi : meilleur pont à <b>" + d.defi + " unités</b>" : "") + (pontsComplet(pt_partie()) ? " · 🏆 Trophée « Ponts du ruisseau »" : "") + "</p>";
  h += "<h4 style='margin:14px 0 2px'>Ce que j'ai appris</h4>";
  PAGES.forEach(P => { h += d.expl[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #9db8cf'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : choisis « Comment ça marche ? » à l'atelier des ponts.</div>"; });
  return h + "</div>";
}
function pontEcouter() { pt_sauf(() => { const el = document.getElementById("pt_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "pont" }); }); }

function pontEssais() {
  return { pret: ME.pret, spot: ME.spot ? { x: ME.spot.x, z: ME.spot.z, y: ME.spot.y, a: ME.spot.a } : null, obstacles: ME.obs.length, donnees: pt_donnees(), fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    etat: () => S, raison: pt_raison, ouvrir: pt_ouvrir, atelier: pt_atelier, forme: pt_forme, materiau: pt_materiau, poids: pt_poids, rouler: pt_rouler, expliquer: pt_expliquer, proche: pontProche, svg: pt_svg, CAP, COUT, PAGES, FORMES, lu: pontsLu, texte: () => (S ? pt_texte(S) : "") };
}

window.construirePont = construirePont; window.majPont = majPont; window.pontProche = pontProche; window.ouvrirPont = ouvrirPont;
window.pontHtml = pontHtml; window.pontEcouter = pontEcouter; window.pontsComplet = pontsComplet; window.pontsLu = pontsLu; window.pontEssais = pontEssais; window.pontRetirerObstacles = pt_retirerObstacles;
})();
