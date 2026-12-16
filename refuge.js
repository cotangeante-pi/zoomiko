// refuge.js : LE JARDIN REFUGE (A-FAIRE section 28, Codeur 85).
// Près de la maison, un coin de jardin à aménager avec des pièces : nichoir, hôtel à insectes, petite mare, haie d'arbustes,
// tas de bois, coin de fleurs sauvages, mangeoire (automne et hiver, sans pain). Chaque aménagement explique en une phrase vraie
// pourquoi il aide les animaux, et attire peu à peu des visiteurs (créatures inspirées de vrais animaux de jardin) qu'on observe (E)
// et qu'on photographie (P). Un panneau « Mon refuge » (menu pause, ou le panneau du jardin) montre tout cela.
//
// INTERFACE (globales, toutes appelées avec « typeof » par jeu.js et menu.js)
//   construireRefuge(scene, monde)   une fois, après construireGrille : pose le panneau, 7 piquets et les étiquettes
//   majRefuge(dt, t, joueurPos)      chaque image (léger : visiteurs vérifiés 2 fois par seconde, 3 modèles au plus)
//   refugeProche(p)                  null ou { texte, faire } pour l'invite « Appuie sur E » (jeu.js, chercherInvite)
//   refugePhoto()                    vrai si une photo d'un visiteur a été prise (jeu.js, photo(), touche P)
//   ouvrirRefuge()                   le panneau « Mon refuge » (menu pause)
//   etatRefuge()                     petit résumé pour les tests
// DONNÉES : partie.refuge = { pose: { idAménagement: secondesDeJeuALaPose }, vus: { nomVisiteur: nombre }, photos: { nomVisiteur: 1 }, fini }
//   Les anciennes parties n'ont rien de tout cela : le jardin est simplement vide.
// Rendu : un groupe par aménagement posé (matériaux et géométries partagés ; les fleurs en 2 objets « instances »), 3 visiteurs visibles au plus.
"use strict";

