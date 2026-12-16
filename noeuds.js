// noeuds.js : LES NŒUDS (A-FAIRE section 38, Codeur 171).
// Dans la fenêtre de l'atelier de Charlie : 4 vrais nœuds appris pas à pas.
//   nœud plat (relier deux cordes de même grosseur), demi-clé (attacher une corde à un poteau),
//   nœud de chaise (une boucle qui ne glisse pas), nœud de huit (arrêter le bout d'une corde).
// Pour chaque nœud : une animation 2D en canvas (la corde se déplace étape par étape, deux couleurs pour les deux brins),
//   puis l'enfant remet les étapes dans l'ordre (clic, doigt, touches 1 à 5, manette : ce sont de vrais boutons), une erreur est expliquée sans pénalité,
//   puis une fiche « Quand l'utiliser ? ». Pièces à chaque nœud réussi la première fois, trophée « Les 4 nœuds », onglet du carnet.
// Le dessin : chaque corde est une courbe lisse en 3 dimensions (x, y, profondeur) vue de face ; on peint les petits morceaux du plus loin au plus près,
//   avec un liseré de la couleur du fond : une corde qui passe DEVANT une autre la coupe, celle qui passe DERRIÈRE est interrompue (comme sur un vrai nœud).
// SÉCURITÉ : on s'entraîne avec un lacet ou une corde à linge ; un nœud qui porte une personne, c'est toujours avec un adulte.
//
// INTERFACE (globales) : noeudsOuvrir() (fenêtre de l'atelier) ; noeudsHtml() / noeudsEcouter() : onglet du carnet ; noeudsComplet(partie) : trophée ; noeudsEssais()
// DONNÉES : partie.noeuds = { v, faits: { plat, demi, chaise, huit : jour }, vues: { plat, demi, chaise, huit : 1 } }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_NOEUD = 8, PIECES_FICHE = 2;
const SECURITE = "Pour s'entraîner, on prend un lacet ou une corde à linge. Un nœud qui doit retenir quelqu'un ou quelque chose de lourd (une balançoire, un hamac, une escalade), c'est toujours avec un adulte qui sait.";
const W = 330, H = 252, RW = 11, FOND = "#f6efdc", ROUGE = "#d8443a", BLEU = "#2b7bd6";

// ---------- les points de passage des cordes : [x, y, profondeur] (profondeur > 0 : devant ; < 0 : derrière) ----------
function tl(P, cx, cy, sx, sy) { return P.map(p => [cx + (p[0] - cx) * sx, cy + (p[1] - cy) * sy, p[2]]); }

// Nœud plat : deux demi-nœuds de sens contraires
const PLAT_B = [[210, 246, 0], [210, 150, 0], [210, 20, 0]];
const PLAT_R = [[110, 246, 0], [110, 150, 0], [110, 20, 0]];
const PLAT_R2 = [[110, 246, 0], [110, 215, 0], [125, 196, 20], [160, 186, 40], [210, 172, 50], [240, 158, 35], [248, 140, 0], [240, 124, -30], [210, 114, -42], [170, 102, -28], [130, 90, -5], [113, 72, 0], [111, 40, 0], [110, 14, 0]];
const PLAT_B3 = [[210, 246, 0], [210, 200, 0], [210, 100, 0], [205, 80, 0], [190, 68, 15], [160, 62, 45], [112, 62, 52], [90, 58, 30], [86, 48, -5], [92, 38, -40], [112, 36, -50], [150, 30, -30], [185, 22, -10], [210, 12, 0]];

// Demi-clé : un tour autour du poteau, puis deux demi-clés sur la corde principale
const DEMI_B = [[322, 185, 0], [262, 184, 0], [200, 182, 0], [160, 180, 0], [135, 177, -60], [100, 172, -60]];
const DEMI_R1 = [[100, 172, -60], [72, 166, -45], [52, 152, 0], [55, 140, 40], [80, 137, 58], [130, 134, 62], [170, 131, 58], [192, 128, 50]];
const DEMI_R2 = DEMI_R1.concat([[206, 134, 50], [214, 152, 48], [216, 172, 46], [214, 187, 38], [206, 201, 10], [192, 207, -15], [180, 198, -35], [176, 184, -45], [176, 160, -40], [176, 138, -40], [178, 114, 0], [182, 98, 10]]);
const DEMI_R3 = DEMI_R2.concat([[190, 82, 20], [220, 72, 30], [250, 76, 40], [266, 92, 45], [270, 130, 45], [270, 165, 45], [268, 184, 42], [264, 200, 18], [250, 208, -10], [240, 198, -30], [238, 184, -45], [238, 150, -40], [238, 110, -38], [238, 84, -35], [240, 60, 0], [242, 44, 10]]);

