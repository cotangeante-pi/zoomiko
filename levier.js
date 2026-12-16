// levier.js : LE LEVIER (A-FAIRE section 46, Codeur 213).
// Dans la fenêtre de l'atelier de Charlie (famille « Forces et machines ») : une planche posée sur un rondin (une bascule) et un gros caillou (environ 30 kg) au bout gauche.
//   On règle l'endroit du point d'appui (le rondin) et l'endroit où l'on appuie, on devine « plus facile / plus dur / pareil » (sans pénalité), puis une flèche de force grandit ou rétrécit
//   (canvas 2D ; tout de suite si « réduire les animations »). Défi doux : soulever le caillou avec la plus petite force possible.
// FAIT VRAI (on oublie le poids de la planche) : force × distance de la main au point d'appui = poids du caillou × distance du caillou au point d'appui. Donc la force à fournir est
//   d'autant plus petite que la main est loin du point d'appui et que le caillou en est proche. Ici : F = 30 × d1 / d2 (d1 = caillou - point d'appui, d2 = main - point d'appui, en repères).
//   Ce qu'on gagne en force, on le perd en distance : la main descend beaucoup pour que le caillou monte peu. Un levier ne donne pas d'énergie.
// INTERFACE (globales) : levierOuvrir() ; levierHtml() / levierEcouter() : onglet du carnet ; levierComplet(partie) : trophée ; levierEssais()
// DONNÉES : partie.levier = { v, defi: jour, appui: jour, pivot: jour, vues: { levier, vie, pince, distance : 1 }, bons, essais, tour, best }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, MASSE = 30, PMAX = 8, QMAX = 10, SEUILS = [10, 6, 4];
const SECURITE = "Ne soulève jamais seul quelque chose de lourd : demande à un adulte de t'aider. Un vrai levier peut glisser et pincer les doigts. Ici, le caillou est dessiné et rien n'est dangereux.";
const W = 330, H = 186, FOND = "#f2efe6", PAS = 26, X0 = 36;
const IDS_FICHES = ["levier", "vie", "pince", "distance"];
const FICHES = {
  levier: { nom: "Le levier", ico: "⚖️",
    t: "Un levier est une barre qui tourne autour d'un point d'appui. Pour soulever un gros caillou avec une planche posée sur un rondin, on pousse l'autre bout. Plus on appuie loin du point d'appui, moins il faut de force ; et plus le caillou est près du point d'appui, moins il faut de force aussi. Les deux côtés s'équilibrent : la force multipliée par la distance au point d'appui est la même des deux côtés. Par exemple, un caillou de 30 kg à 1 repère du point d'appui et une main à 9 repères : il faut environ 3,3 kg de force, car 30 × 1 est presque égal à 3,3 × 9. On oublie ici le poids de la planche." },
  vie: { nom: "Des leviers dans la vie", ico: "🛝",
    t: "La bascule du parc est un levier : le point d'appui est au milieu, et deux enfants s'équilibrent quand le plus lourd est plus près du milieu. Le pied-de-biche arrache un clou : son bout est glissé sous la tête du clou, il s'appuie sur le bois, et la longue poignée donne beaucoup de force. La brouette aussi : la roue est le point d'appui, la charge est entre la roue et les mains, et on porte seulement une partie du poids. Pour soulever quelque chose de lourd, un adulte aide toujours." },
  pince: { nom: "Casse-noix, pince et ciseaux", ico: "✂️",
    t: "Un casse-noix est fait de deux leviers articulés au même endroit : la noix est tout près de l'articulation, nos doigts sont loin, donc une petite force des doigts fait une grande force sur la noix. Une pince coupante et des ciseaux marchent de la même façon : l'articulation (ou la vis, pour les ciseaux) est le point d'appui. Ce que l'on coupe est plus facile à couper tout près de ce point. C'est pourquoi on place quelque chose de dur près de la vis, pas au bout des lames." },
  distance: { nom: "Ce que l'on gagne, ce que l'on perd", ico: "📏",
    t: "Un levier permet de soulever un gros poids avec une petite force, mais il ne donne rien pour rien : ta main doit descendre bien plus bas que le caillou ne monte. Si ta main est à 9 repères du point d'appui et le caillou à 1 repère, ta main descend 9 fois plus que le caillou ne monte. On gagne en force, on perd en distance. Un levier ne crée pas d'énergie : il aide seulement à pousser plus facilement." }
};

