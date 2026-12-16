// meteo.js : LA STATION MÉTÉO (A-FAIRE, Codeur 129).
// Près du village du pré : un petit abri météo blanc (thermomètre à l'ombre), un pluviomètre, une girouette et une manche à air, avec Alix, personne qui s'occupe
// de la station. Une fois par journée de jeu, on fait le RELEVÉ (touche E devant l'abri) : température, pluie tombée pendant les dernières 24 h de jeu, vent (d'où il vient,
// quelle force, en mots simples). Pas de relevé pendant un orage (on rentre !). Tableau de la semaine dans le carnet (onglet « Météo », 3 petits graphiques en barres).
// Alix explique chaque instrument, comment on devine le temps en regardant le ciel (lien vers les nuages de nuages.js) et la sécurité en cas d'orage.
// Petite récompense par relevé, trophée « Météo en herbe » après 7 relevés.
// Les valeurs sont CALCULÉES : température = saison + heure + météo du jeu (ambiance.meteoA) ; pluie = temps de pluie / d'orage du jeu ; vent = fonction douce du temps de jeu.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js)
//   construireMeteo(scene, monde) ; majMeteo(dt, t, joueurPos) ; meteoProche(p) -> null ou { texte, faire } ; ouvrirMeteo()
//   meteoHtml() / meteoEcouter() : onglet du carnet ; meteoComplet(partie) : trophée ; meteoRetirerObstacles() ; meteoEssais()
// DONNÉES : partie.meteo = { v, h: { heureAbsolue: [tmin, tmax, pluie_mm] }, rel: { jour: { t, tn, tx, p, f, d, m } }, n (relevés), der (dernier jour relevé), vues: { thermo, pluvio, giro, manche, ciel, secu : 1 }, bravo }.
//   Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_RELEVE = 5, PIECES_FICHE = 3, NB_TROPHEE = 7;
const SECURITE = "En cas d'orage : on rentre dans un bâtiment, on ne reste pas sous un arbre isolé et on s'éloigne de l'eau.";
const DIRS = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
const DIRS_DE = ["du nord", "du nord-est", "d'est", "du sud-est", "du sud", "du sud-ouest", "d'ouest", "du nord-ouest"];
const FORCES = [
  { n: "calme", s: "Pas de vent : la manche à air pend, les feuilles ne bougent pas." },
  { n: "petite brise", s: "On sent à peine le vent : les feuilles frémissent, la manche à air se soulève un peu." },
  { n: "brise", s: "Les feuilles bougent et la manche à air est à moitié gonflée." },
  { n: "vent modéré", s: "Les petites branches bougent, la manche à air est bien gonflée." },
  { n: "vent fort", s: "Les grosses branches bougent et il est difficile de marcher contre le vent : on reste loin des arbres." },
  { n: "vent très fort", s: "Il vaut mieux rester à l'abri dans un bâtiment, loin des arbres." },
];
const CIEL = { beau: "beau temps", pluie: "de la pluie", orage: "de l'orage", neige: "de la neige", vent: "du vent" };

const PAGES = [
  { id: "thermo", t: "Le thermomètre, dans l'abri blanc", s: "Bonjour, je suis Alix, je m'occupe de la station. Ce petit abri blanc a des fentes inclinées : l'air passe, mais pas le soleil ni la pluie. Dedans, un thermomètre mesure la température de l'air, en degrés Celsius (°C). À 0 °C, l'eau gèle. On le met à l'ombre, à environ un mètre et demi au-dessus de l'herbe : en plein soleil, il indiquerait trop chaud. Dans le tube, un liquide coloré monte quand l'air se réchauffe et redescend quand il se refroidit." },
  { id: "pluvio", t: "Le pluviomètre", s: "Il recueille la pluie. L'entonnoir la fait couler dans un tube gradué. Un millimètre de pluie, c'est un litre d'eau tombé sur un carré d'un mètre de côté. On le place en terrain dégagé, loin des arbres et des toits, sinon ils changent ce qui tombe dedans. On le vide après chaque relevé. Quelques millimètres, c'est une petite pluie ; plus de 10 millimètres en un jour, c'est une bonne pluie." },
  { id: "giro", t: "La girouette", s: "La flèche pivote et se place face au vent : elle montre D'OÙ vient le vent. Un vent d'ouest vient de l'ouest et souffle vers l'est. Sous la flèche, les lettres N, E, S, O veulent dire nord, est, sud, ouest. En observant la girouette plusieurs jours de suite, on voit que le vent change de direction quand le temps change." },
  { id: "manche", t: "La manche à air", s: "C'est un grand sac de tissu, ouvert aux deux bouts. Le vent s'y engouffre et la pousse du côté où il va. Quand il n'y a pas de vent, elle pend. Plus le vent est fort, plus elle se redresse, jusqu'à devenir presque horizontale. On en voit près des terrains d'aviation : on y lit la force du vent d'un seul coup d'œil." },
  { id: "ciel", t: "Deviner le temps en regardant le ciel", s: "Le ciel donne des indices, mais ce n'est jamais sûr à 100 % : les météorologues utilisent aussi des satellites, des radars et des ordinateurs. Quelques indices : de petits cumulus blancs, bien séparés, avec du bleu entre eux : plutôt beau temps. Des cumulus qui grossissent et montent très haut, en devenant sombres : averses, parfois de l'orage. Des cirrus, fins et très hauts, qui s'épaississent en voile blanc : le temps change souvent dans la journée ou le lendemain. Un ciel gris et bas, tout uniforme : temps gris, parfois de la bruine. Un dicton dit qu'un ciel rouge le soir annonce du beau temps : chez nous, le temps vient souvent de l'ouest, alors c'est souvent vrai, mais pas toujours.", nuages: 1 },
  { id: "secu", t: "Si un orage arrive", s: "Un orage passe vite, mais il faut être prudent. Quand on entend le tonnerre : on rentre dans un bâtiment (maison, école) ou dans une voiture. On ne reste pas sous un arbre isolé, ni au milieu d'un champ, et on s'éloigne de l'eau : étang, rivière, plage. Pour savoir à quelle distance est l'orage, on compte les secondes entre l'éclair et le tonnerre : environ 3 secondes pour 1 kilomètre, parce que le son va moins vite que la lumière. On attend environ 30 minutes après le dernier tonnerre avant de ressortir. Et toujours : on prévient un adulte. C'est pour ça que je ne fais pas de relevé pendant un orage !" },
];
const FICHES_ID = PAGES.map(p => p.id);

