// lieux.js : les lieux récents sur la carte (Codeur 117).
// Sur la grande carte et la mini-carte (exploration.js), de petites icônes marquent les lieux récents, SEULEMENT une fois découverts :
// refuge, pépinière, potager, compost, poubelle de tri, feu de camp, musée, panneau des marées, Lou ; flaques (marée basse).
// Chaque icône a une FORME, une COULEUR et une lettre (lisible aussi avec « Couleurs pour daltoniens » : palette sûre, contour noir épais).
// Un lieu est découvert quand le joueur passe à moins de 14 m (donc aussi quand il l'utilise).
// INTERFACE : lieuxMaj(dt, joueurPos) à chaque image (appelé par exploration.js) ; lieuxDessiner(g, versPx, mini) ; lieuxLegende(g, S) ;
// lieuxEssais() pour les tests. DONNÉES : partie.lieux = { id: 1 } (absent dans les anciennes sauvegardes : recréé sans erreur).
"use strict";
(function () {
const RAYON = 14;
let LIEUX = [
  // id, nom, forme, couleur normale, couleur daltoniens, lettre
  { id: "refuge", nom: "Refuge", forme: "maison", c: "#59c24a", d: "#009e73", l: "R" },
  { id: "pepiniere", nom: "Pépinière", forme: "feuille", c: "#2fae6a", d: "#56b4e9", l: "P" },
  { id: "potager", nom: "Potager", forme: "carre", c: "#e8873a", d: "#d55e00", l: "J" },
  { id: "compost", nom: "Compost", forme: "triangle", c: "#9a6a3a", d: "#e69f00", l: "C" },
  { id: "tri", nom: "Poubelle de tri", forme: "hexagone", c: "#3a8fe0", d: "#0072b2", l: "T" },
  { id: "feu", nom: "Feu de camp", forme: "flamme", c: "#ff5a2a", d: "#cc79a7", l: "F" },
  { id: "musee", nom: "Musée", forme: "losange", c: "#a070e0", d: "#f0e442", l: "M" },
  { id: "maree", nom: "Panneau des marées", forme: "etoile", c: "#33c8d8", d: "#56b4e9", l: "E" },
  { id: "lou", nom: "Lou (trésors)", forme: "croix", c: "#ffd23a", d: "#e69f00", l: "L" },
  { id: "ferme", nom: "Ferme (enclos)", forme: "cercle", c: "#f08cc0", d: "#ffffff", l: "A" },
  { id: "rucher", nom: "Rucher (de loin)", forme: "pentagone", c: "#e6a817", d: "#999999", l: "H" },
  { id: "pollin", nom: "Fleurs et insectes", forme: "fleur", c: "#d8559e", d: "#cc79a7", l: "B" },
  { id: "meteo", nom: "Station météo", forme: "soleil", c: "#b8d84a", d: "#e69f00", l: "S" },
  { id: "moulin", nom: "Moulin à eau", forme: "pentagone", c: "#4aa3e0", d: "#0072b2", l: "R" },
  { id: "eolienne", nom: "Éolienne", forme: "losange", c: "#2f8fc8", d: "#56b4e9", l: "W" },
  { id: "atelier", nom: "Atelier de réparation", forme: "carre", c: "#2fa88a", d: "#009e73", l: "X" },
  { id: "comptage", nom: "Comptage des oiseaux", forme: "triangle", c: "#3a8ad8", d: "#0072b2", l: "O" },
  { id: "cadran", nom: "Cadran solaire", forme: "cercle", c: "#e0a020", d: "#e69f00", l: "D" },
  { id: "pont", nom: "Ponts du ruisseau", forme: "pont", c: "#4aa8c8", d: "#0072b2", l: "Y" },
  { id: "biblio", nom: "Petite bibliothèque", forme: "livre", c: "#d6781f", d: "#e69f00", l: "K" },
  { id: "chene", nom: "Grand chêne", forme: "feuille", c: "#7a9a1a", d: "#e69f00", l: "Q" },
  { id: "sol", nom: "Petites bêtes du sol", forme: "hexagone", c: "#a0693c", d: "#f0e442", l: "V" },
  { id: "empreintes", nom: "Empreintes de l'étang", forme: "losange", c: "#a8743a", d: "#cc79a7", l: "Z" },
  { id: "pluvio", nom: "Pluviomètre du jardin", forme: "goutte", c: "#4a9ad8", d: "#0072b2", l: "U" },
  { id: "ricochets", nom: "Ricochets (étang)", forme: "cercle", c: "#3aa0b8", d: "#56b4e9", l: "3" },
  { id: "graines", nom: "Graines voyageuses", forme: "feuille", c: "#9aa82a", d: "#e69f00", l: "I" },
  { id: "herbes", nom: "Coin des herbes", forme: "feuille", c: "#7a5ab0", d: "#cc79a7", l: "6" },
  { id: "cailloux", nom: "Cailloux (collection)", forme: "hexagone", c: "#8a8f98", d: "#999999", l: "8" },
  { id: "mare", nom: "Mare (épuisette)", forme: "goutte", c: "#2f78c8", d: "#e69f00", l: "G" },
  { id: "nocturne", nom: "Balade du soir", forme: "lune", c: "#7a86d8", d: "#ffffff", l: "N" },
  { id: "flaque", nom: "Flaques (marée basse)", forme: "goutte", c: "#7fd8ff", d: "#0072b2", l: "~" },
];
let PAR_ID = {}; for (const l of LIEUX) PAR_ID[l.id] = l;
// Codeur 386 : un monde « profil » (monde.profil.lieux = [{ id, nom, forme, c, d, l, pos: [{x,z}, ...] }], mêmes champs que LIEUX + les positions) remplace la liste ;
// sans profil, rien ne change (monde 1). Appelé au début de chaque fonction publique ; ne fait le travail qu'une fois.
let profilLu = false, profilPos = null;
function lireProfil() {
  if (profilLu) return;
  let P = null; try { P = typeof monde !== "undefined" && monde ? monde.profil : null; } catch (e) { P = null; }
  if (!P) return;   // pas encore de monde (ou monde 1) : on réessaiera tant qu'il n'y a pas de profil, c'est gratuit
  profilLu = true;
  LIEUX = (P.lieux || []).map(l => ({ id: l.id, nom: l.nom, forme: l.forme, c: l.c, d: l.d, l: l.l }));
  PAR_ID = {}; for (const l of LIEUX) PAR_ID[l.id] = l;
  profilPos = {}; for (const l of P.lieux || []) profilPos[l.id] = (l.pos || []).map(pt).filter(Boolean);
}
let pos = {};            // id -> [{x,z}] positions connues
let tCalc = 0, flaquesVis = [];

function dalto() { try { return typeof reglages !== "undefined" && reglages.daltonien === true; } catch (e) { return false; } }
function donnees() {
  try {
    if (typeof partie === "undefined" || !partie) return null;
    if (!partie.lieux || typeof partie.lieux !== "object" || Array.isArray(partie.lieux)) partie.lieux = {};
    return partie.lieux;
  } catch (e) { return null; }
}
function pt(o) { return o && isFinite(o.x) && isFinite(o.z) ? { x: +o.x, z: +o.z } : null; }
function lire(f) { try { return f(); } catch (e) { return null; } }
function recalculer() {
  lireProfil();
  if (profilPos) { pos = {}; for (const id in profilPos) pos[id] = profilPos[id].slice(); flaquesVis = []; return; }
  const p = {};
  const un = (id, o) => { const q = pt(o); if (q) (p[id] = p[id] || []).push(q); };
  un("refuge", lire(() => etatRefuge().centre));
  const pe = lire(() => pepiniereEssais()); if (pe) un("pepiniere", pe.table);
  const po = lire(() => potagerEssais().pos); if (po) { if (Array.isArray(po)) po.forEach(q => un("potager", q)); else if (isFinite(po.x)) un("potager", po); }
  const co = lire(() => compostEssais()); if (co) { un("compost", co.posBac); un("tri", co.posTri); }
  un("feu", lire(() => feucampEssais().pos));
  un("musee", lire(() => museePorte()));
  const me = lire(() => mareeEssais());
  if (me) { un("maree", me.panneau); flaquesVis = me.flaques.filter(f => f.visible).map(f => ({ x: f.x, z: f.z })); } else flaquesVis = [];
  un("ferme", lire(() => fermeEssais().pos));
  const ab = lire(() => abeillesEssais()); if (ab) { un("rucher", ab.rucher); un("pollin", ab.panneau); }
  un("meteo", lire(() => meteoEssais().pos));
  un("moulin", lire(() => energieEssais().moulin)); un("eolienne", lire(() => energieEssais().eoli));
  un("atelier", lire(() => atelierEssais().centre));
  { const cp = lire(() => comptageEssais()); if (cp) { cp.spots.forEach(q => un("comptage", q)); const r = lire(() => cp.refuge()); if (r) un("comptage", r); } }
  un("cadran", lire(() => cadranEssais().spot));
  un("pont", lire(() => pontEssais().spot));
  un("chene", lire(() => arbreEssais().pos));
  un("biblio", lire(() => biblioEssais().centre));
  un("nocturne", lire(() => nocturneEssais().pos));
  { const ma = lire(() => mareEssais()); if (ma && Array.isArray(ma.pos)) ma.pos.forEach(q => un("mare", q)); }
  un("sol", lire(() => solEssais().c));
  { const em = lire(() => empreintesEssais()); if (em && Array.isArray(em.departs)) em.departs.forEach(q => un("empreintes", q)); }
  un("pluvio", lire(() => pluvioEssais().pos));
  un("ricochets", lire(() => ricochetsEssais().pos[0]));
  { const gp = lire(() => grainesEssais().pos); if (Array.isArray(gp)) gp.forEach(q => un("graines", q)); }
  un("herbes", lire(() => herbesEssais().pos));
  { const cp = lire(() => caillouxEssais().pos); if (Array.isArray(cp)) cp.forEach(q => un("cailloux", q)); }
  un("lou", lire(() => orientationPourEssais().lou));
  pos = p;
}
function lieuxMaj(dt, jp) {
  lireProfil();
  const now = performance.now(); if (now < tCalc) return; tCalc = now + 500;   // toutes les 0,5 s réelles (pas de dt : il est plafonné)
  const d = donnees(); if (!d || !jp) return;
  recalculer();
  let nouveau = false;
  for (const id in pos) { if (d[id]) continue; for (const q of pos[id]) if (Math.hypot(q.x - jp.x, q.z - jp.z) < RAYON) { d[id] = 1; nouveau = true; break; } }
  if (!d.flaque) for (const q of flaquesVis) if (Math.hypot(q.x - jp.x, q.z - jp.z) < RAYON) { d.flaque = 1; nouveau = true; break; }
  if (nouveau) { try { sauver(); } catch (e) { /* rien */ } }
}

// ---------- dessin ----------
function trace(g, forme, r) {
  g.beginPath();
  if (forme === "maison") { g.moveTo(-r, r * 0.8); g.lineTo(-r, -r * 0.1); g.lineTo(0, -r); g.lineTo(r, -r * 0.1); g.lineTo(r, r * 0.8); }
  else if (forme === "pentagone") for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + Math.PI * 2 / 5 * i; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); }
  else if (forme === "fleur") for (let i = 0; i <= 60; i++) { const a = Math.PI * 2 * i / 60, rr = r * (0.88 + 0.17 * Math.cos(5 * a)); g[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); }
  else if (forme === "soleil") for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + Math.PI / 8 * i, rr = i % 2 ? r * 0.72 : r * 1.12; g[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); }
  else if (forme === "lune") { g.moveTo(r * 0.45, -r); g.quadraticCurveTo(-r * 1.6, 0, r * 0.45, r); g.quadraticCurveTo(-r * 0.3, 0, r * 0.45, -r); }
  else if (forme === "carre") g.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7);
  else if (forme === "triangle") { g.moveTo(0, -r); g.lineTo(r, r * 0.85); g.lineTo(-r, r * 0.85); }
  else if (forme === "hexagone") for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  else if (forme === "losange") { g.moveTo(0, -r * 1.1); g.lineTo(r, 0); g.lineTo(0, r * 1.1); g.lineTo(-r, 0); }
  else if (forme === "etoile") for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + Math.PI / 5 * i, rr = i % 2 ? r * 0.5 : r * 1.1; g[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); }
  else if (forme === "croix") { const a = r * 0.4; g.moveTo(-a, -r); g.lineTo(a, -r); g.lineTo(a, -a); g.lineTo(r, -a); g.lineTo(r, a); g.lineTo(a, a); g.lineTo(a, r); g.lineTo(-a, r); g.lineTo(-a, a); g.lineTo(-r, a); g.lineTo(-r, -a); g.lineTo(-a, -a); }
  else if (forme === "goutte") { g.moveTo(0, -r * 1.1); g.quadraticCurveTo(r * 1.1, r * 0.2, 0, r); g.quadraticCurveTo(-r * 1.1, r * 0.2, 0, -r * 1.1); }
  else if (forme === "flamme") { g.moveTo(0, -r * 1.1); g.quadraticCurveTo(r * 1.1, -r * 0.1, r * 0.6, r * 0.7); g.quadraticCurveTo(0, r * 1.2, -r * 0.6, r * 0.7); g.quadraticCurveTo(-r * 1.1, -r * 0.1, 0, -r * 1.1); }
  else if (forme === "pont") { g.moveTo(-r, r * 0.8); g.lineTo(-r, -r * 0.35); g.lineTo(r, -r * 0.35); g.lineTo(r, r * 0.8); g.lineTo(r * 0.5, r * 0.8); g.quadraticCurveTo(r * 0.45, r * 0.05, 0, r * 0.05); g.quadraticCurveTo(-r * 0.45, r * 0.05, -r * 0.5, r * 0.8); }
  else if (forme === "livre") { g.moveTo(-r, -r * 0.65); g.lineTo(0, -r * 0.3); g.lineTo(r, -r * 0.65); g.lineTo(r, r * 0.8); g.lineTo(0, r * 0.45); g.lineTo(-r, r * 0.8); }
  else if (forme === "feuille") { g.moveTo(0, -r * 1.1); g.quadraticCurveTo(r * 1.2, -r * 0.2, 0, r); g.quadraticCurveTo(-r * 1.2, -r * 0.2, 0, -r * 1.1); }
  else g.arc(0, 0, r, 0, Math.PI * 2);
  g.closePath();
}
function icone(g, l, x, y, r, dal, avecLettre) {
  g.save(); g.translate(x, y); g.lineJoin = "round";
  trace(g, l.forme, r);
  g.fillStyle = dal ? l.d : l.c; g.fill();
  g.lineWidth = dal ? Math.max(2.5, r * 0.3) : Math.max(1.5, r * 0.18); g.strokeStyle = dal ? "#000" : "#1c2230"; g.stroke();
  if (avecLettre) {
    g.font = "bold " + Math.round(r * 1.05) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const clair = dal ? (l.d === "#f0e442" || l.d === "#56b4e9" || l.d === "#e69f00" || l.d === "#ffffff" || l.d === "#999999") : (l.c === "#ffd23a" || l.c === "#7fd8ff" || l.c === "#33c8d8" || l.c === "#59c24a" || l.c === "#f08cc0" || l.c === "#e6a817" || l.c === "#b8d84a");
    g.fillStyle = clair ? "#111" : "#fff"; g.fillText(l.l, 0, r * 0.08);
  }
  g.restore();
}
// g : contexte 2D ; versPx(x, z) -> [px, py] ou null (hors de la carte) ; r : rayon de l'icône ; avecLettre : lettre dans l'icône
function lieuxDessiner(g, versPx, r, avecLettre) {
  lireProfil();
  const d = donnees(); if (!d) return;
  const dal = dalto();
  g.save(); g.textBaseline = "alphabetic";
  for (const l of LIEUX) {
    if (!d[l.id]) continue;
    const liste = l.id === "flaque" ? flaquesVis : (pos[l.id] || []);
    for (const q of liste) { const c = versPx(q.x, q.z); if (c) icone(g, l, c[0], c[1], l.id === "flaque" ? r * 0.7 : r, dal, avecLettre && l.id !== "flaque"); }
  }
  g.restore();
}
// Encart zoomé du village du pré (Codeur 119) : les icônes du village se touchent sur la grande carte ; avec au moins 2 lieux
// découverts au village, un petit cadre jaune entoure le village sur la carte et un encart l'agrandit dans un coin (icônes écartées).
const VILLAGE = ["refuge", "pepiniere", "potager", "compost", "tri", "feu", "musee", "ferme", "rucher", "pollin", "meteo", "eolienne", "atelier", "comptage", "cadran", "pont", "chene", "biblio", "nocturne", "sol", "pluvio"];
function lieuxEncart(g, S, versPx) {
  lireProfil();
  const d = donnees(); if (!d) return;
  const pts = [];
  for (const id of VILLAGE) if (d[id] && PAR_ID[id]) for (const q of (pos[id] || [])) pts.push({ l: PAR_ID[id], x: q.x, z: q.z });
  if (new Set(pts.map(p => p.l.id)).size < 2) return;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, demi = Math.max((Math.max(x1 - x0, z1 - z0)) / 2 + 8, 20);
  const a = versPx(cx - demi, cz - demi), b = versPx(cx + demi, cz + demi); if (!a || !b) return;
  const fw = b[0] - a[0], dal = dalto();
  let aff = S; try { aff = g.canvas.clientWidth || S; } catch (e) { /* rien */ }   // largeur affichée de la carte (la carte fait 560 px, réduite à ~360 sur téléphone)
  const etroit = aff < 480, m = 8;   // téléphone : encart plus petit, sous la légende (il ne couvre plus la plage en bas)
  const E = Math.round(etroit ? Math.min(S * 0.3, 168) : Math.min(S * 0.4, 230));
  let hL = 36; { const nv = LIEUX.filter(l => d[l.id]).length; if (nv) hL = Math.ceil(nv / 2) * 26 + 14 + 8; }
  const coins = etroit ? [[S - E - m, hL + m], [m, hL + m], [S - E - m, 36 + m]] : [[S - E - m, S - E - m], [S - E - m, 36 + m], [m, S - E - m - 22]];
  let c = coins[1];
  for (const k of coins) if (k[0] > b[0] + 6 || k[0] + E < a[0] - 6 || k[1] > b[1] + 6 || k[1] + E < a[1] - 6) { c = k; break; }
  g.save();
  g.strokeStyle = "#ffe34a"; g.lineWidth = 3; g.setLineDash([6, 3]); g.strokeRect(a[0], a[1], fw, fw); g.setLineDash([]);
  g.fillStyle = "rgba(30,50,30,.93)"; g.fillRect(c[0], c[1], E, E);
  g.strokeStyle = "#ffe34a"; g.lineWidth = 3; g.strokeRect(c[0] + 1.5, c[1] + 1.5, E - 3, E - 3);
  g.font = "bold " + (etroit ? 12 : 14) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#ffe34a"; g.fillText(tr(etroit ? "Village (zoom)" : "Village du pré (zoom)"), c[0] + E / 2, c[1] + 13);
  const r = Math.max(10, Math.round(E * 0.065)), top = 26, k = (E - 2 * r) / (2 * demi);
  const P = pts.map(p => ({ l: p.l, x: c[0] + r + (p.x - (cx - demi)) * k, y: c[1] + top + r + (p.z - (cz - demi)) * (E - top - 2 * r) / (2 * demi) }));
  const o = P.map(p => [p.x, p.y]);
  for (let it = 0; it < 60; it++) {   // on écarte les icônes qui se touchent
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, dd = Math.hypot(dx, dy), mn = r * 2.5;
      if (dd >= mn) continue; if (dd < 0.01) { dx = 1; dy = 0; dd = 1; }
      const f = (mn - dd) / 2 / dd; P[i].x -= dx * f; P[i].y -= dy * f; P[j].x += dx * f; P[j].y += dy * f;
    }
    for (const p of P) { p.x = Math.min(c[0] + E - r - 3, Math.max(c[0] + r + 3, p.x)); p.y = Math.min(c[1] + E - r - 3, Math.max(c[1] + top + r, p.y)); }
  }
  g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1;
  P.forEach((p, i) => { g.beginPath(); g.moveTo(o[i][0], o[i][1]); g.lineTo(p.x, p.y); g.stroke(); });
  for (const p of P) icone(g, p.l, p.x, p.y, r, dal, true);
  g.restore();
}
function lieuxLegende(g, S) {
  lireProfil();
  const d = donnees(); if (!d) return;
  const vus = LIEUX.filter(l => d[l.id]); if (!vus.length) return;
  const dal = dalto(), col = 2, lig = Math.ceil(vus.length / col), h = lig * 26 + 14, w = Math.min(S - 16, 400);
  g.save();
  g.fillStyle = "rgba(20,25,35,.82)"; g.fillRect(8, 8, w, h);
  g.strokeStyle = "#f4ead0"; g.lineWidth = 1; g.strokeRect(8.5, 8.5, w - 1, h - 1);
  g.font = "bold 16px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
  vus.forEach((l, i) => {
    const x = 8 + 6 + Math.floor(i / lig) * (w / col), y = 8 + 6 + (i % lig) * 26 + 12;
    icone(g, l, x + 10, y, 9, dal, false);
    g.fillStyle = "#fff"; g.fillText(tr(l.nom), x + 26, y);
  });
  g.restore();
}
function lieuxEssais() { lireProfil(); return { decouverts: Object.keys(donnees() || {}), pos, flaquesVis, forcer: () => { tCalc = 0; recalculer(); }, liste: LIEUX.map(l => l.id) }; }
window.lieuxMaj = lieuxMaj; window.lieuxDessiner = lieuxDessiner; window.lieuxLegende = lieuxLegende; window.lieuxEncart = lieuxEncart; window.lieuxEssais = lieuxEssais;
})();
