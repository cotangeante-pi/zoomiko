// fetes.js : LES FÊTES DU VILLAGE (A-FAIRE section 30, Codeur 114).
// Une petite fête par saison au village du pré, à la 4e journée de chaque saison du jeu (jour de la saison 3, de 7 h à 21 h ; les saisons durent 7 journées).
// Annoncée 3 jours avant par le panneau des fêtes (message en approchant du village, bandeau au-dessus du panneau). Pendant la fête : guirlandes de
// fanions, une table et quelques objets de saison (tout en 1 maillage), 4 villageois rassemblés ; tout est retiré quand la fête est finie ou quand on
// s'éloigne. Une petite activité vraie et simple par saison :
//   printemps : le troc de graines (on choisit un sachet de vraies graines d'arbres, on apprend d'où elle vient, elle va dans la pépinière) ;
//   été       : le concours du plus beau légume (on présente un légume de son potager, ou, sans récolte, on est du jury et on apprend quelle partie
//               de la plante on mange) ; tout le monde reçoit un ruban ;
//   automne   : la fête des feuilles (reconnaître 3 feuilles d'arbres sur dessin, une erreur ne coûte rien) ;
//   hiver     : la mangeoire (3 vraies graines, jamais de pain, ni sel, ni lait, ni chocolat) puis 3 oiseaux d'hiver à reconnaître.
// Une récompense par fête et par année (20 pièces, plus la graine au printemps), une ligne au journal, une page « Fêtes » dans le carnet.
// INTERFACE (globales, appelées avec « typeof » par jeu.js et carnet.js) :
//   construireFetes(scene, monde) ; majFetes(dt, t, joueurPos) ; fetesProche(p) -> null ou { texte, faire } ; ouvrirFetes() ; fetesHtml() ; fetesEssais() ; fetesNb(partie)
// DONNÉES : partie.fetes = { faites: { "année-saison": { jour, detail } }, nb, annonce: numéro du jour de la dernière annonce lue }. Les anciennes parties n'ont
//   rien : tout est créé et vérifié à la lecture. Rien n'est dessiné d'après la partie : l'état de la fête vient de ambiance.jour et ambiance.heure
//   (restaurés par la sauvegarde), donc rien à restaurer après un rechargement.
"use strict";
(function () {

const PIECES = 20, VOISIN = 5.6, H_DEBUT = 7, H_FIN = 21, JOUR_FETE = 3;
const SAISONS = ["printemps", "été", "automne", "hiver"];
const F = { pret: false, groupe: null, panneau: null, deco: null, spot: null, saisonDeco: null, derniere: 0, visible: false, sprite: null, spriteTxt: "", obsTable: null, obsPanneau: null };

// ---------- petits outils ----------
function f_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function f_sauf(g) { try { return g(); } catch (e) { return undefined; } }
function f_msg(t, ms) { f_sauf(() => messageTemporaire(t, ms || 5000)); }
function f_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function f_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function f_heure() { try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function f_jour() { try { return typeof ambiance.jour === "number" ? Math.floor(ambiance.jour) : 0; } catch (e) { return 0; } }
function f_melanger(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function f_pl(n, un, plus) { return n > 1 ? plus : un; }

// ---------- les 4 fêtes ----------
const FETES = {
  printemps: { id: "troc", nom: "Le troc de graines", court: "troc de graines", couleurs: [0xf6a6c8, 0xfff0a0, 0xa8e0a0, 0xb8d8f8], pot: "#c8507a",
    annonce: "des villageois échangent de vraies graines d'arbres : tu en repartiras avec une pour ta pépinière." },
  "été": { id: "concours", nom: "Le concours du plus beau légume", court: "concours du plus beau légume", couleurs: [0xe84a3a, 0xf6c030, 0x4aa850, 0xf08a30], pot: "#e0863a",
    annonce: "chacun présente un légume de son potager. Tout le monde sera félicité !" },
  automne: { id: "feuilles", nom: "La fête des récoltes et des feuilles", court: "fête des récoltes et des feuilles", couleurs: [0xd0602a, 0xe8a030, 0xb03a2a, 0x8a5a2a], pot: "#b8601e",
    annonce: "on reconnaît les feuilles des arbres et on admire les récoltes." },
  hiver: { id: "mangeoire", nom: "La mangeoire des oiseaux", court: "fabrication d'une mangeoire", couleurs: [0x6a9ad8, 0xf0f4fa, 0xd8484a, 0x8ac0e8], pot: "#4a78b0",
    annonce: "on fabrique une mangeoire avec de vraies graines, puis on observe les oiseaux d'hiver." },
};
const NOMS_VILLAGEOIS = ["Lou", "Sacha", "Noa", "Alix"];

// l'état du calendrier : quel jour de la saison, la fête est-elle annoncée ou en cours ?
function f_calendrier() {
  const j = f_jour(), jan = ((j % 28) + 28) % 28, si = Math.floor(jan / 7), js = jan % 7, h = f_heure();
  const saison = SAISONS[si], annee = Math.floor(j / 28), cle = annee + "-" + saison;
  const dans = js <= JOUR_FETE ? JOUR_FETE - js : 7 - js + JOUR_FETE;   // jours avant la prochaine fête
  const sn = SAISONS[(Math.floor((jan + dans) / 7)) % 4];
  const aujourdhui = js === JOUR_FETE;
  return { j, js, saison, annee, cle, h, aujourdhui, active: aujourdhui && h >= H_DEBUT && h < H_FIN, annonce: !aujourdhui && js < JOUR_FETE, dans, suivante: sn, nom: FETES[saison].nom };
}
function f_init(p) {
  p = p || f_partie(); if (!p) return null;
  let o = p.fetes;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.fetes = {};
  if (!o.faites || typeof o.faites !== "object" || Array.isArray(o.faites)) o.faites = {};
  for (const k of Object.keys(o.faites)) {
    const m = /^(-?\d{1,5})-(printemps|été|automne|hiver)$/.exec(k), v = o.faites[k];
    if (!m || !v || typeof v !== "object") { delete o.faites[k]; continue; }
    v.jour = isFinite(v.jour) ? Math.floor(v.jour) : 0; v.detail = typeof v.detail === "string" ? v.detail.slice(0, 240) : "";
  }
  o.nb = Object.keys(o.faites).length;
  o.annonce = isFinite(o.annonce) ? Math.floor(o.annonce) : -1;
  return o;
}
function fetesNb(p) { const o = f_init(p); return o ? o.nb : 0; }

// ---------- le décor ----------
let GE = {}, MA = {};
function f_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function f_geo(k, fn) { if (!GE[k]) { GE[k] = fn(); GE[k].userData.garder = true; } return GE[k]; }
function f_sol(x, z) { try { return F.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function f_libre(x, z) {
  try {
    const mo = F.monde;
    if (mo.dansLEau(x, z)) return false;
    for (const o of (mo.obstacles || [])) { const r = (o.r || 1) + ((o.r || 1) > 1.5 ? 6.4 : 4.6); if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return false; }
    const h = f_sol(x, z);
    return Math.abs(h - f_sol(x + 3.5, z)) < 0.5 && Math.abs(h - f_sol(x, z + 3.5)) < 0.5 && Math.abs(h - f_sol(x - 3.5, z)) < 0.5 && Math.abs(h - f_sol(x, z - 3.5)) < 0.5;
  } catch (e) { return false; }
}
function f_loin(x, z, l, d) { return l.every(q => q && Math.hypot(x - q.x, z - q.z) > d); }
function f_trouverLieu(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const evite = [{ x: -21, z: -6 }, { x: -19.4, z: -9.4 }];
  f_sauf(() => { const e = feucampEssais(); if (e && e.pos) evite.push(e.pos); });
  f_sauf(() => { const e = potagerEssais(); if (e && e.pos) evite.push(e.pos); });
  f_sauf(() => { const e = compostEssais(); if (e && e.pos) evite.push(e.pos); });
  for (let r = 12; r <= 34; r += 2) for (let k = 0; k < 20; k++) {
    const a = (k / 20) * 6.283 + 2.3, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
    if (f_loin(x, z, evite, 11) && f_libre(x, z)) return { x, z };
  }
  return { x: vil.x - 10, z: vil.z + 14 };
}
function f_fus(g) { f_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function f_box(g, c, w, h, d, x, y, z, ry) { const m = new THREE.Mesh(f_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), f_mat(c)); m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); return m; }
function f_cyl(g, c, r, h, x, y, z, seg) { const m = new THREE.Mesh(f_geo("c" + r + "," + h + "," + (seg || 6), () => new THREE.CylinderGeometry(r, r, h, seg || 6)), f_mat(c)); m.position.set(x, y, z); g.add(m); return m; }
function f_sph(g, c, r, x, y, z, sy) { const m = new THREE.Mesh(f_geo("s" + r, () => new THREE.SphereGeometry(r, 7, 5)), f_mat(c)); m.position.set(x, y, z); if (sy) m.scale.y = sy; g.add(m); return m; }
function f_cone(g, c, r, h, x, y, z) { const m = new THREE.Mesh(f_geo("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 6)), f_mat(c)); m.position.set(x, y + h / 2, z); g.add(m); return m; }
function f_fanion() {   // un petit triangle, vu des deux côtés
  return f_geo("fanion", () => {
    const p = [-0.17, 0, 0, 0.17, 0, 0, 0, -0.36, 0, 0.17, 0, 0, -0.17, 0, 0, 0, -0.36, 0], n = [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1];
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); return ge;
  });
}
function f_guirlande(g, ax, ay, az, bx, by, bz, couleurs, n) {
  for (let i = 1; i <= n; i++) {
    const s = i / (n + 1), x = ax + (bx - ax) * s, z = az + (bz - az) * s, y = ay + (by - ay) * s - 0.55 * Math.sin(Math.PI * s);
    const m = new THREE.Mesh(f_fanion(), f_mat(couleurs[i % couleurs.length])); m.position.set(x, y, z); m.rotation.y = Math.atan2(bx - ax, bz - az) + Math.PI / 2; g.add(m);
  }
  // la ficelle : de petits morceaux alignés (un cylindre fin entre les deux poteaux)
  const L = Math.hypot(bx - ax, bz - az), m = new THREE.Mesh(f_geo("ficelle", () => new THREE.BoxGeometry(1, 0.03, 0.03)), f_mat(0x6a5238));
  m.position.set((ax + bx) / 2, (ay + by) / 2 - 0.22, (az + bz) / 2); m.scale.x = L; m.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(m);
}
function f_objetsDeSaison(g, saison) {
  if (saison === "printemps") {
    for (let i = 0; i < 5; i++) f_box(g, i % 2 ? 0xe8d8b0 : 0xd8c498, 0.3, 0.38, 0.16, -0.8 + i * 0.4, 1.12, -0.1 + (i % 2) * 0.12, 0.2 * (i - 2));   // sachets de graines
    for (let i = 0; i < 3; i++) { const x = -1.6 + i * 1.6; f_cyl(g, 0xb0643a, 0.2, 0.3, x, 0.15, 1.5, 8); f_sph(g, [0xf48ab4, 0xfff070, 0xffffff][i], 0.17, x, 0.45, 1.5); f_sph(g, [0xf48ab4, 0xfff070, 0xffffff][i], 0.12, x + 0.18, 0.38, 1.55); }
  } else if (saison === "été") {
    f_box(g, 0x8a5a2a, 0.9, 0.3, 0.6, -0.9, 1.2, 0, 0.1); f_box(g, 0x8a5a2a, 0.8, 0.3, 0.55, 0.7, 1.2, 0.05, -0.1);
    for (let i = 0; i < 5; i++) f_sph(g, 0xd8342a, 0.14, -1.2 + i * 0.16, 1.45, -0.1 + (i % 2) * 0.15);   // tomates
    for (let i = 0; i < 3; i++) f_sph(g, 0x5aa83a, 0.17, 0.45 + i * 0.25, 1.46, 0.05);                      // salades
    f_sph(g, 0xe8801e, 0.3, 1.5, 1.25, 0.1, 0.8); f_sph(g, 0xe8801e, 0.22, -1.75, 0.22, 1.5, 0.8); f_sph(g, 0xf0c030, 0.18, 1.2, 0.2, 1.6, 0.8);   // courges
  } else if (saison === "automne") {
    [[0xd0602a, -1.7, 1.4], [0xe8a030, -1.2, 1.7], [0xb03a2a, -1.9, 1.9], [0xc8782a, -1.4, 2.0]].forEach(d => f_sph(g, d[0], 0.5, d[1], 0.15, d[2], 0.45));   // tas de feuilles
    for (let i = 0; i < 3; i++) { f_sph(g, 0xe8801e, 0.3 + i * 0.05, 1.5 + i * 0.5, 0.3, 1.5 + (i % 2) * 0.4, 0.8); f_cyl(g, 0x4a6a2a, 0.04, 0.12, 1.5 + i * 0.5, 0.62 + i * 0.03, 1.5 + (i % 2) * 0.4, 5); }
    f_sph(g, 0xe8801e, 0.28, -0.7, 1.4, 0, 0.8); f_sph(g, 0x8a5a2a, 0.14, 0.3, 1.2, 0.1); f_sph(g, 0xb87a3a, 0.13, 0.55, 1.2, -0.05); f_sph(g, 0xd8342a, 0.14, 0.9, 1.2, 0.1);   // récoltes sur la table
  } else {
    f_cyl(g, 0x6a4a2c, 0.06, 2.1, -2.3, 1.05, 1.6, 6);                                         // la mangeoire sur son poteau
    f_box(g, 0xb08850, 0.7, 0.38, 0.45, -2.3, 2.2, 1.6); f_box(g, 0x8a3a2a, 0.9, 0.06, 0.58, -2.3, 2.45, 1.6);
    for (let i = 0; i < 4; i++) f_sph(g, [0x2a2a2a, 0xe8d070, 0x9a6a3a, 0xe8d070][i], 0.06, -2.5 + i * 0.13, 2.05, 1.8);   // graines
    f_box(g, 0xd8e8f4, 0.8, 0.12, 0.5, 0.5, 1.12, 0.1);                                         // un peu de neige sur la table
    for (let i = 0; i < 3; i++) f_sph(g, [0xf6f6fa, 0xf6f6fa, 0xf6f6fa][i], 0.28 - i * 0.07, 1.8, 0.28 + i * 0.4 - i * 0.05, 1.4, 0.9);   // bonhomme de neige
  }
}
function f_construireDeco(saison) {
  const D = new THREE.Group(), c = FETES[saison].couleurs;
  // la table avec sa nappe, 4 poteaux et 4 guirlandes de fanions
  f_box(D, 0x8a6238, 2.8, 0.1, 1.0, 0, 1.0, 0); f_box(D, c[0], 2.9, 0.05, 1.1, 0, 1.06, 0); f_box(D, 0x6a4a2a, 0.12, 1.0, 0.12, -1.2, 0.5, 0.4); f_box(D, 0x6a4a2a, 0.12, 1.0, 0.12, 1.2, 0.5, 0.4);
  f_box(D, 0x6a4a2a, 0.12, 1.0, 0.12, -1.2, 0.5, -0.4); f_box(D, 0x6a4a2a, 0.12, 1.0, 0.12, 1.2, 0.5, -0.4);
  const P = [[-3.9, -3.2], [3.9, -3.2], [3.9, 3.2], [-3.9, 3.2]];
  P.forEach(q => f_cyl(D, 0x6a4a2c, 0.07, 3.2, q[0], 1.6, q[1], 6));
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; f_guirlande(D, a[0], 3.1, a[1], b[0], 3.1, b[1], c, 9); }
  f_objetsDeSaison(D, saison);
  f_fus(D);
  // les 4 villageois rassemblés autour de la table (en dehors, ils ne servent qu'à l'ambiance)
  const looks = [
    { peau: 0xe0a878, coiffure: "courte", cheveux: 0x5a3820, coiffe: "rien", coiffeCouleur: 0x8a5a30, tenue: 0x3a9a4a, bas: "pantalon", basCouleur: 0x2a3a6a },
    { peau: 0x8d5524, coiffure: "bouclee", cheveux: 0x2a2018, coiffe: "rien", coiffeCouleur: 0x8a5a30, tenue: 0xe8c040, bas: "jupe", basCouleur: 0x7a2a3a },
    { peau: 0xf2c9a0, coiffure: "nattes", cheveux: 0xc0502a, coiffe: "chapeau", coiffeCouleur: 0xd8443a, tenue: 0x3a6fd8, bas: "salopette", basCouleur: 0x6a4a2a },
    { peau: 0xc68642, coiffure: "longue", cheveux: 0x9a9aa0, coiffe: "casquette", coiffeCouleur: 0x3a9a4a, tenue: 0xe878a8, bas: "short", basCouleur: 0xd8c8a0 },
  ];
  const pos = [[-2.3, 1.3], [2.5, 1.2], [-1.2, -2.0], [1.6, -2.0]];
  looks.forEach((l, i) => {
    f_sauf(() => {
      const v = creerPersonnage(l), x = pos[i][0], z = pos[i][1];
      v.position.set(x, 0, z); v.rotation.y = Math.atan2(-x, -z); v.userData.villageois = NOMS_VILLAGEOIS[i]; D.add(v);
    });
  });
  return D;
}
function f_retirerDeco() {
  if (!F.deco) return;
  F.groupe.remove(F.deco);
  F.deco.traverse(o => { if (o.geometry && !(o.geometry.userData && o.geometry.userData.garder)) o.geometry.dispose(); });
  F.deco = null; F.saisonDeco = null;
  if (F.obsTable) { const L = F.monde.obstacles, k = L ? L.indexOf(F.obsTable) : -1; if (k >= 0) { L.splice(k, 1); f_sauf(() => reconstruireGrille()); } F.obsTable = null; }
}
function f_montrerDeco(saison) {
  if (F.deco && F.saisonDeco === saison) return;
  f_retirerDeco();
  F.deco = f_construireDeco(saison); F.saisonDeco = saison; F.groupe.add(F.deco);
  f_sauf(() => { F.obsTable = { x: F.spot.x, z: F.spot.z, r: 1.5, cam: 1.2 }; F.monde.obstacles.push(F.obsTable); reconstruireGrille(); });
}
// le panneau des fêtes : un poteau et une planche, toujours là ; un bandeau (texte dessiné) quand une fête est annoncée ou en cours
function f_panneau() {
  const g = new THREE.Group();
  f_box(g, 0x6a4a2c, 0.14, 1.9, 0.14, 0, 0.95, 0); f_box(g, 0xc8a26a, 1.3, 0.75, 0.08, 0, 1.75, 0); f_box(g, 0x8a6238, 1.4, 0.08, 0.12, 0, 2.17, 0); f_box(g, 0x8a6238, 1.4, 0.08, 0.12, 0, 1.33, 0);
  f_fus(g);
  return g;
}
function f_bandeau(texte) {
  if (F.spriteTxt === texte) return;
  F.spriteTxt = texte;
  if (!texte) { if (F.sprite) F.sprite.visible = false; return; }
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const x = c.getContext("2d"); x.fillStyle = "rgba(255,248,224,0.95)"; x.strokeStyle = "#8a5a2a"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(14, 4); x.lineTo(498, 4); x.quadraticCurveTo(508, 4, 508, 14); x.lineTo(508, 114); x.quadraticCurveTo(508, 124, 498, 124); x.lineTo(14, 124); x.quadraticCurveTo(4, 124, 4, 114); x.lineTo(4, 14); x.quadraticCurveTo(4, 4, 14, 4); x.fill(); x.stroke();
  x.fillStyle = "#3a2a14"; x.textAlign = "center"; x.textBaseline = "middle";
  const l = texte.split("\n"); x.font = "700 40px system-ui,sans-serif"; x.fillText(l[0], 256, l[1] ? 44 : 64, 480);
  if (l[1]) { x.font = "600 34px system-ui,sans-serif"; x.fillText(l[1], 256, 90, 480); }
  const tex = new THREE.CanvasTexture(c);
  if (!F.sprite) { F.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); F.sprite.scale.set(4.4, 1.1, 1); F.sprite.position.set(0, 3.2, 0); F.panneau.add(F.sprite); }
  else { if (F.sprite.material.map) F.sprite.material.map.dispose(); F.sprite.material.map = tex; F.sprite.material.needsUpdate = true; }
  F.sprite.visible = true;
}
function construireFetes(scene, monde) {
  if (F.pret) return;
  F.scene = scene; F.monde = monde;
  try {
    const lieu = f_trouverLieu(monde), y = f_sol(lieu.x, lieu.z);
    const g = new THREE.Group(); g.position.set(lieu.x, y, lieu.z); F.groupe = g;
    const pn = f_panneau(); pn.position.set(4.6, 0, 0.4); pn.rotation.y = -Math.PI / 2 + 0.25; g.add(pn); F.panneau = pn;
    pn.position.y = f_sol(lieu.x + 4.6, lieu.z + 0.4) - y;
    scene.add(g); F.spot = { x: lieu.x, z: lieu.z, y };
    F.obsPanneau = { x: lieu.x + 4.6, z: lieu.z + 0.4, r: 0.45, cam: 0.8 };
    f_sauf(() => { monde.obstacles.push(F.obsPanneau); reconstruireGrille(); });
    F.pret = true;
  } catch (err) { console.error(err); }
}
function f_texteBandeau(k) {
  if (k.active) return "Fête aujourd'hui !\n" + FETES[k.saison].court;
  if (k.aujourdhui) return "Fête aujourd'hui dès 7 h !\n" + FETES[k.saison].court;
  if (k.annonce) return "Fête dans " + (k.dans) + " jour" + (k.dans > 1 ? "s" : "") + "\n" + FETES[k.saison].court;
  return "";
}
function majFetes(dt, t, p) {
  if (!F.pret || !p) return;
  const n = performance.now();
  if (n - F.derniere < 500) return;
  F.derniere = n;
  const d = Math.hypot(p.x - F.spot.x, p.z - F.spot.z), k = f_calendrier();
  F.visible = d < 150 && !f_grotte();
  F.groupe.visible = F.visible;
  if (k.active && d < 110 && !f_grotte()) f_montrerDeco(k.saison); else if (F.deco) f_retirerDeco();
  f_bandeau(F.visible && (k.active || k.aujourdhui || k.annonce) ? f_texteBandeau(k) : "");
  // l'annonce : un message doux, une fois par jour, quand on arrive près du village
  if (d < 55 && !f_grotte() && etatLibre()) {
    const o = f_init();
    if (o && o.annonce !== k.j && (k.annonce || k.active)) {
      o.annonce = k.j;
      const nm = FETES[k.saison].nom;
      f_msg(k.active ? "C'est la fête au village ! " + nm + " : va voir la table, près des guirlandes." : "Au village : " + nm + " dans " + k.dans + " jour" + (k.dans > 1 ? "s" : "") + ".", 6500);
      f_sauf(() => sauver());
    }
  }
}
function etatLibre() { try { return etat === "pre"; } catch (e) { return true; } }
function fetesProche(p) {
  if (!F.pret || !p || !f_partie() || f_grotte()) return null;
  const d = Math.hypot(p.x - F.spot.x, p.z - F.spot.z);
  if (d > VOISIN) return null;
  const k = f_calendrier();
  if (k.active) return { d, texte: "Appuie sur E : la fête du village (" + FETES[k.saison].court + ")", faire: () => ouvrirFetes() };
  return { d, texte: "Appuie sur E : le panneau des fêtes du village", faire: () => ouvrirFetes() };
}

// ---------- les dessins : feuilles, graines, oiseaux ----------
function f_profil(w, couleur, veines) {
  const g = [], d = [];
  for (let i = 0; i <= 44; i++) { const s = i / 44, y = 92 - s * 82, h = Math.max(0.5, w(s) * 100); g.push([50 - h, y]); d.push([50 + h, y]); }
  const pts = g.concat(d.reverse()).map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
  return "<polygon points='" + pts + "' fill='" + couleur + "' stroke='#5a3a1a' stroke-width='2' stroke-linejoin='round'/>" + (veines ? "<path d='M50 94 L50 14' stroke='#5a3a1a' stroke-width='2' fill='none'/>" : "");
}
const saw = x => (x % 1);
const FEUILLES = [
  { id: "chene", nom: "le chêne", nom2: "Chêne", coul: "#b5742c",
    fait: "La feuille du chêne a des bords en vagues arrondies. Ses fruits sont les glands, que mangent les geais et les écureuils.",
    svg: c => f_profil(s => 0.3 * Math.sin(Math.PI * Math.pow(s, 0.8)) * (0.6 + 0.4 * Math.abs(Math.sin(3.5 * Math.PI * s))), c, true) },
  { id: "erable", nom: "l'érable", nom2: "Érable", coul: "#d6402a",
    fait: "La feuille de l'érable a des pointes, comme une étoile ou une main. Ses graines ont deux ailes et tournent comme de petits hélicoptères.",
    svg: c => { const p = []; for (let k = 0; k < 20; k++) { const a = -Math.PI / 2 + k * Math.PI / 10, r = k % 4 === 0 ? 44 : k % 2 === 0 ? 30 : 19; p.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r).toFixed(1)); }
      return "<polygon points='" + p.join(" ") + "' fill='" + c + "' stroke='#5a3a1a' stroke-width='2' stroke-linejoin='round'/><path d='M50 90 L50 50 M50 50 L22 28 M50 50 L78 28 M50 50 L50 8' stroke='#5a3a1a' stroke-width='2' fill='none'/>"; } },
  { id: "hetre", nom: "le hêtre", nom2: "Hêtre", coul: "#c9902c",
    fait: "La feuille du hêtre est ovale, avec un bord lisse un peu ondulé. Son fruit est la faîne, cachée dans une petite bogue hérissée.",
    svg: c => f_profil(s => 0.29 * Math.sin(Math.PI * Math.pow(s, 0.85)) + 0.012 * Math.sin(14 * Math.PI * s), c, true) },
  { id: "bouleau", nom: "le bouleau", nom2: "Bouleau", coul: "#e0c030",
    fait: "La feuille du bouleau est petite, en forme de triangle, avec de petites dents sur le bord. Son tronc est blanc et se détache en fines bandes.",
    svg: c => f_profil(s => 0.33 * Math.pow(1 - s, 0.85) * Math.pow(Math.sin(Math.min(1, s * 2.2) * Math.PI / 2), 0.7) + 0.025 * saw(s * 14) * (1 - s), c, true) },
  { id: "tilleul", nom: "le tilleul", nom2: "Tilleul", coul: "#d8c040",
    fait: "La feuille du tilleul a la forme d'un cœur. Ses fleurs, en été, attirent les abeilles qui en font du miel.",
    svg: c => { const p = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); p.push((50 + x * 2.4).toFixed(1) + "," + (48 - y * 2.4).toFixed(1)); }
      return "<polygon points='" + p.join(" ") + "' fill='" + c + "' stroke='#5a3a1a' stroke-width='2' stroke-linejoin='round'/><path d='M50 88 L50 12' stroke='#5a3a1a' stroke-width='2' fill='none'/>"; } },
  { id: "chataignier", nom: "le châtaignier", nom2: "Châtaignier", coul: "#b0922c",
    fait: "La feuille du châtaignier est longue et étroite, avec de grandes dents pointues. Son fruit, la châtaigne, est dans une bogue très piquante.",
    svg: c => f_profil(s => 0.16 * Math.sin(Math.PI * Math.pow(s, 0.9)) + 0.04 * saw(s * 13) * Math.sin(Math.PI * s), c, true) },
];
function f_svgFeuille(f, taille) { return "<svg width='" + taille + "' height='" + taille + "' viewBox='0 0 100 100' role='img' aria-label='Une feuille d&#39;arbre'><path d='M50 90 L50 99' stroke='#5a3a1a' stroke-width='3'/>" + f.svg(f.coul) + "</svg>"; }

const GRAINES = [
  { id: "chene", nom: "gland", art: "un gland", arbre: "le chêne", indice: "Une graine lisse et brune, un peu allongée, avec un petit chapeau rugueux.",
    origine: "C'est un gland, le fruit du chêne. Il tombe en automne. Le geai en cache beaucoup dans le sol pour l'hiver et en oublie : certains deviennent de nouveaux chênes.",
    svg: "<ellipse cx='50' cy='58' rx='17' ry='24' fill='#a2702a'/><path d='M30 42 Q50 20 70 42 Z' fill='#7a5a2a'/><path d='M50 22 L50 14' stroke='#5a3a1a' stroke-width='4'/>" },
  { id: "hetre", nom: "faîne", art: "une faîne", arbre: "le hêtre", indice: "Une petite graine brune à trois pans, comme une petite pyramide.",
    origine: "C'est une faîne, la graine du hêtre. Elle est cachée par deux dans une bogue hérissée qui s'ouvre en quatre. Les geais et les pinsons les adorent.",
    svg: "<path d='M50 24 L70 74 L30 74 Z' fill='#8a5a2a' stroke='#5a3a1a' stroke-width='3' stroke-linejoin='round'/><path d='M50 24 L50 74' stroke='#5a3a1a' stroke-width='2'/>" },
  { id: "noisetier", nom: "noisette", art: "une noisette", arbre: "le noisetier", indice: "Une graine ronde, brun clair, avec une petite pointe, dans sa coque dure.",
    origine: "C'est une noisette, le fruit du noisetier. L'écureuil en enterre, et celles qu'il oublie peuvent germer. Le noisetier fleurit dès la fin de l'hiver, avec de longs chatons jaunes.",
    svg: "<circle cx='50' cy='56' r='24' fill='#c8903a'/><path d='M28 44 Q50 22 72 44 Q50 36 28 44 Z' fill='#8a6a2a'/><circle cx='50' cy='82' r='3' fill='#5a3a1a'/>" },
  { id: "chataignier", nom: "châtaigne", art: "une châtaigne", arbre: "le châtaignier", indice: "Une graine brun foncé, brillante, un peu aplatie, qui sort d'une bogue piquante.",
    origine: "C'est une châtaigne, le fruit du châtaignier. Elle pousse dans une bogue couverte de piquants, qui s'ouvre en automne. Attention aux piquants : on la ramasse avec un adulte !",
    svg: "<path d='M26 62 Q28 28 50 26 Q72 28 74 62 Q50 80 26 62 Z' fill='#6a3a1a'/><path d='M38 36 Q50 28 62 36' stroke='#8a5a30' stroke-width='4' fill='none'/><path d='M30 78 L26 90 M42 82 L40 94 M58 82 L60 94 M70 78 L74 90' stroke='#5a8a30' stroke-width='3'/>" },
  { id: "erable", nom: "graine d'érable", art: "une graine d'érable", arbre: "l'érable", indice: "Une graine avec une longue aile fine, qui tourne en tombant.",
    origine: "C'est une graine d'érable, qu'on appelle samare. Elle a deux graines, chacune avec une aile : en tombant elle tourne comme un hélicoptère, et le vent l'emporte loin de l'arbre.",
    svg: "<ellipse cx='36' cy='62' rx='9' ry='11' fill='#b0803a'/><ellipse cx='64' cy='62' rx='9' ry='11' fill='#b0803a'/><path d='M36 52 Q18 28 30 12 Q44 24 40 52 Z' fill='#d8b878' stroke='#8a6a30' stroke-width='2'/><path d='M64 52 Q82 28 70 12 Q56 24 60 52 Z' fill='#d8b878' stroke='#8a6a30' stroke-width='2'/>" },
];
function f_svgGraine(g, taille) { return "<svg width='" + taille + "' height='" + taille + "' viewBox='0 0 100 100' role='img' aria-label='Une graine : " + f_esc(g.nom) + "'>" + g.svg + "</svg>"; }
const OISEAUX = [
  { id: "mesange", nom: "La mésange charbonnière", indice: "ventre jaune avec une bande noire au milieu, joues blanches", ventre: "#f2d030", tete: "#222", joue: "#fff", dos: "#6a8a6a", bec: "#222",
    fait: "Elle tient une graine entre ses pattes pour la casser avec son bec. En hiver, elle vient volontiers aux mangeoires." },
  { id: "rougegorge", nom: "Le rouge-gorge", indice: "la face et la poitrine orange, le dos brun", ventre: "#e8782a", tete: "#e8782a", joue: "#e8782a", dos: "#8a6a4a", bec: "#222",
    fait: "Il chante même en hiver, pour défendre son coin de jardin. Il aime fouiller la terre à la recherche de petits insectes." },
  { id: "pinson", nom: "Le pinson des arbres", indice: "la poitrine rosée, la tête gris-bleu et deux barres blanches sur l'aile", ventre: "#e8a890", tete: "#7a9ab0", joue: "#e8a890", dos: "#8a6a4a", bec: "#c8a8a0",
    fait: "Il picore des graines au sol, sous les arbres. Au printemps, le mâle chante un petit air qui descend, comme une cascade." },
];
function f_svgOiseau(o, taille) {
  return "<svg width='" + taille + "' height='" + taille + "' viewBox='0 0 100 100' role='img' aria-label='" + f_esc(o.nom) + "'><path d='M12 56 L34 52 L34 66 Z' fill='" + o.dos + "'/><ellipse cx='52' cy='60' rx='26' ry='19' fill='" + o.dos + "'/><ellipse cx='56' cy='66' rx='20' ry='13' fill='" + o.ventre + "'/>" +
    (o.id === "mesange" ? "<rect x='54' y='54' width='4' height='24' fill='#222'/>" : "") + (o.id === "pinson" ? "<path d='M44 54 L62 52 M44 60 L62 58' stroke='#fff' stroke-width='3'/>" : "") +
    "<circle cx='72' cy='40' r='14' fill='" + o.tete + "'/>" + (o.id === "mesange" ? "<ellipse cx='74' cy='46' rx='8' ry='5' fill='#fff'/>" : "") + "<circle cx='76' cy='37' r='2.6' fill='#111'/><path d='M85 40 L96 44 L85 47 Z' fill='" + o.bec + "'/><path d='M46 79 L44 90 M58 79 L60 90' stroke='#5a4a3a' stroke-width='3'/></svg>";
}

// ---------- la fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function f_css() {
  if (document.getElementById("fe_css")) return;
  const s = document.createElement("style"); s.id = "fe_css";
  s.textContent =
    "#fe_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,30,16,.62);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#fe_boite{background:#fffaf0;color:#2b2a1c;border-radius:16px;border:6px solid #d89a3a;padding:16px;width:100%;max-width:660px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.45)}" +
    "#fe_boite h2{margin:0 0 8px;text-align:center;color:#8a4a10}.fe_p{margin:6px 0;line-height:1.45}.fe_s{font-size:.88em;opacity:.8}.fe_img{text-align:center;margin:6px 0}" +
    ".fe_ok{color:#2a7a3a;font-weight:700}.fe_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.fe_cs{display:flex;flex-direction:column;gap:8px;margin-top:10px}" +
    ".fe_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e2b23a;color:#3a2c00;text-align:left}" +
    ".fe_cs .fe_b{background:#f3e8cc;color:#2b2a1c;border:2px solid #d8c490}.fe_cs .fe_b.fe_sel{background:#4aa86a;color:#fff;border-color:#2a7a3a}.fe_cs .fe_b.fe_non{background:#d8d2c8;color:#6a6458;text-decoration:line-through}" +
    ".fe_cs .fe_b.fe_bon{background:#4aa86a;color:#fff}.fe_b.fe_v{background:#3a8a5a;color:#fff;text-align:center}.fe_b.fe_g{background:#6a7a88;color:#fff;text-align:center}.fe_b:disabled{opacity:.55;cursor:default}.fe_b:focus{outline:3px solid #2a6ac8}" +
    ".fe_ligne{display:flex;gap:10px;align-items:center;margin:8px 0;padding:6px 0;border-top:1px dashed #d8c490}.fe_grille{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}" +
    "@media (max-width:560px){#fe_boite{padding:12px}}";
  document.head.appendChild(s);
}
function f_fermer() {
  if (fond) {
    window.removeEventListener("keydown", cleTouche, true);
    fond.remove(); fond = null; cleTouche = null;
    f_sauf(() => VOIX.arreter());
    try { etat = etatAvant; } catch (e) { /* rien */ }
  }
}
// titre, html : le texte ; o = { choix: [{ t, f, id }], boutons: [{ t, f, cl }], voix : texte lu, garder: ne pas relire }
function f_fenetre(titre, html, o) {
  o = o || {};
  f_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  f_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "fe_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "fe_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + f_esc(titre) + "</h2>" + html;
  const bc = [];
  if (o.choix && o.choix.length) {
    const cs = document.createElement("div"); cs.className = "fe_cs"; cs.setAttribute("role", "group"); b.appendChild(cs);
    o.choix.forEach((c, i) => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "fe_b"; bt.textContent = (i + 1) + ". " + c.t; bt.addEventListener("click", () => c.f(bt, bc, i)); cs.appendChild(bt); bc.push(bt); });
  }
  const nav = document.createElement("div"); nav.className = "fe_nav"; b.appendChild(nav);
  (o.boutons || []).forEach(x => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "fe_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id; bt.addEventListener("click", () => x.f(bt)); nav.appendChild(bt); });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => o.voix || b.innerText, "fe_b fe_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (o.voix) VOIX.lire(o.voix, { origine: "fetes" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "fe_b fe_g"; fer.id = "fe_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", f_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); f_fermer(); return; }
    if (bc.length && /^[1-9]$/.test(e.key) && bc[+e.key - 1] && !bc[+e.key - 1].disabled) { e.preventDefault(); e.stopPropagation(); bc[+e.key - 1].click(); return; }
    if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = nav.querySelector("button") && o.boutons && o.boutons.length ? nav.querySelector("button") : (bc[0] || fer); prem.focus();
  b.scrollTop = 0;
  return { boite: b, nav, choix: bc };
}
function f_ajout(html, voix) {   // ajoute un paragraphe de retour sous les choix (et le lit)
  const b = document.getElementById("fe_boite"); if (!b) return null;
  const r = document.createElement("div"); r.setAttribute("role", "status"); r.innerHTML = html;
  b.insertBefore(r, b.querySelector(".fe_nav")); r.scrollIntoView && r.scrollIntoView({ block: "nearest" });
  if (voix) f_sauf(() => { VOIX.arreter(); VOIX.lire(voix, { origine: "fetes" }); });
  return r;
}

