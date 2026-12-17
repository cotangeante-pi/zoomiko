// monde-fusion.js (Codeur 317) : alléger la scène du monde sans rien changer à l'image.
// Les petits décors faits à la main (maisons, lieux, enseignes, ponts, tentes...) sont des groupes de dizaines de petits maillages : un appel de dessin chacun.
// Ici, tout ce qui ne bouge pas est FUSIONNÉ : par carré de 128 m et par matière (couleur, ombre...), un seul maillage « double » remplace les originaux.
//  - Les originaux restent dans la scène, intacts (les autres fichiers continuent de les modifier comme avant) : ils sont seulement écartés
//    du dessin par la couche 1 de la caméra (layers), sans toucher à leur .visible.
//  - Chaque groupe fusionné est surveillé (position, rotation, échelle, visibilité, nombre de pièces) : au moindre changement (porte qui s'ouvre,
//    baie cueillie, éolienne qui tourne...) le groupe revient pour de bon à ses maillages d'origine. Les collisions ne sont pas concernées (monde.obstacles).
//  - Un groupe n'est fusionné qu'après être resté identique pendant une seconde (les animés ne le sont jamais) ; les pièces transparentes restent d'origine.
//  - Les doubles trop loin pour être vus (au-delà du brouillard) ne sont pas dessinés.
// Rien n'est fait pour les autres scènes (arène, grottes, vue 3D) : on ne s'occupe que de la scène du monde.
// Interface : FUSION_MONDE = { actif (true/false), stats() -> {groupes, fusionnes, dynamiques, doubles, originauxEcartes}, rendre() (tout remettre) }
"use strict";

