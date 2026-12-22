// recompenses-jour.js (Codeur 445) : le calendrier des récompenses de connexion, tout en douceur.
// Un cycle de 7 cases, visibles à l'avance : jour 1 = 50 pièces, 2 = 3 paniers, 3 = 1 bon panier, 4 = 100 pièces, 5 = 2 petits soins, 6 = 3 fruits,
// 7 = un halo pour le compagnon (le premier halo du défi du jour que l'on n'a pas encore ; sinon 300 pièces) + 1 très bon panier. Puis le cycle recommence.
// RÈGLES : une récompense par jour calendaire (date LOCALE), à prendre avec « Prendre ». Un jour raté ne fait RIEN perdre : on reprend à la case suivante.
// Horloge reculée : la date d'aujourd'hui doit être PLUS TARD que le dernier jour pris, sinon rien à prendre avant d'avoir rattrapé.
// La fenêtre s'ouvre toute seule une fois par jour (en jeu libre, état « pre », jamais en combat) mais JAMAIS pour un nouveau joueur
// (premier lancement : intro et tutoriel pas finis, pas encore de combat ni de capture) ni tant qu'un dialogue de l'histoire est en cours. Le menu a aussi un bouton.
// DONNÉES : partie.recompJour = { dernier: "AAAA-MM-JJ", total: nombre de récompenses prises, auto: "AAAA-MM-JJ" du dernier affichage automatique }.
// La case du jour = total % 7. Anciennes sauvegardes : la clé est créée au premier usage (rien d'autre n'est touché).
// INTERFACE : window.RECOMPENSES_JOUR = { etat(), ouvrir(options), fermer(), prendre(), TABLE } ; window.ouvrirRecompensesJour (menu.js).
(function () {
  "use strict";
  const NB = 7;
  const TABLE = [
    { ico: "🪙", texte: "50 pièces", pieces: 50 },
    { ico: "🧺", texte: "3 paniers", paniers: 3 },
    { ico: "🧺", texte: "1 bon panier", objets: { panierBon: 1 } },
    { ico: "🪙", texte: "100 pièces", pieces: 100 },
    { ico: "❤️", texte: "2 petits soins", objets: { soinPetit: 2 } },
    { ico: "🍎", texte: "3 fruits", objets: { fruit: 3 } },
    { ico: "✨", texte: "Un halo pour ton compagnon", halo: true, objets: { panierTresBon: 1 }, plus: "+ 1 très bon panier" },
  ];
  const PIECES_SANS_HALO = 300;

  function T(s) { try { return typeof tr === "function" ? tr(s) : s; } catch (e) { return s; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function aujourdhui() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  const dateOk = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
  function partieNow() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
  function etatNow() { try { return etat; } catch (e) { return ""; } }

  function donnees() {
    const p = partieNow(); if (!p) return null;
    let r = p.recompJour;
    if (!r || typeof r !== "object" || Array.isArray(r)) r = p.recompJour = {};
    if (!dateOk(r.dernier)) r.dernier = "";
    if (!dateOk(r.auto)) r.auto = "";
    if (!Number.isInteger(r.total) || r.total < 0) r.total = 0;
    if (r.total > 999999) r.total = 999999;
    return r;
  }
  function haloLibre() {   // le halo du dernier jour : le premier halo des défis du jour que l'on n'a pas encore
    try { const D = window.DEFIS_DU_JOUR, p = D.etat(); return D.HALOS.find(h => !h.coll && !p.halos.includes(h.id)) || null; } catch (e) { return null; }
  }
  // la récompense réelle d'une case (le halo dépend de ce que l'on possède)
  function recompense(i) {
    const c = TABLE[i], r = { ico: c.ico, texte: c.texte, pieces: c.pieces || 0, paniers: c.paniers || 0, objets: c.objets || null, halo: null };
    if (c.halo) {
      const h = haloLibre();
      if (h) { r.halo = h; r.texte = h.nom; r.ico = "✨"; r.plus = c.plus; }
      else { r.pieces = PIECES_SANS_HALO; r.texte = "300 pièces"; r.ico = "🪙"; r.plus = c.plus; }
    }
    return r;
  }
  // état du calendrier : { case (0-6), dispo, prisAujourdhui, recule, pris (nb de cases cochées) }
  function lire() {
    const d = donnees(); if (!d) return null;
    const a = aujourdhui(), caseJ = d.total % NB, prisAuj = d.dernier === a, recule = !!d.dernier && a < d.dernier;
    const dispo = !prisAuj && !recule;
    return { case: caseJ, dispo, prisAujourdhui: prisAuj, recule, pris: prisAuj && caseJ === 0 && d.total > 0 ? NB : caseJ, total: d.total, dernier: d.dernier, auto: d.auto };
  }
  function sauvegarder() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }

  function prendre() {
    const e = lire(), d = donnees();
    if (!e || !e.dispo) return { ok: false };
    const p = partieNow(), r = recompense(e.case);
    if (r.pieces) p.pieces = Math.min(999999, (p.pieces || 0) + r.pieces);
    if (r.paniers) p.paniers = Math.min(99999, (p.paniers || 0) + r.paniers);
    if (r.objets) { if (!p.objets) p.objets = {}; for (const k in r.objets) p.objets[k] = (p.objets[k] || 0) + r.objets[k]; }
    if (r.halo) { try { window.DEFIS_DU_JOUR.donnerHalo(r.halo.id); } catch (x) { console.error(x); } }
    d.dernier = aujourdhui(); d.total++;
    try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (x) { /* rien */ }
    try { if (typeof majEquipe === "function") majEquipe(); } catch (x) { /* rien */ }
    sauvegarder();
    return { ok: true, jour: e.case + 1, recompense: r };
  }

  // ---------- la fenêtre ----------
  let fen = null, etatAvant = null, retourFn = null, cssPose = false;
  function css() {
    if (cssPose) return; cssPose = true;
    const s = document.createElement("style"); s.id = "rj-css";
    s.textContent =
      ".rj-fond{position:fixed;inset:0;z-index:90;background:rgba(15,30,18,.6);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".rj-boite{background:#fffaf0;color:#2a2a2a;border-radius:16px;width:min(720px,100%);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow:auto;padding:14px 16px 16px;box-sizing:border-box;box-shadow:0 8px 30px rgba(0,0,0,.35)}" +
      ".rj-boite h2{margin:0 0 4px;font-size:22px;color:#2f5f2b}.rj-aide{margin:0 0 10px;font-size:14px;line-height:1.35;color:#4a3a1a}" +
      ".rj-grille{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rj-j7{grid-column:span 2}" +
      "@media (min-width:640px){.rj-grille{grid-template-columns:repeat(7,1fr)}.rj-j7{grid-column:span 1}}" +
      ".rj-case{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;min-height:112px;padding:6px 4px 8px;border:2px solid #d9cfae;border-radius:12px;background:#f6efd8;text-align:center;box-sizing:border-box}" +
      ".rj-case b{font-size:13px;color:#6a5a2a}.rj-ico{font-size:30px;line-height:1.1}.rj-tx{font-size:13px;line-height:1.2;font-weight:600}.rj-plus{font-size:11px;color:#4a6a2a}" +
      ".rj-etat{margin-top:auto;font-size:12px;font-weight:700}" +
      ".rj-case.pris{background:#dff0d6;border-color:#7ab36a}.rj-case.pris .rj-ico,.rj-case.pris .rj-tx{opacity:.55}.rj-case.pris .rj-etat{color:#2f7a2b;font-size:18px}" +
      ".rj-case.ferme{opacity:.78}.rj-case.ferme .rj-ico{filter:grayscale(.5)}.rj-case.ferme .rj-etat{color:#8a7a4a}" +
      ".rj-case.auj{background:#fff3b8;border-color:#e0a21c;box-shadow:0 0 0 3px rgba(255,200,40,.55),0 0 18px rgba(255,190,30,.9);animation:rj-brille 1.6s ease-in-out infinite}" +
      "@keyframes rj-brille{0%,100%{box-shadow:0 0 0 3px rgba(255,200,40,.45),0 0 10px rgba(255,190,30,.6)}50%{box-shadow:0 0 0 4px rgba(255,200,40,.8),0 0 24px rgba(255,190,30,1)}}" +
      "@media (prefers-reduced-motion:reduce){.rj-case.auj{animation:none}}" +
      ".rj-msg{min-height:20px;margin:8px 0 2px;font-size:15px;font-weight:700;color:#2f5f2b;text-align:center}.rj-msg.info{color:#6a5a2a;font-weight:600}" +
      ".rj-bas{display:flex;gap:10px;justify-content:center;margin-top:6px}" +
      ".rj-bt{min-height:48px;min-width:120px;padding:6px 18px;font:700 17px system-ui,sans-serif;border:0;border-radius:10px;background:#e8dfc8;color:#2a2a2a;cursor:pointer}.rj-bt.v{background:#3f9a3a;color:#fff}" +
      "@media (max-height:520px){.rj-boite{padding:8px 12px 10px}.rj-boite h2{font-size:18px;margin:0}.rj-aide{font-size:12px;margin:0 0 6px}.rj-case{min-height:90px;padding:3px}.rj-ico{font-size:24px}.rj-tx{font-size:12px}.rj-bt{min-height:40px}.rj-msg{margin:4px 0 0}}";
    document.head.appendChild(s);
  }
  function messageFin(e) {
    if (e.recule) return T("L'horloge de ton appareil est en retard : reviens quand le jour sera arrivé !");
    if (e.prisAujourdhui) return T("Tu as pris ta récompense du jour. Reviens demain pour la case suivante !");
    return "";
  }
  function dessiner() {
    if (!fen) return;
    const e = lire(), box = fen.querySelector(".rj-grille"); if (!e || !box) return;
    box.innerHTML = "";
    for (let i = 0; i < NB; i++) {
      const r = recompense(i), pris = i < e.pris, auj = !pris && i === e.case && e.dispo;
      const c = document.createElement("div");
      c.className = "rj-case" + (pris ? " pris" : auj ? " auj" : " ferme") + (i === NB - 1 ? " rj-j7" : "");
      c.setAttribute("aria-label", T("Jour") + " " + (i + 1) + " : " + T(r.texte) + (r.plus ? " " + T(r.plus) : "") + " (" + (pris ? T("Pris") : auj ? T("Aujourd'hui") : T("Fermé")) + ")");
      c.innerHTML = "<b>" + esc(T("Jour")) + " " + (i + 1) + "</b><span class='rj-ico' aria-hidden='true'>" + r.ico + "</span><span class='rj-tx'>" + esc(T(r.texte)) + "</span>" +
        (r.plus ? "<span class='rj-plus'>" + esc(T(r.plus)) + "</span>" : "") +
        "<span class='rj-etat'>" + (pris ? "✔" : auj ? esc(T("Aujourd'hui")) : "🔒") + "</span>";
      box.appendChild(c);
    }
    const go = fen.querySelector("#rj-prendre"), m = fen.querySelector("#rj-msg");
    go.style.display = e.dispo ? "" : "none";
    if (!m.dataset.gagne) { m.className = "rj-msg info"; m.textContent = messageFin(e); }
    if (e.dispo) { try { go.focus(); } catch (x) { /* rien */ } }
  }
  function fermer(sansRetour) {
    if (!fen) return;
    fen.remove(); fen = null;
    try { if (etatAvant !== null && etatNow() === "village") etat = etatAvant; } catch (e) { /* rien */ }
    etatAvant = null;
    const r = retourFn; retourFn = null;
    if (!sansRetour && typeof r === "function") { try { r(); } catch (e) { console.error(e); } }
  }
  function ouvrir(options) {
    options = options || {};
    if (!partieNow()) return false;
    css();
    if (fen) fermer(true);
    retourFn = options.retour || null;
    try { if (etatNow() === "pre") { etatAvant = "pre"; etat = "village"; } } catch (e) { /* rien */ }   // le monde fait une pause, comme pour l'échoppe
    fen = document.createElement("div"); fen.className = "rj-fond";
    fen.innerHTML = '<div class="rj-boite" role="dialog" aria-modal="true"><h2>🎁 ' + esc(T("Récompenses du jour")) + '</h2>' +
      '<p class="rj-aide">' + esc(T("Une récompense par jour. Si tu rates un jour, ce n'est pas grave : tu reprends à la case suivante !")) + '</p>' +
      '<div class="rj-grille"></div><div class="rj-msg" id="rj-msg" role="status" aria-live="polite"></div>' +
      '<div class="rj-bas"><button class="rj-bt v" type="button" id="rj-prendre">' + esc(T("Prendre")) + '</button><button class="rj-bt" type="button" id="rj-fermer">' + esc(T("Fermer")) + '</button></div></div>';
    document.body.appendChild(fen);
    fen.querySelector("#rj-prendre").addEventListener("click", () => {
      const r = prendre(); if (!r.ok) return;
      const m = fen && fen.querySelector("#rj-msg");
      if (m) { m.dataset.gagne = "1"; m.className = "rj-msg"; m.textContent = T("Bravo ! Tu as gagné :") + " " + T(r.recompense.texte) + (r.recompense.plus ? " " + T(r.recompense.plus) : ""); }
      dessiner();
    });
    fen.querySelector("#rj-fermer").addEventListener("click", () => fermer());
    fen.addEventListener("click", ev => { if (ev.target === fen) fermer(); });
    dessiner();
    return true;
  }
  window.addEventListener("keydown", e => { if (fen && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } }, true);

  // ---------- ouverture toute seule : une fois par jour, jamais pour un nouveau joueur ni en plein dialogue ----------
  function nouveauJoueur(p) {   // même règle que defi-ami.js : partie neuve, ni combat ni capture
    if (!p || !p.equipe || !p.equipe.length) return true;
    if (p.tuto && p.tuto.fini) return false;   // Codeur 449 : tutoriel fini (ou passé) : un joueur qui n'est plus « nouveau »
    const h = p.histoire || {}, st = p.stats || {};
    return p.conseilsDebut === true && !(h.combats > 0) && !(h.captures > 0) && !(st.combatsGagnes > 0);
  }
  function dialogueEnCours(p) {
    try {
      if (!p.histoire || !p.histoire.intro) return true;
      if (p.tuto && !p.tuto.fini) return true;   // Codeur 449 : le tutoriel (tutoriel.js) est en cours
      if (window.INTRO && typeof window.INTRO.actif === "function" && window.INTRO.actif()) return true;   // l'introduction (intro.js) joue
      if (typeof histoireOuverte === "function" && histoireOuverte()) return true;
      if (document.querySelector(".h-fen,.da-fond,.rj-fond")) return true;
      try { if (h_file.length) return true; } catch (e) { /* pas de file */ }
      return false;
    } catch (e) { return true; }
  }
  let calme = 0;
  function surveiller() {
    try {
      const p = partieNow();
      if (!p || etatNow() !== "pre" || fen) { calme = 0; return; }
      if (nouveauJoueur(p) || dialogueEnCours(p)) { calme = 0; return; }
      if (++calme < 4) return;   // quelques secondes de jeu libre d'abord
      const e = lire(); if (!e || !e.dispo || e.auto === aujourdhui()) return;
      donnees().auto = aujourdhui(); sauvegarder();
      ouvrir();
    } catch (x) { /* rien : ne doit jamais gêner le jeu */ }
  }
  setInterval(surveiller, 1000);

  window.ouvrirRecompensesJour = function () { ouvrir(); };
  window.recompenseJourDispo = function () { try { const e = lire(); return !!(e && e.dispo); } catch (x) { return false; } };
  window.RECOMPENSES_JOUR = { etat: lire, ouvrir, fermer: () => fermer(), prendre, recompense, TABLE };
})();
