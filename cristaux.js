// cristaux.js : FAIRE POUSSER DES CRISTAUX (A-FAIRE section 49, Codeur 231).
// Dans la fenêtre de l'atelier de Charlie (famille « Eau et matière ») : un verre d'eau chaude du robinet (jamais bouillante, préparée par un adulte) où l'on a dissous beaucoup de sel ou de sucre,
//   un fil accroché à un crayon posé sur le verre. Les jours du jeu passent (ambiance.jour, une journée de jeu dure 12 minutes) : l'eau s'évapore et des cristaux se forment sur le fil et au fond.
// FAITS VRAIS ET PRUDENTS : l'eau chaude dissout plus de sel ou de sucre que l'eau froide (beaucoup plus pour le sucre, un peu plus pour le sel) ; quand l'eau s'évapore ou refroidit, ce qui était dissous
//   ne tient plus et forme des cristaux ; le sel de cuisine forme souvent de petits cubes ; le sucre forme des cristaux souvent plus longs et pousse souvent plus lentement ; un verre au calme donne
//   souvent de plus beaux cristaux qu'un verre qu'on bouge ; flocons de neige, givre et stalactites sont aussi des formations de cristaux (la stalactite : du calcaire déposé goutte à goutte).
// MODÈLE DU DESSIN (schématique, pas une mesure) : jours d = jours de jeu écoulés depuis la préparation + jours « accélérés » demandés (de 0 à 7) ; cristaux formés = 1 - exp(-d x vitesse), vitesse 0,40 par jour
//   pour le sel et 0,20 pour le sucre ; eau qui reste = 1 - 0,07 x d (au moins 0,5) ; au calme 14 cristaux assez gros, verre bougé 36 cristaux plus petits.
// ANIMATION : canvas 2D, la croissance se voit en 2 s ; avec « réduire les animations », tout est immédiat.
// INTERFACE (globales) : cristauxOuvrir() ; cristauxHtml() / cristauxEcouter() : onglet du carnet ; cristauxComplet(partie) : trophée ; cristauxEssais()
// DONNÉES : partie.cristaux = { v, chaud, evap, forme, calme : jour (devinettes vues), defi : jour, fsel, fsucre : jour (observé au moins 3 jours), pot, pd : { mat, calme, jour, extra }, rel : [{ mat, calme, d, j }],
//   vues : { chaud, evap, formes, nature : 1 }, bons, essais, tour }. Tout est vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, PIECES_OBS = 3;
const W = 330, H = 262, FOND = "#f3f1e8", DMAX = 7, PAS_ACC = 3, DEFI_JOURS = 5;
const MATS = ["sel", "sucre"];
const NOM_MAT = { sel: "sel", sucre: "sucre" };
const IDS_FICHES = ["chaud", "evap", "formes", "nature"];
const CLES = ["chaud", "evap", "forme", "calme"];
const SECURITE = "Chez toi, un adulte s'occupe de l'eau chaude du robinet (jamais bouillante). Ne goûte pas la solution et ne la bois pas. Laisse le verre loin des petits et des animaux.";
const SECURITE_PLUS = "Même si c'est du sucre, on ne goûte pas. Laisse le verre au calme. Ici, tout est dessiné et rien n'est dangereux.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FICHES = {
  chaud: { nom: "L'eau chaude et le sel ou le sucre", ico: "🌡️",
    t: "On peut dissoudre du sel ou du sucre dans l'eau : ils se mélangent si bien qu'on ne les voit plus. Mais l'eau ne peut en tenir qu'une certaine quantité. L'eau chaude peut en dissoudre plus que l'eau froide : un peu plus pour le sel, beaucoup plus pour le sucre. C'est pour cela qu'on prépare ces cristaux avec de l'eau chaude du robinet, que l'adulte verse sans qu'elle bout. Quand l'eau est pleine, le reste tombe au fond sans se dissoudre." },
  evap: { nom: "Quand l'eau s'en va", ico: "💨",
    t: "Quand l'eau d'un verre s'évapore, elle part dans l'air sous forme de vapeur invisible. Le sel et le sucre, eux, ne partent pas : il y a de moins en moins d'eau pour les tenir, et ce qui était dissous ne tient plus. Cela forme alors des cristaux, sur le fil et au fond du verre. C'est aussi ce qui arrive quand l'eau chaude refroidit : elle peut en tenir moins. Le sel et le sucre n'ont pas disparu : ils étaient cachés dans l'eau." },
  formes: { nom: "Des cubes de sel, des cristaux de sucre", ico: "🧊",
    t: "Le sel de cuisine forme souvent de petits cubes. Le sucre forme des cristaux souvent plus longs, un peu comme de petits bâtons à bouts pointus, et il pousse souvent plus lentement que le sel. Dans un verre qu'on laisse au calme, les cristaux sont en général plus gros et plus beaux ; si on bouge ou secoue le verre, il se forme beaucoup de tout petits cristaux. En vrai, il faut attendre plusieurs jours, parfois une ou deux semaines : dans le jeu, on peut accélérer." },
  nature: { nom: "Des cristaux partout", ico: "❄️",
    t: "Il n'y a pas que dans les verres de cuisine. Un flocon de neige est un petit cristal de glace, souvent avec six branches. Le givre qui blanchit l'herbe un matin froid est fait de cristaux de glace. Dans les grottes, une stalactite est du calcaire déposé goutte à goutte par l'eau qui coule du plafond : très lentement, il en reste un peu à chaque goutte et la pointe s'allonge. Dans le jeu, tu peux regarder l'eau sous toutes ses formes à l'atelier et les stalactites dans les grottes." }
};
const DEFIS = [
  { mat: "sel", ph: "Fais pousser de beaux cristaux de sel : prépare un verre au calme (sans le bouger), puis regarde-le au bout de 5 jours" },
  { mat: "sucre", ph: "Fais pousser de beaux cristaux de sucre : prépare un verre au calme (sans le bouger), puis regarde-le au bout de 5 jours" }
];

// ---------- petits outils ----------
function cri_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cri_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function cri_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function cri_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function cri_ou() { return window.atelierOutils || null; }
function cri_jour() { const a = cri_amb(); return a && cri_num(a.jour) ? Math.max(0, Math.floor(a.jour)) : 0; }
function cri_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function cri_donner(n) { const p = cri_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cri_sauf(() => majEquipe()); cri_sauf(() => sonEffet("piece")); } }
function cri_trophee() {
  let tro = ""; const p = cri_partie();
  cri_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) cri_sauf(() => sauver());
  return tro;
}
function cri_fr(x, n) { return (Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n).replace(".", ","); }
function cri_jours(n) { return n + (n > 1 ? " jours" : " jour"); }

// ---------- le modèle (schématique) ----------
function cri_vitesse(mat) { return mat === "sel" ? 0.4 : 0.2; }
function cri_niv(mat, d) { return d <= 0 ? 0 : 1 - Math.exp(-d * cri_vitesse(mat)); }       // part des cristaux formés (0 à 1)
function cri_eau(d) { return Math.max(0.5, 1 - 0.07 * Math.max(0, d)); }                    // eau qui reste (1 au début)
function cri_nombre(calme) { return calme ? 14 : 36; }
function cri_rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const LISTES = {};
function cri_liste(mat, calme) {   // la place de chaque cristal (la même à chaque dessin)
  const cle = mat + (calme ? "c" : "b"); if (LISTES[cle]) return LISTES[cle];
  const r = cri_rng(mat === "sel" ? 12345 : 67890), N = cri_nombre(calme), L = [];
  for (let k = 0; k < N; k++) L.push({ fil: r() < 0.6, u: r(), v: r() * 2 - 1, a: r() * 2 - 1, w: r() });
  return LISTES[cle] = L;
}

