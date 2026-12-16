// manette.js : la manette (Codeur 135), avec l'API Gamepad du navigateur (rien à installer).
// Aucune manette branchée : rien ne tourne (pas de boucle, aucun écouteur coûteux). La boucle ne démarre qu'à « gamepadconnected » et s'arrête quand la dernière manette part.
// Manette standard (disposition Xbox) :
//   Dans le monde : stick gauche = marcher (vers l'avant/l'arrière) et tourner, stick droit = regarder autour (Réglages : « Manette : inverser la caméra »),
//     A = agir (la touche « agir », E par défaut), B = rien (on ne quitte rien par erreur), X = carnet, Y = carte, LB = changer de vue, RB = photo,
//     gâchette droite ou clic du stick gauche = courir (tenir), gâchette gauche = journal, Retour = objectifs,
//     croix : haut = boussole, bas = regarder le ciel, gauche = album, droite = vélo/barque/monture, clic du stick droit = couper le son, Start = menu pause.
//   Dans une fenêtre ou le menu : croix (ou stick gauche) = passer d'un bouton à l'autre (focus doré bien visible), gauche/droite sur un curseur ou une liste = changer,
//     A = valider, B = retour (comme Échap), Start = fermer (comme Échap).
// Les actions du monde passent par de vraies touches simulées (celles choisies dans Réglages) : toutes les fenêtres réagissent comme au clavier.
// Interface : commandesManette() -> { avancer, tourner, regarderX, regarderY, court } ou null (utilisé par commande() de jeu.js, comme commandesTactiles).
"use strict";

