// telficelle.js : LE TÉLÉPHONE À FICELLE (A-FAIRE section 46, Codeur 215).
// Dans la fenêtre de l'atelier de Charlie (famille « Sons et musique ») : on fabrique un téléphone avec deux pots de yaourt et une ficelle (5 étapes, une petite question à chaque fois ;
//   un adulte perce les fonds, le nœud est à l'intérieur), puis on règle la ficelle (tendue / lâche / pincée par un doigt / qui touche une chaise), sa longueur et le fil (fil de pêche,
//   ficelle de cuisine, laine), on devine « le son passera mieux / moins bien / pareil » (sans pénalité) et on voit une onde avancer le long du fil (canvas 2D ; tout de suite si « réduire les animations »).
//   Défi doux : régler le téléphone pour que le message passe le mieux. Tout se voit à l'écran : ni micro ni son ne sont demandés.
// FAITS VRAIS ET PRUDENTS : la voix fait vibrer le fond du pot ; la vibration passe dans la ficelle TENDUE et fait vibrer l'autre pot. Ficelle lâche, pincée par un doigt ou qui touche un objet : le son passe très mal.
//   Plus la ficelle est longue, plus le son s'affaiblit. Un fil fin et peu élastique (fil de pêche, ficelle de cuisine) transmet SOUVENT mieux que la laine. Le son voyage dans l'air, l'eau, le bois ; pas dans le vide.
//   Le niveau « de 0 à 5 » est un DESSIN pour comprendre (ce n'est pas une mesure) : c'est dit dans le jeu.
// INTERFACE (globales) : telficelleOuvrir() ; telficelleHtml() / telficelleEcouter() : onglet du carnet ; telficelleComplet(partie) : trophée ; telficelleEssais()
// DONNÉES : partie.telficelle = { v, fab, defi, tendue, long, fil: jour, vues: { vibre, tendue, fils, milieux : 1 }, bons, essais, tour, best }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 8, PIECES_DEFI = 10, PIECES_VU = 3, PIECES_FICHE = 2;
const SECURITE = "Un adulte perce le fond des pots. Parle doucement dans le pot, ne crie jamais près d'une oreille. Pas de ficelle autour du cou ni des doigts, et ne cours pas avec la ficelle tendue.";
const SECURITE_PLUS = "Le fond des pots se perce avec un outil fait pour ça.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const W = 330, H = 176, FOND = "#eef3f6", COUL = "#3a6a8a";
const IDS_FICHES = ["vibre", "tendue", "fils", "milieux"];
// les trois réglages : état de la ficelle, longueur (en mètres), sorte de fil. t = ce que le réglage laisse passer (de 0 à 1), pour le dessin.
const ETATS = [
  { id: "tendue", nom: "Tendue", ph: "tendue", obst: 1, x: 0 },
  { id: "lache", nom: "Lâche", ph: "lâche", obst: 0.05, x: 0.2 },
  { id: "doigt", nom: "Pincée par un doigt", ph: "pincée par un doigt", obst: 0.07, x: 0.45 },
  { id: "objet", nom: "Touche une chaise", ph: "posée contre une chaise", obst: 0.1, x: 0.55 }
];
const LONGS = [{ m: 2, f: 0.95 }, { m: 5, f: 0.85 }, { m: 10, f: 0.72 }, { m: 20, f: 0.52 }];
const FILS = [
  { id: "peche", nom: "Fil de pêche", f: 1.0, coul: "#7a9fb4", ep: 1.4 },
  { id: "cuisine", nom: "Ficelle de cuisine", f: 0.9, coul: "#b08a50", ep: 2.6 },
  { id: "laine", nom: "Laine", f: 0.65, coul: "#c04a4a", ep: 4 }
];
const DEFIS = [
  { min: 4, txt: "Fais passer le message avec un niveau d'au moins 4 sur 5." },
  { min: 4, long: 10, txt: "Avec une ficelle d'au moins 10 mètres, fais passer le message avec un niveau d'au moins 4 sur 5." },
  { min: 3, fil: "laine", txt: "Avec de la laine, fais passer le message avec un niveau d'au moins 3 sur 5." },
  { min: 5, txt: "Fais passer le message le mieux possible : niveau 5 sur 5." }
];
const ETAPES = [
  { t: "Les deux pots", d: "On prend deux pots de yaourt vides et bien lavés, et une ficelle ou un fil d'environ 5 mètres. Les deux pots seront comme un micro et un haut-parleur.",
    q: "Que faut-il pour ce téléphone ?", c: ["Deux pots propres et une longue ficelle", "Un seul pot, sans ficelle", "Une pile et un fil électrique"], b: 0,
    e: ["Oui ! Deux pots, une ficelle, et c'est tout.", "Avec un seul pot, personne ne peut répondre : il en faut un à chaque bout.", "Pas besoin de courant : ici, c'est le son qui voyage, pas l'électricité."] },
  { t: "Percer le fond", d: "Un adulte perce un tout petit trou au centre du fond de chaque pot, avec un outil fait pour ça. Les pots sont posés sur une table, jamais tenus dans la main pendant qu'on perce.",
    q: "Qui perce le fond des pots ?", c: ["Un adulte, avec un outil fait pour ça", "Moi, tout seul, avec des ciseaux pointus", "Personne : on laisse les pots fermés"], b: 0,
    e: ["Oui ! Percer demande un outil pointu : c'est un adulte qui le fait.", "Surtout pas : des ciseaux pointus peuvent glisser et blesser. C'est le travail d'un adulte.", "Il faut un petit trou pour passer la ficelle : un adulte le fait."] },
  { t: "Passer la ficelle et faire le nœud", d: "On passe un bout de la ficelle dans le trou de chaque pot, de l'extérieur vers l'intérieur, et on fait un gros nœud DANS le pot. Ainsi la ficelle ne ressort pas quand on tire.",
    q: "Où fait-on le nœud ?", c: ["À l'intérieur du pot, pour retenir la ficelle", "Dehors, loin du pot", "On n'en fait pas"], b: 0,
    e: ["Oui ! Le nœud, plus gros que le trou, retient la ficelle.", "Dehors, il ne retiendrait rien : la ficelle passerait dans le trou.", "Sans nœud, la ficelle glisserait et sortirait du pot."] },
  { t: "Tendre la ficelle", d: "Chacun prend un pot et s'éloigne jusqu'à ce que la ficelle soit bien tendue, sans la tirer fort. On ne la touche pas avec les doigts et on évite qu'elle frotte un meuble.",
    q: "Pour que le son passe bien, la ficelle doit être…", c: ["Tendue, sans rien qui la touche", "Lâche et molle", "Pincée entre deux doigts"], b: 0,
    e: ["Oui ! C'est une ficelle tendue qui porte la vibration.", "Quand elle est molle, la vibration se perd : le son passe très mal.", "Un doigt arrête la vibration : le son passe très mal."] },
  { t: "Parler et écouter", d: "L'un parle doucement dans son pot, le fond tourné vers la ficelle. L'autre colle l'ouverture de son pot contre son oreille. La voix fait vibrer le fond du premier pot, la vibration court le long de la ficelle et fait vibrer le fond du second.",
    q: "Que fait celui qui écoute ?", c: ["Il met son pot contre l'oreille pendant que l'autre parle doucement", "Il crie très fort dans son pot", "Il pose son pot par terre"], b: 0,
    e: ["Oui ! Le pot rassemble la petite vibration et la dirige vers l'oreille.", "Crier près de l'oreille d'un autre fait mal : on parle doucement.", "Posé par terre, le pot ne fait plus rien entendre à personne."] }
];
const FICHES = {
  vibre: { nom: "La voix fait vibrer le pot", ico: "🥣",
    t: "Quand on parle, l'air vibre. Cette vibration fait trembler le fond du pot, comme la peau d'un tambour. Pose doucement un doigt sur ta gorge pendant que tu parles : tu sens aussi que ça vibre. Un son, c'est toujours une vibration qui voyage. Comme dans les instruments faits maison : le verre d'eau et l'élastique font du son parce qu'ils vibrent." },
  tendue: { nom: "Pourquoi la ficelle doit être tendue", ico: "🧵",
    t: "Quand la ficelle est tendue, le fond du premier pot la tire et la lâche très vite, et cette petite secousse avance de proche en proche jusqu'à l'autre pot, qui se met à vibrer à son tour. Si la ficelle est lâche, elle plie et la secousse se perd. Si un doigt la pince, ou si elle touche un objet, la vibration est arrêtée là : le son passe très mal." },
  fils: { nom: "Plus long, plus faible ; quel fil ?", ico: "📏",
    t: "Plus la ficelle est longue, plus le son s'affaiblit en route : à 2 mètres on entend mieux qu'à 20 mètres. Un fil fin et peu élastique, comme le fil de pêche ou la ficelle de cuisine, transmet souvent mieux la vibration qu'un fil de laine, qui s'étire et adoucit la secousse. Je dis « souvent » : cela dépend aussi de la tension et du fil. Dans le jeu, le niveau de 0 à 5 est un dessin pour comprendre, ce n'est pas une mesure." },
  milieux: { nom: "Où le son voyage-t-il ?", ico: "🌍",
    t: "Le son voyage dans l'air (on entend les oiseaux), dans l'eau (un nageur entend un bruit sous l'eau) et dans les solides comme le bois ou la ficelle tendue. Mais le son ne voyage pas dans le vide, là où il n'y a rien du tout : entre les étoiles, il n'y a pas d'air pour vibrer, donc pas de son. Dans l'espace, on n'entend rien." }
};