// ---------- la récompense (une fois par fête et par année) ----------
function f_dejaFaite(k) { const o = f_init(); return !!(o && o.faites[k.cle]); }
function f_recompenser(k, detail, extra) {
  const o = f_init(); if (!o) return { nouveau: false, pieces: 0 };
  if (o.faites[k.cle]) return { nouveau: false, pieces: 0 };
  o.faites[k.cle] = { jour: k.j, detail: String(detail).slice(0, 240) }; o.nb = Object.keys(o.faites).length;
  const p = f_partie(); if (p) p.pieces = (p.pieces || 0) + PIECES;
  f_sauf(() => ajouterAuJournal("Fête du village (" + k.saison + ") : " + FETES[k.saison].court + ", +" + PIECES + " pièces. " + detail));
  f_sauf(() => sonEffet("niveau"));
  f_sauf(() => sauver());
  return { nouveau: true, pieces: PIECES };
}
function f_finTexte(r, deja) { return r.nouveau ? "Merci d'être là : le village te donne " + PIECES + " pièces pour la fête." : deja ? "Tu avais déjà reçu le cadeau de cette fête : cette fois, c'est juste pour le plaisir." : ""; }

// ---------- les fêtes ----------
function f_ouvrir(k) {
  k = k || f_calendrier();
  if (k.active) { f_accueil(k); return; }
  f_panneauFenetre(k);
}
function f_panneauFenetre(k) {
  const o = f_init(), ft = FETES[k.saison];
  let h = "<p class='fe_p'><b>Le panneau des fêtes</b> : une petite fête a lieu au village à chaque saison, à la 4e journée de la saison, de 7 h à 21 h.</p>";
  let voix = "Le panneau des fêtes. Une petite fête a lieu au village à chaque saison, à la quatrième journée de la saison.";
  if (k.aujourdhui) { const t = "Aujourd'hui : " + ft.nom + ". Les décorations arrivent dès " + H_DEBUT + " heures."; h += "<p class='fe_p fe_ok'>" + f_esc(t) + "</p>"; voix += " " + t; }
  else {
    const nom = FETES[k.suivante].nom, t = "Prochaine fête : " + nom + ", dans " + k.dans + " jour" + (k.dans > 1 ? "s" : "") + " (" + FETES[k.suivante].annonce + ")";
    h += "<p class='fe_p fe_ok'>" + f_esc(t) + "</p>"; voix += " " + t;
  }
  h += "<ul>" + SAISONS.map(s => "<li><b>" + f_esc(s.charAt(0).toUpperCase() + s.slice(1)) + " :</b> " + f_esc(FETES[s].nom) + "</li>").join("") + "</ul>";
  h += "<p class='fe_p fe_s'>Les fêtes déjà vécues sont dans le carnet, onglet « Fêtes » (" + (o ? o.nb : 0) + " jusqu'ici).</p>";
  f_fenetre("Les fêtes du village", h, { voix });
}
function f_accueil(k) {
  const ft = FETES[k.saison], deja = f_dejaFaite(k);
  const intro = { printemps: "Bienvenue au troc de graines ! Chacun a apporté de vraies graines d'arbres, dans de petits sachets. Tu peux en choisir un et le rapporter chez toi pour le planter dans un pot de ta pépinière.",
    "été": "Bienvenue au concours du plus beau légume ! Chacun présente un légume de son potager. Il n'y a pas de perdant : tout le monde reçoit un ruban.",
    automne: "Bienvenue à la fête des récoltes et des feuilles ! Autour de la table, des potirons, des noix et des feuilles de toutes les couleurs. Si on essayait de reconnaître les feuilles de trois arbres ?",
    hiver: "Bienvenue ! Aujourd'hui, on fabrique une mangeoire pour les oiseaux, avec de vraies graines. Puis on s'assoit sans bruit pour les regarder manger." }[k.saison];
  const noms = NOMS_VILLAGEOIS.join(", ");
  const html = "<p class='fe_p'><b>" + f_esc(noms.replace(/, ([^,]*)$/, " et $1")) + " :</b> " + f_esc(intro) + "</p>" + (deja ? "<p class='fe_p fe_s'>Tu as déjà fêté cette fête cette année : tu peux la refaire pour le plaisir, sans nouveau cadeau.</p>" : "");
  f_fenetre(ft.nom, html, { voix: intro, boutons: [{ t: "On y va !", cl: "fe_v", f: () => { ({ printemps: f_troc, "été": f_concours, automne: f_feuilles, hiver: f_mangeoire })[k.saison](k, deja); } }] });
}

