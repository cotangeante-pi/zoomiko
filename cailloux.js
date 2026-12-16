// cailloux.js : LA COLLECTION DE CAILLOUX (A-FAIRE section 41, Codeur 195).
// 5 vraies roches à trouver dans le décor (touche E près de la pierre) : le galet de rivière (au bord du ruisseau), le granite (près de la grotte de la montagne),
// l'ardoise (près de la grotte de la vieille mine), le calcaire (près de la grotte des falaises, avec un petit fossile) et le grès (sur la falaise).
// À chaque pierre : une loupe en canvas 2D (grains, couleurs, feuillets, fossile), un ou deux petits tests vrais et sûrs (mouiller la pierre ; une goutte de vinaigre sur le calcaire fait
// de petites bulles, avec un adulte, on rince ensuite ; l'ardoise se fend en feuilles fines ; le grès laisse parfois des grains sous le doigt ; le granite a des grains qui brillent ; le galet est lisse),
// puis le nom à choisir parmi 3 (une erreur ne coûte rien : un indice). Chaque bonne réponse : une fiche vraie (comment la roche s'est formée), une case de la boîte de collection (onglet du carnet).
// Règle vraie : dans la nature on ne prend qu'un seul petit caillou, là où c'est permis, jamais dans un site protégé ; dans le jeu la pierre reste à sa place.
// Un seul petit maillage par roche (une pierre principale et deux petites, fusionnées), visible à moins de 32 m. Aucun autre objet 3D.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, parents.js, lieux.js)
//   construireCailloux(scene, monde) ; majCailloux(dt, t, joueurPos) ; caillouxProche(p) -> null ou { texte, faire } ; caillouxComplet(partie) : trophée
//   caillouxHtml() / caillouxEcouter() : onglet du carnet ; caillouxEssais()
// DONNÉES : partie.cailloux = { v, vues: { id : 1 }, tests: { id : 1 }, defi (0/1), essais (nombre) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_ROCHE = 2, PIECES_DEFI = 10, PORTEE = 32, RAYON_E = 2.3;
const PRUDENCE = "Dans la vraie nature, on ne prend qu'un seul petit caillou, seulement là où c'est permis (demande à un adulte), et on remet les autres. On ne prend jamais de pierre dans un site protégé (réserve, parc naturel, monument, grotte, falaise fragile). On ne tape pas sur les pierres : des éclats piquent les yeux. Et on reste loin du bord des falaises.";
const DANS_LE_JEU = "Dans le jeu, la pierre reste à sa place : tu la regardes à la loupe, et elle s'inscrit dans ta boîte.";
const MOUILLE = "Mouillée, la pierre devient plus sombre et ses couleurs ressortent : la fine couche d'eau rend la surface plus lisse et plus brillante. Pour de vrai, quelques gouttes d'eau suffisent : pas besoin de la tremper dans une rivière.";
const ROCHES = [
  { id: "galet", cest: "un galet de rivière", nom: "Galet de rivière", art: "le galet de rivière", ou: "au bord du ruisseau, près du petit pont", couleur: 0xa6a6a1, ech: [0.42, 0.18, 0.3],
    trait: "il est tout lisse et arrondi, sans aucun coin, avec de fines rayures",
    indice: "Passe le doigt dessus (le bouton test) : a-t-il des coins ? Cette pierre a été roulée et frottée par l'eau très longtemps.",
    test: { mode: "doigt", bouton: "Passer le doigt", texte: "Le doigt glisse sans rien accrocher : un galet est lisse, sans coins. C'est l'eau qui l'a roulé et frotté sur le fond de la rivière." },
    s: "Un galet est un caillou arrondi par l'eau. Dans une rivière, le courant roule les pierres : elles se cognent et se frottent sur le fond pendant très longtemps, et leurs coins s'usent peu à peu. Elles deviennent lisses et rondes. Un galet peut être fait de roches différentes : c'est sa forme qui vient de l'eau, pas sa sorte de roche. Ici, tu vois même une fine veine blanche de quartz." },
  { id: "granite", cest: "du granite", nom: "Granite", art: "le granite", ou: "près de l'entrée de la grotte de la montagne", couleur: 0xa59f98, ech: [0.46, 0.3, 0.38],
    trait: "il est fait de petits grains clairs et sombres mélangés, avec des points qui brillent",
    indice: "Regarde bien à la loupe : vois-tu un mélange de petits grains clairs, roses et noirs, avec des points qui brillent ?",
    test: { mode: "brille", bouton: "Chercher ce qui brille", texte: "Certains petits grains noirs ou argentés brillent quand ils reflètent la lumière : ce sont des paillettes de mica. Elles changent d'éclat quand on tourne la pierre." },
    s: "Le granite s'est formé très lentement, en profondeur : de la roche très chaude et fondue a refroidi sous la terre. En refroidissant lentement, elle a laissé le temps à de petits cristaux de grandir : on les voit à l'œil nu. Les grains clairs sont surtout du quartz (gris et transparent) et du feldspath (blanc ou rose) ; les grains noirs et brillants sont du mica. Le granite arrive à la surface quand les roches au-dessus s'usent, pendant des millions d'années." },
  { id: "calcaire", cest: "du calcaire", nom: "Calcaire", art: "le calcaire", ou: "près de l'entrée de la grotte des falaises", couleur: 0xd9cfb4, ech: [0.4, 0.22, 0.32],
    trait: "il est beige clair, à grain très fin, parfois avec une petite coquille fossile",
    indice: "Cherche une pierre claire, beige, au grain très fin. Y a-t-il une petite coquille prise dans la pierre ? Le test du vinaigre peut aider.",
    test: { mode: "vinaigre", bouton: "Une goutte de vinaigre", texte: "Une goutte de vinaigre sur le calcaire fait de petites bulles : l'acide du vinaigre attaque le calcaire et libère un gaz. Pour de vrai, on le fait avec un adulte, loin du visage, et on rince la pierre à l'eau ensuite." },
    s: "Le calcaire se forme surtout au fond des mers et des lacs : des coquilles, de petits squelettes et de la boue fine s'accumulent en couches, puis se tassent et durcissent pendant des millions d'années. Voilà pourquoi on y trouve parfois un fossile, par exemple une petite coquille. Les coquilles de la plage sont faites de la même matière, le calcaire. Celui-ci a un petit fossile, mais beaucoup de calcaires n'en ont pas." },
  { id: "ardoise", cest: "de l'ardoise", nom: "Ardoise", art: "l'ardoise", ou: "près de l'entrée de la grotte de la vieille mine", couleur: 0x5b6475, ech: [0.42, 0.09, 0.3],
    trait: "elle est gris foncé, plate, faite de feuilles très fines empilées",
    indice: "Regarde le bord de la pierre (le bouton test) : est-elle faite de feuilles très fines empilées comme les pages d'un livre ?",
    test: { mode: "bord", bouton: "Regarder le bord", texte: "Sur le bord, on voit des feuilles très fines, empilées. L'ardoise se fend en lames plates : c'est pour cela qu'on en faisait des toits. Sans outil adapté et sans adulte, on ne la force pas." },
    s: "L'ardoise vient d'une roche d'argile (de la boue durcie) qui a été pressée et chauffée en profondeur pendant très longtemps. Ses petits grains se sont alignés en couches très fines, comme les pages d'un livre. Voilà pourquoi l'ardoise se fend en feuilles plates et régulières : on s'en sert pour couvrir des toits, et autrefois pour les tableaux d'école." },
  { id: "gres", cest: "du grès", nom: "Grès", art: "le grès", ou: "sur la falaise du vent", couleur: 0xcf9156, ech: [0.42, 0.26, 0.34],
    trait: "il est orangé, rugueux, fait de petits grains de sable collés",
    indice: "Regarde de très près : la pierre est-elle faite de petits grains de sable arrondis, collés entre eux, de couleur orange ?",
    test: { mode: "doigt", bouton: "Frotter du doigt", texte: "Le grès est rugueux, comme du papier de verre très doux. Quand on frotte doucement, il laisse parfois quelques grains sous le doigt : ses grains de sable sont collés, mais pas toujours très fort." },
    s: "Le grès est du sable devenu pierre. Il y a très longtemps, du sable de plage, de dune ou de rivière s'est déposé en couches, puis a été enfoui. Avec le temps, l'eau a apporté un ciment naturel qui a collé les grains entre eux. De près, on voit encore les grains de sable. Sa couleur orange ou rouge vient souvent de la rouille (du fer) entre les grains." }
];
const PAR_ID = {}; ROCHES.forEach(r => { PAR_ID[r.id] = r; });
const IDS = ROCHES.map(r => r.id);

