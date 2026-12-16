// ambiance.js : ciel, soleil/lune, jour et nuit, brouillard, météo, eau (voir HABITATS.md).
// Une seule globale : construireAmbiance(scene, camera, rendu, monde) -> ambiance
//   ambiance.maj(dt, t, joueurPos)   à appeler à chaque image
//   ambiance.altLune (hauteur de la Lune : > 0 = au-dessus de l'horizon ; elle suit sa phase, voir lune.js) ; ambiance.heure (0 à 24), ambiance.vitesseJour (heures de jeu par seconde réelle ; 24 h = 12 min)
//   ambiance.estNuit(), ambiance.meteoA(x, z) -> "beau" | "pluie" | "neige" | "orage" | "vent"
//   ambiance.meteoActuelle() -> météo à la position du joueur ; ambiance.forcerMeteo(nom|null) (pour les essais)
//   ambiance.brancherEau(mesh) : donne l'eau animée (reflets du ciel, petites vagues, brillance du soleil) à une surface.
//   ambiance.jour : numéro de la journée de jeu (0, 1, 2…), +1 à chaque minuit ; ambiance.saisonNom() -> "printemps"|"été"|"automne"|"hiver"
//     (7 journées par saison, 28 par année, on commence au printemps ; saisons.js s'en sert, et la météo en dépend un peu :
//     en hiver la pluie devient neige et il neige parfois partout, en automne il pleut un peu plus)
//     Les surfaces sont aussi repérées toutes seules : monde.eaux (liste de mesh) ou mesh plat à monde.niveauEau.
"use strict";

// ---------- réglages ----------
const A_NB_PARTICULES = 1100;   // pluie, neige, cendres, poussière : un seul Points, autour du joueur (baisser sur un vieux Mac)
const A_BOITE = 24;             // demi-largeur de la boîte de particules autour du joueur
const A_HAUT = 18;              // hauteur de la boîte
const A_FAR = 450;              // camera.far
const A_JOUR_SECONDES = 720;    // une journée = 12 minutes
const A_OMBRE_DEMI = 48;        // demi-taille de la caméra d'ombre (suit le joueur)
const A_OMBRE_TEXTURE = 2048;
// ombres selon la qualité : rayon autour du joueur (m), taille de la carte d'ombre, carte refaite 1 image sur "cadence"
// (en basse qualité menu.js coupe les ombres : rien n'est dessiné)
// "immo" : cadence quand le joueur ne bouge plus (la carte d'ombre est refaite moins souvent) ; "creatures" : rayon (m) au-delà duquel
// une créature sauvage ne projette plus d'ombre (voir sauvages.js, niveauOmbreCreatures)
const A_OMBRE_QUALITE = { basse: { demi: 30, tex: 512, cadence: 4, immo: 4, creatures: 0 }, moyenne: { demi: 30, tex: 640, cadence: 2, immo: 3, creatures: 22 }, haute: { demi: 40, tex: 1024, cadence: 1, immo: 2, creatures: 32 } };

