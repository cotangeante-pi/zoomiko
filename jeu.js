// Nouveau jeu : le grand monde en 3D, les créatures sauvages visibles, les villages, les combats au tour par tour, la capture.
// Les données (créatures, attaques) viennent de creatures.js ; les forces et faiblesses d'ELEMENTS.md sont recopiées ici.
// jeu.js est l'ASSEMBLAGE : il branche monde.js, decor.js, ambiance.js, sauvages.js, villages.js, carnet.js, sons.js,
// regles.js, activites.js (et histoire.js quand il existera). Les modules optionnels sont toujours protégés par typeof.
// Codeur 263 : les activités de nature et de sciences (72 fichiers : herbier, atelier, mare, météo...) sont CACHÉES : voir reglages-activites.js
// (ACTIVITES_VISIBLES = false : ces fichiers ne sont pas chargés, tous les appels ci-dessous sont déjà protégés par typeof ; true : comme avant).
"use strict";

// ---------- 1. Règles ----------

const FORT_CONTRE = {
  "Feu": ["Plante", "Métal"], "Eau": ["Feu", "Pierre"], "Plante": ["Eau", "Terre"],
  "Pierre": ["Glace", "Électrique"], "Terre": ["Feu", "Électrique"], "Air": ["Terre", "Métal"],
  "Électrique": ["Eau", "Air"], "Métal": ["Pierre", "Glace"], "Glace": ["Plante", "Air"],
};
const COULEUR = {
  "Feu": 0xe0603a, "Eau": 0x3a86d8, "Plante": 0x4fae46, "Pierre": 0x8d8a83, "Terre": 0xa0703f,
  "Air": 0xbfe3f2, "Électrique": 0xf2cf3a, "Métal": 0xa9b3bd, "Glace": 0xd8f1fb, "Neutre": 0xbbbbbb,
};
const FICHE = Object.fromEntries(CREATURES.map(c => [c.nom, c]));
const DEPARTS = ["Tisonnet", "Ondrel", "Pousselin"];

// les éléments d'une créature : un seul, ou deux pour les rares (champ « elements » de creatures.js)
function elementsDe(nom) { const f = FICHE[nom]; return f ? (f.elements || [f.element]) : []; }
// efficacité d'un élément d'attaque contre un élément, ou contre une liste (rares à deux éléments : on multiplie)
function efficacite(element, cible) {
  if (Array.isArray(cible)) return cible.reduce((m, e) => m * efficacite(element, e), 1);
  if (!FORT_CONTRE[element]) return 1;
  if (FORT_CONTRE[element].includes(cible)) return 2;
  if (FORT_CONTRE[cible] && FORT_CONTRE[cible].includes(element)) return 0.5;
  return 1;
}

function hex(c) { return "#" + c.toString(16).padStart(6, "0"); }
// petits symboles simples (en plus de la couleur) : goutte, flamme, feuille, éclair, flocon, caillou, tourbillon, montagne, écrou
const SYMBOLES_ELEMENT = {
  "Eau": '<path fill="currentColor" d="M8 1.5C8 1.5 3.5 7 3.5 10a4.5 4.5 0 0 0 9 0C12.5 7 8 1.5 8 1.5z"/>',
  "Feu": '<path fill="currentColor" d="M8 1C9 4 12.5 5.5 12.5 10a4.5 4.5 0 0 1-9 0C3.5 8 4.8 6.8 5.8 6 6 7.4 6.6 8 7.2 8 7.4 5.5 7 3 8 1z"/>',
  "Plante": '<path fill="currentColor" d="M2.5 13.5C2.5 6.5 6.5 3 13.5 2.5 13.5 9.5 10 13.5 2.5 13.5z"/>',
  "Électrique": '<path fill="currentColor" d="M9.5 1 3.5 9h4l-1 6 6-8h-4z"/>',
  "Glace": '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5"/>',
  "Pierre": '<path fill="currentColor" d="M2 12.5 3.8 6.5 8 3.8l4.6 2.2 1.4 6.5z"/>',
  "Air": '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M2 6h8.3a2.2 2.2 0 1 0-2.2-2.2M2 9.5h11a2.2 2.2 0 1 1-2.2 2.2M2 13h5"/>',
  "Terre": '<path fill="currentColor" d="M1.5 13 6 5l2.5 4 2-2.5 4 6.5z"/>',
  "Métal": '<path fill="currentColor" fill-rule="evenodd" d="M8 1.5l5.6 3.25v6.5L8 14.5l-5.6-3.25v-6.5zM8 5.6a2.4 2.4 0 1 0 .01 0z"/>',
  "Neutre": '<circle cx="8" cy="8" r="4.5" fill="currentColor"/>',
};
function symboleElement(element) {
  const d = SYMBOLES_ELEMENT[element];
  return d ? `<svg class="pastille-sym" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">${d}</svg>` : "";
}
// texte noir ou blanc, selon ce qui se lit le mieux sur la couleur de l'élément
function texteSurCouleur(c) {
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const L = 0.2126 * lin((c >> 16) & 255) + 0.7152 * lin((c >> 8) & 255) + 0.0722 * lin(c & 255);
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? "#000" : "#fff";
}
function pastille(element) {
  if (Array.isArray(element)) return element.map(pastille).join(" ");
  return `<span class="pastille" data-el="${element}" style="background:${hex(COULEUR[element])};color:${texteSurCouleur(COULEUR[element])}">${symboleElement(element)}${element}</span>`;
}

// une créature du joueur ou sauvage
function nouvelleCreature(nom, niv) {
  const c = { nom, niv, xp: 0, attaques: [] };
  c.attaques = attaquesConnues(nom, niv);
  c.pv = stats(c).pv;
  return c;
}
function attaquesConnues(nom, niv) {
  const f = FICHE[nom];
  let liste = f.attaques.filter(([n]) => n <= niv).map(([, a]) => a);
  const grande = liste.find(a => ATTAQUES[a].puissance === 90);
  if (grande) liste = liste.filter(a => !(elementsDe(nom).includes(ATTAQUES[a].element) && ATTAQUES[a].puissance === 40));
  return [...new Set(liste)].slice(-4);
}
function stats(c) {
  const b = FICHE[c.nom].stats, n = c.niv;
  return {
    pv: Math.floor(2 * b.pv * n / 100) + n + 10,
    attaque: Math.floor(2 * b.attaque * n / 100) + 5,
    defense: Math.floor(2 * b.defense * n / 100) + 5,
    vitesse: Math.floor(2 * b.vitesse * n / 100) + 5,
  };
}
// Codeur 247 : l'expérience demandée pour monter d'un niveau grandit avec le nombre de stades de la famille (x1,1 pour 3 stades, x1,2 pour 4) et x1,5 de plus pour un majestueux
// (facteurExperience, creatures.js) ; c = la créature (ou son nom) ; sans c : le tarif de base
function xpPourNiveau(niv, c) {
  const nom = c && (typeof c === "string" ? c : c.nom);
  return nom && typeof facteurExperience === "function" ? Math.round(12 * niv * facteurExperience(nom)) : 12 * niv;
}

// Codeur 315 : le conseil de combat (« À toi de jouer ! ») en haut de l'écran, sous la barre de l'adversaire, pour ne plus couvrir ma créature
(function () { const st = document.createElement("style"); st.textContent = "body.cb315 .cs-bulle{bottom:auto !important;top:96px;left:16px;transform:none;width:min(300px,calc(100% - 32px));padding:8px 12px;font-size:13px;opacity:.94}@media (max-width:520px) and (orientation:portrait){body.cb315 .cs-bulle{top:98px;width:calc(100% - 32px);padding:5px 10px;font-size:11.5px;line-height:1.3;opacity:.82;border-width:2px}body.cb315 .cs-bulle .cs-bt{margin-top:3px;gap:6px}body.cb315 .cs-bulle button{min-height:30px;padding:3px 14px;font-size:13px}body.cb315 .cs-bulle .cs-non{padding:4px 6px;min-height:30px;font-size:12px}}@media (max-height:520px) and (orientation:landscape){html body.cb315 .cs-bulle:not(.cs-pre){top:6px;left:50%;transform:translateX(-50%);width:calc(100% - 520px);min-width:300px;padding:4px 10px;font-size:11px;line-height:1.25;opacity:.9;border-width:2px;border-radius:12px}html body.cb315 .cs-bulle:not(.cs-pre) .cs-bt{margin-top:3px;gap:8px}html body.cb315 .cs-bulle:not(.cs-pre) button{min-height:28px;padding:2px 14px;font-size:12px}html body.cb315 .cs-bulle:not(.cs-pre) .cs-non{padding:2px 6px;min-height:28px;font-size:11px}}"; document.head.appendChild(st); })();
(function () { const st = document.createElement("style"); st.textContent = "@media (max-height:520px) and (orientation:landscape){html body #bas-combat{bottom:6px;width:min(780px,calc(100% - 24px))}html body #message{padding:3px 10px;min-height:0;font-size:13px;line-height:1.25;margin-bottom:4px;border-radius:9px}html body #actions{grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:5px}html body #actions button{padding:3px 8px;font-size:13px;line-height:1.15;border-radius:8px}html body #actions button small{font-size:10px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html body #autres{margin-top:5px;gap:5px}html body #autres button{padding:4px 6px;font-size:13px;border-radius:8px}html body #sac{margin-top:4px;gap:5px}html body #sac button{padding:3px 6px;font-size:12px}html body #equipe-combat{margin-bottom:4px;gap:5px}html body #equipe-combat button{padding:4px 8px;font-size:13px}html body #combat-hud .fiche:not(.duo){width:200px;padding:3px 10px;font-size:13px;line-height:1.3;border-radius:10px}html body #combat-hud #fiche-moi:not(.duo){top:6px;left:10px}html body #combat-hud #fiche-adv:not(.duo){top:6px;right:10px}html body #combat-hud .fiche:not(.duo) div{font-size:11px !important}html body #combat-hud .fiche:not(.duo) .barre,html body #combat-hud .fiche:not(.duo) [class*=barre]{height:7px}html body.cb315:has(.cs-bulle:not(.cs-pre)) #message{visibility:hidden}html body.cb315 .cs-bulle:not(.cs-pre){top:auto !important;bottom:calc(9px + var(--cb329, 90px)) !important;left:50%;transform:translateX(-50%);width:min(780px,calc(100% - 24px));min-width:0;box-sizing:border-box;display:flex;align-items:center;gap:10px}html body.cb315 .cs-bulle:not(.cs-pre)>div:first-child{flex:1 1 auto}html body.cb315 .cs-bulle:not(.cs-pre) .cs-bt{margin-top:0;flex:0 0 auto;flex-wrap:nowrap}html body.cb315 .cs-bulle:not(.cs-pre) .cs-non{max-width:120px;line-height:1.15;text-align:left}}"; document.head.appendChild(st); })();

// ---------- 2. Sauvegarde (seulement dans ce navigateur) ----------

const CLE = "nouveau-jeu-sauvegarde-1";
let abimee = false;   // Codeur 240 : une sauvegarde est gardée mais illisible (accueil.js : message doux)
window.sauvegardeAbimee = () => abimee;
let partie = null;
function sauver() {
  if (!partie) return;   // rien à écrire (écran de démarrage) : ne jamais enregistrer « null »
  if (window.importEnCours) return; // remplacement de la partie par un fichier en cours (sauvegarde-fichier.js)
  try { if (partie && typeof joueur !== "undefined" && joueur && !grotteActive && etat !== "depart") partie.pos = { x: +joueur.position.x.toFixed(2), z: +joueur.position.z.toFixed(2), cap: +cap.toFixed(2) }; } catch (e) { /* rien */ }
  // la partie passe en premier ; si le stockage est plein, AUCUNE photo n'est retirée toute seule :
  // generique.js (stockagePlein) propose au joueur d'enregistrer dans un fichier ou de choisir des photos à retirer
  try {
    localStorage.setItem(CLE, JSON.stringify(partie));
    if (saveAlerte) { saveAlerte = false; try { if (typeof stockageRetabli === "function") stockageRetabli(); } catch (e) { /* rien */ } }
    return;
  } catch (e) { /* stockage plein ou interdit */ }
  saveAlerte = true;
  try { if (typeof stockagePlein === "function") stockagePlein(); } catch (e) { /* rien */ }
}
let saveAlerte = false;
let dernierTic = performance.now();
setInterval(() => {
  const n = performance.now(), d = Math.min(8, (n - dernierTic) / 1000); dernierTic = n;
  if (pret && partie && etat !== "depart" && !document.hidden) partie.secondes = (partie.secondes || 0) + d;   // temps de jeu (affiché sur l'écran de démarrage)
  if (pret && partie && etat === "pre") sauver();
}, 4000);
window.addEventListener("beforeunload", () => { if (pret && partie && etat === "pre") sauver(); });

// partie.vues et partie.capturees : le carnet (carnet.js) les veut en objets {nom:true}, villages.js et activites.js
// en tableaux (includes, push, concat). On garde un objet, avec ces trois méthodes cachées ; si un autre fichier
// remet un tableau (« si ce n'est pas un tableau, je le remplace »), le contenu est fusionné et rien ne se perd.
function listeDeNoms(p, cle) {
  let objet = {};
  const cacher = (nom, f) => Object.defineProperty(objet, nom, { value: f, enumerable: false });
  cacher("includes", n => objet[n] === true);
  cacher("push", (...ns) => { for (const n of ns) objet[n] = true; return Object.keys(objet).length; });
  cacher("concat", (...autres) => Object.keys(objet).concat(...autres));
  cacher("forEach", f => Object.keys(objet).forEach(f));
  const ajouter = v => {
    if (Array.isArray(v)) v.forEach(n => { if (typeof n === "string") objet[n] = true; });
    else if (v && typeof v === "object") for (const n of Object.keys(v)) if (v[n] === true) objet[n] = true;
  };
  ajouter(p[cle]);
  Object.defineProperty(p, cle, { get: () => objet, set: ajouter, enumerable: true, configurable: true });
}
// complète une partie venant d'une ancienne sauvegarde : les champs qui manquent sont ajoutés
function completerPartie(p) {
  if (p.paniers == null) p.paniers = 10;
  if (p.pieces == null) p.pieces = 100;
  // Codeur 239 : une vieille sauvegarde abîmée (texte, NaN, négatif, 1e99) ne doit pas afficher n'importe quoi
  // Codeur 242 : un nombre négatif est aussi absurde qu'un texte : on remet la valeur de départ (pas 0 : l'enfant ne reste pas sans paniers)
  if (typeof p.paniers !== "number" || !isFinite(p.paniers) || p.paniers < 0) p.paniers = 10; p.paniers = Math.max(0, Math.min(99999, Math.floor(p.paniers)));
  if (typeof p.pieces !== "number" || !isFinite(p.pieces) || p.pieces < 0) p.pieces = 100; p.pieces = Math.max(0, Math.min(999999, Math.floor(p.pieces)));
  if (!p.objets || typeof p.objets !== "object") p.objets = {};
  if (!p.objetsTenus || typeof p.objetsTenus !== "object") p.objetsTenus = {};
  for (const k of ["panierBon", "panierTresBon", "soinPetit", "soinGrand", "fruit"]) if (p.objets[k] == null) p.objets[k] = 0;
  if (!Array.isArray(p.enclos)) p.enclos = [];
  if (!Array.isArray(p.insignes)) p.insignes = [];
  if (!p.missions || typeof p.missions !== "object") p.missions = {};
  if (p.mode !== "balade") p.mode = "aventure"; // les anciennes sauvegardes restent en Aventure
  if (!Array.isArray(p.panneauxLus)) p.panneauxLus = [];
  p.look = lookValide(p.look);   // anciennes sauvegardes : l'apparence d'avant (casquette rouge, tenue bleue)
  for (const c of p.equipe.concat(p.enclos)) {
    if (typeof c.niv !== "number" || !isFinite(c.niv)) c.niv = 1; c.niv = Math.max(1, Math.min(100, Math.floor(c.niv)));   // Codeur 242 : niveaux bornés (1 à 100) aussi pour un fichier importé
    if (typeof c.xp !== "number" || !isFinite(c.xp) || c.xp < 0) c.xp = 0;
    if (!Array.isArray(c.attaques) || !c.attaques.length) c.attaques = attaquesConnues(c.nom, c.niv);
    if (typeof c.pv !== "number" || !isFinite(c.pv) || c.pv < 0 || c.pv > stats(c).pv) c.pv = stats(c).pv;   // Codeur 242 : pv absurdes (-50, 1e99) = pleins
  }
  if (typeof MONDES !== "undefined") { try { MONDES.completer(p); } catch (e) { /* rien */ } }   // Codeur 384 : monde / mondes invalides retirés (= monde 1), rien n'est ajouté
  listeDeNoms(p, "vues"); listeDeNoms(p, "capturees");
  for (const c of p.equipe.concat(p.enclos)) { p.vues.push(c.nom); p.capturees.push(c.nom); }
  if (typeof initStats === "function") { try { initStats(p); } catch (e) { /* rien */ } }
  return p;
}
function charger() {
  abimee = false;
  try {
    const brut = localStorage.getItem(CLE);
    const p = JSON.parse(brut);
    if (p && typeof migrerNoms === "function") migrerNoms(p);   // Codeur 293 : anciens noms de créatures -> nouveaux (renommages.js)
    // Codeur 240 : une équipe abîmée est réparée (on ne garde que les créatures valides) pour que « Continuer » reste possible ; le stockage n'est jamais effacé ici
    if (p && Array.isArray(p.equipe)) {
      const bonnes = p.equipe.filter(c => c && typeof c === "object" && FICHE[c.nom]);
      for (const c of bonnes) { if (typeof c.niv !== "number" || !isFinite(c.niv) || c.niv < 1) c.niv = 1; if (typeof c.pv !== "number" || !isFinite(c.pv) || c.pv < 0) c.pv = null; }   // pv null : completerPartie remet les pv pleins
      if (bonnes.length) {
        p.equipe = bonnes;
        if (Array.isArray(p.enclos)) p.enclos = p.enclos.filter(c => c && typeof c === "object" && FICHE[c.nom]);
        return completerPartie(p);
      }
    }
    if (brut != null && brut !== "") abimee = true;   // quelque chose est gardé mais rien n'est lisible : l'accueil le dit doucement
  } catch (e) { try { abimee = localStorage.getItem(CLE) != null; } catch (e2) { /* rien */ } }
  return null;
}

// ---------- 3. La scène 3D ----------

const rendu = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
rendu.setPixelRatio(1); // un Mac de 2014 : pas de sur-résolution
rendu.setSize(window.innerWidth, window.innerHeight);
rendu.shadowMap.enabled = true;
document.body.prepend(rendu.domElement);

// perte du contexte WebGL (carte graphique saturée) : message clair puis rechargement propre (3 essais maximum)
function rechargerProprement(msg) {
  let n = 0;
  try { n = +sessionStorage.getItem("rechargesWebGL") || 0; } catch (e) { /* rien */ }
  const el = document.getElementById("chargement-texte"), cache = document.getElementById("chargement");
  if (n >= 3) {
    if (cache) cache.classList.remove("cache");
    if (el) el.textContent = "L'affichage 3D s'est arrêté plusieurs fois. Ferme les autres onglets puis recharge la page (F5).";
    return;
  }
  try { sessionStorage.setItem("rechargesWebGL", String(n + 1)); } catch (e) { /* rien */ }
  if (cache) cache.classList.remove("cache");
  if (el) el.textContent = msg + " Rechargement…";
  setTimeout(() => location.reload(), 1200);
}
rendu.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); rechargerProprement("L'affichage 3D a été interrompu."); }, false);
rendu.domElement.addEventListener("webglcontextrestored", () => rechargerProprement("L'affichage 3D est revenu."), false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd3f0);
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 450);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  rendu.setSize(window.innerWidth, window.innerHeight);
});

function mat(couleur) { return new THREE.MeshLambertMaterial({ color: couleur }); }
function maille(geo, couleur) {
  const m = new THREE.Mesh(geo, mat(couleur));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------- 4. Le monde (construit au chargement, voir construireTout) ----------

let monde = null, ambiance = null;
const CHARGEMENT = { total: 0, etapes: {} };   // temps de construction mesuré (ms)
let GRILLE = { taille: 16, cases: new Map() };

function cleCase(i, j) { return (i + 64) * 256 + (j + 64); }
function construireGrille(obstacles) {
  const g = GRILLE.taille, cases = new Map();
  for (const o of obstacles) {
    const R = Math.max(o.r, o.cam || 0);
    const i0 = Math.floor((o.x - R) / g), i1 = Math.floor((o.x + R) / g), j0 = Math.floor((o.z - R) / g), j1 = Math.floor((o.z + R) / g);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = cleCase(i, j);
      let l = cases.get(k);
      if (!l) cases.set(k, l = []);
      l.push(o);
    }
  }
  GRILLE.cases = cases;
}
function reconstruireGrille() { if (monde) construireGrille(monde.obstacles); }   // appelé par villages.js quand un village lointain est bâti
function obstaclesAutour(x0, z0, x1, z1) {
  const g = GRILLE.taille, res = [];
  const i0 = Math.floor(Math.min(x0, x1) / g), i1 = Math.floor(Math.max(x0, x1) / g);
  const j0 = Math.floor(Math.min(z0, z1) / g), j1 = Math.floor(Math.max(z0, z1) / g);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const l = GRILLE.cases.get(cleCase(i, j));
    if (l) for (const o of l) res.push(o);
  }
  return res;
}
function sol(x, z) {
  if (grotteActive && typeof hauteurGrotte === "function") return hauteurGrotte(x, z);
  return monde ? monde.hauteurSol(x, z) : 0;
}

function pause(ms) { return new Promise(r => setTimeout(r, ms)); }
function imageSuivante() { return new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); }
function etapeChargement(texte, p) {
  if (typeof afficherChargement === "function") { try { afficherChargement(texte, p); } catch (e) { /* rien */ } }
  else { const e = document.getElementById("chargement-texte"); if (e) e.textContent = texte; }
  return imageSuivante();
}

async function construireTout() {
  const t0 = performance.now();
  let t = t0;
  const fin = nom => { const n = performance.now(); CHARGEMENT.etapes[nom] = Math.round(n - t); t = n; };

  await etapeChargement("le relief et les zones…", 0.02);
  // Codeur 384 (mondes.js) : monde 2 ou 3 -> construireMondeProfil(scene, profil) s'il existe ; sinon (monde 1, ou essai sans profil) : comme avant
  const profilMonde = (typeof MONDES !== "undefined" && typeof construireMondeProfil === "function") ? MONDES.profilActif() : null;
  monde = profilMonde ? construireMondeProfil(scene, profilMonde) : construireMonde(scene);
  monde.majTerrain(0, 0, true);
  if (typeof initGrottes === "function") { try { initGrottes(scene, monde); } catch (e) { console.error(e); } }
  fin("monde");

  await etapeChargement("le ciel et la lumière…", 0.25);
  ambiance = construireAmbiance(scene, camera, rendu, monde);
  // une texture d'ombre plus petite : bien plus léger pour un vieux Mac
  scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.shadow.mapSize.set(1024, 1024); lumiereOmbre = o; } });
  fin("ambiance");

  await etapeChargement("le village de départ…", 0.4);
  construireVillages(scene, monde);
  if (typeof initTour === "function") { try { initTour(scene, monde); } catch (e) { console.error(e); } }
  fin("villages");

  if (typeof construireDecor === "function") {
    await etapeChargement("les arbres et les décors…", 0.55);
    construireDecor(scene, monde);
    fin("decor");
  }

  if (typeof initSaisons === "function") {
    await etapeChargement("les saisons…", 0.8);
    try { const api = initSaisons(scene, monde, ambiance); if (api) api.surMessage = txt => messageTemporaire(txt, 4000); } catch (e) { console.error(e); }
    fin("saisons");
  }

  await etapeChargement("les créatures sauvages…", 0.88);
  const niv = typeof niveauQualite === "function" ? niveauQualite() : "haute";
  initSauvages(scene, monde, { ambiance, maximum: Math.round(40 * (typeof densiteQualite === "function" ? densiteQualite() : 0.7) / 0.7), distanceAffichage: niv === "basse" ? 45 : niv === "moyenne" ? 60 : 70 });
  fin("sauvages");

  construireGrille(monde.obstacles);
  if (typeof appliquerQualite === "function") { try { appliquerQualite(rendu, camera, scene); } catch (e) { console.error(e); } }
  await etapeChargement("on prépare l'affichage…", 0.96);
  // les programmes de dessin sont compilés ici (pas pendant le jeu) ; si ça échoue on continue sans précompilation
  // (sous SwiftShader, le contexte WebGL est parfois perdu pendant cette étape : artefact du rendu logiciel, pas de la carte graphique ; on ne compile alors rien)
  try { if (!rendu.getContext().isContextLost()) rendu.compile(scene, camera); } catch (e) { console.warn("précompilation impossible, on continue :", e && e.message); }
  fin("grille");
  CHARGEMENT.total = Math.round(performance.now() - t0);
  window.TEMPS_CHARGEMENT = CHARGEMENT;
}
let lumiereOmbre = null, pret = false;
function histoire(ev, d) { if (typeof majHistoire === "function") { try { majHistoire(ev, d); } catch (e) { console.error(e); } } }

