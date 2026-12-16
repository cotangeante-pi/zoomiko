// cycle.js : LES MÉTAMORPHOSES (A-FAIRE section 29, Codeur 99).
// Au fil des jours et des saisons du jeu (28 jours par an : 7 par saison), on observe de vraies métamorphoses :
//   - la grenouille : pontes (début du printemps) -> têtards -> têtards à pattes -> petites grenouilles ;
//   - le papillon : chenille sur une feuille -> chrysalide -> papillon ;
//   - la libellule : larve dans l'eau -> libellule qui sort de sa vieille peau.
// OÙ : près de la petite mare du refuge si elle est installée, sinon au bord de l'étang ; pour les fleurs : le massif de fleurs du
//   refuge si il est installé, sinon un petit coin de fleurs au bord de l'étang. Chaque étape n'apparaît qu'à sa saison (et de jour pour
//   papillon et libellule). On s'approche DOUCEMENT (si on court, les petits animaux se cachent un instant) et on appuie sur E : on regarde,
//   on ne touche à rien, on n'emporte rien. Chaque étape a une fiche vraie ; le carnet (onglet « Métamorphoses ») a une frise dessinée.
//   Récompense : 30 pièces par cycle complet observé, trophée quand les 3 cycles sont faits.
// INTERFACE (globales, toutes appelées avec « typeof ») :
//   construireCycle(scene, monde)   une fois, après construireMaree
//   majCycle(dt, t, joueurPos)      à chaque image (2 fois par seconde seulement pour les décisions, l'animation à chaque image)
//   cycleProche(p)                  null ou { texte, faire } pour l'invite « Appuie sur E »
//   cycleHtml() / cycleEcouter()    l'onglet du carnet ; ouvrirCycle() ouvre le carnet sur cet onglet
//   cycleNb(partie), NB_CYCLE, cycleComplet(partie)   pour le trophée (regles.js)
//   cycleEssais()                   petit résumé pour les tests (+ cycleForcer(jour, heure) pour tester sans attendre)
// DONNÉES : partie.cycle = { vues: { idEtape: 1 }, finis: { idCycle: 1 } }. Les anciennes parties n'ont rien : créé à la demande, vérifié.
// TEMPS : le jour de l'année vient de jourDeLAnnee() (saisons.js, 0 à 27) ; l'heure de ambiance.heure.
"use strict";
(function () {

const PI = Math.PI;
const PIECES = 30;

// ---------- les étapes : quand (jour de l'année, début inclus, fin exclue), jour seulement ? ----------
const CYCLES = [
  { id: "grenouille", nom: "La grenouille", lieu: "eau", etapes: ["g-ponte", "g-tetard", "g-pattes", "g-grenouille"] },
  { id: "papillon", nom: "Le papillon", lieu: "fleurs", etapes: ["p-chenille", "p-chrysalide", "p-papillon"] },
  { id: "libellule", nom: "La libellule", lieu: "eau", etapes: ["l-larve", "l-libellule"] },
];
const ETAPES = [
  { id: "g-ponte", cycle: "grenouille", nom: "Les œufs de grenouille", court: "les œufs", quand: [[0, 4]], saison: "au début du printemps", jour: false, dx: 0.1, dz: 0.4,
    indice: "des petites billes noires dans une gelée transparente, dans l'eau calme",
    fiche: "Au printemps, les grenouilles viennent pondre dans l'eau calme d'une mare. Les œufs sont de petites billes noires, chacune entourée de gelée, et ils forment un gros paquet qu'on appelle le frai. La gelée protège les œufs et les garde ensemble. Au bout de deux ou trois semaines environ, un têtard sort de chaque œuf.",
    fait: "Une grenouille pond des centaines d'œufs, mais très peu deviendront grandes : beaucoup servent de repas à d'autres animaux de la mare.",
    sans: "On ne touche pas au frai et on n'en emporte pas : il est très fragile, et la mare en a besoin." },
  { id: "g-tetard", cycle: "grenouille", nom: "Les têtards", court: "les têtards", quand: [[4, 8]], saison: "au printemps", jour: false, dx: -0.3, dz: 0.3, fuit: true,
    indice: "de tout petits animaux noirs avec une queue, qui nagent près du fond",
    fiche: "Le têtard vit sous l'eau. Il ressemble un peu à un petit poisson : il a une grosse tête, une queue pour nager, et il respire par des branchies, comme les poissons. Il mange surtout de minuscules algues qu'il racle sur les plantes et sur les pierres.",
    fait: "Un têtard n'a pas encore de pattes : ses pattes poussent plus tard.",
    sans: "On regarde de loin, sans plonger la main : les têtards sont fragiles." },
  { id: "g-pattes", cycle: "grenouille", nom: "Le têtard à pattes", court: "les têtards à pattes", quand: [[8, 12]], saison: "à la fin du printemps", jour: false, dx: -0.3, dz: 0.3, fuit: true,
    indice: "un têtard plus gros, avec de petites pattes",
    fiche: "Peu à peu, le têtard se transforme : ses pattes de derrière poussent d'abord, puis celles de devant. Ses branchies disparaissent et des poumons se forment : il vient respirer de l'air à la surface. Sa queue devient de plus en plus courte, parce que son corps l'utilise petit à petit. Cette grande transformation s'appelle une métamorphose.",
    fait: "Pendant la métamorphose, le têtard mange de moins en moins : sa queue, qui rétrécit, lui sert en partie de réserve de nourriture.",
    sans: "On regarde sans toucher : à ce moment-là, le petit animal est très fragile." },
  { id: "g-grenouille", cycle: "grenouille", nom: "La petite grenouille", court: "la petite grenouille", quand: [[12, 20]], saison: "au début de l'été", jour: false, terre: true, dx: 1.1, dz: 0.5, fuit: true,
    indice: "une toute petite grenouille posée sur une pierre au bord de l'eau",
    fiche: "La petite grenouille a quitté l'eau : elle respire avec ses poumons, et un peu aussi par sa peau, qui doit rester humide. Elle chasse de petits insectes avec sa langue collante, et elle se cache dans l'herbe fraîche. Quand elle sera adulte, dans quelques années, elle reviendra à la mare pour pondre à son tour.",
    fait: "Avec ses yeux sur le dessus de la tête, la grenouille voit presque tout autour d'elle sans bouger, même quand elle est presque toute cachée dans l'eau.",
    sans: "On ne la prend pas dans les mains : notre peau chaude et sèche peut lui faire du mal." },
  { id: "p-chenille", cycle: "papillon", nom: "La chenille", court: "la chenille", quand: [[4, 11]], saison: "au printemps et au début de l'été", jour: true, loin: 4.2, dx: 1.0, dz: 0.2,
    indice: "une petite chenille verte qui mange une feuille",
    fiche: "La chenille sort d'un œuf que la maman papillon a posé sur une feuille. Elle ne fait presque que manger des feuilles, et elle grandit vite. Comme sa peau ne grandit pas, elle en change plusieurs fois. Chaque sorte de chenille a sa plante préférée : certaines choisissent l'ortie, par exemple.",
    fait: "Une chenille mange tellement qu'elle peut devenir des dizaines de fois plus lourde en quelques semaines.",
    sans: "On ne touche pas aux chenilles : certaines ont des poils qui font des démangeaisons. On les regarde de près, sans les déplacer." },
  { id: "p-chrysalide", cycle: "papillon", nom: "La chrysalide", court: "la chrysalide", quand: [[11, 15]], saison: "en été", jour: false, dx: -1.0, dz: 0.1,
    indice: "une petite poche verte-brune qui pend à une tige",
    fiche: "Quand la chenille a fini de grandir, elle s'accroche à une tige, change de peau une dernière fois et devient une chrysalide. Elle ne mange pas et ne bouge presque pas. Mais à l'intérieur, son corps se transforme complètement : c'est une métamorphose. Chez beaucoup de papillons, cela dure une à deux semaines.",
    fait: "Certains papillons passent l'hiver bien cachés en chrysalide et ne sortent qu'au printemps suivant.",
    sans: "On ne secoue pas la tige et on ne touche pas : le papillon à l'intérieur est en train de se former." },
  { id: "p-papillon", cycle: "papillon", nom: "Le papillon", court: "le papillon", quand: [[15, 23]], saison: "en été", jour: true, dx: 0.1, dz: -0.9, fuit: true,
    indice: "un papillon qui vole de fleur en fleur, par beau temps",
    fiche: "Le papillon sort de la chrysalide avec des ailes toutes froissées et molles. Il les déplie et les laisse sécher avant de s'envoler. Il boit le nectar des fleurs avec sa trompe, qui s'enroule comme un ressort quand il ne s'en sert pas. En allant de fleur en fleur, il transporte du pollen : il aide les fleurs à faire des graines. Ses ailes sont couvertes de minuscules écailles.",
    fait: "Les papillons goûtent avec leurs pattes : ils savent si une feuille convient à leurs œufs en se posant dessus.",
    sans: "On regarde sans le toucher : les écailles de ses ailes s'abîment très facilement." },
  { id: "l-larve", cycle: "libellule", nom: "La larve de libellule", court: "la larve de libellule", quand: [[0, 12], [22, 28]], saison: "toute l'année sauf au milieu de l'été", jour: false, dx: 0.3, dz: -0.3,
    indice: "un petit animal brun à six pattes, qui marche doucement au fond de l'eau",
    fiche: "La libellule commence sa vie dans l'eau. La larve respire sous l'eau avec des branchies, et elle chasse de petits animaux de la mare grâce à une lèvre qui se détend vite pour les attraper. Elle peut vivre dans l'eau un an, deux ans, et parfois plusieurs années selon les espèces, en changeant de peau pour grandir.",
    fait: "La larve n'a pas d'ailes. Elle est brune, ce qui la cache bien au fond de l'eau.",
    sans: "On ne la sort pas de l'eau et on ne trouble pas la mare : c'est sa maison." },
  { id: "l-libellule", cycle: "libellule", nom: "La libellule", court: "la libellule", quand: [[12, 20]], saison: "au début de l'été", jour: true, terre: true, loin: 4.2, dx: 0.9, dz: -0.5, fuit: true,
    indice: "un grand insecte aux quatre ailes transparentes, posé sur une tige près de l'eau",
    fiche: "Quand la larve est prête, elle grimpe sur une tige hors de l'eau. Sa peau se fend dans le dos, et la libellule en sort : c'est une métamorphose. La vieille peau vide, qu'on appelle l'exuvie, reste accrochée à la tige. Les ailes se déploient et sèchent, puis la libellule s'envole. Elle chasse en vol des moustiques et d'autres petits insectes, et elle a un très bon sens de la vue.",
    fait: "Une libellule peut voler en avant, en arrière et sur place, avec ses quatre ailes qui bougent séparément.",
    sans: "On regarde la libellule et l'exuvie sans y toucher : la vieille peau est fragile, et elle montre qu'une libellule vient de naître ici." },
];
const PAR_ID = {}; ETAPES.forEach(e => { PAR_ID[e.id] = e; });
const PAR_CYCLE = {}; CYCLES.forEach(c => { PAR_CYCLE[c.id] = c; });
const NB_CYCLE = ETAPES.length;
const RAPPEL = "On regarde sans toucher, on n'emporte rien et on ne dérange pas les animaux. Pour observer pour de vrai : avec un adulte, doucement, près d'une mare.";
const EXPLIQUE = "Une métamorphose, c'est quand un animal change complètement de forme en grandissant : la chenille devient papillon, le têtard devient grenouille, la larve de libellule devient libellule. C'est tout à fait naturel, ça arrive vraiment dans la nature.";

// ---------- petits outils ----------
function c_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function c_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function c_msg(t, ms) { c_sauf(() => messageTemporaire(t, ms || 4500)); }
function c_etat() { try { return etat; } catch (e) { return "pre"; } }
function c_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function c_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function c_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function c_pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
let FORCE = null;   // { jour, heure } pour les essais
function c_jour() {
  if (FORCE && FORCE.jour != null) return FORCE.jour;
  const j = c_sauf(() => jourDeLAnnee());
  return typeof j === "number" && isFinite(j) ? j : 0;
}
function c_heure() { if (FORCE && FORCE.heure != null) return FORCE.heure; try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function c_actif(e) {
  const j = c_jour(), h = c_heure();
  if (!e.quand.some(q => j >= q[0] && j < q[1])) return false;
  if (e.jour && !(h >= 7.5 && h < 19)) return false;
  return true;
}

// ---------- la sauvegarde (créée à la demande, vérifiée) ----------
function c_init(p) {
  p = p || c_partie(); if (!p) return null;
  let o = p.cycle;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.cycle = {};
  if (!o.vues || typeof o.vues !== "object" || Array.isArray(o.vues)) o.vues = {};
  for (const k of Object.keys(o.vues)) if (!PAR_ID[k] || !o.vues[k]) delete o.vues[k];
  if (!o.finis || typeof o.finis !== "object" || Array.isArray(o.finis)) o.finis = {};
  for (const k of Object.keys(o.finis)) if (!PAR_CYCLE[k] || !o.finis[k]) delete o.finis[k];
  return o;
}
function cycleNb(p) { const o = c_init(p); return o ? ETAPES.filter(e => o.vues[e.id]).length : 0; }
function c_cycleFini(o, c) { return c.etapes.every(id => o.vues[id]); }
function cycleComplet(p) { const o = c_init(p); return !!o && CYCLES.every(c => c_cycleFini(o, c)); }

// ---------- matériaux et formes partagés ----------
const MA = {}, GE = {};
function c_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function c_geo(k, f) { return GE[k] || (GE[k] = f()); }
function c_sphere(r, c, x, y, z, sx, sy, sz, opt) { const o = new THREE.Mesh(c_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), c_mat(c, opt)); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
function c_boite(w, h, d, c, x, y, z, opt) { const o = new THREE.Mesh(c_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), c_mat(c, opt)); o.position.set(x, y, z); return o; }
function c_cone(r, h, c, x, y, z) { const o = new THREE.Mesh(c_geo("c" + r + "," + h, () => new THREE.ConeGeometry(r, h, 6)), c_mat(c)); o.position.set(x, y, z); return o; }
function c_cyl(r, h, c, x, y, z) { const o = new THREE.Mesh(c_geo("y" + r + "," + h, () => new THREE.CylinderGeometry(r, r, h, 6)), c_mat(c)); o.position.set(x, y, z); return o; }
function c_aile(r, c, x, y, z, sx, sz, op) { const o = new THREE.Mesh(c_geo("a" + r, () => new THREE.CircleGeometry(r, 8).rotateX(-PI / 2)), c_mat(c, { side: THREE.DoubleSide, transparent: !!op, opacity: op || 1 })); o.position.set(x, y, z); o.scale.set(sx, 1, sz); return o; }

// le petit reflet : une tache de lumière douce (une seule matière partagée, pas d'image à charger)
let REFLET = null;
function c_reflet() {
  if (REFLET) return REFLET;
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const x = cv.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,235,1)"); gr.addColorStop(0.25, "rgba(255,255,220,.55)"); gr.addColorStop(1, "rgba(255,255,220,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  REFLET = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, fog: false, opacity: 0.35 });
  return REFLET;
}