// --- printemps : le troc de graines ---
function f_troc(k, deja) {
  const l = f_melanger(GRAINES).slice(0, 3);
  const html = "<p class='fe_p'>Trois sachets sont posés sur la table. Chaque graine vient d'un vrai arbre. Lequel choisis-tu ?</p><div class='fe_grille'>" + l.map(g => f_svgGraine(g, 78)).join("") + "</div><p class='fe_p fe_s'>Ne goûte jamais une graine ramassée dans la nature.</p>";
  f_fenetre("Le troc de graines", html, { voix: "Trois sachets sont posés sur la table. Chaque graine vient d'un vrai arbre. Lequel choisis-tu ? " + l.map((g, i) => (i + 1) + ". " + g.indice).join(" "),
    choix: l.map(g => ({ t: g.indice, f: () => f_troc2(k, deja, g) })) });
}
function f_troc2(k, deja, g) {
  const p = f_partie();
  let recu = "";
  if (p) {
    const d = (p.pepiniere && typeof p.pepiniere === "object" && !Array.isArray(p.pepiniere)) ? p.pepiniere : (p.pepiniere = {});
    if (!d.graines || typeof d.graines !== "object" || Array.isArray(d.graines)) d.graines = {};
    if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
    if (!deja && (d.graines[g.id] || 0) < 19) { d.graines[g.id] = (d.graines[g.id] || 0) + 1; recu = "Tu reçois " + g.art + " pour ta pépinière."; }
    else if (!deja) recu = "Tu as déjà beaucoup de ces graines : on t'offre juste le plaisir de les regarder.";
    else recu = "Tu as déjà reçu ta graine à cette fête : on la regarde ensemble, juste pour le plaisir.";
  }
  const r = f_recompenser(k, "Graine reçue : " + g.nom + " (" + g.arbre + ").");
  const conseil = "Pour la planter, va à la table aux pots, à l'ouest de ta maison. Au printemps, tout se réveille : c'est une bonne saison, et il faut arroser un peu chaque jour.";
  const html = "<div class='fe_img'>" + f_svgGraine(g, 90) + "</div><p class='fe_p fe_ok' role='status'>" + f_esc(recu) + "</p><p class='fe_p'>" + f_esc(g.origine) + "</p><p class='fe_p'>" + f_esc(conseil) + "</p><p class='fe_p'>" + f_esc(f_finTexte(r, deja)) + "</p>";
  f_fenetre("Une graine pour toi", html, { voix: recu + " " + g.origine + " " + conseil + " " + f_finTexte(r, deja) });
}