// ---------- petits outils ----------
function mt_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function mt_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function mt_msg(t, ms) { mt_sauf(() => messageTemporaire(t, ms || 3500)); }
function mt_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function mt_enJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function mt_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function mt_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function nombre(v, a, b, def) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : def; }
function mt_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function mt_fus(g) { mt_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function mt_secondes() { const p = mt_partie(); return p && isFinite(p.secondes) ? p.secondes : 0; }
function mt_jour() { const a = mt_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function mt_heure() { const a = mt_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function mt_saison() { const a = mt_amb(); return (a && mt_sauf(() => a.saisonNom())) || mt_sauf(() => saisonActuelle()) || "printemps"; }

function mt_donnees() {
  const p = mt_partie(); if (!p) return null;
  let d = p.meteo;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.meteo = {};
  d.v = 1;
  if (!d.h || typeof d.h !== "object" || Array.isArray(d.h)) d.h = {};
  for (const k of Object.keys(d.h)) { const a = d.h[k]; if (!Array.isArray(a) || a.length < 3 || !isFinite(a[0]) || !isFinite(a[1]) || !isFinite(a[2]) || !isFinite(+k)) delete d.h[k]; }
  if (!d.rel || typeof d.rel !== "object" || Array.isArray(d.rel)) d.rel = {};
  for (const k of Object.keys(d.rel)) {
    const r = d.rel[k];
    if (!r || typeof r !== "object" || !isFinite(+k)) { delete d.rel[k]; continue; }
    r.t = nombre(r.t, -60, 60, 10); r.tn = nombre(r.tn, -60, 60, r.t); r.tx = nombre(r.tx, -60, 60, r.t); r.p = nombre(r.p, 0, 500, 0);
    r.f = entier(r.f, 0, 5); r.d = entier(r.d, 0, 7); r.m = CIEL[r.m] ? r.m : "beau";
  }
  d.n = entier(d.n, 0, 99999); d.der = (typeof d.der === "number" && isFinite(d.der)) ? Math.floor(d.der) : -1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (FICHES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function meteoComplet(p) { try { return !!p && !!p.meteo && (p.meteo.n | 0) >= NB_TROPHEE; } catch (e) { return false; } }
function mt_nbVues(d) { return d ? FICHES_ID.filter(k => d.vues[k]).length : 0; }
function mt_donner(n) { const p = mt_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; mt_sauf(() => majEquipe()); mt_sauf(() => sonEffet("piece")); } }
function mt_trophee() {
  let tro = ""; const p = mt_partie();
  mt_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function mt_fiche(id) {
  const d = mt_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; mt_donner(PIECES_FICHE);
  mt_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)";
}

// ---------- les mesures (calculées : saison, heure, météo du jeu) ----------
function mt_meteoIci() {   // météo du jeu à la station
  const a = mt_amb(); if (!a) return "beau";
  const m = mt_sauf(() => (ME.pos ? a.meteoA(ME.pos.x, ME.pos.z) : a.meteoActuelle()));
  return CIEL[m] ? m : "beau";
}
function mt_temp(heure, jour, saison, m) {   // degrés Celsius, nombre entier, valeurs plausibles pour le climat tempéré du jeu
  const base = { printemps: 11, "été": 21, automne: 11, hiver: 3 }[saison];
  const amp = { printemps: 5, "été": 6, automne: 4, hiver: 3 }[saison];
  const b = isFinite(base) ? base : 11, a = isFinite(amp) ? amp : 4;
  let t = b + (mt_hash(jour, 3) - 0.5) * 4 + a * Math.cos((heure - 15) / 24 * 2 * Math.PI);
  if (m === "pluie") t -= 2; else if (m === "orage") t -= 1; else if (m === "vent") t -= 1.5; else if (m === "neige") t = Math.min(t, 1) - 1.5; else if (m === "beau") t += 0.7;
  return Math.round(t);
}
function mt_taux(m, sec) { return m === "pluie" ? 0.8 + mt_hash(Math.floor(sec / 100), 5) * 1.2 : m === "orage" ? 3 + mt_hash(Math.floor(sec / 100), 7) * 3 : m === "neige" ? 0.4 : 0; }   // mm par heure de jeu
function mt_ventDir(sec) {   // direction d'où vient le vent, en degrés (0 = nord, 90 = est) : souvent l'ouest, change doucement
  const d = 255 + 70 * Math.sin(sec / 700) + 45 * Math.sin(sec / 170 + 1.3);
  return ((d % 360) + 360) % 360;
}
function mt_ventForce(sec, m) {   // 0 à 5 (nombre décimal)
  let f = 1.0 + 0.9 * Math.sin(sec / 260) + 0.45 * Math.sin(sec / 57 + 2);
  if (m === "vent") f += 2.2; else if (m === "orage") f += 2.4; else if (m === "pluie") f += 0.6; else if (m === "neige") f += 0.2;
  return Math.max(0, Math.min(5, f));
}
function mt_dirIdx(deg) { return Math.round(deg / 45) % 8; }
function mt_absHeure() { return mt_jour() * 24 + Math.floor(mt_heure()); }

// enregistre, heure par heure de jeu, la température (mini, maxi) et la pluie tombée ; garde 30 heures
function mt_echantillon(dt) {
  const d = mt_donnees(), a = mt_amb(); if (!d || !a) return;
  const m = mt_meteoIci(), t = mt_temp(mt_heure(), mt_jour(), mt_saison(), m), k = mt_absHeure(), sec = mt_secondes();
  let e = d.h[k];
  if (!e) { e = d.h[k] = [t, t, 0]; for (const c of Object.keys(d.h)) if (+c < k - 30) delete d.h[c]; }
  e[0] = Math.min(e[0], t); e[1] = Math.max(e[1], t);
  const vit = isFinite(a.vitesseJour) ? a.vitesseJour : 0;   // heures de jeu par seconde réelle
  e[2] = Math.round((e[2] + Math.min(dt, 1.5) * vit * mt_taux(m, sec)) * 1000) / 1000;
  ME.temp = t; ME.m = m;
}
function mt_mesures() {   // ce que montrent les instruments maintenant (dernières 24 h de jeu)
  const d = mt_donnees(); if (!d) return null;
  const m = mt_meteoIci(), sec = mt_secondes(), k = mt_absHeure();
  const t = mt_temp(mt_heure(), mt_jour(), mt_saison(), m);
  let tn = t, tx = t, p = 0, nbH = 0;
  for (const c of Object.keys(d.h)) { const n = +c; if (n > k - 24 && n <= k) { tn = Math.min(tn, d.h[c][0]); tx = Math.max(tx, d.h[c][1]); p += d.h[c][2]; nbH++; } }
  const f = mt_ventForce(sec, m);
  return { t, tn, tx, p: Math.round(p * 10) / 10, f: Math.round(f), ff: f, deg: mt_ventDir(sec), d: mt_dirIdx(mt_ventDir(sec)), m, heures: nbH };
}
function mt_txtMesures(r) {
  const F = FORCES[entier(r.f, 0, 5)], pl = r.p < 0.1 ? "pas de pluie" : String(r.p).replace(".", ",") + " mm de pluie (" + (r.p < 1 ? "quelques gouttes" : r.p < 5 ? "petite pluie" : r.p < 10 ? "pluie" : "bonne pluie") + ")";
  return { temp: r.t + " °C", pluie: pl, vent: "vent " + DIRS_DE[entier(r.d, 0, 7)] + ", " + F.n };
}

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function mt_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function mt_geo(k, f) { return GE[k] || (GE[k] = f()); }
function mt_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function mt_boite(w, h, d, c, x, y, z) { return mt_mesh(mt_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), mt_mat(c), x, y, z); }
function mt_cyl(rh, rb, h, c, x, y, z, seg, opt) { return mt_mesh(mt_geo("c" + rh + "," + rb + "," + h + "," + (seg || 8) + (opt ? "o" : ""), () => new THREE.CylinderGeometry(rh, rb, h, seg || 8, 1, !!opt)), mt_mat(c, opt ? { side: THREE.DoubleSide } : null), x, y, z); }
const BLANC = 0xf4f4f0, BOIS = 0x8a5a2b, GRIS = 0x9aa2aa;

function mt_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(235,246,255,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#4a7aa8"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#1c2f44"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.2, (w || 2.2) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
function mt_lettre(l) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.arc(32, 32, 28, 0, 6.283); g.fill(); g.lineWidth = 4; g.strokeStyle = "#2a3a50"; g.stroke();
  g.fillStyle = l === "N" ? "#c02020" : "#1c2f44"; g.font = "bold 38px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(l, 32, 35);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(0.34, 0.34, 1);
  return spr;
}
const ME_V = new THREE.Vector3();
function mt_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(ME_V);
    const dd = camera.position.distanceTo(ME_V);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 55;   // Codeur 132 : étiquette illisible au loin, un dessin de moins
  }
  for (const s of ME.lettres) {   // Codeur 132 : les 4 lettres N S E O (0,34 m) ne se lisent plus au-delà de 25 m : 4 dessins de moins
    if (!s.parent) continue;
    s.getWorldPosition(ME_V);
    s.visible = camera.position.distanceTo(ME_V) < 25;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, pos: null, alix: null, obs: [], etiq: [], lettres: [], fenetre: false, temp: 10, m: "beau",
  fleche: null, manche: null, tube: null, pluvio: null, degAff: 270, fAff: 1, t: 0, f: null };

function mt_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = mt_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]]) if (Math.abs(mt_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function mt_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  mt_sauf(() => ajoute(potagerEssais().pos)); mt_sauf(() => ajoute(pepiniereEssais().table));
  mt_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  mt_sauf(() => ajoute(fetesEssais().spot)); mt_sauf(() => ajoute(feucampEssais().pos)); mt_sauf(() => ajoute(etatRefuge().centre));
  mt_sauf(() => ajoute(fermeEssais().pos));
  mt_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  return L;
}
function mt_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = mt_autresLieux();
  for (const [r0, r1, ecart] of [[16, 44, 13], [14, 70, 9]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.47 + 1.1, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart)) continue;
      if (mt_libre(x, z, 5.5)) return { x, z };
    }
  }
  return { x: vil.x - 22, z: vil.z + 14 };
}