// ---------- les dessins 3D de chaque étape (groupes simples, cachés tant que l'étape n'est pas là) ----------
function c_fabriquer(id) {
  const g = new THREE.Group(), a = { anim: null };
  if (id === "g-ponte") {
    const N = 14, gel = new THREE.InstancedMesh(c_geo("sg", () => new THREE.SphereGeometry(0.07, 7, 5)), new THREE.MeshLambertMaterial({ color: 0xcfe8da, transparent: true, opacity: 0.75 }), N);
    const pt = new THREE.InstancedMesh(c_geo("sp", () => new THREE.SphereGeometry(0.028, 6, 4)), new THREE.MeshLambertMaterial({ color: 0x1c1c18 }), N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < N; i++) { const ang = i * 2.4, r = 0.05 + 0.2 * Math.sqrt((i + 0.5) / N), x = Math.cos(ang) * r, z = Math.sin(ang) * r * 0.8; m.compose(new THREE.Vector3(x, 0.02 + (i % 3) * 0.015, z), q, s); gel.setMatrixAt(i, m); pt.setMatrixAt(i, m); }
    gel.frustumCulled = false; pt.frustumCulled = false; g.add(gel); g.add(pt);
  } else if (id === "g-tetard" || id === "g-pattes") {
    const gros = id === "g-pattes", n = gros ? 3 : 5;
    a.bêtes = [];
    for (let i = 0; i < n; i++) {
      const t = new THREE.Group();
      t.add(c_sphere(gros ? 0.06 : 0.045, gros ? 0x4a4a2a : 0x2a2a22, 0, 0, 0, 1.2, 0.8, 1.4));
      const q = c_cone(gros ? 0.022 : 0.02, gros ? 0.12 : 0.17, gros ? 0x4a4a2a : 0x2a2a22, 0, 0, -0.14); q.rotation.x = -PI / 2; t.add(q);
      if (gros) { t.add(c_boite(0.03, 0.015, 0.07, 0x5a6a30, -0.05, -0.03, -0.06)); t.add(c_boite(0.03, 0.015, 0.07, 0x5a6a30, 0.05, -0.03, -0.06)); t.add(c_sphere(0.012, 0x111111, -0.03, 0.03, 0.06)); t.add(c_sphere(0.012, 0x111111, 0.03, 0.03, 0.06)); }
      g.add(t); a.bêtes.push({ t, ph: i * 1.7, r: 0.22 + (i % 3) * 0.12, v: 0.5 + (i % 2) * 0.25 });
    }
    a.anim = (tt, red) => { for (const b of a.bêtes) { const w = tt * b.v + b.ph, k = red ? 0 : 1; b.t.position.set(Math.cos(w) * b.r * k + (red ? b.r : 0), (gros ? 0.02 : 0.01) + Math.sin(w * 2) * 0.01 * k, Math.sin(w) * b.r * 0.8 * k); b.t.rotation.y = -w + PI; } };
  } else if (id === "g-grenouille") {
    g.add(c_sphere(0.26, 0x8a8a84, 0, 0.02, 0, 1.2, 0.5, 1));
    const f = new THREE.Group(); f.position.y = 0.1;
    f.add(c_sphere(0.075, 0x5a9a3a, 0, 0.05, 0, 1, 0.8, 1.25)); f.add(c_sphere(0.05, 0x64a642, 0, 0.09, 0.09));
    f.add(c_sphere(0.022, 0xe8e8c0, -0.035, 0.14, 0.1)); f.add(c_sphere(0.022, 0xe8e8c0, 0.035, 0.14, 0.1)); f.add(c_sphere(0.011, 0x111111, -0.035, 0.145, 0.115)); f.add(c_sphere(0.011, 0x111111, 0.035, 0.145, 0.115));
    f.add(c_boite(0.03, 0.02, 0.1, 0x4a8a30, -0.07, 0.02, -0.06)); f.add(c_boite(0.03, 0.02, 0.1, 0x4a8a30, 0.07, 0.02, -0.06));
    f.add(c_boite(0.02, 0.05, 0.02, 0x4a8a30, -0.04, 0.025, 0.12)); f.add(c_boite(0.02, 0.05, 0.02, 0x4a8a30, 0.04, 0.025, 0.12));
    g.add(f); a.f = f; f.rotation.y = -0.6;
    a.anim = (tt, red) => { const k = red ? 1 : 1 + Math.sin(tt * 2.2) * 0.05; f.scale.set(1, k, 1); };
  } else if (id === "l-larve") {
    const l = new THREE.Group();
    const c = c_cyl(0.035, 0.26, 0x6a5a3a, 0, 0.04, 0); c.rotation.z = PI / 2; l.add(c); l.add(c_sphere(0.045, 0x5a4a30, 0.15, 0.05, 0)); l.add(c_cone(0.03, 0.08, 0x5a4a30, -0.16, 0.04, 0)); l.children[2].rotation.z = PI / 2;
    for (let i = 0; i < 3; i++) { l.add(c_boite(0.012, 0.012, 0.12, 0x4a3a28, 0.07 - i * 0.07, 0.015, 0)); }
    g.add(l); a.l = l;
    a.anim = (tt, red) => { const w = red ? 0 : tt * 0.12; l.position.set(Math.cos(w) * 0.18, 0, Math.sin(w) * 0.12); l.rotation.y = -w - PI / 2 + (red ? 0 : 0); };
  } else if (id === "l-libellule") {
    // une tige de roseau, la libellule posée au bout, la vieille peau (exuvie) plus bas
    g.add(c_cyl(0.012, 1.1, 0x6a8a3a, 0, 0.55, 0)); g.add(c_boite(0.03, 0.01, 0.4, 0x5a8a30, 0.12, 0.7, 0));
    const d = new THREE.Group(); d.position.set(0, 1.12, 0);
    const c = c_cyl(0.016, 0.3, 0x2a7ac8, 0, 0, 0); c.rotation.x = PI / 2; d.add(c); d.add(c_sphere(0.035, 0x2a6aa8, 0, 0, 0.17)); d.add(c_sphere(0.018, 0x66aa66, 0.025, 0.012, 0.19)); d.add(c_sphere(0.018, 0x66aa66, -0.025, 0.012, 0.19));
    const ailes = []; [[-1, 0.04], [-1, -0.03], [1, 0.04], [1, -0.03]].forEach(([s, z]) => { const w = c_aile(0.16, 0xdfeef5, s * 0.14, 0.015, z, 1, 0.3, 0.55); d.add(w); ailes.push(w); });
    g.add(d); a.d = d;
    const ex = new THREE.Group(); ex.position.set(0, 0.55, 0.03);
    const e1 = c_cyl(0.02, 0.1, 0xc4a870, 0, 0, 0.02); e1.rotation.x = 0.4; ex.add(e1); ex.add(c_sphere(0.022, 0xc4a870, 0, 0.03, 0.05)); ex.add(c_boite(0.01, 0.01, 0.06, 0xb89a68, 0.03, 0, 0)); ex.add(c_boite(0.01, 0.01, 0.06, 0xb89a68, -0.03, 0, 0));
    g.add(ex);
    a.anim = (tt, red) => { if (red) return; d.position.y = 1.12 + Math.sin(tt * 1.3) * 0.004; d.rotation.y = Math.sin(tt * 0.35) * 0.3; };
  } else if (id === "p-chenille") {
    g.add(c_cyl(0.012, 0.5, 0x4a8a3a, 0, 0.25, 0)); const f = new THREE.Group(); f.position.set(0, 0.5, 0);
    f.add(c_aile(0.3, 0x56a844, 0.18, 0, 0, 1.5, 0.9)); f.add(c_boite(0.5, 0.005, 0.02, 0x3a7a2a, 0.18, 0.004, 0)); g.add(f);
    a.segs = [];
    for (let i = 0; i < 6; i++) { const s = c_sphere(0.034, i === 0 ? 0x3a6a20 : (i % 2 ? 0x8ac848 : 0x7ab83c), 0.1 + i * 0.055, 0.56, 0, 1, 1, 1); g.add(s); a.segs.push(s); }
    a.segs[0].position.x = 0.1; g.add(c_sphere(0.008, 0x111111, 0.1 - 0.02, 0.58, 0.025));
    a.anim = (tt, red) => { a.segs.forEach((s, i) => { s.position.y = 0.56 + (red ? 0 : Math.max(0, Math.sin(tt * 1.6 - i * 0.7)) * 0.025); }); };
  } else if (id === "p-chrysalide") {
    g.add(c_cyl(0.012, 0.6, 0x6a5a30, 0, 0.9, 0)).children[0].rotation.z = PI / 2;
    g.add(c_cyl(0.014, 0.9, 0x5a8a3a, -0.25, 0.45, 0));   // la tige qui porte la branche : rien ne flotte
    const c = new THREE.Group(); c.position.set(0.05, 0.9, 0);
    const k = c_cone(0.05, 0.22, 0x9ab05a, 0, -0.13, 0); c.add(k); c.add(c_sphere(0.045, 0x8aa04a, 0, -0.2, 0, 1, 1.2, 1)); c.add(c_sphere(0.008, 0xd8c040, 0.03, -0.14, 0.03)); c.add(c_sphere(0.008, 0xd8c040, -0.03, -0.18, 0.03));
    g.add(c); a.c = c;
    a.anim = (tt, red) => { if (!red) c.rotation.z = Math.sin(tt * 0.9) * 0.05; };
  } else if (id === "p-papillon") {
    g.add(c_cyl(0.012, 0.6, 0x4a8a3a, 0, 0.3, 0)); g.add(c_sphere(0.07, 0xe86aa0, 0, 0.62, 0, 1, 0.5, 1)); g.add(c_sphere(0.045, 0xf0e040, 0, 0.64, 0));
    const p = new THREE.Group();
    p.add(c_cyl(0.012, 0.12, 0x2a2018, 0, 0, 0)).children[0].rotation.x = PI / 2; p.add(c_sphere(0.016, 0x2a2018, 0, 0, 0.07));
    const gau = new THREE.Group(), dro = new THREE.Group();
    gau.add(c_aile(0.1, 0xe8742a, -0.1, 0, -0.02, 1, 1)); gau.add(c_aile(0.07, 0xc85a1a, -0.07, 0, 0.06, 1, 0.8)); gau.add(c_sphere(0.012, 0xf4eadc, -0.14, 0.003, -0.04));
    dro.add(c_aile(0.1, 0xe8742a, 0.1, 0, -0.02, 1, 1)); dro.add(c_aile(0.07, 0xc85a1a, 0.07, 0, 0.06, 1, 0.8)); dro.add(c_sphere(0.012, 0xf4eadc, 0.14, 0.003, -0.04));
    p.add(gau); p.add(dro); p.scale.setScalar(1.6); g.add(p); a.p = p; a.gau = gau; a.dro = dro;
    a.anim = (tt, red) => {
      const w = red ? 0 : tt * 0.5, k = red ? 0.2 : Math.sin(tt * 9) * 0.7 + 0.2;
      p.position.set(Math.cos(w) * 0.45, 0.85 + (red ? 0 : Math.sin(tt * 1.3) * 0.08), Math.sin(w) * 0.45); p.rotation.y = -w + (red ? 0 : PI / 2) + PI;
      gau.rotation.z = k; dro.rotation.z = -k;
    };
  }
  // un petit reflet discret (comme une goutte de rosée au soleil) pour repérer de plus loin la chenille et la libellule
  if (id === "p-chenille" || id === "l-libellule") {
    const r = new THREE.Sprite(c_reflet());
    const lib = id === "l-libellule"; r.scale.set(lib ? 0.42 : 0.3, lib ? 0.42 : 0.3, 1); r.position.set(lib ? 0.05 : 0.2, lib ? 1.3 : 0.7, 0); r.renderOrder = 5;
    g.add(r); a.reflet = r;
    const an = a.anim; a.anim = (tt, red) => { if (an) an(tt, red); r.material.opacity = red ? 0.5 : 0.45 + 0.25 * Math.sin(tt * 2.1); };
  }
  g.visible = false; a.g = g;
  return a;
}

