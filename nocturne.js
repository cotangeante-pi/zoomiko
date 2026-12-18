// nocturne.js : LA BALADE DU SOIR (A-FAIRE, Codeur 130).
// Au crépuscule et la nuit (de 18 h à 5 h 30 du jeu), près du village du pré, un départ de balade (panneau, lampe rouge) avec Noa, une personne du village qui
// accompagne : on ne part JAMAIS seul la nuit. Un petit sentier balisé de 5 bornes ; à chaque borne on écoute et on observe un vrai animal de la nuit, selon la
// saison : hérisson (pas en plein hiver : il hiberne), chouette hulotte (on l'entend surtout), chauve-souris qui chasse les insectes (pas en hiver), ver luisant
// (début d'été seulement), renard au loin (on ne s'approche pas). Approche lente : si on court, les animaux se cachent un instant. Fiche vraie + « Le savais-tu ? ».
// La lampe est ROUGE : elle dérange moins les animaux et elle garde la vue de nuit. Petite épreuve « écoute » (reconnaître 3 bruits doux de la nuit), onglet « Nuit »
// du carnet, petite récompense, trophée « Balade de nuit » après la balade complète dans 2 saisons différentes.
// Rien d'effrayant : ciel et lumière restent lisibles, pas de cri soudain, pas d'yeux qui brillent. Sons synthétisés par sons.js (aucun fichier).
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, parents.js, decouverte.js)
//   construireNocturne(scene, monde) ; majNocturne(dt, t, joueurPos) ; nocturneProche(p) -> null ou { texte, faire } ; ouvrirNocturne()
//   nocturneHtml() / nocturneEcouter() : onglet « Nuit » du carnet ; nocturneComplet(partie) : trophée ; nocturneRetirerObstacles() ; nocturneEssais()
// DONNÉES : partie.nocturne = { v, vues: { herisson, chouette, chauve, ver, renard, regles : 1 }, cours: { actif, s (saison), fait: { id : 1 } }, finies: { saison : 1 }, nb (balades),
//   nuits: { numéro de nuit : 1 } (récompenses du jour), ecoute: { n, parfait, nuit }, rencontre, bravo }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_ANIMAL = 5, PIECES_BALADE = 25, PIECES_REPETE = 10, PIECES_ECOUTE = 10, NB_TROPHEE = 2;
const SAISONS = ["printemps", "été", "automne", "hiver"];
const SECURITE = "La nuit, on ne sort jamais sans adulte, on reste sur le sentier, on ne braque pas la lampe sur les yeux des animaux, on ne touche à rien et on n'emporte rien.";

// ---------- les 5 animaux (un par borne) ----------
const ANIMAUX = [
  { id: "herisson", nom: "Le hérisson", icone: "🦔", dispo: (s) => s !== "hiver",
    absent: "En plein hiver, le hérisson dort dans un nid de feuilles, bien caché : on dit qu'il hiberne. Rien à voir ici ce soir, et c'est très bien : on le laisse dormir jusqu'au printemps.",
    scene: "Dans les feuilles, au pied de la haie, un petit hérisson fouille la terre. Tu entends de petits froissements. Tu restes à distance et tu ne le touches pas.",
    texte: "Le hérisson sort le soir et la nuit pour chercher sa nourriture : des escargots, des limaces, des vers et des insectes. Il vit dans les haies, les jardins et les tas de feuilles. Il marche en reniflant et en faisant de petits bruits dans les feuilles. S'il a peur, il se roule en boule et ses piquants le protègent. En hiver, il dort dans un nid de feuilles : il hiberne. On le regarde de loin, on ne le touche pas et on ne lui donne ni lait ni pain : ce n'est pas bon pour lui.",
    savais: "Pendant une nuit, un hérisson peut marcher plus d'un kilomètre pour trouver à manger." },
  { id: "chouette", nom: "La chouette hulotte", icone: "🦉", dispo: () => true, son: "hulotte",
    absent: "",
    scene: "Là-haut, dans un grand arbre, une chouette hulotte chante, tout doux : « hou, hou-hou-hououou ». On l'entend bien mieux qu'on ne la voit. Reste immobile et écoute.",
    texte: "La chouette hulotte vit dans les bois, les parcs et les vieux arbres. Elle dort le jour, cachée dans un arbre creux ou le long d'un tronc, et chasse la nuit : des souris, des campagnols et parfois des insectes. Ses plumes sont très douces, alors elle vole presque sans bruit. Elle voit bien quand il fait presque noir et elle entend très bien. Son chant, c'est sa façon de dire « ce coin est à moi ». On l'entend surtout, bien plus qu'on ne la voit.",
    savais: "Une chouette peut tourner la tête sur environ les trois quarts d'un tour, sans bouger le corps." },
  { id: "chauve", nom: "La chauve-souris", icone: "🦇", dispo: (s) => s !== "hiver",
    absent: "En hiver, il n'y a presque plus d'insectes à manger. Les chauves-souris hibernent dans des abris calmes et frais (grottes, caves, greniers) : on ne les dérange surtout pas.",
    scene: "Au-dessus de la haie, de petites ombres vont et viennent en zigzag : des chauves-souris pipistrelles chassent les insectes. Elles font de tout petits cris que tu n'entends pas.",
    texte: "La chauve-souris est un mammifère qui sait voler : ses ailes sont de la peau tendue entre de longs doigts. La nuit, la petite pipistrelle chasse des moustiques et d'autres petits insectes : elle en mange des centaines chaque nuit. Pour se repérer, elle fait de tout petits cris, trop aigus pour nos oreilles, et elle écoute leur écho. Le jour, elle dort la tête en bas dans un grenier, une grotte ou un arbre creux. Elle est protégée : on la regarde de loin et on ne la touche pas.",
    savais: "Une pipistrelle pèse environ 5 grammes, comme une cuillère à café de sucre." },
  { id: "ver", nom: "Le ver luisant", icone: "✨", dispo: (s, j) => s === "été" && j <= 3,
    absent: "On voit les vers luisants surtout au début de l'été (en juin et en juillet, dans la vraie vie). Reviens au début de l'été du jeu, un soir doux, avec un adulte.",
    scene: "Dans l'herbe, au bord du sentier, de petites lumières vert pâle brillent, bien tranquilles. Ce sont des vers luisants. On les regarde sans les toucher et on n'en prend aucun.",
    texte: "Le ver luisant n'est pas un ver : c'est un petit insecte, un coléoptère. La lumière vient surtout de la femelle, qui n'a pas d'ailes et reste dans l'herbe. Elle s'allume pour dire au mâle, qui vole, « je suis ici ». C'est une lumière douce, verte, qui ne chauffe presque pas. On les voit surtout au début de l'été, dans les herbes hautes et au bord des chemins. Sa larve mange des escargots. On les regarde sans les toucher et on ne les emporte pas.",
    savais: "La lumière du ver luisant est une « lumière froide » : elle brille presque sans produire de chaleur." },
  { id: "renard", nom: "Le renard roux", icone: "🦊", dispo: () => true,
    absent: "",
    scene: "Très loin, près de la lisière, une petite silhouette rousse s'est arrêtée pour écouter : un renard. On le regarde de loin, sans bouger, et on ne s'approche pas.",
    texte: "Le renard roux vit dans les bois, les champs et même près des villages. Il sort surtout au crépuscule et la nuit. Il mange des souris, des campagnols, des insectes, des vers, des fruits. Il entend très bien : il peut repérer une souris qui bouge sous l'herbe ou sous la neige. Sa queue touffue lui sert de couverture quand il dort et l'aide à garder l'équilibre. Il se repose dans un terrier. Un animal sauvage, même calme, on le regarde de loin : on ne s'approche pas, on ne le nourrit pas.",
    savais: "Le renard roux est plus petit qu'on ne le croit : un chien de taille moyenne est souvent plus lourd que lui." },
];
const A_ID = ANIMAUX.map(a => a.id);

