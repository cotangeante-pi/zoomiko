// Créatures sauvages visibles dans le monde (voir A-FAIRE.md section 3 et HABITATS.md).
// Interface : initSauvages(scene, monde, options), majSauvages(dt, t, joueurPos),
//             sauvageProche(joueurPos), retirerSauvage(s)
// Dépend de : THREE, FICHE, CREATURES, modele(nom) (modeles.js), et de l'objet « monde » (monde.js).
// Habitats : chaque petite créature apparaît dans la zone donnée par FICHES[nom].habitat (fiches.js) ; ses grandes formes rares
//   suivent sa petite. Le milieu (eau / sol / air) reste respecté. Les trois départs (Tisonnet, Ondrel, Pousselin) sont rares.
// Saisons (optionnel) : si saisons.js est chargé, ~55 % des tirages parmi creaturesDeSaison(element, saisonActuelle()).
// Jour/nuit (optionnel) : options.ambiance (l'objet de construireAmbiance) ; sinon la globale « ambiance » si elle existe.
//   Si ambiance.estNuit() existe, chouette, luciole, hermine, papillon de nuit sortent surtout la nuit (le jour : rares, et les
//   noctambules déjà présents et loin du joueur rentrent se coucher puis sont remplacés).
// Grottes (optionnel) : si pointsGrotte(element) existe (grottes.js), une dizaine de créatures vivent dans les grottes
//   (Pierre, Métal, Eau/grotte marine) ; s.grotte = nom de la grotte. Aucun appel supplémentaire à faire.
// Météo (léger) : s_reagir() est regardé environ toutes les 1,2 s par créature (jamais pendant un combat). Pluie : beaucoup de créatures
//   terrestres (hors Eau, hors une partie des Plante) vont sous l'arbre le plus proche à moins de 15 m (arbresAbri() de decor.js) et y restent ;
//   les créatures d'Eau et certaines Plante sont plus actives. Neige : les Glace jouent (roulade ou sauts). Chaleur (été, 11 h à 16 h, ou zone
//   volcanique / dunes, par beau temps) : certaines cherchent l'ombre d'un arbre, d'autres bougent moins. Aucune géométrie ajoutée.
// Toutes les aides internes commencent par s_.
"use strict";

