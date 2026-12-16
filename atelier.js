// atelier.js : L'ATELIER DE RÉPARATION DU VILLAGE (A-FAIRE, Codeur 148).
// Un petit atelier ouvert (établi, étagère d'outils, étagère « Réparé ! », quelques objets cassés) près du village du pré, avec Charlie, une personne du village qui aide.
// Ouvert de jour seulement (de 8 h à 18 h du jeu). 4 réparations, une par jour de jeu (on peut toujours s'entraîner sans récompense) :
//   un jouet en bois dont la roue est tombée, un vélo au pneu dégonflé, un livre déchiré, un pull troué.
// Chaque réparation : « remets les étapes dans l'ordre » puis « choisis le bon outil » (2 questions ; une erreur est expliquée, sans pénalité).
// L'objet réparé apparaît sur l'étagère « Réparé ! ». Quatre fiches expliquent, sans culpabiliser, pourquoi réparer aide la planète (moins de déchets, moins de matières à fabriquer).
// SÉCURITÉ : outils, colle, ciseaux et aiguille seulement avec un adulte ; jamais d'appareil branché ni de prise.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireAtelier(scene, monde) ; majAtelier(dt, t, joueurPos) ; atelierProche(p) -> null ou { texte, faire } ; ouvrirAtelier()
//   atelierHtml() / atelierEcouter() : onglet « Atelier » du carnet ; atelierComplet(partie) : trophée ; atelierRetirerObstacles() ; atelierEssais()
// Codeur 180 : l'écran d'accueil montre 5 familles (Réparer et recycler / Vent et ficelles / Mesurer / Expériences / Sons et musique ; Codeur 200 : Expériences séparée de Mesurer ; Codeur 223 : 6e famille « Forces et machines » = levier, poulie, plan incliné, engrenages, entre Expériences et Sons et musique), puis les activités de la famille (cartes) ; « Retour à l'atelier » des modules rouvre la famille en cours ; Échap ou B : retour aux familles, puis fermer. Codeur 232 : « Expériences » (11 cartes) partagée en « Eau et matière » (id eau : bocal, couleurs, empreintes, volcan, eau, ludion, cristaux) et « Lumière, aimants et électricité » (id lumiere : plante, aimants, statique, miroirs) ; 7 familles, touches 1 à 7.
// 5e activité : papier.js (papier recyclé, partie.papier), branché par window.atelierOutils et le bouton « Le papier recyclé » de la fenêtre.
// DONNÉES : partie.atelier = { v, fait: { jouet, velo, livre, pull : jour de la réparation }, vues: { pourquoi, matieres, donner, secu : 1 }, n (réparations finies), der (jour de la dernière), bravo }.
//   Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FICHE = 3, PIECES_REPARATION = 15, OUVRE = 8, FERME = 18;
const SECURITE = "À l'atelier, on utilise les outils, la colle, les ciseaux et l'aiguille seulement avec un adulte. On ne touche jamais à un appareil branché ni à une prise.";
const PAGES = [
  { id: "pourquoi", t: "Pourquoi réparer ?", s: "Quand on répare un objet, on le garde plus longtemps. Il ne part pas à la poubelle, alors il y a moins de déchets à ramasser, à transporter et à traiter. Une roue remise en place, un trou recousu, un pneu regonflé : l'objet sert encore !" },
  { id: "matieres", t: "Moins de matières à fabriquer", s: "Pour fabriquer un objet neuf, il faut des matières (du bois, du métal, du coton, du plastique), de l'eau et de l'énergie, puis il faut le transporter jusqu'au magasin. Réparer demande beaucoup moins : un peu de colle, une rustine, un fil. Chaque objet réparé évite d'en fabriquer un autre." },
  { id: "donner", t: "Quand on ne peut pas réparer", s: "Tout ne se répare pas, et ce n'est pas grave ! Quand un objet ne peut plus être réparé, on peut le donner à quelqu'un qui en a besoin, le prêter, ou le trier pour que ses matières servent à autre chose. Chacun fait ce qu'il peut : un petit geste, c'est déjà très bien." },
  { id: "secu", t: "La sécurité à l'atelier", s: "À l'atelier, les outils servent seulement avec un adulte : marteau, ciseaux, aiguille, colle. On ne touche jamais à un appareil branché ni à une prise : si un objet marche avec l'électricité, on le laisse à un adulte. La colle ne se goûte pas, on la tient loin des yeux, et on se lave les mains après." },
];
const FICHES_ID = PAGES.map(p => p.id);
const REPARATIONS = [
  { id: "jouet", nom: "Le camion en bois", icone: "🚚", cassé: "Une roue est tombée.", plus: "Le petit camion en bois a perdu une roue : elle est par terre, à côté.",
    intro: "Ce petit camion en bois a perdu une roue. L'axe, ce petit bâton sur lequel elle tourne, est encore là. On va la remettre !",
    etapes: [
      { t: "Regarder où la roue se fixe et voir si l'axe est abîmé", pq: "On regarde toujours d'abord ce qui est cassé, pour savoir quoi réparer." },
      { t: "Avec l'adulte, poser une petite goutte de colle à bois sur l'axe", pq: "La colle se met avant la roue, sur l'axe, sinon elle ne se glisse pas au bon endroit. Une petite goutte suffit, et toujours avec un adulte." },
      { t: "Enfiler la roue sur l'axe et la tenir un moment", pq: "Une fois la colle posée, on remet la roue sur l'axe et on la tient pendant que la colle prend." },
      { t: "Laisser sécher avant de jouer", pq: "On joue en dernier : si on roule trop tôt, la roue peut retomber." },
    ],
    outils: [
      { q: "Pour que la roue en bois tienne bien sur l'axe, quel outil prendre ?", c: ["Du ruban adhésif de papier", "De la colle à bois (avec l'adulte)", "De la peinture"], bon: 1,
        non: ["Le ruban se décolle vite quand la roue tourne.", null, "La peinture colore le bois, mais elle ne colle pas la roue."], ok: "La colle à bois prend dans le bois et tient fort, une fois sèche." },
      { q: "Avant de coller, comment nettoyer l'axe ?", c: ["Avec un chiffon sec", "Avec beaucoup d'eau", "Avec du sable"], bon: 0,
        non: [null, "Un bois mouillé colle mal : il faut qu'il soit sec.", "Le sable raye le bois et gêne la colle."], ok: "Un chiffon sec enlève la poussière, et la colle tient mieux sur un bois propre et sec." },
    ],
    fin: "Le camion roule sur ses quatre roues !", journal: "J'ai réparé un camion en bois à l'atelier du village." },
  { id: "velo", nom: "Le vélo", icone: "🚲", cassé: "Le pneu est dégonflé.", plus: "Le vélo a un pneu tout mou : il y a un petit trou dans la chambre à air, le tube gonflable.",
    intro: "Ce vélo a un pneu tout mou. Dans le pneu, il y a un tube gonflable, la chambre à air : elle a un tout petit trou, d'où l'air s'échappe.",
    etapes: [
      { t: "Avec l'adulte, retirer la chambre à air du pneu", pq: "On ne peut pas chercher le trou quand le tube est encore dans le pneu : on le sort d'abord, avec l'adulte." },
      { t: "Gonfler un peu le tube et le plonger dans l'eau pour trouver les bulles", pq: "Les bulles montrent où l'air sort. Il faut avoir sorti le tube pour le plonger dans l'eau." },
      { t: "Sécher le tube et coller une rustine sur le trou", pq: "On sèche d'abord, car la rustine ne colle pas sur du mouillé. Elle se pose juste après avoir trouvé le trou." },
      { t: "Remettre le tube dans le pneu et le regonfler avec la pompe", pq: "On regonfle en dernier, quand le trou est bouché. Sinon, l'air ressortirait." },
    ],
    outils: [
      { q: "Pour trouver le trou, que faut-il utiliser ?", c: ["Une bassine d'eau", "Une lampe", "Une règle"], bon: 0,
        non: [null, "La lampe aide à voir, mais un petit trou ne se voit pas : on le trouve avec les bulles d'air.", "La règle mesure, mais elle ne montre pas où l'air s'échappe."], ok: "Dans l'eau, l'air qui s'échappe fait de petites bulles : elles montrent le trou." },
      { q: "Pour boucher le trou, que faut-il poser ?", c: ["Une feuille d'arbre", "Un ruban de papier", "Une rustine"], bon: 2,
        non: ["Une feuille ne tient pas sur le caoutchouc et laisse passer l'air.", "Le papier se déchire et ne bloque pas l'air.", null], ok: "Une rustine est un petit rond en caoutchouc collant : elle ferme le trou et laisse le tube souple." },
    ],
    fin: "Le pneu est bien gonflé : le vélo peut rouler !", journal: "J'ai aidé à réparer un pneu de vélo avec une rustine." },
  { id: "livre", nom: "Le livre", icone: "📖", cassé: "Une page est déchirée.", plus: "Un livre d'images a une page déchirée en deux.",
    intro: "Ce livre d'images a une page déchirée. Il y a encore tous les morceaux : on peut les recoller.",
    etapes: [
      { t: "Poser le livre à plat et lisser la page", pq: "On commence par poser le livre à plat : c'est plus facile de bien voir la déchirure." },
      { t: "Rapprocher les deux bords de la déchirure, sans qu'ils se chevauchent", pq: "Il faut remettre les bords bout à bout avant de coller, sinon le papier se plisse." },
      { t: "Poser un ruban adhésif transparent spécial papier sur la déchirure", pq: "Le ruban se pose quand les bords sont bien ajustés." },
      { t: "Lisser le ruban avec le doigt, puis refermer le livre", pq: "On lisse à la fin pour que le ruban colle bien, puis on referme le livre." },
    ],
    outils: [
      { q: "Quel ruban faut-il choisir pour réparer une page ?", c: ["Un gros ruban d'emballage marron", "Un ruban adhésif transparent spécial papier", "De la colle forte liquide"], bon: 1,
        non: ["Il est épais, on ne voit plus le dessin et il abîme la page.", null, "Elle fait des plis, et le papier peut se coller à la page d'à côté."], ok: "Le ruban spécial est fin et transparent : on peut encore lire la page." },
      { q: "Pour couper le ruban à la bonne longueur, que faut-il utiliser ?", c: ["Des ciseaux, avec l'adulte", "Un couteau", "Rien : on le déchire en tirant fort"], bon: 0,
        non: [null, "Un couteau est trop dangereux : on n'y touche pas.", "Le ruban risque de se froisser, et il colle aux doigts."], ok: "Les ciseaux coupent droit, et l'adulte reste tout près." },
    ],
    fin: "La page est réparée : on peut relire l'histoire !", journal: "J'ai recollé un livre déchiré avec du ruban transparent." },
  { id: "pull", nom: "Le pull", icone: "🧶", cassé: "Il y a un trou.", plus: "Un pull tout doux a un trou au coude.",
    intro: "Ce pull tout doux a un trou au coude. On va coudre une petite pièce par-dessus, avec l'adulte.",
    etapes: [
      { t: "Poser le pull à plat et regarder la taille du trou", pq: "On regarde d'abord le trou, pour savoir quelle pièce choisir." },
      { t: "Choisir un morceau de tissu un peu plus grand que le trou", pq: "La pièce doit couvrir tout le trou : on la choisit avant de coudre." },
      { t: "Avec l'adulte, coudre la pièce tout autour avec de petits points", pq: "On coud quand la pièce est prête. L'aiguille est pointue : seulement avec l'adulte." },
      { t: "Avec l'adulte, couper le fil, puis essayer le pull", pq: "On coupe le fil à la fin, quand tous les points sont faits. Les ciseaux, avec l'adulte aussi." },
    ],
    outils: [
      { q: "Pour coudre la pièce, que faut-il prendre ?", c: ["Une agrafeuse", "Une aiguille et du fil, avec l'adulte", "De la colle pour papier"], bon: 1,
        non: ["Les agrafes sont pointues et ne tiennent pas dans un tissu qui s'étire.", null, "La colle pour papier ne tient pas sur un tissu, et elle part au lavage."], ok: "Avec l'aiguille et le fil, la pièce tient solidement, même quand on lave le pull." },
      { q: "Quel tissu faut-il choisir pour la pièce ?", c: ["Un morceau de tissu solide", "Une feuille de papier", "Une feuille d'arbre"], bon: 0,
        non: [null, "Le papier se déchire et ne résiste pas au lavage.", "Une feuille se dessèche et s'effrite."], ok: "Un tissu solide résiste quand on porte et quand on lave le pull." },
    ],
    fin: "Le pull est comme neuf, avec une jolie pièce !", journal: "J'ai aidé à recoudre un pull troué avec une pièce." },
];
const REP_ID = REPARATIONS.map(r => r.id);