// ---------- 5. Le joueur ----------

function fabriquerPersonnage(couleurCorps, couleurCasquette) {   // personnages du décor (habitants, panneaux) : visage compris, pas de balancement
  return creerPersonnage({ peau: 0xf2c9a0, coiffure: "aucun", cheveux: 0x5a3820, coiffe: "casquette", coiffeCouleur: couleurCasquette, tenue: couleurCorps });
}
const joueur = new THREE.Group();   // le personnage du joueur : habillé selon partie.look (personnage.js)
appliquerLook(joueur, LOOK_DEFAUT);
scene.add(joueur);
let compagnon = null; // la première créature de l'équipe suit le joueur

function optsModele(c) {
  const o = {};
  if (c && c.rare) o.couleurRare = true;
  if (c && c.accessoire) o.accessoire = c.accessoire;
  return o;
}
function monturePossible() { return !!(partie && typeof peutPorter === "function" && partie.equipe.some(x => x.pv > 0 && peutPorter(x))); }
function majCompagnon() {
  if (compagnon) retirerLibere(compagnon.objet);
  compagnon = null;
  const monte = typeof modeActuel === "function" && modeActuel() === "monture" && monturePossible();
  const c = partie && (monte ? partie.equipe.find(x => x.pv > 0 && peutPorter(x)) : partie.equipe.find(x => x.pv > 0));
  if (!c) return;
  const o = modele(c.nom, optsModele(c));
  o.scale.multiplyScalar(0.8);
  o.position.copy(joueur.position).add(new THREE.Vector3(1.5, 0, -1.5));
  scene.add(o);
  compagnon = { nom: c.nom, objet: o };
}

// ---------- 6. Commandes ----------

const touches = {};
let premierePersonne = false;
let cap = 0;            // direction où regarde le joueur (0 = vers +z), la caméra tourne avec lui
let inclinaison = 0.1;  // on regarde un peu plus haut ou plus bas (glisser la souris de haut en bas)
function basculerVue() {
  premierePersonne = !premierePersonne;
  joueur.visible = !premierePersonne;
}
function son() { return typeof SONS !== "undefined" ? SONS : null; }
function sonEffet(nom) { const s = son(); if (s) { try { s.effet(nom); } catch (e) { /* pas de son */ } } }
let sonActive = false;
function activerSon() {
  if (sonActive) return;
  const s = son(); if (!s) return;
  try { s.activer(); sonActive = true; musiqueCourante = null; } catch (e) { /* pas de son */ }
}
window.addEventListener("pointerdown", activerSon);
window.addEventListener("keydown", e => {
  activerSon();
  const k = e.key.toLowerCase();
  touches[k] = true;
  const act = TOUCHES.action(k);   // l'action liée à cette touche (touches.js : le joueur peut les choisir dans Réglages)
  const etatDebut = etat;
  if (etat === "carte" && act === "carte" && typeof fermerCarte === "function") fermerCarte();
  if (etat === "pre" && etatDebut === "pre" && !e.repeat) {
    if (act === "agir") agir();
    else if (act === "vue") basculerVue();
    else if (act === "carnet" && typeof ouvrirCarnet === "function") ouvrirCarnet();
    else if (act === "journal" && typeof ouvrirJournal === "function") ouvrirJournal();
    else if (act === "album" && grotteActive && typeof lampe !== "undefined") messageTemporaire(lampe.basculer() ? "Lampe allumée." : "Lampe éteinte.");
    else if (act === "album" && typeof ouvrirAlbum === "function") ouvrirAlbum();
    else if (act === "photo") photo();
    else if (act === "objectifs" && typeof ouvrirObjectifs === "function") ouvrirObjectifs();
    else if (act === "carte" && typeof ouvrirCarte === "function") ouvrirCarte();
    else if (act === "son") { const s = son(); if (s) s.couper(); }
    else if (act === "vehicule") changerDeMode();
  }
  if (k.startsWith("arrow") || k === " ") { if (etat === "pre") e.preventDefault(); }
});
window.addEventListener("keyup", e => { touches[e.key.toLowerCase()] = false; });
window.addEventListener("blur", () => { for (const k in touches) touches[k] = false; });
// glisser la souris (clic maintenu) pour tourner la vue
let glisse = false;
window.addEventListener("mousedown", e => { if (e.target === rendu.domElement) glisse = true; });
window.addEventListener("mouseup", () => { glisse = false; });
window.addEventListener("mousemove", e => {
  if (!glisse || etat !== "pre") return;
  const sens = typeof sensibiliteSouris === "function" ? sensibiliteSouris() : 1, axe = typeof axeY === "function" ? axeY() : 1;
  cap -= e.movementX * 0.006 * sens;
  inclinaison = Math.max(-0.35, Math.min(0.7, inclinaison + e.movementY * 0.004 * sens * axe));
});

function commande() {
  if (typeof viseurFige === "function" && viseurFige()) return { avance: 0, tourne: 0, court: false };   // photo souvenir : on ne bouge pas
  let avance = 0, tourne = 0;
  if (TOUCHES.tenue("avancer", touches)) avance += 1;
  if (TOUCHES.tenue("reculer", touches)) avance -= 1;
  if (TOUCHES.tenue("gauche", touches)) tourne += 1;
  if (TOUCHES.tenue("droite", touches)) tourne -= 1;
  if (typeof commandesTactiles === "function") {
    const t = commandesTactiles();
    if (t) {
      avance = Math.max(-1, Math.min(1, avance + (t.avancer || 0))); tourne = Math.max(-1, Math.min(1, tourne + (t.tourner || 0)));
      cap += t.regarderX || 0;
      inclinaison = Math.max(-0.35, Math.min(0.7, inclinaison + (t.regarderY || 0)));
    }
  }
  let court = TOUCHES.tenue("courir", touches);
  if (typeof commandesManette === "function") {   // manette.js : ne fait rien tant qu'aucune manette n'est branchée
    const m = commandesManette();
    if (m) {
      avance = Math.max(-1, Math.min(1, avance + m.avancer)); tourne = Math.max(-1, Math.min(1, tourne + m.tourner));
      cap += m.regarderX; inclinaison = Math.max(-0.35, Math.min(0.7, inclinaison + m.regarderY));
      if (m.court) court = true;
    }
  }
  return { avance, tourne, court };
}

// ---------- 7. L'interface ----------