const S_VOISINS = {
  "Plante": ["Terre", "Air", "Eau"], "Eau": ["Plante", "Terre", "Glace"], "Pierre": ["Terre", "Métal", "Air"],
  "Terre": ["Pierre", "Plante", "Feu"], "Glace": ["Eau", "Air", "Pierre"], "Feu": ["Pierre", "Terre", "Métal"],
  "Électrique": ["Air", "Métal", "Plante"], "Air": ["Pierre", "Électrique", "Plante"], "Métal": ["Pierre", "Feu", "Électrique"],
};
const S_FORMES_EAU = ["poisson", "anguille", "meduse", "raie", "hippocampe", "tetard", "nautile"];   // (les anciennes ; la table S_MILIEU_FORME ci-dessous les reprend et ajoute les nouvelles)
// Codeur 262 : le milieu de CHAQUE forme 3D (nom de forme de modeles*.js -> milieu). Valeurs :
//   "eau"     nage sous la surface (jamais sur terre : pas de point dans l'eau, pas d'apparition)
//   "surface" flotte sur l'eau (nénuphar, lotus)
//   "nageur"  oiseau d'eau : le plus souvent sur l'eau, parfois en vol, sur la berge s'il n'y a pas d'eau
//   "oiseau"  vole ou se pose (55 % en l'air) ; "volant" vole presque toujours (80 %) ; "air" toujours en l'air (graines, samares)
//   "plante"  reste plantée : petit domaine (3 m), marche très lente
//   "sol"     défaut sûr : tout ce qui n'est pas dans la table marche sur terre
const S_MILIEU_FORME = {};
for (const f of S_FORMES_EAU) S_MILIEU_FORME[f] = "eau";
for (const f of ["dauphin", "voilier", "pieuvre", "tortueMer", "salmonide", "poissonRecif", "lamantin", "thon", "sardine", "lune", "belouga", "otarie", "elephantMer", "silure", "hippocampeRoyal", "etoileMer", "oursin", "patelle", "ecrevisse", "triton", "tetardV", "loutrehippo", "poissonK", "moule"]) S_MILIEU_FORME[f] = "eau";
for (const f of ["nenuphar", "lotus"]) S_MILIEU_FORME[f] = "surface";
for (const f of ["cygne", "eider", "gallinule", "cormoran"]) S_MILIEU_FORME[f] = "nageur";     // Codeur 450 : poule d'eau et cormoran (lot B)
for (const f of ["oiseau", "oiseauA", "oiseauE", "oiseau4", "heron", "ibis", "corneille", "choucas", "paradisier", "tichodrome", "oie", "oiseauAiles", "albatros"]) S_MILIEU_FORME[f] = "oiseau";
for (const f of ["papillonA", "papillonE", "bourdon", "roussette"]) S_MILIEU_FORME[f] = "volant";
for (const f of ["aigrette", "samare"]) S_MILIEU_FORME[f] = "air";
for (const f of ["chene", "saule", "cactus", "palmier", "sapin", "piment", "tournesol", "pissenlit", "coquelicot", "edelweiss", "chardon", "joubarbe", "prele", "patate", "nepenthes", "dionee", "assis"]) S_MILIEU_FORME[f] = "plante";
const S_INSECTES_VOLANTS = ["papillon", "phalene", "abeille", "libellule", "luciole"];
const S_DEPARTS = ["Tisonnet", "Ondrel", "Pousselin"];
// les 8 rares à deux éléments (RARES.md) : zones où elles peuvent apparaître ; environ 1 apparition sur 60, niveau 18 à 25,
// jamais avant le 2e insigne (partie.insignes) ; au plus une à la fois dans le monde
const S_RARES2 = {
  "Narvalgel": ["plage", "neige"], "Dromafeu": ["dunes"], "Perrovert": ["forêt"], "Cocrabe": ["plage"],
  "Torpillard": ["étang et rivière", "plage"], "Harfangel": ["neige"], "Fourmilin": ["champs de terre", "forêt"],
  "Milabrase": ["terre volcanique", "falaises du vent"],
};
const S_NOCTURNES = ["Chouettin", "Mistraldor", "Voltilume", "Lumifoudre", "Hermelin", "Hermelune", "Phalénor"];
for (const c of CREATURES) if (c.nocturne && !S_NOCTURNES.includes(c.nom)) S_NOCTURNES.push(c.nom);   // Codeur 247 : les nouvelles créatures de nuit (champ nocturne de creatures.js)
// Codeur 247 puis 255 : les 14 Majestueux INVENTÉS (CREATURES-200.md, 1.5) : environ 1 rencontre sur 150 dans leur milieu, seulement au moment prévu (heure, saison ou météo),
// le petit (niveau 8 à 14) ou le jeune (niveau 18 à 24), JAMAIS l'adulte ; calmes (elles s'éloignent si on court), elles repartent au bout de quelques minutes ; une seule à la fois.
// Les 6 anciennes familles (Steppon, Séismot, Siffloton, Boulonnet, Étainot, Polarin) sont des familles fortes ordinaires : petites formes courantes.
// La clé est le premier stade ; ok(heure, saison, météo) dit si c'est le bon moment.
const S_MAJESTUEUX = {
  "Braisonnet": { ok: (h) => h < 9.5 || h >= 17 },                                 // le félin de braise (Solgriffe) : aube et crépuscule
  "Lavelet": { ok: (h, saison, meteo) => meteo === "beau" || meteo === null },     // l'herbivore volcanique (Magmacorne) : beau temps
  "Voilinet": { ok: (h, saison) => saison === "été" || saison === null },          // le géant des mers (Voilazur) : la belle saison
  "Fontinou": { ok: (h) => h >= 6 && h < 10 },                                     // le nageur à crête (Cascadelle) : le matin
  "Mousselin": { ok: (h, saison, meteo) => meteo === "pluie" || meteo === null },  // la tortue-cerf (Mousseron-Roi) : par temps de pluie
  "Granillon": { ok: (h) => h >= 10 && h < 16 },                                   // le bœuf de cristal (Granitaure) : en plein jour
  "Sablinou": { ok: (h) => h >= 16.5 && h < 21 },                                  // le fouisseur des dunes (Dunarque) : le soir
  "Taupelet": { ok: (h) => h < 8 || h >= 19 },                                     // la grande taupe (Taupegéant) : tôt ou tard
  "Brisinou": { ok: (h, saison, meteo) => meteo === "vent" || meteo === null },    // l'oiseau à quatre ailes (Ventaile) : au vent fort
  "Duvetin": { ok: (h, saison, meteo) => meteo === "beau" || meteo === null },     // le mammifère volant (Nimbulon) : ciel calme
  "Zigzinou": { ok: (h) => h >= 17 && h < 20.5 },                                  // le cheval-gazelle (Fulgalop) : avant l'orage, au crépuscule
  "Écaillot": { ok: (h) => h >= 9 && h < 17 },                                     // le griffon-pangolin (Chromérion) : en journée
  "Givrinou": { ok: (h, saison) => saison === "hiver" || saison === null },        // le renard à trois queues (Givralune) : l'hiver
  "Banquillon": { ok: (h) => h < 10 },                                             // le morse-mammouth (Banquisor) : le matin
};
// ---------- LE COLOSSAL (Codeur 255) : robot géant, famille unique (Rivetin -> Engrenot -> Titanor -> Colossium) ----------
// Une seule rencontre possible par sauvegarde (partie.supergigaVu passe à vrai quand le combat commence), JAMAIS dans les tirages ordinaires.
// TOUT CE QUI SE CHANGE EST ICI : le MOMENT (apres), l'ENDROIT (zone), la CHANCE à chaque apparition dans la zone, la créature et son niveau.
const SUPERGIGA = {
  premier: "Rivetin",     // le stade qui apparaît (les suivants s'obtiennent en le faisant grandir)
  niveau: 22,
  zone: "vieille mine",
  chance: 1 / 12,         // à chaque apparition dans la zone, une fois la condition remplie (l'apparition reste unique : voir partie.supergigaVu)
  // PROVISOIRE (décision du propriétaire, à changer ici) : possible seulement APRÈS avoir battu la grande ligue (histoire.js : partie.histoire.ligue.gagnee)
  apres: () => { try { return !!(partie && partie.histoire && partie.histoire.ligue && partie.histoire.ligue.gagnee); } catch (e) { return false; } },
};
function s_peutSupergiga(zone) {
  if (SV.deProfil) return false;   // Codeur 386 : un monde « profil » n'a pas la rencontre unique du monde 1 (les gardiens viendront de colossium-fin.js)
  if (!zone || zone.grotte || zone.nom !== SUPERGIGA.zone) return false;
  if (typeof partie === "undefined" || !partie || partie.supergigaVu) return false;
  if (SV.liste.some(s => s.supergiga) || !FICHE[SUPERGIGA.premier]) return false;
  return !!SUPERGIGA.apres();
}
function s_tirerSupergiga(zone) {
  if (!s_peutSupergiga(zone)) return null;
  return Math.random() < (SV.opt.chanceSupergiga === undefined ? SUPERGIGA.chance : SV.opt.chanceSupergiga) ? SUPERGIGA.premier : null;
}
// texte de l'habitat (fiches.js) -> nom de zone (monde.zones) ; le premier motif trouvé dans le début du texte gagne
const S_MOTIFS = [
  [/terre volcanique|volcan/, "terre volcanique"], [/etang|riviere/, "étang et rivière"], [/plage|mer\b|vagues/, "plage"],
  [/foret|bois\b/, "forêt"], [/rocher|montagne/, "rochers et montagne"], [/champ/, "champs de terre"], [/dune|desert/, "dunes"],
  [/falaise/, "falaises du vent"], [/plateau|orage/, "hauts plateaux"], [/\bmine\b|filon/, "vieille mine"],
  [/neige|glac|lac gele/, "neige"], [/\bpre\b|prairie/, "pré"],
];

const SV = {
  scene: null, monde: null, liste: [], attente: [], zonesTirage: [],
  opt: { maximum: 48, distanceEtiquette: 25, distanceAffichage: 75, distanceMiseAJour: 90, rayonProche: 4, delaiMin: 30, delaiMax: 60 },
  groupe: null, ambiance: null, table: null, zoneDe: null, derniereRelecture: 0,
};

