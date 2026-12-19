// grottes.js : quatre grottes à explorer avec une lampe de poche (voir A-FAIRE.md, HABITATS.md).
// Une entrée dans le monde (ouverture dans la roche + panneau), un petit niveau 3D loin de la carte (x >= 1000,
// construit seulement à la première entrée), une lampe (SpotLight) + une faible ambiance, un objet rare au fond.
//
// INTERFACE (globale ; les aides internes commencent par g_) :
//   initGrottes(scene, monde)            : pose les 4 entrées dans le monde (monde.hauteurSol, monde.ajouterObstacles).
//   majGrottes(dt, t, joueurPos, camera) : à appeler à chaque image ; dans une grotte : lampe suit la caméra, cristaux, eau.
//   entreeProche(joueurPos)              : null ou {texte, faire()} (entrer, sortir, ou ramasser l'objet rare).
//                                          faire() renvoie le même genre d'objet que entrerGrotte / sortirGrotte / {ramasse}.
//   entrerGrotte(nom) / sortirGrotte()   : renvoient {x, y, z, yaw, dansGrotte, grotte, brouillard:{couleur,pres,loin},
//                                          fond, masquerMonde} ; l'assemblage place le joueur en (x,y,z) (yaw = atan2(dx,dz),
//                                          comme monde.zones[i].yaw), cache ce qui est dehors (ciel, soleil, nuages) quand
//                                          masquerMonde est vrai et le remet quand il est faux. Le brouillard, le fond et les
//                                          lumières de la scène (soleil, lune...) sont déjà réglés / rétablis ici ;
//                                          ambiance.js ne doit plus changer le brouillard tant que dansUneGrotte() est vrai.
//   dansUneGrotte()                      : nom de la grotte ou null.
//   hauteurGrotte(x, z)                  : hauteur du sol (monde) dans la grotte (marcher dedans).
//   obstaclesGrotte()                    : [{x,z,r}] murs de la grotte courante (utiliser à la place de monde.obstacles).
//   pointsGrotte(element)                : [{x,y,z,grotte,element,niveaux:[a,b]}] points d'apparition (Pierre, Métal ; Eau marine).
//   nomsGrottes()                        : liste des noms ; grottes_entrees : positions des entrées (pour la carte).
//   lampe : {on, basculer(), regler(v)}  : la touche L appelle lampe.basculer().
// Objet rare : ramassé une fois, mémorisé dans partie.grottes.objets[id] et ajouté à partie.objets[id] (+1).
"use strict";

var lampe = { on: true, basculer() { this.on = !this.on; return this.on; }, regler(v) { this.on = !!v; return this.on; } };

const G_BASE_Y = -50;           // hauteur du sol des grottes (loin sous la carte)
const G_PAS = 1.6;
const G_PLAFOND = 6.8;
const G_ETAT = { scene: null, monde: null, grottes: [], dedans: null, lampe: null, ambiance: null, lumieresCachees: [], fondAvant: null, fogAvant: null, retour: null, entrees: [], pris: {} };

