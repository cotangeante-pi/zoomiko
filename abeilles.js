// abeilles.js : LES ABEILLES ET LA POLLINISATION (A-FAIRE section 31, Codeur 124).
// De jour, du printemps à l'automne (pas en hiver, pas sous la pluie), de petits pollinisateurs visitent les fleurs : abeille domestique, bourdon,
// osmie (abeille solitaire), syrphe, papillon. Où : un petit coin de fleurs du pré près du village (panneau « Les pollinisateurs »), et, s'ils existent,
// le potager et le coin de fleurs du refuge ou de l'étang. On s'approche doucement (si on court, ils s'envolent), puis E : fiche vraie + « Le savais-tu ? ».
// Le panneau explique la pollinisation en 4 images, et propose un petit jeu « qui visite quelle fleur ? » (3 manches, une erreur est expliquée sans pénalité).
// Près du village, un rucher se regarde DE LOIN : une clôture et des obstacles empêchent d'approcher ; Sacha, personne apicultrice (tenue de protection),
// explique la tenue, la reine, le miel et les consignes de sécurité. Petites récompenses ; onglet « Pollinisateurs » du carnet ; trophée « Amitié des pollinisateurs ».
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js)
//   construireAbeilles(scene, monde) ; majAbeilles(dt, t, joueurPos) ; abeillesProche(p) -> null ou { texte, faire } ; ouvrirAbeilles()
//   abeillesHtml() / abeillesEcouter() : onglet du carnet ; abeillesComplet(partie) : trophée ; abeillesRetirerObstacles() ; abeillesEssais()
// DONNÉES : partie.abeilles = { vues: { abeille, bourdon, osmie, syrphe, papillon, pollinisation, ruche : 1 }, rucher (0/1), jeu: { n (jeux finis), parfait (0/1), jour (dernier
//   jour avec pièces) }, obs (observations), bravo }. Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const JOUR = 720;
const PIECES_FICHE = 5, PIECES_JEU = 15, PIECES_JEU_JOUR = 5, PIECES_RUCHER = 20;
const SECURITE = "Les insectes se regardent sans toucher, sans gestes brusques, et la ruche se regarde de loin avec un adulte.";

// ---------- le contenu vrai ----------
const ESPECES = [
  { id: "abeille", nom: "Abeille domestique", art: "une abeille domestique", saisons: ["printemps", "été", "automne"], ou: "sur les fleurs ouvertes, de jour, quand il ne pleut pas",
    texte: "L'abeille domestique vit en grande famille dans une ruche. Elle boit le nectar des fleurs avec sa langue, et ses poils attrapent le pollen : elle le range en petites boules sur ses pattes arrière, comme dans des paniers. En passant de fleur en fleur, elle en laisse un peu tomber.",
    fait: "Une abeille qui a trouvé de bonnes fleurs revient les raconter aux autres en dansant dans la ruche. Et elle ne voit pas très bien le rouge, mais elle voit le bleu, le violet et le jaune." },
  { id: "bourdon", nom: "Bourdon", art: "un bourdon", saisons: ["printemps", "été", "automne"], ou: "sur les fleurs profondes ou en clochettes, comme le trèfle",
    texte: "Le bourdon est gros, rond et tout poilu, souvent rayé de noir et de jaune. Il vit en petite famille, dans un nid caché dans l'herbe ou dans le sol. Son bourdonnement est plus grave que celui de l'abeille. Son corps poilu garde la chaleur : il peut sortir même quand il fait frais.",
    fait: "Le bourdon sait faire vibrer une fleur pour en secouer le pollen. C'est très utile pour les tomates, dont les fleurs ne laissent pas facilement tomber leur pollen." },
  { id: "osmie", nom: "Osmie (abeille solitaire)", art: "une osmie", saisons: ["printemps"], ou: "sur les fleurs de printemps, près des tiges creuses et des hôtels à insectes",
    texte: "L'osmie est une abeille sauvage qui vit seule, sans ruche ni reine. Au printemps, elle pond dans un petit trou, par exemple une tige creuse ou un hôtel à insectes. Elle y met des provisions de pollen pour ses petits, puis ferme le trou avec de la terre. Elle porte le pollen sous son ventre.",
    fait: "Une osmie n'a pas de miel à défendre : elle est très douce et pique très rarement. On la regarde sans la toucher. Elle est excellente pour les arbres fruitiers, comme le pommier, dont elle visite beaucoup de fleurs." },
  { id: "syrphe", nom: "Syrphe", art: "un syrphe", saisons: ["printemps", "été", "automne"], ou: "sur les fleurs ouvertes, où le nectar est facile à boire",
    texte: "Le syrphe ressemble à une petite guêpe avec ses rayures jaunes et noires, mais c'est une mouche : il n'a que 2 ailes et il ne pique pas. Il boit le nectar des fleurs ouvertes avec sa langue courte, et du pollen se colle sur lui.",
    fait: "Le syrphe sait rester immobile en l'air, comme un tout petit hélicoptère. Ses larves mangent des pucerons : c'est un ami du jardinier." },
  { id: "papillon", nom: "Papillon", art: "un papillon", saisons: ["printemps", "été"], ou: "sur les fleurs en petits tubes, comme la lavande",
    texte: "Le papillon, comme le paon du jour, boit le nectar avec une trompe qui s'enroule comme un ressort quand il ne s'en sert pas. Du pollen se colle sur ses pattes et son corps, et il en transporte d'une fleur à l'autre. Avant, il était chenille, puis chrysalide.",
    fait: "Un papillon sent le goût avec ses pattes : en se posant sur une fleur, il sait déjà si elle est bonne à boire." },
];
const PAR_ID = {}; ESPECES.forEach(e => { PAR_ID[e.id] = e; });
const FICHES_EXTRA = ["pollinisation", "ruche"];
const TOUTES = ESPECES.map(e => e.id).concat(FICHES_EXTRA);

const ETAPES = [
  { t: "1. Le nectar", s: "Une fleur fabrique un jus sucré, le nectar, et de la poudre fine, le pollen. L'insecte vient boire le nectar : c'est son repas.", svg: "fleur" },
  { t: "2. Le pollen colle", s: "Pendant qu'il boit, le pollen se colle sur ses poils, sur son ventre et sur ses pattes, sans qu'il le fasse exprès.", svg: "poils" },
  { t: "3. De fleur en fleur", s: "L'insecte s'envole vers une autre fleur de la même sorte. Un peu de pollen se dépose au bon endroit, au centre de cette fleur.", svg: "vol" },
  { t: "4. Le fruit", s: "Alors la fleur peut devenir un fruit, avec ses graines : une pomme, une tomate, un potiron... Beaucoup de fruits et de légumes ont besoin des pollinisateurs.", svg: "fruit" },
];

const FLEURS = {
  pissenlit: { nom: "Pissenlit", coul: "#f5d020" }, trefle: { nom: "Trèfle", coul: "#e070a8" }, lavande: { nom: "Lavande", coul: "#8a5ad0" },
  marguerite: { nom: "Marguerite", coul: "#ffffff" }, pommier: { nom: "Fleur de pommier", coul: "#f8d8e0" }, digitale: { nom: "Digitale (en cloches)", coul: "#c070b0" },
  coquelicot: { nom: "Coquelicot rouge", coul: "#e03020" }, tournesol: { nom: "Tournesol", coul: "#f0b020" },
};
// 5 manches possibles (on en joue 3) : « pour qui cette fleur est-elle la mieux faite ? » (plusieurs bons choix possibles, une erreur est expliquée)
const MANCHES = [
  { esp: "syrphe", q: "Le syrphe a une langue courte, comme un petit tampon. Quelle fleur est la mieux faite pour lui ?",
    choix: [
      { f: "marguerite", ok: 1, e: "Oui ! La marguerite est une fleur ouverte et plate : le nectar est à portée de la langue courte du syrphe." },
      { f: "pissenlit", ok: 1, e: "Oui ! Le pissenlit est ouvert lui aussi, et il offre du nectar et du pollen. Le syrphe s'y pose très facilement." },
      { f: "lavande", ok: 0, e: "La lavande a de tout petits tubes : le nectar est au fond, trop loin pour une langue courte. Le papillon, avec sa longue trompe, y arrive bien mieux." },
    ] },
  { esp: "bourdon", q: "Le bourdon est gros, lourd et costaud. Il sait pousser les fleurs qui se ferment. Quelle fleur est la mieux faite pour lui ?",
    choix: [
      { f: "digitale", ok: 1, e: "Oui ! La digitale forme une grande cloche : le bourdon, costaud et poilu, s'y glisse en entier. Les petits insectes n'y entrent pas." },
      { f: "trefle", ok: 1, e: "Oui ! Le trèfle cache son nectar au fond de petits tubes : la longue langue du bourdon l'atteint facilement." },
      { f: "marguerite", ok: 0, e: "Il peut s'y poser, mais la marguerite est ouverte : elle convient surtout aux insectes à langue courte. Le bourdon préfère les fleurs profondes ou fermées." },
    ] },
  { esp: "papillon", q: "Le papillon a une longue trompe enroulée. Quelle fleur est la mieux faite pour lui ?",
    choix: [
      { f: "lavande", ok: 1, e: "Oui ! Dans la lavande, le nectar est au fond de petits tubes : la longue trompe du papillon y arrive, et il peut se poser sur la grappe de fleurs." },
      { f: "marguerite", ok: 0, e: "Il peut y boire aussi, mais sa longue trompe sert surtout pour les fleurs profondes, que d'autres insectes n'atteignent pas." },
      { f: "pissenlit", ok: 0, e: "Les papillons s'y posent parfois, mais le pissenlit est une fleur ouverte, facile pour tous. La trompe longue est faite pour les fleurs en tubes, comme la lavande." },
    ] },
  { esp: "abeille", q: "L'abeille voit très bien le jaune, le bleu et le violet, mais pas bien le rouge. Quelle fleur repère-t-elle le mieux de loin ?",
    choix: [
      { f: "lavande", ok: 1, e: "Oui ! Le violet se voit très bien pour une abeille, et la lavande sent bon : elle la repère de loin." },
      { f: "pissenlit", ok: 1, e: "Oui ! Le jaune se voit très bien pour une abeille, et le pissenlit offre du nectar et du pollen dès le printemps." },
      { f: "coquelicot", ok: 0, e: "Le rouge paraît sombre à une abeille, elle le repère moins bien. Elle visite parfois le coquelicot pour son pollen, mais les fleurs jaunes, bleues et violettes l'attirent davantage." },
    ] },
  { esp: "osmie", q: "L'osmie vole tôt au printemps, quand il fait encore frais. Quelle fleur la nourrit à cette saison ?",
    choix: [
      { f: "pommier", ok: 1, e: "Oui ! Le pommier fleurit au printemps : c'est le bon moment pour l'osmie, qui en visite beaucoup de fleurs." },
      { f: "pissenlit", ok: 1, e: "Oui ! Le pissenlit fleurit tôt, dès les premiers beaux jours : un bon repas pour l'osmie." },
      { f: "tournesol", ok: 0, e: "Le tournesol fleurit en été, bien après la saison de l'osmie, qui a déjà fini sa vie d'adulte. Au printemps, il faut des fleurs de printemps." },
    ] },
];