// ---------- petits outils ----------
function lv_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function lv_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function lv_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function lv_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function lv_ou() { return window.atelierOutils || null; }
function lv_jour() { const a = lv_amb(); return a && lv_num(a.jour) ? Math.floor(a.jour) : 0; }
function lv_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function lv_donner(n) { const p = lv_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; lv_sauf(() => majEquipe()); lv_sauf(() => sonEffet("piece")); } }
function lv_trophee() {
  let tro = ""; const p = lv_partie();
  lv_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) lv_sauf(() => sauver());
  return tro;
}
function lv_rep(n) { return n + (n > 1 ? " repères" : " repère"); }
function lv_fr(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
function lv_F(p, q) { return MASSE * p / (q - p); }
function lv_donnees() {
  const p = lv_partie(); if (!p) return null;
  let d = p.levier;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.levier = {};
  d.v = 1;
  ["defi", "appui", "pivot"].forEach(k => { if (!(lv_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = lv_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = lv_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = lv_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  d.best = lv_num(d.best) && d.best > 0 ? Math.min(999, Math.round(d.best * 10) / 10) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function lv_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function levierComplet(p) { try { const d = p && p.levier; return !!d && lv_num(d.defi) && d.defi >= 0 && lv_num(d.appui) && d.appui >= 0 && lv_num(d.pivot) && d.pivot >= 0 && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function lv_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function lv_flecheV(ctx, x, yHaut, yBas, coul, ep) {   // flèche vers le bas
  ctx.save(); ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = ep; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, yHaut); ctx.lineTo(x, yBas - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 8, yBas - 10); ctx.lineTo(x + 8, yBas - 10); ctx.lineTo(x, yBas); ctx.closePath(); ctx.fill(); ctx.restore();
}
// S : { p, q (positions du point d'appui et de la main, en repères, décimales permises), sel: {p,q} | null }
function lv_scene(ctx, S) {
  const gy = 150, py = 122, th = 0.1, px = X0 + PAS * S.p, d2 = (S.q - S.p) * PAS;
  ctx.fillStyle = "#e2d6bd"; ctx.fillRect(0, gy, W, H - gy);
  ctx.fillStyle = "#cdbf9f"; ctx.fillRect(0, gy, W, 3);
  for (let s = 0; s <= QMAX; s++) { lv_txt(ctx, String(s), X0 + PAS * s, 165, 12, "#6a5a42"); ctx.fillStyle = "#cdbf9f"; ctx.fillRect(X0 + PAS * s - 1, gy + 3, 2, 5); }
  lv_txt(ctx, "repères : 0 = le caillou", W / 2, 180, 12, "#6a5a42");
  // le rondin (point d'appui)
  ctx.save(); ctx.fillStyle = "#9a6b3c"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(px, py + 14, 14, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#7a5028"; ctx.beginPath(); ctx.arc(px, py + 14, 8, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py + 14, 3, 0, 7); ctx.stroke(); ctx.restore();
  // la planche, inclinée (la main descend, le caillou monte)
  ctx.save(); ctx.translate(px, py); ctx.rotate(th);
  const x1 = (14 - px), x2 = (W - 14 - px);
  ctx.fillStyle = "#d8b27a"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5; ctx.fillRect(x1, -8, x2 - x1, 8); ctx.strokeRect(x1, -8, x2 - x1, 8);
  ctx.strokeStyle = "#c29a5e"; ctx.beginPath(); ctx.moveTo(x1 + 20, -4); ctx.lineTo(x1 + 70, -4); ctx.moveTo(x2 - 90, -3); ctx.lineTo(x2 - 30, -3); ctx.stroke();
  // le caillou, au repère 0
  const rx = X0 - px;
  ctx.fillStyle = "#8a8f94"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(rx - 18, -8); ctx.lineTo(rx - 20, -18); ctx.lineTo(rx - 10, -30); ctx.lineTo(rx + 6, -34); ctx.lineTo(rx + 18, -24); ctx.lineTo(rx + 19, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#6c7176"; ctx.beginPath(); ctx.moveTo(rx - 10, -30); ctx.lineTo(rx - 4, -16); ctx.lineTo(rx + 8, -20); ctx.stroke();
  ctx.restore();
  const cs = Math.cos(th), sn = Math.sin(th);
  const cx = px + (X0 - px) * cs, cy = py + (X0 - px) * sn;
  lv_txt(ctx, "caillou : environ " + MASSE + " kg", 8, cy - 44, 13, null, "left");
  // la flèche de force, au repère q
  const F = lv_F(S.p, S.q), len = Math.min(76, 10 + 6 * Math.sqrt(F));
  const wx = px + d2 * cs, wy = py + d2 * sn - 8 * cs;
  lv_flecheV(ctx, wx, wy - len, wy + 1, "#c0392b", 5);
  lv_txt(ctx, "force : " + lv_fr(F) + " kg", Math.max(46, Math.min(W - 46, wx)), Math.max(13, wy - len - 6), 13, "#a02a1d");
  // le réglage en attente (pointillés)
  if (S.sel && (S.sel.p !== S.p || S.sel.q !== S.q)) {
    ctx.save(); ctx.strokeStyle = "#2a62c0"; ctx.fillStyle = "#2a62c0"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    const sx = X0 + PAS * S.sel.p; ctx.beginPath(); ctx.arc(sx, py + 14, 15, 0, 7); ctx.stroke();
    const qx = X0 + PAS * S.sel.q; ctx.beginPath(); ctx.moveTo(qx, 84); ctx.lineTo(qx, 110); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(qx - 6, 104); ctx.lineTo(qx + 6, 104); ctx.lineTo(qx, 112); ctx.closePath(); ctx.fill(); ctx.restore();
    lv_txt(ctx, "?", qx, 80, 13, "#2a62c0");
  }
}
function lv_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); lv_scene(ctx, S); }
const IMG = {};
function lv_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = lv_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; lv_peindre(cv, { p: 1, q: 9, sel: null }); return cv.toDataURL("image/png"); }) || "";
}
function lv_css() {
  if (document.getElementById("lv_css")) return;
  const s = document.createElement("style"); s.id = "lv_css";
  s.textContent = ".lv_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b04030;background:" + FOND + "}" +
    "@media (max-height:450px){.lv_intro{display:none}.lv_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/186}}" +
    ".lv_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b04030}" +
    ".lv_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.lv_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".lv_cy{flex-wrap:nowrap}.lv_cy .lv_val{flex:1 1 0;min-width:0;max-width:17em}.lv_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "defi", cur: {p,q}, sel: {p,q}, from, to, p, anime, jeton, seuil, ... }
let JET = 0;
function lv_g(id) { return document.getElementById(id); }
function lv_stop() { JET++; if (ES) ES.anime = false; }
function lv_message(t) { const m = lv_g("lv_msg"); if (m) m.textContent = t; }
function lv_voir() { lv_sauf(() => { const c = lv_g(innerHeight > 450 ? "lv_cv" : "lv_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function lv_pos() {   // positions dessinées (interpolées pendant l'animation)
  if (ES && ES.anime && ES.from && ES.to) {
    const t = ES.p < 0.5 ? 2 * ES.p * ES.p : 1 - Math.pow(-2 * ES.p + 2, 2) / 2;
    return { p: ES.from.p + (ES.to.p - ES.from.p) * t, q: ES.from.q + (ES.to.q - ES.from.q) * t };
  }
  return ES ? ES.cur : { p: 2, q: 9 };
}
function lv_repeindre() { const cv = lv_g("lv_cv"); if (cv && ES) lv_sauf(() => { const c = lv_pos(); lv_peindre(cv, { p: c.p, q: c.q, sel: ES.anime ? null : ES.sel }); }); }
function lv_anim(fin) {
  const jeton = ++JET; ES.jeton = jeton;
  if (lv_reduit()) { ES.p = 1; ES.anime = false; ES.cur = { p: ES.to.p, q: ES.to.q }; lv_repeindre(); fin(); lv_maj(); return; }
  ES.anime = true; ES.p = 0; lv_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !lv_g("lv_cv")) return;
    const s = (now - t0) / 1400;
    if (s >= 1) { ES.p = 1; ES.anime = false; ES.cur = { p: ES.to.p, q: ES.to.q }; lv_repeindre(); fin(); lv_maj(); return; }
    ES.p = s; lv_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function lv_maj() {
  if (!ES) return;
  const a = lv_g("lv_np"), b = lv_g("lv_nq");
  if (a) a.textContent = "Point d'appui : repère " + ES.sel.p;
  if (b) b.textContent = "Ma main : repère " + ES.sel.q;
  ["lv_pm", "lv_pp", "lv_qm", "lv_qp", "lv_p1", "lv_p2", "lv_p3", "lv_ok"].forEach(i => { const e = lv_g(i); if (e) e.disabled = !!ES.anime; });
  if (ES.mode === "defi") {
    const t = lv_g("lv_best"); const d = lv_donnees();
    if (t) t.textContent = "Force du dernier essai : " + lv_fr(lv_F(ES.cur.p, ES.cur.q)) + " kg · à battre : moins de " + ES.seuil + " kg" + (ES.fini ? " · réussi !" : "");
    void d;
  }
  lv_repeindre();
}
function lv_regler(quoi, sens) {
  if (!ES || ES.anime) return;
  const s = ES.sel;
  if (quoi === "p") { s.p = Math.max(1, Math.min(PMAX, s.p + sens)); if (s.q <= s.p) s.q = s.p + 1; }
  else { s.q = Math.max(s.p + 1, Math.min(QMAX, s.q + sens)); }
  ES.pred = null; lv_maj();
  if (ES.mode === "essai") lv_message("Tu as changé le réglage (pointillés bleus). Devine : ce sera plus facile, plus dur ou pareil qu'avant ?");
  else lv_message("Règle le point d'appui et ta main, puis appuie sur « Essayer ce réglage ».");
}
function lv_accueil(message) {
  const o = lv_ou(), d = lv_donnees(); if (!o || !d) return;
  lv_css(); lv_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Avec une planche sur un rondin, on soulève un gros caillou sans se fatiguer ! Où faut-il mettre le point d'appui ? Devine d'abord, puis regarde. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🪨</span><div><b>Essayer le levier</b><div class='ate_s'>Déplace le point d'appui et l'endroit où tu appuies : plus facile ou plus dur ? (" + d.essais + " devinettes, " + d.bons + " justes)</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : la plus petite force</b> " + (lv_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Soulève le caillou avec très peu de force.</div></div></div>";
  h += "<p class='ate_p'>Appuyer plus loin : <b>" + (lv_num(d.appui) ? "vu" : "pas encore") + "</b> · caillou plus près du point d'appui : <b>" + (lv_num(d.pivot) ? "vu" : "pas encore") + "</b> · défi : <b>" + (lv_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + lv_nbVues(d) + " sur 4</b>" + (levierComplet(lv_partie()) ? " · 🏆 Trophée « Point d'appui »" : "") + "</p>";
  const b = [
    { t: "Essayer le levier", cl: "ate_v", f: () => lv_essai() },
    { t: "Défi : la plus petite force", cl: lv_num(d.defi) ? "" : "ate_v", f: () => lv_defi() },
    { t: "Les fiches", cl: "", f: () => lv_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le levier", h, b, (message || "") + " Le levier. Charlie : plus tu appuies loin du point d'appui, moins il faut de force. Devine d'abord, puis regarde. " + SECURITE, { "1": () => lv_essai(), "2": () => lv_defi(), "3": () => lv_fiches() });
}
const CV = "<canvas id='lv_cv' class='lv_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une planche posée sur un rondin, un gros caillou à gauche et une flèche de force à droite'></canvas>";
function lv_selecteurs() {
  return "<div class='lv_rg lv_cy' role='group' aria-label='Placer le point d&#39;appui'><button type='button' class='ate_b' id='lv_pm' aria-label='Point d&#39;appui plus près du caillou'>‹</button><span class='lv_val' id='lv_np' aria-live='polite'></span><button type='button' class='ate_b' id='lv_pp' aria-label='Point d&#39;appui plus loin du caillou'>›</button></div>" +
    "<div class='lv_rg lv_cy' role='group' aria-label='Placer ma main'><button type='button' class='ate_b' id='lv_qm' aria-label='Ma main plus près du point d&#39;appui'>‹</button><span class='lv_val' id='lv_nq' aria-live='polite'></span><button type='button' class='ate_b' id='lv_qp' aria-label='Ma main plus loin'>›</button></div>";
}
function lv_branche() {
  lv_g("lv_pm").addEventListener("click", () => lv_regler("p", -1)); lv_g("lv_pp").addEventListener("click", () => lv_regler("p", 1));
  lv_g("lv_qm").addEventListener("click", () => lv_regler("q", -1)); lv_g("lv_qp").addEventListener("click", () => lv_regler("q", 1));
}
// --- essai libre ---
function lv_essai() {
  const o = lv_ou(), d = lv_donnees(); if (!o || !d) return;
  lv_css(); lv_stop();
  ES = { mode: "essai", cur: { p: 2, q: 9 }, sel: { p: 2, q: 9 }, from: null, to: null, p: 0, anime: false, jeton: 0, pred: null };
  let h = "<p class='ate_p lv_intro'><b>🪨 Essayer le levier</b> : le caillou est au repère 0. Règle le point d'appui (le rondin) et l'endroit où tu appuies, puis devine.</p>" + CV;
  h += "<p class='ate_dom' id='lv_msg' role='status' aria-live='polite'>Pour l'instant : point d'appui au repère 2, main au repère 9, force " + lv_fr(lv_F(2, 9)) + " kg. Change un réglage, puis devine.</p>" + lv_selecteurs();
  h += "<p class='ate_p'><b>Avec ce nouveau réglage, ce sera…</b></p><div class='lv_rg'><button type='button' class='ate_b ate_v' id='lv_p1'>1. Plus facile</button><button type='button' class='ate_b ate_v' id='lv_p2'>2. Plus dur</button><button type='button' class='ate_b ate_v' id='lv_p3'>3. Pareil</button></div>";
  const b = [{ t: "Défi : la plus petite force", cl: "", f: () => lv_defi() }, { t: "Le levier", cl: "ate_g", f: () => lv_accueil() }];
  o.fenetre("Essayer le levier", h, b, "Essayer le levier. Règle le point d'appui et ta main, puis devine : 1 plus facile, 2 plus dur, 3 pareil. La flèche rouge est la force à fournir. " + SECURITE.split(".")[0] + ".", { "1": () => lv_pred("facile"), "2": () => lv_pred("dur"), "3": () => lv_pred("pareil") });
  lv_branche(); lv_g("lv_p1").addEventListener("click", () => lv_pred("facile")); lv_g("lv_p2").addEventListener("click", () => lv_pred("dur")); lv_g("lv_p3").addEventListener("click", () => lv_pred("pareil"));
  lv_maj();
}
function lv_pred(choix) {
  const dn = lv_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  const a = ES.cur, n = ES.sel;
  if (a.p === n.p && a.q === n.q) { lv_message("Tu n'as encore rien changé : déplace le point d'appui ou ta main (boutons ‹ et ›), puis devine."); lv_voir(); return; }
  const F0 = lv_F(a.p, a.q), F1 = lv_F(n.p, n.q);
  const vrai = Math.abs(F1 - F0) < 0.05 ? "pareil" : F1 < F0 ? "facile" : "dur";
  ES.pred = choix; ES.from = { p: a.p, q: a.q }; ES.to = { p: n.p, q: n.q };
  lv_message("Tu as deviné. Regardons la flèche de force...");
  lv_anim(() => {
    const ok = choix === vrai; dn.essais++; if (ok) dn.bons++;
    let nouveau = 0, msg = (ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ");
    msg += vrai === "pareil" ? "C'est pareil : la force reste " + lv_fr(F1) + " kg." : "La force passe de " + lv_fr(F0) + " kg à " + lv_fr(F1) + " kg : c'est " + (vrai === "facile" ? "plus facile." : "plus dur.");
    msg += " Le caillou est à " + lv_rep(n.p) + " du point d'appui, ta main à " + lv_rep(n.q - n.p) + " : " + MASSE + " × " + n.p + " = " + (MASSE * n.p) + ", et environ " + lv_fr(F1) + " × " + (n.q - n.p) + " ≈ " + (MASSE * n.p) + ". Les deux côtés s'équilibrent.";
    if (n.p === a.p && n.q > a.q) { msg += " Tu appuies plus loin du point d'appui : il faut moins de force."; if (!lv_num(dn.appui)) { dn.appui = lv_jour(); lv_donner(PIECES_VU); nouveau = PIECES_VU; } }
    else if (n.q === a.q && n.p < a.p) { msg += " Le caillou est plus près du point d'appui : il faut moins de force."; if (!lv_num(dn.pivot)) { dn.pivot = lv_jour(); lv_donner(PIECES_VU); nouveau = PIECES_VU; } }
    else if (n.p === a.p && n.q < a.q) msg += " Tu appuies plus près du point d'appui : il faut plus de force.";
    else if (n.q === a.q && n.p > a.p) msg += " Le caillou est plus loin du point d'appui : il faut plus de force.";
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + lv_trophee();
    lv_sauf(() => sauver()); lv_message(msg);
    const cv = lv_g("lv_cv"); if (cv) cv.setAttribute("aria-label", "Point d'appui au repère " + n.p + ", main au repère " + n.q + ", flèche de force : " + lv_fr(F1) + " kilogrammes");
    lv_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    lv_sauf(() => sonEffet(ok ? "soin" : "clic")); lv_voir();
  });
}
// --- le défi ---
function lv_defi() {
  const o = lv_ou(), d = lv_donnees(); if (!o || !d) return;
  lv_css(); lv_stop();
  const seuil = SEUILS[d.tour % SEUILS.length];
  ES = { mode: "defi", cur: { p: 4, q: 6 }, sel: { p: 4, q: 6 }, from: null, to: null, p: 0, anime: false, jeton: 0, seuil, fini: false };
  let h = "<p class='ate_p lv_intro'><b>🏅 Défi : la plus petite force</b> : trouve un réglage où il faut moins de " + seuil + " kg de force pour soulever le caillou (de " + MASSE + " kg). Essaie autant que tu veux, sans rien perdre.</p>" + CV;
  h += "<p class='ate_p' id='lv_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='lv_msg' role='status' aria-live='polite'>Règle le point d'appui et ta main, puis appuie sur « Essayer ce réglage ».</p>" + lv_selecteurs();
  h += "<div class='lv_rg'><button type='button' class='ate_b ate_v' id='lv_ok'>1. Essayer ce réglage</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => lv_fiches() }, { t: "Le levier", cl: "ate_g", f: () => lv_accueil() }];
  o.fenetre("Défi : la plus petite force", h, b, "Défi : la plus petite force. Trouve un réglage où il faut moins de " + seuil + " kilogrammes de force. Appuie sur 1 pour essayer le réglage.", { "1": () => lv_essayerDefi() });
  lv_branche(); lv_g("lv_ok").addEventListener("click", () => lv_essayerDefi());
  lv_maj();
}
function lv_essayerDefi() {
  const dn = lv_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  const a = ES.cur, n = ES.sel;
  if (a.p === n.p && a.q === n.q) { lv_message("Tu as déjà ce réglage : force " + lv_fr(lv_F(n.p, n.q)) + " kg. Change le point d'appui ou ta main."); lv_voir(); return; }
  ES.from = { p: a.p, q: a.q }; ES.to = { p: n.p, q: n.q };
  lv_message("Regardons la flèche de force...");
  lv_anim(() => {
    const F = lv_F(n.p, n.q), prem = dn.best === 0 || F < dn.best; if (prem) dn.best = Math.round(F * 10) / 10;
    let msg = "Force à fournir : " + lv_fr(F) + " kg (caillou à " + lv_rep(n.p) + " du point d'appui, main à " + lv_rep(n.q - n.p) + ").";
    if (F < ES.seuil) {
      ES.fini = true; msg += " Moins de " + ES.seuil + " kg : bravo ! Le plus petit possible ici serait environ " + lv_fr(lv_F(1, QMAX)) + " kg, avec le point d'appui tout près du caillou (repère 1) et la main tout au bout (repère 10).";
      if (!lv_num(dn.defi)) { dn.defi = lv_jour(); lv_donner(PIECES_DEFI); lv_sauf(() => ajouterAuJournal("J'ai soulevé un gros caillou avec très peu de force grâce à un levier, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + lv_trophee(); }
      const r = lv_g("lv_ok"); if (r) { r.textContent = "Un autre défi"; r.onclick = () => { dn.tour++; lv_sauf(() => sauver()); lv_defi(); }; r.disabled = false; }
    } else msg += " Pas encore moins de " + ES.seuil + " kg, ce n'est pas grave. Rapproche le point d'appui du caillou, et mets ta main plus loin du point d'appui.";
    lv_sauf(() => sauver()); lv_message(msg);
    lv_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    lv_sauf(() => sonEffet(ES.fini ? "soin" : "clic")); lv_voir();
  });
}

// ---------- les fiches ----------
function lv_fiches(id) {
  const o = lv_ou(), d = lv_donnees(); if (!o || !d) return;
  lv_css(); lv_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + lv_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => lv_fiches(k) }));
    b.push({ t: "Le levier", cl: "ate_g", f: () => lv_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => lv_fiches(k); });
    return o.fenetre("Les fiches du levier", h, b, "Les fiches du levier. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; lv_donner(PIECES_FICHE); lv_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + lv_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "vie" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => lv_fiches() }, { t: "Le levier", cl: "ate_g", f: () => lv_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => lv_fiches() });
}
function levierOuvrir() { lv_accueil(); }

// ---------- l'onglet « Levier » du carnet ----------
function levierHtml() {
  const d = lv_donnees();
  let h = "<div id='lv_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪨 Le levier</h3><button type='button' class='k_btn' onclick='levierEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le levier apparaît quand une partie est lancée.</p></div>";
  lv_css();
  h += "<p>À l'atelier de Charlie, une planche posée sur un rondin soulève un gros caillou : plus on appuie loin du point d'appui, moins il faut de force. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · appuyer plus loin : <b>" + (lv_num(d.appui) ? "vu" : "pas encore") + "</b> · caillou plus près du point d'appui : <b>" + (lv_num(d.pivot) ? "vu" : "pas encore") + "</b> · défi : <b>" + (lv_num(d.defi) ? "réussi" : "pas encore") + "</b>" + (d.best ? " · plus petite force trouvée : <b>" + lv_fr(d.best) + " kg</b>" : "") + " · fiches lues : <b>" + lv_nbVues(d) + " sur 4</b>" + (levierComplet(lv_partie()) ? " · 🏆 Trophée « Point d'appui »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = lv_image(); if (im && (d.essais || lv_num(d.defi))) h += "<img class='lv_im' alt='Une planche sur un rondin soulève un caillou, avec une petite flèche de force' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function levierEcouter() { lv_sauf(() => { const el = document.getElementById("lv_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "levier" }); }); }

function levierEssais() {
  return { donnees: lv_donnees, accueil: lv_accueil, essai: lv_essai, defi: lv_defi, fiches: lv_fiches, etat: () => ES, F: lv_F, html: levierHtml, pred: lv_pred, regler: lv_regler, essayer: lv_essayerDefi };
}
window.levierOuvrir = levierOuvrir; window.levierHtml = levierHtml; window.levierEcouter = levierEcouter; window.levierComplet = levierComplet; window.levierEssais = levierEssais;
lv_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("levier", "Levier", levierHtml, "village"); });
})();
