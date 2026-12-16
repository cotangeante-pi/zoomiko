// sol.js : LES PETITES BÊTES DU SOL (A-FAIRE, Codeur 131).
// Près du compost et du potager : une vieille planche et une pierre plate. Touche E : on les soulève DOUCEMENT (petite animation, sauf « Réduire les mouvements »),
// on découvre 1 à 3 petites bêtes tirées selon la saison et l'humidité de la terre (ver de terre, cloporte, iule = mille-pattes, escargot, carabe) : moins en hiver, plus après la pluie.
// On touche une bête : la loupe l'agrandit (dessin simple) avec sa fiche vraie et « Le savais-tu ? ». Puis on REPOSE la planche à l'identique (message doux si on part sans l'avoir fait),
// et on se lave les mains. Petit jeu « Qui aide le sol ? » (3 manches, une erreur est expliquée, sans pénalité). Onglet « Sol » du carnet, petite récompense, trophée après les 5 bêtes.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js)
//   construireSol(scene, monde) ; majSol(dt, t, joueurPos) ; solProche(p) -> null ou { texte, faire } ; ouvrirSol()
//   solHtml() / solEcouter() : onglet du carnet ; solComplet(partie) : trophée ; solRetirerObstacles() ; solEssais()
// DONNÉES : partie.sol = { v, vues: { ver, cloporte, iule, escargot, carabe, regles: 1 }, lev (nombre de planches soulevées), jeu: { n, parfait, jour }, hum (0 à 1), bravo }.
//   Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FICHE = 5, PIECES_JEU = 15, PIECES_JEU_JOUR = 5, ESPECES = ["ver", "cloporte", "iule", "escargot", "carabe"];
const REGLES = "Pour bien regarder : on soulève la planche doucement, par un bord. On regarde sans écraser et sans toucher les bêtes. On ne les emporte pas : leur maison, c'est là. On repose la planche exactement comme elle était. Et on se lave les mains ensuite, avec un adulte.";

const FICHES = {
  ver: { nom: "Ver de terre", t: "Un corps mou fait d'anneaux, sans yeux et sans pattes. Il respire par la peau, qui doit rester humide : c'est pour ça qu'on le voit surtout après la pluie, ou la nuit. Il mange des feuilles mortes et de la terre. En creusant ses galeries, il aère la terre et laisse passer l'eau et les racines ; ses petits tortillons de terre enrichissent le sol.",
    s: "Dans un bon jardin, il y a énormément de vers de terre. Et non, un ver coupé en deux ne fait pas deux vers : c'est pour ça qu'on ne leur fait jamais de mal !" },
  cloporte: { nom: "Cloporte", t: "Il n'est pas un insecte mais un crustacé, un cousin terrestre du crabe et de la crevette : il a 7 paires de pattes (14 pattes), alors qu'un insecte en a 6. Il respire avec des sortes de petites branchies, donc il lui faut un endroit humide : sous une planche, une pierre ou dans le compost. Il mange des feuilles mortes et du bois pourri.",
    s: "Certains cloportes se roulent en boule quand on les dérange. Mais tous ne le font pas, et il ne faut pas les déranger pour ça." },
  iule: { nom: "Iule (mille-pattes)", t: "Un mille-pattes rond et lent, au corps fait de nombreux anneaux. Il n'a pas mille pattes (il en a beaucoup, mais moins de mille), avec deux paires de pattes par anneau. Il mange des feuilles mortes et du bois pourri, et aide à faire du terreau. Il n'est pas dangereux : si on le dérange, il s'enroule en spirale pour se protéger.",
    s: "Son nom de famille, diplopode, veut dire « deux pieds » : chaque anneau porte deux paires de pattes." },
  escargot: { nom: "Escargot", t: "Sa coquille en spirale grandit avec lui et il ne la quitte jamais. Il glisse sur un seul « pied » en laissant une traînée de bave qui l'aide à avancer. Les deux grands tentacules portent les yeux, les deux petits servent à sentir. Il mange surtout des feuilles. Quand il fait trop sec ou trop froid, il se cache dans sa coquille.",
    s: "L'escargot aime l'humidité : on le voit sortir après la pluie, et pas par grand soleil. On ne tire jamais sur sa coquille : on le laisse tranquille." },
  carabe: { nom: "Carabe", t: "Un insecte (6 pattes), coléoptère, noir ou bleuté et brillant. Il court très vite sur le sol et chasse la nuit. Il mange des limaces, des petits vers et des chenilles : au jardin, c'est un ami du jardinier, parce qu'il protège les salades sans produit chimique. S'il se sent attrapé, il peut pincer ou sentir mauvais : on le regarde sans le prendre.",
    s: "Le carabe vole très peu : il préfère marcher. Un jardinier content est un jardinier qui a des carabes !" },
};
const LEGENDE = { ver: "Le corps est fait d'anneaux ; la bande claire est plus épaisse.", cloporte: "14 pattes : un crustacé, pas un insecte.", iule: "Deux paires de pattes par anneau.", escargot: "Les yeux sont au bout des grands tentacules.", carabe: "6 pattes : un insecte." };
const PAGE_REGLES = { t: "Les règles de l'observateur du sol", s: REGLES + " Et pas de planche soulevée pendant un orage : on rentre à l'abri." };

const QUESTIONS = [
  { q: "Qui aère et mélange la terre avec ses galeries ?", c: ["Le ver de terre", "Un caillou", "Le carabe"], b: 0, ex: "Le ver de terre ! En creusant, il laisse passer l'air et l'eau, et il mélange les feuilles mortes avec la terre." },
  { q: "Qui mange les feuilles mortes et aide à faire du terreau ?", c: ["Le carabe", "Le cloporte", "Un caillou"], b: 1, ex: "Le cloporte, avec le ver de terre et l'iule : il mange des feuilles mortes et du bois pourri, et rend la terre plus riche." },
  { q: "Qui mange des limaces au jardin ?", c: ["Le ver de terre", "Le cloporte", "Le carabe"], b: 2, ex: "Le carabe ! Il chasse la nuit les limaces, les petits vers et les chenilles. C'est un ami du jardinier." },
  { q: "Qu'est-ce qu'un cloporte ?", c: ["Un insecte", "Un crustacé", "Un ver"], b: 1, ex: "Un crustacé, cousin du crabe et de la crevette. Il a 14 pattes, alors qu'un insecte en a 6." },
  { q: "Que fait-on de la planche après avoir regardé ?", c: ["On la laisse retournée", "On emporte les bêtes", "On la repose comme avant"], b: 2, ex: "On repose la planche comme elle était : c'est la maison des petites bêtes. On les laisse là, et on se lave les mains." },
];