const FUSION_MONDE = (function () {
  const TAILLE_CASE = 128, ATTENTE_MS = 1000, PERIODE_MS = 250, LIMITE_BOITE = 60;
  const F = { actif: !/[?&]sansfusion/.test(location.search), recs: new Map(), cases: new Map(), matieres: new Map(), img: 0, derniereScene: null, nbConstr: 0, msTotal: 0, msMax: 0, nbEnfants: -1, tScan: 0, tVeille: 0, pas: 0, pret: false };

  // ----- signature d'un groupe : change dès qu'un descendant bouge, apparaît, disparaît ou se cache -----
  function signature(rec) {
    const g = rec.g;
    let a = 0, b = 0, n = 0;
    const terme = (o, vis) => {
      n++;
      const mt = o.material; if (mt && mt.color) a += (mt.color.getHex() + (mt.emissive ? mt.emissive.getHex() * 3 : 0) + (mt.opacity || 0) * 7) * 0.0001;
      const p = o.position, s = o.scale, q = o.quaternion;
      a += (vis ? 1 : 0.37) * (p.x * 1.3 + p.y * 2.9 + p.z * 4.1 + s.x * 5.3 + s.y * 6.7 + s.z * 7.9 + q.x * 3.1 + q.y * 3.7 + q.z * 4.3 + q.w * 4.9);
      b += (vis ? 2 : 0.5) * (p.x * 0.7 - p.y * 1.7 + p.z * 2.3 - s.x * 3.1 + s.y * 3.3 - s.z * 3.7 + q.x * 1.9 - q.y * 2.1 + q.z * 2.7 - q.w * 2.9 + n * 0.013);
    };
    for (let p = g; p && p !== scene; p = p.parent) terme(p, true);   // la racine et ses parents (leur visibilité est suivie à part : les modules cachent les groupes lointains)
    if (rec.direct) { for (const o of g.children) if (o.isMesh) terme(o, o.visible); }
    else g.traverse(o => { if (o !== g) terme(o, o.visible); });
    return a + "|" + b + "|" + n;
  }
  function visibleChaine(g) { for (let p = g; p && p !== scene; p = p.parent) if (!p.visible) return false; return true; }

  // ----- les maillages d'un groupe qu'on peut fusionner -----
  // La couleur de la matière est « cuite » dans les couleurs des sommets (Lambert : couleur x couleur de sommet, même calcul) : tous les maillages de même genre
  // ne font plus qu'un seul double, quelle que soit leur teinte. Avec une texture, la couleur reste dans la clé.
  function cle(o, m) {
    const g = o.geometry, at = g.attributes;
    return [m.type, m.emissive ? m.emissive.getHex() : 0, m.emissiveIntensity, m.side, m.flatShading ? 1 : 0, m.fog === false ? 0 : 1, m.map ? m.map.uuid + "/" + m.color.getHex() : 0,
      o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, m.map ? 1 : 0, m.shininess || 0, m.roughness === undefined ? 0 : m.roughness, m.metalness || 0].join("|");
  }
  function matiereDouble(cl, m) {
    if (m.map) return m;
    let d = F.matieres.get(cl);
    if (!d) { d = m.clone(); d.color.setRGB(1, 1, 1); d.vertexColors = true; d.userData = {}; F.matieres.set(cl, d); }
    return d;
  }

  function candidats(rec) {
    const liste = [], g = rec.g;
    const voir = o => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return;
      const m = o.material;
      if (!m || Array.isArray(m) || m.transparent || m.opacity < 1 || m.alphaTest > 0 || m.wireframe || o.renderOrder !== 0 || !o.frustumCulled || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
      if (!(m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return;
      const geo = o.geometry, at = geo.attributes;
      if (!at.position || at.position.itemSize !== 3 || !at.normal || geo.morphAttributes.position) return;
      if (m.map && !at.uv) return;
      if (m.vertexColors && !at.color) return;
      if (m.map && m.vertexColors) return;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const bb = geo.boundingBox, sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z;
      if (Math.max(sx, sz) > LIMITE_BOITE) return;   // sols, eaux, grands plans : on n'y touche pas
      let ok = true; for (let p = o.parent; p && p !== scene; p = p.parent) if (!p.visible) ok = false;
      if (ok) liste.push(o);
    };
    if (rec.direct) { for (const o of g.children) voir(o); } else g.traverse(voir);
    return liste;
  }

  function ecarter(rec, oui) {
    for (const o of rec.meshes) o.layers.set(oui ? 1 : 0);
    rec.ecarte = oui;
  }
  function caseDe(g) {
    const p = new THREE.Vector3(); g.getWorldPosition(p);
    return Math.floor(p.x / TAILLE_CASE) * 4096 + Math.floor(p.z / TAILLE_CASE);
  }
  function salir(k) { const c = F.cases.get(k); if (c) c.sale = true; }

  // ----- construire les doubles d'une case -----
  function liberer(c) {
    for (const d of c.doubles) { if (d.parent) d.parent.remove(d); d.geometry.dispose(); }
    c.doubles = [];
  }
  function construireCase(k) {
    const t0 = performance.now();
    try { construireCase1(k); } finally { const d = performance.now() - t0; F.nbConstr++; F.msTotal += d; if (d > F.msMax) F.msMax = d; }
  }
  function construireCase1(k) {
    const c = F.cases.get(k); if (!c) return;
    liberer(c); c.sale = false;
    const groupes = new Map();
    for (const rec of F.recs.values()) {
      if (rec.etat !== "fusionne" || rec.case !== k) continue;
      for (const o of rec.meshes) {
        const cl = cle(o, o.material);
        let e = groupes.get(cl); if (!e) groupes.set(cl, e = { mat: matiereDouble(cl, o.material), ombre: o.castShadow, recoit: o.receiveShadow, liste: [] });
        e.liste.push(o);
      }
    }
    const nm = new THREE.Matrix3(), v = new THREE.Vector3(), n = new THREE.Vector3();
    for (const e of groupes.values()) {
      let nv = 0, ni = 0;
      const aUv = !!e.liste[0].material.map, aCol = !aUv;
      for (const o of e.liste) { const at = o.geometry.attributes; nv += at.position.count; ni += o.geometry.index ? o.geometry.index.count : at.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = aUv ? new Float32Array(nv * 2) : null, col = aCol ? new Float32Array(nv * 3) : null;
      const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let ov = 0, oi = 0;
      for (const o of e.liste) {
        o.updateWorldMatrix(true, false);
        const M = o.matrixWorld, geo = o.geometry, at = geo.attributes, cnt = at.position.count;
        nm.getNormalMatrix(M);
        for (let i = 0; i < cnt; i++) {
          v.fromBufferAttribute(at.position, i).applyMatrix4(M); pos[(ov + i) * 3] = v.x; pos[(ov + i) * 3 + 1] = v.y; pos[(ov + i) * 3 + 2] = v.z;
          n.fromBufferAttribute(at.normal, i).applyMatrix3(nm).normalize(); nor[(ov + i) * 3] = n.x; nor[(ov + i) * 3 + 1] = n.y; nor[(ov + i) * 3 + 2] = n.z;
          if (uv) { uv[(ov + i) * 2] = at.uv.getX(i); uv[(ov + i) * 2 + 1] = at.uv.getY(i); }
          if (col) { const mc = o.material.color, vc = o.material.vertexColors && at.color; col[(ov + i) * 3] = mc.r * (vc ? at.color.getX(i) : 1); col[(ov + i) * 3 + 1] = mc.g * (vc ? at.color.getY(i) : 1); col[(ov + i) * 3 + 2] = mc.b * (vc ? at.color.getZ(i) : 1); }
        }
        const retourne = M.determinant() < 0, ic = geo.index ? geo.index.count : cnt;
        for (let i = 0; i < ic; i += 3) {
          const a = geo.index ? geo.index.getX(i) : i, b = geo.index ? geo.index.getX(i + 1) : i + 1, d = geo.index ? geo.index.getX(i + 2) : i + 2;
          idx[oi++] = ov + a; idx[oi++] = ov + (retourne ? d : b); idx[oi++] = ov + (retourne ? b : d);
        }
        ov += cnt;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      if (col) g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.computeBoundingSphere(); g.computeBoundingBox();
      const mesh = new THREE.Mesh(g, e.mat);
      mesh.castShadow = e.ombre; mesh.receiveShadow = e.recoit; mesh.matrixAutoUpdate = false; mesh.userData.fusionDouble = true; mesh.userData.a_vu = true;   // a_vu : ambiance.js ne le prend pas pour une étendue d'eau
      mesh.userData.sphere = g.boundingSphere;
      scene.add(mesh); c.doubles.push(mesh);
    }
  }

  // ----- inventaire des groupes du monde -----
  function eligible(o) {
    if (!(o.isGroup) || o.name || o.userData.fusionNon) return false;
    return true;
  }
  function nouveauRec(g, direct, prof) { return { g, direct, prof, etat: "obs", sig: null, t0: 0, meshes: [], case: 0, ecarte: false, changes: 0, instable: 0 }; }
  // un groupe qui bouge un peu (des habitants, une girouette...) : on le coupe en morceaux, chacun fusionné ou non selon son propre mouvement
  function couper(rec) {
    const g = rec.g;
    if (rec.direct || rec.prof >= 3) return false;
    const enfants = g.children.filter(o => o.isGroup && !o.userData.fusionNon);
    if (!enfants.length) return false;
    for (const o of enfants) if (!F.recs.has(o)) F.recs.set(o, nouveauRec(o, false, rec.prof + 1));
    if (g.children.some(o => o.isMesh)) { const d = nouveauRec(g, true, rec.prof + 1); F.recs.set(d, d); }
    return true;
  }
  function scanner() {
    F.nbEnfants = scene.children.length;
    for (const o of scene.children) {
      if (F.recs.has(o) || !eligible(o) || o.userData.fusionDouble) continue;
      F.recs.set(o, nouveauRec(o, false, 0));
    }
  }
  function defusionner(rec, definitif) {   // retour aux originaux ; après 3 changements de forme, pour de bon (groupe animé)
    if (rec.ecarte) ecarter(rec, false);
    const k = rec.case; rec.meshes = []; salir(k);
    rec.etat = definitif ? "dyn" : "obs"; rec.sig = null; rec.t0 = 0;
  }
  function devenirDynamique(rec) {
    rec.changes++;
    const fin = rec.changes > 2;
    defusionner(rec, fin);
    if (fin) couper(rec);
  }

  // ----- un passage (toutes les 250 ms) -----
  function passage(now) {
    if (scene.children.length !== F.nbEnfants) scanner();
    let budget = 10;   // au plus 10 groupes passent à « fusionné » par passage
    for (const rec of [...F.recs.values()]) {
      if (rec.etat === "dyn") continue;
      const g = rec.g;
      if (!g.parent) { if (rec.ecarte) ecarter(rec, false); salir(rec.case); rec.meshes = []; rec.etat = "dyn"; continue; }
      const s = signature(rec);
      if (rec.etat === "fusionne") { if (s !== rec.sig) devenirDynamique(rec); continue; }
      // observation
      if (!visibleChaine(g)) { rec.sig = null; continue; }
      if (s !== rec.sig) {
        rec.sig = s; rec.t0 = now;
        if (++rec.instable >= 12) { rec.instable = 0; if (couper(rec)) rec.etat = "dyn"; }   // jamais immobile : on coupe en morceaux
        continue;
      }
      if (now - rec.t0 < ATTENTE_MS || budget <= 0) continue;
      g.updateWorldMatrix(true, true);
      const m = candidats(rec);
      if (m.length < 3) { rec.etat = "dyn"; continue; }   // trop petit pour que ça vaille la peine
      budget--;
      rec.meshes = m; rec.case = caseDe(g); rec.etat = "fusionne";
      if (!F.cases.has(rec.case)) F.cases.set(rec.case, { doubles: [], sale: true });
      F.cases.get(rec.case).sale = true; ecarter(rec, true);
    }
  }

  // ----- avant chaque image du monde : les doubles trop loin ne sont pas dessinés -----
  const pc = new THREE.Vector3();
  function avantImage() {
    const now = performance.now();
    if (!F.pret) { try { F.pret = !!pret && scene.children.length > 300; } catch (e) { F.pret = false; } if (F.pret) { scanner(); F.tVeille = now; } return; }
    if (now - F.tVeille >= PERIODE_MS) { F.tVeille = now; passage(now); }
    for (const rec of F.recs.values()) if (rec.etat === "fusionne" && !visibleChaine(rec.g)) defusionner(rec, false);   // un module a caché le groupe : ses originaux reprennent la main tout de suite
    for (const [k, c] of F.cases) if (c.sale) { construireCase(k); break; }   // une case reconstruite par image au plus
    const loin = scene.fog ? scene.fog.far + 4 : 1e9;
    camera.getWorldPosition(pc);
    for (const c of F.cases.values()) for (const d of c.doubles) {
      const s = d.userData.sphere;
      d.visible = Math.hypot(s.center.x - pc.x, s.center.z - pc.z) - s.radius < loin;
    }
  }

  // ----- branchement : on enveloppe rendu.render (comme ambiance.js), seulement pour la scène du monde -----
  // ----- les créatures (monde, accueil, arène) : leurs pièces rigides sont fusionnées par groupe -----
  // villages.js sait déjà le faire pour les créatures de la ferme (fusionnerRigide : une pièce par groupe animé et par matière, couleurs dans les sommets ;
  // animerModele() continue de marcher car les groupes mobiles nommés restent). Ici on l'applique à toutes les créatures que la scène dessine :
  // un modèle de 60 à 100 maillages tombe à 15-25, mêmes couleurs, mêmes ombres. Fait une seule fois par modèle (userData.fusionRigide).
  function chercherModeles(o, prof, liste) {
    if (o.userData && o.userData.anim) { if (!o.userData.fusionRigide) liste.push(o); return; }
    if (prof >= 4 || o.isMesh || o.isInstancedMesh || o.isSprite || o.isLight) return;
    for (const c of o.children) chercherModeles(c, prof + 1, liste);
  }
  const MAT_RIGIDE = new Map();
  function matRigide(m) {
    const k = [m.type, m.shininess || 0, m.specular ? m.specular.getHex() : 0, m.side, m.flatShading ? 1 : 0, m.fog === false ? 0 : 1].join("|");
    let d = MAT_RIGIDE.get(k);
    if (!d) { d = m.clone(); d.color.setRGB(1, 1, 1); d.vertexColors = true; d.userData = {}; MAT_RIGIDE.set(k, d); }
    return d;
  }
  function fusionnerModele(racine) {
    const nm = new THREE.Matrix3(), v = new THREE.Vector3();
    (function rec(g) {
      for (const f of g.children.slice()) if (f.isGroup || f.type === "Object3D") rec(f);
      const seaux = new Map();
      for (const o of g.children.slice()) {
        const m = o.material;
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !m || Array.isArray(m) || m.map || m.transparent || m.opacity < 1 || m.alphaTest > 0 || !o.visible || o.renderOrder !== 0) continue;
        if (!(m.isMeshLambertMaterial || m.isMeshPhongMaterial) || (m.emissive && m.emissive.getHex() !== 0) || m.vertexColors) continue;
        const at = o.geometry.attributes; if (!at.position || !at.normal || o.userData.sansFusion || o.userData.sansOmbre) continue;
        const k = (o.castShadow ? 2 : 0) + (o.receiveShadow ? 1 : 0) + "|" + matRigide(m).uuid;
        let b = seaux.get(k); if (!b) seaux.set(k, b = { mat: matRigide(m), ombre: o.castShadow, recoit: o.receiveShadow, pos: [], nor: [], col: [], liste: [] });
        o.updateMatrix(); nm.getNormalMatrix(o.matrix);
        const ge = o.geometry, ind = ge.index ? ge.index.array : null, P = at.position, N = at.normal, n = ind ? ind.length : P.count, c = m.color, flip = o.matrix.determinant() < 0;
        for (let i = 0; i < n; i += 3) for (let t = 0; t < 3; t++) {
          const q = ind ? ind[i + (flip ? (t === 1 ? 2 : t === 2 ? 1 : 0) : t)] : i + (flip ? (t === 1 ? 2 : t === 2 ? 1 : 0) : t);
          v.fromBufferAttribute(P, q).applyMatrix4(o.matrix); b.pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(N, q).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z);
          b.col.push(c.r, c.g, c.b);
        }
        b.liste.push(o);
      }
      for (const b of seaux.values()) {
        if (b.liste.length < 2) continue;
        for (const o of b.liste) g.remove(o);
        const ge = new THREE.BufferGeometry();
        ge.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
        ge.setAttribute("normal", new THREE.Float32BufferAttribute(b.nor, 3));
        ge.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
        ge.computeBoundingSphere();
        const me = new THREE.Mesh(ge, b.mat); me.castShadow = b.ombre; me.receiveShadow = b.recoit; me.userData.corps = true;
        g.add(me);
      }
    })(racine);
  }
  function fusionnerCreatures(sc) {
    const liste = []; chercherModeles(sc, 0, liste);
    for (const o of liste) { o.userData.fusionRigide = true; try { fusionnerModele(o); } catch (e) { console.error(e); } }
  }
  F.creatures = true;

  // rendu n'existe pas encore quand ce fichier se charge (jeu.js vient après) : on attend qu'il soit là
  function brancher() {
    let r = null; try { r = rendu; scene.fog; camera.fov; } catch (e) { return false; }
    const rendreAvant = r.render.bind(r);
    r.render = function (s, c) {
      if (F.actif && s === scene) { try { avantImage(); } catch (e) { console.error(e); F.actif = false; F.rendre(); } }
      if (F.actif && F.creatures && (s !== F.derniereScene || ++F.img % 40 === 0)) { F.derniereScene = s; try { fusionnerCreatures(s); } catch (e) { console.error(e); F.creatures = false; } }
      return rendreAvant(s, c);
    };
    return true;
  }
  const attente = setInterval(() => { if (brancher()) clearInterval(attente); }, 100);
  F.rendre = function () {   // tout remettre comme avant
    for (const rec of F.recs.values()) if (rec.ecarte) ecarter(rec, false);
    for (const c of F.cases.values()) liberer(c);
    F.cases.clear(); F.recs.clear(); F.nbEnfants = -1; F.pret = false;
  };
  F.diag = function () {   // pour les essais : l'état de chaque groupe
    return [...F.recs.values()].map(r => ({ etat: r.etat, meshes: r.meshes.length, tous: (() => { let n = 0; r.g.traverse(o => { if (o.isMesh) n++; }); return n; })(), prof: r.prof, direct: !!r.direct, visible: r.g.visible, ch: r.changes, cles: Object.keys(r.g.userData || {}).join(","), x: Math.round(r.g.position.x), z: Math.round(r.g.position.z) }));
  };
  F.cles = () => [...F.matieres.keys()];
  F.stats = function () {
    let fus = 0, dyn = 0, ec = 0, dbl = 0;
    for (const r of F.recs.values()) { if (r.etat === "fusionne") { fus++; ec += r.meshes.length; } else if (r.etat === "dyn") dyn++; }
    for (const c of F.cases.values()) dbl += c.doubles.length;
    return { constructions: F.nbConstr, msMax: Math.round(F.msMax), msTotal: Math.round(F.msTotal), groupes: F.recs.size, fusionnes: fus, dynamiques: dyn, doubles: dbl, originauxEcartes: ec };
  };
  // les réglages de la caméra : la couche 1 n'est jamais activée, donc les originaux écartés ne sont pas dessinés (ni dans les ombres)
  return F;
})();
