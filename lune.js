// lune.js : LE CALENDRIER DE LA LUNE (A-FAIRE section 40, Codeur 189).
// La Lune du ciel (le disque du shader de ambiance.js, aucun objet 3D de plus) a une vraie PHASE qui dépend du numéro du jour du jeu (ambiance.jour) : un cycle de 29,53 jours.
// Le jour 0 au soir, c'est un tout petit premier croissant (« âge » de 2,9 jours). Hémisphère nord : la Lune qui grandit est éclairée à DROITE (premier croissant, premier quartier),
// celle qui diminue est éclairée à GAUCHE. La nouvelle lune se voit à peine (on la distingue très peu). La phase du ciel et celle du cahier viennent de la MÊME fonction (lunePhase).
// Le soir (de 20 h au lever du Soleil à 6 h, ciel sans pluie ni neige), une invite douce « Regarde la Lune ce soir » (touche E) ouvre le cahier de Lune : la phase du soir est dessinée, expliquée, et on peut la
// noter dans le cahier (un soir par jour du jeu au plus). Le cahier montre tous les soirs notés dans l'ordre : on voit les croissants grandir puis diminuer. 4 fiches vraies, défi doux
// (8 soirs différents notés), trophée, onglet « Lune » du carnet (famille Ciel).
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, ambiance.js, regles.js, parents.js)
//   lunePhaseCiel(jour, heure) -> phase de 0 à 1 (0 nouvelle lune, 0,25 premier quartier, 0,5 pleine lune, 0,75 dernier quartier) : appelée par ambiance.js à chaque image
//   luneProche(p) -> null ou { texte, faire } ; luneHtml() / luneEcouter() : onglet du carnet ; luneComplet(partie) : trophée ; luneEssais()
//   window.luneForcer(phase 0..1 | null) : pour les essais, force la phase (le ciel et le cahier la suivent) ; null remet le calcul normal.
// DONNÉES : partie.lune = { v, soirs: { numéro du soir : phase en millièmes }, lues: { id fiche : 1 }, defi }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_SOIR = 2, PIECES_DEFI = 10, NB_DEFI = 8, CYCLE = 29.53, DECALAGE = 2;   // DECALAGE : âge de la Lune le jour 0 (jours) : un premier croissant
const TAILLE_IMG = 360;

