// exploration.js : carte, objets cachés, points de vue, passages secrets, vélo, barque, monture, oiseau guide.
// Fichier autonome (three global THREE). Toutes les aides internes commencent par x_.
//
// INTERFACE (à brancher dans jeu.js) :
//   initExploration(scene, monde)        une fois, après construireMonde et après la création de `partie`
//   majExploration(dt, t, joueurPos)     chaque image (joueurPos = joueur.position, un THREE.Vector3 ou {x,y,z})
//   ouvrirCarte()                        ouvre / ferme la grande carte (à mettre sur une touche, ex. M). Echap la ferme.
//   fermerCarte()
//   dessinerMiniCarte()                  force le redessin de la mini-carte (sinon elle se met à jour seule, en haut à droite)
//   vitesseDeplacement(mode)             multiplicateur de vitesse : marche 1, velo 1.8, barque 1.4, monture 1.6
//   peutAller(mode, x, z)                true si le mode peut aller là (barque : eau ; vélo : chemins/villages, pas trop pentu)
//   peutPorter(creature)                 true si la créature (de l'équipe) est grande (stade 2) et peut porter le joueur
//   peutGuider(creature)                 true si c'est un oiseau (il peut montrer le chemin)
//   objetProche(joueurPos)               null ou {texte, faire} (objet caché à ramasser tout près ; touche E)
// AUTRES AIDES :
//   changerMode(mode, creature?)         "marche" | "velo" | "barque" | "monture" ; false si impossible (pas possédé, pas de monture)
//   modeActuel()                         le mode courant (sauvé dans partie.vehicules.mode)
//   possedeVehicule("velo"|"barque")     donnerVehicule("velo"|"barque")  (sauve)
//   activerGuide(oui, creature?)         flèche vers le prochain objectif (oiseau de l'équipe) ; definirObjectif({x,z,nom}) ou null
//   definirCap(angle)                    sens du joueur pour la carte (sinon déduit du déplacement) ; angle = joueur.rotation.y
//   etatExploration()                    petit résumé pour les tests
// DONNÉES AJOUTÉES À partie (si absentes) : carte {l, d} (brouillard, basse résolution), objetsRamasses [ids],
//   pieces (nombre), objets {nom: nombre}, vehicules {velo, barque, mode}, pointsDeVue [ids des points de vue], secrets [ids].
//
// OBTENIR LES VÉHICULES (à brancher par l'assemblage) :
//   - vélo : au village du pré, mission « rapporte 3 fruits » (ou boutique : 30 pièces) -> donnerVehicule("velo")
//   - barque : au village du port, mission « montre-moi un Clapotin » (ou boutique : 50 pièces) -> donnerVehicule("barque")
//   Mode vélo : seulement sur les chemins et dans les villages, sol pas trop pentu. Barque : seulement sur l'eau profonde.
//   Le modèle 3D du vélo/barque suit le joueur ; pour la monture, le jeu garde le modèle de la créature (non géré ici).
"use strict";

// ---------- réglages ----------
const X_VITESSE = { marche: 1, velo: 1.8, barque: 1.4, monture: 1.6 };
let X_L = 50;                    // cases du brouillard (50 x 50, une case = 16 unités)
let X_PX = 200;                  // carte de base : 200 x 200 pixels (4 unités par pixel)
const X_RAYON_VUE = 3;             // cases découvertes autour du joueur
const X_ETAT = { init: false, monde: null, scene: null, pos: { x: 0, y: 0, z: 0 }, cap: 0, dernierCap: false, dirty: true, sauveT: 0, miniT: 0, grandeT: 0, ouverte: false };
let x_base = null, x_vue = null, x_brouillard = null, x_mini = null, x_grande = null, x_toast = null, x_tempsToast = 0;
let x_objets = [], x_secrets = [], x_vues = [], x_meshes = {}, x_groupeDecor = null, x_veh = null, x_fleche = null;
let x_mode = "marche", x_objectif = null, x_guide = false, x_chemins = [];

