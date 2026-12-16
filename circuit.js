// circuit.js : LE CIRCUIT ÉLECTRIQUE (A-FAIRE section 49, Codeur 233).
// Dans la fenêtre de l'atelier de Charlie (famille « Lumière, aimants et électricité ») : une pile plate de 4,5 V, une boucle de fils avec 4 places, et des pièces à poser : fil, petite ampoule, interrupteur,
//   diode, objet à tester, ou rien (un trou). On monte le circuit en CHOISISSANT (une place, puis une pièce : pas besoin de glisser), on devine sans pénalité, puis on regarde.
// FAITS VRAIS ET PRUDENTS : il faut une boucle FERMÉE de la pile à l'ampoule et retour pour que le courant passe ; un interrupteur ouvre ou ferme la boucle ; les métaux (clé, trombone, papier d'aluminium, cuillère
//   en métal) laissent passer le courant, la mine de crayon (graphite) en laisse passer un peu ; le bois, le plastique, la gomme, le papier et le verre sont des isolants ; deux ampoules l'une après l'autre (en série)
//   brillent moins qu'une seule ; une diode ne laisse passer le courant que dans un sens ; relier directement les deux bornes de la pile (court-circuit) la fait chauffer et l'abîme : montré ici seulement comme une ERREUR
//   à éviter, sans flamme. SÉCURITÉ : seulement des piles, JAMAIS la prise de courant ni les fils de la maison.
// MODÈLE LOGIQUE (vérifié par le code, elc_analyse) : le circuit est une boucle de 4 places ; chaque pièce laisse passer ou non (fil, ampoule, interrupteur fermé, diode dans le bon sens, objet conducteur : oui ;
//   trou, interrupteur ouvert, diode à l'envers, isolant : non) ; boucle fermée = toutes laissent passer ; n ampoules à la suite et une résistance r (mine de crayon) : courant 1 / (n + r), lumière de chaque ampoule
//   (courant au carré) : 1 pour une ampoule seule, 0,25 pour deux ; boucle fermée sans ampoule = court-circuit (erreur à éviter). Les devinettes et le défi tirent leurs réponses de ce modèle, pas d'une table.
// DESSIN : canvas 2D ; le courant est dessiné par de petits points qui avancent de la borne + vers la borne − (immédiat et immobile avec « réduire les animations »).
// INTERFACE (globales) : circuitOuvrir() ; circuitHtml() / circuitEcouter() : onglet du carnet ; circuitComplet(partie) : trophée ; circuitEssais()
// DONNÉES : partie.circuitelec = { v, boucle, interrupt, serie, diode : jour (devinettes vues), defi : jour, court : jour (court-circuit vu), objs : { id : jour }, bons, essais, tour, vues : { id : 1 } }
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, PIECES_OBJ = 1;
const W = 330, H = 262, FOND = "#f4f1ea", NS = 4, YB = 70;
const CX = [66, 126, 186, 246];
const PTS = [[112, 218], [30, 218], [30, YB], [300, YB], [300, 218], [218, 218]];
const CLES = ["boucle", "interrupt", "serie", "diode"];
const IDS_FICHES = ["boucle", "matieres", "serie", "securite"];
const OBJETS = [
  { id: "cle", nom: "la clé", court: "Clé", ico: "🔑", r: 0, coul: "#d9d2b6", mat: "un métal" },
  { id: "trombone", nom: "le trombone", court: "Trombone", ico: "📎", r: 0, coul: "#d9dde2", mat: "un métal" },
  { id: "alu", nom: "le papier d'aluminium", court: "Alu", ico: "", r: 0, coul: "#c9ced4", mat: "un métal" },
  { id: "cuillere", nom: "la cuillère en métal", court: "Cuillère", ico: "🥄", r: 0, coul: "#d7dadd", mat: "un métal" },
  { id: "mine", nom: "la mine de crayon", court: "Mine", ico: "✏️", r: 0.6, coul: "#b7b7bd", mat: "du graphite" },
  { id: "bois", nom: "le morceau de bois", court: "Bois", ico: "🪵", r: null, coul: "#e2c79a", mat: "du bois" },
  { id: "plastique", nom: "le bout de plastique", court: "Plastique", ico: "🥤", r: null, coul: "#bfe3f2", mat: "du plastique" },
  { id: "gomme", nom: "la gomme", court: "Gomme", ico: "", r: null, coul: "#f2b8c2", mat: "du caoutchouc" },
  { id: "papier", nom: "le papier", court: "Papier", ico: "📄", r: null, coul: "#f7f5ee", mat: "du papier" },
  { id: "verre", nom: "le verre", court: "Verre", ico: "🥛", r: null, coul: "#dff1f5", mat: "du verre" }
];
const NOMS_P = { vide: "un trou", fil: "un fil", amp: "une ampoule", int: "un interrupteur", dio: "une diode", obj: "un objet" };
const SECURITE = "Chez toi, seulement avec des piles et un adulte. N'approche jamais un fil ni un objet en métal d'une prise de courant. Ne relie jamais les deux bouts d'une pile avec un fil.";
const SECURITE_PLUS = "Le courant de la maison est très dangereux. Une pile reliée directement par ses deux bornes (+ et −) chauffe et s'abîme. Ici, tout est dessiné et rien n'est dangereux.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const FICHES = {
  boucle: { nom: "Une boucle fermée", ico: "🔁",
    t: "Pour qu'une petite ampoule s'allume, le courant doit pouvoir faire tout le tour : il part d'une borne de la pile, passe par l'ampoule, et revient à l'autre borne. Si la boucle est coupée quelque part (un fil qui n'est pas relié, un trou), le courant ne passe plus et l'ampoule reste éteinte. Un interrupteur sert à couper ou à fermer la boucle : ouvert, la boucle est coupée ; fermé, le courant passe. Dans le dessin, le courant est montré par de petits points qui avancent, dans le sens habituel, de la borne + vers la borne −. Une pile plate de 4,5 volts est une petite pile, très différente du courant de la maison." },
  matieres: { nom: "Conducteurs et isolants", ico: "🔑",
    t: "Les métaux (une clé, un trombone, du papier d'aluminium, une cuillère en métal) laissent passer le courant : ce sont des conducteurs. La mine d'un crayon est en graphite : elle laisse passer un peu de courant, et l'ampoule brille moins qu'avec un fil. Le bois, le plastique, la gomme, le papier et le verre ne laissent pas passer le courant : ce sont des isolants. C'est pour cela que les fils électriques sont en métal, entourés de plastique." },
  serie: { nom: "Deux ampoules à la suite, et la diode", ico: "💡",
    t: "Quand on met deux ampoules l'une après l'autre (en série), le même courant passe par les deux, et chacune brille moins qu'une ampoule toute seule. Si l'une des deux est enlevée, la boucle est coupée et l'autre s'éteint aussi. On peut aussi brancher des ampoules côte à côte (en parallèle) : ce sera pour une autre fois. Une diode ne laisse passer le courant que dans un seul sens : à l'envers, elle coupe la boucle, comme un interrupteur ouvert. On en trouve dans beaucoup d'appareils." },
  securite: { nom: "Seulement des piles", ico: "🔋",
    t: "On essaie toujours avec des piles, jamais avec la prise de courant ni les fils de la maison : ce courant est beaucoup plus fort et il est dangereux. Notre corps laisse aussi passer le courant, et l'eau aussi : c'est une raison de plus de ne jamais jouer avec les prises. Si on relie directement les deux bornes d'une pile avec un fil ou un objet en métal, c'est un court-circuit : le courant passe tout droit, sans ampoule pour le freiner, la pile chauffe et s'abîme. Une ampoule dans la boucle freine le courant : c'est utile. On le montre ici seulement comme une erreur à éviter." }
};
const DEFIS = [
  { ph: "Allume deux ampoules avec un seul interrupteur : quand on ouvre l'interrupteur, les deux doivent s'éteindre", ind: "Mets les deux ampoules et l'interrupteur dans le circuit, puis un fil dans la place qui reste (un trou coupe la boucle), puis ferme l'interrupteur.",
    ok: a => a.n === 2 && a.ni === 1 && a.allume, bravo: "Les deux ampoules sont à la suite, avec un seul interrupteur : fermé, elles brillent (un peu moins que seules) ; ouvert, la boucle est coupée et elles s'éteignent toutes les deux." },
  { ph: "Allume une ampoule avec une diode (dans le bon sens) et un interrupteur", ind: "Mets une ampoule, une diode et un interrupteur, un fil dans la place qui reste ; tourne la diode si besoin et ferme l'interrupteur.",
    ok: a => a.n === 1 && a.ni >= 1 && a.nd >= 1 && a.allume, bravo: "La diode est dans le bon sens et l'interrupteur est fermé : le courant fait tout le tour et l'ampoule s'allume." }
];