// --- été : le concours du plus beau légume ---
const LEGUMES = {
  radis: { nom: "radis", art: "ton radis", mention: "le plus rapide à pousser", fait: "On mange la racine du radis. Il est prêt en environ un mois : c'est l'un des légumes les plus rapides." },
  salade: { nom: "salade", art: "ta salade", mention: "la plus fraîche", fait: "Dans une salade, on mange les feuilles, pleines d'eau. Les limaces l'adorent aussi." },
  tomate: { nom: "tomate", art: "ta tomate", mention: "la plus rouge et la plus brillante", fait: "La tomate est le fruit de la plante, avec ses petites graines à l'intérieur. Elle rougit au soleil." },
  haricot: { nom: "haricot vert", art: "ton haricot vert", mention: "le plus long", fait: "On mange la gousse du haricot, avec les petites graines encore tendres. La plante grimpe en s'enroulant sur un tuteur." },
  potiron: { nom: "potiron", art: "ton potiron", mention: "le plus gros", fait: "Le potiron est un fruit, comme la courge : il pousse sur de longues tiges rampantes, avec de grandes fleurs jaunes que visitent les abeilles." },
};
const MENTIONS_VILLAGEOIS = [["Lou", "le plus rond"], ["Sacha", "le plus coloré"], ["Noa", "le plus drôle"], ["Alix", "le plus lisse"]];
function f_stockLegumes() {
  const p = f_partie(), r = p && p.potager && p.potager.recoltes;
  if (!r || typeof r !== "object") return [];
  return Object.keys(r).filter(id => LEGUMES[id] && r[id] > 0).map(id => ({ id, n: Math.floor(r[id]) }));
}
function f_concours(k, deja) {
  const stock = f_stockLegumes();
  const tab = "<ul>" + MENTIONS_VILLAGEOIS.map(m => "<li><b>" + m[0] + "</b> présente un légume : « " + f_esc(m[1]) + " ! »</li>").join("") + "</ul>";
  if (stock.length) {
    const html = "<p class='fe_p'>Les villageois ont posé leurs légumes sur la table.</p>" + tab + "<p class='fe_p'>Et toi, quel légume de ton potager présentes-tu ? (Tu ne le perds pas : on le regarde, puis tu le reprends.)</p>";
    f_fenetre("Le concours du plus beau légume", html, { voix: "Les villageois ont posé leurs légumes sur la table. Et toi, quel légume de ton potager présentes-tu ?",
      choix: stock.map(s => ({ t: LEGUMES[s.id].nom.charAt(0).toUpperCase() + LEGUMES[s.id].nom.slice(1) + " (" + s.n + ")", f: () => f_concoursFin(k, deja, s.id) })) });
  } else {
    const html = "<p class='fe_p'>" + (typeof potagerHtml === "function" ? "Tu n'as pas encore de légume récolté dans ton potager : cette fois, tu fais partie du jury ! " : "Tu n'as pas de potager : cette fois, tu fais partie du jury ! ") +
      "Les villageois présentent leurs légumes. Un petit jeu : quelle partie de la plante mange-t-on dans une tomate ?</p>" + tab;
    f_fenetre("Le concours du plus beau légume", html, { voix: "Tu fais partie du jury ! Quelle partie de la plante mange-t-on dans une tomate ?",
      choix: [["Le fruit", true], ["La racine", false], ["Les feuilles", false]].map(c => ({ t: c[0], f: (bt, bc) => {
        bc.forEach(x => { x.disabled = true; });
        bt.classList.add(c[1] ? "fe_bon" : "fe_non");
        f_ajout("<p class='fe_p " + (c[1] ? "fe_ok" : "") + "'>" + (c[1] ? "Bravo, c'est ça !" : "Pas tout à fait, ce n'est pas grave : c'est le fruit.") + "</p><p class='fe_p'>" + f_esc(LEGUMES.tomate.fait + " Le radis, lui, est une racine, et la salade, des feuilles.") + "</p>", (c[1] ? "Bravo ! " : "Pas tout à fait. ") + LEGUMES.tomate.fait);
        const nav = document.querySelector("#fe_boite .fe_nav"), bn = document.createElement("button"); bn.type = "button"; bn.className = "fe_b fe_v"; bn.textContent = "Remettre les rubans"; bn.addEventListener("click", () => f_concoursFin(k, deja, null)); nav.insertBefore(bn, nav.firstChild); bn.focus();
      } })) });
  }
}
function f_concoursFin(k, deja, id) {
  const L = id ? LEGUMES[id] : null;
  const r = f_recompenser(k, id ? "M" + L.art.slice(1) + " a reçu la mention « " + L.mention + " »." : "Membre du jury, j'ai appris quelle partie de la plante on mange.");
  let h = "<p class='fe_p'>Tout le monde reçoit un ruban :</p><ul>";
  const lignes = MENTIONS_VILLAGEOIS.map(m => m[0] + " : mention « " + m[1] + " »");
  if (id) lignes.push("Toi : mention « " + L.mention + " » pour " + L.art);
  h += lignes.map(l => "<li>" + f_esc(l) + "</li>").join("") + "</ul>";
  if (id) h += "<p class='fe_p'>" + f_esc(L.fait) + "</p>";
  h += "<p class='fe_p fe_ok'>Bravo à tous ! Un beau légume, c'est surtout un légume qu'on a vu pousser, jour après jour.</p><p class='fe_p'>" + f_esc(f_finTexte(r, deja)) + "</p><p class='fe_p fe_s'>Les légumes se lavent bien et se mangent avec un adulte.</p>";
  f_fenetre("Des rubans pour tout le monde", h, { voix: "Tout le monde reçoit un ruban. " + lignes.join(". ") + ". " + (id ? L.fait + " " : "") + "Bravo à tous ! " + f_finTexte(r, deja) });
}