// Nœud de chaise : le lapin sort du trou, fait le tour de l'arbre et redescend dans le trou
const CH_B = [[330, 150, 0], [285, 151, 0], [240, 151, 0], [190, 150, 0], [150, 148, 0], [115, 132, 0], [102, 100, 0], [115, 70, 0], [150, 52, 0], [185, 62, 0], [198, 100, 0], [192, 128, 0]];
const CH_R1 = [[192, 128, 0], [190, 150, 45], [186, 175, 40], [160, 205, 20], [115, 225, 0], [65, 215, 0], [40, 175, 0], [48, 135, -20]];
const CH_R2 = CH_R1.concat([[75, 122, -40], [100, 118, -40], [107, 116, -40], [122, 112, -10], [138, 106, 50]]);
const CH_R3 = CH_R2.concat([[160, 98, 62], [180, 92, 66], [197, 90, 70], [225, 95, 62], [255, 105, 50], [272, 125, 30], [272, 142, -10], [269, 152, -45], [266, 168, -42], [250, 184, -30], [232, 178, 0]]);
const CH_R4 = CH_R3.concat([[226, 165, 40], [224, 150, 70], [214, 136, 72], [192, 125, 72], [172, 118, 60], [158, 125, 10], [150, 135, -40], [146, 147, -40], [130, 170, -40], [122, 185, -40]]);

// Nœud de huit : le bout fait une boucle, passe derrière la corde, puis dans la boucle
const HU_B = [[160, 248, 0], [160, 205, 0], [157, 160, 0], [135, 128, 0], [119, 100, 0], [112, 88, 0], [128, 48, 0]];
const HU_R1 = [[128, 48, 0], [168, 28, 0], [205, 50, 0], [212, 92, 10], [200, 112, 30], [190, 128, 30], [157, 160, 45], [135, 190, 40], [122, 215, 35]];
const HU_R2 = HU_R1.concat([[130, 228, 5], [160, 232, -50], [190, 224, -35], [203, 200, -10], [205, 182, 0]]);
const HU_R3 = HU_R2.concat([[206, 152, 10], [210, 135, 40], [200, 112, 60], [180, 100, 55], [150, 96, 30], [130, 95, -15], [119, 100, -50], [100, 100, -40], [80, 108, -20], [66, 125, 0]]);