const RUCHER = [
  { t: "Bonjour, je suis Sacha", s: "Je m'occupe de ces ruches : on dit apiculteur ou apicultrice, comme on veut. Ici, ce sont des abeilles domestiques. Tu es à la bonne place : on les regarde de loin, derrière la clôture." },
  { t: "Pourquoi cette tenue ?", s: "Pour ouvrir une ruche, je mets une combinaison claire, des gants et un chapeau avec un voile. Les abeilles ne sont pas méchantes : elles défendent leur maison si on la dérange. Avec ma tenue, je travaille tranquillement. Je bouge lentement et je fais un peu de fumée douce, qui les calme." },
  { t: "La reine et la famille", s: "Dans chaque ruche, il y a une seule reine : elle pond les œufs, jusqu'à plus de mille par jour en été. Les ouvrières sont toutes des femelles : elles nettoient, nourrissent les petits, fabriquent la cire, gardent l'entrée, puis vont butiner. Les mâles s'appellent des faux-bourdons. En été, une ruche peut compter 50 000 abeilles." },
  { t: "Comment naît le miel ?", s: "Les butineuses boivent le nectar des fleurs et le rapportent. Les ouvrières le transforment et le rangent dans les alvéoles de cire, de petites cases en forme d'hexagone. Il devient du miel, qui sert de nourriture pour l'hiver. Je n'en prends qu'une partie et j'en laisse assez à la ruche. Pendant toute sa vie, une ouvrière n'en fabrique que la douzième partie d'une cuillère à café : c'est le travail de toute la famille !" },
  { t: "Les règles de sécurité", s: "On regarde de loin, avec un adulte. On ne touche pas la ruche et on ne passe pas la clôture. Pas de gestes brusques : on ne court pas, on ne crie pas, on ne lance rien. Si une abeille vient près de toi, reste calme et recule doucement : elle repartira. On ne se met jamais devant l'entrée de la ruche. Si tu es allergique aux piqûres d'insectes, tu restes encore plus loin et tu le dis à un adulte. Et le miel ne se donne pas aux bébés de moins d'un an." },
];

// ---------- petits outils ----------
function ab_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ab_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ab_msg(t, ms) { ab_sauf(() => messageTemporaire(t, ms || 3500)); }
function ab_saison() { return AB.f && AB.f.saison || ab_sauf(() => saisonActuelle()) || "printemps"; }
function ab_heure() { if (AB.f && isFinite(AB.f.heure)) return AB.f.heure; const h = ab_sauf(() => ambiance.heure); return isFinite(h) ? h : 12; }
function ab_jour() { const p = ab_partie(); return Math.floor((p && p.secondes ? p.secondes : 0) / JOUR); }
function ab_enJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function ab_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function ab_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function ab_hash(a, b, c) { const n = Math.sin(a * 12.9898 + b * 78.233 + (c || 0) * 37.719) * 43758.5453; return n - Math.floor(n); }
function ab_fus(g) { ab_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function ab_maj1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

function ab_donnees() {
  const p = ab_partie(); if (!p) return null;
  let d = p.abeilles;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.abeilles = {};
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (TOUTES.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  if (!d.jeu || typeof d.jeu !== "object" || Array.isArray(d.jeu)) d.jeu = {};
  d.jeu.n = entier(d.jeu.n, 0, 99999); d.jeu.parfait = d.jeu.parfait ? 1 : 0; d.jeu.jour = isFinite(d.jeu.jour) ? Math.floor(d.jeu.jour) : -1;
  d.rucher = d.rucher ? 1 : 0; d.obs = entier(d.obs, 0, 99999); d.bravo = d.bravo ? 1 : 0;
  return d;
}
function ab_nbEspeces(p) { try { const v = p && p.abeilles && p.abeilles.vues; return v ? ESPECES.filter(e => v[e.id]).length : 0; } catch (e) { return 0; } }
function abeillesComplet(p) {
  try { const d = p && p.abeilles; return !!d && ab_nbEspeces(p) >= ESPECES.length && !!d.vues.pollinisation && !!d.rucher && !!d.jeu && d.jeu.n >= 1; } catch (e) { return false; }
}
function ab_donner(n) { const p = ab_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ab_sauf(() => majEquipe()); ab_sauf(() => sonEffet("piece")); } }
function ab_trophee() {
  let tro = ""; const p = ab_partie();
  ab_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function ab_fiche(id) {   // marque une fiche vue ; renvoie le texte de récompense si elle est nouvelle
  const d = ab_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; ab_donner(PIECES_FICHE);
  const nom = PAR_ID[id] ? PAR_ID[id].nom.toLowerCase() : id === "ruche" ? "le rucher" : "la pollinisation";
  ab_sauf(() => ajouterAuJournal("Nouvelle fiche des pollinisateurs : " + nom + " (carnet, onglet Pollinisateurs)."));
  ab_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)";
}

// ---------- matériaux et géométries partagés ----------
const MA = {}, GE = {};
function ab_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function ab_geo(k, f) { return GE[k] || (GE[k] = f()); }
function ab_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function ab_boite(w, h, d, c, x, y, z) { return ab_mesh(ab_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), ab_mat(c), x, y, z); }
function ab_cyl(rh, rb, h, c, x, y, z, seg) { return ab_mesh(ab_geo("c" + rh + "," + rb + "," + h + "," + (seg || 6), () => new THREE.CylinderGeometry(rh, rb, h, seg || 6)), ab_mat(c), x, y, z); }
function ab_sphere(r, c, x, y, z, sx, sy, sz) { const o = ab_mesh(ab_geo("s" + r, () => new THREE.SphereGeometry(r, 7, 5)), ab_mat(c), x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
const BOIS = 0x8a5a2b, BOIS2 = 0x6a4220;

function ab_etiquette(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,240,205,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#9a7a2a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(2.2, 0.44, 1);
  AB.etiq.push(spr);
  return spr;
}
const AB_V = new THREE.Vector3();
function ab_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of AB.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(AB_V);
    const dd = camera.position.distanceTo(AB_V);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 55;   // Codeur 132 : étiquette illisible au loin, un dessin de moins
  }
}

// ---------- état ----------
const AB = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 0, visible: true, pre: null, rucher: null, obs: [], etiq: [], sites: [], slots: {},
  fuite: -1, msgFuite: -99, derPos: null, t: 0, fenetre: false, jeu: null, f: null, abeillesRucher: [], proche: null };
function ab_libre(x, z, r) {
  const m = AB.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = ab_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]]) if (Math.abs(ab_sol(x + dx, z + dz) - h0) > 0.45) return false;
  return true;
}
function ab_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  ab_sauf(() => ajoute(potagerEssais().pos)); ab_sauf(() => ajoute(pepiniereEssais().table));
  ab_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  ab_sauf(() => ajoute(fetesEssais().spot)); ab_sauf(() => ajoute(feucampEssais().pos)); ab_sauf(() => ajoute(etatRefuge().centre));
  ab_sauf(() => ajoute(fermeEssais().pos));
  return L;
}
function ab_place(monde, r0, r1, rLibre, ecart, deplus, ecartPlus) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = ab_autresLieux(), plus = deplus || [];
  for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
    const a = (k / 24) * 6.283 + r * 0.31, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
    if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart) || plus.some(q => Math.hypot(q.x - x, q.z - z) < (ecartPlus || ecart))) continue;
    if (ab_libre(x, z, rLibre)) return { x, z };
  }
  return null;
}