// --- automne : les feuilles ---
function f_feuilles(k, deja) {
  const l = f_melanger(FEUILLES).slice(0, 3);
  f_feuille(k, deja, l, 0, 0);
}
function f_feuille(k, deja, l, i, bonnes) {
  const fe = l[i], autres = f_melanger(FEUILLES.filter(x => x.id !== fe.id)).slice(0, 2);
  const choix = f_melanger([fe].concat(autres));
  const html = "<p class='fe_p fe_s'>Feuille " + (i + 1) + " sur " + l.length + "</p><div class='fe_img'>" + f_svgFeuille(fe, 150) + "</div><p class='fe_p'>De quel arbre vient cette feuille d'automne ?</p>";
  f_fenetre("La fête des feuilles", html, { voix: "De quel arbre vient cette feuille d'automne ? " + choix.map((c, j) => (j + 1) + ". " + c.nom + ".").join(" "),
    choix: choix.map(c => ({ t: c.nom2, f: (bt, bc) => {
      bc.forEach(x => { x.disabled = true; });
      const bon = c.id === fe.id; if (bon) bt.classList.add("fe_bon"); else { bt.classList.add("fe_non"); bc.forEach((x, j) => { if (choix[j].id === fe.id) x.classList.add("fe_bon"); }); }
      f_sauf(() => sonEffet(bon ? "soin" : "menu"));
      f_ajout("<p class='fe_p " + (bon ? "fe_ok" : "") + "'>" + (bon ? "Bravo, c'est " + fe.nom + " !" : "Pas tout à fait, ce n'est pas grave : c'est " + fe.nom + ".") + "</p><p class='fe_p'>" + f_esc(fe.fait) + "</p>", (bon ? "Bravo ! " : "Pas tout à fait. C'est " + fe.nom + ". ") + fe.fait);
      const nav = document.querySelector("#fe_boite .fe_nav"), bn = document.createElement("button"); bn.type = "button"; bn.className = "fe_b fe_v"; const dern = i >= l.length - 1; bn.textContent = dern ? "Terminer" : "Feuille suivante";
      bn.addEventListener("click", () => { if (dern) f_feuillesFin(k, deja, bonnes + (bon ? 1 : 0), l.length); else f_feuille(k, deja, l, i + 1, bonnes + (bon ? 1 : 0)); }); nav.insertBefore(bn, nav.firstChild); bn.focus();
    } })) });
}
function f_feuillesFin(k, deja, bonnes, n) {
  const r = f_recompenser(k, "Feuilles reconnues : " + bonnes + " sur " + n + ".");
  const fait = "Pourquoi les feuilles changent-elles de couleur ? À l'automne, la couleur verte (la chlorophylle) disparaît, et on voit les jaunes et les oranges qui étaient déjà là. Les feuilles mortes font un bon abri pour les hérissons et les insectes, ou un bon compost.";
  const txt = "Tu as reconnu " + bonnes + " feuille" + (bonnes > 1 ? "s" : "") + " sur " + n + ".";
  f_fenetre("Bravo à tous !", "<p class='fe_p fe_ok'>" + f_esc(txt) + " Tout le monde est félicité pour cette belle fête.</p><p class='fe_p'>" + f_esc(fait) + "</p><p class='fe_p'>" + f_esc(f_finTexte(r, deja)) + "</p>", { voix: txt + " " + fait + " " + f_finTexte(r, deja) });
}

