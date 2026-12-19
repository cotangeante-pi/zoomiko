// monde-trous.js : comble les « trous » laissés dans le monde par les activités cachées (Codeur 292, phase H, fin).
// Quand ACTIVITES_VISIBLES = false (reglages-activites.js), les ~30 endroits où les activités posaient quelque chose (refuge, pépinière, potager, musée,
// ferme, station météo, atelier, cadran, mare, empreintes...) restent des places vides. Ce fichier y met du contenu du CŒUR du jeu (explorer, attraper,
// faire grandir, arène) : coffres, nids de baies, points de soin, belvédères, panneaux « lieu marquant le plus proche », conseillers qui parlent d'une
// créature rare ou d'un dresseur proche, créatures rares à un endroit fixe, dresseurs.
// Si ACTIVITES_VISIBLES = true : ce fichier ne fait RIEN (les activités reprennent leurs places, comme avant).
// Il se branche APRÈS monde-plus.js (même technique : on enveloppe initExploration / objetProche) et réutilise ses structures
// (MONDE_PLUS.etat.spec : les coffres, nids, créatures rares, belvédères et dresseurs sont gérés par monde-plus.js lui-même ; seuls « soin », « panneau »
// et « conseil » sont gérés ici). Tout est sauvé dans partie.monde2.trouves (dates), comme le reste de monde-plus.
// POUR AJOUTER UN CONTENU : une ligne dans TROUS = { id, ancien (ce qui était là), x, z (position d'avant, le jeu cherche la place libre la plus proche), type }.
"use strict";
(function () {
if (typeof THREE === "undefined" || typeof MP_LIEUX === "undefined") return;
const L = MP_LIEUX, PI = Math.PI;
const cache = () => { try { return typeof ACTIVITES_VISIBLES !== "undefined" && !ACTIVITES_VISIBLES; } catch (e) { return false; } };

// Les trous : positions relevées par script avec ACTIVITES_VISIBLES = true (lieuxEssais().pos, gardiens, orientation).
const TROUS = [
  { id: "refuge", ancien: "le refuge des créatures (refuge.js)", x: -17, z: -22, type: "soin" },
  { id: "pepiniere", ancien: "la pépinière (pepiniere.js)", x: -21, z: -6, type: "nid" },
  { id: "potager", ancien: "le potager (potager.js)", x: -25, z: -8, type: "nid" },
  { id: "compost", ancien: "le bac à compost (compost.js)", x: -25, z: -3, type: "panneau" },
  { id: "tri", ancien: "la poubelle de tri (compost.js)", x: -17, z: -4, type: "panneau" },
  { id: "feu", ancien: "le feu de camp (feucamp.js)", x: -6, z: 15, type: "conseil", nom: "Zélie", c: [0x2f9a6a, 0xffffff] },
  { id: "musee", ancien: "le musée de la nature (musee.js, bâtiment et conservatrice)", x: 7, z: 6, type: "coffre" },
  { id: "ferme", ancien: "l'enclos de la ferme (ferme.js)", x: -5, z: -24, type: "nid" },
  { id: "rucher", ancien: "le rucher (abeilles.js)", x: 33, z: -10, type: "nid" },
  { id: "pollin", ancien: "le panneau des pollinisateurs (abeilles.js)", x: 10, z: -24, type: "panneau" },
  { id: "meteo", ancien: "la station météo (meteo.js)", x: 22, z: -17, type: "panneau" },
  { id: "atelier", ancien: "l'atelier de réparation (atelier.js)", x: 31, z: 7, type: "soin" },
  { id: "comptage", ancien: "les postes de comptage (comptage.js)", x: 17, z: 14, type: "dresseur", nom: "Tiago", phrase: "Dans le village aussi, on s'entraîne ! Un petit combat ?" },
  { id: "cadran", ancien: "le cadran solaire (cadran.js)", x: -5, z: -41, type: "vue" },
  { id: "pont", ancien: "le pont à réparer (pont.js)", x: -31, z: 22, type: "panneau" },
  { id: "eolienne", ancien: "l'éolienne (energie.js)", x: -16, z: 27, type: "panneau" },
  { id: "chene", ancien: "le chêne des observations (arbre.js)", x: -48, z: -4, type: "conseil", nom: "Gabin", c: [0xe8a23a, 0x2a6a3a] },
  { id: "biblio", ancien: "la bibliothèque de plein air (biblio.js)", x: 35, z: 26, type: "conseil", nom: "Lina", c: [0x8a4fd0, 0xffd23a] },
  { id: "nocturne", ancien: "le poste d'observation de nuit (nocturne.js)", x: 7, z: 30, type: "coffre" },
  { id: "sol", ancien: "le coin « sous la terre » (sol.js)", x: -32, z: -6, type: "nid" },
  { id: "herbes", ancien: "le coin des herbes (herbes.js)", x: -41, z: -9, type: "nid" },
  { id: "lou", ancien: "Lou, le guide des chasses au trésor (orientation.js)", x: -14, z: 11, type: "conseil", nom: "Lou", c: [0xd8452a, 0x2a2a35] },
  { id: "maree", ancien: "le panneau des marées (maree.js, plage du port)", x: 38, z: 296, type: "panneau" },
  { id: "moulin", ancien: "le moulin d'énergie (energie.js, champs de terre)", x: -47, z: 239, type: "nid" },
  { id: "mare", ancien: "la mare d'observation (mare.js, étang)", x: -71, z: 158, type: "nid" },
  { id: "empreintes", ancien: "départ d'une piste d'empreintes (empreintes.js, étang)", x: -64, z: 154, type: "creature" },
  { id: "ricochets", ancien: "le coin des ricochets (ricochets.js, étang)", x: -46, z: 197, type: "coffre" },
  { id: "cailloux1", ancien: "tas de cailloux à classer (cailloux.js)", x: 95, z: -141, type: "nid" },
  { id: "cailloux2", ancien: "tas de cailloux à classer (cailloux.js)", x: -302, z: -83, type: "coffre" },
  { id: "cailloux3", ancien: "tas de cailloux à classer (cailloux.js)", x: 321, z: -21, type: "nid" },
  { id: "cailloux4", ancien: "tas de cailloux à classer (cailloux.js)", x: 327, z: -40, type: "creature" },
];

const E_ = () => (window.MONDE_PLUS && window.MONDE_PLUS.etat) || null;
const dire = (t, ms) => { try { if (typeof messageTemporaire === "function") messageTemporaire(t, ms || 3600); } catch (e) { /* rien */ } };
const son = nom => { try { if (typeof sonEffet === "function") sonEffet(nom); } catch (e) { /* rien */ } };
const T = { init: false, spots: [], pose: [], ratees: [] };

function dir8(dx, dz) {   // le nord est vers -z, l'est vers +x (comme les textes de la chasse au trésor)
  const a = Math.atan2(dx, -dz), n = ["le nord", "le nord-est", "l'est", "le sud-est", "le sud", "le sud-ouest", "l'ouest", "le nord-ouest"];
  return n[((Math.round(a / (PI / 4)) % 8) + 8) % 8];
}
function libre(E, x, z) {
  const m = E.monde, h = m.hauteurSol(x, z);
  if (h < m.niveauEau(x, z) + 0.6) return false;
  for (const dx of [-1.6, 1.6]) for (const dz of [-1.6, 1.6]) if (m.hauteurSol(x + dx, z + dz) < m.niveauEau(x + dx, z + dz) + 0.2) return false;
  let ob = []; try { ob = typeof obstaclesAutour === "function" ? obstaclesAutour(x - 5, z - 5, x + 5, z + 5) : []; } catch (e) { ob = []; }
  for (const o of ob) if (o.r > 0 && Math.hypot(x - o.x, z - o.z) < o.r + 2.2) return false;
  for (const p of E.pts) if (Math.hypot(x - p.x, z - p.z) < Math.max(5, (p.r || 0) * 0.6)) return false;
  for (const q of T.pose) if (Math.hypot(x - q.x, z - q.z) < 5) return false;
  for (const l of E.lieux) if (Math.hypot(x - l.x, z - l.z) < l.def.R + 2.5) return false;
  try { if (typeof x_chemins !== "undefined") for (const c of x_chemins) { const ex = c[2] - c[0], ez = c[3] - c[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - c[0]) * ex + (z - c[1]) * ez) / L2)); if (Math.hypot(x - c[0] - t * ex, z - c[1] - t * ez) < 2.5) return false; } } catch (e) { /* rien */ }
  return true;
}
function trouverPlace(E, x, z) {   // la place libre la plus proche du point d'avant (spirale)
  for (let r = 0; r <= 26; r += 1.7) {
    const n = r === 0 ? 1 : Math.round(r * 1.2) + 6;
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (libre(E, px, pz)) return { x: px, z: pz }; }
  }
  return null;
}
function ajouter(E, g, x, z, yaw) { g.position.set(x, E.monde.hauteurSol(x, z), z); g.rotation.y = yaw || 0; E.scene.add(g); return g; }
function obstacle(E, x, z, r) { try { if (E.monde.ajouterObstacles) E.monde.ajouterObstacles([{ x, z, r }]); else E.monde.obstacles.push({ x, z, r }); } catch (e) { /* rien */ } }
function personnage(c) {
  const g = new THREE.Group();
  try { g.add(fabriquerPersonnage(c[0], c[1])); } catch (e) { g.add(L.mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.7, 8), c[0], 0, 0.85, 0)); }
  return g;
}
function fontaine() {   // point de soin : petite vasque de pierre, eau claire, cristal rose qui tourne
  const g = new THREE.Group(), m = L.mat;
  g.add(L.mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.7, 14), 0x9a9a92, 0, 0.35, 0));
  g.add(L.mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 14), m(0x6ac8f0, 0x1a5a8a, 0.4), 0, 0.68, 0, null, false));
  g.add(L.mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.1, 8), 0xb0b0a8, 0, 1.1, 0));
  const cristal = L.mesh(new THREE.OctahedronGeometry(0.4), m(0xff8ab8, 0x9a2a5a, 0.8), 0, 2.0, 0, null, false); g.add(cristal);
  for (const x of [-1.9, 1.9]) g.add(L.mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), 0x8a8a84, x, 0.25, 0.2));
  g.userData = { cristal };
  return g;
}

