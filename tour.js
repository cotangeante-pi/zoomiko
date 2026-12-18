// tour.js : la TOUR DES DÉFIS (50 étages) et le MODE ENTRAÎNEMENT.
//
// INTERFACE (cinq globales, tout le reste est caché dans une fonction, aides internes préfixées w_) :
//   initTour(scene, monde)        construit la tour (pierre + drapeau) dans le village des hauteurs (à défaut le village du pré,
//                                 à défaut le premier village) de monde.villages, au sud-ouest de la place, loin des bâtiments de villages.js.
//                                 Utilise monde.hauteurSol(x,z) et monde.ajouterObstacles([{x,z,r,cam}]).
//   majTour(dt, t, joueurPos)     fait flotter le drapeau (seulement si le joueur est à moins de 110).
//   tourProche(joueurPos)         null, ou {texte: "Appuie sur E pour entrer dans la tour des défis", faire} (porte à < 3,5).
//                                 Renvoie null si une fenêtre (tour ou village) est ouverte.
//   ouvrirTour()                  ouvre la fenêtre de la tour (étage, meilleur étage, équipe adverse, « Combattre »).
//   ouvrirEntrainement()          ouvre le choix de l'entraînement (copies de ses créatures, même niveau, sans pièces, un peu d'XP).
// Fenêtre ouverte : etat = "tour" ; à la fermeture (Échap ou Fermer) l'état d'avant est remis.
//
// SAUVEGARDE : partie.tour = { etage (le prochain à combattre, 1 à 50), meilleur (étage le plus haut atteint) } ;
//   partie.stats.etageTour (si regles.js est là) = meilleur. Perdre garde l'étage. Un boss tous les 10 étages.
// COMBAT : globale lancerCombatDresseur(dresseur, surFin) (jeu.js), dresseur = {nom, phrase, equipe, recompense, insigne:null}.
//   Les pièces et l'XP sont donnés ici (comme villages.js) ; recompense est donc seulement indicative. Si la fonction
//   n'existe pas : message « Combat bientôt disponible ».
// Globales utilisées : THREE, partie, sauver, nouvelleCreature, stats, FICHE, equipeTour, recompenseTour, et si elles existent :
//   majEquipe, majCompagnon, initStats, verifierTrophees, pastille, xpPourNiveau.
(function () {
"use strict";

const W_ETAGES = 50;
const W_BOSS = {
  10: ["Gardien de pierre", "Bravo, quelle belle montée jusqu'ici ! Je suis le gardien du dixième étage, montre-moi ton courage !"],
  20: ["Gardienne du vent", "Tu respires fort, mais tu souris : j'aime ça ! Voyons ce que tes amis savent faire."],
  30: ["Maître des nuages", "Plus haut, on voit tout le monde en petit. Pas toi, tu as grandi en route !"],
  40: ["Reine de la lune", "Quarante étages et toujours là ! Tu m'as l'air d'une vraie maîtresse ou d'un vrai maître."],
  50: ["Grand gardien de la tour", "Tout en haut, enfin ! Je t'attendais. Quel beau voyage, faisons-en un combat inoubliable !"],
};
const W_PHRASES = ["Un pas après l'autre, on monte !", "Les escaliers ne me font pas peur.", "Doucement, ça glisse un peu par ici !", "J'espère que tu as bien fait ton échauffement.", "Voyons ce que tu as dans ton panier !"];

// ---------- aides internes ----------
function w_setEtat(v) { try { etat = v; } catch (e) { /* pas de variable etat */ } }
function w_etat() { try { return etat; } catch (e) { return "pre"; } }
function w_bornes(v, a, b) { return Math.max(a, Math.min(b, v)); }
function w_donnees() {
  const t = partie.tour && typeof partie.tour === "object" ? partie.tour : (partie.tour = {});
  t.etage = w_bornes(Math.round(t.etage) || 1, 1, W_ETAGES);
  t.meilleur = w_bornes(Math.round(t.meilleur) || 0, 0, W_ETAGES);
  if (t.meilleur < t.etage) t.meilleur = t.etage;
  if (partie.pieces == null) partie.pieces = 100;
  return t;
}
function w_enregistrer() {
  try { if (typeof initStats === "function") initStats(partie).etageTour = Math.max(partie.stats.etageTour || 0, partie.tour.meilleur); } catch (e) { /* pas de stats */ }
  try { if (typeof verifierTrophees === "function") verifierTrophees(partie); } catch (e) { /* rien */ }
  sauver();
  try { majEquipe(); } catch (e) { /* pas d'interface */ }
  if (typeof majCompagnon === "function") { try { majCompagnon(); } catch (e) { /* rien */ } }
}
function w_past(el) {
  if (typeof pastille === "function") return pastille(el);
  return `<span class="t-past">${el}</span>`;
}
function w_desc(c) {
  const el = FICHE[c.nom] ? (FICHE[c.nom].elements || FICHE[c.nom].element) : "";
  return `<b>${c.nom}</b> niv. ${c.niv} ${el ? w_past(el) : ""}`;
}

// ---------- fenêtres ----------
let w_ecran = null, w_avant = "pre";
(function () {
  const s = document.createElement("style");
  s.textContent = `
  .t-fen{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.55);padding:16px;z-index:50;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a1f}
  .t-boite{background:rgba(255,255,255,.96);border-radius:16px;padding:20px;max-width:640px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .t-boite h2{margin:0 0 4px;font-size:24px}
  .t-sous{opacity:.7;font-size:14px;margin-bottom:10px}
  .t-ligne{display:flex;align-items:center;gap:10px;background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:6px 0}
  .t-ligne .t-txt{flex:1;font-size:15px}
  .t-btn{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:7px 14px;cursor:pointer}
  .t-btn:hover{background:#2f7a2b}.t-btn:disabled{background:#b9c2b6;cursor:default}
  .t-btn.gris{background:#6d7a6b}.t-btn.or{background:#e2b23a;color:#3a2c00}
  .t-msg{background:#fff6d8;border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px}
  .t-past{display:inline-block;padding:2px 8px;border-radius:8px;color:#fff;font-size:12px;font-weight:600;background:#777}
  .t-pieces{float:right;background:#e2b23a;border-radius:10px;padding:3px 10px;font-weight:700}
  .t-pied{margin-top:12px;text-align:right}
  .t-parole{font-size:17px;line-height:1.4;margin:10px 0}
  .t-etage{display:flex;gap:10px;margin:8px 0}.t-etage>div{flex:1;background:#eef3ea;border-radius:12px;padding:8px 12px;text-align:center}
  .t-etage b{display:block;font-size:26px}
  .t-boss{background:#fde3c8;border:2px solid #e2803a}`;
  document.head.appendChild(s);
})();
function w_btn(texte, f, off, classe) {
  const b = document.createElement("button");
  b.className = "t-btn " + (classe || ""); b.textContent = texte; b.disabled = !!off;
  b.addEventListener("click", f);
  return b;
}
function w_ligne(html, bouton, classe) {
  const l = document.createElement("div"); l.className = "t-ligne" + (classe ? " " + classe : "");
  const t = document.createElement("div"); t.className = "t-txt"; t.innerHTML = html; l.appendChild(t);
  if (bouton) l.appendChild(bouton);
  return l;
}
function w_fermer() {
  if (!w_ecran) return;
  w_ecran.el.remove();
  w_ecran = null;
  w_setEtat(w_avant === "tour" ? "pre" : w_avant);
}
function w_ouvrir(titre, sousTitre, remplir) {
  if (w_ecran) { w_ecran.el.remove(); w_ecran = null; }
  else w_avant = w_etat();
  const el = document.createElement("div"); el.className = "t-fen";
  const boite = document.createElement("div"); boite.className = "t-boite";
  el.appendChild(boite); document.body.appendChild(el);
  const ecran = { el, msg: "", dire(t) { this.msg = t; this.rafraichir(); } };
  ecran.rafraichir = function () {
    boite.innerHTML = "";
    const h = document.createElement("div");
    h.innerHTML = `<span class="t-pieces">${partie.pieces} pièces</span><h2>${titre}</h2>` + (sousTitre ? `<div class="t-sous">${sousTitre}</div>` : "");
    boite.appendChild(h);
    if (ecran.msg) { const m = document.createElement("div"); m.className = "t-msg"; m.textContent = ecran.msg; boite.appendChild(m); }
    remplir(boite, ecran);
    const pied = document.createElement("div"); pied.className = "t-pied";
    pied.appendChild(w_btn("Fermer", w_fermer, false, "gris")); boite.appendChild(pied);
  };
  w_ecran = ecran;
  w_setEtat("tour");
  ecran.rafraichir();
  return ecran;
}
function w_message(titre, texte, suite) {
  w_ouvrir(titre, "", (c) => {
    const p = document.createElement("div"); p.className = "t-parole"; p.textContent = texte; c.appendChild(p);
    if (suite) c.appendChild(w_ligne("", w_btn(suite.texte, suite.faire, false, "or")));
  });
}
window.addEventListener("keydown", e => { if (w_ecran && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); w_fermer(); } });

// ---------- combats ----------
function w_lancer(dresseur, finGagne, finPerdu) {
  w_fermer();
  if (typeof lancerCombatDresseur !== "function") { w_message("Combat", "Combat bientôt disponible."); return; }
  let fait = false;
  lancerCombatDresseur(dresseur, (gagne) => {
    if (fait) return; fait = true;
    if (gagne) finGagne(); else finPerdu();
  });
}
function w_nomEtage(e) { return e % 10 === 0 ? W_BOSS[e] || ["Gardien du palier", "Un palier important : montre ce que tu vaux !"] : null; }

function ouvrirTour() {
  if (typeof partie === "undefined" || !partie) return;
  const t = w_donnees();
  const fini = t.meilleur >= W_ETAGES && t.etage >= W_ETAGES && t.fini;
  const boss = w_nomEtage(t.etage);
  w_ouvrir("La tour des défis", `${W_ETAGES} étages, un gardien tous les 10 étages`, (c, ec) => {
    const st = document.createElement("div"); st.className = "t-etage";
    st.innerHTML = `<div>Étage actuel<b>${t.etage}</b></div><div>Meilleur étage atteint<b>${t.meilleur}</b></div>`;
    c.appendChild(st);
    const equipe = equipeTour(t.etage);
    const p = document.createElement("div"); p.className = "t-parole";
    p.textContent = boss ? `« ${boss[1]} » (${boss[0]})` : `« ${W_PHRASES[t.etage % W_PHRASES.length]} »`;
    c.appendChild(p);
    if (w_duoEtage(t.etage)) c.appendChild(w_ligne("<b>Étage en duo !</b> Combat 2 contre 2 : tes deux premières créatures en forme affrontent deux adversaires à la fois.", null, "t-boss"));
    if (boss) c.appendChild(w_ligne("<b>Étage de gardien !</b> Récompense spéciale en cas de victoire.", null, "t-boss"));
    for (const cr of equipe) c.appendChild(w_ligne(w_desc(cr)));
    c.appendChild(w_ligne(`Récompense : <b>${recompenseTour(t.etage)} pièces</b>${fini ? " (tour déjà terminée, on peut rejouer le dernier étage)" : ""}`,
      w_btn("Combattre", () => w_combattre(), false, "or")));
    c.appendChild(w_ligne("S'entraîner contre des copies de tes créatures, sans pièces.", w_btn("Entraînement", () => ouvrirEntrainement(), false, "")));
    if (t.etage > 1) c.appendChild(w_ligne("Repartir du premier étage (ton meilleur étage reste noté).", w_btn("Étage 1", () => { t.etage = 1; w_enregistrer(); ouvrirTour(); }, false, "gris")));
  });
}
// quelques étages se jouent en duo (2 contre 2) : 13, 17, 23, 27, 33, 37, 43, 47 (il faut 2 créatures en forme, sinon combat normal)
function w_duoEtage(e) { return e >= 13 && (e % 10 === 3 || e % 10 === 7) && equipeTour(e).length >= 2; }
function w_combattre() {
  const t = w_donnees(), e = t.etage, boss = w_nomEtage(e);
  const d = {
    nom: boss ? boss[0] : `Défi de l'étage ${e}`,
    phrase: boss ? boss[1] : W_PHRASES[e % W_PHRASES.length],
    equipe: equipeTour(e), recompense: recompenseTour(e), insigne: null, duo: w_duoEtage(e),
  };
  w_lancer(d, () => {
    const t2 = w_donnees();
    partie.pieces += d.recompense;
    try { if (typeof compter === "function") compter(partie, "piecesGagnees", d.recompense); } catch (x) { /* rien */ }
    let txt = `Étage ${e} réussi ! Tu reçois ${d.recompense} pièces.`;
    if (e >= W_ETAGES) { t2.fini = true; txt += " Tu as gravi toute la tour, bravo ! Tu peux rejouer le dernier étage quand tu veux."; }
    else { t2.etage = e + 1; if (t2.etage > t2.meilleur) t2.meilleur = t2.etage; txt += ` Direction l'étage ${t2.etage}.`; }
    if (boss) txt = `${boss[0]} : « Magnifique ! » ` + txt;
    w_enregistrer();
    w_message("La tour des défis", txt, { texte: "Continuer", faire: ouvrirTour });
  }, () => {
    w_donnees();
    w_message("La tour des défis", `Dommage ! Tu gardes ton étage (${w_donnees().etage}). Va te reposer au refuge de soins, puis reviens.`, { texte: "Revenir à la tour", faire: ouvrirTour });
  });
}

// ---------- entraînement ----------
function w_gainXp(c, adverse) {
  const gain = Math.round(3 + adverse.niv * 2);
  c.xp = (c.xp || 0) + gain;
  const xpPour = typeof xpPourNiveau === "function" ? xpPourNiveau : (n => 12 * n);
  const f = FICHE[c.nom];
  while (c.xp >= xpPour(c.niv, c)) {
    if (c.niv >= 100) break;
    if (f.evolue_en && c.niv + 1 >= f.niveau_evolution) { c.xp = Math.min(c.xp, xpPour(c.niv, c) - 1); break; } // l'évolution se fait en vrai combat
    const avant = stats(c).pv;
    c.xp -= xpPour(c.niv, c); c.niv++;
    c.pv += stats(c).pv - avant;
  }
  return gain;
}
function ouvrirEntrainement() {
  if (typeof partie === "undefined" || !partie) return;
  w_donnees();
  w_ouvrir("L'entraînement", "Un duel contre des copies de tes créatures", (c, ec) => {
    const p = document.createElement("div"); p.className = "t-parole";
    p.textContent = "Ton équipe affronte des copies d'elle-même, au même niveau. Pas de pièces à gagner, mais un peu d'expérience.";
    c.appendChild(p);
    for (const cr of partie.equipe) c.appendChild(w_ligne(w_desc(cr)));
    c.appendChild(w_ligne("Prêt ?", w_btn("S'entraîner", () => w_entrainer(), !partie.equipe.length, "or")));
    c.appendChild(w_ligne("Revenir à la tour.", w_btn("Retour", () => ouvrirTour(), false, "gris")));
  });
}
function w_entrainer() {
  const mes = partie.equipe.slice();
  const d = {
    nom: "Ton reflet", phrase: "On s'entraîne ? Je connais toutes tes astuces !",
    equipe: mes.map(c => nouvelleCreature(c.nom, c.niv)), recompense: 0, insigne: null,
  };
  w_lancer(d, () => {
    let total = 0;
    const lignes = mes.map((c, i) => { const g = w_gainXp(c, d.equipe[i]); total += g; return `${c.nom} +${g} XP`; });
    w_enregistrer();
    w_message("L'entraînement", `Bel entraînement ! ${lignes.join(", ")}.`, { texte: "Revenir à la tour", faire: ouvrirTour });
  }, () => {
    w_message("L'entraînement", "Pas de souci, c'est fait pour ça ! Repose-toi et recommence quand tu veux.", { texte: "Revenir à la tour", faire: ouvrirTour });
  });
}

// ---------- la tour dans le monde ----------
const W_LOC = { x: -8.5, z: 10.5 };   // position dans le village (libre : voir villages.js)
const w_mats = {};
function w_mat(c) { return w_mats[c] || (w_mats[c] = new THREE.MeshLambertMaterial({ color: c })); }
function w_mesh(g, c, x, y, z, parent) {
  const m = new THREE.Mesh(g, w_mat(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
let w_tour = null;   // { groupe, drapeau, x, z, porte:{x,z} }

function initTour(scene, monde) {
  w_tour = null;
  const vs = (monde && monde.villages) || [];
  const v = vs.find(x => /hauteur/i.test(x.nom || "")) || vs.find(x => /pr[ée]/i.test(x.nom || "")) || vs[0];
  if (!v) return;
  const x = v.x + W_LOC.x, z = v.z + W_LOC.z;
  const y = monde.hauteurSol ? monde.hauteurSol(x, z) : 0;
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.rotation.y = Math.atan2(-W_LOC.x, -W_LOC.z);   // la porte regarde le centre du village
  scene.add(g);
  const pierre = 0x9a9a92, claire = 0xb8b6aa, toit = 0x4a6aa0;
  w_mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.5, 14), 0x7a7a72, 0, 0.25, 0, g);
  w_mesh(new THREE.CylinderGeometry(1.6, 1.9, 7, 14), pierre, 0, 4, 0, g);
  w_mesh(new THREE.CylinderGeometry(2.0, 1.7, 0.7, 14), claire, 0, 7.8, 0, g);
  for (let i = 0; i < 8; i++) {   // créneaux
    const a = i / 8 * Math.PI * 2;
    w_mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), claire, Math.sin(a) * 1.85, 8.4, Math.cos(a) * 1.85, g).rotation.y = a;
  }
  w_mesh(new THREE.ConeGeometry(1.5, 2.2, 14), toit, 0, 9.0, 0, g);
  w_mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 6), 0x5a3a1a, 0, 11.1, 0, g);
  // drapeau (pivot sur la hampe)
  const pivot = new THREE.Group(); pivot.position.set(0, 11.6, 0); pivot.userData.fusionNon = true; g.add(pivot);   // Codeur 382 : le drapeau bouge, monde-fusion.js ne doit jamais le fusionner
  const flag = w_mesh(new THREE.BoxGeometry(1.1, 0.7, 0.05), 0xe2b23a, 0.55, 0, 0, pivot);
  w_mesh(new THREE.BoxGeometry(0.4, 0.4, 0.06), 0xd8443a, 0.45, 0, 0, pivot);
  // porte et fenêtres
  w_mesh(new THREE.BoxGeometry(1.1, 1.9, 0.3), 0x6a4a2a, 0, 1.2, 1.8, g);
  w_mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 10, 1, false, 0, Math.PI), 0x6a4a2a, 0, 2.15, 1.8, g).rotation.set(Math.PI / 2, 0, 0);
  for (const [fy, fa] of [[4.2, 0.9], [5.8, -0.9], [4.8, 3.2]]) w_mesh(new THREE.BoxGeometry(0.4, 0.8, 0.3), 0x2a3a50, Math.sin(fa) * 1.72, fy, Math.cos(fa) * 1.72, g).rotation.y = fa;
  w_mesh(new THREE.BoxGeometry(1.8, 0.12, 1.2), 0x7a7a72, 0, 0.06, 2.9, g);   // seuil
  const dx = -W_LOC.x, dz = -W_LOC.z, n = Math.hypot(dx, dz) || 1;
  w_tour = { groupe: g, pivot, flag, x, z, porte: { x: x + dx / n * 3, z: z + dz / n * 3 } };
  if (monde.ajouterObstacles) monde.ajouterObstacles([{ x, z, r: 2.3, cam: 2.8 }]);
}

function majTour(dt, t, joueurPos) {
  if (!w_tour) return;
  const d = Math.hypot(joueurPos.x - w_tour.x, joueurPos.z - w_tour.z);
  w_tour.groupe.visible = d < 110;
  if (d > 110) return;
  w_tour.pivot.rotation.y = Math.sin(t * 1.3) * 0.5;
  if (w_tour.flag) w_tour.flag.rotation.z = Math.sin(t * 5) * 0.08;   // Codeur 382 : référence directe (plus children[0])
}

function tourProche(joueurPos) {
  if (!w_tour || w_ecran || typeof partie === "undefined" || !partie) return null;
  if (Math.hypot(joueurPos.x - w_tour.porte.x, joueurPos.z - w_tour.porte.z) > 3.5) return null;
  return { texte: "Appuie sur E pour entrer dans la tour des défis", faire: ouvrirTour };
}

window.initTour = initTour;
window.majTour = majTour;
window.tourProche = tourProche;
window.ouvrirTour = ouvrirTour;
window.ouvrirEntrainement = ouvrirEntrainement;
})();