// ---------- petits outils ----------
function cx_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cx_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function cx_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function cx_donner(n) { const p = cx_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cx_sauf(() => majEquipe()); cx_sauf(() => sonEffet("piece")); } }
function cx_trophee() {
  let tro = ""; const p = cx_partie();
  cx_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function cx_donnees() {
  const p = cx_partie(); if (!p) return null;
  let d = p.cailloux;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.cailloux = {};
  d.v = 1;
  for (const cle of ["vues", "tests"]) {
    if (!d[cle] || typeof d[cle] !== "object" || Array.isArray(d[cle])) d[cle] = {};
    for (const k of Object.keys(d[cle])) if (!PAR_ID[k] || !d[cle][k]) delete d[cle][k]; else d[cle][k] = 1;
  }
  d.defi = d.defi ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  return d;
}
function cx_nb(d) { return d ? IDS.filter(k => d.vues[k]).length : 0; }
function caillouxComplet(p) { try { const d = p && p.cailloux; return !!d && !!d.defi && IDS.every(k => d.vues && d.vues[k]); } catch (e) { return false; } }
function cx_defiTxt(d) { return d.defi ? "Défi réussi : tu reconnais les 5 roches !" : "Défi doux : reconnaître les 5 roches (" + cx_nb(d) + " sur 5)."; }
function cx_reduit() { try { if (typeof mouvementsReduits === "function") return !!mouvementsReduits(); } catch (e) { /* rien */ } try { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }

// ---------- les dessins (canvas 2D) ----------
const L = 600, H = 360, LOUPE = { x: 445, y: 168, r: 128 };
function cx_m(hex, w) {   // couleur « mouillée » : plus sombre et un peu plus vive
  if (!w) return hex;
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const m = (r + g + b) / 3, k = 1.28, f = 0.76;
  const q = v => Math.max(0, Math.min(255, Math.round((m + (v - m) * k) * f)));
  r = q(r); g = q(g); b = q(b); return "rgb(" + r + "," + g + "," + b + ")";
}
function cx_poly(c, pts, n) {   // un polygone de n côtés autour de (x, y)
  c.beginPath(); pts.forEach((q, i) => { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath();
}
function cx_grain(c, x, y, r, s, i, n) { const pts = [], a0 = cx_hash(s, i) * 6.28; for (let k = 0; k < n; k++) { const a = a0 + k * 6.2832 / n, rr = r * (0.72 + 0.4 * cx_hash(s + k, i * 1.7)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } cx_poly(c, pts); }
function cx_blob(c, cx, cy, rx, ry, n, jit, seed, lisse) {
  const P = [];
  for (let i = 0; i < n; i++) { const a = i * 6.2832 / n, j = 1 + (cx_hash(seed, i) - 0.5) * 2 * jit; P.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
  c.beginPath();
  if (lisse) {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(P[n - 1], P[0]); c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(P[i], P[(i + 1) % n]); c.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); }
  } else { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) c.lineTo(P[i][0], P[i][1]); }
  c.closePath();
}
function cx_coquille(c, x, y, r, fond, trait) {   // un petit fossile : une coquille à côtes, dessinée en éventail
  c.save(); c.translate(x, y); c.rotate(-0.35);
  c.beginPath(); c.moveTo(0, r * 0.55); c.arc(0, r * 0.55, r * 1.25, Math.PI * 1.08, Math.PI * 1.92); c.closePath();
  c.fillStyle = fond; c.fill(); c.strokeStyle = trait; c.lineWidth = Math.max(1.2, r * 0.05); c.stroke();
  for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.12 + 0.76 * i / 9); c.beginPath(); c.moveTo(0, r * 0.55); c.lineTo(Math.cos(a) * r * 1.22, r * 0.55 + Math.sin(a) * r * 1.22); c.stroke(); }
  for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(0, r * 0.55, r * (0.35 + k * 0.28), Math.PI * 1.1, Math.PI * 1.9); c.globalAlpha = 0.55; c.stroke(); c.globalAlpha = 1; }
  c.fillStyle = trait; c.fillRect(-r * 0.2, r * 0.42, r * 0.4, r * 0.16);
  c.restore();
}
function cx_paillette(c, x, y, r, a) {   // un petit éclat de mica
  c.save(); c.translate(x, y); c.globalAlpha = a; c.fillStyle = "#fff";
  c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.22, -r * 0.22); c.lineTo(r, 0); c.lineTo(r * 0.22, r * 0.22); c.lineTo(0, r); c.lineTo(-r * 0.22, r * 0.22); c.lineTo(-r, 0); c.lineTo(-r * 0.22, -r * 0.22); c.closePath(); c.fill(); c.restore();
}
// la pierre entière, à gauche du dessin (cx, cy) ; w = mouillée
function cx_pierre(c, id, cx, cy, s, w, fossile) {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.lineJoin = "round";
  c.fillStyle = "rgba(60,50,30,.22)"; c.beginPath(); c.ellipse(4, 58, 98, 16, 0, 0, 6.3); c.fill();
  if (id === "galet") {
    cx_blob(c, 0, 8, 92, 56, 12, 0.03, 3, true); const g = c.createLinearGradient(-60, -50, 60, 70); g.addColorStop(0, cx_m("#b0aca4", w)); g.addColorStop(1, cx_m("#7c7a76", w)); c.fillStyle = g; c.fill(); c.strokeStyle = cx_m("#5e5c58", w); c.lineWidth = 3; c.stroke();
    c.save(); c.clip(); c.strokeStyle = cx_m("#ece9e1", w); c.lineWidth = 11; c.beginPath(); c.moveTo(-90, 34); c.quadraticCurveTo(-10, -4, 92, -14); c.stroke(); c.restore();
    c.fillStyle = "rgba(255,255,255," + (w ? 0.4 : 0.22) + ")"; c.beginPath(); c.ellipse(-30, -18, 30, 11, -0.4, 0, 6.3); c.fill();
  } else if (id === "granite") {
    cx_blob(c, 0, 4, 90, 66, 11, 0.13, 7, false); c.fillStyle = cx_m("#aaa59c", w); c.fill(); c.strokeStyle = cx_m("#55524c", w); c.lineWidth = 3.5; c.stroke();
    c.save(); c.clip();
    for (let i = 0; i < 70; i++) { const x = -90 + cx_hash(21, i) * 180, y = -64 + cx_hash(22, i) * 140, t = cx_hash(23, i); cx_grain(c, x, y, 4 + cx_hash(24, i) * 7, 25, i, 5); c.fillStyle = cx_m(t < 0.4 ? "#d6d2c8" : t < 0.65 ? "#dcb8aa" : "#2c2b30", w); c.fill(); }
    c.restore();
  } else if (id === "calcaire") {
    cx_blob(c, 0, 6, 94, 58, 10, 0.07, 5, true); const g = c.createLinearGradient(0, -50, 0, 70); g.addColorStop(0, cx_m("#ece3cb", w)); g.addColorStop(1, cx_m("#cfc4a6", w)); c.fillStyle = g; c.fill(); c.strokeStyle = cx_m("#9c9070", w); c.lineWidth = 3; c.stroke();
    c.save(); c.clip(); c.strokeStyle = "rgba(150,135,100,.25)"; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-100, -25 + i * 24); c.quadraticCurveTo(0, -30 + i * 24 + (i % 2 ? 6 : -6), 100, -22 + i * 24); c.stroke(); } c.restore();
    if (fossile !== false) cx_coquille(c, 28, 6, 17, cx_m("#d8cba9", w), cx_m("#9a8a64", w));
  } else if (id === "ardoise") {
    const P = [[-96, 22], [-74, -42], [4, -56], [78, -48], [102, -6], [92, 36], [10, 52], [-60, 46]];
    cx_poly(c, P); c.fillStyle = cx_m("#4f5766", w); c.fill(); c.strokeStyle = cx_m("#262b34", w); c.lineWidth = 3.5; c.stroke();
    c.save(); c.clip(); c.strokeStyle = cx_m("#6d7587", w); c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-110, -50 + i * 12); c.lineTo(110, -62 + i * 12 + (i % 2 ? 4 : 0)); c.stroke(); }
    c.fillStyle = "rgba(255,255,255," + (w ? 0.22 : 0.08) + ")"; c.beginPath(); c.ellipse(-20, -22, 55, 12, -0.1, 0, 6.3); c.fill(); c.restore();
  } else {   // grès
    cx_blob(c, 0, 6, 90, 62, 10, 0.1, 9, true); c.fillStyle = cx_m("#b9794a", w); c.fill(); c.strokeStyle = cx_m("#7a4a28", w); c.lineWidth = 3.5; c.stroke();
    c.save(); c.clip(); const pal = ["#cc8a55", "#d9a066", "#b06b3a", "#e0b27a", "#c47a48"];
    for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(-90 + cx_hash(31, i) * 180, -60 + cx_hash(32, i) * 130, 3 + cx_hash(33, i) * 4, 0, 6.3); c.fillStyle = cx_m(pal[i % 5], w); c.fill(); }
    c.restore();
  }
  c.restore();
}
function cx_cadre(c) {   // la loupe : verre, anneau de bois et manche
  c.save(); c.lineWidth = 9; c.strokeStyle = "#7a5a32"; c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r, 0, 6.3); c.stroke();
  c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r - 8, 3.6, 4.4); c.stroke();
  c.lineWidth = 15; c.lineCap = "round"; c.strokeStyle = "#5a3e20"; c.beginPath(); c.moveTo(LOUPE.x + LOUPE.r * 0.72, LOUPE.y + LOUPE.r * 0.72); c.lineTo(LOUPE.x + LOUPE.r * 1.08, LOUPE.y + LOUPE.r * 1.08); c.stroke();
  c.restore();
}
// le doigt qui glisse (mode « doigt ») : un bout de doigt rosé
function cx_doigt(c, x, y, r) {
  c.save(); c.fillStyle = "#e8b4a0"; c.strokeStyle = "#a8705c"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, 6.3); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x - r * 0.25, y - r * 0.3, r * 0.4, r * 0.22, 0, 0, 6.3); c.fill(); c.restore();
}
function cx_zoom(c, id, w, mode, t, fossile) {   // dans la loupe : le centre est (0, 0), le rayon LOUPE.r
  const R = LOUPE.r;
  if (id === "galet") {
    const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, cx_m("#aaa6a0", w)); g.addColorStop(1, cx_m("#85837f", w)); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 130; i++) { c.beginPath(); c.arc(-R + cx_hash(41, i) * 2 * R, -R + cx_hash(42, i) * 2 * R, 0.8 + cx_hash(43, i) * 2.2, 0, 6.3); c.fillStyle = cx_hash(44, i) > 0.5 ? cx_m("#c8c4bc", w) : cx_m("#6c6a66", w); c.fill(); }
    c.strokeStyle = cx_m("#ece9e1", w); c.lineWidth = 24; c.beginPath(); c.moveTo(-R, 62); c.quadraticCurveTo(-20, 8, R, -34); c.stroke();
    c.strokeStyle = cx_m("#d2cec4", w); c.lineWidth = 3; c.beginPath(); c.moveTo(-R, 48); c.quadraticCurveTo(-20, -6, R, -48); c.stroke();
    c.strokeStyle = "rgba(60,58,54,.45)"; c.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const y = -90 + i * 34, x0 = -90 + cx_hash(45, i) * 60; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 40 + cx_hash(46, i) * 50, y + 14 - cx_hash(47, i) * 10); c.stroke(); }
    c.fillStyle = "rgba(255,255,255," + (w ? 0.42 : 0.2) + ")"; c.beginPath(); c.ellipse(-36, -50, 52, 18, -0.4, 0, 6.3); c.fill();
    if (mode === "doigt") { const fx = -R + 40 + t * (2 * R - 80); cx_doigt(c, fx, 40, 40); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-R + 40, 40); c.lineTo(fx - 36, 40); c.stroke(); }
  } else if (id === "granite") {
    c.fillStyle = cx_m("#9d988f", w); c.fillRect(-R, -R, 2 * R, 2 * R);
    const sp = [];
    for (let i = 0; i < 62; i++) {
      const x = -R + cx_hash(51, i) * 2 * R, y = -R + cx_hash(52, i) * 2 * R, k = cx_hash(53, i), r = 15 + cx_hash(54, i) * 20;
      cx_grain(c, x, y, r, 55, i, 5 + (i % 3)); c.fillStyle = cx_m(k < 0.34 ? "#cfcfc8" : k < 0.62 ? "#e1bfb0" : k < 0.78 ? "#efe7da" : "#2a292e", w); c.fill();
      c.strokeStyle = cx_m("#59564f", w); c.lineWidth = 1.5; c.stroke();
      if (k >= 0.78) sp.push([x, y, r]);
    }
    sp.forEach((q, i) => { const a = mode === "brille" ? 0.35 + 0.65 * Math.abs(Math.sin(t * 6.3 * 1.5 + i * 1.9)) : 0.5; cx_paillette(c, q[0] - q[2] * 0.2, q[1] - q[2] * 0.2, mode === "brille" ? 9 + 7 * a : 6, a); });
  } else if (id === "calcaire") {
    c.fillStyle = cx_m("#e6dcc2", w); c.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 420; i++) { c.beginPath(); c.arc(-R + cx_hash(61, i) * 2 * R, -R + cx_hash(62, i) * 2 * R, 0.7 + cx_hash(63, i) * 1.4, 0, 6.3); c.fillStyle = cx_hash(64, i) > 0.5 ? cx_m("#cfc2a2", w) : cx_m("#f3ecd8", w); c.fill(); }
    c.strokeStyle = "rgba(150,135,100,.22)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-R, -100 + i * 42); c.quadraticCurveTo(0, -110 + i * 42 + (i % 2 ? 10 : -10), R, -98 + i * 42); c.stroke(); }
    if (fossile !== false) cx_coquille(c, -12, -6, 62, cx_m("#d4c6a0", w), cx_m("#8f7e58", w));
    if (mode === "vinaigre") {
      const gx = 30, gy = -8, gr = 82;   // la goutte étalée
      c.fillStyle = "rgba(255,255,255," + (0.18 * Math.min(1, t * 4)) + ")"; c.beginPath(); c.arc(gx, gy, gr * Math.min(1, t * 3), 0, 6.3); c.fill();
      if (t < 0.25) { const y = -R + (t / 0.25) * (R + gy - 6); c.fillStyle = "rgba(235,220,150,.85)"; c.beginPath(); c.arc(gx, y, 9, 0, 6.3); c.fill(); c.strokeStyle = "rgba(120,100,50,.8)"; c.lineWidth = 1.5; c.stroke(); }
      const nb = Math.round(80 * Math.max(0, (t - 0.22) / 0.78));
      for (let i = 0; i < nb; i++) { const a = cx_hash(71, i) * 6.28, d = Math.sqrt(cx_hash(72, i)) * gr, x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d, r = 2 + cx_hash(73, i) * 5.5; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = "rgba(255,255,255,.6)"; c.fill(); c.strokeStyle = "rgba(110,100,80,.75)"; c.lineWidth = 1.2; c.stroke(); c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, 6.3); c.fill(); }
    }
  } else if (id === "ardoise") {
    if (mode === "bord") {   // le bord vu de près : des feuilles fines empilées, la dernière se soulève
      c.fillStyle = "#e8e4d8"; c.fillRect(-R, -R, 2 * R, 2 * R);
      const n = 13, ep = 12, y0 = -(n * ep) / 2 + 6;
      for (let i = 0; i < n; i++) {
        const dec = i === 0 ? t * 46 : (i === 1 ? t * 14 : 0), y = y0 + i * ep - (i === 0 ? t * 18 : 0), x0 = -R + 6 + (i % 3) * 4 + dec;
        c.fillStyle = cx_m(i % 2 ? "#4c5361" : "#59606f", w); c.strokeStyle = cx_m("#262b34", w); c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x0, y); c.lineTo(R - 10 - (i % 4) * 5 + dec, y + (i === 0 ? -t * 8 : 0)); c.lineTo(R - 10 - (i % 4) * 5 + dec, y + ep - 1.5); c.lineTo(x0, y + ep - 1.5); c.closePath(); c.fill(); c.stroke();
      }
    } else {
      c.fillStyle = cx_m("#4c5361", w); c.fillRect(-R, -R, 2 * R, 2 * R);
      for (let i = 0; i < 26; i++) { const y = -R + i * 10.5; c.strokeStyle = cx_m(i % 2 ? "#3c424e" : "#6b7385", w); c.lineWidth = 2 + cx_hash(81, i) * 2; c.beginPath(); c.moveTo(-R, y); c.quadraticCurveTo(0, y + (i % 3 - 1) * 5, R, y - 4); c.stroke(); }
      for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(210,220,235,.28)"; c.beginPath(); c.ellipse(-R + cx_hash(82, i) * 2 * R, -R + cx_hash(83, i) * 2 * R, 3 + cx_hash(84, i) * 5, 1, 0, 0, 6.3); c.fill(); }
      c.fillStyle = "rgba(255,255,255," + (w ? 0.26 : 0.1) + ")"; c.beginPath(); c.ellipse(-30, -50, 70, 16, -0.2, 0, 6.3); c.fill();
    }
  } else {   // grès
    c.fillStyle = cx_m("#7e502c", w); c.fillRect(-R, -R, 2 * R, 2 * R);
    const pal = ["#cc8a55", "#d9a066", "#b06b3a", "#e0b27a", "#c47a48", "#d6b48c"];
    for (let i = 0; i < 230; i++) {
      const x = -R + cx_hash(91, i) * 2 * R, y = -R + cx_hash(92, i) * 2 * R, r = 7 + cx_hash(93, i) * 8;
      c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = cx_m(i % 23 === 0 ? "#efe9dc" : pal[i % 6], w); c.fill();
      c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 6.3); c.fill();
    }
    if (mode === "doigt") {
      const fx = -R + 40 + t * (2 * R - 80); cx_doigt(c, fx, -18, 40);
      for (let i = 0; i < 9; i++) { const gx = -R + 40 + cx_hash(95, i) * Math.max(10, fx + 20 - (-R + 40)), gy = 30 + t * (14 + cx_hash(96, i) * 40) + (i % 3) * 8; if (gx > fx + 30) continue; c.beginPath(); c.arc(gx, gy, 3.5 + cx_hash(97, i) * 2.5, 0, 6.3); c.fillStyle = cx_m(pal[i % 6], w); c.fill(); c.strokeStyle = "rgba(60,40,20,.6)"; c.lineWidth = 1; c.stroke(); }
    }
  }
}
// l'image complète : fond de table, pierre à gauche, loupe à droite
function cx_dessin(c, id, o) {
  o = o || {}; const w = !!o.mouille;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#efe9da"); g.addColorStop(1, "#ddd3bb"); c.fillStyle = g; c.fillRect(0, 0, L, H);
  c.strokeStyle = "rgba(120,100,60,.12)"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 40 + i * 58); c.lineTo(L, 34 + i * 58); c.stroke(); }
  cx_pierre(c, id, 150, 200, 1, w, true);
  c.strokeStyle = "rgba(60,50,30,.55)"; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(210, 170); c.lineTo(LOUPE.x - LOUPE.r + 6, LOUPE.y + 30); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.arc(215, 172, 13, 0, 6.3); c.strokeStyle = "rgba(60,50,30,.8)"; c.stroke();
  c.save(); c.beginPath(); c.arc(LOUPE.x, LOUPE.y, LOUPE.r, 0, 6.3); c.clip(); c.translate(LOUPE.x, LOUPE.y); cx_zoom(c, id, w, o.mode || "", o.t == null ? 1 : o.t, true); c.restore();
  cx_cadre(c);
  c.restore();
}
const cx_cacheImg = {};
function cx_img(id, larg, w) {
  const k = id + "_" + larg + (w ? "m" : "");
  if (cx_cacheImg[k] != null) return cx_cacheImg[k];
  const u = cx_sauf(() => { const cv = document.createElement("canvas"); cv.width = larg; cv.height = Math.round(larg * H / L); const c = cv.getContext("2d"); c.scale(larg / L, larg / L); cx_dessin(c, id, { mouille: w }); return cv.toDataURL("image/png"); }) || "";
  cx_cacheImg[k] = u; return u;
}
function cx_vignette(id, larg, cls) { return "<img " + (cls ? "class='" + cls + "' " : "") + "width='" + larg + "' height='" + Math.round(larg * H / L) + "' alt='Dessin à la loupe : " + esc(PAR_ID[id].nom.toLowerCase()) + "' src='" + cx_img(id, larg) + "'>"; }
// la boîte de collection : 5 cases, une pierre dans chaque case trouvée
function cx_boite(c, vues) {
  c.save(); c.lineJoin = "round";
  c.fillStyle = "#8a6238"; c.fillRect(0, 0, 600, 190); c.fillStyle = "#6c4a28"; c.fillRect(0, 0, 600, 8); c.fillRect(0, 182, 600, 8);
  ROCHES.forEach((R, i) => {
    const x = 12 + i * 117, y = 16;
    c.fillStyle = "#4a3320"; c.fillRect(x, y, 108, 140);
    c.fillStyle = vues[R.id] ? "#e9e1cc" : "#cfc6af"; c.fillRect(x + 4, y + 4, 100, 132);
    if (vues[R.id]) { cx_pierre(c, R.id, x + 54, y + 70, 0.5, false, true); c.fillStyle = "#2a2f22"; c.font = "bold 13px sans-serif"; c.textAlign = "center"; c.fillText(R.nom, x + 54, y + 128, 96); }
    else { c.fillStyle = "rgba(80,70,50,.45)"; c.font = "bold 46px sans-serif"; c.textAlign = "center"; c.fillText("?", x + 54, y + 84); }
    c.fillStyle = "#f4e8c8"; c.font = "bold 13px sans-serif"; c.textAlign = "center"; c.fillText(String(i + 1), x + 54, 176);
  });
  c.restore();
}
function cx_imgBoite(vues) {
  return cx_sauf(() => { const cv = document.createElement("canvas"); cv.width = 600; cv.height = 190; cx_boite(cv.getContext("2d"), vues); return cv.toDataURL("image/png"); }) || "";
}