// ---------- petits outils ----------
function elc_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function elc_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function elc_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function elc_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function elc_ou() { return window.atelierOutils || null; }
function elc_jour() { const a = elc_amb(); return a && elc_num(a.jour) ? Math.max(0, Math.floor(a.jour)) : 0; }
function elc_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function elc_donner(n) { const p = elc_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; elc_sauf(() => majEquipe()); elc_sauf(() => sonEffet("piece")); } }
function elc_trophee() {
  let tro = ""; const p = elc_partie();
  elc_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) elc_sauf(() => sauver());
  return tro;
}
function elc_objet(id) { return OBJETS.find(o => o.id === id) || null; }

// ---------- le modèle logique ----------
function elc_s(t, x) { return Object.assign({ t, on: false, sens: 1, o: 0 }, x || {}); }
function elc_pose(s) {   // la pièce laisse-t-elle passer le courant ? { ok, cause, r }
  if (s.t === "fil") return { ok: true, r: 0 };
  if (s.t === "amp") return { ok: true, r: 0 };
  if (s.t === "int") return s.on ? { ok: true, r: 0 } : { ok: false, cause: "int" };
  if (s.t === "dio") return s.sens === 1 ? { ok: true, r: 0 } : { ok: false, cause: "dio" };
  if (s.t === "obj") { const o = OBJETS[s.o] || OBJETS[0]; return o.r === null ? { ok: false, cause: "isolant" } : { ok: true, r: o.r }; }
  return { ok: false, cause: "vide" };
}
function elc_analyse(S) {
  let ferme = true, cause = null, n = 0, ni = 0, nd = 0, r = 0;
  S.forEach((s, i) => {
    if (s.t === "amp") n++; if (s.t === "int") ni++; if (s.t === "dio") nd++;
    const c = elc_pose(s);
    if (c.ok) r += c.r; else if (ferme) { ferme = false; cause = { i, type: c.cause }; }
  });
  const court = ferme && n === 0, allume = ferme && n > 0;
  const courant = !ferme ? 0 : n === 0 ? 2.5 : 1 / (n + r);
  const lum = allume ? courant * courant : 0;
  return { ferme, cause, n, ni, nd, r, court, allume, courant, lum };
}
function elc_phrase(a, S) {
  if (a.court) return "Court-circuit : c'est une erreur à éviter ! Le courant passe tout droit, sans ampoule pour le freiner. En vrai, la pile et le fil chaufferaient et la pile s'abîmerait. Ici, il ne se passe rien, mais défais-le : mets une ampoule dans la boucle ou ouvre l'interrupteur.";
  if (!a.ferme) {
    const c = a.cause, o = c.type === "isolant" ? OBJETS[S[c.i].o] : null;
    let t = c.type === "vide" ? "La boucle est coupée : il y a un trou. Le courant ne peut pas faire tout le tour" : c.type === "int" ? "L'interrupteur est ouvert : la boucle est coupée, le courant ne passe pas" : c.type === "dio" ? "La diode est à l'envers : elle ne laisse pas passer le courant dans ce sens, la boucle est coupée" : "L'objet de la place " + (c.i + 1) + " est un isolant : il ne laisse pas passer le courant, la boucle est coupée";
    return t + (a.n ? ", donc " + (a.n > 1 ? "les ampoules restent éteintes." : "l'ampoule reste éteinte.") : ". Il n'y a pas encore d'ampoule dans le circuit.");
  }
  let t = a.n === 1 ? "La boucle est fermée : le courant fait tout le tour et l'ampoule s'allume." : a.n === 2 ? "Deux ampoules à la suite : le courant passe, elles brillent toutes les deux, mais moins que si l'ampoule était seule." : "Les ampoules sont à la suite : le courant passe, elles brillent, mais bien moins qu'une ampoule seule.";
  if (a.r > 0) t += " La mine de crayon laisse passer un peu de courant seulement : " + (a.n === 1 ? "l'ampoule brille moins qu'avec un fil." : "les ampoules brillent encore moins.");
  return t;
}
// les devinettes : chaque sujet a une situation, des réponses, et la bonne réponse est CALCULÉE avec le modèle
function elc_config(sujet, v) {
  const F = () => elc_s("fil"), A = () => elc_s("amp");
  if (sujet === "boucle") {
    const avant = v ? [F(), A(), F(), F()] : [F(), A(), elc_s("vide"), F()];
    const a = elc_analyse(avant);
    return { avant, apres: avant, q: v ? "Une pile, une ampoule et des fils reliés tout autour. L'ampoule va…" : "Une pile, une ampoule et des fils, mais il y a un trou dans la boucle. L'ampoule va…", base: ["s'allumer", "rester éteinte", "clignoter"], vrai: a.allume ? 0 : 1 };
  }
  if (sujet === "interrupt") {
    const avant = v ? [F(), A(), elc_s("int", { on: true }), F()] : [F(), A(), elc_s("int", { on: false }), F()];
    const apres = avant.map((s, i) => i === 2 ? elc_s("int", { on: !s.on }) : s);
    const a0 = elc_analyse(avant), a1 = elc_analyse(apres);
    return { avant, apres, q: v ? "L'interrupteur est fermé et l'ampoule brille. Quand je l'ouvre, l'ampoule…" : "L'interrupteur est ouvert et l'ampoule est éteinte. Quand je le ferme, l'ampoule…", base: ["s'allume", "ne change pas", "s'éteint"], vrai: !a0.allume && a1.allume ? 0 : a0.allume && !a1.allume ? 2 : 1 };
  }
  if (sujet === "serie") {
    const avant = [F(), A(), F(), F()], apres = [A(), A(), F(), F()];
    const a0 = elc_analyse(avant), a1 = elc_analyse(apres);
    return { avant, apres, q: "Une ampoule seule brille bien. J'en ajoute une deuxième, l'une après l'autre. Chaque ampoule brille…", base: ["plus fort", "moins fort", "pareil"], vrai: a1.lum > a0.lum + 0.01 ? 0 : a1.lum < a0.lum - 0.01 ? 1 : 2 };
  }
  const avant = [F(), A(), elc_s("dio", { sens: v ? -1 : 1 }), F()];
  const a = elc_analyse(avant);
  return { avant, apres: avant, q: v ? "Une diode ne laisse passer le courant que dans un sens. Ici, elle est montée à l'envers (la pointe va contre le courant). L'ampoule va…" : "Une diode ne laisse passer le courant que dans un sens. Ici, elle est montée dans le bon sens (la pointe suit le courant). L'ampoule va…", base: ["s'allumer", "rester éteinte", "briller très fort"], vrai: a.allume ? 0 : 1 };
}
function elc_solutions(def) {   // toutes les façons de réussir un défi sur 4 places (le défi a une solution)
  const choix = [elc_s("vide"), elc_s("fil"), elc_s("amp"), elc_s("int", { on: true }), elc_s("int", { on: false }), elc_s("dio", { sens: 1 }), elc_s("dio", { sens: -1 })];
  OBJETS.forEach((o, k) => choix.push(elc_s("obj", { o: k })));
  const res = [], D = DEFIS[def];
  const rec = (i, S) => { if (i === NS) { if (D.ok(elc_analyse(S))) res.push(S.map(s => Object.assign({}, s))); return; } choix.forEach(c => { S[i] = c; rec(i + 1, S); }); };
  rec(0, []); return res;
}