// ---------- la phase ----------
let forcee = null;
function ln_nb(x, a, b, d) { return (typeof x === "number" && isFinite(x)) ? Math.max(a, Math.min(b, Math.floor(x))) : d; }
function ln_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ln_heure() { const a = ln_amb(); return a && typeof a.heure === "number" && isFinite(a.heure) ? a.heure : 10; }
function ln_jour() { const a = ln_amb(); return a && typeof a.jour === "number" && isFinite(a.jour) ? Math.max(0, Math.floor(a.jour)) : 0; }
// le « soir » : de midi à minuit, c'est le jour en cours ; après minuit (le compteur de jour a avancé), la nuit appartient encore au soir d'hier
function ln_soir(jour, heure) { return heure >= 12 ? jour : Math.max(0, jour - 1); }
function lunePhase(jour, heure) {
  if (forcee != null) return forcee;
  const j = Math.max(0, +jour || 0), h = isFinite(heure) ? heure : 10;
  const t = ln_soir(j, h) + (h >= 12 ? h : h + 24) / 24;   // le temps compté en jours, qui continue après minuit
  return (((t + DECALAGE) % CYCLE) + CYCLE) % CYCLE / CYCLE;
}
function lunePhaseCiel(jour, heure) { return lunePhase(jour, heure); }
function ln_fraction(p) { return (1 - Math.cos(p * 2 * Math.PI)) / 2; }   // la part éclairée (0 à 1)
// huit noms (âge de la Lune en jours : 0, 1 à 6, 7, 8 à 13, 14-15, 16 à 21, 22, 23 à 28)
const NOMS = [
  { id: "nouvelle", nom: "nouvelle lune", fin: 1.0 / CYCLE, dit: "La Lune est presque invisible : sa face éclairée par le Soleil est tournée de l'autre côté, vers l'espace. On ne la voit presque pas." },
  { id: "pc", nom: "premier croissant", fin: 6.4 / CYCLE, dit: "Un fin croissant éclairé à droite, qui grandit chaque soir." },
  { id: "pq", nom: "premier quartier", fin: 8.4 / CYCLE, dit: "La moitié de la Lune est éclairée, à droite. En ajoutant une barre droite, on forme un p." },
  { id: "gc", nom: "Lune gibbeuse qui grandit", fin: 13.8 / CYCLE, dit: "Plus qu'une moitié éclairée, à droite : elle s'arrondit presque." },
  { id: "pleine", nom: "pleine lune", fin: 15.8 / CYCLE, dit: "Tout le disque est éclairé : une Lune bien ronde." },
  { id: "gd", nom: "Lune gibbeuse qui diminue", fin: 21.2 / CYCLE, dit: "Plus qu'une moitié éclairée, mais à gauche : la partie éclairée diminue chaque soir." },
  { id: "dq", nom: "dernier quartier", fin: 23.2 / CYCLE, dit: "La moitié de la Lune est éclairée, à gauche. En ajoutant une barre droite, on forme un d." },
  { id: "dc", nom: "dernier croissant", fin: 28.5 / CYCLE, dit: "Un fin croissant éclairé à gauche, qui s'amincit chaque soir." },
  { id: "nouvelle", nom: "nouvelle lune", fin: 2, dit: "" }
];
function ln_nom(p) { p = ((+p || 0) % 1 + 1) % 1; for (const n of NOMS) if (p < n.fin) return n.id === "nouvelle" && p > 0.5 ? NOMS[0] : n; return NOMS[0]; }
function ln_majuscule(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function ln_pourcent(p) { return Math.round(ln_fraction(p) * 100); }

// ---------- petits outils ----------
function ln_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ln_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function ln_donner(n) { const p = ln_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ln_sauf(() => majEquipe()); ln_sauf(() => sonEffet("piece")); } }
function ln_trophee() {
  let tro = ""; const p = ln_partie();
  ln_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}

// ---------- les 4 fiches (vraies) ----------
const FICHES = [
  { id: "forme", titre: "La Lune ne change pas de forme",
    s: "La Lune est toujours une grosse boule de roche, toujours ronde. Elle ne rétrécit pas et ne grossit pas : ce qui change, c'est la partie que nous voyons éclairée. Le reste est dans l'ombre et on le voit très mal. La Lune n'a aucun pouvoir : elle ne change ni le temps qu'il fait, ni les rêves, ni les humeurs. Elle bouge juste doucement dans le ciel, et c'est à cause d'elle que la mer monte et descend (les marées)." },
  { id: "soleil", titre: "Une Lune éclairée par le Soleil",
    s: "La Lune ne fabrique pas de lumière : elle est éclairée par le Soleil, comme un ballon éclairé par une lampe. Toujours, une moitié de la Lune est éclairée. Mais la Lune tourne autour de la Terre en environ 27 jours, et selon l'endroit où elle se trouve, nous voyons cette moitié éclairée entièrement, en partie, ou pas du tout. Pour retrouver la même forme dans le ciel, il faut environ 29 jours et demi : c'est la durée d'un cycle, et c'est de là que vient le mot « mois »." },
  { id: "noms", titre: "Les noms des phases",
    s: "Nouvelle lune : on la voit à peine, la face éclairée est de l'autre côté. Puis le premier croissant, qui grandit. Premier quartier : la moitié du disque est éclairée. Ensuite la Lune gibbeuse qui grandit, presque ronde. Pleine lune : tout le disque est éclairé. Puis la gibbeuse qui diminue, le dernier quartier (à nouveau une moitié), le dernier croissant, et on revient à la nouvelle lune. Un quartier, c'est un quart du tour de la Lune autour de la Terre, pas un quart du disque : on en voit la moitié. Parfois, on peut même voir la Lune en plein jour." },
  { id: "pd", titre: "Le truc du p et du d",
    s: "Dans l'hémisphère nord (en France, par exemple), la Lune qui grandit est éclairée à droite, celle qui diminue est éclairée à gauche. Pour t'en souvenir, ajoute une barre droite à la partie éclairée : si tu formes un p, c'est le premier quartier (la Lune grandit) ; si tu formes un d, c'est le dernier quartier (la Lune diminue). Dans l'hémisphère sud, de l'autre côté de la Terre, la Lune apparaît à l'envers : le truc ne marche pas." }
];
const F_IDS = FICHES.map(f => f.id);
const PRUDENCE = "On regarde la Lune le soir avec un adulte, dehors, bien couvert. Jamais le Soleil : on ne le regarde pas en face, même avec des jumelles.";

