// planincline.js : LE PLAN INCLINÉ (A-FAIRE section 47, Codeur 223).
// Dans la fenêtre de l'atelier de Charlie (famille « Forces et machines », avec le levier et la poulie) : on monte une caisse d'environ 10 kg à 1 m de haut en la poussant sur une planche
//   plus ou moins longue : 2 m (pente raide), 3 m, 4 m ou 5 m (pente douce). On devine « moins / plus / pareil » (sans pénalité) pour la force, le chemin ou la descente d'une bille.
// FAITS VRAIS (on néglige les frottements : en vrai, il faut un peu plus de force) : force à fournir ≈ poids × hauteur ÷ longueur de la planche. Ici F = charge × 1 ÷ L (en kg, L en m) :
//   2 m : 5 kg, 3 m : environ 3,3 kg, 4 m : 2,5 kg, 5 m : 2 kg (pour 10 kg). Deux fois plus long : environ deux fois moins de force, mais deux fois plus de chemin (le chemin est la longueur de la planche).
//   On gagne en force et on perd en chemin, comme avec le levier (levier.js) et la poulie (poulie.js) ; la hauteur reste 1 m et aucune énergie n'est créée.
//   Une bille pleine qui roule (sans frottement ni air) de 1 m de haut met environ 0,53 s par mètre de planche (t = L × racine(14 ÷ (5 × g × h)), g = 9,81, h = 1 m ; une bille qui glisserait sans rouler irait plus vite) : 2 m 1,1 s, 3 m 1,6 s, 4 m 2,1 s, 5 m 2,7 s.
//   Sur une pente raide la bille prend de la vitesse plus vite et arrive plus tôt.
// INTERFACE (globales) : planinclineOuvrir() ; planinclineHtml() / planinclineEcouter() : onglet du carnet ; planinclineComplet(partie) : trophée ; planinclineEssais()
// DONNÉES : partie.planincline = { v, defi: jour, force: jour, chemin: jour, bille: jour, vues: { plan, gain, bille, vie : 1 }, bons, essais, tour, best }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, CHARGE = 10, HAUT = 1, KT = 0.534;   // KT : secondes par mètre de planche pour la bille (voir plus haut)
const LONG = [2, 3, 4, 5];
const PENTE = ["raide", "moyenne", "douce", "très douce"];
const SECURITE = "Ne pousse jamais seul quelque chose de lourd sur une pente et ne te mets jamais en dessous d'une charge qui monte : un adulte aide. Ici, la caisse est dessinée et rien n'est dangereux.";
const W = 330, H = 186, FOND = "#eef3f1";
const IDS_FICHES = ["plan", "gain", "bille", "vie"];
const FICHES = {
  plan: { nom: "Le plan incliné", ico: "📐",
    t: "Un plan incliné est une pente : par exemple une planche qui va du sol jusqu'en haut. Pour monter une caisse d'environ 10 kg à 1 m de haut, il faudrait la soulever tout droit, avec environ 10 kg de force. Avec une planche de 2 m, on la pousse avec environ 5 kg de force ; avec une planche de 4 m, avec environ 2,5 kg. La règle : la force est environ le poids multiplié par la hauteur et divisée par la longueur de la planche. Deux fois plus long, environ deux fois moins de force. Ici, on oublie les frottements : en vrai, il faut un peu plus de force." },
  gain: { nom: "Ce que l'on gagne, ce que l'on perd", ico: "📏",
    t: "Avec la planche de 4 m, la force est environ quatre fois plus petite que pour soulever tout droit (2,5 kg au lieu de 10 kg), mais il faut pousser la caisse sur 4 m au lieu de 1 m : quatre fois plus de chemin. On gagne en force, on perd en chemin : c'est la même histoire qu'avec le levier, où la main descend beaucoup plus que le caillou ne monte, et qu'avec la poulie mobile, où l'on tire deux fois plus de corde. Une pente douce ne fait pas monter la caisse plus haut : elle monte toujours de 1 m. Elle partage l'effort sur un plus long chemin." },
  bille: { nom: "La bille et la pente", ico: "🔵",
    t: "Lâche une bille en haut d'une planche : plus la pente est raide, plus la bille accélère vite et plus tôt elle arrive en bas. Pour une bille pleine qui roule, sans frottement ni résistance de l'air, depuis 1 m de haut, il faut environ 1 s sur une planche de 2 m et environ 2 s sur une planche de 4 m : une planche deux fois plus longue, environ deux fois plus de temps. Sur une pente très douce, la bille descend lentement ; sur une pente très raide, elle tombe presque tout droit. Les vrais temps dépendent aussi de la bille et de la planche." },
  vie: { nom: "Des pentes dans la vie", ico: "♿",
    t: "Les rampes d'accès des bâtiments aident les fauteuils roulants et les poussettes : elles sont longues et douces, pour pousser avec peu de force. Les routes de montagne font des lacets : en tournant, la route est plus longue mais sa pente est plus douce, c'est plus facile pour les voitures et les vélos. Un toboggan est une pente où l'on glisse : plus il est raide, plus on va vite, mais les habits et le frottement comptent aussi. Une vis est une pente enroulée autour d'un cylindre : à chaque tour, elle avance un petit peu, c'est ce qui l'enfonce dans le bois avec peu d'effort. Sécurité : ne pousse jamais seul quelque chose de lourd sur une pente, un adulte aide." }
};
// les défis qui tournent : charge (kg), phrase, condition (force F en kg, longueur L en m), conseil si raté
const DEFIS = [
  { charge: 10, ph: "monter la caisse en poussant avec moins de 3 kg de force", ok: (F, L) => F < 3, conseil: () => "Pour moins de force, il faut une pente plus douce : une planche plus longue." },
  { charge: 10, ph: "monter la caisse avec une planche d'au plus 3 m, en poussant avec moins de 4 kg de force", ok: (F, L) => L <= 3 && F < 4,
    conseil: (F, L) => L > 3 ? "Cette planche est trop longue : il en faut une de 3 m au plus." : "Il faut encore moins de force, mais la planche ne doit pas dépasser 3 m : choisis la plus longue qui est permise." },
  { charge: 20, ph: "monter 2 caisses ensemble (environ 20 kg) avec une planche d'au plus 4 m, en poussant avec moins de 6 kg de force", ok: (F, L) => L <= 4 && F < 6,
    conseil: (F, L) => L > 4 ? "Cette planche est trop longue : il en faut une de 4 m au plus." : "Il faut moins de force : allonge la planche, mais pas plus de 4 m." }
];