// ---------- petits outils ----------
function so_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function so_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function so_msg(t, ms) { so_sauf(() => messageTemporaire(t, ms || 3800)); }
function so_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function so_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function so_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function so_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function so_fus(g) { so_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function so_jour() { const a = so_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function so_heure() { const a = so_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function so_saison() { const a = so_amb(); return (a && so_sauf(() => a.saisonNom())) || so_sauf(() => saisonActuelle()) || "printemps"; }
function so_meteoIci() { const a = so_amb(); if (!a) return "beau"; return so_sauf(() => (SO.c ? a.meteoA(SO.c.x, SO.c.z) : a.meteoActuelle())) || "beau"; }

function so_donnees() {
  const p = so_partie(); if (!p) return null;
  let d = p.sol;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.sol = {};
  d.v = 1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if ((ESPECES.indexOf(k) < 0 && k !== "regles") || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.lev = entier(d.lev, 0, 99999);
  if (!d.jeu || typeof d.jeu !== "object" || Array.isArray(d.jeu)) d.jeu = {};
  d.jeu.n = entier(d.jeu.n, 0, 99999); d.jeu.parfait = entier(d.jeu.parfait, 0, 99999); d.jeu.jour = isFinite(d.jeu.jour) ? Math.floor(d.jeu.jour) : -1;
  d.hum = isFinite(+d.hum) ? Math.max(0, Math.min(1, +d.hum)) : 0.3;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function so_nbVues(d) { return d ? ESPECES.filter(k => d.vues[k]).length : 0; }
function solComplet(p) { try { return !!p && !!p.sol && !!p.sol.vues && ESPECES.every(k => p.sol.vues[k]); } catch (e) { return false; } }
function so_donner(n) { const p = so_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; so_sauf(() => majEquipe()); so_sauf(() => sonEffet("piece")); } }
function so_trophee() {
  let tro = ""; const p = so_partie();
  so_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function so_fiche(id) {
  const d = so_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; so_donner(PIECES_FICHE);
  const nom = FICHES[id] ? FICHES[id].nom : "les règles";
  so_sauf(() => ajouterAuJournal("J'ai regardé de près : " + nom.toLowerCase() + ", sous la planche."));
  so_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + so_trophee();
}
function so_humTexte(h) { return h > 0.66 ? "bien humide" : h > 0.33 ? "un peu humide" : "plutôt sèche"; }

// ---------- le tirage des bêtes (saison + humidité) ----------
function so_poids(id, saison, h) {
  const hiver = saison === "hiver", ete = saison === "été", humide = h > 0.5;
  if (id === "ver") return (hiver ? 1 : 3) * (humide ? 1.6 : 1);
  if (id === "cloporte") return hiver ? 1.5 : 2;
  if (id === "iule") return (hiver ? 0.5 : 2) * (humide ? 1.5 : 1);
  if (id === "escargot") return hiver ? 0 : (ete && !humide ? 0.4 : 1.2) * (humide ? 2.5 : 1);
  return hiver ? 0.6 : 1.5;   // carabe
}
function so_nombre(saison, h) { return (saison === "hiver" ? 1 : 2) + (h > 0.55 ? 1 : 0); }
function so_tirer(saison, h, graine) {
  const reste = ESPECES.filter(id => so_poids(id, saison, h) > 0), n = Math.min(so_nombre(saison, h), reste.length), res = [];
  for (let i = 0; i < n; i++) {
    let tot = 0; reste.forEach(id => { tot += so_poids(id, saison, h); });
    let r = so_hash(graine, i * 7 + 1) * tot, k = 0;
    for (; k < reste.length - 1; k++) { r -= so_poids(reste[k], saison, h); if (r <= 0) break; }
    res.push(reste[k]); reste.splice(k, 1);
  }
  return res;
}

// ---------- dessins simples (2D) : vignette et loupe ----------
function so_dessin(g, id, W, H, detail) {
  g.save(); g.translate(W * 0.08, H * 0.08); g.scale(0.84, 0.84);
  g.lineCap = "round"; g.lineJoin = "round";
  const oeil = (x, y, r) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + r * 0.2, y, r * 0.55, 0, 6.283); g.fill(); };
  const u = Math.min(W, H);
  if (id === "ver") {
    const N = 40, pts = [];
    for (let i = 0; i < N; i++) { const t = i / (N - 1); pts.push([W * (0.1 + 0.8 * t), H * (0.56 - 0.2 * Math.sin(t * 6.0) * (1 - t * 0.3) - 0.05 * t)]); }
    for (let i = 0; i < N; i++) { const t = i / N, r = u * (0.05 - 0.01 * t), cl = i > 8 && i < 15; g.fillStyle = cl ? "#e8b8ae" : (i % 2 ? "#cc908a" : "#c4857f"); g.beginPath(); g.arc(pts[i][0], pts[i][1], r, 0, 6.283); g.fill(); }
    if (detail) { g.strokeStyle = "rgba(90,40,40,.35)"; g.lineWidth = 1.5; for (let i = 1; i < N - 1; i += 2) { const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r = u * 0.05; g.beginPath(); g.moveTo(pts[i][0] + nx * r, pts[i][1] + ny * r); g.lineTo(pts[i][0] - nx * r, pts[i][1] - ny * r); g.stroke(); } }
    g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.arc(pts[3][0] - 2, pts[3][1] - u * 0.025, u * 0.018, 0, 6.283); g.fill();
  } else if (id === "cloporte") {
    const cx = W * 0.5, cy = H * 0.52, rx = W * 0.3, ry = H * 0.22;
    g.strokeStyle = "#3c424a"; g.lineWidth = Math.max(2, u * 0.016);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = cx - rx * 0.62 + i * rx * 0.2; g.beginPath(); g.moveTo(x, cy + s * ry * 0.85); g.lineTo(x - rx * 0.04, cy + s * (ry + u * 0.07)); g.stroke(); }
    g.beginPath(); g.moveTo(cx - rx * 0.9, cy - ry * 0.2); g.quadraticCurveTo(cx - rx * 1.25, cy - ry * 1.2, cx - rx * 1.5, cy - ry * 1.1); g.moveTo(cx - rx * 0.9, cy + ry * 0.2); g.quadraticCurveTo(cx - rx * 1.25, cy + ry * 1.2, cx - rx * 1.5, cy + ry * 1.1); g.stroke();
    g.fillStyle = "#6b7480"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = "#7d8794"; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(cx - rx * 0.62 + i * rx * 0.2, cy, rx * 0.11, ry * 0.92, 0, 0, 6.283); g.fill(); }
    g.strokeStyle = "rgba(30,36,44,.5)"; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const x = cx - rx * 0.72 + i * rx * 0.2; g.beginPath(); g.moveTo(x, cy - ry * 0.9); g.lineTo(x, cy + ry * 0.9); g.stroke(); }
    oeil(cx - rx * 0.78, cy - ry * 0.35, u * 0.03);
  } else if (id === "iule") {
    const N = 30, pts = [];
    for (let i = 0; i < N; i++) { const t = i / (N - 1); pts.push([W * (0.1 + 0.8 * t), H * (0.5 + 0.2 * Math.sin(t * 5.2))]); }
    g.strokeStyle = "#8a5a3a"; g.lineWidth = Math.max(1.5, u * 0.01);
    for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(pts[i][0], pts[i][1] + u * 0.05); g.lineTo(pts[i][0] - u * 0.01, pts[i][1] + u * 0.1); g.stroke(); }
    for (let i = 0; i < N; i++) { const r = u * 0.06; g.fillStyle = i % 2 ? "#5b3a29" : "#6c4833"; g.beginPath(); g.arc(pts[i][0], pts[i][1], r, 0, 6.283); g.fill(); }
    g.strokeStyle = "#b07a4a"; g.lineWidth = Math.max(2, u * 0.014); g.beginPath(); pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1] - u * 0.03)); g.stroke();
    oeil(pts[N - 1][0] + u * 0.01, pts[N - 1][1] - u * 0.02, u * 0.022);
  } else if (id === "escargot") {
    const bx = W * 0.5, by = H * 0.68;
    g.fillStyle = "#d9c7a0"; g.beginPath(); g.moveTo(W * 0.12, by + u * 0.1); g.quadraticCurveTo(W * 0.14, by - u * 0.12, W * 0.62, by - u * 0.06); g.quadraticCurveTo(W * 0.82, by - u * 0.22, W * 0.86, by - u * 0.3); g.lineTo(W * 0.9, by - u * 0.28); g.quadraticCurveTo(W * 0.92, by + u * 0.02, W * 0.88, by + u * 0.1); g.closePath(); g.fill();
    g.strokeStyle = "#c2ae82"; g.lineWidth = Math.max(2, u * 0.015); g.beginPath(); g.moveTo(W * 0.88, by - u * 0.28); g.lineTo(W * 0.86, by - u * 0.4); g.moveTo(W * 0.92, by - u * 0.2); g.lineTo(W * 0.97, by - u * 0.36); g.moveTo(W * 0.9, by + u * 0.0); g.lineTo(W * 0.95, by - u * 0.02); g.stroke();
    g.fillStyle = "#222"; g.beginPath(); g.arc(W * 0.86, by - u * 0.4, u * 0.022, 0, 6.283); g.fill(); g.beginPath(); g.arc(W * 0.97, by - u * 0.36, u * 0.022, 0, 6.283); g.fill();
    g.fillStyle = "#b8864a"; g.beginPath(); g.arc(bx - W * 0.02, by - u * 0.14, u * 0.26, 0, 6.283); g.fill();
    g.strokeStyle = "#7a5028"; g.lineWidth = Math.max(2, u * 0.016); g.beginPath();
    for (let a = 0; a < 12.6; a += 0.2) { const rr = u * (0.02 + 0.018 * a); const x = bx - W * 0.02 + Math.cos(a) * rr, y = by - u * 0.14 + Math.sin(a) * rr; g[a ? "lineTo" : "moveTo"](x, y); } g.stroke();
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 3; g.beginPath(); g.arc(bx - W * 0.02, by - u * 0.14, u * 0.2, 3.6, 4.6); g.stroke();
  } else {   // carabe
    const cx = W * 0.5, cy = H * 0.52;
    g.strokeStyle = "#16203a"; g.lineWidth = Math.max(2.5, u * 0.02);
    for (const dx of [-0.1, 0.02, 0.14]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + W * dx, cy + s * H * 0.1); g.lineTo(cx + W * (dx + 0.05), cy + s * H * 0.3); g.stroke(); }
    g.beginPath(); g.moveTo(cx + W * 0.28, cy - H * 0.03); g.quadraticCurveTo(cx + W * 0.36, cy - H * 0.2, cx + W * 0.42, cy - H * 0.22); g.moveTo(cx + W * 0.28, cy + H * 0.03); g.quadraticCurveTo(cx + W * 0.36, cy + H * 0.2, cx + W * 0.42, cy + H * 0.22); g.stroke();
    g.fillStyle = "#1f2a44"; g.beginPath(); g.ellipse(cx - W * 0.05, cy, W * 0.27, H * 0.19, 0, 0, 6.283); g.fill();
    g.fillStyle = "#24304e"; g.beginPath(); g.ellipse(cx + W * 0.24, cy, W * 0.08, H * 0.1, 0, 0, 6.283); g.fill();
    g.fillStyle = "#2b3a5c"; g.beginPath(); g.ellipse(cx + W * 0.14, cy, W * 0.07, H * 0.14, 0, 0, 6.283); g.fill();
    g.strokeStyle = "#3a6a8a"; g.lineWidth = Math.max(2, u * 0.012); g.beginPath(); g.moveTo(cx + W * 0.1, cy); g.lineTo(cx - W * 0.31, cy); g.stroke();
    g.strokeStyle = "rgba(120,190,220,.5)"; g.lineWidth = 3; g.beginPath(); g.ellipse(cx - W * 0.08, cy - H * 0.06, W * 0.2, H * 0.09, 0, 3.4, 5.6); g.stroke();
    oeil(cx + W * 0.28, cy - H * 0.04, u * 0.025);
  }
  g.restore();
}
function so_canvas(id, w, h, detail, cl) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; if (cl) c.className = cl;
  const g = c.getContext("2d"); if (g) { g.fillStyle = "#3a2c20"; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w * 0.6); gr.addColorStop(0, "#d8c8a8"); gr.addColorStop(1, "#8a7352"); g.fillStyle = gr; g.fillRect(0, 0, w, h); so_dessin(g, id, w, h, detail); }
  return c;
}
function so_img(id, w, h) { return so_sauf(() => so_canvas(id, w, h, false).toDataURL("image/png")) || ""; }