// ---------- les données (anciennes sauvegardes comprises) ----------
function ln_donnees() {
  const p = ln_partie(); if (!p) return null;
  let d = p.lune;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.lune = {};
  d.v = 1;
  if (!d.soirs || typeof d.soirs !== "object" || Array.isArray(d.soirs)) d.soirs = {};
  for (const k of Object.keys(d.soirs)) {
    const n = +k, v = d.soirs[k];
    if (!(n >= 0 && n <= 99999) || Math.floor(n) !== n || typeof v !== "number" || !isFinite(v)) delete d.soirs[k]; else d.soirs[k] = Math.max(0, Math.min(999, Math.floor(v)));
  }
  const ks = Object.keys(d.soirs).map(Number).sort((a, b) => a - b);
  while (ks.length > 400) delete d.soirs[ks.shift()];
  if (!d.lues || typeof d.lues !== "object" || Array.isArray(d.lues)) d.lues = {};
  for (const k of Object.keys(d.lues)) if (F_IDS.indexOf(k) < 0 || !d.lues[k]) delete d.lues[k]; else d.lues[k] = 1;
  d.defi = d.defi ? 1 : 0;
  return d;
}
function ln_nbSoirs(d) { return d ? Object.keys(d.soirs).length : 0; }
function ln_nbLues(d) { return d ? F_IDS.filter(k => d.lues[k]).length : 0; }
function luneComplet(p) { try { const d = p && p.lune; return !!d && !!d.defi && F_IDS.every(k => d.lues && d.lues[k]); } catch (e) { return false; } }
function ln_defiTxt(d) { return d.defi ? "Défi réussi : " + NB_DEFI + " soirs de Lune notés dans ton cahier !" : "Défi doux : noter " + NB_DEFI + " soirs différents dans ton cahier (" + Math.min(ln_nbSoirs(d), NB_DEFI) + " sur " + NB_DEFI + ")."; }
function ln_nuit() { const h = ln_heure(); return h >= 20 || h < 6; }   // Codeur 197 : jusqu'au lever du Soleil (6 h), tant que la Lune est levée (ln_leveeOk)
function ln_leveeOk() { const a = ln_amb(); return !a || typeof a.altLune !== "number" || a.altLune > 0.06; }   // Codeur 192 : l'invite seulement si la Lune est levée
function ln_ciel() { return ln_sauf(() => { const m = ambiance.meteoActuelle(); return m !== "pluie" && m !== "orage" && m !== "neige"; }) !== false; }

