// anemometre.js : L'ANÉMOMÈTRE EN GOBELETS (A-FAIRE section 47, Codeur 220).
// Dans la fenêtre de l'atelier de Charlie (famille « Vent et ficelles ») : on fabrique en 4 questions un anémomètre (4 gobelets, deux pailles croisées, une punaise, un crayon ; un adulte pique la punaise ;
//   un gobelet est coloré pour compter les tours), puis on le pose près de la girouette et on compte les tours en 10 secondes. Prédiction sans pénalité (presque immobile / doucement / vite), dessin canvas 2D
//   (tout de suite si « réduire les animations » ; sinon les 10 secondes passent en accéléré, en 5 secondes). Les relevés sont notés au carnet (un par moment : jour de jeu et partie de la journée).
//   Défi doux : 3 relevés à des moments différents, puis dire à quel moment il y avait le plus de vent. 4 fiches.
// LIEN AVEC LE VENT DU JEU : la force vient de meteoVentIci(x, z) (meteo.js : force 0 à 5 selon le ciel du jeu et le temps de jeu) à l'endroit du joueur ; la direction est celle de la girouette du jeu.
//   Nombre de tours en 10 secondes = force x 3,4 (arrondi) avec une variation de plus ou moins 1 tour ; aucun vent (force < 0,25) : 0 tour, les gobelets bougent à peine.
// FAITS VRAIS ET PRUDENTS : plus le vent est fort, plus les gobelets tournent vite ; la girouette montre D'OÙ vient le vent, l'anémomètre mesure sa FORCE ; beaucoup de stations météo ont un anémomètre à coupelles ;
//   le vent change souvent dans la journée (on refait la mesure à des moments différents). Échelle en mots : calme, brise légère, bonne brise, vent fort (aucun chiffre en km/h).
//   Sécurité : jamais dehors par grand vent ni pendant un orage, on reste à l'abri ; la punaise est piquée par un adulte. Rien de 3D, rien ne s'entend.
// INTERFACE (globales) : anemometreOuvrir() ; anemometreHtml() / anemometreEcouter() : onglet du carnet ; anemometreComplet(partie) : trophée ; anemometreEssais()
// DONNÉES : partie.anemo = { v, fab (jour), rel: [{ j, p, t, f }] (jour de jeu, partie du jour 0 à 3, tours, mot 0 à 3 ; 14 au plus), pay, defi (jour), vues: { tourne, deux, station, change : 1 }, essais, bons, n }.
//   Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_REL = 2, MAX_PAYES = 6, PIECES_DEFI = 10, PIECES_FICHE = 2, NB_REL_DEFI = 3, MAX_REL = 14;
const SECURITE = "Pour de vrai, un adulte pique la punaise. On installe l'anémomètre dehors seulement quand le vent est faible ou modéré, jamais par grand vent ni pendant un orage : on reste à l'abri.";
const W = 330, H = 176, FOND = "#e6f1fa", COUL = "#2f7a9a";
const IDS_FICHES = ["tourne", "deux", "station", "change"];
const MOTS = ["calme", "brise légère", "bonne brise", "vent fort"];
const DIRS_DE = ["du nord", "du nord-est", "d'est", "du sud-est", "du sud", "du sud-ouest", "d'ouest", "du nord-ouest"];
const PARTIES = ["le matin", "l'après-midi", "le soir", "la nuit"];
const PREDS = ["Presque immobile", "Tourne doucement", "Tourne vite"];
const FICHES = {
  tourne: { nom: "Pourquoi les gobelets tournent", ico: "🥤",
    t: "Un gobelet est creux d'un côté et bombé de l'autre. Le vent appuie plus fort dans le creux que sur le dos bombé : les quatre gobelets sont poussés dans le même sens et l'anémomètre se met à tourner. Plus le vent est fort, plus il tourne vite. Voilà pourquoi on compte les tours pendant 10 secondes (le gobelet de couleur aide à ne pas se tromper). Pour dire la force du vent sans chiffre : « calme » (presque pas de tours), « brise légère » (il tourne doucement), « bonne brise » (il tourne bien) et « vent fort » (il tourne très vite)." },
  deux: { nom: "Girouette et anémomètre", ico: "🧭",
    t: "La girouette et l'anémomètre ne disent pas la même chose. La girouette montre D'OÙ vient le vent : si sa flèche pointe vers l'ouest, c'est que le vent vient de l'ouest. L'anémomètre mesure sa FORCE : plus il tourne vite, plus le vent est fort. Pour bien décrire le vent, on a besoin des deux : par exemple « une bonne brise d'ouest »." },
  station: { nom: "Dans les stations météo", ico: "🏠",
    t: "Beaucoup de stations météo ont un anémomètre à coupelles : trois ou quatre petites coupes au bout de bras, qui tournent avec le vent, comme ton anémomètre en gobelets. Un petit appareil compte les tours et en déduit la force du vent. Il y a aussi d'autres modèles, mais l'idée est la même : le vent fait tourner, on compte, et on note." },
  change: { nom: "Le vent change souvent", ico: "🌬️",
    t: "Le vent n'est pas toujours pareil : il peut se lever, tomber, un peu tourner, parfois en peu de temps. Une seule mesure ne suffit donc pas : on refait le relevé à des moments différents, le matin, l'après-midi, le soir, et on note chaque fois le nombre de tours. Ensuite on compare, pour dire à quel moment il y avait le plus de vent. Sécurité : on ne fait jamais de mesure dehors par grand vent ni pendant un orage, on reste à l'abri." }
};
const ETAPES = [
  { t: "Un gobelet de couleur", q: "Pourquoi colorer un des quatre gobelets ?", c: ["Pour repérer le gobelet et compter les tours sans se tromper", "Pour que le vent le pousse plus fort", "Pour que ce soit plus lourd"], bon: 0,
    non: [null, "La couleur ne change pas la force du vent : elle sert seulement à repérer le gobelet.", "Un peu de feutre ne change presque pas le poids : on colore pour repérer le gobelet."], ok: "On colore un gobelet avec un feutre : chaque fois qu'il repasse devant toi, c'est un tour de plus." },
  { t: "Les pailles et les gobelets", q: "Comment faut-il tourner les ouvertures des quatre gobelets ?", c: ["Tous dans le même sens, tous vers la droite en regardant d'en haut", "Deux vers la droite, deux vers la gauche", "Peu importe"], bon: 0,
    non: [null, "Si deux gobelets sont tournés à l'envers, le vent les pousse aussi dans l'autre sens : l'anémomètre tourne mal ou pas du tout.", "Cela compte beaucoup : le vent pousse plus fort dans le creux, donc tous les creux doivent aller dans le même sens."], ok: "Deux pailles croisées en X, un gobelet collé au bout de chaque paille, tous les creux dans le même sens." },
  { t: "La punaise", q: "Qui doit piquer la punaise au centre des pailles, dans la gomme du crayon ?", c: ["Un adulte", "Moi, très vite", "Personne, on la pose sans la piquer"], bon: 0,
    non: [null, "La pointe peut piquer ou se planter dans un doigt : on demande à un adulte.", "Sans punaise, les pailles ne tiendraient pas et l'anémomètre ne pourrait pas tourner."], ok: "Un adulte pique la punaise à travers le croisement des pailles, dans la gomme du crayon. Les pailles doivent pouvoir tourner librement." },
  { t: "Où le poser", q: "Quand et où essaie-t-on l'anémomètre ?", c: ["Dehors, dans un endroit dégagé, quand le vent est faible ou modéré", "Pendant un gros orage, pour voir", "Au milieu d'une pièce fermée"], bon: 0,
    non: [null, "Jamais pendant un orage : on reste à l'abri dans une maison.", "Dans une pièce fermée, il n'y a presque pas de vent : il ne tournerait pas."], ok: "Le crayon est planté dans un pot de terre, près de la girouette, loin des murs et des arbres. L'anémomètre est prêt !" }
];