// ---------- petits outils ----------
function x_alea(graine) {
  let s = graine | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function x_partie() {
  if (typeof partie === "undefined" || !partie) return null;
  const p = partie;
  if (!p.carte || typeof p.carte.d !== "string" || p.carte.d.length !== X_L * X_L) p.carte = { l: X_L, d: "0".repeat(X_L * X_L) };
  if (!Array.isArray(p.objetsRamasses)) p.objetsRamasses = [];
  if (typeof p.pieces !== "number") p.pieces = 0;
  if (!p.objets) p.objets = {};
  if (!p.vehicules) p.vehicules = { velo: false, barque: false, mode: "marche" };
  if (!Array.isArray(p.pointsDeVue)) p.pointsDeVue = [];
  if (!Array.isArray(p.secrets)) p.secrets = [];
  return p;
}
function x_sauver() { if (typeof sauver === "function") { try { sauver(); } catch (e) { /* tant pis */ } } }
function x_message(texte) {
  if (typeof document === "undefined") return;
  if (!x_toast) {
    x_toast = document.createElement("div");
    x_toast.style.cssText = "position:fixed;left:50%;top:14%;transform:translateX(-50%);padding:8px 16px;background:rgba(30,40,60,.82);color:#fff;font:600 16px sans-serif;border-radius:14px;z-index:30;pointer-events:none;display:none;text-align:center";
    document.body.appendChild(x_toast);
  }
  x_toast.textContent = texte; x_toast.style.display = "block"; x_tempsToast = 3.2;
}
const x_sol = (x, z) => X_ETAT.monde.hauteurSol(x, z);
const x_profondeur = (x, z) => X_ETAT.monde.niveauEau(x, z) - X_ETAT.monde.hauteurSol(x, z);
function x_pente(x, z) {
  const m = X_ETAT.monde, d = 2;
  const gx = (m.hauteurSol(x + d, z) - m.hauteurSol(x - d, z)) / (2 * d), gz = (m.hauteurSol(x, z + d) - m.hauteurSol(x, z - d)) / (2 * d);
  return Math.hypot(gx, gz);
}
function x_zone(nom) { return X_ETAT.monde.zones.find(z => z.nom === nom); }

// chemins : même tracé que monde.js (maison -> entrée de chaque zone et chaque village, plus le petit pont)
function x_construireChemins(monde) {
  x_chemins = [];
  if (monde.profil && monde.profil.chemins) {   // Codeur 386 : monde « profil » : ses segments [x1, z1, x2, z2], ou "auto" (maison -> chaque village et chaque zone, comme monde-profil.js)
    if (Array.isArray(monde.profil.chemins)) { for (const c of monde.profil.chemins) x_chemins.push(c.slice(0, 4)); return; }
    const M = monde.maison || { x: 0, z: -2 };
    for (const v of monde.villages) x_chemins.push([M.x, M.z, v.x, v.z]);
    for (const z of monde.zones) if (z.dir) x_chemins.push([M.x, M.z, z.centre.x + z.dir.x * z.rayon * z.fin, z.centre.z + z.dir.z * z.rayon * z.fin]);
    return;
  }
  for (const z of monde.zones) {
    if (z.nom === "pré") continue;
    x_chemins.push([0, 3, z.centre.x + z.dir.x * z.rayon * z.fin, z.centre.z + z.dir.z * z.rayon * z.fin]);
  }
  for (const v of monde.villages) if (v.nom !== "village du pré") x_chemins.push([0, 3, v.x, v.z]);
  x_chemins.push([-57, 270, -9, 270]);
}
function x_distChemin(x, z) {
  let m = 1e9;
  for (const c of x_chemins) {
    const vx = c[2] - c[0], vz = c[3] - c[1], t = Math.max(0, Math.min(1, ((x - c[0]) * vx + (z - c[1]) * vz) / (vx * vx + vz * vz)));
    const d = Math.hypot(x - c[0] - vx * t, z - c[1] - vz * t);
    if (d < m) m = d;
  }
  return m;
}
function x_dansVillage(x, z, marge) { return X_ETAT.monde.villages.some(v => Math.hypot(x - v.x, z - v.z) < v.rayon + (marge || 0)); }

// ---------- déplacements : vitesse, où aller, monture ----------
function vitesseDeplacement(mode) { return X_VITESSE[mode] || 1; }
function peutAller(mode, x, z) {
  const m = X_ETAT.monde; if (!m) return true;
  const t = m.taille || 400;
  if (Math.abs(x) > t || Math.abs(z) > t) return false;
  const prof = x_profondeur(x, z);
  if (mode === "barque") return prof > 0.3;                       // seulement sur l'eau (pas dans le sable mouillé)
  if (mode === "velo") {
    if (prof > -0.05) return false;                               // jamais dans l'eau
    if (!(x_distChemin(x, z) < 5 || x_dansVillage(x, z, 0))) return false;   // chemins et villages seulement
    return x_pente(x, z) < 0.5;                                   // pas trop pentu
  }
  return prof < 1.0;                                              // à pied ou à dos de monture : pas dans l'eau profonde
}
const X_GRAND = /grand|ours|élan|bison|cheval|cerf|sanglier|buffle|taureau|lion|loup|tigre|rhinocéros|chameau|lama|yack|mammouth|panda/i;
const X_PAS_MONTURE = /oiseau|papillon|criquet|poisson|hippocampe|méduse|crabe|escargot|varan|caméléon|koala|hérisson|wombat|paresseux|grenouille|lézard|insecte|abeille|libellule/i;
function x_info(creature) {
  const nom = creature && creature.nom;
  const f = (typeof FICHE !== "undefined" && FICHE[nom]) || null;
  const e = (typeof ESPECES !== "undefined" && ESPECES[nom]) || null;
  return { f, forme: e ? e[0] : null, stade: f ? f.stade : 0, app: f ? f.apparence || "" : "" };
}
function peutPorter(creature) {
  if (!creature) return false;
  const i = x_info(creature);
  if (i.stade < 2) return false;
  if (i.forme && i.forme !== "quadrupede") return false;
  if (X_PAS_MONTURE.test(i.app) && !/ours|élan|bison|cerf|sanglier/i.test(i.app)) return false;
  return X_GRAND.test(i.app);
}
function peutGuider(creature) {
  if (!creature) return false;
  const i = x_info(creature);
  return i.forme === "oiseau" || /oiseau|hibou|chouette|aigle|faucon|corbeau/i.test(i.app);
}
function x_premierDe(test) { const p = x_partie(); return p && p.equipe ? p.equipe.find(c => c.pv > 0 && test(c)) || p.equipe.find(test) || null : null; }

function possedeVehicule(v) { const p = x_partie(); return !!(p && p.vehicules[v]); }
function donnerVehicule(v) {
  const p = x_partie(); if (!p || (v !== "velo" && v !== "barque")) return false;
  p.vehicules[v] = true; x_sauver();
  x_message(v === "velo" ? "Tu as reçu un vélo !" : "Tu as reçu une barque !"); return true;
}
function changerMode(mode, creature) {
  const p = x_partie();
  if (mode === "marche") x_mode = "marche";
  else if (mode === "velo" || mode === "barque") { if (!p || !p.vehicules[mode]) return false; x_mode = mode; }
  else if (mode === "monture") { if (!(creature ? peutPorter(creature) : x_premierDe(peutPorter))) return false; x_mode = "monture"; }
  else return false;
  if (p) { p.vehicules.mode = x_mode; x_sauver(); }
  x_majVehicule(); return true;
}
function modeActuel() { return x_mode; }
function activerGuide(oui, creature) {
  if (oui && !(creature ? peutGuider(creature) : x_premierDe(peutGuider))) { x_guide = false; return false; }
  x_guide = !!oui; if (x_fleche) x_fleche.visible = x_guide; return x_guide;
}
function definirObjectif(o) { x_objectif = o || null; }
function definirCap(a) { X_ETAT.cap = a; X_ETAT.dernierCap = true; }

// ---------- la carte : dessin de base (une seule fois) ----------
function x_couleurZone(nom) {
  const z = x_zone(nom); const c = z && z.col ? z.col : new THREE.Color(0x7cc05a);
  return [c.r * 255, c.g * 255, c.b * 255];
}
function x_dessinerBase() {
  const m = X_ETAT.monde, N = X_PX, T = m.taille, u = (2 * T) / N;
  const cv = document.createElement("canvas"); cv.width = cv.height = N;
  const g = cv.getContext("2d"), img = g.createImageData(N, N), cz = {};
  for (const z of m.zones) cz[z.nom] = x_couleurZone(z.nom);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -T + (i + 0.5) * u, z = -T + (j + 0.5) * u, k = (j * N + i) * 4;
    let c = cz[m.zoneA(x, z)] || [120, 180, 90];
    const h = m.hauteurSol(x, z), niv = m.niveauEau(x, z);
    if (h < niv - 0.03) {                                  // eau : plus foncée quand elle est profonde
      const d = Math.min(1, (niv - h) / 3);
      c = [70 - 40 * d, 140 - 50 * d, 210 - 40 * d];
    } else {
      const h2 = m.hauteurSol(x + u, z + u);
      const l = Math.max(0.65, Math.min(1.35, 1 + (h - h2) * 0.09 + Math.max(0, h - 4) * 0.012));   // relief en teintes
      c = [c[0] * l, c[1] * l, c[2] * l];
    }
    img.data[k] = Math.min(255, c[0]); img.data[k + 1] = Math.min(255, c[1]); img.data[k + 2] = Math.min(255, c[2]); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const px = v => (v + T) / u;
  g.strokeStyle = "rgba(150,110,60,.95)"; g.lineWidth = 1.2;       // chemins
  for (const c of x_chemins) { g.beginPath(); g.moveTo(px(c[0]), px(c[1])); g.lineTo(px(c[2]), px(c[3])); g.stroke(); }
  for (const v of m.villages) { g.fillStyle = "#b8452f"; g.fillRect(px(v.x) - 2.5, px(v.z) - 2.5, 5, 5); g.strokeStyle = "#fff"; g.lineWidth = 0.8; g.strokeRect(px(v.x) - 2.5, px(v.z) - 2.5, 5, 5); }
  return cv;
}

// ---------- le brouillard ----------
function x_case(x, z) { const T = X_ETAT.monde.taille, s = (2 * T) / X_L; return [Math.floor((x + T) / s), Math.floor((z + T) / s)]; }
function x_connue(x, z) {
  const p = x_partie(); if (!p) return true;
  const [i, j] = x_case(x, z); if (i < 0 || j < 0 || i >= X_L || j >= X_L) return false;
  return p.carte.d.charCodeAt(j * X_L + i) === 49;
}
function x_decouvrir(x, z, r) {   // r en cases ; retourne le nombre de nouvelles cases
  const p = x_partie(); if (!p) return 0;
  const [ci, cj] = x_case(x, z); let n = 0, arr = null;
  for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
    if (i < 0 || j < 0 || i >= X_L || j >= X_L) continue;
    if ((i - ci) * (i - ci) + (j - cj) * (j - cj) > r * r + 0.5) continue;
    const k = j * X_L + i;
    if (p.carte.d.charCodeAt(k) !== 49) { if (!arr) arr = p.carte.d.split(""); if (arr[k] !== "1") { arr[k] = "1"; n++; } }
  }
  if (n) { p.carte.d = arr.join(""); X_ETAT.dirty = true; }
  return n;
}
function x_majVue() {   // carte de base + brouillard (redessinée seulement quand le brouillard change)
  const p = x_partie(); if (!x_base) return;
  if (!x_vue) { x_vue = document.createElement("canvas"); x_vue.width = x_vue.height = X_PX; x_brouillard = document.createElement("canvas"); x_brouillard.width = x_brouillard.height = X_L; }
  const fg = x_brouillard.getContext("2d"), img = fg.createImageData(X_L, X_L);
  for (let k = 0; k < X_L * X_L; k++) {
    const inconnu = !p || p.carte.d.charCodeAt(k) !== 49;
    img.data[k * 4] = 38; img.data[k * 4 + 1] = 44; img.data[k * 4 + 2] = 58; img.data[k * 4 + 3] = inconnu ? 245 : 0;
  }
  fg.putImageData(img, 0, 0);
  const g = x_vue.getContext("2d");
  g.imageSmoothingEnabled = true;
  g.drawImage(x_base, 0, 0);
  g.drawImage(x_brouillard, 0, 0, X_PX, X_PX);   // l'agrandissement adoucit les bords
  X_ETAT.dirty = false;
}
function x_versCarte(x, z, taille) { const T = X_ETAT.monde.taille; return [(x + T) / (2 * T) * taille, (z + T) / (2 * T) * taille]; }
function x_fleche2d(g, cx, cy, s, cap) {
  g.save(); g.translate(cx, cy); g.rotate(Math.PI - cap);   // cap 0 = vers le sud (z+) = bas de la carte
  g.beginPath(); g.moveTo(0, -s * 1.3); g.lineTo(s, s); g.lineTo(0, s * 0.5); g.lineTo(-s, s); g.closePath();
  g.fillStyle = "#ffdc3a"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#222"; g.stroke(); g.restore();
}

