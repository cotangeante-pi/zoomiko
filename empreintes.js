// empreintes.js : « QUI EST PASSÉ PAR LÀ ? » — LES EMPREINTES DE LA MARE (A-FAIRE section 37, Codeur 167).
// (Ne pas confondre avec traces.js, plus ancien : les 14 traces de la nature dans chaque zone. Ici : 5 pistes près de l'étang.)
// Autour de l'étang (là où le sol est boueux ; dans la neige, l'hiver : les marques sont alors gris-bleu), 5 petites pistes d'empreintes de VRAIS animaux sauvages :
// renard, chevreuil, lièvre, sanglier, héron. Chaque piste part de la rive et s'éloigne. On appuie sur E près d'une empreinte : fenêtre « Qui est passé par là ? »
// (le dessin de l'empreinte, trois noms au choix, une erreur ne coûte rien) puis un fait vrai. On suit la piste, doucement, jusqu'à APERCEVOIR l'animal DE LOIN
// (une silhouette simple) : on le regarde sans le déranger ; si on s'approche trop, il s'éloigne tranquillement (message doux : on reste à distance, on ne le suit pas de trop près).
// Trophée « Sur la piste des animaux » quand les 5 animaux ont été aperçus. Onglet « Empreintes » du carnet (famille « Animaux et petites bêtes »), récompense en pièces.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, parents.js)
//   construireEmpreintes(scene, monde) ; majEmpreintes(dt, t, joueurPos) ; empreintesProche(p) -> null ou { texte, faire } ; ouvrirEmpreintes(id)
//   empreintesHtml() / empreintesEcouter() : onglet du carnet ; empreintesComplet(partie) : trophée ; empreintesEssais()
// DONNÉES : partie.empreintes = { v, vus: { renard, chevreuil, lievre, sanglier, heron : 1 } (animal aperçu), devine: { id : 1 } (empreinte reconnue), regles: 1 }.
//   Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture (typeof number / objet / tableau).
// Perf : UN seul maillage plat (toutes les empreintes dans un seul BufferGeometry, une seule texture-atlas, un seul matériau), 5 silhouettes (un maillage chacune) visibles
//   seulement à moins de 60 m ; rien n'est dessiné si on est loin de l'étang (maillage caché au-delà de 110 m). Aucun obstacle ajouté (empreintes plates).
"use strict";