const NOEUDS = [
  { id: "plat", nom: "Le nœud plat", ico: "🔗", court: "relier deux cordes de même grosseur", g: "plat", cor: ["la corde rouge", "la corde bleue"],
    etapes: [
      { t: "Pose les deux cordes côte à côte, les bouts vers le haut : la rouge à gauche, la bleue à droite.", pq: "On commence toujours par bien placer les deux cordes.", R: { r: PLAT_R, b: PLAT_B } },
      { t: "Fais un tour : le bout rouge passe devant la corde bleue (vers la droite), la contourne par derrière (il revient vers la gauche) et ressort vers le haut, à gauche de la bleue.", pq: "C'est le premier demi-nœud. Un seul demi-nœud ne tient pas : il en faut deux.", R: { r: PLAT_R2, b: PLAT_B } },
      { t: "Fais le tour dans l'autre sens : le bout bleu passe devant la corde rouge (vers la gauche), la contourne par derrière (il revient vers la droite) et ressort vers le haut, à droite de la rouge.", pq: "Le deuxième demi-nœud se fait en miroir : le premier était « gauche sur droite » (la rouge devant), celui-ci est « droite sur gauche » (la bleue devant). Fait dans le même sens, il donne un nœud de vache, qui glisse.", R: { r: PLAT_R2, b: PLAT_B3 } },
      { t: "Serre doucement en tirant sur les deux cordes : le nœud est plat, et chaque bout ressort du même côté que sa corde.", pq: "On serre à la fin, pour que le nœud soit bien plat. S'il est de travers, c'est un nœud de vache : on recommence.", serre: [160, 135, 0.86, 0.72], fl: [[100, 226, 66, 242], [222, 226, 256, 242]] },
    ],
    fiche: "Le nœud plat sert à relier deux cordes ou deux ficelles qui ont la même grosseur : fermer un paquet, un sac, un bandage, un foulard. On le retient avec : « droite sur gauche, puis gauche sur droite ». Une fois serré, il est plat et symétrique, et le bout de chaque corde sort du même côté que sa corde. ATTENTION : il ne faut PAS l'utiliser pour porter du poids important (escalade, remorquer, retenir une personne) : si on tire d'un seul côté, si les cordes sont de grosseurs différentes ou glissantes, il peut se défaire. Dans ces cas-là, on demande à un adulte.",
    cerf: false },
  { id: "demi", nom: "La demi-clé", ico: "⚓", court: "attacher une corde à un poteau", g: "demi", cor: ["la corde principale (celle qui tire)", "le bout"],
    etapes: [
      { t: "Fais un tour de corde autour du poteau : la corde passe derrière, puis le bout revient devant.", pq: "Le tour autour du poteau retient déjà la corde, par frottement, avant même le nœud.", R: { b: DEMI_B, r: DEMI_R1 }, pole: true },
      { t: "Première demi-clé : le bout passe devant la corde principale, la contourne par-dessous, puis repasse derrière le bout qui vient du poteau et ressort vers le haut.", pq: "Le bout fait le tour de la corde principale puis se bloque sous lui-même : c'est une demi-clé.", R: { b: DEMI_B, r: DEMI_R2 }, pole: true },
      { t: "Deuxième demi-clé : refais la même chose un peu plus loin sur la corde principale, dans le même sens.", pq: "Une seule demi-clé peut glisser : avec deux, la corde tient bien. On les fait dans le même sens.", R: { b: DEMI_B, r: DEMI_R3 }, pole: true },
      { t: "Serre : tire sur la corde principale pour que les deux demi-clés se collent contre elle.", pq: "On serre à la fin, en tirant sur la corde principale. Ce nœud se défait facilement, même après avoir tiré.", pole: true, fl: [[270, 214, 322, 214]] },
    ],
    fiche: "Le tour mort avec deux demi-clés sert à attacher une corde à un poteau, un anneau, une barrière ou une branche : amarrer une petite barque au ponton, attacher une corde à linge, fixer une bâche. Le tour autour du poteau retient la corde, les deux demi-clés la bloquent. Une seule demi-clé peut glisser, c'est pour ça qu'on en met deux. Il se serre bien sous la tension et se défait facilement. Il n'est pas fait pour retenir une personne : pour ça, on demande à un adulte.",
    cerf: true },
  { id: "chaise", nom: "Le nœud de chaise", ico: "🛟", court: "faire une boucle qui ne glisse pas", g: "chaise", cor: ["la corde principale (l'arbre)", "le bout (le lapin)"],
    etapes: [
      { t: "Fais un petit trou (un rond) dans la corde : la partie rouge passe par-dessus la bleue. La rouge continue, elle fera la grande boucle.", pq: "On commence par le trou : c'est la maison du lapin.", R: { b: CH_B, r: CH_R1 } },
      { t: "Le lapin sort du trou : passe le bout rouge dans le trou, par derrière, et ressors-le devant.", pq: "Le bout monte dans le trou par derrière. On ne peut pas le faire dans l'autre sens.", R: { b: CH_B, r: CH_R2 } },
      { t: "Le lapin fait le tour de l'arbre : le bout passe derrière la corde bleue (la corde principale) et ressort de l'autre côté.", pq: "L'arbre, c'est la corde principale : le bout doit passer derrière elle.", R: { b: CH_B, r: CH_R3 } },
      { t: "Puis il repasse devant la corde bleue et redescend dans le trou, par où il est sorti.", pq: "Le lapin retourne dans son trou : le bout reste à l'intérieur de la boucle.", R: { b: CH_B, r: CH_R4 } },
      { t: "Serre : tire sur la corde principale et sur la boucle, le bout doit rester dedans.", pq: "On serre à la fin, en tirant sur la corde principale. Garde un bout assez long, de la longueur de ta main.", serre: [170, 150, 0.8, 0.8], fl: [[272, 176, 322, 176]] },
    ],
    fiche: "Le nœud de chaise fait une boucle au bout d'une corde : une boucle qui ne glisse pas et ne se resserre pas, même quand on tire fort. On l'utilise pour passer une boucle autour d'un arbre, d'un poteau ou d'un anneau, pour attacher une corde à un objet, ou pour que quelqu'un attrape la boucle. Même après avoir bien tiré, il se défait facilement. Garde un bout assez long : si la corde est secouée sans rien tirer, le nœud peut se desserrer. Pour retenir une personne, c'est toujours avec un adulte qui sait.",
    cerf: true },
  { id: "huit", nom: "Le nœud de huit", ico: "8️⃣", court: "arrêter le bout d'une corde", g: "huit", cor: ["la corde principale", "le bout"],
    etapes: [
      { t: "Fais une boucle : le bout rouge passe par-dessus la corde bleue.", pq: "On commence par la boucle, le bout au-dessus de la corde.", R: { b: HU_B, r: HU_R1 } },
      { t: "Passe le bout derrière la corde bleue, puis ramène-le vers le haut.", pq: "Le bout fait un tour derrière la corde principale : c'est ce qui donne la forme du huit.", R: { b: HU_B, r: HU_R2 } },
      { t: "Glisse le bout dans la boucle : il entre par devant et ressort derrière.", pq: "Le bout traverse la boucle de l'avant vers l'arrière. Il ressemble alors à un huit.", R: { b: HU_B, r: HU_R3 } },
      { t: "Serre en tirant sur la corde bleue et sur le bout rouge : on voit un huit.", pq: "On serre à la fin : le nœud devient un petit gros paquet, impossible à passer dans un trou.", serre: [140, 150, 0.86, 0.86] },
    ],
    fiche: "Le nœud de huit est un nœud d'arrêt : il fait une grosse boule au bout de la corde, pour qu'elle ne s'échappe pas d'un trou, d'une poulie ou d'un anneau (par exemple le bout d'une corde à linge ou d'une corde de voile). Il ne glisse pas, il est facile à reconnaître grâce à sa forme de 8, et il se défait facilement, même après avoir tiré. C'est aussi le nœud qu'on trouve au bout de beaucoup de cordes de bateau.",
    cerf: false },
];
const IDS = NOEUDS.map(n => n.id);
const VOIX_OK = "Bravo, tu as remis toutes les étapes dans l'ordre !";

