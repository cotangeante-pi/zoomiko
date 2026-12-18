// cerfvolant.js : LE CERF-VOLANT (A-FAIRE section 38, Codeur 169).
// On fabrique un cerf-volant simple à l'atelier (4 étapes : croiser deux baguettes, tendre la toile, attacher la bride et la ficelle, ajouter la queue),
// puis on le fait voler dans la prairie, dans un coin dégagé, SEULEMENT s'il y a du vent (meteo.js : meteoVentIci). Sans vent : message doux « pas assez de vent aujourd'hui ».
// Jamais par orage ni sous la pluie ; trop de vent : on le range ; pas à côté d'arbres ou de maisons (au village, l'invite ne vient pas).
// Contrôles : « F » ou le bouton = lâcher de la ficelle (on la tient quand on ne fait rien), s'approcher du cerf-volant enroule la ficelle, RECULER (le dos au vent, en regardant le cerf-volant)
// fait passer plus d'air sous la toile et le fait monter quand le vent est faible ; B de la manette = lâcher ; E (ou le bouton) = ranger. Souris, doigt, clavier, manette.
// Il monte quand le vent est bon et redescend DOUCEMENT sinon (jamais de chute brutale). Défi doux : le garder 20 s en l'air (plus de 3 m de haut).
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, parents.js)
//   construireCerfVolant(scene, monde) ; majCerfVolant(dt, t, joueurPos) ; cerfvolantProche(p) -> null ou { texte, faire } ; cerfvolantOuvrir() (fenêtre de l'atelier)
//   cerfvolantHtml() / cerfvolantEcouter() : onglet du carnet ; cerfvolantComplet(partie) : trophée ; cerfvolantEssais()
// DONNÉES : partie.cerfvolant = { v, fait (jour de la fabrication, sinon -1), vols (nombre de sorties), record (meilleur temps en l'air, secondes), defi (0 / 1), vues: { vol, queue, secu : 1 } }.
//   Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture (typeof number / objet).
// Perf : RIEN n'existe tant qu'on ne vole pas. En vol : UN maillage (toile en couleurs, baguettes, queue à nœuds : 96 sommets) et UNE ligne (la ficelle) ; détruits au rangement.
"use strict";