(function () {
  var pad = null, boucleId = 0, tPrec = 0;
  var etatBtn = [];                 // boutons enfoncés à l'image précédente
  var stick = { x: 0, y: 0, rx: 0, ry: 0, court: false };
  var repete = { dir: "", depuis: 0, dernier: 0 };
  var dernierIdx = 0, racineVue = null;

  var DEAD = 0.22;
  function zone(x, y) {             // zone morte ronde, puis on remet à l'échelle (0 à 1) : marche douce quand on penche peu
    var m = Math.sqrt(x * x + y * y);
    if (m < DEAD) return [0, 0];
    var k = Math.min(1, (m - DEAD) / (1 - DEAD)) / m;
    return [x * k, y * k];
  }

  // ---------- message doux ----------
  var toast = null, toastT = 0;
  function dire(texte) {
    try {
      if (!toast) {
        toast = document.createElement("div");
        toast.id = "mn_toast"; toast.setAttribute("role", "status"); toast.setAttribute("aria-live", "polite");
        toast.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:95;background:rgba(40,60,40,.92);color:#fff;font:600 16px system-ui,-apple-system,'Segoe UI',sans-serif;padding:10px 18px;border-radius:20px;box-shadow:0 2px 10px rgba(0,0,0,.35);pointer-events:none;transition:opacity .4s";
        document.body.appendChild(toast);
      }
      toast.textContent = texte; toast.style.opacity = "1";
      clearTimeout(toastT); toastT = setTimeout(function () { if (toast) toast.style.opacity = "0"; }, 2800);
    } catch (e) { /* rien */ }
  }

  // ---------- touches simulées ----------
  function nomTouche(t) {
    if (!t) return null;
    if (t.indexOf("arrow") === 0) return "Arrow" + t.charAt(5).toUpperCase() + t.slice(6);
    if (t === "shift") return "Shift";
    return t;
  }
  function frapper(key) {
    if (!key) return;
    try {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent("keyup", { key: key, bubbles: true, cancelable: true }));
    } catch (e) { /* rien */ }
  }
  function action(id) { try { frapper(nomTouche(TOUCHES.cle(id))); } catch (e) { /* rien */ } }

  // ---------- fenêtres : trouver celle qui est ouverte, y déplacer le focus ----------
  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    var s = getComputedStyle(el);
    return s.display !== "none" && s.visibility !== "hidden";
  }
  var FOCALISABLE = "#ds_cv,button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),a[href]";
  function racine() {
    var etat = ""; try { etat = etat_(); } catch (e) { /* rien */ }
    if (etat === "arene") return null;   // Codeur 294 : en arène, arene.js et controles-arene.js lisent la manette eux-mêmes (A lance le match, Start = pause)
    var enfants = document.body ? document.body.children : [];
    for (var i = enfants.length - 1; i >= 0; i--) {
      var el = enfants[i];
      if (el.tagName === "CANVAS" || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el === toast) continue;
      var s = getComputedStyle(el);
      if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden" || s.pointerEvents === "none") continue;
      var r = el.getBoundingClientRect();
      if (r.width < window.innerWidth * 0.8 || r.height < window.innerHeight * 0.8) continue;
      if (el.querySelector(FOCALISABLE)) return el;
    }
    if (etat === "combat") { var h = document.getElementById("combat-hud"); if (h && visible(h) && h.querySelector(FOCALISABLE)) return h; }
    var ch = document.getElementById("cpt_hud");   // Codeur 154 : le tableau du comptage des oiseaux (comptage.js) est une barre en bas de l'écran : croix = choisir un oiseau, A = le cocher
    if (ch && visible(ch) && ch.querySelector(FOCALISABLE)) return ch;
    var rp = document.getElementById("rc_pan");   // Codeur 178 : le panneau des ricochets (ricochets.js) est une barre en bas : la croix déplace le focus entre ses boutons
    if (rp && visible(rp) && rp.querySelector(FOCALISABLE)) return rp;
    return null;
  }
  function etat_() { return typeof etat === "undefined" ? "" : etat; }
  function candidats(rac) {
    var l = rac.querySelectorAll(FOCALISABLE), out = [];
    for (var i = 0; i < l.length; i++) if (visible(l[i])) out.push(l[i]);
    return out;
  }
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function reduit_() {   // Codeur 197
    try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return true; } catch (e) { /* rien */ }
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  // Codeur 197 : marquer() fait défiler doucement jusqu'au bouton (sans animation si « réduire les animations »)
  function marquer(el) {
    var a = document.querySelectorAll(".mn-foc");
    for (var i = 0; i < a.length; i++) if (a[i] !== el) a[i].classList.remove("mn-foc");
    if (el) { el.classList.add("mn-foc"); try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduit_() ? "auto" : "smooth" }); hautSiPremier(el); } catch (e) { /* rien */ } }
  }
  // Codeur 213 : sur le premier bouton d'une fenêtre qui défile, on remonte tout en haut pour que le titre ne soit pas coupé (paysage, texte agrandi)
  function hautSiPremier(el) {
    var c = el.parentElement;
    while (c && c !== document.body) { var o = getComputedStyle(c).overflowY; if ((o === "auto" || o === "scroll") && c.scrollHeight > c.clientHeight + 1) break; c = c.parentElement; }
    if (!c || c === document.body) return;
    var f = c.querySelector("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex='-1'])");
    if (f !== el) return;
    var er = el.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if ((er.bottom - cr.top) + c.scrollTop <= c.clientHeight + 12) c.scrollTo({ top: 0, behavior: reduit_() ? "auto" : "smooth" });   // seulement si le bouton reste visible tout en haut
  }
  function css() {
    if (document.getElementById("mn_css")) return;
    var s = document.createElement("style"); s.id = "mn_css";
    s.textContent = ".mn-foc{outline:5px solid #ffb400 !important;outline-offset:2px !important;box-shadow:0 0 0 9px rgba(255,180,0,.4) !important;position:relative;z-index:1}";
    document.head.appendChild(s);
  }
  function surFocus(rac) {
    var f = document.activeElement;
    return f && f !== document.body && rac.contains(f) && f.tagName !== "BODY" ? f : null;
  }
  function naviguer(dir) {
    var rac = racine(); if (!rac) return;
    css();
    var c = candidats(rac); if (!c.length) return;
    var f = surFocus(rac);
    if (!f) { marquer(c[Math.min(dernierIdx, c.length - 1)]); return; }
    // curseur ou liste : gauche/droite changent la valeur
    if ((dir === "gauche" || dir === "droite") && (f.type === "range" || f.tagName === "SELECT")) { changerValeur(f, dir === "droite" ? 1 : -1); return; }
    // Codeur 180 : atelier de Charlie (atelier.js) : haut / bas entre les grandes cartes (.ate_carte) suivent l'ordre de la page, sans sauter au pied collant (Écouter, Fermer) ; après la dernière carte, bas va au pied
    if ((dir === "haut" || dir === "bas") && f.classList && f.classList.contains("ate_carte")) {
      var cs = c.filter(function (x) { return x.classList && x.classList.contains("ate_carte"); }), jc = cs.indexOf(f) + (dir === "bas" ? 1 : -1);
      if (jc >= 0 && jc < cs.length) { dernierIdx = c.indexOf(cs[jc]); marquer(cs[jc]); return; }
    }
    // Codeur 161 : fenêtre avec le cahier de dessins (#ds_page). Le focus spatial laissait des boutons inatteignables (couleurs, Gomme, Garder, la zone de dessin) : ici
    // gauche / droite suivent l'ordre de la page ; haut / bas vont à la rangée d'au-dessus ou d'en dessous (dans la colonne de gauche : celle du dessin, au plus près) ;
    // dans la colonne de droite (modèle, galerie) tout suit l'ordre de la page. Ça atteint toujours tous les boutons.
    var colG = f.closest ? f.closest("#ds_gauche") : null, strict = false, suite = null;
    if (rac.querySelector("#ds_page")) {
      var i0 = c.indexOf(f), sensP = (dir === "bas" || dir === "droite") ? 1 : -1, hf = f.getBoundingClientRect().height * 0.6, yf = centre(f).y;
      if (dir === "gauche" || dir === "droite" || (f.closest("#ds_page") && !colG)) suite = c[(i0 + sensP + c.length) % c.length];
      else if (colG) strict = true;
      else {   // en-tête, familles, onglets : la première rangée plus bas (ou plus haut) dans l'ordre de la page
        for (var q = i0 + sensP; q >= 0 && q < c.length; q += sensP) if ((centre(c[q]).y - yf) * sensP >= hf) { suite = c[q]; break; }
        if (!suite) suite = c[(i0 + sensP + c.length) % c.length];
      }
    }
    if (suite) { dernierIdx = c.indexOf(suite); marquer(suite); return; }
    if ((dir === "haut" || dir === "bas") && rac.querySelector("#pt_boite")) {   // Codeur 164 : ponts du ruisseau : haut / bas = la rangée voisine (jamais sautée), le bouton le plus proche en x
      var pf = centre(f), hs = f.getBoundingClientRect().height * 0.6, sg = dir === "bas" ? 1 : -1, mn = 1e9, rang = [];
      for (var z = 0; z < c.length; z++) { if (c[z] === f) continue; var dyz = (centre(c[z]).y - pf.y) * sg; if (dyz >= hs && dyz < mn) mn = dyz; }
      if (mn < 1e9) {
        for (var z2 = 0; z2 < c.length; z2++) { var dz = (centre(c[z2]).y - pf.y) * sg; if (c[z2] !== f && dz >= hs && dz < mn + hs) rang.push(c[z2]); }
        var bz = rang[0];
        for (var z3 = 1; z3 < rang.length; z3++) if (Math.abs(centre(rang[z3]).x - pf.x) < Math.abs(centre(bz).x - pf.x)) bz = rang[z3];
        dernierIdx = c.indexOf(bz); marquer(bz); return;
      }
    }
    var p = centre(f), meilleur = null, score = 1e9;
    for (var i = 0; i < c.length; i++) {
      if (c[i] === f) continue;
      var q = centre(c[i]), dx = q.x - p.x, dy = q.y - p.y, prim, sec;
      if (dir === "bas") { prim = dy; sec = Math.abs(dx); } else if (dir === "haut") { prim = -dy; sec = Math.abs(dx); }
      else if (dir === "droite") { prim = dx; sec = Math.abs(dy); } else { prim = -dx; sec = Math.abs(dy); }
      if (prim < 4) continue;
      if (strict) {   // cahier de dessins, colonne de gauche : haut / bas = une AUTRE rangée, et seulement dans cette colonne
        if (!colG.contains(c[i])) continue;
        if (prim < Math.min(f.getBoundingClientRect().height, c[i].getBoundingClientRect().height) * 0.6) continue;
      }
      var sc = prim + sec * 2.5;
      if (sc < score) { score = sc; meilleur = c[i]; }
    }
    if (!meilleur) {   // rien dans cette direction : on suit l'ordre de la page (et on boucle)
      var i0 = c.indexOf(f), sens = (dir === "bas" || dir === "droite") ? 1 : -1;
      meilleur = c[(i0 + sens + c.length) % c.length];
    }
    dernierIdx = c.indexOf(meilleur); marquer(meilleur);
  }
  function changerValeur(el, sens) {
    try {
      if (el.tagName === "SELECT") { var n = el.options.length; el.selectedIndex = (el.selectedIndex + sens + n) % n; }
      else {
        var pas = parseFloat(el.step) || 1, mn = parseFloat(el.min), mx = parseFloat(el.max), v = parseFloat(el.value) + sens * pas;
        if (isFinite(mn)) v = Math.max(mn, v); if (isFinite(mx)) v = Math.min(mx, v);
        el.value = v;
      }
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      setTimeout(function () { reprendreFocus(); }, 40);
    } catch (e) { /* rien */ }
  }
  // Codeur 240 : à l'ouverture d'une fenêtre (même si la précédente se ferme dans la même image), on repart du premier bouton et le focus doré
  // va tout de suite sur le bouton principal (Accepter de la mission rapide, famille ouverte du carnet)
  function debutFenetre(rac) {
    if (racineVue === rac) return;
    racineVue = rac; dernierIdx = 0;
    if (surFocus(rac)) return;
    var pref = rac.querySelector(".t-pied .t-btn.or:not([disabled]), .k_fa.on");
    if (pref && visible(pref)) { css(); var cl = candidats(rac); dernierIdx = Math.max(0, cl.indexOf(pref)); marquer(pref); }
  }
  function reprendreFocus() {   // la fenêtre se redessine parfois : on remet le focus au même rang
    var rac = racine(); if (!rac) return; debutFenetre(rac); if (surFocus(rac)) return;
    var c = candidats(rac); if (c.length) marquer(c[Math.min(dernierIdx, c.length - 1)]);
  }
  function valider() {
    var rac = racine(); if (!rac) return false;
    css();
    var f = surFocus(rac);
    if (!f) { var c = candidats(rac); if (c.length) { dernierIdx = Math.min(dernierIdx, c.length - 1); marquer(c[dernierIdx]); } return true; }
    var c2 = candidats(rac); var i = c2.indexOf(f); if (i >= 0) dernierIdx = i;
    if (f.tagName === "SELECT") changerValeur(f, 1);
    else if (f.type === "range") { /* rien : gauche/droite */ }
    else f.click();
    setTimeout(reprendreFocus, 60);
    return true;
  }

  // ---------- lecture de la manette ----------
  function trouver() {
    var l = [];
    try { l = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { /* rien */ }
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected) return l[i];
    return null;
  }
  function bouton(p, i) { var b = p.buttons[i]; return !!b && (b.pressed || b.value > 0.6); }
  function remise() { stick.x = stick.y = stick.rx = stick.ry = 0; stick.court = false; etatBtn = []; repete.dir = ""; }

  var CARTE = { 2: "carnet", 3: "carte", 4: "vue", 5: "photo", 6: "journal", 8: "objectifs", 12: "boussole", 13: "ciel", 14: "album", 15: "vehicule", 11: "son" };
  var DIRS = { 12: "haut", 13: "bas", 14: "gauche", 15: "droite" };

  function tour(t) {
    boucleId = 0;
    pad = trouver();
    if (!pad) { remise(); return; }   // plus de manette : la boucle s'arrête
    boucleId = requestAnimationFrame(tour);
    var dt = Math.min(0.05, Math.max(0, (t - tPrec) / 1000)); tPrec = t;
    var ax = pad.axes || [];
    var g = zone(ax[0] || 0, ax[1] || 0), d = zone(ax[2] || 0, ax[3] || 0);
    var rac = racine();
    var nouveau = [], clique = [];
    for (var i = 0; i < 17; i++) { nouveau[i] = bouton(pad, i); clique[i] = nouveau[i] && !etatBtn[i]; }
    etatBtn = nouveau;

    if (!rac) racineVue = null;
    if (rac) {
      // Codeur 240 : à l'ouverture d'une fenêtre, on repart du premier bouton (pas du rang gardé de la fenêtre d'avant, souvent « Fermer »),
      // et le focus doré va tout de suite sur le bouton principal (Accepter de la mission, famille ouverte du carnet)
      debutFenetre(rac);
      // fenêtre ouverte : le monde ne bouge pas, on navigue
      stick.x = stick.y = stick.rx = stick.ry = 0; stick.court = false;
      css(); var f0 = surFocus(rac); if (f0 && !f0.classList.contains("mn-foc")) marquer(f0);   // le bouton déjà actif devient bien visible
      var surDessin = !!f0 && f0.id === "ds_cv" && typeof dessinManette === "function";   // Codeur 161 : cahier de dessins : stick gauche = bouger le crayon, A tenu = dessiner
      if (typeof dessinManette === "function") dessinManette(surDessin ? g[0] : null, g[1], nouveau[0], dt);
      var dir = "";
      for (var k in DIRS) if (nouveau[k]) dir = DIRS[k];
      if (!dir && !surDessin) { if (g[0] > 0.6) dir = "droite"; else if (g[0] < -0.6) dir = "gauche"; else if (g[1] > 0.6) dir = "bas"; else if (g[1] < -0.6) dir = "haut"; }
      if (!dir) repete.dir = "";
      else if (dir !== repete.dir) { repete.dir = dir; repete.depuis = t; repete.dernier = t; naviguer(dir); }
      else if (t - repete.depuis > 420 && t - repete.dernier > 140) { repete.dernier = t; naviguer(dir); }
      if (clique[0] && !surDessin) valider();
      if (clique[1] || (clique[9] && etat_() !== "arene")) frapper("Escape");   // B = retour, Start = fermer (en arène Start est lu par arene.js : pas de double bascule)
      return;
    }
    if (etat_() === "arene") { stick.x = stick.y = stick.rx = stick.ry = 0; stick.court = false; return; }   // Codeur 294 : en arène, A / B / Start / croix ne frappent plus E / Échap / touches du monde (A = attaque, B = esquive)
    repete.dir = "";
    if (typeof dessinManette === "function") dessinManette(null);   // le rond du cahier de dessins disparaît quand la fenêtre se ferme
    // dans le monde
    stick.x = g[0]; stick.y = g[1];
    var sens = (typeof reglages !== "undefined" && reglages.inverserManette) ? -1 : 1;
    var ay = (typeof axeY_ === "function" ? axeY_() : 1) * sens;
    var sensi = (typeof reglages !== "undefined" && reglages.sensibilite) || 1;
    stick.rx += -d[0] * 2.6 * dt * sensi;          // même sens que le glisser tactile : cap += regarderX
    stick.ry += d[1] * 1.4 * dt * sensi * ay;
    stick.court = bouton(pad, 7) || nouveau[10];
    if (clique[0]) action("agir");
    if (clique[1]) { var ee = etat_(); if (ee && ee !== "pre" && ee !== "combat" && ee !== "depart" && ee !== "chargement") frapper("Escape"); }   // B : ferme une fenêtre du jeu sans bouton (carte, tour…) ; libre dans le monde
    if (clique[9]) frapper("Escape");   // menu pause (menu.js ouvre le menu sur Échap)
    for (var b in CARTE) if (clique[b]) action(CARTE[b]);
  }
  function axeY_() { return typeof axeY === "function" ? axeY() : 1; }

  function demarrer() { if (!boucleId) { tPrec = performance.now(); boucleId = requestAnimationFrame(tour); } }

  window.addEventListener("gamepadconnected", function () { css(); dire("Manette connectée."); demarrer(); });
  window.addEventListener("gamepaddisconnected", function () {
    if (!trouver()) { dire("Manette déconnectée."); remise(); }
    else dire("Une manette est déconnectée.");
  });
  // un clic ou une touche enlève le doré du focus (la souris et le clavier gardent leur aspect habituel)
  window.addEventListener("pointerdown", function () { var a = document.querySelectorAll(".mn-foc"); for (var i = 0; i < a.length; i++) a[i].classList.remove("mn-foc"); }, true);
  // si une manette est déjà connue au chargement (Firefox, Safari), on démarre
  setTimeout(function () { if (trouver()) demarrer(); }, 800);

  window.commandesManette = function () {
    if (!boucleId) return null;
    return { avancer: -stick.y, tourner: -stick.x, regarderX: stick.rx, regarderY: stick.ry, court: stick.court };
  };
  // regarderX/Y sont des petites quantités par image : on les vide après lecture pour ne pas les compter deux fois
  var lire = window.commandesManette;
  window.commandesManette = function () {
    var r = lire();
    if (r) { stick.rx = 0; stick.ry = 0; }
    return r;
  };
})();
