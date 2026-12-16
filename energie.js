// energie.js : LE MOULIN ET L'ÉOLIENNE (A-FAIRE, Codeur 142).
// Un petit moulin à eau sur la rivière (roue à aubes qui tourne avec le courant, plus vite après la pluie) et une petite éolienne près du village du pré
// (pales qui tournent selon le vent du jeu, immobiles sans vent). Morgan, une personne du village, explique en mots simples : l'eau qui coule et le vent poussent
// une roue ; autrefois la roue faisait tourner une meule pour moudre le grain en farine ; aujourd'hui une roue peut faire tourner un alternateur qui produit de
// l'électricité ; ce sont des énergies qui se renouvellent. Petit jeu « Allume les lampes du village » (3 manches : selon le vent et la rivière, quelle machine
// utiliser ; une erreur est expliquée, sans pénalité). De nuit, 3 lampadaires du village s'allument doucement (matériau lumineux + halo, aucune vraie lumière).
// SÉCURITÉ : on ne s'approche jamais d'une roue qui tourne, on ne grimpe jamais à une éolienne, on ne touche ni poteau ni fil électrique ; au bord de la rivière : avec un adulte.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireEnergie(scene, monde) ; majEnergie(dt, t, joueurPos) ; energieProche(p) -> null ou { texte, faire } ; ouvrirEnergie()
//   energieHtml() / energieEcouter() : onglet « Énergie » du carnet ; energieComplet(partie) : trophée ; energieRetirerObstacles() ; energieEssais()
// DONNÉES : partie.energie = { v, eau (mémoire de la pluie, 0 à 1), vues: { eau, vent, meule, alternateur, renouv, secu : 1 }, n (jeux finis), der (jour de la dernière récompense),
//   lampes (jour où les lampes ont été allumées par le jeu), bravo }. Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FICHE = 3, PIECES_JEU = 20, PIECES_REJEU = 5;
const SEUIL_VENT = 1.8, SEUIL_ARRET = 4.7, SEUIL_EAU = 0.9;
const SECURITE = "On ne s'approche jamais d'une roue qui tourne, on ne grimpe jamais sur une éolienne, on ne touche jamais un poteau ni un fil électrique. Au bord de la rivière, toujours avec un adulte.";
const VENTS = ["calme", "petite brise", "brise", "vent modéré", "vent fort", "vent très fort"];
const PAGES = [
  { id: "eau", t: "Le moulin à eau", s: "Bonjour, je suis Morgan, je m'occupe du moulin et de l'éolienne. Regarde la rivière : elle coule toujours dans le même sens, en descendant. Dans le moulin, une grande roue en bois a des palettes qu'on appelle des aubes. L'eau qui coule pousse les aubes, et la roue tourne. Plus le courant est fort, plus la roue tourne vite. Après de grosses pluies la rivière coule plus fort ; en été, elle est souvent plus basse et plus calme, alors la roue tourne plus doucement." },
  { id: "vent", t: "L'éolienne", s: "Le vent, c'est de l'air qui bouge. Il pousse les pales de l'éolienne, comme tu pousses un moulinet en papier, et elles tournent. Sans vent, rien ne bouge. L'éolienne se tourne face au vent, comme une girouette. Quand le vent est trop fort, on arrête les vraies éoliennes pour les protéger. Les petites éoliennes comme la nôtre sont posées là où le vent souffle souvent : dans les champs, sur les collines, au bord de la mer." },
  { id: "meule", t: "Autrefois : la meule et la farine", s: "Il y a très longtemps, la roue du moulin faisait tourner une grosse meule en pierre. Le grain de blé était écrasé entre deux meules, et ça faisait de la farine. Avec la farine, on fait du pain, des galettes, des gâteaux. Il y avait des moulins à eau près des rivières et des moulins à vent sur les collines. La roue faisait le travail que les gens faisaient avant avec leurs bras." },
  { id: "alternateur", t: "Aujourd'hui : de l'électricité", s: "Aujourd'hui, une roue qui tourne peut faire tourner un alternateur. C'est une machine qui contient des aimants et du fil de cuivre : quand elle tourne, elle produit de l'électricité. Des fils spéciaux amènent ensuite cette électricité jusqu'aux maisons et aux lampes. Les grandes éoliennes et les centrales sur les rivières fonctionnent comme ça. Dans le jeu, c'est ce qui allume les lampes du village." },
  { id: "renouv", t: "Des énergies qui se renouvellent", s: "L'eau qui coule et le vent reviennent toujours : la pluie remplit les rivières et le soleil fait bouger l'air, jour après jour. On dit que ce sont des énergies renouvelables, parce qu'elles ne s'épuisent pas quand on les utilise. Mais elles ne sont pas toujours là : un jour sans vent, l'éolienne ne donne rien ; un été sec, la rivière donne peu. C'est pour ça qu'on utilise plusieurs sources, et qu'on évite de gaspiller : on éteint la lumière en sortant d'une pièce !" },
  { id: "secu", t: "La sécurité d'abord", s: "Une roue de moulin qui tourne est forte : elle peut attraper un vêtement ou un doigt, alors on reste à distance, derrière la barrière. On ne grimpe jamais sur une éolienne, même à l'arrêt. On ne touche jamais un poteau ni un fil électrique, même par terre ou cassé : on s'éloigne et on prévient un adulte. Et au bord de la rivière, on y va toujours avec un adulte : on ne se penche pas, car le courant peut être fort et le bord glissant." },
];
const FICHES_ID = PAGES.map(p => p.id);