// ---------- le dessin d'une Lune (canvas 2D) ----------
// c : contexte ; centre (cx, cy), rayon R, phase p. Le côté éclairé est à droite quand la Lune grandit (p < 0,5), à gauche sinon.
function ln_lune(c, cx, cy, R, p) {
  const droite = p < 0.5 ? 1 : -1, k = Math.cos(p * 2 * Math.PI), N = 48;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = "#232c46"; c.fill();   // la partie dans l'ombre, à peine visible
  c.strokeStyle = "rgba(190,205,240,.55)"; c.lineWidth = Math.max(1, R / 28); c.stroke();
  if (ln_fraction(p) > 0.004) {
    c.beginPath();
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; const x = cx + droite * R * Math.cos(a), y = cy + R * Math.sin(a); if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); }   // le bord éclairé : demi-cercle
    for (let i = N; i >= 0; i--) { const a = -Math.PI / 2 + Math.PI * i / N; const x = cx + droite * R * k * Math.cos(a), y = cy + R * Math.sin(a); c.lineTo(x, y); }   // la limite entre ombre et lumière : demi-ellipse
    c.closePath(); c.fillStyle = "#f2efdc"; c.fill();
    c.save(); c.clip();   // quelques taches grises (les « mers » de la Lune), seulement sur la partie éclairée
    c.fillStyle = "rgba(150,148,130,.38)";
    [[-0.3, -0.35, 0.28], [0.2, -0.1, 0.22], [-0.15, 0.3, 0.2], [0.38, 0.35, 0.14], [-0.5, 0.0, 0.12], [0.1, -0.55, 0.12]].forEach(q => { c.beginPath(); c.arc(cx + q[0] * R, cy + q[1] * R, q[2] * R, 0, 7); c.fill(); });
    c.restore();
  }
  c.restore();
}
function ln_fond(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0d1226"); g.addColorStop(1, "#1d2a4a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 26; i++) { const a = Math.sin(i * 12.9898 + 1.3) * 43758.5453, b = Math.sin(i * 78.233 + 0.7) * 24634.6345; c.beginPath(); c.arc((a - Math.floor(a)) * w, (b - Math.floor(b)) * h, 0.8 + (i % 3) * 0.5, 0, 7); c.fill(); }
}
function ln_imgSoir(p, larg) {   // la Lune du soir, grande
  return ln_sauf(() => { const cv = document.createElement("canvas"); cv.width = larg; cv.height = larg; const c = cv.getContext("2d"); ln_fond(c, larg, larg); ln_lune(c, larg / 2, larg / 2, larg * 0.36, p); return cv.toDataURL("image/png"); }) || "";
}
function ln_soirsTries(d) { return Object.keys(d.soirs).map(Number).sort((a, b) => a - b); }
function ln_imgCahier(d, larg) {   // la rangée des soirs notés : on voit les croissants grandir puis diminuer
  return ln_sauf(() => {
    const ks = ln_soirsTries(d).slice(-36), col = 6, cell = larg / col, lig = Math.max(1, Math.ceil(ks.length / col)), h = Math.round(lig * cell * 1.2);
    const cv = document.createElement("canvas"); cv.width = larg; cv.height = h; const c = cv.getContext("2d"); ln_fond(c, larg, h);
    c.textAlign = "center"; c.fillStyle = "#e8ecf8"; c.font = "bold " + Math.round(cell * 0.15) + "px system-ui,sans-serif";
    ks.forEach((n, i) => { const x = (i % col) * cell + cell / 2, y = Math.floor(i / col) * cell * 1.2 + cell * 0.48; ln_lune(c, x, y, cell * 0.34, d.soirs[n] / 1000); c.fillText("Jour " + (n + 1), x, y + cell * 0.34 + cell * 0.2); });
    return { u: cv.toDataURL("image/png"), h };
  });
}
function ln_alt(d) {
  const ks = ln_soirsTries(d).slice(-36);
  return ks.length ? "Cahier de Lune : " + ks.map(n => "jour " + (n + 1) + ", " + ln_nom(d.soirs[n] / 1000).nom).join(" ; ") : "Cahier de Lune encore vide";
}
function ln_phraseSoir(p) { const n = ln_nom(p); return "Ce soir : " + n.nom + ". " + n.dit + (ln_pourcent(p) > 0 ? " Environ " + ln_pourcent(p) + " % du disque est éclairé." : ""); }

