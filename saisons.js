// saisons.js : les quatre saisons et les fêtes des villages (voir A-FAIRE.md, « Ambiance »).
// Dépend de : THREE, monde.js (zones, villages, eaux, hauteurSol), decor.js (matériaux repérés dans la scène), ambiance.js.
// Chaque saison dure 7 journées de jeu (une journée = 12 minutes) ; l'année = 28 journées ; on commence au printemps.
//
// INTERFACE (tout le reste est préfixé n_ ou N_) :
//   initSaisons(scene, monde, ambiance)  -> api   (à appeler après construireDecor et construireAmbiance)
//   majSaisons(dt, t, joueurPos)                  (à chaque image ; joueurPos = joueur.position)
//   saisonActuelle()   -> "printemps" | "été" | "automne" | "hiver"
//   jourDeLAnnee()     -> 0 à 27 (0 = premier jour du printemps) ; api.annee() = nombre d'années écoulées
//   feteEnCours(nomVillage) -> null ou { nom, texte }   (fêtes les 3 derniers jours de chaque saison ; la nuit des lucioles : la nuit seulement)
//   creaturesDeSaison(element, saison) -> liste de noms de créatures favorisées (voir plus bas pour l'assemblage)
// L'api renvoyée par initSaisons : { surMessage(texte) à remplacer si on veut un autre affichage (par défaut une petite bulle),
//   forcerJour(n) pour les essais, jour(), annee() }.
// Sauvegarde : partie.calendrier = { jour, heure, fetesVues:{ "village|saison|année": true }, cueillettes } (lu et écrit tout seul si la variable globale « partie » existe).
// Ce que ça change, sans rien reconstruire (uniquement des couleurs de matériaux et quelques petits objets) :
//   - feuillus : feuilles orange/rouges/jaunes en automne, branches presque nues et grises en hiver, un peu de fleurs roses au printemps ;
//   - herbe, fougères, roseaux : jaunie l'été (surtout dunes et hauts plateaux), ocre à l'automne, gelée l'hiver ;
//   - sol : neige un peu partout l'hiver (sauf terre volcanique), sol ocre à l'automne ; étangs et rivière couverts de glace fine l'hiver ;
//   - printemps : un anneau de fleurs en plus autour du joueur ; automne : feuilles qui tombent (pétales roses au printemps) ;
//   - ambiance.js : en hiver la pluie devient neige, en automne il pleut un peu plus.
// Les décorations de fête (guirlandes, stands, bonshommes de neige, lanternes, lucioles) ne sont créées que quand on approche du village.
"use strict";

const N_FETE_DEBUT = 4;          // les fêtes ont lieu les journées 4, 5 et 6 de chaque saison
const N_FETE_VUE = 95;           // distance (m) du centre du village à partir de laquelle on prépare les décorations
const N_FLEURS = 240;            // fleurs en plus au printemps (baisser sur un vieux Mac)
const N_FEUILLES = 130;          // feuilles ou pétales qui tombent
const N_SAISONS = ["printemps", "été", "automne", "hiver"];

let n_E = null;                  // l'état (null tant que initSaisons n'a pas tourné)

// ---------- les créatures de saison (noms vérifiés contre CREATURES au premier appel) ----------
// Par élément : ce qu'on voit le plus à chaque saison, d'après les vrais animaux
// (papillon et abeille au printemps, libellule et luciole l'été, hibernation et animaux de neige l'hiver…).
const N_CREATURES = {
  Plante: { printemps: ["Pétalia", "Pollinou", "Trèflet", "Pousselin", "Nénuphin", "Lierrot"], "été": ["Pollinou", "Pétalia", "Lierrot", "Cactinet", "Ronciel"], automne: ["Glandinet", "Ronciel", "Moussinet", "Trèflet"], hiver: ["Moussinet", "Glandinet", "Cactinet"] },
  Eau: { printemps: ["Ondrel", "Clapotin", "Loutrin", "Castorin", "Gouttelune"], "été": ["Gouttelune", "Bulleau", "Perlin", "Coquillou", "Embrunet"], automne: ["Castorin", "Loutrin", "Ruisselot", "Clapotin"], hiver: ["Ruisselot", "Bulleau", "Perlin"] },
  Pierre: { printemps: ["Marmottin", "Grenatin", "Quartzou"], "été": ["Silexin", "Galetou", "Grenatin"], automne: ["Quartzou", "Graviot", "Basaltin", "Marmottin"], hiver: ["Ardoison", "Basaltin", "Fossilou"] },
  Terre: { printemps: ["Mottinet", "Lapiterre", "Fourmigal", "Suricou"], "été": ["Sabloux", "Suricou", "Fourmigal", "Argilou"], automne: ["Boueton", "Creusot", "Steppon", "Lapiterre"], hiver: ["Creusot", "Séismot", "Mottinet"] },
  Air: { printemps: ["Brisette", "Siffloton", "Libellair", "Zéphyrin", "Cigognot"], "été": ["Libellair", "Zéphyrin", "Mouettin", "Voletin"], automne: ["Cigognot", "Zéphyrin", "Voletin", "Chouettin"], hiver: ["Chouettin", "Nuageon", "Tourbillot"] },
  "Électrique": { printemps: ["Voltinet", "Statinou", "Voltilume"], "été": ["Voltilume", "Dynamou", "Éclairot", "Étincelou"], automne: ["Grésillon", "Zigzou", "Tonnerin"], hiver: ["Étincelou", "Ampérin"] },
  Feu: { printemps: ["Lumignon", "Tisonnet", "Crépitin"], "été": ["Flamichon", "Soufrelin", "Crépitin", "Braisille"], automne: ["Lumignon", "Bouillote", "Fumichat"], hiver: ["Tisonnet", "Fumichat", "Cendrillot", "Pétardou"] },
  "Métal": { printemps: ["Lucanin", "Lamelot", "Picoron"], "été": ["Lamelot", "Lucanin", "Chromel", "Cuivrot"], automne: ["Ferrolin", "Aimantin", "Boulonnet"], hiver: ["Étainot", "Clochin", "Aimantin"] },
  Glace: { printemps: ["Flocounet", "Cristigel", "Stalactin", "Glaçonnet"], "été": ["Cristigel", "Stalactin", "Givrou"], automne: ["Hermelin", "Neigeron", "Musquet"], hiver: ["Givrou", "Glaçonnet", "Polarin", "Hermelin", "Neigeron", "Musquet", "Morsinet", "Flocounet"] },
};
// Pour l'assemblage (sauvages.js, s_choisirNom) : une fois le pool d'un élément choisi,
//   const fav = (typeof creaturesDeSaison === "function") ? creaturesDeSaison(el, saisonActuelle()) : [];
//   const pf = pool.filter(c => fav.includes(c.nom));
//   const c = (pf.length && Math.random() < 0.55) ? s_choix(pf) : s_choix(pool);
// Les noms inconnus de CREATURES sont retirés, les listes renvoyées sont des copies (on peut les modifier).
function creaturesDeSaison(element, saison) {
  const e = N_CREATURES[element]; if (!e) return [];
  const l = e[saison]; if (!l) return [];
  let ok = l;
  try { if (typeof CREATURES !== "undefined") ok = l.filter(n => CREATURES.some(c => c.nom === n)); } catch (err) { ok = l; }
  return ok.slice();
}

