// effets.js : animations 3D des attaques et des moments de combat.
// Des gestes naturels (eau, flamme, cailloux, feuilles, boue, vent, petite décharge, éclats de métal, flocons) :
// jamais de magie. Aucune lumière dynamique ; peu de petits objets (au plus ~40), partagés par géométrie et
// matériau, retirés de la scène et libérés (dispose) à la fin de chaque animation.
//
// INTERFACE (tout est global, THREE doit être chargé ; creatures.js fournit ATTAQUES) :
//   jouerAttaque(scene, lanceurObjet, cibleObjet, nomAttaque) -> Promise (0,9 à 1,2 s)
//        selon ATTAQUES[nom].element et .puissance ; sans puissance = soutien (gonfle, boule, étire, sieste...).
//   jouerTouche(scene, cibleObjet, efficacite)  -> Promise (~0,5 s) ; efficacite > 1 = plus fort, < 1 = plus doux.
//   jouerKO(scene, objet)                       -> Promise (~1,5 s) ; la créature reste couchée (le jeu la retire ensuite).
//   jouerPanier(scene, depart, cibleObjet, reussi) -> Promise (~3 s) ; depart = THREE.Vector3 monde.
//        Réussi : la créature reste cachée (visible=false) pour que le jeu l'ajoute à l'équipe.
//        Raté : la créature ressort (visible, échelle d'origine).
//   jouerEvolution(scene, objetAvant, objetApres) -> Promise (~2,6 s) ; objetApres doit être placé comme objetAvant ;
//        s'il n'a pas de parent, il est ajouté à la scène. À la fin objetAvant est invisible (à retirer par le jeu).
//   jouerNiveau(scene, objet)                   -> Promise (~1,3 s).
// Les aides internes sont préfixées par e_. Les objets animés retrouvent leur échelle d'origine à la fin
// (leur position n'est jamais modifiée, sauf le K.-O. qui couche la créature).

function e_pos(o, dy) {
  const v = new THREE.Vector3();
  o.updateWorldMatrix(true, false);
  o.getWorldPosition(v);
  v.y += dy || 0;
  return v;
}
function e_h(o) {
  if (o.userData && o.userData.h) return o.userData.h;
  const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  return s.y || 1;
}
function e_sans_accent(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function e_alea(a, b) { return a + Math.random() * (b - a); }
function e_lisse(k) { return k * k * (3 - 2 * k); }
// feuille / pétale : losange arrondi, deux tons de part et d'autre de la nervure (couleurs de sommets)
function e_feuilleGeo() {
  const L = [-0.5, 0], a = [-0.2, 0.24], b = [0.2, 0.24], R = [0.5, 0], c = [0.2, -0.24], d = [-0.2, -0.24];
  const tris = [[L, a, b, 1], [L, b, R, 1], [L, c, R, 0.68], [L, d, c, 0.68]];
  const pos = [], col = [];
  for (const t of tris) for (let i = 0; i < 3; i++) { pos.push(t[i][0], t[i][1], 0); col.push(t[3], t[3], t[3]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3));
  return g;
}
// segment épais (cylindre) entre deux points ; m = Mesh du cylindre "cyl"
const E_Y = new THREE.Vector3(0, 1, 0), E_tmp = new THREE.Vector3();
function e_segment(m, P, Q, r) {
  E_tmp.subVectors(Q, P);
  const l = E_tmp.length();
  if (l < 1e-4) { m.visible = false; return; }
  m.visible = true;
  m.position.set((P.x + Q.x) / 2, (P.y + Q.y) / 2, (P.z + Q.z) / 2);
  m.quaternion.setFromUnitVectors(E_Y, E_tmp.multiplyScalar(1 / l));
  m.scale.set(r * 2, l * 1.12, r * 2);
}
function e_chaine(ctx, n, col) {
  const ms = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(ctx.geo("cyl"), ctx.mat(col)); m.visible = false; ctx.root.add(m); ms.push(m); }
  return ms;
}
function e_arc(A, B, k, h, out) {
  out.set(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k + h * 4 * k * (1 - k), A.z + (B.z - A.z) * k);
  return out;
}