// ---------- les deux endroits : l'eau et les fleurs ----------
const C = { pret: false, scene: null, monde: null, groupe: null, eau: null, fleurs: null, patch: null, rfEau: false, rfFleurs: false, etang: null, derniere: -9, fuiteJusque: -1, t: 0, partieLue: null, actifs: {} };
function c_sol(x, z) { try { return C.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function c_libre(x, z) { try { return !C.monde.dansLEau(x, z) && Math.abs(c_sol(x, z) - c_sol(x + 1.5, z)) < 0.6 && Math.abs(c_sol(x, z) - c_sol(x, z + 1.5)) < 0.6; } catch (e) { return false; } }
function c_trouverEtang() {
  const mo = C.monde; let best = null;
  try {
    for (let x = -63; x <= -63 && !best; x += 1) for (let z = 120; z < 190; z += 0.5) { if (mo.dansLEau(x, z)) { best = { x, zs: z }; break; } }
  } catch (e) { /* rien */ }
  if (!best) best = { x: -63, zs: 158 };
  // un point 1,2 m dans l'eau (jamais plus profond), et un coin de fleurs sur la rive, à côté
  let eau = { x: best.x, z: best.zs + 1.2 };
  for (let k = 0; k < 6; k++) { if (mo.dansLEau(eau.x, eau.z)) break; eau.z += 0.5; }
  let fl = null;
  for (const dx of [5, -5, 7, -7, 3, -3, 9, -9]) { for (let dz = -3; dz >= -8 && !fl; dz -= 1) { const x = best.x + dx, z = best.zs + dz; if (c_libre(x, z)) fl = { x, z }; } if (fl) break; }
  if (!fl) fl = { x: best.x + 4, z: best.zs - 4 };
  return { eau, fl, rive: best };
}
function c_posRefuge(id) {
  try {
    const D = window.refugeDonnees; if (!D) return null;
    const i = D.AMENAGEMENTS.findIndex(a => a.id === id); if (i < 0) return null;
    const a = -PI / 2 + (i + 0.5) / D.AMENAGEMENTS.length * 2 * PI;
    return { x: D.R_CENTRE.x + Math.cos(a) * 5.2, z: D.R_CENTRE.z + Math.sin(a) * 5.2 };
  } catch (e) { return null; }
}
function c_refugePose(id) { const p = c_partie(); return !!(p && p.refuge && p.refuge.pose && p.refuge.pose[id] != null); }
function c_construirePatch() {
  const g = new THREE.Group(), coul = [0xf0e040, 0xffffff, 0xe0508a, 0x7a5ad8, 0xff8a30];
  g.add(new THREE.Mesh(c_geo("herbes", () => new THREE.CylinderGeometry(1.9, 1.9, 0.04, 14)), c_mat(0x6aa04a))).position.y = 0.03;
  for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 0.35 + 1.4 * Math.sqrt((i + 0.5) / 10), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.4 + (i * 37 % 10) / 25; g.add(c_cyl(0.012, h, 0x4a8a3a, x, h / 2, z)); g.add(c_sphere(0.07, coul[i % 5], x, h + 0.03, z)); }
  g.visible = false; return g;
}
function construireCycle(scene, monde) {
  if (C.pret) return;
  C.scene = scene; C.monde = monde;
  try {
    C.groupe = new THREE.Group(); scene.add(C.groupe);
    C.eau = new THREE.Group(); C.fleurs = new THREE.Group(); C.groupe.add(C.eau); C.groupe.add(C.fleurs);
    C.patch = c_construirePatch(); C.fleurs.add(C.patch);
    C.etang = c_trouverEtang();
    for (const e of ETAPES) { const a = c_fabriquer(e.id); a.e = e; C.actifs[e.id] = a; a.g.position.set(e.dx, 0, e.dz); (PAR_CYCLE[e.cycle].lieu === "eau" ? C.eau : C.fleurs).add(a.g); }
    C.groupe.visible = false;
    C.pret = true;
    c_placer(true);
  } catch (err) { console.error(err); }
}
// choisit où sont l'eau et les fleurs : le refuge s'il est installé, sinon l'étang
function c_placer(force) {
  const rm = c_refugePose("mare"), rf = c_refugePose("fleurs");
  if (!force && rm === C.rfEau && rf === C.rfFleurs) return;
  C.rfEau = rm; C.rfFleurs = rf;
  let p;
  if (rm && (p = c_posRefuge("mare"))) { C.eau.position.set(p.x, c_sol(p.x, p.z) + 0.07, p.z); C.eauRefuge = true; }
  else { const e = C.etang.eau; let niv = 0; try { niv = C.monde.niveauEau(e.x, e.z); } catch (er) { niv = c_sol(e.x, e.z); } C.eau.position.set(e.x, niv + 0.04, e.z); C.eauRefuge = false; }
  // la petite grenouille et la tige de la libellule : sur la terre ferme (au refuge, dans la mare peu profonde ; à l'étang, sur la rive)
  for (const e of ETAPES) {
    if (!e.terre) continue;
    const g = C.actifs[e.id].g;
    if (C.eauRefuge) { g.position.set(e.dx, 0, e.dz); continue; }
    const r = C.etang.rive; let x = r.x + e.dx, z = r.zs - 1.2 + e.dz, k = 0;
    const niv = C.eau.position.y - 0.04;
    try { while (k++ < 14 && (C.monde.dansLEau(x, z) || c_sol(x, z) < niv + 0.05)) z -= 0.4; } catch (er) { /* rien */ }
    g.position.set(x - C.eau.position.x, c_sol(x, z) - C.eau.position.y, z - C.eau.position.z);
  }
  if (rf && (p = c_posRefuge("fleurs"))) { C.fleurs.position.set(p.x, c_sol(p.x, p.z), p.z); C.patch.visible = false; }
  else { const f = C.etang.fl; C.fleurs.position.set(f.x, c_sol(f.x, f.z), f.z); C.patch.visible = true; }
}
function c_ou(e) { const a = C.actifs[e.id]; return (PAR_CYCLE[e.cycle].lieu === "eau" ? C.eau : C.fleurs).position; }
function c_spot(e) { const o = c_ou(e), g = C.actifs[e.id].g.position; return { x: o.x + g.x, z: o.z + g.z }; }

// ---------- chaque image ----------
function majCycle(dt, t, p) {
  if (!C.pret || !p) return;
  C.t = t;
  const n = performance.now();
  if (n - C.derniere > 500) {
    C.derniere = n;
    c_placer(false);
    const proche = Math.hypot(p.x - C.eau.position.x, p.z - C.eau.position.z) < 90 || Math.hypot(p.x - C.fleurs.position.x, p.z - C.fleurs.position.z) < 90;
    const vis = proche && !c_grotte();
    C.groupe.visible = vis;
    if (vis) {
      for (const e of ETAPES) {
        const a = C.actifs[e.id]; let v = c_actif(e);
        if (v && e.fuit && t < C.fuiteJusque) v = false;
        if (a.g.visible !== v) a.g.visible = v;
      }
    }
    // si on court tout près des petits animaux, ils se cachent un instant : on regarde doucement
    const ap = c_sauf(() => typeof etatApproche === "function" ? etatApproche() : null);
    if (ap && ap.classe === "court" && (c_sauf(() => typeof approcheActive !== "function" || approcheActive()) !== false)) {
      if (Math.hypot(p.x - C.eau.position.x, p.z - C.eau.position.z) < 7 || Math.hypot(p.x - C.fleurs.position.x, p.z - C.fleurs.position.z) < 7) C.fuiteJusque = t + 4;
    }
  }
  if (C.groupe.visible) { const red = c_reduit(); for (const e of ETAPES) { const a = C.actifs[e.id]; if (a.g.visible && a.anim) a.anim(t, red); } }
}

// ---------- la fenêtre (même forme que les autres panneaux du jeu) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function c_css() {
  if (document.getElementById("cy_css")) return;
  const s = document.createElement("style"); s.id = "cy_css";
  s.textContent =
    "#cy_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,26,12,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#cy_boite{background:#f3f4e0;color:#25301c;border-radius:16px;border:6px solid #5a8a3a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#cy_boite h2{margin:0 0 8px;text-align:center}.cy_p{margin:6px 0;line-height:1.45}.cy_s{font-size:.88em;opacity:.85}" +
    ".cy_ok{color:#2a6a1a;font-weight:700}.cy_l{display:flex;gap:12px;align-items:center}.cy_l>div{flex:1;min-width:0}" +
    ".cy_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".cy_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".cy_b.cy_v{background:#3a8a5a;color:#fff}.cy_b.cy_g{background:#5d6f7d;color:#fff}.cy_b:focus{outline:3px solid #1f4a7a}" +
    "@media (max-width:560px){#cy_boite{padding:12px}.cy_l{flex-direction:column;align-items:stretch}}" +
    ".cy_frise{display:flex;flex-wrap:wrap;align-items:stretch;gap:4px;margin:8px 0}.cy_c{display:flex;flex-direction:column;align-items:center;text-align:center;width:104px;padding:6px 4px;border-radius:10px;background:#eef3d8;font-size:.85em;line-height:1.25}" +
    ".cy_c.cy_non{opacity:.6;background:#e6e6dc}.cy_f{align-self:center;font-size:1.4em;color:#5a8a3a}";
  document.head.appendChild(s);
}
function c_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null;
  c_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function c_fenetre(titre, html, boutons, texteVoix) {
  c_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  c_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "cy_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "cy_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + c_esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "cy_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "cy_b " + (x.cl || ""); bt.textContent = x.t; bt.addEventListener("click", x.f); nav.appendChild(bt); });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "cy_b cy_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "cycle" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "cy_b cy_g"; fer.id = "cy_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", c_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); c_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- les dessins SVG (une vignette par étape) ----------