// ---------- la station ----------
function mt_construire() {
  const b = ME.pos, g = new THREE.Group(), y0 = mt_sol(b.x, b.z);
  g.position.set(b.x, y0, b.z);
  const fix = new THREE.Group();
  fix.add(mt_cyl(2.6, 2.8, 0.04, 0x6aa04a, 0, 0.02, 0.2, 14));   // petite pelouse
  // l'abri blanc : 4 pieds, caisse, volets inclinés devant, toit, porte
  for (const sx of [-0.33, 0.33]) for (const sz of [-0.25, 0.25]) fix.add(mt_boite(0.06, 1.15, 0.06, BLANC, sx, 0.575, sz));
  fix.add(mt_boite(0.8, 0.5, 0.6, BLANC, 0, 1.4, 0));
  for (let k = 0; k < 5; k++) { const v = mt_boite(0.72, 0.03, 0.1, 0xe4e8ea, 0, 1.2 + k * 0.095, 0.33); v.rotation.x = 0.45; fix.add(v); }
  fix.add(mt_boite(0.9, 0.05, 0.7, 0xdce2e6, 0, 1.68, 0)); fix.add(mt_boite(0.04, 0.04, 0.2, GRIS, 0.2, 1.34, 0.36));
  // thermomètre sur son piquet (à côté, bien lisible) : planche blanche, graduations, réservoir rouge
  fix.add(mt_boite(0.06, 1.0, 0.06, BOIS, 1.35, 0.5, 0.2)); fix.add(mt_boite(0.2, 0.8, 0.03, 0xfafafa, 1.35, 1.1, 0.24));
  for (let k = 0; k < 9; k++) fix.add(mt_boite(k % 2 ? 0.05 : 0.08, 0.012, 0.01, 0x2a2a30, 1.35 + (k % 2 ? 0.05 : 0.04), 0.78 + k * 0.08, 0.26));
  fix.add(mt_cyl(0.045, 0.045, 0.06, 0xc02020, 1.35, 0.76, 0.26, 8));
  fix.add(mt_boite(0.035, 0.72, 0.012, 0xdde4ea, 1.33, 1.1, 0.258));
  // pluviomètre : piquet, cylindre, entonnoir, tube gradué
  fix.add(mt_cyl(0.05, 0.05, 0.6, BOIS, -1.5, 0.3, 0.7, 6)); fix.add(mt_cyl(0.17, 0.17, 0.45, 0xdfe6ea, -1.5, 0.83, 0.7, 12)); fix.add(mt_cyl(0.2, 0.05, 0.14, BLANC, -1.5, 1.12, 0.7, 12));
  fix.add(mt_boite(0.06, 0.4, 0.01, 0xf2f6fa, -1.5, 0.55, 1.01));
  // girouette : mât et bras N E S O
  const mx = 0, mz = -2.4;
  fix.add(mt_cyl(0.04, 0.06, 3.1, GRIS, mx, 1.55, mz, 6));
  fix.add(mt_boite(0.9, 0.03, 0.03, GRIS, mx, 2.85, mz)); fix.add(mt_boite(0.03, 0.03, 0.9, GRIS, mx, 2.85, mz));
  // manche à air : mât et bras
  const sx = 2.7, sz = -1.6;
  fix.add(mt_cyl(0.05, 0.07, 3.6, 0xc8ccd0, sx, 1.8, sz, 6)); fix.add(mt_cyl(0.12, 0.12, 0.05, 0x9a9ea4, sx, 3.45, sz, 10));
  mt_fus(fix); g.add(fix);
  // parties qui bougent
  const tube = mt_boite(1, 1, 1, 0xd02828, 0, 0, 0); tube.geometry = mt_geo("tubeY", () => { const q = new THREE.BoxGeometry(0.03, 1, 0.012); q.translate(0, 0.5, 0); return q; });
  tube.position.set(1.35, 0.78, 0.268); g.add(tube); ME.tube = tube;
  const eau = mt_boite(1, 1, 1, 0x3a8ad8, 0, 0, 0); eau.geometry = mt_geo("eauY", () => { const q = new THREE.BoxGeometry(0.035, 1, 0.012); q.translate(0, 0.5, 0); return q; });
  eau.position.set(-1.5, 0.35, 1.02); g.add(eau); ME.pluvio = eau;
  // girouette : flèche (la pointe vers +x) au bout du mât
  const fl = new THREE.Group(); fl.position.set(mx, 3.0, mz);
  fl.add(mt_boite(0.9, 0.04, 0.04, 0x2a2a30, 0, 0, 0)); fl.add(mt_mesh(mt_geo("pointe", () => { const q = new THREE.ConeGeometry(0.1, 0.28, 6); q.rotateZ(-Math.PI / 2); return q; }), mt_mat(0xc02020), 0.55, 0, 0));
  fl.add(mt_boite(0.26, 0.26, 0.02, 0x2a2a30, -0.38, 0.08, 0)); ME.fleche = fl; g.add(fl);
  [["N", 0, -0.42], ["S", 0, 0.42], ["E", 0.42, 0], ["O", -0.42, 0]].forEach(([l, x, z]) => { const s = mt_lettre(l); s.position.set(mx + x * 1.0, 2.62, mz + z); g.add(s); ME.lettres.push(s); });
  // manche à air : 4 anneaux alternés orange / blanc qui s'élargissent vers le vent
  const ma = new THREE.Group(); ma.position.set(sx, 3.45, sz);
  const pivot = new THREE.Group(); ma.add(pivot);
  const rayons = [0.22, 0.19, 0.16, 0.13, 0.1];
  for (let k = 0; k < 4; k++) {
    const seg = mt_mesh(mt_geo("sock" + k, () => { const q = new THREE.CylinderGeometry(rayons[k + 1], rayons[k], 0.4, 10, 1, true); q.rotateZ(-Math.PI / 2); return q; }), mt_mat(k % 2 ? 0xf4f4f0 : 0xe8731a, { side: THREE.DoubleSide }), 0.2 + k * 0.4, 0, 0);
    pivot.add(seg);
  }
  g.add(ma); ME.manche = { g: ma, pivot };
  // Alix : tenue bleue claire, sans chapeau
  mt_sauf(() => {
    const v = creerPersonnage({ peau: 0xb87a52, coiffure: "courte", cheveux: 0x4a2e1c, tenue: 0x4a90c8, bas: "pantalon", basCouleur: 0x3a4a60 });
    v.position.set(3.4, 0, 2.2); v.rotation.y = Math.atan2(-3.4, -2.2); v.userData.villageois = "Alix"; g.add(v); ME.alix = { x: b.x + 3.4, z: b.z + 2.2 };
  });
  const et = mt_etiquette("Station météo", 2.4); et.position.set(0, 2.2, 0.9); g.add(et);
  ME.groupe.add(g); ME.stationGroupe = g;
  // obstacles (références gardées pour pouvoir les retirer) : l'abri, Alix
  const L = ME.monde.obstacles;
  mt_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 0.75 }]); ME.obs.push(L[n]); });
  if (ME.alix) mt_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: ME.alix.x, z: ME.alix.z, r: 0.5 }]); ME.obs.push(L[n]); });
  mt_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: b.x, z: b.z - 2.4, r: 0.2 }]); ME.obs.push(L[n]); });
  mt_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function mt_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  mt_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