// Moteur : un groupe racine, des particules (petits meshes), des mises à jour, un nettoyage final.
function e_run(scene, dur, build) {
  return new Promise(resolve => {
    const root = new THREE.Group();
    scene.add(root);
    const geos = {}, mats = {}, propres = [], parts = [], ups = [], fins = [], sprites = {};
    const ctx = {
      root, dur, ups, fins, boost: 1,
      geo(n) {
        if (geos[n]) return geos[n];
        const g = n === "sphere" ? new THREE.SphereGeometry(1, 6, 5)
          : n === "tetra" ? new THREE.TetrahedronGeometry(1)
          : n === "leaf" ? e_feuilleGeo()
          : n === "cyl" ? new THREE.CylinderGeometry(0.5, 0.5, 1, 6)
          : n === "cone" ? new THREE.ConeGeometry(0.5, 1, 5)
          : n === "sphere2" ? new THREE.SphereGeometry(1, 16, 12)
          : n === "ring" ? new THREE.RingGeometry(0.75, 1, 18)
          : n === "disc" ? new THREE.CircleGeometry(1, 14)
          : new THREE.BoxGeometry(1, 1, 1);
        return (geos[n] = g);
      },
      mat(c, opts) {
        const cle = c + (opts ? JSON.stringify(opts) : "");
        if (!mats[cle]) mats[cle] = new THREE.MeshBasicMaterial(Object.assign({ color: c, side: THREE.DoubleSide }, opts || {}));
        return mats[cle];
      },
      own(x) { propres.push(x); return x; },
      // spec : t0,t1 (fractions de la durée), pos(k,v), size, sc[3], spin[3], env ("pop" | "shrink" | "grow"), flat, aim
      addMesh(m, spec) {
        const p = Object.assign({ size: 0.1, sc: [1, 1, 1], env: "pop", v: new THREE.Vector3() }, spec);
        p.m = m; m.visible = false;
        if (p.flat) m.rotation.x = -Math.PI / 2;
        if (p.aim) m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), p.aim.clone().normalize());
        if (p.rot0) m.rotation.set(p.rot0[0], p.rot0[1], p.rot0[2]);
        root.add(m); parts.push(p);
        return m;
      },
      add(g, c, spec, opts) { return ctx.addMesh(new THREE.Mesh(ctx.geo(g), ctx.mat(c, g === "leaf" ? Object.assign({ vertexColors: true }, opts || {}) : opts)), spec); },
      sprite(txt, col, spec) {
        const cle = txt + col;
        if (!sprites[cle]) {
          const cv = document.createElement("canvas"); cv.width = cv.height = 64;
          const g = cv.getContext("2d");
          g.font = "bold 50px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
          g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,0.9)"; g.strokeText(txt, 32, 34);
          g.fillStyle = col; g.fillText(txt, 32, 34);
          const tex = new THREE.CanvasTexture(cv);
          propres.push(tex);
          sprites[cle] = ctx.own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
        }
        return ctx.addMesh(new THREE.Sprite(sprites[cle]), spec);
      },
    };
    try { build(ctx); } catch (e) { console.error("effets.js", e); }
    const debut = performance.now();
    let fini = false;
    function fin() {
      if (fini) return; fini = true;
      for (const f of fins) { try { f(); } catch (e) { } }
      scene.remove(root);
      for (const g of Object.values(geos)) g.dispose();
      for (const m of Object.values(mats)) m.dispose();
      for (const x of propres) x.dispose();
      resolve();
    }
    function image() {
      if (fini) return;
      const t = performance.now() - debut, K = Math.min(1, t / dur);
      for (const p of parts) {
        const k = (K - p.t0) / (p.t1 - p.t0), m = p.m;
        if (k < 0 || k > 1) { m.visible = false; continue; }
        m.visible = true;
        p.pos(k, p.v); m.position.copy(p.v);
        const e = p.env === "shrink" ? 1 - k * k : p.env === "grow" ? Math.min(1, k * 3) : Math.min(1, k * 6) * Math.min(1, (1 - k) * 4);
        const s = p.size * e;
        m.scale.set(s * p.sc[0], s * p.sc[1], s * p.sc[2]);
        if (p.spin) m.rotation.set((p.rot0 ? p.rot0[0] : 0) + p.spin[0] * k, (p.rot0 ? p.rot0[1] : 0) + p.spin[1] * k, (p.rot0 ? p.rot0[2] : 0) + p.spin[2] * k);
      }
      for (const u of ups) u(K, t);
      if (t >= dur) fin(); else requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
    setTimeout(fin, dur + 1500); // filet de sécurité (onglet en arrière-plan)
  });
}

// flux de particules du point A vers B (arc, spirale, dispersion)
function e_flux(ctx, g, couleurs, n, A, B, o) {
  o = Object.assign({ t0: 0.1, t1: 0.5, vie: 0.35, arc: 0.2, taille: 0.08, spirale: 0, tours: 2, ecart: 0, monte: 0, scatter: 0, spin: null, sc: [1, 1, 1], env: "pop" }, o);
  const dir = new THREE.Vector3().subVectors(B, A);
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
  for (let i = 0; i < n; i++) {
    const a = o.t0 + (o.t1 - o.t0) * (n > 1 ? i / (n - 1) : 0);
    const ph = Math.random() * 6.28, off = e_alea(-1, 1) * o.ecart, tail = o.taille * 1.7 * ctx.boost * e_alea(0.7, 1.3);
    const sx = e_alea(-1, 1) * o.scatter, sz = e_alea(-1, 1) * o.scatter;
    const A2 = A.clone(), B2 = B.clone();
    if (o.scatter) { A2.x += sx; A2.z += sz; B2.x += sx; B2.z += sz; }
    ctx.add(g, couleurs[i % couleurs.length], {
      t0: a, t1: Math.min(1, a + o.vie), size: tail, sc: o.sc, env: o.env,
      spin: o.spin ? o.spin.map(x => x * e_alea(0.6, 1.4)) : null,
      pos(k, v) {
        e_arc(A2, B2, o.arc2 ? k * k : k, o.arc, v);
        if (o.spirale) { const an = k * o.tours * 6.28 + ph; v.addScaledVector(perp, Math.cos(an) * o.spirale); v.y += Math.sin(an) * o.spirale; }
        v.addScaledVector(perp, off); v.y += o.monte * k;
      },
    });
  }
}
// éclaboussure / poussière qui part d'un point C
function e_eclat(ctx, g, couleurs, n, C, o) {
  o = Object.assign({ t0: 0.5, t1: 0.95, vie: 0.5, vitesse: 1, haut: 1.2, grav: 3, taille: 0.07, spin: null, sc: [1, 1, 1], env: "pop" }, o);
  const dureeS = ctx.dur / 1000;
  for (let i = 0; i < n; i++) {
    const a = o.t0 + (o.t1 - o.t0 - o.vie) * Math.random();
    const an = Math.random() * 6.28, sp = o.vitesse * e_alea(0.5, 1), vy = o.haut * e_alea(0.5, 1.1);
    const vx = Math.cos(an) * sp, vz = Math.sin(an) * sp;
    ctx.add(g, couleurs[i % couleurs.length], {
      t0: a, t1: a + o.vie, size: o.taille * 1.6 * ctx.boost * e_alea(0.7, 1.3), sc: o.sc, env: o.env,
      spin: o.spin ? o.spin.map(x => x * e_alea(-1, 1)) : null,
      pos(k, v) {
        const t = k * o.vie * dureeS;
        v.set(C.x + vx * t, C.y + vy * t - 0.5 * o.grav * t * t, C.z + vz * t);
      },
    });
  }
}
function e_anneau(ctx, c, C, t0, t1, rayon, y) {
  ctx.add("ring", c, { t0, t1, flat: true, size: 0.1, env: "shrink",
    pos(k, v) { v.set(C.x, y, C.z); this.size = 0.1 + rayon * Math.sqrt(k); } });
}
// échelle d'une créature animée par f(K, orig, o) ; l'échelle d'origine est rendue à la fin
function e_echelle(ctx, o, f) {
  const orig = o.scale.clone();
  ctx.ups.push(K => f(K, orig, o));
  ctx.fins.push(() => o.scale.copy(orig));
}