const $ = id => document.getElementById(id);
function barre(pv, max) {
  const p = Math.max(0, pv / max);
  return `<div class="barre"><div class="${p < 0.25 ? "bas" : p < 0.5 ? "moyen" : ""}" style="width:${p * 100}%"></div></div>`;
}
function majEquipe() {
  $("equipe").innerHTML = partie.equipe.map(c => {
    const s = stats(c);
    return `<div class="membre"><b>${typeof nomAffiche === "function" ? nomAffiche(c) : c.nom}</b> niv. ${c.niv} ${pastille(elementsDe(c.nom))}
      <div style="font-size:12px">PV ${Math.max(0, c.pv)} / ${s.pv}${c.trophees > 0 ? ` · Trophées ${Math.floor(c.trophees)}` : ""}</div>${barre(c.pv, s.pv)}</div>`;
  }).join("") + `<div class="membre" style="min-width:0;font-size:13px">Pièces : <b>${partie.pieces}</b> · Paniers : <b>${partie.paniers}</b>${enBalade() ? '<div id="tag-balade" style="color:#2f7a2b;font-weight:700">Balade tranquille</div>' : ""}</div>`;
}
function aide(texte) { $("aide").textContent = TOUCHES.texte(texte); }
// les touches affichées sont celles que le joueur a choisies (touches.js)
function aideComplete() {
  const T = id => TOUCHES.k(id);
  return [
    `${TOUCHES.deplacement()} ${TOUCHES.fleches() ? "ou les flèches " : ""}: avancer, tourner à gauche, reculer, tourner à droite (ou glisser la souris)`, `${T("courir")} : courir${ACTIVITES_VISIBLES ? ` · ${T("accroupi")} : s'accroupir pour observer en douceur` : ""} · ${T("vue")} : vue 1re/3e personne`,
    `${T("agir")} : agir (parler, affronter une créature visible, boutique…)`, `${T("carnet")} : carnet · ${T("carte")} : carte · ${T("objectifs")} : objectifs · ${T("journal")} : journal · ${T("album")} : album · ${T("photo")} : photo (garder appuyé : viseur avec zoom et grille)`,
    `${T("vehicule")} : vélo/barque/monture · ${T("son")} : couper le son`, ...(ACTIVITES_VISIBLES ? [`${T("boussole")} : boussole et carte au trésor · ${T("ciel")} : regarder le ciel`] : []), "Échap : menu · H : aide · Réglages, « Touches » : changer les touches", `Les créatures sauvages se promènent : approche-toi d'une et appuie sur ${T("agir")}.`];
}
const petitEcran = () => window.innerWidth <= 560 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
const aideCourte = () => `${TOUCHES.deplacement()} : bouger · ${TOUCHES.k("agir")} : agir · H : toutes les touches`;
// sur téléphone la barre reste vide (le bouton « ? » ouvre l'aide) pour ne rien cacher
const aidePre = () => petitEcran() ? "" : aideCourte();
window.addEventListener("touches-changees", () => { if (typeof etat === "undefined" || etat === "pre" || etat === "menu") aide(aidePre()); });
function basculerAide(force) {
  const f = $("aide-plein");
  const ouvrir = force === undefined ? f.classList.contains("cache") : force;
  if (ouvrir && etat !== "pre") return;
  if (ouvrir) { f.innerHTML = `<div class="boite"><h1>Les touches</h1><ul>${aideComplete().map(t => `<li>${enBalade() ? t.replace("affronter une créature visible", "observer une créature visible").replace(/Les créatures sauvages se promènent : approche-toi d'une et appuie sur (.+)\./, (m, ke) => `Les créatures se promènent tranquillement : approche-toi doucement, ${ke} pour observer, ${TOUCHES.k("photo")} pour photographier.`) : t}</li>`).join("")}</ul>${typeof ouvrirAideIllustree === "function" ? '<button type="button" id="aide-pages" style="margin-right:8px">Comment jouer (pages illustrées)</button>' : ""}<button type="button" id="aide-ferme">Fermer</button></div>`; $("aide-ferme").addEventListener("click", () => basculerAide(false)); if ($("aide-pages")) $("aide-pages").addEventListener("click", () => { basculerAide(false); ouvrirAideIllustree(); }); }
  f.classList.toggle("cache", !ouvrir);
}
$("aide-btn").addEventListener("click", () => basculerAide());
$("aide-plein").addEventListener("click", e => { if (e.target.id === "aide-plein") basculerAide(false); });
window.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("aide-plein").classList.contains("cache")) { e.stopImmediatePropagation(); e.preventDefault(); basculerAide(false); }
  else if ((e.key === "h" || e.key === "H" || e.key === "?") && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { if (etat === "pre" || !$("aide-plein").classList.contains("cache")) basculerAide(); }
}, true);
let messageAide = null;
function messageTemporaire(texte, ms = 2500) {
  aide(texte);
  clearTimeout(messageAide);
  // Codeur 240 : si une fenêtre / un combat est ouvert quand le délai finit, on réessaie chaque seconde (avant, le message restait affiché pour toujours)
  const fin = () => { if (etat === "pre") aide(aidePre()); else messageAide = setTimeout(fin, 1000); };
  messageAide = setTimeout(fin, ms * (typeof vitesseTexteFacteur === "function" ? vitesseTexteFacteur() : 1));
}

function soignerEquipe() {
  for (const c of partie.equipe) c.pv = stats(c).pv;
  if (typeof gagnerAmitie === "function") for (const c of partie.equipe) gagnerAmitie(c, "soin");
  sauver(); majEquipe(); majCompagnon();
  sonEffet("soin");
  messageTemporaire("Ton équipe est en pleine forme !");
}

let modeChoisi = "aventure", lookChoisi = Object.assign({}, LOOK_DEFAUT);   // hors de ecranDepart : l'écran peut être rouvert (Retour puis Nouvelle partie)
function majImagePerso() { const im = $("perso-image"), u = im && portraitPersonnage(lookChoisi, 128); if (im) { if (u) { im.src = u; im.style.display = ""; } else im.style.display = "none"; } }
function ecranDepart() {
  modeChoisi = "aventure"; lookChoisi = Object.assign({}, LOOK_DEFAUT);
  for (const x of document.querySelectorAll(".mode-choix")) x.classList.toggle("on", x.dataset.mode === "aventure");
  $("depart").classList.remove("cache");
  if (typeof accueilRetour === "function" && !$("depart-retour")) {   // retour à l'écran de démarrage sans rien perdre
    const r = document.createElement("button"); r.type = "button"; r.id = "depart-retour"; r.textContent = "← Retour";
    r.style.cssText = "font:inherit;font-size:16px;padding:8px 14px;border:none;border-radius:10px;background:#f4f6f1;cursor:pointer;margin-bottom:10px;box-shadow:0 1px 4px rgba(0,0,0,.25)";
    r.addEventListener("click", () => accueilRetour());
    $("depart").firstElementChild.insertBefore(r, $("depart").firstElementChild.firstChild);
  }
  if ($("depart-retour")) $("depart-retour").style.display = typeof accueilRetour === "function" && /[?&]direct=1/.test(location.search) ? "none" : "";
  if (!$("choix-mode")) {
    const m = document.createElement("div"); m.id = "choix-mode"; m.className = "choix";
    m.innerHTML = `<button type="button" class="mode-choix on" data-mode="aventure"><b style="font-size:18px">Aventure</b><div style="margin-top:4px">Des combats amicaux, des captures et des défis.</div></button>
      <button type="button" class="mode-choix" data-mode="balade"><b style="font-size:18px">Balade tranquille</b><div style="margin-top:4px">Pas de combat : on observe, on photographie, on cueille et on aide les habitants.</div></button>`;
    // Codeur 291 (Poki, 30 premières secondes) : mode de jeu et personnage sont déjà choisis par défaut (Aventure, personnage de départ) et rangés dans un bloc
    // replié « Changer le mode ou le personnage » ; les trois créatures sont visibles tout de suite et un seul clic sur l'une d'elles lance la partie. Rien n'est retiré.
    const opt = document.createElement("details"); opt.id = "depart-options"; opt.style.cssText = "margin-top:10px";
    const sm = document.createElement("summary"); sm.style.cssText = "cursor:pointer;font-weight:600;padding:6px 0"; sm.textContent = "Changer le mode de jeu ou mon personnage (facultatif)";
    opt.appendChild(sm); opt.appendChild(m);
    $("choix-depart").parentNode.insertBefore(opt, $("choix-depart"));
    const titre = document.createElement("div"); titre.style.cssText = "margin-top:12px;font-weight:700"; titre.textContent = "Comment veux-tu jouer ? (tu pourras changer plus tard dans le menu, Réglages)";
    m.parentNode.insertBefore(titre, m);
    for (const b of m.querySelectorAll(".mode-choix")) b.addEventListener("click", () => {
      modeChoisi = b.dataset.mode;
      for (const x of m.querySelectorAll(".mode-choix")) x.classList.toggle("on", x === b);
    });
    // « Ton personnage » : entre le mode de jeu et la première créature
    const tp = document.createElement("div"); tp.id = "choix-perso"; tp.style.cssText = "margin-top:14px";
    tp.innerHTML = `<div style="font-weight:700">Ton personnage</div><div style="display:flex;gap:12px;align-items:center;margin-top:6px;flex-wrap:wrap"><img id="perso-image" alt="Ton personnage" width="64" height="80" style="border-radius:10px;background:#e9f3d8"><button type="button" id="perso-btn" class="pj-carte" style="flex:1 1 220px"><b style="font-size:18px">Choisir mon personnage</b><div style="margin-top:4px">Peau, coiffure, cheveux, casquette, tenue… Tu pourras changer plus tard dans le menu.</div></button></div>`;
    opt.appendChild(tp);
    $("perso-btn").addEventListener("click", () => ouvrirEcranPersonnage({ titre: "Ton personnage", look: lookChoisi, valider: "C'est moi !", retour: "Retour", surValide: l => { lookChoisi = l; majImagePerso(); } }));
    const t2 = document.createElement("div"); t2.style.cssText = "margin-top:14px;font-weight:700"; t2.textContent = "Ta première créature : touche-en une pour jouer tout de suite !";
    $("choix-depart").parentNode.insertBefore(t2, $("choix-depart"));
  }
  majImagePerso();
  $("choix-depart").innerHTML = DEPARTS.map(n => {
    const f = FICHE[n];
    return `<button class="carte-choix" data-nom="${n}"><b style="font-size:18px">${n}</b> ${pastille(f.element)}
      <div style="margin-top:6px">${f.apparence}</div><div style="opacity:.7;margin-top:4px">style : ${f.style}</div></button>`;
  }).join("");
  for (const b of document.querySelectorAll(".carte-choix")) {
    b.addEventListener("click", () => {
      activerSon();
      try { const ancienne = localStorage.getItem(CLE); if (ancienne) localStorage.setItem("nouveau-jeu-sauvegarde-avant-nouvelle", ancienne); } catch (e) { /* rien */ }   // copie de secours de la partie remplacée
      const dep = nouvelleCreature(b.dataset.nom, 5);
      // Codeur 315 : une attaque de plus au départ (la suivante de sa fiche, apprise plus tard) : 3 choix dès le premier combat au lieu de 2
      try {
        if (dep.attaques.length < 3) { const suite = FICHE[dep.nom].attaques.find(([n, a]) => n > 5 && !dep.attaques.includes(a)); if (suite) dep.attaques.push(suite[1]); }
      } catch (e) { /* un petit plus : jamais une erreur */ }
      partie = completerPartie({ equipe: [dep], paniers: 10 });
      partie.depart = b.dataset.nom;
      partie.mode = modeChoisi;
      partie.look = lookValide(lookChoisi);
      partie.conseilsDebut = true; // nouvelle partie : les conseils de début (conseils.js) sont permis
      noterCapturee(b.dataset.nom);
      if (typeof initHistoire === "function") initHistoire();
      histoire("depart", b.dataset.nom);
      sauver();
      $("depart").classList.add("cache");
      commencer();
    });
  }
  try { const premiere = document.querySelector("#choix-depart .carte-choix"); if (premiere && !(typeof accueilEtat === "function" && /[?&]direct=1/.test(location.search))) premiere.focus(); } catch (e) { /* rien */ }   // Codeur 291 : Entrée lance la partie avec la première créature
}

// ---------- 8. Les invitations « Appuie sur E » ----------

let invite = null, delaiInvite = 0;
const panneaux = [];       // fermier, panneaux des activités (placés près du départ)
let egarees = [];          // créatures égarées du fermier [{id, nom, x, y, z, objet}]
let vieuxEtat = "chargement";

function creatureDuSauvage(s) {
  const c = nouvelleCreature(s.nom, s.niv);
  if (s.rare && !s.rare2) c.rare = true;   // la couleur rare ne concerne pas les rares à deux éléments (déjà ★ dorées)
  return c;
}
function bordDEau(x, z) {
  for (let a = 0; a < 6.3; a += 0.9) if (monde.dansLEau(x + Math.cos(a) * 3.2, z + Math.sin(a) * 3.2)) return true;
  return false;
}
function passage(r) {
  if (!r) return;
  if (r.ramasse) {
    sonEffet("piece"); messageTemporaire(r.texte || `Tu as trouvé : ${r.ramasse.nom} !`, 4000);
    if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as trouvé : ${r.ramasse.nom}.`);
    if (typeof evenementMission === "function") evenementMission("objet");
    sauver(); return;
  }
  if (typeof r.x !== "number") return;
  grotteActive = r.dansGrotte || null;
  joueur.position.set(r.x, r.y, r.z);
  cap = r.yaw || 0; inclinaison = 0.1; cameraPrete = false;
  if (grotteActive) cacherDehors(); else montrerDehors();
  if (compagnon) compagnon.objet.position.set(r.x, r.y, r.z);
  zoneCourante = null; musiqueCourante = null; delaiMusique = 0;
  if (grotteActive) {
    $("info").textContent = grotteActive; $("info").classList.remove("cache");
    messageTemporaire("Tu es dans " + grotteActive + ". " + TOUCHES.k("album") + " : lampe. " + TOUCHES.k("agir") + " près de l'entrée : sortir.", 6000);
    const s = son(); if (s && sonActive) { musiqueCourante = "mine"; try { s.musique("mine"); s.ambiance("vent"); } catch (e) { /* rien */ } }
  } else messageTemporaire("Tu retrouves le grand air.");
  sonEffet("menu");
}
// dans une grotte : tout le monde du dehors est caché (moins de choses à dessiner), seul le niveau de la grotte reste
let grotteActive = null, cacheDehors = [];
function cacherDehors() {
  montrerDehors();
  const gardes = new Set([joueur, arene]);
  if (compagnon) gardes.add(compagnon.objet);
  if (typeof G_ETAT !== "undefined") for (const g of G_ETAT.grottes) if (g.groupe) gardes.add(g.groupe);
  for (const o of scene.children.slice()) {
    if (!o.visible || gardes.has(o) || o.isLight || o.name === "sauvages") continue;
    if (typeof G_ETAT !== "undefined" && (o === G_ETAT.lampe || o === G_ETAT.lampe.target)) continue;
    o.visible = false; cacheDehors.push(o);
  }
}
function montrerDehors() { for (const o of cacheDehors) o.visible = true; cacheDehors = []; }
// Codeur 315 : une créature sauvage plus proche que le panneau / l'action de village (grand défi, boutique...) passe avant :
// sinon, la toute première rencontre (créature amenée près du village) ouvrait le grand défi au lieu du combat.
function chercherInvite() {
  const a = chercherInviteBase();
  if (grotteActive || !joueur) return a;
  const p = joueur.position, s = sauvageProche(p);
  if (!s || (a && a.sauvage)) return a;
  const ds = Math.hypot(p.x - s.x, p.z - s.z);
  let autre = 1e9;
  if (a) {
    for (const pn of panneaux) if (pn.texte === a.texte) autre = Math.min(autre, Math.hypot(p.x - pn.x, p.z - pn.z));
    if (typeof actionsVillages === "function") for (const q of actionsVillages()) if (q.texte === a.texte) autre = Math.min(autre, Math.hypot(p.x - q.x, p.z - q.z));
    if (autre >= 1e9) {
      if (/^Regarder dans le nid/.test(a.texte) && ds <= 4) autre = 1e9 - 1e6;   // Codeur 321 : à 4 m ou moins, la créature passe avant le nid
      else return a;
    }
    // (une invite d'un autre genre (potager, pêche...) : on ne touche à rien)
    if (ds > autre + 3) return a;   // 3 m de faveur pour la créature : le grand défi est large (4,2 m), la créature ne l'est pas
  }
  return enBalade() ? inviteObserver(s) : { texte: `Appuie sur E pour affronter ${s.nom} (niv. ${s.niv})${s.rare ? " ★ rare" : ""}`, faire: () => lancerCombatSauvage(creatureDuSauvage(s), s), sauvage: s };
}
function chercherInviteBase() {
  const p = joueur.position;
  if (typeof entreeProche === "function") {
    const a = entreeProche(p);
    if (a) return { texte: a.texte, faire: () => passage(a.faire()) };
  }
  if (grotteActive) {
    const s = sauvageProche(p);
    if (s && enBalade()) return inviteObserver(s);
    return s ? { texte: `Appuie sur E pour affronter ${s.nom} (niv. ${s.niv})`, faire: () => lancerCombatSauvage(creatureDuSauvage(s), s), sauvage: s } : null;
  }
  if (typeof tourProche === "function") {
    const a = tourProche(p);
    if (a && enBalade()) return { texte: "Appuie sur E pour regarder la grande tour", faire: () => messageTemporaire("La tour se repose pendant la balade. Elle est belle d'ici !", 4500) };
    if (a) return a;
  }
  // un panneau d'achat (barque, vélo) tout proche passe avant les habitants du port : on le choisit à coup sûr
  const pp = panneauProche(p, true);
  if (pp) return { texte: pp.texte, faire: pp.faire };
  if (typeof colossauxFinProche === "function") {   // Codeur 398 : gardiens et Colossium (colossaux-fin.js)
    const a = colossauxFinProche(p);
    if (a) return a;
  }
  if (typeof gardiensProche === "function") {
    const a = gardiensProche(p);
    if (a) return a;
  }
  if (typeof feucampProche === "function") {   // feucamp.js : feu de camp du soir au village du pré
    const a = feucampProche(p);
    if (a) return a;
  }
  if (typeof actionProche === "function") {
    const a = actionProche(p);
    if (a) return a;
  }
  if (typeof objetProche === "function") {
    const a = objetProche(p);
    if (a) return a;
  }
  if (typeof mareProche === "function") {   // N17-2 : tout près du bord de la mare du refuge, l'épuisette passe avant la fiche de la mare et ses visiteurs
    const a = mareProche(p, 1.7);
    if (a) return a;
  }
  if (typeof refugeProche === "function") {   // refuge.js : le jardin refuge
    const a = refugeProche(p);
    if (a) return a;
  }
  if (typeof pepiniereProche === "function") {   // pepiniere.js : graines, table aux pots, tonneau
    const a = pepiniereProche(p);
    if (a) return a;
  }
  if (typeof potagerProche === "function") {   // potager.js : les 4 carrés de potager
    const a = potagerProche(p);
    if (a) return a;
  }
  if (typeof compostProche === "function") {   // compost.js : bac à compost, tas de feuilles, poubelle de tri
    const a = compostProche(p);
    if (a) return a;
  }
  if (typeof fermeProche === "function") {   // ferme.js : soins des animaux de la ferme
    const a = fermeProche(p);
    if (a) return a;
  }
  if (typeof abeillesProche === "function") {   // abeilles.js : pollinisateurs, panneau, rucher
    const a = abeillesProche(p);
    if (a) return a;
  }
  if (typeof meteoProche === "function") {   // meteo.js : station météo (relevé, Alix)
    const a = meteoProche(p);
    if (a) return a;
  }
  if (typeof energieProche === "function") {   // energie.js : moulin, éolienne, Morgan
    const a = energieProche(p);
    if (a) return a;
  }
  if (typeof atelierProche === "function") {   // atelier.js : atelier de réparation, Charlie
    const a = atelierProche(p);
    if (a) return a;
  }
  if (typeof comptageProche === "function") {   // comptage.js : comptage des oiseaux de l'hiver
    const a = comptageProche(p);
    if (a) return a;
  }
  if (typeof cadranProche === "function") {   // cadran.js : le cadran solaire du village
    const a = cadranProche(p);
    if (a) return a;
  }
  if (typeof flotteProche === "function") {   // flotte.js : Flotte ou coule ? (berge du ruisseau, à 6 m du pont)
    const a = flotteProche(p);
    if (a) return a;
  }
  if (typeof pontProche === "function") {   // pont.js : les ponts du ruisseau
    const a = pontProche(p);
    if (a) return a;
  }
  if (typeof biblioProche === "function") {   // biblio.js : la petite bibliothèque
    const a = biblioProche(p);
    if (a) return a;
  }
  if (typeof arbreProche === "function") {   // arbre.js : le grand chêne du village
    const a = arbreProche(p);
    if (a) return a;
  }
  if (typeof solProche === "function") {   // sol.js : planche et pierre plate près du compost
    const a = solProche(p);
    if (a) return a;
  }
  if (typeof mareProche === "function") {   // mare.js : bord de l'étang ou de la mare du refuge (épuisette et bac)
    const a = mareProche(p);
    if (a) return a;
  }
  if (typeof empreintesProche === "function") {   // empreintes.js : « Qui est passé par là ? » (pistes d'animaux près de l'étang)
    const a = empreintesProche(p);
    if (a) return a;
  }
  if (typeof chaineProche === "function") {   // chaine.js : Qui mange qui à la mare ? (à 6 m de la mare ; plus près, l'épuisette passe avant)
    const a = chaineProche(p);
    if (a) return a;
  }
  if (typeof nocturneProche === "function") {   // nocturne.js : balade du soir (panneau, Noa, bornes)
    const a = nocturneProche(p);
    if (a) return a;
  }
  if (typeof fetesProche === "function") {   // fetes.js : panneau et table des fêtes du village du pré
    const a = fetesProche(p);
    if (a) return a;
  }
  if (typeof mareeProche === "function") {   // maree.js : panneau des marées au port, flaques de l'estran, laisse de mer
    const a = mareeProche(p);
    if (a) return a;
  }
  if (typeof cycleProche === "function") {   // cycle.js : métamorphoses (grenouille, papillon, libellule)
    const a = cycleProche(p);
    if (a) return a;
  }
  if (typeof herbierProche === "function") {
    const a = herbierProche(p);
    if (a) return a;
  }
  if (typeof orientationProche === "function") {
    const a = orientationProche(p);
    if (a) return a;
  }
  if (typeof tracesProche === "function") {
    const a = tracesProche(p);
    if (a) return a;
  }
  if (typeof egareeProche === "function") {
    const a = egareeProche(p);
    if (a) return { texte: a.texte, faire: () => { const id = a.faire(); retirerEgaree(id); majEquipe(); } };
  }
  if (typeof cerfvolantProche === "function") {   // cerfvolant.js : sortir ou ranger le cerf-volant (coin dégagé de la prairie)
    const a = cerfvolantProche(p);
    if (a) return a;
  }
  if (typeof pluvioProche === "function") {   // pluvio.js : poser, lire et vider le pluviomètre du jardin
    const a = pluvioProche(p);
    if (a) return a;
  }
  if (typeof graineProche === "function") {   // graines.js : ramasser une graine voyageuse (été, automne)
    const a = graineProche(p);
    if (a) return a;
  }
  if (typeof bourgeonsProche === "function") {   // bourgeons.js : regarder les bourgeons d'un arbre à la loupe (hiver seulement)
    const a = bourgeonsProche(p);
    if (a) return a;
  }
  if (typeof ombreArbreProche === "function") {   // ombre-arbre.js : mesurer un arbre avec son ombre (jour de soleil, Soleil assez haut)
    const a = ombreArbreProche(p);
    if (a) return a;
  }
  if (typeof caillouxProche === "function") {   // cailloux.js : regarder une vraie roche à la loupe (galet, granite, calcaire, ardoise, grès)
    const a = caillouxProche(p);
    if (a) return a;
  }
  if (typeof herbesProche === "function") {   // herbes.js : le coin des herbes qui sentent bon (près du potager)
    const a = herbesProche(p);
    if (a) return a;
  }
  if (typeof ricochetsProche === "function") {   // ricochets.js : lancer des galets sur l'étang (coin loin du ponton)
    const a = ricochetsProche(p);
    if (a) return a;
  }
  const pn = panneauProche(p, false);
  if (pn) return { texte: pn.texte, faire: pn.faire };
  const pnat = typeof panneauNatureProche === "function" ? panneauNatureProche(p) : null;
  if (pnat) return pnat;
  const s = sauvageProche(p);
  if (s && enBalade()) return inviteObserver(s);
  if (s) {
    return {
      texte: `Appuie sur E pour affronter ${s.nom} (niv. ${s.niv})${s.rare ? " ★ rare" : ""}`,
      faire: () => lancerCombatSauvage(creatureDuSauvage(s), s),
      sauvage: s,
    };
  }
  const fr = typeof ouvrirCueillette === "function" && typeof arbresFruitiers === "function" ? arbreFruitierProche(p) : -1;
  if (fr >= 0) {
    const reste = (cueilli[fr] || 0) - performance.now();
    if (reste > 0) return { texte: `Cet arbre est déjà cueilli (encore ${Math.ceil(reste / 1000)} s)`, faire: () => {} };
    return { texte: "Appuie sur E pour cueillir", faire: () => { cueilli[fr] = performance.now() + 90000; ouvrirCueillette(); } };
  }
  if (Math.hypot(p.x - monde.maison.x, p.z - monde.maison.z) < 6 && (typeof equipeBlessee !== "function" || equipeBlessee())) return { texte: "Appuie sur E pour soigner ton équipe à la maison", faire: soignerEquipe };
  if (typeof ouvrirPeche === "function" && bordDEau(p.x, p.z)) {
    const lieu = monde.zoneA(p.x, p.z) === "plage" ? "plage" : "etang";
    return { texte: "Appuie sur E pour pêcher", faire: () => ouvrirPeche(lieu) };
  }
  if (typeof arcEnCielProche === "function") {   // arcenciel.js : regarder l'arc-en-ciel (seulement quand il est là)
    const a = arcEnCielProche(p);
    if (a) return a;
  }
  if (typeof luneProche === "function") {   // lune.js : regarder la Lune le soir et la noter dans le cahier
    const a = luneProche(p);
    if (a) return a;
  }
  if (typeof ecouteProche === "function") {   // ecoute.js : la minute d'écoute (endroits calmes, priorité la plus basse)
    const e = ecouteProche(p);
    if (e) return e;
  }
  return null;
}
function inviteObserver(s) {
  return { texte: `Appuie sur E pour observer ${s.nom}${s.rare ? " ★ rare" : ""} · ${TOUCHES.k("photo")} : photographier`, faire: () => observerSauvage(s), sauvage: s };
}
function panneauProche(p, prioritaires) {
  let m = null, md = 1e9;
  for (const pn of panneaux) {
    if (prioritaires && !pn.prioritaire) continue;
    const d = Math.hypot(p.x - pn.x, p.z - pn.z);
    if (d < (prioritaires ? 3.4 : 3.2) && d < md) { md = d; m = pn; }
  }
  return m;
}
const cueilli = {}; // arbre fruitier -> heure où on pourra le recueillir de nouveau
function arbreFruitierProche(p) {
  const l = arbresFruitiers();
  for (let i = 0; i < l.length; i++) { const a = l[i], dx = p.x - a.x, dz = p.z - a.z, r = a.r + 2.6; if (dx * dx + dz * dz < r * r) return i; }
  return -1;
}
// coins de l'écran : la mini-carte et le bouton « ? » ne s'affichent que dans le monde (jamais en combat ni sous une fenêtre)
function majCoins() {
  const vis = etat === "pre", b = $("aide-btn");
  const d = vis ? "block" : "none";
  if (b.style.display !== d) b.style.display = d;
  try { if (typeof x_mini !== "undefined" && x_mini && x_mini.style.display !== d) x_mini.style.display = d; } catch (e) { /* rien */ }
}
function majInvite(dt) {
  delaiInvite -= dt;
  if (delaiInvite > 0) return;
  delaiInvite = 0.12;
  invite = etat === "pre" ? chercherInvite() : null;
  const e = $("invite");
  if (invite) { e.textContent = TOUCHES.texte(invite.texte); e.classList.remove("cache"); }
  else e.classList.add("cache");
}
function agir() {
  if (etat !== "pre") return;
  const a = chercherInvite();
  if (a) { sonEffet("menu"); a.faire(); }
}
function changerDeMode() {
  if (typeof changerMode !== "function") return;
  const ordre = ["marche", "velo", "barque", "monture"], i = ordre.indexOf(modeActuel());
  let sansEau = false;
  for (let k = 1; k <= 4; k++) {
    const m = ordre[(i + k) % 4];
    if (m === "barque" && partie.vehicules && partie.vehicules.barque && !casePermiseProche("barque", joueur.position.x, joueur.position.z)) { sansEau = true; continue; }   // pas d'eau à moins de 90 m : la barque resterait sur l'herbe
    const c = m === "monture" ? partie.equipe.find(x => x.pv > 0 && peutPorter(x)) : undefined;
    if (changerMode(m, c)) { if (m === "marche" && i === 0 && !sansEau) { messageTemporaire("Tu n'as pas encore de vélo ni de barque."); return; }   // rien n'a changé : on le dit doucement
      messageTemporaire(m === "marche" && sansEau ? "Tu marches. La barque a besoin d'eau : va près d'un étang ou de la rivière." : { marche: "Tu marches.", velo: "Tu roules à vélo (chemins et villages).", barque: "Tu navigues en barque (eau seulement).", monture: "Tu montes sur ta créature !" }[m]); return; }
  }
  if (sansEau) messageTemporaire("La barque a besoin d'eau : va près d'un étang ou de la rivière.");
}
function photo() {
  if (typeof prendrePhoto !== "function") return;
  const s = sauvageProche(joueur.position);
  if (!s && typeof refugePhoto === "function" && refugePhoto()) return;   // refuge.js : un visiteur du jardin refuge
  if (!s) { messageTemporaire("Approche-toi d'une créature pour la prendre en photo (P)."); return; }
  const r = prendrePhoto(s.nom, !!s.rare);
  if (typeof demanderPhoto === "function") demanderPhoto({ nom: s.nom, element: FICHE[s.nom] ? FICHE[s.nom].element : null, lieu: typeof lieuActuel === "function" ? lieuActuel() : "", info: typeof analyserPhoto === "function" ? analyserPhoto(s) : null });
  if (typeof evenementMission === "function") evenementMission("photo", { nom: s.nom });
  if (typeof noterVue === "function") noterVue(s.nom);
  return r;
}

// panneaux et fermier près du départ : un petit coin d'activités au village du pré
function emplacementLibre(x0, z0) {
  for (let k = 0; k < 60; k++) {
    const a = k * 2.4, d = 4 + k * 0.6;
    const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d;
    if (monde.dansLEau(x, z)) continue;
    if (obstaclesAutour(x - 3, z - 3, x + 3, z + 3).some(o => Math.hypot(x - o.x, z - o.z) < o.r + 2.5)) continue;
    if (panneaux.some(p => Math.hypot(x - p.x, z - p.z) < 5)) continue;
    return { x, z };
  }
  return { x: x0, z: z0 };
}
// Codeur 437 (E16) : l'étiquette garde son texte d'origine (français) ; à l'événement « langue » on redessine le MÊME canvas
// et la même texture (needsUpdate) : aucune texture n'est recréée, donc aucune fuite.
const etiquettesTexte = [];
function dessinerEtiquette(c, texte) {
  const g = c.getContext("2d");
  g.clearRect(0, 0, 320, 64);
  g.fillStyle = "rgba(255,248,225,.95)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#7a5232"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2a18"; g.textAlign = "center"; g.textBaseline = "middle";
  let taille = 28; g.font = "bold " + taille + "px sans-serif";
  while (g.measureText(texte).width > 300 && taille > 12) { taille -= 2; g.font = "bold " + taille + "px sans-serif"; }
  g.fillText(texte, 160, 33);
}
function etiquetteTexte(texte) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  dessinerEtiquette(c, tr(texte));
  const tex = new THREE.CanvasTexture(c);
  etiquettesTexte.push({ tex, c, source: texte });
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, fog: false }));
  spr.scale.set(3.2, 0.64, 1);
  return spr;
}
window.addEventListener("langue", function () {
  for (const p of etiquettesTexte) { try { dessinerEtiquette(p.c, tr(p.source)); p.tex.needsUpdate = true; } catch (e) { /* rien */ } }
});
window.panneauxEtiquettesEssais = () => etiquettesTexte.map(p => p.c);   // pour les essais
function poserPanneau(titre, texteInvite, faire, personnage, ou, prioritaire) {
  const pos = emplacementLibre(ou ? ou.x : monde.depart.x + 14, ou ? ou.z : monde.depart.z + 8);
  const g = personnage ? fabriquerPersonnage(0x8a6a2a, 0xe0c060) : new THREE.Group();
  if (!personnage) {
    const poteau = maille(new THREE.CylinderGeometry(0.1, 0.12, 1.8, 6), 0x7a5232); poteau.position.y = 0.9; g.add(poteau);
    const planche = maille(new THREE.BoxGeometry(1.5, 0.7, 0.1), 0xd8b070); planche.position.y = 1.8; g.add(planche);
  }
  const et = etiquetteTexte(titre); et.position.y = personnage ? 2.7 : 2.6; g.add(et);
  g.position.set(pos.x, sol(pos.x, pos.z), pos.z);
  g.rotation.y = Math.atan2(monde.depart.x - pos.x, monde.depart.z - pos.z);
  scene.add(g);
  (window.PANNEAUX_FLOTTANTS || (window.PANNEAUX_FLOTTANTS = [])).push(g);   // Codeur 460 : cachés pendant l'introduction (intro.js)
  panneaux.push({ x: pos.x, z: pos.z, texte: texteInvite, faire, prioritaire: !!prioritaire });
  monde.ajouterObstacles([{ x: pos.x, z: pos.z, r: 0.6 }]);
}
function poserCoinActivites() {
  if (typeof ouvrirFermier === "function") poserPanneau("Le fermier", "Appuie sur E pour parler au fermier", () => ouvrirFermier(), true);
  if (typeof ouvrirCourse === "function") poserPanneau("Course de créatures", "Appuie sur E pour la course de créatures", () => ouvrirCourse());
  if (typeof ouvrirConcours === "function") poserPanneau("Concours de beauté", "Appuie sur E pour le concours de beauté", () => ouvrirConcours());
  if (typeof ouvrirAlbum === "function") poserPanneau("Photographe", "Appuie sur E pour voir l'album du photographe", () => ouvrirAlbum());
  if (typeof ouvrirJournal === "function") poserPanneau("Journal du village", "Appuie sur E pour lire le journal du village", () => ouvrirJournal());
  if (typeof donnerVehicule === "function") {
    const acheter = (v, prix, nom) => () => {
      if (possedeVehicule(v)) { messageTemporaire(`Tu as déjà ${nom}. Touche B pour changer de mode.`); return; }
      if (partie.pieces < prix) { messageTemporaire(`${nom} coûte ${prix} pièces : il t'en manque.`); sonEffet("erreur"); return; }
      partie.pieces -= prix; donnerVehicule(v); sonEffet("piece"); majEquipe(); sauver();
    };
    poserPanneau("Vélos (30 pièces)", "Appuie sur E pour acheter un vélo (30 pièces)", acheter("velo", 30, "un vélo"), false, null, true);
    const port = (monde.villages || []).find(v => /port/.test(v.nom));
    if (port) poserPanneau("Barques (50 pièces)", "Appuie sur E pour acheter une barque (50 pièces)", acheter("barque", 50, "une barque"), false, port, true);
  }
  if (typeof ouvrirCueillette === "function") poserPanneau("Cueillette", "Appuie sur E pour cueillir des fruits", () => ouvrirCueillette());
}
function retirerEgaree(id) {
  const e = egarees.find(x => x.id === id);
  if (e) { retirerLibere(e.objet); egarees = egarees.filter(x => x !== e); }
}
function rafraichirEgarees() {
  if (typeof placerEgarees !== "function") return;
  for (const e of egarees) retirerLibere(e.objet);
  egarees = [];
  let liste = [];
  try { liste = placerEgarees(monde) || []; } catch (e) { liste = []; }
  for (const e of liste) {
    const o = modele(e.nom);
    o.position.set(e.x, e.y != null ? e.y : sol(e.x, e.z), e.z);
    scene.add(o);
    egarees.push({ id: e.id, nom: e.nom, objet: o });
  }
}

// ---------- 9. La musique et les sons du monde ----------

const MUSIQUE_ZONE = {
  "pré": "pre", "forêt": "foret", "étang et rivière": "eau", "plage": "plage", "rochers et montagne": "montagne", "dunes": "dunes",
  "champs de terre": "champs", "neige": "neige", "terre volcanique": "volcan", "hauts plateaux": "orages", "falaises du vent": "falaises", "vieille mine": "mine",
};
const AMBIANCE_ZONE = {
  "plage": "vagues+oiseaux", "étang et rivière": "riviere+oiseaux", "pré": "oiseaux", "forêt": "oiseaux", "rochers et montagne": "vent",
  "falaises du vent": "vent", "neige": "vent", "dunes": "vent", "terre volcanique": "feu", "hauts plateaux": "vent", "champs de terre": "oiseaux", "vieille mine": "vent",
};
let musiqueCourante = null, delaiMusique = 0, delaiInfo = 0, zoneCourante = null;
function dansUnVillage(x, z) {
  return (monde.villages || []).find(v => Math.hypot(x - v.x, z - v.z) < v.rayon) || null;
}
function majZoneEtMusique(dt) {
  if (!partie || etat === "depart") return;   // écran de démarrage : pas encore de partie (N7-1)
  // Codeur 240 : l'étiquette lieu / heure / météo se met à jour 4 fois par seconde (avant : une fois par seconde avec la musique)
  delaiInfo -= dt;
  if (delaiInfo <= 0) {
    delaiInfo = 0.25;
    try {
      const q = joueur.position, vi = dansUnVillage(q.x, q.z); let me = "beau"; try { me = ambiance.meteoActuelle(); } catch (e) { /* rien */ }
      const h = `${vi ? vi.nom + " · " : ""}${monde.zoneA(q.x, q.z)}<br>${heureTexte()} · ${meteoTexte(me)}`;
      if ($("info").innerHTML !== h) $("info").innerHTML = h;
    } catch (e) { /* rien */ }
  }
  delaiMusique -= dt;
  if (delaiMusique > 0) return;
  delaiMusique = 1;
  const p = joueur.position;
  const zone = monde.zoneA(p.x, p.z);
  const village = dansUnVillage(p.x, p.z);
  if (zone !== zoneCourante) {
    zoneCourante = zone;
    const i = monde.zones.findIndex(z => z.nom === zone);
    if (i >= 0 && typeof initStats === "function" && typeof ZONES !== "undefined" && ZONES[i]) {
      const s = initStats(partie);
      if (!s.zonesVisitees.includes(ZONES[i])) { s.zonesVisitees.push(ZONES[i]); sauver(); }
    }
    if (i >= 0 && typeof ZONES !== "undefined" && ZONES[i]) histoire("zone", ZONES[i]);
  }
  let meteo = "beau";
  try { meteo = ambiance.meteoActuelle(); } catch (e) { /* rien */ }
  const nuit = ambiance.estNuit();
  $("info").innerHTML = `${village ? village.nom + " · " : ""}${zone}<br>${heureTexte()} · ${meteoTexte(meteo)}`;
  $("info").classList.remove("cache");
  const s = son(); if (!s || !sonActive) return;
  const voulue = village ? "village" : nuit ? "nuit" : (MUSIQUE_ZONE[zone] || "pre");
  if (voulue !== musiqueCourante) { musiqueCourante = voulue; try { s.musique(voulue); } catch (e) { /* rien */ } }
  let amb = (AMBIANCE_ZONE[zone] || "oiseaux");
  if (nuit) amb = amb.replace("oiseaux", "grillons");
  if (meteo === "pluie" || meteo === "orage") amb = "pluie";
  try { s.ambiance(amb); } catch (e) { /* rien */ }
}
function heureTexte() { const h = ambiance.heure, hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return `${String(hh).padStart(2, "0")}h${String(mm).padStart(2, "0")}`; }
function meteoTexte(m) { return { beau: "beau temps", pluie: "pluie", neige: "neige", orage: "orage", vent: "vent" }[m] || m; }

// ---------- 10. Le combat ----------

// l'arène : un disque d'herbe, posé en l'air au-dessus du lieu de la rencontre (loin des arbres et des pentes)
const arene = new THREE.Group();
let aDisque, aSocleBas, aDessous; const aSocles = [], aBuissons = [];
{
  const disque = aDisque = maille(new THREE.CircleGeometry(9, 32), 0x8fcf6a); disque.rotation.x = -Math.PI / 2; arene.add(disque);
  const socleBas = aSocleBas = maille(new THREE.CylinderGeometry(9, 5, 3, 32, 1, true), 0x7a5a38); socleBas.position.y = -1.5; arene.add(socleBas);
  const dessous = aDessous = maille(new THREE.ConeGeometry(5, 3, 24), 0x6a4c30); dessous.rotation.x = Math.PI; dessous.position.y = -4.5; arene.add(dessous);
  for (const [x, z] of [[-3.5, 1.5], [3.5, -1.5]]) {
    const socle = maille(new THREE.CylinderGeometry(1.6, 1.8, 0.2, 24), 0xb8d98f); aSocles.push(socle); socle.position.set(x, 0.1, z); arene.add(socle);
  }
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const b = maille(new THREE.SphereGeometry(1 + (i % 3) * 0.3, 8, 6), 0x3e8e3a);
    b.position.set(Math.cos(a) * 10, 0.6, Math.sin(a) * 10 - 2); arene.add(b); aBuissons.push(b);
  }
}
arene.visible = false;
scene.add(arene);

let etat = "chargement"; // chargement, depart, pre, combat (et village, carnet, activite : fenêtres des autres fichiers)
let combat = null;