// ---------- petits outils ----------
function pi_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function pi_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function pi_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pi_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function pi_ou() { return window.atelierOutils || null; }
function pi_jour() { const a = pi_amb(); return a && pi_num(a.jour) ? Math.floor(a.jour) : 0; }
function pi_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function pi_donner(n) { const p = pi_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; pi_sauf(() => majEquipe()); pi_sauf(() => sonEffet("piece")); } }
function pi_trophee() {
  let tro = ""; const p = pi_partie();
  pi_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) pi_sauf(() => sauver());
  return tro;
}
function pi_fr(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
function pi_L(k) { return LONG[k]; }                                  // longueur de la planche (m) du rang k
function pi_F(k, charge) { return (charge || CHARGE) * HAUT / LONG[k]; }   // force (kg) : poids x hauteur / longueur
function pi_C(k) { return LONG[k]; }                                  // chemin à pousser (m) = longueur de la planche
function pi_T(k) { return KT * LONG[k]; }                             // durée de descente de la bille (s)
function pi_donnees() {
  const p = pi_partie(); if (!p) return null;
  let d = p.planincline;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.planincline = {};
  d.v = 1;
  ["defi", "force", "chemin", "bille"].forEach(k => { if (!(pi_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = pi_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = pi_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = pi_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  d.best = pi_num(d.best) && d.best > 0 ? Math.min(999, Math.round(d.best * 10) / 10) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function pi_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function planinclineComplet(p) { try { const d = p && p.planincline; return !!d && ["defi", "force", "chemin", "bille"].every(k => pi_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function pi_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "left"; ctx.fillText(txt, x, y); ctx.restore(); }
function pi_geom(L) { const hp = 56, x0 = 46, gy = 118, hz = Math.sqrt(L * L - HAUT * HAUT) * hp; return { hp, x0, gy, xt: x0 + hz, th: Math.asin(HAUT / L) }; }
function pi_pente(ctx, g) {
  ctx.fillStyle = "#cfd9b5"; ctx.fillRect(0, g.gy, W, 12); ctx.fillStyle = "#a9b88a"; ctx.fillRect(0, g.gy, W, 3);
  ctx.save(); ctx.fillStyle = "#e0cba3"; ctx.strokeStyle = "#7a5a2a"; ctx.lineWidth = 1.5; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(g.x0, g.gy); ctx.lineTo(g.xt, g.gy - g.hp); ctx.lineTo(W - 4, g.gy - g.hp); ctx.lineTo(W - 4, g.gy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(g.x0, g.gy); ctx.lineTo(g.xt, g.gy - g.hp); ctx.stroke();
  ctx.strokeStyle = "#b8864f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(g.x0, g.gy); ctx.lineTo(g.xt, g.gy - g.hp); ctx.stroke();
  // la hauteur de 1 m
  ctx.strokeStyle = "#2a62c0"; ctx.fillStyle = "#2a62c0"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(10, g.gy); ctx.lineTo(10, g.gy - g.hp); ctx.moveTo(10, g.gy - g.hp); ctx.lineTo(g.xt, g.gy - g.hp); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(10, g.gy - g.hp - 1); ctx.lineTo(6, g.gy - g.hp + 7); ctx.lineTo(14, g.gy - g.hp + 7); ctx.closePath(); ctx.fill(); ctx.restore();
  pi_txt(ctx, HAUT + " m", 16, g.gy - g.hp / 2 + 4, 12, "#2a62c0", "left");
}
function pi_caisses(ctx, gros) {   // dessinées dans le repère de la planche (le bas de la caisse sur la ligne y = -3)
  const n = gros ? 2 : 1, w = 22, h = 15;
  for (let i = 0; i < n; i++) {
    const y = -3 - h * (i + 1);
    ctx.save(); ctx.fillStyle = i ? "#d49a52" : "#c98a3d"; ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 1.5; ctx.fillRect(-w / 2, y, w, h); ctx.strokeRect(-w / 2, y, w, h);
    ctx.beginPath(); ctx.moveTo(-w / 2, y + 5); ctx.lineTo(w / 2, y + 5); ctx.stroke(); ctx.restore();
  }
}
function pi_fleche(ctx, x0, x1, y, coul, ep) {   // flèche horizontale (dans le repère de la planche), pointe en x1
  ctx.save(); ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = ep; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 7, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1 - 9, y - 6); ctx.lineTo(x1 - 9, y + 6); ctx.lineTo(x1, y); ctx.closePath(); ctx.fill(); ctx.restore();
}
// S : { L (longueur de la planche, m), t (0 à 1 : avancée de la caisse ou de la bille), charge, sel (longueur à essayer ou null), bille (booléen) }
function pi_scene(ctx, S) {
  const L = S.L, g = pi_geom(L), t = Math.max(0, Math.min(1, S.t)), F = S.charge * HAUT / L, gros = S.charge > CHARGE;
  pi_pente(ctx, g);
  const dx = g.xt - g.x0, dy = -g.hp;
  if (S.bille) {
    const f = 0.94 - 0.88 * t, r = 7;   // 0 : en bas de la planche ; la bille part du haut
    ctx.save(); ctx.translate(g.x0 + dx * f, g.gy + dy * f); ctx.rotate(-g.th);
    ctx.fillStyle = "#3f78b8"; ctx.strokeStyle = "#1c3a5c"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -3 - r, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#cfe3f7"; ctx.beginPath(); ctx.arc(-2, -3 - r - 2, 2.2, 0, 7); ctx.fill(); ctx.restore();
    const el = pi_T(LONG.indexOf(L)) * Math.sqrt(t);
    pi_txt(ctx, "descente : " + pi_fr(el) + " s", 8, 148, 14, "#1c4a8a");
    pi_txt(ctx, "planche : " + L + " m (pente " + PENTE[LONG.indexOf(L)] + ")", 8, 163, 13, "#2a3a48");
    pi_txt(ctx, "bille pleine qui roule, sans frottement", 8, 178, 12, "#4a3a22");
  } else {
    const f = 0.1 + 0.9 * t;
    ctx.save(); ctx.translate(g.x0 + dx * f, g.gy + dy * f); ctx.rotate(-g.th);
    pi_caisses(ctx, gros);
    pi_fleche(ctx, -12, -12 + 3 * F + 8, -3 - 15 * (gros ? 2 : 1) - 8, "#c0392b", 4.5);
    ctx.restore();
    pi_txt(ctx, "force : environ " + pi_fr(F) + " kg", 8, 148, 14, "#a02a1d");
    pi_txt(ctx, S.charge + " × " + HAUT + " ÷ " + L, 196, 148, 12, "#7a5a5a");
    pi_txt(ctx, "planche : " + L + " m · chemin parcouru : " + pi_fr(L * t) + " m", 8, 163, 13, "#2a3a48");
    pi_txt(ctx, (gros ? "2 caisses : environ " + S.charge + " kg" : "caisse : environ " + S.charge + " kg") + ", à monter de " + HAUT + " m", 8, 178, 12, "#4a3a22");
  }
  if (S.sel != null && S.sel !== L) { pi_txt(ctx, "à essayer :", W - 8, 16, 12, "#2a62c0", "right"); pi_txt(ctx, "planche de " + S.sel + " m ?", W - 8, 30, 12, "#2a62c0", "right"); }
}
function pi_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); pi_scene(ctx, S); }
const IMG = {};
function pi_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = pi_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; pi_peindre(cv, { L: 4, t: 1, charge: CHARGE, sel: null, bille: false }); return cv.toDataURL("image/png"); }) || "";
}
function pi_css() {
  if (document.getElementById("pi_css")) return;
  const s = document.createElement("style"); s.id = "pi_css";
  s.textContent = ".pi_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #5a8a6a;background:" + FOND + "}" +
    "@media (max-height:450px){.pi_intro{display:none}.pi_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/186}}" +
    ".pi_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #5a8a6a}" +
    ".pi_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.pi_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".pi_cy{flex-wrap:nowrap}.pi_cy .pi_val{flex:1 1 0;min-width:0;max-width:17em}.pi_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "defi", cur: rang dessiné, sel: rang choisi, to, t (avancée au repos), p, anime, jeton, sujet ("force" | "chemin" | "bille"), charge, dur, ... }
let JET = 0;
function pi_g(id) { return document.getElementById(id); }
function pi_stop() { JET++; if (ES) ES.anime = false; }
function pi_message(t) { const m = pi_g("pi_msg"); if (m) m.textContent = t; }
function pi_voir() { pi_sauf(() => { const c = pi_g(innerHeight > 450 ? "pi_cv" : "pi_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function pi_bille() { return !!ES && ES.mode === "essai" && ES.sujet === "bille"; }
function pi_repeindre() {
  const cv = pi_g("pi_cv"); if (!cv || !ES) return;
  pi_sauf(() => {
    const S = { L: pi_L(ES.cur), t: ES.t, charge: ES.charge, sel: ES.anime || ES.sel === ES.cur ? null : pi_L(ES.sel), bille: pi_bille() };
    if (ES.anime) { S.L = pi_L(ES.to); S.t = pi_bille() ? ES.p * ES.p : (ES.p < 0.5 ? 2 * ES.p * ES.p : 1 - Math.pow(-2 * ES.p + 2, 2) / 2); }
    pi_peindre(cv, S);
  });
}
function pi_fin() { ES.p = 1; ES.anime = false; ES.cur = ES.to; ES.t = 1; }
function pi_anim(fin) {
  const jeton = ++JET; ES.jeton = jeton;
  if (pi_reduit()) { pi_fin(); pi_repeindre(); fin(); pi_maj(); return; }
  ES.anime = true; ES.p = 0; pi_maj();
  const dur = pi_bille() ? Math.max(700, pi_T(ES.to) * 1000) : 2200, t0 = performance.now();   // la bille descend en temps réel
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !pi_g("pi_cv")) return;
    const s = (now - t0) / dur;
    if (s >= 1) { pi_fin(); pi_repeindre(); fin(); pi_maj(); return; }
    ES.p = s; pi_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
const LIBS = { force: ["1. Moins de force", "2. Plus de force", "3. Pareil"], chemin: ["1. Moins de chemin", "2. Plus de chemin", "3. Pareil"], bille: ["1. Plus vite", "2. Moins vite", "3. Pareil"] };
const SUJETS = { force: "la force", chemin: "le chemin à pousser", bille: "la descente de la bille" };
const QUEST = { force: "Avec cette autre planche, la force sera…", chemin: "Avec cette autre planche, le chemin à pousser sera…", bille: "Avec cette autre planche, la bille descendra…" };
function pi_maj() {
  if (!ES) return;
  const a = pi_g("pi_nm"); if (a) a.textContent = "Planche " + (ES.sel + 1) + " sur " + LONG.length + " : " + pi_L(ES.sel) + " m, pente " + PENTE[ES.sel];
  ["pi_mm", "pi_mp", "pi_p1", "pi_p2", "pi_p3", "pi_ok", "pi_sj"].forEach(i => { const e = pi_g(i); if (e) e.disabled = !!ES.anime; });
  if (ES.mode === "essai") {
    ["pi_p1", "pi_p2", "pi_p3"].forEach((i, n) => { const e = pi_g(i); if (e) e.textContent = LIBS[ES.sujet][n]; });
    const s = pi_g("pi_sj"); if (s) s.textContent = "Je devine : " + SUJETS[ES.sujet] + " (changer)";
    const q = pi_g("pi_q"); if (q) q.textContent = QUEST[ES.sujet];
  }
  if (ES.mode === "defi") {
    const t = pi_g("pi_best");
    if (t) t.textContent = "Dernier essai : planche de " + pi_L(ES.cur) + " m, force environ " + pi_fr(pi_F(ES.cur, ES.charge)) + " kg" + (ES.fini ? " · réussi !" : "");
  }
  pi_repeindre();
}
function pi_regler(sens) {
  if (!ES || ES.anime) return;
  ES.sel = Math.max(0, Math.min(LONG.length - 1, ES.sel + sens)); pi_maj();
  if (ES.mode === "essai") pi_message("Tu as changé de planche (« à essayer » en bleu). Devine, puis regarde.");
  else pi_message("Choisis une planche, puis appuie sur « Essayer cette planche ».");
}
function pi_accueil(message) {
  const o = pi_ou(), d = pi_donnees(); if (!o || !d) return;
  pi_css(); pi_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Pour monter une caisse d'environ 10 kg à 1 m de haut, une planche aide beaucoup. Devine d'abord, puis regarde la flèche de force et le chemin à pousser. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>📐</span><div><b>Essayer les planches</b><div class='ate_s'>Planche courte (pente raide) ou longue (pente douce) : moins de force ? plus de chemin ? une bille plus vite ? (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : la planche qu'il faut</b> " + (pi_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Monte la caisse avec la bonne planche.</div></div></div>";
  h += "<p class='ate_p'>Force : <b>" + (pi_num(d.force) ? "vue" : "pas encore") + "</b> · chemin : <b>" + (pi_num(d.chemin) ? "vu" : "pas encore") + "</b> · bille : <b>" + (pi_num(d.bille) ? "vue" : "pas encore") + "</b> · défi : <b>" + (pi_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + pi_nbVues(d) + " sur 4</b>" + (planinclineComplet(pi_partie()) ? " · 🏆 Trophée « Plan incliné »" : "") + "</p>";
  const b = [
    { t: "Essayer les planches", cl: "ate_v", f: () => pi_essai() },
    { t: "Défi : la planche qu'il faut", cl: pi_num(d.defi) ? "" : "ate_v", f: () => pi_defi() },
    { t: "Les fiches", cl: "", f: () => pi_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le plan incliné", h, b, (message || "") + " Le plan incliné. Charlie : une planche longue demande moins de force, mais il faut pousser plus loin. Devine d'abord, puis regarde. " + SECURITE, { "1": () => pi_essai(), "2": () => pi_defi(), "3": () => pi_fiches() });
}
const CV = "<canvas id='pi_cv' class='pi_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Une caisse d&#39;environ 10 kilogrammes sur une planche inclinée qui monte de 1 mètre, avec une flèche de force'></canvas>";
function pi_selecteur() {
  return "<div class='pi_rg pi_cy' role='group' aria-label='Choisir la planche'><button type='button' class='ate_b' id='pi_mm' aria-label='Planche plus courte'>‹</button><span class='pi_val' id='pi_nm' aria-live='polite'></span><button type='button' class='ate_b' id='pi_mp' aria-label='Planche plus longue'>›</button></div>";
}
function pi_branche() { pi_g("pi_mm").addEventListener("click", () => pi_regler(-1)); pi_g("pi_mp").addEventListener("click", () => pi_regler(1)); }
function pi_cvAria(k, charge) {
  const cv = pi_g("pi_cv"); if (!cv) return;
  cv.setAttribute("aria-label", "Planche de " + pi_L(k) + " mètres : force environ " + pi_fr(pi_F(k, charge)) + " kilogrammes, chemin à pousser " + pi_fr(pi_C(k)) + " mètres pour monter de " + HAUT + " mètre");
}
// --- essai libre ---
function pi_essai() {
  const o = pi_ou(), d = pi_donnees(); if (!o || !d) return;
  pi_css(); pi_stop();
  ES = { mode: "essai", cur: 0, sel: 0, t: 0, to: 0, p: 0, anime: false, jeton: 0, pred: null, sujet: "force", charge: CHARGE };
  let h = "<p class='ate_p pi_intro'><b>📐 Essayer les planches</b> : monte la caisse de " + HAUT + " m avec des planches de 2, 3, 4 ou 5 m. Pour l'instant, la planche fait 2 m.</p>" + CV;
  h += "<p class='ate_dom' id='pi_msg' role='status' aria-live='polite'>Pour l'instant : planche de " + pi_L(0) + " m, force environ " + pi_fr(pi_F(0)) + " kg. Change de planche avec les flèches, puis devine.</p>" + pi_selecteur();
  h += "<div class='pi_rg'><button type='button' class='ate_b' id='pi_sj'></button></div><p class='ate_p'><b id='pi_q'></b></p><div class='pi_rg'><button type='button' class='ate_b ate_v' id='pi_p1'></button><button type='button' class='ate_b ate_v' id='pi_p2'></button><button type='button' class='ate_b ate_v' id='pi_p3'></button></div>";
  const b = [{ t: "Défi : la planche qu'il faut", cl: "", f: () => pi_defi() }, { t: "Le plan incliné", cl: "ate_g", f: () => pi_accueil() }];
  o.fenetre("Essayer les planches", h, b, "Essayer les planches. Choisis une planche, puis devine : 1 moins, 2 plus, 3 pareil. La flèche rouge est la force à fournir. " + SECURITE.split(".")[0] + ".", { "1": () => pi_pred(0), "2": () => pi_pred(1), "3": () => pi_pred(2) });
  pi_branche();
  pi_g("pi_p1").addEventListener("click", () => pi_pred(0)); pi_g("pi_p2").addEventListener("click", () => pi_pred(1)); pi_g("pi_p3").addEventListener("click", () => pi_pred(2));
  pi_g("pi_sj").addEventListener("click", () => {
    if (!ES || ES.anime) return;
    ES.sujet = ES.sujet === "force" ? "chemin" : ES.sujet === "chemin" ? "bille" : "force"; pi_maj();
    pi_message(ES.sujet === "force" ? "Tu devines maintenant la force à fournir." : ES.sujet === "chemin" ? "Tu devines maintenant le chemin qu'il faut pousser." : "Tu devines maintenant la descente d'une bille lâchée en haut de la planche.");
  });
  pi_maj();
}
function pi_compare(a, b) { return Math.abs(b - a) < 0.05 ? 2 : b < a ? 0 : 1; }   // 0 : moins, 1 : plus, 2 : pareil
function pi_explique(a, b, sujet) {   // a, b : rangs des planches
  if (a === b) return "";
  const La = pi_L(a), Lb = pi_L(b), Fa = pi_F(a), Fb = pi_F(b);
  if (sujet === "bille") {
    const rb = Lb < La ? "raide" : "douce";
    return " Sur la planche de " + Lb + " m (pente plus " + rb + " que celle de " + La + " m), la bille met environ " + pi_fr(pi_T(b)) + " s, contre environ " + pi_fr(pi_T(a)) + " s sur celle de " + La + " m. Plus la pente est raide, plus la bille descend vite.";
  }
  let m = " Longueur de la planche : " + Lb + " m, donc la force est environ " + CHARGE + " × " + HAUT + " ÷ " + Lb + ", soit " + pi_fr(Fb) + " kg (au lieu de " + pi_fr(Fa) + " kg).";
  if (Lb === 2 * La) m += " La planche est deux fois plus longue : environ deux fois moins de force, mais deux fois plus de chemin (" + La + " m, puis " + Lb + " m).";
  else if (La === 2 * Lb) m += " La planche est deux fois plus courte : environ deux fois plus de force, mais deux fois moins de chemin (" + La + " m, puis " + Lb + " m).";
  else m += Lb > La ? " Planche plus longue : moins de force, mais plus de chemin (" + pi_fr(Lb) + " m au lieu de " + pi_fr(La) + " m)." : " Planche plus courte : plus de force, mais moins de chemin (" + pi_fr(Lb) + " m au lieu de " + pi_fr(La) + " m).";
  return m + " On gagne en force et on perd en chemin, comme avec le levier et la poulie.";
}
function pi_pred(choix) {
  const dn = pi_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  const a = ES.cur, b = ES.sel;
  if (a === b) { pi_message("Tu n'as encore rien changé : choisis une autre planche (boutons ‹ et ›), puis devine."); pi_voir(); return; }
  const sujet = ES.sujet;
  const vrai = pi_compare(sujet === "force" ? pi_F(a) : sujet === "chemin" ? pi_C(a) : pi_T(a), sujet === "force" ? pi_F(b) : sujet === "chemin" ? pi_C(b) : pi_T(b));
  ES.pred = choix; ES.to = b;
  pi_message("Tu as deviné. Regardons...");
  pi_anim(() => {
    const ok = choix === vrai; dn.essais++; if (ok) dn.bons++;
    const Fa = pi_F(a), Fb = pi_F(b), Ca = pi_C(a), Cb = pi_C(b);
    let nouveau = 0, msg = ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ";
    if (sujet === "force") msg += vrai === 2 ? "La force reste environ " + pi_fr(Fb) + " kg." : "La force passe d'environ " + pi_fr(Fa) + " kg à environ " + pi_fr(Fb) + " kg : " + (vrai === 0 ? "moins de force." : "plus de force.");
    else if (sujet === "chemin") msg += vrai === 2 ? "Le chemin reste " + pi_fr(Cb) + " m." : "Le chemin à pousser passe de " + pi_fr(Ca) + " m à " + pi_fr(Cb) + " m : " + (vrai === 0 ? "moins de chemin." : "plus de chemin.");
    else msg += vrai === 0 ? "La bille descend plus vite." : "La bille descend moins vite.";
    msg += pi_explique(a, b, sujet);
    const gain = k => { if (!pi_num(dn[k])) { dn[k] = pi_jour(); pi_donner(PIECES_VU); nouveau += PIECES_VU; } };
    gain(sujet);
    const reste = ["force", "chemin", "bille"].filter(k => !pi_num(dn[k]));
    if (reste.length) msg += " Essaie aussi de deviner " + reste.map(k => SUJETS[k]).join(" ou ") + " (bouton « Je devine »).";
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + pi_trophee();
    pi_sauf(() => sauver()); pi_message(msg); pi_cvAria(b, ES.charge);
    pi_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    pi_sauf(() => sonEffet(ok ? "soin" : "clic")); pi_voir();
  });
}
// --- le défi ---
function pi_defi() {
  const o = pi_ou(), d = pi_donnees(); if (!o || !d) return;
  pi_css(); pi_stop();
  const df = DEFIS[d.tour % DEFIS.length];
  ES = { mode: "defi", cur: 0, sel: 0, t: 0, to: 0, p: 0, anime: false, jeton: 0, fini: false, charge: df.charge, df, sujet: "force" };
  let h = "<p class='ate_p pi_intro'><b>🏅 Défi : la planche qu'il faut</b> : trouve une planche pour " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre.</p>" + CV;
  h += "<p class='ate_p' id='pi_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='pi_msg' role='status' aria-live='polite'>Choisis une planche, puis appuie sur « Essayer cette planche ».</p>" + pi_selecteur();
  h += "<div class='pi_rg'><button type='button' class='ate_b ate_v' id='pi_ok'>1. Essayer cette planche</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => pi_fiches() }, { t: "Le plan incliné", cl: "ate_g", f: () => pi_accueil() }];
  o.fenetre("Défi : la planche qu'il faut", h, b, "Défi : trouve une planche pour " + df.ph + ". Appuie sur 1 pour essayer la planche.", { "1": () => pi_essayerDefi() });
  pi_branche(); pi_g("pi_ok").addEventListener("click", () => pi_essayerDefi());
  pi_maj();
}
function pi_essayerDefi() {
  const dn = pi_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  const b = ES.sel, df = ES.df;
  ES.to = b;
  pi_message("Regardons monter la caisse...");
  pi_anim(() => {
    const F = pi_F(b, ES.charge), L = pi_L(b), prem = dn.best === 0 || F < dn.best; if (prem) dn.best = Math.round(F * 10) / 10;
    let msg = "Planche de " + L + " m : force environ " + pi_fr(F) + " kg, chemin à pousser " + pi_fr(pi_C(b)) + " m pour monter de " + HAUT + " m.";
    if (df.ok(F, L)) {
      ES.fini = true; msg += " Réussi : tu as trouvé comment " + df.ph + " !";
      if (!pi_num(dn.defi)) { dn.defi = pi_jour(); pi_donner(PIECES_DEFI); pi_sauf(() => ajouterAuJournal("J'ai monté une caisse avec très peu de force grâce à une planche bien choisie, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + pi_trophee(); }
      const r = pi_g("pi_ok"); if (r) { r.textContent = "Un autre défi"; r.onclick = () => { dn.tour++; pi_sauf(() => sauver()); pi_defi(); }; r.disabled = false; }
    } else msg += " Pas encore, ce n'est pas grave. " + df.conseil(F, L);
    pi_sauf(() => sauver()); pi_message(msg); pi_cvAria(b, ES.charge);
    pi_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    pi_sauf(() => sonEffet(ES.fini ? "soin" : "clic")); pi_voir();
  });
}

// ---------- les fiches ----------
function pi_fiches(id) {
  const o = pi_ou(), d = pi_donnees(); if (!o || !d) return;
  pi_css(); pi_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + pi_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => pi_fiches(k) }));
    b.push({ t: "Le plan incliné", cl: "ate_g", f: () => pi_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => pi_fiches(k); });
    return o.fenetre("Les fiches du plan incliné", h, b, "Les fiches du plan incliné. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; pi_donner(PIECES_FICHE); pi_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + pi_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "vie" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => pi_fiches() }];
  if (id === "gain" && typeof levierOuvrir === "function") b.push({ t: "Voir le levier", cl: "", f: () => levierOuvrir() });
  if (id === "gain" && typeof poulieOuvrir === "function") b.push({ t: "Voir la poulie", cl: "", f: () => poulieOuvrir() });
  b.push({ t: "Le plan incliné", cl: "ate_g", f: () => pi_accueil() });
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => pi_fiches() });
}
function planinclineOuvrir() { pi_accueil(); }

// ---------- l'onglet « Plan incliné » du carnet ----------
function planinclineHtml() {
  const d = pi_donnees();
  let h = "<div id='pi_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>📐 Le plan incliné</h3><button type='button' class='k_btn' onclick='planinclineEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le plan incliné apparaît quand une partie est lancée.</p></div>";
  pi_css();
  h += "<p>À l'atelier de Charlie, on monte une caisse d'environ 10 kg à 1 m de haut avec une planche : environ 5 kg de force avec 2 m de planche, 3,3 kg avec 3 m, 2,5 kg avec 4 m, 2 kg avec 5 m. Deux fois plus long, environ deux fois moins de force, mais deux fois plus de chemin : on gagne en force et on perd en chemin, comme avec le levier et la poulie. Une bille descend plus vite sur une pente raide. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · force : <b>" + (pi_num(d.force) ? "vue" : "pas encore") + "</b> · chemin : <b>" + (pi_num(d.chemin) ? "vu" : "pas encore") + "</b> · bille : <b>" + (pi_num(d.bille) ? "vue" : "pas encore") + "</b> · défi : <b>" + (pi_num(d.defi) ? "réussi" : "pas encore") + "</b>" + (d.best ? " · plus petite force trouvée : <b>environ " + pi_fr(d.best) + " kg</b>" : "") + " · fiches lues : <b>" + pi_nbVues(d) + " sur 4</b>" + (planinclineComplet(pi_partie()) ? " · 🏆 Trophée « Plan incliné »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = pi_image(); if (im && (d.essais || pi_num(d.defi))) h += "<img class='pi_im' alt='Une caisse sur une planche de 4 mètres qui monte de 1 mètre, avec une petite flèche de force' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function planinclineEcouter() { pi_sauf(() => { const el = document.getElementById("pi_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "planincline" }); }); }

function planinclineEssais() {
  return { donnees: pi_donnees, accueil: pi_accueil, essai: pi_essai, defi: pi_defi, fiches: pi_fiches, etat: () => ES, F: pi_F, C: pi_C, T: pi_T, LONG, html: planinclineHtml, pred: pi_pred, regler: pi_regler, essayer: pi_essayerDefi };
}
window.planinclineOuvrir = planinclineOuvrir; window.planinclineHtml = planinclineHtml; window.planinclineEcouter = planinclineEcouter; window.planinclineComplet = planinclineComplet; window.planinclineEssais = planinclineEssais;
pi_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("planincline", "Plan incliné", planinclineHtml, "village"); });
})();
