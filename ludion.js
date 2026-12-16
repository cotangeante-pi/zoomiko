// ludion.js : LE LUDION (A-FAIRE section 49, Codeur 229).
// Dans la fenêtre de l'atelier de Charlie (famille « Eau et matière ») : une bouteille en plastique pleine d'eau, et dedans un capuchon de stylo (sans encre), ouvert vers le bas, avec un peu de pâte à modeler
//   (le lest) et une bulle d'air coincée en haut. On serre la bouteille : le ludion descend ; on relâche : il remonte.
// PHYSIQUE (modèle simple, mais cohérent) : le ludion flotte si sa masse M (capuchon + lest ; l'air ne pèse presque rien) est plus petite que la masse d'eau qu'il pousse, c'est-à-dire
//   le volume du capuchon + le volume du lest + le volume de la bulle (1 mL d'eau = 1 g). Serrer la bouteille augmente la pression de l'eau : la bulle d'air est comprimée (volume = 2,0 mL ÷ pression),
//   l'eau entre un peu dans le capuchon, le volume poussé diminue, et le ludion devient plus lourd que l'eau poussée : il descend. Relâcher : la bulle reprend sa taille, il remonte.
//   Chiffres : capuchon 0,9 g et 1,0 mL ; pâte à modeler 1,5 g par mL ; bulle 2,0 mL sans serrer ; pression = 1 + 0,3 x serrage (serrage de 0 à 1) ; l'effet de la profondeur sur la pression est négligé.
//   Vitesse = 2 x (M - eau poussée) en « hauteurs de bouteille par seconde » (plafonnée à 0,6), avec une petite inertie de l'eau (0,25 s). La bulle suit le serrage en 0,7 s (vitesse 1,5 par seconde).
//   Réglages du lest : 4,5 / 5,2 / 5,6 / 6,0 / 6,6 g. Trop léger (4,5) : même serré à fond il ne descend jamais. Trop lourd (6,6) : il coule tout seul et ne remonte pas.
//   Pour les trois du milieu, un serrage précis le fait tenir en place (équilibre) : environ 75 %, 44 %, 17,5 %. Le défi a donc toujours une solution (cherchée par le code : ludionEssais().possible).
// FAITS VRAIS : beaucoup de poissons ont une vessie natatoire (poche de gaz) qui joue un rôle voisin ; les sous-marins remplissent d'eau leurs ballasts pour plonger et les vident avec de l'air pour remonter
//   (voisin, pas identique : le sous-marin change sa masse, le ludion change le volume de sa bulle).
// SÉCURITÉ : bouteille en plastique seulement, jamais de verre ; ne jamais mettre le capuchon à la bouche.
// ANIMATION : canvas 2D, temps réel ; avec « réduire les animations », chaque action donne tout de suite le résultat (devinette : résultat final ; Serrer ou Relâcher : 1,5 s du jeu d'un coup).
// INTERFACE (globales) : ludionOuvrir() ; ludionHtml() / ludionEcouter() : onglet du carnet ; ludionComplet(partie) : trophée ; ludionEssais()
// DONNÉES : partie.ludion = { v, serrer, relacher, bulle, lest, defi : jour, vues : { pression, flotte, poisson, sousmarin : 1 }, bons, essais, tour }. Tout est vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2;
const W = 330, H = 262, FOND = "#f3f1e8";
const CAP_M = 0.9, CAP_V = 1.0, RHO = 1.5, VA0 = 2.0, KP = 0.3, FACT = 2.0, VMAX = 0.6, TAU = 0.25, RATE = 1.5, PAS = 1 / 60, DUREE = 6, TENU = 2, ETAPE = 1.5;
const LEST = [4.5, 5.2, 5.6, 6.0, 6.6];                      // grammes de pâte à modeler
const NOMS_LEST = ["très léger", "léger", "moyen", "lourd", "très lourd"];
const IDS_FICHES = ["pression", "flotte", "poisson", "sousmarin"];
const CLES = ["serrer", "relacher", "bulle", "lest"];
const SECURITE = "Chez toi, avec un adulte : une bouteille en plastique bien fermée, jamais en verre. Ne mets jamais le capuchon du stylo à la bouche : il peut s'avaler.";
const SECURITE_PLUS = "Ici, tout est dessiné et rien n'est dangereux.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FICHES = {
  pression: { nom: "Serrer la bouteille", ico: "🧴",
    t: "Quand tu serres une bouteille pleine d'eau et bien fermée, tu pousses sur l'eau, et la pression de l'eau augmente dans toute la bouteille. L'eau ne se laisse presque pas écraser, mais l'air, si : la petite bulle d'air coincée dans le capuchon devient plus petite et un peu d'eau entre dans le capuchon. Quand tu relâches, la pression redescend, la bulle reprend sa taille et pousse l'eau dehors." },
  flotte: { nom: "Flotter ou couler", ico: "⚖️",
    t: "Un objet flotte quand il pèse moins que l'eau qu'il pousse pour prendre sa place. Le ludion pèse toujours pareil (le capuchon et la pâte à modeler), mais sa bulle d'air prend de la place sans presque rien peser : une grosse bulle pousse beaucoup d'eau et il flotte ; une bulle écrasée pousse moins d'eau et il coule. C'est comme la pâte à modeler de « Flotte ou coule ? » au bord du ruisseau : en boule elle coule, en forme de barque, avec de l'air dedans, elle flotte. Si le lest est trop léger, le ludion ne descend jamais ; s'il est trop lourd, il coule tout seul et ne remonte plus." },
  poisson: { nom: "La vessie natatoire des poissons", ico: "🐟",
    t: "Beaucoup de poissons ont dans le ventre une poche pleine de gaz, la vessie natatoire. En mettant un peu plus ou un peu moins de gaz dedans, le poisson peut monter, descendre ou rester à la même profondeur sans trop nager. Elle joue un rôle voisin de la bulle du ludion. Tous les poissons n'en ont pas : les requins, par exemple, n'en ont pas." },
  sousmarin: { nom: "Les sous-marins", ico: "⚓",
    t: "Un sous-marin a de grands réservoirs, les ballasts. Pour plonger, on laisse entrer de l'eau dedans : le sous-marin devient plus lourd. Pour remonter, on pousse cette eau dehors avec de l'air : il devient plus léger. Ce n'est pas tout à fait comme le ludion (le ludion change la taille de sa bulle, le sous-marin change sa masse), mais l'idée est voisine : être plus lourd ou plus léger que l'eau qu'on pousse." }
};
const DEFIS = [
  { za: 0.35, zb: 0.65, ph: "Règle le lest, puis garde le ludion à mi-hauteur, dans la zone verte, pendant 2 secondes" },
  { za: 0.1, zb: 0.4, ph: "Règle le lest, puis garde le ludion dans le haut de la bouteille, dans la zone verte, pendant 2 secondes" },
  { za: 0.6, zb: 0.9, ph: "Règle le lest, puis garde le ludion dans le bas de la bouteille, dans la zone verte, pendant 2 secondes" }
];