// si le combat se termine pendant une attente, on interrompt proprement la suite (AVORTE est avalé par protege)
const AVORTE = { avorte: true };
function verifCombat(cb) { if (!combat || combat !== cb || combat.fini) throw AVORTE; }
// Vitesse des textes : la durée dépend du réglage (lent / normal / rapide) ; Espace, Entrée ou un toucher passent au message suivant tout de suite.
const direAttente = new Set();
function passerDire() { if (!direAttente.size) return false; try { VOIX.arreter(); } catch (e) { /* rien */ } const l = [...direAttente]; direAttente.clear(); l.forEach(f => f()); return true; }
function attendreDire(ms) {
  const k = typeof vitesseTexteFacteur === "function" ? vitesseTexteFacteur() : 1;
  return new Promise(r => {
    const fin = () => { clearTimeout(t); direAttente.delete(fin); r(); };
    const t = setTimeout(fin, ms * k); direAttente.add(fin);
  });
}
window.addEventListener("keydown", e => {
  if (etat === "combat" && direAttente.size && (e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); passerDire(); }
}, true);
window.addEventListener("pointerdown", e => {
  if (etat === "combat" && direAttente.size && !(e.target && e.target.closest && e.target.closest("button"))) passerDire();
}, true);
function coupeLectureCombat() { try { VOIX.arreterOrigine("combat"); } catch (e) { /* rien */ } }
async function dire(texte, ms = 1100, voix = false) { const cb = combat; $("message").textContent = texte; coupeLectureCombat(); if (voix) { try { VOIX.lire(texte, { origine: "combat" }); } catch (e) { /* rien */ } } await attendreDire(ms); if (cb) verifCombat(cb); }
// retire un objet de la scène ET libère les géométries qui ne sont pas partagées (modeles.js garde les autres en cache) : sinon la mémoire vidéo monte
function retirerLibere(o) {
  if (!o) return;
  scene.remove(o);
  o.traverse(x => { if (x.geometry && !x.geometry.userData.partage && x.geometry.dispose) x.geometry.dispose(); });
}

function protege(f) { return async function (...a) { try { return await f.apply(this, a); } catch (e) { if (e !== AVORTE) throw e; } }; }

const POS_COMBAT = { moi: new THREE.Vector3(-3.5, 0.2, 1.5), adv: new THREE.Vector3(3.5, 0.2, -1.5),
  // 2 contre 2 : mes deux créatures à gauche, les deux adverses à droite (centres cM et cA : là où l'on regarde)
  m0: new THREE.Vector3(-4, 0.2, 2.8), m1: new THREE.Vector3(-4.6, 0.2, -1.6),
  a0: new THREE.Vector3(4.4, 0.2, 1.8), a1: new THREE.Vector3(4, 0.2, -2.6),
  cM: new THREE.Vector3(-4.3, 0.2, 0.6), cA: new THREE.Vector3(4.2, 0.2, -0.4) };
const COTE_OPPOSE = { moi: "adv", adv: "moi", m0: "cA", m1: "cA", a0: "cM", a1: "cM" };
function placerCombattant(c, cote) {
  const o = modele(c.nom, optsModele(c));
  o.userData.fusionNon = true;   // Codeur 327 : un modèle de combat vit quelques secondes puis est retiré : monde-fusion.js ne doit jamais le fusionner (ses doubles fantômes restaient et s'empilaient)
  const p = POS_COMBAT[cote];
  const cr = Math.cos(arene.rotation.y), sr = Math.sin(arene.rotation.y); // l'arène est tournée : les places aussi
  const rx = v => v.x * cr + v.z * sr, rz = v => -v.x * sr + v.z * cr;
  o.position.set(arene.position.x + rx(p), arene.position.y + p.y, arene.position.z + rz(p));
  const boite = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  o.userData.h = boite.y; o.userData.w = boite.x; o.userData.pr = boite.z;   // Codeur 324 : largeur et profondeur (avant lookAt : le modèle est de face) pour choisir l'angle de la caméra de combat
  const plafondH = c.nom === "Colossium" ? 13 : 8;   // Codeur 307 : Colossium (62 m) garde un plafond propre, 13 m : clairement plus grand que Titanor (8 m), les autres géants restent à 8 m
  if (o.userData.h > plafondH) { const k = plafondH / o.userData.h; o.scale.multiplyScalar(k); o.userData.h = plafondH; o.userData.w *= k; o.userData.pr *= k; }   // Codeur 267 : un géant (Colossium, 15 m) est ramené à 8 m : il tient à côté de l'adversaire ; la caméra recule déjà avec la hauteur
  const a = POS_COMBAT[COTE_OPPOSE[cote]];
  o.lookAt(arene.position.x + rx(a), o.position.y, arene.position.z + rz(a));
  scene.add(o);
  return o;
}
// couleurs de l'arène selon le lieu : [sol, petits décors, socles, dessous]
const ARENE_LIEU = {
  "pré": [0x8fcf6a, 0x3e8e3a, 0xb8d98f, 0x7a5a38], "forêt": [0x5a9a44, 0x2d6a2e, 0x8cbf6c, 0x6a4c30],
  "étang et rivière": [0x74b058, 0x4aa0d8, 0xa6d4e8, 0x6a4c30], "plage": [0xe6d49a, 0xc9b070, 0xf2e6b8, 0xb89a60],
  "rochers et montagne": [0x8d9a7a, 0x77787a, 0xb0b4a4, 0x6a6a6a], "dunes": [0xe3c27a, 0xc99f55, 0xf0d9a0, 0xb8944c],
  "champs de terre": [0x7a5636, 0x6b8f2a, 0xa07a50, 0x5e4228], "neige": [0xf0f5f8, 0xdfe9f0, 0xffffff, 0xc4d0d8],
  "terre volcanique": [0x4a3b36, 0x2b211e, 0x6d3f2c, 0x2e2420], "hauts plateaux": [0xbcb25c, 0x8f8a45, 0xd2cc7c, 0x7a6a40],
  "falaises du vent": [0x9bb26a, 0x7d8f66, 0xc0d09a, 0x6a6a5a], "vieille mine": [0x7d776c, 0x57524a, 0xa09a8c, 0x4a463e],
  "grotte": [0x4a4a52, 0x33333a, 0x62626c, 0x2a2a30] };
function habillerArene() {
  let zone = "pré";
  try { zone = grotteActive ? "grotte" : monde.zoneA(joueur.position.x, joueur.position.z); } catch (e) { /* rien */ }
  const c = ARENE_LIEU[zone] || ARENE_LIEU["pré"];
  const sol = new THREE.Color(c[0]), deco = new THREE.Color(c[1]), socle = new THREE.Color(c[2]), bas = new THREE.Color(c[3]);
  let saison = "printemps"; try { saison = saisonActuelle(); } catch (e) { /* rien */ }
  if (zone !== "grotte" && zone !== "terre volcanique" && zone !== "neige") {
    if (saison === "hiver") { sol.set(0xf0f5f8); deco.set(0xe4eef4); socle.set(0xffffff); bas.lerp(new THREE.Color(0xdde6ec), 0.7); }
    else if (saison === "automne") {
      if (["pré", "forêt", "étang et rivière", "falaises du vent", "hauts plateaux"].includes(zone)) { sol.lerp(new THREE.Color(0xc8a040), 0.4); socle.lerp(new THREE.Color(0xd9a050), 0.4); }
      if (zone !== "plage" && zone !== "dunes" && zone !== "vieille mine" && zone !== "rochers et montagne") deco.set(0xd9822b);
    }
  }
  aDisque.material.color.copy(sol); aSocleBas.material.color.copy(bas); aDessous.material.color.copy(bas).multiplyScalar(0.85);
  for (const o of aSocles) o.material.color.copy(socle);
  for (const o of aBuissons) o.material.color.copy(deco);
}
function placerArene() {
  habillerArene();
  const p = joueur.position;
  let haut = -1e9;
  for (let a = 0; a < 6.3; a += 1.05) for (const d of [0, 10, 22]) haut = Math.max(haut, sol(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d));
  arene.position.set(p.x, Math.max(haut, sol(p.x, p.z)) + 15, p.z);
  arene.rotation.y = cap;
  for (const bu of aBuissons) bu.visible = true;
  arene.visible = true;
}

function meteoDeCombat() {
  let m = "beau";
  try { m = ambiance.meteoActuelle(); } catch (e) { /* rien */ }
  if (m === "beau") return ambiance && ambiance.estNuit() ? null : "soleil";
  return m;
}

// options : { mode: "sauvage" | "dresseur", equipe: [créatures adverses], sauvage: objet de sauvages.js, dresseur, surFin }
function demarrerCombat(opt) {
  if (enBalade()) { messageTemporaire("Pas de combat en balade : observe et photographie !", 4000); return false; }
  const moi = partie.equipe.find(c => c.pv > 0);
  if (!moi) { messageTemporaire("Ton équipe est épuisée : va te soigner (E près de la maison)."); return false; }
  etat = "combat";
  if (typeof approcheCacher === "function") approcheCacher();   // approche.js
  document.getElementById("invite").classList.add("cache");
  combatCameraPrete = false; cbZoom = 1; cbMes = 0;
  $("autres").classList.remove("cache"); $("btn-changer").classList.remove("cache");
  const equipeAdv = opt.equipe.slice();
  const adv = equipeAdv.shift();
  combat = { mode: opt.mode, adv, reste: equipeAdv, moi, sauvage: opt.sauvage || null, dresseur: opt.dresseur || null, surFin: opt.surFin || null,
    niveaux: { moi: zeroNiveaux(), adv: zeroNiveaux() }, objets: {}, act: { moi: "repos", adv: "repos" }, t0: { moi: 0, adv: 0 }, occupe: true, fini: false, meteo: meteoDeCombat() };
  placerArene();
  fonduDoux();
  combat.objets.adv = placerCombattant(adv, "adv");
  combat.objets.moi = placerCombattant(moi, "moi");
  if (compagnon) compagnon.objet.visible = false;
  joueur.visible = false;
  $("combat-hud").classList.remove("cache");
  $("aide").classList.add("cache");
  $("equipe").classList.add("cache");
  $("info").classList.add("cache");
  const dresseur = opt.mode === "dresseur";
  $("btn-panier").classList.toggle("cache", dresseur);
  $("btn-fuir").classList.toggle("cache", dresseur);
  noterVue(adv.nom); histoire("vue", adv.nom);
  if (typeof compter === "function") { /* les stats sont comptées à la fin */ }
  const s = son(); if (s && sonActive) { musiqueCourante = dresseur ? "defi" : "combat"; try { s.musique(musiqueCourante); } catch (e) { /* rien */ } }
  majFiches(); majActions();
  protege(async () => {
    try { const s2 = son(); if (s2 && sonActive) { s2.cri(adv.nom); s2.cri(combat.moi.nom, { delai: 0.7 }); } } catch (e) { /* rien */ }
    if (dresseur) {
      await dire(`${combat.dresseur.nom} veut se battre !`, 1300, true);
      if (combat.dresseur.phrase) await dire(`« ${combat.dresseur.phrase} »`, 1700);
      await dire(`${combat.dresseur.nom} envoie ${adv.nom} !`, 1000);
    } else {
      await dire(`${adv.nom} sauvage te regarde. Le combat commence !`, 1500, true);
    }
    await dire(`Vas-y, ${moi.nom} !`, 900);
    combat.occupe = false; majActions(); coupeLectureCombat(); $("message").textContent = `Que doit faire ${combat.moi.nom} ?`;
  })();
  return true;
}

// un combat contre une créature sauvage (déjà créée par nouvelleCreature) ; sauvage = son objet dans le monde (retiré à la fin)
// le copain d'un duo sauvage : si possible une autre espèce du même stade et du même habitat, sinon la même espèce
function copainDuo(nom) {
  try {
    const tete = x => String((FICHES[x] && FICHES[x].habitat) || "").split(",")[0].trim();
    const f = FICHE[nom], h = tete(nom);
    const autres = h ? CREATURES.filter(c => !c.monde && c.nom !== nom && !c.rare2 && c.rang !== "majestueux" && c.rang !== "supergiga" && c.stade === f.stade && FICHES[c.nom] && tete(c.nom) === h) : [];
    if (autres.length) return autres[Math.floor(Math.random() * autres.length)].nom;
    const memeEl = CREATURES.filter(c => !c.monde && c.nom !== nom && !c.rare2 && c.rang !== "majestueux" && c.rang !== "supergiga" && c.stade === f.stade && c.element === elementsDe(nom)[0]);   // sinon : un autre animal du même élément (jamais deux fois la même rare)
    if (memeEl.length) return memeEl[Math.floor(Math.random() * memeEl.length)].nom;
  } catch (e) { /* tant pis : même espèce */ }
  return nom;
}
function lancerCombatSauvage(creature, sauvage, surFin) {
  if (enBalade()) { if (sauvage && sauvage.objet) observerSauvage(sauvage); else messageTemporaire("Pas de combat en balade : tu observes, puis elle repart.", 4500); return false; }
  if (etat !== "pre") return false;
  if (typeof creature === "string") creature = nouvelleCreature(creature, 5);
  if (typeof estSupergiga === "function" && estSupergiga(creature.nom) && partie) partie.supergigaVu = true;   // Codeur 255 : la rencontre unique du Colossal est consommée dès que le combat commence
  // rare : une deuxième créature sauvage se joint au combat (2 contre 2), seulement si j'ai deux créatures en forme
  if (sauvage && sauvage.objet && !grotteActive && !(typeof estMajestueux === "function" && (estMajestueux(creature.nom) || estSupergiga(creature.nom))) && Math.random() < 0.05 && partie.equipe.filter(c => c.pv > 0).length >= 2) {
    const copain = nouvelleCreature(copainDuo(creature.nom), Math.max(2, creature.niv - 1));
    return demarrerCombatDuo({ mode: "sauvage", equipe: [creature, copain], sauvage, surFin });
  }
  return demarrerCombat({ mode: "sauvage", equipe: [creature], sauvage: sauvage && sauvage.objet ? sauvage : null, surFin });
}
// un combat contre une personne : dresseur = { nom, phrase, equipe: [créatures], recompense, insigne } ; surFin(gagne) appelé une fois
function lancerCombatDresseur(dresseur, surFin) {
  if (enBalade()) { messageTemporaire(phraseGentille(dresseur && dresseur.nom || "Quelqu'un"), 5000); return false; }
  if (!dresseur || !dresseur.equipe || !dresseur.equipe.length) { if (surFin) surFin(true); return false; }
  if (etat !== "pre") { setTimeout(() => lancerCombatDresseur(dresseur, surFin), 100); return true; }
  for (const c of dresseur.equipe) if (c.pv == null) c.pv = stats(c).pv;
  if (!partie.equipe.some(c => c.pv > 0)) {
    messageTemporaire("Ton équipe est épuisée : va te soigner avant de défier quelqu'un.");
    if (surFin) surFin(false);
    return false;
  }
  // « combat en duo » : 2 contre 2 si la personne a deux créatures et que j'ai deux créatures en forme (sinon combat normal)
  if (dresseur.duo && dresseur.equipe.length >= 2 && partie.equipe.filter(c => c.pv > 0).length >= 2) return demarrerCombatDuo({ mode: "dresseur", equipe: dresseur.equipe, dresseur, surFin });
  return demarrerCombat({ mode: "dresseur", equipe: dresseur.equipe, dresseur, surFin });
}

function zeroNiveaux() { return { attaque: 0, defense: 0, vitesse: 0 }; }
function multiplicateur(n) { return n >= 0 ? (2 + n) / 2 : 2 / (2 - n); }
function tenu(c, moment) { if (typeof effetObjetTenu !== "function") return null; try { return effetObjetTenu(c, moment); } catch (e) { return null; } }
const MOMENT_STAT = { attaque: "degats-donnes", defense: "degats-recus", vitesse: "vitesse" };
function valeur(c, qui, stat) {
  const e = tenu(c, MOMENT_STAT[stat]);
  return stats(c)[stat] * multiplicateur(combat.niveaux[qui][stat]) * (e && e.type === "mult" && e.stat === stat ? e.valeur : 1);
}
// soin d'un objet tenu (Baie de soin, Pot de miel) ; renvoie le texte à dire ou null
function soinTenu(c, moment) {
  const e = tenu(c, moment);
  if (!e || e.type !== "soin") return null;
  const nom = c.objetTenu;
  c.pv = Math.min(stats(c).pv, c.pv + e.pv);
  if (e.consomme) delete c.objetTenu;
  return `${c.nom} utilise ${nom} et récupère des PV.`;
}
let fxActifs = 0;
async function effet(nom, ...args) {
  if (typeof window[nom] !== "function") return false;
  fxActifs++;
  try { await window[nom](scene, ...args); return true; } catch (e) { console.error(e); return false; } finally { fxActifs--; }
}
function noteVue(nom) { if (typeof noterVue === "function") noterVue(nom); }

function majFiches() {
  if (combat && combat.duo) return majFichesDuo();
  for (const [qui, c] of [["adv", combat.adv], ["moi", combat.moi]]) {
    const s = stats(c);
    $(qui === "adv" ? "fiche-adv" : "fiche-moi").innerHTML =
      `<b>${qui === "moi" && typeof nomAffiche === "function" ? nomAffiche(c) : c.nom}</b> niv. ${c.niv} ${pastille(elementsDe(c.nom))}
       <div style="font-size:13px">PV ${Math.max(0, c.pv)} / ${s.pv}</div>${barre(c.pv, s.pv)}`;
  }
}
function majActions() {
  if (combat.duo) return; // le 2 contre 2 gère ses propres boutons
  const moi = combat.moi;
  $("actions").innerHTML = moi.attaques.map(a => {
    const at = ATTAQUES[a];
    const info = at.puissance ? `${at.element} · puissance ${at.puissance}` : at.effet;
    return `<button data-att="${a}" ${combat.occupe ? "disabled" : ""}>${a}<small>${info}</small></button>`;
  }).join("");
  for (const b of $("actions").querySelectorAll("button")) b.addEventListener("click", () => tour(b.dataset.att));
  $("btn-panier").disabled = combat.occupe || partie.paniers <= 0;
  $("btn-panier").textContent = `Lancer un panier (${partie.paniers})`;
  $("btn-fuir").disabled = combat.occupe;
  $("btn-changer").disabled = combat.occupe || partie.equipe.filter(x => x.pv > 0).length < 2;
  // les objets achetés au village : bons paniers, soins, fruits
  const sac = [];
  const o = partie.objets;
  if (combat.mode === "sauvage") {
    if (o.panierBon > 0) sac.push(["panierBon", `Bon panier (${o.panierBon})`]);
    if (o.panierTresBon > 0) sac.push(["panierTresBon", `Très bon panier (${o.panierTresBon})`]);
  }
  if (o.soinPetit > 0) sac.push(["soinPetit", `Petit soin (${o.soinPetit})`]);
  if (o.soinGrand > 0) sac.push(["soinGrand", `Grand soin (${o.soinGrand})`]);
  if (o.fruit > 0) sac.push(["fruit", `Fruit (${o.fruit})`]);
  $("sac").innerHTML = sac.map(([k, t]) => `<button data-obj="${k}" ${combat.occupe ? "disabled" : ""}>${t}</button>`).join("");
  for (const b of $("sac").querySelectorAll("button")) b.addEventListener("click", () => /^panier/.test(b.dataset.obj) ? lancerPanier(b.dataset.obj) : utiliserObjet(b.dataset.obj));
}