// ---------- le calendrier ----------
const n_saisonDeJour = j => N_SAISONS[Math.floor((((j % 28) + 28) % 28) / 7)];
function saisonActuelle() { return n_E ? n_saisonDeJour(n_E.amb.jour || 0) : "printemps"; }
function jourDeLAnnee() { return n_E ? ((((n_E.amb.jour || 0) % 28) + 28) % 28) : 0; }

// les fêtes : une par saison
const N_FETES = {
  printemps: { id: "fleurs", nom: "La fête des fleurs", texte: "Des guirlandes de fleurs décorent le village : c'est la fête des fleurs !" },
  "été": { id: "lucioles", nom: "La nuit des lucioles", texte: "La nuit tombe sur le village : lanternes allumées et lucioles qui dansent, c'est la nuit des lucioles !", nuit: true },
  automne: { id: "recoltes", nom: "La fête des récoltes", texte: "Stands de fruits et guirlandes de feuilles : c'est la fête des récoltes ! Cueille 4 fruits pour le mini-concours." },
  hiver: { id: "neiges", nom: "La fête des neiges", texte: "Des bonshommes de neige et du chocolat chaud t'attendent : c'est la fête des neiges !" },
};
function n_fetePourVillage(nom) {
  if (!n_E) return null;
  const j = jourDeLAnnee(), f = N_FETES[n_saisonDeJour(j)];
  if (j % 7 < N_FETE_DEBUT) return null;
  if (f.nuit) { const h = n_E.amb.heure; if (!(h >= 19.5 || h < 5.5)) return null; }
  return f;
}
function feteEnCours(nomVillage) {
  const f = n_fetePourVillage(nomVillage);
  return f ? { nom: f.nom, texte: f.texte } : null;
}

// ---------- couleurs de saison : un petit morceau de GLSL ajouté aux matériaux de decor.js et de monde.js ----------
const n_GLSL_TETE = "varying vec3 sP; varying float sUp; varying float sPh; varying float sI; uniform vec4 uSai; uniform vec3 uZ[4];\n";
// mode : "feuillage", "herbe", "roseau", "sol", "monde" (arbres, herbe et rochers de monde.js : comme le feuillage, mais seulement sur les instances ; la mer partage ce matériau)
function n_glslFin(mode) {
  const f = mode === "feuillage" || mode === "monde", h = mode === "herbe", r = mode === "roseau", s = mode === "sol";
  return `
  {
    vec3 c = diffuseColor.rgb;
    float gr = smoothstep(0.0, 0.03, c.g - max(c.r, c.b));
    float z0 = 1.0 - smoothstep(0.7, 1.25, length(sP.xz - uZ[0].xy) / uZ[0].z);
    float z1 = 1.0 - smoothstep(0.7, 1.25, length(sP.xz - uZ[1].xy) / uZ[1].z);
    float z2 = 1.0 - smoothstep(0.7, 1.15, length(sP.xz - uZ[2].xy) / uZ[2].z);
    float z3 = 1.0 - smoothstep(0.7, 1.15, length(sP.xz - uZ[3].xy) / uZ[3].z);
    float jaune = max(z0, z1), chaud = max(z2, z3 * 0.7);
    float lum = dot(c, vec3(0.33));
    float pr = uSai.x, et = uSai.y, au = uSai.z, hi = uSai.w;
    ${f ? `
    float dec = gr * step(c.b, c.g * 0.27);
    vec3 a1 = vec3(0.62, 0.20, 0.03), a2 = vec3(0.50, 0.06, 0.03), a3 = vec3(0.68, 0.45, 0.05);
    vec3 aut = sPh < 0.5 ? mix(a1, a2, sPh * 2.0) : mix(a1, a3, (sPh - 0.5) * 2.0);
    aut *= 0.55 + lum * 3.0;
    c = mix(c, aut, dec * au);
    c = mix(c, vec3(0.20, 0.16, 0.12) * (0.7 + lum * 2.0), dec * hi * 0.75);
    c = mix(c, vec3(0.62, 0.66, 0.70), gr * (1.0 - dec) * hi * 0.18);
    c = mix(c, vec3(0.70, 0.74, 0.78), step(0.35, sUp) * hi * 0.55 * (1.0 - chaud));
    c = mix(c, vec3(0.65, 0.30, 0.34), dec * pr * step(0.84, sPh) * 0.6);
    c = mix(c, c * vec3(1.15, 1.1, 0.8), dec * et * 0.25);
    ` : ""}
    ${h || r || s ? `
    float gj = gr * (${r ? "0.9" : "1.0"});
    vec3 yel = vec3(0.50, 0.38, 0.07) * (0.55 + lum * 2.4);
    c = mix(c, yel, gj * et * (0.10 + 0.62 * jaune));
    vec3 och = vec3(0.34, 0.20, 0.04) * (0.55 + lum * 2.4);
    c = mix(c, och, gj * au * ${s ? "0.5" : "0.6"});
    c = mix(c, c * vec3(0.9, 1.15, 0.75) + vec3(0.0, 0.015, 0.0), gj * pr * 0.35);
    ` : ""}
    ${h || r ? `
    c = mix(c, vec3(0.55, 0.62, 0.66) * (0.8 + lum), (${r ? "gr" : "1.0"}) * hi * 0.55 * (1.0 - chaud));
    ` : ""}
    ${s ? `
    float nz = 0.5 + 0.5 * sin(sP.x * 0.11) * sin(sP.z * 0.13) + 0.25 * sin(sP.x * 0.43 + sP.z * 0.37);
    float neige = hi * smoothstep(0.80, 0.95, sUp) * clamp(0.55 + nz * 0.7, 0.3, 1.0) * (1.0 - chaud * 0.95);
    c = mix(c, vec3(0.80, 0.86, 0.92), clamp(neige, 0.0, 0.88));
    ` : ""}
    diffuseColor.rgb = ${mode === "monde" ? "mix(diffuseColor.rgb, c, sI)" : "c"};
  }
`;
}
function n_patcher(mat, mode) {
  if (!mat || mat.userData.n_saison) return false;
  mat.userData.n_saison = true;
  const avant = mat.onBeforeCompile, cle = mat.customProgramCacheKey ? mat.customProgramCacheKey() : "";
  mat.onBeforeCompile = (sh, rendu) => {
    if (avant) avant(sh, rendu);
    sh.uniforms.uSai = n_E.uSai; sh.uniforms.uZ = n_E.uZ;
    const inst = mode !== "sol";
    sh.vertexShader = n_GLSL_TETE + sh.vertexShader
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n sUp = objectNormal.y;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n" + (inst
        ? "#ifdef USE_INSTANCING\n sI = 1.0; sP = vec3(instanceMatrix[3].x, position.y, instanceMatrix[3].z); sPh = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071);\n#else\n sI = 0.0; sP = position; sPh = 0.5;\n#endif"
        : " sI = 0.0; sP = position; sPh = fract(position.x * 0.137 + position.z * 0.071);"));
    sh.fragmentShader = n_GLSL_TETE + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + n_glslFin(mode));
  };
  mat.customProgramCacheKey = () => cle + "_saison_" + mode;
  mat.needsUpdate = true;
  return true;
}