// --- hiver : la mangeoire ---
const INGREDIENTS = [
  { t: "Graines de tournesol (nature, sans sel)", bon: true, expl: "Oui : les mésanges et les pinsons les adorent, et elles donnent de l'énergie pour passer les nuits froides." },
  { t: "Millet", bon: true, expl: "Oui : ces petites graines jaunes plaisent aux petits oiseaux, comme les moineaux." },
  { t: "Noisettes concassées (nature)", bon: true, expl: "Oui : riches en graisses, elles aident les oiseaux à garder leur chaleur. Ni salées, ni grillées." },
  { t: "Pain", bon: false, expl: "Non : le pain gonfle dans le ventre des oiseaux et ne leur apporte presque rien de ce dont ils ont besoin." },
  { t: "Chips ou restes salés", bon: false, expl: "Non : le sel est dangereux pour les oiseaux, même en petite quantité." },
  { t: "Chocolat ou gâteau", bon: false, expl: "Non : le sucre et le chocolat font du mal aux oiseaux. Ce n'est pas leur nourriture." },
];
function f_mangeoire(k, deja) {
  const sel = new Set(); let ok = 0;
  const html = "<p class='fe_p'>On remplit la mangeoire avec 3 ingrédients. Touche un ingrédient pour le choisir ou pour savoir pourquoi il ne convient pas.</p><p class='fe_p fe_s' id='fe_cpt'>Choisis 3 vraies graines : 0 sur 3.</p>";
  const F2 = f_fenetre("Fabriquer la mangeoire", html, { voix: "On remplit la mangeoire avec trois ingrédients. Il y a des graines de tournesol, du millet, des noisettes concassées, du pain, des chips et du chocolat. Choisis trois vraies graines.",
    boutons: [{ t: "Fabriquer la mangeoire", cl: "fe_v", id: "fe_fabriquer", f: () => { if (ok === 3) f_oiseaux(k, deja); } }],
    choix: INGREDIENTS.map((ing, i) => ({ t: ing.t, f: (bt, bc) => {
      if (ing.bon) {
        if (sel.has(i)) { sel.delete(i); ok--; bt.classList.remove("fe_sel"); bt.setAttribute("aria-pressed", "false"); }
        else { sel.add(i); ok++; bt.classList.add("fe_sel"); bt.setAttribute("aria-pressed", "true"); f_ajout("<p class='fe_p fe_ok'>" + f_esc(ing.expl) + "</p>", ing.expl); }
      } else { bt.classList.add("fe_non"); f_ajout("<p class='fe_p'>" + f_esc(ing.expl) + "</p>", ing.expl); }
      const c = document.getElementById("fe_cpt"); if (c) c.textContent = "Choisis 3 vraies graines : " + ok + " sur 3.";
      const fb = document.getElementById("fe_fabriquer"); if (fb) fb.disabled = ok !== 3;
    } })) });
  const fb = F2.nav.querySelector("#fe_fabriquer"); if (fb) fb.disabled = true;
}
function f_oiseaux(k, deja) {
  const conseil = "Pour de vrai, avec un adulte : accroche la mangeoire hors de portée des chats, nettoie-la souvent, et mets aussi un peu d'eau propre. Donne à manger surtout quand il fait très froid.";
  const html = "<p class='fe_p fe_ok'>Ta mangeoire est prête, accrochée à une branche. On s'assoit sans bruit...</p><p class='fe_p'>Trois oiseaux viennent manger. Regarde-les bien :</p>" +
    OISEAUX.map(o => "<div class='fe_ligne'>" + f_svgOiseau(o, 70) + "<div><b>" + f_esc(o.nom) + "</b><br>" + f_esc("On le reconnaît à : " + o.indice + ". " + o.fait) + "</div></div>").join("") + "<p class='fe_p fe_s'>" + f_esc(conseil) + "</p>";
  f_fenetre("Les oiseaux de la mangeoire", html, { voix: "Ta mangeoire est prête. Trois oiseaux viennent manger. " + OISEAUX.map(o => o.nom + " : " + o.indice + ". " + o.fait).join(" ") + " " + conseil,
    boutons: [{ t: "Un petit jeu", cl: "fe_v", f: () => f_questionOiseau(k, deja) }] });
}
function f_questionOiseau(k, deja) {
  const o = OISEAUX[Math.floor(Math.random() * OISEAUX.length)], choix = f_melanger(OISEAUX);
  const html = "<p class='fe_p'>Quel oiseau a ceci : <b>" + f_esc(o.indice) + "</b> ?</p>";
  f_fenetre("Quel oiseau ?", html, { voix: "Quel oiseau a ceci : " + o.indice + " ? " + choix.map((c, i) => (i + 1) + ". " + c.nom + ".").join(" "),
    choix: choix.map(c => ({ t: c.nom, f: (bt, bc) => {
      bc.forEach(x => { x.disabled = true; });
      const bon = c.id === o.id; if (bon) bt.classList.add("fe_bon"); else { bt.classList.add("fe_non"); bc.forEach((x, j) => { if (choix[j].id === o.id) x.classList.add("fe_bon"); }); }
      f_sauf(() => sonEffet(bon ? "soin" : "menu"));
      f_ajout("<p class='fe_p " + (bon ? "fe_ok" : "") + "'>" + (bon ? "Bravo, c'est ça !" : "Pas tout à fait, ce n'est pas grave : c'est " + o.nom.charAt(0).toLowerCase() + o.nom.slice(1) + ".") + "</p>", bon ? "Bravo, c'est ça !" : "Pas tout à fait. C'est " + o.nom + ".");
      const nav = document.querySelector("#fe_boite .fe_nav"), bn = document.createElement("button"); bn.type = "button"; bn.className = "fe_b fe_v"; bn.textContent = "Terminer";
      bn.addEventListener("click", () => f_mangeoireFin(k, deja)); nav.insertBefore(bn, nav.firstChild); bn.focus();
    } })) });
}
function f_mangeoireFin(k, deja) {
  const r = f_recompenser(k, "Mangeoire fabriquée avec de vraies graines ; observé la mésange, le rouge-gorge et le pinson.");
  const t = "Bravo à tous ! Tu as fabriqué une mangeoire avec de vraies graines et observé trois oiseaux d'hiver.";
  f_fenetre("Bravo à tous !", "<p class='fe_p fe_ok'>" + f_esc(t) + "</p><p class='fe_p'>Les graines de tournesol, le millet et les noisettes : jamais de pain, de sel, de lait ni de chocolat.</p><p class='fe_p'>" + f_esc(f_finTexte(r, deja)) + "</p>", { voix: t + " Jamais de pain, de sel, de lait ni de chocolat. " + f_finTexte(r, deja) });
}