(function () {
const PIECES_FAIT = 10, PIECES_DEFI = 10, PIECES_FICHE = 2, DEFI_S = 20, HAUT_AIR = 3, VENT_MIN = 1.0, VENT_TENIR = 0.7, VENT_MAX = 4.2, LMAX = 36, LMIN = 3;
const SECURITE = "On le fait voler dans un grand champ dégagé, avec un adulte. Jamais par orage, ni près de lignes électriques ou de routes. Pas de ficelle autour des doigts. Trop de vent : range-le.";
const SECURITE_PLUS = "Pas non plus sous la pluie : une ficelle mouillée peut conduire l'électricité. Reste aussi loin des arbres, des maisons et des aéroports.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FORCES = ["calme", "petite brise", "brise", "vent modéré", "vent fort", "vent très fort"];
const PAGES = [
  { id: "vol", t: "Pourquoi un cerf-volant vole ?", s: "Un cerf-volant est plus lourd que l'air, mais le vent le tient en l'air. La toile est un peu penchée : le vent qui arrive se heurte à elle, il est dévié vers le bas et il pousse la toile vers le haut. La ficelle, tenue par toi, le retient. Plus le vent est fort, plus la poussée est grande ; sans vent, rien ne le soulève. Et si tu cours ou si tu recules, tu fais passer plus d'air sous la toile, même quand le vent est faible." },
  { id: "queue", t: "À quoi sert la queue ?", s: "Sans queue, un cerf-volant tourne souvent sur lui-même et pique du nez. La queue est un peu lourde et elle freine l'air derrière lui : elle le garde droit, le nez en haut, face au vent. Elle ne le fait pas monter plus vite : elle le rend stable. Une queue trop longue ou trop lourde l'empêche de bien monter, une queue trop courte ne suffit pas." },
  { id: "secu", t: "Voler en sécurité", s: SECURITE + " " + SECURITE_PLUS },
];
const PAGES_ID = PAGES.map(p => p.id);
const ETAPES = [
  { t: "Croiser deux baguettes", ico: "📏", q: "Comment placer les deux baguettes ?",
    c: ["En croix : la longue de haut en bas, la courte en travers, un peu plus haut que le milieu, et on les attache avec de la ficelle", "Les deux l'une à côté de l'autre", "En croix, mais avec le croisement tout en bas"], bon: 0,
    non: [null, "Côte à côte, elles ne tendraient pas la toile sur les côtés : le cerf-volant ne serait pas plat.", "Si la croix est tout en bas, les ailes sont trop près de la queue et le cerf-volant penche mal."],
    ok: "La croix tient la toile bien tendue. La baguette courte, un peu plus haut que le milieu, fait les deux ailes." },
  { t: "Tendre la toile", ico: "🧵", q: "Quelle toile choisir ?",
    c: ["Un papier de soie, un sac léger ou un tissu fin", "Un gros drap épais", "Du carton"], bon: 0,
    non: [null, "Un drap épais est trop lourd : il faudrait une grosse tempête pour le soulever.", "Le carton est rigide et lourd : le vent ne le porterait pas."],
    ok: "Plus la toile est légère, moins il faut de vent pour la soulever. On la tend bien et on la colle sur le tour (les ciseaux et la colle : avec un adulte)." },
  { t: "Attacher la bride et la ficelle", ico: "🧶", q: "Où attacher la bride, avant la ficelle ?",
    c: ["Sur la baguette longue, en deux points (un en haut, un en bas), puis la ficelle sur l'anneau où elles se rejoignent", "Au bout de la queue", "Seulement tout en haut"], bon: 0,
    non: [null, "La queue pend derrière : si on tire dessus, le cerf-volant se renverse.", "Avec un seul point en haut, le cerf-volant se couche en arrière et ne garde pas son angle."],
    ok: "La bride, ce sont deux petites ficelles qui règlent l'angle du cerf-volant face au vent. Penché comme il faut, il se laisse pousser vers le haut." },
  { t: "Ajouter la queue", ico: "🎀", q: "À quoi sert la queue ?",
    c: ["À l'empêcher de tourner et de piquer du nez : elle le stabilise", "À le faire monter plus vite", "Seulement à faire joli"], bon: 0,
    non: [null, "Non : la queue le freine un peu. Elle ne le fait pas monter plus vite, elle le garde droit.", "Elle est jolie, mais son vrai travail est de le garder droit dans le vent."],
    ok: "La queue, un peu lourde, tire le bas du cerf-volant vers le bas et freine l'air derrière lui : il reste droit, le nez en haut." },
];
const VOIX_FAIT = "Ton cerf-volant est prêt !";

// ---------- petits outils ----------
function cv_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cv_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function cv_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function cv_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function cv_msg(t, ms) { cv_sauf(() => messageTemporaire(t, ms || 5000)); }
function cv_ou() { return window.atelierOutils || null; }
function cv_jour() { const a = cv_amb(); return a && cv_num(a.jour) ? Math.floor(a.jour) : 0; }
function cv_heure() { const a = cv_amb(); return a && cv_num(a.heure) ? a.heure : 12; }
function cv_donner(n) { const p = cv_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cv_sauf(() => majEquipe()); cv_sauf(() => sonEffet("piece")); } }
function cv_trophee() {
  let tro = ""; const p = cv_partie();
  cv_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function cv_donnees() {
  const p = cv_partie(); if (!p) return null;
  let d = p.cerfvolant;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.cerfvolant = {};
  d.v = 1;
  d.fait = cv_num(d.fait) && d.fait >= 0 ? Math.floor(d.fait) : -1;
  d.vols = cv_num(d.vols) ? Math.max(0, Math.min(99999, Math.floor(d.vols))) : 0;
  d.record = cv_num(d.record) ? Math.max(0, Math.min(99999, Math.round(d.record))) : 0;
  d.defi = d.defi ? 1 : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (PAGES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  return d;
}
function cv_nbVues(d) { return d ? PAGES_ID.filter(k => d.vues[k]).length : 0; }
function cerfvolantComplet(p) { try { const d = p && p.cerfvolant; return !!d && cv_num(d.fait) && d.fait >= 0 && !!d.defi && !!d.vues && PAGES_ID.every(k => d.vues[k]); } catch (e) { return false; } }
function cv_fait() { const d = cv_donnees(); return !!d && d.fait >= 0; }

// ---------- le dessin du cerf-volant (SVG, étape par étape) ----------
const COUL = ["#e8503a", "#f5c518", "#2f9be0", "#3cb371"];   // haut-gauche, haut-droite, bas-gauche, bas-droite (les mêmes sur le maillage 3D)
function cv_svg(n) {
  const T = "100,10", B = "100,150", Lf = "45,62", R = "155,62", C = "100,62";
  let g = "";
  if (n >= 2) g += "<polygon points='" + T + " " + Lf + " " + C + "' fill='" + COUL[0] + "'/><polygon points='" + T + " " + R + " " + C + "' fill='" + COUL[1] + "'/><polygon points='" + B + " " + Lf + " " + C + "' fill='" + COUL[2] + "'/><polygon points='" + B + " " + R + " " + C + "' fill='" + COUL[3] + "'/>";
  if (n >= 1) g += "<g stroke='#7a5230' stroke-width='4' stroke-linecap='round'><line x1='100' y1='10' x2='100' y2='150'/><line x1='45' y1='62' x2='155' y2='62'/></g><circle cx='100' cy='62' r='4' fill='#4a321c'/>";
  if (n >= 3) g += "<g stroke='#3a3a3a' stroke-width='1.6' fill='none'><path d='M100 40L128 84M100 112L128 84'/><path d='M128 84C150 120 176 180 188 232' stroke-dasharray='5 3'/></g><circle cx='128' cy='84' r='5' fill='none' stroke='#3a3a3a' stroke-width='2'/>";
  if (n >= 4) g += "<path d='M100 150C90 164 112 176 100 190S90 214 100 230' fill='none' stroke='#c0392b' stroke-width='2.4'/>" +
    [[100, 168, 0], [100, 190, 1], [100, 211, 2], [100, 229, 3]].map(q => { const x = q[0] + (q[2] % 2 ? 2 : -3), c = COUL[(q[2] + 1) % 4]; return "<path d='M" + x + " " + q[1] + "l-10 -6v12zM" + x + " " + q[1] + "l10 -6v12z' fill='" + c + "'/>"; }).join("");
  return "<svg class='cv_sv' viewBox='0 0 200 240' role='img' aria-label='" + esc(n === 0 ? "Pas encore de cerf-volant" : n >= 4 ? "Un cerf-volant en losange, quatre couleurs, avec sa bride, sa ficelle et sa queue" : "Le cerf-volant en cours de fabrication, étape " + n) + "' xmlns='http://www.w3.org/2000/svg'><rect width='200' height='240' rx='12' fill='#cfe8f6'/>" +
    "<ellipse cx='36' cy='28' rx='22' ry='8' fill='#fff' opacity='.8'/><ellipse cx='170' cy='20' rx='18' ry='6' fill='#fff' opacity='.7'/>" + g + "</svg>";
}

// ---------- le vol ----------
let scene = null, monde = null;
const ME = { vol: null, cache: { x: 1e9, z: 1e9, t: 0, ok: false }, force: null };
function cv_vent(x, z) {
  if (ME.force) return { ff: ME.force.ff, deg: cv_num(ME.force.deg) ? ME.force.deg : 255, m: ME.force.m || "vent" };
  const r = cv_sauf(() => meteoVentIci(x, z));
  return r && cv_num(r.ff) ? r : { ff: 0, deg: 255, m: "beau" };
}
function cv_zone(x, z) { return cv_sauf(() => monde.zoneA(x, z)); }
function cv_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function cv_degage(x, z, r) {
  try {
    if (!monde) return false;
    for (const o of monde.obstacles || []) { const rr = (o.r || 1) + r, dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < rr * rr) return false; }
    if (cv_sauf(() => monde.dansLEau(x, z))) return false;
    return true;
  } catch (e) { return false; }
}
function cv_degageCache(x, z) {   // le terrain autour de nous est-il dégagé ? (recalculé au plus 2 fois par seconde)
  const c = ME.cache, now = performance.now();
  if (Math.hypot(x - c.x, z - c.z) < 1.5 && now - c.t < 500) return c.ok;
  c.x = x; c.z = z; c.t = now; c.ok = cv_zone(x, z) === "pré" && cv_degage(x, z, 11);
  return c.ok;
}
function cv_refus(p) {   // pourquoi on ne peut pas sortir le cerf-volant maintenant (texte doux), ou null
  const d = cv_donnees();
  if (!d || d.fait < 0) return "Il faut d'abord fabriquer un cerf-volant à l'atelier de Charlie.";
  const h = cv_heure();
  if (h < 7 || h >= 20) return "Il fait presque nuit : on fait voler les cerfs-volants en plein jour.";
  const m = cv_sauf(() => cv_amb().meteoA(p.x, p.z)) || "beau";
  if (m === "orage") return "Il y a de l'orage : jamais de cerf-volant par orage, c'est très dangereux. On rentre à l'abri !";
  if (m === "pluie" || m === "neige") return "Il " + (m === "pluie" ? "pleut" : "neige") + " : la toile se mouillerait et deviendrait lourde. On attend le beau temps !";
  if (cv_zone(p.x, p.z) !== "pré") return "Pour voler, il faut un grand champ dégagé : va dans la prairie, loin des arbres et des maisons.";
  const v = cv_vent(p.x, p.z);
  if (v.ff < VENT_MIN) return "Pas assez de vent aujourd'hui : sans vent, un cerf-volant ne peut pas voler. On reviendra un jour de vent !";
  if (v.ff >= VENT_MAX) return "Il y a trop de vent : il pourrait t'arracher la ficelle des mains. Mieux vaut le garder pour un jour plus calme.";
  if (!cv_degage(p.x, p.z, 11)) return "Il y a des arbres, des maisons ou de l'eau tout près : un cerf-volant s'y accrocherait. Cherche un grand coin dégagé dans la prairie.";
  return null;
}
// le maillage : 96 sommets (toile : 12, baguettes : 12, ruban de la queue : 48, nœuds : 24)
const NB_SEG = 8, NV = 96;
function cv_creerMaillage() {
  const pos = new Float32Array(NV * 3), col = new Float32Array(NV * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const c = new THREE.Color();
  function peindre(i0, n, hex) { c.set(hex); for (let k = 0; k < n; k++) { col[(i0 + k) * 3] = c.r; col[(i0 + k) * 3 + 1] = c.g; col[(i0 + k) * 3 + 2] = c.b; } }
  // toile : 4 triangles autour du croisement C (0, 0.25) ; haut T (0, 0.85), bas B (0, -0.95), ailes à x = ±0.55
  const T = [0, 0.85], B = [0, -0.95], L = [-0.55, 0.25], R = [0.55, 0.25], C = [0, 0.25];
  const tri = [[T, L, C], [T, R, C], [B, L, C], [B, R, C]];
  tri.forEach((t, k) => { t.forEach((v, j) => { pos[(k * 3 + j) * 3] = v[0]; pos[(k * 3 + j) * 3 + 1] = v[1]; pos[(k * 3 + j) * 3 + 2] = 0; }); peindre(k * 3, 3, COUL[k]); });
  // baguettes (2 quadrilatères fins, un peu devant la toile)
  function quad(i0, a, b, w, z) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
    const P = [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]];
    [0, 1, 2, 0, 2, 3].forEach((q, k) => { pos[(i0 + k) * 3] = P[q][0]; pos[(i0 + k) * 3 + 1] = P[q][1]; pos[(i0 + k) * 3 + 2] = z; });
  }
  quad(12, T, B, 0.022, 0.012); peindre(12, 6, 0x6b4526);
  quad(18, L, R, 0.022, 0.012); peindre(18, 6, 0x6b4526);
  peindre(24, 48, 0xc0392b);   // le ruban (positions calculées à chaque image)
  for (let k = 0; k < 4; k++) peindre(72 + k * 6, 6, COUL[(k + 1) % 4]);   // les nœuds
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.frustumCulled = false;
  return { m, g, pos };
}
function cv_queue(pos, t, amp) {   // le ruban et ses nœuds se balancent doucement, en repère local du cerf-volant (le bas = -y)
  const seg = 0.42, pts = [[0, -0.95]];
  for (let i = 1; i <= NB_SEG; i++) pts.push([Math.sin(t * 2.6 - i * 0.75) * 0.07 * i * amp, -0.95 - seg * i]);
  for (let i = 0; i < NB_SEG; i++) {
    const a = pts[i], b = pts[i + 1], w = 0.028, i0 = 24 + i * 6;
    const P = [[a[0] - w, a[1]], [a[0] + w, a[1]], [b[0] + w, b[1]], [b[0] - w, b[1]]];
    [0, 1, 2, 0, 2, 3].forEach((q, k) => { pos[(i0 + k) * 3] = P[q][0]; pos[(i0 + k) * 3 + 1] = P[q][1]; pos[(i0 + k) * 3 + 2] = 0.006; });
  }
  for (let k = 0; k < 4; k++) {   // un nœud (deux petits triangles) tous les deux segments
    const p = pts[2 + k * 2], i0 = 72 + k * 6, a = 0.15, h = 0.09, ro = Math.sin(t * 3.2 + k) * 0.25 * amp;
    const V = [[0, 0], [-a, h], [-a, -h], [0, 0], [a, h], [a, -h]];
    V.forEach((v, j) => { pos[(i0 + j) * 3] = p[0] + v[0] * Math.cos(ro) - v[1] * Math.sin(ro); pos[(i0 + j) * 3 + 1] = p[1] + v[0] * Math.sin(ro) + v[1] * Math.cos(ro); pos[(i0 + j) * 3 + 2] = 0.012; });
  }
}
function cv_hudCss() {
  if (document.getElementById("cv_css")) return;
  const s = document.createElement("style"); s.id = "cv_css";
  s.textContent =
    "#cv_hud{position:fixed;left:12px;top:122px;z-index:40;width:min(94vw,330px);box-sizing:border-box;background:rgba(251,245,232,.93);color:#2a2014;border:3px solid #b0702a;border-radius:14px;padding:8px 10px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;font-size:15px;line-height:1.35;box-shadow:0 3px 12px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none}" +
    "#cv_hud .cv_t{margin:0 0 6px;text-align:center}#cv_hud .cv_m{height:10px;border-radius:5px;background:#e0cfae;overflow:hidden;margin:0 0 6px}#cv_hud .cv_m i{display:block;height:100%;width:0;background:#4a9a60}" +
    "#cv_hud .cv_r{display:flex;gap:6px}#cv_hud button{flex:1;font:inherit;font-weight:700;border:0;border-radius:10px;min-height:44px;padding:6px 8px;cursor:pointer;background:#f0cf9a;color:#3a2410;touch-action:none}" +
    "#cv_hud button.cv_g{background:#6d7a86;color:#fff}#cv_hud button.cv_on{background:#b0702a;color:#fff}#cv_hud button:focus-visible{outline:3px solid #2a6ab0}" +
    ".cv_sv{display:block;width:min(100%,190px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b0702a}" +
    "html[class*=ts-] #cv_hud{zoom:var(--z,1)}@media (max-width:560px){#cv_hud{left:8px;right:8px;top:auto;bottom:380px;width:auto;font-size:14px;padding:6px 8px}#cv_hud .cv_t{margin-bottom:4px}html[class*=ts-] #cv_hud{zoom:1;font-size:17px;bottom:360px}}" +
    /* Codeur 173 : téléphone en paysage (écran court) : tableau plus petit, sous les cartes d'équipe et au-dessus du joystick ; texte très grand : sans zoom (il serait trop haut) */
    "@media (pointer:coarse) and (min-width:561px) and (max-height:520px){#cv_hud{top:104px;width:300px;font-size:13px;padding:4px 8px}#cv_hud .cv_t{margin-bottom:3px;line-height:1.25}#cv_hud .cv_m{margin-bottom:4px}#cv_hud button{min-height:40px;padding:3px 6px}html[class*=ts-] #cv_hud{zoom:1;font-size:16px;width:330px}html[class*=ts-] #cv_hud button{min-height:44px}}" +
    /* texte très grand sur téléphone : l'invite « E : ranger » (agrandie) passait sous le tableau : le tableau a déjà « Ranger », on la cache */
    "@media (max-width:560px),(pointer:coarse) and (max-height:520px){html[class*=ts-] body:has(#cv_hud) #invite{display:none}}" +
    "@media (prefers-reduced-motion:reduce){#cv_hud *{transition:none !important}}";
  document.head.appendChild(s);
}
let hud = null, tenue = { lacher: false }, cleHaut = null, cleBas = null;
function cv_hudFait() {
  cv_hudCss();
  hud = document.createElement("div"); hud.id = "cv_hud"; hud.setAttribute("role", "group"); hud.setAttribute("aria-label", "Cerf-volant");
  hud.innerHTML = "<p class='cv_t' id='cv_txt' aria-live='polite'></p><div class='cv_m' aria-hidden='true'><i id='cv_barre'></i></div><div class='cv_r'><button type='button' id='cv_lacher' aria-label='Lâcher de la ficelle (touche F, ou B de la manette). Tiens appuyé.'>Lâcher de la ficelle</button><button type='button' id='cv_ranger' class='cv_g'>Ranger</button></div>";
  document.body.appendChild(hud);
  const b = hud.querySelector("#cv_lacher");
  const on = () => { tenue.lacher = true; b.classList.add("cv_on"); }, off = () => { tenue.lacher = false; b.classList.remove("cv_on"); };
  b.addEventListener("pointerdown", e => { e.preventDefault(); on(); });
  ["pointerup", "pointercancel", "pointerleave", "blur"].forEach(n => b.addEventListener(n, off));
  b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); on(); } });
  b.addEventListener("keyup", e => { if (e.key === "Enter" || e.key === " ") off(); });
  hud.querySelector("#cv_ranger").addEventListener("click", () => cv_ranger(true));
  cleBas = e => { if (e.key && e.key.toLowerCase() === "f" && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { tenue.lacher = true; const l = document.getElementById("cv_lacher"); if (l) l.classList.add("cv_on"); } };
  cleHaut = e => { if (e.key && e.key.toLowerCase() === "f") { tenue.lacher = false; const l = document.getElementById("cv_lacher"); if (l) l.classList.remove("cv_on"); } };
  window.addEventListener("keydown", cleBas); window.addEventListener("keyup", cleHaut);
}
function cv_hudDefaire() {
  if (hud) { hud.remove(); hud = null; }
  if (cleBas) { window.removeEventListener("keydown", cleBas); cleBas = null; }
  if (cleHaut) { window.removeEventListener("keyup", cleHaut); cleHaut = null; }
  tenue.lacher = false;
}
function cv_sortir() {
  const p = cv_sauf(() => joueur.position); if (!p || !scene || ME.vol) return false;
  const re = cv_refus(p);
  if (re) { cv_msg(re, 6500); return false; }
  const v = cv_vent(p.x, p.z), a = v.deg * Math.PI / 180, wx = -Math.sin(a), wz = Math.cos(a);   // où va le vent
  const mm = cv_creerMaillage(), lg = new Float32Array(10 * 3);
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.BufferAttribute(lg, 3).setUsage(THREE.DynamicDrawUsage));
  const ligne = new THREE.Line(gl, new THREE.LineBasicMaterial({ color: 0xf6f1e4 })); ligne.frustumCulled = false;
  const grp = new THREE.Group(); grp.add(mm.m); grp.add(ligne); grp.userData.fusionNon = true; scene.add(grp);   // Codeur 382 : animé, jamais fusionné
  const d = cv_donnees();
  ME.vol = { grp, mm, gl, lg, ligne, L: 4, elev: 0.07, wx, wz, kx: p.x + wx * 4, kz: p.z + wz * 4, ky: cv_sol(p.x + wx * 4, p.z + wz * 4) + 0.3, px: p.x, pz: p.z, air: 0, record: 0, t0: 0, partie: cv_partie(), deg: v.deg,
    txt: "", tTxt: 0, dang: 0, tCtl: 0, msgBas: 0, msgSol: 0, perdu: false, fin: false, tOb: 0, ob: false };
  if (d) { d.vols++; cv_sauf(() => sauver()); }
  cv_hudFait();
  cv_sauf(() => { cap = Math.atan2(wx, wz); inclinaison = Math.max(inclinaison, 0.4); });   // on se tourne vers le cerf-volant, le regard un peu levé   // on se tourne vers le cerf-volant : dos au vent
  cv_msg("Dos au vent, regarde ton cerf-volant. Maintiens « Lâcher de la ficelle » (touche F) pour qu'il monte, et recule un peu si le vent est faible.", 8000);
  return true;
}
function cv_ranger(doux) {
  const V = ME.vol; if (!V) return;
  ME.vol = null;
  cv_sauf(() => { scene.remove(V.grp); V.mm.g.dispose(); V.mm.m.material.dispose(); V.gl.dispose(); V.ligne.material.dispose(); });
  cv_hudDefaire();
  if (doux) cv_msg(V.record >= 1 ? "Cerf-volant rangé. Tu l'as gardé en l'air " + Math.round(V.record) + " s d'affilée !" : "Cerf-volant rangé. À la prochaine !", 4500);
}
function cerfvolantProche(p) {
  if (!scene || !p) return null;
  if (ME.vol) return { texte: "Appuie sur E pour ranger le cerf-volant", faire: () => cv_ranger(true) };
  if (document.getElementById("ate_fond") || !cv_fait()) return null;
  if (!cv_degageCache(p.x, p.z)) return null;
  return { texte: "Appuie sur E pour sortir ton cerf-volant", faire: () => cv_sortir() };
}
function cv_gamepad() {
  let l = []; try { l = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { return false; }
  for (const g of l) if (g && g.buttons && g.buttons[1] && (g.buttons[1].pressed || g.buttons[1].value > 0.6)) return true;
  return false;
}
function majCerfVolant(dt, t, jp) {
  const V = ME.vol; if (!V) return;
  if (!jp || V.partie !== cv_partie()) { cv_ranger(false); return; }
  if (cv_sauf(() => etat) !== "pre") return;   // fenêtre, menu, combat : tout est en pause
  dt = Math.min(dt || 0.016, 0.1);
  V.t0 += dt;
  const hx = jp.x, hz = jp.z, hy = jp.y + 1.3;
  // vitesse du joueur, dans le sens du vent (vers le cerf-volant : +) ou à l'opposé (reculer : -)
  const vx = (hx - V.px) / Math.max(dt, 0.001), vz = (hz - V.pz) / Math.max(dt, 0.001); V.px = hx; V.pz = hz;
  const vers = Math.max(-8, Math.min(8, vx * V.wx + vz * V.wz));   // > 0 : on s'approche du cerf-volant
  const v = cv_vent(hx, hz), a = v.deg * Math.PI / 180; V.wx = -Math.sin(a); V.wz = Math.cos(a);
  // alerte : orage, trop de vent, ou plus de zone dégagée
  const m = cv_sauf(() => cv_amb().meteoA(hx, hz)) || "beau";
  if (m === "orage" || m === "pluie" || m === "neige") { cv_msg(m === "orage" ? "Orage : on range tout de suite le cerf-volant et on rentre à l'abri !" : "La pluie arrive : on range le cerf-volant pour que la toile reste sèche.", 6000); cv_ranger(false); return; }
  if (v.ff >= VENT_MAX + 0.4) { cv_msg("Le vent est devenu trop fort : on range le cerf-volant.", 5500); cv_ranger(false); return; }
  if (cv_zone(hx, hz) !== "pré") { cv_msg("On quitte la prairie : on range le cerf-volant.", 4500); cv_ranger(false); return; }
  // l'air qui passe sous la toile : le vent, plus la marche à reculons
  const W = Math.max(0, v.ff + 0.45 * Math.max(0, -vers) - 0.5 * Math.max(0, vers));
  // les obstacles proches (arbres, maisons) : au plus 2 fois par seconde
  V.tOb += dt;
  if (V.tOb > 0.5) { V.tOb = 0; V.ob = !cv_degage(hx, hz, 7) || !cv_degage(V.kx, V.kz, 6); }
  V.dang = V.ob ? Math.min(1, V.dang + dt * 2) : Math.max(0, V.dang - dt * 1.5);
  if (V.ob && V.t0 - V.msgBas > 9) { V.msgBas = V.t0; cv_msg("Attention : il y a des arbres ou des maisons tout près. Un cerf-volant s'y accrocherait : on s'éloigne dans un coin dégagé.", 6000); }
  // la ficelle : on la lâche (F, bouton, B de la manette) ; on l'enroule en s'approchant du cerf-volant
  const lache = tenue.lacher || cv_gamepad();
  if (lache && !V.cadre) { V.cadre = true; cv_sauf(() => { inclinaison = Math.max(inclinaison, 0.45); }); }   // la première fois qu'il monte : le regard suit vers le haut
  if (lache) V.L = Math.min(LMAX, V.L + 4 * dt); else if (vers > 0.6) V.L = Math.max(LMIN, V.L - vers * 0.9 * dt);
  // l'angle : le vent pousse sous la toile, la queue le garde droit ; sans assez de vent il redescend doucement
  const portee = Math.max(0, Math.min(1, (W - VENT_TENIR) / 2.3));
  let cible = W < VENT_TENIR ? 0.03 : 0.1 + portee * 0.95;
  cible = Math.min(cible, 0.35 + V.L * 0.025) * (1 - 0.8 * V.dang) + 0.03 * V.dang;
  if (V.L < 5) cible = Math.min(cible, 0.2);
  const vit = cible > V.elev ? 0.38 : 0.2;   // rad/s : monte vite, descend doucement
  V.elev += Math.max(-vit * dt, Math.min(vit * dt, cible - V.elev));
  const dh = V.L * Math.cos(V.elev), dy = V.L * Math.sin(V.elev);
  const balance = Math.sin(t * 0.7) * 0.06 * Math.min(1, portee + 0.2);
  const tx = hx + (V.wx * Math.cos(balance) - V.wz * Math.sin(balance)) * dh, tz = hz + (V.wz * Math.cos(balance) + V.wx * Math.sin(balance)) * dh;
  const ty = Math.max(cv_sol(tx, tz) + 0.3, hy + dy - 1.0);
  const k = Math.min(1, dt * 3);
  V.kx += (tx - V.kx) * k; V.kz += (tz - V.kz) * k; V.ky += (ty - V.ky) * Math.min(1, dt * 2.2);
  const haut = V.ky - cv_sol(V.kx, V.kz);
  // le défi : 20 s de suite au-dessus de 3 m
  const d = cv_donnees();
  if (haut >= HAUT_AIR) { V.air += dt; V.perdu = false; }
  else if (V.air > 0) { if (V.air > 4 && !V.perdu) cv_msg("Il redescend doucement. Ce n'est pas grave : on peut le faire remonter !", 4000); V.perdu = true; V.air = Math.max(0, V.air - dt * 2); }
  if (V.air > V.record) V.record = V.air;
  if (d && V.record > d.record + 0.5) d.record = Math.round(V.record);
  if (d && !d.defi && V.air >= DEFI_S) {
    d.defi = 1; cv_donner(PIECES_DEFI); cv_sauf(() => sauver());
    cv_sauf(() => ajouterAuJournal("J'ai gardé mon cerf-volant en l'air pendant " + DEFI_S + " secondes dans la prairie."));
    cv_msg("Bravo ! Ton cerf-volant est resté " + DEFI_S + " secondes en l'air ! (+" + PIECES_DEFI + " pièces)" + cv_trophee(), 7000);
  }
  if (haut < 0.9 && W < VENT_TENIR && V.t0 - V.msgSol > 12) { V.msgSol = V.t0; cv_msg("Le vent est tombé : le cerf-volant se pose doucement dans l'herbe. Il remontera quand le vent reviendra.", 5000); }
  // orientation : la toile fait face à la ficelle, couchée dans l'herbe quand il est tout près du sol
  let nx = hx - V.kx, ny = hy - V.ky, nz = hz - V.kz; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
  const plat = Math.max(0, Math.min(1, 1 - haut / 1.2));
  nx *= 1 - plat; nz *= 1 - plat; ny = ny * (1 - plat) + plat; { const l2 = Math.hypot(nx, ny, nz) || 1; nx /= l2; ny /= l2; nz /= l2; }
  let rx = nz, rz = -nx; { const l = Math.hypot(rx, rz); if (l < 1e-4) { rx = 1; rz = 0; } else { rx /= l; rz /= l; } }   // droite = haut vertical x normale
  const ux = ny * rz, uy = nz * rx - nx * rz, uz = -ny * rx;   // haut = normale x droite
  const rr = reduit() ? 0 : Math.sin(t * 1.9) * 0.1 * (0.35 + 0.35 * Math.max(0, W - 2));   // le vent le fait osciller un peu ; la queue limite le balancement
  const cr = Math.cos(rr), sr = Math.sin(rr);
  const R0x = rx * cr + ux * sr, R0y = 0 * cr + uy * sr, R0z = rz * cr + uz * sr, U0x = ux * cr - rx * sr, U0y = uy * cr, U0z = uz * cr - rz * sr;
  const e = (V.grp.children[0]);
  e.matrixAutoUpdate = true;
  const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(R0x, R0y, R0z), new THREE.Vector3(U0x, U0y, U0z), new THREE.Vector3(nx, ny, nz));
  e.quaternion.setFromRotationMatrix(M); e.position.set(V.kx, V.ky, V.kz);
  e.scale.setScalar(1.25 + V.L * 0.045);
  cv_queue(V.mm.pos, t, reduit() ? 0 : 1 + Math.max(0, W - 2) * 0.5);
  V.mm.g.attributes.position.needsUpdate = true;
  // la ficelle : une courbe douce de la main au cerf-volant (un peu de mou quand on ne tire pas)
  const mou = Math.max(0, 0.35 - 0.12 * W) * Math.min(1, V.L / 10) + (haut < 1 ? 0.12 : 0);
  for (let i = 0; i < 10; i++) { const u = i / 9; V.lg[i * 3] = hx + (V.kx - hx) * u; V.lg[i * 3 + 1] = hy + (V.ky - hy) * u - Math.sin(u * Math.PI) * mou * V.L * 0.18; V.lg[i * 3 + 2] = hz + (V.kz - hz) * u; }
  V.gl.attributes.position.needsUpdate = true;
  // l'affichage : au plus 2 fois par seconde
  V.tTxt += dt;
  if (V.tTxt > 0.4 && hud) {
    V.tTxt = 0;
    const F = FORCES[Math.max(0, Math.min(5, Math.round(v.ff)))];
    const tx2 = "Vent : " + F + " · Hauteur : " + Math.round(haut) + " m · En l'air : " + Math.floor(V.air) + (d && d.defi ? "\u00a0s" : "\u00a0s sur " + DEFI_S);
    const el = document.getElementById("cv_txt"), br = document.getElementById("cv_barre");
    if (el && el.textContent !== tx2) el.textContent = tx2;
    if (br) br.style.width = Math.round(Math.min(1, V.air / DEFI_S) * 100) + "%";
  }
}
function reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function construireCerfVolant(sc, mo) {
  if (ME.vol) cv_ranger(false);
  scene = sc; monde = mo; ME.cache = { x: 1e9, z: 1e9, t: 0, ok: false };
}

