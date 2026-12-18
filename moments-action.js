// moments-action.js : Codeur 334 (chantier 3 de l'éval. 3) : un peu d'action dans le combat au tour par tour d'exploration.
//   Coup réussi : quand MA créature attaque, un anneau se resserre sur l'adversaire ; un toucher / clic / Espace au bon moment
//     = « Coup parfait ! » (dégâts x 1,25). Raté : dégâts normaux, aucune pénalité.
//   Parade : quand l'adversaire attaque, un « ! » et un anneau apparaissent sur MA créature ; bon moment = « Paré ! » (dégâts x 0,6).
//   Fenêtre : 0,4 s (±0,2 s autour de la fermeture de l'anneau). Un seul essai par moment (taper dix fois ne sert à rien).
//   Réglage : reglages.momentsAction (Réglages, « Moments d'action »), activé par défaut. Codeur 337 : le duo utilise aussi ce fichier ; l'arène a son « Esquive parfaite » (arene.js, REG.momentParfait) ; reglages.momentsFaciles = fenêtre x 1,6 ; mot « Maintenant ! » + sons.
// API : MOMENTS.actif(), MOMENTS.coup(objetCible) -> Promise<bool>, MOMENTS.parade(objetCreature) -> Promise<bool>, MOMENTS.etat() (essais).
"use strict";
(function () {
  var COUP = 0.9, PARADE = 0.8, DEMI = 0.3;   // secondes : fermeture de l'anneau, demi-fenêtre (Codeur 340 : 0,3 s au lieu de 0,2 s : un enfant a besoin de 0,3 à 0,5 s pour réagir)
  var ratesSuite = 0, proposeVu = false, bulleProp = null, combatsPause = 0;   // Codeur 340 : ratés d'affilée -> une seule fois « Moments plus faciles ? »
  try { combatsPause = Math.max(0, parseInt(localStorage.getItem("zoomiko_moments_plustard"), 10) || 0); } catch (e) { /* rien */ }   // Codeur 358 : combats restants avant de reproposer
  var cours = null;                           // moment en cours
  var BONUS = 1.25, PARE = 0.6;

  function actif() {
    try { return typeof reglages === "undefined" || reglages.momentsAction !== false; } catch (e) { return true; }
  }
  // Codeur 337 : aide « Moments plus faciles » : fenêtre x 1,6
  function facile() { try { return typeof reglages !== "undefined" && reglages.momentsFaciles === true; } catch (e) { return false; } }
  function fenetre() { return DEMI * (facile() ? 1.6 : 1); }
  // petits sons doux (SONS.ajouterEffet) : « ting » à l'entrée dans la fenêtre, « ting-ting » quand c'est réussi, esquive parfaite en arène
  var sonsPrets = false;
  function sons() {
    if (sonsPrets || typeof SONS === "undefined" || !SONS.ajouterEffet || !SONS.outils) return;
    sonsPrets = true;
    var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
    SONS.ajouterEffet("moment-ting", function (t) { SONS.outils().osc("sine", hz(84), t, 0.14, 0.06); });
    SONS.ajouterEffet("moment-reussi", function (t) { var O = SONS.outils(); O.osc("sine", hz(84), t, 0.16, 0.07); O.osc("sine", hz(91), t + 0.09, 0.22, 0.07); });
    SONS.ajouterEffet("esquive-parfaite", function (t) { var O = SONS.outils(); O.osc("sine", hz(79), t, 0.14, 0.07); O.osc("sine", hz(86), t + 0.08, 0.16, 0.07); O.osc("sine", hz(91), t + 0.16, 0.24, 0.06); });
  }
  function jouer(nom) { try { sons(); if (typeof sonEffet === "function") sonEffet(nom); } catch (e) { /* pas de son */ } }
  function css() {
    if (document.getElementById("ma_css")) return;
    var s = document.createElement("style"); s.id = "ma_css";
    s.textContent =
      ".ma-zone{position:fixed;left:0;top:0;width:0;height:0;z-index:25;pointer-events:none}" +
      ".ma-cible{position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;border:5px dashed rgba(255,255,255,.95);box-shadow:0 0 0 3px rgba(40,90,160,.55)}" +
      ".ma-anneau{position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;border:7px solid #ffd54a;box-shadow:0 0 12px rgba(255,213,74,.9);will-change:transform}" +
      ".ma-anneau.ma-bon{border-color:#4fd16a;box-shadow:0 0 16px rgba(79,209,106,.95)}" +
      ".ma-anneau.ma-parade{border-color:#6fc3ff;box-shadow:0 0 12px rgba(111,195,255,.9)}" +
      ".ma-anneau.ma-parade.ma-bon{border-color:#4fd16a;box-shadow:0 0 16px rgba(79,209,106,.95)}" +
      ".ma-anneau.ma-fini{opacity:.25}" +
      ".ma-signe{position:absolute;transform:translate(-50%,-100%);font:900 44px/1 system-ui,sans-serif;color:#fff;background:#2f8fd8;border:4px solid #fff;border-radius:50%;width:58px;height:58px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.35);animation:ma-saut .5s ease-in-out infinite alternate}" +
      ".ma-signe.ma-bon{background:#3fb95a}" +
      ".ma-now{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font:900 min(40px,8vw)/1 system-ui,sans-serif;color:#fff;background:#2e9e4a;border:4px solid #fff;border-radius:30px;padding:8px 16px;box-shadow:0 4px 12px rgba(0,0,0,.4);display:none}" +
      ".ma-now.ma-vu{display:block}" +
      ".ma-now.ma-pret{background:#3a78b8;font-size:min(30px,6.5vw);padding:6px 14px}" +
      ".ma-prop{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:60;max-width:min(92vw,420px);background:#fff;color:#243b53;border:3px solid #2f8fd8;border-radius:18px;padding:10px 14px;font:700 17px/1.25 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);text-align:center}" +
      ".ma-prop button{font:800 17px system-ui,sans-serif;min-height:44px;min-width:84px;margin:8px 6px 0;border-radius:22px;border:3px solid #2f8fd8;background:#e8f4ff;color:#1b4f80;cursor:pointer}" +
      ".ma-prop button.ma-oui{background:#2e9e4a;border-color:#2e9e4a;color:#fff}" +
      "@media (max-height:520px){.ma-prop{font-size:15px;padding:6px 10px;max-width:min(94vw,560px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 4px}.ma-prop .ma-t{flex:1 1 100%}.ma-prop button{min-height:44px;margin:4px 6px 0}}" +
      "@keyframes ma-saut{from{margin-top:0}to{margin-top:-8px}}" +
      ".ma-texte{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font:900 34px/1 system-ui,sans-serif;color:#fff7c2;-webkit-text-stroke:2px #2c5f2e;paint-order:stroke fill;text-shadow:0 3px 6px rgba(0,0,0,.4);animation:ma-monte 1s ease-out forwards}" +
      "@keyframes ma-monte{0%{opacity:0;margin-top:14px}15%{opacity:1}100%{opacity:0;margin-top:-34px}}" +
      "@media (max-height:520px){.ma-now{font-size:min(28px,7vw);padding:5px 12px}.ma-cible,.ma-anneau{width:64px;height:64px;margin:-32px 0 0 -32px}.ma-signe{width:44px;height:44px;font-size:32px}.ma-texte{font-size:26px}}";
    document.head.appendChild(s);
  }
  // position à l'écran d'une créature de combat : centre du corps et dessus de la tête
  function ecran(o) {
    try {
      var b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3());
      var h = new THREE.Vector3(c.x, b.max.y, c.z);
      var p = c.clone().project(camera), q = h.clone().project(camera);
      var W = innerWidth, H = innerHeight;
      var x = Math.max(40, Math.min(W - 40, (p.x + 1) / 2 * W)), y = Math.max(40, Math.min(H - 40, (1 - p.y) / 2 * H));
      var yh = Math.max(60, Math.min(H - 40, (1 - q.y) / 2 * H));
      return { x: x, y: y, yh: Math.min(yh, y - 30) };
    } catch (e) { return { x: innerWidth / 2, y: innerHeight / 3, yh: innerHeight / 3 - 50 }; }
  }
  function texte(zone, s, x, y) {
    var t = document.createElement("div"); t.className = "ma-texte"; t.textContent = s;
    t.style.left = x + "px"; t.style.top = y + "px"; zone.appendChild(t);
    setTimeout(function () { try { t.remove(); } catch (e) { /* rien */ } }, 1100);
  }
  function surUI(t) { return !!(t && t.closest && t.closest("button,#bas-combat,.fiche,.cs-bulle,.fenetre,.ma-prop,a,select,input")); }

  // lance un moment ; renvoie une promesse : vrai si le joueur a touché dans la fenêtre
  function lancer(genre, objet) {
    if (!actif() || !objet || cours) return Promise.resolve(false);
    css();
    var T = (genre === "parade" ? PARADE : COUP) * 1000, D = fenetre() * 1000;
    var pos = ecran(objet);
    var zone = document.createElement("div"); zone.className = "ma-zone"; zone.setAttribute("aria-hidden", "true");
    var cible = document.createElement("div"); cible.className = "ma-cible"; cible.style.left = pos.x + "px"; cible.style.top = pos.y + "px";
    var an = document.createElement("div"); an.className = "ma-anneau" + (genre === "parade" ? " ma-parade" : ""); an.style.left = pos.x + "px"; an.style.top = pos.y + "px";
    zone.appendChild(cible); zone.appendChild(an);
    var signe = null;
    if (genre === "parade") {
      signe = document.createElement("div"); signe.className = "ma-signe"; signe.textContent = "!";
      signe.style.left = pos.x + "px"; signe.style.top = pos.yh + "px"; zone.appendChild(signe);
    }
    var now = document.createElement("div"); now.className = "ma-now"; now.textContent = "Prêt…"; now.className = "ma-now ma-pret ma-vu";   // Codeur 337 : le mot dans la fenêtre ; Codeur 340 : « Prêt… » d'abord (on anticipe), « Maintenant ! » dans la fenêtre
    var demi = Math.min(150, innerWidth / 2 - 6); now.style.left = Math.max(demi, Math.min(innerWidth - demi, pos.x)) + "px"; now.style.top = Math.min(innerHeight - 40, pos.y + 90) + "px"; zone.appendChild(now);
    document.body.appendChild(zone);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { /* rien */ }
    var t0 = performance.now(), entree = false, fin = false, raf = 0, reussi = false, essaye = false, minuteur = 0;
    var m = { genre: genre, ok: false };
    function maj() {
      if (fin) return;
      var t = performance.now() - t0;
      var s = 1 + Math.max(0, (T - t) / T) * 1.9;            // 2,9 -> 1
      an.style.transform = "scale(" + s.toFixed(3) + ")";
      var dedans = t >= T - D && t <= T + D;
      if (!essaye) {   // Codeur 340 : « Prêt… » avant la fenêtre, « Maintenant ! » dedans, rien après
        now.classList.toggle("ma-vu", t <= T + D);
        now.classList.toggle("ma-pret", !dedans);
        var mot = tr(dedans ? "Maintenant !" : "Prêt…"); if (now.textContent !== mot) now.textContent = mot;
      }
      if (dedans && !essaye && !entree) { entree = true; jouer("moment-ting"); }
      an.classList.toggle("ma-bon", dedans && !essaye); if (signe) signe.classList.toggle("ma-bon", dedans && !essaye);
      raf = requestAnimationFrame(maj);
    }
    function toucher() {
      if (fin || essaye) return;
      essaye = true;
      var t = performance.now() - t0;
      if (t >= T - D && t <= T + D) {
        reussi = true; m.ok = true;
        texte(zone, genre === "parade" ? "Paré !" : "Coup parfait !", pos.x, pos.yh);
        an.classList.add("ma-bon"); now.classList.remove("ma-vu"); jouer("moment-reussi"); ratesSuite = 0;
        terminer(450);
      } else { an.classList.add("ma-fini"); an.classList.remove("ma-bon"); now.classList.remove("ma-vu"); rate(); }
    }
    var onPtr = function (e) { if (surUI(e.target)) return; toucher(); };
    var onKey = function (e) {
      if (e.key === " " || e.code === "Space") { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "keydown" && !e.repeat) toucher(); }
    };
    window.addEventListener("pointerdown", onPtr, true);
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true);
    var resolu;
    var promesse = new Promise(function (r) { resolu = r; });
    function terminer(delai) {
      if (fin) return; fin = true; cancelAnimationFrame(raf); clearTimeout(minuteur);
      window.removeEventListener("pointerdown", onPtr, true);
      window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true);
      cours = null; resolu(reussi);
      setTimeout(function () { try { zone.remove(); } catch (e) { /* rien */ } }, delai || 150);
    }
    cours = { fermer: function () { terminer(0); }, genre: genre, t0: t0, T: T, D: D };
    maj();
    minuteur = setTimeout(function () { if (!essaye && !fin) { an.classList.add("ma-fini"); rate(); } terminer(250); }, T + D);
    return promesse;
  }
  // Codeur 340 : 3 ratés d'affilée : une seule fois, une petite bulle (pas de fenêtre qui bloque) « Moments plus faciles ? »
  function rate() {
    ratesSuite++;
    if (ratesSuite < 3 || proposeVu || facile() || bulleProp) return;
    try { if (localStorage.getItem("zoomiko_moments_propose") === "1") { proposeVu = true; return; } } catch (e) { /* rien */ }
    if (combatsPause > 0) return;   // Codeur 358 : « Plus tard » : pas de bulle pendant 3 combats / matchs
    proposeVu = true; essais = 0;
    setTimeout(proposer, 900);
  }
  // Codeur 345 : la bulle ne cache rien d'utile : on mesure les rectangles de l'interface (barre d'actions, conseil, cartes, boutons)
  //   et on prend, de bas en haut puis de haut en bas, la première bande horizontale libre (centrée) ; jamais sur #bas-combat.
  function obstacles(b) {
    var l = [], W = innerWidth, H = innerHeight;
    var tous = document.querySelectorAll("#bas-combat,#bas-combat *,.cs-bulle,#info,#invite,.fiche,#mi_cadre,#equipe,button,body > div,body > aside,body > section");
    for (var i = 0; i < tous.length; i++) {
      var e = tous[i];
      if (e === b || b.contains(e) || (e.closest && e.closest(".ma-prop,.ma-zone"))) continue;
      var st = getComputedStyle(e);
      if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0" || st.pointerEvents === "none") continue;
      if (st.position !== "fixed" && st.position !== "absolute" && !(e.closest && e.closest("#bas-combat"))) continue;
      var r = e.getBoundingClientRect();
      if (r.width < 16 || r.height < 12 || (r.width > W * 0.9 && r.height > H * 0.6)) continue;
      if (!e.textContent.trim() && e.tagName !== "BUTTON" && !e.closest("#bas-combat")) continue;   // calque vide
      l.push(r);
    }
    return l;
  }
  function placerProp(b) {
    try {
      var H = innerHeight, r0 = b.getBoundingClientRect(), h = r0.height, w = r0.width, x0 = (innerWidth - w) / 2, x1 = x0 + w;
      b.style.transform = "translateX(-50%)"; b.style.bottom = "auto";
      var ob = obstacles(b), M = 6;
      var libre = function (t) {
        for (var i = 0; i < ob.length; i++) { var r = ob[i]; if (r.left < x1 + M && r.right > x0 - M && r.top < t + h + M && r.bottom > t - M) return false; }
        return true;
      };
      var haut = H - h - 6, bc = document.getElementById("bas-combat");
      if (bc) { var rb = bc.getBoundingClientRect(); if (rb.height > 0) haut = Math.min(haut, rb.top - h - 8); }
      var t = null, y;
      for (y = haut; y >= 6; y -= 6) if (libre(y)) { t = y; break; }
      if (t === null) for (y = 6; y <= haut; y += 6) if (libre(y)) { t = y; break; }
      if (t === null) t = Math.max(6, haut);
      b.style.top = Math.round(t) + "px";
    } catch (e) { /* rien */ }
  }
  var essais = 0;
  function proposer() {
    if (bulleProp) return;
    if (cours && essais++ < 20) { setTimeout(proposer, 700); return; }   // un autre moment est en cours : on attend la fin
    css();
    var b = document.createElement("div"); b.className = "ma-prop"; b.setAttribute("role", "status");
    b.innerHTML = "<span class=\"ma-t\">Tu veux des moments plus faciles ?</span><br>";
    var oui = document.createElement("button"); oui.type = "button"; oui.className = "ma-oui"; oui.textContent = "Oui";
    var plus = document.createElement("button"); plus.type = "button"; plus.textContent = "Plus tard";
    var non = document.createElement("button"); non.type = "button"; non.textContent = "Non";
    var fermer = function () { try { b.remove(); } catch (e) { /* rien */ } bulleProp = null; };
    oui.addEventListener("click", function () { try { localStorage.setItem("zoomiko_moments_propose", "1"); } catch (e1) { /* rien */ }
      try { reglages.momentsFaciles = true; if (typeof window.reglagesEcrire === "function") window.reglagesEcrire(); } catch (e) { /* rien */ } fermer(); });
    var plusTard = function () { combatsPause = 3; try { localStorage.setItem("zoomiko_moments_plustard", "3"); } catch (e) { /* rien */ } fermer(); };
    plus.addEventListener("click", plusTard);
    non.addEventListener("click", function () { try { localStorage.setItem("zoomiko_moments_propose", "1"); } catch (e) { /* rien */ } fermer(); });
    b.appendChild(oui); b.appendChild(plus); b.appendChild(non);
    var arene = document.getElementById("ar-ui");   // en arène, seul #ar-ui est visible (body.en-arene cache le reste)
    if (arene) { b.style.zIndex = "75"; b.style.pointerEvents = "auto"; b.style.top = "14%"; b.style.transform = "translateX(-50%)"; arene.appendChild(b); } else { document.body.appendChild(b); placerProp(b); }
    bulleProp = b;
    var suivre = setInterval(function () { if (bulleProp !== b) { clearInterval(suivre); return; } if (!arene) placerProp(b); }, 500);   // la mise en page change (conseil, barre d'actions) : on se replace
    setTimeout(function () { if (bulleProp === b) { plusTard(); } }, 12000);   // sans réponse = « Plus tard »
  }

  // Codeur 340 : « Super au bon moment » en arène : tant que la super du joueur est prête, un anneau tourne en boucle autour de sa créature
  //   (il se resserre à vitesse régulière jusqu'au cercle cible). Lancer la super dans la fenêtre = « Super parfaite ! ». Aucune pénalité.
  var sup = null, SUP_FERME = 1.0, uiVu = null, supEssai = 0;
  function supP() { return SUP_FERME + fenetre() + 0.3; }
  function superMontrer(x, y, on) {
    if (!on || !actif()) { if (sup) {
        // Codeur 358 : la super a été lancée (anneau retiré peu après un lancer) : réussie = on remet les ratés à 0 ; ratée = un raté de plus (3 d'affilée : bulle « plus faciles »)
        if (supEssai && performance.now() - supEssai.t < 700 && performance.now() - sup.t0 > 400) { if (supEssai.ok) ratesSuite = 0; else rate(); }
        supEssai = 0; cancelAnimationFrame(sup.raf); try { sup.zone.remove(); } catch (e) { /* rien */ } sup = null;
      } return; }
    css();
    var ui = document.getElementById("ar-ui");
    if (ui && ui !== uiVu) { if (uiVu) finCombat(); uiVu = ui; }   // Codeur 358 : un nouveau match d'arène = un combat de plus pour « Plus tard »
    if (!sup) {
      var zone = document.createElement("div"); zone.className = "ma-zone"; zone.setAttribute("aria-hidden", "true"); zone.style.zIndex = "70";   // au-dessus de l'interface de l'arène (#ar-ui : 60)
      var cible = document.createElement("div"); cible.className = "ma-cible";
      var an = document.createElement("div"); an.className = "ma-anneau";
      var now = document.createElement("div"); now.className = "ma-now ma-vu ma-pret"; now.textContent = "Prêt…";
      zone.appendChild(cible); zone.appendChild(an); zone.appendChild(now); (document.getElementById("ar-ui") || document.body).appendChild(zone);   // l'arène cache tout le reste de <body> (body.en-arene) : on se met dans #ar-ui
      sup = { vu: performance.now(), zone: zone, cible: cible, an: an, now: now, t0: performance.now(), raf: 0 };
      var boucle = function () {
        if (!sup) return;
        if (performance.now() - sup.vu > 500) { superMontrer(0, 0, false); return; }   // plus appelé (pause, fin de match) : on retire
        var ph = ((performance.now() - sup.t0) / 1000) % supP(), D = fenetre();
        var dedans = ph >= SUP_FERME - D && ph <= SUP_FERME + D, apres = ph > SUP_FERME + D;
        var s = 1 + Math.max(0, (SUP_FERME - ph) / SUP_FERME) * 1.9;
        sup.an.style.transform = "scale(" + s.toFixed(3) + ")"; sup.an.style.opacity = apres ? "0" : "1";
        sup.an.classList.toggle("ma-bon", dedans);
        sup.now.style.display = apres ? "none" : "block"; sup.now.classList.toggle("ma-pret", !dedans);
        var mot = tr(dedans ? "Maintenant !" : "Prêt…"); if (sup.now.textContent !== mot) sup.now.textContent = mot;
        sup.raf = requestAnimationFrame(boucle);
      };
      boucle();
    }
    sup.vu = performance.now();
    var W = innerWidth, H = innerHeight, px = Math.max(40, Math.min(W - 40, x)), py = Math.max(40, Math.min(H - 40, y));
    sup.cible.style.left = sup.an.style.left = px + "px"; sup.cible.style.top = sup.an.style.top = py + "px";
    var demi = Math.min(150, W / 2 - 6); sup.now.style.left = Math.max(demi, Math.min(W - demi, px)) + "px"; sup.now.style.top = Math.min(H - 40, py + 90) + "px";
  }
  // vrai si la super a été lancée (instant tms, performance.now()) dans la fenêtre de l'anneau
  function superVerifier(tms) {
    if (!sup) return false;
    var now = performance.now(), ph = (((tms || now) - sup.t0) / 1000) % supP(), D = fenetre();
    var ok = ph >= SUP_FERME - D && ph <= SUP_FERME + D;
    if (!tms || (tms <= now - 2 && tms >= now - 400)) supEssai = { t: now, ok: ok };   // un vrai lancer (heure passée) ; les sondes du bouton ULTIME (heure présente ou future) ne comptent pas
    return ok;
  }
  function superTexte(x, y) {
    css(); var z = document.createElement("div"); z.className = "ma-zone"; z.style.zIndex = "70"; var t = document.createElement("div"); t.className = "ma-texte";
    t.textContent = "Ultime parfaite !"; t.style.left = x + "px"; t.style.top = y + "px"; z.appendChild(t); (document.getElementById("ar-ui") || document.body).appendChild(z);
    setTimeout(function () { try { z.remove(); } catch (e) { /* rien */ } }, 1200);
  }

  // un combat qui s'arrête (fuite, K.-O.) : on nettoie
  function arreter() { if (cours) cours.fermer(); finCombat(); }
  // Codeur 358 : un combat (ou un match d'arène) fini = un de moins avant que « Plus tard » ne revienne ; un nouveau combat repart de 0 raté
  function finCombat() {
    ratesSuite = 0; proposeVu = false;
    if (combatsPause > 0) { combatsPause--; try { localStorage.setItem("zoomiko_moments_plustard", String(combatsPause)); } catch (e) { /* rien */ } }
  }

  window.MOMENTS = {
    actif: actif,
    coup: function (cible) { return lancer("coup", cible); },
    parade: function (creature) { return lancer("parade", creature); },
    arreter: arreter, superMontrer: superMontrer, superVerifier: superVerifier, superTexte: superTexte, proposer: proposer, ratesSuite: function () { return ratesSuite; },
    etat: function () { return cours ? { genre: cours.genre, depuis: performance.now() - cours.t0, T: cours.T, D: cours.D } : null; },
    BONUS: BONUS, PARE: PARE, get FENETRE() { return fenetre() * 2; }, facile: facile, jouer: jouer,
  };
})();