async function bondir(o, vers) {
  const depart = o.position.clone();
  const cible = depart.clone().lerp(vers, 0.35);
  for (let t = 0; t <= 1; t += 0.12) { o.position.lerpVectors(depart, cible, Math.sin(t * Math.PI)); await pause(16); }
  o.position.copy(depart);
}
function reduit() { return typeof mouvementsReduits === "function" && mouvementsReduits(); }
function facteurCamera() { return typeof distanceCameraFacteur === "function" ? distanceCameraFacteur() : 1; }
// fondu doux (réglage « Réduire les mouvements ») : un voile qui s'efface lentement à la place d'un changement de vue brusque
function fonduDoux() {
  if (!reduit()) return;
  let v = document.getElementById("fondu-doux");
  if (!v) { v = document.createElement("div"); v.id = "fondu-doux"; v.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:30"; document.body.appendChild(v); }
  v.style.transition = "none"; v.style.opacity = "1"; void v.offsetWidth;
  v.style.transition = "opacity .9s ease-out"; v.style.opacity = "0";
}
async function secouer(o) {
  const x = o.position.x, amp = reduit() ? 0 : 0.15;   // « Réduire les mouvements » : la créature ne tremble plus
  for (let i = 0; i < 6; i++) { o.position.x = x + (i % 2 ? -amp : amp); await pause(40); }
  o.position.x = x;
}

function nomCombattant(qui) {
  const c = combat[qui];
  if (qui === "moi") return typeof nomAffiche === "function" ? nomAffiche(c) : c.nom;
  return combat.mode === "sauvage" ? `${c.nom} sauvage` : `${c.nom} adverse`;
}

// une attaque : renvoie vrai si la cible est mise K.-O.
async function attaquer(qui, nomAtt) {
  const autre = qui === "moi" ? "adv" : "moi";
  const lanceur = combat[qui], cible = combat[autre];
  const at = ATTAQUES[nomAtt];
  await dire(`${nomCombattant(qui)} utilise ${nomAtt} !`, 700);
  sonEffet("attaque-" + (at.element || "neutre"));
  const cb = combat; cb.act[qui] = "attaque"; cb.t0[qui] = performance.now() / 1000;
  // Codeur 334 : moment d'action (anneau sur l'adversaire pour mon coup, « ! » sur ma créature pour parer) ; seulement les attaques qui font des dégâts et ne ratent pas
  const rate = !!at.puissance && Math.random() * 100 >= at.precision;
  const momentAction = at.puissance && !rate && window.MOMENTS && MOMENTS.actif() ? (qui === "moi" ? MOMENTS.coup(combat.objets.adv) : MOMENTS.parade(combat.objets.moi)) : null;
  const saut = bondir(combat.objets[qui], combat.objets[autre].position);
  const fait = await effet("jouerAttaque", combat.objets[qui], combat.objets[autre], nomAtt);
  await saut;
  const reussiAction = momentAction ? await momentAction : false;
  verifCombat(cb);
  if (!fait) await pause(100);
  cb.act[qui] = "repos";
  if (!at.puissance) {
    soutien(qui, nomAtt);
    await dire(effetTexte(qui, nomAtt), 1100);
    majFiches();
    return false;
  }
  if (rate || (!at.puissance && Math.random() * 100 >= at.precision)) { await dire("Raté !", 900); return false; }
  const elLanceur = elementsDe(lanceur.nom), elCible = elementsDe(cible.nom);
  const eff = efficacite(at.element, elCible);
  const stab = elLanceur.includes(at.element) ? 1.5 : 1;
  const base = ((2 * lanceur.niv / 5 + 2) * at.puissance * valeur(lanceur, qui, "attaque") / valeur(cible, autre, "defense")) / 50 + 2;
  let mult = stab * eff * (0.85 + Math.random() * 0.15);
  if (typeof modifMeteo === "function" && combat.meteo) mult *= modifMeteo(at.element, combat.meteo);
  if (qui === "moi" && typeof bonusAmitie === "function") mult *= bonusAmitie(lanceur).degats;
  if (reussiAction) mult *= qui === "moi" ? MOMENTS.BONUS : MOMENTS.PARE;   // Codeur 334 : Super coup x 1,25 / Paré x 0,6
  const degats = Math.max(1, Math.floor(base * mult));
  cible.pv = Math.max(0, cible.pv - degats);
  const dirGardien = cible.gardien && typeof gardienPlancher === "function" && autre === "adv" ? gardienPlancher(cible) : null;   // Codeur 398 : un gardien reste à 1 PV (il attend le panier)
  try { if (window.SENSATION) SENSATION.coupClassique(combat.objets[autre], degats, eff, combat.objets[qui], stats(cible).pv); } catch (e) { /* retours de coup : facultatifs */ }   // Codeur 290 (sensation.js)
  const touche = typeof jouerTouche === "function" ? effet("jouerTouche", combat.objets[autre], eff) : secouer(combat.objets[autre]);
  majFiches();
  const soins = [soinTenu(cible, "apres-coup"), soinTenu(lanceur, "apres-coup")].filter(Boolean);
  if (eff > 1) { sonEffet("efficace"); await dire("C'est très efficace !", 900); }
  else if (eff < 1) { sonEffet("peu-efficace"); await dire("Ce n'est pas très efficace…", 900); }
  else await pause(350);
  await touche;
  if (dirGardien) { majFiches(); await dire(dirGardien, 1500); }
  if (cible.pv <= 0) {
    const k = tenu(cible, "ko");
    if (k && k.type === "resteUnPV") {
      const nom = cible.objetTenu; cible.pv = 1; if (k.consomme) delete cible.objetTenu;
      majFiches(); await dire(`${nomCombattant(autre)} tient grâce à ${nom} : il reste 1 PV !`, 1300);
      return false;
    }
  }
  for (const t of soins) { majFiches(); await dire(t, 1000); }
  if (cible.pv <= 0 && autre === "moi" && typeof tenteEsquiveKO === "function" && tenteEsquiveKO(cible)) {
    majFiches();
    await dire(`${nomCombattant("moi")} tient bon : il reste 1 PV !`, 1200);
    return false;
  }
  return cible.pv <= 0;
}
function soutien(qui, nomAtt) {
  const autre = qui === "moi" ? "adv" : "moi";
  const n = combat.niveaux;
  const borne = v => Math.max(-6, Math.min(6, v));
  if (nomAtt === "Concentration") n[qui].attaque = borne(n[qui].attaque + 1);
  if (nomAtt === "Regard perçant") n[autre].defense = borne(n[autre].defense - 1);
  if (nomAtt === "Se blottir") n[qui].defense = borne(n[qui].defense + 1);
  if (nomAtt === "Échauffement") { n[qui].attaque = borne(n[qui].attaque + 1); n[qui].defense = borne(n[qui].defense + 1); }
  if (nomAtt === "Agilité") n[qui].vitesse = borne(n[qui].vitesse + 2);
  if (nomAtt === "Prestance") { n[qui].attaque = borne(n[qui].attaque + 1); n[qui].vitesse = borne(n[qui].vitesse + 1); }
  if (nomAtt === "Sieste") { const c = combat[qui]; c.pv = Math.min(stats(c).pv, c.pv + Math.ceil(stats(c).pv / 2)); }
}
function effetTexte(qui, nomAtt) {
  const c = combat[qui].nom, a = combat[qui === "moi" ? "adv" : "moi"].nom;
  return {
    "Concentration": `L'Attaque de ${c} monte.`, "Regard perçant": `La Défense de ${a} baisse.`,
    "Se blottir": `La Défense de ${c} monte.`, "Échauffement": `L'Attaque et la Défense de ${c} montent.`,
    "Agilité": `La Vitesse de ${c} monte beaucoup.`, "Sieste": `${c} fait une petite sieste et récupère des PV.`,
    "Prestance": `${c} se redresse de toute sa taille : son Attaque et sa Vitesse montent.`,
  }[nomAtt] || `${c} se prépare.`;
}
function choixAdversaire() {
  const liste = combat.adv.attaques;
  const blessantes = liste.filter(a => ATTAQUES[a].puissance);
  return Math.random() < 0.8 && blessantes.length ? blessantes[Math.floor(Math.random() * blessantes.length)]
    : liste[Math.floor(Math.random() * liste.length)];
}
function finDeTourMoi() { combat.occupe = false; majActions(); coupeLectureCombat(); $("message").textContent = `Que doit faire ${nomCombattant("moi")} ?`; }

async function tour(monAtt) {
  if (!combat || combat.occupe) return;
  combat.occupe = true; majActions();
  const sonAtt = choixAdversaire();
  const prio = a => ATTAQUES[a].effet === "frappe toujours en premier" ? 1 : 0;
  let moiDabord = prio(monAtt) !== prio(sonAtt) ? prio(monAtt) > prio(sonAtt)
    : valeur(combat.moi, "moi", "vitesse") >= valeur(combat.adv, "adv", "vitesse");
  const ordre = moiDabord ? [["moi", monAtt], ["adv", sonAtt]] : [["adv", sonAtt], ["moi", monAtt]];
  for (const [qui, att] of ordre) {
    const ko = await attaquer(qui, att);
    if (ko) { await finKO(qui === "moi" ? "adv" : "moi"); return; }
  }
  for (const qui of ["moi", "adv"]) { const t = soinTenu(combat[qui], "fin-de-tour"); if (t) { majFiches(); await dire(t, 1000); } }
  finDeTourMoi();
}
// changer de créature : prend le tour
function montrerEquipeCombat() {
  const boite = $("equipe-combat");
  if (!combat || combat.occupe || combat.duo) return;
  if (!boite.classList.contains("cache")) { boite.classList.add("cache"); return; }
  boite.innerHTML = partie.equipe.map((c, i) => {
    const actif = c === combat.moi;
    return `<button data-i="${i}" ${c.pv <= 0 || actif ? "disabled" : ""}>${typeof nomAffiche === "function" ? nomAffiche(c) : c.nom} niv. ${c.niv} · PV ${Math.max(0, c.pv)} / ${stats(c).pv}${actif ? " (au combat)" : c.pv <= 0 ? " (K.-O.)" : ""}</button>`;
  }).join("");
  for (const b of boite.querySelectorAll("button")) b.addEventListener("click", () => changerCreature(partie.equipe[+b.dataset.i]));
  boite.classList.remove("cache");
}
async function changerCreature(c) {
  if (!combat || combat.occupe || !c || c === combat.moi || c.pv <= 0) return;
  combat.occupe = true; $("equipe-combat").classList.add("cache"); majActions();
  await dire(`Reviens, ${nomCombattant("moi")} !`, 800);
  retirerLibere(combat.objets.moi);
  combat.moi = c; combat.niveaux.moi = zeroNiveaux();
  combat.objets.moi = placerCombattant(c, "moi");
  majFiches(); majActions();
  try { const s2 = son(); if (s2 && sonActive) s2.cri(c.nom); } catch (e) { /* rien */ }
  await dire(`Vas-y, ${nomCombattant("moi")} !`, 900);
  const ko = await attaquer("adv", choixAdversaire());
  if (ko) { await finKO("moi"); return; }
  finDeTourMoi();
}

async function finKO(perdant) {
  const cbKO = combat;
  const o = combat.objets[perdant];
  sonEffet("ko");
  try { if (window.SENSATION) SENSATION.koClassique(o); } catch (e) { /* facultatif */ }   // Codeur 290
  if (!(await effet("jouerKO", o))) for (let t = 0; t < 1; t += 0.1) { o.scale.multiplyScalar(0.85); await pause(30); }
  retirerLibere(o); o.visible = false;
  verifCombat(cbKO);
  if (perdant === "adv") {
    if (combat.mode === "sauvage") await dire(`${combat.adv.nom} sauvage est K.-O. et s'en va se reposer.`, 1300, true);
    else await dire(`${combat.adv.nom} est K.-O.`, 1100, true);
    await gagnerXp(combat.moi, combat.adv);
    if (combat.reste.length) { // la personne envoie sa créature suivante
      retirerLibere(combat.objets.adv);
      combat.adv = combat.reste.shift();
      combat.niveaux.adv = zeroNiveaux();
      combat.objets.adv = placerCombattant(combat.adv, "adv");
      noterVue(combat.adv.nom); histoire("vue", combat.adv.nom);
      majFiches();
      await dire(`${combat.dresseur.nom} envoie ${combat.adv.nom} !`, 1100);
      finDeTourMoi();
      return;
    }
    await victoire();
  } else {
    await dire(`${nomCombattant("moi")} est K.-O.`, 1200);
    if (typeof gagnerAmitie === "function") gagnerAmitie(combat.moi, "ko");
    const suivant = partie.equipe.find(c => c.pv > 0);
    if (suivant) {
      combat.moi = suivant; combat.niveaux.moi = zeroNiveaux();
      retirerLibere(combat.objets.moi);
      combat.objets.moi = placerCombattant(suivant, "moi");
      majFiches(); majActions();
      await dire(`Vas-y, ${suivant.nom} !`, 900);
      finDeTourMoi();
    } else {
      await dire("Toute ton équipe est épuisée… Tu rentres vite à la maison pour la soigner.", 2000, true);
      for (const c of partie.equipe) c.pv = stats(c).pv;
      if (grotteActive && typeof sortirGrotte === "function") { try { sortirGrotte(); } catch (e) { /* rien */ } grotteActive = null; montrerDehors(); }
      const mx = monde.maison.x, mz = monde.maison.z + 3;
      joueur.position.set(mx, sol(mx, mz), mz);
      finCombat(false);
    }
  }
}

async function victoire() {
  if (combat) { combat.act.moi = "joie"; combat.t0.moi = performance.now() / 1000; try { if (sonActive && typeof crier === "function") crier(combat.moi.nom, "victoire"); } catch (e) { /* rien */ } }   // Codeur 283 : pose de victoire + cri
  if (combat.mode === "sauvage" && combat.sauvage) retirerSauvage(combat.sauvage);
  if (typeof compter === "function") { compter(partie, "combatsGagnes"); }
  if (typeof evenementMission === "function") evenementMission("combat", { zone: zoneCourante, mode: combat && combat.mode });
  if (typeof gagnerAmitie === "function") gagnerAmitie(combat.moi, "combat");
  if (combat.mode === "sauvage" && typeof recompenseCombat === "function") {
    const p = recompenseCombat(combat.adv.niv, false);
    partie.pieces += p;
    if (typeof compter === "function") compter(partie, "piecesGagnees", p);
    await dire(`Tu trouves ${p} pièces.`, 900);
  }
  if (typeof ajouterAuJournal === "function" && combat.mode === "sauvage") ajouterAuJournal(`Tu as battu ${combat.adv.nom} (niv. ${combat.adv.niv}).`);
  await trophees();
  histoire("combatGagne");
  finCombat(true);
}
async function trophees() {
  if (typeof verifierTrophees !== "function") return;
  let nouveaux = [];
  try { nouveaux = verifierTrophees(partie) || []; } catch (e) { nouveaux = []; }
  for (const t of nouveaux) { sonEffet("niveau"); await dire(`Trophée : ${String(t.nom).replace(/\s*!+\s*$/, "")} ! (${t.texte})`, 1700); }
}

function nouvellesAttaques(c, evolue) {
  const f = FICHE[c.nom];
  let liste = [...new Set(f.attaques.filter(([n]) => evolue ? n <= c.niv : n === c.niv).map(([, a]) => a))];
  liste = liste.filter(a => !c.attaques.includes(a) && !(c.oubliees || []).includes(a));
  return evolue ? liste.slice(-2) : liste;
}
function choisirOubli(c, options, nouvelle) {
  return new Promise(res => {
    const d = document.createElement("div"); d.id = "oubli";
    d.innerHTML = `<div class="boite"><h1>${c.nom} veut apprendre ${nouvelle}</h1><div>4 attaques connues au maximum : laquelle faut-il oublier ?</div></div>`;
    const boite = d.firstChild;
    for (const a of options) {
      const at = ATTAQUES[a], b = document.createElement("button");
      const info = at ? (at.puissance ? `${at.element} · puissance ${at.puissance}` : at.effet) : "";
      b.className = a === nouvelle ? "renonce" : "";
      b.innerHTML = a === nouvelle ? `Ne pas apprendre ${a} <small>(${info})</small>` : `Oublier ${a} <small>(${info})</small>`;
      b.addEventListener("click", () => { d.remove(); res(a); });
      boite.appendChild(b);
    }
    document.body.appendChild(d);
    const premier = boite.querySelector("button"); if (premier) premier.focus();
  });
}
async function apprendre(c, a) {
  const r = apprendreAttaque(c, a);
  if (r.appris) { await dire(`${c.nom} apprend ${a} !`, 1100); return; }
  if (!r.doitChoisir) return;
  const choix = await choisirOubli(c, r.options, a);
  const res = oublierAttaque(c, choix, a);
  if (!c.oubliees) c.oubliees = [];
  if (res.appris) { c.oubliees.push(res.oubliee); await dire(`${c.nom} oublie ${res.oubliee} et apprend ${a} !`, 1500); }
  else { c.oubliees.push(a); await dire(`${c.nom} n'apprend pas ${a}.`, 1000); }
}

async function gagnerXp(c, vaincu, slot) {
  const gain = Math.round((6 + vaincu.niv * 4) * (combat.mode === "dresseur" ? 1.5 : 1));
  c.xp += gain;
  let nomXp = c.nom; try { if (slot && combat.duo) nomXp = nomDuo(slot).replace(/ (sauvage|adverse)/, ""); } catch (e) { /* rien */ }
  await dire(`${nomXp} gagne ${gain} points d'expérience.`, 1000);
  while (c.xp >= xpPourNiveau(c.niv, c)) {
    c.xp -= xpPourNiveau(c.niv, c);
    const avant = stats(c).pv;
    c.niv++;
    c.pv += stats(c).pv - avant;
    sonEffet("niveau");
    const fN = effet("jouerNiveau", slot ? slot.obj : combat.objets.moi);
    await dire(`${c.nom} passe au niveau ${c.niv} !`, 1100);
    await fN;
    const f = FICHE[c.nom];
    let evolue = false;
    if (f.evolue_en && c.niv >= f.niveau_evolution) {
      evolue = true;
      sonEffet("evolution");
      await dire(`Quoi ? ${c.nom} évolue !`, 1200, true);
      const ancien = c.nom, pvAvant = stats(c).pv;
      c.nom = f.evolue_en;
      c.pv += stats(c).pv - pvAvant;
      const objAvant = slot ? slot.obj : combat.objets.moi;
      const objApres = placerCombattant(c, slot ? slot.id : "moi");
      if (typeof jouerEvolution === "function") {
        retirerLibere(objApres);
        const ok = await effet("jouerEvolution", objAvant, objApres, { de: ancien, en: c.nom });
        if (!objApres.parent) scene.add(objApres);
        objApres.visible = true;
        if (!ok) objAvant.visible = false;
      }
      retirerLibere(objAvant);
      if (slot) slot.obj = objApres; else combat.objets.moi = objApres;
      noterCapturee(c.nom); histoire("evolution", c.nom);
      if (typeof compter === "function") compter(partie, "evolutions");
      if (typeof ajouterAuJournal === "function") ajouterAuJournal(`${ancien} a évolué en ${c.nom} !`);
      await dire(`${ancien} est devenu ${c.nom} !`, 1500, true);
    }
    majFiches(); majActions();
    for (const a of nouvellesAttaques(c, evolue)) { if (typeof apprendreAttaque === "function") await apprendre(c, a); else { c.attaques = attaquesConnues(c.nom, c.niv); } }
    majFiches(); majActions();
  }
}

async function lancerPanier(type) {
  type = typeof type === "string" ? type : "panier";
  if (combat && combat.duo) { if (combat.surPanier) combat.surPanier(); return; }
  if (!combat || combat.occupe || combat.mode !== "sauvage") return;
  if (type === "panier") { if (partie.paniers <= 0) return; partie.paniers--; }
  else { if (!(partie.objets[type] > 0)) return; partie.objets[type]--; }
  combat.occupe = true; majActions();
  const adv = combat.adv, s = stats(adv);
  sonEffet("panier");
  await dire(`Tu lances un panier vers ${adv.nom}…`, 700);
  const o = combat.objets.adv;
  const mult = type === "panierTresBon" ? 2.5 : type === "panierBon" ? 1.6 : 1;
  let chance = Math.min(0.95, (0.15 + 0.75 * (1 - adv.pv / s.pv)) * mult * (typeof estMajestueux === "function" && estMajestueux(adv.nom) ? 0.5 : typeof estSupergiga === "function" && estSupergiga(adv.nom) ? 0.3 : 1));   // Codeur 255 : le Colossal se capture encore plus difficilement (x0,3)   // Codeur 247 : un majestueux se capture deux fois moins facilement
  if (typeof gardienChance === "function") chance = gardienChance(adv, chance, mult);   // Codeur 398 (colossaux-fin.js) : gardiens et Colossium, capture de plus en plus facile
  const reussi = Math.random() < chance;
  const depart = combat.objets.moi.position.clone(); depart.y += 1.2;
  if (!(await effet("jouerPanier", depart, o, reussi))) for (let i = 0; i < 3; i++) { await secouer(o); await pause(250); }
  if (reussi) {
    o.visible = false;
    sonEffet("capture");
    adv.pv = Math.max(1, adv.pv);
    let lieu = "ton équipe";
    if (partie.equipe.length < 6) partie.equipe.push(adv);
    else { partie.enclos.push(adv); lieu = "l'enclos (ton équipe est complète)"; }
    noterCapturee(adv.nom); histoire("capture", adv.nom);
    if (typeof compter === "function") {
      compter(partie, "capturees");
      const st = initStats(partie);
      if (!st.especesCapturees.includes(adv.nom)) st.especesCapturees.push(adv.nom);
      if (adv.rare) compter(partie, "raresTrouvees");
    }
    if (typeof evenementMission === "function") evenementMission("capture", { nom: adv.nom });
    if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as attrapé ${adv.nom} (niv. ${adv.niv}).`);
    if (combat.sauvage) retirerSauvage(combat.sauvage);
    combat.act.moi = "joie"; combat.t0.moi = performance.now() / 1000;
    try { const s2 = son(); if (s2 && sonActive) s2.cri(adv.nom, { contexte: "capture" }); } catch (e) { /* rien */ }
    await dire(`Génial ! ${adv.nom} rejoint ${lieu} !`, 1700, true);
    await trophees();
    finCombat(true);
    return;
  }
  await dire(`${adv.nom} sort du panier !`, 1000);
  const ko = await attaquer("adv", choixAdversaire());
  if (ko) { await finKO("moi"); return; }
  finDeTourMoi();
}

async function utiliserObjet(cle) {
  if (!combat || combat.occupe || /^panier/.test(cle)) return;
  const moi = combat.moi, max = stats(moi).pv;
  if (moi.pv >= max) { coupeLectureCombat(); $("message").textContent = `${moi.nom} est déjà en pleine forme.`; return; }
  if (!(partie.objets[cle] > 0)) return;
  partie.objets[cle]--;
  const soin = { soinPetit: 20, soinGrand: 60, fruit: 15 }[cle] || 10;
  combat.occupe = true; majActions();
  moi.pv = Math.min(max, moi.pv + soin);
  sonEffet("soin");
  majFiches();
  await dire(`${moi.nom} récupère des PV.`, 1000);
  const ko = await attaquer("adv", choixAdversaire());
  if (ko) { await finKO("moi"); return; }
  finDeTourMoi();
}

async function fuir() {
  if (!combat || combat.occupe || combat.mode !== "sauvage") return;
  combat.occupe = true; majActions();
  await dire("Tu t'éloignes doucement…", 900);
  finCombat(false); // la créature reste dans le monde
}

function finCombat(gagne) {
  if (!combat || combat.fini) return;
  try { if (window.MOMENTS) MOMENTS.arreter(); } catch (e) { /* Codeur 334 : moment d'action en cours */ }
  const c = combat;
  c.fini = true;
  if (gagne) { joieJusqua = performance.now() / 1000 + 3.5; setTimeout(criCompagnon, 600); }
  retirerLibere(c.objets.adv);
  retirerLibere(c.objets.moi);
  if (c.duo) retirerDuo(c);
  arene.visible = false;
  fonduDoux();
  combat = null;
  etat = "pre";
  joueur.visible = !premierePersonne;
  cameraPrete = false;
  musiqueCourante = null; delaiMusique = 0;
  if (partie.paniers <= 0) partie.paniers = 3; // pour ne jamais être bloqué
  sauver();
  $("combat-hud").classList.add("cache");
  $("equipe-combat").classList.add("cache");
  $("fiche-moi").classList.remove("duo"); $("fiche-adv").classList.remove("duo");
  $("aide").classList.remove("cache");
  $("equipe").classList.remove("cache");
  aide(aidePre());
  majEquipe(); majCompagnon();
  if (c.mode === "dresseur" && c.surFin) { const f = c.surFin; c.surFin = null; try { f(!!gagne); } catch (e) { console.error(e); } }
  else if (c.surFin) { const f = c.surFin; c.surFin = null; try { f(!!gagne); } catch (e) { console.error(e); } }
  if (c.mode === "dresseur" && gagne && c.dresseur && c.dresseur.insigne) histoire("insigne", c.dresseur.insigne);
  if (c.mode === "dresseur" && gagne) if (typeof evenementMission === "function") evenementMission("dresseur");
}
$("btn-panier").addEventListener("click", () => lancerPanier("panier"));
$("btn-fuir").addEventListener("click", () => fuir());
$("btn-changer").addEventListener("click", montrerEquipeCombat);

// ---------- 10 bis. Le combat à deux contre deux ----------
// combat.duo = true ; combat.sl = { m0, m1, a0, a1 } (les 4 places) ; chaque place = { id, cote: "moi"|"adv", c, obj, niv, act, t0, vivant }
// On choisit l'attaque (puis la cible) de chacune de mes deux créatures, puis tout le tour se joue dans l'ordre de la vitesse.
// Le combat 1 contre 1 (demarrerCombat, tour, attaquer, finKO…) n'est pas touché.
const IDS_MOI = ["m0", "m1"], IDS_ADV = ["a0", "a1"];
let anneauDuo = null;
function placesDuo(cote) { return (cote === "moi" ? IDS_MOI : IDS_ADV).map(i => combat.sl[i]); }
function vivantsDuo(cote) { return placesDuo(cote).filter(s => s.vivant); }
function nomDuoBrut(s) {
  if (s.cote === "moi") return typeof nomAffiche === "function" ? nomAffiche(s.c) : s.c.nom;
  return combat.mode === "sauvage" ? `${s.c.nom} sauvage` : `${s.c.nom} adverse`;
}
// deux créatures de même nom du même côté : on ajoute 1 ou 2 (selon la place) pour les distinguer
function nomDuo(s) {
  const base = nomDuoBrut(s);
  const sl = combat && combat.sl;
  if (sl) {
    const autre = sl[s.id[0] + (s.id[1] === "0" ? "1" : "0")];
    if (autre && autre.c && nomDuoBrut(autre) === base) return `${base} ${s.id[1] === "0" ? 1 : 2}`;
  }
  return base;
}
function valeurDuo(s, stat) {
  const e = tenu(s.c, MOMENT_STAT[stat]);
  return stats(s.c)[stat] * multiplicateur(s.niv[stat]) * (e && e.type === "mult" && e.stat === stat ? e.valeur : 1);
}
function enBancDuo() { return partie.equipe.filter(c => c.pv > 0 && !IDS_MOI.some(i => combat.sl[i].c === c)); }
function creerPlaceDuo(id, c) {
  return { id, cote: id[0] === "m" ? "moi" : "adv", c, obj: c ? placerCombattant(c, id) : null, niv: zeroNiveaux(), act: "repos", t0: 0, vivant: !!c };
}
function syncDuo() {
  const sl = combat.sl;
  combat.moi = (sl.m0.vivant ? sl.m0 : sl.m1).c; combat.adv = (sl.a0.vivant ? sl.a0 : sl.a1).c;
  combat.objets.moi = (sl.m0.vivant ? sl.m0 : sl.m1).obj; combat.objets.adv = (sl.a0.vivant ? sl.a0 : sl.a1).obj;
}
function retirerDuo(c) {
  for (const i of [...IDS_MOI, ...IDS_ADV]) { const s = c.sl[i]; if (s && s.obj) { retirerLibere(s.obj); s.obj.visible = false; } }
  if (anneauDuo) scene.remove(anneauDuo);
  $("autres").classList.remove("cache"); $("btn-changer").classList.remove("cache");
}
function animerDuo(t) {
  if (!combat || !combat.sl) return;
  for (const i of [...IDS_MOI, ...IDS_ADV]) {
    const s = combat.sl[i];
    if (!s.obj || !s.obj.visible || !s.vivant || fxActifs) continue;
    animerModele(s.obj, t - s.t0, s.act, 1);
    s.obj.scale.y = s.obj.scale.x * (1 + Math.sin(t * 3 + (s.cote === "moi" ? 0 : 1.5)) * 0.03);
  }
  if (anneauDuo && anneauDuo.visible) { const k = 1 + Math.sin(t * 6) * 0.08; anneauDuo.scale.set(k, k, k); }
}
// l'anneau jaune (ma créature qui choisit) ou rouge (la cible visée)
function montrerAnneau(s, couleur) {
  if (!anneauDuo) {
    anneauDuo = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 28), new THREE.MeshBasicMaterial({ color: 0xffd23a, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false }));
    anneauDuo.rotation.x = -Math.PI / 2; anneauDuo.renderOrder = 5;
  }
  if (!s || !s.obj) { anneauDuo.visible = false; return; }
  anneauDuo.material.color.setHex(couleur || 0xffd23a);
  anneauDuo.position.set(s.obj.position.x, s.obj.position.y + 0.08, s.obj.position.z);
  anneauDuo.visible = true;
  if (!anneauDuo.parent) scene.add(anneauDuo);
}
function blocFiche(s, actif) {
  if (!s.c) return "";
  const st = stats(s.c), c = s.c;
  return `<div class="duo-bloc${actif ? " duo-actif" : ""}${s.vivant ? "" : " duo-ko"}"><b>${s.cote === "moi" ? nomDuo(s) : nomDuo(s).replace(/ (sauvage|adverse)/, "")}</b> niv. ${c.niv} ${pastille(elementsDe(c.nom))}
    <div style="font-size:12px">PV ${Math.max(0, c.pv)} / ${st.pv}${s.vivant ? "" : " · K.-O."}</div>${barre(c.pv, st.pv)}</div>`;
}
function majFichesDuo() {
  const sl = combat.sl;
  $("fiche-moi").classList.add("duo"); $("fiche-adv").classList.add("duo");
  $("fiche-moi").innerHTML = IDS_MOI.map(i => blocFiche(sl[i], combat.choisit === sl[i])).join("");
  $("fiche-adv").innerHTML = IDS_ADV.map(i => blocFiche(sl[i], false)).join("");
}

// options : { mode: "sauvage" | "dresseur", equipe: [2 créatures adverses ou plus], sauvage, dresseur, surFin }
function demarrerCombatDuo(opt) {
  if (enBalade()) return false;
  const vivants = partie.equipe.filter(c => c.pv > 0);
  if (vivants.length < 2 || opt.equipe.length < 2) return demarrerCombat(opt);
  etat = "combat";
  if (typeof approcheCacher === "function") approcheCacher();   // approche.js
  document.getElementById("invite").classList.add("cache");
  combatCameraPrete = false; cbZoom = 1; cbMes = 0;
  const equipeAdv = opt.equipe.slice();
  combat = { duo: true, mode: opt.mode, sauvage: opt.sauvage || null, dresseur: opt.dresseur || null, surFin: opt.surFin || null,
    objets: {}, act: { moi: "repos", adv: "repos" }, t0: { moi: 0, adv: 0 }, occupe: true, fini: false, meteo: meteoDeCombat(),
    reste: equipeAdv.slice(2), sl: {}, choisit: null, issue: null };
  placerArene();
  const sl = combat.sl;
  sl.a0 = creerPlaceDuo("a0", equipeAdv[0]); sl.a1 = creerPlaceDuo("a1", equipeAdv[1]);
  sl.m0 = creerPlaceDuo("m0", vivants[0]); sl.m1 = creerPlaceDuo("m1", vivants[1]);
  syncDuo();
  if (compagnon) compagnon.objet.visible = false;
  joueur.visible = false;
  $("combat-hud").classList.remove("cache");
  $("aide").classList.add("cache"); $("equipe").classList.add("cache"); $("info").classList.add("cache");
  const dresseur = opt.mode === "dresseur";
  $("btn-panier").classList.toggle("cache", dresseur);
  $("btn-fuir").classList.toggle("cache", dresseur);
  $("btn-changer").classList.add("cache");
  $("autres").classList.add("cache");
  $("actions").innerHTML = ""; $("sac").innerHTML = "";
  for (const i of IDS_ADV) { const c = sl[i].c; noterVue(c.nom); histoire("vue", c.nom); }
  const s = son(); if (s && sonActive) { musiqueCourante = dresseur ? "defi" : "combat"; try { s.musique(musiqueCourante); } catch (e) { /* rien */ } }
  majFichesDuo();
  protege(async () => {
    try { const s2 = son(); if (s2 && sonActive) { s2.cri(sl.a0.c.nom); s2.cri(sl.m0.c.nom, { delai: 0.7 }); if (sl.a1 && sl.a1.c) s2.cri(sl.a1.c.nom, { delai: 1.5 }); if (sl.m1 && sl.m1.c) s2.cri(sl.m1.c.nom, { delai: 2.2 }); } } catch (e) { /* rien */ }
    if (dresseur) {
      await dire(`${combat.dresseur.nom} veut un combat en duo !`, 1300, true);
      if (combat.dresseur.phrase) await dire(`« ${combat.dresseur.phrase} »`, 1500);
      await dire(`${combat.dresseur.nom} envoie ${sl.a0.c.nom} et ${sl.a1.c.nom} !`, 1100);
    } else {
      await dire(`Deux ${sl.a0.c.nom === sl.a1.c.nom ? sl.a0.c.nom + " sauvages" : "créatures sauvages"} te regardent. Le combat commence !`, 1500, true);
    }
    await dire(`Vas-y, ${nomDuo(sl.m0)} et ${nomDuo(sl.m1)} !`, 1000);
    await boucleDuo();
  })();
  return true;
}

// ----- les choix du joueur -----
function infoAttaque(a) { const at = ATTAQUES[a]; return at.puissance ? `${at.element} · puissance ${at.puissance}${estAttaqueDeZone(a) ? " · zone (les deux)" : ""}` : at.effet; }
function veutCible(a) { const at = ATTAQUES[a]; return !!(at.puissance || a === "Regard perçant") && !estAttaqueDeZone(a); }
// renvoie { att, cibleId } | { panier:true, cibleId } | "retour"
function demanderChoixDuo(s, peutRetour) {
  return new Promise(res => {
    const cb = combat;
    combat.choisit = s; combat.occupe = false; majFichesDuo(); montrerAnneau(s, 0xffd23a);
    const vm = vivantsDuo("moi"), act = $("actions");
    const fin = (r) => { cb.occupe = true; cb.surPanier = null; cb.choisit = null; montrerAnneau(null); $("autres").classList.add("cache"); act.innerHTML = ""; res(r); };
    const ennemisVivants = () => vivantsDuo("adv");
    const titre = () => `Que doit faire ${nomDuo(s)} ?${vm.length > 1 ? ` (créature ${vm.indexOf(s) + 1} sur ${vm.length})` : ""}`;
    const montrerCibles = (texte, suite) => {
      const ev = ennemisVivants();
      act.innerHTML = ev.map(e => `<button data-c="${e.id}">${nomDuo(e)}<small>niv. ${e.c.niv} · PV ${Math.max(0, e.c.pv)} / ${stats(e.c).pv} · ${elementsDe(e.c.nom).join(" + ")}</small></button>`).join("")
        + `<button data-retour="1">Retour<small>choisir autre chose</small></button>`;
      coupeLectureCombat(); $("message").textContent = texte;
      for (const b of act.querySelectorAll("button")) {
        if (b.dataset.retour) { b.addEventListener("click", () => montrerAttaques()); continue; }
        const e = cb.sl[b.dataset.c];
        const survol = () => montrerAnneau(e, 0xe0402e);
        b.addEventListener("mouseenter", survol); b.addEventListener("focus", survol);
        b.addEventListener("click", () => suite(e.id));
      }
      montrerAnneau(ev[0], 0xe0402e);
    };
    const montrerAttaques = () => {
      montrerAnneau(s, 0xffd23a);
      coupeLectureCombat(); $("message").textContent = titre();
      act.innerHTML = s.c.attaques.map(a => `<button data-att="${a}">${a}<small>${infoAttaque(a)}</small></button>`).join("")
        + (peutRetour ? `<button data-retour="1">Retour<small>revenir à la créature d'avant</small></button>` : "");
      for (const b of act.querySelectorAll("button")) b.addEventListener("click", () => {
        if (b.dataset.retour) return fin("retour");
        const a = b.dataset.att;
        if (veutCible(a) && ennemisVivants().length > 1) montrerCibles(`${a} : sur qui ?`, id => fin({ att: a, cibleId: id }));
        else fin({ att: a, cibleId: veutCible(a) ? ennemisVivants()[0].id : null });
      });
    };
    // panier (seulement contre des créatures sauvages) et fuite
    const sauvage = cb.mode === "sauvage";
    $("autres").classList.toggle("cache", !sauvage);
    $("btn-panier").disabled = !sauvage || partie.paniers <= 0;
    $("btn-panier").textContent = `Lancer un panier (${partie.paniers})`;
    $("btn-fuir").disabled = false;
    cb.surPanier = () => {
      if (!sauvage || cb.occupe || partie.paniers <= 0) return;
      if (ennemisVivants().length > 1) montrerCibles("Vers laquelle lancer le panier ?", id => fin({ panier: true, cibleId: id }));
      else fin({ panier: true, cibleId: ennemisVivants()[0].id });
    };
    montrerAttaques();
  });
}