// ---------- les données ----------
function elc_donnees() {
  const p = elc_partie(); if (!p) return null;
  let d = p.circuitelec;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.circuitelec = {};
  d.v = 1;
  ["defi", "court"].concat(CLES).forEach(k => { if (!(elc_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = elc_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = elc_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = elc_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  const o = d.objs && typeof d.objs === "object" && !Array.isArray(d.objs) ? d.objs : {}, no = {};
  OBJETS.forEach(x => { if (elc_num(o[x.id]) && o[x.id] >= 0) no[x.id] = Math.min(99999, Math.floor(o[x.id])); });
  d.objs = no;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function elc_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function elc_compte(d) { const ids = Object.keys(d.objs || {}); return { n: ids.length, c: ids.filter(i => elc_objet(i) && elc_objet(i).r !== null).length, i: ids.filter(i => elc_objet(i) && elc_objet(i).r === null).length }; }
function circuitComplet(p) {
  try {
    const d = p && p.circuitelec; if (!d || typeof d !== "object") return false;
    if (!["defi"].concat(CLES).every(k => elc_num(d[k]) && d[k] >= 0) || !d.vues || !IDS_FICHES.every(k => !!d.vues[k])) return false;
    const ids = Object.keys(d.objs && typeof d.objs === "object" ? d.objs : {}).filter(i => elc_objet(i) && elc_num(d.objs[i]));
    return ids.length >= 6 && ids.filter(i => elc_objet(i).r !== null).length >= 2 && ids.filter(i => elc_objet(i).r === null).length >= 2;
  } catch (e) { return false; }
}

// ---------- le dessin ----------
function elc_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 11) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
function elc_fil(ctx, x1, y1, x2, y2) { ctx.save(); ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); }
function elc_longueur() { let L = 0; for (let k = 1; k < PTS.length; k++) L += Math.hypot(PTS[k][0] - PTS[k - 1][0], PTS[k][1] - PTS[k - 1][1]); return L; }
function elc_point(s) {   // le point à la distance s sur le chemin pile + -> boucle -> pile -
  for (let k = 1; k < PTS.length; k++) {
    const a = PTS[k - 1], b = PTS[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l) return [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l];
    s -= l;
  }
  return PTS[PTS.length - 1];
}
function elc_piece(ctx, s, cx, lum, cache, lit) {
  const y = YB;
  if (s.t === "fil") { elc_fil(ctx, cx - 26, y, cx + 26, y); return; }
  if (s.t === "vide") {
    elc_fil(ctx, cx - 26, y, cx - 14, y); elc_fil(ctx, cx + 14, y, cx + 26, y);
    ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = "#a99a80"; ctx.lineWidth = 1.2; ctx.strokeRect(cx - 12, y - 10, 24, 20); ctx.restore();
    elc_txt(ctx, "trou", cx, y + 3, 9, "#8a7a60", "center"); return;
  }
  if (s.t === "amp") {
    elc_fil(ctx, cx - 26, y, cx - 10, y); elc_fil(ctx, cx + 10, y, cx + 26, y);
    const ar = lit ? 0.15 + 0.8 * Math.pow(lum, 0.6) : 0;
    ctx.save();
    if (lit) {
      const g = ctx.createRadialGradient(cx, y, 2, cx, y, 30); g.addColorStop(0, "rgba(255,238,120," + ar + ")"); g.addColorStop(1, "rgba(255,238,120,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, y, 30, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(240,190,40," + (0.4 + 0.5 * ar) + ")"; ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + 0.4, r1 = 21, r2 = 21 + 3 + 7 * lum; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.lineTo(cx + Math.cos(an) * r2, y + Math.sin(an) * r2); ctx.stroke(); }
    }
    ctx.fillStyle = lit ? "rgba(255,244,170," + (0.5 + 0.5 * ar) + ")" : "#eef3f5"; ctx.strokeStyle = "#5b7482"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, y, 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = lit ? "#d98a00" : "#8a8a8a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 8, y + 10); ctx.lineTo(cx - 4, y - 3); ctx.lineTo(cx, y + 4); ctx.lineTo(cx + 4, y - 3); ctx.lineTo(cx + 8, y + 10); ctx.stroke();
    ctx.restore();
    if (cache) elc_txt(ctx, "?", cx, y + 5, 15, "#5b7482", "center");
    return;
  }
  if (s.t === "int") {
    elc_fil(ctx, cx - 26, y, cx - 17, y); elc_fil(ctx, cx + 17, y, cx + 26, y);
    ctx.save(); ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(cx - 17, y, 3.4, 0, 7); ctx.arc(cx + 17, y, 3.4, 0, 7); ctx.fill();
    ctx.strokeStyle = s.on ? "#2f8a46" : "#c0473a"; ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx - 17, y);
    if (s.on) ctx.lineTo(cx + 17, y); else ctx.lineTo(cx + 12, y - 19);
    ctx.stroke(); ctx.restore();
    elc_txt(ctx, s.on ? "fermé" : "ouvert", cx, y + 22, 9, s.on ? "#2f6a3a" : "#a0392e", "center"); return;
  }
  if (s.t === "dio") {
    elc_fil(ctx, cx - 26, y, cx - 10, y); elc_fil(ctx, cx + 10, y, cx + 26, y);
    const d = s.sens;
    ctx.save(); ctx.fillStyle = "#8aa6d6"; ctx.strokeStyle = "#35507a"; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(cx - 9 * d, y - 12); ctx.lineTo(cx + 9 * d, y); ctx.lineTo(cx - 9 * d, y + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 9 * d, y - 12); ctx.lineTo(cx + 9 * d, y + 12); ctx.stroke(); ctx.restore();
    elc_txt(ctx, d === 1 ? "bon sens" : "à l'envers", cx, y + 22, 9, d === 1 ? "#2f6a3a" : "#a0392e", "center"); return;
  }
  const o = OBJETS[s.o] || OBJETS[0];
  elc_fil(ctx, cx - 26, y, cx - 18, y); elc_fil(ctx, cx + 18, y, cx + 26, y);
  ctx.save(); ctx.fillStyle = o.coul; ctx.strokeStyle = "#6a5a40"; ctx.lineWidth = 1.5; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cx - 18, y - 13, 36, 26, 5); else ctx.rect(cx - 18, y - 13, 36, 26);
  ctx.fill(); ctx.stroke();
  if (o.ico) { ctx.font = "17px system-ui,'Apple Color Emoji',sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.fillText(o.ico, cx, y + 6); }
  ctx.restore();
  elc_txt(ctx, o.court, cx, y + 23, 9, "#4a3a20", "center");
}
// S : { slots, sel (-1 : aucune), cache (le résultat est caché : on devine), t (secondes, pour les points), fixe (points immobiles) }
function elc_scene(ctx, S) {
  const a = elc_analyse(S.slots), cache = !!S.cache, passe = !cache && a.ferme;
  // fils
  PTS.forEach((p, k) => { if (k > 0) elc_fil(ctx, PTS[k - 1][0], PTS[k - 1][1], p[0], p[1]); });
  // pièces
  S.slots.forEach((s, k) => {
    const cx = CX[k]; ctx.save(); ctx.fillStyle = FOND; ctx.fillRect(cx - 27, YB - 25, 54, 50); ctx.restore();
    elc_piece(ctx, s, cx, a.lum, cache, !cache && a.allume);
    elc_txt(ctx, String(k + 1), cx, YB - 33, 11, S.sel === k ? "#1d6f8a" : "#8a7a60", "center");
    if (S.sel === k) { ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = "#1d6f8a"; ctx.lineWidth = 2; ctx.strokeRect(cx - 27, YB - 25, 54, 50); ctx.restore(); }
  });
  // les petits points du courant
  if (passe) {
    const L = elc_longueur(), esp = 24, vit = 38 * Math.min(2.5, a.courant) * (a.court ? 1.6 : 1), dec = S.fixe ? 0 : ((S.t || 0) * vit) % esp;
    ctx.save(); ctx.fillStyle = a.court ? "#d4472b" : "#ee8a1c"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1;
    for (let s = dec; s < L; s += esp) {
      const p = elc_point(s);
      if (p[1] === YB && S.slots.some((q, k) => q.t !== "fil" && Math.abs(p[0] - CX[k]) < 27)) continue;
      ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  // la pile plate de 4,5 V
  ctx.save(); ctx.fillStyle = a.court && !cache ? "#d98a3d" : "#6d7b8a"; ctx.strokeStyle = "#3a4552"; ctx.lineWidth = 2;
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(112, 200, 106, 38, 6); ctx.fill(); ctx.stroke(); } else { ctx.fillRect(112, 200, 106, 38); ctx.strokeRect(112, 200, 106, 38); }
  ctx.restore();
  elc_txt(ctx, "Pile 4,5 V", 165, 224, 11, "#fff", "center"); elc_txt(ctx, "+", 124, 224, 16, "#ffd9d0", "center"); elc_txt(ctx, "−", 206, 224, 16, "#d0e4ff", "center");
  // le texte au milieu
  let st, coul;
  if (cache) { st = "Devine d'abord !"; coul = "#5b7482"; }
  else if (a.court) { st = "Court-circuit : erreur à éviter"; coul = "#a0392e"; }
  else if (!a.ferme) { st = "Boucle coupée : ça ne passe pas"; coul = "#a0392e"; }
  else { st = "Boucle fermée : le courant passe"; coul = "#2f6a3a"; }
  elc_txt(ctx, st, 165, 124, 12, coul, "center");
  if (a.court && !cache) {
    ctx.save(); ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#7a5a00"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(165, 138); ctx.lineTo(180, 166); ctx.lineTo(150, 166); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    elc_txt(ctx, "!", 165, 162, 15, "#5a3a00", "center");
  } else if (!cache && a.allume) {
    elc_txt(ctx, a.n > 1 ? "Lumière de chaque ampoule" : "Lumière de l'ampoule", 165, 146, 10, "#2a2a2a", "center");
    ctx.save(); ctx.fillStyle = "#e3dcc8"; ctx.fillRect(105, 154, 120, 9); ctx.fillStyle = "#f0b400"; ctx.fillRect(105, 154, 120 * Math.max(0.06, Math.min(1, a.lum)), 9); ctx.strokeStyle = "#8a7a50"; ctx.lineWidth = 1; ctx.strokeRect(105, 154, 120, 9); ctx.restore();
  }
  if (S.legende) elc_txt(ctx, S.legende, 165, 190, 10, "#6a4a2a", "center");
}
function elc_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); elc_scene(ctx, S); }
const IMG = {};
function elc_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = elc_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; elc_peindre(cv, { slots: [elc_s("fil"), elc_s("amp"), elc_s("int", { on: true }), elc_s("fil")], sel: -1, fixe: true }); return cv.toDataURL("image/png"); }) || "";
}
function elc_css() {
  if (document.getElementById("elc_css")) return;
  const s = document.createElement("style"); s.id = "elc_css";
  s.textContent = ".elc_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #8a7a4a;background:" + FOND + ";cursor:pointer}" +
    "@media (max-height:450px){.elc_intro{display:none}.elc_cv{width:auto;max-width:100%;height:40vh;aspect-ratio:330/262}}" +
    ".elc_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #8a7a4a}" +
    ".elc_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.elc_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let CS = null;     // { mode: "libre" | "defi" | "devine" | "objets", slots, sel, ... }
let JET = 0;
function elc_g(id) { return document.getElementById(id); }
function elc_message(t) { const m = elc_g("elc_msg"); if (m) m.textContent = t; }
function elc_voir() { elc_sauf(() => { const c = elc_g(innerHeight > 450 ? "elc_cv" : "elc_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function elc_etat() {
  if (!CS) return null;
  return { slots: CS.slots, sel: CS.mode === "libre" || CS.mode === "defi" ? CS.sel : -1, cache: !!CS.cache, t: (performance.now() - CS.t0) / 1000, fixe: elc_reduit(), legende: CS.legende || "" };
}
function elc_aria() {
  const cv = elc_g("elc_cv"), S = elc_etat(); if (!cv || !S) return;
  const a = elc_analyse(S.slots);
  const l = S.slots.map((s, k) => "place " + (k + 1) + " : " + (s.t === "int" ? "un interrupteur " + (s.on ? "fermé" : "ouvert") : s.t === "dio" ? "une diode " + (s.sens === 1 ? "dans le bon sens" : "à l'envers") : s.t === "obj" ? OBJETS[s.o].nom : NOMS_P[s.t])).join(", ");
  cv.setAttribute("aria-label", "Une pile plate de 4,5 volts et une boucle de fils. " + l + ". " + (S.cache ? "Le résultat est caché : devine d'abord." : a.court ? "Court-circuit, une erreur à éviter." : a.allume ? "La boucle est fermée, " + (a.n > 1 ? "les ampoules brillent moins qu'une seule." : "l'ampoule brille.") : "La boucle est coupée ou sans ampoule, rien ne s'allume."));
}
function elc_repeindre() { const cv = elc_g("elc_cv"), S = elc_etat(); if (!cv || !S) return; elc_sauf(() => elc_peindre(cv, S)); }
function elc_actif(id, on) { const e = elc_g(id); if (e) { e.classList.toggle("ate_v", !!on); e.setAttribute("aria-pressed", on ? "true" : "false"); } }
// le dessin tourne tant que la fenêtre est ouverte (les points avancent) ; immobile avec « réduire les animations »
function elc_boucle() {
  const jeton = ++JET; let der = 0;
  const f = now => {
    if (!CS || JET !== jeton || !elc_g("elc_cv")) return;
    if (!elc_reduit() && now - der > 33) { der = now; elc_repeindre(); }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function elc_stop() { JET++; }
function elc_labelCh() {
  const s = CS && CS.slots[CS.sel]; if (!s) return "Pas de réglage";
  return s.t === "int" ? (s.on ? "Ouvrir l'interrupteur" : "Fermer l'interrupteur") : s.t === "dio" ? "Tourner la diode" : s.t === "obj" ? "Objet suivant : " + OBJETS[(s.o + 1) % OBJETS.length].court : "Aucun réglage";
}
function elc_maj() {
  if (!CS) return;
  if (CS.mode === "libre" || CS.mode === "defi") {
    for (let k = 0; k < NS; k++) elc_actif("elc_pl" + k, CS.sel === k);
    const s = CS.slots[CS.sel], tp = { fil: "elc_tf", amp: "elc_ta", int: "elc_ti", dio: "elc_td", obj: "elc_to", vide: "elc_tv" };
    Object.keys(tp).forEach(t => elc_actif(tp[t], s && s.t === t));
    const ch = elc_g("elc_ch"); if (ch) { ch.textContent = elc_labelCh(); ch.disabled = !s || (s.t !== "int" && s.t !== "dio" && s.t !== "obj"); }
  } else if (CS.mode === "objets") {
    OBJETS.forEach((o, k) => elc_actif("elc_ob" + k, CS.o === k));
    ["elc_py", "elc_pn", "elc_pv"].forEach(i => { const e = elc_g(i); if (e) e.disabled = CS.o === null || !!CS.revele; });
  } else if (CS.mode === "devine") {
    const lib = elc_reps().l;
    ["elc_p1", "elc_p2", "elc_p3"].forEach((i, n) => { const e = elc_g(i); if (e) { e.textContent = (n + 1) + ". " + lib[n]; e.disabled = !!CS.repondu; } });
    const s = elc_g("elc_sj"); if (s) s.textContent = "Je devine : " + SUJETS[CS.sujet] + " (changer)";
    const q = elc_g("elc_q"); if (q) q.textContent = CS.cfg.q;
  }
  elc_repeindre(); elc_aria();
}
const CV = "<canvas id='elc_cv' class='elc_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une pile plate de 4,5 volts et une boucle de fils avec une ampoule'></canvas>";
const SUJETS = { boucle: "une boucle coupée ou fermée", interrupt: "l'interrupteur", serie: "deux ampoules à la suite", diode: "la diode" };
function elc_reps() { const c = CS.cfg, r = (CLES.indexOf(CS.sujet) + (CS.v || 0)) % 3, out = []; c.base.forEach((t, k) => { out[(k + r) % 3] = t; }); return { l: out, vrai: (c.vrai + r) % 3 }; }
function elc_texteSujet(sujet, a) {
  if (sujet === "boucle") return a.allume ? " La boucle est fermée : le courant fait tout le tour, de la pile à l'ampoule et retour, alors l'ampoule s'allume." : " La boucle est coupée par le trou : le courant ne peut pas faire tout le tour, alors l'ampoule reste éteinte.";
  if (sujet === "interrupt") return " Un interrupteur ouvre ou ferme la boucle : fermé, le courant passe ; ouvert, la boucle est coupée et l'ampoule s'éteint.";
  if (sujet === "serie") return " Avec deux ampoules à la suite, le même courant passe par les deux : chacune brille moins qu'une ampoule seule.";
  return a.allume ? " La diode est dans le bon sens : elle laisse passer le courant, l'ampoule s'allume." : " La diode est à l'envers : elle ne laisse pas passer le courant dans ce sens, la boucle est comme coupée.";
}
function elc_accueil(message) {
  const o = elc_ou(), d = elc_donnees(); if (!o || !d) return;
  elc_css(); elc_stop(); CS = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Une pile plate, des fils, une petite ampoule… et le courant doit faire tout le tour ! Monte ton circuit en choisissant une place, puis une pièce. Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  const c = elc_compte(d);
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>💡</span><div><b>Mon circuit</b><div class='ate_s'>Une pile de 4,5 V et 4 places : fil, ampoule, interrupteur, diode, objet ou trou.</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🔑</span><div><b>Conducteur ou isolant ?</b><div class='ate_s'>Dix objets à essayer : " + c.n + " essayé" + (c.n > 1 ? "s" : "") + ".</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Le défi du circuit</b> " + (elc_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Un défi doux, avec un indice.</div></div></div>";
  h += "<p class='ate_p'>Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · objets essayés : <b>" + c.n + " sur 10</b> · défi : <b>" + (elc_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + elc_nbVues(d) + " sur 4</b>" + (circuitComplet(elc_partie()) ? " · 🏆 Trophée « Courant en boucle »" : "") + "</p>";
  const b = [
    { t: "Mon circuit", cl: "ate_v", f: () => elc_libre() },
    { t: "Conducteur ou isolant ?", cl: "ate_v", f: () => elc_objets() },
    { t: "Les devinettes", cl: "ate_v", f: () => elc_devine() },
    { t: "Le défi du circuit", cl: elc_num(d.defi) ? "" : "ate_v", f: () => elc_defi() },
    { t: "Les fiches", cl: "", f: () => elc_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le circuit électrique", h, b, (message || "") + " Le circuit électrique. Charlie : une pile plate, des fils, une petite ampoule, et le courant doit faire tout le tour. 1, mon circuit. 2, conducteur ou isolant. 3, les devinettes. 4, le défi. 5, les fiches. " + SECURITE, { "1": () => elc_libre(), "2": () => elc_objets(), "3": () => elc_devine(), "4": () => elc_defi(), "5": () => elc_fiches() });
}
function elc_pret(mode, etat) {
  const o = elc_ou(), d = elc_donnees(); if (!o || !d) return null;
  elc_css(); elc_stop();
  CS = Object.assign({ mode, t0: performance.now() }, etat);
  return { o, d };
}
// --- mon circuit et le défi : même montage ---
function elc_montage(mode, intro, titre, voix) {
  const c = elc_pret(mode, { slots: mode === "defi" ? [elc_s("vide"), elc_s("vide"), elc_s("vide"), elc_s("vide")] : [elc_s("fil"), elc_s("amp"), elc_s("vide"), elc_s("fil")], sel: mode === "defi" ? 0 : 2 });
  if (!c) return null;
  let h = "<p class='ate_p elc_intro'>" + intro + "</p>" + CV;
  h += "<p class='ate_dom' id='elc_msg' role='status' aria-live='polite'></p>";
  h += "<div class='elc_rg' role='group' aria-label='Choisir la place'>" + [0, 1, 2, 3].map(k => "<button type='button' class='ate_b' id='elc_pl" + k + "' aria-pressed='false'>Place " + (k + 1) + "</button>").join("") + "</div>";
  h += "<div class='elc_rg' role='group' aria-label='Choisir la pièce à poser'>" + [["elc_tf", "Fil"], ["elc_ta", "Ampoule"], ["elc_ti", "Interrupteur"], ["elc_td", "Diode"], ["elc_to", "Objet"], ["elc_tv", "Rien (un trou)"]].map(x => "<button type='button' class='ate_b' id='" + x[0] + "' aria-pressed='false'>" + x[1] + "</button>").join("") + "</div>";
  h += "<div class='elc_rg'><button type='button' class='ate_b ate_v' id='elc_ch'>Pas de réglage</button><button type='button' class='ate_b' id='elc_vide'>Tout enlever</button>" + (mode === "defi" ? "<button type='button' class='ate_b' id='elc_ind'>Un indice</button>" : "") + "</div>";
  if (mode === "defi") h += "<div class='elc_rg'><button type='button' class='ate_b ate_v' id='elc_ok' style='display:none'>Un autre défi</button></div>";
  return { o: c.o, d: c.d, h };
}
function elc_branche() {
  for (let k = 0; k < NS; k++) { const kk = k; elc_g("elc_pl" + kk).addEventListener("click", () => elc_place(kk)); }
  const tp = { elc_tf: "fil", elc_ta: "amp", elc_ti: "int", elc_td: "dio", elc_to: "obj", elc_tv: "vide" };
  Object.keys(tp).forEach(i => elc_g(i).addEventListener("click", () => elc_pieceSur(tp[i])));
  elc_g("elc_ch").addEventListener("click", () => elc_changer()); elc_g("elc_vide").addEventListener("click", () => elc_toutEnlever());
  const ind = elc_g("elc_ind"); if (ind) ind.addEventListener("click", () => elc_indice());
  const cv = elc_g("elc_cv"); cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width; let k = -1; CX.forEach((c, i) => { if (Math.abs(x - c) < 30) k = i; }); if (k >= 0) elc_place(k); });
}
const TOUCHES_MONTAGE = () => ({ "1": () => elc_place(0), "2": () => elc_place(1), "3": () => elc_place(2), "4": () => elc_place(3), "5": () => elc_pieceSur("fil"), "6": () => elc_pieceSur("amp"), "7": () => elc_pieceSur("int"), "8": () => elc_pieceSur("dio"), "9": () => elc_pieceSur("obj"), "0": () => elc_pieceSur("vide"), c: () => elc_changer(), e: () => elc_toutEnlever() });
function elc_place(k) {
  if (!CS || (CS.mode !== "libre" && CS.mode !== "defi") || k < 0 || k >= NS) return;
  CS.sel = k; elc_maj(); const s = CS.slots[k];
  elc_message("Place " + (k + 1) + " : " + (s.t === "obj" ? "un objet (" + OBJETS[s.o].nom + ")" : s.t === "int" ? "un interrupteur " + (s.on ? "fermé" : "ouvert") : s.t === "dio" ? "une diode " + (s.sens === 1 ? "dans le bon sens" : "à l'envers") : NOMS_P[s.t]) + ". Choisis la pièce à poser ici.");
}
function elc_pieceSur(t) {
  if (!CS || (CS.mode !== "libre" && CS.mode !== "defi")) return;
  const ancien = CS.slots[CS.sel]; CS.slots[CS.sel] = elc_s(t, t === "obj" ? { o: ancien.t === "obj" ? ancien.o : (CS.dernierObj || 0) } : t === "int" ? { on: false } : {});
  elc_apres("Place " + (CS.sel + 1) + " : " + NOMS_P[t] + (t === "obj" ? " (" + OBJETS[CS.slots[CS.sel].o].nom + ")" : "") + ". ");
}
function elc_changer() {
  if (!CS || (CS.mode !== "libre" && CS.mode !== "defi")) return;
  const s = CS.slots[CS.sel]; if (!s) return;
  if (s.t === "int") s.on = !s.on; else if (s.t === "dio") s.sens = -s.sens; else if (s.t === "obj") { s.o = (s.o + 1) % OBJETS.length; CS.dernierObj = s.o; } else return;
  elc_apres(s.t === "int" ? "Tu as " + (s.on ? "fermé" : "ouvert") + " l'interrupteur (place " + (CS.sel + 1) + "). " : s.t === "dio" ? "Tu as tourné la diode (place " + (CS.sel + 1) + "). " : "Place " + (CS.sel + 1) + " : " + OBJETS[s.o].nom + ". ");
}
function elc_toutEnlever() {
  if (!CS || (CS.mode !== "libre" && CS.mode !== "defi")) return;
  CS.slots = [elc_s("vide"), elc_s("vide"), elc_s("vide"), elc_s("vide")]; elc_apres("Tout est enlevé. ");
}
function elc_apres(debut) {   // après chaque changement : que se passe-t-il ? (et le défi, et le court-circuit vu)
  const dn = elc_donnees(); if (!CS || !dn) return;
  const a = elc_analyse(CS.slots); let msg = debut + elc_phrase(a, CS.slots);
  if (a.court && !elc_num(dn.court)) { dn.court = elc_jour(); elc_sauf(() => sauver()); }
  if (CS.mode === "defi" && !CS.fini) {
    const df = DEFIS[dn.tour % DEFIS.length];
    if (df.ok(a)) {
      CS.fini = true; msg += " Réussi ! " + df.bravo;
      if (!elc_num(dn.defi)) { dn.defi = elc_jour(); elc_donner(PIECES_DEFI); elc_sauf(() => ajouterAuJournal("J'ai réussi un défi de circuit électrique à l'atelier : une pile, des ampoules et un interrupteur.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !"; }
      msg += elc_trophee(); elc_sauf(() => sauver());
      const q = elc_g("elc_ok"); if (q) { q.style.display = ""; q.onclick = () => { dn.tour++; elc_sauf(() => sauver()); elc_defi(); }; }
      elc_sauf(() => sonEffet("soin"));
    }
  }
  elc_message(msg); elc_maj(); elc_voir();
}
function elc_libre() {
  const c = elc_montage("libre", "<b>💡 Mon circuit</b> : choisis une place (1 à 4), puis la pièce à poser. Le courant, ce sont les petits points : ils font le tour de la boucle seulement si elle est fermée. Essaie autant que tu veux.", "Mon circuit");
  if (!c) return;
  const b = [{ t: "Conducteur ou isolant ?", cl: "", f: () => elc_objets() }, { t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() }];
  c.o.fenetre("Mon circuit", c.h, b, "Mon circuit. Choisis une place de 1 à 4, puis la pièce à poser. Le courant ne passe que si la boucle est fermée. " + SECURITE.split(".")[0] + ".", TOUCHES_MONTAGE());
  elc_branche(); elc_maj(); elc_boucle();
  elc_message("Il y a un trou à la place 3 : la boucle est coupée. Choisis une pièce pour le boucher (un fil, ou un interrupteur), ou essaie autre chose ! Seulement des piles, jamais la prise de courant.");
}
function elc_defi() {
  const dn = elc_donnees(); if (!dn) return;
  const df = DEFIS[dn.tour % DEFIS.length];
  const c = elc_montage("defi", "<b>🏅 Défi</b> : " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre. Astuce : le bouton « Un indice » aide.", "Défi");
  if (!c) return;
  const b = [{ t: "Les fiches", cl: "", f: () => elc_fiches() }, { t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() }];
  c.o.fenetre("Le défi du circuit", c.h, b, "Défi : " + df.ph + ". Choisis une place de 1 à 4, puis la pièce à poser.", TOUCHES_MONTAGE());
  elc_branche(); elc_maj(); elc_boucle();
  elc_message(df.ph + ". Les 4 places sont vides, et un trou coupe la boucle : choisis une place, puis une pièce (un fil dans les places dont tu n'as pas besoin).");
}
function elc_indice() { const dn = elc_donnees(); if (!dn || !CS) return; elc_message("Un indice : " + DEFIS[dn.tour % DEFIS.length].ind); }
// --- conducteur ou isolant ? ---
function elc_objets() {
  const c = elc_pret("objets", { slots: [elc_s("fil"), elc_s("amp"), elc_s("vide"), elc_s("fil")], o: null, revele: false, cache: false, pred: null });
  if (!c) return;
  let h = "<p class='ate_p elc_intro'><b>🔑 Conducteur ou isolant ?</b> : on pose un objet entre deux fils, à la place 3. Choisis un objet, devine si l'ampoule va s'allumer, puis regarde. Se tromper ne coûte rien.</p>" + CV;
  h += "<p class='ate_dom' id='elc_msg' role='status' aria-live='polite'>Choisis un objet à essayer (touches 1 à 9 et 0).</p>";
  h += "<div class='elc_rg' role='group' aria-label='Choisir un objet'>" + OBJETS.map((x, k) => "<button type='button' class='ate_b' id='elc_ob" + k + "' aria-pressed='false'>" + (x.ico ? x.ico + " " : "") + x.court + "</button>").join("") + "</div>";
  h += "<div class='elc_rg'><button type='button' class='ate_b ate_v' id='elc_py' disabled>L'ampoule va s'allumer (A)</button><button type='button' class='ate_b ate_v' id='elc_pn' disabled>Elle ne va pas s'allumer (N)</button><button type='button' class='ate_b' id='elc_pv' disabled>Voir tout de suite (V)</button></div>";
  const b = [{ t: "Mon circuit", cl: "", f: () => elc_libre() }, { t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() }];
  const T = { a: () => elc_predire(true), n: () => elc_predire(false), v: () => elc_predire(null) };
  OBJETS.forEach((x, k) => { T[String((k + 1) % 10)] = () => elc_choisirObjet(k); });
  c.o.fenetre("Conducteur ou isolant ?", h, b, "Conducteur ou isolant ? Choisis un objet, devine si l'ampoule s'allume, puis regarde. " + SECURITE.split(".")[0] + ".", T);
  OBJETS.forEach((x, k) => elc_g("elc_ob" + k).addEventListener("click", () => elc_choisirObjet(k)));
  elc_g("elc_py").addEventListener("click", () => elc_predire(true)); elc_g("elc_pn").addEventListener("click", () => elc_predire(false)); elc_g("elc_pv").addEventListener("click", () => elc_predire(null));
  elc_maj(); elc_boucle();
}
function elc_choisirObjet(k) {
  if (!CS || CS.mode !== "objets") return;
  CS.o = k; CS.revele = false; CS.cache = true; CS.slots = [elc_s("fil"), elc_s("amp"), elc_s("obj", { o: k }), elc_s("fil")]; CS.legende = "Place 3 : " + OBJETS[k].nom;
  elc_maj(); elc_message("Tu poses " + OBJETS[k].nom + " entre les deux fils. L'ampoule va-t-elle s'allumer ? Devine, puis regarde.");
  elc_voir();
}
function elc_predire(oui) {
  const dn = elc_donnees(); if (!CS || CS.mode !== "objets" || CS.o === null || CS.revele || !dn) return;
  const o = OBJETS[CS.o], a = elc_analyse(CS.slots); CS.revele = true; CS.cache = false;
  let msg = "";
  if (oui !== null) { const ok = oui === a.allume; dn.essais++; if (ok) dn.bons++; msg += ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. "; }
  const N = o.nom.charAt(0).toUpperCase() + o.nom.slice(1);
  msg += o.r === null ? N + " ne laisse pas passer le courant : c'est un isolant. La boucle est coupée, l'ampoule reste éteinte." : o.r === 0 ? N + " laisse passer le courant : les métaux sont des conducteurs. La boucle est fermée, l'ampoule s'allume." : N + " est en graphite : elle laisse passer un peu de courant. L'ampoule s'allume, mais elle brille moins qu'avec un fil.";
  if (!elc_num(dn.objs[o.id])) { dn.objs[o.id] = elc_jour(); elc_donner(PIECES_OBJ); msg += " +" + PIECES_OBJ + " pièce !"; }
  const cp = elc_compte(dn); msg += " Objets essayés : " + cp.n + " sur 10." + elc_trophee();
  elc_sauf(() => sauver()); elc_message(msg); elc_maj();
  elc_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  elc_sauf(() => sonEffet(a.allume ? "soin" : "clic")); elc_voir();
}
// --- les devinettes ---
function elc_devine() {
  const dn = elc_donnees(); if (!dn) return;
  const cfg = elc_config("boucle", 0);
  const c = elc_pret("devine", { sujet: "boucle", v: 0, cfg, slots: cfg.avant, cache: true, repondu: false });
  if (!c) return;
  let h = "<p class='ate_p elc_intro'><b>💡 Les devinettes</b> : devine d'abord, puis regarde. Se tromper ne coûte rien. Choisis 1, 2 ou 3.</p>" + CV;
  h += "<p class='ate_dom' id='elc_msg' role='status' aria-live='polite'>Devine, puis regarde le dessin.</p>";
  h += "<div class='elc_rg'><button type='button' class='ate_b' id='elc_sj'></button></div><p class='ate_p'><b id='elc_q'></b></p><div class='elc_rg'><button type='button' class='ate_b ate_v' id='elc_p1'></button><button type='button' class='ate_b ate_v' id='elc_p2'></button><button type='button' class='ate_b ate_v' id='elc_p3'></button></div>";
  h += "<div class='elc_rg'><button type='button' class='ate_b' id='elc_nv'>Une autre situation</button></div>";
  const b = [{ t: "Mon circuit", cl: "", f: () => elc_libre() }, { t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() }];
  c.o.fenetre("Les devinettes", h, b, "Les devinettes sur le circuit. Devine : 1, 2 ou 3. " + SECURITE.split(".")[0] + ".", { "1": () => elc_pred(0), "2": () => elc_pred(1), "3": () => elc_pred(2), n: () => elc_autre() });
  [0, 1, 2].forEach(n => elc_g("elc_p" + (n + 1)).addEventListener("click", () => elc_pred(n)));
  elc_g("elc_sj").addEventListener("click", () => { if (!CS) return; elc_sujet(CLES[(CLES.indexOf(CS.sujet) + 1) % CLES.length], 0); elc_message("Tu devines maintenant : " + SUJETS[CS.sujet] + "."); });
  elc_g("elc_nv").addEventListener("click", () => elc_autre());
  elc_maj(); elc_boucle();
}
function elc_sujet(sujet, v) { CS.sujet = sujet; CS.v = v; CS.cfg = elc_config(sujet, v); CS.slots = CS.cfg.avant; CS.cache = true; CS.repondu = false; elc_maj(); }
function elc_autre() { if (!CS || CS.mode !== "devine") return; elc_sujet(CS.sujet, CS.v ? 0 : 1); elc_message("Une autre situation : devine, puis regarde."); }
function elc_pred(choix) {
  const dn = elc_donnees(); if (!CS || CS.mode !== "devine" || CS.repondu || !dn || choix > 2) return;
  const sujet = CS.sujet, rep = elc_reps(), ok = choix === rep.vrai;
  CS.repondu = true; CS.cache = false; CS.slots = CS.cfg.apres;
  dn.essais++; if (ok) dn.bons++;
  const a = elc_analyse(CS.cfg.apres);
  let msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ") + elc_texteSujet(sujet, a).trim(), nouveau = 0;
  if (!elc_num(dn[sujet])) { dn[sujet] = elc_jour(); elc_donner(PIECES_VU); nouveau += PIECES_VU; }
  const reste = CLES.filter(k => !elc_num(dn[k]));
  if (reste.length) msg += " Essaie aussi : " + reste.map(k => SUJETS[k]).join(", ") + " (bouton « Je devine »).";
  if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + elc_trophee();
  elc_sauf(() => sauver()); elc_maj(); elc_message(msg);
  elc_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  elc_sauf(() => sonEffet(ok ? "soin" : "clic")); elc_voir();
}
// ---------- les fiches ----------
function elc_fiches(id) {
  const o = elc_ou(), d = elc_donnees(); if (!o || !d) return;
  elc_css(); elc_stop(); CS = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + elc_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => elc_fiches(k) }));
    b.push({ t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => elc_fiches(k); });
    return o.fenetre("Les fiches du circuit", h, b, "Les fiches du circuit. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; elc_donner(PIECES_FICHE); elc_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + elc_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "securite" || id === "boucle" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => elc_fiches() }, { t: "Le circuit électrique", cl: "ate_g", f: () => elc_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => elc_fiches() });
}
function circuitOuvrir() { elc_accueil(); }

// ---------- l'onglet « Circuit » du carnet ----------
function circuitHtml() {
  const d = elc_donnees();
  let h = "<div id='elc_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>💡 Le circuit électrique</h3><button type='button' class='k_btn' onclick='circuitEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le circuit apparaît quand une partie est lancée.</p></div>";
  elc_css();
  const c = elc_compte(d);
  h += "<p>À l'atelier de Charlie, une pile plate de 4,5 volts, des fils et une petite ampoule : l'ampoule s'allume seulement si le courant peut faire tout le tour, de la pile à l'ampoule et retour (une boucle fermée). Un interrupteur ouvre ou ferme la boucle. Les métaux laissent passer le courant, la mine de crayon un peu ; le bois, le plastique, la gomme, le papier et le verre ne le laissent pas passer. Deux ampoules à la suite brillent moins qu'une seule, et une diode ne laisse passer le courant que dans un sens. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · objets essayés : <b>" + c.n + " sur 10</b> · défi : <b>" + (elc_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + elc_nbVues(d) + " sur 4</b>" + (circuitComplet(elc_partie()) ? " · 🏆 Trophée « Courant en boucle »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  h += "<p><b>Mes objets essayés</b></p>";
  const vus = OBJETS.filter(x => elc_num(d.objs[x.id]));
  if (!vus.length) h += "<p><i>Aucun objet essayé pour l'instant : à l'atelier, choisis « Conducteur ou isolant ? ».</i></p>";
  else h += "<ul>" + vus.map(x => "<li>" + esc(x.nom.charAt(0).toUpperCase() + x.nom.slice(1)) + " : " + (x.r === null ? "isolant, l'ampoule reste éteinte" : x.r === 0 ? "conducteur, l'ampoule s'allume" : "conduit un peu, l'ampoule brille moins") + ".</li>").join("") + "</ul>";
  const im = elc_image(); if (im && (d.essais || vus.length || elc_num(d.defi))) h += "<img class='elc_im' alt='Une pile plate de 4,5 volts reliée par des fils à une ampoule allumée et à un interrupteur fermé : le courant fait tout le tour' src='" + im + "'>";
  IDS_FICHES.forEach(k => { h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>"; });
  return h + "</div>";
}
function circuitEcouter() { elc_sauf(() => { const el = document.getElementById("elc_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "circuit" }); }); }

function circuitEssais() {
  return { donnees: elc_donnees, accueil: elc_accueil, libre: elc_libre, defi: elc_defi, devine: elc_devine, objets: elc_objets, fiches: elc_fiches, etat: () => CS, analyse: elc_analyse, s: elc_s, config: elc_config, solutions: elc_solutions, html: circuitHtml,
    place: elc_place, pieceSur: elc_pieceSur, changer: elc_changer, choisirObjet: elc_choisirObjet, predire: elc_predire, pred: elc_pred, reps: elc_reps, peindre: elc_peindre, OBJETS, DEFIS, SECURITE };
}
window.circuitOuvrir = circuitOuvrir; window.circuitHtml = circuitHtml; window.circuitEcouter = circuitEcouter; window.circuitComplet = circuitComplet; window.circuitEssais = circuitEssais;
elc_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("circuitelec", "Circuit électrique", circuitHtml, "village"); });
})();
