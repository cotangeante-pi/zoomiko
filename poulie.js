// poulie.js : LA POULIE (A-FAIRE section 47, Codeur 218).
// Dans la fenêtre de l'atelier de Charlie (famille « Forces et machines ») : on remonte un seau d'environ 10 kg de 2 m, avec trois montages :
//   1. à la main (on tire le seau vers le haut avec une corde), 2. une poulie fixe (accrochée en haut : on tire vers le bas), 3. une poulie fixe + une poulie mobile (accrochée au seau).
// FAITS VRAIS (on néglige le poids de la poulie et les frottements : on dit « environ ») : la poulie fixe seule ne change pas la force (environ 10 kg pour un seau de 10 kg),
//   mais on tire vers le bas, c'est plus pratique. Avec une poulie mobile, le seau est porté par DEUX brins de corde : chacun en porte la moitié, il faut environ 5 kg de force ;
//   en échange il faut tirer deux fois plus de corde (4 m pour monter de 2 m). On gagne en force et on perd en longueur, comme avec le levier (levier.js). Aucune énergie n'est créée.
// INTERFACE (globales) : poulieOuvrir() ; poulieHtml() / poulieEcouter() : onglet du carnet ; poulieComplet(partie) : trophée ; poulieEssais()
// DONNÉES : partie.poulie = { v, defi: jour, fixe: jour, mobile: jour, corde: jour, vues: { poulie, mobile, gain, vie : 1 }, bons, essais, tour, best }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2, CHARGE = 10, RISE = 2;
const DEMULT = [1, 1, 2];   // nombre de brins qui portent la charge (le montage 0 : la main seule)
const NOMS = ["À la main", "Poulie fixe", "Poulie fixe + poulie mobile"], COURTS = ["à la main", "poulie fixe", "fixe + mobile"];
const SECURITE = "Ne te penche jamais au-dessus d'un puits et ne passe jamais sous une charge suspendue. Pour hisser quelque chose de lourd, un adulte aide. Ici, le seau est dessiné et rien n'est dangereux.";
const W = 330, H = 186, FOND = "#eef3f6";
const IDS_FICHES = ["poulie", "mobile", "gain", "vie"];
const FICHES = {
  poulie: { nom: "La poulie fixe", ico: "🪢",
    t: "Une poulie est une petite roue avec une rainure où passe une corde. Une poulie fixe est accrochée en haut et elle ne bouge pas : la corde passe dessus. D'un côté, le seau pend ; de l'autre, on tire la corde vers le bas. La poulie fixe ne rend pas le seau plus léger : pour un seau d'environ 10 kg, il faut environ 10 kg de force, comme sans poulie. Mais tirer vers le bas est bien plus pratique que soulever vers le haut, car on peut s'aider de son poids. La poulie change la direction de la force, pas sa grandeur." },
  mobile: { nom: "La poulie mobile", ico: "⚙️",
    t: "Une poulie mobile est accrochée au seau : elle monte avec lui. Un bout de la corde est attaché en haut, la corde descend sous la poulie mobile, remonte, passe sur la poulie fixe et on tire. Le seau est alors porté par deux brins de corde, et chaque brin en porte la moitié. Pour un seau d'environ 10 kg, il faut donc environ 5 kg de force. On dit « environ », car on oublie ici le poids de la poulie et les frottements de la corde. Avec cette poulie mobile, on a deux fois moins de force à fournir." },
  gain: { nom: "Ce que l'on gagne, ce que l'on perd", ico: "📏",
    t: "Avec la poulie mobile, il faut deux fois moins de force, mais il faut tirer deux fois plus de corde : pour monter le seau de 2 m, on tire 4 m de corde. Les deux brins qui portent le seau doivent chacun raccourcir de 2 m. On gagne en force, on perd en longueur : c'est la même histoire qu'avec le levier, où la main descend beaucoup plus que le caillou ne monte. Une poulie n'invente pas de force pour rien : elle partage l'effort autrement, et il faut tirer plus longtemps." },
  vie: { nom: "Des poulies dans la vie", ico: "⛵",
    t: "Certains puits ont une poulie ou un treuil pour remonter le seau. Les grues de chantier hissent les charges avec des câbles et des poulies. Sur un voilier, des poulies et des cordes servent à hisser les voiles et à les régler. Un store ou un rideau à cordon glisse grâce à de petites poulies. Au sommet d'un mât de drapeau, une poulie permet de monter et de descendre le drapeau avec une corde. Sécurité : ne te penche jamais au-dessus d'un puits et ne passe jamais sous une charge suspendue." }
};
// les défis qui tournent : charge (kg), phrase, condition (force F en kg, corde C en m, montage m), conseil si raté
const DEFIS = [
  { charge: 10, ph: "monter le seau avec moins de 10 kg de force", ok: (F, C, m) => F < 10, conseil: "Il faut moins que le poids du seau. Pense à la poulie qui monte avec le seau : deux brins de corde le portent." },
  { charge: 10, ph: "monter le seau en tirant vers le bas, avec seulement 2 m de corde (pas plus)", ok: (F, C, m) => m === 1, conseil: "Pour tirer vers le bas, il faut une poulie fixe. Et pour tirer peu de corde, mieux vaut ne pas ajouter de poulie mobile.", conseil2: "Avec la poulie mobile, il faut tirer 4 m de corde, pas 2 m. Essaie la poulie fixe seule." },
  { charge: 20, ph: "monter les 2 seaux ensemble (environ 20 kg) avec moins de 15 kg de force", ok: (F, C, m) => F < 15, conseil: "Deux brins de corde portent la moitié chacun : essaie la poulie mobile." }
];