// ---------- mini-carte et grande carte ----------
function x_creerEcrans() {
  if (typeof document === "undefined") return;
  x_mini = document.createElement("canvas"); x_mini.width = x_mini.height = 128;
  x_mini.style.cssText = "position:fixed;top:64px;right:8px;width:128px;height:128px;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:15;pointer-events:none;background:#263040";
  document.body.appendChild(x_mini);
  const fond = document.createElement("div");
  fond.style.cssText = "position:fixed;inset:0;background:rgba(10,15,25,.7);z-index:25;display:none;align-items:center;justify-content:center";
  x_grande = document.createElement("canvas"); x_grande.width = x_grande.height = 560;
  x_grande.style.cssText = "max-width:94vmin;max-height:94vmin;border:4px solid #f4ead0;border-radius:10px;background:#263040";
  fond.appendChild(x_grande); fond.onclick = () => { if (performance.now() - (X_ETAT.tOuv || 0) < 600) return; fermerCarte(); }; x_grande.fond = fond;   // Codeur 139 : le « clic » qui suit l'appui sur le bouton tactile M tombait sur la carte et la refermait aussitôt
  document.body.appendChild(fond);
  window.addEventListener("keydown", e => { if (X_ETAT.ouverte && e.key === "Escape") fermerCarte(); });
}
function dessinerMiniCarte() {
  if (!x_mini || !X_ETAT.init) return;
  if (X_ETAT.dirty) x_majVue();
  const g = x_mini.getContext("2d"), W = 128, T = X_ETAT.monde.taille, u = (2 * T) / X_PX, demi = 100 / u;   // fenêtre de 200 unités
  const [cx, cy] = [(X_ETAT.pos.x + T) / u, (X_ETAT.pos.z + T) / u];
  g.fillStyle = "#263040"; g.fillRect(0, 0, W, W);
  g.imageSmoothingEnabled = true;
  // on découpe à la main pour que le hors-carte reste uni
  const sx = Math.max(0, cx - demi), sy = Math.max(0, cy - demi), ex = Math.min(X_PX, cx + demi), ey = Math.min(X_PX, cy + demi);
  if (ex > sx && ey > sy) g.drawImage(x_vue, sx, sy, ex - sx, ey - sy, (sx - (cx - demi)) / (demi * 2) * W, (sy - (cy - demi)) / (demi * 2) * W, (ex - sx) / (demi * 2) * W, (ey - sy) / (demi * 2) * W);
  if (typeof lieuxDessiner === "function") lieuxDessiner(g, (x, z) => { const px = ((x + T) / u - (cx - demi)) / (demi * 2) * W, py = ((z + T) / u - (cy - demi)) / (demi * 2) * W; return Math.hypot(px - W / 2, py - W / 2) < W / 2 - 7 ? [px, py] : null; }, 5, false);   // lieux.js
  x_fleche2d(g, W / 2, W / 2, 6, X_ETAT.cap);
}
function ouvrirCarte() {
  if (!x_grande) return;
  if (X_ETAT.ouverte) return fermerCarte();
  if (typeof etat !== "undefined" && etat !== "pre") return;   // seulement en promenade
  try { etat = "carte"; } catch (e) { /* pas de variable etat */ }
  X_ETAT.ouverte = true; X_ETAT.tOuv = performance.now(); x_grande.fond.style.display = "flex"; x_dessinerGrande();
}
function fermerCarte() {
  const etaitOuverte = X_ETAT.ouverte;
  X_ETAT.ouverte = false; if (x_grande) x_grande.fond.style.display = "none";
  if (etaitOuverte && typeof etat !== "undefined" && etat === "carte") { try { etat = "pre"; } catch (e) { /* rien */ } }
}
function x_dessinerGrande() {
  if (X_ETAT.dirty) x_majVue();
  const g = x_grande.getContext("2d"), S = x_grande.width, m = X_ETAT.monde;
  g.imageSmoothingEnabled = true; g.drawImage(x_vue, 0, 0, S, S);
  g.textAlign = "center"; g.font = "bold 14px sans-serif"; g.lineJoin = "round";
  const ecrire = (t, x, y, col) => { t = tr(t); g.lineWidth = 4; g.strokeStyle = "rgba(20,25,35,.85)"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  for (const z of m.zones) if (x_connue(z.centre.x, z.centre.z)) { const [a, b] = x_versCarte(z.centre.x, z.centre.z, S); ecrire(z.nom, a, b, "#fff"); }
  g.font = "bold 12px sans-serif";
  for (const v of m.villages) if (x_connue(v.x, v.z)) { const [a, b] = x_versCarte(v.x, v.z, S); ecrire(v.nom, a, b - 9, "#ffd9a0"); }
  const p = x_partie();
  for (const v of x_vues) if (p && p.pointsDeVue.includes(v.id)) { const [a, b] = x_versCarte(v.x, v.z, S); ecrire("▲", a, b + 5, "#fff3a0"); }
  if (x_guide && x_objectif) { const [a, b] = x_versCarte(x_objectif.x, x_objectif.z, S); ecrire("◎ " + (x_objectif.nom || ""), a, b, "#7dffb0"); }
  if (typeof lieuxDessiner === "function") { lieuxDessiner(g, (x, z) => x_versCarte(x, z, S), 7, true); lieuxLegende(g, S); if (typeof lieuxEncart === "function") lieuxEncart(g, S, (x, z) => x_versCarte(x, z, S)); }   // lieux.js
  const [a, b] = x_versCarte(X_ETAT.pos.x, X_ETAT.pos.z, S);
  x_fleche2d(g, a, b, 8, X_ETAT.cap);
  g.textAlign = "left"; ecrire("Échap, M ou un toucher : fermer", 70, S - 10, "#fff");
  X_ETAT.grandeT = 0;
}

// ---------- placement des objets cachés ----------
const X_TYPES = {
  piece: { nom: "pièce", msg: "Tu as trouvé une pièce !", val: 5 },
  fruit: { nom: "fruit rare", msg: "Tu as trouvé un fruit rare !" },
  coquillage: { nom: "coquillage", msg: "Tu as trouvé un joli coquillage !" },
  cristal: { nom: "cristal", msg: "Tu as trouvé un cristal brillant !" },
  rare: { nom: "trésor rare", msg: "Un trésor caché ! Tu as trouvé un objet rare :" },
};
let X_PLAN = {   // zone : [pièces, fruits, coquillages, cristaux]
  "pré": [3, 1, 0, 0], "forêt": [3, 2, 0, 0], "étang et rivière": [2, 1, 3, 0], "plage": [2, 0, 8, 0],
  "rochers et montagne": [3, 1, 0, 0], "dunes": [3, 1, 0, 0], "champs de terre": [3, 1, 0, 0], "neige": [3, 1, 0, 0],
  "terre volcanique": [3, 1, 0, 0], "hauts plateaux": [3, 1, 0, 0], "falaises du vent": [3, 1, 0, 0], "vieille mine": [2, 0, 0, 7],
};
function x_pointDans(zone, rng, test) {
  if (!zone) return null;
  for (let essai = 0; essai < 120; essai++) {
    const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * zone.rayon * 0.85;
    const x = zone.centre.x + Math.cos(a) * d, z = zone.centre.z + Math.sin(a) * d;
    if (X_ETAT.monde.zoneA(x, z) !== zone.nom || x_profondeur(x, z) > -0.4 || x_pente(x, z) > 0.7) continue;
    if (x_dansVillage(x, z, 3) || Math.hypot(x, z + 3) < 12) continue;
    if (test && !test(x, z)) continue;
    return { x, z };
  }
  return null;
}
function x_placerObjets() {
  const m = X_ETAT.monde; x_objets = [];
  for (const zone of m.zones) {
    const plan = X_PLAN[zone.nom]; if (!plan) continue;
    const rng = x_alea(zone.nom.length * 977 + Math.round(zone.centre.x * 3 + zone.centre.z * 7));
    const types = ["piece", "fruit", "coquillage", "cristal"];
    for (let t = 0; t < 4; t++) for (let n = 0; n < plan[t]; n++) {
      let test = null;
      if (types[t] === "coquillage") test = zone.nom === "plage" ? (x, z) => m.hauteurSol(x, z) - m.niveauEau(x, z) < 1.6 : (x, z) => Math.hypot(x + 63, z - 180) < 40;
      const p = x_pointDans(zone, rng, test) || x_pointDans(zone, rng, null);
      if (!p) continue;
      x_objets.push({ id: types[t] + "-" + zone.nom + "-" + n, type: types[t], x: p.x, z: p.z, y: m.hauteurSol(p.x, p.z), zone: zone.nom, pris: false, vu: false, ph: rng() * 6 });
    }
  }
}
function x_placerSecrets() {   // 4 passages : buissons (forêt, dunes) et cascades (montagne, neige)
  x_secrets = [];
  // Codeur 386 : monde « profil » : monde.profil.secrets = [[zone, "buissons" | "cascade", objet rare], ...] (absent = aucun secret) ; les passages du monde 1 ne sont jamais posés
  const P = X_ETAT.monde.profil;
  const defs = P ? (P.secrets || []) : [["forêt", "buissons", "fruit doré"], ["rochers et montagne", "cascade", "cristal rare"], ["dunes", "buissons", "perle du désert"], ["neige", "cascade", "flocon éternel"]];
  defs.forEach(([nom, genre, rare], k) => {
    const zone = x_zone(nom), rng = x_alea(4242 + k * 131);
    if (!zone) return;
    let meilleur = null;
    for (let essai = 0; essai < 80; essai++) {
      const p = x_pointDans(zone, rng, (x, z) => Math.hypot(x - zone.centre.x, z - zone.centre.z) > zone.rayon * 0.35 && x_profondeur(x, z) < -1);
      if (!p) continue;
      const pe = x_pente(p.x, p.z);
      if (genre === "buissons") { if (pe < 0.25) { meilleur = { p, pe }; break; } }
      else if (!meilleur || pe > meilleur.pe) meilleur = { p, pe };
    }
    if (!meilleur) return;
    const { p } = meilleur;
    // direction « derrière » : vers le haut de la pente pour une cascade, loin du centre de la zone pour les buissons
    let dx = x_sol(p.x + 2, p.z) - x_sol(p.x - 2, p.z), dz = x_sol(p.x, p.z + 2) - x_sol(p.x, p.z - 2);
    if (genre === "buissons" || Math.hypot(dx, dz) < 0.05) { dx = p.x - zone.centre.x; dz = p.z - zone.centre.z; }
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const dist = genre === "cascade" ? 3 : 7;
    const nx = p.x + dx * dist, nz = p.z + dz * dist;
    x_secrets.push({ id: "secret-" + k, genre, rare, zone: nom, x: p.x, z: p.z, dx, dz, nx, nz, ny: x_sol(nx, nz), vu: false });
    x_objets.push({ id: "rare-" + k, type: "rare", x: nx, z: nz, y: x_sol(nx, nz), zone: nom, rare, pris: false, ph: k, secret: k });
  });
}
function x_placerVues() {
  const m = X_ETAT.monde; x_vues = [];
  // Codeur 386 : monde « profil » : monde.profil.vues = [[zone, nom du point de vue], ...] (absent = aucun)
  const P = m.profil;
  (P ? (P.vues || []) : [["rochers et montagne", "montagne"], ["falaises du vent", "falaises"], ["terre volcanique", "volcan"], ["neige", "neige"]]).forEach(([nom, lib]) => {
    const z = x_zone(nom); let best = null;
    if (!z) return;
    for (let a = -z.rayon * 0.8; a <= z.rayon * 0.8; a += 4) for (let b = -z.rayon * 0.8; b <= z.rayon * 0.8; b += 4) {
      const x = z.centre.x + a, zz = z.centre.z + b;
      if (Math.hypot(a, b) > z.rayon * 0.8 || x_profondeur(x, zz) > -0.4) continue;
      const h = m.hauteurSol(x, zz);
      if (!best || h > best.h) best = { x, z: zz, h };
    }
    if (best) x_vues.push({ id: "vue-" + lib, nom: lib, x: best.x, z: best.z, h: best.h, zone: nom });
  });
}

// ---------- modèles 3D (petits, simples) ----------
function x_matiere(c, emi) { return new THREE.MeshLambertMaterial({ color: c, emissive: emi === undefined ? c : emi, emissiveIntensity: 0.35 }); }
function x_construireMeshes(scene) {
  x_groupeDecor = new THREE.Group(); scene.add(x_groupeDecor);
  const geos = {
    piece: [new THREE.CylinderGeometry(0.28, 0.28, 0.07, 14).rotateX(Math.PI / 2), x_matiere(0xffd23a)],
    fruit: [new THREE.SphereGeometry(0.26, 10, 8), x_matiere(0xe0306a)],
    coquillage: [new THREE.ConeGeometry(0.28, 0.5, 8).rotateX(Math.PI / 2), x_matiere(0xffc2d4, 0x553344)],
    cristal: [new THREE.OctahedronGeometry(0.34).scale(0.7, 1.3, 0.7), x_matiere(0x55d8ff)],
    rare: [new THREE.IcosahedronGeometry(0.4, 0), x_matiere(0xffe97a, 0xaa8800)],
  };
  for (const t in geos) {
    const liste = x_objets.filter(o => o.type === t), n = Math.max(1, liste.length);
    const im = new THREE.InstancedMesh(geos[t][0], geos[t][1], n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
    scene.add(im); x_meshes[t] = { im, objets: liste };
    liste.forEach((o, i) => { o.idx = i; });
    const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, z);
  }
  // décors des passages secrets
  const buisson = new THREE.SphereGeometry(1, 8, 6), vert = new THREE.MeshLambertMaterial({ color: 0x3f7f35 }), sec = new THREE.MeshLambertMaterial({ color: 0x9a8f48 });
  const eau = new THREE.MeshLambertMaterial({ color: 0x8fd8ff, emissive: 0x2a6a9a, emissiveIntensity: 0.4, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const roche = new THREE.MeshLambertMaterial({ color: 0x777c80 });
  for (const s of x_secrets) {
    const g = new THREE.Group(); g.position.set(s.x, x_sol(s.x, s.z), s.z); s.groupe = g;
    g.rotation.y = Math.atan2(s.dx, s.dz);   // le « derrière » regarde vers +z local
    if (s.genre === "buissons") {
      for (let i = -3; i <= 3; i++) { const b = new THREE.Mesh(buisson, s.zone === "dunes" ? sec : vert); b.position.set(i * 1.0, 0.7, (Math.abs(i) % 2) * 0.3); b.scale.set(0.9, 0.8 + (i & 1) * 0.15, 0.8); g.add(b); }
    } else {
      const nappe = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5), eau); nappe.position.set(0, 2.2, 0); nappe.rotation.x = -0.12; g.add(nappe);
      for (const c of [-1, 1]) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1), roche); r.position.set(c * 1.7, 0.9, 0.1); r.scale.y = 1.6; g.add(r); }
      const mare = new THREE.Mesh(new THREE.CircleGeometry(1.5, 14), eau); mare.rotation.x = -Math.PI / 2; mare.position.set(0, 0.06, -0.6); g.add(mare);
    }
    x_groupeDecor.add(g);
  }
  // modèle de vélo et de barque
  x_veh = { velo: x_modeleVelo(), barque: x_modeleBarque() };
  for (const k in x_veh) { x_veh[k].visible = false; scene.add(x_veh[k]); }
  // flèche de l'oiseau guide
  x_fleche = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8).rotateX(Math.PI / 2), x_matiere(0x3aff9a));
  x_fleche.visible = false; scene.add(x_fleche);
}
function x_modeleVelo() {
  const g = new THREE.Group(), noir = new THREE.MeshLambertMaterial({ color: 0x222222 }), rouge = new THREE.MeshLambertMaterial({ color: 0xd8342a }), clair = new THREE.MeshLambertMaterial({ color: 0xf4d640 });
  // Codeur 242 : vu de dos, une roue mince n'est qu'un bâton : pneus plus gros, garde-boue rouge large, feu arrière, axe de pédalier et tige de selle (4 petites pièces de plus, mêmes matières)
  for (const z of [-0.6, 0.6]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 6, 16).rotateY(Math.PI / 2), noir); r.position.set(0, 0.36, z); g.add(r); }
  const cadre = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.2), rouge); cadre.position.set(0, 0.62, 0); g.add(cadre);
  const guidon = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), noir); guidon.position.set(0, 0.95, 0.55); g.add(guidon);
  const selle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.3), noir); selle.position.set(0, 0.82, -0.35); g.add(selle);
  const garde = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.5), rouge); garde.position.set(0, 0.76, -0.6); g.add(garde);
  const feu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.04), clair); feu.position.set(0, 0.66, -0.9); g.add(feu);
  const pedales = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.06), noir); pedales.position.set(0, 0.3, -0.02); g.add(pedales);
  const tige = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), rouge); tige.position.set(0, 0.72, -0.35); g.add(tige);
  return g;
}
function x_modeleBarque() {
  const g = new THREE.Group(), bois = new THREE.MeshLambertMaterial({ color: 0x9a6a3a }), clair = new THREE.MeshLambertMaterial({ color: 0xc89a5e });
  const coque = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 2.6), bois); coque.position.y = 0.1; g.add(coque);
  const proue = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.2, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), bois); proue.position.set(0, 0.1, 1.9); proue.scale.set(0.8, 0.5, 1); g.add(proue);
  const banc = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.3), clair); banc.position.set(0, 0.36, 0); g.add(banc);
  return g;
}
function x_majVehicule() {
  if (!x_veh) return;
  x_veh.velo.visible = x_mode === "velo"; x_veh.barque.visible = x_mode === "barque";
}

