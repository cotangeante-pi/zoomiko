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
  const F = { actif: !/[?&]sansfusion/.test(location.search), recs: new Map(), cases: new Map(), matieres: new Map(), img: 0, derniereScene: null, nbConstr: 0, msTotal: 0, msMax: 0, nbEnfants: -1, tScan: 0, tVeille: 0, pas: 0, pret: false, parques: new Set(), caches: new Map() };

  // ----- signature d'un groupe : change dès qu'un descendant bouge, apparaît, disparaît ou se cache -----
  function signature(rec) {
    const g = rec.g;
    let a = 0, b = 0, n = 0;
    const terme = (o, vis) => {
      n++;
      const mt = o.material; if (mt && mt.color) a += (mt.color.getHex() + (mt.emissive ? mt.emissive.getHex() * 3 : 0) + (mt.opacity || 0) * 7) * 0.0001;
      const p = o.position, s = o.scale, q = o.quaternion;
      a += (vis ? 1 : 0.37) * (p.x * 1.3 + p.y * 2.9 + p.z * 4.1 + s.x * 5.3 + s.y * 6.7 + s.z * 7.9 + q.x * 3.1 + q.y * 3.7 + q.z * 4.3 + q.w * 4.9);
      b += (vis ? 2 : 0.5) * (p.x * 0.7 - p.y * 1.7 + p.z * 2.3 - s.x * 3.1 + s.y * 3.3 - s.z * 3.7 + q.x * 1.9 - q.y * 2.1 + q.z * 2.7 - q.w * 2.9);   // pas de terme lié à l'ordre : les pièces écartées sont ajoutées après les autres
    };
    for (let p = g; p && p !== scene; p = p.parent) terme(p, true);   // la racine et ses parents (leur visibilité est suivie à part : les modules cachent les groupes lointains)
    if (rec.direct) { for (const o of g.children) if (o.isMesh) terme(o, o.visible); }
    else g.traverse(o => { if (o !== g) terme(o, o.visible); });
    if (rec.det) for (const d of rec.det) terme(d.o, d.o.visible);   // pièces retirées de la scène (Codeur 325) : toujours surveillées
    return a.toFixed(4) + "|" + b.toFixed(4) + "|" + n;
  }
  function dansScene(g) { for (let p = g; p; p = p.parent) if (p === scene) return true; return false; }   // Codeur 328 : le groupe est-il encore (indirectement) dans la scène ?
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
    if (rec.direct) { for (const o of g.children) voir(o); } else { const parc = o => { voir(o); for (const c of o.children) if (!c.userData.fusionNon) parc(c); }; parc(g); }   // Codeur 382 : un sous-groupe marqué fusionNon (drapeau animé...) n'est jamais fusionné, même si son parent l'est
    return liste;
  }

  // Codeur 325 : les originaux fusionnés (et les nœuds cachés depuis un moment) sont RETIRÉS de la liste d'enfants de leur parent (donc de la scène,
  // du parcours du rendu et des comptes) mais gardent leur .parent : leurs matrices, leurs positions du monde et leurs modifications continuent de marcher.
  // Dès que quelqu'un touche à un pièce retirée (parent.remove, clear, visible = true sur un nœud rangé), elle revient à sa place.
  function surveiller(p) {
    if (p.userData.fzSurv) { p.userData.fzSurv++; return; }
    p.userData.fzSurv = 1;
    p.remove = function (...a) { for (const o of a) rendreObjet(o); return THREE.Object3D.prototype.remove.apply(this, a); };
    p.clear = function () { for (const o of this.userData.fzKids ? [...this.userData.fzKids] : []) rendreObjet(o); return THREE.Object3D.prototype.clear.call(this); };
  }
  function nePlusSurveiller(p) {
    if (!p.userData.fzSurv || --p.userData.fzSurv > 0) return;
    delete p.userData.fzSurv; delete p.remove; delete p.clear; delete p.userData.fzKids;
  }
  function rendreObjet(o) {   // quelqu'un veut cet objet : retour à sa place
    if (!o || !o.userData) return;
    if (o.userData.fzPark) desparquer(o, false);
    else if (o.userData.fzRec) { const r = o.userData.fzRec; defusionner(r, false); }
  }
  function ajouterEnfantRange(p, o) { (p.userData.fzKids || (p.userData.fzKids = new Set())).add(o); }
  function ecarter(rec, oui) {
    if (oui) {
      const det = [];
      for (const o of rec.meshes) { const p = o.parent; if (!p) continue; const i = p.children.indexOf(o); if (i >= 0) det.push({ o, p, i }); }
      for (const d of det) {
        const i = d.p.children.indexOf(d.o); if (i < 0) continue;
        d.p.children.splice(i, 1); d.o.userData.fzRec = rec; surveiller(d.p); ajouterEnfantRange(d.p, d.o);
      }
      rec.det = det;
    } else if (rec.det) {
      const det = rec.det.slice().sort((a, b) => a.i - b.i); rec.det = null;
      for (const d of det) {
        delete d.o.userData.fzRec;
        if (d.p.userData.fzKids) d.p.userData.fzKids.delete(d.o);
        if (d.o.parent === d.p && d.p.children.indexOf(d.o) < 0) d.p.children.splice(Math.min(d.i, d.p.children.length), 0, d.o);
        nePlusSurveiller(d.p);
      }
    }
    for (const o of rec.meshes) o.layers.set(oui ? 1 : 0);
    rec.ecarte = oui;
  }
  // nœuds cachés depuis plus de 1,5 s (groupes lointains cachés par un module, créatures sauvages invisibles) : rangés hors de la scène
  function parquer(o) {
    const p = o.parent; if (!p) return;
    const i = p.children.indexOf(o); if (i < 0) return;
    p.children.splice(i, 1);
    o.userData.fzPark = { p, i }; F.parques.add(o); surveiller(p); ajouterEnfantRange(p, o);
    Object.defineProperty(o, "visible", { configurable: true, enumerable: true, get() { return false; }, set(v) { if (v) desparquer(o, true); } });
  }
  function desparquer(o, montrer) {
    const inf = o.userData.fzPark; if (!inf) return;
    delete o.userData.fzPark; F.parques.delete(o); delete o.visible;
    o.visible = !!montrer;
    const p = inf.p;
    if (p.userData.fzKids) p.userData.fzKids.delete(o);
    if (o.parent === p && p.children.indexOf(o) < 0) p.children.splice(Math.min(inf.i, p.children.length), 0, o);
    nePlusSurveiller(p);
  }
  function contientMaillage(o) { if (o.isMesh) return true; for (const c of o.children) if (contientMaillage(c)) return true; return false; }
  function contientLumiere(o) { if (o.isLight) return true; for (const c of o.children) if (contientLumiere(c)) return true; return false; }
  function parcours(o, now, nouveau, aRanger) {
    for (const c of o.children) {
      if (c.userData.fusionNon || c.isLight || c === camera) continue;
      const r = F.recs.get(c); if (r && r.etat === "fusionne") continue;
      if (c.visible === false) {
        const t = F.caches.get(c) || now; nouveau.set(c, t);
        if (now - t >= 1500 && contientMaillage(c) && !contientLumiere(c)) aRanger.push(c);
      } else if (c.children.length) parcours(c, now, nouveau, aRanger);
    }
  }
  function rangerCaches(now) {
    const nouveau = new Map(), aRanger = [];
    parcours(scene, now, nouveau, aRanger);
    F.caches = nouveau;
    for (const c of aRanger) { parquer(c); F.caches.delete(c); }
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
  // Codeur 328 : le groupe a quitté la scène (retiré, libéré, parent retiré...) : ses originaux reviennent dans leur groupe, son double disparaît à la prochaine construction du carré.
  // Avant, on testait seulement `g.parent` : un sous-groupe d'un modèle retiré (coupé par couper()) gardait son parent, restait « fusionné » et son double flottait dans la scène.
  function retirer(rec) {
    if (rec.ecarte) ecarter(rec, false);
    if (rec.etat === "fusionne") salir(rec.case);
    rec.meshes = []; rec.etat = "dyn"; rec.sig = null;
    for (const [k, r] of F.recs) if (r === rec) { F.recs.delete(k); break; }   // oublié : s'il revient dans la scène, scanner() le reprend à zéro
  }
  // un groupe fusionné dont une géométrie est libérée (dispose) : on le défait aussitôt
  function surveillerGeometrie(rec) {
    for (const o of rec.meshes) {
      const geo = o.geometry, u = geo.userData;
      if (!u.fzRecs) {
        u.fzRecs = new Set();
        geo.addEventListener("dispose", () => { const l = [...u.fzRecs]; u.fzRecs.clear(); for (const r of l) if (r.etat === "fusionne") { if (dansScene(r.g)) defusionner(r, false); else retirer(r); } });
      }
      u.fzRecs.add(rec);
    }
  }
  function devenirDynamique(rec) {
    rec.changes++;
    const fin = rec.changes > 2;
    defusionner(rec, fin);
    if (fin) couper(rec);
  }

  // ----- un passage (toutes les 250 ms) -----
  function passage(now) {
    rangerCaches(now);
    if (scene.children.length !== F.nbEnfants) scanner();
    let budget = 10;   // au plus 10 groupes passent à « fusionné » par passage
    for (const rec of [...F.recs.values()]) {
      const g = rec.g;
      if (rec.etat === "dyn") { if (!dansScene(g)) retirer(rec); continue; }   // Codeur 328 : un groupe animé retiré de la scène est oublié (plus de fiche qui traîne)
      if (!dansScene(g)) { retirer(rec); continue; }   // Codeur 328 : plus dans la scène (lui-même ou un de ses parents a été retiré) : le double disparaît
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
      if (m.length < 1) { rec.etat = "dyn"; continue; }   // Codeur 352 : même 1 ou 2 pièces se joignent au double du carré (une pièce par matière et par carré, pas un appel de plus)
      budget--;
      rec.meshes = m; rec.case = caseDe(g); rec.etat = "fusionne";
      surveillerGeometrie(rec);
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
    for (const rec of [...F.recs.values()]) if (rec.etat === "fusionne") { if (!dansScene(rec.g)) retirer(rec); else if (!visibleChaine(rec.g)) defusionner(rec, false); }   // Codeur 328 : sorti de la scène = double retiré à l'image suivante, sans attendre le passage de 250 ms   // un module a caché le groupe : ses originaux reprennent la main tout de suite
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
    for (const o of [...F.parques]) desparquer(o, false);
    F.caches.clear();
    for (const c of F.cases.values()) liberer(c);
    F.cases.clear(); F.recs.clear(); F.nbEnfants = -1; F.pret = false;
  };
  F.diag = function () {   // pour les essais : l'état de chaque groupe
    return [...F.recs.values()].map(r => ({ etat: r.etat, meshes: r.meshes.length, tous: (() => { let n = 0; r.g.traverse(o => { if (o.isMesh) n++; }); return n; })(), prof: r.prof, direct: !!r.direct, visible: r.g.visible, ch: r.changes, cles: Object.keys(r.g.userData || {}).join(","), x: Math.round(r.g.position.x), z: Math.round(r.g.position.z) }));
  };
  F.activer = function (oui) {   // essais : coupe ou remet la fusion (tout revient à l'état d'origine quand on la coupe)
    oui = oui !== false; if (oui === F.actif) return F.actif;
    F.actif = oui; if (!oui) F.rendre();
    return F.actif;
  };
  F.desactiver = function () { return F.activer(false); };
  F.cles = () => [...F.matieres.keys()];
  // Codeur 328 : contrôle « aucun double orphelin » : groupes fusionnés qui ne sont plus dans la scène, carrés qui gardent des doubles sans groupe fusionné pour les nourrir
  F.orphelins = function () {
    let hors = 0, sansGroupe = 0; const vivants = new Set();
    for (const r of F.recs.values()) if (r.etat === "fusionne") { if (!dansScene(r.g)) hors++; else vivants.add(r.case); }
    for (const [k, c] of F.cases) if (c.doubles.length && !vivants.has(k) && !c.sale) sansGroupe += c.doubles.length;
    return { groupesHorsScene: hors, doublesSansGroupe: sansGroupe };
  };
  F.stats = function () {
    let fus = 0, dyn = 0, ec = 0, dbl = 0;
    for (const r of F.recs.values()) { if (r.etat === "fusionne") { fus++; ec += r.meshes.length; } else if (r.etat === "dyn") dyn++; }
    for (const c of F.cases.values()) dbl += c.doubles.length;
    return { actif: F.actif, rangesHors: F.parques.size, constructions: F.nbConstr, msMax: Math.round(F.msMax), msTotal: Math.round(F.msTotal), groupes: F.recs.size, fusionnes: fus, dynamiques: dyn, doubles: dbl, originauxEcartes: ec };
  };
  // les réglages de la caméra : la couche 1 n'est jamais activée, donc les originaux écartés ne sont pas dessinés (ni dans les ombres)
  return F;
})();
window.FUSION_MONDE = FUSION_MONDE;   // Codeur 325 : un « const » global n'est pas une propriété de window ; exposé pour les essais (stats(), activer(), desactiver())