function s_alea(a, b) { return a + Math.random() * (b - a); }
function s_choix(t) { return t[Math.floor(Math.random() * t.length)]; }
function s_norm(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

// habitat (texte) -> zone de monde.zones (nom), ou null
function s_zoneDeTexte(texte, zones) {
  const tete = s_norm(texte).split(",")[0];
  for (const [re, nom] of S_MOTIFS) {
    if (!re.test(tete)) continue;
    const z = zones.find(z => s_norm(z.nom) === s_norm(nom)) || zones.find(z => s_norm(z.nom).includes(s_norm(nom)) || s_norm(nom).includes(s_norm(z.nom)));
    if (z) return z.nom;
  }
  return null;
}
// table zone -> petites créatures, et petite -> zone
// Codeur 386 : table d'un monde « profil » : monde.profil.sauvages = { nomDeZone: { nouveaux: [noms], anciens: [noms], niv: [a, b] (facultatif) } }
// (un nom de créature de CREATURES, de n'importe quel stade ; un nom inconnu est ignoré). Ni rares à deux éléments, ni majestueux, ni Colossal dans ce cas.
function s_tableProfil(zones, tp) {
  const parNom = {}; for (const c of CREATURES) parNom[c.nom] = c;
  for (const z of zones) {
    const d = tp[z.nom] || {}, vus = new Set(), liste = [];
    for (const n of [].concat(d.nouveaux || [], d.anciens || [])) { const c = parNom[n]; if (c && !vus.has(n)) { vus.add(n); liste.push(c); if (!SV.zoneDe.has(n)) SV.zoneDe.set(n, z.nom); } }
    SV.table.set(z.nom, liste);
    if (Array.isArray(d.niv) && d.niv.length === 2) z.niveaux = [d.niv[0], d.niv[1]];
  }
}
function s_construireTable(zones) {
  SV.table = new Map(); SV.zoneDe = new Map(); SV.majest = new Map();
  for (const z of zones) SV.table.set(z.nom, []);
  const tp = SV.monde && SV.monde.profil && SV.monde.profil.sauvages;
  SV.deProfil = !!tp;
  if (tp) { s_tableProfil(zones, tp); return; }
  const fiches = (typeof FICHES !== "undefined") ? FICHES : {};
  for (const c of CREATURES) {
    if (c.monde) continue;   // Codeur 394 : les créatures du monde 2 (CREATURES_MONDE2) ne vivent que dans leur monde (table du profil)
    if (c.stade !== 1 || c.rare2) continue;   // les rares à deux éléments ont leur propre tirage (s_tirerRare2)
    if (c.rang === "supergiga") continue;   // le Colossal : rencontre unique (SUPERGIGA), jamais dans la table ordinaire
    if (S_MAJESTUEUX[c.nom]) {   // une nouvelle famille majestueuse : tirage à part (s_tirerMajestueux), pas dans la liste courante
      for (const zn of c.zones || []) { const z = zones.find(z => z.nom === zn); if (z) { if (!SV.majest.has(zn)) SV.majest.set(zn, []); SV.majest.get(zn).push(c); } }
      continue;
    }
    if (c.zones && c.zones.length) {   // Codeur 247 : les nouvelles créatures donnent leurs zones (creatures.js)
      let un = false;
      for (const zn of c.zones) { const z = zones.find(z => z.nom === zn); if (z) { SV.table.get(z.nom).push(c); if (!un) SV.zoneDe.set(c.nom, z.nom); un = true; } }
      if (un) continue;
    }
    let zn = fiches[c.nom] ? s_zoneDeTexte(fiches[c.nom].habitat, zones) : null;
    if (!zn) { const z = zones.find(z => z.element === c.element) || zones[0]; zn = z && z.nom; }   // pas de fiche : l'ancien choix par élément
    if (!zn) continue;
    SV.table.get(zn).push(c);
    SV.zoneDe.set(c.nom, zn);
  }
}
const S_RAYON_ABRI = 15;
function s_enCombat() { try { return typeof etat !== "undefined" && etat === "combat"; } catch (e) { return false; } }
function s_amb() { try { return SV.ambiance || (typeof ambiance !== "undefined" ? ambiance : null); } catch (e) { return null; } }
function s_meteoDe(s) { try { const a = s_amb(); return a && a.meteoA ? a.meteoA(s.x, s.z) : "beau"; } catch (e) { return "beau"; } }
function s_chaud(s) {
  const a = s_amb(); if (!a || a.estNuit && a.estNuit()) return false;
  if (/volcan|dune/.test(s_norm(s.zone && s.zone.nom))) return true;
  return s_saison() === "été" && a.heure >= 11 && a.heure < 16;
}
// un point sous l'arbre le plus proche (à moins de S_RAYON_ABRI m), libre et dans la zone ; null s'il n'y en a pas
function s_pointAbri(s) {
  const arbres = typeof arbresAbri === "function" ? arbresAbri() : [];
  const proches = [];
  for (const t of arbres) {
    const d = Math.hypot(t.x - s.x, t.z - s.z);
    if (d < S_RAYON_ABRI) proches.push({ t, d });
  }
  proches.sort((a, b) => a.d - b.d);
  for (const { t } of proches.slice(0, 4)) {
    const a0 = Math.atan2(s.x - t.x, s.z - t.z);
    for (let i = 0; i < 6; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7, d = t.r + 1.0 + Math.random() * 0.8;
      const x = t.x + Math.sin(a) * d, z = t.z + Math.cos(a) * d;
      if (!s_dansZone(s.zone, x, z) || SV.monde.dansLEau(x, z) || s_obstacle(x, z, 0.5)) continue;
      return { x, z };
    }
  }
  return null;
}
// la réaction de la créature à la météo change-t-elle ? (appelé de temps en temps, pas à chaque image)
function s_reagir(s) {
  if (s_enCombat()) return;
  let r = null;
  if (!s.grotte && s.milieu !== "air") {
    const m = s_meteoDe(s);
    if (m === "pluie") r = "pluie"; else if (m === "neige") r = "neige"; else if (m === "beau" && s_chaud(s)) r = "chaud";
  }
  if (r === s.reac) return;
  if (s.abriPt) { s.abriPt = null; s.libre = false; s.dom = { x: s.x, z: s.z }; }   // la météo change : elle repart d'ici
  s.reac = r; s.actif = false; s.lent = false; s.jeu = null; s.jeuAt = s_alea(1, 4);
  if (!r) return;
  if (r === "pluie") {
    if (s.eau || (s.plante && s.pAbri < 0.4)) s.actif = true;
    else if (s.milieu === "sol" && s.pAbri < 0.8) { const p = s_pointAbri(s); if (p) { s.abriPt = p; s.libre = true; } }
  } else if (r === "chaud" && s.milieu === "sol" && !s.eau) {
    if (s.pChaud < 0.5) { const p = s_pointAbri(s); if (p) { s.abriPt = p; s.libre = true; } else s.lent = true; }
    else if (s.pChaud < 0.8) s.lent = true;
  }
}

function s_estNuit() {
  try {
    const a = SV.ambiance || (typeof ambiance !== "undefined" ? ambiance : null);
    if (a && typeof a.estNuit === "function") return !!a.estNuit();
  } catch (e) { /* pas d'ambiance */ }
  return null;   // inconnu : pas de règle jour/nuit
}
function s_saison() {
  try { if (typeof creaturesDeSaison === "function" && typeof saisonActuelle === "function") return saisonActuelle(); } catch (e) { /* rien */ }
  return null;
}

// la forme 3D d'une créature : formeDe(nom) (modeles.js) donne la forme et les options du bon STADE (1 à 4), famille modélisée ou non
// (Codeur 260 : avant, « stade >= 2 » ne voyait que la grande forme et plantait pour les familles sans ESPECES)
function s_forme(nom) {
  try {
    const { forme, opts } = formeDe(nom);
    return { forme, type: opts && opts.type };
  } catch (err) { return { forme: "quadrupede" }; }
}
// "eau", "air" (vole) ou "sol"
function s_genre(nom) { return S_MILIEU_FORME[s_forme(nom).forme] || "sol"; }   // Codeur 262 : le genre de milieu (table S_MILIEU_FORME), "sol" par défaut
function s_milieu(nom) {
  const { forme, type } = s_forme(nom), g = S_MILIEU_FORME[forme] || "sol";
  if (g === "eau" || g === "surface") return "eau";
  if (g === "nageur") return Math.random() < 0.7 ? "eau" : "air";
  if (g === "oiseau") return Math.random() < 0.55 ? "air" : "sol";
  if (g === "volant") return Math.random() < 0.8 ? "air" : "sol";
  if (g === "air") return "air";
  if (forme === "insecte" && S_INSECTES_VOLANTS.includes(type)) return Math.random() < 0.75 ? "air" : "sol";
  return "sol";
}
function s_milieuNaturel(nom) {   // sans tirage au sort : vit-elle dans l'eau ?
  const g = s_genre(nom); return g === "eau" || g === "surface";
}

function s_dansZone(z, x, zz) {
  if (z.grotte) return true;
  const a = SV.monde.zoneA(x, zz);
  if (!a) return true;
  return a === z || a.nom === z.nom || a === z.nom;
}

function s_obstacle(x, z, marge) {
  const o = SV.monde.obstacles;
  if (!o) return false;
  for (let i = 0; i < o.length; i++) {
    const dx = x - o[i].x, dz = z - o[i].z, r = o[i].r + marge;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

// ---------- apparition ----------

function s_insignes() { try { return partie && Array.isArray(partie.insignes) ? new Set(partie.insignes).size : null; } catch (e) { return null; } }
function s_tirerRare2(zone) {
  if (SV.deProfil || zone.grotte || Math.random() >= (SV.opt.chanceRare2 === undefined ? 1 / 60 : SV.opt.chanceRare2)) return null;
  const nb = s_insignes();
  if (nb !== null ? nb < 2 : ["forêt", "étang et rivière", "champs de terre", "plage", "pré"].includes(zone.nom)) return null;   // pas près du départ au début
  if (SV.liste.some(s => s.rare2)) return null;
  const noms = Object.keys(S_RARES2).filter(n => S_RARES2[n].includes(zone.nom) && FICHE[n]);
  return noms.length ? s_choix(noms) : null;
}
// un majestueux ? (voir S_MAJESTUEUX) : environ 1 fois sur 150, au bon moment, jamais deux à la fois
function s_tirerMajestueux(zone) {
  const liste = SV.majest && SV.majest.get(zone.nom);
  if (!liste || !liste.length || zone.grotte) return null;
  if (Math.random() >= (SV.opt.chanceMajestueux === undefined ? 1 / 150 : SV.opt.chanceMajestueux)) return null;
  if (SV.liste.some(s => s.majest)) return null;
  const a = s_amb(), h = a && typeof a.heure === "number" ? a.heure : null, saison = s_saison();
  let meteo = null; try { meteo = a && a.meteoA ? a.meteoA(zone.centre ? zone.centre.x : 0, zone.centre ? zone.centre.z : 0) : null; } catch (e) { meteo = null; }
  const bons = liste.filter(c => SV.opt.sansConditionMajestueux || h === null || S_MAJESTUEUX[c.nom].ok(h, saison, meteo));
  return bons.length ? s_choix(bons).nom : null;
}
function s_choisirNom(zone, nuitForcee) {
  if (zone.grotte) return s_choisirNomGrotte(zone);
  const r2 = s_tirerRare2(zone);
  if (r2) return r2;
  const sg = s_tirerSupergiga(zone);
  if (sg) return sg;
  const maj = s_tirerMajestueux(zone);
  if (maj) return maj;
  let pool = SV.table && SV.table.get(zone.nom);
  if (!pool || !pool.length) pool = CREATURES.filter(c => c.stade === 1 && c.element === zone.element && !c.monde);   // zone inconnue : par élément
  if (!pool.length) return null;
  const saison = s_saison();
  if (saison && Math.random() < 0.55) {
    const pf = pool.filter(c => { try { return creaturesDeSaison(c.element, saison).includes(c.nom); } catch (e) { return false; } });
    if (pf.length) pool = pf;
  }
  const nuit = nuitForcee === undefined ? s_estNuit() : nuitForcee;
  const poids = pool.map(c => {
    let w = S_DEPARTS.includes(c.nom) ? 0.4 : 1;
    if (c.rang === "faible") w *= 2; else if (c.rang === "forte") w *= 0.5;   // Codeur 247 : les petits animaux sont plus courants, les gros plus rares
    if (nuit !== null && S_NOCTURNES.includes(c.nom)) w *= nuit ? 3 : 0.2;
    if (SV.liste.some(s => s.zone === zone && s.base === c.nom)) w *= 0.25;   // varier, mais les zones à peu de familles se répètent
    return w;
  });
  let u = Math.random() * poids.reduce((x, y) => x + y, 0);
  for (let i = 0; i < pool.length; i++) { u -= poids[i]; if (u <= 0) return pool[i].nom; }
  return pool[pool.length - 1].nom;
}
// grottes : Pierre -> habitants des rochers, Métal -> mine et métaux des rochers, Eau -> habitants de la plage qui marchent
function s_choisirNomGrotte(zone) {
  const noms = { "Pierre": ["rochers et montagne"], "Métal": ["vieille mine", "rochers et montagne"], "Eau": ["plage", "étang et rivière"] }[zone.element] || [];
  let pool = [];
  for (const n of noms) pool = pool.concat((SV.table.get(n) || []).filter(c => c.element === zone.element && !S_DEPARTS.includes(c.nom) && !s_milieuNaturel(c.nom)));
  if (!pool.length) for (const n of noms) pool = pool.concat((SV.table.get(n) || []).filter(c => !S_DEPARTS.includes(c.nom) && !s_milieuNaturel(c.nom)));
  return pool.length ? s_choix(pool).nom : null;
}

function s_pointHabitat(zone, milieu) {
  const m = SV.monde;
  for (let i = 0; i < 60; i++) {
    let p = null;
    if (m.pointsHabitat && (i < 40 || milieu === "eau")) { try { p = m.pointsHabitat(zone.element, milieu); } catch (e) { p = null; } }
    if (Array.isArray(p)) p = s_choix(p);
    if (!p) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * zone.rayon;
      p = { x: zone.centre.x + Math.cos(a) * r, z: zone.centre.z + Math.sin(a) * r, y: m.hauteurSol(zone.centre.x, zone.centre.z) };
    }
    if (!s_dansZone(zone, p.x, p.z)) continue;
    const eau = m.dansLEau(p.x, p.z);
    if (milieu === "eau" && !eau) continue;
    if (milieu !== "eau" && eau) continue;
    if (milieu !== "air" && s_obstacle(p.x, p.z, 0.8)) continue;
    return p;
  }
  return null;
}

function s_creerModele(nom) {
  try {
    // qualité moyenne/basse : moins de facettes (les sauvages sont vues de loin) ; la haute garde le détail complet
    const q = typeof niveauQualite === "function" ? niveauQualite() : "haute";
    MODELE_DETAIL = q === "basse" ? 0.55 : q === "moyenne" ? 0.8 : 1;
    try { return modele(nom); } finally { MODELE_DETAIL = 1; }
  }
  catch (err) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshLambertMaterial({ color: 0xcc8844 }));
    m.position.y = 0.4; g.add(m);
    return g;
  }
}

