// arene.js : l'ARÈNE, phase C (Codeur 261), mise en RELAIS par le Codeur 305. Un match en temps réel, vue de dessus un peu inclinée, mode « Le dernier debout ».
// FORMAT (Codeur 305) : 3 combattants par équipe sur le terrain en même temps (toi + 2 alliés de l'ordinateur contre 3 adversaires de l'ordinateur).
// Chaque combattant a SON relais de créatures (REG.relais.taille, 3) : une seule est sur le terrain à la fois. Quand elle est K.O. elle rentre se reposer
// et la suivante de ce combattant entre à sa base. Tu diriges toujours la créature en jeu de TON relais ; avant le match tu choisis l'ordre d'entrée
// (écran avant : on touche les créatures dans l'ordre voulu ; manette : croix), et après un K.O. tu choisis ta suivante parmi celles qui restent (6 s, sinon la première).
// Une équipe gagne quand tous les combattants d'en face ont épuisé leur relais ; au temps limite : le plus de créatures restantes, puis le plus de vie.
// Données : M.slots[équipe][combattant] = { relais: [f, f, f] (dans l'ordre d'entrée), actif, entree, dernier } ; f.idx = le combattant (0 à 2), f.rang = sa place dans le relais ;
// f.attente = en réserve (invisible, ko = vrai pour tout le reste du code) ; f.eliminee = K.O. pour de bon. M.eq[équipe] = les 9 créatures de l'équipe (la plupart en réserve).
// Plus de touche 1 2 3 / Tab / bouton « Changer » / LB pendant le match (les touches 1 2 3 ne servent qu'à l'écran de choix).
//
// ===================== INTERFACE =====================
//   lancerArene(options)   options (tout est facultatif) : {
//        mode: "dernier",                 seul mode pour l'instant (phase D : "recolte")
//        carte: "clairiere",              une clé de ARENE_CARTES (arene-carte.js)
//        equipe: [créatures],             ton relais : défaut les 3 premières de partie.equipe (complétées par des invitées si moins de 3, sauf seul: true)
//        adverses: [{nom, niv}] ou [relais x3]   la première créature des 3 adversaires (les suivantes sont tirées au même niveau) ; défaut : ARENE.choisirEquipeAdverse(equipe)
//        alliees: [relais, relais],       les 2 alliés de l'ordinateur (défaut : tirés au niveau de ton équipe) ;  seul: true = 1 contre 3, sans alliés (Majestueux, Supergiga)
//        origine: "monde" | "accueil",    où revenir à la sortie (défaut : selon etat)
//        surFin(resultat) }               appelée une fois à la sortie : { victoire, mode, carte, duree, xp: [{nom, gain, niveaux}], equipe, adverses }
//      -> vrai si le match démarre.      Accès : bouton « Arène » de l'accueil (accueil.js), ou ?arene=1 dans l'adresse.
//   majArene(dt)           appelée par boucle() de jeu.js quand etat === "arene" (elle dessine aussi).
//   ARENE                  réglages et aides (voir plus bas) : ARENE.reglages (équilibrage), ARENE.choisirEquipeAdverse(equipe, rng),
//                          ARENE.statsArene(nom, niv) -> { pv, atk, def, vit, dist, ... }, ARENE.etat() (pour les essais), ARENE.superAttaque.
//
// POINTS D'ACCROCHE
//   Phase D (bâtiment par village, trophées, ligue, Récolte) :
//     lancerArene({ mode, carte, equipe, adverses, surFin })  ; ARENE.modes[mode] = { nom, fini(M) -> null | 0 | 1 (équipe gagnante), texte } ;
//     ARENE_CARTES.<id> (arene-carte.js) ; le résultat de surFin porte déjà victoire, durée, expérience. Les pièces et trophées se donnent dans surFin.
//   Phase E (super attaque par famille) :
//     window.SUPER_ATTAQUES = { "NomDeLaPetiteForme": function (api, tireur, visee) { ...; return true; } }
//     ARENE.superAttaque(famille, tireur, visee) regarde d'abord SUPER_ATTAQUES[famille] (famille = nom de la petite forme, formeDeBase) ;
//     si la fonction renvoie autre chose que false, c'est fait ; sinon l'effet par défaut de l'élément (onde, nova, éclair, charge) est joué.
//     visee = { dx, dz (direction unitaire), cible (combattant ou null), px, pz (point visé) } ;
//     api = { M (le match), blesser(src, dst, mult), ennemis(f), allies(f), projectile(f, opts), anneau(x, z, rayon, couleur, duree),
//             eclair(x1, z1, x2, z2, couleur), particules(x, z, couleur, n), pousser(dst, dx, dz, force), ralentir(dst, s), soigner(dst, pv),
//             foncer(f, dx, dz, mult), plan(delai, fonction) }
//   Phase F (retours : secousses, sons, ralenti) : ARENE.surEvenement = function (type, donnees) {} est appelée pour "coup", "super", "esquive", "ko", "fin".
// =====================================================================================================
"use strict";