// ---------- les petits visiteurs (3 maillages : corps fusionné + 2 ailes) ----------
function ab_aile(w, l, coul, op) {
  const g = ab_geo("aile" + w + "," + l, () => { const q = new THREE.SphereGeometry(1, 6, 4); q.scale(w, 0.012, l); q.translate(w, 0, 0); return q; });
  return new THREE.Mesh(g, ab_mat(coul, { transparent: true, opacity: op, side: THREE.DoubleSide }));
}
function ab_fabriquer(id) {   // le visiteur regarde vers +z ; échelle un peu agrandie pour qu'on le voie
  const g = new THREE.Group(), c = new THREE.Group();
  let ailes = [], flap = 40, S = 2.3;
  if (id === "abeille") {
    c.add(ab_sphere(0.026, 0xd9a41e, 0, 0, -0.03, 1, 0.9, 1.7)); c.add(ab_sphere(0.027, 0x2a2018, 0, 0, -0.045, 1, 0.9, 0.5)); c.add(ab_sphere(0.027, 0x2a2018, 0, 0, -0.075, 1, 0.9, 0.4));
    c.add(ab_sphere(0.024, 0x6a5a40, 0, 0.004, 0.035, 1, 0.9, 1)); c.add(ab_sphere(0.017, 0x2a2018, 0, 0.002, 0.065));
    ailes = [ab_aile(0.07, 0.03, 0xdde8f0, 0.75), ab_aile(0.07, 0.03, 0xdde8f0, 0.75)];
  } else if (id === "bourdon") {
    c.add(ab_sphere(0.04, 0x1e1a18, 0, 0, -0.02, 1, 0.95, 1.35)); c.add(ab_sphere(0.041, 0xe8b820, 0, 0, 0.012, 1, 0.95, 0.45)); c.add(ab_sphere(0.037, 0xe8b820, 0, 0, -0.07, 1, 0.95, 0.4));
    c.add(ab_sphere(0.025, 0xf4f0e8, 0, -0.004, -0.098)); c.add(ab_sphere(0.022, 0x1e1a18, 0, 0.002, 0.052));
    ailes = [ab_aile(0.085, 0.035, 0xdde8f0, 0.7), ab_aile(0.085, 0.035, 0xdde8f0, 0.7)]; S = 2.0; flap = 34;
  } else if (id === "osmie") {
    c.add(ab_sphere(0.024, 0xc0642a, 0, 0, -0.035, 1, 0.9, 1.5)); c.add(ab_sphere(0.024, 0x3a2a20, 0, 0.003, 0.012, 1, 0.9, 1)); c.add(ab_sphere(0.016, 0x2a2018, 0, 0.002, 0.04));
    ailes = [ab_aile(0.06, 0.026, 0xd8e0e8, 0.7), ab_aile(0.06, 0.026, 0xd8e0e8, 0.7)]; S = 2.5; flap = 42;
  } else if (id === "syrphe") {
    c.add(ab_sphere(0.02, 0xe8c030, 0, 0, -0.035, 0.9, 0.8, 2.1)); c.add(ab_sphere(0.021, 0x2a2018, 0, 0, -0.025, 0.9, 0.8, 0.35)); c.add(ab_sphere(0.019, 0x2a2018, 0, 0, -0.06, 0.9, 0.8, 0.3));
    c.add(ab_sphere(0.02, 0x4a3a28, 0, 0.003, 0.012, 1, 0.9, 0.9)); c.add(ab_sphere(0.017, 0x8a3a2a, 0, 0.004, 0.038, 1.1, 1, 0.9));
    ailes = [ab_aile(0.065, 0.024, 0xe8f0f4, 0.7), ab_aile(0.065, 0.024, 0xe8f0f4, 0.7)]; S = 2.6; flap = 48;
  } else {   // papillon : grandes ailes (paon du jour)
    c.add(ab_sphere(0.012, 0x2a2018, 0, 0, 0, 0.8, 0.8, 3.2)); c.add(ab_sphere(0.012, 0x2a2018, 0, 0, 0.045));
    c.add(ab_sphere(0.014, 0xc9ae8a, 0, 0.0, 0.02, 1, 1, 1));
    ailes = [ab_aile(0.1, 0.075, 0xb8432a, 1), ab_aile(0.1, 0.075, 0xb8432a, 1)]; S = 2.4; flap = 9;
    const taches = ab_sphere(0.014, 0x2a5aa0, 0.07, 0.003, 0.02, 1, 0.3, 1); c.add(taches); const t2 = taches.clone(); t2.position.x = -0.07; c.add(t2);
  }
  ab_fus(c);
  g.add(c);
  ailes[1].scale.x = -1; ailes.forEach(a => g.add(a));
  g.scale.setScalar(S);
  g.userData = { ailes, flap };
  return g;
}

// ---------- le coin de fleurs du pré (fleurs en 2 maillages instanciés) ----------
const PRE_N = 30, PRE_R = 3.3;
function ab_construirePre() {
  const b = AB.pre, g = new THREE.Group(), y0 = ab_sol(b.x, b.z);
  g.position.set(b.x, y0, b.z);
  g.add(ab_mesh(ab_geo("pelouse", () => new THREE.CylinderGeometry(PRE_R + 0.5, PRE_R + 0.7, 0.05, 14)), ab_mat(0x5f9a3e), 0, 0.02, 0));
  const tiges = new THREE.InstancedMesh(ab_geo("tige", () => new THREE.CylinderGeometry(0.012, 0.015, 1, 4)), ab_mat(0x4a8a3a), PRE_N);
  const tetes = new THREE.InstancedMesh(ab_geo("tete", () => new THREE.SphereGeometry(0.085, 6, 5)), new THREE.MeshLambertMaterial({ color: 0xffffff }), PRE_N);
  tiges.frustumCulled = false; tetes.frustumCulled = false;
  const o = new THREE.Object3D(), col = new THREE.Color(), COUL = [0xf5d020, 0xe070a8, 0x8a5ad0, 0xffffff, 0xf5d020, 0xe070a8];
  AB.prePts = [];
  for (let i = 0; i < PRE_N; i++) {
    const a = i * 2.4, r = 0.3 + (PRE_R - 0.3) * Math.sqrt((i + 0.5) / PRE_N), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.35 + (i * 37 % 10) / 28;
    o.position.set(x, 0.04 + h / 2, z); o.rotation.set(0, 0, 0); o.scale.set(1, h, 1); o.updateMatrix(); tiges.setMatrixAt(i, o.matrix);
    o.position.set(x, 0.04 + h, z); o.scale.set(1, 0.6, 1); o.updateMatrix(); tetes.setMatrixAt(i, o.matrix);
    col.setHex(COUL[i % COUL.length]); tetes.setColorAt(i, col);
    AB.prePts.push({ x: b.x + x, y: y0 + 0.04 + h + 0.1, z: b.z + z });
  }
  g.add(tiges); g.add(tetes);
  // le panneau
  const pan = new THREE.Group(); pan.position.set(PRE_R + 1.0, 0, 0);
  pan.add(ab_cyl(0.05, 0.05, 1.2, BOIS2, 0, 0.6, 0, 6)); pan.add(ab_boite(0.9, 0.5, 0.06, 0xd9b36a, 0, 1.15, 0)); pan.add(ab_boite(0.7, 0.05, 0.02, 0xe8c85a, 0, 1.15, 0.04));
  ab_fus(pan);
  const et = ab_etiquette("Les pollinisateurs"); et.position.set(0, 1.9, 0); pan.add(et);
  g.add(pan);
  AB.groupe.add(g);
  AB.panneau = { x: b.x + PRE_R + 1.0, z: b.z };
  const L = AB.monde.obstacles;
  ab_sauf(() => { const n = L.length; AB.monde.ajouterObstacles([{ x: AB.panneau.x, z: AB.panneau.z, r: 0.35 }]); AB.obs.push(L[n]); });
}