// ---------- petits outils ----------
function en_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function en_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function en_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function en_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function en_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function nombre(v, a, b, def) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : def; }
function en_fus(g) { en_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function en_jour() { const a = en_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function en_heure() { const a = en_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function en_saison() { const a = en_amb(); return (a && en_sauf(() => a.saisonNom())) || en_sauf(() => saisonActuelle()) || "printemps"; }

function en_donnees() {
  const p = en_partie(); if (!p) return null;
  let d = p.energie;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.energie = {};
  d.v = 1;
  d.eau = nombre(d.eau, 0, 1, 0.15);
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (FICHES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.n = entier(d.n, 0, 99999);
  d.der = (typeof d.der === "number" && isFinite(d.der)) ? Math.floor(d.der) : -1;
  d.lampes = (typeof d.lampes === "number" && isFinite(d.lampes)) ? Math.floor(d.lampes) : -1;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function energieComplet(p) { try { return !!p && !!p.energie && (p.energie.n | 0) >= 1 && FICHES_ID.every(k => p.energie.vues && p.energie.vues[k]); } catch (e) { return false; } }
function en_nbVues(d) { return d ? FICHES_ID.filter(k => d.vues[k]).length : 0; }
function en_donner(n) { const p = en_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; en_sauf(() => majEquipe()); en_sauf(() => sonEffet("piece")); } }
function en_trophee() {
  let tro = ""; const p = en_partie();
  en_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function en_fiche(id) {
  const d = en_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; en_donner(PIECES_FICHE);
  en_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)";
}

// ---------- ce que font la rivière et le vent (calculé : saison, pluie récente, météo du jeu) ----------
const ENV = { ff: 1, deg: 255, v: 0.9, force: null, pluie: false };
function en_meteoMoulin() {
  const a = en_amb(); if (!a) return "beau";
  const m = en_sauf(() => (ME.moulin ? a.meteoA(ME.moulin.x, ME.moulin.z) : a.meteoActuelle()));
  return m || "beau";
}
function en_vitesseEau(d) {
  const base = { printemps: 0.95, hiver: 0.9, automne: 0.8, "été": 0.5 }[en_saison()];
  return (isFinite(base) ? base : 0.8) + (d ? d.eau : 0.15) * 0.9;
}
function en_ventNow() {   // force du vent du jeu (même calcul que la station météo si elle existe)
  const r = en_sauf(() => meteoEssais().mesures());
  if (r && isFinite(r.ff)) return { ff: r.ff, deg: isFinite(r.deg) ? r.deg : 255 };
  const sec = en_partie() && isFinite(en_partie().secondes) ? en_partie().secondes : 0;
  const f = 1.0 + 0.9 * Math.sin(sec / 260) + 0.45 * Math.sin(sec / 57 + 2);
  return { ff: Math.max(0, Math.min(5, f)), deg: 255 + 70 * Math.sin(sec / 700) };
}
function en_actualiser() {   // une fois par seconde réelle
  const d = en_donnees(); if (!d) return;
  const a = en_amb();
  const m = en_meteoMoulin(), vit = a && isFinite(a.vitesseJour) ? a.vitesseJour : 0;   // heures de jeu par seconde réelle
  if (m === "pluie" || m === "orage") d.eau = Math.min(1, d.eau + 0.4 * vit * (m === "orage" ? 1.3 : 1));
  else d.eau = Math.max(0, d.eau - 0.05 * vit);
  ENV.pluie = d.eau > 0.35;
  const w = en_ventNow();
  ENV.ff = w.ff; ENV.deg = w.deg; ENV.v = en_vitesseEau(d);
  if (ENV.force) { if (isFinite(ENV.force.ff)) ENV.ff = ENV.force.ff; if (isFinite(ENV.force.v)) ENV.v = ENV.force.v; if (isFinite(ENV.force.deg)) ENV.deg = ENV.force.deg; }
}
function en_ventBon(ff) { return ff >= SEUIL_VENT && ff < SEUIL_ARRET; }
function en_eauBon(v) { return v >= SEUIL_EAU; }
function en_courantNom(v) { return v < 0.45 ? "courant très doux" : v < 0.9 ? "courant tranquille" : v < 1.25 ? "courant vif" : "courant fort"; }
function en_ventNom(ff) { return VENTS[entier(Math.round(ff), 0, 5)]; }
function en_omegaRoue(v) { return 0.25 + 0.8 * v; }
function en_omegaPales(ff) { return ff < 0.4 || ff >= SEUIL_ARRET ? 0 : 0.3 + 0.5 * ff; }
function en_rotY(deg) { const a = deg * Math.PI / 180; return Math.atan2(Math.cos(a), Math.sin(a)); }   // l'axe +x local pointe vers la direction (nord = -z, est = +x)

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function en_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function en_geo(k, f) { return GE[k] || (GE[k] = f()); }
function en_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function en_boite(w, h, d, c, x, y, z) { return en_mesh(en_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), en_mat(c), x, y, z); }
function en_cyl(rh, rb, h, c, x, y, z, seg) { return en_mesh(en_geo("c" + rh + "," + rb + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(rh, rb, h, seg || 8, 1)), en_mat(c), x, y, z); }
const BOIS = 0x8a5a2b, BOIS_CLAIR = 0xb88a52, MUR = 0xe2d2b0, TOIT = 0x9a4a30, PIERRE = 0xa8a8a0, BLANC = 0xf4f4f0, GRIS = 0x8a929a;
let LUM = null;   // matériau lumineux partagé (fenêtre du moulin + 3 lampes)
const LUM_OFF = new THREE.Color(0x585d66), LUM_ON = new THREE.Color(0xffe08a);
function en_lum() { return LUM || (LUM = new THREE.MeshBasicMaterial({ color: LUM_OFF.clone() })); }
let HALO_TEX = null;
function en_halo() {
  if (!HALO_TEX) {
    const c = document.createElement("canvas"); c.width = 64; c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, "rgba(255,226,140,.95)"); gr.addColorStop(0.35, "rgba(255,210,110,.4)"); gr.addColorStop(1, "rgba(255,200,100,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    HALO_TEX = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALO_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
  s.scale.set(2.6, 2.6, 1); s.visible = false;
  return s;
}
function en_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(235,246,255,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#3a7a9a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#1c2f44"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.4, (w || 2.4) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const ME_V = new THREE.Vector3();
function en_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(ME_V);
    const dd = camera.position.distanceTo(ME_V);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 55;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false,
  eoli: null, moulin: null, morgan: null, panneau: null, lampes: [], halos: [], niveau: 0, grM: null, grE: null, roue: null, rotor: null, yaw: null, degAff: 255, t: 0, sens: 1 };

function en_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = en_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]]) if (Math.abs(en_sol(x + dx, z + dz) - h0) > 0.45) return false;
  return true;
}
function en_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  en_sauf(() => ajoute(potagerEssais().pos)); en_sauf(() => ajoute(pepiniereEssais().table));
  en_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  en_sauf(() => ajoute(fetesEssais().spot)); en_sauf(() => ajoute(feucampEssais().pos)); en_sauf(() => ajoute(etatRefuge().centre));
  en_sauf(() => ajoute(fermeEssais().pos)); en_sauf(() => ajoute(meteoEssais().pos)); en_sauf(() => ajoute(nocturneEssais().pos)); en_sauf(() => ajoute(solEssais().c));
  en_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  en_sauf(() => ajoute(mareEssais().pos));
  return L;
}
function en_placeEolienne(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = en_autresLieux();
  for (const [r0, r1, ecart] of [[18, 46, 15], [16, 74, 10]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.61 + 3.3, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart)) continue;
      if (en_libre(x, z, 7.5)) return { x, z };
    }
  }
  return { x: vil.x + 24, z: vil.z + 20 };
}

