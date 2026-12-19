// Règles du jeu en JavaScript pur (pas de 3D, pas d'interface). Voir A-FAIRE.md (Créatures, Combats, Progression).
// Charger APRÈS creatures.js (ATTAQUES, CREATURES). N'utilise rien de jeu.js : peut être chargé avant ou après.
// Hasard : chaque fonction qui tire au sort accepte en dernier paramètre `rng` (fonction () => nombre dans [0,1[), Math.random par défaut.
//
// ===================== INTERFACE (comment jeu.js appelle regles.js) =====================
// Créature = { nom, niv, xp, pv, attaques, + champs facultatifs ajoutés ici :
//   amitie (0-255), surnom, rare (true), accessoire (id), objetTenu (nom), dernierCalin (ms) }
// Partie  = { equipe, paniers, + facultatifs : enclos[], pieces, insignes[] (noms), trophees[] (ids), stats{} }
//
// AMITIÉ
//   gagnerAmitie(c, raison) -> gain (nombre)   raison : "marche" (+1, à appeler tous les ~100 pas), "combat" (+3, fin de combat gagné),
//                                              "nourrir" (+5), "calin" (+8), "soin" (+3), "ko" (-2). Reste entre 0 et 255.
//   bonusAmitie(c) -> { degats, esquiveKO }    degats : multiplicateur (1 à 1,10) à mettre sur les dégâts infligés ;
//                                              esquiveKO : chance (0 à 0,20) de rester à 1 PV au lieu d'être K.-O.
//   tenteEsquiveKO(c, rng) -> vrai/faux        à appeler quand c.pv tombe à 0 ; si vrai : c.pv = 1 (déjà fait)
//   humeur(c) -> "contente" | "calme" | "boude"
// NOURRIR, CÂLINS
//   FRUITS (données)    nourrir(c, fruit) -> { ok, soin, amitie, message }   fruit = nom ("Pomme") ou { soin }
//   calin(c, maintenant?) -> { ok, amitie, attenteMs, message }   une fois par minute au plus (maintenant = Date.now() par défaut)
// SURNOM
//   donnerSurnom(c, texte) -> surnom enregistré (texte nettoyé, 12 max) ou null si vide (le surnom est alors effacé)
//   nomAffiche(c) -> surnom ou nom
// COULEURS RARES
//   tirerCouleurRare(rng) -> vrai 1 fois sur 200      marquerRare(c, rng?) -> c ; si tirage gagnant, c.rare = true
//   couleurRare(element) -> nombre 0xRRGGBB (autre couleur naturelle) pour modeles.js ; COULEURS_RARES (données)
// ACCESSOIRES
//   ACCESSOIRES (liste {id, nom, emplacement, couleur, texte})   equiper(c, idOuNom | null) -> vrai/faux ; c.accessoire = id
// BÉBÉS
//   r_familleDe(nom) -> nom de la petite forme de la famille       peutAvoirBebe(a, b) -> vrai/faux
//   bebe(a, b, rng) -> nouvelle créature niv. 1 (peut hériter de l'attaque à elle d'un parent, de la couleur rare plus souvent)
//   (le jeu décide du délai entre deux bébés, et de l'enclos)
// MÉTÉO DE COMBAT
//   modifMeteo(element, meteo) -> multiplicateur ; meteo : "pluie" "soleil" "neige" "orage" "vent" (autre/null -> 1)
//   À multiplier avec les dégâts d'une attaque dont c'est l'élément (at.element).
// OBJETS TENUS
//   OBJETS_TENUS (données)   tenirObjet(c, nom|null) -> vrai/faux (c.objetTenu)
//   effetObjetTenu(c, moment) -> effet ou null. Moments : "degats-donnes", "degats-recus", "vitesse", "apres-coup", "ko", "fin-de-tour".
//     effets : { type:"mult", stat:"attaque"|"defense"|"vitesse", valeur }  -> multiplier la statistique
//              { type:"soin", pv, consomme }                                   -> c.pv = min(max, c.pv + pv)
//              { type:"resteUnPV", consomme }                                  -> c.pv = 1 au lieu du K.-O.
//     si effet.consomme : le jeu fait c.objetTenu = null après l'avoir appliqué. La fonction ne modifie jamais c.
// ATTAQUES DE ZONE (2 contre 2)
//   estAttaqueDeZone(nomAttaque) -> vrai/faux      multZone(nomAttaque, nbCibles) -> 0,75 si zone et plus d'une cible, sinon 1
//   ciblesAttaque(nomAttaque, adversaires, cibleChoisie) -> liste des cibles vivantes touchées
// COMBAT 2 CONTRE 2
//   ordreDuTour(combattants, rng) -> tableau trié. combattant = { id?, vitesse, priorite? (0 par défaut, 1 = « frappe toujours en premier »), pv? }
//                                    les K.-O. (pv <= 0) sont retirés ; égalité de vitesse : tirage au sort.
//   choixCibleAdversaire(attaquant, adversaires, attaque, rng) -> l'élément de `adversaires` visé par l'IA
//                                    adversaires = [{ element, pv, pvMax }], attaque = nom ou fiche d'ATTAQUES.
// OUBLIER UNE ATTAQUE
//   apprendreAttaque(c, nouvelle) -> { appris:true } | { deja:true } | { doitChoisir:true, options:[4 anciennes + nouvelle], nouvelle }
//   oublierAttaque(c, laquelle, nouvelle) -> { ok, oubliee, appris } ; laquelle = nom ou indice ; laquelle === nouvelle : on renonce.
//   (jeu.js : ne plus faire c.attaques = attaquesConnues(...) quand un choix est en attente ; ne garder que les nouvelles à proposer.)
// TOUR DES DÉFIS
//   equipeTour(etage) -> tableau de créatures complètes (étage 1 à 50, toujours la même équipe pour un étage)
//   recompenseTour(etage) -> pièces
// TROPHÉES
//   TROPHEES (données {id, nom, texte, test(partie)})   verifierTrophees(partie) -> nouveaux trophées [{id, nom, texte}] (et les enregistre)
//   initStats(partie) -> partie.stats complété   compter(partie, cle, n = 1) pour les compteurs.
//   Compteurs partie.stats : capturees, combatsGagnes, evolutions, raresTrouvees, bebes, surnoms, calins, accessoires, etageTour (meilleur),
//     piecesGagnees, zonesVisitees (tableau de noms de ZONES), especesCapturees (tableau). Insignes : partie.insignes (tableau).
//   ZONES = les 12 zones de HABITATS.md.
// RIVAL (gentil)
//   RIVAL = { nom, phrases }   equipeRival(nbInsignes, choixDepartJoueur) -> tableau de créatures (le rival a le départ fort contre celui du joueur)
// PIÈCES
//   recompenseCombat(niveauAdversaire, estDresseur) -> nombre de pièces
// =========================================================================================

"use strict";

// ---------- aides internes ----------