// ---------- petits outils ----------
function ldn_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ldn_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function ldn_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ldn_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ldn_ou() { return window.atelierOutils || null; }
function ldn_jour() { const a = ldn_amb(); return a && ldn_num(a.jour) ? Math.floor(a.jour) : 0; }
function ldn_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function ldn_donner(n) { const p = ldn_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ldn_sauf(() => majEquipe()); ldn_sauf(() => sonEffet("piece")); } }
function ldn_trophee() {
  let tro = ""; const p = ldn_partie();
  ldn_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) ldn_sauf(() => sauver());
  return tro;
}
function ldn_fr(x, n) { return (Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n).replace(".", ","); }

// ---------- la physique ----------
function ldn_M(i) { return CAP_M + LEST[i]; }                                  // masse du ludion (g)
function ldn_Va(s) { return VA0 / (1 + KP * s); }                              // volume de la bulle (mL) : plus de pression, moins de volume
function ldn_V(i, s) { return CAP_V + LEST[i] / RHO + ldn_Va(s); }             // volume poussé = masse d'eau poussée (g)
function ldn_P(s) { return 1 + KP * s; }
function ldn_sNeutre(i) {                                                      // serrage (0 à 1) où le ludion tient en place ; null s'il n'existe pas
  const need = ldn_M(i) - CAP_V - LEST[i] / RHO; if (need <= 0) return null;
  const s = (VA0 / need - 1) / KP; return s > 0.0001 && s <= 1 ? s : null;
}
function ldn_nouvelEtat(y, s) { return { y: y || 0, v: 0, s: s || 0, tz: 0, za: 0.35, zb: 0.65 }; }
function ldn_pas(S, dt, cib, i) {
  const r = RATE * dt; S.s += Math.max(-r, Math.min(r, cib - S.s));
  const vt = Math.max(-VMAX, Math.min(VMAX, FACT * (ldn_M(i) - ldn_V(i, S.s))));   // positif : vers le bas
  S.v += (vt - S.v) * Math.min(1, dt / TAU); S.y += S.v * dt;
  if (S.y <= 0) { S.y = 0; if (S.v < 0) S.v = 0; }
  if (S.y >= 1) { S.y = 1; if (S.v > 0) S.v = 0; }
  if (S.y >= S.za && S.y <= S.zb) S.tz += dt; else S.tz = 0;
}
function ldn_courir(S, sec, cib, i) { const n = Math.round(sec / PAS); for (let k = 0; k < n; k++) ldn_pas(S, PAS, typeof cib === "function" ? cib(S) : cib, i); return S; }
// ce que fait le ludion pendant chaque devinette (départ, serrage visé)
const SCEN = {
  serrer: { y: 0, s: 0, cib: 1 },
  relacher: { y: 1, s: 1, cib: 0 },
  bulle: { y: 0.3, s: 0, cib: 1 },
  lest: { y: 0.5, s: 0, cib: 0 }
};
function ldn_sim(sujet, i) { const c = SCEN[sujet], S = ldn_nouvelEtat(c.y, c.s); ldn_courir(S, DUREE, c.cib, i); return S; }
function ldn_verite(sujet, i) {   // 0 à 2 : la bonne réponse, d'après la simulation
  const S = ldn_sim(sujet, i);
  if (sujet === "serrer") return S.y >= 0.5 ? 0 : 2;
  if (sujet === "relacher") return S.y < 0.95 ? 0 : 1;
  if (sujet === "bulle") return 0;
  return S.y <= 0.05 ? 0 : S.y >= 0.95 ? 1 : 2;
}
// le défi : un joueur qui serre à fond jusqu'à la zone puis tient le serrage d'équilibre réussit-il ? (cherché pour chaque lest)
function ldn_solution(df, i) {   // un joueur qui serre à fond, lâche à temps pour ne pas dépasser la zone, puis garde le serrage d'équilibre : on essaie plusieurs moments de lâcher
  const sn = ldn_sNeutre(i); if (sn == null) return null;
  const base = Math.round(sn / 0.05) * 0.05, cible = (df.za + df.zb) / 2;
  for (const dv of [0, 0.05, -0.05]) for (const marge of [0.02, 0.06, 0.1, 0.14, 0.18, 0.24, 0.3, 0.36]) {
    const niv = Math.max(0, Math.min(1, base + dv)), S = ldn_nouvelEtat(0, 0); S.za = df.za; S.zb = df.zb;
    let t = 0, lache = false;
    while (t < 60 && S.tz < TENU) { if (!lache && S.y >= cible - marge) lache = true; ldn_pas(S, PAS, lache ? niv : 1, i); t += PAS; }
    if (S.tz >= TENU) return { niveau: Math.round(niv * 100), temps: Math.round(t * 10) / 10, lache: marge };
  }
  return null;
}
function ldn_possible(df) { const r = []; LEST.forEach((m, i) => { const s = ldn_solution(df, i); if (s) r.push(i); }); return r; }

