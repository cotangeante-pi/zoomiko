// graines.js : LES GRAINES VOYAGEUSES (A-FAIRE section 38, Codeur 172).
// En été et en automne, dans la prairie et sous les arbres, on ramasse (touche E) 5 vraies graines qui voyagent de 5 façons : le pissenlit (parachute de poils porté par le vent),
// l'érable (aile qui tourne comme une hélice), la bardane (crochets qui s'accrochent aux poils et aux vêtements), le gland (enterré par le geai ou l'écureuil, qui en oublient)
// et la cerise sauvage (mangée par un oiseau, le noyau tombe plus loin). Chaque graine a sa fiche vraie et simple. Petite expérience en canvas 2D : on lâche une graine d'érable et une
// graine sans aile de la même hauteur ; l'aile freine la chute (la graine tourne, descend lentement) et le vent peut l'emmener plus loin.
// Défi doux : ramasser les 5. Trophée, onglet du carnet, pièces comme les autres activités.
// Les gains en arbres (planter un gland ou une graine d'érable) restent à la pépinière (pepiniere.js) : ici on RACONTE le voyage, sans doubler la pépinière.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, parents.js)
//   construireGraines(scene, monde) ; majGraines(dt, t, joueurPos) ; graineProche(p) -> null ou { texte, faire } ; grainesOuvrir() (le sachet)
//   grainesHtml() / grainesEcouter() : onglet du carnet ; grainesComplet(partie) : trophée ; grainesEssais()
// DONNÉES : partie.graines = { v, vues: { id : 1 }, exp (0/1 : expérience faite), essais (nombre), defi (0/1) }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
// Perf : AUCUN objet tant qu'on n'est pas dans la bonne saison ; sinon une douzaine de petits groupes (2 à 3 maillages, géométries et matériaux PARTAGÉS par type), visibles à moins de 26 m.
"use strict";