function s_enBalade() { return typeof enBalade === "function" && enBalade(); }
function s_etiquette(nom, niv, rare) {
  const balade = s_enBalade();   // en balade tranquille : le nom seul, sans niveau
  const c = document.createElement("canvas");
  c.width = 320; c.height = 80;
  const x = c.getContext("2d");
  x.fillStyle = rare ? "rgba(70,50,0,0.85)" : "rgba(20,25,30,0.7)";
  const w = 316, h = 76, r = 18;
  x.beginPath();
  x.moveTo(2 + r, 2); x.arcTo(2 + w, 2, 2 + w, 2 + h, r); x.arcTo(2 + w, 2 + h, 2, 2 + h, r);
  x.arcTo(2, 2 + h, 2, 2, r); x.arcTo(2, 2, 2 + w, 2, r); x.closePath(); x.fill();
  if (rare) { x.lineWidth = 5; x.strokeStyle = "#ffd23a"; x.stroke(); }
  x.textAlign = "center"; x.textBaseline = "middle";
  x.font = "bold 34px sans-serif";
  x.fillStyle = rare ? "#ffd23a" : "#ffffff";
  if (balade) {
    x.fillText((rare ? "★ " : "") + nom, 160, rare ? 30 : 40);
    if (rare) { x.font = "26px sans-serif"; x.fillStyle = "#ffe9a0"; x.fillText(tr("(rare)"), 160, 58); }
  } else {
    x.fillText((rare ? "★ " : "") + nom, 160, 28);
    x.font = "26px sans-serif";
    x.fillStyle = rare ? "#ffe9a0" : "#cfe8ff";
    x.fillText(tr("niv. {n#}", { n: niv }) + (rare ? "  " + tr("(rare)") : ""), 160, 58);   // Codeur 375 : tr() (langue.js)
  }
  const tex = new THREE.CanvasTexture(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  spr.renderOrder = 10;
  spr.scale.set(2.4, 0.6, 1);
  return spr;
}

function s_apparaitre(zone, point) {
  for (let i = 0; i < 8; i++) { const r = s_apparaitre1(zone, point); if (r) return r; }
  return null;
}
function s_apparaitre1(zone, point) {
  const m = SV.monde;
  const base = s_choisirNom(zone);
  if (!base) return null;
  if (zone.grotte && !point) return null;
  const fb = FICHE[base];
  let nom = base, niv = Math.round(s_alea(zone.niveaux[0], zone.niveaux[1]));
  const rare2 = !!fb.rare2;
  if (rare2) niv = Math.round(s_alea(18, 25));
  const supergiga = base === SUPERGIGA.premier;
  const majest = !!S_MAJESTUEUX[base] || supergiga;
  let rare = rare2 || (!majest && Math.random() < 0.1);
  if (supergiga) niv = SUPERGIGA.niveau;
  else if (majest) {   // le petit (niveau 8 à 14) ou le jeune (niveau 18 à 24) ; jamais l'adulte
    niv = Math.round(s_alea(8, 14));
    if (fb.evolue_en && FICHE[fb.evolue_en] && Math.random() < 0.35) { nom = fb.evolue_en; niv = Math.max(Math.round(s_alea(18, 24)), fb.niveau_evolution); }
  } else if (rare && !rare2) {
    if (fb.evolue_en && FICHE[fb.evolue_en] && Math.random() < (zone.niveaux[1] >= 10 ? 0.5 : 0.2)) { nom = fb.evolue_en; niv = Math.max(zone.niveaux[1] + 4, fb.niveau_evolution); }   // Codeur 247 : jamais un stade que son niveau ne permet pas
    else niv = zone.niveaux[1] + 3;
  }
  let milieu = zone.grotte ? "sol" : s_milieu(nom);
  let p = point || s_pointHabitat(zone, milieu);
  if (!p && (milieu === "air" || (milieu === "eau" && s_genre(nom) === "nageur"))) { milieu = "sol"; p = s_pointHabitat(zone, "sol"); }   // Codeur 262 : le cygne sans eau se pose sur la berge
  if (!p) return null;   // pas de poisson hors de l'eau : on tire une autre créature

  const objet = new THREE.Group();
  const corps = s_creerModele(nom);
  objet.add(corps);
  const haut = new THREE.Box3().setFromObject(corps).max.y;
  const v = FICHE[nom].stats.vitesse;
  const alea = Math.random();
  const s = {
    nom, niv, base, zone, rare, rare2, milieu, objet, corps, haut,
    x: p.x, z: p.z, dom: { x: p.x, z: p.z }, ang: Math.random() * 6.283,
    rayon: milieu === "air" ? 22 : milieu === "eau" ? 14 : 10,
    vit: Math.min(3.2, 0.8 + v / 100 * 1.6) * (milieu === "air" ? 1.6 : 1),
    y0: p.y, alt: milieu === "air" ? s_alea(1.8, 4.5) : 0,
    majest, supergiga, vie: majest ? s_alea(180, 300) : 0,
    caractere: majest ? "timide" : rare ? (alea < 0.6 ? "timide" : "neutre") : alea < 0.3 ? "timide" : alea < 0.55 ? "curieuse" : "neutre",
    etat: "repos", chrono: s_alea(0.5, 4), cible: null, phase: Math.random() * 100,
    marche: 0, etiquette: null, retiree: false,
    pAbri: Math.random(), pChaud: Math.random(), mt: Math.random() * 1.2,
    glace: (fb.elements || [fb.element]).includes("Glace"), eau: (fb.elements || [fb.element]).includes("Eau"), plante: (fb.elements || [fb.element]).includes("Plante"),
  };
  const genre = s_genre(nom);   // Codeur 262
  if (milieu === "eau" && (genre === "surface" || genre === "nageur")) s.surface = true;   // flotte sur l'eau au lieu de nager dessous
  if (genre === "plante" && milieu === "sol") { s.rayon = 3; s.vit *= 0.35; }   // plantée : reste près de son point, marche très lente
  else if (genre === "surface") { s.rayon = 6; s.vit *= 0.35; }
  s.vitFuite = Math.min(s.vit * 1.3, 2.8);
  if (milieu === "air") s.rayonDom = 22;
  if (zone.grotte) { s.grotte = zone.grotte; s.rayon = 3; s.alt = 0; }
  objet.rotation.y = s.ang;
  s_placer(s, 0, 0);
  objet.visible = false;   // Codeur 317 : invisible tant que majSauvages n'a pas décidé (accueil : jamais appelée, les 3 200 maillages étaient tous dessinés)
  SV.groupe.add(objet);
  SV.liste.push(s);
  return s;
}

function s_hauteur(s, t) {
  const m = SV.monde;
  if (s.grotte) return s.y0;
  if (s.milieu === "eau") {   // la marée change le niveau de la mer : on reste sous la surface et au-dessus du fond (Codeur 98)
    const niv = m.niveauEau(s.x, s.z);
    if (s.surface) return niv + 0.02 + Math.sin(t * 1.3 + s.phase) * 0.03;   // Codeur 262 : nénuphar, lotus, cygne : sur l'eau
    return Math.max(m.hauteurSol(s.x, s.z) + 0.1, Math.min(s.y0, niv - 0.3)) + Math.sin(t * 1.3 + s.phase) * 0.05;
  }
  const sol = m.hauteurSol(s.x, s.z);
  if (s.milieu === "air") return sol + s.alt + Math.sin(t * 1.7 + s.phase) * 0.35;
  return sol;
}
function s_placer(s, t, saut) {
  s.objet.position.set(s.x, s_hauteur(s, t) + (saut || 0), s.z);
}

// ---------- déplacement ----------

function s_valide(s, x, z) {
  const dx = x - s.dom.x, dz = z - s.dom.z;
  if (!s.libre && dx * dx + dz * dz > s.rayon * s.rayon) return false;
  if (s.grotte) return true;
  const m = SV.monde;
  if (s.milieu === "eau") { if (!m.dansLEau(x, z)) return false; }
  else if (s.milieu === "sol") { if (m.dansLEau(x, z)) return false; }
  if (s.milieu !== "air" && s_obstacle(x, z, 0.5)) return false;
  if (!s_dansZone(s.zone, x, z)) return false;
  if (m.taille && (Math.abs(x) > m.taille / 2 - 1 || Math.abs(z) > m.taille / 2 - 1)) return false;
  return true;
}
// avance d'un pas dans la direction (dx,dz) ; essaie de contourner si c'est bloqué
function s_pas(s, dx, dz, vit, dt) {
  const base = Math.atan2(dx, dz), d = vit * dt;
  for (const dev of [0, 0.6, -0.6, 1.2, -1.2]) {
    const a = base + dev, nx = s.x + Math.sin(a) * d, nz = s.z + Math.cos(a) * d;
    if (s_valide(s, nx, nz)) { s.x = nx; s.z = nz; s.cap = a; return true; }
  }
  return false;
}
function s_nouvelleCible(s) {
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * 6.283, d = s_alea(2.5, s.milieu === "air" ? 14 : 7);
    const x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d;
    if (s_valide(s, x, z)) { s.cible = { x, z }; return true; }
  }
  return false;
}
function s_lisser(a, b, k) {
  let d = b - a;
  while (d > Math.PI) d -= 6.283185;
  while (d < -Math.PI) d += 6.283185;
  return a + d * Math.min(1, k);
}

