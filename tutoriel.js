// tutoriel.js : le tutoriel interactif du début (Codeur 449). 9 étapes courtes, chacune validée par une ACTION du joueur.
//   1 marcher jusqu'à la lumière dorée · 2 tourner la vue · 3 parler à Prune (E) · 4 ouvrir puis fermer la carte (M) ·
//   5 un petit combat contre une créature sauvage facile · 6 lancer un panier (capture assurée) · 7 menu > « Mes créatures » ·
//   8 montrer « ? Pose une question » et « Récompenses du jour » (sans forcer) · 9 bravo.
// Quand : juste après le choix de la 1re créature d'une NOUVELLE partie (accueil.js appelle TUTO.demarrer()), après l'introduction (intro.js).
// Il s'appuie sur le début existant : la bulle d'accueil de Prune (histoire.js) est RETENUE jusqu'à l'étape 3 (TUTO.retient()), c'est elle
// qu'on déclenche en parlant à Prune ; les conseils de début (conseils.js) se taisent pendant le tutoriel (TUTO.actif()) ; le guide
// « Une créature t'attend » (accueil.js) est marqué comme déjà fait.
// « Passer le tutoriel » : bouton toujours visible + confirmation douce. Passer = la même fin que finir (tutoriel fini, l'histoire reprend).
// « Refaire le tutoriel » : menu > Aide et partie (window.refaireTutoriel), sans toucher à la partie.
// Donnée : partie.tuto = { etape: 0..8, fini: bool, passe: bool, rejoue: bool }. Une partie sans partie.tuto = ancienne partie : tutoriel considéré fini.
// Interface : TUTO.actif() (commencé et pas fini), TUTO.retient() (l'histoire doit attendre), TUTO.demarrer(), TUTO.refaire(), TUTO.passer(), TUTO.etat().
"use strict";
(function () {
  var NB = 9;   // nombre d'étapes
  var S = { n: -1, sub: 0, ui: null, cible: null, balise: null, prune: null, creature: null, adv: null, n0: 0, acc: 0, last: 0, occupeVu: false,
    libere: false, tParle: 0, vuOuvert: false, tFerme: 0, flagCrea: false, facile: false, pvBas: false, conf: null, msg: "", tMsg: 0, tick: null, rafOn: false, essais: 0 };

  // ---------- petits outils ----------
  function P() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
  function E() { try { return etat; } catch (e) { return ""; } }
  function T(f, v) {
    if (typeof tr === "function") return tr(f, v);
    return v ? f.replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : f;
  }
  function tactile() {
    try {
      if (typeof reglages !== "undefined" && reglages.tactile === "oui") return true;
      if (typeof reglages !== "undefined" && reglages.tactile === "non") return false;
    } catch (e) { /* rien */ }
    return ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0;
  }
  function K(a) { try { return TOUCHES.k(a); } catch (e) { return { agir: "E", carte: "M", objectifs: "O" }[a] || a; } }
  function actif() { var p = P(); return !!(p && p.tuto && !p.tuto.fini); }
  function sauve() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }
  function intro() { try { return !!(window.INTRO && typeof INTRO.actif === "function" && INTRO.actif()); } catch (e) { return false; } }
  function dist(x, z) { try { return Math.hypot(joueur.position.x - x, joueur.position.z - z); } catch (e) { return 1e9; } }
  function el(id) { return document.getElementById(id); }

  // ---------- les textes (tr() : 4 langues, voir langue-tutoriel.js) ----------
  function texteEtape() {
    var tel = tactile(), k = K("agir"), kc = K("carte");
    switch (S.n) {
      case 0: return tel ? T("Marche jusqu'à la lumière dorée ! Pose le doigt sur le grand rond et glisse.")
        : (TOUCHES.fleches() ? T("Marche jusqu'à la lumière dorée ! Utilise {k} ou les flèches.", { k: TOUCHES.deplacement() }) : T("Marche jusqu'à la lumière dorée ! Utilise {k}.", { k: TOUCHES.deplacement() }));
      case 1: return tel ? T("Bravo ! Maintenant, tourne la vue : glisse le doigt sur la partie droite de l'écran.") : T("Bravo ! Maintenant, tourne la vue : garde le clic appuyé et bouge la souris.");
      case 2: return tel ? T("Voici Prune, la chercheuse ! Va près d'elle et touche le bouton {k} pour lui parler.", { k: k }) : T("Voici Prune, la chercheuse ! Va près d'elle et appuie sur {k} pour lui parler.", { k: k });
      case 3: if (S.sub === 0) return tel ? T("Ouvre la carte du monde : touche le bouton {k}.", { k: kc }) : T("Ouvre la carte du monde : appuie sur {k}.", { k: kc });
        return tel ? T("Voilà la carte ! Pour la fermer, touche l'écran.") : T("Voilà la carte ! Pour la fermer, appuie encore sur {k}.", { k: kc });
      case 4: if (S.sub === 0) return S.msg ? S.msg : (tel ? T("Une créature sauvage ! Approche-toi d'elle et touche le bouton {k} pour jouer un petit combat tout doux.", { k: k }) : T("Une créature sauvage ! Approche-toi d'elle et appuie sur {k} pour jouer un petit combat tout doux.", { k: k }));
        if (S.sub === 1) return T("À toi ! Touche une attaque pour la lancer.");
        return tel ? T("Astuce : touche l'écran quand l'anneau se referme sur la créature. Coup parfait !") : T("Astuce : clique quand l'anneau se referme sur la créature. Coup parfait !");
      case 5: return T("Elle est fatiguée ! Touche « Lancer un panier » pour devenir son amie.");
      case 6: if (E() !== "menu") return tel ? T("Ouvre le menu : touche ☰ en haut à droite.") : T("Ouvre le menu : appuie sur Échap ou clique sur ☰.");
        if (S.menuEtape === "plus") return T("Touche « Plus » pour voir d'autres choses.");
        if (S.menuEtape === "crea") return T("Touche « Mes créatures » pour voir tes amis.");
        return T("Reviens à la première page du menu avec « Retour ».");
      case 7: return tel ? T("Dans le menu, il y a aussi « ? Pose une question » pour demander de l'aide, et « Récompenses du jour » pour un cadeau chaque jour. Tu n'es pas obligé d'y aller maintenant !")
        : T("Dans le menu, il y a aussi « ? Pose une question » (touche {k}) pour demander de l'aide, et « Récompenses du jour » pour un cadeau chaque jour. Tu n'es pas obligé d'y aller maintenant !", { k: "T" });
      case 8: return tel ? T("Bravo ! Ton aventure commence. Suis les objectifs (bouton {k}) : Prune te donnera de belles missions !", { k: K("objectifs") }) : T("Bravo ! Ton aventure commence. Suis les objectifs (touche {k}) : Prune te donnera de belles missions !", { k: K("objectifs") });
    }
    return "";
  }
  var AVEC_OK = { 7: "OK", 8: "C'est parti !" };

  // ---------- l'habillage ----------
  function css() {
    if (el("tu_css")) return;
    var s = document.createElement("style"); s.id = "tu_css";
    s.textContent =
      "#tu-bulle{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:58;width:min(520px,calc(100% - 24px));box-sizing:border-box;background:#fffbe6;color:#1f2a1f;border:4px solid #e2b23a;border-radius:18px;padding:10px 14px 12px;font:700 18px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);display:none}" +
      "#tu-bulle .tu-ent{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:#6a4a00;margin-bottom:4px;letter-spacing:.3px}" +
      "#tu-bulle .tu-pts{display:inline-flex;gap:4px}#tu-bulle .tu-pts i{display:block;width:10px;height:10px;border-radius:50%;background:#e8dfb8;border:1px solid #c9b568}#tu-bulle .tu-pts i.on{background:#2f7a2b;border-color:#2f7a2b}#tu-bulle .tu-pts i.cur{background:#e2b23a;border-color:#b98a10;transform:scale(1.3)}" +
      "#tu-bulle .tu-corps{display:flex;align-items:center;gap:10px}#tu-bulle .tu-txt{flex:1}" +
      "#tu-bulle .tu-fl{flex:none;display:none;flex-direction:column;align-items:center;font-size:12px;color:#2f7a2b;min-width:44px}#tu-bulle .tu-fl b{font-size:34px;line-height:1;transition:transform .15s linear;display:block}" +
      "#tu-bulle .tu-ok{display:none;margin-top:8px;font:inherit;font-size:17px;font-weight:800;background:#2f7a2b;color:#fff;border:0;border-radius:12px;min-height:44px;padding:8px 24px;cursor:pointer}" +
      "#tu-passer{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:90;display:none;min-height:44px;padding:6px 18px;font:700 15px system-ui,sans-serif;color:#1f2a1f;background:rgba(255,255,255,.95);border:3px solid #e2b23a;border-radius:999px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35)}" +
      "#tu-passer:hover,#tu-passer:focus-visible{outline:3px solid #2f7a2b;outline-offset:2px}" +
      "#tu-anneau{position:fixed;z-index:57;display:none;pointer-events:none;border:5px solid #ffd23a;border-radius:16px;box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 18px 6px rgba(255,210,58,.9);animation:tu-puls .9s ease-in-out infinite}" +
      "#tu-anneau b{position:absolute;left:50%;top:-40px;transform:translateX(-50%);font-size:34px;line-height:1;color:#ffd23a;text-shadow:0 0 4px #000,0 0 8px #000;animation:tu-saut .6s ease-in-out infinite alternate}#tu-anneau.bas b{top:auto;bottom:-40px}" +
      "@keyframes tu-puls{0%,100%{box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 10px 3px rgba(255,210,58,.8)}50%{box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 26px 10px rgba(255,210,58,1)}}" +
      "@keyframes tu-saut{from{margin-top:0}to{margin-top:10px}}" +
      "#tu-conf{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.55);padding:16px}" +
      "#tu-conf>div{background:#fffbe6;color:#1f2a1f;border:4px solid #e2b23a;border-radius:18px;padding:18px 20px;max-width:420px;width:100%;box-sizing:border-box;font:700 18px/1.4 system-ui,sans-serif;text-align:center}" +
      "#tu-conf .tu-t{font-size:24px;margin-bottom:6px}#tu-conf .tu-bt{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:14px}" +
      "#tu-conf button{font:inherit;font-size:17px;font-weight:800;min-height:46px;padding:8px 20px;border-radius:12px;border:0;cursor:pointer}#tu-conf .tu-non{background:#2f7a2b;color:#fff}#tu-conf .tu-oui{background:#e9ece6;color:#1f2a1f}" +
      "@media (max-width:560px){#tu-bulle{top:56px;font-size:16px;padding:8px 10px 10px}#tu-passer{top:6px;font-size:14px;min-height:42px;padding:4px 14px}}" +
      "@media (max-height:520px) and (orientation:landscape){#tu-bulle{top:52px;width:min(440px,calc(100% - 420px));font-size:15px;padding:6px 10px 8px}#tu-bulle .tu-ent{margin-bottom:2px}#tu-passer{top:6px;min-height:38px;font-size:13px;padding:2px 14px}}";
    document.head.appendChild(s);
  }
  function ui() {
    if (S.ui) return S.ui;
    css();
    var b = document.createElement("div"); b.id = "tu-bulle"; b.setAttribute("role", "status"); b.setAttribute("data-no-tr", "1");
    b.innerHTML = '<div class="tu-ent"><span class="tu-no"></span><span class="tu-pts"></span></div><div class="tu-corps"><div class="tu-fl" aria-hidden="true"><b>&#9650;</b><span></span></div><div class="tu-txt"></div></div><button type="button" class="tu-ok"></button>';
    document.body.appendChild(b);
    var pts = b.querySelector(".tu-pts"); for (var i = 0; i < NB; i++) pts.appendChild(document.createElement("i"));
    b.querySelector(".tu-ok").addEventListener("click", function () { if (AVEC_OK[S.n]) suivant(); });
    var pa = document.createElement("button"); pa.id = "tu-passer"; pa.type = "button"; pa.setAttribute("data-no-tr", "1");
    pa.addEventListener("click", function (e) { e.stopPropagation(); demanderPasser(); });
    document.body.appendChild(pa);
    var an = document.createElement("div"); an.id = "tu-anneau"; an.innerHTML = "<b>▼</b>"; document.body.appendChild(an);
    S.ui = { bulle: b, passer: pa, anneau: an, txt: b.querySelector(".tu-txt"), ok: b.querySelector(".tu-ok"), fl: b.querySelector(".tu-fl"), no: b.querySelector(".tu-no"), pts: pts, vu: "" };
    return S.ui;
  }
  window.addEventListener("langue", function () { if (S.ui) { S.ui.vu = ""; majUi(); } });
  function enleverUi() {
    if (S.ui) { S.ui.bulle.remove(); S.ui.passer.remove(); S.ui.anneau.remove(); S.ui = null; if (el("info")) el("info").style.visibility = ""; }
    if (S.conf) { S.conf.remove(); S.conf = null; }
  }

  // ---------- la surbrillance d'un bouton ----------
  function cibleDom() {
    var tel = tactile(), q = null;
    switch (S.n) {
      case 0: q = tel ? "#u_stick" : null; break;
      case 2: q = tel && S.sub === 0 && el("invite") && !el("invite").classList.contains("cache") ? "#u_btE" : null; break;
      case 3: q = tel && S.sub === 0 ? '.u_pt[data-k="m"]' : null; break;
      case 4: if (S.sub === 0 && E() === "pre" && tel && el("invite") && !el("invite").classList.contains("cache")) q = "#u_btE"; else if (S.sub === 1) q = "#actions button:not([disabled])"; break;
      case 5: q = "#btn-panier:not([disabled])"; break;
      case 6: if (E() !== "menu") q = "#u_hamb"; else if (S.menuEtape === "plus") q = "#u_boite .u_plusbt"; else if (S.menuEtape === "crea") q = S.boutonCrea; break;
      case 7: q = "#u_hamb"; break;
      case 8: q = "#u_hamb"; break;
    }
    if (!q) return null;
    if (typeof q !== "string") return q;
    return document.querySelector(q);
  }
  function majAnneau() {
    var a = S.ui && S.ui.anneau; if (!a) return;
    var c = S.ui.bulle.style.display === "none" || E() === "histoire" ? null : cibleDom();
    if (c && c.offsetParent === null && getComputedStyle(c).position !== "fixed") c = null;
    var r = c && c.getBoundingClientRect();
    var zone = c && c.closest ? c.closest(".u_liste") : null;
    if (zone && r) {
      var zr = zone.getBoundingClientRect();
      if (r.top < zr.top || r.bottom > zr.bottom) { try { c.scrollIntoView({ block: "center" }); } catch (e) { /* rien */ } r = c.getBoundingClientRect(); zr = zone.getBoundingClientRect(); if (r.top < zr.top - 2 || r.bottom > zr.bottom + 2) r = null; }
    }
    if (!r || r.width < 4 || r.height < 4 || E() === "depart") { a.style.display = "none"; return; }
    var m = 7;
    a.style.display = "block"; a.style.left = (r.left - m) + "px"; a.style.top = (r.top - m) + "px"; a.style.width = (r.width + 2 * m - 10) + "px"; a.style.height = (r.height + 2 * m - 10) + "px";
    a.classList.toggle("bas", r.top < 52);
  }

  // ---------- le texte et le bouton Passer ----------
  function visibleBulle() {
    var e = E();
    if (S.n < 0 || intro()) return false;
    if (e === "histoire" || e === "depart" || e === "chargement" || e === "creatures") return false;
    if (S.n === 6) return e === "pre" || e === "menu";
    if (S.n === 3) return e === "pre" || e === "carte";
    if (S.n === 4 || S.n === 5) {
      if (e === "pre") return S.n === 4 && S.sub === 0;
      if (e === "combat" && typeof combat !== "undefined" && combat && !combat.fini) {
        if (S.n === 5) return !combat.occupe;
        return S.sub === 2 || (S.sub === 1 && !combat.occupe);
      }
      return false;
    }
    return e === "pre";
  }
  function placerBulle() {
    var b = S.ui.bulle, e = E();
    if (e === "combat") {
      var h = el("bas-combat"), r = h ? h.getBoundingClientRect() : null, top = 0;
      ["fiche-adv", "fiche-moi"].forEach(function (i) { var f = el(i); if (f) top = Math.max(top, f.getBoundingClientRect().bottom); });
      b.style.top = "auto"; b.style.bottom = Math.round((r ? window.innerHeight - r.top : 170) + 8) + "px";
      var libre = (r ? r.top : window.innerHeight - 160) - 16 - top;
      b.style.maxHeight = libre > 70 ? Math.floor(libre) + "px" : ""; b.style.overflow = libre > 70 ? "auto" : "";
    } else {
      b.style.bottom = ""; b.style.maxHeight = ""; b.style.overflow = "";
      // portrait : sous la carte d'équipe et la mini-carte, pour ne cacher ni l'une ni l'autre
      var pb = S.ui.passer.getBoundingClientRect(), jeu = e === "pre" || e === "carte";
      // Codeur 462 : la bulle ne recouvre plus le lieu / l'heure / la météo (#info), ni la notification des défis (#defis-toast) : elle se place dessous
      var tb = visibleBas("defis-toast"), ib = visibleBas("info");
      b.style.left = ""; b.style.width = ""; b.style.transform = ""; if (el("info")) el("info").style.visibility = "";
      if (portrait() && jeu) b.style.top = Math.max(198, Math.round(pb.bottom + 8), ib ? Math.round(ib + 8) : 0, tb ? Math.round(tb + 8) : 0) + "px";
      else if (jeu && compactPaysage()) {
        // téléphone en paysage : colonne entre la carte d'équipe (à gauche) et le lieu / la mini-carte (à droite)
        var q = el("equipe"), qr = q && q.getBoundingClientRect(), inf = el("info"), ir = inf && inf.getBoundingClientRect(), gauche = Math.round((qr && qr.width ? qr.right : 200) + 10);
        var droite = (ir && ir.width && getComputedStyle(inf).display !== "none") ? ir.left - 8 : window.innerWidth - 184;
        if (inf && droite - gauche < 190) { inf.style.visibility = "hidden"; droite = window.innerWidth - 184; }   // texte très grand sur petit téléphone : pas de place à côté du lieu / de l'heure, qui s'effacent le temps de la bulle
        b.style.left = gauche + "px"; b.style.transform = "none"; b.style.width = Math.max(180, Math.min(440, Math.round(droite - gauche))) + "px";
        b.style.top = Math.max(6, tb ? Math.round(tb + 6) : 0) + "px";
      } else {
        b.style.top = jeu && tb ? Math.round(Math.max(64, tb + 8)) + "px" : "";
        // bureau, texte grand : la carte d'équipe (zoomée) dépassait sur la bulle centrée : la bulle se décale à droite de la carte
        var q2 = el("equipe"), r2 = q2 && q2.getBoundingClientRect(), bw = Math.min(520, window.innerWidth - 24);
        if (jeu && r2 && r2.width && r2.right + 10 > (window.innerWidth - bw) / 2 && window.innerWidth > 560) {
          var gg = Math.round(r2.right + 10);
          b.style.left = gg + "px"; b.style.transform = "none"; b.style.width = Math.max(260, Math.min(520, window.innerWidth - gg - 12)) + "px";
        }
      }
    }
  }
  function visibleBas(id) { var x = el(id); if (!x) return 0; var c = getComputedStyle(x); if (c.display === "none" || c.visibility === "hidden") return 0; var r = x.getBoundingClientRect(); return r.width > 2 ? r.bottom : 0; }
  function compactPaysage() { return window.innerWidth > 560 && !!(window.matchMedia && window.matchMedia("(pointer: coarse) and (max-height: 520px)").matches); }
  function portrait() { return window.innerWidth <= 560 && window.innerHeight > window.innerWidth; }
  function placerPasser() {
    var pa = S.ui.passer, e = E();
    // Codeur 462 : en jeu libre le bouton « Passer le tutoriel » est partout sous la carte d'équipe, à gauche (au centre en haut il recouvrait la notification des défis)
    if (!portrait() && !(e === "pre" || e === "carte")) { pa.style.left = ""; pa.style.top = ""; pa.style.transform = ""; return; }
    var top = 6, gauche = false;
    if (e === "combat") { var b = 0; ["fiche-adv", "fiche-moi"].forEach(function (i) { var f = el(i); if (f) b = Math.max(b, f.getBoundingClientRect().bottom); }); top = b + 6; }
    else if (e === "pre" || e === "carte") { var q = el("equipe"), r = q && q.getBoundingClientRect(); top = (r && r.height ? r.bottom : 100) + 8; gauche = true; }
    pa.style.top = Math.round(top) + "px"; pa.style.left = gauche ? "12px" : "50%"; pa.style.transform = gauche ? "none" : "translateX(-50%)";
  }
  function majFleche() {
    var f = S.ui.fl;
    var c = S.cible && E() === "pre" && S.n <= 4 ? S.cible : null;
    if (!c || (S.n === 4 && S.sub !== 0)) { f.style.display = "none"; return; }
    try {
      var tx = typeof c.x === "number" ? c.x : c.x(), tz = typeof c.z === "number" ? c.z : c.z();
      var dx = tx - joueur.position.x, dz = tz - joueur.position.z, cc = cap;
      var ang = Math.atan2(-dx * Math.cos(cc) + dz * Math.sin(cc), dx * Math.sin(cc) + dz * Math.cos(cc));
      f.style.display = "flex"; f.firstChild.style.transform = "rotate(" + ang + "rad)";
      f.lastChild.textContent = Math.round(Math.hypot(dx, dz)) + " m";
    } catch (e) { f.style.display = "none"; }
  }
  function majUi() {
    if (!S.ui) return;
    var u = S.ui, e = E();
    var voir = visibleBulle();
    u.bulle.style.display = voir ? "block" : "none";
    if (!voir && el("info")) el("info").style.visibility = "";   // Codeur 462 : voir placerBulle()
    // le bouton Passer reste là tout le temps (sauf sur l'écran titre et pendant l'introduction)
    var passerVu = !intro() && e !== "depart" && e !== "chargement" && !S.conf;
    u.passer.style.display = passerVu ? "block" : "none";
    u.passer.textContent = T("Passer le tutoriel"); placerPasser();
    if (voir) {
      var t = texteEtape(), cle = S.n + "|" + S.sub + "|" + t + "|" + (AVEC_OK[S.n] || "");
      if (u.vu !== cle) {
        u.vu = cle; u.txt.textContent = t;
        u.no.textContent = T("Tutoriel {n}/{t}", { n: S.n + 1, t: NB });
        for (var i = 0; i < NB; i++) u.pts.children[i].className = i < S.n ? "on" : i === S.n ? "cur" : "";
        var bo = AVEC_OK[S.n]; u.ok.style.display = bo ? "inline-block" : "none"; if (bo) u.ok.textContent = T(bo);
        try { if (typeof VOIX !== "undefined" && VOIX.actif && VOIX.actif()) VOIX.lire(t, { origine: "tuto" }); } catch (x) { /* rien */ }
      }
      placerBulle(); majFleche();
    }
    majAnneau();
  }

  // ---------- le monde : balise dorée, Prune, créature ----------
  function sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
  // loin des panneaux, des actions de village (grand défi, boutique…) et de la maison : « E » ne doit jamais ouvrir autre chose que ce que le tutoriel montre
  function loinDesAutres(x, z, r) {
    try {
      if (typeof panneaux !== "undefined") for (var i = 0; i < panneaux.length; i++) if (Math.hypot(x - panneaux[i].x, z - panneaux[i].z) < r) return false;
      if (typeof actionsVillages === "function") { var L = actionsVillages(); for (var j = 0; j < L.length; j++) if (Math.hypot(x - L[j].x, z - L[j].z) < L[j].r + 2) return false; }
      if (monde.maison && Math.hypot(x - monde.maison.x, z - monde.maison.z) < r) return false;
    } catch (e) { /* rien */ }
    return true;
  }
  function placeLibre(dmin, dmax, marge, angles, strict) {
    try {
      var jx = joueur.position.x, jz = joueur.position.z, essais = angles || [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3, 0.25, -0.25, 1.8, -1.8, 2.4, -2.4, 3.1];
      for (var pass = 0; pass < 2; pass++) for (var d = dmin; d <= dmax + 8; d += 1.5) for (var i = 0; i < essais.length; i++) {
        var a = cap + essais[i], x = jx + Math.sin(a) * d, z = jz + Math.cos(a) * d;
        if (monde.dansLEau(x, z) || (typeof s_obstacle === "function" && s_obstacle(x, z, marge || 1.6)) || Math.abs(x) > monde.taille - 5 || Math.abs(z) > monde.taille - 5) continue;
        if (strict && pass === 0 && !loinDesAutres(x, z, 7)) continue;
        var ok = true;
        if (pass === 0 && typeof s_obstacle === "function") for (var q = 2; q < d; q += 2) if (s_obstacle(jx + Math.sin(a) * q, jz + Math.cos(a) * q, 1.4)) { ok = false; break; }
        if (ok) return { x: x, z: z };
      }
    } catch (e) { /* rien */ }
    return null;
  }
  function creerBalise() {
    if (S.balise || typeof THREE === "undefined") return;
    var g = new THREE.Group(), mat = function (o) { return new THREE.MeshBasicMaterial(Object.assign({ color: 0xffd23a, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }, o)); };
    var anneau = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.5, 36), mat({ opacity: 0.85 })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.08; g.add(anneau);
    var pilier = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 9, 24, 1, true), mat({ opacity: 0.22 })); pilier.position.y = 4.5; g.add(pilier);
    var fleche = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4), mat({ opacity: 0.95 })); fleche.rotation.x = Math.PI; g.add(fleche);
    g.userData = { fleche: fleche, anneau: anneau };
    g.visible = false; scene.add(g); S.balise = g;
  }
  function poserBalise(x, z, haut, petit) {
    creerBalise(); var g = S.balise; if (!g) return;
    g.position.set(x, sol(x, z), z); g.userData.haut = haut || 2.4; g.scale.setScalar(petit ? 0.6 : 1); g.visible = true;
  }
  function cacherBalise() { if (S.balise) S.balise.visible = false; }
  function boucleVisuelle() {
    if (S.rafOn) return; S.rafOn = true;
    (function f() {
      if (!S.rafOn) return;
      requestAnimationFrame(f);
      try {
        var t = performance.now() / 1000;
        if (S.balise && S.balise.visible) { S.balise.userData.fleche.position.y = (S.balise.userData.haut || 2.4) + Math.sin(t * 4) * 0.25; S.balise.userData.anneau.scale.setScalar(1 + Math.sin(t * 3) * 0.08); }
        if (S.prune) { S.prune.g.position.y = sol(S.prune.x, S.prune.z) + Math.max(0, Math.sin(t * 2.2)) * 0.05; }
      } catch (e) { /* rien */ }
    })();
  }
  function figurePrune(x, z) {
    var g = null;
    try {
      if (typeof personnage === "function" && typeof aleaPerso === "function") { var p = personnage(aleaPerso({ robe: true, corps: 0x8a5bc4, peau: 0xf2c9a0, cheveux: 0x6a4a2a, chapeau: "rien" })); g = p.g; }
    } catch (e) { g = null; }
    if (!g) {
      g = new THREE.Group();
      var m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.55, 1.5, 10), new THREE.MeshLambertMaterial({ color: 0x8a5bc4 })); m1.position.y = 0.9; g.add(m1);
      var m2 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshLambertMaterial({ color: 0xf2c9a0 })); m2.position.y = 1.85; g.add(m2);
    }
    // une étiquette « Prune » au-dessus de la tête
    try {
      var c = document.createElement("canvas"); c.width = 256; c.height = 80; var x2 = c.getContext("2d");
      x2.fillStyle = "rgba(255,251,230,.95)"; x2.strokeStyle = "#e2b23a"; x2.lineWidth = 6; x2.beginPath(); x2.roundRect ? x2.roundRect(8, 8, 240, 64, 22) : x2.rect(8, 8, 240, 64); x2.fill(); x2.stroke();
      x2.fillStyle = "#1f2a1f"; x2.font = "bold 40px system-ui,sans-serif"; x2.textAlign = "center"; x2.textBaseline = "middle"; x2.fillText("Prune", 128, 42);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, fog: false })); sp.scale.set(1.9, 0.6, 1); sp.position.y = 2.75; sp.renderOrder = 10; g.add(sp);
    } catch (e) { /* étiquette facultative */ }
    g.position.set(x, sol(x, z), z); g.rotation.y = Math.atan2(joueur.position.x - x, joueur.position.z - z);
    scene.add(g);
    return { g: g, x: x, z: z };
  }
  function enleverPrune() { if (S.prune) { try { scene.remove(S.prune.g); } catch (e) { /* rien */ } S.prune = null; } }
  function liberer() { if (S.rayon0) { try { S.rayon0.c.rayon = S.rayon0.r; } catch (e) { /* rien */ } S.rayon0 = null; } }
  function placerCreature() {
    try {
      var L = typeof listeSauvages === "function" ? listeSauvages().filter(function (s) { return s.milieu === "sol" && !s.grotte && !s.majest && !s.supergiga && !s.rare && !s.rare2 && s.niv <= 8 && s.caractere !== "timide" && !(typeof S_DEPARTS !== "undefined" && S_DEPARTS.indexOf(s.base) >= 0) && s.objet; }) : [];
      if (!L.length) return null;
      var jx = joueur.position.x, jz = joueur.position.z;
      L.sort(function (a, b) { return Math.hypot(a.x - jx, a.z - jz) - Math.hypot(b.x - jx, b.z - jz); });
      var c = L[0], pos = placeLibre(6.5, 8.5, 1.4, null, true);
      if (!pos) return null;
      liberer(); S.rayon0 = { c: c, r: c.rayon };
      c.rayon = 0.4;   // elle reste là où le tutoriel la montre
      c.x = pos.x; c.z = pos.z; c.dom = { x: pos.x, z: pos.z }; c.y0 = sol(pos.x, pos.z); c.etat = "repos"; c.cible = null; c.chrono = 3; c.niv = Math.min(c.niv, 5);
      if (typeof s_placer === "function") s_placer(c, 0, 0);
      return c;
    } catch (e) { return null; }
  }

  // ---------- les étapes ----------
  function aller(n) {
    var p = P(); if (!p || !p.tuto) return;
    S.n = n; S.sub = 0; S.msg = ""; S.cible = null; S.acc = 0; S.last = 0; S.occupeVu = false; S.facile = false; S.pvBas = false; S.menuEtape = ""; S.boutonCrea = null; S.flagCrea = false;
    cacherBalise();
    if (n >= NB) { terminer(false); return; }
    p.tuto.etape = n; sauve();
    if (S.ui) S.ui.vu = "";
    switch (n) {
      case 0: { var pos = placeLibre(8, 9.5, 1.8); if (pos) { S.cible = pos; poserBalise(pos.x, pos.z, 2.4); } else aller(1); break; }
      case 1: S.last = cap; break;
      case 2: {
        enleverPrune(); var q = placeLibre(5, 6.5, 1.4, [0.5, -0.5, 0.8, -0.8, 0.3, -0.3, 1.2, -1.2], true) || placeLibre(3.5, 4.5, 0.8);
        S.libere = false; S.tParle = 0; S.vuOuvert = false; S.tFerme = 0; S.dial = false;
        if (q) { S.prune = figurePrune(q.x, q.z); S.cible = { x: q.x, z: q.z }; poserBalise(q.x, q.z, 3.6, true); } else { S.libere = true; aller(3); }
        break; }
      case 3: break;
      case 4: demarrerCombatEtape(); break;
      case 6: S.dejaMenu = false; break;
      default: break;
    }
  }
  function suivant() { aller(S.n + 1); }
  function demarrerCombatEtape() {
    S.sub = 0; S.adv = null; var p = P();
    S.n0 = (p.histoire && p.histoire.captures) || 0;
    var c = placerCreature();
    if (!c) { aller(6); return; }   // aucune créature disponible : on saute le combat et le panier
    S.creature = c; S.cible = { x: function () { return c.x; }, z: function () { return c.z; } }; poserBalise(c.x, c.z, 3.4, true);
  }

  function parlerAPrune() {
    if (S.n !== 2 || S.sub !== 0) return;
    S.sub = 1; S.libere = true; S.tParle = performance.now(); S.vuOuvert = false; S.tFerme = 0; S.dial = false;
    cacherBalise();
  }
  function dialoguePrune() {
    S.dial = true;
    var lignes = [T("Bonjour ! Je m'appelle Prune, je suis chercheuse ici, au village du pré."), T("Mon carnet est encore tout vide : tu veux bien m'aider à le remplir ?"), T("D'abord, apprenons les gestes de base : tu es déjà bien parti !")];
    try { if (typeof dialogue === "function") { dialogue("Prune", lignes, null); return; } } catch (e) { /* rien */ }
    S.vuOuvert = true;
  }

  // la sécurité du combat du tutoriel : la créature sauvage ne tombe jamais à zéro, la mienne non plus
  function proteger() {
    try {
      if (!actif() || !(S.n === 4 || S.n === 5) || typeof combat === "undefined" || !combat || combat.fini || combat.duo) return;
      var changed = false, adv = combat.adv, moi = combat.moi;
      if (S.adv && adv === S.adv) { var mini = Math.ceil(stats(adv).pv * (S.n === 4 ? 0.5 : 0.12)); if (adv.pv > 0 && adv.pv < mini) { adv.pv = mini; changed = true; } }
      if (moi && moi.pv > 0) { var mm = Math.ceil(stats(moi).pv * 0.35); if (moi.pv < mm) { moi.pv = mm; changed = true; } }
      if (changed && typeof majFiches === "function") majFiches();
    } catch (e) { /* rien */ }
  }

  function ticEtape() {
    var e = E(), p = P();
    switch (S.n) {
      case 0:
        if (e === "pre" && S.cible && dist(S.cible.x, S.cible.z) < 2.4) suivant();
        break;
      case 1:
        if (e === "pre") { S.acc += Math.abs(cap - S.last); if (S.acc > 1.1) { suivant(); break; } }
        S.last = cap; break;
      case 2:
        if (S.sub === 1) {
          var now = performance.now(), ouvert = false;
          try { ouvert = typeof histoireOuverte === "function" && histoireOuverte(); } catch (x) { /* rien */ }
          if (ouvert) { S.vuOuvert = true; S.tFerme = 0; }
          else if (S.vuOuvert) { if (!S.tFerme) S.tFerme = now; else if (now - S.tFerme > 900) { enleverPrune(); suivant(); } }
          else if (!S.dial && e === "pre" && now - S.tParle > 2600) dialoguePrune();   // la bulle de Prune (histoire.js) est déjà passée (reprise) : un petit mot à la place
        }
        break;
      case 3:
        if (S.sub === 0 && e === "carte") S.sub = 1;
        else if (S.sub === 1 && e !== "carte") suivant();
        break;
      case 4:
        if (S.sub === 0) {
          if (e === "combat" && typeof combat !== "undefined" && combat && combat.mode === "sauvage" && !combat.duo && !combat.fini) { S.adv = combat.adv; S.sub = 1; S.occupeVu = false; cacherBalise(); }
          else if (e === "combat" && typeof combat !== "undefined" && combat && combat.duo) { /* rare : 2 contre 2, on laisse jouer puis on recommence */ }
          else if (e === "pre" && S.creature && typeof listeSauvages === "function" && listeSauvages().indexOf(S.creature) < 0) demarrerCombatEtape();   // la créature a disparu : une autre prend sa place
        } else {
          if (e !== "combat" || typeof combat === "undefined" || !combat || combat.fini) { if (e === "pre") { S.msg = T("Pas grave, on réessaie avec une autre créature !"); demarrerCombatEtape(); S.msg = T("Pas grave, on réessaie avec une autre créature !"); } break; }
          if (S.sub === 1) { if (!combat.occupe) S.occupeVu = true; else if (S.occupeVu) S.sub = 2; }
          else if (S.sub === 2 && !combat.occupe) aller(5);
        }
        break;
      case 5:
        if (typeof combat !== "undefined" && combat && !combat.fini && e === "combat") {
          S.facile = true;
          if (!combat.occupe && !S.pvBas) {   // à mon tour : la créature est fatiguée (c'est le bon moment pour le panier)
            S.pvBas = true;
            try { var a = combat.adv; if (a === S.adv) { a.pv = Math.max(1, Math.ceil(stats(a).pv * 0.25)); if (typeof majFiches === "function") majFiches(); } } catch (x) { /* rien */ }
          }
        } else if (e === "pre") {
          S.facile = false;
          var cap1 = (p.histoire && p.histoire.captures) || 0;
          if (cap1 > S.n0) suivant();
          else { aller(4); S.msg = T("Pas grave, on réessaie avec une autre créature !"); }
        }
        break;
      case 6:
        if (e === "menu") {
          S.dejaMenu = true;
          var boite = el("u_boite"), plus = boite && boite.querySelector(".u_plusbt"), reste = el("u_plus");
          if (plus && reste) {
            var ouvert2 = getComputedStyle(reste).display !== "none";
            S.menuEtape = ouvert2 ? "crea" : "plus";
            if (ouvert2) { var bs = reste.querySelectorAll("button"), a1 = T("Mes créatures"); S.boutonCrea = null; for (var i = 0; i < bs.length; i++) if (bs[i].textContent.indexOf("Mes créatures") >= 0 || bs[i].textContent.indexOf(a1) >= 0) { S.boutonCrea = bs[i]; break; } if (!S.boutonCrea) S.menuEtape = "autre"; }
          } else S.menuEtape = "autre";
        }
        if (S.flagCrea) suivant();
        break;
      default: break;
    }
  }

  // ---------- passer / finir ----------
  function demanderPasser() {
    if (!actif() || S.conf) return;
    css();
    var f = document.createElement("div"); f.id = "tu-conf"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("data-no-tr", "1");
    f.innerHTML = '<div><div class="tu-t"></div><div class="tu-m"></div><div class="tu-bt"><button type="button" class="tu-non"></button><button type="button" class="tu-oui"></button></div></div>';
    f.querySelector(".tu-t").textContent = T("Tu es sûr ?");
    f.querySelector(".tu-m").textContent = T("Tu pourras le refaire depuis le menu (Aide et partie).");
    var non = f.querySelector(".tu-non"), oui = f.querySelector(".tu-oui");
    non.textContent = T("Non, continuer"); oui.textContent = T("Oui, passer");
    non.addEventListener("click", function () { fermerConf(); });
    oui.addEventListener("click", function () { fermerConf(); terminer(true); });
    document.body.appendChild(f); S.conf = f; non.focus();
    if (S.ui) S.ui.passer.style.display = "none";
  }
  function fermerConf() { if (S.conf) { S.conf.remove(); S.conf = null; } }
  window.addEventListener("keydown", function (e) {
    if (!S.conf) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fermerConf(); }
    else if (e.key === "Enter" || e.key === " ") { /* le bouton ciblé répond */ e.stopImmediatePropagation(); }
  }, true);

  function terminer(passe) {
    var p = P(); if (!p) return;
    if (!p.tuto) p.tuto = {};
    p.tuto.fini = true; p.tuto.passe = !!passe; p.tuto.etape = NB;
    // l'histoire (histoire.js) retrouve son cours : les conseils qui feraient doublon sont déjà « vus »
    try {
      if (!p.conseilsVus || typeof p.conseilsVus !== "object") p.conseilsVus = {};
      ["bouger", "approcher", "attaque", "momentsAction", "panier"].forEach(function (id) { p.conseilsVus[id] = true; });
      p.guidePrairie = true;
    } catch (e) { /* rien */ }
    S.libere = true; S.facile = false;
    arreter();
    // passer pendant un combat ou un menu : on ne ferme rien, le jeu continue normalement
    sauve();
    try { if (typeof majHistoire === "function") majHistoire("verifier"); } catch (e) { console.error(e); }
  }
  function arreter() {
    liberer();
    S.n = -1; S.sub = 0; S.cible = null; S.creature = null; S.adv = null;
    enleverPrune();
    if (S.balise) { try { scene.remove(S.balise); } catch (e) { /* rien */ } S.balise = null; }
    enleverUi(); S.rafOn = false;
    if (S.tick) { clearInterval(S.tick); S.tick = null; }
    try { if (typeof VOIX !== "undefined" && VOIX.arreterOrigine) VOIX.arreterOrigine("tuto"); } catch (e) { /* rien */ }
  }

  // ---------- les branchements sur le reste du jeu ----------
  var branche = false;
  function brancher() {
    if (branche) return; branche = true;
    // 1. les invites « E » : Prune (étape 3) ; pas de combat avec une autre créature tant que le tutoriel ne le demande pas
    if (typeof window.chercherInvite === "function") {
      var orig = window.chercherInvite;
      window.chercherInvite = function () {
        var r = orig.apply(this, arguments);
        try {
          if (!actif() || S.n < 0) return r;
          if (S.n === 2 && S.sub === 0 && S.prune && dist(S.prune.x, S.prune.z) < 3.4) return { texte: "Appuie sur E pour parler à Prune", faire: parlerAPrune };
          if (S.n === 4 && S.sub === 0 && S.creature && dist(S.creature.x, S.creature.z) < 3.4) {   // la créature du tutoriel passe avant un habitant ou un panneau tout proche
            if (r && r.sauvage === S.creature) return r;
            var sv = S.creature;
            return { texte: "Appuie sur E pour affronter " + sv.nom + " (niv. " + sv.niv + ")", faire: function () { lancerCombatSauvage(creatureDuSauvage(sv), sv); }, sauvage: sv };
          }
          if (r && r.sauvage && S.n <= 4 && !(S.n === 4 && S.sub === 0 && S.creature && r.sauvage === S.creature)) return null;
        } catch (e) { /* rien */ }
        return r;
      };
    }
    // 2. le panier du tutoriel : la capture est assurée (le point d'entrée « gardienChance » de lancerPanier, colossaux-fin.js)
    var og = window.gardienChance;
    window.gardienChance = function (adv, base, mult) {
      try { if (S.facile && S.adv && adv === S.adv) return 1; } catch (e) { /* rien */ }
      return typeof og === "function" ? og.apply(this, arguments) : base;
    };
    // 3. « Mes créatures » ouvertes (étape 7)
    if (typeof window.ouvrirMesCreatures === "function") {
      var om = window.ouvrirMesCreatures;
      window.ouvrirMesCreatures = function () { try { if (actif() && S.n === 6) S.flagCrea = true; } catch (e) { /* rien */ } return om.apply(this, arguments); };
    }
  }

  function boucle() {
    try {
      var p = P();
      if (!p || !p.tuto || p.tuto.fini) { if (S.n >= 0 || S.ui) arreter(); return; }
      if (S.n < 0) { return; }
      if (!joueur || E() === "depart" || E() === "chargement") { majUi(); return; }
      if (!intro()) { ticEtape(); }
      majUi();
    } catch (e) { console.error(e); }
  }
  function lancerUi() {
    if (S.tick) return;
    brancher(); ui(); boucleVisuelle();
    S.tick = setInterval(boucle, 120);
    var p = P(); var n = Math.max(0, Math.min(NB - 1, (p.tuto.etape | 0)));
    if (n === 5) n = 4;   // un combat n'est pas sauvegardé : on reprend à son début
    // le jeu doit être prêt (un état « pre ») avant de poser quoi que ce soit dans le monde
    var essais = 0, att = setInterval(function () {
      essais++;
      var pp = P();
      if (!pp || !pp.tuto || pp.tuto.fini) { clearInterval(att); return; }
      if (E() === "pre" && !intro() && typeof joueur !== "undefined" && joueur && typeof monde !== "undefined" && monde) { clearInterval(att); aller(n); }
      else if (essais > 600) clearInterval(att);
    }, 200);
  }

  // ---------- interface publique ----------
  function demarrer() {
    var p = P(); if (!p) return false;
    if (p.tuto && !p.tuto.fini) { lancerUi(); return true; }
    if (p.tuto && p.tuto.fini && !arguments[0]) return false;
    p.tuto = { etape: 0, fini: false, passe: false, rejoue: !!arguments[0] };
    try { p.guidePrairie = true; } catch (e) { /* rien */ }
    S.libere = false;
    sauve(); lancerUi();
    return true;
  }
  function refaire() {
    var p = P(); if (!p) return false;
    if (actif()) return true;
    if (E() !== "pre") { setTimeout(refaire, 200); return false; }
    return demarrer(true);
  }
  // reprise après rechargement, et jamais pour une ancienne partie (sans partie.tuto)
  setInterval(proteger, 60);
  setInterval(function () { try { var p = P(); if (p && p.tuto && !p.tuto.fini && S.n < 0 && !S.tick) lancerUi(); } catch (e) { /* rien */ } }, 1000);

  window.TUTO = {
    actif: actif,
    retient: function () { var p = P(); return !!(p && p.tuto && !p.tuto.fini && !p.tuto.rejoue && !S.libere && p.tuto.etape <= 2); },
    demarrer: function () { return demarrer(false); }, refaire: refaire, passer: function () { terminer(true); },
    etat: function () { var p = P(); return { actif: actif(), n: S.n, sub: S.sub, tuto: p && p.tuto ? JSON.parse(JSON.stringify(p.tuto)) : null, menuEtape: S.menuEtape || "", bulle: S.ui ? S.ui.bulle.style.display !== "none" : false, texte: S.ui ? S.ui.txt.textContent : "", libere: S.libere, creature: !!S.creature, prune: !!S.prune, cible: S.cible ? { x: typeof S.cible.x === 'function' ? S.cible.x() : S.cible.x, z: typeof S.cible.z === 'function' ? S.cible.z() : S.cible.z } : null }; },
    _aller: function (n) { aller(n); }
  };
  window.refaireTutoriel = refaire;
})();