function prioDuo(a) { return a && ATTAQUES[a] && ATTAQUES[a].effet === "frappe toujours en premier" ? 1 : 0; }
function choixAttaqueAdvDuo(s) {
  const liste = s.c.attaques, bl = liste.filter(a => ATTAQUES[a].puissance);
  return Math.random() < 0.8 && bl.length ? bl[Math.floor(Math.random() * bl.length)] : liste[Math.floor(Math.random() * liste.length)];
}
function choixCibleAdvDuo(s, att) {
  const mes = vivantsDuo("moi");
  if (mes.length < 2) return mes[0] ? mes[0].id : null;
  const info = mes.map(m => ({ element: elementsDe(m.c.nom), pv: m.c.pv, pvMax: stats(m.c).pv, id: m.id }));
  const v = choixCibleAdversaire({ element: FICHE[s.c.nom].element }, info, att);
  return v ? v.id : mes[0].id;
}

async function boucleDuo() {
  const cb = combat;
  while (combat === cb && !cb.fini && cb.issue == null) {
    // 1. mes choix (« Retour » permet de refaire le choix de la première créature)
    const mes = vivantsDuo("moi"), plans = [];
    let i = 0;
    while (i < mes.length) {
      const r = await demanderChoixDuo(mes[i], i > 0);
      verifCombat(cb);
      if (r === "retour") { i--; plans.pop(); continue; }
      plans.push({ s: mes[i], c: mes[i].c, ...r }); i++;
    }
    coupeLectureCombat(); $("message").textContent = "…";
    // 2. choix adverses
    for (const s of vivantsDuo("adv")) { const att = choixAttaqueAdvDuo(s); plans.push({ s, c: s.c, att, cibleId: veutCible(att) ? choixCibleAdvDuo(s, att) : null }); }
    // 3. ordre du tour selon la vitesse (regles.js)
    const ordre = ordreDuTour(plans.map(p => ({ p, vitesse: valeurDuo(p.s, "vitesse"), priorite: p.panier ? 2 : prioDuo(p.att), pv: p.s.c.pv }))).map(x => x.p);
    for (const p of ordre) {
      if (!p.s.vivant || p.s.c !== p.c) continue; // K.-O. ou remplacée pendant ce tour
      if (p.panier) await panierDuo(p);
      else await attaquerDuo(p.s, p.att, p.cibleId);
      verifCombat(cb);
      if (cb.issue != null) break;
    }
    if (cb.issue == null) {
      for (const s of [...vivantsDuo("moi"), ...vivantsDuo("adv")]) { const t = soinTenu(s.c, "fin-de-tour"); if (t) { majFichesDuo(); await dire(t, 1000); } }
    }
  }
  if (combat === cb && cb.issue === "gagne") await victoireDuo();
  else if (combat === cb && cb.issue === "perdu") await defaiteDuo();
}

// ----- une attaque -----
function soutienDuo(s, att, cible) {
  const borne = v => Math.max(-6, Math.min(6, v));
  if (att === "Concentration") s.niv.attaque = borne(s.niv.attaque + 1);
  if (att === "Regard perçant" && cible) cible.niv.defense = borne(cible.niv.defense - 1);
  if (att === "Se blottir") s.niv.defense = borne(s.niv.defense + 1);
  if (att === "Échauffement") { s.niv.attaque = borne(s.niv.attaque + 1); s.niv.defense = borne(s.niv.defense + 1); }
  if (att === "Agilité") s.niv.vitesse = borne(s.niv.vitesse + 2);
  if (att === "Prestance") { s.niv.attaque = borne(s.niv.attaque + 1); s.niv.vitesse = borne(s.niv.vitesse + 1); }
  if (att === "Sieste") s.c.pv = Math.min(stats(s.c).pv, s.c.pv + Math.ceil(stats(s.c).pv / 2));
}
function texteSoutienDuo(s, att, cible) {
  const c = nomDuo(s), a = cible ? nomDuo(cible) : "l'adversaire";
  return { "Concentration": `L'Attaque de ${c} monte.`, "Regard perçant": `La Défense de ${a} baisse.`, "Se blottir": `La Défense de ${c} monte.`,
    "Échauffement": `L'Attaque et la Défense de ${c} montent.`, "Agilité": `La Vitesse de ${c} monte beaucoup.`, "Sieste": `${c} fait une petite sieste et récupère des PV.`,
    "Prestance": `${c} se redresse de toute sa taille : son Attaque et sa Vitesse montent.` }[att] || `${c} se prépare.`;
}
async function attaquerDuo(s, nomAtt, cibleId) {
  const cb = combat, at = ATTAQUES[nomAtt];
  const ennemis = vivantsDuo(s.cote === "moi" ? "adv" : "moi");
  if (!ennemis.length) return;
  let cibles = [];
  if (at.puissance || nomAtt === "Regard perçant") {
    if (estAttaqueDeZone(nomAtt)) cibles = ciblesAttaque(nomAtt, ennemis.map(e => ({ e, pv: e.c.pv }))).map(x => x.e);
    else { const choisie = cibleId && cb.sl[cibleId]; cibles = [choisie && choisie.vivant && choisie.cote !== s.cote ? choisie : ennemis[0]]; } // cible déjà K.-O. : on prend l'autre
  }
  await dire(`${nomDuo(s)} utilise ${nomAtt} !${estAttaqueDeZone(nomAtt) && cibles.length > 1 ? " Cette attaque touche tout le monde !" : ""}`, 800);
  sonEffet("attaque-" + (at.element || "neutre"));
  s.act = "attaque"; s.t0 = performance.now() / 1000;
  const premiere = cibles[0] || ennemis[0];
  // Codeur 337 : mêmes moments d'action que le combat simple (Super coup / Paré) ; le jet de précision est fait avant, puis réutilisé plus bas
  const rateDuo = !!at.puissance && Math.random() * 100 >= at.precision;
  const momentDuo = at.puissance && !rateDuo && window.MOMENTS && MOMENTS.actif() ? (s.cote === "moi" ? MOMENTS.coup(premiere.obj) : (premiere.cote === "moi" ? MOMENTS.parade(premiere.obj) : null)) : null;
  const saut = bondir(s.obj, premiere.obj.position);
  const fait = await effet("jouerAttaque", s.obj, premiere.obj, nomAtt);
  await saut;
  const reussiDuo = momentDuo ? await momentDuo : false;
  verifCombat(cb);
  if (!fait) await pause(100);
  s.act = "repos";
  if (!at.puissance) {
    soutienDuo(s, nomAtt, cibles[0]);
    await dire(texteSoutienDuo(s, nomAtt, cibles[0]), 1100);
    majFichesDuo();
    return;
  }
  if (rateDuo) { await dire("Raté !", 900); return; }
  const elL = elementsDe(s.c.nom);
  const touches = [], bilan = [];
  for (const cible of cibles) {
    const eff = efficacite(at.element, elementsDe(cible.c.nom));
    const stab = elL.includes(at.element) ? 1.5 : 1;
    const base = ((2 * s.c.niv / 5 + 2) * at.puissance * valeurDuo(s, "attaque") / valeurDuo(cible, "defense")) / 50 + 2;
    let mult = stab * eff * (0.85 + Math.random() * 0.15) * multZone(nomAtt, cibles.length);
    if (typeof modifMeteo === "function" && cb.meteo) mult *= modifMeteo(at.element, cb.meteo);
    if (s.cote === "moi" && typeof bonusAmitie === "function") mult *= bonusAmitie(s.c).degats;
    if (reussiDuo && window.MOMENTS) { if (s.cote === "moi") mult *= MOMENTS.BONUS; else if (cible === premiere) mult *= MOMENTS.PARE; }   // Codeur 337 : Super coup x 1,25 / Paré x 0,6 (zone : seulement la créature parée)
    const degatsDuo = Math.max(1, Math.floor(base * mult));
    cible.c.pv = Math.max(0, cible.c.pv - degatsDuo);
    try { if (window.SENSATION) SENSATION.coupClassique(cible.obj, degatsDuo, eff, s.obj, stats(cible.c).pv); } catch (e) { /* retours de coup : facultatifs */ }   // Codeur 290 (sensation.js)
    touches.push(typeof jouerTouche === "function" ? effet("jouerTouche", cible.obj, eff) : secouer(cible.obj));
    bilan.push([cible, eff]);
  }
  majFichesDuo();
  const soins = [];
  for (const [cible] of bilan) { const t = cible.c.pv > 0 ? soinTenu(cible.c, "apres-coup") : null; if (t) soins.push(t); }
  { const t = soinTenu(s.c, "apres-coup"); if (t) soins.push(t); }
  for (const [cible, eff] of bilan) {
    const qui = bilan.length > 1 ? ` sur ${nomDuo(cible)}` : "";
    if (eff > 1) { sonEffet("efficace"); await dire(`C'est très efficace${qui} !`, 900); }
    else if (eff < 1) { sonEffet("peu-efficace"); await dire(`Ce n'est pas très efficace${qui}…`, 900); }
  }
  if (bilan.every(([, e]) => e === 1)) await pause(350);
  await Promise.all(touches);
  verifCombat(cb);
  for (const t of soins) { majFichesDuo(); await dire(t, 1000); }
  for (const [cible] of bilan) { if (cible.c.pv <= 0) await koDuo(cible); verifCombat(cb); if (cb.issue != null) return; }
}

// ----- K.-O., remplacement, fin -----
async function koDuo(t) {
  const cb = combat;
  const k = tenu(t.c, "ko");
  if (k && k.type === "resteUnPV") {
    const nom = t.c.objetTenu; t.c.pv = 1; if (k.consomme) delete t.c.objetTenu;
    majFichesDuo(); await dire(`${nomDuo(t)} tient grâce à ${nom} : il reste 1 PV !`, 1300);
    return;
  }
  if (t.cote === "moi" && typeof tenteEsquiveKO === "function" && tenteEsquiveKO(t.c)) {
    majFichesDuo(); await dire(`${nomDuo(t)} tient bon : il reste 1 PV !`, 1200);
    return;
  }
  sonEffet("ko");
  try { if (window.SENSATION) SENSATION.koClassique(t.obj); } catch (e) { /* facultatif */ }   // Codeur 290
  if (!(await effet("jouerKO", t.obj))) for (let x = 0; x < 1; x += 0.1) { t.obj.scale.multiplyScalar(0.85); await pause(30); }
  retirerLibere(t.obj); t.obj.visible = false;
  t.vivant = false;
  verifCombat(cb);
  majFichesDuo();
  const vaincu = t.c;
  if (t.cote === "adv") {
    if (cb.mode === "sauvage") await dire(`${nomDuo(t)} est K.-O. et s'en va se reposer.`, 1300);
    else await dire(`${nomDuo(t)} est K.-O.`, 1100);
    // l'expérience va aux deux créatures qui combattent
    for (const m of vivantsDuo("moi")) { await gagnerXp(m.c, vaincu, m); verifCombat(cb); }
    if (cb.reste.length) { // la personne envoie la suivante à la même place
      const nouvelle = cb.reste.shift();
      cb.sl[t.id] = creerPlaceDuo(t.id, nouvelle);
      noterVue(nouvelle.nom); histoire("vue", nouvelle.nom);
      syncDuo(); majFichesDuo();
      await dire(`${cb.dresseur ? cb.dresseur.nom : "L'adversaire"} envoie ${nouvelle.nom} !`, 1100);
    } else if (!vivantsDuo("adv").length) cb.issue = "gagne";
  } else {
    await dire(`${nomDuo(t)} est K.-O.`, 1200);
    if (typeof gagnerAmitie === "function") gagnerAmitie(vaincu, "ko");
    const banc = enBancDuo();
    if (banc.length) {
      const nouvelle = banc[0];
      cb.sl[t.id] = creerPlaceDuo(t.id, nouvelle);
      syncDuo(); majFichesDuo();
      try { const s2 = son(); if (s2 && sonActive) s2.cri(nouvelle.nom); } catch (e) { /* rien */ }
      await dire(`Vas-y, ${nomDuo(cb.sl[t.id])} !`, 900);
    } else if (!vivantsDuo("moi").length) cb.issue = "perdu";
  }
}
async function victoireDuo() {
  const cb = combat;
  for (const m of vivantsDuo("moi")) { m.act = "joie"; m.t0 = performance.now() / 1000; }
  if (cb.mode === "sauvage" && cb.sauvage) retirerSauvage(cb.sauvage);
  if (typeof compter === "function") compter(partie, "combatsGagnes");
  if (typeof evenementMission === "function") evenementMission("combat", { zone: zoneCourante, mode: combat && combat.mode });
  if (typeof gagnerAmitie === "function") for (const m of vivantsDuo("moi")) gagnerAmitie(m.c, "combat");
  if (cb.mode === "sauvage" && typeof recompenseCombat === "function") {
    const niv = Math.max(...IDS_ADV.map(i => cb.sl[i].c.niv));
    const p = recompenseCombat(niv, false) * 2;
    partie.pieces += p;
    if (typeof compter === "function") compter(partie, "piecesGagnees", p);
    await dire(`Tu trouves ${p} pièces.`, 900);
  }
  if (typeof ajouterAuJournal === "function" && cb.mode === "sauvage") ajouterAuJournal("Tu as battu deux créatures sauvages en duo.");
  await trophees();
  histoire("combatGagne");
  finCombat(true);
}
async function defaiteDuo() {
  await dire("Toute ton équipe est épuisée… Tu rentres vite à la maison pour la soigner.", 2000, true);
  for (const c of partie.equipe) c.pv = stats(c).pv;
  if (grotteActive && typeof sortirGrotte === "function") { try { sortirGrotte(); } catch (e) { /* rien */ } grotteActive = null; montrerDehors(); }
  const mx = monde.maison.x, mz = monde.maison.z + 3;
  joueur.position.set(mx, sol(mx, mz), mz);
  finCombat(false);
}

// ----- un panier (créatures sauvages seulement : jamais contre une personne) -----
async function panierDuo(p) {
  const cb = combat;
  if (cb.mode !== "sauvage" || partie.paniers <= 0) return;
  const cible = cb.sl[p.cibleId] && cb.sl[p.cibleId].vivant ? cb.sl[p.cibleId] : vivantsDuo("adv")[0];
  if (!cible) return;
  partie.paniers--;
  const adv = cible.c, st = stats(adv);
  sonEffet("panier");
  await dire(`Tu lances un panier vers ${adv.nom}…`, 700);
  const reussi = Math.random() < Math.min(0.95, 0.15 + 0.75 * (1 - adv.pv / st.pv));
  const depart = p.s.obj.position.clone(); depart.y += 1.2;
  if (!(await effet("jouerPanier", depart, cible.obj, reussi))) for (let i = 0; i < 3; i++) { await secouer(cible.obj); await pause(250); }
  verifCombat(cb);
  if (!reussi) { await dire(`${adv.nom} sort du panier !`, 1000); return; }
  cible.obj.visible = false; retirerLibere(cible.obj); cible.vivant = false;
  sonEffet("capture");
  adv.pv = Math.max(1, adv.pv);
  let lieu = "ton équipe";
  if (partie.equipe.length < 6) partie.equipe.push(adv);
  else { partie.enclos.push(adv); lieu = "l'enclos (ton équipe est complète)"; }
  noterCapturee(adv.nom); histoire("capture", adv.nom);
  if (typeof compter === "function") {
    compter(partie, "capturees");
    const si = initStats(partie);
    if (!si.especesCapturees.includes(adv.nom)) si.especesCapturees.push(adv.nom);
    if (adv.rare) compter(partie, "raresTrouvees");
  }
  if (typeof evenementMission === "function") evenementMission("capture", { nom: adv.nom });
  if (typeof ajouterAuJournal === "function") ajouterAuJournal(`Tu as attrapé ${adv.nom} (niv. ${adv.niv}).`);
  majFichesDuo();
  await dire(`Génial ! ${adv.nom} rejoint ${lieu} !`, 1500, true);
  if (!vivantsDuo("adv").length) {
    if (cb.sauvage) retirerSauvage(cb.sauvage);
    await trophees();
    cb.issue = "capture";
    finCombat(true);
  }
}

// ---------- 11. La boucle ----------

let pasDistance = 0;
const horloge = new THREE.Clock();
let courseLimite = 1;

