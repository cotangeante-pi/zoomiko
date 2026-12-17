// fidelite.js (Codeur 363) : la récompense de fidélité du mois, tout en douceur.
// Règle : on compte les JOURS DE JEU du mois civil (un jour compte une fois, même si on joue plusieurs fois ; pas besoin d'être d'affilée ;
// rater un jour ne fait RIEN perdre). À 20 jours dans le mois : une « boussole colossale » (une seule par mois). Le compteur repart à 0 le mois suivant.
// La boussole montre où trouver un Colossal pas encore attrapé (rang interne « supergiga », voir sauvages.js SUPERGIGA) : un Colossal apparaît dans une
// zone déjà ouverte, une flèche y mène, et il faut quand même aller l'attraper. S'il n'en reste aucun à attraper : 500 pièces à la place.
// Le jour est compté au premier vrai moment de jeu (le joueur a marché de quelques mètres, ou un combat commence), jamais au simple chargement de la page.
// Date LOCALE. Protégé contre le recul de l'horloge (un jour n'est compté que s'il est plus tard que le dernier jour compté) et contre le changement de mois.
// DONNÉES : partie.fidelite = { mois: "2026-12", jours: [3, 5, ...], recu: false, boussoles: 0, guide: null | "Rivetin" }. Anciennes parties : clé créée au premier usage.
// INTERFACE : window.FIDELITE = { etat(), compterJour(), utiliserBoussole(), carte(boite), PALIER, PIECES }
// À charger APRÈS jeu.js, file-messages.js, sauvages.js et carnet.js (script classique).
(function () {
  "use strict";
  const PALIER = 20, PIECES = 500, MAX_BOUSSOLES = 9;

  // ---------- la date locale ----------
  function aujourdhui() {
    const d = new Date();
    return { mois: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), jour: d.getDate() };
  }

  // ---------- les données ----------
  function donnees() {
    if (typeof partie === "undefined" || !partie) return null;
    let f = partie.fidelite;
    if (!f || typeof f !== "object" || Array.isArray(f)) f = partie.fidelite = {};
    if (typeof f.mois !== "string" || !/^\d{4}-\d{2}$/.test(f.mois)) f.mois = "";
    if (!Array.isArray(f.jours)) f.jours = [];
    f.jours = f.jours.filter(j => Number.isInteger(j) && j >= 1 && j <= 31).filter((j, i, t) => t.indexOf(j) === i).sort((a, b) => a - b);
    f.recu = f.recu === true;
    if (!Number.isInteger(f.boussoles) || f.boussoles < 0) f.boussoles = 0;
    if (f.boussoles > MAX_BOUSSOLES) f.boussoles = MAX_BOUSSOLES;
    if (typeof f.guide !== "string") f.guide = null;
    return f;
  }
  function lire() {
    const f = donnees(); if (!f) return null;
    const a = aujourdhui();
    // un mois qui n'est pas le mois de la sauvegarde : l'affichage repart de 0 sans rien modifier (le vrai changement se fait au prochain jour compté)
    const memeMois = f.mois === a.mois;
    return { mois: f.mois, jours: memeMois ? f.jours.slice() : [], nb: memeMois ? f.jours.length : 0, palier: PALIER, recu: memeMois ? f.recu : false, boussoles: f.boussoles, guide: f.guide, memeMois };
  }
  function sauvegarder() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }
  function dire(t, ms) { try { messageTemporaire(t, ms || 6000); } catch (e) { /* rien */ } }

  // ---------- compter le jour ----------
  // renvoie { compte: true/false, nb, atteint: true/false }
  function compterJour() {
    const f = donnees(); if (!f) return { compte: false, nb: 0, atteint: false };
    const a = aujourdhui();
    if (f.mois && a.mois < f.mois) return { compte: false, nb: f.jours.length, atteint: false };   // l'horloge a reculé jusqu'à un mois passé : on ne compte rien, on ne perd rien
    if (f.mois !== a.mois) { f.mois = a.mois; f.jours = []; f.recu = false; }   // nouveau mois : on repart à 0 (les boussoles gagnées avant sont gardées)
    const dernier = f.jours.length ? f.jours[f.jours.length - 1] : 0;
    if (a.jour <= dernier) return { compte: false, nb: f.jours.length, atteint: false };   // déjà compté aujourd'hui (ou horloge reculée dans le mois)
    f.jours.push(a.jour);
    let atteint = false;
    if (f.jours.length >= PALIER && !f.recu) {
      f.recu = true; atteint = true;
      if (f.boussoles < MAX_BOUSSOLES) f.boussoles++;
    }
    sauvegarder();
    if (atteint) dire("Bravo, ça fait " + PALIER + " jours de jeu ce mois-ci ! Tu gagnes une boussole colossale : ouvre « Quoi faire ? » pour l'utiliser.", 7000);
    return { compte: true, nb: f.jours.length, atteint };
  }

  // ---------- les Colossaux pas encore attrapés ----------
  function dejaAttrape(nom) {
    try { return !!(typeof k_liste === "function" ? k_liste("capturees")[nom] : partie.capturees && partie.capturees[nom]); } catch (e) { return false; }
  }
  function colossauxAAttraper() {   // le premier stade de chaque famille de Colossaux dont AUCUN membre n'est attrapé
    const res = [];
    try {
      for (const c of CREATURES) {
        if (c.rang !== "supergiga" || c.stade !== 1 || !FICHE[c.nom]) continue;
        const famille = CREATURES.filter(x => x.famille === c.famille && x.rang === "supergiga");
        if (famille.some(x => dejaAttrape(x.nom))) continue;
        res.push(c.nom);
      }
    } catch (e) { /* rien */ }
    return res;
  }

  // ---------- faire apparaître le Colossal ----------
  function zoneOuverte(z) { try { return !window.MONDE_PLUS || typeof MONDE_PLUS.calculerOuvert !== "function" || MONDE_PLUS.calculerOuvert(z.nom) !== false; } catch (e) { return true; } }
  function vivant() { try { return SV.liste.find(s => s && !s.retiree && s.fidelite) || null; } catch (e) { return null; } }
  function pret() { try { return typeof SV !== "undefined" && SV.monde && SV.groupe && typeof s_apparaitre1 === "function" && typeof joueur !== "undefined" && joueur; } catch (e) { return false; } }
  function poser(nom) {
    if (!pret()) return null;
    const jx = joueur.position.x, jz = joueur.position.z;
    let zones = (SV.monde.zones || []).filter(z => z && !z.grotte && zoneOuverte(z));
    const natale = zones.filter(z => typeof SUPERGIGA !== "undefined" && z.nom === SUPERGIGA.zone);
    // sa maison (la vieille mine) si elle est ouverte, sinon une autre zone déjà ouverte, la plus proche d'abord
    zones = natale.concat(zones.filter(z => !natale.includes(z)).sort((a, b) => Math.hypot(a.centre.x - jx, a.centre.z - jz) - Math.hypot(b.centre.x - jx, b.centre.z - jz)));
    const oc = s_choisirNom, om = s_milieu;
    let res = null;
    try {
      s_choisirNom = () => nom; s_milieu = () => "sol";
      for (const z of zones) {
        for (let i = 0; i < 12 && !res; i++) {
          const p = s_pointHabitat(z, "sol");
          if (!p || Math.hypot(p.x - jx, p.z - jz) < 25) continue;
          const s = s_apparaitre1(z, p);
          if (s) { if (s.nom === nom) res = s; else { const k = SV.liste.indexOf(s); if (k >= 0) SV.liste.splice(k, 1); s_detruire(s); } }
        }
        if (res) break;
      }
    } catch (e) { console.error(e); } finally { s_choisirNom = oc; s_milieu = om; }
    if (res) { res.fidelite = true; res.vie = 1e9; res.rare = false; }   // il ne repart pas : à toi d'aller le chercher
    return res;
  }

  // ---------- utiliser la boussole ----------
  // renvoie { ok, message }
  function utiliserBoussole() {
    const f = donnees();
    if (!f || f.boussoles < 1) return { ok: false, message: "Tu n'as pas de boussole colossale pour l'instant." };
    if (f.guide) return { ok: false, message: "Ta boussole colossale te guide déjà : suis la flèche !" };
    const reste = colossauxAAttraper();
    if (!reste.length) {
      f.boussoles--; partie.pieces = (partie.pieces || 0) + PIECES; sauvegarder();
      const m = "Tu as déjà attrapé tous les Colossaux, bravo ! À la place, la boussole te donne " + PIECES + " pièces.";
      dire(m, 6000); return { ok: true, pieces: PIECES, message: m };
    }
    if (typeof etat !== "undefined" && etat !== "pre") return { ok: false, message: "Reviens sur la carte pour utiliser ta boussole." };
    const nom = reste[0], s = poser(nom);
    if (!s) return { ok: false, message: "Le Colossal n'a pas trouvé sa place pour l'instant : réessaie dans un petit moment." };
    f.boussoles--; f.guide = nom; sauvegarder();
    const m = "La boussole colossale s'éveille : suis la flèche pour trouver un Colossal !";
    dire(m, 6000); majFleche();
    return { ok: true, nom, zone: s.zone && s.zone.nom, message: m };
  }

  // ---------- la flèche ----------
  let hud = null, cssPose = false;
  function css() {
    if (cssPose) return; cssPose = true;
    const s = document.createElement("style"); s.id = "fd-css";
    s.textContent =
      "#fd-fleche{position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:850;display:none;align-items:center;gap:10px;background:rgba(236,246,255,.94);border:2px solid #5a86b8;border-radius:30px;padding:4px 14px 4px 8px;font-size:15px;font-weight:700;color:#2a2a2a;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.25);max-width:92vw}" +
      "#fd-fleche .fd-fl{width:34px;height:34px;flex:none}#fd-fleche span{white-space:nowrap}" +
      "@media (max-width:600px),(max-height:520px){#fd-fleche{left:8px;top:152px;transform:none;font-size:13px;gap:6px;padding:3px 10px 3px 5px}#fd-fleche .fd-fl{width:28px;height:28px}}" +
      ".fd-carte{background:#eaf3ff;border:2px solid #9ebbe0;border-radius:12px;padding:8px 12px;margin:6px 0;font-size:14px;line-height:1.35;color:#26331f}" +
      ".fd-carte b{display:block;font-size:16px}.fd-barre{height:10px;background:#cfdcec;border-radius:6px;margin:6px 0;overflow:hidden}.fd-barre i{display:block;height:100%;background:#4a86c8;border-radius:6px}" +
      ".fd-carte small{display:block;color:#4d5d73}.fd-carte button{display:block;width:100%;min-height:44px;margin-top:6px;border:2px solid #d9b73f;background:#fff0b8;border-radius:12px;font:700 15px system-ui,-apple-system,sans-serif;color:#26331f;cursor:pointer;padding:6px 12px}" +
      "@media (max-height:520px){.fd-carte{padding:5px 10px;margin:4px 0}.fd-carte button{min-height:38px}}";
    document.head.appendChild(s);
  }
  function majFleche() {
    try {
      const f = donnees();
      if (!f || !f.guide || (typeof etat !== "undefined" && etat !== "pre") || !pret()) { if (hud) hud.style.display = "none"; return; }
      const s = vivant();
      if (!s) { if (hud) hud.style.display = "none"; return; }
      css();
      if (!hud) {
        hud = document.createElement("div"); hud.id = "fd-fleche";
        hud.innerHTML = '<svg class="fd-fl" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#5a86b8" stroke-width="2"/><g id="fd-fl-g"><path d="M20 5 L29 26 L20 21 L11 26 Z" fill="#d8443a"/></g></svg><span id="fd-bt"></span>';
        document.body.appendChild(hud);
      }
      const dx = s.x - joueur.position.x, dz = s.z - joueur.position.z, dir = new THREE.Vector3(); camera.getWorldDirection(dir);
      const rot = (Math.atan2(dir.x, dir.z) - Math.atan2(dx, dz)) * 180 / Math.PI;
      hud.querySelector("#fd-fl-g").setAttribute("transform", "rotate(" + rot.toFixed(1) + " 20 20)");
      hud.querySelector("#fd-bt").textContent = "Colossal : " + Math.round(Math.hypot(dx, dz)) + " m";
      hud.style.display = "flex";
    } catch (x) { if (hud) hud.style.display = "none"; }
  }

  // ---------- la boucle : jour de jeu, flèche, reprise après rechargement ----------
  let origine = null, jourFait = "", absent = 0;
  function surveiller() {
    try {
      if (typeof partie === "undefined" || !partie || typeof etat === "undefined" || typeof joueur === "undefined" || !joueur) return;
      if (etat === "depart" || etat === "chargement" || etat === "histoire") return;
      const a = aujourdhui(), cle = a.mois + "-" + a.jour;
      if (cle !== jourFait) {
        const px = joueur.position.x, pz = joueur.position.z;
        if (!origine || origine.cle !== cle) origine = { cle, x: px, z: pz };
        if (etat === "combat" || Math.hypot(px - origine.x, pz - origine.z) > 4) { compterJour(); jourFait = cle; }
      }
      const f = donnees();
      if (f && f.guide) {
        if (dejaAttrape(f.guide)) { f.guide = null; sauvegarder(); }
        else if (etat === "pre" && pret() && !vivant()) {   // page rechargée (ou Colossal parti) : il revient, la boussole n'est pas perdue
          if (++absent >= 3) { absent = 0; if (!poser(f.guide)) { /* on réessaiera */ } }
        }
      }
      majFleche();
    } catch (e) { /* rien : la fidélité ne doit jamais gêner le jeu */ }
  }
  setInterval(surveiller, 500);

  // ---------- la petite carte (« Quoi faire ? », onglet Aujourd'hui) ----------
  function carte(boite) {
    const f = donnees(); if (!f || !boite) return null;
    css();
    const c = document.createElement("div"); c.className = "fd-carte";
    boite.appendChild(c);
    function dessiner() {
      const e = lire();
      c.innerHTML = "";
      const t = document.createElement("b"); t.textContent = "Jours de jeu ce mois : " + e.nb + " / " + PALIER; c.appendChild(t);
      const bar = document.createElement("div"); bar.className = "fd-barre"; const i = document.createElement("i"); i.style.width = Math.min(100, Math.round(e.nb / PALIER * 100)) + "%"; bar.appendChild(i); c.appendChild(bar);
      const p = document.createElement("small");
      p.textContent = e.recu ? "Bravo, ta récompense du mois est gagnée !" : "Pas besoin de jouer tous les jours : chaque jour compte, et rien ne se perd. À " + PALIER + " jours : une boussole colossale.";
      c.appendChild(p);
      if (e.guide) { const g = document.createElement("small"); g.textContent = "Ta boussole colossale te guide : suis la flèche à l'écran !"; c.appendChild(g); }
      else if (e.boussoles > 0) {
        const b = document.createElement("button"); b.type = "button";
        b.textContent = "Utiliser la boussole colossale" + (e.boussoles > 1 ? " (x" + e.boussoles + ")" : "");
        b.addEventListener("click", function () {
          try { if (typeof t_fermer === "function") t_fermer(); } catch (x) { /* rien */ }   // la fenêtre ferme d'abord : l'état redevient « pre »
          const r = utiliserBoussole();
          if (!r.ok) dire(r.message, 5000);
        });
        c.appendChild(b);
      }
    }
    dessiner();
    return c;
  }

  window.FIDELITE = { etat: lire, compterJour, utiliserBoussole, carte, colossauxAAttraper, PALIER, PIECES };
})();
