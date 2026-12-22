// intro.js : l'introduction de Zoomiko (Codeur 447) : une petite cinématique de 56 secondes, jouée avec les VRAIS modèles 3D du jeu,
// qui met en contexte (village du pré, Prune, créatures inspirées de vrais animaux, 9 médailles, grand Tournoi) puis explique les gestes de base
// (marcher, parler, combattre + panier, faire grandir, carte). Aucun fichier vidéo : tout est dessiné à la volée par le moteur du jeu.
//
// INTERFACE (objet global INTRO) :
//   INTRO.jouer(fin)      lance l'introduction ; fin(passee) est appelée à la fin (passee = vrai si le joueur l'a passée). Un seul appel de fin.
//   INTRO.doitJouer()     vrai si elle n'a pas encore été vue sur cet appareil (et si l'adresse n'est pas ?direct=1, ?arene=1, ?defi=, ni voyage en bateau)
//   INTRO.dejaVue() / INTRO.marquerVue() / INTRO.oublier()   le souvenir « déjà vue » (localStorage « zoomiko-intro-vue »)
//   INTRO.actif()         vrai pendant qu'elle joue ;  INTRO.passer() : la passe tout de suite ;  INTRO.DUREE : 56 s
//   Événement window « zoomiko:intro-fin » (detail : { passee }) envoyé à la fin, en plus du rappel fin.
//   INTRO.surFin(f)       ajoute un rappel appelé à chaque fin d'introduction (le tutoriel s'y accroche).
// Branchement : accueil.js (nouvelle partie : INTRO.jouer puis l'écran de choix de la première créature ; bouton « Revoir l'introduction »).
// La caméra est celle de l'écran de démarrage : on enveloppe window.accueilMajCamera (appelée par jeu.js tant que l'état est « depart »).
// Touches : Échap, Espace, Entrée = passer ; bouton « Passer » toujours visible ; toucher long (0,6 s) sur l'image. Textes : tr() (langue-intro.js).
"use strict";
(function () {
  var DUREE = 56, CLE = "zoomiko-intro-vue";
  var C = { x: -63, z: 151.5 };                       // l'étang de l'écran de démarrage (comme accueil.js)
  var GV = { large: [-24, 48, 30], haut: [-30, 80, 46] };   // Colossium : décalages x, z et hauteur (comme accueil.js)
  var I = { actif: false, t: 0, sc: -1, ents: [], objs: [], fin: null, rappels: [], el: null, ligne: -1, aide: -1, bulle: null, nbMed: 0, dits: {}, longTimer: 0 };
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
  function adresseOk() { return !/[?&](direct|arene|defi)=/.test(location.search) && !window.VOYAGE_ARRIVEE; }
  function doitJouer() { return adresseOk() && !dejaVue(); }

  // ---------- les sous-titres : [début, fin, texte] ----------
  var LIGNES = [
    [0.8, 6.2, "Bienvenue dans le monde de Zoomiko !"],
    [7.2, 11.2, "Tu arrives au village du pré."],
    [11.6, 15.8, "Voici Prune, la chercheuse. Elle étudie les créatures."],
    [16.3, 20.3, "Ici vivent des créatures inspirées de vrais animaux."],
    [20.6, 24.4, "Elles sont douces. Deviens leur ami !"],
    [25.0, 28.6, "Gagne 9 médailles dans les villages…"],
    [28.9, 32.0, "…puis viens au grand Tournoi !"],
    [32.6, 36.6, "Pour marcher : Z Q S D ou les flèches. Sur téléphone : le joystick."],
    [37.0, 40.6, "Appuie sur E pour parler."],
    [41.0, 45.0, "Un combat gentil, puis lance un panier pour devenir ami !"],
    [45.4, 49.0, "Fais grandir tes créatures : elles évoluent !"],
    [49.4, 52.8, "Ouvre la carte avec la touche M."],
    [53.4, 55.6, "À toi de jouer !"]
  ];
  // l'aide en images (en haut) : [début, fin, genre]
  var AIDES = [[32.4, 36.8, "marcher"], [36.8, 40.8, "parler"], [40.8, 45.2, "combat"], [45.2, 49.2, "grandir"], [49.2, 53.0, "carte"]];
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
      "#intro .i_titre{position:absolute;left:0;right:0;top:11%;text-align:center;font-size:clamp(54px,14vw,110px);line-height:1.02;font-weight:900;letter-spacing:1px;background:linear-gradient(100deg,#ffe27a 0%,#ffb93a 40%,#ff8a3a 55%,#ffd25a 75%,#fff0a0 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;-webkit-text-stroke:5px #6b3314;paint-order:stroke fill;filter:drop-shadow(0 5px 0 #4a210c) drop-shadow(0 10px 14px rgba(0,0,0,.45));opacity:0;pointer-events:none}" +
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
      "@media (max-width:520px){#intro .i_aide{gap:7px;padding:8px 10px}#intro .i_cap{min-width:38px;height:38px;font-size:20px}#intro .i_pt{font-size:16px}#intro .i_passer{min-width:84px;padding:6px 14px;font-size:17px}}";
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
  function cam(px, py, pz, tx, ty, tz) { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); }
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
    { a: 0, b: 7, maj: function (L) {
        var k = lisse(L / 7), th = lerp(0.3, 0.0, k), d = lerp(13, 8.2, k) * facteur(), h = lerp(4.6, 2.4, k);
        var x = C.x + Math.sin(th) * d, z = C.z - Math.cos(th) * d;
        cam(x, sol(x, z) + h, z, C.x, sol(C.x, C.z) + 0.55 + (facteur() > 1 ? -0.9 : 0), C.z);
        var o = k01(L, 0.5, 1.6) * (1 - k01(L, 5.6, 6.6)); I.titre.style.opacity = o; I.titre.style.transform = "scale(" + (0.92 + 0.08 * lisse(k01(L, 0.3, 1.6))) + ")";
      }, sortir: function () { I.titre.style.opacity = 0; } },
    // 2. 7-16 : le village du pré, Prune
    { a: 7, b: 16, entrer: function () {
        var p = personne("prune", 2.4, ZB - 2.5, { t0: 4.0, face: true, f: function (e, a) {
          if (e.o.userData.bras) { var s = a > 0.5 ? Math.sin(a * 7) * 0.25 : 0; e.o.userData.bras[1].rotation.x = a > 0.5 ? -2.7 + s : 0; e.o.userData.bras[1].rotation.z = a > 0.5 ? -0.25 : 0; }
          e.dy = Math.abs(Math.sin(a * 2)) * 0.03;
        } });
        creature("Fumichat", 0.2, ZB - 2.0, { t0: 4.6, act: "joie", v: 0.8 });
        creature("Castorin", -2.2, ZB - 1.2, { t0: 5.0, act: "repos" });
      }, maj: function (L) {
        var k = lisse(L / 9), f = facteur();
        var x = lerp(-3, 5.6, k), y = lerp(6.5, 2.4, k), z = lerp(ZB + 19, ZB + 5.6 * f + 1.5, k);
        cam(x, sol(x, z) + y, z, lerp(0, 2.0, k), sol(2, ZB - 2) + lerp(2.6, 1.15, k), ZB - 2.5 - lerp(6, 0, k));
      } },
    // 3. 16-25 : la parade des créatures, inspirées de vrais animaux
    { a: 16, b: 25, entrer: function () {
        for (var i = 0; i < PARADE.length; i++) {
          var x = -5.4 + i * 1.8;
          creature(PARADE[i], x, ZB + (i % 2 ? 0.6 : -0.4), { t0: 0.4 + i * 0.75, act: i % 2 ? "joie" : "repos", v: 0.8 });
        }
        creature("Doralion", 0, ZB - 5.5, { t0: 6.2, act: "repos" });
      }, maj: function (L) {
        var k = lisse(L / 9), f = facteur(), x = lerp(-4, 4, k), z = ZB + Math.min(9 * f + 2, 9.9);   // le lampadaire de la place est à (0 ; 17,2) : la caméra reste devant lui
        cam(x, sol(x, z) + 2.7 + 0.4 * f, z, x * 0.8, sol(x, ZB) + 0.9 - (f > 1 ? 0.2 : 0), ZB);
      } },
    // 4. 25-32 : les 9 médailles et, au loin, le grand Tournoi (Colossium)
    { a: 25, b: 32, maj: function (L) {
        var g = grandeCible(), f = facteur(), k = lisse(k01(L, 0.2, 5.5));
        var px = C.x + 2.5, pz = C.z - 9 * f, y0 = sol(px, pz) + 7.5 - 4.5 * k;
        var ty = lerp(sol(C.x, C.z) + 1.0, sol(g.x, g.z) + g.h * 0.5, k);
        cam(px + k * 1.5, y0, pz + k * 3, lerp(C.x, g.x, k * 0.85), ty, lerp(C.z, g.z, k * 0.85));
        while (I.nbMed < 9 && L > 0.4 + I.nbMed * 0.5) { I.medEl[I.nbMed].classList.add("on"); son("piece"); I.nbMed++; }
      }, sortir: function () { for (var i = 0; i < I.medEl.length; i++) I.medEl[i].classList.remove("on"); I.nbMed = 0; } },
    // 5a. 32-37 : marcher
    { a: 32, b: 37, entrer: function () {
        var j = personne("joueur", -6, ZB, { pop: false, marche: true, face: Math.PI / 2, f: function (e, a) { e.x = -6 + a * 2.2; } });
        creature("Tisonnet", -8.2, ZB + 0.2, { pop: false, act: "marche", v: 1.4, face: Math.PI / 2, f: function (e, a) { e.x = -8.2 + a * 2.2; } });
      }, maj: function (L) {
        var f = facteur(), x = -6 + L * 2.2 + 1.5;
        cam(x - 1.5, sol(x, ZB) + 2.7, ZB + Math.min(8.2 * f + 2.5, 9.6), x + 1.3, sol(x, ZB) + 0.9 - (f > 1 ? 0.3 : 0), ZB);
      } },
    // 5b. 37-41 : parler à Prune
    { a: 37, b: 41, entrer: function () {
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
    { a: 41, b: 45.5, entrer: function () {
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
    { a: 45.5, b: 49.5, entrer: function () {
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
    { a: 49.5, b: 53, entrer: function () {
        creature("Pousselin", -1.2, ZB + 1.5, { act: "joie", v: 0.9 }); creature("Ondrel", 1.4, ZB + 1.5, { act: "joie", v: 0.9, t0: 0.15 });
      }, maj: function (L) {
        var k = lisse(L / 3.5), f = facteur();
        cam(0, lerp(2.4, 42, k), ZB + lerp(8 * f + 1, 30 * f, k), 0, lerp(sol(0, ZB) + 0.9, 0, k), lerp(ZB, -4, k));
      } },
    // 6. 53-56 : retour à l'étang, la caméra de l'écran de démarrage (le départ est tout près)
    { a: 53, b: 56, brut: true }
  ];

  // ---------- la boucle (appelée par jeu.js à chaque image, à travers accueilMajCamera) ----------
  function image(dt) {
    dt = clamp(dt || 0.016, 0.001, 0.25);
    I.t += dt;
    var t = I.t;
    if (t >= DUREE) { terminer(false); return; }
    var n = 0; for (var i = 0; i < SCENES.length; i++) if (t >= SCENES[i].a) n = i;
    if (n !== I.sc) {
      var vieille = SCENES[I.sc];
      if (vieille) { if (vieille.sortir) { try { vieille.sortir(); } catch (e) { console.error(e); } } vider(); }
      I.sc = n;
      var neuve = SCENES[n]; I.ents = []; I.objs = [];
      if (neuve.entrer) { try { neuve.entrer(); } catch (e) { console.error(e); } }
      I.base = I.t;
    }
    var s = SCENES[n], L = t - s.a;
    if (!s.brut) { try { s.maj(L); } catch (e) { console.error(e); } }
    majEnts(L, dt);
    // sous-titres
    var li = -1; for (var j = 0; j < LIGNES.length; j++) if (t >= LIGNES[j][0] && t < LIGNES[j][1]) li = j;
    if (li !== I.ligne) { I.ligne = li; if (li >= 0) { I.sous.textContent = T(LIGNES[li][2]); I.sous.classList.add("on"); } else I.sous.classList.remove("on"); }
    // l'aide en images
    var ai = -1; for (var q = 0; q < AIDES.length; q++) if (t >= AIDES[q][0] && t < AIDES[q][1]) ai = q;
    if (ai !== I.aide) { I.aide = ai; if (ai >= 0) { I.aideEl.innerHTML = html(AIDES[ai][2]); I.aideEl.classList.add("on"); } else I.aideEl.classList.remove("on"); }
    // le voile noir : lever au début, petit passage au noir à chaque coupure, fermeture à la fin
    var v = 1 - k01(t, 0, 0.7);
    for (var c = 0; c < SCENES.length; c++) if (SCENES[c].a > 0) v = Math.max(v, 1 - Math.abs(t - SCENES[c].a) / 0.3);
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
    I.t = 0; I.sc = -1; I.ligne = -1; I.aide = -1; I.nbMed = 0; I.dits = {}; I.ents = []; I.objs = []; I.fin = fin || null; I.passee = false;
    bati();
    window.addEventListener("keydown", surTouche, true); window.addEventListener("keyup", surTouche, true);
    I.actif = true;
    return true;
  }
  function terminer(passee) {
    if (!I.actif) return;
    I.actif = false;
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
    _etat: function () { return { actif: I.actif, t: I.t, scene: I.sc }; }, _aller: function (t) { I.t = t; }   // pour les essais
  };
})();
