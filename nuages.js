// nuages.js : LES NUAGES ET LA MÉTÉO (A-FAIRE section 28, Codeur 89).
// - de vrais nuages dessinés simplement dans le ciel du jeu (un seul maillage par famille de nuages, matière sans lumière) :
//   cumulus (beau temps, l'après-midi), cirrus (très haut, par temps calme ou venteux), stratus (temps gris, pluie fine, neige,
//   matins d'automne et d'hiver) et cumulonimbus (orage ; en été l'après-midi on en voit un tout au loin). Ils apparaissent et
//   disparaissent doucement selon le temps du jeu (ambiance.js : météo, heure, saison, jour).
// - un bouton « Regarder le ciel » (et une touche, réglable dans Réglages > Touches, R au départ) : la caméra se lève doucement vers
//   le ciel (très lentement avec « Réduire les mouvements »), un petit choix propose de reconnaître le nuage (une erreur ne coûte rien :
//   un indice, puis un mauvais choix est écarté), puis une fiche vraie en mots simples dit ce qu'il annonce.
// - une fiche « Orage : on rentre à l'abri avec un adulte, jamais sous un arbre » (bouton dans le panneau et dans le carnet).
// - une page « Nuages » dans le carnet : collection des 4 nuages (dessin, fiche) et un trophée « Tête dans les nuages » quand on les a tous.
//
// INTERFACE (globales)
//   majNuages(dt, t, joueurPos)   à chaque image (nuages 3D, bouton, caméra qui se lève)
//   ouvrirCiel() / fermerCiel()   lever / baisser les yeux (bouton ou touche)
//   nuagesHtml()                  le contenu de l'onglet « Nuages » du carnet (carnet.js)
//   nuagesEcouter()               lit la page du carnet à voix haute
//   nuagesNb(partie), NB_NUAGES, nuagesComplets(partie)   pour le trophée (regles.js)
//   nuagesPourEssais()            petit résumé pour les tests
// DONNÉES : partie.nuages = { reconnus: { id: 1 }, orage: 1 si la fiche orage a été lue }. Les anciennes parties n'en ont pas : créé à la demande.
"use strict";
(function () {

function n_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function n_etat() { try { return etat; } catch (e) { return "pre"; } }
function n_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function n_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function n_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function n_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function n_tel() { try { return (typeof reglages !== "undefined" && reglages.tactile === "oui") || (!(typeof reglages !== "undefined" && reglages.tactile === "non") && (("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0)); } catch (e) { return false; } }
function n_touche(id, defaut) { try { return TOUCHES.k(id); } catch (e) { return defaut; } }

// ---------- les quatre nuages ----------
const NUAGES = [
  { id: "cumulus", nom: "Cumulus", art: "un cumulus",
    indice: "gros, blanc comme du coton, avec un dessous bien plat",
    forme: "Ce nuage est blanc, gonflé comme du chou-fleur, avec un dessous plat et des bords bien nets.",
    annonce: "Du beau temps, tant qu'il reste petit.",
    fiche: "Le cumulus ressemble à de gros morceaux de coton blanc, avec un dessous plat. Il se forme quand l'air chaud monte, se refroidit et que la vapeur d'eau devient de toutes petites gouttes. Quand il reste petit et blanc, c'est du beau temps. S'il grandit beaucoup dans l'après-midi, il peut devenir un cumulonimbus.",
    ciel: "Des cumulus : ils annoncent du beau temps." },
  { id: "cirrus", nom: "Cirrus", art: "un cirrus",
    indice: "très fin, très haut, comme une plume ou un coup de pinceau",
    forme: "Ce nuage est très fin et très haut, comme des plumes blanches ou des coups de pinceau.",
    annonce: "Beau temps pour le moment ; le temps peut changer dans un jour ou deux.",
    fiche: "Les cirrus sont de longs filaments blancs, comme des plumes. Ils sont tout là-haut, à peu près à la hauteur des avions, et sont faits de minuscules cristaux de glace. Quand on les voit, il fait beau pour le moment, mais le temps peut changer dans un jour ou deux.",
    ciel: "Des cirrus : un ciel calme, mais le temps pourrait changer bientôt." },
  { id: "stratus", nom: "Stratus", art: "un stratus",
    indice: "une grande couverture grise, basse, sans forme précise",
    forme: "Ce nuage est une grande couverture grise et basse, sans forme précise.",
    annonce: "Un temps gris, parfois une pluie très fine (bruine).",
    fiche: "Le stratus est une grande couverture grise, basse, qui cache le soleil. Il n'a presque pas de forme. Il annonce un temps gris et triste, parfois avec une pluie très fine, la bruine. Quand il touche le sol, c'est du brouillard !",
    ciel: "Un stratus : un ciel gris, avec peut-être une pluie fine." },
  { id: "cumulonimbus", nom: "Cumulonimbus", art: "un cumulonimbus",
    indice: "énorme, très haut comme une montagne, sombre en dessous",
    forme: "Ce nuage est énorme et très haut, comme une montagne, avec un dessous sombre et un sommet en forme d'enclume.",
    annonce: "De la pluie forte, des éclairs et du tonnerre : un orage.",
    fiche: "Le cumulonimbus est le plus grand de tous les nuages : il peut monter aussi haut qu'une montagne. Son dessous est sombre et son sommet s'aplatit comme une enclume. Il apporte de grosses averses, des éclairs et du tonnerre : c'est un orage. On le regarde de loin, depuis un endroit à l'abri.",
    ciel: "Un cumulonimbus : un orage peut arriver." },
];
const NB_NUAGES = NUAGES.length;
const N_PAR_ID = {}; NUAGES.forEach(n => { N_PAR_ID[n.id] = n; });
const ORAGE = {
  titre: "Orage : on rentre à l'abri avec un adulte, jamais sous un arbre",
  points: [
    "L'éclair est une grande étincelle d'électricité dans le ciel. Le tonnerre est son bruit : on voit l'éclair d'abord, parce que la lumière va plus vite que le son.",
    "Dès qu'on entend le tonnerre, on rentre à l'abri avec un adulte : dans une maison ou dans une voiture fermée.",
    "On ne s'abrite jamais sous un arbre, surtout s'il est seul : l'éclair frappe souvent ce qui dépasse, comme un arbre ou un clocher.",
    "On s'éloigne de l'eau (étang, rivière, plage) et on ne reste pas sur une colline.",
    "Dans la maison, on attend tranquillement. On sort seulement quand on n'entend plus le tonnerre depuis environ une demi-heure.",
  ],
};
function n_texteOrage() { return ORAGE.titre + ". " + ORAGE.points.join(" "); }

// ---------- la sauvegarde (créée à la demande, vérifiée) ----------
function n_init(p) {
  p = p || n_partie(); if (!p) return null;
  let o = p.nuages;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.nuages = {};
  if (!o.reconnus || typeof o.reconnus !== "object" || Array.isArray(o.reconnus)) o.reconnus = {};
  for (const k of Object.keys(o.reconnus)) if (!N_PAR_ID[k] || !o.reconnus[k]) delete o.reconnus[k];
  o.orage = o.orage ? 1 : 0;
  return o;
}
function nuagesNb(p) { const o = n_init(p); return o ? NUAGES.filter(n => o.reconnus[n.id]).length : 0; }
function nuagesComplets(p) { return nuagesNb(p) >= NB_NUAGES; }

// ---------- quels nuages dans le ciel ? ----------
function n_heure() { try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function n_meteo() { try { return ambiance.meteoActuelle() || "beau"; } catch (e) { return "beau"; } }
function n_saison() { try { return ambiance.saisonNom(); } catch (e) { return "printemps"; } }
function n_jour() { try { return ambiance.jour | 0; } catch (e) { return 0; } }
function n_nuit() { const h = n_heure(); return h < 5.5 || h >= 20.5; }
// la liste des nuages visibles en ce moment (les mêmes règles servent aux nuages 3D et au choix)
function n_present() {
  const m = n_meteo(), h = n_heure(), s = n_saison(), j = n_jour();
  const r = { cumulus: false, cirrus: false, stratus: false, cumulonimbus: 0 };
  if (m === "beau" || m === "vent") r.cumulus = h >= 8 && h < 19;
  if (m === "beau" || m === "vent") r.cirrus = m === "vent" || j % 2 === 0;
  if (m === "pluie" || m === "neige") r.stratus = true;
  else if (m === "beau" && (s === "automne" || s === "hiver") && h < 11) r.stratus = true;
  if (m === "orage") r.cumulonimbus = 2;
  else if (m === "beau" && s === "été" && h >= 13 && h < 20) r.cumulonimbus = 1;
  return r;
}
function n_ids(r) { r = r || n_present(); return NUAGES.filter(n => r[n.id]).map(n => n.id); }

// ---------- les nuages 3D ----------
// chaque famille = un maillage fusionné (boules aplaties, couleurs par sommet, dessous plat) ; instances = quelques exemplaires du maillage
const N_COULEURS = {   // [bas, milieu, haut]
  cumulus: [[0.74, 0.77, 0.84], [0.93, 0.95, 0.98], [1, 1, 1]],
  cirrus: [[0.93, 0.95, 1], [0.98, 0.99, 1], [1, 1, 1]],
  stratus: [[0.58, 0.6, 0.65], [0.68, 0.7, 0.75], [0.76, 0.78, 0.82]],
  cumulonimbus: [[0.3, 0.32, 0.38], [0.62, 0.64, 0.7], [0.95, 0.96, 0.98]],
};
const N_FORMES = {   // boules [x, y, z, rx, ry, rz, angle autour de y]
  cumulus: [[0, 6, 0, 10, 7, 8], [-10, 4, 1, 7.5, 5, 6.5], [10, 4.5, -1, 8, 5.5, 6.5], [4, 10, 0, 7.5, 6, 6.5], [-4, 9, 2, 6, 5, 5.5], [17, 3, 0, 5, 3.5, 4.5], [-17, 3, 1, 5, 3.5, 4.5]],
  cumulonimbus: [[0, 9, 0, 17, 11, 15], [-5, 24, 1, 14, 12, 12], [4, 38, 0, 12.5, 12, 11], [0, 52, 0, 11.5, 11, 10], [-6, 62, 1, 10, 9, 9], [0, 70, 0, 36, 6, 23], [14, 72, 0, 26, 5, 17], [-17, 68, 2, 22, 5, 15]],
  stratus: [[0, 3, 0, 55, 3.5, 32], [-48, 2.5, 18, 42, 3, 26], [46, 3, -14, 44, 3, 26], [10, 2, 38, 36, 2.5, 22]],
  cirrus: [[0, 0, 0, 60, 0.9, 3.2, 0.1], [-18, 0, 9, 46, 0.8, 2.6, 0.18], [22, 0, -9, 52, 0.8, 2.8, 0.02], [-46, 0, 20, 30, 0.7, 2.2, 0.28], [50, 0, 18, 34, 0.7, 2.2, -0.12]],
};
const N_SLOTS = {   // exemplaires : [azimut (tours), distance, hauteur du dessous, taille, tourné]
  cumulus: [[0.02, 190, 62, 1.5, 0], [0.19, 240, 75, 1.9, 0.4], [0.37, 170, 58, 1.2, 0.8], [0.55, 220, 70, 1.7, 1.2], [0.72, 200, 64, 1.4, 0.2], [0.88, 250, 80, 2, 0.9]],
  cirrus: [[0.1, 260, 150, 2.3, 0.5], [0.34, 240, 160, 2.1, 1.5], [0.6, 270, 155, 2.4, 2.4], [0.85, 250, 165, 2.2, 3.2]],
  stratus: [[0.05, 130, 52, 1.7, 0], [0.38, 150, 50, 2, 1], [0.7, 140, 54, 1.8, 2]],
  cumulonimbus: [[0.3, 330, 45, 2.3, 0.3], [0.68, 150, 48, 1.7, 1.3]],   // le premier est toujours le plus loin
};
let groupe = null, fam = null, derniereLum = -1;
function n_geometrie(id) {
  const formes = N_FORMES[id], cs = N_COULEURS[id];
  const base = new THREE.SphereGeometry(1, 9, 6), pb = base.attributes.position;
  const pos = [], col = [], idx = [];
  let hmax = 0; for (const f of formes) hmax = Math.max(hmax, f[1] + f[4]);
  const bas = id === "cirrus" ? -1 : 0;
  for (const f of formes) {
    const [x, y, z, rx, ry, rz] = f, ang = f[6] || 0, ca = Math.cos(ang), sa = Math.sin(ang), d0 = pos.length / 3;
    for (let i = 0; i < pb.count; i++) {
      let lx = pb.getX(i) * rx, ly = pb.getY(i) * ry + y, lz = pb.getZ(i) * rz;
      if (id !== "cirrus" && ly < 0) ly = 0;   // dessous plat
      const px = x + lx * ca + lz * sa, pz = z - lx * sa + lz * ca;
      pos.push(px, ly, pz);
      const k = id === "cirrus" ? 0.5 : Math.max(0, Math.min(1, ly / hmax));
      const c = k < 0.45 ? cs[0].map((v, q) => v + (cs[1][q] - v) * (k / 0.45)) : cs[1].map((v, q) => v + (cs[2][q] - v) * ((k - 0.45) / 0.55));
      col.push(c[0], c[1], c[2]);
    }
    const ix = base.index;
    for (let i = 0; i < ix.count; i++) idx.push(d0 + ix.getX(i));
  }
  base.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
function n_construire() {
  if (groupe || typeof THREE === "undefined") return;
  let sc = null; try { sc = scene; } catch (e) { /* rien */ }
  if (!sc) return;
  groupe = new THREE.Group(); groupe.name = "nuages"; groupe.visible = false;
  fam = {};
  for (const n of NUAGES) {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.FrontSide });
    mat.userData.base = n.id === "cirrus" ? 0.8 : n.id === "stratus" ? 0.9 : 0.97;
    const g = n_geometrie(n.id), liste = [];
    for (const s of N_SLOTS[n.id]) {
      const m = new THREE.Mesh(g, mat);
      m.renderOrder = -1; m.frustumCulled = false; m.visible = false;
      m.scale.setScalar(s[3]); m.rotation.y = s[4];
      m.userData.slot = s;
      groupe.add(m); liste.push(m);
    }
    fam[n.id] = { mat, liste, op: 0, cible: 0, nb: 0 };
  }
  sc.add(groupe);
}
function n_luminosite() {   // le jour : 1 ; la nuit : sombre ; l'aube et le soir : entre les deux
  const h = n_heure();
  let l = h < 5 || h >= 21 ? 0.2 : h < 7 ? 0.2 + (h - 5) * 0.4 : h < 18 ? 1 : h < 20 ? 1 - (h - 18) * 0.4 : 0.2 + (21 - h) * 0.6;
  if (n_meteo() === "orage") l *= 0.8;
  return l;
}
const N_LIMITE = { basse: 0.5, moyenne: 0.75, haute: 1 };
function n_qualite() { try { const q = reglages.qualite; return N_LIMITE[q] || (typeof qualiteEffective === "function" && N_LIMITE[qualiteEffective()]) || 0.75; } catch (e) { return 0.75; } }
function n_majNuages3D(dt, t, jp) {
  n_construire(); if (!groupe) return;
  const present = n_present(), lim = n_qualite();
  const cache = n_grotte() || !jp;
  groupe.position.set(jp ? jp.x : 0, jp ? jp.y : 0, jp ? jp.z : 0);
  const vd = dt * (n_reduit() ? 0.5 : 1.3); decal += Math.max(-vd, Math.min(vd, decalBut - decal));   // un nuage est ramené doucement devant la vue
  groupe.rotation.y = (n_reduit() ? 0 : t * 0.0035) + decal;   // les nuages passent très lentement
  const lum = n_luminosite(), cercle = Math.PI * 2;
  let visible = false;
  for (const n of NUAGES) {
    const f = fam[n.id], nbVoulu = n.id === "cumulonimbus" ? present.cumulonimbus : present[n.id] ? N_SLOTS[n.id].length : 0;
    const nb = Math.min(nbVoulu, Math.max(nbVoulu ? 1 : 0, Math.ceil(N_SLOTS[n.id].length * lim)));
    f.cible = cache ? 0 : nb ? 1 : 0;
    if (nb) f.nb = nb;
    const v = Math.min(1, dt * (n_reduit() ? 0.25 : 0.35));   // apparition lente (3 à 4 s)
    f.op += Math.max(-v, Math.min(v, f.cible - f.op));
    f.mat.opacity = f.op * f.mat.userData.base;
    if (Math.abs(lum - derniereLum) > 0.01) f.mat.color.setRGB(lum, lum, Math.min(1, lum * 1.05 + 0.02));
    const on = f.op > 0.01;
    for (let i = 0; i < f.liste.length; i++) {
      const m = f.liste[i], s = m.userData.slot;
      // cumulonimbus : en orage les deux ; sinon seulement le lointain (le premier)
      const garde = n.id === "cumulonimbus" ? i < f.nb : i < f.nb;
      m.visible = on && garde;
      if (m.visible) {
        const a = s[0] * cercle; m.position.set(Math.sin(a) * s[1], s[2], Math.cos(a) * s[1]);
      }
    }
    if (on) visible = true;
  }
  derniereLum = lum;
  groupe.visible = visible;
}

// ---------- la caméra qui se lève ----------
// la caméra tourne doucement vers le ciel (slerp lissé, très lent avec « Réduire les mouvements ») ; les nuages sont ramenés devant la vue
const cam = { t: 1, depart: null, fin: null, origine: null, ferme: false };
const ELEV = { cumulus: 0.45, cirrus: 0.55, stratus: 0.42, cumulonimbus: 0.4 };
let decal = 0, decalBut = 0;
function n_vers(id, remonter) {   // regarder vers le ciel, du côté du nuage « id »
  if (typeof camera === "undefined" || typeof cap !== "number") return;
  const e = (ELEV[id] || 0.45) * (n_reduit() ? 0.85 : 1);
  const dir = new THREE.Vector3(Math.sin(cap) * Math.cos(e), Math.sin(e), Math.cos(cap) * Math.cos(e));
  const eye = camera.position, m = new THREE.Matrix4();
  m.lookAt(eye, eye.clone().add(dir), new THREE.Vector3(0, 1, 0));
  cam.depart = camera.quaternion.clone(); cam.fin = new THREE.Quaternion().setFromRotationMatrix(m); cam.t = 0; cam.ferme = false;
  // le nuage le plus proche du regard vient se placer devant
  const f = fam && fam[id]; if (!f || !groupe) { return; }
  let meilleur = null;
  f.liste.forEach(mm => { if (!mm.visible) return; const a = mm.userData.slot[0] * Math.PI * 2 + groupe.rotation.y, d = ((cap - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; if (meilleur === null || Math.abs(d) < Math.abs(meilleur)) meilleur = d; });
  if (meilleur !== null) decalBut = decal + meilleur;
}
function n_majCamera(dt) {
  if (cam.t >= 1 && !cam.ferme) return;
  const dur = n_reduit() ? 2.4 : 1.6;
  cam.t = Math.min(1, cam.t + dt / dur);
  const k = cam.t * cam.t * (3 - 2 * cam.t);
  if (cam.depart && cam.fin) camera.quaternion.copy(cam.depart).slerp(cam.fin, k);
  if (cam.t >= 1 && cam.ferme) { cam.ferme = false; fin(); }
}

// ---------- l'interface ----------
let bouton = null, panneau = null, etatAvant = "pre", dernierVisible = null;
let focus = null, fautes = 0, ecartes = [], mode = "choix", indexCiel = 0, cielListe = [], texteLu = "", ordre = NUAGES.map(n => n.id);
function n_css() {
  if (document.getElementById("n-style")) return;
  const st = document.createElement("style"); st.id = "n-style";
  st.textContent = `
  #n-ciel{position:fixed;top:10px;right:184px;z-index:19;min-height:46px;padding:6px 12px;border:none;border-radius:12px;background:rgba(255,255,255,.94);color:#1f2a1f;font:700 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3);display:none;align-items:center;gap:6px;white-space:nowrap}
  #n-ciel:focus-visible{outline:3px solid #e2b23a;outline-offset:2px}
  @media (max-width:600px){#n-ciel{top:112px;right:auto;left:12px;font-size:14px;min-height:42px;padding:6px 10px}}
  #n-panneau{position:fixed;left:0;right:0;margin:0 auto;bottom:8px;z-index:44;width:min(680px,calc(100% - 16px));box-sizing:border-box;display:flex;flex-direction:column;background:#fffdf4;color:#1f2a1f;border:3px solid #6aa0d8;border-radius:16px;padding:12px 16px;box-shadow:0 6px 24px rgba(0,0,0,.4);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
  #n-panneau h2{margin:0;font-size:21px}#n-panneau p{margin:6px 0;font-size:16px;line-height:1.45}
  .n-haut{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.n-haut h2{flex:1;min-width:120px}
  .n-b{font:inherit;font-size:16px;font-weight:600;min-height:46px;padding:8px 14px;border:none;border-radius:10px;background:#e4ecd8;color:#1f2a1f;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}
  .n-b:hover,.n-b:focus-visible{outline:3px solid #2f7a2b}.n-b.vert{background:#2f7a2b;color:#fff}.n-b.gris{background:#f0f0ea}.n-b.bleu{background:#3a86d8;color:#fff}
  .n-b[disabled]{opacity:.45;cursor:default;text-decoration:line-through}
  .n-choix{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}
  .n-rangee{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .n-def{overflow:auto;max-height:calc(56vh - 90px);min-height:60px}
  .n-dessin{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.n-dessin svg{flex:0 0 auto;border-radius:10px;background:#bfe0f5;max-width:100%}
  .n-bon{color:#2f7a2b;font-weight:700}.n-msg{background:#fff3c4;border-radius:10px;padding:6px 10px}
  .n-annonce{background:#e8f4fc;border-left:5px solid #3a86d8;border-radius:8px;padding:6px 12px;margin:8px 0}
  .n-orage{background:#fff0e0;border-left:5px solid #d27a2a;border-radius:8px;padding:6px 12px;margin:8px 0}.n-orage ul{margin:4px 0;padding-left:20px}.n-orage li{font-size:16px;line-height:1.45;margin:3px 0}
  .n-page h3{margin:14px 0 4px}.n-page p,.n-page li{font-size:15px;line-height:1.5}
  .n-grille{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:8px 0}
  .n-carte{border:2px solid #d8d0b0;border-radius:12px;padding:8px 10px;background:#fff}.n-carte.vide{background:#f4f4ef;opacity:.85}.n-carte svg.n-ico{width:24px;height:24px;display:inline-block;margin:0 4px 0 0;vertical-align:middle}.n-carte svg{width:100%;height:auto;border-radius:8px;display:block;margin-bottom:4px}
  .n-troph{background:#fff3c4;border:2px solid #e2b23a;border-radius:12px;padding:8px 12px;margin:8px 0;font-weight:600}
  @media (max-width:600px){#n-panneau{padding:10px 12px}.n-def{max-height:calc(64vh - 90px)}.n-dessin svg{width:110px;height:auto}#n-panneau h2{font-size:19px}.n-choix{grid-template-columns:1fr 1fr}}`;
  document.head.appendChild(st);
}
// petits dessins simples (SVG) de chaque nuage, sur fond de ciel
function n_svg(id, w, h) {
  w = w || 200; h = h || 110;
  const f = (c, x, y, rx, ry, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${o ? ` opacity="${o}"` : ""}/>`;
  let s = "", fond = "#bfe0f5";
  if (id === "cumulus") s = f("#fff", 100, 62, 42, 22) + f("#fff", 66, 68, 30, 16) + f("#fff", 136, 68, 30, 16) + f("#fff", 92, 44, 24, 20) + f("#fff", 120, 50, 22, 16) + `<rect x="30" y="76" width="140" height="12" fill="#bfe0f5"/>` + `<path d="M34 76 H168" stroke="#a9b6c8" stroke-width="3"/>`;
  else if (id === "cirrus") { fond = "#7fb6e8"; s = `<path d="M20 40 Q70 22 120 36 T184 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".95"/><path d="M14 62 Q64 46 112 58 T178 52" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M40 84 Q86 72 130 82" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>`; }
  else if (id === "stratus") { fond = "#a8b4bf"; s = f("#8f98a3", 100, 40, 96, 16) + f("#7f8994", 100, 62, 96, 18) + f("#8f98a3", 100, 84, 96, 14); }
  else if (id === "cumulonimbus") { fond = "#9fb4c8"; s = f("#4a4f5a", 100, 90, 46, 10) + f("#dfe3ea", 100, 70, 24, 22) + f("#eef0f4", 100, 50, 20, 22) + f("#f6f7fa", 100, 30, 17, 16) + f("#f6f7fa", 100, 18, 52, 9) + f("#e4e8ee", 100, 22, 40, 8) + f("#6a707c", 100, 84, 30, 10); }
  return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="Dessin d'un nuage"><rect width="200" height="110" fill="${fond}"/>${s}</svg>`;
}
// petite icône SVG d'un nuage (remplace les emojis, qui ne s'affichent pas partout)
function n_icone(id, px) {
  px = px || 24;
  const f = (c, x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  let s;
  if (id === "cirrus") s = `<path d="M3 11 Q10 5 17 9 T29 7" stroke="#7fa3c8" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M2 18 Q9 12 16 16 T28 14" stroke="#7fa3c8" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M7 25 Q14 21 21 24" stroke="#7fa3c8" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  else if (id === "stratus") s = `<rect x="3" y="8" width="26" height="4.5" rx="2.2" fill="#8f98a3"/><rect x="5" y="14.5" width="24" height="4.5" rx="2.2" fill="#7f8994"/><rect x="2" y="21" width="25" height="4.5" rx="2.2" fill="#8f98a3"/>`;
  else if (id === "cumulonimbus") s = f("#4a4f5a", 16, 24, 11, 3) + f("#c9ced8", 16, 18, 8, 7) + f("#e3e6ec", 16, 11, 7, 6) + f("#f2f4f8", 16, 6, 11, 3.2) + `<path d="M17 20 L13 26 H16 L14 31 L20 24 H17 Z" fill="#e2b23a"/>`;
  else s = f("#fff", 16, 18, 12, 7) + f("#fff", 11, 18, 7, 5) + f("#fff", 22, 18, 7, 5) + f("#fff", 15, 12, 7, 7) + f("#fff", 21, 14, 5, 5) + `<path d="M5 24 H27" stroke="#a9b6c8" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg class="n-ico" viewBox="0 0 32 32" width="${px}" height="${px}" role="img" aria-label="${n_esc(id)}" style="vertical-align:middle;border-radius:7px;background:${id === "cirrus" ? "#cfe6f8" : id === "cumulonimbus" ? "#9fb4c8" : id === "stratus" ? "#c5ccd4" : "#8ec4ec"}"><title>nuage</title>${s}</svg>`;
}
function n_lire(texte, force) { n_sauf(() => VOIX.lire(texte, { origine: "nuages", force: !!force })); }
function n_corps() { return panneau ? panneau.innerText : ""; }

function n_melanger() { const a = NUAGES.map(n => n.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } ordre = a; }
function n_choisir() {   // le nuage à reconnaître : un nuage du ciel pas encore reconnu en premier
  const o = n_init(); cielListe = n_ids();
  if (!cielListe.length) return null;
  const inconnus = cielListe.filter(id => !(o && o.reconnus[id]));
  const liste = inconnus.length ? inconnus : cielListe;
  return liste[indexCiel % liste.length];
}
function n_dessinerPanneau() {
  if (!panneau) return;
  const o = n_init(), tel = n_tel();
  let h = "", lire = "";
  if (mode === "orage") {
    h = `<div class="n-haut"><h2>${n_icone("cumulonimbus", 24)} Orage</h2><button type="button" class="n-b gris" data-n="ecouter">🔊 Écouter</button></div><div class="n-orage"><b>${n_esc(ORAGE.titre)}</b><ul>${ORAGE.points.map(p => `<li>${n_esc(p)}</li>`).join("")}</ul></div><div class="n-rangee"><button type="button" class="n-b vert" data-n="retour">Compris, retour</button><button type="button" class="n-b" data-n="baisser">Baisser les yeux</button></div>`;
    lire = n_texteOrage();
  } else if (mode === "nuit") {
    lire = "La nuit, on voit mal les nuages. Reviens de jour pour les observer.";
    h = `<div class="n-haut"><h2>🌙 Le ciel de nuit</h2></div><p>${n_esc(lire)}</p><div class="n-rangee"><button type="button" class="n-b vert" data-n="baisser">Baisser les yeux</button></div>`;
  } else if (mode === "vide") {
    lire = "Il n'y a pas de nuage à reconnaître pour le moment. Le ciel est bien dégagé ! Reviens un peu plus tard.";
    h = `<div class="n-haut"><h2>☀️ Un ciel dégagé</h2></div><p>${n_esc(lire)}</p><div class="n-rangee"><button type="button" class="n-b vert" data-n="baisser">Baisser les yeux</button></div>`;
  } else if (mode === "choix" && focus) {
    const n = N_PAR_ID[focus], propos = ordre.map(i => N_PAR_ID[i]).filter(x => !ecartes.includes(x.id));
    lire = "Quel est ce nuage ? " + n.forme;
    h = `<div class="n-haut"><h2>👀 Quel est ce nuage ?</h2><button type="button" class="n-b gris" data-n="ecouter">🔊 Écouter</button></div>
    <div class="n-dessin">${n_svg(focus, 150, 82)}<p style="flex:1;min-width:150px">${n_esc(n.forme)}<br><span style="font-size:14px">Regarde le ciel au-dessus de toi. ${tel ? "" : "Tu peux aussi choisir avec les touches 1 à " + propos.length + ". "}Si tu te trompes, ce n'est pas grave !</span></p></div>
    <div class="n-choix" role="group" aria-label="Choisis le nom du nuage">${propos.map((x, i) => `<button type="button" class="n-b" data-choix="${x.id}">${tel ? "" : (i + 1) + ". "}${n_esc(x.nom)}</button>`).join("")}</div>
    <p class="n-msg" id="n-retour" hidden role="status"></p>
    <div class="n-rangee"><button type="button" class="n-b gris" data-n="orage">Que faire en cas d'orage ?</button><button type="button" class="n-b" data-n="baisser">Baisser les yeux</button></div>`;
  } else if (mode === "fiche" && focus) {
    const n = N_PAR_ID[focus], nb = o ? nuagesNb() : 0, autres = cielListe.length > 1;
    lire = `${n.nom}. ${n.fiche} Il annonce : ${n.annonce}`;
    h = `<div class="n-haut"><h2>${n_icone(n.id, 24)} ${n_esc(n.nom)}</h2><button type="button" class="n-b gris" data-n="ecouter">🔊 Écouter</button></div>
    <div class="n-dessin">${n_svg(focus, 150, 82)}<p style="flex:1;min-width:150px">${n_esc(n.fiche)}</p></div>
    <p class="n-annonce"><b>Ce qu'il annonce :</b> ${n_esc(n.annonce)}</p>
    ${focus === "cumulonimbus" ? `<p class="n-orage"><b>${n_esc(ORAGE.titre)}.</b></p>` : ""}
    <p>Ma collection de nuages : <b>${nb} / ${NB_NUAGES}</b>${nb >= NB_NUAGES ? " 🏆" : ""}.</p>
    <div class="n-rangee">${autres ? `<button type="button" class="n-b vert" data-n="autre">Regarder un autre nuage</button>` : ""}${focus === "cumulonimbus" ? `<button type="button" class="n-b" data-n="orage">Que faire en cas d'orage ?</button>` : ""}<button type="button" class="n-b ${autres ? "" : "vert"}" data-n="baisser">Baisser les yeux</button></div>`;
  }
  const cut = h.lastIndexOf('<div class="n-rangee">');
  panneau.innerHTML = cut > 0 ? `<div class="n-def">${h.slice(0, cut)}</div>${h.slice(cut)}` : h;   // le texte défile, les boutons restent visibles
  texteLu = lire;
  if (lire && mode !== "choix") n_lire(lire);
  else if (lire && mode === "choix") n_lire(lire);
  panneau.tabIndex = -1;
  const b = mode === "choix" ? panneau : panneau.querySelector(".n-b.vert, [data-n=baisser]"); if (b) b.focus({ preventScroll: true });   // au choix, rien n'est préselectionné (ça donnerait la réponse)
}
function n_creer() {
  if (typeof document === "undefined") return;
  n_css();
  if (!bouton) {
    bouton = document.createElement("button"); bouton.type = "button"; bouton.id = "n-ciel";
    bouton.innerHTML = '<span aria-hidden="true" style="display:inline-flex">' + n_icone("cumulus", 24) + '</span><span>Regarder le ciel</span>';
    bouton.title = "Lever les yeux pour reconnaître les nuages (touche " + n_touche("ciel", "R") + ")";
    bouton.setAttribute("aria-label", "Regarder le ciel : reconnaître les nuages");
    bouton.addEventListener("click", () => { if (n_etat() === "pre") ouvrirCiel(); });
    document.body.appendChild(bouton);
  }
}
function n_majBouton() {
  if (!bouton) return;
  const p = n_partie(), vis = !!(p && n_etat() === "pre" && !n_grotte() && !(typeof document !== "undefined" && document.documentElement.classList.contains("v-ouvert")));
  if (vis !== dernierVisible) { dernierVisible = vis; bouton.style.display = vis ? "inline-flex" : "none"; }
}
function ouvrirCiel() {
  if (panneau || n_etat() !== "pre" || n_grotte() || typeof camera === "undefined") return;
  if (n_nuit() && typeof etoilesOuvrir === "function" && etoilesOuvrir()) return;   // etoiles.js : la nuit, on regarde les étoiles
  n_creer();
  etatAvant = n_etat(); try { etat = "ciel"; } catch (e) { return; }
  if (typeof touches !== "undefined") for (const k in touches) touches[k] = false;
  cam.origine = camera.quaternion.clone();
  panneau = document.createElement("div"); panneau.id = "n-panneau"; panneau.setAttribute("role", "dialog"); panneau.setAttribute("aria-label", "Regarder le ciel : les nuages");
  panneau.addEventListener("click", n_clic);
  document.body.appendChild(panneau);
  window.addEventListener("keydown", n_cle, true); window.addEventListener("keyup", n_cleHaut, true);
  fautes = 0; ecartes = []; indexCiel = 0; n_melanger();
  if (n_nuit()) { mode = "nuit"; focus = null; }
  else { focus = n_choisir(); mode = focus ? "choix" : "vide"; }
  n_vers(focus || (n_ids()[0]) || "cumulus");
  n_dessinerPanneau();
}
function fermerCiel() {
  if (!panneau) return;
  n_sauf(() => VOIX.arreterOrigine("nuages"));
  window.removeEventListener("keydown", n_cle, true); window.removeEventListener("keyup", n_cleHaut, true);
  panneau.remove(); panneau = null;
  if (cam.origine) { cam.depart = camera.quaternion.clone(); cam.fin = cam.origine; cam.t = 0; cam.ferme = true; } else fin();   // la caméra redescend doucement, puis fin()
}
function fin() {
  cam.origine = null; cam.depart = null; cam.fin = null; cam.t = 1;
  try { if (etat === "ciel") etat = etatAvant || "pre"; } catch (e) { /* rien */ }
}
function n_bonneReponse(id) {
  const o = n_init(), neuf = o && !o.reconnus[id];
  if (o) o.reconnus[id] = 1;
  if (neuf) {
    const nb = nuagesNb(), n = N_PAR_ID[id];
    n_sauf(() => ajouterAuJournal(`Tu as reconnu ${n.art} (${nb} / ${NB_NUAGES}).`));
    n_sauf(() => sauver());
    n_sauf(() => sonEffet("niveau"));
    n_sauf(() => { const tt = verifierTrophees(n_partie()) || []; if (tt.length) messageTemporaire("Trophée : " + tt.map(x => String(x.nom).replace(/\s*!+\s*$/, "")).join(", ") + " !", 6000); });
  }
  mode = "fiche"; n_dessinerPanneau();
}
function n_reponse(id) {
  if (mode !== "choix" || !focus) return;
  if (id === focus) { n_bonneReponse(id); return; }
  fautes++;
  ecartes.push(id);
  if (fautes >= 2) {   // une erreur ne coûte rien : après deux erreurs, un autre mauvais choix s'efface
    const x = ordre.find(i => i !== focus && !ecartes.includes(i)); if (x && NUAGES.length - ecartes.length > 2) ecartes.push(x);
  }
  n_dessinerPanneau();
  const m = panneau && panneau.querySelector("#n-retour");
  const t = `Pas tout à fait : ce n'est pas ${N_PAR_ID[id].art}. Regarde bien : ce nuage est ${N_PAR_ID[focus].indice}.`;
  if (m) { m.hidden = false; m.textContent = t; }
  n_lire(t);
  if (panneau) panneau.focus({ preventScroll: true });
}
function n_clic(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.choix) { n_reponse(b.dataset.choix); return; }
  const a = b.dataset.n;
  if (a === "baisser") fermerCiel();
  else if (a === "ecouter") n_lire(texteLu, true);
  else if (a === "orage") { mode = "orage"; const o = n_init(); if (o && !o.orage) { o.orage = 1; n_sauf(() => sauver()); } n_dessinerPanneau(); }
  else if (a === "retour") { mode = focus ? "fiche" : "choix"; if (!focus) { focus = n_choisir(); mode = focus ? "choix" : "vide"; } n_dessinerPanneau(); }
  else if (a === "autre") { indexCiel++; fautes = 0; ecartes = []; n_melanger(); focus = n_choisir(); mode = focus ? "choix" : "vide"; if (focus) n_vers(focus); n_dessinerPanneau(); }
}
function n_cle(e) {
  if (!panneau) return;
  const k = (e.key || "").toLowerCase();
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); fermerCiel(); return; }
  let a = null; try { a = TOUCHES.action(k); } catch (x) { /* rien */ }
  if (a === "ciel" && !e.repeat && !e.ctrlKey && !e.metaKey) { e.preventDefault(); fermerCiel(); }
  else if (/^[1-4]$/.test(e.key) && mode === "choix") { const bs = panneau.querySelectorAll("[data-choix]"), b = bs[+e.key - 1]; if (b) b.click(); }
  e.stopPropagation();   // le jeu ne bouge pas pendant qu'on regarde le ciel
}
function n_cleHaut(e) { if (panneau) e.stopPropagation(); }
// la touche « Regarder le ciel » (réglable dans Réglages > Touches)
window.addEventListener("keydown", e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || panneau || n_etat() !== "pre") return;
  if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
  let a = null; try { a = TOUCHES.action((e.key || "").toLowerCase()); } catch (x) { /* rien */ }
  if (a !== "ciel") return;
  if (document.documentElement.classList.contains("v-ouvert")) return;
  ouvrirCiel();
});

// ---------- la page du carnet ----------
function nuagesHtml() {
  n_css();
  const o = n_init(), nb = nuagesNb();
  let h = `<div class="n-page" id="n-page"><div class="n-haut"><h3 style="margin:0;flex:1;display:flex;align-items:center;gap:6px">${n_icone("cumulus", 24)} Mes nuages</h3><button type="button" class="n-b gris" onclick="nuagesEcouter()">🔊 Écouter</button></div>
  <p>Dans le jeu, appuie sur « Regarder le ciel » (touche ${n_esc(n_touche("ciel", "R"))}) : on lève les yeux et on essaie de reconnaître le nuage. Les nuages changent avec le temps, l'heure et la saison : reviens souvent !</p>
  <p>Nuages reconnus : <b>${nb} / ${NB_NUAGES}</b>.</p>${nb >= NB_NUAGES ? `<div class="n-troph">🏆 Tête dans les nuages : tu connais les quatre nuages !</div>` : ""}
  <div class="n-grille">`;
  for (const n of NUAGES) {
    const connu = !!(o && o.reconnus[n.id]);
    if (connu) h += `<div class="n-carte">${n_svg(n.id, 200, 110)}<b>${n_icone(n.id, 24)} ${n_esc(n.nom)}</b><p style="margin:4px 0">${n_esc(n.fiche)}</p><p class="n-annonce" style="margin:4px 0"><b>Il annonce :</b> ${n_esc(n.annonce)}</p></div>`;
    else h += `<div class="n-carte vide"><svg viewBox="0 0 200 110" role="img" aria-label="Nuage pas encore reconnu"><rect width="200" height="110" fill="#d8dde2"/><text x="100" y="72" font-size="48" text-anchor="middle" fill="#8a96a6" font-family="system-ui,sans-serif" font-weight="700">?</text></svg><b>Nuage à découvrir</b><p style="margin:4px 0">Indice : ${n_esc(n.indice.charAt(0).toUpperCase() + n.indice.slice(1))}.</p></div>`;
  }
  h += `</div><h3>Les nuages et le temps</h3><ul><li>Un nuage est fait de toutes petites gouttes d'eau (ou de cristaux de glace tout en haut), pas de fumée ni de coton.</li><li>Les nuages changent de forme parce que l'air bouge et chauffe.</li><li>Pour savoir quel temps il va faire, on regarde aussi la direction du vent et le ciel au loin.</li></ul>
  <div class="n-orage"><b>${n_esc(ORAGE.titre)}</b><ul>${ORAGE.points.map(p => `<li>${n_esc(p)}</li>`).join("")}</ul></div></div>`;
  return h;
}
function nuagesEcouter() { n_sauf(() => { const el = document.getElementById("n-page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "nuages" }); }); }

// ---------- à chaque image ----------
function majNuages(dt, t, jp) {
  try {
    if (!bouton && n_partie()) n_creer();
    n_majBouton();
    n_majNuages3D(Math.min(dt, 0.3), t, jp);
    n_majCamera(Math.min(dt, 0.3));
  } catch (e) { if (!majNuages.erreur) { majNuages.erreur = true; console.error(e); } }
}

window.majNuages = majNuages;
window.ouvrirCiel = ouvrirCiel;
window.fermerCiel = fermerCiel;
window.nuagesIcone = n_icone;
window.nuagesHtml = nuagesHtml;
window.nuagesEcouter = nuagesEcouter;
window.nuagesNb = nuagesNb;
window.nuagesComplets = nuagesComplets;
window.NB_NUAGES = NB_NUAGES;
window.nuagesPourEssais = () => ({
  nuages: n_ids(), present: n_present(), o: n_init(), ouvert: !!panneau, mode, focus, fautes, ecartes: ecartes.slice(), anim: { t: cam.t, ferme: cam.ferme, decal: decalBut },
  groupeVisible: !!(groupe && groupe.visible), familles: fam ? NUAGES.map(n => ({ id: n.id, op: +fam[n.id].op.toFixed(2), vis: fam[n.id].liste.filter(m => m.visible).length })) : null,
  bouton: bouton ? bouton.style.display : null, texteLu, reponse: n_reponse, ouvrirOrage: () => { mode = "orage"; n_dessinerPanneau(); },
});
})();
