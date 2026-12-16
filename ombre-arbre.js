// ombre-arbre.js : MESURER UN ARBRE AVEC SON OMBRE (A-FAIRE, Codeur 205).
// Par temps ensoleillé et de jour (Soleil à au moins 30 degrés au-dessus de l'horizon : une ombre nette), près d'un vrai arbre du décor (chêne, hêtre, bouleau : decor.js, arbresFruitiers),
// on plante un bâton d'un mètre (le seul petit objet 3D, retiré à la fermeture), on mesure son ombre (au ruban, au dixième de mètre) puis l'ombre de l'arbre (à grands pas d'environ 50 cm),
// et on calcule la hauteur de l'arbre : rapport = ombre du bâton / bâton, puis hauteur = ombre de l'arbre / rapport. Trois réponses au choix, une erreur ne coûte rien (un indice), une aide pas à pas.
// TOUT EST CALCULÉ : la hauteur du Soleil vient de ambiance.heure avec la même géométrie que ambiance.js (le Soleil monte et descend sur un arc : direction (0,8 cos a ; sin a ; 0,35 sin a)),
// la longueur d'une ombre = hauteur / tan(hauteur du Soleil) = hauteur x K, avec K = (longueur horizontale de la direction) / (sa partie verticale). La hauteur de l'arbre = hauteur du modèle 3D x l'échelle de CET arbre.
// Hauteurs des modèles (mesurées sur les géométries de decor.js, échelle 1) : chêne 7,2 m, hêtre 8,8 m, bouleau 7,7 m.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, parents.js)
//   ombreArbreProche(p) -> null ou { texte, faire } ; ombreArbreComplet(partie) : trophée ; ombreArbreHtml() / ombreArbreEcouter() : onglet du carnet ; ombreArbreEssais()
// DONNÉES : partie.ombreArbre = { v, mes: { "x_z" : { esp, calc, vrai } }, defi (0/1), essais (nombre) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_ARBRE = 3, PIECES_DEFI = 10, RAYON_PLUS = 2.6, ELEV_MIN = 30, BATON = 1, PAS = 0.5, MAX_MES = 12;
const HM = { chene: 7.2, hetre: 8.8, bouleau: 7.7 };
const NOMS = { chene: "chêne", hetre: "hêtre", bouleau: "bouleau" };
const SECU = "Pour de vrai : on ne regarde jamais le Soleil, même avec des lunettes de soleil. On regarde seulement les ombres sur le sol.";
const DEHORS = "À faire dehors, avec un adulte : un jour de soleil, plante un bâton bien droit dans un sol plat et mesure son ombre. Mesure tout de suite après l'ombre de l'arbre (à grands pas, ou avec un mètre ruban). Les deux mesures doivent se faire presque au même moment, sinon le Soleil a bougé. Puis calcule comme dans le jeu. Le sol doit être plat et il faut du soleil.";
const MATIN_SOIR = "Le matin et le soir, le Soleil est bas dans le ciel : les ombres sont longues. Vers midi, il est haut : les ombres sont courtes. Mais le calcul marche toujours, parce que l'arbre et le bâton reçoivent les rayons du Soleil avec la même inclinaison au même moment : leurs ombres s'allongent ou raccourcissent de la même façon. Il faut seulement mesurer le bâton et l'arbre en même temps.";
const GRECE = "On raconte qu'un savant de la Grèce ancienne, Thalès, aurait mesuré de cette façon la hauteur d'une pyramide en Égypte : il aurait attendu le moment où l'ombre d'un bâton est aussi longue que le bâton, et mesuré à cet instant l'ombre de la pyramide. C'est une histoire très ancienne : on ne sait pas si elle est exacte, mais la méthode, elle, marche vraiment.";
const LOIN = "Le Soleil est si loin que ses rayons arrivent presque parallèles : c'est pour cela que le bâton et l'arbre ont des ombres qui se ressemblent.";

