// echoppe.js (Codeur 342, évaluation 5, chantier 7) : L'ÉCHOPPE DE MONSIEUR BASILE, des choix amusants avec les pièces.
// Monnaie du jeu seulement (jamais d'argent réel, pas de pub). Accès : bouton « L'échoppe » en haut de la boutique de chaque village (villages.js, ecranBoutique).
// Trois rayons :
//   Utile   : lot de 5 paniers, lot de 3 baies de soin, boussole des curieux (2 min : flèche + distance vers la créature NON VUE la plus proche).
//   Décor   : 3 halos pour le compagnon, vendus seulement ici (ajoutés à DEFIS_DU_JOUR.HALOS, marqués coll : les défis du jour ne les donnent pas).
//   Rareté  : « Halo Voie lactée » (6 anneaux), 1 500 pièces, but à long terme.
// Prix pensés avec les gains : un défi du jour 20-70, 3 défis + bonus ~200 par jour, paliers de collection 30-150, combats de village.
//   Départ = 100 pièces : la boussole (40) ou 5 paniers (90) sont possibles tout de suite ; baies (150) après quelques défis ; la rareté en une semaine environ.
// Données : partie.echoppe = { achats: { id: nombre }, boussoleFin: date (ms) }. Anciennes sauvegardes : clé créée au premier usage.
// Codeur 367 : bouton « Voir en 3D » sur les écharpes et les halos (aperçu tournant, un seul rendu, libéré à la fermeture).
// Interface : window.ECHOPPE = { ouvrir({retour, onglet}), articles, etat(), boussole(), acheter(a), raison(a), fermer() }. À charger après jeu.js et defis-du-jour.js.
(function () {
  "use strict";
  const DUREE_BOUSSOLE = 120000;
  // icône d'écharpe dans sa vraie couleur (SVG : l'émoji écharpe est toujours rouge)
  const icEcharpe = c => '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M5 11 Q16 4 27 11 L27 17 Q16 11 5 17 Z" fill="#' + c + '" stroke="rgba(0,0,0,.3)" stroke-width="1"/><path d="M19 15 L26 16 L24 29 L17 28 Z" fill="#' + c + '" stroke="rgba(0,0,0,.3)" stroke-width="1"/><path d="M20 20 L25 21 M19.6 23 L24.6 24" stroke="rgba(255,255,255,.55)" stroke-width="1.6"/></svg>';
  const ARTICLES = [
    { id: "paniers5", rayon: "utile", nom: "5 paniers", prix: 90, desc: "Pour attraper des créatures. Moins cher qu'un par un !", icone: "&#129530;" },
    { id: "paniers12", rayon: "utile", nom: "12 paniers", prix: 200, desc: "Un gros sac de paniers pour une longue balade.", icone: "&#129530;" },
    { id: "baies3", rayon: "utile", nom: "3 baies de soin", prix: 150, desc: "Une créature qui tient une baie se soigne toute seule quand elle est très fatiguée. Donne-la dans le menu Équipe.", icone: "&#127815;" },
    { id: "boussole", rayon: "utile", nom: "Boussole des curieux", prix: 40, desc: "Pendant 2 minutes, une flèche te montre la créature que tu n'as jamais vue la plus proche.", icone: "&#129517;" },
    { id: "boussole5", rayon: "utile", nom: "Grande boussole", prix: 90, desc: "Comme la boussole des curieux, mais elle marche 5 minutes.", icone: "&#129517;", minutes: 5 },
    { id: "echarpe-rouge", rayon: "habits", nom: "Écharpe rouge", prix: 120, desc: "Une écharpe douce et rouge autour du cou de ton personnage.", icone: icEcharpe("d8443a"), echarpe: { couleur: 0xd8443a } },
    { id: "echarpe-ciel", rayon: "habits", nom: "Écharpe bleu ciel", prix: 120, desc: "Une écharpe bleu ciel, comme un beau jour.", icone: icEcharpe("6cb8f0"), echarpe: { couleur: 0x6cb8f0 } },
    { id: "echarpe-soleil", rayon: "habits", nom: "Écharpe soleil", prix: 180, desc: "Une écharpe jaune et chaude, comme le soleil.", icone: icEcharpe("f2c94c"), echarpe: { couleur: 0xf2c94c } },
    { id: "halo-aurore", rayon: "decor", nom: "Halo aurore", prix: 250, desc: "Un anneau vert et bleu clair, comme une aurore, sous ton compagnon.", halo: { id: "aurore", nom: "Halo aurore", couleurs: [0x7ee8c0, 0x8ab4ff] } },
    { id: "halo-fleuri", rayon: "decor", nom: "Halo fleuri", prix: 300, desc: "Un anneau rose et vert, comme un petit jardin sous ton compagnon.", halo: { id: "fleuri", nom: "Halo fleuri", couleurs: [0xff8fb8, 0x8fe08f] } },
    { id: "halo-bonbon", rayon: "decor", nom: "Halo bonbon", prix: 350, desc: "Trois anneaux rose, jaune et bleu, tout doux.", halo: { id: "bonbon", nom: "Halo bonbon", couleurs: [0xff9ad5, 0xffe27a, 0x9ae6ff] } },
    { id: "halo-ocean", rayon: "decor", nom: "Halo océan", prix: 400, desc: "Trois anneaux bleus qui bougent comme des vagues.", halo: { id: "ocean", nom: "Halo océan", couleurs: [0x4aa8e8, 0x7fd6f0, 0xbfeaff] } },
    { id: "halo-lanterne", rayon: "decor", nom: "Halo lanterne", prix: 450, desc: "Une lueur orange de lanterne qui entoure ton compagnon.", halo: { id: "lanterne", nom: "Halo lanterne", couleurs: [0xffb347, 0xff7a3d, 0xffe08a] } },
    { id: "halo-voie", rayon: "rare", nom: "Halo Voie lactée", prix: 1500, desc: "Six anneaux de la couleur des étoiles. Le plus beau halo du jeu, pour les collectionneurs patients.", halo: { id: "voielactee", nom: "Halo Voie lactée", couleurs: [0xfff7d6, 0xbfa6e8, 0x7aa8ff, 0xffd0f0, 0xa8f0ff, 0xf2c94c] } },
  ];
  const RAYONS = [["utile", "Utile"], ["habits", "Habits"], ["decor", "Halos"], ["rare", "Rareté"]];

  // les halos de l'échoppe rejoignent la liste des halos du compagnon (pas donnés par les défis : coll)
  try {
    if (window.DEFIS_DU_JOUR && Array.isArray(DEFIS_DU_JOUR.HALOS)) for (const a of ARTICLES) if (a.halo && !DEFIS_DU_JOUR.HALOS.some(h => h.id === a.halo.id)) DEFIS_DU_JOUR.HALOS.push({ id: a.halo.id, nom: a.halo.nom, couleurs: a.halo.couleurs, coll: true, echoppe: true });
  } catch (e) { console.error(e); }

  function donnees() {
    if (typeof partie === "undefined" || !partie) return null;
    let e = partie.echoppe;
    if (!e || typeof e !== "object") e = partie.echoppe = {};
    if (!e.achats || typeof e.achats !== "object") e.achats = {};
    if (typeof e.echarpe !== "string") e.echarpe = "";
    if (typeof e.boussoleFin !== "number" || !isFinite(e.boussoleFin)) e.boussoleFin = 0;
    return e;
  }
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  function possedeHalo(a) { try { return DEFIS_DU_JOUR.etat().halos.includes(a.halo.id); } catch (e) { return false; } }
  function possedeEcharpe(a) { const e = donnees(); return !!e && (e.achats[a.id] || 0) > 0; }
  function boussoleActive() { const e = donnees(); return !!e && e.boussoleFin > Date.now(); }
  function setEtat(v) { try { etat = v; } catch (e) { /* rien */ } }
  function dire(t) { try { messageTemporaire(t, 3500); } catch (e) { /* rien */ } }

  // ---------- l'achat ----------
  function raison(a) {   // texte si l'achat est impossible, sinon ""
    if (a.halo && possedeHalo(a)) return "Tu l'as déjà !";
    if (a.echarpe && possedeEcharpe(a)) return "Tu l'as déjà !";
    if (a.minutes && boussoleActive()) return "Ta boussole marche encore.";
    if (a.id === "boussole" && boussoleActive()) return "Ta boussole marche encore.";
    if (a.id === "baies3" && typeof OBJETS_TENUS === "undefined") return "Pas disponible.";
    if (partie.pieces < a.prix) return "Il te manque " + fmt(a.prix - partie.pieces) + " pièces.";
    return "";
  }
  function acheter(a) {
    if (raison(a)) return null;
    const e = donnees();
    partie.pieces -= a.prix;
    let msg = "";
    if (a.id === "paniers5") { partie.paniers += 5; msg = "Merci ! +5 paniers (tu en as " + partie.paniers + ")."; }
    else if (a.id === "paniers12") { partie.paniers += 12; msg = "Merci ! +12 paniers (tu en as " + partie.paniers + ")."; }
    else if (a.echarpe) { e.echarpe = a.id; msg = a.nom + " achetée : ton personnage la porte !"; }
    else if (a.id === "baies3") { partie.objetsTenus = partie.objetsTenus || {}; partie.objetsTenus["Baie de soin"] = (partie.objetsTenus["Baie de soin"] || 0) + 3; msg = "Merci ! +3 baies de soin : donne-les dans le menu Équipe."; }
    else if (a.id === "boussole" || a.id === "boussole5") { e.boussoleFin = Date.now() + (a.minutes || 2) * 60000; msg = "La boussole marche pendant " + (a.minutes || 2) + " minutes : suis la flèche !"; majBoussole(); }
    else if (a.halo) {
      try { DEFIS_DU_JOUR.donnerHalo(a.halo.id); DEFIS_DU_JOUR.etat().halo = a.halo.id; DEFIS_DU_JOUR.releve(); } catch (x) { console.error(x); }
      msg = a.nom + " acheté : ton compagnon le porte !";
    }
    e.achats[a.id] = (e.achats[a.id] || 0) + 1;
    try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (x) { /* rien */ }
    try { if (typeof majEquipe === "function") majEquipe(); } catch (x) { /* rien */ }
    try { sauver(); } catch (x) { /* rien */ }
    majEcharpe();
    dire(msg);
    return msg;
  }

  function echarpePortee() {   // nouvelle écharpe 3D de celle que le personnage porte (ou null) : pour l'aperçu de « Mon personnage »
    try {
      const e = donnees(); if (!e || !e.echarpe || typeof THREE === "undefined") return null;
      const a = ARTICLES.find(x => x.echarpe && x.id === e.echarpe && (e.achats[x.id] || 0) > 0);
      return a ? fabEcharpe(a) : null;
    } catch (x) { return null; }
  }
  // ---------- l'aperçu 3D (Codeur 367) : un seul petit rendu à la fois, pour voir ce qu'on achète ----------
  // Écharpe : le personnage de l'enfant (son apparence) qui tourne, avec l'écharpe. Halo : le compagnon (ou, sans compagnon, juste les anneaux) avec le halo.
  // Un seul moteur WebGL, créé au premier aperçu, libéré à la fermeture de l'échoppe ; la scène (géométries, matériaux) est libérée à chaque changement.
  const AP_L = 200, AP_H = 150;
  let ap = null, apercuId = null;   // ap = { rendu, cv, sc, cam, pivot, raf, t0, derniere }
  function libererObjet3D(o) {
    o.traverse(n => {
      if (n.geometry && n.geometry.dispose) n.geometry.dispose();
      const m = n.material; if (!m) return;
      (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map && x.map.dispose) x.map.dispose(); if (x.dispose) x.dispose(); });
    });
  }
  function arreterApercu(toutLiberer) {
    if (!ap) return;
    if (ap.raf) { cancelAnimationFrame(ap.raf); ap.raf = 0; }
    if (ap.pivot) { ap.sc.remove(ap.pivot); libererObjet3D(ap.pivot); ap.pivot = null; }
    if (toutLiberer) {
      try { ap.rendu.dispose(); if (ap.rendu.forceContextLoss) ap.rendu.forceContextLoss(); } catch (e) { /* rien */ }
      if (ap.cv && ap.cv.parentNode) ap.cv.remove();
      ap = null;
    }
  }
  function moteurApercu() {
    if (ap) return ap;
    if (typeof THREE === "undefined") return null;
    try {
      const cv = document.createElement("canvas"); cv.width = AP_L; cv.height = AP_H; cv.className = "ec-cv";
      cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Aperçu 3D de l'article, qui tourne");
      const rendu = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "low-power" });
      rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); rendu.setSize(AP_L, AP_H, false); rendu.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xffffff, 0x8aa088, 1.0));
      const d = new THREE.DirectionalLight(0xfff2d8, 0.85); d.position.set(3, 5, 4); sc.add(d);
      const cam = new THREE.PerspectiveCamera(30, AP_L / AP_H, 0.05, 100);
      ap = { rendu, cv, sc, cam, pivot: null, raf: 0, t0: 0, derniere: 0 };
      return ap;
    } catch (e) { ap = null; return null; }
  }
  function scenePerso(a) {   // personnage + écharpe, pivot au centre du corps
    const pivot = new THREE.Group();
    let perso = null;
    try { if (typeof creerPersonnage === "function") perso = creerPersonnage(couleursDeLook(lookValide(partie.look))); } catch (e) { perso = null; }
    if (perso) pivot.add(perso);
    pivot.add(fabEcharpe(a));
    return { pivot, regard: 1.2, dist: 4.6, haut: 1.5 };
  }
  function sceneHalo(a) {   // compagnon + anneaux du halo (comme sur le compagnon du jeu)
    const pivot = new THREE.Group(); let o = null;
    try {
      const c = partie.equipe && (partie.equipe.find(x => x.pv > 0) || partie.equipe[0]);
      if (c && typeof modele === "function") {
        o = typeof optsModele === "function" ? modele(c.nom, optsModele(c)) : modele(c.nom);
        o.scale.multiplyScalar(0.8);
      }
    } catch (e) { o = null; }
    const parent = o || new THREE.Group();
    const s = o ? Math.max(0.1, o.scale.x) : 1;
    if (o) { pivot.add(o); pivot.updateMatrixWorld(true); }
    const b = o ? new THREE.Box3().setFromObject(o) : null;
    if (o) { const ct = b.getCenter(new THREE.Vector3()); o.position.x -= ct.x; o.position.z -= ct.z; o.position.y -= b.min.y; }
    const rayon = o ? Math.max(0.6, Math.min(2.2, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * 0.55)) / s : 1;
    const g = new THREE.Group();
    a.halo.couleurs.forEach((col, i) => {
      const e = rayon * (1 + i * 0.09), l = rayon * 0.06;
      const m = new THREE.Mesh(new THREE.RingGeometry(e - l, e, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.y = (0.22 + i * 0.01) / s; g.add(m);
    });
    const disque = new THREE.Mesh(new THREE.CircleGeometry(rayon, 40), new THREE.MeshBasicMaterial({ color: a.halo.couleurs[0], transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    disque.rotation.x = -Math.PI / 2; disque.position.y = 0.2 / s; g.add(disque);
    parent.add(g); if (!o) pivot.add(parent);
    pivot.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(pivot), sz = bb.getSize(new THREE.Vector3());
    const diag = Math.sqrt(sz.x * sz.x + sz.y * sz.y + sz.z * sz.z);
    return { pivot, regard: Math.max(0.1, sz.y * 0.4), dist: Math.max(1.2, diag * 0.5 / Math.sin(15 * Math.PI / 180) * 0.85), haut: sz.y * 0.5 + Math.max(0.5, diag * 0.35) };
  }
  function lancerApercu(boite, a) {   // boite = le cadre de l'article ; remet le canvas dedans et démarre la rotation
    arreterApercu(false);
    const m = moteurApercu(); if (!m) { boite.textContent = "L'aperçu 3D ne marche pas sur cet appareil."; return; }
    let r;
    try { r = a.echarpe ? scenePerso(a) : sceneHalo(a); } catch (e) { console.error(e); boite.textContent = "Aperçu indisponible."; return; }
    m.pivot = r.pivot; m.sc.add(r.pivot);
    m.cam.position.set(0, r.haut, r.dist * 0.98); m.cam.lookAt(0, r.regard, 0);
    boite.appendChild(m.cv);
    const calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    m.t0 = 0; m.derniere = 0;
    const image = t => { if (!ap || ap !== m || !m.pivot) return; m.pivot.rotation.y = calme ? 0.5 : (t / 1000) * 0.9; m.rendu.render(m.sc, m.cam); };
    const boucle = t => {
      if (!ap || ap !== m || !m.pivot) return;
      m.raf = requestAnimationFrame(boucle);
      if (t - m.derniere < 33) return;   // environ 30 images par seconde
      m.derniere = t; if (!m.t0) m.t0 = t; image(t - m.t0);
    };
    image(0);
    if (!calme) m.raf = requestAnimationFrame(boucle);
  }

  // ---------- l'écran ----------
  let fen = null, onglet = "utile", confirmation = null, retourFn = null, message = "";
  function css() {
    if (document.getElementById("ec-style")) return;
    const s = document.createElement("style"); s.id = "ec-style";
    s.textContent = ".ec-fond{position:fixed;inset:0;z-index:9300;background:rgba(20,30,50,.55);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box}" +
      ".ec-boite{background:#fffaf0;color:#2a2a2a;border-radius:16px;width:min(560px,100%);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow:hidden;display:flex;flex-direction:column;padding:14px 16px;box-sizing:border-box;font-family:inherit;box-shadow:0 8px 30px rgba(0,0,0,.35)}" +
      ".ec-tete{display:flex;align-items:center;justify-content:space-between;gap:8px}.ec-tete h2{margin:0;font-size:21px}.ec-pieces{background:#ffe9a8;border-radius:12px;padding:5px 12px;font-weight:700;font-size:15px;white-space:nowrap}" +
      ".ec-sous{font-size:14px;opacity:.8;margin:4px 0 8px}.ec-onglets{display:flex;gap:6px;margin:6px 0 8px}" +
      ".ec-onglet{flex:1;min-height:44px;border:2px solid #e0c98a;background:#fff;border-radius:12px;font-size:16px;font-weight:600;cursor:pointer;font-family:inherit}.ec-onglet.sel{background:#ffd966;border-color:#d9a82c}" +
      ".ec-art{display:flex;align-items:center;gap:10px;border:1px solid #ead9a8;background:#fff;border-radius:12px;padding:8px 10px;margin:6px 0}" +
      ".ec-ico{font-size:28px;width:36px;text-align:center;flex:none}.ec-txt{flex:1;min-width:0;font-size:14px;line-height:1.3}.ec-txt b{font-size:16px}" +
      ".ec-pts{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}.ec-pt{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.25)}" +
      ".ec-btn{min-height:44px;min-width:92px;border:0;border-radius:12px;padding:6px 12px;font-size:15px;font-weight:700;background:#3a9a4a;color:#fff;cursor:pointer;font-family:inherit;flex:none}" +
      ".ec-btn.non{background:#c0503a}.ec-btn.gris{background:#8a8f99}.ec-btn:disabled,.ec-btn.pasassez{background:#c9c9c9;color:#666}" +
      ".ec-conf{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:none}.ec-q{font-weight:700;font-size:15px;flex:1 1 100%}" +
      ".ec-msg{background:#e6f5e0;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:15px}.ec-pied{flex:none;margin-top:6px;text-align:right;background:#fffaf0;padding:6px 0 2px;border-top:1px solid #ead9a8}" +
      ".ec-tete,.ec-sous,.ec-onglets{flex:none}.ec-zone{position:relative;flex:1 1 auto;min-height:0;display:flex}.ec-liste{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}" +
      ".ec-plus{position:absolute;left:0;right:0;bottom:0;height:34px;display:none;align-items:flex-end;justify-content:center;pointer-events:none;background:linear-gradient(rgba(255,250,240,0),#fffaf0 85%);font-size:13px;font-weight:700;color:#8a6a10;padding-bottom:2px}.ec-zone.encore .ec-plus{display:flex}" +
      ".ec-voir{display:inline-block;margin-top:4px;min-height:34px;border:2px solid #d9a82c;background:#fff4cf;border-radius:10px;padding:2px 10px;font-size:14px;font-weight:700;color:#5a4208;cursor:pointer;font-family:inherit}.ec-voir.sel{background:#ffd966}" +
      ".ec-apercu{flex:1 1 100%;display:flex;justify-content:center;border-radius:12px;background:linear-gradient(#cfe8f6,#e9f3d8);margin-top:2px;min-height:150px}.ec-cv{width:200px;height:150px;max-width:100%;display:block}" +
      ".ec-onglet{padding:0 4px}@media (max-height:520px){.ec-boite{padding:6px 12px}.ec-pied{margin-top:2px;padding:4px 0 0}.ec-onglet{min-height:40px}.ec-btn{min-height:40px}.ec-txt{font-size:13px}.ec-msg{padding:4px 8px;margin:3px 0;font-size:14px}.ec-art{padding:5px 8px;margin:4px 0}.ec-sous{margin:2px 0 4px}.ec-onglets{margin:3px 0 4px}.ec-tete h2{font-size:18px}.ec-ico{font-size:22px}}" +
      "#ec-boussole{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:850;display:none;align-items:center;gap:10px;background:rgba(255,250,230,.93);border:2px solid #d9a82c;border-radius:30px;padding:4px 14px 4px 8px;font-size:15px;font-weight:700;color:#2a2a2a;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.25);max-width:92vw}" +
      "#ec-boussole .ec-fl{width:34px;height:34px;flex:none}#ec-boussole small{font-weight:600;opacity:.75}#ec-boussole span{white-space:nowrap}" +
      "@media (max-width:600px),(max-height:520px){#ec-boussole{left:8px;top:112px;transform:none;font-size:13px;gap:6px;padding:3px 10px 3px 5px}#ec-boussole .ec-fl{width:28px;height:28px}}";
    document.head.appendChild(s);
  }
  function fermer() {
    if (!fen) return;
    arreterApercu(true); apercuId = null;
    fen.remove(); fen = null; confirmation = null; message = ""; setEtat("pre");
    const r = retourFn; retourFn = null; if (r) { try { r(); } catch (e) { /* rien */ } }
  }
  function ligneBase(a) {
    const l = document.createElement("div"); l.className = "ec-art";
    const pts = a.halo ? '<span class="ec-pts">' + a.halo.couleurs.map(c => '<span class="ec-pt" style="background:#' + c.toString(16).padStart(6, "0") + '"></span>').join("") + "</span>" : "";
    l.innerHTML = '<div class="ec-ico">' + (a.icone || "&#10024;") + '</div><div class="ec-txt"><b>' + a.nom + "</b>" + pts + "<br>" + a.desc + "</div>";
    if (confirmation === a.id) {
      const c = document.createElement("div"); c.className = "ec-conf";
      c.innerHTML = '<div class="ec-q">Acheter pour ' + fmt(a.prix) + " pièces ?</div>";
      const oui = document.createElement("button"); oui.type = "button"; oui.className = "ec-btn"; oui.textContent = "Oui";
      oui.addEventListener("click", () => { const m = acheter(a); confirmation = null; message = m || raison(a); dessiner(); });
      const non = document.createElement("button"); non.type = "button"; non.className = "ec-btn non"; non.textContent = "Non";
      non.addEventListener("click", () => { confirmation = null; dessiner(); });
      c.appendChild(oui); c.appendChild(non); l.appendChild(c); l.style.flexWrap = "wrap";
      return l;
    }
    if (a.echarpe && possedeEcharpe(a)) {
      const e = donnees(), porte = e.echarpe === a.id, bt = document.createElement("button"); bt.type = "button";
      bt.className = "ec-btn" + (porte ? " gris" : ""); bt.textContent = porte ? "Enlever" : "Mettre";
      bt.addEventListener("click", () => { e.echarpe = porte ? "" : a.id; majEcharpe(); try { sauver(); } catch (x) { /* rien */ } message = porte ? "Écharpe enlevée." : a.nom + " : ton personnage la porte !"; dessiner(); });
      l.appendChild(bt); return l;
    }
    const r = raison(a), b = document.createElement("button"); b.type = "button";
    b.className = "ec-btn" + (r ? " pasassez" : ""); b.textContent = r === "Tu l'as déjà !" ? "Tu l'as" : fmt(a.prix) + " pièces";
    b.addEventListener("click", () => {
      const r2 = raison(a);
      if (r2) { message = r2; dire(r2); } else confirmation = a.id;
      dessiner();
    });
    l.appendChild(b);
    return l;
  }
  function ligneArticle(a) {
    const l = ligneBase(a);
    if (!(a.echarpe || a.halo)) return l;
    const txt = l.querySelector(".ec-txt");
    if (txt && confirmation !== a.id) {
      const v = document.createElement("button"); v.type = "button"; v.className = "ec-voir" + (apercuId === a.id ? " sel" : "");
      v.textContent = apercuId === a.id ? "Cacher l'aperçu" : "\u{1F441} Voir en 3D";
      v.addEventListener("click", () => { apercuId = apercuId === a.id ? null : a.id; confirmation = null; dessiner(); });
      txt.appendChild(document.createElement("br")); txt.appendChild(v);
    }
    if (apercuId === a.id) {
      l.style.flexWrap = "wrap";
      const p = document.createElement("div"); p.className = "ec-apercu"; p.dataset.id = a.id; l.appendChild(p);
    }
    return l;
  }
  function dessiner() {
    if (!fen) return;
    arreterApercu(false);
    const bo = fen.firstChild; bo.innerHTML = "";
    const t = document.createElement("div"); t.className = "ec-tete";
    t.innerHTML = '<h2>L\'échoppe de Basile</h2><span class="ec-pieces">' + fmt(partie.pieces) + " pièces</span>";
    bo.appendChild(t);
    const s = document.createElement("div"); s.className = "ec-sous"; s.textContent = "Des choses utiles, jolies ou rares, pour tes pièces !"; bo.appendChild(s);
    const on = document.createElement("div"); on.className = "ec-onglets";
    for (const [id, nom] of RAYONS) {
      const b = document.createElement("button"); b.type = "button"; b.className = "ec-onglet" + (id === onglet ? " sel" : ""); b.textContent = nom;
      b.addEventListener("click", () => { onglet = id; confirmation = null; message = ""; apercuId = null; dessiner(); });
      on.appendChild(b);
    }
    bo.appendChild(on);
    const zone = document.createElement("div"); zone.className = "ec-zone";
    const liste = document.createElement("div"); liste.className = "ec-liste"; zone.appendChild(liste);
    const plus = document.createElement("div"); plus.className = "ec-plus"; plus.textContent = "\u25BE encore plus bas \u25BE"; zone.appendChild(plus);
    if (message) { const m = document.createElement("div"); m.className = "ec-msg"; m.textContent = message; liste.appendChild(m); }
    for (const a of ARTICLES) if (a.rayon === onglet) liste.appendChild(ligneArticle(a));
    bo.appendChild(zone);
    const pa = liste.querySelector(".ec-apercu");
    if (pa) { const a = ARTICLES.find(x => x.id === pa.dataset.id); if (a) { lancerApercu(pa, a); setTimeout(() => { try { pa.scrollIntoView({ block: "nearest" }); } catch (e) { /* rien */ } }, 0); } }
    const indice = () => zone.classList.toggle("encore", liste.scrollHeight - liste.scrollTop - liste.clientHeight > 6);
    liste.addEventListener("scroll", indice); setTimeout(indice, 0); requestAnimationFrame(indice);
    if (!dessiner.rz) { dessiner.rz = true; window.addEventListener("resize", () => { const l = document.querySelector(".ec-liste"), z = document.querySelector(".ec-zone"); if (l && z) z.classList.toggle("encore", l.scrollHeight - l.scrollTop - l.clientHeight > 6); }); }
    const p = document.createElement("div"); p.className = "ec-pied";
    const f = document.createElement("button"); f.type = "button"; f.className = "ec-btn gris"; f.textContent = "Fermer"; f.addEventListener("click", fermer);
    p.appendChild(f); bo.appendChild(p);
  }
  function ouvrir(opts) {
    if (!donnees()) return;
    css(); if (fen) fen.remove();
    retourFn = opts && opts.retour || null; confirmation = null; message = ""; apercuId = null; onglet = (opts && opts.onglet) || "utile";
    fen = document.createElement("div"); fen.className = "ec-fond";
    const bo = document.createElement("div"); bo.className = "ec-boite"; fen.appendChild(bo);
    fen.addEventListener("click", e => { if (e.target === fen) fermer(); });
    document.body.appendChild(fen);
    setEtat("village"); dessiner();
  }
  window.addEventListener("keydown", e => { if (fen && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } }, true);

  // ---------- l'écharpe du personnage (anneau doux autour du cou, avec un petit bout qui pend) ----------
  function majEcharpe() {
    try {
      if (typeof joueur === "undefined" || !joueur || typeof THREE === "undefined") return;
      const e = donnees(); if (!e) return;
      const a = ARTICLES.find(x => x.echarpe && x.id === e.echarpe && (e.achats[x.id] || 0) > 0);
      const actuelle = joueur.children.find(c => c.userData && c.userData.echarpe);
      if (actuelle && a && actuelle.userData.echarpe === a.id) return;
      if (actuelle) { joueur.remove(actuelle); actuelle.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      if (!a) return;
      const g = fabEcharpe(a);
      joueur.add(g);
    } catch (x) { /* rien */ }
  }
  // l'écharpe (anneau + bout qui pend) : sert au personnage du jeu et à l'aperçu de l'échoppe
  function fabEcharpe(a) {
    const g = new THREE.Group(); g.userData.perso = true; g.userData.echarpe = a.id;
    const mat = new THREE.MeshStandardMaterial({ color: a.echarpe.couleur, roughness: 0.9 });
    const tour = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 16), mat); tour.rotation.x = Math.PI / 2; tour.position.y = 1.47; tour.scale.set(1, 0.9, 1);
    const bout = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.34, 0.05), mat); bout.position.set(0.14, 1.28, 0.375); bout.rotation.z = 0.12;
    tour.castShadow = bout.castShadow = true; g.add(tour); g.add(bout);
    return g;
  }
  setInterval(majEcharpe, 1500);   // revient si le personnage est rhabillé (personnage.js retire ses morceaux)
  setTimeout(majEcharpe, 500);

  // ---------- la boussole des curieux ----------
  let hud = null;
  function plusProcheInconnue() {
    try {
      if (typeof SV === "undefined" || !SV.liste || typeof joueur === "undefined") return null;
      const jx = joueur.position.x, jz = joueur.position.z; let meilleur = null, dm = 1e12;
      for (const s of SV.liste) {
        if (!s || s.retiree || s.partie || !s.nom || partie.vues.includes(s.nom)) continue;
        const d = (s.x - jx) * (s.x - jx) + (s.z - jz) * (s.z - jz);
        if (d < dm) { dm = d; meilleur = s; }
      }
      return meilleur ? { s: meilleur, d: Math.sqrt(dm) } : null;
    } catch (e) { return null; }
  }
  function majBoussole() {
    try {
      const e = donnees();
      if (!e || !e.boussoleFin || e.boussoleFin <= Date.now() || (typeof etat !== "undefined" && etat !== "pre")) { if (hud) hud.style.display = "none"; return; }
      css();
      if (!hud) {
        hud = document.createElement("div"); hud.id = "ec-boussole";
        hud.innerHTML = '<svg class="ec-fl" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#d9a82c" stroke-width="2"/><g id="ec-fl-g"><path d="M20 5 L29 26 L20 21 L11 26 Z" fill="#d8443a"/></g></svg><span id="ec-bt"></span>';
        document.body.appendChild(hud);
      }
      const r = plusProcheInconnue(), g = hud.querySelector("#ec-fl-g"), tx = hud.querySelector("#ec-bt");
      const reste = Math.max(0, Math.ceil((e.boussoleFin - Date.now()) / 1000));
      const tempsTxt = "<small> · " + Math.floor(reste / 60) + ":" + String(reste % 60).padStart(2, "0") + "</small>";
      if (!r) { g.setAttribute("transform", ""); tx.innerHTML = "Rien d'inconnu par ici" + tempsTxt; }
      else {
        const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
        const rot = (Math.atan2(dir.x, dir.z) - Math.atan2(r.s.x - joueur.position.x, r.s.z - joueur.position.z)) * 180 / Math.PI;
        g.setAttribute("transform", "rotate(" + rot.toFixed(1) + " 20 20)");
        tx.innerHTML = "Inconnue : " + Math.round(r.d) + " m" + tempsTxt;
      }
      hud.style.display = "flex";
    } catch (x) { if (hud) hud.style.display = "none"; }
  }
  setInterval(majBoussole, 250);

  window.ECHOPPE = { ouvrir, articles: ARTICLES, etat: donnees, boussole: plusProcheInconnue, acheter, raison, fermer, DUREE_BOUSSOLE, echarpePortee, apercu: () => ap ? { actif: !!ap.pivot, id: apercuId, raf: !!ap.raf, geo: ap.rendu.info.memory.geometries, tex: ap.rendu.info.memory.textures, prog: ap.rendu.info.programs ? ap.rendu.info.programs.length : 0 } : null };
})();