(function () {
const PIECES_GRAINE = 2, PIECES_DEFI = 10, PIECES_EXP = 5, PORTEE = 26, RAYON_E = 2.4;
const PRUDENCE = "Ne goûte jamais une graine ou un fruit ramassé dans la nature, et lave-toi les mains ensuite : on les regarde, on ne les mange pas sans un adulte.";
const GRAINES = [
  { id: "pissenlit", nom: "Pissenlit", art: "une graine de pissenlit", saisons: ["été", "automne"], ou: "dans l'herbe de la prairie", voyage: "par le vent, avec un parachute",
    s: "La boule blanche du pissenlit contient une centaine de petites graines. Chacune porte un parachute de poils très fins. Le moindre souffle de vent les emporte : elles voyagent souvent sur des dizaines de mètres, parfois beaucoup plus loin. Là où une graine se pose, un nouveau pissenlit peut pousser." },
  { id: "erable", nom: "Érable", art: "une graine d'érable", saisons: ["été", "automne"], ou: "sous un érable, au bord de la prairie", voyage: "en tournant comme une hélice",
    s: "La graine d'érable s'appelle une samare : elle a une aile. En tombant, elle tourne comme l'hélice d'un hélicoptère. Cette aile freine la chute : la graine descend doucement, et si le vent souffle, il peut l'emmener bien plus loin de l'arbre qu'une graine sans aile." },
  { id: "bardane", nom: "Bardane", art: "un fruit de bardane", saisons: ["été", "automne"], ou: "au bord du chemin, dans la prairie", voyage: "accrochée aux poils des animaux et à nos vêtements",
    s: "Le fruit de la bardane est couvert de petits crochets. Ils s'accrochent aux poils des animaux qui passent, et aussi à nos chaussettes et à nos vêtements. La graine voyage ainsi, puis finit par tomber loin de la plante. Ces crochets ont donné l'idée du Velcro, inventé par un ingénieur suisse qui avait observé la bardane. On la retire doucement du vêtement, sans la tirer de force." },
  { id: "gland", nom: "Gland", art: "un gland", saisons: ["automne"], ou: "sous un chêne", voyage: "enterré par le geai ou l'écureuil",
    s: "Le gland est le fruit du chêne. À l'automne, le geai et l'écureuil en cachent des centaines dans la terre, pour les manger en hiver. Mais ils en oublient souvent quelques-uns : au printemps, un petit chêne peut sortir de terre, parfois loin de l'arbre d'origine. Les glands ne se mangent pas crus." },
  { id: "cerise", nom: "Cerise sauvage", art: "une cerise sauvage", saisons: ["été"], ou: "au pied des grands arbres, où les oiseaux se posent", voyage: "dans le ventre d'un oiseau, puis tombée plus loin",
    s: "Le merisier donne de petites cerises que les oiseaux aiment. L'oiseau mange la chair du fruit, puis laisse tomber le noyau, ou l'avale et le rejette plus tard avec ses crottes, souvent loin de l'arbre. Le noyau est la graine : s'il tombe dans un bon endroit, un jeune merisier peut pousser. Les fruits sauvages, on ne les mange pas sans un adulte." }
];
const PAR_ID = {}; GRAINES.forEach(g => { PAR_ID[g.id] = g; });
const IDS = GRAINES.map(g => g.id);
const HAUT = 5;   // hauteur du lâcher dans l'expérience, en mètres (schéma)

// ---------- petits outils ----------
function gr_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function gr_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function gr_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function gr_msg(t, ms) { gr_sauf(() => messageTemporaire(t, ms || 4800)); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function gr_saison() { return gr_sauf(() => saisonActuelle()) || "printemps"; }
function gr_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function gr_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function gr_eau(x, z) { try { return !!ME.monde.dansLEau(x, z); } catch (e) { return false; } }
function gr_donner(n) { const p = gr_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; gr_sauf(() => majEquipe()); gr_sauf(() => sonEffet("piece")); } }
function gr_trophee() {
  let tro = ""; const p = gr_partie();
  gr_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function gr_donnees() {
  const p = gr_partie(); if (!p) return null;
  let d = p.graines;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.graines = {};
  d.v = 1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (!PAR_ID[k] || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.exp = d.exp ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  d.defi = d.defi ? 1 : 0;
  return d;
}
function gr_nb(d) { return d ? IDS.filter(k => d.vues[k]).length : 0; }
function grainesComplet(p) { try { const d = p && p.graines; return !!d && !!d.exp && !!d.defi && IDS.every(k => d.vues && d.vues[k]); } catch (e) { return false; } }
function gr_defiTxt(d) { return d.defi ? "Défi réussi : les 5 graines voyageuses sont dans ton sachet !" : "Défi doux : ramasser les 5 graines voyageuses (" + gr_nb(d) + " sur 5)."; }

// ---------- dessins 2D des graines (fiches, sachet, expérience) ----------
function gr_dessin(c, id, x, y, s, ang) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
  if (id === "pissenlit") {   // une graine avec son parachute de poils fins
    c.strokeStyle = "#8a7a5a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -4); c.stroke();
    c.fillStyle = "#8a6a3a"; c.beginPath(); c.ellipse(0, 20, 2.8, 6, 0, 0, 6.3); c.fill();
    c.strokeStyle = "#7d7568"; c.lineWidth = 1.1;
    for (let i = 0; i <= 14; i++) { const a = Math.PI + Math.PI * i / 14; c.beginPath(); c.moveTo(0, -4); c.lineTo(Math.cos(a) * 20, -4 + Math.sin(a) * 20 * 0.9); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(Math.cos(a) * 20, -4 + Math.sin(a) * 18, 1.7, 0, 6.3); c.fill(); }
    c.fillStyle = "#6a5a3a"; c.beginPath(); c.arc(0, -4, 2.2, 0, 6.3); c.fill();
  } else if (id === "erable") {   // une samare : la graine (renflement) et son aile
    const w = ang == null ? 1 : Math.abs(Math.cos(ang)) * 0.85 + 0.15;
    c.fillStyle = "#c9a45e"; c.strokeStyle = "#7a5a22"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-3, 4); c.bezierCurveTo(-4, -14 * w, 4 * w, -26, 14 * w, -24); c.bezierCurveTo(16 * w, -14, 8, -2, 4, 6); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#a07c3a"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-1, 2); c.quadraticCurveTo(2, -12, 11 * w, -22); c.stroke();
    c.fillStyle = "#8e6a2e"; c.beginPath(); c.ellipse(0, 9, 6, 8, 0, 0, 6.3); c.fill(); c.strokeStyle = "#5e4418"; c.stroke();
  } else if (id === "bardane") {   // le fruit hérissé de crochets
    c.strokeStyle = "#6a5a2a"; c.lineWidth = 1.3;
    for (let i = 0; i < 26; i++) { const a = i * 6.2832 / 26, r0 = 11, r1 = 19; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a + 0.35) * (r1 - 3), Math.sin(a + 0.35) * (r1 - 3)); c.stroke(); }
    c.fillStyle = "#7d7a3a"; c.beginPath(); c.arc(0, 0, 12, 0, 6.3); c.fill(); c.strokeStyle = "#4e4a20"; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = "#5e6a2a"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(Math.cos(i * 1.7) * 6, Math.sin(i * 1.7) * 6, 1.6, 0, 6.3); c.fill(); }
  } else if (id === "gland") {   // un gland et sa cupule
    c.fillStyle = "#b07a32"; c.strokeStyle = "#6a4a18"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-9, -3); c.bezierCurveTo(-9, 12, -3, 22, 0, 24); c.bezierCurveTo(3, 22, 9, 12, 9, -3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#7a5a2a"; c.beginPath(); c.moveTo(-11, -2); c.bezierCurveTo(-11, -14, 11, -14, 11, -2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#5a3e18"; c.lineWidth = 0.9; for (let i = -8; i <= 8; i += 4) for (let j = -2; j >= -9; j -= 3.5) { c.beginPath(); c.moveTo(i, j); c.lineTo(i + 2, j + 1.5); c.stroke(); }
    c.strokeStyle = "#5a3e18"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(1, -17); c.stroke();
  } else {   // la cerise sauvage et son noyau
    c.strokeStyle = "#4a6a2a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-4, -12, 4, -20); c.stroke();
    c.fillStyle = "#b01e2a"; c.strokeStyle = "#6a0e18"; c.lineWidth = 1.4; c.beginPath(); c.arc(-6, 12, 10, 0, 6.3); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(-9, 8, 2.6, 4, 0.5, 0, 6.3); c.fill();
    c.fillStyle = "#d8bf8a"; c.strokeStyle = "#8a6a32"; c.beginPath(); c.ellipse(13, 17, 5, 6.6, 0.3, 0, 6.3); c.fill(); c.stroke();
  }
  c.restore();
}
const gr_cacheImg = {};
function gr_img(id, taille) {
  const k = id + "_" + taille;
  if (gr_cacheImg[k] != null) return gr_cacheImg[k];
  const u = gr_sauf(() => {
    const cv = document.createElement("canvas"); cv.width = taille; cv.height = taille;
    const c = cv.getContext("2d"); c.fillStyle = "#f6f1de"; c.fillRect(0, 0, taille, taille);
    gr_dessin(c, id, taille / 2, taille / 2 + (id === "pissenlit" ? 0 : 2), taille / 62 * (id === "bardane" ? 1.5 : 1.3), null);
    return cv.toDataURL("image/png");
  }) || "";
  gr_cacheImg[k] = u; return u;
}
function gr_vignette(id, taille) { return "<img class='gr_im' width='" + taille + "' height='" + taille + "' alt='Dessin : " + esc(PAR_ID[id].nom.toLowerCase()) + "' src='" + gr_img(id, taille) + "'>"; }