// ---------- objets : ramassage ----------
function x_ramasser(o) {
  const p = x_partie(); if (!p || o.pris) return;
  o.pris = true; p.objetsRamasses.push(o.id);
  const T = X_TYPES[o.type];
  if (o.type === "piece") p.pieces += T.val;
  else { const nom = o.rare || T.nom; p.objets[nom] = (p.objets[nom] || 0) + 1; }
  const mm = x_meshes[o.type]; if (mm) { mm.im.setMatrixAt(o.idx, new THREE.Matrix4().makeScale(0, 0, 0)); mm.im.instanceMatrix.needsUpdate = true; }
  if (typeof evenementMission === "function") evenementMission("objet");
  x_message(o.type === "piece" ? T.msg + " (+" + T.val + ")" : o.type === "rare" ? T.msg + " " + o.rare + " !" : T.msg);
  if (o.secret !== undefined && !p.secrets.includes("secret-" + o.secret)) p.secrets.push("secret-" + o.secret);
  x_sauver();
}
function objetProche(joueurPos) {
  if (!X_ETAT.init) return null;
  let best = null, bd = 3.5 * 3.5;
  for (const o of x_objets) {
    if (o.pris) continue;
    const d = (o.x - joueurPos.x) ** 2 + (o.z - joueurPos.z) ** 2;
    if (d < bd) { bd = d; best = o; }
  }
  if (!best) return null;
  const o = best;
  return { texte: "Ramasser : " + (o.rare || X_TYPES[o.type].nom) + " (E)", faire: () => x_ramasser(o) };
}

