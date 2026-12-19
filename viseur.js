// viseur.js : MODE PHOTO AMÉLIORÉ (A-FAIRE section 17, idée 2)
// Un appui court sur la touche photo prend la photo comme avant. En GARDANT la touche photo appuyée (environ 0,5 s), ou par le menu
// (« Viseur photo »), le viseur s'ouvre : zoom doux (molette, + et -, boutons ; de ×1 à ×3), grille de cadrage en tiers (cachable, touche G),
// retardateur de 3 s (touche T) qui place la caméra devant le joueur pour le voir avec sa créature compagnon (photo souvenir).
// La photo passe par photo() de jeu.js (même album, mêmes infos pour le concours photo, règle des 4 m pour les créatures).
// La photo souvenir est permise sans créature sauvage : elle est enregistrée sans passer par la règle des 4 m.
// Échap ferme le viseur (ou annule le retardateur). Rien n'est dessiné dans la photo : la grille et les boutons sont du HTML.
//   ouvrirViseur(), fermerViseur(), viseurOuvert(), viseurEtat()   (globales)
//   viseurCamera(dt)  appelé au début de placerCamera (jeu.js) : applique le zoom et, pendant la photo souvenir, place la caméra ; vrai = caméra posée
"use strict";
(function () {
  var ZMIN = 1, ZMAX = 3, PAS = 0.25, DELAI = 3, ATTENTE_MAINTIEN = 500;
  var ouvert = false, zoomVoulu = 1, zoomAff = 1, grille = true;
  var souvenir = { actif: false, fin: 0, cadre: 0, photo: false };   // actif : compte à rebours en cours ; photo : la prise est demandée
  var racine = null, barre = null, gril = null, compte = null, info = null, flash = null, zlab = null, bGrille = null, bRet = null;
  var tenue = { actif: false, ouvert: false, timer: 0 };
  var messageT = 0;

  function el(tag, attrs, texte) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (texte != null) e.textContent = texte;
    return e;
  }
  function css() {
    if (document.getElementById("v_css")) return;
    var s = el("style", { id: "v_css" });
    s.textContent =
      "#v_viseur{position:fixed;inset:0;z-index:24;pointer-events:none;font-family:inherit}" +
      "#v_viseur.v_cache{display:none}" +
      "#v_grille{position:absolute;inset:0;pointer-events:none}" +
      "#v_grille i{position:absolute;background:rgba(255,255,255,.7);box-shadow:0 0 2px rgba(0,0,0,.6)}" +
      "#v_grille .h{left:0;right:0;height:1px}#v_grille .v{top:0;bottom:0;width:1px}" +
      "#v_grille.v_off{display:none}" +
      "#v_coins{position:absolute;inset:10px;border:2px solid rgba(255,255,255,.55);border-radius:10px;pointer-events:none}" +
      "#v_barre{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;pointer-events:auto;max-width:min(560px,calc(100vw - 150px));background:rgba(20,30,20,.78);padding:6px;border-radius:12px;color:#fff}" +
      "#v_barre button{font:inherit;font-size:15px;min-width:44px;min-height:44px;padding:6px 10px;border:none;border-radius:10px;background:#fff;color:#1f2a1f;cursor:pointer;font-weight:700}" +
      "#v_barre button:focus-visible{outline:3px solid #f2c820}" +
      "#v_barre button.v_on{background:#cfe9c4}" +
      "#v_barre button.v_photo{background:#2f7a3a;color:#fff}" +
      "#v_barre .v_zoom{align-self:center;min-width:48px;text-align:center;font-weight:700}" +
      "#v_info{position:absolute;left:50%;bottom:185px;transform:translateX(-50%);background:rgba(20,30,20,.78);color:#fff;padding:6px 12px;border-radius:10px;font-size:14px;text-align:center;max-width:min(520px,calc(100vw - 24px));pointer-events:none}" +
      "#v_compte{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font-size:96px;font-weight:800;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7);pointer-events:none}" +
      "#v_flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}" +
      "#v_flash.v_go{animation:v_fl .35s ease-out}@keyframes v_fl{from{opacity:.85}to{opacity:0}}" +
      "@media (prefers-reduced-motion:reduce){#v_flash.v_go{animation:none;opacity:.4}}" +
      "html.v-ouvert #equipe,html.v-ouvert #mi_cadre{display:none !important}" +
      "@media (max-width:560px){#v_barre{left:8px;top:12px;transform:none;max-width:calc(100vw - 150px);gap:4px;padding:4px}#v_barre button{min-width:44px;font-size:14px;padding:4px 8px}#v_info{bottom:275px}#v_info.v_tel{top:122px;bottom:auto;left:8px;transform:none;font-size:13px;line-height:1.25;padding:4px 8px;max-width:calc(100vw - 150px);text-align:left}#v_compte{font-size:72px}}";
    document.head.appendChild(s);
  }
  function construire() {
    if (racine) return;
    css();
    racine = el("div", { id: "v_viseur", class: "v_cache", role: "region", "aria-label": "Viseur photo" });
    gril = el("div", { id: "v_grille", "aria-hidden": "true" });
    [100 / 3, 200 / 3].forEach(function (p) {
      var h = el("i", { class: "h" }); h.style.top = p + "%"; gril.appendChild(h);
      var v = el("i", { class: "v" }); v.style.left = p + "%"; gril.appendChild(v);
    });
    racine.appendChild(gril);
    racine.appendChild(el("div", { id: "v_coins", "aria-hidden": "true" }));
    barre = el("div", { id: "v_barre" });
    function bouton(texte, label, f, cls) {
      var b = el("button", { type: "button", "aria-label": label, title: label }, texte);
      if (cls) b.className = cls;
      b.addEventListener("click", function (e) { e.stopPropagation(); f(); });
      b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      barre.appendChild(b);
      return b;
    }
    bouton("−", "Éloigner (zoom moins)", function () { changerZoom(-PAS); });
    zlab = el("span", { class: "v_zoom", "aria-live": "polite" }, "×1");
    barre.appendChild(zlab);
    bouton("+", "Rapprocher (zoom plus)", function () { changerZoom(PAS); });
    bGrille = bouton("Grille", "Montrer ou cacher la grille de cadrage (G)", function () { basculerGrille(); });
    bRet = bouton("3 s", "Retardateur de 3 secondes : photo souvenir avec ta créature (T)", function () { lancerRetardateur(); });
    bouton("Photo", "Prendre la photo", function () { prendre(); }, "v_photo");
    bouton("Fermer", "Fermer le viseur (Échap)", function () { fermer(); });
    racine.appendChild(barre);
    info = el("div", { id: "v_info", role: "status", "aria-live": "polite" });
    racine.appendChild(info);
    compte = el("div", { id: "v_compte", "aria-hidden": "true" });
    racine.appendChild(compte);
    flash = el("div", { id: "v_flash" });
    racine.appendChild(flash);
    document.body.appendChild(racine);
    majBoutons();
  }
  function dire(t, ms) {
    if (!info) return;
    info.textContent = t || ""; info.style.display = t ? "block" : "none";
    clearTimeout(messageT);
    if (t && ms !== 0) messageT = setTimeout(function () { if (info) { info.textContent = ""; info.style.display = "none"; } }, ms || 4000);
  }
  function k(id) { try { return TOUCHES.k(id); } catch (e) { return "P"; } }
  function T(s, v) { try { return typeof tr === "function" ? tr(s, v) : s; } catch (e) { return s; } }   // Codeur 432
  function majBoutons() {
    if (zlab) zlab.textContent = "×" + (Math.round(zoomVoulu * 100) / 100).toString().replace(".", ",");
    if (gril) gril.classList.toggle("v_off", !grille);
    if (bGrille) { bGrille.classList.toggle("v_on", grille); bGrille.setAttribute("aria-pressed", grille ? "true" : "false"); }
  }
  function changerZoom(d) {
    zoomVoulu = Math.max(ZMIN, Math.min(ZMAX, Math.round((zoomVoulu + d) * 100) / 100));
    majBoutons();
  }
  function basculerGrille() { grille = !grille; majBoutons(); dire(grille ? "Grille visible." : "Grille cachée.", 1500); }

  function ouvrir() {
    if (typeof etat === "undefined" || etat !== "pre") return false;
    construire();
    if (ouvert) return true;
    ouvert = true; racine.classList.remove("v_cache"); document.documentElement.classList.add("v-ouvert");
    var libreT = !(window.TOUCHES && TOUCHES.action("t")), libreG = !(window.TOUCHES && TOUCHES.action("g") && TOUCHES.action("g") !== "boussole");   // T et G ne servent dans le viseur que si le joueur ne leur a pas donné une autre action
    var tel = (window.reglages && reglages.tactile === "oui") || (!(window.reglages && reglages.tactile === "non") && (("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0));
    if (info) info.classList.toggle("v_tel", !!tel);   // sur téléphone : aide courte, en bas, qui ne couvre pas le milieu
    if (tel) dire("Pince pour zoomer · « Photo » : photo · « 3 s » : retardateur", 5000); else
    dire(T("Viseur : zoom avec la molette, + et −.") + " " + T("{k} ou « Photo » prend la photo.", { k: k("photo") }) + " " + (libreT ? T("T ou « 3 s » : photo souvenir avec ta créature (3 s).") : T("« 3 s » : photo souvenir avec ta créature (3 s).")) + " " + (libreG ? T("G : grille.") + " " : "") + T("Échap : fermer."), 7000);   // Codeur 432 : phrase en morceaux pour que le portugais (langue-pt-restes.js) la traduise
    var b = barre.querySelector(".v_photo"); try { b.focus({ preventScroll: true }); } catch (e) { /* rien */ }
    return true;
  }
  function fermer() {
    if (souvenir.actif) { annulerSouvenir(); return; }
    if (!ouvert) return;
    ouvert = false; zoomVoulu = 1;
    if (racine) racine.classList.add("v_cache");
    document.documentElement.classList.remove("v-ouvert");
    majBoutons();
  }
  function annulerSouvenir() { libere(); souvenir.actif = false; souvenir.photo = false; souvenir.cadre = 0; if (compte) compte.textContent = ""; dire("Retardateur annulé.", 1800); }

  // ---------- la photo ----------
  function eclair() { if (!flash) return; flash.classList.remove("v_go"); void flash.offsetWidth; flash.classList.add("v_go"); }
  function prendre() {
    if (souvenir.actif) return;
    if (typeof photo !== "function") return;
    var sauvage = typeof sauvageProche === "function" ? sauvageProche(joueur.position) : null;
    photo();
    if (sauvage) { eclair(); dire("Photo prise ! Elle est dans ton album.", 2500); }
    else dire("Approche-toi d'une créature pour la prendre en photo, ou utilise le retardateur (T) pour une photo souvenir.", 4500);
  }
  function lancerRetardateur() {
    if (typeof etat === "undefined" || etat !== "pre") return;
    if (!ouvert) ouvrir();
    if (souvenir.actif) return;
    zoomVoulu = 1; majBoutons();
    souvenir.actif = true; souvenir.photo = false; souvenir.cadre = 0;
    souvenir.fin = performance.now() + DELAI * 1000;
    dire("Retardateur : la caméra se place devant toi. Reste bien là ! Échap annule.", 0);
  }
  function libere() {   // fin ou annulation : les petits décors reviennent, la créature reprend sa place derrière le joueur
    var etait = plan; plan = null;
    if (etait && typeof decorMasquer === "function") { try { decorMasquer(null, joueur.position.x, joueur.position.z); } catch (e) { /* rien */ } }
  }
  function terminerSouvenir() {
    // la caméra est posée pile au bon endroit, la photo sera prise au prochain rendu (generique.js), puis la caméra revient
    souvenir.photo = true; souvenir.cadre = 0;
    var c = typeof compagnon !== "undefined" ? compagnon : null;
    var duo = !!(plan && plan.obj);
    var nom = c && (duo || (plan && plan.monte)) ? "Souvenir avec " + (typeof nomAffiche === "function" && partie && partie.equipe && partie.equipe[0] ? nomAffiche(partie.equipe.find(function (x) { return x.nom === c.nom; }) || { nom: c.nom }) : c.nom) : "Photo souvenir";
    var element = c && typeof FICHE !== "undefined" && FICHE[c.nom] ? FICHE[c.nom].element : null;
    var lieu = typeof lieuActuel === "function" ? lieuActuel() : "";
    var inf = typeof analyserPhoto === "function" ? analyserPhoto(null) : { n: null, c: 0, t: 0, r: 0, m: 0, h: null, w: "", z: "" };
    // le cadrage : tout le monde entier dans l'image, et bien au milieu
    inf.sv = 1; inf.n = null; inf.d = duo || (plan && plan.monte) ? 1 : 0; inf.v = 0; inf.c = 0; inf.t = 0;
    try {
      camera.updateMatrixWorld();
      var box = new THREE.Box3().setFromObject(joueur);
      if (duo && plan.obj) box.union(new THREE.Box3().setFromObject(plan.obj));
      var mnx = 9, mxx = -9, mny = 9, mxy = -9, v = new THREE.Vector3();
      [box.min.x, box.max.x].forEach(function (x) { [box.min.y, box.max.y].forEach(function (y) { [box.min.z, box.max.z].forEach(function (z) {
        v.set(x, y, z).project(camera); mnx = Math.min(mnx, v.x); mxx = Math.max(mxx, v.x); mny = Math.min(mny, v.y); mxy = Math.max(mxy, v.y);
      }); }); });
      inf.v = (mnx > -0.97 && mxx < 0.97 && mny > -0.97 && mxy < 0.97) ? 1 : 0;
      inf.c = Math.round((1 - Math.min(1, Math.hypot((mnx + mxx) / 2, (mny + mxy) / 2) / 1.2)) * 100) / 100;
      inf.t = Math.round(Math.min(1, (mxx - mnx) / 2) * 100) / 100;
    } catch (e) { /* cadrage inconnu : note de base */ }
    souvenir.info = inf;
    if (typeof demanderPhoto === "function") demanderPhoto({ nom: nom, element: element, lieu: lieu, info: inf });
    eclair();
  }
  var tmp = null, mid = null, cible = null, vq = null;
  var plan = null, patche = false;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function segDist(x, z, ax, az, bx, bz) {
    var dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 > 1e-9 ? clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
  }
  // Où mettre la caméra ? Devant le joueur d'abord ; si un arbre, un rocher ou un mur gêne, à gauche ou à droite ; la créature se met à côté du joueur.
  function etudier() {
    var p = joueur.position, c = typeof compagnon !== "undefined" ? compagnon : null;
    var monte = !!(c && c.objet && typeof modeActuel === "function" && modeActuel() === "monture" && typeof monturePossible === "function" && monturePossible());
    var obj = c && c.objet && c.objet.visible !== false && !monte ? c.objet : null;
    var w = 0.6, h = 1;
    if (obj) { var sz = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()); w = clamp(Math.max(sz.x, sz.z), 0.4, 4); h = clamp(sz.y, 0.3, 6); }
    var hj = clamp(new THREE.Box3().setFromObject(joueur).getSize(new THREE.Vector3()).y, 1.2, 4);
    var Hs = monte ? hj + (c.objet.userData.hMont || 1.2) * 0.7 : Math.max(hj, h);
    var gap = obj ? 0.6 + w * 0.5 + 0.35 : 0;
    var tvf = Math.tan((camera.fov || 55) * Math.PI / 360), thf = tvf * (camera.aspect || 1.6);
    var demi = gap / 2 + 0.25 + w / 4 + 0.55;
    var dist0 = clamp(Math.max(demi / thf, (Hs * 0.62 + 0.45) / tvf) * 1.15 + 0.9, 3.4, 12);
    var aquatique = false;
    try { var u = obj && obj.userData.anim; aquatique = !!(u && (u.mode === "poisson" || u.mode === "serpent" || u.mode === "meduse" || u.mode === "nautile")); } catch (e) { /* rien */ }
    var cote0 = 1;
    if (obj) { var pdx = obj.position.x - p.x, pdz = obj.position.z - p.z; cote0 = (pdx * Math.cos(cap) - pdz * Math.sin(cap)) >= 0 ? 1 : -1; }
    var meilleur = null;
    var angles = [0, 0.65, -0.65, 1.3, -1.3, 2.0, -2.0], echelles = [1, 0.75, 0.55];
    for (var ie = 0; ie < echelles.length; ie++) {
      var dist = dist0 * echelles[ie]; if (ie > 0 && dist < 2.6) continue;
      for (var ia = 0; ia < angles.length; ia++) {
        for (var is = 0; is < (obj ? 2 : 1); is++) {
          var side = is === 0 ? cote0 : -cote0, da = cap + angles[ia], dx = Math.sin(da), dz = Math.cos(da);
          var px_ = dz * side, pz_ = -dx * side;
          var cpx = p.x + px_ * gap, cpz = p.z + pz_ * gap, mx = p.x + px_ * gap / 2, mz = p.z + pz_ * gap / 2;
          var camx = mx + dx * dist, camz = mz + dz * dist;
          var sc = Math.abs(angles[ia]) * 0.1 + (is ? 0.05 : 0) + (1 - echelles[ie]) * 1.5;
          var obs = typeof obstaclesAutour === "function" ? obstaclesAutour(Math.min(camx, p.x, cpx) - 3, Math.min(camz, p.z, cpz) - 3, Math.max(camx, p.x, cpx) + 3, Math.max(camz, p.z, cpz) + 3) : [];
          for (var k = 0; k < obs.length; k++) {
            var o = obs[k];
            if (Math.hypot(camx - o.x, camz - o.z) < Math.max(o.r, o.cam || 0) + 0.4) sc += 50;
            // entre la caméra et les sujets (on s'arrête à 0,8 m d'eux : un arbre à leur côté ne gêne pas)
            if (segDist(o.x, o.z, camx, camz, p.x + dx * 0.8, p.z + dz * 0.8) < o.r + 0.3 && Math.hypot(o.x - p.x, o.z - p.z) > o.r + 0.5) sc += 30;
            if (obj && segDist(o.x, o.z, camx, camz, cpx + dx * 0.8, cpz + dz * 0.8) < o.r + 0.3 && Math.hypot(o.x - cpx, o.z - cpz) > o.r + 0.5) sc += 30;
            if (obj && Math.hypot(cpx - o.x, cpz - o.z) < o.r + 0.55) sc += 40;
          }
          if (obj) {
            try { if (!aquatique && monde.dansLEau(cpx, cpz)) sc += 40; } catch (e) { /* rien */ }
            if (Math.abs(sol(cpx, cpz) - sol(p.x, p.z)) > 1.2) sc += 5;
          }
          if (!meilleur || sc < meilleur.sc) meilleur = { sc: sc, cx: camx, cz: camz, mx: mx, mz: mz, cpx: cpx, cpz: cpz, dist: dist, dx: dx, dz: dz };
        }
      }
      if (meilleur && meilleur.sc < 5) break;
    }
    var hw = demi + 1.0;
    return { obj: obj, monte: monte, cam: new THREE.Vector3(meilleur.cx, 0, meilleur.cz), mid: new THREE.Vector3(meilleur.mx, 0, meilleur.mz),
      cp: new THREE.Vector3(meilleur.cpx, 0, meilleur.cpz), dist: meilleur.dist, Hs: Hs, hw: hw, sc: meilleur.sc };
  }
  function commencerPlan() {
    plan = etudier();
    // on cache les petits décors (herbe, fleurs) entre la caméra et eux
    if (typeof decorMasquer === "function") { try { decorMasquer({ ax: plan.cam.x, az: plan.cam.z, bx: plan.mid.x, bz: plan.mid.z, r: plan.hw }, joueur.position.x, joueur.position.z); } catch (e) { /* rien */ } }
    // les créatures sauvages qui passent devant sont cachées au moment du rendu
    if (!patche && typeof rendu !== "undefined" && rendu && rendu.render) {
      patche = true;
      var orig = rendu.render;
      rendu.render = function (sc, ca) { if (souvenir.actif && plan) cacherSauvages(); return orig.call(this, sc, ca); };
    }
  }
  function cacherSauvages() {
    if (typeof listeSauvages !== "function") return;
    var l = listeSauvages();
    for (var i = 0; i < l.length; i++) {
      var s = l[i]; if (!s.objet || s.objet.visible === false) continue;
      var x = s.objet.position.x, z = s.objet.position.z;
      if (segDist(x, z, plan.cam.x, plan.cam.z, plan.mid.x, plan.mid.z) < plan.hw + 1.3 || Math.hypot(x - plan.cam.x, z - plan.cam.z) < 4.5) {
        s.objet.visible = false; if (s.etiquette) s.etiquette.visible = false;
      }
    }
  }
  // la caméra de la photo souvenir : face au joueur, un peu en hauteur ; la créature se place à côté du joueur et regarde l'objectif
  function placerSouvenir(dt, snap) {
    if (!tmp) { tmp = new THREE.Vector3(); mid = new THREE.Vector3(); }
    if (!plan) commencerPlan();
    var p = joueur.position, o = plan.obj;
    var gj = o ? (sol(p.x, p.z) + sol(plan.cp.x, plan.cp.z)) / 2 : sol(p.x, p.z);
    var ly = gj + plan.Hs * 0.45;
    tmp.set(plan.cam.x, Math.max(ly + plan.dist * 0.2, sol(plan.cam.x, plan.cam.z) + 0.9), plan.cam.z);
    if (snap) camera.position.copy(tmp);
    else camera.position.lerp(tmp, Math.min(1, dt * 4));
    var gc = sol(camera.position.x, camera.position.z) + 0.7;
    if (camera.position.y < gc) camera.position.y = gc;
    camera.lookAt(plan.mid.x, ly, plan.mid.z);
    // le joueur se tourne vers l'objectif (sans changer son cap : tout revient après)
    joueur.visible = true;
    joueur.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    if (o) {
      o.visible = true;
      if (typeof CG !== "undefined") CG.assis = 0;   // pas de pose assise pendant la photo
      var ty = sol(plan.cp.x, plan.cp.z), d = Math.hypot(plan.cp.x - o.position.x, plan.cp.z - o.position.z);
      var tr = typeof performance !== "undefined" ? performance.now() / 1000 : 0;
      if (snap || d < 0.02) { o.position.set(plan.cp.x, ty, plan.cp.z); d = 0; }
      else { var nw = performance.now() / 1000, dr = Math.min(1, Math.max(dt || 0.016, nw - (plan.tr || nw))); plan.tr = nw;
        var kk = Math.min(1, dr * 3.5); o.position.x += (plan.cp.x - o.position.x) * kk; o.position.z += (plan.cp.z - o.position.z) * kk; o.position.y = sol(o.position.x, o.position.z); }
      if (d > 0.15) o.lookAt(plan.cp.x, o.position.y, plan.cp.z);
      else o.lookAt(camera.position.x, o.position.y, camera.position.z);
      if (typeof animerCompagnon === "function") { try { animerCompagnon(o, d > 0.15, tr); } catch (e) { /* rien */ } }
    }
  }
  function viseurCamera(dt) {
    // zoom doux (hors souvenir)
    var cible = souvenir.actif ? 1 : zoomVoulu;
    if (Math.abs(zoomAff - cible) > 0.002) zoomAff += (cible - zoomAff) * Math.min(1, (dt || 0.016) * 8);
    else zoomAff = cible;
    if (Math.abs(camera.zoom - zoomAff) > 0.0005) { camera.zoom = zoomAff; camera.updateProjectionMatrix(); }
    if (!souvenir.actif) return false;
    if (typeof etat === "undefined" || etat !== "pre") { annulerSouvenir(); return false; }
    var reste = (souvenir.fin - performance.now()) / 1000;
    if (souvenir.photo) {               // photo demandée : on garde la caméra 2 images (le temps du rendu et de la capture), puis on rend la main
      placerSouvenir(dt, true);
      if (++souvenir.cadre >= 3) {
        libere(); souvenir.actif = false; souvenir.photo = false; souvenir.pret = false; if (compte) compte.textContent = "";
        try { cameraPrete = false; } catch (e) { /* rien */ }
        dire("Photo souvenir prise ! Elle est dans ton album.", 3500);
      }
      return true;
    }
    placerSouvenir(dt, false);
    if (compte) compte.textContent = reste > 0 ? String(Math.ceil(reste)) : "";
    if (reste <= 0) { placerSouvenir(dt, true); terminerSouvenir(); }
    return true;
  }

  // ---------- touches, molette ----------
  window.addEventListener("keydown", function (e) {
    var cle = (e.key || "").toLowerCase();
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return;
    if (typeof etat === "undefined" || etat !== "pre") { if (ouvert) { ouvert = false; zoomVoulu = 1; if (racine) racine.classList.add("v_cache"); document.documentElement.classList.remove("v-ouvert"); } return; }
    var act = window.TOUCHES ? TOUCHES.action(cle) : null;
    if (ouvert) {
      if (cle === "escape") { e.preventDefault(); e.stopImmediatePropagation(); fermer(); return; }
      if (act === "photo" || cle === "enter") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) prendre(); return; }
      if (cle === "+" || cle === "=" || cle === "add") { e.preventDefault(); changerZoom(PAS); return; }
      if (cle === "-" || cle === "subtract" || cle === "_") { e.preventDefault(); changerZoom(-PAS); return; }
      if ((!act || act === "boussole") && cle === "g") { e.preventDefault(); basculerGrille(); return; }
      if (!act && cle === "t") { e.preventDefault(); lancerRetardateur(); return; }
      return;
    }
    // viseur fermé : touche photo gardée appuyée = ouverture ; appui court = photo comme avant (au relâchement)
    if (act === "photo") {
      e.stopImmediatePropagation();
      if (e.repeat || tenue.actif) { e.preventDefault(); return; }
      tenue.actif = true; tenue.ouvert = false;
      tenue.timer = setTimeout(function () { if (tenue.actif) { tenue.ouvert = true; ouvrir(); } }, ATTENTE_MAINTIEN);
    }
  }, true);
  window.addEventListener("keyup", function (e) {
    var cle = (e.key || "").toLowerCase();
    var act = window.TOUCHES ? TOUCHES.action(cle) : null;
    if (act !== "photo" || !tenue.actif) return;
    clearTimeout(tenue.timer); var etaitOuvert = tenue.ouvert; tenue.actif = false; tenue.ouvert = false;
    if (!etaitOuvert && typeof etat !== "undefined" && etat === "pre" && typeof photo === "function") photo();
  }, true);
  window.addEventListener("blur", function () { clearTimeout(tenue.timer); tenue.actif = false; tenue.ouvert = false; });
  window.addEventListener("wheel", function (e) {
    if (!ouvert || souvenir.actif) return;
    if (e.target && e.target.closest && e.target.closest("#v_barre")) { /* aussi sur la barre */ }
    e.preventDefault();
    changerZoom(e.deltaY < 0 ? PAS : -PAS);
  }, { passive: false });
  // pincer avec deux doigts (téléphone) : zoom doux
  var pince = null;
  window.addEventListener("touchmove", function (e) {
    if (!ouvert || souvenir.actif || !e.touches || e.touches.length !== 2) { pince = null; return; }
    var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    if (pince != null && Math.abs(d - pince) > 28) { changerZoom(d > pince ? PAS : -PAS); pince = d; }
    else if (pince == null) pince = d;
  }, { passive: true });
  window.addEventListener("touchend", function () { pince = null; }, { passive: true });
  setInterval(function () { if (ouvert && typeof etat !== "undefined" && etat !== "pre") { libere(); souvenir.actif = false; ouvert = false; zoomVoulu = 1; if (racine) racine.classList.add("v_cache"); if (compte) compte.textContent = ""; } }, 300);

  window.ouvrirViseur = ouvrir;
  window.fermerViseur = function () { libere(); souvenir.actif = false; souvenir.photo = false; if (compte) compte.textContent = ""; ouvert = false; zoomVoulu = 1; if (racine) racine.classList.add("v_cache"); majBoutons(); };
  window.viseurOuvert = function () { return ouvert; };
  window.viseurEtat = function () { return { ouvert: ouvert, zoom: Math.round(zoomVoulu * 100) / 100, zoomCamera: typeof camera !== "undefined" ? Math.round(camera.zoom * 100) / 100 : null, grille: grille, retardateur: souvenir.actif }; };
  window.viseurCamera = viseurCamera;
  window.viseurFige = function () { return souvenir.actif; };   // jeu.js : le joueur ne bouge pas pendant le retardateur
  window.viseurCompagnonPris = function () { return souvenir.actif && !!plan && !plan.monte; };   // jeu.js : la créature est placée par viseur.js
})();