const E_ELEMENTS = {
  eau(ctx, A, B, s, n, grand, perp) {
    const c = [0x4aa8e8, 0x7cc4f2, 0xbfe6ff];
    e_flux(ctx, "sphere", c, n + (grand ? 6 : 0), A, B, { t0: 0.08, t1: 0.5, vie: 0.35, arc: 0.3 * s, taille: 0.07 * s, ecart: grand ? 0.35 : 0.04 });
    e_eclat(ctx, "sphere", c, n, B, { t0: 0.5, vitesse: 0.9 * s, haut: 1.6, taille: 0.06 * s });
    if (grand) { e_anneau(ctx, 0x7cc4f2, B, 0.45, 0.95, 1.6, B.y - 0.4); }
  },
  feu(ctx, A, B, s, n, grand, perp) {
    const c = [0xff8a1e, 0xffd23a, 0xe8431c];
    e_flux(ctx, "cone", c, n + (grand ? 8 : 0), A, B, { t0: 0.1, t1: 0.5, vie: 0.3, arc: 0.1, taille: 0.16 * s, ecart: grand ? 0.55 : 0.05, monte: 0.15, spirale: 0.04, spin: [0, 0, 5], env: "pop", sc: [1, 1.3, 1] });
    e_eclat(ctx, "sphere", c, Math.round(n * 0.7), B, { t0: 0.5, vitesse: 0.3 * s, haut: 1.1, grav: -0.5, taille: 0.1 * s, vie: 0.4 });
  },
  plante(ctx, A, B, s, n, grand, perp, nom) {
    const c = [0x58b04a, 0x8fd16a, 0x3f8f3a];
    if (/liane/.test(nom)) { e_liane(ctx, A, B, perp); return; }
    e_flux(ctx, "leaf", grand ? c.concat([0xf4a6c0, 0xfbd3e1]) : c, n + (grand ? 8 : 0), A, B, { t0: 0.08, t1: 0.5, vie: 0.4, arc: 0.15 * s, taille: 0.14 * s, spirale: grand ? 0.55 : 0.22, tours: grand ? 3 : 1.5, spin: [6, 5, 7] });
    e_eclat(ctx, "leaf", c, Math.round(n * 0.6), B, { t0: 0.5, vitesse: 0.7, haut: 0.9, grav: 1.2, taille: 0.12 * s, spin: [6, 6, 6] });
  },
  pierre(ctx, A, B, s, n, grand) {
    const c = [0x8a8a84, 0xa5a29a, 0x6f6c66];
    if (grand) {
      const hauteur = 3.2, hB = B.clone();
      e_flux(ctx, "tetra", c, n + 4, new THREE.Vector3(B.x, B.y + hauteur, B.z), B, { t0: 0.1, t1: 0.65, vie: 0.28, arc: 0, arc2: true, taille: 0.2 * s, scatter: 0.6, spin: [5, 4, 3] });
    } else {
      e_flux(ctx, "tetra", c, n, A, B, { t0: 0.1, t1: 0.45, vie: 0.3, arc: 0.7 * s, taille: 0.1 * s, ecart: 0.06, spin: [8, 6, 4] });
    }
    e_eclat(ctx, "sphere", [0xcfc8b8, 0xb8b0a0], Math.round(n * 0.7), B, { t0: 0.45, vitesse: 0.7, haut: 0.9, grav: 0.5, taille: 0.12 * s, vie: 0.45 });
  },
  terre(ctx, A, B, s, n, grand) {
    const c = [0x7a5230, 0x5e3d22, 0x93663a];
    e_flux(ctx, "sphere", c, n + (grand ? 4 : 0), A, B, { t0: 0.08, t1: 0.45, vie: 0.35, arc: 0.45 * s, taille: 0.11 * s, ecart: 0.1, sc: [1, 0.75, 1] });
    e_eclat(ctx, "sphere", c, n, B, { t0: 0.45, vitesse: 0.9 * s, haut: 1.0, grav: 3.5, taille: 0.09 * s });
    if (grand) {
      e_anneau(ctx, 0x93663a, B, 0.35, 1, 2.6, B.y - 0.35);
      e_anneau(ctx, 0x7a5230, A, 0.3, 0.9, 2.2, A.y - 0.35);
      e_eclat(ctx, "sphere", [0xb9a07a, 0xa08560], 10, B, { t0: 0.4, vitesse: 1.6, haut: 0.5, grav: 1.5, taille: 0.14, vie: 0.5 });
    }
  },
  air(ctx, A, B, s, n, grand) {
    e_flux(ctx, "leaf", [0xb8c98a, 0x9fb86a, 0xd8cfa8], n + (grand ? 8 : 0), A, B, { t0: 0.08, t1: 0.5, vie: 0.35, arc: 0.1, taille: 0.16 * s, spirale: grand ? 0.6 : 0.25, tours: 2.5, spin: [9, 7, 8] });
    const dir = new THREE.Vector3().subVectors(B, A);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    for (let i = 0; i < 5 + (grand ? 4 : 0); i++) {
      const a = 0.08 + i * 0.05, yo = e_alea(-0.35, 0.45), po = e_alea(-0.4, 0.4) * (grand ? 2 : 1);
      ctx.add("box", i % 2 ? 0xffffff : 0xdff0f4, { t0: a, t1: a + 0.3, size: (grand ? 0.5 : 0.95) * s, sc: [1, 0.12, 0.12], aim: dir, env: "pop",
        pos(k, v) { e_arc(A, B, k, 0, v); v.y += yo; v.addScaledVector(perp, po); } });
    }
    e_eclat(ctx, "sphere", [0xe8e0d0, 0xd8cfb8], n, B, { t0: 0.45, vitesse: 1.0, haut: 0.4, grav: 0.2, taille: 0.07, vie: 0.45 });
  },
  electrique(ctx, A, B, s, n, grand) {
    const jaune = 0xffe14a, blanc = 0xfffbd0;
    const haut = grand ? new THREE.Vector3(B.x, B.y + 3.6, B.z) : A.clone();
    const pts = 9, P = [];
    for (let i = 0; i < pts; i++) P.push(new THREE.Vector3());
    const ext = e_chaine(ctx, pts - 1, jaune), noy = e_chaine(ctx, pts - 1, blanc);
    const rE = grand ? 0.2 : 0.13, rN = grand ? 0.08 : 0.05, amp = grand ? 0.4 : 0.5;
    const dir = new THREE.Vector3().subVectors(B, haut), perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    let dernier = -1;
    ctx.ups.push((K, t) => {
      const vis = K > 0.3 && K < 0.72, tick = Math.floor(t / 55), clig = vis && tick % 5 !== 4;
      if (!clig) { ext.forEach(m => m.visible = false); noy.forEach(m => m.visible = false); dernier = -1; return; }
      if (tick === dernier) return; dernier = tick;
      for (let i = 0; i < pts; i++) {
        const f = i / (pts - 1), j = (i === 0 || i === pts - 1) ? 0 : e_alea(-1, 1) * amp;
        P[i].set(haut.x + dir.x * f + perp.x * j, haut.y + dir.y * f + (j ? e_alea(-1, 1) * amp * 0.7 : 0), haut.z + dir.z * f + perp.z * j);
      }
      for (let i = 0; i < pts - 1; i++) { e_segment(ext[i], P[i], P[i + 1], rE); e_segment(noy[i], P[i], P[i + 1], rN); }
    });
    e_eclat(ctx, "box", [jaune, blanc], 6, A, { t0: 0.1, t1: 0.45, vie: 0.2, vitesse: 0.5, haut: 0.4, grav: 0, taille: 0.08, spin: [9, 9, 9] });
    e_eclat(ctx, "box", [jaune, blanc], n, B, { t0: 0.38, vitesse: 1.1 * s, haut: 1.0, grav: 3, taille: 0.06 * s, vie: 0.35, spin: [9, 9, 9] });
    ctx.add("sphere", blanc, { t0: 0.4, t1: 0.66, size: (grand ? 0.3 : 0.42) * s + 0.1, env: "pop", pos(k, v) { v.copy(B); } });
    for (let i = 0; i < 3; i++) ctx.add("box", jaune, { t0: 0.4, t1: 0.66, size: (grand ? 1.1 : 1.3) * s, sc: [1, 0.07, 0.07], rot0: [0, 0, i * 1.05], env: "pop", pos(k, v) { v.copy(B); } });
  },
  metal(ctx, A, B, s, n, grand) {
    const arg = [0xcfd6dc, 0xf4f8fb, 0x9aa5ae];
    const dir = new THREE.Vector3().subVectors(B, A);
    for (let i = 0; i < 3 + (grand ? 3 : 0); i++) { // traînées d'éclats métalliques
      const a = 0.1 + i * 0.05, yo = e_alea(-0.2, 0.35);
      ctx.add("box", i % 2 ? 0xe9eef2 : 0xb9c3cb, { t0: a, t1: a + 0.28, size: (grand ? 0.6 : 1.1) * s, sc: [1, 0.09, 0.09], aim: dir,
        pos(k, v) { e_arc(A, B, k, 0, v); v.y += yo; } });
    }
    if (!grand) ctx.add("tetra", 0xdfe6eb, { t0: 0.1, t1: 0.52, size: 0.3, sc: [1.6, 0.6, 0.35], spin: [10, 0, 0], env: "grow",
      pos(k, v) { e_arc(A, B, k, 0.2, v); } });
    e_eclat(ctx, "tetra", arg, n + 2, B, { t0: 0.5, vitesse: 1.5 * s, haut: 1.4, grav: 5, taille: 0.1 * s, spin: [9, 7, 5], vie: 0.4 });
    ctx.add("sphere", 0xffffff, { t0: 0.5, t1: 0.75, size: (grand ? 0.3 : 0.7) * s + 0.1, pos(k, v) { v.copy(B); } });
    for (let i = 0; i < 2; i++) ctx.add("box", 0xffffff, { t0: 0.5, t1: 0.78, size: (grand ? 0.9 : 1.5) * s, sc: [1, 0.09, 0.09], spin: [0, 0, 1.2 - i * 2.4], rot0: [0, 0, i ? 0.78 : -0.78], env: "pop", pos(k, v) { v.copy(B); } });
  },
  glace(ctx, A, B, s, n, grand) {
    const c = [0xe6f6ff, 0xbfe8ff, 0xffffff];
    e_flux(ctx, "tetra", c, n + (grand ? 6 : 0), A, B, { t0: 0.08, t1: 0.5, vie: 0.4, arc: 0.1, taille: 0.09 * s, spirale: 0.18, tours: 1.5, ecart: grand ? 0.45 : 0.08, monte: -0.1, spin: [5, 6, 4] });
    e_eclat(ctx, "box", c, n, B, { t0: 0.5, vitesse: 0.7, haut: 0.6, grav: 0.8, taille: 0.05 * s, spin: [5, 5, 5] });
    if (grand) e_flux(ctx, "box", c, 14, new THREE.Vector3(B.x, B.y + 2.6, B.z), B, { t0: 0.2, t1: 0.8, vie: 0.2, arc: 0, taille: 0.05, scatter: 0.9, spin: [4, 4, 4] });
  },
  neutre(ctx, A, B, s, n, grand, perp, nom) {
    const poussiere = [0xd8cdb8, 0xc4b8a0];
    const dir = new THREE.Vector3().subVectors(B, A);
    if (/dents/.test(nom)) { // morsure : deux petites dents qui se referment
      for (const [sgn, c] of [[1, 0xfffdf0], [-1, 0xf4efe0]]) {
        ctx.add("cone", c, { t0: 0.45, t1: 0.8, size: 0.2 * s, sc: [0.7, 1.2, 0.7], env: "pop", rot0: [sgn > 0 ? Math.PI : 0, 0, 0],
          pos(k, v) { const e = Math.min(1, k * 2.5); v.set(B.x, B.y + sgn * (0.35 - 0.3 * e), B.z); } });
        ctx.add("cone", c, { t0: 0.45, t1: 0.8, size: 0.2 * s, sc: [0.7, 1.2, 0.7], env: "pop", rot0: [sgn > 0 ? Math.PI : 0, 0, 0],
          pos(k, v) { const e = Math.min(1, k * 2.5); v.set(B.x + 0.18, B.y + sgn * (0.35 - 0.3 * e), B.z); } });
      }
    } else if (/eclair/.test(e_sans_accent(nom))) {
      for (let i = 0; i < 5; i++) { const a = 0.05 + i * 0.05, yo = e_alea(-0.3, 0.4);
        ctx.add("box", 0xffffff, { t0: a, t1: a + 0.3, size: 1.0, sc: [1, 0.09, 0.09], aim: dir, pos(k, v) { e_arc(A, B, k, 0, v); v.y += yo; } }); }
    } else {
      e_eclat(ctx, "sphere", poussiere, 6, A, { t0: 0.05, t1: 0.5, vie: 0.35, vitesse: 0.6, haut: 0.3, grav: -0.3, taille: 0.12, env: "pop" });
    }
    e_eclat(ctx, "sphere", poussiere, n, B, { t0: 0.45, vitesse: 0.9 * s, haut: 0.8, grav: 1.5, taille: 0.1 * s, vie: 0.45 });
    e_anneau(ctx, 0xf0e8d8, B, 0.45, 0.9, 0.9 * s, B.y - 0.4);
  },
};
// liane : tube vert fait de segments qui se déroule jusqu'à la cible, la fouette, s'enroule un instant puis se retire
function e_liane(ctx, A, B, perp) {
  const N = 16, verts = [0x4f9f3f, 0x6fbd4f], segs = [];
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(ctx.geo("cyl"), ctx.mat(verts[i % 2])); m.visible = false; ctx.root.add(m); segs.push(m); }
  const pts = []; for (let i = 0; i <= N; i++) pts.push(new THREE.Vector3());
  const v = new THREE.Vector3();
  ctx.ups.push(K => {
    const tete = K < 0.1 ? 0 : K < 0.5 ? e_lisse((K - 0.1) / 0.4) : 1;
    const queue = K > 0.78 ? e_lisse(Math.min(1, (K - 0.78) / 0.17)) : 0; // la liane se retire du côté du lanceur
    for (let i = 0; i <= N; i++) {
      const f = tete * (queue + (1 - queue) * i / N);
      const ond = Math.sin(f * 7 - K * 14) * 0.45 * (1 - f * 0.4) * (0.35 + (K < 0.5 ? 1 - tete : 0));
      e_arc(A, B, f, 0.5 * (1 - f), v);
      v.addScaledVector(perp, ond);
      v.y += Math.cos(f * 6 - K * 10) * 0.2 * (1 - f);
      const enr = K >= 0.5 && K < 0.85 && f > 0.8 ? (f - 0.8) / 0.2 : 0; // s'enroule autour de la cible
      if (enr > 0) { const an = enr * 5; v.set(B.x + perp.x * Math.cos(an) * 0.45, B.y + (enr - 0.5) * 0.5, B.z + perp.z * Math.cos(an) * 0.45 + Math.sin(an) * 0.45); }
      pts[i].copy(v);
    }
    for (let i = 0; i < N; i++) {
      if (tete <= 0.001 || queue >= 0.999) segs[i].visible = false;
      else e_segment(segs[i], pts[i], pts[i + 1], 0.09 + 0.05 * (1 - i / N));
    }
  });
  const f = [0x58b04a, 0x8fd16a, 0x3f8f3a];
  e_flux(ctx, "leaf", f, 4, A, B, { t0: 0.15, t1: 0.5, vie: 0.35, arc: 0.3, taille: 0.1, ecart: 0.25, spin: [6, 5, 7] });
  e_eclat(ctx, "leaf", f, 8, B, { t0: 0.48, t1: 0.95, vitesse: 0.9, haut: 1.0, grav: 1.4, taille: 0.1, spin: [6, 6, 6], vie: 0.45 });
}
function e_h0(ctx, B) { return 0.1; } // marge sous le point visé (sol)