// ---------- petits outils ----------
const n_lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const n_h = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
const n_alea = (a, b) => a + (b - a) * Math.random();
function n_poidsSaisons(jourFrac) { // 4 poids qui font 1 ; transition d'une demi-journée de part et d'autre du changement
  const p = (jourFrac % 28) / 7, tw = 0.5 / 7, w = [];
  for (let s = 0; s < 4; s++) {
    let d = Math.abs(p - (s + 0.5)); if (d > 2) d = 4 - d;
    w.push(Math.min(1, Math.max(0, (0.5 + tw - d) / (2 * tw))));
  }
  const sum = w[0] + w[1] + w[2] + w[3] || 1;
  return w.map(x => x / sum);
}
function n_partie() { try { return (typeof partie !== "undefined") ? partie : null; } catch (e) { return null; } }
function n_stockage(p) { if (!p) return null; if (!p.calendrier) return null; return p.calendrier; }

// ---------- messages ----------
function n_bulle(texte) {
  if (typeof document === "undefined") return;
  let d = document.getElementById("saisons-bulle");
  if (!d) {
    d = document.createElement("div"); d.id = "saisons-bulle";
    d.style.cssText = "position:fixed;left:50%;top:12%;transform:translateX(-50%);max-width:min(560px,86vw);padding:10px 16px;border-radius:14px;background:rgba(255,248,230,0.94);color:#4a3320;font:600 15px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 3px 14px rgba(0,0,0,0.25);z-index:50;pointer-events:none;transition:opacity 0.6s;opacity:0";
    document.body.appendChild(d);
  }
  d.textContent = texte; d.style.opacity = "1";
  clearTimeout(n_E && n_E.tBulle); if (n_E) n_E.tBulle = setTimeout(() => { d.style.opacity = "0"; }, 7000);
}

// ---------- géométries et matériaux partagés des décorations ----------
function n_geo(nom) {
  const G = n_E.geos; if (G[nom]) return G[nom];
  let g;
  switch (nom) {
    case "poteau": g = new THREE.CylinderGeometry(0.09, 0.12, 3.2, 6); g.translate(0, 1.6, 0); break;
    case "ampoule": g = new THREE.SphereGeometry(0.14, 6, 4); break;
    case "boule": g = new THREE.SphereGeometry(1, 8, 6); break;
    case "fruit": g = new THREE.SphereGeometry(0.14, 6, 5); break;
    case "table": g = new THREE.BoxGeometry(2.0, 0.12, 0.9); g.translate(0, 0.95, 0); break;
    case "pied": g = new THREE.BoxGeometry(0.12, 0.95, 0.12); g.translate(0, 0.475, 0); break;
    case "toit": g = new THREE.ConeGeometry(1.5, 0.7, 4, 1); g.rotateY(Math.PI / 4); g.scale(1.0, 1, 0.6); g.translate(0, 2.75, 0); break;
    case "mat": g = new THREE.CylinderGeometry(0.05, 0.05, 1.9, 5); g.translate(0, 1.9, 0); break;
    case "nez": g = new THREE.ConeGeometry(0.06, 0.4, 5); g.rotateX(Math.PI / 2); break;
    case "pot": g = new THREE.CylinderGeometry(0.28, 0.22, 0.34, 8); g.translate(0, 1.18, 0); break;
    case "tasse": g = new THREE.CylinderGeometry(0.08, 0.06, 0.12, 6); g.translate(0, 1.07, 0); break;
    case "chapeau": g = new THREE.CylinderGeometry(0.16, 0.2, 0.26, 7); break;
    case "lanterne": g = new THREE.SphereGeometry(0.22, 8, 6); g.scale(1, 1.2, 1); break;
    case "fleurTete": g = new THREE.SphereGeometry(0.1, 6, 4); g.scale(1, 0.65, 1); g.translate(0, 0.38, 0); break;
    case "fleurTige": g = new THREE.CylinderGeometry(0.012, 0.012, 0.36, 4); g.translate(0, 0.18, 0); break;
  }
  return (G[nom] = g);
}
function n_mat(cle, hex, opts) {
  const M = n_E.mats; if (M[cle]) return M[cle];
  return (M[cle] = (opts && opts.basic) ? new THREE.MeshBasicMaterial(Object.assign({ color: hex }, opts.props || {})) : new THREE.MeshLambertMaterial(Object.assign({ color: hex }, (opts && opts.props) || {})));
}