(function () {
const PIECES_VU = 6, PIECES_DEV = 2, VOIR = 34, PRES = 12, LOIN = 60, REPART = 42, NB_TROPHEE = 5, RAYON_E = 2.4, PORTEE = 110;
const C0 = { x: -63, z: 180 };   // le centre de l'étang (comme mare.js)
const SECURITE = "Les animaux sauvages se regardent de loin et sans bruit. On ne les touche pas, on ne les poursuit pas, surtout pas s'ils ont des petits. On reste avec un adulte quand on explore.";
const SECURITE_PLUS = "Un sanglier ou un chevreuil dérangé peut se sauver ou se défendre : on ne s'approche pas d'eux.";   // ce qui ne tient pas dans l'encadré court : dans les fiches (Codeur 238)
const ANIMAUX = [
  { id: "renard", nom: "Renard roux", col: 0, pas: 9, ecart: 2.0, zig: 0.07, taille: 1.0,
    indice: "quatre doigts avec des petites griffes autour d'un coussinet, un peu comme un petit chien, mais plus fin et plus ovale",
    fait: "Le renard pose souvent ses pattes presque en ligne, l'une devant l'autre, comme s'il marchait sur un fil. Sa piste est donc une file de petites marques bien alignées.",
    vu: "Un renard roux, tout là-bas, qui marche tranquillement." },
  { id: "chevreuil", nom: "Chevreuil", col: 1, pas: 8, ecart: 2.4, zig: 0.3, taille: 1.1,
    indice: "deux sabots allongés, pointus devant et arrondis derrière, côte à côte",
    fait: "Le chevreuil marche sur deux « doigts » à chaque patte : ses deux sabots laissent une empreinte en forme de petit cœur allongé. Il est timide et se sauve au moindre bruit.",
    vu: "Un chevreuil, au loin, la tête levée." },
  { id: "lievre", nom: "Lièvre d'Europe", col: 2, pas: 7, ecart: 2.6, zig: 0.0, taille: 1.5,
    indice: "deux longues empreintes devant, deux petites derrière",
    fait: "Quand le lièvre bondit, ses grandes pattes arrière se posent devant ses petites pattes avant : on lit donc sa piste « à l'envers » ! Il court très vite pour échapper à ses prédateurs.",
    vu: "Un lièvre, tout petit au loin, assis dans l'herbe." },
  { id: "sanglier", nom: "Sanglier", col: 3, pas: 8, ecart: 2.3, zig: 0.3, taille: 1.2,
    indice: "deux gros sabots ronds, et parfois deux petits points derrière (les ergots)",
    fait: "Le sanglier a, derrière ses deux gros sabots, deux petits doigts plus haut sur la patte, les ergots : ils laissent parfois deux petits points derrière l'empreinte, surtout dans la boue molle. Son empreinte est plus large et plus ronde que celle du chevreuil.",
    vu: "Un sanglier, loin devant, le nez dans la terre. Surtout, on ne s'approche pas !" },
  { id: "heron", nom: "Héron cendré", col: 4, pas: 8, ecart: 2.4, zig: 0.35, taille: 1.3,
    indice: "trois longs doigts fins vers l'avant et un petit doigt vers l'arrière, comme une grande étoile fine",
    fait: "Le héron cendré marche dans la vase et dans l'eau peu profonde : ses empreintes ont trois longs doigts devant et un derrière. Il reste immobile des minutes entières, puis attrape un poisson ou une grenouille d'un coup de bec.",
    vu: "Un héron, grand et gris, immobile au bord de l'eau, au loin." },
];
const IDS = ANIMAUX.map(a => a.id);
const PAR = {}; for (const a of ANIMAUX) PAR[a.id] = a;

// ---------- petits outils ----------
function em_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function em_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function em_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function em_msg(t, ms) { em_sauf(() => messageTemporaire(t, ms || 4800)); }
function em_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function em_eau(x, z) { try { return !!ME.monde.dansLEau(x, z); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function em_heure() { const a = em_amb(); return a && typeof a.heure === "number" && isFinite(a.heure) ? a.heure : 12; }
function em_hiver() { const a = em_amb(); return (a && em_sauf(() => a.saisonNom())) === "hiver" || em_sauf(() => saisonActuelle()) === "hiver"; }
function em_fus(g) { em_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function em_donner(n) { const p = em_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; em_sauf(() => majEquipe()); em_sauf(() => sonEffet("piece")); } }
function em_trophee() {
  let tro = ""; const p = em_partie();
  em_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function em_donnees() {
  const p = em_partie(); if (!p) return null;
  let d = p.empreintes;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.empreintes = {};
  d.v = 1;
  for (const cle of ["vus", "devine"]) {
    if (!d[cle] || typeof d[cle] !== "object" || Array.isArray(d[cle])) d[cle] = {};
    for (const k of Object.keys(d[cle])) if (IDS.indexOf(k) < 0 || !d[cle][k]) delete d[cle][k]; else d[cle][k] = 1;
  }
  d.regles = d.regles ? 1 : 0;
  return d;
}
function em_nbVus(d) { return d ? IDS.filter(k => d.vus[k]).length : 0; }
function empreintesComplet(p) { try { return !!p && !!p.empreintes && !!p.empreintes.vus && IDS.filter(k => p.empreintes.vus[k]).length >= NB_TROPHEE; } catch (e) { return false; } }

// ---------- les dessins des empreintes (canvas, boîte 1 x 1 : le haut = l'avant de l'animal) ----------
function em_ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); c.fill(); }
function em_sabot(c, large) {
  c.beginPath();
  if (large) { c.moveTo(0.4, 0.18); c.quadraticCurveTo(0.12, 0.4, 0.2, 0.74); c.quadraticCurveTo(0.36, 0.82, 0.46, 0.66); c.quadraticCurveTo(0.49, 0.4, 0.4, 0.18); }
  else { c.moveTo(0.42, 0.08); c.quadraticCurveTo(0.22, 0.38, 0.29, 0.82); c.quadraticCurveTo(0.45, 0.8, 0.47, 0.54); c.quadraticCurveTo(0.48, 0.3, 0.42, 0.08); }
  c.closePath(); c.fill();
}
function em_dessin(c, id, x0, y0, S, col) {
  c.save(); c.translate(x0, y0); c.scale(S, S);
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round";
  if (id === "renard") {
    em_ell(c, 0.5, 0.7, 0.16, 0.13);
    em_ell(c, 0.3, 0.47, 0.075, 0.1, -0.35); em_ell(c, 0.43, 0.31, 0.075, 0.105, -0.1); em_ell(c, 0.57, 0.31, 0.075, 0.105, 0.1); em_ell(c, 0.7, 0.47, 0.075, 0.1, 0.35);
    c.lineWidth = 0.028;
    [[0.27, 0.36, 0.25, 0.31], [0.41, 0.2, 0.4, 0.14], [0.59, 0.2, 0.6, 0.14], [0.73, 0.36, 0.75, 0.31]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
  } else if (id === "chevreuil" || id === "sanglier") {
    const gr = id === "sanglier";
    em_sabot(c, gr);
    c.save(); c.translate(1, 0); c.scale(-1, 1); em_sabot(c, gr); c.restore();
    if (gr) { em_ell(c, 0.2, 0.9, 0.05, 0.042); em_ell(c, 0.8, 0.9, 0.05, 0.042); }
  } else if (id === "lievre") {
    em_ell(c, 0.3, 0.3, 0.085, 0.24, 0.08); em_ell(c, 0.7, 0.3, 0.085, 0.24, -0.08);
    em_ell(c, 0.42, 0.8, 0.055, 0.085); em_ell(c, 0.58, 0.7, 0.055, 0.085);
  } else if (id === "heron") {
    c.lineWidth = 0.065;
    [[0.5, 0.62, 0.5, 0.05], [0.5, 0.62, 0.13, 0.3], [0.5, 0.62, 0.87, 0.3], [0.5, 0.62, 0.5, 0.92]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    em_ell(c, 0.5, 0.64, 0.07, 0.06);
  }
  c.restore();
}
// la fiche : l'empreinte sur de la boue (ou de la neige en hiver), en image
function em_img(id, w, neige) {
  return em_sauf(() => {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = w;
    const c = cv.getContext("2d");
    c.fillStyle = neige ? "#e4ecf4" : "#b79b72"; c.fillRect(0, 0, w, w);
    c.fillStyle = neige ? "#d3deea" : "#a68a63";
    for (let i = 0; i < 26; i++) { const a = Math.sin(i * 12.9898 + 1.3) * 43758.5; const x = (a - Math.floor(a)) * w, b = Math.sin(i * 78.233 + 2.1) * 43758.5, y = (b - Math.floor(b)) * w; c.beginPath(); c.arc(x, y, w * 0.02 + (i % 4), 0, 6.2832); c.fill(); }
    em_dessin(c, id, w * 0.12, w * 0.08, w * 0.76, neige ? "#6f86a6" : "#4a3322");
    return cv.toDataURL("image/png");
  }) || "";
}

// ---------- le sol du jeu : un seul atlas, un seul matériau, un seul maillage ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, pistes: [], sil: [], mesh: null, mat: null, hiverAff: null, fenetre: false, parti: {}, centre: C0, t: 0 };
function em_atlas() {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 128;
  const c = cv.getContext("2d");
  ANIMAUX.forEach(a => em_dessin(c, a.id, a.col * 128 + 6, 6, 116, "#ffffff"));
  const tex = new THREE.CanvasTexture(cv);
  return tex;
}
function em_libre(x, z, r, sansObstacle) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (em_eau(x, z)) return false;
  if (!sansObstacle) for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  return true;
}
// la rive de l'étang dans une direction (degrés) : distance depuis le centre où l'on sort de l'eau, ou 0
function em_rive(deg) {
  const a = deg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a);
  let dedans = false;
  for (let r = 4; r < 56; r += 0.5) { const e = em_eau(C0.x + dx * r, C0.z + dz * r); if (e) dedans = true; else if (dedans) return r; }
  return 0;
}
// une piste : départ sur la rive, droit devant en s'éloignant de l'eau, avec une petite ondulation ; l'animal tout au bout
function em_piste(A, i, deg, gap, sansObstacle) {
  const rive = em_rive(deg); if (!rive) return null;
  const a = deg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx;
  const pts = [];
  for (let k = 0; k < A.pas; k++) {
    const d = rive + 2.6 + k * A.ecart, ond = Math.sin(k * 0.8 + i * 1.7) * 0.9, lat = ond + (k % 2 ? 1 : -1) * A.zig;
    const x = C0.x + dx * d + px * lat, z = C0.z + dz * d + pz * lat;
    if (!em_libre(x, z, 0.8, sansObstacle)) return null;
    pts.push({ x, z });
  }
  for (let k = 0; k < pts.length; k++) {   // le sens de marche = vers la prochaine empreinte (la dernière garde le sens de l'avant-dernière)
    const q = pts[Math.min(k, pts.length - 2)], n = pts[Math.min(k, pts.length - 2) + 1];
    pts[k].h = Math.atan2(n.z - q.z, n.x - q.x);
  }
  const dl = rive + 2.6 + (A.pas - 1) * A.ecart + gap;
  const ax = C0.x + dx * dl + px * Math.sin(5 * 0.8 + i * 1.7) * 0.9, az = C0.z + dz * dl + pz * Math.sin(5 * 0.8 + i * 1.7) * 0.9;
  if (!em_libre(ax, az, 1.6, sansObstacle)) return null;
  return { A, i, deg, pts, ax, az, ay: em_sol(ax, az), yaw: Math.atan2(-dz, dx), taille: A.taille };
}
function em_poser() {
  // l'angle de départ : du côté de la rive où se trouve le ponton, en évitant le côté des métamorphoses (comme mare.js)
  let base = -110;
  em_sauf(() => { const s = mareEssais().sites[0]; if (s && isFinite(s.x)) base = Math.atan2(s.z - C0.z, s.x - C0.x) * 180 / Math.PI; });
  const bonneDirection = deg => {
    const e = ((deg % 360) + 360) % 360, ee = e > 180 ? e - 360 : e, ec = Math.abs((((deg - base) % 360) + 540) % 360 - 180);
    return !(ee > 55 && ee < 125) && ec > 17;   // ni le côté des métamorphoses, ni le ponton de la mare (son invite passerait avant)
  };
  const pris = [];
  ME.pistes = [];
  ANIMAUX.forEach((A, i) => {
    let res = null;
    for (const [gap, sans] of [[28, false], [22, false], [18, false], [18, true]]) {
      for (const dl of [0, 6, -6, 12, -12, 18, -18, 24, -24, 30, -30]) {
        const deg = base + (i - 2) * 52 + dl;
        if (!bonneDirection(deg) || pris.some(q => Math.abs(q - deg) < 28)) continue;
        res = em_piste(A, i, deg, gap, sans);
        if (res) { pris.push(deg); break; }
      }
      if (res) break;
    }
    if (res) ME.pistes.push(res);
  });
}
function em_geometrie() {
  const pos = [], nor = [], uv = [], idx = [];
  for (const P of ME.pistes) {
    const h = P.A.taille * 0.5, u0 = P.A.col / 8, u1 = (P.A.col + 1) / 8;
    P.pts.forEach(q => {
      const fx = Math.cos(q.h), fz = Math.sin(q.h), rx = -fz, rz = fx;
      const co = [[-1, -1, u0, 0], [1, -1, u1, 0], [1, 1, u1, 1], [-1, 1, u0, 1]];
      const b = pos.length / 3;
      for (const [sx, sf, u, v] of co) {
        const x = q.x + rx * h * sx + fx * h * sf, z = q.z + rz * h * sx + fz * h * sf;
        pos.push(x, em_sol(x, z) + 0.06, z); nor.push(0, 1, 0); uv.push(u, v);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

// ---------- les silhouettes de loin (formes simples, un maillage chacune) ----------
const MA = {}, GE = {};
function em_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function em_geo(k, f) { return GE[k] || (GE[k] = f()); }
function em_sph(r, c, x, y, z, sx, sy, sz) { const o = new THREE.Mesh(em_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), em_mat(c)); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
function em_cyl(r, h, c, x, y, z, rz, rx) { const o = new THREE.Mesh(em_geo("c" + r + "," + h, () => new THREE.CylinderGeometry(r, r, h, 6, 1)), em_mat(c)); o.position.set(x, y, z); o.rotation.z = rz || 0; o.rotation.x = rx || 0; return o; }
function em_cone(r, h, c, x, y, z, rz) { const o = new THREE.Mesh(em_geo("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 5)), em_mat(c)); o.position.set(x, y, z); o.rotation.z = rz || 0; return o; }
function em_box(w, h, d, c, x, y, z) { const o = new THREE.Mesh(em_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), em_mat(c)); o.position.set(x, y, z); return o; }
function em_corps(id) {   // l'animal regarde vers +x, pieds à y = 0
  const g = new THREE.Group();
  if (id === "renard") {
    g.add(em_sph(0.22, 0xc8622a, 0, 0.4, 0, 1.5, 0.8, 0.75)); g.add(em_sph(0.12, 0xc8622a, 0.4, 0.5, 0, 1.2, 0.95, 0.9)); g.add(em_cone(0.04, 0.14, 0x2a1a10, 0.54, 0.47, 0, -1.57));
    g.add(em_cone(0.04, 0.13, 0x2a1a10, 0.35, 0.66, 0.06)); g.add(em_cone(0.04, 0.13, 0x2a1a10, 0.35, 0.66, -0.06));
    for (const [x, z] of [[0.2, 0.08], [0.2, -0.08], [-0.2, 0.08], [-0.2, -0.08]]) g.add(em_cyl(0.028, 0.32, 0x2a1a10, x, 0.16, z));
    g.add(em_sph(0.12, 0xb8541f, -0.5, 0.4, 0, 2.2, 0.7, 0.7)); g.add(em_sph(0.06, 0xf4efe6, -0.7, 0.39, 0));
  } else if (id === "chevreuil") {
    g.add(em_sph(0.3, 0xb48a5a, 0, 0.78, 0, 1.5, 0.8, 0.7)); g.add(em_sph(0.1, 0xf0e8d8, -0.42, 0.8, 0));
    g.add(em_cyl(0.075, 0.5, 0xb48a5a, 0.38, 1.05, 0, -0.45)); g.add(em_sph(0.1, 0xb48a5a, 0.55, 1.28, 0, 1.4, 0.9, 0.8)); g.add(em_cone(0.03, 0.1, 0x2a1a10, 0.68, 1.25, 0, -1.57));
    g.add(em_cone(0.05, 0.16, 0xb48a5a, 0.5, 1.46, 0.08)); g.add(em_cone(0.05, 0.16, 0xb48a5a, 0.5, 1.46, -0.08));
    for (const [x, z] of [[0.28, 0.1], [0.28, -0.1], [-0.3, 0.1], [-0.3, -0.1]]) g.add(em_cyl(0.03, 0.62, 0x7a5a3a, x, 0.31, z));
  } else if (id === "lievre") {
    g.add(em_sph(0.2, 0x9a7a4a, 0, 0.27, 0, 1.3, 0.9, 0.8)); g.add(em_sph(0.15, 0x8a6a3a, -0.1, 0.25, 0)); g.add(em_sph(0.1, 0x9a7a4a, 0.28, 0.4, 0, 1.2, 1, 0.9));
    g.add(em_cyl(0.025, 0.26, 0x9a7a4a, 0.25, 0.6, 0.04, 0.3)); g.add(em_cyl(0.025, 0.26, 0x9a7a4a, 0.25, 0.6, -0.04, 0.3));
    g.add(em_sph(0.05, 0xf4efe6, -0.3, 0.3, 0)); g.add(em_cyl(0.025, 0.2, 0x7a5a3a, 0.2, 0.1, 0.07)); g.add(em_cyl(0.025, 0.2, 0x7a5a3a, 0.2, 0.1, -0.07));
  } else if (id === "sanglier") {
    g.add(em_sph(0.4, 0x4a3e34, 0, 0.66, 0, 1.5, 0.85, 0.8)); g.add(em_box(0.8, 0.06, 0.1, 0x2e2620, 0.05, 1.02, 0));
    g.add(em_sph(0.22, 0x4a3e34, 0.62, 0.55, 0, 1.3, 0.95, 0.85)); g.add(em_cyl(0.07, 0.24, 0x6a5848, 0.88, 0.48, 0, 1.57));
    g.add(em_cone(0.06, 0.14, 0x2e2620, 0.58, 0.82, 0.1)); g.add(em_cone(0.06, 0.14, 0x2e2620, 0.58, 0.82, -0.1));
    for (const [x, z] of [[0.35, 0.14], [0.35, -0.14], [-0.35, 0.14], [-0.35, -0.14]]) g.add(em_cyl(0.045, 0.4, 0x2e2620, x, 0.2, z));
  } else if (id === "heron") {
    g.add(em_sph(0.17, 0xa0aab4, 0, 1.0, 0, 1.5, 0.8, 0.6)); g.add(em_box(0.5, 0.04, 0.12, 0x7e8a96, -0.02, 1.02, 0.13)); g.add(em_box(0.5, 0.04, 0.12, 0x7e8a96, -0.02, 1.02, -0.13));
    g.add(em_cyl(0.05, 0.5, 0xdde2e6, 0.18, 1.3, 0, -0.25)); g.add(em_sph(0.06, 0xdde2e6, 0.27, 1.56, 0, 1.3, 1, 0.9)); g.add(em_cone(0.02, 0.28, 0xe0b040, 0.45, 1.55, 0, -1.57));
    g.add(em_box(0.3, 0.025, 0.05, 0x2a2a32, 0.2, 1.62, 0)); g.add(em_cyl(0.024, 0.8, 0xb09a50, 0, 0.4, 0.05)); g.add(em_cyl(0.024, 0.8, 0xb09a50, 0, 0.4, -0.05));
  }
  em_fus(g);
  g.scale.setScalar(id === "lievre" ? 2 : 1.7);
  return g;
}

// ---------- fenêtre (même style que les autres lieux, préfixe em_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function em_css() {
  if (document.getElementById("em_css")) return;
  const s = document.createElement("style"); s.id = "em_css";
  s.textContent =
    "#em_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(24,18,10,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#em_boite{background:#f7f1e4;color:#33281a;border-radius:16px;border:6px solid #8a6a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#em_boite h2{margin:0 0 8px;text-align:center}.em_p{margin:6px 0;line-height:1.45}.em_s{font-size:.9em;opacity:.88}.em_ok{color:#1f6a3a;font-weight:700}.em_no{color:#8a2a1a;font-weight:700}" +
    ".em_img{display:block;margin:8px auto;width:min(100%,230px);height:auto;border-radius:12px;border:4px solid #8a6a3a}" +
    ".em_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".em_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e6d3ab;color:#33281a}" +
    ".em_b.em_v{background:#7a5a2a;color:#fff}.em_b.em_g{background:#66707a;color:#fff}.em_b.em_bon{background:#4a9a60;color:#fff}.em_b[disabled]{opacity:.5;cursor:default}.em_b:focus{outline:3px solid #2d6fb0}" +
    ".em_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.em_ch .em_b{text-align:left}" +
    ".em_gr{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0}" +
    ".em_ca{flex:1 1 150px;max-width:190px;background:#fff;border:3px solid #b79b72;border-radius:12px;padding:6px;text-align:center;font-size:.92em}.em_ca img{width:100%;height:auto;border-radius:8px;display:block}" +
    "@media (max-width:560px){#em_boite{padding:12px}.em_ca{flex:1 1 40%}}";
  document.head.appendChild(s);
}
function em_touches() { try { return touches; } catch (e) { return {}; } }
function em_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  em_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function em_fenetre(titre, html, boutons, texteVoix, touchesF) {
  em_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  em_sauf(() => { for (const k in em_touches()) em_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "em_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "em_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "em_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "em_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "em_b em_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "empreintes" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "em_b em_g"; fer.id = "em_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => em_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); em_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function em_versCarnet() {
  em_fermer(); em_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "empreintes"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- « Qui est passé par là ? » ----------
function em_ficheTexte(A, d) {
  return "<img class='em_img' src='" + em_img(A.id, 230, em_hiver()) + "' alt='Dessin simple de l'empreinte : " + esc(A.indice) + "'>" +
    "<p class='em_p'><b>" + esc(A.nom) + "</b> : " + esc(A.indice) + ".</p><p class='em_p'>" + esc(A.fait) + "</p>" +
    "<p class='em_p em_s'>" + (d && d.vus[A.id] ? "Tu l'as aperçu de loin : bravo, et merci de l'avoir laissé tranquille !" : "Suis la piste doucement : au bout, tu verras peut-être l'animal, de loin. On ne s'approche pas de lui, on le regarde sans bruit.") + "</p>";
}
// Codeur 184 : moulage.js (mouler l'empreinte reconnue) ; le bouton n'existe que si le module est là
function em_moule(id) { em_fermer(); em_sauf(() => moulageOuvrir(id)); }
function em_btMoule(id, k) { return typeof moulageOuvrir === "function" ? [{ t: "Faire un moulage (" + k + ")", cl: "em_bon", f: () => em_moule(id) }] : []; }
function em_keyMoule(id, k) { const o = {}; if (typeof moulageOuvrir === "function") o[k] = () => em_moule(id); return o; }
function em_ouvrir(id) {
  const A = PAR[id] || ANIMAUX[0], d = em_donnees(); if (!d) return;
  if (d.devine[A.id]) {   // Codeur 168 : si on l'a seulement aperçu, la fiche garde la devinette (elle ne donne pas la réponse)
    em_fenetre("Qui est passé par là ?", em_ficheTexte(A, d), [
      { t: "Les 5 empreintes (1)", cl: "em_v", f: () => em_guide() }, { t: "Voir le carnet (2)", cl: "em_g", f: () => em_versCarnet() }].concat(em_btMoule(A.id, "3")),
      A.nom + ". " + A.indice + ". " + A.fait, Object.assign({ "1": () => em_guide(), "2": () => em_versCarnet() }, em_keyMoule(A.id, "3")));
    return;
  }
  const autres = IDS.filter(k => k !== A.id), i0 = IDS.indexOf(A.id);
  const choix = [A.id, autres[i0 % autres.length], autres[(i0 + 2) % autres.length]];
  if (choix[1] === choix[2]) choix[2] = autres[(i0 + 1) % autres.length];
  choix.sort((a, b) => (IDS.indexOf(a) * 7 + i0) % 5 - (IDS.indexOf(b) * 7 + i0) % 5);
  const h = "<img class='em_img' src='" + em_img(A.id, 230, em_hiver()) + "' alt='Une empreinte dans " + (em_hiver() ? "la neige" : "la boue") + " : " + esc(A.indice) + "'>" +
    "<p class='em_p'>" + (d.vus[A.id] ? "Tu as déjà aperçu cet animal de loin : te souviens-tu de son nom ? " : "Quelqu'un est passé par ici, dans " + (em_hiver() ? "la neige" : "la boue") + " ! ") + "Regarde bien l'empreinte : " + esc(A.indice) + ". Qui est passé par là ?</p><div class='em_ch' id='em_choix'></div><div id='em_rep' aria-live='polite'></div>";
  const rep = k => {
    const bon = k === A.id, zone = document.getElementById("em_rep");
    if (!bon) {
      const bt = document.querySelector("[data-em='" + k + "']"); if (bt) bt.disabled = true;
      if (zone) zone.innerHTML = "<p class='em_p em_no'>Pas tout à fait, ce n'est pas grave !</p><p class='em_p'>Regarde encore : " + esc(A.indice) + ". Essaie un autre nom.</p>";
      em_sauf(() => VOIX.lire("Pas tout à fait, ce n'est pas grave ! Regarde encore : " + A.indice + ". Essaie un autre nom.", { force: true, origine: "empreintes" }));
      return;
    }
    d.devine[A.id] = 1; em_donner(PIECES_DEV);
    em_sauf(() => ajouterAuJournal("J'ai reconnu une empreinte de " + A.nom.toLowerCase() + " près de l'étang."));
    em_sauf(() => sauver());
    em_fenetre("Bravo, c'est le " + A.nom.toLowerCase().replace(/^(le |la )/, "") + " !", em_ficheTexte(A, d) + "<p class='em_p em_ok'>+" + PIECES_DEV + " pièces</p>" + em_trophee(), [
      { t: "Les 5 empreintes (1)", cl: "em_v", f: () => em_guide() }, { t: "Voir le carnet (2)", cl: "em_g", f: () => em_versCarnet() }].concat(em_btMoule(A.id, "3")),
      "Bravo ! " + A.nom + ". " + A.fait, Object.assign({ "1": () => em_guide(), "2": () => em_versCarnet() }, em_keyMoule(A.id, "3")));
  };
  const bts = [];
  choix.forEach((k, n) => bts.push({ t: PAR[k].nom + " (" + (n + 1) + ")", cl: "", f: () => rep(k) }));
  em_fenetre("Qui est passé par là ?", h, [{ t: "Les règles (4)", cl: "em_g", f: () => em_regles() }], "Qui est passé par là ? Regarde bien l'empreinte : " + A.indice + ". Choisis un nom parmi : " + choix.map(k => PAR[k].nom).join(", ") + ".", { "1": () => rep(choix[0]), "2": () => rep(choix[1]), "3": () => rep(choix[2]), "4": () => em_regles() });
  const zone = document.getElementById("em_choix");
  if (zone) bts.forEach((x, n) => { const b = document.createElement("button"); b.type = "button"; b.className = "em_b"; b.setAttribute("data-em", choix[n]); b.textContent = x.t; b.addEventListener("click", x.f); zone.appendChild(b); });
  const premier = document.querySelector("#em_choix button"); if (premier) premier.focus();
}
function em_guide() {
  const d = em_donnees(); if (!d) return;
  let h = "<p class='em_p'>Les empreintes des animaux qui passent près de l'étang. <b>" + em_nbVus(d) + " " + (em_nbVus(d) > 1 ? "animaux aperçus" : "animal aperçu") + " sur " + ANIMAUX.length + "</b>" + (empreintesComplet(em_partie()) ? " · 🏆 Sur la piste des animaux" : "") + ".</p><div class='em_gr'>";
  ANIMAUX.forEach(A => { const sait = d.devine[A.id] || d.vus[A.id]; h += "<div class='em_ca'><img src='" + em_img(A.id, 150, em_hiver()) + "' alt='Empreinte'><b>" + (sait ? esc(A.nom) : "Empreinte à reconnaître") + "</b>" + (d.vus[A.id] ? "<br>👀 aperçu" : "") + "</div>"; });
  h += "</div>";
  em_fenetre("Les empreintes de l'étang", h, [{ t: "Voir le carnet (1)", cl: "em_v", f: () => em_versCarnet() }, { t: "Les règles (2)", cl: "em_g", f: () => em_regles() }],
    "Les empreintes de l'étang. " + em_nbVus(d) + " animaux aperçus sur " + ANIMAUX.length + ".", { "1": () => em_versCarnet(), "2": () => em_regles() });
}
function em_regles() {
  const d = em_donnees(); if (d && !d.regles) { d.regles = 1; em_sauf(() => sauver()); }
  em_fenetre("Les règles du pisteur", "<p class='em_p'>" + esc(SECURITE + " " + SECURITE_PLUS) + "</p><p class='em_p'>Un vrai pisteur marche doucement, parle bas, et regarde l'animal de loin : c'est lui qui est chez lui.</p>", [{ t: "Les 5 empreintes (1)", cl: "em_v", f: () => em_guide() }], SECURITE, { "1": () => em_guide() });
}

// ---------- chaque image ----------
function em_ap() { return em_sauf(() => ME.pistes.map(P => ({ id: P.A.id, x: P.pts[0].x, z: P.pts[0].z }))) || []; }
function em_vu(P, jp) {
  const d = em_donnees(); if (!d) return;
  if (!d.vus[P.A.id]) {
    d.vus[P.A.id] = 1; em_donner(PIECES_VU);
    em_sauf(() => ajouterAuJournal("J'ai suivi des empreintes et j'ai aperçu, de loin, un animal : " + P.A.nom.toLowerCase() + "."));
    em_sauf(() => sauver());
    em_msg("Chut ! " + P.A.vu + " On reste à distance, sans le suivre de trop près. (+" + PIECES_VU + " pièces)" + em_trophee(), 7000);
  } else em_msg("Le voilà ! On le regarde de loin, sans bruit.", 3500);
}
function majEmpreintes(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = em_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.t += dt || 0; ME.dernier += dt || 0;
  if (ME.dernier < 0.4) return;
  ME.dernier = 0;
  const loinC = Math.hypot(jp.x - ME.centre.x, jp.z - ME.centre.z) > PORTEE;
  if (ME.mesh) ME.mesh.visible = !loinC;
  if (loinC) { for (const s of ME.sil) s.g.visible = false; return; }
  const h = em_hiver();
  if (h !== ME.hiverAff && ME.mat) { ME.hiverAff = h; ME.mat.color.setHex(h ? 0x6f86a6 : 0x3b2a1b); }
  const h24 = em_heure(), jourOk = h24 >= 6 && h24 < 21;
  for (const s of ME.sil) {
    const dd = Math.hypot(jp.x - s.P.ax, jp.z - s.P.az);
    if (dd > REPART) ME.parti[s.P.A.id] = false;
    if (!jourOk || ME.parti[s.P.A.id] || dd > LOIN) { s.g.visible = false; continue; }
    if (dd < PRES) {   // trop près : il s'éloigne tranquillement (il disparaît), et on le sait gentiment
      s.g.visible = false; ME.parti[s.P.A.id] = true;
      em_msg("Il s'est éloigné doucement. On reste à distance, on ne suit pas les animaux de trop près : c'est mieux pour eux.", 5500);
      continue;
    }
    s.g.visible = true;
    if (dd < VOIR && p) em_vu(s.P, jp);
  }
}
function empreintesProche(p) {
  if (!ME.pret || !p || !em_partie() || ME.fenetre) return null;
  if (Math.hypot(p.x - ME.centre.x, p.z - ME.centre.z) > PORTEE) return null;
  let m = null, dm = RAYON_E;
  for (const P of ME.pistes) for (const q of P.pts) { const dd = Math.hypot(p.x - q.x, p.z - q.z); if (dd < dm) { dm = dd; m = P; } }
  if (!m) return null;
  return { texte: "Appuie sur E pour regarder ces empreintes : qui est passé par là ?", faire: () => em_ouvrir(m.A.id) };
}
function ouvrirEmpreintes(id) { if (ME.pret && em_partie()) em_ouvrir(id || IDS[0]); }

function construireEmpreintes(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.laPartie = null; ME.fenetre = false; ME.sil = []; ME.parti = {}; ME.hiverAff = null;
  em_poser();
  if (ME.pistes.length) {
    let sx = 0, sz = 0, n = 0; ME.pistes.forEach(P => P.pts.forEach(q => { sx += q.x; sz += q.z; n++; }));
    ME.centre = { x: sx / n, z: sz / n };
    ME.mat = new THREE.MeshLambertMaterial({ map: em_atlas(), color: 0x3b2a1b, transparent: true, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    ME.mesh = new THREE.Mesh(em_geometrie(), ME.mat); ME.mesh.visible = false; ME.mesh.renderOrder = 1;
    ME.groupe.add(ME.mesh);
    ME.pistes.forEach(P => {
      const g = em_corps(P.A.id); g.position.set(P.ax, P.ay, P.az); g.rotation.y = P.yaw + (P.i % 2 ? 1 : -1) * Math.PI / 2; g.visible = false;   // de profil : on le reconnaît mieux de loin ; caché jusqu'à la 1re mise à jour (Codeur 168 : le commentaire avalait « g.visible = false »)
      ME.groupe.add(g); ME.sil.push({ g, P });
    });
  }
  ME.pret = true;
}

// ---------- l'onglet « Empreintes » du carnet ----------
function empreintesHtml() {
  const d = em_donnees();
  let h = "<div id='em_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🐾 Qui est passé par là ?</h3><button type='button' class='k_btn' onclick='empreintesEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les empreintes apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Autour de l'étang, dans la boue (et dans la neige, l'hiver), des animaux sauvages ont laissé des empreintes. Appuie sur E près d'une empreinte pour deviner qui est passé, puis suis la piste doucement jusqu'à l'apercevoir de loin. " + esc(SECURITE) + "</p>";
  h += "<p><b>" + em_nbVus(d) + " " + (em_nbVus(d) > 1 ? "animaux aperçus" : "animal aperçu") + " sur " + ANIMAUX.length + "</b>" + (empreintesComplet(em_partie()) ? " · 🏆 Trophée « Sur la piste des animaux »" : " (le trophée vient quand tu les as tous aperçus)") + "</p>";
  ANIMAUX.forEach(A => {
    const sait = d.devine[A.id] || d.vus[A.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #a98;display:flex;gap:10px;align-items:flex-start'><img src='" + em_img(A.id, 150, em_hiver()) + "' alt='Dessin simple de l'empreinte : " + esc(A.indice) + "' style='width:110px;height:auto;border-radius:8px;flex:none'><div>" +
      (sait ? "<b>" + esc(A.nom) + "</b>" + (d.vus[A.id] ? " · 👀 aperçu de loin" : "") + "<br>" + esc(A.indice) + ".<br>" + esc(A.fait)
            : "<b>Empreinte à reconnaître</b><br>Regarde bien le dessin, puis va près de l'étang : appuie sur E à côté d'une vraie empreinte.") + "</div></div>";
  });
  return h + "</div>";
}
function empreintesEcouter() { em_sauf(() => { const el = document.getElementById("em_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "empreintes" }); }); }

function empreintesEssais() {
  return { pret: ME.pret, groupe: ME.groupe, donnees: em_donnees(), fenetre: ME.fenetre, centre: ME.centre, objets: ME.groupe ? ME.groupe.children.length : 0, visible: ME.mesh ? ME.mesh.visible : false,
    pistes: ME.pistes.map(P => ({ id: P.A.id, deg: P.deg, ax: P.ax, az: P.az, pts: P.pts.map(q => ({ x: q.x, z: q.z })) })), departs: em_ap(),
    sil: () => ME.sil.map(s => ({ id: s.P.A.id, vis: s.g.visible })), ouvrir: em_ouvrir, guide: em_guide, regles: em_regles, hiver: em_hiver, parti: () => Object.assign({}, ME.parti) };
}

window.empreintesDessiner = em_dessin; window.construireEmpreintes = construireEmpreintes; window.majEmpreintes = majEmpreintes; window.empreintesProche = empreintesProche; window.ouvrirEmpreintes = ouvrirEmpreintes;
window.empreintesHtml = empreintesHtml; window.empreintesEcouter = empreintesEcouter; window.empreintesComplet = empreintesComplet; window.empreintesEssais = empreintesEssais;
})();
