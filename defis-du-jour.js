// defis-du-jour.js : « Défis du jour » (Codeur 331, évaluation 3, chantier 2 : une raison de revenir demain).
// Trois petits défis tirés chaque jour avec la date locale (les mêmes toute la journée, d'autres le lendemain), adaptés à la progression
// (zones ouvertes, niveau). Chaque défi fini donne des pièces ; les trois donnent un bonus et un nouveau halo pour la créature compagnon.
// Série de jours « 3 jours de suite ! » : jamais de punition, rater un jour ne retire rien (une nouvelle série peut toujours commencer).
// À charger APRÈS jeu.js (script classique). N'édite aucun autre fichier : il suit les compteurs de la partie et enveloppe evenementMission.
//
// INTERFACE : window.ouvrirDefisDuJour()      fenêtre « Défis du jour » (menu pause > Plus)
//             window.defisJourRestants()      nombre de défis pas encore finis aujourd'hui (le menu met un point ● sur « Plus »)
//             window.DEFIS_DU_JOUR            { etat() (= lire), tirer(date), HALOS } pour les essais
// DONNÉES (dans la partie, donc dans la sauvegarde ; une ancienne partie n'a simplement pas partie.petitsDefis) :
//   partie.petitsDefis = { date, defis: [{ type, texte, but, prog, ok, pieces, element? }], bonus (bool), vu: { compteurs au dernier relevé },
//                          serie: { derniere, serie, meilleure, total }, halos: [ids gagnés], halo: id choisi ou "" }
(function () {
  "use strict";
  const HALOS = [
    { id: "or", nom: "Halo doré", couleurs: [0xf2c94c] },
    { id: "ciel", nom: "Halo ciel", couleurs: [0x56b8f2] },
    { id: "rose", nom: "Halo rose", couleurs: [0xf08ac0] },
    { id: "vert", nom: "Halo feuille", couleurs: [0x6fd36a] },
    { id: "violet", nom: "Halo violet", couleurs: [0xa57be8] },
    { id: "orange", nom: "Halo soleil", couleurs: [0xff9a3c] },
    { id: "arc", nom: "Halo arc-en-ciel", couleurs: [0xff5a5a, 0xffd23f, 0x5ad36a, 0x4aa8ff, 0xa57be8] },
    // Codeur 335 : halos de la collection (médailles d'Explorateur et de Maître, collection.js) : pas donnés par les défis du jour
    { id: "etoile", nom: "Halo étoilé", couleurs: [0xfff2a8, 0xf2c94c], coll: true },
    { id: "perle", nom: "Halo perle", couleurs: [0xe8f4ff, 0xbfa6e8], coll: true },
    { id: "argent", nom: "Halo argent", couleurs: [0xdfe3e8, 0x9aa6b2], coll: true },
  ];
  const css = (n) => "#" + n.toString(16).padStart(6, "0");
  const fond = (h) => h.couleurs.length > 1 ? "conic-gradient(" + h.couleurs.concat([h.couleurs[0]]).map(css).join(",") + ")" : css(h.couleurs[0]);

  // ---------- date et tirage ----------
  function aujourdhui() {
    if (typeof window.DATE_DEFI_FORCEE === "string") return window.DATE_DEFI_FORCEE;
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dateOk(d) { return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d); }
  function veille(date) {
    const p = date.split("-").map(Number), d = new Date(p[0], p[1] - 1, p[2] - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function graine(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function generateur(g) {   // mulberry32
    let a = g >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- progression du joueur ----------
  function niveauMoyen() { try { const e = partie.equipe; return e.reduce((s, c) => s + c.niv, 0) / e.length || 5; } catch (e) { return 5; } }
  function balade() { try { return typeof enBalade === "function" && enBalade(); } catch (e) { return false; } }
  function eau() { try { return typeof mi_aLEau === "function" ? mi_aLEau() : false; } catch (e) { return false; } }
  // Codeur 412 : monde actuel (1, 2 ou 3) ; dans les mondes 2 et 3 les défis ne demandent que ce qui vit / existe dans ce monde
  function mondeNum() { try { const n = window.MONDES && MONDES.actif && MONDES.actif(); return n === 2 || n === 3 ? n : 1; } catch (e) { return 1; } }
  function zonesMonde() {   // [{ nom, element, noms: [créatures qui y vivent] }] : zones déjà ouvertes (mi_zones) du monde actuel, avec leurs créatures (habitatsCarnet)
    const r = [];
    try {
      const hab = typeof habitatsCarnet === "function" ? habitatsCarnet() : [];
      (typeof mi_zones === "function" ? mi_zones() : []).forEach(z => {
        const h = hab.find(x => x.zone === z.nom); if (!h || !h.noms.length) return;
        r.push({ nom: z.nom, element: z.element, noms: h.noms });
      });
    } catch (e) { /* rien */ }
    return r;
  }
  function elementsDe(nom) { try { const f = FICHE[nom]; return f ? (f.elements || [f.element]) : []; } catch (e) { return []; } }
  function elementsMonde() {   // éléments des zones ouvertes du monde actuel pour lesquels une créature vit vraiment dans la zone
    const l = [];
    zonesMonde().forEach(z => { if (z.element && !l.includes(z.element) && z.noms.some(n => elementsDe(n).includes(z.element))) l.push(z.element); });
    return l;
  }
  function inconnuesMonde() { try { return typeof k_creatures === "function" ? k_creatures().filter(c => k_etat(c.nom) === 0).length : 0; } catch (e) { return 0; } }
  function elementsOuverts() {
    if (mondeNum() > 1) { const l = elementsMonde(); if (l.length) return l; }
    try { if (typeof mi_zones === "function") { const l = []; mi_zones().forEach(z => { if (z.element && !l.includes(z.element)) l.push(z.element); }); if (l.length) return l; } } catch (e) { /* rien */ }
    return ["Plante"];
  }
  function areneOuverte() {
    const a = partie.arene, s = partie.stats || {};
    if (mondeNum() > 1) return !!(a && (a.matchs > 0 || a.gagnes > 0));   // Codeur 412 : l'arène d'un autre monde : seulement si on y a déjà joué (partie.arene est celle de ce monde)
    return !!(a && (a.matchs > 0 || a.gagnes > 0)) || s.combatsGagnes >= 5;
  }
  function pieces(niv, coef) { return Math.max(20, Math.min(70, Math.round((15 + 2.5 * niv) * coef / 5) * 5)); }

  // les modèles de défis : ok() = possible pour ce joueur ; fabriquer(rng, niv) = le défi
  const MODELES = [
    { type: "capture-n", ok: () => !balade(), faire: (r, n) => { const but = n < 6 ? 1 : 2; return { but, texte: "Attrape " + (but === 1 ? "une créature" : but + " créatures") + " sauvages.", pieces: pieces(n, 1) }; } },
    { type: "capture-element", ok: () => !balade(), faire: (r, n) => { const l = elementsOuverts(), element = l[Math.floor(r() * l.length)], but = n < 6 ? 1 : 2; return { but, element, texte: "Attrape " + (but === 1 ? "une créature" : but + " créatures") + " de type " + element + ".", pieces: pieces(n, 1.2) }; } },
    { type: "combats", ok: () => !balade(), faire: (r, n) => { const but = n < 8 ? 2 : 3; return { but, texte: "Gagne " + but + " combats.", pieces: pieces(n, 1) }; } },
    { type: "arene", ok: () => !balade() && areneOuverte(), faire: (r, n) => ({ but: 1, texte: "Gagne 1 match d'arène.", pieces: pieces(n, 1.4) }) },
    { type: "grandir", ok: () => true, faire: (r, n) => ({ but: 1, texte: "Fais grandir une créature d'un niveau (combats, arène ou potion).", pieces: pieces(n, 0.9) }) },
    { type: "carnet", ok: () => mondeNum() === 1 || inconnuesMonde() >= 3, faire: (r, n) => { const but = n < 8 ? 2 : 3; return { but, texte: "Découvre " + but + " nouvelles créatures dans le carnet.", pieces: pieces(n, 1) }; } },
    { type: "photo", ok: () => true, faire: (r, n) => ({ but: 2, texte: "Prends 2 photos de créatures (tout près d'elles).", pieces: pieces(n, 0.9) }) },
    { type: "fruits", ok: () => mondeNum() === 1,   // mondes 2 et 3 : pas d'arbres fruitiers (seulement un panneau de cueillette) : pas de défi « arbres fruitiers »
      faire: (r, n) => ({ but: 4, texte: "Cueille 4 fruits dans les arbres fruitiers.", pieces: pieces(n, 0.8) }) },
    { type: "capture-zone", ok: () => mondeNum() > 1 && !balade() && zonesMonde().length > 0, faire: (r, n) => { const l = zonesMonde(), z = l[Math.floor(r() * l.length)]; return { but: 1, zone: z.nom, texte: "Attrape une créature qui vit dans « " + z.nom + " ».", pieces: pieces(n, 1.2) }; } },
    { type: "peche", ok: () => mondeNum() === 1 && eau(), faire: (r, n) => ({ but: 1, texte: "Pêche une créature (étang, plage ou trou dans la glace).", pieces: pieces(n, 0.9) }) },
  ];
  function tirer(date) {
    const r = generateur(graine("petits-defis|" + date + (mondeNum() > 1 ? "|monde" + mondeNum() : ""))), n = niveauMoyen();
    const dispo = MODELES.filter(m => { try { return m.ok(); } catch (e) { return false; } });
    const pris = [];
    while (pris.length < 3 && dispo.length) pris.push(dispo.splice(Math.floor(r() * dispo.length), 1)[0]);
    return pris.map(m => Object.assign({ type: m.type, prog: 0, ok: false }, m.faire(r, n)));
  }

  // Codeur 335 : le défi photo dit comment prendre la photo selon l'appareil (le texte sauvegardé reste neutre, la phrase est refaite à l'affichage)
  function tactile() {
    try { if (typeof window.estTactile === "function") return !!window.estTactile(); } catch (e) { /* rien */ }
    return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }
  function texteDe(d) {
    if (d.type !== "photo") return d.texte;
    let k = "P"; try { k = TOUCHES.k("photo") || "P"; } catch (e) { /* rien */ }
    return "Prends " + d.but + " photos de créatures, tout près d'elles " + (tactile() ? "(bouton rond « P photo » à l'écran)." : "(touche " + k + ").");
  }

  // ---------- état sauvegardé ----------
  function lireSerie(s) {
    if (!s || typeof s !== "object") return { derniere: "", serie: 0, meilleure: 0, total: 0 };
    return { derniere: dateOk(s.derniere) ? s.derniere : "", serie: Math.max(0, s.serie | 0), meilleure: Math.max(0, s.meilleure | 0), total: Math.max(0, s.total | 0) };
  }
  function compteurs() {
    const s = (partie && partie.stats) || {}, a = (partie && partie.arene) || {};
    let vues = 0; try { vues = Object.keys(partie.vues || {}).length; } catch (e) { /* rien */ }
    return { combats: s.combatsGagnes | 0, arene: a.gagnes | 0, carnet: vues };
  }
  // Codeur 412 : un jeu de 3 défis PAR monde. Monde 1 : le jeu est partie.petitsDefis lui-même (rien ne change). Monde 2 ou 3 : une « vue » dont date, défis, bonus, vu et neuf
  // sont rangés dans partie.petitsDefis.autres[n], et dont la série, les halos et le halo choisi sont ceux de la racine (communs à tous les mondes).
  function vueMonde(r, m) {
    if (!r.autres || typeof r.autres !== "object" || Array.isArray(r.autres)) r.autres = {};
    let s = r.autres[m];
    if (!s || typeof s !== "object") s = r.autres[m] = { date: "", defis: [], bonus: false, vu: null };
    const v = {};
    ["date", "defis", "bonus", "vu", "neuf"].forEach(k => Object.defineProperty(v, k, { get: () => s[k], set: x => { s[k] = x; }, enumerable: true }));
    ["serie", "halos", "halo"].forEach(k => Object.defineProperty(v, k, { get: () => r[k], set: x => { r[k] = x; }, enumerable: true }));
    return v;
  }
  function lire() {
    if (typeof partie === "undefined" || !partie) return null;
    let r = partie.petitsDefis;
    const auj = aujourdhui(), m = mondeNum();
    if (m > 1) {
      if (!r || typeof r !== "object") r = partie.petitsDefis = { date: "", defis: [], bonus: false, vu: null, serie: lireSerie(null), halos: [], halo: "" };
    } else if (!r || typeof r !== "object" || !Array.isArray(r.defis) || r.defis.length !== 3 || !dateOk(r.date)) {
      r = partie.petitsDefis = { date: "", defis: [], bonus: false, vu: null, serie: lireSerie(null), halos: [], halo: "" };
    }
    let p = r;
    if (m > 1) {
      p = vueMonde(r, m);
      if (!Array.isArray(p.defis) || p.defis.length !== 3 || !dateOk(p.date)) { p.date = ""; p.defis = []; p.bonus = false; p.vu = null; }
    }
    p.serie = lireSerie(p.serie);
    if (!Array.isArray(p.halos)) p.halos = [];
    p.halos = p.halos.filter(id => HALOS.some(h => h.id === id));
    if (typeof p.halo !== "string" || (p.halo && !p.halos.includes(p.halo))) p.halo = "";
    if (p.date !== auj) {   // nouveau jour (ou première fois) : trois nouveaux défis
      p.date = auj; p.defis = tirer(auj); p.bonus = false; p.vu = compteurs(); p.neuf = true;
      try { sauver(); } catch (e) { /* rien */ }
    }
    p.defis.forEach(d => { d.but = Math.max(1, d.but | 0); d.prog = Math.max(0, d.prog | 0); d.ok = !!d.ok; d.pieces = Math.max(0, d.pieces | 0); });
    if (!p.vu || typeof p.vu !== "object") p.vu = compteurs();
    if (typeof r.dernierMonde === "number" && r.dernierMonde !== m) { p.vu = compteurs(); r.dernierMonde = m; }   // on vient de changer de monde : ce qui a été fait ailleurs ne compte pas ici
    else if (r.dernierMonde !== m && m > 1) r.dernierMonde = m;
    return p;
  }
  function restants() { const p = lire(); return p ? p.defis.filter(d => !d.ok).length : 0; }

  // ---------- progression ----------
  const niveauxVus = new WeakMap();   // créature -> { niv, nom } au dernier relevé
  function avancer(type, n, filtre) {
    const p = lire(); if (!p || !n) return;
    let change = false;
    p.defis.forEach(d => {
      if (d.ok || d.type !== type || (filtre && !filtre(d))) return;
      d.prog = Math.min(d.but, d.prog + n); change = true;
      if (d.prog >= d.but) terminer(p, d);
    });
    if (change) { try { sauver(); } catch (e) { /* rien */ } if (fenetre) fenetre.rafraichir(); }
  }
  // Codeur 463 : pas d'annonce pendant l'intro ni le tutoriel (p.neuf reste vrai, l'annonce viendra après)
  function debutEnCours() {
    try { if (window.INTRO && typeof INTRO.actif === "function" && INTRO.actif()) return true; } catch (e) { /* rien */ }
    try { if (window.TUTO && typeof TUTO.actif === "function" && TUTO.actif()) return true; } catch (e) { /* rien */ }
    return false;
  }
  function releve() {
    if (typeof partie === "undefined" || !partie || (typeof etat !== "undefined" && (etat === "depart" || etat === "chargement"))) return;
    const p = lire(); if (!p) return;
    const c = compteurs(), v = p.vu;
    avancer("combats", Math.max(0, c.combats - (v.combats | 0)));
    avancer("arene", Math.max(0, c.arene - (v.arene | 0)));
    avancer("carnet", Math.max(0, c.carnet - (v.carnet | 0)));
    p.vu = c;
    let grandi = 0;
    try {
      (partie.equipe || []).concat(partie.enclos || []).forEach(cr => {
        if (!cr || typeof cr !== "object") return;
        const a = niveauxVus.get(cr);
        if (a && (cr.niv > a.niv || (cr.nom !== a.nom && cr.niv >= a.niv))) grandi++;
        niveauxVus.set(cr, { niv: cr.niv, nom: cr.nom });
      });
    } catch (e) { /* rien */ }
    avancer("grandir", grandi);
    if (p.neuf && !debutEnCours()) { p.neuf = false; annoncer("Défis du jour", "3 nouveaux défis t'attendent (menu, Plus, Défis du jour).", true); }
    poserHalo();
  }

  function terminer(p, d) {
    d.ok = true;
    partie.pieces = (partie.pieces | 0) + d.pieces;
    try { if (typeof compter === "function") compter(partie, "piecesGagnees", d.pieces); } catch (e) { /* rien */ }
    const s = p.serie, auj = p.date;
    let phrase = "";
    if (s.derniere !== auj) {   // premier défi fini de ce jour : la série avance (jamais de punition, un jour raté repart simplement à 1)
      s.serie = (s.derniere && s.derniere === veille(auj)) ? s.serie + 1 : 1;
      s.total++; s.derniere = auj; s.meilleure = Math.max(s.meilleure, s.serie);
      if (s.serie >= 2) phrase = " " + s.serie + " jours de suite !";
    }
    try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (e) { /* rien */ }
    try { if (typeof ajouterAuJournal === "function") ajouterAuJournal("Défi du jour réussi : " + texteDe(d)); } catch (e) { /* rien */ }
    let bonus = "";
    if (!p.bonus && p.defis.every(x => x.ok)) {
      p.bonus = true;
      const gain = 50; partie.pieces += gain;
      try { if (typeof compter === "function") compter(partie, "piecesGagnees", gain); } catch (e) { /* rien */ }
      const nouveau = HALOS.find(h => !h.coll && !p.halos.includes(h.id));
      if (nouveau) { p.halos.push(nouveau.id); p.halo = nouveau.id; bonus = " Les 3 défis sont finis : +" + gain + " pièces et un nouveau « " + nouveau.nom + " » pour ton compagnon !"; }
      else bonus = " Les 3 défis sont finis : +" + gain + " pièces de plus !";
      try { if (typeof ajouterAuJournal === "function") ajouterAuJournal("Les 3 défis du jour sont réussis." + (nouveau ? " Nouveau : " + nouveau.nom + "." : "")); } catch (e) { /* rien */ }
    }
    annoncer("Défi réussi !", texteDe(d) + " +" + d.pieces + " pièces." + phrase + bonus, false);
    try { sauver(); } catch (e) { /* rien */ }
    poserHalo();
  }

  // ---------- petite notification ----------
  let toast = null, toastT = 0;
  function afficherToast(titre, texte, doux) {
    try {
      if (!toast) { toast = document.createElement("div"); toast.id = "defis-toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast); }
      toast.className = doux ? "doux" : "";
      toast.innerHTML = "<b>" + (doux ? "&#9733; " : "&#10004; ") + titre + "</b><span></span>";
      toast.lastChild.textContent = " " + texte;
      toast.style.display = "block";
      clearTimeout(toastT); toastT = setTimeout(() => { toast.style.display = "none"; }, doux ? 5500 : 6500);
    } catch (e) { /* rien */ }
  }
  function annoncer(titre, texte, doux) {   // Codeur 335 : passe par la file des messages courts (file-messages.js) : chaque message à son tour, sans en perdre
    const F = window.FILE_MESSAGES;
    if (F && F.enfiler) F.enfiler(() => afficherToast(titre, texte, doux), 3200, () => { if (toast) toast.style.display = "none"; }, titre + texte);
    else afficherToast(titre, texte, doux);
  }

  // ---------- halo du compagnon ----------
  function donnerHalo(id) {   // Codeur 335 : appelé par collection.js ; renvoie le nom du halo s'il est nouveau, sinon null
    const p = lire(), h = HALOS.find(x => x.id === id); if (!p || !h || p.halos.includes(id)) return null;
    p.halos.push(id); if (!p.halo) p.halo = id;
    try { sauver(); } catch (e) { /* rien */ }
    poserHalo(); if (fenetre) { try { fenetre.rafraichir(); } catch (e) { /* rien */ } }
    return h.nom;
  }
  function poserHalo() {
    try {
      if (typeof compagnon === "undefined" || !compagnon || !compagnon.objet || typeof THREE === "undefined") return;
      const o = compagnon.objet, p = partie && partie.petitsDefis, id = p ? p.halo : "";
      const ancien = o.children.find(c => c.userData && c.userData.defiHalo !== undefined);
      if (ancien && ancien.userData.defiHalo === id) return;
      if (ancien) { o.remove(ancien); ancien.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); }
      const h = HALOS.find(x => x.id === id); if (!h) return;
      const g = new THREE.Group(); g.userData.defiHalo = id; g.userData.fusionNon = true;
      o.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(o), s = Math.max(0.1, o.scale.x);
      const rayon = Math.max(0.6, Math.min(2.2, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * 0.55)) / s;
      h.couleurs.forEach((col, i) => {
        const e = rayon * (1 + i * 0.09), l = rayon * 0.06;
        const m = new THREE.Mesh(new THREE.RingGeometry(e - l, e, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.y = (0.22 + i * 0.01) / s; m.userData.fusionNon = true; g.add(m);
      });
      const disque = new THREE.Mesh(new THREE.CircleGeometry(rayon, 40), new THREE.MeshBasicMaterial({ color: h.couleurs[0], transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      disque.rotation.x = -Math.PI / 2; disque.position.y = 0.2 / s; disque.userData.fusionNon = true; g.add(disque);
      o.add(g);
    } catch (e) { console.error(e); }
  }

  // ---------- événements du jeu (on enveloppe evenementMission, jeu.js n'est pas modifié) ----------
  function envelopper() {
    const f = window.evenementMission;
    if (typeof f !== "function" || f.defis) return;
    const g = function (type, d) {
      try {
        d = d || {};
        if (type === "capture") {
          avancer("capture-n", 1);
          let els = []; try { const fi = FICHE[d.nom]; els = fi ? (fi.elements || [fi.element]) : []; } catch (e) { /* rien */ }
          avancer("capture-element", 1, x => els.includes(x.element));
          avancer("capture-zone", 1, x => { try { const z = zonesMonde().find(y => y.nom === x.zone); return !!z && z.noms.includes(d.nom); } catch (e) { return false; } });
        } else if (type === "photo") avancer("photo", 1);
        else if (type === "fruits") avancer("fruits", Math.max(0, d.n | 0));
        else if (type === "peche") avancer("peche", 1);
      } catch (e) { console.error(e); }
      return f.apply(this, arguments);
    };
    g.defis = true; window.evenementMission = g;
  }

  // ---------- la fenêtre ----------
  let fenetre = null;
  function texteSerie(p) {
    const s = p.serie, auj = p.date;
    if (!s.total) return "Finis un défi pour commencer ta série de jours.";
    const encours = s.derniere === auj || s.derniere === veille(auj);
    let t = encours ? (s.serie > 1 ? "&#128293; " + s.serie + " jours de suite ! Bravo !" : "Un premier jour : reviens demain pour une série !") : "Une nouvelle série peut commencer aujourd'hui, à ton rythme.";
    t += " Jours avec un défi réussi : " + s.total + "." + (s.meilleure > 1 ? " Plus belle série : " + s.meilleure + " jours." : "");
    return t;
  }
  function ouvrir() {
    if (typeof t_ouvrir !== "function" || typeof partie === "undefined" || !partie) return;
    CSS();
    fenetre = t_ouvrir("Défis du jour", "3 petits défis, les mêmes toute la journée. Sans aucune obligation : reviens quand tu veux.", (boite, fen) => {
      const p = lire(); fenetre = fen;
      const nOk = p.defis.filter(d => d.ok).length;
      p.defis.forEach(d => {
        const l = t_el("div", "t-ligne dj-l" + (d.ok ? " dj-ok" : ""));
        l.innerHTML = '<span class="dj-i" aria-hidden="true">' + (d.ok ? "&#10004;" : "&#9733;") + '</span><div class="t-txt"><div class="dj-t"></div><div class="dj-b" role="progressbar" aria-valuemin="0" aria-valuemax="' + d.but + '" aria-valuenow="' + d.prog + '"><i style="width:' + Math.round(100 * d.prog / d.but) + '%"></i></div></div><div class="dj-r"><b>' + d.prog + " / " + d.but + "</b><br>" + (d.ok ? "fait !" : "+" + d.pieces + " pièces") + "</div>";
        l.querySelector(".dj-t").textContent = texteDe(d);
        boite.appendChild(l);
      });
      const hl = HALOS.find(h => !h.coll && !p.halos.includes(h.id));
      boite.appendChild(t_el("div", "t-msg", nOk === 3 ? "&#127881; Les 3 défis sont finis ! Reviens demain pour 3 nouveaux défis." : "Bonus : finis les 3 défis pour gagner 50 pièces" + (hl ? " et un nouveau halo pour ton compagnon." : ".")));
      boite.appendChild(t_el("div", "t-msg", texteSerie(p)));
      // les halos du compagnon
      const zone = t_el("div", "dj-halos");
      zone.appendChild(t_el("div", "dj-ht", "Halo de ton compagnon :"));
      const rang = t_el("div", "dj-rang");
      const puce = (h, possede) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "dj-h" + (possede && p.halo === (h ? h.id : "") ? " sel" : "") + (possede ? "" : " verr");
        b.title = h ? (possede ? h.nom : "Pas encore gagné") : "Sans halo"; b.setAttribute("aria-label", b.title);
        b.disabled = !possede; b.setAttribute("aria-pressed", possede && p.halo === (h ? h.id : "") ? "true" : "false");
        const pastille = document.createElement("span"); pastille.className = "dj-pa"; pastille.style.background = h ? (possede ? fond(h) : "#cfd6cc") : "#fff"; pastille.textContent = h ? (possede ? "" : "?") : "∅";
        b.appendChild(pastille);
        if (possede) b.addEventListener("click", () => { p.halo = h ? h.id : ""; try { sauver(); } catch (e) { /* rien */ } poserHalo(); fen.rafraichir(); });
        return b;
      };
      rang.appendChild(puce(null, true));
      HALOS.forEach(h => rang.appendChild(puce(h, p.halos.includes(h.id))));
      zone.appendChild(rang); boite.appendChild(zone);
      const pied = t_pied(boite);
      if (typeof window.ouvrirDefiDuJour === "function") pied.appendChild(t_btn("Le grand défi du jour", () => { t_fermer(); setTimeout(window.ouvrirDefiDuJour, 30); }, "or"));
    });
    return fenetre;
  }
  let cssFait = false;
  function CSS() {
    if (cssFait) return; cssFait = true;
    const s = document.createElement("style");
    s.textContent = ".dj-l{align-items:center}.dj-i{font-size:22px;width:28px;text-align:center;color:#e2b23a}.dj-ok .dj-i{color:#2f7a2b}.dj-ok{background:#e4f3dc}" +
      ".dj-t{font-size:15px;line-height:1.25}.dj-b{height:10px;background:#d9dfd5;border-radius:6px;margin-top:6px;overflow:hidden}.dj-b i{display:block;height:100%;background:#2f7a2b;border-radius:6px}" +
      ".dj-r{font-size:13px;text-align:right;white-space:nowrap;color:#4a5a47}" +
      ".dj-halos{margin:10px 0 2px}.dj-ht{font-size:14px;font-weight:600;margin-bottom:4px}.dj-rang{display:flex;flex-wrap:wrap;gap:8px}" +
      ".dj-h{border:3px solid transparent;background:none;border-radius:50%;padding:2px;cursor:pointer;min-width:44px;min-height:44px}.dj-h.sel{border-color:#2f7a2b}.dj-h.verr{cursor:default;opacity:.8}" +
      ".dj-pa{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:2px solid #b9c3b4;font-weight:700;color:#6d7a6b;margin:0 auto}" +
      "#defis-toast{position:fixed;left:50%;top:12px;transform:translateX(-50%);max-width:min(92vw,520px);background:#fff6d8;color:#1f2a1f;border:2px solid #e2b23a;border-radius:12px;padding:8px 14px;font:600 14px/1.35 system-ui,-apple-system,sans-serif;z-index:80;pointer-events:none;display:none;box-shadow:0 4px 14px rgba(0,0,0,.3)}" +
      "#defis-toast.doux{background:#e8f4ff;border-color:#56b8f2}" +
      "@media (max-width:560px),(max-height:520px){.dj-t{font-size:14px}.dj-r{font-size:12px}#defis-toast{font-size:13px;top:6px}}";
    document.head.appendChild(s);
  }

  window.ouvrirDefisDuJour = ouvrir;
  window.defisJourRestants = restants;
  window.DEFIS_DU_JOUR = { etat: lire, tirer, HALOS, releve, donnerHalo, texteDe };
  CSS(); envelopper();
  setInterval(() => { try { releve(); } catch (e) { console.error(e); } }, 1000);
})();