(function () {
const R_CENTRE = { x: -17, z: -22 };   // le jardin (à l'ouest de la maison, qui est en (0, -6)) ; réglé après essai
const R_RAYON = 5.2;                    // les 7 emplacements sont sur ce cercle
const R_PERIODE = 120, R_PRESENCE = 90; // un visiteur reste 90 s sur 120 (secondes de jeu)

// ---------- les données ----------
// h : taille du visiteur (m) ; dx, dz, y : sa place par rapport à l'emplacement ; delai : secondes de jeu après la pose ;
// quand : "jour" | "nuit" | "crepuscule" | "" ; sauf : saisons où il n'est pas là
const AMENAGEMENTS = [
  { id: "nichoir", nom: "Nichoir", icone: "🏠", prix: 40,
    pourquoi: "Dans la nature, les vieux arbres creux se font rares : un nichoir offre aux oiseaux un trou bien abrité pour élever leurs petits.",
    visiteurs: [
      { nom: "Brisette", h: 0.3, dx: 0, dz: 0, y: 2.15, delai: 30, quand: "jour", fait: "Les petits oiseaux comme les mésanges nourrissent leurs oisillons avec beaucoup de chenilles. Un nichoir bien placé les aide à avoir des petits." },
      { nom: "Chouettin", h: 0.45, dx: 0.4, dz: 0, y: 1.95, delai: 200, quand: "nuit", fait: "Certaines chouettes, comme l'effraie, nichent volontiers dans de grandes boîtes en bois. Elles chassent la nuit, surtout des petites souris, et volent presque sans bruit." },
    ] },
  { id: "hotel", nom: "Hôtel à insectes", icone: "🐝", prix: 40,
    pourquoi: "Les tiges creuses et les petits trous dans le bois sont des abris pour les abeilles sauvages, les coccinelles et d'autres insectes, qui y passent aussi l'hiver au sec.",
    visiteurs: [
      { nom: "Pollinou", h: 0.28, dx: 0.3, dz: 0.6, y: 1.2, delai: 30, quand: "jour", sauf: ["hiver"], fait: "Beaucoup d'abeilles sauvages vivent seules : chacune pond ses œufs dans une tige creuse ou un petit trou, qu'elle ferme ensuite. Elles piquent très rarement." },
      { nom: "Dynamou", h: 0.22, dx: -0.3, dz: 0.5, y: 0, delai: 150, quand: "", fait: "Les scarabées ont une carapace dure, sous laquelle leurs ailes sont repliées. Beaucoup passent l'hiver cachés dans le bois mort ou dans des tiges." },
    ] },
  { id: "mare", nom: "Petite mare", icone: "💧", prix: 60,
    pourquoi: "Une petite mare donne à boire et à se baigner aux oiseaux et aux hérissons. Grenouilles et libellules y pondent leurs œufs.",
    visiteurs: [
      { nom: "Clapotin", h: 0.3, dx: 1.5, dz: 0.3, y: 0, delai: 40, quand: "", sauf: ["hiver"], fait: "Les grenouilles pondent leurs œufs dans l'eau. Les têtards respirent d'abord avec des branchies, puis deviennent des grenouilles avec des poumons." },
      { nom: "Libellair", h: 0.3, dx: 0.4, dz: -0.4, y: 0.7, delai: 120, quand: "jour", sauf: ["hiver", "automne"], fait: "Les libellules passent des mois, parfois des années, sous l'eau avant de devenir des libellules qui volent. Elles mangent beaucoup de moustiques." },
      { nom: "Nénuphin", h: 0.3, dx: -1.3, dz: 0.6, y: 0, delai: 260, quand: "", sauf: ["hiver"], fait: "Les grenouilles respirent un peu par la peau, qui doit rester humide : c'est pour cela qu'elles vivent près de l'eau." },
    ] },
  { id: "haie", nom: "Haie d'arbustes", icone: "🌿", prix: 50,
    pourquoi: "Une haie d'arbustes variés cache les animaux, leur donne des baies à manger et des endroits où faire leur nid.",
    visiteurs: [
      { nom: "Quartzou", h: 0.28, dx: 0.5, dz: 1.2, y: 0, delai: 50, quand: "crepuscule", sauf: ["hiver"], fait: "Le hérisson sort surtout au crépuscule et la nuit. Il mange des insectes, des limaces et des vers, et dort tout l'hiver sous un tas de feuilles." },
      { nom: "Trèflet", h: 0.32, dx: -0.8, dz: 1.3, y: 0, delai: 200, quand: "jour", fait: "Le lapin se cache dans les haies et les buissons pour échapper aux oiseaux de proie. Ses grandes oreilles l'aident à bien entendre." },
    ] },
  { id: "bois", nom: "Tas de bois", icone: "🪵", prix: 20,
    pourquoi: "Le bois qui pourrit lentement abrite des insectes, des escargots et ceux qui les mangent. Il offre un coin frais en été et à l'abri du gel en hiver.",
    visiteurs: [
      { nom: "Bouillote", h: 0.2, dx: 0.9, dz: 0.8, y: 0, delai: 30, quand: "", sauf: ["hiver"], fait: "Les escargots aiment les coins frais et humides, comme sous des bûches. Ils portent leur maison, la coquille, sur le dos, et sortent surtout après la pluie." },
      { nom: "Picoron", h: 0.32, dx: 0, dz: 0.2, y: 0.95, delai: 160, quand: "jour", fait: "Le pic cherche des insectes cachés dans le vieux bois, qu'il frappe avec son bec très solide. Sa langue est très longue pour les attraper." },
      { nom: "Hermelin", h: 0.3, dx: -1, dz: 0.5, y: 0, delai: 300, quand: "crepuscule", fait: "L'hermine est un petit animal très fin : elle se glisse dans les tas de bois et de pierres pour s'abriter. Dans les pays froids, son pelage devient blanc en hiver." },
    ] },
  { id: "fleurs", nom: "Fleurs sauvages", icone: "🌼", prix: 30,
    pourquoi: "Les fleurs sauvages donnent du nectar et du pollen aux abeilles et aux papillons. On les laisse pousser sans produit chimique.",
    visiteurs: [
      { nom: "Flocounet", h: 0.25, dx: 0.3, dz: 0.2, y: 0.8, delai: 40, quand: "jour", sauf: ["hiver"], fait: "Les papillons boivent le nectar des fleurs avec une trompe enroulée comme une paille. Ils pondent sur des plantes précises, où leurs chenilles trouveront à manger." },
      { nom: "Lumignon", h: 0.22, dx: -0.4, dz: -0.3, y: 0.6, delai: 180, quand: "crepuscule", sauf: ["hiver"], fait: "Avant de devenir papillons de nuit, ces insectes sont des chenilles. Certains butinent le soir, quand les fleurs sentent le plus fort." },
    ] },
  { id: "mangeoire", nom: "Mangeoire d'hiver", icone: "🌻", prix: 25, saisons: ["automne", "hiver"],
    pourquoi: "En hiver, les oiseaux trouvent peu à manger. Des graines de tournesol les aident (jamais de pain : il n'est pas bon pour eux), et on garde la mangeoire propre.",
    visiteurs: [
      { nom: "Clochin", h: 0.3, dx: 0, dz: 0, y: 1.45, delai: 30, quand: "jour", seulement: ["automne", "hiver"], fait: "En hiver, les oiseaux ont du mal à trouver à manger. On leur met des graines de tournesol, mais pas de pain, qui n'est pas bon pour eux." },
      { nom: "Voletin", h: 0.3, dx: 0.9, dz: 0.5, y: 0, delai: 180, quand: "jour", seulement: ["automne", "hiver"], fait: "Les écureuils ne dorment pas tout l'hiver : ils sortent retrouver les noix et les graines qu'ils ont cachées à l'automne." },
    ] },
];
const PAR_ID = {}; AMENAGEMENTS.forEach(a => { PAR_ID[a.id] = a; });
const R_TOTAL = AMENAGEMENTS.length;

// ---------- petits outils ----------
function r_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function r_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function r_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function r_msg(t, ms) { r_sauf(() => messageTemporaire(t, ms || 3500)); }
function r_saison() { return r_sauf(() => saisonActuelle()) || "printemps"; }
function r_heure() { return r_sauf(() => ambiance.heure); }
function r_secondes() { const p = r_partie(); return p && p.secondes ? p.secondes : 0; }
function r_donnees() {
  const p = r_partie(); if (!p) return null;
  let d = p.refuge;
  if (!d || typeof d !== "object") d = p.refuge = {};
  if (!d.pose || typeof d.pose !== "object") d.pose = {};
  if (!d.vus || typeof d.vus !== "object") d.vus = {};
  if (!d.photos || typeof d.photos !== "object") d.photos = {};
  return d;
}
function r_nbPose() { const d = r_donnees(); return d ? AMENAGEMENTS.filter(a => d.pose[a.id] != null).length : 0; }
function r_nbVus() { const d = r_donnees(); return d ? Object.keys(d.vus).length : 0; }
function r_nbVisiteurs() { return AMENAGEMENTS.reduce((n, a) => n + a.visiteurs.length, 0); }
function r_pose(id) { const d = r_donnees(); return !!d && d.pose[id] != null; }
function r_etatJeu() { try { return etat; } catch (e) { return "pre"; } }
function r_enJeu() { return r_etatJeu() === "pre"; }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
function r_maj1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

// ---------- matériaux et géométries partagés ----------
const MA = {};
function r_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
const GE = {};
function r_geo(k, f) { return GE[k] || (GE[k] = f()); }
function r_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }

// ---------- les aménagements en 3D (à l'origine, face vers +z) ----------
function r_boite(g, w, h, d, c, x, y, z) { return r_mesh(r_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), r_mat(c), x, y, z); }
function r_cyl(g, rh, rb, h, c, x, y, z, seg) { return r_mesh(r_geo("c" + rh + "," + rb + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(rh, rb, h, seg || 8)), r_mat(c), x, y, z); }
function r_sphere(r, c, x, y, z, sx, sy, sz) {
  const o = r_mesh(r_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), r_mat(c), x, y, z);
  if (sx) o.scale.set(sx, sy, sz); return o;
}
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220, CLAIR = 0xc9a064, TOIT = 0xb8503a;

