// personnage.js : le personnage du joueur (visage, bras, personnalisation) et l'écran « Ton personnage ».
// A-FAIRE section 18. Aucun choix « garçon / fille » : on choisit la teinte de peau, la coiffure, la couleur des cheveux,
// la casquette ou le chapeau (ou rien), la couleur de la coiffe et la couleur de la tenue.
//
// Léger : tout le corps (corps, tête, visage, cheveux, coiffe, jambes) est fusionné en UN seul maillage à couleurs par sommet,
// plus un maillage par bras (les bras balancent en marchant) : 3 appels de dessin au lieu de 6 avant. Un seul matériau partagé.
//
// Interface (utilisée par jeu.js, menu.js, generique.js) :
//   LOOK_DEFAUT, lookValide(l)        apparence enregistrée dans partie.look (nombres : indices dans les listes ci-dessous)
//   creerPersonnage(couleurs)         Group {peau, cheveux, tenue, coiffeCouleur : couleurs ; coiffure, coiffe : textes}
//   couleursDeLook(look)              look -> couleurs
//   appliquerLook(groupe, look)       habille (ou rhabille) un groupe, sans en faire de nouveau
//   animerPersonnage(groupe, marche, dt)   balancement des bras
//   poserAccroupi(groupe, accroupi, dt, direct)   pose accroupie (corps plus bas, jambes pliées)
//   portraitPersonnage(look, taille)  petite image (data URL) ou null
//   ouvrirEcranPersonnage({ titre, look, valider, retour, surValide, surRetour })   l'écran « Ton personnage »
//   ouvrirMonPersonnage()             depuis le menu : change partie.look, sauvegarde
"use strict";