function e_soutien(ctx, lanceur, cible, at, nom) {
  const hL = e_h(lanceur), hC = e_h(cible), P = e_pos(lanceur, 0), Pm = e_pos(lanceur, e_h(lanceur) * 0.45);
  const effet = e_sans_accent(at && at.effet), poussiere = [0xe8e0d0, 0xd8cfb8];
  const dureeS = ctx.dur / 1000;
  if (/dort/.test(effet) || /sieste/.test(e_sans_accent(nom))) {
    e_echelle(ctx, lanceur, (K, o, ob) => { const f = Math.sin(Math.min(1, K * 1.4) * Math.PI) * 0.12; ob.scale.set(o.x * (1 + f * 0.6), o.y * (1 - f), o.z * (1 + f * 0.6)); });
    for (let i = 0; i < 3; i++) {
      ctx.sprite("z", "#5a6fa8", { t0: 0.1 + i * 0.22, t1: 0.55 + i * 0.22, size: 0.55 + i * 0.2, pos(k, v) { v.set(P.x + 0.2 + k * 0.5, P.y + hL * 0.9 + k * 0.9, P.z); } });
    }
  } else if (/baisse/.test(effet)) { // l'adversaire est décontenancé : petites gouttes qui tombent
    const C = e_pos(cible, e_h(cible) * 0.9);
    e_echelle(ctx, cible, (K, o, ob) => { const f = Math.sin(Math.min(1, K * 1.3) * Math.PI) * 0.07; ob.scale.set(o.x * (1 + f), o.y * (1 - f * 1.6), o.z * (1 + f)); });
    for (let i = 0; i < 6; i++) { const a = 0.15 + i * 0.1, dx = e_alea(-0.4, 0.4), dz = e_alea(-0.3, 0.3);
      ctx.add("sphere", 0xa6dcff, { t0: a, t1: a + 0.28, size: 0.1, sc: [0.7, 1.2, 0.7], pos(k, v) { v.set(C.x + dx, C.y - k * 0.6, C.z + dz); } }); }
    e_eclat(ctx, "sphere", poussiere, 6, Pm, { t0: 0.1, t1: 0.5, vie: 0.35, vitesse: 0.5, haut: 0.2, grav: -0.2, taille: 0.18 });
  } else if (/defense/.test(effet) && !/attaque/.test(effet)) { // se met en boule
    e_echelle(ctx, lanceur, (K, o, ob) => { const f = Math.sin(Math.min(1, K * 1.1) * Math.PI); f > 0 && ob.scale.set(o.x * (1 + f * 0.15), o.y * (1 - f * 0.28), o.z * (1 + f * 0.15)); });
    e_eclat(ctx, "sphere", poussiere, 9, Pm, { t0: 0.1, t1: 0.7, vie: 0.4, vitesse: 1.0, haut: 0.5, grav: -0.2, taille: 0.2 });
  } else if (/vitesse/.test(effet)) { // s'étire, petits traits de vent
    e_echelle(ctx, lanceur, (K, o, ob) => { const f = Math.sin(K * Math.PI); ob.scale.set(o.x * (1 - f * 0.08), o.y * (1 + f * 0.15), o.z * (1 + f * 0.15)); });
    for (let i = 0; i < 7; i++) { const a = 0.08 + i * 0.1, yo = e_alea(0.1, hL), xo = e_alea(-0.4, 0.4);
      ctx.add("box", 0xffffff, { t0: a, t1: a + 0.25, size: 1.0, sc: [1, 0.07, 0.07], pos(k, v) { v.set(P.x + xo - k * 1.3, P.y + yo, P.z + 0.2); } }); }
  } else if (/attaque et/.test(effet)) { // se gonfle
    e_echelle(ctx, lanceur, (K, o, ob) => { const f = Math.pow(Math.sin(K * Math.PI), 0.7) * 0.18 * (0.7 + 0.3 * Math.cos(K * 12)); ob.scale.set(o.x * (1 + f), o.y * (1 + f), o.z * (1 + f)); });
    e_eclat(ctx, "sphere", poussiere, 10, Pm, { t0: 0.1, t1: 0.8, vie: 0.4, vitesse: 1.1, haut: 0.5, grav: -0.2, taille: 0.2 });
  } else { // s'étire, concentre son effort
    e_echelle(ctx, lanceur, (K, o, ob) => { const f = Math.sin(K * Math.PI) * 0.16; ob.scale.set(o.x * (1 - f * 0.4), o.y * (1 + f), o.z * (1 - f * 0.4)); });
    e_eclat(ctx, "sphere", poussiere, 9, Pm, { t0: 0.1, t1: 0.8, vie: 0.4, vitesse: 0.9, haut: 0.5, grav: -0.2, taille: 0.18 });
    for (let i = 0; i < 3; i++) ctx.add("leaf", 0xb8c98a, { t0: 0.2 + i * 0.15, t1: 0.7 + i * 0.1, size: 0.2, spin: [4, 5, 6],
      pos(k, v) { const an = k * 4 + i * 2; v.set(P.x + Math.cos(an) * 0.5, P.y + 0.1 + k * hL, P.z + Math.sin(an) * 0.5); } });
  }
}