// ---------- les plans (coordonnées locales ; l'entrée est en z = +3, on s'enfonce vers -z) ----------
const G_PLANS = [
  { nom: "grotte de la montagne", zone: "rochers et montagne", element: "Pierre", decal: [30, -18, 0.67, 0.74], roche: 0x8f8a82, sol: 0x6f6a62,
    salles: [[0, -14, 7], [-14, -26, 8], [6, -40, 9], [14, -56, 10]], galeries: [[0, 3, 0, -12, 4], [0, -12, -12, -24, 3.6], [-12, -24, 4, -38, 3.6], [4, -38, 12, -52, 3.6]],
    riviere: [[-20, -23], [-14, -27], [-6, -31], [0, -35]], flaques: [[2, -12, 1.3], [-8, -22, 1], [16, -54, 1.5]],
    cristaux: 0x8fd3ff, objet: { id: "fossileAmmonite", nom: "Fossile d'ammonite", forme: "spirale", couleur: 0xd9c9a3, pos: [14, -57] }, vie: [[-14, -26], [6, -40], [0, -14]] },
  { nom: "grotte de la vieille mine", zone: "vieille mine", element: "Métal", decal: [0, 0, 0, 0, 5, 30], roche: 0x7d786f, sol: 0x5e5a53,
    salles: [[0, -13, 6], [-12, -24, 7], [-4, -40, 8], [10, -52, 9]], galeries: [[0, 3, 0, -10, 4], [0, -13, -12, -24, 3.4], [-12, -24, -4, -38, 3.4], [-4, -40, 10, -52, 3.4]],
    riviere: [[-17, -22], [-12, -26], [-6, -32], [-4, -38]], flaques: [[1, -10, 1.2], [-10, -20, 1], [8, -50, 1.4]],
    cristaux: 0xffc98a, objet: { id: "pepiteArgent", nom: "Pépite d'argent", forme: "pepite", couleur: 0xdfe6ee, pos: [10, -53] }, vie: [[-12, -24], [-4, -40], [0, -13]] },
  { nom: "grotte des falaises", zone: "falaises du vent", element: "Pierre", decal: [-22, -14, 0.7, -0.7], roche: 0xa09886, sol: 0x7a7466,
    salles: [[0, -12, 6], [10, -24, 7], [-2, -38, 8], [-12, -52, 9]], galeries: [[0, 3, 0, -9, 4], [0, -12, 10, -24, 3.4], [10, -24, -2, -38, 3.4], [-2, -38, -12, -52, 3.4]],
    riviere: [[4, -20], [10, -25], [4, -32], [-2, -36]], flaques: [[0, -9, 1.2], [13, -26, 1], [-12, -50, 1.5]],
    cristaux: 0xd6b6ff, objet: { id: "cristalDuVent", nom: "Cristal du vent", forme: "cristal", couleur: 0xbfe6ff, pos: [-12, -53] }, vie: [[10, -24], [-2, -38], [0, -12]] },
  { nom: "grotte marine", zone: "plage", element: "Eau", decal: [0, 0, 0, 0, 6, 30], roche: 0x77858a, sol: 0x5d6a6c,
    salles: [[0, -13, 7], [-10, -26, 8], [4, -41, 9], [-6, -56, 10]], galeries: [[0, 3, 0, -10, 4], [0, -13, -10, -26, 3.6], [-10, -26, 4, -41, 3.6], [4, -41, -6, -56, 3.6]],
    riviere: [[-4, -14], [-10, -26], [-2, -36], [4, -42], [-2, -50]], flaques: [[3, -10, 1.4], [-12, -22, 1.1], [-8, -55, 1.6], [3, -38, 1.3]],
    cristaux: 0x7fffe0, objet: { id: "perleProfonde", nom: "Perle des profondeurs", forme: "perle", couleur: 0xf4f0ff, pos: [-6, -57] }, vie: [[-10, -26], [4, -41], [0, -13], [-6, -56]] },
];
const G_NIVEAUX = { "Pierre": [7, 12], "Métal": [11, 18], "Eau": [6, 12] };

// ---------- petites aides ----------
function g_alea(graine) { let s = graine | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function g_lisse(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function g_dSeg(x, z, a, b, c, d) { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - a - vx * t, z - b - vz * t); }
// distance signée au vide praticable (négative = on peut marcher), en local
function g_dist(p, x, z) {
  let m = 1e9;
  for (const s of p.salles) m = Math.min(m, Math.hypot(x - s[0], z - s[1]) - s[2]);
  for (const g of p.galeries) m = Math.min(m, g_dSeg(x, z, g[0], g[1], g[2], g[3]) - g[4] / 2);
  return m;
}
function g_sauver() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }
function g_pris(id) {
  try { if (typeof partie !== "undefined" && partie && partie.grottes && partie.grottes.objets && partie.grottes.objets[id]) return true; } catch (e) { /* rien */ }
  return !!G_ETAT.pris[id];
}
function g_noter(id) {
  G_ETAT.pris[id] = true;
  try {
    if (typeof partie !== "undefined" && partie) {
      if (!partie.grottes || typeof partie.grottes !== "object") partie.grottes = {};
      if (!partie.grottes.objets) partie.grottes.objets = {};
      partie.grottes.objets[id] = true;
      if (!partie.objets || typeof partie.objets !== "object") partie.objets = {};
      partie.objets[id] = (partie.objets[id] || 0) + 1;
      g_sauver();
    }
  } catch (e) { /* rien */ }
}
function g_grotte(nom) { return G_ETAT.grottes.find(g => g.nom === nom) || null; }