// ---------- le moulin : placé au bord de la rivière (repère local : x = le long de la rive, z = vers la terre, origine = centre de la roue, à la surface de l'eau) ----------
const RIV = [[-63, 198], [-59, 227], [-41, 256], [-25, 284], [-34, 317], [-29, 346], [-22, 374]];
function en_cadre(W, u) {   // repère local -> monde
  const X = { x: u.z, z: -u.x };
  return (lx, lz) => ({ x: W.x + lx * X.x + lz * u.x, z: W.z + lx * X.z + lz * u.z });
}
function en_placeMoulin(monde) {
  const eau = (x, z) => { try { return monde.dansLEau(x, z); } catch (e) { return false; } };
  for (const k of [1, 2, 4, 3]) for (const t of [0.5, 0.3, 0.7]) {
    const A = RIV[k], B = RIV[k + 1], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const dx = (B[0] - A[0]) / len, dz = (B[1] - A[1]) / len, C = { x: A[0] + (B[0] - A[0]) * t, z: A[1] + (B[1] - A[1]) * t };
    if (Math.hypot(C.x + 33, C.z - 270) < 16) continue;   // pas près du pont
    for (const s of [1, -1]) {
      const u = { x: -dz * s, z: dx * s };
      let L = -1;
      for (let l = 0.5; l < 14; l += 0.25) if (!eau(C.x + u.x * l, C.z + u.z * l) && !eau(C.x + u.x * (l + 0.6), C.z + u.z * (l + 0.6)) && !eau(C.x + u.x * (l + 1.2), C.z + u.z * (l + 1.2))) { L = l; break; }
      if (L < 0 || !eau(C.x, C.z)) continue;
      const W = { x: C.x + u.x * (L - 0.6), z: C.z + u.z * (L - 0.6) }, lw = en_cadre(W, u);
      const maison = lw(0, 3.0), pan = lw(3.6, 4.6);
      let bon = true;
      for (const q of [maison, lw(-1.6, 1.6), lw(1.6, 1.6), lw(-1.6, 4.4), lw(1.6, 4.4), pan, lw(0, 6)]) {
        if (eau(q.x, q.z) || Math.abs(q.x) > monde.taille - 8) { bon = false; break; }
        for (const o of monde.obstacles || []) { const rr = (o.r || 1) + 0.8; if ((q.x - o.x) * (q.x - o.x) + (q.z - o.z) * (q.z - o.z) < rr * rr) { bon = false; break; } }
        if (!bon) break;
      }
      if (!bon || Math.abs(en_sol(maison.x, maison.z) - en_sol(lw(0, 1.6).x, lw(0, 1.6).z)) > 1.2) continue;
      return { W, u, flux: { x: dx, z: dz } };
    }
  }
  return null;
}
function en_construireMoulin() {
  const P = en_placeMoulin(ME.monde); if (!P) { ME.moulin = null; return; }
  const { W, u } = P, lw = en_cadre(W, u), X = { x: u.z, z: -u.x };
  const eauY = en_sauf(() => ME.monde.niveauEau(W.x, W.z)), Y0 = isFinite(eauY) ? eauY : en_sol(W.x, W.z) - 0.3;
  const g = new THREE.Group(); g.position.set(W.x, Y0, W.z); g.rotation.y = Math.atan2(u.x, u.z);
  const m0 = lw(0, 3.0), hy = Math.max(0.1, en_sol(m0.x, m0.z) - Y0);
  const fix = new THREE.Group();
  // la maison du moulin : murs, base en pierre, toit à deux pentes (le faîte suit la rive), porte, sacs, meule posée à plat
  fix.add(en_boite(3.0, 3.2, 3.0, MUR, 0, hy + 0.8, 3.0)); fix.add(en_boite(3.2, 0.7, 3.2, PIERRE, 0, hy - 0.05, 3.0));
  for (const s of [-1, 1]) { const r = en_boite(3.5, 0.12, 1.95, TOIT, 0, hy + 2.85, 3.0 + s * 0.85); r.rotation.x = s * 0.55; fix.add(r); }
  fix.add(en_boite(3.3, 0.2, 0.2, 0x7a3a24, 0, hy + 3.2, 3.0));
  fix.add(en_boite(0.7, 1.4, 0.06, BOIS, -0.7, hy + 0.8, 4.52)); fix.add(en_boite(0.05, 0.05, 0.05, 0xd8c040, -0.45, hy + 0.8, 4.57));
  fix.add(en_cyl(0.55, 0.55, 0.14, 0xb4b4ac, 2.4, hy + 0.07, 3.8, 14)); fix.add(en_cyl(0.1, 0.1, 0.16, 0x6a6a64, 2.4, hy + 0.1, 3.8, 8));
  fix.add(en_boite(0.45, 0.55, 0.32, 0xe8dcc0, 2.3, hy + 0.28, 5.0)); fix.add(en_boite(0.45, 0.5, 0.32, 0xe8dcc0, 2.9, hy + 0.25, 4.8));
  // l'axe de la roue entre dans le mur (côté rivière), 2 petits supports en bois
  fix.add(en_mesh(en_geo("axeM", () => { const q = new THREE.CylinderGeometry(0.1, 0.1, 1.9, 8); q.rotateX(Math.PI / 2); return q; }), en_mat(0x5a3a1c), 0, 1.1, 0.95));
  fix.add(en_boite(0.12, 1.4, 0.12, BOIS, -1.35, 0.7, 0.85)); fix.add(en_boite(0.12, 1.4, 0.12, BOIS, 1.35, 0.7, 0.85));
  // le petit panneau d'explication, loin de la roue
  const ps = lw(3.6, 4.6), py = en_sol(ps.x, ps.z) - Y0;
  fix.add(en_boite(0.1, 1.1, 0.1, BOIS, 3.6, py + 0.55, 4.6)); fix.add(en_boite(0.9, 0.6, 0.06, BOIS_CLAIR, 3.6, py + 1.15, 4.6));
  fix.add(en_boite(0.7, 0.04, 0.02, 0x4a3a2a, 3.6, py + 1.28, 4.64)); fix.add(en_boite(0.5, 0.04, 0.02, 0x4a3a2a, 3.6, py + 1.12, 4.64));
  en_fus(fix); g.add(fix);
  // fenêtre lumineuse (la nuit, quelqu'un a allumé)
  g.add(en_mesh(en_geo("fenM", () => new THREE.BoxGeometry(0.55, 0.55, 0.04)), en_lum(), 0.7, hy + 1.5, 4.52));
  // la roue (une seule pièce fusionnée qui tourne)
  const roue = new THREE.Group(); roue.position.set(0, 1.1, 0);
  const R = 1.5;
  for (const z of [-0.3, 0.3]) {
    roue.add(en_mesh(en_geo("rim", () => new THREE.TorusGeometry(R, 0.05, 5, 18)), en_mat(BOIS), 0, 0, z));
    for (let k = 0; k < 4; k++) { const sp = en_boite(R * 2, 0.07, 0.05, BOIS_CLAIR, 0, 0, z); sp.rotation.z = k * Math.PI / 4; roue.add(sp); }
  }
  for (let k = 0; k < 10; k++) {
    const a = k * Math.PI * 2 / 10, aube = en_boite(0.4, 0.07, 0.66, 0x7a4a22, Math.cos(a) * R, Math.sin(a) * R, 0); aube.rotation.z = a; roue.add(aube);
  }
  roue.add(en_mesh(en_geo("moyeu", () => { const q = new THREE.CylinderGeometry(0.16, 0.16, 0.7, 8); q.rotateX(Math.PI / 2); return q; }), en_mat(0x5a3a1c), 0, 0, 0));
  en_fus(roue); g.add(roue);
  const et = en_etiquette("Moulin à eau", 2.4); et.position.set(0, 2.9, 0.6); g.add(et);
  ME.groupe.add(g);
  ME.grM = g; ME.roue = roue; ME.moulin = { x: W.x, z: W.z }; ME.panneau = { x: ps.x, z: ps.z };
  ME.sens = (P.flux.x * X.x + P.flux.z * X.z) >= 0 ? 1 : -1;   // sens de rotation : le bas de la roue suit le courant
  const L = ME.monde.obstacles, mm = lw(0, 3.0), pp = lw(0, 0.9);
  for (const o of [{ x: W.x, z: W.z, r: 1.9 }, { x: pp.x, z: pp.z, r: 2.3 }, { x: mm.x, z: mm.z, r: 2.0 }, { x: ps.x, z: ps.z, r: 0.3 }]) en_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([o]); ME.obs.push(L[n]); });
}