function ldn_donnees() {
  const p = ldn_partie(); if (!p) return null;
  let d = p.ludion;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ludion = {};
  d.v = 1;
  ["defi"].concat(CLES).forEach(k => { if (!(ldn_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = ldn_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = ldn_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = ldn_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function ldn_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function ludionComplet(p) { try { const d = p && p.ludion; return !!d && ["defi"].concat(CLES).every(k => ldn_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function ldn_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 11) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
function ldn_lignes(ctx, txt, x, y, larg, hl, taille, coul) {
  ctx.save(); ctx.font = "bold " + taille + "px system-ui,sans-serif"; let ligne = "", yy = y;
  for (const mot of txt.split(" ")) { const t = ligne ? ligne + " " + mot : mot; if (ctx.measureText(t).width > larg && ligne) { ctx.fillStyle = coul; ctx.fillText(ligne, x, yy); yy += hl; ligne = mot; } else ligne = t; }
  if (ligne) { ctx.fillStyle = coul; ctx.fillText(ligne, x, yy); }
  ctx.restore();
}
function ldn_cy(y) { return 78 + y * 118; }
function ldn_capuchon(ctx, x, top, w, h, air, lestR, grand) {   // un capuchon ouvert vers le bas : l'eau en bas, la bulle d'air en haut (air : 0 à 1 de la hauteur intérieure)
  const ri = w / 2, ht = h - 2, ah = Math.max(2, ht * air);
  ctx.save();
  ctx.fillStyle = "#9ccfe8"; ctx.fillRect(x - ri + 1.5, top + 2, w - 3, h - 2);   // l'eau dedans
  ctx.fillStyle = "#fffdf2"; ctx.beginPath(); ctx.moveTo(x - ri + 1.5, top + 2 + ah); ctx.lineTo(x - ri + 1.5, top + ri); ctx.quadraticCurveTo(x - ri + 1.5, top + 1, x, top + 1); ctx.quadraticCurveTo(x + ri - 1.5, top + 1, x + ri - 1.5, top + ri); ctx.lineTo(x + ri - 1.5, top + 2 + ah); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7fb5d0"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - ri + 1.5, top + 2 + ah); ctx.lineTo(x + ri - 1.5, top + 2 + ah); ctx.stroke();   // la surface de l'eau dans le capuchon
  ctx.strokeStyle = "#c2483a"; ctx.lineWidth = grand ? 3.2 : 2.4; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - ri, top + h); ctx.lineTo(x - ri, top + ri); ctx.quadraticCurveTo(x - ri, top, x, top); ctx.quadraticCurveTo(x + ri, top, x + ri, top + ri); ctx.lineTo(x + ri, top + h); ctx.stroke();
  ctx.fillStyle = "#e8913a"; ctx.strokeStyle = "#a8601c"; ctx.lineWidth = 1;   // la pâte à modeler, collée en bas, de chaque côté
  [-1, 1].forEach(c => { ctx.beginPath(); ctx.arc(x + c * (ri + 0.5), top + h - lestR, lestR, 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}
// S : { i (réglage du lest), s (serrage 0 à 1), y (0 haut à 1 bas), niv (serrage choisi), mode, za, zb, tz }
function ldn_scene(ctx, S) {
  const i = S.i, s = S.s, y = S.y, M = ldn_M(i), V = ldn_V(i, s), Va = ldn_Va(s), sq = s * 6, g = 30 + sq, d = 130 - sq;
  // la bouteille
  ctx.save(); ctx.fillStyle = "#cfeaf7"; ctx.strokeStyle = "#5b94b0"; ctx.lineWidth = 2.6; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(66, 14); ctx.lineTo(66, 38); ctx.quadraticCurveTo(66, 50, g, 62); ctx.lineTo(g, 214); ctx.quadraticCurveTo(g, 232, g + 16, 232); ctx.lineTo(d - 16, 232); ctx.quadraticCurveTo(d, 232, d, 214); ctx.lineTo(d, 62); ctx.quadraticCurveTo(94, 50, 94, 38); ctx.lineTo(94, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3f7fa8"; ctx.fillRect(62, 4, 36, 11); ctx.strokeRect(62, 4, 36, 11);
  if (S.mode === "defi") { ctx.fillStyle = "rgba(60,170,80,0.32)"; ctx.strokeStyle = "#2f8a46"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 3]); ctx.fillRect(g + 2, ldn_cy(S.za) - 20, d - g - 4, ldn_cy(S.zb) - ldn_cy(S.za) + 40); ctx.strokeRect(g + 2, ldn_cy(S.za) - 20, d - g - 4, ldn_cy(S.zb) - ldn_cy(S.za) + 40); ctx.setLineDash([]); }
  ctx.restore();
  // les mains : des flèches qui serrent
  if (s > 0.03) { ctx.save(); ctx.strokeStyle = "#c0473a"; ctx.fillStyle = "#c0473a"; ctx.lineWidth = 3; const L = 8 + 20 * s; [[2, 1], [158, -1]].forEach(([x0, sg]) => { ctx.beginPath(); ctx.moveTo(x0 - sg * 0, 150); ctx.lineTo(x0 + sg * L, 150); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0 + sg * (L + 7), 150); ctx.lineTo(x0 + sg * L, 144); ctx.lineTo(x0 + sg * L, 156); ctx.closePath(); ctx.fill(); }); ctx.restore(); }
  // le ludion
  const cy = ldn_cy(y), lestR = 2.5 + (LEST[i] - 4.5) * 1.1;
  ldn_capuchon(ctx, 80, cy - 17, 18, 34, Va / VA0 * 0.82, lestR, false);
  // le zoom sur la bulle
  ctx.save(); ctx.fillStyle = "#fbf8ee"; ctx.strokeStyle = "#b9ae96"; ctx.lineWidth = 1.2; ctx.fillRect(172, 6, 152, 124); ctx.strokeRect(172, 6, 152, 124); ctx.restore();
  ldn_txt(ctx, "Dans le capuchon", 178, 20, 11, "#2a2a2a");
  ldn_capuchon(ctx, 214, 28, 50, 86, Va / VA0 * 0.82, 6, true);
  ldn_txt(ctx, "bulle d'air", 244, 48, 11, "#6a4a2a"); ldn_txt(ctx, "≈ " + ldn_fr(Va, 1) + " mL", 244, 61, 11, "#6a4a2a"); ldn_txt(ctx, "pâte", 252, 108, 10, "#a8601c");
  ldn_txt(ctx, "Pression : × " + ldn_fr(ldn_P(s), 2), 178, 126, 10, "#2a5a8a");
  // les deux masses
  const K = 145 / 9;
  ldn_txt(ctx, "Le ludion pèse : " + ldn_fr(M, 1) + " g", 172, 146, 11, "#2a2a2a"); ctx.save(); ctx.fillStyle = "#b0702a"; ctx.fillRect(172, 150, M * K, 8); ctx.restore();
  ldn_txt(ctx, "L'eau poussée pèse : " + ldn_fr(V, 1) + " g", 172, 175, 11, "#2a2a2a"); ctx.save(); ctx.fillStyle = "#3f7fa8"; ctx.fillRect(172, 179, V * K, 8); ctx.restore();
  const dif = V - M;
  const verdict = dif > 0.03 ? (y <= 0 ? "Il pèse moins que l'eau poussée : il flotte en haut." : "Il pèse moins que l'eau poussée : il monte.") : dif < -0.03 ? (y >= 1 ? "Il pèse plus que l'eau poussée : il reste au fond." : "Il pèse plus que l'eau poussée : il descend.") : "Poids et poussée sont pareils : il tient en place.";
  ldn_lignes(ctx, verdict, 172, 205, 152, 13, 11, dif > 0.03 ? "#1d6f8a" : dif < -0.03 ? "#a8501c" : "#2f8a46");
  ldn_txt(ctx, "Lest : " + ldn_fr(LEST[i], 1) + " g (" + NOMS_LEST[i] + ")", 8, 246, 11, "#2a2a2a");
  ldn_txt(ctx, "Serrage : " + Math.round(s * 100) + " %", 172, 246, 11, "#2a5a8a");
}
function ldn_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); ldn_scene(ctx, S); }
const IMG = {};
function ldn_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = ldn_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; const S = ldn_nouvelEtat(0.5, 0.45); S.i = 2; S.niv = 0.45; ldn_peindre(cv, S); return cv.toDataURL("image/png"); }) || "";
}
function ldn_css() {
  if (document.getElementById("ldn_css")) return;
  const s = document.createElement("style"); s.id = "ldn_css";
  s.textContent = ".ldn_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #8a7a4a;background:" + FOND + "}" +
    "@media (max-height:450px){.ldn_intro{display:none}.ldn_cv{width:auto;max-width:100%;height:40vh;aspect-ratio:330/262}}" +
    ".ldn_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #8a7a4a}" +
    ".ldn_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.ldn_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".ldn_cy{flex-wrap:nowrap;margin:3px 0}.ldn_cy .ldn_val{flex:1 1 0;min-width:0;max-width:17em}.ldn_val{font-weight:700;text-align:center}" +
    "#ldn_sr{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let PS = null;     // { mode: "essai" | "defi", i (lest), niv (serrage choisi), S (état), force, timed, scen, t0, jeton, ... }
let JET = 0;
function ldn_g(id) { return document.getElementById(id); }
function ldn_stop() { JET++; if (PS) PS.anime = false; }
function ldn_msgSi(t) { if (PS && !PS.fini) ldn_message(t); }   // pas de message qui efface « Réussi »
function ldn_message(t) { const m = ldn_g("ldn_msg"); if (m) m.textContent = t; }
function ldn_voir() { ldn_sauf(() => { const c = ldn_g(innerHeight > 450 ? "ldn_cv" : "ldn_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function ldn_etatPeinture() { return Object.assign({ i: PS.i, niv: PS.niv, mode: PS.mode }, PS.S); }
function ldn_repeindre() { const cv = ldn_g("ldn_cv"); if (!cv || !PS) return; ldn_sauf(() => ldn_peindre(cv, ldn_etatPeinture())); }
function ldn_phrase() {
  const S = PS.S, M = ldn_M(PS.i), V = ldn_V(PS.i, S.s), dif = V - M;
  if (dif > 0.03) return S.y <= 0 ? "Le ludion flotte en haut." : "Le ludion monte.";
  if (dif < -0.03) return S.y >= 1 ? "Le ludion est au fond." : "Le ludion descend.";
  return "Le ludion tient en place.";
}
function ldn_aria() {
  const cv = ldn_g("ldn_cv"); if (!cv || !PS) return; const S = PS.S;
  cv.setAttribute("aria-label", "Une bouteille en plastique pleine d'eau avec un ludion dedans : un capuchon de stylo lesté de " + ldn_fr(LEST[PS.i], 1) + " grammes de pâte à modeler, avec une bulle d'air d'environ " + ldn_fr(ldn_Va(S.s), 1) + " millilitres. Serrage " + Math.round(S.s * 100) + " pour cent. " + ldn_phrase());
}
function ldn_maj() {
  if (!PS) return;
  const v0 = ldn_g("ldn_v0"); if (v0) v0.textContent = "Lest : " + ldn_fr(LEST[PS.i], 1) + " g (" + NOMS_LEST[PS.i] + ")";
  const v1 = ldn_g("ldn_v1"); if (v1) v1.textContent = "Serrage : " + Math.round(PS.niv * 100) + " %";
  const occ = !!PS.scen;
  ["ldn_m0", "ldn_q0", "ldn_m1", "ldn_q1", "ldn_sr", "ldn_re", "ldn_p1", "ldn_p2", "ldn_p3", "ldn_sj", "ldn_ind"].forEach(i => { const e = ldn_g(i); if (e) e.disabled = occ; });
  const cp = ldn_g("ldn_cp"); if (cp) cp.disabled = !occ;
  const av = ldn_g("ldn_av"); if (av) av.style.display = ldn_reduit() ? "" : "none";
  if (PS.mode === "essai") {
    const lib = ldn_reponses(PS.sujet, PS.i).l;
    ["ldn_p1", "ldn_p2", "ldn_p3"].forEach((i, n) => { const e = ldn_g(i); if (e) e.textContent = (n + 1) + ". " + lib[n]; });
    const s = ldn_g("ldn_sj"); if (s) s.textContent = "Je devine : " + SUJETS[PS.sujet] + " (changer)";
    const q = ldn_g("ldn_q"); if (q) q.textContent = QUEST(PS.sujet, PS.i);
  }
  if (PS.mode === "defi") { const t = ldn_g("ldn_best"); if (t) t.textContent = PS.fini ? "Réussi : le ludion est resté dans la zone verte !" : "Dans la zone verte : " + ldn_fr(Math.min(TENU, PS.S.tz), 1) + " s sur 2"; }
  ldn_aria(); ldn_repeindre();
}
function ldn_rot(l, vrai, r) { const n = l.length, out = []; for (let k = 0; k < n; k++) out[(k + r) % n] = l[k]; return { l: out, vrai: (vrai + r) % n }; }
const BASES = {
  serrer: ["Descendre", "Monter", "Rester en haut"],
  relacher: ["Remonter", "Rester au fond", "Descendre encore"],
  bulle: ["Plus petite", "Plus grande", "Pareille"],
  lest: ["Il flotte en haut", "Il coule au fond", "Il reste entre deux eaux"]
};
const SUJETS = { serrer: "ce que fait le ludion quand je serre", relacher: "ce qu'il fait quand je relâche", bulle: "la bulle d'air", lest: "ce que change le lest" };
const ORDRE = ["serrer", "relacher", "bulle", "lest"];
function ldn_reponses(sujet, i) { return ldn_rot(BASES[sujet], ldn_verite(sujet, i), (i + ORDRE.indexOf(sujet)) % 3); }
function QUEST(sujet, i) {
  if (sujet === "serrer") return "Je serre fort la bouteille avec ce lest : le ludion va…";
  if (sujet === "relacher") return "Le ludion est tout en bas, serré fort. Je relâche : il va…";
  if (sujet === "bulle") return "Quand je serre la bouteille, la bulle d'air dans le capuchon devient…";
  return "Avec ce lest (" + ldn_fr(LEST[i], 1) + " g), sans serrer du tout, le ludion…";
}

// la boucle : le temps du jeu va à la vraie vitesse ; avec « réduire les animations » elle ne tourne pas (chaque action avance de 1,5 s d'un coup)
function ldn_cib() { return PS.scen ? SCEN[PS.scen.sujet].cib : (PS.force || PS.timed > 0) ? 1 : PS.niv; }
function ldn_apres() {
  if (!PS) return;
  if (PS.mode === "defi" && !PS.fini && PS.S.tz >= TENU) ldn_defiReussi();
  const cat = ldn_phrase(); if (cat !== PS.cat) { PS.cat = cat; ldn_aria(); }
}
function ldn_avancer(sec, cibForcee) {   // fait avancer le jeu de sec secondes d'un coup
  if (!PS) return; let reste = sec;
  while (reste > 1e-9) { const dt = Math.min(PAS, reste); reste -= dt; const c = cibForcee != null ? cibForcee : ldn_cib(); ldn_pas(PS.S, dt, c, PS.i); if (PS.timed > 0) PS.timed = Math.max(0, PS.timed - dt); if (PS.scen) { PS.scen.t += dt; if (PS.scen.t >= DUREE) break; } if (PS.mode === "defi" && PS.S.tz >= TENU) break; }
  ldn_repeindre(); ldn_apres();
}
function ldn_boucle() {
  const jeton = ++JET; PS.jeton = jeton; PS.t0 = performance.now(); PS.anime = true;
  const f = now => {
    if (!PS || PS.jeton !== jeton || !ldn_g("ldn_cv")) return;
    const dt = Math.min(0.1, (now - PS.t0) / 1000); PS.t0 = now;
    if (!ldn_reduit()) {
      const mouv = PS.scen || PS.force || PS.timed > 0 || Math.abs(PS.S.v) > 1e-4 || Math.abs(PS.S.s - ldn_cib()) > 1e-4 || PS.vu !== PS.i + "|" + PS.niv;
      if (mouv) {
        PS.vu = PS.i + "|" + PS.niv; ldn_avancer(dt);
        if (PS.scen && PS.scen.t >= DUREE) { ldn_finirPred(); }
        else { const s = Math.round(PS.S.s * 100); if (s !== PS.sAff) { PS.sAff = s; ldn_aria(); } }
      }
    }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function ldn_serrer(on) {   // le doigt (ou la touche S) reste appuyé : on serre ; on lâche : le serrage retombe
  if (!PS || PS.scen) return;
  if (!ldn_reduit()) { if (PS.force !== !!on) ldn_message(on ? "Tu serres la bouteille : regarde la bulle d'air et le ludion." : "Tu as lâché : la bulle d'air reprend sa taille."); PS.force = !!on; }
  else if (on) { ldn_avancer(ETAPE, 1); ldn_msgSi("Tu as serré la bouteille pendant 1,5 s. " + ldn_phrase()); }
}
function ldn_serrerPour(sec) {   // un clic (clavier, manette, petit appui) : on serre un moment, puis on relâche
  if (!PS || PS.scen) return;
  if (ldn_reduit()) { ldn_avancer(ETAPE, 1); ldn_msgSi("Tu as serré la bouteille pendant 1,5 s. " + ldn_phrase()); }
  else { PS.timed = sec; ldn_message("Tu serres la bouteille un moment, puis tu relâches. Maintiens le bouton « Serrer » pour serrer plus longtemps."); }
  ldn_maj();
}
function ldn_relacher() {
  if (!PS || PS.scen) return; PS.force = false; PS.timed = 0; PS.niv = 0;
  if (ldn_reduit()) { ldn_avancer(ETAPE, 0); ldn_msgSi("Tu as relâché la bouteille pendant 1,5 s. " + ldn_phrase()); }
  else ldn_message("Tu relâches la bouteille : la bulle d'air reprend sa taille.");
  ldn_maj();
}
function ldn_niveau(sens) {
  if (!PS || PS.scen) return; PS.niv = Math.max(0, Math.min(1, Math.round((PS.niv + sens * 0.05) * 100) / 100));
  ldn_maj(); ldn_message("Serrage : " + Math.round(PS.niv * 100) + " %. " + (ldn_reduit() ? "Appuie sur « Avancer de 1,5 s » pour voir." : "Regarde le ludion."));
}
function ldn_lest(sens) {
  if (!PS || PS.scen) return; PS.i = Math.max(0, Math.min(LEST.length - 1, PS.i + sens));
  PS.S.tz = 0; ldn_maj();
  ldn_message("Lest : " + ldn_fr(LEST[PS.i], 1) + " g de pâte à modeler. Le ludion pèse " + ldn_fr(ldn_M(PS.i), 1) + " g et pousse " + ldn_fr(ldn_V(PS.i, PS.S.s), 1) + " g d'eau.");
}
function ldn_avanceBouton() { if (PS && !PS.scen && ldn_reduit()) { ldn_avancer(ETAPE); ldn_msgSi("1,5 s de plus. " + ldn_phrase()); ldn_maj(); } }

const CV = "<canvas id='ldn_cv' class='ldn_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une bouteille en plastique pleine d&#39;eau avec un ludion dedans : un capuchon de stylo lesté avec une bulle d&#39;air'></canvas>";
function ldn_reglages() {
  const R = [["ldn_l0", "Lest", "Lest plus léger", "Lest plus lourd", 0], ["ldn_l1", "Serrage", "Serrer un peu moins", "Serrer un peu plus", 1]];
  let h = "";
  R.forEach(r => { const k = r[4]; h += "<div class='ldn_rg ldn_cy' id='" + r[0] + "' role='group' aria-label='" + esc(r[1]) + "'><button type='button' class='ate_b' id='ldn_m" + k + "' aria-label='" + esc(r[2]) + "'>‹</button><span class='ldn_val' id='ldn_v" + k + "' aria-live='polite'></span><button type='button' class='ate_b' id='ldn_q" + k + "' aria-label='" + esc(r[3]) + "'>›</button></div>"; });
  h += "<div class='ldn_rg'><button type='button' class='ate_b ate_v' id='ldn_sr' aria-label='Serrer la bouteille : maintiens le bouton'>Serrer (maintiens)</button><button type='button' class='ate_b' id='ldn_re'>Relâcher</button><button type='button' class='ate_b' id='ldn_av' style='display:none'>Avancer de 1,5 s</button></div>";
  return h;
}
function ldn_branche() {
  ldn_g("ldn_m0").addEventListener("click", () => ldn_lest(-1)); ldn_g("ldn_q0").addEventListener("click", () => ldn_lest(1));
  ldn_g("ldn_m1").addEventListener("click", () => ldn_niveau(-1)); ldn_g("ldn_q1").addEventListener("click", () => ldn_niveau(1));
  ldn_g("ldn_re").addEventListener("click", () => ldn_relacher()); ldn_g("ldn_av").addEventListener("click", () => ldn_avanceBouton());
  const b = ldn_g("ldn_sr"); let t0 = 0, ptr = false;
  b.addEventListener("pointerdown", e => { if (ldn_reduit()) { ptr = true; ldn_serrer(true); return; } ptr = true; t0 = performance.now(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } ldn_serrer(true); });
  const fin = () => { if (!ptr) return; if (!ldn_reduit()) { ldn_serrer(false); if (performance.now() - t0 < 300 && PS && !PS.scen) PS.timed = 0.9; } setTimeout(() => { ptr = false; }, 450); };
  ["pointerup", "pointercancel"].forEach(ev => b.addEventListener(ev, fin));
  b.addEventListener("contextmenu", e => e.preventDefault());
  b.addEventListener("click", () => { if (ptr) return; ldn_serrerPour(1.2); });   // clavier ou manette : un clic = serrer un moment
}
// touche S maintenue : on serre (la fenêtre de l'atelier ne gère que les chiffres et Échap)
let CLAVIER = false;
function ldn_clavier() {
  if (CLAVIER) return; CLAVIER = true;
  const f = on => e => { if ((e.key === "s" || e.key === "S") && PS && ldn_g("ldn_cv") && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { if (on && e.repeat) return; ldn_serrer(on); e.preventDefault(); } };
  window.addEventListener("keydown", f(true), true); window.addEventListener("keyup", f(false), true);
}
function ldn_accueil(message) {
  const o = ldn_ou(), d = ldn_donnees(); if (!o || !d) return;
  ldn_css(); ldn_stop(); PS = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Une bouteille en plastique pleine d'eau, et dedans un capuchon de stylo avec une bulle d'air et un peu de pâte à modeler : un ludion ! Je serre la bouteille, il descend. Je relâche, il remonte. Devine pourquoi, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🧴</span><div><b>Essayer le ludion</b><div class='ate_s'>Lest, serrage, devinettes (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : le ludion dans la zone verte</b> " + (ldn_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Règle le lest, puis serre juste ce qu'il faut pour le garder en place.</div></div></div>";
  h += "<p class='ate_p'>Serrer : <b>" + (ldn_num(d.serrer) ? "vu" : "pas encore") + "</b> · relâcher : <b>" + (ldn_num(d.relacher) ? "vu" : "pas encore") + "</b> · bulle : <b>" + (ldn_num(d.bulle) ? "vue" : "pas encore") + "</b> · lest : <b>" + (ldn_num(d.lest) ? "vu" : "pas encore") + "</b> · défi : <b>" + (ldn_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ldn_nbVues(d) + " sur 4</b>" + (ludionComplet(ldn_partie()) ? " · 🏆 Trophée « Bulle sous pression »" : "") + "</p>";
  const b = [
    { t: "Essayer le ludion", cl: "ate_v", f: () => ldn_essai() },
    { t: "Défi : le ludion dans la zone verte", cl: ldn_num(d.defi) ? "" : "ate_v", f: () => ldn_defi() },
    { t: "Les fiches", cl: "", f: () => ldn_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le ludion", h, b, (message || "") + " Le ludion. Charlie : une bouteille en plastique pleine d'eau, un capuchon de stylo avec une bulle d'air et un peu de pâte à modeler. Quand je serre la bouteille, il descend ; quand je relâche, il remonte. " + SECURITE, { "1": () => ldn_essai(), "2": () => ldn_defi(), "3": () => ldn_fiches() });
}
function ldn_demarrer(mode, i0) {
  PS = { mode, i: i0, niv: 0, S: ldn_nouvelEtat(0, 0), force: false, timed: 0, scen: null, jeton: 0, vu: "", cat: "", sAff: 0 };
  ldn_clavier();
}
// --- essai libre ---
function ldn_essai() {
  const o = ldn_ou(), d = ldn_donnees(); if (!o || !d) return;
  ldn_css(); ldn_stop(); ldn_demarrer("essai", 2); PS.sujet = "serrer";
  let h = "<p class='ate_p ldn_intro'><b>🧴 Essayer le ludion</b> : serre la bouteille en maintenant le bouton « Serrer » (ou la touche S) et regarde la bulle d'air et le ludion. Change le lest et le serrage avec les flèches. Pour deviner, choisis 1, 2 ou 3.</p>" + CV;
  h += "<p class='ate_dom' id='ldn_msg' role='status' aria-live='polite'>Le ludion flotte en haut. Maintiens « Serrer » pour le faire descendre, ou devine d'abord.</p>" + ldn_reglages();
  h += "<div class='ldn_rg'><button type='button' class='ate_b' id='ldn_sj'></button></div><p class='ate_p'><b id='ldn_q'></b></p><div class='ldn_rg'><button type='button' class='ate_b ate_v' id='ldn_p1'></button><button type='button' class='ate_b ate_v' id='ldn_p2'></button><button type='button' class='ate_b ate_v' id='ldn_p3'></button></div>";
  h += "<div class='ldn_rg'><button type='button' class='ate_b' id='ldn_cp' disabled>Voir tout de suite</button></div>";
  const b = [{ t: "Défi : le ludion dans la zone verte", cl: "", f: () => ldn_defi() }, { t: "Le ludion", cl: "ate_g", f: () => ldn_accueil() }];
  o.fenetre("Essayer le ludion", h, b, "Essayer le ludion. Maintiens le bouton Serrer, ou la touche S, pour serrer la bouteille. Devine : 1, 2 ou 3. " + SECURITE.split(".")[0] + ".", { "1": () => ldn_pred(0), "2": () => ldn_pred(1), "3": () => ldn_pred(2), "4": () => ldn_serrerPour(1.2) });
  ldn_branche();
  ldn_g("ldn_p1").addEventListener("click", () => ldn_pred(0)); ldn_g("ldn_p2").addEventListener("click", () => ldn_pred(1)); ldn_g("ldn_p3").addEventListener("click", () => ldn_pred(2));
  ldn_g("ldn_cp").addEventListener("click", () => ldn_toutDeSuite());
  ldn_g("ldn_sj").addEventListener("click", () => {
    if (!PS || PS.scen) return; PS.sujet = ORDRE[(ORDRE.indexOf(PS.sujet) + 1) % ORDRE.length]; ldn_maj();
    ldn_message("Tu devines maintenant : " + SUJETS[PS.sujet] + ".");
  });
  ldn_maj(); if (!ldn_reduit()) ldn_boucle();
}
function ldn_texteSujet(sujet, i) {
  const M = ldn_M(i), V0 = ldn_V(i, 0), V1 = ldn_V(i, 1), sn = ldn_sNeutre(i), g = x => ldn_fr(x, 1) + " g";
  if (sujet === "serrer") {
    if (V0 < M) return " Ce lest est très lourd : le ludion pèse " + g(M) + " et même sans serrer il ne pousse que " + g(V0) + " d'eau. Il coule tout seul, et serrer n'y change rien.";
    if (sn == null) return " Ce lest est très léger : en serrant à fond, la bulle rétrécit et le ludion pousse " + g(V1) + " d'eau, mais il pèse seulement " + g(M) + ", donc il reste en haut. Ajoute un peu de lest.";
    return " En serrant, la pression de l'eau augmente et écrase la bulle d'air : le ludion pousse moins d'eau (" + g(V1) + " au lieu de " + g(V0) + "), alors qu'il pèse toujours " + g(M) + ". Plus lourd que l'eau poussée : il descend.";
  }
  if (sujet === "relacher") {
    if (V0 < M) return " Ce lest est très lourd : même quand la bulle a repris toute sa taille, le ludion pousse seulement " + g(V0) + " d'eau et pèse " + g(M) + ". Il reste au fond.";
    return " En relâchant, la pression redescend et la bulle reprend sa taille : le ludion pousse " + g(V0) + " d'eau et ne pèse que " + g(M) + ". L'eau le pousse plus fort que son poids : il remonte.";
  }
  if (sujet === "bulle") return " Dans le jeu, en serrant à fond, la bulle passe d'environ " + ldn_fr(VA0, 1) + " mL à environ " + ldn_fr(ldn_Va(1), 1) + " mL : l'air se laisse écraser, pas l'eau. Un peu d'eau entre dans le capuchon. Quand on relâche, la bulle reprend sa taille.";
  if (V0 < M) return " Avec " + g(LEST[i]) + " de pâte, le ludion pèse " + g(M) + " mais pousse seulement " + g(V0) + " d'eau : il coule tout seul et ne remonte plus. Il faut moins de lest.";
  return " Avec " + g(LEST[i]) + " de pâte, le ludion pèse " + g(M) + " et pousse " + g(V0) + " d'eau quand on ne serre pas : l'eau le pousse plus fort, alors il flotte en haut" + (sn == null ? " (et même serré à fond il ne descend pas : trop léger)." : ".");
}
function ldn_pred(choix) {
  const dn = ldn_donnees(); if (!PS || PS.mode !== "essai" || PS.scen || !dn || choix > 2) return;
  const sujet = PS.sujet, rep = ldn_reponses(sujet, PS.i), c = SCEN[sujet];
  PS.force = false; PS.timed = 0; PS.niv = 0; PS.S = ldn_nouvelEtat(c.y, c.s); PS.scen = { sujet, choix, rep, i: PS.i, t: 0 };
  ldn_message("Tu as deviné. Regardons, en vrai temps (6 secondes). Tu peux appuyer sur « Voir tout de suite ».");
  ldn_maj();
  if (ldn_reduit()) { ldn_toutDeSuite(); return; }
  ldn_voir();
}
function ldn_toutDeSuite() {
  if (!PS || !PS.scen) return; const reste = DUREE - PS.scen.t; if (reste > 0) { const c = SCEN[PS.scen.sujet].cib; ldn_courir(PS.S, reste, c, PS.i); PS.scen.t = DUREE; }
  ldn_finirPred();
}
function ldn_finirPred() {
  const dn = ldn_donnees(); if (!PS || !PS.scen || !dn) return;
  const sc = PS.scen; PS.scen = null; PS.niv = 0; PS.timed = 0;
  const ok = sc.choix === sc.rep.vrai; dn.essais++; if (ok) dn.bons++;
  let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + ldn_texteSujet(sc.sujet, sc.i);
  let nouveau = 0;
  if (!ldn_num(dn[sc.sujet])) { dn[sc.sujet] = ldn_jour(); ldn_donner(PIECES_VU); nouveau += PIECES_VU; }
  const reste = CLES.filter(k => !ldn_num(dn[k]));
  if (reste.length) msg += " Essaie aussi de deviner " + reste.map(k => SUJETS[k]).join(" ou ") + " (bouton « Je devine »).";
  if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + ldn_trophee();
  ldn_sauf(() => sauver()); ldn_maj(); ldn_message(msg);
  ldn_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  ldn_sauf(() => sonEffet(ok ? "soin" : "clic")); ldn_voir();
}
// --- le défi ---
function ldn_defi() {
  const o = ldn_ou(), d = ldn_donnees(); if (!o || !d) return;
  ldn_css(); ldn_stop();
  const df = DEFIS[d.tour % DEFIS.length]; ldn_demarrer("defi", 0); PS.df = df; PS.fini = false; PS.S.za = df.za; PS.S.zb = df.zb;
  let h = "<p class='ate_p ldn_intro'><b>🏅 Défi</b> : " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre. Astuce : choisis un serrage avec les flèches (l'indice t'aide), maintiens « Serrer » pour descendre, puis lâche : le ludion s'arrête quand le serrage choisi est juste.</p>" + CV;
  h += "<p class='ate_p' id='ldn_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='ldn_msg' role='status' aria-live='polite'>Le ludion flotte. Règle le lest, puis maintiens « Serrer » pour le faire descendre.</p>" + ldn_reglages();
  h += "<div class='ldn_rg'><button type='button' class='ate_b' id='ldn_ind'>Un indice</button><button type='button' class='ate_b ate_v' id='ldn_ok' style='display:none'>Un autre défi</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => ldn_fiches() }, { t: "Le ludion", cl: "ate_g", f: () => ldn_accueil() }];
  o.fenetre("Défi : le ludion dans la zone verte", h, b, "Défi : " + df.ph + ". Maintiens le bouton Serrer, ou la touche S, pour faire descendre le ludion.", {});
  ldn_branche(); ldn_g("ldn_ind").addEventListener("click", () => ldn_indice());
  ldn_maj(); if (!ldn_reduit()) ldn_boucle();
}
function ldn_indice() {
  if (!PS || PS.mode !== "defi" || PS.fini) return; const i = PS.i, sn = ldn_sNeutre(i);
  let t;
  if (ldn_V(i, 0) < ldn_M(i)) t = "Ce lest est trop lourd : le ludion coule tout seul et ne remonte plus. Choisis un lest plus léger avec la flèche ‹.";
  else if (sn == null) t = "Ce lest est trop léger : même serré à fond, le ludion ne descend pas. Choisis un lest plus lourd avec la flèche ›.";
  else t = "Ce lest convient. Serre à fond pour descendre, puis serre un peu moins : avec un serrage d'environ " + Math.round(sn * 100) + " %, le ludion pèse pareil que l'eau qu'il pousse et il tient en place.";
  ldn_message(t); ldn_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(t, { origine: "atelier" }); }); ldn_voir();
}
function ldn_defiReussi() {
  const dn = ldn_donnees(); if (!PS || PS.fini || !dn) return;
  PS.fini = true; PS.force = false; PS.timed = 0;
  let msg = "Réussi : le ludion tient en place dans la zone verte ! Serrage d'environ " + Math.round(PS.S.s * 100) + " %, lest " + ldn_fr(LEST[PS.i], 1) + " g : il pèse pareil que l'eau qu'il pousse.";
  if (!ldn_num(dn.defi)) { dn.defi = ldn_jour(); ldn_donner(PIECES_DEFI); ldn_sauf(() => ajouterAuJournal("J'ai réglé le lest d'un ludion et serré la bouteille pour le garder en place dans l'eau, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + ldn_trophee(); }
  const q = ldn_g("ldn_ok"); if (q) { q.style.display = ""; q.onclick = () => { dn.tour++; ldn_sauf(() => sauver()); ldn_defi(); }; }
  ldn_sauf(() => sauver()); ldn_maj(); ldn_message(msg);
  ldn_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  ldn_sauf(() => sonEffet("soin")); ldn_voir();
}

// ---------- les fiches ----------
function ldn_fiches(id) {
  const o = ldn_ou(), d = ldn_donnees(); if (!o || !d) return;
  ldn_css(); ldn_stop(); PS = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + ldn_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => ldn_fiches(k) }));
    b.push({ t: "Le ludion", cl: "ate_g", f: () => ldn_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => ldn_fiches(k); });
    return o.fenetre("Les fiches du ludion", h, b, "Les fiches du ludion. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; ldn_donner(PIECES_FICHE); ldn_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + ldn_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "pression" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => ldn_fiches() }, { t: "Le ludion", cl: "ate_g", f: () => ldn_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => ldn_fiches() });
}
function ludionOuvrir() { ldn_accueil(); }

// ---------- l'onglet « Ludion » du carnet ----------
function ludionHtml() {
  const d = ldn_donnees();
  let h = "<div id='ldn_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🧴 Le ludion</h3><button type='button' class='k_btn' onclick='ludionEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le ludion apparaît quand une partie est lancée.</p></div>";
  ldn_css();
  h += "<p>À l'atelier de Charlie, un capuchon de stylo lesté de pâte à modeler, avec une bulle d'air dedans, flotte dans une bouteille en plastique pleine d'eau. Quand on serre la bouteille, la pression de l'eau augmente, la bulle d'air est écrasée, le ludion pousse moins d'eau : il devient plus lourd que l'eau qu'il pousse et il descend. Quand on relâche, la bulle reprend sa taille et il remonte. Avec trop peu de lest il ne descend jamais, avec trop de lest il coule et ne remonte plus. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · serrer : <b>" + (ldn_num(d.serrer) ? "vu" : "pas encore") + "</b> · relâcher : <b>" + (ldn_num(d.relacher) ? "vu" : "pas encore") + "</b> · bulle : <b>" + (ldn_num(d.bulle) ? "vue" : "pas encore") + "</b> · lest : <b>" + (ldn_num(d.lest) ? "vu" : "pas encore") + "</b> · défi : <b>" + (ldn_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + ldn_nbVues(d) + " sur 4</b>" + (ludionComplet(ldn_partie()) ? " · 🏆 Trophée « Bulle sous pression »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  const im = ldn_image(); if (im && (d.essais || ldn_num(d.defi))) h += "<img class='ldn_im' alt='Une bouteille en plastique avec un ludion : un capuchon de stylo lesté de pâte à modeler, avec une bulle d&#39;air un peu écrasée parce qu&#39;on serre la bouteille' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function ludionEcouter() { ldn_sauf(() => { const el = document.getElementById("ldn_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ludion" }); }); }

function ludionEssais() {
  return { donnees: ldn_donnees, accueil: ldn_accueil, essai: ldn_essai, defi: ldn_defi, fiches: ldn_fiches, etat: () => PS, M: ldn_M, V: ldn_V, Va: ldn_Va, sNeutre: ldn_sNeutre, nouvelEtat: ldn_nouvelEtat, pas: ldn_pas, courir: ldn_courir,
    sim: ldn_sim, verite: ldn_verite, reponses: ldn_reponses, html: ludionHtml, pred: ldn_pred, serrer: ldn_serrer, serrerPour: ldn_serrerPour, relacher: ldn_relacher, niveau: ldn_niveau, lest: ldn_lest, tout: ldn_toutDeSuite,
    avancer: ldn_avancer, LEST, DEFIS, possible: ldn_possible, solution: ldn_solution, peindre: ldn_peindre, SCEN, DUREE };
}
window.ludionOuvrir = ludionOuvrir; window.ludionHtml = ludionHtml; window.ludionEcouter = ludionEcouter; window.ludionComplet = ludionComplet; window.ludionEssais = ludionEssais;
ldn_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("ludion", "Ludion", ludionHtml, "village"); });
})();
