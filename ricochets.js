// ricochets.js : LES RICOCHETS (A-FAIRE section 38, Codeur 174).
// Dans un coin de l'étang, loin du ponton de la mare et des pistes d'empreintes (sans têtards ni oiseaux tout près), on lance des galets sur l'eau.
// On choisit un galet (plat ou rond), l'ANGLE d'arrivée sur l'eau et la FORCE (barre qui va et vient : on appuie sur « Lancer » ; ou force réglée à la main), puis le galet rebondit en 3D
// avec un rond dans l'eau à chaque rebond. Physique simple et crédible (schéma, pas une vraie simulation) : un galet plat qui arrive presque à plat et assez vite rebondit le plus (on pense
// qu'un angle autour de 20 degrés marche bien), un galet rond coule presque tout de suite, trop fort et trop piqué = plouf. Compteur, record gardé, défi doux (5 rebonds), 3 fiches vraies,
// règles de sécurité (jamais vers quelqu'un ni un animal, regarder qu'il n'y a personne en face, pas au printemps : œufs et têtards), trophée, onglet du carnet, pièces.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, parents.js)
//   construireRicochets(scene, monde) ; majRicochets(dt, t, joueurPos) ; ricochetsProche(p) -> null ou { texte, faire } ; ricochetsOuvrir()
//   ricochetsHtml() / ricochetsEcouter() : onglet du carnet ; ricochetsComplet(partie) : trophée ; ricochetsEssais()
// DONNÉES : partie.ricochets = { v, record (rebonds), lancers, premier (0/1), defi (0/1), vues { regles, rebond, galet } }. Anciennes parties : tout est créé et vérifié à la lecture.
// Perf : RIEN n'existe tant qu'on ne joue pas ; au premier lancer : 1 petit maillage (le galet) + 8 anneaux réutilisés ; tout est détruit (dispose) quand on range.
"use strict";