// ---------- initialisation et mise à jour ----------
function initExploration(scene, monde) {
  X_ETAT.scene = scene; X_ETAT.monde = monde;
  // Codeur 386 : un monde « profil » peut donner monde.profil.carte = { cases, px } (cases du brouillard par côté, pixels de la carte de base) et
  // monde.profil.plan = { zone: [pièces, fruits, coquillages, cristaux] ; sans profil : valeurs d'avant (50, 200, X_PLAN du monde 1).
  const PC = monde.profil && monde.profil.carte;
  if (PC) { if (PC.cases > 0) X_L = PC.cases | 0; if (PC.px > 0) X_PX = PC.px | 0; }
  if (monde.profil && monde.profil.plan) X_PLAN = monde.profil.plan;
  const p = x_partie();
  x_construireChemins(monde);
  x_base = typeof document !== "undefined" ? x_dessinerBase() : null;
  x_placerObjets(); x_placerSecrets(); x_placerVues();
  if (p) for (const o of x_objets) if (p.objetsRamasses.includes(o.id)) o.pris = true;
  x_construireMeshes(scene);
  x_mode = p && p.vehicules.mode ? p.vehicules.mode : "marche";
  if (x_mode !== "marche" && !(p && (p.vehicules[x_mode] || x_mode === "monture"))) x_mode = "marche";
  x_majVehicule();
  x_creerEcrans();
  X_ETAT.pos = { x: monde.depart.x, y: 0, z: monde.depart.z }; X_ETAT.dirty = true; X_ETAT.init = true;
  x_decouvrir(X_ETAT.pos.x, X_ETAT.pos.z, X_RAYON_VUE + 1);
  x_majVue(); dessinerMiniCarte(); x_sauver();
}