// ---------- les décorations d'un village (créées à l'approche, retirées quand on s'éloigne) ----------
function n_hy(x, z) { try { return n_E.monde.hauteurSol(x, z); } catch (e) { return 0; } }
const n_COULEURS = {
  fleurs: [0xf7a3c0, 0xffffff, 0xf2d03a, 0xb07ae0, 0xff8aa8],
  recoltes: [0xd8581c, 0xe8a020, 0xb02a14, 0xf0c040],
  neiges: [0xffffff, 0xd84040, 0x4a8ae0, 0xf0d040],
  lucioles: [0xffd070, 0xffb050, 0xfff0a0],
};
function n_construireFete(vil, f) {
  const E = n_E, grp = new THREE.Group(), cx = vil.x, cz = vil.z, hy = n_hy(cx, cz);
  grp.position.set(cx, hy, cz);
  const D = { vil, f, grp, fruits: [], lucioles: null, bulbes: null, nb: 0 };
  const couls = n_COULEURS[f.id], tmp = new THREE.Matrix4(), col = new THREE.Color();
  const lieu = (r, a) => ({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: n_hy(cx + Math.cos(a) * r, cz + Math.sin(a) * r) - hy });
  // poteaux sur un grand cercle, guirlandes d'ampoules entre eux
  const NP = 12, RP = 18.5, P = [];
  for (let i = 0; i < NP; i++) P.push(lieu(RP, i / NP * Math.PI * 2 + 0.2));
  const poteaux = new THREE.InstancedMesh(n_geo("poteau"), n_mat("poteau", 0x7a5a3a), NP);
  poteaux.castShadow = false;
  P.forEach((p, i) => { tmp.makeTranslation(p.x, p.y, p.z); poteaux.setMatrixAt(i, tmp); });
  grp.add(poteaux);
  const NB = 9, ampoules = new THREE.InstancedMesh(n_geo("ampoule"), n_mat("ampoule", 0xffffff, { basic: true }), NP * NB);
  let k = 0;
  for (let i = 0; i < NP; i++) {
    const a = P[i], b = P[(i + 1) % NP];
    for (let j = 0; j < NB; j++) {
      const u = (j + 0.5) / NB, aff = 4 * u * (1 - u);
      tmp.makeTranslation(a.x + (b.x - a.x) * u, 3.05 + a.y + (b.y - a.y) * u - aff * 0.6, a.z + (b.z - a.z) * u);
      ampoules.setMatrixAt(k, tmp); ampoules.setColorAt(k, col.setHex(couls[(i + j) % couls.length])); k++;
    }
  }
  ampoules.instanceColor.needsUpdate = true; grp.add(ampoules);
  D.bulbes = ampoules;
  const nStands = 6;
  const stand = (i, hex1, hex2) => { // une petite table de marché avec un toit
    const l = lieu(8.8, i / nStands * Math.PI * 2 + 0.5), g = new THREE.Group();
    g.position.set(l.x, l.y, l.z); g.rotation.y = Math.atan2(-l.x, -l.z);
    const t = new THREE.Mesh(n_geo("table"), n_mat("table", 0x9a6a3a)); g.add(t);
    for (const [dx, dz] of [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]]) { const p = new THREE.Mesh(n_geo("pied"), n_mat("table", 0x9a6a3a)); p.position.set(dx, 0, dz); g.add(p); }
    for (const dx of [-0.9, 0.9]) { const m = new THREE.Mesh(n_geo("mat"), n_mat("table", 0x9a6a3a)); m.position.set(dx, 0, -0.38); g.add(m); }
    const toit = new THREE.Mesh(n_geo("toit"), n_mat("toit" + hex1, hex1)); g.add(toit);
    grp.add(g); return g;
  };

  if (f.id === "recoltes") {
    // stands de fruits ; chaque stand a 5 fruits sur la table, 4 fruits à cueillir en tout
    const NF = nStands * 5, fr = new THREE.InstancedMesh(n_geo("fruit"), n_mat("fruit", 0xffffff), NF);
    let q = 0; const cf = [0xd8381c, 0xe8a020, 0x9ac832, 0xd8581c, 0xb02a50];
    for (let i = 0; i < nStands; i++) {
      const g = stand(i, [0xd8581c, 0xe8a020, 0xb02a14][i % 3]);
      for (let j = 0; j < 5; j++) {
        const lx = -0.7 + j * 0.35, ly = 1.1 + (j % 2) * 0.04;
        grp.updateMatrixWorld(true); const w = new THREE.Vector3(lx, ly, 0.0); g.localToWorld(w); grp.worldToLocal(w);
        tmp.makeTranslation(w.x, w.y, w.z); fr.setMatrixAt(q, tmp); fr.setColorAt(q, col.setHex(cf[(i + j) % cf.length]));
        D.fruits.push({ i: q, x: w.x + cx, z: w.z + cz, pris: false, m: tmp.clone() }); q++;
      }
    }
    fr.instanceColor.needsUpdate = true; D.fr = fr; grp.add(fr);
  } else if (f.id === "neiges") {
    for (let i = 0; i < 6; i++) { // bonshommes de neige
      const l = lieu(10.5 + (i % 2) * 5.5, i / 6 * Math.PI * 2 + 1.1), g = new THREE.Group(), blanc = n_mat("neigeb", 0xf4f8ff);
      g.position.set(l.x, l.y, l.z); g.rotation.y = Math.atan2(-l.x, -l.z);
      const s = 0.85 + (i % 3) * 0.12;
      for (const [r, y] of [[0.55, 0.5], [0.4, 1.2], [0.28, 1.72]]) { const b = new THREE.Mesh(n_geo("boule"), blanc); b.scale.setScalar(r * s); b.position.y = y * s; g.add(b); }
      const nez = new THREE.Mesh(n_geo("nez"), n_mat("carotte", 0xe87a20)); nez.position.set(0, 1.72 * s, 0.3 * s); g.add(nez);
      const chap = new THREE.Mesh(n_geo("chapeau"), n_mat("chapeau", 0x2a2a30)); chap.position.y = 2.05 * s; g.add(chap);
      for (const dx of [-0.08, 0.08]) { const y = new THREE.Mesh(n_geo("boule"), n_mat("charbon", 0x202024)); y.scale.setScalar(0.035); y.position.set(dx * s, 1.8 * s, 0.26 * s); g.add(y); }
      const echarpe = new THREE.Mesh(n_geo("boule"), n_mat("echarpe", 0xd84040)); echarpe.scale.set(0.3 * s, 0.07 * s, 0.3 * s); echarpe.position.y = 1.5 * s; g.add(echarpe);
      grp.add(g);
    }
    const g = stand(2, 0x7a3a2a); // le stand de chocolat chaud
    const pot = new THREE.Mesh(n_geo("pot"), n_mat("pot", 0x5a2e1c)); pot.position.x = 0; g.add(pot);
    for (let j = 0; j < 4; j++) { const t = new THREE.Mesh(n_geo("tasse"), n_mat("tasse", 0xfaf2e4)); t.position.x = -0.8 + j * 0.2; t.position.z = 0.25; g.add(t); }
  } else if (f.id === "fleurs") {
    for (let i = 0; i < nStands; i++) { // arches de fleurs : un petit stand fleuri sur trois
      if (i % 2) continue;
      const g = stand(i, 0xf7a3c0);
      for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(n_geo("fruit"), n_mat("fl" + j % 3, [0xf7a3c0, 0xffffff, 0xf2d03a][j % 3])); b.position.set(-0.8 + j * 0.32, 1.12, 0.1); g.add(b); }
    }
    const NF2 = 70, fl = new THREE.InstancedMesh(n_geo("fruit"), n_mat("fruit", 0xffffff), NF2);
    for (let j = 0; j < NF2; j++) { const l = lieu(12 + Math.random() * 5, Math.random() * 6.283); tmp.makeTranslation(l.x, l.y + 0.12, l.z); fl.setMatrixAt(j, tmp); fl.setColorAt(j, col.setHex(couls[j % couls.length])); }
    fl.instanceColor.needsUpdate = true; grp.add(fl);
  } else if (f.id === "lucioles") {
    const NL = 10, lan = new THREE.InstancedMesh(n_geo("lanterne"), n_mat("lanterne", 0xffc860, { basic: true }), NL);
    for (let i = 0; i < NL; i++) { const l = lieu(RP - 1.2, i / NL * Math.PI * 2 + 0.7); tmp.makeTranslation(l.x, l.y + 2.0, l.z); lan.setMatrixAt(i, tmp); }
    grp.add(lan);
    const NL2 = 70, pos = new Float32Array(NL2 * 3), cl = new Float32Array(NL2 * 3), base = [];
    for (let i = 0; i < NL2; i++) { const a = Math.random() * 6.283, r = 3 + Math.random() * 17; base.push({ a, r, y: 0.5 + Math.random() * 2.6, v: 0.15 + Math.random() * 0.25, ph: Math.random() * 20 }); }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gg.setAttribute("color", new THREE.BufferAttribute(cl, 3));
    gg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 40);
    const pts = new THREE.Points(gg, new THREE.PointsMaterial({ size: 0.34, map: n_pastilleDouce(), alphaTest: 0.1, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: true }));
    pts.frustumCulled = false; grp.add(pts); D.lucioles = { geo: gg, base };
  }
  // toutes les fêtes ont leurs ampoules ; la nuit des lucioles : poteaux plus discrets, ampoules chaudes
  E.scene.add(grp);
  return D;
}
function n_retirerFete(D) {
  if (!D) return;
  if (D.grp.parent) D.grp.parent.remove(D.grp);
  D.grp.traverse(o => { if (o.isInstancedMesh && o.dispose) o.dispose(); if (o.isPoints) o.geometry.dispose(); }); // géométries partagées : on ne les jette pas
}
function n_animerFete(D, dt, t, joueurPos) {
  const cx = D.vil.x, cz = D.vil.z;
  if (D.lucioles) {
    const P = D.lucioles.geo.attributes.position, C = D.lucioles.geo.attributes.color, B = D.lucioles.base;
    for (let i = 0; i < B.length; i++) {
      const b = B[i], a = b.a + t * b.v * 0.4 + Math.sin(t * 0.7 + b.ph) * 0.4, r = b.r + Math.sin(t * 0.5 + b.ph * 2) * 1.2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, y = n_hy(cx + x, cz + z) - n_hy(cx, cz) + b.y + Math.sin(t * 1.3 + b.ph) * 0.35;
      P.setXYZ(i, x, y, z);
      const l = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.1 + b.ph * 3.0)) ** 2;
      C.setXYZ(i, l * 0.95, l * 1.0, l * 0.35);
    }
    P.needsUpdate = true; C.needsUpdate = true;
  }
  if (D.fruits.length && joueurPos) { // mini-concours de cueillette : on passe près d'un fruit, il disparaît dans le panier
    for (const fr of D.fruits) {
      if (fr.pris) continue;
      if (Math.hypot(joueurPos.x - fr.x, joueurPos.z - fr.z) < 1.4) {
        fr.pris = true; fr.m.makeScale(0.0001, 0.0001, 0.0001); D.fr.setMatrixAt(fr.i, fr.m); D.fr.instanceMatrix.needsUpdate = true;
        n_cueillir(D);
      }
    }
  }
}
function n_cueillir(D) {
  const E = n_E, cle = D.vil.nom + "|" + n_saisonDeJour(E.amb.jour) + "|" + Math.floor(E.amb.jour / 28);
  const cal = E.cal; if (!cal.cueillettes) cal.cueillettes = {};
  cal.cueillettes[cle] = (cal.cueillettes[cle] || 0) + 1;
  const n = cal.cueillettes[cle];
  if (n < 4) E.api.surMessage("Fruit cueilli ! (" + n + " sur 4)");
  else if (n === 4) { E.api.surMessage("Bravo, mini-concours de cueillette gagné ! +20 pièces"); n_donner(20, 0); }
}
function n_donner(pieces, paniers) {
  const p = n_partie(); if (!p) return;
  if (pieces && typeof p.pieces === "number") p.pieces += pieces;
  if (paniers && typeof p.paniers === "number") p.paniers += paniers;
}
function n_soigner() {
  const p = n_partie(); if (!p || !p.equipe || typeof stats !== "function") return;
  try { for (const c of p.equipe) c.pv = stats(c).pv; } catch (e) { /* tant pis */ }
}