// ---------- les données ----------
function cri_pot(p) {
  if (!p || typeof p !== "object" || Array.isArray(p) || MATS.indexOf(p.mat) < 0 || !(cri_num(p.jour) && p.jour >= 0)) return null;
  return { mat: p.mat, calme: p.calme ? 1 : 0, jour: Math.min(99999, Math.floor(p.jour)), extra: cri_num(p.extra) ? Math.max(0, Math.min(DMAX, Math.floor(p.extra))) : 0 };
}
function cri_donnees() {
  const p = cri_partie(); if (!p) return null;
  let d = p.cristaux;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.cristaux = {};
  d.v = 1;
  ["defi", "fsel", "fsucre"].concat(CLES).forEach(k => { if (!(cri_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = cri_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = cri_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = cri_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  d.pot = cri_pot(d.pot); d.pd = cri_pot(d.pd);
  if (!Array.isArray(d.rel)) d.rel = [];
  d.rel = d.rel.filter(r => r && typeof r === "object" && MATS.indexOf(r.mat) >= 0 && cri_num(r.d)).slice(0, 10).map(r => ({ mat: r.mat, calme: r.calme ? 1 : 0, d: Math.max(0, Math.min(DMAX, Math.floor(r.d))), j: cri_num(r.j) ? Math.max(0, Math.min(99999, Math.floor(r.j))) : 0 }));
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function cri_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function cristauxComplet(p) { try { const d = p && p.cristaux; return !!d && ["defi", "fsel", "fsucre"].concat(CLES).every(k => cri_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }
function cri_dpot(pot) { return pot ? Math.min(DMAX, Math.max(0, cri_jour() - pot.jour) + pot.extra) : 0; }   // jours écoulés (jeu + accélérés)

// ---------- le dessin ----------
function cri_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 11) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
function cri_lignes(ctx, txt, x, y, larg, hl, taille, coul) {
  ctx.save(); ctx.font = "bold " + taille + "px system-ui,sans-serif"; let ligne = "", yy = y;
  for (const mot of txt.split(" ")) { const t = ligne ? ligne + " " + mot : mot; if (ctx.measureText(t).width > larg && ligne) { ctx.fillStyle = coul; ctx.fillText(ligne, x, yy); yy += hl; ligne = mot; } else ligne = t; }
  if (ligne) { ctx.fillStyle = coul; ctx.fillText(ligne, x, yy); }
  ctx.restore();
}
function cri_cristal(ctx, mat, x, y, taille, ang, long) {   // un cristal : cube pour le sel, prisme allongé pour le sucre
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(0.8, taille * 0.07);
  if (mat === "sel") {
    const e = taille, o = e * 0.34;
    ctx.fillStyle = "#fbfbf6"; ctx.strokeStyle = "#6f8190"; ctx.fillRect(-e / 2, -e / 2, e, e); ctx.strokeRect(-e / 2, -e / 2, e, e);
    ctx.fillStyle = "#e6ecef"; ctx.beginPath(); ctx.moveTo(-e / 2, -e / 2); ctx.lineTo(-e / 2 + o, -e / 2 - o); ctx.lineTo(e / 2 + o, -e / 2 - o); ctx.lineTo(e / 2, -e / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#cfd8de"; ctx.beginPath(); ctx.moveTo(e / 2, -e / 2); ctx.lineTo(e / 2 + o, -e / 2 - o); ctx.lineTo(e / 2 + o, e / 2 - o); ctx.lineTo(e / 2, e / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    const w = taille * 0.62, l = long || taille * 1.9;
    ctx.fillStyle = "#fff2cf"; ctx.strokeStyle = "#a97a3a";
    ctx.beginPath(); ctx.moveTo(-w / 2, -l / 2 + w / 3); ctx.lineTo(0, -l / 2); ctx.lineTo(w / 2, -l / 2 + w / 3); ctx.lineTo(w / 2, l / 2 - w / 3); ctx.lineTo(0, l / 2); ctx.lineTo(-w / 2, l / 2 - w / 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(169,122,58,0.5)"; ctx.beginPath(); ctx.moveTo(0, -l / 2); ctx.lineTo(0, l / 2); ctx.stroke();
  }
  ctx.restore();
}
function cri_trace(ctx, gx, gy, gw, gh) { const bas = gw * 0.12; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + bas, gy + gh); ctx.lineTo(gx + gw - bas, gy + gh); ctx.lineTo(gx + gw, gy); }
// un verre avec fil, eau et cristaux ; niv : 0 à 1 (cristaux formés), eau : 0,5 à 1
function cri_verre(ctx, gx, gy, gw, gh, mat, calme, niv, eau, dissous) {
  const cx = gx + gw / 2, haut = gy + gh * (1 - 0.84 * eau), fond = gy + gh;
  ctx.save(); ctx.lineJoin = "round";
  // l'eau
  ctx.save(); cri_trace(ctx, gx, gy, gw, gh); ctx.closePath(); ctx.clip();
  ctx.fillStyle = "#aedaf0"; ctx.fillRect(gx - 4, haut, gw + 8, fond - haut + 4);
  ctx.strokeStyle = "#7fb5d0"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(gx, haut); ctx.lineTo(gx + gw, haut); ctx.stroke();
  if (dissous) { ctx.fillStyle = "rgba(255,255,255,0.7)"; const r = cri_rng(99); for (let k = 0; k < 26; k++) { ctx.beginPath(); ctx.arc(gx + 6 + r() * (gw - 12), haut + 5 + r() * (fond - haut - 12), 1.2, 0, 7); ctx.fill(); } }
  ctx.restore();
  // le fil
  ctx.strokeStyle = "#6a5030"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, gy - 3); ctx.lineTo(cx, gy + gh * 0.88); ctx.stroke();
  ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.arc(cx, gy + gh * 0.9, 2.4, 0, 7); ctx.fill();
  // les cristaux
  const L = cri_liste(mat, calme), N = L.length, base = (mat === "sel" ? gw * (calme ? 0.125 : 0.056) : gw * (calme ? 0.1 : 0.062)), long = mat === "sucre" ? base * (calme ? 2.4 : 1.7) : 0;
  for (let k = 0; k < N; k++) {
    const g = Math.max(0, Math.min(1, (niv * 1.35 - (k / N) * 0.6) / 0.7)); if (g < 0.06) continue;
    const c = L[k], s = base * (0.5 + 0.5 * g) * (0.8 + 0.4 * c.w);
    let x, y, ang;
    if (c.fil) { x = cx + c.v * (gw * 0.07 + gw * 0.12 * niv); y = gy + gh * (0.32 + 0.56 * c.u); ang = mat === "sel" ? c.a * 0.3 : c.a * 0.7; }
    else { x = gx + gw * (0.16 + 0.68 * c.u); y = fond - s * 0.7 - c.w * gh * 0.03; ang = mat === "sel" ? c.a * 0.3 : (c.a > 0 ? 1.15 : -1.15) + c.v * 0.2; }
    cri_cristal(ctx, mat, x, y, s, ang, long ? long * (0.5 + 0.5 * g) : 0);
  }
  // le verre
  ctx.strokeStyle = "#5b94b0"; ctx.lineWidth = 2.4; cri_trace(ctx, gx, gy, gw, gh); ctx.stroke();
  // le crayon posé sur le verre
  ctx.fillStyle = "#e6b83c"; ctx.strokeStyle = "#a07a1c"; ctx.lineWidth = 1.2; const pl = gw + Math.min(28, gw * 0.2); ctx.fillRect(cx - pl / 2, gy - 8, pl, 6); ctx.strokeRect(cx - pl / 2, gy - 8, pl, 6);
  ctx.fillStyle = "#e9c9a0"; ctx.beginPath(); ctx.moveTo(cx - pl / 2, gy - 8); ctx.lineTo(cx - pl / 2 - 7, gy - 5); ctx.lineTo(cx - pl / 2, gy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function cri_grand(ctx, mat, x, y, taille) {   // le zoom : un seul cristal en grand
  if (mat === "sel") cri_cristal(ctx, "sel", x - taille * 0.1, y + taille * 0.1, taille, 0, 0);
  else cri_cristal(ctx, "sucre", x, y, taille * 0.5, 0.5, taille * 1.5);
}
const VERDICT = {
  "sel1": "Au calme : des cubes assez gros et réguliers.",
  "sel0": "Verre bougé : beaucoup de petits cristaux.",
  "sucre1": "Au calme : des cristaux plus longs.",
  "sucre0": "Verre bougé : beaucoup de petits cristaux."
};
// S : { mode: "pot" | "chaud" | "evap" | "forme" | "calme", mat, calme, d (jours, peut être décimal), pose, p (0 à 1, pour les devinettes) }
function cri_scene(ctx, S) {
  const mat = S.mat, p = S.p == null ? 1 : S.p;
  if (S.mode === "pot") {
    const niv = cri_niv(mat, S.d), eau = cri_eau(S.d);
    cri_verre(ctx, 24, 64, 124, 158, mat, !!S.calme, niv, eau, S.d < 0.05);
    cri_txt(ctx, S.pose ? "Jour " + Math.floor(S.d + 0.0001) : "Pas encore préparé", 86, 244, 11, "#2a2a2a", "center");
    ctx.save(); ctx.fillStyle = "#fbf8ee"; ctx.strokeStyle = "#b9ae96"; ctx.lineWidth = 1.2; ctx.fillRect(172, 6, 152, 100); ctx.strokeRect(172, 6, 152, 100); ctx.restore();
    cri_txt(ctx, "Un cristal en grand", 178, 20, 11, "#2a2a2a");
    cri_grand(ctx, mat, 248, 62, mat === "sel" ? 40 : 46);
    cri_txt(ctx, mat === "sel" ? "sel : un petit cube" : "sucre : plus long", 248, 100, 10, "#6a4a2a", "center");
    cri_txt(ctx, "Eau qui reste", 172, 124, 11, "#2a2a2a"); ctx.save(); ctx.fillStyle = "#3f7fa8"; ctx.fillRect(172, 128, 150 * cri_eau(S.d), 8); ctx.restore();
    cri_txt(ctx, "Cristaux formés", 172, 153, 11, "#2a2a2a"); ctx.save(); ctx.fillStyle = "#8d8f6a"; ctx.fillRect(172, 157, 150 * niv, 8); ctx.restore();
    const phrase = !S.pose ? "Choisis le sel ou le sucre, au calme ou bougé, puis prépare le verre." : S.d < 0.5 ? "Tout est dissous : on ne voit encore rien." : VERDICT[mat + (S.calme ? "1" : "0")];
    cri_lignes(ctx, phrase, 172, 186, 152, 13, 11, "#1d6f8a");
    cri_txt(ctx, NOM_MAT[mat].charAt(0).toUpperCase() + NOM_MAT[mat].slice(1) + " · " + (S.calme ? "au calme" : "bougé"), 8, 21, 11, "#2a2a2a");
    return;
  }
  if (S.mode === "chaud") {   // deux verres : même quantité au départ ; dans l'eau froide il reste des grains au fond
    [["Eau froide", 22, 1], ["Eau chaude", 178, 0]].forEach(([nom, gx, froid]) => {
      cri_txt(ctx, nom, gx + 65, 20, 12, froid ? "#2a5a8a" : "#a8501c", "center");
      const gy = 44, gw = 130, gh = 140, haut = gy + gh * 0.2;
      ctx.save(); ctx.lineJoin = "round"; cri_trace(ctx, gx, gy, gw, gh); ctx.closePath(); ctx.save(); ctx.clip(); ctx.fillStyle = froid ? "#aedaf0" : "#cfe3ee"; ctx.fillRect(gx - 3, haut, gw + 6, gh); ctx.restore();
      const n = Math.round(30 * (froid ? 1 : (mat === "sel" ? 0.55 : 0)) * (1 - p * (froid ? 0.35 : 0.8)));   // grains pas dissous
      const r = cri_rng(froid ? 5 : 7);
      for (let k = 0; k < Math.max(0, n); k++) { const x = gx + 14 + r() * (gw - 28), y = gy + gh - 6 - r() * 10; ctx.fillStyle = mat === "sel" ? "#fbfbf6" : "#fff2cf"; ctx.strokeStyle = mat === "sel" ? "#6f8190" : "#a97a3a"; ctx.lineWidth = 0.8; ctx.fillRect(x, y, 5, 5); ctx.strokeRect(x, y, 5, 5); }
      if (!froid) { ctx.fillStyle = "rgba(255,255,255,0.7)"; const r2 = cri_rng(3); for (let k = 0; k < 20; k++) { ctx.beginPath(); ctx.arc(gx + 8 + r2() * (gw - 16), haut + 8 + r2() * (gh * 0.7), 1.3, 0, 7); ctx.fill(); } }
      ctx.strokeStyle = "#5b94b0"; ctx.lineWidth = 2.4; cri_trace(ctx, gx, gy, gw, gh); ctx.stroke();
      if (!froid) { ctx.strokeStyle = "rgba(168,80,28,0.55)"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(gx + 40 + k * 25, gy - 3); ctx.quadraticCurveTo(gx + 35 + k * 25, gy - 9, gx + 40 + k * 25, gy - 15); ctx.stroke(); } }
      ctx.restore();
    });
    cri_lignes(ctx, "Même quantité de " + NOM_MAT[mat] + " dans chaque verre. " + (p <= 0 ? "Devine d'abord, puis regarde." : p > 0.6 ? (mat === "sel" ? "Dans l'eau chaude, un peu plus de sel se dissout (il reste moins de grains au fond)." : "Dans l'eau chaude, beaucoup plus de sucre se dissout (presque plus de grains au fond).") : "On remue…"), 10, 208, 310, 13, 11, "#1d6f8a");
    cri_txt(ctx, "Dessin schématique : les grains sont du " + NOM_MAT[mat] + " pas dissous.", 10, 254, 10, "#6a4a2a");
    return;
  }
  if (S.mode === "evap") {   // trois jours du même verre
    const J = [0, 3, 7];
    J.forEach((d, k) => {
      if (p < k / 3 + 0.02 && k > 0) return;
      const gx = 12 + k * 112, gw = 88, gy = 60, gh = 120;
      cri_txt(ctx, "Jour " + d, gx + gw / 2, 46, 11, "#2a2a2a", "center");
      cri_verre(ctx, gx, gy, gw, gh, mat, true, cri_niv(mat, d), cri_eau(d), d === 0);
      if (d > 0) { ctx.save(); ctx.strokeStyle = "rgba(90,130,160,0.7)"; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(gx + 20 + q * 25, gy - 16); ctx.lineTo(gx + 20 + q * 25, gy - 32); ctx.stroke(); } ctx.restore(); }
    });
    cri_lignes(ctx, p <= 0 ? "Devine d'abord, puis regarde." : p > 0.8 ? "L'eau s'en va dans l'air (les pointillés : vapeur invisible). Le " + NOM_MAT[mat] + " reste et forme des cristaux." : "Les jours passent…", 10, 208, 310, 13, 11, "#1d6f8a");
    cri_txt(ctx, "Dessin schématique : en vrai, il faut plusieurs jours.", 10, 254, 10, "#6a4a2a");
    return;
  }
  if (S.mode === "forme") {   // sel et sucre, en grand
    [["sel", "Le sel", 20], ["sucre", "Le sucre", 176]].forEach(([m, nom, bx]) => {
      ctx.save(); ctx.fillStyle = "#fbf8ee"; ctx.strokeStyle = m === mat ? "#2f8a46" : "#b9ae96"; ctx.lineWidth = m === mat ? 2.6 : 1.2; ctx.fillRect(bx, 20, 134, 120); ctx.strokeRect(bx, 20, 134, 120); ctx.restore();
      cri_txt(ctx, nom, bx + 67, 38, 12, "#2a2a2a", "center");
      const ech = 0.3 + 0.7 * p, r = cri_rng(m === "sel" ? 4 : 8);
      for (let k = 0; k < 3; k++) { const x = bx + 28 + k * 38, y = 70 + (k % 2) * 34; if (m === "sel") cri_cristal(ctx, "sel", x, y + 8, 22 * ech, (r() - 0.5) * 0.3, 0); else cri_cristal(ctx, "sucre", x, y + 6, 15 * ech, (r() - 0.5) * 1.1, 46 * ech); }
      cri_txt(ctx, m === "sel" ? "petits cubes" : "cristaux plus longs", bx + 67, 128, 10, "#6a4a2a", "center");
    });
    cri_lignes(ctx, p <= 0 ? "Devine d'abord, puis regarde." : p > 0.8 ? "Le sel forme souvent de petits cubes. Le sucre forme des cristaux souvent plus longs, et il pousse souvent plus lentement." : "On regarde de près…", 10, 168, 310, 13, 11, "#1d6f8a");
    cri_txt(ctx, "Dessin schématique : les formes varient.", 10, 254, 10, "#6a4a2a");
    return;
  }
  // calme : un verre au calme, un verre qu'on bouge
  [[1, "Verre au calme", 26], [0, "Verre qu'on bouge", 192]].forEach(([ca, nom, gx]) => {
    cri_txt(ctx, nom, gx + 56, 34, 12, "#2a2a2a", "center");
    cri_verre(ctx, gx, 56, 112, 130, mat, !!ca, cri_niv(mat, 6) * p, cri_eau(6 * p), false);
    if (!ca) { ctx.save(); ctx.strokeStyle = "#c0473a"; ctx.lineWidth = 2; [[-1, 1]].forEach(() => { ctx.beginPath(); ctx.moveTo(gx - 10, 120); ctx.lineTo(gx - 3, 114); ctx.moveTo(gx - 10, 130); ctx.lineTo(gx - 3, 124); ctx.moveTo(gx + 115, 120); ctx.lineTo(gx + 122, 114); ctx.moveTo(gx + 115, 130); ctx.lineTo(gx + 122, 124); ctx.stroke(); }); ctx.restore(); }
  });
  cri_lignes(ctx, p <= 0 ? "Devine d'abord, puis regarde." : p > 0.8 ? "Au calme, il se forme moins de cristaux, mais ils sont plus gros et plus beaux. Quand on bouge le verre, il se forme beaucoup de tout petits cristaux." : "Quelques jours passent…", 10, 208, 310, 13, 11, "#1d6f8a");
}
function cri_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); cri_scene(ctx, S); }
const IMG = {};
function cri_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = cri_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; cri_peindre(cv, { mode: "pot", mat: "sel", calme: 1, d: 5, pose: true }); return cv.toDataURL("image/png"); }) || "";
}
function cri_css() {
  if (document.getElementById("cri_css")) return;
  const s = document.createElement("style"); s.id = "cri_css";
  s.textContent = ".cri_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #8a7a4a;background:" + FOND + "}" +
    "@media (max-height:450px){.cri_intro{display:none}.cri_cv{width:auto;max-width:100%;height:40vh;aspect-ratio:330/262}}" +
    ".cri_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #8a7a4a}" +
    ".cri_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.cri_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let CS = null;     // { mode: "libre" | "defi" | "devine", mat, calme, d (jours affichés), p, anime, ... }
let JET = 0;
function cri_g(id) { return document.getElementById(id); }
function cri_stop() { JET++; if (CS) CS.anime = false; }
function cri_message(t) { const m = cri_g("cri_msg"); if (m) m.textContent = t; }
function cri_voir() { cri_sauf(() => { const c = cri_g(innerHeight > 450 ? "cri_cv" : "cri_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function cri_potCourant() { const d = cri_donnees(); return d ? (CS && CS.mode === "defi" ? d.pd : d.pot) : null; }
function cri_etat() {
  if (!CS) return null;
  if (CS.mode === "devine") return { mode: CS.sujet, mat: CS.mat, calme: 1, d: 0, p: CS.p };
  const pot = cri_potCourant();
  return { mode: "pot", mat: pot ? pot.mat : CS.mat, calme: pot ? pot.calme : CS.calme, d: CS.d, pose: !!pot };
}
function cri_aria() {
  const cv = cri_g("cri_cv"), S = cri_etat(); if (!cv || !S) return;
  let t;
  if (S.mode === "pot") t = S.pose ? "Un verre d'eau avec un fil accroché à un crayon, avec du " + NOM_MAT[S.mat] + " : après " + cri_jours(Math.floor(S.d + 0.0001)) + ", il reste " + (cri_eau(S.d) > 0.95 ? "presque toute l'eau" : "moins d'eau") + " et il y a des cristaux " + (S.d < 0.5 ? "pas encore visibles" : (S.mat === "sel" ? "en forme de petits cubes" : "plus longs") + ", " + (S.calme ? "assez gros, car le verre est au calme" : "petits et nombreux, car le verre est bougé")) + "." : "Un verre vide avec un fil accroché à un crayon, pas encore préparé.";
  else if (S.mode === "chaud") t = "Deux verres avec la même quantité de " + NOM_MAT[S.mat] + " : dans l'eau froide, il reste plus de grains au fond ; dans l'eau chaude, il en reste moins.";
  else if (S.mode === "evap") t = "Un verre d'eau salée ou sucrée aux jours 0, 3 et 7 : l'eau diminue, de la vapeur invisible part dans l'air, et des cristaux se forment sur le fil et au fond.";
  else if (S.mode === "forme") t = "Des cristaux en grand : le sel en petits cubes, le sucre en cristaux plus longs.";
  else t = "Deux verres : au calme, des cristaux plus gros et plus beaux ; dans le verre qu'on bouge, beaucoup de petits cristaux.";
  cv.setAttribute("aria-label", t);
}
function cri_repeindre() { const cv = cri_g("cri_cv"), S = cri_etat(); if (!cv || !S) return; cri_sauf(() => cri_peindre(cv, S)); cri_aria(); }
function cri_actif(id, on) { const e = cri_g(id); if (e) { e.classList.toggle("ate_v", !!on); e.setAttribute("aria-pressed", on ? "true" : "false"); } }
function cri_maj() {
  if (!CS) return;
  const off = !!CS.anime;
  if (CS.mode !== "devine") {
    const pot = cri_potCourant(), mat = pot ? pot.mat : CS.mat, calme = pot ? !!pot.calme : !!CS.calme;
    cri_actif("cri_sel", mat === "sel"); cri_actif("cri_suc", mat === "sucre"); cri_actif("cri_ca", calme); cri_actif("cri_bo", !calme);
    const fixe = !!pot || off;
    ["cri_sel", "cri_suc"].forEach(i => { const e = cri_g(i); if (e) e.disabled = fixe || CS.mode === "defi"; });
    ["cri_ca", "cri_bo"].forEach(i => { const e = cri_g(i); if (e) e.disabled = fixe; });
    const aff = (id, v) => { const e = cri_g(id); if (e) { e.style.display = v ? "" : "none"; e.disabled = off; } };
    const d = pot ? cri_dpot(pot) : 0;
    aff("cri_pr", !pot); aff("cri_acc", !!pot && d < DMAX); aff("cri_not", !!pot && d >= 1); aff("cri_neuf", !!pot);
  } else {
    ["cri_p1", "cri_p2", "cri_p3", "cri_sj", "cri_sel", "cri_suc"].forEach(i => { const e = cri_g(i); if (e) e.disabled = off; });
    const cp = cri_g("cri_cp"); if (cp) cp.disabled = !off;
    cri_actif("cri_sel", CS.mat === "sel"); cri_actif("cri_suc", CS.mat === "sucre");
    const lib = cri_reponses(CS.sujet, CS.mat).l;
    ["cri_p1", "cri_p2", "cri_p3"].forEach((i, n) => { const e = cri_g(i); if (e) e.textContent = (n + 1) + ". " + lib[n]; });
    const s = cri_g("cri_sj"); if (s) s.textContent = "Je devine : " + SUJETS[CS.sujet] + " (changer)";
    const q = cri_g("cri_q"); if (q) q.textContent = QUEST(CS.sujet, CS.mat);
  }
  cri_repeindre();
}
// anime la valeur CS[cle] de a à b en 2 s ; tout de suite avec « réduire les animations »
function cri_anim(cle, a, b, fin) {
  const jeton = ++JET;
  if (cri_reduit()) { CS[cle] = b; CS.anime = false; cri_repeindre(); fin(); cri_maj(); return; }
  CS.anime = true; CS[cle] = a; cri_maj(); const t0 = performance.now(), dur = 2000;
  const f = now => {
    if (!CS || JET !== jeton || !cri_g("cri_cv")) return;
    const k = Math.min(1, (now - t0) / dur); CS[cle] = a + (b - a) * k; cri_repeindre();
    if (k < 1) requestAnimationFrame(f); else { CS.anime = false; fin(); cri_maj(); }
  };
  requestAnimationFrame(f);
}
function cri_toutDeSuite() { if (CS && CS.anime && CS.arret) CS.arret(); }

const CV = "<canvas id='cri_cv' class='cri_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Un verre d&#39;eau avec un fil accroché à un crayon et des cristaux'></canvas>";
const BASES = {
  chaud: ["L'eau chaude", "L'eau froide", "Pareil"],
  evap: ["Il reste dans le verre : des cristaux se forment", "Il part dans l'air avec l'eau", "Il disparaît pour toujours"],
  calme: ["Le verre au calme", "Le verre qu'on bouge", "Pareil"]
};
const SUJETS = { chaud: "quelle eau dissout le plus", evap: "ce que devient le sel ou le sucre", forme: "la forme des cristaux", calme: "au calme ou bougé" };
const ORDRE = ["chaud", "evap", "forme", "calme"];
function cri_base(sujet, mat) { return sujet === "forme" ? (mat === "sel" ? ["De petits cubes", "Des étoiles à six branches", "Des boules lisses"] : ["Des cristaux plus longs", "De petits cubes", "Des boules lisses"]) : BASES[sujet]; }
function cri_rot(l, vrai, r) { const n = l.length, out = []; for (let k = 0; k < n; k++) out[(k + r) % n] = l[k]; return { l: out, vrai: (vrai + r) % n }; }
function cri_reponses(sujet, mat) { return cri_rot(cri_base(sujet, mat), 0, (MATS.indexOf(mat) + ORDRE.indexOf(sujet)) % 3); }
function QUEST(sujet, mat) {
  if (sujet === "chaud") return "Je mets la même quantité de " + NOM_MAT[mat] + " dans deux verres. Quelle eau en dissout le plus ?";
  if (sujet === "evap") return "L'eau d'un verre de " + NOM_MAT[mat] + " dissous s'évapore doucement pendant des jours. Le " + NOM_MAT[mat] + "…";
  if (sujet === "forme") return "Le " + NOM_MAT[mat] + " qui était dissous reforme des cristaux. Ils ont souvent la forme…";
  return "Deux verres préparés pareil : on laisse l'un au calme, on bouge l'autre. Lequel donne en général les plus beaux cristaux ?";
}
function cri_texteSujet(sujet, mat) {
  if (sujet === "chaud") return mat === "sel" ? " L'eau chaude dissout un peu plus de sel que l'eau froide : dans le dessin, il reste moins de grains au fond du verre chaud. (Ce n'est pas énorme pour le sel.)" : " L'eau chaude dissout beaucoup plus de sucre que l'eau froide : dans le dessin, il ne reste presque plus de grains au fond du verre chaud.";
  if (sujet === "evap") return " L'eau s'évapore : elle part dans l'air sous forme de vapeur invisible. Le " + NOM_MAT[mat] + " ne part pas : il y a de moins en moins d'eau pour le tenir, alors il se dépose en cristaux sur le fil et au fond du verre.";
  if (sujet === "forme") return mat === "sel" ? " Le sel de cuisine forme souvent de petits cubes." : " Le sucre forme des cristaux souvent plus longs que ceux du sel, et il pousse souvent plus lentement.";
  return " Au calme, les cristaux ont le temps de grandir : ils sont en général plus gros et plus beaux. Quand on bouge le verre, il se forme beaucoup de petits cristaux.";
}
function cri_accueil(message) {
  const o = cri_ou(), d = cri_donnees(); if (!o || !d) return;
  cri_css(); cri_stop(); CS = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un verre d'eau chaude du robinet, très chargée en sel ou en sucre, un fil accroché à un crayon posé sur le verre… et on attend. L'eau s'en va, et des cristaux poussent ! Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  const pot = d.pot, dj = pot ? cri_dpot(pot) : 0;
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>💎</span><div><b>Faire pousser des cristaux</b><div class='ate_s'>" + (pot ? "Ton verre de " + NOM_MAT[pot.mat] + " est posé depuis " + cri_jours(dj) + "." : "Choisis le sel ou le sucre, prépare un verre et regarde les jours passer.") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : de beaux cristaux</b> " + (cri_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Un verre au calme, regardé au bout de 5 jours.</div></div></div>";
  h += "<p class='ate_p'>Devinettes : <b>" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes" : " juste") + "</b> · sel observé : <b>" + (cri_num(d.fsel) ? "oui" : "pas encore") + "</b> · sucre observé : <b>" + (cri_num(d.fsucre) ? "oui" : "pas encore") + "</b> · défi : <b>" + (cri_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + cri_nbVues(d) + " sur 4</b>" + (cristauxComplet(cri_partie()) ? " · 🏆 Trophée « Cristaux au calme »" : "") + "</p>";
  const b = [
    { t: "Mon verre de cristaux", cl: "ate_v", f: () => cri_libre() },
    { t: "Les devinettes", cl: "ate_v", f: () => cri_devine() },
    { t: "Défi : de beaux cristaux", cl: cri_num(d.defi) ? "" : "ate_v", f: () => cri_defi() },
    { t: "Les fiches", cl: "", f: () => cri_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Faire pousser des cristaux", h, b, (message || "") + " Faire pousser des cristaux. Charlie : un verre d'eau chaude avec du sel ou du sucre, un fil, et on attend. 1, mon verre. 2, les devinettes. 3, le défi. 4, les fiches. " + SECURITE, { "1": () => cri_libre(), "2": () => cri_devine(), "3": () => cri_defi(), "4": () => cri_fiches() });
}
function cri_commun(mode, titre, intro) {
  const o = cri_ou(), d = cri_donnees(); if (!o || !d) return false;
  cri_css(); cri_stop();
  const pot = mode === "defi" ? d.pd : d.pot;
  CS = { mode, mat: mode === "defi" ? DEFIS[d.tour % DEFIS.length].mat : (pot ? pot.mat : "sel"), calme: pot ? !!pot.calme : true, d: pot ? cri_dpot(pot) : 0, anime: false };
  let h = "<p class='ate_p cri_intro'>" + intro + "</p>" + CV;
  h += "<p class='ate_dom' id='cri_msg' role='status' aria-live='polite'></p>";
  h += "<div class='cri_rg' role='group' aria-label='Sel ou sucre'><button type='button' class='ate_b' id='cri_sel' aria-pressed='false'>Sel</button><button type='button' class='ate_b' id='cri_suc' aria-pressed='false'>Sucre</button></div>";
  h += "<div class='cri_rg' role='group' aria-label='Verre au calme ou verre bougé'><button type='button' class='ate_b' id='cri_ca' aria-pressed='false'>Au calme</button><button type='button' class='ate_b' id='cri_bo' aria-pressed='false'>Que je bouge</button></div>";
  h += "<div class='cri_rg'><button type='button' class='ate_b ate_v' id='cri_pr'>Préparer le verre (avec un adulte)</button><button type='button' class='ate_b ate_v' id='cri_acc'>Voir quelques jours plus tard (accéléré)</button><button type='button' class='ate_b' id='cri_not'>Noter dans mon carnet</button><button type='button' class='ate_b' id='cri_neuf'>Un nouveau verre</button></div>";
  return { o, d, h };
}
function cri_branche() {
  cri_g("cri_sel").addEventListener("click", () => cri_choisir("mat", "sel")); cri_g("cri_suc").addEventListener("click", () => cri_choisir("mat", "sucre"));
  cri_g("cri_ca").addEventListener("click", () => cri_choisir("calme", true)); cri_g("cri_bo").addEventListener("click", () => cri_choisir("calme", false));
  cri_g("cri_pr").addEventListener("click", () => cri_preparer()); cri_g("cri_acc").addEventListener("click", () => cri_plusTard());
  cri_g("cri_not").addEventListener("click", () => cri_noter()); cri_g("cri_neuf").addEventListener("click", () => cri_nouveau());
}
function cri_choisir(k, v) {
  if (!CS || CS.anime) return; const d = cri_donnees(); if (!d) return;
  if (CS.mode === "devine") { if (k === "mat") { CS.mat = v; cri_maj(); cri_message("Tu regardes maintenant avec du " + NOM_MAT[v] + "."); } return; }
  if (cri_potCourant()) return;
  if (k === "mat" && CS.mode !== "defi") CS.mat = v; if (k === "calme") CS.calme = !!v;
  cri_maj();
  cri_message(k === "mat" ? "Tu prépares du " + NOM_MAT[v] + ". " + (v === "sel" ? "Le sel de cuisine forme souvent de petits cubes." : "Le sucre forme des cristaux souvent plus longs, et il pousse souvent plus lentement.") : (v ? "Tu laisseras le verre au calme, sans le bouger : en général, les cristaux sont plus beaux." : "Tu vas bouger le verre de temps en temps : en général, il se forme plein de petits cristaux."));
}
function cri_preparer() {
  const dn = cri_donnees(); if (!CS || CS.anime || !dn || CS.mode === "devine" || cri_potCourant()) return;
  const pot = { mat: CS.mat, calme: CS.calme ? 1 : 0, jour: cri_jour(), extra: 0 };
  if (CS.mode === "defi") dn.pd = pot; else dn.pot = pot;
  CS.d = 0; cri_sauf(() => sauver()); cri_maj();
  cri_message("Le verre est prêt, avec un adulte : de l'eau chaude du robinet (jamais bouillante), beaucoup de " + NOM_MAT[pot.mat] + " dissous, un fil accroché à un crayon posé sur le verre. Pour l'instant, on ne voit rien. Les jours du jeu passent (une journée dure environ 12 minutes), ou appuie sur « Voir quelques jours plus tard (accéléré) ».");
  cri_voir();
}
function cri_plusTard() {
  const dn = cri_donnees(), pot = cri_potCourant(); if (!CS || CS.anime || !dn || !pot) return;
  const d0 = cri_dpot(pot); if (d0 >= DMAX) return;
  pot.extra = Math.min(DMAX, pot.extra + PAS_ACC); const d1 = cri_dpot(pot);
  cri_sauf(() => sauver()); cri_message("Quelques jours plus tard (c'est accéléré : en vrai, il faut attendre)…"); CS.arret = () => { JET++; CS.d = d1; CS.anime = false; cri_repeindre(); cri_fin(true); cri_maj(); };
  cri_anim("d", d0, d1, () => cri_fin(true));
}
function cri_fin(acc, silencieux) {   // on regarde le verre : que voit-on, qu'est-ce qui est gagné ?
  const dn = cri_donnees(), pot = cri_potCourant(); if (!CS || !dn || !pot) return;
  const d = cri_dpot(pot); CS.d = d; const cle = pot.mat === "sel" ? "fsel" : "fsucre";
  let msg = cri_verdictMsg(pot, d, acc), nouveau = 0;
  if (d >= 3 && !cri_num(dn[cle])) { dn[cle] = cri_jour(); cri_donner(PIECES_OBS); nouveau += PIECES_OBS; msg += " Tu as bien regardé tes cristaux de " + NOM_MAT[pot.mat] + " : +" + PIECES_OBS + " pièces !"; }
  if (CS.mode === "defi" && d >= DEFI_JOURS) {
    if (pot.calme && pot.mat === DEFIS[dn.tour % DEFIS.length].mat) {
      CS.fini = true;
      msg += " Réussi : de beaux cristaux de " + NOM_MAT[pot.mat] + ", au calme, au bout de " + cri_jours(d) + " !";
      if (!cri_num(dn.defi)) { dn.defi = cri_jour(); cri_donner(PIECES_DEFI); cri_sauf(() => ajouterAuJournal("J'ai fait pousser de beaux cristaux dans un verre laissé au calme, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !"; }
      const q = cri_g("cri_ok"); if (q) { q.style.display = ""; q.onclick = () => { dn.tour++; cri_sauf(() => sauver()); cri_defi(); }; }
    } else msg += " Ce n'est pas grave ! Pour réussir le défi, prépare un nouveau verre (bouton « Un nouveau verre ») et laisse-le au calme.";
  }
  msg += cri_trophee(); cri_sauf(() => sauver()); cri_message(msg);
  if (!silencieux) { cri_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); }); cri_sauf(() => sonEffet("soin")); }
  cri_maj(); if (!silencieux) cri_voir();
}
function cri_verdictMsg(pot, d, acc) {
  const m = NOM_MAT[pot.mat], jours = cri_jours(Math.floor(d));
  if (d < 1) return "Le verre est posé depuis très peu de temps : on ne voit encore rien.";
  let t = (acc ? "Après " + jours + " (accéléré) : " : "Après " + jours + " : ") + "il reste moins d'eau, car elle s'évapore dans l'air, et des cristaux de " + m + " se sont formés sur le fil et au fond. ";
  t += pot.mat === "sel" ? "Ce sont de petits cubes. " : "Ils sont plus longs que ceux du sel, et ils poussent souvent plus lentement. ";
  t += pot.calme ? "Le verre est resté au calme : les cristaux sont assez gros et beaux." : "Le verre a été bougé : il y a beaucoup de petits cristaux.";
  if (d >= DMAX) t += " C'est le maximum du jeu : sept jours.";
  return t;
}
function cri_noter() {
  const dn = cri_donnees(), pot = cri_potCourant(); if (!CS || CS.anime || !dn || !pot) return;
  const d = Math.floor(cri_dpot(pot)); if (d < 1) return;
  if (dn.rel.some(r => r.mat === pot.mat && r.calme === pot.calme && r.d === d)) { cri_message("Cette observation est déjà dans ton carnet."); return; }
  dn.rel.unshift({ mat: pot.mat, calme: pot.calme, d, j: cri_jour() }); dn.rel = dn.rel.slice(0, 10);
  cri_sauf(() => sauver()); cri_message("Noté dans le carnet (onglet « Cristaux ») : " + NOM_MAT[pot.mat] + ", " + (pot.calme ? "au calme" : "bougé") + ", " + cri_jours(d) + ".");
}
function cri_nouveau() {
  const dn = cri_donnees(); if (!CS || CS.anime || !dn) return;
  if (CS.mode === "defi") { dn.pd = null; cri_sauf(() => sauver()); cri_defi(); } else { dn.pot = null; cri_sauf(() => sauver()); cri_libre(); }
}
// --- mon verre ---
function cri_libre() {
  const c = cri_commun("libre", "Mon verre de cristaux", "<b>💎 Mon verre</b> : choisis le sel ou le sucre, au calme ou bougé, puis prépare le verre avec un adulte. Les jours du jeu passent : les cristaux poussent. Tu peux accélérer.");
  if (!c) return;
  const b = [{ t: "Les devinettes", cl: "", f: () => cri_devine() }, { t: "Faire pousser des cristaux", cl: "ate_g", f: () => cri_accueil() }];
  c.o.fenetre("Mon verre de cristaux", c.h, b, "Mon verre de cristaux. Choisis le sel ou le sucre, au calme ou bougé, puis prépare le verre avec un adulte. " + SECURITE.split(".")[0] + ".", { "1": () => cri_choisir("mat", "sel"), "2": () => cri_choisir("mat", "sucre"), "3": () => cri_choisir("calme", true), "4": () => cri_choisir("calme", false), "5": () => (cri_potCourant() ? cri_plusTard() : cri_preparer()) });
  cri_branche(); const pot = cri_potCourant(); cri_maj();
  if (!pot) cri_message("Choisis le sel ou le sucre, au calme ou bougé, puis appuie sur « Préparer le verre ». Ce sera un adulte qui verse l'eau chaude (jamais bouillante).");
  else { const dj = cri_dpot(pot); cri_message("Ton verre de " + NOM_MAT[pot.mat] + " est posé depuis " + cri_jours(dj) + " (jours du jeu et jours accélérés). " + (dj >= 1 ? cri_verdictMsg(pot, dj, false) : "On ne voit encore rien.")); if (dj >= 3) cri_fin(false, true); }
}
// --- le défi ---
function cri_defi() {
  const dn = cri_donnees(); if (!dn) return;
  const df = DEFIS[dn.tour % DEFIS.length]; if (dn.pd && dn.pd.mat !== df.mat) { dn.pd = null; cri_sauf(() => sauver()); }
  const c = cri_commun("defi", "Défi : de beaux cristaux", "<b>🏅 Défi</b> : " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre. Astuce : choisis « Au calme », prépare le verre, puis « Voir quelques jours plus tard ».");
  if (!c) return;
  c.h += "<div class='cri_rg'><button type='button' class='ate_b ate_v' id='cri_ok' style='display:none'>Un autre défi</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => cri_fiches() }, { t: "Faire pousser des cristaux", cl: "ate_g", f: () => cri_accueil() }];
  c.o.fenetre("Défi : de beaux cristaux", c.h, b, "Défi : " + df.ph + ". Choisis au calme, prépare le verre avec un adulte, puis regarde quelques jours plus tard.", { "3": () => cri_choisir("calme", true), "4": () => cri_choisir("calme", false), "5": () => (cri_potCourant() ? cri_plusTard() : cri_preparer()) });
  cri_branche(); const pot = cri_potCourant(); cri_maj();
  if (!pot) cri_message(df.ph + ". C'est un adulte qui verse l'eau chaude, jamais bouillante.");
  else { const dj = cri_dpot(pot); cri_message("Ton verre de " + NOM_MAT[pot.mat] + " est posé depuis " + cri_jours(dj) + ". " + (dj >= DEFI_JOURS ? "" : "Il faut attendre " + DEFI_JOURS + " jours : tu peux accélérer.")); if (dj >= DEFI_JOURS) cri_fin(false, true); }
}
// --- les devinettes ---
function cri_devine() {
  const o = cri_ou(), d = cri_donnees(); if (!o || !d) return;
  cri_css(); cri_stop();
  CS = { mode: "devine", mat: "sel", sujet: "chaud", p: 0, anime: false };
  let h = "<p class='ate_p cri_intro'><b>💎 Les devinettes</b> : devine d'abord, puis regarde. Se tromper ne coûte rien. Choisis 1, 2 ou 3.</p>" + CV;
  h += "<p class='ate_dom' id='cri_msg' role='status' aria-live='polite'>Devine, puis regarde le dessin.</p>";
  h += "<div class='cri_rg' role='group' aria-label='Sel ou sucre'><button type='button' class='ate_b' id='cri_sel' aria-pressed='false'>Sel</button><button type='button' class='ate_b' id='cri_suc' aria-pressed='false'>Sucre</button></div>";
  h += "<div class='cri_rg'><button type='button' class='ate_b' id='cri_sj'></button></div><p class='ate_p'><b id='cri_q'></b></p><div class='cri_rg'><button type='button' class='ate_b ate_v' id='cri_p1'></button><button type='button' class='ate_b ate_v' id='cri_p2'></button><button type='button' class='ate_b ate_v' id='cri_p3'></button></div>";
  h += "<div class='cri_rg'><button type='button' class='ate_b' id='cri_cp' disabled>Voir tout de suite</button></div>";
  const b = [{ t: "Mon verre de cristaux", cl: "", f: () => cri_libre() }, { t: "Faire pousser des cristaux", cl: "ate_g", f: () => cri_accueil() }];
  o.fenetre("Les devinettes", h, b, "Les devinettes sur les cristaux. Devine : 1, 2 ou 3. " + SECURITE.split(".")[0] + ".", { "1": () => cri_pred(0), "2": () => cri_pred(1), "3": () => cri_pred(2) });
  cri_g("cri_sel").addEventListener("click", () => cri_choisir("mat", "sel")); cri_g("cri_suc").addEventListener("click", () => cri_choisir("mat", "sucre"));
  [0, 1, 2].forEach(n => cri_g("cri_p" + (n + 1)).addEventListener("click", () => cri_pred(n)));
  cri_g("cri_cp").addEventListener("click", () => cri_toutDeSuite());
  cri_g("cri_sj").addEventListener("click", () => { if (!CS || CS.anime) return; CS.sujet = ORDRE[(ORDRE.indexOf(CS.sujet) + 1) % ORDRE.length]; CS.p = 0; cri_maj(); cri_message("Tu devines maintenant : " + SUJETS[CS.sujet] + "."); });
  cri_maj();
}
function cri_pred(choix) {
  const dn = cri_donnees(); if (!CS || CS.mode !== "devine" || CS.anime || !dn || choix > 2) return;
  const sujet = CS.sujet, mat = CS.mat, rep = cri_reponses(sujet, mat);
  cri_message("Tu as deviné. Regardons : quelques jours passent (c'est accéléré). Tu peux appuyer sur « Voir tout de suite ».");
  const fin = () => {
    const ok = choix === rep.vrai; dn.essais++; if (ok) dn.bons++;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + cri_texteSujet(sujet, mat), nouveau = 0;
    const cle = sujet;
    if (!cri_num(dn[cle])) { dn[cle] = cri_jour(); cri_donner(PIECES_VU); nouveau += PIECES_VU; }
    const reste = CLES.filter(k => !cri_num(dn[k]));
    if (reste.length) msg += " Essaie aussi de deviner : " + reste.map(k => SUJETS[k]).join(", ") + " (bouton « Je devine »).";
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + cri_trophee();
    cri_sauf(() => sauver()); cri_message(msg);
    cri_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    cri_sauf(() => sonEffet(ok ? "soin" : "clic")); cri_voir();
  };
  CS.arret = () => { JET++; CS.p = 1; CS.anime = false; cri_repeindre(); fin(); cri_maj(); };
  cri_voir(); cri_anim("p", 0, 1, fin);
}
// ---------- les fiches ----------
function cri_fiches(id) {
  const o = cri_ou(), d = cri_donnees(); if (!o || !d) return;
  cri_css(); cri_stop(); CS = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + cri_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => cri_fiches(k) }));
    b.push({ t: "Faire pousser des cristaux", cl: "ate_g", f: () => cri_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => cri_fiches(k); });
    return o.fenetre("Les fiches des cristaux", h, b, "Les fiches des cristaux. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; cri_donner(PIECES_FICHE); cri_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + cri_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "chaud" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => cri_fiches() }, { t: "Faire pousser des cristaux", cl: "ate_g", f: () => cri_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => cri_fiches() });
}
function cristauxOuvrir() { cri_accueil(); }

// ---------- l'onglet « Cristaux » du carnet ----------
function cristauxHtml() {
  const d = cri_donnees();
  let h = "<div id='cri_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>💎 Les cristaux</h3><button type='button' class='k_btn' onclick='cristauxEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les cristaux apparaissent quand une partie est lancée.</p></div>";
  cri_css();
  h += "<p>À l'atelier de Charlie, un verre d'eau chaude du robinet avec beaucoup de sel ou de sucre dissous, un fil accroché à un crayon : en quelques jours, l'eau s'évapore et des cristaux se forment. L'eau chaude dissout plus de sel ou de sucre que l'eau froide ; quand l'eau s'en va ou refroidit, ce qui était dissous ne tient plus et forme des cristaux. Le sel forme souvent de petits cubes, le sucre des cristaux plus longs qui poussent souvent plus lentement, et un verre au calme donne en général de plus beaux cristaux. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · sel observé : <b>" + (cri_num(d.fsel) ? "oui" : "pas encore") + "</b> · sucre observé : <b>" + (cri_num(d.fsucre) ? "oui" : "pas encore") + "</b> · défi : <b>" + (cri_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + cri_nbVues(d) + " sur 4</b>" + (cristauxComplet(cri_partie()) ? " · 🏆 Trophée « Cristaux au calme »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  h += "<p><b>Mes relevés</b></p>";
  if (!d.rel.length) h += "<p><i>Aucun relevé pour l'instant : à l'atelier, appuie sur « Noter dans mon carnet » en regardant ton verre.</i></p>";
  else h += "<ul>" + d.rel.map(r => "<li>" + esc(r.mat === "sel" ? "Sel" : "Sucre") + ", " + (r.calme ? "au calme" : "verre bougé") + " : au bout de " + cri_jours(r.d) + ", " + (r.d < 1 ? "rien de visible" : r.mat === "sel" ? (r.calme ? "des cubes assez gros" : "beaucoup de petits cubes") : (r.calme ? "des cristaux longs" : "beaucoup de petits cristaux")) + ".</li>").join("") + "</ul>";
  const im = cri_image(); if (im && (d.essais || d.rel.length || cri_num(d.defi))) h += "<img class='cri_im' alt='Un verre d&#39;eau avec un fil accroché à un crayon : du sel a formé de petits cubes sur le fil et au fond' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function cristauxEcouter() { cri_sauf(() => { const el = document.getElementById("cri_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "cristaux" }); }); }

function cristauxEssais() {
  return { donnees: cri_donnees, accueil: cri_accueil, libre: cri_libre, defi: cri_defi, devine: cri_devine, fiches: cri_fiches, etat: () => CS, niv: cri_niv, eau: cri_eau, dpot: cri_dpot, html: cristauxHtml,
    preparer: cri_preparer, plusTard: cri_plusTard, noter: cri_noter, nouveau: cri_nouveau, pred: cri_pred, choisir: cri_choisir, reponses: cri_reponses, peindre: cri_peindre, DEFIS, DMAX, SECURITE };
}
window.cristauxOuvrir = cristauxOuvrir; window.cristauxHtml = cristauxHtml; window.cristauxEcouter = cristauxEcouter; window.cristauxComplet = cristauxComplet; window.cristauxEssais = cristauxEssais;
cri_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("cristaux", "Cristaux", cristauxHtml, "village"); });
})();