// ---------- petits outils ----------
function at_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function at_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function at_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function at_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function at_fus(g) { at_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function at_jour() { const a = at_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function at_heure() { const a = at_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function at_ouvert() { const h = at_heure(); return h >= OUVRE && h < FERME; }

function at_donnees() {
  const p = at_partie(); if (!p) return null;
  let d = p.atelier;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.atelier = {};
  d.v = 1;
  if (!d.fait || typeof d.fait !== "object" || Array.isArray(d.fait)) d.fait = {};
  for (const k of Object.keys(d.fait)) if (REP_ID.indexOf(k) < 0 || typeof d.fait[k] !== "number" || !isFinite(d.fait[k])) delete d.fait[k]; else d.fait[k] = Math.floor(d.fait[k]);
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (FICHES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.n = Object.keys(d.fait).length;
  d.der = (typeof d.der === "number" && isFinite(d.der)) ? Math.floor(d.der) : -1;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function atelierComplet(p) { try { return !!p && !!p.atelier && !!p.atelier.fait && REP_ID.every(k => typeof p.atelier.fait[k] === "number" && isFinite(p.atelier.fait[k])) && !!p.atelier.vues && FICHES_ID.every(k => p.atelier.vues[k]); } catch (e) { return false; } }
function at_nbVues(d) { return d ? FICHES_ID.filter(k => d.vues[k]).length : 0; }
function at_donner(n) { const p = at_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; at_sauf(() => majEquipe()); at_sauf(() => sonEffet("piece")); } }
function at_trophee() {
  let tro = ""; const p = at_partie();
  at_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function at_fiche(id) {
  const d = at_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; at_donner(PIECES_FICHE);
  at_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)";
}
function at_peutNouvelle(d) { return d.der !== at_jour(); }

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function at_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function at_geo(k, f) { return GE[k] || (GE[k] = f()); }
function at_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function at_boite(w, h, d, c, x, y, z) { return at_mesh(at_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), at_mat(c), x, y, z); }
function at_cyl(r, h, c, x, y, z, seg, axe) {   // axe : "x" ou "z" (sinon vertical)
  const o = at_mesh(at_geo("c" + r + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(r, r, h, seg || 8, 1)), at_mat(c), x, y, z);
  if (axe === "z") o.rotation.x = Math.PI / 2; else if (axe === "x") o.rotation.z = Math.PI / 2;
  return o;
}
function at_tore(R, r, c, x, y, z) { return at_mesh(at_geo("t" + R + "," + r, () => new THREE.TorusGeometry(R, r, 5, 16)), at_mat(c), x, y, z); }
const BOIS = 0x8a5a2b, BOIS_CLAIR = 0xc09a5e, PLANCHE = 0xb68a50, TOIT = 0x7a8c9a, GRIS = 0x8a929a, ROUGE = 0xc84a30, BLEU = 0x3a6ab8, JAUNE = 0xe8c040, VERT = 0x3a9a7a;

// ---------- les objets (petits groupes fusionnés : un seul maillage chacun) ----------
function at_objJouet(ok) {
  const g = new THREE.Group();
  g.add(at_boite(0.5, 0.16, 0.22, ROUGE, 0, 0.14, 0)); g.add(at_boite(0.2, 0.16, 0.2, JAUNE, 0.16, 0.3, 0)); g.add(at_boite(0.14, 0.05, 0.2, BOIS, -0.1, 0.25, 0));
  for (const [x, z] of [[-0.15, 0.13], [0.15, 0.13], [-0.15, -0.13]]) g.add(at_cyl(0.07, 0.05, 0x3a2a1c, x, 0.07, z, 10, "z"));
  g.add(at_cyl(0.015, 0.06, BOIS, 0.15, 0.07, -0.14, 6, "z"));
  if (ok) g.add(at_cyl(0.07, 0.05, 0x3a2a1c, 0.15, 0.07, -0.13, 10, "z"));
  else g.add(at_cyl(0.07, 0.05, 0x3a2a1c, 0.42, 0.025, -0.12, 10));
  at_fus(g); return g;
}
function at_objLivre(ok) {
  const g = new THREE.Group();
  g.add(at_boite(0.34, 0.06, 0.26, BLEU, 0, 0.03, 0)); g.add(at_boite(0.31, 0.045, 0.24, 0xf4f0e0, 0.01, 0.035, 0.005)); g.add(at_boite(0.1, 0.01, 0.12, JAUNE, -0.06, 0.07, 0));
  if (ok) g.add(at_boite(0.05, 0.075, 0.2, 0xeaf2f4, 0.08, 0.04, 0));
  else { const m = at_boite(0.13, 0.008, 0.1, 0xf4f0e0, 0.27, 0.005, 0.08); m.rotation.y = 0.5; g.add(m); g.add(at_boite(0.02, 0.07, 0.2, 0x6a7a8a, 0.1, 0.04, 0)); }
  at_fus(g); return g;
}
function at_objPull(ok) {
  const g = new THREE.Group();
  g.add(at_boite(0.5, 0.1, 0.4, VERT, 0, 0.05, 0)); g.add(at_boite(0.15, 0.09, 0.3, VERT, -0.3, 0.05, 0.06)); g.add(at_boite(0.15, 0.09, 0.3, VERT, 0.3, 0.05, 0.06));
  if (ok) { g.add(at_boite(0.15, 0.012, 0.13, 0xe08a3a, 0.08, 0.103, 0.02)); for (let k = 0; k < 4; k++) g.add(at_boite(0.012, 0.014, 0.012, 0x3a2a1c, 0.02 + k * 0.045, 0.108, 0.1)); }
  else g.add(at_boite(0.1, 0.012, 0.1, 0x20362c, 0.08, 0.103, 0.02));
  at_fus(g); return g;
}
function at_objVelo(ok) {
  const g = new THREE.Group();
  g.add(at_tore(0.4, 0.045, 0x2a2a2a, -0.55, 0.4, 0)); const roue = at_tore(0.4, 0.045, 0x2a2a2a, 0.55, ok ? 0.4 : 0.34, 0); if (!ok) roue.scale.y = 0.82; g.add(roue);
  const tube = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), o = at_cyl(0.022, L, ROUGE, (x1 + x2) / 2, (y1 + y2) / 2, 0, 5, "z"); o.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; o.rotation.x = 0; return o; };
  g.add(tube(-0.55, 0.4, -0.1, 0.4)); g.add(tube(-0.1, 0.4, 0.2, 0.78)); g.add(tube(-0.55, 0.4, -0.1, 0.8 - 0.02)); g.add(tube(-0.1, 0.4, -0.12, 0.78)); g.add(tube(0.2, 0.78, 0.55, ok ? 0.4 : 0.34)); g.add(tube(-0.12, 0.78, 0.2, 0.78));
  g.add(at_boite(0.2, 0.04, 0.08, 0x3a2a1c, -0.14, 0.84, 0)); g.add(at_boite(0.04, 0.04, 0.3, 0x3a3a3a, 0.2, 0.84, 0));
  if (!ok) g.add(at_boite(0.05, 0.05, 0.05, 0xe8c040, 0.55, 0.0, 0.12));
  at_fus(g); return g;
}
const OBJ = { jouet: at_objJouet, velo: at_objVelo, livre: at_objLivre, pull: at_objPull };

// ---------- l'étiquette ----------
function at_etiquette(texte, w, couleur) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,247,226,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = couleur || "#a0602a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2410"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.4, (w || 2.4) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const AV = new THREE.Vector3();
function at_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(AV);
    const dd = camera.position.distanceTo(AV);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 50;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, pos: null, rot: 0, g: null, charlie: null, cassés: {}, repares: {}, banc: null, gensPos: null, ouvertAff: null };