// ---------- la fenêtre (celle de l'atelier : voix, touches et « texte très grand » déjà gérés) ----------
let ST = null;
function cv_accueil(message) {
  const o = cv_ou(), d = cv_donnees(); if (!o || !d) return;
  cv_hudCss();
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  if (d.fait >= 0) h += cv_svg(4);
  h += "<p class='ate_p'>Charlie : « Un cerf-volant, c'est quatre petites étapes ! Ensuite, on le fait voler dans la prairie, un jour de vent, dans un grand coin dégagé. »</p>";
  h += "<p class='ate_p'>" + (d.fait >= 0 ? "Ton cerf-volant est prêt. Va dans la prairie, dans un coin sans arbre ni maison, et appuie sur E (« sortir ton cerf-volant »). Sorties : <b>" + d.vols + "</b> · meilleur temps en l'air : <b>" + d.record + " s</b>" + (d.defi ? " · 🏅 défi des " + DEFI_S + " s réussi" : " · défi : " + DEFI_S + " s en l'air") : "Fabrique-le : tu auras tout ce qu'il faut.") + "</p>";
  const b = [{ t: d.fait >= 0 ? "Refaire le jeu des étapes" : "Fabriquer le cerf-volant", cl: "ate_v", f: () => cv_jeu(true) }];
  if (d.fait >= 0) b.push({ t: "Sortir le cerf-volant", cl: "ate_v", f: () => cv_sortirDepuisAtelier() });
  b.push({ t: "Les fiches du cerf-volant", f: () => cv_fiche(0) });
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Le cerf-volant", h, b, (message || "") + " Le cerf-volant. " + SECURITE, { "1": () => cv_jeu(true) });
}
function cv_sortirDepuisAtelier() {
  const o = cv_ou(); if (o) o.fermer();
  setTimeout(() => cv_sortir(), 30);
}
function cv_jeu(debut) {
  const o = cv_ou(); if (!o || !cv_donnees()) return;
  if (debut || !ST) ST = { i: 0, fin: false, essai: [] };
  cv_etape();
}
function cv_etape(retour) {
  const o = cv_ou(); if (!o) return;
  const E = ETAPES[ST.i];
  let h = "<p class='ate_p'><b>" + E.ico + " Étape " + (ST.i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</b></p>" + cv_svg(ST.i);
  h += "<div class='ate_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i" + (k <= ST.i ? " class='on'" : "") + "></i>").join("") + "</div>";
  if (retour) h += "<p class='ate_p ate_ok' role='status'>" + esc(retour) + "</p>";
  h += "<p class='ate_p'>" + esc(E.q) + "</p>";
  const b = E.c.map((c, k) => ({ t: c, dans: true, cl: ST.essai.indexOf(k) >= 0 ? "" : "", off: ST.essai.indexOf(k) >= 0, f: () => cv_choisir(k) }));
  b.push({ t: "Retour", cl: "ate_g", f: () => cv_accueil() });
  o.fenetre("Fabriquer le cerf-volant", h, b, E.t + ". " + E.q + " " + E.c.map((c, k) => (k + 1) + ", " + c).join(". "), { "1": () => cv_choisir(0), "2": () => cv_choisir(1), "3": () => cv_choisir(2) });
}
function cv_choisir(k) {
  const o = cv_ou(); if (!o || !ST) return;
  const E = ETAPES[ST.i];
  if (k !== E.bon) {
    if (ST.essai.indexOf(k) < 0) ST.essai.push(k);
    cv_etape((E.non[k] || "Pas tout à fait.") + " Ce n'est pas grave, essaie un autre choix !");
    return;
  }
  const dernier = ST.i >= ETAPES.length - 1;
  let h = "<p class='ate_p'><b>" + E.ico + " " + esc(E.t) + " : fait !</b></p>" + cv_svg(ST.i + 1) + "<p class='ate_p ate_ok' role='status'>" + esc(E.ok) + "</p>";
  let rec = "";
  if (dernier) {
    const d = cv_donnees();
    if (d && d.fait < 0) {
      d.fait = cv_jour(); o.donner(PIECES_FAIT); rec = " (+" + PIECES_FAIT + " pièces)";
      cv_sauf(() => ajouterAuJournal("J'ai fabriqué un cerf-volant à l'atelier avec Charlie."));
      cv_sauf(() => sauver());
      h += "<p class='ate_p ate_ok'>Ton cerf-volant est prêt ! +" + PIECES_FAIT + " pièces. " + esc(cv_trophee()) + "</p>";
    } else h += "<p class='ate_p'>Ton cerf-volant est prêt, comme avant !</p>";
  }
  const b = [dernier ? { t: "Terminé", cl: "ate_v", f: () => { ST = null; cv_accueil("Bravo, le cerf-volant est fabriqué !" + rec); } } : { t: "Étape suivante", cl: "ate_v", f: () => { ST.i++; ST.essai = []; cv_etape(); } }];
  o.fenetre("Fabriquer le cerf-volant", h, b, "Bien joué ! " + E.ok + (dernier ? " " + VOIX_FAIT : ""), { "1": () => (dernier ? (ST = null, cv_accueil("Bravo, le cerf-volant est fabriqué !" + rec)) : (ST.i++, ST.essai = [], cv_etape())) });
}
function cv_fiche(i) {
  const o = cv_ou(), d = cv_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(PAGES.length - 1, i | 0));
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  let rec = "";
  if (!d.vues[P.id]) { d.vues[P.id] = 1; cv_donner(PIECES_FICHE); cv_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + cv_trophee(); }
  const h = "<p class='ate_p'><b>" + esc(P.t) + "</b></p><p class='ate_p'>" + esc(P.s) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "ate_g", f: () => cv_fiche(i - 1) });
  b.push(dernier ? { t: "Terminé", cl: "ate_v", f: () => cv_accueil() } : { t: "Suivant", cl: "ate_v", f: () => cv_fiche(i + 1) });
  o.fenetre("Le cerf-volant : " + (i + 1) + " sur " + PAGES.length, h, b, "Charlie. " + P.t + ". " + P.s + " " + rec, { "1": () => (dernier ? cv_accueil() : cv_fiche(i + 1)) });
}
function cerfvolantOuvrir() { cv_accueil(); }