// ---------- les petits objets 3D (géométries et matériaux partagés par type) ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, spots: null, fenetre: false, saison: "", t: 0, pos: null };
const MA = {}, GE = {};
function gr_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function gr_ge(k, f) { return GE[k] || (GE[k] = f()); }
function gr_m(geo, c, x, y, z, rx, ry, rz, sx, sy, sz) {
  const o = new THREE.Mesh(geo, gr_mat(c)); o.position.set(x, y, z);
  if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
  if (sx) o.scale.set(sx, sy || sx, sz || sx);
  return o;
}
function gr_corps(id, k) {
  const g = new THREE.Group();
  if (id === "pissenlit") {   // une boule blanche de graines au bout d'une tige
    g.add(gr_m(gr_ge("cyl6", () => new THREE.CylinderGeometry(0.012, 0.016, 1, 5)), 0x6a8a3a, 0, 0.17, 0, 0, 0, 0, 1, 0.34, 1));
    g.add(gr_m(gr_ge("ico1", () => new THREE.IcosahedronGeometry(1, 1)), 0xf4f3ec, 0, 0.4, 0, 0, 0, 0, 0.1));
  } else if (id === "erable") {   // une samare posée dans l'herbe : deux ailes en V et le renflement des graines
    const aile = gr_ge("aile", () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.02, 0.07, 0.07, 0.11, 0.13, 0.11); s.bezierCurveTo(0.14, 0.06, 0.09, 0.01, 0.03, -0.01); s.closePath(); return new THREE.ShapeGeometry(s); });
    const a1 = gr_m(aile, 0xc9a45e, 0.0, 0.04, 0, -1.35, 0.2, 0, 1.1); a1.material = gr_mat(0xc9a45e); a1.material.side = THREE.DoubleSide; g.add(a1);
    const a2 = gr_m(aile, 0xd2ae68, 0.0, 0.04, 0, -1.35, 3.0, 0, 1.1); a2.material = gr_mat(0xc9a45e); g.add(a2);
    g.add(gr_m(gr_ge("ico0", () => new THREE.IcosahedronGeometry(1, 0)), 0x8e6a2e, 0, 0.04, 0, 0, 0, 0, 0.035, 0.025, 0.035));
  } else if (id === "bardane") {   // une tige avec un fruit hérissé
    g.add(gr_m(gr_ge("cyl6", () => new THREE.CylinderGeometry(0.012, 0.016, 1, 5)), 0x6a7a3a, 0, 0.2, 0, 0, 0, 0, 1.4, 0.4, 1.4));
    g.add(gr_m(gr_ge("ico1", () => new THREE.IcosahedronGeometry(1, 1)), 0x78783a, 0, 0.42, 0, 0, 0, 0, 0.075));
    g.add(gr_m(gr_ge("pique", () => new THREE.IcosahedronGeometry(1, 0)), 0x4e4a20, 0.04, 0.46, 0.02, 0.4, 0.2, 0, 0.1));
  } else if (id === "gland") {   // deux glands et leurs cupules
    const corps = gr_ge("glc", () => new THREE.SphereGeometry(1, 8, 6)), cup = gr_ge("glh", () => new THREE.SphereGeometry(1, 8, 4, 0, 6.2832, 0, 1.45));
    g.add(gr_m(corps, 0xb07a32, 0, 0.045, 0, 0, 0, 1.45, 0.06, 0.04, 0.04)); g.add(gr_m(cup, 0x7a5a2a, -0.045, 0.058, 0, 0, 0, 1.45 - 1.57, 0.045, 0.045, 0.045));
    g.add(gr_m(corps, 0xb07a32, 0.02, 0.04, 0.14, 0, 0.8, 1.2, 0.06, 0.04, 0.04));
  } else {   // cerises sauvages tombées et un noyau
    const bille = gr_ge("bille", () => new THREE.SphereGeometry(1, 8, 6));
    g.add(gr_m(bille, 0xb01e2a, 0, 0.035, 0, 0, 0, 0, 0.035)); g.add(gr_m(bille, 0xa01828, 0.07, 0.033, 0.03, 0, 0, 0, 0.033));
    g.add(gr_m(bille, 0xd8bf8a, -0.08, 0.025, 0.08, 0, 0, 0, 0.026, 0.03, 0.022));
  }
  g.scale.setScalar(k || 1.6);
  return g;
}