// ---------- l'entrée dans le monde ----------
function g_placerEntree(g, monde) {
  const p = g.plan;
  let x, z, dx, dz;
  const zn = (monde.zones || []).find(q => q.nom === p.zone) || { centre: { x: 0, z: 0 }, rayon: 40 };
  const ddx = -zn.centre.x, ddz = 3 - zn.centre.z, dd = Math.hypot(ddx, ddz) || 1;
  dx = ddx / dd; dz = ddz / dd;                        // direction vers la maison : l'entrée regarde de ce côté
  if (p.zone === "plage") {                            // le rocher le plus proche de l'eau, côté est de la plage
    let meilleur = null;
    for (let px = 70; px <= 120; px += 5) for (let pz = 300; pz <= 362; pz += 2) {
      const h = monde.hauteurSol(px, pz);
      if (h > 0.7 && h < 3 && !monde.dansLEau(px, pz) && (!meilleur || pz > meilleur.z)) meilleur = { x: px, z: pz };
    }
    const m = meilleur || { x: 90, z: 330 };
    x = m.x; z = m.z; dx = 0; dz = -1;                  // regarde vers l'intérieur des terres
  } else if (p.zone === "vieille mine" || p.zone === "plage") {
    x = zn.centre.x + dx * 5 + dz * 30; z = zn.centre.z + dz * 5 - dx * 30;
  } else {
    x = zn.centre.x + dx * p.decal[0] + p.decal[2] * p.decal[1]; z = zn.centre.z + dz * p.decal[0] + p.decal[3] * p.decal[1];
  }
  // pas contre un décor déjà posé
  const pres = (a, b) => (monde.obstacles || []).some(o => Math.hypot(a - o.x, b - o.z) < (o.r || 1) + 5);
  for (let i = 0; i < 12 && pres(x, z); i++) { x += -dz * 4; z += dx * 4; }
  g.entree = { x, z, y: monde.hauteurSol(x, z), dx, dz, yaw: Math.atan2(dx, dz) };
}