// ---------- petits outils ----------
function po_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function po_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function po_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function po_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function po_ou() { return window.atelierOutils || null; }
function po_jour() { const a = po_amb(); return a && po_num(a.jour) ? Math.floor(a.jour) : 0; }
function po_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function po_donner(n) { const p = po_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; po_sauf(() => majEquipe()); po_sauf(() => sonEffet("piece")); } }
function po_trophee() {
  let tro = ""; const p = po_partie();
  po_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) po_sauf(() => sauver());
  return tro;
}
function po_fr(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
function po_F(m, charge) { return (charge || CHARGE) / DEMULT[m]; }
function po_C(m) { return RISE * DEMULT[m]; }
function po_donnees() {
  const p = po_partie(); if (!p) return null;
  let d = p.poulie;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.poulie = {};
  d.v = 1;
  ["defi", "fixe", "mobile", "corde"].forEach(k => { if (!(po_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = po_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = po_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = po_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  d.best = po_num(d.best) && d.best > 0 ? Math.min(999, Math.round(d.best * 10) / 10) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function po_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function poulieComplet(p) { try { const d = p && p.poulie; return !!d && ["defi", "fixe", "mobile", "corde"].every(k => po_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function po_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#3a2a1a"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function po_fleche(ctx, x, y0, y1, coul, ep) {   // flèche de (x,y0) vers (x,y1), pointe en y1
  const s = y1 > y0 ? 1 : -1;
  ctx.save(); ctx.strokeStyle = coul; ctx.fillStyle = coul; ctx.lineWidth = ep; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 - 7 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, y1 - 9 * s); ctx.lineTo(x + 7, y1 - 9 * s); ctx.lineTo(x, y1); ctx.closePath(); ctx.fill(); ctx.restore();
}
function po_poulie(ctx, x, y, r) {
  ctx.save(); ctx.fillStyle = "#aab4bc"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#4a555e"; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); ctx.restore();
}
function po_seau(ctx, cx, top, gros) {
  const w = gros ? 20 : 14;
  ctx.save(); ctx.fillStyle = "#5b7d99"; ctx.strokeStyle = "#2a3a48"; ctx.lineWidth = 2; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(cx - w, top); ctx.lineTo(cx + w, top); ctx.lineTo(cx + w - 4, top + 26); ctx.lineTo(cx - w + 4, top + 26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#2a3a48"; ctx.beginPath(); ctx.arc(cx, top, w - 2, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = "#9cc7e6"; ctx.fillRect(cx - w + 2, top + 3, 2 * w - 4, 4);
  ctx.restore();
}
function po_main(ctx, x, y) { ctx.save(); ctx.fillStyle = "#f1c27d"; ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
// S : { m (montage 0 à 2), t (0 = seau en bas, 1 = seau monté de 2 m), charge, sel }
function po_scene(ctx, S) {
  const gy = 160, t = Math.max(0, Math.min(1, S.t)), m = S.m, gros = S.charge > CHARGE, F = po_F(m, S.charge);
  ctx.fillStyle = "#cfd9b5"; ctx.fillRect(0, gy, W, H - gy);
  ctx.fillStyle = "#a9b88a"; ctx.fillRect(0, gy, W, 3);
  // la potence : un poteau et une poutre
  ctx.save(); ctx.fillStyle = "#b8864f"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5;
  ctx.fillRect(20, 4, 9, gy - 4); ctx.strokeRect(20, 4, 9, gy - 4); ctx.fillRect(20, 4, 188, 8); ctx.strokeRect(20, 4, 188, 8);
  ctx.beginPath(); ctx.moveTo(29, 50); ctx.lineTo(70, 12); ctx.lineTo(80, 12); ctx.lineTo(29, 62); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  const top = 120 - 40 * t, hdl = top - 9;   // le haut du seau et son anse
  ctx.save(); ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  let hx, hy, fy0, fy1, sens;
  if (m === 0) {
    const bx = 160; hx = bx; hy = hdl - 22;
    ctx.beginPath(); ctx.moveTo(bx, hdl); ctx.lineTo(bx, hy); ctx.stroke(); ctx.restore();
    po_seau(ctx, bx, top, gros); po_main(ctx, hx, hy);
    sens = -1; fy0 = hy; fy1 = hy - 3 * F; hx = hx + 20;
  } else if (m === 1) {
    const px = 170, py = 30, r = 10; hx = px + r; hy = 44 + 40 * t;
    ctx.beginPath(); ctx.moveTo(px - r, hdl); ctx.lineTo(px - r, py); ctx.arc(px, py, r, Math.PI, 0); ctx.lineTo(px + r, hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, 12); ctx.lineTo(px, py - r); ctx.stroke(); ctx.restore();
    po_poulie(ctx, px, py, r); po_seau(ctx, px - r, top, gros); po_main(ctx, hx, hy);
    sens = 1; fy0 = hy + 8; fy1 = fy0 + 3 * F;
  } else {
    const fx = 150, fy = 30, r = 9, mx = 130, my = hdl - 12; hx = fx + r; hy = 44 + 80 * t;
    ctx.beginPath(); ctx.moveTo(mx - r, 12); ctx.lineTo(mx - r, my); ctx.arc(mx, my, r, Math.PI, 0, true); ctx.lineTo(mx + r, fy + 8); ctx.lineTo(fx - r, fy); ctx.arc(fx, fy, r, Math.PI, 0); ctx.lineTo(fx + r, hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx, 12); ctx.lineTo(fx, fy - r); ctx.moveTo(mx, my + r); ctx.lineTo(mx, hdl); ctx.stroke(); ctx.restore();
    po_poulie(ctx, fx, fy, r); po_poulie(ctx, mx, my, r); po_seau(ctx, mx, top, gros); po_main(ctx, hx, hy);
    sens = 1; fy0 = hy + 8; fy1 = fy0 + 3 * F;
  }
  po_fleche(ctx, hx, fy0, fy1, "#c0392b", 5);
  // les nombres
  po_txt(ctx, gros ? "2 seaux : environ " + (CHARGE * 2) + " kg" : "seau : environ " + CHARGE + " kg", 36, 178, 12, "#4a3a22", "left");
  po_txt(ctx, "force à fournir", 214, 44, 12, "#a02a1d", "left");
  po_txt(ctx, "environ " + po_fr(F) + " kg", 214, 62, 15, "#a02a1d", "left");
  po_txt(ctx, "corde tirée", 214, 92, 12, "#2a3a48", "left");
  po_txt(ctx, po_fr(po_C(m) * t) + " m", 214, 110, 15, "#2a3a48", "left");
  po_txt(ctx, "hauteur : " + po_fr(RISE * t) + " m", 214, 128, 12, "#4a3a22", "left");
  if (S.sel != null && S.sel !== m) { po_txt(ctx, "à essayer :", 214, 144, 12, "#2a62c0", "left"); po_txt(ctx, COURTS[S.sel] + " ?", 214, 157, 12, "#2a62c0", "left"); }
}
function po_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); po_scene(ctx, S); }
const IMG = {};
function po_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = po_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; po_peindre(cv, { m: 2, t: 1, charge: CHARGE, sel: null }); return cv.toDataURL("image/png"); }) || "";
}
function po_css() {
  if (document.getElementById("po_css")) return;
  const s = document.createElement("style"); s.id = "po_css";
  s.textContent = ".po_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #4a7a9a;background:" + FOND + "}" +
    "@media (max-height:450px){.po_intro{display:none}.po_cv{width:auto;max-width:100%;height:42vh;aspect-ratio:330/186}}" +
    ".po_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #4a7a9a}" +
    ".po_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.po_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".po_cy{flex-wrap:nowrap}.po_cy .po_val{flex:1 1 0;min-width:0;max-width:17em}.po_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "defi", cur: montage dessiné, sel: montage choisi, t (seau en bas ou en haut au repos), from, to, p, anime, jeton, sujet, charge, ... }
let JET = 0;
function po_g(id) { return document.getElementById(id); }
function po_stop() { JET++; if (ES) ES.anime = false; }
function po_message(t) { const m = po_g("po_msg"); if (m) m.textContent = t; }
function po_voir() { po_sauf(() => { const c = po_g(innerHeight > 450 ? "po_cv" : "po_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function po_repeindre() {
  const cv = po_g("po_cv"); if (!cv || !ES) return;
  po_sauf(() => {
    const S = { m: ES.cur, t: ES.t, charge: ES.charge, sel: ES.anime ? null : ES.sel };
    if (ES.anime) { S.m = ES.to; S.t = ES.p < 0.5 ? 2 * ES.p * ES.p : 1 - Math.pow(-2 * ES.p + 2, 2) / 2; }
    po_peindre(cv, S);
  });
}
function po_fin() { ES.p = 1; ES.anime = false; ES.cur = ES.to; ES.t = 1; }
function po_anim(fin) {
  const jeton = ++JET; ES.jeton = jeton;
  if (po_reduit()) { po_fin(); po_repeindre(); fin(); po_maj(); return; }
  ES.anime = true; ES.p = 0; po_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !po_g("po_cv")) return;
    const s = (now - t0) / 2200;
    if (s >= 1) { po_fin(); po_repeindre(); fin(); po_maj(); return; }
    ES.p = s; po_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function po_maj() {
  if (!ES) return;
  const a = po_g("po_nm"); if (a) a.textContent = "Montage " + (ES.sel + 1) + " sur 3 : " + NOMS[ES.sel].toLowerCase();
  ["po_mm", "po_mp", "po_p1", "po_p2", "po_p3", "po_ok", "po_sj"].forEach(i => { const e = po_g(i); if (e) e.disabled = !!ES.anime; });
  if (ES.mode === "essai") {
    const lb = ES.sujet === "force" ? ["1. Moins de force", "2. Plus de force", "3. Pareil"] : ["1. Moins de corde", "2. Plus de corde", "3. Pareil"];
    ["po_p1", "po_p2", "po_p3"].forEach((i, n) => { const e = po_g(i); if (e) e.textContent = lb[n]; });
    const s = po_g("po_sj"); if (s) s.textContent = "Je devine : " + (ES.sujet === "force" ? "la force" : "la corde tirée") + " (changer)";
    const q = po_g("po_q"); if (q) q.textContent = "Avec ce nouveau montage, " + (ES.sujet === "force" ? "la force sera…" : "la corde à tirer sera…");
  }
  if (ES.mode === "defi") {
    const t = po_g("po_best"); const d = po_donnees();
    if (t) t.textContent = "Dernier essai : " + NOMS[ES.cur].toLowerCase() + ", force environ " + po_fr(po_F(ES.cur, ES.charge)) + " kg" + (ES.fini ? " · réussi !" : "");
    void d;
  }
  po_repeindre();
}
function po_regler(sens) {
  if (!ES || ES.anime) return;
  ES.sel = Math.max(0, Math.min(2, ES.sel + sens)); po_maj();
  if (ES.mode === "essai") po_message("Tu as changé le montage (« à essayer » en bleu). Devine, puis regarde le seau monter.");
  else po_message("Choisis un montage, puis appuie sur « Essayer ce montage ».");
}
function po_accueil(message) {
  const o = po_ou(), d = po_donnees(); if (!o || !d) return;
  po_css(); po_stop(); ES = null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Pour remonter un seau d'environ 10 kg, une poulie aide beaucoup. Devine d'abord, puis regarde la flèche de force et la corde qu'il faut tirer. Se tromper ne coûte rien. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🪣</span><div><b>Essayer les poulies</b><div class='ate_s'>À la main, avec une poulie fixe, avec une poulie mobile : moins de force ? plus de corde ? (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : la plus petite force</b> " + (po_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Monte le seau avec le bon montage.</div></div></div>";
  h += "<p class='ate_p'>Poulie fixe : <b>" + (po_num(d.fixe) ? "vue" : "pas encore") + "</b> · poulie mobile : <b>" + (po_num(d.mobile) ? "vue" : "pas encore") + "</b> · corde tirée : <b>" + (po_num(d.corde) ? "vue" : "pas encore") + "</b> · défi : <b>" + (po_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + po_nbVues(d) + " sur 4</b>" + (poulieComplet(po_partie()) ? " · 🏆 Trophée « Corde et poulie »" : "") + "</p>";
  const b = [
    { t: "Essayer les poulies", cl: "ate_v", f: () => po_essai() },
    { t: "Défi : la plus petite force", cl: po_num(d.defi) ? "" : "ate_v", f: () => po_defi() },
    { t: "Les fiches", cl: "", f: () => po_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("La poulie", h, b, (message || "") + " La poulie. Charlie : une poulie fixe change la direction de la force, une poulie mobile partage le poids du seau entre deux brins de corde. Devine d'abord, puis regarde. " + SECURITE, { "1": () => po_essai(), "2": () => po_defi(), "3": () => po_fiches() });
}
const CV = "<canvas id='po_cv' class='po_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Un seau d&#39;environ 10 kilogrammes, une corde, une poulie et une flèche de force'></canvas>";
function po_selecteur() {
  return "<div class='po_rg po_cy' role='group' aria-label='Choisir le montage'><button type='button' class='ate_b' id='po_mm' aria-label='Montage précédent'>‹</button><span class='po_val' id='po_nm' aria-live='polite'></span><button type='button' class='ate_b' id='po_mp' aria-label='Montage suivant'>›</button></div>";
}
function po_branche() { po_g("po_mm").addEventListener("click", () => po_regler(-1)); po_g("po_mp").addEventListener("click", () => po_regler(1)); }
// --- essai libre ---
function po_essai() {
  const o = po_ou(), d = po_donnees(); if (!o || !d) return;
  po_css(); po_stop();
  ES = { mode: "essai", cur: 0, sel: 0, t: 0, to: 0, p: 0, anime: false, jeton: 0, pred: null, sujet: "force", charge: CHARGE };
  let h = "<p class='ate_p po_intro'><b>🪣 Essayer les poulies</b> : monte le seau de 2 m avec trois montages. Pour l'instant, tu le montes à la main.</p>" + CV;
  h += "<p class='ate_dom' id='po_msg' role='status' aria-live='polite'>Pour l'instant : à la main, force environ " + po_fr(po_F(0)) + " kg. Change de montage avec les flèches, puis devine.</p>" + po_selecteur();
  h += "<div class='po_rg'><button type='button' class='ate_b' id='po_sj'></button></div><p class='ate_p'><b id='po_q'></b></p><div class='po_rg'><button type='button' class='ate_b ate_v' id='po_p1'></button><button type='button' class='ate_b ate_v' id='po_p2'></button><button type='button' class='ate_b ate_v' id='po_p3'></button></div>";
  const b = [{ t: "Défi : la plus petite force", cl: "", f: () => po_defi() }, { t: "La poulie", cl: "ate_g", f: () => po_accueil() }];
  o.fenetre("Essayer les poulies", h, b, "Essayer les poulies. Choisis un montage, puis devine : 1 moins, 2 plus, 3 pareil. La flèche rouge est la force à fournir. " + SECURITE.split(".")[0] + ".", { "1": () => po_pred("moins"), "2": () => po_pred("plus"), "3": () => po_pred("pareil") });
  po_branche();
  po_g("po_p1").addEventListener("click", () => po_pred("moins")); po_g("po_p2").addEventListener("click", () => po_pred("plus")); po_g("po_p3").addEventListener("click", () => po_pred("pareil"));
  po_g("po_sj").addEventListener("click", () => { if (!ES || ES.anime) return; ES.sujet = ES.sujet === "force" ? "corde" : "force"; po_maj(); po_message(ES.sujet === "force" ? "Tu devines maintenant la force à fournir." : "Tu devines maintenant la longueur de corde qu'il faut tirer."); });
  po_maj();
}
function po_compare(a, b) { return Math.abs(b - a) < 0.05 ? "pareil" : b < a ? "moins" : "plus"; }
function po_explique(a, b) {
  const Fa = po_F(a), Fb = po_F(b), Ca = po_C(a), Cb = po_C(b);
  if (a === b) return "";
  if (a !== 2 && b !== 2) return b === 1
    ? " La poulie fixe ne change pas la force (environ " + po_fr(Fb) + " kg) ni la corde tirée (" + po_fr(Cb) + " m). Mais tu tires vers le bas, et c'est plus pratique : tu peux t'aider de ton poids."
    : " Sans poulie, la force et la corde tirée sont les mêmes (environ " + po_fr(Fb) + " kg, " + po_fr(Cb) + " m), mais tu dois tirer vers le haut, ce qui est moins pratique.";
  if (b === 2) return " Avec la poulie mobile, le seau est porté par deux brins de corde : chacun en porte la moitié, il faut environ " + po_fr(Fb) + " kg au lieu de " + po_fr(Fa) + " kg. Mais pour monter le seau de " + RISE + " m, il faut tirer " + po_fr(Cb) + " m de corde, deux fois plus. On gagne en force et on perd en longueur, comme avec le levier.";
  return " Sans la poulie mobile, un seul brin porte le seau : la force double (environ " + po_fr(Fb) + " kg), mais la corde à tirer est deux fois plus courte (" + po_fr(Cb) + " m au lieu de " + po_fr(Ca) + " m).";
}
function po_pred(choix) {
  const dn = po_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  const a = ES.cur, b = ES.sel;
  if (a === b) { po_message("Tu n'as encore rien changé : choisis un autre montage (boutons ‹ et ›), puis devine."); po_voir(); return; }
  const sujet = ES.sujet;
  const vrai = sujet === "force" ? po_compare(po_F(a), po_F(b)) : po_compare(po_C(a), po_C(b));
  ES.pred = choix; ES.to = b;
  po_message("Tu as deviné. Regardons monter le seau...");
  po_anim(() => {
    const ok = choix === vrai; dn.essais++; if (ok) dn.bons++;
    const Fa = po_F(a), Fb = po_F(b), Ca = po_C(a), Cb = po_C(b);
    let nouveau = 0, msg = ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ";
    if (sujet === "force") msg += vrai === "pareil" ? "La force reste environ " + po_fr(Fb) + " kg." : "La force passe d'environ " + po_fr(Fa) + " kg à environ " + po_fr(Fb) + " kg : " + (vrai === "moins" ? "moins de force." : "plus de force.");
    else msg += vrai === "pareil" ? "La corde à tirer reste " + po_fr(Cb) + " m." : "La corde à tirer passe de " + po_fr(Ca) + " m à " + po_fr(Cb) + " m : " + (vrai === "moins" ? "moins de corde." : "plus de corde.");
    msg += po_explique(a, b);
    const gain = (x, k) => { if (!po_num(dn[k])) { dn[k] = po_jour(); po_donner(PIECES_VU); nouveau += PIECES_VU; } void x; };
    if (a + b === 1) gain(0, "fixe");
    if ((a === 2 || b === 2) && sujet === "force") gain(0, "mobile");
    if ((a === 2 || b === 2) && sujet === "corde") gain(0, "corde");
    if ((a === 2 || b === 2) && !po_num(dn.corde) && sujet === "force") msg += " Essaie aussi de deviner la corde tirée (bouton « Je devine »).";
    if ((a === 2 || b === 2) && !po_num(dn.mobile) && sujet === "corde") msg += " Essaie aussi de deviner la force.";
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + po_trophee();
    po_sauf(() => sauver()); po_message(msg);
    const cv = po_g("po_cv"); if (cv) cv.setAttribute("aria-label", NOMS[b] + " : force environ " + po_fr(Fb) + " kilogrammes, corde tirée " + po_fr(Cb) + " mètres pour monter le seau de " + RISE + " mètres");
    po_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    po_sauf(() => sonEffet(ok ? "soin" : "clic")); po_voir();
  });
}
// --- le défi ---
function po_defi() {
  const o = po_ou(), d = po_donnees(); if (!o || !d) return;
  po_css(); po_stop();
  const df = DEFIS[d.tour % DEFIS.length];
  ES = { mode: "defi", cur: 0, sel: 0, t: 0, to: 0, p: 0, anime: false, jeton: 0, fini: false, charge: df.charge, df };
  let h = "<p class='ate_p po_intro'><b>🏅 Défi : la plus petite force</b> : trouve un montage pour " + esc(df.ph) + ". Essaie autant que tu veux, sans rien perdre.</p>" + CV;
  h += "<p class='ate_p' id='po_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='po_msg' role='status' aria-live='polite'>Choisis un montage, puis appuie sur « Essayer ce montage ».</p>" + po_selecteur();
  h += "<div class='po_rg'><button type='button' class='ate_b ate_v' id='po_ok'>1. Essayer ce montage</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => po_fiches() }, { t: "La poulie", cl: "ate_g", f: () => po_accueil() }];
  o.fenetre("Défi : la plus petite force", h, b, "Défi : trouve un montage pour " + df.ph + ". Appuie sur 1 pour essayer le montage.", { "1": () => po_essayerDefi() });
  po_branche(); po_g("po_ok").addEventListener("click", () => po_essayerDefi());
  po_maj();
}
function po_essayerDefi() {
  const dn = po_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  const b = ES.sel, df = ES.df;
  ES.to = b;
  po_message("Regardons monter le seau...");
  po_anim(() => {
    const F = po_F(b, ES.charge), C = po_C(b), prem = dn.best === 0 || F < dn.best; if (prem) dn.best = Math.round(F * 10) / 10;
    let msg = NOMS[b] + " : force environ " + po_fr(F) + " kg, corde tirée " + po_fr(C) + " m pour monter de " + RISE + " m.";
    if (df.ok(F, C, b)) {
      ES.fini = true; msg += " Réussi : tu as trouvé comment " + df.ph + " !";
      if (!po_num(dn.defi)) { dn.defi = po_jour(); po_donner(PIECES_DEFI); po_sauf(() => ajouterAuJournal("J'ai remonté un seau avec très peu de force grâce à des poulies, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + po_trophee(); }
      const r = po_g("po_ok"); if (r) { r.textContent = "Un autre défi"; r.onclick = () => { dn.tour++; po_sauf(() => sauver()); po_defi(); }; r.disabled = false; }
    } else msg += " Pas encore, ce n'est pas grave. " + (b === 2 && df.conseil2 ? df.conseil2 : df.conseil);
    po_sauf(() => sauver()); po_message(msg);
    po_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    po_sauf(() => sonEffet(ES.fini ? "soin" : "clic")); po_voir();
  });
}

// ---------- les fiches ----------
function po_fiches(id) {
  const o = po_ou(), d = po_donnees(); if (!o || !d) return;
  po_css(); po_stop(); ES = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + po_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => po_fiches(k) }));
    b.push({ t: "La poulie", cl: "ate_g", f: () => po_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => po_fiches(k); });
    return o.fenetre("Les fiches de la poulie", h, b, "Les fiches de la poulie. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; po_donner(PIECES_FICHE); po_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + po_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "vie" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => po_fiches() }];
  if (id === "gain" && typeof levierOuvrir === "function") b.push({ t: "Voir le levier", cl: "", f: () => levierOuvrir() });
  b.push({ t: "La poulie", cl: "ate_g", f: () => po_accueil() });
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => po_fiches() });
}
function poulieOuvrir() { po_accueil(); }

// ---------- l'onglet « Poulie » du carnet ----------
function poulieHtml() {
  const d = po_donnees();
  let h = "<div id='po_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪣 La poulie</h3><button type='button' class='k_btn' onclick='poulieEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La poulie apparaît quand une partie est lancée.</p></div>";
  po_css();
  h += "<p>À l'atelier de Charlie, on remonte un seau d'environ 10 kg : une poulie fixe ne change pas la force mais on tire vers le bas, c'est plus pratique ; avec une poulie mobile, deux brins portent le seau, il faut environ la moitié de la force et deux fois plus de corde. Devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · poulie fixe : <b>" + (po_num(d.fixe) ? "vue" : "pas encore") + "</b> · poulie mobile : <b>" + (po_num(d.mobile) ? "vue" : "pas encore") + "</b> · corde tirée : <b>" + (po_num(d.corde) ? "vue" : "pas encore") + "</b> · défi : <b>" + (po_num(d.defi) ? "réussi" : "pas encore") + "</b>" + (d.best ? " · plus petite force trouvée : <b>environ " + po_fr(d.best) + " kg</b>" : "") + " · fiches lues : <b>" + po_nbVues(d) + " sur 4</b>" + (poulieComplet(po_partie()) ? " · 🏆 Trophée « Corde et poulie »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  const im = po_image(); if (im && (d.essais || po_num(d.defi))) h += "<img class='po_im' alt='Un seau monté par une poulie fixe et une poulie mobile, avec une petite flèche de force' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function poulieEcouter() { po_sauf(() => { const el = document.getElementById("po_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "poulie" }); }); }

function poulieEssais() {
  return { donnees: po_donnees, accueil: po_accueil, essai: po_essai, defi: po_defi, fiches: po_fiches, etat: () => ES, F: po_F, C: po_C, html: poulieHtml, pred: po_pred, regler: po_regler, essayer: po_essayerDefi };
}
window.poulieOuvrir = poulieOuvrir; window.poulieHtml = poulieHtml; window.poulieEcouter = poulieEcouter; window.poulieComplet = poulieComplet; window.poulieEssais = poulieEssais;
po_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("poulie", "Poulie", poulieHtml, "village"); });
})();