(function () {
  var PEAUX = [0xfbe0c8, 0xf2c9a0, 0xe0a878, 0xc68642, 0xa5673f, 0x8d5524, 0x6b4226, 0x4a2f1c];
  var COIFFURES = [["courte", "Courte"], ["longue", "Longue"], ["bouclee", "Bouclée"], ["nattes", "Nattes"], ["chignon", "Chignon"], ["aucun", "Sans cheveux"]];
  var CHEVEUX = [[0x2a2018, "Noir"], [0x5a3820, "Brun"], [0x8a5a30, "Châtain"], [0xe0c068, "Blond"], [0xc0502a, "Roux"], [0x9a9aa0, "Gris"], [0xe88aae, "Rose"], [0x4a7ad0, "Bleu"]];
  var COIFFES = [["casquette", "Casquette"], ["chapeau", "Chapeau"], ["rien", "Rien"]];
  var TENUES = [[0x3a6fd8, "Bleu"], [0xd8443a, "Rouge"], [0x3a9a4a, "Vert"], [0xe8c040, "Jaune"], [0x8a5ac8, "Violet"], [0xe8802a, "Orange"], [0xe878a8, "Rose"], [0x30b0b0, "Turquoise"]];
  // apparence d'avant cette mise à jour : peau claire, pas de cheveux visibles, casquette rouge, tenue bleue
  var BAS = [["pantalon", "Pantalon"], ["short", "Short"], ["salopette", "Salopette"], ["robe", "Robe"], ["jupe", "Jupe"]];   // proposés à tout le monde
  var BAS_COULEURS = [[0x2a3a6a, "Marine"], [0x3a3a4a, "Gris foncé"], [0x6a4a2a, "Brun"], [0x2a6a3a, "Vert foncé"], [0x7a2a3a, "Bordeaux"], [0x5a3a8a, "Violet foncé"], [0xd8c8a0, "Beige"], [0xf0f0f0, "Blanc"]];
  // (anciennes sauvegardes : pantalon gris foncé, comme les jambes d'avant)
  var LOOK_DEFAUT = { peau: 1, coiffure: 5, cheveux: 1, coiffe: 0, couleurCoiffe: 1, tenue: 0, bas: 0, couleurBas: 1 };
  var BORNES = { peau: PEAUX.length, coiffure: COIFFURES.length, cheveux: CHEVEUX.length, coiffe: COIFFES.length, couleurCoiffe: TENUES.length, tenue: TENUES.length, bas: BAS.length, couleurBas: BAS_COULEURS.length };

  function lookValide(l) {
    var r = {};
    for (var k in BORNES) {
      var v = l && typeof l === "object" ? Math.floor(Number(l[k])) : NaN;
      r[k] = isFinite(v) && v >= 0 && v < BORNES[k] ? v : LOOK_DEFAUT[k];
    }
    return r;
  }
  function couleursDeLook(look) {
    var l = lookValide(look);
    return { peau: PEAUX[l.peau], coiffure: COIFFURES[l.coiffure][0], cheveux: CHEVEUX[l.cheveux][0], coiffe: COIFFES[l.coiffe][0], coiffeCouleur: TENUES[l.couleurCoiffe][0], tenue: TENUES[l.tenue][0], bas: BAS[l.bas][0], basCouleur: BAS_COULEURS[l.couleurBas][0] };
  }

  // ---------- fusion de petites formes en un seul maillage (couleur par sommet) ----------
  var MAT = null;
  function materiel() { return MAT || (MAT = new THREE.MeshLambertMaterial({ vertexColors: true })); }
  var tmpE = null;
  function M(x, y, z, rx, ry, rz, sx, sy, sz) {
    if (!tmpE) tmpE = new THREE.Euler();
    tmpE.set(rx || 0, ry || 0, rz || 0);
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(tmpE), new THREE.Vector3(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz));
  }
  function fusionner(parts) {
    var pos = [], nor = [], col = [], idx = [], nv = 0, c = new THREE.Color();
    parts.forEach(function (p) {
      var g = p.g.clone(); g.applyMatrix4(p.m);
      var P = g.attributes.position, N = g.attributes.normal;
      c.set(p.c);
      for (var i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b);
      }
      if (g.index) for (var j = 0; j < g.index.count; j++) idx.push(g.index.getX(j) + nv);
      nv += P.count; g.dispose();
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    return geo;
  }
  function maillage(geo) {
    var m = new THREE.Mesh(geo, materiel());
    m.castShadow = true; m.receiveShadow = true; m.userData.perso = true;
    return m;
  }

  // ---------- le personnage ----------
  function creerPersonnage(co) {
    var T = co.tenue, S = co.peau, H = co.cheveux, C = co.coiffeCouleur, sans = co.coiffe === "rien";
    var sph = function (r, w, h, a, b, c, d) { return new THREE.SphereGeometry(r, w || 10, h || 8, a, b, c, d); };
    var parts = [];
    var ajoute = function (g, c, x, y, z, rx, ry, rz, sx, sy, sz) { parts.push({ g: g, c: c, m: M(x, y, z, rx, ry, rz, sx, sy, sz) }); };
    // corps : torse court et arrondi (haut), bas (pantalon, short, salopette, robe, jupe), tête
    var B = co.basCouleur != null ? co.basCouleur : 0x3a3a4a, bas = co.bas || "pantalon", blanc = 0xf4f0e8, ceinture = 0x4a3a30;
    var robe = bas === "robe";
    ajoute(new THREE.CylinderGeometry(0.34, 0.37, 0.46, 12), T, 0, 1.12, 0);                      // torse
    ajoute(sph(0.34, 12, 8), T, 0, 1.33, 0, 0, 0, 0, 1.05, 0.62, 0.92);                          // épaules arrondies
    ajoute(sph(0.37, 12, 8), T, 0, 0.9, 0, 0, 0, 0, 1, 0.5, 0.92);                              // bas du torse arrondi
    if (bas === "pantalon" || bas === "short" || bas === "salopette") {
      ajoute(new THREE.CylinderGeometry(0.355, 0.35, 0.3, 12), B, 0, 0.79, 0);                      // hanches
      ajoute(sph(0.35, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), B, 0, 0.64, 0, 0, 0, 0, 1, 0.4, 0.9);
      if (bas !== "salopette") ajoute(new THREE.CylinderGeometry(0.365, 0.365, 0.06, 12), ceinture, 0, 0.94, 0);
      else {
        ajoute(new THREE.BoxGeometry(0.34, 0.28, 0.05), B, 0, 1.08, 0.345, -0.05);                    // bavette
        [-1, 1].forEach(function (s2) { ajoute(new THREE.BoxGeometry(0.07, 0.3, 0.05), B, s2 * 0.15, 1.22, 0.3, -0.3); ajoute(sph(0.035, 6, 5), 0xe8c040, s2 * 0.15, 1.12, 0.37); });   // bretelles + boutons
      }
    } else if (robe) {
      ajoute(new THREE.CylinderGeometry(0.37, 0.62, 0.52, 14), T, 0, 0.82, 0);                      // robe qui s'évase
      ajoute(new THREE.CylinderGeometry(0.625, 0.635, 0.07, 14), B, 0, 0.58, 0);                    // bord de la robe
      ajoute(new THREE.CylinderGeometry(0.385, 0.385, 0.07, 12), B, 0, 1.0, 0);                     // ceinture
    } else {   // jupe
      ajoute(new THREE.CylinderGeometry(0.38, 0.56, 0.32, 14), B, 0, 0.8, 0);
      ajoute(new THREE.CylinderGeometry(0.385, 0.385, 0.06, 12), ceinture, 0, 0.97, 0);
    }
    ajoute(sph(0.36, 14, 10), S, 0, 1.8, 0);
    // visage : le personnage regarde vers +z (l'avant de la marche)
    [-1, 1].forEach(function (s) {
      ajoute(sph(0.045, 8, 6), 0x2a2a35, s * 0.12, 1.81, 0.335, 0, 0, 0, 1, 1.25, 1);       // yeux ronds
      ajoute(sph(0.05, 8, 6), 0xe87a7a, s * 0.21, 1.73, 0.285, 0, 0, 0, 1, 0.7, 0.4);        // joues roses
    });
    ajoute(new THREE.TorusGeometry(0.075, 0.017, 6, 10, Math.PI), 0x8a3a3a, 0, 1.745, 0.345, 0, 0, Math.PI);   // petit sourire
    // cheveux : une calotte inclinée vers l'arrière (la ligne des cheveux est haute devant, le visage reste dégagé)
    var h = co.coiffure, avec = co.coiffe !== "rien";
    var calotte = function (th, r) { ajoute(sph(r || 0.395, 14, 8, 0, Math.PI * 2, 0, th), H, 0, 1.8, -0.01, -0.45); };
    if (h === "courte") calotte(1.5);
    else if (h === "longue") {
      calotte(1.5);
      ajoute(sph(0.4, 12, 10), H, 0, 1.5, -0.2, 0, 0, 0, 1.0, 1.35, 0.6);                      // masse qui tombe dans le dos
      [-1, 1].forEach(function (s) { ajoute(sph(0.15, 10, 8), H, s * 0.43, 1.58, 0.0, 0, 0, 0, 0.8, 2.3, 1.0); });   // mèches de chaque côté du visage, sur les épaules
    } else if (h === "bouclee") {
      calotte(1.05);
      [[0, 1], [0.6, 6], [1.05, 9], [1.3, 11], [1.55, 11]].forEach(function (q) {
        if (avec && q[0] < 1.2) return;                 // sous la casquette ou le chapeau : seulement les boucles du bas
        for (var i = 0; i < q[1]; i++) {
          var ph = q[1] === 1 ? 0 : (i / q[1]) * Math.PI * 2 + q[0], R = 0.415;
          var x = Math.sin(q[0]) * Math.sin(ph) * R, y = 1.8 + Math.cos(q[0]) * R, z = Math.sin(q[0]) * Math.cos(ph) * R - 0.01;
          if (z > 0.12 && y < 2.02) continue;           // jamais devant le visage
          ajoute(sph(0.14, 8, 6), H, x, y, z);
        }
      });
    } else if (h === "nattes") {
      calotte(1.5);
      [-1, 1].forEach(function (s) {
        ajoute(sph(0.1, 8, 6), H, s * 0.37, 1.7, 0.0);
        [[1.56, 0.105], [1.4, 0.1], [1.25, 0.092], [1.11, 0.082]].forEach(function (q, i) { ajoute(sph(q[1], 8, 6), H, s * (0.405 + i * 0.012), q[0], 0.04, 0, 0, 0, 1, 1.15, 1); });
        ajoute(sph(0.062, 6, 5), 0xe8506e, s * 0.45, 1.03, 0.04);   // petit ruban
      });
    } else if (h === "chignon") {
      calotte(1.5);
      if (co.coiffe === "casquette") ajoute(sph(0.18, 10, 8), H, 0, 2.3, -0.27);   // sort au-dessus de la casquette
      else if (avec) ajoute(sph(0.19, 10, 8), H, 0, 2.2, -0.55);   // chignon posé sur le bord du chapeau, derrière la calotte : il se voit
      else { ajoute(sph(0.2, 10, 8), H, 0, 2.14, -0.2); }
    }
    // coiffe
    if (co.coiffe === "casquette") {
      ajoute(sph(0.43, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), C, 0, 1.87, -0.02, -0.2);
      ajoute(new THREE.BoxGeometry(0.5, 0.05, 0.3), C, 0, 1.9, 0.43, 0.12);
    } else if (co.coiffe === "chapeau") {
      ajoute(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 18), C, 0, 1.95, 0);
      ajoute(new THREE.CylinderGeometry(0.34, 0.41, 0.3, 14), C, 0, 2.09, -0.01);
      ajoute(new THREE.CylinderGeometry(0.415, 0.415, 0.06, 14), 0x5a4030, 0, 1.99, -0.01);
    }
    var g = new THREE.Group();
    g.add(maillage(fusionner(parts)));
    // bras : un maillage chacun, qui pivote à l'épaule
    var brasGeo = fusionner([{ g: new THREE.CylinderGeometry(0.09, 0.08, 0.5, 7), c: T, m: M(0, -0.25, 0) }, { g: sph(0.1, 7, 6), c: S, m: M(0, -0.54, 0) }]);
    var bras = [-1, 1].map(function (s) {
      var piv = new THREE.Group(); piv.position.set(s * 0.46, 1.34, 0); piv.rotation.z = s * 0.1; piv.userData.perso = true; piv.userData.geoBras = true;
      var m = new THREE.Mesh(brasGeo, materiel()); m.castShadow = true; m.userData.perso = true; piv.add(m); g.add(piv); return piv;
    });
    // jambes : un maillage chacun, qui pivote à la hanche (balancement opposé aux bras)
    var bottes = [{ g: sph(0.13, 8, 6), c: blanc, m: M(0, -0.57, 0.05, 0, 0, 0, 1, 0.6, 1.45) }];
    var jp = [];
    if (bas === "short") { jp.push({ g: new THREE.CylinderGeometry(0.15, 0.145, 0.26, 8), c: B, m: M(0, -0.13, 0) }, { g: new THREE.CylinderGeometry(0.095, 0.09, 0.34, 7), c: S, m: M(0, -0.43, 0) }, { g: new THREE.CylinderGeometry(0.1, 0.1, 0.1, 7), c: blanc, m: M(0, -0.5, 0) }); }
    else if (robe || bas === "jupe") { jp.push({ g: new THREE.CylinderGeometry(0.09, 0.085, 0.5, 7), c: S, m: M(0, -0.25, 0) }, { g: new THREE.CylinderGeometry(0.102, 0.102, 0.14, 7), c: blanc, m: M(0, -0.48, 0) }); }
    else jp.push({ g: new THREE.CylinderGeometry(0.145, 0.13, 0.52, 8), c: B, m: M(0, -0.26, 0) });
    var jambeGeo = fusionner(jp.concat(bottes));
    var jambes = [-1, 1].map(function (s) {
      var piv = new THREE.Group(); piv.position.set(s * 0.17, 0.66, 0); piv.userData.perso = true; piv.userData.geoBras = true;
      var m = new THREE.Mesh(jambeGeo, materiel()); m.castShadow = true; m.userData.perso = true; piv.add(m); g.add(piv); return piv;
    });
    g.userData.bras = bras; g.userData.jambes = jambes; g.userData.amp = 0;
    return g;
  }
  function liberer(o) {
    if (o.isMesh && o.geometry) { try { o.geometry.dispose(); } catch (e) { /* rien */ } }
    for (var i = 0; i < o.children.length; i++) liberer(o.children[i]);
  }
  function appliquerLook(groupe, look) {
    groupe.children.slice().forEach(function (c) {
      if (c.userData && c.userData.perso) { groupe.remove(c); liberer(c); }
    });
    var n = creerPersonnage(couleursDeLook(look));
    while (n.children.length) groupe.add(n.children[0]);
    groupe.userData.bras = n.userData.bras; groupe.userData.jambes = n.userData.jambes; groupe.userData.amp = 0;
  }
  function animerPersonnage(g, marche, dt) {
    var u = g && g.userData; if (!u || !u.bras) return;
    var cible = marche ? 1 : 0, k = Math.min(1, (dt || 0.016) * 10);
    u.amp += (cible - u.amp) * k;
    if (u.amp < 0.01 && !marche) { if (u.bras[0].rotation.x !== 0) { u.bras[0].rotation.x = 0; u.bras[1].rotation.x = 0; u.jambes[0].rotation.x = 0; u.jambes[1].rotation.x = 0; } return; }
    var s = Math.sin(performance.now() / 90) * 0.7 * u.amp;
    u.bras[0].rotation.x = s; u.bras[1].rotation.x = -s;
    if (u.jambes) { u.jambes[0].rotation.x = -s * 0.85; u.jambes[1].rotation.x = s * 0.85; }   // jambes : à l'opposé des bras de leur côté
  }

  // Pose accroupie (Codeur 93) : bas 0 à 1 ; le corps descend de 0,3 m, les jambes se plient vers l'avant, les bras se posent sur les genoux.
  // Sans « Réduire les mouvements » la pose se fait en douceur (environ 0,25 s) ; avec, elle est immédiate. Appeler après animerPersonnage.
  function poserAccroupi(g, accroupi, dt, direct) {
    var u = g && g.userData; if (!u || !u.bras || !u.jambes) return;
    var cible = accroupi ? 1 : 0, b = u.bas || 0;
    if (b === cible) return;
    b = direct ? cible : b + (cible - b) * Math.min(1, (dt || 0.016) * 12);
    if (Math.abs(b - cible) < 0.01) b = cible;
    u.bas = b;
    g.children.forEach(function (c) {
      if (!c.userData || !c.userData.perso) return;
      if (c.userData.y0 == null) c.userData.y0 = c.position.y;
      c.position.y = c.userData.y0 - 0.3 * b;
    });
    if (b > 0) { u.jambes[0].rotation.x = u.jambes[1].rotation.x = -1.0 * b; u.bras[0].rotation.x = u.bras[1].rotation.x = -0.6 * b; }
    else { u.jambes[0].rotation.x = u.jambes[1].rotation.x = 0; u.bras[0].rotation.x = u.bras[1].rotation.x = 0; }
  }

  // ---------- image du personnage (petit rendu à part, libéré aussitôt) ----------
  function mettreScene(g) {
    var sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffffff, 0x667766, 1.0));
    var d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(3, 5, 4); sc.add(d);
    sc.add(g);
    var cam = new THREE.PerspectiveCamera(30, 0.8, 0.1, 50); cam.position.set(0, 1.4, 5.3); cam.lookAt(0, 1.22, 0);
    return { sc: sc, cam: cam };
  }
  function portraitPersonnage(look, taille) {
    var r = null;
    try {
      if (typeof THREE === "undefined") return null;
      var w = taille || 160, h = Math.round(w * 1.25);
      var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
      r.setSize(w, h, false); r.setClearColor(0x000000, 0);
      var g = creerPersonnage(couleursDeLook(look)); g.rotation.y = 0.25;
      var s = mettreScene(g); s.cam.aspect = w / h; s.cam.updateProjectionMatrix();
      r.render(s.sc, s.cam);
      var url = cv.toDataURL("image/png");
      liberer(g);
      return url;
    } catch (e) { return null; }
    finally { if (r) { try { r.dispose(); r.forceContextLoss(); } catch (e2) { /* rien */ } } }
  }

  // ---------- l'écran « Ton personnage » ----------
  var ouvert = null;
  function tailleTexte() { var c = document.documentElement.classList; return c.contains("ts-2") ? 1.4 : c.contains("ts-1") ? 1.2 : 1; }
  function css() {
    if (document.getElementById("pj_css")) return;
    var s = document.createElement("style"); s.id = "pj_css";
    s.textContent =
      "#pj_fond{position:fixed;inset:0;z-index:47;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:10px}" +
      "#pj_boite{background:#fff;color:#1d2b1f;border-radius:16px;padding:16px;max-width:820px;width:100%;max-height:100%;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35);font-family:inherit}" +
      "#pj_boite h1{margin:0 0 8px;font-size:1.5em}" +
      "#pj_corps{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}" +
      "#pj_apercu{flex:0 0 auto;width:220px;max-width:100%;margin:0 auto;text-align:center}" +
      "#pj_apercu canvas{width:220px;height:275px;max-width:100%;border-radius:14px;background:linear-gradient(#cfe8f6,#e9f3d8);touch-action:pan-y;cursor:grab}#pj_dos{margin-top:6px}" +
      "#pj_choix{flex:1 1 280px;min-width:0}" +
      ".pj_rang{margin:0 0 10px}.pj_rang b{display:block;margin-bottom:4px}" +
      ".pj_l{display:flex;flex-wrap:wrap;gap:6px}" +
      ".pj_b{font:inherit;min-height:44px;padding:6px 12px;border:3px solid #cfd8cf;border-radius:12px;background:#f4f6f1;color:inherit;cursor:pointer}" +
      ".pj_b.on{border-color:#2f7a2b;background:#e2f3df;font-weight:700}" +
      ".pj_p{width:44px;height:44px;padding:0;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #9aa59a;cursor:pointer}" +
      ".pj_p.on{box-shadow:0 0 0 4px #2f7a2b;border-color:#fff}" +
      ".pj_b:focus-visible,.pj_p:focus-visible{outline:3px solid #e2b23a;outline-offset:2px}" +
      "#pj_actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}" +
      ".pj_v{background:#2f7a2b;color:#fff;border-color:#2f7a2b;font-weight:700}" +
      "@media (max-width:520px){#pj_boite{padding:12px}#pj_apercu canvas{width:160px;height:200px}#pj_apercu{width:160px}}";
    document.head.appendChild(s);
  }
  function el(t, a, h) { var e = document.createElement(t); if (a) for (var k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e; }
  function hex(c) { return "#" + ("000000" + c.toString(16)).slice(-6); }
  function fermerEcran() {
    if (!ouvert) return;
    var o = ouvert; ouvert = null;
    cancelAnimationFrame(o.raf); window.removeEventListener("keydown", o.touche, true); window.removeEventListener("keyup", o.toucheHaut, true);
    try { liberer(o.perso); o.rendu.dispose(); o.rendu.forceContextLoss(); } catch (e) { /* rien */ }
    o.fond.remove();
  }
  function ouvrirEcranPersonnage(opt) {
    opt = opt || {};
    if (ouvert) return;
    css();
    var look = lookValide(opt.look), taille = tailleTexte();
    var fond = el("div", { id: "pj_fond" }), boite = el("div", { id: "pj_boite", role: "dialog", "aria-label": "Ton personnage" });
    boite.style.fontSize = Math.round(16 * taille) + "px";
    fond.appendChild(boite); document.body.appendChild(fond);
    boite.appendChild(el("h1", null, opt.titre || "Ton personnage"));
    var corps = el("div", { id: "pj_corps" }); boite.appendChild(corps);
    var ap = el("div", { id: "pj_apercu" }), cv = el("canvas", { "aria-label": "Aperçu de ton personnage, de face ; on peut le tourner" });
    ap.appendChild(cv); corps.appendChild(ap);
    var bDos = el("button", { type: "button", "class": "pj_b", id: "pj_dos" }, "De dos"); ap.appendChild(bDos);
    var ch = el("div", { id: "pj_choix" }); corps.appendChild(ch);
    var E = { fond: fond, perso: null, raf: 0, rendu: null };
    try {
      E.rendu = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      E.rendu.setPixelRatio(1); E.rendu.setSize(220, 275, false); E.rendu.setClearColor(0x000000, 0);
    } catch (e) { E.rendu = null; }
    var sc = null;
    function refaire() {
      if (!E.rendu) return;
      E.mode = "osc"; E.t = 0; E.main = false; bDos.textContent = "De dos";   // à chaque changement : de face, qui se balance doucement
      if (E.perso) { sc.sc.remove(E.perso); liberer(E.perso); }
      E.perso = creerPersonnage(couleursDeLook(look)); E.perso.rotation.y = 0;
      try { var ech = window.ECHOPPE && window.ECHOPPE.echarpePortee && window.ECHOPPE.echarpePortee(); if (ech) E.perso.add(ech); } catch (e3) { /* rien */ }   // Codeur 367 : l'écharpe portée se voit dans l'aperçu
      if (!sc) { sc = mettreScene(E.perso); sc.cam.aspect = 0.8; sc.cam.updateProjectionMatrix(); } else sc.sc.add(E.perso);
    }
    bDos.addEventListener("click", function () {
      if (E.mode === "dos") { E.mode = "osc"; E.t = 0; bDos.textContent = "De dos"; }
      else { E.mode = "dos"; E.t = 0; bDos.textContent = "De face"; }
      E.main = false;
    });
    var glisse = null;
    cv.addEventListener("pointerdown", function (e) { glisse = { x: e.clientX, a: E.perso ? E.perso.rotation.y : 0 }; E.main = true; try { cv.setPointerCapture(e.pointerId); } catch (e2) { /* rien */ } });
    cv.addEventListener("pointermove", function (e) { if (glisse && E.perso) E.perso.rotation.y = glisse.a + (e.clientX - glisse.x) * 0.012; });
    var lache = function () { glisse = null; };
    cv.addEventListener("pointerup", lache); cv.addEventListener("pointercancel", lache);
    var boutons = [];
    function rang(titre, cle, liste, genre) {
      var r = el("div", { "class": "pj_rang" }); r.appendChild(el("b", null, titre));
      var l = el("div", { "class": "pj_l", role: "group", "aria-label": titre }); r.appendChild(l);
      liste.forEach(function (x, i) {
        var b;
        if (genre === "couleur") {
          var c = typeof x === "number" ? x : x[0], nom = typeof x === "number" ? "Teinte " + (i + 1) + " sur " + liste.length : x[1];
          b = el("button", { type: "button", "class": "pj_p", title: nom, "aria-label": nom }); b.style.background = hex(c);
        } else b = el("button", { type: "button", "class": "pj_b" }, x[1]);
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () { look[cle] = i; majBoutons(); refaire(); });
        l.appendChild(b); boutons.push({ b: b, cle: cle, i: i });
      });
      ch.appendChild(r); return r;
    }
    rang("Teinte de peau", "peau", PEAUX, "couleur");
    rang("Coiffure", "coiffure", COIFFURES, "texte");
    var rCheveux = rang("Couleur des cheveux", "cheveux", CHEVEUX, "couleur");
    rang("Casquette ou chapeau", "coiffe", COIFFES, "texte");
    var rCoiffe = rang("Couleur de la casquette ou du chapeau", "couleurCoiffe", TENUES, "couleur");
    rang("Couleur du haut", "tenue", TENUES, "couleur");
    rang("Haut et bas", "bas", BAS, "texte");
    rang("Couleur du bas", "couleurBas", BAS_COULEURS, "couleur");
    function majBoutons() {
      boutons.forEach(function (x) { var on = look[x.cle] === x.i; x.b.classList.toggle("on", on); x.b.setAttribute("aria-pressed", on ? "true" : "false"); });
      rCheveux.style.display = look.coiffure === 5 ? "none" : "";
      rCoiffe.style.display = look.coiffe === 2 ? "none" : "";
    }
    var act = el("div", { id: "pj_actions" }); boite.appendChild(act);
    function bouton(t, f, c) { var b = el("button", { type: "button", "class": "pj_b " + (c || "") }, t); b.addEventListener("click", f); act.appendChild(b); return b; }
    var valider = bouton(opt.valider || "C'est moi !", function () { var l = lookValide(look); fermerEcran(); if (opt.surValide) opt.surValide(l); }, "pj_v");
    bouton("Au hasard", function () {
      var a = function (n) { return Math.floor(Math.random() * n); };
      look = { peau: a(8), coiffure: a(6), cheveux: a(8), coiffe: a(3), couleurCoiffe: a(8), tenue: a(8), bas: a(5), couleurBas: a(8) };
      majBoutons(); refaire();
    });
    var retour = function () { fermerEcran(); if (opt.surRetour) opt.surRetour(); };
    bouton(opt.retour || "Retour", retour);
    majBoutons(); refaire();
    E.touche = function (e) {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); retour(); }
    };
    E.toucheHaut = function (e) { e.stopPropagation(); };
    window.addEventListener("keydown", E.touche, true); window.addEventListener("keyup", E.toucheHaut, true);
    ouvert = E;
    var dernier = performance.now();
    (function tour() {
      if (ouvert !== E) return;
      var t = performance.now(), dt = Math.min(0.1, (t - dernier) / 1000); dernier = t;
      if (E.perso && E.rendu && !document.hidden) {
        if (!glisse) {
          E.t += dt;
          if (E.main) { /* tourné à la main : reste là jusqu'au bouton ou à un changement */ }
          else {
            var cible = E.mode === "dos" ? Math.PI + 0.45 * Math.sin(E.t * 1.1) : 0.7 * Math.sin(E.t * 1.1);   // ±40° environ
            var r0 = E.perso.rotation.y, tours = Math.round(r0 / (2 * Math.PI)); r0 -= tours * 2 * Math.PI;
            if (E.mode === "osc" && r0 > Math.PI) r0 -= 2 * Math.PI;
            E.perso.rotation.y = r0 + (cible - r0) * Math.min(1, dt * 6);
          }
        }
        animerPersonnage(E.perso, true, dt);
        E.rendu.render(sc.sc, sc.cam);
      }
      E.raf = requestAnimationFrame(tour);
    })();
    try { valider.focus({ preventScroll: true }); } catch (e) { /* rien */ }
  }

  // depuis le menu : « Mon personnage »
  function ouvrirMonPersonnage() {
    if (typeof partie === "undefined" || !partie) return;
    var avant = typeof etat === "undefined" ? null : etat;
    try { if (avant === "pre") etat = "perso"; } catch (e) { /* rien */ }
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    var fin = function () { try { if (etat === "perso") etat = avant; } catch (e) { /* rien */ } };
    ouvrirEcranPersonnage({
      titre: "Mon personnage", valider: "Terminé", retour: "Retour", look: partie.look,
      surValide: function (l) {
        partie.look = l;
        try { appliquerLook(joueur, l); } catch (e) { console.error(e); }
        try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
        try { if (typeof messageTemporaire === "function") messageTemporaire("Voilà ton nouveau look !"); } catch (e) { /* rien */ }
        fin();
      },
      surRetour: fin
    });
  }

  window.LOOK_DEFAUT = LOOK_DEFAUT; window.lookValide = lookValide; window.creerPersonnage = creerPersonnage; window.couleursDeLook = couleursDeLook;
  window.appliquerLook = appliquerLook; window.animerPersonnage = animerPersonnage; window.poserAccroupi = poserAccroupi; window.portraitPersonnage = portraitPersonnage;
  window.ouvrirEcranPersonnage = ouvrirEcranPersonnage; window.ouvrirMonPersonnage = ouvrirMonPersonnage; window.fermerEcranPersonnage = fermerEcran;
  window.persoOuvert = function () { return !!ouvert; };
})();
