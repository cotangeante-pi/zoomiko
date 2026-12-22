// marchand.js (Codeur 448) : LE MARCHAND DE CRÉATURES, au village des dunes (monde 1).
// Demande du propriétaire : « on peut acheter des créatures à un marchand ; elles sont très chères : dans les milliers pour la moins forte ».
// Monnaie du jeu seulement (jamais d'argent réel).
//  - Un PNJ avec sa roulotte douce (villages.js appelle marchandBatir(ctx) au village « dunes », monde 1 seulement).
//  - Une fenêtre de boutique : 5 créatures du jour (2 faibles, 2 normales, 1 forte ; petites formes seulement : petiteCourante(),
//    donc ni rares à deux éléments, ni Majestueux, ni Colossaux/gardiens, ni créatures des mondes 2 et 3). Même tirage toute la journée (graine = date).
//  - Prix : faible 1 800 + 100 par niveau (niveaux 6 à 10 : ~2 400 à 2 800), normale 3 000 + 250 par niveau (niveaux 8 à 13 : ~5 000 à 6 250),
//    forte 6 000 + 350 par niveau (niveaux 10 à 15 : ~9 500 à 11 250). Arrondis à 50.
//  - Achat : confirmation « Tu veux vraiment dépenser X pièces ? » ; pas assez : bouton grisé + « Il te manque X pièces » ;
//    une même créature une seule fois par jour. La créature est ajoutée comme une capture (équipe si place, sinon enclos, carnet, stats, journal).
// DONNÉES : partie.marchand = { jour: "AAAA-MM-JJ", achetes: [noms], total: nombre d'achats }. Anciennes sauvegardes : créé au premier usage.
// Interface : window.MARCHAND = { ouvrir(), fermer(), offres(), acheter(nom), raison(offre), etat() } ; globale marchandBatir(ctx) pour villages.js.
// À charger après jeu.js (et creatures.js).
(function () {
  "use strict";
  const T = (s, v) => { try { return typeof tr === "function" ? tr(s, v) : (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s); } catch (e) { return s; } };
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function setEtat(v) { try { etat = v; } catch (e) { /* rien */ } }

  // ---------- données ----------
  function donnees() {
    if (typeof partie === "undefined" || !partie) return null;
    let m = partie.marchand;
    if (!m || typeof m !== "object") m = partie.marchand = {};
    if (!Array.isArray(m.achetes)) m.achetes = [];
    if (typeof m.total !== "number" || !isFinite(m.total)) m.total = 0;
    const j = aujourdhui();
    if (m.jour !== j) { m.jour = j; m.achetes = []; }
    return m;
  }
  function aujourdhui() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // ---------- le tirage du jour ----------
  const BASE = { faible: [1800, 100, 6, 10], normale: [3000, 250, 8, 13], forte: [6000, 350, 10, 15] };   // base, par niveau, niveau min, niveau max
  const NB = { faible: 2, normale: 2, forte: 1 };
  function graineDe(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function alea(g) { return function () { g = (g + 0x6D2B79F5) >>> 0; let t = g; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pool(rang) {
    if (typeof CREATURES === "undefined") return [];
    const ok = typeof petiteCourante === "function" ? petiteCourante : (c => c.stade === 1 && !c.rare2 && !c.monde);
    return CREATURES.filter(c => ok(c) && c.rang === rang && !c.gardien && typeof FICHE !== "undefined" && FICHE[c.nom]).map(c => c.nom).sort();
  }
  function arrondi50(n) { return Math.round(n / 50) * 50; }
  function offres(jour) {
    jour = jour || aujourdhui();
    const r = alea(graineDe("zoomiko-marchand-" + jour)), res = [], pris = new Set();
    for (const rang of ["faible", "normale", "forte"]) {
      const l = pool(rang);
      for (let k = 0; k < NB[rang] && l.length; k++) {
        let nom = null;
        for (let essai = 0; essai < 40; essai++) { const c = l[Math.floor(r() * l.length)]; if (!pris.has(c)) { nom = c; break; } }
        if (!nom) break;
        pris.add(nom);
        const [b, p, lo, hi] = BASE[rang], niv = lo + Math.floor(r() * (hi - lo + 1));
        res.push({ nom, rang, niv, prix: arrondi50(b + p * niv) });
      }
    }
    return res;
  }
  function raison(o) {   // texte si l'achat est impossible, sinon ""
    const m = donnees(); if (!m) return T("Pas disponible.");
    if (m.achetes.includes(o.nom)) return T("Déjà acheté aujourd'hui");
    if (partie.pieces < o.prix) return T("Il te manque {n} pièces", { n: fmt(o.prix - partie.pieces) });
    return "";
  }

  // ---------- l'achat : comme une capture (jeu.js, lancerPanier) ----------
  function acheter(nom) {
    const m = donnees(); if (!m) return null;
    const o = offres().find(x => x.nom === nom);
    if (!o || raison(o)) return null;
    partie.pieces -= o.prix;
    m.achetes.push(o.nom); m.total++;
    const c = nouvelleCreature(o.nom, o.niv);
    let lieu = "equipe";
    if (!Array.isArray(partie.equipe)) partie.equipe = [];
    if (partie.equipe.length < 6) partie.equipe.push(c);
    else { if (!Array.isArray(partie.enclos)) partie.enclos = []; partie.enclos.push(c); lieu = "enclos"; }
    try { if (typeof noterCapturee === "function") noterCapturee(c.nom); } catch (e) { console.error(e); }
    try { if (typeof histoire === "function") histoire("capture", c.nom); } catch (e) { /* rien */ }
    try {
      if (typeof compter === "function") {
        compter(partie, "capturees");
        const st = initStats(partie);
        if (st && Array.isArray(st.especesCapturees) && !st.especesCapturees.includes(c.nom)) st.especesCapturees.push(c.nom);
      }
    } catch (e) { /* rien */ }
    try { if (typeof evenementMission === "function") evenementMission("capture", { nom: c.nom }); } catch (e) { /* rien */ }
    try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(T("Tu as acheté {nom} (niv. {n}) au marchand.", { nom: c.nom, n: c.niv })); } catch (e) { /* rien */ }
    try { sauver(); } catch (e) { /* rien */ }
    try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ }
    try { if (typeof majCompagnon === "function") majCompagnon(); } catch (e) { /* rien */ }
    return { creature: c, lieu, offre: o };
  }

  // ---------- les vignettes 3D (une image par créature, dessinée une fois) ----------
  const imgs = {};
  function vignettes(noms) {
    const a = noms.filter(n => !(n in imgs));
    if (!a.length) return;
    let rendu = null;
    try {
      if (typeof THREE === "undefined" || typeof modele !== "function") throw new Error("pas de 3D");
      const L = 192, H = 144;
      const cv = document.createElement("canvas"); cv.width = L; cv.height = H;
      rendu = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
      rendu.setPixelRatio(1); rendu.setSize(L, H, false); rendu.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xffffff, 0x8aa088, 1.0));
      const d = new THREE.DirectionalLight(0xfff2d8, 0.85); d.position.set(3, 5, 4); sc.add(d);
      const cam = new THREE.PerspectiveCamera(30, L / H, 0.05, 100);
      for (const nom of a) {
        try {
          const o = modele(nom);
          const pivot = new THREE.Group(); pivot.add(o); sc.add(pivot); pivot.rotation.y = 0.6; pivot.updateMatrixWorld(true);
          const b = new THREE.Box3().setFromObject(pivot), ct = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
          const r = Math.max(0.3, Math.sqrt(sz.x * sz.x + sz.y * sz.y + sz.z * sz.z) / 2);
          const dist = r / Math.sin(15 * Math.PI / 180) * 0.8;
          cam.position.set(ct.x, ct.y + r * 0.35, ct.z + dist); cam.lookAt(ct.x, ct.y, ct.z);
          // Codeur 454 : une créature longue et plate (Sallamin, Stalactin) restait toute petite dans le cadre : on s'approche tant qu'elle remplit moins de 70 % de l'image (au plus 40 % plus près)
          cam.updateMatrixWorld(true);
          let ex = 0, ey = 0;
          const pv = new THREE.Vector3();
          pivot.traverse(m => { if (m.isMesh && m.geometry && m.geometry.attributes.position) { const ps = m.geometry.attributes.position; for (let i = 0; i < ps.count; i++) { pv.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld).project(cam); ex = Math.max(ex, Math.abs(pv.x)); ey = Math.max(ey, Math.abs(pv.y)); } } });
          const plein = Math.max(ex, ey);
          if (plein > 0.02 && plein < 0.7) { const f = Math.max(0.6, plein / 0.8); cam.position.set(ct.x, ct.y + r * 0.35 * f, ct.z + dist * f); cam.lookAt(ct.x, ct.y, ct.z); }
          rendu.render(sc, cam);
          imgs[nom] = cv.toDataURL("image/png");
          sc.remove(pivot);
        } catch (e) { console.error(e); imgs[nom] = ""; }
      }
    } catch (e) { for (const nom of a) if (!(nom in imgs)) imgs[nom] = ""; }
    try { if (rendu) { rendu.dispose(); if (rendu.forceContextLoss) rendu.forceContextLoss(); } } catch (e) { /* rien */ }
  }

  // ---------- la fenêtre ----------
  let fen = null, confirmation = null, message = "";
  function css() {
    if (document.getElementById("mc-style")) return;
    const s = document.createElement("style"); s.id = "mc-style";
    s.textContent = ".mc-fond{position:fixed;inset:0;z-index:9300;background:rgba(30,24,12,.58);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      ".mc-boite{background:#fff8e8;color:#2a2418;border-radius:16px;width:min(760px,100%);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow:auto;padding:14px 16px;box-sizing:border-box;box-shadow:0 8px 30px rgba(0,0,0,.4)}" +
      ".mc-tete{display:flex;align-items:center;justify-content:space-between;gap:8px}.mc-tete h2{margin:0;font-size:22px}.mc-pieces{background:#ffe9a8;border-radius:12px;padding:5px 12px;font-weight:700;font-size:15px;white-space:nowrap}" +
      ".mc-sous{font-size:14px;opacity:.85;margin:6px 0 8px}.mc-msg{background:#e6f4d8;border-radius:10px;padding:8px 12px;margin:6px 0;font-size:15px}" +
      ".mc-liste{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media (max-width:620px){.mc-liste{grid-template-columns:1fr}}" +
      ".mc-carte{display:flex;gap:10px;background:#fff;border:2px solid #ead9b0;border-radius:14px;padding:8px;align-items:center}.mc-carte.pris{opacity:.6}" +
      ".mc-img{flex:0 0 96px;width:96px;height:72px;border-radius:10px;background:linear-gradient(#cfe8f6,#e9f3d8);display:flex;align-items:center;justify-content:center;overflow:hidden}.mc-img img{width:96px;height:72px;display:block}" +
      ".mc-info{flex:1;min-width:0;font-size:14px;line-height:1.35}.mc-nom{font-size:17px;font-weight:700}.mc-prix{font-weight:700;color:#8a5a00}" +
      ".mc-btn{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:9px 14px;min-height:44px;cursor:pointer;margin-top:4px}.mc-btn:disabled{background:#b9c2b6;cursor:default}.mc-btn.non{background:#6d7a6b}.mc-btn.fermer{background:#6d7a6b;min-width:120px}" +
      ".mc-manque{font-size:13px;color:#a03a2a;font-weight:600;margin-top:2px}.mc-conf{background:#fff0c8;border-radius:10px;padding:6px 8px;margin-top:4px;font-weight:600}.mc-conf .mc-btn{margin-right:6px}" +
      ".mc-pied{margin-top:10px;text-align:right}.mc-past .pastille{font-size:12px}";
    document.head.appendChild(s);
  }
  function carte(o) {
    const m = donnees(), pris = m.achetes.includes(o.nom), r = raison(o);
    const el = document.createElement("div"); el.className = "mc-carte" + (pris ? " pris" : ""); el.dataset.nom = o.nom;
    const im = document.createElement("div"); im.className = "mc-img";
    if (imgs[o.nom]) { const i = document.createElement("img"); i.src = imgs[o.nom]; i.alt = o.nom; im.appendChild(i); }
    el.appendChild(im);
    const info = document.createElement("div"); info.className = "mc-info";
    const f = FICHE[o.nom], els = f.elements || [f.element];
    let pas = "";
    try { pas = typeof pastille === "function" ? pastille(els) : els.join(" "); } catch (e) { pas = els.join(" "); }
    info.innerHTML = `<div class="mc-nom">${esc(o.nom)}</div><div class="mc-past">${pas}</div><div>${esc(T("Rang : " + o.rang))} · ${esc(T("Niveau {n}", { n: o.niv }))}</div><div class="mc-prix">${esc(T("{n} pièces", { n: fmt(o.prix) }))}</div>`;
    if (confirmation === o.nom && !r) {
      const c = document.createElement("div"); c.className = "mc-conf";
      const q = document.createElement("div"); q.textContent = T("Tu veux vraiment dépenser {n} pièces ?", { n: fmt(o.prix) }); c.appendChild(q);
      const oui = document.createElement("button"); oui.type = "button"; oui.className = "mc-btn oui"; oui.textContent = T("Oui, acheter");
      oui.addEventListener("click", () => faireAchat(o));
      const non = document.createElement("button"); non.type = "button"; non.className = "mc-btn non"; non.textContent = T("Non, pas maintenant");
      non.addEventListener("click", () => { confirmation = null; dessiner(); });
      c.appendChild(oui); c.appendChild(non); info.appendChild(c);
    } else {
      const b = document.createElement("button"); b.type = "button"; b.className = "mc-btn achat"; b.textContent = pris ? T("Déjà acheté aujourd'hui") : T("Acheter");
      b.disabled = !!r;
      if (!r) b.addEventListener("click", () => { confirmation = o.nom; message = ""; dessiner(); });
      info.appendChild(b);
      if (r && !pris) { const mq = document.createElement("div"); mq.className = "mc-manque"; mq.textContent = r; info.appendChild(mq); }
    }
    el.appendChild(info);
    return el;
  }
  function faireAchat(o) {
    confirmation = null;
    const res = acheter(o.nom);
    if (res) message = res.lieu === "equipe" ? T("{nom} rejoint ton équipe !", { nom: o.nom }) : T("{nom} est dans l'enclos (ton équipe est complète).", { nom: o.nom });
    else message = raison(o) || "";
    dessiner();
  }
  function dessiner() {
    if (!fen) return;
    const bo = fen.firstChild; bo.innerHTML = "";
    const m = donnees(); if (!m) return;
    const tete = document.createElement("div"); tete.className = "mc-tete";
    tete.innerHTML = `<h2>${esc(T("Marchand de créatures"))}</h2><span class="mc-pieces">${esc(T("{n} pièces", { n: fmt(partie.pieces) }))}</span>`;
    bo.appendChild(tete);
    const so = document.createElement("div"); so.className = "mc-sous"; so.textContent = T("Voici mes créatures du jour. Elles sont rares et chères ! Reviens demain : mon étal change chaque jour."); bo.appendChild(so);
    if (message) { const ms = document.createElement("div"); ms.className = "mc-msg"; ms.textContent = message; bo.appendChild(ms); }
    const L = offres();
    const liste = document.createElement("div"); liste.className = "mc-liste";
    if (!L.length) { const v = document.createElement("div"); v.className = "mc-sous"; v.textContent = T("Rien à vendre aujourd'hui."); liste.appendChild(v); }
    for (const o of L) liste.appendChild(carte(o));
    bo.appendChild(liste);
    const pied = document.createElement("div"); pied.className = "mc-pied";
    const f = document.createElement("button"); f.type = "button"; f.className = "mc-btn fermer"; f.textContent = T("Fermer"); f.addEventListener("click", fermer);
    pied.appendChild(f); bo.appendChild(pied);
  }
  function ouvrir() {
    if (!donnees()) return;
    css(); if (fen) fen.remove();
    confirmation = null; message = "";
    vignettes(offres().map(o => o.nom));
    fen = document.createElement("div"); fen.className = "mc-fond";
    const bo = document.createElement("div"); bo.className = "mc-boite"; fen.appendChild(bo);
    fen.addEventListener("click", e => { if (e.target === fen) fermer(); });
    document.body.appendChild(fen);
    setEtat("village"); dessiner();
  }
  function fermer() {
    if (!fen) return;
    fen.remove(); fen = null; confirmation = null; message = "";
    setEtat("pre");
  }
  window.addEventListener("keydown", e => { if (fen && (e.key === "Escape" || e.key === "Esc")) { e.preventDefault(); e.stopImmediatePropagation(); fermer(); } }, true);
  window.addEventListener("langue", () => { if (fen) dessiner(); });

  // ---------- la roulotte et le marchand (appelé par villages.js au village des dunes) ----------
  window.marchandBatir = function (c) {
    const { poser, mesh, BOITE, CYL, SPH, creerTexteSprite, action, ajouterPnj, posPnj, geo } = c;
    const roul = poser(-8.5, 2.5, g => {
      mesh(BOITE(3.8, 0.2, 2.4), 0x7a5a3a, 0, 0.55, 0, g, true);                       // plancher
      mesh(BOITE(3.6, 1.6, 2.2), 0xf0c878, 0, 1.45, 0, g, true);                       // caisse
      const toit = mesh(CYL(1.25, 1.25, 3.8, 14), 0x4f9a6a, 0, 2.25, 0, g, true); toit.rotation.z = Math.PI / 2; toit.scale.set(0.55, 1, 1);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = mesh(CYL(0.55, 0.55, 0.14, 14), 0x6a4a2a, sx * 1.2, 0.55, sz * 1.18, g, true); r.rotation.x = Math.PI / 2; }
      mesh(BOITE(0.1, 0.1, 1.2), 0x6a4a2a, -2.3, 0.6, 0, g);                           // timon
      for (let i = 0; i < 5; i++) mesh(BOITE(0.78, 0.1, 1.0), i % 2 ? 0xffffff : 0xd8443a, -1.56 + i * 0.78, 2.2, 1.5, g);   // auvent rayé
      for (const sx of [-1.7, 1.7]) mesh(BOITE(0.1, 1.5, 0.1), 0x6a4a2a, sx, 1.45, 1.95, g);
      mesh(BOITE(3.2, 0.9, 0.6), 0x8a5a2a, 0, 0.95, 1.6, g, true);                      // comptoir
      mesh(BOITE(3.3, 0.08, 0.7), 0xb08050, 0, 1.43, 1.6, g);
      const couleurs = [0xe8504a, 0x4aa8e8, 0xf2c94c, 0x8fe08f];
      couleurs.forEach((cl, i) => mesh(SPH(0.2, 8, 6), cl, -1.1 + i * 0.73, 1.65, 1.6, g));   // petits paniers-œufs colorés sur le comptoir
      const tex = creerTexteSprite("Marchand de créatures", "#f3e2b8", "#3a2410");
      const plan = new THREE.Mesh(geo("plan-marchand", () => new THREE.PlaneGeometry(2.6, 0.65)), new THREE.MeshBasicMaterial({ map: tex }));
      plan.position.set(0, 3.15, 1.0); g.add(plan);
      mesh(BOITE(2.8, 0.8, 0.08), 0x7a5a3a, 0, 3.15, 0.96, g, true);
    }, 3.8, 2.4);
    const px = Math.cos(roul.th), pz = -Math.sin(roul.th);   // « à droite » du comptoir, vu depuis la place
    const npc = ajouterPnj("Le marchand", roul.porte.x + 1.9 * px, roul.porte.z + 1.9 * pz, { chapeau: "paille", robe: false, corps: 0x8a5ab0, couvre: 0x8a5ab0 }, false, "marchand");
    npc.regard = true;
    const etiq = new THREE.Sprite(new THREE.SpriteMaterial({ map: creerTexteSprite("Marchand", "#f3e2b8", "#3a2410", 256, 64), depthTest: true, fog: false }));
    etiq.scale.set(1.5, 0.375, 1); etiq.position.set(0, 2.6, 0); npc.g.add(etiq);
    action(() => posPnj(npc), "Appuie sur E pour parler au marchand", () => ouvrir(), 3.5);
    return npc;
  };

  window.MARCHAND = { ouvrir, fermer, offres, acheter, raison, etat: donnees, prix: BASE, ouvert: () => !!fen };
})();