// ---------- petits outils ----------
function nd_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function nd_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function nd_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function nd_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function nd_ou() { return window.atelierOutils || null; }
function nd_jour() { const a = nd_amb(); return a && nd_num(a.jour) ? Math.floor(a.jour) : 0; }
function nd_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function nd_donner(n) { const p = nd_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; nd_sauf(() => majEquipe()); nd_sauf(() => sonEffet("piece")); } }
function nd_trophee() {
  let tro = ""; const p = nd_partie();
  nd_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function nd_donnees() {
  const p = nd_partie(); if (!p) return null;
  let d = p.noeuds;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.noeuds = {};
  d.v = 1;
  for (const cle of ["faits", "vues"]) {
    if (!d[cle] || typeof d[cle] !== "object" || Array.isArray(d[cle])) d[cle] = {};
    for (const k of Object.keys(d[cle])) {
      if (IDS.indexOf(k) < 0) delete d[cle][k];
      else if (cle === "faits") { if (nd_num(d.faits[k]) && d.faits[k] >= 0) d.faits[k] = Math.floor(d.faits[k]); else delete d.faits[k]; }
      else if (!d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
    }
  }
  return d;
}
function nd_nbFaits(d) { return d ? IDS.filter(k => nd_num(d.faits[k])).length : 0; }
function nd_nbVues(d) { return d ? IDS.filter(k => d.vues[k]).length : 0; }
function noeudsComplet(p) { try { const d = p && p.noeuds; return !!d && !!d.faits && !!d.vues && IDS.every(k => nd_num(d.faits[k]) && d.faits[k] >= 0 && !!d.vues[k]); } catch (e) { return false; } }
function nd_cerf() { const p = nd_partie(); return !!(p && p.cerfvolant && nd_num(p.cerfvolant.fait) && p.cerfvolant.fait >= 0); }
const PHRASE_CERF = "Ton cerf-volant : on attache sa ficelle avec un nœud solide qui ne glisse pas, comme le nœud de chaise ou la demi-clé. Avec un adulte, bien sûr !";

// ---------- les courbes ----------
function nd_spline(P, par) {   // Catmull-Rom centripète en 3 dimensions
  const n = P.length; if (n < 2) return P.map(p => p.slice());
  const out = [];
  const dd = (a, b) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + 1e-6);
  for (let i = 0; i < n - 1; i++) {
    const p1 = P[i], p2 = P[i + 1];
    const p0 = i === 0 ? [2 * p1[0] - p2[0], 2 * p1[1] - p2[1], 2 * p1[2] - p2[2]] : P[i - 1];
    const p3 = i === n - 2 ? [2 * p2[0] - p1[0], 2 * p2[1] - p1[1], 2 * p2[2] - p1[2]] : P[i + 2];
    const t0 = 0, t1 = t0 + dd(p0, p1), t2 = t1 + dd(p1, p2), t3 = t2 + dd(p2, p3);
    for (let k = 0; k < par; k++) {
      const t = t1 + (t2 - t1) * k / par, q = [0, 0, 0];
      for (let c = 0; c < 3; c++) {
        const A1 = (t1 - t) / (t1 - t0) * p0[c] + (t - t0) / (t1 - t0) * p1[c];
        const A2 = (t2 - t) / (t2 - t1) * p1[c] + (t - t1) / (t2 - t1) * p2[c];
        const A3 = (t3 - t) / (t3 - t2) * p2[c] + (t - t2) / (t3 - t2) * p3[c];
        const B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2;
        const B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3;
        q[c] = (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2;
      }
      out.push(q);
    }
  }
  out.push(P[n - 1].slice());
  return out;
}
function nd_long(L) { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]); return s; }
function nd_coupe(L, s) {   // le début de la courbe, sur une longueur s
  const out = [L[0]]; let acc = 0;
  for (let i = 1; i < L.length; i++) {
    const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]);
    if (acc + d >= s) { const u = d > 0 ? (s - acc) / d : 0; out.push([0, 1, 2].map(c => L[i - 1][c] + (L[i][c] - L[i - 1][c]) * u)); return out; }
    out.push(L[i]); acc += d;
  }
  return out;
}
function nd_reechant(L, m) {   // m points régulièrement répartis sur la longueur
  const tot = nd_long(L), out = []; let i = 1, acc = 0;
  for (let k = 0; k < m; k++) {
    const s = tot * k / (m - 1);
    while (i < L.length - 1 && acc + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]) < s) { acc += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]); i++; }
    const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]), u = d > 0 ? Math.max(0, Math.min(1, (s - acc) / d)) : 0;
    out.push([0, 1, 2].map(c => L[i - 1][c] + (L[i][c] - L[i - 1][c]) * u));
  }
  return out;
}
function nd_memes(a, b) { return a.length === b.length && a.every((p, k) => p[0] === b[k][0] && p[1] === b[k][1] && p[2] === b[k][2]); }
function nd_debute(petit, grand) { return petit.length <= grand.length && petit.every((p, k) => p[0] === grand[k][0] && p[1] === grand[k][1] && p[2] === grand[k][2]); }

