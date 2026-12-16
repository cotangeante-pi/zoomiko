// engrenages.js : LES ENGRENAGES (A-FAIRE section 48, Codeur 225).
// Dans la fenêtre de l'atelier de Charlie (famille « Forces et machines », avec le levier, la poulie et le plan incliné) : deux roues dentées qui s'engrènent vraiment (même pas de dent), une roue au milieu, la chaîne du vélo.
//   On règle les roues (nombre de dents), on devine (sans pénalité) le SENS, la VITESSE ou le NOMBRE DE TOURS de la roue menée, puis on regarde tourner la menante pendant un tour.
// FAITS VRAIS : deux roues dentées qui s'engrènent tournent en sens contraire ; avec une roue au milieu, la première et la dernière tournent dans le même sens (la roue du milieu ne change pas le nombre de tours) ;
//   pour 1 tour de la menante, Zmenante dents passent : la menée fait Zmenante ÷ Zmenée tour (12 dents qui mènent 36 dents : 12 ÷ 36 = 1/3 de tour) ; en sens contraire : angle menée = -angle menante x Zmenante ÷ Zmenée ;
//   petite roue qui mène une grande : la grande tourne moins vite mais pousse avec plus de force (on néglige les frottements) ; grande qui mène petite : plus vite, moins de force ;
//   chaîne de vélo : plateau et pignon tournent dans le MÊME sens, avec le même rapport de dents. Exemples vrais : vélo, horloge mécanique, batteur à œufs à manivelle, essoreuse à salade, boîte de vitesses (simple).
// DESSIN : canvas 2D, le pas des dents est le même pour toutes les roues (rayon = dents x m ÷ 2) ; la phase de chaque roue est calculée pour que les dents entrent exactement dans les creux de la voisine
//   (phi2 = pi - (R1 x phi1 + pi x m / 2) ÷ R2). Immédiat si « réduire les animations ».
// Sécurité : on ne met jamais les doigts dans des engrenages ou une chaîne qui tournent.
// INTERFACE (globales) : engrenagesOuvrir() ; engrenagesHtml() / engrenagesEcouter() : onglet du carnet ; engrenagesComplet(partie) : trophée ; engrenagesEssais()
// DONNÉES : partie.engrenages = { v, defi: jour, sens: jour, vitesse: jour, tours: jour, inter: jour, chaine: jour, vues: { roues, tours, force, vie : 1 }, bons, essais, tour }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2;
const W = 330, H = 186, FOND = "#f3f1e8", CY = 70, PI = Math.PI;
const LA = [8, 12, 16, 24], LB = [8, 12, 24, 36], LC = [12, 24], CA = [24, 36, 48], CB = [8, 12, 16, 24];   // dents proposées : menante, menée, roue du milieu ; plateau, pignon
const SCH = ["2", "3", "c"];
const SCHN = { "2": "2 roues", "3": "3 roues (une roue au milieu)", "c": "Chaîne de vélo" };
const SECURITE = "Ne mets jamais les doigts dans des engrenages ni dans une chaîne qui tournent : ils pincent très fort. Garde cheveux, écharpe et lacets loin d'eux, et demande à un adulte.";
const SECURITE_PLUS = "Ici, les roues sont dessinées et rien n'est dangereux.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const IDS_FICHES = ["roues", "tours", "force", "vie"];
const CLES = ["sens", "vitesse", "tours", "inter", "chaine"];
const FICHES = {
  roues: { nom: "Des roues qui s'engrènent", ico: "⚙️",
    t: "Un engrenage, ce sont des roues dentées dont les dents entrent dans les creux de la roue voisine. Quand on tourne la première (la menante), elle pousse la seconde (la menée). Deux roues qui s'engrènent tournent toujours en sens contraire : si l'une tourne comme les aiguilles d'une montre, l'autre tourne dans l'autre sens. Avec une troisième roue au milieu, la première et la dernière tournent dans le même sens : la roue du milieu change deux fois le sens. Dans la chaîne d'un vélo, la chaîne relie le plateau (avec les pédales) et le pignon (de la roue arrière) : ils tournent dans le même sens." },
  tours: { nom: "Compter les dents", ico: "🔢",
    t: "Pour savoir combien de tours fait la roue menée, on compte les dents. Quand la menante fait un tour, il passe autant de dents qu'elle en a. Exemple : une menante de 12 dents qui mène une menée de 36 dents. Pour un tour de la menante, 12 dents passent, mais la menée en a 36 : elle n'avance que de 12 dents sur 36, c'est 12 ÷ 36 = 1/3 de tour. Il faut trois tours de la menante pour un tour de la menée. Si c'est l'inverse (36 dents qui mènent 12 dents), la menée fait 36 ÷ 12 = 3 tours. La roue du milieu ne change pas ce calcul : seul compte le nombre de dents de la première et de la dernière." },
  force: { nom: "Moins vite, mais plus de force", ico: "💪",
    t: "Une petite roue qui mène une grande roue : la grande tourne moins vite, mais elle pousse avec plus de force. Une grande roue qui mène une petite : la petite tourne plus vite, mais avec moins de force. On gagne en force et on perd en vitesse, ou l'inverse : c'est la même idée que le levier, la poulie et le plan incliné (en vrai, les frottements font perdre un peu). Sur un vélo, pour monter une côte, on choisit un petit plateau ou un grand pignon : on pédale plus facilement mais on avance moins à chaque tour de pédales." },
  vie: { nom: "Des engrenages dans la vie", ico: "🚲",
    t: "Le vélo : la chaîne relie le plateau et le pignon (par exemple 36 dents devant et 12 dents derrière : la roue arrière fait 3 tours pour un tour de pédales). L'horloge mécanique : des roues dentées de tailles différentes font tourner l'aiguille des minutes 12 fois plus vite que celle des heures. Le batteur à œufs à manivelle : une grande roue qui mène de petites roues fait tourner les fouets très vite. L'essoreuse à salade à manivelle fait tourner le panier plus vite que la main. La boîte de vitesses simple : en changeant de paire de roues, on choisit plus de force ou plus de vitesse." }
};
// les défis qui tournent : le montage (s), le rapport demandé (n tours de la menée pour d tours de la menante), la phrase
const DEFIS = [
  { s: "2", n: 3, d: 1, ph: "Avec 2 roues, fais faire 3 tours à la roue menée pour 1 tour de la menante" },
  { s: "3", n: 1, d: 2, ph: "Avec 3 roues, fais faire un demi-tour à la roue menée pour 1 tour de la menante" },
  { s: "c", n: 4, d: 1, ph: "Avec la chaîne du vélo, fais faire 4 tours au pignon pour 1 tour du plateau" },
  { s: "2", n: 1, d: 3, ph: "Avec 2 roues, fais faire seulement 1/3 de tour à la roue menée pour 1 tour de la menante" },
  { s: "3", n: 2, d: 1, ph: "Avec 3 roues, fais faire 2 tours à la roue menée pour 1 tour de la menante" },
  { s: "c", n: 2, d: 1, ph: "Avec la chaîne du vélo, fais faire 2 tours au pignon pour 1 tour du plateau" }
];