(function () {
const PIECES_PREMIER = 3, PIECES_DEFI = 10, PIECES_FICHE = 2, DEFI = 5, RAYON_E = 2.6, RAL = 2;   // RAL : ralenti de l'animation (2 = deux fois plus lent que dans la vraie vie)
const C0 = { x: -63, z: 180 };   // le centre de l'étang (comme mare.js et empreintes.js)
const SECU = "Jamais vers quelqu'un ni vers un animal. Avant de lancer, regarde bien : personne en face, ni dans l'eau, ni sur l'autre rive, aucun oiseau ni animal près du bord. Reste avec un adulte près de l'eau, ne te penche pas, n'entre pas dans l'eau et ne marche jamais sur la glace. On lance de petits galets ramassés par terre, jamais de gros cailloux ni de verre. Au printemps, on laisse l'eau tranquille : les œufs et les têtards y sont fragiles.";
const GALETS = {
  plat: { nom: "Galet plat", court: "plat", r: 0.84, tmax: 38, vzmax: 7.2, vmin: 3 },
  rond: { nom: "Galet rond", court: "rond", r: 0.62, tmax: 24, vzmax: 4.6, vmin: 4.5 }
};
const FICHES = [
  { id: "rebond", nom: "Pourquoi un galet rebondit", s: "Quand un galet plat arrive presque à plat et assez vite sur l'eau, il glisse dessus et l'eau le repousse vers le haut un instant, comme un petit tremplin : c'est un rebond. À chaque rebond, il perd de la vitesse et de la hauteur : les rebonds se rapprochent, jusqu'à ce que le galet coule. On pense qu'un angle autour de 20 degrés avec la surface de l'eau marche bien. Le galet doit aussi tourner sur lui-même quand on le lance : cela le garde stable, comme une toupie. Des lanceurs très entraînés ont fait plus de 80 rebonds. Dans le jeu, la physique est simplifiée : c'est un schéma, pas une vraie simulation." },
  { id: "galet", nom: "Un galet plat ou un galet rond ?", s: "Le bon galet est plat, lisse, assez mince et pas trop lourd : sa face plate glisse sur l'eau. Un galet rond n'a pas de face plate : il s'enfonce tout de suite et coule presque sans rebondir. Un galet très lourd coule aussi, et un galet très léger est gêné par le vent. Dans la vraie vie, on choisit le galet en regardant et en touchant, et on le ramasse par terre, au bord de l'eau." },
  { id: "regles", nom: "Lancer en sécurité", s: SECU + " Dans le jeu, le coin choisi est loin du ponton de la mare et des pistes, sans têtards ni oiseaux tout près." }
];
const FICHE_ID = {}; FICHES.forEach(f => { FICHE_ID[f.id] = f; });

// ---------- petits outils ----------
function rc_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function rc_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function rc_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function rc_msg(t, ms) { rc_sauf(() => messageTemporaire(t, ms || 5200)); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function rc_saison() { return rc_sauf(() => saisonActuelle()) || "printemps"; }
function rc_heure() { const a = rc_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function rc_meteo() { const a = rc_amb(); return (a && ME.spot && rc_sauf(() => a.meteoA(ME.spot.x, ME.spot.z))) || "beau"; }
function rc_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function rc_eau(x, z) { try { return !!ME.monde.dansLEau(x, z); } catch (e) { return false; } }
function rc_niveau(x, z) { try { const n = ME.monde.niveauEau(x, z); return isFinite(n) ? n : rc_sol(x, z); } catch (e) { return rc_sol(x, z); } }
function rc_donner(n) { const p = rc_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; rc_sauf(() => majEquipe()); rc_sauf(() => sonEffet("piece")); } }
function rc_trophee() {
  let tro = ""; const p = rc_partie();
  rc_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function rc_donnees() {
  const p = rc_partie(); if (!p) return null;
  let d = p.ricochets;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ricochets = {};
  d.v = 1;
  const nb = (x, max) => (typeof x === "number" && isFinite(x)) ? Math.max(0, Math.min(max, Math.floor(x))) : 0;
  d.record = nb(d.record, 99); d.lancers = nb(d.lancers, 99999); d.premier = d.premier ? 1 : 0; d.defi = d.defi ? 1 : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (!FICHE_ID[k] || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  return d;
}
function rc_nbFiches(d) { return d ? FICHES.filter(f => d.vues[f.id]).length : 0; }
function ricochetsComplet(p) { try { const d = p && p.ricochets; return !!d && !!d.defi && FICHES.every(f => d.vues && d.vues[f.id]); } catch (e) { return false; } }
function rc_defiTxt(d) { return d.defi ? "Défi réussi : " + DEFI + " rebonds ou plus !" : "Défi doux : faire " + DEFI + " rebonds avec un seul galet (ton record : " + d.record + ")."; }

// ---------- l'état ----------
const ME = { monde: null, scene: null, pret: false, laPartie: null, spot: null, cherche: false, attente: -1, fenetre: false, actif: false, enEtat: false,
  galet: "plat", angle: 20, auto: true, fm: 0.6, vol: null, groupe: null, pierre: null, geos: null, anneaux: [], bague: 0, dernier: 0, derniereM: 0 };

// ---------- où lancer : un coin de la rive de l'étang, loin du ponton et des pistes ----------
function rc_libre(x, z, r) {
  const m = ME.monde;
  if (!m || Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (rc_eau(x, z)) return false;
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const lp = rc_sauf(() => lieuxEssais().pos);
  if (lp) for (const id in lp) { if (id === "ricochets") continue; for (const q of lp[id] || []) if (q && Math.hypot(x - q.x, z - q.z) < 6) return false; }
  const h = rc_sol(x, z);
  return Math.abs(rc_sol(x + 1, z) - h) < 0.5 && Math.abs(rc_sol(x, z + 1) - h) < 0.5 && Math.abs(rc_sol(x - 1, z) - h) < 0.5 && Math.abs(rc_sol(x, z - 1) - h) < 0.5;
}
function rc_rive(deg) {
  const a = deg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a); let dedans = false;
  for (let r = 4; r < 56; r += 0.5) { const e = rc_eau(C0.x + dx * r, C0.z + dz * r); if (e) dedans = true; else if (dedans) return r; }
  return 0;
}
function rc_chercher() {
  const ang = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
  const evite = [];
  rc_sauf(() => { const s = mareEssais().sites[0]; if (s && isFinite(s.x)) evite.push(Math.atan2(s.z - C0.z, s.x - C0.x) * 180 / Math.PI); });
  rc_sauf(() => empreintesEssais().departs.forEach(q => { if (q && isFinite(q.x)) evite.push(Math.atan2(q.z - C0.z, q.x - C0.x) * 180 / Math.PI); }));
  const cand = [];
  for (let deg = -180; deg < 180; deg += 5) {
    const ee = deg > 180 ? deg - 360 : deg;
    if (ee > 45 && ee < 135) continue;   // le côté des métamorphoses (comme mare.js)
    cand.push({ deg, sc: evite.length ? Math.min.apply(null, evite.map(e => ang(deg, e))) : 90 });
  }
  cand.sort((a, b) => b.sc - a.sc);
  for (const c of cand) {
    const rive = rc_rive(c.deg); if (!rive) continue;
    const a = c.deg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a);
    for (const off of [1.4, 1.9, 2.4]) {
      const x = C0.x + dx * (rive + off), z = C0.z + dz * (rive + off);
      if (!rc_libre(x, z, 1.2)) continue;
      let ok = true; for (let k = 1; k <= 22 && ok; k++) if (!rc_eau(x - dx * (off + k * 0.95), z - dz * (off + k * 0.95))) ok = false;   // au moins 20 m d'eau devant
      if (ok) return { x, z, dx: -dx, dz: -dz, y: rc_sol(x, z), deg: c.deg };
    }
  }
  return null;
}

// ---------- la physique du lancer (schéma simple) ----------
// v : vitesse d'arrivée en m/s (7 à 18 selon la force) ; th : angle d'arrivée sur l'eau. À chaque contact : si le galet arrive trop piqué ou trop vite vers le bas (vz), il plonge ;
// si l'angle est trop grand pour ce galet, il coule ; s'il est trop lent, il coule doucement ; sinon il rebondit, perd de la vitesse (le mieux autour de 20 degrés), repart plus à plat et plus court.
function rc_calcul(gal, angDeg, f) {
  const G = GALETS[gal] || GALETS.plat, g = 9.8, R = Math.PI / 180;
  let v = 7 + 11 * Math.max(0, Math.min(1, f)), th = Math.max(3, Math.min(70, angDeg)), n = 0, fin = "";
  const vz0 = v * Math.sin(th * R), T0 = Math.max(0.3, Math.min(1.1, vz0 / g * 1.3 + 0.2)), D0 = Math.max(2.6, v * Math.cos(th * R) * T0 * 0.6);
  const segs = [{ x0: 0, x1: D0, T: T0, a: 0, premier: true }]; let dist = D0;
  for (let i = 0; i < 30; i++) {
    if (v * Math.sin(th * R) > G.vzmax) { fin = "plongeon"; break; }
    if (th > G.tmax) { fin = "pente"; break; }
    if (v < G.vmin) { fin = "lent"; break; }
    n++;
    const eff = Math.max(0.3, 1 - 0.8 * Math.pow((th - 20) / 40, 2));
    v *= G.r * (0.55 + 0.45 * eff) * (1 - 0.012 * n);
    th = Math.max(5, th * 0.75);
    const vx = v * Math.cos(th * R), vz = v * Math.sin(th * R), T = 2 * vz / g;
    segs.push({ x0: dist, x1: dist + vx * T, T, a: Math.max(0.1, vz * vz / (2 * g) * 3) });   // la hauteur est un peu grossie pour qu'on la voie
    dist += vx * T;
  }
  if (!fin) fin = "lent";
  return { gal, angle: angDeg, f, segs, rebonds: n, fin, dist };
}

// ---------- le galet et les anneaux (créés au premier lancer, détruits quand on range) ----------
function rc_creer3D() {
  if (ME.groupe || !ME.scene) return;
  ME.groupe = new THREE.Group(); ME.scene.add(ME.groupe);
  ME.geos = { plat: new THREE.CylinderGeometry(0.1, 0.1, 0.028, 12), rond: new THREE.SphereGeometry(0.07, 10, 8), anneau: new THREE.RingGeometry(0.9, 1.0, 32) };
  ME.geos.anneau.rotateX(-Math.PI / 2);
  ME.pierre = new THREE.Mesh(ME.geos.plat, new THREE.MeshLambertMaterial({ color: 0x8c8c86 })); ME.pierre.scale.setScalar(4.5); ME.pierre.visible = false; ME.groupe.add(ME.pierre);
  ME.anneaux = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(ME.geos.anneau, new THREE.MeshBasicMaterial({ color: 0xf2faff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.visible = false; ME.groupe.add(m); ME.anneaux.push({ m, t0: 0, actif: false, gros: 1 });
  }
}
function rc_detruire3D() {
  if (!ME.groupe) return;
  if (ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  if (ME.pierre && ME.pierre.material) ME.pierre.material.dispose();
  ME.anneaux.forEach(a => { if (a.m.material) a.m.material.dispose(); });
  if (ME.geos) for (const k in ME.geos) ME.geos[k].dispose();
  ME.groupe = null; ME.pierre = null; ME.geos = null; ME.anneaux = []; ME.vol = null;
}
function rc_anneau(x, z, t, gros) {
  const a = ME.anneaux[ME.bague++ % ME.anneaux.length]; if (!a) return;
  a.m.position.set(x, rc_niveau(x, z) + 0.05, z); a.t0 = t; a.actif = true; a.gros = gros || 1; a.m.visible = false;
}
function rc_majAnneaux(t) {
  for (const a of ME.anneaux) {
    if (!a.actif) continue;
    const age = t - a.t0;
    if (age < 0) continue;
    if (age > 1.8) { a.actif = false; a.m.visible = false; continue; }
    a.m.visible = true; a.m.scale.setScalar((0.3 + age * 1.5) * a.gros); a.m.material.opacity = 0.75 * (1 - age / 1.8);
  }
}
function rc_posVol(dist) { const d = dist + 1.0; return { x: ME.spot.x + ME.spot.dx * d, z: ME.spot.z + ME.spot.dz * d }; }   // le galet part un mètre devant le joueur (il ne cache pas le départ)

function rc_lancer() {
  if (!ME.actif || (ME.vol && !ME.vol.fini)) return;
  const d = rc_donnees(); if (!d) return;
  rc_creer3D(); if (!ME.groupe) return;
  const f = rc_force(), res = rc_calcul(ME.galet, ME.angle, f);
  ME.pierre.geometry = ME.geos[ME.galet]; ME.pierre.visible = true;
  // temps d'affichage de chaque contact (ralenti RAL)
  let t = 0; const ys = Math.max(rc_sol(ME.spot.x, ME.spot.z) + 1.1, rc_niveau(ME.spot.x, ME.spot.z) + 0.9);
  res.segs.forEach(s => { s.t0 = t; t += s.T * RAL; s.t1 = t; });
  // où le galet touche l'eau : si ce n'est plus de l'eau (l'autre rive), il s'arrête là
  for (let i = 0; i < res.segs.length; i++) {
    const p = rc_posVol(res.segs[i].x1);
    if (!rc_eau(p.x, p.z)) { res.segs.length = i + 1; res.fin = "rive"; res.rebonds = Math.max(0, i - (res.segs[0].premier ? 0 : 0)); res.rebonds = Math.max(0, i); break; }
  }
  res.dist = res.segs[res.segs.length - 1].x1; res.ys = ys; res.tfin = res.segs[res.segs.length - 1].t1;
  d.lancers = Math.min(99999, d.lancers + 1);
  ME.vol = { res, start: performance.now(), fini: false, anneauxFaits: 0 };
  const el = document.getElementById("rc_res"); if (el) el.textContent = "Le galet part...";
  const b = document.getElementById("rc_lancer"); if (b) b.disabled = true;
  const pn = document.getElementById("rc_pan"); if (pn) pn.classList.add("rc_vol");
}
function rc_finVol() {
  const v = ME.vol; if (!v || v.fini) return; v.fini = true;
  const r = v.res, d = rc_donnees(), n = r.rebonds; if (!d) return;
  const nom = GALETS[r.gal].court;
  let t = n === 0 ? "Plouf ! Aucun rebond." : n + (n > 1 ? " rebonds" : " rebond") + " ! Le galet est allé à environ " + Math.round(r.dist) + " m.";
  const raison = { plongeon: " Il est arrivé trop vite et trop piqué : il a plongé dans l'eau.", pente: " Il est arrivé trop piqué sur l'eau : il a coulé.", lent: n ? " Il a perdu toute sa vitesse : il coule doucement." : " Il était trop lent pour rebondir.", rive: " Il a atteint l'autre rive." }[r.fin] || "";
  t += raison;
  if (r.gal === "rond" && n <= 2) t += " Un galet rond n'a pas de face plate pour glisser : il coule vite. Essaie un galet plat !";
  else if (n <= 2 && r.fin !== "lent" && r.angle > 30) t += " Essaie un angle plus petit : on pense qu'autour de 20 degrés, ça marche bien.";
  else if (n <= 2 && r.fin === "lent" && r.f < 0.5) t += " Essaie plus de force.";
  let plus = "";
  if (n >= 1 && !d.premier) { d.premier = 1; rc_donner(PIECES_PREMIER); plus += " Premier rebond ! +" + PIECES_PREMIER + " pièces."; rc_sauf(() => ajouterAuJournal("J'ai fait rebondir un galet sur l'étang.")); }
  if (n > d.record) { const avant = d.record; d.record = Math.min(99, n); if (avant > 0 || n >= 2) plus += " Nouveau record : " + d.record + " !"; }
  if (n >= DEFI && !d.defi) { d.defi = 1; rc_donner(PIECES_DEFI); plus += " Défi réussi : " + DEFI + " rebonds ! +" + PIECES_DEFI + " pièces."; rc_sauf(() => ajouterAuJournal("J'ai fait " + n + " rebonds avec un galet " + nom + " sur l'étang.")); }
  plus += rc_trophee();
  rc_sauf(() => sauver());
  const el = document.getElementById("rc_res"), vr = document.getElementById("rc_rec"); if (el) el.textContent = t + plus;
  if (vr) vr.textContent = "Record : " + d.record;
  rc_sauf(() => VOIX.lire(t + plus, { origine: "ricochets" }));
  const b = document.getElementById("rc_lancer"); if (b) b.disabled = false;
  const pn = document.getElementById("rc_pan"); if (pn) pn.classList.remove("rc_vol");
  if (n >= 1) rc_sauf(() => sonEffet("soin"));
}
function rc_animer(t) {   // t : secondes d'affichage depuis le lancer
  const v = ME.vol, r = v.res, segs = r.segs; let i = 0;
  while (i < segs.length - 1 && t > segs[i].t1) i++;
  const s = segs[i], u = Math.max(0, Math.min(1, (t - s.t0) / Math.max(0.001, s.t1 - s.t0)));
  const dist = s.x0 + (s.x1 - s.x0) * u, p = rc_posVol(dist), eau = rc_niveau(p.x, p.z);
  let y = s.premier ? r.ys + (eau + 0.03 - r.ys) * u * u : eau + 0.04 + 4 * s.a * u * (1 - u);
  const apres = t - r.tfin;
  if (t >= r.tfin) {
    if (r.fin === "rive") y = eau + 0.05; else y = eau + 0.03 - Math.min(0.7, Math.max(0, apres) * 1.2);
    if (apres > (r.fin === "rive" ? 1.0 : 0.7)) ME.pierre.visible = false;
  }
  ME.pierre.scale.setScalar(3.5 + Math.min(3.5, dist * 0.2));   /* Codeur 177 : petit près du joueur, plus gros en s'éloignant (reste visible de loin) */
  ME.pierre.position.set(p.x, y, p.z); ME.pierre.rotation.y = t * 22; ME.pierre.rotation.z = r.gal === "plat" ? Math.sin(t * 3) * 0.08 : 0;
  // un anneau à chaque contact, au bon moment ; les rebonds comptés avancent avec eux
  while (v.anneauxFaits < segs.length) {
    const sg = segs[v.anneauxFaits]; if (t < sg.t1) break;
    const q = rc_posVol(sg.x1), dernier = v.anneauxFaits === segs.length - 1 && r.fin !== "rive";
    rc_anneau(q.x, q.z, sg.t1, dernier ? 1.8 : 1);
    if (dernier) rc_anneau(q.x, q.z, sg.t1 + 0.18, 1.1);
    v.anneauxFaits++;
    const el = document.getElementById("rc_cpt"); if (el) el.textContent = "Rebonds : " + Math.min(r.rebonds, v.anneauxFaits);
  }
  if (t >= r.tfin + (r.fin === "rive" ? 1.0 : 0.8)) rc_finVol();
}

// ---------- fenêtre (même style que les autres lieux, préfixe rc_) ----------
let fond = null, pan = null, cleFen = null, clePan = null, etatAvant = "pre";
function rc_css() {
  if (document.getElementById("rc_css")) return;
  const s = document.createElement("style"); s.id = "rc_css";
  s.textContent =
    "#rc_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,24,34,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#rc_boite{background:#eef4f6;color:#1c2a33;border-radius:16px;border:6px solid #3a86a8;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#rc_boite h2{margin:0 0 8px;text-align:center}.rc_p{margin:6px 0;line-height:1.45}.rc_s{font-size:.9em;opacity:.88}.rc_ok{color:#1f6a3a;font-weight:700}" +
    ".rc_liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:8px 0}" +
    ".rc_case{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px;border-radius:12px;background:#dcebf0;border:2px solid #9cc4d2;text-align:center;font:inherit;color:inherit;cursor:pointer;min-height:48px}.rc_case:focus{outline:3px solid #d58a1a}" +
    ".rc_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".rc_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#cfe3ea;color:#1c2a33}" +
    ".rc_b.rc_v{background:#1f6f94;color:#fff}.rc_b.rc_g{background:#66707a;color:#fff}.rc_b.rc_on{background:#1f6f94;color:#fff;box-shadow:0 0 0 3px #f2c14e}.rc_b[disabled]{opacity:.5;cursor:default}.rc_b:focus{outline:3px solid #d58a1a}" +
    "#rc_pan{position:fixed;left:0;right:0;margin:0 auto;bottom:8px;z-index:70;width:min(720px,calc(100vw - 16px));max-height:62vh;overflow:auto;box-sizing:border-box;background:#eef4f6;color:#1c2a33;border:4px solid #3a86a8;border-radius:14px;padding:8px 10px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)}" +
    "#rc_pan .rc_l{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:center;margin:4px 0}#rc_pan .rc_b{padding:6px 10px;min-height:44px}" +
    "#rc_pan .rc_ang{font-weight:700;min-width:5.2em;text-align:center}#rc_pan svg{flex:none;border-radius:8px;border:2px solid #9cc4d2;background:#dff1f7}" +
    ".rc_barre{position:relative;flex:1;min-width:120px;max-width:260px;height:22px;border-radius:11px;background:#cfd8dc;border:2px solid #4a5a64;overflow:hidden}.rc_barre i{position:absolute;left:0;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#5fb34a,#e8c23a,#d9553a)}" +
    "#rc_pan .rc_res{margin:4px 0 0;text-align:center;font-weight:600;line-height:1.35}#rc_pan .rc_cpt{font-weight:800}" +
    "html[class*=ts-] #rc_pan{zoom:var(--z,1);width:calc(min(720px,100vw - 16px) / var(--z,1));max-height:calc(62vh / var(--z,1))}" +
    "@media (max-height:520px) and (min-width:601px){#rc_pan.rc_vol .rc_l:not(:last-of-type){display:none}}" +   /* Codeur 177 : téléphone en paysage, le panneau (62 % de l'écran) cachait le galet : pendant le vol, seule la rangée Lancer / Fiches / Ranger reste */
    "@media (max-height:520px){#rc_pan{padding:4px 8px;bottom:4px}#rc_pan #rc_svg{display:none}#rc_pan .rc_l{margin:2px 0;gap:4px 6px}#rc_pan .rc_b{padding:2px 8px;min-height:40px}#rc_pan .rc_res{font-size:.85em;margin:2px 0 0;line-height:1.2}#rc_pan .rc_barre{height:16px;min-width:90px;max-width:180px}html[class*=ts-] #rc_pan{max-height:calc(46vh / var(--z,1))}}" +   /* Codeur 192 (N28-1) : écran bas (téléphone en paysage, texte agrandi) : panneau compact, sans le petit dessin de l'angle, pour que le galet et l'eau restent visibles */
    "@media (max-width:600px){#rc_pan{max-height:56vh;padding:6px 8px;bottom:4px;width:calc(100vw - 8px)}html[class*=ts-] #rc_pan{width:calc((100vw - 8px) / var(--z,1));max-height:calc(56vh / var(--z,1))}#rc_pan .rc_b{padding:4px 8px;font-size:.92em}#rc_boite{padding:12px}}";
  document.head.appendChild(s);
}
function rc_entrerEtat() { if (ME.enEtat) return; try { etatAvant = etat === "album" ? "pre" : etat; etat = "album"; ME.enEtat = true; } catch (e) { etatAvant = "pre"; } rc_sauf(() => { for (const k in touches) touches[k] = false; }); }
function rc_sortirEtat() { if (!ME.enEtat) return; ME.enEtat = false; try { etat = etatAvant; } catch (e) { /* rien */ } }
function rc_fermerFenetre() {
  if (!fond) return;
  window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; cleFen = null; ME.fenetre = false;
  rc_sauf(() => VOIX.arreter());
  if (!pan) rc_sortirEtat();
}
function rc_fenetre(titre, html, boutons, texteVoix, touchesF) {
  rc_css();
  if (pan) rc_fermerPanneau();
  if (fond) { window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; }
  rc_entrerEtat(); ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "rc_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "rc_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "rc_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "rc_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    bt.addEventListener("click", x.f); nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "rc_b rc_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "ricochets" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "rc_b rc_g"; fer.id = "rc_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => rc_fermerFenetre()); nav.appendChild(fer);
  cleFen = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); rc_fermerFenetre(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleFen, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function rc_versCarnet() {
  rc_fermerFenetre(); rc_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "ricochets"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- règles du jour, fenêtre de départ, fiches ----------
function rc_refus() {   // null si on peut lancer, sinon la raison (vraie et douce)
  const s = rc_saison(), h = rc_heure(), m = rc_meteo();
  if (m === "orage") return "Il y a de l'orage : on s'éloigne de l'eau et on rentre au sec. On lancera des galets plus tard !";
  if (h < 7 || h >= 20) return "Il fait trop sombre pour bien regarder s'il y a quelqu'un en face. On lancera des galets demain, de jour !";
  if (s === "printemps") return "Au printemps, l'eau de l'étang est pleine d'œufs de grenouille et de têtards, très fragiles : on ne lance rien dedans. Reviens en été, en automne ou en hiver !";
  if (s === "hiver" && (m === "neige" || h < 10)) return "L'eau est peut-être gelée : on ne lance rien et on ne marche jamais sur la glace. Reviens quand il fait plus doux !";
  return null;
}
function ricochetsOuvrir() {
  const d = rc_donnees(); if (!d || !ME.spot) return;
  const raison = rc_refus(); if (raison) { rc_msg(raison, 7500); return; }
  const dx = ME.spot.dx, dz = ME.spot.dz;
  rc_sauf(() => { cap = Math.atan2(dx, dz); inclinaison = (window.innerHeight > window.innerWidth) ? 0.55 : 0.35; });   // on se tourne vers l'eau ; caméra plus haute (derrière le joueur, elle regarde l'eau par-dessus sa tête ; téléphone debout : plus haut, le panneau cache le bas)
  ME.attente = 0.8;   // la caméra a le temps de suivre, puis la fenêtre s'ouvre (voir majRicochets)
}
function rc_intro() {
  const d = rc_donnees(); if (!d) return;
  rc_fenetre("Les ricochets",
    "<p class='rc_p'>On lance un galet plat sur l'eau : s'il arrive presque à plat et assez vite, il rebondit plusieurs fois. Tu choisis le galet, l'angle et la force.</p>" +
    "<p class='rc_p'><b>Avant de lancer, on regarde :</b> personne en face (dans l'eau ou sur l'autre rive), aucun oiseau ni animal près du bord. Jamais vers quelqu'un ni vers un animal. Un adulte reste près de l'eau.</p>" +
    "<p class='rc_p rc_ok'>" + esc(rc_defiTxt(d)) + "</p><p class='rc_p rc_s'>Dans le jeu, le coin est loin du ponton de la mare et des pistes, sans têtards ni oiseaux tout près.</p>",
    [{ t: "J'ai regardé : personne en face, aucun animal. On joue ! (1)", cl: "rc_v", f: () => rc_panneau() }, { t: "Les fiches (2)", f: () => rc_fiches() }],
    "Les ricochets. On lance un galet plat sur l'eau. Avant de lancer, on regarde : personne en face, aucun animal. Jamais vers quelqu'un ni vers un animal.",
    { "1": () => rc_panneau(), "2": () => rc_fiches() });
}
function rc_fiches() {
  const d = rc_donnees(); if (!d) return;
  rc_fenetre("Les fiches des ricochets", "<p class='rc_p'>Trois petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + rc_nbFiches(d) + " sur 3).</p><div class='rc_liste' id='rc_liste'></div>",
    [{ t: "Aller lancer (1)", cl: "rc_v", f: () => rc_intro() }, { t: "Voir le carnet (2)", f: () => rc_versCarnet() }],
    "Les fiches des ricochets. Pourquoi un galet rebondit, galet plat ou galet rond, lancer en sécurité.", { "1": () => rc_intro(), "2": () => rc_versCarnet() });
  const z = document.getElementById("rc_liste");
  if (z) FICHES.forEach(F => {
    const b = document.createElement("button"); b.type = "button"; b.className = "rc_case"; b.innerHTML = "<b>" + esc(F.nom) + "</b><span class='rc_s'>" + (d.vues[F.id] ? "déjà lue" : "à lire : +" + PIECES_FICHE + " pièces") + "</span>";
    b.addEventListener("click", () => rc_fiche(F.id)); z.appendChild(b);
  });
}
function rc_fiche(id) {
  const d = rc_donnees(), F = FICHE_ID[id]; if (!d || !F) return;
  let plus = "";
  if (!d.vues[id]) { d.vues[id] = 1; rc_donner(PIECES_FICHE); plus = "Nouvelle fiche dans le carnet ! +" + PIECES_FICHE + " pièces." + rc_trophee(); rc_sauf(() => ajouterAuJournal("J'ai lu la fiche des ricochets : " + F.nom.toLowerCase() + ".")); rc_sauf(() => sauver()); }
  rc_fenetre(F.nom, (plus ? "<p class='rc_p rc_ok' role='status'>" + esc(plus) + "</p>" : "") + "<p class='rc_p'>" + esc(F.s) + "</p>",
    [{ t: "Les autres fiches (1)", cl: "rc_v", f: () => rc_fiches() }, { t: "Aller lancer (2)", f: () => rc_intro() }], F.nom + ". " + F.s, { "1": () => rc_fiches(), "2": () => rc_intro() });
}

// ---------- le panneau de jeu (en bas de l'écran : on garde la vue sur l'eau) ----------
function rc_force() {
  if (!ME.auto) return ME.fm;
  const p = (performance.now() / 1900) % 1; return p < 0.5 ? p * 2 : 2 - 2 * p;
}
function rc_svgAngle() {
  const a = ME.angle * Math.PI / 180, L = 34, x = 46, ex = x - Math.cos(a) * L, ey = 34 - Math.sin(a) * L;
  return "<svg width='86' height='46' viewBox='0 0 86 46' role='img' aria-label='Dessin : le galet arrive sur l&#8217;eau avec un angle de " + ME.angle + " degrés'><rect x='0' y='34' width='86' height='12' fill='#6aa9c9'/><line x1='" + x + "' y1='34' x2='" + ex + "' y2='" + ey + "' stroke='#555' stroke-width='3' stroke-linecap='round'/><circle cx='" + ex + "' cy='" + ey + "' r='4' fill='#8c8c86' stroke='#444'/></svg>";
}
function rc_texte(id, t) { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; }
function rc_majPanneau() {
  const g = (id) => document.getElementById(id);
  const bp = g("rc_g_plat"), br = g("rc_g_rond"); if (bp) { bp.classList.toggle("rc_on", ME.galet === "plat"); bp.setAttribute("aria-pressed", ME.galet === "plat"); }
  if (br) { br.classList.toggle("rc_on", ME.galet === "rond"); br.setAttribute("aria-pressed", ME.galet === "rond"); }
  rc_texte("rc_ang", "Angle : " + ME.angle + "°");
  const s = g("rc_svg"); if (s && s.getAttribute("data-a") !== String(ME.angle)) { s.setAttribute("data-a", ME.angle); s.innerHTML = rc_svgAngle(); }
  rc_texte("rc_mode", ME.auto ? "Force : la barre bouge (3)" : "Force : je la règle (3)");
  const fm = g("rc_fm"); if (fm) fm.style.display = ME.auto ? "none" : "";
  rc_texte("rc_fv", "Force : " + Math.round(rc_force() * 100) + " %");
}
function rc_panneau() {
  const d = rc_donnees(); if (!d || !ME.spot) return;
  rc_css();
  const r = rc_refus(); if (r) { rc_fermerFenetre(); rc_msg(r, 7000); return; }
  rc_fermerFenetre();
  if (pan) return;
  rc_entrerEtat(); ME.actif = true;
  ME.auto = !rc_sauf(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  pan = document.createElement("div"); pan.id = "rc_pan"; pan.setAttribute("role", "region"); pan.setAttribute("aria-label", "Réglages du lancer de galet");
  pan.innerHTML =
    "<div class='rc_l'><button type='button' class='rc_b' id='rc_g_plat'>Galet plat (1)</button><button type='button' class='rc_b' id='rc_g_rond'>Galet rond (2)</button>" +
    "<button type='button' class='rc_b' id='rc_am' aria-label='Angle plus petit'>− 5°</button><span class='rc_ang' id='rc_ang' aria-live='polite'></span><button type='button' class='rc_b' id='rc_ap' aria-label='Angle plus grand'>+ 5°</button><span id='rc_svg'></span></div>" +
    "<div class='rc_l'><button type='button' class='rc_b' id='rc_mode'></button><span class='rc_barre' aria-hidden='true'><i id='rc_bi'></i></span><span id='rc_fv' style='font-weight:700;min-width:5.5em'></span>" +
    "<span id='rc_fm'><button type='button' class='rc_b' id='rc_fmm' aria-label='Moins de force'>−</button> <button type='button' class='rc_b' id='rc_fmp' aria-label='Plus de force'>+</button></span></div>" +
    "<div class='rc_l'><button type='button' class='rc_b rc_v' id='rc_lancer'>Lancer ! (Espace)</button><button type='button' class='rc_b' id='rc_fi'>Fiches (4)</button><button type='button' class='rc_b rc_g' id='rc_ranger'>Ranger (Échap)</button></div>" +
    "<p class='rc_res' id='rc_res' role='status' aria-live='polite'>Choisis ton galet, l'angle (« on pense qu'autour de 20 degrés, ça marche bien »), puis appuie sur Lancer au bon moment.</p>" +
    "<p class='rc_res'><span class='rc_cpt' id='rc_cpt'>Rebonds : 0</span> · <span id='rc_rec'>Record : " + d.record + "</span></p>";
  document.body.appendChild(pan);
  const g = id => document.getElementById(id);
  const gal = k => { ME.galet = k; rc_majPanneau(); }, ang = dd => { ME.angle = Math.max(5, Math.min(60, ME.angle + dd)); rc_majPanneau(); }, mode = () => { ME.auto = !ME.auto; rc_majPanneau(); };
  g("rc_g_plat").addEventListener("click", () => gal("plat")); g("rc_g_rond").addEventListener("click", () => gal("rond"));
  g("rc_am").addEventListener("click", () => ang(-5)); g("rc_ap").addEventListener("click", () => ang(5));
  g("rc_mode").addEventListener("click", mode);
  g("rc_fmm").addEventListener("click", () => { ME.fm = Math.max(0.1, Math.round((ME.fm - 0.1) * 10) / 10); rc_majPanneau(); });
  g("rc_fmp").addEventListener("click", () => { ME.fm = Math.min(1, Math.round((ME.fm + 0.1) * 10) / 10); rc_majPanneau(); });
  g("rc_lancer").addEventListener("click", () => rc_lancer());
  g("rc_fi").addEventListener("click", () => rc_fiches());
  g("rc_ranger").addEventListener("click", () => rc_fermerPanneau());
  clePan = function (e) {
    const k = e.key, cib = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(cib)) return;
    let fait = true;
    if (k === "Escape") rc_fermerPanneau();
    else if (k === "1") gal("plat"); else if (k === "2") gal("rond"); else if (k === "3") mode(); else if (k === "4") rc_fiches();
    else if (k === "ArrowLeft" || k === "a" || k === "q") ang(-5); else if (k === "ArrowRight" || k === "d") ang(5);
    else if (k === "ArrowDown") { if (!ME.auto) { ME.fm = Math.max(0.1, Math.round((ME.fm - 0.1) * 10) / 10); rc_majPanneau(); } }
    else if (k === "ArrowUp") { if (!ME.auto) { ME.fm = Math.min(1, Math.round((ME.fm + 0.1) * 10) / 10); rc_majPanneau(); } }
    else if (k === "e" || k === "E" || ((k === " " || k === "Enter") && cib !== "BUTTON")) rc_lancer();
    else fait = false;
    if (fait) { e.preventDefault(); e.stopPropagation(); } else if (!(k === " " || k === "Enter" || k === "Tab")) e.stopPropagation();
  };
  window.addEventListener("keydown", clePan, true);
  rc_majPanneau();
  g("rc_lancer").focus();
}
function rc_fermerPanneau() {
  if (pan) { window.removeEventListener("keydown", clePan, true); pan.remove(); pan = null; clePan = null; }
  ME.actif = false; rc_detruire3D();
  if (!fond) rc_sortirEtat();
}

// ---------- chaque image ----------
function majRicochets(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = rc_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; if (pan) rc_fermerPanneau(); }
  if (!ME.cherche) {   // le coin est cherché UNE fois, après la mare et les pistes
    ME.cherche = true; rc_sauf(() => lieuxEssais().forcer()); ME.spot = rc_chercher() || null; return;
  }
  if (ME.attente >= 0) { ME.attente -= (dt || 0.016); if (ME.attente < 0) { ME.attente = -1; rc_intro(); } }
  if (!ME.actif) return;
  const now = performance.now() / 1000;
  if (ME.vol && !ME.vol.fini) { rc_animer((performance.now() - ME.vol.start) / 1000); }
  if (ME.groupe) rc_majAnneaux(ME.vol ? (performance.now() - ME.vol.start) / 1000 : 0);
  if (now - ME.dernier > 0.12) {
    ME.dernier = now; rc_majPanneau();
    const bi = document.getElementById("rc_bi"); if (bi) bi.style.width = Math.round(rc_force() * 100) + "%";
    if (now - ME.derniereM > 1) { ME.derniereM = now; const r = rc_meteo() === "orage" ? "Il y a de l'orage : on range tout et on s'éloigne de l'eau !" : (rc_heure() < 7 || rc_heure() >= 20 ? "Il fait trop sombre : on range les galets." : null); if (r) { rc_fermerPanneau(); rc_msg(r, 7000); } }
  }
}
function ricochetsProche(p) {
  if (!ME.pret || !p || !ME.spot || ME.fenetre || ME.actif || ME.attente >= 0) return null;
  if (Math.hypot(p.x - ME.spot.x, p.z - ME.spot.z) > RAYON_E) return null;
  return { texte: "Appuie sur E pour lancer des galets sur l'eau (ricochets)", faire: () => ricochetsOuvrir() };
}
function construireRicochets(scene, monde) {
  if (pan) rc_fermerPanneau(); if (fond) rc_fermerFenetre();
  rc_detruire3D();
  ME.scene = scene; ME.monde = monde; ME.spot = null; ME.cherche = false; ME.laPartie = null; ME.fenetre = false; ME.actif = false; ME.attente = -1; ME.pret = true;
}

// ---------- l'onglet « Ricochets » du carnet ----------
function ricochetsHtml() {
  const d = rc_donnees();
  let h = "<div id='rc_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🪨 Les ricochets</h3><button type='button' class='k_btn' onclick='ricochetsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les ricochets apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Dans un coin de l'étang, loin du ponton de la mare, appuie sur E pour lancer des galets sur l'eau : choisis un galet plat ou rond, l'angle et la force. Pas au printemps (œufs et têtards), ni la nuit, ni par orage.</p>";
  h += "<p><b>" + esc(rc_defiTxt(d)) + "</b> · Lancers : " + d.lancers + " · Record : " + d.record + " rebond" + (d.record > 1 ? "s" : "") + ".</p>";
  FICHES.forEach(F => {
    const v = !!d.vues[F.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a'><b>" + esc(F.nom) + "</b><br>" + (v ? esc(F.s) : "Fiche à lire au bord de l'étang (+" + PIECES_FICHE + " pièces).") + "</div>";
  });
  return h + "<p style='font-size:.9em'>" + esc(SECU) + "</p></div>";
}
function ricochetsEcouter() { rc_sauf(() => { const el = document.getElementById("rc_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ricochets" }); }); }

function ricochetsEssais() {
  return { pret: ME.pret, donnees: rc_donnees(), fenetre: ME.fenetre, actif: ME.actif, spot: ME.spot, pos: ME.spot ? [{ x: ME.spot.x, z: ME.spot.z }] : [], objets: ME.groupe ? 1 + ME.groupe.children.length : 0, calcul: rc_calcul, refus: rc_refus,
    regler: (g, a, f) => { if (g) ME.galet = g; if (a != null) ME.angle = a; if (f != null) { ME.auto = false; ME.fm = f; } rc_majPanneau(); }, lancer: rc_lancer, vol: () => ME.vol, intro: rc_intro, panneau: rc_panneau, fiches: rc_fiches, fiche: rc_fiche, fermer: rc_fermerPanneau };
}

window.construireRicochets = construireRicochets; window.majRicochets = majRicochets; window.ricochetsProche = ricochetsProche; window.ricochetsOuvrir = ricochetsOuvrir;
window.ricochetsHtml = ricochetsHtml; window.ricochetsEcouter = ricochetsEcouter; window.ricochetsComplet = ricochetsComplet; window.ricochetsEssais = ricochetsEssais;
})();
