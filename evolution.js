// evolution.js (Codeur 283) : la SCÈNE D'ÉVOLUTION, douce et spectaculaire. Elle remplace jouerEvolution d'effets.js (chargé avant ; effets.js n'est pas touché).
//   jouerEvolution(scene, objetAvant, objetApres, info) -> Promise ; info (facultatif) = { de: "Tisonnet", en: "Brasidor" } : les noms (titre, couleurs de l'élément,
//   durée et ampleur d'après le stade). Sans info la scène marche aussi (pas de titre). Appelée par jeu.js (combat classique) et arene.js (fin de match) ; objetApres doit
//   être placé comme objetAvant (s'il n'a pas de parent il est ajouté à la scène) ; à la fin objetAvant est invisible (au jeu de le retirer), objetApres est visible,
//   les échelles et les matériaux d'origine sont rendus.
// Déroulement (K = fraction de la durée) : 0 - 0,16 une colonne de lumière monte autour de la créature, des points lumineux (couleurs de l'élément) tournent et montent ;
//   0,16 - 0,72 une silhouette blanche qui pulse alterne l'ancienne et la nouvelle forme, de plus en plus vite, anneaux de lumière ; 0,72 - 0,78 éclat blanc, la nouvelle
//   forme apparaît, éclat de particules ; 0,78 - 1 la nouvelle forme fait sa pose « joie » et le nom s'affiche (« Tisonnet est devenu Brasidor ! »).
//   Durées : 4,4 s (stade 2), 5,2 s (stade 3), 6,6 s (4e stade ou Majestueux), 8 s (Colossium : éclairs et petite secousse de l'image, sauf « mouvements réduits »).
//   On peut la passer (touche ou clic) après 2 s : elle saute à l'éclat, un 2e appui la termine.
// Sons : SONS.effet("evo-montee" / "evo-eclat" / "evo-grondement"...) et le cri de la nouvelle forme (cris.js). Aucun fichier. Tout est nettoyé à la fin
//   (géométries, matériaux, texture, écouteurs, titre, matériaux des créatures remis) ; aucune allocation dans la boucle d'images.
(function () {
  "use strict";
  if (typeof THREE === "undefined") return;
  const COUL = { "Feu": 0xff8a30, "Eau": 0x40a8ff, "Plante": 0x62cc4c, "Pierre": 0xd2bc90, "Terre": 0xc08a52, "Air": 0xc4ecff, "Électrique": 0xffe650, "Métal": 0xd3dcea, "Glace": 0xa6ecff };
  const lisse = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const fiche = n => { try { return (typeof FICHE !== "undefined" && FICHE[n]) || null; } catch (e) { return null; } };
  const reduit = () => { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } };
  const son = n => { try { if (typeof SONS !== "undefined" && SONS) SONS.effet(n); } catch (e) { /* rien */ } };
  const cri = n => { try { if (typeof crier === "function") crier(n, "evolution"); } catch (e) { /* rien */ } };

  function meshes(o) { const l = []; o.traverse(m => { if (m.isMesh && m.material) l.push([m, m.material]); }); return l; }
  function taille(o) {
    if (o.userData && o.userData.h) return o.userData.h;
    return new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y || 1;
  }

  window.jouerEvolution = function (scene, avant, apres, info) {
    return new Promise(resolve => {
      let fini = false, nettoie = null;
      try { nettoie = lancer(scene, avant, apres, info || {}, () => { if (fini) return; fini = true; resolve(); }); } catch (e) {
        console.error("evolution.js", e);
        try { if (nettoie) nettoie(); } catch (e2) { /* rien */ }
        if (avant) avant.visible = false; if (apres) apres.visible = true;
        resolve();
      }
    });
  };

  function lancer(scene, avant, apres, info, termine) {
    const fN = fiche(info.en) || fiche(apres.userData && apres.userData.nom) || {};
    const stade = fN.stade || 2, maj = fN.rang === "majestueux", sg = fN.rang === "supergiga";
    const colossal = info.en === "Colossium" || (sg && stade >= 4);
    const gros = colossal || stade >= 4 || maj;
    const dur = colossal ? 8000 : gros ? 6600 : stade >= 3 ? 5200 : 4400;
    const T = colossal ? 1.6 : gros ? 1.3 : stade >= 3 ? 1.1 : 1;       // ampleur
    const NB = colossal ? 190 : gros ? 140 : stade >= 3 ? 100 : 70;      // points lumineux
    const doux = reduit();
    const cEl = new THREE.Color(COUL[fN.element] || 0xfff0b0), cBlanc = new THREE.Color(0xffffff), cOr = new THREE.Color(0xfff2b8);

    if (!apres.parent) { apres.position.copy(avant.position); apres.quaternion.copy(avant.quaternion); scene.add(apres); }
    const P = new THREE.Vector3(); avant.updateWorldMatrix(true, false); avant.getWorldPosition(P);
    const hA = taille(avant), hB = taille(apres), h = Math.max(hA, hB);
    const sA = avant.scale.clone(), sB = apres.scale.clone(), yA = avant.position.y, yB = apres.position.y;
    const lA = meshes(avant), lB = meshes(apres);
    apres.visible = false; avant.visible = true;

    // matière blanche partagée (silhouette) ; la couleur passe du blanc à l'or et au ton de l'élément
    const blanc = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    const propres = [blanc], geos = [];
    const own = (x, liste) => { liste.push(x); return x; };
    const mat = (c, op, add) => own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), propres);

    const racine = new THREE.Group(); racine.position.copy(P); scene.add(racine);
    // colonne de lumière
    const gCol = own(new THREE.CylinderGeometry(1, 1.25, 1, 20, 1, true), geos), mCol = mat(cEl, 0, false);
    const colonne = new THREE.Mesh(gCol, mCol); colonne.visible = false; racine.add(colonne);
    const mCol2 = mat(cBlanc, 0, false), colonne2 = new THREE.Mesh(gCol, mCol2); colonne2.visible = false; racine.add(colonne2);
    // anneaux au sol
    const gAn = own(new THREE.RingGeometry(0.8, 1, 32), geos), anneaux = [];
    for (let i = 0; i < 4; i++) { const m = mat(i % 2 ? cOr : cEl, 0, true), a = new THREE.Mesh(gAn, m); a.rotation.x = -Math.PI / 2; a.position.y = 0.06 + i * 0.01; a.visible = false; racine.add(a); anneaux.push([a, m]); }
    // halo de l'éclat
    const gHalo = own(new THREE.SphereGeometry(1, 16, 12), geos), mHalo = mat(0xffffff, 0, true), halo = new THREE.Mesh(gHalo, mHalo); halo.visible = false; halo.position.y = h * 0.5; racine.add(halo);
    // points lumineux (un seul objet Points, texture ronde dessinée une fois)
    const cv = document.createElement("canvas"); cv.width = cv.height = 32;
    const g2 = cv.getContext("2d"), gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32);
    const tex = own(new THREE.CanvasTexture(cv), propres);
    const pos = new Float32Array(NB * 3), col = new Float32Array(NB * 3), vit = new Float32Array(NB * 3), par = new Float32Array(NB * 4);   // par : angle, rayon, hauteur de départ, vitesse
    const tons = [cEl, cBlanc, cOr, cEl.clone().lerp(cBlanc, 0.5)];
    for (let i = 0; i < NB; i++) {
      const c = tons[i % 4]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      par[i * 4] = Math.random() * 6.283; par[i * 4 + 1] = (0.35 + Math.random() * 0.75) * (0.35 * h + 0.5) * Math.sqrt(T); par[i * 4 + 2] = Math.random() * h * 1.6; par[i * 4 + 3] = 0.35 + Math.random() * 0.7;
    }
    const gPts = own(new THREE.BufferGeometry(), geos);
    gPts.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gPts.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mPts = own(new THREE.PointsMaterial({ size: 0.34 * Math.sqrt(T) + h * 0.03, map: tex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }), propres);
    const pts = new THREE.Points(gPts, mPts); pts.frustumCulled = false; pts.visible = false; racine.add(pts);
    // éclairs de Colossium : 3 lignes brisées réutilisées
    const eclairs = [];
    if (colossal && !doux) {
      for (let i = 0; i < 3; i++) {
        const gl = own(new THREE.BufferGeometry(), geos), ps = new Float32Array(9 * 3);
        gl.setAttribute("position", new THREE.BufferAttribute(ps, 3));
        const ml = own(new THREE.LineBasicMaterial({ color: 0xfff6b0, transparent: true, opacity: 0.9, fog: false }), propres), ln = new THREE.Line(gl, ml);
        ln.frustumCulled = false; ln.visible = false; racine.add(ln); eclairs.push({ ln, ps, gl, t: 0 });
      }
    }
    const canvas = (document.querySelector("canvas") || null);
    let titre = null, aide = null;
    if (info.de && info.en) {
      titre = document.createElement("div"); titre.textContent = tr("{de} est devenu {en} !", { de: info.de, en: info.en });   // Codeur 376 : tr() pour la langue
      titre.style.cssText = "position:fixed;left:0;right:0;top:12%;text-align:center;z-index:9999;pointer-events:none;font:bold " + (colossal ? 46 : gros ? 42 : 36) + "px Georgia,serif;color:#fff;text-shadow:0 0 14px #" + cEl.getHexString() + ",0 3px 8px rgba(0,0,0,.55);opacity:0;transition:opacity .5s;padding:0 12px";
      document.body.appendChild(titre);
    }
    aide = document.createElement("div"); aide.textContent = tr("Touche l'écran pour passer");
    aide.style.cssText = "position:fixed;left:0;right:0;top:22%;text-align:center;z-index:9999;pointer-events:none;font:16px Georgia,serif;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.7);opacity:0;transition:opacity .6s";
    document.body.appendChild(aide);

    let t0 = performance.now(), K = 0, blancAvant = false, blancApres = false, flashFait = false, tFlash = 0, passe = 0, avale = 0, derniere = performance.now(), arret = false;
    const faits = {};
    const quand = (nom, seuil, f) => { if (faits[nom]) return; if (K >= seuil) { faits[nom] = true; if (K < seuil + 0.08) f(); } };
    const poser = (liste, oui) => { for (let i = 0; i < liste.length; i++) liste[i][0].material = oui ? blanc : liste[i][1]; };

    function eclair(e, dt) {
      e.t -= dt; if (e.t > 0) return;
      e.t = 0.05 + Math.random() * 0.09;
      const top = h * (2.2 + Math.random() * 0.8), x0 = (Math.random() - 0.5) * h * 1.4, z0 = (Math.random() - 0.5) * h * 1.4, x1 = (Math.random() - 0.5) * h * 0.5, z1 = (Math.random() - 0.5) * h * 0.5;
      for (let j = 0; j < 9; j++) {
        const f = j / 8, d = (j === 0 || j === 8) ? 0 : h * 0.18;
        e.ps[j * 3] = x0 + (x1 - x0) * f + (Math.random() - 0.5) * d; e.ps[j * 3 + 1] = top * (1 - f); e.ps[j * 3 + 2] = z0 + (z1 - z0) * f + (Math.random() - 0.5) * d;
      }
      e.gl.attributes.position.needsUpdate = true; e.ln.visible = Math.random() < 0.8;
    }

    function image() {
      if (arret) return;
      const maintenant = performance.now(), dt = Math.min(0.1, (maintenant - derniere) / 1000); derniere = maintenant;
      K = Math.min(1, (maintenant - t0) / dur);
      const tt = K * dur / 1000;
      // aide « passer » après 2 s
      if (maintenant - t0 > 2000 && aide) aide.style.opacity = K < 0.97 ? "0.85" : "0";
      // sons
      quand("montee", 0.16, () => son(gros ? "evo-montee-grand" : "evo-montee"));
      if (colossal) quand("gronde", 0.36, () => son("evo-grondement"));
      quand("eclat", 0.72, () => { son(gros ? "evo-eclat-grand" : "evo-eclat"); setTimeout(() => { if (!arret) cri(info.en || ""); }, 180); });

      // colonne et lumière
      const monte = lisse(K / 0.16), apres0 = K > 0.72 ? 1 - lisse((K - 0.74) / 0.22) : 1;
      const pulse = 0.5 + 0.5 * Math.sin(tt * (4 + 12 * lisse((K - 0.16) / 0.56)));
      const Hc = h * (1.2 + 2.2 * monte) * T, R = (0.55 * h + 0.5) * Math.sqrt(T);
      colonne.visible = colonne2.visible = K < 0.995;
      colonne.scale.set(R * (1.1 - 0.35 * lisse((K - 0.4) / 0.32)), Hc, R * (1.1 - 0.35 * lisse((K - 0.4) / 0.32))); colonne.position.y = Hc / 2;
      colonne2.scale.set(R * 0.3, Hc, R * 0.3); colonne2.position.y = Hc / 2;
      mCol.opacity = Math.min(1, monte) * (0.2 + 0.1 * pulse) * (K > 0.72 ? Math.max(0, 1 - (K - 0.72) / 0.12) : 1) * 1;
      mCol2.opacity = mCol.opacity * 0.8;
      // anneaux
      for (let i = 0; i < anneaux.length; i++) {
        const [a, m] = anneaux[i];
        if (K < 0.16 || K > 0.72) { a.visible = false; continue; }
        const f = (tt * 0.85 + i / anneaux.length) % 1;
        a.visible = true; a.scale.setScalar((0.25 + f * 1.15) * R * 1.6); m.opacity = (1 - f) * 0.55;
      }
      // silhouette blanche : alterne ancienne et nouvelle forme de plus en plus vite
      const dB = 0.56 * dur / 1000;
      let montrerAvant = K < 0.72, blA = false, blB = false;
      if (K >= 0.16 && K < 0.72) {
        const tau = (K - 0.16) * dur / 1000, f0 = 1.6, f1 = 17;
        const N = f0 * tau + (f1 - f0) * tau * tau / (2 * dB);
        const apresMontre = Math.floor(N) % 2 === 1;
        montrerAvant = !apresMontre; blA = montrerAvant; blB = apresMontre;
        const tint = Math.min(1, tau / dB);
        blanc.color.copy(cBlanc).lerp(cOr, 0.35 * tint * (0.5 + 0.5 * Math.sin(N * 3.14)));
      } else if (K < 0.16) { blA = K > 0.1; blanc.color.copy(cBlanc); }
      if (K < 0.74) {
        const p = Math.sin(tt * 9) * 0.035 * lisse((K - 0.1) / 0.1), lev = h * 0.07 * lisse((K - 0.05) / 0.5);
        const f = 1 + p;
        avant.visible = montrerAvant; apres.visible = !montrerAvant;
        avant.scale.set(sA.x * f, sA.y * f, sA.z * f); apres.scale.set(sB.x * f, sB.y * f, sB.z * f);
        avant.position.y = yA + lev; apres.position.y = yB + lev;
        if (blA !== blancAvant) { poser(lA, blA); blancAvant = blA; }
        if (blB !== blancApres) { poser(lB, blB); blancApres = blB; }
        if (!montrerAvant && !blB) { poser(lB, true); blancApres = true; }
      } else {
        if (!flashFait) {
          flashFait = true; tFlash = tt;
          poser(lA, false); poser(lB, false); blancAvant = blancApres = false;
          avant.visible = false; avant.scale.copy(sA); avant.position.y = yA; apres.visible = true; apres.position.y = yB;
          // l'éclat : les points partent en gerbe
          for (let i = 0; i < NB; i++) {
            const a = Math.random() * 6.283, v = (1.4 + Math.random() * 2.6) * Math.sqrt(T) * (0.7 + 0.3 * h / (h + 2)), e = 0.25 + Math.random() * 0.6;
            vit[i * 3] = Math.cos(a) * v; vit[i * 3 + 2] = Math.sin(a) * v; vit[i * 3 + 1] = (1.2 + Math.random() * 2.8) * e * 1.8;
          }
        }
        const k = (tt - tFlash);
        const g = lisse(k / 0.5), sur = 1 + 0.12 * Math.sin(Math.min(1, k / 0.6) * Math.PI);
        apres.scale.set(sB.x * sur, sB.y * sur, sB.z * sur);
        if (k > 0.6) apres.scale.copy(sB);
        void g;
        if (typeof animerModele === "function") { try { animerModele(apres, k, "joie", 1); } catch (e) { /* rien */ } }
      }
      // halo de l'éclat
      const kh = (K - 0.7) / 0.14;
      if (kh > 0 && kh < 1) { halo.visible = true; const e = kh < 0.4 ? kh / 0.4 : 1 - (kh - 0.4) / 0.6; mHalo.opacity = Math.max(0, e) * 0.95; halo.scale.setScalar(h * (0.7 + 1.1 * kh) * T); halo.position.y = h * 0.5; }
      else halo.visible = false;
      // points lumineux
      pts.visible = K < 0.995;
      if (K < 0.74) {
        mPts.opacity = Math.min(1, K / 0.1) * 0.95;
        for (let i = 0; i < NB; i++) {
          const a = par[i * 4] + tt * (1.4 + 3 * lisse((K - 0.16) / 0.56)) * par[i * 4 + 3], r = par[i * 4 + 1] * (1 - 0.55 * lisse((K - 0.3) / 0.42)), y = (par[i * 4 + 2] + tt * par[i * 4 + 3] * h * 0.55 * T) % (h * 1.7 * T);
          pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r;
        }
      } else {
        const k = tt - tFlash;
        mPts.opacity = Math.max(0, 1 - (k - 0.3) / (dur / 1000 * 0.22));
        for (let i = 0; i < NB; i++) {
          if (!faits["burst"]) { /* positions de départ : celles de la dernière image */ }
          vit[i * 3 + 1] -= 2.2 * dt;
          pos[i * 3] += vit[i * 3] * dt; pos[i * 3 + 1] += vit[i * 3 + 1] * dt; pos[i * 3 + 2] += vit[i * 3 + 2] * dt;
          if (pos[i * 3 + 1] < 0.05) { pos[i * 3 + 1] = 0.05; vit[i * 3 + 1] = 0; vit[i * 3] *= 0.9; vit[i * 3 + 2] *= 0.9; }
        }
        faits["burst"] = true;
      }
      gPts.attributes.position.needsUpdate = true;
      // éclairs et secousse (Colossium)
      if (colossal) {
        const actif = K > 0.34 && K < 0.76;
        for (const e of eclairs) { if (actif) eclair(e, dt); else e.ln.visible = false; }
        if (canvas && !doux) {
          if (actif) { const s = 3 * (K > 0.7 ? 1 - (K - 0.7) / 0.06 : lisse((K - 0.34) / 0.1)); canvas.style.transform = "translate(" + ((Math.random() - 0.5) * 2 * s).toFixed(1) + "px," + ((Math.random() - 0.5) * 2 * s).toFixed(1) + "px)"; }
          else canvas.style.transform = "";
        }
      }
      // titre
      if (titre) titre.style.opacity = K > 0.8 ? "1" : "0";
      if (K >= 1) { arreter(); return; }
      requestAnimationFrame(image);
    }

    // passer : après 2 s, un appui saute à l'éclat, un 2e appui termine
    function appui(e) {
      const maintenant = performance.now();
      if (maintenant < avale) { e.stopPropagation(); e.preventDefault(); return; }
      if (maintenant - t0 < 2000) return;
      e.stopPropagation(); e.preventDefault(); avale = maintenant + 350;
      if (K < 0.74) { passe++; t0 = maintenant - 0.74 * dur; } else arreter();
    }
    const evts = ["keydown", "pointerdown", "click", "pointerup", "keyup"];
    evts.forEach(n => window.addEventListener(n, appui, true));

    function arreter() {
      if (arret) return; arret = true;
      evts.forEach(n => window.removeEventListener(n, appui, true));
      poser(lA, false); poser(lB, false);
      avant.scale.copy(sA); avant.position.y = yA; avant.visible = false;
      apres.scale.copy(sB); apres.position.y = yB; apres.visible = true;
      if (typeof animerModele === "function") { try { animerModele(apres, 0, "repos", 1); } catch (e) { /* rien */ } }
      scene.remove(racine);
      geos.forEach(g => g.dispose()); propres.forEach(m => m.dispose());
      if (canvas) canvas.style.transform = "";
      if (titre && titre.parentNode) titre.parentNode.removeChild(titre);
      if (aide && aide.parentNode) aide.parentNode.removeChild(aide);
      termine();
    }
    requestAnimationFrame(image);
    setTimeout(arreter, dur + 4000);   // filet de sécurité (onglet en arrière-plan)
    return arreter;
  }
})();