// ---------- matériaux et petits volumes ----------
const MA = {}, GE = {};
function so_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function so_geo(k, f) { return GE[k] || (GE[k] = f()); }
function so_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function so_boite(w, h, d, c, x, y, z) { return so_mesh(so_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), so_mat(c), x, y, z); }

// ---------- état ----------
const SO = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, sites: [], c: null, obs: [], fenetre: false, bestioles: [], ouvert: -1, avert: 0, aPart: 0, t: 0 };

function so_libre(x, z, r) {
  const m = SO.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.2), z + Math.sin(a * 0.785) * (r + 1.2))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = so_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(so_sol(x + dx, z + dz) - h0) > 0.35) return false;
  return true;
}
function so_place(monde) {
  let c = null; so_sauf(() => { c = compostEssais().posBac; });
  if (!c || !isFinite(c.x)) so_sauf(() => { const q = potagerEssais().pos; c = Array.isArray(q) ? q[0] : q; });
  if (!c || !isFinite(c.x)) { const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 }; c = { x: vil.x - 24, z: vil.z - 10 }; }
  for (let r = 7.5; r <= 16; r += 1) for (let k = 0; k < 16; k++) {
    const a = (k * 22.5 + 200) * Math.PI / 180, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
    if (so_libre(x, z, 1.4) && so_libre(x + 2.8, z, 1.0)) return { x, z };
  }
  return { x: c.x - 6, z: c.z + 6 };
}