function jouerAttaque(scene, lanceurObjet, cibleObjet, nomAttaque) {
  const at = (typeof ATTAQUES !== "undefined" && ATTAQUES[nomAttaque]) || { element: "Neutre", puissance: 40 };
  const puiss = at.puissance || 0;
  if (!puiss) return e_run(scene, 1100, ctx => e_soutien(ctx, lanceurObjet, cibleObjet, at, nomAttaque));
  const el = e_sans_accent(at.element);
  const f = E_ELEMENTS[el] || E_ELEMENTS.neutre;
  const dur = Math.round(750 + puiss * 4.5);
  const s = Math.max(0.65, Math.min(1.5, puiss / 60));
  const n = Math.round(5 + puiss / 10) + (puiss <= 50 ? 3 : 0);
  const grand = puiss >= 85;
  return e_run(scene, dur, ctx => {
    ctx.boost = grand ? 1 : puiss <= 50 ? 2.1 : 1.5;
    const B = e_pos(cibleObjet, e_h(cibleObjet) * 0.5);
    const A = e_pos(lanceurObjet, e_h(lanceurObjet) * 0.55);
    A.lerp(B, Math.min(0.2, 0.5 / Math.max(0.5, A.distanceTo(B))));
    const perp = new THREE.Vector3(-(B.z - A.z), 0, B.x - A.x).normalize();
    f(ctx, A, B, s, n, grand, perp, nomAttaque);
  });
}