function construireAmbiance(scene, camera, rendu, monde) {
  const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const C = (h) => new THREE.Color(h);
  const a_h = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };

  // ---------- on retire les lumières déjà là ----------
  const vieilles = [];
  scene.traverse(o => { if (o.isLight) vieilles.push(o); });
  for (const l of vieilles) { if (l.parent) l.parent.remove(l); if (l.target && l.target.parent) l.target.parent.remove(l.target); }

  rendu.shadowMap.enabled = true;
  camera.far = A_FAR; camera.updateProjectionMatrix();

  // ---------- lumières ----------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x5a7a3a, 0.75);
  scene.add(hemi);
  const lumiere = new THREE.DirectionalLight(0xffffff, 0.9);
  lumiere.castShadow = true;
  lumiere.shadow.mapSize.set(A_OMBRE_TEXTURE, A_OMBRE_TEXTURE);
  Object.assign(lumiere.shadow.camera, { left: -A_OMBRE_DEMI, right: A_OMBRE_DEMI, top: A_OMBRE_DEMI, bottom: -A_OMBRE_DEMI, near: 1, far: 220 });
  lumiere.shadow.bias = -0.0006;
  lumiere.shadow.camera.updateProjectionMatrix();
  scene.add(lumiere); scene.add(lumiere.target);

  // réglage des ombres selon la qualité (appelé au chargement, puis de temps en temps) ; la carte d'ombre n'est refaite
  // qu'une image sur deux en qualité moyenne (shadowMap.autoUpdate = false, needsUpdate mis juste avant chaque rendu)
  let ombreDemi = A_OMBRE_DEMI, ombreImg = 0, ombreCad = 1, ombreCadImmo = 1, ombreImmo = 0, ombreVu = "";
  window.rayonOmbreCreatures = 32;
  function a_reglerOmbres() {
    let q = "haute";
    try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* garde haute */ }
    const o = A_OMBRE_QUALITE[q] || A_OMBRE_QUALITE.haute;
    ombreCad = o.cadence; ombreCadImmo = o.immo; window.rayonOmbreCreatures = o.creatures;
    const sh = lumiere.shadow, cam = sh.camera;
    if (ombreDemi !== o.demi) {
      ombreDemi = o.demi;
      Object.assign(cam, { left: -o.demi, right: o.demi, top: o.demi, bottom: -o.demi }); cam.updateProjectionMatrix();
    }
    if (sh.mapSize.x !== o.tex) {
      sh.mapSize.set(o.tex, o.tex);
      if (sh.map) { sh.map.dispose(); sh.map = null; }
    }
    ombreVu = q + (rendu.shadowMap.enabled ? "+" : "-");
  }
  window.reglerOmbresQualite = a_reglerOmbres;   // appelé par appliquerQualite : les ombres suivent tout de suite un changement de qualité
  const ombrePrec = { x: 0, z: 0 };
  rendu.shadowMap.autoUpdate = false;
  {
    const rendreAvant = rendu.render.bind(rendu); let vuAvant = "";
    rendu.render = function (s, c) {
      if ((ombreImg & 63) === 0) a_reglerOmbres();
      const frais = ombreVu !== vuAvant; vuAvant = ombreVu;
      rendu.shadowMap.needsUpdate = frais || (ombreImg % (ombreImmo > 20 ? ombreCadImmo : ombreCad) === 0);
      ombreImg++;
      return rendreAvant(s, c);
    };
  }
  a_reglerOmbres();

  scene.fog = new THREE.Fog(0xbfe0f5, 60, 300);

  // ---------- le ciel (un seul dôme avec un shader) ----------
  const U = {
    uHaut: { value: C(0x3a86d8) }, uHorizon: { value: C(0xbfe0f5) }, uSoleil: { value: new THREE.Vector3(0, 1, 0) },
    uLune: { value: new THREE.Vector3(0, -1, 0) }, uSoleilCoul: { value: C(0xfff2dd) }, uNuit: { value: 0 }, uLunePh: { value: 0.5 }, uLuneFrac: { value: 1 },
    uTemps: { value: 0 }, uCouv: { value: 0.5 }, uNuageCoul: { value: C(0xffffff) }, uNuageOmbre: { value: C(0x9aa4b4) },
    uEclair: { value: 0 }, uEclairDir: { value: new THREE.Vector3(1, 0.1, 0) }, uVent: { value: new THREE.Vector2(0.01, 0.004) },
  };
  const cielMat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: [
      "varying vec3 vD; uniform vec3 uHaut,uHorizon,uSoleil,uLune,uSoleilCoul,uNuageCoul,uNuageOmbre,uEclairDir; uniform float uNuit,uTemps,uCouv,uEclair,uLunePh,uLuneFrac; uniform vec2 uVent;",
      "float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
      "float bruit(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }",
      "float fbm(vec2 p){ float s=0.0, a=0.5; for(int k=0;k<4;k++){ s+=a*bruit(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }",
      "void main(){",
      "  vec3 d = normalize(vD);",
      "  float h = clamp(d.y, 0.0, 1.0);",
      "  vec3 col = mix(uHorizon, uHaut, pow(h, 0.55));",
      "  if (d.y < 0.0) col = mix(uHorizon, uHorizon*0.9, clamp(-d.y*5.0,0.0,1.0));",
      "  float cs = max(dot(d, uSoleil), 0.0);",
      "  col += uSoleilCoul * (pow(cs, 8.0) * 0.18 + pow(cs, 90.0) * 0.5) * (1.0 - uNuit*0.9);",
      "  col += uSoleilCoul * smoothstep(0.9993, 0.9997, cs) * 1.6 * (1.0 - uCouv*0.8);",
      "  if (uNuit > 0.01 && d.y > 0.0) {",
      "    vec2 uv = vec2(atan(d.x, d.z) * 90.0, asin(d.y) * 108.0); vec2 c = floor(uv); vec2 f = fract(uv);",
      "    float r = h21(c); vec2 o = vec2(h21(c+3.1), h21(c+7.7))*0.6+0.2;",
      "    float e = step(0.965, r) * smoothstep(0.22, 0.0, length(f - o)) * (0.5 + 0.5*sin(uTemps*2.0 + r*60.0));",
      "    col += vec3(0.9,0.93,1.0) * e * uNuit * (1.0 - uCouv) * smoothstep(0.0, 0.15, d.y);",
      "  }",
      "  float cl = dot(d, uLune);",
      "  col += vec3(0.75,0.82,1.0) * pow(max(cl,0.0), 40.0) * 0.18 * uNuit * (0.25 + 0.75 * uLuneFrac);",
      "  if (cl > 0.995) {",   // Codeur 189 : la Lune a une vraie phase (lune.js) : la partie éclairée est à droite quand elle grandit, à gauche quand elle diminue
      "    vec3 rr = normalize(cross(uLune, vec3(0.0,1.0,0.0)) + vec3(0.0,0.0,0.00001)); vec3 uu = cross(rr, uLune);",
      "    vec2 q = vec2(dot(d, rr), dot(d, uu)) / 0.055; float rq = length(q);",
      "    if (rq < 1.0) {",
      "      vec3 nn = vec3(q, sqrt(1.0 - rq*rq)); float a = uLunePh * 6.28318;",
      "      vec2 bp = vec2(dot(uSoleil, rr), dot(uSoleil, uu)); bp = length(bp) > 0.0001 ? normalize(bp) : vec2(1.0, 0.0);",   // Codeur 192 : le côté éclairé est tourné vers le Soleil (croissant incliné au crépuscule)
      "      vec3 sv = vec3(bp * abs(sin(a)), -cos(a));",
      "      float lit = smoothstep(-0.04, 0.04, dot(nn, sv));",
      "      vec3 mc = mix(vec3(0.17,0.2,0.28), vec3(0.93,0.95,0.9) * (0.9 + 0.1*bruit(q*4.0+2.0)), lit);",
      "      float vis = mix(0.5, 1.0, uNuit) * (1.0 - uCouv*0.7) * mix(lit, 0.55 + 0.45*lit, uNuit);",   // de jour : pâle, et seule la partie éclairée se voit
      "      col = mix(col, mc, smoothstep(1.0, 0.93, rq) * vis);",
      "    }",
      "  }",
      "  if (d.y > 0.01) {",
      "    vec2 p = d.xz / (d.y + 0.18) * 1.3 + uVent * uTemps;",
      "    float n = fbm(p);",
      "    float seuil = mix(0.62, 0.30, uCouv);",
      "    float m = smoothstep(seuil, seuil + 0.22, n) * smoothstep(0.01, 0.16, d.y);",
      "    float eclaire = clamp(fbm(p + uSoleil.xz*0.15) - n + 0.5, 0.0, 1.0);",
      "    vec3 nc = mix(uNuageOmbre, uNuageCoul, eclaire);",
      "    nc += uSoleilCoul * pow(cs, 6.0) * 0.25 * (1.0 - uNuit);",
      "    col = mix(col, nc, m * mix(0.8, 1.0, uCouv));",
      "  }",
      "  float ce = max(dot(d, normalize(uEclairDir)), 0.0);",
      "  col += vec3(0.85,0.88,1.0) * uEclair * (pow(ce, 6.0) * 0.9 + 0.15);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}",
    ].join("\n"),
  });
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 14), cielMat);
  ciel.frustumCulled = false; ciel.renderOrder = -1000;
  scene.add(ciel);

  // éclair dessiné (une ligne brisée au loin)
  const eclairGeo = new THREE.BufferGeometry();
  eclairGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(10 * 3), 3));
  const eclairLigne = new THREE.Line(eclairGeo, new THREE.LineBasicMaterial({ color: 0xeef2ff, fog: false, transparent: true, depthWrite: false }));
  eclairLigne.frustumCulled = false; eclairLigne.visible = false; eclairLigne.renderOrder = -900;
  scene.add(eclairLigne);

  // ---------- météo par zone ----------
  let tTotal = 0, forcee = null;
  function a_type(nom) {
    if (/neige/.test(nom)) return "neige";
    if (/volcan/.test(nom)) return "volcan";
    if (/plateau/.test(nom)) return "orage";
    if (/falaise|dune/.test(nom)) return "vent";
    if (/forêt|foret|pré|pre|étang|etang|plage|champs/.test(nom)) return "pluviable";
    return "beau";
  }
  const A_SAISONS = ["printemps", "été", "automne", "hiver"];
  const a_saison = () => A_SAISONS[Math.floor(((amb.jour || 0) % 28 + 28) % 28 / 7)];
  function a_meteoDe(nom) {
    const ty = a_type(nom);
    const sai = a_saison();
    const creneau = Math.floor(tTotal / 100); // la météo change toutes les 100 s de jeu environ
    const h = a_h(creneau, nom.length * 7 + nom.charCodeAt(0));
    if (ty === "neige") return "neige";
    if (ty === "orage") return h > 0.3 ? "orage" : "beau";
    if (ty === "vent") return h > 0.15 ? "vent" : "beau";
    if (ty === "pluviable") return h > (sai === "automne" ? 0.68 : 0.78) ? (sai === "hiver" ? "neige" : "pluie") : (sai === "hiver" && h < 0.12 ? "neige" : "beau");
    if (ty === "beau" && sai === "hiver" && h > 0.9) return "neige";
    return "beau";
  }
  function nomZone(x, z) { try { return (monde && monde.zoneA(x, z)) || "pré"; } catch (e) { return "pré"; } }
  function meteoA(x, z) { return forcee || a_meteoDe(nomZone(x, z)); }

  // intensités lissées de chaque effet
  const I = { pluie: 0, neige: 0, orage: 0, vent: 0, cendres: 0, chaleur: 0 };
  function a_cibles(p) {
    const nom = nomZone(p.x, p.z), m = forcee || a_meteoDe(nom), ty = a_type(nom);
    const vol = ty === "volcan" && !forcee ? 1 : 0;
    return {
      pluie: m === "pluie" ? 1 : m === "orage" ? 0.6 : 0, neige: m === "neige" ? 1 : 0, orage: m === "orage" ? 1 : 0,
      vent: m === "vent" ? 1 : m === "orage" ? 0.4 : 0, cendres: vol, chaleur: vol,
    };
  }

  // ---------- les particules (un seul Points) ----------
  const N = A_NB_PARTICULES;
  const pos = new Float32Array(N * 3), typ = new Float32Array(N), vit = new Float32Array(N), alea = new Float32Array(N);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("typ", new THREE.BufferAttribute(typ, 1));
  pGeo.setAttribute("alea", new THREE.BufferAttribute(alea, 1));
  const PU = { uPx: { value: 1 }, uLum: { value: 1 } };
  const pMat = new THREE.ShaderMaterial({
    uniforms: PU, transparent: true, depthWrite: false, fog: false,
    vertexShader: [
      "attribute float typ; attribute float alea; varying float vT; varying float vA; uniform float uPx;",
      "void main(){ vT = typ; vA = alea; vec4 mv = modelViewMatrix * vec4(position,1.0);",
      "  float base = typ < 0.5 ? 0.0 : typ < 1.5 ? 26.0 : typ < 2.5 ? 7.0 : typ < 3.5 ? 5.0 : 9.0;",
      "  gl_PointSize = clamp(base * uPx * 14.0 / max(-mv.z, 0.5), 0.0, 40.0 * uPx);",
      "  gl_Position = typ < 0.5 ? vec4(2.0,2.0,2.0,1.0) : projectionMatrix * mv; }",
    ].join("\n"),
    fragmentShader: [
      "varying float vT; varying float vA; uniform float uLum;",
      "void main(){ vec2 p = gl_PointCoord - 0.5; float a; vec3 c;",
      "  if (vT < 1.5) { a = (1.0 - smoothstep(0.0, 0.05, abs(p.x))) * (1.0 - smoothstep(0.35, 0.5, abs(p.y))) * 0.45; c = vec3(0.75,0.82,0.92); }",
      "  else if (vT < 2.5) { a = (1.0 - smoothstep(0.15, 0.5, length(p))) * 0.9; c = vec3(1.0); }",
      "  else if (vT < 3.5) { a = (1.0 - smoothstep(0.1, 0.5, length(p))) * 0.8; c = mix(vec3(0.25,0.22,0.22), vec3(1.0,0.45,0.1), step(0.93, vA)); }",
      "  else { a = (1.0 - smoothstep(0.05, 0.5, length(p))) * 0.35; c = mix(vec3(0.85,0.78,0.6), vec3(0.55,0.62,0.32), step(0.7, vA)); }",
      "  if (a < 0.01) discard;",
      "  gl_FragColor = vec4(c * (vT > 3.5 || vT < 1.5 ? uLum : mix(1.0, uLum, 0.5)), a); }",
    ].join("\n"),
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false; points.renderOrder = 10;
  scene.add(points);
  const centre = new THREE.Vector3(0, 0, 0);
  const vent = new THREE.Vector3(1, 0, 0.4);

  function a_tirer(i, haut) {
    pos[i * 3] = centre.x + (Math.random() * 2 - 1) * A_BOITE;
    pos[i * 3 + 2] = centre.z + (Math.random() * 2 - 1) * A_BOITE;
    pos[i * 3 + 1] = centre.y + (haut ? A_HAUT : Math.random() * A_HAUT - 3);
    const w = [I.pluie, I.neige, I.cendres * 0.5, I.vent * 0.7];
    const s = w[0] + w[1] + w[2] + w[3];
    const dens = Math.min(1, Math.max(I.pluie, I.neige, I.cendres * 0.5, I.vent * 0.6));
    let ty = 0;
    if (s > 0.01 && Math.random() < dens) {
      let r = Math.random() * s; ty = 1;
      for (let k = 0; k < 4; k++) { r -= w[k]; if (r <= 0) { ty = k + 1; break; } }
    }
    typ[i] = ty; alea[i] = Math.random();
    vit[i] = ty === 1 ? -16 - Math.random() * 4 : ty === 2 ? -1.4 - Math.random() * 0.8 : ty === 3 ? -0.35 - Math.random() * 0.6 : ty === 4 ? -0.2 + Math.random() * 0.5 : -2;
  }
  for (let i = 0; i < N; i++) { a_tirer(i, false); }

  function a_majParticules(dt, t) {
    const lim = A_BOITE;
    for (let i = 0; i < N; i++) {
      const j = i * 3, ty = typ[i];
      let x = pos[j], y = pos[j + 1], z = pos[j + 2];
      if (ty > 0) {
        const f = ty === 1 ? 0.35 : ty === 2 ? 1 : ty === 3 ? 0.6 : 5;
        const g = ty === 2 ? 1 + I.vent : 1;
        x += vent.x * f * g * dt; z += vent.z * f * g * dt; y += vit[i] * dt;
        if (ty === 2) { x += Math.sin(t * 1.3 + alea[i] * 40) * 0.5 * dt; z += Math.cos(t * 1.1 + alea[i] * 33) * 0.5 * dt; }
        if (ty === 3) y += (0.5 + Math.sin(t + alea[i] * 20) * 0.3) * dt;
        if (ty === 4) y += Math.sin(t * 2 + alea[i] * 50) * 0.8 * dt;
      }
      const dx = x - centre.x, dz = z - centre.z;
      if (dx > lim) x -= 2 * lim; else if (dx < -lim) x += 2 * lim;
      if (dz > lim) z -= 2 * lim; else if (dz < -lim) z += 2 * lim;
      pos[j] = x; pos[j + 1] = y; pos[j + 2] = z;
      const bas = y < centre.y - 3, haut = y > centre.y + A_HAUT + 1;
      if (bas || haut || (ty === 0 && Math.random() < 0.02)) {
        a_tirer(i, false);
        if (bas || haut) pos[j + 1] = (typ[i] === 3 || typ[i] === 4) ? centre.y + Math.random() * A_HAUT * 0.8 : centre.y + A_HAUT;
      }
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.typ.needsUpdate = true; pGeo.attributes.alea.needsUpdate = true;
  }

  // ---------- l'eau ----------
  const eauxFaites = new WeakSet();
  const EAU_U = { uTemps: { value: 0 }, uCielEau: { value: C(0xbfe0f5) }, uSolEau: { value: new THREE.Vector3(0, 1, 0) }, uSolCoul: { value: C(0xffffff) }, uBrille: { value: 1 } };
  function brancherEau(mesh) {
    if (!mesh || eauxFaites.has(mesh)) return; eauxFaites.add(mesh);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m || !m.isMaterial || m.userData.a_eau) continue; m.userData.a_eau = true;
      const avant = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        if (avant) avant(sh, r);
        Object.assign(sh.uniforms, EAU_U);
        sh.vertexShader = "varying vec3 vAW;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vAW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = "varying vec3 vAW; uniform float uTemps; uniform vec3 uCielEau, uSolEau, uSolCoul; uniform float uBrille;\n" + sh.fragmentShader.replace("#include <color_fragment>",
          "#include <color_fragment>\n" +
          " vec3 av = normalize(cameraPosition - vAW);\n" +
          " float w1 = sin(vAW.x*1.7 + uTemps*1.3) + sin(vAW.z*2.1 - uTemps*1.1) + sin((vAW.x+vAW.z)*3.3 + uTemps*2.1)*0.6;\n" +
          " float w2 = sin(vAW.x*4.1 - uTemps*2.3) * sin(vAW.z*3.7 + uTemps*1.7);\n" +
          " vec3 nn = normalize(vec3(cos(vAW.x*1.7+uTemps*1.3)*0.05 + w2*0.04, 1.0, cos(vAW.z*2.1-uTemps*1.1)*0.05 - w2*0.04));\n" +
          " float fr = pow(1.0 - clamp(dot(av, nn), 0.0, 1.0), 3.0);\n" +
          " diffuseColor.rgb = mix(diffuseColor.rgb * (0.94 + w1*0.025), uCielEau, clamp(0.08 + fr*0.4, 0.0, 0.5));\n" +
          " vec3 rf = reflect(-av, nn);\n" +
          " float br = pow(max(dot(rf, uSolEau), 0.0), 120.0) * uBrille;\n" +
          " diffuseColor.rgb += uSolCoul * br * (0.6 + 0.4*sin(vAW.x*9.0+vAW.z*7.0+uTemps*3.0));\n");
      };
      m.needsUpdate = true;
    }
  }
  function a_chercherEaux() {
    if (!monde) return;
    if (Array.isArray(monde.eaux)) monde.eaux.forEach(brancherEau);
    else if (monde.eau && monde.eau.isMesh) brancherEau(monde.eau);
    else {
      const niv = typeof monde.niveauEau === "number" ? monde.niveauEau : null;
      scene.traverse(o => {
        if (!o.isMesh || !o.geometry || o.userData.a_vu) return; o.userData.a_vu = true;
        if (o === ciel || !o.material || !o.material.isMeshLambertMaterial) return;
        const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
        const b = g.boundingBox, plat = (b.max.y - b.min.y) < 1.2, y = o.position.y + (b.min.y + b.max.y) / 2 * o.scale.y;
        const c = o.material.color, bleu = c && c.b > 0.45 && c.b > c.r * 1.4 && c.b > c.g * 1.05 && !o.material.vertexColors;
        const large = (b.max.x - b.min.x) * o.scale.x > 20;
        if (plat && large && (niv !== null ? Math.abs(y - niv) < 0.35 && (bleu || o.material.vertexColors) : bleu && y < 2)) brancherEau(o);
      });
    }
  }
  let eauChercheeA = -99;

  // ---------- le jour et la nuit ----------
  const amb = {
    heure: 10, jour: 0, saisonNom: () => a_saison(), vitesseJour: 24 / A_JOUR_SECONDES, brancherEau,
    estNuit() { return this.heure < 5.5 || this.heure >= 20.5; },
    meteoA, forcerMeteo(m) { forcee = m || null; },
    meteoActuelle() { return forcee || a_meteoDe(nomZone(centre.x, centre.z)); },
    intensites: I,
  };

  const K = {
    hautJour: C(0x3a86d8), horJour: C(0xbfe0f5), hautNuit: C(0x1a2a58), horNuit: C(0x32447a), horCouch: C(0xff9a5a), hautCouch: C(0x6a74b8),
    hautGris: C(0x808890), horGris: C(0xaab0b6), soleilHaut: C(0xfff2dd), soleilBas: C(0xffa060), lune: C(0x8ea6ff),
    hemiJour: C(0xffffff), hemiNuit: C(0x7f90c8), solJour: C(0x6a8a48), solNuit: C(0x34406a), brumeVolcan: C(0xc89870), brumeNeige: C(0xdfe8f0),
  };
  const t1 = new THREE.Color(), t2 = new THREE.Color(), cielHaut = new THREE.Color(), cielHor = new THREE.Color();
  const dirSol = new THREE.Vector3(), dirLune = new THREE.Vector3(), dirL = new THREE.Vector3(), cible = new THREE.Vector3();
  let prochainEclair = 5, eclairT = 0, fovAvant = 0;

  amb.maj = function (dt, t, joueurPos) {
    dt = Math.min(dt || 0.016, 0.1);
    tTotal += dt;
    const hAvant = this.heure;
    this.heure = (this.heure + this.vitesseJour * dt) % 24;
    if (this.heure < hAvant) this.jour++;
    const jp = joueurPos || camera.position;
    centre.set(jp.x, jp.y, jp.z);
    if (tTotal - eauChercheeA > 5) { eauChercheeA = tTotal; a_chercherEaux(); }

    const ci = a_cibles(centre), k = 1 - Math.exp(-dt * 0.4);
    for (const n in I) I[n] += (ci[n] - I[n]) * k;
    const gris = clamp(Math.max(I.pluie * 0.7, I.orage * 0.95, I.neige * 0.55), 0, 1);

    // soleil : se lève à 6 h, se couche à 18 h
    const ang = (this.heure - 6) / 12 * Math.PI;
    dirSol.set(Math.cos(ang) * 0.8, Math.sin(ang), Math.sin(ang) * 0.35).normalize();   // se lève à l'est (+x), midi vers le sud (+z), se couche à l'ouest (-x) : la boussole d'orientation.js s'appuie là-dessus
    const s = Math.sin(ang);
    // Codeur 192 : la Lune suit le même trajet que le Soleil, en retard de (phase x 360 degrés) : nouvelle lune = avec le Soleil, premier quartier = 90 degrés à l'est (haute au coucher du Soleil),
    // pleine lune = à l'opposé (se lève au coucher), dernier quartier = 90 degrés à l'ouest (haute au lever du Soleil) ; ~50 minutes plus tard chaque jour
    let phLune = 0.5; if (typeof lunePhaseCiel === "function") { const lp0 = lunePhaseCiel(this.jour, this.heure); if (isFinite(lp0)) phLune = lp0; }
    const angL = ang - phLune * Math.PI * 2;
    dirLune.set(Math.cos(angL) * 0.8, Math.sin(angL), Math.sin(angL) * 0.35).normalize();
    this.altLune = dirLune.y;
    const jour = lisse(-0.12, 0.28, s);
    const nuit = 1 - lisse(-0.25, 0.05, s);
    const couch = Math.exp(-Math.pow(s / 0.22, 2)) * (1 - gris * 0.6);

    cielHaut.copy(K.hautNuit).lerp(K.hautJour, jour); cielHor.copy(K.horNuit).lerp(K.horJour, jour);
    cielHor.lerp(K.horCouch, couch * 0.75); cielHaut.lerp(K.hautCouch, couch * 0.35);
    const lumGris = 0.45 + 0.65 * jour;
    const grisCiel = gris * (1 - 0.7 * clamp(+this.arcEclaircie || 0, 0, 1));   // Codeur 177 : quand un arc-en-ciel est là (fin d'averse), le ciel gris est un peu éclairci (seulement la couleur du ciel : pluie, brouillard et sons ne changent pas)
    cielHaut.lerp(t1.copy(K.hautGris).multiplyScalar(lumGris), grisCiel);
    cielHor.lerp(t2.copy(K.horGris).multiplyScalar(lumGris), grisCiel);
    U.uHaut.value.copy(cielHaut); U.uHorizon.value.copy(cielHor);
    U.uSoleil.value.copy(dirSol); U.uLune.value.copy(dirLune);
    U.uSoleilCoul.value.copy(K.soleilBas).lerp(K.soleilHaut, lisse(0.0, 0.5, s));
    U.uNuit.value = nuit; if (typeof lunePhaseCiel === "function") { const lp = lunePhaseCiel(this.jour, this.heure); U.uLunePh.value = lp; U.uLuneFrac.value = (1 - Math.cos(lp * 6.28318)) / 2; } U.uTemps.value = tTotal; EAU_U.uTemps.value = tTotal;
    U.uCouv.value = clamp(0.28 + gris * 0.75 + I.vent * 0.1, 0, 1);
    U.uNuageCoul.value.setRGB(1, 1, 1).lerp(K.soleilBas, couch * 0.6).multiplyScalar(0.35 + 0.75 * jour).lerp(t1.setRGB(0.55, 0.57, 0.6).multiplyScalar(0.5 + 0.5 * jour), gris * 0.7);
    U.uNuageOmbre.value.setRGB(0.6, 0.65, 0.75).multiplyScalar(0.4 + 0.7 * jour).lerp(t1.setRGB(0.4, 0.42, 0.45).multiplyScalar(0.5 + 0.5 * jour), gris);
    vent.set(1 + Math.sin(tTotal * 0.05) * 0.4, 0, 0.4 + Math.cos(tTotal * 0.04) * 0.3).multiplyScalar(1 + I.vent * 2.5 + I.orage);
    U.uVent.value.set(0.006 + I.vent * 0.01, 0.002);
    ciel.position.copy(camera.position);
    // le dôme ne doit jamais dépasser le plan lointain de la caméra (qualité Basse : far réduit) : on le rétrécit au besoin (le shader n'utilise que la direction : même ciel)
    ciel.scale.setScalar(Math.min(1, camera.far * 0.9 / 300));

    // brouillard : suit le ciel, plus serré par mauvais temps
    const fc = scene.fog.color.copy(cielHor);
    fc.lerp(t1.copy(K.brumeNeige).multiplyScalar(0.4 + 0.65 * jour), I.neige * 0.5);
    fc.lerp(t1.copy(K.brumeVolcan).multiplyScalar(0.35 + 0.65 * jour), I.chaleur * 0.35);
    scene.fog.near = lerp(55, 15, Math.max(gris * 0.8, I.neige * 0.9)) * (1 - I.chaleur * 0.2);
    scene.fog.far = lerp(310, 120, Math.max(I.pluie * 0.7, I.neige * 0.8, I.orage * 0.7)) * (1 - I.chaleur * 0.25);
    if (nuit > 0.5) scene.fog.far = Math.min(scene.fog.far, 260);
    scene.background = scene.fog.color;

    // éclairs lointains
    if (I.orage > 0.5) {
      prochainEclair -= dt;
      if (prochainEclair <= 0) {
        prochainEclair = 4 + Math.random() * 9; eclairT = 0.45;
        const az = Math.random() * Math.PI * 2;
        U.uEclairDir.value.set(Math.cos(az), 0.12, Math.sin(az));
        const p = eclairGeo.attributes.position; let off = 0;
        for (let q = 0; q < 10; q++) { off += (Math.random() - 0.5) * 22; p.setXYZ(q, Math.cos(az) * 260 - Math.sin(az) * off, 120 - q * 13, Math.sin(az) * 260 + Math.cos(az) * off); }
        p.needsUpdate = true; eclairLigne.visible = true;
      }
    }
    let flash = 0;
    if (eclairT > 0) {
      eclairT -= dt;
      const ph = Math.max(eclairT, 0) / 0.45; flash = ph > 0.7 ? 1 : ph > 0.6 ? 0.2 : ph > 0.4 ? 0.9 : ph;
      eclairLigne.material.opacity = clamp(flash, 0, 1);
      if (eclairT <= 0) { eclairLigne.visible = false; flash = 0; }
    }
    eclairLigne.position.set(centre.x, 0, centre.z);
    U.uEclair.value = flash * 0.7;

    // lumières : soleil le jour, lune bleutée la nuit (jamais noir)
    const sunUp = lisse(-0.02, 0.2, s);
    lumiere.color.copy(U.uSoleilCoul.value).lerp(K.lune, 1 - sunUp);
    lumiere.intensity = Math.max(0.95 * (1 - gris * 0.65) * sunUp + 0.3 * (1 - sunUp) * (1 - gris * 0.4), 0.05);
    dirL.copy(sunUp > 0.15 || dirLune.y < 0.05 ? dirSol : dirLune);
    if (dirL.y < 0.2) dirL.y = 0.2;
    dirL.normalize();
    hemi.color.copy(K.hemiNuit).lerp(K.hemiJour, jour).lerp(t1.setRGB(0.8, 0.82, 0.88), gris * 0.4);
    hemi.groundColor.copy(K.solNuit).lerp(K.solJour, jour);
    hemi.intensity = lerp(0.65, 0.75, jour) + flash * 0.9;
    // ombres : la caméra d'ombre suit le joueur, calée sur les pixels de la texture (pas de scintillement)
    // joueur immobile depuis une vingtaine d'images : la carte d'ombre est refaite moins souvent (cadence "immo")
    if (Math.hypot(centre.x - ombrePrec.x, centre.z - ombrePrec.z) > 0.02) ombreImmo = 0; else ombreImmo++;
    ombrePrec.x = centre.x; ombrePrec.z = centre.z;
    const pas = (2 * ombreDemi) / lumiere.shadow.mapSize.x * 4;
    cible.set(Math.round(centre.x / pas) * pas, Math.round(centre.y / pas) * pas, Math.round(centre.z / pas) * pas);
    lumiere.target.position.copy(cible); lumiere.target.updateMatrixWorld();
    lumiere.position.copy(cible).addScaledVector(dirL, 110);

    // eau
    EAU_U.uCielEau.value.copy(cielHor).lerp(cielHaut, 0.35);
    EAU_U.uSolEau.value.copy(sunUp > 0.1 || dirLune.y < 0.05 ? dirSol : dirLune);
    EAU_U.uSolCoul.value.copy(sunUp > 0.1 ? U.uSoleilCoul.value : K.lune);
    EAU_U.uBrille.value = (1 - gris) * 0.9 * (sunUp > 0.1 ? 1 : 0.5 * nuit * lisse(0.0, 0.15, dirLune.y));

    // air chaud qui tremble : très léger balancement du champ de vision
    camera.fov -= fovAvant;
    fovAvant = (typeof mouvementsReduits === "function" && mouvementsReduits()) ? 0 : (Math.sin(tTotal * 6.3) * 0.2 + Math.sin(tTotal * 2.1) * 0.12) * I.chaleur;
    camera.fov += fovAvant; camera.updateProjectionMatrix();

    PU.uPx.value = rendu.domElement.height / (rendu.getPixelRatio() * 700) * rendu.getPixelRatio();
    PU.uLum.value = 0.45 + 0.55 * jour + flash * 0.3;
    a_majParticules(dt, tTotal);
  };

  amb.maj(0.016, 0, camera.position);
  return amb;
}
