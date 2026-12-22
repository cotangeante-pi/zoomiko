// guide-compagnon.js : « Noisette », le petit hérisson qui guide le joueur TOUT AU LONG de l'aventure (Codeur 451).
// (guide.js existe déjà : c'est le guide SONORE ; ce fichier est le guide parlant.)
//
// QUOI : un médaillon rond (un hérisson dessiné en SVG) dans un coin de l'écran, avec une bulle courte qui se ferme toute seule.
//   1. Les PREMIÈRES FOIS, une seule fois chacune : première médaille, premier village, première évolution, premier dresseur, première arène,
//      la tour des défis, le marchand, le bateau, le Tournoi, un gardien colossal, les mondes 2 et 3. (Les lieux sont reconnus par l'invite « E » :
//      jeu.js la pose quand on est tout près ; elle est en français quelle que soit la langue.)
//   2. Les COUPS DE POUCE : équipe fatiguée (« va te soigner »), presque plus de paniers (où en acheter), défaites répétées contre le même défi
//      (conseil d'élément, sans la solution), et pas de progrès depuis ~10 minutes de jeu (rappel de l'objectif du moment, vrai : histoireObjectif()),
//      avec un bouton « Montre-moi » qui pose le repère « Positionner » de aide-ia.js (AIDE_IA.poserRepere) quand le lieu est connu.
// QUAND : jamais pendant un combat, l'intro, le tutoriel (TUTO), une fenêtre ou un dialogue (seulement etat === "pre") ; jamais plus d'une bulle toutes
//   les 2 minutes ; jamais en même temps qu'une bulle de conseil (conseils.js) ; elle ne bloque rien (seuls la bulle et le médaillon captent les clics).
// DÉSACTIVER : réglage « Guide : Activé / Désactivé » (menu.js, reglages.guide) et bouton « Ne plus me guider » dans la bulle. Désactivé = plus rien.
//   Le réglage est le même que « Montrer les conseils » (conseils.js) : les deux se suivent. Choix mémorisé dans les réglages (localStorage).
// DONNÉES : partie.guide = { vus: { id: true }, def: { cle: { n, dit, el } } }. Une partie qui a déjà de la progression au premier lancement du guide
//   (médailles, évolutions, monde) a ces premières fois marquées « déjà vues » sans bulle.
// TEXTES : langue-guide.js (GUIDE_TEXTES, 4 langues).
// INTERFACE : window.GUIDE = { actif(), bulleOuverte(), etat(), desactiver(), activer(), montrer(id), _horloge(s) } (les deux dernières pour les essais).
"use strict";
(function () {
  var ENTRE = 120;          // secondes entre deux bulles
  var SANS_PROGRES = 600;   // 10 minutes de jeu sans progrès
  var bulle = null, courant = null, dernier = null;
  var temps = 0, derniere = -999, tMontre = 0, tPre = 0, tSans = 0, sig = "", coolAide = {}, dernierInvite = "";
  var CLE_REG = "nouveau-jeu-reglages-1";

  function P() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
  function E() { try { return etat; } catch (e) { return ""; } }
  function langue() { try { return (window.LANGUE && LANGUE.code) || "fr"; } catch (e) { return "fr"; } }
  function T(id, v) {
    var t = (window.GUIDE_TEXTES && GUIDE_TEXTES[id]) || {}, s = t[langue()] || t.fr || id;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] !== undefined ? v[k] : m; });
  }
  function tr2(f) { try { return typeof tr === "function" ? tr(f) : f; } catch (e) { return f; } }
  function K(a, d) { try { return TOUCHES.k(a); } catch (e) { return d; } }
  function reglageOn() { try { return typeof reglages === "undefined" || reglages.guide !== false; } catch (e) { return true; } }
  function ecrireReglages(o) {
    try { localStorage.setItem(CLE_REG, JSON.stringify(Object.assign({}, JSON.parse(localStorage.getItem(CLE_REG) || "{}"), o))); } catch (e) { /* rien */ }
  }

  // ---------- les données de la partie ----------
  function nbCles(o) { return !o ? 0 : Array.isArray(o) ? new Set(o).size : Object.keys(o).length; }
  function nbInsignes(p) { return Array.isArray(p.insignes) ? p.insignes.length : 0; }
  function nbEvol(p) { return Math.max((p.histoire && p.histoire.evolutions) || 0, (p.stats && p.stats.evolutions) || 0); }
  function numMonde() { try { return (window.HISTOIRE_MONDES && HISTOIRE_MONDES.monde()) || 1; } catch (e) { return 1; } }
  function G(p) {
    if (!p) return null;
    if (p.guide && typeof p.guide === "object" && p.guide.vus) return p.guide;
    var g = p.guide = { vus: {}, def: {} };
    // une partie déjà bien avancée : pas de bulle pour ce que le joueur a déjà vécu
    if (nbInsignes(p) >= 1) { g.vus.medaille = g.vus.village = g.vus.dresseur = g.vus.arene = true; }
    if (nbEvol(p) >= 1) g.vus.evolution = true;
    var n = numMonde(); if (n >= 2) g.vus["monde" + n] = true;
    return g;
  }
  function vu(id) { var g = G(P()); return !!(g && g.vus[id]); }
  function noter(id) { var g = G(P()); if (g) { g.vus[id] = true; try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } } }
  function signature(p) {
    return [nbInsignes(p), nbCles(p.capturees), nbCles(p.vues), (p.histoire && p.histoire.combats) || 0, (p.stats && p.stats.combatsGagnes) || 0, nbEvol(p),
      nbCles(p.histoire && p.histoire.zones), nbCles(p.stats && p.stats.zonesVisitees), numMonde()].join("|");
  }
  function enBalade(p) { return p.mode === "balade"; }
  function equipeFatiguee(p) {
    try {
      var eq = p.equipe || [], pv = 0, max = 0, vivants = 0;
      eq.forEach(function (m) { var s = stats(m).pv; max += s; pv += Math.max(0, Math.min(s, m.pv)); if (m.pv > 0) vivants++; });
      return eq.length > 0 && (vivants === 0 || pv < max * 0.4);
    } catch (e) { return false; }
  }

  // ---------- les lieux (pour « Montre-moi ») ----------
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function villages() { try { return (typeof monde !== "undefined" && monde && monde.villages) || []; } catch (e) { return []; } }
  function maj(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function villageProche() {
    var b = null, bd = 1e12;
    try { var jx = joueur.position.x, jz = joueur.position.z; villages().forEach(function (v) { var d = (v.x - jx) * (v.x - jx) + (v.z - jz) * (v.z - jz); if (d < bd) { bd = d; b = v; } }); } catch (e) { /* rien */ }
    return b ? { x: b.x, z: b.z, nom: maj(b.nom) } : null;
  }
  function lieuObjectif(obj) {
    try {
      var HM = window.HISTOIRE_MONDES;
      if (HM && HM.actif()) {
        var med = (HM.medailles() || []).filter(function (m) { return !HM.aMedaille(m.id) && isFinite(m.x) && isFinite(m.z); })[0];
        if (med) return { x: med.x, z: med.z, nom: maj(med.village || med.lieu || "") };
        var t = villages().filter(function (v) { return v.tournoi; })[0];
        if (t) return { x: t.x, z: t.z, nom: maj(t.nom) };
      }
    } catch (e) { /* on essaie le texte */ }
    try {
      var m = /village (?:du |des |de la |de l')?([^\s,.]+)/i.exec(obj.texte || "");
      if (m) { var k = norm(m[1]), v = villages().filter(function (x) { return norm(x.nom).split(/[\s']+/).pop() === k; })[0]; if (v) return { x: v.x, z: v.z, nom: maj(v.nom) }; }
    } catch (e) { /* rien */ }
    return null;
  }
  function poserRepere(l) { try { if (window.AIDE_IA && AIDE_IA.poserRepere) { AIDE_IA.poserRepere(l); return true; } } catch (e) { /* rien */ } return false; }

  // ---------- l'animal : un petit hérisson, dessiné ----------
  function herisson() {
    var cx = 32, cy = 36, pts = [], n = 17;
    for (var i = 0; i <= n * 2; i++) {
      var a = Math.PI * (0.92 + 1.16 * i / (n * 2)), r = i % 2 ? 22 : 29;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a) * 0.95 + 4).toFixed(1));
    }
    return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">' +
      '<polygon points="' + pts.join(" ") + '" fill="#6b4524" stroke="#4a2f16" stroke-width="1" stroke-linejoin="round"/>' +
      '<ellipse cx="32" cy="42" rx="22" ry="15" fill="#7d5430"/>' +
      '<circle cx="19" cy="33" r="5" fill="#f1d3a6" stroke="#8a6035" stroke-width="1"/><circle cx="45" cy="33" r="5" fill="#f1d3a6" stroke="#8a6035" stroke-width="1"/>' +
      '<ellipse cx="32" cy="45" rx="16" ry="13" fill="#f6dfb8"/>' +
      '<circle cx="25.5" cy="42" r="2.7" fill="#2b1b10"/><circle cx="38.5" cy="42" r="2.7" fill="#2b1b10"/>' +
      '<circle cx="26.3" cy="41" r="0.9" fill="#fff"/><circle cx="39.3" cy="41" r="0.9" fill="#fff"/>' +
      '<circle cx="32" cy="48" r="2.8" fill="#2b1b10"/><circle cx="31.2" cy="47.2" r="0.8" fill="#fff"/>' +
      '<circle cx="20.5" cy="48" r="2.6" fill="#f4a6a0" opacity=".8"/><circle cx="43.5" cy="48" r="2.6" fill="#f4a6a0" opacity=".8"/>' +
      '<path d="M28.5 51.2 Q32 54 35.5 51.2" fill="none" stroke="#2b1b10" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }

  function css() {
    if (document.getElementById("gd_css")) return;
    var s = document.createElement("style"); s.id = "gd_css";
    s.textContent =
      "#gd_zone{position:fixed;left:10px;top:122px;z-index:34;display:flex;align-items:flex-start;gap:8px;max-width:min(420px,calc(100% - 20px));pointer-events:none;animation:gd-entre .35s ease-out}" +
      "#gd_zone .gd-med{flex:none;width:64px;height:64px;border-radius:50%;background:#e9f6d8;border:3px solid #e2b23a;box-shadow:0 3px 10px rgba(0,0,0,.4);overflow:hidden;pointer-events:auto;cursor:pointer}" +
      "#gd_zone .gd-b{pointer-events:auto;background:#fffbe6;color:#1f2a1f;border:3px solid #e2b23a;border-radius:16px;padding:9px 12px;font:600 15px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.4)}" +
      "#gd_zone .gd-n{font-size:12px;font-weight:800;color:#8a5a12;letter-spacing:.02em;margin-bottom:2px}" +
      "#gd_zone .gd-bt{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:8px}" +
      "#gd_zone button{font:inherit;font-size:14px;border:none;border-radius:10px;cursor:pointer;min-height:40px;padding:6px 14px}" +
      "#gd_zone .gd-ok{background:#2f7a2b;color:#fff;font-weight:700}" +
      "#gd_zone .gd-voir{background:#e2b23a;color:#3a2a08;font-weight:700}" +
      "#gd_zone .gd-non{background:none;color:#6a3a2a;text-decoration:underline;font-weight:500;font-size:13px;padding:6px 4px;min-height:40px}" +
      "@keyframes gd-entre{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}" +
      "@media (max-width:560px){#gd_zone{top:auto;left:12px;bottom:190px;width:calc(100% - 84px);max-width:none;box-sizing:border-box}#gd_zone .gd-med{width:46px;height:46px}#gd_zone .gd-b{flex:1;min-width:0;font-size:14px;padding:8px 10px}}" +   /* Codeur 462 : en portrait la bulle du guide est en bas (comme les conseils, conseils.js) : elle recouvrait le lieu / l'heure / la météo en haut à droite ; l'invite E et le message s'empilent au-dessus (index.html, marqueur .cs-pre + --cs-h / --cs-i posés par placer()) */
      "@media (max-width:380px){#gd_zone .gd-med{width:40px;height:40px}#gd_zone .gd-b{font-size:13px;padding:6px 9px}#gd_zone .gd-bt{margin-top:5px}#gd_zone button{min-height:36px}}" +   /* Codeur 462 : à 360 px de large la pile bulle + invite + message montait jusqu'au lieu / à l'heure */
      "@media (max-height:520px){#gd_zone{top:108px}#gd_zone .gd-med{width:46px;height:46px}#gd_zone .gd-b{font-size:13px;padding:6px 9px}#gd_zone .gd-bt{margin-top:4px}#gd_zone button{min-height:34px}}" +
      "@media (pointer:coarse) and (min-width:561px) and (max-height:520px){#gd_zone{top:auto;left:176px;bottom:12px;width:calc(100% - 436px);min-width:236px;max-width:none;box-sizing:border-box}#gd_zone .gd-b{flex:1;min-width:0;padding:5px 9px}#gd_zone .gd-bt{margin-top:3px}#gd_zone button{min-height:30px}}" +   /* 436 px : la bulle s'arrête avant la rangée P B C M O (244 px + 8 + 8 + 176) */   /* Codeur 462 : téléphone en paysage : même bande que les conseils (entre le rond de marche et les boutons P B C M O), le haut est pris par l'équipe, le lieu et la mini-carte */
      "@media (prefers-reduced-motion:reduce){#gd_zone{animation:none}}";
    document.head.appendChild(s);
  }

  // Codeur 462 : place la bulle sans chevaucher le reste de l'écran. Portrait et téléphone en paysage : la bulle est en bas (CSS) ; le marqueur .cs-pre
  // (caché) fait suivre à l'invite E et au message le même empilement que pour les conseils, avec leurs hauteurs (--cs-h, --cs-i). Bureau : en haut à gauche,
  // sous la carte d'équipe (qui grandit avec la taille de texte).
  function placer() {
    if (!bulle) return;
    var h = document.documentElement.style, W = window.innerWidth;
    var bas = W <= 560 || (window.matchMedia && window.matchMedia("(pointer: coarse) and (min-width: 561px) and (max-height: 520px)").matches);
    bulle.style.top = "";
    if (bas) {
      var iv = document.getElementById("invite"), ih = (iv && !iv.classList.contains("cache") && iv.offsetHeight) ? iv.getBoundingClientRect().height + 8 : 0;
      h.setProperty("--cs-h", Math.ceil(bulle.getBoundingClientRect().height) + "px"); h.setProperty("--cs-i", Math.ceil(ih) + "px");
    } else {
      h.removeProperty("--cs-h"); h.removeProperty("--cs-i");
      var base = parseFloat(getComputedStyle(bulle).top) || 0, eq = document.getElementById("equipe"), b = eq ? eq.getBoundingClientRect().bottom + 8 : 0;
      if (b > base) bulle.style.top = Math.round(b) + "px";
    }
  }
  window.addEventListener("resize", placer);
  function fermer() {
    if (bulle) { bulle.remove(); bulle = null;
      if (!document.querySelector(".cs-bulle.cs-pre")) { document.documentElement.style.removeProperty("--cs-h"); document.documentElement.style.removeProperty("--cs-i"); } try { if (typeof VOIX !== "undefined") VOIX.arreterOrigine("guide"); } catch (e) { /* rien */ } }
    courant = null;
  }
  function dessiner() {
    if (!bulle || !courant) return;
    var c = courant;
    bulle.querySelector(".gd-n").textContent = T("nom");
    bulle.querySelector(".gd-t").textContent = c.texte();
    var ok = bulle.querySelector(".gd-ok"), voir = bulle.querySelector(".gd-voir"), non = bulle.querySelector(".gd-non");
    if (ok) ok.textContent = T("ok"); if (voir) voir.textContent = T("montre"); if (non) non.textContent = T("stop");
    placer();
  }
  function montrer(c) {
    css(); fermer();
    courant = c; tMontre = temps; derniere = temps; dernier = c.id;
    bulle = document.createElement("div"); bulle.id = "gd_zone"; bulle.setAttribute("data-no-tr", ""); bulle.setAttribute("role", "status");
    var b = document.createElement("div"); b.className = "gd-b";
    b.innerHTML = '<div class="gd-n"></div><div class="gd-t"></div>';
    var bt = document.createElement("div"); bt.className = "gd-bt";
    if (c.fin) { /* simple au revoir : pas de boutons */ }
    else {
      if (c.lieu) {
        var voir = document.createElement("button"); voir.type = "button"; voir.className = "gd-voir";
        voir.addEventListener("click", function () { var ok = poserRepere(c.lieu); fermer(); if (ok) { /* le jeu affiche déjà « Repère posé » */ } });
        bt.appendChild(voir);
      }
      var ok = document.createElement("button"); ok.type = "button"; ok.className = "gd-ok";
      ok.addEventListener("click", function () { fermer(); });
      var non = document.createElement("button"); non.type = "button"; non.className = "gd-non";
      non.addEventListener("click", function () { desactiver(true); });
      bt.appendChild(ok); bt.appendChild(non);
    }
    b.appendChild(bt);
    var med = document.createElement("div"); med.className = "gd-med"; med.innerHTML = herisson();
    med.addEventListener("click", function () { fermer(); });
    bulle.appendChild(med); bulle.appendChild(b);
    var marque = document.createElement("span"); marque.className = "cs-pre"; marque.hidden = true; bulle.appendChild(marque);   // Codeur 462 : voir placer()
    document.body.appendChild(bulle);
    dessiner(); placer();
    try { if (typeof VOIX !== "undefined") VOIX.lire(c.texte(), { origine: "guide" }); } catch (e) { /* rien */ }
  }
  window.addEventListener("langue", dessiner);

  // ---------- le réglage ----------
  function desactiver(avecMessage) {
    try { reglages.guide = false; reglages.conseils = false; } catch (e) { /* rien */ }
    ecrireReglages({ guide: false, conseils: false });
    fermer();
    if (avecMessage) { css(); montrer({ id: "adieu", fin: true, texte: function () { return T("adieu"); } }); courant.finTemps = 7; }
  }
  function activer() { try { reglages.guide = true; reglages.conseils = true; } catch (e) { /* rien */ } ecrireReglages({ guide: true, conseils: true }); }

  // ---------- ce qu'on dit, et quand ----------
  function premiere(id, quand) { return { id: id, quand: quand, texte: function () { return T(id, { o: K("objectifs", "O"), m: K("carte", "M") }); } }; }
  function inviteTexte() { try { return (typeof invite !== "undefined" && invite && invite.texte) ? String(invite.texte) : ""; } catch (e) { return ""; } }
  function dansVillage() {
    try { var jx = joueur.position.x, jz = joueur.position.z; return villages().some(function (v) { return Math.hypot(v.x - jx, v.z - jz) < Math.min(30, (v.rayon || 40) * 0.7); }); } catch (e) { return false; }
  }
  var PREMIERES = [
    premiere("medaille", function (p) { return nbInsignes(p) >= 1; }),
    premiere("evolution", function (p) { return nbEvol(p) >= 1; }),
    premiere("monde2", function () { return numMonde() === 2; }),
    premiere("monde3", function () { return numMonde() === 3; }),
    premiere("gardien", function () { return /Rivetin|Engrenot|Titanor|Colossium/.test(inviteTexte()); }),
    premiere("tour", function () { return /tour des défis/.test(inviteTexte()); }),
    premiere("marchand", function () { return /marchand/.test(inviteTexte()); }),
    premiere("bateau", function () { return /prendre le bateau/.test(inviteTexte()); }),
    premiere("tournoi", function () { return /entrer dans le Tournoi/.test(inviteTexte()); }),
    premiere("arene", function () { return /grand défi|arène de tournoi/.test(inviteTexte()); }),
    premiere("dresseur", function () { return /parler à .*\(niv\./.test(inviteTexte()); }),
    premiere("village", function () { return dansVillage(); })
  ];

  function aide(id, ms) { return coolAide[id] === undefined || temps - coolAide[id] >= ms; }
  function candidat(p) {
    for (var i = 0; i < PREMIERES.length; i++) {
      var c = PREMIERES[i];
      if (vu(c.id)) continue;
      var bon = false; try { bon = c.quand(p); } catch (e) { bon = false; }
      if (bon) return { id: c.id, texte: c.texte, noter: true };
    }
    var g = G(p);
    // défaites répétées contre le même défi
    var cles = Object.keys(g.def || {});
    for (var j = 0; j < cles.length; j++) {
      var d = g.def[cles[j]];
      if (d && d.n >= 2 && d.n - (d.dit || 0) >= 2) {
        return { id: "defaites", noter: false, defCle: cles[j], texte: function () { return d.el ? T("defaitesEl", { el: tr2(d.el) }) : T("defaites"); } };
      }
    }
    if (!enBalade(p) && equipeFatiguee(p) && aide("soin", 300)) { var vp = dansVillage() ? null : villageProche(); return { id: "soin", noter: false, lieu: vp, texte: function () { return T("soin"); } }; }
    if (!enBalade(p) && typeof p.paniers === "number" && p.paniers <= 3 && aide("paniers", 600)) { var v2 = dansVillage() ? null : villageProche(); return { id: "paniers", noter: false, lieu: v2, texte: function () { return T("paniers"); } }; }
    if (tSans >= SANS_PROGRES) {
      var obj = null; try { obj = typeof histoireObjectif === "function" ? histoireObjectif() : (window.histoireObjectif && window.histoireObjectif()); } catch (e) { obj = null; }
      if (obj && obj.titre) {
        return { id: "inactif", noter: false, lieu: lieuObjectif(obj), texte: function () {
          var t = tr2(obj.titre), x = obj.texte ? tr2(obj.texte) : "";
          return T("inactif", { obj: t + (x && x.length < 110 ? ". " + x : "") }); } };
      }
    }
    return null;
  }

  // ---------- la boucle (toutes les 0,5 s) ----------
  var t0 = performance.now();
  function pas(dt) {
    temps += dt;
    var p = P(), e = E();
    if (!p || !reglageOn() || (window.TUTO && TUTO.actif()) || (window.INTRO && INTRO.actif && INTRO.actif())) {
      if (bulle && courant && courant.fin && p && e === "pre" && temps - tMontre <= 7) return;   // le petit au revoir finit sa vie
      if (bulle) fermer();
      return;
    }
    var g = G(p);
    if (e === "pre") tPre += dt; else tPre = 0;
    if (e === "pre" || e === "combat") {
      var s = signature(p);
      if (s !== sig) { sig = s; tSans = 0; } else tSans += dt;
    }
    if (bulle) {
      placer();   // Codeur 462 : l'invite E, la carte d'équipe... bougent : on re-mesure à chaque tour
      var dur = courant && courant.finTemps ? courant.finTemps : Math.max(10, Math.min(24, 8 + (bulle.textContent || "").length * 0.06));
      if (e !== "pre" && courant && courant.noter && temps - tMontre < 5) { try { delete g.vus[courant.id]; } catch (x) { /* rien */ } }   // une fenêtre l'a chassée avant qu'on la lise : elle reviendra
      if (e !== "pre" || temps - tMontre > dur) fermer();
      return;
    }
    if (e !== "pre" || tPre < 3) return;
    if (temps - derniere < ENTRE) return;
    if (document.querySelector(".cs-bulle")) return;
    try { if (typeof histoireOuverte === "function" && histoireOuverte()) return; } catch (x) { /* rien */ }
    var c = candidat(p);
    if (!c) return;
    if (c.noter) noter(c.id);
    else if (c.defCle) { var d = g.def[c.defCle]; d.dit = d.n; coolAide.defaites = temps; }
    else { coolAide[c.id] = temps; if (c.id === "inactif") tSans = 0; }
    montrer(c);
  }
  setInterval(function () { var t = performance.now(); pas(Math.min(1, (t - t0) / 1000)); t0 = t; }, 500);

  // ---------- les défaites : on enveloppe lancerCombatDresseur (jeu.js) pour savoir qui a perdu contre quoi ----------
  (function () {
    var orig = window.lancerCombatDresseur;
    if (typeof orig !== "function" || orig._gd) return;
    var env = function (dresseur, surFin) {
      var p = P(), cle = null, el = null;
      try {
        cle = (dresseur && (dresseur.insigne || dresseur.nom)) || null;
        var e1 = dresseur && dresseur.equipe && dresseur.equipe[0];
        if (e1 && typeof elementsDe === "function") { var l = elementsDe(e1.nom); if (l && l.length === 1) el = l[0]; }
      } catch (e) { /* rien */ }
      var f = surFin;
      if (cle && p && !(surFin && surFin._gd)) {
        f = function (gagne) {
          try {
            var g = G(P()); if (g) {
              if (!g.def) g.def = {};
              var d = g.def[cle] || (g.def[cle] = { n: 0, dit: 0, el: null });
              if (gagne) { d.n = 0; d.dit = 0; } else { d.n++; d.el = el; }
            }
          } catch (e) { /* rien */ }
          if (typeof surFin === "function") return surFin(gagne);
        };
        f._gd = true;
      }
      return orig.call(this, dresseur, f);
    };
    env._gd = true;
    window.lancerCombatDresseur = env;
  })();

  window.GUIDE = {
    actif: function () { return !!(P() && reglageOn()); },
    bulleOuverte: function () { return !!bulle; },
    desactiver: function () { desactiver(false); }, activer: activer,
    montrer: function (id) { var c = PREMIERES.filter(function (x) { return x.id === id; })[0]; if (c) montrer({ id: id, texte: c.texte }); },
    etat: function () { var p = P(), g = p && p.guide; return { actif: !!(p && reglageOn()), bulle: bulle ? dernier : null, texte: bulle ? bulle.querySelector(".gd-t").textContent : "", vus: g ? Object.assign({}, g.vus) : {}, def: g ? JSON.parse(JSON.stringify(g.def || {})) : {}, tSans: tSans, temps: temps, depuis: temps - derniere }; },
    _horloge: function (s) { temps += s; tSans += s; }
  };
})();