function g_dessinerEntree(g, scene, monde) {
  const e = g.entree, p = g.plan, R = g_alea(p.nom.length * 977 + 13);
  const gr = new THREE.Group();
  gr.position.set(e.x, e.y, e.z); gr.rotation.y = e.yaw;
  const rocheMat = new THREE.MeshLambertMaterial({ color: p.roche, flatShading: true });
  const sombre = new THREE.MeshBasicMaterial({ color: 0x07090c, side: THREE.DoubleSide });
  const bloc = (x, y, z, sx, sy, sz, ry) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rocheMat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(R() * 0.5, ry || R() * 3, R() * 0.4); gr.add(m); return m;
  };
  const trou = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20, 0, Math.PI), sombre);   // demi-disque sombre
  trou.position.set(0, 0.05, 0.1); gr.add(trou);
  const bas = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), sombre); bas.rotation.x = -Math.PI / 2; bas.position.set(0, 0.04, -1.4); gr.add(bas);
  bloc(-2.5, 1.3, 0, 1.3, 2.0, 1.4); bloc(2.5, 1.3, 0.1, 1.3, 2.0, 1.4); bloc(0, 3.0, -0.2, 2.6, 1.1, 1.5);
  bloc(-1.7, 2.6, -0.1, 1.2, 1.2, 1.2); bloc(1.7, 2.6, -0.1, 1.2, 1.2, 1.2);
  bloc(-4.4, 0.9, -1.5, 2.0, 1.5, 2.2); bloc(4.4, 0.9, -1.5, 2.0, 1.5, 2.2); bloc(0, 2.4, -3, 4, 3, 3);
  bloc(-3.6, 0.4, 1.6, 0.8, 0.5, 0.7); bloc(3.4, 0.35, 1.8, 0.7, 0.45, 0.8);
  // le panneau
  const bois = new THREE.MeshLambertMaterial({ color: 0x8a5f36 }), planche = new THREE.MeshLambertMaterial({ color: 0xc89a5c });
  const poteau = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), bois); poteau.position.set(2.6, 0.75, 3); gr.add(poteau);
  const ecr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.1), planche); ecr.position.set(2.6, 1.55, 3); gr.add(ecr);
  const c = document.createElement("canvas"); c.width = 256; c.height = 96; const k = c.getContext("2d");
  k.fillStyle = "#c89a5c"; k.fillRect(0, 0, 256, 96); k.fillStyle = "#3b2514"; k.font = "bold 24px sans-serif"; k.textAlign = "center";
  k.fillText(tr("GROTTE"), 128, 38); k.font = "17px sans-serif"; k.fillText(tr("prends ta lampe !"), 128, 70);
  const tex = new THREE.CanvasTexture(c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), new THREE.MeshBasicMaterial({ map: tex })); face.position.set(2.6, 1.55, 3.06); gr.add(face);
  scene.add(gr); g.entreeMesh = gr;
  if (monde.ajouterObstacles) monde.ajouterObstacles([
    { x: e.x + Math.cos(e.yaw) * 2.6, z: e.z - Math.sin(e.yaw) * 2.6, r: 1.6 }, { x: e.x - Math.cos(e.yaw) * 2.6, z: e.z + Math.sin(e.yaw) * 2.6, r: 1.6 },
    { x: e.x - Math.sin(e.yaw) * 3, z: e.z - Math.cos(e.yaw) * 3, r: 3 }]);
}

// ---------- l'intérieur (construit à la première entrée) ----------
function g_hLocale(p, x, z) {   // relief du sol : plat, avec le lit de la rivière en creux
  let h = 0.12 * Math.sin(x * 0.7) * Math.cos(z * 0.6);
  if (p.riviere) { let d = 1e9; for (let i = 0; i < p.riviere.length - 1; i++) d = Math.min(d, g_dSeg(x, z, p.riviere[i][0], p.riviere[i][1], p.riviere[i + 1][0], p.riviere[i + 1][1])); h -= 0.38 * (1 - g_lisse(0.7, 2.0, d)); }
  for (const f of p.flaques) { const d = Math.hypot(x - f[0], z - f[1]); h -= 0.12 * (1 - g_lisse(f[2] * 0.4, f[2], d)); }
  return h;
}