function c_svg(c, w) { return "<svg viewBox='0 0 80 80' width='" + (w || 84) + "' height='" + (w || 84) + "' role='img' aria-hidden='true' style='flex:none'>" + c + "</svg>"; }
function c_dessin(id, w) {
  const eau = "<rect x='2' y='2' width='76' height='76' rx='12' fill='#cfe6ea'/><rect x='2' y='46' width='76' height='32' rx='12' fill='#7fb6cf'/>";
  const pre = "<rect x='2' y='2' width='76' height='76' rx='12' fill='#dcefd0'/><ellipse cx='40' cy='70' rx='36' ry='9' fill='#8fc070'/>";
  let c;
  if (id === "g-ponte") { c = eau + "<ellipse cx='40' cy='58' rx='28' ry='14' fill='#d7ecde' opacity='.85'/>"; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 5 + 20 * Math.sqrt((i + .5) / 14), x = 40 + Math.cos(a) * r, y = 58 + Math.sin(a) * r * .5; c += "<circle cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' r='4.2' fill='#eef8f0' stroke='#b8d8c4'/><circle cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' r='2' fill='#222'/>"; } }
  else if (id === "g-tetard") c = eau + "<ellipse cx='32' cy='48' rx='11' ry='8' fill='#2a2a22'/><path d='M43 48 Q58 40 70 52 Q58 54 43 50 Z' fill='#2a2a22'/><circle cx='28' cy='44' r='1.6' fill='#fff'/><ellipse cx='20' cy='62' rx='6' ry='4' fill='#2a2a22'/><path d='M26 62 Q34 58 40 64 Q34 66 26 63Z' fill='#2a2a22'/>";
  else if (id === "g-pattes") c = eau + "<ellipse cx='30' cy='46' rx='14' ry='10' fill='#4a4a2a'/><path d='M43 48 Q52 46 58 52 Q52 53 43 51 Z' fill='#4a4a2a'/><circle cx='24' cy='41' r='2' fill='#fff'/><circle cx='24' cy='41' r='.9' fill='#111'/><path d='M36 54 L44 64 L38 66 M30 56 L28 66 L34 67' stroke='#6a7a3a' stroke-width='4' fill='none' stroke-linecap='round'/><path d='M20 52 L14 58' stroke='#6a7a3a' stroke-width='3.5' stroke-linecap='round'/>";
  else if (id === "g-grenouille") c = pre + "<ellipse cx='40' cy='64' rx='26' ry='8' fill='#8a8a84'/><ellipse cx='40' cy='50' rx='17' ry='13' fill='#5a9a3a'/><ellipse cx='40' cy='38' rx='13' ry='9' fill='#64a642'/><circle cx='31' cy='30' r='5' fill='#e8e8c0'/><circle cx='49' cy='30' r='5' fill='#e8e8c0'/><circle cx='31' cy='30' r='2.2' fill='#111'/><circle cx='49' cy='30' r='2.2' fill='#111'/><path d='M26 56 Q16 62 22 66 M54 56 Q64 62 58 66' stroke='#4a8a30' stroke-width='5' fill='none' stroke-linecap='round'/>";
  else if (id === "l-larve") c = eau + "<ellipse cx='38' cy='58' rx='20' ry='7' fill='#6a5a3a'/><circle cx='60' cy='56' r='7' fill='#5a4a30'/><path d='M48 62 L44 70 M38 63 L36 71 M28 62 L22 69 M54 52 L62 46' stroke='#4a3a28' stroke-width='2.5' stroke-linecap='round'/><circle cx='63' cy='54' r='1.5' fill='#fff'/>";
  else if (id === "l-libellule") c = "<rect x='2' y='2' width='76' height='76' rx='12' fill='#cfe6ea'/><path d='M60 78 L60 14' stroke='#5a8a30' stroke-width='3'/><ellipse cx='60' cy='56' rx='3.4' ry='6' fill='#c4a870'/><rect x='14' y='30' width='46' height='5' rx='2.5' fill='#2a7ac8'/><circle cx='12' cy='32' r='5' fill='#2a6aa8'/><ellipse cx='36' cy='22' rx='16' ry='5' fill='#dfeef5' stroke='#9ab8c8' opacity='.85'/><ellipse cx='36' cy='42' rx='16' ry='5' fill='#dfeef5' stroke='#9ab8c8' opacity='.85'/><ellipse cx='28' cy='25' rx='13' ry='4' fill='#dfeef5' stroke='#9ab8c8' opacity='.85'/>";
  else if (id === "p-chenille") { c = pre + "<ellipse cx='42' cy='52' rx='32' ry='11' fill='#56a844'/><path d='M12 52 L72 52' stroke='#3a7a2a' stroke-width='1.5'/>"; for (let i = 0; i < 6; i++) c += "<circle cx='" + (26 + i * 8) + "' cy='" + (42 - (i % 2) * 2) + "' r='5.2' fill='" + (i === 0 ? "#3a6a20" : i % 2 ? "#8ac848" : "#7ab83c") + "'/>"; c += "<circle cx='24' cy='40' r='1.2' fill='#111'/>"; }
  else if (id === "p-chrysalide") c = pre + "<rect x='8' y='12' width='64' height='5' rx='2.5' fill='#6a5a30'/><path d='M40 17 L40 24' stroke='#6a5a30' stroke-width='2'/><path d='M40 24 Q54 38 46 60 Q40 68 34 60 Q26 38 40 24Z' fill='#9ab05a' stroke='#6a8030' stroke-width='1.5'/><circle cx='44' cy='40' r='1.6' fill='#d8c040'/><circle cx='37' cy='52' r='1.6' fill='#d8c040'/>";
  else if (id === "p-papillon") c = pre + "<path d='M40 40 Q18 10 12 36 Q12 48 40 42Z' fill='#e8742a' stroke='#3a2a18' stroke-width='2'/><path d='M40 40 Q62 10 68 36 Q68 48 40 42Z' fill='#e8742a' stroke='#3a2a18' stroke-width='2'/><path d='M40 42 Q20 46 22 62 Q30 66 40 44Z' fill='#c85a1a' stroke='#3a2a18' stroke-width='2'/><path d='M40 42 Q60 46 58 62 Q50 66 40 44Z' fill='#c85a1a' stroke='#3a2a18' stroke-width='2'/><rect x='38' y='30' width='4' height='30' rx='2' fill='#2a2018'/><path d='M39 30 Q34 20 28 18 M41 30 Q46 20 52 18' stroke='#2a2018' stroke-width='1.5' fill='none'/><circle cx='20' cy='30' r='2.6' fill='#f4eadc'/><circle cx='60' cy='30' r='2.6' fill='#f4eadc'/>";
  else c = "<rect x='2' y='2' width='76' height='76' rx='12' fill='#eee'/>";
  return c_svg(c, w);
}