// ---------- où poser les graines ----------
function gr_zone(x, z) { try { return ME.monde.zoneA(x, z); } catch (e) { return ""; } }
function gr_libre(x, z, r, nomZone) {
  const m = ME.monde;
  if (!m || Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (nomZone && gr_zone(x, z) !== nomZone) return false;
  if (gr_eau(x, z) || gr_eau(x + 1.5, z) || gr_eau(x - 1.5, z) || gr_eau(x, z + 1.5) || gr_eau(x, z - 1.5)) return false;
  for (const v of m.villages || []) if (Math.hypot(x - v.x, z - v.z) < v.rayon + 1) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 4 + r) return false;
  const lp = gr_sauf(() => lieuxEssais().pos);
  if (lp) for (const id in lp) for (const q of lp[id] || []) if (q && Math.hypot(x - q.x, z - q.z) < 5) return false;   // ni sur l'invite d'un autre lieu
  for (const q of gr_sauf(() => pepiniereEssais().tas) || []) if (Math.hypot(x - q.x, z - q.z) < 4.0) return false;   // ni sur un tas de la pépinière
  const h = gr_sol(x, z); if (Math.abs(gr_sol(x + 1, z) - h) > 0.6 || Math.abs(gr_sol(x, z + 1) - h) > 0.6) return false;
  return true;
}
function gr_anneau(cx, cz, r0, r1, nomZone, graine, deja) {
  for (let k = 0; k < 400; k++) {
    const a = gr_hash(graine + k, 1.7) * 6.2832, d = r0 + (r1 - r0) * Math.sqrt(gr_hash(graine + k, 9.1));
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (gr_libre(x, z, 1.2, nomZone) && !deja.some(q => Math.hypot(x - q.x, z - q.z) < 9)) return { x, z };
  }
  return null;
}
function gr_pres(arbre, idx, deja) {   // une place à 1,5 m environ du pied d'un vrai arbre du décor
  for (let k = 0; k < 24; k++) {
    const a = gr_hash(idx + 3, arbre.x + k) * 6.2832, d = arbre.r + 1.1 + k * 0.12;
    const x = arbre.x + Math.cos(a) * d, z = arbre.z + Math.sin(a) * d;
    if (gr_libre(x, z, 0.7) && !deja.some(q => Math.hypot(x - q.x, z - q.z) < 4)) return { x, z };
  }
  return null;
}
function gr_chercherSpots() {
  const maison = { x: 0, z: -6 }, sp = [], dist = a => Math.hypot(a.x - maison.x, a.z - maison.z);
  const arbres = (gr_sauf(() => arbresFruitiers()) || []).filter(a => { const z = gr_zone(a.x, a.z); return z === "pré" || z === "forêt"; }).sort((a, b) => dist(a) - dist(b));
  const poser = (id, i, p) => { if (p) sp.push({ id, cle: id + i, x: p.x, z: p.z }); };
  // le gland : sous les chênes les plus proches
  arbres.filter(a => a.nom === "chene").slice(0, 3).forEach((a, i) => poser("gland", i, gr_pres(a, i, sp)));
  // la cerise : au pied d'un hêtre, d'un bouleau ou d'un autre chêne (les oiseaux s'y posent)
  const autres = arbres.filter(a => a.nom !== "chene").concat(arbres.filter(a => a.nom === "chene").slice(3));
  autres.slice(0, 2).forEach((a, i) => poser("cerise", i, gr_pres(a, 10 + i, sp)));
  // l'érable : près des érables de la pépinière
  const er = (gr_sauf(() => pepiniereEssais().tas) || []).filter(q => q.id === "erable");
  er.slice(0, 3).forEach((q, i) => { let p = null; for (let k = 0; k < 16 && !p; k++) { const a = gr_hash(i + 20, k) * 6.2832, x = q.x + Math.cos(a) * 4.6, z = q.z + Math.sin(a) * 4.6; if (gr_libre(x, z, 0.8)) p = { x, z }; } poser("erable", i, p); });
  if (!sp.some(s => s.id === "erable")) for (let i = 0; i < 2; i++) poser("erable", i, gr_anneau(maison.x, maison.z, 28, 55, "pré", 300 + i * 17, sp));
  // le pissenlit et la bardane : dans l'herbe de la prairie
  for (let i = 0; i < 3; i++) poser("pissenlit", i, gr_anneau(maison.x, maison.z, 14, 40, "pré", 500 + i * 29, sp));
  for (let i = 0; i < 2; i++) poser("bardane", i, gr_anneau(maison.x, maison.z, 22, 50, "pré", 700 + i * 31, sp));
  sp.forEach(s => { s.y = gr_sol(s.x, s.z); s.groupe = null; });
  return sp;
}
function gr_actif(id) { return PAR_ID[id].saisons.indexOf(ME.saison) >= 0; }
function gr_montrer(s, vis) {
  if (vis && !s.groupe) { s.groupe = gr_corps(s.id, s.id === "pissenlit" || s.id === "bardane" ? 3 : 3.8); s.groupe.position.set(s.x, s.y, s.z); s.groupe.rotation.y = gr_hash(s.x, s.z) * 6.28; ME.groupe.add(s.groupe); }
  if (s.groupe) s.groupe.visible = !!vis;
}