// les points de passage d'une étape (les étapes « serrer » reprennent la précédente en la resserrant)
function nd_points(K, i) {
  const E = K.etapes[i];
  if (E.R) return E.R;
  const av = nd_points(K, i - 1), s = E.serre;
  if (!s) return av;
  return { r: tl(av.r, s[0], s[1], s[2], s[3]), b: tl(av.b, s[0], s[1], s[2], s[3]) };
}
function nd_forme(K, i) { const R = nd_points(K, i); return { r: R.r, b: R.b }; }

// ---------- la peinture ----------
function nd_peint(ctx, K, cordes, flAlpha, fl) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = FOND; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const k = ctx.canvas.width / W; ctx.setTransform(k, 0, 0, k, 0, 0);
  const segs = []; let n = 0;
  for (const c of cordes) for (let j = 1; j < c.pts.length; j++) {
    const a = c.pts[j - 1], b = c.pts[j];
    segs.push({ z: (a[2] + b[2]) / 2, i: n++, a, b, c: c.c });
  }
  if (K.poteau) segs.push({ z: 0, i: -1, pole: true });
  segs.sort((p, q) => p.z - q.z || p.i - q.i);
  ctx.lineJoin = "round";
  for (const s of segs) {
    if (s.pole) { nd_poteau(ctx); continue; }
    ctx.beginPath(); ctx.moveTo(s.a[0], s.a[1]); ctx.lineTo(s.b[0], s.b[1]);
    ctx.lineCap = "butt"; ctx.strokeStyle = FOND; ctx.lineWidth = RW + 6; ctx.stroke();
    ctx.lineCap = "round"; ctx.strokeStyle = s.c; ctx.lineWidth = RW; ctx.stroke();
  }
  if (fl && flAlpha > 0) {
    ctx.globalAlpha = flAlpha; ctx.strokeStyle = "#3a2410"; ctx.fillStyle = "#3a2410"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (const f of fl) {
      const dx = f[2] - f[0], dy = f[3] - f[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2] - ux * 6, f[3] - uy * 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f[2], f[3]); ctx.lineTo(f[2] - ux * 14 - uy * 7, f[3] - uy * 14 + ux * 7); ctx.lineTo(f[2] - ux * 14 + uy * 7, f[3] - uy * 14 - ux * 7); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function nd_poteau(ctx) {
  const g = ctx.createLinearGradient(88, 0, 132, 0);
  g.addColorStop(0, "#8a5a2c"); g.addColorStop(0.45, "#b98650"); g.addColorStop(1, "#7a4d24");
  ctx.fillStyle = g; ctx.fillRect(88, 22, 44, 214);
  ctx.fillStyle = "#c9985f"; ctx.beginPath(); ctx.ellipse(110, 22, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6a4220"; ctx.beginPath(); ctx.ellipse(110, 236, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2410"; ctx.font = "bold 13px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.fillText("poteau", 110, 250); ctx.textAlign = "left";
}
function nd_cordes(K, i, avant, f, grandir) {   // les cordes à peindre pour l'étape i, avec l'avancement f (0 à 1) depuis l'étape précédente
  const cur = nd_forme(K, i), prev = i > 0 ? nd_forme(K, i - 1) : null, res = [];
  for (const cle of ["b", "r"]) {
    const c = cle === "b" ? BLEU : ROUGE, P = cur[cle], D = nd_spline(P, 10);
    if (!prev || f >= 1) { if (!prev && f < 1) { res.push({ c, pts: nd_coupe(D, nd_long(D) * f) }); } else res.push({ c, pts: D }); continue; }
    const Q = prev[cle];
    if (nd_memes(Q, P)) res.push({ c, pts: D });
    else if (nd_debute(Q, P)) { const Dq = nd_spline(Q, 10), a = nd_long(Dq), b = nd_long(D); res.push({ c, pts: nd_coupe(D, a + (b - a) * f) }); }
    else {
      const A = nd_reechant(nd_spline(Q, 10), 90), B = nd_reechant(D, 90);
      res.push({ c, pts: A.map((p, k) => [p[0] + (B[k][0] - p[0]) * f, p[1] + (B[k][1] - p[1]) * f, p[2] + (B[k][2] - p[2]) * f]) });
    }
  }
  return res;
}
let ANIM = null;
function nd_dessiner(cv, K, i, anime) {   // dessine l'étape i sur le canvas (avec l'animation si on veut)
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), E = K.etapes[i];
  const fin = nd_cordes(K, i, null, 1);
  const peindre = (f) => nd_peint(ctx, { poteau: !!K.etapes[i].pole }, nd_cordes(K, i, null, f), f >= 1 ? 1 : f, E.fl);
  const token = ANIM = {};
  if (!anime || nd_reduit()) { nd_peint(ctx, { poteau: !!E.pole }, fin, 1, E.fl); return; }
  const t0 = performance.now(), dur = 1700;
  (function pas(now) {
    if (ANIM !== token || !document.body.contains(cv)) return;
    const u = Math.max(0, Math.min(1, ((now || performance.now()) - t0) / dur)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    peindre(e);
    if (u < 1) requestAnimationFrame(pas);
  })(t0);
}
function nd_toile(K, i, aria) {
  return "<canvas id='nd_cv' class='nd_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(aria) + "'></canvas>" +
    "<p class='nd_lg' aria-hidden='true'><span class='nd_pt' style='background:" + ROUGE + "'></span> " + esc(K.cor[K.id === "plat" ? 0 : 1]) + " &nbsp; <span class='nd_pt' style='background:" + BLEU + "'></span> " + esc(K.cor[K.id === "plat" ? 1 : 0]) + "</p>";
}
function nd_apres(K, i, anime) { setTimeout(() => nd_dessiner(document.getElementById("nd_cv"), K, i, anime), 20); }
const IMG = {};
function nd_image(K, i) {   // une image fixe de l'étape i (pour le carnet), gardée en mémoire
  const cle = K.id + i; if (IMG[cle]) return IMG[cle];
  return IMG[cle] = nd_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; nd_dessiner(cv, K, i, false); return cv.toDataURL("image/png"); }) || "";
}
function nd_css() {
  if (document.getElementById("nd_css")) return;
  const s = document.createElement("style"); s.id = "nd_css";
  s.textContent = ".nd_cv{display:block;width:min(100%,360px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:" + FOND + "}" +
    ".nd_lg{text-align:center;margin:2px 0 6px;font-size:.92em}.nd_pt{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px}" +
    ".nd_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b0702a}" +
    "@media (prefers-reduced-motion:reduce){.nd_cv{transition:none}}";
  document.head.appendChild(s);
}