function g_construire(g) {
  const p = g.plan, R = g_alea(g.index * 7919 + 5), grp = new THREE.Group();
  grp.position.set(g.ox, G_BASE_Y, g.oz); grp.visible = false; g.groupe = grp;
  const couleurRoche = new THREE.Color(p.roche), couleurSol = new THREE.Color(p.sol);
  // zone englobante
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const s of p.salles) { x0 = Math.min(x0, s[0] - s[2]); x1 = Math.max(x1, s[0] + s[2]); z0 = Math.min(z0, s[1] - s[2]); z1 = Math.max(z1, s[1] + s[2]); }
  x0 = Math.floor(x0 - 7); x1 = Math.ceil(x1 + 7); z0 = Math.floor(z0 - 7); z1 = Math.ceil(z1 + 8);
  g.boite = { x0, x1, z0, z1 };
  // sol : une grille avec le creux de la rivière
  const W = x1 - x0, H = z1 - z0, sg = new THREE.PlaneGeometry(W, H, W, H); sg.rotateX(-Math.PI / 2);
  const pos = sg.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i) + (x0 + x1) / 2, lz = pos.getZ(i) + (z0 + z1) / 2, h = g_hLocale(p, lx, lz);
    pos.setXYZ(i, lx, h, lz);
    const d = g_dist(p, lx, lz), mix = 0.75 + 0.25 * R(), sombre = d > 0 ? 0.55 : 1;
    col[i * 3] = couleurSol.r * mix * sombre * (1 + h * 0.8); col[i * 3 + 1] = couleurSol.g * mix * sombre * (1 + h * 0.8); col[i * 3 + 2] = couleurSol.b * mix * sombre * (1 + h * 0.8);
  }
  sg.setAttribute("color", new THREE.BufferAttribute(col, 3)); sg.computeVertexNormals();
  grp.add(new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ vertexColors: true })));
  // plafond
  const plafond = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ color: couleurRoche.clone().multiplyScalar(0.7), side: THREE.DoubleSide }));
  plafond.rotation.x = Math.PI / 2; plafond.position.set((x0 + x1) / 2, G_PLAFOND, (z0 + z1) / 2); grp.add(plafond);
  // murs : des colonnes de roche autour du vide ; chacune est aussi un obstacle
  const cellules = [];
  for (let x = x0 + G_PAS / 2; x < x1; x += G_PAS) for (let z = z0 + G_PAS / 2; z < z1; z += G_PAS) {
    const d = g_dist(p, x, z);
    if (d > 0 && d <= 2.1) cellules.push([x + (R() - 0.5) * 0.5, z + (R() - 0.5) * 0.5, d]);
  }
  const murs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), cellules.length * 2);
  const M = new THREE.Object3D(), C = new THREE.Color(); let n = 0; g.obstacles = [];
  for (const c of cellules) {
    if (c[2] <= 1.6) g.obstacles.push({ x: g.ox + c[0], z: g.oz + c[1], r: 1.0, grotte: true });
    const s = 1.1 + R() * 0.5;
    M.position.set(c[0], 1.4, c[1]); M.scale.set(s, 1.7 + R() * 0.5, s); M.rotation.set(R() * 0.3, R() * 6, R() * 0.3); M.updateMatrix();
    murs.setMatrixAt(n, M.matrix); C.copy(couleurRoche).multiplyScalar(0.75 + 0.35 * R()); murs.setColorAt(n++, C);
    M.position.set(c[0], 4.6, c[1]); M.scale.set(s * 1.2, 2.2 + R() * 0.5, s * 1.2); M.rotation.set(R() * 0.3, R() * 6, R() * 0.3); M.updateMatrix();
    murs.setMatrixAt(n, M.matrix); C.copy(couleurRoche).multiplyScalar(0.6 + 0.3 * R()); murs.setColorAt(n++, C);
  }
  murs.count = n; murs.instanceMatrix.needsUpdate = true; if (murs.instanceColor) murs.instanceColor.needsUpdate = true; grp.add(murs);
  // un point praticable au hasard
  const libre = (marge) => { for (let i = 0; i < 40; i++) { const s = p.salles[Math.floor(R() * p.salles.length)], a = R() * 6.283, r = Math.sqrt(R()) * (s[2] - marge); const x = s[0] + Math.cos(a) * r, z = s[1] + Math.sin(a) * r; if (g_dist(p, x, z) < -marge) return [x, z]; } return [p.salles[0][0], p.salles[0][1]]; };
  // stalactites (plafond) et stalagmites (sol)
  const cone = new THREE.ConeGeometry(0.28, 1, 6);
  const nb = 90, stal = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ flatShading: true }), nb), mites = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ flatShading: true }), 60);
  for (let i = 0; i < nb; i++) {
    const [x, z] = libre(0.8), h = 0.6 + R() * 1.6, w = 0.6 + R() * 0.9;
    M.position.set(x, G_PLAFOND - h / 2 + 0.05, z); M.scale.set(w, h, w); M.rotation.set(Math.PI, R() * 6, 0); M.updateMatrix();
    stal.setMatrixAt(i, M.matrix); C.copy(couleurRoche).multiplyScalar(0.9 + 0.2 * R()); stal.setColorAt(i, C);
  }
  for (let i = 0; i < 60; i++) {
    const [x, z] = libre(1.5), h = 0.4 + R() * 1.1, w = 0.6 + R() * 0.8;
    if (g_dist(p, x, z) > -1.5) { M.scale.set(0, 0, 0); } else { M.position.set(x, g_hLocale(p, x, z) + h / 2 - 0.05, z); M.scale.set(w, h, w); }
    M.rotation.set(0, R() * 6, 0); M.updateMatrix(); mites.setMatrixAt(i, M.matrix); C.copy(couleurRoche).multiplyScalar(1 + 0.2 * R()); mites.setColorAt(i, C);
  }
  grp.add(stal); grp.add(mites);
  // cristaux qui brillent un peu (matière sans lumière, couleurs douces) : surtout dans la dernière salle
  const facette = new THREE.OctahedronGeometry(0.5, 0); facette.scale(0.6, 1.7, 0.6);
  g.matCristal = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nc = 70, cri = new THREE.InstancedMesh(facette, g.matCristal, nc), base = new THREE.Color(p.cristaux), blanc = new THREE.Color(0xffffff), derniere = p.salles[p.salles.length - 1];
  for (let i = 0; i < nc; i++) {
    let x, z, h = 0.5 + R() * 0.9;
    if (i < 45) { const a = R() * 6.283, r = Math.sqrt(R()) * (derniere[2] - 1.2); x = derniere[0] + Math.cos(a) * r; z = derniere[1] + Math.sin(a) * r; if (g_dist(p, x, z) > -1) { x = derniere[0]; z = derniere[1] + 2; } h *= 1.4; }
    else [x, z] = libre(1.2);
    M.position.set(x, g_hLocale(p, x, z) + h * 0.45, z); M.scale.set(h, h, h); M.rotation.set((R() - 0.5) * 0.7, R() * 6, (R() - 0.5) * 0.7); M.updateMatrix();
    cri.setMatrixAt(i, M.matrix); C.copy(base).lerp(blanc, R() * 0.35).multiplyScalar(0.75 + 0.25 * R()); cri.setColorAt(i, C);
  }
  grp.add(cri);
  // la rivière souterraine et les flaques
  const eau = new THREE.MeshLambertMaterial({ color: 0x3a7fa8, emissive: 0x123a55, transparent: true, opacity: 0.78 });
  g.eau = [];
  if (p.riviere) {
    const pts = p.riviere, verts = [], idx = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      verts.push(pts[i][0] - tz * 1.3, 0, pts[i][1] + tx * 1.3, pts[i][0] + tz * 1.3, 0, pts[i][1] - tx * 1.3);
      if (i) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3)); gg.setIndex(idx); gg.computeVertexNormals();
    const r = new THREE.Mesh(gg, eau); r.position.y = -0.2; grp.add(r); g.eau.push(r);
  }
  for (const f of p.flaques) { const m = new THREE.Mesh(new THREE.CircleGeometry(f[2], 14), eau); m.rotation.x = -Math.PI / 2; m.position.set(f[0], g_hLocale(p, f[0], f[1]) + 0.08, f[1]); grp.add(m); }
  // l'ouverture : la lumière du jour au bout de la galerie d'entrée
  const jour = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), new THREE.MeshBasicMaterial({ color: 0xdff2ff, fog: false }));
  jour.position.set(0, 2.2, 5.6); jour.rotation.y = Math.PI; grp.add(jour); g.jour = jour;
  // l'objet rare, sur un petit socle
  const o = p.objet, ob = new THREE.Group(); ob.position.set(o.pos[0], g_hLocale(p, o.pos[0], o.pos[1]), o.pos[1]);
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.5, 8), new THREE.MeshLambertMaterial({ color: couleurRoche.clone().multiplyScalar(1.1) })); socle.position.y = 0.25; ob.add(socle);
  const matO = new THREE.MeshBasicMaterial({ color: o.couleur });
  let gm;
  if (o.forme === "spirale") gm = new THREE.TorusGeometry(0.28, 0.12, 8, 16); else if (o.forme === "pepite") gm = new THREE.IcosahedronGeometry(0.3, 0);
  else if (o.forme === "perle") gm = new THREE.SphereGeometry(0.28, 14, 10); else { gm = new THREE.OctahedronGeometry(0.3, 0); gm.scale(0.7, 1.6, 0.7); }
  g.objetMesh = new THREE.Mesh(gm, matO); g.objetMesh.position.y = 0.95; ob.add(g.objetMesh); ob.visible = !g_pris(o.id); g.objetGroupe = ob; grp.add(ob);
  g.objetPos = { x: g.ox + o.pos[0], z: g.oz + o.pos[1] };
  G_ETAT.scene.add(grp);
}