function construireNichoir(g) {
  g.add(r_cyl(0, 0.05, 0.06, 1.8, BOIS2, 0, 0.9, 0));
  g.add(r_boite(0, 0.46, 0.5, 0.4, CLAIR, 0, 1.55, 0));
  const t1 = r_boite(0, 0.6, 0.05, 0.5, TOIT, -0.24, 1.9, 0); t1.rotation.z = 0.7; g.add(t1);
  const t2 = r_boite(0, 0.6, 0.05, 0.5, TOIT, 0.24, 1.9, 0); t2.rotation.z = -0.7; g.add(t2);
  const trou = r_cyl(0, 0.07, 0.07, 0.04, 0x2a1a0c, 0, 1.62, 0.2, 10); trou.rotation.x = Math.PI / 2; g.add(trou);
  g.add(r_boite(0, 0.2, 0.03, 0.1, BOIS2, 0, 1.4, 0.24));
}
function construireHotel(g) {
  g.add(r_boite(0, 0.1, 0.8, 0.1, BOIS2, -0.55, 0.4, 0)); g.add(r_boite(0, 0.1, 0.8, 0.1, BOIS2, 0.55, 0.4, 0));
  g.add(r_boite(0, 1.3, 1.1, 0.34, BOIS, 0, 1.15, 0));
  const cases = [CLAIR, 0x3a2a1a, 0xd8c070, 0x6a4a2a, 0xe0d0a0, 0x4a3a2a];
  for (let i = 0; i < 6; i++) g.add(r_boite(0, 0.34, 0.34, 0.06, cases[i], -0.4 + (i % 3) * 0.4, 0.95 + Math.floor(i / 3) * 0.45, 0.19));
  const t = r_boite(0, 1.5, 0.08, 0.5, TOIT, 0, 1.75, 0); t.rotation.x = 0.12; g.add(t);
}
function construireMare(g) {
  g.add(r_mesh(r_geo("mareEau", () => new THREE.CylinderGeometry(1.3, 1.3, 0.06, 18)), r_mat(0x3f86b8, { transparent: true, opacity: 0.9 }), 0, 0.03, 0));
  const pierres = [0x8a8a86, 0x9a9a94, 0x76766e];
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.add(r_sphere(0.28, pierres[i % 3], Math.cos(a) * 1.4, 0.1, Math.sin(a) * 1.4, 1.2, 0.6, 1)); }
  g.add(r_cyl(0, 0.3, 0.3, 0.02, 0x3f9a3a, 0.4, 0.075, 0.3, 10)); g.add(r_cyl(0, 0.22, 0.22, 0.02, 0x4faa44, -0.5, 0.075, -0.3, 10));
  for (let i = 0; i < 3; i++) g.add(r_cyl(0, 0.02, 0.025, 1.0, 0x7a8a3a, -1.0 + i * 0.12, 0.5, -0.9 + i * 0.1, 5));
}
function construireHaie(g) {
  const verts = [0x2f6a2b, 0x3a7a30, 0x2a5a28, 0x3f8a34, 0x34702e];
  for (let i = 0; i < 5; i++) g.add(r_sphere(0.6, verts[i], -1.9 + i * 0.95, 0.55 + (i % 2) * 0.08, 0, 1.15, 1.0, 0.9));
  for (let i = 0; i < 6; i++) g.add(r_sphere(0.06, 0xc83a2a, -1.8 + i * 0.7, 0.85 + (i % 3) * 0.12, 0.5, 1, 1, 1));
}
function construireBois(g) {
  const L = r_geo("bûche", () => new THREE.CylinderGeometry(0.17, 0.17, 1.5, 8));
  const rangs = [[-0.6, 0.17], [-0.2, 0.17], [0.2, 0.17], [0.6, 0.17], [-0.4, 0.5], [0, 0.5], [0.4, 0.5], [-0.2, 0.83], [0.2, 0.83]];
  rangs.forEach((r, i) => { const m = r_mesh(L, r_mat(i % 2 ? BOIS : 0x7a4a24), r[0], r[1], 0); m.rotation.z = Math.PI / 2; m.rotation.y = 0; g.add(m); const fin = r_cyl(0, 0.14, 0.14, 0.03, CLAIR, 0.755, r[1], r[0], 8); fin.rotation.z = Math.PI / 2; g.add(fin); });
  for (let i = 0; i < 4; i++) g.add(r_sphere(0.1, i % 2 ? 0xb87a3a : 0x9a4a2a, -0.9 + i * 0.6, 0.04, 0.9, 1.2, 0.2, 0.9));
}
const FLEURS_N = 16;
function construireFleurs(g) {
  const tiges = new THREE.InstancedMesh(r_geo("tige", () => new THREE.CylinderGeometry(0.012, 0.015, 0.6, 4)), r_mat(0x4a8a3a), FLEURS_N);
  const tetes = new THREE.InstancedMesh(r_geo("tete", () => new THREE.SphereGeometry(0.075, 6, 5)), new THREE.MeshLambertMaterial({ color: 0xffffff }), FLEURS_N);
  const coul = [0xf0e040, 0xffffff, 0xe0508a, 0x7a5ad8, 0xff8a30, 0xd84a4a], m = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  for (let i = 0; i < FLEURS_N; i++) {
    const a = i * 2.4, r = 0.25 + 1.45 * Math.sqrt((i + 0.5) / FLEURS_N), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.45 + (i * 37 % 10) / 20;
    m.compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(1, h / 0.6, 1)); tiges.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, h + 0.03, z), q, s1); tetes.setMatrixAt(i, m); tetes.setColorAt(i, c.setHex(coul[i % coul.length]));
  }
  g.add(tiges); g.add(tetes);
  g.add(r_mesh(r_geo("herbes", () => new THREE.CylinderGeometry(1.8, 1.8, 0.04, 14)), r_mat(0x6aa04a), 0, 0.02, 0));
}
function construireMangeoire(g) {
  g.add(r_cyl(0, 0.05, 0.06, 1.3, BOIS2, 0, 0.65, 0));
  g.add(r_boite(0, 0.7, 0.05, 0.45, CLAIR, 0, 1.3, 0));
  g.add(r_boite(0, 0.7, 0.1, 0.03, BOIS, 0, 1.36, 0.22)); g.add(r_boite(0, 0.7, 0.1, 0.03, BOIS, 0, 1.36, -0.22));
  g.add(r_boite(0, 0.03, 0.1, 0.45, BOIS, -0.34, 1.36, 0)); g.add(r_boite(0, 0.03, 0.1, 0.45, BOIS, 0.34, 1.36, 0));
  for (let i = 0; i < 6; i++) g.add(r_sphere(0.04, i % 2 ? 0x3a3a2a : 0xe0c850, -0.22 + i * 0.09, 1.36, (i % 3 - 1) * 0.1, 1.4, 0.7, 1));
  g.add(r_boite(0, 0.04, 0.6, 0.04, BOIS2, -0.3, 1.65, 0)); g.add(r_boite(0, 0.04, 0.6, 0.04, BOIS2, 0.3, 1.65, 0));
  const t = r_boite(0, 0.9, 0.04, 0.6, TOIT, 0, 1.97, 0); g.add(t);
}
// Fusionne les maillages opaques posés directement dans g (couleurs dans les sommets) : même image, moins d'appels de dessin.
// Les maillages instanciés, transparents (eau) et les étiquettes restent à part.
let MAT_FUS = null;
function r_fusionner(g) {
  const L = g.children.filter(o => o.isMesh && !o.isInstancedMesh && o.material && o.material.isMeshLambertMaterial && !o.material.transparent && !o.material.map && !o.castShadow);
  if (L.length < 2) return;
  const pos = [], nor = [], col = [], nm = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const o of L) {
    o.updateMatrix(); nm.getNormalMatrix(o.matrix);
    const ge = o.geometry, ind = ge.index ? ge.index.array : null, P = ge.attributes.position, N = ge.attributes.normal, n = ind ? ind.length : P.count, c = o.material.color;
    for (let i = 0; i < n; i++) {
      const k = ind ? ind[i] : i;
      v.fromBufferAttribute(P, k).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
    }
    g.remove(o);
  }
  const ge = new THREE.BufferGeometry();
  ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  ge.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  ge.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  ge.computeBoundingSphere();
  g.add(new THREE.Mesh(ge, MAT_FUS || (MAT_FUS = new THREE.MeshLambertMaterial({ vertexColors: true }))));
}
const CONSTRUIT = { nichoir: construireNichoir, hotel: construireHotel, mare: construireMare, haie: construireHaie, bois: construireBois, fleurs: construireFleurs, mangeoire: construireMangeoire };