// vrai si le mode de déplacement ne peut pas aller là (eau profonde à pied, eau pour le vélo, terre pour la barque…)
function interditPour(mode, x, z) {
  if (grotteActive) return false;   // dans une grotte (x >= 1000, hors de la carte) les murs sont des obstacles ; peutAller() refuserait tout (|x| > taille)
  return (mode === "barque" ? false : monde.dansLEau(x, z)) || (typeof peutAller === "function" && !peutAller(mode, x, z));
}
// une case permise la plus proche (anneaux de plus en plus grands) ; null si rien dans 90 m
function casePermiseProche(mode, x, z) {
  for (let r = 1.5; r <= 90; r += 1.5) {
    const n = Math.max(8, Math.round(r * 2));
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r;
      if (!interditPour(mode, cx, cz)) return { x: cx, z: cz };
    }
  }
  return null;
}
function deplacer(dt) {
  const { avance, tourne, court } = commande();
  cap += tourne * (reduit() ? 1.4 : 2.3) * dt;
  joueur.rotation.y = cap;
  animerPersonnage(joueur, !!avance && !grotteActive && (typeof modeActuel !== "function" || modeActuel() === "marche"), dt);
  if (typeof poserAccroupi === "function" && typeof approcheAccroupi === "function") poserAccroupi(joueur, approcheAccroupi(), dt, reduit());   // personnage.js / approche.js : pose accroupie
  const p = joueur.position;
  if (typeof modeActuel === "function" && modeActuel() === "monture" && !monturePossible()) {
    changerMode("marche"); majCompagnon(); messageTemporaire("Ta monture ne peut plus te porter : tu marches.");
  }
  const mode = grotteActive ? "marche" : typeof modeActuel === "function" ? modeActuel() : "marche";
  // déjà sur une case interdite (chargement, changement de mode) : on replace le joueur tout près
  let sansRefuge = false;
  if (!grotteActive && interditPour(mode, p.x, p.z)) {
    if (refugeRate && refugeRate.mode === mode && Math.hypot(refugeRate.x - p.x, refugeRate.z - p.z) < 30) sansRefuge = true;
    else {
      const c = casePermiseProche(mode, p.x, p.z);
      if (c) { p.x = c.x; p.z = c.z; refugeRate = null; } else { refugeRate = { mode, x: p.x, z: p.z }; sansRefuge = true; }
    }
  }
  if (!avance) { p.y = (mode === "barque") ? monde.niveauEau(p.x, p.z) : sol(p.x, p.z); return; }
  const v = (avance > 0 ? (court ? 16 : 9) : 5) * dt * avance * (typeof vitesseDeplacement === "function" ? vitesseDeplacement(mode) : 1) * (typeof approcheVitesse === "function" ? approcheVitesse(mode) : 1);   // approche.js : accroupi = plus lent
  const ox = p.x, oz = p.z;
  let nx = ox + Math.sin(cap) * v, nz = oz + Math.cos(cap) * v;
  const lim = monde.taille - 3;
  if (!grotteActive) { nx = Math.max(-lim, Math.min(lim, nx)); nz = Math.max(-lim, Math.min(lim, nz)); }
  // les obstacles (grille de recherche) : on repousse le joueur hors des cercles
  for (let passe = 0; passe < 2; passe++) {
    for (const o of (grotteActive && typeof obstaclesGrotte === "function" ? obstaclesGrotte() : obstaclesAutour(nx - 1, nz - 1, nx + 1, nz + 1))) {
      const dx = nx - o.x, dz = nz - o.z, min = o.r + 0.5, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-8) { const l = Math.sqrt(d2); nx = o.x + dx / l * min; nz = o.z + dz / l * min; }
    }
  }
  // pas d'eau profonde : on glisse le long de la berge
  // (si aucun endroit permis n'est proche, le joueur reste libre de bouger : il ne peut pas être bloqué pour toujours)
  const interdit = (x, z) => interditPour(mode, x, z);
  if (!sansRefuge && interdit(nx, nz)) {
    if (!interdit(nx, oz)) nz = oz;
    else if (!interdit(ox, nz)) nx = ox;
    else { nx = ox; nz = oz; }
  }
  const parcouru = Math.hypot(nx - ox, nz - oz);
  p.x = nx; p.z = nz;
  p.y = (mode === "barque" ? monde.niveauEau(nx, nz) : sol(nx, nz)) + (mode === "marche" && !reduit() ? Math.abs(Math.sin(performance.now() / 90)) * 0.1 : 0);
  pasDistance += parcouru;
  if (pasDistance > 2.4) { pasDistance = 0; sonEffet("pas"); }
  if (typeof gagnerAmitie === "function") {
    pasCompte += parcouru;
    if (pasCompte > 100) { pasCompte = 0; const c = partie.equipe.find(x => x.pv > 0); if (c) gagnerAmitie(c, "marche"); }
  }
}
let refugeRate = null;
let pasCompte = 0, explorationPrete = false;

// la caméra : derrière le joueur à hauteur d'épaule, ou à ses yeux (touche V)
const regard = new THREE.Vector3(), voulu = new THREE.Vector3();
let cameraPrete = false, combatCameraPrete = false;
const MARGE_CAM_BATIMENT = 1.1;
function distanceLibre(de, vers) {
  // le long du segment de -> vers (en plan), jusqu'où la caméra peut aller sans entrer dans un bâtiment ou un arbre (0 à 1)
  const dx = vers.x - de.x, dz = vers.z - de.z, a = dx * dx + dz * dz;
  let tMin = 1;
  if (a < 1e-9) return 1;
  for (const o of obstaclesAutour(de.x - 1, de.z - 1, vers.x + 1, vers.z + 1)) {
    if (!o.cam) continue;
    const fx = de.x - o.x, fz = de.z - o.z, r = o.cam + (o.r >= 2 ? MARGE_CAM_BATIMENT : 0);   // Codeur 440 : les bâtiments (cercles d'au moins 2 m) ont une marge de plus : plus de caméra collée au mur ni sous l'avant-toit
    const b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - r * r;
    if (c < 0) continue; // le joueur est déjà dans la zone : on ne peut rien rapprocher de plus
    const disc = b * b - 4 * a * c;
    if (disc < 0) continue;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    if (t >= 0 && t < tMin) tMin = t;
  }
  return tMin;
}
// Avatar un peu transparent quand la caméra est tout près (ou près du potager / de la table de la pépinière, pour ne pas cacher les carrés et les pots).
// Les matières du personnage sont partagées : on clone celle de chaque morceau du joueur, seulement quand il faut de la transparence.
let fonduJ = 1, jardinPos = null, jardinTest = 0;
function fonduJoueur(op) {
  if (op >= 0.99 && fonduJ >= 0.99) return;
  fonduJ = op;
  joueur.traverse(o => {
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
    const u = o.userData;
    if (op >= 0.99) { if (u.matOrig) { o.material = u.matOrig; } return; }
    if (!u.matOrig || (o.material !== u.matFondu && o.material !== u.matOrig)) { u.matOrig = o.material; u.matFondu = o.material.clone(); u.matFondu.transparent = true; }
    u.matFondu.opacity = op; o.material = u.matFondu;
  });
}
function prochePotagerOuTable(p) {
  try {
    if (!jardinPos && performance.now() > jardinTest) {
      jardinTest = performance.now() + 3000;
      const a = typeof potagerEssais === "function" && potagerEssais(), b = typeof pepiniereEssais === "function" && pepiniereEssais();
      const c = typeof compostEssais === "function" && compostEssais();   // compost.js : bac et poubelle de tri, même règle
      if (a && a.pos && b && b.table && c && c.posBac && c.posTri) {
        jardinPos = [a.pos, b.table, c.posBac, c.posTri];
        const h = typeof herbesEssais === "function" && herbesEssais();   // herbes.js : le coin des herbes, même règle (Codeur 203)
        if (h && h.pos) jardinPos.push(h.pos);
      }
    }
    return !!jardinPos && jardinPos.some(q => Math.hypot(p.x - q.x, p.z - q.z) < 7.5);
  } catch (e) { return false; }
}
const regardCalme = { v: new THREE.Vector3(), pret: false }, rcA = new THREE.Vector3(), rcB = new THREE.Vector3();
function placerCamera(dt) {
  if (typeof viseurCamera === "function" && viseurCamera(dt)) { fonduJoueur(1); return; }   // viseur.js : zoom doux et photo souvenir
  const p = joueur.position, fx = Math.sin(cap), fz = Math.cos(cap);
  const gj = sol(p.x, p.z);
  if (premierePersonne || grotteActive) {
    if (grotteActive) joueur.visible = false;
    fonduJoueur(1);
    voulu.set(p.x + fx * 0.25, gj + 1.75, p.z + fz * 0.25);
    camera.position.copy(voulu);
    regard.set(voulu.x + fx * 10, voulu.y + (inclinaison - 0.1) * 10, voulu.z + fz * 10);
    camera.lookAt(regard);
    return;
  }
  const fc = facteurCamera(), calme = reduit();
  const haut = (2.5 + (inclinaison - 0.1) * 3) * (0.55 + 0.45 * fc) - (typeof approcheCameraBas === "function" ? approcheCameraBas() : 0);   // approche.js : un peu plus bas si accroupi
  voulu.set(p.x - fx * 5 * fc, gj + Math.max(0.6, haut), p.z - fz * 5 * fc);
  const t = distanceLibre(p, voulu);
  let rapide = false;
  if (t < 1) { // un obstacle gêne : on rapproche la caméra du joueur
    const k = Math.max(0.15, t - 0.06);
    voulu.set(p.x - fx * 5 * fc * k, gj + 1.8 + (haut - 1.8) * k, p.z - fz * 5 * fc * k);
    rapide = true;
  }
  if (!cameraPrete || rapide) { camera.position.lerp(voulu, cameraPrete ? Math.min(1, dt * (calme ? 5 : 14)) : 1); cameraPrete = true; }
  else camera.position.lerp(voulu, Math.min(1, dt * (calme ? 2.5 : 6)));
  // Codeur 440 : le lissage peut frôler un bâtiment : on repousse la caméra hors de la zone élargie (au plus à la distance du joueur : il longe parfois le mur)
  for (const o of obstaclesAutour(camera.position.x - 1, camera.position.z - 1, camera.position.x + 1, camera.position.z + 1)) {
    if (!o.cam || o.r < 2) continue;
    const R = Math.min(o.cam + MARGE_CAM_BATIMENT, Math.hypot(p.x - o.x, p.z - o.z)), cx = camera.position.x - o.x, cz = camera.position.z - o.z, d2 = cx * cx + cz * cz;
    if (d2 >= R * R || d2 < 1e-8 || R < o.r) continue;
    const l = Math.sqrt(d2); camera.position.x = o.x + cx / l * R; camera.position.z = o.z + cz / l * R;
  }
  // la caméra ne passe jamais sous le sol
  const gc = sol(camera.position.x, camera.position.z) + 0.7;
  if (camera.position.y < gc) camera.position.y = gc;
  regard.set(p.x + fx * 3, gj + 1.5, p.z + fz * 3);
  if (calme) {   // le regard suit plus lentement : la vue tourne doucement
    if (!regardCalme.pret || !cameraPrete) { regardCalme.v.copy(regard); regardCalme.pret = true; }
    else {   // vitesse de rotation limitée (la vue tourne d'au plus 1,5 radian par seconde, rattrapage doux si le retard dépasse 0,5 radian)
      const cp = camera.position;
      rcA.copy(regardCalme.v).sub(cp); rcB.copy(regard).sub(cp);
      const ang = rcA.angleTo(rcB);
      if (ang > 1e-4) {
        const pas = Math.max(Math.min(ang * Math.min(1, dt * 3), 1.5 * dt), ang - 0.5);
        rcA.lerp(rcB, Math.min(1, pas / ang)).normalize().multiplyScalar(rcB.length());
        regardCalme.v.copy(cp).add(rcA);
      }
    }
    camera.lookAt(regardCalme.v);
  } else { regardCalme.pret = false; camera.lookAt(regard); }
  const dc = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
  joueur.visible = dc > 2.2; // caméra collée au joueur : on le cache
  // un peu transparent de près (40 % à 2,2 m, 100 % à 3,8 m), et à 55 % près du potager / de la table pour laisser voir les carrés et les pots
  let op = Math.min(1, 0.4 + 0.6 * Math.max(0, (dc - 2.2) / 1.6));
  if (dc < 6 && prochePotagerOuTable(p)) op = Math.min(op, 0.55);
  fonduJoueur(op);
}

const tmpCible = new THREE.Vector3();
let joieJusqua = 0, jxPrec = 0, jzPrec = 0;
function criCompagnon() {   // petit cri joyeux de la créature qui nous suit
  try { const s2 = son(), c = partie && partie.equipe && partie.equipe.find(x => x.pv > 0); if (s2 && sonActive && c) s2.cri(c.nom, { contexte: "joie" }); } catch (e) { /* rien */ }
}
function criSauvage(nom) {   // une créature sauvage nous remarque : un petit cri, au plus un toutes les quelques secondes
  try { const s2 = son(); if (s2 && sonActive && !combat) return s2.cri(nom, { contexte: "approche" }); } catch (e) { /* rien */ }
  return false;
}
function joieCompagnon(s) { joieJusqua = performance.now() / 1000 + (s || 3.5); criCompagnon(); }   // petit saut de joie (victoire, capture, observation réussie)
// gestes d'amitié : immo = temps sans bouger du joueur, assis = 0 (debout) à 1 (assis / posé / qui tourne doucement), vit = vitesse de la créature
const CG = { immo: 0, jx: 0, jz: 0, assis: 0, vit: 0 };
function distAmitie() {   // plus l'amitié est haute, plus la créature reste près du joueur (3,2 m à 1,3 m)
  const c = partie && partie.equipe && partie.equipe.find(x => x.pv > 0);
  const a = c && typeof c.amitie === "number" ? c.amitie : 70;
  return 3.2 - 1.9 * Math.max(0, Math.min(1, a / 255));
}
function animerCompagnon(o, bouge, t) {
  let a = "repos", v = 1;
  if (t < joieJusqua) a = "joie";
  else if (!grotteActive && monde.dansLEau(o.position.x, o.position.z)) a = "nage";
  else if (bouge) { a = "marche"; v = Math.max(0.8, Math.min(1.8, 0.8 + CG.vit * 0.25)); }   // elle trotte plus vite quand elle rattrape le joueur
  if (a === "marche" && typeof modeActuel === "function" && modeActuel() === "monture" && monturePossible()) v = 1.3;
  animerModele(o, t, a, v);
  const u = o.userData.anim;
  if (u && CG.assis > 0.02 && a === "repos") {
    const s = CG.assis, m = u.mode;
    if (m === "oiseau") { u.g.position.y -= 0.04 * u.esc * s; _animS(u, "corps", 1, 1 - 0.1 * s, 1); _anBattre(u, 0, 0.02, true); }
    else if (m === "poisson" || m === "serpent" || m === "meduse" || m === "nautile") { /* tourne doucement : voir majCompagnonPos */ }
    else {
      u.g.rotation.x = -0.32 * s; u.g.position.y -= 0.1 * u.esc * s;
      _animPaire(u, "patteAr", -0.9 * s, 0, 0); _animS(u, "corps", 1, 1 - 0.05 * s, 1);
      const th = u.idx.tete; if (th) th.g.rotation.x += 0.3 * s;
    }
  } else if (u) u.g.rotation.x = 0;
}
function majCompagnonPos(dt) {
  if (!compagnon) return;
  if (typeof viseurCompagnonPris === "function" && viseurCompagnonPris()) return;   // photo souvenir : viseur.js place la créature à côté du joueur
  const o = compagnon.objet;
  // le joueur bouge-t-il ? sinon on compte le temps d'immobilité
  const bj = Math.hypot(joueur.position.x - CG.jx, joueur.position.z - CG.jz) > 0.004;
  CG.jx = joueur.position.x; CG.jz = joueur.position.z;
  // temps réel écoulé (plafonné à 1 s) : à 8 images par seconde, dt est plafonné à 0,05 s et le compagnon mettrait plus de 10 s à s'asseoir
  const tReel = performance.now() / 1000, dtReel = Math.min(1, Math.max(dt, tReel - (CG.tr || tReel))); CG.tr = tReel;
  if (bj) CG.immo = 0; else CG.immo += dtReel;
  const d = distAmitie();
  // derrière le joueur, un peu sur le côté pour ne pas cacher la vue
  tmpCible.set(joueur.position.x - Math.sin(cap) * d - Math.cos(cap) * d * 0.45, 0, joueur.position.z - Math.cos(cap) * d + Math.sin(cap) * d * 0.45);
  if (!grotteActive && monde.dansLEau(tmpCible.x, tmpCible.z)) tmpCible.set(joueur.position.x, 0, joueur.position.z);
  const ax = o.position.x, az = o.position.z;
  const proche = Math.hypot(ax - joueur.position.x, az - joueur.position.z) < d + 2.5;
  const veutAssis = CG.immo > 5 && proche && performance.now() / 1000 >= joieJusqua && !(!grotteActive && monde.dansLEau(ax, az));
  CG.assis += ((veutAssis ? 1 : 0) - CG.assis) * Math.min(1, dt * 3);
  const loin = Math.hypot(tmpCible.x - ax, tmpCible.z - az) > 6;
  const k = Math.min(1, dt * (loin ? 6.5 : 4));
  if (!veutAssis) { o.position.x += (tmpCible.x - ax) * k; o.position.z += (tmpCible.z - az) * k; }
  o.position.y = sol(o.position.x, o.position.z);
  if (typeof modeActuel === "function" && modeActuel() === "monture" && monturePossible()) {
    CG.assis = 0;
    o.position.set(joueur.position.x, sol(joueur.position.x, joueur.position.z), joueur.position.z); o.rotation.y = cap;
    if (!o.userData.hMont) o.userData.hMont = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y;
    joueur.position.y += o.userData.hMont * 0.7;
    const bm = Math.hypot(joueur.position.x - jxPrec, joueur.position.z - jzPrec) > 0.004;
    jxPrec = joueur.position.x; jzPrec = joueur.position.z;
    animerCompagnon(o, bm, performance.now() / 1000);
    return;
  }
  const dep = Math.hypot(o.position.x - ax, o.position.z - az);
  CG.vit = dt > 0 ? dep / dt : 0;
  const bouge = dep > 0.002;
  const u = o.userData.anim, aquatique = u && (u.mode === "poisson" || u.mode === "serpent" || u.mode === "meduse" || u.mode === "nautile");
  if (bouge) o.lookAt(joueur.position.x, o.position.y, joueur.position.z);
  else if (CG.assis > 0.5 && aquatique) o.rotation.y += dt * 0.7;                  // un poisson tourne doucement sur place
  else if (CG.assis > 0.5) { const l = o.rotation.y, n = Math.atan2(joueur.position.x - o.position.x, joueur.position.z - o.position.z); o.rotation.y = l + Math.atan2(Math.sin(n - l), Math.cos(n - l)) * Math.min(1, dt * 4); }   // se tourne doucement vers le joueur
  animerCompagnon(o, bouge, performance.now() / 1000);
}