// ---------- petits outils ----------
function oa_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function oa_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function oa_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function oa_donner(n) { const p = oa_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; oa_sauf(() => majEquipe()); oa_sauf(() => sonEffet("piece")); } }
function oa_trophee() {
  let tro = ""; const p = oa_partie();
  oa_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
// un nombre en français : un chiffre après la virgule au plus (4 -> « 4 », 0,6 -> « 0,6 »)
function fm(x, dec) { const d = dec === undefined ? 1 : dec, k = Math.pow(10, d), r = Math.round(x * k) / k; return String(r).replace(".", ","); }
function oa_hh(h) { let e = Math.floor(h), m = Math.round((h - e) * 60); if (m === 60) { e++; m = 0; } return e + " h" + (m ? " " + (m < 10 ? "0" : "") + m : ""); }
function oa_cle(a) { return Math.round(a.x * 10) + "_" + Math.round(a.z * 10); }
function oa_donnees() {
  const p = oa_partie(); if (!p) return null;
  let d = p.ombreArbre;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ombreArbre = {};
  d.v = 1;
  if (!d.mes || typeof d.mes !== "object" || Array.isArray(d.mes)) d.mes = {};
  let n = 0;
  for (const k of Object.keys(d.mes)) {
    const m = d.mes[k];
    if (!/^-?\d+_-?\d+$/.test(k) || !m || typeof m !== "object" || !HM[m.esp] || !isFinite(m.calc) || !isFinite(m.vrai) || n >= MAX_MES) delete d.mes[k];
    else { m.calc = Math.max(0, Math.min(99, +m.calc)); m.vrai = Math.max(0, Math.min(99, +m.vrai)); n++; }
  }
  d.defi = d.defi ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  return d;
}
function oa_nb(d) { return d ? Object.keys(d.mes).length : 0; }
function ombreArbreComplet(p) { try { const d = p && p.ombreArbre; return !!d && !!d.defi && !!d.mes && typeof d.mes === "object" && Object.keys(d.mes).length >= 3; } catch (e) { return false; } }
function oa_defiTxt(d) { return d.defi ? "Défi réussi : tu as mesuré 3 arbres différents avec leur ombre !" : "Défi doux : mesurer 3 arbres différents (" + Math.min(3, oa_nb(d)) + " sur 3)."; }

// ---------- la géométrie du Soleil du jeu (la même que ambiance.js) ----------
function oa_geo(h) {
  const ang = (h - 6) / 12 * Math.PI, y = Math.sin(ang), hor = Math.hypot(Math.cos(ang) * 0.8, Math.sin(ang) * 0.35);
  if (!(y > 0.0001)) return { y: 0, hor, K: 1e9, elev: 0 };
  return { y, hor, K: hor / y, elev: Math.atan2(y, hor) * 180 / Math.PI };   // K = 1 / tan(hauteur du Soleil) : longueur de l'ombre d'un objet de 1 m
}
function oa_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function oa_etat() {
  const a = oa_amb(); if (!a || !isFinite(a.heure)) return { ok: false, raison: "?" };
  const h = a.heure;
  if (h < 6 || h >= 18) return { ok: false, raison: "nuit", h };
  const I = a.intensites || {}, met = oa_sauf(() => a.meteoActuelle()) || "beau";
  if ((met !== "beau" && met !== "vent") || Math.max(I.pluie || 0, I.orage || 0, I.neige || 0) > 0.25) return { ok: false, raison: "couvert", h };
  const g = oa_geo(h);
  if (g.elev < ELEV_MIN) return { ok: false, raison: "bas", h };
  return { ok: true, h, g };
}

// ---------- les arbres du décor ----------
const ME = { fenetre: false, arbres: null, baton: null };
function oa_listeArbres() {
  if (!ME.arbres || !ME.arbres.length) ME.arbres = (oa_sauf(() => arbresFruitiers()) || []).filter(a => HM[a.nom] && isFinite(a.s) && a.s > 0.3).map(a => ({ id: oa_cle(a), esp: a.nom, x: a.x, z: a.z, r: a.r || 0.5, H: HM[a.nom] * a.s }));
  return ME.arbres;
}
function oa_plusProche(p) {
  let m = null, dm = 1e9;
  for (const a of oa_listeArbres()) { const dd = Math.hypot(p.x - a.x, p.z - a.z); if (dd < a.r + RAYON_PLUS && dd < dm) { dm = dd; m = a; } }
  return m;
}
function ombreArbreProche(p) {
  if (!p || ME.fenetre) return null;
  const e = oa_etat(); if (!e.ok) return null;
  const a = oa_plusProche(p); if (!a) return null;
  if (!oa_donnees()) return null;
  return { texte: "Appuie sur E pour mesurer la hauteur de cet arbre avec son ombre", faire: () => oa_ouvrir(a, p) };
}

// ---------- le bâton planté (le seul objet 3D) ----------
function oa_planter(a, p) {
  oa_retirer();
  oa_sauf(() => {
    let dx = p.x - a.x, dz = p.z - a.z; const n = Math.hypot(dx, dz) || 1; dx = n < 0.01 ? 1 : dx / n; dz = n < 0.01 ? 0 : dz / n;
    const x = p.x + dx * 0.9, z = p.z + dz * 0.9;
    const g = new THREE.CylinderGeometry(0.02, 0.028, BATON, 6); g.translate(0, BATON / 2, 0);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xa87a44 }));
    m.position.set(x, oa_sauf(() => sol(x, z)) || 0, z); m.name = "ombre-arbre-baton";
    scene.add(m); ME.baton = m;
  });
}
function oa_retirer() {
  const m = ME.baton; ME.baton = null;
  if (m) oa_sauf(() => { if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); });
}