const x_mat = new THREE.Matrix4(), x_q = new THREE.Quaternion(), x_p3 = new THREE.Vector3(), x_s3 = new THREE.Vector3(), x_axe = new THREE.Vector3(0, 1, 0);
function majExploration(dt, t, joueurPos) {
  if (!X_ETAT.init) return;
  const p = x_partie(), E = X_ETAT, m = E.monde;
  // position et direction du joueur
  const dx = joueurPos.x - E.pos.x, dz = joueurPos.z - E.pos.z;
  if (!E.dernierCap && dx * dx + dz * dz > 1e-6) E.cap = Math.atan2(dx, dz);
  E.pos.x = joueurPos.x; E.pos.y = joueurPos.y || 0; E.pos.z = joueurPos.z;
  // brouillard
  if (x_decouvrir(E.pos.x, E.pos.z, X_RAYON_VUE)) E.sauveT = 3;
  if (E.sauveT > 0) { E.sauveT -= dt; if (E.sauveT <= 0) x_sauver(); }
  // objets : affichage seulement à moins de 55 unités, ramassage à 1,5
  for (const k in x_meshes) {
    const mm = x_meshes[k]; let chg = false;
    for (const o of mm.objets) {
      if (o.pris) continue;
      const ddx = o.x - E.pos.x, ddz = o.z - E.pos.z, d2 = ddx * ddx + ddz * ddz;
      if (d2 > 55 * 55) { if (o.vu) { x_mat.makeScale(0, 0, 0); mm.im.setMatrixAt(o.idx, x_mat); o.vu = false; chg = true; } continue; }
      if (d2 < 1.5 * 1.5) { x_ramasser(o); continue; }
      x_p3.set(o.x, o.y + 0.65 + Math.sin(t * 2 + o.ph) * 0.1, o.z);
      x_q.setFromAxisAngle(x_axe, t * 1.5 + o.ph); x_s3.set(1, 1, 1);
      mm.im.setMatrixAt(o.idx, x_mat.compose(x_p3, x_q, x_s3)); o.vu = true; chg = true;
    }
    if (chg) mm.im.instanceMatrix.needsUpdate = true;
  }
  for (const s of x_secrets) if (s.groupe) s.groupe.visible = (s.x - E.pos.x) ** 2 + (s.z - E.pos.z) ** 2 < 120 * 120;
  // points de vue
  for (const v of x_vues) {
    if (p && !p.pointsDeVue.includes(v.id) && (v.x - E.pos.x) ** 2 + (v.z - E.pos.z) ** 2 < 6 * 6) {
      p.pointsDeVue.push(v.id); x_decouvrir(v.x, v.z, 6); x_message("Quelle vue ! (" + v.zone + ")"); x_sauver();
    }
  }
  // passage secret : message en entrant dans le coin caché
  for (const s of x_secrets) if (!s.vu && (s.nx - E.pos.x) ** 2 + (s.nz - E.pos.z) ** 2 < 5 * 5) {
    s.vu = true; if (p && !p.secrets.includes(s.id)) x_message("Un passage secret ! Un petit coin caché…");
  }
  // véhicule et flèche qui suivent le joueur
  if (x_mode === "velo" || x_mode === "barque") {
    const v = x_veh[x_mode]; v.position.set(E.pos.x, x_mode === "barque" ? m.niveauEau(E.pos.x, E.pos.z) - 0.05 : x_sol(E.pos.x, E.pos.z), E.pos.z); v.rotation.y = E.cap;
  }
  if (x_guide) {
    if (!x_objectif) x_objectif = x_prochainObjectif();
    if (x_objectif) {
      const ax = x_objectif.x - E.pos.x, az = x_objectif.z - E.pos.z;
      x_fleche.position.set(E.pos.x, E.pos.y + 3.1 + Math.sin(t * 3) * 0.1, E.pos.z); x_fleche.rotation.y = Math.atan2(ax, az);
      x_fleche.visible = true;
      if (Math.hypot(ax, az) < 4) x_objectif = null;
    } else x_fleche.visible = false;
  } else if (x_fleche) x_fleche.visible = false;
  // textes et cartes
  if (x_tempsToast > 0) { x_tempsToast -= dt; if (x_tempsToast <= 0 && x_toast) x_toast.style.display = "none"; }
  if (typeof lieuxMaj === "function") lieuxMaj(dt, joueurPos);   // lieux.js
  E.miniT -= dt; if (E.miniT <= 0) { E.miniT = 0.3; dessinerMiniCarte(); }
  if (E.ouverte) { E.grandeT += dt; if (E.grandeT > 0.4) x_dessinerGrande(); }
}
function x_prochainObjectif() {   // l'objet caché non trouvé le plus proche, sinon le village pas encore découvert le plus proche
  const E = X_ETAT; let best = null, bd = 1e12;
  for (const o of x_objets) { if (o.pris || o.type === "rare") continue; const d = (o.x - E.pos.x) ** 2 + (o.z - E.pos.z) ** 2; if (d < bd) { bd = d; best = { x: o.x, z: o.z, nom: X_TYPES[o.type].nom }; } }
  for (const v of E.monde.villages) { if (x_connue(v.x, v.z)) continue; const d = (v.x - E.pos.x) ** 2 + (v.z - E.pos.z) ** 2; if (d < bd) { bd = d; best = { x: v.x, z: v.z, nom: v.nom }; } }
  return best;
}
function etatExploration() {
  const p = x_partie();
  return {
    objets: x_objets.length, restants: x_objets.filter(o => !o.pris).length, secrets: x_secrets.length, vues: x_vues.length,
    casesConnues: p ? (p.carte.d.match(/1/g) || []).length : 0, mode: x_mode,
    liste: x_objets.map(o => ({ id: o.id, type: o.type, x: o.x, z: o.z, pris: o.pris })), vuesListe: x_vues, secretsListe: x_secrets.map(s => ({ id: s.id, nx: s.nx, nz: s.nz })),
  };
}