function s_comportement(s, dt, j) {
  let allure = 0;   // 0 immobile, 1 marche normale, 1.5 fuite
  const dxj = j ? j.x - s.x : 0, dzj = j ? j.z - s.z : 0;
  const dj = j ? Math.hypot(dxj, dzj) : 999;
  s.vers = null; s.fuit = false;
  if (s.milieu === "eau" && !s.grotte && SV.monde.niveauMerActuel && !SV.monde.dansLEau(s.x, s.z)) {   // la mer s'est retirée : elle regagne doucement l'eau (jamais échouée sur le sable) (Codeur 98)
    let best = null;
    for (let r = 2; r <= 48 && !best; r += 2) for (let k = 0; k < 8; k++) { const a2 = k * 0.785 + 0.3, x = s.x + Math.sin(a2) * r, z = s.z + Math.cos(a2) * r; if (SV.monde.dansLEau(x, z) && SV.monde.hauteurSol(x, z) < SV.monde.niveauEau(x, z) - 0.2) { best = { x, z }; break; } }
    if (best) { const dx = best.x - s.x, dz = best.z - s.z, d = Math.hypot(dx, dz) || 1, v = Math.min(d, 2.2 * dt); s.x += dx / d * v; s.z += dz / d * v; s.cap = Math.atan2(dx, dz); s.etat = "marche"; s.cible = null; return 1; }
  }
  if (!s.cria && dj < 14 && (s.criT = (s.criT || 0) - dt) <= 0 && !(SV.nuit === true && !s.grotte && !S_NOCTURNES.includes(s.nom)) && typeof criSauvage === "function") { s.criT = 1.5 + Math.random(); s.cria = criSauvage(s.nom); }   // un petit cri quand on approche (une fois ; la limite de fréquence est dans sons.js)
  if (j && dj < 14 && typeof approcheEcarter === "function") { const ap = approcheEcarter(s, dt, dxj, dzj, dj); if (typeof ap === "number") return ap; }   // approche.js : s'écarte calmement si on court vers elle
  const car = typeof enBalade === "function" && enBalade() ? "calme" : s.caractere;   // balade tranquille : ni fuite ni approche
  if (car === "timide" && dj < (typeof approcheTimide === "function" ? approcheTimide(9) : 9)) {
    if (s_pas(s, -dxj, -dzj, s.vitFuite, dt)) { allure = 1.5; s.etat = "marche"; s.fuit = true; }
    else { s.cap = Math.atan2(-dxj, -dzj); }
    s.chrono = 0.5; s.cible = null; s.vers = null;
    if (allure) return allure;
  } else if (car === "curieuse" && dj < 18 && dj > 3.2 && !s.abriPt) {
    s.vers = true;
    if (s_pas(s, dxj, dzj, s.vit * 1.1, dt)) { s.etat = "marche"; return 1; }
  } else if (car === "curieuse" && dj <= 3.2 && !s.abriPt) {
    s.cap = Math.atan2(dxj, dzj); s.etat = "repos"; return 0;
  }
  const kc = s.actif ? 1.8 : s.lent ? 0.4 : 1, dm = s.actif ? 1.35 : s.lent ? 0.7 : 1;   // météo : plus actives, ou au ralenti
  if (s.abriPt) {   // elle va sous son arbre et y reste tant que la météo ne change pas
    const dx = s.abriPt.x - s.x, dz = s.abriPt.z - s.z;
    if (dx * dx + dz * dz > 0.25 && s_pas(s, dx, dz, s.vit * 1.1, dt * dm)) { s.etat = "marche"; return 1; }
    s.etat = "repos"; s.cible = null; s.chrono = 2; return 0;
  }
  if (s.jeu) {   // neige : roulade ou sauts (animés dans s_animer)
    s.jeu.t += dt;
    if (s.jeu.t >= s.jeu.dur) s.jeu = null; else { s.etat = "repos"; return 0; }
  } else if (s.reac === "neige" && s.glace && s.etat === "repos" && !s.fuit && (s.jeuAt -= dt) <= 0) {
    s.jeu = { type: Math.random() < 0.5 ? "roule" : "saute", t: 0, dur: 1.2 }; s.jeuAt = s_alea(4, 9); s.cible = null;
  }
  s.chrono -= dt * kc;
  if (s.etat === "repos") {
    if (s.milieu === "eau") allure = 0.25;
    if (s.chrono <= 0) {
      if (s_nouvelleCible(s)) { s.etat = "marche"; s.chrono = s_alea(4, 9); }
      else s.chrono = s_alea(1, 3);
    }
  } else {
    if (!s.cible || s.chrono <= 0) { s.etat = "repos"; s.chrono = s.milieu === "air" ? s_alea(0.3, 1.2) : s_alea(2, 6); s.cible = null; return allure; }
    const dx = s.cible.x - s.x, dz = s.cible.z - s.z;
    if (dx * dx + dz * dz < 0.3) { s.etat = "repos"; s.chrono = s.milieu === "air" ? s_alea(0.3, 1.2) : s_alea(2, 6); s.cible = null; return 0; }
    if (s_pas(s, dx, dz, s.vit, dt * dm)) allure = 1; else { s.cible = null; s.chrono = 0; }
  }
  return allure;
}