// ---------- petits outils ----------
function tf_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function tf_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function tf_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function tf_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function tf_ou() { return window.atelierOutils || null; }
function tf_jour() { const a = tf_amb(); return a && tf_num(a.jour) ? Math.floor(a.jour) : 0; }
function tf_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function tf_donner(n) { const p = tf_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; tf_sauf(() => majEquipe()); tf_sauf(() => sonEffet("piece")); } }
function tf_trophee() {
  let tro = ""; const p = tf_partie();
  tf_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  if (tro) tf_sauf(() => sauver());
  return tro;
}
// ce que laisse passer un réglage (0 à 1) et son niveau dessiné (0 à 5)
function tf_T(s) { return ETATS[s.e].obst * LONGS[s.l].f * FILS[s.f].f; }
function tf_niveau(s) { return Math.max(0, Math.min(5, Math.round(tf_T(s) * 5))); }
function tf_nomReglage(s) { return "ficelle " + ETATS[s.e].ph + ", " + LONGS[s.l].m + " mètres, " + FILS[s.f].nom.toLowerCase(); }
function tf_donnees() {
  const p = tf_partie(); if (!p) return null;
  let d = p.telficelle;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.telficelle = {};
  d.v = 1;
  ["fab", "defi", "tendue", "long", "fil"].forEach(k => { if (!(tf_num(d[k]) && d[k] >= 0)) delete d[k]; else d[k] = Math.min(99999, Math.floor(d[k])); });
  d.bons = tf_num(d.bons) ? Math.max(0, Math.min(99999, Math.floor(d.bons))) : 0;
  d.essais = tf_num(d.essais) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  if (d.bons > d.essais) d.bons = d.essais;
  d.tour = tf_num(d.tour) ? Math.max(0, Math.min(99999, Math.floor(d.tour))) : 0;
  d.best = tf_num(d.best) ? Math.max(0, Math.min(5, Math.floor(d.best))) : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) { if (IDS_FICHES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1; }
  return d;
}
function tf_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function tf_fabrique(d) { return !!d && tf_num(d.fab) && d.fab >= 0; }
function telficelleComplet(p) { try { const d = p && p.telficelle; return !!d && ["fab", "defi", "tendue", "long", "fil"].every(k => tf_num(d[k]) && d[k] >= 0) && !!d.vues && IDS_FICHES.every(k => !!d.vues[k]); } catch (e) { return false; } }

