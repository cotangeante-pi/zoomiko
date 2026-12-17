// arene-carte.js : les CARTES de l'arène (Codeur 261, phase C). La clairière, la plage aux galets, le sous-bois d'automne (Codeur 266).
// Une carte = des données + une fonction construire(THREE, scene) qui bâtit le décor (peu d'objets : tout est en InstancedMesh)
// et renvoie les repères dont arene.js a besoin. Rien de 3D n'est créé tant que construire() n'est pas appelée.
//
//   ARENE_CARTES.clairiere.construire(THREE, parent) -> {
//     groupe,                       le décor (à retirer de la scène avec parent.remove(groupe))
//     obstacles: [{x, z, r}],       rochers et arbres : cercles pleins (personne ne passe, les projectiles s'arrêtent)
//     buissons: [{x, z, r}],        on s'y cache (invisible de loin) ; on peut y marcher
//     depart: { 0: [[x, z], ...], 1: [[x, z], ...] }   les 3 places de chaque équipe (0 = joueur, à gauche ; 1 = adversaires, à droite)
//     dedans(x, z, marge) -> vrai/faux      dans le terrain (bords arrondis nets)
//     ramener(p, marge)                     remet p = {x, z} dans le terrain (en glissant sur le bord)
//     hauts: [{x, z, rv, mats, op}]   (facultatif) gros décors qui deviennent transparents devant une créature (arene.js)
//     demi: { a, b }                        demi-largeur et demi-hauteur du terrain
//     liberer()                             libère textures et géométries de la carte
//   }
// Codeur 311 : 6 cartes (clairiere, plage, sousbois, village, carriere, jardin) ; decor() = murets, planches, barrieres, murs de neige, caisses, troncs,
// rochers plats, charrettes, wagonnets... Un mur droit = une rangee serree de petits cercles invisibles dans obstacles (arene.js ne connait que des cercles).
// Pour la phase D (cartes 2 et 3) : ajouter ARENE_CARTES.<id> = { nom, texte, construire } sur le même modèle.
// Les cartes sont symétriques par rotation d'un demi-tour (x, z) -> (-x, -z) : aucune équipe n'est avantagée.
"use strict";

const ARENE_CARTES = {};