function s_animer(s, allure, t, dt, loin) {
  if (s.cap !== undefined && allure > 0) s.ang = s_lisser(s.ang, s.cap, dt * 6);
  else if (s.cap !== undefined && s.etat === "repos" && s.caractere === "curieuse" && !(typeof enBalade === "function" && enBalade())) s.ang = s_lisser(s.ang, s.cap, dt * 4);
  s.objet.rotation.y = s.ang;
  const c = s.corps;
  // au-delà de S_DIST_ANIM : plus d'animation pièce par pièce, une pose de repos prise une fois (la créature se déplace toujours)
  if (loin) {
    if (!s.poseLoin) { s.poseLoin = true; c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); animerModele(c, s.phase, "repos", 1); }
    s_placer(s, t, 0);
    return;
  }
  s.poseLoin = false;
  c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
  // loin ou invisible : l'appelant ne vient pas ici ; au-delà de S_DIST_ANIM, la pose de repos suffit
  let action, vit = 1;
  if (s.milieu === "eau") { action = "nage"; vit = 0.5 + allure; }
  else if (s.milieu === "air") { action = "vol"; }
  else if (allure > 0) { action = "marche"; vit = 0.8 + allure * 0.5; }
  else if (!s.grotte && SV.nuit === true && !S_NOCTURNES.includes(s.nom) && s.etat === "repos") { action = "dort"; }
  else action = "repos";
  animerModele(c, t + s.phase, action, vit);
  let saut = 0;
  if (s.jeu) {
    const k = Math.min(1, s.jeu.t / s.jeu.dur);
    if (s.jeu.type === "roule") { const th = k * 6.283; c.rotation.z = th; saut = Math.min(0.8, s.haut * 0.4 * (1 - Math.cos(th))); }
    else saut = Math.abs(Math.sin(k * Math.PI * 2)) * Math.min(0.7, 0.25 + s.haut * 0.3);
  }
  s_placer(s, t, saut);
}
const S_DIST_ANIM = 35;
function nocturneCarnet(nom) { return S_NOCTURNES.includes(nom); }