function jouerTouche(scene, cibleObjet, efficacite) {
  const e = efficacite == null ? 1 : efficacite, fort = e > 1, doux = e < 1;
  return e_run(scene, 480, ctx => {
    const C = e_pos(cibleObjet, e_h(cibleObjet) * 0.5);
    e_echelle(ctx, cibleObjet, (K, o, ob) => { const f = Math.sin(Math.min(1, K * 2) * Math.PI) * (fort ? 0.14 : doux ? 0.05 : 0.09) * (1 - K * 0.5); ob.scale.set(o.x * (1 + f), o.y * (1 - f * 1.3), o.z * (1 + f)); });
    const n = fort ? 12 : doux ? 4 : 7;
    e_eclat(ctx, "sphere", [0xf4efe0, 0xd8cfb8, 0xffffff], n, C, { t0: 0, t1: 0.95, vie: 0.5, vitesse: fort ? 1.5 : 0.9, haut: 0.8, grav: 2.5, taille: fort ? 0.1 : 0.07 });
    if (fort) { e_anneau(ctx, 0xffffff, C, 0, 0.7, 1.2, C.y - e_h(cibleObjet) * 0.4); }
  });
}

function jouerKO(scene, objet) {
  return e_run(scene, 1500, ctx => {
    const h = e_h(objet), P = e_pos(objet, 0);
    const q0 = objet.quaternion.clone(), y0 = objet.position.y;
    const roulis = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 1.35);
    const q1 = q0.clone().multiply(roulis);
    ctx.ups.push(K => {
      const e = e_lisse(Math.min(1, K / 0.7));
      objet.quaternion.slerpQuaternions(q0, q1, e);
      objet.position.y = y0 - h * 0.2 * e;
    });
    for (let i = 0; i < 3; i++) {
      ctx.sprite("z", "#5a6fa8", { t0: 0.35 + i * 0.2, t1: 0.75 + i * 0.2 > 1 ? 1 : 0.75 + i * 0.2, size: 0.28 + i * 0.1,
        pos(k, v) { v.set(P.x + 0.15 + k * 0.4, P.y + h * 0.7 + k * 0.7, P.z); } });
    }
  });
}