// ---------- observer une étape ----------
function c_gagner(e) {
  const o = c_init(), nouveau = !o.vues[e.id]; o.vues[e.id] = 1;
  let fini = false;
  if (nouveau) {
    c_sauf(() => ajouterAuJournal("Tu as observé " + e.court + " (" + PAR_CYCLE[e.cycle].nom.toLowerCase() + ") : fiche dans le carnet (Métamorphoses)."));
    c_sauf(() => sonEffet("soin"));
    const cy = PAR_CYCLE[e.cycle];
    if (!o.finis[cy.id] && c_cycleFini(o, cy)) {
      o.finis[cy.id] = 1; fini = true;
      const p = c_partie(); if (p) p.pieces = (p.pieces || 0) + PIECES;
      c_sauf(() => ajouterAuJournal("Tu as observé tout le cycle de " + cy.nom.toLowerCase().replace(/^l[ae] /, "la ") + " : +" + PIECES + " pièces !"));
      if (cycleComplet(p)) c_sauf(() => ajouterAuJournal("Tu as observé les 3 métamorphoses : trophée « Métamorphoses en vrai » !"));
    }
    c_sauf(() => sauver());
  }
  return { nouveau, fini };
}
function c_observer(e) {
  if (!c_partie()) return;
  const r = c_gagner(e), cy = PAR_CYCLE[e.cycle], o = c_init();
  const ou = cy.lieu === "eau" ? "dans l'eau et sur ses bords" : "sur les plantes";
  let h = "<div class='cy_l'>" + c_dessin(e.id) + "<div><p class='cy_p'><b>" + c_esc(e.nom) + "</b>" + (r.nouveau ? " <span class='cy_ok'>· nouvelle fiche dans le carnet !</span>" : "") + "</p><p class='cy_p cy_s'>" + c_esc("Tu t'approches doucement, tu t'arrêtes et tu regardes " + ou + ", sans rien toucher.") + "</p></div></div>" +
    "<p class='cy_p'>" + c_esc(e.fiche) + "</p><p class='cy_p'><b>Le savais-tu ?</b> " + c_esc(e.fait) + "</p><p class='cy_p cy_s'>" + c_esc(e.sans) + "</p>";
  const pos = cy.etapes.indexOf(e.id) + 1;
  h += "<p class='cy_p cy_s'>Étape " + pos + " sur " + cy.etapes.length + " du cycle : " + c_esc(cy.nom.toLowerCase()) + ". " + c_esc("Tu en as noté " + cy.etapes.filter(id => o.vues[id]).length + ".") + "</p>";
  if (r.fini) h += "<p class='cy_p cy_ok' role='status'>" + c_esc("Bravo, tu as observé tout le cycle ! +" + PIECES + " pièces.") + (cycleComplet(c_partie()) ? " Et un trophée pour les 3 métamorphoses !" : "") + "</p>";
  const voix = e.nom + ". " + e.fiche + " Le savais-tu ? " + e.fait + " " + e.sans + (r.fini ? " Bravo, tu as observé tout le cycle !" : "");
  c_fenetre(e.nom, h, [{ t: "J'ai bien regardé", cl: "cy_v", f: c_fermer }, { t: "Voir la frise", f: () => { c_fermer(); ouvrirCycle(); } }], voix);
}

