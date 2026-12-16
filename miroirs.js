// miroirs.js : LES MIROIRS ET LE PÉRISCOPE (A-FAIRE section 47, Codeur 222).
// Dans la fenêtre de l'atelier de Charlie (famille « Lumière, aimants et électricité ») : (1) un rayon de lampe de poche sur un miroir plan : il repart avec le même angle qu'il arrive
//   (les deux angles se mesurent par rapport à la perpendiculaire au miroir) ; l'enfant tourne le miroir par petits pas pour viser une cible ; (2) un mot et son image dans un miroir :
//   gauche et droite sont échangés (pas le haut et le bas) ; (3) un périscope : deux miroirs parallèles inclinés à 45° ; (4) défi doux : faire arriver le rayon sur une cible avec DEUX miroirs.
// GÉOMÉTRIE : tout est calculé (2D, réflexion exacte r = d - 2 (d.n) n, les miroirs ont une face qui reflète et un dos). Le défi est fabriqué à partir d'une solution connue
//   puis VÉRIFIÉ par une recherche sur toutes les positions possibles des deux miroirs : il a toujours au moins une solution.
// SÉCURITÉ : jamais de rayon ni de reflet vers les yeux de quelqu'un, jamais le soleil ; miroir cassé : ne pas toucher, prévenir un adulte ; un adulte aide à couper le carton. Tout est dessiné ici.
// INTERFACE (globales) : miroirsOuvrir() ; miroirsHtml() / miroirsEcouter() : onglet du carnet ; miroirsComplet(partie) : trophée ; miroirsEssais()
// DONNÉES : partie.miroirs = { v, defi: jour, rayon: jour, cible: jour, mot: jour, peri: jour, vues: { rayon, gauche, peri, vie : 1 }, bons, essais, tour }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, RAD = Math.PI / 180;
const SECURITE = "Ne dirige jamais un rayon de lampe ni un reflet vers les yeux de quelqu'un. Ne regarde jamais le soleil, même dans un miroir. Miroir cassé : ne le touche pas, préviens un adulte.";
const SECURITE_PLUS = "Pour couper du carton, un adulte aide. Ici, tout est dessiné.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const W = 330, H = 186, FOND = "#f1f4f8";
const IDS_FICHES = ["rayon", "gauche", "peri", "vie"];
const FICHES = {
  rayon: { nom: "Le rayon qui rebondit", ico: "🔦",
    t: "Quand la lumière arrive sur un miroir plan (un miroir bien plat), elle rebondit. On dessine la perpendiculaire au miroir en pointillés. L'angle d'arrivée du rayon et l'angle de départ sont les mêmes, tous les deux mesurés par rapport à cette perpendiculaire. Si le rayon arrive avec 40°, il repart avec 40°, de l'autre côté. Tourne le miroir de 10° : le rayon renvoyé tourne de 20°, deux fois plus. C'est ce qui permet de viser une cible en tournant le miroir. Avec deux miroirs, le rayon rebondit deux fois. Sécurité : ne dirige jamais un rayon ni un reflet vers les yeux de quelqu'un, ni vers le soleil." },
  gauche: { nom: "Gauche et droite, pas haut et bas", ico: "🪞",
    t: "Lève ta main droite : dans le miroir, l'image lève la main qui est de ton côté droit, comme si elle levait sa main gauche. Gauche et droite sont échangés. Le haut et le bas ne sont pas échangés : ta tête reste en haut. Un mot vu dans un miroir se lit donc à l'envers, de droite à gauche, et chaque lettre est retournée. C'est pourquoi le mot « AMBULANCE » est écrit à l'envers sur le devant des ambulances : dans le rétroviseur d'une voiture, le conducteur le lit à l'endroit. Les lettres A, H, I, M, O, T, U, V, W, X et Y ne changent presque pas dans le miroir, car elles sont symétriques." },
  peri: { nom: "Le périscope", ico: "🔭",
    t: "Un périscope est un tube avec deux miroirs parallèles, inclinés à 45°. La lumière qui vient de l'objet arrive sur le miroir du haut, rebondit vers le bas, arrive sur le miroir du bas et repart vers l'œil. On voit ainsi par-dessus un obstacle, sans lever la tête. Les sous-marins utilisent des périscopes pour voir au-dessus de l'eau (aujourd'hui, souvent aussi des caméras). Pour en fabriquer un avec un adulte : une longue boîte de carton, deux petites fenêtres (une en haut d'un côté, une en bas du côté opposé) coupées par l'adulte, et deux petits miroirs collés à 45° (de préférence des miroirs en plastique, qui ne cassent pas), face à face. Essaie-le derrière un petit muret ou une chaise, sans grimper." },
  vie: { nom: "Des miroirs dans la vie", ico: "🚗",
    t: "Les rétroviseurs des voitures sont des miroirs : le conducteur voit ce qui est derrière lui. Le dentiste utilise un tout petit miroir au bout d'un manche pour voir l'arrière des dents. Dans la salle de bains, le miroir te montre ton visage. Certains télescopes ont un grand miroir qui rassemble la lumière des étoiles. Sécurité : un miroir cassé, on ne le touche pas, on prévient un adulte. Et on ne renvoie jamais la lumière vers les yeux de quelqu'un, ni vers le soleil." }
};
const MOTS = ["CHAT", "LUNE", "AMI", "POMME", "ARBRE", "SOLEIL"];
const CIBLES = [30, 55, 35, 65, 60, 40];   // angle du miroir qui touche la cible (jamais 45, le départ)