function creer(E, tr, p) {
  const zn = E.monde.zoneA(p.x, p.z), zone = E.monde.zones.find(z => z.nom === zn); if (!zone) return false;
  const id = "trou-" + tr.id, yaw = ((tr.x * 7 + tr.z * 3) % 6.28 + 6.28) % 6.28;
  let g, spec;
  if (tr.type === "coffre") { g = L.coffre(); ajouter(E, g, p.x, p.z, yaw); spec = { id, kind: "coffre", x: p.x, z: p.z, g, r: 3.6, zone: zn, ouvert: null }; }
  else if (tr.type === "nid") { g = L.nid(); ajouter(E, g, p.x, p.z, 0); spec = { id, kind: "nid", x: p.x, z: p.z, g, r: 3.4, zone: zn, ouvert: null }; }
  else if (tr.type === "vue") { g = L.vue(); ajouter(E, g, p.x, p.z, zone.yaw + PI); spec = { id, kind: "vue", x: p.x, z: p.z, g, r: 3.4, zone: zn }; obstacle(E, p.x, p.z, 0.7); }
  else if (tr.type === "creature") {
    g = new THREE.Group(); ajouter(E, g, p.x, p.z, yaw);
    const anneau = L.mesh(new THREE.TorusGeometry(1.3, 0.07, 6, 24), L.mat(0xfff2a0, 0xffe070, 1), 0, 0.12, 0, [PI / 2, 0, 0], false); g.add(anneau);
    spec = { id, kind: "creature", x: p.x, z: p.z, g, r: 5, zone: zn, modele: null, nom: null, anneau };
  } else if (tr.type === "dresseur") {
    g = personnage(tr.c || [0x2a8ab0, 0xf08a2a]); const mq = L.marqueur(0xffd23a); mq.position.y = 3.0; g.add(mq); ajouter(E, g, p.x, p.z, yaw);
    spec = { id, kind: "dresseur", x: p.x, z: p.z, g, r: 4, zone: zn, nom: tr.nom, phrase: tr.phrase || "Un petit combat ?", marqueur: mq, annonce: false }; obstacle(E, p.x, p.z, 0.6);
  } else if (tr.type === "soin") { g = fontaine(); ajouter(E, g, p.x, p.z, 0); spec = { id, kind: "soin", x: p.x, z: p.z, g, r: 4.2, zone: zn }; obstacle(E, p.x, p.z, 1.8); }
  else if (tr.type === "panneau") { g = L.panneau("Lieux à voir"); ajouter(E, g, p.x, p.z, yaw); spec = { id, kind: "panneau", x: p.x, z: p.z, g, r: 3.6, zone: zn }; obstacle(E, p.x, p.z, 0.4); }
  else if (tr.type === "conseil") {
    g = personnage(tr.c); const mq = L.marqueur(0x5ab0ff); mq.position.y = 3.0; g.add(mq); ajouter(E, g, p.x, p.z, yaw);
    spec = { id, kind: "conseil", x: p.x, z: p.z, g, r: 4, zone: zn, nom: tr.nom, marqueur: mq }; obstacle(E, p.x, p.z, 0.6);
  } else return false;
  E.spec.push(spec); E.pts.push({ x: p.x, z: p.z, r: 6, genre: "trou" });
  T.pose.push({ id: tr.id, type: tr.type, x: p.x, z: p.z, zone: zn, spec });
  return true;
}

