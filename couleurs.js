// couleurs.js : LES COULEURS CACHÉES (A-FAIRE section 41, Codeur 194).
// À l'atelier de Charlie (famille « Mesurer »), une petite expérience de CHROMATOGRAPHIE : on choisit un feutre lavable (noir, vert, marron ou violet), on fait un trait sur une bande de papier absorbant,
// puis le bout de la bande trempe dans un peu d'eau. L'eau monte dans le papier, passe sous le trait et emporte les couleurs mélangées dans l'encre, certaines plus loin que d'autres :
// elles se séparent en taches. Avant de mouiller, on PRÉDIT ce qu'on va voir (sans pénalité : se tromper ne coûte rien). Dessin et animation en canvas 2D, lents ; « réduire les animations » : le résultat est tout de suite là.
// VRAI mais simplifié : les couleurs montrées sont des mélanges COURANTS pour des feutres à eau ; selon la marque, ce n'est pas exactement pareil (le texte dit « souvent »).
// 3 fiches (l'encre est un mélange ; le papier qui boit ; les couleurs cachées des feuilles, lien avec fetes.js sur la chlorophylle). Défi doux : les 4 feutres. Trophée annoncé à la fiche ou à l'expérience qui le complète.
// Aucun objet 3D. Onglet « Couleurs cachées » du carnet (les bandes obtenues).
//
// INTERFACE (globales) : couleursOuvrir() ; couleursHtml() / couleursEcouter() : onglet du carnet ; couleursComplet(partie) : trophée ; couleursEssais()
// DONNÉES : partie.couleurs = { v, bandes: { noir|vert|marron|violet : 1 }, justes: { feutre : 1 (prédiction juste au moins une fois) }, fiches: { encre, papier, automne : 1 }, defi (0/1) }
// Anciennes parties : rien, tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_BANDE = 3, PIECES_JUSTE = 1, PIECES_DEFI = 10, PIECES_FICHE = 2, DUREE = 13;
const W = 330, H = 290;
const COUL = { bleu: "#2e6fd6", jaune: "#f4d41c", rose: "#ec5a9c", rouge: "#d8322b", orange: "#f28a1e", violet: "#7d3fb4" };
// f : distance parcourue par la couleur, de 0 (reste au trait) à 1 (aussi loin que l'eau) ; a : intensité
const FEUTRES = [
  { id: "noir", nom: "noir", ink: "#26262b", ico: "⚫",
    pig: [{ n: "bleu", c: COUL.bleu, f: 0.27, a: 0.9 }, { n: "violet", c: COUL.violet, f: 0.46, a: 0.8 }, { n: "rose", c: COUL.rose, f: 0.66, a: 0.8 }, { n: "jaune", c: COUL.jaune, f: 0.87, a: 0.95 }],
    quoi: "du bleu, du violet, du rose et du jaune", juste: "Plusieurs couleurs, par exemple du bleu, du violet, du rose et du jaune", ordre: 1,
    note: "Le noir est souvent un mélange de bleu, de violet, de rose et de jaune, mais cela change d'un feutre à l'autre : chaque marque a sa recette." },
  { id: "vert", nom: "vert", ink: "#1f7d3c", ico: "🟢",
    pig: [{ n: "bleu", c: COUL.bleu, f: 0.33, a: 0.85 }, { n: "jaune", c: COUL.jaune, f: 0.8, a: 0.95 }],
    quoi: "du jaune et du bleu", juste: "Deux couleurs : du jaune et du bleu", ordre: 0,
    note: "Le vert est souvent un mélange de jaune et de bleu, comme quand on mélange deux peintures. Selon le feutre, la part de chacun change." },
  { id: "marron", nom: "marron", ink: "#6b4122", ico: "🟤",
    pig: [{ n: "bleu", c: "#3f86b8", f: 0.22, a: 0.5 }, { n: "rouge", c: COUL.rouge, f: 0.46, a: 0.85 }, { n: "orange", c: COUL.orange, f: 0.72, a: 0.9 }],
    quoi: "de l'orange, du rouge et un peu de bleu", juste: "Plusieurs couleurs : de l'orange, du rouge et un peu de bleu", ordre: 2,
    note: "Le marron est souvent fabriqué avec du rouge, de l'orange, et un peu de bleu ou de vert pour l'assombrir. Selon le feutre, ce n'est pas exactement pareil." },
  { id: "violet", nom: "violet", ink: "#5a2a88", ico: "🟣",
    pig: [{ n: "bleu", c: COUL.bleu, f: 0.3, a: 0.9 }, { n: "rose", c: COUL.rose, f: 0.72, a: 0.85 }],
    quoi: "du bleu et du rose", juste: "Deux couleurs : du bleu et du rose (ou du rouge)", ordre: 1,
    note: "Le violet est souvent un mélange de bleu et de rose ou de rouge : le bleu reste plutôt en bas, le rose monte plus haut. Selon le feutre, c'est un peu différent." }
];
const FEUTRE_ID = FEUTRES.map(f => f.id);
const FAUX = ["Une seule couleur : la même que le trait de feutre, qui monte tout entière", "Aucune couleur : le trait disparaît dans l'eau et il ne reste rien"];
const SECURITE = "On utilise seulement des feutres lavables à l'eau, jamais de feutre permanent ni produit fort. Pas de feutre à la bouche. Le verre d'eau est peu rempli, avec un adulte ; on essuie l'eau renversée.";
const FICHES = [
  { id: "encre", t: "L'encre est un mélange", s: "Le noir d'un feutre n'est pas toujours une seule couleur : c'est souvent un mélange de plusieurs encres colorées, par exemple du bleu, du rose, du jaune. Le vert est souvent du jaune et du bleu, le marron un mélange de rouge, d'orange et d'un peu de bleu. Ça change d'une marque à l'autre, mais l'idée reste la même : une couleur peut en cacher d'autres. Cette façon de séparer un mélange s'appelle la chromatographie." },
  { id: "papier", t: "Le papier qui boit l'eau", s: "Le papier absorbant est fait de minuscules fibres, avec de tout petits espaces entre elles. L'eau se glisse dans ces espaces et monte toute seule, même vers le haut, comme dans une éponge. En montant, elle passe sous le trait de feutre et emporte les couleurs. Mais chaque couleur n'est pas emportée aussi facilement : celles qui se dissolvent bien dans l'eau et qui s'accrochent peu au papier vont plus loin, les autres restent plus bas. Voilà pourquoi elles se séparent en bandes." },
  { id: "automne", t: "Les couleurs cachées des feuilles", s: "Les feuilles aussi ont des couleurs cachées. Le vert vient de la chlorophylle, qui capte la lumière du soleil pour que l'arbre fabrique sa nourriture. Il y en a tant qu'elle cache le jaune et l'orange, présents dans la feuille toute l'année. À l'automne, les jours raccourcissent et il fait plus frais : l'arbre arrête de fabriquer de la chlorophylle, le vert disparaît peu à peu et le jaune et l'orange se voient enfin. Le rouge de certaines feuilles, lui, est fabriqué à l'automne, dans la feuille, et n'était pas là avant. Les scientifiques peuvent séparer les couleurs d'une feuille comme on sépare celles d'un feutre." }
];
const FICHES_ID = FICHES.map(f => f.id);