// ---------- le dessin ----------
function tf_txt(ctx, txt, x, y, taille, coul, al) { ctx.save(); ctx.font = "bold " + (taille || 12) + "px system-ui,sans-serif"; ctx.fillStyle = coul || "#2a2a3a"; ctx.textAlign = al || "center"; ctx.fillText(txt, x, y); ctx.restore(); }
function tf_pot(ctx, x, sens, vib) {   // x : le fond du pot (côté ficelle) ; sens : +1 = pot à gauche (ouverture vers la gauche), -1 = à droite
  const y = 78;
  ctx.save(); ctx.fillStyle = "#fbfbf6"; ctx.strokeStyle = "#3a3a4a"; ctx.lineWidth = 2; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x - sens * 42, y - 26); ctx.lineTo(x - sens * 42, y + 26); ctx.lineTo(x, y + 17); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e8708a"; ctx.beginPath(); ctx.moveTo(x - sens * 14, y - 20); ctx.lineTo(x - sens * 28, y - 23); ctx.lineTo(x - sens * 28, y + 23); ctx.lineTo(x - sens * 14, y + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3a3a4a"; ctx.beginPath(); ctx.ellipse(x - sens * 42, y, 5, 26, 0, 0, 7); ctx.stroke();
  ctx.restore();
  if (vib > 0) {   // petits traits : le fond du pot vibre
    ctx.save(); ctx.strokeStyle = COUL; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let k = 1; k <= vib; k++) { const r = 4 + k * 5; ctx.globalAlpha = 1 - 0.12 * k; ctx.beginPath(); ctx.arc(x + sens * 2, y, r + 14, sens > 0 ? -0.9 : Math.PI - 0.9 + 0.0, sens > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke(); }
    ctx.restore();
  }
}
// forme du fil : y au point xr (0 à 1) ; la ficelle lâche pend
function tf_yFil(S, xr) { return 78 + (S.e === 1 ? 30 * Math.sin(Math.PI * xr) : 0); }
function tf_env(S, xr) {
  const e = ETATS[S.e], base = Math.pow(LONGS[S.l].f * FILS[S.f].f, xr);
  if (S.e === 0) return base;
  const k = Math.max(0, Math.min(1, (xr - e.x) / 0.06));
  return base * (1 - k * (1 - e.obst));
}
// S : { e, l, f (indices), p (0 à 1, avancement de l'onde ou -1 : pas d'onde), fin (vrai quand l'onde est arrivée), pots (étape de fabrication), sel }
function tf_scene(ctx, S) {
  const X1 = 62, X2 = 268, N = 60, fil = FILS[S.f];
  const niv = tf_niveau(S);
  // la ficelle
  ctx.save(); ctx.strokeStyle = fil.coul; ctx.lineWidth = fil.ep; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i <= N; i++) { const xr = i / N, x = X1 + (X2 - X1) * xr, y = tf_yFil(S, xr); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke(); ctx.restore();
  // ce qui gêne : un doigt ou une chaise
  const e = ETATS[S.e], ox = X1 + (X2 - X1) * e.x;
  if (S.e === 2) {
    ctx.save(); ctx.fillStyle = "#f0b890"; ctx.strokeStyle = "#a0603a"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(ox, 64, 9, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(ox, 92, 9, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    tf_txt(ctx, "doigts", ox, 38, 12, "#8a4a2a");
  } else if (S.e === 3) {
    ctx.save(); ctx.fillStyle = "#b58a58"; ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2;
    ctx.fillRect(ox - 20, 81, 40, 8); ctx.strokeRect(ox - 20, 81, 40, 8); ctx.fillRect(ox - 17, 89, 6, 42); ctx.fillRect(ox + 11, 89, 6, 42); ctx.restore();
    tf_txt(ctx, "chaise", ox, 150, 12, "#5a3a1a");
  }
  // l'onde qui avance
  if (S.p >= 0) {
    const front = Math.max(0, Math.min(1, S.p));
    ctx.save(); ctx.strokeStyle = COUL; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.beginPath();
    let on = false;
    for (let i = 0; i <= N; i++) {
      const xr = i / N; if (xr > front + 1e-6) break;
      const x = X1 + (X2 - X1) * xr, a = 15 * tf_env(S, xr), y = tf_yFil(S, xr) + a * Math.sin(xr * 52 - front * 36);
      if (on) ctx.lineTo(x, y); else { ctx.moveTo(x, y); on = true; }
    }
    ctx.stroke(); ctx.restore();
  }
  // les pots (le pot de droite vibre quand l'onde est arrivée)
  tf_pot(ctx, X1, 1, S.p >= 0 ? 3 : 0);
  tf_pot(ctx, X2, -1, S.p >= 1 ? niv : 0);
  tf_txt(ctx, "ta voix", 38, 126, 12, "#2a2a3a"); tf_txt(ctx, "l'autre pot", W - 42, 126, 12, "#2a2a3a");
  tf_txt(ctx, tf_nomReglage(S), W / 2, 14, 12, "#3a3a4a");
  // le niveau : 5 cases (un dessin pour comprendre, pas une mesure)
  if (S.p >= 0) {
    for (let k = 0; k < 5; k++) { ctx.fillStyle = k < niv ? "#2a8a4a" : "#d6dde2"; ctx.fillRect(W / 2 - 64 + k * 26, 160, 22, 11); }
    tf_txt(ctx, S.p >= 1 ? "Le son qui arrive : " + niv + " sur 5" : "La vibration voyage…", W / 2, 154, 12, "#2a2a3a");
  } else tf_txt(ctx, S.sel ? "Règle, puis devine" : "", W / 2, 160, 12, "#6a6a7a");
  // le réglage en attente
  if (S.sel) tf_txt(ctx, "Nouveau réglage : " + tf_nomReglage(S.sel), W / 2, 30, 11, "#2a62c0");
}
function tf_peindre(cv, S) { const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H); tf_scene(ctx, S); }
// dessins de la fabrication (une image par étape)
function tf_dessinFab(cv, i) {
  const ctx = cv.getContext("2d"); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = FOND; ctx.fillRect(0, 0, W, H);
  if (i === 0) { tf_pot(ctx, 142, 1, 0); tf_pot(ctx, 188, -1, 0); tf_txt(ctx, "deux pots de yaourt propres", W / 2, 150, 13); }
  else if (i === 1) {
    tf_pot(ctx, 190, 1, 0); ctx.save(); ctx.fillStyle = "#2a2a3a"; ctx.beginPath(); ctx.arc(190, 78, 3.5, 0, 7); ctx.fill(); ctx.strokeStyle = "#a02a1d"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(190, 78, 9, 0, 7); ctx.stroke(); ctx.restore();
    tf_txt(ctx, "un petit trou au centre du fond", W / 2, 134, 13, "#2a2a3a"); tf_txt(ctx, "(percé par un adulte)", W / 2, 154, 13, "#a02a1d");
  } else if (i === 2) {
    tf_pot(ctx, 150, 1, 0); ctx.save(); ctx.strokeStyle = FILS[1].coul; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(150, 78); ctx.lineTo(300, 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(150, 78); ctx.lineTo(116, 78); ctx.stroke(); ctx.fillStyle = FILS[1].coul; ctx.beginPath(); ctx.arc(114, 78, 7, 0, 7); ctx.fill(); ctx.restore();
    tf_txt(ctx, "gros nœud dans le pot", 112, 128, 13);
  } else if (i === 3) tf_scene(ctx, { e: 0, l: 1, f: 1, p: -1, sel: null });
  else tf_scene(ctx, { e: 0, l: 1, f: 1, p: 1, sel: null });
}
const IMG = {};
function tf_image() {
  if (IMG.a) return IMG.a;
  return IMG.a = tf_sauf(() => { const cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; tf_peindre(cv, { e: 0, l: 1, f: 0, p: 1, sel: null }); return cv.toDataURL("image/png"); }) || "";
}
function tf_css() {
  if (document.getElementById("tf_css")) return;
  const s = document.createElement("style"); s.id = "tf_css";
  s.textContent = ".tf_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid " + COUL + ";background:" + FOND + "}" +
    "@media (max-height:450px){.tf_intro{display:none}}" +
    ".tf_im{display:block;width:min(100%,320px);height:auto;margin:4px auto;border-radius:10px;border:2px solid " + COUL + "}" +
    ".tf_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.tf_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".tf_cy{flex-wrap:nowrap}.tf_cy .tf_val{flex:1 1 0;min-width:0;max-width:17em}.tf_val{font-weight:700;text-align:center}";
  document.head.appendChild(s);
}

// ---------- la fenêtre ----------
let ES = null;     // { mode: "essai" | "defi", cur: {e,l,f}, sel: {e,l,f}, to, p, anime, jeton, aff (onde affichée ou -1), fini }
let ST = null;     // fabrication
let JET = 0;
function tf_g(id) { return document.getElementById(id); }
function tf_stop() { JET++; if (ES) ES.anime = false; }
function tf_message(t) { const m = tf_g("tf_msg"); if (m) m.textContent = t; }
function tf_voir() { tf_sauf(() => { const c = tf_g(innerHeight > 450 ? "tf_cv" : "tf_msg"); if (c) c.scrollIntoView({ block: innerHeight > 450 ? "start" : "center" }); }); }
function tf_repeindre() { const cv = tf_g("tf_cv"); if (cv && ES) tf_sauf(() => tf_peindre(cv, Object.assign({}, ES.cur, { p: ES.aff, sel: ES.anime || ES.aff >= 0 ? null : (tf_meme(ES.cur, ES.sel) ? null : ES.sel) }))); }
function tf_meme(a, b) { return a.e === b.e && a.l === b.l && a.f === b.f; }
function tf_anim(fin) {   // l'onde avance le long du fil (immédiat si « réduire les animations »)
  const jeton = ++JET; ES.jeton = jeton; ES.cur = { e: ES.to.e, l: ES.to.l, f: ES.to.f };
  if (tf_reduit()) { ES.aff = 1; ES.anime = false; tf_repeindre(); fin(); tf_maj(); return; }
  ES.anime = true; ES.aff = 0; tf_maj();
  const t0 = performance.now();
  const boucle = now => {
    if (!ES || ES.jeton !== jeton || !tf_g("tf_cv")) return;
    const s = (now - t0) / 1700;
    if (s >= 1) { ES.aff = 1; ES.anime = false; tf_repeindre(); fin(); tf_maj(); return; }
    ES.aff = s; tf_repeindre(); requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
function tf_maj() {
  if (!ES) return;
  const a = tf_g("tf_ne"), b = tf_g("tf_nl"), c = tf_g("tf_nf");
  if (a) a.textContent = "Ficelle : " + ETATS[ES.sel.e].nom.toLowerCase();
  if (b) b.textContent = "Longueur : " + LONGS[ES.sel.l].m + " m";
  if (c) c.textContent = "Fil : " + FILS[ES.sel.f].nom.toLowerCase();
  ["tf_em", "tf_ep", "tf_lm", "tf_lp", "tf_fm", "tf_fp", "tf_p1", "tf_p2", "tf_p3", "tf_ok"].forEach(i => { const x = tf_g(i); if (x) x.disabled = !!ES.anime; });
  if (ES.mode === "defi") {
    const t = tf_g("tf_best"); if (t) t.textContent = "Dernier essai : niveau " + tf_niveau(ES.cur) + " sur 5" + (ES.fini ? " · réussi !" : "");
  }
  tf_repeindre();
}
function tf_regler(quoi, sens) {
  if (!ES || ES.anime) return;
  const s = ES.sel, n = quoi === "e" ? ETATS.length : quoi === "l" ? LONGS.length : FILS.length;
  s[quoi] = (s[quoi] + sens + n) % n;
  if (ES.aff >= 0) ES.aff = -1;
  tf_maj();
  if (ES.mode === "essai") tf_message("Tu as changé le réglage (écrit en bleu sur le dessin). Devine : le son passera mieux, moins bien ou pareil qu'avant ?");
  else tf_message("Règle la ficelle, sa longueur et le fil, puis appuie sur « Essayer ce réglage ».");
}
function tf_accueil(message) {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  tf_css(); tf_stop(); ES = null; ST = null;
  const fab = tf_fabrique(d);
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Deux pots, une ficelle, et on peut se parler de loin ! Mais le son voyage-t-il toujours bien ? Devine d'abord, puis regarde l'onde avancer. Rien ne s'entend ici : tout se voit sur l'écran. »</p>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🛠️</span><div><b>Fabriquer le téléphone</b> " + (fab ? "<span class='ate_ok'>Fabriqué !</span>" : "") + "<div class='ate_s'>Cinq étapes, avec une petite question à chaque fois (on ne perd rien si on se trompe).</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>📞</span><div><b>Essayer la ficelle</b><div class='ate_s'>Tendue, lâche, pincée ? Courte ou longue ? Fil de pêche, ficelle ou laine ? On devine, puis on voit. (" + d.essais + (d.essais > 1 ? " devinettes, " : " devinette, ") + d.bons + (d.bons > 1 ? " justes)" : " juste)") + "</div></div></div>";
  h += "<div class='ate_l'><span class='ate_i' aria-hidden='true'>🏅</span><div><b>Défi : le message passe</b> " + (tf_num(d.defi) ? "<span class='ate_ok'>Réussi !</span>" : "") + "<div class='ate_s'>Règle le téléphone pour que le message passe le mieux.</div></div></div>";
  h += "<p class='ate_p'>Fabriqué : <b>" + (fab ? "oui" : "pas encore") + "</b> · ficelle tendue ou pas : <b>" + (tf_num(d.tendue) ? "vu" : "pas encore") + "</b> · longueur : <b>" + (tf_num(d.long) ? "vu" : "pas encore") + "</b> · sorte de fil : <b>" + (tf_num(d.fil) ? "vu" : "pas encore") + "</b> · défi : <b>" + (tf_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + tf_nbVues(d) + " sur 4</b>" + (telficelleComplet(tf_partie()) ? " · 🏆 Trophée « Allô ficelle »" : "") + "</p>";
  const b = [
    { t: fab ? "Refaire la fabrication" : "Fabriquer le téléphone", cl: fab ? "" : "ate_v", f: () => tf_fab(0) },
    { t: "Essayer la ficelle", cl: fab ? "ate_v" : "", f: () => tf_essai() },
    { t: "Défi : le message passe", cl: fab && !tf_num(d.defi) ? "ate_v" : "", f: () => tf_defi() },
    { t: "Les fiches", cl: "", f: () => tf_fiches() },
    { t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() }];
  o.fenetre("Le téléphone à ficelle", h, b, (message || "") + " Le téléphone à ficelle. Charlie : deux pots et une ficelle tendue, la voix fait vibrer le fond du pot et la vibration voyage le long de la ficelle. Devine d'abord, puis regarde. " + SECURITE, { "1": () => tf_fab(0), "2": () => tf_essai(), "3": () => tf_defi(), "4": () => tf_fiches() });
}
// --- la fabrication ---
function tf_fab(i) {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  tf_css(); tf_stop(); ES = null;
  i = Math.max(0, Math.min(ETAPES.length - 1, i | 0));
  if (!ST || ST.i !== i) ST = { i, retour: "", ok: false };
  const E = ETAPES[i];
  let h = ST.retour && ST.ok ? "<p class='ate_dom ate_oui' role='status'>Bien joué ! " + esc(ST.retour) + "</p>" : "";
  h += "<p class='ate_p'><b>🛠️ Étape " + (i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</b></p>";
  h += "<canvas id='tf_cv' class='tf_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc("Étape " + (i + 1) + " : " + E.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(E.d) + "</p><p class='ate_p'><b>" + esc(E.q) + "</b></p>";
  if (ST.retour && !ST.ok) h += "<p class='ate_dom ate_no' role='status'>" + esc(ST.retour) + "</p>";
  const b = E.c.map((c, k) => ({ t: (k + 1) + ". " + c, cl: "ate_v", dans: true, f: () => tf_repondre(i, k) }));
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => tf_fab(i - 1) });
  b.push({ t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() });
  const tF = {}; E.c.forEach((c, k) => { tF[String(k + 1)] = () => tf_repondre(i, k); });
  o.fenetre("Fabriquer le téléphone : " + (i + 1) + " sur " + ETAPES.length, h, b, E.t + ". " + E.d + " " + E.q + " " + E.c.map((c, k) => (k + 1) + ". " + c).join(". ") + ". " + (ST.retour || ""), tF);
  setTimeout(() => { const cv = tf_g("tf_cv"); if (cv) tf_sauf(() => tf_dessinFab(cv, i)); }, 15);
}
function tf_repondre(i, k) {
  const E = ETAPES[i]; if (!E) return;
  if (k === E.b) {
    if (i === ETAPES.length - 1) return tf_finFab(E.e[k]);
    ST = { i: i + 1, retour: E.e[k], ok: true };
    return tf_fab(i + 1);
  }
  ST = { i, retour: "Pas tout à fait, ce n'est pas grave ! " + E.e[k] + " Essaie une autre réponse.", ok: false };
  tf_fab(i);
}
function tf_finFab(bravo) {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  let rec = "", tro = "";
  if (!tf_fabrique(d)) {
    d.fab = tf_jour(); tf_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    tf_sauf(() => ajouterAuJournal("J'ai fabriqué un téléphone à ficelle avec deux pots de yaourt à l'atelier de Charlie."));
    tf_sauf(() => sauver()); tro = tf_trophee();
  }
  tf_sauf(() => sonEffet("soin")); ST = null;
  let h = "<p class='ate_p'><b>📞 Ton téléphone est fabriqué !</b></p><canvas id='tf_cv' class='tf_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Deux pots de yaourt reliés par une ficelle tendue, une onde la parcourt'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + esc(bravo) + " " + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà fabriqué : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, on essaie la ficelle !</p>";
  const b = [{ t: "Essayer la ficelle", cl: "ate_v", f: () => tf_essai() }, { t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() }];
  o.fenetre("Téléphone fabriqué : bravo !", h, b, "Bravo, ton téléphone est fabriqué !" + (rec || "") + "." + tro, { "1": () => tf_essai() });
  setTimeout(() => { const cv = tf_g("tf_cv"); if (cv) tf_sauf(() => tf_peindre(cv, { e: 0, l: 1, f: 1, p: 1, sel: null })); }, 15);
}
// --- les réglages et le dessin ---
const CV = "<canvas id='tf_cv' class='tf_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Deux pots de yaourt reliés par une ficelle ; une onde avance le long de la ficelle'></canvas>";
function tf_selecteurs() {
  const ligne = (g, nom, m, id, p, lm, lp) => "<div class='tf_rg tf_cy' role='group' aria-label='" + nom + "'><button type='button' class='ate_b' id='tf_" + m + "' aria-label='" + lm + "'>‹</button><span class='tf_val' id='tf_" + id + "' aria-live='polite'></span><button type='button' class='ate_b' id='tf_" + p + "' aria-label='" + lp + "'>›</button></div>";
  return ligne(0, "Choisir l&#39;état de la ficelle", "em", "ne", "ep", "État de la ficelle, précédent", "État de la ficelle, suivant") +
    ligne(0, "Choisir la longueur", "lm", "nl", "lp", "Ficelle plus courte", "Ficelle plus longue") +
    ligne(0, "Choisir le fil", "fm", "nf", "fp", "Fil précédent", "Fil suivant");
}
function tf_branche() {
  [["em", "e", -1], ["ep", "e", 1], ["lm", "l", -1], ["lp", "l", 1], ["fm", "f", -1], ["fp", "f", 1]].forEach(x => tf_g("tf_" + x[0]).addEventListener("click", () => tf_regler(x[1], x[2])));
}
// --- essai libre ---
function tf_essai() {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  tf_css(); tf_stop(); ST = null;
  ES = { mode: "essai", cur: { e: 0, l: 1, f: 1 }, sel: { e: 0, l: 1, f: 1 }, to: null, aff: 1, anime: false, jeton: 0 };
  let h = "<p class='ate_p tf_intro'><b>📞 Essayer la ficelle</b> : change la ficelle, sa longueur ou le fil, puis devine si le son passera mieux ou moins bien. Le niveau de 0 à 5 est un dessin pour comprendre, pas une mesure.</p>" + CV;
  h += "<p class='ate_dom' id='tf_msg' role='status' aria-live='polite'>Pour l'instant : " + esc(tf_nomReglage(ES.cur)) + ", niveau " + tf_niveau(ES.cur) + " sur 5. Change un réglage, puis devine.</p>" + tf_selecteurs();
  h += "<p class='ate_p'><b>Avec ce nouveau réglage, le son passera…</b></p><div class='tf_rg'><button type='button' class='ate_b ate_v' id='tf_p1'>1. Mieux</button><button type='button' class='ate_b ate_v' id='tf_p2'>2. Moins bien</button><button type='button' class='ate_b ate_v' id='tf_p3'>3. Pareil</button></div>";
  const b = [{ t: "Défi : le message passe", cl: "", f: () => tf_defi() }, { t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() }];
  o.fenetre("Essayer la ficelle", h, b, "Essayer la ficelle. Change un réglage, puis devine : 1 mieux, 2 moins bien, 3 pareil. L'onde bleue avance le long de la ficelle, les cases vertes montrent ce qui arrive à l'autre pot. " + SECURITE.split(".")[0] + ".", { "1": () => tf_pred("mieux"), "2": () => tf_pred("moins"), "3": () => tf_pred("pareil") });
  tf_branche(); tf_g("tf_p1").addEventListener("click", () => tf_pred("mieux")); tf_g("tf_p2").addEventListener("click", () => tf_pred("moins")); tf_g("tf_p3").addEventListener("click", () => tf_pred("pareil"));
  tf_maj();
}
function tf_explique(a, n) {   // une phrase vraie pour chaque réglage qui a changé
  let m = "";
  if (a.e !== n.e) {
    if (n.e === 0) m += " La ficelle est tendue : la vibration avance bien d'un pot à l'autre.";
    else if (n.e === 1) m += " Une ficelle lâche plie : la vibration se perd et le son passe très mal.";
    else if (n.e === 2) m += " Un doigt arrête la vibration : le son passe très mal.";
    else m += " Une ficelle qui touche un objet perd sa vibration contre lui : le son passe très mal.";
  }
  if (a.l !== n.l) m += n.l > a.l ? " Plus la ficelle est longue, plus le son s'affaiblit en route." : " Une ficelle plus courte affaiblit moins le son.";
  if (a.f !== n.f) m += " " + (n.f === 2 ? "La laine s'étire et adoucit la secousse : souvent, elle transmet moins bien qu'un fil fin." : n.f === 0 ? "Un fil fin et peu élastique, comme le fil de pêche, transmet souvent mieux." : "La ficelle de cuisine, fine et peu élastique, transmet souvent bien (mieux que la laine, souvent un peu moins bien que le fil de pêche).");
  return m;
}
function tf_pred(choix) {
  const dn = tf_donnees(); if (!ES || ES.mode !== "essai" || ES.anime || !dn) return;
  const a = ES.cur, n = ES.sel;
  if (tf_meme(a, n)) { tf_message("Tu n'as encore rien changé : change la ficelle, sa longueur ou le fil (boutons ‹ et ›), puis devine."); tf_voir(); return; }
  const A = tf_niveau(a), N = tf_niveau(n), vrai = N === A ? "pareil" : N > A ? "mieux" : "moins";
  const avant = Object.assign({}, a); ES.to = { e: n.e, l: n.l, f: n.f };
  tf_message("Tu as deviné. Regardons l'onde avancer sur la ficelle...");
  tf_anim(() => {
    const ok = choix === vrai; dn.essais++; if (ok) dn.bons++;
    let nouveau = 0, msg = ok ? "Bien deviné ! " : "Pas tout à fait, ce n'est pas grave. ";
    msg += vrai === "pareil" ? "C'est pareil : niveau " + N + " sur 5." : "Le niveau passe de " + A + " à " + N + " sur 5 : le son passe " + (vrai === "mieux" ? "mieux." : "moins bien.");
    msg += tf_explique(avant, n);
    const seulE = avant.l === n.l && avant.f === n.f && avant.e !== n.e && (avant.e === 0 || n.e === 0), seulL = avant.e === n.e && avant.f === n.f && avant.l !== n.l, seulF = avant.e === n.e && avant.l === n.l && avant.f !== n.f;
    if (seulE && !tf_num(dn.tendue)) { dn.tendue = tf_jour(); tf_donner(PIECES_VU); nouveau = PIECES_VU; }
    else if (seulL && !tf_num(dn.long)) { dn.long = tf_jour(); tf_donner(PIECES_VU); nouveau = PIECES_VU; }
    else if (seulF && !tf_num(dn.fil)) { dn.fil = tf_jour(); tf_donner(PIECES_VU); nouveau = PIECES_VU; }
    if (nouveau) msg += " Tu l'as vu : +" + nouveau + " pièces !" + tf_trophee();
    tf_sauf(() => sauver()); tf_message(msg);
    const cv = tf_g("tf_cv"); if (cv) cv.setAttribute("aria-label", "Deux pots reliés par une " + tf_nomReglage(n) + " : le son qui arrive est de niveau " + N + " sur 5");
    tf_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    tf_sauf(() => sonEffet(ok ? "soin" : "clic")); tf_voir();
  });
}
// --- le défi ---
function tf_defi() {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  tf_css(); tf_stop(); ST = null;
  const df = DEFIS[d.tour % DEFIS.length];
  ES = { mode: "defi", cur: { e: 1, l: 3, f: 2 }, sel: { e: 1, l: 3, f: 2 }, to: null, aff: -1, anime: false, jeton: 0, df, fini: false };
  let h = "<p class='ate_p tf_intro'><b>🏅 Défi : le message passe</b> : " + esc(df.txt) + " Essaie autant que tu veux, sans rien perdre.</p>" + CV;
  h += "<p class='ate_p' id='tf_best' style='text-align:center;font-weight:700' aria-live='polite'></p><p class='ate_dom' id='tf_msg' role='status' aria-live='polite'>Pour l'instant, la ficelle est lâche, longue et en laine : le message passe mal. Règle le téléphone, puis appuie sur « Essayer ce réglage ».</p>" + tf_selecteurs();
  h += "<div class='tf_rg'><button type='button' class='ate_b ate_v' id='tf_ok'>1. Essayer ce réglage</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => tf_fiches() }, { t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() }];
  o.fenetre("Défi : le message passe", h, b, "Défi : le message passe. " + df.txt + " Appuie sur 1 pour essayer le réglage.", { "1": () => tf_essayerDefi() });
  tf_branche(); tf_g("tf_ok").addEventListener("click", () => tf_essayerDefi());
  tf_maj();
}
function tf_reussi(df, n) { return tf_niveau(n) >= df.min && (!df.long || LONGS[n.l].m >= df.long) && (!df.fil || FILS[n.f].id === df.fil); }
function tf_essayerDefi() {
  const dn = tf_donnees(); if (!ES || ES.mode !== "defi" || ES.anime || ES.fini || !dn) return;
  const n = ES.sel; ES.to = { e: n.e, l: n.l, f: n.f };
  tf_message("Regardons l'onde avancer sur la ficelle...");
  tf_anim(() => {
    const N = tf_niveau(n), df = ES.df; if (N > dn.best) dn.best = N;
    let msg = "Le son qui arrive : niveau " + N + " sur 5 (" + tf_nomReglage(n) + ").";
    if (tf_reussi(df, n)) {
      ES.fini = true; msg += " Le message passe : bravo !";
      if (!tf_num(dn.defi)) { dn.defi = tf_jour(); tf_donner(PIECES_DEFI); tf_sauf(() => ajouterAuJournal("J'ai réglé mon téléphone à ficelle pour que le message passe bien, à l'atelier.")); msg += " Tu gagnes " + PIECES_DEFI + " pièces !" + tf_trophee(); }
      const r = tf_g("tf_ok"); if (r) { r.textContent = "Un autre défi"; r.onclick = () => { dn.tour++; tf_sauf(() => sauver()); tf_defi(); }; r.disabled = false; }
    } else {
      msg += " Pas encore, ce n'est pas grave.";
      if (n.e !== 0) msg += " La ficelle est-elle bien tendue, sans doigt ni objet ?";
      else if (df.long && LONGS[n.l].m < df.long) msg += " Ici il faut une ficelle d'au moins " + df.long + " mètres.";
      else if (df.fil && FILS[n.f].id !== df.fil) msg += " Ici il faut du fil de laine.";
      else if (df.long) msg += " Pour ce défi, la ficelle doit rester longue : essaie un fil plus fin.";
      else if (df.fil) msg += " Pour ce défi, il faut de la laine : essaie une ficelle plus courte.";
      else msg += " Essaie une ficelle plus courte ou un fil plus fin.";
    }
    tf_sauf(() => sauver()); tf_message(msg);
    tf_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(msg, { origine: "atelier" }); });
    tf_sauf(() => sonEffet(ES.fini ? "soin" : "clic")); tf_voir();
  });
}

// ---------- les fiches ----------
function tf_fiches(id) {
  const o = tf_ou(), d = tf_donnees(); if (!o || !d) return;
  tf_css(); tf_stop(); ES = null; ST = null;
  if (!id) {
    const h = "<p class='ate_p'>Quatre petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + tf_nbVues(d) + " sur 4 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => tf_fiches(k) }));
    b.push({ t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => tf_fiches(k); });
    return o.fenetre("Les fiches du téléphone à ficelle", h, b, "Les fiches du téléphone à ficelle. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; tf_donner(PIECES_FICHE); tf_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + tf_trophee(); }
  const h = (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "") + "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (id === "tendue" ? "<p class='ate_p'><b>Sécurité :</b> " + esc(SECURITE) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => tf_fiches() }, { t: "Le téléphone", cl: "ate_g", f: () => tf_accueil() }];
  o.fenetre(F.nom, h, b, F.nom + ". " + rec + " " + F.t, { "1": () => tf_fiches() });
}
function telficelleOuvrir() { tf_accueil(); }