(function () {
  // ---------- réglages d'équilibrage (tout est ici) ----------
  const REG = {
    dureeMax: 330,        // secondes : si personne ne gagne, l'équipe qui a le plus de créatures restantes (puis de vie) gagne (180 avant le relais du Codeur 305, 360 jusqu'au Codeur 314 : 330 = moins de 5 % des matchs y arrivent)
    compte: 3,            // compte à rebours
    pvFacteur: 5.5,       // vie d'arène = pv du jeu x 5,5
    degatFacteur: 0.75,   // dégâts = atk² / (atk + déf) x 0,75 x multiplicateur (1,15 avant le Codeur 287, 0,4 jusqu'au Codeur 314 : en relais les matchs duraient 220 s, 0,75 donne environ 120 à 130 s)
    coupMax: 0.30,        // un coup de base n'enlève jamais plus de 30 % de la vie max
    superMax: 0.5,        // une super attaque, jamais plus de 50 %
    multDist: 0.9, multMelee: 1.15,
    superGain: 6, superGainSubi: 2.5,     // jauge de super (sur 100) gagnée en touchant / en étant touché
    esqDuree: 0.22, esqDist: 4.4, esqRecharge: 1.6,
    porteeDist: 9.5, vitProj: 17,
    vue: 7.5,             // distance à laquelle on repère quelqu'un caché dans un buisson
    relais: { taille: 2, delai: 1.4, choix: 6 },   // Codeur 305 : créatures qui jouent par combattant (2 : match d'environ 3,5 min ; 3 : environ 5,5 min ; 1 : l'ancien 3 contre 3) ;  secondes avant l'entrée de la suivante ; temps pour choisir sa suivante
    camH: 21, camD: 12, fov: 45,   // caméra plus proche (Codeur 266)
    echelle: 1.45,        // taille des créatures en arène (1,1 avant le Codeur 266)
    graines: { objectif: 10, tenue: 10, maxEnJeu: 16, intervalle: 2.2, retour: 7, duree: 150 },   // mode Récolte
    soinBuisson: 0.012,   // un blessé qui se repose dans un buisson, sans être vu, regagne 2,5 % de vie par seconde (jusqu'à 60 %)
    iaAncienne: false,    // Codeur 287 : vrai = l'ancienne IA de ce fichier (pour comparer en simulation) ; faux = arene-ia.js (3 niveaux)
    vsOrdinaire: { Titanor: { inflige: 0.8, subi: 2.2 }, Colossium: { inflige: 1, subi: 1.3 } },   // Codeur 361 : Colossium encaisse 30 % de plus des ordinaires (il a été renforcé face aux Majestueux : 0,44 -> 0,475 ; ~60 % contre 3 relais ordinaires, comme avant)
    //   Codeur 319 : multiplicateurs de dégâts de Titanor face aux créatures ordinaires (pas face aux Majestueux / Supergiga : son 1 contre 1 ne bouge pas)
    groupeGros: { 2: { inflige: 0.65, subi: 1.75 }, 3: { inflige: 0.6, subi: 2 } },   // Codeur 364 : 2 grosses ensemble = presque le malus de 3 (avant : rien à 2, donc 2 Majestueux battaient Colossium à 89 % et 3 seulement 43 %) ; mesuré : Colossium contre 2 Majestueux 67 % à 0,65/1,7 ;   // Codeur 326 : 0,65 -> 0,6 (3 Majestueux ensemble 89 % -> ~80-84 %) ; Codeur 319 : multiplicateurs de dégâts infligés / subis par une grosse créature (Majestueux / Supergiga) selon le nombre de grosses dans son équipe (2, 3) ; 1 = rien
    mixte: { actif: true, portee: 13, poing: 1.0, eclair: 0.75, plafondColossium: 11.5, rayonColossium: 2.4, saut: { 3: 0.5, 4: 0.5 } },   // Codeur 310 : Supergiga : actif = faux : retour à l'ancien comportement (poing seul, 9 m ; pour comparer en simulation) ; portée de l'éclair (m), multiplicateurs de dégâts du poing / de l'éclair (avant : le seul coup était de près, x1) ; taille max de Colossium en arène (m) (9 m pour les autres) ; Codeur 361 : 14 m -> 11,5 m et rayon de collision plafonné à rayonColossium (3,6 -> 2,4 m) : on passe entre les murs et les buissons
    momentParfait: { actif: true, superGain: 10, ralenti: 0.2, echelle: 0.4 },
    superParfaite: { actif: true, bonus: 1.15, duree: 1.3 },   // Codeur 340 : « Super parfaite ! » : super lancée au bon moment de l'anneau (moments-action.js, ±0,3 s) : +15 % de dégâts de la super ; seulement la créature DU JOUEUR, jamais les bots ni les simulations   // Codeur 337 : « Esquive parfaite ! » : seulement pour la créature DU JOUEUR (jamais les bots ni les simulations) : un coup qui tombe pendant ton esquive = aucun dégât, +10 de super, ralenti visuel de 0,2 s (vitesse x 0,4)
    vueFurtif: 3.4,       // Codeur 287 : un créature « invisible » (voile, embuscade) n'est vue par l'IA ennemie que de moins de 3,4 m (on voit le buisson bouger)
  };
  const SUPER_DE = { "Feu": "onde", "Eau": "onde", "Glace": "onde", "Plante": "nova", "Terre": "nova", "Air": "nova", "Électrique": "eclair", "Pierre": "charge", "Métal": "charge", "Neutre": "nova" };
  const DIST_ELEM = { "Feu": 1, "Eau": 1, "Plante": 1, "Électrique": 1, "Glace": 1, "Air": 1 };   // éléments qui attaquent de loin (sauf style costaud / mur / lent et dur / endurant)
  const STYLES_MELEE = { "costaud": 1, "mur": 1, "lent et dur": 1, "endurant": 1 };
  // Codeur 310 : RÈGLE « près ou loin » (une seule, simple) : attaque de LOIN = élément Feu / Eau / Plante / Électrique / Glace / Air (DIST_ELEM, premier élément),
  // sauf si le style est costaud / mur / lent et dur / endurant (STYLES_MELEE : ils tapent de près) ; ET, pour varier, les formes de BESTIAIRE_PRES / BESTIAIRE_LOIN
  // ci-dessous passent outre la règle (un oiseau costaud ne tape pas au corps à corps, un guépard électrique ne crache pas d'éclairs...). Tout le reste = de près.
  // Les listes portent sur la PETITE forme : toute la famille suit (formeDeBase). Mesure avant / après : voir BUGS.md (Codeur 310).
  // SUPERGIGA (Rivetin, Engrenot, Titanor, Colossium) : les DEUX (MIXTE) : éclair en zigzag au-delà de la portée du poing, GROS POING de métal en dessous.
  const BESTIAIRE_LOIN = new Set(["Mouettin", "Cigognot", "Chouettin", "Hibouton", "Pélicot", "Oisonnet", "Flamingot", "Eidillon", "Corneillon", "Choucaillou", "Héronin", "Ibisel", "Clochin", "Cacatin",   // oiseaux : ils crachent, soufflent, lancent des plumes (même costauds ou endurants)
    "Glandou", "Cactinou", "Bulleau", "Boueton", "Sabloux", "Grenatin", "Fossilou"]);                                                                                                           // lanceurs : glands, épines, bulles, boue, sable, cailloux (donne aussi des tireurs à la Pierre, à la Terre et au Métal)
  const BESTIAIRE_PRES = new Set(["Pétardou", "Éclairot", "Pardillon", "Servalou", "Mangouti", "Zigzou", "Voltinet", "Étincelou", "Musquet", "Huskillon", "Oncillon", "Tourbillot", "Ronciel", "Poulamber", "Roussipan", "Okapinou", "Capyrin", "Gazillon", "Dendrillon", "Braisonnet", "Fontinou", "Delphinot", "Macanet", "Bourdillon", "Roussetin"]);   // fauves, bondisseurs et chargeurs : griffes, cornes, dents, pas de projectiles
  const MIXTE = { "Rivetin": 1, "Engrenot": 2, "Titanor": 3, "Colossium": 4 };   // nom -> stade (1 à 4) : plus il est haut, plus c'est spectaculaire
  const COUL_DEF = { "Feu": 0xe0603a, "Eau": 0x3a86d8, "Plante": 0x4fae46, "Pierre": 0x8d8a83, "Terre": 0xa0703f, "Air": 0xbfe3f2, "Électrique": 0xf2cf3a, "Métal": 0xa9b3bd, "Glace": 0xd8f1fb, "Neutre": 0xbbbbbb };
  const coul = el => (typeof COULEUR !== "undefined" && COULEUR[el]) || COUL_DEF[el] || 0xffffff;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const maintenant = () => performance.now() / 1000;

  let M = null;          // le match en cours (null hors arène)
  let R = null;          // ressources 3D partagées (créées une fois)
  let cssFait = false;
  const touches = {};    // touches tenues (minuscules)
  const sourisEtat = { x: 0, y: 0, bas: false, vue: false, tempsBouge: -99 };
  const pad = { mx: 0, mz: 0, ax: 0, az: 0, atk: false, sup: false, esq: false, cyc: false, prec: [] };
  const tact = { mx: 0, mz: 0, atk: false, actif: false };
  const inp = { mx: 0, mz: 0, atk: false, viseSouris: false, ax: 0, az: 0, super: false, esquive: false, change: -1 };

  // ---------- ressources 3D partagées ----------
  function ressources() {
    if (R) return R;
    R = {
      gSphere: new THREE.SphereGeometry(0.3, 10, 8), gOcta: new THREE.OctahedronGeometry(0.34, 0), gTetra: new THREE.TetrahedronGeometry(0.36, 0),
      gPart: new THREE.TetrahedronGeometry(0.13, 0), gAnneau: new THREE.RingGeometry(0.86, 1, 40), gDisque: new THREE.CircleGeometry(1, 20),
      gPlan: new THREE.PlaneGeometry(1, 1), gArc: new THREE.RingGeometry(0.55, 1, 20, 1, Math.PI / 2 - 1.05, 2.1), gBoite: new THREE.BoxGeometry(1, 1, 1),
      gCone: new THREE.ConeGeometry(0.35, 0.7, 4),
      mFond: new THREE.MeshBasicMaterial({ color: 0x1b2a1c, transparent: true, opacity: 0.62, depthTest: false }),
      mVie0: new THREE.MeshBasicMaterial({ color: 0x5fdc72, depthTest: false }), mVie1: new THREE.MeshBasicMaterial({ color: 0xf2683f, depthTest: false }),
      mSuper: new THREE.MeshBasicMaterial({ color: 0xffd23a, depthTest: false }),
      mAnn0: new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
      mAnn1: new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
      mAnnH: new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.95, side: THREE.DoubleSide }),
      mOmbre: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
      mMarque: new THREE.MeshBasicMaterial({ color: 0xffe14a, depthTest: false }),
      couleurs: new Map(),
    };
    return R;
  }
  function matBasique(hex) {   // une matière sans lumière par couleur (cache : jamais recréée)
    let m = R.couleurs.get(hex);
    if (!m) { m = new THREE.MeshBasicMaterial({ color: hex }); R.couleurs.set(hex, m); }
    return m;
  }

  // ---------- aides sur les créatures ----------
  function elementsDeNom(nom) { try { return elementsDe(nom); } catch (e) { return ["Neutre"]; } }
  function efficaciteArene(elemAtt, elemsDef) {   // les forces et faiblesses du jeu (jeu.js : efficacite), ramenées à 1,5 / 0,7 (arène)
    let e = 1; try { e = efficacite(elemAtt, elemsDef); } catch (x) { e = 1; }
    return e >= 4 ? 1.8 : e >= 2 ? 1.5 : e <= 0.25 ? 0.55 : e < 1 ? 0.7 : 1;
  }
  // statistiques d'arène d'une créature (nom, niveau) : tout vient de creatures.js (stats de base) et stats() de jeu.js (niveau)
  function statsArene(nom, niv) {
    const fiche = FICHE[nom] || { stats: { pv: 60, attaque: 60, defense: 60, vitesse: 60 }, element: "Neutre", style: "équilibré" };
    const s = stats({ nom, niv });
    const vitN = clamp(fiche.stats.vitesse / 150, 0.15, 1);
    const elems = fiche.elements || [fiche.element];
    const base = typeof formeDeBase === "function" ? formeDeBase(nom) : nom;
    const dist = BESTIAIRE_LOIN.has(base) ? true : BESTIAIRE_PRES.has(base) ? false : !STYLES_MELEE[fiche.style] && !!DIST_ELEM[elems[0]];   // Codeur 310 : le bestiaire d'abord, la règle sinon
    // Codeur 287 : facteur d'équilibrage par famille (arene-equilibre.js, window.ARENE_EQUILIBRE) : la vie et l'attaque en reçoivent chacune le facteur à la puissance 0,8
    const tabEq = window.ARENE_EQUILIBRE, kEq = tabEq ? (tabEq[nom] || tabEq[typeof formeDeBase === "function" ? formeDeBase(nom) : nom] || 1) : 1, kr = Math.pow(kEq, 0.8);
    const rangF = typeof CREATURES_PAR_NOM !== "undefined" && CREATURES_PAR_NOM[nom] ? CREATURES_PAR_NOM[nom].rang : "", grosse = rangF === "majestueux" || rangF === "supergiga";   // les Majestueux et le Supergiga ont aussi leur défense réglée (très haute : sinon rien ne les entame)
    return {
      pv: Math.round(s.pv * REG.pvFacteur * kr), atk: s.attaque * kr, def: s.defense * (grosse ? kr : 1),
      vit: 4.8 + 3.2 * vitN,                    // mètres par seconde (de 5,3 à 8)
      cd: 0.62 + (1 - vitN) * 0.36,             // secondes entre deux coups de base
      dist, elems, element: elems[0], style: fiche.style, mixte: REG.mixte.actif ? MIXTE[nom] || 0 : 0,
    };
  }
  function rayonMaxArene(nom, h) { return nom === "Colossium" && REG.mixte.actif ? REG.mixte.rayonColossium : (h > 11 ? 3.6 : h > 7 ? 3.0 : 2.0); }   // Codeur 361 : plafond du rayon de collision selon la taille ; Colossium moins encombrant
  function plafondTaille(nom) { return nom === "Colossium" && REG.mixte.actif ? REG.mixte.plafondColossium : 9; }   // Codeur 310
  function nomDe(f) { return f.nomAffiche || f.nom; }

  // ---------- l'équipe adverse : tirée parmi les petites formes courantes, au niveau de l'équipe du joueur ----------
  function choisirEquipeAdverse(equipe, rng, evites) {
    rng = rng || Math.random;
    const niveaux = (equipe || []).map(c => c.niv || 5);
    let moy = niveaux.length ? Math.round(niveaux.reduce((a, b) => a + b, 0) / niveaux.length) : 5;
    const troph = (equipe || []).filter(c => c && typeof c.trophees === "number" && c.trophees > 0).reduce((s, c) => s + c.trophees, 0);   // Codeur 268 : plus de trophées = adversaires plus forts (1 niveau tous les 15 trophées en moyenne, au plus 6)
    if (troph) moy += Math.min(6, Math.floor(troph / Math.max(1, (equipe || []).length) / 15));
    const pool = CREATURES.filter(c => (typeof petiteCourante === "function" ? petiteCourante(c) : c.stade === 1));
    const res = [], elems = new Set(evites || []);
    for (let essai = 0; res.length < 3 && essai < 300; essai++) {
      const c = pool[Math.floor(rng() * pool.length)];
      if (elems.has(c.element) && essai < 150) continue;
      if (res.some(r => r.famille === c.nom)) continue;
      elems.add(c.element);
      const niv = clamp(moy + Math.floor(rng() * 3) - 1, 1, 100);
      res.push({ nom: typeof formeAuNiveau === "function" ? formeAuNiveau(c.nom, niv) : c.nom, niv, famille: c.nom });
    }
    return res;
  }

  // ---------- création d'un combattant ----------
  function creerCombattant(equipe, idx, def, rang) {   // def = { nom, niv, c (créature du joueur ou null) } ; idx = le combattant (0 à 2) ; rang = sa place dans son relais (0 à 2) — Codeur 305
    const s = statsArene(def.nom, def.niv), c = def.c;
    const f = {
      id: equipe * 9 + idx * 3 + (rang || 0), equipe, idx, rang: rang || 0, attente: false, eliminee: false, nom: def.nom, niv: def.niv, c: c || null,
      nomAffiche: c && typeof nomAffiche === "function" ? nomAffiche(c) : def.nom,
      famille: typeof formeDeBase === "function" ? formeDeBase(def.nom) : def.nom,
      pvMax: s.pv, pv: s.pv, atk: s.atk, def: s.def, vit: s.vit, cdBase: s.cd, dist: s.dist, mixte: s.mixte, elems: s.elems, elem: s.element, style: s.style,
      x: 0, z: 0, vx: 0, vz: 0, kx: 0, kz: 0, dir: equipe === 0 ? Math.PI / 2 : -Math.PI / 2, mx: 0, mz: 0,
      cd: 0.4 + Math.random() * 0.5, atkT: 0, atkFait: true, ax: 0, az: 1, esqT: 0, esqCd: 0, dx: 0, dz: 0, inv: 0, super: 0, ko: false, koT: 0,
      revele: 0, lent: 0, flash: 0, cache: false, vu: [true, true], humain: false, cible: null, penseT: Math.random() * 0.2, strafe: Math.random() < 0.5 ? 1 : -1, strafeT: 1 + Math.random() * 2,
      fuite: false, fonceT: 0, fonceMult: 0, touche: new Array(18).fill(false), sansCible: 0, cacheur: s.dist && Math.random() < 0.35,
      act: "repos", t0: 0, degats: 0, graines: 0, revT: 0,
      iaN: 1, iaDeg: 1, furtifT: 0, vuIA: [true, true], nSupers: 0, ia: null,   // Codeur 287 : niveau d'IA (0 doux, 1 normal, 2 fort), dégâts de l'IA, indice « invisible », état de arene-ia.js
    };
    if (M.sim) {   // Codeur 287 : simulation sans dessin : pas de modèle 3D, la taille vient d'une mesure faite une fois par créature
      const T = tailleSim(def.nom);
      f.m = new THREE.Group(); f.g = new THREE.Group(); f.r = T.r; f.h = T.h; f.reach = 1.9 + f.r * 0.7 + (f.mixte ? 1.2 + 0.5 * (f.mixte - 1) : 0);
      f.ombre = new THREE.Group(); f.anneau = new THREE.Group(); f.barre = new THREE.Group();
      return f;
    }
    const opts = c && typeof optsModele === "function" ? optsModele(c) : undefined;
    f.m = modele(def.nom, opts);
    f.g = new THREE.Group(); f.g.add(f.m);
    const e = REG.echelle; f.m.scale.setScalar(e);
    const b = new THREE.Box3().setFromObject(f.m), sz = b.getSize(new THREE.Vector3());
    const plafond = plafondTaille(def.nom);
    if (sz.y > plafond) { f.m.scale.setScalar(e * plafond / sz.y); b.setFromObject(f.m); b.getSize(sz); }   // Codeur 267 : un géant est ramené à 9 m de haut ; Codeur 310 : Colossium seul à 14 m (la caméra s'éloigne pour lui : majCamera)
    f.r = clamp(Math.max(sz.x, sz.z) * 0.36, 0.75, rayonMaxArene(def.nom, sz.y));
    f.h = Math.max(1, sz.y);
    f.reach = 1.9 + f.r * 0.7 + (f.mixte ? 1.2 + 0.5 * (f.mixte - 1) : 0);   // Codeur 310 : le poing du Supergiga porte plus loin
    // ombre, anneau d'équipe, barre de vie (billboard), marque du joueur
    f.ombre = new THREE.Mesh(R.gDisque, R.mOmbre); f.ombre.rotation.x = -Math.PI / 2; f.ombre.position.y = 0.04; f.ombre.scale.set(f.r * 1.05, f.r * 1.05, 1);
    f.anneau = new THREE.Mesh(R.gAnneau, equipe === 0 ? R.mAnn0 : R.mAnn1); f.anneau.rotation.x = -Math.PI / 2; f.anneau.position.y = 0.06; f.anneau.scale.set(f.r * 1.3, f.r * 1.3, 1);
    f.barre = new THREE.Group();
    const fond = new THREE.Mesh(R.gPlan, R.mFond); fond.scale.set(2.1, 0.3, 1); fond.renderOrder = 20;
    f.vie = new THREE.Mesh(R.gPlan, equipe === 0 ? R.mVie0 : R.mVie1); f.vie.scale.set(2, 0.2, 1); f.vie.renderOrder = 21;
    f.jauge = new THREE.Mesh(R.gPlan, R.mSuper); f.jauge.scale.set(0.001, 0.08, 1); f.jauge.position.y = -0.2; f.jauge.renderOrder = 21;
    f.marque = new THREE.Mesh(R.gCone, R.mMarque); f.marque.rotation.x = Math.PI; f.marque.position.y = 0.55; f.marque.renderOrder = 22; f.marque.visible = false;
    f.barre.add(fond, f.vie, f.jauge, f.marque);
    return f;
  }

  // ---------- Codeur 305 : composition des équipes en RELAIS ----------
  // Une équipe = 3 combattants (« slots ») ; un slot = un relais de créatures (1 à 3), une seule sur le terrain à la fois.
  //   options.equipe    : TES créatures (ton relais, au plus 3 ; complété par des invitées s'il en manque, sauf options.seul)
  //   options.alliees   : (facultatif) [relais, relais] des 2 alliés de l'ordinateur ; un relais = [{nom, niv}, ...] ; sinon tirés au niveau de ton équipe
  //   options.adverses  : liste de 3 {nom, niv} = la première créature de chacun des 3 adversaires (les 2 suivantes sont tirées au même niveau),
  //                       ou [relais, relais, relais] ; une fonction est rappelée à chaque match
  //   options.seul      : vrai = tu joues SEUL (ton relais seulement, pas d'alliés de l'ordinateur) contre les 3 adversaires (1 contre 3, pour un Majestueux / le Supergiga)
  function relaiDe(base, moy, evites) {   // un relais de REG.relais.taille créatures de familles différentes, la première imposée (base) ou tirée
    const taille = REG.relais.taille, rel = [];
    if (base) rel.push({ nom: base.nom, niv: base.niv, c: null });
    const deja = new Set(rel.map(d => typeof formeDeBase === "function" ? formeDeBase(d.nom) : d.nom));
    for (let essai = 0; rel.length < taille && essai < 4; essai++) {
      for (const d of choisirEquipeAdverse([{ niv: moy }], null, essai < 2 ? evites : null)) {
        const fam = typeof formeDeBase === "function" ? formeDeBase(d.nom) : d.nom;
        if (rel.length < taille && !deja.has(fam)) { deja.add(fam); rel.push({ nom: d.nom, niv: d.niv, c: null }); }
      }
    }
    return rel;
  }
  function composerEquipes(options) {
    const taille = REG.relais.taille;
    let mon = (options.equipe || partie.equipe || []).slice(0, 3).map(c => ({ nom: c.nom, niv: c.niv, c }));
    const invitees = [];
    if (mon.length < 3 && !options.seul) {
      const ev = new Set(mon.map(d => (FICHE[d.nom] || {}).element));
      const moy0 = mon.length ? Math.round(mon.reduce((a, d) => a + d.niv, 0) / mon.length) : 5;
      for (const d of choisirEquipeAdverse(mon.length ? mon : [{ niv: moy0 }], null, ev)) { if (mon.length < 3) { mon.push({ nom: d.nom, niv: d.niv, c: null }); invitees.push(d.nom); } }
    }
    const moy = mon.length ? Math.round(mon.reduce((a, d) => a + d.niv, 0) / mon.length) : 5;
    const troph = mon.map(d => ({ niv: d.niv, trophees: d.c && d.c.trophees || 0 }));
    const team0 = [mon];
    if (!options.seul) {
      const al = options.alliees || [];
      for (let s = 1; s < 3; s++) { const r = al[s - 1]; team0.push(r && r.length ? r.slice(0, REG.relais.taille).map(d => ({ nom: d.nom, niv: d.niv, c: null })) : relaiDe(null, moy)); }
    }
    let adv = typeof options.adverses === "function" ? options.adverses() : options.adverses;   // Codeur 268 : une fonction est rappelée à chaque match (ligue, « Rejouer »)
    if (!adv || !adv.length) adv = choisirEquipeAdverse(troph);
    const team1 = [];
    for (let s = 0; s < 3; s++) {
      const a = adv[s];
      if (Array.isArray(a)) team1.push(a.slice(0, REG.relais.taille).map(d => ({ nom: d.nom, niv: d.niv, c: null })));
      else if (a) team1.push(relaiDe(a, a.niv));
      else team1.push(relaiDe(null, moy));
    }
    return { relais: [team0, team1], invitees };
  }
  const masquer = f => { f.g.visible = false; f.ombre.visible = false; f.anneau.visible = false; f.barre.visible = false; };
  function mettreAttente(f) {   // pas encore (ou plus) sur le terrain : invisible, hors jeu (ko = vrai pour tout le reste du code), mais pas « K.O. »
    f.attente = true; f.ko = true; f.koT = 99; f.feuilles = true; f.humain = false; f.act = "repos"; f.graines = 0; f.revT = 0; masquer(f);
  }
  function restantes(eq) { let n = 0; for (const f of M.eq[eq]) if (!f.eliminee) n++; return n; }
  function vieRestante(eq) { let v = 0; for (const f of M.eq[eq]) if (!f.eliminee) v += f.pv / f.pvMax; return v; }
  function candidats(sl) { return sl.relais.filter(g => g.attente && !g.eliminee); }
  function poserEnJeu(f, discret) {   // la créature entre sur le terrain, à la base de son combattant
    const sl = M.slots[f.equipe][f.idx], p = M.carte.depart[f.equipe][f.idx];
    f.attente = false; f.ko = false; f.koT = 0; f.feuilles = false; f.pv = f.pvMax; f.super = 0; f.x = p[0]; f.z = p[1]; f.kx = f.kz = 0; f.vx = f.vz = 0; f.mx = f.mz = 0;
    f.inv = discret ? 0 : 1.2; f.atkT = 0; f.atkFait = true; f.fonceT = 0; f.esqT = 0; f.esqCd = 0; f.cd = 0.6; f.fuite = false; f.lent = 0; f.flash = 0; f.furtifT = 0; f.revele = 0; f.cache = false;
    f.cible = null; f.ia = null; f.touchePar = null; f.act = "repos"; f.dir = f.equipe === 0 ? Math.PI / 2 : -Math.PI / 2; f.graines = 0; f.revT = 0;
    f.m.visible = true; f.m.position.y = 0; f.g.visible = true; f.g.scale.setScalar(1); f.ombre.visible = true; f.ombre.scale.set(f.r * 1.05, f.r * 1.05, 1); f.anneau.visible = true; f.barre.visible = true;
    sl.actif = f; sl.dernier = f;
    if (!discret) { anneauFx(f.x, f.z, f.r * 3, f.equipe === 0 ? 0x4aa8ff : 0xff6a4a, 0.55); particules(f.x, f.z, f.equipe === 0 ? 0x9ad0ff : 0xffb09a, 10, 3, 2); son("capture"); }
    if (f.equipe === 0 && f.idx === 0 && !M.sim) {
      if (M.hum && M.hum !== f) M.hum.humain = false;
      M.hum = f; f.humain = true;
      if (!discret) message("Tu diriges " + nomDe(f));
    } else if (!discret && f.equipe === 1) message("L'équipe en face envoie " + nomDe(f) + ".");
    else if (!discret) message(nomDe(f) + " entre sur le terrain.");
  }
  function initialiserRelais() {   // tous en attente, sauf la première de chaque relais
    M.entreeSuite = null;
    for (const eq of M.slots) for (const sl of eq) {
      sl.actif = null; sl.entree = null;
      sl.relais.forEach((f, r) => { f.rang = r; f.eliminee = false; mettreAttente(f); });
      reposer(sl); poserEnJeu(sl.relais[0], true);
    }
  }
  function reposer(sl) { for (const f of sl.relais) if (f.rang >= REG.relais.taille) f.eliminee = true; }   // au-delà de REG.relais.taille, une créature se repose : elle ne joue pas (et ne compte pas)
  function ordonnerRelais(sl, ordre) {   // (avant le match) l'ordre choisi : la première entre tout de suite
    sl.relais = ordre.slice(); sl.relais.forEach((f, r) => { f.rang = r; });
    for (const f of sl.relais) { f.eliminee = false; mettreAttente(f); }
    reposer(sl); poserEnJeu(sl.relais[0], true);
  }

  // ---------- la partie ----------
  function lancer(options) {
    options = options || {};
    if (M) return false;
    if (typeof THREE === "undefined" || typeof modele !== "function" || typeof partie === "undefined" || !partie) return false;
    ressources(); creerCss();
    options = Object.assign({}, options);   // les choix faits sur l'écran avant match (mode, carte) sont gardés ici (et pour « Rejouer »)
    if (!ARENE.modes[options.mode]) options.mode = "dernier";
    if (options.carte !== "hasard" && !ARENE_CARTES[options.carte]) options.carte = "clairiere";
    const carteDef = ARENE_CARTES[options.carte === "hasard" ? carteAuHasard() : options.carte];
    const sc = new THREE.Scene();
    fixerCiel(sc, carteDef);
    sc.add(new THREE.HemisphereLight(0xe6f6ff, 0x6a8a4a, 0.95));
    const soleil = new THREE.DirectionalLight(0xfff0d0, 0.75); soleil.position.set(-20, 40, 14); sc.add(soleil);
    M = {
      sc, carteDef, carte: carteDef.construire(THREE, sc), mode: options.mode, modeDef: ARENE.modes[options.mode], options, rec: null,
      origine: options.origine || (etat === "depart" ? "accueil" : "monde"), etatAvant: etat, fovAvant: camera.fov,
      phase: "avant", t: 0, tPhase: 0, ts: 1, tFin: 0, pause: false, tous: [], eq: [[], []], hum: null, humIdx: 0, fin: null,
      proj: [], parts: [], anneaux: [], arcs: [], eclairs: [], plans: [], msg: [], dernierKO: -1, sonT: 0, sansDegat: 0,
      cam: { x: 0, z: 0, pret: false }, ui: {}, xp: [], dureeJeu: 0, stat: { maj: 0, rendu: 0, n: 0 },
    };
    // équipes (Codeur 305 : RELAIS) : 3 combattants par équipe sur le terrain en même temps (toi + 2 alliés de l'ordinateur contre 3 adversaires) ;
    // chaque combattant a SON relais de créatures : une seule sur le terrain à la fois, la suivante entre à sa base quand elle est K.O.
    const compo = composerEquipes(options);
    M.invitees = compo.invitees;
    M.slots = [[], []];
    compo.relais.forEach((slots, eq) => slots.forEach((defs, s) => {
      const sl = { eq, s, relais: [], actif: null, entree: null, dernier: null };
      defs.forEach((d, r) => {
        const f = creerCombattant(eq, s, d, r);
        const p = M.carte.depart[eq][s]; f.x = p[0]; f.z = p[1];
        sc.add(f.g, f.ombre, f.anneau, f.barre);
        M.tous.push(f); M.eq[eq].push(f); sl.relais.push(f);
      });
      M.slots[eq].push(sl);
    }));
    initialiserRelais();
    const mon = M.slots[0][0].relais.map(f => ({ niv: f.niv, c: f.c }));
    // Codeur 287 : le niveau de l'IA adverse (0 doux, 1 normal, 2 fort) selon la ligue ou les trophées ; les coéquipiers dirigés par l'ordinateur sont « normaux »
    M.iaNiveau = typeof options.iaNiveau === "number" ? options.iaNiveau : niveauIA(options, mon);
    for (const f of M.eq[1]) { f.iaN = M.iaNiveau; f.iaDeg = M.iaNiveau === 0 ? 0.8 : 1; }
    // pools d'effets (créés une fois par match, rien de plus ensuite)
    for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(R.gSphere, matBasique(0xffffff)); m.visible = false; sc.add(m); M.proj.push({ act: false, mesh: m, x: 0, z: 0, vx: 0, vz: 0, vie: 0, f: null, mult: 1, rayon: 0.7, pierce: false, pousse: 0, ralentit: 0, touche: [false, false, false, false, false, false], trail: 0, elem: "Neutre", spin: 0 }); }
    for (let i = 0; i < 140; i++) { const m = new THREE.Mesh(R.gPart, matBasique(0xffffff)); m.visible = false; sc.add(m); M.parts.push({ act: false, mesh: m, vx: 0, vy: 0, vz: 0, vie: 0, max: 1, g: 0, s: 1 }); }
    for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(R.gAnneau, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; sc.add(m); M.anneaux.push({ act: false, mesh: m, vie: 0, max: 1, r0: 1, r1: 2 }); }
    for (let i = 0; i < 8; i++) { const piv = new THREE.Group(), m = new THREE.Mesh(R.gArc, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = Math.PI / 2; piv.add(m); piv.visible = false; sc.add(piv); M.arcs.push({ act: false, piv, mesh: m, vie: 0, max: 0.25, r: 2 }); }
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(R.gBoite, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 })); m.visible = false; sc.add(m); M.eclairs.push({ act: false, mesh: m, vie: 0 }); }
    // état du monde : on cache l'interface, on prend la main
    etat = "arene";
    document.body.classList.add("en-arene");
    camera.fov = REG.fov; camera.updateProjectionMatrix();
    construireInterface();
    placerCameraDepart();
    return true;
  }

  // Codeur 287 : niveau de l'IA adverse. Ligue : selon le rang gagné dans le village et le village (les premiers matchs sont doux) ; match libre : selon les trophées moyens de l'équipe.
  function niveauIA(options, mon) {
    try {
      if (options.ligue && window.areneLigue) {
        const L = window.areneLigue, idx = Math.max(0, L.ORDRE.indexOf(options.ligue));
        return clamp(L.rangDe(options.ligue) + (idx >= 2 ? 1 : 0) + (idx >= 5 ? 1 : 0), 0, 2);
      }
      const l = mon.filter(d => d.c);
      const t = l.length ? l.reduce((s, d) => s + (d.c.trophees || 0), 0) / l.length : 0;
      return t < 10 ? 0 : t < 45 ? 1 : 2;
    } catch (e) { return 1; }
  }
  const NOMS_IA = ["doux", "normal", "fort"];
  function carteAuHasard() { const k = Object.keys(ARENE_CARTES); return k[Math.floor(Math.random() * k.length)]; }
  function fixerCiel(sc, def) {
    const c = def.ciel || 0xa9d8f0;
    sc.background = new THREE.Color(c); sc.fog = new THREE.Fog(c, 70, 150);
  }
  // changer de carte sur l'écran avant match (ou « au hasard » au départ) : on reconstruit le décor, les créatures reprennent leur place
  function changerCarte(id) {
    if (!M || M.phase !== "avant") return;
    M.options.carte = id;
    const vrai = id === "hasard" ? carteAuHasard() : id;
    if (M.carteDef.id === vrai) return;
    try { M.carte.liberer(); } catch (e) { /* rien */ }
    M.carteDef = ARENE_CARTES[vrai]; M.carte = M.carteDef.construire(THREE, M.sc); fixerCiel(M.sc, M.carteDef);
    for (const f of M.tous) { const p = M.carte.depart[f.equipe][f.idx]; f.x = p[0]; f.z = p[1]; }
  }
  function quitter(rejouer) {
    if (!M) return;
    const m = M; M = null;
    try { if (window.MOMENTS && MOMENTS.superMontrer) MOMENTS.superMontrer(0, 0, false); } catch (e) { /* rien */ }   // Codeur 340
    for (const f of m.tous) { try { if (f.g.parent) f.g.parent.remove(f.g); } catch (e) { /* rien */ } }
    // Codeur 333 : les géométries des créatures (modèle + pièces fusionnées) étaient oubliées : ~50 de plus à chaque match enchaîné
    for (const f of m.tous) { try { f.g.traverse(y => { if (y.geometry && !y.geometry.userData.partage && y.geometry.dispose) y.geometry.dispose(); }); } catch (e) { /* rien */ } }
    try { m.carte.liberer(); } catch (e) { /* rien */ }
    // Codeur 357 : les réserves d'effets des autres fichiers (super-attaques-*.js : ~150 matériaux refaits à chaque match) n'étaient jamais libérées.
    // On libère tout matériau de la scène du match, SAUF les matériaux partagés (R, couleurs, mélange) et ceux des créatures (cache de modeles.js, réutilisé).
    try {
      const gardes = new Set();
      if (R) for (const k in R) { const v = R[k]; if (v && v.isMaterial) gardes.add(v); }
      if (R && R.couleurs) R.couleurs.forEach(v => gardes.add(v));
      if (R && R.mix) for (const k in R.mix) gardes.add(R.mix[k]);
      for (const f of m.tous) f.g.traverse(y => { if (y.material) for (const q of (Array.isArray(y.material) ? y.material : [y.material])) gardes.add(q); });
      m.sc.traverse(y => { if (y.material) for (const q of (Array.isArray(y.material) ? y.material : [y.material])) if (!gardes.has(q) && q.dispose) q.dispose(); });
    } catch (e) { /* rien */ }
    for (const p of m.anneaux) p.mesh.material.dispose(); for (const p of m.arcs) p.mesh.material.dispose(); for (const p of m.eclairs) p.mesh.material.dispose();
    for (const z of (m.zigs || [])) { z.mHalo.dispose(); z.mCoeur.dispose(); }   // Codeur 310
    if (m.ui.racine && m.ui.racine.parentNode) m.ui.racine.parentNode.removeChild(m.ui.racine);
    if (m.ui.tact && m.ui.tact.parentNode) m.ui.tact.parentNode.removeChild(m.ui.tact);
    document.body.classList.remove("en-arene");
    camera.fov = m.fovAvant || 55; camera.updateProjectionMatrix();
    for (const k in touches) touches[k] = false;
    tact.mx = tact.mz = 0; tact.atk = false; sourisEtat.bas = false;
    if (rejouer) { etat = m.etatAvant; lancer(m.options); return; }
    if (m.rec) { /* les graines et leurs billes font partie de la scène du match : rien d'autre à libérer */ }
    if (m.origine === "accueil") {
      etat = "depart";
      try { const a = document.getElementById("accueil"); if (a) a.classList.remove("cache"); } catch (e) { /* rien */ }
    } else {
      etat = "pre";
      try { if (typeof cameraPrete !== "undefined") cameraPrete = false; if (typeof musiqueCourante !== "undefined") musiqueCourante = null; if (typeof majEquipe === "function") majEquipe(); if (typeof majCompagnon === "function") majCompagnon(); if (typeof aide === "function" && typeof aidePre === "function") aide(aidePre()); } catch (e) { /* rien */ }
    }
    try { const f = m.options.surFin; if (f && m.resultat) f(m.resultat); } catch (e) { console.error(e); }
  }

  // ---------- interface (HTML) ----------
  function creerCss() {
    if (cssFait) return; cssFait = true;
    const s = document.createElement("style");
    s.textContent = `
body.en-arene > *:not(:first-child):not(#ar-ui):not(#ar-tact):not(script):not(style) { display: none !important; }
#ar-ui, #ar-tact { position: fixed; inset: 0; z-index: 60; pointer-events: none; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff; user-select: none; -webkit-user-select: none; touch-action: none; }
#ar-ui button, #ar-tact .ar-b, #ar-tact .ar-joy { pointer-events: auto; }
#ar-ui .ar-pile { position: absolute; top: 10px; display: flex; flex-direction: column; gap: 5px; }
#ar-ui .ar-g { left: 10px; } #ar-ui .ar-d { right: 10px; align-items: flex-end; }
#ar-ui .ar-c { background: rgba(20,40,24,.72); border-radius: 10px; padding: 4px 9px; min-width: 150px; font-size: 13px; border: 2px solid transparent; box-shadow: 0 2px 6px rgba(0,0,0,.3); }
#ar-ui .ar-c.actif { border-color: #ffe14a; background: rgba(30,60,30,.88); }
#ar-ui .ar-c.ko { opacity: .4; } #ar-ui .ar-c.att { opacity: .75; }
#ar-ui .ar-pips { display:inline-flex; gap: 3px; margin-left: 6px; vertical-align: middle; } #ar-ui .ar-pips i { width: 9px; height: 9px; border-radius: 50%; background: #5a6a5a; border: 1px solid rgba(255,255,255,.6); }
#ar-ui .ar-pips i.on { background: #cfe9c4; } #ar-ui .ar-pips i.act { background: #ffe14a; box-shadow: 0 0 5px #ffe14a; } #ar-ui .ar-pips i.ko { background: transparent; opacity: .45; }
#ar-ui .ar-suite { position:absolute; left:0; right:0; top: 26%; display:flex; justify-content:center; pointer-events:none; }
#ar-ui .ar-sb { background: rgba(250,252,246,.96); color:#1f2a1f; border-radius: 16px; padding: 10px 16px; text-align:center; box-shadow: 0 6px 22px rgba(0,0,0,.45); pointer-events:auto; max-width: calc(100% - 24px); }
#ar-ui .ar-sb h2 { margin: 0 0 4px; font-size: 20px; } #ar-ui .ar-sb small { display:block; margin-top: 4px; color:#55624f; }
#ar-ui .ar-sc { font-size: 18px; padding: 10px 16px; min-height: 52px; } #ar-ui .ar-sc small { display:inline; color: inherit; margin: 0; }
#ar-ui .ar-pick { display:block; width:100%; font: inherit; color: inherit; border: 3px solid transparent; cursor:pointer; } #ar-ui .ar-pick.sel { border-color: #e2b23a; background:#dff0cf; } #ar-ui .ar-pick:focus-visible { outline: 4px solid #e2b23a; }
#ar-ui .ar-ord { display:inline-block; min-width: 38px; text-align:center; background:#c9d3c0; color:#1f2a1f; border-radius: 8px; padding: 1px 7px; margin-right: 6px; font-weight: 800; font-size: 14px; } #ar-ui .ar-pick.sel .ar-ord { background:#2f7a2b; color:#fff; }
#ar-ui .ar-mini { display: none; margin-top: 2px; border-radius: 10px; border: 2px solid rgba(255,255,255,.75); background: rgba(20,40,24,.6); box-shadow: 0 2px 6px rgba(0,0,0,.35); pointer-events: none; }   /* Codeur 323 : mini-carte sous la colonne des adversaires */
#ar-ui .ar-note { margin: 0; color: #3d4a38; text-align: left; } #ar-ui .ar-note small { font-size: 13px; }
#ar-ui .ar-rel { font-size: 13px; text-align:left; background:#f1f4ec; border-radius: 10px; padding: 4px 9px; margin-top: 4px; } #ar-ui .ar-rel.adv { background:#f8ebe4; }
#ar-ui .ar-c b { font-size: 14px; } #ar-ui .ar-c .ar-k { display:inline-block; background:#ffe14a; color:#222; border-radius:5px; padding:0 5px; margin-right:5px; font-weight:700; font-size:12px; }
#ar-ui .ar-bv { height: 7px; border-radius: 4px; background: rgba(255,255,255,.25); margin-top: 3px; overflow: hidden; }
#ar-ui .ar-bv > i { display:block; height:100%; width:100%; background:#5fdc72; transition: width .15s; }
#ar-ui .ar-d .ar-bv > i { background:#f2683f; }
#ar-ui .ar-bs { height: 4px; border-radius: 3px; background: rgba(255,255,255,.18); margin-top: 3px; overflow: hidden; }
#ar-ui .ar-bs > i { display:block; height:100%; width:0; background:#ffd23a; }
#ar-ui .ar-c.pret .ar-bs > i { background:#fff6a8; box-shadow: 0 0 8px #ffe14a; }
#ar-ui .ar-haut { position:absolute; top: 8px; left: 50%; transform: translateX(-50%); background: rgba(20,40,24,.72); border-radius: 12px; padding: 4px 16px; font-size: 22px; font-weight: 700; letter-spacing: 1px; }
#ar-ui .ar-centre { position:absolute; left:0; right:0; top: 32%; text-align:center; font-size: 76px; font-weight: 800; text-shadow: 0 4px 14px rgba(0,0,0,.55); transition: opacity .3s; }
#ar-ui .ar-centre small { display:block; font-size: 24px; font-weight: 600; margin-top: 6px; }
#ar-ui .ar-aide { position:absolute; bottom: 12px; left:50%; transform: translateX(-50%); background: rgba(0,0,0,.6); border-radius: 10px; padding: 7px 14px; font-size: 14px; text-align:center; max-width: calc(100% - 24px); transition: opacity .6s; }
#ar-ui .ar-super { position:absolute; bottom: 52px; left:50%; transform: translateX(-50%); width: min(300px, 60%); text-align:center; font-size: 13px; }
#ar-ui .ar-super .ar-rail { height: 12px; border-radius: 7px; background: rgba(0,0,0,.45); overflow:hidden; border: 2px solid rgba(255,255,255,.55); margin-top: 3px; }
#ar-ui .ar-super .ar-rail > i { display:block; height:100%; width:0; background:#ffd23a; }
#ar-ui .ar-super.pret .ar-rail > i { background:#fff6a8; box-shadow: 0 0 10px 2px #ffe14a; }
#ar-ui .ar-msg { position:absolute; top: 52px; left:50%; transform: translateX(-50%); text-align:center; font-size: 16px; display:flex; flex-direction:column; gap:4px; align-items:center; }
#ar-ui .ar-msg span { background: rgba(20,40,24,.78); border-radius: 10px; padding: 3px 12px; }
#ar-ui .ar-fen { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background: rgba(10,25,12,.55); pointer-events:auto; padding: 12px; overflow:auto; }
#ar-ui .ar-boite { background: rgba(250,252,246,.96); color: #1f2a1f; border-radius: 18px; padding: 18px 22px; max-width: 760px; width: 100%; box-shadow: 0 8px 30px rgba(0,0,0,.4); text-align:center; max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; }
#ar-ui .ar-def { display: block; visibility: hidden; margin: 0 auto 2px; height: 20px; line-height: 20px; font-size: 13px; font-weight: 800; color: #2f5d2b; cursor: pointer; animation: ar-def 1s ease-in-out infinite alternate; } @keyframes ar-def { from { transform: translateY(-2px); } to { transform: translateY(2px); } }   /* Codeur 323 : l'indice a sa place réservée dans la barre du bas (il ne recouvre plus le texte) */
#ar-ui .ar-boite.def .ar-def { visibility: visible; }
#ar-ui .ar-bas { position: sticky; bottom: -18px; margin: 8px -22px -18px; padding: 4px 12px 12px; background: rgba(250,252,246,1); box-shadow: 0 -6px 10px -4px rgba(40,60,40,.25); z-index: 2; }
@media (max-height: 520px) { #ar-ui .ar-fen { padding: 6px; } #ar-ui .ar-boite { padding: 8px 14px; } #ar-ui .ar-boite h1 { font-size: 22px; margin: 0; } #ar-ui .ar-boite p { margin: 2px 0; font-size: 13px; } #ar-ui .ar-bas { bottom: -8px; margin: 6px -14px -8px; padding: 4px 10px 8px; } #ar-ui .ar-bas-fin #poki-doubler { margin: 6px auto 0 !important; padding: 5px 10px !important; } }   /* Codeur 344 : fin de match lisible en paysage téléphone, boutons toujours visibles */
#ar-ui .ar-fl { position: absolute; left: 0; top: 0; display: none; flex-direction: column; align-items: center; pointer-events: none; will-change: transform; z-index: 2; }
#ar-ui .ar-fl i { display:block; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 30px solid #f2683f; filter: drop-shadow(0 0 3px #fff) drop-shadow(0 2px 3px rgba(0,0,0,.6)); }
#ar-ui .ar-fl span { margin-top: 2px; background: rgba(150,40,20,.85); border: 2px solid #fff; border-radius: 9px; padding: 0 6px; font-size: 12px; font-weight: 800; white-space: nowrap; }
#ar-ui .ar-fl.al { z-index: 1; opacity: .85; }
#ar-ui .ar-fl.al i { border-left-width: 9px; border-right-width: 9px; border-bottom: 18px solid #4aa0ff; filter: drop-shadow(0 0 2px #fff) drop-shadow(0 1px 2px rgba(0,0,0,.5)); }
#ar-ui .ar-fl.al span { margin-top: 1px; background: rgba(25,70,140,.8); border: 1px solid #fff; border-radius: 7px; padding: 0 4px; font-size: 10px; font-weight: 700; }
#ar-ui .ar-fl.proche i { animation: ar-pls .5s ease-in-out infinite alternate; } @keyframes ar-pls { from { opacity: .65; } to { opacity: 1; } }
#ar-ui .ar-boite h1 { margin: 0 0 4px; font-size: 28px; } #ar-ui .ar-boite p { margin: 4px 0; font-size: 15px; }
#ar-ui .ar-vs { display:grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items:center; margin: 12px 0; }
#ar-ui .ar-vs .ar-big { font-size: 26px; font-weight: 800; color:#b8862a; }
#ar-ui .ar-eq { display:flex; flex-direction:column; gap: 6px; } #ar-ui .ar-eq h2 { margin: 0; font-size: 16px; }
#ar-ui .ar-p { background:#eef5e6; border-radius:12px; padding: 6px 10px; text-align:left; font-size:14px; } #ar-ui .ar-p.adv { background:#f8ebe4; }
#ar-ui .ar-p b { font-size:16px; } #ar-ui .pastille { display:inline-flex; align-items:center; gap:3px; border-radius: 9px; padding: 1px 7px; font-size: 12px; font-weight: 700; margin-left: 4px; vertical-align: middle; }
#ar-ui .ar-bt { font: inherit; font-size: 18px; font-weight: 700; padding: 11px 24px; border: none; border-radius: 12px; cursor: pointer; background:#e6e9e3; color:#1f2a1f; margin: 4px 5px; min-height: 46px; }
#ar-ui .ar-bt.v { background:#2f7a2b; color:#fff; } #ar-ui .ar-bt:focus-visible { outline: 4px solid #e2b23a; }
#ar-ui .ar-xp { text-align:left; margin: 10px auto; max-width: 420px; font-size: 15px; }
#ar-ui .ar-xp div { margin: 3px 0; padding: 4px 10px; background:#eef5e6; border-radius: 9px; }
#ar-ui .ar-choix { margin: 8px 0 2px; text-align: center; } #ar-ui .ar-choix h2 { margin: 0 0 2px; font-size: 14px; color: #55624f; font-weight: 700; }
#ar-ui .ar-ch { font: inherit; font-size: 15px; font-weight: 700; padding: 7px 13px; margin: 3px; border: 3px solid transparent; border-radius: 11px; cursor: pointer; background: #e6e9e3; color: #1f2a1f; min-height: 38px; }
#ar-ui .ar-ch.sel { background: #2f7a2b; color: #fff; border-color: #e2b23a; } #ar-ui .ar-ch:focus-visible { outline: 4px solid #e2b23a; }
#ar-ui .ar-desc { font-size: 14px; color: #3d4a38; min-height: 2.4em; margin: 2px 0 4px; }
#ar-ui.rec .ar-msg { top: 190px; }
@media (max-width: 520px) and (orientation: portrait) {
  #ar-ui .ar-pile { top: 6px; gap: 3px; } #ar-ui .ar-g { left: 5px; } #ar-ui .ar-d { right: 5px; }
  #ar-ui .ar-c { min-width: 0; width: 132px; box-sizing: border-box; padding: 2px 6px; font-size: 11px; border-radius: 8px; }
  #ar-ui .ar-c > div:first-child { display: flex; align-items: center; white-space: nowrap; overflow: hidden; }
  #ar-ui .ar-c b { font-size: 12px; overflow: hidden; text-overflow: ellipsis; } #ar-ui .ar-c small { display: none; } #ar-ui .ar-c .ar-k { font-size: 10px; padding: 0 3px; margin-right: 3px; }
  #ar-ui .ar-pips { margin-left: auto; padding-left: 3px; } #ar-ui .ar-pips i { width: 7px; height: 7px; }
  #ar-ui .ar-bv { height: 5px; margin-top: 2px; } #ar-ui .ar-bs { height: 3px; margin-top: 2px; }
  #ar-ui .ar-haut { top: 6px; font-size: 17px; padding: 2px 9px; border-radius: 9px; }
  #ar-ui .ar-msg { top: 118px; font-size: 13px; } #ar-ui .ar-cr { top: 150px; } #ar-ui .ar-cr b { font-size: 44px; } #ar-ui .ar-rec { top: 38px; font-size: 13px; }
  #ar-ui .ar-centre { top: 34%; font-size: 56px; }
  #ar-ui .ar-fl span { font-size: 11px; padding: 0 4px; }
}
#ar-ui .ar-rec { position:absolute; top: 46px; left: 50%; transform: translateX(-50%); display:flex; gap: 8px; align-items:center; font-size: 17px; font-weight: 800; }
#ar-ui .ar-rec span { background: rgba(20,40,24,.78); border-radius: 10px; padding: 3px 12px; } #ar-ui .ar-rec .r0 { border-bottom: 4px solid #4aa8ff; } #ar-ui .ar-rec .r1 { border-bottom: 4px solid #ff6a4a; }
#ar-ui .ar-cr { position:absolute; top: 84px; left: 50%; transform: translateX(-50%); text-align:center; font-weight: 800; border-radius: 16px; padding: 4px 22px 6px; box-shadow: 0 4px 14px rgba(0,0,0,.4); display:none; white-space: nowrap; }
#ar-ui .ar-cr b { display:block; font-size: 60px; line-height: 1.05; } #ar-ui .ar-cr small { font-size: 17px; }
#ar-ui .ar-cr.nous { background: rgba(30,90,170,.88); } #ar-ui .ar-cr.eux { background: rgba(190,70,30,.9); }
#ar-tact .ar-joy { position:absolute; left: 24px; bottom: 26px; width: 140px; height: 140px; border-radius: 50%; background: rgba(255,255,255,.18); border: 3px solid rgba(255,255,255,.5); touch-action:none; }
#ar-tact .ar-joy i { position:absolute; left: 50%; top: 50%; width: 62px; height: 62px; margin: -31px 0 0 -31px; border-radius: 50%; background: rgba(255,255,255,.55); }
#ar-tact .ar-b { position:absolute; border-radius: 50%; border: 3px solid rgba(255,255,255,.7); background: rgba(40,70,40,.6); color:#fff; font-weight:800; font-size: 15px; display:flex; align-items:center; justify-content:center; text-align:center; touch-action:none; }
`;
    document.head.appendChild(s);
  }

  function tactile() { return /[?&]tactile=1/.test(location.search) || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches); }
  function construireInterface() {
    const r = document.createElement("div"); r.id = "ar-ui"; document.body.appendChild(r); M.ui.racine = r;
    r.innerHTML = `<div class="ar-pile ar-g" id="ar-g"></div><div class="ar-pile ar-d" id="ar-d"></div><div class="ar-haut" id="ar-temps" style="display:none"></div>
      <div class="ar-rec" id="ar-rec" style="display:none"></div><div class="ar-cr" id="ar-cr"></div><div class="ar-msg" id="ar-msg"></div><div class="ar-centre" id="ar-centre"></div><div id="ar-fls"></div><div class="ar-super" id="ar-super" style="display:none">ULTIME<div class="ar-rail"><i></i></div></div>
      <div class="ar-aide" id="ar-aide" style="display:none"></div><div id="ar-fen"></div>`;
    const q = id => r.querySelector("#" + id);
    M.ui.g = q("ar-g"); M.ui.d = q("ar-d"); M.ui.temps = q("ar-temps"); M.ui.msg = q("ar-msg"); M.ui.centre = q("ar-centre"); M.ui.super = q("ar-super");
    M.ui.superBarre = M.ui.super.querySelector("i"); M.ui.aide = q("ar-aide"); M.ui.fen = q("ar-fen"); M.ui.rec = q("ar-rec"); M.ui.cr = q("ar-cr");
    M.ui.suite = document.createElement("div"); M.ui.suite.className = "ar-suite"; M.ui.suite.style.display = "none"; r.appendChild(M.ui.suite);
    M.ui.cartes = [];
    M.ui.fls = q("ar-fls"); M.ui.fleches = [];   // Codeur 318 : une flèche de bord d'écran par adversaire
    M.slots[1].forEach(() => { const a = document.createElement("div"); a.className = "ar-fl"; a.innerHTML = "<i></i><span></span>"; M.ui.fls.appendChild(a); M.ui.fleches.push({ a, i: a.firstChild, sp: a.lastChild, txt: "", disp: false }); });
    M.ui.flAl = [];   // Codeur 322 : flèches alliées (bleues, petites, sans pulsation) vers mes alliés hors champ
    M.slots[0].forEach(() => { const a = document.createElement("div"); a.className = "ar-fl al"; a.innerHTML = "<i></i><span></span>"; M.ui.fls.appendChild(a); M.ui.flAl.push({ a, i: a.firstChild, sp: a.lastChild, txt: "", disp: false }); });
    for (let eq = 0; eq < 2; eq++) M.slots[eq].forEach(sl => {   // Codeur 305 : une carte par combattant (sa créature du moment + ses points de relais)
      const c = document.createElement("div"); c.className = "ar-c";
      c.innerHTML = `<div><span class="ar-k"></span><b></b> <small></small><span class="ar-pips"></span></div><div class="ar-bv"><i></i></div><div class="ar-bs"><i></i></div>`;
      c.querySelector(".ar-k").textContent = eq === 1 ? "Eux" : sl.s === 0 ? "Toi" : "Allié";
      const pips = c.querySelector(".ar-pips"); for (let i = 0; i < Math.min(sl.relais.length, REG.relais.taille); i++) pips.appendChild(document.createElement("i"));
      (eq === 0 ? M.ui.g : M.ui.d).appendChild(c);
      M.ui.cartes[eq * 3 + sl.s] = { c, nom: c.querySelector("b"), niv: c.querySelector("small"), pips: pips.children, pv: c.querySelector(".ar-bv > i"), sup: c.querySelector(".ar-bs > i"), dernier: -1, dernierS: -1, etat: "", cur: null, pk: "" };
    });
    M.ui.mini = document.createElement("canvas"); M.ui.mini.className = "ar-mini"; M.ui.d.appendChild(M.ui.mini); M.ui.miniT = 0; M.ui.miniStat = null;
    if (tactile()) construireTactile();
    ecranAvant();
  }

  function ecranAvant() {
    const sl0 = M.slots[0][0];
    const ligne = (f, adv) => `<span class="ar-ord"></span><b>${esc(nomDe(f))}</b> ${typeof pastille === "function" ? pastille(f.elems.length > 1 ? f.elems : f.elem) : esc(f.elem)}<br><small>niveau ${f.niv} · ${f.mixte ? "éclair de loin, poing de près" : f.dist ? "attaque de loin" : "attaque de près"}${f.c ? "" : adv ? "" : " · invitée"}</small>`;
    const rel = (sl, adv) => `<div class="ar-rel${adv ? " adv" : ""}">${sl.relais.map(f => `<b>${esc(nomDe(f))}</b> <small>niv. ${f.niv}</small>`).join(" › ")}</div>`;
    const modes = Object.keys(ARENE.modes).map(k => `<button class="ar-ch" type="button" data-mode="${k}">${esc(ARENE.modes[k].nom)}</button>`).join("");
    const cartes = `<button class="ar-ch" type="button" data-carte="hasard">Au hasard</button>` + Object.keys(ARENE_CARTES).map(k => `<button class="ar-ch" type="button" data-carte="${k}">${esc(ARENE_CARTES[k].nom)}</button>`).join("");
    const allies = M.slots[0].slice(1), advs = M.slots[1], repos = sl0.relais.length > REG.relais.taille;
    M.ui.fen.innerHTML = `<div class="ar-fen"><div class="ar-boite">
      <h1>${esc(M.options.titre || "Arène")}</h1>${M.options.infoAvant ? `<p>${M.options.infoAvant}</p>` : ""}
      ${M.options.sansChoix ? "" : `<div class="ar-choix"><h2>Le mode</h2>${modes}</div><div class="ar-choix"><h2>La carte</h2>${cartes}</div>`}
      <p class="ar-desc" id="ar-desc"></p>
      <div class="ar-vs"><div class="ar-eq"><h2>${sl0.relais.length > 1 ? "Tes créatures : touche-les dans l'ordre où elles entrent" : "Ta créature"}</h2>${repos ? `<p class="ar-note"><small>${NOMBRES[REG.relais.taille].replace(/^./, c => c.toUpperCase())} créature${REG.relais.taille > 1 ? "s" : ""} jouent, l'autre reste au repos : elle ne joue pas ce match, mais elle gagne quand même de l'expérience.</small></p>` : ""}${sl0.relais.map((f, i) => `<button class="ar-p ar-pick" type="button" data-i="${i}">${ligne(f, false)}</button>`).join("")}${allies.length ? `<h2>Tes deux alliés (l'ordinateur)</h2>${allies.map(sl => rel(sl, false)).join("")}` : `<p><small>Tu joues seul contre trois !</small></p>`}</div><div class="ar-big">contre</div><div class="ar-eq"><h2>${advs.length} adversaires (l'ordinateur)</h2>${advs.map(sl => rel(sl, true)).join("")}<p><small>${REG.relais.taille > 1 ? "Chacun a " + NOMBRES[REG.relais.taille] + " créatures, mais une seule sur le terrain : quand elle est K.O., la suivante arrive." : "Chacun a une seule créature."}</small></p></div></div>
      <p><small>Niveau des adversaires : ${NOMS_IA[M.iaNiveau] || "normal"}</small></p>
      <p><small>${tactile() ? "Joystick à gauche pour bouger ; boutons à droite : attaque, ultime, esquive." : "ZQSD ou flèches : bouger · Espace ou clic : attaquer · E : ultime · Maj : esquive"}</small></p>
      <div class="ar-bas"><div class="ar-def" id="ar-def">▼ Fais défiler : il y a la suite (tes alliés)</div><button class="ar-bt v" id="ar-go" type="button">Commencer</button><button class="ar-bt" id="ar-ret" type="button">Retour</button></div></div></div>`;
    // l'ordre d'entrée : on touche les créatures dans l'ordre voulu (1re, 2e, 3e) ; une pression de plus recommence ; la manette : croix = qui entre en premier
    M.depart = { base: sl0.relais.slice(), choisis: [] };
    const majOrdre = () => {
      const ch = M.depart.choisis;
      M.ui.fen.querySelectorAll(".ar-pick").forEach((b, i) => {
        const f = M.depart.base[i], k = ch.indexOf(f);
        b.classList.toggle("sel", k >= 0);
        b.querySelector(".ar-ord").textContent = k >= REG.relais.taille ? "repos" : k >= 0 ? (k === 0 ? "1re" : (k + 1) + "e") : "?";
      });
    };
    const appliquer = () => {   // l'ordre = les choisies, puis les autres dans l'ordre de l'équipe
      const ch = M.depart.choisis, reste = M.depart.base.filter(f => ch.indexOf(f) < 0);
      ordonnerRelais(sl0, ch.concat(reste));
    };
    M.choisirDepart = i => {
      const f = M.depart.base[i]; if (!f || M.phase !== "avant") return;
      const D = M.depart; if (D.choisis.length >= D.base.length || D.choisis.indexOf(f) >= 0) D.choisis = [];
      D.choisis.push(f);
      if (D.choisis.length === D.base.length - 1) D.choisis.push(D.base.find(g => D.choisis.indexOf(g) < 0));
      appliquer(); majOrdre();
    };
    M.premierSuivant = d => { const D = M.depart, cur = D.base.indexOf(sl0.relais[0]); D.choisis = [D.base[(cur + d + D.base.length) % D.base.length]]; appliquer(); majOrdre(); };
    M.depart.choisis = sl0.relais.slice(); majOrdre();
    M.ui.fen.querySelectorAll(".ar-pick").forEach(b => b.addEventListener("click", () => M.choisirDepart(+b.dataset.i)));
    const maj = () => {
      for (const b of M.ui.fen.querySelectorAll("[data-mode]")) b.classList.toggle("sel", b.dataset.mode === M.mode);
      for (const b of M.ui.fen.querySelectorAll("[data-carte]")) b.classList.toggle("sel", b.dataset.carte === M.options.carte);
      const c = M.options.carte === "hasard" ? "Une carte tirée au hasard." : ARENE_CARTES[M.options.carte].texte;
      M.ui.fen.querySelector("#ar-desc").textContent = M.modeDef.texte + " " + c;
    };
    for (const b of M.ui.fen.querySelectorAll("[data-mode]")) b.addEventListener("click", () => { M.mode = b.dataset.mode; M.modeDef = ARENE.modes[M.mode]; M.options.mode = M.mode; maj(); });
    for (const b of M.ui.fen.querySelectorAll("[data-carte]")) b.addEventListener("click", () => { changerCarte(b.dataset.carte); maj(); });
    maj();
    {   // Codeur 322 : indice « il y a la suite » tant que la boîte n'est pas défilée jusqu'en bas
      const bt = M.ui.fen.querySelector(".ar-boite"), ind = () => bt.classList.toggle("def", bt.scrollHeight - bt.scrollTop - bt.clientHeight > 24);
      bt.addEventListener("scroll", ind); window.addEventListener("resize", ind); setTimeout(ind, 30); setTimeout(ind, 400);
      M.ui.fen.querySelector("#ar-def").addEventListener("click", () => bt.scrollBy({ top: bt.clientHeight * 0.7, behavior: "smooth" }));
    }
    M.ui.fen.querySelector("#ar-go").addEventListener("click", demarrerCompte);
    M.ui.fen.querySelector("#ar-ret").addEventListener("click", () => quitter(false));
    setTimeout(() => { if (M && M.phase === "avant") { try { M.ui.fen.querySelector("#ar-go").focus(); } catch (e) { /* rien */ } } }, 50);
  }
  function demarrerCompte() {
    if (!M || M.phase !== "avant") return;
    M.ui.fen.innerHTML = ""; M.phase = "compte"; M.tPhase = 0;
    if (M.modeDef.init) M.modeDef.init(M);
    M.ui.rec.style.display = M.mode === "recolte" ? "" : "none"; M.ui.racine.classList.toggle("rec", M.mode === "recolte");
    M.ui.super.style.display = ""; M.ui.temps.style.display = ""; M.ui.aide.style.display = "";
    M.ui.aide.textContent = tactile() ? "Joystick : bouger · Attaque : tirer · ULTIME quand il brille" : "ZQSD / flèches : bouger · Espace ou clic : attaque · E : ultime · Maj : esquive";
    try { if (typeof activerSon === "function") activerSon(); } catch (e) { /* rien */ }
  }
  function message(texte) {
    if (!M || M.sim) return;
    const s = document.createElement("span"); s.textContent = texte; M.ui.msg.appendChild(s);
    while (M.ui.msg.children.length > 3) M.ui.msg.removeChild(M.ui.msg.firstChild);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 3200);
  }
  // Codeur 318 : flèches au bord de l'écran vers les adversaires hors champ (taille et distance selon la proximité)
  const vFl = new THREE.Vector3();
  function majFleches() {
    const F = M.ui.fleches; if (!F) return;
    const jeu = (M.phase === "jeu" || M.phase === "compte") && M.hum && !M.evo;
    const W = window.innerWidth, H = window.innerHeight, tac = tactile(), port = H > W;
    // Codeur 322 : marges tactiles paysage : colonnes de cartes (haut gauche / droite), joystick et boutons (bas) ; arrivée du bandeau haut
    let paysT = tac && !port, mx = paysT ? 36 : 30, mh = port ? 64 : 58, mb = tac ? (port ? 300 : 178) : 56;   // paysage tactile : au-dessus de l'aide (bandeau du bas) et des boutons
    // Codeur 403 : les flèches ne passent jamais sous la barre d'aide du bas (sa hauteur varie : 1 à 3 lignes) : marge basse = de son bord haut + demi-flèche
    const rAide = M.ui.aide && M.ui.aide.style.display !== "none" ? M.ui.aide.getBoundingClientRect() : null;
    if (rAide && rAide.height) mb = Math.max(mb, H - rAide.top + 30);
    let ml = paysT ? 168 : mx, mr = paysT ? 168 : mx;   // en paysage tactile : on reste entre les cartes d'équipe (gauche / droite)
    // Codeur 330 : en paysage, marges MESURÉES sur les colonnes de cartes (avec la mini-carte) : les flèches ne passent plus dessous
    if (!port) {
      const nw = performance.now();
      if (!M.ui.flMarge || nw - M.ui.flMarge.t > 400 || M.ui.flMarge.W !== W) {
        const rg = M.ui.g.getBoundingClientRect(), rd = M.ui.d.getBoundingClientRect();
        M.ui.flMarge = { t: nw, W, l: rg.width ? rg.right + 26 : 0, r: rd.width ? W - rd.left + 26 : 0 };
      }
      ml = Math.max(ml, M.ui.flMarge.l, mx); mr = Math.max(mr, M.ui.flMarge.r, mx);
    }
    if (jeu) { camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); }
    const poser = (u, e, ally) => {
      let montre = false;
      if (jeu && u && e && !e.ko && e.vu[0]) {
        vFl.set(e.x, e.h * 0.5, e.z).project(camera);
        const sx = (vFl.x * 0.5 + 0.5) * W, sy = (-vFl.y * 0.5 + 0.5) * H, derriere = vFl.z > 1;
        if (derriere || sx < 10 || sx > W - 10 || sy < 10 || sy > H - 10) {
          let dx = sx - W / 2, dy = sy - H / 2; if (derriere) { dx = -dx; dy = -dy; }
          const cx = (ml + W - mr) / 2, cy = (mh + H - mb) / 2, ex = (W - ml - mr) / 2, ey = (H - mh - mb) / 2;
          const kk = Math.min(Math.abs(dx) > 1e-3 ? ex / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? ey / Math.abs(dy) : 1e9);
          const px = cx + dx * kk, py = cy + dy * kk, ang = Math.atan2(dy, dx) + Math.PI / 2;
          const d = Math.hypot(e.x - M.hum.x, e.z - M.hum.z), sc = ally ? 1 : d < 14 ? 1.3 : d < 28 ? 1.05 : 0.85;
          u.a.style.transform = `translate(${px.toFixed(0)}px,${py.toFixed(0)}px) translate(-50%,-50%) scale(${sc})`;
          u.i.style.transform = `rotate(${ang.toFixed(3)}rad)`;
          u.px = px; u.py = py; u.d = d; u.al = ally;
          const txt = Math.round(d) + " m"; if (txt !== u.txt) { u.txt = txt; u.sp.textContent = txt; }
          if (!ally) u.a.classList.toggle("proche", d < 14);
          montre = true;
        }
      }
      if (u && montre !== u.disp) { u.disp = montre; u.a.style.display = montre ? "flex" : "none"; }
    };
    M.slots[1].forEach((sl, n) => poser(F[n], sl.actif, false));
    if (M.ui.flAl) M.slots[0].forEach((sl, n) => poser(M.ui.flAl[n], sl.actif && sl.actif !== M.hum ? sl.actif : null, true));
    // Codeur 330 : deux flèches trop proches (étiquettes qui se chevauchent) = une seule, « ×2 » ; une flèche alliée sous une rouge disparaît
    const grouper = L => { const vus = L.filter(u => u.disp);
      for (let i = 0; i < vus.length; i++) { const u = vus[i]; if (!u.disp) continue; let n = 1, dm = u.d;
        for (let j = i + 1; j < vus.length; j++) { const v = vus[j]; if (!v.disp || Math.hypot(v.px - u.px, v.py - u.py) > 62) continue; n++; dm = Math.min(dm, v.d); v.disp = false; v.a.style.display = "none"; }
        if (n > 1) { const t = "×" + n + " · " + Math.round(dm) + " m"; if (t !== u.txt) { u.txt = t; u.sp.textContent = t; } }
      } };
    grouper(F); if (M.ui.flAl) grouper(M.ui.flAl);
    if (M.ui.flAl) for (const w of M.ui.flAl) if (w.disp && F.some(u => u.disp && Math.hypot(w.px - u.px, w.py - u.py) < 62)) { w.disp = false; w.a.style.display = "none"; }
  }
  // Codeur 323 : mini-carte (canvas 2D, ~10 images/s) : contour du terrain, rochers et buissons simplifiés, moi (doré), alliés (bleu), ennemis (rouge, seulement vus : e.vu[0])
  function majMini(dt) {
    const cv = M.ui.mini; if (!cv) return;
    const voir = (M.phase === "jeu" || M.phase === "compte") && !!M.hum && !M.evo && !!M.carte && !!M.carte.demi;
    if (voir !== !!M.ui.miniVu) { M.ui.miniVu = voir; cv.style.display = voir ? "block" : "none"; }
    if (!voir) return;
    M.ui.miniT += dt; if (M.ui.miniT < 0.1) return; M.ui.miniT = 0;
    const W = window.innerWidth, H = window.innerHeight, grand = Math.min(W, H) >= 560 && W >= 760 && !tactile(), pays = tactile() && W > H, S = grand ? 124 : pays ? 72 : 80;
    const cible = pays ? M.ui.g : M.ui.d; if (cv.parentNode !== cible) cible.appendChild(cv);   // paysage tactile : sous les cartes de gauche (à droite il y a les boutons)
    cv.style.alignSelf = pays ? "flex-start" : "";   // petite en tactile et en portrait
    const A = M.carte.demi.a, B = M.carte.demi.b, k = (S - 4) / (2 * Math.max(A, B)), w = Math.round(2 * A * k) + 4, h = Math.round(2 * B * k) + 4;
    if (cv.width !== w || cv.height !== h || !M.ui.miniStat || M.ui.miniStat.carte !== M.carte) {   // la couche fixe : terrain, rochers, buissons (refaite si la carte ou la taille change)
      cv.width = w; cv.height = h; cv.style.width = w + "px"; cv.style.height = h + "px";
      const st = document.createElement("canvas"); st.width = w; st.height = h; const g = st.getContext("2d");
      const px = x => 2 + (x + A) * k, pz = z => 2 + (z + B) * k;
      g.fillStyle = "#7fae62"; const pas = Math.max(1, Math.floor(Math.min(w, h) / 70));
      for (let j = 0; j < h; j += pas) for (let i = 0; i < w; i += pas) { const x = (i + pas / 2 - 2) / k - A, z = (j + pas / 2 - 2) / k - B; if (M.carte.dedans(x, z, 0)) g.fillRect(i, j, pas, pas); }
      g.fillStyle = "rgba(40,100,40,.9)"; for (const u of M.carte.buissons) { g.beginPath(); g.arc(px(u.x), pz(u.z), Math.max(2, u.r * k), 0, 6.283); g.fill(); }
      g.fillStyle = "#6b6358"; for (const u of M.carte.obstacles) { g.beginPath(); g.arc(px(u.x), pz(u.z), Math.max(1.5, u.r * k), 0, 6.283); g.fill(); }
      M.ui.miniStat = { carte: M.carte, can: st, k, A, B };
    }
    const T = M.ui.miniStat, g = cv.getContext("2d"), kk = T.k;
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(T.can, 0, 0);
    const pt = (f, col, r, bord) => { const x = 2 + (f.x + T.A) * kk, z = 2 + (f.z + T.B) * kk; g.beginPath(); g.arc(x, z, r, 0, 6.283); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = bord; g.stroke(); };
    for (const f of M.tous) {
      if (f.ko || f === M.hum || f.equipe !== 1 || !f.vu[0]) continue;   // un ennemi caché dans un buisson n'apparaît pas
      pt(f, "#f2483f", 3.5, "#fff");
    }
    for (const f of M.tous) if (!f.ko && f !== M.hum && f.equipe === 0) pt(f, "#3f9bff", 3.5, "#fff");
    pt(M.hum, "#ffd23a", 4.5, "#5a3a00");
  }
  function majInterface() {
    majFleches(); majMini(M.dtUi || 0.016);
    for (let eq = 0; eq < 2; eq++) for (const sl of M.slots[eq]) {
      const u = M.ui.cartes[eq * 3 + sl.s], f = sl.actif || sl.dernier || sl.relais[0], fini = !candidats(sl).length && !sl.actif;
      if (u.cur !== f) { u.cur = f; u.nom.textContent = nomDe(f); u.niv.textContent = "niv. " + f.niv; }
      const frac = f.ko ? 0 : f.pv / f.pvMax;
      if (Math.abs(frac - u.dernier) > 0.004) { u.dernier = frac; u.pv.style.width = Math.max(0, frac * 100).toFixed(1) + "%"; }
      const sf = f.ko ? 0 : f.super / 100;
      if (Math.abs(sf - u.dernierS) > 0.01) { u.dernierS = sf; u.sup.style.width = clamp(sf * 100, 0, 100).toFixed(0) + "%"; }   // Codeur 301 : jamais de barre négative (Supergiga à -60)
      const e = (fini ? "ko " : !sl.actif ? "att " : "") + (f.humain ? "actif " : "") + (f.super >= 100 && !f.ko ? "pret" : "");
      if (e !== u.etat) { u.etat = e; u.c.className = "ar-c " + e; }
      let pk = ""; for (const g of sl.relais) if (g.rang < REG.relais.taille) pk += g.eliminee ? "k" : g === sl.actif ? "a" : "o";
      if (pk !== u.pk) { u.pk = pk; for (let i = 0; i < pk.length; i++) u.pips[i].className = pk[i] === "k" ? "ko" : pk[i] === "a" ? "act" : "on"; }
    }
    const h = M.hum;
    if (h) {
      M.ui.superBarre.style.width = clamp(h.super, 0, 100).toFixed(0) + "%";
      M.ui.super.className = "ar-super" + (h.super >= 100 ? " pret" : "");
      M.ui.super.firstChild.nodeValue = h.super >= 100 ? (tactile() ? "ULTIME prête !" : "ULTIME prête ! (E)") : "ULTIME";
    }
    const reste = Math.max(0, (M.modeDef.duree || REG.dureeMax) - M.dureeJeu), mm = Math.floor(reste / 60), ss = Math.floor(reste % 60);
    const tt = mm + ":" + String(ss).padStart(2, "0");
    if (M.ui.tempsTxt !== tt) { M.ui.tempsTxt = tt; M.ui.temps.textContent = tt; }
    if (h && M.ui.aideX0 === undefined && M.phase === "jeu") M.ui.aideX0 = [h.x, h.z];
    const bouge = h && M.ui.aideX0 && Math.hypot(h.x - M.ui.aideX0[0], h.z - M.ui.aideX0[1]) > 2.5;   // Codeur 330 : l'aide part au premier mouvement
    if (M.ui.aide.style.display !== "none" && (bouge || M.dureeJeu > (tactile() ? 3.5 : 9))) M.ui.aide.style.opacity = "0";   // Codeur 301 : en tactile l'aide part plus vite
  }

  // ---------- commandes tactiles (joystick + boutons) ----------
  function construireTactile() {
    const r = document.createElement("div"); r.id = "ar-tact"; document.body.appendChild(r); M.ui.tact = r;
    r.innerHTML = `<div class="ar-joy" id="ar-joy"><i></i></div>
      <div class="ar-b" id="ar-ba" style="right:22px;bottom:34px;width:96px;height:96px;font-size:18px">Attaque</div>
      <div class="ar-b" id="ar-bs" style="right:130px;bottom:30px;width:70px;height:70px;background:rgba(150,110,20,.7)">Ultime</div>
      <div class="ar-b" id="ar-be" style="right:142px;bottom:112px;width:62px;height:62px">Esquive</div>`;
    const joy = r.querySelector("#ar-joy"), pouce = joy.querySelector("i"); let id = null;
    const lire = e => {
      const b = joy.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      let dx = (e.clientX - cx) / 52, dz = (e.clientY - cy) / 52; const n = Math.hypot(dx, dz);
      if (n > 1) { dx /= n; dz /= n; }
      tact.mx = Math.abs(dx) + Math.abs(dz) < 0.15 ? 0 : dx; tact.mz = Math.abs(dx) + Math.abs(dz) < 0.15 ? 0 : dz;
      pouce.style.transform = `translate(${dx * 38}px,${dz * 38}px)`;
    };
    joy.addEventListener("pointerdown", e => { e.preventDefault(); id = e.pointerId; try { joy.setPointerCapture(id); } catch (x) { /* rien */ } tact.actif = true; lire(e); });
    joy.addEventListener("pointermove", e => { if (e.pointerId === id) lire(e); });
    const lacher = e => { if (e.pointerId === id) { id = null; tact.mx = tact.mz = 0; pouce.style.transform = ""; } };
    joy.addEventListener("pointerup", lacher); joy.addEventListener("pointercancel", lacher);
    const bouton = (sel, bas, haut) => { const b = r.querySelector(sel); b.addEventListener("pointerdown", e => { e.preventDefault(); bas(); }); if (haut) { b.addEventListener("pointerup", haut); b.addEventListener("pointercancel", haut); b.addEventListener("pointerleave", haut); } };
    bouton("#ar-ba", () => { tact.atk = true; }, () => { tact.atk = false; });
    bouton("#ar-bs", () => { inp.super = true; inp.superT = performance.now(); });
    bouton("#ar-be", () => { inp.esquive = true; });
  }

  // ---------- entrées : clavier, souris, manette ----------
  window.addEventListener("keydown", e => {
    if (!M) return;
    const k = e.key.toLowerCase();
    touches[k] = true;
    if (M.phase === "avant" && (k === "enter" || k === " ")) { const a = document.activeElement; if (a && a !== document.body && a.tagName === "BUTTON" && a.id !== "ar-go") return; e.preventDefault(); demarrerCompte(); return; }
    if (M.phase === "avant" && (k === "1" || k === "2" || k === "3") && M.choisirDepart) { e.preventDefault(); M.choisirDepart(+k - 1); return; }   // Codeur 305 : 1 2 3 = l'ordre d'entrée (écran avant le match seulement)
    if (M.choixSuite && !e.repeat) {   // Codeur 305 : ta suivante, après un K.O.
      if (k === "1" || k === "2" || k === "3") { e.preventDefault(); confirmerSuite(+k - 1); touches[k] = false; return; }
      if (k === "arrowleft" || k === "arrowup") { bougerSuite(-1); return; }
      if (k === "arrowright" || k === "arrowdown") { bougerSuite(1); return; }
      if (k === "enter") { e.preventDefault(); confirmerSuite(-1); return; }
    }
    if (M.phase === "fin" && M.fin && M.fin.pret && (k === "enter")) { e.preventDefault(); quitter(false); return; }
    if (k === "escape") { e.preventDefault(); if (M.phase === "jeu" || M.pause) basculerPause(); return; }
    if (M.phase !== "jeu" && M.phase !== "compte") return;
    if (k === " " || k.startsWith("arrow") || k === "tab") e.preventDefault();
    if (e.repeat) return;
    if (k === "e") { inp.super = true; inp.superT = performance.now(); }
    else if (k === "shift") inp.esquive = true;
  }, true);
  window.addEventListener("keyup", e => { touches[e.key.toLowerCase()] = false; if (e.key === "Shift") touches.shift = false; }, true);
  window.addEventListener("blur", () => { for (const k in touches) touches[k] = false; sourisEtat.bas = false; });
  window.addEventListener("pointermove", e => { if (!M || e.pointerType === "touch") return; sourisEtat.x = e.clientX; sourisEtat.y = e.clientY; sourisEtat.vue = true; sourisEtat.tempsBouge = maintenant(); });
  window.addEventListener("pointerdown", e => {
    if (!M || e.pointerType === "touch" || e.button !== 0) return;
    if (M.phase !== "jeu" && M.phase !== "compte") return;
    if (e.target && e.target.closest && e.target.closest("button, .ar-c, .ar-fen")) return;
    sourisEtat.x = e.clientX; sourisEtat.y = e.clientY; sourisEtat.bas = true; sourisEtat.vue = true; sourisEtat.tempsBouge = maintenant();
  });
  window.addEventListener("pointerup", () => { sourisEtat.bas = false; });

  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3();
  function sourisAuSol() {   // le point du sol sous la souris
    v3.set(sourisEtat.x / window.innerWidth * 2 - 1, -(sourisEtat.y / window.innerHeight) * 2 + 1, 0.5).unproject(camera);
    v3b.copy(v3).sub(camera.position);
    if (Math.abs(v3b.y) < 1e-4) return null;
    const k = -camera.position.y / v3b.y; if (k < 0) return null;
    return { x: camera.position.x + v3b.x * k, z: camera.position.z + v3b.z * k };
  }
  function lireManette() {
    pad.mx = pad.mz = pad.ax = pad.az = 0; let atk = false, sup = false, esq = false;
    let pads = null; try { pads = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { pads = null; }
    if (pads) for (const p of pads) {
      if (!p || !p.connected) continue;
      const dz = (x, y) => { const m = Math.hypot(x, y); if (m < 0.22) return [0, 0]; const k = Math.min(1, (m - 0.22) / 0.78) / m; return [x * k, y * k]; };
      const a = dz(p.axes[0] || 0, p.axes[1] || 0), b = dz(p.axes[2] || 0, p.axes[3] || 0);
      pad.mx += a[0]; pad.mz += a[1]; pad.ax += b[0]; pad.az += b[1];
      const bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
      atk = atk || bt(0) || bt(7); sup = sup || bt(2) || bt(3) || bt(5) || bt(6); esq = esq || bt(1);   // Codeur 305 : plus de LB « créature suivante » ; Codeur 294 : gâchette gauche = super, B = esquive ; Codeur 300 : LB = créature suivante (la ligne était restée dans le commentaire)
      if (p.buttons[9] && p.buttons[9].pressed && !pad.prec[9] && M && M.phase === "jeu") basculerPause();
      pad.prec[9] = bt(9);
    }
    if (sup && !pad.sup) { inp.super = true; inp.superT = performance.now(); } if (esq && !pad.esq) inp.esquive = true;
    pad.atk = atk; pad.sup = sup; pad.esq = esq;
    // Codeur 305 : croix gauche / droite (ou LB / RB) : qui entre en premier (écran avant) ou ta suivante (après un K.O.) ; A confirme (dans controles-arene.js)
    let nav = 0; if (pads) for (const p of pads) { if (!p || !p.connected) continue; const b = i => !!(p.buttons[i] && p.buttons[i].pressed); if (b(14) || b(12) || b(4)) nav = -1; if (b(15) || b(13) || b(5)) nav = 1; }
    if (nav && !pad.nav && M) { if (M.phase === "avant" && M.premierSuivant) M.premierSuivant(nav); else if (M.choixSuite) bougerSuite(nav); }
    pad.nav = nav;
  }

  function basculerPause() {
    if (!M || (M.phase !== "jeu" && !M.pause)) return;
    M.pause = !M.pause;
    if (M.pause) {
      M.ui.fen.innerHTML = `<div class="ar-fen"><div class="ar-boite"><h1>Pause</h1><button class="ar-bt v" id="ar-rep" type="button">Reprendre</button><button class="ar-bt" id="ar-qui" type="button">Quitter l'arène</button></div></div>`;
      M.ui.fen.querySelector("#ar-rep").addEventListener("click", basculerPause);
      M.ui.fen.querySelector("#ar-qui").addEventListener("click", () => quitter(false));
    } else M.ui.fen.innerHTML = "";
  }

  // ---------- effets : particules, anneaux, éclairs, projectiles ----------
  function particules(x, z, hex, n, vit, haut, gros) {
    const mat = matBasique(hex);
    for (let k = 0; k < n; k++) {
      const p = libre(M.parts); if (!p) return;
      const a = Math.random() * 6.283, v = (vit || 4) * (0.4 + Math.random() * 0.8);
      p.act = true; p.mesh.visible = true; p.mesh.material = mat; p.mesh.position.set(x, 0.6 + Math.random() * 0.5, z);
      p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = (haut || 3) * (0.5 + Math.random()); p.g = 9; p.vie = p.max = 0.45 + Math.random() * 0.3; p.s = (0.8 + Math.random() * 0.7) * (gros || 1);
      p.mesh.scale.setScalar(p.s);
    }
  }
  function feuilles(f) {   // le petit nuage de feuilles d'une créature qui rentre se reposer
    const cols = [0x6bbf4f, 0x8fd16a, 0x4ea043, 0xb7e08a];
    for (let k = 0; k < 18; k++) {
      const p = libre(M.parts); if (!p) return;
      const a = Math.random() * 6.283, d = Math.random() * f.r;
      p.act = true; p.mesh.visible = true; p.mesh.material = matBasique(cols[k % 4]); p.mesh.position.set(f.x + Math.cos(a) * d, 0.3 + Math.random() * f.h * 0.6, f.z + Math.sin(a) * d);
      p.vx = Math.cos(a) * 1.4; p.vz = Math.sin(a) * 1.4; p.vy = 1.6 + Math.random() * 1.6; p.g = 1.2; p.vie = p.max = 1.3 + Math.random() * 0.7; p.s = 1.6 + Math.random();
      p.mesh.scale.set(p.s, p.s * 0.35, p.s);
    }
  }
  function libre(pool) { for (let i = 0; i < pool.length; i++) if (!pool[i].act) return pool[i]; return null; }
  function anneauFx(x, z, r1, hex, dur, r0) {
    const a = libre(M.anneaux); if (!a) return;
    a.act = true; a.mesh.visible = true; a.mesh.position.set(x, 0.1, z); a.mesh.material.color.setHex(hex); a.vie = a.max = dur || 0.4; a.r0 = r0 || 0.3; a.r1 = r1;
    a.mesh.scale.set(a.r0, a.r0, 1); a.mesh.material.opacity = 0.85;
  }
  function arcFx(f, dx, dz) {
    const a = libre(M.arcs); if (!a) return;
    a.act = true; a.piv.visible = true; a.piv.position.set(f.x, 0.5 + f.h * 0.25, f.z); a.piv.rotation.y = Math.atan2(dx, dz);
    a.mesh.material.color.setHex(coul(f.elem)); a.vie = a.max = 0.22; a.r = f.reach + 0.8; a.mesh.scale.set(a.r, a.r, 1);
  }
  function eclairFx(x1, z1, x2, z2, hex) {
    const e = libre(M.eclairs); if (!e) return;
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz) || 0.01;
    e.act = true; e.mesh.visible = true; e.mesh.position.set((x1 + x2) / 2, 1.1, (z1 + z2) / 2);
    e.mesh.rotation.set(0, Math.atan2(dx, dz), 0); e.mesh.scale.set(0.22, 0.22, L); e.mesh.material.color.setHex(hex); e.mesh.material.opacity = 1; e.vie = 0.25;
  }
  function projectile(f, o) {
    const p = libre(M.proj); if (!p) return null;
    const hex = coul(f.elem), el = f.elem;
    p.act = true; p.f = f; p.mesh.visible = true; p.elem = el;
    p.mesh.geometry = el === "Glace" ? R.gTetra : (el === "Plante" || el === "Pierre" || el === "Terre" || el === "Métal" || el === "Électrique") ? R.gOcta : R.gSphere;
    p.mesh.material = matBasique(hex); p.mesh.scale.setScalar(o.echelle || 1);
    const v = o.vit || REG.vitProj; p.x = f.x + o.dx * (f.r + 0.2); p.z = f.z + o.dz * (f.r + 0.2); p.vx = o.dx * v; p.vz = o.dz * v;
    p.vie = o.vie || (REG.porteeDist + 1) / v; p.mult = o.mult || 1; p.rayon = o.rayon || 0.75; p.pierce = !!o.pierce; p.pousse = o.pousse || 0; p.ralentit = o.ralentit || 0; p.trail = 0; p.spin = 0;
    p.touche.fill(false);
    p.mesh.position.set(p.x, 0.7 + f.h * 0.25, p.z);
    return p;
  }
  function majEffets(dt) {
    for (const p of M.parts) if (p.act) {
      p.vie -= dt; if (p.vie <= 0) { p.act = false; p.mesh.visible = false; continue; }
      p.vy -= p.g * dt; const m = p.mesh; m.position.x += p.vx * dt; m.position.z += p.vz * dt; m.position.y = Math.max(0.05, m.position.y + p.vy * dt);
      m.rotation.x += dt * 5; m.rotation.y += dt * 4; const k = p.vie / p.max; m.scale.setScalar(Math.max(0.05, p.s * Math.min(1, k * 1.6)));
    }
    for (const a of M.anneaux) if (a.act) {
      a.vie -= dt; if (a.vie <= 0) { a.act = false; a.mesh.visible = false; continue; }
      const k = 1 - a.vie / a.max, r = a.r0 + (a.r1 - a.r0) * (1 - (1 - k) * (1 - k)); a.mesh.scale.set(r, r, 1); a.mesh.material.opacity = 0.85 * (1 - k);
    }
    for (const a of M.arcs) if (a.act) {
      a.vie -= dt; if (a.vie <= 0) { a.act = false; a.piv.visible = false; continue; }
      const k = 1 - a.vie / a.max; a.mesh.material.opacity = 0.9 * (1 - k); const r = a.r * (0.75 + 0.35 * k); a.mesh.scale.set(r, r, 1);
    }
    for (const e of M.eclairs) if (e.act) {
      e.vie -= dt; if (e.vie <= 0) { e.act = false; e.mesh.visible = false; continue; }
      e.mesh.material.opacity = e.vie / 0.25; const w = 0.12 + 0.12 * Math.random(); e.mesh.scale.x = w; e.mesh.scale.y = w;
    }
    majPoings(dt); majZigs(dt);
    for (const p of M.proj) if (p.act) {
      p.vie -= dt; if (p.vie <= 0) { p.act = false; p.mesh.visible = false; continue; }
      p.x += p.vx * dt; p.z += p.vz * dt; p.mesh.position.x = p.x; p.mesh.position.z = p.z; p.spin += dt * 9; p.mesh.rotation.set(p.spin, p.spin * 0.7, 0);
      p.trail -= dt; if (p.trail <= 0) { p.trail = p.mesh.scale.x > 1.5 ? 0.03 : 0.06; particules(p.x, p.z, coul(p.elem), 1, 0.8, 0.5); }
      let fin = false;
      const obs = M.carte.obstacles;
      for (let i = 0; i < obs.length; i++) { const o = obs[i], d = Math.hypot(p.x - o.x, p.z - o.z); if (d < o.r + 0.15) { fin = true; break; } }
      if (!fin && !M.carte.dedans(p.x, p.z, -0.5)) fin = true;
      if (!fin) for (const e of M.tous) {
        if (e.ko || e.equipe === p.f.equipe || p.touche[e.id]) continue;
        if (Math.hypot(p.x - e.x, p.z - e.z) < p.rayon + e.r * 0.85) {
          if (e.inv > 0) { esquiveParfaite(e); continue; }   // Codeur 337
          p.touche[e.id] = true;
          const n = Math.hypot(p.vx, p.vz) || 1;
          blesser(p.f, e, p.mult);
          if (p.pousse) pousser(e, p.vx / n, p.vz / n, p.pousse);
          if (p.ralentit) e.lent = Math.max(e.lent, p.ralentit);
          if (!p.pierce) { fin = true; break; }
        }
      }
      if (fin) { particules(p.x, p.z, coul(p.elem), 6, 3.5, 2.5); p.act = false; p.mesh.visible = false; }
    }
  }

  // ---------- dégâts, K.O. ----------
  function pousser(dst, dx, dz, force) { dst.kx += dx * force; dst.kz += dz * force; }
  function soigner(dst, pv) { if (!dst.ko) { dst.pv = Math.min(dst.pvMax, dst.pv + pv); particules(dst.x, dst.z, 0x7fe08a, 6, 1.5, 3); } }
  function ralentir(dst, s) { dst.lent = Math.max(dst.lent, s); }
  function gros(f) { if (f.gros === undefined) { const c = typeof CREATURES_PAR_NOM !== "undefined" && CREATURES_PAR_NOM[f.nom]; f.gros = !!c && (c.rang === "majestueux" || c.rang === "supergiga"); } return f.gros; }
  function multVsOrdinaire(src, dst) {   // Codeur 319 : réglage propre aux grosses créatures face à des ordinaires (REG.vsOrdinaire[nom] = { inflige, subi }) ; Grosse contre grosse : rien
    const t = REG.vsOrdinaire; if (!t) return 1;
    let m = 1; const a = t[src.nom], b = t[dst.nom];
    if (a && a.inflige !== 1 && !gros(dst)) m *= a.inflige;
    if (b && b.subi !== 1 && !gros(src)) m *= b.subi;
    if (REG.groupeGros) {   // Codeur 319 : plusieurs grosses créatures dans la même équipe (3 Majestueux ensemble) : elles frappent moins fort et encaissent plus (REG.groupeGros[nombre] = { inflige, subi })
      if (gros(src)) { const g = REG.groupeGros[nGros(src.equipe)]; if (g) m *= g.inflige; }
      if (gros(dst)) { const g = REG.groupeGros[nGros(dst.equipe)]; if (g) m *= g.subi; }
    }
    return m;
  }
  function nGros(eq) {
    if (!M.ng || M.ng.s !== M.slots) M.ng = { s: M.slots, v: [] };
    if (M.ng.v[eq] === undefined) M.ng.v[eq] = M.slots[eq].filter(sl => sl.relais[0] && gros(sl.relais[0])).length;
    return M.ng.v[eq];
  }
  // Codeur 337 : « Esquive parfaite ! » : un coup tombe pendant l'esquive (pas l'invulnérabilité d'entrée ni de charge) de la créature du JOUEUR. Une fois par esquive, aucun effet pour les bots / simulations.
  function esquiveParfaite(dst) {
    const R0 = REG.momentParfait;
    if (!R0 || !R0.actif || !dst.humain || M.sim || dst.parfaitFait || !(M.t - (dst.esqAt || -9) <= REG.esqDuree + 0.08)) return;
    dst.parfaitFait = true;
    dst.super = Math.min(100, dst.super + R0.superGain);
    M.lentT = R0.ralenti;
    particules(dst.x, dst.z, 0xfff2a0, 10, 4, 3); anneauFx(dst.x, dst.z, dst.r * 3, 0xfff2a0, 0.4);
    try { if (M.ui.centre) { M.ui.centre.textContent = tr("Esquive parfaite !"); M.ui.centre.style.fontSize = "min(46px, 8.5vw)"; const c = M.ui.centre, m = M; setTimeout(() => { if (M === m && c.textContent === tr("Esquive parfaite !")) { c.textContent = ""; c.style.fontSize = ""; } }, 1000); } } catch (e) { /* rien */ }
    try { if (window.MOMENTS) MOMENTS.jouer("esquive-parfaite"); } catch (e) { /* rien */ }
    evenement("esquiveParfaite", { f: dst });
  }
  function blesser(src, dst, mult) {
    if (dst.ko || dst.inv > 0) { if (dst.inv > 0 && !dst.ko) esquiveParfaite(dst); return 0; }   // Codeur 337
    if (src.superParfaiteJusqua > M.t && mult >= 1.2) mult *= REG.superParfaite.bonus;   // Codeur 340 : super lancée au bon moment (jamais posé pour les bots ni en simulation)
    let ef = 1, el = src.elem;
    ef = efficaciteArene(el, dst.elems);
    if (src.elems.length > 1) for (const e2 of src.elems) ef = Math.max(ef, efficaciteArene(e2, dst.elems));
    const A = src.atk, D = dst.def;
    let d = A * A / (A + D) * REG.degatFacteur * clamp(Math.pow(12 / Math.max(1, src.niv), 0.4), 0.45, 1.3) * mult * ef * (src.dist ? REG.multDist : REG.multMelee) * (src.iaDeg || 1) * (0.92 + Math.random() * 0.16);
    d *= multVsOrdinaire(src, dst);   // Codeur 319
    d = Math.min(d, dst.pvMax * (mult > 1.5 ? REG.superMax : REG.coupMax));
    d = Math.max(d, dst.pvMax * 0.012);
    dst.pv -= d; src.degats += d; dst.flash = 0.16; dst.revele = Math.max(dst.revele, 0.6);
    dst.touchePar = { id: src.id, x: src.x, z: src.z, t: M.t };   // Codeur 287 : l'IA sait d'où le coup est venu (même d'un adversaire qu'elle ne voit pas)
    M.sansDegat = 0;
    src.super = Math.min(100, src.super + REG.superGain * (mult > 1.5 ? 0.3 : 1)); dst.super = Math.min(100, dst.super + REG.superGainSubi);
    particules(dst.x, dst.z, ef > 1 ? 0xfff2a0 : ef < 1 ? 0xcfd6d0 : coul(el), ef > 1 ? 9 : 5, 3.5, 3);
    son(ef > 1 ? "efficace" : ef < 1 ? "peu-efficace" : null);
    evenement("coup", { src, dst, degats: d, efficacite: ef });
    if (dst.pv <= 0) mettreKO(dst, src);
    return d;
  }
  function mettreKO(f, src) {
    f.pv = 0; f.ko = true; f.koT = 0; f.atkT = 0; f.fonceT = 0; f.super = 0; M.dernierKO = src ? src.equipe : -1; f.fuite = false;
    message(nomDe(f) + " rentre se reposer.");
    son("ko"); evenement("ko", { f });
    if (M.modeDef.surKO) { try { M.modeDef.surKO(M, f, src); } catch (e) { console.error(e); } }
    if (f.humain) f.humain = false;   // Codeur 305 : plus de changement libre ; la suivante de TON relais entre à ta base (majRelais), ou la même revient en Récolte
    if (M.modeDef.relais !== false) {
      const sl = M.slots[f.equipe][f.idx]; f.eliminee = true; if (sl.actif === f) sl.actif = null;
      const rest = candidats(sl);
      if (rest.length) {
        sl.entree = { t: REG.relais.delai, pick: null, choix: false };
        if (f.equipe === 0 && f.idx === 0 && rest.length > 1 && !M.sim) { sl.entree.t = REG.relais.choix; sl.entree.choix = true; montrerSuite(sl, rest); }
      }
    }
  }
  // la suite du relais : le délai, puis la créature suivante entre (pour toi, si tu as le choix : tu la désignes, sinon c'est la suivante de l'ordre)
  function majRelais(dt) {
    for (const eq of M.slots) for (const sl of eq) {
      const e = sl.entree; if (!e) continue;
      e.t -= dt;
      if (M.choixSuite && M.choixSuite.sl === sl) majSuiteTexte(e.t);
      if (e.t > 0) continue;
      const rest = candidats(sl); sl.entree = null;
      if (M.choixSuite && M.choixSuite.sl === sl) { if (!e.pick) e.pick = M.choixSuite.cands[M.choixSuite.sel]; cacherSuite(); }
      if (!rest.length) continue;
      poserEnJeu(e.pick && rest.indexOf(e.pick) >= 0 ? e.pick : rest[0], false);
    }
  }
  // ----- ton choix de la suivante (après un K.O. de ta créature, s'il t'en reste au moins deux) -----
  function montrerSuite(sl, cands) {
    M.choixSuite = { sl, cands, sel: 0 };
    const z = M.ui.suite; if (!z) return;
    z.innerHTML = `<div class="ar-sb"><h2>Qui entre ensuite ?</h2><div class="ar-sl"></div><small id="ar-st"></small></div>`;
    const L = z.querySelector(".ar-sl");
    cands.forEach((g, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "ar-ch ar-sc"; b.dataset.k = i;
      b.innerHTML = `<b></b><small> niv. ${g.niv}</small>`; b.querySelector("b").textContent = nomDe(g);
      b.addEventListener("click", () => confirmerSuite(i)); L.appendChild(b);
    });
    z.style.display = ""; majSuiteSel(); majSuiteTexte(REG.relais.choix);
  }
  function majSuiteSel() { const z = M.ui.suite; if (!z || !M.choixSuite) return; z.querySelectorAll(".ar-sc").forEach((b, i) => b.classList.toggle("sel", i === M.choixSuite.sel)); }
  function majSuiteTexte(t) { const o = M.ui.suite && M.ui.suite.querySelector("#ar-st"); if (o) o.textContent = (tactile() ? "Touche une créature" : "Touche " + (M.choixSuite ? M.choixSuite.cands.map((g, i) => i + 1).join(" ou ") : "1") + ", ou flèches et Entrée") + " · sinon la première entre dans " + Math.max(0, Math.ceil(t)) + " s"; }
  function bougerSuite(d) { const c = M.choixSuite; if (!c) return; c.sel = (c.sel + d + c.cands.length) % c.cands.length; majSuiteSel(); }
  function confirmerSuite(i) {
    const c = M.choixSuite; if (!c || !c.sl.entree) return;
    if (i === undefined || i < 0) i = c.sel; if (i >= c.cands.length) return;
    c.sl.entree.pick = c.cands[i]; c.sl.entree.t = Math.min(c.sl.entree.t, 0.7); cacherSuite();
    message(nomDe(c.cands[i]) + " arrive !");
  }
  function cacherSuite() { M.choixSuite = null; if (M.ui.suite) { M.ui.suite.style.display = "none"; M.ui.suite.innerHTML = ""; } }
  const dernierSon = {};
  function son(nom) {
    if (!nom || (M && M.sim)) return; const t = maintenant(); if (dernierSon[nom] && t - dernierSon[nom] < 0.12) return; dernierSon[nom] = t;
    try { if (typeof sonEffet === "function") sonEffet(nom); } catch (e) { /* rien */ }
  }
  function evenement(type, d) { if (M && M.sim) return; try { if (window.ARENE && typeof window.ARENE.surEvenement === "function") window.ARENE.surEvenement(type, d); } catch (e) { /* rien */ } }

  // ---------- attaques ----------
  function ennemis(f) { return M.eq[1 - f.equipe]; }
  function allies(f) { return M.eq[f.equipe]; }
  function attaquer(f, ax, az) {
    if (f.cd > 0 || f.atkT > 0 || f.esqT > 0 || f.ko || f.fonceT > 0) return false;
    const n = Math.hypot(ax, az) || 1; f.ax = ax / n; f.az = az / n; f.dir = Math.atan2(f.ax, f.az);
    f.cd = f.cdBase * (0.9 + Math.random() * 0.2); f.atkT = 0.36; f.atkFait = false; f.revele = Math.max(f.revele, 1.1);
    if (f.mixte) { choisirMixte(f); if (f.modeAtk === "poing") { f.atkT = POING.impact + 0.22; lancerPoing(f); } else particules(f.x, f.z, 0x9fe4ff, 4, 2, 2); }   // Codeur 310 : Supergiga : poing de près, éclair de loin, selon la distance
    else if (!f.dist) { f.kx += f.ax * 6.5; f.kz += f.az * 6.5; }
    if (f.mixte) son(f.modeAtk === "poing" ? "attaque-metal" : "attaque-electrique"); else
    son("attaque-" + ({ "Feu": "feu", "Eau": "eau", "Plante": "plante", "Pierre": "pierre", "Terre": "terre", "Air": "air", "Électrique": "electrique", "Métal": "metal", "Glace": "glace" }[f.elem] || "neutre"));
    return true;
  }
  function frapper(f) {   // le moment du coup (un peu après le début du geste)
    f.atkFait = true;
    evenement("attaque", { f });
    if (f.mixte && f.modeAtk === "eclair") { eclairZigzag(f); return; }
    if (f.dist) { projectile(f, { dx: f.ax, dz: f.az, mult: 1, rayon: 0.75 }); return; }
    const poing = f.mixte && f.modeAtk === "poing";
    if (!poing) arcFx(f, f.ax, f.az);
    let touche = false;
    for (const e of ennemis(f)) {
      if (e.ko) continue;
      const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz);
      if (d > f.reach + e.r) continue;
      if (d > 0.01 && (dx * f.ax + dz * f.az) / d < 0.42) continue;
      if (blesser(f, e, poing ? REG.mixte.poing : 1) > 0) { pousser(e, f.ax, f.az, poing ? 5 + 1.5 * f.mixte : 3.2); touche = true; if (poing) impactPoing(f, e); }
    }
    if (poing && !touche) impactPoing(f, null);
  }

  // ---------- Codeur 310 : le SUPERGIGA a les deux attaques : éclair en zigzag (de loin) et gros poing de métal (de près) ----------
  // Le choix se fait tout seul à la distance (la même touche pour le joueur, l'IA appelle attaquer comme les autres) : cible à portée du poing (reach) -> poing, sinon éclair.
  // Plus le stade est haut (f.mixte 1 à 4 : Rivetin, Engrenot, Titanor, Colossium), plus c'est grand : poing plus gros, éclair plus épais avec plus de branches, secousse plus forte ; Titanor et Colossium font aussi sauter l'éclair sur un 2e adversaire proche.
  const POING = { impact: 0.52, fin: 0.98 };   // secondes après le début du geste : le moment de l'impact, la fin du geste (le bras revient)
  function cibleDevant(f, portee) {   // l'adversaire le plus proche dans la direction visée (cône), avec sa distance au bord
    let b = null, bd = 1e9;
    for (const e of ennemis(f)) {
      if (e.ko) continue;
      const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz); if (d > portee) continue;
      if (d > 0.01 && (dx * f.ax + dz * f.az) / d < 0.5) continue;
      if (d < bd) { bd = d; b = e; }
    }
    return b;
  }
  function choisirMixte(f) {
    const e = cibleDevant(f, REG.mixte.portee + 3);
    f.modeAtk = e && Math.hypot(e.x - f.x, e.z - f.z) <= f.reach + e.r + 0.3 ? "poing" : "eclair";
    f.poingCible = e;
  }
  function secousseMixte(f, k) {   // petite secousse de caméra (si les mouvements réduits et SENSATION le permettent)
    try { if (typeof mouvementsReduits === "function" && mouvementsReduits()) return; if (window.SENSATION && window.SENSATION.actif === false) return; } catch (e) { return; }
    M.secousse = Math.max(M.secousse || 0, k * (0.2 + 0.07 * f.mixte));
  }
  function matsMixte() {
    if (R.mix) return R.mix;
    const P = (c, sh) => new THREE.MeshPhongMaterial({ color: c, shininess: sh || 70, specular: 0x99aabb });
    return (R.mix = { acier: P(0xa3b4c8, 90), sombre: P(0x46525f, 40), or: P(0xe3b53a, 100), bleu: new THREE.MeshBasicMaterial({ color: 0x7fd8ff }) });
  }
  function poingNouveau() {   // un bras (boîte étirée) + une main fermée (paume, quatre doigts, pouce, manchette dorée) : une MAIN, pas une arme
    const X = matsMixte(), g = new THREE.Group(), bras = new THREE.Mesh(R.gBoite, X.sombre), main = new THREE.Group();
    const bx = (mat, w, h, l, x, y, z) => { const m = new THREE.Mesh(R.gBoite, mat); m.scale.set(w, h, l); m.position.set(x, y, z); main.add(m); return m; };
    bx(X.acier, 1, 0.82, 0.8, 0, 0, 0.1);                                          // paume
    for (let i = 0; i < 4; i++) { bx(X.acier, 0.22, 0.3, 0.5, -0.375 + i * 0.25, 0.1, 0.62); bx(X.sombre, 0.24, 0.07, 0.5, -0.375 + i * 0.25, -0.07, 0.62); }   // doigts repliés + creux
    bx(X.acier, 0.32, 0.3, 0.55, 0.62, -0.1, 0.25);                                // pouce
    for (let i = 0; i < 4; i++) bx(X.or, 0.17, 0.12, 0.17, -0.375 + i * 0.25, 0.3, 0.74);   // 4 petits boutons dorés sur les articulations
    bx(X.or, 1.12, 0.94, 0.2, 0, 0, -0.38);                                        // manchette dorée
    bx(X.bleu, 0.5, 0.14, 0.22, 0, 0.05, -0.38);                                   // petite bande bleue lumineuse
    g.add(bras, main); g.visible = false; M.sc.add(g);
    return { act: false, g, bras, main, f: null, t: 0, hit: false };
  }
  function lancerPoing(f) {
    if (M.sim) return;
    M.poings = M.poings || [];
    let p = M.poings.find(q => !q.act);
    if (!p && M.poings.length < 4) { p = poingNouveau(); M.poings.push(p); }
    if (!p) return;
    p.act = true; p.f = f; p.t = 0; p.cible = f.poingCible; p.g.visible = true; p.ix = f.x; p.iy = 0; p.iz = f.z;
    p.s = Math.max(0.7, f.h * (0.27 + 0.035 * f.mixte));   // la taille de la main : 1,3 m (Rivetin) jusqu'à 5,5 m (Colossium)
  }
  function orienter(m, dx, dy, dz) { m.rotation.order = "YXZ"; m.rotation.y = Math.atan2(dx, dz); m.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)); m.rotation.z = 0; }   // +z de la boîte vers (dx, dy, dz), sans dépendre de la matrice du monde
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  function majPoings(dt) {
    if (!M.poings) return;
    for (const p of M.poings) if (p.act) {
      const f = p.f; p.t += dt;
      if (!f || f.ko || f.attente || p.t > POING.fin) { p.act = false; p.g.visible = false; continue; }
      const ux = f.ax, uz = f.az, qx = -uz, qz = ux, s = p.s, t = p.t;
      const sx = f.x + qx * f.r * 0.8, sz = f.z + qz * f.r * 0.8, sy = f.h * 0.62;   // l'épaule
      // la cible : l'adversaire visé (suivi), poussée à la portée du poing ; sinon devant
      const e = p.cible && !p.cible.ko ? p.cible : null;
      let tx, tz, ty;
      if (e) { const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz) || 1, dd = Math.min(d, f.reach + e.r); tx = f.x + dx / d * (dd - e.r * 0.35); tz = f.z + dz / d * (dd - e.r * 0.35); ty = Math.max(s * 0.55, e.h * 0.72); }
      else { tx = f.x + ux * (f.reach * 0.9); tz = f.z + uz * (f.reach * 0.9); ty = Math.max(s * 0.6, f.h * 0.3); }
      let x, y, z, k = 1;
      const ax0 = sx + ux * s * 0.2, ay0 = sy - s * 0.9, az0 = sz + uz * s * 0.2;           // main au repos, le long du corps
      const bx0 = sx - ux * s * 1.1, by0 = sy + s * 0.55, bz0 = sz - uz * s * 1.1;           // main reculée et levée (l'élan)
      const tEl = POING.impact - 0.13;
      if (t < tEl) { const a = ease(t / tEl); x = ax0 + (bx0 - ax0) * a; y = ay0 + (by0 - ay0) * a; z = az0 + (bz0 - az0) * a; k = 0.75 + 0.25 * a; }
      else if (t < POING.impact) { const a = Math.pow((t - tEl) / (POING.impact - tEl), 2); x = bx0 + (tx - bx0) * a; y = by0 + (ty - by0) * a; z = bz0 + (tz - bz0) * a; }
      else if (t < POING.impact + 0.2) { x = tx; y = ty; z = tz; const tr = (POING.impact + 0.2 - t); x += (Math.random() - 0.5) * 0.06 * s * tr * 4; y += (Math.random() - 0.5) * 0.06 * s * tr * 4; }
      else { const a = ease((t - POING.impact - 0.2) / (POING.fin - POING.impact - 0.2)); x = tx + (ax0 - tx) * a; y = ty + (ay0 - ty) * a; z = tz + (az0 - tz) * a; k = 1 - 0.25 * a; }
      p.main.position.set(x, y, z); p.main.scale.setScalar(s * k); orienter(p.main, ux, 0, uz);
      // le bras : de l'épaule au poignet
      const wx = x - ux * s * 0.5, wy = y, wz = z - uz * s * 0.5;
      const L = Math.hypot(wx - sx, wy - sy, wz - sz) || 0.01;
      p.bras.position.set((wx + sx) / 2, (wy + sy) / 2, (wz + sz) / 2); orienter(p.bras, wx - sx, wy - sy, wz - sz); p.bras.scale.set(s * 0.62 * k, s * 0.62 * k, L);
      p.g.visible = true;
    }
  }
  function impactPoing(f, e) {   // au moment de l'impact : onde au sol, étincelles, secousse
    if (M.sim) return;
    const n = f.mixte;
    const x = e ? e.x : f.x + f.ax * f.reach, z = e ? e.z : f.z + f.az * f.reach;
    anneauFx(x, z, 2.2 + 1.1 * n, 0xffffff, 0.35, 0.4); anneauFx(x, z, 1.4 + 0.8 * n, 0x7fd8ff, 0.5, 0.2);
    const G = 1 + 0.5 * n;   // les étincelles grossissent avec le stade
    particules(x, z, 0xfff2a0, 8 + 4 * n, 7 + n, 5, G); particules(x, z, 0x9fe4ff, 8 + 3 * n, 6, 6, G); particules(x, z, 0xffffff, 4 + 2 * n, 9, 4, G);
    secousseMixte(f, 1);
  }

  // ----- l'éclair en zigzag : une file de petites boîtes qui bifurque ; il « file » jusqu'à la cible en 0,12 s puis scintille -----
  function zigNouveau() {
    const NSEG = 60, g = new THREE.Group();
    const mHalo = new THREE.MeshBasicMaterial({ color: 0x3b9bff, transparent: true, opacity: 0.75, depthWrite: false }), mCoeur = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false });
    const halos = [], coeurs = [];
    for (let i = 0; i < NSEG; i++) { const h = new THREE.Mesh(R.gBoite, mHalo), c = new THREE.Mesh(R.gBoite, mCoeur); h.visible = c.visible = false; g.add(h, c); halos.push(h); coeurs.push(c); }
    M.sc.add(g);
    return { act: false, g, halos, coeurs, mHalo, mCoeur, segs: [], t: 0 };
  }
  function zigzagFx(x1, y1, z1, x2, y2, z2, n) {   // n = stade (1 à 4) : plus de branches, plus épais
    if (M.sim) return;
    M.zigs = M.zigs || [];
    let z = M.zigs.find(q => !q.act);
    if (!z && M.zigs.length < 5) { z = zigNouveau(); M.zigs.push(z); }
    if (!z) return;
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, L = Math.hypot(dx, dy, dz) || 0.01, hl = Math.hypot(dx, dz) || 0.01;
    const px = -dz / hl, pz = dx / hl;   // le côté (horizontal)
    const nb = clamp(Math.round(L / 1.0), 6, 18), amp = 0.5 + 0.12 * n + L * 0.02;
    const pts = [[x1, y1, z1]];
    for (let i = 1; i < nb; i++) {
      const k = i / nb, o = (i % 2 ? 1 : -1) * amp * (0.55 + Math.random() * 0.7), v = (Math.random() - 0.5) * amp * 0.9;
      pts.push([x1 + dx * k + px * o, y1 + dy * k + v, z1 + dz * k + pz * o]);
    }
    pts.push([x2, y2, z2]);
    const segs = [];
    const w0 = 0.17 + 0.06 * n;
    for (let i = 0; i < nb; i++) segs.push({ a: pts[i], b: pts[i + 1], w: w0, k: i / nb });
    const nbr = 2 + 2 * n;   // petites branches qui bifurquent
    for (let q = 0; q < nbr && segs.length < 52; q++) {
      const i = 1 + Math.floor(Math.random() * (nb - 1)), a = pts[i];
      let ang = Math.atan2(dx, dz) + (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.8), cur = a;
      const m = 2 + (Math.random() < 0.5 ? 1 : 0), len = (0.9 + Math.random() * 0.7) * (0.8 + 0.2 * n);
      for (let j = 0; j < m && segs.length < 56; j++) {
        ang += (Math.random() - 0.5) * 1.1;
        const nx = [cur[0] + Math.sin(ang) * len, cur[1] + (Math.random() - 0.65) * len * 0.7, cur[2] + Math.cos(ang) * len];
        segs.push({ a: cur, b: nx, w: w0 * 0.6, k: i / nb + j * 0.02 }); cur = nx;
      }
    }
    z.act = true; z.t = 0; z.segs = segs; z.g.visible = true;
    for (let i = 0; i < z.halos.length; i++) { z.halos[i].visible = z.coeurs[i].visible = false; }
    z.mHalo.color.setHex(0x4aa8ff); z.mCoeur.color.setHex(0xffffff);
  }
  function majZigs(dt) {
    if (!M.zigs) return;
    const T0 = 0.12, T1 = 0.4;
    for (const z of M.zigs) if (z.act) {
      z.t += dt;
      if (z.t >= T1) { z.act = false; z.g.visible = false; continue; }
      const prog = Math.min(1, z.t / T0), fl = z.t < T0 ? 1 : (1 - (z.t - T0) / (T1 - T0)) * (0.65 + 0.35 * Math.random());
      z.mHalo.opacity = 0.75 * fl; z.mCoeur.opacity = fl;
      for (let i = 0; i < z.halos.length; i++) {
        const sg = z.segs[i], h = z.halos[i], c = z.coeurs[i];
        if (!sg || sg.k > prog) { h.visible = c.visible = false; continue; }
        const ax = sg.a[0], ay = sg.a[1], az = sg.a[2], bx = sg.b[0], by = sg.b[1], bz = sg.b[2];
        const L = Math.hypot(bx - ax, by - ay, bz - az) || 0.01, w = sg.w * (0.8 + 0.5 * Math.random());
        for (const m of [h, c]) { m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); orienter(m, bx - ax, by - ay, bz - az); m.visible = true; }
        h.scale.set(w * 3.8, w * 3.8, L * 1.04); c.scale.set(w, w, L * 1.08);
      }
    }
  }
  function eclairZigzag(f) {   // le coup de loin du Supergiga : touche le premier adversaire sur la ligne (largeur selon le stade), s'arrête aux rochers et aux arbres
    const portee = REG.mixte.portee, n = f.mixte, y1 = f.h * 0.62;
    let cible = null, bAlong = 1e9;
    for (const e of ennemis(f)) {
      if (e.ko) continue;
      const dx = e.x - f.x, dz = e.z - f.z, along = dx * f.ax + dz * f.az, perp = Math.abs(dx * f.az - dz * f.ax);
      if (along < 0 || along > portee + e.r || perp > e.r * 0.85 + 0.9 + 0.25 * n) continue;
      if (!ligneLibre(f.x, f.z, e.x, e.z)) continue;
      if (along < bAlong) { bAlong = along; cible = e; }
    }
    let x2, z2, y2;
    if (cible) { x2 = cible.x; z2 = cible.z; y2 = Math.max(0.6, cible.h * 0.55); }
    else {   // dans le vide : jusqu'à la portée, ou jusqu'au premier obstacle
      let d = portee; const obs = M.carte.obstacles;
      for (let q = 1.5; q <= portee; q += 0.5) { const px = f.x + f.ax * q, pz = f.z + f.az * q; let bute = false; for (let i = 0; i < obs.length; i++) if (Math.hypot(px - obs[i].x, pz - obs[i].z) < obs[i].r) { bute = true; break; } if (bute || !M.carte.dedans(px, pz, -0.5)) { d = q; break; } }
      x2 = f.x + f.ax * d; z2 = f.z + f.az * d; y2 = 0.6;
    }
    zigzagFx(f.x + f.ax * f.r * 0.5, y1, f.z + f.az * f.r * 0.5, x2, y2, z2, n);
    particules(f.x + f.ax * f.r, f.z + f.az * f.r, 0x9fe4ff, 4 + 2 * n, 4, 3);
    if (!cible) { particules(x2, z2, 0x9fe4ff, 6, 4, 3); return; }
    if (blesser(f, cible, REG.mixte.eclair) > 0) pousser(cible, f.ax, f.az, 2.2);
    particules(x2, z2, 0xffffff, 6 + 2 * n, 6, 4); particules(x2, z2, 0x4aa8ff, 6, 5, 4); anneauFx(x2, z2, 1.6 + 0.4 * n, 0x7fd8ff, 0.3, 0.3);
    if (n >= 3) {   // Titanor et Colossium : l'éclair saute sur un 2e adversaire proche (moitié de dégâts)
      let c2 = null, bd = 7;
      for (const e of ennemis(f)) { if (e.ko || e === cible) continue; const d = Math.hypot(e.x - cible.x, e.z - cible.z); if (d < bd) { bd = d; c2 = e; } }
      if (c2) { zigzagFx(cible.x, y2, cible.z, c2.x, Math.max(0.6, c2.h * 0.55), c2.z, n - 1); if (blesser(f, c2, REG.mixte.eclair * ((REG.mixte.saut || {})[n] ?? 0.5)) > 0) pousser(c2, f.ax, f.az, 1.2); particules(c2.x, c2.z, 0xffffff, 6, 5, 4); }
    }
    if (n >= 2) secousseMixte(f, 0.5);
  }

  // super attaque : le point d'accroche UNIQUE (phase E : window.SUPER_ATTAQUES[famille])
  function plan(delai, fn) { M.plans.push({ t: delai, fn }); }
  function foncer(f, dx, dz, mult) {
    f.fonceT = 0.36; f.dx = dx; f.dz = dz; f.fonceMult = mult; f.inv = 0.4; f.touche.fill(false); f.dir = Math.atan2(dx, dz);
  }
  const API = { get M() { return M; }, blesser, ennemis, allies, projectile, anneau: anneauFx, eclair: eclairFx, particules, pousser, ralentir, soigner, foncer, plan };
  function superAttaque(famille, f, v) {
    const perso = window.SUPER_ATTAQUES && window.SUPER_ATTAQUES[famille];
    if (typeof perso === "function") { let ok = true; try { ok = perso(API, f, v) !== false; } catch (e) { console.error(e); ok = false; } if (ok) return; }
    superParElement(f, v);
  }
  function superParElement(f, v) {
    const hex = coul(f.elem), type = SUPER_DE[f.elem] || "nova", dx = v.dx, dz = v.dz;
    if (type === "onde") {
      projectile(f, { dx, dz, mult: 2.0, rayon: 1.5, pierce: true, vit: 15, vie: 0.9, echelle: 3, pousse: f.elem === "Eau" ? 6 : 2, ralentit: f.elem === "Glace" ? 2.2 : 0 });
      anneauFx(f.x, f.z, f.r * 3, hex, 0.35);
    } else if (type === "nova") {
      const R2 = f.elem === "Air" ? 7 : 6.2;
      anneauFx(f.x, f.z, R2, hex, 0.5); anneauFx(f.x, f.z, R2 * 0.7, 0xffffff, 0.4); particules(f.x, f.z, hex, 16, 7, 3);
      plan(0.12, () => {
        for (const e of ennemis(f)) {
          if (e.ko) continue; const ex = e.x - f.x, ez = e.z - f.z, d = Math.hypot(ex, ez);
          if (d > R2 - 0.4 + e.r) continue;
          blesser(f, e, f.elem === "Air" ? 1.6 : 1.9); pousser(e, ex / (d || 1), ez / (d || 1), f.elem === "Air" ? 11 : 7);
          if (f.elem === "Terre") ralentir(e, 1.8);
        }
        if (f.elem === "Plante") for (const a of allies(f)) if (!a.ko && Math.hypot(a.x - f.x, a.z - f.z) < R2) soigner(a, a.pvMax * 0.2);
      });
    } else if (type === "eclair") {
      let cx = f.x, cz = f.z; const deja = [];
      for (let k = 0; k < 3; k++) {
        let mieux = null, md = k === 0 ? 14 : 7;
        for (const e of ennemis(f)) { if (e.ko || deja.indexOf(e) >= 0 || !e.vu[f.equipe]) continue; const d = Math.hypot(e.x - cx, e.z - cz); if (d < md) { md = d; mieux = e; } }
        if (!mieux) break;
        deja.push(mieux); const e = mieux, x0 = cx, z0 = cz;
        plan(k * 0.1, () => { eclairFx(x0, z0, e.x, e.z, 0xfff27a); eclairFx(x0, z0, e.x, e.z, 0xffffff); blesser(f, e, 1.5); particules(e.x, e.z, 0xfff27a, 8, 4, 3); });
        cx = e.x; cz = e.z;
      }
      if (!deja.length) projectile(f, { dx, dz, mult: 1.6, rayon: 1.1, pierce: true, vit: 20, vie: 0.7, echelle: 2.2 });
    } else {   // charge
      foncer(f, dx, dz, 2.0); anneauFx(f.x, f.z, f.r * 3, hex, 0.35);
    }
    f.atkT = 0.45; f.atkFait = true; f.revele = 1.5; f.cd = Math.max(f.cd, 0.5);
    evenement("super", { f, type });
  }
  function lancerSuper(f, v) {
    if (f.super < 100 || f.ko || f.atkT > 0.2 || f.fonceT > 0) return false;
    f.super = 0; f.dir = Math.atan2(v.dx, v.dz); f.nSupers++;
    const sv = M.supersVues || (M.supersVues = []);   // Codeur 287 : l'IA adverse les voit partir et peut s'écarter (arene-ia.js)
    for (let i = sv.length - 1; i >= 0; i--) if (M.t - sv[i].t > 2) sv.splice(i, 1);
    sv.push({ f, id: f.id, equipe: f.equipe, x: f.x, z: f.z, dx: v.dx, dz: v.dz, t: M.t });
    superAttaque(f.famille, f, v);
    message(nomDe(f) + " : " + tr((window.SUPER_NOMS && window.SUPER_NOMS[f.famille]) || "attaque ultime !"));   // Codeur 269 : le nom de la super de la famille
    return true;
  }
  function ligneLibre(x1, z1, x2, z2) {
    const obs = M.carte.obstacles, dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz || 1;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i]; let t = ((o.x - x1) * dx + (o.z - z1) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      if (Math.hypot(x1 + dx * t - o.x, z1 + dz * t - o.z) < o.r + 0.2) return false;
    }
    return true;
  }

  // ---------- l'ordinateur ----------
  function plusProche(f, filtreVu) {
    let b = null, bd = 1e9;
    for (const e of ennemis(f)) { if (e.ko || (filtreVu && !e.vu[f.equipe])) continue; const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < bd) { bd = d; b = e; } }
    return b;
  }
  function buissonProche(f) {
    let b = null, bd = 1e9;
    for (const u of M.carte.buissons) { const d = Math.hypot(u.x - f.x, u.z - f.z); if (d < bd) { bd = d; b = u; } }
    return b ? { b, d: bd } : null;
  }
  function choisirCible(f) {
    let mieux = null, ms = 1e9;
    for (const e of ennemis(f)) {
      if (e.ko || !e.vu[f.equipe]) continue;
      let s = Math.hypot(e.x - f.x, e.z - f.z) + (e.pv / e.pvMax) * 4 - (efficaciteArene(f.elem, e.elems) - 1) * 4;
      if (e === f.cible) s -= 2.5;
      if (M.rec) { s -= e.graines * 3; for (const g of M.eq[f.equipe]) if (!g.ko && g.graines >= 2 && Math.hypot(e.x - g.x, e.z - g.z) < 9) s -= 5; }   // Récolte : on vise ceux qui portent des graines, et ceux qui menacent notre porteur
      if (s < ms) { ms = s; mieux = e; }
    }
    f.cible = mieux;
  }
  function ia(f, dt) {
    if (!REG.iaAncienne && window.AREN_IA && window.AREN_IA.penser) { let ok = false; try { ok = window.AREN_IA.penser(f, dt) !== false; } catch (er) { console.error(er); } if (ok) return; }   // Codeur 287 : la nouvelle IA (arene-ia.js) ; l'ancienne ci-dessous reste en secours
    f.penseT -= dt; if (f.penseT <= 0) { f.penseT = 0.2 + Math.random() * 0.1; choisirCible(f); }
    f.strafeT -= dt; if (f.strafeT <= 0) { f.strafeT = 1.2 + Math.random() * 2; f.strafe = -f.strafe; }
    const e = f.cible && !f.cible.ko && f.cible.vu[f.equipe] ? f.cible : null;
    const pf = f.pv / f.pvMax;
    let mx = 0, mz = 0, tir = false, ax = 0, az = 1;
    if (!f.fuite && pf < 0.28 && f.pvMax > 0) f.fuite = true;
    if (f.fuite && pf > 0.58) f.fuite = false;
    // esquive : un projectile ennemi arrive droit sur moi
    if (f.esqCd <= 0 && f.esqT <= 0) {
      for (const p of M.proj) {
        if (!p.act || p.f.equipe === f.equipe) continue;
        const rx = f.x - p.x, rz = f.z - p.z, d = Math.hypot(rx, rz), v = Math.hypot(p.vx, p.vz) || 1;
        if (d > 5.5 || d < 0.5) continue;
        const dot = (rx * p.vx + rz * p.vz) / (d * v); if (dot < 0.93) continue;
        if (Math.random() < 0.035 * (REG.skillIA || 1) * 60 * dt * 8) { faireEsquive(f, -p.vz / v, p.vx / v); break; }
      }
    }
    if (e) {
      f.sansCible = 0;
      const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz) || 0.01, ux = dx / d, uz = dz / d;
      let vx = ux, vz = uz;
      if (f.dist) { const L = e.vx * d / REG.vitProj * 0.6, Lz = e.vz * d / REG.vitProj * 0.6; const px = dx + L, pz = dz + Lz, pd = Math.hypot(px, pz) || 1; ax = px / pd; az = pz / pd; } else { ax = ux; az = uz; }
      if (f.fuite && d > 3.2) {   // peu de vie : on s'éloigne vers un buisson pour se reposer
        const bu = buissonProche(f);
        if (bu && bu.d < 22) { const bx = bu.b.x - f.x, bz = bu.b.z - f.z, bd = Math.hypot(bx, bz) || 1; if (bd > bu.b.r * 0.3) { mx = bx / bd - ux * 0.35; mz = bz / bd - uz * 0.35; } }
        else { mx = -ux; mz = -uz; }
      } else if (f.dist) {
        const portee = REG.porteeDist;
        if (d > portee * 0.88) { mx = ux; mz = uz; }
        else if (d < portee * 0.45) { mx = -ux * 0.9 - uz * f.strafe * 0.4; mz = -uz * 0.9 + ux * f.strafe * 0.4; }
        else { mx = -uz * f.strafe * 0.65; mz = ux * f.strafe * 0.65; }
        if (d <= portee) {
          if (ligneLibre(f.x, f.z, e.x, e.z)) tir = true;
          else { mx += -uz * f.strafe; mz += ux * f.strafe; }
        }
      } else {
        const portee = f.reach + e.r;
        if (d > portee * 0.75) { mx = ux; mz = uz; } else { mx = -uz * f.strafe * 0.4; mz = ux * f.strafe * 0.4; }
        if (d <= portee) tir = true;
        else if (f.mixte && d <= REG.mixte.portee * 0.95 && ligneLibre(f.x, f.z, e.x, e.z)) tir = true;   // Codeur 310 : le Supergiga lance l'éclair en s'approchant
      }
      // super
      const quand = f.super >= 100 && window.SUPER_QUAND && window.SUPER_QUAND[f.famille];   // Codeur 269 : « quand l'utiliser » de la super de la famille (super-attaques-*.js)
      if (quand) {
        let v = null; try { v = quand(API, f, e, ux, uz, d, dt); } catch (er) { v = null; }
        if (v && Math.random() < 0.1 + dt * 3) lancerSuper(f, v);
      } else if (f.super >= 100 && !f.fuite) {
        const type = SUPER_DE[f.elem], loin = type === "nova" ? 5 : type === "charge" ? 8 : type === "eclair" ? 12 : 11;
        if (d < loin && (type !== "charge" || d > 2.5) && Math.random() < 0.06 + dt * 2) lancerSuper(f, { dx: ux, dz: uz, cible: e, px: e.x, pz: e.z });
      }
      if (f.fuite && d < 3.4) tir = true;   // acculé : on se défend
    } else {
      f.sansCible += dt;
      const bu = buissonProche(f);
      if (f.fuite) {   // on se repose dans un buisson, hors de vue
        if (bu) { const bx = bu.b.x - f.x, bz = bu.b.z - f.z, bd = Math.hypot(bx, bz); if (bd > bu.b.r * 0.35) { mx = bx / bd; mz = bz / bd; } }
      } else if (f.cacheur && f.sansCible < 7 && bu && bu.d < 20) {   // embusquée
        const bx = bu.b.x - f.x, bz = bu.b.z - f.z, bd = Math.hypot(bx, bz); if (bd > bu.b.r * 0.35) { mx = bx / bd; mz = bz / bd; }
      } else if (f.sansCible > 5) {   // on part à leur recherche
        const c = plusProche(f, false);
        if (c) { const dx = c.x - f.x + (f.idx - 1) * 3, dz = c.z - f.z, d = Math.hypot(dx, dz) || 1; if (d > REG.vue * 0.8) { mx = dx / d; mz = dz / d; } }
      } else if (f.equipe === 0 && M.hum && M.hum !== f && !M.hum.ko) {   // suivre mon capitaine, sur le côté
        const dx = M.hum.x - f.x, dz = M.hum.z + (f.idx - 1) * 4 - f.z, d = Math.hypot(dx, dz); if (d > 6) { mx = dx / d; mz = dz / d; }
      } else {   // aller vers le centre
        const dx = (f.equipe === 0 ? -3 : 3) - f.x, dz = (f.idx - 1) * 7 - f.z, d = Math.hypot(dx, dz); if (d > 2.5) { mx = dx / d; mz = dz / d; }
      }
      if (f.fuite && f.pv < f.pvMax * 0.6) { const bu2 = buissonProche(f); if (bu2 && bu2.d < bu2.b.r && !f.vuParEnnemi) f.pv = Math.min(f.pvMax * 0.6, f.pv + f.pvMax * REG.soinBuisson * dt); }
    }
    if (M.rec && !f.fuite) { const r = recolteMouvement(f, e); if (r) { mx = r.mx; mz = r.mz; } }
    f.mx = mx; f.mz = mz;
    if (tir && f.cd <= 0 && f.atkT <= 0) attaquer(f, ax, az);
    else if (e && f.atkT <= 0 && !f.humain) { f.dir = Math.atan2(ax, az); }
  }
  // contourner les rochers et les arbres (appelée après ia())
  function eviter(f) {
    const nm = Math.hypot(f.mx, f.mz); if (nm < 0.01) return;
    let mx = f.mx / nm, mz = f.mz / nm;
    for (const o of M.carte.obstacles) {
      const rx = o.x - f.x, rz = o.z - f.z, d = Math.hypot(rx, rz), lim = o.r + f.r + 2.2;
      if (d > lim || d < 0.01) continue;
      const dot = (rx * mx + rz * mz) / d; if (dot < 0.25) continue;
      const cross = mx * rz - mz * rx, w = (1 - d / lim) * 2.2 * dot;
      const tx = -rz / d * (cross > 0 ? -1 : 1), tz = rx / d * (cross > 0 ? -1 : 1);
      mx += tx * w; mz += tz * w;
      const n2 = Math.hypot(mx, mz) || 1; mx /= n2; mz /= n2;
    }
    f.mx = mx * Math.min(1, nm); f.mz = mz * Math.min(1, nm);
  }
  function faireEsquive(f, dx, dz) {
    if (f.esqCd > 0 || f.esqT > 0 || f.ko || f.fonceT > 0) return false;
    const n = Math.hypot(dx, dz); if (n < 0.01) { dx = Math.sin(f.dir); dz = Math.cos(f.dir); } else { dx /= n; dz /= n; }
    f.esqAt = M.t; f.parfaitFait = false; f.esqT = REG.esqDuree; f.dx = dx; f.dz = dz; f.inv = REG.esqDuree + 0.06; f.esqCd = REG.esqRecharge; f.atkT = 0;
    particules(f.x, f.z, 0xffffff, 6, 3, 1.5); anneauFx(f.x, f.z, f.r * 2, 0xffffff, 0.3);
    evenement("esquive", { f });
    return true;
  }

  // ---------- le joueur ----------
  // Codeur 340 : « Ultime au bon moment » : seulement la créature du joueur, jamais en simulation ni pour les bots
  function superMoment(f) {
    const R1 = REG.superParfaite; if (!window.MOMENTS || !MOMENTS.superMontrer) return;
    const pret = !!(R1 && R1.actif && f.humain && !M.sim && !f.ko && M.phase === "jeu" && !M.pause && f.super >= 100);
    if (!pret) { MOMENTS.superMontrer(0, 0, false); return; }
    try {
      camera.updateMatrixWorld(); const p = v3.set(f.x, f.h * 0.5, f.z).project(camera);
      MOMENTS.superMontrer((p.x * 0.5 + 0.5) * window.innerWidth, (-p.y * 0.5 + 0.5) * window.innerHeight, p.z < 1);
    } catch (e) { /* rien */ }
  }
  function superOk(f, tms) {
    const R1 = REG.superParfaite;
    return !!(R1 && R1.actif && f.humain && !M.sim && window.MOMENTS && MOMENTS.superVerifier && MOMENTS.superVerifier(tms));
  }
  function superParfaite(f) {
    f.nParfaites = (f.nParfaites || 0) + 1;
    particules(f.x, f.z, 0xfff2a0, 12, 5, 3); anneauFx(f.x, f.z, f.r * 4, 0xfff2a0, 0.45);
    try { if (M.ui.centre) { M.ui.centre.textContent = tr("Ultime parfaite !"); M.ui.centre.style.fontSize = "min(46px, 8.5vw)"; const c = M.ui.centre, m = M; setTimeout(() => { if (M === m && c.textContent === tr("Ultime parfaite !")) { c.textContent = ""; c.style.fontSize = ""; } }, 1100); } } catch (e) { /* rien */ }
    try { MOMENTS.jouer("moment-reussi"); } catch (e) { /* rien */ }
    evenement("superParfaite", { f });
  }
  function entreesJoueur(f, dt) {
    let mx = 0, mz = 0;
    if (touches["arrowleft"] || touches["q"] || touches["a"]) mx -= 1;
    if (touches["arrowright"] || touches["d"]) mx += 1;
    if (touches["arrowup"] || touches["z"] || touches["w"]) mz -= 1;
    if (touches["arrowdown"] || touches["s"]) mz += 1;
    const X = typeof window.ARENE_ENTREE === "function" ? window.ARENE_ENTREE(f, dt, M) : null;   // Codeur 294 : commandes tactiles (controles-arene.js) : { mx, mz, atk, ax, az, sup (true | {dx,dz}), esq, change }
    mx += pad.mx + tact.mx + (X ? X.mx : 0); mz += pad.mz + tact.mz + (X ? X.mz : 0);
    const n = Math.hypot(mx, mz); if (n > 1) { mx /= n; mz /= n; }
    f.mx = mx; f.mz = mz;
    // viser : souris (clic maintenu), manette (stick droit), sinon l'adversaire le plus proche en vue
    const clic = sourisEtat.bas, espace = !!touches[" "], padAtk = pad.atk, tactAtk = tact.atk;
    let ax = 0, az = 0, a = false;
    const viseur = () => {
      let c = null, bd = 1e9;
      for (const e of ennemis(f)) { if (e.ko || !e.vu[0]) continue; const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < bd) { bd = d; c = e; } }
      if (c && bd < 16) { ax = c.x - f.x; az = c.z - f.z; } else { ax = Math.sin(f.dir); az = Math.cos(f.dir); }
    };
    if (clic) {
      const p = sourisAuSol();
      if (p) { ax = p.x - f.x; az = p.z - f.z; if (Math.hypot(ax, az) < 0.3) viseur(); } else viseur();
      a = true; M.viseSouris = true;
    } else if (espace || padAtk || tactAtk || (X && X.atk)) {
      if (X && X.atk && (X.ax || X.az)) { ax = X.ax; az = X.az; } else if (Math.hypot(pad.ax, pad.az) > 0.4) { ax = pad.ax; az = pad.az; } else viseur();
      a = true;
    }
    if (a) attaquer(f, ax, az);
    if (X && X.sup) { inp.super = true; if (!inp.superT) inp.superT = performance.now(); } if (X && X.esq) inp.esquive = true; 
    superMoment(f);   // Codeur 340 : anneau « Ultime au bon moment » tant que la super est prête
    if (inp.super) {
      inp.super = false; const tSup = inp.superT || performance.now(); inp.superT = 0;
      let v = null;
      if (clic || sourisEtat.vue && maintenant() - sourisEtat.tempsBouge < 2.5) { const p = sourisAuSol(); if (p) { const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz) || 1; v = { dx: dx / d, dz: dz / d, cible: null, px: p.x, pz: p.z }; } }
      let c = null, bd = 1e9;
      for (const e of ennemis(f)) { if (e.ko || !e.vu[0]) continue; const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < bd) { bd = d; c = e; } }
      if (!v || (c && bd < 9 && !(clic))) { if (c) { const dx = c.x - f.x, dz = c.z - f.z, d = Math.hypot(dx, dz) || 1; v = { dx: dx / d, dz: dz / d, cible: c, px: c.x, pz: c.z }; } else v = { dx: Math.sin(f.dir), dz: Math.cos(f.dir), cible: null, px: f.x, pz: f.z }; }
      if (X && X.sup && X.sup.dx !== undefined) v = { dx: X.sup.dx, dz: X.sup.dz, cible: null, px: f.x + X.sup.dx * 8, pz: f.z + X.sup.dz * 8 };
      const parf = superOk(f, tSup); if (parf) f.superParfaiteJusqua = M.t + REG.superParfaite.duree;   // posé avant, pour que les coups immédiats comptent
      if (lancerSuper(f, v)) { if (parf) superParfaite(f); } else f.superParfaiteJusqua = 0;
    }
    if (inp.esquive) { inp.esquive = false; faireEsquive(f, mx, mz); }
  }

  // ---------- mise à jour d'un combattant ----------
  function majCombattant(f, dt, t) {
    if (f.attente) return;   // Codeur 305 : en réserve (pas encore entrée) : rien à faire
    if (f.ko) {
      f.koT += dt;
      f.act = "dort";
      if (f.koT > 0.6 && !f.feuilles) { f.feuilles = true; feuilles(f); }
      const k = clamp((f.koT - 0.7) / 0.7, 0, 1);
      f.g.scale.setScalar(Math.max(0.01, 1 - k)); if (k >= 1) { f.g.visible = false; f.ombre.visible = false; f.anneau.visible = false; f.barre.visible = false; }
      else f.ombre.scale.setScalar(f.r * 1.05 * (1 - k));
      return;
    }
    f.cd -= dt; f.esqCd -= dt; f.inv -= dt; f.lent -= dt; f.flash -= dt; f.revele -= dt; f.furtifT -= dt;
    if (f.phaseJeu !== false) {
      if (f.humain) entreesJoueur(f, dt); else if (M.phase === "jeu") { ia(f, dt); eviter(f); }
    }
    if (f.atkT > 0) { f.atkT -= dt; if (!f.atkFait && f.atkT <= 0.22) frapper(f); }
    // déplacement
    let vx = 0, vz = 0;
    const lent = f.lent > 0 ? 0.55 : 1;
    if (f.esqT > 0) { f.esqT -= dt; const v = REG.esqDist / REG.esqDuree; vx = f.dx * v; vz = f.dz * v; }
    else if (f.fonceT > 0) {
      f.fonceT -= dt; vx = f.dx * 26; vz = f.dz * 26;
      particules(f.x, f.z, coul(f.elem), 1, 1.5, 1);
      for (const e of ennemis(f)) { if (e.ko || f.touche[e.id]) continue; if (Math.hypot(e.x - f.x, e.z - f.z) < f.r + e.r + 0.4) { f.touche[e.id] = true; blesser(f, e, f.fonceMult); pousser(e, f.dx, f.dz, 9); } }
      if (f.fonceT <= 0) f.inv = Math.max(f.inv, 0.1);
    } else if (M.phase === "jeu" || M.phase === "compte") {
      const n = Math.hypot(f.mx, f.mz), sp = f.vit * lent * (f.atkT > 0 ? 0.45 : 1) * (M.phase === "compte" ? 0 : 1);
      if (n > 0.01) { const k = Math.min(1, n) / n; vx = f.mx * k * sp; vz = f.mz * k * sp; if (f.atkT <= 0) { const a = Math.atan2(f.mx, f.mz); let d = a - f.dir; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; f.dir += d * Math.min(1, dt * 14); } }
    }
    if (f.atkT > 0 && f.esqT <= 0) { let d = Math.atan2(f.ax, f.az) - f.dir; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; f.dir += d * Math.min(1, dt * 20); }
    f.vx = vx + f.kx; f.vz = vz + f.kz;
    f.x += f.vx * dt; f.z += f.vz * dt;
    const kk = Math.exp(-9 * dt); f.kx *= kk; f.kz *= kk;
  }
  function collisions() {
    const tous = M.tous, obs = M.carte.obstacles;
    for (const f of tous) {
      if (f.ko) continue;
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i], dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz), mini = o.r + f.r * 0.8;
        if (d < mini) { const k = d > 0.001 ? (mini - d) / d : 0; if (d > 0.001) { f.x += dx * k; f.z += dz * k; } else f.x += mini; }
      }
    }
    for (let i = 0; i < tous.length; i++) {
      const a = tous[i]; if (a.ko) continue;
      for (let j = i + 1; j < tous.length; j++) {
        const b = tous[j]; if (b.ko) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), mini = (a.r + b.r) * 0.8;
        if (d < mini) {
          const k = d > 0.001 ? (mini - d) / d / 2 : 0; if (d > 0.001) { a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } else { a.x -= 0.05; b.x += 0.05; }
        }
      }
    }
    const p = { x: 0, z: 0 };
    for (const f of tous) { if (f.ko) continue; p.x = f.x; p.z = f.z; if (M.carte.ramener(p, f.r * 0.8 + 0.6)) { f.x = p.x; f.z = p.z; } }
  }
  function majVisibilite() {
    const B = M.carte.buissons;
    for (const f of M.tous) {
      f.cache = false;
      if (!f.ko) for (let i = 0; i < B.length; i++) if (Math.hypot(f.x - B[i].x, f.z - B[i].z) < B[i].r * 0.95) { f.cache = true; break; }
    }
    for (const f of M.tous) {
      for (let T = 0; T < 2; T++) {
        let v = f.equipe === T || !f.cache || f.revele > 0;
        if (!v) for (const a of M.eq[T]) if (!a.ko && Math.hypot(a.x - f.x, a.z - f.z) < REG.vue) { v = true; break; }
        f.vu[T] = v;
      }
      f.vuParEnnemi = f.vu[1 - f.equipe];
      // Codeur 287 : ce que l'IA voit. Un « invisible » (voile, embuscade : f.furtifT) n'est repéré que de très près (on voit le buisson bouger)
      for (let T = 0; T < 2; T++) {
        let v = f.vu[T];
        if (v && f.furtifT > 0 && f.equipe !== T) { v = false; for (const a of M.eq[T]) if (!a.ko && Math.hypot(a.x - f.x, a.z - f.z) < REG.vueFurtif) { v = true; break; } }
        f.vuIA[T] = v;
      }
    }
  }

  // ---------- affichage des combattants ----------
  function afficher(t) {
    for (const f of M.tous) {
      if (M.evo) { f.g.visible = false; f.ombre.visible = false; f.anneau.visible = false; f.barre.visible = false; continue; }   // pendant l'évolution, seule la créature qui évolue est à l'écran
      if (f.ko && f.koT > 1.4) continue;
      const cacheJoueur = f.equipe === 1 && !f.vu[0];
      f.g.visible = !cacheJoueur; f.ombre.visible = !cacheJoueur; f.barre.visible = !cacheJoueur && !f.ko; f.anneau.visible = !cacheJoueur && !f.ko;
      f.g.position.set(f.x, 0, f.z); f.g.rotation.y = f.dir;
      f.ombre.position.x = f.x; f.ombre.position.z = f.z; f.anneau.position.x = f.x; f.anneau.position.z = f.z;
      f.anneau.material = f.humain ? R.mAnnH : f.equipe === 0 ? R.mAnn0 : R.mAnn1;
      if (!f.ko) {
        const s = 1 + (f.flash > 0 ? f.flash * 1.4 : 0) + (f.humain ? Math.sin(t * 6) * 0.015 : 0); f.g.scale.setScalar(s);
        f.anneau.scale.setScalar(f.r * 1.3 * (f.humain ? 1 + Math.sin(t * 6) * 0.05 : 1));
      }
      let act = f.ko ? "dort" : (M.phase === "fin" && M.fin && M.fin.gagnant === f.equipe) ? "joie" : f.atkT > 0.01 || f.fonceT > 0 ? "attaque" : Math.hypot(f.vx - f.kx, f.vz - f.kz) > 0.8 ? "marche" : "repos";
      if (act !== f.act) { f.act = act; f.t0 = t; }
      if (f.atkT > 0.3 && act === "attaque") f.t0 = t;
      animerModele(f.m, t - f.t0 + f.idx * 0.37, act, act === "marche" ? clamp(Math.hypot(f.vx, f.vz) / 6, 0.7, 1.7) : 1);
      f.barre.position.set(f.x, f.h * 1.1 + 0.9, f.z); f.barre.quaternion.copy(camera.quaternion);
      const fr = Math.max(0.001, f.pv / f.pvMax); f.vie.scale.x = 2 * fr; f.vie.position.x = -(1 - fr);
      const sj = clamp(f.super / 100, 0.001, 1); f.jauge.scale.x = 2 * sj; f.jauge.position.x = -(1 - sj); f.jauge.visible = f.super > 1;
      f.marque.visible = f.humain && !f.ko; if (f.humain) f.marque.position.y = 0.62 + Math.sin(t * 5) * 0.08;
    }
  }

  // ---------- caméra ----------
  function placerCameraDepart() {
    camera.position.set(0, 40, 26); camera.lookAt(0, 0, -1);
  }
  const camCible = { x: 0, z: 0 };
  function majCamera(dt, t) {
    let cx = 0, cz = 0;
    if (M.phase === "avant") { placerCameraDepart(); return; }
    if (M.evo) { camera.position.set(M.evo.x + 1.5, 6, M.evo.z + 14); camera.lookAt(M.evo.x, 2.4, M.evo.z); return; }
    if (M.phase === "fin" && M.fin && M.fin.pret) { cx = 0; cz = 0; }
    else if (M.hum && !M.hum.ko) { cx = M.hum.x; cz = M.hum.z; }
    else { let n = 0; for (const f of M.eq[0]) if (!f.ko) { cx += f.x; cz += f.z; n++; } if (n) { cx /= n; cz /= n; } else { cx = M.hum.x; cz = M.hum.z; } }
    const asp = window.innerWidth / Math.max(1, window.innerHeight), k = asp < 1.4 ? Math.pow(1.4 / asp, 0.8) : 1;
    // Codeur 310 : un géant dirigé par le joueur (Colossium, 14 m) : la caméra monte et recule pour garder sa tête dans l'image (+4,2 m de haut et +3 m de recul par mètre au-dessus de 9 m, et le regard monte un peu)
    // Codeur 318 : le géant le plus proche (le mien ou un ennemi à moins de 30 m) règle l'inclinaison : plus il est grand, plus la caméra recule (et monte moins vite) pour qu'on voie sa forme et non un bloc vu d'en haut
    let hG = M.hum && !M.hum.ko ? M.hum.h : 0, proche = null, dp = 1e9;
    if (M.hum && M.eq && M.eq[1]) for (const e of M.eq[1]) { if (e.ko || !e.vu[0]) continue; const d = Math.hypot(e.x - M.hum.x, e.z - M.hum.z); if (d < dp) { dp = d; proche = e; } if (d < 30 && e.h > hG) hG = e.h; }
    const gCible = Math.max(0, hG - 9); M.cam.g = (M.cam.g || 0) + (gCible - (M.cam.g || 0)) * Math.min(1, dt * 3);
    // Codeur 318 : un peu plus haut et plus loin (voir plus d'espace) et regard avancé vers l'ennemi le plus proche (jusqu'à 7 m)
    const h = REG.camH * k * 1.1 + M.cam.g * 3.4, d = REG.camD * k * 1.25 + M.cam.g * 5.6;
    let ax = 0, az = 0;
    if (proche && (M.phase === "jeu" || M.phase === "compte") && M.hum && !M.hum.ko) { ax = (proche.x - M.hum.x) * 0.25; az = (proche.z - M.hum.z) * 0.25; const n = Math.hypot(ax, az); if (n > 7) { ax *= 7 / n; az *= 7 / n; } }
    M.cam.ax = (M.cam.ax || 0) + (ax - (M.cam.ax || 0)) * Math.min(1, dt * 2); M.cam.az = (M.cam.az || 0) + (az - (M.cam.az || 0)) * Math.min(1, dt * 2);
    cx += M.cam.ax; cz += M.cam.az;
    cx = clamp(cx, -M.carte.demi.a + 12, M.carte.demi.a - 12); cz = clamp(cz, -M.carte.demi.b + 6, M.carte.demi.b - 4);
    if (!M.cam.pret) { M.cam.x = camCible.x = 0; M.cam.z = camCible.z = 0; M.cam.pret = true; M.cam.kx = 0; }
    // pendant le compte à rebours : on descend doucement vers la créature
    const kk = M.phase === "compte" ? Math.min(1, dt * 2.2) : Math.min(1, dt * 5);
    M.cam.x += (cx - M.cam.x) * kk; M.cam.z += (cz - M.cam.z) * kk;
    let sec = 0; if (M.secousse > 0) { M.secousse -= dt; sec = M.secousse * 0.4; }
    camera.position.set(M.cam.x + (sec ? (Math.random() - 0.5) * sec : 0), h, M.cam.z + d);
    camera.lookAt(M.cam.x, M.cam.g * 1.6, M.cam.z - 1.5);
  }

  // ---------- fin du match ----------
  function verifierFin() {
    const g = M.modeDef.fini(M);
    if (g === 0 || g === 1) finir(g);
  }
  function finir(gagnant) {
    if (M.sim) { M.phase = "fin"; M.fin = { gagnant, pret: true }; return; }   // Codeur 287 : simulation, ni écran ni expérience ni trophées
    M.phase = "fin"; M.tPhase = 0; M.fin = { gagnant, pret: false }; M.ts = 0.35;
    for (const f of M.tous) { f.mx = f.mz = 0; f.atkT = 0; }
    M.ui.centre.innerHTML = gagnant === 0 ? "Victoire !" : "Bien essayé !";
    if (M.tempsEcoule) M.ui.centre.innerHTML += "<small>Le temps est écoulé</small>";
    if (M.rec) { M.ui.cr.style.display = "none"; for (const g of M.rec.seeds) if (g.act) { g.act = false; g.mesh.visible = false; g.halo.visible = false; } }
    evenement("fin", { gagnant });
    // expérience
    const adv = M.eq[1], moyAdv = adv.reduce((s, f) => s + f.niv, 0) / adv.length, gain = Math.round((6 + moyAdv * 4) * (gagnant === 0 ? 1.5 : 0.5));
    M.xp = [];
    for (const f of M.slots[0][0].relais) {   // Codeur 305 : tes créatures (celles du relais), même celles qui n'ont pas eu à jouer
      const c = f.c; if (!c) { M.xp.push({ nom: nomDe(f), gain: 0, niveaux: 0, invitee: true }); continue; }
      let niveaux = 0; c.xp = (c.xp || 0) + gain;
      while (c.niv < 100 && c.xp >= xpPourNiveau(c.niv, c)) { c.xp -= xpPourNiveau(c.niv, c); const avant = stats(c).pv; c.niv++; c.pv = Math.min(stats(c).pv, c.pv + stats(c).pv - avant); niveaux++; }
      const fiche = FICHE[c.nom], evo = !window.ESSAI_ARENE && !!(fiche && fiche.evolue_en && c.niv >= fiche.niveau_evolution);   // Codeur 310 : jamais d'évolution en mode essai (galerie, essai-arene.js)
      M.xp.push({ nom: nomDe(f), gain, niveaux, niv: c.niv, evo });
    }
    try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
    M.resultat = { victoire: gagnant === 0, mode: M.mode, graines: M.rec ? M.rec.cnt.slice() : null, evolutions: [], carte: M.carteDef.id, duree: Math.round(M.dureeJeu), xp: M.xp, equipe: M.slots[0][0].relais.map(f => ({ nom: f.nom, niv: f.niv })), adverses: M.eq[1].map(f => ({ nom: f.nom, niv: f.niv })), tempsEcoule: !!M.tempsEcoule };
    try { M.resultat.lignes = (window.areneProgres && window.areneProgres.apres(M.resultat, M.options, M.slots[0][0].relais)) || []; } catch (e) { console.error(e); M.resultat.lignes = []; }   // Codeur 268 : trophées, pièces, ligue (arene-ligue.js)
    try { if (gagnant === 0 && typeof sonEffet === "function") sonEffet("niveau"); } catch (e) { /* rien */ }
    try { if (gagnant === 0 && typeof crier === "function") crier((M.slots[0][0].dernier || M.slots[0][0].relais[0]).nom, "victoire", 0.5); } catch (e) { /* rien */ }   // Codeur 283 : cri de victoire (la pose « joie » est déjà animée plus haut)
  }
  // l'évolution, tout de suite après le match : la même que dans le jeu (jeu.js, gagnerXp) -- même changement de nom, mêmes effets sonores,
  // même scène d'évolution (effets.js : jouerEvolution), même journal et mêmes compteurs ; elle se joue ici, dans l'arène.
  async function evoluerApresMatch() {
    const m = M;
    for (const f of m.slots[0][0].relais) {
      const c = f.c;
      for (let tour = 0; c && tour < 2; tour++) {
        const fiche = FICHE[c.nom];
        if (!(fiche && fiche.evolue_en && c.niv >= fiche.niveau_evolution)) break;
        if (M !== m) return;
        const ancien = c.nom, pvAvant = stats(c).pv;
        for (const g of m.tous) { g.g.visible = false; g.ombre.visible = false; g.anneau.visible = false; g.barre.visible = false; }
        const cx = m.cam.x, cz = m.cam.z;
        const oAvant = modele(ancien, optsModele(c)); oAvant.scale.setScalar(2.2); oAvant.position.set(cx, 0, cz); oAvant.rotation.y = 0.35; m.sc.add(oAvant);
        m.evo = { x: cx, z: cz };
        m.ui.centre.innerHTML = "Quoi ? " + esc(ancien) + " évolue !"; m.ui.centre.style.fontSize = "52px";
        setTimeout(() => { if (M === m && m.evo && (m.ui.centre.innerHTML.indexOf("Quoi") === 0 || m.ui.centre.innerHTML.indexOf("What") === 0)) m.ui.centre.innerHTML = ""; }, 1800);   // Codeur 300 : le titre « X est devenu Y ! » d'evolution.js arrive à la fin de la scène : plus de « Quoi ? » en même temps (deux titres)
        for (const k of ["g", "d", "temps", "super", "aide", "rec", "cr"]) if (m.ui[k]) m.ui[k].style.visibility = "hidden";   // Codeur 300 : pas de cartes ni de chrono par-dessus la scène
        try { if (typeof sonEffet === "function") sonEffet("evolution"); } catch (e) { /* rien */ }
        c.nom = fiche.evolue_en; c.pv += stats(c).pv - pvAvant;
        const oApres = modele(c.nom, optsModele(c)); oApres.scale.setScalar(2.2); oApres.position.copy(oAvant.position); oApres.rotation.y = oAvant.rotation.y;
        try { if (typeof jouerEvolution === "function") await jouerEvolution(m.sc, oAvant, oApres, { de: ancien, en: c.nom }); } catch (e) { console.error(e); }
        if (M !== m) return;
        if (!oApres.parent) m.sc.add(oApres);
        oApres.visible = true; oAvant.visible = false; m.sc.remove(oAvant);
        try { if (typeof noterCapturee === "function") noterCapturee(c.nom); if (typeof histoire === "function") histoire("evolution", c.nom); if (typeof compter === "function") compter(partie, "evolutions"); if (typeof ajouterAuJournal === "function") ajouterAuJournal(`${ancien} a évolué en ${c.nom} !`); } catch (e) { console.error(e); }
        try { if (typeof nouvellesAttaques === "function" && typeof apprendreAttaque === "function") for (const a of nouvellesAttaques(c, true)) apprendreAttaque(c, a); } catch (e) { console.error(e); }
        m.ui.centre.innerHTML = esc(ancien) + " est devenu " + esc(c.nom) + " !";
        try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
        m.resultat.evolutions.push({ de: ancien, en: c.nom });
        const x = m.xp.find(y => y.nom === nomDe(f)); if (x) { x.evo = false; x.evolueEn = c.nom; x.ancien = ancien; }
        await pause(1700);
        if (M !== m) return;
        m.sc.remove(oApres); try { oApres.traverse(y => { if (y.geometry && !y.geometry.userData.partage && y.geometry.dispose) y.geometry.dispose(); }); } catch (e) { /* rien */ }
        m.ui.centre.innerHTML = ""; m.ui.centre.style.fontSize = ""; m.evo = null;
      }
    }
  }
  async function ecranFin() {
    M.fin.pret = true; const m = M;   // pret = vrai tout de suite : on ne relance pas ecranFin à chaque image
    M.ui.centre.innerHTML = "";
    const evoPrevue = M.xp.some(x => x.evo);
    if (evoPrevue) { M.fin.pret = false; M.fin.evolution = true; try { await evoluerApresMatch(); } catch (e) { console.error(e); } if (M !== m) return; M.fin.evolution = false; M.fin.pret = true; for (const g of M.tous) if (!g.ko) { g.g.visible = true; g.ombre.visible = true; g.anneau.visible = true; } }
    const g = M.fin.gagnant === 0, md = M.modeDef;
    M.ui.fen.innerHTML = `<div class="ar-fen"><div class="ar-boite"><h1>${g ? "Victoire !" : "Bien essayé !"}</h1>
      <p>${g ? md.victoire : md.defaite}${M.tempsEcoule ? " (Le temps est écoulé.)" : ""}</p>
      <div class="ar-xp">${M.xp.map(x => `<div><b>${esc(x.ancien || x.nom)}</b> : ${x.invitee ? "invitée (pas d'expérience)" : `+${x.gain} points d'expérience${x.niveaux ? ` · passe au niveau ${x.niv} !` : ""}${x.evolueEn ? ` · a évolué en ${esc(x.evolueEn)} !` : x.evo ? " · prête à évoluer" : ""}`}</div>`).join("")}</div>
      <div class="ar-xp">${(M.resultat.lignes || []).map(l => `<div>${l}</div>`).join("")}</div>
      <div class="ar-bas ar-bas-fin"><button class="ar-bt v" id="ar-re" type="button">${M.options.ligue && g && M.resultat.ligueSuite ? "Manche suivante" : "Rejouer"}</button><button class="ar-bt" id="ar-ret" type="button">Retour</button></div></div></div>`;
    M.ui.fen.querySelector("#ar-re").addEventListener("click", () => quitter(true));
    M.ui.fen.querySelector("#ar-ret").addEventListener("click", () => quitter(false));
    try { M.ui.fen.querySelector("#ar-ret").focus(); } catch (e) { /* rien */ }
  }

  // ---------- Codeur 287 : SIMULATION RAPIDE (équilibrage). Seulement par l'adresse : index.html?arene_sim=1 ----------
  // ARENE.simuler({ equipes: [[{nom, niv} x3], [{nom, niv} x3]], ia: [niveau0, niveau1], mode: "dernier" | "recolte", carte: "clairiere", dt: 1/45 })
  //   -> { gagnant (0 ou 1), duree (s), tempsEcoule, combattants: [{ equipe, nom, famille, elem, niv, degats, supers, pvFin (0..1), ko }], supers: n }
  // Rien n'est dessiné : pas de modèle 3D, pas d'interface, pas de son ; la partie, les trophées et la sauvegarde ne sont pas touchés.
  const tailles = {}, cartesSim = {};
  function tailleSim(nom) {
    if (tailles[nom]) return tailles[nom];
    const m = modele(nom); m.scale.setScalar(REG.echelle);
    const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3());
    const plafond = plafondTaille(nom);
    if (sz.y > plafond) { m.scale.setScalar(REG.echelle * plafond / sz.y); b.setFromObject(m); b.getSize(sz); }
    const r = clamp(Math.max(sz.x, sz.z) * 0.36, 0.75, rayonMaxArene(nom, sz.y)), h = Math.max(1, sz.y);
    try { m.traverse(y => { if (y.geometry && !y.geometry.userData.partage && y.geometry.dispose) y.geometry.dispose(); }); } catch (e) { /* rien */ }
    return (tailles[nom] = { r, h });
  }
  function simuler(o) {
    if (!/[?&]arene_sim=1/.test(location.search)) return null;
    if (M) return null;
    ressources();
    const id = o.carte || "clairiere", mode = ARENE.modes[o.mode] ? o.mode : "dernier";
    const carteDef = ARENE_CARTES[id];
    if (!cartesSim[id]) cartesSim[id] = carteDef.construire(THREE, new THREE.Scene());
    const sc = new THREE.Scene();
    M = {
      sim: true, sc, carteDef, carte: cartesSim[id], mode, modeDef: ARENE.modes[mode], options: o, rec: null, origine: "monde", etatAvant: "pre", fovAvant: 55,
      phase: "jeu", t: 0, tPhase: 0, ts: 1, tFin: 0, pause: false, tous: [], eq: [[], []], hum: null, humIdx: 0, fin: null,
      proj: [], parts: [], anneaux: [], arcs: [], eclairs: [], plans: [], msg: [], dernierKO: -1, sonT: 0, sansDegat: 0,
      cam: { x: 0, z: 0, pret: false }, ui: {}, xp: [], dureeJeu: 0, stat: { maj: 0, rendu: 0, n: 0 }, invitees: [],
    };
    try {
      M.slots = [[], []];
      o.equipes.forEach((liste, eq) => liste.slice(0, 3).forEach((rel, i) => {
        const defs = Array.isArray(rel) ? rel : [rel], sl = { eq, s: i, relais: [], actif: null, entree: null, dernier: null };   // un combattant = un relais [{nom, niv}, ...] ; ou (ancien format) une seule créature
        defs.slice(0, REG.relais.taille).forEach((d, r) => {
          const f = creerCombattant(eq, i, { nom: d.nom, niv: d.niv, c: null }, r);
          const p = M.carte.depart[eq][i]; f.x = p[0]; f.z = p[1]; f.iaN = o.ia ? o.ia[eq] : 1; f.iaDeg = f.iaN === 0 ? 0.8 : 1;
          M.tous.push(f); M.eq[eq].push(f); sl.relais.push(f);
        });
        M.slots[eq].push(sl);
      }));
      initialiserRelais();
      for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(R.gSphere, matBasique(0xffffff)); m.visible = false; M.proj.push({ act: false, mesh: m, x: 0, z: 0, vx: 0, vz: 0, vie: 0, f: null, mult: 1, rayon: 0.7, pierce: false, pousse: 0, ralentit: 0, touche: [false, false, false, false, false, false], trail: 0, elem: "Neutre", spin: 0 }); }
      if (M.modeDef.init) M.modeDef.init(M);
      const dt = o.dt || 1 / 45, max = (M.modeDef.duree || REG.dureeMax) + 5;
      while (M.phase === "jeu" && M.dureeJeu < max) {
        M.t += dt; M.dureeJeu += dt;
        for (let i = M.plans.length - 1; i >= 0; i--) { const p = M.plans[i]; p.t -= dt; if (p.t <= 0) { M.plans.splice(i, 1); try { p.fn(); } catch (e) { console.error(e); } } }
        majVisibilite();
        for (const f of M.tous) majCombattant(f, dt, 0);
        collisions();
        majEffets(dt);
        if (window.SUPERS_MAJ) window.SUPERS_MAJ(M, dt);
        if (M.modeDef.maj) M.modeDef.maj(M, dt);
        majRelais(dt);
        verifierFin();
      }
      const res = {
        gagnant: M.fin ? M.fin.gagnant : -1, duree: M.dureeJeu, tempsEcoule: !!M.tempsEcoule, supers: 0, graines: M.rec ? M.rec.cnt.slice() : null,
        restantes: [restantes(0), restantes(1)], combattants: M.tous.map(f => ({ equipe: f.equipe, combattant: f.idx, rang: f.rang, nom: f.nom, famille: f.famille, elem: f.elem, niv: f.niv, degats: f.degats, supers: f.nSupers, pvFin: Math.max(0, f.pv / f.pvMax), ko: f.eliminee || (f.ko && !f.attente), pvMax: f.pvMax })),
      };
      for (const c of res.combattants) res.supers += c.supers;
      return res;
    } finally { M = null; }
  }

  // ---------- la boucle (appelée par boucle() de jeu.js) ----------
  function majArene(dtBrut) {
    if (!M) return;
    const t0 = performance.now();
    try { if (typeof majQualiteAuto === "function") majQualiteAuto(dtBrut); } catch (e) { /* rien */ }
    const t = maintenant();
    if (M.pause) { afficher(t); majCamera(0, t); rendre(t0); return; }
    let dt = dtBrut * M.ts;
    if (M.lentT > 0) { M.lentT -= dtBrut; dt *= REG.momentParfait.echelle; }   // Codeur 337 : ralenti visuel de l'esquive parfaite
    M.t += dtBrut; M.tPhase += dtBrut;
    lireManette();
    if (M.phase === "compte") {
      const n = REG.compte - Math.floor(M.tPhase / 0.9);
      M.ui.centre.textContent = M.tPhase < REG.compte * 0.9 ? String(Math.max(1, n)) : "Allez !";
      if (M.tPhase >= REG.compte * 0.9 + 0.5) { M.phase = "jeu"; M.ui.centre.textContent = ""; M.tPhase = 0; }
      else if (M.tPhase >= REG.compte * 0.9) { M.phase = "jeu"; M.allezT = 0.8; try { if (typeof crier === "function") { crier(M.slots[0][0].relais[0].nom, "arene"); crier(M.slots[1][0].relais[0].nom, "arene", 0.6); } } catch (e) { /* rien */ } }   // « Allez ! » : on peut déjà bouger
    }
    if (M.phase === "jeu") M.dureeJeu += dt;
    if (M.allezT > 0) { M.allezT -= dtBrut; if (M.allezT <= 0) M.ui.centre.textContent = ""; }
    if (M.phase === "jeu" || M.phase === "compte" || M.phase === "fin") {
      // plans différés
      for (let i = M.plans.length - 1; i >= 0; i--) { const p = M.plans[i]; p.t -= dt; if (p.t <= 0) { M.plans.splice(i, 1); try { p.fn(); } catch (e) { console.error(e); } } }
      majVisibilite();
      for (const f of M.tous) majCombattant(f, dt, t);
      collisions();
      majEffets(dt);
      if (window.SUPERS_MAJ) window.SUPERS_MAJ(M, dt);   // Codeur 269 : effets des super attaques de famille
      if (M.phase === "jeu" && M.modeDef.maj) M.modeDef.maj(M, dt);
      if (M.phase === "jeu") { majRelais(dt); verifierFin(); }
      if (M.phase === "fin") {
        if (M.tPhase > 0.5) M.ts = Math.min(1, M.ts + dtBrut * 0.8);
        if (!M.fin.pret && !M.fin.lance && M.tPhase > 2.4) { M.fin.lance = true; ecranFin(); }
      }
    } else if (M.phase === "avant") {
      for (const f of M.tous) { f.act = "repos"; }
    }
    afficher(t);
    majCamera(dtBrut, t);
    majHauts(dtBrut);
    if (M.rec) majGraines(dtBrut, t);
    M.dtUi = dt; majInterface();
    rendre(t0);
  }
  // les gros décors (rochers, arbres du terrain) deviennent transparents quand ils cachent une créature, vu de la caméra
  function majHauts(dt) {
    const H = M.carte.hauts; if (!H || !H.length) return;
    const cx = camera.position.x, cz = camera.position.z;
    for (const h of H) {
      let cache = false;
      for (const f of M.tous) {
        if (f.ko || !f.g.visible) continue;
        const dx = f.x - cx, dz = f.z - cz, L2 = dx * dx + dz * dz || 1;
        let k = ((h.x - cx) * dx + (h.z - cz) * dz) / L2; if (k <= 0 || k >= 1) continue;
        if (Math.hypot(cx + dx * k - h.x, cz + dz * k - h.z) < h.rv + f.r * 0.5) { cache = true; break; }
      }
      const cible = cache ? 0.22 : 1;
      const nv = h.op + (cible - h.op) * Math.min(1, dt * 9);
      if (Math.abs(nv - h.op) > 0.002) {
        h.op = nv;
        for (const m of h.mats) { const tr = nv < 0.995; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = nv; m.depthWrite = !tr || nv > 0.6; }
      }
    }
  }

  // ---------- mode Récolte : graines dorées au centre, tenir 10 graines pendant 10 s ----------
  function recInit(Mm) {
    if (Mm.rec) return;
    const G = REG.graines, rec = { seeds: [], cnt: [0, 0], spawnT: 1.2, tenue: null, nSpawn: 0, orbes: {}, dernierTxt: "" };
    const mGraine = matBasique(0xffcf2e), mHalo = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    for (let i = 0; i < 44; i++) {
      const m = new THREE.Mesh(R.gOcta, mGraine); m.visible = false; Mm.sc.add(m);
      const h = new THREE.Mesh(R.gAnneau, mHalo); h.rotation.x = -Math.PI / 2; h.visible = false; Mm.sc.add(h);
      rec.seeds.push({ act: false, mesh: m, halo: h, x: 0, z: 0, t: 0, dispo: 0, vx: 0, vz: 0 });
    }
    for (const f of Mm.tous) { const o = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(R.gOcta, mGraine); m.scale.setScalar(0.55); m.visible = false; Mm.sc.add(m); o.push(m); } rec.orbes[f.id] = o; }
    Mm.rec = rec; rec.G = G;
  }
  function poserGraine(x, z, dispo, vx, vz) {
    const g = M.rec.seeds.find(y => !y.act); if (!g) return null;
    g.act = true; g.x = x; g.z = z; g.t = 0; g.dispo = dispo || 0; g.vx = vx || 0; g.vz = vz || 0; g.mesh.visible = true; g.halo.visible = true;
    return g;
  }
  function graineLibre(x, z, marge) { for (const o of M.carte.obstacles) if (Math.hypot(x - o.x, z - o.z) < o.r + (marge || 1.3)) return false; return M.carte.dedans(x, z, 2.5); }
  function majGraines(dt, t) {
    const rec = M.rec; if (!rec) return;
    const jeu = M.phase === "jeu";
    for (const g of rec.seeds) {
      if (!g.act) continue;
      g.t += dt; if (g.dispo > 0) g.dispo -= dt;
      if (g.vx || g.vz) { g.x += g.vx * dt; g.z += g.vz * dt; const k = Math.exp(-5 * dt); g.vx *= k; g.vz *= k; if (!M.carte.dedans(g.x, g.z, 1.5)) { const p = { x: g.x, z: g.z }; M.carte.ramener(p, 1.5); g.x = p.x; g.z = p.z; } }
      const pop = Math.min(1, g.t * 3.2), s = (1 + 0.12 * Math.sin(t * 5 + g.x)) * (0.3 + 0.7 * pop) * 1.25;
      g.mesh.position.set(g.x, 0.75 + Math.sin(t * 3.4 + g.z) * 0.14, g.z); g.mesh.scale.setScalar(s * 1.5); g.mesh.rotation.y = t * 2.2;
      g.halo.position.set(g.x, 0.08, g.z); g.halo.scale.setScalar(1.0 + 0.12 * Math.sin(t * 4 + g.x));
      g.halo.visible = true;
    }
    for (const f of M.tous) {   // les graines portées tournent autour de la créature
      const o = rec.orbes[f.id], n = f.ko || (f.equipe === 1 && !f.vu[0]) ? 0 : Math.min(8, f.graines);
      for (let i = 0; i < 8; i++) {
        const m = o[i]; m.visible = i < n; if (i >= n) continue;
        const a = t * 2.4 + i * 6.283 / n; m.position.set(f.x + Math.cos(a) * f.r * 1.05, f.h * 0.55 + 0.5 + Math.sin(t * 4 + i) * 0.1, f.z + Math.sin(a) * f.r * 1.05); m.rotation.y = t * 3;
      }
    }
    // interface : les deux comptes, le compte à rebours
    const c0 = rec.cnt[0], c1 = rec.cnt[1], txt = c0 + "|" + c1;
    if (txt !== rec.dernierTxt) { rec.dernierTxt = txt; M.ui.rec.innerHTML = `<span class="r0">Nous : ${c0} / ${REG.graines.objectif}</span><span class="r1">Eux : ${c1} / ${REG.graines.objectif}</span>`; }
    const ten = rec.tenue;
    if (ten && jeu) {
      const reste = Math.max(0, Math.ceil(REG.graines.tenue - ten.t)), nous = ten.eq === 0;
      const h = (nous ? "n" : "e") + reste;
      if (h !== rec.dernierCr) { rec.dernierCr = h; M.ui.cr.className = "ar-cr " + (nous ? "nous" : "eux"); M.ui.cr.innerHTML = `<small>${nous ? "Ton équipe tient " + REG.graines.objectif + " graines : encore" : "L'équipe en face tient " + REG.graines.objectif + " graines : reprends-en vite !"}</small><b>${reste}</b>`; }
      M.ui.cr.style.display = "block";
    } else { M.ui.cr.style.display = "none"; rec.dernierCr = ""; }
  }
  function recolteMaj(Mm, dt) {
    const rec = Mm.rec, G = REG.graines; if (!rec) return;
    // les graines apparaissent au centre, une à une, par paires symétriques (jamais plus d'un camp avantagé)
    let enJeu = 0; for (const g of rec.seeds) if (g.act) enJeu++; for (const f of Mm.tous) enJeu += f.graines;
    rec.spawnT -= dt;
    if (rec.spawnT <= 0 && enJeu < G.maxEnJeu) {
      rec.spawnT = G.intervalle;
      let x = 0, z = 0, ok = false;
      if (rec.nSpawn % 2 === 1 && rec.dernier) { x = -rec.dernier.x; z = -rec.dernier.z; ok = graineLibre(x, z, 1); }
      for (let essai = 0; !ok && essai < 30; essai++) { const a = Math.random() * 6.283, r = 2.5 + Math.random() * 7; x = Math.cos(a) * r * 1.35; z = Math.sin(a) * r; ok = graineLibre(x, z, 1.3); }
      if (ok) { poserGraine(x, z, 0, 0, 0); rec.dernier = { x, z }; rec.nSpawn++; anneauFx(x, z, 2.2, 0xffd23a, 0.5); }
    }
    // ramassage : on passe dessus
    rec.cnt[0] = rec.cnt[1] = 0;
    for (const f of Mm.tous) {
      if (f.ko) continue;
      for (const g of rec.seeds) {
        if (!g.act || g.dispo > 0) continue;
        if (Math.hypot(f.x - g.x, f.z - g.z) < f.r * 0.9 + 0.75) {
          g.act = false; g.mesh.visible = false; g.halo.visible = false; f.graines++;
          particules(g.x, g.z, 0xffd23a, 6, 3, 3); son("piece");
          if (f.humain) message("Graine ramassée : " + f.graines);
        }
      }
      rec.cnt[f.equipe] += f.graines;
    }
    // le retour des créatures qui se sont reposées
    for (const f of Mm.tous) if (f.ko && f.revT > 0) { f.revT -= dt; if (f.revT <= 0) revenir(f); }
    // tenir 10 graines (et plus que l'autre équipe) pendant 10 secondes d'affilée
    const lead = rec.cnt[0] >= G.objectif && rec.cnt[0] > rec.cnt[1] ? 0 : rec.cnt[1] >= G.objectif && rec.cnt[1] > rec.cnt[0] ? 1 : -1;
    if (lead < 0) { if (rec.tenue) { message(rec.tenue.eq === 0 ? "Tu as perdu des graines : le compte à rebours repart de zéro." : "Bien joué : le compte à rebours de l'équipe en face s'arrête."); } rec.tenue = null; }
    else if (!rec.tenue || rec.tenue.eq !== lead) { rec.tenue = { eq: lead, t: 0 }; message(lead === 0 ? "Ton équipe tient " + G.objectif + " graines : tenez " + G.tenue + " secondes !" : "L'équipe en face tient " + G.objectif + " graines : reprenez-en !"); son("capture"); }
    else rec.tenue.t += dt;
  }
  function recolteFini(Mm) {
    const rec = Mm.rec; if (!rec) return null;
    if (rec.tenue && rec.tenue.t >= REG.graines.tenue) return rec.tenue.eq;
    if (Mm.dureeJeu >= (REG.graines.duree)) {
      Mm.tempsEcoule = true;
      if (rec.cnt[0] !== rec.cnt[1]) return rec.cnt[0] > rec.cnt[1] ? 0 : 1;
      const pf = e => Mm.eq[e].reduce((s, f) => s + f.pv / f.pvMax, 0);
      return pf(0) >= pf(1) ? 0 : 1;
    }
    return null;
  }
  function recolteSurKO(Mm, f) {   // une créature qui se repose lâche ses graines, tout autour ; elle revient quelques secondes plus tard
    const n = f.graines; f.graines = 0; f.revT = REG.graines.retour;
    for (let i = 0; i < n; i++) {
      const a = i / Math.max(1, n) * 6.283 + Math.random(), v = 5 + Math.random() * 3;
      poserGraine(f.x, f.z, 0.8, Math.cos(a) * v, Math.sin(a) * v);
    }
    if (n) message(nomDe(f) + " lâche " + n + " graine" + (n > 1 ? "s" : "") + " !");
  }
  function revenir(f) {   // retour sur le terrain, à sa place de départ, vie pleine, protégée un instant
    const p = M.carte.depart[f.equipe][f.idx];
    f.ko = false; f.koT = 0; f.feuilles = false; f.pv = f.pvMax; f.super = Math.max(f.super, 0); f.x = p[0]; f.z = p[1]; f.kx = f.kz = 0; f.inv = 2; f.fuite = false; f.atkT = 0; f.fonceT = 0; f.esqT = 0; f.cd = 0.6;
    f.g.visible = true; f.g.scale.setScalar(1); f.ombre.visible = true; f.ombre.scale.set(f.r * 1.05, f.r * 1.05, 1); f.anneau.visible = true; f.barre.visible = true;
    anneauFx(f.x, f.z, f.r * 3, f.equipe === 0 ? 0x4aa8ff : 0xff6a4a, 0.5);
    if (f.equipe === 0 && f.idx === 0) { M.hum = f; f.humain = true; if (!M.sim) message(nomDe(f) + " est de retour."); }
    else if (f.equipe === 0 && !M.sim) message(nomDe(f) + " est de retour.");
    M.slots[f.equipe][f.idx].actif = f;
  }
  // l'ordinateur en Récolte : le porteur se cache et s'éloigne, les autres ramassent, protègent le porteur et poursuivent celui d'en face
  function recolteMouvement(f, e) {
    const rec = M.rec; if (!rec) return null;
    const G = REG.graines, vers = (x, z) => { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz) || 1; return { mx: dx / d, mz: dz / d }; };
    let top = null; for (const g of M.eq[f.equipe]) if (!g.ko && g.graines > 0 && (!top || g.graines > top.graines)) top = g;
    let pe = null, pd = 1e9; for (const x of ennemis(f)) { if (x.ko || !(x.vuIA ? x.vuIA[f.equipe] : x.vu[f.equipe])) continue; const d = Math.hypot(x.x - f.x, x.z - f.z); if (d < pd) { pd = d; pe = x; } }   // Codeur 287 : vuIA (les invisibles ne trompent pas que le combat)
    const nous = rec.cnt[f.equipe], eux = rec.cnt[1 - f.equipe];
    const meilleure = rayon => {
      let b = null, bd = rayon || 1e9;
      for (const g of rec.seeds) {
        if (!g.act || g.dispo > 0.3) continue;
        const d = Math.hypot(g.x - f.x, g.z - f.z); if (d >= bd) continue;
        let pris = false; for (const a of M.eq[f.equipe]) if (a !== f && !a.ko && !a.humain && Math.hypot(g.x - a.x, g.z - a.z) < d - 1.5) { pris = true; break; }
        if (!pris) { b = g; bd = d; }
      }
      return b;
    };
    if (top === f) {   // le porteur : se tenir loin, de préférence dans un buisson
      if (pe && pd < 11) {
        if (pd < 3.6) return null;   // acculé : il se défend
        let mx = -(pe.x - f.x) / pd, mz = -(pe.z - f.z) / pd;
        const bu = buissonProche(f);
        if (bu && bu.d < 20 && bu.d > bu.b.r * 0.3) { const b2 = vers(bu.b.x, bu.b.z); mx = mx * 0.6 + b2.mx * 0.9; mz = mz * 0.6 + b2.mz * 0.9; }
        const n = Math.hypot(mx, mz) || 1; return { mx: mx / n, mz: mz / n };
      }
      const g = meilleure(7); if (g) return vers(g.x, g.z);
      const bu = buissonProche(f);
      if (bu && bu.d < 24) { if (bu.d > bu.b.r * 0.35) return vers(bu.b.x, bu.b.z); return { mx: 0, mz: 0 }; }
      return null;
    }
    if (nous >= G.objectif && nous > eux) return null;   // notre équipe tient : on protège
    if (top && top.graines >= 2 && pe && Math.hypot(pe.x - top.x, pe.z - top.z) < 9) return null;   // un adversaire menace notre porteur : on le repousse
    if (e && e.graines >= 2 && Math.hypot(e.x - f.x, e.z - f.z) < 17) return null;   // on poursuit le porteur adverse
    if (pe && pd < 5.5) return null;   // un adversaire tout près : on se bat
    const g = meilleure(); if (g) return vers(g.x, g.z);
    return null;
  }
  function rendre(t0) {
    const t1 = performance.now();
    rendu.render(M.sc, camera);
    const t2 = performance.now(), s = M.stat; s.maj += t1 - t0; s.rendu += t2 - t1; s.n++;
  }

  // ---------- accès publics ----------
  const NOMBRES = ["aucune", "une", "deux", "trois"];   // Codeur 323 : les textes du relais viennent de REG.relais.taille
  const ARENE = {
    reglages: REG, choisirEquipeAdverse, statsArene, superAttaque, SUPER_DE, simuler, niveauIA, tailleSim,
    // un mode = { nom, texte, victoire, defaite, duree, init(M), maj(M, dt), surKO(M, f, src), fini(M) -> null | 0 | 1 (équipe gagnante) }
    modes: {
      dernier: {
        nom: "Le dernier debout", get texte() { const n = REG.relais.taille; return n > 1 ? "Chaque combattant joue avec " + NOMBRES[n] + " créatures qui se relaient : quand l'une est à bout de forces, elle rentre se reposer, sans mal, et la suivante la remplace. L'équipe qui a encore une créature en réserve gagne." : "Chaque combattant joue avec une seule créature. L'équipe qui a encore une créature debout gagne."; },
        victoire: "Ton équipe est la dernière debout.", defaite: "Ce n'est que partie remise : une autre équipe, une autre chance.", duree: REG.dureeMax,
        fini(Mm) {
          const vivants = [restantes(0), restantes(1)];   // Codeur 305 : créatures pas encore K.O. (sur le terrain ou en réserve)
          if (vivants[0] === 0 && vivants[1] === 0) return Mm.dernierKO === 1 ? 0 : 1;   // les deux d'un coup : l'équipe du dernier coup gagne
          if (vivants[0] === 0) return 1; if (vivants[1] === 0) return 0;
          if (Mm.dureeJeu >= REG.dureeMax) { Mm.tempsEcoule = true; if (vivants[0] !== vivants[1]) return vivants[0] > vivants[1] ? 0 : 1; return vieRestante(0) >= vieRestante(1) ? 0 : 1; }   // le temps : le plus de créatures restantes, puis le plus de vie
          return null;
        },
      },
      recolte: {
        nom: "Récolte", texte: "Des graines dorées apparaissent au centre : ramasse-les en passant dessus. Une créature qui se repose lâche ses graines (et revient peu après). L'équipe qui tient 10 graines, et plus que l'autre, pendant 10 secondes d'affilée gagne.",
        victoire: "Ton équipe a tenu ses graines : bravo, belle récolte !", defaite: "L'équipe en face a gardé plus de graines. À toi de les reprendre la prochaine fois !", duree: REG.graines.duree,
        init: recInit, maj: recolteMaj, surKO: recolteSurKO, fini: recolteFini, relais: false,   // Codeur 305 : en Récolte pas de relais, la même créature revient après son repos
      },
    },
    surEvenement: null,
    lancer, quitter,
    etat() { return M; },
    // pour les essais : un point de départ et des aides
    api: API,
    // Codeur 287 : les fonctions internes dont l'IA de arene-ia.js a besoin
    interne: { attaquer, lancerSuper, faireEsquive, ligneLibre, efficaciteArene, recolteMouvement, nomDe, ennemis, allies },
  };
  window.ARENE = ARENE;
  window.lancerArene = lancer;
  window.majArene = majArene;

  // ?arene=1 : on arrive directement dans l'arène (une partie d'essai est créée s'il n'y en a pas)
  if (/[?&]arene=1/.test(location.search)) {
    const attente = setInterval(() => {
      let pretJeu = false; try { pretJeu = !!pret && (etat === "depart" || etat === "pre"); } catch (e) { pretJeu = false; }
      if (!pretJeu) return;
      clearInterval(attente);
      try {
        if (!partie) {
          partie = completerPartie({ equipe: [nouvelleCreature("Tisonnet", 12), nouvelleCreature("Ondrel", 12), nouvelleCreature("Pousselin", 12)], paniers: 10 });
          const d = document.getElementById("depart"); if (d) d.classList.add("cache");
          if (typeof initHistoire === "function") initHistoire();
          commencer();
        } else if (etat === "depart") { const a = document.getElementById("accueil"); if (a) a.classList.add("cache"); if (typeof initHistoire === "function") initHistoire(); commencer(); }
        lancer({ origine: "monde" });
      } catch (e) { console.error(e); }
    }, 150);
  }
})();