// ---------- l'invite « Appuie sur E » ----------
function cycleProche(p) {
  if (!C.pret || !p || !c_partie() || !C.groupe.visible || c_grotte()) return null;
  // plusieurs étapes peuvent être là en même temps : on propose d'abord celle qu'on n'a pas encore notée, sinon la plus proche
  const o = c_init();
  let best = null, bd = 99;
  for (const e of ETAPES) {
    const a = C.actifs[e.id]; if (!a.g.visible) continue;
    const s = c_spot(e), d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d > (e.loin || 2.9)) continue;
    const k = d + (o.vues[e.id] ? 10 : 0);
    if (k < bd) { bd = k; best = e; }
  }
  if (!best) return null;
  const ap = c_sauf(() => typeof etatApproche === "function" ? etatApproche() : null);
  if (ap && ap.classe === "court" && c_sauf(() => typeof approcheActive !== "function" || approcheActive()) !== false) {
    return { d: bd >= 10 ? bd - 10 : bd, texte: "Doucement ! Marche lentement pour ne pas faire peur aux petits animaux", faire: () => c_msg("Les petits animaux n'aiment pas qu'on coure. Marche doucement.", 4500) };
  }
  const e = best;
  return { d: bd >= 10 ? bd - 10 : bd, texte: "Appuie sur E pour observer " + e.court + " (sans toucher)", faire: () => c_observer(e) };
}