function at_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = at_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7]]) if (Math.abs(at_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
function at_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  at_sauf(() => ajoute(potagerEssais().pos)); at_sauf(() => ajoute(pepiniereEssais().table));
  at_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  at_sauf(() => ajoute(fetesEssais().spot)); at_sauf(() => ajoute(feucampEssais().pos)); at_sauf(() => ajoute(etatRefuge().centre));
  at_sauf(() => ajoute(fermeEssais().pos)); at_sauf(() => ajoute(meteoEssais().pos)); at_sauf(() => ajoute(nocturneEssais().pos)); at_sauf(() => ajoute(solEssais().c));
  at_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  at_sauf(() => ajoute(mareEssais().pos));
  at_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.lampes); });
  return L;
}
function at_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = at_autresLieux();
  for (const [r0, r1, ecart, rr] of [[15, 46, 12, 4.8], [14, 70, 8, 4.8], [14, 80, 5, 4.0]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.53 + 0.9, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart + 5)) continue;
      if (at_libre(x, z, rr)) return { x, z, vil };
    }
  }
  return { x: vil.x - 22, z: vil.z + 18, vil };
}
function at_monde(lx, lz) {   // repère local de l'atelier -> monde
  const c = Math.cos(ME.rot), s = Math.sin(ME.rot);
  return { x: ME.pos.x + lx * c + lz * s, z: ME.pos.z - lx * s + lz * c };
}