function r_hasard(rng) { return typeof rng === "function" ? rng : Math.random; }
function r_borne(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r_norm(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }
// petit hasard fixe (graine) pour les équipes qui doivent rester les mêmes
function r_graine(n) { let s = (n * 2654435761 + 12345) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

let r_index = null;
function r_fiche(nom) {
  if (!r_index) r_index = Object.fromEntries(CREATURES.map(f => [f.nom, f]));
  return r_index[nom] || null;
}
function r_statsC(c) {
  const b = r_fiche(c.nom).stats, n = c.niv;
  return {
    pv: Math.floor(2 * b.pv * n / 100) + n + 10,
    attaque: Math.floor(2 * b.attaque * n / 100) + 5,
    defense: Math.floor(2 * b.defense * n / 100) + 5,
    vitesse: Math.floor(2 * b.vitesse * n / 100) + 5,
  };
}
function r_attaquesNiv(nom, niv) {
  const f = r_fiche(nom);
  let liste = f.attaques.filter(([n]) => n <= niv).map(([, a]) => a);
  const grande = liste.find(a => ATTAQUES[a].puissance === 90);
  if (grande) liste = liste.filter(a => !((f.elements || [f.element]).includes(ATTAQUES[a].element) && ATTAQUES[a].puissance === 40));
  return [...new Set(liste)].slice(-4);
}
function r_creer(nom, niv) {
  // si le niveau dépasse celui de l'évolution, on prend directement la forme qui va avec (2, 3 ou 4 stades : formeAuNiveau, creatures.js)
  // (créature NEUVE seulement : une créature d'une sauvegarde n'évolue jamais au chargement, seulement quand elle gagne un niveau)
  const f = r_fiche(formeAuNiveau(nom, niv));
  const c = { nom: f.nom, niv, xp: 0, attaques: r_attaquesNiv(f.nom, niv), amitie: 70 };
  c.pv = r_statsC(c).pv;
  return c;
}
const R_ELEMENTS_FORT = {
  "Feu": ["Plante", "Métal"], "Eau": ["Feu", "Pierre"], "Plante": ["Eau", "Terre"],
  "Pierre": ["Glace", "Électrique"], "Terre": ["Feu", "Électrique"], "Air": ["Terre", "Métal"],
  "Électrique": ["Eau", "Air"], "Métal": ["Pierre", "Glace"], "Glace": ["Plante", "Air"],
};
function r_eff(element, cible) {
  if (Array.isArray(cible)) return cible.reduce((m, e) => m * r_eff(element, e), 1);
  if (!R_ELEMENTS_FORT[element]) return 1;
  if (R_ELEMENTS_FORT[element].includes(cible)) return 2;
  if (R_ELEMENTS_FORT[cible] && R_ELEMENTS_FORT[cible].includes(element)) return 0.5;
  return 1;
}
function r_attaque(a) { return typeof a === "string" ? ATTAQUES[a] : a; }

// ---------- amitié ----------

const R_GAINS_AMITIE = { marche: 1, combat: 3, nourrir: 5, calin: 8, soin: 3, ko: -2 };
function r_amitie(c) { return typeof c.amitie === "number" ? c.amitie : 70; }

function gagnerAmitie(c, raison) {
  const g = R_GAINS_AMITIE[raison];
  if (g === undefined) return 0;
  const avant = r_amitie(c);
  c.amitie = r_borne(avant + g, 0, 255);
  return c.amitie - avant;
}
function bonusAmitie(c) {
  const a = r_amitie(c);
  const degats = a <= 100 ? 1 : 1 + 0.10 * (a - 100) / 155;           // jusqu'à +10 %
  const esquiveKO = a < 200 ? 0 : 0.20 * (a - 200) / 55;                // jusqu'à 20 %
  return { degats: Math.round(degats * 1000) / 1000, esquiveKO: Math.round(esquiveKO * 1000) / 1000 };
}
function tenteEsquiveKO(c, rng) {
  if (c.pv > 0) return false;
  if (r_hasard(rng)() < bonusAmitie(c).esquiveKO) { c.pv = 1; return true; }
  return false;
}
function humeur(c) {
  const a = r_amitie(c);
  return a >= 150 ? "contente" : a >= 60 ? "calme" : "boude";
}

// ---------- nourrir et câlins ----------

const FRUITS = {
  "Pomme": { soin: 20 }, "Poire": { soin: 20 }, "Cerise": { soin: 10 }, "Mûre": { soin: 10 },
  "Myrtille": { soin: 15 }, "Fraise": { soin: 15 }, "Pêche": { soin: 30 }, "Noisette": { soin: 10 },
};
function nourrir(c, fruit) {
  const f = typeof fruit === "string" ? FRUITS[fruit] : fruit;
  if (!f || typeof f.soin !== "number") return { ok: false, soin: 0, amitie: 0, message: "Ce n'est pas un fruit que " + nomAffiche(c) + " aime." };
  if (c.pv <= 0) return { ok: false, soin: 0, amitie: 0, message: nomAffiche(c) + " est trop fatiguée pour manger. Il faut d'abord la soigner." };
  const max = r_statsC(c).pv, avant = c.pv;
  c.pv = Math.min(max, c.pv + f.soin);
  const amitie = gagnerAmitie(c, "nourrir");
  return { ok: true, soin: c.pv - avant, amitie, message: nomAffiche(c) + " croque le fruit avec plaisir !" };
}
const R_DELAI_CALIN = 60000;
function calin(c, maintenant) {
  const t = typeof maintenant === "number" ? maintenant : Date.now();
  const dernier = typeof c.dernierCalin === "number" ? c.dernierCalin : -Infinity;
  if (t - dernier < R_DELAI_CALIN) {
    return { ok: false, amitie: 0, attenteMs: R_DELAI_CALIN - (t - dernier), message: nomAffiche(c) + " a déjà eu son câlin, laisse-la souffler un peu." };
  }
  c.dernierCalin = t;
  return { ok: true, amitie: gagnerAmitie(c, "calin"), attenteMs: 0, message: nomAffiche(c) + " se blottit contre toi, toute contente." };
}

// ---------- surnom ----------

function donnerSurnom(c, texte) {
  let s = String(texte == null ? "" : texte).normalize("NFC");
  s = s.replace(/[^\p{L}\p{N} '\-]/gu, "").replace(/\s+/g, " ").trim();
  s = Array.from(s).slice(0, 12).join("").trim();
  if (!s) { delete c.surnom; return null; }
  c.surnom = s;
  return s;
}
function nomAffiche(c) { return c.surnom || c.nom; }

// ---------- couleurs rares ----------

const COULEURS_RARES = {
  "Feu": 0xf0d9a8,        // pelage crème clair, comme un animal albinos
  "Eau": 0xe591b4,        // rose, comme certains poissons
  "Plante": 0xd9a636,     // feuilles d'automne
  "Pierre": 0xc8b48c,     // grès clair
  "Terre": 0x4a3a2c,      // brun très foncé (mélanisme)
  "Air": 0xf4d36b,        // plumage jaune paille
  "Électrique": 0x7a8fd6, // bleu-violet
  "Métal": 0xc98f5a,      // cuivré
  "Glace": 0x9ad0e8,      // bleu glacier
};
function tirerCouleurRare(rng) { return r_hasard(rng)() < 1 / 200; }
function marquerRare(c, rng) { if (tirerCouleurRare(rng)) c.rare = true; return c; }
function couleurRare(element) { return COULEURS_RARES[element] !== undefined ? COULEURS_RARES[element] : 0xd9a636; }

// ---------- accessoires ----------

const ACCESSOIRES = [
  { id: "noeud", nom: "Nœud", emplacement: "tete", couleur: 0xe86a92, texte: "un joli nœud rose sur la tête" },
  { id: "foulard", nom: "Foulard", emplacement: "cou", couleur: 0xd8443a, texte: "un foulard rouge autour du cou" },
  { id: "petit-chapeau", nom: "Petit chapeau", emplacement: "tete", couleur: 0xc9a05a, texte: "un petit chapeau de paille" },
  { id: "collier-fleurs", nom: "Collier de fleurs", emplacement: "cou", couleur: 0xf2a6c8, texte: "un collier de fleurs des champs" },
  { id: "bandeau", nom: "Bandeau", emplacement: "tete", couleur: 0x3a86d8, texte: "un bandeau bleu" },
  { id: "clochette", nom: "Clochette", emplacement: "cou", couleur: 0xe2b23a, texte: "une petite clochette dorée" },
  { id: "lunettes-soleil", nom: "Lunettes rondes", emplacement: "tete", couleur: 0x3a3a4a, texte: "de drôles de lunettes rondes" },
  { id: "couronne-feuilles", nom: "Couronne de feuilles", emplacement: "tete", couleur: 0x4fae46, texte: "une couronne de feuilles" },
];
function equiper(c, accessoire) {
  if (accessoire == null || accessoire === "") { delete c.accessoire; return true; }
  const k = r_norm(accessoire);
  const a = ACCESSOIRES.find(x => x.id === accessoire || r_norm(x.nom) === k || r_norm(x.id) === k);
  if (!a) return false;
  c.accessoire = a.id;
  return true;
}

// ---------- bébés ----------

// Codeur 260 : renommée (r_familleDe) car modeles.js a sa propre familleDe(nom) -> { petite, stade, nb } ; chargée après lui, celle-ci l'écrasait et TOUS les modèles 3D du jeu devenaient le modèle de secours
function r_familleDe(nom) {
  const f = r_fiche(nom);
  if (!f) return null;
  return formeDeBase(nom);   // Codeur 247 : jusqu'à 4 stades
}
function peutAvoirBebe(a, b) {
  if (!a || !b || a === b) return false;
  const fa = r_familleDe(a.nom), fb = r_familleDe(b.nom);
  return !!fa && fa === fb;
}
function bebe(a, b, rng) {
  const h = r_hasard(rng);
  const nom = r_familleDe(a.nom);
  const petit = r_creer(nom, 1);
  petit.amitie = 100;
  petit.pv = r_statsC(petit).pv;
  // peut hériter de l'attaque à elle (puissance 75) d'un parent qui la connaît
  const heritables = [];
  for (const p of [a, b]) for (const at of p.attaques || []) {
    if (ATTAQUES[at] && ATTAQUES[at].puissance === 75 && !heritables.includes(at)) heritables.push(at);
  }
  if (heritables.length && h() < 0.5) {
    const at = heritables[Math.floor(h() * heritables.length)];
    if (!petit.attaques.includes(at) && petit.attaques.length < 4) petit.attaques.push(at);
  }
  const chanceRare = (a.rare || b.rare) ? 1 / 50 : 1 / 200;
  if (h() < chanceRare) petit.rare = true;
  return petit;
}

// ---------- météo de combat ----------

const R_METEO = { pluie: { "Eau": 1.5, "Feu": 0.5 }, soleil: { "Feu": 1.5, "Eau": 0.5 }, neige: { "Glace": 1.5 }, orage: { "Électrique": 1.5 }, vent: { "Air": 1.5 } };
function modifMeteo(element, meteo) {
  const m = R_METEO[r_norm(meteo)];
  return (m && m[element]) || 1;
}

// ---------- objets tenus ----------

const OBJETS_TENUS = {
  "Baie de soin": { nom: "Baie de soin", texte: "soigne 30 % des PV quand il en reste moins de 25 %, une seule fois" },
  "Bandeau": { nom: "Bandeau", texte: "l'Attaque monte de 10 %" },
  "Coussin dur": { nom: "Coussin dur", texte: "la Défense monte de 10 %" },
  "Plume légère": { nom: "Plume légère", texte: "la Vitesse monte de 10 %" },
  "Pelote porte-bonheur": { nom: "Pelote porte-bonheur", texte: "reste à 1 PV au lieu d'être K.-O., une seule fois" },
  "Pot de miel": { nom: "Pot de miel", texte: "soigne un peu à la fin de chaque tour (1/16 des PV)" },
};
function tenirObjet(c, nom) {
  if (nom == null) { delete c.objetTenu; return true; }
  if (!OBJETS_TENUS[nom]) return false;
  c.objetTenu = nom;
  return true;
}
function effetObjetTenu(c, moment) {
  const o = c && c.objetTenu;
  if (!o || !OBJETS_TENUS[o]) return null;
  const max = r_fiche(c.nom) ? r_statsC(c).pv : c.pv;
  switch (o) {
    case "Baie de soin":
      if (moment === "apres-coup" && c.pv > 0 && c.pv < max * 0.25) return { type: "soin", pv: Math.max(1, Math.floor(max * 0.3)), consomme: true };
      return null;
    case "Bandeau": return moment === "degats-donnes" ? { type: "mult", stat: "attaque", valeur: 1.1 } : null;
    case "Coussin dur": return moment === "degats-recus" ? { type: "mult", stat: "defense", valeur: 1.1 } : null;
    case "Plume légère": return moment === "vitesse" ? { type: "mult", stat: "vitesse", valeur: 1.1 } : null;
    case "Pelote porte-bonheur": return moment === "ko" ? { type: "resteUnPV", consomme: true } : null;
    case "Pot de miel":
      if (moment === "fin-de-tour" && c.pv > 0 && c.pv < max) return { type: "soin", pv: Math.max(1, Math.floor(max / 16)), consomme: false };
      return null;
  }
  return null;
}

// ---------- attaques de zone ----------

const R_ATTAQUES_ZONE = ["Tremblement de terre", "Grand souffle", "Tempête de neige"];
function estAttaqueDeZone(nomAttaque) { return R_ATTAQUES_ZONE.includes(nomAttaque); }
function multZone(nomAttaque, nbCibles) { return estAttaqueDeZone(nomAttaque) && nbCibles > 1 ? 0.75 : 1; }
function ciblesAttaque(nomAttaque, adversaires, cibleChoisie) {
  const vivants = (adversaires || []).filter(x => x && x.pv > 0);
  if (estAttaqueDeZone(nomAttaque)) return vivants;
  if (cibleChoisie && cibleChoisie.pv > 0) return [cibleChoisie];
  return vivants.length ? [vivants[0]] : [];
}

// ---------- combat à deux contre deux ----------

function ordreDuTour(combattants, rng) {
  const h = r_hasard(rng);
  return combattants
    .filter(x => x && !(typeof x.pv === "number" && x.pv <= 0))
    .map(x => ({ x, t: h() }))
    .sort((p, q) => ((q.x.priorite || 0) - (p.x.priorite || 0)) || ((q.x.vitesse || 0) - (p.x.vitesse || 0)) || (p.t - q.t))
    .map(p => p.x);
}
function choixCibleAdversaire(attaquant, adversaires, attaque, rng) {
  const h = r_hasard(rng);
  const vivants = (adversaires || []).filter(x => x && x.pv > 0);
  if (!vivants.length) return null;
  const at = r_attaque(attaque);
  const poids = vivants.map(v => {
    let p = 2;
    if (at && at.puissance && at.element) { const e = r_eff(at.element, v.element); p = e > 1 ? 4 : e < 1 ? 1 : 2; }
    if (v.pvMax && v.pv / v.pvMax < 0.5) p += 1;
    return p;
  });
  let t = h() * poids.reduce((s, p) => s + p, 0);
  for (let i = 0; i < vivants.length; i++) { t -= poids[i]; if (t < 0) return vivants[i]; }
  return vivants[vivants.length - 1];
}

// ---------- oublier une attaque ----------

function apprendreAttaque(c, nouvelle) {
  if (c.attaques.includes(nouvelle)) return { deja: true };
  if (c.attaques.length < 4) { c.attaques.push(nouvelle); return { appris: true }; }
  return { doitChoisir: true, options: [...c.attaques, nouvelle], nouvelle };
}
function oublierAttaque(c, laquelle, nouvelle) {
  if (laquelle === nouvelle) return { ok: true, oubliee: nouvelle, appris: false };
  const i = typeof laquelle === "number" ? laquelle : c.attaques.indexOf(laquelle);
  if (i < 0 || i >= c.attaques.length || c.attaques.includes(nouvelle)) return { ok: false, oubliee: null, appris: false };
  const oubliee = c.attaques[i];
  c.attaques[i] = nouvelle;
  return { ok: true, oubliee, appris: true };
}

// ---------- tour des défis ----------

const R_DEPARTS = ["Tisonnet", "Ondrel", "Pousselin"];
function r_petitesFormes() { return CREATURES.filter(f => petiteCourante(f) && !R_DEPARTS.includes(f.nom)); }
function equipeTour(etage) {
  const e = r_borne(Math.round(etage) || 1, 1, 50);
  const h = r_graine(e * 97 + 13);
  const boss = e % 10 === 0;
  const taille = r_borne(1 + Math.floor(e / 10), 1, 6);
  const niveau = 5 + Math.round(e * 0.9) + (boss ? 3 : 0);
  const choix = r_petitesFormes();
  const equipe = [];
  const pris = new Set();
  while (equipe.length < taille) {
    const f = choix[Math.floor(h() * choix.length)];
    if (pris.has(f.nom)) continue;
    pris.add(f.nom);
    const niv = r_borne(niveau - 1 + Math.floor(h() * 3), 2, 60);
    const c = r_creer(f.nom, niv);
    c.amitie = 0;
    equipe.push(c);
  }
  return equipe;
}
function recompenseTour(etage) {
  const e = r_borne(Math.round(etage) || 1, 1, 50);
  return 30 + e * 12 + (e % 10 === 0 ? 150 : 0);
}

// ---------- trophées ----------

const ZONES_MONDE1 = [
  "Le pré", "La forêt", "L'étang et la rivière", "La plage", "Les rochers et la montagne", "Les dunes",
  "Les champs de terre", "La neige", "La terre volcanique", "Les hauts plateaux des orages", "Les falaises du vent", "La vieille mine",
];
// Codeur 386 : ZONES = les noms (affichés) des zones du monde ACTIF, DANS L'ORDRE de monde.zones (jeu.js lit ZONES[i] pour la zone numéro i).
// Monde 1 (pas de monde.profil) : exactement ZONES_MONDE1, comme avant. Monde « profil » : monde.profil.zonesNoms (un nom par zone de monde.zones).
// ZONES est un Proxy qui lit la liste du monde actif à chaque accès (length, index, every, includes, forEach...) : aucun autre fichier à changer.
function zonesActives() {
  try { const P = typeof monde !== "undefined" && monde ? monde.profil : null; if (P && Array.isArray(P.zonesNoms)) return P.zonesNoms; } catch (e) { /* monde pas encore construit : monde 1 */ }
  return ZONES_MONDE1;
}
const ZONES = new Proxy(ZONES_MONDE1, {
  get(t, k) { return Reflect.get(zonesActives(), k); },
  has(t, k) { return Reflect.has(zonesActives(), k); },
  ownKeys() { return Reflect.ownKeys(zonesActives()); },
  getOwnPropertyDescriptor(t, k) { const d = Reflect.getOwnPropertyDescriptor(zonesActives(), k); if (d && k !== "length") d.configurable = true; return d; },
});
function initStats(partie) {
  const s = partie.stats || (partie.stats = {});
  for (const k of ["capturees", "combatsGagnes", "evolutions", "raresTrouvees", "bebes", "surnoms", "calins", "accessoires", "etageTour", "piecesGagnees"]) {
    if (typeof s[k] !== "number") s[k] = 0;
  }
  for (const k of ["zonesVisitees", "especesCapturees"]) if (!Array.isArray(s[k])) s[k] = [];
  return s;
}
function compter(partie, cle, n) {
  const s = initStats(partie);
  s[cle] = (s[cle] || 0) + (n === undefined ? 1 : n);
  return s[cle];
}
function r_toutes(partie) { return [...(partie.equipe || []), ...(partie.enclos || [])]; }
function r_rares2(partie) {   // combien des huit rares à deux éléments ont été capturées (ou sont dans l'équipe ou l'enclos)
  const vues = new Set([...(partie.stats.especesCapturees || []), ...r_toutes(partie).map(c => c.nom)]);
  return CREATURES.filter(c => c.rare2 && vues.has(c.nom)).length;
}
const TROPHEES = [
  { id: "premiere-capture", nom: "Première rencontre", texte: "Attraper sa première créature", test: p => p.stats.capturees >= 1 },
  { id: "capturees-10", nom: "Début de collection", texte: "Attraper 10 créatures", test: p => p.stats.capturees >= 10 },
  { id: "capturees-50", nom: "Belle collection", texte: "Attraper 50 créatures", test: p => p.stats.capturees >= 50 },
  { id: "especes-20", nom: "Curieuse nature", texte: "Attraper 20 espèces différentes", test: p => p.stats.especesCapturees.length >= 20 },
  { id: "combats-10", nom: "Bon début", texte: "Gagner 10 combats", test: p => p.stats.combatsGagnes >= 10 },
  { id: "combats-100", nom: "Cent victoires", texte: "Gagner 100 combats", test: p => p.stats.combatsGagnes >= 100 },
  { id: "zones-toutes", nom: "Tour du monde", texte: "Visiter toutes les zones", test: p => ZONES.every(z => p.stats.zonesVisitees.includes(z)) },
  { id: "insigne-1", nom: "Première médaille", texte: "Gagner une médaille", test: p => (p.insignes || []).length >= 1 },
  { id: "insignes-9", nom: "Les neuf médailles", texte: "Gagner les 9 médailles", test: p => (p.insignes || []).length >= 9 },
  { id: "premiere-evolution", nom: "Elle a grandi !", texte: "Voir une créature évoluer", test: p => p.stats.evolutions >= 1 },
  { id: "premiere-rare", nom: "Couleur rare", texte: "Trouver une créature d'une couleur rare", test: p => p.stats.raresTrouvees >= 1 || r_toutes(p).some(c => c.rare) },
  { id: "premiere-rare2", nom: "Première rare", texte: "Attraper une des huit créatures rares à deux éléments", test: p => r_rares2(p) >= 1 },
  { id: "toutes-rares2", nom: "Toutes les rares", texte: "Attraper les 8 créatures rares à deux éléments", test: p => r_rares2(p) >= 8 },
  { id: "premier-bebe", nom: "Un petit nouveau", texte: "Voir naître un bébé à l'enclos", test: p => p.stats.bebes >= 1 },
  { id: "premier-surnom", nom: "Joli nom", texte: "Donner un surnom à une créature", test: p => p.stats.surnoms >= 1 || r_toutes(p).some(c => c.surnom) },
  { id: "premier-accessoire", nom: "Bien habillée", texte: "Mettre un accessoire à une créature", test: p => p.stats.accessoires >= 1 || r_toutes(p).some(c => c.accessoire) },
  { id: "meilleure-amie", nom: "Amitié au maximum", texte: "Une créature qui t'adore au maximum", test: p => r_toutes(p).some(c => r_amitie(c) >= 255) },
  { id: "calins-50", nom: "Câlins à gogo", texte: "Faire 50 câlins", test: p => p.stats.calins >= 50 },
  { id: "equipe-complete", nom: "Équipe au complet", texte: "Avoir 6 créatures dans l'équipe", test: p => (p.equipe || []).length >= 6 },
  { id: "niveau-30", nom: "Bien entraînée", texte: "Une créature de niveau 30", test: p => r_toutes(p).some(c => c.niv >= 30) },
  { id: "tour-10", nom: "Dixième étage", texte: "Atteindre l'étage 10 de la tour des défis", test: p => p.stats.etageTour >= 10 },
  { id: "tour-50", nom: "Sommet de la tour", texte: "Atteindre l'étage 50 de la tour des défis", test: p => p.stats.etageTour >= 50 },
  { id: "naturaliste", nom: "Naturaliste", texte: "Découvrir 50 notes d'observation dans le carnet", test: p => { let n = 0; const o = p.observations || {}; for (const k in o) if (Array.isArray(o[k])) n += o[k].length; return n >= 50; } },
  { id: "panneaux-nature", nom: "Amie ou ami de la nature", texte: "Lire tous les panneaux nature", test: p => typeof panneauxToutLus === "function" && panneauxToutLus(p) },
  { id: "bon-flair", nom: "Bon flair", texte: "Reconnaître les 14 traces d'animaux", test: p => typeof tracesCompletes === "function" && tracesCompletes(p) },
  { id: "herbier-complet", nom: "Herbier complet", texte: "Trouver les 36 plantes de l'herbier", test: p => typeof herbierComplet === "function" && herbierComplet(p) },
  { id: "photographe-talent", nom: "Photographe de talent", texte: "Une photo à 5 étoiles au concours photo", test: p => !!(p.concoursPhoto && p.concoursPhoto.cinq >= 1) },
  { id: "gardiens-nature", nom: "Gardiens de la nature", texte: "Finir la suite d'histoire des gardiens de la nature", test: p => !!(p.gardiens && p.gardiens.fini) },
  { id: "petit-planteur", nom: "Replanter les arbres", texte: "Replanter les 5 essences de la pépinière (chêne, hêtre, noisetier, châtaignier, érable)", test: p => typeof pepiniereComplete === "function" && pepiniereComplete(p) },
  { id: "petit-jardinier", nom: "Jardin du potager", texte: "Récolter au potager au printemps, en été et en automne", test: p => typeof potagerComplet === "function" && potagerComplet(p) },
  { id: "pro-compost-tri", nom: "Pro du compost et du tri", texte: "Faire du terreau avec le compost et bien trier 10 objets", test: p => typeof compostComplet === "function" && compostComplet(p) },
  { id: "petit-fermier", nom: "Soins de la ferme", texte: "Prendre soin des animaux de la ferme pendant 5 jours", test: p => typeof fermeComplete === "function" && fermeComplete(p) },
  { id: "ami-pollinisateurs", nom: "Amitié des pollinisateurs", texte: "Observer les 5 pollinisateurs, comprendre la pollinisation, jouer au jeu des fleurs et visiter le rucher", test: p => typeof abeillesComplet === "function" && abeillesComplet(p) },
  { id: "explorateur-sol", nom: "Explorer le sol", texte: "Observer les 5 petites bêtes du sol (ver de terre, cloporte, iule, escargot, carabe) sous la planche et la pierre plate", test: p => typeof solComplet === "function" && solComplet(p) },
  { id: "explorateur-mare", nom: "Secrets de la mare", texte: "Observer 5 petites bêtes de la mare (gerris, notonecte, larve de libellule, têtard, triton, limnée, daphnie) avec l'épuisette et le bac, puis les remettre à l'eau", test: p => typeof mareComplet === "function" && mareComplet(p) },
  { id: "chaine-mare", nom: "Chaînes de la mare", texte: "Poser au moins 3 chaînes différentes de « qui se nourrit de qui » à la mare (du Soleil au héron), réussir le défi des 5 maillons et lire la fiche « Et si une espèce disparaît ? »", test: p => typeof chaineComplet === "function" && chaineComplet(p) },
  { id: "petit-pisteur", nom: "Sur la piste des animaux", texte: "Suivre les 5 pistes d'empreintes de l'étang (renard, chevreuil, lièvre, sanglier, héron) jusqu'à apercevoir chaque animal de loin, sans le déranger", test: p => typeof empreintesComplet === "function" && empreintesComplet(p) },
  { id: "pluviometre", nom: "Pluie au pluviomètre", texte: "Fabriquer un pluviomètre à l'atelier, noter 5 jours de pluie dans le jardin et lire les 3 fiches", test: p => typeof pluvioComplet === "function" && pluvioComplet(p) },
  { id: "ricochets", nom: "Ricochets en série", texte: "Faire 5 rebonds avec un galet sur l'étang (en été, en automne ou en hiver, avec un adulte près de l'eau) et lire les 3 fiches", test: p => typeof ricochetsComplet === "function" && ricochetsComplet(p) },
  { id: "mouleur-empreintes", nom: "Moulages d'empreintes", texte: "Mouler en plâtre les 5 empreintes de l'étang (renard, chevreuil, lièvre, sanglier, héron), avec un adulte dans l'histoire, en laissant le lieu propre", test: p => typeof moulageComplet === "function" && moulageComplet(p) },
  { id: "collection-cailloux", nom: "Boîte à cailloux", texte: "Reconnaître à la loupe les 5 roches du décor (galet de rivière, granite, calcaire, ardoise, grès) et remplir sa boîte de collection", test: p => typeof caillouxComplet === "function" && caillouxComplet(p) },
  { id: "detective-bourgeons", nom: "Bourgeons démasqués", texte: "En hiver, reconnaître 5 arbres (chêne, hêtre, bouleau, érable, noisetier) par leurs bourgeons et leur écorce", test: p => typeof bourgeonsComplet === "function" && bourgeonsComplet(p) },
  { id: "mesureur-arbres", nom: "Arbres mesurés", texte: "Par une journée de soleil, mesurer 3 arbres différents avec leur ombre et un bâton d'un mètre, puis calculer leur hauteur", test: p => typeof ombreArbreComplet === "function" && ombreArbreComplet(p) },
  { id: "coin-herbes", nom: "Coin des herbes", texte: "Planter, arroser et récolter les 5 herbes qui sentent bon (menthe, basilic, thym, lavande, romarin) à la bonne saison, et frotter une feuille de chacune pour noter son odeur", test: p => typeof herbesComplet === "function" && herbesComplet(p) },
  { id: "graines-voyageuses", nom: "Graines voyageuses", texte: "Ramasser les 5 graines voyageuses (pissenlit, érable, bardane, gland, cerise sauvage) et faire l'expérience de la chute", test: p => typeof grainesComplet === "function" && grainesComplet(p) },
  { id: "theatre-ombres", nom: "Théâtre d'ombres", texte: "Le soir, faire les 5 ombres de mains (lapin, chien, oiseau, escargot, canard), l'expérience de la lampe et lire les 3 fiches", test: p => typeof ombresComplet === "function" && ombresComplet(p) },
  { id: "oreille-nature", nom: "Oreille de la nature", texte: "Reconnaître les 7 sons de la minute d'écoute (oiseau, vent, feuilles, eau, grillon, grenouille, chouette) dans au moins 3 endroits calmes", test: p => typeof ecouteComplet === "function" && ecouteComplet(p) },
  { id: "arc-en-ciel", nom: "Arc-en-ciel trouvé", texte: "Voir un vrai arc-en-ciel (pluie faible ou fin d'averse, soleil bas dans le dos), lire les 4 fiches et remettre les 7 couleurs dans l'ordre", test: p => typeof arcEnCielComplet === "function" && arcEnCielComplet(p) },
  { id: "quatre-noeuds", nom: "Les 4 nœuds", texte: "Apprendre à l'atelier le nœud plat, la demi-clé, le nœud de chaise et le nœud de huit (remettre les étapes dans l'ordre) et lire les 4 fiches « Quand l'utiliser ? »", test: p => typeof noeudsComplet === "function" && noeudsComplet(p) },
  { id: "maitre-du-temps", nom: "Le temps en main", texte: "Fabriquer le sablier à l'atelier, le régler pour qu'il dure environ une minute et lire les 3 fiches", test: p => typeof sablierComplet === "function" && sablierComplet(p) },
  { id: "bonne-balance", nom: "Bonne balance", texte: "Fabriquer à l'atelier une balance à deux plateaux (un cintre et deux gobelets), ranger quatre objets du plus léger au plus lourd en les comparant deux à deux et lire les 4 fiches", test: p => typeof balanceComplet === "function" && balanceComplet(p) },
  { id: "eau-en-voyage", nom: "Eau en voyage", texte: "Faire à l'atelier les expériences sur l'eau (deux glaçons, deux soucoupes, la buée sur un verre froid), remettre dans l'ordre glace, eau, vapeur et gouttes, et lire les 4 fiches", test: p => typeof etatsdeleauComplet === "function" && etatsdeleauComplet(p) },
  { id: "attire-ou-pas", nom: "Attire ou pas", texte: "Essayer l'aimant à l'atelier : voir que deux aimants s'attirent ou se repoussent selon leurs pôles, que l'aimant agit à travers une feuille de papier, trier six objets en attirés et pas attirés et lire les 4 fiches", test: p => typeof aimantsComplet === "function" && aimantsComplet(p) },
  { id: "point-appui", nom: "Point d'appui", texte: "Essayer le levier à l'atelier : voir qu'on a besoin de moins de force en appuyant plus loin du point d'appui et avec le caillou plus près du point d'appui, soulever le caillou avec très peu de force et lire les 4 fiches", test: p => typeof levierComplet === "function" && levierComplet(p) },
  { id: "allo-ficelle", nom: "Allô ficelle", texte: "Fabriquer à l'atelier un téléphone à ficelle avec deux pots de yaourt, voir qu'une ficelle tendue transmet mieux le son qu'une ficelle lâche ou pincée, qu'une ficelle plus courte le transmet mieux, comparer les sortes de fil, régler le téléphone pour que le message passe et lire les 4 fiches", test: p => typeof telficelleComplet === "function" && telficelleComplet(p) },
  { id: "corde-poulie", nom: "Corde et poulie", texte: "Monter un seau à l'atelier avec une poulie fixe puis une poulie mobile : voir que la poulie fixe change la direction de la force, que la poulie mobile demande environ deux fois moins de force mais deux fois plus de corde, réussir le défi et lire les 4 fiches de la poulie", test: p => typeof poulieComplet === "function" && poulieComplet(p) },
  { id: "plan-incline", nom: "Plan incliné", texte: "Monter une caisse à l'atelier avec des planches plus ou moins longues : voir qu'une planche deux fois plus longue demande environ deux fois moins de force mais deux fois plus de chemin, qu'une bille descend plus vite sur une pente raide, réussir le défi et lire les 4 fiches du plan incliné", test: p => typeof planinclineComplet === "function" && planinclineComplet(p) },
  { id: "engrenages", nom: "Engrenages", texte: "Essayer les roues dentées de l'atelier : voir que deux roues qui s'engrènent tournent en sens contraire, qu'avec une roue au milieu la première et la dernière tournent dans le même sens, que la chaîne du vélo relie le plateau et le pignon, compter les dents pour trouver les tours, réussir le défi et lire les 4 fiches des engrenages", test: p => typeof engrenagesComplet === "function" && engrenagesComplet(p) },
  { id: "cristaux", nom: "Cristaux au calme", texte: "Faire pousser des cristaux à l'atelier : voir que l'eau chaude dissout plus de sel ou de sucre que l'eau froide, que le sel ou le sucre reste quand l'eau s'évapore et forme des cristaux, observer un verre de sel et un verre de sucre pendant plusieurs jours, réussir le défi du verre laissé au calme et lire les 4 fiches des cristaux", test: p => typeof cristauxComplet === "function" && cristauxComplet(p) },
  { id: "ludion", nom: "Bulle sous pression", texte: "Essayer le ludion à l'atelier : serrer la bouteille pour écraser la bulle d'air et le faire descendre, relâcher pour le faire remonter, voir ce que change le lest, garder le ludion en place dans la zone verte et lire les 4 fiches du ludion", test: p => typeof ludionComplet === "function" && ludionComplet(p) },
  { id: "nord-trouve", nom: "Nord trouvé", texte: "Fabriquer une boussole à l'atelier : aimanter l'aiguille et la voir s'aligner nord-sud, voir un aimant la faire dévier, deviner 4 situations (l'aiguille frottée ou pas, l'aimant qui s'approche, pourquoi elle montre le nord, l'assiette qu'on tourne), retrouver le nord puis l'est, et lire les 4 fiches de la boussole", test: p => typeof boussoleComplet === "function" && boussoleComplet(p) },
  { id: "courant-en-boucle", nom: "Courant en boucle", texte: "Monter un circuit à l'atelier : voir que l'ampoule ne s'allume que si la boucle est fermée, essayer au moins 6 objets (conducteurs et isolants), deviner 4 situations (boucle, interrupteur, deux ampoules à la suite, diode), réussir le défi et lire les 4 fiches du circuit électrique", test: p => typeof circuitComplet === "function" && circuitComplet(p) },
  { id: "reflet-periscope", nom: "Miroirs et périscope", texte: "Faire rebondir un rayon sur un miroir à l'atelier et toucher la cible, voir un mot dans le miroir, comprendre le périscope, réussir le défi des deux miroirs et lire les 4 fiches des miroirs", test: p => typeof miroirsComplet === "function" && miroirsComplet(p) },
  { id: "ballon-attire", nom: "Ballon qui attire", texte: "Frotter un ballon à l'atelier, voir qu'il attire les choses légères mais pas les lourdes, que deux ballons frottés se repoussent, que l'air humide gêne souvent, trier 5 objets et lire les 4 fiches de l'électricité statique", test: p => typeof statiqueComplet === "function" && statiqueComplet(p) },
  { id: "mesure-vent", nom: "Mesure du vent", texte: "Fabriquer un anémomètre en gobelets à l'atelier, noter 3 relevés de vent à des moments différents, dire à quel moment il y avait le plus de vent et lire les 4 fiches de l'anémomètre", test: p => typeof anemometreComplet === "function" && anemometreComplet(p) },
  { id: "calendrier-lune", nom: "Calendrier de la Lune", texte: "Le soir, noter 8 soirs de Lune dans le cahier (la Lune grandit puis diminue) et lire les 4 fiches", test: p => typeof luneComplet === "function" && luneComplet(p) },
  { id: "petit-tisserand", nom: "Premier tissage", texte: "Fabriquer à l'atelier un petit métier à tisser en carton, tisser un tissage à rayures et un tissage à carreaux (le fil passe dessus-dessous, et le rang suivant fait le contraire) et lire la fiche sur la chaîne et la trame", test: p => typeof tissageComplet === "function" && tissageComplet(p) },
  { id: "jardin-sous-verre", nom: "Jardin sous verre", texte: "Fabriquer à l'atelier un bocal-jardin (cailloux, terre, mousse, plante, un peu d'eau, couvercle), l'observer 5 jours différents (la buée se forme avec la chaleur et le soleil, puis les gouttes retombent) et lire les 3 fiches", test: p => typeof bocalComplet === "function" && bocalComplet(p) },
  { id: "couleurs-cachees", nom: "Couleurs cachées", texte: "Essayer à l'atelier les 4 feutres (noir, vert, marron, violet) : l'eau sépare les couleurs cachées dans l'encre ; et lire les 3 fiches, dont celle des feuilles d'automne", test: p => typeof couleursComplet === "function" && couleursComplet(p) },
  { id: "petit-volcan", nom: "Petit volcan", texte: "Préparer à l'atelier un petit volcan de cuisine avec un adulte, le faire mousser avec les 3 résultats possibles (un peu de mousse, ça déborde, ça déborde beaucoup : le plus petit des deux ingrédients limite la mousse) et lire les 3 fiches, dont celle des vrais volcans", test: p => typeof volcanComplet === "function" && volcanComplet(p) },
  { id: "empreintes-doigts", nom: "Empreintes de nos doigts", texte: "Apprendre à l'atelier à relever une empreinte (crayon gris, ruban adhésif transparent, feuille blanche), relever les 5 doigts d'une main et lire les 3 fiches : chaque personne a ses propres empreintes", test: p => typeof doigtsComplet === "function" && doigtsComplet(p) },
  { id: "plante-lumiere", nom: "Plante en quête de lumière", texte: "Fabriquer à l'atelier une boîte noire avec un trou et deux cloisons, y mettre un haricot qui a germé, voir sa tige contourner les cloisons et sortir vers la lumière (6 à 8 jours du jeu), puis lire les 3 fiches", test: p => typeof lumiereComplet === "function" && lumiereComplet(p) },
  { id: "petit-orchestre", nom: "Petit orchestre", texte: "Fabriquer à l'atelier les verres d'eau, la boîte à élastiques et les maracas, faire les 3 expériences, rejouer une chanson sur les bouteilles et lire les 3 fiches", test: p => typeof instrumentsComplet === "function" && instrumentsComplet(p) },
  { id: "flotte-coule", nom: "Flotte ou coule ?", texte: "Au bord du ruisseau, essayer les 8 objets dans la bassine (bouchon, caillou, pomme, clé, feuille, bois, pâte en boule et en barque) : prédire, regarder, comprendre que la matière et la forme comptent", test: p => typeof flotteComplet === "function" && flotteComplet(p) },
  { id: "cerf-volant", nom: "Cerf-volant", texte: "Fabriquer un cerf-volant à l'atelier, le garder 20 secondes en l'air dans la prairie un jour de vent et lire les 3 fiches", test: p => typeof cerfvolantComplet === "function" && cerfvolantComplet(p) },
  { id: "atelier-reparation", nom: "Atelier de réparation", texte: "Réparer les 4 objets de l'atelier du village et lire les 4 fiches de Charlie", test: p => typeof atelierComplet === "function" && atelierComplet(p) },
  { id: "comptage-oiseaux", nom: "Comptage des oiseaux", texte: "Faire 3 comptages des oiseaux de la mangeoire en hiver, un par jour", test: p => typeof comptageComplet === "function" && comptageComplet(p) },
  { id: "heure-au-soleil", nom: "Heure au soleil", texte: "Lire l'heure sur l'ombre du cadran solaire du village : 3 jours avec au moins 2 bonnes réponses sur 3", test: p => typeof cadranComplet === "function" && cadranComplet(p) },
  { id: "ponts-ruisseau", nom: "Ponts du ruisseau", texte: "Réussir les 4 formes de pont de l'atelier des ponts : la poutre, l'arc, le treillis et le pont suspendu", test: p => typeof pontsComplet === "function" && pontsComplet(p) },
  { id: "lectures-village", nom: "Lectures du village", texte: "Lire les 7 livres de la petite bibliothèque du village et répondre à leurs questions", test: p => typeof biblioComplet === "function" && biblioComplet(p) },
  { id: "ami-energie", nom: "Énergie du village", texte: "Écouter Morgan jusqu'au bout et allumer les lampes du village", test: p => typeof energieComplet === "function" && energieComplet(p) },
  { id: "chene-saisons", nom: "Saisons du grand chêne", texte: "Observer le grand chêne du village dans les 4 saisons", test: p => typeof arbreComplet === "function" && arbreComplet(p) },
  { id: "petit-meteorologue", nom: "Météo en herbe", texte: "Faire 7 relevés à la station météo", test: p => typeof meteoComplet === "function" && meteoComplet(p) },
  { id: "ami-de-la-nuit", nom: "Balade de nuit", texte: "Finir la balade du soir avec Noa dans 2 saisons différentes", test: p => typeof nocturneComplet === "function" && nocturneComplet(p) },
  { id: "petit-astronome", nom: "Étoiles du ciel", texte: "Reconnaître les 4 constellations (Grande Ourse, Petite Ourse, Cassiopée, Orion)", test: p => typeof etoilesCompletes === "function" && etoilesCompletes(p) },
  { id: "tete-dans-les-nuages", nom: "Tête dans les nuages", texte: "Reconnaître les 4 nuages (cumulus, cirrus, stratus, cumulonimbus)", test: p => typeof nuagesComplets === "function" && nuagesComplets(p) },
  { id: "petit-explorateur-plage", nom: "Trésors de la plage", texte: "Observer les 8 trouvailles du bord de mer (flaques et laisse de mer)", test: p => typeof mareeComplete === "function" && mareeComplete(p) },
  { id: "petit-temoin-metamorphoses", nom: "Métamorphoses en vrai", texte: "Observer les 3 métamorphoses (grenouille, papillon, libellule), toutes les étapes", test: p => typeof cycleComplet === "function" && cycleComplet(p) },
  { id: "ami-des-colossaux", nom: "Ami des Colossaux", texte: "Attraper Colossium, le dernier gardien, au sommet des aurores", test: p => !!(p.colossaux && p.colossaux.colossium === "capture") },
  // Codeur 412 : les carnets des mondes 2 et 3 (champ monde : montrés dans la salle des trophées seulement à qui a gagné le trophée ou visité un autre monde, voir trophee_visible)
  { id: "carnet-iles-moitie", monde: 2, nom: "Carnet des îles à moitié", texte: "Attraper la moitié des créatures des îles Soleil (le monde 2)", test: p => carnetMondePart(p, 2) >= 0.5 },
  { id: "carnet-iles-complet", monde: 2, nom: "Carnet des îles complet", texte: "Attraper toutes les créatures des îles Soleil (le monde 2), sauf les Colossaux", test: p => carnetMondePart(p, 2) >= 1 },
  { id: "carnet-cimes-moitie", monde: 3, nom: "Carnet des cimes à moitié", texte: "Attraper la moitié des créatures des Cimes Boréales (le monde 3)", test: p => carnetMondePart(p, 3) >= 0.5 },
  { id: "carnet-cimes-complet", monde: 3, nom: "Carnet des cimes complet", texte: "Attraper toutes les créatures des Cimes Boréales (le monde 3), sauf les Colossaux", test: p => carnetMondePart(p, 3) >= 1 },
  { id: "pieces-1000", nom: "Petite fortune", texte: "Gagner 1000 pièces en tout", test: p => p.stats.piecesGagnees >= 1000 },
];
// Codeur 412 : part (0 à 1) des créatures du monde m (champ monde de creatures.js, sans les Colossaux, qui ont leur propre trophée) déjà attrapées. 0 si rien n'existe.
function carnetMondePart(p, m) {
  try {
    const l = CREATURES.filter(c => c.monde === m && c.rang !== "supergiga"), cap = (p && p.capturees) || {};
    if (!l.length) return 0;
    return l.filter(c => cap[c.nom]).length / l.length;
  } catch (e) { return 0; }
}
// Un trophée d'un autre monde n'apparaît dans la salle des trophées (et les compteurs) que s'il est gagné, ou si le joueur a déjà un autre monde (partie.mondes) ou y est : le monde 1 d'un joueur normal garde sa liste.
function trophee_visible(t, p) {
  if (!t || !t.monde) return true;
  try {
    if (p && Array.isArray(p.trophees) && p.trophees.includes(t.id)) return true;
    if (p && p.mondes && (p.mondes[2] || p.mondes[3])) return true;
    const n = window.MONDES && MONDES.actif && MONDES.actif(); return n === 2 || n === 3;
  } catch (e) { return false; }
}
function verifierTrophees(partie) {
  initStats(partie);
  if (!Array.isArray(partie.trophees)) partie.trophees = [];
  const nouveaux = [];
  for (const t of TROPHEES) {
    if (partie.trophees.includes(t.id)) continue;
    let ok = false;
    try { ok = !!t.test(partie); } catch (e) { ok = false; }
    if (ok) { partie.trophees.push(t.id); nouveaux.push({ id: t.id, nom: t.nom, texte: t.texte }); }
  }
  return nouveaux;
}

// ---------- rival gentil ----------

const RIVAL = {
  nom: "Noa",
  phrases: {
    avant: "On fait un combat amical ? On s'est bien entraînés, ma créature et moi !",
    gagne: "Oh, bien joué ! Tu t'en sors vraiment très bien.",
    perdu: "Bon combat ! La prochaine fois, je ferai mieux.",
  },
};
// le départ du rival est fort contre celui du joueur : Eau > Feu, Plante > Eau, Feu > Plante
const R_DEPART_RIVAL = { "Tisonnet": "Ondrel", "Ondrel": "Pousselin", "Pousselin": "Tisonnet" };
function equipeRival(nbInsignes, choixDepartJoueur) {
  const n = r_borne(Math.floor(nbInsignes) || 0, 0, 9);
  const depart = R_DEPART_RIVAL[choixDepartJoueur] || "Ondrel";
  const niveau = Math.max(3, 4 + n * 5);   // un peu en dessous d'un joueur qui progresse normalement
  const taille = r_borne(1 + Math.ceil(n / 2), 1, 6);
  const equipe = [r_creer(depart, niveau)];
  const elements = ["Air", "Électrique", "Terre", "Glace", "Pierre"];
  for (let i = 0; equipe.length < taille && i < elements.length; i++) {
    const f = r_petitesFormes().filter(x => x.element === elements[i])[1];
    if (f) equipe.push(r_creer(f.nom, Math.max(2, niveau - 1 - i)));
  }
  for (const c of equipe) c.amitie = 0;
  return equipe;
}

// ---------- pièces ----------

function recompenseCombat(niveauAdversaire, estDresseur) {
  const n = Math.max(1, Math.floor(niveauAdversaire) || 1);
  return estDresseur ? 20 + n * 6 : 1 + Math.round(n * 1.5);
}