// ---------- fenêtre ----------
const ME = { fenetre: false, scene: null, monde: null, groupe: null, spots: null, pret: false, dernier: 9, raf: 0, cv: null, mouille: false, laPartie: null };
let fond = null, cleTouche = null, etatAvant = "pre";
function cx_css() {
  if (document.getElementById("cx_css")) return;
  const s = document.createElement("style"); s.id = "cx_css";
  s.textContent =
    "#cx_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(30,26,20,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#cx_boite{background:#f6f3ea;color:#2a2822;border-radius:16px;border:6px solid #8a7a5a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#cx_boite h2{margin:0 0 8px;text-align:center}.cx_p{margin:6px 0;line-height:1.45}.cx_s{font-size:.9em;opacity:.88}.cx_ok{color:#1f6a3a;font-weight:700}.cx_no{color:#8a4a1a;font-weight:700}" +
    ".cx_im{display:block;border-radius:12px;border:3px solid #8a7a5a;margin:8px auto;width:min(100%,560px);height:auto}" +
    ".cx_act,.cx_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.cx_act{margin:10px 0}" +
    ".cx_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e6dfc8;color:#2a2822}" +
    ".cx_b.cx_v{background:#6c5a34;color:#fff}.cx_b.cx_t{background:#d8e4ea;color:#1f2a30}.cx_b.cx_g{background:#66707a;color:#fff}.cx_b[disabled]{opacity:.5;cursor:default}.cx_b:focus{outline:3px solid #d58a1a}" +
    "@media (max-width:560px){#cx_boite{padding:12px}.cx_act .cx_b{flex:1 1 100%}}@media (max-height:520px){.cx_im{max-height:46vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function cx_touches() { try { return touches; } catch (e) { return {}; } }
function cx_stopAnim() { if (ME.raf) { cancelAnimationFrame(ME.raf); ME.raf = 0; } }
function cx_fermer() {
  if (!fond) return;
  cx_stopAnim();
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false; ME.cv = null;
  cx_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
// boutons : le pied (Écouter, Fermer) ; les actions principales sont dans le corps (zone « act »)
function cx_fenetre(titre, html, texteVoix, touchesF, pied) {
  cx_css(); cx_stopAnim();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  cx_sauf(() => { for (const k in cx_touches()) cx_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "cx_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "cx_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "cx_nav"; b.appendChild(nav);
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "cx_b cx_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "cailloux" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "cx_b cx_g"; fer.id = "cx_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => cx_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cx_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  b.querySelectorAll("[data-cx]").forEach(el => el.addEventListener("click", () => { const f = pied && pied[el.getAttribute("data-cx")]; if (f) f(); }));
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function cx_versCarnet() {
  cx_fermer(); cx_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "cailloux"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le jeu : regarder, tester, choisir le bon nom ----------
function cx_trois(id, graine) {   // la bonne réponse et deux autres, dans un ordre qui dépend de la pierre
  const autres = IDS.filter(k => k !== id).map((k, i) => ({ k, h: cx_hash(graine + i * 3.1, i + 1.7) })).sort((a, b) => a.h - b.h).slice(0, 2).map(x => x.k);
  return [id].concat(autres).map((k, i) => ({ k, h: cx_hash(graine * 1.7 + i, 5.5 + i) })).sort((a, b) => a.h - b.h).map(x => x.k);
}
function cx_anime(id, mode, duree) {   // un petit test animé (immédiat si « réduire les animations »)
  cx_stopAnim();
  const cv = ME.cv; if (!cv) return;
  const c = cv.getContext("2d"), t0 = performance.now();
  const dessiner = t => { cv.width = L; cv.height = H; cx_dessin(c, id, { mouille: ME.mouille, mode, t }); };
  if (cx_reduit() || !mode) { dessiner(1); return; }
  const pas = now => { if (!ME.cv || ME.cv !== cv) return; const t = Math.max(0, Math.min(1, (now - t0) / duree)); dessiner(t); ME.raf = t < 1 ? requestAnimationFrame(pas) : 0; };
  ME.raf = requestAnimationFrame(pas);
}
function cx_regarder(id, graine) {
  const d = cx_donnees(), R = PAR_ID[id]; if (!d || !R) return;
  const trois = cx_trois(id, graine || 1), faux = {}; ME.mouille = false;
  const html = "<p class='cx_p'>Tu as trouvé une pierre " + esc(R.ou) + ". Regarde-la de près : voici la pierre et, dans la loupe, ce qu'on voit en grand. Tu peux faire de petits tests, puis dire quelle roche c'est.</p>" +
    "<canvas id='cx_cv' class='cx_im' width='" + L + "' height='" + H + "' role='img' aria-label='Une pierre et sa loupe : on voit les grains, les couleurs et la forme de la roche'></canvas>" +
    "<p class='cx_p' id='cx_res' role='status' aria-live='polite'>Regarde les grains et les couleurs. Si tu te trompes, ce n'est pas grave : tu reçois un indice et tu peux réessayer.</p>" +
    "<div class='cx_act' role='group' aria-label='Tests'><button type='button' class='cx_b cx_t' id='cx_mouiller' data-cx='m'>Mouiller la pierre (M)</button><button type='button' class='cx_b cx_t' id='cx_test' data-cx='t'>" + esc(R.test.bouton) + " (T)</button></div>" +
    "<p class='cx_p'><b>Quelle roche est-ce ?</b></p>" +
    "<div class='cx_act' role='group' aria-label='Choisis le nom'>" + trois.map((k, i) => "<button type='button' class='cx_b cx_v' id='cx_ch_" + k + "' data-cx='c" + k + "'>" + (i + 1) + " : " + esc(PAR_ID[k].nom) + "</button>").join("") + "</div>";
  const pied = {
    m: () => { ME.mouille = !ME.mouille; cx_note(id, "m"); cx_anime(id, ME.mouille ? "" : "", 0); const m = document.getElementById("cx_res"); if (m) { m.className = "cx_p"; m.textContent = ME.mouille ? MOUILLE : "La pierre est sèche : ses couleurs sont plus claires et plus mates."; } cx_sauf(() => sonEffet("menu")); const bm = document.getElementById("cx_mouiller"); if (bm) bm.textContent = (ME.mouille ? "Sécher la pierre" : "Mouiller la pierre") + " (M)"; },
    t: () => { cx_note(id, "t"); cx_anime(id, R.test.mode, 2600); const m = document.getElementById("cx_res"); if (m) { m.className = "cx_p"; m.textContent = R.test.texte; } cx_sauf(() => sonEffet("menu")); }
  };
  const touchesF = { "1": () => choisir(trois[0]), "2": () => choisir(trois[1]), "3": () => choisir(trois[2]), m: pied.m, M: pied.m, t: pied.t, T: pied.t };
  trois.forEach(k => { pied["c" + k] = () => choisir(k); });
  cx_fenetre("Une pierre à regarder", html, "Une pierre à regarder. Tu as trouvé une pierre " + R.ou + ". Regarde les grains et les couleurs à la loupe, fais un petit test si tu veux, puis choisis entre " + trois.map(k => PAR_ID[k].nom).join(", ") + ".", touchesF, pied);
  ME.cv = document.getElementById("cx_cv"); cx_anime(id, "", 0);
  function choisir(k) {
    const dd = cx_donnees(); if (!dd) return;
    dd.essais = Math.min(99999, dd.essais + 1);
    if (k === id) { cx_trouve(id); return; }
    faux[k] = 1;
    const bt = document.getElementById("cx_ch_" + k); if (bt) bt.disabled = true;
    const m = document.getElementById("cx_res");
    if (m) { m.className = "cx_p cx_no"; m.textContent = "Pas tout à fait, ce n'est pas " + PAR_ID[k].art + ". Indice : " + R.indice; }
    cx_sauf(() => sonEffet("menu"));
    const reste = trois.filter(x => !faux[x]); if (reste.length === 1) { const b2 = document.getElementById("cx_ch_" + reste[0]); if (b2) b2.focus(); }
  }
}
function cx_note(id, quoi) { const d = cx_donnees(); if (d && quoi === "t") d.tests[id] = 1; }
function cx_trouve(id) {
  const d = cx_donnees(), R = PAR_ID[id]; if (!d || !R) return;
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  let plus = "Bravo ! C'est " + R.cest + ".";
  if (nouveau) {
    cx_donner(PIECES_ROCHE); plus += " Nouvelle case dans ta boîte ! +" + PIECES_ROCHE + " pièces.";
    cx_sauf(() => ajouterAuJournal("J'ai reconnu " + R.art + " avec ma loupe : " + R.trait + "."));
    if (!d.defi && cx_nb(d) >= IDS.length) { d.defi = 1; cx_donner(PIECES_DEFI); plus += " Défi réussi : les 5 roches reconnues ! +" + PIECES_DEFI + " pièces."; cx_sauf(() => ajouterAuJournal("J'ai reconnu les 5 roches de ma boîte à cailloux.")); }
    plus += cx_trophee();
    cx_sauf(() => sauver());
  }
  cx_sauf(() => sonEffet("soin"));
  cx_fiche(id, plus);
}
function cx_fiche(id, plus) {
  const d = cx_donnees(), R = PAR_ID[id]; if (!d || !R) return;
  const html = cx_vignette(id, 560, "cx_im") + "<p class='cx_p cx_ok' role='status'>" + (plus ? esc(plus) : "") + "</p><p class='cx_p'><b>Pour la reconnaître : " + esc(R.trait) + ".</b></p><p class='cx_p'>" + esc(R.s) + "</p><p class='cx_p'><b>Le petit test :</b> " + esc(R.test.texte) + "</p><p class='cx_p cx_s'>" + esc(DANS_LE_JEU + " " + PRUDENCE) + "</p><p class='cx_p cx_s'>" + esc(cx_defiTxt(d)) + "</p>" +
    "<div class='cx_act'><button type='button' class='cx_b cx_v' data-cx='c'>Voir ma boîte (1)</button></div>";
  cx_fenetre(R.nom + " : une roche de ta boîte", html, R.nom + ". Pour la reconnaître : " + R.trait + ". " + R.s + " " + R.test.texte + " " + DANS_LE_JEU + " " + PRUDENCE, { "1": () => cx_versCarnet() }, { c: () => cx_versCarnet() });
}

// ---------- où poser les pierres ----------
function cx_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function cx_eau(x, z) { try { return !!ME.monde.dansLEau(x, z); } catch (e) { return false; } }
function cx_libre(x, z, r, souple) {
  const m = ME.monde;
  if (!m || Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (cx_eau(x, z) || cx_eau(x + 1.5, z) || cx_eau(x - 1.5, z) || cx_eau(x, z + 1.5) || cx_eau(x, z - 1.5)) return false;
  for (const v of m.villages || []) if (Math.hypot(x - v.x, z - v.z) < v.rayon + 1) return false;
  if (!souple) for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 4 + r) return false;
  const fp = cx_sauf(() => flotteEssais().point); if (fp && Math.hypot(x - fp.x, z - fp.z) < 4.5) return false;   // ni sur l'invite de « Flotte ou coule »
  for (const q of cx_sauf(() => grainesEssais().spots) || []) if (Math.hypot(x - q.x, z - q.z) < 4.5) return false;   // ni sur une graine voyageuse
  const lp = cx_sauf(() => lieuxEssais().pos);
  if (lp) for (const id in lp) for (const q of lp[id] || []) if (q && Math.hypot(x - q.x, z - q.z) < 4) return false;
  for (const q of cx_sauf(() => pepiniereEssais().tas) || []) if (Math.hypot(x - q.x, z - q.z) < 3.5) return false;
  const h = cx_sol(x, z); if (Math.abs(cx_sol(x + 1, z) - h) > 0.8 || Math.abs(cx_sol(x, z + 1) - h) > 0.8) return false;
  return true;
}
function cx_anneau(cx, cz, r0, r1, graine, deja) {
  for (let k = 0; k < 500; k++) {
    const a = cx_hash(graine + k, 1.7) * 6.2832, d = r0 + (r1 - r0) * Math.sqrt(cx_hash(graine + k, 9.1)), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (cx_libre(x, z, 0.8, k > 300) && !deja.some(q => Math.hypot(x - q.x, z - q.z) < 8)) return { x, z };
  }
  return null;
}
function cx_zoneCentre(nom) { const z = (cx_sauf(() => ME.monde.zones) || []).find(q => q.nom === nom); return z ? z.centre : null; }
function cx_entree(mot, zone) {
  const e = (cx_sauf(() => grottes_entrees.liste) || []).find(q => String(q.nom).indexOf(mot) >= 0);
  return e ? { x: e.x, z: e.z } : cx_zoneCentre(zone);
}
function cx_chercherSpots() {
  const sp = [], poser = (id, p) => { if (p) sp.push({ id, x: p.x, z: p.z, y: 0, mesh: null }); };
  // le galet : sur la berge du ruisseau, un peu à l'écart du pont
  const pt = cx_sauf(() => pontEssais().spot);
  if (pt) {
    const cs = Math.cos(pt.a), sn = Math.sin(pt.a); let p = null;
    for (const lx of [6, -6, 7.5, -7.5, 5.2, -5.2, 9, -9]) for (const lz of [2.0, -2.0, 2.6, -2.6, 1.7, -1.7, 3.2, -3.2]) {
      if (p) break; const x = pt.x + lx * cs + lz * sn, z = pt.z - lx * sn + lz * cs;
      if (cx_libre(x, z, 0.5, true)) p = { x, z };
    }
    poser("galet", p || cx_anneau(pt.x, pt.z, 6, 12, 11, sp));
  }
  poser("granite", cx_anneau0(cx_entree("montagne", "rochers et montagne"), 5, 12, 21, sp));
  poser("ardoise", cx_anneau0(cx_entree("mine", "vieille mine"), 5, 12, 31, sp));
  poser("calcaire", cx_anneau0(cx_entree("falaises", "falaises du vent"), 5, 12, 41, sp));
  poser("gres", cx_anneau0(cx_zoneCentre("falaises du vent"), 14, 34, 51, sp));
  sp.forEach(s => { s.y = cx_sol(s.x, s.z); });
  return sp;
}
function cx_anneau0(c, r0, r1, g, sp) { return c ? cx_anneau(c.x, c.z, r0, r1, g, sp) : null; }

// ---------- un seul petit maillage par roche (une pierre et deux petites, fusionnées) ----------
function cx_pierre3d(R, idx) {
  const morceaux = [[0, 0, 0, 1, 1], [R.ech[0] * 1.25, R.ech[2] * 0.55, 0.6, 0.34, 0.8], [-R.ech[0] * 0.8, -R.ech[2] * 0.9, 1.9, 0.26, 0.7]], pos = [];
  morceaux.forEach((q, m) => {
    const g = new THREE.IcosahedronGeometry(1, R.id === "galet" || R.id === "gres" || R.id === "calcaire" ? 2 : 1), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      const j = 1 + (cx_hash(Math.round(x * 50) + idx * 7 + m * 3, Math.round(y * 50) + Math.round(z * 50)) - 0.5) * (R.id === "galet" ? 0.08 : R.id === "granite" ? 0.34 : R.id === "ardoise" ? 0.2 : 0.2);
      x *= j * R.ech[0] * q[3] * 1.5; y = Math.max(y, -0.2) * j * R.ech[1] * q[4] * 1.6; z *= j * R.ech[2] * q[3] * 1.5;
      const cs = Math.cos(q[2]), sn = Math.sin(q[2]);
      pos.push(q[0] + x * cs - z * sn, y, q[1] * (m ? 1 : 0) + x * sn + z * cs);
    }
    g.dispose();
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: R.couleur, flatShading: true }));
}
function cx_montrer(s, vis) {
  if (vis && !s.mesh) { s.mesh = cx_pierre3d(PAR_ID[s.id], IDS.indexOf(s.id) + 1); s.mesh.position.set(s.x, s.y + 0.02, s.z); s.mesh.rotation.y = cx_hash(s.x, s.z) * 6.28; s.mesh.castShadow = false; s.mesh.matrixAutoUpdate = false; s.mesh.updateMatrix(); ME.groupe.add(s.mesh); }
  if (s.mesh) s.mesh.visible = !!vis;
}
function majCailloux(dt, t, jp) {
  if (!ME.pret || !jp) return;
  if (!ME.spots) { cx_sauf(() => lieuxEssais().forcer()); ME.spots = cx_chercherSpots() || []; }
  ME.dernier += dt || 0;
  if (ME.dernier < 0.4) return;
  ME.dernier = 0;
  for (const s of ME.spots) { const ok = Math.hypot(jp.x - s.x, jp.z - s.z) < PORTEE; if (ok || s.mesh) cx_montrer(s, ok); }
}
function caillouxProche(p) {
  if (!ME.pret || !p || !ME.spots || ME.fenetre) return null;
  const d = cx_donnees(); if (!d) return null;
  for (const s of ME.spots) {
    if (Math.hypot(p.x - s.x, p.z - s.z) > RAYON_E) continue;
    const R = PAR_ID[s.id], v = !!d.vues[s.id];
    return { texte: v ? "Appuie sur E pour revoir " + R.art + " (sa fiche)" : "Appuie sur E pour regarder cette pierre à la loupe", faire: () => (v ? cx_fiche(s.id, "") : cx_regarder(s.id, Math.round(s.x * 7 + s.z * 13))) };
  }
  return null;
}
function construireCailloux(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.spots = null; ME.fenetre = false; ME.pret = true;
}

// ---------- l'onglet « Cailloux » du carnet ----------
function caillouxHtml() {
  const d = cx_donnees();
  let h = "<div id='cx_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪨 Ma boîte à cailloux</h3><button type='button' class='k_btn' onclick='caillouxEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La boîte apparaît quand une partie est lancée.</p></div>";
  h += "<p>Cinq vraies roches se cachent dans le monde : un galet au bord du ruisseau, du granite, de l'ardoise et du calcaire près des grottes, du grès sur la falaise. Appuie sur E près d'une pierre pour la regarder à la loupe.</p>";
  h += "<img alt='Ma boîte à cailloux : " + cx_nb(d) + " cases remplies sur 5' style='display:block;width:min(100%,560px);height:auto;border-radius:10px;border:3px solid #6c4a28;margin:8px auto' width='600' height='190' src='" + cx_imgBoite(d.vues) + "'>";
  h += "<p><b>" + esc(cx_defiTxt(d)) + "</b></p>";
  ROCHES.forEach(R => {
    const v = !!d.vues[R.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a98;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap'>" + (v ? cx_vignette(R.id, 150).replace("<img ", "<img style='border-radius:10px;border:2px solid #8a7a5a;flex:none;max-width:100%;height:auto' ") : "<span style='font-size:2em;width:72px;text-align:center;flex:none' aria-hidden='true'>🪨</span>") +
      "<div style='flex:1;min-width:200px'><b>" + esc(v ? R.nom : "Roche à trouver") + "</b><br>" + (v ? "Pour la reconnaître : " + esc(R.trait) + ". " + esc(R.s) + " <i>Petit test : " + esc(R.test.texte) + "</i>" : "À chercher " + esc(R.ou) + " (touche E).") + "</div></div>";
  });
  return h + "<p style='font-size:.9em'>" + esc(DANS_LE_JEU + " " + PRUDENCE) + "</p></div>";
}
function caillouxEcouter() { cx_sauf(() => { const el = document.getElementById("cx_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "cailloux" }); }); }

function caillouxEssais() {
  return { pret: ME.pret, donnees: cx_donnees(), fenetre: ME.fenetre, groupe: ME.groupe, spots: (ME.spots || []).map(s => ({ id: s.id, x: s.x, z: s.z, y: s.y, vis: !!(s.mesh && s.mesh.visible) })), pos: (ME.spots || []).map(s => ({ x: s.x, z: s.z })),
    objets: ME.groupe ? ME.groupe.children.reduce((n, g) => n + (g.visible ? 1 : 0), 0) : 0, regarder: cx_regarder, trouve: cx_trouve, fiche: cx_fiche, trois: cx_trois, ROCHES: ROCHES, dessin: cx_dessin, img: cx_img };
}

cx_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("cailloux", "Cailloux", caillouxHtml, "village"); });
window.construireCailloux = construireCailloux; window.majCailloux = majCailloux; window.caillouxProche = caillouxProche; window.caillouxComplet = caillouxComplet;
window.caillouxHtml = caillouxHtml; window.caillouxEcouter = caillouxEcouter; window.caillouxEssais = caillouxEssais;
})();