// ---------- étiquettes (une petite bannière au-dessus de chaque piquet) ----------
function r_etiquette(texte, ok) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = ok ? "rgba(225,245,210,.95)" : "rgba(255,248,225,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = ok ? "#3a7a2a" : "#7a5232"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const tex = new THREE.CanvasTexture(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, fog: false }));
  spr.scale.set(3, 0.6, 1);
  return spr;
}
function r_poserEtiquette(E) {
  const d = r_donnees(), ok = !!(d && d.pose[E.a.id] != null);
  if (E.et) { E.groupe.remove(E.et); if (E.et.material.map) E.et.material.map.dispose(); E.et.material.dispose(); }
  E.et = r_etiquette(ok ? E.a.nom + " ✔" : E.a.nom + " (" + E.a.prix + ")", ok);
  E.et.position.y = ok ? 2.5 : 1.6; if (ok) E.et.scale.set(1.3, 0.26, 1); E.et.userData.ok = ok; E.groupe.add(E.et);
}

// ---------- la construction du jardin ----------
const RF = { scene: null, monde: null, groupe: null, emp: [], panneau: null, pret: false, visiteurs: {}, dernier: 0, nPres: 0 };
function r_posEmplacement(i) {
  const a = -Math.PI / 2 + (i + 0.5) / R_TOTAL * 2 * Math.PI;   // le cercle, l'ouverture vers le bas (+z)
  return { x: R_CENTRE.x + Math.cos(a) * R_RAYON, z: R_CENTRE.z + Math.sin(a) * R_RAYON };
}
function construireRefuge(scene, monde) {
  if (RF.pret) return;
  RF.scene = scene; RF.monde = monde;
  RF.groupe = new THREE.Group(); scene.add(RF.groupe);
  const obst = [];
  // le panneau du jardin, au centre
  const pan = new THREE.Group();
  pan.add(r_cyl(0, 0.1, 0.12, 1.8, BOIS2, 0, 0.9, 0));
  pan.add(r_boite(0, 1.5, 0.7, 0.1, 0xd8b070, 0, 1.8, 0));
  const etPan = r_etiquette("Mon refuge", false); etPan.position.y = 2.7; pan.add(etPan);
  const cy = r_sol(R_CENTRE.x, R_CENTRE.z);
  pan.position.set(R_CENTRE.x, cy, R_CENTRE.z); pan.rotation.y = Math.atan2(0 - R_CENTRE.x, 0 - R_CENTRE.z);
  RF.groupe.add(pan); RF.panneau = { x: R_CENTRE.x, z: R_CENTRE.z };
  obst.push({ x: R_CENTRE.x, z: R_CENTRE.z, r: 0.6 });
  AMENAGEMENTS.forEach((a, i) => {
    const p = r_posEmplacement(i), y = r_sol(p.x, p.z);
    const g = new THREE.Group(); g.position.set(p.x, y, p.z);
    g.rotation.y = Math.atan2(R_CENTRE.x - p.x, R_CENTRE.z - p.z);   // l'avant (+z) regarde vers le centre
    const E = { a, i, x: p.x, z: p.z, y, groupe: g, objet: null, et: null, piquet: null };
    // le piquet « à aménager » (disparaît quand l'aménagement est posé)
    const pq = new THREE.Group();
    pq.add(r_cyl(0, 0.05, 0.06, 0.9, BOIS2, 0, 0.45, 0));
    pq.add(r_mesh(r_geo("terre", () => new THREE.CylinderGeometry(1.1, 1.1, 0.05, 14)), r_mat(0x8a6a44), 0, 0.025, 0));
    r_fusionner(pq); g.add(pq); E.piquet = pq;
    RF.groupe.add(g); RF.emp.push(E);
    r_poserEtiquette(E);
    obst.push({ x: p.x, z: p.z, r: 0.5 });
    if (r_pose(a.id)) r_montrer(E);
  });
  r_sauf(() => monde.ajouterObstacles(obst));
  RF.pret = true;
}
function r_montrer(E) {
  if (E.objet) return;
  const o = new THREE.Group();
  CONSTRUIT[E.a.id](o); r_fusionner(o);
  E.groupe.add(o); E.objet = o; E.piquet.visible = false;
  r_poserEtiquette(E);
}