function e_panierGeo(ctx) {
  const prof = [[0.001, 0], [0.26, 0.02], [0.38, 0.12], [0.44, 0.26], [0.46, 0.34]];
  const g = new THREE.Group();
  const fond = ctx.own(new THREE.MeshBasicMaterial({ color: 0x8a5f2d, side: THREE.DoubleSide }));
  const clair = ctx.own(new THREE.MeshBasicMaterial({ color: 0xd9ac66 }));
  const moyen = ctx.own(new THREE.MeshBasicMaterial({ color: 0xb98440 }));
  const bord = ctx.own(new THREE.MeshBasicMaterial({ color: 0x9a6a30 }));
  g.add(new THREE.Mesh(ctx.own(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0] * 0.97, p[1])), 14)), fond));
  // montants verticaux (osier clair) qui suivent la forme du panier
  const N = 14;
  for (let i = 0; i < N; i++) {
    const an = i / N * Math.PI * 2;
    const c = new THREE.CatmullRomCurve3(prof.map(p => new THREE.Vector3(Math.cos(an) * p[0] * 1.015, p[1], Math.sin(an) * p[0] * 1.015)));
    g.add(new THREE.Mesh(ctx.own(new THREE.TubeGeometry(c, 8, 0.021, 4)), i % 2 ? clair : moyen));
  }
  // bandes horizontales tressées (alternent clair / moyen) : forment la croix avec les montants
  const hauts = [[0.05, 0.31], [0.11, 0.38], [0.17, 0.41], [0.23, 0.435], [0.29, 0.452]];
  hauts.forEach((h, i) => {
    const t = new THREE.Mesh(ctx.own(new THREE.TorusGeometry(h[1] * 1.04, 0.022, 4, 24)), i % 2 ? moyen : clair);
    t.rotation.x = Math.PI / 2; t.position.y = h[0]; g.add(t);
  });
  const rim = new THREE.Mesh(ctx.own(new THREE.TorusGeometry(0.46, 0.035, 5, 24)), bord); rim.rotation.x = Math.PI / 2; rim.position.y = 0.34; g.add(rim);
  // anses : deux boucles de chaque côté du bord (sans danger quand le panier est retourné)
  for (const sg of [-1, 1]) {
    const an = new THREE.Mesh(ctx.own(new THREE.TorusGeometry(0.11, 0.024, 4, 10, Math.PI)), bord);
    an.position.set(sg * 0.5, 0.3, 0); an.rotation.z = sg > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(an);
  }
  return g;
}