// ---------- petits outils ----------
function mx_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function mx_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function mx_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function mx_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function mx_ou() { return window.atelierOutils || null; }
function mx_jour() { const a = mx_amb(); return a && mx_num(a.jour) ? Math.floor(a.jour) : 0; }
function mx_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function mx_donner(n) { const p = mx_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; mx_sauf(() => majEquipe()); mx_sauf(() => sonEffet("piece")); } }
function mx_trophee() {
  let tro = ""; const p = mx_partie();
  mx_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) mx_sauf(() => sauver());
  return tro;
}
function mx_donnees() {
  const p = mx_partie(); if (!p) return null;
  let d = p.miroirs;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.miroirs = {};
  d.v = 1;
  ["defi", "rayon", "cible", "mot", "peri"].forEach(k => { if (!(mx_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = mx_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = mx_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = mx_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function mx_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function miroirsComplet(p) { try { const d = p && p.miroirs; return !!d && ["defi", "rayon", "cible", "mot", "peri"].every(k => mx_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- la géométrie (2D, y vers le bas comme sur l'écran) ----------
// un miroir : { x, y (son centre), a (inclinaison en degrés), h (demi-longueur), f (1 ou -1 : de quel côté il reflète) }
function mx_u(a) { return { x: Math.cos(a * RAD), y: Math.sin(a * RAD) }; }
function mx_n(M) { const f = M.f || 1; return { x: -Math.sin(M.a * RAD) * f, y: Math.cos(M.a * RAD) * f }; }   // la normale de la face qui reflète
function mx_seg(M) { const u = mx_u(M.a); return { A: { x: M.x - u.x * M.h, y: M.y - u.y * M.h }, B: { x: M.x + u.x * M.h, y: M.y + u.y * M.h } }; }
function mx_inter(P, d, A, B) {   // distance t le long du rayon, ou null
  const ex = B.x - A.x, ey = B.y - A.y, den = d.x * ey - d.y * ex;
  if (Math.abs(den) < 1e-9) return null;
  const wx = A.x - P.x, wy = A.y - P.y, t = (wx * ey - wy * ex) / den, s = (wx * d.y - wy * d.x) / den;
  return t > 1e-6 && s >= -1e-9 && s <= 1 + 1e-9 ? t : null;
}
const BORDS = [{ A: { x: -8, y: 162 }, B: { x: 338, y: 162 } }, { A: { x: -8, y: -8 }, B: { x: 338, y: -8 } }, { A: { x: -8, y: -8 }, B: { x: -8, y: 162 } }, { A: { x: 338, y: -8 }, B: { x: 338, y: 162 } }];
// suit un rayon : { pts, hits: [{ i, pt, din, dout, n }], dos: indice du miroir touché par le dos ou -1 }
function mx_trace(P, d, miroirs, murs) {
  const pts = [{ x: P.x, y: P.y }], hits = []; let dos = -1, dernier = -1;
  for (let k = 0; k < 8; k++) {
    let mt = Infinity, mi = -1, wt = Infinity;
    miroirs.forEach((M, i) => { if (i === dernier) return; const s = mx_seg(M), t = mx_inter(P, d, s.A, s.B); if (t !== null && t < mt) { mt = t; mi = i; } });
    murs.forEach(w => { const t = mx_inter(P, d, w.A, w.B); if (t !== null && t < wt) wt = t; });
    if (mt < wt && mi >= 0) {
      const M = miroirs[mi], n = mx_n(M), pt = { x: P.x + d.x * mt, y: P.y + d.y * mt }; pts.push(pt);
      const dn = d.x * n.x + d.y * n.y;
      if (dn >= 0) { dos = mi; break; }
      const r = { x: d.x - 2 * dn * n.x, y: d.y - 2 * dn * n.y };
      hits.push({ i: mi, pt, din: d, dout: r, n }); P = pt; d = r; dernier = mi;
    } else { const t = wt === Infinity ? 400 : wt; pts.push({ x: P.x + d.x * t, y: P.y + d.y * t }); break; }
  }
  return { pts, hits, dos };
}
function mx_distSeg(p, A, B) {
  const ex = B.x - A.x, ey = B.y - A.y, l2 = ex * ex + ey * ey, t = l2 ? Math.max(0, Math.min(1, ((p.x - A.x) * ex + (p.y - A.y) * ey) / l2)) : 0;
  return Math.hypot(p.x - (A.x + t * ex), p.y - (A.y + t * ey));
}
function mx_touche(pts, T) { for (let i = 0; i + 1 < pts.length; i++) if (mx_distSeg(T, pts[i], pts[i + 1]) <= T.r) return true; return false; }
function mx_longueur(pts) { let l = 0; for (let i = 0; i + 1 < pts.length; i++) l += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); return l; }
function mx_ang(n, d) { return Math.round(Math.acos(Math.max(-1, Math.min(1, -(d.x * n.x + d.y * n.y)))) / RAD); }   // angle (en degrés) entre un rayon et la normale

// --- 1. un miroir, une cible au sol ---
const LAMPE1 = { x: 36, y: 40 }, M1X = 150, M1Y = 40, SOL = 157;
function mx_cible1(a) { return { x: M1X + (SOL - M1Y) / Math.tan(2 * a * RAD), y: SOL, r: 9 }; }
function mx_rayon1(a) { return mx_trace(LAMPE1, { x: 1, y: 0 }, [{ x: M1X, y: M1Y, a, h: 34, f: 1 }], BORDS); }
function mx_verdict1(a, T) { const tr = mx_rayon1(a), fin = tr.pts[tr.pts.length - 1]; return { tr, v: mx_touche(tr.pts, T) ? "touche" : fin.x < T.x ? "gauche" : "droite" }; }

// --- 2. le défi : deux miroirs (fabriqué à partir d'une solution, puis vérifié par recherche) ---
const LAMPE2 = { x: 36, y: 36 }, A1S = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75];
function mx_A2S() { const l = []; for (let a = 0; a <= 175; a += 5) l.push(a); return l; }
function mx_miroirs2(lay, a1, a2) { return [{ x: lay.m1.x, y: lay.m1.y, a: a1, h: 26, f: 1 }, { x: lay.m2.x, y: lay.m2.y, a: a2, h: 26, f: lay.f2 }]; }
function mx_trace2(lay, a1, a2) { return mx_trace(LAMPE2, { x: 1, y: 0 }, mx_miroirs2(lay, a1, a2), BORDS); }
function mx_resout(lay) {   // toutes les paires de positions (pas de 5°) qui touchent la cible
  const sol = [];
  A1S.forEach(a1 => mx_A2S().forEach(a2 => { const tr = mx_trace2(lay, a1, a2); if (tr.hits.length === 2 && mx_touche(tr.pts, lay.t)) sol.push([a1, a2]); }));
  return sol;
}
function mx_fabrique(a1, a2, L, D) {
  const m1 = { x: 110, y: 36 }, th = 2 * a1 * RAD, p2 = { x: m1.x + Math.cos(th) * L, y: m1.y + Math.sin(th) * L };
  const n2b = { x: -Math.sin(a2 * RAD), y: Math.cos(a2 * RAD) }, f2 = Math.cos(th) * n2b.x + Math.sin(th) * n2b.y > 0 ? -1 : 1;
  const M2 = { x: p2.x, y: p2.y, a: a2, h: 26, f: f2 }, n2 = mx_n(M2), dn = Math.cos(th) * n2.x + Math.sin(th) * n2.y;
  if (dn > -0.3) return null;   // trop rasant
  const r = { x: Math.cos(th) - 2 * dn * n2.x, y: Math.sin(th) - 2 * dn * n2.y }, t = { x: p2.x + r.x * D, y: p2.y + r.y * D, r: 9 };
  const dans = q => q.x >= 16 && q.x <= 314 && q.y >= 14 && q.y <= 150;
  if (!dans(p2) || !dans(t)) return null;
  return { m1, m2: { x: p2.x, y: p2.y }, f2, t, sol: [a1, a2] };
}
let POOL = null;
function mx_pool() {
  if (POOL) return POOL;
  const l = [];
  [25, 30, 35, 40, 50, 55, 60].forEach((a1, i) => [60, 75].forEach(L => [55, 75].forEach(D => { for (let a2 = 5 + (i % 3) * 5; a2 <= 175; a2 += 15) { const lay = mx_fabrique(a1, a2, L, D); if (lay && Math.abs(lay.t.y - lay.m2.y) + Math.abs(lay.t.x - lay.m2.x) > 40) l.push(lay); } })));
  // un mélange fixe (sans hasard : le même à chaque partie), puis on garde ceux dont la recherche confirme une solution
  const m = []; for (let i = 0; i < l.length; i++) m.push(l[(i * 37 + 11) % l.length]);
  POOL = []; const vu = {};
  for (const lay of m) { const k = lay.sol.join(","); if (vu[k]) continue; vu[k] = 1; if (mx_resout(lay).length) { POOL.push(lay); if (POOL.length >= 12) break; } }
  return POOL;
}
function mx_depart(lay) {   // positions de départ qui ne touchent pas la cible
  const dep = [[45, 90], [45, 45], [30, 60], [60, 120]];
  for (const [a1, a2] of dep) { const tr = mx_trace2(lay, a1, a2); if (!(tr.hits.length === 2 && mx_touche(tr.pts, lay.t))) return [a1, a2]; }
  return [20, 10];
}

// --- 3. le périscope ---
const PER = { depart: { x: 66, y: 50 }, oeil: { x: 268, y: 125 }, fen: [117, 133] };
const MURS_PER = BORDS.concat([{ A: { x: 150, y: 62 }, B: { x: 150, y: 150 } }, { A: { x: 190, y: 30 }, B: { x: 190, y: 117 } }, { A: { x: 190, y: 133 }, B: { x: 190, y: 150 } }, { A: { x: 150, y: 30 }, B: { x: 190, y: 30 } }, { A: { x: 150, y: 150 }, B: { x: 190, y: 150 } }]);
function mx_trace3(a) { return mx_trace(PER.depart, { x: 1, y: 0 }, [{ x: 170, y: 50, a, h: 22, f: 1 }, { x: 170, y: 125, a, h: 22, f: -1 }], MURS_PER); }
function mx_arrive(tr) {
  if (tr.hits.length !== 2 || tr.dos >= 0) return false;
  const A = tr.pts[tr.pts.length - 2], B = tr.pts[tr.pts.length - 1];
  if (!(A.x < 252 && B.x >= 252)) return false;
  const y = A.y + (B.y - A.y) * (252 - A.x) / (B.x - A.x);
  return y >= PER.fen[0] && y <= PER.fen[1];
}

// ---------- le dessin ----------
function mx_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#2a3a48"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function mx_lampe(ctx, x, y) {
  ctx.save(); ctx.fillStyle = "#c0392b"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5;
  ctx.fillRect(x - 26, y - 6, 20, 12); ctx.strokeRect(x - 26, y - 6, 20, 12);
  ctx.fillStyle = "#f4d03f"; ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 2, y - 9); ctx.lineTo(x + 2, y + 9); ctx.lineTo(x - 6, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function mx_miroir(ctx, M, sel) {
  const s = mx_seg(M), n = mx_n(M);
  ctx.save(); ctx.lineCap = "round";
  if (sel) { ctx.strokeStyle = "#e67e22"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(s.A.x, s.A.y); ctx.lineTo(s.B.x, s.B.y); ctx.stroke(); }
  ctx.strokeStyle = "#3a4a58"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(s.A.x, s.A.y); ctx.lineTo(s.B.x, s.B.y); ctx.stroke();
  ctx.strokeStyle = "#dff1fb"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.A.x + n.x * 1.5, s.A.y + n.y * 1.5); ctx.lineTo(s.B.x + n.x * 1.5, s.B.y + n.y * 1.5); ctx.stroke();
  ctx.strokeStyle = "#3a4a58"; ctx.lineWidth = 1.5;   // les hachures : le dos du miroir
  for (let k = 0; k <= 6; k++) { const q = { x: s.A.x + (s.B.x - s.A.x) * k / 6, y: s.A.y + (s.B.y - s.A.y) * k / 6 }; ctx.beginPath(); ctx.moveTo(q.x - n.x * 4, q.y - n.y * 4); ctx.lineTo(q.x - n.x * 9, q.y - n.y * 9); ctx.stroke(); }
  ctx.restore();
}
function mx_cibleDessin(ctx, T, ok) {
  ctx.save(); ctx.strokeStyle = "#7a1d1d"; ctx.lineWidth = 1.5;
  [[T.r + 3, ok ? "#82c46c" : "#e74c3c"], [T.r - 2, "#fff"], [T.r - 6, ok ? "#3f9c3a" : "#c0392b"]].forEach(([r, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(T.x, T.y, Math.max(2, r), 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}
function mx_chemin(ctx, pts, frac, coul) {   // le rayon, dessiné sur la part « frac » de sa longueur
  const tot = mx_longueur(pts); let reste = tot * Math.max(0, Math.min(1, frac));
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  [["rgba(255,214,64,.35)", 9], [coul || "#f39c12", 3]].forEach(([c, e]) => {
    ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); let r = reste;
    for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); if (r >= l) { ctx.lineTo(pts[i + 1].x, pts[i + 1].y); r -= l; } else { const k = l ? r / l : 0; ctx.lineTo(pts[i].x + (pts[i + 1].x - pts[i].x) * k, pts[i].y + (pts[i + 1].y - pts[i].y) * k); break; } }
    ctx.stroke();
  });
  ctx.restore();
}
function mx_arcs(ctx, h, r, avecNormale) {   // la perpendiculaire en pointillés et les deux angles égaux
  const p = h.pt, n = h.n, na = Math.atan2(n.y, n.x), ab = Math.atan2(-h.din.y, -h.din.x), ao = Math.atan2(h.dout.y, h.dout.x);
  const arc = (a0, a1, coul) => { let df = ((a1 - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; ctx.strokeStyle = coul; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, r, a0, a0 + df, df < 0); ctx.stroke(); };
  ctx.save();
  if (avecNormale) { ctx.setLineDash([4, 4]); ctx.strokeStyle = "#5a6b7a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x - n.x * 14, p.y - n.y * 14); ctx.lineTo(p.x + n.x * (r + 34), p.y + n.y * (r + 34)); ctx.stroke(); ctx.setLineDash([]); }
  arc(na, ab, "#e67e22"); arc(na, ao, "#27ae60"); ctx.restore();
}
function mx_sol(ctx, y) { ctx.fillStyle = "#cfd9b5"; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = "#a9b88a"; ctx.fillRect(0, y, W, 3); }
// S : { k : "rayon" | "defi" | "peri" | "mot", f : part du rayon montrée (0 à 1), ... }
function mx_scene(ctx, S) {
  if (S.k === "rayon") {
    mx_sol(ctx, 162); const M = { x: M1X, y: M1Y, a: S.a, h: 34, f: 1 }, T = mx_cible1(S.cible);
    const tr = mx_rayon1(S.a), touche = S.f >= 1 && mx_touche(tr.pts, T);
    mx_lampe(ctx, LAMPE1.x, LAMPE1.y); mx_cibleDessin(ctx, T, touche); mx_miroir(ctx, M, false);
    if (S.f > 0) { mx_chemin(ctx, tr.pts, S.f, "#f39c12"); const h = tr.hits[0]; if (h && S.f >= 0.45) { mx_arcs(ctx, h, 24, true); const g = mx_ang(h.n, h.din); mx_txt(ctx, "arrivée : " + g + "°", 214, 20, 13, "#b9650f", "left"); mx_txt(ctx, "départ : " + g + "°", 214, 38, 13, "#1e8449", "left"); } }
    mx_txt(ctx, "miroir incliné à " + S.a + "°", 8, 16, 12, "#2a3a48", "left"); mx_txt(ctx, "cible", T.x, T.y - 16, 11, "#7a1d1d");
  } else if (S.k === "defi") {
    mx_sol(ctx, 162); const lay = S.lay, ms = mx_miroirs2(lay, S.ang[0], S.ang[1]), tr = mx_trace2(lay, S.ang[0], S.ang[1]), touche = S.f >= 1 && mx_touche(tr.pts, lay.t) && tr.hits.length === 2;
    mx_lampe(ctx, LAMPE2.x, LAMPE2.y); mx_cibleDessin(ctx, lay.t, touche); ms.forEach((M, i) => { mx_miroir(ctx, M, S.mir === i); mx_txt(ctx, String(i + 1), M.x + 18, M.y - 14, 13, "#e67e22"); });
    if (S.f > 0) { mx_chemin(ctx, tr.pts, S.f, "#f39c12"); if (S.f >= 0.5) tr.hits.forEach(h => mx_arcs(ctx, h, 15, true)); }
    mx_txt(ctx, "miroir 1 : " + S.ang[0] + "°   miroir 2 : " + S.ang[1] + "°", 8, 178, 12, "#2a3a48", "left"); mx_txt(ctx, "cible", lay.t.x, lay.t.y - 15, 11, "#7a1d1d");
  } else if (S.k === "peri") {
    mx_sol(ctx, 162); const tr = mx_trace3(S.a), arr = S.f >= 1 && mx_arrive(tr);
    // la mer, le bateau, le muret, l'œil
    ctx.fillStyle = "#bcd9ee"; ctx.fillRect(0, 62, 90, 100); ctx.fillStyle = "#8c6a4a"; ctx.fillRect(90, 62, 30, 100); ctx.strokeStyle = "#4a3320"; ctx.lineWidth = 1.5; ctx.strokeRect(90, 62, 30, 100);
    ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(24, 60); ctx.lineTo(70, 60); ctx.lineTo(62, 70); ctx.lineTo(32, 70); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(47, 58); ctx.lineTo(47, 36); ctx.lineTo(64, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e9dcc3"; ctx.fillRect(150, 30, 40, 120);
    ctx.strokeStyle = "#4a3320"; ctx.lineWidth = 3; MURS_PER.slice(4).forEach(w => { ctx.beginPath(); ctx.moveTo(w.A.x, w.A.y); ctx.lineTo(w.B.x, w.B.y); ctx.stroke(); });
    mx_miroir(ctx, { x: 170, y: 50, a: S.a, h: 22, f: 1 }, false); mx_miroir(ctx, { x: 170, y: 125, a: S.a, h: 22, f: -1 }, false);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(PER.oeil.x, PER.oeil.y, 14, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = arr ? "#2e7d32" : "#3a5a8a"; ctx.beginPath(); ctx.arc(PER.oeil.x - 5, PER.oeil.y, 5, 0, 7); ctx.fill();
    if (S.f > 0) mx_chemin(ctx, tr.pts, S.f, "#f39c12");
    mx_txt(ctx, "muret", 105, 112, 9, "#fff"); mx_txt(ctx, "bateau", 47, 94, 11, "#2a3a48"); mx_txt(ctx, "œil", PER.oeil.x + 2, 150, 11, "#2a3a48");
    mx_txt(ctx, "miroirs inclinés à " + S.a + "°", 8, 178, 12, "#2a3a48", "left");
    if (arr) mx_txt(ctx, "L'œil voit le bateau !", 196, 20, 11, "#1e8449", "left"); else if (S.f >= 1) mx_txt(ctx, "La lumière n'arrive pas à l'œil", 200, 20, 11, "#a02a1d", "left");
  } else {   // le mot et son image
    ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 2; ctx.fillRect(14, 40, 140, 70); ctx.strokeRect(14, 40, 140, 70);
    mx_txt(ctx, S.mot, 84, 88, S.mot.length > 5 ? 26 : 32, "#2a3a48");
    const g = ctx.createLinearGradient(158, 0, 172, 0); g.addColorStop(0, "#9fb3c2"); g.addColorStop(0.5, "#eef6fb"); g.addColorStop(1, "#7f95a6");
    ctx.fillStyle = g; ctx.fillRect(158, 22, 14, 110); ctx.strokeStyle = "#3a4a58"; ctx.lineWidth = 2; ctx.strokeRect(158, 22, 14, 110);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, S.f)); ctx.translate(W, 0); ctx.scale(-1, 1);
    ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 2; ctx.fillRect(14, 40, 140, 70); ctx.strokeRect(14, 40, 140, 70);
    ctx.font = "bold " + (S.mot.length > 5 ? 26 : 32) + "px system-ui,sans-serif"; ctx.fillStyle = "#2a3a48"; ctx.textAlign = "center"; ctx.fillText(S.mot, 84, 88); ctx.restore();
    mx_txt(ctx, "le mot", 84, 30, 13, "#2a3a48"); mx_txt(ctx, "le miroir", 165, 148, 12, "#2a3a48"); mx_txt(ctx, "dans le miroir", 246, 30, 13, "#2a3a48");
    mx_txt(ctx, "gauche et droite sont échangés", W / 2, 168, 12, "#4a5a68"); mx_txt(ctx, "le haut reste en haut", W / 2, 182, 12, "#4a5a68");
  }
}
function mx_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); mx_scene(ctx, S); }
const IMG = {};
function mx_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = mx_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; mx_peindre(cv, { k: "peri", a: 45, f: 1 }); return cv.toDataURL("image/png"); }) || "";
}
function mx_css() {
  if (document.getElementById("mx_css")) return;
  const s = document.createElement("style"); s.id = "mx_css";
  s.textContent = ".mx_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #4a7a9a;background:" + FOND + "}.mx_cv:focus-visible{outline:3px solid #e67e22;outline-offset:2px}" +
    "@media (max-height:450px){.mx_intro{display:none}.mx_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/186}}" +
    ".mx_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #4a7a9a}" +
    ".mx_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.mx_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".mx_cy{flex-wrap:nowrap}.mx_cy .mx_val{flex:1 1 0;min-width:0;max-width:17em}.mx_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "rayon" | "mot" | "peri" | "defi", a, sel..., show (0 à 1), p, anime, jeton, ... }
let JET = 0;
function mx_g(id) { return document.getElementById(id); }
function mx_stop() { JET++; if (ES) ES.anime = false; }
function mx_message(t) { const m = mx_g("mx_msg"); if (m) m.textContent = t; }
function mx_voir() { mx_sauf(() => { const c = mx_g(innerHeight > 450 ? "mx_cv" : "mx_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function mx_etatDessin() {
  const f = ES.anime ? ES.p : ES.show;
  if (ES.mode === "rayon") return { k: "rayon", a: ES.a, cible: CIBLES[ES.ci % CIBLES.length], f };
  if (ES.mode === "defi") return { k: "defi", lay: ES.lay, ang: ES.ang, mir: ES.mir, f };
  if (ES.mode === "peri") return { k: "peri", a: ES.a, f };
  return { k: "mot", mot: MOTS[ES.mi % MOTS.length], f };
}
function mx_repeindre() { const cv = mx_g("mx_cv"); if (!cv || !ES) return; mx_sauf(() => mx_peindre(cv, mx_etatDessin())); }
function mx_anim(dur, fin) {
  const jeton = ++JET; ES.jeton = jeton;
  if (mx_reduit()) { ES.anime = false; ES.p = 1; ES.show = 1; mx_repeindre(); fin(); mx_maj(); return; }
  ES.anime = true; ES.p = 0; mx_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !mx_g("mx_cv")) return;
    const s = (now - t0) / dur;
    if (s >= 1) { ES.anime = false; ES.p = 1; ES.show = 1; mx_repeindre(); fin(); mx_maj(); return; }
    ES.p = s; mx_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function mx_texteReglage() {
  if (ES.mode === "rayon") return "Miroir incliné à " + ES.a + "°";
  if (ES.mode === "peri") return "Miroirs inclinés à " + ES.a + "°";
  if (ES.mode === "defi") return "Miroir " + (ES.mir + 1) + " : " + ES.ang[ES.mir] + "°";
  return "";
}
function mx_maj() {
  if (!ES) return;
  const a = mx_g("mx_nm"); if (a) a.textContent = mx_texteReglage();
  ["mx_mm", "mx_mp", "mx_p1", "mx_p2", "mx_p3", "mx_ok", "mx_go", "mx_ch", "mx_sui"].forEach(i => { const e = mx_g(i); if (e) e.disabled = !!ES.anime; });
  mx_repeindre();
}
const PAS = 5, BORNES = { rayon: [20, 70], peri: [30, 60] };
function mx_regler(sens) {
  if (!ES || ES.anime || ES.mode === "mot") return;
  if (ES.mode === "defi") { const b = ES.mir === 0 ? [15, 75] : [0, 175]; ES.ang[ES.mir] = Math.max(b[0], Math.min(b[1], ES.ang[ES.mir] + sens * PAS)); }
  else { const b = BORNES[ES.mode]; ES.a = Math.max(b[0], Math.min(b[1], ES.a + sens * PAS)); }
  ES.show = 0; mx_maj();
  const fin = (ES.mode === "defi" ? (ES.ang[ES.mir] === (ES.mir === 0 ? 15 : 0) || ES.ang[ES.mir] === (ES.mir === 0 ? 75 : 175)) : ES.a === BORNES[ES.mode][0] || ES.a === BORNES[ES.mode][1]);
  mx_message(mx_texteReglage() + (fin ? " (le plus loin possible dans ce sens)." : ".") + (ES.mode === "defi" ? " Appuie sur « Allumer la lampe »." : " Devine, puis regarde."));
}
function mx_clavier(sens) { const a = document.activeElement; if (a && a.id === "mx_cv") mx_regler(sens); }   // la fenêtre de l'atelier prend les touches : on passe par sa table de touches
function mx_cles(t) { t.ArrowLeft = () => mx_clavier(-1); t.ArrowRight = () => mx_clavier(1); t["-"] = () => mx_clavier(-1); t["+"] = () => mx_clavier(1); return t; }
function mx_brancher() {
  mx_g("mx_mm").addEventListener("click", () => mx_regler(-1)); mx_g("mx_mp").addEventListener("click", () => mx_regler(1));
  const cv = mx_g("mx_cv");
  if (cv) {
    cv.addEventListener("wheel", e => { e.preventDefault(); mx_regler(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  }
}
const CV = "<canvas id='mx_cv' class='mx_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' tabindex='0' role='img' aria-label='Un dessin d&#39;optique avec un rayon de lumière et un ou deux miroirs'></canvas>";
function mx_selecteur(defi) {
  return "<div class='mx_rg mx_cy' role='group' aria-label='Tourner le miroir par petits pas'><button type='button' class='ate_b' id='mx_mm' aria-label='Tourner le miroir un cran en arrière'>‹</button><span class='mx_val' id='mx_nm' aria-live='polite'></span><button type='button' class='ate_b' id='mx_mp' aria-label='Tourner le miroir un cran en avant'>›</button></div>" +
    (defi ? "<div class='mx_rg'><button type='button' class='ate_b' id='mx_ch'>Changer de miroir (1 / 2)</button></div>" : "");
}

function mx_accueil(message) {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un miroir renvoie la lumière, et on peut deviner où elle ira. Devine d'abord, puis regarde le dessin. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🔦</span><div><b>Un rayon et un miroir</b> " + (mx_num(d.cible) ? "<span class='ate_ok'>Cible touchée !</span>" : "") + "<div class='ate_s'>Tourne le miroir pour envoyer le rayon sur la cible (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🔤</span><div><b>Un mot dans le miroir</b><div class='ate_s'>Que voit-on quand un mot se regarde dans un miroir ?</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🔭</span><div><b>Le périscope</b><div class='ate_s'>Deux miroirs à 45° pour voir par-dessus un muret.</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : deux miroirs</b> " + (mx_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Fais arriver le rayon sur la cible avec deux miroirs.</div></div></div>";
  h += "<p class='ate_p'>Rayon : <b>" + (mx_num(d.rayon) ? "vu" : "pas encore") + "</b> · cible : <b>" + (mx_num(d.cible) ? "touchée" : "pas encore") + "</b> · mot : <b>" + (mx_num(d.mot) ? "vu" : "pas encore") + "</b> · périscope : <b>" + (mx_num(d.peri) ? "vu" : "pas encore") + "</b> · défi : <b>" + (mx_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + mx_nbVues(d) + " sur 4</b>" + (miroirsComplet(mx_partie()) ? " · 🏆 Trophée « Miroirs et périscope »" : "") + "</p>";
  const b = [
    { t: "Un rayon et un miroir", cl: "ate_v", f: () => mx_rayon() },
    { t: "Un mot dans le miroir", cl: "ate_v", f: () => mx_mot() },
    { t: "Le périscope", cl: "ate_v", f: () => mx_peri() },
    { t: "Défi : deux miroirs", cl: mx_num(d.defi) ? "" : "ate_v", f: () => mx_defi() },
    { t: "Les fiches", cl: "", f: () => mx_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Les miroirs et le périscope", h, b, (message || "") + " Les miroirs et le périscope. Charlie : un miroir renvoie la lumière avec le même angle qu'elle arrive ; l'image dans un miroir est inversée de gauche à droite ; un périscope a deux miroirs inclinés à 45°. Devine d'abord, puis regarde. " + SECURITE, { "1": () => mx_rayon(), "2": () => mx_mot(), "3": () => mx_peri(), "4": () => mx_defi(), "5": () => mx_fiches() });
}
function mx_prediction(l1, l2, l3) {
  return "<p class='ate_p'><b id='mx_q'></b></p><div class='mx_rg'><button type='button' class='ate_b ate_v' id='mx_p1'>" + l1 + "</button><button type='button' class='ate_b ate_v' id='mx_p2'>" + l2 + "</button>" + (l3 ? "<button type='button' class='ate_b ate_v' id='mx_p3'>" + l3 + "</button>" : "") + "</div><div class='mx_rg'><button type='button' class='ate_b' id='mx_go'>Voir sans deviner</button></div>";
}
function mx_brancherPred(f, go) {
  ["mx_p1", "mx_p2", "mx_p3"].forEach((i, n) => { const e = mx_g(i); if (e) e.addEventListener("click", () => f(n)); });
  mx_g("mx_go").addEventListener("click", () => go());
}
function mx_gain(k, dn, texte) {   // une pièce première fois
  if (mx_num(dn[k])) return 0;
  dn[k] = mx_jour(); mx_donner(PIECES_VU); return PIECES_VU;
}
function mx_fin(msg, ok, nouveau) {
  if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + mx_trophee();
  mx_sauf(() => sauver()); mx_message(msg);
  mx_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
  mx_sauf(() => sonEffet(ok ? "soin" : "clic")); mx_voir();
}

// --- 1. un rayon et un miroir ---
function mx_rayon() {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop();
  ES = { mode: "rayon", a: 45, ci: ES && ES.mode === "rayon" ? ES.ci : d.tour, show: 0, p: 0, anime: false, jeton: 0 };
  let h = "<p class='ate_p mx_intro'><b>🔦 Un rayon et un miroir</b> : la lampe envoie un rayon sur le miroir. Tourne le miroir pour que le rayon arrive sur la cible rouge.</p>" + CV;
  h += "<p class='ate_dom' id='mx_msg' role='status' aria-live='polite'>Miroir à 45°. Tourne-le avec ‹ et › (ou la molette, ou les flèches du clavier sur le dessin), devine, puis regarde.</p>" + mx_selecteur(false);
  h += mx_prediction("1. Trop à gauche", "2. Dans la cible", "3. Trop à droite") + "<div class='mx_rg'><button type='button' class='ate_b' id='mx_sui'>Une autre cible</button></div>";
  const b = [{ t: "Défi : deux miroirs", cl: "", f: () => mx_defi() }, { t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() }];
  o.fenetre("Un rayon et un miroir", h, b, "Un rayon et un miroir. Tourne le miroir, puis devine : 1 trop à gauche, 2 dans la cible, 3 trop à droite. Le rayon repart avec le même angle qu'il arrive. " + SECURITE.split(".")[0] + ".", mx_cles({ "1": () => mx_predRayon(0), "2": () => mx_predRayon(1), "3": () => mx_predRayon(2) }));
  mx_brancher(); mx_brancherPred(n => mx_predRayon(n), () => mx_predRayon(-1));
  mx_g("mx_sui").addEventListener("click", () => { if (!ES || ES.anime) return; ES.ci++; ES.show = 0; mx_maj(); mx_message("Une autre cible. Tourne le miroir, puis devine."); });
  const q = mx_g("mx_q"); if (q) q.textContent = "Où va arriver le rayon ?";
  mx_maj();
}
function mx_predRayon(n) {
  const dn = mx_donnees(); if (!ES || ES.mode !== "rayon" || ES.anime || !dn) return;
  const T = mx_cible1(CIBLES[ES.ci % CIBLES.length]), V = mx_verdict1(ES.a, T), vrai = V.v;
  mx_message("Allumons la lampe...");
  mx_anim(1500, () => {
    const h = V.tr.hits[0], g = h ? mx_ang(h.n, h.din) : 0, ids = ["gauche", "touche", "droite"];
    let msg = "";
    if (n >= 0) { dn.essais++; const ok = ids[n] === vrai; if (ok) dn.bons++; msg += ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. "; }
    msg += "Le rayon arrive sur le miroir avec un angle de " + g + "° et repart avec le même angle : " + g + "° (les deux angles se mesurent à partir du trait en pointillés, perpendiculaire au miroir). ";
    msg += vrai === "touche" ? "Il touche la cible !" : vrai === "gauche" ? "Il arrive trop à gauche de la cible : tourne le miroir un peu." : "Il arrive trop à droite de la cible : tourne le miroir un peu.";
    let nouveau = mx_gain("rayon", dn); if (vrai === "touche") nouveau += mx_gain("cible", dn);
    mx_fin(msg, n < 0 || ids[n] === vrai, nouveau);
    const cv = mx_g("mx_cv"); if (cv) cv.setAttribute("aria-label", "Miroir incliné à " + ES.a + " degrés : le rayon arrive avec " + g + " degrés et repart avec " + g + " degrés. " + (vrai === "touche" ? "Il touche la cible." : "Il manque la cible."));
  });
}

// --- 2. un mot dans le miroir ---
function mx_mot() {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop();
  ES = { mode: "mot", mi: ES && ES.mode === "mot" ? ES.mi + 1 : d.tour, show: 0, p: 0, anime: false, jeton: 0 };
  const w = MOTS[ES.mi % MOTS.length], k = ES.mi % 3, base = [w[0], w[w.length - 1], w[1]], opts = [base[k], base[(k + 1) % 3], base[(k + 2) % 3]];
  ES.opts = opts; ES.bon = opts.indexOf(w[w.length - 1]);
  let h = "<p class='ate_p mx_intro'><b>🔤 Un mot dans le miroir</b> : le mot est écrit sur une feuille, à gauche. Un miroir est debout à côté de lui. Que voit-on dans le miroir ?</p>" + CV;
  h += "<p class='ate_dom' id='mx_msg' role='status' aria-live='polite'>Regarde le mot « " + esc(w) + " », puis devine.</p>";
  h += mx_prediction("1. " + opts[0], "2. " + opts[1], "3. " + opts[2]) + "<div class='mx_rg'><button type='button' class='ate_b' id='mx_sui'>Un autre mot</button></div>";
  const b = [{ t: "Le périscope", cl: "", f: () => mx_peri() }, { t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() }];
  o.fenetre("Un mot dans le miroir", h, b, "Un mot dans le miroir. Le mot est « " + w + " ». Devine quelle lettre sera tout à gauche dans le miroir : 1 " + opts[0] + ", 2 " + opts[1] + ", 3 " + opts[2] + ".", { "1": () => mx_predMot(0), "2": () => mx_predMot(1), "3": () => mx_predMot(2) });
  const cv = mx_g("mx_cv"); if (cv) cv.setAttribute("aria-label", "Le mot " + w + " écrit sur une feuille, avec un miroir debout à sa droite.");
  mx_brancherPred(n => mx_predMot(n), () => mx_predMot(-1));
  mx_g("mx_sui").addEventListener("click", () => { if (!ES || ES.anime) return; mx_mot(); });
  const q = mx_g("mx_q"); if (q) q.textContent = "Dans le miroir, quelle lettre sera tout à gauche ?";
  mx_maj();
}
function mx_predMot(n) {
  const dn = mx_donnees(); if (!ES || ES.mode !== "mot" || ES.anime || !dn) return;
  const w = MOTS[ES.mi % MOTS.length], derniere = w[w.length - 1];
  mx_message("Regardons dans le miroir...");
  mx_anim(1000, () => {
    let msg = "";
    if (n >= 0) { dn.essais++; const ok = n === ES.bon; if (ok) dn.bons++; msg += ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. "; }
    msg += "Dans le miroir, la lettre tout à gauche est « " + derniere + " », la dernière du mot : on lit le mot de droite à gauche, et chaque lettre est retournée. Gauche et droite sont échangés, mais pas le haut et le bas : le mot n'est pas la tête en bas.";
    const nouveau = mx_gain("mot", dn);
    mx_fin(msg, n < 0 || n === ES.bon, nouveau);
    const cv = mx_g("mx_cv"); if (cv) cv.setAttribute("aria-label", "Le mot " + w + " et son image dans le miroir : les lettres sont retournées de gauche à droite et la dernière lettre, " + derniere + ", est tout à gauche.");
  });
}

// --- 3. le périscope ---
function mx_peri() {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop();
  ES = { mode: "peri", a: 35, show: 0, p: 0, anime: false, jeton: 0 };
  let h = "<p class='ate_p mx_intro'><b>🔭 Le périscope</b> : un muret cache le bateau. Le périscope a deux miroirs parallèles. La lumière du bateau arrive-t-elle à l'œil ? (Ici, c'est la lumière du jour qui vient du bateau : on ne dirige jamais de lumière vers les yeux de quelqu'un.)</p>" + CV;
  h += "<p class='ate_dom' id='mx_msg' role='status' aria-live='polite'>Les deux miroirs sont inclinés à 35°. Change l'angle avec ‹ et ›, devine, puis regarde.</p>" + mx_selecteur(false);
  h += mx_prediction("1. Oui, l'œil voit le bateau", "2. Non, il ne le voit pas", "") + "<div class='mx_rg'><button type='button' class='ate_b' id='mx_sui'>Comment le fabriquer ?</button></div>";
  const b = [{ t: "Défi : deux miroirs", cl: "", f: () => mx_defi() }, { t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() }];
  o.fenetre("Le périscope", h, b, "Le périscope. Les deux miroirs sont parallèles. Change l'angle, puis devine : 1 oui, l'œil voit le bateau, 2 non. " + SECURITE.split(".")[0] + ".", mx_cles({ "1": () => mx_predPeri(0), "2": () => mx_predPeri(1) }));
  mx_brancher(); mx_brancherPred(n => mx_predPeri(n), () => mx_predPeri(-1));
  mx_g("mx_sui").addEventListener("click", () => { if (!ES || ES.anime) return; mx_fiches("peri"); });
  const q = mx_g("mx_q"); if (q) q.textContent = "La lumière du bateau arrive-t-elle à l'œil ?";
  mx_maj();
}
function mx_predPeri(n) {
  const dn = mx_donnees(); if (!ES || ES.mode !== "peri" || ES.anime || !dn) return;
  const a = ES.a, tr = mx_trace3(a), arr = mx_arrive(tr);
  mx_message("Regardons la lumière du bateau...");
  mx_anim(1800, () => {
    let msg = "";
    if (n >= 0) { dn.essais++; const ok = (n === 0) === arr; if (ok) dn.bons++; msg += ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. "; }
    if (arr) msg += "Avec des miroirs inclinés à 45°, la lumière du bateau rebondit sur le miroir du haut, descend, rebondit sur le miroir du bas et arrive pile devant l'œil : on voit le bateau par-dessus le muret !";
    else msg += "Avec des miroirs inclinés à " + a + "°, la lumière " + (tr.hits.length === 0 ? "ne touche pas le premier miroir" : tr.hits.length === 1 ? "rebondit sur le miroir du haut mais n'arrive pas au miroir du bas : elle heurte la paroi" : "rebondit sur les deux miroirs mais passe à côté de la fenêtre") + ". L'œil ne voit pas le bateau. Essaie 45°.";
    const nouveau = arr ? mx_gain("peri", dn) : 0;
    mx_fin(msg, n < 0 || (n === 0) === arr, nouveau);
    const cv = mx_g("mx_cv"); if (cv) cv.setAttribute("aria-label", "Périscope aux miroirs inclinés à " + a + " degrés : " + (arr ? "la lumière du bateau arrive à l'œil." : "la lumière n'arrive pas à l'œil."));
  });
}

// --- 4. le défi ---
function mx_choisirDefi(tour) {
  const pool = mx_pool(); if (!pool.length) return null;
  for (let k = 0; k < pool.length; k++) { const lay = pool[(tour * 5 + k) % pool.length]; const sol = mx_resout(lay); if (sol.length) return { lay, sol }; }
  return null;
}
function mx_defi() {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop();
  const ch = mx_choisirDefi(d.tour);
  if (!ch) { mx_accueil("Le défi n'est pas prêt pour l'instant. Reviens plus tard."); return; }
  ES = { mode: "defi", lay: ch.lay, nsol: ch.sol.length, ang: mx_depart(ch.lay), mir: 0, show: 0, p: 0, anime: false, jeton: 0, fini: false, rates: 0 };
  let h = "<p class='ate_p mx_intro'><b>🏅 Défi : deux miroirs</b> : fais arriver le rayon sur la cible avec les deux miroirs. Choisis un miroir (1 ou 2), tourne-le, puis allume la lampe. Essaie autant que tu veux, sans rien perdre.</p>" + CV;
  h += "<p class='ate_dom' id='mx_msg' role='status' aria-live='polite'>Tourne le miroir 1 ou le miroir 2, puis appuie sur « Allumer la lampe ».</p>" + mx_selecteur(true);
  h += "<div class='mx_rg'><button type='button' class='ate_b ate_v' id='mx_ok'>1. Allumer la lampe</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => mx_fiches() }, { t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() }];
  o.fenetre("Défi : deux miroirs", h, b, "Défi : fais arriver le rayon sur la cible avec deux miroirs. Change de miroir avec le bouton, tourne-le, puis appuie sur 1 pour allumer la lampe. " + SECURITE.split(".")[0] + ".", mx_cles({ "1": () => mx_essayerDefi() }));
  mx_brancher(); mx_g("mx_ok").addEventListener("click", () => mx_essayerDefi());
  mx_g("mx_ch").addEventListener("click", () => { if (!ES || ES.anime) return; ES.mir = 1 - ES.mir; mx_maj(); mx_message("Tu tournes maintenant le miroir " + (ES.mir + 1) + " (entouré d'orange)."); });
  mx_maj();
}
function mx_essayerDefi() {
  const dn = mx_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  mx_message("Allumons la lampe...");
  mx_anim(1800, () => {
    const lay = ES.lay, tr = mx_trace2(lay, ES.ang[0], ES.ang[1]), ok = tr.hits.length === 2 && mx_touche(tr.pts, lay.t);
    let msg = "";
    if (ok) {
      ES.fini = true; msg = "Réussi ! Le rayon rebondit sur le miroir 1, puis sur le miroir 2, et arrive sur la cible.";
      if (!mx_num(dn.defi)) { dn.defi = mx_jour(); mx_donner(PIECES_DEFI); mx_sauf(() => ajouterAuJournal("J'ai envoyé un rayon de lumière sur une cible avec deux miroirs, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + mx_trophee(); }
      const r = mx_g("mx_ok"); if (r) { r.textContent = "Un autre défi"; r.onclick = () => { dn.tour++; mx_sauf(() => sauver()); mx_defi(); }; r.disabled = false; }
    } else {
      ES.rates++;
      if (tr.dos >= 0) msg = "Le rayon touche le dos du miroir " + (tr.dos + 1) + " (les hachures) : le dos ne renvoie pas la lumière. Tourne ce miroir pour que sa face brillante regarde le rayon.";
      else if (tr.hits.length === 0) msg = "Le rayon ne touche aucun miroir. Pas de souci : tourne le miroir 1 pour l'envoyer ailleurs.";
      else if (tr.hits.length === 1) msg = "Le rayon rebondit sur le miroir " + (tr.hits[0].i + 1) + " mais n'arrive pas jusqu'à l'autre miroir. Pense : l'angle d'arrivée est égal à l'angle de départ. Tourne le miroir 1 pour viser le miroir 2.";
      else msg = "Le rayon rebondit sur les deux miroirs mais passe à côté de la cible. Tourne un peu le miroir 2 (dans un sens ou dans l'autre).";
      msg += " Pas encore, ce n'est pas grave.";
    }
    mx_sauf(() => sauver()); mx_message(msg);
    const cv = mx_g("mx_cv"); if (cv) cv.setAttribute("aria-label", "Miroir 1 incliné à " + ES.ang[0] + " degrés, miroir 2 incliné à " + ES.ang[1] + " degrés : " + (ok ? "le rayon arrive sur la cible." : "le rayon manque la cible."));
    mx_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    mx_sauf(() => sonEffet(ok ? "soin" : "clic")); mx_voir();
  });
}

// ---------- les fiches ----------
function mx_fiches(id) {
  const o = mx_ou(), d = mx_donnees(); if (!o || !d) return;
  mx_css(); mx_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + mx_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => mx_fiches(k) }));
    b.push({ t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => mx_fiches(k); });
    return o.fenetre("Les fiches des miroirs", h, b, "Les fiches des miroirs. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; mx_donner(PIECES_FICHE); mx_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + mx_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "vie" || id === "peri" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => mx_fiches() }];
  if (id === "peri") b.push({ t: "Le périscope", cl: "", f: () => mx_peri() });
  b.push({ t: "Les miroirs", cl: "ate_g", f: () => mx_accueil() });
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => mx_fiches() });
}
function miroirsOuvrir() { mx_accueil(); }

// ---------- l'onglet « Miroirs » du carnet ----------
function miroirsHtml() {
  const d = mx_donnees();
  let h = "<div id='mx_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪞 Les miroirs et le périscope</h3><button type='button' class='k_btn' onclick='miroirsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les miroirs apparaissent quand une partie est lancée.</p></div>";
  mx_css();
  h += "<p>À l'atelier de Charlie, un rayon de lampe repart d'un miroir avec le même angle qu'il arrive ; l'image dans un miroir est inversée de gauche à droite (pas de haut en bas) ; un périscope a deux miroirs parallèles inclinés à 45°. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · rayon : <b>" + (mx_num(d.rayon) ? "vu" : "pas encore") + "</b> · cible : <b>" + (mx_num(d.cible) ? "touchée" : "pas encore") + "</b> · mot : <b>" + (mx_num(d.mot) ? "vu" : "pas encore") + "</b> · périscope : <b>" + (mx_num(d.peri) ? "vu" : "pas encore") + "</b> · défi : <b>" + (mx_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + mx_nbVues(d) + " sur 4</b>" + (miroirsComplet(mx_partie()) ? " · 🏆 Trophée « Miroirs et périscope »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  const im = mx_image(); if (im && (d.essais || mx_num(d.peri) || mx_num(d.defi))) h += "<img class='mx_im' alt='Un périscope : deux miroirs inclinés à 45 degrés renvoient la lumière du bateau vers l&#39;œil, par-dessus un muret' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function miroirsEcouter() { mx_sauf(() => { const el = document.getElementById("mx_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "miroirs" }); }); }

function miroirsEssais() {
  return { donnees: mx_donnees, accueil: mx_accueil, rayon: mx_rayon, mot: mx_mot, peri: mx_peri, defi: mx_defi, fiches: mx_fiches, etat: () => ES, html: miroirsHtml, regler: mx_regler,
    trace1: mx_rayon1, cible1: mx_cible1, trace2: mx_trace2, resout: mx_resout, pool: mx_pool, trace3: mx_trace3, arrive: mx_arrive, choisir: mx_choisirDefi, ang: mx_ang, essayer: mx_essayerDefi };
}
window.miroirsOuvrir = miroirsOuvrir; window.miroirsHtml = miroirsHtml; window.miroirsEcouter = miroirsEcouter; window.miroirsComplet = miroirsComplet; window.miroirsEssais = miroirsEssais;
mx_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("miroirs", "Miroirs", miroirsHtml, "village"); });
})();