// ---------- les visiteurs ----------
function r_conditionOk(v) {
  const s = r_saison(), h = r_heure();
  if (v.sauf && v.sauf.indexOf(s) >= 0) return false;
  if (v.seulement && v.seulement.indexOf(s) < 0) return false;
  if (typeof h === "number") {
    const nuit = h < 5.5 || h >= 21, jour = h >= 7 && h < 19, crep = (h >= 5 && h < 8) || (h >= 18 && h < 22);
    if (v.quand === "jour" && !jour) return false;
    if (v.quand === "nuit" && !nuit) return false;
    if (v.quand === "crepuscule" && !crep) return false;
  }
  return true;
}
// le visiteur présent à un aménagement (ou null) : il dépend seulement du temps de jeu depuis la pose
function r_visiteurPresent(a) {
  const d = r_donnees(); if (!d || d.pose[a.id] == null) return null;
  const age = r_secondes() - d.pose[a.id];
  if (age < 0) return null;
  const ok = a.visiteurs.filter(v => age >= v.delai && r_conditionOk(v));
  if (!ok.length) return null;
  const dec = age + AMENAGEMENTS.indexOf(a) * 37;   // décalage : tous les aménagements ne sont pas vides en même temps
  const cycle = Math.floor(dec / R_PERIODE);
  if (dec % R_PERIODE >= R_PRESENCE) return null;
  return ok[cycle % ok.length];
}
function r_modeleVisiteur(E, v) {
  const cle = E.a.id + ":" + v.nom;
  let V = RF.visiteurs[cle];
  if (V) return V;
  let corps = null;
  try { corps = typeof modele === "function" ? modele(v.nom) : null; } catch (e) { corps = null; }
  if (!corps) { corps = new THREE.Group(); corps.add(r_sphere(0.4, 0xcc8844, 0, 0.4, 0)); }
  const g = new THREE.Group(); g.add(corps);
  const h0 = new THREE.Box3().setFromObject(corps).max.y || 1;
  g.scale.setScalar(v.h / h0);
  V = { cle, E, v, objet: g, vis: false, ang: Math.random() * 6, ph: Math.random() * 10 };
  g.visible = false; RF.scene.add(g); RF.visiteurs[cle] = V;
  return V;
}
function r_posVisiteur(V) {
  const E = V.E, v = V.v, c = Math.cos(E.groupe.rotation.y), s = Math.sin(E.groupe.rotation.y);
  const x = E.x + v.dx * c + v.dz * s, z = E.z - v.dx * s + v.dz * c;
  return { x, z, y: (v.y > 0.5 ? E.y : r_sol(x, z)) + v.y };
}
function r_majVisiteurs(t, p) {
  // choisit les 3 visiteurs les plus proches du joueur, parmi ceux qui sont là
  const cand = [];
  for (const E of RF.emp) {
    const v = r_visiteurPresent(E.a);
    if (!v) continue;
    const d = Math.hypot(p.x - E.x, p.z - E.z);
    if (d < 60) cand.push({ E, v, d });
  }
  cand.sort((a, b) => a.d - b.d);
  const gardes = {};
  cand.slice(0, 3).forEach(c => { const V = r_modeleVisiteur(c.E, c.v); gardes[V.cle] = true; });
  let n = 0;
  for (const cle in RF.visiteurs) {
    const V = RF.visiteurs[cle], la = !!gardes[cle];
    if (la !== V.vis) { V.vis = la; V.objet.visible = la; }
    if (la) { n++; const q = r_posVisiteur(V); V.base = q; V.objet.position.set(q.x, q.y, q.z); }
  }
  RF.nPres = n;
}
function r_animerVisiteurs(t, p, dt) {
  const sd = typeof approcheSeuil === "function" ? approcheSeuil() : 0;   // approche.js : distance de confort (0 = effet coupé)
  for (const cle in RF.visiteurs) {
    const V = RF.visiteurs[cle];
    if (!V.vis || !V.base) continue;
    const q = V.base, haut = V.v.y > 0.5;
    const bond = haut ? 0 : Math.max(0, Math.sin(t * 1.3 + V.ph)) * 0.02;
    // approche douce : si on court vers lui, le visiteur s'écarte à petits pas (2,5 m au plus) puis revient quand on est loin
    const dec = V.dec || (V.dec = { x: 0, z: 0 });
    const cx = q.x + dec.x, cz = q.z + dec.z, dd = Math.hypot(p.x - cx, p.z - cz);
    V.ecart = false;
    if (sd > 0 && dd < sd) {
      V.ecart = true;
      if (!haut && dd > 0.01 && Math.hypot(dec.x, dec.z) < 2.5) { const k = Math.min(dt || 0.016, 0.1) * 2.5; dec.x += (cx - p.x) / dd * k; dec.z += (cz - p.z) / dd * k; }
    } else if ((dec.x || dec.z) && (sd === 0 || dd > sd + 3)) {
      const l = Math.hypot(dec.x, dec.z), k = Math.min(l, Math.min(dt || 0.016, 0.1) * 0.25); dec.x -= dec.x / l * k; dec.z -= dec.z / l * k;
    }
    V.objet.position.set(q.x + dec.x + (haut ? 0 : Math.sin(t * 0.3 + V.ph) * 0.12), q.y + bond, q.z + dec.z + (haut ? 0 : Math.cos(t * 0.27 + V.ph) * 0.12));
    const dx = p.x - q.x - dec.x, dz = p.z - q.z - dec.z;
    const cible = Math.atan2(dx, dz) + (Math.hypot(dx, dz) < 12 ? 0 : Math.sin(t * 0.2 + V.ph) * 1.2);
    let da = cible - V.objet.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
    V.objet.rotation.y += da * 0.05;
  }
}
function r_visiteurProche(p, rayon) {
  let m = null, md = rayon;
  for (const cle in RF.visiteurs) {
    const V = RF.visiteurs[cle]; if (!V.vis || !V.base) continue;
    const d = Math.hypot(p.x - V.base.x - (V.dec ? V.dec.x : 0), p.z - V.base.z - (V.dec ? V.dec.z : 0));
    if (d < md) { md = d; m = V; }
  }
  return m;
}

function majRefuge(dt, t, p) {
  if (!RF.pret || !p) return;
  // la partie est chargée APRÈS la construction du monde : au premier passage (et après chaque nouvelle partie), on montre les aménagements déjà posés
  if (r_partie() && RF.partieVue !== r_partie()) {
    RF.partieVue = r_partie();
    for (const E of RF.emp) { if (r_pose(E.a.id)) { if (!E.objet) r_montrer(E); else r_poserEtiquette(E); }
      else { if (E.objet) { E.groupe.remove(E.objet); E.objet = null; E.piquet.visible = true; } r_poserEtiquette(E); } }
  }
  const n = performance.now();
  if (n - RF.dernier > 500) { RF.dernier = n; if (r_partie()) r_majVisiteurs(t, p); }
  r_animerVisiteurs(t, p, dt);
  // l'étiquette « ✔ » : disparaît en fondu de près (moins de 4,5 m, invisible à 2,5 m) et en mode photo / viseur
  const vis = typeof viseurOuvert === "function" && viseurOuvert();
  for (const E of RF.emp) if (E.et && E.et.userData.ok) {
    const d = Math.hypot(E.x - p.x, E.z - p.z), o = vis ? 0 : Math.max(0, Math.min(1, (d - 2.5) / 2));
    if (E.et.material.opacity !== o) E.et.material.opacity = o;
    E.et.visible = o > 0.01 && d < 55;   // (Codeur 132 : plus de dessin au-delà de 55 m)
  } else if (E.et) E.et.visible = Math.hypot(E.x - p.x, E.z - p.z) < 55;
}
// les visiteurs dessinés (position réelle), pour approche.js
function refugeVisiteurs() {
  const l = [];
  for (const cle in RF.visiteurs) { const V = RF.visiteurs[cle]; if (V.vis && V.base) l.push({ nom: V.v.nom, haut: V.v.y > 0.5, x: V.base.x + (V.dec ? V.dec.x : 0), z: V.base.z + (V.dec ? V.dec.z : 0), ecart: !!V.ecart }); }
  return l;
}