// ---------- l'atelier ----------
function at_construire() {
  const b = at_place(ME.monde), y0 = at_sol(b.x, b.z);
  ME.pos = { x: b.x, z: b.z }; ME.rot = Math.atan2(b.vil.x - b.x, b.vil.z - b.z);
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z); g.rotation.y = ME.rot;
  const fix = new THREE.Group();
  fix.add(at_boite(6.4, 0.34, 4.6, PLANCHE, 0, 0.0, 0));                                   // plancher
  for (let k = -2; k <= 2; k++) fix.add(at_boite(0.04, 0.02, 4.5, BOIS, k * 1.2, 0.18, 0));
  fix.add(at_boite(6.2, 2.5, 0.14, BOIS_CLAIR, 0, 1.45, -2.15));                              // mur du fond
  for (const x of [-3.0, 3.0]) { fix.add(at_boite(0.16, 2.8, 0.16, BOIS, x, 1.55, 2.1)); fix.add(at_boite(0.16, 2.8, 0.16, BOIS, x, 1.55, -2.1)); }
  const toit = at_boite(6.9, 0.14, 5.2, TOIT, 0, 3.0, 0); toit.rotation.x = 0.1; fix.add(toit);   // toit en pente douce, plus haut au fond
  fix.add(at_boite(6.9, 0.2, 0.1, 0x5a6a78, 0, 2.86, 2.62));
  // étagère d'outils (à gauche, au mur du fond)
  for (const y of [1.1, 1.75]) fix.add(at_boite(2.2, 0.08, 0.5, BOIS, -1.9, y, -1.85));
  fix.add(at_boite(0.08, 1.0, 0.5, BOIS, -3.0, 1.45, -1.85)); fix.add(at_boite(0.08, 1.0, 0.5, BOIS, -0.8, 1.45, -1.85));
  const t = (o, x, y, z) => { o.position.x += x; o.position.y += y; o.position.z += z; fix.add(o); };
  t(at_boite(0.34, 0.035, 0.035, BOIS, 0, 0, 0), -2.7, 1.18, -1.8); t(at_boite(0.1, 0.07, 0.07, GRIS, 0, 0, 0), -2.55, 1.2, -1.8);   // marteau
  t(at_boite(0.04, 0.2, 0.025, ROUGE, 0, 0, 0), -2.2, 1.24, -1.8); t(at_boite(0.04, 0.2, 0.025, ROUGE, 0, 0, 0), -2.15, 1.24, -1.8); t(at_boite(0.1, 0.05, 0.03, GRIS, 0, 0, 0), -2.18, 1.37, -1.8);   // pince
  t(at_tore(0.08, 0.025, 0xe8e0d0, 0, 0, 0), -1.7, 1.2, -1.8);                                                   // ruban adhésif
  t(at_cyl(0.05, 0.2, 0xf4f4f0, 0, 0, 0, 8), -1.35, 1.24, -1.8); t(at_cyl(0.03, 0.05, 0xe08a3a, 0, 0, 0, 8), -1.35, 1.38, -1.8);   // colle
  t(at_cyl(0.07, 0.12, 0x8a6ab8, 0, 0, 0, 8), -2.6, 1.84, -1.85); t(at_cyl(0.07, 0.12, 0xb84a6a, 0, 0, 0, 8), -2.2, 1.84, -1.85);   // fils
  t(at_boite(0.4, 0.015, 0.06, JAUNE, 0, 0, 0), -1.6, 1.8, -1.8);                                                  // règle
  t(at_cyl(0.015, 0.7, 0x3a6ab8, 0, 0, 0, 6, "x"), -1.2, 1.84, -1.8);                                           // pompe
  // l'établi
  const bx = -1.0, bz = 0.3;
  fix.add(at_boite(2.4, 0.1, 0.95, BOIS, bx, 0.92, bz));
  for (const [dx, dz] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]]) fix.add(at_boite(0.1, 0.8, 0.1, BOIS, bx + dx, 0.5, bz + dz));
  fix.add(at_boite(2.2, 0.06, 0.8, BOIS_CLAIR, bx, 0.38, bz));
  fix.add(at_boite(0.4, 0.12, 0.3, 0x6a7a8a, bx + 1.0, 1.03, bz - 0.2));   // un petit étau
  // étagère « Réparé ! » (à droite)
  for (const y of [1.2, 1.9]) fix.add(at_boite(2.3, 0.08, 0.5, BOIS, 1.9, y, -1.85));
  fix.add(at_boite(0.08, 1.2, 0.5, BOIS, 0.75, 1.5, -1.85)); fix.add(at_boite(0.08, 1.2, 0.5, BOIS, 3.0 - 0.1, 1.5, -1.85));
  at_fus(fix); g.add(fix);
  // objets cassés (établi et sol) et objets réparés (étagère) : un maillage chacun, montrés ou cachés selon la sauvegarde
  const place = { jouet: [bx - 0.75, 0.97, bz], livre: [bx - 0.05, 0.97, bz + 0.05], pull: [bx + 0.6, 0.97, bz + 0.05] };
  for (const r of REP_ID) {
    const c = OBJ[r](false), s = OBJ[r](true);
    if (r === "velo") { c.position.set(2.0, 0.17, 0.5); c.rotation.y = 0.3; s.position.set(1.95, 1.98, -1.85); s.scale.setScalar(0.38); }
    else { c.position.set(place[r][0], place[r][1], place[r][2]); c.rotation.y = r === "livre" ? 0.2 : 0; }
    if (r === "jouet") s.position.set(1.2, 1.28, -1.85);
    else if (r === "livre") s.position.set(2.1, 1.28, -1.85);
    else if (r === "pull") s.position.set(2.65, 1.28, -1.85);
    g.add(c); g.add(s); ME.cassés[r] = c; ME.repares[r] = s;
  }
  const et = at_etiquette("Atelier de réparation", 3.2); et.position.set(0, 3.7, 1.2); g.add(et);
  const e2 = at_etiquette("Réparé !", 1.5, "#2a8a4a"); e2.position.set(1.9, 2.45, -1.7); g.add(e2);
  const e3 = at_etiquette("Les outils", 1.4); e3.position.set(-1.9, 2.4, -1.7); g.add(e3);
  // Charlie, une personne du village (visible seulement quand l'atelier est ouvert)
  at_sauf(() => {
    const v = creerPersonnage({ peau: 0xa8784c, coiffure: "courte", cheveux: 0x2a1a10, tenue: 0xd0803a, bas: "pantalon", basCouleur: 0x3a4a60 });
    v.position.set(0.6, 0.17, 0.2); v.rotation.y = 0.4; v.userData.villageois = "Charlie"; g.add(v); ME.charlie = v;
  });
  ME.groupe.add(g); ME.g = g;
  // obstacles retirables : établi, mur du fond (3), vélo, Charlie
  const L = ME.monde.obstacles, pts = [[bx, bz, 1.25], [-2.0, -1.9, 1.0], [0.0, -1.9, 0.9], [2.0, -1.9, 1.0], [2.0, 0.5, 0.45], [0.6, 0.2, 0.45]];
  for (const [lx, lz, r] of pts) { const q = at_monde(lx, lz); at_sauf(() => { const n = L.length; ME.monde.ajouterObstacles([{ x: q.x, z: q.z, r }]); ME.obs.push(L[n]); }); }
  ME.banc = at_monde(bx + 0.4, bz + 0.2);
  ME.centre = at_monde(0, 0.4);
  at_rafraichir();
}
function at_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  at_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function at_rafraichir() {   // d'après la sauvegarde : qui est réparé, qui est cassé, Charlie présent ou non
  const d = at_donnees();
  for (const r of REP_ID) {
    const fait = !!d && typeof d.fait[r] === "number" && isFinite(d.fait[r]);
    if (ME.cassés[r]) ME.cassés[r].visible = !fait;
    if (ME.repares[r]) ME.repares[r].visible = fait;
  }
  const ouv = at_ouvert();
  if (ME.charlie) ME.charlie.visible = ouv;
  ME.ouvertAff = ouv;
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function at_css() {
  if (document.getElementById("ate_css")) return;
  const s = document.createElement("style"); s.id = "ate_css";
  s.textContent =
    "#ate_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,8,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ate_boite{background:#fbf5e8;color:#2a2014;border-radius:16px;border:6px solid #b0702a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#ate_boite h2{margin:0 0 8px;text-align:center}.ate_p{margin:6px 0;line-height:1.45}.ate_dom{background:#fff;border-left:6px solid #b0702a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".ate_dom.ate_no{border-left-color:#c07a00;background:#fff4dc}.ate_dom.ate_oui{border-left-color:#2a8a4a;background:#effaf0}.ate_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8a878;padding:8px 0}.ate_l>div{flex:1;min-width:0}.ate_i{font-size:2em;flex:none;width:52px;text-align:center}" +
    ".ate_s{font-size:.88em;opacity:.85;margin-top:2px}.ate_ok{color:#1f6a2a;font-weight:700}" +
    ".ate_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ate_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#f0cf9a;color:#3a2410;text-align:center}" +
    ".ate_b.ate_v{background:#b0702a;color:#fff}.ate_b.ate_g{background:#6d7a86;color:#fff}.ate_b[disabled]{opacity:.5;cursor:default}.ate_b:focus{outline:3px solid #2a6ab0}" +
    ".ate_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.ate_ch .ate_b{text-align:left;white-space:normal;width:100%}" +
    ".ate_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.ate_pt i{width:12px;height:12px;border-radius:50%;background:#e0cfae}.ate_pt i.on{background:#b0702a}" +
    ".ate_ch .ate_carte{display:flex;gap:12px;align-items:center;background:#fff;color:#2a2014;border:3px solid #d8b27a;border-left-width:8px;min-height:64px;padding:10px 12px;font-weight:400}" +
    ".ate_carte.ate_nouv{border-color:#b0702a}.ate_carte.ate_fait{border-color:#2a8a4a;background:#effaf0}.ate_carte.ate_verr{background:#f0eadc;border-color:#c9bba0}" +
    ".ate_ci{flex:none;font-size:2.4em;width:56px;text-align:center;line-height:1}.ate_ct{flex:1;min-width:0;display:block}.ate_ct b{font-size:1.08em}.ate_cd,.ate_cs{display:block;font-size:.88em;margin-top:2px}.ate_cs{font-weight:700;color:#7a4a14}" +
    ".ate_bar{display:block;height:10px;border-radius:5px;background:#e0cfae;margin-top:6px;overflow:hidden}.ate_bar i{display:block;height:100%;background:#2a8a4a}" +
    ".ate_ol{margin:6px 0;padding-left:26px}.ate_ol li{margin:4px 0}" +
    /* Codeur 214 : règle commune des dessins en canvas (balance, aimants, eau, volcan, sablier : classe xx_cv) en paysage bas (téléphone tourné) : le dessin passe à gauche et le message et les boutons coulent à sa droite ; sa hauteur est plafonnée selon la hauteur de l'écran (divisée par le zoom --z du texte agrandi) pour que dessin et message tiennent sans défiler */
    "@media (max-height:450px) and (min-width:640px){#ate_boite canvas[class$=_cv]{float:left;width:auto;height:auto;max-width:46%;max-height:calc((100vh - 225px)/var(--z,1));margin:6px 12px 6px 0}}" +
    "@media (max-width:560px){#ate_fond{padding:6px}#ate_boite{padding:10px;border-width:4px}#ate_boite h2{font-size:1.2em;margin:0 0 4px}.ate_p{margin:4px 0;line-height:1.35}.ate_dom{padding:6px 8px;margin:6px 0}.ate_ch{gap:6px;margin:6px 0}.ate_nav{margin-top:8px}.ate_l{align-items:flex-start}.ate_ch .ate_carte{gap:8px;padding:8px;border-left-width:6px}.ate_ci{font-size:1.7em;width:34px}.ate_ct b{font-size:1em}}";
  document.head.appendChild(s);
}
function at_touches() { try { return touches; } catch (e) { return {}; } }
function at_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false; FAM = null;
  at_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function at_fenetre(titre, html, boutons, texteVoix, touchesF) {
  at_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  at_sauf(() => { for (const k in at_touches()) at_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "ate_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ate_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ate_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    if (x.html) { const dv = document.createElement("div"); dv.innerHTML = x.html; b.insertBefore(dv, nav); return; }   // du texte placé après les cartes (Codeur 180)
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ate_b " + (x.cl || ""); if (x.h) bt.innerHTML = x.h; else bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    if (x.dans) { let ch = b.querySelector(".ate_ch"); if (!ch) { ch = document.createElement("div"); ch.className = "ate_ch"; b.insertBefore(ch, nav); } ch.appendChild(bt); }
    else nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ate_b ate_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "atelier" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ate_b ate_g"; fer.id = "ate_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", at_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (touchesF && touchesF.Escape) touchesF.Escape(); else at_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- la fenêtre principale : accueil de l'atelier (3 familles), puis les activités de la famille (Codeur 180) ----------
const FAMILLES = [
  { id: "reparer", ico: "🔧", nom: "Réparer et recycler", desc: "Remettre en état des objets cassés et fabriquer du papier recyclé." },
  { id: "vent", ico: "🪁", nom: "Vent et ficelles", desc: "Fabriquer un cerf-volant, faire des nœuds, tisser et mesurer le vent." },
  { id: "mesurer", ico: "📏", nom: "Mesurer", desc: "Mesurer la pluie, une minute et le poids." },
  { id: "eau", ico: "💧", nom: "Eau et matière", desc: "Un bocal-jardin, des couleurs cachées, des empreintes, un volcan, des cristaux : on essaie." },
  { id: "lumiere", ico: "🔦", nom: "Lumière, aimants et électricité", desc: "Une plante, des aimants, un ballon, des miroirs, un circuit et une boussole : on essaie." },
  { id: "forces", ico: "🏗️", nom: "Forces et machines", desc: "Levier, poulie, plan incliné, engrenages : on gagne en force, on perd en chemin ou en vitesse." },
  { id: "musique", ico: "🎵", nom: "Sons et musique", desc: "Verres d'eau, élastiques, maracas, une chanson et un téléphone à ficelle." },
];
let FAM = null;   // la famille ouverte (null : l'accueil de l'atelier) ; les autres modules rouvrent « Retour à l'atelier » sur cette famille
function at_activites(d) {   // les activités de chaque famille, avec leur état (faite, verrouillée…) ; un module absent n'a pas de carte
  const P = at_partie() || {}, nouvelle = at_peutNouvelle(d), A = { reparer: [], vent: [], mesurer: [], eau: [], lumiere: [], forces: [], musique: [] };
  for (const r of REPARATIONS) {
    const fait = isFinite(d.fait[r.id]);
    A.reparer.push({ ico: r.icone, nom: r.nom, badge: fait ? "Réparé !" : "", desc: fait ? r.fin : r.plus, etat: fait ? "Touche pour t'entraîner." : (nouvelle ? "À réparer aujourd'hui." : "Reviens demain pour celle-ci."), fait, off: !fait && !nouvelle, f: () => at_reparer(r.id, true) });
  }
  if (typeof papierOuvrir === "function") {
    const pl = at_sauf(() => papierLu()) || {};
    A.reparer.push({ ico: "📄", nom: "Le papier recyclé", badge: pl.feuille ? "Feuille faite !" : "", desc: d.n >= 1 ? "Déchirer, tremper, mixer (c'est Charlie qui mixe), étaler, presser, sécher : une feuille pour ton cahier de dessins." : "Après ta première réparation, Charlie te montre comment fabriquer du papier.", etat: d.n >= 1 ? "" : "🔒 Il faut d'abord une réparation.", fait: !!pl.feuille, off: d.n < 1, f: () => papierOuvrir() });
  }
  A.reparer.push({ ico: "📚", nom: "Pourquoi réparer ?", badge: at_nbVues(d) >= PAGES.length ? "Toutes lues !" : "", desc: "Quatre fiches de Charlie : moins de déchets, moins de matières, quand on ne peut pas réparer, la sécurité.", etat: "Fiches lues : " + at_nbVues(d) + " sur " + PAGES.length + ".", fait: at_nbVues(d) >= PAGES.length, off: false, f: () => at_expliquer(0) });
  if (typeof cerfvolantOuvrir === "function") {
    const fait = !!P.cerfvolant && typeof P.cerfvolant.fait === "number" && P.cerfvolant.fait >= 0;
    A.vent.push({ ico: "🪁", nom: "Le cerf-volant", badge: fait ? "Fabriqué !" : "", desc: "Croiser deux baguettes, tendre la toile, attacher la bride (deux petites ficelles qui règlent l'angle) et la ficelle, ajouter la queue. Ensuite, on le fait voler dans la prairie, un jour de vent.", etat: "", fait, off: false, f: () => cerfvolantOuvrir() });
  }
  if (typeof noeudsOuvrir === "function") {
    const nf = P.noeuds && P.noeuds.faits && typeof P.noeuds.faits === "object" ? Object.keys(P.noeuds.faits).length : 0;
    A.vent.push({ ico: "🧵", nom: "Les nœuds", badge: nf >= 4 ? "Les 4 nœuds !" : "", desc: "Nœud plat, demi-clé, nœud de chaise, nœud de huit : regarde la corde bouger, puis remets les étapes dans l'ordre.", etat: nf >= 4 ? "" : "Nœuds réussis : " + nf + " sur 4.", fait: nf >= 4, off: false, f: () => noeudsOuvrir() });
  }
  if (typeof tissageOuvrir === "function") {
    const td = P.tissage, tF = !!td && typeof td.fab === "number" && td.fab >= 0, tN = td && td.motifs && typeof td.motifs === "object" ? ["uni", "rayures", "carreaux"].reduce((n, k) => n + (typeof td.motifs[k] === "number" && td.motifs[k] > 0 ? 1 : 0), 0) : 0;
    A.vent.push({ ico: "🧶", nom: "Le petit métier à tisser", badge: tF && tN ? "Tissé !" : tF ? "Fabriqué !" : "", desc: "Fabriquer un métier en carton avec des fils de chaîne tendus, puis tisser : le fil passe dessus-dessous, rang après rang. Rayures ou carreaux ?", etat: tF ? "Motifs tissés : " + tN + " sur 3." : "", fait: tF && tN > 0, off: false, f: () => tissageOuvrir() });
  }
  if (typeof anemometreOuvrir === "function") {
    const an = P.anemo, aF = !!an && typeof an.fab === "number" && an.fab >= 0, aD = !!an && typeof an.defi === "number" && an.defi >= 0, aN = an && Array.isArray(an.rel) ? an.rel.length : 0;
    A.vent.push({ ico: "🥤", nom: "L'anémomètre en gobelets", badge: aD ? "Vent comparé !" : aF ? "Fabriqué !" : "", desc: "Quatre gobelets, deux pailles croisées, une punaise (un adulte la pique) et un crayon : compte les tours en 10 secondes, près de la girouette. Plus le vent est fort, plus il tourne vite. Sécurité : pas dehors par grand vent ni pendant un orage.", etat: aN ? "Relevés notés : " + aN + "." : "", fait: aD, off: false, f: () => anemometreOuvrir() });
  }
  if (typeof pluvioOuvrir === "function") {
    const fait = !!(P.pluvio && P.pluvio.fab);
    A.mesurer.push({ ico: "🌧️", nom: "Le pluviomètre", badge: fait ? "Fabriqué !" : "", desc: "Une bouteille coupée par un adulte, une règle, des cailloux : pour mesurer la pluie en millimètres.", etat: "", fait, off: false, f: () => { at_fermer(); pluvioOuvrir(); } });   // Échap ou B ferment en une pression (Codeur 237)
  }
  if (typeof sablierOuvrir === "function") {
    const sd = P.sablier, fait = !!sd && typeof sd.fab === "number" && sd.fab >= 0;
    A.mesurer.push({ ico: "⏳", nom: "Le sablier", badge: fait ? "Fabriqué !" : "", desc: "Deux bouteilles, du sable sec, un bouchon percé par un adulte : le sable coule. Combien de sable pour durer une minute ?", etat: "", fait, off: false, f: () => sablierOuvrir() });
  }
  if (typeof balanceOuvrir === "function") {
    const ld = P.balance, lF = !!ld && typeof ld.fab === "number" && ld.fab >= 0, lD = !!ld && typeof ld.defi === "number" && ld.defi >= 0;
    A.mesurer.push({ ico: "⚖️", nom: "La balance à deux plateaux", badge: lF && lD ? "Bien rangé !" : lF ? "Fabriquée !" : "", desc: "Un cintre, deux gobelets et de la ficelle : le côté le plus lourd descend. Devine, pose, regarde pencher, puis range quatre objets du plus léger au plus lourd.", etat: "", fait: lF, off: false, f: () => balanceOuvrir() });
  }
  if (typeof bocalOuvrir === "function") {
    const bd = P.bocal, bF = !!bd && typeof bd.fab === "number" && bd.fab >= 0, bN = bd && bd.jours && typeof bd.jours === "object" && !Array.isArray(bd.jours) ? Object.keys(bd.jours).length : 0;
    A.eau.push({ ico: "🫙", nom: "Le bocal-jardin", badge: bF && bN ? "Observé !" : bF ? "Fabriqué !" : "", desc: "Cailloux, terre, mousse, une petite plante, un peu d'eau et un couvercle : puis regarde la buée sur le verre, jour après jour. C'est un petit cycle de l'eau, comme les nuages et la pluie.", etat: bF ? "Jours observés : " + bN + "." : "", fait: bF && bN > 0, off: false, f: () => bocalOuvrir() });
  }
  if (typeof couleursOuvrir === "function") {
    const cd = P.couleurs, cN = cd && cd.bandes && typeof cd.bandes === "object" && !Array.isArray(cd.bandes) ? ["noir", "vert", "marron", "violet"].filter(k => cd.bandes[k]).length : 0;
    A.eau.push({ ico: "🖍️", nom: "Les couleurs cachées", badge: cN >= 4 ? "Les 4 feutres !" : "", desc: "Un trait de feutre sur du papier absorbant, un peu d'eau qui monte : le noir, le vert, le marron ou le violet cachent d'autres couleurs. Devine lesquelles, puis regarde-les se séparer. Les feuilles d'automne aussi cachent des couleurs !", etat: "Feutres essayés : " + cN + " sur 4.", fait: cN >= 4, off: false, f: () => couleursOuvrir() });
  }
  if (typeof doigtsOuvrir === "function") {
    const gd = P.doigts, gN = gd && gd.releves && typeof gd.releves === "object" && !Array.isArray(gd.releves) ? ["pouce", "index", "majeur", "annulaire", "auriculaire"].filter(k => gd.releves[k]).length : 0;
    A.eau.push({ ico: "🔍", nom: "Les empreintes de nos doigts", badge: gN >= 5 ? "Les 5 doigts !" : "", desc: "Du crayon gris, un ruban adhésif transparent et une feuille blanche : le bout de tes doigts laisse un dessin. Relève-les, regarde à la loupe, trouve la boucle, le tourbillon ou l'arc, et compare avec les gens du jeu.", etat: "Doigts relevés : " + gN + " sur 5.", fait: gN >= 5, off: false, f: () => doigtsOuvrir() });
  }
  if (typeof volcanOuvrir === "function") {
    const vd = P.volcan, vF = !!vd && typeof vd.fab === "number" && vd.fab >= 0, vN = vd && vd.essais && typeof vd.essais === "object" && !Array.isArray(vd.essais) ? Object.keys(vd.essais).length : 0;
    A.eau.push({ ico: "🌋", nom: "Le petit volcan de la cuisine", badge: vF && vN ? "Il mousse !" : vF ? "Préparé !" : "", desc: "Avec un adulte : un pot dans un volcan de pâte à sel, du bicarbonate, du vinaigre coloré. Devine si ça mousse ou si ça déborde, puis regarde. Ce n'est pas un vrai volcan !", etat: vF ? "Réglages essayés : " + vN + " sur 9." : "", fait: vF && vN >= 3, off: false, f: () => volcanOuvrir() });
  }
  if (typeof lumiereOuvrir === "function") {
    const ld = P.lumiere, lF = !!ld && typeof ld.fab === "number" && ld.fab >= 0, lS = !!ld && typeof ld.sortie === "number" && ld.sortie >= 0, lN = ld && ld.jours && typeof ld.jours === "object" && !Array.isArray(ld.jours) ? Object.keys(ld.jours).length : 0;
    A.lumiere.push({ ico: "🌱", nom: "La plante qui cherche la lumière", badge: lS ? "Elle est sortie !" : lF ? "Fabriquée !" : "", desc: "Une boîte à chaussures noire, un trou, deux cloisons en carton et un haricot qui a germé : regarde la tige chercher la lumière, jour après jour, en contournant les cloisons.", etat: lF ? "Regards : " + lN + "." : "", fait: lS, off: false, f: () => lumiereOuvrir() });
  }
  if (typeof aimantsOuvrir === "function") {
    const md = P.aimants, mD = !!md && typeof md.defi === "number" && md.defi >= 0, mN = md && md.objets && typeof md.objets === "object" && !Array.isArray(md.objets) ? Object.keys(md.objets).length : 0;
    A.lumiere.push({ ico: "🧲", nom: "Les aimants", badge: mD ? "Bien trié !" : "", desc: "Un aimant et des objets : attiré ou pas ? Devine, regarde glisser, essaie deux aimants et une feuille de papier, puis trie six objets. Sécurité : jamais un aimant dans la bouche.", etat: mN ? "Objets essayés : " + mN + "." : "", fait: mD, off: false, f: () => aimantsOuvrir() });
  }
  if (typeof levierOuvrir === "function") {
    const vd = P.levier, vD = !!vd && typeof vd.defi === "number" && vd.defi >= 0, vN = vd && typeof vd.essais === "number" && isFinite(vd.essais) ? Math.max(0, Math.floor(vd.essais)) : 0;
    A.forces.push({ ico: "🪨", nom: "Le levier", badge: vD ? "Caillou soulevé !" : "", desc: "Une planche sur un rondin et un gros caillou : déplace le point d'appui et l'endroit où tu appuies, devine si ce sera plus facile ou plus dur, puis regarde la flèche de force. Sécurité : ne soulève jamais seul quelque chose de lourd.", etat: vN ? "Devinettes : " + vN + "." : "", fait: vD, off: false, f: () => levierOuvrir() });
  }
  if (typeof etatsdeleauOuvrir === "function") {
    const ed = P.etatseau, eD = !!ed && typeof ed.defi === "number" && ed.defi >= 0, eV = !!ed && ed.glacon && typeof ed.glacon === "object" && !!ed.glacon.s && !!ed.glacon.m;
    A.eau.push({ ico: "💧", nom: "L'eau sous toutes ses formes", badge: eD ? "Bien rangé !" : eV ? "Glaçons vus !" : "", desc: "Deux glaçons, deux soucoupes d'eau, un verre qui se couvre de buée : devine, regarde, puis remets dans l'ordre glace, eau, vapeur et gouttes. Sécurité : jamais d'eau chaude, un adulte s'occupe de la casserole.", etat: "", fait: eD, off: false, f: () => etatsdeleauOuvrir() });
  }
  if (typeof instrumentsOuvrir === "function") {
    const id = P.instruments, nF = id && id.fab && typeof id.fab === "object" ? ["eau", "elast", "maraca"].filter(k => typeof id.fab[k] === "number" && id.fab[k] >= 0).length : 0;
    A.musique.push({ ico: "🎵", nom: "Les instruments faits maison", badge: nF >= 3 ? "Les 3 fabriqués !" : "", desc: "Des verres d'eau tapés à la cuillère, une boîte à élastiques, des maracas : on règle, on écoute, et une barre montre si la note est grave ou aiguë. Puis une chanson sur les bouteilles.", etat: "Instruments fabriqués : " + nF + " sur 3.", fait: nF >= 3, off: false, f: () => instrumentsOuvrir() });
  }
  if (typeof telficelleOuvrir === "function") {
    const td = P.telficelle, tF = !!td && typeof td.fab === "number" && td.fab >= 0, tD = !!td && typeof td.defi === "number" && td.defi >= 0, tN = td && typeof td.essais === "number" && isFinite(td.essais) ? Math.max(0, Math.floor(td.essais)) : 0;
    A.musique.push({ ico: "📞", nom: "Le téléphone à ficelle", badge: tD ? "Le message passe !" : tF ? "Fabriqué !" : "", desc: "Deux pots de yaourt et une ficelle : la voix fait vibrer le pot et la vibration voyage le long de la ficelle. Devine si le son passera mieux ou moins bien (ficelle tendue ou lâche, courte ou longue), puis regarde l'onde avancer. Un adulte perce les pots.", etat: tN ? "Devinettes : " + tN + "." : "", fait: tD, off: false, f: () => telficelleOuvrir() });
  }
  if (typeof statiqueOuvrir === "function") {
    const sd = P.statique, sF = !!sd && typeof sd.frotte === "number" && sd.frotte >= 0, sD = !!sd && typeof sd.defi === "number" && sd.defi >= 0, sN = sd && sd.objs && typeof sd.objs === "object" && !Array.isArray(sd.objs) ? Object.keys(sd.objs).length : 0;
    A.lumiere.push({ ico: "🎈", nom: "L'électricité statique", badge: sD ? "Bien trié !" : sF ? "Ballon frotté !" : "", desc: "Un ballon frotté sur la laine ou dans les cheveux : devine ce qu'il attire (papier, plume, filet d'eau, canette) et ce qu'il n'attire pas (caillou, livre), puis essaie deux ballons et l'air sec ou humide. Sécurité : jamais de jeu avec les prises ni les fils électriques.", etat: sN ? "Objets essayés : " + sN + " sur 8." : "", fait: sD, off: false, f: () => statiqueOuvrir() });
  }
  if (typeof poulieOuvrir === "function") {
    const pd = P.poulie, pD = !!pd && typeof pd.defi === "number" && pd.defi >= 0, pN = pd && typeof pd.essais === "number" && isFinite(pd.essais) ? Math.max(0, Math.floor(pd.essais)) : 0;
    A.forces.push({ ico: "🪣", nom: "La poulie", badge: pD ? "Seau monté !" : "", desc: "Monter un seau d'environ 10 kg : à la main, avec une poulie fixe, puis avec une poulie mobile. Devine la force et la corde à tirer, puis regarde. Sécurité : ne te penche jamais au-dessus d'un puits, ne passe jamais sous une charge suspendue.", etat: pN ? "Devinettes : " + pN + "." : "", fait: pD, off: false, f: () => poulieOuvrir() });
  }
  if (typeof planinclineOuvrir === "function") {
    const qd = P.planincline, qD = !!qd && typeof qd.defi === "number" && qd.defi >= 0, qN = qd && typeof qd.essais === "number" && isFinite(qd.essais) ? Math.max(0, Math.floor(qd.essais)) : 0;
    A.forces.push({ ico: "📐", nom: "Le plan incliné", badge: qD ? "Caisse montée !" : "", desc: "Monter une caisse d'environ 10 kg à 1 m de haut avec une planche courte (pente raide) ou longue (pente douce) : devine la force et le chemin, puis regarde. Deux fois plus long, environ deux fois moins de force. Sécurité : ne pousse jamais seul quelque chose de lourd.", etat: qN ? "Devinettes : " + qN + "." : "", fait: qD, off: false, f: () => planinclineOuvrir() });
  }
  if (typeof engrenagesOuvrir === "function") {
    const gd = P.engrenages, gD = !!gd && typeof gd.defi === "number" && gd.defi >= 0, gN = gd && typeof gd.essais === "number" && isFinite(gd.essais) ? Math.max(0, Math.floor(gd.essais)) : 0;
    A.forces.push({ ico: "⚙️", nom: "Les engrenages", badge: gD ? "Bonnes roues !" : "", desc: "Des roues dentées qui s'engrènent : devine le sens et la vitesse de la roue menée, essaie une roue au milieu et la chaîne du vélo, compte les dents. Une petite roue qui mène une grande : moins vite, mais plus de force. Sécurité : jamais les doigts dans des engrenages ou une chaîne.", etat: gN ? "Devinettes : " + gN + "." : "", fait: gD, off: false, f: () => engrenagesOuvrir() });
  }
  if (typeof miroirsOuvrir === "function") {
    const md = P.miroirs, mD = !!md && typeof md.defi === "number" && md.defi >= 0, mN = md && typeof md.essais === "number" && isFinite(md.essais) ? Math.max(0, Math.floor(md.essais)) : 0;
    A.lumiere.push({ ico: "🪞", nom: "Les miroirs et le périscope", badge: mD ? "Défi réussi !" : "", desc: "Un rayon de lampe rebondit sur un miroir avec le même angle : vise une cible, lis un mot dans le miroir, comprends le périscope, réussis le défi des deux miroirs. Sécurité : jamais de reflet vers les yeux de quelqu'un ni vers le soleil.", etat: mN ? "Devinettes : " + mN + "." : "", fait: mD, off: false, f: () => miroirsOuvrir() });
  }
  if (typeof circuitOuvrir === "function") {
    const ed = P.circuitelec, eD = !!ed && typeof ed.defi === "number" && ed.defi >= 0, eN = ed && typeof ed.essais === "number" && isFinite(ed.essais) ? Math.max(0, Math.floor(ed.essais)) : 0;
    A.lumiere.push({ ico: "💡", nom: "Le circuit électrique", badge: eD ? "Défi réussi !" : "", desc: "Une pile plate de 4,5 V, des fils, une ampoule, un interrupteur : monte le circuit, vois que le courant doit faire toute la boucle, teste conducteur ou isolant, puis deux ampoules à la suite. Sécurité : seulement des piles, jamais la prise.", etat: eN ? "Devinettes : " + eN + "." : "", fait: eD, off: false, f: () => circuitOuvrir() });
  }
  if (typeof boussoleOuvrir === "function") {
    const bd = P.aiguille, bD = !!bd && typeof bd.defi === "number" && bd.defi >= 0, bN = bd && typeof bd.essais === "number" && isFinite(bd.essais) ? Math.max(0, Math.floor(bd.essais)) : 0;
    A.lumiere.push({ ico: "🧭", nom: "Fabriquer une boussole", badge: bD ? "Nord et est trouvés !" : "", desc: "Frotter une aiguille sur un aimant, la poser sur un bouchon qui flotte et la regarder s'aligner à peu près nord-sud : la Terre est comme un grand aimant. Approche un aimant ou un clou : elle dévie. Défi : le nord puis l'est. Sécurité : une aiguille pique, un adulte la manipule ; jamais d'aimant dans la bouche.", etat: bN ? "Devinettes : " + bN + "." : "", fait: bD, off: false, f: () => boussoleOuvrir() });
  }
  if (typeof ludionOuvrir === "function") {
    const ld = P.ludion, lD = !!ld && typeof ld.defi === "number" && ld.defi >= 0, lN = ld && typeof ld.essais === "number" && isFinite(ld.essais) ? Math.max(0, Math.floor(ld.essais)) : 0;
    A.eau.push({ ico: "🧴", nom: "Le ludion", badge: lD ? "Bien réglé !" : "", desc: "Une bouteille en plastique pleine d'eau et un capuchon de stylo lesté avec une bulle d'air : je serre, il descend ; je relâche, il remonte. Devine pourquoi, règle le lest. Sécurité : bouteille en plastique, jamais de verre ; le capuchon ne va jamais à la bouche.", etat: lN ? "Devinettes : " + lN + "." : "", fait: lD, off: false, f: () => ludionOuvrir() });
  }
  if (typeof cristauxOuvrir === "function") {
    const cd = P.cristaux, cD = !!cd && typeof cd.defi === "number" && cd.defi >= 0, cN = cd && typeof cd.essais === "number" && isFinite(cd.essais) ? Math.max(0, Math.floor(cd.essais)) : 0;
    A.eau.push({ ico: "💎", nom: "Les cristaux de sel et de sucre", badge: cD ? "Beaux cristaux !" : "", desc: "Un verre d'eau chaude avec beaucoup de sel ou de sucre, un fil accroché à un crayon : l'eau s'évapore, des cristaux poussent jour après jour. Compare sel et sucre, au calme ou bougé. Sécurité : un adulte s'occupe de l'eau chaude, on ne goûte pas la solution.", etat: cN ? "Devinettes : " + cN + "." : "", fait: cD, off: false, f: () => cristauxOuvrir() });
  }
  return A;
}
function at_barre(faits, total) { return "<span class='ate_bar' aria-hidden='true'><i style='width:" + (total ? Math.round(100 * faits / total) : 0) + "%'></i></span>"; }
function at_carte(ico, nom, badge, desc, etat, extra, fait, off, f) {   // une grande carte : un seul bouton avec image, nom, texte et état
  return { h: "<span class='ate_ci' aria-hidden='true'>" + ico + "</span><span class='ate_ct'><b>" + esc(nom) + "</b> " + (badge ? "<span class='ate_ok'>" + esc(badge) + "</span>" : "") + "<span class='ate_cd'>" + esc(desc) + "</span>" + (etat ? "<span class='ate_cs'>" + esc(etat) + "</span>" : "") + (extra || "") + "</span>",
    cl: "ate_carte" + (fait ? " ate_fait" : off ? " ate_verr" : " ate_nouv"), dans: true, off, f };
}
function at_ouvrir(message, fam) {
  const d = at_donnees(); if (!d) return;
  if (fam === undefined) fam = FAM;
  if (fam && !FAMILLES.some(x => x.id === fam)) fam = null;
  FAM = fam || null;
  const A = at_activites(d), F = FAM ? FAMILLES.find(x => x.id === FAM) : null;
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  const b = [];
  let voix = (message || "") + " ";
  if (!F) {   // l'accueil : les familles
    h += "<p class='ate_p'>Charlie : « Bonjour ! Ici, on répare, on fabrique et on mesure. Choisis une famille d'activités. » " + (d.n >= REPARATIONS.length ? "Tout est réparé : bravo !" : "") + "</p>";
    voix += "L'atelier. Charlie : Bonjour ! Ici, on répare, on fabrique et on mesure. Choisis une famille d'activités. ";
    const touchesF = {};
    FAMILLES.forEach((f, k) => {
      const L = A[f.id], faits = L.filter(a => a.fait).length;
      b.push(at_carte(f.ico, f.nom, faits >= L.length && L.length ? "Tout est fait !" : "", f.desc, L.length + " activité" + (L.length > 1 ? "s" : "") + " · " + faits + " faite" + (faits > 1 ? "s" : "") + " sur " + L.length, at_barre(faits, L.length), faits >= L.length && L.length > 0, false, () => at_ouvrir("", f.id)));
      touchesF[String(k + 1)] = () => at_ouvrir("", f.id);
      voix += (k + 1) + ". " + f.nom + " : " + f.desc + " " + faits + " sur " + L.length + ". ";
    });
    b.push({ html: "<p class='ate_p'>Réparations : <b>" + d.n + " sur " + REPARATIONS.length + "</b> · fiches de Charlie : <b>" + at_nbVues(d) + " sur " + PAGES.length + "</b>" + (atelierComplet(at_partie()) ? " · 🏆 Atelier de réparation" : "") + "</p><div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>" });
    b.push({ t: "Voir le carnet", cl: "ate_g", f: () => at_versCarnet() });
    at_fenetre("L'atelier de réparation", h, b, voix + SECURITE, touchesF);
    return;
  }
  const L = A[F.id], faits = L.filter(a => a.fait).length;
  voix += F.nom + ". ";
  if (F.id === "reparer") {
    h += "<p class='ate_p'>" + (d.n >= REPARATIONS.length ? "Tout est réparé : bravo !" : at_peutNouvelle(d) ? "Tu peux faire une nouvelle réparation aujourd'hui." : "Une réparation par jour, c'est déjà beaucoup : reviens demain pour la suivante. Tu peux t'entraîner quand tu veux !") + "</p>";
    voix += SECURITE + " ";
  }
  else h += "<p class='ate_p'>" + F.ico + " " + esc(F.desc) + "</p>";
  const touchesF = {};
  L.forEach((a, k) => {
    b.push(at_carte(a.ico, a.nom, a.badge, a.desc, a.etat, "", a.fait, a.off, a.f));
    if (!a.off && k < 10) touchesF[String((k + 1) % 10)] = a.f;
    voix += (k + 1) + ". " + a.nom + (a.badge ? ", " + a.badge : "") + (a.off ? ", pas encore" : "") + ". ";
  });
  b.push({ html: "<p class='ate_p'>" + faits + " sur " + L.length + " faite" + (faits > 1 ? "s" : "") + " " + at_barre(faits, L.length) + "</p>" + (F.id === "reparer" ? "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>" : "") });
  touchesF.Escape = () => at_ouvrir("", null);   // Échap ou B de la manette : retour aux familles (puis fermer à l'accueil)
  b.push({ t: "Retour aux familles", cl: "ate_g", f: () => at_ouvrir("", null) });
  at_fenetre(F.nom, h, b, voix, touchesF);
}
function at_reparerPremier(d) {
  const r = REPARATIONS.find(x => !isFinite(d.fait[x.id]));
  if (r && at_peutNouvelle(d)) at_reparer(r.id, true);
}
function at_versCarnet() {
  at_fermer(); at_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "atelier"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function at_expliquer(i) {
  FAM = "reparer";
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  const rec = at_fiche(P.id) + (dernier ? at_trophee() : "");
  let h = "<div class='ate_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='ate_dom'><b>" + esc(P.t) + "</b><p class='ate_p'>" + esc(P.s) + "</p></div>";
  if (rec) h += "<p class='ate_p ate_ok' role='status'>" + esc(rec.trim()) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "ate_g", f: () => at_expliquer(i - 1) });
  b.push(dernier ? { t: "Terminé", cl: "ate_v", f: () => at_ouvrir() } : { t: "Suivant", cl: "ate_v", f: () => at_expliquer(i + 1) });
  at_fenetre("Charlie explique : " + (i + 1) + " sur " + PAGES.length, h, b, "Charlie. " + P.t + ". " + P.s + rec, { "1": () => (dernier ? at_ouvrir() : at_expliquer(i + 1)) });
}
function ouvrirAtelier() { if (ME.pret && at_partie()) at_ouvrir("", null); }

// ---------- une réparation : 1) remettre les étapes dans l'ordre, 2) choisir le bon outil ----------
let ST = null;
function at_melange(n, graine) { const a = []; for (let k = 0; k < n; k++) a.push(k); for (let k = n - 1; k > 0; k--) { const j = (graine * 7 + k * 5 + 3) % (k + 1); const t = a[k]; a[k] = a[j]; a[j] = t; } if (a.every((v, k) => v === k)) a.reverse(); return a; }
function at_reparer(id, debut) {
  const r = REPARATIONS.find(x => x.id === id), d = at_donnees(); if (!r || !d) return;
  FAM = "reparer";
  if (debut || !ST) ST = { r, phase: "ordre", pris: [], ordre: at_melange(r.etapes.length, at_jour() + REP_ID.indexOf(id) + 1), q: 0, retour: "", ok: false, pratique: isFinite(d.fait[id]) };
  at_ecran();
}
function at_ecran() {
  if (!ST) return;
  const r = ST.r;
  if (ST.phase === "ordre") return at_ecranOrdre(r);
  return at_ecranOutil(r);
}
function at_ecranOrdre(r) {
  const restes = ST.ordre.filter(k => ST.pris.indexOf(k) < 0);
  let h = "<p class='ate_p'><b>" + r.icone + " " + esc(r.nom) + "</b> : " + esc(r.intro) + "</p>";
  h += "<p class='ate_p'>Étape 1 sur 2 : remets les étapes dans l'ordre. Choisis ce qu'on fait <b>en " + (ST.pris.length === 0 ? "premier" : (ST.pris.length + 1) + "<sup>e</sup>") + "</b>.</p>";
  if (ST.pris.length) h += "<ol class='ate_ol' aria-label='Étapes déjà faites'>" + ST.pris.map(k => "<li>" + esc(r.etapes[k].t) + "</li>").join("") + "</ol>";
  if (ST.retour) h += "<p class='ate_dom " + (ST.ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(ST.retour) + "</p>";
  const b = restes.map((k, n) => ({ t: (n + 1) + ". " + r.etapes[k].t, cl: "ate_v", dans: true, f: () => at_choisirEtape(k) }));
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => { ST = null; at_ouvrir(); } });
  const touchesF = {}; restes.forEach((k, n) => { touchesF[String(n + 1)] = () => at_choisirEtape(k); });
  at_fenetre("Réparer : " + r.nom.toLowerCase(), h, b, r.nom + ". " + r.intro + " Étape 1 sur 2 : remets les étapes dans l'ordre. " + restes.map((k, n) => (n + 1) + ". " + r.etapes[k].t).join(". ") + ". " + (ST.retour || ""), touchesF);
}
function at_choisirEtape(k) {
  if (!ST || ST.phase !== "ordre") return;
  const r = ST.r, attendu = ST.pris.length;
  if (k === attendu) {
    ST.pris.push(k);
    if (ST.pris.length === r.etapes.length) {
      ST.phase = "outil"; ST.q = 0; ST.ok = false; ST.fautes = 0;
      ST.retour = "Bravo, les étapes sont dans le bon ordre ! " + r.etapes[k].pq;
      at_sauf(() => sonEffet("soin"));
    } else { ST.ok = true; ST.retour = "Oui ! " + r.etapes[k].pq; }
  } else {
    ST.ok = false;
    ST.retour = "Pas encore, ce n'est pas grave ! " + r.etapes[attendu].pq + " Essaie une autre étape.";
  }
  at_ecran();
}
function at_ecranOutil(r) {
  const o = r.outils[ST.q], fait = ST.ok;
  let h = "<p class='ate_p'><b>" + r.icone + " " + esc(r.nom) + "</b></p><p class='ate_p'>Étape 2 sur 2 : choisis le bon outil (" + (ST.q + 1) + " sur " + r.outils.length + ").</p>";
  if (ST.retour) h += "<p class='ate_dom " + (ST.ok ? "ate_oui" : (ST.retour.indexOf("Bravo, les étapes") === 0 ? "ate_oui" : "ate_no")) + "' role='status'>" + esc(ST.retour) + "</p>";
  h += "<p class='ate_p'><b>" + esc(o.q) + "</b></p>";
  const b = o.c.map((t, n) => ({ t: (n + 1) + ". " + t, cl: "ate_v", off: fait, dans: true, f: () => at_choisirOutil(n) }));
  if (fait) b.push({ t: ST.q + 1 < r.outils.length ? "Question suivante" : "Terminer la réparation", cl: "ate_v", f: () => at_suiteOutil() });
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => { ST = null; at_ouvrir(); } });
  const touchesF = {};
  if (fait) { touchesF["1"] = at_suiteOutil; touchesF["Enter"] = at_suiteOutil; } else o.c.forEach((t, n) => { touchesF[String(n + 1)] = () => at_choisirOutil(n); });
  at_fenetre("Réparer : " + r.nom.toLowerCase(), h, b, (ST.retour || "") + " " + o.q + " " + o.c.map((t, n) => (n + 1) + ". " + t).join(". "), touchesF);
}
function at_choisirOutil(n) {
  if (!ST || ST.phase !== "outil" || ST.ok) return;
  const o = ST.r.outils[ST.q];
  if (n === o.bon) { ST.ok = true; ST.retour = "Bravo ! " + o.ok; at_sauf(() => sonEffet("soin")); }
  else { ST.ok = false; ST.fautes = (ST.fautes || 0) + 1; ST.retour = "Pas tout à fait, ce n'est pas grave ! " + o.non[n] + " Essaie un autre outil."; }
  at_ecran();
}
function at_suiteOutil() {
  if (!ST || ST.phase !== "outil" || !ST.ok) return;
  if (ST.q + 1 < ST.r.outils.length) { ST.q++; ST.ok = false; ST.retour = ""; at_ecran(); return; }
  at_finReparation();
}
function at_finReparation() {
  const d = at_donnees(); if (!d || !ST) return;
  const r = ST.r, jour = at_jour(), premiere = !isFinite(d.fait[r.id]);
  let rec = "";
  if (premiere) {
    d.fait[r.id] = jour; d.der = jour; d.n = Object.keys(d.fait).length;
    at_donner(PIECES_REPARATION); rec = " (+" + PIECES_REPARATION + " pièces)";
    at_sauf(() => ajouterAuJournal(r.journal));
    at_sauf(() => sauver());
    at_rafraichir();
  }
  const tro = premiere ? at_trophee() : "";
  const msg = r.fin + (premiere ? " Il est maintenant sur l'étagère « Réparé ! »." + rec : " C'était un entraînement : bien joué !") + tro;
  ST = null;
  at_ouvrir(msg);
}

// ---------- l'invite « Appuie sur E » ----------
function atelierProche(p) {
  if (!ME.pret || !p || !ME.centre || !at_partie()) return null;
  if (Math.hypot(p.x - ME.centre.x, p.z - ME.centre.z) > 4.6) return null;
  if (!at_ouvert()) return { texte: "L'atelier de réparation est fermé la nuit. Reviens de jour, de 8 h à 18 h !", faire: () => at_sauf(() => messageTemporaire("L'atelier est fermé. Reviens de jour !", 3000)) };
  return { texte: "Appuie sur E pour entrer dans l'atelier de réparation et parler à Charlie", faire: () => at_ouvrir("", null) };
}

// ---------- chaque image ----------
function majAtelier(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = at_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; }
  ME.dernier += dt;
  if (ME.dernier >= 1) {
    ME.dernier = 0;
    const d = ME.centre ? Math.hypot(jp.x - ME.centre.x, jp.z - ME.centre.z) : 9999;
    if (ME.g) ME.g.visible = d < 140;
    if (p && d < 140) at_rafraichir();
    at_fonduEtiquettes();
  }
}