function init() {
  if (T.init || !cache()) return;
  const E = E_(); if (!E || !E.init) return;
  // Codeur 386 : un monde « profil » donne sa propre liste (monde.profil.trous = [ comme TROUS ]) ; sans profil : TROUS du monde 1, comme avant.
  const P = E.monde && E.monde.profil;
  const LISTE = P && Array.isArray(P.trous) ? P.trous : TROUS;
  for (const tr of LISTE) {
    let ok = false;
    try { const p = trouverPlace(E, tr.x, tr.z); if (p) ok = creer(E, tr, p); } catch (e) { console.error("monde-trous :", tr.id, e); }
    if (!ok) T.ratees.push(tr.id);
  }
  T.init = true;
  window.MONDE_TROUS = { TROUS: LISTE, etat: T, cache };
}

// ---------- les panneaux et les conseillers ----------
const D = () => { try { return partie.monde2; } catch (e) { return null; } };
function lieuProche(E, x, z) {   // le lieu marquant le plus proche pas encore découvert (sinon le plus proche)
  const d = D(); let best = null, bd = 1e9;
  for (const l of E.lieux) { const dd = Math.hypot(l.x - x, l.z - z) + (d && d.lieux && d.lieux[l.id] ? 400 : 0); if (dd < bd) { bd = dd; best = l; } }
  return best;
}
function texteLieu(E, x, z) {
  const l = lieuProche(E, x, z); if (!l) return "Rien de spécial à voir par ici, mais le chemin est joli !";
  const dx = l.x - x, dz = l.z - z, dist = Math.round(Math.hypot(dx, dz) / 10) * 10, vu = D() && D().lieux && D().lieux[l.id];
  return `<b>${l.nom}</b>${vu ? " (déjà vu)" : ""} : à environ ${dist} m vers ${dir8(dx, dz)}.<br><small>${l.def.dit}</small>`;
}
function texteCoffre(E, x, z) {
  const d = window.MONDE_PLUS.dispo; let best = null, bd = 1e9;
  for (const s of E.spec) if ((s.kind === "coffre" || s.kind === "nid") && d(s.id, s.kind === "coffre" ? window.MONDE_PLUS.RESP.coffre : window.MONDE_PLUS.RESP.nid)) { const dd = Math.hypot(s.x - x, s.z - z); if (dd < bd && dd > 6) { bd = dd; best = s; } }
  if (!best) return "";
  return `<br>Un ${best.kind === "coffre" ? "coffre" : "nid de baies"} t'attend à environ ${Math.round(bd / 10) * 10} m vers ${dir8(best.x - x, best.z - z)}.`;
}
function texteRare(E, x, z) {
  const d = window.MONDE_PLUS.dispo; let best = null, bd = 1e9;
  for (const s of E.spec) if (s.kind === "creature" && (s.nom !== "-") && d(s.id, window.MONDE_PLUS.RESP.creature)) { const dd = Math.hypot(s.x - x, s.z - z); if (dd < bd) { bd = dd; best = s; } }
  if (!best) return "";
  return `Une créature rare aime se tenir dans « ${best.zone} », à environ ${Math.round(bd / 10) * 10} m vers ${dir8(best.x - x, best.z - z)}. Cherche le petit anneau doré au sol !`;
}
function texteDresseur(E, x, z) {
  let best = null, bd = 1e9;
  for (const s of E.spec) if (s.kind === "dresseur") { const dd = Math.hypot(s.x - x, s.z - z); if (dd < bd && dd > 6) { bd = dd; best = s; } }
  if (!best) return "";
  return `${best.nom}, un dresseur, attend un combat à environ ${Math.round(bd / 10) * 10} m vers ${dir8(best.x - x, best.z - z)}.`;
}
const CONSEILS = [
  (E, x, z) => texteRare(E, x, z), (E, x, z) => texteDresseur(E, x, z),
  () => "Pour qu'une créature grandisse bien, fais-la combattre, puis soigne ton équipe à une fontaine rose.",
  () => "Les nids de baies et les coffres reviennent après un moment : repasse les voir !",
  () => "Un belvédère te montre les environs sur ta carte : monte sur la colline et regarde !",
];
function parler(E, s) {
  const M = window.MONDE_PLUS;
  const n = (s.compte = (s.compte || 0) + 1) + (s.nom.length * 2 + s.nom.charCodeAt(0)) % 5;   // chacun commence par un conseil différent
  let t = "";
  for (let i = 0; i < CONSEILS.length && !t; i++) t = CONSEILS[(n - 1 + i) % CONSEILS.length](E, s.x, s.z);
  M.ouvrirDialogue(s.nom, `« Salut ! ${t} »`, [{ t: "Merci !" }]);
}
function soigner(E, s) {
  const M = window.MONDE_PLUS, d = D(); if (!d) return;
  const plein = partie.equipe.every(c => { try { return c.pv >= stats(c).pv; } catch (e) { return true; } });
  if (!M.dispo(s.id, 120e3) && !plein) { dire("La fontaine se remplit doucement : reviens dans un petit moment.", 3200); return; }
  if (plein) { dire("Ton équipe est déjà en pleine forme !", 2600); return; }
  d.trouves[s.id] = Date.now();
  try { soignerEquipe(); } catch (e) { for (const c of partie.equipe) { try { c.pv = stats(c).pv; } catch (x) { /* rien */ } } }
  son("soin");
}
function proche(pos) {
  if (!T.init) return null;
  const E = E_(); if (!E) return null;
  let best = null, bd = 1e9;
  for (const s of E.spec) {
    if (!s.g.visible || (s.kind !== "soin" && s.kind !== "panneau" && s.kind !== "conseil")) continue;
    const d = Math.hypot(s.x - pos.x, s.z - pos.z); if (d > s.r || d >= bd) continue;
    bd = d;
    if (s.kind === "soin") best = { texte: "Boire à la fontaine : soigne ton équipe (E)", faire: () => soigner(E, s) };
    else if (s.kind === "panneau") best = { texte: "Lire le panneau (E)", faire: () => window.MONDE_PLUS.ouvrirDialogue("Lieux à voir", texteLieu(E, s.x, s.z) + texteCoffre(E, s.x, s.z), [{ t: "Merci !" }]) };
    else best = { texte: `Parler à ${s.nom} (E)`, faire: () => parler(E, s) };
  }
  return best;
}
function maj(t) {
  if (!T.init) return;
  const E = E_(); if (!E) return;
  for (const s of E.spec) {
    if (!s.g.visible) continue;
    if (s.kind === "soin") { const c = s.g.userData.cristal; c.rotation.y = t * 1.5; c.position.y = 2.0 + Math.sin(t * 2) * 0.1; }
    else if (s.kind === "conseil" && s.marqueur) { s.marqueur.position.y = 3.0 + Math.sin(t * 3) * 0.12; s.marqueur.rotation.y = t * 2; }
  }
}

function envelopper() {
  if (typeof initExploration === "function") { const o = initExploration; window.initExploration = function () { const r = o.apply(this, arguments); try { init(); } catch (e) { console.error("monde-trous init :", e); } return r; }; }
  if (typeof majExploration === "function") { const o = majExploration; window.majExploration = function (dt, t) { o.apply(this, arguments); try { maj(t); } catch (e) { /* rien */ } }; }
  if (typeof objetProche === "function") { const o = objetProche; window.objetProche = function (pos) { const a = cache() ? proche(pos) : null; return a || o.apply(this, arguments); }; }
}
if (cache()) envelopper();
})();