// ---------- les dessins (canvas 2D, vue de côté) ----------
const W = 600;
function oa_fs(n) { return Math.round(n * (innerWidth < 520 ? 1.4 : 1)); }   // téléphone : le dessin de 600 px est réduit à ~316 px, les écritures du dessin sont agrandies
function oa_ctr(c, t, x, y) { const w = c.measureText(t).width; c.fillText(t, Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x)), y); }   // texte centré, gardé dans le dessin
function oa_flecheH(c, x1, x2, y, txt, col) {
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  [[x1, x2 > x1 ? 1 : -1], [x2, x2 > x1 ? -1 : 1]].forEach(q => { c.beginPath(); c.moveTo(q[0], y); c.lineTo(q[0] + q[1] * 9, y - 5); c.lineTo(q[0] + q[1] * 9, y + 5); c.closePath(); c.fill(); });
  if (txt) { c.font = "bold " + oa_fs(17) + "px system-ui,sans-serif"; c.textAlign = "center"; c.fillText(txt, (x1 + x2) / 2, y - 7); }
}
function oa_fond(c, Hc, yg, dx, g, xe, yTip, xTip, sunPt) {
  const gr = c.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, "#bfe2f5"); gr.addColorStop(1, "#e9f4e0"); c.fillStyle = gr; c.fillRect(0, 0, W, Hc);
  c.fillStyle = "#8cc063"; c.fillRect(0, yg, W, Hc - yg); c.fillStyle = "#6fa84e"; c.fillRect(0, yg, W, 3);
}
// un rayon de Soleil : du bout de l'ombre (xe, yg) vers le Soleil en passant par le sommet (xt, yt) ; renvoie le point où il sort du dessin
function oa_rayon(c, xe, yg, xt, yt, Hc, dessiner) {
  const ux = xt - xe, uy = yt - yg, n = Math.hypot(ux, uy) || 1, vx = ux / n, vy = uy / n;
  let t = n; while (t < 2000) { const x = xe + vx * t, y = yg + vy * t; if (x < 28 || x > W - 28 || y < 28) break; t += 3; }
  if (dessiner) { c.save(); c.strokeStyle = "rgba(240,170,20,.85)"; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(xe, yg); c.lineTo(xe + vx * t, yg + vy * t); c.stroke(); c.restore(); }
  return { x: xe + vx * t, y: yg + vy * t };
}
function oa_soleil(c, p) {
  c.save(); c.translate(p.x, p.y);
  c.strokeStyle = "#f2a516"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 22, Math.sin(a) * 22); c.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); c.stroke(); }
  c.fillStyle = "#ffd23c"; c.beginPath(); c.arc(0, 0, 17, 0, 6.3); c.fill(); c.strokeStyle = "#e09a10"; c.lineWidth = 2; c.stroke(); c.restore();
}
function oa_angle(c, xe, yg, dx, elev, r) {
  const e = elev * Math.PI / 180;
  c.save(); c.strokeStyle = "#a35a00"; c.lineWidth = 2.5; c.beginPath();
  for (let i = 0; i <= 20; i++) { const a = e * i / 20, x = xe - dx * r * Math.cos(a), y = yg - r * Math.sin(a); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke(); c.fillStyle = "#7a4300"; c.font = "bold " + oa_fs(22) + "px system-ui,sans-serif"; c.textAlign = dx > 0 ? "left" : "right";
  c.fillText(Math.round(elev) + "°", xe + dx * 10, yg - 12); c.restore();
}
function oa_baton(c, xb, yg, sc) {
  c.fillStyle = "#a87a44"; c.strokeStyle = "#6a4a22"; c.lineWidth = 1.5; c.fillRect(xb - 3, yg - BATON * sc, 6, BATON * sc); c.strokeRect(xb - 3, yg - BATON * sc, 6, BATON * sc);
}
function oa_arbre(c, esp, xt, yg, Ht) {   // le sommet du dessin est exactement la hauteur Ht (en pixels)
  const f = { chene: { tr: 0.5, cy: 0.72, rx: 0.4, ry: 0.28, c: "#3f8a35", t: "#6e5338", w: 0.07 }, hetre: { tr: 0.55, cy: 0.7, rx: 0.2, ry: 0.3, c: "#4f8f3a", t: "#8a8478", w: 0.05 }, bouleau: { tr: 0.8, cy: 0.82, rx: 0.17, ry: 0.18, c: "#78b04a", t: "#efece4", w: 0.035 } }[esp];
  const w = Math.max(5, Ht * f.w);
  c.fillStyle = f.t; c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1.5; c.fillRect(xt - w / 2, yg - Ht * f.tr, w, Ht * f.tr); c.strokeRect(xt - w / 2, yg - Ht * f.tr, w, Ht * f.tr);
  c.fillStyle = f.c; c.beginPath(); c.ellipse(xt, yg - Ht * f.cy, Ht * f.rx, Ht * f.ry, 0, 0, 6.3); c.fill(); c.stroke();
  if (esp === "bouleau") { c.fillStyle = "#2d2b28"; for (let i = 0; i < 5; i++) c.fillRect(xt - w / 2, yg - Ht * (0.1 + i * 0.13), w * 0.7, 2); }
}
function oa_regle(c, x0, dx, y, mesure, sc, pas, hauteurTicks) {   // le ruban : de 0 jusqu'à « mesure » mètres, un trait toutes les « pas » mètres
  const len = mesure * sc;
  c.save(); c.fillStyle = "#ffd84a"; c.strokeStyle = "#8a6a00"; c.lineWidth = 1.5;
  if (len > 0) { c.fillRect(Math.min(x0, x0 + dx * len), y, len, 14); c.strokeRect(Math.min(x0, x0 + dx * len), y, len, 14); }
  c.fillStyle = "#5a4300"; c.font = "bold " + oa_fs(18) + "px system-ui,sans-serif"; c.textAlign = "center";
  const n = Math.round(mesure / pas + 1e-6);
  for (let i = 0; i <= n; i++) {
    const x = x0 + dx * i * pas * sc, grand = Math.abs(i * pas - Math.round(i * pas)) < 1e-6 || hauteurTicks;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + (grand ? 14 : 8)); c.stroke();
    if (Math.abs(i * pas - Math.round(i * pas)) < 1e-6 && (pas >= 0.5 ? true : Math.round(i * pas) % 1 === 0) && (n <= 12 || Math.round(i * pas) % 2 === 0)) c.fillText(String(Math.round(i * pas)), x, y + 33);
  }
  c.restore();
}
// mode « baton » : l'ombre du bâton, en gros ; mode « arbre » : l'arbre, le bâton et leurs deux ombres
function oa_dessin(c, o) {
  const dx = o.gauche ? 1 : -1;   // sens de l'ombre : le Soleil à gauche (matin) -> l'ombre part vers la droite
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  if (o.mode === "baton") {
    const Hc = 300, yg = 190, sc = 150, xb = o.gauche ? 170 : 430, xe = xb + dx * o.Lb * sc;
    oa_fond(c, Hc, yg);
    c.fillStyle = "rgba(30,50,20,.45)"; c.fillRect(Math.min(xb, xe), yg + 2, Math.abs(xe - xb), 9);
    oa_baton(c, xb, yg, sc);
    const s = oa_rayon(c, xe, yg, xb, yg - BATON * sc, Hc, true); oa_soleil(c, s); oa_angle(c, xe, yg, dx, o.g.elev, 40);
    c.fillStyle = "#3a2a10"; c.font = "bold " + oa_fs(22) + "px system-ui,sans-serif"; c.textAlign = "center";
    oa_ctr(c, "bâton : 1 m", xb - dx * 62, yg - BATON * sc / 2);
    oa_regle(c, xb, dx, yg + 16, o.m, sc, 0.1, false);
    c.setLineDash([4, 4]); c.strokeStyle = "rgba(90,50,10,.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(xe, yg - 4); c.lineTo(xe, yg + 56); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#5a2d00"; c.font = "bold " + oa_fs(20) + "px system-ui,sans-serif"; oa_ctr(c, "bout de l'ombre", xe, yg + 74);
    c.fillStyle = "#3a2a10"; c.font = "bold " + oa_fs(18) + "px system-ui,sans-serif"; c.textAlign = dx > 0 ? "left" : "right"; c.fillText("ruban : un trait = 10 cm, un chiffre = 1 m", dx > 0 ? 10 : W - 10, 292);
  } else {
    const Hc = 332, yg = 240, gap = 1.3 + 0.4 * o.H, sc = Math.max(8, Math.min(185 / o.H, 520 / (gap + o.La), 40));
    const xs = o.gauche ? 52 : W - 52, xt = xs + dx * gap * sc, xe = xt + dx * o.La * sc, xes = xs + dx * o.Lb * sc;
    oa_fond(c, Hc, yg);
    c.fillStyle = "rgba(30,50,20,.45)"; c.fillRect(Math.min(xt, xe), yg + 2, Math.abs(xe - xt), 9); c.fillRect(Math.min(xs, xes), yg + 2, Math.abs(xes - xs), 9);
    oa_baton(c, xs, yg, sc); oa_arbre(c, o.esp, xt, yg, o.H * sc);
    oa_rayon(c, xes, yg, xs, yg - BATON * sc, Hc, true);
    const s = oa_rayon(c, xe, yg, xt, yg - o.H * sc, Hc, true); oa_soleil(c, s); oa_angle(c, xe, yg, dx, o.g.elev, 34);
    c.fillStyle = "#3a2a10"; c.font = "bold " + oa_fs(20) + "px system-ui,sans-serif"; c.textAlign = "center"; oa_ctr(c, "bâton 1 m", xs, yg - BATON * sc - 10);
    const xd = xt - dx * ((o.esp === "chene" ? 0.4 : o.esp === "hetre" ? 0.2 : 0.17) * o.H * sc + 12), yh = yg - o.H * sc;
    c.strokeStyle = "#3a2a10"; c.lineWidth = 2; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(xd, yg); c.lineTo(xd, yh); c.stroke(); c.setLineDash([]);
    c.font = "bold " + oa_fs(34) + "px system-ui,sans-serif"; c.fillText("?", xd - dx * 16, yh + 40); c.font = "bold " + oa_fs(18) + "px system-ui,sans-serif"; oa_ctr(c, "hauteur", xd - dx * 16, yh + 60);
    oa_regle(c, xt, dx, yg + 16, o.m, sc, PAS, true);
    c.setLineDash([4, 4]); c.strokeStyle = "rgba(90,50,10,.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(xe, yg - 4); c.lineTo(xe, yg + 54); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#5a2d00"; c.font = "bold " + oa_fs(19) + "px system-ui,sans-serif"; c.textAlign = "center"; oa_ctr(c, "bout de l'ombre", xe, yg + (innerWidth < 520 ? 80 : 64));
    if (innerWidth >= 520) { c.fillStyle = "#3a2a10"; c.font = "bold 16px system-ui,sans-serif"; c.textAlign = dx > 0 ? "left" : "right"; c.fillText("graduations en mètres ; un grand pas = 50 cm", dx > 0 ? 10 : W - 10, 327); }   // téléphone : la phrase du dessus le dit déjà
  }
  c.restore();
}
function oa_img(o) {   // un dessin figé (pour les fiches)
  return oa_sauf(() => { const cv = document.createElement("canvas"); cv.width = W; cv.height = o.mode === "baton" ? 300 : 332; oa_dessin(cv.getContext("2d"), o); return cv.toDataURL("image/png"); }) || "";
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function oa_css() {
  if (document.getElementById("oa_css")) return;
  const s = document.createElement("style"); s.id = "oa_css";
  s.textContent =
    "#oa_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(30,34,20,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#oa_boite{background:#f6f3e6;color:#2a2a1e;border-radius:16px;border:6px solid #b0883a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#oa_boite h2{margin:0 0 8px;text-align:center}.oa_p{margin:6px 0;line-height:1.45}.oa_s{font-size:.9em;opacity:.9}.oa_ok{color:#1f6a3a;font-weight:700}.oa_no{color:#8a4a1a;font-weight:700}" +
    ".oa_cv{display:block;border-radius:12px;border:3px solid #b0883a;margin:8px auto;width:min(100%,560px);height:auto}" +
    ".oa_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.oa_act{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}.oa_col{flex-direction:column;align-items:stretch}.oa_col .oa_b{text-align:left}" +
    ".oa_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#ece3c4;color:#2a2a1e}" +
    ".oa_b.oa_v{background:#6a5a1e;color:#fff}.oa_b.oa_g{background:#66707a;color:#fff}.oa_b[disabled]{opacity:.5;cursor:default}.oa_b:focus{outline:3px solid #d58a1a}" +
    ".oa_ctl{display:flex;align-items:center;gap:8px;margin:8px 0}.oa_ctl input[type=range]{flex:1;min-width:0;height:44px;accent-color:#b0883a}.oa_ctl .oa_b{min-width:48px;padding:10px}" +
    ".oa_val{text-align:center;font-weight:700;font-size:1.1em;margin:4px 0}.oa_aide{background:#fff8dc;border:2px dashed #b0883a;border-radius:10px;padding:8px 12px;margin:8px 0}" +
    ".oa_barre{height:22px;border-radius:6px;margin:3px 0;color:#fff;font-weight:700;padding:0 8px;line-height:22px;box-sizing:border-box;white-space:nowrap;overflow:hidden}" +
    "@media (max-width:560px){#oa_boite{padding:12px}}@media (max-height:520px){.oa_cv{max-height:46vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function oa_touches() { try { return touches; } catch (e) { return {}; } }
function oa_fermer() {
  oa_retirer();
  if (!fond) { ME.fenetre = false; return; }
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  oa_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function oa_fenetre(titre, html, retour, texteVoix, touchesF, apres) {
  oa_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  oa_sauf(() => { for (const k in oa_touches()) oa_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "oa_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "oa_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "oa_nav"; b.appendChild(nav);
  if (retour) { const r = document.createElement("button"); r.type = "button"; r.className = "oa_b"; r.id = "oa_retour"; r.textContent = retour.t; r.addEventListener("click", retour.f); nav.appendChild(r); }
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "oa_b oa_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "ombre-arbre" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "oa_b oa_g"; fer.id = "oa_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => oa_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); oa_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector(".oa_b:not([disabled])") || fer; try { prem.focus({ preventScroll: true }); } catch (e) { prem.focus(); }
  b.scrollTop = 0;
}
function oa_versCarnet() {
  oa_fermer(); oa_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "ombrearbre"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le déroulement : une mesure ----------
let M = null;   // { a (l'arbre), h, g, gauche, Lb, La, mb, ma, ... }
function oa_ouvrir(a, p) {
  const e = oa_etat(); if (!e.ok) return;
  const d = oa_donnees(); if (!d) return;
  M = { a, h: e.h, g: e.g, gauche: e.h <= 12, Lb: BATON * e.g.K, La: a.H * e.g.K, mb: null, ma: null, faux: {} };
  oa_planter(a, p);
  oa_etapeBaton();
}
function oa_intro() {
  return "Il est " + oa_hh(M.h) + " et le Soleil brille : il est à " + Math.round(M.g.elev) + " degrés au-dessus de l'horizon. ";
}
function oa_ctl(id, min, max, step, val, unite) {
  return "<div class='oa_ctl'><button type='button' class='oa_b' id='" + id + "_m' aria-label='Moins'>−</button><input type='range' id='" + id + "' min='" + min + "' max='" + max + "' step='" + step + "' value='" + val + "' aria-label='" + String(unite).replace(/'/g, "&#39;") + "'><button type='button' class='oa_b' id='" + id + "_p' aria-label='Plus'>+</button></div>";
}
function oa_lierCtl(id, step, fn) {
  const r = document.getElementById(id), m = document.getElementById(id + "_m"), p = document.getElementById(id + "_p"); if (!r) return;
  const maj = () => fn(+r.value);
  r.addEventListener("input", maj);
  m.addEventListener("click", () => { r.value = String(Math.max(+r.min, +r.value - step)); maj(); });
  p.addEventListener("click", () => { r.value = String(Math.min(+r.max, +r.value + step)); maj(); });
}
function oa_neutre() { const m = document.getElementById("oa_msg"); if (m && m.className.indexOf("oa_no") >= 0) { m.className = "oa_p oa_s"; m.textContent = "Quand ton ruban arrive au bout de l'ombre, appuie sur « C'est mesuré ! »"; } }
function oa_etapeBaton() {
  const html = "<p class='oa_p'>" + esc(oa_intro()) + "Tu as planté un bâton droit de 1 mètre. Il a une ombre sur le sol. Avec le ruban jaune, mesure son ombre : amène le bout du ruban au bout de l'ombre.</p>" +
    "<canvas class='oa_cv' id='oa_cv' width='" + W + "' height='300' role='img' aria-label='Dessin vu de côté : un bâton de 1 mètre, son ombre sur le sol, un ruban à mesurer et le Soleil à " + Math.round(M.g.elev) + " degrés'></canvas>" +
    oa_ctl("oa_rg", 0, 25, 1, 0, "Longueur mesurée de l'ombre du bâton, en dixièmes de mètre") +
    "<p class='oa_val' id='oa_val' aria-live='polite'></p><p class='oa_p' id='oa_msg' role='status' aria-live='polite'>Un trait du ruban = 10 centimètres. Si tu te trompes, ce n'est pas grave : un message t'aide.</p>" +
    "<div class='oa_act'><button type='button' class='oa_b oa_v' id='oa_val1'>C'est mesuré !</button></div><p class='oa_p oa_s'>" + esc(SECU) + "</p>";
  oa_fenetre("Mesurer un arbre avec son ombre", html, null,
    "Mesurer un arbre avec son ombre. " + oa_intro() + "Tu as planté un bâton de 1 mètre. Mesure son ombre avec le ruban. " + SECU, { "1": () => oa_validerBaton() },
    () => {
      const c = document.getElementById("oa_cv").getContext("2d"); let v = 0;
      const maj = x => { oa_neutre(); v = x / 10; oa_dessin(c, { mode: "baton", gauche: M.gauche, g: M.g, Lb: M.Lb, m: v }); document.getElementById("oa_val").textContent = "Ton ruban : " + fm(v) + " m (" + Math.round(v * 100) + " cm)"; };
      maj(0); oa_lierCtl("oa_rg", 1, maj);
      document.getElementById("oa_val1").addEventListener("click", () => oa_validerBaton());
    });
}
function oa_validerBaton() {
  const r = document.getElementById("oa_rg"), msg = document.getElementById("oa_msg"); if (!r || !msg) return;
  const m = +r.value / 10, L = M.Lb;
  const dd = oa_donnees(); if (dd) dd.essais = Math.min(99999, dd.essais + 1);
  if (Math.abs(m - L) <= 0.1 + 1e-9) { M.mb = m; oa_sauf(() => sonEffet("soin")); oa_etapeArbre(); return; }
  msg.className = "oa_p oa_no";
  msg.textContent = m < L ? "Ton ruban est trop court : il n'arrive pas encore au bout de l'ombre. Avance-le encore un peu." : "Ton ruban est trop long : il dépasse le bout de l'ombre. Recule-le un peu.";
  oa_sauf(() => sonEffet("menu"));
}
function oa_etapeArbre() {
  const a = M.a;
  const html = "<p class='oa_p'>Bien mesuré : l'ombre du bâton fait <b>" + fm(M.mb) + " m</b>. Maintenant l'ombre du " + esc(NOMS[a.esp]) + ", au même moment. Pour de vrai, on la mesure à grands pas : un grand pas fait environ 50 centimètres, donc 2 pas font 1 mètre. Place le ruban de pas jusqu'au bout de l'ombre.</p>" +
    "<canvas class='oa_cv' id='oa_cv' width='" + W + "' height='332' role='img' aria-label='Dessin vu de côté : un " + esc(NOMS[a.esp]) + ", un bâton de 1 mètre, leurs ombres sur le sol et le Soleil à " + Math.round(M.g.elev) + " degrés'></canvas>" +
    oa_ctl("oa_rg", 0, 40, 1, 0, "Longueur de l'ombre de l'arbre, en grands pas de 50 centimètres") +
    "<p class='oa_val' id='oa_val' aria-live='polite'></p><p class='oa_p' id='oa_msg' role='status' aria-live='polite'>Tu n'as pas besoin d'être très précis : un pas, c'est déjà une bonne mesure.</p>" +
    "<div class='oa_act'><button type='button' class='oa_b oa_v' id='oa_val1'>C'est mesuré !</button></div>";
  oa_fenetre("L'ombre de l'arbre", html, null,
    "L'ombre de l'arbre. L'ombre du bâton fait " + fm(M.mb) + " mètre. Maintenant, mesure l'ombre de l'arbre à grands pas : un grand pas fait environ 50 centimètres.", { "1": () => oa_validerArbre() },
    () => {
      const c = document.getElementById("oa_cv").getContext("2d");
      const maj = x => { oa_neutre(); const v = x * PAS; oa_dessin(c, { mode: "arbre", gauche: M.gauche, g: M.g, esp: a.esp, H: a.H, La: M.La, Lb: M.Lb, m: v }); document.getElementById("oa_val").textContent = "Ton ruban : " + x + " pas = " + fm(v) + " m"; };
      maj(0); oa_lierCtl("oa_rg", 1, maj);
      document.getElementById("oa_val1").addEventListener("click", () => oa_validerArbre());
    });
}
function oa_validerArbre() {
  const r = document.getElementById("oa_rg"), msg = document.getElementById("oa_msg"); if (!r || !msg) return;
  const m = +r.value * PAS, L = M.La;
  const dd = oa_donnees(); if (dd) dd.essais = Math.min(99999, dd.essais + 1);
  if (Math.abs(m - L) <= PAS + 1e-9) { M.ma = m; oa_sauf(() => sonEffet("soin")); oa_etapeRapport(); return; }
  msg.className = "oa_p oa_no";
  msg.textContent = m < L ? "Ton ruban est trop court : il n'arrive pas au bout de l'ombre. Ajoute des pas." : "Ton ruban est trop long : il dépasse le bout de l'ombre. Enlève des pas.";
  oa_sauf(() => sonEffet("menu"));
}

// ---------- le calcul : deux questions à trois réponses ----------
function oa_trois(bonne, autres, graine) {   // trois valeurs différentes (texte), dans un ordre qui dépend de l'arbre
  const l = [{ t: bonne, ok: true, i: "" }];
  for (const x of autres) if (l.length < 3 && !l.some(y => y.t === x.t) && x.t !== "0") l.push({ t: x.t, ok: false, i: x.i });
  let k = 1; while (l.length < 3) { const t = fm(parseFloat(String(bonne).replace(",", ".")) + k * 1.5); if (!l.some(y => y.t === t)) l.push({ t, ok: false, i: "Ce n'est pas le bon calcul : regarde l'aide." }); k++; }
  return l.map((x, i) => ({ x, h: oa_hash(graine + i * 1.7, i + 2.3) })).sort((u, v) => u.h - v.h).map(q => q.x);
}
function oa_qcm(titre, intro, opts, aide, voix, onOk, onFaux) {
  const faux = {};
  let html = intro + "<p class='oa_p oa_s' id='oa_msg' role='status' aria-live='polite'>Choisis une réponse. Si tu te trompes, tu reçois un indice, sans aucune pénalité.</p><div class='oa_act oa_col'>" +
    opts.map((o, i) => "<button type='button' class='oa_b oa_v' id='oa_ch" + i + "'>" + (i + 1) + " : " + esc(o.t) + "</button>").join("") + "</div>" +
    "<div class='oa_act'><button type='button' class='oa_b' id='oa_aide_b' aria-expanded='false'>Aide pas à pas</button></div><div class='oa_aide' id='oa_aide' hidden>" + aide + "</div>";
  const touchesF = {}; opts.forEach((o, i) => { touchesF[String(i + 1)] = () => choisir(i); });
  oa_fenetre(titre, html, null, voix + " Les réponses sont : " + opts.map(o => o.t).join(", ") + ".", touchesF, () => {
    opts.forEach((o, i) => document.getElementById("oa_ch" + i).addEventListener("click", () => choisir(i)));
    const ab = document.getElementById("oa_aide_b"), ad = document.getElementById("oa_aide");
    ab.addEventListener("click", () => { ad.hidden = !ad.hidden; ab.setAttribute("aria-expanded", ad.hidden ? "false" : "true"); ab.textContent = ad.hidden ? "Aide pas à pas" : "Cacher l'aide"; });
  });
  function choisir(i) {
    const o = opts[i], dd = oa_donnees(); if (dd) dd.essais = Math.min(99999, dd.essais + 1);
    if (o.ok) { onOk(); return; }
    faux[i] = 1; const bt = document.getElementById("oa_ch" + i); if (bt) bt.disabled = true;
    const m = document.getElementById("oa_msg"); if (m) { m.className = "oa_p oa_no"; m.textContent = "Pas tout à fait. Indice : " + o.i; }
    oa_sauf(() => sonEffet("menu"));
    const reste = opts.map((q, j) => j).filter(j => !faux[j]); if (reste.length === 1) { const b2 = document.getElementById("oa_ch" + reste[0]); if (b2) b2.focus(); }
  }
}
function oa_etapeRapport() {
  const mb = M.mb, inv = 1 / mb;
  M.rapport = mb / BATON;
  const opts = oa_trois(fm(M.rapport), [
    { t: fm(inv), i: "tu as retourné la division : le rapport, c'est l'ombre du bâton ÷ le bâton, donc " + fm(mb) + " ÷ 1." },
    { t: fm(mb * 10), i: "c'est dix fois trop grand : l'ombre du bâton est de " + fm(mb) + " mètre, et le bâton fait 1 mètre." },
    { t: fm(mb + 1), i: "ce n'est pas une addition : on divise l'ombre du bâton par le bâton." }], Math.round(M.a.x * 7 + M.a.z * 13));
  const intro = "<p class='oa_p'>Ton bâton fait <b>1 m</b> et son ombre fait <b>" + fm(mb) + " m</b>. Premier calcul : le <b>rapport</b>, c'est l'ombre du bâton ÷ la hauteur du bâton. Combien fait " + fm(mb) + " ÷ 1 ?</p>";
  const aide = "<p class='oa_p'>Diviser par 1 ne change rien : " + fm(mb) + " ÷ 1 = " + fm(M.rapport) + ". Ce rapport dit : « pour 1 mètre de hauteur, l'ombre fait " + fm(M.rapport) + " m ». Tous les objets droits ont le même rapport au même moment.</p>";
  oa_qcm("Calcul 1 : le rapport", intro, opts, aide, "Calcul un : le rapport. Le bâton fait 1 mètre, son ombre fait " + fm(mb) + " mètre. Combien fait " + fm(mb) + " divisé par 1 ?", () => oa_etapeHauteur());
}
function oa_etapeHauteur() {
  const mb = M.mb, ma = M.ma, k = M.rapport;
  M.calcul = ma / k;   // hauteur calculée = ombre de l'arbre / rapport
  const c1 = Math.round(M.calcul * 10) / 10, oMul = Math.round(ma * k * 10) / 10;
  const autres = [
    { t: fm(oMul), i: "tu as multiplié (" + fm(ma) + " × " + fm(k) + "). Il faut DIVISER l'ombre de l'arbre par le rapport." },
    { t: fm(ma), i: "c'est la longueur de l'ombre de l'arbre, pas sa hauteur. " + (k < 1 ? "Le rapport est plus petit que 1 : l'arbre est PLUS HAUT que son ombre." : k > 1 ? "Le rapport est plus grand que 1 : l'arbre est plus court que son ombre." : "Ici le rapport est 1, mais regarde bien le calcul.") },
    { t: fm(c1 * 2), i: "c'est deux fois trop. Refais la division avec l'aide." },
    { t: fm(c1 / 2), i: "c'est deux fois trop petit. Refais la division avec l'aide." }];
  const opts = oa_trois(fm(c1), autres.filter(x => Math.abs(parseFloat(x.t.replace(",", ".")) - c1) >= 0.6), Math.round(M.a.x * 3 + M.a.z * 11));
  const intro = "<p class='oa_p'>L'ombre de l'arbre fait <b>" + fm(ma) + " m</b> et le rapport est <b>" + fm(k) + "</b>. Deuxième calcul : <b>hauteur de l'arbre = ombre de l'arbre ÷ rapport</b>. Combien fait " + fm(ma) + " ÷ " + fm(k) + " ? (Réponse arrondie au dixième.)</p>";
  const a10 = Math.round(ma * 10), b10 = Math.round(k * 10);
  const aide = "<p class='oa_p'>Pour diviser plus facilement, multiplie les deux nombres par 10 : " + fm(ma) + " ÷ " + fm(k) + " = " + a10 + " ÷ " + b10 + ".</p><p class='oa_p'>" + a10 + " ÷ " + b10 + " = " + fm(M.calcul, 2) + ", donc environ <b>" + fm(c1) + " m</b>.</p>" +
    "<p class='oa_p'>Pour vérifier : " + fm(c1) + " m de hauteur, avec un rapport de " + fm(k) + ", donnent une ombre de " + fm(c1 * k) + " m, proche de ta mesure (" + fm(ma) + " m).</p>";
  oa_qcm("Calcul 2 : la hauteur", intro, opts, aide, "Calcul deux : la hauteur de l'arbre. Elle est égale à l'ombre de l'arbre, " + fm(ma) + " mètres, divisée par le rapport, " + fm(k) + ".", () => oa_resultat(c1));
}

// ---------- le résultat ----------
function oa_resultat(c1) {
  const d = oa_donnees(), a = M.a, vrai = a.H, cle = a.id;
  const nouveau = !d.mes[cle];
  let plus = "Bravo ! Tu as mesuré ce " + NOMS[a.esp] + " : environ " + fm(c1) + " m.";
  if (nouveau && oa_nb(d) < MAX_MES) {
    d.mes[cle] = { esp: a.esp, calc: Math.round(c1 * 10) / 10, vrai: Math.round(vrai * 10) / 10 };
    oa_donner(PIECES_ARBRE); plus += " Nouvel arbre mesuré dans le carnet ! +" + PIECES_ARBRE + " pièces.";
    oa_sauf(() => ajouterAuJournal("J'ai mesuré un " + NOMS[a.esp] + " avec son ombre : environ " + fm(c1) + " m (le vrai : " + fm(vrai) + " m)."));
    if (!d.defi && oa_nb(d) >= 3) { d.defi = 1; oa_donner(PIECES_DEFI); plus += " Défi réussi : 3 arbres mesurés ! +" + PIECES_DEFI + " pièces."; oa_sauf(() => ajouterAuJournal("J'ai mesuré 3 arbres différents avec leur ombre.")); }
    plus += oa_trophee();
    oa_sauf(() => sauver());
  } else if (!nouveau) plus += " Cet arbre était déjà dans ton carnet.";
  oa_retirer();
  const v1 = Math.round(vrai * 10) / 10, ab = Math.round(Math.abs(c1 - v1) * 10) / 10, pc = ab / v1 * 100;   // l'écart est calculé avec les nombres affichés : la soustraction est juste à l'écran
  const exB = Math.round(M.Lb * 100) / 100, exA = Math.round(M.La * 100) / 100;   // les ombres exactes, au centimètre : la division affichée est faite avec ces nombres-là
  const max = Math.max(c1, vrai, 1);
  const barres = "<div aria-hidden='true'><div class='oa_barre' style='width:" + Math.round(c1 / max * 100) + "%;background:#6a5a1e'>ton calcul : " + fm(c1) + " m</div><div class='oa_barre' style='width:" + Math.round(vrai / max * 100) + "%;background:#2f7a3a'>l'arbre du jeu : " + fm(vrai) + " m</div></div>";
  let cmp = "Ton calcul donne environ <b>" + fm(c1) + " m</b>. L'arbre du jeu fait en vrai <b>" + fm(vrai) + " m</b> (c'est la vraie hauteur de l'arbre du monde 3D). L'écart est de " + fm(ab) + " m (" + Math.round(pc) + " %). ";
  cmp += ab <= 0.05 ? "C'est parfait !" : "Cet écart est normal : tu as arrondi tes mesures. L'ombre du bâton exacte est de " + fm(exB, 2) + " m et tu as pris " + fm(M.mb) + " m ; l'ombre de l'arbre exacte est de " + fm(exA, 2) + " m et tu as pris " + fm(M.ma) + " m. Avec les mesures exactes, " + fm(exA, 2) + " ÷ " + fm(exB, 2) + " = " + fm(exA / exB) + " m : à peu près la hauteur de l'arbre ! " + (M.mb < 0.8 ? "Quand l'ombre du bâton est courte, une toute petite erreur de mesure pèse beaucoup dans la division." : "");
  // le même arbre à 3 moments : calculé
  const hs = [8, 12, 16], lig = hs.map(h => { const g = oa_geo(h), b2 = Math.round(g.K * 100) / 100, a2 = Math.round(vrai * g.K * 100) / 100; return "à " + h + " h, le Soleil est à " + Math.round(g.elev) + "° : ombre du bâton " + fm(b2, 2) + " m, ombre de l'arbre " + fm(a2, 2) + " m, et " + fm(a2, 2) + " ÷ " + fm(b2, 2) + " ≈ " + fm(a2 / b2) + " m"; });
  const html = "<p class='oa_p oa_ok' role='status'>" + esc(plus) + "</p>" + barres + "<p class='oa_p'>" + cmp + "</p>" +
    "<p class='oa_p'><b>Matin, midi ou soir ?</b> " + esc(MATIN_SOIR) + "</p><p class='oa_p oa_s'>Pour ce même arbre, dans le jeu : " + esc(lig.join(" ; ")) + ". La hauteur reste la même !</p>" +
    "<p class='oa_p'><b>On raconte...</b> " + esc(GRECE) + "</p><p class='oa_p oa_s'>" + esc(LOIN) + "</p><p class='oa_p oa_s'>" + esc(DEHORS) + "</p><p class='oa_p oa_s'>" + esc(SECU) + "</p><p class='oa_p oa_s'>" + esc(oa_defiTxt(d)) + "</p>" +
    "<div class='oa_act'><button type='button' class='oa_b oa_v' id='oa_car'>Voir le carnet (1)</button></div>";
  oa_sauf(() => sonEffet("soin"));
  oa_fenetre("Hauteur de l'arbre", html, null, plus + " Ton calcul : " + fm(c1) + " mètres. L'arbre du jeu : " + fm(vrai) + " mètres. " + MATIN_SOIR + " " + GRECE + " " + SECU,
    { "1": () => oa_versCarnet() }, () => { document.getElementById("oa_car").addEventListener("click", () => oa_versCarnet()); });
  oa_sauf(() => { const el = document.getElementById("oa_boite"); if (el) el.scrollTop = 0; });
}

// ---------- l'onglet « Ombre des arbres » du carnet ----------
function ombreArbreHtml() {
  const d = oa_donnees();
  let h = "<div id='oa_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌳 Mesurer un arbre avec son ombre</h3><button type='button' class='k_btn' onclick='ombreArbreEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les mesures apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Par un jour de soleil, près d'un chêne, d'un hêtre ou d'un bouleau du jeu, appuie sur E : plante un bâton d'1 mètre, mesure son ombre et celle de l'arbre, puis calcule : <b>hauteur de l'arbre = ombre de l'arbre ÷ (ombre du bâton ÷ bâton)</b>.</p>";
  h += "<p><b>" + esc(oa_defiTxt(d)) + "</b></p>";
  const ks = Object.keys(d.mes);
  if (!ks.length) h += "<p>Tu n'as pas encore mesuré d'arbre. Il faut du soleil, et un Soleil assez haut dans le ciel.</p>";
  ks.forEach(k => { const m = d.mes[k]; h += "<div style='margin:8px 0;padding:6px 0;border-top:1px dashed #a98'><b>Un " + esc(NOMS[m.esp]) + "</b> : ton calcul " + fm(m.calc) + " m, l'arbre du jeu " + fm(m.vrai) + " m (écart " + fm(Math.abs(m.calc - m.vrai)) + " m, dû aux arrondis).</div>"; });
  h += "<p><b>Matin ou soir ?</b> " + esc(MATIN_SOIR) + "</p><p>" + esc(GRECE) + "</p><p style='font-size:.9em'>" + esc(LOIN + " " + DEHORS + " " + SECU) + "</p></div>";
  return h;
}
function ombreArbreEcouter() { oa_sauf(() => { const el = document.getElementById("oa_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ombre-arbre" }); }); }

function ombreArbreEssais() {
  return { donnees: oa_donnees(), fenetre: ME.fenetre, baton: ME.baton, M: M, etat: oa_etat(), geo: oa_geo, arbres: oa_listeArbres(), plusProche: oa_plusProche, ouvrir: oa_ouvrir, trois: oa_trois, HM: HM, fm: fm };
}

oa_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("ombrearbre", "Ombre des arbres", ombreArbreHtml, "plantes"); });
window.ombreArbreProche = ombreArbreProche; window.ombreArbreComplet = ombreArbreComplet; window.ombreArbreHtml = ombreArbreHtml; window.ombreArbreEcouter = ombreArbreEcouter; window.ombreArbreEssais = ombreArbreEssais;
})();