// ---------- fenêtre ----------
const ME = { fenetre: false };
let fond = null, cleTouche = null, etatAvant = "pre";
function ln_css() {
  if (document.getElementById("ln_css")) return;
  const s = document.createElement("style"); s.id = "ln_css";
  s.textContent =
    "#ln_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,14,30,.85);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ln_boite{background:#f1f0ea;color:#23283a;border-radius:16px;border:6px solid #4a5a8a;padding:16px;width:100%;max-width:620px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.45)}" +
    "#ln_boite h2{margin:0 0 8px;text-align:center}.ln_p{margin:6px 0;line-height:1.45}.ln_s{font-size:.9em;opacity:.88}.ln_ok{color:#1f6a3a;font-weight:700}" +
    ".ln_im{display:block;border-radius:12px;border:3px solid #4a5a8a;margin:8px auto;width:min(100%,360px);height:auto}@media (min-width:561px) and (min-height:521px){.ln_im:not(.ln_ic){max-height:30vh;width:auto;max-width:100%}}.ln_ic{width:min(100%,560px)}" +
    ".ln_nav,.ln_act{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.ln_act{margin:10px 0}" +   /* Codeur 192 (N28-3) : les actions (Noter, Cahier, Fiches) sont dans le corps de la fenêtre (.ln_act) ; le pied collant (.ln_nav) ne garde que Écouter et Fermer (et Retour) */
    ".ln_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#dde2f0;color:#23283a}" +
    ".ln_b.ln_v{background:#3d4f8a;color:#fff}.ln_b.ln_g{background:#66707a;color:#fff}.ln_b[disabled]{opacity:.5;cursor:default}.ln_b:focus{outline:3px solid #d58a1a}" +
    "@media (max-width:560px){#ln_boite{padding:12px}.ln_im:not(.ln_ic){max-height:21vh;width:auto;max-width:100%}}@media (max-height:520px){.ln_im{max-height:46vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function ln_touches() { try { return touches; } catch (e) { return {}; } }
function ln_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  ln_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function ln_fenetre(titre, html, boutons, texteVoix, touchesF) {
  ln_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  ln_sauf(() => { for (const k in ln_touches()) ln_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "ln_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ln_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ln_nav"; b.appendChild(nav);
  const act = document.createElement("div"); act.className = "ln_act"; act.setAttribute("role", "group"); act.setAttribute("aria-label", "Actions");
  const marque = b.querySelector("#ln_marque"); if (marque) marque.replaceWith(act); else b.insertBefore(act, nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ln_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    (x.nav ? nav : act).appendChild(bt);
  });
  if (!act.firstChild) act.remove();
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ln_b ln_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "lune" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ln_b ln_g"; fer.id = "ln_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => ln_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ln_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function ln_versCarnet() {
  ln_fermer(); ln_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "lune"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le soir : regarder, dessiner, noter ----------
function ln_accueil(msg) {
  const d = ln_donnees(); if (!d) return;
  const p = lunePhase(ln_jour(), ln_heure()), soir = ln_soir(ln_jour(), ln_heure()), note = d.soirs[soir] != null, n = ln_nom(p);
  const alt = "Dessin de la Lune de ce soir : " + n.nom + ", " + ln_pourcent(p) + " pour cent du disque éclairé" + (ln_pourcent(p) > 1 ? ", côté " + (p < 0.5 ? "droit" : "gauche") : "");
  const html = "<p class='ln_p'>Regarde la Lune ce soir ! Voici ce que tu vois dans le ciel.</p>" +
    "<img class='ln_im' width='" + TAILLE_IMG + "' height='" + TAILLE_IMG + "' alt='" + esc(alt) + "' src='" + ln_imgSoir(p, TAILLE_IMG) + "'>" +
    "<p class='ln_p'><b>" + esc(ln_majuscule(n.nom)) + "</b></p><p class='ln_p'>" + esc(ln_phraseSoir(p)) + "</p>" +
    "<p class='ln_p ln_ok' id='ln_msg' role='status' aria-live='polite'>" + esc(msg || (note ? "Ce soir est déjà dans ton cahier. Reviens demain soir !" : "Tu peux dessiner cette Lune dans ton cahier.")) + "</p><span id='ln_marque'></span>" +
    "<p class='ln_p ln_s'>" + esc(ln_defiTxt(d)) + "</p><p class='ln_p ln_s'>" + esc(PRUDENCE) + "</p>";
  ln_fenetre("La Lune ce soir", html, [
    { t: note ? "Déjà dans le cahier" : "Noter ce soir (1)", id: "ln_noter", cl: "ln_v", off: note, f: () => ln_noter() },
    { t: "Mon cahier de Lune (2)", id: "ln_cahier", f: () => ln_cahier() },
    { t: "Les fiches (3)", id: "ln_fiches", f: () => ln_fiche(0) }
  ], "La Lune ce soir. " + ln_phraseSoir(p) + (note ? " Ce soir est déjà dans ton cahier." : " Tu peux dessiner cette Lune dans ton cahier."), { "1": () => ln_noter(), "2": () => ln_cahier(), "3": () => ln_fiche(0) });
}
function ln_noter() {
  const d = ln_donnees(); if (!d) return;
  const j = ln_jour(), h = ln_heure(), soir = ln_soir(j, h);
  if (d.soirs[soir] != null) { ln_accueil("Ce soir est déjà dans ton cahier."); return; }
  const p = lunePhase(j, h); d.soirs[soir] = Math.max(0, Math.min(999, Math.floor(p * 1000)));
  let plus = "C'est noté : " + ln_nom(p).nom + " ! +" + PIECES_SOIR + " pièces.";
  ln_donner(PIECES_SOIR);
  ln_sauf(() => ajouterAuJournal("J'ai dessiné la Lune ce soir dans mon cahier : " + ln_nom(p).nom + "."));
  if (!d.defi && ln_nbSoirs(d) >= NB_DEFI) { d.defi = 1; ln_donner(PIECES_DEFI); plus += " Défi réussi : " + NB_DEFI + " soirs notés ! +" + PIECES_DEFI + " pièces."; ln_sauf(() => ajouterAuJournal("J'ai noté " + NB_DEFI + " soirs de Lune dans mon cahier.")); }
  plus += ln_trophee();
  ln_sauf(() => sauver()); ln_sauf(() => sonEffet("soin"));
  ln_accueil(plus);
}
function ln_cahier() {
  const d = ln_donnees(); if (!d) return;
  const im = ln_imgCahier(d, 540), nb = ln_nbSoirs(d);
  const html = (nb ? "<p class='ln_p'>Voici les soirs que tu as notés, dans l'ordre. Regarde bien : la partie éclairée grandit, puis elle diminue.</p><img class='ln_im ln_ic' width='540' height='" + (im ? im.h : 120) + "' alt='" + esc(ln_alt(d)) + "' src='" + (im ? im.u : "") + "'>" : "<p class='ln_p'>Ton cahier est encore vide. Le soir, regarde la Lune et dessine-la : les soirs notés s'alignent ici.</p>") +
    "<p class='ln_p ln_s'>" + esc(ln_defiTxt(d)) + "</p>";
  ln_fenetre("Mon cahier de Lune", html, [{ t: "Retour (1)", cl: "ln_v", nav: 1, f: () => (ln_nuit() ? ln_accueil() : ln_fermer()) }],
    nb ? "Mon cahier de Lune. " + ln_alt(d) + ". " + ln_defiTxt(d) : "Mon cahier de Lune est encore vide. " + ln_defiTxt(d), { "1": () => (ln_nuit() ? ln_accueil() : ln_fermer()) });
}
function ln_fiche(i) {
  const d = ln_donnees(); if (!d) return;
  const k = ((i % FICHES.length) + FICHES.length) % FICHES.length, F = FICHES[k];
  const nouveau = !d.lues[F.id]; d.lues[F.id] = 1;
  let tro = ""; if (nouveau) { ln_sauf(() => sauver()); tro = ln_trophee(); }   // Codeur 191 (N28-1) : la fiche qui complète le trophée le dit (avant : trophée gagné en silence)
  const ex = F.id === "pd" ? "<img class='ln_im ln_ic' width='540' height='160' alt='Deux dessins : à gauche la Lune éclairée à droite avec une barre qui forme un p, premier quartier ; à droite la Lune éclairée à gauche avec une barre qui forme un d, dernier quartier' src='" + ln_imgPD() + "'>" : "";
  ln_fenetre("Fiche " + (k + 1) + " sur " + FICHES.length + " : " + F.titre, ex + (tro ? "<p class='ln_p ln_ok' role='status'>" + esc(tro.trim()) + "</p>" : "") + "<p class='ln_p'>" + esc(F.s) + "</p><p class='ln_p ln_s'>" + esc(PRUDENCE) + "</p><p class='ln_p ln_s'>Fiches lues : " + ln_nbLues(d) + " sur " + FICHES.length + ".</p>",
    [{ t: "Fiche suivante (1)", cl: "ln_v", f: () => ln_fiche(k + 1) }, { t: "Mon cahier (2)", f: () => ln_cahier() }, { t: "Retour (3)", nav: 1, f: () => (ln_nuit() ? ln_accueil() : ln_fermer()) }],
    F.titre + ". " + F.s, { "1": () => ln_fiche(k + 1), "2": () => ln_cahier(), "3": () => (ln_nuit() ? ln_accueil() : ln_fermer()) });
}
let imgPD = null;
function ln_imgPD() {   // le dessin du p (premier quartier, éclairé à droite) et du d (dernier quartier, éclairé à gauche), avec la barre
  if (imgPD != null) return imgPD;
  imgPD = ln_sauf(() => {
    const cv = document.createElement("canvas"); cv.width = 540; cv.height = 160; const c = cv.getContext("2d"); ln_fond(c, 540, 160);
    [[135, 0.25, "p", "premier quartier"], [405, 0.75, "d", "dernier quartier"]].forEach(q => {
      const x = q[0], y = 68, R = 48; ln_lune(c, x, y, R, q[1]);
      c.strokeStyle = "#ffd36a"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y - R); c.lineTo(x, y + R + 18); c.stroke();   // la barre droite
      c.fillStyle = "#e8ecf8"; c.textAlign = "center"; c.font = "bold 20px system-ui,sans-serif"; c.fillText(q[3] + " : " + q[2], x, 150);
    });
    return cv.toDataURL("image/png");
  }) || "";
  return imgPD;
}

// ---------- l'invite ----------
function luneProche(p) {
  if (!p || ME.fenetre || !ln_nuit() || !ln_ciel() || !ln_leveeOk()) return null;
  const d = ln_donnees(); if (!d) return null;
  return { texte: "Appuie sur E pour regarder la Lune " + (ln_heure() < 6 ? "avant l'aube" : "ce soir"), faire: () => ln_accueil() };
}

// ---------- l'onglet « Lune » du carnet ----------
function luneHtml() {
  const d = ln_donnees();
  let h = "<div id='ln_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌙 Le calendrier de la Lune</h3><button type='button' class='k_btn' onclick='luneEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le cahier de Lune apparaît quand une partie est lancée.</p></div>";
  h += "<p>La Lune ne change pas de forme : on voit plus ou moins sa partie éclairée par le Soleil. Le soir, appuie sur E dehors pour regarder la Lune et la dessiner dans ton cahier. Le cycle dure environ 29 jours et demi.</p>";
  h += "<p><b>" + esc(ln_defiTxt(d)) + "</b></p>";
  const im = ln_imgCahier(d, 540), nb = ln_nbSoirs(d);
  h += nb ? "<img style='display:block;max-width:100%;height:auto;border-radius:12px;border:3px solid #4a5a8a;margin:8px 0' width='540' height='" + (im ? im.h : 120) + "' alt='" + esc(ln_alt(d)) + "' src='" + (im ? im.u : "") + "'>" : "<p><i>Ton cahier est encore vide.</i></p>";
  FICHES.forEach(F => { h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a'><b>" + esc(F.titre) + "</b><br>" + esc(F.s) + "</div>"; });
  return h + "<p style='font-size:.9em'>" + esc(PRUDENCE) + "</p></div>";
}
function luneEcouter() { ln_sauf(() => { const el = document.getElementById("ln_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "lune" }); }); }

function luneEssais() {
  return { donnees: ln_donnees(), fenetre: ME.fenetre, phase: lunePhase(ln_jour(), ln_heure()), nom: ln_nom(lunePhase(ln_jour(), ln_heure())).nom, nuit: ln_nuit(), accueil: ln_accueil, noter: ln_noter, cahier: ln_cahier, fiche: ln_fiche, noms: ln_nom, phaseDe: lunePhase, soir: () => ln_soir(ln_jour(), ln_heure()) };
}

ln_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("lune", "Lune", luneHtml, "ciel"); });
window.luneForcer = function (v) { forcee = (typeof v === "number" && isFinite(v)) ? ((v % 1) + 1) % 1 : null; return forcee; };
window.lunePhaseCiel = lunePhaseCiel; window.luneProche = luneProche; window.luneComplet = luneComplet; window.luneHtml = luneHtml; window.luneEcouter = luneEcouter; window.luneEssais = luneEssais;
})();