// ---------- petits outils ----------
function cu_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cu_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function cu_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function cu_ou() { return window.atelierOutils || null; }
function cu_reduit() {
  try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
function cu_donner(n) { const p = cu_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cu_sauf(() => majEquipe()); cu_sauf(() => sonEffet("piece")); } }
function cu_trophee() {
  let tro = ""; const p = cu_partie();
  cu_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function cu_donnees() {
  const p = cu_partie(); if (!p) return null;
  let d = p.couleurs;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.couleurs = {};
  d.v = 1;
  const nett = (src, ids) => { const o = src && typeof src === "object" && !Array.isArray(src) ? src : {}, r = {}; for (const k of ids) if (o[k]) r[k] = 1; return r; };
  d.bandes = nett(d.bandes, FEUTRE_ID); d.justes = nett(d.justes, FEUTRE_ID); d.fiches = nett(d.fiches, FICHES_ID);
  d.defi = d.defi && cu_nbBandes(d) >= FEUTRES.length ? 1 : 0;
  return d;
}
function cu_nbBandes(d) { return d ? FEUTRE_ID.filter(k => d.bandes[k]).length : 0; }
function cu_nbFiches(d) { return d ? FICHES_ID.filter(k => d.fiches[k]).length : 0; }
function couleursComplet(p) {
  try { const d = p && p.couleurs; return !!d && !!d.bandes && !!d.fiches && typeof d.bandes === "object" && typeof d.fiches === "object" && FEUTRE_ID.every(k => d.bandes[k]) && FICHES_ID.every(k => d.fiches[k]); } catch (e) { return false; }
}
function cu_feutre(id) { return FEUTRES.find(f => f.id === id) || FEUTRES[0]; }
function cu_liste(f) { return f.pig.map(p => p.n).join(", "); }

// ---------- le dessin : bande de papier, trait, eau qui monte ----------
const BX0 = 118, BX1 = 212, BY0 = 46, BY1 = 262, LY = 206, EAU_Y = 236, FRONT0 = 258, FRONT1 = 66;
function cu_alea(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function cu_tache(ctx, x, y, w, h, col, a) {   // une tache aux bords doux : plusieurs ellipses empilées
  ctx.fillStyle = col;
  for (let i = 0; i < 6; i++) { const s = 1 - i * 0.14; ctx.globalAlpha = a * (0.1 + i * 0.1); ctx.beginPath(); ctx.ellipse(x, y, (w / 2) * s, (h / 2) * s, 0, 0, 6.2832); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function cu_scene(cv, S) {   // S : { f (feutre), prog (0 à 1) }
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), k = cv.width / W, F = S.f || FEUTRES[0], prog = Math.max(0, Math.min(1, S.prog || 0));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fond = ctx.createLinearGradient(0, 0, 0, cv.height); fond.addColorStop(0, "#e6f1f7"); fond.addColorStop(1, "#f1e8d2");
  ctx.fillStyle = fond; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = "#b98a54"; ctx.fillRect(0, 266, W, 24); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 266, W, 3);
  // le crayon sur lequel la bande est accrochée
  ctx.fillStyle = "#d9a441"; ctx.fillRect(58, 30, 214, 9); ctx.strokeStyle = "#8a6a1e"; ctx.lineWidth = 1.4; ctx.strokeRect(58, 30, 214, 9);
  ctx.fillStyle = "#e9b0a3"; ctx.fillRect(266, 30, 6, 9); ctx.fillStyle = "#3a3a3a"; ctx.beginPath(); ctx.moveTo(58, 30); ctx.lineTo(46, 34.5); ctx.lineTo(58, 39); ctx.fill();
  // la bande de papier absorbant
  ctx.fillStyle = "#faf6ea"; ctx.fillRect(BX0, BY0 - 8, BX1 - BX0, BY1 - BY0 + 8);
  ctx.save(); ctx.beginPath(); ctx.rect(BX0, BY0 - 8, BX1 - BX0, BY1 - BY0 + 8); ctx.clip();
  ctx.strokeStyle = "rgba(160,140,100,.16)"; ctx.lineWidth = 0.8;
  for (let i = 0; i < 90; i++) { const x = BX0 + cu_alea(i) * (BX1 - BX0), y = BY0 + cu_alea(i + 90) * (BY1 - BY0), l = 3 + cu_alea(i + 40) * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (cu_alea(i + 7) - 0.5) * 5, y + l); ctx.stroke(); }
  // le papier mouillé : plus sombre, bleuté, jusqu'au front de l'eau
  const front = FRONT0 - prog * (FRONT0 - FRONT1);
  if (prog > 0) {
    ctx.fillStyle = "rgba(95,150,205,.17)"; ctx.fillRect(BX0, front, BX1 - BX0, EAU_Y - front + 4);
    ctx.fillStyle = "rgba(60,115,175,.34)"; ctx.beginPath(); ctx.moveTo(BX0, front + 1);
    for (let x = BX0; x <= BX1; x += 4) ctx.lineTo(x, front + 1.5 + Math.sin(x * 0.6) * 1.1);
    ctx.lineTo(BX1, front + 3.5); for (let x = BX1; x >= BX0; x -= 4) ctx.lineTo(x, front + 3.5 + Math.sin(x * 0.6) * 1.1); ctx.closePath(); ctx.fill();
  }
  // le trait de feutre, puis les couleurs qui partent
  const dist = Math.max(0, LY - front);
  const cx = (BX0 + BX1) / 2, lw = 60;
  const rest = 1 - 0.78 * Math.min(1, dist / 55);
  ctx.globalAlpha = rest; ctx.fillStyle = F.ink; ctx.fillRect(cx - lw / 2, LY - 3.5, lw, 7); ctx.globalAlpha = 1;
  if (dist > 0) {
    for (const p of F.pig) {
      const y = LY - p.f * dist, long = LY - y, ww = lw + 4 - p.f * 4, h = 12 + p.f * 20;
      if (long > 4) {   // la traînée entre le trait et la tache
        const g = ctx.createLinearGradient(0, LY, 0, y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, p.c);
        ctx.globalAlpha = p.a * 0.5; ctx.fillStyle = g; ctx.fillRect(cx - ww / 2 + 7, y, ww - 14, long); ctx.globalAlpha = 1;
      }
      cu_tache(ctx, cx, y, ww + 4, h, p.c, p.a);
    }
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(120,100,60,.45)"; ctx.lineWidth = 1.2; ctx.strokeRect(BX0, BY0 - 8, BX1 - BX0, BY1 - BY0 + 8);
  // la pince qui tient la bande au crayon
  ctx.fillStyle = "#d9534f"; ctx.fillRect(BX0 + 24, 28, 46, 16); ctx.strokeStyle = "#8f2a27"; ctx.lineWidth = 1.5; ctx.strokeRect(BX0 + 24, 28, 46, 16);
  // le verre avec un peu d'eau (devant le bas de la bande)
  const gx0 = 76, gx1 = 254, gy0 = 224, gy1 = 270;
  ctx.fillStyle = "rgba(90,160,220,.42)"; ctx.fillRect(gx0 + 2, EAU_Y, gx1 - gx0 - 4, gy1 - EAU_Y);
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(gx0 + 2, EAU_Y, gx1 - gx0 - 4, 2);
  ctx.strokeStyle = "rgba(70,120,150,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1 - 6); ctx.quadraticCurveTo(gx0, gy1, gx0 + 8, gy1); ctx.lineTo(gx1 - 8, gy1); ctx.quadraticCurveTo(gx1, gy1, gx1, gy1 - 6); ctx.lineTo(gx1, gy0); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(gx0 + 8, gy0 + 4, 5, 34);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function cu_img(f, prog, alt) { return "<canvas id='cu_cv' class='cu_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(alt) + "'></canvas>"; }
function cu_css() {
  if (document.getElementById("cu_css")) return;
  const s = document.createElement("style"); s.id = "cu_css";
  s.textContent = ".cu_cv{display:block;width:auto;height:auto;max-width:min(100%,340px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #7a9bb0;background:#e6f1f7}" +
    ".cu_bandes{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.cu_bd{width:64px;text-align:center;font-size:.85em}" +
    ".cu_bd i{display:block;position:relative;width:46px;height:120px;margin:0 auto 3px;background:#faf6ea;border:2px solid rgba(120,100,60,.55);border-radius:3px;overflow:hidden}" +
    ".cu_bd i b{position:absolute;left:5px;right:5px;border-radius:50%}.cu_bd i s{position:absolute;left:5px;right:5px;height:5px;bottom:12px;opacity:.3}";
  document.head.appendChild(s);
}

// ---------- animation lente (arrêtée quand la fenêtre change) ----------
let BOUCLE = null, SAUTER = false;
function cu_animer(f, fin) {   // dessine le résultat tout de suite si on réduit les animations, sinon l'eau monte lentement
  const jeton = BOUCLE = {}; SAUTER = false;
  const cv = () => document.getElementById("cu_cv");
  if (!cv()) return;
  if (cu_reduit()) { cu_scene(cv(), { f, prog: 1 }); fin(); return; }
  cu_scene(cv(), { f, prog: 0 });
  const t0 = performance.now();
  (function pas(now) {
    if (BOUCLE !== jeton) return;
    const el = cv(); if (!el) return;
    const u = SAUTER ? 1 : Math.min(1, ((now || performance.now()) - t0) / 1000 / DUREE);
    cu_scene(el, { f, prog: 1 - (1 - u) * (1 - u) });
    if (u >= 1) { fin(); return; }
    requestAnimationFrame(pas);
  })(t0);
}

// ---------- la fenêtre ----------
function cu_accueil(message) {
  const o = cu_ou(), d = cu_donnees(); if (!o || !d) return;
  cu_css(); BOUCLE = null;
  const nB = cu_nbBandes(d);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un trait de feutre cache parfois plusieurs couleurs ! Choisis un feutre, devine ce qui va se passer, puis mouille le bout de la bande de papier : l'eau va monter et séparer les couleurs. »</p>";
  h += "<p class='ate_p'>🖍️ Bandes obtenues : <b>" + nB + " sur " + FEUTRES.length + "</b> · fiches lues : <b>" + cu_nbFiches(d) + " sur " + FICHES.length + "</b></p>";
  h += "<p class='ate_p'>Défi doux : essayer les " + FEUTRES.length + " feutres " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(" + nB + " sur " + FEUTRES.length + ").") + "</p>";
  const b = [], tF = {}; let n = 0;
  for (const F of FEUTRES) { const f = () => cu_prevoir(F.id, ""); b.push({ t: (++n) + ". Feutre " + F.nom + (d.bandes[F.id] ? " (fait)" : ""), cl: "ate_v", dans: true, f }); tF[String(n)] = f; }
  const ff = () => cu_fiche(0); b.push({ t: "Les fiches de Charlie", cl: "", f: ff, dans: true }); tF[String(++n)] = ff;
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Les couleurs cachées", h, b, (message || "") + " Les couleurs cachées. " + SECURITE + " Choisis un feutre : 1. noir, 2. vert, 3. marron, 4. violet. Bandes obtenues : " + nB + " sur 4.", tF);
}
// 1. prédire (sans pénalité)
function cu_prevoir(id, retour) {
  const o = cu_ou(), d = cu_donnees(); if (!o || !d) return;
  cu_css(); BOUCLE = null;
  const F = cu_feutre(id);
  const choix = [FAUX[0], FAUX[1]]; choix.splice(F.ordre, 0, F.juste);   // la bonne réponse change de place selon le feutre
  let h = "<p class='ate_p'><b>🖍️ Le trait de feutre " + esc(F.nom) + "</b></p>";
  h += cu_img(F, 0, "Une bande de papier absorbant accrochée à un crayon, avec un trait de feutre " + F.nom + " ; le bas de la bande trempe dans un peu d'eau");
  h += "<p class='ate_p'>Le bas de la bande trempe dans l'eau, un peu sous le trait. L'eau va monter dans le papier. <b>Qu'est-ce qui va apparaître à ton avis ?</b> (Tu peux te tromper, ça ne coûte rien !)</p>";
  const b = [], tF = {};
  choix.forEach((t, n) => { const ok = t === F.juste, f = () => cu_experience(id, ok); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  b.push({ t: "Les feutres", cl: "ate_g", f: () => cu_accueil() });
  o.fenetre("Feutre " + F.nom, h, b, "Le trait de feutre " + F.nom + ". Qu'est-ce qui va apparaître quand l'eau monte ? " + choix.map((t, n) => (n + 1) + ". " + t).join(". "), tF);
  setTimeout(() => cu_scene(document.getElementById("cu_cv"), { f: F, prog: 0 }), 20);
}
// 2. l'eau monte
function cu_experience(id, juste) {
  const o = cu_ou(), d = cu_donnees(); if (!o || !d) return;
  cu_css();
  const F = cu_feutre(id);
  let h = "<p class='ate_p'><b>🖍️ L'eau monte dans la bande…</b></p>";
  h += cu_img(F, 1, "La bande de papier : l'eau monte et sépare les couleurs du trait de feutre " + F.nom + " en taches : " + cu_liste(F));
  h += "<div id='cu_res' aria-live='polite'><p class='ate_p'>Regarde bien : l'eau monte tout doucement dans le papier…</p></div>";
  const b = [], tF = {};
  const fin = () => cu_resultat(id, juste);
  const sauter = () => { SAUTER = true; };
  if (!cu_reduit()) { b.push({ t: "Voir le résultat tout de suite", cl: "ate_g", dans: true, f: sauter }); tF["1"] = sauter; }
  const fe = () => cu_accueil();
  b.push({ t: "Essayer un autre feutre", cl: "", f: fe, dans: true }); tF[cu_reduit() ? "1" : "2"] = fe;
  b.push({ t: "Les fiches", cl: "", f: () => cu_fiche(0) });
  o.fenetre("L'eau monte", h, b, "L'eau monte dans la bande de papier et sépare les couleurs du trait de feutre " + F.nom + ".", tF);
  setTimeout(() => cu_animer(F, fin), 20);
}
function cu_resultat(id, juste) {
  const d = cu_donnees(), F = cu_feutre(id), el = document.getElementById("cu_res"); if (!d) return;
  let gain = 0, defi = false, nouvelle = !d.bandes[id];
  if (nouvelle) { d.bandes[id] = 1; gain += PIECES_BANDE; }
  if (juste && !d.justes[id]) { d.justes[id] = 1; gain += PIECES_JUSTE; }
  if (!d.defi && cu_nbBandes(d) >= FEUTRES.length) { d.defi = 1; gain += PIECES_DEFI; defi = true; }
  if (gain) cu_donner(gain);
  if (nouvelle) cu_sauf(() => ajouterAuJournal("À l'atelier de Charlie, j'ai séparé les couleurs cachées dans un trait de feutre " + F.nom + " : " + F.quoi + "."));
  cu_sauf(() => sauver());
  const tro = gain ? cu_trophee() : "";
  cu_sauf(() => sonEffet("soin"));
  const pieces = gain ? " Tu gagnes " + gain + " pièces" + (nouvelle ? " (une nouvelle bande : +" + PIECES_BANDE + ")" : "") + (defi ? " ; le défi des " + FEUTRES.length + " feutres est réussi : +" + PIECES_DEFI : "") + "." : "";
  if (el) el.innerHTML = "<p class='ate_p'><b>" + esc(juste ? "Bien deviné !" : "Pas tout à fait, mais bien essayé !") + "</b> " + esc("Le trait de feutre " + F.nom + " cachait " + F.quoi + ". " + F.note + " Pourquoi ? L'encre est un mélange de plusieurs couleurs, et l'eau qui monte dans le papier emporte certaines couleurs plus loin que d'autres : elles se séparent en taches.") + "</p>" +
    "<p class='ate_p'>Du bas vers le haut, on voit : <b>" + esc(cu_liste(F)) + "</b>. Les couleurs qui montent le plus loin sont les plus faciles à emporter par l'eau.</p>" +
    (pieces || tro ? "<p class='ate_p ate_ok' role='status'>" + esc(pieces + tro) + "</p>" : "");
  cu_sauf(() => { for (const bt of document.querySelectorAll("#ate_boite button")) if (/^Voir le résultat/.test(bt.textContent)) bt.style.display = "none"; });
}
function cu_fiche(i) {
  const o = cu_ou(), d = cu_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(FICHES.length - 1, i | 0));
  const F = FICHES[i]; let rec = "";
  if (!d.fiches[F.id]) { d.fiches[F.id] = 1; cu_donner(PIECES_FICHE); cu_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + cu_trophee(); }
  cu_css(); BOUCLE = null;
  const h = "<p class='ate_p'><b>🖍️ " + esc(F.t) + "</b> (fiche " + (i + 1) + " sur " + FICHES.length + ")</p><p class='ate_p'>" + esc(F.s) + "</p><p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const dernier = i === FICHES.length - 1, b = [], tF = {};
  const f1 = dernier ? () => cu_accueil() : () => cu_fiche(i + 1);
  b.push({ t: dernier ? "Les couleurs cachées" : "Fiche suivante", cl: "ate_v", dans: true, f: f1 }); tF["1"] = f1;
  if (i > 0) b.push({ t: "Fiche précédente", cl: "ate_g", f: () => cu_fiche(i - 1) });
  if (!dernier) b.push({ t: "Les couleurs cachées", cl: "ate_g", f: () => cu_accueil() });
  o.fenetre(F.t, h, b, F.t + ". " + F.s + " " + rec, tF);
}
function couleursOuvrir() { cu_accueil(); }

// ---------- l'onglet « Couleurs cachées » du carnet ----------
function cu_miniBande(F) {
  const taches = F.pig.map(p => "<b style='top:" + Math.round(104 - 12 - p.f * 82) + "px;height:" + Math.round(10 + p.f * 12) + "px;background:" + p.c + ";opacity:" + p.a + "'></b>").join("");
  return "<div class='cu_bd'><i role='img' aria-label='" + esc("Bande du feutre " + F.nom + " : " + cu_liste(F)) + "'>" + taches + "<s style='background:" + F.ink + "'></s></i>" + esc(F.nom) + "</div>";
}
function couleursHtml() {
  const d = cu_donnees(); cu_css();
  let h = "<div id='cu_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🖍️ Les couleurs cachées</h3><button type='button' class='k_btn' onclick='couleursEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les couleurs cachées apparaissent quand une partie est lancée.</p></div>";
  h += "<p>À l'atelier de Charlie, on sépare les couleurs d'un trait de feutre avec de l'eau et du papier absorbant. Bandes obtenues : <b>" + cu_nbBandes(d) + " sur " + FEUTRES.length + "</b> · fiches lues : <b>" + cu_nbFiches(d) + " sur " + FICHES.length + "</b>" + (d.defi ? " · défi réussi" : "") + ".</p>";
  const fait = FEUTRES.filter(F => d.bandes[F.id]);
  if (fait.length) h += "<div class='cu_bandes'>" + fait.map(cu_miniBande).join("") + "</div><ul>" + fait.map(F => "<li>Feutre " + esc(F.nom) + " : " + esc(cu_liste(F)) + ".</li>").join("") + "</ul>";
  else h += "<p><i>Tes bandes apparaîtront ici.</i></p>";
  h += "<p><b>Ce qui se passe :</b> l'encre est un mélange ; l'eau qui monte dans le papier emporte certaines couleurs plus loin que d'autres, et elles se séparent.</p>";
  for (const F of FICHES) h += d.fiches[F.id] ? "<p><b>" + esc(F.t) + ".</b> " + esc(F.s) + "</p>" : "<p><i>Une fiche reste à lire à l'atelier de Charlie : « " + esc(F.t) + " ».</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(SECURITE) + "</p></div>";
}
function couleursEcouter() { cu_sauf(() => { const el = document.getElementById("cu_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "couleurs" }); }); }

function couleursEssais() {
  return { donnees: cu_donnees, accueil: cu_accueil, prevoir: cu_prevoir, experience: cu_experience, fiche: cu_fiche, scene: cu_scene, animer: cu_animer, html: couleursHtml, FEUTRES, FICHES, DUREE };
}
window.couleursOuvrir = couleursOuvrir; window.couleursHtml = couleursHtml; window.couleursEcouter = couleursEcouter; window.couleursComplet = couleursComplet; window.couleursEssais = couleursEssais;
cu_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("couleurs", "Couleurs cachées", couleursHtml, "village"); });
})();
