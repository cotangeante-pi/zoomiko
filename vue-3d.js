// vue-3d.js : « Voir en 3D » (Codeur 308) : une grande vue d'une créature que le joueur POSSÈDE (équipe et enclos / « boîte »).
// Globales : ouvrirVue3D(creature, options) ; fermerVue3D() ; vue3DOuverte() -> vrai / faux ; vue3DBouton(parent, creature, classe) ajoute un bouton « Voir en 3D » (si la créature est possédée) ;
//   vue3DPourNom(nom) -> la première créature possédée de ce nom (ou null) : sert à la fiche du carnet.
// Ne modifie JAMAIS la sauvegarde (lecture seule : partie.equipe et partie.enclos). Pendant la vue, etat = "vue3d" ; l'état d'avant est remis à la fermeture.
// Le modèle vient de modele(nom, options) (modeles.js), comme en combat et dans la galerie ; cadré par sa boîte englobante (du minuscule au Colossium).
// Un seul petit renderer WebGL à la fois, créé à l'ouverture et libéré à la fermeture (dispose de tout, forceContextLoss).
// Commandes : glisser (souris, doigt) = tourner ; molette / pincement à deux doigts = zoom ; flèches (haut/bas : incliner), + / - = zoom, PageHaut / PageBas = précédente / suivante,
//   Échap = fermer ; manette : sticks = tourner, gâchettes = zoom, LB / RB = précédente / suivante, B = fermer (via manette.js). Rotation lente seule quand on ne touche à rien.
(function () {
  "use strict";
  var fond = null, etatAvant = null, rendu = null, scene = null, camera = null, pivot = null, tourne = null, modeleObj = null, sol = null, ombre = null;
  var liste = [], idx = 0, cible = null, raf = 0, dernier = 0, ouvertA = 0;
  var cad = { r: 1, h: 1 };
  var yaw = 0.6, pitch = 0.22, zoom = 1, derniereAction = 0;
  var pointeurs = {}, pincement = 0, touchees = {};
  var anim = { action: "repos", debut: 0, fin: 0, saut: false }, numAnim = 0;
  var ANIMS = [["joie", 2.2, true], ["attaque", 2.4, false], ["fier", 3, false]];
  var cssFait = false;

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nomC(c) { return c.surnom || c.nom; }
  function elementsDe(c) { var f = (typeof FICHE !== "undefined" && FICHE[c.nom]) || null; return (f && (f.elements || [f.element])) || ["Neutre"]; }
  function possedees() {
    if (typeof partie === "undefined" || !partie) return [];
    return (partie.equipe || []).concat(partie.enclos || []).filter(function (c) { return c && typeof c === "object" && c.nom; });
  }
  function lieuDe(c) { return partie.equipe && partie.equipe.indexOf(c) >= 0 ? "dans l'équipe" : "dans l'enclos"; }
  function vue3DPourNom(nom) {
    var l = possedees();
    for (var i = 0; i < l.length; i++) if (l[i].nom === nom) return l[i];
    return null;
  }
  function couleurEl(e) {
    try { if (typeof COULEUR !== "undefined" && COULEUR[e] != null) return new THREE.Color(COULEUR[e]); } catch (x) { /* rien */ }
    return new THREE.Color(0x9bb59b);
  }

  function css() {
    if (cssFait) return; cssFait = true;
    var s = el("style");
    s.textContent =
      "#v3_fond{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f;background:#dfeee0;touch-action:none;user-select:none;-webkit-user-select:none}" +
      "#v3_cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}" +
      "#v3_haut{position:relative;z-index:2;margin:10px auto 0;max-width:min(560px,calc(100% - 20px));background:rgba(255,255,255,.88);border-radius:14px;padding:8px 16px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.18);pointer-events:none}" +
      "#v3_haut h2{margin:0;font-size:22px;line-height:1.2}#v3_haut small{font-weight:400;font-size:14px;color:#556}" +
      "#v3_info{margin-top:3px;font-size:15px}#v3_info small{white-space:nowrap}#v3_info .pastille{margin:0 2px}" +
      "#v3_bas{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:8px;justify-content:center;pointer-events:none}" +
      "#v3_bas button{pointer-events:auto;min-height:46px;min-width:46px;padding:8px 16px;font-size:16px;font-weight:700;border:none;border-radius:12px;background:#fff;color:#1f2a1f;box-shadow:0 2px 6px rgba(0,0,0,.3);cursor:pointer}" +
      "#v3_bas button.v3_p{background:#2f7a2b;color:#fff}#v3_bas button:disabled{opacity:.45;cursor:default}" +
      "#v3_bas button:focus-visible{outline:3px solid #e2b23a}" +
      "#v3_aide{position:absolute;left:0;right:0;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:1;text-align:center;font-size:13px;color:#445;pointer-events:none;padding:0 10px}" +
      "@media (max-width:560px){#v3_haut h2{font-size:19px}#v3_bas button{flex:1 1 40%;padding:8px 6px}#v3_aide{bottom:calc(112px + env(safe-area-inset-bottom,0px))}}";
    document.head.appendChild(s);
  }

  // ---------- la scène ----------
  function ombreTexture() {
    var cv = document.createElement("canvas"); cv.width = cv.height = 128;
    var g = cv.getContext("2d"), d = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    d.addColorStop(0, "rgba(0,0,0,.5)"); d.addColorStop(0.55, "rgba(0,0,0,.22)"); d.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(cv); return t;
  }
  function creerRendu() {
    var cv = fond.querySelector("#v3_cv");
    rendu = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power" });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    rendu.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 1, 0.05, 400);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa088, 0.95));
    var sun = new THREE.DirectionalLight(0xfff2d8, 0.85); sun.position.set(3, 6, 4); scene.add(sun);
    var contre = new THREE.DirectionalLight(0xbcd4ff, 0.3); contre.position.set(-4, 2, -3); scene.add(contre);
    tourne = new THREE.Group(); scene.add(tourne);
    pivot = new THREE.Group(); tourne.add(pivot);
    sol = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshLambertMaterial({ color: 0xcfe3c4 }));
    sol.rotation.x = -Math.PI / 2; sol.position.y = -0.002; scene.add(sol);
    ombre = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: ombreTexture(), transparent: true, depthWrite: false }));
    ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.004; scene.add(ombre);
  }
  function libererObjet(o) {
    o.traverse(function (n) {
      if (n.geometry && n.geometry.dispose) n.geometry.dispose();
      var m = n.material; if (!m) return;
      (Array.isArray(m) ? m : [m]).forEach(function (x) { if (x.map && x.map.dispose) x.map.dispose(); if (x.dispose) x.dispose(); });
    });
  }
  function poserModele() {
    if (modeleObj) { pivot.remove(modeleObj); libererObjet(modeleObj); modeleObj = null; }
    var c = cible, o = {};
    if (c.rare) o.couleurRare = true;
    if (c.accessoire) o.accessoire = c.accessoire;
    try { modeleObj = modele(c.nom, o); } catch (e) { modeleObj = modele(c.nom); }
    pivot.add(modeleObj);
    modeleObj.updateMatrixWorld(true);
    var b = new THREE.Box3().setFromObject(modeleObj), ctr = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    modeleObj.position.x -= ctr.x; modeleObj.position.z -= ctr.z;             // le milieu du corps sur l'axe de rotation
    modeleObj.position.y -= b.min.y;                                           // les pieds au sol
    var diag = Math.sqrt(sz.x * sz.x + sz.y * sz.y + sz.z * sz.z);
    cad.r = Math.max(0.25, 0.5 * diag); cad.h = Math.max(0.1, sz.y);
    var rs = Math.max(sz.x, sz.z) * 0.62 + 0.08;
    ombre.scale.set(rs * 1.25, rs * 1.25, 1);                                  // le plan fait 2 de large : échelle = rayon
    sol.scale.set(cad.r * 2.4, cad.r * 2.4, 1);
    var el0 = elementsDe(c)[0], col = couleurEl(el0);
    sol.material.color.copy(col).lerp(new THREE.Color(0xf4f8ee), 0.72);
    var haut = col.clone().lerp(new THREE.Color(0xffffff), 0.88).getStyle(), bas = col.clone().lerp(new THREE.Color(0xffffff), 0.55).getStyle();
    fond.style.background = "linear-gradient(180deg," + haut + " 0%," + bas + " 100%)";
    anim.action = "repos"; anim.debut = performance.now() / 1000; anim.fin = 0; anim.saut = false;
    zoom = 1; yaw = 0.6; pitch = 0.22;
  }
  function placerCamera() {
    var w = Math.max(1, fond.clientWidth), h = Math.max(1, fond.clientHeight);
    var vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * (w / h));
    var d = cad.r / Math.sin(Math.min(vf, hf) / 2) * 1.12 * zoom;
    var cy = cad.h * 0.5, dec = h > 520 ? 0.06 : 0.1;                          // un peu de place pour le titre en haut et les boutons en bas
    camera.position.set(0, cy + Math.sin(pitch) * d, Math.cos(pitch) * d);
    camera.near = Math.max(0.02, d * 0.02); camera.far = d * 20 + 50; camera.updateProjectionMatrix();
    camera.lookAt(0, cy - cad.r * dec, 0);
  }
  function tailler() {
    var w = Math.max(80, fond.clientWidth), h = Math.max(80, fond.clientHeight);
    var cv = rendu.domElement, pr = rendu.getPixelRatio();
    if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) {
      rendu.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
  }

  // ---------- infos et boutons ----------
  function remplirInfos() {
    var c = cible, h = fond.querySelector("#v3_haut");
    var pas = "";
    try { pas = typeof pastille === "function" ? pastille(elementsDe(c)) : esc(elementsDe(c).join(" + ")); } catch (e) { pas = esc(elementsDe(c).join(" + ")); }
    h.innerHTML = "<h2>" + esc(nomC(c)) + (c.surnom ? " <small>(" + esc(c.nom) + ")</small>" : "") + "</h2>" +
      '<div id="v3_info">Niveau ' + (c.niv || 1) + " " + pas + " &nbsp;<small>" + lieuDe(c) + (c.rare ? " · couleur rare" : "") + (possedees().length > 1 ? " · " + (idx + 1) + " sur " + liste.length : "") + "</small></div>";
    var bp = fond.querySelector("#v3_prec"), bs = fond.querySelector("#v3_suiv");
    bp.disabled = bs.disabled = liste.length < 2;
  }
  function aller(delta) {
    if (liste.length < 2) return;
    idx = (idx + delta + liste.length) % liste.length;
    cible = liste[idx];
    poserModele(); remplirInfos();
  }
  function lancerAnimation() {
    var a = ANIMS[numAnim++ % ANIMS.length], t = performance.now() / 1000;
    anim.action = a[0]; anim.debut = t; anim.fin = t + a[1]; anim.saut = a[2];
    try { if (typeof crier === "function") crier(cible.nom, a[0] === "attaque" ? "combat" : "joie"); } catch (e) { /* rien */ }
  }

  // ---------- la boucle ----------
  function manette(dt) {
    var l = []; try { l = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { return; }
    var p = null; for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected) { p = l[i]; break; }
    if (!p) return;
    var ax = p.axes || [], ex = 0.22, bx = function (n) { var b = p.buttons[n]; return !!b && (b.pressed || b.value > 0.5); };
    var gx = ax[0] || 0, gy = ax[1] || 0, dx = ax[2] || 0, dy = ax[3] || 0;
    var x = Math.abs(dx) > Math.abs(gx) ? dx : gx, y = Math.abs(dy) > Math.abs(gy) ? dy : gy;
    if (Math.abs(x) > ex) { yaw += x * 2.4 * dt; derniereAction = performance.now(); }
    if (Math.abs(y) > ex) { pitch = Math.max(0.02, Math.min(1.1, pitch + y * 1.2 * dt)); derniereAction = performance.now(); }
    var zi = (p.buttons[7] ? p.buttons[7].value : 0), zo = (p.buttons[6] ? p.buttons[6].value : 0);
    if (zi > 0.1 || zo > 0.1) { zoom = Math.max(0.35, Math.min(2.2, zoom * (1 - (zi - zo) * 1.2 * dt))); derniereAction = performance.now(); }
    var lb = bx(4), rb = bx(5);
    if (lb && !manette.lb) aller(-1);
    if (rb && !manette.rb) aller(1);
    manette.lb = lb; manette.rb = rb;
  }
  manette.lb = false; manette.rb = false;
  function boucle(tms) {
    if (!fond) return;
    raf = requestAnimationFrame(boucle);
    var dt = Math.min(0.1, Math.max(0, (tms - dernier) / 1000)); dernier = tms;
    var maintenant = performance.now(), t = maintenant / 1000;
    // clavier tenu
    if (touchees.ArrowLeft) { yaw -= 1.9 * dt; derniereAction = maintenant; }
    if (touchees.ArrowRight) { yaw += 1.9 * dt; derniereAction = maintenant; }
    if (touchees.ArrowUp) { pitch = Math.min(1.1, pitch + 1.0 * dt); derniereAction = maintenant; }
    if (touchees.ArrowDown) { pitch = Math.max(0.02, pitch - 1.0 * dt); derniereAction = maintenant; }
    if (touchees["+"] || touchees["="]) { zoom = Math.max(0.35, zoom * (1 - 1.1 * dt)); derniereAction = maintenant; }
    if (touchees["-"] || touchees["_"]) { zoom = Math.min(2.2, zoom * (1 + 1.1 * dt)); derniereAction = maintenant; }
    manette(dt);
    // rotation lente quand on ne touche à rien
    if (!Object.keys(pointeurs).length && maintenant - derniereAction > 1800) yaw += 0.28 * dt;
    // animation
    if (anim.fin && t > anim.fin) { anim.action = "repos"; anim.fin = 0; anim.saut = false; anim.debut = t; }
    var tt = t - anim.debut, hop = 0;
    try { animerModele(modeleObj, tt, anim.action, 1); } catch (e) { /* rien */ }
    if (anim.saut) { var f = (tt * 1.1) % 1; hop = Math.abs(Math.sin(Math.PI * f)) * cad.h * 0.22; }
    pivot.position.y = hop;
    ombre.material.opacity = 1 - Math.min(0.5, hop / (cad.h * 0.4 + 0.01));
    tourne.rotation.y = yaw;
    tailler(); placerCamera();
    rendu.render(scene, camera);
  }

  // ---------- souris, doigt ----------
  function distance() {
    var k = Object.keys(pointeurs); if (k.length < 2) return 0;
    var a = pointeurs[k[0]], b = pointeurs[k[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function bas(e) {
    if (e.target.closest && e.target.closest("button")) return;
    pointeurs[e.pointerId] = { x: e.clientX, y: e.clientY };
    try { e.target.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
    pincement = distance(); derniereAction = performance.now();
    var cv = fond.querySelector("#v3_cv"); if (cv) cv.style.cursor = "grabbing";
  }
  function bouge(e) {
    var p = pointeurs[e.pointerId]; if (!p) return;
    var n = Object.keys(pointeurs).length;
    if (n === 1) {
      yaw += (e.clientX - p.x) * 0.011;
      pitch = Math.max(0.02, Math.min(1.1, pitch + (e.clientY - p.y) * 0.006));
      p.x = e.clientX; p.y = e.clientY;
    } else {
      p.x = e.clientX; p.y = e.clientY;
      var d = distance();
      if (pincement > 5 && d > 5) zoom = Math.max(0.35, Math.min(2.2, zoom * pincement / d));
      pincement = d;
    }
    derniereAction = performance.now();
  }
  function haut(e) {
    delete pointeurs[e.pointerId]; pincement = distance(); derniereAction = performance.now();
    var cv = fond && fond.querySelector("#v3_cv"); if (cv && !Object.keys(pointeurs).length) cv.style.cursor = "grab";
  }
  function molette(e) {
    e.preventDefault();
    zoom = Math.max(0.35, Math.min(2.2, zoom * Math.exp(e.deltaY * 0.0012))); derniereAction = performance.now();
  }

  // ---------- clavier (écouteur posé une fois pour toutes, avant ceux des fenêtres du dessous) ----------
  function touche(e) {
    if (!fond) return;
    var k = e.key;
    e.stopImmediatePropagation();
    if (e.type === "keyup") { delete touchees[k]; return; }
    if (k === "Escape") { e.preventDefault(); fermer(); return; }
    if (k === "PageUp") { e.preventDefault(); aller(-1); return; }
    if (k === "PageDown") { e.preventDefault(); aller(1); return; }
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown" || k === "+" || k === "-" || k === "=" || k === "_") {
      e.preventDefault(); touchees[k] = true; derniereAction = performance.now();
    }
  }
  window.addEventListener("keydown", touche, true);
  window.addEventListener("keyup", touche, true);

  // ---------- ouverture et fermeture ----------
  function ouvrir(creature, options) {
    if (fond || typeof partie === "undefined" || !partie || typeof THREE === "undefined" || typeof modele !== "function") return false;
    liste = possedees();
    idx = liste.indexOf(creature);
    if (idx < 0) return false;                          // seulement les créatures possédées
    cible = liste[idx];
    css();
    etatAvant = typeof etat === "undefined" ? null : etat;
    try { etat = "vue3d"; } catch (e) { /* etat introuvable */ }
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    touchees = {}; pointeurs = {}; numAnim = 0;
    fond = el("div", { id: "v3_fond", role: "dialog", "aria-label": "Voir en 3D" },
      '<canvas id="v3_cv" aria-label="La créature en 3D : glisser pour la tourner"></canvas><div id="v3_haut"></div>' +
      '<div id="v3_aide">Glisse pour tourner · molette ou pincement pour zoomer · flèches et + / − au clavier · sticks et gâchettes à la manette</div>' +
      '<div id="v3_bas"><button type="button" id="v3_prec">◀ Précédente</button><button type="button" id="v3_anim" class="v3_p">Animation</button><button type="button" id="v3_suiv">Suivante ▶</button><button type="button" id="v3_ferme">Fermer</button></div>');
    document.body.appendChild(fond);
    fond.querySelector("#v3_prec").addEventListener("click", function () { aller(-1); });
    fond.querySelector("#v3_suiv").addEventListener("click", function () { aller(1); });
    fond.querySelector("#v3_anim").addEventListener("click", lancerAnimation);
    fond.querySelector("#v3_ferme").addEventListener("click", function () { fermer(); });
    var cv = fond.querySelector("#v3_cv");
    cv.addEventListener("pointerdown", bas); cv.addEventListener("pointermove", bouge);
    cv.addEventListener("pointerup", haut); cv.addEventListener("pointercancel", haut);
    cv.addEventListener("wheel", molette, { passive: false });
    try { creerRendu(); } catch (e) { fermer(); return false; }
    poserModele(); remplirInfos();
    derniereAction = performance.now();
    dernier = performance.now();
    raf = requestAnimationFrame(boucle);
    try { fond.querySelector("#v3_anim").focus({ preventScroll: true }); } catch (e) { /* rien */ }
    return true;
  }
  function fermer() {
    if (!fond) return;
    cancelAnimationFrame(raf); raf = 0;
    try {
      if (modeleObj) { pivot.remove(modeleObj); libererObjet(modeleObj); modeleObj = null; }
      if (scene) scene.traverse(function (n) {
        if (n.geometry && n.geometry.dispose) n.geometry.dispose();
        var m = n.material; if (!m) return;
        (Array.isArray(m) ? m : [m]).forEach(function (x) { if (x.map && x.map.dispose) x.map.dispose(); if (x.dispose) x.dispose(); });
      });
      if (rendu) { rendu.dispose(); try { rendu.forceContextLoss(); } catch (e) { /* rien */ } }
    } catch (e) { /* rien */ }
    rendu = null; scene = null; camera = null; pivot = null; tourne = null; sol = null; ombre = null; cible = null;
    fond.remove(); fond = null;
    touchees = {}; pointeurs = {};
    try { etat = etatAvant; } catch (e) { /* rien */ }
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
  }

  // Codeur 316 : petit aperçu 3D (image) d'une créature, pour les cartes de choix de départ. Un seul rendu, sans toucher à la vue 3D ouverte ni à la sauvegarde ;
  // le moteur WebGL temporaire est libéré tout de suite. vue3DApercu(nom, taille) -> url "data:image/png" ou "" (WebGL absent, modèle inconnu).
  var apercus = {};
  window.vue3DApercu = function (nom, taille) {
    taille = taille || 160;
    var cle = nom + "|" + taille; if (apercus[cle] !== undefined) return apercus[cle];
    var url = "", cv = null, r = null, sc = null, obj = null;
    try {
      cv = document.createElement("canvas"); cv.width = cv.height = taille;
      r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(taille, taille, false); r.setClearColor(0x000000, 0);
      sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xffffff, 0x8aa088, 0.95));
      var sn = new THREE.DirectionalLight(0xfff2d8, 0.85); sn.position.set(3, 6, 4); sc.add(sn);
      obj = modele(nom);
      var grp = new THREE.Group(); grp.add(obj); grp.rotation.y = 0.55; sc.add(grp);
      obj.updateMatrixWorld(true);
      var b = new THREE.Box3().setFromObject(obj), ctr = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
      obj.position.x -= ctr.x; obj.position.z -= ctr.z; obj.position.y -= b.min.y;
      var diag = Math.sqrt(sz.x * sz.x + sz.y * sz.y + sz.z * sz.z), rad = Math.max(0.25, 0.5 * diag);
      var cam = new THREE.PerspectiveCamera(36, 1, 0.05, 400), d = rad / Math.sin(18 * Math.PI / 180) * 0.82;
      cam.position.set(0, sz.y * 0.5 + Math.sin(0.22) * d, Math.cos(0.22) * d); cam.lookAt(0, sz.y * 0.48, 0);
      r.render(sc, cam);
      url = cv.toDataURL("image/png");
    } catch (e) { url = ""; }
    try { if (obj) libererObjet(obj); } catch (e) { /* rien */ }
    try { if (r) { r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); } } catch (e) { /* rien */ }
    apercus[cle] = url; return url;
  };
  window.ouvrirVue3D = ouvrir;
  window.fermerVue3D = fermer;
  window.vue3DOuverte = function () { return !!fond; };
  window.vue3DPourNom = vue3DPourNom;
  window.vue3DBouton = function (parent, creature, classe, id) {
    if (!creature || possedees().indexOf(creature) < 0) return null;
    var b = el("button", { type: "button", "class": classe || "", id: id || "v3_ouvrir" }, "Voir en 3D");
    b.addEventListener("click", function () { ouvrir(creature); });
    parent.appendChild(b); return b;
  };
  window.vue3DEtat = function () { return fond ? { idx: idx, nom: cible && cible.nom, yaw: yaw, pitch: pitch, zoom: zoom, action: anim.action, total: liste.length, r: cad.r, h: cad.h, contexte: rendu ? rendu.info.programs.length : 0 } : null; };
})();