// ---------- les fleurs du printemps, les feuilles qui tombent ----------
function n_creerFleurs() {
  const E = n_E, mT = new THREE.InstancedMesh(n_geo("fleurTete"), new THREE.MeshLambertMaterial({ color: 0xffffff }), N_FLEURS);
  const mS = new THREE.InstancedMesh(n_geo("fleurTige"), new THREE.MeshLambertMaterial({ color: 0x4a9a34 }), N_FLEURS);
  mT.frustumCulled = false; mS.frustumCulled = false; mT.count = 0; mS.count = 0;
  const c = new THREE.Color(), cs = [0xf7a3c0, 0xffffff, 0xf2d03a, 0xb07ae0, 0xff8aa8, 0xffb060];
  for (let i = 0; i < N_FLEURS; i++) mT.setColorAt(i, c.setHex(cs[i % cs.length]));
  mT.instanceColor.needsUpdate = true;
  E.scene.add(mT); E.scene.add(mS);
  E.fl = { mT, mS, pos: [], ok: false };
  for (let i = 0; i < N_FLEURS; i++) E.fl.pos.push({ x: 1e5, z: 1e5, y: 0, s: 0.8 + Math.random() * 0.7 });
}
const N_PAS_FLEURS = ["neige", "volcan", "dune", "plateau", "mine", "falaise", "plage", "rocher"];
function n_flAcceptable(x, z) {
  const E = n_E, m = E.monde;
  try { if (m.profil && m.profil.meteo && m.profil.meteo.neige) return false; } catch (e) { /* ok */ }   // Codeur 400 : monde à profil enneigé (monde 3) : pas de fleurs du printemps sur la neige ni la glace (monde 1 et 2 inchangés)
  let nom = ""; try { nom = m.zoneA(x, z) || ""; } catch (e) { return false; }
  if (N_PAS_FLEURS.some(s => nom.indexOf(s) >= 0)) return false;
  for (const v of m.villages || []) if (Math.hypot(x - v.x, z - v.z) < v.rayon - 6) return false;
  const y = n_hy(x, z);
  try { if (typeof m.niveauEau === "function" && y < m.niveauEau(x, z) + 0.35) return false; } catch (e) { /* ok */ }
  return true;
}
const n_M = new THREE.Matrix4(), n_Q = new THREE.Quaternion(), n_V = new THREE.Vector3(), n_S = new THREE.Vector3(), n_Eu = new THREE.Euler();
function n_placerFleur(i, jx, jz, loin) {
  const E = n_E, f = E.fl, p = f.pos[i];
  for (let essai = 0; essai < 6; essai++) {
    const a = Math.random() * 6.283, r = loin ? n_alea(8, 34) : Math.sqrt(Math.random()) * 34;
    const x = jx + Math.cos(a) * r, z = jz + Math.sin(a) * r;
    if (!n_flAcceptable(x, z)) continue;
    p.x = x; p.z = z; p.y = n_hy(x, z);
    n_Eu.set(0, Math.random() * 6, 0); n_Q.setFromEuler(n_Eu); n_V.set(x, p.y, z); n_S.setScalar(p.s);
    n_M.compose(n_V, n_Q, n_S); f.mT.setMatrixAt(i, n_M); f.mS.setMatrixAt(i, n_M);
    f.mT.instanceMatrix.needsUpdate = true; f.mS.instanceMatrix.needsUpdate = true;
    return true;
  }
  p.x = p.z = 1e5; n_V.set(0, -500, 0); n_S.setScalar(0.0001); n_M.compose(n_V, n_Q, n_S);
  f.mT.setMatrixAt(i, n_M); f.mS.setMatrixAt(i, n_M); f.mT.instanceMatrix.needsUpdate = true; f.mS.instanceMatrix.needsUpdate = true;
  return false;
}
function n_majFleurs(poids, jx, jz) {
  const E = n_E, f = E.fl, n = Math.round(N_FLEURS * poids);
  f.mT.count = f.mS.count = n; f.mT.visible = f.mS.visible = n > 0;
  if (!n) return;
  if (!f.ok) { f.ok = true; for (let i = 0; i < N_FLEURS; i++) n_placerFleur(i, jx, jz, false); f.dernier = { x: jx, z: jz }; return; }
  // quelques fleurs trop loin sont replantées devant le joueur (24 par image au plus)
  let k = 0;
  for (let i = 0; i < n && k < 24; i++) { const p = f.pos[i]; if (Math.hypot(p.x - jx, p.z - jz) > 36) { n_placerFleur(i, jx, jz, true); k++; } }
}
// petite pastille ronde pour les pétales et les feuilles (sans elle, un Points est un carré plat : « carrés roses » flottants)
let n_texRonde = null;
function n_rondePetale() {
  if (n_texRonde) return n_texRonde;
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(16, 16, 11, 7, 0.6, 0, Math.PI * 2); g.fill();
  n_texRonde = new THREE.CanvasTexture(c); return n_texRonde;
}
// pastille ronde douce (lucioles : sans elle, un Points est un carré)
let n_texDouce = null;
function n_pastilleDouce() {
  if (n_texDouce) return n_texDouce;
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d"), r = g.createRadialGradient(16, 16, 0, 16, 16, 15);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.5, "rgba(255,255,255,.8)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  n_texDouce = new THREE.CanvasTexture(c); return n_texDouce;
}
function n_creerFeuilles() {
  const E = n_E, pos = new Float32Array(N_FEUILLES * 3), col = new Float32Array(N_FEUILLES * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e9); g.setDrawRange(0, 0);
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.17, map: n_rondePetale(), alphaTest: 0.5, transparent: true, vertexColors: true, sizeAttenuation: true, fog: true }));
  pts.frustumCulled = false; E.scene.add(pts);
  E.fe = { pts, g, pos, col, sol: new Float32Array(N_FEUILLES), v: [], mode: "", n: 0 };
  for (let i = 0; i < N_FEUILLES; i++) E.fe.v.push({ vy: n_alea(0.45, 1.0), ph: Math.random() * 20, vx: n_alea(0.2, 0.7) });
}
function n_colorerFeuilles(mode) {
  const f = n_E.fe, c = new THREE.Color();
  const A = mode === "automne" ? [0xd8581c, 0xb02a14, 0xe8a020, 0xc86a1a, 0x9a3a14] : [0xffc8d8, 0xffffff, 0xf7a3c0];
  for (let i = 0; i < N_FEUILLES; i++) { c.setHex(A[i % A.length]); f.col[i * 3] = c.r; f.col[i * 3 + 1] = c.g; f.col[i * 3 + 2] = c.b; }
  f.g.attributes.color.needsUpdate = true; f.mode = mode;
}
function n_majFeuilles(dt, t, poidsAut, poidsPr, jx, jy, jz, ventX) {
  const E = n_E, f = E.fe, mode = poidsAut >= poidsPr ? "automne" : "printemps", w = mode === "automne" ? poidsAut : poidsPr * 0.45;
  const n = Math.round(N_FEUILLES * w);
  if (n !== f.n) { if (f.mode !== mode) n_colorerFeuilles(mode); f.n = n; f.g.setDrawRange(0, n); f.pts.visible = n > 0; }
  if (n <= 0) return;
  if (f.mode !== mode) n_colorerFeuilles(mode);
  const P = f.pos;
  for (let i = 0; i < n; i++) {
    const v = f.v[i], j = i * 3;
    let x = P[j], y = P[j + 1], z = P[j + 2];
    if (!f.init) { y = -1e4; }
    if (y < f.sol[i] || Math.hypot(x - jx, z - jz) > 30 || y > jy + 25) { // on repart du haut, autour du joueur
      x = jx + n_alea(-26, 26); z = jz + n_alea(-26, 26);
      const gy = n_hy(x, z); f.sol[i] = gy;
      y = gy + n_alea(1.5, 11);
      let dej = false; try { dej = E.monde.dansLEau && E.monde.dansLEau(x, z); } catch (e) { /* ok */ }
      if (dej) y = -1e4;
    } else {
      x += (ventX + Math.sin(t * 1.1 + v.ph) * 0.8 + v.vx) * dt; z += Math.cos(t * 0.9 + v.ph) * 0.7 * dt; y -= v.vy * dt;
    }
    P[j] = x; P[j + 1] = y; P[j + 2] = z;
  }
  f.init = true; f.g.attributes.position.needsUpdate = true;
}