// ---------- l'onglet « Téléphone » du carnet ----------
function telficelleHtml() {
  const d = tf_donnees();
  let h = "<div id='tf_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>📞 Le téléphone à ficelle</h3><button type='button' class='k_btn' onclick='telficelleEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le téléphone à ficelle apparaît quand une partie est lancée.</p></div>";
  tf_css();
  h += "<p>À l'atelier de Charlie, deux pots de yaourt et une ficelle : la voix fait vibrer le fond du pot, et la vibration voyage le long de la ficelle tendue. Fabriqué : <b>" + (tf_fabrique(d) ? "oui" : "pas encore") + "</b> · devinettes justes : <b>" + d.bons + " sur " + d.essais + "</b> · ficelle tendue ou pas : <b>" + (tf_num(d.tendue) ? "vu" : "pas encore") + "</b> · longueur : <b>" + (tf_num(d.long) ? "vu" : "pas encore") + "</b> · sorte de fil : <b>" + (tf_num(d.fil) ? "vu" : "pas encore") + "</b> · défi : <b>" + (tf_num(d.defi) ? "réussi" : "pas encore") + "</b> · fiches lues : <b>" + tf_nbVues(d) + " sur 4</b>" + (telficelleComplet(tf_partie()) ? " · 🏆 Trophée « Allô ficelle »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE + " " + SECURITE_PLUS) + "</p>";
  const im = tf_image(); if (im && (tf_fabrique(d) || d.essais)) h += "<img class='tf_im' alt='Deux pots de yaourt reliés par une ficelle tendue, une onde bleue avance le long de la ficelle' src='" + im + "'>";
  IDS_FICHES.forEach(k => {
    h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>";
  });
  return h + "</div>";
}
function telficelleEcouter() { tf_sauf(() => { const el = document.getElementById("tf_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "telficelle" }); }); }

function telficelleEssais() {
  return { donnees: tf_donnees, accueil: tf_accueil, fab: tf_fab, essai: tf_essai, defi: tf_defi, fiches: tf_fiches, etat: () => ES, niveau: tf_niveau, html: telficelleHtml, pred: tf_pred, regler: tf_regler, essayer: tf_essayerDefi, defis: DEFIS, etats: ETATS, longs: LONGS, fils: FILS };
}
window.telficelleOuvrir = telficelleOuvrir; window.telficelleHtml = telficelleHtml; window.telficelleEcouter = telficelleEcouter; window.telficelleComplet = telficelleComplet; window.telficelleEssais = telficelleEssais;
tf_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("telficelle", "Téléphone à ficelle", telficelleHtml, "village"); });
})();
