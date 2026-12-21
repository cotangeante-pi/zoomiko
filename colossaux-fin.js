// colossaux-fin.js (Codeur 398, étape 5 des TROIS MONDES : les gardiens et la fin du jeu ; voir CONCEPTION-MONDES.md 3.2, 3.3, 3.4).
// CE QUE FAIT CE FICHIER
//  1. Les GARDIENS : Rivetin (monde 1), Engrenot (monde 2), Titanor (monde 3). Un gardien est posé à un endroit FIXE de son monde et apparaît (repère de lumière
//     doré) quand le Tournoi de ce monde est gagné (HISTOIRE_MONDES.tournoiGagne(n)). Il ne fuit jamais, ne disparaît jamais : il reste jusqu'à sa capture.
//     On lui parle (E), des paniers sont offerts, l'équipe est soignée, puis le combat commence. Il ne peut pas être mis K.-O. (il reste à 1 PV : il est
//     « essoufflé » et c'est le moment de lancer un panier) ; à chaque panier raté, la chance de capture monte (indulgence), jusqu'à 100 % : on ne reste JAMAIS bloqué.
//     Perdre ou fuir ne coûte rien : le gardien est toujours là à la visite suivante.
//     Monde 1 : le gardien Rivetin remplace l'ancienne rencontre au hasard (1 chance sur 12, vieille mine) : il se tient au village du pré, tout près du départ
//     (un joueur qui a déjà gagné le Tournoi le trouve tout de suite). Un joueur qui a déjà un Rivetin (ou sa lignée) peut quand même capturer le gardien.
//  2. Titanor est FIGÉ : il n'évolue plus en Colossium (on retire `evolue_en` de sa fiche ICI, au chargement, sans toucher à creatures.js). Les Colossium déjà
//     obtenus restent intacts (rien n'est retiré des sauvegardes). Les endroits qui font évoluer (jeu.js, arene.js, tour.js) lisent `evolue_en` : plus de Colossium par évolution.
//  3. LA FIN : quand le gardien Titanor est capturé (monde 3, donc Tournoi du monde 3 gagné), COLOSSIUM niveau 60 apparaît au SOMMET (profil.sommet de monde-3.js).
//     Combat épique mais gagnable ; capture garantie au bout de quelques essais (indulgence) ; il ne peut jamais être perdu : ni donné (deuxjoueurs.js), ni
//     proposé à l'échange ; bouton « Retrouver mon Colossium » (carte de « Quoi faire ? ») s'il manque. Puis un écran de fin chaleureux (récapitulatif) et on
//     continue à jouer librement. Un joueur qui a déjà un Colossium (évolution) le garde ET affronte quand même celui du sommet.
// DONNÉES : partie.colossaux = { gardiens: { "1": "capture", ... }, essais: { Rivetin: 3, ... }, annonces: { "1": true, "colossium": true },
//                                colossium: "" | "capture", finVue: bool }  (commun à tous les mondes : pas dans CLES_PAR_MONDE). Créée au premier usage.
//   Une créature capturée via ce fichier porte `gardien: "Rivetin"` (ou « Colossium ») : c'est ce qui la protège (jamais donnée, retrouvée si elle manque).
// INTERFACE : window.COLOSSAUX_FIN = { GARDIENS, FINAL, etat(), estCapture(nom), valide(nom), cible(nom), cibles(), protege(creature), retrouver(), ouvrirFin(), carte(boite), position(id) }
//   et les globales lues par jeu.js / deuxjoueurs.js par « typeof » : colossauxFinProche(p), gardienChance(adv, base, mult), gardienPlancher(cible), gardienProtege(c).
// Dépend de : jeu.js (partie, monde, scene, joueur, etat, nouvelleCreature, lancerCombatSauvage, messageTemporaire, sauver), histoire.js (dialogue), sauvages.js (SUPERGIGA,
//   s_creerModele), histoire-mondes.js (tournoiGagne), mondes.js (MONDES), tr(). À charger APRÈS jeu.js, histoire-mondes.js et fidelite.js.
"use strict";
(function () {
  function T(s, v) { try { return typeof tr === "function" ? tr(s, v) : String(s).replace(/\{(\w+)#?\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); } catch (e) { return s; } }
  function P() { try { return partie; } catch (e) { return null; } }
  function etatJeu() { try { return etat; } catch (e) { return null; } }

  // ---------- TOUT CE QUI SE CHANGE EST ICI ----------
  // pos : l'endroit voulu (le point libre le plus proche est pris si un arbre ou l'eau s'y trouve) ; le monde 2 et le monde 3 lisent `profil.gardien` d'abord.
  const GARDIENS = {
    1: { nom: "Rivetin", niv: 22, pos: { x: 21, z: 9 }, lieu: "au village du pré" },
    2: { nom: "Engrenot", niv: 36, pos: { x: 56, z: -62 }, lieu: "au village du Cratère" },
    3: { nom: "Titanor", niv: 50, pos: { x: 38, z: -152 }, lieu: "au Refuge du sommet" },
  };
  const FINAL = { nom: "Colossium", niv: 60, pos: { x: 0, z: -205 }, monde: 3, lieu: "au sommet des aurores" };
  const PORTEE = 5.2;   // distance (m) à laquelle « Appuie sur E » apparaît

  // ---------- 2. Titanor figé (sans toucher à creatures.js) ----------
  function figerTitanor() {
    try {
      const vus = new Set();
      for (const f of [typeof FICHE !== "undefined" ? FICHE.Titanor : null, typeof CREATURES_PAR_NOM !== "undefined" ? CREATURES_PAR_NOM.Titanor : null].concat(typeof CREATURES !== "undefined" ? CREATURES.filter(c => c && c.nom === "Titanor") : [])) {
        if (!f || vus.has(f)) continue; vus.add(f);
        delete f.evolue_en; delete f.niveau_evolution;
      }
    } catch (e) { console.error(e); }
  }
  figerTitanor();

  // ---------- 1. plus de rencontre au hasard du Colossal (le gardien la remplace) ----------
  try { if (typeof SUPERGIGA !== "undefined") SUPERGIGA.apres = function () { return false; }; } catch (e) { /* rien */ }

  // ---------- les données ----------
  function etatData() {
    const p = P(); if (!p) return null;
    let c = p.colossaux;
    if (!c || typeof c !== "object" || Array.isArray(c)) c = p.colossaux = {};
    if (!c.gardiens || typeof c.gardiens !== "object" || Array.isArray(c.gardiens)) c.gardiens = {};
    if (!c.essais || typeof c.essais !== "object" || Array.isArray(c.essais)) c.essais = {};
    if (!c.annonces || typeof c.annonces !== "object" || Array.isArray(c.annonces)) c.annonces = {};
    if (c.colossium !== "capture") c.colossium = "";
    c.finVue = c.finVue === true;
    return c;
  }
  function sauvegarder() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }
  function monde0() { try { return window.MONDES && typeof MONDES.actif === "function" ? MONDES.actif() : 1; } catch (e) { return 1; } }
  function tournoiGagne(n) { try { return !!(window.HISTOIRE_MONDES && HISTOIRE_MONDES.tournoiGagne(n)); } catch (e) { return false; } }
  function numeroDe(nom) { for (const n of [1, 2, 3]) if (GARDIENS[n].nom === nom) return n; return nom === FINAL.nom ? 4 : 0; }
  function estCapture(nom) {
    const c = etatData(); if (!c) return false;
    const n = numeroDe(nom);
    if (n === 4) return c.colossium === "capture";
    return n > 0 && c.gardiens[n] === "capture";
  }
  // le gardien (ou Colossium) peut-il se montrer / être suivi par la boussole ? (monde gagné, pas encore capturé)
  function valide(nom) {
    const n = numeroDe(nom); if (!n || estCapture(nom)) return false;
    if (n === 4) return estCapture(GARDIENS[3].nom);
    return tournoiGagne(n);
  }
  function monde1de(nom) { const n = numeroDe(nom); return n === 4 ? FINAL.monde : n; }

  // ---------- l'endroit (libre : ni eau, ni arbre) ----------
  function libre(x, z) {
    try {
      if (monde.dansLEau && monde.dansLEau(x, z)) return false;
      const t = monde.taille || 1e9; if (Math.abs(x) > t - 4 || Math.abs(z) > t - 4) return false;
      if (typeof obstaclesAutour === "function" && obstaclesAutour(x - 6, z - 6, x + 6, z + 6).some(o => Math.hypot(x - o.x, z - o.z) < (o.r || 0) + 3.2)) return false;
      return true;
    } catch (e) { return true; }
  }
  function pointLibre(x0, z0) {
    if (libre(x0, z0)) return { x: x0, z: z0 };
    for (let r = 2; r <= 40; r += 2) for (let a = 0; a < 6.2832; a += 0.5236) {
      const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (libre(x, z)) return { x, z };
    }
    return { x: x0, z: z0 };
  }
  function posVoulue(id) {   // id : 1, 2, 3 (gardien) ou 4 (Colossium)
    let p = null;
    try {
      const pr = window.MONDES && MONDES.profilActif && MONDES.profilActif();
      if (pr && id === 4 && pr.sommet) p = { x: pr.sommet.x, z: pr.sommet.z };
      else if (pr && id !== 4 && pr.gardien) p = { x: pr.gardien.x, z: pr.gardien.z };
    } catch (e) { /* rien */ }
    return p || (id === 4 ? FINAL.pos : GARDIENS[id].pos);
  }

  // ---------- la scène : un gardien posé, avec son repère de lumière ----------
  // petite étiquette (comme celles de l'atelier) : le nom du gardien, visible seulement de près ; le nom est traduit à chaque dessin
  const ETIQ = [];   // Codeur 434 : redessinées à l'événement « langue » (même canvas, même texture : rien ne fuit)
  function dessinerNom(c, nom, final) {
    const g = c.getContext("2d");
    g.clearRect(0, 0, 320, 64);
    g.fillStyle = "rgba(255,247,226,.96)"; g.fillRect(0, 0, 320, 64);
    g.strokeStyle = final ? "#3a8fb0" : "#c9962a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
    g.fillStyle = "#3a2410"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(T(nom), 160, 33);
  }
  function etiquetteNom(nom, final) {
    const c = document.createElement("canvas"); c.width = 320; c.height = 64;
    dessinerNom(c, nom, final);
    const tex = new THREE.CanvasTexture(c);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, fog: false }));
    spr.scale.set(4, 0.8, 1); spr.name = "colossaux-nom";
    ETIQ.push({ c, tex, nom, final });
    return spr;
  }
  window.addEventListener("langue", function () {
    ETIQ.forEach(function (e) { try { dessinerNom(e.c, e.nom, e.final); e.tex.needsUpdate = true; } catch (x) { /* rien */ } });
  });
  const poses = {};   // id -> { id, nom, niv, x, z, groupe, corps, pilier, anneau, obstacle, t0 }
  function creerPose(id) {
    const g = id === 4 ? FINAL : GARDIENS[id];
    const v = pointLibre(posVoulue(id).x, posVoulue(id).z);
    const groupe = new THREE.Group(); groupe.name = "colossaux-fin-" + id;
    let corps = null;
    try { corps = s_creerModele(g.nom); } catch (e) { corps = null; }
    if (!corps) { corps = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: 0x9aa7b4 })); corps.position.y = 1; }
    groupe.add(corps);
    const couleur = id === 4 ? 0x9fe8ff : 0xffe27a;
    const pilier = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 70, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    pilier.position.y = 35; groupe.add(pilier);
    const anneau = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.2, 40),
      new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
    anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.08; groupe.add(anneau);
    let haut = 3; try { const bb = new THREE.Box3().setFromObject(corps); if (isFinite(bb.max.y - bb.min.y) && bb.max.y > 0) haut = Math.min(14, bb.max.y); } catch (e) { /* rien */ }
    const nomSpr = etiquetteNom(g.nom, id === 4); nomSpr.position.set(0, haut + 0.9, 0); nomSpr.visible = false; groupe.add(nomSpr);
    const y = monde.hauteurSol(v.x, v.z);
    groupe.position.set(v.x, y, v.z);
    scene.add(groupe);
    const p = { id, nom: g.nom, niv: g.niv, x: v.x, z: v.z, groupe, corps, nomSpr, pilier, anneau, obstacle: null, t0: Math.random() * 10 };
    try {   // un cercle plein : on ne marche pas à travers lui
      const L = monde.obstacles, n = L.length;
      monde.ajouterObstacles([{ x: v.x, z: v.z, r: 1.5 }]);
      if (L.length > n) { p.obstacle = L[n]; if (typeof reconstruireGrille === "function") reconstruireGrille(); }
    } catch (e) { /* rien */ }
    return p;
  }
  function retirerPose(p) {
    try {
      if (p.obstacle && monde && monde.obstacles) { const k = monde.obstacles.indexOf(p.obstacle); if (k >= 0) { monde.obstacles.splice(k, 1); if (typeof reconstruireGrille === "function") reconstruireGrille(); } }
      if (p.groupe.parent) p.groupe.parent.remove(p.groupe);
      p.groupe.traverse(function (o) { if (o.geometry && !(o.geometry.userData && o.geometry.userData.partage)) o.geometry.dispose(); });
    } catch (e) { /* rien */ }
    delete poses[p.id];
  }
  function pret() {
    try {
      if (typeof partie === "undefined" || !partie || typeof monde === "undefined" || !monde || typeof scene === "undefined" || !scene || typeof joueur === "undefined" || !joueur) return false;
      if (typeof THREE === "undefined" || typeof s_creerModele !== "function" || typeof FICHE === "undefined") return false;
      const e = etatJeu(); return e !== "depart" && e !== "chargement" && e !== "histoire";
    } catch (e) { return false; }
  }
  function voulus() {   // ce qui doit être posé dans le monde actif
    const n = monde0(), res = [];
    if (GARDIENS[n] && valide(GARDIENS[n].nom) && FICHE[GARDIENS[n].nom]) res.push(n);
    if (n === FINAL.monde && valide(FINAL.nom) && FICHE[FINAL.nom]) res.push(4);
    return res;
  }
  function surveiller() {
    try {
      if (!pret()) return;
      const veut = voulus();
      for (const k of Object.keys(poses)) if (veut.indexOf(+k) < 0) retirerPose(poses[k]);
      for (const id of veut) {
        if (poses[id]) continue;
        poses[id] = creerPose(id);
        annoncer(id);
      }
    } catch (e) { console.error(e); }
  }
  function annoncer(id) {   // une seule fois : « un gardien t'attend »
    const c = etatData(); if (!c) return;
    const cle = id === 4 ? "colossium" : String(id);
    if (c.annonces[cle]) return;
    if (etatJeu() !== "pre") { delete c.annonces[cle]; setTimeout(function () { try { if (poses[id] && !c.annonces[cle] && etatJeu() === "pre") annoncer(id); } catch (e) { /* rien */ } }, 3000); return; }
    c.annonces[cle] = true; sauvegarder();
    const g = id === 4 ? FINAL : GARDIENS[id];
    try { messageTemporaire(id === 4 ? T("Une lumière bleue brille tout en haut, au sommet des aurores : Colossium t'attend !") : T("Un gardien t'attend : {nom}, {lieu}. Suis la lumière dorée !", { nom: g.nom, lieu: T(g.lieu) }), 8000); } catch (e) { /* rien */ }
  }
  // ---------- la petite vie : il respire, il te regarde, la lumière bat doucement ----------
  let rafOn = false;
  function animer(t) {
    const ids = Object.keys(poses);
    if (!ids.length) { rafOn = false; return; }
    try {
      const T0 = t / 1000;
      for (const k of ids) {
        const p = poses[k], d = Math.hypot(joueur.position.x - p.x, joueur.position.z - p.z);
        p.groupe.visible = d < 260;
        if (!p.groupe.visible) continue;
        if (p.nomSpr) p.nomSpr.visible = d < 28;
        p.corps.position.y = Math.sin(T0 * 1.6 + p.t0) * 0.06;
        p.pilier.material.opacity = 0.16 + Math.sin(T0 * 1.2 + p.t0) * 0.06;
        p.anneau.material.opacity = 0.45 + Math.sin(T0 * 1.2 + p.t0) * 0.15;
        if (d < 40) {   // il se tourne doucement vers le joueur
          const cible = Math.atan2(joueur.position.x - p.x, joueur.position.z - p.z);
          let da = cible - p.corps.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
          p.corps.rotation.y += da * 0.04;
        }
      }
    } catch (e) { /* rien */ }
    requestAnimationFrame(animer);
  }
  function relancer() { if (!rafOn && Object.keys(poses).length) { rafOn = true; requestAnimationFrame(animer); } }
  setInterval(function () { surveiller(); relancer(); }, 400);

  // ---------- on s'approche : « Appuie sur E » ----------
  function proche(p) {
    let meilleur = null, md = 1e9;
    for (const k of Object.keys(poses)) {
      const q = poses[k], d = Math.hypot(p.x - q.x, p.z - q.z);
      if (d < PORTEE && d < md) { md = d; meilleur = q; }
    }
    return meilleur;
  }
  window.colossauxFinProche = function (p) {
    try {
      if (!p) return null;
      const q = proche(p); if (!q) return null;
      return { texte: T("Appuie sur E pour parler à {nom} (niv. {niv})", { nom: q.nom, niv: q.niv }), faire: function () { parler(q); } };
    } catch (e) { return null; }
  };

  // ---------- la rencontre ----------
  function lignes(q) {
    if (q.id === 4) return [
      "Tout en haut, sous les aurores, un géant d'acier t'attendait. C'est Colossium, le tout dernier gardien.",
      "Tu as traversé trois mondes, petit explorateur ! Montre-moi ce que ton équipe sait faire.",
      "Ne t'inquiète pas : c'est un grand jeu entre amis. Je ne te ferai jamais de mal pour de vrai.",
      "Quand je serai fatigué, lance un panier : je viendrai avec toi, pour de bon !",
    ];
    const l = [
      "Bip-bip ! Tu as gagné le Tournoi : tu es fort, et gentil avec les créatures. Je suis " + q.nom + ", le gardien de ce monde.",
      "Montre-moi ta force ! Quand je serai essoufflé, lance un panier : je serai content de venir avec toi.",
    ];
    if (q.id === 3) l.push("Si tu m'attrapes, un grand chemin s'ouvrira vers le sommet des aurores…");
    return l;
  }
  function parler(q) {
    try {
      if (typeof enBalade === "function" && enBalade()) { messageTemporaire(T("{nom} te regarde avec douceur. Pendant la balade, il n'y a pas de combat : il t'attendra.", { nom: q.nom }), 5000); return; }
      if (etatJeu() !== "pre") return;
      const suite = function () { setTimeout(function () { lancer(q); }, 60); };
      if (typeof dialogue === "function") dialogue(q.nom, lignes(q).map(function (t) { return T(t); }), suite); else suite();
    } catch (e) { console.error(e); }
  }
  function offrir(q) {   // des paniers offerts, et l'équipe en pleine forme
    const p = P(); if (!p) return;
    if (!(p.paniers >= 6)) p.paniers = 6;
    if (!p.objets) p.objets = {};
    const n = q.id === 4 ? 3 : 2;
    if (!(p.objets.panierTresBon >= n)) p.objets.panierTresBon = n;
    try { for (const c of p.equipe) c.pv = stats(c).pv; } catch (e) { /* rien */ }
  }
  // Codeur 421 (valeurs de combat) : le gardien arrive à 60 % de ses PV et n'utilise que des coups doux (puissance <= 60 / 75 / 80) ; à la capture il retrouve toutes ses attaques
  const PUISSANCE_MAX = { 1: 60, 2: 60, 3: 75, 4: 80 }, PV_DEPART = 0.6;
  function adoucir(c, q) {
    try {
      const cap = PUISSANCE_MAX[q.id] || 75;
      let l = c.attaques.filter(function (a) { return ATTAQUES[a] && ATTAQUES[a].puissance && ATTAQUES[a].puissance <= cap; });
      if (!l.length) {
        const f = FICHE[c.nom].attaques.map(function (x) { return x[1]; }).filter(function (a) { return ATTAQUES[a] && ATTAQUES[a].puissance; });
        f.sort(function (a, b) { return ATTAQUES[a].puissance - ATTAQUES[b].puissance; });
        l = f.length ? [f[0]] : c.attaques;
      }
      c.attaques = l;
      c.pv = Math.max(1, Math.floor(stats(c).pv * PV_DEPART));
    } catch (e) { /* le gardien reste tel quel */ }
  }
  function lancer(q) {
    try {
      if (etatJeu() !== "pre") { setTimeout(function () { if (etatJeu() === "pre") lancer(q); }, 300); return; }
      if (!poses[q.id]) return;
      if (!partie.equipe.some(function (c) { return c.pv > 0; }) && !(partie.equipe.length)) return;
      offrir(q);
      let niv = q.niv;
      // Codeur 439 : sans Engrenot aligné, Titanor ne dépasse pas non plus moyenne + ecartTitanorSans. Codeur 425 : avec Engrenot aligné dans l'équipe (moins fort qu'avant), Titanor ne dépasse pas le niveau moyen de l'équipe + 8 (sans Engrenot : rien ne change, niveau 50 inchangé)
      try { if (q.id === 3) niv = Math.min(niv, Math.round(partie.equipe.reduce(function (a, m) { return a + m.niv; }, 0) / partie.equipe.length) + (partie.equipe.some(function (m) { return m.aligne; }) ? ALIGNEMENT.ecartTitanor : ALIGNEMENT.ecartTitanorSans)); } catch (x) { niv = q.niv; }
      const c = nouvelleCreature(q.nom, niv); c.gardien = q.nom;
      adoucir(c, q);   // Codeur 421 : il arrive un peu essoufflé et joue doucement (voir BUGS.md)
      lancerCombatSauvage(c, null, function () { apres(q, c); });
    } catch (e) { console.error(e); }
  }
  function apres(q, c) {
    try {
      const p = P(), e = etatData(); if (!p || !e) return;
      const pris = p.equipe.indexOf(c) >= 0 || (p.enclos || []).indexOf(c) >= 0;
      if (!pris) {   // perdu, fui : aucun souci, il reste là
        setTimeout(function () { try { if (etatJeu() === "pre") messageTemporaire(T("{nom} t'attend toujours, au même endroit. Reviens quand tu veux !", { nom: q.nom }), 5000); } catch (x) { /* rien */ } }, 600);
        return;
      }
      try { c.attaques = attaquesConnues(c.nom, c.niv); } catch (x) { /* rien */ }   // Codeur 421 : toutes ses attaques après la capture
      if (q.id === 2) { c.aligne = true; try { c.pv = Math.min(c.pv, stats(c).pv); } catch (x) { /* rien */ } }   // Codeur 425 : Engrenot capturé a des forces de créature forte normale (voir plus bas)
      if (q.id === 4) e.colossium = "capture"; else e.gardiens[q.id] = "capture";
      let tro = [];   // le trophée « Ami des Colossaux » : seulement ici, à la capture finale (pas pour un Colossium venu d'une ancienne partie)
      if (q.id === 4) { try { if (typeof verifierTrophees === "function") tro = verifierTrophees(p) || []; } catch (x) { tro = []; } }
      sauvegarder();
      if (tro.length) setTimeout(function () { try { messageTemporaire(T("Trophée : {x} !", { x: T(tro[0].nom) }), 6000); } catch (x) { /* rien */ } }, 1200);
      if (poses[q.id]) retirerPose(poses[q.id]);
      setTimeout(function () { surveiller(); celebrer(q); }, 500);
    } catch (x) { console.error(x); }
  }
  function celebrer(q) {
    try {
      if (q.id === 4) { setTimeout(ouvrirFin, 400); return; }
      const l = q.id === 3
        ? ["Bravo ! " + q.nom + " est ton ami pour toujours.", "Regarde là-haut : une lumière bleue brille au sommet des aurores. Le dernier gardien t'attend…"]
        : ["Bravo ! " + q.nom + " est ton ami pour toujours.", "Il veillera sur toi, et tu pourras toujours le retrouver dans ton équipe ou dans l'enclos."];
      if (typeof dialogue === "function") dialogue(q.nom, l.map(function (t) { return T(t); }), null);
      else messageTemporaire(T(l[0]), 5000);
    } catch (e) { /* rien */ }
  }

  // Codeur 425 (R1 : le monde 3 était gagné à 100 % avec Engrenot) : une fois CAPTURÉ, Engrenot (et Titanor, s'il évolue) n'a plus des forces de gardien (PV 450, attaque 375, défense 350)
  // mais celles d'une créature forte normale de son niveau (PV, attaque et défense x ALIGNEMENT.facteur = 0,4 ; la vitesse ne change pas ; mesuré avec le simulateur du Codeur 421). Seulement les créatures marquées `aligne` à la capture ;
  // le gardien sauvage du combat, lui, n'est pas touché (ni Rivetin, Titanor, Colossium, ni aucune autre créature).
  const ALIGNEMENT = { facteur: 0.4, ecartTitanor: 6, ecartTitanorSans: 5 };   // Codeur 439 : 8 -> 6, et 5 sans Engrenot
  (function () {
    try {
      const stats0 = window.stats;
      if (typeof stats0 !== "function") return;
      window.stats = function (c) {
        try {
          if (c && c.aligne && c.gardien && FICHE[c.nom]) {
            const f = FICHE[c.nom], b = f.stats, k = ALIGNEMENT.facteur;
            f.stats = { pv: Math.round(b.pv * k), attaque: Math.round(b.attaque * k), defense: Math.round(b.defense * k), vitesse: b.vitesse };
            try { return stats0(c); } finally { f.stats = b; }
          }
        } catch (e) { /* valeur normale */ }
        return stats0(c);
      };
    } catch (e) { console.error(e); }
  })();

  // ---------- la capture facilitée (appelée par lancerPanier de jeu.js) ----------
  window.gardienChance = function (adv, base, mult) {
    try {
      if (!adv || !adv.gardien) return base;
      const e = etatData(); if (!e) return base;
      const nom = adv.gardien, essais = e.essais[nom] || 0;
      e.essais[nom] = essais + 1;   // ce lancer compte : si raté, le prochain est plus facile
      const m = typeof mult === "number" ? mult : 1;
      const facile = nom === FINAL.nom ? 0.14 + 0.2 * essais : 0.3 + 0.14 * essais;
      return Math.min(1, Math.max(base, facile * (m > 1 ? Math.min(m, 1.6) : 1)), essais >= 5 ? 1 : 0.95);
    } catch (x) { return base; }
  };
  // le gardien ne peut pas être mis K.-O. : à 1 PV, il attend le panier (appelé par attaquer() de jeu.js ; renvoie un texte à dire la première fois)
  window.gardienPlancher = function (cible) {
    try {
      if (!cible || !cible.gardien || !(cible.pv <= 0)) return null;
      cible.pv = 1;
      if (cible.gardienDit) return null;
      cible.gardienDit = true;
      return T("{nom} est tout essoufflé… C'est le moment de lancer un panier !", { nom: cible.nom });
    } catch (e) { return null; }
  };

  // ---------- 3. jamais perdre un gardien ni Colossium ----------
  function protege(c) { return !!(c && (c.gardien || c.nom === FINAL.nom)); }
  window.gardienProtege = function (c) { return protege(c) ? T("{nom} est ton grand ami : il reste avec toi !", { nom: c.nom }) : null; };

  function toutes() { const p = P(); return p ? (p.equipe || []).concat(p.enclos || []) : []; }
  function manque() {   // Colossium capturé mais plus nulle part ?
    const e = etatData(); return !!e && e.colossium === "capture" && !toutes().some(function (c) { return c && c.nom === FINAL.nom; });
  }
  function retrouver() {
    const p = P(), e = etatData(); if (!p || !e || e.colossium !== "capture" || !manque()) return false;
    try {
      const c = nouvelleCreature(FINAL.nom, FINAL.niv); c.gardien = FINAL.nom;
      if (p.equipe.length < 6) p.equipe.push(c); else { if (!Array.isArray(p.enclos)) p.enclos = []; p.enclos.push(c); }
      if (typeof noterCapturee === "function") noterCapturee(FINAL.nom);
      sauvegarder();
      try { if (typeof majEquipe === "function") majEquipe(); } catch (x) { /* rien */ }
      messageTemporaire(T("Colossium est revenu auprès de toi !"), 5000);
      return true;
    } catch (x) { console.error(x); return false; }
  }

  // ---------- l'écran de fin ----------
  let fondFin = null, etatAvantFin = null, cleFin = null;
  function nbMondes() {
    const p = P(), s = {}; s[1] = 1; s[monde0()] = 1;
    try { if (p && p.mondes) for (const k of Object.keys(p.mondes)) if (p.mondes[k] && typeof p.mondes[k] === "object" && (+k === 1 || +k === 2 || +k === 3)) s[k] = 1; } catch (e) { /* rien */ }
    return Object.keys(s).length;
  }
  function recap() {
    const p = P(), e = etatData(), res = [];
    let med = null; try { med = window.HISTOIRE_MONDES && HISTOIRE_MONDES.medaillesTousMondes(); } catch (x) { med = null; }
    let nbCap = 0; try { nbCap = Object.keys(typeof k_liste === "function" ? k_liste("capturees") : (p.capturees || {})).length; } catch (x) { nbCap = toutes().length; }
    const tournois = [1, 2, 3].filter(tournoiGagne).length;
    const gardiens = [1, 2, 3].filter(function (n) { return e.gardiens[n] === "capture"; }).length + (e.colossium === "capture" ? 1 : 0);
    res.push([T("Mondes visités"), nbMondes() + " / 3"]);
    res.push([T("Tournois gagnés"), tournois + " / 3"]);
    if (med && med.total) res.push([T("Médailles"), med.gagnees + " / " + med.total]);
    res.push([T("Créatures différentes attrapées"), String(nbCap)]);
    res.push([T("Gardiens devenus tes amis"), gardiens + " / 4"]);
    return res;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fermerFin() {
    if (!fondFin) return;
    window.removeEventListener("keydown", cleFin, true);
    fondFin.remove(); fondFin = null; cleFin = null;
    try { etat = etatAvantFin || "pre"; } catch (e) { /* rien */ }
    const e = etatData(); if (e) { e.finVue = true; sauvegarder(); }
    try { messageTemporaire(T("Le monde est à toi : explore, joue et retrouve tes amis quand tu veux !"), 6000); } catch (x) { /* rien */ }
  }
  function ouvrirFin() {
    if (fondFin || !P()) return;
    etatAvantFin = etatJeu(); if (etatAvantFin === "colfin" || etatAvantFin === "combat") etatAvantFin = "pre";
    try { if (typeof touches !== "undefined") for (const k in touches) touches[k] = false; } catch (e) { /* rien */ }
    if (!document.getElementById("cf-css")) {
      const s = document.createElement("style"); s.id = "cf-css";
      s.textContent =
        "#cf-fond{position:fixed;inset:0;z-index:5000;background:linear-gradient(180deg,#0b1633 0%,#1d4a6b 55%,#2d7b72 100%);color:#fff;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;overflow:auto;padding:12px;box-sizing:border-box}" +
        "#cf-boite{max-width:560px;width:100%;text-align:center;margin:auto}#cf-boite h1{font-size:30px;margin:6px 0 10px;color:#fff3b0;text-shadow:0 2px 8px rgba(0,0,0,.4)}" +
        "#cf-boite p{font-size:17px;line-height:1.45;margin:8px 0}.cf-res{background:rgba(255,255,255,.12);border-radius:14px;padding:8px 12px;margin:12px 0;text-align:left}" +
        ".cf-res div{display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:16px;border-bottom:1px solid rgba(255,255,255,.15)}.cf-res div:last-child{border:0}" +
        "#cf-eq{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0;font-size:14px}#cf-eq span{background:rgba(255,255,255,.14);border-radius:10px;padding:4px 10px}" +
        ".cf-b{display:block;width:100%;min-height:48px;margin:8px 0;border:2px solid #d9b73f;background:#fff0b8;border-radius:14px;font:700 17px system-ui,-apple-system,sans-serif;color:#26331f;cursor:pointer;padding:8px 14px}" +
        ".cf-g{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.5);color:#fff;font-weight:600}" +
        "@media (max-height:560px){#cf-boite h1{font-size:22px}#cf-boite p{font-size:15px;margin:4px 0}.cf-res div{font-size:14px;padding:2px 0}.cf-b{min-height:42px;margin:5px 0}}";
      document.head.appendChild(s);
    }
    const e = etatData(), eq = (P().equipe || []).slice(0, 6);
    // Codeur 420 : félicitations complètes seulement si les 4 gardiens sont amis et toutes les médailles gagnées ; sinon un message plus doux
    let complet = true;
    try {
      const md = window.HISTOIRE_MONDES && HISTOIRE_MONDES.medaillesTousMondes(), ed = etatData();
      const nbG = [1, 2, 3].filter(function (n) { return ed.gardiens[n] === "capture"; }).length + (ed.colossium === "capture" ? 1 : 0);
      complet = nbG >= 4 && !(md && md.total && md.gagnees < md.total);
    } catch (x) { complet = true; }
    fondFin = document.createElement("div"); fondFin.id = "cf-fond"; fondFin.setAttribute("role", "dialog"); fondFin.setAttribute("aria-label", T("Bravo !"));
    let h = "<div id='cf-boite'><h1>" + esc(T("Bravo, tu as réussi !")) + "</h1>" +
      "<p>" + esc(complet ? T("Colossium, le dernier gardien, est devenu ton ami. Tu as traversé trois mondes, gagné des médailles et pris soin de toutes les créatures.") : T("Colossium, le dernier gardien, est devenu ton ami. Tu as déjà traversé des mondes et pris soin de beaucoup de créatures.")) + "</p>" +
      "<p>" + esc(complet ? T("Les gardiens et les créatures te remercient : le monde est en paix grâce à toi.") : T("Il te reste des médailles à gagner ou des gardiens à retrouver, par exemple dans le premier monde : continue l'aventure à ton rythme !")) + "</p>" +
      "<div class='cf-res'>" + recap().map(function (r) { return "<div><span>" + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; }).join("") + "</div>" +
      "<p>" + esc(T("Ton équipe")) + "</p><div id='cf-eq'>" + eq.map(function (c) { return "<span>" + esc((typeof nomAffiche === "function" ? nomAffiche(c) : c.nom) + " · " + T("niv.") + " " + c.niv) + "</span>"; }).join("") + "</div>" +
      "<p><b>" + esc(T("Merci d'avoir joué !")) + "</b> " + esc(T("Ce n'est pas la fin : tu peux continuer à explorer, jouer et retrouver tes amis.")) + "</p>" +
      "<button type='button' class='cf-b' id='cf-ok'>" + esc(T("Continuer l'aventure")) + "</button>" +
      (typeof ouvrirGenerique === "function" ? "<button type='button' class='cf-b cf-g' id='cf-gen'>" + esc(T("Voir le générique")) + "</button>" : "") + "</div>";
    fondFin.innerHTML = h;
    document.body.appendChild(fondFin);
    try { etat = "colfin"; } catch (x) { /* rien */ }
    if (e) { e.finVue = true; sauvegarder(); }
    fondFin.querySelector("#cf-ok").addEventListener("click", fermerFin);
    const g = fondFin.querySelector("#cf-gen");
    if (g) g.addEventListener("click", function () { const av = etatAvantFin; fermerFin(); try { ouvrirGenerique(); } catch (x) { /* rien */ } etatAvantFin = av; });
    cleFin = function (ev) {
      if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); fermerFin(); } else ev.stopPropagation();
    };
    window.addEventListener("keydown", cleFin, true);
    setTimeout(function () { try { fondFin && fondFin.querySelector("#cf-ok").focus(); } catch (x) { /* rien */ } }, 50);
  }

  // ---------- pour la boussole (fidelite.js) ----------
  function position(id) { const p = poses[id]; return p ? { x: p.x, z: p.z } : null; }
  function cible(nom) {   // où est ce gardien dans CE monde ? { x, z } ou null
    const n = numeroDe(nom); if (!n || !valide(nom)) return null;
    return position(n);
  }
  function cibles() {   // tous les gardiens (et Colossium) dont le monde est gagné et pas encore capturés : [{ nom, monde, ici }]
    const res = [];
    for (const n of [1, 2, 3]) if (valide(GARDIENS[n].nom)) res.push({ nom: GARDIENS[n].nom, monde: n, ici: monde0() === n });
    if (valide(FINAL.nom)) res.push({ nom: FINAL.nom, monde: FINAL.monde, ici: monde0() === FINAL.monde });
    return res;
  }

  // ---------- la carte de « Quoi faire ? » (onglet Aujourd'hui) ----------
  function carte(boite) {
    const e = etatData(); if (!boite || !e) return null;
    const cs = cibles(), dispo = manque();
    if (!cs.length && !dispo && !(e.colossium === "capture")) return null;
    if (!document.getElementById("cf-css-c")) {
      const s = document.createElement("style"); s.id = "cf-css-c";
      s.textContent = ".cf-carte{background:#fff6d8;border:2px solid #e0c36a;border-radius:12px;padding:8px 12px;margin:6px 0;font-size:14px;line-height:1.35;color:#3a3220}.cf-carte b{display:block;font-size:16px}" +
        ".cf-carte button{display:block;width:100%;min-height:44px;margin-top:6px;border:2px solid #d9b73f;background:#fff0b8;border-radius:12px;font:700 15px system-ui,-apple-system,sans-serif;color:#26331f;cursor:pointer;padding:6px 12px}";
      document.head.appendChild(s);
    }
    const c = document.createElement("div"); c.className = "cf-carte";
    let h = "";
    for (const x of cs) {
      const g = x.nom === FINAL.nom ? FINAL : GARDIENS[x.monde];
      h += "<b>" + esc(x.nom === FINAL.nom ? T("Colossium t'attend au sommet !") : T("{nom}, le gardien, t'attend !", { nom: x.nom })) + "</b>" +
        "<div>" + esc(x.ici ? T("Il est {lieu}. Suis la lumière.", { lieu: T(g.lieu) }) : T("Il est dans un autre monde : prends le bateau pour le retrouver.")) + "</div>";
    }
    if (e.colossium === "capture" && !dispo) h += "<b>" + esc(T("Colossium est ton ami pour toujours.")) + "</b>";
    if (!h && !dispo) return null;
    c.innerHTML = h;
    boite.appendChild(c);
    const ajoute = function (texte, fn) { const b = document.createElement("button"); b.type = "button"; b.textContent = texte; b.addEventListener("click", fn); c.appendChild(b); };
    if (dispo) {
      c.insertAdjacentHTML("afterbegin", "<b>" + esc(T("Où est Colossium ?")) + "</b>");
      ajoute(T("Retrouver mon Colossium"), function () { try { if (typeof t_fermer === "function") t_fermer(); } catch (x) { /* rien */ } retrouver(); });
    }
    if (e.colossium === "capture" && !dispo) ajoute(T("Revoir l'écran de fin"), function () { try { if (typeof t_fermer === "function") t_fermer(); } catch (x) { /* rien */ } ouvrirFin(); });
    return c;
  }

  window.COLOSSAUX_FIN = {
    GARDIENS, FINAL, etat: etatData, estCapture, valide, cible, cibles, protege, retrouver, ouvrirFin, fermerFin, carte, position, recap,
    manque, surveiller, poses: function () { return poses; }, figerTitanor, ALIGNEMENT,
  };
})();