// ---------- la fenêtre (celle de l'atelier : voix, touches et « texte très grand » déjà gérés) ----------
let ST = null;
function nd_cherche(id) { return NOEUDS.find(n => n.id === id); }
function nd_accueil(message) {
  const o = nd_ou(), d = nd_donnees(); if (!o || !d) return;
  nd_css(); ST = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un bon nœud, ça sert tous les jours ! Je te montre quatre nœuds : regarde la corde bouger, étape par étape, puis remets les étapes dans l'ordre. Essaie ensuite avec un lacet ! »</p>";
  if (nd_cerf()) h += "<p class='ate_p'>🪁 " + esc(PHRASE_CERF) + "</p>";
  const b = [];
  for (const K of NOEUDS) {
    const fait = nd_num(d.faits[K.id]);
    h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>" + K.ico + "</span><div><b>" + esc(K.nom) + "</b> " + (fait ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Pour " + esc(K.court) + "." + (d.vues[K.id] ? " Fiche lue." : "") + "</div></div></div>";
    b.push({ t: K.nom, cl: fait ? "" : "ate_v", f: () => nd_voir(K.id, 0) });
  }
  h += "<p class='ate_p'>Nœuds réussis : <b>" + nd_nbFaits(d) + " sur " + NOEUDS.length + "</b> · fiches lues : <b>" + nd_nbVues(d) + " sur " + NOEUDS.length + "</b>" + (noeudsComplet(nd_partie()) ? " · 🏆 Trophée « Les 4 nœuds »" : "") + "</p>";
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  const tF = {}; NOEUDS.forEach((K, k) => { tF[String(k + 1)] = () => nd_voir(K.id, 0); });
  o.fenetre("Les nœuds", h, b, (message || "") + " Les nœuds. Charlie te montre quatre nœuds : " + NOEUDS.map((K, k) => (k + 1) + ", " + K.nom + ", pour " + K.court).join(". ") + ". " + SECURITE, tF);
}
function nd_voir(id, i, anime) {
  const o = nd_ou(), K = nd_cherche(id); if (!o || !K || !nd_donnees()) return;
  nd_css();
  i = Math.max(0, Math.min(K.etapes.length - 1, i | 0));
  const E = K.etapes[i], dernier = i === K.etapes.length - 1;
  let h = "<p class='ate_p'><b>" + K.ico + " " + esc(K.nom) + " : étape " + (i + 1) + " sur " + K.etapes.length + "</b></p>";
  h += nd_toile(K, i, K.nom + ", étape " + (i + 1) + " : " + E.t);
  h += "<div class='ate_pt' aria-hidden='true'>" + K.etapes.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(E.t) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => nd_voir(id, i - 1) });
  b.push(dernier ? { t: "À toi : remets les étapes dans l'ordre", cl: "ate_v", f: () => nd_ordre(id, true) } : { t: "Étape suivante", cl: "ate_v", f: () => nd_voir(id, i + 1) });
  b.push({ t: "Revoir l'animation", cl: "", f: () => nd_voir(id, i, true) });
  b.push({ t: "Les nœuds", cl: "ate_g", f: () => nd_accueil() });
  const suite = () => (dernier ? nd_ordre(id, true) : nd_voir(id, i + 1));
  o.fenetre(K.nom + " : " + (i + 1) + " sur " + K.etapes.length, h, b, K.nom + ". Étape " + (i + 1) + ". " + E.t, { "1": suite, "ArrowRight": suite, "ArrowLeft": () => { if (i > 0) nd_voir(id, i - 1); }, "r": () => nd_voir(id, i, true) });
  nd_apres(K, i, anime !== false);
}
function nd_melange(n, graine) { const a = []; for (let k = 0; k < n; k++) a.push(k); for (let k = n - 1; k > 0; k--) { const j = (graine * 7 + k * 5 + 3) % (k + 1); const t = a[k]; a[k] = a[j]; a[j] = t; } if (a.every((v, k) => v === k)) a.reverse(); return a; }
function nd_ordre(id, debut) {
  const o = nd_ou(), K = nd_cherche(id), d = nd_donnees(); if (!o || !K || !d) return;
  nd_css();
  if (debut || !ST || ST.id !== id) ST = { id, pris: [], ordre: nd_melange(K.etapes.length, nd_jour() + IDS.indexOf(id) + 2), retour: "", ok: false, fini: false, fautes: 0 };
  const restes = ST.ordre.filter(k => ST.pris.indexOf(k) < 0);
  let h = "<p class='ate_p'><b>" + K.ico + " " + esc(K.nom) + "</b> : remets les étapes dans l'ordre. Choisis ce qu'on fait <b>en " + (ST.pris.length === 0 ? "premier" : (ST.pris.length + 1) + "<sup>e</sup>") + "</b>.</p>";
  if (ST.pris.length) h += nd_toile(K, ST.pris.length - 1, K.nom + " : l'état de la corde après " + ST.pris.length + " étape" + (ST.pris.length > 1 ? "s" : ""));
  if (ST.pris.length) h += "<ol class='ate_ol' aria-label='Étapes déjà faites'>" + ST.pris.map(k => "<li>" + esc(K.etapes[k].t) + "</li>").join("") + "</ol>";
  if (ST.retour) h += "<p class='ate_dom " + (ST.ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(ST.retour) + "</p>";
  const b = restes.map((k, n) => ({ t: (n + 1) + ". " + K.etapes[k].t, cl: "ate_v", dans: true, f: () => nd_choisir(k) }));
  b.push({ t: "Revoir l'animation", cl: "ate_g", f: () => nd_voir(id, 0) });
  const tF = {}; restes.forEach((k, n) => { tF[String(n + 1)] = () => nd_choisir(k); });
  o.fenetre("Remets dans l'ordre : " + K.nom.toLowerCase(), h, b, K.nom + ". Remets les étapes dans l'ordre. " + restes.map((k, n) => (n + 1) + ". " + K.etapes[k].t).join(". ") + ". " + (ST.retour || ""), tF);
  if (ST.pris.length) nd_apres(K, ST.pris.length - 1, false);
}
function nd_choisir(k) {
  if (!ST || ST.fini) return;
  const K = nd_cherche(ST.id), attendu = ST.pris.length; if (!K) return;
  if (k === attendu) {
    ST.pris.push(k);
    if (ST.pris.length === K.etapes.length) { ST.fini = true; return nd_fin(K); }
    ST.ok = true; ST.retour = "Oui ! " + K.etapes[k].pq;
  } else {
    ST.fautes++; ST.ok = false;
    ST.retour = "Pas encore, ce n'est pas grave ! " + K.etapes[attendu].pq + " Essaie une autre étape.";
  }
  nd_ordre(K.id, false);
}
function nd_fin(K) {
  const o = nd_ou(), d = nd_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!nd_num(d.faits[K.id])) {
    d.faits[K.id] = nd_jour(); nd_donner(PIECES_NOEUD); rec = " (+" + PIECES_NOEUD + " pièces)";
    nd_sauf(() => ajouterAuJournal("J'ai appris " + (K.id === "demi" ? "la" : "le") + " " + K.nom.toLowerCase().replace(/^l[ea] /, "") + " à l'atelier avec Charlie."));
    nd_sauf(() => sauver()); tro = nd_trophee();
  }
  nd_sauf(() => sonEffet("soin"));
  let h = "<p class='ate_p'><b>" + K.ico + " " + esc(K.nom) + " : réussi !</b></p>" + nd_toile(K, K.etapes.length - 1, K.nom + " : le nœud est fini");
  h += "<ol class='ate_ol' aria-label='Les étapes dans l'ordre'>" + K.etapes.map(e => "<li>" + esc(e.t) + "</li>").join("") + "</ol>";
  h += "<p class='ate_p ate_ok' role='status'>" + (ST && ST.fautes ? "Bravo, tu as trouvé le bon ordre ! " : "Bravo, du premier coup ! ") + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà réussi : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Essaie maintenant avec un vrai lacet ou une corde à linge, avec ta famille.</p>";
  const b = [{ t: "Quand l'utiliser ?", cl: "ate_v", f: () => nd_fiche(K.id) }, { t: "Revoir l'animation", cl: "", f: () => nd_voir(K.id, 0) }, { t: "Les nœuds", cl: "ate_g", f: () => nd_accueil() }];
  o.fenetre(K.nom + " : bravo !", h, b, VOIX_OK + " " + K.nom + (rec ? rec : "") + "." + tro, { "1": () => nd_fiche(K.id) });
  nd_apres(K, K.etapes.length - 1, true);
}
function nd_fiche(id) {
  const o = nd_ou(), d = nd_donnees(), K = nd_cherche(id); if (!o || !d || !K) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; nd_donner(PIECES_FICHE); nd_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + nd_trophee(); }
  const cerf = K.cerf && nd_cerf();
  const h = "<p class='ate_p'><b>" + K.ico + " " + esc(K.nom) + " : quand l'utiliser ?</b></p><p class='ate_p'>" + esc(K.fiche) + "</p>" + (cerf ? "<p class='ate_p'>🪁 " + esc(PHRASE_CERF) + "</p>" : "") + "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const b = [{ t: "Les nœuds", cl: "ate_v", f: () => nd_accueil() }, { t: "Revoir l'animation", cl: "", f: () => nd_voir(id, 0) }];
  o.fenetre(K.nom + " : quand l'utiliser ?", h, b, K.nom + ". Quand l'utiliser ? " + K.fiche + " " + (cerf ? PHRASE_CERF + " " : "") + SECURITE + " " + rec, { "1": () => nd_accueil() });
}
function noeudsOuvrir() { nd_accueil(); }