// ---------- les pages de Noa ----------
const PAGES = [
  { t: "On part toujours avec un adulte", s: "Bonsoir, je m'appelle Noa, je suis du village. La nuit, on ne sort jamais sans adulte : c'est la règle. Je marche à côté de toi pendant toute la balade. Dans la vraie vie, c'est un adulte de ta famille qui t'accompagne, et il sait où vous allez." },
  { t: "Pourquoi une lampe rouge ?", s: "Regarde ma lampe : sa lumière est rouge. Pour deux bonnes raisons. Un : beaucoup d'animaux de la nuit sont moins dérangés par la lumière rouge que par la lumière blanche. Deux : nos yeux ont besoin de longtemps, environ une demi-heure, pour s'habituer à l'obscurité. Une lumière blanche forte leur fait perdre cette « vue de nuit » d'un coup, la lumière rouge beaucoup moins. On dirige la lampe vers le sol, jamais vers les yeux d'un animal, ni vers ceux de quelqu'un." },
  { t: "On reste sur le sentier", s: "Le sentier a 5 bornes numérotées. On marche doucement, sans courir, en parlant bas : si on court, les animaux se cachent un instant. On reste sur le sentier : on ne marche pas dans l'herbe haute ni dans les haies, qui sont des maisons pour les animaux. À chaque borne, on écoute d'abord, puis on regarde." },
  { t: "On regarde sans toucher", s: "On ne touche à aucun animal, même un hérisson qui a l'air calme : il pourrait avoir peur, ou être malade. On ne donne rien à manger, on n'emporte rien (pas même un ver luisant) et on ne fait pas de bruit soudain. Une fois la balade finie, on rentre au village. C'est parti, tout doucement !" },
];

// ---------- l'épreuve « écoute » ----------
const BRUITS = [
  { id: "chouette", effet: "hulotte", nom: "Une chouette hulotte qui chante", indice: "Un chant grave et doux, « hou, hou-hou-hououou », qui vient d'un grand arbre.", expl: "C'est la chouette hulotte ! Elle chante surtout la nuit pour dire « ce coin est à moi »." },
  { id: "grillon", effet: "nuit-grillon", nom: "Un grillon qui chante", indice: "De tout petits « cri-cri » très aigus, répétés par petits groupes, dans l'herbe.", expl: "C'est un grillon : le mâle frotte ses ailes l'une contre l'autre pour chanter, les soirs doux.", pasHiver: true },
  { id: "feuilles", effet: "nuit-feuilles", nom: "Des feuilles qui bruissent : un petit animal passe", indice: "De petits froissements sur le sol, par petits coups, près d'une haie.", expl: "Dans les feuilles, un petit animal fouille, par exemple un hérisson qui cherche des escargots et des vers. On l'entend souvent avant de le voir." },
  { id: "ruisseau", effet: "nuit-ruisseau", nom: "Un petit ruisseau qui coule", indice: "Un clapotis doux et régulier, qui ne s'arrête pas.", expl: "C'est de l'eau qui coule. La nuit, on l'entend plus loin que le jour, parce qu'il y a moins d'autres bruits." },
  { id: "vent", effet: "nuit-vent", nom: "Le vent dans les feuilles des arbres", indice: "Un souffle long qui monte et redescend, sans chant ni cri.", expl: "C'est juste le vent dans les feuilles : un bruit très simple, qui n'a rien d'inquiétant." },
];

// ---------- petits outils ----------
function nc_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function nc_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function nc_msg(t, ms) { nc_sauf(() => messageTemporaire(t, ms || 4000)); }
function nc_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function nc_sol(x, z) { try { return monde.hauteurSol(x, z); } catch (e) { return 0; } }
function nc_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function nc_fus(g) { nc_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function nc_jour() { const a = nc_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function nc_heure() { const a = nc_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function nc_saison() { const a = nc_amb(); return (a && nc_sauf(() => a.saisonNom())) || "printemps"; }
function nc_jourSaison() { return ((nc_jour() % 28) + 28) % 28 % 7; }
function nc_nuit() { const h = nc_heure(); return h >= 18 || h < 5.5; }
function nc_numeroNuit() { return nc_heure() >= 12 ? nc_jour() : nc_jour() - 1; }
function nc_meteo() { const a = nc_amb(); return a ? nc_sauf(() => (NC.pos ? a.meteoA(NC.pos.x, NC.pos.z) : a.meteoActuelle())) || "beau" : "beau"; }
function nc_dispo(i) { return ANIMAUX[i].dispo(nc_saison(), nc_jourSaison()); }
function nc_melanger(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }

function nc_donnees() {
  const p = nc_partie(); if (!p) return null;
  let d = p.nocturne;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.nocturne = {};
  d.v = 1;
  const obj = (o) => (o && typeof o === "object" && !Array.isArray(o)) ? o : {};
  d.vues = obj(d.vues);
  for (const k of Object.keys(d.vues)) if ((A_ID.indexOf(k) < 0 && k !== "regles") || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.cours = obj(d.cours);
  d.cours.actif = d.cours.actif ? 1 : 0;
  if (SAISONS.indexOf(d.cours.s) < 0) d.cours.s = "printemps";
  d.cours.fait = obj(d.cours.fait);
  for (const k of Object.keys(d.cours.fait)) if (A_ID.indexOf(k) < 0 || !d.cours.fait[k]) delete d.cours.fait[k]; else d.cours.fait[k] = 1;
  d.finies = obj(d.finies);
  for (const k of Object.keys(d.finies)) if (SAISONS.indexOf(k) < 0 || !d.finies[k]) delete d.finies[k]; else d.finies[k] = 1;
  d.nuits = obj(d.nuits);
  for (const k of Object.keys(d.nuits)) if (!isFinite(+k)) delete d.nuits[k];
  const ks = Object.keys(d.nuits).map(Number).sort((a, b) => a - b); for (const k of ks.slice(0, -10)) delete d.nuits[k];
  d.ecoute = obj(d.ecoute); d.ecoute.n = entier(d.ecoute.n, 0, 99999); d.ecoute.parfait = entier(d.ecoute.parfait, 0, 99999); d.ecoute.nuit = isFinite(d.ecoute.nuit) ? Math.floor(d.ecoute.nuit) : -99;
  d.nb = entier(d.nb, 0, 99999); d.rencontre = d.rencontre ? 1 : 0; d.bravo = d.bravo ? 1 : 0;
  return d;
}
function nocturneComplet(p) { try { return !!p && !!p.nocturne && p.nocturne.finies && Object.keys(p.nocturne.finies).filter(k => SAISONS.indexOf(k) >= 0 && p.nocturne.finies[k]).length >= NB_TROPHEE; } catch (e) { return false; } }
function nc_nbVues(d) { return d ? A_ID.filter(k => d.vues[k]).length : 0; }
function nc_donner(n) { const p = nc_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; nc_sauf(() => majEquipe()); nc_sauf(() => sonEffet("piece")); } }
function nc_trophee() {
  let tro = ""; const p = nc_partie();
  nc_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function nc_actif() { const d = nc_donnees(); return !!(d && d.cours.actif); }

// ---------- état, géométries, matériaux ----------
const NC = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, pos: null, bornes: [], renard: null, noaPos: null, noa: null, obs: [], etiq: [], fenetre: false,
  horloge: 0, dernier: 9, agite: [0, 0, 0, 0, 0], msgCourse: -99, sonProchain: [0, 0, 0, 0, 0], bal: [], balise: null, lampe: null, hud: null, hudTexte: "", fuite: { t: -99, dx: 0, dz: 0, cache: false },
  anim: {}, lueurs: [], haut: false, stFixe: null, noaMarche: false, dernierVers: 0 };
const MA = {}, GE = {};
function nc_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function nc_geo(k, f) { return GE[k] || (GE[k] = f()); }
function nc_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function nc_boite(w, h, d, c, x, y, z) { return nc_mesh(nc_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), nc_mat(c), x, y, z); }
function nc_cyl(rh, rb, h, c, x, y, z, seg) { return nc_mesh(nc_geo("c" + rh + "," + rb + "," + h + "," + (seg || 8), () => new THREE.CylinderGeometry(rh, rb, h, seg || 8)), nc_mat(c), x, y, z); }
function nc_ell(rx, ry, rz, c, x, y, z) { const o = nc_mesh(nc_geo("s", () => new THREE.SphereGeometry(1, 10, 8)), nc_mat(c), x, y, z); o.scale.set(rx, ry, rz); return o; }
function nc_cone(r, h, c, x, y, z, rx, ry, rz) { const o = nc_mesh(nc_geo("k" + r + "," + h, () => new THREE.ConeGeometry(r, h, 6)), nc_mat(c), x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; }
let TEX_LUEUR = null;
function nc_texLueur() {
  if (TEX_LUEUR) return TEX_LUEUR;
  const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (TEX_LUEUR = new THREE.CanvasTexture(c));
}
function nc_lueur(couleur, taille, op) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nc_texLueur(), color: couleur, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.set(taille, taille, 1); return s;
}
function nc_etiquette(texte, w, fond) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64; const g = c.getContext("2d");
  g.fillStyle = fond || "rgba(245,238,214,.96)"; g.fillRect(0, 0, 320, 64); g.strokeStyle = "#8a4a3a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#2a1a14"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.2, (w || 2.2) * 0.2, 1); NC.etiq.push(spr); return spr;
}
function nc_numero(n) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d");
  g.fillStyle = "rgba(245,238,214,.97)"; g.beginPath(); g.arc(32, 32, 29, 0, 6.283); g.fill(); g.lineWidth = 5; g.strokeStyle = "#a8402e"; g.stroke();
  g.fillStyle = "#2a1a14"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 32, 35);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(0.55, 0.55, 1); NC.etiq.push(spr); return spr;
}
const NC_V = new THREE.Vector3();
function nc_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of NC.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(NC_V);
    const dd = camera.position.distanceTo(NC_V);
    s.material.opacity = dd < 3 ? 0.35 : dd < 6 ? 0.35 + 0.65 * (dd - 3) / 3 : 1;
  }
}