// ---------- oiseaux migrateurs : un vol en V très haut dans le ciel, au printemps (vers le nord) et en automne (vers le sud) ----------
// Un seul InstancedMesh (15 oiseaux au plus, 3 triangles chacun), un petit shader qui bat des ailes, pas de brouillard, pas d'ombre.
// En qualité « basse » : une petite volée de 5 oiseaux seulement (Codeur 90, pour que l'observation du calendrier reste possible). Un vol toutes les 2 à 5 minutes (temps réel), de jour seulement, jamais dans une grotte.
const N_OIES_MAX = 15, N_OIES_HAUT = 95, N_OIES_VITESSE = 9, N_OIES_PORTEE = 240;
function n_creerOies() {
  const E = n_E;
  const pos = [0, 0, -0.9, -0.12, 0, 0.5, 0.12, 0, 0.5,          // corps
    -0.1, 0, -0.3, -0.1, 0, 0.3, -2.0, 0, 0.35,                   // aile gauche (le bout bat)
    0.1, 0, -0.3, 0.1, 0, 0.3, 2.0, 0, 0.35];                     // aile droite
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("bout", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 1, 0, 0, 1], 1));
  g.setAttribute("phase", new THREE.InstancedBufferAttribute(new Float32Array(N_OIES_MAX).map(() => Math.random() * 6.28), 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uCoul: { value: new THREE.Color(0x4a5360) } }, side: THREE.DoubleSide, fog: false,
    vertexShader: "attribute float bout; attribute float phase; uniform float uT; void main(){ vec3 p = position; p.y += bout * sin(uT * 5.0 + phase) * 0.9; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.0); }",
    fragmentShader: "uniform vec3 uCoul; void main(){ gl_FragColor = vec4(uCoul, 1.0); }",
  });
  const mesh = new THREE.InstancedMesh(g, mat, N_OIES_MAX);
  mesh.frustumCulled = false; mesh.visible = false; mesh.count = 0; mesh.castShadow = false; mesh.receiveShadow = false;
  E.scene.add(mesh);
  E.oies = { mesh, mat, actif: false, attente: n_alea(45, 90), n: 0, s: 0, ox: 0, oz: 0, dx: 0, dz: -1, y: 0, saison: "", dum: new THREE.Object3D(), vu: false };
}
function n_lancerOies(saison) {
  const E = n_E, O = E.oies; if (!O || O.actif) return false;
  const jp = (typeof joueur !== "undefined" && joueur) ? joueur.position : { x: 0, y: 0, z: 0 };
  const nord = saison === "printemps";
  O.dx = 0; O.dz = nord ? -1 : 1; O.saison = saison;
  O.n = 7 + Math.floor(Math.random() * (N_OIES_MAX - 7 + 1));
  try { if (typeof niveauQualite === "function" && niveauQualite() === "basse") O.n = 5; } catch (e) { /* ok */ }
  const lat = n_alea(-60, 60);
  O.ox = jp.x + lat; O.y = n_hy(jp.x, jp.z) + N_OIES_HAUT + n_alea(-8, 12);
  O.oz = jp.z; O.s = -N_OIES_PORTEE; O.vu = false; O.actif = true;
  O.mesh.count = O.n; O.mesh.visible = true;
  return true;
}
function n_majOies(dt, t, w, jp) {
  const E = n_E, O = E.oies; if (!O) return;
  let q = "haute"; try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* ok */ }
  const dehors = !(typeof grotteActive !== "undefined" && grotteActive);
  if (!O.actif) {
    const sa = n_saisonDeJour(E.amb.jour);
    if (!dehors || (sa !== "printemps" && sa !== "automne") || E.amb.estNuit()) return;
    O.attente -= dt;
    if (O.attente <= 0) { O.attente = n_alea(150, 300); n_lancerOies(sa); }
    return;
  }
  if (!dehors) { O.actif = false; O.mesh.visible = false; return; }
  O.s += N_OIES_VITESSE * dt;
  if (!O.vu && O.s > -N_OIES_PORTEE * 0.6) {
    O.vu = true;
    if (!E.cal.migrationsVues) E.cal.migrationsVues = {};
    if (!E.cal.migrationsVues[O.saison]) {
      E.cal.migrationsVues[O.saison] = true;
      E.api.surMessage(O.saison === "printemps" ? "Des oies sauvages reviennent vers le nord pour le printemps." : "Des oies sauvages migrent vers le sud pour l'hiver.");
    }
  }
  if (O.s > N_OIES_PORTEE) { O.actif = false; O.mesh.visible = false; return; }
  O.mat.uniforms.uT.value = t;
  const d = O.dum, ang = Math.atan2(-O.dx, -O.dz);
  for (let i = 0; i < O.n; i++) {
    const rang = Math.ceil(i / 2), cote = i === 0 ? 0 : (i % 2 ? -1 : 1);
    const lat = cote * rang * 5.0, arr = rang * 4.5;     // « arrière » = à l'opposé de la direction
    const along = O.s - arr, lx = lat;
    d.position.set(O.ox + O.dx * along + lx * (-O.dz), O.y + Math.sin(t * 0.6 + i) * 0.8, O.oz + O.dz * along + lx * O.dx);
    d.rotation.set(0, ang, cote * 0.12); d.scale.setScalar(1.5); d.updateMatrix();
    O.mesh.setMatrixAt(i, d.matrix);
  }
  O.mesh.instanceMatrix.needsUpdate = true;
}