// ---------- les fenêtres ----------
let fond = null, etatAvant = null, cleTouche = null, dernierBouton = null;
function r_css() {
  if (document.getElementById("rf_css")) return;
  const s = document.createElement("style"); s.id = "rf_css";
  s.textContent =
    "#rf_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,20,10,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#rf_boite{background:#f6f3e0;color:#2f2a14;border-radius:16px;border:6px solid #5a8a3a;padding:16px;width:100%;max-width:600px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#rf_boite h2{margin:0 0 8px;text-align:center}#rf_boite h3{margin:14px 0 6px}.rf_p{margin:6px 0;line-height:1.4}" +
    ".rf_l{display:flex;gap:10px;align-items:flex-start;border-bottom:1px dashed #b8c48a;padding:8px 0}.rf_ic{font-size:1.7em;flex:none;width:1.4em;text-align:center;line-height:1.1}" +
    ".rf_s{font-size:.85em;opacity:.8;margin-top:2px}.rf_ok{color:#2a6a1a;font-weight:700}.rf_no{opacity:.65}" +
    ".rf_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.rf_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 16px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".rf_b.rf_v{background:#4a8a3a;color:#fff}.rf_b.rf_g{background:#6d7a6b;color:#fff}.rf_b[disabled]{opacity:.45;cursor:default}.rf_b:focus{outline:3px solid #2f5a8a}" +
    ".rf_bar{height:12px;background:#d8dcc0;border-radius:8px;overflow:hidden;margin:4px 0 2px}.rf_bar>i{display:block;height:100%;background:#5a9a3a}" +
    "@media (max-width:560px){#rf_boite{padding:12px}}";
  document.head.appendChild(s);
}
function r_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null;
  r_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
// ouvre une fenêtre : titre, html (le corps), boutons [{t, f, cl, off}] ; texteVoix : lu à voix haute si c'est activé
function r_fenetre(titre, html, boutons, texteVoix) {
  r_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  r_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "rf_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "rf_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "rf_nav"; b.appendChild(nav);
  let premier = null;
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "rf_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) { bt.disabled = true; } else bt.addEventListener("click", x.f);
    nav.appendChild(bt); if (!premier && !x.off && x.cl !== "rf_g") premier = bt;
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "rf_b rf_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "refuge" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "rf_b rf_g"; fer.textContent = "Fermer"; fer.addEventListener("click", r_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); r_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();   // le jeu ne bouge pas derrière la fenêtre ; Tab, Entrée et Espace marchent sur les boutons
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  (premier || fer).focus();
  b.scrollTop = 0;   // le focus ne doit pas faire défiler la fenêtre jusqu'en bas
}

// ---------- la fiche d'un aménagement ----------
function r_installer(E) {
  const p = r_partie(), d = r_donnees(), a = E.a;
  if (!p || !d || d.pose[a.id] != null) return;
  if (a.saisons && a.saisons.indexOf(r_saison()) < 0) { r_msg("La mangeoire se pose en automne ou en hiver, quand il y a moins à manger."); return; }
  if ((p.pieces || 0) < a.prix) { r_msg("Il te manque des pièces : " + a.nom.toLowerCase() + " coûte " + a.prix + " pièces."); r_sauf(() => sonEffet("erreur")); return; }
  p.pieces -= a.prix;
  d.pose[a.id] = r_secondes();
  r_montrer(E);
  r_sauf(() => sonEffet("piece"));
  r_sauf(() => majEquipe());
  r_sauf(() => ajouterAuJournal("Tu as installé : " + a.nom.toLowerCase() + " dans ton jardin refuge."));
  if (r_nbPose() === R_TOTAL && !d.fini) {
    d.fini = true; p.pieces += 50;
    r_sauf(() => ajouterAuJournal("Ton jardin refuge est complet ! Les animaux sont les bienvenus chez toi."));
    r_msg("Ton jardin refuge est complet ! Bravo : +50 pièces.", 5000);
  }
  r_sauf(() => sauver());
  r_ficheAmenagement(E, true);
}
function r_ficheAmenagement(E, vientDePoser) {
  const a = E.a, d = r_donnees(), p = r_partie(), pose = !!(d && d.pose[a.id] != null);
  const pieces = p ? p.pieces || 0 : 0;
  let h = "<p class='rf_p'><span aria-hidden='true' style='font-size:1.6em'>" + a.icone + "</span> <b>Pourquoi ça aide les animaux ?</b></p><p class='rf_p'>" + esc(a.pourquoi) + "</p>";
  const vus = a.visiteurs.filter(v => d && d.vus[v.nom]).length;
  if (pose) {
    h += "<p class='rf_p rf_ok'>" + (vientDePoser ? "Installé ! " : "Installé. ") + "Des visiteurs vont arriver peu à peu : sois patient et reviens voir.</p>";
    h += "<h3>Visiteurs possibles (" + vus + " sur " + a.visiteurs.length + " observés)</h3>";
    a.visiteurs.forEach(v => { const vu = d.vus[v.nom]; h += "<div class='rf_l'><div class='rf_ic' aria-hidden='true'>" + (vu ? "👀" : "❔") + "</div><div>" + (vu ? "<b>" + esc(v.nom) + "</b>" + (d.photos[v.nom] ? " 📷" : "") : "<span class='rf_no'>Un visiteur à découvrir</span>") + "</div></div>"; });
  } else {
    h += "<p class='rf_p'><b>Prix : " + a.prix + " pièces</b> (tu en as " + pieces + ").</p>";
    if (a.saisons && a.saisons.indexOf(r_saison()) < 0) h += "<p class='rf_p rf_no'>À poser à l'automne ou en hiver.</p>";
    h += "<p class='rf_p rf_no'>Ce coin attirera " + pl(a.visiteurs.length, "visiteur", "visiteurs") + " différents.</p>";
  }
  const voix = a.nom + ". Pourquoi ça aide les animaux ? " + a.pourquoi + (pose ? " Installé." : " Prix : " + a.prix + " pièces.");
  const bts = [];
  if (!pose) {
    const mauvaise = a.saisons && a.saisons.indexOf(r_saison()) < 0;
    bts.push({ t: "Installer (" + a.prix + " pièces)", cl: "rf_v", off: pieces < a.prix || !!mauvaise, f: () => r_installer(E) });
  }
  bts.push({ t: "Mon refuge", cl: "rf_g", f: () => ouvrirRefuge() });
  r_fenetre(a.nom, h, bts, voix);
}

// ---------- le panneau « Mon refuge » ----------
function ouvrirRefuge() {
  const d = r_donnees(); if (!d) return;
  const n = r_nbPose(), nv = r_nbVus(), nt = r_nbVisiteurs(), np = Object.keys(d.photos).length;
  let h = "<p class='rf_p'>C'est un petit coin de jardin où les animaux sauvages peuvent s'abriter, boire et manger. Il se trouve " + r_ouEst() + " On l'aménage avec des pièces.</p>";
  h += "<p class='rf_p'><b>" + pl(n, "aménagement installé", "aménagements installés") + " sur " + R_TOTAL + "</b> · <b>" + pl(nv, "visiteur observé", "visiteurs observés") + " sur " + nt + "</b> · " + pl(np, "photo", "photos") + "</p>";
  h += "<div class='rf_bar' aria-hidden='true'><i style='width:" + Math.round(100 * nv / nt) + "%'></i></div>";
  h += "<h3>Les aménagements</h3>";
  AMENAGEMENTS.forEach(a => {
    const pose = d.pose[a.id] != null, vus = a.visiteurs.filter(v => d.vus[v.nom]);
    h += "<div class='rf_l'><div class='rf_ic' aria-hidden='true'>" + a.icone + "</div><div><b>" + esc(a.nom) + "</b> : " + (pose ? "<span class='rf_ok'>installé</span>" : "<span class='rf_no'>à installer (" + a.prix + " pièces)</span>") +
      "<div class='rf_s'>" + esc(a.pourquoi) + "</div>" +
      (pose ? "<div class='rf_s'>Visiteurs : " + (vus.length ? vus.map(v => esc(v.nom) + (d.photos[v.nom] ? " 📷" : "")).join(", ") + (vus.length < a.visiteurs.length ? ", et " + pl(a.visiteurs.length - vus.length, "autre à découvrir", "autres à découvrir") : "") : "aucun pour l'instant, sois patient") + "</div>" : "") + "</div></div>";
  });
  const vus = [];
  AMENAGEMENTS.forEach(a => a.visiteurs.forEach(v => { if (d.vus[v.nom]) vus.push(v); }));
  h += "<h3>Les visiteurs observés</h3>";
  if (!vus.length) h += "<p class='rf_p rf_no'>Personne pour l'instant. Installe un aménagement, puis reviens voir : les animaux arrivent peu à peu, certains seulement le soir ou la nuit.</p>";
  vus.forEach(v => { h += "<div class='rf_l'><div class='rf_ic' aria-hidden='true'>" + (d.photos[v.nom] ? "📷" : "👀") + "</div><div><b>" + esc(v.nom) + "</b> <span class='rf_s'>(vu " + pl(d.vus[v.nom], "fois", "fois") + ")</span><div class='rf_s'>" + esc(v.fait) + "</div></div></div>"; });
  const voix = "Mon refuge. " + pl(n, "aménagement installé", "aménagements installés") + " sur " + R_TOTAL + ". " + pl(nv, "visiteur observé", "visiteurs observés") + " sur " + nt + ". " + AMENAGEMENTS.map(a => a.nom + (d.pose[a.id] != null ? ", installé" : ", à installer")).join(". ");
  r_fenetre("Mon refuge", h, typeof ombresOuvrir === "function" ? [{ t: "🔦 Les ombres chinoises (le soir)", cl: "rf_v", f: () => { r_fermer(); ombresOuvrir(); } }] : [], voix);   // ombres.js (Codeur 175) : ombres de mains, 18 h à 21 h
}
function r_ouEst() {
  const dx = R_CENTRE.x - 0, dz = R_CENTRE.z - (-6);
  const ns = dz < -4 ? "au nord" : dz > 4 ? "au sud" : "", eo = dx < -4 ? "à l'ouest" : dx > 4 ? "à l'est" : "";
  return (ns && eo ? ns + "-" + eo.replace("à l'", "") : ns || eo || "près") + " de ta maison.";
}

// ---------- observer et photographier un visiteur ----------
function r_noterObservation(V, photo) {
  const d = r_donnees(); if (!d) return false;
  const nouveau = !d.vus[V.v.nom];
  d.vus[V.v.nom] = (d.vus[V.v.nom] || 0) + (photo ? 0 : 1) || 1;
  if (photo) d.photos[V.v.nom] = 1;
  if (nouveau) {
    r_sauf(() => noterVue(V.v.nom));
    r_sauf(() => ajouterAuJournal("Un visiteur est venu dans ton jardin refuge : " + V.v.nom + "."));
    r_sauf(() => evenementMission("refuge", { nom: V.v.nom }));
  }
  r_sauf(() => sauver());
  return nouveau;
}
function r_observer(V) {
  const nouveau = r_noterObservation(V, false);
  const texte = V.v.nom + " est venu(e) à ton " + V.E.a.nom.toLowerCase() + ". " + V.v.fait;
  r_fenetre(V.v.nom, "<p class='rf_p'>" + (nouveau ? "<b class='rf_ok'>Nouveau visiteur dans ton refuge !</b> " : "") + "Ce visiteur est venu à ton <b>" + esc(V.E.a.nom.toLowerCase()) + "</b>.</p><p class='rf_p'>" + esc(V.v.fait) + "</p><p class='rf_p rf_s'>Appuie sur " + esc(r_sauf(() => TOUCHES.k("photo")) || "P") + " pour le prendre en photo, doucement, sans l'effrayer.</p>",
    [{ t: "Voir l'aménagement", cl: "rf_v", f: () => r_ficheAmenagement(V.E, false) }, { t: "Mon refuge", cl: "rf_g", f: () => ouvrirRefuge() }], texte);
}
function refugePhoto() {
  if (!RF.pret || !r_enJeu()) return false;
  const p = r_sauf(() => joueur.position); if (!p) return false;
  const V = r_visiteurProche(p, 12);
  if (!V) return false;
  const premiere = !(r_donnees() || { photos: {} }).photos[V.v.nom];
  r_noterObservation(V, true);
  // le cadre : même note que les autres photos (le visiteur est au centre ?)
  let info = { n: V.v.nom, c: 0.7, t: 0.1, r: 0, m: 0, h: null, w: "", z: "le jardin refuge" };
  r_sauf(() => { info.h = Math.round(ambiance.heure * 10) / 10; });
  r_sauf(() => { info.w = ambiance.meteoActuelle() || ""; });
  r_sauf(() => {
    camera.updateMatrixWorld();
    const box = new THREE.Box3().setFromObject(V.objet), v = box.getCenter(new THREE.Vector3()).project(camera);
    if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) { info.c = 0; info.t = 0; return; }
    info.c = Math.round((1 - Math.min(1, Math.hypot(v.x, v.y) / 1.2)) * 100) / 100;
    const xs = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) xs.push(new THREE.Vector3(x, y, z).project(camera).x);
    info.t = Math.round(Math.min(1, (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / 2) * 100) / 100;
  });
  r_sauf(() => { if (typeof approchePhoto === "function") approchePhoto(info, V.base.x + (V.dec ? V.dec.x : 0), V.base.z + (V.dec ? V.dec.z : 0)); });   // approche.js : photo prise en douceur
  r_sauf(() => demanderPhoto({ nom: V.v.nom, element: (FICHE[V.v.nom] || {}).element || null, lieu: "Mon refuge", info }));
  r_sauf(() => evenementMission("photo", { nom: V.v.nom }));
  r_msg(premiere ? "Clic ! Première photo de " + V.v.nom + " dans ton refuge." : "Clic ! Encore une jolie photo de " + V.v.nom + ".", 3000);
  return true;
}