// ---------- interface ----------

function initSauvages(scene, monde, options) {
  SV.scene = scene; SV.monde = monde;
  Object.assign(SV.opt, options || {});
  if (SV.groupe && SV.groupe.parent) SV.groupe.parent.remove(SV.groupe);
  SV.ambiance = (options && options.ambiance) || null;
  SV.liste = []; SV.attente = [];
  s_construireTable(monde.zones || []);
  SV.groupe = new THREE.Group();
  SV.groupe.name = "sauvages";
  scene.add(SV.groupe);
  const zones = monde.zones || [];
  const part = Math.max(3, Math.floor(SV.opt.maximum / Math.max(1, zones.length)));
  for (const z of zones) {
    const n = Math.min(part, 4 + Math.floor(Math.random() * 5));
    for (let i = 0; i < n; i++) s_apparaitre(z, null);
  }
  s_initGrottes();
}

function s_zoneGrotte(element, niveaux, nom) { return { nom: "grotte", grotte: nom, element, niveaux: niveaux || [7, 12], rayon: 3, centre: { x: 0, z: 0 } }; }
function s_initGrottes() {
  if (typeof pointsGrotte !== "function" || SV.opt.grottes === 0) return;
  const quota = { "Pierre": 6, "Métal": 4, "Eau": 3 };
  for (const el in quota) {
    let pts = [];
    try { pts = pointsGrotte(el) || []; } catch (e) { pts = []; }
    pts = pts.slice().sort(() => Math.random() - 0.5);
    for (const p of pts.slice(0, quota[el])) {
      const r = s_apparaitre(s_zoneGrotte(el, p.niveaux, p.grotte), p);
      if (r) r.zone.element = el;
    }
  }
}

// Nombre de créatures dessinées selon la qualité (vieux Mac) : les plus proches d'abord ; les rares et celles qu'on observe,
// photographie ou combat (moins de 16 m, ou en combat) ne sont jamais retirées. Une créature en trop disparaît tout de suite
// seulement hors du champ de la caméra ; dans le champ, elle rétrécit en 0,4 s (ou réapparaît de même).
const S_DIST_AFFICHAGE = { basse: 45, moyenne: 60, haute: 70 };
// distance d'affichage selon la qualité en cours (appelée par appliquerQualite à chaque changement de qualité)
function majQualiteSauvages() {
  let q = "haute"; try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* haute */ }
  SV.opt.distanceAffichage = S_DIST_AFFICHAGE[q] || 70;
  s_horloge = 0;   // recalcul du plafond à la prochaine image
}
const S_MAX_DESSINEES = { basse: 20, moyenne: 32, haute: 48 };
const S_PROTEGEE_DIST = 16;
let s_frustum = null, s_pm = null, s_sph = null, s_horloge = 0;
function s_quota(dt, j) {
  const o = SV.opt;
  if (!j) { for (const s of SV.liste) if (s.fondu === undefined) s.fondu = 1; return; }
  s_horloge -= dt;
  if (s_horloge <= 0 && !s_enCombat()) {
    s_horloge = 0.25;
    let q = "haute"; try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* haute */ }
    const cap = S_MAX_DESSINEES[q] || 48;
    let cam = null; try { cam = typeof camera !== "undefined" ? camera : null; } catch (e) { cam = null; }
    if (cam && typeof THREE !== "undefined") {
      if (!s_frustum) { s_frustum = new THREE.Frustum(); s_pm = new THREE.Matrix4(); s_sph = new THREE.Sphere(); }
      cam.updateMatrixWorld(); s_pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); s_frustum.setFromProjectionMatrix(s_pm);
    }
    const dansZone = [];
    for (const s of SV.liste) {
      s.dist = Math.hypot(j.x - s.x, j.z - s.z);
      if (s.dist < o.distanceAffichage) dansZone.push(s);
      else s.voulu = true;   // loin : déjà caché par la distance ; prête à revenir
    }
    dansZone.sort((a, b) => s_cle(a) - s_cle(b));
    dansZone.forEach((s, i) => { s.voulu = i < cap || s_protegee(s); });
    for (const s of dansZone) {
      let dedans = true;
      if (s_frustum) { s_sph.center.set(s.x, (s.objet.position.y || 0) + (s.haut || 1) * 0.5, s.z); s_sph.radius = 3; dedans = s_frustum.intersectsSphere(s_sph); }
      s.dansChamp = dedans;
    }
  }
  const pasF = dt / 0.4;
  for (const s of SV.liste) {
    if (s.fondu === undefined) s.fondu = 1;
    const cible = s.voulu === false ? 0 : 1;
    if (s.fondu === cible) continue;
    if (!s.dansChamp && s.dist !== undefined && s.dist < o.distanceAffichage) s.fondu = cible;   // hors du champ : tout de suite
    else s.fondu = cible ? Math.min(1, s.fondu + pasF) : Math.max(0, s.fondu - pasF);
    const k = Math.max(0.02, s.fondu);
    if (s.objet.scale.x !== k) s.objet.scale.setScalar(k);
  }
}
function s_protegee(s) {
  if (s.rare || s.rare2) return true;
  if (s.dist < S_PROTEGEE_DIST) return true;
  try { if (typeof combat !== "undefined" && combat && combat.sauvage === s) return true; } catch (e) { /* rien */ }
  try { if (typeof OBS !== "undefined" && OBS.courant === s) return true; } catch (e) { /* rien */ }
  return false;
}
function s_cle(s) {   // petit = prioritaire ; celles déjà dessinées gardent leur place (évite le clignotement)
  let k = s.dist;
  if (s_protegee(s)) k -= 1000;
  else if (s.voulu !== false) k *= 0.85;
  return k;
}