// ---------- l'onglet « Cerf-volant » du carnet ----------
function cerfvolantHtml() {
  const d = cv_donnees();
  let h = "<div id='cv_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪁 Le cerf-volant</h3><button type='button' class='k_btn' onclick='cerfvolantEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le cerf-volant apparaît quand une partie est lancée.</p></div>";
  cv_hudCss();
  if (d.fait >= 0) h += cv_svg(4);
  h += "<p>" + (d.fait >= 0 ? "Tu as fabriqué ton cerf-volant. Sorties : <b>" + d.vols + "</b>, meilleur temps en l'air : <b>" + d.record + " s</b>." + (d.defi ? " 🏅 Défi des " + DEFI_S + " secondes réussi !" : " Défi : le garder " + DEFI_S + " secondes en l'air.") : "Tu peux fabriquer un cerf-volant à l'atelier de Charlie, au village du pré : croiser deux baguettes, tendre la toile, attacher la bride et la ficelle, ajouter la queue.") + "</p>";
  h += "<p><b>Comment on vole :</b> un jour de vent, dans un grand coin dégagé de la prairie, appuie sur E. Mets-toi dos au vent et regarde ton cerf-volant. Maintiens « Lâcher de la ficelle » (touche F ou B de la manette) pour qu'il monte ; si le vent est faible, recule un peu. Si tu t'approches de lui, tu enroules la ficelle. E le range. Quand le vent tombe, il se pose doucement dans l'herbe.</p>";
  h += "<p><b>Le savais-tu ?</b> Le vent se heurte à la toile penchée et la pousse vers le haut : c'est pour ça qu'il monte. La queue le garde droit, le nez en haut.</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  h += "<p>Fiches lues : <b>" + cv_nbVues(d) + " sur " + PAGES.length + "</b>" + (cerfvolantComplet(cv_partie()) ? " · 🏆 Trophée « Cerf-volant »" : "") + "</p>";
  PAGES.forEach(P => { h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + esc(P.t) + "</b>" + (d.vues[P.id] ? "<br>" + esc(P.s) : "<br><i>À lire à l'atelier de Charlie.</i>") + "</div>"; });
  return h + "</div>";
}
function cerfvolantEcouter() { cv_sauf(() => { const el = document.getElementById("cv_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "cerfvolant" }); }); }

function cerfvolantEssais() {
  return { donnees: cv_donnees, vol: () => ME.vol, sortir: cv_sortir, ranger: cv_ranger, refus: () => { const p = cv_sauf(() => joueur.position); return p ? cv_refus(p) : "pas de joueur"; }, proche: cerfvolantProche, accueil: cv_accueil, jeu: cv_jeu, choisir: cv_choisir, fiche: cv_fiche,
    forcer: (ff, deg, m) => { ME.force = ff == null ? null : { ff, deg, m }; }, lacher: v => { tenue.lacher = !!v; }, etat: () => ST, ETAPES, PAGES, svg: cv_svg, degage: cv_degage, haut: () => ME.vol ? ME.vol.ky - cv_sol(ME.vol.kx, ME.vol.kz) : null,
    objets: () => (ME.vol ? ME.vol.grp.children.length : 0), hud: () => !!hud };
}
window.construireCerfVolant = construireCerfVolant; window.majCerfVolant = majCerfVolant; window.cerfvolantProche = cerfvolantProche; window.cerfvolantOuvrir = cerfvolantOuvrir;
window.cerfvolantHtml = cerfvolantHtml; window.cerfvolantEcouter = cerfvolantEcouter; window.cerfvolantComplet = cerfvolantComplet; window.cerfvolantEssais = cerfvolantEssais;
})();