// ---------- l'invite « Appuie sur E » ----------
function refugeProche(p) {
  if (!RF.pret || !p) return null;
  const V = r_visiteurProche(p, 3.5);
  if (V) return { texte: "Appuie sur E pour observer " + V.v.nom + " · " + r_sauf(() => TOUCHES.k("photo")) + " : photographier", faire: () => r_observer(V) };
  // le panneau ou le piquet le plus proche ; une étape de métamorphose (cycle.js) plus proche que lui passe devant (Codeur 103)
  let cand = null, dc = 99;
  if (RF.panneau && Math.hypot(p.x - RF.panneau.x, p.z - RF.panneau.z) < 2.6) { cand = { texte: "Appuie sur E pour ouvrir « Mon refuge »" + (typeof ombresSoir === "function" && r_sauf(() => ombresSoir()) ? " (ce soir : les ombres chinoises)" : ""), faire: () => ouvrirRefuge() }; dc = Math.hypot(p.x - RF.panneau.x, p.z - RF.panneau.z); }
  else for (const E of RF.emp) {
    const d = Math.hypot(p.x - E.x, p.z - E.z);
    if (d < 2.8 && d < dc) { dc = d; cand = { texte: r_pose(E.a.id) ? "Appuie sur E pour lire la fiche : " + E.a.nom.toLowerCase() : "Appuie sur E pour aménager : " + E.a.nom.toLowerCase() + " (" + E.a.prix + " pièces)", faire: () => r_ficheAmenagement(E, false) }; }
  }
  if (typeof cycleProche === "function") { const c = r_sauf(() => cycleProche(p)); if (c && (!cand || (c.d != null && c.d < dc))) return c; }
  return cand;
}