// ---------- initialisation ----------
function initGrottes(scene, monde) {
  G_ETAT.scene = scene; G_ETAT.monde = monde; G_ETAT.grottes = []; G_ETAT.entrees = [];
  G_PLANS.forEach((p, i) => {
    const g = { nom: p.nom, plan: p, index: i, ox: 1000 + i * 200, oz: 0, groupe: null, entree: null, obstacles: [] };
    g_placerEntree(g, monde); g_dessinerEntree(g, scene, monde);
    G_ETAT.grottes.push(g); G_ETAT.entrees.push({ nom: p.nom, x: g.entree.x, z: g.entree.z });
  });
  const L = new THREE.SpotLight(0xfff0d0, 2.4, 30, 0.5, 0.55, 1); L.target = new THREE.Object3D();
  G_ETAT.lampe = L; G_ETAT.ambiance = new THREE.AmbientLight(0x6a7a98, 0.85);
  G_ETAT.pret = true;
}
const grottes_entrees = { get liste() { return G_ETAT.entrees; } };
function nomsGrottes() { return G_PLANS.map(p => p.nom); }
function dansUneGrotte() { return G_ETAT.dedans ? G_ETAT.dedans.nom : null; }

// ---------- entrer et sortir ----------
function g_regler(dedans) {
  const sc = G_ETAT.scene;
  if (dedans) {
    G_ETAT.lumieresCachees = [];
    sc.traverse(o => { if (o.isLight && o !== G_ETAT.lampe && o !== G_ETAT.ambiance && o.visible) { o.visible = false; G_ETAT.lumieresCachees.push(o); } });
    G_ETAT.fondAvant = sc.background; G_ETAT.fogAvant = sc.fog;
    sc.background = new THREE.Color(0x0d1117); sc.fog = new THREE.Fog(0x0d1117, 6, 40);
    sc.add(G_ETAT.lampe); sc.add(G_ETAT.lampe.target); sc.add(G_ETAT.ambiance);
  } else {
    sc.remove(G_ETAT.lampe); sc.remove(G_ETAT.lampe.target); sc.remove(G_ETAT.ambiance);
    for (const o of G_ETAT.lumieresCachees) o.visible = true;
    G_ETAT.lumieresCachees = [];
    sc.background = G_ETAT.fondAvant === undefined ? null : G_ETAT.fondAvant; sc.fog = G_ETAT.fogAvant || null;
  }
}
function entrerGrotte(nom) {
  const g = g_grotte(nom || (G_ETAT.grottes[0] && G_ETAT.grottes[0].nom));
  if (!g || !G_ETAT.pret) return null;
  if (G_ETAT.dedans) return null;
  if (!g.groupe) g_construire(g);
  g.groupe.visible = true; G_ETAT.dedans = g;
  g_regler(true);
  const x = g.ox, z = g.oz + 1.5;
  return { x, y: G_BASE_Y + g_hLocale(g.plan, 0, 1.5), z, yaw: Math.atan2(0, -1), dansGrotte: g.nom, grotte: g.nom, masquerMonde: true,
    fond: 0x0d1117, brouillard: { couleur: 0x0d1117, pres: 6, loin: 40 } };
}
function sortirGrotte() {
  const g = G_ETAT.dedans; if (!g) return null;
  g.groupe.visible = false; G_ETAT.dedans = null;
  g_regler(false);
  const e = g.entree, d = 4.5;
  const x = e.x + e.dx * d, z = e.z + e.dz * d;
  return { x, y: G_ETAT.monde.hauteurSol(x, z), z, yaw: Math.atan2(e.dx, e.dz), dansGrotte: null, grotte: null, masquerMonde: false,
    fond: G_ETAT.fondAvant, brouillard: G_ETAT.fogAvant ? { couleur: G_ETAT.fogAvant.color.getHex(), pres: G_ETAT.fogAvant.near, loin: G_ETAT.fogAvant.far } : null };
}
function entreeProche(joueurPos) {
  if (!G_ETAT.pret || !joueurPos) return null;
  const g = G_ETAT.dedans;
  if (g) {
    const o = g.plan.objet;
    if (!g_pris(o.id) && Math.hypot(joueurPos.x - g.objetPos.x, joueurPos.z - g.objetPos.z) < 2.6)
      return { texte: "Appuie sur E pour ramasser : " + o.nom, faire() { return g_ramasser(g); } };
    if (Math.hypot(joueurPos.x - g.ox, joueurPos.z - (g.oz + 2.5)) < 3.2)
      return { texte: "Appuie sur E pour sortir de la grotte", faire() { return sortirGrotte(); } };
    return null;
  }
  for (const c of G_ETAT.grottes) {
    if (Math.hypot(joueurPos.x - c.entree.x, joueurPos.z - c.entree.z) < 4.2) return { texte: "Appuie sur E pour entrer dans la grotte", nom: c.nom, faire() { return entrerGrotte(c.nom); } };
  }
  return null;
}
function g_ramasser(g) {
  const o = g.plan.objet; if (g_pris(o.id)) return null;
  g_noter(o.id); g.objetGroupe.visible = false;
  return { ramasse: { id: o.id, nom: o.nom }, texte: "Tu as trouvé : " + o.nom + " !" };
}