function so_construire() {
  const A = SO.c;
  SO.sites = []; SO.bestioles = [];
  const defs = [
    { id: "planche", x: A.x, z: A.z, yaw: 0.25, nom: "la planche", ouv: 0.95 },
    { id: "pierre", x: A.x + 2.8, z: A.z + 0.1, yaw: -0.5, nom: "la pierre plate", ouv: 0.8 },
  ];
  const fix = new THREE.Group();
  defs.forEach((d, i) => {
    const y0 = so_sol(d.x, d.z), g = new THREE.Group(); g.position.set(d.x, y0, d.z); g.rotation.y = d.yaw;
    // terre foncée sous l'objet (fixe), petits cailloux et brins d'herbe autour
    const terre = so_mesh(so_geo("terre", () => new THREE.CylinderGeometry(0.62, 0.66, 0.03, 12)), so_mat(0x3a2a1c), 0, 0.015, 0); terre.scale.set(i ? 0.8 : 1.0, 1, i ? 0.8 : 0.9); fix.add(terre);
    terre.position.set(d.x, y0 + 0.015, d.z); terre.rotation.y = d.yaw;
    for (let k = 0; k < 4; k++) { const a = so_hash(i, k) * 6.283, r = 0.8 + so_hash(k, i + 4) * 0.4; const b = so_boite(0.08, 0.06, 0.07, 0x8a8f94, d.x + Math.cos(a) * r, so_sol(d.x + Math.cos(a) * r, d.z + Math.sin(a) * r) + 0.03, d.z + Math.sin(a) * r); fix.add(b); }
    for (let k = 0; k < 6; k++) { const a = so_hash(k + 9, i) * 6.283, r = 0.75 + so_hash(i + 2, k) * 0.5; const x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r; fix.add(so_boite(0.025, 0.2, 0.025, 0x5aa04a, x, so_sol(x, z) + 0.1, z)); }
    // objet qui se soulève : charnière sur un bord
    const h = new THREE.Group(); h.position.set(i ? -0.42 : -0.55, 0, 0); g.add(h);
    let obj;
    if (i === 0) { obj = so_boite(1.1, 0.07, 0.5, 0x8a6a42, 0.55, 0.065, 0); obj.add(so_boite(1.1, 0.012, 0.06, 0x6b4f2e, 0, 0.04, 0.12)); }
    else { obj = so_mesh(so_geo("pierre", () => new THREE.CylinderGeometry(0.4, 0.44, 0.1, 10)), so_mat(0x9aa0a6), 0.42, 0.075, 0); obj.scale.z = 0.8; }
    h.add(obj);
    SO.groupe.add(g);
    SO.sites.push({ d, g, h, obj, etat: 0, anim: 0, bs: [], c: { x: d.x, z: d.z }, ouv: d.ouv });
  });
  so_fus(fix); SO.groupe.add(fix);
  // 3 petites bêtes (réutilisées), visibles seulement quand la planche est levée
  for (let i = 0; i < 3; i++) { const m = so_mesh(so_geo("bete", () => new THREE.SphereGeometry(1, 8, 6)), so_mat(0xffffff), 0, 0.05, 0); m.material = new THREE.MeshLambertMaterial({ color: 0xffffff }); m.visible = false; SO.groupe.add(m); SO.bestioles.push(m); }
  // obstacles (références gardées pour pouvoir les retirer) : un petit rond par objet
  const L = SO.monde.obstacles;
  SO.sites.forEach(s => so_sauf(() => { const n = L.length; SO.monde.ajouterObstacles([{ x: s.c.x, z: s.c.z, r: 0.5 }]); SO.obs.push(L[n]); }));
  so_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function so_retirerObstacles() {
  if (!SO.monde) return;
  SO.obs.forEach(o => { const L = SO.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  SO.obs = [];
  so_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- soulever et reposer ----------
const MAT_ES = { ver: [0xc98b86, 0.16, 0.035, 0.035], cloporte: [0x6b7480, 0.07, 0.04, 0.05], iule: [0x5b3a29, 0.2, 0.028, 0.028], escargot: [0xb8864a, 0.07, 0.07, 0.07], carabe: [0x1f2a44, 0.07, 0.035, 0.045] };
function so_montrerBestioles(site) {
  SO.bestioles.forEach((m, i) => {
    const id = site && site.bs[i]; if (!id) { m.visible = false; return; }
    const q = MAT_ES[id]; m.material.color.setHex(q[0]); m.scale.set(q[1], q[2], q[3]);
    const dx = (i - 1) * 0.28, dz = (i % 2 ? 0.1 : -0.1);
    const c = Math.cos(site.d.yaw), s = Math.sin(site.d.yaw);
    const ox = site.c.x + dx * c + dz * s, oz = site.c.z - dx * s + dz * c;
    m.position.set(ox, so_sol(ox, oz) + 0.06, oz); m.rotation.y = site.d.yaw + i * 1.1; m.visible = true;
  });
}
function so_soulever(i) {
  const s = SO.sites[i], d = so_donnees(); if (!s || !d) return;
  if (SO.ouvert >= 0 && SO.ouvert !== i) { so_msg("Remets d'abord ce que tu as soulevé, doucement, comme avant !"); return; }
  if (so_meteoIci() === "orage") { so_msg("Il y a de l'orage : on ne soulève rien. On rentre à l'abri !"); return; }
  const h = so_heure();
  if (h < 6 || h >= 21) { so_msg("Il fait trop sombre pour voir les petites bêtes. Reviens de jour !"); return; }
  if (s.etat === 0) {
    s.etat = 1; SO.ouvert = i; d.lev++;
    const saison = so_saison();
    s.bs = so_tirer(saison, d.hum, Math.floor(Math.random() * 100000) + d.lev * 17 + so_jour());
    so_sauf(() => sonEffet("pas"));
    if (so_reduit()) { s.anim = 1; so_appliquer(s); }
    so_montrerBestioles(s);
    so_sauf(() => sauver());
  }
  so_ouvrirSous(i);
}
function so_reposer(i) {
  const s = SO.sites[i]; if (!s) return;
  if (s.etat === 1) { s.etat = 0; SO.ouvert = -1; if (so_reduit()) { s.anim = 0; so_appliquer(s); } so_montrerBestioles(null); so_sauf(() => sonEffet("soin")); }
  so_fermer();
  so_msg("Planche reposée, merci ! Lave-toi les mains avec un adulte.", 4800);
}
function so_appliquer(s) {
  const e = s.anim * s.anim * (3 - 2 * s.anim);
  s.h.rotation.z = e * s.ouv;
}

// ---------- fenêtre (même style que les autres, préfixe sl_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function so_css() {
  if (document.getElementById("sl_css")) return;
  const s = document.createElement("style"); s.id = "sl_css";
  s.textContent =
    "#sl_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(18,12,6,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#sl_boite{background:#f6efe2;color:#33271a;border-radius:16px;border:6px solid #8a6a42;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#sl_boite h2{margin:0 0 8px;text-align:center}.sl_p{margin:6px 0;line-height:1.45}.sl_dom{background:#fff;border-left:6px solid #8a6a42;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".sl_s{font-size:.88em;opacity:.85;margin-top:2px}.sl_ok{color:#1f6a2a;font-weight:700}.sl_no{color:#8a2a1a;font-weight:700}" +
    ".sl_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".sl_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e0c79a;color:#33271a}" +
    ".sl_b.sl_v{background:#7a5a2e;color:#fff}.sl_b.sl_g{background:#6d6a62;color:#fff}.sl_b[disabled]{opacity:.5;cursor:default}.sl_b:focus{outline:3px solid #1f6aa8}" +
    ".sl_gr{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0}" +
    ".sl_be{font:inherit;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border:3px solid #8a6a42;border-radius:12px;background:#fff;cursor:pointer;color:#33271a;min-height:48px;flex:1 1 150px;max-width:190px}" +
    ".sl_be:focus{outline:3px solid #1f6aa8}.sl_be canvas{width:100%;height:auto;border-radius:8px;display:block}" +
    ".sl_loupe{display:block;margin:6px auto;width:min(100%,360px);height:auto;border-radius:50%;border:8px solid #6d5a3a;box-shadow:0 0 0 3px #c8b48a,inset 0 0 18px rgba(0,0,0,.35)}" +
    ".sl_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.sl_ch .sl_b{text-align:left}.sl_ch .sl_b.sl_bon{background:#4a9a50;color:#fff}.sl_ch .sl_b.sl_mal{background:#c99a8a}" +
    ".sl_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.sl_pt i{width:12px;height:12px;border-radius:50%;background:#d8c9a8}.sl_pt i.on{background:#7a5a2e}" +
    "@media (max-width:560px){#sl_boite{padding:12px}.sl_be{flex:1 1 40%}}";
  document.head.appendChild(s);
}
function so_touches() { try { return touches; } catch (e) { return {}; } }
function so_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; SO.fenetre = false;
  so_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function so_fenetre(titre, html, boutons, texteVoix, touchesF, apres) {
  so_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  so_sauf(() => { for (const k in so_touches()) so_touches()[k] = false; });
  SO.fenetre = true;
  fond = document.createElement("div"); fond.id = "sl_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "sl_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  if (apres) apres(b);
  const nav = document.createElement("div"); nav.className = "sl_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "sl_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "sl_b sl_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "sol" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "sl_b sl_g"; fer.id = "sl_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => { so_fermer(); so_rappel(); }); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); so_fermer(); so_rappel(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function so_rappel() { if (SO.ouvert >= 0) so_msg("La planche est levée : appuie sur E près d'elle pour la reposer.", 4200); }

// ---------- fenêtres : sous la planche, la loupe, les règles, le jeu ----------
function so_ouvrirSous(i, message) {
  const s = SO.sites[i], d = so_donnees(); if (!s || !d) return;
  const saison = so_saison();
  let h = "";
  if (message) h += "<p class='sl_p sl_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='sl_p'>Tu as soulevé " + esc(s.d.nom) + " tout doucement. La terre est " + esc(so_humTexte(d.hum)) + (saison === "hiver" ? " et c'est l'hiver : les petites bêtes sont moins nombreuses, beaucoup dorment plus profond." : ".") + "</p>";
  if (!s.bs.length) h += "<p class='sl_p sl_dom'>Rien aujourd'hui : elles sont cachées plus profond. Ce n'est pas grave !</p>";
  else h += "<p class='sl_p'>Touche une bête (ou le chiffre) pour l'observer à la loupe. On regarde sans toucher.</p>";
  h += "<div class='sl_gr' id='sl_gr'></div>";
  h += "<p class='sl_p sl_s'>Quand tu as fini, on repose " + esc(s.d.nom) + " exactement comme avant.</p>";
  const T = {}; s.bs.forEach((id, k) => { T[String(k + 1)] = () => so_loupe(i, id); }); T.r = () => so_reposer(i); T.R = T.r;
  const voix = (message || "") + " Tu as soulevé " + s.d.nom + ". La terre est " + so_humTexte(d.hum) + ". " + (s.bs.length ? "Tu vois : " + s.bs.map(id => FICHES[id].nom).join(", ") + ". " : "Rien aujourd'hui. ") + "Quand tu as fini, repose " + s.d.nom + " comme avant.";
  so_fenetre("Sous " + (s.d.id === "planche" ? "la planche" : "la pierre"), h, [
    { t: "Reposer " + s.d.nom + " (R)", cl: "sl_v", f: () => so_reposer(i) },
    { t: "Les règles", cl: "sl_g", f: () => so_regles(i) },
  ], voix, T, b => {
    const gr = b.querySelector("#sl_gr");
    s.bs.forEach((id, k) => {
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "sl_be"; bt.setAttribute("aria-label", "Observer à la loupe : " + FICHES[id].nom);
      bt.appendChild(so_canvas(id, 180, 120, false)); const sp = document.createElement("span"); sp.innerHTML = "<b>" + (k + 1) + ".</b> " + esc(FICHES[id].nom) + (d.vues[id] ? " ✔" : ""); bt.appendChild(sp);
      bt.addEventListener("click", () => so_loupe(i, id)); gr.appendChild(bt);
    });
  });
}
function so_loupe(i, id) {
  const F = FICHES[id]; if (!F) return;
  const rec = so_fiche(id);
  let h = "<div class='sl_pt' aria-hidden='true'>" + ESPECES.map(k => "<i class='" + (so_donnees().vues[k] ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div id='sl_lp'></div>";
  h += "<div class='sl_dom'><b>" + esc(F.nom) + "</b><p class='sl_p'>" + esc(F.t) + "</p></div><div class='sl_dom'><b>Le savais-tu ?</b><p class='sl_p'>" + esc(F.s) + "</p></div>";
  if (rec) h += "<p class='sl_p sl_ok' role='status'>" + esc(rec.trim()) + "</p>";
  so_fenetre("À la loupe : " + F.nom, h, [
    { t: "Retour sous la planche", cl: "sl_v", f: () => so_ouvrirSous(i) },
    { t: "Reposer (R)", f: () => so_reposer(i) },
  ], F.nom + ". " + F.t + " Le savais-tu ? " + F.s + rec, { "1": () => so_ouvrirSous(i), r: () => so_reposer(i), R: () => so_reposer(i) }, b => {
    const c = so_canvas(id, 360, 360, true, "sl_loupe"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Dessin agrandi : " + F.nom); b.querySelector("#sl_lp").appendChild(c); const lg = document.createElement("p"); lg.className = "sl_p sl_s"; lg.style.textAlign = "center"; lg.textContent = "Sous la loupe : " + (LEGENDE[id] || ""); b.querySelector("#sl_lp").appendChild(lg);
  });
}
function so_regles(i) {
  const rec = so_fiche("regles");
  so_fenetre("Les règles de l'observateur du sol", "<div class='sl_dom'><b>" + esc(PAGE_REGLES.t) + "</b><p class='sl_p'>" + esc(PAGE_REGLES.s) + "</p></div>" + (rec ? "<p class='sl_p sl_ok' role='status'>" + esc(rec.trim()) + "</p>" : ""),
    [{ t: i >= 0 ? "Retour" : "Fermer", cl: "sl_v", f: () => (i >= 0 ? so_ouvrirSous(i) : so_fermer()) }], PAGE_REGLES.t + ". " + PAGE_REGLES.s, { "1": () => (i >= 0 ? so_ouvrirSous(i) : so_fermer()) });
}

// ---------- le petit jeu « Qui aide le sol ? » ----------
let jeuS = null;
function so_jeuDebut(retour) {
  const d = so_donnees(); if (!d) return;
  const dep = Math.floor(Math.random() * QUESTIONS.length), L = [];
  for (let k = 0; k < 3; k++) L.push((dep + k) % QUESTIONS.length);
  jeuS = { L, m: 0, faute: 0, retour: retour };
  so_jeuManche();
}
function so_jeuManche(msg, bon) {
  const d = so_donnees(); if (!d || !jeuS) return;
  const Q = QUESTIONS[jeuS.L[jeuS.m]];
  let h = "<div class='sl_pt' aria-hidden='true'>" + jeuS.L.map((x, k) => "<i class='" + (k <= jeuS.m ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<p class='sl_p'><b>Manche " + (jeuS.m + 1) + " sur 3</b> : " + esc(Q.q) + "</p><div class='sl_ch' id='sl_ch'></div><div id='sl_rep'>" + (msg ? "<p class='sl_p " + (bon ? "sl_ok" : "sl_no") + "' role='status'>" + esc(msg) + "</p>" : "") + "</div>";
  const T = {}; Q.c.forEach((x, k) => { T[String(k + 1)] = () => so_jeuRep(k); });
  so_fenetre("Qui aide le sol ?", h, [], "Qui aide le sol ? Manche " + (jeuS.m + 1) + ". " + Q.q + " " + Q.c.map((x, k) => (k + 1) + ", " + x + ". ").join("") + (msg || ""), T, b => {
    const ch = b.querySelector("#sl_ch");
    Q.c.forEach((x, k) => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "sl_b" + (bon && k === Q.b ? " sl_bon" : ""); bt.textContent = (k + 1) + ". " + x; if (bon) bt.disabled = true; bt.addEventListener("click", () => so_jeuRep(k)); ch.appendChild(bt); });
    if (bon) { const nav = document.createElement("div"); nav.className = "sl_nav"; const nx = document.createElement("button"); nx.type = "button"; nx.className = "sl_b sl_v"; nx.id = "sl_suite"; nx.textContent = jeuS.m >= 2 ? "Terminer" : "Manche suivante"; nx.addEventListener("click", () => { if (jeuS.m >= 2) so_jeuFin(); else { jeuS.m++; so_jeuManche(); } }); b.querySelector("#sl_rep").appendChild(nx); setTimeout(() => nx.focus(), 30); }
  });
}
function so_jeuRep(k) {
  if (!jeuS) return;
  const Q = QUESTIONS[jeuS.L[jeuS.m]];
  if (k === Q.b) { so_jeuManche("Bravo ! " + Q.ex, true); }
  else { jeuS.faute++; so_jeuManche("Pas tout à fait, ce n'est pas grave. " + Q.ex + " Essaie encore !", false); }
}
function so_jeuFin() {
  const d = so_donnees(); if (!d || !jeuS) return;
  const jour = so_jour(), prem = d.jeu.n === 0, parfait = jeuS.faute === 0;
  const pieces = prem ? PIECES_JEU : (d.jeu.jour !== jour ? PIECES_JEU_JOUR : 0);
  d.jeu.n++; if (parfait) d.jeu.parfait++; d.jeu.jour = jour;
  so_donner(pieces);
  so_sauf(() => ajouterAuJournal("J'ai joué à « Qui aide le sol ? » : " + (parfait ? "sans aucune erreur !" : "j'ai appris plein de choses.")));
  so_sauf(() => sonEffet("soin")); so_sauf(() => sauver());
  const rt = jeuS.retour; jeuS = null;
  so_fenetre("Bravo !", "<p class='sl_p sl_ok' role='status'>Le sol a de bons amis ! " + (parfait ? "Tout juste du premier coup." : "Les erreurs, c'est comme ça qu'on apprend.") + (pieces ? " (+" + pieces + " pièces)" : " (les pièces reviennent demain)") + "</p><p class='sl_p'>Les vers, les cloportes, les iules et les carabes travaillent beaucoup pour la terre du jardin.</p>",
    [{ t: "Rejouer", cl: "sl_v", f: () => so_jeuDebut(rt) }, { t: "Menu", cl: "sl_g", f: () => so_menu() }], "Bravo ! Le sol a de bons amis.", { "1": () => so_jeuDebut(rt), "2": () => so_menu() });
}

// ---------- le menu (accessible près du compost, touche E sans planche levée, ou depuis le carnet) ----------
function so_menu() {
  const d = so_donnees(); if (!d) return;
  let h = "<p class='sl_p'>Près du compost, une vieille planche et une pierre plate abritent de petites bêtes. " + esc(REGLES) + "</p>";
  h += "<p class='sl_p'>Bêtes observées : <b>" + so_nbVues(d) + " sur 5</b>" + (solComplet(so_partie()) ? " · 🏆 Explorer le sol" : "") + " · La terre est " + esc(so_humTexte(d.hum)) + ".</p>";
  so_fenetre("Les petites bêtes du sol", h, [
    { t: "Qui aide le sol ? (jeu)", cl: "sl_v", f: () => so_jeuDebut() },
    { t: "Les règles", cl: "sl_g", f: () => so_regles(-1) },
    { t: "Voir le carnet", cl: "sl_g", f: () => so_versCarnet() },
  ], "Les petites bêtes du sol. Bêtes observées : " + so_nbVues(d) + " sur 5. " + REGLES, { "1": () => so_jeuDebut(), "2": () => so_regles(-1) });
}
function so_versCarnet() {
  so_fermer(); so_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "sol"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function ouvrirSol() { if (SO.pret && so_partie()) so_menu(); }

// ---------- l'invite « Appuie sur E » ----------
function so_site(p) {
  let m = -1, dm = 2.6;
  SO.sites.forEach((s, i) => { const dd = Math.hypot(p.x - s.c.x, p.z - s.c.z); if (dd < dm) { dm = dd; m = i; } });
  return m;
}
function solProche(p) {
  if (!SO.pret || !p || !so_partie() || !SO.sites.length) return null;
  const i = so_site(p);
  if (i >= 0) {
    const s = SO.sites[i];
    if (s.etat === 1) return { texte: "Appuie sur E pour regarder les petites bêtes ou reposer " + s.d.nom, faire: () => so_ouvrirSous(i) };
    return { texte: "Appuie sur E pour soulever doucement " + s.d.nom, faire: () => so_soulever(i) };
  }
  return null;
}

// ---------- chaque image ----------
function majSol(dt, t, jp) {
  if (!SO.pret || !jp) return;
  const p = so_partie();
  if (SO.laPartie !== p) { SO.laPartie = p; SO.dernier = 9; }
  SO.t = t || 0;
  // animation (planche levée / reposée)
  const reduit = so_reduit();
  SO.sites.forEach(s => {
    const cible = s.etat, ecart = cible - s.anim;
    if (Math.abs(ecart) > 0.001) { s.anim = reduit ? cible : s.anim + Math.sign(ecart) * Math.min(Math.abs(ecart), (dt || 0.016) / 0.8); so_appliquer(s); }
  });
  SO.dernier += dt;
  if (SO.dernier < 1) return;
  const acc = SO.dernier; SO.dernier = 0;
  const pres = SO.c ? Math.hypot(jp.x - SO.c.x, jp.z - SO.c.z) : 999;
  SO.groupe.visible = pres < 130;
  if (p) {
    const d = so_donnees();
    if (d) {   // l'humidité de la terre monte avec la pluie et baisse doucement quand il fait sec
      const m = so_meteoIci();
      if (m === "pluie" || m === "orage") d.hum = Math.min(1, d.hum + acc * 0.02);
      else if (m === "neige") d.hum = Math.min(1, d.hum + acc * 0.008);
      else d.hum = Math.max(0, d.hum - acc * 0.0035);
    }
    // une planche encore levée : message doux quand on s'éloigne ; remise en place toute seule si on est très loin
    if (SO.ouvert >= 0 && !SO.fenetre) {
      const s = SO.sites[SO.ouvert], dd = Math.hypot(jp.x - s.c.x, jp.z - s.c.z);
      SO.avert -= acc;
      if (dd > 45) { s.etat = 0; SO.ouvert = -1; so_montrerBestioles(null); so_msg("Quelqu'un a remis la planche en place. Pense à la reposer toi-même !", 5000); }
      else if (dd > 6 && SO.avert <= 0) { SO.avert = 8; so_msg("Remets la planche comme avant : c'est la maison des petites bêtes.", 4500); }
    }
  }
}

function construireSol(scene, monde) {
  SO.scene = scene; SO.monde = monde;
  if (SO.groupe && SO.groupe.parent) SO.groupe.parent.remove(SO.groupe);
  SO.groupe = new THREE.Group(); scene.add(SO.groupe);
  SO.obs = []; SO.laPartie = null; SO.ouvert = -1; SO.sites = [];
  SO.c = so_place(monde);
  so_construire();
  SO.pret = true;
}

// ---------- l'onglet « Sol » du carnet ----------
function solHtml() {
  const d = so_donnees();
  let h = "<div id='sl_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪱 Les petites bêtes du sol</h3><button type='button' class='k_btn' onclick='solEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les petites bêtes apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Près du compost et du potager, une vieille planche et une pierre plate. Appuie sur E pour les soulever doucement, regarde à la loupe, puis repose-les comme avant. " + esc(REGLES) + "</p>";
  h += "<p><b>" + so_nbVues(d) + " bête" + (so_nbVues(d) > 1 ? "s" : "") + " sur 5</b>" + (solComplet(so_partie()) ? " · 🏆 Trophée « Explorer le sol »" : "") + " · jeu « Qui aide le sol ? » joué " + d.jeu.n + " fois.</p>";
  ESPECES.forEach(id => {
    const F = FICHES[id];
    h += d.vues[id]
      ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #b7a27c;display:flex;gap:10px;align-items:flex-start'><img src='" + so_img(id, 150, 100) + "' alt='Dessin : " + esc(F.nom) + "' style='width:110px;height:auto;border-radius:8px;flex:none'><div><b>" + esc(F.nom) + "</b><br>" + esc(F.t) + "<br><i>Le savais-tu ? " + esc(F.s) + "</i></div></div>"
      : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : soulève doucement la planche ou la pierre plate, près du compost" + (id === "escargot" ? " (surtout après la pluie, et pas en hiver)." : ".") + "</div>";
  });
  h += d.vues.regles ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #b7a27c'><b>" + esc(PAGE_REGLES.t) + "</b><br>" + esc(PAGE_REGLES.s) + "</div>" : "";
  h += "<p><button type='button' class='k_btn' onclick='ouvrirSolJeu()'>Jouer à « Qui aide le sol ? »</button></p></div>";
  return h;
}
function ouvrirSolJeu() { so_sauf(() => { if (typeof fermerCarnet === "function") fermerCarnet(); }); setTimeout(() => { if (SO.pret) so_jeuDebut(); }, 80); }
function solEcouter() { so_sauf(() => { const el = document.getElementById("sl_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "sol" }); }); }

function solEssais() {
  const d = so_donnees();
  return { pret: SO.pret, c: SO.c, sites: SO.sites.map(s => ({ x: s.c.x, z: s.c.z, etat: s.etat, anim: s.anim, bs: s.bs, rot: s.h.rotation.z })), obstacles: SO.obs.length, donnees: d, fenetre: SO.fenetre,
    objets: SO.groupe ? SO.groupe.children.length : 0, tirer: so_tirer, soulever: so_soulever, reposer: so_reposer, jeu: so_jeuDebut, menu: so_menu, ouvert: () => SO.ouvert,
    visibles: () => SO.bestioles.filter(m => m.visible).length, regles: so_regles, loupe: so_loupe };
}

window.construireSol = construireSol; window.majSol = majSol; window.solProche = solProche; window.ouvrirSol = ouvrirSol; window.ouvrirSolJeu = ouvrirSolJeu;
window.solHtml = solHtml; window.solEcouter = solEcouter; window.solComplet = solComplet; window.solEssais = solEssais; window.solRetirerObstacles = so_retirerObstacles;
})();
