// tissage.js : LE PETIT MÉTIER À TISSER (A-FAIRE section 40, Codeur 188).
// Dans la fenêtre de l'atelier de Charlie (famille « Vent et ficelles ») : on fabrique un petit métier à tisser en carton (4 étapes : le carton, les encoches, les fils de chaîne tendus,
// la navette ; une question sans pénalité à chaque étape), puis on tisse en canvas 2D : la navette passe dessus-dessous les 7 fils de chaîne, rang après rang. Le rang suivant fait toujours
// le contraire du précédent (là où le fil est passé dessus, il passe dessous) : c'est la leçon, elle est montrée par deux petites coupes « vues de côté » sous le métier, et dite en mots.
// On tasse chaque rang, on choisit la couleur de trame (et celle de la chaîne au départ) : changer la couleur de trame fait des rayures ; une chaîne en bandes de deux couleurs
// ET une trame qui change de couleur font des carreaux. 12 rangs au moins, 16 au plus. Le tissage fini est gardé en petite image dans partie.tissage.images (les 6 derniers),
// avec le même format que les dessins du carnet (PNG, sinon WebP ou JPEG, 36 000 caractères au plus) : on ne touche pas à la galerie de dessins (12 places à l'enfant).
// Commandes : bouton « Passer le fil » (clavier : 1, Entrée ou flèche dans le sens du fil ; manette : A sur le bouton), clic ou glisser du doigt sur le métier, « Tasser » (2), « Terminer » (3), c = autre couleur de trame.
// « Réduire les animations » : tout est instantané. Aucun objet 3D : tout est en 2D dans la fenêtre.
// VRAI : les fils de chaîne sont tendus ; le fil de trame passe dessus puis dessous ; on tisse depuis des milliers d'années (les plus vieux tissus sont très anciens : on dit « très longtemps »).
//
// INTERFACE (globales) : tissageOuvrir() ; tissageHtml() / tissageEcouter() : onglet du carnet ; tissageComplet(partie) : trophée ; tissageEssais()
// DONNÉES : partie.tissage = { v, fab (jour), motifs: { uni, rayures, carreaux : nombre }, fiche (0/1), defi (0/1), images: [ { img, motif, rangs, jour } ] (6 au plus) }. Anciennes parties : tout est vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 8, PIECES_MOTIF = 4, PIECES_DEFI = 10, PIECES_FICHE = 2;
const W = 330, H = 306, HF = 232, NK = 7, MINR = 12, MAXR = 16, MAXIMG = 6, MAX_IMG = 36000;
const CX0 = 18, CX1 = 312, CY0 = 10, CY1 = 218, WW = 18, FOND = "#f6efdc", BAS = 204, RH = 11;
const WX = k => 57 + k * 36;
const XA = WX(0) - WW / 2 - 7, XB = WX(NK - 1) + WW / 2 + 7;
const COUL = [
  { id: "rouge", nom: "rouge", c: "#d8443a" }, { id: "bleu", nom: "bleu", c: "#2b7bd6" }, { id: "jaune", nom: "jaune", c: "#f0b81c" },
  { id: "vert", nom: "vert", c: "#3f9a4a" }, { id: "violet", nom: "violet", c: "#8a56c2" }, { id: "blanc", nom: "blanc crème", c: "#f4ecd8" }
];
const MOTIFS = ["uni", "rayures", "carreaux"];
const NOM_MOTIF = { uni: "tissage uni", rayures: "tissage à rayures", carreaux: "tissage à carreaux" };
const SECURITE = "Les ciseaux, pour couper le carton et faire les encoches, c'est toujours avec un adulte. Pour tisser, du fil de laine ou de coton suffit, et on garde le métier à plat sur la table.";
const FICHE = "Presque tous les tissus (un tee-shirt, un drap, un jean) sont faits avec deux sortes de fils. Les fils de chaîne sont tendus, côte à côte, dans le sens de la longueur : ce sont eux que tu as fixés dans les encoches. Le fil de trame, lui, passe en travers : dessus un fil de chaîne, dessous le suivant, et ainsi de suite jusqu'au bord. Puis il revient dans l'autre sens, et à ce rang-là il fait exactement le contraire : dessous là où il était passé dessus. C'est ce croisement qui tient le tissu : sans lui, les fils glisseraient les uns sur les autres. On tasse chaque rang pour serrer les fils, sinon le tissu reste mou et plein de trous. Si tu changes la couleur du fil de trame, tu fais des rayures. Si les fils de chaîne et de trame changent de couleur par bandes, il apparaît des carreaux, comme sur un tissu écossais ou un tissu vichy. On tisse depuis des milliers d'années, dans beaucoup d'endroits du monde : très, très longtemps. Aujourd'hui, de grandes machines tissent vite, mais le principe est le même : une chaîne tendue et une trame qui passe dessus-dessous.";
const FAB = [
  { t: "Prends un morceau de carton solide et rectangulaire (une boîte de céréales ou un carton de livraison). Un adulte le découpe aux ciseaux : environ 20 cm sur 15.",
    q: "Quel carton vaut mieux pour ce métier ?", c: ["Un carton bien rigide, qui ne plie pas", "Une feuille de papier fin"], ok: 0,
    pq: "Les fils vont tirer sur le carton : s'il est mou, il se plie et les fils se détendent.", non: "Pas tout à fait : une feuille fine se plierait dès qu'on tend les fils. Essaie l'autre réponse, ce n'est pas grave !" },
  { t: "Fais des encoches : de petites fentes, tous les centimètres environ, en haut et en bas du carton, bien en face les unes des autres (avec l'aide d'un adulte pour les ciseaux).",
    q: "À quoi servent les encoches ?", c: ["À retenir chaque fil de chaîne bien en place", "Seulement à décorer le carton"], ok: 0,
    pq: "Chaque fil se coince dans une encoche : il ne glisse pas et les fils restent bien espacés.", non: "Presque : elles sont jolies, mais elles servent surtout à autre chose. Que doivent faire les fils pour rester bien rangés ? Essaie l'autre réponse." },
  { t: "Tends les fils de chaîne : passe le fil dans une encoche du haut, tire-le droit jusqu'à l'encoche d'en face, en bas, bien tendu, puis recommence avec la paire suivante. Ici, il y en a sept.",
    q: "Pourquoi les fils de chaîne doivent-ils être bien tendus ?", c: ["Pour que le fil de trame passe dessus et dessous facilement, et que le tissage reste droit", "Pour que le carton soit plus lourd"], ok: 0,
    pq: "Des fils tendus sont droits et bien espacés : la navette peut passer, et le tissage ne fait pas de plis.", non: "Pas encore ! Un fil tendu ne fait pas le carton plus lourd. Pense à ce que la navette doit faire entre les fils. Essaie l'autre réponse." },
  { t: "Prépare la navette : enroule du fil (le fil de trame) autour d'un petit morceau de carton plat. C'est lui qui va passer entre les fils de chaîne tendus.",
    q: "Quel fil va passer dessus-dessous, entre les fils tendus ?", c: ["Le fil de trame, celui de la navette", "Le fil de chaîne, celui du métier"], ok: 0,
    pq: "Les fils de chaîne restent tendus sur le métier ; c'est le fil de trame qui va et vient, dessus puis dessous.", non: "Pas tout à fait : les fils de chaîne sont ceux qui restent tendus, sans bouger. Celui qui va et vient, c'est l'autre. Essaie encore !" }
];