function construireAtelier(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.laPartie = null; ME.g = null; ME.charlie = null; ME.cassés = {}; ME.repares = {}; ME.centre = null; ME.banc = null; ST = null;
  at_sauf(() => at_construire());
  at_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  ME.pret = true;
}

// ---------- l'onglet « Atelier » du carnet ----------
function atelierHtml() {
  const d = at_donnees();
  let h = "<div id='ate_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🛠️ L'atelier de réparation</h3><button type='button' class='k_btn' onclick='atelierEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'atelier apparaît quand une partie est lancée.</p></div>";
  h += "<p>L'atelier est près du village du pré. Charlie y est de jour, de " + OUVRE + " h à " + FERME + " h. " + esc(SECURITE) + "</p>";
  h += "<p>Réparations : <b>" + d.n + " sur " + REPARATIONS.length + "</b>" + (atelierComplet(at_partie()) ? " · 🏆 Trophée « Atelier de réparation »" : "") + " · Charlie a expliqué " + at_nbVues(d) + " fiche" + (at_nbVues(d) > 1 ? "s" : "") + " sur " + PAGES.length + ".</p>";
  h += "<h4 style='margin:14px 0 2px'>Sur l'étagère « Réparé ! »</h4>";
  for (const r of REPARATIONS) {
    if (isFinite(d.fait[r.id])) h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #c8a878'>" + r.icone + " <b>" + esc(r.nom) + "</b> : " + esc(r.fin) + "<ol style='margin:4px 0 0;padding-left:22px'>" + r.etapes.map(e => "<li>" + esc(e.t) + "</li>").join("") + "</ol></div>";
    else h += "<div style='margin:10px 0;opacity:.7'>❔ <b>" + esc(r.nom) + "</b><br>" + esc(r.cassé) + " Indice : va à l'atelier, de jour, avec un adulte à côté de toi.</div>";
  }
  h += "<h4 style='margin:14px 0 2px'>Les fiches de Charlie</h4>";
  PAGES.forEach(P => {
    h += d.vues[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #c8a878'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : demande « Pourquoi réparer ? » à Charlie.</div>";
  });
  return h + "</div>";
}
function atelierEcouter() { at_sauf(() => { const el = document.getElementById("ate_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "atelier" }); }); }

function atelierEssais() {
  const d = at_donnees();
  return { pret: ME.pret, pos: ME.pos, centre: ME.centre, banc: ME.banc, rot: ME.rot, obstacles: ME.obs.length, donnees: d, fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    charlie: ME.charlie ? ME.charlie.visible : null, cassés: Object.keys(ME.cassés).filter(k => ME.cassés[k].visible), repares: Object.keys(ME.repares).filter(k => ME.repares[k].visible),
    ouvrir: at_ouvrir, expliquer: at_expliquer, reparer: at_reparer, choisirEtape: at_choisirEtape, choisirOutil: at_choisirOutil, suiteOutil: at_suiteOutil, etat: () => ST,
    proche: atelierProche, famille: () => FAM, FAMILLES, activites: () => at_activites(at_donnees()), rafraichir: at_rafraichir, REPARATIONS, finReparation: at_finReparation };
}

window.atelierOutils = { fenetre: at_fenetre, accueil: () => at_ouvrir(), fermer: at_fermer, jour: at_jour, donner: at_donner, reparations: () => { const d = at_donnees(); return d ? d.n : 0; } };
window.construireAtelier = construireAtelier; window.majAtelier = majAtelier; window.atelierProche = atelierProche; window.ouvrirAtelier = ouvrirAtelier;
window.atelierHtml = atelierHtml; window.atelierEcouter = atelierEcouter; window.atelierComplet = atelierComplet; window.atelierEssais = atelierEssais; window.atelierRetirerObstacles = at_retirerObstacles;
})();