// ---------- l'initialisation ----------
function initSaisons(scene, monde, ambiance) {
  const uZ = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1e5, 0, 1), new THREE.Vector3(1e5, 0, 1)];
  const noms = ["dunes", "hauts plateaux", "terre volcanique", "plage"];
  noms.forEach((nom, i) => { const z = (monde.zones || []).find(q => q.nom === nom); if (z) uZ[i].set(z.centre.x, z.centre.z, z.rayon); });
  n_E = {
    scene, monde, amb: ambiance || { heure: 10, jour: 0, estNuit: () => false },
    uSai: { value: new THREE.Vector4(1, 0, 0, 0) }, uZ: { value: uZ },
    geos: {}, mats: {}, fetes: new Map(), cal: { jour: 0, heure: 10, fetesVues: {}, cueillettes: {} }, partieVue: null,
    glaces: [], glaceMat: null, poids: [1, 0, 0, 0], tSauve: 0, jourVu: -1, tBulle: 0,
    api: null,
  };
  const E = n_E;
  if (typeof E.amb.jour !== "number") E.amb.jour = 0;
  // matériaux de decor.js et de monde.js : repérés dans la scène (clés de programme / sol coloré par sommet)
  const vus = new Set();
  scene.traverse(o => {
    if (!o.isMesh || !o.material || Array.isArray(o.material) || vus.has(o.material)) return;
    const m = o.material; vus.add(m);
    if (o.isInstancedMesh && m.customProgramCacheKey) {
      const k = m.customProgramCacheKey();
      if (k === "decorvent0.0012_0.011") n_patcher(m, "feuillage");
      else if (k === "decorvent0.09_0") n_patcher(m, "herbe");
      else if (k === "decorvent0.045_0") n_patcher(m, "roseau");
      else if (k === "decorvent0.05_0.01") n_patcher(m, "herbe");
    } else if (!o.isInstancedMesh && m.isMeshLambertMaterial && m.vertexColors && m.polygonOffset && o.geometry && o.geometry.attributes.color && o.geometry.attributes.position.count === 41 * 41) n_patcher(m, "sol");
  });
  // arbres, herbes et rochers de monde.js (un seul matériau partagé, à vertex colors)
  if (monde.matDecor) n_patcher(monde.matDecor, "monde");
  if (monde.matSol) n_patcher(monde.matSol, "sol"); // le sol a plusieurs niveaux de détail (nombres de sommets différents) : on prend son matériau directement
  // glace fine sur l'étang, la rivière et les lacs (pas la mer)
  E.glaceMat = new THREE.MeshLambertMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const eau of monde.eaux || []) {
    if (!eau.geometry) continue;
    if (!eau.geometry.boundingSphere) eau.geometry.computeBoundingSphere();
    if (eau.geometry.boundingSphere.radius > 300) continue;
    const g = new THREE.Mesh(eau.geometry, E.glaceMat);
    g.position.copy(eau.position); g.position.y += 0.05; g.rotation.copy(eau.rotation); g.scale.copy(eau.scale);
    g.visible = false; g.renderOrder = 2; scene.add(g); E.glaces.push(g);
  }
  n_creerFleurs(); n_creerFeuilles(); n_creerOies();
  E.api = {
    lancerMigration(saison) { return n_lancerOies(saison || (n_saisonDeJour(E.amb.jour) === "automne" ? "automne" : "printemps")); }, oiesActives: () => !!(E.oies && E.oies.actif),
    surMessage: n_bulle,
    forcerJour(n, heure) { E.amb.jour = n; if (typeof heure === "number") E.amb.heure = heure; E.jourVu = -1; },
    jour: () => E.amb.jour, annee: () => Math.floor(E.amb.jour / 28),
  };
  return E.api;
}