// ---------- placement : départ près du village du pré, 5 bornes sur un sentier doux, renard au loin ----------
function nc_libre(x, z, r) {
  const m = NC.monde;
  if (Math.abs(x) > m.taille - 10 || Math.abs(z) > m.taille - 10) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = nc_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(nc_sol(x + dx, z + dz) - h0) > 0.45) return false;
  return true;
}
function nc_autres() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  nc_sauf(() => ajoute(potagerEssais().pos)); nc_sauf(() => ajoute(pepiniereEssais().table));
  nc_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  nc_sauf(() => ajoute(fetesEssais().spot)); nc_sauf(() => ajoute(feucampEssais().pos)); nc_sauf(() => ajoute(etatRefuge().centre));
  nc_sauf(() => ajoute(fermeEssais().pos)); nc_sauf(() => ajoute(meteoEssais().pos));
  nc_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  return L;
}
function nc_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const autres = nc_autres();
  const loin = (x, z, e) => autres.every(q => Math.hypot(q.x - x, q.z - z) >= e);
  for (const [r0, r1, ecart] of [[34, 66, 14], [24, 96, 9]]) {
    for (let r = r0; r <= r1; r += 3) for (let k = 0; k < 20; k++) {
      const a = (k / 20) * 6.283 + r * 0.53 + 2.2, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (!loin(x, z, ecart) || !nc_libre(x, z, 3)) continue;
      for (let j = 0; j < 14; j++) {
        let ang = (j / 14) * 6.283 + k, cx = x, cz = z, ok = true; const bs = [];
        for (let i = 0; i < 5 && ok; i++) {
          ang += (i % 2 ? -0.3 : 0.3);
          const mx = cx + Math.cos(ang) * 5, mz = cz + Math.sin(ang) * 5;
          cx += Math.cos(ang) * 10; cz += Math.sin(ang) * 10;
          if (!nc_libre(mx, mz, 0.7) || !nc_libre(cx, cz, 1.3) || !loin(cx, cz, 8)) ok = false; else bs.push({ x: cx, z: cz });
        }
        if (ok) return { pos: { x, z }, bornes: bs };
      }
    }
  }
  const x = vil.x - 20, z = vil.z + 24; const bs = []; for (let i = 1; i <= 5; i++) bs.push({ x: x + 9 * i, z: z + (i % 2 ? 3 : -3) });
  return { pos: { x, z }, bornes: bs };
}
// un point à « dist » mètres de la borne i, côté « cote » (+1 ou -1) du sentier
function nc_cote(i, cote, dist) {
  const b = NC.bornes[i], q = i > 0 ? NC.bornes[i - 1] : NC.pos;
  let tx = b.x - q.x, tz = b.z - q.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
  return { x: b.x - tz * cote * dist, z: b.z + tx * cote * dist, tx, tz };
}
function nc_pointLibre(i, dist, r, prefere) {
  for (const c of [prefere, -prefere]) { const p = nc_cote(i, c, dist); if (nc_libre(p.x, p.z, r)) return p; }
  return nc_cote(i, prefere, dist);
}

// ---------- les animaux (modèles simples, sans yeux brillants) ----------
function nc_herisson() {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c);
  c.add(nc_ell(0.26, 0.17, 0.2, 0x5e4630, 0, 0.18, 0));
  c.add(nc_ell(0.11, 0.08, 0.09, 0xd9b88a, 0.26, 0.13, 0)); c.add(nc_cone(0.045, 0.12, 0x3a2a20, 0.37, 0.12, 0, 0, 0, -Math.PI / 2));
  for (const s of [-1, 1]) c.add(nc_ell(0.02, 0.02, 0.02, 0x14100c, 0.3, 0.18, s * 0.055));
  for (let i = 0; i < 12; i++) c.add(nc_cone(0.04, 0.14, 0x8a7254, -0.2 + (i % 6) * 0.08, 0.3, (i < 6 ? -1 : 1) * 0.07, 0, 0, 0.35 - (i % 6) * 0.12));
  for (const s of [-1, 1]) { c.add(nc_boite(0.05, 0.06, 0.04, 0xd9b88a, 0.12, 0.03, s * 0.1)); c.add(nc_boite(0.05, 0.06, 0.04, 0xd9b88a, -0.12, 0.03, s * 0.1)); }
  nc_fus(c); return g;
}
function nc_chouette() {
  const g = new THREE.Group();
  g.add(nc_cyl(0.13, 0.2, 3.3, 0x5a4630, 0, 1.65, 0, 7));                      // vieux tronc
  const br = nc_cyl(0.06, 0.09, 1.7, 0x5a4630, 0.7, 3.25, 0, 6); br.rotation.z = Math.PI / 2 - 0.12; g.add(br);   // branche
  const o = new THREE.Group(); o.position.set(1.0, 3.3, 0);
  o.add(nc_ell(0.17, 0.27, 0.16, 0x8a6a46, 0, 0.27, 0)); o.add(nc_ell(0.1, 0.19, 0.04, 0xd8c8a0, 0.1, 0.25, 0));
  o.add(nc_ell(0.155, 0.14, 0.155, 0x9a7a52, 0, 0.56, 0)); o.add(nc_ell(0.07, 0.085, 0.03, 0xe6dcc0, 0.12, 0.56, -0.06)); o.add(nc_ell(0.07, 0.085, 0.03, 0xe6dcc0, 0.12, 0.56, 0.06));
  o.add(nc_ell(0.03, 0.04, 0.03, 0x1a1208, 0.145, 0.57, -0.06)); o.add(nc_ell(0.03, 0.04, 0.03, 0x1a1208, 0.145, 0.57, 0.06));
  o.add(nc_cone(0.025, 0.06, 0xc89a40, 0.16, 0.52, 0, 0, 0, -Math.PI / 2));
  o.add(nc_ell(0.05, 0.2, 0.08, 0x6e5238, -0.05, 0.27, -0.14)); o.add(nc_ell(0.05, 0.2, 0.08, 0x6e5238, -0.05, 0.27, 0.14));
  nc_fus(o); g.add(o); nc_fus(g); g.userData.oiseau = o; return g;
}
function nc_chauve() {
  const g = new THREE.Group();
  const corps = new THREE.Mesh(nc_geo("cb", () => new THREE.SphereGeometry(1, 8, 6)), new THREE.MeshBasicMaterial({ color: 0x5a4c54 })); corps.scale.set(0.05, 0.04, 0.09); g.add(corps);
  const gAile = nc_geo("aile", () => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.05, 0, 0, -0.06, 0.34, 0.0, -0.02, 0.17, 0, 0.1], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); return q; });
  const mA = nc_geo("aileM", () => new THREE.MeshBasicMaterial({ color: 0x7a6a74, side: THREE.DoubleSide }));
  const a1 = new THREE.Mesh(gAile, mA), a2 = new THREE.Mesh(gAile, mA); a2.scale.x = -1; g.add(a1); g.add(a2);
  g.userData.ailes = [a1, a2]; return g;
}
function nc_renard() {
  const g = new THREE.Group();
  g.add(nc_ell(0.42, 0.19, 0.17, 0xc8651e, 0, 0.42, 0)); g.add(nc_ell(0.16, 0.14, 0.13, 0xf0e6d6, 0.28, 0.4, 0));
  g.add(nc_ell(0.14, 0.12, 0.12, 0xc8651e, 0.52, 0.62, 0)); g.add(nc_cone(0.05, 0.16, 0xf0e6d6, 0.66, 0.58, 0, 0, 0, -Math.PI / 2)); g.add(nc_ell(0.022, 0.022, 0.022, 0x14100c, 0.74, 0.58, 0));
  for (const s of [-1, 1]) { g.add(nc_cone(0.045, 0.14, 0x2a1a10, 0.46, 0.76, s * 0.07, 0, 0, 0)); g.add(nc_ell(0.02, 0.02, 0.02, 0x14100c, 0.62, 0.65, s * 0.05)); }
  for (const dx of [-0.25, 0.28]) for (const s of [-1, 1]) g.add(nc_cyl(0.035, 0.03, 0.32, 0x2a1a14, dx, 0.16, s * 0.1, 6));
  const q = new THREE.Group(); q.position.set(-0.42, 0.4, 0); q.rotation.z = 0.5;
  q.add(nc_ell(0.34, 0.1, 0.1, 0xc8651e, -0.28, 0, 0)); q.add(nc_ell(0.09, 0.09, 0.09, 0xf0e6d6, -0.6, 0, 0));
  nc_fus(q); g.add(q); nc_fus(g); g.userData.queue = q; return g;
}