// ---------- le rucher (regardé de loin) ----------
function ab_construireRucher() {
  const b = AB.rucher, g = new THREE.Group(), y0 = ab_sol(b.x, b.z);
  g.position.set(b.x, y0, b.z);
  const fix = new THREE.Group();
  [[-1.1, 0xf4f0e0], [0, 0xf2d878], [1.1, 0x9ac8e8]].forEach(([x, c]) => {
    for (const sx of [-0.22, 0.22]) for (const sz of [-0.17, 0.17]) fix.add(ab_boite(0.06, 0.3, 0.06, BOIS2, x + sx, 0.15, sz));
    fix.add(ab_boite(0.56, 0.4, 0.46, c, x, 0.5, 0)); fix.add(ab_boite(0.56, 0.22, 0.46, 0xf4ecd0, x, 0.81, 0));
    fix.add(ab_boite(0.64, 0.06, 0.54, 0x8a929a, x, 0.95, 0)); fix.add(ab_boite(0.3, 0.025, 0.04, 0x2a2018, x, 0.34, 0.24)); fix.add(ab_boite(0.4, 0.02, 0.16, BOIS, x, 0.32, 0.3));
  });
  // clôture : 4 côtés (poteaux + 2 lisses)
  const hx = 4.8, hz = 3.4;
  const lisse = (x1, z1, x2, z2) => { const Lg = Math.hypot(x2 - x1, z2 - z1), m = ab_boite(Lg, 0.05, 0.04, BOIS, (x1 + x2) / 2, 0, (z1 + z2) / 2); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); for (const y of [0.45, 0.85]) { const c = m.clone(); c.position.y = y; fix.add(c); } };
  lisse(-hx, -hz, hx, -hz); lisse(-hx, hz, hx, hz); lisse(-hx, -hz, -hx, hz); lisse(hx, -hz, hx, hz);
  for (let x = -hx; x <= hx + 0.01; x += hx / 2) { fix.add(ab_boite(0.09, 1.0, 0.09, BOIS2, x, 0.5, -hz)); fix.add(ab_boite(0.09, 1.0, 0.09, BOIS2, x, 0.5, hz)); }
  for (const z of [-hz / 2, hz / 2]) { fix.add(ab_boite(0.09, 1.0, 0.09, BOIS2, -hx, 0.5, z)); fix.add(ab_boite(0.09, 1.0, 0.09, BOIS2, hx, 0.5, z)); }
  // une petite table avec des pots de miel, près de Sacha
  fix.add(ab_boite(1.2, 0.06, 0.6, BOIS, 1.9, 0.78, 8.2)); for (const sx of [-0.5, 0.5]) for (const sz of [-0.2, 0.2]) fix.add(ab_boite(0.06, 0.78, 0.06, BOIS2, 1.9 + sx, 0.39, 8.2 + sz));
  for (let k = 0; k < 3; k++) { fix.add(ab_cyl(0.08, 0.08, 0.14, 0xe0a020, 1.5 + k * 0.4, 0.88, 8.2, 8)); fix.add(ab_cyl(0.085, 0.085, 0.03, 0xd8d0b0, 1.5 + k * 0.4, 0.97, 8.2, 8)); }
  ab_fus(fix); g.add(fix);
  // Sacha, tenue de protection (combinaison claire, chapeau et voile)
  ab_sauf(() => {
    const v = creerPersonnage({ peau: 0xc8906a, coiffure: "courte", cheveux: 0x2a1a10, coiffe: "chapeau", coiffeCouleur: 0xf2eee2, tenue: 0xf4f2ea, bas: "pantalon", basCouleur: 0xece8dc });
    const voile = ab_mesh(ab_geo("voile", () => new THREE.CylinderGeometry(0.34, 0.44, 0.6, 12, 1, true)), ab_mat(0xffffff, { transparent: true, opacity: 0.62, side: THREE.DoubleSide }), 0, 1.93, 0);
    v.add(voile);
    v.position.set(0, 0, 9); v.rotation.y = Math.PI; v.userData.villageois = "Sacha"; g.add(v);
  });
  const et = ab_etiquette("Le rucher"); et.position.set(0, 2.3, 4.6); g.add(et);
  // 3 abeilles qui vont et viennent devant les ruches (animées seulement de près)
  AB.abeillesRucher = [];
  for (let k = 0; k < 3; k++) { const a = ab_fabriquer("abeille"); a.scale.multiplyScalar(0.8); g.add(a); AB.abeillesRucher.push({ g: a, k, x0: (k - 1) * 1.1 }); }
  AB.groupe.add(g);
  AB.rucherGroupe = g;
  // obstacles : on ne peut pas s'approcher des ruches (références gardées pour pouvoir les retirer)
  const L = AB.monde.obstacles;
  for (const dx of [-3, 0, 3]) ab_sauf(() => { const n = L.length; AB.monde.ajouterObstacles([{ x: b.x + dx, z: b.z, r: 3.9 }]); AB.obs.push(L[n]); });
  ab_sauf(() => { const n = L.length; AB.monde.ajouterObstacles([{ x: b.x, z: b.z + 9, r: 0.5 }]); AB.obs.push(L[n]); });
  ab_sauf(() => { const n = L.length; AB.monde.ajouterObstacles([{ x: b.x + 1.9, z: b.z + 8.2, r: 0.7 }]); AB.obs.push(L[n]); });
  ab_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function ab_retirerObstacles() {
  if (!AB.monde) return;
  AB.obs.forEach(o => { const L = AB.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  AB.obs = [];
  ab_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- les lieux de visite : le pré, le potager, le coin de fleurs du refuge ou de l'étang ----------
function ab_calculerSites() {
  const S = [];
  if (AB.prePts) S.push({ id: "pre", pts: AB.prePts, n: 3 });
  ab_sauf(() => {   // le potager (seulement si un carré est planté)
    const e = potagerEssais();
    if (e && e.pos && Array.isArray(e.carres) && e.carres.some(Boolean)) {
      const pts = [], y = ab_sol(e.pos.x, e.pos.z) + 0.95;
      for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) pts.push({ x: e.pos.x + dx, y, z: e.pos.z + dz });
      S.push({ id: "potager", pts, n: 2 });
    }
  });
  ab_sauf(() => {   // le coin de fleurs (refuge ou étang) de cycle.js
    const e = cycleEssais();
    if (e && e.fleurs) {
      const pts = [];
      for (let k = 0; k < 6; k++) { const a = k * 1.05, r = 0.5 + (k % 3) * 0.4; pts.push({ x: e.fleurs.x + Math.cos(a) * r, y: e.fleurs.y + 0.8, z: e.fleurs.z + Math.sin(a) * r }); }
      S.push({ id: e.refugeFleurs ? "refuge" : "etang", pts, n: 2 });
    }
  });
  return S;
}
function ab_saisonOk(id, s) { return PAR_ID[id].saisons.indexOf(s) >= 0; }
function ab_meteoOk(x, z) { const m = ab_sauf(() => ambiance.meteoA(x, z)); return !(m === "pluie" || m === "orage" || m === "neige"); }
function ab_jourOk() { const h = ab_heure(); return h >= 8 && h < 19; }
function ab_decider() {   // 2 fois par seconde : quels visiteurs sont là, quelle espèce
  const s = ab_saison(), ok = s !== "hiver" && ab_jourOk(), sec = ab_sauf(() => ab_partie().secondes) || 0, creneau = Math.floor(sec / 150);
  const liste = ESPECES.filter(e => ab_saisonOk(e.id, s));
  AB.sites = ab_calculerSites();
  const vus = {};
  AB.sites.forEach((st, si) => {
    for (let i = 0; i < st.n; i++) {
      const cle = st.id + i; vus[cle] = 1;
      let sl = AB.slots[cle];
      if (!sl) sl = AB.slots[cle] = { g: null, id: null, x: 0, y: 0, z: 0, cible: 0, tcible: 0, h: 0, actif: false, k: si * 7 + i, cle };
      const e = st.pts[0];
      const present = ok && liste.length && ab_meteoOk(e.x, e.z) && (i === 0 || ab_hash(si, i, creneau) < 0.7);
      sl.site = st; sl.actif = !!present;
      if (present) {
        const id = liste[Math.floor(ab_hash(si + 3, i + 1, creneau) * liste.length) % liste.length].id;
        if (id !== sl.id) {
          if (sl.g) { AB.groupe.remove(sl.g); sl.g = null; }
          sl.id = id; sl.g = ab_fabriquer(id); sl.g.visible = false; AB.groupe.add(sl.g);
          sl.cible = Math.floor(ab_hash(sl.k, creneau, 5) * st.pts.length); const c = st.pts[sl.cible];
          sl.x = c.x; sl.y = c.y; sl.z = c.z; sl.h = 0;
        }
      }
    }
  });
  for (const k of Object.keys(AB.slots)) if (!vus[k]) { const sl = AB.slots[k]; sl.actif = false; if (sl.g) sl.g.visible = false; }
}
function ab_animerSlots(dt, t, jp) {
  const reduit = ab_reduit(), fuite = AB.fuite > t;
  for (const k of Object.keys(AB.slots)) {
    const sl = AB.slots[k];
    if (!sl.g || !sl.site) continue;
    if (!sl.actif) { sl.g.visible = false; continue; }
    const pts = sl.site.pts;
    if (fuite) { sl.h = Math.min(4, sl.h + dt * (reduit ? 40 : 4)); } else if (sl.h > 0) sl.h = Math.max(0, sl.h - dt * 1.2);
    if (sl.h >= 3.5) { sl.g.visible = false; continue; }
    if (t >= sl.tcible && !fuite) { sl.tcible = t + 4 + ab_hash(sl.k, Math.floor(t), 9) * 6; sl.cible = Math.floor(ab_hash(sl.k, Math.floor(t * 3), 2) * pts.length); }
    const c = pts[sl.cible % pts.length], dx = c.x - sl.x, dy = c.y - sl.y, dz = c.z - sl.z, d = Math.hypot(dx, dy, dz);
    if (reduit) { sl.x = c.x; sl.y = c.y; sl.z = c.z; }
    else if (d > 0.01) { const v = Math.min(1, dt * 2.2), pas = Math.min(d, 1.6 * dt) / d; sl.x += dx * Math.max(pas, 0); sl.y += dy * pas; sl.z += dz * pas; void v; }
    const pose = d < 0.15, m = sl.g.userData;
    const vol = pose ? 0 : 1;
    sl.g.visible = true;
    sl.g.position.set(sl.x + (reduit ? 0 : Math.cos(t * 1.3 + sl.k) * 0.03), sl.y + sl.h + (reduit ? 0 : Math.sin(t * 2.1 + sl.k) * 0.025 + vol * 0.04), sl.z + (reduit ? 0 : Math.sin(t * 1.1 + sl.k) * 0.03));
    if (d > 0.15) sl.g.rotation.y = Math.atan2(dx, dz); else if (!reduit) sl.g.rotation.y += Math.sin(t * 0.7 + sl.k) * dt * 0.4;
    if (reduit) { m.ailes[0].rotation.z = 0.5; m.ailes[1].rotation.z = -0.5; }
    else {
      const amp = sl.id === "papillon" ? (pose ? 0.15 : 0.9) : (pose ? 0.35 : 0.7), f = pose ? m.flap * 0.25 : m.flap;
      const a = Math.sin(t * f + sl.k) * amp;
      m.ailes[0].rotation.z = 0.25 + a; m.ailes[1].rotation.z = -0.25 - a;
    }
  }
}
function ab_proche(p) {   // le visiteur le plus proche (posé ou presque), à observer
  let best = null, bd = 3.3;
  for (const k of Object.keys(AB.slots)) {
    const sl = AB.slots[k];
    if (!sl.g || !sl.actif || !sl.g.visible || sl.h > 0.3) continue;
    const d = Math.hypot(sl.x - p.x, sl.z - p.z);
    if (d < bd) { bd = d; best = sl; }
  }
  return best;
}

// ---------- fenêtre (même style que les autres, préfixe ab_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function ab_css() {
  if (document.getElementById("ab_css")) return;
  const s = document.createElement("style"); s.id = "ab_css";
  s.textContent =
    "#ab_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,6,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ab_boite{background:#faf3d8;color:#2f2a14;border-radius:16px;border:6px solid #c89a2a;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#ab_boite h2{margin:0 0 8px;text-align:center}.ab_p{margin:6px 0;line-height:1.45}.ab_dom{background:#fff;border-left:6px solid #c89a2a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".ab_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #c8b47a;padding:8px 0}.ab_l>div{flex:1;min-width:0}" +
    ".ab_s{font-size:.88em;opacity:.85;margin-top:2px}.ab_ok{color:#2a6a1a;font-weight:700}.ab_mal{color:#8a4a10;font-weight:700}.ab_no{opacity:.65}" +
    ".ab_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ab_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".ab_b.ab_v{background:#4a8a3a;color:#fff}.ab_b.ab_g{background:#6d7a6b;color:#fff}.ab_b[disabled]{opacity:.5;cursor:default}.ab_b:focus{outline:3px solid #2f5a8a}" +
    ".ab_ch{display:flex;flex-direction:column;gap:8px;margin:10px 0}.ab_ch .ab_b{text-align:left;background:#fff;border:3px solid #b89a5a;color:#2f2a14;font-size:1.05em;display:flex;gap:10px;align-items:center}" +
    ".ab_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.ab_pt i{width:12px;height:12px;border-radius:50%;background:#d8c890}.ab_pt i.on{background:#c89a2a}" +
    "@media (max-width:560px){#ab_boite{padding:12px}.ab_l{align-items:flex-start}}";
  document.head.appendChild(s);
}
function ab_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; AB.fenetre = false;
  ab_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function ab_fenetre(titre, html, boutons, texteVoix, apres, touches) {
  ab_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  ab_sauf(() => { for (const k in touches_jeu()) touches_jeu()[k] = false; });
  AB.fenetre = true;
  fond = document.createElement("div"); fond.id = "ab_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ab_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ab_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ab_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ab_b ab_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "abeilles" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ab_b ab_g"; fer.id = "ab_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", ab_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ab_fermer(); }
    else if (touches && touches[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touches[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function touches_jeu() { try { return touches; } catch (e) { return {}; } }

// ---------- dessins SVG ----------
function ab_svg(id, taille) {
  const s = taille || 56, o = "<svg viewBox='0 0 64 64' width='" + s + "' height='" + s + "' aria-hidden='true' style='flex:none'><rect width='64' height='64' rx='10' fill='#cfe8a8'/>";
  const ailes = (x, y, c) => "<ellipse cx='" + x + "' cy='" + y + "' rx='10' ry='6' fill='" + (c || "#e8f0f8") + "' opacity='.85' transform='rotate(-25 " + x + " " + y + ")'/><ellipse cx='" + (x + 8) + "' cy='" + (y + 2) + "' rx='10' ry='6' fill='" + (c || "#e8f0f8") + "' opacity='.8' transform='rotate(-5 " + (x + 8) + " " + (y + 2) + ")'/>";
  if (id === "abeille") return o + ailes(26, 22) + "<ellipse cx='28' cy='38' rx='18' ry='11' fill='#d9a41e'/><path d='M22 28 L22 48 M30 28 L30 48' stroke='#2a2018' stroke-width='5'/><circle cx='47' cy='38' r='6' fill='#2a2018'/><path d='M50 31 l6 -6 M52 33 l6 -2' stroke='#2a2018' stroke-width='1.5'/></svg>";
  if (id === "bourdon") return o + ailes(26, 20) + "<ellipse cx='30' cy='38' rx='20' ry='15' fill='#1e1a18'/><path d='M36 24 q4 14 0 28 q10 -2 10 -14 q0 -10 -10 -14z' fill='#e8b820'/><path d='M14 28 q-4 10 0 20 q-6 -4 -6 -10 q0 -6 6 -10z' fill='#e8b820'/><circle cx='9' cy='40' r='4' fill='#f4f0e8'/><circle cx='50' cy='38' r='6' fill='#1e1a18'/></svg>";
  if (id === "osmie") return o + ailes(28, 24, "#d8e0e8") + "<ellipse cx='24' cy='40' rx='14' ry='10' fill='#c0642a'/><ellipse cx='40' cy='37' rx='9' ry='8' fill='#3a2a20'/><circle cx='50' cy='36' r='5' fill='#2a2018'/><path d='M18 48 l-4 6 M26 50 l-2 6 M34 48 l2 6' stroke='#3a2a20' stroke-width='2'/></svg>";
  if (id === "syrphe") return o + "<ellipse cx='34' cy='24' rx='14' ry='5' fill='#e8f0f4' opacity='.85' transform='rotate(-20 34 24)'/>" + "<ellipse cx='22' cy='40' rx='17' ry='7' fill='#e8c030'/><path d='M16 33 L16 47 M24 33 L24 47' stroke='#2a2018' stroke-width='4'/><ellipse cx='42' cy='38' rx='8' ry='7' fill='#4a3a28'/><circle cx='50' cy='37' r='6' fill='#8a3a2a'/></svg>";
  if (id === "papillon") return o + "<ellipse cx='20' cy='28' rx='15' ry='14' fill='#b8432a'/><ellipse cx='44' cy='28' rx='15' ry='14' fill='#b8432a'/><ellipse cx='22' cy='46' rx='10' ry='8' fill='#8a2a1a'/><ellipse cx='42' cy='46' rx='10' ry='8' fill='#8a2a1a'/><circle cx='18' cy='26' r='4' fill='#2a5aa0'/><circle cx='46' cy='26' r='4' fill='#2a5aa0'/><ellipse cx='32' cy='36' rx='2.5' ry='15' fill='#2a2018'/><path d='M30 22 q-4 -8 -8 -8 M34 22 q4 -8 8 -8' stroke='#2a2018' stroke-width='1.5' fill='none'/></svg>";
  if (id === "pollinisation") return o + "<circle cx='20' cy='44' r='9' fill='#f5d020'/><circle cx='20' cy='44' r='4' fill='#d08a10'/><path d='M20 53 L20 62' stroke='#4a8a3a' stroke-width='3'/><path d='M30 28 q8 -10 16 -2' stroke='#6a6a6a' stroke-width='2' fill='none' stroke-dasharray='3 3'/><circle cx='48' cy='44' r='9' fill='#f5d020'/><circle cx='48' cy='44' r='4' fill='#d08a10'/><ellipse cx='32' cy='20' rx='8' ry='5' fill='#d9a41e'/><path d='M29 15 L29 25 M34 15 L34 25' stroke='#2a2018' stroke-width='3'/></svg>";
  if (id === "ruche") return o + "<rect x='14' y='44' width='4' height='12' fill='#6a4220'/><rect x='46' y='44' width='4' height='12' fill='#6a4220'/><rect x='12' y='28' width='40' height='18' fill='#f4f0e0' stroke='#b0a888' stroke-width='1.5'/><rect x='12' y='18' width='40' height='10' fill='#f2d878' stroke='#b0a888' stroke-width='1.5'/><rect x='9' y='12' width='46' height='6' fill='#8a929a'/><rect x='26' y='40' width='12' height='3' fill='#2a2018'/></svg>";
  return o + "<text x='32' y='42' text-anchor='middle' font-size='30' fill='#7a8a5a'>?</text></svg>";
}
function ab_svgFleur(id, taille) {
  const s = taille || 44, c = FLEURS[id] ? FLEURS[id].coul : "#fff";
  let petales = "";
  if (id === "lavande") for (let k = 0; k < 6; k++) petales += "<ellipse cx='" + (32 + (k % 2 ? 2 : -2)) + "' cy='" + (14 + k * 7) + "' rx='5' ry='4' fill='" + c + "'/>";
  else if (id === "digitale") petales = "<path d='M24 12 L40 12 L44 44 L20 44 Z' fill='" + c + "'/><circle cx='28' cy='38' r='2' fill='#5a2a50'/><circle cx='36' cy='34' r='2' fill='#5a2a50'/>";
  else if (id === "trefle") for (let k = 0; k < 8; k++) { const a = k * 0.785; petales += "<circle cx='" + (32 + Math.cos(a) * 11).toFixed(1) + "' cy='" + (28 + Math.sin(a) * 11).toFixed(1) + "' r='6' fill='" + c + "'/>"; }
  else for (let k = 0; k < 10; k++) { const a = k * 0.628; petales += "<ellipse cx='" + (32 + Math.cos(a) * 13).toFixed(1) + "' cy='" + (28 + Math.sin(a) * 13).toFixed(1) + "' rx='7' ry='4' fill='" + c + "' stroke='#c8b890' stroke-width='.6' transform='rotate(" + Math.round(a * 57.3) + " " + (32 + Math.cos(a) * 13).toFixed(1) + " " + (28 + Math.sin(a) * 13).toFixed(1) + ")'/>"; }
  const cent = id === "lavande" || id === "digitale" || id === "trefle" ? "" : "<circle cx='32' cy='28' r='6' fill='" + (id === "marguerite" ? "#f0b020" : id === "pommier" ? "#e8c050" : "#8a4a10") + "'/>";
  return "<svg viewBox='0 0 64 64' width='" + s + "' height='" + s + "' aria-hidden='true' style='flex:none'><rect width='64' height='64' rx='10' fill='#dff0cc'/><path d='M32 40 L32 62' stroke='#4a8a3a' stroke-width='3'/>" + petales + cent + "</svg>";
}
function ab_svgEtape(k) {
  const o = "<svg viewBox='0 0 160 90' width='160' height='90' aria-hidden='true' style='flex:none;max-width:100%'><rect width='160' height='90' rx='10' fill='#dff0cc'/>";
  const fleur = (x, y, rose) => "<path d='M" + x + " " + (y + 8) + " L" + x + " 88' stroke='#4a8a3a' stroke-width='3'/><circle cx='" + x + "' cy='" + y + "' r='11' fill='" + (rose ? "#e070a8" : "#f5d020") + "'/><circle cx='" + x + "' cy='" + y + "' r='5' fill='#d08a10'/>";
  const ins = (x, y) => "<ellipse cx='" + (x - 5) + "' cy='" + (y - 9) + "' rx='9' ry='4' fill='#e8f0f8' opacity='.85'/><ellipse cx='" + x + "' cy='" + y + "' rx='11' ry='7' fill='#d9a41e'/><path d='M" + (x - 3) + " " + (y - 7) + " L" + (x - 3) + " " + (y + 7) + " M" + (x + 3) + " " + (y - 7) + " L" + (x + 3) + " " + (y + 7) + "' stroke='#2a2018' stroke-width='3'/><circle cx='" + (x + 12) + "' cy='" + y + "' r='4' fill='#2a2018'/>";
  if (k === "fleur") return o + fleur(50, 46) + "<circle cx='50' cy='46' r='13' fill='#f5d020'/><circle cx='50' cy='46' r='6' fill='#d08a10'/><text x='76' y='42' font-size='11' fill='#6a5a20'>du nectar (jus sucré)</text><text x='76' y='58' font-size='11' fill='#6a5a20'>et du pollen (poudre)</text></svg>";
  if (k === "poils") return o + fleur(60, 62) + ins(72, 44) + "<circle cx='66' cy='52' r='1.8' fill='#e8a020'/><circle cx='72' cy='53' r='1.8' fill='#e8a020'/><circle cx='78' cy='52' r='1.8' fill='#e8a020'/><text x='96' y='44' font-size='10' fill='#6a5a20'>le pollen colle</text><text x='96' y='56' font-size='10' fill='#6a5a20'>sur ses poils</text></svg>";
  if (k === "vol") return o + fleur(26, 62) + fleur(134, 62) + "<path d='M40 40 q40 -26 80 0' stroke='#6a6a6a' stroke-width='2' fill='none' stroke-dasharray='4 4'/>" + ins(80, 30) + "</svg>";
  return o + "<path d='M80 4 L80 18' stroke='#4a8a3a' stroke-width='3'/><circle cx='80' cy='52' r='28' fill='#d9342b'/><circle cx='70' cy='42' r='6' fill='#f08a80' opacity='.6'/><text x='20' y='80' font-size='10' fill='#6a5a20'>un fruit avec ses graines</text></svg>";
}

// ---------- les fenêtres : observer, expliquer, jouer, rucher ----------
function ab_observer(id) {
  const d = ab_donnees(), e = PAR_ID[id]; if (!d || !e) return;
  d.obs++;
  const rec = ab_fiche(id);
  ab_sauf(() => sonEffet("soin")); ab_sauf(() => sauver());
  const h = "<div class='ab_l'>" + ab_svg(id, 72) + "<div><b>" + esc(e.nom) + "</b><div class='ab_s'>On le trouve " + esc(e.ou) + ".</div></div></div><p class='ab_p'>" + esc(e.texte) + "</p><p class='ab_p ab_s'><b>Le savais-tu ?</b> " + esc(e.fait) + "</p>" +
    "<p class='ab_p ab_s'>On regarde sans toucher, sans gestes brusques : le visiteur est tranquille." + esc(rec) + ab_sauf(() => ab_trophee()) + "</p>";
  ab_fenetre(e.nom, h, [{ t: "Comment ça marche ?", cl: "ab_v", f: () => ab_expliquer(0) }, { t: "Les pollinisateurs", f: () => ab_ouvrir() }],
    e.nom + ". " + e.texte + " Le savais-tu ? " + e.fait + " On regarde sans toucher." + rec, null, { "1": () => ab_expliquer(0) });
}
function ab_expliquer(i) {
  const E = ETAPES[i], dernier = i === ETAPES.length - 1;
  let h = "<div class='ab_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div style='text-align:center'>" + ab_svgEtape(E.svg) + "</div><h3 style='margin:8px 0 2px'>" + esc(E.t) + "</h3><p class='ab_p'>" + esc(E.s) + "</p>";
  let rec = "";
  if (dernier) { rec = ab_fiche("pollinisation"); h += "<p class='ab_p ab_ok' role='status'>C'est ça, la pollinisation !" + esc(rec) + ab_sauf(() => ab_trophee()) + "</p><p class='ab_p ab_s'>Le vent peut aussi transporter du pollen, mais beaucoup de plantes comptent sur les insectes.</p>"; }
  const b = [];
  if (i > 0) b.push({ t: "Précédent", f: () => ab_expliquer(i - 1) });
  if (!dernier) b.push({ t: "Suivant", cl: "ab_v", f: () => ab_expliquer(i + 1) }); else b.push({ t: "Jouer : qui visite quelle fleur ?", cl: "ab_v", f: () => ab_jeu(true) });
  b.push({ t: "Les pollinisateurs", f: () => ab_ouvrir() });
  ab_fenetre("La pollinisation", h, b, E.t + ". " + E.s + (dernier ? " C'est ça, la pollinisation !" + rec : ""), null, { "1": () => (dernier ? ab_jeu(true) : ab_expliquer(i + 1)) });
}
function ab_jeu(debut) {
  const d = ab_donnees(); if (!d) return;
  if (debut || !AB.jeu) {
    const base = (d.jeu.n * 3) % MANCHES.length;
    AB.jeu = { liste: [0, 1, 2].map(k => (base + k) % MANCHES.length), i: 0, parfait: 0, faute: false };
  }
  const J = AB.jeu, M = MANCHES[J.liste[J.i]], esp = PAR_ID[M.esp];
  let h = "<div class='ab_pt' aria-hidden='true'>" + J.liste.map((x, k) => "<i class='" + (k <= J.i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='ab_l'>" + ab_svg(esp.id, 64) + "<div><b>Manche " + (J.i + 1) + " sur 3 : " + esc(esp.nom.replace(/ \(.*\)/, "")) + "</b></div></div><p class='ab_p'>" + esc(M.q) + "</p><div class='ab_ch'>";
  M.choix.forEach((c, k) => { h += "<button type='button' class='ab_b' data-k='" + k + "'>" + ab_svgFleur(c.f, 40) + "<span>" + (k + 1) + ". " + esc(FLEURS[c.f].nom) + "</span></button>"; });
  h += "</div><p class='ab_p ab_s'>Une erreur ne coûte rien : on lit pourquoi, puis on réessaie.</p>";
  const tch = {}; M.choix.forEach((c, k) => { tch[String(k + 1)] = () => ab_repondre(k); });
  ab_fenetre("Qui visite quelle fleur ?", h, [{ t: "Les pollinisateurs", cl: "ab_g", f: () => ab_ouvrir() }], M.q + " " + M.choix.map((c, k) => (k + 1) + ", " + FLEURS[c.f].nom).join(". ") + ".", b => {
    b.querySelectorAll("[data-k]").forEach(bt => bt.addEventListener("click", () => ab_repondre(+bt.dataset.k)));
  }, tch);
}
function ab_repondre(k) {
  const d = ab_donnees(), J = AB.jeu; if (!d || !J) return;
  const M = MANCHES[J.liste[J.i]], c = M.choix[k]; if (!c) return;
  if (!c.ok) {
    J.faute = true;
    ab_fenetre("Pas tout à fait", "<p class='ab_p ab_mal' role='status'>Ce n'est pas le bon choix, mais ce n'est pas grave : rien n'est perdu.</p><div class='ab_dom'><b>" + esc(FLEURS[c.f].nom) + "</b> : " + esc(c.e) + "</div>",
      [{ t: "Réessayer", cl: "ab_v", f: () => ab_jeu(false) }], "Pas tout à fait. " + c.e + " On réessaie.", null, { "1": () => ab_jeu(false) });
    return;
  }
  if (!J.faute) J.parfait++;
  J.faute = false;
  ab_sauf(() => sonEffet("soin"));
  const fin = J.i >= 2;
  let rec = "";
  if (fin) {
    d.jeu.n++; if (J.parfait === 3) d.jeu.parfait = 1;
    let pieces = 0;
    if (d.jeu.n === 1) pieces = PIECES_JEU; else if (d.jeu.jour !== ab_jour()) pieces = PIECES_JEU_JOUR;
    d.jeu.jour = ab_jour();
    if (pieces) { ab_donner(pieces); rec = " +" + pieces + " pièces."; }
    ab_sauf(() => ajouterAuJournal("Jeu « Qui visite quelle fleur ? » terminé (" + J.parfait + " sur 3 du premier coup)."));
    ab_sauf(() => sauver());
    rec += ab_trophee();
  }
  const suite = fin ? "Terminer" : "Manche suivante";
  ab_fenetre("Bravo !", "<p class='ab_p ab_ok' role='status'>Bien joué !" + (fin ? " Le jeu est fini : " + J.parfait + " manche" + (J.parfait > 1 ? "s" : "") + " sur 3 du premier coup." + esc(rec) : "") + "</p><div class='ab_dom'><b>" + esc(FLEURS[c.f].nom) + "</b> : " + esc(c.e) + "</div>",
    [{ t: suite, cl: "ab_v", f: () => { if (fin) { AB.jeu = null; ab_ouvrir(); } else { J.i++; ab_jeu(false); } } }],
    "Bravo ! " + c.e + (fin ? " Le jeu est fini : " + J.parfait + " sur 3 du premier coup." + rec : ""), null, { "1": () => { if (fin) { AB.jeu = null; ab_ouvrir(); } else { J.i++; ab_jeu(false); } } });
}
function ab_rucher(i) {
  const d = ab_donnees(); if (!d) return;
  i = Math.max(0, Math.min(RUCHER.length - 1, i | 0));
  const R = RUCHER[i], dernier = i === RUCHER.length - 1;
  let h = "<div class='ab_pt' aria-hidden='true'>" + RUCHER.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='ab_l'>" + ab_svg("ruche", 64) + "<div><b>Sacha</b><div class='ab_s'>personne apicultrice, en tenue de protection</div></div></div><h3 style='margin:8px 0 2px'>" + esc(R.t) + "</h3><div class='ab_dom'>" + esc(R.s) + "</div>";
  let rec = "";
  if (dernier) {
    if (!d.rucher) { d.rucher = 1; ab_donner(PIECES_RUCHER); rec = " Tu as bien écouté : +" + PIECES_RUCHER + " pièces."; ab_sauf(() => ajouterAuJournal("Tu as visité le rucher de loin avec Sacha, personne apicultrice : +" + PIECES_RUCHER + " pièces.")); }
    rec += ab_fiche("ruche"); ab_sauf(() => sauver()); rec += ab_sauf(() => ab_trophee()) || "";
    if (rec) h += "<p class='ab_p ab_ok' role='status'>" + esc(rec.trim()) + "</p>";
  }
  const b = [];
  if (i > 0) b.push({ t: "Précédent", f: () => ab_rucher(i - 1) });
  if (!dernier) b.push({ t: "Suivant", cl: "ab_v", f: () => ab_rucher(i + 1) }); else b.push({ t: "Voir les fiches", cl: "ab_v", f: () => { ab_fermer(); ab_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "abeilles"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } });
  ab_fenetre("Le rucher", h, b, "Sacha. " + R.t + ". " + R.s + rec, null, { "1": () => (dernier ? ab_fermer() : ab_rucher(i + 1)) });
}
function ab_texteSaison() {
  const s = ab_saison();
  return s === "hiver" ? "C'est l'hiver : presque pas de fleurs, et les pollinisateurs dorment ou se cachent. Reviens au printemps !" :
    s === "printemps" ? "Au printemps, les fleurs s'ouvrent : abeilles, osmies, bourdons, syrphes et papillons arrivent, de jour, quand il ne pleut pas." :
    s === "été" ? "En été, les pollinisateurs sont partout, de jour et par beau temps : les 5 sortent." : "En automne, il reste moins de fleurs : abeilles, bourdons et syrphes visitent encore les dernières.";
}
function ab_ouvrir(message) {
  const d = ab_donnees(); if (!d) return;
  let h = "";
  if (message) h += "<p class='ab_p ab_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='ab_p'>" + esc(ab_texteSaison()) + " Approche-toi doucement : si tu cours, les petits visiteurs s'envolent. Puis appuie sur E pour les observer.</p>";
  h += "<p class='ab_p'>Pollinisateurs observés : <b>" + ab_nbEspeces(ab_partie()) + " sur " + ESPECES.length + "</b>.</p>";
  ESPECES.forEach(e => { h += "<div class='ab_l'>" + ab_svg(d.vues[e.id] ? e.id : "", 44) + "<div><b>" + (d.vues[e.id] ? esc(e.nom) : "À découvrir") + "</b><div class='ab_s'>" + (d.vues[e.id] ? "Fiche dans le carnet." : "Où : " + esc(e.ou) + ".") + "</div></div></div>"; });
  h += "<p class='ab_p ab_s'>" + esc(SECURITE) + "</p>";
  h += "<p class='ab_p'>" + (d.vues.pollinisation ? "✔ " : "○ ") + "Pollinisation expliquée · " + (d.jeu.n ? "✔ " : "○ ") + "Jeu joué " + d.jeu.n + " fois · " + (d.rucher ? "✔ " : "○ ") + "Rucher visité" + (abeillesComplet(ab_partie()) ? " · 🏆 Amitié des pollinisateurs" : "") + "</p>";
  const voix = "Les pollinisateurs. " + (message || "") + " " + ab_texteSaison() + " " + ab_nbEspeces(ab_partie()) + " sur " + ESPECES.length + " observés. " + SECURITE;
  ab_fenetre("Les pollinisateurs", h, [
    { t: "Comment ça marche ?", cl: "ab_v", f: () => ab_expliquer(0) }, { t: "Jeu : qui visite quelle fleur ?", cl: "ab_v", f: () => ab_jeu(true) },
    { t: "Voir les fiches", cl: "ab_g", f: () => { ab_fermer(); ab_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "abeilles"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } },
  ], voix, null, { "1": () => ab_expliquer(0), "2": () => ab_jeu(true) });
}
function ouvrirAbeilles() { if (AB.pret && ab_partie()) ab_ouvrir(); }

// ---------- l'invite « Appuie sur E » ----------
function abeillesProche(p) {
  if (!AB.pret || !p || !ab_partie()) return null;
  const sl = ab_proche(p);
  if (sl) return { texte: "Appuie sur E pour observer " + PAR_ID[sl.id].art + " (doucement)", faire: () => ab_observer(sl.id) };
  if (AB.panneau && Math.hypot(p.x - AB.panneau.x, p.z - AB.panneau.z) < 4.2) return { texte: "Appuie sur E pour lire « Les pollinisateurs »", faire: () => ab_ouvrir() };
  if (AB.rucher && Math.hypot(p.x - AB.rucher.x, p.z - (AB.rucher.z + 9)) < 5.5) return { texte: "Appuie sur E pour parler à Sacha, personne apicultrice", faire: () => ab_rucher(0) };
  return null;
}

// ---------- chaque image ----------
function majAbeilles(dt, t, jp) {
  if (!AB.pret || !jp) return;
  const p = ab_partie();
  if (AB.laPartie !== p) { AB.laPartie = p; AB.jeu = null; AB.dernier = 9; }   // partie chargée APRÈS la construction du monde
  AB.t = t || 0;
  AB.dernier += dt;
  if (AB.dernier >= 0.5) {
    const acc = AB.dernier; AB.dernier = 0;
    const loinPre = AB.pre ? Math.hypot(jp.x - AB.pre.x, jp.z - AB.pre.z) : 999, loinRu = AB.rucher ? Math.hypot(jp.x - AB.rucher.x, jp.z - AB.rucher.z) : 999;
    if (AB.preGroupe) AB.preGroupe.visible = loinPre < 95;
    if (AB.rucherGroupe) AB.rucherGroupe.visible = loinRu < 95;
    AB.visible = true;
    if (p) {
      ab_decider();
      const e = ab_sauf(() => etatApproche());
      let near = null, nd = 8;
      for (const k of Object.keys(AB.slots)) { const sl = AB.slots[k]; if (sl.g && sl.actif && sl.g.visible) { const dd = Math.hypot(sl.x - jp.x, sl.z - jp.z); if (dd < nd) { nd = dd; near = sl; } } }
      if (near && e && e.classe === "court" && AB.fuite < AB.t) {
        AB.fuite = AB.t + 5;
        if (AB.t - AB.msgFuite > 30) { AB.msgFuite = AB.t; ab_msg("Les petits visiteurs s'envolent si on court. Marche doucement.", 3800); }
      }
      void acc;
    }
    ab_fonduEtiquettes();
  }
  const loinMin = Math.min(AB.pre ? Math.hypot(jp.x - AB.pre.x, jp.z - AB.pre.z) : 999, AB.rucher ? Math.hypot(jp.x - AB.rucher.x, jp.z - AB.rucher.z) : 999, 999);
  const sitesProches = AB.sites.some(st => Math.hypot(jp.x - st.pts[0].x, jp.z - st.pts[0].z) < 60);
  if (sitesProches || loinMin < 60) {
    if (sitesProches) ab_animerSlots(Math.min(dt, 0.1), t || 0, jp);
    if (AB.rucher && Math.hypot(jp.x - AB.rucher.x, jp.z - AB.rucher.z) < 50 && !ab_reduit() && ab_saison() !== "hiver" && ab_jourOk()) {
      for (const a of AB.abeillesRucher) {
        a.g.visible = true;
        const tt = (t || 0) * 0.9 + a.k * 2.1;
        a.g.position.set(a.x0 + Math.cos(tt) * 0.5, 0.7 + Math.sin(tt * 1.7) * 0.2, 0.55 + Math.sin(tt) * 0.4);
        a.g.rotation.y = tt + Math.PI / 2;
        const m = a.g.userData; const w = Math.sin((t || 0) * m.flap + a.k) * 0.7; m.ailes[0].rotation.z = 0.25 + w; m.ailes[1].rotation.z = -0.25 - w;
      }
    } else for (const a of AB.abeillesRucher) { a.g.visible = ab_saison() !== "hiver" && ab_jourOk() && ab_reduit() ? (a.g.position.set(a.x0, 0.6, 0.5), true) : false; }
  } else {
    for (const k of Object.keys(AB.slots)) if (AB.slots[k].g) AB.slots[k].g.visible = false;
  }
}

function construireAbeilles(scene, monde) {
  AB.scene = scene; AB.monde = monde;
  if (AB.groupe && AB.groupe.parent) AB.groupe.parent.remove(AB.groupe);
  AB.groupe = new THREE.Group(); scene.add(AB.groupe);
  AB.etiq = []; AB.obs = []; AB.slots = {}; AB.sites = []; AB.laPartie = null;
  AB.pre = ab_place(monde, 12, 34, PRE_R + 1.5, 9) || { x: (monde.villages && monde.villages[0] ? monde.villages[0].x : 0) + 16, z: (monde.villages && monde.villages[0] ? monde.villages[0].z : 0) + 18 };
  AB.rucher = ab_place(monde, 34, 64, 7.5, 14, [AB.pre], 28) || ab_place(monde, 20, 90, 6.5, 9, [AB.pre], 22) || { x: AB.pre.x - 30, z: AB.pre.z + 6 };
  const n0 = AB.groupe.children.length;
  ab_construirePre(); AB.preGroupe = AB.groupe.children[n0];
  ab_construireRucher();
  AB.pret = true;
}

// ---------- l'onglet « Pollinisateurs » du carnet ----------
function abeillesHtml() {
  const d = ab_donnees();
  let h = "<div id='ab_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🐝 Les pollinisateurs</h3><button type='button' class='k_btn' onclick='abeillesEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les pollinisateurs apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Du printemps à l'automne, de jour et par beau temps, de petits visiteurs butinent les fleurs du pré, du potager et du coin de fleurs. Approche-toi doucement, puis appuie sur E. " + esc(SECURITE) + "</p>";
  h += "<p><b>" + ab_nbEspeces(ab_partie()) + " pollinisateur" + (ab_nbEspeces(ab_partie()) > 1 ? "s" : "") + " sur " + ESPECES.length + "</b>" + (abeillesComplet(ab_partie()) ? " · 🏆 Trophée « Amitié des pollinisateurs »" : "") + " · jeu joué " + d.jeu.n + " fois" + (d.rucher ? " · rucher visité" : "") + "</p>";
  const fiche = (id, svg, titre, corps) => "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #b8c48a;align-items:flex-start'>" + svg + "<div><b style='font-size:1.1em'>" + esc(titre) + "</b><br>" + corps + "</div></div>";
  const cache = (titre, indice) => "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:56px;text-align:center'>❔</span><span><b>" + esc(titre) + "</b><br>" + esc(indice) + "</span></div>";
  h += "<h4 style='margin:10px 0 2px'>Les visiteurs des fleurs</h4>";
  ESPECES.forEach(e => {
    h += d.vues[e.id] ? fiche(e.id, ab_svg(e.id, 56), e.nom, esc(e.texte) + "<br><b>Le savais-tu ?</b> " + esc(e.fait)) : cache("Un pollinisateur à découvrir", "Indice : on le trouve " + e.ou + (e.saisons.length < 3 ? ", en " + e.saisons.join(" ou en ") + " seulement" : "") + ".");
  });
  h += "<h4 style='margin:10px 0 2px'>La pollinisation</h4>";
  h += d.vues.pollinisation ? fiche("p", ab_svg("pollinisation", 56), "Comment ça marche ?", ETAPES.map(x => "<b>" + esc(x.t) + "</b> " + esc(x.s)).join("<br>")) : cache("À découvrir", "Indice : lis le panneau « Les pollinisateurs » du coin de fleurs, près du village du pré.");
  h += "<h4 style='margin:10px 0 2px'>Le rucher</h4>";
  h += d.vues.ruche ? fiche("r", ab_svg("ruche", 56), "Sacha et ses ruches", RUCHER.slice(1).map(x => "<b>" + esc(x.t) + "</b> " + esc(x.s)).join("<br>")) : cache("À découvrir", "Indice : un rucher se trouve non loin du village du pré. On le regarde de loin, avec Sacha, personne apicultrice.");
  h += "<p><button type='button' class='k_btn' onclick='abeillesOuvrirDepuisCarnet()'>Jouer : qui visite quelle fleur ?</button></p></div>";
  return h;
}
function abeillesEcouter() { ab_sauf(() => { const el = document.getElementById("ab_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "abeilles" }); }); }
function abeillesOuvrirDepuisCarnet() {
  ab_sauf(() => fermerCarnet());
  setTimeout(() => { if (ab_enJeu()) ab_jeu(true); }, 0);
}
function abeillesEssais() {
  const d = ab_donnees();
  return { pret: AB.pret, pre: AB.pre, rucher: AB.rucher, panneau: AB.panneau, obstacles: AB.obs.length, donnees: d, fenetre: AB.fenetre, fuite: AB.fuite > AB.t,
    sites: AB.sites.map(s => s.id), slots: Object.keys(AB.slots).map(k => { const s = AB.slots[k]; return { cle: k, id: s.id, actif: s.actif, vis: !!(s.g && s.g.visible), x: s.x, y: s.y, z: s.z }; }),
    forcer: (o) => { AB.f = o || null; AB.dernier = 9; }, observer: ab_observer, expliquer: ab_expliquer, jeu: ab_jeu, repondre: ab_repondre, rucherParler: ab_rucher, ouvrir: ab_ouvrir, objets: AB.groupe ? AB.groupe.children.length : 0 };
}

window.construireAbeilles = construireAbeilles; window.majAbeilles = majAbeilles; window.abeillesProche = abeillesProche; window.ouvrirAbeilles = ouvrirAbeilles;
window.abeillesHtml = abeillesHtml; window.abeillesEcouter = abeillesEcouter; window.abeillesOuvrirDepuisCarnet = abeillesOuvrirDepuisCarnet;
window.abeillesComplet = abeillesComplet; window.abeillesEssais = abeillesEssais; window.abeillesRetirerObstacles = ab_retirerObstacles;
})();