// ---------- marcher dedans ----------
function g_courante(x) { if (G_ETAT.dedans) return G_ETAT.dedans; const i = Math.round((x - 1000) / 200); return G_ETAT.grottes[i] || null; }
function hauteurGrotte(x, z) {
  const g = g_courante(x); if (!g) return G_BASE_Y;
  return G_BASE_Y + g_hLocale(g.plan, x - g.ox, z - g.oz);
}
function obstaclesGrotte() { return G_ETAT.dedans ? G_ETAT.dedans.obstacles : []; }

// ---------- les créatures ----------
function pointsGrotte(element) {
  const res = [];
  for (const g of G_ETAT.grottes) {
    const ok = g.plan.element === element || (element === "Pierre" && g.plan.element === "Métal") || (element === "Métal" && g.plan.element === "Pierre");
    if (!ok) continue;
    // Pierre partout, Métal dans la mine et la montagne ; Eau seulement dans la grotte marine
    const elem = element;
    if (element === "Métal" && g.plan.nom === "grotte des falaises") continue;
    for (const v of g.plan.vie) for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + v[0], r = 1.5 + k * 1.1, x = v[0] + Math.cos(a) * r, z = v[1] + Math.sin(a) * r;
      if (g_dist(g.plan, x, z) > -1.2) continue;
      res.push({ x: g.ox + x, y: G_BASE_Y + g_hLocale(g.plan, x, z), z: g.oz + z, grotte: g.nom, element: elem, niveaux: G_NIVEAUX[elem] || [7, 12] });
    }
  }
  if (element === "Eau") return res.filter(p => p.grotte === "grotte marine");
  return res;
}

// ---------- chaque image ----------
function majGrottes(dt, t, joueurPos, camera) {
  const g = G_ETAT.dedans; if (!g || !camera) return;
  const L = G_ETAT.lampe;
  L.visible = !!lampe.on;
  camera.getWorldPosition(L.position);
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  L.target.position.copy(L.position).addScaledVector(dir, 10); L.target.updateMatrixWorld();
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.3);
  if (g.matCristal) g.matCristal.color.setRGB(pulse, pulse, pulse);
  for (const e of g.eau) e.position.y = -0.2 + 0.015 * Math.sin(t * 1.1);
  if (g.objetMesh && g.objetGroupe.visible) { g.objetMesh.rotation.y = t * 1.2; g.objetMesh.position.y = 0.95 + 0.07 * Math.sin(t * 2); }
}