// ---------- l'onglet « Nœuds » du carnet ----------
function noeudsHtml() {
  const d = nd_donnees();
  let h = "<div id='nd_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🧵 Les nœuds</h3><button type='button' class='k_btn' onclick='noeudsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les nœuds apparaissent quand une partie est lancée.</p></div>";
  nd_css();
  h += "<p>À l'atelier de Charlie, tu apprends quatre vrais nœuds. Nœuds réussis : <b>" + nd_nbFaits(d) + " sur " + NOEUDS.length + "</b> · fiches lues : <b>" + nd_nbVues(d) + " sur " + NOEUDS.length + "</b>" + (noeudsComplet(nd_partie()) ? " · 🏆 Trophée « Les 4 nœuds »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  if (nd_cerf()) h += "<p>🪁 " + esc(PHRASE_CERF) + "</p>";
  NOEUDS.forEach(K => {
    const fait = nd_num(d.faits[K.id]);
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + K.ico + " " + esc(K.nom) + "</b> : pour " + esc(K.court) + (fait ? " · ✅ réussi" : " · à apprendre à l'atelier");
    if (fait) {
      const im = nd_image(K, K.etapes.length - 1);
      if (im) h += "<img class='nd_im' alt='" + esc(K.nom + " : le nœud terminé") + "' src='" + im + "'>";
      h += "<ol>" + K.etapes.map(e => "<li>" + esc(e.t) + "</li>").join("") + "</ol>";
    }
    h += d.vues[K.id] ? "<br>" + esc(K.fiche) : "<br><i>La fiche « Quand l'utiliser ? » est à lire à l'atelier de Charlie.</i>";
    h += "</div>";
  });
  return h + "</div>";
}
function noeudsEcouter() { nd_sauf(() => { const el = document.getElementById("nd_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "noeuds" }); }); }

function noeudsEssais() {
  return { donnees: nd_donnees, accueil: nd_accueil, voir: nd_voir, ordre: nd_ordre, choisir: nd_choisir, fiche: nd_fiche, etat: () => ST, NOEUDS, forme: (id, i) => nd_forme(nd_cherche(id), i), image: (id, i) => nd_image(nd_cherche(id), i),
    dessiner: (cv, id, i, a) => nd_dessiner(cv, nd_cherche(id), i, a), html: noeudsHtml };
}
window.noeudsOuvrir = noeudsOuvrir; window.noeudsHtml = noeudsHtml; window.noeudsEcouter = noeudsEcouter; window.noeudsComplet = noeudsComplet; window.noeudsEssais = noeudsEssais;
})();