const cbB = new THREE.Vector3(), cbPm = new THREE.Vector3(), cbPa = new THREE.Vector3(), cbD = new THREE.Vector3();
const cbQ = new THREE.Quaternion(), cbBox = new THREE.Box3(), cbV = new THREE.Vector3();   // Codeur 324 : mesure de la forme de ma créature pour la caméra de combat
let vueDecalee = 0, cb329H = -1, CB329_ZOOM = 1.18, cbZoom = 1, cbMes = 0;
const cbPr = new THREE.Vector3();
// Codeur 382 : une fonction maj* optionnelle qui lance une exception ne doit pas figer le jeu : l'erreur est notée UNE fois, le rendu continue
const msureVu = {};
function msure(nom, f, ...a) { try { f(...a); } catch (e) { if (!msureVu[nom]) { msureVu[nom] = 1; console.error("[" + nom + "]", e); } } }
function boucle() {
  requestAnimationFrame(boucle);
  if (!pret) return;   // pendant le chargement l'écran est caché : on ne dessine rien (grosse économie)
  const dt = Math.min(horloge.getDelta(), 0.05);
  const t = performance.now() / 1000;
  if (etat === "arene" && typeof majArene === "function") { majArene(dt); return; }   // arene.js (Codeur 261) : l'arène dessine elle-même
  majCoins();
  if (typeof majQualiteAuto === "function") majQualiteAuto(dt);
  if (typeof majMission === "function") majMission(dt);
  if (typeof majObservation === "function") majObservation(dt);
  if (etat !== vieuxEtat) {
    if (etat === "pre" && vieuxEtat !== "combat" && vieuxEtat !== "depart" && vieuxEtat !== "chargement") { rafraichirEgarees(); majEquipe(); majCompagnon(); }
    vieuxEtat = etat;
  }
  // en combat, on remonte l'image de 14 % : ma créature ne passe plus derrière la boîte de message et les boutons
  const decale = etat === "combat" ? (window.innerHeight < 520 && window.innerWidth > window.innerHeight * 1.6 ? 0.17 : 0.14) : 0;   // Codeur 324 : téléphone en paysage, les boutons occupent le bas : l image monte davantage pour que ma créature reste visible au-dessus de la question
  if (decale !== vueDecalee || (decale && (camera.view && camera.view.fullHeight !== window.innerHeight))) {
    vueDecalee = decale;
    if (decale) camera.setViewOffset(window.innerWidth, window.innerHeight, 0, Math.round(window.innerHeight * decale), window.innerWidth, window.innerHeight);
    else camera.clearViewOffset();
  }
  // Codeur 315 : en combat, le conseil (conseils.js) passe en haut de l'écran : il ne couvre plus ma créature
  if (document.body) document.body.classList.toggle("cb315", etat === "combat");
  // Codeur 329 : paysage bas, hauteur du menu sans la question (le conseil se pose juste au-dessus des attaques, à la place de la question)
  if (etat === "combat" && document.body) { const bc = document.getElementById("bas-combat"), mq = document.getElementById("message"); if (bc && mq) { const h = Math.max(0, bc.offsetHeight - mq.offsetHeight - 4); if (h !== cb329H) { cb329H = h; document.body.style.setProperty("--cb329", (h + 6) + "px"); } } }
  if (etat === "combat") {
    if (!grotteActive) ambiance.maj(dt, t, arene.position);
    // derrière l'épaule de ma créature, qui regarde l'adversaire (2 contre 2 : un peu plus loin et plus haut, pour voir les quatre)
    const a = arene.position, duo = combat && combat.duo;
    const moi = combat && combat.objets.moi, adv = combat && combat.objets.adv;
    const hm0 = moi ? moi.userData.h : 1.5, ha = adv ? adv.userData.h : 1.5;
    // Codeur 298 : cadre les DEUX combattants. Un grand modèle (Colossium, Titanor, Majestueux) contre un petit : la caméra se décale de côté (vue de 3/4), reste plus basse, et vise entre les deux
    const grand = Math.max(hm0, ha), petit = Math.min(hm0, ha), ecart = grand > 3.5 && grand > 1.8 * petit;
    const hm = hm0 > 4 ? 4 + (hm0 - 4) * 0.9 : hm0;
    const c = Math.cos(arene.rotation.y), s = Math.sin(arene.rotation.y);
    const monde2 = (v, out) => out.set(a.x + v.x * c + v.z * s, a.y + v.y, a.z - v.x * s + v.z * c);
    const pm = monde2(POS_COMBAT[duo ? "cM" : "moi"], cbPm), pa = monde2(POS_COMBAT[duo ? "cA" : "adv"], cbPa);
    const d = cbD.copy(pa).sub(pm).setY(0).normalize();
    let poidsMoi = 0.22;   // Codeur 324 : part de ma créature dans le point visé (0 = l'adversaire, 1 = moi)
    // écran étroit (téléphone en portrait) : on recule et on monte pour garder les deux créatures entières
    const kAsp = duo ? Math.min(3.2, Math.max(1, 1.3 / Math.max(0.2, window.innerWidth / window.innerHeight))) : 1;
    if (duo) voulu.set(pm.x - d.x * (7.2 + hm * 0.8) * kAsp - d.z * 1.2, a.y + (4.4 + hm * 0.8) * (1 + (kAsp - 1) * 0.6), pm.z - d.z * (7.2 + hm * 0.8) * kAsp + d.x * 1.2);
    else {
      const hc = Math.max(hm, ha > 4 ? ha * 0.6 : 0);   // si c'est l'adversaire qui est géant : on recule aussi un peu
      poidsMoi = 0.22;
      let recul = 6 + hc * 0.85, haut = 3.3 + hc * 0.6, cote = ecart ? 3 + grand * 1.1 : 3.4;
      // Codeur 324 : l'angle de la caméra dépend de la FORME de ma créature (boîte englobante) pour qu'on voie son profil / son visage et pas un disque de dos.
      // Rond (largeur ~ hauteur) : très de côté et plus haut ; long (profondeur > largeur) : de profil ; large / ailé : de 3/4 ; haut et mince : un peu de côté. Sur écran étroit (portrait) l'angle reste plus faible pour garder les deux créatures dans le cadre.
      if (!ecart && hm0 <= 6 && moi && moi.userData.w) {
        const u = moi.userData;
        // la boîte est remesurée en direct (certains modèles se complètent après leur pose), modèle remis de face le temps de la mesure, au plus 2 fois par seconde
        if (!u.tBoite || t - u.tBoite > 0.5) {
          u.tBoite = t; const q = cbQ.copy(moi.quaternion); moi.quaternion.set(0, 0, 0, 1); moi.updateMatrixWorld(true);
          const bs = cbBox.setFromObject(moi).getSize(cbV); if (bs.y > 0.05) { u.hv = bs.y; u.wv = bs.x; u.pv = bs.z; }
          moi.quaternion.copy(q); moi.updateMatrixWorld(true);
        }
        const lh = u.hv || u.h, lw = u.wv || u.w, lp = u.pv || u.pr, lg = Math.max(lw, lp), rond = lg / Math.max(0.1, lh) >= 0.85;
        const asp = window.innerWidth / window.innerHeight, thMax = 28 + 47 * Math.min(1, Math.max(0, (asp - 0.45) / 0.9));
        const th = Math.min(thMax, rond ? 72 : lp > lw * 1.25 ? 75 : lw > lp * 1.25 ? 55 : 45) * Math.PI / 180;
        const R = Math.hypot(recul, cote) * (rond ? 0.92 : 1) * (1 + 0.1 * Math.max(0, lg - 2)) * (asp < 1 ? 1 + (1 - asp) * 0.3 : 1);   // plus grande = un peu plus loin
        poidsMoi = Math.min(0.7, 0.22 + 0.28 * Math.sin(th) + (asp < 1 ? (1 - asp) * 0.5 : 0));   // de côté, on vise le milieu entre les deux : ma créature n'est pas coupée à gauche de l'écran
        recul = R * Math.cos(th); cote = R * Math.sin(th); if (rond) haut += 0.5 + (1 - Math.min(1, asp)) * 0.8;
      }
      voulu.set(pm.x - d.x * recul - d.z * cote, a.y + haut, pm.z - d.z * recul + d.x * cote);
      // Codeur 307 : c'est MA créature qui est géante (Colossium 13 m, Titanor 8 m) : derrière elle on ne verrait que son dos et pas l'adversaire.
      // La caméra passe sur le côté, un peu du côté de l'adversaire (vue de 3/4 face), assez loin pour garder la tête entière
      if (hm0 > 6) {
        const cote2 = 4 + grand * 1.7, dOff = cote2 * (0.45 + 0.5 * (1 - Math.min(1, ha / grand)));
        voulu.set(pm.x + d.x * dOff - d.z * cote2, a.y + 3.3 + grand * 0.7, pm.z + d.z * dOff + d.x * cote2);
      }
    }
    // Codeur 329 : la caméra recule autour du point visé quand ma créature ne tient pas dans le cadre.
    // Paysage bas (téléphone couché) : les créatures n'ont que la partie haute de l'écran, recul fixe. Portrait : on mesure en direct les bouts de ma créature (axe long, tête et queue) et on recule jusqu'à ce qu'elle tienne (Chartroi, 6 m, n'est plus coupé à gauche).
    const paysBas = window.innerHeight < 520 && window.innerWidth > window.innerHeight * 1.6, portrait = window.innerWidth < window.innerHeight * 0.8;
    if (portrait && !duo && moi && moi.userData.w && (!cbMes || t - cbMes > 0.35)) {
      cbMes = t; const u = moi.userData, W = window.innerWidth, lw = u.wv || u.w, lp = u.pv || u.pr, lg = Math.max(lw, lp), hv = u.hv || u.h;
      moi.getWorldQuaternion(cbQ); moi.getWorldPosition(cbB);
      cbV.set(lp > lw ? 0 : 1, 0, lp > lw ? 1 : 0).applyQuaternion(cbQ).multiplyScalar(lg / 2);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9;
      for (const sg of [-1, 1]) for (const yy of [0, hv]) { cbPr.set(cbB.x + cbV.x * sg, cbB.y + yy, cbB.z + cbV.z * sg).project(camera); const px = (cbPr.x + 1) / 2 * W, py = (1 - cbPr.y) / 2 * window.innerHeight; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); }
      if (x0 < 14 || x1 > W - 14 || y0 < 112) cbZoom = Math.min(2.6, cbZoom * 1.12);
      else if (cbZoom > 1 && x0 > 60 && x1 < W - 60 && y0 > 150) cbZoom = Math.max(1, cbZoom / 1.05);
    }
    const kz = (paysBas ? (hm0 > 6 ? CB329_ZOOM * 1.3 : CB329_ZOOM) : 1) * (portrait && !duo ? cbZoom : 1);
    if (kz !== 1 && !duo) {
      const vx = hm0 > 6 ? pm.x + (pa.x - pm.x) * 0.5 : pa.x + (pm.x - pa.x) * (ecart ? 0.12 : poidsMoi), vz = hm0 > 6 ? pm.z + (pa.z - pm.z) * 0.5 : pa.z + (pm.z - pa.z) * (ecart ? 0.12 : poidsMoi);
      voulu.x = vx + (voulu.x - vx) * kz; voulu.z = vz + (voulu.z - vz) * kz; voulu.y = a.y + (voulu.y - a.y) * kz;
    }
    fonduJoueur(1);
    if (!combatCameraPrete) { camera.position.copy(voulu); combatCameraPrete = true; }
    else camera.position.lerp(voulu, Math.min(1, dt * (reduit() ? 2 : 4)));
    if (duo) camera.lookAt((pm.x + pa.x * 1.6) / 2.6, a.y - 0.4 + ha * 0.3, (pm.z + pa.z * 1.6) / 2.6);
    else if (hm0 > 6) camera.lookAt(pm.x + (pa.x - pm.x) * 0.5, a.y - 0.4 + grand * 0.45, pm.z + (pa.z - pm.z) * 0.5);   // Codeur 307 : ma créature géante
    else if (ecart) camera.lookAt(pa.x + (pm.x - pa.x) * 0.12, a.y - 0.4 + grand * 0.25, pa.z + (pm.z - pa.z) * 0.12);   // vise entre les deux
    else camera.lookAt(pa.x + (pm.x - pa.x) * poidsMoi, a.y - 0.6 + ha * 0.3, pa.z + (pm.z - pa.z) * poidsMoi); // Codeur 315 : un peu vers ma créature (vue de 3/4) ; on vise un peu bas : les créatures restent au-dessus des boutons
    // Codeur 298 : les buissons du bord de l'arène qui sont près de la caméra (les grosses boules au premier plan) sont cachés
    for (const bu of aBuissons) { bu.getWorldPosition(cbB); bu.visible = Math.hypot(cbB.x - camera.position.x, cbB.z - camera.position.z) > 16; }
    if (duo) animerDuo(t);
    else for (const qui of ["moi", "adv"]) {
      const o = combat && combat.objets[qui];
      if (o && o.visible && !fxActifs) animerModele(o, t - combat.t0[qui], combat.act[qui], 1);
      if (o && o.visible && !fxActifs) o.scale.y = o.scale.x * (1 + Math.sin(t * 3 + (qui === "moi" ? 0 : 1.5)) * 0.03);
    }
    if (grotteActive && typeof majGrottes === "function") majGrottes(dt, t, joueur.position, camera);
  } else if (etat === "depart" || etat === "chargement") {
    if (typeof accueilMajCamera !== "function" || !accueilMajCamera(dt, t)) {   // accueil.js : vue lente sur l'étang ; sinon l'ancien tour du village
      camera.position.set(Math.sin(t * 0.15) * 25, sol(0, 0) + 14, Math.cos(t * 0.15) * 25 - 6);
      camera.lookAt(0, sol(0, 0) + 2, -6);
    }
    monde.maj(dt, t); monde.majTerrain(camera.position.x, camera.position.z); ambiance.maj(dt, t, camera.position);
  } else if (grotteActive) {
    if (etat === "pre") { deplacer(dt); majCompagnonPos(dt); placerCamera(dt); }
    if (typeof majGrottes === "function") msure("majGrottes", majGrottes, dt, t, joueur.position, camera);
    majSauvages(dt, t, joueur.position);
    majInvite(dt);
  } else {
    if (etat === "pre") {
      deplacer(dt);
      majCompagnonPos(dt);
      placerCamera(dt);
    }
    monde.maj(dt, t); monde.majTerrain(camera.position.x, camera.position.z);
    ambiance.maj(dt, t, joueur.position);
    majVillages(dt, t, joueur.position);
    if (typeof majTour === "function") msure("majTour", majTour, dt, t, joueur.position);
    majSauvages(dt, t, joueur.position);
    if (typeof majSaisons === "function") msure("majSaisons", majSaisons, dt, t, joueur.position);
    if (typeof majDecor === "function") msure("majDecor", majDecor, dt, t, joueur.position);
    if (typeof majExploration === "function") { definirCap(cap); majExploration(dt, t, joueur.position); }
    if (typeof majHerbier === "function") msure("majHerbier", majHerbier, dt, t, joueur.position);
    if (typeof majTraces === "function") msure("majTraces", majTraces, dt, t, joueur.position);
    if (typeof majCalendrier === "function") msure("majCalendrier", majCalendrier, dt, t, joueur.position);
    if (typeof majGardiens === "function") msure("majGardiens", majGardiens, dt, t, joueur.position);
    if (typeof majOrientation === "function") msure("majOrientation", majOrientation, dt, t, joueur.position);
    if (typeof majNuages === "function") msure("majNuages", majNuages, dt, t, joueur.position);   // nuages.js : nuages du ciel, bouton « Regarder le ciel », caméra qui se lève
    if (typeof majEtoiles === "function") msure("majEtoiles", majEtoiles, dt, t, joueur.position);   // etoiles.js : ciel étoilé la nuit
    if (typeof majRefuge === "function") msure("majRefuge", majRefuge, dt, t, joueur.position);
    if (typeof majPepiniere === "function") msure("majPepiniere", majPepiniere, dt, t, joueur.position);   // pepiniere.js
    if (typeof majMaree === "function") msure("majMaree", majMaree, dt, t, joueur.position);   // maree.js : la mer monte et descend
    if (typeof majCycle === "function") msure("majCycle", majCycle, dt, t, joueur.position);   // cycle.js : métamorphoses
    if (typeof majFeucamp === "function") msure("majFeucamp", majFeucamp, dt, t, joueur.position);   // feucamp.js : feu de camp du soir
    if (typeof majPotager === "function") msure("majPotager", majPotager, dt, t, joueur.position);   // potager.js : potager de saison
    if (typeof majCompost === "function") msure("majCompost", majCompost, dt, t, joueur.position);   // compost.js : compost et tri
    if (typeof majFerme === "function") msure("majFerme", majFerme, dt, t, joueur.position);   // ferme.js : animaux de la ferme
    if (typeof majAbeilles === "function") msure("majAbeilles", majAbeilles, dt, t, joueur.position);   // abeilles.js : pollinisateurs
    if (typeof majMeteo === "function") msure("majMeteo", majMeteo, dt, t, joueur.position);   // meteo.js : station météo
    if (typeof majEnergie === "function") msure("majEnergie", majEnergie, dt, t, joueur.position);   // energie.js : moulin, éolienne, lampes
    if (typeof majArbre === "function") msure("majArbre", majArbre, dt, t, joueur.position);   // arbre.js : le grand chêne
    if (typeof majSol === "function") msure("majSol", majSol, dt, t, joueur.position);   // sol.js : petites bêtes du sol
    if (typeof majMare === "function") msure("majMare", majMare, dt, t, joueur.position);   // mare.js : petites bêtes de l'eau
    if (typeof majCerfVolant === "function") msure("majCerfVolant", majCerfVolant, dt, t, joueur.position);   // cerfvolant.js : le cerf-volant (rien tant qu'on ne vole pas)
    if (typeof majGraines === "function") msure("majGraines", majGraines, dt, t, joueur.position);   // graines.js : graines voyageuses (rien hors saison)
    if (typeof majPluvio === "function") msure("majPluvio", majPluvio, dt, t, joueur.position);   // pluvio.js : pluviomètre du jardin
    if (typeof majArcEnCiel === "function") msure("majArcEnCiel", majArcEnCiel, dt, t, joueur.position);   // arcenciel.js : arc-en-ciel (seulement gouttes + soleil bas ; rien d'autre n'est créé)
    if (typeof majCailloux === "function") msure("majCailloux", majCailloux, dt, t, joueur.position);   // cailloux.js : les 5 roches du décor (visibles de près seulement)
    if (typeof majHerbes === "function") msure("majHerbes", majHerbes, dt, t, joueur.position);   // herbes.js : le coin des herbes (caché à plus de 60 m)
    if (typeof majRicochets === "function") msure("majRicochets", majRicochets, dt, t, joueur.position);   // ricochets.js : galets sur l'étang (rien tant qu'on ne joue pas)
    if (typeof majEmpreintes === "function") msure("majEmpreintes", majEmpreintes, dt, t, joueur.position);   // empreintes.js : pistes d'animaux près de l'étang
    if (typeof majAtelier === "function") msure("majAtelier", majAtelier, dt, t, joueur.position);   // atelier.js : atelier de réparation
    if (typeof majBiblio === "function") msure("majBiblio", majBiblio, dt, t, joueur.position);   // biblio.js : petite bibliothèque
    if (typeof majComptage === "function") msure("majComptage", majComptage, dt, t, joueur.position);   // comptage.js : comptage des oiseaux de l'hiver
    if (typeof majCadran === "function") msure("majCadran", majCadran, dt, t, joueur.position);   // cadran.js : cadran solaire
    if (typeof majPont === "function") msure("majPont", majPont, dt, t, joueur.position);   // pont.js : les ponts du ruisseau
    if (typeof majNocturne === "function") msure("majNocturne", majNocturne, dt, t, joueur.position);   // nocturne.js : balade du soir
    if (typeof majFetes === "function") msure("majFetes", majFetes, dt, t, joueur.position);   // fetes.js : fêtes du village
    if (typeof majApproche === "function") msure("majApproche", majApproche, dt, t, joueur.position);   // approche.js
    if (etat === "pre" && typeof majGuideSonore === "function") majGuideSonore(dt, joueur.position);
    majInvite(dt);
    majZoneEtMusique(dt);
  }
  rendu.render(scene, camera);
  if (typeof photoApresRendu === "function") photoApresRendu(rendu);
}

function commencer() {
  if (typeof accueilFin === "function") accueilFin();   // accueil.js : enlève les créatures de la vue, remet l'heure
  etat = "pre";
  const ps = partie && partie.pos, okPos = ps && isFinite(ps.x) && isFinite(ps.z) && Math.abs(ps.x) < monde.taille && Math.abs(ps.z) < monde.taille;
  const sx = okPos ? ps.x : monde.depart.x, sz = okPos ? ps.z : monde.depart.z;
  joueur.position.set(sx, sol(sx, sz), sz);
  appliquerLook(joueur, partie && partie.look);
  cap = okPos && isFinite(ps.cap) ? ps.cap : Math.PI; // on regarde vers la maison (au nord du départ)
  cameraPrete = false;
  majEquipe(); majCompagnon();
  if (compagnon) compagnon.objet.position.set(joueur.position.x + 1.5, sol(joueur.position.x + 1.5, joueur.position.z + 1.5), joueur.position.z + 1.5);
  rafraichirEgarees();
  if (typeof initExploration === "function" && !explorationPrete) { explorationPrete = true; initExploration(scene, monde); }
  if (typeof initMission === "function") initMission();
  if (partie && partie.conseilsDebut === true && !partie.premiereRencontre) {   // Codeur 321 : le départ regarde la première créature (la prairie), pas la maison
    const c1 = premiereRencontre();
    if (c1 && !okPos) cap = Math.atan2(c1.x - joueur.position.x, c1.z - joueur.position.z);
  }
  aide(aidePre());
}
// Codeur 291 (Poki, 30 premières secondes) : dans une NOUVELLE partie, une petite créature calme de la prairie est amenée à une douzaine de mètres devant le joueur,
// pour qu'une première rencontre arrive en moins d'une minute (avant : la plus proche était à 60 m). Une seule fois par partie ; rien n'est ajouté au monde (une créature existante est déplacée).
function premiereRencontre() {
  partie.premiereRencontre = true;
  try {
    if (typeof listeSauvages !== "function" || typeof s_placer !== "function") return;
    const L = listeSauvages().filter(s => s.milieu === "sol" && !s.grotte && !s.majest && !s.supergiga && !s.rare && !s.rare2 && s.niv <= 8 && s.caractere !== "timide" && !S_DEPARTS.includes(s.base));
    if (!L.length) return;
    const jx = joueur.position.x, jz = joueur.position.z, pref = L.filter(s => s.zone && (s.zone.element === "Plante" || s.zone.element === "Terre"));
    const c = (pref.length ? pref : L)[0];
    // Codeur 315 : 1er passage = loin des panneaux / actions de village / maison (sinon E ouvre le grand défi) ; 2e passage = comme avant (l'invite préfère alors la créature)
    for (let kk = 0; kk < 80; kk++) {
      const k = kk % 40, strict = kk < 40;
      const a = cap + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35, d = 12 + 4 * Math.floor(k / 10);
      const x = jx + Math.sin(a) * d, z = jz + Math.cos(a) * d;
      if (monde.dansLEau(x, z) || s_obstacle(x, z, 1.2) || Math.abs(x) > monde.taille - 5 || Math.abs(z) > monde.taille - 5) continue;
      // Codeur 298 : la créature doit être VISIBLE (pas derrière la maison) : rien sur le trajet joueur -> créature
      let degage = true;
      for (let q = 2; q < d; q += 2) if (s_obstacle(jx + Math.sin(a) * q, jz + Math.cos(a) * q, 2.2)) { degage = false; break; }
      if (!degage) continue;
      // Codeur 315 : jamais collée à un panneau, une action de village ou une maison (sinon E ouvre le grand défi)
      let proche = false;
      if (strict) for (const pn of panneaux) if (Math.hypot(x - pn.x, z - pn.z) < 7) { proche = true; break; }
      if (strict && !proche && typeof actionsVillages === "function") for (const q of actionsVillages()) if (Math.hypot(x - q.x, z - q.z) < q.r + 2) { proche = true; break; }
      if (strict && !proche && monde.maison && Math.hypot(x - monde.maison.x, z - monde.maison.z) < 7) proche = true;
      if (proche) continue;
      c.x = x; c.z = z; c.dom = { x, z }; c.y0 = monde.hauteurSol(x, z); c.etat = "repos"; c.cible = null; c.chrono = 3;
      s_placer(c, 0, 0);
      return c;
    }
  } catch (e) { /* la première rencontre est un petit plus : jamais une erreur */ }
}

async function demarrage() {
  try {
    if (typeof initMenu === "function") initMenu();
    await construireTout();
    poserCoinActivites();
    if (typeof poserBateau === "function") { try { poserBateau(scene, monde); } catch (e) { console.error(e); } }   // bateau.js (Codeur 390) : le bateau du port et son panneau
    if (typeof construirePanneauxNature === "function") { try { construirePanneauxNature(scene, monde); } catch (e) { console.error(e); } }
    if (typeof preparerOrientation === "function") { try { preparerOrientation(scene, monde); } catch (e) { console.error(e); } }   // orientation.js : repères, Lou, boussole (avant la grille : ce sont des obstacles)
    construireGrille(monde.obstacles);
    if (typeof construireHerbier === "function") { try { construireHerbier(scene, monde); } catch (e) { console.error(e); } }
    if (typeof construireTraces === "function") { try { construireTraces(scene, monde); } catch (e) { console.error(e); } }
    if (typeof construireRefuge === "function") { try { construireRefuge(scene, monde); } catch (e) { console.error(e); } }
    if (typeof construirePepiniere === "function") { try { construirePepiniere(scene, monde); } catch (e) { console.error(e); } }   // pepiniere.js
    if (typeof construireMaree === "function") { try { construireMaree(scene, monde); } catch (e) { console.error(e); } }   // maree.js
    if (typeof construireCycle === "function") { try { construireCycle(scene, monde); } catch (e) { console.error(e); } }   // cycle.js
    if (typeof construireFeucamp === "function") { try { construireFeucamp(scene, monde); } catch (e) { console.error(e); } }   // feucamp.js
    if (typeof construirePotager === "function") { try { construirePotager(scene, monde); } catch (e) { console.error(e); } }   // potager.js
    if (typeof construireCompost === "function") { try { construireCompost(scene, monde); } catch (e) { console.error(e); } }   // compost.js
    if (typeof construireFetes === "function") { try { construireFetes(scene, monde); } catch (e) { console.error(e); } }   // fetes.js
    if (typeof construireFerme === "function") { try { construireFerme(scene, monde); } catch (e) { console.error(e); } }   // ferme.js
    if (typeof construireAbeilles === "function") { try { construireAbeilles(scene, monde); } catch (e) { console.error(e); } }   // abeilles.js
    if (typeof construireMeteo === "function") { try { construireMeteo(scene, monde); } catch (e) { console.error(e); } }   // meteo.js
    if (typeof construireNocturne === "function") { try { construireNocturne(scene, monde); } catch (e) { console.error(e); } }   // nocturne.js
    if (typeof construireEnergie === "function") { try { construireEnergie(scene, monde); } catch (e) { console.error(e); } }   // energie.js
    if (typeof construireSol === "function") { try { construireSol(scene, monde); } catch (e) { console.error(e); } }   // sol.js
    if (typeof construireMare === "function") { try { construireMare(scene, monde); } catch (e) { console.error(e); } }   // mare.js
    if (typeof construireAtelier === "function") { try { construireAtelier(scene, monde); } catch (e) { console.error(e); } }   // atelier.js
    if (typeof construireArbre === "function") { try { construireArbre(scene, monde); } catch (e) { console.error(e); } }   // arbre.js (après l'atelier : il cherche une place libre loin de lui)
    if (typeof construireBiblio === "function") { try { construireBiblio(scene, monde); } catch (e) { console.error(e); } }   // biblio.js (après l'atelier et le chêne : place libre loin d'eux)
    if (typeof construireComptage === "function") { try { construireComptage(scene, monde); } catch (e) { console.error(e); } }   // comptage.js (après l'atelier et le chêne : il cherche une place libre loin d'eux)
    if (typeof construireCadran === "function") { try { construireCadran(scene, monde); } catch (e) { console.error(e); } }   // cadran.js (après tous les autres : place libre loin d'eux)
    if (typeof construireEmpreintes === "function") { try { construireEmpreintes(scene, monde); } catch (e) { console.error(e); } }   // empreintes.js (après la mare : ses pistes partent de la rive)
    if (typeof construireCerfVolant === "function") { try { construireCerfVolant(scene, monde); } catch (e) { console.error(e); } }   // cerfvolant.js (ne crée rien : seulement la scène et le monde)
    if (typeof construireGraines === "function") { try { construireGraines(scene, monde); } catch (e) { console.error(e); } }   // graines.js (après la pépinière et le décor : il cherche des places près des arbres)
    if (typeof construireArcEnCiel === "function") { try { construireArcEnCiel(scene, monde); } catch (e) { console.error(e); } }   // arcenciel.js
    if (typeof construireRicochets === "function") { try { construireRicochets(scene, monde); } catch (e) { console.error(e); } }   // ricochets.js (après la mare et les empreintes : il cherche un coin de la rive)
    if (typeof construirePluvio === "function") { try { construirePluvio(scene, monde); } catch (e) { console.error(e); } }   // pluvio.js (après le potager : il cherche une place libre près de lui)
    if (typeof construirePont === "function") { try { construirePont(scene, monde); } catch (e) { console.error(e); } }   // pont.js (après le cadran et tous les autres : place libre loin d'eux)
    if (typeof construireCailloux === "function") { try { construireCailloux(scene, monde); } catch (e) { console.error(e); } }   // cailloux.js (après le pont : le galet est posé sur la berge du ruisseau)
    if (typeof construireHerbes === "function") { try { construireHerbes(scene, monde); } catch (e) { console.error(e); } }   // herbes.js (après le potager, la pluvio et le pont : il cherche une place libre près du potager)
  } catch (e) {
    $("chargement-texte").textContent = "Erreur au chargement : " + e.message + " (recharge la page avec F5)";
    throw e;
  }
  try { sessionStorage.removeItem("rechargesWebGL"); } catch (e) { /* rien */ }
  $("chargement").classList.add("cache");
  if (typeof cacherChargement === "function") cacherChargement();
  partie = charger();
  if (typeof MONDES !== "undefined") { try { MONDES.accorder(partie); } catch (e) { console.error(e); } }   // Codeur 384 : le monde bâti doit être celui de la partie (un seul rechargement si besoin)
  pret = true;
  const direct = /[?&](direct|arene)=1/.test(location.search) || !!window.VOYAGE_ARRIVEE;   // Codeur 406 : après un voyage en bateau (bateau.js), on saute l'accueil ; // ?direct=1 : sans écran de démarrage (essais automatiques)
  if (typeof accueilMontrer === "function" && !direct) { etat = "depart"; accueilMontrer(partie); }
  else if (partie) { etat = "depart"; if (typeof initHistoire === "function") initHistoire(); $("depart").classList.add("cache"); commencer(); }
  else { etat = "depart"; ecranDepart(); }
}
partie = null;
demarrage();
boucle();

// points d'entrée des clics : le combat peut finir pendant leurs attentes
tour = protege(tour); changerCreature = protege(changerCreature); lancerPanier = protege(lancerPanier);
utiliserObjet = protege(utiliserObjet); fuir = protege(fuir);