// ---------- l'onglet « Fêtes » du carnet ----------
function fetesHtml() {
  const o = f_init(), k = f_calendrier();
  let h = "<div id='fe_page' style='line-height:1.45'><h3 style='margin:0 0 6px'>🎉 Les fêtes du village</h3><p>Au village du pré, une petite fête a lieu à chaque saison, à la 4e journée de la saison, de 7 h à 21 h. Un panneau l'annonce 3 jours avant. Pour tout le monde, il n'y a que des félicitations.</p>";
  if (!o) return h + "<p>Les fêtes apparaissent quand une partie est lancée.</p></div>";
  h += "<p><b>" + (k.active ? "C'est la fête aujourd'hui : " + f_esc(FETES[k.saison].nom) + " !" : k.aujourdhui ? "Aujourd'hui, " + f_esc(FETES[k.saison].nom) + " (dès 7 h)." : "Prochaine fête : " + f_esc(FETES[k.suivante].nom) + ", dans " + k.dans + " jour" + (k.dans > 1 ? "s" : "") + ".") + "</b> Fêtes vécues : " + o.nb + ".</p>";
  const quoi = { printemps: "On choisit un sachet de vraies graines d'arbres, on apprend d'où elle vient, et on la plante dans la pépinière.", "été": "On présente un légume de son potager (ou on est du jury) ; chacun reçoit un ruban.",
    automne: "On reconnaît trois feuilles d'arbres et on apprend pourquoi elles changent de couleur.", hiver: "On fabrique une mangeoire avec de vraies graines (jamais de pain) et on reconnaît trois oiseaux d'hiver." };
  SAISONS.forEach(s => {
    const faites = Object.keys(o.faites).filter(c => c.slice(c.indexOf("-") + 1) === s).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #b8c48a'><b style='font-size:1.1em'>" + f_esc(FETES[s].nom) + "</b> <span style='opacity:.7'>(" + f_esc(s) + ")</span><br>" + f_esc(quoi[s]) + "<br>" +
      (faites.length ? faites.map(c => "<span>✔ <b>Année " + (parseInt(c, 10) + 1) + " :</b> " + f_esc(o.faites[c].detail || "fêtée") + "</span>").join("<br>") : "<span style='opacity:.7'>Pas encore fêtée.</span>") + "</div>";
  });
  return h + "</div>";
}
function ouvrirFetes() { if (F.pret && f_partie()) f_ouvrir(); }
function fetesEssais() {
  const o = f_partie() ? f_init() : null;
  return { pret: F.pret, spot: F.spot, calendrier: f_calendrier(), donnees: o, deco: !!F.deco, saisonDeco: F.saisonDeco, visible: F.visible, bandeau: F.spriteTxt, fenetre: !!fond, nbDeco: F.deco ? F.deco.children.length : 0, nbPanneau: F.panneau ? F.panneau.children.length : 0,
    obstacles: !!F.obsTable, lancer: (nom) => { const k = f_calendrier(); ({ troc: f_troc, concours: f_concours, feuilles: f_feuilles, mangeoire: f_mangeoire })[nom](k, f_dejaFaite(k)); } };
}

window.construireFetes = construireFetes; window.majFetes = majFetes; window.fetesProche = fetesProche; window.ouvrirFetes = ouvrirFetes;
window.fetesHtml = fetesHtml; window.fetesEssais = fetesEssais; window.fetesNb = fetesNb;
})();