(function () {
  const A = 32, B = 21, P = 4;   // terrain = « super-ellipse » : |x/A|^4 + |z/B|^4 <= 1 (bords arrondis, nets)

  // petit hasard répétable : la carte est toujours la même
  function graine(n) { let s = n >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function valeur(x, z, a, b) { return Math.pow(Math.abs(x / a), P) + Math.pow(Math.abs(z / b), P); }
  function dedans(x, z, marge) { const m = marge || 0; return valeur(x, z, A - m, B - m) <= 1; }
  function ramener(p, marge) {
    const m = marge || 0, a = A - m, b = B - m, v = valeur(p.x, p.z, a, b);
    if (v > 1) { const k = 1 / Math.pow(v, 1 / P) * 0.999; p.x *= k; p.z *= k; return true; }
    return false;
  }
  // un point du bord, par l'angle t (rayon d'une super-ellipse), échelle k
  function pointBord(t, k, ea, eb) {
    const c = Math.cos(t), s = Math.sin(t), n = 2 / P;
    const x = Math.sign(c) * Math.pow(Math.abs(c), n) * (A + ea) * k, z = Math.sign(s) * Math.pow(Math.abs(s), n) * (B + eb) * k;
    return [x, z];
  }

  ARENE_CARTES.clairiere = {
    id: "clairiere",
    nom: "La clairière",
    texte: "Une clairière entourée d'arbres : des rochers au milieu, des buissons pour se cacher.",
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const R = graine(261);
      const groupe = new THREE.Group();
      parent.add(groupe);
      const libres = [];   // ce qu'il faudra libérer
      const garder = o => { libres.push(o); return o; };

      // ----- les données de la carte (symétriques par demi-tour) -----
      const rochers = [], buissons = [], arbres = [];
      function paire(liste, x, z, r) { liste.push({ x, z, r }); liste.push({ x: -x, z: -z, r }); }
      liste0();
      function liste0() {
        rochers.push({ x: 0, z: 0, r: 2.7 });                    // le gros rocher du centre
        paire(rochers, -7, 8.5, 1.8); paire(rochers, -14, -9.5, 2.1); paire(rochers, 7.5, 14.5, 1.5);
        paire(buissons, -14, 2.5, 3.4); paire(buissons, 0, -12.5, 4.0); paire(buissons, -21, -13, 3.0); paire(buissons, -8, 14.5, 3.1);
        paire(buissons, -12.5, 10.5, 2.4); paire(buissons, -7, -1.5, 2.2);   // Codeur 311 : deux touffes de plus
        paire(arbres, -18, 10.5, 0.9); paire(arbres, -3.5, -5, 0.8); paire(arbres, 11, 6.5, 0.85);
      }
      const obstacles = rochers.concat(arbres.map(a => ({ x: a.x, z: a.z, r: a.r })));

      // ----- le sol : une grande image peinte (clairière claire, sous-bois sombre autour, sentier, taches de terre) -----
      const LX = 128, LZ = 88, W = 1024, H = 704;
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const g = cv.getContext("2d");
      const px = x => (x + LX / 2) / LX * W, pz = z => (z + LZ / 2) / LZ * H, ech = W / LX;
      g.fillStyle = "#2f5a2c"; g.fillRect(0, 0, W, H);                       // sous-bois
      for (let i = 0; i < 260; i++) {                                         // taches du sous-bois
        const x = R() * W, y = R() * H, r = 18 + R() * 50;
        const d = g.createRadialGradient(x, y, 0, x, y, r); const c = R() < 0.5 ? "30,70,32" : "58,92,40";
        d.addColorStop(0, "rgba(" + c + ",0.35)"); d.addColorStop(1, "rgba(" + c + ",0)"); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      function tracerBord(k, marge) {
        g.beginPath();
        for (let i = 0; i <= 120; i++) { const q = pointBord(i / 120 * Math.PI * 2, k, marge, marge); const X = px(q[0]), Y = pz(q[1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
        g.closePath();
      }
      tracerBord(1, 1.2); g.fillStyle = "#4f8a3a"; g.fill();                  // la mousse du bord, un peu plus claire
      g.save(); tracerBord(1, 0); g.clip();                                   // la clairière : on peint seulement dedans
      g.fillStyle = "#79b84d"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 520; i++) {                                         // grandes nuances d'herbe
        const x = R() * W, y = R() * H, r = 24 + R() * 70;
        const d = g.createRadialGradient(x, y, 0, x, y, r); const c = R() < 0.5 ? "150,206,92" : "92,160,66";
        d.addColorStop(0, "rgba(" + c + "," + (0.18 + R() * 0.16) + ")"); d.addColorStop(1, "rgba(" + c + ",0)"); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      // sentier de terre : de l'équipe de gauche à l'équipe de droite, en S doux, et un second qui le croise (un demi-tour l'un sur l'autre)
      function sentier(largeur, couleur, flou) {
        g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = couleur; g.lineWidth = largeur * ech; g.shadowColor = couleur; g.shadowBlur = flou;
        g.beginPath(); g.moveTo(px(-30), pz(-2)); g.bezierCurveTo(px(-16), pz(-9), px(-8), pz(8), px(0), pz(0)); g.bezierCurveTo(px(8), pz(-8), px(16), pz(9), px(30), pz(2)); g.stroke();
        g.restore();
      }
      sentier(8.2, "rgba(150,118,70,0.55)", 22); sentier(6.2, "rgba(201,168,108,0.95)", 10); sentier(3.2, "rgba(214,184,124,0.9)", 6);
      for (const s of [-1, 1]) {                                               // places de terre où commencent les équipes
        const x = px(s * 25.5), y = pz(0), r = 7.5 * ech;
        const d = g.createRadialGradient(x, y, r * 0.2, x, y, r); d.addColorStop(0, "rgba(206,176,116,0.95)"); d.addColorStop(0.75, "rgba(196,164,104,0.75)"); d.addColorStop(1, "rgba(196,164,104,0)");
        g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (const b of buissons) {                                              // un peu d'herbe haute sombre sous les buissons
        const x = px(b.x), y = pz(b.z), r = (b.r + 1.6) * ech;
        const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, "rgba(46,98,44,0.8)"); d.addColorStop(1, "rgba(46,98,44,0)"); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 3500; i++) {                                         // brins d'herbe fins
        const x = R() * W, y = R() * H; g.fillStyle = R() < 0.5 ? "rgba(60,120,48,0.45)" : "rgba(170,220,110,0.45)"; g.fillRect(x, y, 2, 3);
      }
      g.restore();
      tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(60,48,34,0.55)"; g.stroke();   // trait net sur le bord
      const tex = garder(new THREE.CanvasTexture(cv));
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      const sol = new THREE.Mesh(garder(new THREE.PlaneGeometry(LX, LZ)), garder(new THREE.MeshLambertMaterial({ map: tex })));
      sol.rotation.x = -Math.PI / 2; sol.position.y = 0; sol.receiveShadow = false; groupe.add(sol);

      // ----- aides pour les objets en nombre : InstancedMesh (un seul dessin chacun) -----
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color();
      function instances(geo, couleurMat, n, remplir, vertexColors) {
        const m = new THREE.InstancedMesh(garder(geo), garder(new THREE.MeshLambertMaterial({ color: couleurMat })), n);
        for (let i = 0; i < n; i++) {
          const o = remplir(i);   // { x, y, z, sx, sy, sz, ry, couleur }
          eul.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(eul); pos.set(o.x, o.y, o.z); sc.set(o.sx, o.sy, o.sz);
          m4.compose(pos, q, sc); m.setMatrixAt(i, m4);
          if (o.couleur != null) m.setColorAt(i, col.set(o.couleur));
        }
        m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.frustumCulled = false; groupe.add(m); return m;
      }
      const teinte = (liste) => liste[Math.floor(R() * liste.length)];

      // rochers (obstacles) : un gros rocher + deux petits autour ; chaque rocher est un objet à part (il devient transparent
      // quand une créature se trouve derrière, vu de la caméra : arene.js lit carte.hauts)
      const grisRoche = [0x8d8a83, 0x7f7c76, 0x9a968c, 0x86837d];
      const blocs = [], hauts = [];
      const geoRoche = garder(new THREE.DodecahedronGeometry(1, 0));
      function objetHaut(x, z, rv, meshes) { const mats = []; for (const m of meshes) { if (mats.indexOf(m.material) < 0) mats.push(m.material); groupe.add(m); } hauts.push({ x, z, rv, mats, op: 1 }); }
      for (const r of rochers) {
        const mat = garder(new THREE.MeshLambertMaterial({ color: teinte(grisRoche), depthWrite: true }));
        const ms = [];
        for (const b of [{ x: r.x, z: r.z, s: r.r * 0.92, h: 0.9 }, { x: r.x + r.r * 0.75, z: r.z - r.r * 0.35, s: r.r * 0.45, h: 0.8 }, { x: r.x - r.r * 0.6, z: r.z + r.r * 0.55, s: r.r * 0.38, h: 0.85 }]) {
          const m = new THREE.Mesh(geoRoche, mat);
          m.position.set(b.x, b.s * b.h * 0.55, b.z); m.scale.set(b.s * (1 + R() * 0.25), b.s * b.h, b.s * (1 + R() * 0.25)); m.rotation.set(R() * 0.3, R() * 6.28, 0); ms.push(m);
        }
        objetHaut(r.x, r.z, r.r * 1.5, ms);
      }
      // pierres du bord : un muret de cailloux qui marque la limite, avec des espaces
      for (let i = 0; i < 96; i++) {
        const t = i / 96 * Math.PI * 2 + R() * 0.03, p = pointBord(t, 1, 0.9 + R() * 0.5, 0.9 + R() * 0.5);
        blocs.push({ x: p[0], z: p[1], s: 0.55 + R() * 0.7, h: 0.7 + R() * 0.3 });
      }
      instances(new THREE.DodecahedronGeometry(1, 0), 0xffffff, blocs.length, i => {
        const b = blocs[i]; return { x: b.x, y: b.s * b.h * 0.55, z: b.z, sx: b.s * (1 + R() * 0.25), sy: b.s * b.h, sz: b.s * (1 + R() * 0.25), ry: R() * 6.28, rx: R() * 0.3, couleur: teinte(grisRoche) };
      });

      // buissons : des paquets de boules de feuilles
      const boules = [];
      for (const b of buissons) {
        const n = 9;
        for (let k = 0; k < n; k++) {
          const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.62, s = (0.9 + R() * 0.7) * b.r * 0.36;
          boules.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, s });
        }
        boules.push({ x: b.x, z: b.z, s: b.r * 0.45 });
      }
      const vertsBuisson = [0x3f8f3a, 0x4ea043, 0x377f34, 0x5aae4c];
      instances(new THREE.IcosahedronGeometry(1, 1), 0xffffff, boules.length, i => {
        const b = boules[i]; return { x: b.x, y: b.s * 0.75, z: b.z, sx: b.s, sy: b.s * 0.85, sz: b.s, ry: R() * 6.28, couleur: teinte(vertsBuisson) };
      });
      // petites baies rouges et fleurs sur les buissons (pour les reconnaître)
      const pts = [];
      for (const b of buissons) for (let k = 0; k < 9; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.8; pts.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d }); }
      instances(new THREE.SphereGeometry(0.16, 6, 4), 0xffffff, pts.length, i => ({ x: pts[i].x, y: 1.25 + R() * 0.5, z: pts[i].z, sx: 1, sy: 1, sz: 1, couleur: teinte([0xe9534a, 0xf4d03f, 0xf08fb3]) }));

      // arbres : tronc + deux couronnes ; en cercle autour (hors du terrain) et quelques-uns dedans (obstacles)
      const troncs = [];
      const vertsArbre = [0x2f7d32, 0x3a8d3a, 0x4a9d44, 0x2a6f2f, 0x5aae46, 0x5aa646];
      const geoTronc = garder(new THREE.CylinderGeometry(0.28, 0.42, 3, 6)), geoC1 = garder(new THREE.IcosahedronGeometry(2.1, 1)), geoC2 = garder(new THREE.IcosahedronGeometry(1.5, 1));
      for (const a of arbres) {   // les arbres du terrain : des objets à part (ils deviennent transparents devant une créature)
        const sa = 1.05 + R() * 0.2, mTr = garder(new THREE.MeshLambertMaterial({ color: 0x6b4a2b })), mFe = garder(new THREE.MeshLambertMaterial({ color: teinte(vertsArbre) }));
        const t = new THREE.Mesh(geoTronc, mTr); t.position.set(a.x, 1.5 * sa, a.z); t.scale.setScalar(sa);
        const c1 = new THREE.Mesh(geoC1, mFe); c1.position.set(a.x, 4.1 * sa, a.z); c1.scale.set(sa, sa * 0.95, sa); c1.rotation.y = R() * 6.28;
        const c2 = new THREE.Mesh(geoC2, mFe); c2.position.set(a.x + 0.5 * sa, 5.6 * sa, a.z - 0.3 * sa); c2.scale.setScalar(sa);
        objetHaut(a.x, a.z, 2.7 * sa, [t, c1, c2]);
      }
      for (let i = 0; i < 70; i++) {
        const t = i / 70 * Math.PI * 2 + R() * 0.08, p = pointBord(t, 1, 2.8 + R() * 6.5, 2.8 + R() * 6.5);
        troncs.push({ x: p[0], z: p[1], s: 1.2 + R() * 0.9 });
      }
      for (let i = 0; i < 40; i++) {
        const t = i / 40 * Math.PI * 2 + R() * 0.15, p = pointBord(t, 1, 9 + R() * 9, 9 + R() * 9);
        troncs.push({ x: p[0], z: p[1], s: 1.6 + R() * 1.1 });
      }
      instances(new THREE.CylinderGeometry(0.28, 0.42, 3, 6), 0x6b4a2b, troncs.length, i => ({ x: troncs[i].x, y: 1.5 * troncs[i].s, z: troncs[i].z, sx: troncs[i].s, sy: troncs[i].s, sz: troncs[i].s }));
      instances(new THREE.IcosahedronGeometry(2.1, 1), 0xffffff, troncs.length, i => ({ x: troncs[i].x, y: 4.1 * troncs[i].s, z: troncs[i].z, sx: troncs[i].s, sy: troncs[i].s * 0.95, sz: troncs[i].s, ry: R() * 6.28, couleur: teinte(vertsArbre) }));
      instances(new THREE.IcosahedronGeometry(1.5, 1), 0xffffff, troncs.length, i => ({ x: troncs[i].x + 0.5 * troncs[i].s, y: 5.6 * troncs[i].s, z: troncs[i].z - 0.3 * troncs[i].s, sx: troncs[i].s, sy: troncs[i].s, sz: troncs[i].s, couleur: teinte(vertsArbre) }));

      // herbes hautes et fleurs dans la clairière (hors sentier : peu importe, c'est joli partout)
      const herbes = [];
      while (herbes.length < 260) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1.2)) herbes.push({ x, z }); }
      instances(new THREE.ConeGeometry(0.16, 0.8, 4), 0xffffff, herbes.length, i => ({ x: herbes[i].x, y: 0.35, z: herbes[i].z, sx: 1, sy: 0.7 + R() * 0.8, sz: 1, ry: R() * 3, couleur: teinte([0x3f8f3a, 0x59a944, 0x6bb94f]) }));
      const fleurs = [];
      while (fleurs.length < 150) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1.5)) fleurs.push({ x, z }); }
      instances(new THREE.SphereGeometry(0.17, 6, 4), 0xffffff, fleurs.length, i => ({ x: fleurs[i].x, y: 0.22, z: fleurs[i].z, sx: 1, sy: 0.7, sz: 1, couleur: teinte([0xffffff, 0xfff0a0, 0xf6a6c8, 0xb8a6f0, 0xffd27a]) }));

      // ----- Codeur 311 : murets de pierre sèche, barrière de pré, rocher plat, caisse (symétriques par demi-tour) -----
      {
        const D = decor(THREE, groupe, garder, R, obstacles);
        D.muret(-9, -9.5, -9, -13.5, { h: 1.25, ep: 1.15 }); D.muret(-9, -13.5, -15, -13.5, { h: 1.25, ep: 1.15 });   // mur en L : un coin pour surprendre
        D.muret(-2.5, 2.5, -2.5, 7.5, { h: 1.1, ep: 1.1 });                       // muret droit près du rocher du centre
        D.barriere(-17, 15.2, -12.5, 16.5);                                       // barrière du pré, en haut
        D.rocherPlat(-23, 11, 1.5); D.rocherPlat(-16.5, -3.5, 1.3);              // deux rochers plats
        D.caisse(-5.5, 3.5, { s: 1.5, ry: 0.4 });                                 // une vieille caisse de cueilleur
        D.fin();
      }
      return {
        groupe, obstacles, buissons, hauts, demi: { a: A, b: B }, dedans, ramener,
        depart: { 0: [[-25, -5], [-26.5, 0], [-25, 5]], 1: [[25, 5], [26.5, 0], [25, -5]] },
        liberer() { try { parent.remove(groupe); } catch (e) { /* rien */ } for (const o of libres) { try { o.dispose(); } catch (e) { /* rien */ } } libres.length = 0; },
      };
    },
  };

  // =====================================================================================================
  // Codeur 266 : deux nouvelles cartes (même forme de terrain, mêmes places de départ, symétrie par demi-tour)
  // =====================================================================================================
  const DEPART = { 0: [[-25, -5], [-26.5, 0], [-25, 5]], 1: [[25, 5], [26.5, 0], [25, -5]] };

  // aides communes : le groupe, les objets à libérer, les objets en nombre (InstancedMesh), le sol peint
  function preparer(THREE, parent, graineNum) {
    const R = graine(graineNum), groupe = new THREE.Group(); parent.add(groupe);
    const libres = [], garder = o => { libres.push(o); return o; };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color();
    function instances(geo, couleurMat, n, remplir, opts) {
      const mat = garder(new THREE.MeshLambertMaterial(Object.assign({ color: couleurMat }, opts || {})));
      const m = new THREE.InstancedMesh(garder(geo), mat, n);
      for (let i = 0; i < n; i++) {
        const o = remplir(i);
        eul.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(eul); pos.set(o.x, o.y, o.z); sc.set(o.sx, o.sy, o.sz);
        m4.compose(pos, q, sc); m.setMatrixAt(i, m4);
        if (o.couleur != null) m.setColorAt(i, col.set(o.couleur));
      }
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.frustumCulled = false; groupe.add(m); return m;
    }
    const teinte = liste => liste[Math.floor(R() * liste.length)];
    // le sol : une grande image peinte ; peindre(ctx) reçoit { g, W, H, px, pz, ech, tracerBord, R }
    function sol(LX, LZ, W, H, peindre) {
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const g = cv.getContext("2d");
      const px = x => (x + LX / 2) / LX * W, pz = z => (z + LZ / 2) / LZ * H, ech = W / LX;
      function tracerBord(k, marge) {
        g.beginPath();
        for (let i = 0; i <= 120; i++) { const p = pointBord(i / 120 * Math.PI * 2, k, marge, marge); const X = px(p[0]), Y = pz(p[1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
        g.closePath();
      }
      peindre({ g, W, H, px, pz, ech, tracerBord, R });
      const tex = garder(new THREE.CanvasTexture(cv));
      if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      const m = new THREE.Mesh(garder(new THREE.PlaneGeometry(LX, LZ)), garder(new THREE.MeshLambertMaterial({ map: tex })));
      m.rotation.x = -Math.PI / 2; groupe.add(m); return m;
    }
    function tache(g, x, y, r, rgb, a) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, "rgba(" + rgb + "," + a + ")"); d.addColorStop(1, "rgba(" + rgb + ",0)"); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    function paire(liste, x, z, r, plus) { liste.push(Object.assign({ x, z, r }, plus || {})); liste.push(Object.assign({ x: -x, z: -z, r }, plus || {})); }
    // des boules de feuillage pour un buisson : on les regroupe en un seul InstancedMesh
    function buissonsBoules(buissons, palette, parBuisson, tailleK) {
      const boules = [];
      for (const b of buissons) {
        for (let k = 0; k < parBuisson; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.62, s = (0.9 + R() * 0.7) * b.r * (tailleK || 0.36); boules.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, s }); }
        boules.push({ x: b.x, z: b.z, s: b.r * 0.45 });
      }
      instances(new THREE.IcosahedronGeometry(1, 1), 0xffffff, boules.length, i => { const b = boules[i]; return { x: b.x, y: b.s * 0.75, z: b.z, sx: b.s, sy: b.s * 0.85, sz: b.s, ry: R() * 6.28, couleur: teinte(palette) }; });
    }
    function resultat(obstacles, buissons) {
      return {
        groupe, obstacles, buissons, hauts: [], demi: { a: A, b: B }, dedans, ramener, depart: DEPART,
        liberer() { try { parent.remove(groupe); } catch (e) { /* rien */ } for (const o of libres) { try { o.dispose(); } catch (e) { /* rien */ } } libres.length = 0; },
      };
    }
    return { R, groupe, garder, instances, teinte, sol, tache, paire, buissonsBoules, resultat };
  }
  // petit point du bord, déplacé vers l'intérieur (les décors du bord restent dans le terrain)
  function surLeBord(t, k, marge) { return pointBord(t, k, marge, marge); }

  // ---------------------------------------------------------------------------------------------------
  // Codeur 311 : DÉCOR DE MURS (murets, murs de neige, palissades, barrières, caisses, troncs, rochers plats, chariots...)
  // Tout ce qui est solide est AUSSI une rangée serrée de cercles invisibles (obstacles {x, z, r}) : arene.js ne connaît que des cercles
  // (collisions, projectiles, ligne de vue de l'IA). Tout le visible est regroupé dans 5 InstancedMesh au plus (D.fin() les crée).
  // Toutes les fonctions placent la pièce ET son double par demi-tour (x, z) -> (-x, -z), sauf { seul: true } (pièce déjà symétrique, au centre).
  // ---------------------------------------------------------------------------------------------------
  function decor(THREE, groupe, garder, R, obstacles) {
    const lst = { boite: [], cyl: [], bosse: [], roc: [], cone: [] };
    const teinte = l => l[Math.floor(R() * l.length)];
    const rond = (x, z, r) => obstacles.push({ x, z, r });
    const dir = (x1, z1, x2, z2) => { const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 1; return { dx: dx / L, dz: dz / L, L, a: Math.atan2(dz, dx) }; };
    const D = {};
    // une pièce à 4 nombres (segment)
    const seg = f => (x1, z1, x2, z2, o) => { o = o || {}; f(x1, z1, x2, z2, o); if (!o.seul) f(-x1, -z1, -x2, -z2, o); };
    // une pièce à 2 nombres (point) ; a = angle conservé par le demi-tour
    const pt = f => (x, z, ...q) => { const o = q[q.length - 1] && typeof q[q.length - 1] === "object" ? q[q.length - 1] : {}; f(x, z, ...q); if (!o.seul) f(-x, -z, ...q); };
    const boite = (x, y, z, sx, sy, sz, ry, c) => lst.boite.push({ x, y, z, sx, sy, sz, ry: ry || 0, c });
    const cyl = (x, y, z, rad, len, rx, ry, rz, c) => lst.cyl.push({ x, y, z, sx: rad, sy: len, sz: rad, rx, ry, rz, c });
    const bosse = (x, y, z, sx, sy, sz, c) => lst.bosse.push({ x, y, z, sx, sy, sz, c });
    const loc = (cx, cz, a, lx, lz) => [cx + lx * Math.cos(a) - lz * Math.sin(a), cz + lx * Math.sin(a) + lz * Math.cos(a)];
    D.cone = (x, y, z, rad, h, col) => lst.cone.push({ x, y, z, sx: rad, sy: h, sz: rad, c: col });
    D.boite = boite; D.cyl = cyl; D.bosse = bosse; D.rond = rond; D.teinte = teinte;

    // muret de pierre (sèche) : blocs inégaux + pierres plates sur le dessus
    D.muret = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), h = o.h || 1.3, ep = o.ep || 1.2, cols = o.cols || [0x9b958a, 0x8c867c, 0xaaa497, 0x7f7a70];
      const n = Math.max(1, Math.round(d.L / 1.25)), len = d.L / n;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * len, hh = h * (0.86 + R() * 0.26), w = ep * (0.9 + R() * 0.2), cx = x1 + d.dx * t, cz = z1 + d.dz * t;
        boite(cx, hh / 2, cz, len * 1.03, hh, w, -d.a + (R() - 0.5) * 0.05, teinte(cols));
        if (i % 2 === 0 && o.cap !== false) boite(cx, hh + 0.07, cz, len * 1.06, 0.16, w * 1.12, -d.a, o.capc || 0xb8b2a4);
      }
      const r = ep / 2 + 0.12, m = Math.max(1, Math.ceil(d.L / (r * 1.25)));
      for (let i = 0; i <= m; i++) rond(x1 + d.dx * d.L * i / m, z1 + d.dz * d.L * i / m, r);
    });
    // palissade de planches debout
    D.planches = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), h = o.h || 1.6, ep = o.ep || 0.5, cols = o.cols || [0x9a7448, 0x8a6538, 0xa88050];
      const n = Math.max(1, Math.round(d.L / 0.62)), pas = d.L / n;
      for (let i = 0; i <= n; i++) { const hh = h * (0.85 + R() * 0.3), t = i * pas; boite(x1 + d.dx * t, hh / 2, z1 + d.dz * t, ep, hh, 0.58, -d.a + Math.PI / 2 + (R() - 0.5) * 0.05, teinte(cols)); }
      boite((x1 + x2) / 2, h * 0.45, (z1 + z2) / 2, d.L, 0.12, ep * 0.5, -d.a, 0x6e5230);
      const r = ep / 2 + 0.25, m = Math.max(1, Math.ceil(d.L / (r * 1.3)));
      for (let i = 0; i <= m; i++) rond(x1 + d.dx * d.L * i / m, z1 + d.dz * d.L * i / m, r);
    });
    // barrière : poteaux + deux lisses (on ne la franchit pas)
    D.barriere = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), n = Math.max(1, Math.ceil(d.L / 1.9)), pc = o.cols || [0x8a6a3e, 0x7a5c34], lc = o.lisse || 0xa88454;
      for (let i = 0; i <= n; i++) { const t = d.L * i / n; boite(x1 + d.dx * t, 0.7, z1 + d.dz * t, 0.28, 1.4, 0.28, -d.a, teinte(pc)); }
      for (const y of [0.5, 1.05]) boite((x1 + x2) / 2, y, (z1 + z2) / 2, d.L, 0.15, 0.1, -d.a, lc);
      const m = Math.max(1, Math.ceil(d.L / 0.8));
      for (let i = 0; i <= m; i++) rond(x1 + d.dx * d.L * i / m, z1 + d.dz * d.L * i / m, 0.45);
    });
    // mur de neige : une file de grosses boules écrasées
    D.neige = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), h = o.h || 1.5, ep = o.ep || 1.5, n = Math.max(1, Math.ceil(d.L / 0.9));
      for (let i = 0; i <= n; i++) {
        const t = d.L * i / n, k = 0.92 + R() * 0.2;
        bosse(x1 + d.dx * t, h * 0.32, z1 + d.dz * t, ep * 0.62 * k, h * 0.5 * k, ep * 0.6 * k, teinte([0xf6fafc, 0xe9f2f8, 0xdce9f2]));
        if (i % 3 === 1) bosse(x1 + d.dx * t, h * 0.72, z1 + d.dz * t, ep * 0.36, h * 0.28, ep * 0.34, 0xffffff);
      }
      const r = ep * 0.58, m = Math.max(1, Math.ceil(d.L / (r * 1.25)));
      for (let i = 0; i <= m; i++) rond(x1 + d.dx * d.L * i / m, z1 + d.dz * d.L * i / m, r);
    });
    // tas de bûches (deux étages de rondins couchés en travers)
    D.buches = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), n = Math.max(1, Math.ceil(d.L / 0.85)), cols = [0x7a5430, 0x8a6238, 0x6e4a2a, 0x946a3e];
      for (let i = 0; i <= n; i++) {
        const t = d.L * i / n;
        cyl(x1 + d.dx * t, 0.45, z1 + d.dz * t, 0.43, 1.6, Math.PI / 2, -d.a, 0, teinte(cols));
        if (i < n) { const t2 = t + d.L / n / 2; cyl(x1 + d.dx * t2, 1.25, z1 + d.dz * t2, 0.43, 1.6, Math.PI / 2, -d.a, 0, teinte(cols)); }
        if (i > 0 && i < n - 1 && (o.h || 1.7) > 1.6) { const t2 = t + d.L / n; cyl(x1 + d.dx * t2, 2.0, z1 + d.dz * t2, 0.4, 1.6, Math.PI / 2, -d.a, 0, teinte(cols)); }
      }
      const m = Math.max(1, Math.ceil(d.L / 0.95));
      for (let i = 0; i <= m; i++) rond(x1 + d.dx * d.L * i / m, z1 + d.dz * d.L * i / m, 0.95);
    });
    // tronc couché (axe horizontal) : angle a (x = cos a, z = sin a)
    D.tronc = pt((x, z, a, len, rad, col, o) => {
      cyl(x, rad * 0.95, z, rad, len, 0, -a, Math.PI / 2, col || 0x6e4a2a);
      const dx = Math.cos(a), dz = Math.sin(a), m = Math.max(1, Math.ceil(len / (rad * 1.3)));
      for (let i = 0; i <= m; i++) { const t = (i / m - 0.5) * (len - rad); rond(x + dx * t, z + dz * t, rad * 1.02); }
      bosse(x + dx * len * 0.5, rad * 0.95, z + dz * len * 0.5, rad * 0.9, rad * 0.9, rad * 0.9, 0xcfb38a);
    });
    // caisse en bois (option pile : une 2e caisse dessus ; cols = couleurs des planches, bandes = couleur des cerclages)
    D.caisse = pt((x, z, o) => {
      o = o || {}; const s = o.s || 1.6, ry = o.ry || 0, c = teinte(o.cols || [0xb98a4e, 0xa87c44, 0xc4965a]), b = o.bandes || 0x7a5530;
      boite(x, s / 2, z, s, s, s, ry, c);
      boite(x, s * 0.14, z, s * 1.05, s * 0.13, s * 1.05, ry, b); boite(x, s * 0.86, z, s * 1.05, s * 0.13, s * 1.05, ry, b);
      boite(x, s * 0.5, z, s * 1.05, s * 0.13, s * 1.05, ry + Math.PI / 4, b);
      if (o.pile) { const s2 = s * 0.8; boite(x, s + s2 / 2, z, s2, s2, s2, ry + 0.5, c); boite(x, s + s2 * 0.5, z, s2 * 1.05, s2 * 0.13, s2 * 1.05, ry + 0.5, b); }
      rond(x, z, s * 0.72);
    });
    // rocher plat : une dalle large et basse, avec deux éclats
    D.rocherPlat = pt((x, z, r, o) => {
      o = o || {}; const cols = o.cols || [0x8d8a83, 0x7f7c76, 0x9a968c, 0x86837d];
      lst.roc.push({ x, y: r * 0.28, z, sx: r, sy: r * 0.5, sz: r * 0.9, ry: R() * 6, c: teinte(cols) });
      lst.roc.push({ x: x + r * 0.7, y: r * 0.14, z: z - r * 0.5, sx: r * 0.4, sy: r * 0.28, sz: r * 0.36, ry: R() * 6, c: teinte(cols) });
      lst.roc.push({ x: x - r * 0.55, y: r * 0.12, z: z + r * 0.6, sx: r * 0.34, sy: r * 0.24, sz: r * 0.3, ry: R() * 6, c: teinte(cols) });
      rond(x, z, r * 0.92);
    });
    // balle de foin (rouleau couché)
    D.foin = pt((x, z, ry) => { cyl(x, 0.85, z, 0.85, 1.5, Math.PI / 2, -(ry || 0), 0, teinte([0xdcc067, 0xd0b45a, 0xe4cc78])); rond(x, z, 1.0); });
    // charrette : plateau, ridelles, deux roues, deux brancards ; a = sens (le brancard va vers +x local)
    D.charrette = pt((x, z, a) => {
      const P = (lx, lz) => loc(x, z, a, lx, lz);
      let p = P(0, 0); boite(p[0], 1.0, p[1], 3.4, 0.35, 1.9, -a, 0x8a6538);
      for (const s of [-1, 1]) { p = P(0, s * 0.92); boite(p[0], 1.45, p[1], 3.4, 0.55, 0.12, -a, 0x9a7448); p = P(-1.65, 0); boite(p[0], 1.45, p[1], 0.12, 0.55, 1.9, -a, 0x9a7448); }
      for (const s of [-1, 1]) { p = P(0.2, s * 1.1); cyl(p[0], 0.85, p[1], 0.85, 0.16, Math.PI / 2, -a, 0, 0x5e4426); p = P(0.2, s * 1.1); cyl(p[0], 0.85, p[1], 0.2, 0.22, Math.PI / 2, -a, 0, 0x3f2d18); }
      for (const s of [-1, 1]) { p = P(3.0, s * 0.6); boite(p[0], 0.95, p[1], 3.0, 0.12, 0.14, -a, 0x6e5230); }
      for (let k = 0; k < 3; k++) { p = P(-0.9 + k * 0.9, (k - 1) * 0.3); bosse(p[0], 1.45, p[1], 0.62, 0.5, 0.6, teinte([0xdcc067, 0xcdb256, 0xe4cc78])); }
      for (const lx of [-0.9, 0.9]) { p = P(lx, 0); rond(p[0], p[1], 1.05); }
    });
    // wagonnet de mine : benne de métal sur 2 essieux, chargée de cailloux
    D.wagonnet = pt((x, z, a) => {
      const P = (lx, lz) => loc(x, z, a, lx, lz);
      let p = P(0, 0); boite(p[0], 1.05, p[1], 3.0, 1.1, 1.8, -a, 0x5d6670); boite(p[0], 1.65, p[1], 3.2, 0.14, 2.0, -a, 0x434b53);
      for (const s of [-1, 1]) for (const lx of [-0.95, 0.95]) { p = P(lx, s * 0.95); cyl(p[0], 0.42, p[1], 0.42, 0.14, Math.PI / 2, -a, 0, 0x2f343a); }
      for (let k = 0; k < 4; k++) { p = P(-0.9 + k * 0.6, ((k * 7) % 3 - 1) * 0.3); bosse(p[0], 1.75, p[1], 0.5, 0.36, 0.5, teinte([0x8d8a83, 0x7f7c76, 0xa9a69c])); }
      for (const lx of [-0.8, 0.8]) { p = P(lx, 0); rond(p[0], p[1], 1.0); }
    });
    // rails au sol (décor seulement : on marche dessus) + traverses
    D.rail = seg((x1, z1, x2, z2, o) => {
      const d = dir(x1, z1, x2, z2), n = Math.floor(d.L / 1.15);
      for (let i = 0; i <= n; i++) { const t = d.L * i / n; boite(x1 + d.dx * t, 0.07, z1 + d.dz * t, 0.32, 0.12, 2.3, -d.a, 0x6e5230); }
      for (const s of [-1, 1]) boite((x1 + x2) / 2 - d.dz * s * 0.72, 0.2, (z1 + z2) / 2 + d.dx * s * 0.72, d.L, 0.12, 0.14, -d.a, 0x8a8f94);
    });
    // puits de pierre
    D.puits = pt((x, z) => {
      cyl(x, 0.55, z, 1.3, 1.1, 0, 0, 0, 0x9b958a); cyl(x, 1.12, z, 1.4, 0.14, 0, 0, 0, 0xb8b2a4); cyl(x, 1.08, z, 0.95, 0.12, 0, 0, 0, 0x1f4f6a);
      for (const s of [-1, 1]) boite(x + s * 1.1, 1.6, z, 0.2, 2.2, 0.2, 0, 0x6e5230);
      boite(x, 2.65, z, 2.6, 0.18, 0.22, 0, 0x6e5230); cyl(x, 2.2, z, 0.14, 1.9, 0, 0, Math.PI / 2, 0x8a6a3e);
      rond(x, z, 1.5);
    });
    // bonhomme de neige : trois boules, chapeau, nez
    D.bonhomme = pt((x, z) => {
      bosse(x, 0.95, z, 1.1, 0.95, 1.1, 0xf8fbfd); bosse(x, 2.15, z, 0.8, 0.72, 0.8, 0xf4f9fc); bosse(x, 3.0, z, 0.54, 0.5, 0.54, 0xffffff);
      cyl(x, 3.55, z, 0.46, 0.5, 0, 0, 0, 0x2a2d33); cyl(x, 3.32, z, 0.72, 0.08, 0, 0, 0, 0x2a2d33);
      lst.cone.push({ x: x + 0.5, y: 3.0, z, sx: 0.12, sy: 0.55, sz: 0.12, rx: 0, rz: -Math.PI / 2, c: 0xe8742a });
      cyl(x - 0.9, 2.5, z + 0.1, 0.05, 1.5, 0, 0, 0.9, 0x5a3e22); cyl(x + 0.9, 2.5, z + 0.1, 0.05, 1.5, 0, 0, -0.9, 0x5a3e22);
      rond(x, z, 1.1);
    });
    // sapins (touffes qui cachent) : plusieurs cônes verts coiffés de neige
    D.sapins = (liste, o) => {
      o = o || {};
      for (const b of liste) {
        const n = Math.max(3, Math.round(b.r * 1.7));
        for (let k = 0; k < n; k++) {
          const a = R() * 6.283, dd = (k ? Math.sqrt(R()) : 0) * b.r * 0.62, h = (1.9 + R() * 1.0), rad = (0.9 + R() * 0.35), x = b.x + Math.cos(a) * dd, z = b.z + Math.sin(a) * dd;
          lst.cone.push({ x, y: 0.2 + h / 2, z, sx: rad, sy: h, sz: rad, c: teinte([0x2f5a46, 0x3a6a50, 0x284f3e, 0x41755a]) });
          lst.cone.push({ x, y: 0.2 + h * 0.66, z, sx: rad * 0.7, sy: h * 0.5, sz: rad * 0.7, c: 0xf2f8fb });
        }
        bosse(b.x, 0.25, b.z, b.r * 0.8, 0.35, b.r * 0.8, 0xf4f9fc);
      }
    };
    // crée les InstancedMesh (une fois, à la fin)
    D.fin = () => {
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, "YXZ"), col = new THREE.Color();
      function inst(geo, l) {
        if (!l.length) return;
        const m = new THREE.InstancedMesh(garder(geo), garder(new THREE.MeshLambertMaterial({ color: 0xffffff })), l.length);
        l.forEach((o, i) => {
          eul.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ"); q.setFromEuler(eul); pos.set(o.x, o.y, o.z); sc.set(o.sx, o.sy, o.sz); m4.compose(pos, q, sc); m.setMatrixAt(i, m4); m.setColorAt(i, col.set(o.c));
        });
        m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.frustumCulled = false; groupe.add(m);
      }
      inst(new THREE.BoxGeometry(1, 1, 1), lst.boite);
      inst(new THREE.CylinderGeometry(1, 1, 1, 10), lst.cyl);
      inst(new THREE.IcosahedronGeometry(1, 1), lst.bosse);
      inst(new THREE.DodecahedronGeometry(1, 0), lst.roc);
      inst(new THREE.ConeGeometry(1, 1, 7), lst.cone);
      for (const k in lst) lst[k].length = 0;
    };
    return D;
  }

  // ---------------------------------------------------------------------------------------------------
  // LA PLAGE AUX GALETS : sable, flaques, rochers bas, herbes de dune ; la mer tout autour
  // ---------------------------------------------------------------------------------------------------
  ARENE_CARTES.plage = {
    id: "plage",
    nom: "La plage aux galets",
    texte: "Une plage de sable et de galets entourée de mer : des flaques, des rochers bas, des herbes de dune pour se cacher.",
    ciel: 0xa6dcf0,
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const C = preparer(THREE, parent, 266);
      const { R, instances, teinte, tache } = C;
      const rochers = [], troncs = [], buissons = [];
      C.paire(rochers, -10, 8, 1.8);                              // deux gros galets lisses
      C.paire(troncs, -16, -6.5, 0.85, { ang: 0.35 });            // deux bois flottés (deux cercles chacun)
      C.paire(buissons, -14.5, -13, 3.5); C.paire(buissons, -5.5, 12.5, 3.3); C.paire(buissons, -20, 9.5, 3.0); C.paire(buissons, -9, -5, 2.6);
      C.paire(buissons, -23, 14, 2.6); C.paire(buissons, -0.5, 9, 2.4);   // Codeur 311 : deux touffes de plus
      const obstacles = rochers.map(r => ({ x: r.x, z: r.z, r: r.r }));
      for (const t of troncs) { const dx = Math.cos(t.ang) * 0.95, dz = Math.sin(t.ang) * 0.95; obstacles.push({ x: t.x - dx, z: t.z - dz, r: t.r }, { x: t.x + dx, z: t.z + dz, r: t.r }); }
      // flaques d'eau (décor peint, pas des obstacles), en paires symétriques, loin des places de départ
      const flaques = [];
      C.paire(flaques, -3, -9, 2.6); C.paire(flaques, -14.5, 2.0, 2.1); C.paire(flaques, 3.5, 6.5, 1.7); C.paire(flaques, -9, 15, 2.2);

      C.sol(120, 84, 1560, 1092, ({ g, W, H, px, pz, ech, tracerBord }) => {
        // la mer
        g.fillStyle = "#2f9fbd"; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 380; i++) { tache(g, R() * W, R() * H, 30 + R() * 80, R() < 0.5 ? "120,214,222" : "30,118,158", 0.22 + R() * 0.2); }
        tracerBord(1, 9); g.fillStyle = "#4fc3cf"; g.fill();                   // eau peu profonde
        tracerBord(1, 6); g.fillStyle = "#7fdcd6"; g.fill();
        tracerBord(1, 3.6); g.fillStyle = "#b4ebe0"; g.fill();
        // petites vagues : traits clairs
        g.lineWidth = 2; for (let i = 0; i < 160; i++) { const t = R() * 6.283, p = pointBord(t, 1, 3.5 + R() * 6, 3.5 + R() * 6); const x = px(p[0]), y = pz(p[1]); g.strokeStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x, y - 5, x + 12, y); g.stroke(); }
        tracerBord(1, 2.0); g.fillStyle = "#f6fbf4"; g.fill();                 // l'écume
        tracerBord(1, 1.1); g.fillStyle = "#a88f5a"; g.fill();                 // sable mouillé
        g.save(); tracerBord(1, 0); g.clip();
        g.fillStyle = "#ecdcaa"; g.fillRect(0, 0, W, H);                      // sable sec
        for (let i = 0; i < 520; i++) { tache(g, R() * W, R() * H, 24 + R() * 70, R() < 0.5 ? "245,226,170" : "208,180,116", 0.2 + R() * 0.16); }
        // bande de sable mouillé et sombre le long du bord
        g.save(); tracerBord(1, 0); g.lineWidth = 8 * ech; g.strokeStyle = "rgba(170,138,88,0.4)"; g.shadowColor = "rgba(170,138,88,0.7)"; g.shadowBlur = 40; g.stroke(); g.restore();
        // petites rides de sable (arcs fins)
        g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, L = 18 + R() * 40; g.strokeStyle = "rgba(190,160,98,0.45)"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 4, x + L, y); g.stroke(); }
        // flaques
        for (const f of flaques) {
          const x = px(f.x), y = pz(f.z), r = f.r * ech;
          g.save(); g.translate(x, y); g.scale(1.35, 1);
          const d = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.25); d.addColorStop(0, "rgba(150,118,70,0.9)"); d.addColorStop(1, "rgba(150,118,70,0)"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r * 1.25, 0, 6.283); g.fill();
          g.fillStyle = "#79cfd6"; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
          g.fillStyle = "#a9e6e8"; g.beginPath(); g.arc(-r * 0.15, -r * 0.2, r * 0.6, 0, 6.283); g.fill();
          g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
          g.restore();
        }
        // places claires de départ
        for (const s of [-1, 1]) tache(g, px(s * 25.5), pz(0), 7.5 * ech, "250,236,190", 0.9);
        // galets peints : beaucoup près du bord, quelques-uns au milieu
        for (let i = 0; i < 5200; i++) {
          let x, z; if (R() < 0.7) { const t = R() * 6.283, p = pointBord(t, 1, -R() * 4.2, -R() * 4.2); x = p[0]; z = p[1]; } else { x = (R() * 2 - 1) * A; z = (R() * 2 - 1) * B; }
          if (!dedans(x, z, 0.3) || (Math.abs(x) > 18.5 && Math.abs(z) < 8.5)) continue; const rr = 1.5 + R() * 2.6, c = [[140,136,128],[170,166,156],[200,194,180],[150,122,98],[120,124,126],[222,214,198]][Math.floor(R() * 6)];
          g.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.85)"; g.beginPath(); g.ellipse(px(x), pz(z), rr * 1.3, rr, R() * 3, 0, 6.283); g.fill();
        }
        g.restore();
        tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(120,96,58,0.6)"; g.stroke();      // trait net
      });

      // ----- rochers bas (obstacles) : gros galets lisses, aplatis -----
      const gris = [0x9a958a, 0x8a867e, 0xa8a398, 0x7f7b76];
      instances(new THREE.SphereGeometry(1, 12, 8), 0xffffff, rochers.length * 3, i => {
        const r = rochers[i % rochers.length], k = Math.floor(i / rochers.length);
        if (k === 0) return { x: r.x, y: 0.45, z: r.z, sx: r.r * 0.98, sy: 0.85, sz: r.r * 0.9, ry: R() * 6, couleur: teinte(gris) };
        const a = k * 2.4 + r.x; return { x: r.x + Math.cos(a) * r.r * 0.95, y: 0.22, z: r.z + Math.sin(a) * r.r * 0.9, sx: r.r * 0.34, sy: 0.4, sz: r.r * 0.3, ry: R() * 6, couleur: teinte(gris) };
      });
      // ----- bois flottés : troncs blanchis, branches -----
      instances(new THREE.CylinderGeometry(0.34, 0.42, 3.4, 7), 0xffffff, troncs.length, i => { const t = troncs[i]; return { x: t.x, y: 0.42, z: t.z, sx: 1, sy: 1, sz: 1, rz: Math.PI / 2, ry: -t.ang, couleur: i ? 0xcfc2aa : 0xd8cbb2 }; });
      instances(new THREE.CylinderGeometry(0.08, 0.14, 1.4, 5), 0xd6c9b0, troncs.length * 2, i => { const t = troncs[i % troncs.length], s = i < troncs.length ? 1 : -1; return { x: t.x + Math.cos(t.ang) * 0.6 * s - Math.sin(t.ang) * 0.5, y: 0.85, z: t.z + Math.sin(t.ang) * 0.6 * s + Math.cos(t.ang) * 0.5, sx: 1, sy: 1, sz: 1, rz: 0.6 * s, ry: -t.ang }; });
      // ----- buissons de plage : argousiers gris-vert + hautes herbes de dune dedans -----
      C.buissonsBoules(buissons, [0x7f9e6b, 0x8fae78, 0x6f8e60, 0xa1b98a], 8, 0.34);
      const lames = [];
      for (const b of buissons) for (let k = 0; k < 26; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.85; lames.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, h: 1.3 + R() * 0.9 }); }
      instances(new THREE.ConeGeometry(0.13, 1.6, 4), 0xffffff, lames.length, i => { const l = lames[i]; return { x: l.x, y: l.h * 0.8, z: l.z, sx: 1, sy: l.h / 1.6 * 1.1, sz: 1, ry: R() * 3, rz: (R() - 0.5) * 0.5, couleur: teinte([0xd8cf86, 0xbfc272, 0xe3dc9a, 0xa7b866]) }; });
      const baies = [];
      for (const b of buissons) for (let k = 0; k < 7; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.7; baies.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d }); }
      instances(new THREE.SphereGeometry(0.15, 6, 4), 0xffffff, baies.length, i => ({ x: baies[i].x, y: 1.05 + R() * 0.5, z: baies[i].z, sx: 1, sy: 1, sz: 1, couleur: teinte([0xf29a3a, 0xf6b24a, 0xf4c1d4]) }));
      // ----- herbes de dune sur les bords (décor, hors des places de départ) -----
      const touffes = [];
      for (let i = 0; i < 70; i++) {
        const t = R() * 6.283, p = pointBord(t, 1, -(0.8 + R() * 2.2), -(0.8 + R() * 2.2));
        if (Math.abs(p[1]) < 8 && Math.abs(p[0]) > 22) continue;   // places de départ dégagées
        touffes.push({ x: p[0], z: p[1] });
      }
      const brins = [];
      for (const t of touffes) for (let k = 0; k < 5; k++) brins.push({ x: t.x + (R() - 0.5) * 1.1, z: t.z + (R() - 0.5) * 1.1, h: 0.8 + R() * 0.9 });
      instances(new THREE.ConeGeometry(0.11, 1.4, 4), 0xffffff, brins.length, i => { const b = brins[i]; return { x: b.x, y: b.h * 0.55, z: b.z, sx: 1, sy: b.h, sz: 1, ry: R() * 3, rz: (R() - 0.5) * 0.7, couleur: teinte([0xcfc77a, 0xaebc64, 0xe0d894]) }; });
      // ----- galets 3D, coquillages, algues -----
      const cail = [];
      while (cail.length < 150) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1.2) && !(Math.abs(x) > 21 && Math.abs(z) < 7)) cail.push({ x, z, s: 0.14 + R() * 0.22 }); }
      instances(new THREE.SphereGeometry(1, 6, 4), 0xffffff, cail.length, i => { const c = cail[i]; return { x: c.x, y: c.s * 0.3, z: c.z, sx: c.s * 1.3, sy: c.s * 0.7, sz: c.s, ry: R() * 3, couleur: teinte([0x8a867e, 0xb8b2a4, 0xd8d0be, 0x7a6a58]) }; });
      const coqs = [];
      while (coqs.length < 40) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1.2) && !(Math.abs(x) > 21 && Math.abs(z) < 7)) coqs.push({ x, z }); }
      instances(new THREE.ConeGeometry(0.28, 0.16, 7), 0xffffff, coqs.length, i => ({ x: coqs[i].x, y: 0.08, z: coqs[i].z, sx: 1, sy: 1, sz: 1, ry: R() * 6, couleur: teinte([0xf8e8e0, 0xf3c9c0, 0xfff4e4]) }));
      const algues = [];
      for (let i = 0; i < 46; i++) { const t = R() * 6.283, p = pointBord(t, 1, 0.5 + R() * 1.2, 0.5 + R() * 1.2); algues.push({ x: p[0], z: p[1] }); }
      instances(new THREE.IcosahedronGeometry(0.5, 0), 0xffffff, algues.length, i => ({ x: algues[i].x, y: 0.12, z: algues[i].z, sx: 1.4 + R(), sy: 0.3, sz: 0.9 + R() * 0.5, ry: R() * 6, couleur: teinte([0x3d5a3a, 0x4d6a3e, 0x2f4a36]) }));
      // ----- rochers de la mer, autour (décor lointain) -----
      const au = [];
      for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283 + R() * 0.2, p = pointBord(t, 1, 5 + R() * 9, 5 + R() * 9); au.push({ x: p[0], z: p[1], s: 1 + R() * 2.4 }); }
      instances(new THREE.DodecahedronGeometry(1, 0), 0xffffff, au.length, i => { const a = au[i]; return { x: a.x, y: a.s * 0.45, z: a.z, sx: a.s, sy: a.s * 0.8, sz: a.s, ry: R() * 6, couleur: teinte(gris) }; });

      // ----- Codeur 311 : bois flotté en palissade et en V, rochers plats, caisses échouées -----
      {
        const D = decor(THREE, C.groupe, C.garder, R, obstacles), BF = [0xd8cbb2, 0xcfc2aa, 0xbfb39a, 0xe0d5bd];
        D.planches(-5, 2, -5, 7.5, { h: 1.5, ep: 0.5, cols: BF });                 // palissade de planches blanchies
        D.tronc(-8, -15.2, 0.1, 5.5, 0.7, 0xcdbfa6);   // grand bois flotté
        D.rocherPlat(-1, -13.5, 1.8, { cols: [0x9a958a, 0x8a867e, 0xa8a398] }); D.rocherPlat(-12.5, 14, 1.3, { cols: [0x9a958a, 0xa8a398] });
        D.caisse(-15, 15.4, { s: 1.5, ry: 0.5, cols: [0x9c9484, 0x8a8372], bandes: 0x6f6a5c }); D.caisse(-13.3, 16.1, { s: 1.3, ry: -0.2, cols: [0x8f8a7c], bandes: 0x6f6a5c });
        D.muret(-18, -16.2, -22.5, -13.8, { h: 1.0, ep: 1.1, cols: [0x9a958a, 0xa8a398, 0x8a867e] });   // muret de galets
        D.fin();
      }
      return C.resultat(obstacles, buissons);
    },
  };

  // ---------------------------------------------------------------------------------------------------
  // LE SOUS-BOIS D'AUTOMNE : feuilles rousses, souches, champignons, fougères
  // ---------------------------------------------------------------------------------------------------
  ARENE_CARTES.sousbois = {
    id: "sousbois",
    nom: "Le sous-bois d'automne",
    texte: "Un sous-bois couvert de feuilles rousses : des souches, des champignons, des fougères et des buissons roux pour se cacher.",
    ciel: 0xe9cf9c,
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const C = preparer(THREE, parent, 2662);
      const { R, instances, teinte, tache } = C;
      const souches = [], bois = [], buissons = [];
      C.paire(souches, -12.5, 6.5, 1.5);                          // deux grosses souches
      C.paire(bois, -17, -10.5, 0.9, { ang: 0.1 });               // deux troncs couchés couverts de mousse
      C.paire(buissons, -15.5, 12, 3.3, { type: "fougere" }); C.paire(buissons, -6.5, -12, 3.5, { type: "roux" });
      C.paire(buissons, -22.5, -9.5, 3.0, { type: "roux" }); C.paire(buissons, -8.5, 3.5, 2.6, { type: "fougere" });
      C.paire(buissons, -11.5, -1, 2.5, { type: "fougere" }); C.paire(buissons, 0.5, 13.2, 2.3, { type: "roux" });   // Codeur 311 : deux touffes de plus
      const obstacles = souches.map(r => ({ x: r.x, z: r.z, r: r.r }));
      for (const t of bois) { const dx = Math.cos(t.ang) * 1.1, dz = Math.sin(t.ang) * 1.1; obstacles.push({ x: t.x - dx, z: t.z - dz, r: t.r }, { x: t.x + dx, z: t.z + dz, r: t.r }); }
      const chemin = x => 4.6 * Math.sin(x / 9);                  // chemin de terre qui serpente (symétrique par demi-tour)

      C.sol(120, 84, 1560, 1092, ({ g, W, H, px, pz, ech, tracerBord }) => {
        g.fillStyle = "#4a3321"; g.fillRect(0, 0, W, H);                       // sous-bois sombre autour
        for (let i = 0; i < 300; i++) tache(g, R() * W, R() * H, 20 + R() * 60, R() < 0.5 ? "70,44,24" : "96,52,26", 0.4);
        tracerBord(1, 1.3); g.fillStyle = "#6b4a24"; g.fill();                 // bord de feuilles mortes
        g.save(); tracerBord(1, 0); g.clip();
        g.fillStyle = "#8a6238"; g.fillRect(0, 0, W, H);                       // terre et mousse sèche
        for (let i = 0; i < 520; i++) tache(g, R() * W, R() * H, 26 + R() * 70, [["168,98,40"], ["120,140,60"], ["190,130,50"], ["110,70,36"]][Math.floor(R() * 4)][0], 0.2 + R() * 0.18);
        // tapis de mousse
        for (let i = 0; i < 40; i++) tache(g, R() * W, R() * H, 40 + R() * 60, "92,132,56", 0.45);
        // chemin de terre qui serpente
        function route(largeur, couleur, flou) {
          g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = couleur; g.lineWidth = largeur * ech; g.shadowColor = couleur; g.shadowBlur = flou;
          g.beginPath(); for (let x = -34; x <= 34; x += 2) { const X = px(x), Y = pz(chemin(x)); if (x === -34) g.moveTo(X, Y); else g.lineTo(X, Y); } g.stroke(); g.restore();
        }
        route(8.4, "rgba(96,66,38,0.55)", 24); route(6.2, "rgba(176,138,88,0.95)", 10); route(3.4, "rgba(196,158,104,0.9)", 6);
        for (const s of [-1, 1]) tache(g, px(s * 25.5), pz(0), 7.5 * ech, "190,150,98", 0.9);   // places de terre battue
        // grandes feuilles : milliers de petites taches de couleur d'automne
        const feuilles = ["200,90,30", "170,50,28", "225,160,40", "150,100,40", "210,120,36", "120,70,30", "235,190,70"];
        for (let i = 0; i < 7000; i++) {
          const x = R() * W, y = R() * H; g.save(); g.translate(x, y); g.rotate(R() * 6.283);
          g.fillStyle = "rgba(" + feuilles[Math.floor(R() * feuilles.length)] + ",0.85)"; g.beginPath(); g.ellipse(0, 0, 3.5 + R() * 4, 2 + R() * 2.2, 0, 0, 6.283); g.fill(); g.restore();
        }
        // sous les souches et les troncs : terre sombre ; sous les buissons : ombre
        for (const o of obstacles) tache(g, px(o.x), pz(o.z), (o.r + 1.6) * ech, "52,34,20", 0.6);
        for (const b of buissons) tache(g, px(b.x), pz(b.z), (b.r + 1.6) * ech, b.type === "fougere" ? "50,84,40" : "90,50,24", 0.8);
        g.restore();
        tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(48,30,16,0.65)"; g.stroke();
      });

      // ----- souches basses : tronc coupé, cercles du bois sur le dessus, mousse, champignons -----
      instances(new THREE.CylinderGeometry(0.88, 1.0, 1, 12), 0xffffff, souches.length, i => { const s = souches[i]; return { x: s.x, y: 0.5, z: s.z, sx: s.r, sy: 1.0, sz: s.r, couleur: 0x6e4a2a }; });
      instances(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 14), 0xffffff, souches.length, i => { const s = souches[i]; return { x: s.x, y: 1.02, z: s.z, sx: s.r, sy: 1, sz: s.r, couleur: 0xd7b27a }; });
      instances(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 14), 0xffffff, souches.length, i => { const s = souches[i]; return { x: s.x, y: 1.08, z: s.z, sx: s.r * 0.9, sy: 1, sz: s.r * 0.9, couleur: 0xb98f58 }; });
      instances(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12), 0xffffff, souches.length, i => { const s = souches[i]; return { x: s.x, y: 1.12, z: s.z, sx: s.r * 0.9, sy: 1, sz: s.r * 0.9, couleur: 0x9a7040 }; });
      instances(new THREE.SphereGeometry(0.4, 8, 5), 0xffffff, souches.length * 4, i => { const s = souches[i % souches.length], a = Math.floor(i / souches.length) * 1.7 + s.x; return { x: s.x + Math.cos(a) * s.r * 0.8, y: 0.2, z: s.z + Math.sin(a) * s.r * 0.8, sx: 0.9, sy: 0.5, sz: 0.8, couleur: 0x5f8a3a }; });
      // troncs couchés (mousse dessus)
      instances(new THREE.CylinderGeometry(0.7, 0.8, 4.6, 9), 0xffffff, bois.length, i => { const t = bois[i]; return { x: t.x, y: 0.75, z: t.z, sx: 1, sy: 1, sz: 1, rz: Math.PI / 2, ry: -t.ang, couleur: 0x6a4626 }; });
      instances(new THREE.SphereGeometry(1, 8, 5), 0xffffff, bois.length * 3, i => { const t = bois[i % bois.length], k = Math.floor(i / bois.length) - 1; return { x: t.x + Math.cos(t.ang) * k * 1.5, y: 1.35, z: t.z + Math.sin(t.ang) * k * 1.5, sx: 0.9, sy: 0.3, sz: 0.5, ry: -t.ang, couleur: 0x6a9a3e }; });
      // ----- buissons : fougères (feuilles longues) et buissons roux -----
      const roux = buissons.filter(b => b.type === "roux"), ferns = buissons.filter(b => b.type === "fougere");
      C.buissonsBoules(roux, [0xc2561f, 0xd9822b, 0xb04a1f, 0xe0a030, 0x9a5a22], 9, 0.36);
      const frondes = [];
      for (const b of ferns) for (let k = 0; k < 60; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.78; frondes.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, a: R() * 6.28, h: 1.0 + R() * 0.7 }); }
      instances(new THREE.ConeGeometry(0.26, 1.7, 4), 0xffffff, frondes.length, i => { const f = frondes[i]; return { x: f.x, y: f.h * 0.5, z: f.z, sx: 1.5, sy: f.h / 1.7 * 1.2, sz: 0.6, ry: -f.a, rz: -0.75, couleur: teinte([0x3f8f3a, 0x55a043, 0x6aa84a, 0x4a8a38, 0x8a9a3a]) }; });
      const pts = [];
      for (const b of roux) for (let k = 0; k < 8; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * b.r * 0.75; pts.push({ x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d }); }
      instances(new THREE.SphereGeometry(0.15, 6, 4), 0xffffff, pts.length, i => ({ x: pts[i].x, y: 1.2 + R() * 0.5, z: pts[i].z, sx: 1, sy: 1, sz: 1, couleur: teinte([0xb3262a, 0xf0c64a, 0x7a3a22]) }));
      // ----- champignons : paquets de trois, près des souches et un peu partout (jamais sur les places de départ) -----
      const champs = [];
      for (const s of souches) for (let k = 0; k < 3; k++) champs.push({ x: s.x + Math.cos(k * 2.1 + 0.8) * (s.r + 0.7), z: s.z + Math.sin(k * 2.1 + 0.8) * (s.r + 0.7), s: 0.9 + R() * 0.5 });
      for (let i = 0; i < 24; i++) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1.8) && !(Math.abs(x) > 21 && Math.abs(z) < 7) && Math.abs(z - chemin(x)) > 3) champs.push({ x, z, s: 0.7 + R() * 0.5 }); }
      instances(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 6), 0xefe6d0, champs.length, i => ({ x: champs[i].x, y: 0.25 * champs[i].s, z: champs[i].z, sx: champs[i].s, sy: champs[i].s, sz: champs[i].s }));
      instances(new THREE.SphereGeometry(0.3, 10, 6, 0, 6.283, 0, 1.57), 0xffffff, champs.length, i => ({ x: champs[i].x, y: 0.45 * champs[i].s, z: champs[i].z, sx: champs[i].s, sy: champs[i].s, sz: champs[i].s, couleur: teinte([0xc0392b, 0xe0792a, 0xd2a36a, 0xb8322e]) }));
      instances(new THREE.SphereGeometry(0.045, 5, 4), 0xfff8e8, champs.length * 3, i => { const c = champs[i % champs.length], k = Math.floor(i / champs.length), a = k * 2.1 + i; return { x: c.x + Math.cos(a) * 0.14 * c.s, y: 0.64 * c.s, z: c.z + Math.sin(a) * 0.14 * c.s, sx: c.s, sy: c.s, sz: c.s }; });
      // ----- feuilles qui traînent (en volume léger), cailloux moussus au bord, arbres d'automne autour -----
      const fe = [];
      while (fe.length < 170) { const x = (R() * 2 - 1) * A, z = (R() * 2 - 1) * B; if (dedans(x, z, 1)) fe.push({ x, z }); }
      instances(new THREE.PlaneGeometry(0.42, 0.3), 0xffffff, fe.length, i => ({ x: fe[i].x, y: 0.05 + R() * 0.03, z: fe[i].z, sx: 1, sy: 1, sz: 1, rx: -Math.PI / 2, rz: R() * 6.28, couleur: teinte([0xd9822b, 0xc0572a, 0xe0b030, 0x9a4a24, 0xb8381f]) }), { side: THREE.DoubleSide });
      const murs = [];
      for (let i = 0; i < 90; i++) { const t = i / 90 * Math.PI * 2 + R() * 0.03, p = pointBord(t, 1, 0.8 + R() * 0.5, 0.8 + R() * 0.5); murs.push({ x: p[0], z: p[1], s: 0.5 + R() * 0.6 }); }
      instances(new THREE.DodecahedronGeometry(1, 0), 0xffffff, murs.length, i => { const b = murs[i]; return { x: b.x, y: b.s * 0.35, z: b.z, sx: b.s * 1.1, sy: b.s * 0.7, sz: b.s, ry: R() * 6, couleur: teinte([0x7d7a6a, 0x6f7560, 0x8a8678, 0x5f6a4e]) }; });
      const arbres = [];
      for (let i = 0; i < 72; i++) { const t = i / 72 * Math.PI * 2 + R() * 0.08, p = pointBord(t, 1, 2.8 + R() * 6.5, 2.8 + R() * 6.5); arbres.push({ x: p[0], z: p[1], s: 1.2 + R() * 0.9 }); }
      for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2 + R() * 0.15, p = pointBord(t, 1, 9 + R() * 9, 9 + R() * 9); arbres.push({ x: p[0], z: p[1], s: 1.6 + R() * 1.1 }); }
      const autom = [0xd9822b, 0xc0572a, 0xe0b030, 0xa8441f, 0x8a8a2a, 0xcf6a28];
      instances(new THREE.CylinderGeometry(0.28, 0.42, 3, 6), 0x4e3620, arbres.length, i => ({ x: arbres[i].x, y: 1.5 * arbres[i].s, z: arbres[i].z, sx: arbres[i].s, sy: arbres[i].s, sz: arbres[i].s }));
      instances(new THREE.IcosahedronGeometry(2.1, 1), 0xffffff, arbres.length, i => ({ x: arbres[i].x, y: 4.1 * arbres[i].s, z: arbres[i].z, sx: arbres[i].s, sy: arbres[i].s * 0.95, sz: arbres[i].s, ry: R() * 6.28, couleur: teinte(autom) }));
      instances(new THREE.IcosahedronGeometry(1.5, 1), 0xffffff, arbres.length, i => ({ x: arbres[i].x + 0.5 * arbres[i].s, y: 5.6 * arbres[i].s, z: arbres[i].z - 0.3 * arbres[i].s, sx: arbres[i].s, sy: arbres[i].s, sz: arbres[i].s, couleur: teinte(autom) }));

      // ----- Codeur 311 : troncs couchés en barrage, tas de bûches, souche en plus -----
      {
        const D = decor(THREE, C.groupe, C.garder, R, obstacles);
        D.tronc(-3.5, -4, 1.2, 5.5, 0.8, 0x6e4a2a); D.tronc(-7, 10.5, -0.4, 6, 0.8, 0x7a5430);
        D.buches(-3, 16.5, 1.5, 16.5, { h: 1.7 });                                 // le tas de bûches du bûcheron
        D.fin();
      }
      return C.resultat(obstacles, buissons);
    },
  };
  // =====================================================================================================
  // Codeur 311 : trois nouvelles cartes avec de vrais murs (village, carrière, jardin d'hiver)
  // =====================================================================================================
  // des arbres tout autour du terrain (décor hors du terrain) : tronc + couronne, regroupés en instances
  function arbresAutour(D, R, palette, nPetits, nGrands) {
    const arbres = [];
    for (let i = 0; i < nPetits; i++) { const t = i / nPetits * Math.PI * 2 + R() * 0.08, p = pointBord(t, 1, 2.8 + R() * 6.5, 2.8 + R() * 6.5); arbres.push({ x: p[0], z: p[1], s: 1.2 + R() * 0.9 }); }
    for (let i = 0; i < nGrands; i++) { const t = i / nGrands * Math.PI * 2 + R() * 0.15, p = pointBord(t, 1, 9 + R() * 9, 9 + R() * 9); arbres.push({ x: p[0], z: p[1], s: 1.6 + R() * 1.1 }); }
    for (const a of arbres) {
      D.cyl(a.x, 1.5 * a.s, a.z, 0.36 * a.s, 3 * a.s, 0, 0, 0, 0x6b4a2b);
      D.bosse(a.x, 4.1 * a.s, a.z, 2.1 * a.s, 2.0 * a.s, 2.1 * a.s, D.teinte(palette));
      D.bosse(a.x + 0.5 * a.s, 5.6 * a.s, a.z - 0.3 * a.s, 1.5 * a.s, 1.45 * a.s, 1.5 * a.s, D.teinte(palette));
    }
  }

  // ---------------------------------------------------------------------------------------------------
  // LE VILLAGE : herbe, deux chemins qui se croisent sur une place pavée avec un puits, murets de jardin, charrettes, foin
  // ---------------------------------------------------------------------------------------------------
  ARENE_CARTES.village = {
    id: "village",
    nom: "Le village",
    texte: "Une place de village avec un puits : des murets de pierre, des charrettes, des balles de foin et des haies pour se cacher.",
    ciel: 0xbfe3f5,
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const C = preparer(THREE, parent, 311);
      const { R, tache } = C;
      const buissons = [], obstacles = [];
      C.paire(buissons, -14, -10.2, 2.4); C.paire(buissons, -10, 13, 3.1); C.paire(buissons, -12, 6.5, 2.4); C.paire(buissons, 0, -14.5, 2.8);
      C.paire(buissons, -21, -14, 2.6); C.paire(buissons, -4.5, 14.5, 2.2);

      C.sol(120, 84, 1560, 1092, ({ g, W, H, px, pz, ech, tracerBord }) => {
        g.fillStyle = "#4f7a38"; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 300; i++) tache(g, R() * W, R() * H, 30 + R() * 70, R() < 0.5 ? "70,110,50" : "96,140,60", 0.35);
        tracerBord(1, 1.6); g.fillStyle = "#6a8f45"; g.fill();                 // la haie basse du bord
        g.save(); tracerBord(1, 0); g.clip();
        g.fillStyle = "#86bf58"; g.fillRect(0, 0, W, H);                         // herbe
        for (let i = 0; i < 520; i++) tache(g, R() * W, R() * H, 24 + R() * 70, R() < 0.5 ? "150,206,92" : "98,160,66", 0.2 + R() * 0.15);
        // jardins potagers : rangs de terre et de légumes dans les coins en L
        for (const s of [-1, 1]) {
          const x0 = px(s * 18), x1 = px(s * 10.7), y0 = pz(s * 12.3), y1 = pz(s * 5.7);
          g.fillStyle = "#7a5a3a"; g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let k = 0; k < 8; k++) { const x = Math.min(x0, x1) + (k + 0.5) / 8 * Math.abs(x1 - x0); g.fillStyle = k % 2 ? "#5e8f3a" : "#4a7a30"; g.fillRect(x - 7, Math.min(y0, y1) + 6, 14, Math.abs(y1 - y0) - 12); }
        }
        // chemins de terre : l'un va d'une équipe à l'autre, l'autre le coupe en haut-bas
        function chemin(x1, z1, x2, z2, largeur, couleur, flou) { g.save(); g.lineCap = "round"; g.strokeStyle = couleur; g.lineWidth = largeur * ech; g.shadowColor = couleur; g.shadowBlur = flou; g.beginPath(); g.moveTo(px(x1), pz(z1)); g.lineTo(px(x2), pz(z2)); g.stroke(); g.restore(); }
        for (const [l, c, f] of [[8, "rgba(150,118,70,0.5)", 22], [6.2, "rgba(201,168,108,0.95)", 10], [3.4, "rgba(214,184,124,0.9)", 6]]) { chemin(-33, 0, 33, 0, l, c, f); chemin(0, -22, 0, 22, l * 0.85, c, f); }
        // la place pavée
        g.fillStyle = "#a59f90"; g.beginPath(); g.arc(px(0), pz(0), 7 * ech, 0, 6.283); g.fill();
        for (let i = 0; i < 900; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 6.7 * ech; g.fillStyle = ["#b9b3a3", "#c4beaf", "#948e80", "#aaa494"][Math.floor(R() * 4)]; g.fillRect(px(0) + Math.cos(a) * d - 5, pz(0) + Math.sin(a) * d - 3.5, 10, 7); }
        g.lineWidth = 4; g.strokeStyle = "rgba(90,84,72,0.8)"; g.beginPath(); g.arc(px(0), pz(0), 7 * ech, 0, 6.283); g.stroke();
        for (const s of [-1, 1]) tache(g, px(s * 25.5), pz(0), 7.5 * ech, "214,184,124", 0.9);   // places de terre des équipes
        for (const b of buissons) tache(g, px(b.x), pz(b.z), (b.r + 1.4) * ech, "46,98,44", 0.7);
        for (let i = 0; i < 3000; i++) { g.fillStyle = R() < 0.5 ? "rgba(60,120,48,0.45)" : "rgba(170,220,110,0.45)"; g.fillRect(R() * W, R() * H, 2, 3); }
        g.restore();
        tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(60,48,34,0.55)"; g.stroke();
      });

      const D = decor(THREE, C.groupe, C.garder, R, obstacles);
      D.puits(0, 0, { seul: true });                                            // le puits au milieu de la place
      D.muret(-10.5, -5.5, -10.5, -12.5, { h: 1.3, ep: 1.2 }); D.muret(-10.5, -5.5, -18, -5.5, { h: 1.3, ep: 1.2 });   // mur en L du potager
      D.muret(-5.2, -8, -5.2, -15.5, { h: 1.1, ep: 1.1 });                      // muret du bord de la place
      D.charrette(-6.5, 8.5, 0.35);                                            // charrette à foin
      D.foin(-19, 13.2, 0.3); D.foin(-17.4, 14.2, 1.0);                         // balles de foin
      D.caisse(-14, 0, { s: 1.6, ry: 0.2, pile: true }); D.caisse(-7.5, 2.4, { s: 1.4, ry: -0.3 });   // étal de marché
      arbresAutour(D, R, [0x4a9d44, 0x3a8d3a, 0x5aae46, 0x2f7d32, 0x6ab04c], 64, 36);
      D.fin();
      C.buissonsBoules(buissons, [0x3f8f3a, 0x4ea043, 0x377f34, 0x5aae4c], 9, 0.36);
      return C.resultat(obstacles, buissons);
    },
  };

  // ---------------------------------------------------------------------------------------------------
  // LA CARRIÈRE : gravier gris, deux voies de rails avec des wagonnets, dalles de roche, murs de pierre taillée, caisses
  // ---------------------------------------------------------------------------------------------------
  ARENE_CARTES.carriere = {
    id: "carriere",
    nom: "La carrière",
    texte: "Une vieille carrière de pierre : des rails et des wagonnets, des murs taillés, des caisses et des touffes de ronces pour se cacher.",
    ciel: 0xc9d3da,
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const C = preparer(THREE, parent, 3111);
      const { R, tache } = C;
      const buissons = [], obstacles = [];
      C.paire(buissons, -9.5, 14.5, 3.0); C.paire(buissons, -17, -16.5, 2.2); C.paire(buissons, -4, 14.5, 2.2); C.paire(buissons, -21, -10, 2.3);

      C.sol(120, 84, 1560, 1092, ({ g, W, H, px, pz, ech, tracerBord }) => {
        g.fillStyle = "#6f6a63"; g.fillRect(0, 0, W, H);                       // la falaise autour
        for (let i = 0; i < 360; i++) tache(g, R() * W, R() * H, 24 + R() * 70, R() < 0.5 ? "96,90,82" : "70,66,60", 0.4);
        tracerBord(1, 1.5); g.fillStyle = "#58534d"; g.fill();                 // pied de falaise sombre
        g.save(); tracerBord(1, 0); g.clip();
        g.fillStyle = "#aaa397"; g.fillRect(0, 0, W, H);                         // gravier
        for (let i = 0; i < 560; i++) tache(g, R() * W, R() * H, 22 + R() * 70, ["128,122,112", "190,182,168", "156,132,100", "112,108,100"][Math.floor(R() * 4)], 0.2 + R() * 0.18);
        // la fosse : une cuvette plus sombre au milieu (décor)
        g.save(); g.translate(px(0), pz(0)); g.scale(1.5, 1); const d = g.createRadialGradient(0, 0, 3 * ech, 0, 0, 9.5 * ech); d.addColorStop(0, "rgba(96,90,82,0.85)"); d.addColorStop(1, "rgba(96,90,82,0)"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 9.5 * ech, 0, 6.283); g.fill(); g.restore();
        // pistes de terre rouille le long des rails
        for (const z of [-9, 9]) { g.save(); g.lineCap = "round"; g.strokeStyle = "rgba(150,106,70,0.5)"; g.lineWidth = 4.5 * ech; g.shadowColor = "rgba(150,106,70,0.7)"; g.shadowBlur = 16; g.beginPath(); g.moveTo(px(-22), pz(z)); g.lineTo(px(22), pz(z)); g.stroke(); g.restore(); }
        for (const s of [-1, 1]) tache(g, px(s * 25.5), pz(0), 7.5 * ech, "214,206,190", 0.9);
        for (let i = 0; i < 3600; i++) { const rr = 1.5 + R() * 3; g.fillStyle = ["rgba(100,96,90,0.7)", "rgba(190,184,170,0.7)", "rgba(140,128,110,0.7)"][Math.floor(R() * 3)]; g.beginPath(); g.ellipse(R() * W, R() * H, rr * 1.3, rr, R() * 3, 0, 6.283); g.fill(); }
        for (const b of buissons) tache(g, px(b.x), pz(b.z), (b.r + 1.4) * ech, "74,70,52", 0.6);
        g.restore();
        tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(50,46,40,0.65)"; g.stroke();
      });

      const D = decor(THREE, C.groupe, C.garder, R, obstacles), PIERRE = [0x8d8a83, 0x7f7c76, 0x9a968c, 0x74716b];
      D.rail(-21, -9, 21, -9);                                                  // deux voies (la seconde est le demi-tour de la première)
      D.wagonnet(-14, -9, 0); D.wagonnet(8, -9, 0);
      D.muret(-12.5, 4.2, -12.5, 7.6, { h: 1.6, ep: 1.5, cols: PIERRE, capc: 0xa9a69c });          // gradin de pierre taillée, au bord de la voie
      D.muret(-20, -14, -14, -14, { h: 1.5, ep: 1.4, cols: PIERRE, capc: 0xa9a69c }); D.muret(-20, -14, -20, -17, { h: 1.5, ep: 1.4, cols: PIERRE, capc: 0xa9a69c });   // coin de pierre, en L
      D.rocherPlat(0, 0, 2.2, { seul: true, cols: PIERRE }); D.rocherPlat(-6, -15.5, 1.6, { cols: PIERRE });
      D.caisse(-20, 12.5, { s: 1.6, ry: 0.2, pile: true }); D.caisse(-18.2, 13.8, { s: 1.5, ry: 0.7 }); D.caisse(-18.8, 11.1, { s: 1.4, ry: -0.3 });
      D.caisse(-9, -13, { s: 1.5, ry: 0.5 });
      D.barriere(-1, 17, 4, 17, { cols: [0xc0502a, 0xe9e2d0], lisse: 0xd9d2c0 });   // barrière de chantier au bord de la fosse
      // tas de gravier et gros blocs au bord (décor : falaise)
      const au = [];
      for (let i = 0; i < 54; i++) { const t = i / 54 * 6.283 + R() * 0.12, p = pointBord(t, 1, 3 + R() * 10, 3 + R() * 10); au.push({ x: p[0], z: p[1], s: 1.4 + R() * 3.2 }); }
      for (const a of au) D.bosse(a.x, a.s * 0.55, a.z, a.s, a.s * 0.8, a.s * 0.95, D.teinte([0x7d7a73, 0x6a6862, 0x8d8a83, 0x5f5c56]));
      for (let i = 0; i < 18; i++) { const x = (R() * 2 - 1) * 22, z = (R() * 2 - 1) * 15; if (dedans(x, z, 3) && !(Math.abs(x) > 17 && Math.abs(z) < 10) && Math.hypot(x, z) > 5) D.bosse(x, 0.2, z, 1.0 + R(), 0.35, 0.9 + R() * 0.6, D.teinte([0x9a968c, 0x8a867e, 0xb4afa4])); }
      D.fin();
      C.buissonsBoules(buissons, [0x6a6a3a, 0x7d7a44, 0x5a5a34, 0x8a7a4a], 8, 0.34);   // ronces et genêts secs
      return C.resultat(obstacles, buissons);
    },
  };

  // ---------------------------------------------------------------------------------------------------
  // LE JARDIN D'HIVER : neige, étang gelé au milieu, murs de neige, bonhommes de neige, sapins serrés
  // ---------------------------------------------------------------------------------------------------
  ARENE_CARTES.jardin = {
    id: "jardin",
    nom: "Le jardin d'hiver",
    texte: "Un jardin sous la neige : un étang gelé au milieu, des murs de neige, des bonhommes de neige et des sapins pour se cacher.",
    ciel: 0xdde9f2,
    demi: { a: A, b: B },
    construire(THREE, parent) {
      const C = preparer(THREE, parent, 31111);
      const { R, tache } = C;
      const buissons = [], obstacles = [];
      C.paire(buissons, -10.5, 1.5, 2.5); C.paire(buissons, -9.5, 15, 2.9); C.paire(buissons, -21.5, -13.5, 2.8); C.paire(buissons, -1.5, -14, 2.6); C.paire(buissons, -13, 7.5, 2.0);

      C.sol(120, 84, 1560, 1092, ({ g, W, H, px, pz, ech, tracerBord }) => {
        g.fillStyle = "#c9dde8"; g.fillRect(0, 0, W, H);                       // neige profonde autour
        for (let i = 0; i < 300; i++) tache(g, R() * W, R() * H, 30 + R() * 80, R() < 0.5 ? "255,255,255" : "170,200,220", 0.4);
        tracerBord(1, 1.6); g.fillStyle = "#e7f1f7"; g.fill();
        g.save(); tracerBord(1, 0); g.clip();
        g.fillStyle = "#f4f9fb"; g.fillRect(0, 0, W, H);                         // neige fraîche
        for (let i = 0; i < 520; i++) tache(g, R() * W, R() * H, 24 + R() * 70, R() < 0.5 ? "200,222,236" : "255,255,255", 0.25 + R() * 0.15);
        // allées déneigées en croix (dalles gris-bleu)
        function allee(x1, z1, x2, z2, l, c) { g.save(); g.lineCap = "round"; g.strokeStyle = c; g.lineWidth = l * ech; g.beginPath(); g.moveTo(px(x1), pz(z1)); g.lineTo(px(x2), pz(z2)); g.stroke(); g.restore(); }
        allee(-30, 0, 30, 0, 6.4, "rgba(150,170,184,0.5)"); allee(-30, 0, 30, 0, 5, "rgba(176,192,202,0.9)");
        allee(-14, -13, 14, 13, 3.4, "rgba(150,170,184,0.35)"); allee(-14, 13, 14, -13, 3.4, "rgba(150,170,184,0.35)");
        // l'étang gelé
        g.save(); g.translate(px(0), pz(0)); g.scale(1.3, 1);
        const e = g.createRadialGradient(0, 0, 0, 0, 0, 5.2 * ech); e.addColorStop(0, "#c8ebf6"); e.addColorStop(0.8, "#9fd4e8"); e.addColorStop(1, "#7fbdd6");
        g.fillStyle = "rgba(120,160,185,0.5)"; g.beginPath(); g.arc(0, 0, 5.7 * ech, 0, 6.283); g.fill(); g.fillStyle = e; g.beginPath(); g.arc(0, 0, 5 * ech, 0, 6.283); g.fill();
        g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 2; for (let i = 0; i < 16; i++) { g.beginPath(); const a = R() * 6.283, r0 = R() * 3 * ech; g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a + 0.6) * (r0 + 40 + R() * 70), Math.sin(a + 0.6) * (r0 + 40 + R() * 70)); g.stroke(); }
        g.restore();
        for (const s of [-1, 1]) tache(g, px(s * 25.5), pz(0), 7.5 * ech, "255,255,255", 0.95);
        for (const b of buissons) tache(g, px(b.x), pz(b.z), (b.r + 1.4) * ech, "120,160,170", 0.55);
        for (let i = 0; i < 700; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(R() * W, R() * H, 3, 3); }
        g.restore();
        tracerBord(1, 0); g.lineWidth = 5; g.strokeStyle = "rgba(110,140,160,0.6)"; g.stroke();
      });

      const D = decor(THREE, C.groupe, C.garder, R, obstacles), ROC = [0x9a9ea0, 0x888c8e, 0xa8acae];
      D.neige(-14, -11, -7, -11, { h: 1.5, ep: 1.6 }); D.neige(-7, -11, -7, -6.5, { h: 1.5, ep: 1.6 });   // mur de neige en L
      D.neige(-6, 5.5, -1.5, 10, { h: 1.4, ep: 1.5 });                          // mur de neige en diagonale
      D.neige(-16, -14.5, -11, -14.5, { h: 1.4, ep: 1.5 });                     // petit fort au bord
      D.bonhomme(-17, 6); D.bonhomme(-3.5, -10);
      D.rocherPlat(-13, 12.5, 1.6, { cols: ROC });
      D.barriere(-19, 14, -15, 15, { cols: [0x5e4a34, 0x6e5a40], lisse: 0x8a7a64 });   // petite clôture du jardin, au fond
      // sapins enneigés autour (décor) : une couronne de cônes
      const ar = [];
      for (let i = 0; i < 80; i++) { const t = i / 80 * 6.283 + R() * 0.1, p = pointBord(t, 1, 2.6 + R() * 12, 2.6 + R() * 12); ar.push({ x: p[0], z: p[1], s: 1.2 + R() * 1.1 }); }
      for (const a of ar) {
        D.cyl(a.x, 0.8 * a.s, a.z, 0.3 * a.s, 1.6 * a.s, 0, 0, 0, 0x5a3e22);
        D.bosse(a.x, 0.2, a.z, 1.3 * a.s, 0.3, 1.3 * a.s, 0xeef5f9);
        D.cone(a.x, 2.4 * a.s, a.z, 1.7 * a.s, 3.2 * a.s, 0x2f5a46); D.cone(a.x, 3.5 * a.s, a.z, 1.25 * a.s, 2.4 * a.s, 0x3a6a50); D.cone(a.x, 4.5 * a.s, a.z, 0.8 * a.s, 1.8 * a.s, 0x41755a);
        D.cone(a.x, 2.0 * a.s, a.z, 1.5 * a.s, 1.0 * a.s, 0xf2f8fb); D.cone(a.x, 3.2 * a.s, a.z, 1.0 * a.s, 0.9 * a.s, 0xf2f8fb);
      }
      D.sapins(buissons);
      D.fin();
      return C.resultat(obstacles, buissons);
    },
  };
})();