// ---------- petits outils ----------
function tx_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function tx_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function tx_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function tx_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function tx_ou() { return window.atelierOutils || null; }
function tx_jour() { const a = tx_amb(); return a && tx_num(a.jour) ? Math.floor(a.jour) : 0; }
function tx_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function tx_donner(n) { const p = tx_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; tx_sauf(() => majEquipe()); tx_sauf(() => sonEffet("piece")); } }
function tx_trophee() {
  let tro = ""; const p = tx_partie();
  tx_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function tx_imgOk(s) { return typeof s === "string" && s.length > 40 && s.length <= MAX_IMG && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(s); }
function tx_donnees() {
  const p = tx_partie(); if (!p) return null;
  let d = p.tissage;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.tissage = {};
  d.v = 1;
  if (!(tx_num(d.fab) && d.fab >= 0)) delete d.fab; else d.fab = Math.floor(d.fab);
  if (!d.motifs || typeof d.motifs !== "object" || Array.isArray(d.motifs)) d.motifs = {};
  for (const k of Object.keys(d.motifs)) if (MOTIFS.indexOf(k) < 0) delete d.motifs[k];
  for (const m of MOTIFS) { const v = d.motifs[m]; d.motifs[m] = tx_num(v) ? Math.max(0, Math.min(999, Math.floor(v))) : 0; }
  d.fiche = d.fiche ? 1 : 0; d.defi = d.defi ? 1 : 0;
  const L = Array.isArray(d.images) ? d.images : [], res = [];
  for (const x of L) {
    if (res.length >= MAXIMG || !x || typeof x !== "object" || !tx_imgOk(x.img)) continue;
    res.push({ img: x.img, motif: MOTIFS.indexOf(x.motif) >= 0 ? x.motif : "uni", rangs: tx_num(x.rangs) ? Math.max(1, Math.min(MAXR, Math.floor(x.rangs))) : MINR, jour: tx_num(x.jour) ? Math.floor(x.jour) : 0 });
  }
  d.images = res;
  return d;
}
function tx_total(d) { return d ? MOTIFS.reduce((n, m) => n + d.motifs[m], 0) : 0; }
function tissageComplet(p) { try { const d = p && p.tissage; return !!d && tx_num(d.fab) && d.fab >= 0 && !!d.motifs && d.motifs.rayures >= 1 && d.motifs.carreaux >= 1 && !!d.fiche; } catch (e) { return false; } }

// ---------- le dessin ----------
function tx_ombre(c, f) {   // éclaircit (f > 0) ou assombrit (f < 0) une couleur #rrggbb
  const n = parseInt(c.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, m = f > 0 ? 255 : 0, a = Math.abs(f);
  const q = v => Math.round(v + (m - v) * a);
  return "rgb(" + q(r) + "," + q(g) + "," + q(b) + ")";
}
function tx_fil(ctx, x, y, w, h, col, horiz) {   // un morceau de fil, avec un peu de volume
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  const g = horiz ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "rgba(255,255,255,.32)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.28)");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
function tx_couleurChaine(S, k) { return S.chaine[1] >= 0 && S.chaine[1] !== S.chaine[0] && k >= 2 && k <= 4 ? COUL[S.chaine[1]].c : COUL[S.chaine[0]].c; }
function tx_dessus(r, k) { return (k + r) % 2 === 0; }   // le fil de trame du rang r passe DESSUS le fil de chaîne k
function tx_rang(ctx, S, r, col, loose, clip) {
  const th = RH - loose * 2.5, yc = BAS - RH / 2 - r * RH - loose * 7, y0 = yc - th / 2;
  ctx.save();
  if (clip) { ctx.beginPath(); if (clip.sens > 0) ctx.rect(0, 0, clip.x, H); else ctx.rect(clip.x, 0, W - clip.x, H); ctx.clip(); }
  if (loose > 0) { ctx.translate(0, 0); }
  tx_fil(ctx, XA, y0, XB - XA, th, col, true);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(XA, y0, XB - XA, 0.8); ctx.fillRect(XA, y0 + th - 0.8, XB - XA, 0.8);
  for (let k = 0; k < NK; k++) {
    const x = WX(k) - WW / 2;
    if (tx_dessus(r, k)) {   // le fil de trame passe devant : il garde son relief
      tx_fil(ctx, x - 1, y0 - 0.5, WW + 2, th + 1, col, true);
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(x - 1, y0 - 0.5, 1, th + 1); ctx.fillRect(x + WW, y0 - 0.5, 1, th + 1);
    } else {   // le fil de chaîne passe devant : on le voit, et le fil de trame disparaît derrière
      tx_fil(ctx, x, y0 - 0.5, WW, th + 1, tx_couleurChaine(S, k), false);
      ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.fillRect(x - 2, y0, 2, th); ctx.fillRect(x + WW, y0, 2, th);
    }
  }
  ctx.restore();
}
function tx_navette(ctx, x, yc, col, sens) {
  ctx.save(); ctx.translate(x, yc);
  ctx.fillStyle = "#e6d0a0"; ctx.strokeStyle = "#7a5a2c"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(sens * 22, 0); ctx.lineTo(sens * 10, -6); ctx.lineTo(-sens * 18, -6); ctx.lineTo(-sens * 18, 6); ctx.lineTo(sens * 10, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(-12, -5, 16, 10); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(-12, -5, 16, 3);
  ctx.restore();
}
function tx_coupe(ctx, y, r, col, fort, label, sensTxt) {   // une coupe « vue de côté » : le fil de trame (couleur) passe au-dessus ou au-dessous de chaque fil de chaîne (rond)
  ctx.globalAlpha = fort ? 1 : 0.55;
  ctx.fillStyle = fort ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.45)"; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(3, y - 19, W - 6, 38, 8); else ctx.rect(3, y - 19, W - 6, 38);
  ctx.fill();
  if (fort) { ctx.strokeStyle = "#7a4d24"; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = "#3a2410"; ctx.font = "bold 11px system-ui,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(label + (sensTxt ? " : " + sensTxt : ""), 10, y - 11);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  const yc = y + 7, pts = []; for (let k = 0; k < NK; k++) pts.push([WX(k), yc + (tx_dessus(r, k) ? -7 : 7)]);
  const trace = (couleur, larg) => { ctx.beginPath(); ctx.moveTo(WX(0) - 16, yc); for (let k = 0; k < NK; k++) { const p = pts[k], q = k ? pts[k - 1] : [WX(0) - 16, yc]; ctx.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[0], p[1]); } ctx.lineTo(WX(NK - 1) + 16, yc); ctx.strokeStyle = couleur; ctx.lineWidth = larg; ctx.stroke(); };
  trace("rgba(40,25,10,.6)", 5.5); trace(col, 3.4);
  for (let k = 0; k < NK; k++) { ctx.beginPath(); ctx.arc(WX(k), yc, 4.4, 0, 6.2832); ctx.fillStyle = tx_couleurChaineGlob(k); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
let CH_COURANTE = [0, -1];
function tx_couleurChaineGlob(k) { return tx_couleurChaine({ chaine: CH_COURANTE }, k); }
function tx_scene(cv, S) {   // dessine tout le métier sur le canvas cv, selon S
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"); CH_COURANTE = S.chaine;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, cv.width, cv.height);
  const k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0);
  // le carton
  ctx.fillStyle = "rgba(60,40,20,.2)"; ctx.fillRect(CX0 + 4, CY0 + 5, CX1 - CX0, CY1 - CY0);
  const gc = ctx.createLinearGradient(0, CY0, 0, CY1); gc.addColorStop(0, "#d3ad72"); gc.addColorStop(1, "#c29555");
  ctx.fillStyle = gc; ctx.fillRect(CX0, CY0, CX1 - CX0, CY1 - CY0);
  ctx.strokeStyle = "rgba(120,80,30,.14)"; ctx.lineWidth = 1;
  for (let y = CY0 + 6; y < CY1; y += 6) { ctx.beginPath(); ctx.moveTo(CX0, y); ctx.lineTo(CX1, y); ctx.stroke(); }
  ctx.strokeStyle = "#8a6230"; ctx.lineWidth = 2; ctx.strokeRect(CX0, CY0, CX1 - CX0, CY1 - CY0);
  const fab = S.fab, notches = fab === null || fab >= 1;
  if (fab === 0) {
    ctx.setLineDash([5, 4]); ctx.strokeStyle = "#5a3a14"; ctx.lineWidth = 1.5; ctx.strokeRect(CX0 + 8, CY0 + 8, CX1 - CX0 - 16, CY1 - CY0 - 16); ctx.setLineDash([]);
    ctx.fillStyle = "#3a2410"; ctx.font = "bold 15px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("un carton rigide", W / 2, 100); ctx.font = "13px system-ui,sans-serif"; ctx.fillText("(découpé par un adulte)", W / 2, 122);
  }
  if (notches) for (let j = 0; j < NK; j++) {
    for (const top of [true, false]) {
      const y = top ? CY0 : CY1 - 12;
      ctx.fillStyle = FOND; ctx.fillRect(WX(j) - 5.5, y, 11, 12);
      ctx.fillStyle = "rgba(60,40,20,.35)"; ctx.fillRect(WX(j) - 5.5, top ? y + 11 : y, 11, 1); ctx.fillRect(WX(j) - 5.5, y, 1, 12); ctx.fillRect(WX(j) + 4.5, y, 1, 12);
    }
  }
  // les fils de chaîne (tendus), dessinés un à un pendant la fabrication
  const nW = fab === null ? NK : (fab >= 2 ? (fab === 2 && S.nW !== undefined ? S.nW : NK) : 0);
  for (let j = 0; j < NK; j++) {
    const part = Math.max(0, Math.min(1, nW - j)); if (part <= 0) continue;
    const y0 = CY0 + 3, y1 = y0 + (CY1 - 3 - y0) * part;
    tx_fil(ctx, WX(j) - WW / 2, y0, WW, y1 - y0, tx_couleurChaine(S, j), false);
  }
  // les rangs tissés, puis le rang en cours
  const rows = S.rows || [];
  for (let r = 0; r < rows.length; r++) tx_rang(ctx, S, r, COUL[rows[r].c].c, rows[r].t ? 0 : (S.loose === undefined ? 1 : S.loose), null);
  if (S.cur) { tx_rang(ctx, S, S.cur.r, COUL[S.cur.c].c, 1, { x: S.cur.clip, sens: S.cur.sens }); tx_navette(ctx, S.cur.clip, BAS - RH / 2 - S.cur.r * RH - 7, COUL[S.cur.c].c, S.cur.sens); }
  // étiquettes de la fabrication
  if (fab === 2 || fab === 3) {
    ctx.font = "bold 12px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const etiq = (txt, x, y) => { const w = ctx.measureText(txt).width + 12; ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fillRect(x - w / 2, y - 10, w, 20); ctx.strokeStyle = "#7a4d24"; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, y - 10, w, 20); ctx.fillStyle = "#3a2410"; ctx.fillText(txt, x, y); };
    etiq("fils de chaîne : tendus", W / 2, 70);
  }
  if (fab === 3) {
    tx_navette(ctx, W / 2, 150, COUL[S.trame === undefined ? 1 : S.trame].c, 1);
    ctx.font = "bold 12px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText("la navette (fil de trame)").width + 12; ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fillRect(W / 2 - w / 2, 170, w, 20); ctx.strokeStyle = "#7a4d24"; ctx.strokeRect(W / 2 - w / 2, 170, w, 20); ctx.fillStyle = "#3a2410"; ctx.fillText("la navette (fil de trame)", W / 2, 180);
  }
  // les coupes « vues de côté » : le rang d'avant, puis le rang à tisser (c'est elles qui montrent l'alternance)
  if (S.guide >= 0) {
    const r = S.guide, sensTxt = r % 2 === 0 ? "de gauche à droite" : "de droite à gauche";
    if (r > 0) tx_coupe(ctx, 242, r - 1, COUL[rows[r - 1] ? rows[r - 1].c : S.trame].c, false, "rang d'avant", r % 2 === 0 ? "de droite à gauche" : "de gauche à droite");
    tx_coupe(ctx, 284, r, COUL[S.trame].c, true, "ce rang", sensTxt);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}
function tx_etat(fab, chaine, rows, trame) { return { fab, chaine, rows, trame, guide: -1 }; }
function tx_encode(c) {
  const essais = [["image/png"], ["image/webp", 0.8], ["image/webp", 0.6], ["image/jpeg", 0.7], ["image/jpeg", 0.45], ["image/jpeg", 0.3]];
  for (const e of essais) { let u = ""; try { u = c.toDataURL(e[0], e[1]); } catch (x) { u = ""; } if (tx_imgOk(u)) return u; }
  return "";
}
function tx_image(S) {   // le tissage fini (sans les coupes), en petite image de 264 px de large
  return tx_sauf(() => { const c = document.createElement("canvas"); c.width = 264; c.height = Math.round(CY1 * 264 / W) + 6; tx_scene(c, { fab: null, chaine: S.chaine, rows: S.rows, trame: S.trame, guide: -1 }); return tx_encode(c); }) || "";
}
function tx_motif(S) {   // « uni », « rayures » ou « carreaux » d'après les couleurs vraiment utilisées
  const rows = S.rows, tr = []; rows.forEach(r => { if (tr.indexOf(r.c) < 0) tr.push(r.c); });
  let chang = 0; for (let i = 1; i < rows.length; i++) if (rows[i].c !== rows[i - 1].c) chang++;
  const ch2 = S.chaine[1] >= 0 && S.chaine[1] !== S.chaine[0];
  if (ch2 && tr.length >= 2 && chang >= 2) return "carreaux";
  if (ch2 || tr.length >= 2) return "rayures";
  return "uni";
}
const MOTIF_TXT = {
  uni: "Tout est de la même couleur : on voit surtout la forme du tissage, le fil qui passe dessus puis dessous.",
  rayures: "En changeant la couleur du fil de trame (ou en mettant deux couleurs sur la chaîne), on fait des rayures : horizontales si c'est la trame qui change, verticales si c'est la chaîne.",
  carreaux: "Les fils de chaîne ET le fil de trame changent de couleur par bandes : là où les bandes se croisent, des carreaux apparaissent. C'est comme ça qu'on fait un tissu écossais ou un tissu vichy."
};

// ---------- les animations ----------
let ANIM = null;
function tx_anim(dur, fn, fin) {
  const token = ANIM = {};
  if (tx_reduit() || dur <= 0) { fn(1); if (fin) fin(); return; }
  const t0 = performance.now();
  (function pas(now) {
    if (ANIM !== token) { return; }
    const u = Math.max(0, Math.min(1, ((now || performance.now()) - t0) / dur)); fn(u);
    if (u < 1) requestAnimationFrame(pas); else if (fin) fin();
  })(t0);
}
function tx_css() {
  if (document.getElementById("tx_css")) return;
  const s = document.createElement("style"); s.id = "tx_css";
  s.textContent = ".tx_cv{display:block;width:auto;height:auto;max-width:min(100%,360px);max-height:46vh;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:" + FOND + ";touch-action:pan-y;cursor:grab}" +
    ".tx_ctl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0}" +
    ".tx_sws{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px;align-items:center}" +
    ".tx_sw{width:44px;height:44px;min-width:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #7a4d24;cursor:pointer;font:inherit;font-weight:700;font-size:20px;line-height:1;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;padding:0}" +
    ".tx_sw[aria-pressed=true]{box-shadow:0 0 0 4px #1f3f7a}.tx_sw:focus{outline:3px solid #2a6ab0;outline-offset:2px}.tx_sw[disabled]{opacity:.45;cursor:default}" +
    ".tx_aucune{font:inherit;font-weight:700;border:2px solid #7a4d24;border-radius:22px;min-height:44px;padding:0 14px;background:#fff;color:#3a2410;cursor:pointer}.tx_aucune[aria-pressed=true]{background:#1f3f7a;color:#fff}.tx_aucune[disabled]{opacity:.45}" +
    ".tx_im{display:block;width:min(100%,300px);height:auto;margin:6px auto;border-radius:10px;border:2px solid #b0702a}" +
    ".tx_gal{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}.tx_gal figure{margin:0;max-width:150px;text-align:center;font-size:.85em}.tx_gal img{width:100%;height:auto;border-radius:8px;border:2px solid #b0702a;display:block}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ST = null;      // le tissage en cours (en mémoire seulement)
let FABV = null;    // l'état dessiné de la fabrication
function tx_nouveau() { return { chaine: [0, -1], trame: 1, rows: [], busy: false, fini: false, cur: null, loose: 1, note: "", drag: null }; }
function tx_acces(id) { return document.getElementById(id); }
function tx_phrase(r) { const a = []; for (let k = 0; k < 4; k++) a.push(tx_dessus(r, k) ? "dessus" : "dessous"); return a.join(", ") + "…"; }
function tx_accueil(message) {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d) return;
  tx_css(); ANIM = null;
  const nT = tx_total(d), enCours = ST && !ST.fini && ST.rows.length > 0;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Tisser, c'est croiser des fils : un fil qui va et vient dessus puis dessous des fils bien tendus. On le fait depuis très longtemps ! Fabrique ton petit métier en carton, puis tisse ton propre petit tissu. »</p>";
  h += "<p class='ate_p'>🧶 Métier : <b>" + (tx_num(d.fab) ? "fabriqué" : "à fabriquer") + "</b> · tissages finis : <b>" + nT + "</b> (rayures : " + d.motifs.rayures + ", carreaux : " + d.motifs.carreaux + ")" + (d.fiche ? " · fiche lue" : "") + (tissageComplet(tx_partie()) ? " · 🏆 Trophée « Premier tissage »" : "") + "</p>";
  h += "<p class='ate_p'>Défi doux : tisser un tissage à <b>carreaux</b> " + (d.defi ? "<span class='ate_ok'>(réussi !)</span>" : "(couleurs de chaîne en bandes, et une trame qui change de couleur).") + "</p>";
  const b = [], tF = {}; let n = 0;
  const ajoute = (t, cl, f) => { b.push({ t, cl, f, dans: true }); tF[String(++n)] = f; };
  if (!tx_num(d.fab)) ajoute("Fabriquer le métier à tisser", "ate_v", () => tx_fab(0, "", false));
  else {
    ajoute(enCours ? "Reprendre mon tissage" : "Tisser", "ate_v", () => tx_tisser(false));
    if (enCours) ajoute("Commencer un nouveau tissage", "", () => tx_tisser(true));
    ajoute("Refaire la fabrication", "ate_g", () => tx_fab(0, "", false));
  }
  ajoute("Pourquoi ça tient ? (fiche)", "", () => tx_fiche());
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Le petit métier à tisser", h, b, (message || "") + " Le petit métier à tisser. " + SECURITE + " Métier " + (tx_num(d.fab) ? "fabriqué" : "à fabriquer") + ". Tissages finis : " + nT + ".", tF);
}
function tx_fab(i, retour, ok) {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d) return;
  tx_css(); i = Math.max(0, Math.min(FAB.length - 1, i | 0));
  const F = FAB[i], dernier = i === FAB.length - 1;
  let h = "<p class='ate_p'><b>🧶 Fabriquer le métier : étape " + (i + 1) + " sur " + FAB.length + "</b></p>";
  h += "<canvas id='tx_cv' class='tx_cv' width='" + (W * 2) + "' height='" + (HF * 2) + "' role='img' aria-label='" + esc("Le métier en carton, étape " + (i + 1) + " : " + F.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + FAB.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(F.t) + "</p>";
  if (!ok) h += "<p class='ate_p'><b>" + esc(F.q) + "</b></p>";
  if (retour) h += "<p class='ate_dom " + (ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(retour) + "</p>";
  const b = [], tF = {};
  if (ok) {
    const suite = () => (dernier ? tx_fabFin() : tx_fab(i + 1, "", false));
    b.push({ t: dernier ? "Le métier est prêt !" : "Étape suivante", cl: "ate_v", f: suite }); tF["1"] = suite;
  } else {
    F.c.forEach((t, n) => { const f = () => (n === F.ok ? tx_fab(i, "Oui ! " + F.pq, true) : tx_fab(i, F.non, false)); b.push({ t: (n + 1) + ". " + t, cl: "ate_v", dans: true, f }); tF[String(n + 1)] = f; });
  }
  if (i > 0) { const f = () => tx_fab(i - 1, "", true); b.push({ t: "Étape précédente", cl: "ate_g", f }); }
  b.push({ t: "Le petit métier", cl: "ate_g", f: () => tx_accueil() });
  o.fenetre("Fabriquer le métier : " + (i + 1) + " sur " + FAB.length, h, b, "Étape " + (i + 1) + ". " + F.t + " " + (ok ? "" : F.q + " " + F.c.map((t, n) => (n + 1) + ". " + t).join(". ")) + " " + (retour || ""), tF);
  setTimeout(() => {
    const cv = tx_acces("tx_cv"); if (!cv) return;
    const S = tx_etat(i, [0, -1], [], 1);
    if (i === 2 && !ok) tx_anim(1500, u => { S.nW = u * NK; tx_scene(tx_acces("tx_cv"), S); }, () => { delete S.nW; tx_scene(tx_acces("tx_cv"), S); });
    else tx_scene(cv, S);
  }, 20);
}
function tx_fabFin() {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!tx_num(d.fab)) {
    d.fab = tx_jour(); tx_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    tx_sauf(() => ajouterAuJournal("J'ai fabriqué un petit métier à tisser en carton à l'atelier avec Charlie."));
    tx_sauf(() => sauver()); tro = tx_trophee();
  }
  tx_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>🧶 Ton métier à tisser est prêt !</b></p><canvas id='tx_cv' class='tx_cv' width='" + (W * 2) + "' height='" + (HF * 2) + "' role='img' aria-label='Le petit métier à tisser en carton, avec ses sept fils de chaîne tendus'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + (rec ? "Bravo, tu as fabriqué ton métier ! Tu gagnes" + esc(rec) + "." : "Ton métier était déjà fabriqué : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Les sept fils de chaîne sont tendus. Maintenant, le fil de trame va passer dessus-dessous.</p>";
  const f1 = () => tx_tisser(true);
  o.fenetre("Le métier est prêt !", h, [{ t: "Tisser maintenant", cl: "ate_v", f: f1 }, { t: "Le petit métier", cl: "ate_g", f: () => tx_accueil() }], "Bravo, ton métier est prêt. " + rec + tro, { "1": f1 });
  setTimeout(() => tx_scene(tx_acces("tx_cv"), tx_etat(null, [0, -1], [], 1)), 20);
}
function tx_fiche() {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d) return;
  let rec = "";
  if (!d.fiche) { d.fiche = 1; tx_donner(PIECES_FICHE); tx_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + tx_trophee(); }
  tx_css();
  const h = "<p class='ate_p'><b>🧶 Pourquoi ça tient ? Chaîne et trame</b></p><p class='ate_p'>" + esc(FICHE) + "</p><p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  o.fenetre("Chaîne et trame", h, [{ t: "Le petit métier", cl: "ate_v", f: () => tx_accueil() }], "Chaîne et trame. " + FICHE + " " + rec, { "1": () => tx_accueil() });
}

// ---------- tisser ----------
function tx_sw(grp, i, pressed, off) {
  const c = COUL[i];
  return "<button type='button' class='tx_sw' data-g='" + grp + "' data-i='" + i + "' style='background:" + c.c + "' aria-label='" + esc(c.nom) + "' title='" + esc(c.nom) + "' aria-pressed='" + (pressed ? "true" : "false") + "'" + (off ? " disabled" : "") + ">" + (pressed ? "✓" : "") + "</button>";
}
function tx_tisser(neuf) {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d) return;
  tx_css();
  if (!tx_num(d.fab)) return tx_fab(0, "", false);
  if (neuf || !ST || ST.fini) ST = tx_nouveau();
  ST.busy = false; ST.cur = null; ST.drag = null; ST.note = ST.note || "";
  let h = "<p class='ate_p'><b>🧶 Ton tissage</b></p>";
  h += "<canvas id='tx_cv' class='tx_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Le métier à tisser'></canvas>";
  h += "<p id='tx_stat' class='ate_p' role='status' aria-live='polite'></p>";
  h += "<div class='tx_ctl'><button type='button' class='ate_b ate_v' id='tx_pass'>Passer le fil (1)</button><button type='button' class='ate_b' id='tx_tasse'>Tasser (2)</button><button type='button' class='ate_b ate_g' id='tx_fin'>Terminer (3)</button></div>";
  h += "<p class='ate_p'><b>Fil de trame</b> (celui de la navette, change quand tu veux : rayures) :</p><div class='tx_sws' id='tx_tr' role='group' aria-label='Couleur du fil de trame'>" + COUL.map((c, i) => tx_sw("t", i, false, false)).join("") + "</div>";
  h += "<p class='ate_p'><b>Fils de chaîne</b> (à choisir avant le premier rang) :</p><div class='tx_sws' id='tx_c1' role='group' aria-label='Couleur des fils de chaîne'>" + COUL.map((c, i) => tx_sw("c1", i, false, false)).join("") + "</div>";
  h += "<p class='ate_p'>Une 2<sup>e</sup> couleur de chaîne, en bande au milieu (pour les carreaux) :</p><div class='tx_sws' id='tx_c2' role='group' aria-label='Deuxième couleur de la chaîne'><button type='button' class='tx_aucune' data-g='c2' data-i='-1'>Aucune</button>" + COUL.map((c, i) => tx_sw("c2", i, false, false)).join("") + "</div>";
  h += "<p class='ate_p'>Idée pour des carreaux : deux couleurs de chaîne, puis change de couleur de trame tous les 3 ou 4 rangs. Il faut " + MINR + " rangs au moins (" + MAXR + " au plus).</p>";
  const f1 = () => tx_passer(), f2 = () => tx_tasser(), f3 = () => tx_terminer();
  const touches = { "1": f1, "2": f2, "3": f3, "c": () => tx_trameSuite(), "ArrowRight": () => { if (ST && ST.rows.length % 2 === 0) tx_passer(); }, "ArrowLeft": () => { if (ST && ST.rows.length % 2 === 1) tx_passer(); } };
  o.fenetre("Le petit métier à tisser", h, [{ t: "Le petit métier", cl: "ate_g", f: () => tx_accueil() }], "Ton tissage. Le fil de trame passe dessus puis dessous les fils de chaîne tendus ; au rang suivant, il fait le contraire. Passer le fil : touche 1. Tasser : touche 2. Terminer : touche 3.", touches);
  tx_monter(); tx_maj(true);
}
function tx_monter() {
  const cv = tx_acces("tx_cv"), b = tx_acces("ate_boite"); if (!cv || !b) return;
  b.querySelectorAll("[data-g]").forEach(el => el.addEventListener("click", () => tx_couleur(el.getAttribute("data-g"), parseInt(el.getAttribute("data-i"), 10))));
  tx_acces("tx_pass").addEventListener("click", () => tx_passer());
  tx_acces("tx_tasse").addEventListener("click", () => tx_tasser());
  tx_acces("tx_fin").addEventListener("click", () => tx_terminer());
  const xCv = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  cv.addEventListener("pointerdown", e => {
    if (!ST || ST.busy || ST.fini || ST.rows.length >= MAXR) return;
    ST.drag = { x0: xCv(e), u: 0, id: e.pointerId, bouge: false };
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
  });
  cv.addEventListener("pointermove", e => {
    if (!ST || !ST.drag) return;
    const sens = ST.rows.length % 2 === 0 ? 1 : -1, dx = (xCv(e) - ST.drag.x0) * sens;
    if (Math.abs(dx) > 6) ST.drag.bouge = true;
    ST.drag.u = Math.max(0, Math.min(1, dx / (XB - XA)));
    if (ST.drag.bouge) { tx_fixeCur(ST.drag.u); tx_peindre(); }
  });
  const fin = e => {
    if (!ST || !ST.drag) return;
    const dr = ST.drag; ST.drag = null;
    if (!dr.bouge || dr.u >= 0.55) tx_passer(dr.bouge ? dr.u : 0);
    else { ST.cur = null; tx_peindre(); }
  };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", () => { if (ST) { ST.drag = null; ST.cur = null; tx_peindre(); } });
}
function tx_fixeCur(u) {
  const r = ST.rows.length, sens = r % 2 === 0 ? 1 : -1;
  ST.cur = { r, c: ST.trame, sens, clip: sens > 0 ? XA + (XB - XA) * u : XB - (XB - XA) * u };
}
function tx_peindre() {
  const cv = tx_acces("tx_cv"); if (!cv || !ST) return;
  tx_scene(cv, { fab: null, chaine: ST.chaine, rows: ST.rows, trame: ST.trame, cur: ST.cur, loose: ST.loose, guide: ST.fini || ST.rows.length >= MAXR ? -1 : ST.rows.length });
}
function tx_maj(focus) {
  if (!ST) return;
  const cv = tx_acces("tx_cv"); if (!cv) return;
  const r = ST.rows.length, dernier = ST.rows[r - 1], nonTasse = dernier && !dernier.t;
  let s;
  if (r >= MAXR) s = MAXR + " rangs : ton tissage est plein ! Tu peux le terminer.";
  else if (nonTasse) s = "Rang " + r + " passé ! Maintenant, tasse-le : on le pousse contre les autres pour serrer le tissu.";
  else if (r === 0) s = "Rang 1 : le fil de trame passe " + tx_phrase(0) + " Il va de gauche à droite. Regarde la petite coupe sous le métier.";
  else s = "Rang " + (r + 1) + " : ce rang fait le contraire du rang d'avant. Avant : " + tx_phrase(r - 1) + " Maintenant : " + tx_phrase(r) + " Le fil va " + (r % 2 === 0 ? "de gauche à droite." : "de droite à gauche.");
  if (ST.note) s = ST.note + " " + s;
  const stat = tx_acces("tx_stat"); if (stat) stat.textContent = s + (r ? " (" + r + " rang" + (r > 1 ? "s" : "") + " sur " + MAXR + " au plus.)" : "");
  cv.setAttribute("aria-label", "Le métier à tisser : " + r + " rang" + (r > 1 ? "s" : "") + " tissé" + (r > 1 ? "s" : "") + ". " + (r < MAXR ? "Prochain rang : " + tx_phrase(r) : ""));
  const bp = tx_acces("tx_pass"), bt = tx_acces("tx_tasse"), bf = tx_acces("tx_fin");
  if (bp) { bp.classList.toggle("ate_v", !nonTasse); bp.setAttribute("aria-disabled", r >= MAXR ? "true" : "false"); }
  if (bt) { bt.classList.toggle("ate_v", !!nonTasse); }
  if (bf) bf.classList.toggle("ate_v", r >= MINR);
  document.querySelectorAll("#ate_boite [data-g]").forEach(el => {
    const g = el.getAttribute("data-g"), i = parseInt(el.getAttribute("data-i"), 10);
    const on = g === "t" ? ST.trame === i : g === "c1" ? ST.chaine[0] === i : ST.chaine[1] === i;
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (g !== "c2" || i >= 0) el.textContent = on ? "✓" : "";
    if (g !== "t") el.disabled = r > 0;
  });
  tx_peindre();
  if (focus === "tasse" && bt) bt.focus({ preventScroll: true }); else if (focus === "passe" && bp) bp.focus({ preventScroll: true });
}
function tx_couleur(g, i) {
  if (!ST || ST.busy || ST.fini || !(i >= -1 && i < COUL.length)) return;
  if (g === "t") ST.trame = i;
  else if (ST.rows.length > 0) { ST.note = "La chaîne ne change plus une fois qu'on a commencé à tisser."; tx_maj(); return; }
  else if (g === "c1") ST.chaine[0] = i;
  else ST.chaine[1] = i;
  ST.note = "";
  tx_maj();
}
function tx_trameSuite() { if (ST && !ST.busy && !ST.fini) { ST.trame = (ST.trame + 1) % COUL.length; ST.note = ""; tx_maj(); } }
function tx_passer(depuis) {
  if (!ST || ST.busy || ST.fini) return;
  if (ST.rows.length >= MAXR) { ST.note = "Le tissage est plein : tu peux le terminer."; tx_maj(); return; }
  const dr = ST.rows[ST.rows.length - 1];
  ST.note = "";
  if (dr && !dr.t) { dr.t = true; ST.note = "(J'ai tassé le rang d'avant pour toi.)"; }
  ST.busy = true; ST.loose = 1;
  const u0 = depuis > 0 ? depuis : 0;
  tx_anim(Math.round(1000 * (1 - u0)) + 50, u => { tx_fixeCur(u0 + (1 - u0) * u); tx_peindre(); }, () => {
    ST.rows.push({ c: ST.trame, t: false }); ST.cur = null; ST.busy = false; ST.loose = 1;
    tx_sauf(() => sonEffet("pas"));
    tx_maj("tasse");
  });
}
function tx_tasser() {
  if (!ST || ST.busy || ST.fini) return;
  const dr = ST.rows[ST.rows.length - 1];
  if (!dr) { ST.note = "Passe d'abord un fil : il n'y a encore rien à tasser."; tx_maj(); return; }
  if (dr.t) { ST.note = "Ce rang est déjà tassé : tu peux passer le fil."; tx_maj("passe"); return; }
  ST.note = ""; ST.busy = true;
  tx_anim(380, u => { ST.loose = 1 - u; tx_peindre(); }, () => {
    dr.t = true; ST.loose = 0; ST.busy = false;
    if (ST.rows.length >= MAXR) return tx_terminer();
    tx_maj("passe");
  });
}
function tx_terminer() {
  if (!ST || ST.busy || ST.fini) return;
  if (ST.rows.length < MINR) { ST.note = "Encore " + (MINR - ST.rows.length) + " rang" + (MINR - ST.rows.length > 1 ? "s" : "") + " pour que ton tissage soit assez grand (il en faut " + MINR + " au moins)."; tx_maj("passe"); return; }
  const dr = ST.rows[ST.rows.length - 1]; if (dr && !dr.t) dr.t = true;
  tx_fin();
}
function tx_fin() {
  const o = tx_ou(), d = tx_donnees(); if (!o || !d || !ST) return;
  ST.fini = true; ST.cur = null; ST.loose = 0;
  const m = tx_motif(ST), nouveau = d.motifs[m] === 0, img = tx_image(ST), rangs = ST.rows.length;
  d.motifs[m] = Math.min(999, d.motifs[m] + 1);
  let gain = 0, defi = false;
  if (nouveau) gain += PIECES_MOTIF;
  if (m === "carreaux" && !d.defi) { d.defi = 1; gain += PIECES_DEFI; defi = true; }
  if (img) { d.images.push({ img, motif: m, rangs, jour: tx_jour() }); while (d.images.length > MAXIMG) d.images.shift(); }
  if (gain) tx_donner(gain);
  tx_sauf(() => ajouterAuJournal("J'ai tissé un " + NOM_MOTIF[m].replace("tissage", "petit tissage") + " de " + rangs + " rangs à l'atelier avec Charlie."));
  tx_sauf(() => sauver());
  const tro = tx_trophee();
  tx_sauf(() => sonEffet("soin"));
  const rec = gain ? "Tu gagnes " + gain + " pièces" + (defi ? " (le défi des carreaux est réussi !)" : "") + "." : "Tu avais déjà réussi ce motif : c'est un bon entraînement !";
  const S = { chaine: ST.chaine.slice(), rows: ST.rows.slice(), trame: ST.trame };
  let h = "<p class='ate_p'><b>🧶 Ton tissage est fini : " + esc(NOM_MOTIF[m]) + " !</b></p><canvas id='tx_cv' class='tx_cv' width='" + (W * 2) + "' height='" + (HF * 2) + "' role='img' aria-label='" + esc("Ton tissage fini : " + NOM_MOTIF[m] + ", " + rangs + " rangs") + "'></canvas>";
  h += "<p class='ate_p'>" + esc(MOTIF_TXT[m]) + "</p>";
  h += "<p class='ate_p ate_ok' role='status'>Bravo ! " + esc(rec) + (img ? " Il est gardé dans ton carnet (onglet « Tissage »)." : "") + esc(tro) + "</p>";
  if (m !== "carreaux" && !d.defi) h += "<p class='ate_p'>Défi doux : essaie un tissage à carreaux, avec deux couleurs de chaîne et une trame qui change de couleur tous les 3 ou 4 rangs.</p>";
  const f1 = () => tx_tisser(true), f2 = () => tx_fiche();
  o.fenetre("Ton tissage est fini !", h, [{ t: "Tisser un autre tissage", cl: "ate_v", f: f1, dans: true }, { t: "Pourquoi ça tient ?", cl: "", f: f2, dans: true }, { t: "Le petit métier", cl: "ate_g", f: () => tx_accueil() }], "Bravo, ton tissage est fini : " + NOM_MOTIF[m] + ". " + MOTIF_TXT[m] + " " + rec + tro, { "1": f1, "2": f2 });
  setTimeout(() => tx_scene(tx_acces("tx_cv"), { fab: null, chaine: S.chaine, rows: S.rows, trame: S.trame, guide: -1 }), 20);
}
function tissageOuvrir() { tx_accueil(); }

// ---------- l'onglet « Tissage » du carnet ----------
function tissageHtml() {
  const d = tx_donnees();
  let h = "<div id='tx_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🧶 Le petit métier à tisser</h3><button type='button' class='k_btn' onclick='tissageEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le métier à tisser apparaît quand une partie est lancée.</p></div>";
  tx_css();
  h += "<p>À l'atelier de Charlie, on fabrique un métier en carton et on tisse. Métier : <b>" + (tx_num(d.fab) ? "fabriqué" : "à fabriquer à l'atelier") + "</b> · tissages finis : <b>" + tx_total(d) + "</b> (rayures : " + d.motifs.rayures + ", carreaux : " + d.motifs.carreaux + ")" + (tissageComplet(tx_partie()) ? " · 🏆 Trophée « Premier tissage »" : "") + "</p>";
  if (d.images.length) {
    h += "<div class='tx_gal'>" + d.images.map(x => "<figure><img alt='" + esc(NOM_MOTIF[x.motif] + ", " + x.rangs + " rangs") + "' src='" + x.img + "'><figcaption>" + esc(NOM_MOTIF[x.motif]) + "</figcaption></figure>").join("") + "</div><p style='font-size:.9em'>Le carnet garde tes " + MAXIMG + " derniers tissages.</p>";
  } else h += "<p><i>Tes tissages finis apparaîtront ici.</i></p>";
  h += d.fiche ? "<p><b>Chaîne et trame.</b> " + esc(FICHE) + "</p>" : "<p><i>La fiche « Pourquoi ça tient ? » est à lire à l'atelier de Charlie.</i></p>";
  return h + "<p style='font-size:.9em'>" + esc(SECURITE) + "</p></div>";
}
function tissageEcouter() { tx_sauf(() => { const el = document.getElementById("tx_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "tissage" }); }); }

function tissageEssais() {
  return { donnees: tx_donnees, accueil: tx_accueil, fab: tx_fab, fabFin: tx_fabFin, tisser: tx_tisser, passer: tx_passer, tasser: tx_tasser, terminer: tx_terminer, couleur: tx_couleur, fiche: tx_fiche,
    etat: () => ST, FAB, COUL, motif: tx_motif, image: tx_image, html: tissageHtml, dessus: tx_dessus, MINR, MAXR };
}
window.tissageOuvrir = tissageOuvrir; window.tissageHtml = tissageHtml; window.tissageEcouter = tissageEcouter; window.tissageComplet = tissageComplet; window.tissageEssais = tissageEssais;
tx_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("tissage", "Tissage", tissageHtml, "village"); });
})();