// direction (degrés compas) -> rotation.y pour que l'axe +x local pointe vers cette direction (nord = -z, est = +x)
function mt_rotY(deg) { const a = deg * Math.PI / 180; return Math.atan2(Math.cos(a), Math.sin(a)); }

// ---------- fenêtre (même style que les autres, préfixe mt_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function mt_css() {
  if (document.getElementById("mt_css")) return;
  const s = document.createElement("style"); s.id = "mt_css";
  s.textContent =
    "#mt_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,18,30,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#mt_boite{background:#eef6fc;color:#1c2f44;border-radius:16px;border:6px solid #4a7aa8;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#mt_boite h2{margin:0 0 8px;text-align:center}.mt_p{margin:6px 0;line-height:1.45}.mt_dom{background:#fff;border-left:6px solid #4a7aa8;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".mt_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #9ab4cc;padding:8px 0}.mt_l>div{flex:1;min-width:0}.mt_i{font-size:2em;flex:none;width:52px;text-align:center}" +
    ".mt_s{font-size:.88em;opacity:.85;margin-top:2px}.mt_ok{color:#1f6a2a;font-weight:700}.mt_no{opacity:.65}" +
    ".mt_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".mt_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#8cc0ea;color:#10283f}" +
    ".mt_b.mt_v{background:#2f7ab8;color:#fff}.mt_b.mt_g{background:#6d7a86;color:#fff}.mt_b[disabled]{opacity:.5;cursor:default}.mt_b:focus{outline:3px solid #c06a00}" +
    ".mt_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.mt_pt i{width:12px;height:12px;border-radius:50%;background:#bcd0e2}.mt_pt i.on{background:#2f7ab8}" +
    ".mt_gr{display:flex;gap:6px;align-items:flex-end;height:96px;margin:6px 0 2px;border-bottom:2px solid #4a7aa8;padding:0 2px}" +
    ".mt_c{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:.78em}.mt_c b{display:block;width:100%;max-width:34px;border-radius:4px 4px 0 0;background:#2f7ab8;min-height:2px}" +
    ".mt_c.mt_pl b{background:#1f9a8a}.mt_c.mt_ve b{background:#8a6ab8}.mt_ec{display:flex;gap:6px;padding:0 2px;font-size:.75em;opacity:.85}.mt_ec span{flex:1;text-align:center;min-width:0}" +
    "@media (max-width:560px){#mt_boite{padding:12px}.mt_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function touches_jeu() { try { return touches; } catch (e) { return {}; } }