function majSauvages(dt, t, joueurPos) {
  if (!SV.monde) return;
  const pas = Math.min(dt, 0.1);
  const o = SV.opt;
  SV.horlogeNuit = (SV.horlogeNuit || 0) - dt;
  if (SV.horlogeNuit <= 0) { SV.horlogeNuit = 2; SV.nuit = s_estNuit(); }
  const j = joueurPos ? { x: joueurPos.x, z: joueurPos.z } : null;
  s_quota(dt, j);
  for (const s of SV.liste) {
    const d = j ? Math.hypot(j.x - s.x, j.z - s.z) : 0;
    const visible = d < o.distanceAffichage && s.fondu > 0.02;
    s.objet.visible = visible;
    // seules les créatures proches projettent une ombre (rayon selon la qualité, ambiance.js ; marge de 4 m contre le clignotement)
    if (visible) {
      const ro = typeof window.rayonOmbreCreatures === "number" ? window.rayonOmbreCreatures : 32;
      const veut = s.ombre ? d < ro + 4 : d < ro;
      if (veut !== !!s.ombre) { s.ombre = veut; s.objet.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.userData.sansOmbre) m.castShadow = veut; }); }
    }
    if (s.majest && (s.vie -= dt) <= 0 && !s_enCombat() && d > 18) { s.partie = true; continue; }   // Codeur 247 : un majestueux ne reste que quelques minutes
    if (d > o.distanceMiseAJour) continue;
    if ((s.mt -= dt) <= 0) { s.mt = 1.2; s_reagir(s); }
    const allure = s_comportement(s, pas, j);
    if (visible) s_animer(s, allure, t, pas, d >= S_DIST_ANIM);
    // étiquette : créée à la demande, visible de près seulement
    if (d < o.distanceEtiquette) {
      if (s.etiquette && s.etiqBalade !== s_enBalade()) {   // le mode a changé : on refait l'étiquette
        s.objet.remove(s.etiquette); if (s.etiquette.material.map) s.etiquette.material.map.dispose(); s.etiquette.material.dispose(); s.etiquette = null;
      }
      if (!s.etiquette) {
        s.etiqBalade = s_enBalade();
        s.etiquette = s_etiquette(s.nom, s.niv, s.rare);
        s.etiquette.position.y = s.haut + 0.55;
        s.objet.add(s.etiquette);
      }
      s.etiquette.visible = true;
    } else if (s.etiquette) s.etiquette.visible = false;
  }
  for (const s of SV.liste.slice()) if (s.partie) { SV.liste.splice(SV.liste.indexOf(s), 1); s_detruire(s); SV.attente.push({ zone: s.zone, delai: s_alea(20, 60) }); }   // un majestueux repart (Codeur 247)
  // le jour, les noctambules loin du joueur rentrent se coucher (remplacés par d'autres)
  SV.derniereRelecture += dt;
  if (SV.derniereRelecture > 8) {
    SV.derniereRelecture = 0;
    if (s_estNuit() === false && j) {
      for (const s of SV.liste.slice()) {
        if (S_NOCTURNES.includes(s.nom) && !s.grotte && Math.hypot(j.x - s.x, j.z - s.z) > 35) {
          SV.liste.splice(SV.liste.indexOf(s), 1); s_detruire(s);
          SV.attente.push({ zone: s.zone, delai: s_alea(3, 12) });
        }
      }
    }
  }
  // réapparitions
  for (let i = SV.attente.length - 1; i >= 0; i--) {
    const a = SV.attente[i];
    a.delai -= dt;
    if (a.delai > 0) continue;
    if (a.zone.grotte) {   // grotte : on repose la créature sur un point de grotte, hors de vue du joueur
      let pts = [];
      try { pts = pointsGrotte(a.zone.element) || []; } catch (e) { pts = []; }
      pts = pts.filter(p => !j || Math.hypot(p.x - j.x, p.z - j.z) > 12);
      const p = pts.length ? s_choix(pts) : null;
      if (p && s_apparaitre(s_zoneGrotte(a.zone.element, p.niveaux, p.grotte), p)) SV.attente.splice(i, 1); else a.delai = 10;
      continue;
    }
    let fait = false;
    for (let essai = 0; essai < 6 && !fait; essai++) {
      const milieu = Math.random() < 0.25 && a.zone.element === "Eau" ? "eau" : "sol";
      const p = s_pointHabitat(a.zone, milieu);
      if (!p) continue;
      if (j && Math.hypot(p.x - j.x, p.z - j.z) < 30) continue;
      if (s_apparaitre(a.zone, null)) {
        const n = SV.liste[SV.liste.length - 1];
        if (j && Math.hypot(n.x - j.x, n.z - j.z) < 30) { s_detruire(n); SV.liste.pop(); continue; }
        fait = true;
      }
    }
    if (fait) SV.attente.splice(i, 1); else a.delai = 5;
  }
}

function sauvageProche(joueurPos) {
  let meilleure = null, md = SV.opt.rayonProche;
  if (!joueurPos) return null;
  for (const s of SV.liste) {
    const d = Math.hypot(joueurPos.x - s.x, joueurPos.z - s.z);
    if (d < md) { md = d; meilleure = s; }
  }
  return meilleure;   // {nom, niv, objet, rare, zone, ...} ou null
}

function s_detruire(s) {
  s.retiree = true;
  if (s.objet.parent) s.objet.parent.remove(s.objet);
  s.objet.traverse(o => {
    if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose();
    if (o.isSprite && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
  });
}

function retirerSauvage(s) {
  if (s && !SV.liste.includes(s)) s = SV.liste.find(x => x.objet === s || x.objet === (s && s.objet));
  if (!s) return;
  const i = SV.liste.indexOf(s);
  if (i < 0) return;
  SV.liste.splice(i, 1);
  s_detruire(s);
  SV.attente.push({ zone: s.zone, delai: s_alea(SV.opt.delaiMin, SV.opt.delaiMax) });
}
// pour la carte des habitats du carnet (carnet.js) : [{ zone, noms: [nom...], rares2: [nom...] }] dans l'ordre de monde.zones ; grandes formes comprises
function habitatsCarnet() {
  if (!SV.table || !SV.monde) return [];
  return (SV.monde.zones || []).map(z => {
    const noms = [], rares2 = [];
    for (const c of SV.table.get(z.nom) || []) {
      noms.push(c.nom);
      if (c.evolue_en && FICHE[c.evolue_en]) noms.push(c.evolue_en);
    }
    for (const c of (SV.majest && SV.majest.get(z.nom)) || []) { noms.push(c.nom); if (c.evolue_en && FICHE[c.evolue_en]) noms.push(c.evolue_en); }   // Codeur 247 : majestueux (petit et jeune)
    for (const n in S_RARES2) if (S_RARES2[n].includes(z.nom) && FICHE[n]) { noms.push(n); rares2.push(n); }
    return { zone: z.nom, noms: noms.filter((n, i) => noms.indexOf(n) === i), rares2 };
  });
}
function listeSauvages() { return SV.liste; }   // pour les essais