// ---------- l'éolienne, Morgan et les 3 lampadaires du village ----------
function en_construireEolienne() {
  const b = en_placeEolienne(ME.monde), y0 = en_sol(b.x, b.z);
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z);
  const fix = new THREE.Group();
  fix.add(en_cyl(0.6, 0.7, 0.3, PIERRE, 0, 0.15, 0, 10));                              // socle
  fix.add(en_cyl(0.11, 0.2, 5.2, BLANC, 0, 2.9, 0, 10));                               // mât
  // petite barrière autour du pied : 8 piquets et 2 lisses (on reste à l'extérieur)
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; fix.add(en_boite(0.09, 0.9, 0.09, BOIS, Math.cos(a) * 2.2, 0.45, Math.sin(a) * 2.2)); }
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, r = en_boite(1.7, 0.06, 0.06, BOIS_CLAIR, Math.cos(a) * 2.2, 0.75, Math.sin(a) * 2.2); r.rotation.y = -a - Math.PI / 2; fix.add(r); }
  // 3 lampadaires du village : poteau, bras, lanterne (matériau lumineux)
  const lamp = [];
  for (let k = 0; k < 3; k++) {
    const a = (-0.5 + k * 0.5) * 1.0 + 0.4, x = Math.cos(a) * 7.0, z = Math.sin(a) * 7.0;
    fix.add(en_cyl(0.06, 0.09, 3.0, 0x4a4e56, x, 1.5, z, 6)); fix.add(en_boite(0.34, 0.06, 0.34, 0x3a3e46, x, 3.2, z));
    lamp.push({ x, z, y: 3.0 });
  }
  // Morgan et son petit panneau « Allume les lampes »
  const mx = 3.8 * Math.cos(2.4) + 0.6, mz = 3.8 * Math.sin(2.4);
  fix.add(en_boite(0.1, 1.0, 0.1, BOIS, mx + 1.1, 0.5, mz - 0.2)); fix.add(en_boite(0.8, 0.5, 0.06, BOIS_CLAIR, mx + 1.1, 1.1, mz - 0.2));
  fix.add(en_boite(0.6, 0.04, 0.02, 0x4a3a2a, mx + 1.1, 1.2, mz - 0.16)); fix.add(en_boite(0.4, 0.04, 0.02, 0x4a3a2a, mx + 1.1, 1.04, mz - 0.16));
  en_fus(fix); g.add(fix);
  // lanternes lumineuses + halos
  const lm = en_geo("lanterne", () => new THREE.SphereGeometry(0.2, 8, 6));
  ME.lampes = []; ME.halos = [];
  for (const l of lamp) {
    g.add(en_mesh(lm, en_lum(), l.x, 3.38, l.z));
    const h = en_halo(); h.position.set(l.x, 3.38, l.z); g.add(h); ME.halos.push(h);
    ME.lampes.push({ x: b.x + l.x, z: b.z + l.z });
  }
  // la tête : nacelle + queue qui s'orientent face au vent ; rotor (3 pales) qui tourne autour de l'axe +x
  const yaw = new THREE.Group(); yaw.position.set(0, 5.55, 0);
  yaw.add(en_boite(0.8, 0.34, 0.34, BLANC, 0, 0, 0)); yaw.add(en_boite(0.8, 0.04, 0.3, GRIS, -0.75, 0.05, 0));
  const queue = en_boite(0.5, 0.4, 0.03, 0xc84a30, -1.2, 0.18, 0); yaw.add(queue);
  en_fus(yaw);
  const rotor = new THREE.Group(); rotor.position.set(0.5, 0, 0);
  rotor.add(en_mesh(en_geo("moyeuE", () => { const q = new THREE.SphereGeometry(0.17, 8, 6); return q; }), en_mat(0xd8dce0), 0.08, 0, 0));
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI * 2 / 3, p = en_boite(0.04, 1.8, 0.24, 0xf0f0ec, 0, Math.cos(a) * 1.05, Math.sin(a) * 1.05); p.rotation.x = a; rotor.add(p);
  }
  en_fus(rotor);
  yaw.add(rotor); g.add(yaw);
  const et = en_etiquette("Éolienne", 2.0); et.position.set(0, 6.9, 0); g.add(et);
  // Morgan : tenue verte, sans chapeau
  en_sauf(() => {
    const v = creerPersonnage({ peau: 0xc89868, coiffure: "courte", cheveux: 0x5a3a1c, tenue: 0x5aa05a, bas: "pantalon", basCouleur: 0x3a3a50 });
    v.position.set(mx, 0, mz); v.rotation.y = Math.atan2(-mx, -mz); v.userData.villageois = "Morgan"; g.add(v);
    ME.morgan = { x: b.x + mx, z: b.z + mz };
  });
  ME.groupe.add(g);
  ME.grE = g; ME.yaw = yaw; ME.rotor = rotor; ME.eoli = { x: b.x, z: b.z };
  const L = ME.monde.obstacles;
  const liste = [{ x: b.x, z: b.z, r: 2.3 }];
  if (ME.morgan) liste.push({ x: ME.morgan.x, z: ME.morgan.z, r: 0.5 });
  for (const l of ME.lampes) liste.push({ x: l.x, z: l.z, r: 0.3 });
  for (const o of liste) en_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([o]); ME.obs.push(L[n]); });
  ME.panEoli = { x: b.x + mx + 1.1, z: b.z + mz - 0.2 };
}
function en_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  en_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- fenêtre (même style que les autres, préfixe en_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function en_css() {
  if (document.getElementById("en_css")) return;
  const s = document.createElement("style"); s.id = "en_css";
  s.textContent =
    "#en_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,18,30,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#en_boite{background:#f3f8ef;color:#1c2f2a;border-radius:16px;border:6px solid #3a8a6a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#en_boite h2{margin:0 0 8px;text-align:center}.en_p{margin:6px 0;line-height:1.45}.en_dom{background:#fff;border-left:6px solid #3a8a6a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".en_dom.en_no{border-left-color:#c07a00;background:#fff8e8}.en_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #8ab4a0;padding:8px 0}.en_l>div{flex:1;min-width:0}.en_i{font-size:2em;flex:none;width:52px;text-align:center}" +
    ".en_s{font-size:.88em;opacity:.85;margin-top:2px}.en_ok{color:#1f6a2a;font-weight:700}" +
    ".en_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".en_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#9ad4b8;color:#10382a}" +
    ".en_b.en_v{background:#2a8a62;color:#fff}.en_b.en_g{background:#6d7a86;color:#fff}.en_b[disabled]{opacity:.5;cursor:default}.en_b:focus{outline:3px solid #c06a00}" +
    ".en_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.en_pt i{width:12px;height:12px;border-radius:50%;background:#bcd8cc}.en_pt i.on{background:#2a8a62}" +
    ".en_la{display:flex;gap:10px;justify-content:center;font-size:2.2em;margin:6px 0}.en_la span{filter:grayscale(1);opacity:.45}.en_la span.on{filter:none;opacity:1}" +
    ".en_ba{height:16px;background:#dfe9e3;border-radius:8px;overflow:hidden;margin:3px 0}.en_ba b{display:block;height:100%;background:#3a8ab8}.en_ba.en_ve b{background:#8a6ab8}" +
    "@media (max-width:560px){#en_boite{padding:12px}.en_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function en_touches() { try { return touches; } catch (e) { return {}; } }
function en_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  en_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function en_fenetre(titre, html, boutons, texteVoix, touchesF) {
  en_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  en_sauf(() => { for (const k in en_touches()) en_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "en_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "en_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "en_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "en_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "en_b en_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "energie" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "en_b en_g"; fer.id = "en_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", en_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); en_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- la fenêtre principale : où en sont la rivière et le vent ----------
function en_barre(x, max, classe) { return "<div class='en_ba " + (classe || "") + "' aria-hidden='true'><b style='width:" + Math.round(Math.max(0.03, Math.min(1, x / max)) * 100) + "%'></b></div>"; }
function en_lignesEtat() {
  const v = ENV.v, ff = ENV.ff, arret = ff >= SEUIL_ARRET;
  let h = "<div class='en_l'><span class='en_i' aria-hidden='true'>🌊</span><div><b>Rivière : " + esc(en_courantNom(v)) + "</b>" + en_barre(v, 1.9, "") +
    "<div class='en_s'>" + (v >= SEUIL_EAU ? "La roue du moulin tourne bien." : "La roue du moulin tourne doucement : le courant est faible.") + (ENV.pluie ? " Il a plu il n'y a pas longtemps : la rivière est un peu gonflée." : "") + " (Saison : " + esc(en_saison()) + ".)</div></div></div>";
  h += "<div class='en_l'><span class='en_i' aria-hidden='true'>🌬️</span><div><b>Vent : " + esc(en_ventNom(ff)) + "</b>" + en_barre(ff, 5, "en_ve") +
    "<div class='en_s'>" + (arret ? "Le vent est trop fort : l'éolienne est mise à l'arrêt pour la protéger." : ff < 0.4 ? "Presque pas de vent : les pales ne tournent pas." : ff >= SEUIL_VENT ? "Les pales de l'éolienne tournent bien." : "Un peu de vent : les pales tournent doucement.") + "</div></div></div>";
  return h;
}
function en_lampesAllumees() { const d = en_donnees(); return !!d && d.lampes === en_jour(); }
function en_ouvrir(depuisMoulin, message) {
  const d = en_donnees(); if (!d) return;
  en_actualiser();
  let h = "";
  if (message) h += "<p class='en_p en_ok' role='status'>" + esc(message) + "</p>";
  if (depuisMoulin) h += "<div class='en_dom en_no'><b>Roue qui tourne : on reste à distance.</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='en_p'>Ici, l'eau qui coule et le vent font tourner des roues. Voici où ils en sont en ce moment dans le jeu.</p>" + en_lignesEtat();
  h += "<p class='en_p'>Lampes du village : " + (en_lampesAllumees() ? "allumées 💡" : "éteintes (elles s'allument toutes seules le soir)") + " · jeux finis : <b>" + d.n + "</b> · fiches de Morgan : <b>" + en_nbVues(d) + " sur " + PAGES.length + "</b>" + (energieComplet(en_partie()) ? " · 🏆 Énergie du village" : "") + "</p>";
  const x = en_texteEtat();
  en_fenetre("Le moulin et l'éolienne", h, [
    { t: "Parler à Morgan", cl: "en_v", f: () => en_expliquer(0) },
    { t: "Allumer les lampes", cl: "en_v", f: () => en_jeu(true) },
    { t: "Voir le carnet", cl: "en_g", f: () => en_versCarnet() },
  ], (message || "") + " Le moulin et l'éolienne. " + x + (depuisMoulin ? " " + SECURITE : ""), { "1": () => en_expliquer(0), "2": () => en_jeu(true) });
}
function en_texteEtat() {
  return "Rivière : " + en_courantNom(ENV.v) + ". Vent : " + en_ventNom(ENV.ff) + (ENV.ff >= SEUIL_ARRET ? ", l'éolienne est à l'arrêt" : "") + ".";
}
function en_versCarnet() {
  en_fermer(); en_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "energie"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function en_expliquer(i) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  const rec = en_fiche(P.id) + (dernier ? en_trophee() : "");
  let h = "<div class='en_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='en_dom'><b>" + esc(P.t) + "</b><p class='en_p'>" + esc(P.s) + "</p></div>";
  if (P.id === "secu") h += "<p class='en_p en_s'>" + esc(SECURITE) + "</p>";
  if (rec) h += "<p class='en_p en_ok' role='status'>" + esc(rec.trim()) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "en_g", f: () => en_expliquer(i - 1) });
  if (dernier) b.push({ t: "Allumer les lampes", cl: "en_v", f: () => en_jeu(true) });
  b.push(dernier ? { t: "Terminé", cl: "en_g", f: () => en_fermer() } : { t: "Suivant", cl: "en_v", f: () => en_expliquer(i + 1) });
  en_fenetre("Morgan explique : " + (i + 1) + " sur " + PAGES.length, h, b, "Morgan. " + P.t + ". " + P.s + (P.id === "secu" ? " " + SECURITE : "") + rec, { "1": () => (dernier ? en_fermer() : en_expliquer(i + 1)) });
}
function ouvrirEnergie() { if (ME.pret && en_partie()) en_ouvrir(false); }

// ---------- le jeu « Allume les lampes du village » ----------
let ST = null;
function en_scenarios() {
  en_actualiser();
  return [
    { reel: true, t: "En ce moment, dans le jeu", ff: ENV.ff, v: ENV.v },
    { reel: false, t: "Imaginons un autre jour : il y a un grand vent, mais la rivière est basse, comme souvent en été", ff: 3.4, v: 0.4 },
    { reel: false, t: "Imaginons un troisième jour : c'est le calme plat, mais il a beaucoup plu et la rivière est gonflée", ff: 0.3, v: 1.5 },
  ];
}
function en_juste(sc) { const vb = en_ventBon(sc.ff), eb = en_eauBon(sc.v); return vb && eb ? "deux" : vb ? "vent" : eb ? "eau" : "rien"; }
function en_bilan(sc) {
  const ff = sc.ff, v = sc.v;
  const e = ff >= SEUIL_ARRET ? "Éolienne : le vent est beaucoup trop fort, on l'arrête pour la protéger." : ff >= SEUIL_VENT ? "Éolienne : le vent (" + en_ventNom(ff) + ") fait bien tourner les pales." : "Éolienne : presque pas de vent (" + en_ventNom(ff) + "), les pales tournent à peine.";
  const m = v >= SEUIL_EAU ? "Moulin : la rivière (" + en_courantNom(v) + ") fait bien tourner la roue." : "Moulin : la rivière coule doucement (" + en_courantNom(v) + "), la roue tourne trop lentement.";
  return e + " " + m;
}
function en_jeu(debut) {
  const d = en_donnees(); if (!d) return;
  if (debut || !ST) ST = { sc: en_scenarios(), i: 0, allume: [false, false, false], retour: "", ok: false };
  en_jeuEcran();
}
function en_jeuEcran() {
  const sc = ST.sc[ST.i], j = en_juste(sc);
  let h = "<div class='en_la' role='img' aria-label='" + ST.allume.filter(Boolean).length + " lampes allumées sur 3'>" + ST.allume.map(a => "<span class='" + (a ? "on" : "") + "'>💡</span>").join("") + "</div>";
  h += "<p class='en_p'>Manche " + (ST.i + 1) + " sur 3. L'éolienne et le moulin sont prêts : lequel faut-il utiliser pour allumer une lampe du village ?</p>";
  h += "<div class='en_dom'><b>" + esc(sc.t) + "</b><div class='en_l'><span class='en_i' aria-hidden='true'>🌊</span><div><b>Rivière : " + esc(en_courantNom(sc.v)) + "</b>" + en_barre(sc.v, 1.9, "") + "</div></div>" +
    "<div class='en_l'><span class='en_i' aria-hidden='true'>🌬️</span><div><b>Vent : " + esc(en_ventNom(sc.ff)) + "</b>" + en_barre(sc.ff, 5, "en_ve") + "</div></div></div>";
  if (ST.retour) h += "<p class='en_dom " + (ST.ok ? "" : "en_no") + "' role='status'>" + esc(ST.retour) + "</p>";
  const fin = ST.ok, dernier = ST.i === 2;
  const b = [
    { t: "1. Le moulin à eau", cl: "en_v", off: fin, f: () => en_repondre("eau") },
    { t: "2. L'éolienne", cl: "en_v", off: fin, f: () => en_repondre("vent") },
    { t: "3. Aucune : on attend", cl: "en_v", off: fin, f: () => en_repondre("rien") },
  ];
  if (fin) b.push({ t: dernier ? "Terminer" : "Manche suivante", cl: "en_v", f: () => en_suite() });
  b.push({ t: "Retour", cl: "en_g", f: () => en_ouvrir(false) });
  const voix = "Allume les lampes du village. Manche " + (ST.i + 1) + " sur 3. " + sc.t + ". Rivière : " + en_courantNom(sc.v) + ". Vent : " + en_ventNom(sc.ff) + ". Quelle machine faut-il utiliser ? Le moulin à eau, l'éolienne, ou aucune, on attend. " + (ST.retour || "");
  en_fenetre("Allume les lampes du village", h, b, voix, fin ? { "1": en_suite, "Enter": en_suite } : { "1": () => en_repondre("eau"), "2": () => en_repondre("vent"), "3": () => en_repondre("rien") });
  void j;
}
function en_repondre(choix) {
  if (!ST || ST.ok) return;
  const sc = ST.sc[ST.i], j = en_juste(sc), bilan = en_bilan(sc);
  const bon = (j === "deux" && choix !== "rien") || j === choix;
  if (bon) {
    ST.ok = true; ST.allume[ST.i] = true;
    const pourquoi = j === "deux" ? "Ici, les deux machines marchent bien : tu peux choisir l'une ou l'autre." : j === "vent" ? "Le vent est assez fort pour l'éolienne, mais la rivière est trop calme pour le moulin." : j === "eau" ? "La rivière est assez forte pour le moulin, mais il n'y a presque pas de vent pour l'éolienne." : "Ni le vent ni la rivière ne sont assez forts : aucune machine ne peut allumer la lampe. On attend, et en attendant on évite de gaspiller l'électricité.";
    ST.retour = "Bravo ! " + pourquoi + " " + bilan + " La lampe " + (j === "rien" ? "attendra le vent ou la pluie." : "s'allume !");
    en_sauf(() => sonEffet("soin"));
  } else {
    ST.ok = false;
    const pb = choix === "vent" ? "Pas tout à fait : l'éolienne a besoin de vent, et ici il n'y en a pas assez (ou trop). " : choix === "eau" ? "Pas tout à fait : le moulin a besoin d'une rivière qui coule assez fort, et ici ce n'est pas le cas. " : "Pas tout à fait : une des machines marche bien ici. ";
    ST.retour = pb + bilan + " Ce n'est pas grave, essaie encore !";
  }
  en_jeuEcran();
}
function en_suite() {
  if (!ST || !ST.ok) return;
  if (ST.i < 2) { ST.i++; ST.ok = false; ST.retour = ""; en_jeuEcran(); return; }
  en_finJeu();
}
function en_finJeu() {
  const d = en_donnees(); if (!d) return;
  const jour = en_jour(), premier = d.n === 0;
  d.n++; d.lampes = jour;
  let rec = "";
  if (premier) { en_donner(PIECES_JEU); rec = " (+" + PIECES_JEU + " pièces)"; }
  else if (d.der !== jour) { en_donner(PIECES_REJEU); rec = " (+" + PIECES_REJEU + " pièces)"; }
  d.der = jour;
  en_sauf(() => ajouterAuJournal("J'ai allumé les 3 lampes du village avec le moulin et l'éolienne."));
  en_sauf(() => sauver());
  const tro = en_trophee(), msg = "Les 3 lampes du village sont allumées !" + rec + tro;
  ST = null;
  en_ouvrir(false, msg);
}

// ---------- l'invite « Appuie sur E » ----------
function energieProche(p) {
  if (!ME.pret || !p || !en_partie()) return null;
  if (ME.morgan && Math.hypot(p.x - ME.morgan.x, p.z - ME.morgan.z) < 3.6) return { texte: "Appuie sur E pour parler à Morgan, du moulin et de l'éolienne", faire: () => en_ouvrir(false) };
  if (ME.panEoli && Math.hypot(p.x - ME.panEoli.x, p.z - ME.panEoli.z) < 3.0) return { texte: "Appuie sur E pour lire le panneau « Allume les lampes »", faire: () => en_ouvrir(false) };
  if (ME.panneau && Math.hypot(p.x - ME.panneau.x, p.z - ME.panneau.z) < 3.4) return { texte: "Appuie sur E pour lire le panneau du moulin (reste loin de la roue)", faire: () => en_ouvrir(true) };
  return null;
}

// ---------- chaque image ----------
function majEnergie(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = en_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.t = t || 0;
  ME.dernier += dt;
  const dM = ME.moulin ? Math.hypot(jp.x - ME.moulin.x, jp.z - ME.moulin.z) : 9999, dE = ME.eoli ? Math.hypot(jp.x - ME.eoli.x, jp.z - ME.eoli.z) : 9999;
  if (ME.dernier >= 1) {
    ME.dernier = 0;
    if (p) {
      en_sauf(() => en_actualiser());
      if (ME.grM) ME.grM.visible = dM < 130;
      if (ME.grE) ME.grE.visible = dE < 130;
    }
    en_fonduEtiquettes();
  }
  const red = en_reduit(), k = red ? 0.2 : 1;
  // la roue du moulin : seulement de près (moins de 70 m)
  if (ME.roue && dM < 70) ME.roue.rotation.z += ME.sens * en_omegaRoue(ENV.v) * k * Math.min(dt, 0.1);
  // l'éolienne : face au vent, pales seulement de près ; « Réduire les mouvements » : lentes
  if (ME.yaw && dE < 70) {
    const dd = ((ENV.deg - ME.degAff + 540) % 360) - 180;
    ME.degAff += red ? dd : dd * Math.min(1, dt * 0.8);
    ME.yaw.rotation.y = en_rotY(ME.degAff);
    ME.rotor.rotation.x += en_omegaPales(ENV.ff) * k * Math.min(dt, 0.1);
  }
  // les lampes : allumées le soir et la nuit (de 19 h à 6 h) ou quand le jeu les a allumées ; fondu doux
  if (ME.halos.length || LUM) {
    const h = en_heure(), cible = (h >= 19 || h < 6 || en_lampesAllumees()) ? 1 : 0;
    ME.niveau += (cible - ME.niveau) * Math.min(1, dt * 0.8);
    if (Math.abs(cible - ME.niveau) < 0.004) ME.niveau = cible;
    if (LUM) LUM.color.copy(LUM_OFF).lerp(LUM_ON, ME.niveau);
    const montre = dE < 80 && ME.niveau > 0.02;
    for (const s of ME.halos) { s.visible = montre; if (montre) s.material.opacity = 0.75 * ME.niveau; }
  }
}

function construireEnergie(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.laPartie = null; ME.moulin = null; ME.eoli = null; ME.morgan = null; ME.panneau = null; ME.panEoli = null;
  ME.roue = null; ME.rotor = null; ME.yaw = null; ME.grM = null; ME.grE = null; ME.lampes = []; ME.halos = []; ME.niveau = 0; ST = null;
  en_sauf(() => en_construireMoulin());
  en_sauf(() => en_construireEolienne());
  en_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  ME.pret = true;
}

// ---------- l'onglet « Énergie » du carnet ----------
function energieHtml() {
  const d = en_donnees();
  let h = "<div id='en_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>💡 Le moulin et l'éolienne</h3><button type='button' class='k_btn' onclick='energieEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le moulin et l'éolienne apparaissent quand une partie est lancée.</p></div>";
  en_css(); en_actualiser();
  h += "<p>Le moulin à eau est au bord de la rivière, au sud du pré ; l'éolienne est près du village du pré, avec Morgan et les lampes du village. " + esc(SECURITE) + "</p>";
  h += "<div class='en_dom' style='background:#fff;border-left:6px solid #3a8a6a;border-radius:8px;padding:6px 10px'><b>En ce moment</b>" + en_lignesEtat() + "</div>";
  h += "<p>Jeu « Allume les lampes » : <b>" + d.n + " fini" + (d.n > 1 ? "s" : "") + "</b>" + (energieComplet(en_partie()) ? " · 🏆 Trophée « Énergie du village »" : "") + " · Morgan a expliqué " + en_nbVues(d) + " fiche" + (en_nbVues(d) > 1 ? "s" : "") + " sur " + PAGES.length + ".</p>";
  h += "<h4 style='margin:14px 0 2px'>Les fiches de Morgan</h4>";
  PAGES.forEach(P => {
    h += d.vues[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #8ab4a0'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : parle à Morgan, près de l'éolienne du village du pré.</div>";
  });
  return h + "</div>";
}
function energieEcouter() { en_sauf(() => { const el = document.getElementById("en_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "energie" }); }); }

function energieEssais() {
  const d = en_donnees();
  return { pret: ME.pret, moulin: ME.moulin, eoli: ME.eoli, morgan: ME.morgan, panneau: ME.panneau, panEoli: ME.panEoli, lampes: ME.lampes, obstacles: ME.obs.length, donnees: d, fenetre: ME.fenetre,
    objets: ME.groupe ? ME.groupe.children.length : 0, env: ENV, ouvrir: en_ouvrir, expliquer: en_expliquer, jeu: en_jeu, repondre: en_repondre, suite: en_suite, juste: en_juste, etat: () => ST,
    forcer: f => { ENV.force = f || null; en_actualiser(); }, actualiser: en_actualiser, niveau: () => ME.niveau, roueZ: () => ME.roue ? ME.roue.rotation.z : null,
    rotorX: () => ME.rotor ? ME.rotor.rotation.x : null, yawY: () => ME.yaw ? ME.yaw.rotation.y : null, finJeu: en_finJeu, proche: energieProche, halos: () => ME.halos.map(h => [h.visible, h.material.opacity]) };
}

window.construireEnergie = construireEnergie; window.majEnergie = majEnergie; window.energieProche = energieProche; window.ouvrirEnergie = ouvrirEnergie;
window.energieHtml = energieHtml; window.energieEcouter = energieEcouter; window.energieComplet = energieComplet; window.energieEssais = energieEssais; window.energieRetirerObstacles = en_retirerObstacles;
})();