function jouerPanier(scene, depart, cibleObjet, reussi) {
  return e_run(scene, 3000, ctx => {
    const h = e_h(cibleObjet), P = e_pos(cibleObjet, 0);
    const panier = e_panierGeo(ctx);
    const sc = Math.max(1.0, Math.min(2.4, h * 1.3)) / 0.9;
    panier.scale.setScalar(sc);
    const D = depart.clone(), dessus = new THREE.Vector3(P.x, P.y + 0.34 * sc + h * 0.35, P.z);
    const sol = new THREE.Vector3(P.x, P.y + 0.34 * sc, P.z);
    ctx.root.add(panier);
    const orig = cibleObjet.scale.clone(), vis0 = cibleObjet.visible;
    ctx.fins.push(() => { cibleObjet.scale.copy(orig); cibleObjet.visible = reussi ? false : true; });
    const v = new THREE.Vector3();
    ctx.ups.push(K => {
      if (K < 0.3) { // vol en arc, le panier se retourne
        const k = K / 0.3; e_arc(D, dessus, k, 1.6, v); panier.position.copy(v);
        panier.rotation.set(Math.PI * e_lisse(k), k * 3, 0);
      } else if (K < 0.4) { // il se pose sur la créature, qui s'y réfugie
        const k = e_lisse((K - 0.3) / 0.1); panier.position.lerpVectors(dessus, sol, k);
        panier.rotation.set(Math.PI, 3, 0);
        cibleObjet.scale.set(orig.x * (1 - 0.93 * k), orig.y * (1 - 0.93 * k), orig.z * (1 - 0.93 * k));
      } else if (K < 0.8) { // il se balance 3 fois
        const k = (K - 0.4) / 0.4, a = Math.sin(k * Math.PI * 6) * 0.3 * (1 - k * 0.5);
        panier.position.copy(sol); panier.rotation.set(Math.PI, 3, a);
        cibleObjet.scale.setScalar(0.07 * orig.x);
      } else if (reussi) { // un petit saut de joie du panier
        const k = (K - 0.8) / 0.2; panier.position.set(sol.x, sol.y + Math.sin(k * Math.PI) * 0.15, sol.z);
        panier.rotation.set(Math.PI, 3, 0);
        cibleObjet.scale.setScalar(0.07 * orig.x);
      } else { // raté : le panier bascule, la créature en ressort
        const k = (K - 0.8) / 0.2, e = e_lisse(k);
        panier.position.set(sol.x + 0.5 * e, sol.y + Math.sin(k * Math.PI) * 0.5, sol.z);
        panier.rotation.set(Math.PI, 3, 0.9 * e);
        const g = 0.07 + 0.93 * Math.min(1, k * 1.5);
        cibleObjet.scale.set(orig.x * g, orig.y * g, orig.z * g);
      }
    });
    if (reussi) {
      const C = new THREE.Vector3(P.x, P.y + 0.3, P.z);
      e_eclat(ctx, "leaf", [0x58b04a, 0x8fd16a, 0xf2d24b, 0xf4a6c0], 14, C, { t0: 0.8, t1: 1, vie: 0.2, vitesse: 0.9, haut: 1.6, grav: 1.5, taille: 0.13, spin: [6, 6, 6] });
    } else {
      e_eclat(ctx, "sphere", [0xe8e0d0, 0xd8cfb8], 8, new THREE.Vector3(P.x, P.y + 0.3, P.z), { t0: 0.82, t1: 1, vie: 0.17, vitesse: 0.8, haut: 0.6, grav: 1, taille: 0.1 });
    }
    cibleObjet.visible = vis0;
  });
}

function jouerEvolution(scene, objetAvant, objetApres) {
  return e_run(scene, 2600, ctx => {
    const h = Math.max(e_h(objetAvant), e_h(objetApres)), P = e_pos(objetAvant, 0);
    if (!objetApres.parent) { objetApres.position.copy(objetAvant.position); objetApres.quaternion.copy(objetAvant.quaternion); scene.add(objetApres); }
    const o1 = objetAvant.scale.clone(), o2 = objetApres.scale.clone();
    objetApres.visible = false;
    ctx.fins.push(() => { objetAvant.scale.copy(o1); objetAvant.visible = false; objetApres.scale.copy(o2); objetApres.visible = true; });
    const mat = ctx.own(new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0, depthWrite: false }));
    const lueur = new THREE.Mesh(ctx.geo("sphere2"), mat);
    lueur.position.set(P.x, P.y + h * 0.5, P.z); ctx.root.add(lueur);
    ctx.ups.push(K => {
      const pic = 1 - Math.abs(K - 0.5) * 2; // 0 -> 1 -> 0
      mat.opacity = Math.max(0, pic) * 0.75;
      lueur.scale.setScalar(h * (0.5 + 0.6 * Math.max(0, pic)));
      lueur.visible = pic > 0.01;
      if (K < 0.5) {
        const g = 1 - e_lisse(Math.min(1, Math.max(0, (K - 0.25) / 0.25)));
        objetAvant.scale.set(o1.x * Math.max(0.001, g), o1.y * Math.max(0.001, g), o1.z * Math.max(0.001, g));
      } else {
        objetAvant.visible = false;
        const k = Math.min(1, (K - 0.5) / 0.4), g = e_lisse(k) * (1 + 0.08 * Math.sin(k * Math.PI)) ;
        objetApres.visible = true;
        objetApres.scale.set(o2.x * Math.max(0.001, g), o2.y * Math.max(0.001, g), o2.z * Math.max(0.001, g));
      }
    });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 0.55, ph = Math.random() * 6.28, r = e_alea(0.5, 1.0) * (h * 0.5 + 0.3);
      ctx.add("leaf", i % 3 ? 0xf4a6c0 : 0xffffff, { t0: a, t1: a + 0.45, size: 0.14, spin: [6, 5, 4],
        pos(k, v) { const an = ph + k * 5; v.set(P.x + Math.cos(an) * r * (1 - 0.3 * k), P.y + 0.1 + k * h * 1.3, P.z + Math.sin(an) * r * (1 - 0.3 * k)); } });
    }
  });
}

function jouerNiveau(scene, objet) {
  return e_run(scene, 1300, ctx => {
    const h = e_h(objet), P = e_pos(objet, 0);
    e_echelle(ctx, objet, (K, o, ob) => { const f = Math.sin(K * Math.PI) * 0.06; ob.scale.set(o.x * (1 - f * 0.5), o.y * (1 + f), o.z * (1 - f * 0.5)); });
    for (let i = 0; i < 6; i++) {
      const a = i * 0.08, an0 = i * 1.05, r = 0.4 + h * 0.2;
      ctx.sprite("♪", i % 2 ? "#e0a020" : "#4a9a50", { t0: a, t1: a + 0.5, size: 0.3,
        pos(k, v) { const an = an0 + k * 2; v.set(P.x + Math.cos(an) * r, P.y + 0.2 + k * (h + 0.6), P.z + Math.sin(an) * r); } });
    }
    for (let i = 0; i < 8; i++) {
      const a = 0.05 + i * 0.06, an0 = i * 0.8 + 0.4, r = 0.3 + h * 0.2;
      ctx.add("leaf", i % 2 ? 0x8fd16a : 0x58b04a, { t0: a, t1: a + 0.42, size: 0.12, spin: [5, 4, 6],
        pos(k, v) { const an = an0 - k * 2.5; v.set(P.x + Math.cos(an) * r, P.y + 0.1 + k * (h + 0.4), P.z + Math.sin(an) * r); } });
    }
  });
}