// l'onglet « Refuge » du carnet : aménagements installés, visiteurs vus et photographiés, avec leurs faits vrais
function refugeHtml() {
  const d = r_donnees();
  let h = "<div id='rf_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌿 Mon jardin refuge</h3><button type='button' class='k_btn' onclick='refugeEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le jardin refuge apparaît quand une partie est lancée.</p></div>";
  const n = r_nbPose(), nv = r_nbVus(), nt = r_nbVisiteurs(), np = Object.keys(d.photos).length;
  h += "<p>Un coin de jardin où les animaux sauvages peuvent s'abriter, boire et manger. Il se trouve " + r_ouEst() + "</p>";
  h += "<p><b>" + pl(n, "aménagement installé", "aménagements installés") + " sur " + R_TOTAL + "</b> · <b>" + pl(nv, "visiteur observé", "visiteurs observés") + " sur " + nt + "</b> · " + pl(np, "photo", "photos") + "</p>";
  h += "<h3>Les aménagements</h3>";
  AMENAGEMENTS.forEach(a => {
    const pose = d.pose[a.id] != null;
    h += "<div style='display:flex;gap:10px;margin:6px 0;" + (pose ? "" : "opacity:.65") + "'><span aria-hidden='true' style='font-size:26px;flex:none'>" + a.icone + "</span><span><b>" + esc(a.nom) + "</b> : " + (pose ? "<b style='color:#2a6a1a'>installé</b>" : "pas encore installé (" + a.prix + " pièces)") + "<br><span style='font-size:14px'>" + esc(a.pourquoi) + "</span></span></div>";
  });
  h += "<h3>Les visiteurs</h3>";
  AMENAGEMENTS.forEach(a => a.visiteurs.forEach(v => {
    const vu = d.vus[v.nom];
    if (!vu) { h += "<div style='display:flex;gap:10px;margin:6px 0;opacity:.6'><span aria-hidden='true' style='font-size:22px;flex:none'>❔</span><span>Un visiteur à découvrir (" + esc(a.nom.toLowerCase()) + ")</span></div>"; return; }
    h += "<div style='display:flex;gap:10px;margin:6px 0'><span aria-hidden='true' style='font-size:22px;flex:none'>" + (d.photos[v.nom] ? "📷" : "👀") + "</span><span><b>" + esc(v.nom) + "</b> <span style='font-size:13px;opacity:.8'>(" + (d.photos[v.nom] ? "vu et photographié" : "vu") + ", à ton " + esc(a.nom.toLowerCase()) + ")</span><br><span style='font-size:14px'>" + esc(v.fait) + "</span></span></div>";
  }));
  if (RF.pret) h += "<p><button type='button' class='k_btn' onclick='refugeOuvrirDepuisCarnet()'>Ouvrir le panneau « Mon refuge »</button></p>";
  return h + "</div>";
}
function refugeEcouter() { r_sauf(() => { const el = document.getElementById("rf_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "refuge" }); }); }
function refugeOuvrirDepuisCarnet() {
  r_sauf(() => fermerCarnet());
  setTimeout(() => { if (r_enJeu()) ouvrirRefuge(); }, 0);
}

function etatRefuge() {
  const d = r_donnees() || { pose: {}, vus: {}, photos: {} };
  return { pret: RF.pret, centre: R_CENTRE, emp: RF.emp.map(E => ({ id: E.a.id, x: E.x, z: E.z })), poses: r_nbPose(), vus: Object.keys(d.vus), photos: Object.keys(d.photos), presents: RF.nPres, visibles: Object.keys(RF.visiteurs).filter(k => RF.visiteurs[k].vis), pos: Object.keys(RF.visiteurs).filter(k => RF.visiteurs[k].vis).map(k => ({ cle: k, x: RF.visiteurs[k].base.x, z: RF.visiteurs[k].base.z })), fenetre: !!fond };
}

window.fusionnerPetits = r_fusionner; window.construireRefuge = construireRefuge; window.majRefuge = majRefuge; window.refugeProche = refugeProche; window.refugePhoto = refugePhoto;
window.refugeHtml = refugeHtml; window.refugeEcouter = refugeEcouter; window.refugeOuvrirDepuisCarnet = refugeOuvrirDepuisCarnet; window.refugeVisiteurs = refugeVisiteurs;
window.ouvrirRefuge = ouvrirRefuge; window.etatRefuge = etatRefuge;
window.refugeDonnees = { AMENAGEMENTS: AMENAGEMENTS, R_CENTRE: R_CENTRE };
})();