// ---------- petits outils ----------
function an_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function an_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function an_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function an_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function an_ou() { return window.atelierOutils || null; }
function an_jour() { const a = an_amb(); return a && an_num(a.jour) ? Math.floor(a.jour) : 0; }
function an_partieJour() { const a = an_amb(), h = a && an_num(a.heure) ? a.heure : 12; return h >= 5 && h < 12 ? 0 : h >= 12 && h < 18 ? 1 : h >= 18 && h < 22 ? 2 : 3; }
function an_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function an_donner(n) { const p = an_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; an_sauf(() => majEquipe()); an_sauf(() => sonEffet("piece")); } }
function an_trophee() {
  let tro = ""; const p = an_partie();
  an_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) an_sauf(() => sauver());
  return tro;
}
const ME = { force: null };   // pour les essais : { ff, deg, m } remplace le vent du jeu
function an_vent() {   // le vrai vent du jeu à l'endroit du joueur (meteo.js)
  if (ME.force) return { ff: Math.max(0, Math.min(5, ME.force.ff)), deg: an_num(ME.force.deg) ? ME.force.deg : 255, m: ME.force.m || "vent" };
  const p = an_sauf(() => joueur.position), r = an_sauf(() => meteoVentIci(p ? p.x : 0, p ? p.z : 0));
  return r && an_num(r.ff) ? { ff: Math.max(0, Math.min(5, r.ff)), deg: an_num(r.deg) ? r.deg : 255, m: r.m || "beau" } : { ff: 0, deg: 255, m: "beau" };
}
function an_tours(ff, n) {   // nombre de tours en 10 secondes : vraie force du vent, avec un peu de variation
  if (ff < 0.25) return 0;
  const base = ff * 3.4, v = base >= 2 ? [-1, 0, 1, 0, 1, -1][((n || 0) % 6 + 6) % 6] : 0;
  return Math.max(1, Math.round(base + v));
}
function an_motDeTours(t) { return t <= 0 ? 0 : t <= 5 ? 1 : t <= 11 ? 2 : 3; }
function an_tier(t) { return t <= 1 ? 0 : t <= 8 ? 1 : 2; }
function an_dirIdx(deg) { return Math.round((((deg % 360) + 360) % 360) / 45) % 8; }
function an_donnees() {
  const p = an_partie(); if (!p) return null;
  let d = p.anemo;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.anemo = {};
  d.v = 1;
  ["fab", "defi"].forEach(k => { if (!(an_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  ["pay", "essais", "bons", "n"].forEach(k => { d[k] = an_num(d[k]) ? Math.max(0, Math.min(99999, Math.floor(d[k]))) : 0; });
  if (d.bons > d.essais) d.bons = d.essais;
  if (d.pay > MAX_PAYES) d.pay = MAX_PAYES;
  if (!Array.isArray(d.rel)) d.rel = [];
  d.rel = d.rel.filter(r => r && typeof r === "object" && an_num(r.j) && r.j >= 0 && an_num(r.p) && r.p >= 0 && r.p <= 3 && an_num(r.t) && r.t >= 0)
    .map(r => ({ j: Math.min(99999, Math.floor(r.j)), p: Math.floor(r.p), t: Math.min(60, Math.floor(r.t)), f: an_motDeTours(Math.min(60, Math.floor(r.t))) })).sort(an_ordre).slice(-MAX_REL);
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function an_ordre(a, b) { return a.j - b.j || a.p - b.p; }   // les relevés se rangent par jour de jeu, puis par moment de la journée
function an_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function an_moment(r) { return "Jour " + (r.j + 1) + ", " + PARTIES[r.p]; }
function anemometreComplet(p) {
  try { const d = p && p.anemo; return !!d && an_num(d.fab) && d.fab >= 0 && an_num(d.defi) && d.defi >= 0 && Array.isArray(d.rel) && d.rel.filter(r => r && an_num(r.t)).length >= NB_REL_DEFI && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; }
}

// ---------- le dessin ----------
function an_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#2a2a3a"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function an_gobelet(ctx, x, y, rouge) {
  ctx.save(); ctx.fillStyle = rouge ? "#d9453a" : "#f4f6f8"; ctx.strokeStyle = rouge ? "#8a2018" : "#6a7680"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x, y, 9, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rouge ? "#a82c24" : "#c4ccd2"; ctx.beginPath(); ctx.ellipse(x + 1.5, y, 5.5, 4.4, 0, 0, 7); ctx.fill(); ctx.restore();
}
const CX = 104, CY = 86, RB = 46;
function an_anemo(ctx, ang) {
  ctx.save(); ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(CX, CY + 4); ctx.lineTo(CX, 146); ctx.stroke();
  ctx.fillStyle = "#9a6b3a"; ctx.fillRect(CX - 16, 140, 32, 10); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 1.5; ctx.strokeRect(CX - 16, 140, 32, 10); ctx.restore();
  const P = [0, 1, 2, 3].map(k => { const a = ang + k * Math.PI / 2; return { k, x: CX + RB * Math.cos(a), y: CY + RB * 0.3 * Math.sin(a), z: Math.sin(a) }; });
  const dessineBras = q => { ctx.save(); ctx.strokeStyle = "#d9b45a"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.restore(); };
  P.filter(q => q.z < 0).forEach(q => { dessineBras(q); an_gobelet(ctx, q.x, q.y, q.k === 0); });
  ctx.save(); ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.arc(CX, CY, 4, 0, 7); ctx.fill(); ctx.strokeStyle = "#555"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
  P.filter(q => q.z >= 0).forEach(q => { dessineBras(q); an_gobelet(ctx, q.x, q.y, q.k === 0); });
}
function an_giro(ctx, deg) {   // la girouette vue de dessus : la flèche pointe vers l'endroit d'où vient le vent
  const gx = 262, gy = 80, r = 32;
  ctx.save(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#5a7a8a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  [["N", 0, -1], ["E", 1, 0], ["S", 0, 1], ["O", -1, 0]].forEach(l => an_txt(ctx, l[0], gx + l[1] * (r - 8), gy + l[2] * (r - 8) + 4, 11, "#3a4a5a"));
  const a = deg * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a);
  ctx.save(); ctx.strokeStyle = "#b8501a"; ctx.fillStyle = "#b8501a"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(gx - ux * 12, gy - uy * 12); ctx.lineTo(gx + ux * 12, gy + uy * 12); ctx.stroke();
  const tx = gx + ux * 17, ty = gy + uy * 17; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - ux * 9 - uy * 5, ty - uy * 9 + ux * 5); ctx.lineTo(tx - ux * 9 + uy * 5, ty - uy * 9 - ux * 5); ctx.closePath(); ctx.fill(); ctx.restore();
}
// S : { ang (radians), ff, deg, t (0 à 1 : temps écoulé sur 10 s), n (tours comptés), fin (vrai si la mesure est finie), etat : "attente" | "mesure" | "fin" }
function an_scene(ctx, S) {
  ctx.save(); ctx.fillStyle = "#9ccf8a"; ctx.fillRect(0, 146, W, 30); ctx.restore();
  const k = S.ff < 0.25 ? 0 : Math.max(1, Math.round(S.ff));
  // les petites flèches du vent vont DANS LE SENS où il souffle : la girouette (deg) montre d'où il vient, donc il souffle vers deg + 180
  const wa = (S.deg + 180) * Math.PI / 180, wx = Math.sin(wa), wy = -Math.cos(wa);
  ctx.save(); ctx.strokeStyle = "#8fb4cc"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for (let i = 0; i < k; i++) {
    const cx = 30 + (i % 2) * 6, cy = 44 + i * 17, ax = cx - wx * 11, ay = cy - wy * 11, bx = cx + wx * 11, by = cy + wy * 11;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    ctx.moveTo(bx - wx * 6 - wy * 4, by - wy * 6 + wx * 4); ctx.lineTo(bx, by); ctx.moveTo(bx - wx * 6 + wy * 4, by - wy * 6 - wx * 4); ctx.lineTo(bx, by); ctx.stroke();
  }
  ctx.restore();
  if (k) an_txt(ctx, "le vent souffle", 34, 30, 9, "#4a6a80");
  an_anemo(ctx, S.ang); an_giro(ctx, S.deg);
  an_txt(ctx, "Anémomètre", CX, 16, 12); an_txt(ctx, "Girouette", 262, 16, 12); an_txt(ctx, "vue de dessus", 262, 126, 10, "#4a5a6a");
  an_txt(ctx, S.etat === "attente" ? "10 secondes à compter" : "Tours : " + S.n + "   Temps : " + (Math.round(S.t * 100) / 10).toString().replace(".", ",") + " s sur 10", W / 2, 168, 12, "#2a2a3a");
}
function an_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); an_scene(ctx, S); }
function an_graphe(d) {   // barres : tours des 7 derniers relevés
  const L = d.rel.slice(-7), cv = document.createElement("canvas"); cv.width = 520; cv.height = 220; const g = cv.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, 520, 220); g.strokeStyle = "#8aa"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(34, 12); g.lineTo(34, 170); g.lineTo(510, 170); g.stroke();
  const vmax = 20; g.fillStyle = "#4a5a6a"; g.font = "12px system-ui,sans-serif"; g.textAlign = "right"; [0, 10, 20].forEach(v => { const y = 170 - v / vmax * 150; g.fillText(v, 30, y + 4); g.strokeStyle = "#e0e6ea"; g.beginPath(); g.moveTo(35, y); g.lineTo(510, y); g.stroke(); });
  L.forEach((r, i) => { const x = 50 + i * 66, h = Math.min(vmax, r.t) / vmax * 150; g.fillStyle = "#3a8fb0"; g.fillRect(x, 170 - h, 40, h); g.fillStyle = "#1c2f44"; g.textAlign = "center"; g.font = "bold 13px system-ui,sans-serif"; g.fillText(r.t, x + 20, 164 - h); g.font = "11px system-ui,sans-serif"; g.fillText("J" + (r.j + 1) + " " + ["matin", "ap.-midi", "soir", "nuit"][r.p], x + 20, 188); });
  if (!L.length) { g.fillStyle = "#4a5a6a"; g.font = "14px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("Pas encore de relevé", 270, 100); }
  g.fillStyle = "#4a5a6a"; g.font = "12px system-ui,sans-serif"; g.textAlign = "left"; g.fillText("Tours en 10 secondes", 40, 210);
  const alt = L.length ? "Barres des derniers relevés, en tours en 10 secondes : " + L.map(r => an_moment(r) + " " + r.t).join(", ") + "." : "Aucun relevé pour le moment.";
  return { url: cv.toDataURL("image/png"), alt };
}
function an_css() {
  if (document.getElementById("an_css")) return;
  const s = document.createElement("style"); s.id = "an_css";
  s.textContent = ".an_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid " + COUL + ";background:" + FOND + "}" +
    "@media (max-height:450px){.an_intro{display:none}}" +
    ".an_im{display:block;width:min(100%,520px);height:auto;margin:4px auto;border-radius:10px;border:2px solid " + COUL + "}" +
    ".an_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.an_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".an_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.an_ch .ate_b{text-align:left;min-height:44px}" +
    ".an_av{height:10px;border-radius:5px;background:#e3d3b8;overflow:hidden;margin:6px 0}.an_av i{display:block;height:100%;background:#2f7a9a}" +
    ".an_tab{border-collapse:collapse;width:100%;font-size:.92em}.an_tab th,.an_tab td{border-bottom:1px solid #cdb;padding:4px 6px;text-align:left}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;   // { mode: "mesure" | "defi", etat, ang, n, t, res, anime, jeton }
let JET = 0;
function an_g(id) { return document.getElementById(id); }
function an_stop() { JET++; if (ES) ES.anime = false; }
function an_message(t) { const m = an_g("an_msg"); if (m) m.textContent = t; }
function an_voir() { an_sauf(() => { const c = an_g(innerHeight > 450 ? "an_cv" : "an_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function an_voix(msg) { an_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); }); }
function an_etatScene() {
  if (!ES) return null;
  const w = ES.vent || an_vent();
  return { ang: ES.ang, ff: w.ff, deg: w.deg, t: ES.t, n: ES.n, etat: ES.etat };
}
function an_repeindre() { const cv = an_g("an_cv"), S = an_etatScene(); if (cv && S) an_sauf(() => an_peindre(cv, S)); }
function an_montre() {   // met à jour les boutons selon l'état
  if (!ES) return;
  ["an_p1", "an_p2", "an_p3"].forEach(i => { const x = an_g(i); if (x) x.disabled = !!ES.anime || ES.etat === "fin"; });
  const nt = an_g("an_note"), re = an_g("an_refaire"); [nt, re].forEach(x => { if (x) x.style.display = ES.etat === "fin" ? "" : "none"; if (x) x.disabled = !!ES.anime; });
  if (nt && ES.noted) { nt.disabled = true; nt.textContent = "Relevé noté"; }
  an_repeindre();
}
function an_f(s) { return s < 0.12 ? s * s / 0.24 / 0.94 : (0.06 + s - 0.12) / 0.94; }
function an_anim(dur, maj, fin) {
  const jeton = ++JET; ES.jeton = jeton;
  if (an_reduit()) { maj(1); ES.anime = false; fin(); an_montre(); return; }
  ES.anime = true; an_montre();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !an_g("an_cv")) return;
    const s = (now - t0) / dur;
    if (s >= 1) { maj(1); ES.anime = false; fin(); an_montre(); return; }
    maj(s); an_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
const CV = "<canvas id='an_cv' class='an_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Dessin : un anémomètre en gobelets près d&#39;une girouette'></canvas>";
function an_accueil(message) {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  an_css(); an_stop(); ES = null;
  const fab = an_num(d.fab);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « La girouette te dit d'où vient le vent. Et sa force ? Avec quatre gobelets, on fabrique un anémomètre : plus le vent est fort, plus il tourne vite. On compte les tours en 10 secondes, à plusieurs moments, parce que le vent change souvent. »</p>";
  h += "<p class='ate_p'>Relevés notés : <b>" + d.rel.length + "</b> · défi : <b>" + (an_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + an_nbVues(d) + " sur 4</b></p>";
  const b = [
    { t: fab ? "1. Anémomètre fabriqué (le refaire)" : "1. Fabriquer l'anémomètre", cl: fab ? "" : "ate_v", dans: true, f: () => an_fab() },
    { t: "2. Compter les tours", cl: fab ? "ate_v" : "", dans: true, off: !fab, f: () => an_mesure() },
    { t: "3. Défi : quel moment avait le plus de vent ?", cl: an_num(d.defi) ? "" : "ate_v", dans: true, f: () => an_defi() },
    { t: "4. Les fiches", cl: "", dans: true, f: () => an_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  if (!fab) h += "<p class='ate_p ate_s'>Il faut d'abord fabriquer l'anémomètre pour compter les tours.</p>";
  o.fenetre("L'anémomètre en gobelets", h, b, (message || "") + " L'anémomètre en gobelets. Charlie : la girouette montre d'où vient le vent, l'anémomètre mesure sa force. " + SECURITE, { "1": () => an_fab(), "2": () => fab && an_mesure(), "3": () => an_defi(), "4": () => an_fiches() });
}
// --- la fabrication ---
function an_fab(i, msg) {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  an_css(); an_stop(); ES = null; i = i || 0;
  if (i >= ETAPES.length) return an_fabFini(msg);
  const E = ETAPES[i];
  const h = "<div class='an_av' aria-hidden='true'><i style='width:" + Math.round(i / ETAPES.length * 100) + "%'></i></div><p class='ate_p ate_s'>Étape " + (i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</p>" +
    (msg ? "<p class='ate_p ate_ok' role='status'>" + esc(msg) + "</p>" : "") + "<p class='ate_p'><b>" + esc(E.q) + "</b></p><div class='an_ch' id='an_choix'></div><div id='an_rep' aria-live='polite'></div><p class='ate_p ate_s'>" + esc(SECURITE) + "</p>";
  const rep = k => {
    if (k !== E.bon) {
      const bt = document.querySelector("[data-an='" + k + "']"); if (bt) bt.disabled = true;
      const t = E.non[k] || "Pas tout à fait, ce n'est pas grave !";
      const zone = an_g("an_rep"); if (zone) zone.innerHTML = "<p class='ate_p ate_no'>Pas tout à fait, ce n'est pas grave !</p><p class='ate_p'>" + esc(t) + " Essaie un autre choix.</p>";
      an_sauf(() => VOIX.lire("Pas tout à fait, ce n'est pas grave ! " + t, { force: true, origine: "atelier" }));
      return;
    }
    an_fab(i + 1, E.ok);
  };
  o.fenetre("Fabriquer l'anémomètre", h, [{ t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], E.q + " Choix : " + E.c.join(", ") + ".", { "1": () => rep(0), "2": () => rep(1), "3": () => rep(2) });
  const zone = an_g("an_choix");
  if (zone) E.c.forEach((t, n) => { const b = document.createElement("button"); b.type = "button"; b.className = "ate_b"; b.setAttribute("data-an", n); b.textContent = (n + 1) + ". " + t; b.addEventListener("click", () => rep(n)); zone.appendChild(b); });
  const premier = document.querySelector("#an_choix button"); if (premier) premier.focus();
}
function an_fabFini(texte) {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  let h = "<p class='ate_p ate_ok'>" + esc(texte || "") + "</p>";
  if (!an_num(d.fab)) {
    d.fab = an_jour(); an_donner(PIECES_FAB);
    an_sauf(() => ajouterAuJournal("J'ai fabriqué un anémomètre avec quatre gobelets, deux pailles, une punaise piquée par un adulte et un crayon."));
    an_sauf(() => sauver());
    h += "<p class='ate_p ate_ok' role='status'>Anémomètre fabriqué ! +" + PIECES_FAB + " pièces" + an_trophee() + "</p>";
  }
  h += "<p class='ate_p'>Maintenant, on le pose près de la girouette et on compte les tours en 10 secondes.</p>";
  o.fenetre("Anémomètre fabriqué !", h, [{ t: "Compter les tours", cl: "ate_v", dans: true, f: () => an_mesure() }, { t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], "Anémomètre fabriqué ! " + (texte || "") + " Maintenant, on le pose près de la girouette et on compte les tours en 10 secondes.", { "1": () => an_mesure() });
}
// --- mesurer ---
function an_mesure() {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  if (!an_num(d.fab)) return an_accueil("Fabrique d'abord l'anémomètre.");
  an_css(); an_stop();
  ES = { mode: "mesure", etat: "attente", ang: 0, n: 0, t: 0, res: null, vent: an_vent(), anime: false, jeton: 0, noted: false };
  let h = "<p class='ate_p an_intro'><b>🥤 Compter les tours</b> : l'anémomètre est près de la girouette du jeu. Devine comment il va tourner, puis on compte les tours en 10 secondes.</p>" + CV;
  h += "<p class='ate_dom' id='an_msg' role='status' aria-live='polite'>" + (ES.vent.m === "orage" ? "Il y a de l'orage : pour de vrai, on resterait à l'abri. Ici, on regarde seulement sur l'écran, comme derrière une fenêtre. " : "") + "Devine : comment vont tourner les gobelets ?</p>";
  h += "<p class='ate_p'><b>Comment vont tourner les gobelets ?</b></p><div class='an_rg'><button type='button' class='ate_b ate_v' id='an_p1'>1. Presque immobile</button><button type='button' class='ate_b ate_v' id='an_p2'>2. Tourne doucement</button><button type='button' class='ate_b ate_v' id='an_p3'>3. Tourne vite</button></div>";
  h += "<div class='an_rg'><button type='button' class='ate_b ate_v' id='an_note' style='display:none'>Noter ce relevé au carnet</button><button type='button' class='ate_b' id='an_refaire' style='display:none'>Refaire une mesure</button></div>";
  const b = [{ t: "Défi", cl: "", f: () => an_defi() }, { t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }];
  o.fenetre("Compter les tours", h, b, "Compter les tours. Devine comment l'anémomètre va tourner : 1 presque immobile, 2 doucement, 3 vite. " + SECURITE.split(".")[1] + ".", { "1": () => an_pred(0), "2": () => an_pred(1), "3": () => an_pred(2) });
  [0, 1, 2].forEach(k => an_g("an_p" + (k + 1)).addEventListener("click", () => an_pred(k)));
  an_g("an_note").addEventListener("click", () => an_noter()); an_g("an_refaire").addEventListener("click", () => an_mesure());
  an_montre();
}
function an_pred(choix) {
  const dn = an_donnees(); if (!ES || ES.mode !== "mesure" || ES.anime || ES.etat === "fin" || !dn) return;
  const w = ES.vent = an_vent(); dn.n++;
  const tours = an_tours(w.ff, dn.n), mot = an_motDeTours(tours), ok = choix === an_tier(tours);
  ES.res = { tours, mot, ok, dirIdx: an_dirIdx(w.deg) }; ES.etat = "mesure"; ES.t = 0; ES.n = 0; ES.ang = 0;
  an_message("Tu as deviné. Voyons : les 10 secondes passent en accéléré...");
  an_anim(5000, s => { ES.t = s; if (tours > 0) { ES.ang = tours * 2 * Math.PI * an_f(s); ES.n = Math.floor(ES.ang / (2 * Math.PI) + 1e-9); } else ES.ang = 0.25 * Math.sin(s * 9) * Math.min(1, s * 4); }, () => {
    ES.t = 1; ES.n = tours; ES.ang = tours * 2 * Math.PI; ES.etat = "fin"; dn.essais++; if (ok) dn.bons++;
    let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + (tours === 0 ? "Les gobelets n'ont presque pas bougé : 0 tour en 10 secondes. C'est le calme : pas de vent." : "Les gobelets ont fait " + tours + " tour" + (tours > 1 ? "s" : "") + " en 10 secondes : " + MOTS[mot] + ".") +
      " La girouette montre que le vent vient " + DIRS_DE[ES.res.dirIdx] + " : elle dit d'où il vient, l'anémomètre dit sa force. Plus il tourne vite, plus le vent est fort.";
    if (mot === 3 || w.m === "orage") msg += " Attention : pour de vrai, avec un vent fort ou un orage, on ne reste pas dehors, on reste à l'abri.";
    an_sauf(() => sauver()); an_message(msg);
    const cv = an_g("an_cv"); if (cv) cv.setAttribute("aria-label", "Un anémomètre à gobelets près d'une girouette : " + tours + " tour" + (tours > 1 ? "s" : "") + " en 10 secondes, " + MOTS[mot] + ", vent " + DIRS_DE[ES.res.dirIdx]);
    an_voix(msg); an_sauf(() => sonEffet(ok ? "soin" : "clic")); an_voir();
  });
}
function an_noter() {
  const dn = an_donnees(); if (!ES || ES.etat !== "fin" || ES.noted || !dn || !ES.res) return;
  const r = { j: an_jour(), p: an_partieJour(), t: ES.res.tours, f: ES.res.mot };
  const k = dn.rel.findIndex(x => x.j === r.j && x.p === r.p), nouveau = k < 0;
  if (!nouveau) dn.rel.splice(k, 1);
  dn.rel.push(r); dn.rel.sort(an_ordre); if (dn.rel.length > MAX_REL) dn.rel.shift();
  ES.noted = true;
  let msg = "Relevé noté au carnet : " + an_moment(r) + ", " + r.t + " tour" + (r.t > 1 ? "s" : "") + " (" + MOTS[r.f] + ").";
  if (nouveau && dn.pay < MAX_PAYES) { dn.pay++; an_donner(PIECES_REL); msg += " +" + PIECES_REL + " pièces !"; }
  if (!nouveau) msg += " Il remplace celui de ce moment.";
  msg += dn.rel.length >= NB_REL_DEFI ? " Tu as assez de relevés pour le défi !" : " Reviens plus tard : le vent aura peut-être changé (" + dn.rel.length + " sur " + NB_REL_DEFI + " relevés à des moments différents).";
  msg += an_trophee();
  an_sauf(() => ajouterAuJournal("J'ai noté un relevé de vent avec mon anémomètre : " + r.t + " tours en 10 secondes."));
  an_sauf(() => sauver()); an_message(msg); an_voix(msg); an_montre(); an_voir();
}
// --- le défi ---
function an_defi(msg) {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  an_css(); an_stop(); ES = { mode: "defi", etat: "defi", ang: 0, n: 0, t: 0, anime: false, jeton: 0 };
  if (d.rel.length < NB_REL_DEFI) {
    const h = "<p class='ate_p'>Défi doux : fais " + NB_REL_DEFI + " relevés à des moments différents (un autre jour de jeu, ou une autre partie de la journée), puis dis à quel moment il y avait le plus de vent.</p><p class='ate_p ate_ok'>Relevés notés : " + d.rel.length + " sur " + NB_REL_DEFI + ". Pas de panique : le vent change souvent, c'est ce qu'on veut voir !</p>";
    return o.fenetre("Défi : le plus de vent", h, [{ t: an_num(d.fab) ? "Compter les tours" : "Fabriquer l'anémomètre", cl: "ate_v", dans: true, f: () => an_num(d.fab) ? an_mesure() : an_fab() }, { t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], "Défi doux. Fais " + NB_REL_DEFI + " relevés à des moments différents, puis dis à quel moment il y avait le plus de vent. Tu en as " + d.rel.length + ".", {});
  }
  const L = d.rel.slice(-NB_REL_DEFI), max = Math.max.apply(null, L.map(r => r.t));
  let h = (msg ? "<p class='ate_p ate_no' role='status'>" + esc(msg) + "</p>" : "") + "<p class='ate_p'>Voici tes trois derniers relevés. À quel moment y avait-il le plus de vent ? Regarde les tours : plus il y en a, plus le vent est fort.</p><div class='an_ch' id='an_choix'>";
  L.forEach((r, i) => { h += "<button type='button' class='ate_b ate_v' data-an='" + i + "'>" + (i + 1) + ". " + esc(an_moment(r)) + " : " + r.t + " tour" + (r.t > 1 ? "s" : "") + " (" + MOTS[r.f] + ")</button>"; });
  h += "</div><p class='ate_p ate_s'>" + esc(SECURITE) + "</p>";
  const rep = i => {
    const dn = an_donnees(); if (!dn) return;
    if (L[i].t < max) { an_defi("Pas encore, ce n'est pas grave. Compare les nombres de tours : le plus grand nombre montre le moment le plus venteux."); return; }
    let m = "Bravo ! " + an_moment(L[i]) + " : " + L[i].t + " tour" + (L[i].t > 1 ? "s" : "") + ", c'était le moment le plus venteux de tes trois relevés. Le vent change vraiment au fil du temps.";
    dn.essais++; dn.bons++;
    if (!an_num(dn.defi)) { dn.defi = an_jour(); an_donner(PIECES_DEFI); m += " Tu gagnes " + PIECES_DEFI + " pièces !"; an_sauf(() => ajouterAuJournal("J'ai comparé trois relevés de vent et trouvé le moment le plus venteux.")); m += an_trophee(); }
    an_sauf(() => sauver()); an_voix(m); an_sauf(() => sonEffet("soin"));
    o.fenetre("Défi réussi", "<p class='ate_p ate_ok' role='status'>" + esc(m) + "</p>", [{ t: "Compter encore", cl: "ate_v", dans: true, f: () => an_mesure() }, { t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], m, { "1": () => an_mesure() });
  };
  o.fenetre("Défi : le plus de vent", h, [{ t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], "Défi doux. À quel moment y avait-il le plus de vent ? " + L.map((r, i) => (i + 1) + ", " + an_moment(r) + ", " + r.t + " tour" + (r.t > 1 ? "s" : "")).join(". "), { "1": () => rep(0), "2": () => rep(1), "3": () => rep(2) });
  document.querySelectorAll("#an_choix button").forEach(b => b.addEventListener("click", () => rep(+b.getAttribute("data-an"))));
}
// --- les fiches ---
function an_fiches(id) {
  const o = an_ou(), d = an_donnees(); if (!o || !d) return;
  an_css(); an_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + an_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => an_fiches(k) }));
    b.push({ t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => an_fiches(k); });
    return o.fenetre("Les fiches de l'anémomètre", h, b, "Les fiches de l'anémomètre. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; an_donner(PIECES_FICHE); an_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + an_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "change" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  o.fenetre(F.nom, h, [{ t: "Les fiches", cl: "ate_v", dans: true, f: () => an_fiches() }, { t: "L'anémomètre en gobelets", cl: "ate_g", f: () => an_accueil() }], F.nom + ". " + rec + " " + F.t, { "1": () => an_fiches() });
}
function anemometreOuvrir() { an_accueil(); }

// ---------- l'onglet « Anémomètre » du carnet ----------
function anemometreHtml() {
  const d = an_donnees();
  let h = "<div id='an_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🥤 L'anémomètre</h3><button type='button' class='k_btn' onclick='anemometreEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'anémomètre apparaît quand une partie est lancée.</p></div>";
  an_css();
  h += "<p>À l'atelier de Charlie, un anémomètre en gobelets tourne d'autant plus vite que le vent est fort ; la girouette, elle, montre d'où il vient. Anémomètre fabriqué : <b>" + (an_num(d.fab) ? "oui" : "pas encore") + "</b> · relevés : <b>" + d.rel.length + "</b> · défi : <b>" + (an_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + an_nbVues(d) + " sur 4</b>.</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const g = an_sauf(() => an_graphe(d));
  if (g) h += "<img class='an_im' alt='" + esc(g.alt) + "' src='" + g.url + "'>";
  if (d.rel.length) {
    h += "<table class='an_tab'><tr><th>Moment</th><th>Tours en 10 s</th><th>Vent</th></tr>";
    d.rel.slice().reverse().forEach(r => { h += "<tr><td>" + esc(an_moment(r)) + "</td><td>" + r.t + "</td><td>" + MOTS[r.f] + "</td></tr>"; });
    h += "</table>";
  } else h += "<p><i>Pas encore de relevé : fabrique l'anémomètre à l'atelier de Charlie, puis compte les tours.</i></p>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function anemometreEcouter() { an_sauf(() => { const el = document.getElementById("an_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "anemometre" }); }); }

function anemometreEssais() {
  return { donnees: an_donnees, accueil: an_accueil, fab: an_fab, mesure: an_mesure, defi: an_defi, fiches: an_fiches, etat: () => ES, html: anemometreHtml, pred: an_pred, noter: an_noter, tours: an_tours, vent: an_vent, forcer: v => { ME.force = v; }, mot: an_motDeTours, etapes: ETAPES };
}
window.anemometreOuvrir = anemometreOuvrir; window.anemometreHtml = anemometreHtml; window.anemometreEcouter = anemometreEcouter; window.anemometreComplet = anemometreComplet; window.anemometreEssais = anemometreEssais;
an_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("anemometre", "Anémomètre", anemometreHtml, "ciel"); });
})();