// ---------- petits outils ----------
function eng_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function eng_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function eng_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function eng_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function eng_ou() { return window.atelierOutils || null; }
function eng_jour() { const a = eng_amb(); return a && eng_num(a.jour) ? Math.floor(a.jour) : 0; }
function eng_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function eng_donner(n) { const p = eng_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; eng_sauf(() => majEquipe()); eng_sauf(() => sonEffet("piece")); } }
function eng_trophee() {
  let tro = ""; const p = eng_partie();
  eng_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) eng_sauf(() => sauver());
  return tro;
}
function eng_pgcd(a, b) { return b ? eng_pgcd(b, a % b) : a; }
function eng_red(n, d) { const g = eng_pgcd(n, d) || 1; return [n / g, d / g]; }
function eng_tour(n) { return n === 1 ? "tour" : "tours"; }
function eng_frac(n, d) {   // « 3 tours », « 1/3 de tour », « 3/2 de tour (environ 1,5 tour) »
  const r = eng_red(n, d); n = r[0]; d = r[1];
  if (d === 1) return n + " " + eng_tour(n);
  const dec = Math.round(n / d * 10) / 10;
  return n > d ? n + "/" + d + " tours (" + (Math.abs(dec - n / d) < 1e-9 ? "soit " : "environ ") + String(dec).replace(".", ",") + " tour" + (dec >= 2 ? "s" : "") + ")" : n + "/" + d + " de tour";
}
function eng_dec(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }
// la configuration à partir des rangs choisis i = [montage, menante, menée, milieu]
function eng_liste(s, k) { return k === 1 ? (s === "c" ? CA : LA) : k === 2 ? (s === "c" ? CB : LB) : LC; }
function eng_cfg(i) {
  const s = SCH[i[0] % 3], a = eng_liste(s, 1), b = eng_liste(s, 2), c = eng_liste(s, 3);
  return { s, za: a[i[1] % a.length], zb: b[i[2] % b.length], zc: s === "3" ? c[i[3] % c.length] : 0 };
}
function eng_rapport(c) { return eng_red(c.za, c.zb); }               // tours de la menée pour 1 tour de la menante : [n, d]
function eng_memeSens(c) { return c.s !== "2"; }                      // 2 roues : sens contraire ; 3 roues : même sens ; chaîne : même sens
function eng_donnees() {
  const p = eng_partie(); if (!p) return null;
  let d = p.engrenages;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.engrenages = {};
  d.v = 1;
  ["defi"].concat(CLES).forEach(k => { if (!(eng_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = eng_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = eng_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = eng_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function eng_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function engrenagesComplet(p) { try { const d = p && p.engrenages; return !!d && ["defi"].concat(CLES).every(k => eng_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- la géométrie : mêmes dents partout, phase calculée pour que les dents s'engrènent ----------
function eng_roues(c) {
  if (c.s === "3") return [{ z: c.za, role: "a" }, { z: c.zc, role: "m" }, { z: c.zb, role: "b" }];
  return [{ z: c.za, role: "a" }, { z: c.zb, role: "b" }];
}
function eng_pas(c) {   // m : rayon = dents x m ÷ 2 ; choisi pour que tout tienne dans le dessin
  const R = eng_roues(c), somme = R.reduce((t, r) => t + r.z, 0), zmax = Math.max.apply(null, R.map(r => r.z));
  const largeur = c.s === "c" ? (W - 24 - 40) / (somme + 2) : (W - 24) / (somme + 2);
  return Math.min(largeur, 125 / (zmax + 2), 6);
}
function eng_pos(c) {   // [{ z, role, x, y, R }]
  const m = eng_pas(c), L = eng_roues(c).map(r => ({ z: r.z, role: r.role, R: r.z * m / 2, y: CY }));
  if (c.s === "c") {
    const d = L[0].R + L[1].R + 40, x0 = (W - (L[0].R + d + L[1].R)) / 2 + L[0].R; L[0].x = x0; L[1].x = x0 + d;
  } else {
    const tot = L.reduce((t, r) => t + 2 * r.R, 0); let x = (W - tot) / 2;
    L.forEach(r => { r.x = x + r.R; x += 2 * r.R; });
  }
  return { m, L };
}
// angles des roues quand la menante a tourné de alpha (radians, sens des aiguilles d'une montre) : phi[k] = angle d'une dent de la roue k
function eng_angles(c, alpha) {
  const g = eng_pos(c), m = g.m, L = g.L, phi = [alpha];
  if (c.s === "c") phi.push(alpha * c.za / c.zb);   // chaîne : même sens, angle menée = + angle menante x Zmenante ÷ Zmenée
  else for (let k = 1; k < L.length; k++) phi.push(PI - (L[k - 1].R * phi[k - 1] + PI * m / 2) / L[k].R);   // engrenage : sens contraire, dents dans les creux
  return phi;
}

// ---------- le dessin ----------
function eng_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
const COUL = { a: ["#8fbbe6", "#2a5a8a", "#2a5a8a"], m: ["#d3d3cc", "#6a6a60", "#555"], b: ["#f2b866", "#8a5a1a", "#8a5a1a"] };
function eng_roue(ctx, r, m, phi, marque) {
  const p = 2 * PI / r.z, Rr = r.R - 1.0 * m, Rt = r.R + 0.9 * m, co = COUL[r.role];
  ctx.save(); ctx.translate(r.x, r.y); ctx.fillStyle = co[0]; ctx.strokeStyle = co[1]; ctx.lineWidth = 1.4; ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < r.z; i++) {
    const a = phi + i * p;
    ctx.lineTo(Math.cos(a - 0.3 * p) * Rr, Math.sin(a - 0.3 * p) * Rr);
    ctx.lineTo(Math.cos(a - 0.12 * p) * Rt, Math.sin(a - 0.12 * p) * Rt);
    ctx.lineTo(Math.cos(a + 0.12 * p) * Rt, Math.sin(a + 0.12 * p) * Rt);
    ctx.lineTo(Math.cos(a + 0.3 * p) * Rr, Math.sin(a + 0.3 * p) * Rr);
    ctx.arc(0, 0, Rr, a + 0.3 * p, a + 0.7 * p);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // une dent peinte en rouge pour compter les tours
  if (marque) {
    ctx.fillStyle = "#d63a2a"; ctx.beginPath();
    ctx.moveTo(Math.cos(phi - 0.3 * p) * Rr, Math.sin(phi - 0.3 * p) * Rr); ctx.lineTo(Math.cos(phi - 0.12 * p) * Rt, Math.sin(phi - 0.12 * p) * Rt);
    ctx.lineTo(Math.cos(phi + 0.12 * p) * Rt, Math.sin(phi + 0.12 * p) * Rt); ctx.lineTo(Math.cos(phi + 0.3 * p) * Rr, Math.sin(phi + 0.3 * p) * Rr); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // un rayon qui tourne avec la roue
  ctx.strokeStyle = co[2]; ctx.lineWidth = Math.max(2, r.R * 0.09); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(Math.cos(phi) * Rr * 0.2, Math.sin(phi) * Rr * 0.2); ctx.lineTo(Math.cos(phi) * Rr * 0.85, Math.sin(phi) * Rr * 0.85);
  ctx.moveTo(-Math.cos(phi) * Rr * 0.2, -Math.sin(phi) * Rr * 0.2); ctx.lineTo(-Math.cos(phi) * Rr * 0.85, -Math.sin(phi) * Rr * 0.85); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = co[1]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, Math.max(4, Math.min(9, r.R * 0.28)), 0, 7); ctx.fill(); ctx.stroke();
  if (r.R >= 22) eng_txt(ctx, String(r.z), 0, 4, 11, "#222", "center");
  ctx.restore();
}
function eng_arc(ctx, x, y, rayon, a0, sens, coul) {   // petite flèche courbe : sens = +1 (sens des aiguilles d'une montre) ou -1
  const a1 = a0 + sens * 1.7;
  ctx.save(); ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y, rayon, a0, a1, sens < 0); ctx.stroke();
  const px = x + Math.cos(a1) * rayon, py = y + Math.sin(a1) * rayon, tx = -Math.sin(a1) * sens, ty = Math.cos(a1) * sens, nx = Math.cos(a1), ny = Math.sin(a1);
  ctx.beginPath(); ctx.moveTo(px + tx * 7, py + ty * 7); ctx.lineTo(px + nx * 4.5, py + ny * 4.5); ctx.lineTo(px - nx * 4.5, py - ny * 4.5); ctx.closePath(); ctx.fill(); ctx.restore();
}
function eng_chaine(ctx, g, m, alpha) {   // la chaîne : deux droites tangentes et deux arcs ; les maillons avancent avec le plateau
  const A = g.L[0], B = g.L[1], D = B.x - A.x, q = (A.R - B.R) / D, t = Math.acos(Math.max(-1, Math.min(1, q)));
  ctx.save(); ctx.strokeStyle = "#3a3a3a"; ctx.lineWidth = 4; ctx.lineCap = "butt"; ctx.setLineDash([0.6 * PI * m, 0.4 * PI * m]); ctx.lineDashOffset = -(A.R * alpha);
  ctx.beginPath();
  ctx.moveTo(A.x + A.R * Math.cos(-t), A.y + A.R * Math.sin(-t)); ctx.lineTo(B.x + B.R * Math.cos(-t), B.y + B.R * Math.sin(-t));
  ctx.arc(B.x, B.y, B.R, -t, t, false);
  ctx.lineTo(A.x + A.R * Math.cos(t), A.y + A.R * Math.sin(t));
  ctx.arc(A.x, A.y, A.R, t, 2 * PI - t, false);
  ctx.stroke(); ctx.restore();
}
// S : { cfg, alpha (radians de la menante), revele (vrai : flèches de sens et sens écrit), fin (vrai : nombres exacts) }
function eng_scene(ctx, S) {
  const c = S.cfg, g = eng_pos(c), m = g.m, phi = eng_angles(c, S.alpha), L = g.L;
  ctx.save(); ctx.fillStyle = "#ddd6c4"; ctx.fillRect(0, CY + 66, W, 2); ctx.restore();
  L.forEach((r, k) => eng_roue(ctx, r, m, phi[k], r.role !== "m"));
  if (c.s === "c") eng_chaine(ctx, g, m, S.alpha);
  if (S.revele) {
    L.forEach((r, k) => {
      const sens = c.s === "2" || c.s === "3" ? (k % 2 === 0 ? 1 : -1) : 1;
      if (r.R >= 18) eng_arc(ctx, r.x, r.y, r.R * 0.55, -2.2, sens, "#b02a1d"); else eng_arc(ctx, r.x, r.y - r.R - 4, 8 + r.R * 0.2, -3.1, sens, "#b02a1d");
    });
  }
  // légende
  if (c.s === "3") {
    eng_txt(ctx, "■ menante " + c.za, 8, 148, 11, "#2a5a8a", "left"); eng_txt(ctx, "■ milieu " + c.zc, W / 2, 148, 11, "#555", "center"); eng_txt(ctx, "■ menée " + c.zb, W - 8, 148, 11, "#8a5a1a", "right");
  } else {
    eng_txt(ctx, "■ " + (c.s === "c" ? "plateau" : "menante") + " : " + c.za + " dents", 8, 148, 11, "#2a5a8a", "left");
    eng_txt(ctx, "■ " + (c.s === "c" ? "pignon" : "menée") + " : " + c.zb + " dents", W - 8, 148, 11, "#8a5a1a", "right");
  }
  const t1 = S.alpha / (2 * PI), t2 = t1 * c.za / c.zb, r = eng_rapport(c), nm = c.s === "c" ? ["plateau", "pignon"] : ["menante", "menée"];
  let ligne;
  if (S.fin) ligne = nm[0] + " : 1 tour · " + nm[1] + " : " + (r[0] > r[1] && r[1] > 1 ? eng_dec(r[0] / r[1]) + " tour" + (r[0] / r[1] >= 2 ? "s" : "") : eng_frac(r[0], r[1]).replace(/ \((environ|soit).*\)/, ""));
  else ligne = nm[0] + " : " + eng_dec(t1) + " " + eng_tour(t1 >= 2 ? 2 : 1) + " · " + nm[1] + " : " + eng_dec(t2) + " " + eng_tour(t2 >= 2 ? 2 : 1);
  eng_txt(ctx, ligne, 8, 164, 12, "#2a2a2a", "left");
  eng_txt(ctx, S.revele ? "Sens : " + (eng_memeSens(c) ? "le même" : "contraire") + " (flèches rouges)" : S.defi ? "Appuie sur « Essayer ces roues » (1 tour de la " + nm[0] + ")" : "Devine, puis regarde tourner (1 tour de la " + nm[0] + ")", 8, 178, 11, "#6a4a2a", "left");
}
function eng_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); eng_scene(ctx, S); }
const IMG = {};
function eng_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = eng_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; eng_peindre(cv, { cfg: { s: "2", za: 12, zb: 36, zc: 0 }, alpha: 2 * PI * 0.4, revele: true, fin: false }); return cv.toDataURL("image/png"); }) || "";
}
function eng_css() {
  if (document.getElementById("eng_css")) return;
  const s = document.createElement("style"); s.id = "eng_css";
  s.textContent = ".eng_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #8a7a4a;background:" + FOND + "}" +
    "@media (max-height:450px){.eng_intro{display:none}.eng_cv{width:auto;max-width:100%;height:40vh;aspect-ratio:330/186}}" +
    ".eng_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #8a7a4a}" +
    ".eng_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.eng_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".eng_cy{flex-wrap:nowrap;margin:3px 0}.eng_cy .eng_val{flex:1 1 0;min-width:0;max-width:17em}.eng_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "defi", i: [montage, menante, menée, milieu], sujet, anime, p, fin, revele, jeton, df, ... }
let JET = 0;
function eng_g(id) { return document.getElementById(id); }
function eng_stop() { JET++; if (ES) ES.anime = false; }
function eng_message(t) { const m = eng_g("eng_msg"); if (m) m.textContent = t; }
function eng_voir() { eng_sauf(() => { const c = eng_g(innerHeight > 450 ? "eng_cv" : "eng_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function eng_repeindre() {
  const cv = eng_g("eng_cv"); if (!cv || !ES) return;
  eng_sauf(() => eng_peindre(cv, { cfg: eng_cfg(ES.i), alpha: ES.alpha, revele: ES.revele, fin: ES.fin, defi: ES.mode === "defi" }));
}
function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
function eng_anim(fin) {
  const jeton = ++JET; ES.jeton = jeton; ES.revele = false; ES.fin = false;
  if (eng_reduit()) { ES.alpha = 2 * PI; ES.fin = true; ES.revele = true; ES.anime = false; eng_repeindre(); fin(); eng_maj(); return; }
  ES.anime = true; ES.alpha = 0; eng_maj();
  const dur = 3600, t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !eng_g("eng_cv")) return;
    const s = (now - t0) / dur;
    if (s >= 1) { ES.alpha = 2 * PI; ES.fin = true; ES.revele = true; ES.anime = false; eng_repeindre(); fin(); eng_maj(); return; }
    ES.alpha = 2 * PI * ease(s); eng_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
const QUEST = { sens: "La roue menée tournera dans le même sens que la menante, ou dans le sens contraire ?", vitesse: "Par rapport à la menante, la roue menée tournera…", tours: "Pour 1 tour de la menante, la menée fera…" };
const QUEST_C = { sens: "Le pignon tournera dans le même sens que le plateau, ou dans le sens contraire ?", vitesse: "Par rapport au plateau, le pignon tournera…", tours: "Pour 1 tour du plateau, le pignon fera…" };
const SUJETS = { sens: "le sens", vitesse: "la vitesse", tours: "le nombre de tours" };
function eng_options(c) {   // les 3 réponses pour « combien de tours » : la vraie et deux fausses classiques, la vraie à une place qui dépend des roues
  const r = eng_rapport(c), vus = [r[0] + "/" + r[1]], f = [r];
  [[r[1], r[0]], [1, 1], [r[0] * 2, r[1]], [r[0], r[1] * 2]].forEach(x => { const q = eng_red(x[0], x[1]), k = q[0] + "/" + q[1]; if (f.length < 3 && vus.indexOf(k) < 0) { vus.push(k); f.push(q); } });
  const place = (c.za + c.zb) % 3, rang = f.slice(1); rang.splice(place, 0, f[0]);
  return { l: rang.map(x => eng_frac(x[0], x[1])), vrai: place };
}
function eng_libelles() {
  const c = eng_cfg(ES.i);
  if (ES.sujet === "sens") return ["1. Même sens", "2. Sens contraire"];
  if (ES.sujet === "vitesse") return ["1. Plus vite", "2. Moins vite", "3. Pareil"];
  return eng_options(c).l.map((t, n) => (n + 1) + ". " + t);
}
const ROWS = [["eng_r0", "Montage"], ["eng_r1", "Menante"], ["eng_r2", "Menée"], ["eng_r3", "Roue du milieu"]];
function eng_nomLigne(k, c) {
  if (k === 0) return "Montage : " + SCHN[c.s];
  const chn = c.s === "c";
  if (k === 1) return (chn ? "Plateau : " : "Menante : ") + c.za + " dents";
  if (k === 2) return (chn ? "Pignon : " : "Menée : ") + c.zb + " dents";
  return "Roue du milieu : " + c.zc + " dents";
}
function eng_maj() {
  if (!ES) return;
  const c = eng_cfg(ES.i);
  [0, 1, 2, 3].forEach(k => {
    const v = eng_g("eng_v" + k), ligne = eng_g("eng_l" + k); if (v) v.textContent = eng_nomLigne(k, c);
    if (ligne) ligne.style.display = k === 3 && c.s !== "3" ? "none" : "";
    ["eng_m" + k, "eng_q" + k].forEach(i => { const e = eng_g(i); if (e) e.disabled = !!ES.anime; });
  });
  ["eng_p1", "eng_p2", "eng_p3", "eng_ok", "eng_sj"].forEach(i => { const e = eng_g(i); if (e) e.disabled = !!ES.anime; });
  if (ES.mode === "essai") {
    const lib = eng_libelles();
    ["eng_p1", "eng_p2", "eng_p3"].forEach((i, n) => { const e = eng_g(i); if (e) { e.textContent = lib[n] || ""; e.style.display = lib[n] ? "" : "none"; } });
    const s = eng_g("eng_sj"); if (s) s.textContent = "Je devine : " + SUJETS[ES.sujet] + " (changer)";
    const q = eng_g("eng_q"); if (q) q.textContent = c.s === "c" ? QUEST_C[ES.sujet] : QUEST[ES.sujet];
  }
  if (ES.mode === "defi") {
    const t = eng_g("eng_best"), r = eng_rapport(c);
    if (t) t.textContent = ES.essaye ? "Dernier essai : " + SCHN[c.s] + ", " + c.za + " dents qui mènent " + c.zb + " dents : " + eng_frac(r[0], r[1]).replace(/ \((environ|soit).*\)/, "") + (ES.fini ? " · réussi !" : "") : "";
  }
  eng_cvAria();
  eng_repeindre();
}
function eng_cvAria() {
  const cv = eng_g("eng_cv"); if (!cv || !ES) return;
  const c = eng_cfg(ES.i), chn = c.s === "c";
  cv.setAttribute("aria-label", (chn ? "Un plateau de " + c.za + " dents relié par une chaîne à un pignon de " + c.zb + " dents" : c.s === "3" ? "Trois roues dentées qui s'engrènent : " + c.za + ", " + c.zc + " et " + c.zb + " dents" : "Deux roues dentées qui s'engrènent : " + c.za + " dents et " + c.zb + " dents") + (ES.revele ? ". Pour 1 tour de la première, la dernière fait " + eng_frac(eng_rapport(c)[0], eng_rapport(c)[1]).replace(/ \((environ|soit).*\)/, "") + ", dans le " + (eng_memeSens(c) ? "même sens" : "sens contraire") : ""));
}
function eng_regler(k, sens) {   // k : 0 montage, 1 menante, 2 menée, 3 milieu
  if (!ES || ES.anime) return;
  const c0 = eng_cfg(ES.i);
  if (k === 0) { ES.i[0] = (ES.i[0] + sens + 3) % 3; const s = SCH[ES.i[0]]; ES.i[1] = Math.min(ES.i[1], eng_liste(s, 1).length - 1); ES.i[2] = Math.min(ES.i[2], eng_liste(s, 2).length - 1); }
  else { const n = eng_liste(c0.s, k).length; ES.i[k] = (ES.i[k] + sens + n) % n; }
  ES.alpha = 0; ES.revele = false; ES.fin = false; ES.pred = null;
  eng_maj();
  if (ES.mode === "essai") eng_message("Tu as changé les roues. Devine, puis regarde tourner la menante.");
  else eng_message("Choisis les roues, puis appuie sur « Essayer ces roues ».");
}
const CV = "<canvas id='eng_cv' class='eng_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Deux roues dentées qui s&#39;engrènent'></canvas>";
function eng_reglages() {
  let h = "";
  ROWS.forEach((r, k) => { h += "<div class='eng_rg eng_cy' id='eng_l" + k + "' role='group' aria-label='" + r[1] + "'><button type='button' class='ate_b' id='eng_m" + k + "' aria-label='" + r[1] + " : moins'>‹</button><span class='eng_val' id='eng_v" + k + "' aria-live='polite'></span><button type='button' class='ate_b' id='eng_q" + k + "' aria-label='" + r[1] + " : plus'>›</button></div>"; });
  return h;
}
function eng_branche() { [0, 1, 2, 3].forEach(k => { eng_g("eng_m" + k).addEventListener("click", () => eng_regler(k, -1)); eng_g("eng_q" + k).addEventListener("click", () => eng_regler(k, 1)); }); }
function eng_accueil(message) {
  const o = eng_ou(), d = eng_donnees(); if (!o || !d) return;
  eng_css(); eng_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Regarde ces roues dentées : quand la première tourne, elle pousse la seconde par ses dents. Dans quel sens tourne la seconde ? Plus vite ou moins vite ? Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>⚙️</span><div><b>Essayer les engrenages</b><div class='ate_s'>Deux roues, trois roues ou la chaîne du vélo : sens, vitesse, nombre de tours (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : les bonnes roues</b> " + (eng_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Choisis les roues pour obtenir le bon nombre de tours.</div></div></div>";
  h += "<p class='ate_p'>Sens : <b>" + (eng_num(d.sens) ? "vu" : "pas encore") + "</b> · vitesse : <b>" + (eng_num(d.vitesse) ? "vue" : "pas encore") + "</b> · tours : <b>" + (eng_num(d.tours) ? "vus" : "pas encore") + "</b> · roue du milieu : <b>" + (eng_num(d.inter) ? "vue" : "pas encore") + "</b> · chaîne : <b>" + (eng_num(d.chaine) ? "vue" : "pas encore") + "</b> · défi : <b>" + (eng_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + eng_nbVues(d) + " sur 4</b>" + (engrenagesComplet(eng_partie()) ? " · 🏆 Trophée « Engrenages »" : "") + "</p>";
  const b = [
    { t: "Essayer les engrenages", cl: "ate_v", f: () => eng_essai() },
    { t: "Défi : les bonnes roues", cl: eng_num(d.defi) ? "" : "ate_v", f: () => eng_defi() },
    { t: "Les fiches", cl: "", f: () => eng_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Les engrenages", h, b, (message || "") + " Les engrenages. Charlie : deux roues dentées qui s'engrènent tournent en sens contraire. Devine d'abord, puis regarde. " + SECURITE, { "1": () => eng_essai(), "2": () => eng_defi(), "3": () => eng_fiches() });
}
// --- essai libre ---
function eng_essai() {
  const o = eng_ou(), d = eng_donnees(); if (!o || !d) return;
  eng_css(); eng_stop();
  ES = { mode: "essai", i: [0, 1, 2, 0], sujet: "sens", alpha: 0, anime: false, revele: false, fin: false, jeton: 0, pred: null };
  let h = "<p class='ate_p eng_intro'><b>⚙️ Essayer les engrenages</b> : règle les roues avec les flèches, devine, puis regarde la roue bleue (la menante) faire un tour. Une dent est peinte en rouge pour compter.</p>" + CV;
  h += "<p class='ate_dom' id='eng_msg' role='status' aria-live='polite'>Pour l'instant : deux roues, la menante a 12 dents et la menée 36. Change les roues si tu veux, puis devine.</p>" + eng_reglages();
  h += "<div class='eng_rg'><button type='button' class='ate_b' id='eng_sj'></button></div><p class='ate_p'><b id='eng_q'></b></p><div class='eng_rg'><button type='button' class='ate_b ate_v' id='eng_p1'></button><button type='button' class='ate_b ate_v' id='eng_p2'></button><button type='button' class='ate_b ate_v' id='eng_p3'></button></div>";
  const b = [{ t: "Défi : les bonnes roues", cl: "", f: () => eng_defi() }, { t: "Les engrenages", cl: "ate_g", f: () => eng_accueil() }];
  o.fenetre("Essayer les engrenages", h, b, "Essayer les engrenages. Règle les roues, puis devine : 1, 2 ou 3. La roue bleue est la menante : elle fait un tour. " + SECURITE.split(".")[0] + ".", { "1": () => eng_pred(0), "2": () => eng_pred(1), "3": () => eng_pred(2) });
  eng_branche();
  eng_g("eng_p1").addEventListener("click", () => eng_pred(0)); eng_g("eng_p2").addEventListener("click", () => eng_pred(1)); eng_g("eng_p3").addEventListener("click", () => eng_pred(2));
  eng_g("eng_sj").addEventListener("click", () => {
    if (!ES || ES.anime) return;
    ES.sujet = ES.sujet === "sens" ? "vitesse" : ES.sujet === "vitesse" ? "tours" : "sens"; ES.alpha = 0; ES.revele = false; ES.fin = false; eng_maj();
    eng_message(ES.sujet === "sens" ? "Tu devines maintenant le sens de la roue menée." : ES.sujet === "vitesse" ? "Tu devines maintenant si la menée tourne plus vite, moins vite ou pareil." : "Tu devines maintenant le nombre de tours de la menée pour 1 tour de la menante.");
  });
  eng_maj();
}
function eng_texteSens(c) {
  if (c.s === "2") return "Deux roues dentées qui s'engrènent tournent en sens contraire : la menante tourne dans le sens des aiguilles d'une montre, la menée dans l'autre sens.";
  if (c.s === "3") return "La roue du milieu tourne dans le sens contraire de la première, et la dernière dans le sens contraire de celle du milieu : la première et la dernière tournent donc dans le même sens.";
  return "Dans la chaîne d'un vélo, le plateau et le pignon tournent dans le même sens : la chaîne les relie et passe de l'un à l'autre.";
}
function eng_texteTours(c) {
  const r = eng_rapport(c);
  let m = " En comptant les dents : " + c.za + " dents passent ; " + (c.s === "c" ? "le pignon" : "la menée") + " a " + c.zb + " dents : " + c.za + " ÷ " + c.zb + " = " + eng_frac(r[0], r[1]).replace(/ \((environ|soit).*\)/, "") + ".";
  if (c.s === "3") m += " La roue du milieu (" + c.zc + " dents) change le sens mais pas le nombre de tours : seules comptent la première et la dernière.";
  return m;
}
function eng_texteForce(c) {
  if (c.za === c.zb) return " Les deux roues ont le même nombre de dents : même vitesse, même force.";
  return c.za < c.zb ? " La petite roue mène la grande : la grande tourne moins vite, mais avec plus de force." : " La grande roue mène la petite : la petite tourne plus vite, mais avec moins de force.";
}
function eng_pred(choix) {
  const dn = eng_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  const c = eng_cfg(ES.i), sujet = ES.sujet;
  const nb = sujet === "sens" ? 2 : 3; if (choix >= nb) return;
  let vrai;
  if (sujet === "sens") vrai = eng_memeSens(c) ? 0 : 1;
  else if (sujet === "vitesse") vrai = c.za > c.zb ? 0 : c.za < c.zb ? 1 : 2;
  else vrai = eng_options(c).vrai;
  ES.pred = choix;
  eng_message("Tu as deviné. Regardons...");
  eng_anim(() => {
    const ok = choix === vrai; dn.essais++; if (ok) dn.bons++;
    const r = eng_rapport(c), tx = eng_frac(r[0], r[1]).replace(/ \((environ|soit).*\)/, "");
    let msg = ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ";
    if (sujet === "sens") msg += eng_texteSens(c);
    else if (sujet === "vitesse") msg += c.za === c.zb ? "Les deux roues ont autant de dents : elles tournent à la même vitesse." : (c.za > c.zb ? "plus vite" : "moins vite").replace(/^/, c.s === "c" ? "Le pignon tourne " : "La menée tourne ") + (c.s === "c" ? " que le plateau : pour 1 tour du plateau, il fait " : " que la menante : pour 1 tour de la menante, elle fait ") + tx + "." + eng_texteForce(c);
    else msg += (c.s === "c" ? "Pour 1 tour du plateau, le pignon fait " : "Pour 1 tour de la menante, la menée fait ") + tx + "." + eng_texteTours(c) + eng_texteForce(c);
    if (sujet !== "sens") msg += " " + (c.s === "c" ? "Le pignon" : "La menée") + (eng_memeSens(c) ? " tourne dans le même sens." : " tourne en sens contraire.");
    let nouveau = 0;
    const gain = k => { if (!eng_num(dn[k])) { dn[k] = eng_jour(); eng_donner(PIECES_VU); nouveau += PIECES_VU; } };
    gain(sujet); if (c.s === "3") gain("inter"); if (c.s === "c") gain("chaine");
    const reste = ["sens", "vitesse", "tours"].filter(k => !eng_num(dn[k]));
    if (reste.length) msg += " Essaie aussi de deviner " + reste.map(k => SUJETS[k]).join(" ou ") + " (bouton « Je devine »).";
    if (!eng_num(dn.inter) || !eng_num(dn.chaine)) msg += " Tu peux aussi essayer " + [!eng_num(dn.inter) ? "le montage à 3 roues" : "", !eng_num(dn.chaine) ? "la chaîne de vélo" : ""].filter(Boolean).join(" et ") + " (flèches de « Montage »).";
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + eng_trophee();
    eng_sauf(() => sauver()); eng_message(msg); eng_cvAria();
    eng_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    eng_sauf(() => sonEffet(ok ? "soin" : "clic")); eng_voir();
  });
}
// --- le défi ---
function eng_pareil(c, df) { return c.s === df.s && c.za * df.d === c.zb * df.n; }
function eng_possible(df) {   // le défi a toujours une solution : on la cherche dans tous les réglages permis
  for (let a = 0; a < eng_liste(df.s, 1).length; a++) for (let b = 0; b < eng_liste(df.s, 2).length; b++) for (let k = 0; k < (df.s === "3" ? LC.length : 1); k++) {
    const si = SCH.indexOf(df.s); if (eng_pareil(eng_cfg([si, a, b, k]), df)) return [si, a, b, k];
  }
  return null;
}
function eng_conseil(c, df) {
  if (c.s !== df.s) return "Il faut choisir le montage « " + SCHN[df.s] + " » (bouton ‹ ou › du montage).";
  const cible = df.n / df.d, r = c.za / c.zb;
  const A = c.s === "c" ? ["pignon", "plateau", "un pignon", "un plateau"] : ["menée", "menante", "une menée", "une menante"];
  return r < cible ? "Pas assez de tours : pour plus de tours, il faut " + A[2] + " avec moins de dents que " + (c.s === "c" ? "le plateau" : "la menante") + " (ou " + A[3] + " avec plus de dents)." : "Trop de tours : pour moins de tours, il faut " + A[2] + " avec plus de dents que " + (c.s === "c" ? "le plateau" : "la menante") + " (ou " + A[3] + " avec moins de dents).";
}
function eng_defi() {
  const o = eng_ou(), d = eng_donnees(); if (!o || !d) return;
  eng_css(); eng_stop();
  const df = DEFIS[d.tour % DEFIS.length];
  ES = { mode: "defi", i: [0, 0, 0, 0], alpha: 0, anime: false, revele: false, fin: false, jeton: 0, fini: false, essaye: false, df };
  let h = "<p class='ate_p eng_intro'><b>🏅 Défi : les bonnes roues</b> : " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre. Astuce : compte les dents (menante ÷ menée).</p>" + CV;
  h += "<p class='ate_p' id='eng_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='eng_msg' role='status' aria-live='polite'>Choisis les roues, puis appuie sur « Essayer ces roues ».</p>" + eng_reglages();
  h += "<div class='eng_rg'><button type='button' class='ate_b ate_v' id='eng_ok'>1. Essayer ces roues</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => eng_fiches() }, { t: "Les engrenages", cl: "ate_g", f: () => eng_accueil() }];
  o.fenetre("Défi : les bonnes roues", h, b, "Défi : " + df.ph + ". Appuie sur 1 pour essayer les roues.", { "1": () => eng_essayerDefi() });
  eng_branche(); eng_g("eng_ok").addEventListener("click", () => eng_essayerDefi());
  eng_maj();
}
function eng_essayerDefi() {
  const dn = eng_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  const df = ES.df, c = eng_cfg(ES.i);
  eng_message("Regardons tourner les roues...");
  eng_anim(() => {
    ES.essaye = true;
    const r = eng_rapport(c), tx = eng_frac(r[0], r[1]).replace(/ \((environ|soit).*\)/, "");
    let msg = SCHN[c.s] + " : " + c.za + " dents qui mènent " + c.zb + " dents, soit " + c.za + " ÷ " + c.zb + " = " + tx + " pour 1 tour " + (c.s === "c" ? "du plateau" : "de la menante") + ".";
    if (eng_pareil(c, df)) {
      ES.fini = true; msg += " Réussi : ce sont les bonnes roues !";
      if (!eng_num(dn.defi)) { dn.defi = eng_jour(); eng_donner(PIECES_DEFI); eng_sauf(() => ajouterAuJournal("J'ai choisi les bonnes roues dentées pour faire tourner une roue comme je voulais, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + eng_trophee(); }
      const q = eng_g("eng_ok"); if (q) { q.textContent = "Un autre défi"; q.onclick = () => { dn.tour++; eng_sauf(() => sauver()); eng_defi(); }; q.disabled = false; }
    } else msg += " Pas encore, ce n'est pas grave. " + eng_conseil(c, df);
    eng_sauf(() => sauver()); eng_message(msg); eng_cvAria();
    eng_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    eng_sauf(() => sonEffet(ES.fini ? "soin" : "clic")); eng_voir();
  });
}

// ---------- les fiches ----------
function eng_fiches(id) {
  const o = eng_ou(), d = eng_donnees(); if (!o || !d) return;
  eng_css(); eng_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + eng_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => eng_fiches(k) }));
    b.push({ t: "Les engrenages", cl: "ate_g", f: () => eng_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => eng_fiches(k); });
    return o.fenetre("Les fiches des engrenages", h, b, "Les fiches des engrenages. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; eng_donner(PIECES_FICHE); eng_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + eng_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "vie" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => eng_fiches() }];
  if (id === "force" && typeof levierOuvrir === "function") b.push({ t: "Voir le levier", cl: "", f: () => levierOuvrir() });
  if (id === "force" && typeof planinclineOuvrir === "function") b.push({ t: "Voir le plan incliné", cl: "", f: () => planinclineOuvrir() });
  b.push({ t: "Les engrenages", cl: "ate_g", f: () => eng_accueil() });
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => eng_fiches() });
}
function engrenagesOuvrir() { eng_accueil(); }

// ---------- l'onglet « Engrenages » du carnet ----------
function engrenagesHtml() {
  const d = eng_donnees();
  let h = "<div id='eng_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>⚙️ Les engrenages</h3><button type='button' class='k_btn' onclick='engrenagesEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les engrenages apparaissent quand une partie est lancée.</p></div>";
  eng_css();
  h += "<p>À l'atelier de Charlie, des roues dentées s'engrènent : deux roues tournent en sens contraire, avec une roue au milieu la première et la dernière tournent dans le même sens, et la chaîne du vélo fait tourner le plateau et le pignon dans le même sens. Pour savoir combien de tours fait la menée pour 1 tour de la menante, on calcule : dents de la menante ÷ dents de la menée. Par exemple, 12 dents qui mènent 36 dents, c'est 12 ÷ 36 = 1/3 de tour. Une petite roue qui mène une grande : la grande tourne moins vite mais avec plus de force. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · sens : <b>" + (eng_num(d.sens) ? "vu" : "pas encore") + "</b> · vitesse : <b>" + (eng_num(d.vitesse) ? "vue" : "pas encore") + "</b> · tours : <b>" + (eng_num(d.tours) ? "vus" : "pas encore") + "</b> · roue du milieu : <b>" + (eng_num(d.inter) ? "vue" : "pas encore") + "</b> · chaîne : <b>" + (eng_num(d.chaine) ? "vue" : "pas encore") + "</b> · défi : <b>" + (eng_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + eng_nbVues(d) + " sur 4</b>" + (engrenagesComplet(eng_partie()) ? " · 🏆 Trophée « Engrenages »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  const im = eng_image(); if (im && (d.essais || eng_num(d.defi))) h += "<img class='eng_im' alt='Deux roues dentées qui s&#39;engrènent : une petite roue bleue de 12 dents et une grande roue orange de 36 dents, avec des flèches rouges de sens' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function engrenagesEcouter() { eng_sauf(() => { const el = document.getElementById("eng_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "engrenages" }); }); }

function engrenagesEssais() {
  return { donnees: eng_donnees, accueil: eng_accueil, essai: eng_essai, defi: eng_defi, fiches: eng_fiches, etat: () => ES, cfg: eng_cfg, rapport: eng_rapport, angles: eng_angles, pos: eng_pos, options: eng_options,
    html: engrenagesHtml, pred: eng_pred, regler: eng_regler, essayer: eng_essayerDefi, DEFIS, possible: eng_possible, pareil: eng_pareil, peindre: eng_peindre, frac: eng_frac };
}
window.engrenagesOuvrir = engrenagesOuvrir; window.engrenagesHtml = engrenagesHtml; window.engrenagesEcouter = engrenagesEcouter; window.engrenagesComplet = engrenagesComplet; window.engrenagesEssais = engrenagesEssais;
eng_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("engrenages", "Engrenages", engrenagesHtml, "village"); });
})();
