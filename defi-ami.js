// defi-ami.js (Codeur 374, évaluation commerciale, chantier 4) : LE DÉFI D'UN AMI, SANS SERVEUR.
// L'enfant obtient un CODE COURT qui décrit son équipe d'arène ; un ami le tape dans SON jeu et affronte cette équipe (jouée par l'ordinateur)
// dans l'arène. Rien n'est envoyé nulle part : le code se dicte, se recopie, se colle dans un message.
//
// FORMAT DU CODE (version 1) : 16 caractères, écrits par groupes de 4 avec des tirets : XXXX-XXXX-XXXX-XXXX
//   alphabet de 32 signes sans ambigus (pas de 0 O 1 I) : 23456789 ABCDEFGH JKLMNP QRSTUVWXYZ  (5 bits par signe, 80 bits en tout)
//   bits :  [4 version = 1] [3 x (10 numéro de la créature dans CREATURES + 7 niveau)]  [25 somme de contrôle]
//   - numéro = position de la créature (sa FORME actuelle) dans CREATURES (creatures.js) : le tableau ne se réordonne jamais, il ne fait que grandir ;
//   - niveau 0 = place vide (les places vides sont à la fin ; il faut au moins une créature) ;
//   - somme de contrôle = mélange (FNV + brassage) des 55 premiers bits : une faute de frappe est détectée avec 1 chance sur 33 millions de passer.
//   AUCUNE donnée personnelle : ni prénom, ni surnom, ni date, ni identifiant. Seuls comptent pour l'arène : la forme et le niveau
//   (les attaques, les couleurs, les trophées n'y changent rien : arene.js calcule tout à partir du nom et du niveau).
//   Deux équipes identiques donnent le même code.
// ÉQUILIBRE (choix) : les créatures de l'ami sont ramenées à AU PLUS « niveau moyen de ta propre équipe + 3 » ; une créature plus faible reste telle quelle.
//   Quand on les redescend, leur FORME redescend aussi (formeAuNiveau de la petite forme : un grand stade au niveau 10 serait trop fort).
//   Le jeu l'écrit clairement avant le match. Ainsi, un code truqué « niveau 100 » ne donne aucun avantage, et un petit joueur peut encore gagner.
// RÉCOMPENSE : 25 pièces à la 1re victoire contre un code donné dans la journée (« même équipe » = mêmes créatures et mêmes niveaux, peu importe l'écriture),
//   au plus 3 équipes récompensées par jour, jamais pour sa propre équipe. Défaite : rien n'est perdu (ni pièces, ni trophées : le calcul de arene-ligue.js
//   est remplacé pour ces matchs-là, seule l'expérience normale de l'arène est gardée). Mémoire : partie.defiAmi = { jour, n, codes: { équipe: 1 } }.
//   Limite connue : changer l'heure de l'appareil permet de rejouer le même jour (on ne rouvre un jour que s'il est PLUS TARD que le dernier vu).
// COMMENT ÇA LANCE LE MATCH : uniquement par lancerArene({ adverses: [[{nom,niv}], [..], [..]], titre, infoAvant, sansChoix, iaNiveau, defiAmi }) (arene.js, inchangé) ;
//   et la récompense par un enrobage de window.areneProgres.apres (arene-ligue.js) qui ne s'occupe QUE des matchs portant options.defiAmi.
// Interface : window.DEFI_AMI = { codeEquipe(), ouvrir({retour, code}), fermer(), decoder(code), affronter(code), etat() }.
// Textes : tr() (langue.js) ; dictionnaire anglais : langue-en-defi.js. À charger après jeu.js, arene.js et arene-ligue.js.
(function () {
  "use strict";
  const ALPHA = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const VERSION = 1, NB = 3, PIECES = 25, MAX_PAR_JOUR = 3, ECART = 3;
  const T = function (fr, v) {
    if (typeof window.tr === "function") return window.tr(fr, v);
    return v ? fr.replace(/\{(\w+)#?\}/g, (m, k) => (k in v ? v[k] : m)) : fr;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- le code ----------
  function pousser(bits, val, n) { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
  function lire(bits, deb, n) { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + bits[deb + i]; return v; }
  function controle(bits55) {   // 25 bits
    let h = 2166136261;
    for (let i = 0; i < bits55.length; i++) { h ^= bits55[i] + 1 + (i << 1); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16;
    return (h >>> 0) & 0x1ffffff;
  }
  function versTexte(bits) {
    let s = "";
    for (let i = 0; i < 16; i++) { s += ALPHA[lire(bits, i * 5, 5)]; if (i % 4 === 3 && i < 15) s += "-"; }
    return s;
  }
  function indexDe(nom) { for (let i = 0; i < CREATURES.length; i++) if (CREATURES[i].nom === nom) return i; return -1; }
  // équipe = [{ nom, niv }] (1 à 3) -> code ("" si rien de valable)
  function encoder(equipe) {
    const bits = []; pousser(bits, VERSION, 4);
    let n = 0;
    for (let i = 0; i < NB; i++) {
      const c = equipe[i], idx = c ? indexDe(c.nom) : -1;
      if (c && idx >= 0 && c.niv >= 1) { pousser(bits, idx, 10); pousser(bits, Math.max(1, Math.min(100, Math.floor(c.niv))), 7); n++; }
      else { pousser(bits, 0, 10); pousser(bits, 0, 7); }
    }
    if (!n) return "";
    pousser(bits, controle(bits), 25);
    return versTexte(bits);
  }
  function monEquipe() {
    if (typeof partie === "undefined" || !partie || !Array.isArray(partie.equipe)) return [];
    return partie.equipe.filter(c => c && typeof c === "object" && typeof FICHE !== "undefined" && FICHE[c.nom]).slice(0, NB).map(c => ({ nom: c.nom, niv: c.niv }));
  }
  function codeEquipe() { return encoder(monEquipe()); }
  // texte tapé -> { ok, equipe:[{nom,niv}], code } ou { ok:false, erreur: "vide" | "mauvais" | "version" }
  function decoder(texte) {
    const t = String(texte == null ? "" : texte).toUpperCase().replace(/[\s\-_.·]/g, "");
    if (!t) return { ok: false, erreur: "vide" };
    if (t.length !== 16) return { ok: false, erreur: "mauvais" };
    const bits = [];
    for (let i = 0; i < 16; i++) { const k = ALPHA.indexOf(t[i]); if (k < 0) return { ok: false, erreur: "mauvais" }; pousser(bits, k, 5); }
    if (controle(bits.slice(0, 55)) !== lire(bits, 55, 25)) return { ok: false, erreur: "mauvais" };
    if (lire(bits, 0, 4) !== VERSION) return { ok: false, erreur: "version" };
    const equipe = []; let vide = false;
    for (let i = 0; i < NB; i++) {
      const idx = lire(bits, 4 + i * 17, 10), niv = lire(bits, 14 + i * 17, 7);
      if (niv === 0) { vide = true; continue; }
      if (vide || niv > 100 || idx >= CREATURES.length) return { ok: false, erreur: "mauvais" };
      equipe.push({ nom: CREATURES[idx].nom, niv });
    }
    if (!equipe.length) return { ok: false, erreur: "mauvais" };
    return { ok: true, equipe, code: versTexte(bits) };
  }
  const cleEquipe = eq => eq.map(c => indexDe(c.nom) + "." + c.niv).join(",");

  // ---------- équilibre ----------
  function niveauMoyen() { const e = monEquipe(); return e.length ? Math.round(e.reduce((s, c) => s + c.niv, 0) / e.length) : 0; }
  function equilibrer(equipe) {   // -> { equipe, plafond, reduit }
    const plafond = Math.min(100, niveauMoyen() + ECART); let reduit = false;
    const res = equipe.map(c => {
      if (c.niv <= plafond) return { nom: c.nom, niv: c.niv };
      reduit = true;
      let nom = c.nom;
      try { nom = formeAuNiveau(formeDeBase(c.nom), plafond); } catch (e) { /* on garde la forme */ }
      return { nom, niv: plafond };
    });
    return { equipe: res, plafond, reduit };
  }

  // ---------- récompense (une fois par équipe et par jour) ----------
  function aujourdhui() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function donnees() {
    if (typeof partie === "undefined" || !partie) return null;
    let d = partie.defiAmi;
    if (!d || typeof d !== "object") d = partie.defiAmi = { jour: "", n: 0, codes: {} };
    if (typeof d.n !== "number" || !isFinite(d.n)) d.n = 0;
    if (!d.codes || typeof d.codes !== "object") d.codes = {};
    if (typeof d.jour !== "string") d.jour = "";
    const j = aujourdhui();
    if (j > d.jour) { d.jour = j; d.n = 0; d.codes = {}; }   // un nouveau jour : seulement s'il est PLUS TARD que le dernier jour vu
    return d;
  }
  function apresDefi(res, opts) {
    const L = [], b = "<b>" + esc(T("Défi d'un ami")) + "</b> : ";
    try {
      if (res.victoire) {
        const d = donnees(), cle = (opts.defiAmi && opts.defiAmi.cle) || "";
        let ligne;
        if (opts.defiAmi && opts.defiAmi.code === codeEquipe()) ligne = T("victoire ! Mais c'est ton propre code : pas de pièces cette fois.");
        else if (!d || !cle) ligne = T("victoire !");
        else if (d.codes[cle]) ligne = T("victoire ! Tu as déjà reçu les pièces de cette équipe aujourd'hui : reviens demain.");
        else if (d.n >= MAX_PAR_JOUR) ligne = T("victoire ! Tu as déjà reçu les pièces de {n#} équipes d'amis aujourd'hui : reviens demain.", { n: MAX_PAR_JOUR });
        else {
          d.codes[cle] = 1; d.n++;
          partie.pieces = (partie.pieces || 0) + PIECES; res.pieces = PIECES;
          ligne = T("victoire ! +{n#} pièces (tu en as {m#})", { n: PIECES, m: partie.pieces });
          try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (e) { /* rien */ }
        }
        L.push(b + esc(ligne));
      } else {
        res.pieces = 0;
        L.push(b + esc(T("tu ne perds rien, ni pièces ni trophées. Retente ta chance !")));
      }
      try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
      try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ }
    } catch (e) { console.error(e); }
    return L;
  }
  function installer() {   // enrobe areneProgres.apres : seuls les matchs « défi d'un ami » sont concernés
    const P = window.areneProgres;
    if (!P || typeof P.apres !== "function" || P.apres.__defiAmi) return !!(P && P.apres && P.apres.__defiAmi);
    const orig = P.apres;
    const nouveau = function (res, opts, comb) { if (opts && opts.defiAmi) return apresDefi(res, opts); return orig.apply(this, arguments); };
    nouveau.__defiAmi = true; P.apres = nouveau;
    return true;
  }
  installer();

  // ---------- lancer le match ----------
  // -> { ok:true } ou { ok:false, erreur, texte }
  function affronter(texte) {
    const dec = decoder(texte);
    if (!dec.ok) return { ok: false, erreur: dec.erreur, texte: dec.erreur === "vide" ? T("Tape d'abord le code de ton ami.") : dec.erreur === "version" ? T("Ce code vient d'une autre version du jeu : demande à ton ami de mettre son jeu à jour.") : T("Ce code n'est pas bon, vérifie-le.") };
    if (!monEquipe().length) return { ok: false, erreur: "equipe", texte: T("Il te faut au moins une créature dans ton équipe.") };
    if (typeof lancerArene !== "function" || !installer()) return { ok: false, erreur: "arene", texte: T("L'arène n'est pas prête : réessaie dans un instant.") };
    const eq = equilibrer(dec.equipe);
    const adverses = [];
    for (let s = 0; s < 3; s++) { const c = eq.equipe[s % eq.equipe.length]; adverses.push([{ nom: c.nom, niv: c.niv }]); }
    const liste = dec.equipe.map(c => c.nom + " (" + T("niv. {n#}", { n: c.niv }) + ")").join(", ");
    let info = esc(T("L'équipe de ton ami : {liste}.", { liste }));
    if (eq.reduit) info += " " + esc(T("Pour que le défi reste équitable, ses créatures sont ramenées au niveau {n#} au plus (ton niveau moyen + 3).", { n: eq.plafond }));
    info += " " + esc(T("Si tu gagnes, tu reçois {n#} pièces (une fois par équipe et par jour). Si tu perds, tu ne perds rien.", { n: PIECES }));
    const pause = !!(fen && etatAvant !== null);
    try { if (pause && etat === "village") etat = etatAvant; } catch (e) { /* rien */ }   // le match part de l'état normal du jeu (pas de l'état « fenêtre »)
    let ok = false;
    try {
      ok = lancerArene({ origine: "monde", adverses, titre: T("Défi d'un ami"), infoAvant: info, sansChoix: true, iaNiveau: 1, defiAmi: { code: dec.code, cle: cleEquipe(dec.equipe) } });
    } catch (e) { console.error(e); ok = false; }
    if (!ok) { try { if (pause) etat = "village"; } catch (e) { /* rien */ } return { ok: false, erreur: "arene", texte: T("L'arène n'est pas prête : réessaie dans un instant.") }; }
    if (fen) { fen.remove(); fen = null; etatAvant = null; retourFn = null; }
    return { ok: true, equipe: eq.equipe, plafond: eq.plafond, reduit: eq.reduit };
  }

  // ---------- la fenêtre ----------
  let fen = null, retourFn = null, etatAvant = null;
  function css() {
    if (document.getElementById("da-css")) return;
    const s = document.createElement("style"); s.id = "da-css";
    s.textContent =
      ".da-fond{position:fixed;inset:0;z-index:90;background:rgba(15,30,18,.6);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".da-boite{background:#fffaf0;color:#2a2a2a;border-radius:16px;width:min(480px,100%);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow:auto;padding:14px 18px 16px;box-sizing:border-box;box-shadow:0 8px 30px rgba(0,0,0,.35)}" +
      ".da-boite h2{margin:0 0 4px;font-size:21px;color:#2f5f2b}.da-boite h3{margin:12px 0 4px;font-size:16px;color:#4a3a1a}" +
      ".da-txt{margin:2px 0 6px;font-size:14px;line-height:1.35;color:#444}" +
      ".da-code{display:block;font:700 24px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px;text-align:center;background:#fff;border:2px dashed #e2b23a;border-radius:10px;padding:10px 6px;margin:6px 0;color:#2a2a2a;user-select:all;-webkit-user-select:all;word-break:break-all}" +
      ".da-ligne{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap;margin:6px 0}" +
      ".da-in{flex:1 1 200px;min-width:0;min-height:46px;box-sizing:border-box;font:700 20px ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px;text-transform:uppercase;padding:6px 10px;border:2px solid #b9a77a;border-radius:10px;background:#fff;color:#2a2a2a}" +
      ".da-bt{min-height:46px;padding:6px 16px;font:700 16px system-ui,sans-serif;border:0;border-radius:10px;background:#e8dfc8;color:#2a2a2a;cursor:pointer}.da-bt.v{background:#3f9a3a;color:#fff}.da-bt:disabled{opacity:.5;cursor:default}" +
      ".da-msg{min-height:20px;margin:4px 0;font-size:14px;font-weight:700}.da-msg.mal{color:#b3261e}.da-msg.bien{color:#2f7a2b}" +
      "#da-bandeau{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:60;max-width:min(520px,calc(100vw - 24px));box-sizing:border-box;background:#fffaf0;color:#2f5f2b;border:3px solid #e2b23a;border-radius:16px;padding:9px 16px;font:700 16px/1.3 system-ui,sans-serif;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35);pointer-events:none}" +
      "@media (max-width:520px){#da-bandeau{top:auto;bottom:8px;font-size:14px;padding:7px 12px;max-width:calc(100vw - 20px)}}" +
      "@media (max-width:520px){#da-bandeau.dans{position:static;transform:none;max-width:none;width:100%;margin:0}}" +
      ".da-toast{width:max-content}" +
      ".da-toast.haut{bottom:auto;top:max(64px,calc(env(safe-area-inset-top) + 58px));z-index:96}" +
      "@media (max-width:520px){html.da-defi #acc_savais{display:none}}" +
      ".da-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:95;max-width:min(420px,calc(100vw - 24px));background:#fffaf0;color:#2a2a2a;border:2px solid #e2b23a;border-radius:12px;padding:10px 14px;font:700 15px/1.3 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35);text-align:center}" +
      ".da-bas{display:flex;justify-content:flex-end;margin-top:8px}" +
      "@media (max-width:440px){.da-in{font-size:16px;letter-spacing:0;padding:6px}.da-code{font-size:21px;letter-spacing:1px}}" +
      "@media (max-height:520px){.da-boite{padding:8px 14px 10px}.da-boite h2{font-size:18px}.da-boite h3{margin:6px 0 2px;font-size:14px}.da-txt{font-size:12px;margin:1px 0 3px}.da-code{font-size:19px;padding:5px 4px;margin:3px 0}.da-bt,.da-in{min-height:40px}.da-in{font-size:17px}.da-msg{margin:2px 0;font-size:13px;min-height:16px}.da-bas{margin-top:4px}}";
    document.head.appendChild(s);
  }
  function copier(texte, bouton) {
    const fait = () => { bouton.textContent = T("Copié !"); setTimeout(() => { if (bouton.isConnected) bouton.textContent = T("Copier"); }, 1800); };
    const repli = () => {
      try { const z = document.createElement("textarea"); z.value = texte; z.style.cssText = "position:fixed;left:-999px;top:0"; document.body.appendChild(z); z.select(); document.execCommand("copy"); z.remove(); fait(); } catch (e) { /* le code reste sélectionnable */ }
    };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(fait, repli); else repli(); } catch (e) { repli(); }
  }
  // Codeur 408 : le lien de partage = adresse de la page sans paramètres (ni #) + index.html?defi=CODE. Rien d'écrit en dur, rien d'autre que le code.
  function lienDefi(code) {
    const base = String(location.href).split(/[?#]/)[0].replace(/[^\/]*$/, "");
    return base + "index.html?defi=" + encodeURIComponent(code);
  }
  function copierLien(lien, pm) {
    const dire = () => { if (pm && pm.isConnected) { pm.className = "da-msg bien"; pm.textContent = T("Lien copié !"); setTimeout(() => { if (pm.isConnected) { pm.textContent = ""; pm.className = "da-msg"; } }, 2500); } };
    const repli = () => {
      try { const z = document.createElement("textarea"); z.value = lien; z.style.cssText = "position:fixed;left:-999px;top:0"; document.body.appendChild(z); z.select(); const ok = document.execCommand("copy"); z.remove(); if (ok) dire(); else if (pm) { pm.className = "da-msg mal"; pm.textContent = T("Copie impossible : recopie le code à la main."); } } catch (e) { if (pm) { pm.className = "da-msg mal"; pm.textContent = T("Copie impossible : recopie le code à la main."); } }
    };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lien).then(dire, repli); else repli(); } catch (e) { repli(); }
  }
  function partager(code, pm) {
    const lien = lienDefi(code);
    const titre = T("Défi d'un ami"), texte = T("Viens affronter mon équipe dans Zoomiko !");
    if (typeof navigator.share === "function") {
      try {
        Promise.resolve(navigator.share({ title: titre, text: texte, url: lien })).catch(e => { if (!e || e.name !== "AbortError") copierLien(lien, pm); });
        return;
      } catch (e) { /* on copie le lien */ }
    }
    copierLien(lien, pm);
  }
  function fermer(sansRetour) {
    if (!fen) return;
    fen.remove(); fen = null;
    try { if (etatAvant !== null && etat === "village") etat = etatAvant; } catch (e) { /* rien */ }
    etatAvant = null;
    const r = retourFn; retourFn = null;
    if (!sansRetour && typeof r === "function") { try { r(); } catch (e) { console.error(e); } }
  }
  function ouvrir(options) {
    options = options || {};
    css(); installer();
    if (fen) fermer(true);
    retourFn = options.retour || null;
    try { if (etat === "pre") { etatAvant = etat; etat = "village"; } } catch (e) { /* rien */ }   // le monde fait une pause, comme pour l'échoppe
    const mon = codeEquipe();
    fen = document.createElement("div"); fen.className = "da-fond";
    fen.innerHTML =
      '<div class="da-boite" role="dialog" aria-modal="true"><h2>' + esc(T("Défi d'un ami")) + '</h2>' +
      '<h3>' + esc(T("Mon code")) + '</h3>' +
      (mon
        ? '<span class="da-code" data-no-tr id="da-mon">' + mon + '</span><div class="da-ligne"><button class="da-bt" type="button" id="da-copier">' + esc(T("Copier")) + '</button><button class="da-bt v" type="button" id="da-partager">' + esc(T("Partager")) + '</button></div><div class="da-msg" id="da-pmsg" role="status" aria-live="polite"></div>' +
          '<p class="da-txt">' + esc(T("Donne ce code à un ami : il pourra affronter ton équipe dans son jeu. Il ne contient rien sur toi, seulement tes créatures et leurs niveaux.")) + '</p>'
        : '<p class="da-txt">' + esc(T("Attrape d'abord une créature : ton code apparaîtra ici.")) + '</p>') +
      '<h3>' + esc(T("Le code d'un ami")) + '</h3>' +
      '<p class="da-txt">' + esc(T("Tape le code de ton ami, puis affronte son équipe en arène.")) + '</p>' +
      '<div class="da-ligne"><input class="da-in" id="da-in" type="text" data-no-tr maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" aria-label="' + esc(T("Le code d'un ami")) + '">' +
      '<button class="da-bt v" type="button" id="da-go">' + esc(T("Affronter")) + '</button></div>' +
      '<div class="da-msg" id="da-msg" role="status" aria-live="polite"></div>' +
      '<div class="da-bas"><button class="da-bt" type="button" id="da-fermer">' + esc(T("Fermer")) + '</button></div></div>';
    document.body.appendChild(fen);
    const q = id => fen.querySelector("#" + id), msg = q("da-msg"), champ = q("da-in");
    if (options.code) champ.value = String(options.code);
    const cp = q("da-copier"); if (cp) cp.addEventListener("click", () => copier(mon, cp));
    const pa = q("da-partager"), pm = q("da-pmsg");
    if (pa) pa.addEventListener("click", () => partager(mon, pm));
    const go = () => {
      const r = affronter(champ.value);
      if (!r.ok && fen) { msg.className = "da-msg mal"; msg.textContent = r.texte; try { champ.focus(); } catch (e) { /* rien */ } }
    };
    q("da-go").addEventListener("click", go);
    champ.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } e.stopPropagation(); });
    champ.addEventListener("keyup", e => e.stopPropagation());
    champ.addEventListener("input", () => { msg.textContent = ""; msg.className = "da-msg"; });
    q("da-fermer").addEventListener("click", () => fermer());
    fen.addEventListener("click", e => { if (e.target === fen) fermer(); });
    setTimeout(() => { try { if (fen && !options.sansFocus) champ.focus(); } catch (e) { /* rien */ } }, 60);
  }
  window.addEventListener("keydown", e => { if (fen && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } }, true);

  // ---------- Codeur 408 : ouverture par lien (?defi=CODE) ----------
  // Le paramètre est lu et retiré de l'adresse tout de suite ; la fenêtre s'ouvre quand le jeu est en marche (état « pre »), jamais sur l'accueil ni en partie/combat.
  function messageDoux(texte, haut) {
    css();
    const d = document.createElement("div"); d.className = "da-toast" + (haut ? " haut" : ""); d.setAttribute("role", "status"); d.textContent = texte;
    document.body.appendChild(d); setTimeout(() => d.remove(), haut ? 8000 : 6000);
  }
  // Codeur 413 (E10) : le code reçu est gardé dans le localStorage (clé CLE_RECU) jusqu'à ce que le défi soit ouvert (ou s'il est invalide) : un rechargement ne le perd pas.
  // Accueil / choix de la première créature (état « depart ») : bandeau doux. Joueur déjà installé : le défi s'ouvre dès l'état « pre » (comme avant).
  // Nouveau joueur (partie neuve : conseilsDebut, ni combat ni capture) : le défi s'ouvre quand le tutoriel du début est fini = l'accueil de la chercheuse (histoire.js) est passé,
  // plus de dialogue en attente, et la flèche vers la première créature (accueil.js, drapeau partie.guidePrairie) a disparu (ou 40 s de jeu libre au plus). Rien n'est envoyé nulle part.
  const CLE_RECU = "zoomiko-defi-recu";
  function lireRecu() { try { const c = localStorage.getItem(CLE_RECU); return c ? c : null; } catch (e) { return null; } }
  function ecrireRecu(c) { try { if (c) localStorage.setItem(CLE_RECU, c); else localStorage.removeItem(CLE_RECU); } catch (e) { /* rien */ } }
  function partieNow() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
  // Sur l'accueil, accueil.js met `partie` à null : la partie déjà enregistrée est alors lue (en lecture seule) dans le localStorage.
  function partieSauvee() { try { const p = JSON.parse(localStorage.getItem("nouveau-jeu-sauvegarde-1")); return p && typeof p === "object" ? p : null; } catch (e) { return null; } }
  function etatNow() { try { return etat; } catch (e) { return ""; } }
  function aUnePartie(p) { return !!(p && p.equipe && p.equipe.length); }
  function nouveauJoueur(p) {
    if (!aUnePartie(p)) return true;
    const h = p.histoire || {}, st = p.stats || {};
    return p.conseilsDebut === true && !(h.combats > 0) && !(h.captures > 0) && !(st.combatsGagnes > 0);
  }
  function tutoFini(p, tLibre) {
    try {
      if (!p.histoire || !p.histoire.intro) return false;
      if (p.tuto && !p.tuto.fini) return false;   // Codeur 449 : le tutoriel (tutoriel.js) est en cours
      if (typeof histoireOuverte === "function" && histoireOuverte()) return false;
      if (document.querySelector(".h-fen")) return false;
      try { if (h_file.length) return false; } catch (e) { /* pas de file */ }
      if (tLibre >= 40) return true;
      return p.guidePrairie === true && !document.getElementById("acc_guide");
    } catch (e) { return true; }
  }
  function bandeau(texte) {
    css();
    let b = document.getElementById("da-bandeau");
    document.documentElement.classList.toggle("da-defi", !!texte);   // Codeur 422 : en portrait, « Le savais-tu ? » s'efface tant que le bandeau est là (il le cachait en partie)
    if (!texte) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("div"); b.id = "da-bandeau"; b.setAttribute("role", "status"); }
    // Codeur 422 : en portrait, le bandeau prend la place de « Le savais-tu ? » dans la colonne de l'accueil (au lieu de flotter par-dessus les boutons)
    const bas = document.getElementById("acc_bas"), dans = !!bas && window.matchMedia("(max-width:520px)").matches;
    b.classList.toggle("dans", dans);
    const parent = dans ? bas : document.body;
    if (b.parentNode !== parent) parent.appendChild(b);
    if (b.textContent !== texte) b.textContent = texte;
  }
  function lienAuDemarrage() {
    let recu = null, invalide = false;
    try {
      const u = new URL(location.href);
      if (u.searchParams.has("defi")) {
        const brut = u.searchParams.get("defi");
        u.searchParams.delete("defi");
        history.replaceState(history.state, "", u.pathname + (u.search || "") + u.hash);
        const d = decoder(brut);
        if (d.ok) { recu = d.code; ecrireRecu(recu); } else { invalide = true; ecrireRecu(null); }
      }
    } catch (e) { return; }
    if (!recu && !invalide) {
      const gardé = lireRecu();
      if (gardé) { const d = decoder(gardé); if (d.ok) recu = d.code; else ecrireRecu(null); }
    }
    if (!recu && !invalide) return;
    let essais = 0, tLibre = 0;
    const attendre = () => {
      const e = etatNow(), p = partieNow();
      if (e === "depart") {
        const ps = p || partieSauvee();
        if (!invalide) bandeau(aUnePartie(ps) && !nouveauJoueur(ps) ? T("Un ami te lance un défi ! Il t'attend dans le jeu.") : T("Un ami te lance un défi ! Choisis ta première créature, puis affronte son équipe."));
      } else bandeau(null);
      if (invalide && e === "depart") { messageDoux(T("Ce lien de défi n'est pas bon. Demande à ton ami de t'en envoyer un autre !"), true); return; }   // Codeur 422 : visible aussi sur l'accueil (en haut, sous le sélecteur de langue)
      if (e === "pre" && !fen && aUnePartie(p)) {
        if (invalide) { messageDoux(T("Ce lien de défi n'est pas bon. Demande à ton ami de t'en envoyer un autre !")); return; }
        tLibre += 0.5;
        if (!nouveauJoueur(p) || tutoFini(p, tLibre)) { ecrireRecu(null); bandeau(null); ouvrir({ code: recu, sansFocus: true }); return; }
      } else if (e !== "pre") tLibre = 0;
      if (invalide && e === "pre" && !aUnePartie(p)) { messageDoux(T("Ce lien de défi n'est pas bon. Demande à ton ami de t'en envoyer un autre !")); return; }
      if (++essais < 7200) setTimeout(attendre, 500);   // au plus une heure par chargement, sans rien gêner (le code reste gardé pour la prochaine fois)
    };
    setTimeout(attendre, 500);
  }
  try { lienAuDemarrage(); } catch (e) { console.error(e); }

  window.DEFI_AMI = {
    codeEquipe, ouvrir, lienDefi, fermer: () => fermer(), decoder, affronter,
    etat() { return { ouvert: !!fen, jour: donnees(), pieces: PIECES, parJour: MAX_PAR_JOUR, ecart: ECART }; },
  };
})();