// ---------- l'onglet « Métamorphoses » du carnet ----------
function c_ouTrouver(cy) {
  if (cy.lieu === "eau") return "près de la petite mare de ton refuge" + (c_refugePose("mare") ? "" : " (si tu l'installes), ou au bord de l'étang, au sud du pré");
  return "sur les fleurs de ton refuge" + (c_refugePose("fleurs") ? "" : " (si tu les installes), ou dans le petit coin de fleurs au bord de l'étang");
}
function cycleHtml() {
  const p = c_partie(), o = c_init();
  let h = "<div id='cy_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🐸 Les métamorphoses</h3><button type='button' class='k_btn' onclick='cycleEcouter()'>🔊 Écouter</button></div>";
  if (!p || !o) return h + "<p>Cette page apparaît quand une partie est lancée.</p></div>";
  c_css();
  h += "<p>" + c_esc(EXPLIQUE) + "</p>";
  h += "<p><b>" + c_pl(cycleNb(p), "étape observée", "étapes observées") + " sur " + NB_CYCLE + "</b> · " + c_pl(Object.keys(o.finis).length, "cycle complet", "cycles complets") + " sur " + CYCLES.length + (cycleComplet(p) ? " · 🏆 Trophée « Métamorphoses en vrai »" : "") + "</p>";
  h += "<p>Chaque étape arrive à sa saison. Approche-toi doucement (ne cours pas) et appuie sur E. " + c_esc(RAPPEL) + "</p>";
  CYCLES.forEach(cy => {
    h += "<h4 style='margin:14px 0 4px'>" + c_esc(cy.nom) + (o.finis[cy.id] ? " ✔ cycle complet" : "") + "</h4><p style='margin:2px 0;font-size:.9em;opacity:.85'>À chercher " + c_esc(c_ouTrouver(cy)) + ".</p><div class='cy_frise'>";
    cy.etapes.forEach((id, i) => {
      const e = PAR_ID[id], vu = !!o.vues[id];
      if (i) h += "<span class='cy_f' aria-hidden='true'>→</span>";
      h += "<div class='cy_c" + (vu ? "" : " cy_non") + "'>" + (vu ? c_dessin(id, 72) : "<span aria-hidden='true' style='font-size:34px;line-height:72px;height:72px'>❔</span>") + "<b>" + (vu ? c_esc(e.nom) : "À découvrir") + "</b><span>" + c_esc(e.saison) + "</span></div>";
    });
    h += "</div>";
    cy.etapes.forEach(id => {
      const e = PAR_ID[id];
      if (!o.vues[id]) { h += "<p style='margin:6px 0;opacity:.75'><b>À découvrir</b> · indice : " + c_esc(e.indice) + ". " + c_esc(e.saison.charAt(0).toUpperCase() + e.saison.slice(1)) + (e.jour ? ", de jour" : "") + ".</p>"; return; }
      h += "<div style='display:flex;gap:10px;margin:10px 0;padding:6px 0;border-top:1px dashed #9ab;align-items:flex-start'>" + c_dessin(id) + "<div><b>" + c_esc(e.nom) + "</b><br>" + c_esc(e.fiche) + "<br><b>Le savais-tu ?</b> " + c_esc(e.fait) + "<br><i>" + c_esc(e.sans) + "</i></div></div>";
    });
  });
  h += "<p style='font-size:.9em'>Récompense : " + PIECES + " pièces pour chaque cycle observé en entier (une seule fois).</p></div>";
  return h;
}
function cycleEcouter() { c_sauf(() => { const el = document.getElementById("cy_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "cycle" }); }); }
function ouvrirCycle() {
  c_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "cycle"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

function cycleForcer(jour, heure) { FORCE = jour == null && heure == null ? null : { jour, heure }; C.derniere = -9999; }
function cycleEssais() {
  const o = c_partie() ? c_init() : { vues: {}, finis: {} };
  return { pret: C.pret, jour: c_jour(), heure: c_heure(), refugeEau: !!C.rfEau, refugeFleurs: !!C.rfFleurs, eau: C.pret ? { x: C.eau.position.x, y: C.eau.position.y, z: C.eau.position.z } : null,
    fleurs: C.pret ? { x: C.fleurs.position.x, y: C.fleurs.position.y, z: C.fleurs.position.z } : null, etang: C.etang,
    visibles: ETAPES.filter(e => C.pret && C.actifs[e.id].g.visible).map(e => e.id), actives: ETAPES.filter(e => c_actif(e)).map(e => e.id),
    vues: o.vues, finis: o.finis, fenetre: !!fond, spots: ETAPES.map(e => ({ id: e.id, s: C.pret ? c_spot(e) : null })) };
}

window.construireCycle = construireCycle; window.majCycle = majCycle; window.cycleProche = cycleProche; window.ouvrirCycle = ouvrirCycle;
window.cycleHtml = cycleHtml; window.cycleEcouter = cycleEcouter; window.cycleNb = cycleNb; window.cycleComplet = cycleComplet; window.NB_CYCLE = NB_CYCLE;
window.cycleEssais = cycleEssais; window.cycleForcer = cycleForcer;
})();
