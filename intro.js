// intro.js : l'introduction de Zoomiko (Codeur 447) : une petite cinématique de 30 secondes (Codeur 455 : raccourcie, et réglée sur l'horloge réelle), jouée avec les VRAIS modèles 3D du jeu,
// qui met en contexte (village du pré, Prune, créatures inspirées de vrais animaux, 9 médailles, grand Tournoi) puis explique les gestes de base
// (marcher, parler, combattre + panier, faire grandir, carte). Aucun fichier vidéo : tout est dessiné à la volée par le moteur du jeu.
//
// INTERFACE (objet global INTRO) :
//   INTRO.jouer(fin)      lance l'introduction ; fin(passee) est appelée à la fin (passee = vrai si le joueur l'a passée). Un seul appel de fin.
//   INTRO.doitJouer()     vrai si elle n'a pas encore été vue sur cet appareil (et si l'adresse n'est pas ?direct=1, ?arene=1, ?defi=, ni voyage en bateau)
//   INTRO.dejaVue() / INTRO.marquerVue() / INTRO.oublier()   le souvenir « déjà vue » (localStorage « zoomiko-intro-vue »)
//   INTRO.actif()         vrai pendant qu'elle joue ;  INTRO.passer() : la passe tout de suite ;  INTRO.DUREE : 30 s
//   Événement window « zoomiko:intro-fin » (detail : { passee }) envoyé à la fin, en plus du rappel fin.
//   INTRO.surFin(f)       ajoute un rappel appelé à chaque fin d'introduction (le tutoriel s'y accroche).
// Branchement : accueil.js (nouvelle partie : INTRO.jouer puis l'écran de choix de la première créature ; bouton « Revoir l'introduction »).
// La caméra est celle de l'écran de démarrage : on enveloppe window.accueilMajCamera (appelée par jeu.js tant que l'état est « depart »).
// Touches : Échap, Espace, Entrée = passer ; bouton « Passer » toujours visible ; toucher long (0,6 s) sur l'image. Textes : tr() (langue-intro.js).
"use strict";
(function () {
  var DUREE = 30, CLE = "zoomiko-intro-vue";
  var C = { x: -63, z: 151.5 };                       // l'étang de l'écran de démarrage (comme accueil.js)
  var GV = { large: [-24, 48, 30], haut: [-30, 80, 46] };   // Colossium : décalages x, z et hauteur (comme accueil.js)
  var I = { actif: false, t: 0, t0: null, sc: -1, ents: [], objs: [], fin: null, rappels: [], el: null, ligne: -1, aide: -1, bulle: null, nbMed: 0, dits: {}, longTimer: 0 };
  var orig = window.accueilMajCamera;

  function $(id) { return document.getElementById(id); }
  function T(s, v) { try { return typeof tr === "function" ? tr(s, v) : s; } catch (e) { return s; } }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function lisse(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function k01(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
  function son(n) { try { if (typeof sonEffet === "function") sonEffet(n); } catch (e) { /* rien */ } }
  function facteur() { var a = window.innerWidth / window.innerHeight; return a < 0.8 ? 2.0 : a < 1.1 ? 1.4 : 1; }   // portrait : caméra plus loin

  // ---------- le souvenir « déjà vue » ----------
  function dejaVue() { try { return localStorage.getItem(CLE) === "1"; } catch (e) { return false; } }
  function marquerVue() { try { localStorage.setItem(CLE, "1"); } catch (e) { /* rien */ } }
  function oublier() { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } }
  // Codeur 454 : defi-ami.js retire ?defi=CODE de l'adresse tout de suite et garde le code dans « zoomiko-defi-recu » : on le lit aussi (sinon l'intro se jouait pour un lien de défi)
  var DEFI_URL = /[?&]defi=/.test(location.search);   // lu au chargement (intro.js charge avant defi-ami.js, qui retire ?defi= de l'adresse, même si le code est faux)
  function defiRecu() { try { return DEFI_URL || !!localStorage.getItem("zoomiko-defi-recu"); } catch (e) { return DEFI_URL; } }
  function adresseOk() { return !/[?&](direct|arene|defi)=/.test(location.search) && !window.VOYAGE_ARRIVEE && !defiRecu(); }
  function doitJouer() { return adresseOk() && !dejaVue(); }

  // ---------- les sous-titres : [début, fin, texte] ----------
  var LIGNES = [
    [0.3, 3.0, "Bienvenue dans Zoomiko !"],
    [3.2, 6.4, "Au village, Prune étudie les créatures."],
    [6.6, 9.4, "Elles sont douces : deviens leur ami !"],
    [9.6, 12.4, "Gagne 9 médailles, puis va au Tournoi !"],
    [12.6, 15.9, "Marche : Z Q S D, flèches ou joystick."],
    [16.1, 18.9, "Appuie sur E pour parler."],
    [19.1, 23.4, "Combat gentil, puis lance un panier !"],
    [23.6, 26.4, "Tes amis grandissent et évoluent."],
    [26.6, 29.8, "M ouvre la carte. À toi de jouer !"]
  ];
  // l'aide en images (en haut) : [début, fin, genre]
  var AIDES = [[12.6, 16.0, "marcher"], [16.1, 19.0, "parler"], [19.1, 23.5, "combat"], [23.6, 26.5, "grandir"], [26.6, 29.8, "carte"]];
  var ELEMENTS = ["#e8553a", "#3a8de0", "#4caf50", "#9a9a9a", "#a47a4a", "#8fd0e8", "#f2d03a", "#b0b8c4", "#9fe3ee"];   // les 9 médailles : feu, eau, plante, pierre, terre, air, électrique, métal, glace

  // ---------- l'habillage (HTML) ----------
  function css() {
    if ($("intro_css")) return;
    var s = document.createElement("style"); s.id = "intro_css";
    s.textContent =
      "#intro{position:fixed;inset:0;z-index:45;color:#fff;font-family:'Trebuchet MS','Avenir Next','Segoe UI',system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}" +
      "#intro .i_voile{position:absolute;inset:0;background:#0b140b;opacity:1;pointer-events:none}" +
      "#intro .i_haut{position:absolute;left:0;right:0;top:0;height:5px;background:rgba(255,255,255,.25)}#intro .i_haut i{display:block;height:100%;width:0;background:#ffd23a}" +
      "#intro .i_passer{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));min-height:48px;min-width:96px;padding:8px 20px;font:inherit;font-size:19px;font-weight:800;color:#1f2a1f;background:#fff;border:3px solid #ffd23a;border-radius:999px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.3),0 6px 14px rgba(0,0,0,.35);z-index:3}" +
      "#intro .i_passer:focus-visible,#intro .i_passer:hover{outline:4px solid #ffd23a;outline-offset:2px}" +
      "#intro .i_sous{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:min(92vw,900px);text-align:center;font-size:clamp(19px,3.6vw,30px);font-weight:800;line-height:1.25;padding:10px 22px;border-radius:22px;background:rgba(18,28,18,.7);border:2px solid rgba(255,214,110,.75);text-shadow:0 2px 6px rgba(0,0,0,.7);opacity:0;transition:opacity .35s}" +
      "#intro .i_sous.on{opacity:1}" +
      "#intro .i_titre{position:absolute;left:50%;top:9%;transform:translateX(-50%);width:max-content;max-width:94vw;text-align:center;font-size:clamp(46px,13vw,100px);line-height:1.05;font-weight:900;letter-spacing:1px;color:#ffd23a;-webkit-text-stroke:2px #5a2a0c;paint-order:stroke fill;text-shadow:0 4px 0 #5a2a0c,0 8px 14px rgba(0,0,0,.6);background:#1d2b1d;border:4px solid #ffd23a;border-radius:26px;padding:6px 30px 10px;box-shadow:0 8px 24px rgba(0,0,0,.55);z-index:3;opacity:0;pointer-events:none}" +
      "#intro .i_med{position:absolute;left:0;right:0;top:max(74px,11%);display:flex;justify-content:center;gap:clamp(4px,1.2vw,12px);padding:0 8px;pointer-events:none}" +
      "#intro .i_med b{display:block;width:clamp(28px,7.4vw,58px);height:clamp(28px,7.4vw,58px);border-radius:50%;opacity:0;transform:scale(.2);transition:opacity .25s,transform .35s cubic-bezier(.3,1.6,.5,1);border:3px solid #fff3b0;box-shadow:0 3px 8px rgba(0,0,0,.45),inset 0 -6px 10px rgba(0,0,0,.25),inset 0 4px 8px rgba(255,255,255,.55);text-align:center;font-size:clamp(14px,3.6vw,28px);line-height:clamp(22px,5.8vw,48px);color:#fffbe0;text-shadow:0 1px 3px rgba(0,0,0,.5)}" +
      "#intro .i_med b.on{opacity:1;transform:scale(1)}" +
      "#intro .i_aide{position:absolute;left:50%;top:max(78px,12%);transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:nowrap;padding:10px 18px;border-radius:20px;background:rgba(18,28,18,.62);border:2px solid rgba(255,255,255,.55);opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap}" +
      "#intro .i_aide.on{opacity:1}" +
      "#intro .i_cap{display:inline-flex;align-items:center;justify-content:center;min-width:46px;height:46px;padding:0 8px;border-radius:11px;background:#fff;color:#223;font-size:24px;font-weight:900;box-shadow:0 4px 0 #b9bfb5,0 6px 10px rgba(0,0,0,.35)}" +
      "#intro .i_cap.p{animation:i_pouls 1s ease-in-out infinite}" +
      "@keyframes i_pouls{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
      "#intro .i_pt{font-size:20px;font-weight:800;text-shadow:0 2px 5px rgba(0,0,0,.7)}" +
      "#intro .i_joy{width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.28);border:3px solid #fff;position:relative}#intro .i_joy:after{content:'';position:absolute;width:22px;height:22px;border-radius:50%;background:#fff;left:11px;top:11px;animation:i_joy 2.4s ease-in-out infinite}" +
      "@keyframes i_joy{0%,100%{transform:translate(0,0)}25%{transform:translate(8px,-6px)}50%{transform:translate(-7px,-3px)}75%{transform:translate(2px,8px)}}" +
      "#intro .i_balle{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd9a0,#e8742a 55%,#a8481a);border:3px solid #fff}" +
      "#intro .i_bulle{position:absolute;left:0;top:0;transform:translate(-50%,-100%);padding:8px 16px;border-radius:18px;background:#fff;color:#223;font-size:clamp(17px,3.2vw,26px);font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,.35);opacity:0;white-space:nowrap}" +
      "#intro .i_bulle:after{content:'';position:absolute;left:50%;bottom:-9px;width:16px;height:16px;background:#fff;transform:translateX(-50%) rotate(45deg)}" +
      "@media (max-height:520px){#intro .i_passer{min-height:42px;font-size:16px;padding:4px 14px}#intro .i_sous{font-size:17px;padding:6px 14px;bottom:10px}#intro .i_aide{top:56px;padding:6px 12px;transform:translateX(-50%) scale(.85)}#intro .i_med{top:52px}#intro .i_titre{top:6%;font-size:60px}}" +
      "@media (max-width:520px){#intro .i_aide{gap:6px;padding:8px 10px;flex-wrap:wrap;width:max-content;max-width:94vw;box-sizing:border-box}#intro .i_cap{min-width:34px;height:34px;padding:0 5px;font-size:18px}#intro .i_pt{font-size:16px}#intro .i_passer{min-width:84px;padding:6px 14px;font-size:17px}}";
    document.head.appendChild(s);
  }
  function bati() {
    css();
    var el = document.createElement("div"); el.id = "intro"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Introduction");
    var nb = ""; for (var i = 0; i < 9; i++) nb += "<b style=\"background:radial-gradient(circle at 35% 30%,#fff7c8," + ELEMENTS[i] + " 60%,#000 160%)\">★</b>";
    el.innerHTML = "<div class=\"i_titre\" data-no-tr=\"1\"></div><div class=\"i_med\">" + nb + "</div><div class=\"i_aide\"></div><div class=\"i_bulle\"></div>" +
      "<div class=\"i_sous\" role=\"status\" aria-live=\"polite\" data-no-tr=\"1\"></div><div class=\"i_haut\"><i></i></div><div class=\"i_voile\"></div>" +
      "<button type=\"button\" class=\"i_passer\" data-no-tr=\"1\"></button>";
    document.body.appendChild(el);
    var b = el.querySelector(".i_passer"); b.textContent = T("Passer"); b.setAttribute("aria-label", T("Passer l'introduction"));
    b.addEventListener("click", function (e) { e.stopPropagation(); passer(); });
    b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    // toucher long (0,6 s) sur l'image : passe aussi (utile sur téléphone)
    el.addEventListener("pointerdown", function () { clearTimeout(I.longTimer); I.longTimer = setTimeout(passer, 600); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(I.longTimer); }); });
    I.el = el; I.titre = el.querySelector(".i_titre"); I.titre.textContent = typeof NOM_DU_JEU !== "undefined" ? NOM_DU_JEU : "Zoomiko"; I.sous = el.querySelector(".i_sous"); I.aideEl = el.querySelector(".i_aide");
    I.voile = el.querySelector(".i_voile"); I.barre = el.querySelector(".i_haut i"); I.medEl = el.querySelectorAll(".i_med b"); I.bulle = el.querySelector(".i_bulle");
    b.focus();
  }
  function cap(l, p) { return "<span class=\"i_cap" + (p ? " p" : "") + "\">" + l + "</span>"; }
  function html(genre) {
    if (genre === "marcher") return cap("Z", 1) + cap("Q", 1) + cap("S", 1) + cap("D", 1) + "<span class=\"i_pt\">" + T("ou") + "</span>" + cap("←") + cap("↑") + cap("↓") + cap("→") + "<span class=\"i_pt\">" + T("ou") + "</span><span class=\"i_joy\"></span>";
    if (genre === "parler") return cap("E", 1) + "<span class=\"i_pt\">" + T("Parler") + "</span>";
    if (genre === "combat") return "<span class=\"i_pt\">1. " + T("Combattre") + "</span><span class=\"i_pt\">→</span><span class=\"i_balle\"></span><span class=\"i_pt\">2. " + T("Panier") + "</span>";
    if (genre === "grandir") return "<span class=\"i_pt\">" + T("Niveau") + " 5</span><span class=\"i_pt\">→</span><span class=\"i_pt\">" + T("Niveau") + " 16</span>";
    if (genre === "carte") return cap("M", 1) + "<span class=\"i_pt\">" + T("La carte") + "</span>";
    return "";
  }

  // ---------- les objets 3D de l'introduction ----------
  function ajout(o) { scene.add(o); I.objs.push(o); return o; }
  function liberer(o) { scene.remove(o); o.traverse(function (n) { if (n.geometry) n.geometry.dispose(); }); }
  function vider() { for (var i = 0; i < I.objs.length; i++) liberer(I.objs[i]); I.objs = []; I.ents = []; }
  function creature(nom, x, z, o) {
    o = o || {};
    var m; try { m = modele(nom); } catch (e) { return null; }
    var e = { o: m, x: x, z: z, dy: o.dy || 0, t0: o.t0 || 0, pop: o.pop !== false, act: o.act || "repos", v: o.v || 1, ph: o.ph || Math.random() * 6, face: o.face === undefined ? true : o.face, sc0: m.scale.x * (o.echelle || 1), f: o.f || null };
    m.visible = false; ajout(m); I.ents.push(e); return e;
  }
  function personne(genre, x, z, o) {
    o = o || {};
    var g;
    try {
      if (genre === "prune") g = creerPersonnage({ peau: 0xf2c9a0, coiffure: "longue", cheveux: 0x7a3a2a, coiffe: "rien", tenue: 0x6aa56a, bas: "robe", basCouleur: 0xf2e6c8 });
      else { g = new THREE.Group(); appliquerLook(g, LOOK_DEFAUT); }
    } catch (e) { try { g = fabriquerPersonnage(genre === "prune" ? 0x6aa56a : 0x3a7bd5, 0xd04a3a); } catch (e2) { return null; } }
    var e = { o: g, perso: true, x: x, z: z, dy: 0, t0: o.t0 || 0, pop: o.pop !== false, marche: !!o.marche, face: o.face === undefined ? true : o.face, sc0: g.scale.x * (o.echelle || 1), f: o.f || null, ph: 0 };
    g.visible = false; ajout(g); I.ents.push(e); return e;
  }
  function pop(a) { a = clamp(a / 0.45, 0, 1); var c = 1.70158; return a >= 1 ? 1 : 1 + (c + 1) * Math.pow(a - 1, 3) + c * Math.pow(a - 1, 2); }
  function majEnts(L, dt) {
    for (var i = 0; i < I.ents.length; i++) {
      var e = I.ents[i], a = L - e.t0;
      if (a < 0) { e.o.visible = false; continue; }
      e.o.visible = true;
      if (e.f) e.f(e, a, L);
      e.o.scale.setScalar(e.sc0 * (e.pop ? Math.max(0.001, pop(a)) : 1));
      e.o.position.set(e.x, sol(e.x, e.z) + e.dy, e.z);
      if (e.face === true) e.o.rotation.y = Math.atan2(camera.position.x - e.x, camera.position.z - e.z);
      else if (typeof e.face === "number") e.o.rotation.y = e.face;
      if (e.perso) { if (typeof animerPersonnage === "function") animerPersonnage(e.o, e.marche, dt); }
      else animerModele(e.o, I.t + e.ph, e.act, e.v);
    }
  }
  function cam(px, py, pz, tx, ty, tz) { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); I.vise = I.vise || new THREE.Vector3(); I.vise.set(tx, ty, tz); }

  // ---------- rien au premier plan (Codeur 455) ----------
  // Une grille du décor (cellules de 0,5 ; hauteur au-dessus du sol en dixièmes), relevée une fois sur le village du pré et autour de l'étang de départ :
  // poteaux, panneaux, arbres, clôtures, maisons. Après chaque caméra de scène, des rayons (vers le sujet + un cône devant l'objectif) sont suivis dans la grille ;
  // si un décor est devant, la caméra se décale sur le côté / vers le haut (le sujet reste visé) jusqu'à une vue dégagée. Choix 3 fois par seconde, mouvement adouci.
  var GRILLE = null;
  var GRILLE_DATA = [[-12,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-19,26,-18,26,-17,22,-31,46,-30,47,-29,49,-28,50,-27,51,-26,52,-25,54,-24,55,-23,56,-22,58,-21,59,-20,60,21,9,22,9,23,48,24,47,25,45,26,43,27,41,28,39,29,38,30,36]],[-11,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-19,26,-18,26,-17,22,-32,40,-31,42,-30,43,-29,44,-28,46,-27,47,-26,48,-25,50,-24,51,-23,52,-22,54,-21,55,-20,56,21,9,22,9,23,45,24,43,25,41,26,39,27,37,28,35]],[-10,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-19,26,-18,26,-17,22,-32,36,-31,38,-30,39,-29,40,-28,42,-27,43,-26,44,-25,46,-24,47,-23,48,-22,50,-21,51,-20,26,24,39,25,37,26,35]],[-9,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-19,26,-18,22,-17,22,-32,32,-31,34,-30,35,-29,36,-28,38,-27,39,-26,40,-25,41,-24,43,-23,44,-22,45,-21,47,-20,26,24,35]],[-8,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-29,32,-28,33,-27,35,-26,36,-25,37,-24,39,-23,40,-22,41,-21,43,-20,26,-19,26]],[-7,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-25,33,-24,35,-23,36,-22,37,-20,26,-19,26]],[-6,[-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,-22,33]],[-5,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70]],[-4,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70]],[-3,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11]],[-2,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11]],[-1,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11]],[0,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11,-25,31]],[1,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11,-27,31,-26,33,-25,32]],[2,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11,-29,31,-28,33,-27,34,-26,36,-25,34,-24,30]],[3,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,11,26,11,27,11,28,11,29,11,30,11,31,11,32,11,-32,30,-31,32,-30,33,-29,35,-28,36,-27,38,-26,39,-25,35,-24,32]],[4,[-16,70,-15,70,-14,70,-13,70,-12,70,-11,70,-10,70,-9,70,-8,70,-7,70,-6,70,-5,70,-4,70,-3,70,-2,70,-1,70,0,70,1,70,2,70,3,70,4,70,5,70,6,70,7,70,8,70,9,70,10,70,11,70,12,70,13,70,14,70,15,70,16,70,19,11,20,11,21,11,22,11,23,11,24,11,25,36,26,34,27,11,28,11,29,11,30,11,31,11,32,11,-32,33,-31,35,-30,37,-29,38,-28,40,-27,41,-26,41,-25,37,-24,33]],[5,[14,29,15,29,16,29,17,29,18,29,19,29,20,29,21,29,22,29,23,11,24,11,25,40,26,38,27,35,28,33,29,11,30,11,31,11,32,11,7,22,8,22,9,22,10,22,-32,31,-31,35,-30,38,-29,41,-28,43,-27,44,-26,42,-25,39,-24,35,-23,31]],[6,[14,29,15,29,16,29,17,29,18,29,19,29,20,29,21,29,22,29,23,11,24,46,25,44,26,41,27,39,28,37,29,35,30,33,31,11,32,11,8,24,9,24,10,24,7,22,-31,33,-30,37,-29,40,-28,44,-27,48,-26,44,-25,40,-24,37,-23,33]],[7,[14,29,15,29,16,29,17,29,18,29,19,29,20,29,21,29,22,29,23,11,24,49,25,47,26,45,27,43,28,41,29,39,30,36,31,34,32,11,8,24,9,24,10,24,7,22,-31,31,-30,35,-29,39,-28,42,-27,44,-26,43,-25,41,-24,38,-23,35,-22,31]],[8,[19,11,20,11,21,11,22,11,23,53,24,53,25,51,26,49,27,47,28,44,29,42,30,40,31,38,32,36,8,24,9,24,10,24,-30,33,-29,37,-28,41,-27,41,-26,40,-25,38,-24,37,-23,35,-22,33]],[9,[19,11,20,11,21,11,22,11,23,49,24,51,25,53,26,53,27,50,28,48,29,46,30,44,31,42,32,39,-16,33,-15,33,-14,33,-13,33,-12,33,-11,33,-30,32,-29,35,-28,39,-27,38,-26,36,-25,35,-24,33,-23,32,-22,30,-17,45]],[10,[19,11,20,11,21,11,22,43,23,45,24,47,25,50,26,52,27,54,28,52,29,50,30,47,31,45,32,43,-16,43,-15,33,-14,33,-13,33,-12,33,-11,33,8,22,9,22,10,22,11,22,12,22,13,22,-18,22,-17,28,-30,30,-29,34,-28,36,-27,34,-26,33,-25,31,-19,25]],[11,[19,11,20,11,21,37,22,39,23,42,24,44,25,46,26,48,27,50,28,53,29,53,30,51,31,49,32,11,-16,33,-15,33,-14,33,-13,33,-12,33,-11,33,9,22,10,22,11,22,12,22,13,22,14,22,8,22,-18,22,-17,22,-29,32,-28,33,-27,31,-20,8]],[12,[-16,33,-15,33,-14,33,-13,33,-12,33,-11,33,9,22,10,22,11,23,12,22,13,22,14,22,8,22,-18,22,-17,22,-29,31,-21,8,-20,8,21,33,22,36,23,38,24,40,25,42,26,44,27,47,28,49,29,51,30,53,31,53]],[13,[-16,33,-15,33,-14,33,-13,33,-12,33,-11,33,9,22,10,22,11,22,12,22,13,22,14,22,8,22,-21,8,23,34,24,36,25,39,26,41,27,43,28,45,29,47,30,49]],[14,[9,22,10,22,11,22,12,22,13,22,14,22,-22,24,-12,27,-11,43,24,33,25,35,26,37,27,39,28,41,29,44,30,46]],[15,[-23,8,-17,15,26,33,27,35,28,38,29,40]],[16,[-24,8,-17,15,28,34,29,36]],[17,[-24,8,-23,23,-12,8]],[18,[-22,8,-13,8,-12,8]],[19,[-21,8,-20,8,-13,8]],[20,[-20,8,-19,8,-14,22]],[21,[-19,8,-18,22,-15,24]],[22,[20,21,21,21,22,21,23,21,-17,24,-16,8]],[23,[20,21,21,21,22,21,23,21,10,21,11,21,9,21,12,21]],[24,[20,21,21,21,22,21,23,21,10,21,11,21,9,21,12,21]],[25,[20,21,21,21,22,21,23,21,10,21,11,21,9,21,12,21]],[26,[3,11,4,14,5,12]],[27,[3,12,4,15,5,13]],[28,[0,44,4,12,5,9]],[36,[12,21,13,21,14,21,15,21,16,21]],[37,[13,21,14,21,12,21,15,21,16,21]],[38,[13,21,14,21,12,21,15,21,16,21]],[49,[-32,24,-31,24,-30,24,-29,24,-28,24,-27,24,-26,24,-25,24,-24,24,-23,24,-22,24,-21,24,-20,24,-19,24,-18,24,-17,24,-16,24,-15,24,-14,24,-13,24,-12,24,-11,24,-10,24,-9,24,-8,24]],[50,[-32,24,-31,24,-30,24,-29,24,-28,24,-27,24,-26,24,-25,24,-24,24,-23,24,-22,24,-21,24,-20,24,-19,24,-18,24,-17,24,-16,24,-15,24,-14,24,-13,24,-12,24,-11,24,-10,24,-9,24,-8,24]],[51,[-32,24,-31,24,-30,24,-29,24,-28,24,-27,24,-26,24,-25,24,-24,24,-23,24,-22,24,-21,24,-20,24,-19,24,-18,24,-17,24,-16,24,-15,24,-14,24,-13,24,-12,24,-11,24,-10,24,-9,24,-8,24]],[52,[-32,24,-31,24,-30,24,-29,24,-28,24,-27,24,-26,24,-25,24,-24,24,-23,24,-22,24,-21,24,-20,24,-19,24,-18,24,-17,24,-16,24,-15,24,-14,24,-13,24,-12,24,-11,24,-10,24,-9,24,-8,24]],[281,[-149,62,-148,62,-147,62,-146,62,-145,63,-144,63,-143,63,-142,63,-141,63,-140,63]],[282,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,63,-143,63,-142,63,-141,63,-140,63]],[283,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,63,-142,63,-141,63,-140,63]],[284,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,63,-140,63]],[285,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[286,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[287,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[288,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[289,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[290,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[291,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[292,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,62,-140,62]],[293,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,62,-143,62,-142,62,-141,63,-140,63]],[294,[-149,62,-148,62,-147,62,-146,62,-145,62,-144,63,-143,63,-142,63,-141,63,-140,63]],[295,[-149,62,-148,62,-147,63,-146,63,-145,63,-144,63,-143,63,-142,63,-141,63,-140,63,-138,38,-137,38]],[296,[-149,63,-148,63,-147,63,-146,63,-145,63,-144,63,-143,63,-142,63,-141,63,-140,63,-138,38,-137,38,-150,37]],[297,[-149,63,-148,63,-147,63,-146,63,-145,63,-144,63,-143,63,-142,63,-141,64,-140,64,-150,38]],[298,[-149,63,-148,63,-147,63,-146,63,-145,64,-144,64,-143,64,-142,64,-141,64,-140,64,-150,21,-116,17,-115,17,-108,34,-107,34]],[299,[-149,64,-148,64,-147,64,-146,64,-145,64,-144,64,-143,64,-142,64,-141,64,-140,64,-116,18,-115,18,-139,32,-138,32,-108,34,-107,34]],[300,[-149,64,-148,64,-147,64,-146,64,-145,64,-144,64,-143,64,-142,65,-141,65,-140,65,-139,32,-138,32]],[301,[-149,64,-148,64,-147,65,-146,65,-145,65,-144,65,-143,65,-142,65,-141,65,-140,65]],[302,[-149,65,-148,65,-147,65,-146,65,-145,65,-144,65,-143,65,-142,65,-141,65,-140,66,-104,21,-103,21]],[303,[-149,65,-148,65,-147,65,-146,65,-145,66,-144,66,-143,66,-142,66,-141,66,-140,66,-104,21,-103,21]],[304,[-149,66,-148,66,-147,66,-146,66,-145,66,-144,66,-143,66,-142,66,-141,66,-140,66]],[305,[-149,66,-148,66,-147,66,-146,66,-145,66,-144,66,-143,67,-142,67,-141,67,-140,67]],[307,[-140,26,-139,26,-138,26,-137,26,-136,26]],[308,[-140,33,-139,33,-138,34,-137,34,-141,27,-136,27,-135,27]],[309,[-138,42,-137,34,-136,32,-140,42,-139,42,-141,27,-135,27,-134,27,-148,46,-147,46,-146,46]],[310,[-138,43,-137,35,-136,34,-140,43,-139,43,-141,28,-135,29,-134,28,-148,47,-147,47,-146,47]],[311,[-138,35,-137,36,-136,35,-140,27,-139,35,-141,22,-135,31,-134,30]],[312,[-138,30,-137,37,-136,37,-140,29,-139,29,-141,23,-135,33,-134,32,-143,22,-142,23]],[313,[-140,27,-139,28,-138,29,-137,28,-141,25,-136,29,-135,29,-114,11,-113,10,-112,8,-143,24,-142,24]],[314,[-140,29,-139,30,-138,31,-137,32,-141,28,-136,33,-114,15,-113,13,-112,12,-147,41,-146,41,-128,63,-127,63]],[315,[-140,36,-139,37,-138,31,-137,32,-141,35,-114,18,-113,17,-112,16,-147,43,-146,44,-150,27,-149,28,-128,67,-127,67,-136,58,-135,59]],[316,[-141,43,-140,44,-139,45,-142,42,-150,29,-149,30,-136,62,-135,63,-132,49,-131,50]],[317,[-141,47,-140,48,-139,49,-142,46,-150,32,-149,33,-136,66,-135,66,-132,53,-131,53]],[318,[-141,51,-140,52,-139,53,-116,61,-115,61,-114,61,-137,48,-136,48,-135,49]],[319,[-116,62,-115,62,-114,62,-137,51,-136,51,-135,52]],[320,[-115,75,-114,75]],[321,[-124,62,-123,62,-115,75,-114,75]],[322,[-124,62,-123,62,-122,33]],[323,[-123,33,-122,33]],[324,[-123,33,-122,33]],[330,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,18,-102,16]],[331,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,17]],[332,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,18]],[333,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,18]],[334,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[335,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[336,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[337,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[338,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[339,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[340,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[341,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[342,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[343,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[344,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[345,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[346,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[347,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[348,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[349,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[350,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[351,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[352,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[353,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[354,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[355,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[356,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[357,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[358,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19]],[359,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]],[360,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]],[361,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]],[362,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]],[363,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]],[364,[-128,19,-127,19,-126,19,-125,19,-124,19,-123,19,-122,19,-121,19,-120,19,-119,19,-118,19,-117,19,-116,19,-115,19,-114,19,-113,19,-112,19,-111,19,-110,19,-109,19,-108,19,-107,19,-106,19,-105,19,-104,19,-103,19,-102,19,-155,19,-154,19,-153,19,-152,19,-151,19,-150,19,-149,19,-148,19]]];
  function grille() {
    if (GRILLE) return GRILLE;
    GRILLE = {};
    for (var a = 0; a < GRILLE_DATA.length; a++) { var j = GRILLE_DATA[a][0], r = GRILLE_DATA[a][1]; for (var b = 0; b < r.length; b += 2) GRILLE[r[b] + "," + j] = r[b + 1] / 10; }
    // Codeur 459 : les poteaux à bannière de la place sont cachés pendant l'intro (villages.js : window.POTEAUX_PLACE) : on les retire de la grille
    var P = window.POTEAUX_PLACE || [];
    for (var q = 0; q < P.length; q++) {
      var wp = new THREE.Vector3(); try { P[q].updateWorldMatrix(true, false); P[q].getWorldPosition(wp); } catch (e) { continue; }
      for (var gx = Math.round((wp.x - 5) / 0.5); gx <= Math.round((wp.x + 5) / 0.5); gx++) for (var gz = Math.round((wp.z + 2.4) / 0.5); gz <= Math.round((wp.z + 4.6) / 0.5); gz++) if (GRILLE[gx + "," + gz] >= 3) delete GRILLE[gx + "," + gz];
    }
    return GRILLE;
  }
  // les poteaux de la place (maillages à part) : cachés pendant toute l'intro, remis à la fin
  function poteaux(v) {
    var P = window.POTEAUX_PLACE || []; for (var i = 0; i < P.length; i++) P[i].visible = v;
    // Codeur 460 : les panneaux flottants (Photographe, Lou...) trop près de la caméra sont cachés aussi (window.PANNEAUX_FLOTTANTS, jeu.js)
    var F = window.PANNEAUX_FLOTTANTS || []; for (var j = 0; j < F.length; j++) F[j].visible = v;
  }
  var DEC = [];
  (function () { var xs = [0, 1, -1, 2, -2, 3, -3, 4.5, -4.5, 6, -6, 8, -8, 10, -10]; for (var a = 0; a < xs.length; a++) for (var b = 0; b < 4; b++) DEC.push([xs[a], b * 1.2, Math.abs(xs[a]) + b * 1.4 + (b ? 0.5 : 0)]); DEC.sort(function (p, q) { return p[2] - q[2]; }); })();
  // coût d'une caméra candidate : les cellules de décor proches de l'objectif, dans l'image et devant le sujet, pèsent d'autant plus qu'elles sont près
  function degage(pos, vise) {
    var G = grille(), d = pos.distanceTo(vise), R = Math.min(9, d * 0.75), cout = 0;
    var hc = G[Math.round(pos.x * 2) + "," + Math.round(pos.z * 2)];
    if (hc && pos.y - sol(pos.x, pos.z) < hc) return 99;   // la caméra serait dans un décor
    if (!I.tmp) I.tmp = new THREE.PerspectiveCamera();
    var T = I.tmp; T.projectionMatrix.copy(camera.projectionMatrix); T.position.copy(pos); T.lookAt(vise); T.updateMatrixWorld(true);
    var V = new THREE.Vector3(), x0 = Math.floor((pos.x - R) * 2), x1 = Math.ceil((pos.x + R) * 2), z0 = Math.floor((pos.z - R) * 2), z1 = Math.ceil((pos.z + R) * 2);
    for (var i = x0; i <= x1; i++) for (var j = z0; j <= z1; j++) {
      var h = G[i + "," + j]; if (!h) continue;
      var x = i / 2, z = j / 2, dx = x - pos.x, dz = z - pos.z, dist = Math.sqrt(dx * dx + dz * dz + 1);
      if (dist > R || dist > d - 1) continue;
      if ((x - vise.x) * (x - vise.x) + (z - vise.z) * (z - vise.z) < 2.2) continue;   // le décor juste autour du sujet fait partie de la scène
      var g = sol(x, z);
      for (var e = 0; e < 2; e++) {
        V.set(x, g + h * (e ? 0.95 : 0.5), z).applyMatrix4(T.matrixWorldInverse);
        if (V.z > -0.3) continue;   // derrière l'objectif
        V.applyMatrix4(T.projectionMatrix);
        if (V.x > -0.98 && V.x < 0.98 && V.y > -0.95 && V.y < 0.95) { cout += (1.3 - dist / R) * 0.15 * (Math.abs(V.x) < 0.6 ? 3 : 1.2) * (h >= 2.5 ? 5 : 1); break; /* poteaux, arbres : pèsent plus */ }
      }
    }
    return cout;
  }
  function evite(dt, neuve) {
    if (!I.vise) return;
    var base = camera.position.clone(), droite = new THREE.Vector3(), dir = new THREE.Vector3();
    dir.copy(I.vise).sub(base).normalize(); droite.crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    if (neuve || Date.now() - (I.choixT || 0) > 330) {
      I.choixT = Date.now(); var meilleur = null, mv = 1e9, p = new THREE.Vector3();
      for (var i = 0; i < DEC.length; i++) {
        p.copy(base).addScaledVector(droite, DEC[i][0]); p.y += DEC[i][1];
        var q = degage(p, I.vise) + 0.05 * DEC[i][2];   // le moins de décor devant, et le moins de déplacement
        if (q < mv) { mv = q; meilleur = DEC[i]; }
        if (q < 0.1) break;
      }
      I.coutDec = mv;
      I.cibleDec = meilleur || DEC[0];
    }
    var c = I.cibleDec || DEC[0];
    if (neuve || I.dx === undefined) { I.dx = c[0]; I.dy = c[1]; } else { var k = 1 - Math.exp(-clamp(dt, 0, 0.25) * 5); I.dx += (c[0] - I.dx) * k; I.dy += (c[1] - I.dy) * k; }
    camera.position.addScaledVector(droite, I.dx); camera.position.y += I.dy;
    camera.lookAt(I.vise);
  }

  function pointSur(x, y, z, bulle) {   // place un élément HTML au-dessus d'un point 3D
    var v = new THREE.Vector3(x, y, z).project(camera), w = window.innerWidth, h = window.innerHeight;
    bulle.style.left = ((v.x * 0.5 + 0.5) * w) + "px"; bulle.style.top = ((-v.y * 0.5 + 0.5) * h) + "px";
    return v.z < 1 && v.x > -1.1 && v.x < 1.1;
  }

  // ---------- les scènes ----------
  // B : le village du pré, devant la maison de Prune (la caméra regarde vers le nord, la maison est derrière les personnages)
  var ZB = 6.5;   // profondeur de la « scène » devant la maison
  var TROIS = ["Ondrel", "Tisonnet", "Pousselin"];
  var PARADE = ["Fumichat", "Loutrin", "Cendrillot", "Castorin", "Brasidor", "Ondrel", "Pousselin"];

  function grandeCible() { var h = window.innerHeight > window.innerWidth * 1.1 ? GV.haut : GV.large; return { x: C.x + h[0], z: C.z + h[1], h: h[2] }; }

  var SCENES = [
    // 1. 0-7 : l'étang et le titre ; la caméra s'approche du trio qui joue
    { a: 0, b: 3, d0: 7, maj: function (L) {
        var k = lisse(L / 7), th = lerp(0.3, 0.0, k), d = lerp(13, 8.2, k) * facteur(), h = lerp(4.6, 2.4, k);
        var x = C.x + Math.sin(th) * d, z = C.z - Math.cos(th) * d;
        cam(x, sol(x, z) + h, z, C.x, sol(C.x, C.z) + 0.55 + (facteur() > 1 ? -0.9 : 0), C.z);
        var tt = I.t, o = k01(tt, 0.15, 0.6) * (1 - k01(tt, 2.6, 3.1)); I.titre.style.opacity = o; I.titre.style.transform = "translateX(-50%) scale(" + (0.92 + 0.08 * lisse(k01(tt, 0.1, 0.8))) + ")";
      }, sortir: function () { I.titre.style.opacity = 0; } },
    // 2. 7-16 : le village du pré, Prune
    { a: 3, b: 6.5, d0: 9, entrer: function () {
        var p = personne("prune", 2.4, ZB - 2.5, { t0: 4.0, face: true, f: function (e, a) {
          if (e.o.userData.bras) { var s = a > 0.5 ? Math.sin(a * 7) * 0.25 : 0; e.o.userData.bras[1].rotation.x = a > 0.5 ? -2.7 + s : 0; e.o.userData.bras[1].rotation.z = a > 0.5 ? -0.25 : 0; }
          e.dy = Math.abs(Math.sin(a * 2)) * 0.03;
        } });
        creature("Fumichat", 0.2, ZB - 2.0, { t0: 4.6, act: "joie", v: 0.8 });
        creature("Castorin", -2.2, ZB - 1.2, { t0: 5.0, act: "repos" });
      }, maj: function (L) {
        var k = lisse(L / 9), f = facteur();
        var x = f > 1 ? lerp(-2, 0.8, k) : lerp(-3, 5.6, k), y = lerp(6.5, 2.4, k), z = lerp(ZB + 19, ZB + 5.6 * f + 1.5, k);   // portrait : on reste dans l'axe du trio
        cam(x, sol(x, z) + y, z, f > 1 ? lerp(0, 0.2, k) : lerp(0, 2.0, k), sol(2, ZB - 2) + lerp(2.6, 1.15, k), ZB - 2.5 - lerp(6, 0, k));
      } },
    // 3. 16-25 : la parade des créatures, inspirées de vrais animaux
    { a: 6.5, b: 9.5, d0: 9, entrer: function () {
        for (var i = 0; i < PARADE.length; i++) {
          var x = (-5.4 + i * 1.8) * (facteur() > 1 ? 0.6 : 1);
          creature(PARADE[i], x, ZB + (i % 2 ? 0.6 : -0.4), { t0: 0.4 + i * 0.75, act: i % 2 ? "joie" : "repos", v: 0.8 });
        }
        creature("Doralion", 0, ZB - 5.5, { t0: 6.2, act: "repos" });
      }, maj: function (L) {
        var k = lisse(L / 9), f = facteur(), x = lerp(-4, 4, k) * (f > 1 ? 0.5 : 1), z = ZB + (f > 1 ? 13 : Math.min(9 * f + 2, 9.9));   // le lampadaire de la place est à (0 ; 17,2) : la caméra reste devant lui
        cam(x, sol(x, z) + 2.7 + 0.4 * f, z, x * 0.8, sol(x, ZB) + 0.9 - (f > 1 ? 0.2 : 0), ZB);
      } },
    // 4. 25-32 : les 9 médailles et, au loin, le grand Tournoi (Colossium)
    { a: 9.5, b: 12.5, d0: 7, maj: function (L) {
        var g = grandeCible(), f = facteur(), k = lisse(k01(L, 0.2, 5.5));
        var px = C.x + 2.5, pz = C.z - 9 * f, y0 = sol(px, pz) + 7.5 - 4.5 * k;
        var ty = lerp(sol(C.x, C.z) + 1.0, sol(g.x, g.z) + g.h * 0.5, k);
        cam(px + k * 1.5, y0, pz + k * 3, lerp(C.x, g.x, k * 0.85), ty, lerp(C.z, g.z, k * 0.85));
        while (I.nbMed < 9 && L > 0.4 + I.nbMed * 0.5) { I.medEl[I.nbMed].classList.add("on"); son("piece"); I.nbMed++; }
      }, sortir: function () { for (var i = 0; i < I.medEl.length; i++) I.medEl[i].classList.remove("on"); I.nbMed = 0; } },
    // 5a. 32-37 : marcher
    { a: 12.5, b: 16, d0: 5, entrer: function () {
        var j = personne("joueur", -6, ZB, { pop: false, marche: true, face: Math.PI / 2, f: function (e, a) { e.x = -6 + a * 2.2; } });
        creature("Tisonnet", -8.2, ZB + 0.2, { pop: false, act: "marche", v: 1.4, face: Math.PI / 2, f: function (e, a) { e.x = -8.2 + a * 2.2; } });
      }, maj: function (L) {
        var f = facteur(), x = -6 + L * 2.2 + 1.5;
        cam(x - 1.5, sol(x, ZB) + 2.7, ZB + Math.min(8.2 * f + 2.5, 9.6), x - 1.1, sol(x, ZB) + 0.9 - (f > 1 ? 0.3 : 0), ZB);   // on vise entre le joueur et sa créature
      } },
    // 5b. 37-41 : parler à Prune
    { a: 16, b: 19, d0: 4, entrer: function () {
        personne("joueur", -1.5, ZB, { face: Math.PI / 2 });
        personne("prune", 1.5, ZB, { face: -Math.PI / 2, t0: 0.05, pop: false, f: function (e, a) { e.dy = Math.abs(Math.sin(a * 2.5)) * 0.04; } });
        creature("Tisonnet", -3.0, ZB + 0.6, { act: "joie", v: 0.8, t0: 0.1 });
      }, maj: function (L) {
        var f = facteur(), th = lerp(0.12, 0.26, lisse(L / 4)), d = 7.2 * f + 1;
        cam(Math.sin(th) * d, sol(0, ZB + d) + 2.5, ZB + Math.cos(th) * d, 0, sol(0, ZB) + 1.25 - (f > 1 ? 0.2 : 0), ZB);
        var b = I.bulle, ok = pointSur(1.5, sol(1.5, ZB) + 2.4, ZB, b);
        b.textContent = T("Bonjour !"); b.style.opacity = ok && L > 0.8 ? clamp(1 - k01(L, 3.5, 4), 0, 1) : 0;
      }, sortir: function () { I.bulle.style.opacity = 0; } },
    // 5c. 41-45.5 : combat gentil, puis le panier
    { a: 19, b: 23.5, d0: 4.5, entrer: function () {
        creature("Tisonnet", -2.4, ZB, { pop: false, face: Math.PI / 2, act: "repos", f: function (e, a) {
          var s = k01(a, 1.0, 1.5), r = k01(a, 1.5, 2.1); var av = Math.sin(s * Math.PI) * 1.4 * (a < 2.1 ? 1 : 0);
          e.x = -2.4 + av; e.act = a > 1.0 && a < 2.0 ? "attaque" : "repos";
        } });
        var sauv = creature("Castorin", 2.4, ZB, { pop: false, face: -Math.PI / 2, act: "repos", f: function (e, a) {
          e.act = a > 3.0 ? "joie" : "repos"; e.face = a > 3.3 ? true : -Math.PI / 2; e.dy = a > 1.4 && a < 1.9 ? Math.sin((a - 1.4) / 0.5 * Math.PI) * 0.15 : 0;
          if (a >= 1.5 && a < 1.8) e.x = 2.4 + Math.sin((a - 1.5) / 0.3 * Math.PI) * 0.35; else e.x = 2.4;
        } });
        var j = personne("joueur", -5.2, ZB + 0.5, { pop: false, face: Math.PI / 2 });
        var balle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshLambertMaterial({ color: 0xe8742a, emissive: 0x331a08 }));
        balle.visible = false; ajout(balle); I.balle = balle;
        I.coeurs = []; for (var i = 0; i < 6; i++) { var h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7aa8 })); h.visible = false; ajout(h); I.coeurs.push(h); }
      }, maj: function (L) {
        var f = facteur(), x = lerp(3.2, 4.2, lisse(L / 4.5));
        cam(x, sol(x, ZB + 8) + 2.8, ZB + 9.2 * f + 1.5, 0.0, sol(0, ZB) + 0.9 - (f > 1 ? 0.2 : 0), ZB);
        var b = I.balle, a = L - 2.0;   // le lancer : 2,0 à 3,0 s
        if (a >= 0 && a < 1.0) {
          var q = a / 1.0, bx = lerp(-4.9, 2.4, q), bz = ZB + lerp(0.3, 0, q), by = sol(bx, bz) + lerp(1.2, 0.9, q) + Math.sin(q * Math.PI) * 2.2;
          b.visible = true; b.position.set(bx, by, bz); b.rotation.x = L * 12;
          if (!I.dits.lance) { I.dits.lance = 1; son("panier"); }
        } else b.visible = false;
        if (a >= 1.0 && !I.dits.capt) { I.dits.capt = 1; son("capture"); }
        for (var i = 0; i < I.coeurs.length; i++) {
          var c = I.coeurs[i], ac = L - 3.05 - i * 0.12;
          if (ac > 0 && ac < 1.5) { c.visible = true; c.position.set(2.4 + Math.sin(i * 2.1) * 0.7, sol(2.4, ZB) + 1.4 + ac * 1.2, ZB + Math.cos(i * 1.7) * 0.5); c.scale.setScalar(1 - ac / 1.5 * 0.5); }
          else c.visible = false;
        }
      }, sortir: function () { I.balle = null; I.coeurs = null; I.dits.lance = I.dits.capt = 0; } },
    // 5d. 45.5-49.5 : grandir, évoluer
    { a: 23.5, b: 26.5, d0: 4, entrer: function () {
        creature("Tisonnet", 0, ZB, { pop: false, act: "joie", v: 0.9, f: function (e, a) { e.o.visible = a < 1.6; if (a < 1.6) e.sc0 = e.base * (1 + 0.1 * Math.sin(a * 6) * Math.min(1, a)); } }).base = 0;
        var t = I.ents[I.ents.length - 1]; t.base = t.sc0;
        var g = creature("Brasidor", 0, ZB, { pop: false, act: "joie", v: 0.9, f: function (e, a) { var q = a - 1.6; e.o.visible = q >= 0; e.sc0 = e.base * (q < 0.5 ? 0.6 + 0.4 * pop(q + 0.0) + Math.sin(q * 12) * 0.05 : 1); if (q >= 0 && !I.dits.evo) { I.dits.evo = 1; son("evolution"); } } });
        g.base = g.sc0;
        I.etincelles = []; for (var i = 0; i < 14; i++) { var m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff2a0 : 0xffffff })); m.visible = false; ajout(m); I.etincelles.push(m); }
      }, maj: function (L) {
        var f = facteur(), th = lerp(-0.3, -0.1, lisse(L / 4)), d = 6.6 * f + 1;
        cam(Math.sin(th) * d, sol(0, ZB + d) + 2.4, ZB + Math.cos(th) * d, 0, sol(0, ZB) + 1.0 - (f > 1 ? 0.2 : 0), ZB);
        for (var i = 0; i < I.etincelles.length; i++) {
          var m = I.etincelles[i], a = L - 1.6;
          if (a > 0 && a < 1.4) { var an = i * 0.45 + a, r = 0.4 + a * 1.6; m.visible = true; m.position.set(Math.cos(an) * r, sol(0, ZB) + 0.7 + Math.sin(i * 1.3) * 0.5 + a * 0.8, ZB + Math.sin(an) * r); m.scale.setScalar(1 - a / 1.4); }
          else m.visible = false;
        }
      }, sortir: function () { I.etincelles = null; I.dits.evo = 0; } },
    // 5e. 49.5-53 : la carte (la caméra monte)
    { a: 26.5, b: 30, d0: 3.5, entrer: function () {
        creature("Pousselin", -1.2, ZB + 1.5, { act: "joie", v: 0.9 }); creature("Ondrel", 1.4, ZB + 1.5, { act: "joie", v: 0.9, t0: 0.15 });
      }, maj: function (L) {
        var k = lisse(L / 3.5), f = facteur();
        var dx = f > 1 ? 0 : lerp(5.5, 0, k), tx = f > 1 ? 0 : lerp(2.6, 0, k);   // en paysage la caméra se décale : le lampadaire de la place (x = 0) ne coupe pas l'image
        cam(dx, lerp(2.4, 42, k), ZB + lerp(8 * f + 1, 30 * f, k), tx, lerp(sol(0, ZB) + 0.9, 0, k), lerp(ZB, -4, k));
      } }
  ];
  for (var q0 = 0; q0 < SCENES.length; q0++) SCENES[q0].k = SCENES[q0].d0 / (SCENES[q0].b - SCENES[q0].a);   // les scènes gardent leurs repères d'origine : le temps local est accéléré de k

  // ---------- la boucle (appelée par jeu.js à chaque image, à travers accueilMajCamera) ----------
  function image(dt) {
    dt = clamp(dt || 0.016, 0.001, 0.25);   // sert seulement aux animations ; le déroulé suit l'horloge réelle
    var now = performance.now();
    if (I.t0 === null) I.t0 = now;
    I.t = (now - I.t0) / 1000;
    var t = I.t;
    poteaux(false);
    if (t >= DUREE) { terminer(false); return; }
    var n = 0; for (var i = 0; i < SCENES.length; i++) if (t >= SCENES[i].a) n = i;
    if (n !== I.sc) {
      var vieille = SCENES[I.sc];
      if (vieille) { if (vieille.sortir) { try { vieille.sortir(); } catch (e) { console.error(e); } } vider(); }
      I.sc = n;
      var neuve = SCENES[n]; I.ents = []; I.objs = [];
      if (neuve.entrer) { try { neuve.entrer(); } catch (e) { console.error(e); } }
      I.base = I.t; I.neuve = true; I.vise = null;
    }
    var s = SCENES[n], L = (t - s.a) * s.k;
    if (!s.brut) { try { s.maj(L); } catch (e) { console.error(e); } }
    majEnts(L, dt);
    if (!s.brut) { try { var m0 = performance.now(); evite(dt, I.neuve); I.neuve = false; I.msMax = Math.max(I.msMax || 0, performance.now() - m0); } catch (e) { console.error(e); } }
    // sous-titres
    var li = -1; for (var j = 0; j < LIGNES.length; j++) if (t >= LIGNES[j][0] && t < LIGNES[j][1]) li = j;
    if (li !== I.ligne) { I.ligne = li; if (li >= 0) { I.sous.textContent = T(LIGNES[li][2]); I.sous.classList.add("on"); } else I.sous.classList.remove("on"); }
    // l'aide en images
    var ai = -1; for (var q = 0; q < AIDES.length; q++) if (t >= AIDES[q][0] && t < AIDES[q][1]) ai = q;
    if (ai !== I.aide) { I.aide = ai; if (ai >= 0) { I.aideEl.innerHTML = html(AIDES[ai][2]); I.aideEl.classList.add("on"); } else I.aideEl.classList.remove("on"); }
    // le voile noir : lever au début, petit passage au noir à chaque coupure, fermeture à la fin
    var v = 1 - k01(t, 0, 0.7);
    for (var c = 0; c < SCENES.length; c++) if (SCENES[c].a > 0) v = Math.max(v, 1 - Math.abs(t - SCENES[c].a) / 0.2);
    v = Math.max(v, k01(t, DUREE - 0.4, DUREE));
    I.voile.style.opacity = clamp(v, 0, 1);
    I.barre.style.width = (t / DUREE * 100) + "%";
  }
  window.accueilMajCamera = function (dt, t) {
    var r = typeof orig === "function" ? orig(dt, t) : false;
    if (!I.actif) return r;
    var n = I.sc >= 0 ? SCENES[I.sc] : null;
    image(dt);
    var m = SCENES[I.sc];
    if (m && m.brut && I.actif) return r;    // dernière scène : la caméra de l'écran de démarrage, déjà posée par orig
    return true;
  };

  // ---------- lancer / finir ----------
  function surTouche(e) {
    if (!I.actif) return;
    e.stopImmediatePropagation();
    if (e.key === " " || e.key === "Spacebar" || (e.key && e.key.indexOf("Arrow") === 0)) e.preventDefault();
    if (e.type === "keydown" && (e.key === "Escape" || e.key === " " || e.key === "Spacebar" || e.key === "Enter")) passer();
  }
  function jouer(fin) {
    if (I.actif) terminer(true);
    if (typeof scene === "undefined" || typeof camera === "undefined" || typeof modele !== "function" || typeof monde === "undefined") { if (fin) { try { fin(true); } catch (e) { console.error(e); } } return false; }
    marquerVue();
    I.t = 0; I.t0 = null; I.sc = -1; I.ligne = -1; I.aide = -1; I.nbMed = 0; I.dits = {}; I.ents = []; I.objs = []; I.fin = fin || null; I.passee = false;
    bati();
    window.addEventListener("keydown", surTouche, true); window.addEventListener("keyup", surTouche, true);
    I.actif = true;
    poteaux(false);
    return true;
  }
  function terminer(passee) {
    if (!I.actif) return;
    I.actif = false;
    poteaux(true);
    clearTimeout(I.longTimer);
    window.removeEventListener("keydown", surTouche, true); window.removeEventListener("keyup", surTouche, true);
    var v = SCENES[I.sc]; if (v && v.sortir) { try { v.sortir(); } catch (e) { /* rien */ } }
    vider();
    if (I.el && I.el.parentNode) I.el.parentNode.removeChild(I.el);
    I.el = null; I.sc = -1;
    var fin = I.fin; I.fin = null;
    try { if (fin) fin(!!passee); } catch (e) { console.error(e); }
    for (var i = 0; i < I.rappels.length; i++) { try { I.rappels[i](!!passee); } catch (e) { console.error(e); } }
    try { window.dispatchEvent(new CustomEvent("zoomiko:intro-fin", { detail: { passee: !!passee } })); } catch (e) { /* rien */ }
  }
  function passer() { terminer(true); }

  window.INTRO = {
    DUREE: DUREE, jouer: jouer, passer: passer, doitJouer: doitJouer, dejaVue: dejaVue, marquerVue: marquerVue, oublier: oublier,
    actif: function () { return I.actif; }, surFin: function (f) { if (typeof f === "function") I.rappels.push(f); },
    _etat: function () { return { actif: I.actif, t: I.t, scene: I.sc, dx: I.dx, dy: I.dy, cand: I.cibleDec, ms: I.msMax, cout: I.coutDec }; }, _aller: function (t) { I.t0 = performance.now() - t * 1000; }   // pour les essais
  };
})();