// ---------- chaque image ----------
function majSaisons(dt, t, joueurPos) {
  const E = n_E; if (!E) return;
  dt = Math.min(dt || 0.016, 0.1);
  const jp = joueurPos || { x: 0, y: 0, z: 0 }, amb = E.amb;
  // la sauvegarde : on suit la partie en cours
  const p = n_partie();
  if (p && p !== E.partieVue) {
    E.partieVue = p;
    if (p.calendrier && typeof p.calendrier.jour === "number") { E.cal = p.calendrier; amb.jour = E.cal.jour; if (typeof E.cal.heure === "number") amb.heure = E.cal.heure; if (!E.cal.fetesVues) E.cal.fetesVues = {}; }
    else { p.calendrier = E.cal; }
  }
  if (p && p.calendrier !== E.cal) p.calendrier = E.cal;
  E.tSauve += dt;
  if (amb.jour !== E.jourVu || E.tSauve > 10) { E.jourVu = amb.jour; E.tSauve = 0; E.cal.jour = amb.jour; E.cal.heure = amb.heure; }

  // les poids des saisons -> les matériaux
  const w = n_poidsSaisons((amb.jour % 28 + 28) % 28 + amb.heure / 24);
  const u = E.uSai.value;
  u.set(w[0], w[1], w[2], w[3]);
  const glace = n_lisse(0.35, 0.9, w[3]);
  E.glaceMat.opacity = glace * 0.62;
  for (const g of E.glaces) g.visible = glace > 0.02;
  n_majFleurs(w[0] > 0.04 ? w[0] : 0, jp.x, jp.z);
  n_majFeuilles(dt, t, w[2] > 0.04 ? w[2] : 0, w[0] > 0.04 ? w[0] : 0, jp.x, jp.y || 0, jp.z, 0.5);

  n_majOies(dt, t, w, jp);

  // les fêtes : décorations seulement près du village
  for (const v of (E.monde.villages || [])) {
    const f = n_fetePourVillage(v.nom), d = Math.hypot(jp.x - v.x, jp.z - v.z);
    const D = E.fetes.get(v.nom);
    if (D && (!f || f.id !== D.f.id || d > N_FETE_VUE + 40)) { n_retirerFete(D); E.fetes.delete(v.nom); continue; }
    if (!f) continue;
    if (!D && d < N_FETE_VUE) { const nd = n_construireFete(v, f); E.fetes.set(v.nom, nd); continue; }
    if (D) {
      n_animerFete(D, dt, t, jp);
      if (d < v.rayon * 0.6) {
        const cle = v.nom + "|" + n_saisonDeJour(amb.jour) + "|" + Math.floor(amb.jour / 28);
        if (!E.cal.fetesVues[cle]) {
          E.cal.fetesVues[cle] = true;
          let suite = "";
          if (f.id === "neiges") { n_soigner(); suite = " Le chocolat chaud te remet en forme ! +10 pièces"; n_donner(10, 0); }
          else if (f.id === "fleurs") { suite = " On t'offre un panier et 10 pièces !"; n_donner(10, 1); }
          else if (f.id === "lucioles") { suite = " +10 pièces"; n_donner(10, 0); }
          else { suite = " +10 pièces"; n_donner(10, 0); }
          E.api.surMessage(f.nom + " : " + f.texte + suite);
        }
      }
    }
  }
}