// ---------- le départ, les bornes, le sentier ----------
function nc_construire() {
  const b = NC.pos, G = NC.groupe;
  const fix = new THREE.Group();
  const y0 = nc_sol(b.x, b.z);
  // le panneau de départ : poteau, planche, petit toit, lanterne rouge accrochée
  fix.add(nc_cyl(0.07, 0.09, 2.3, 0x6a4a2c, b.x, y0 + 1.15, b.z, 7));
  fix.add(nc_boite(1.5, 0.55, 0.07, 0x7a5a38, b.x, y0 + 1.95, b.z)); fix.add(nc_boite(1.7, 0.07, 0.3, 0x4a3a2c, b.x, y0 + 2.32, b.z));
  fix.add(nc_boite(0.05, 0.5, 0.05, 0x6a4a2c, b.x + 0.9, y0 + 1.7, b.z + 0.05)); fix.add(nc_boite(0.38, 0.05, 0.05, 0x6a4a2c, b.x + 1.05, y0 + 1.92, b.z + 0.05));
  const lan = nc_mesh(nc_geo("lant", () => new THREE.BoxGeometry(0.16, 0.22, 0.16)), new THREE.MeshBasicMaterial({ color: 0xff5a44 }), b.x + 1.2, y0 + 1.76, b.z + 0.05); NC.groupe.add(lan);
  const lueur = nc_lueur(0xff4a36, 1.6, 0.5); lueur.position.set(b.x + 1.2, y0 + 1.76, b.z + 0.05); G.add(lueur); NC.lanterne = lueur;
  const et = nc_etiquette("Balade du soir", 2.2); et.position.set(b.x, y0 + 2.75, b.z); G.add(et);
  // les 5 bornes (poteau crème, chapeau brun, numéro) et les petits cailloux clairs du sentier
  NC.bornes.forEach((q, i) => {
    const y = nc_sol(q.x, q.z);
    fix.add(nc_boite(0.22, 1.05, 0.22, 0xeadfc2, q.x, y + 0.52, q.z)); fix.add(nc_boite(0.3, 0.07, 0.3, 0x8a5a2b, q.x, y + 1.08, q.z));
    const n = nc_numero(i + 1); n.position.set(q.x, y + 1.55, q.z); G.add(n);
  });
  const pts = [b].concat(NC.bornes);
  for (let s = 0; s < pts.length - 1; s++) {
    const A = pts[s], B = pts[s + 1], L = Math.hypot(B.x - A.x, B.z - A.z), n = Math.floor(L / 2.2);
    for (let k = 1; k < n; k++) { const f = k / n, x = A.x + (B.x - A.x) * f, z = A.z + (B.z - A.z) * f; fix.add(nc_cyl(0.13, 0.15, 0.05, 0xd8d0b8, x, nc_sol(x, z) + 0.03, z, 6)); }
  }
  nc_fus(fix); G.add(fix);
  // la balise douce de la prochaine borne (rouge orangé, pulse doucement) et la lampe rouge posée au sol devant le joueur
  NC.balise = nc_lueur(0xff6a4a, 1.5, 0); NC.balise.visible = false; G.add(NC.balise);
  const disque = new THREE.Mesh(nc_geo("disque", () => { const q = new THREE.CircleGeometry(1.5, 20); q.rotateX(-Math.PI / 2); return q; }), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  disque.visible = false; disque.renderOrder = 2; G.add(disque); NC.lampe = disque;
  // Noa : tenue verte, une petite lampe rouge à la main
  nc_sauf(() => {
    const v = creerPersonnage({ peau: 0xd9a066, coiffure: "courte", cheveux: 0x3a2a20, tenue: 0x2f6a58, bas: "pantalon", basCouleur: 0x2a3a4a });
    const lp = nc_mesh(nc_geo("lp", () => new THREE.BoxGeometry(0.1, 0.14, 0.1)), new THREE.MeshBasicMaterial({ color: 0xff5a44 }), 0.34, 0.72, 0.14); v.add(lp);
    const gl = nc_lueur(0xff4a36, 0.9, 0.55); gl.position.set(0.34, 0.72, 0.14); v.add(gl);
    v.userData.villageois = "Noa"; G.add(v); NC.noa = v;
    NC.noaPos = { x: b.x - 1.9, z: b.z + 1.5 }; v.position.set(NC.noaPos.x, nc_sol(NC.noaPos.x, NC.noaPos.z), NC.noaPos.z);
    v.rotation.y = Math.atan2(b.x - NC.noaPos.x, b.z - NC.noaPos.z);
  });
  // obstacles : le poteau et Noa (références gardées pour pouvoir les retirer)
  const L = NC.monde.obstacles;
  nc_sauf(() => { const n = L.length; NC.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 0.5 }]); NC.obs.push(L[n]); });
  nc_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  // les animaux : hérisson (borne 1), chouette (borne 2), chauves-souris (borne 3), vers luisants (borne 4), renard au loin (borne 5)
  const A = NC.anim;
  { const p = nc_pointLibre(0, 4.2, 0.5, 1); const h = nc_herisson(); h.userData.fusionNon = true; h.visible = false; G.add(h); A.herisson = { g: h, cx: p.x, cz: p.z, ang: 0 }; }
  { const p = nc_pointLibre(1, 7.5, 0.6, -1); const c = nc_chouette(); c.visible = false; c.position.set(p.x, nc_sol(p.x, p.z), p.z); c.rotation.y = Math.atan2(-(NC.bornes[1].z - p.z), NC.bornes[1].x - p.x); G.add(c); A.chouette = { g: c, x: p.x, z: p.z }; }
  { const p = nc_cote(2, 1, 3); const ch = []; for (let k = 0; k < 2; k++) { const c = nc_chauve(); c.visible = false; G.add(c); ch.push(c); } A.chauve = { l: ch, cx: p.x, cz: p.z, y: nc_sol(p.x, p.z) + 3.4 }; }
  { const p = nc_cote(3, 1, 2.6), tx = p.tx, tz = p.tz; const ls = [];
    [[0, 0, 1], [1.2, 0.9, 0.8], [-1.1, 0.5, 0.9], [0.5, -1.0, 0.7]].forEach(([a, c, e]) => { const x = p.x + tx * a - tz * c * 0.3, z = p.z + tz * a + tx * c * 0.3; const s = nc_lueur(0xcdf56a, 0.3 * e + 0.15, 0.7); s.position.set(x, nc_sol(x, z) + 0.12, z); s.visible = false; G.add(s); ls.push(s); });
    A.ver = { l: ls }; }
  { let p = null; for (const d of [30, 26, 22, 18]) for (const c of [1, -1]) { const q = nc_cote(4, c, d); if (!p && nc_libre(q.x, q.z, 0.5)) p = q; }
    if (!p) p = nc_cote(4, 1, 20);
    const f = nc_renard(); f.visible = false; G.add(f);
    f.position.set(p.x, nc_sol(p.x, p.z), p.z); f.rotation.y = Math.atan2(-(NC.bornes[4].z - p.z), NC.bornes[4].x - p.x);
    A.renard = { g: f, x: p.x, z: p.z, ry: f.rotation.y, glisse: 0 }; NC.renard = { x: p.x, z: p.z }; }
}
function nc_retirerObstacles() {
  if (!NC.monde) return;
  NC.obs.forEach(o => { const L = NC.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  NC.obs = [];
  nc_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- fenêtres (style nocturne : fond bleu nuit, texte clair, boutons de 48 px) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function nc_css() {
  if (document.getElementById("nc_css")) return;
  const s = document.createElement("style"); s.id = "nc_css";
  s.textContent =
    "#nc_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,10,26,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#nc_boite{background:#1f2b4d;color:#f6f1e2;border-radius:16px;border:6px solid #6a78c8;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    "#nc_boite h2{margin:0 0 8px;text-align:center}.nc_p{margin:6px 0;line-height:1.45}.nc_dom{background:#2c3a66;border-left:6px solid #d9604a;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".nc_sv{background:#27344f;border-left:6px solid #e6c85a;border-radius:8px;padding:8px 10px;margin:8px 0}.nc_big{font-size:2.6em;text-align:center;margin:0}" +
    ".nc_s{font-size:.88em;opacity:.88;margin-top:2px}.nc_ok{color:#9be28f;font-weight:700}.nc_no{color:#ffc0b0;font-weight:700}" +
    ".nc_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".nc_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#c8d2f4;color:#14204a}" +
    ".nc_b.nc_v{background:#e8735a;color:#1a0a06}.nc_b.nc_g{background:#7a86a8;color:#0c1230}.nc_b[disabled]{opacity:.5;cursor:default}.nc_b:focus{outline:3px solid #ffd84a}" +
    ".nc_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.nc_pt i{width:12px;height:12px;border-radius:50%;background:#4a5686}.nc_pt i.on{background:#e8735a}" +
    ".nc_l{display:flex;gap:10px;align-items:center;border-bottom:1px dashed #5a6696;padding:8px 0}.nc_l>div{flex:1;min-width:0}.nc_i{font-size:2em;flex:none;width:52px;text-align:center}" +
    "#nc_hud{position:fixed;left:50%;top:max(104px,calc(14% + 58px));transform:translateX(-50%);z-index:27;max-width:min(430px,calc(100% - 32px));background:rgba(20,28,56,.88);color:#f6efe0;border:2px solid #d9604a;border-radius:14px;padding:6px 12px;font:600 14px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;pointer-events:none;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.35)}" +
    "#nc_hud small{display:block;font-weight:500;opacity:.85}" +
    "@media (max-width:560px){#nc_boite{padding:12px}#nc_hud{top:max(112px,calc(14% + 58px));font-size:13px;max-width:calc(100% - 186px);left:8px;transform:none;text-align:left}}" +
    "@media (pointer:coarse) and (min-width:561px) and (max-height:520px){#nc_hud{top:auto;bottom:70px;left:176px;transform:none;max-width:calc(100% - 420px);font-size:13px}}";
  document.head.appendChild(s);
}
function nc_touchesJeu() { try { return touches; } catch (e) { return {}; } }
function nc_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; NC.fenetre = false;
  nc_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function nc_fenetre(titre, html, boutons, texteVoix, touchesF) {
  nc_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  nc_sauf(() => { for (const k in nc_touchesJeu()) nc_touchesJeu()[k] = false; });
  NC.fenetre = true;
  fond = document.createElement("div"); fond.id = "nc_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "nc_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "nc_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "nc_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "nc_b nc_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "nocturne" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "nc_b nc_g"; fer.id = "nc_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", nc_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); nc_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- la balade : départ, bornes, fin ----------
function nc_prochaine() {   // indice de la prochaine borne à visiter (animal disponible pas encore vu pendant cette balade), ou -1
  const d = nc_donnees(); if (!d) return -1;
  for (let i = 0; i < 5; i++) if (!d.cours.fait[A_ID[i]]) return i;
  return -1;
}
function nc_nbFaits() { const d = nc_donnees(); return d ? A_ID.filter(k => d.cours.fait[k]).length : 0; }
function nc_nbDispo() { let n = 0; for (let i = 0; i < 5; i++) if (nc_dispo(i)) n++; return n; }
function nc_vuesDispo() { const d = nc_donnees(); let n = 0; for (let i = 0; i < 5; i++) if (nc_dispo(i) && d.cours.fait[A_ID[i]]) n++; return n; }
function nc_peutPartir() {
  if (!nc_nuit()) return "La balade du soir commence quand le jour baisse, à partir de 18 h. Reviens ce soir !";
  const m = nc_meteo();
  if (m === "orage") return "Il y a de l'orage : pas de balade ce soir. On reste au chaud et à l'abri, et on partira quand ce sera fini.";
  return "";
}
function nc_demarrer() {
  const d = nc_donnees(); if (!d) return;
  const raison = nc_peutPartir();
  if (raison) { nc_ouvrirNoa(); return; }
  d.cours.actif = 1; d.cours.s = nc_saison(); d.cours.fait = {}; d.rencontre = 1;
  for (let i = 0; i < 5; i++) NC.agite[i] = 0;
  nc_sauf(() => sonEffet("menu")); nc_sauf(() => sauver());
  nc_fermer();
  nc_msg("Noa allume la lampe rouge. Direction la borne 1, doucement !", 5000);
}
function nc_arreter(texte) {
  const d = nc_donnees(); if (!d) return;
  d.cours.actif = 0; d.cours.fait = {};
  nc_sauf(() => sauver());
  if (texte) nc_msg(texte, 5500);
}
function nc_ouvrirNoa(message) {
  const d = nc_donnees(); if (!d) return;
  d.rencontre = 1;
  const raison = nc_peutPartir(), actif = !!d.cours.actif;
  let h = "";
  if (message) h += "<p class='nc_p nc_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='nc_big' aria-hidden='true'>🌙</p>";
  h += "<p class='nc_p'>" + (nc_nuit() ? "Il est " + Math.floor(nc_heure()) + " h : le soir est doux. Noa, une personne du village, t'accompagne avec sa lampe rouge." : "Le panneau dit : « Balade du soir, avec Noa, à partir de 18 h. »") + "</p>";
  if (raison) h += "<p class='nc_p nc_dom'>" + esc(raison) + "</p>";
  const n = nc_nbDispo();
  h += "<div class='nc_dom'><b>Ce soir (" + esc(nc_saison()) + ") : " + n + " animaux possibles sur 5</b><div class='nc_s'>" + ANIMAUX.map((a, i) => (nc_dispo(i) ? a.icone : "💤") + " " + a.nom.replace(/^L[ea] /, "")).join(" · ") + "</div></div>";
  if (actif) h += "<p class='nc_p'>Balade en cours : " + nc_vuesDispo() + " sur " + n + " animaux.</p>";
  h += "<p class='nc_p nc_s'>" + esc(SECURITE) + "</p>";
  const b = [];
  if (!actif) b.push({ t: "Partir en balade", cl: "nc_v", off: !!raison, f: () => { if (d.vues.regles) nc_demarrer(); else nc_regles(0, true); } });
  else b.push({ t: "Finir la balade pour ce soir", cl: "nc_g", f: () => { nc_arreter("On rentre doucement. Merci d'avoir été si calme !"); nc_fermer(); } });
  b.push({ t: "Les règles de la nuit", f: () => nc_regles(0, false) });
  b.push({ t: "Jeu d'écoute", f: () => nc_ecoute(0, []) });
  b.push({ t: "Voir mon carnet", cl: "nc_g", f: () => nc_versCarnet() });
  nc_fenetre("La balade du soir", h, b, "La balade du soir. " + (raison || "") + " Ce soir, " + n + " animaux possibles sur 5. " + SECURITE, { "1": () => { if (!actif && !raison) { if (d.vues.regles) nc_demarrer(); else nc_regles(0, true); } }, "2": () => nc_regles(0, false) });
}
function nc_regles(i, avantDepart) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1, d = nc_donnees();
  let rec = "";
  if (dernier && d && !d.vues.regles) { d.vues.regles = 1; nc_sauf(() => sauver()); }
  let h = "<div class='nc_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='nc_dom'><b>" + esc(P.t) + "</b><p class='nc_p'>" + esc(P.s) + "</p></div>";
  if (i === 1) h += "<p class='nc_big' aria-hidden='true'>🔦</p>";
  if (dernier) h += "<p class='nc_p nc_s'>" + esc(SECURITE) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "nc_g", f: () => nc_regles(i - 1, avantDepart) });
  if (!dernier) b.push({ t: "Suivant", cl: "nc_v", f: () => nc_regles(i + 1, avantDepart) });
  else if (avantDepart) b.push({ t: "Allumer la lampe rouge et partir", cl: "nc_v", off: !!nc_peutPartir(), f: () => nc_demarrer() });
  else b.push({ t: "Terminé", cl: "nc_v", f: () => nc_ouvrirNoa() });
  nc_fenetre("Noa explique : " + (i + 1) + " sur " + PAGES.length, h, b, "Noa. " + P.t + ". " + P.s + (dernier ? " " + SECURITE : "") + rec, { "1": () => (dernier ? (avantDepart ? nc_demarrer() : nc_ouvrirNoa()) : nc_regles(i + 1, avantDepart)) });
}

// la borne i : écouter puis observer
function nc_borneProche(p) {
  for (let i = 0; i < NC.bornes.length; i++) if (Math.hypot(p.x - NC.bornes[i].x, p.z - NC.bornes[i].z) < 3.4) return i;
  return -1;
}
function nc_observer(i) {
  const d = nc_donnees(); if (!d || !d.cours.actif) return;
  const A = ANIMAUX[i], id = A.id;
  if (!nc_dispo(i)) { nc_absent(i); return; }
  if (NC.horloge < NC.agite[i]) { nc_msg("Chut... l'animal s'est caché parce que tu as couru. Reste immobile.", 4000); return; }
  if (id === "renard" && NC.anim.renard && !NC.anim.renard.g.visible) { nc_msg("Le renard s'est éloigné. Attends sans bouger, il reviendra peut-être.", 4500); return; }
  const nouveau = !d.vues[id];
  let rec = "";
  if (nouveau) { d.vues[id] = 1; nc_donner(PIECES_ANIMAL); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_ANIMAL + " pièces)"; nc_sauf(() => ajouterAuJournal("Balade du soir : j'ai observé " + A.nom.toLowerCase().replace(/^l[ea] /, "") + ".")); }
  d.cours.fait[id] = 1; nc_sauf(() => sauver());
  nc_sauf(() => sonEffet("soin"));
  nc_fiche(i, rec);
}
function nc_absent(i) {
  const d = nc_donnees(), A = ANIMAUX[i];
  d.cours.fait[A.id] = 1; nc_sauf(() => sauver());
  const h = "<p class='nc_big' aria-hidden='true'>💤</p><div class='nc_dom'><b>Borne " + (i + 1) + " : " + esc(A.nom) + "</b><p class='nc_p'>" + esc(A.absent) + "</p></div>";
  const fin = nc_balaideFinie();
  nc_fenetre("Pas ce soir", h, [{ t: fin ? "Terminer la balade" : "Continuer la balade", cl: "nc_v", f: () => nc_suite() }], A.nom + ". " + A.absent, { "1": () => nc_suite() });
}
function nc_balaideFinie() { for (let i = 0; i < 5; i++) { const d = nc_donnees(); if (!d.cours.fait[A_ID[i]]) return false; } return true; }
function nc_suite() { if (nc_balaideFinie()) nc_finBalade(); else { nc_fermer(); const k = nc_prochaine(); if (k >= 0) nc_msg("Prochaine étape : la borne " + (k + 1) + ".", 3500); } }
function nc_fiche(i, rec) {
  const A = ANIMAUX[i], fin = nc_balaideFinie();
  let h = "<p class='nc_big' aria-hidden='true'>" + A.icone + "</p>";
  h += "<div class='nc_dom'><b>Borne " + (i + 1) + " : " + esc(A.nom) + "</b><p class='nc_p'>" + esc(A.scene) + "</p></div>";
  h += "<p class='nc_p'>" + esc(A.texte) + "</p><div class='nc_sv'><b>Le savais-tu ?</b> " + esc(A.savais) + "</div>";
  if (rec) h += "<p class='nc_p nc_ok' role='status'>" + esc(rec) + "</p>";
  h += "<p class='nc_p nc_s'>On regarde sans toucher, on garde la lampe vers le sol.</p>";
  const b = [];
  if (A.son) b.push({ t: "Écouter doucement", cl: "nc_g", f: () => nc_sauf(() => sonEffet(A.son)) });
  b.push({ t: fin ? "Terminer la balade" : "Continuer la balade", cl: "nc_v", f: () => nc_suite() });
  nc_fenetre(A.nom, h, b, A.nom + ". " + A.scene + " " + A.texte + " Le savais-tu ? " + A.savais + (rec ? " " + rec : ""), { "1": () => nc_suite(), "2": () => { if (A.son) nc_sauf(() => sonEffet(A.son)); } });
  if (A.son) nc_sauf(() => sonEffet(A.son));
}
function nc_finBalade() {
  const d = nc_donnees(); if (!d) return;
  const s = d.cours.s || nc_saison(), premiere = !d.finies[s], nuit = nc_numeroNuit();
  let pieces = 0;
  if (premiere) pieces = PIECES_BALADE; else if (!d.nuits[nuit]) pieces = PIECES_REPETE;
  d.finies[s] = 1; d.nuits[nuit] = 1; d.nb++;
  const nbVus = nc_vuesDispo();
  d.cours.actif = 0; d.cours.fait = {};
  if (pieces) nc_donner(pieces);
  nc_sauf(() => ajouterAuJournal("Balade du soir en " + s + " : " + nbVus + " animaux observés avec Noa."));
  nc_sauf(() => sonEffet("capture")); nc_sauf(() => sauver());
  const tro = nc_trophee();
  const nbS = Object.keys(d.finies).length;
  let h = "<p class='nc_big' aria-hidden='true'>🌙✨</p><div class='nc_dom'><b>Balade finie !</b><p class='nc_p'>Bravo : tu as marché doucement, écouté et regardé sans rien déranger. Noa te raccompagne au village. Ne le fais jamais sans adulte !</p></div>";
  h += "<p class='nc_p nc_ok' role='status'>" + (pieces ? "+" + pieces + " pièces. " : "Cette nuit, la récompense est déjà prise. ") + (premiere ? "Première balade en " + esc(s) + " ! " : "") + "Saisons de balade : " + nbS + " sur " + NB_TROPHEE + " pour le trophée." + esc(tro) + "</p>";
  nc_fenetre("Fin de la balade", h, [{ t: "Jeu d'écoute", cl: "nc_v", f: () => nc_ecoute(0, []) }, { t: "Voir mon carnet", f: () => nc_versCarnet() }], "Balade finie. Bravo, tu as marché doucement, écouté et regardé sans rien déranger. " + (pieces ? pieces + " pièces. " : "") + tro, { "1": () => nc_ecoute(0, []) });
}

// ---------- l'épreuve « écoute » : reconnaître 3 bruits doux de la nuit ----------
function nc_ecoute(k, manches, reponse) {
  if (!manches.length) {
    const hiver = nc_saison() === "hiver", pool = BRUITS.filter(b => !(hiver && b.pasHiver));
    manches = nc_melanger(pool).slice(0, 3).map(b => ({ b, choix: nc_melanger([b].concat(nc_melanger(pool.filter(x => x !== b)).slice(0, 2))), ok: null, premier: null }));
  }
  const M = manches[k], dernier = k === manches.length - 1;
  let h = "<div class='nc_pt' aria-hidden='true'>" + manches.map((x, j) => "<i class='" + (j <= k ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<p class='nc_p'>Écoute bien le bruit, puis choisis ce que c'est. Si tu n'entends rien, le son est peut-être coupé : lis l'indice.</p>";
  h += "<div class='nc_dom'><b>Indice :</b> " + esc(M.b.indice) + "</div>";
  const b = [];
  if (reponse === undefined) {
    b.push({ t: "🔊 Écouter le bruit", cl: "nc_g", f: () => nc_sauf(() => sonEffet(M.b.effet)) });
    M.choix.forEach((c, j) => b.push({ t: (j + 1) + ". " + c.nom, cl: "nc_v", f: () => nc_ecoute(k, manches, c.id) }));
  } else {
    const bon = reponse === M.b.id;
    if (M.premier === null) { M.premier = bon; }
    h += "<p class='" + (bon ? "nc_ok" : "nc_no") + "' role='status'>" + (bon ? "Bravo, c'est bien ça ! " : "Pas tout à fait, ce n'est pas grave. C'était : " + esc(M.b.nom) + ". ") + "</p><p class='nc_p'>" + esc(M.b.expl) + "</p>";
    b.push({ t: "🔊 Réécouter", cl: "nc_g", f: () => nc_sauf(() => sonEffet(M.b.effet)) });
    b.push(dernier ? { t: "Voir mon résultat", cl: "nc_v", f: () => nc_finEcoute(manches) } : { t: "Bruit suivant", cl: "nc_v", f: () => nc_ecoute(k + 1, manches) });
  }
  const voix = "Jeu d'écoute, bruit " + (k + 1) + " sur " + manches.length + ". Indice : " + M.b.indice + (reponse !== undefined ? (reponse === M.b.id ? " Bravo, c'est bien ça ! " : " Pas tout à fait. C'était : " + M.b.nom + ". ") + M.b.expl : " Choisis : " + M.choix.map(c => c.nom).join(" ; ") + ".");
  const tf = {}; if (reponse === undefined) M.choix.forEach((c, j) => { tf[String(j + 1)] = () => nc_ecoute(k, manches, c.id); }); else tf["1"] = () => (dernier ? nc_finEcoute(manches) : nc_ecoute(k + 1, manches));
  nc_fenetre("Jeu d'écoute : " + (k + 1) + " sur " + manches.length, h, b, voix, tf);
  if (reponse === undefined) setTimeout(() => nc_sauf(() => sonEffet(M.b.effet)), 250);
}
function nc_finEcoute(manches) {
  const d = nc_donnees(); if (!d) return;
  const bons = manches.filter(m => m.premier).length, nuit = nc_numeroNuit();
  d.ecoute.n++; if (bons === manches.length) d.ecoute.parfait++;
  let pieces = 0; if (d.ecoute.nuit !== nuit) { pieces = PIECES_ECOUTE; d.ecoute.nuit = nuit; nc_donner(pieces); }
  nc_sauf(() => ajouterAuJournal("Jeu d'écoute de la nuit : " + bons + " bruits sur " + manches.length + " reconnus du premier coup.")); nc_sauf(() => sauver());
  const h = "<p class='nc_big' aria-hidden='true'>👂</p><div class='nc_dom'><b>" + bons + " bruit" + (bons > 1 ? "s" : "") + " sur " + manches.length + " reconnu" + (bons > 1 ? "s" : "") + " du premier coup</b><p class='nc_p'>" + (bons === manches.length ? "Quelle belle oreille !" : "Plus on écoute, mieux on reconnaît : tu peux rejouer quand tu veux.") + "</p></div>" +
    "<p class='nc_p nc_ok' role='status'>" + (pieces ? "+" + pieces + " pièces !" : "Récompense déjà prise cette nuit.") + "</p>";
  nc_fenetre("Fin du jeu d'écoute", h, [{ t: "Rejouer", cl: "nc_v", f: () => nc_ecoute(0, []) }, { t: "Retour", cl: "nc_g", f: () => nc_ouvrirNoa() }], "Fin du jeu d'écoute. " + bons + " bruits sur " + manches.length + " reconnus du premier coup.", { "1": () => nc_ecoute(0, []) });
}
function nc_versCarnet() {
  nc_fermer(); nc_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "nocturne"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function ouvrirNocturne() { if (NC.pret && nc_partie()) nc_ouvrirNoa(); }

// ---------- l'invite « Appuie sur E » ----------
function nocturneProche(p) {
  if (!NC.pret || !p || !nc_partie() || !NC.pos) return null;
  const d = nc_donnees();
  if (d && d.cours.actif && nc_nuit()) {
    const i = nc_borneProche(p);
    if (i >= 0) return { texte: "Appuie sur E pour écouter et observer à la borne " + (i + 1), faire: () => nc_observer(i) };
  }
  const n = NC.noa && NC.noa.visible ? Math.hypot(p.x - NC.noa.position.x, p.z - NC.noa.position.z) : 999;
  if (n < 3.4) return { texte: "Appuie sur E pour parler à Noa, de la balade du soir", faire: () => nc_ouvrirNoa() };
  if (Math.hypot(p.x - NC.pos.x, p.z - NC.pos.z) < 3.4) return { texte: "Appuie sur E pour lire le panneau de la balade du soir", faire: () => nc_ouvrirNoa() };
  return null;
}

// ---------- chaque image ----------
const NC_F = new THREE.Vector3(), NC_P = new THREE.Vector3();
function nc_cap() {   // direction horizontale où regarde la caméra
  try { camera.getWorldDirection(NC_F); const l = Math.hypot(NC_F.x, NC_F.z) || 1; return { x: NC_F.x / l, z: NC_F.z / l }; } catch (e) { return { x: 0, z: 1 }; }
}
function nc_hud(texte, sous) {
  const t = texte + "|" + sous;
  if (!texte) { if (NC.hud) { NC.hud.remove(); NC.hud = null; NC.hudTexte = ""; } return; }
  nc_css();
  if (!NC.hud) { NC.hud = document.createElement("div"); NC.hud.id = "nc_hud"; NC.hud.setAttribute("role", "status"); document.body.appendChild(NC.hud); }
  if (t !== NC.hudTexte) { NC.hudTexte = t; NC.hud.innerHTML = esc(texte) + (sous ? "<small>" + esc(sous) + "</small>" : ""); }
}
function nc_tic(acc, jp) {   // une fois par seconde environ
  const d = nc_donnees(); if (!d) return;
  const nuit = nc_nuit(), actif = !!d.cours.actif;
  if (actif && !nuit) { nc_hud(""); nc_fermerSi(); nc_arreter("Le jour se lève : la balade est finie pour ce soir. Merci d'avoir été si calme !"); }
  else if (actif && nc_meteo() === "orage") { nc_arreter("L'orage arrive : Noa te ramène vite au village. On rentre, on reste à l'abri !"); }
  if (nc_donnees().cours.actif && etatJeu()) {
    const k = nc_prochaine();
    if (k >= 0) { const q = NC.bornes[k], dist = Math.round(Math.hypot(q.x - jp.x, q.z - jp.z)); nc_hud("Balade du soir · " + nc_vuesDispo() + " sur " + nc_nbDispo() + " animaux", "Borne " + (k + 1) + " : à " + dist + " m · lampe rouge vers le sol · marche doucement"); }
  } else nc_hud("");
  // bruits doux près d'une borne (au plus un toutes les 28 s par borne, jamais de cri soudain)
  if (nc_donnees().cours.actif && nuit) for (let i = 0; i < 5; i++) {
    if (NC.horloge < NC.sonProchain[i] || !nc_dispo(i)) continue;
    const q = NC.bornes[i]; if (Math.hypot(q.x - jp.x, q.z - jp.z) > 20) continue;
    const eff = i === 0 ? "nuit-feuilles" : i === 1 ? "hulotte" : i === 3 ? "nuit-grillon" : null;
    NC.sonProchain[i] = NC.horloge + 28 + i * 3;
    if (eff) nc_sauf(() => sonEffet(eff));
  }
}
function etatJeu() { try { return etat === "pre"; } catch (e) { return false; } }
function nc_fermerSi() { if (NC.fenetre) nc_fermer(); }

function majNocturne(dt, t, jp) {
  if (!NC.pret || !jp) return;
  const p = nc_partie();
  if (NC.laPartie !== p) { NC.laPartie = p; NC.dernier = 9; nc_hud(""); }
  NC.horloge += Math.min(dt, 0.2); NC.dernier += dt;
  const pres = NC.pos ? Math.hypot(jp.x - NC.pos.x, jp.z - NC.pos.z) : 999;
  const d = p ? nc_donnees() : null;
  const nuit = nc_nuit(), actif = !!(d && d.cours.actif && nuit);
  const loin = pres > 130 && !actif;
  if (NC.dernier >= 1) { NC.dernier = 0; if (p) nc_tic(1, jp); nc_fonduEtiquettes(); }
  NC.groupe.visible = !loin;
  if (loin || !d) return;
  const reduit = nc_reduit(), t0 = NC.horloge, A = NC.anim;
  // Noa : près du panneau le soir (elle n'est pas là le jour) ; pendant la balade elle accompagne, un peu derrière à gauche
  if (NC.noa) {
    NC.noa.visible = nuit;
    if (nuit) {
      let tx = NC.noaPos.x, tz = NC.noaPos.z, marche = false;
      if (actif) { const c = nc_cap(); tx = jp.x - c.x * 2.3 - c.z * 1.4; tz = jp.z - c.z * 2.3 + c.x * 1.4; }
      const px = NC.noa.position.x, pz = NC.noa.position.z, dx = tx - px, dz = tz - pz, dd = Math.hypot(dx, dz);
      if (actif && (dd > 30 || reduit && dd > 3)) { NC.noa.position.x = tx; NC.noa.position.z = tz; }
      else if (dd > (actif ? 1.2 : 0.2)) { const v = Math.min(dd, 2.6 * dt); NC.noa.position.x += dx / dd * v; NC.noa.position.z += dz / dd * v; marche = !reduit && v > 0.002; NC.noa.rotation.y = Math.atan2(dx, dz); }
      else if (actif) NC.noa.rotation.y = Math.atan2(jp.x - px, jp.z - pz);
      NC.noa.position.y = nc_sol(NC.noa.position.x, NC.noa.position.z);
      nc_sauf(() => animerPersonnage(NC.noa, marche, dt));
    }
  }
  NC.lanterne.visible = nuit;
  // lampe rouge : une douce tache rouge au sol devant le joueur (pas de vraie lumière : ça coûterait trop cher au vieux Mac)
  if (NC.lampe) {
    NC.lampe.visible = actif;
    if (actif) { const c = nc_cap(); const x = jp.x + c.x * 2.2, z = jp.z + c.z * 2.2; NC.lampe.position.set(x, nc_sol(x, z) + 0.08, z); NC.lampe.material.opacity = 0.28 + (reduit ? 0 : Math.sin(t0 * 1.3) * 0.015); }
  }
  // la balise de la prochaine borne
  if (NC.balise) {
    const k = actif ? nc_prochaine() : -1;
    NC.balise.visible = k >= 0;
    if (k >= 0) { const q = NC.bornes[k]; NC.balise.position.set(q.x, nc_sol(q.x, q.z) + 1.3, q.z); NC.balise.material.opacity = 0.5 + (reduit ? 0 : Math.sin(t0 * 2.2) * 0.15); }
  }
  // approche lente : si on court près d'une borne, les animaux de cette borne se cachent 5 s
  if (actif) {
    const e = nc_sauf(() => etatApproche());
    if (e && e.classe === "court") for (let i = 0; i < 5; i++) {
      const q = NC.bornes[i]; if (Math.hypot(q.x - jp.x, q.z - jp.z) < 12) { NC.agite[i] = t0 + 5; if (t0 - NC.msgCourse > 30) { NC.msgCourse = t0; nc_msg("Doucement ! Les animaux se cachent si on court.", 4500); } }
    }
  }
  // visibilité et petites animations (seulement de près)
  const montre = (i, vrai) => vrai && actif && nc_dispo(i) && t0 >= NC.agite[i];
  const proche = (i, r) => Math.hypot(NC.bornes[i].x - jp.x, NC.bornes[i].z - jp.z) < r;
  { const h = A.herisson, v = montre(0, true) && proche(0, 30); h.g.visible = v;
    if (v) {
      if (!reduit) h.ang += dt * 0.25;
      const a = h.ang, x = h.cx + Math.cos(a) * 0.9, z = h.cz + Math.sin(a) * 0.9;
      h.g.position.set(x, nc_sol(x, z), z); h.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
      h.g.children[0].position.y = reduit ? 0 : Math.abs(Math.sin(t0 * 3)) * 0.01;
    } }
  { const c = A.chouette; c.g.visible = montre(1, true) && proche(1, 34); if (c.g.visible && !reduit) c.g.userData.oiseau.rotation.y = Math.sin(t0 * 0.35) * 0.12; }
  { const c = A.chauve, v = montre(2, true) && proche(2, 40); c.l.forEach((m, j) => {
      m.visible = v; if (!v) return;
      const a = reduit ? j * 3.1 : t0 * (0.55 + j * 0.1) + j * 3.1, r = 3.2 + j * 1.2;
      const x = c.cx + Math.cos(a) * r, z = c.cz + Math.sin(a * 1.3) * r * 0.8, y = c.y + Math.sin(a * 2.1) * 0.5 + j * 0.4;
      m.position.set(x, y, z); m.rotation.y = reduit ? 0 : Math.atan2(-Math.cos(a * 1.3) * 1.3 * r * 0.8, -Math.sin(a) * r);
      const f = reduit ? 0.15 : Math.sin(t0 * 11 + j) * 0.7; m.userData.ailes[0].rotation.z = f; m.userData.ailes[1].rotation.z = -f; }); }
  { const v = montre(3, true) && proche(3, 30); A.ver.l.forEach((s, j) => { s.visible = v; if (v) s.material.opacity = reduit ? 0.75 : 0.62 + Math.sin(t0 * 1.1 + j * 1.7) * 0.22; }); }
  { const r = A.renard, v0 = montre(4, true) && proche(4, 70);
    if (v0) {
      const dj = Math.hypot(r.g.position.x - jp.x, r.g.position.z - jp.z);
      if (dj < 17 && NC.fuite.t < NC.horloge) { NC.fuite.t = NC.horloge + 30; NC.fuite.dx = r.x - jp.x; NC.fuite.dz = r.z - jp.z; const l = Math.hypot(NC.fuite.dx, NC.fuite.dz) || 1; NC.fuite.dx /= l; NC.fuite.dz /= l; r.glisse = 0; }
    }
    const parti = NC.fuite.t > NC.horloge;
    if (parti) { if (!reduit && r.glisse < 8) { r.glisse += dt * 1.6; r.g.position.x = r.x + NC.fuite.dx * r.glisse; r.g.position.z = r.z + NC.fuite.dz * r.glisse; r.g.position.y = nc_sol(r.g.position.x, r.g.position.z); r.g.rotation.y = Math.atan2(-NC.fuite.dz, NC.fuite.dx); } }
    else { r.g.position.set(r.x, nc_sol(r.x, r.z), r.z); r.g.rotation.y = r.ry; }
    r.g.visible = v0 && (!parti || (!reduit && r.glisse < 7));
    if (r.g.visible && !reduit && !parti) r.g.userData.queue.rotation.z = 0.5 + Math.sin(t0 * 0.8) * 0.08; }
}

function construireNocturne(scene, monde) {
  NC.scene = scene; NC.monde = monde;
  if (NC.groupe && NC.groupe.parent) NC.groupe.parent.remove(NC.groupe);
  NC.groupe = new THREE.Group(); scene.add(NC.groupe);
  NC.etiq = []; NC.obs = []; NC.laPartie = null; NC.noa = null; NC.anim = {}; NC.bornes = []; NC.horloge = 0; NC.fuite = { t: -99, dx: 0, dz: 0 };
  nc_hud("");
  const r = nc_place(monde); NC.pos = r.pos; NC.bornes = r.bornes;
  nc_construire();
  NC.pret = true;
}

// ---------- l'onglet « Nuit » du carnet ----------
function nocturneHtml() {
  const d = nc_donnees();
  let h = "<div id='nc_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌙 La balade du soir</h3><button type='button' class='k_btn' onclick='nocturneEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La balade du soir apparaît quand une partie est lancée.</p></div>";
  h += "<p>Le soir, à partir de 18 h, près du village du pré, Noa t'emmène sur un petit sentier avec une lampe rouge. La lumière rouge dérange moins les animaux et garde ta vue de nuit. " + esc(SECURITE) + "</p>";
  const nbS = Object.keys(d.finies).length;
  h += "<p><b>Balades finies : " + d.nb + "</b> · saisons différentes : <b>" + nbS + " sur " + NB_TROPHEE + "</b>" + (nocturneComplet(nc_partie()) ? " · 🏆 Trophée « Balade de nuit »" : "") + "<br>" + SAISONS.map(s => (d.finies[s] ? "✔ " : "○ ") + s).join(" · ") + "</p>";
  h += "<p>Animaux observés : <b>" + nc_nbVues(d) + " sur 5</b> · jeu d'écoute joué " + d.ecoute.n + " fois (" + d.ecoute.parfait + " sans faute).</p>";
  h += "<h4 style='margin:10px 0 2px'>Les animaux de la nuit</h4>";
  ANIMAUX.forEach((a, i) => {
    h += d.vues[a.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #9ab4cc'><b>" + a.icone + " " + esc(a.nom) + "</b><br>" + esc(a.texte) + "<br><i>Le savais-tu ? " + esc(a.savais) + "</i></div>"
      : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : borne " + (i + 1) + " de la balade du soir. " + (a.id === "herisson" || a.id === "chauve" ? "Pas en plein hiver." : a.id === "ver" ? "Début de l'été seulement." : a.id === "chouette" ? "On l'entend surtout." : "Au loin, sans s'approcher.") + "</div>";
  });
  h += "<p><button type='button' class='k_btn' onclick='nocturneVersEtoiles()'>Voir l'onglet Étoiles</button></p></div>";
  return h;
}
function nocturneVersEtoiles() { try { k_onglet = "etoiles"; k_dessinerListe(); } catch (e) { /* rien */ } }
function nocturneEcouter() { nc_sauf(() => { const el = document.getElementById("nc_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "nocturne" }); }); }

function nocturneEssais() {
  return { pret: NC.pret, pos: NC.pos, bornes: NC.bornes, renard: NC.renard, noa: NC.noa ? { x: NC.noa.position.x, z: NC.noa.position.z, visible: NC.noa.visible } : null, obstacles: NC.obs.length, donnees: nc_donnees(), fenetre: NC.fenetre,
    objets: NC.groupe ? NC.groupe.children.length : 0, ouvrir: nc_ouvrirNoa, demarrer: nc_demarrer, observer: nc_observer, fin: nc_finBalade, ecoute: () => nc_ecoute(0, []), regles: (i) => nc_regles(i, false),
    dispo: () => ANIMAUX.map((a, k) => nc_dispo(k)), prochaine: nc_prochaine, agiter: (i) => { NC.agite[i] = NC.horloge + 5; }, horloge: () => NC.horloge,
    visibles: () => ({ herisson: NC.anim.herisson.g.visible, chouette: NC.anim.chouette.g.visible, chauve: NC.anim.chauve.l[0].visible, ver: NC.anim.ver.l[0].visible, renard: NC.anim.renard.g.visible, lampe: NC.lampe.visible, balise: NC.balise.visible }),
    hud: () => NC.hud ? NC.hud.innerText : "", tic: () => nc_tic(1, joueur.position) };
}

window.construireNocturne = construireNocturne; window.majNocturne = majNocturne; window.nocturneProche = nocturneProche; window.ouvrirNocturne = ouvrirNocturne;
window.nocturneHtml = nocturneHtml; window.nocturneEcouter = nocturneEcouter; window.nocturneVersEtoiles = nocturneVersEtoiles;
window.nocturneComplet = nocturneComplet; window.nocturneEssais = nocturneEssais; window.nocturneRetirerObstacles = nc_retirerObstacles;
})();