// ---------- fenêtre (même style que les autres lieux, préfixe gr_) ----------
let fond = null, cleTouche = null, etatAvant = "pre", anim = null;
function gr_css() {
  if (document.getElementById("gr_css")) return;
  const s = document.createElement("style"); s.id = "gr_css";
  s.textContent =
    "#gr_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(18,26,14,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#gr_boite{background:#f6f4e8;color:#2a2f18;border-radius:16px;border:6px solid #7a8a2a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#gr_boite h2{margin:0 0 8px;text-align:center}.gr_p{margin:6px 0;line-height:1.45}.gr_s{font-size:.9em;opacity:.88}.gr_ok{color:#1f6a3a;font-weight:700}.gr_no{color:#8a2a1a;font-weight:700}" +
    ".gr_im{display:block;border-radius:12px;border:3px solid #7a8a2a;margin:6px auto}" +
    ".gr_cv{display:block;margin:8px auto;width:min(100%,560px);height:auto;border-radius:12px;border:3px solid #7a8a2a}" +
    ".gr_liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:8px 0}" +
    ".gr_case{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border-radius:12px;background:#ecebd4;border:2px solid #c3c598;text-align:center;font:inherit;color:inherit;cursor:pointer;min-height:48px}" +
    ".gr_case.gr_vide{opacity:.55;cursor:default}.gr_case:focus{outline:3px solid #d58a1a}.gr_case img{width:72px;height:72px;border-radius:10px}" +
    ".gr_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".gr_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#dfe6b8;color:#2a2f18}" +
    ".gr_b.gr_v{background:#5f7a1f;color:#fff}.gr_b.gr_g{background:#66707a;color:#fff}.gr_b[disabled]{opacity:.5;cursor:default}.gr_b:focus{outline:3px solid #d58a1a}" +
    "@media (max-width:560px){#gr_boite{padding:12px}}@media (max-height:520px){.gr_cv{max-height:56vh;width:auto;max-width:100%}}";
  document.head.appendChild(s);
}
function gr_touches() { try { return touches; } catch (e) { return {}; } }
function gr_stopAnim() { if (anim && anim.raf) cancelAnimationFrame(anim.raf); anim = null; }
function gr_fermer() {
  gr_stopAnim();
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  gr_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function gr_fenetre(titre, html, boutons, texteVoix, touchesF) {
  gr_css(); gr_stopAnim();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  gr_sauf(() => { for (const k in gr_touches()) gr_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "gr_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "gr_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "gr_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "gr_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "gr_b gr_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "graines" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "gr_b gr_g"; fer.id = "gr_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => gr_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); gr_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function gr_versCarnet() {
  gr_fermer(); gr_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "graines"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- ramasser, fiches, sachet ----------
function gr_ramasser(id) {
  const d = gr_donnees(), G = PAR_ID[id]; if (!d || !G) return;
  const nouveau = !d.vues[id]; d.vues[id] = 1;
  let plus = "";
  if (nouveau) {
    gr_donner(PIECES_GRAINE); plus = "Nouvelle fiche dans le carnet ! +" + PIECES_GRAINE + " pièces.";
    gr_sauf(() => ajouterAuJournal("J'ai trouvé " + G.art + " : elle voyage " + G.voyage + "."));
    if (!d.defi && gr_nb(d) >= IDS.length) { d.defi = 1; gr_donner(PIECES_DEFI); plus += " Défi réussi : les 5 graines voyageuses ! +" + PIECES_DEFI + " pièces."; gr_sauf(() => ajouterAuJournal("J'ai trouvé les 5 graines voyageuses : pissenlit, érable, bardane, gland et cerise sauvage.")); }
    plus += gr_trophee();
    gr_sauf(() => sauver());
  }
  gr_sauf(() => sonEffet("soin"));
  gr_fiche(id, plus);
}
function gr_fiche(id, plus) {
  const d = gr_donnees(), G = PAR_ID[id]; if (!d || !G) return;
  const exp = id === "erable";
  gr_fenetre(G.nom + " : une graine voyageuse",
    gr_vignette(id, 150) + "<p class='gr_p gr_ok' role='status'>" + (plus ? esc(plus) : "") + "</p><p class='gr_p'><b>Elle voyage " + esc(G.voyage) + ".</b></p><p class='gr_p'>" + esc(G.s) + "</p><p class='gr_p gr_s'>Où la trouver : " + esc(G.ou) + ". " + esc(PRUDENCE) + "</p>",
    [exp ? { t: "L'expérience de la chute (1)", cl: "gr_v", f: () => gr_experience() } : { t: "Mon sachet (1)", cl: "gr_v", f: () => grainesOuvrir() }, exp ? { t: "Mon sachet (2)", f: () => grainesOuvrir() } : { t: "Voir le carnet (2)", f: () => gr_versCarnet() }],
    G.nom + ". Elle voyage " + G.voyage + ". " + G.s + " " + PRUDENCE,
    { "1": () => exp ? gr_experience() : grainesOuvrir(), "2": () => exp ? grainesOuvrir() : gr_versCarnet() });
}
function grainesOuvrir() {
  const d = gr_donnees(); if (!d) return;
  let h = "<p class='gr_p'>Cinq graines voyagent de cinq façons. En été et en automne, cherche-les dans la prairie et sous les arbres (touche E près d'une graine).</p><div class='gr_liste' id='gr_liste'></div>" +
    "<p class='gr_p'>" + esc(gr_defiTxt(d)) + "</p><p class='gr_p gr_s'>" + esc(PRUDENCE) + "</p>";
  const exp = !!d.vues.erable;
  gr_fenetre("Mon sachet de graines", h, [{ t: "L'expérience de la chute (1)", cl: "gr_v", f: () => gr_experience(), off: !exp }, { t: "Voir le carnet (2)", f: () => gr_versCarnet() }],
    "Mon sachet de graines. " + gr_defiTxt(d), { "1": () => { if (exp) gr_experience(); }, "2": () => gr_versCarnet() });
  const z = document.getElementById("gr_liste");
  if (z) GRAINES.forEach(G => {
    const b = document.createElement("button"); b.type = "button"; const v = !!d.vues[G.id]; b.className = "gr_case" + (v ? "" : " gr_vide");
    b.innerHTML = (v ? gr_vignette(G.id, 72) : "<span style='font-size:2.2em' aria-hidden='true'>?</span>") + "<b>" + (v ? esc(G.nom) : "Graine à trouver") + "</b><span class='gr_s'>" + (v ? esc(G.voyage) : esc(G.ou) + " (" + esc(G.saisons.join(", ")) + ")") + "</span>";
    if (v) b.addEventListener("click", () => gr_fiche(G.id, "")); else b.setAttribute("aria-disabled", "true");
    z.appendChild(b);
  });
  if (!exp) { const p = document.createElement("p"); p.className = "gr_p gr_s"; p.textContent = "L'expérience s'ouvre dès que tu as ramassé une graine d'érable."; const n = document.querySelector("#gr_boite .gr_nav"); if (n) n.parentNode.insertBefore(p, n); }
}

// ---------- l'expérience : lâcher une graine d'érable et une graine sans aile ----------
// Chiffres d'un schéma, arrondis d'après des mesures usuelles : la samare tombe à environ 1 m/s (elle atteint vite cette vitesse, l'aile freine), une graine lourde sans aile
// tombe presque comme un caillou (g = 9,8 m/s2, l'air la freine très peu sur 5 m) : 5 m en environ 1 seconde. Le vent pousse beaucoup la samare (elle reste longtemps en l'air), peu l'autre.
const VENT = 3;   // m/s, vent léger à modéré
function gr_pose(t, vent, aile) {   // hauteur restante (m) et décalage (m) après t secondes
  if (aile) { const v = 1.0, tau = 0.3, y = v * (t - tau * (1 - Math.exp(-t / tau))); return { h: Math.max(0, HAUT - y), dx: vent ? VENT * 0.5 * (t - 0.3 * (1 - Math.exp(-t / 0.3))) : 0 }; }
  return { h: Math.max(0, HAUT - 4.9 * t * t), dx: vent ? VENT * 0.1 * t * t / 2 : 0 };
}
function gr_tombe(aile, vent) { let t = 0; while (gr_pose(t, vent, aile).h > 0 && t < 60) t += 0.01; return t; }   // temps exact de chute (s)
function gr_sec(v) { return String(Math.round(v * 10) / 10).replace(".", ","); }
function gr_experience() {
  const d = gr_donnees(); if (!d) return;
  let vent = 0;
  const reduit = !!gr_sauf(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  gr_fenetre("L'expérience de la chute",
    "<p class='gr_p'>On lâche en même temps, de la même hauteur (" + HAUT + " mètres), une graine d'érable (avec son aile) et une graine sans aile. Laquelle touche le sol la première ?</p>" +
    "<canvas id='gr_cv' class='gr_cv' width='560' height='385' role='img' aria-label='Dessin de l’expérience : une graine d’érable avec son aile et une graine sans aile tombent de la même hauteur.'></canvas>" +
    "<p class='gr_p' id='gr_res' role='status' aria-live='polite'>Appuie sur « Lâcher » pour commencer.</p><p class='gr_p gr_s'>Schéma simplifié : les chiffres sont arrondis, les distances ne sont pas à l'échelle.</p>",
    [{ t: "Lâcher les graines (1)", cl: "gr_v", id: "gr_lacher", f: () => lacher() }, { t: "Vent : non (2)", id: "gr_vent", f: () => { vent = vent ? 0 : 1; document.getElementById("gr_vent").textContent = "Vent : " + (vent ? "oui" : "non") + " (2)"; dessiner(0); document.getElementById("gr_res").textContent = "Appuie sur « Lâcher » pour commencer."; } }, { t: "Mon sachet (3)", f: () => grainesOuvrir() }],
    "L'expérience de la chute. On lâche en même temps une graine d'érable avec son aile et une graine sans aile, de la même hauteur. La graine d'érable tourne et descend plus lentement. Le vent peut l'emmener plus loin.",
    { "1": () => lacher(), "2": () => document.getElementById("gr_vent").click(), "3": () => grainesOuvrir() });
  const cv = document.getElementById("gr_cv"); if (!cv) return;
  const c = cv.getContext("2d"), W = 560, H = 385, SOL = 318, HAUTPX = 250, TOP = SOL - HAUTPX, X1 = 150, X2 = 400, PXM = HAUTPX / HAUT, DXPX = 12;
  function dessiner(t) {
    const ta = gr_tombe(true, vent), ts = gr_tombe(false, vent), pa = gr_pose(Math.min(t, ta), vent, true), ps = gr_pose(Math.min(t, ts), vent, false);
    c.fillStyle = "#dff0f7"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#8ac05a"; c.fillRect(0, SOL, W, H - SOL); c.fillStyle = "#6aa040"; c.fillRect(0, SOL, W, 5);
    c.fillStyle = "#6a4a28"; c.fillRect(0, TOP - 14, W, 12);   // la branche d'où on lâche
    c.fillStyle = "#3f7a2a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(30 + i * 66, TOP - 20 - (i % 2) * 4, 26, 12, 0.2, 0, 6.3); c.fill(); }
    c.strokeStyle = "#4a3c26"; c.lineWidth = 2; c.fillStyle = "#4a3c26"; c.font = "bold 19px sans-serif"; c.textAlign = "left";
    c.beginPath(); c.moveTo(26, TOP); c.lineTo(26, SOL); c.stroke(); c.beginPath(); c.moveTo(20, TOP); c.lineTo(32, TOP); c.stroke(); c.beginPath(); c.moveTo(20, SOL); c.lineTo(32, SOL); c.stroke();
    c.fillText(HAUT + " m", 36, (TOP + SOL) / 2);
    if (vent) { c.strokeStyle = "#5a86a8"; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const y = TOP + 40 + k * 55, x0 = 60 + k * 18; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 60, y); c.lineTo(x0 + 50, y - 6); c.moveTo(x0 + 60, y); c.lineTo(x0 + 50, y + 6); c.stroke(); } c.fillStyle = "#3a5a78"; c.fillText("vent", 66, TOP + 22); c.fillStyle = "#4a3c26"; }
    c.textAlign = "center"; c.font = "bold 20px sans-serif";
    c.fillText("Graine d'érable (avec aile)", X1 + 20, 22 + 0); c.fillText("Graine sans aile", X2, 22 + 0);
    c.fillStyle = "#4a3c26"; c.font = "18px sans-serif";
    const ya = SOL - pa.h * PXM - 14, ys = SOL - ps.h * PXM - 14, xa = X1 + pa.dx * DXPX, xs = X2 + ps.dx * DXPX;
    c.save(); c.globalAlpha = 0.25; c.setLineDash([4, 5]); c.strokeStyle = "#4a3c26"; c.beginPath(); c.moveTo(X1, TOP); c.lineTo(X1, SOL); c.moveTo(X2, TOP); c.lineTo(X2, SOL); c.stroke(); c.restore();
    gr_dessin(c, "erable", xa, ya, 1.2, t * 9);
    gr_dessin(c, "gland", xs, ys, 0.9, null);
    const aTerre = pa.h <= 0, sTerre = ps.h <= 0;
    c.font = "bold 20px sans-serif"; c.fillStyle = "#2a2f18";
    c.fillText(aTerre ? "au sol : " + gr_sec(ta) + " s" : String(Math.round(t * 10) / 10).replace(".", ",") + " s", X1 + 20, SOL + 26);
    c.fillText(sTerre ? "au sol : " + gr_sec(ts) + " s" : String(Math.round(t * 10) / 10).replace(".", ",") + " s", X2, SOL + 26);
    if (aTerre && vent) { c.font = "17px sans-serif"; c.fillText("emportée de " + String(Math.round(pa.dx)) + " m environ", xa, SOL + 46); }
    if (sTerre && vent) { c.font = "17px sans-serif"; c.fillText("à peine " + String(Math.round(ps.dx * 10) / 10).replace(".", ",") + " m", xs, SOL + 46); }
    return aTerre && sTerre;
  }
  function lacher() {
    gr_stopAnim();
    const res = document.getElementById("gr_res"), b = document.getElementById("gr_lacher");
    const fin = () => {
      const ta = gr_tombe(true, vent), ts = gr_tombe(false, vent), pa = gr_pose(ta, vent, true), ps = gr_pose(ts, vent, false);
      let t = "La graine sans aile touche le sol en " + gr_sec(ts) + " s, la graine d'érable en " + gr_sec(ta) + " s : elle descend environ " + Math.round(ta / ts) + " fois plus lentement. Son aile fait tourner la graine et freine la chute.";
      if (vent) t += " Avec le vent, comme elle reste longtemps en l'air, elle est emportée à environ " + Math.round(pa.dx) + " m de l'arbre, alors que l'autre tombe presque au pied.";
      else t += " Essaie avec du vent : plus elle reste en l'air, plus le vent peut l'emmener loin !";
      let plus = "";
      d.essais = Math.min(99999, d.essais + 1);
      if (!d.exp) { d.exp = 1; gr_donner(PIECES_EXP); plus = " Bravo, tu as fait l'expérience ! +" + PIECES_EXP + " pièces." + gr_trophee(); gr_sauf(() => ajouterAuJournal("J'ai lâché une graine d'érable et une graine sans aile : la graine d'érable tourne et tombe bien plus lentement.")); }
      gr_sauf(() => sauver());
      if (res) res.textContent = t + plus;
      gr_sauf(() => VOIX.lire(t, { origine: "graines" }));
      if (b) b.disabled = false;
    };
    if (b) b.disabled = true;
    if (res) res.textContent = "Elles tombent...";
    if (reduit) { dessiner(60); fin(); return; }
    const t0 = performance.now();
    anim = { raf: 0 };
    const pas = () => {
      if (!anim || !document.getElementById("gr_cv")) return;
      const t = Math.min(30, (performance.now() - t0) / 1000), fini = dessiner(t);
      if (fini) { anim = null; fin(); return; }
      anim.raf = requestAnimationFrame(pas);
    };
    anim.raf = requestAnimationFrame(pas);
  }
  dessiner(0);
}

// ---------- chaque image ----------
function majGraines(dt, t, jp) {
  if (!ME.pret || !jp) return;
  if (!ME.spots) { gr_sauf(() => lieuxEssais().forcer()); ME.spots = gr_chercherSpots() || []; }
  const p = gr_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.t += dt || 0; ME.dernier += dt || 0;
  if (ME.dernier < 0.4) return;
  ME.dernier = 0;
  ME.saison = gr_saison();
  for (const s of ME.spots) {
    const ok = gr_actif(s.id) && Math.hypot(jp.x - s.x, jp.z - s.z) < PORTEE;
    if (ok || s.groupe) gr_montrer(s, ok);
  }
}
function graineProche(p) {
  if (!ME.pret || !p || !ME.spots || ME.fenetre) return null;
  ME.saison = gr_saison();
  const d = gr_donnees(); if (!d) return null;
  for (const s of ME.spots) {
    if (!gr_actif(s.id) || Math.hypot(p.x - s.x, p.z - s.z) > RAYON_E) continue;
    const G = PAR_ID[s.id], v = !!d.vues[s.id];
    return { texte: v ? "Appuie sur E pour regarder " + G.art + " (sa fiche)" : "Appuie sur E pour ramasser " + G.art + " et lire sa fiche", faire: () => gr_ramasser(s.id) };
  }
  return null;
}

function construireGraines(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.spots = null; ME.laPartie = null; ME.fenetre = false; ME.saison = "";
  ME.pret = true;
}

// ---------- l'onglet « Graines » du carnet ----------
function grainesHtml() {
  const d = gr_donnees();
  let h = "<div id='gr_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌰 Graines voyageuses</h3><button type='button' class='k_btn' onclick='grainesEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les graines apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Les plantes ne marchent pas, mais leurs graines voyagent : avec le vent, accrochées aux poils, enterrées ou avalées par des animaux. En été et en automne, cherche-les dans la prairie et sous les arbres (touche E).</p>";
  h += "<p><b>" + esc(gr_defiTxt(d)) + "</b> · Expérience de la chute : " + (d.exp ? "faite" : "à faire (ramasse une graine d'érable)") + "</p>";
  h += "<p><button type='button' class='k_btn' onclick='grainesOuvrir()'>Mon sachet</button> <button type='button' class='k_btn' onclick='grainesExperience()'" + (d.vues.erable ? "" : " disabled") + ">L'expérience de la chute</button></p>";
  GRAINES.forEach(G => {
    const v = !!d.vues[G.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a;display:flex;gap:10px;align-items:flex-start'>" + (v ? gr_vignette(G.id, 72).replace("class='gr_im'", "style='border-radius:10px;border:2px solid #7a8a2a;flex:none'") : "<span style='font-size:2em;width:72px;text-align:center;flex:none' aria-hidden='true'>?</span>") +
      "<div><b>" + esc(v ? G.nom : "Graine à trouver") + "</b><br>" + (v ? "Elle voyage " + esc(G.voyage) + ". " + esc(G.s) : "Cherche-la " + esc(G.ou) + " (" + esc(G.saisons.join(" et ")) + ").") + "</div></div>";
  });
  return h + "<p class='gr_s' style='font-size:.9em'>" + esc(PRUDENCE) + "</p></div>";
}
function grainesEcouter() { gr_sauf(() => { const el = document.getElementById("gr_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "graines" }); }); }
function grainesExperience() { gr_sauf(() => fermerCarnet()); const d = gr_donnees(); if (d && d.vues.erable) gr_experience(); }

function grainesEssais() {
  ME.saison = gr_saison();
  return { pret: ME.pret, groupe: ME.groupe, donnees: gr_donnees(), fenetre: ME.fenetre, pos: IDS.map(id => (ME.spots || []).find(s => s.id === id && gr_actif(s.id))).filter(Boolean).map(s => ({ x: s.x, z: s.z })), spots: (ME.spots || []).map(s => ({ id: s.id, cle: s.cle, x: s.x, z: s.z, visible: !!(s.groupe && s.groupe.visible), actif: gr_actif(s.id) })),
    objets: ME.groupe ? ME.groupe.children.reduce((n, g) => n + (g.visible ? g.children.length : 0), 0) : 0, ramasser: gr_ramasser, fiche: gr_fiche, sachet: grainesOuvrir, experience: gr_experience, tombe: gr_tombe, saison: ME.saison };
}

window.construireGraines = construireGraines; window.majGraines = majGraines; window.graineProche = graineProche; window.grainesOuvrir = grainesOuvrir; window.grainesExperience = grainesExperience;
window.grainesHtml = grainesHtml; window.grainesEcouter = grainesEcouter; window.grainesComplet = grainesComplet; window.grainesEssais = grainesEssais;
})();