function mt_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  mt_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function mt_fenetre(titre, html, boutons, texteVoix, touchesF) {
  mt_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  mt_sauf(() => { for (const k in touches_jeu()) touches_jeu()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "mt_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "mt_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "mt_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "mt_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "mt_b mt_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "meteo" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "mt_b mt_g"; fer.id = "mt_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", mt_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); mt_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- graphiques en barres (CSS) : la semaine ----------
function mt_semaine() {
  const d = mt_donnees(); if (!d) return [];
  return Object.keys(d.rel).map(Number).sort((a, b) => a - b).slice(-7).map(j => Object.assign({ j }, d.rel[j]));
}
function mt_graphe(L, cle, classe, haut, unite, fmt) {
  const ech = (v) => Math.max(0, Math.min(1, (v - haut[0]) / (haut[1] - haut[0])));
  let h = "<div class='mt_gr' role='img' aria-label='" + esc(fmt.titre + " : " + L.map(r => "jour " + (r.j + 1) + ", " + fmt.val(r[cle])).join(" ; ")) + "'>";
  L.forEach(r => { h += "<div class='mt_c " + classe + "'><span>" + esc(fmt.val(r[cle], 1)) + "</span><b style='height:" + Math.round(4 + ech(r[cle]) * 76) + "px'></b></div>"; });
  h += "</div><div class='mt_ec' aria-hidden='true'>" + L.map(r => "<span>J" + (r.j + 1) + "</span>").join("") + "</div>";
  return h;
}
function mt_tableau() {
  const L = mt_semaine();
  if (!L.length) return "<p class='mt_p mt_s'>Pas encore de relevé : va voir l'abri blanc de la station, près du village du pré, et appuie sur E.</p>";
  const tf = { titre: "Température en degrés", val: (v) => Math.round(v) + "°" }, pf = { titre: "Pluie des 24 dernières heures, en millimètres", val: (v) => (Math.round(v * 10) / 10 + "").replace(".", ",") }, vf = { titre: "Force du vent, de 0 à 5", val: (v) => String(Math.round(v)) };
  return "<h4 style='margin:10px 0 0'>Température (°C)</h4>" + mt_graphe(L, "t", "", [-10, 35], "°C", tf) +
    "<h4 style='margin:10px 0 0'>Pluie des 24 dernières heures (mm)</h4>" + mt_graphe(L, "p", "mt_pl", [0, 12], "mm", pf) +
    "<h4 style='margin:10px 0 0'>Force du vent (0 calme à 5 très fort)</h4>" + mt_graphe(L, "f", "mt_ve", [0, 5], "", vf) +
    "<div style='margin-top:10px;overflow-x:auto'><table style='border-collapse:collapse;width:100%;font-size:.88em'><tr><th style='text-align:left'>Jour</th><th>Ciel</th><th>Vent</th></tr>" +
    L.map(r => "<tr style='border-top:1px dashed #9ab4cc'><td>Jour " + (r.j + 1) + "</td><td>" + esc(CIEL[r.m]) + "</td><td>" + esc(DIRS_DE[r.d] + ", " + FORCES[r.f].n) + "</td></tr>").join("") + "</table></div>";
}

// ---------- les fenêtres : relevé, explications ----------
function mt_texteVoixMesures(r) { const x = mt_txtMesures(r); return "Température : " + r.t + " degrés. " + "Pluie des 24 dernières heures : " + x.pluie + ". " + "Vent : " + x.vent + ". Le plus froid : " + r.tn + " degrés. Le plus chaud : " + r.tx + " degrés."; }
function mt_ouvrirReleve(message) {
  const d = mt_donnees(); if (!d) return;
  const jour = mt_jour(), fait = d.der === jour, orage = mt_meteoIci() === "orage";
  const r = mt_mesures(), x = mt_txtMesures(r);
  let h = "";
  if (message) h += "<p class='mt_p mt_ok' role='status'>" + esc(message) + "</p>";
  if (orage && !fait) h += "<p class='mt_p mt_dom'>Il y a de l'orage dans le coin. Pas de relevé maintenant : on rentre dans un bâtiment, on s'éloigne de l'eau et on ne reste pas sous un arbre isolé. Reviens quand c'est fini, on prendra les mesures tranquillement.</p>";
  h += "<p class='mt_p'>Journée " + (jour + 1) + " · " + esc(mt_saison()) + " · il est " + Math.floor(mt_heure()) + " h. Voici ce que montrent les instruments.</p>";
  h += "<div class='mt_l'><span class='mt_i' aria-hidden='true'>🌡️</span><div><b>Thermomètre : " + esc(x.temp) + "</b><div class='mt_s'>Le plus froid : " + r.tn + " °C · le plus chaud : " + r.tx + " °C (dernières 24 h de jeu" + (r.heures < 20 ? ", depuis le début de ta partie" : "") + ")</div></div></div>";
  h += "<div class='mt_l'><span class='mt_i' aria-hidden='true'>🌧️</span><div><b>Pluviomètre : " + esc(x.pluie) + "</b><div class='mt_s'>Pluie tombée pendant les dernières 24 h de jeu. 1 mm = 1 litre d'eau par mètre carré.</div></div></div>";
  h += "<div class='mt_l'><span class='mt_i' aria-hidden='true'>🧭</span><div><b>Girouette et manche à air : " + esc(x.vent) + "</b><div class='mt_s'>" + esc(FORCES[r.f].s) + " La girouette montre d'où vient le vent.</div></div></div>";
  h += "<p class='mt_p mt_s'>Ciel en ce moment : " + esc(CIEL[r.m]) + ".</p>";
  h += "<p class='mt_p'>Relevés faits : <b>" + d.n + " sur " + NB_TROPHEE + "</b>" + (meteoComplet(mt_partie()) ? " · 🏆 Météo en herbe" : "") + (fait ? " · relevé du jour fait : reviens demain !" : "") + "</p>";
  const voix = (message || "") + " " + (orage && !fait ? "Il y a de l'orage : pas de relevé maintenant, on rentre dans un bâtiment. " : "") + mt_texteVoixMesures(r) + (fait ? " Le relevé du jour est fait : reviens demain." : "");
  mt_fenetre("La station météo", h, [
    { t: "Noter le relevé du jour", cl: "mt_v", off: fait || orage, f: () => mt_faireReleve() },
    { t: "Voir le tableau", cl: "mt_g", f: () => mt_versCarnet() },
    { t: "Parler à Alix", f: () => mt_expliquer(0) },
  ], voix, { "1": () => { if (!fait && !orage) mt_faireReleve(); }, "2": () => mt_expliquer(0) });
}
function mt_faireReleve() {
  const d = mt_donnees(); if (!d) return;
  const jour = mt_jour();
  if (d.der === jour || mt_meteoIci() === "orage") { mt_ouvrirReleve(); return; }
  const r = mt_mesures();
  d.rel[jour] = { t: r.t, tn: r.tn, tx: r.tx, p: r.p, f: r.f, d: r.d, m: r.m };
  d.n++; d.der = jour;
  for (const k of Object.keys(d.rel).map(Number).sort((a, b) => a - b).slice(0, -14)) delete d.rel[k];
  mt_donner(PIECES_RELEVE);
  mt_sauf(() => ajouterAuJournal("Relevé météo n°" + d.n + " : " + r.t + " °C, " + mt_txtMesures(r).pluie + ", " + mt_txtMesures(r).vent + "."));
  mt_sauf(() => sonEffet("soin")); mt_sauf(() => sauver());
  const tro = mt_trophee();
  mt_ouvrirReleve("Relevé noté dans le carnet ! (+" + PIECES_RELEVE + " pièces)." + tro);
}
function mt_versCarnet() {
  mt_fermer(); mt_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "meteo"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function mt_expliquer(i) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  const rec = mt_fiche(P.id) + (dernier ? mt_trophee() : "");
  let h = "<div class='mt_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='mt_dom'><b>" + esc(P.t) + "</b><p class='mt_p'>" + esc(P.s) + "</p></div>";
  if (P.id === "secu") h += "<p class='mt_p mt_s'>" + esc(SECURITE) + "</p>";
  if (rec) h += "<p class='mt_p mt_ok' role='status'>" + esc(rec.trim()) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "mt_g", f: () => mt_expliquer(i - 1) });
  if (P.nuages) b.push({ t: "Regarder les nuages", cl: "mt_v", f: () => { mt_fermer(); setTimeout(() => { mt_sauf(() => { if (typeof ouvrirCiel === "function") ouvrirCiel(); }); }, 40); } });
  b.push(dernier ? { t: "Terminé", cl: "mt_v", f: () => mt_fermer() } : { t: "Suivant", cl: "mt_v", f: () => mt_expliquer(i + 1) });
  mt_fenetre("Alix explique : " + (i + 1) + " sur " + PAGES.length, h, b, "Alix. " + P.t + ". " + P.s + (P.id === "secu" ? " " + SECURITE : "") + rec, { "1": () => (dernier ? mt_fermer() : mt_expliquer(i + 1)) });
}
function ouvrirMeteo() { if (ME.pret && mt_partie()) mt_ouvrirReleve(); }

// ---------- l'invite « Appuie sur E » ----------
function meteoProche(p) {
  if (!ME.pret || !p || !mt_partie() || !ME.pos) return null;
  if (ME.alix && Math.hypot(p.x - ME.alix.x, p.z - ME.alix.z) < 3.4) return { texte: "Appuie sur E pour parler à Alix, de la station météo", faire: () => mt_expliquer(0) };
  if (Math.hypot(p.x - ME.pos.x, p.z - ME.pos.z) < 3.6) return { texte: "Appuie sur E pour faire le relevé de la station météo", faire: () => mt_ouvrirReleve() };
  return null;
}

// ---------- chaque image ----------
function majMeteo(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = mt_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.t = t || 0;
  ME.dernier += dt;
  const pres = ME.pos ? Math.hypot(jp.x - ME.pos.x, jp.z - ME.pos.z) : 999;
  if (ME.dernier >= 1) {
    const acc = ME.dernier; ME.dernier = 0;
    if (p) {
      mt_sauf(() => mt_echantillon(acc));
      if (ME.stationGroupe) ME.stationGroupe.visible = pres < 110;
      if (pres < 110) {
        const r = mt_mesures();
        if (r && ME.tube) { ME.tube.scale.y = 0.05 + 0.67 * Math.max(0, Math.min(1, (r.t + 10) / 50)); ME.pluvio.scale.y = 0.02 + 0.36 * Math.max(0, Math.min(1, r.p / 12)); }
        if (r) { ME.degCible = r.deg; ME.fCible = r.ff; }
      }
    }
    mt_fonduEtiquettes();
  }
  if (!ME.stationGroupe || pres > 110 || ME.degCible === undefined) return;
  // girouette et manche à air : on s'approche doucement de la cible ; « Réduire les mouvements » : immobiles (posées à la bonne valeur)
  const reduit = mt_reduit();
  if (reduit) { ME.degAff = ME.degCible; ME.fAff = ME.fCible; }
  else {
    let dd = ((ME.degCible - ME.degAff + 540) % 360) - 180;
    ME.degAff += dd * Math.min(1, dt * 1.5); ME.fAff += (ME.fCible - ME.fAff) * Math.min(1, dt * 1.5);
  }
  const rafale = reduit ? 0 : Math.sin((t || 0) * 1.7) * 4 * Math.min(1, ME.fAff / 3);
  // la flèche pointe vers l'endroit d'où vient le vent
  ME.fleche.rotation.y = mt_rotY(ME.degAff + rafale);
  // la manche pointe là où va le vent ; plus il est fort, plus elle se redresse
  ME.manche.g.rotation.y = mt_rotY(ME.degAff + 180 + rafale);
  const lev = Math.max(0, Math.min(1, ME.fAff / 4));
  ME.manche.pivot.rotation.z = -(1 - lev) * 1.3 + (reduit ? 0 : Math.sin((t || 0) * 4.5) * 0.05 * lev);
}

function construireMeteo(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.laPartie = null; ME.degCible = undefined; ME.alix = null;
  ME.pos = mt_place(monde);
  mt_construire();
  ME.pret = true;
}

// ---------- l'onglet « Météo » du carnet ----------
function meteoHtml() {
  const d = mt_donnees();
  let h = "<div id='mt_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌡️ Ma station météo</h3><button type='button' class='k_btn' onclick='meteoEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La station météo apparaît quand une partie est lancée.</p></div>";
  h += "<p>Près du village du pré, un petit abri blanc, un pluviomètre, une girouette et une manche à air. Une fois par journée de jeu, appuie sur E devant l'abri pour faire le relevé. " + esc(SECURITE) + "</p>";
  h += "<p><b>" + d.n + " relevé" + (d.n > 1 ? "s" : "") + " sur " + NB_TROPHEE + "</b>" + (meteoComplet(mt_partie()) ? " · 🏆 Trophée « Météo en herbe »" : "") + " · Alix a expliqué " + mt_nbVues(d) + " fiche" + (mt_nbVues(d) > 1 ? "s" : "") + " sur " + PAGES.length + ".</p>";
  h += "<h4 style='margin:10px 0 2px'>La semaine</h4>" + mt_tableau();
  h += "<h4 style='margin:14px 0 2px'>Les instruments et le ciel</h4>";
  PAGES.forEach(P => {
    h += d.vues[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #9ab4cc'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : parle à Alix, à la station météo près du village du pré.</div>";
  });
  h += "<p><button type='button' class='k_btn' onclick='meteoVersNuages()'>Voir l'onglet Nuages</button></p></div>";
  return h;
}
function meteoVersNuages() { try { k_onglet = "nuages"; k_dessinerListe(); } catch (e) { /* rien */ } }
function meteoEcouter() { mt_sauf(() => { const el = document.getElementById("mt_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "meteo" }); }); }

function meteoVentIci(x, z) {   // cerfvolant.js : le vent là où l'on est (force 0 à 5, d'où il vient en degrés, temps du jeu)
  const a = mt_amb(); let m = a ? mt_sauf(() => a.meteoA(x, z)) : "beau"; if (!CIEL[m]) m = "beau";
  const sec = mt_secondes();
  return { ff: mt_ventForce(sec, m), deg: mt_ventDir(sec), m };
}
function meteoEssais() {
  const d = mt_donnees();
  return { pret: ME.pret, pos: ME.pos, alix: ME.alix, obstacles: ME.obs.length, donnees: d, fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    mesures: mt_mesures, ouvrir: mt_ouvrirReleve, releve: mt_faireReleve, expliquer: mt_expliquer, tableau: mt_tableau, temp: mt_temp, flecheY: () => ME.fleche ? ME.fleche.rotation.y : null,
    manche: () => ME.manche ? { y: ME.manche.g.rotation.y, z: ME.manche.pivot.rotation.z } : null, degAff: () => ME.degAff, echantillon: mt_echantillon, tubeY: () => ME.tube ? ME.tube.scale.y : null };
}

window.meteoVentIci = meteoVentIci; window.construireMeteo = construireMeteo; window.majMeteo = majMeteo; window.meteoProche = meteoProche; window.ouvrirMeteo = ouvrirMeteo;
window.meteoHtml = meteoHtml; window.meteoEcouter = meteoEcouter; window.meteoVersNuages = meteoVersNuages;
window.meteoComplet = meteoComplet; window.meteoEssais = meteoEssais; window.meteoRetirerObstacles = mt_retirerObstacles;
})();
