// villages-mondes.js : les VILLAGES du monde 2, « Les îles Soleil » (Codeur 393, étape 3B du projet TROIS MONDES, voir CONCEPTION-MONDES.md).
// villages.js construit toujours les villages (refuge de soins, boutique, enclos, puits, habitants, panneaux, fenêtres) : ce fichier ne fait que
// lui donner un STYLE par village (maisons, arène du défi, puits, sol), des créatures des îles et des habitants qui parlent des îles.
// Branchement dans villages.js (« si style, sinon comme avant ») : configDe -> VILLAGES_MONDES.cfg(vil, index) ; au début de construireUn ->
//   skinV = VILLAGES_MONDES.style(vil, index, ctx) (null pour tout village du monde 1 : rien ne change) ; murs() puis l'arène du défi
//   (skinV.defi), le puits (skinV.puits), l'arène de ligue (supprimée : skinV.sansLigue) et les habitants (skinV.habitants) passent par le style.
// Monde 3 (Codeur 397) : les 6 villages des Cimes Boréales passent par les mêmes branchements (STYLES3, MAISONS/DEFIS/puits/GENS du monde 3, plus bas).
// Un style : { sol, murs(g,w,d,h,mur,toit,type), defi(g,AR), puits(groupe), habitants(ctx), sansLigue, sansDefi }.
// L'appui sur E devant l'arène du défi appelle ecranDefis(V) (villages.js), qui passe par HISTOIRE_MONDES.ouvrirVillage (Codeur 391) :
// grand défi du maître du village (médaille) ou Tournoi au village du Cratère ; Port-Palmier n'a pas de défi (pas d'arène : un phare).
"use strict";
(function () {
  const STYLES = {
    "Port-Palmier": "port", "les Pilotis": "pilotis", "le village des Lianes": "lianes",
    "le village des Sables noirs": "sables", "le village des Mouettes": "mouettes", "le village du Cratère": "cratere",
  };
  // monde 3 « Les Cimes Boréales » (Codeur 397) : le style est choisi par le nom du village du profil, seulement quand le monde actif est le profil 3
  const STYLES3 = {
    "Port-Brume": "brume", "le village des Mélèzes": "melezes", "le village de la Toundra": "toundra",
    "le village du Col": "col", "le village du Lac": "lac", "le Refuge du sommet": "refuge",
  };
  const EST3 = { brume: 1, melezes: 1, toundra: 1, col: 1, lac: 1, refuge: 1 };
  const TITRES3 = { brume: "Port-Brume", melezes: "Village des Mélèzes", toundra: "Village de la Toundra", col: "Village du Col", lac: "Village du Lac", refuge: "Refuge du sommet" };
  // la clé de style d'un village, selon le monde actif (null en monde 1 : rien ne change)
  function cleDe(vil) {
    try {
      if (!vil || !window.PROFILS_MONDE || !window.MONDES || !MONDES.profilActif) return null;
      const p = MONDES.profilActif();
      if (p && p === window.PROFILS_MONDE[2]) return STYLES[vil.nom] || null;
      if (p && p === window.PROFILS_MONDE[3]) return STYLES3[vil.nom] || null;
    } catch (e) { /* rien */ }
    return null;
  }
  const TITRES = { port: "Port-Palmier", pilotis: "Les Pilotis", lianes: "Village des Lianes", sables: "Village des Sables noirs", mouettes: "Village des Mouettes", cratere: "Village du Cratère" };
  const T = (fr) => (typeof tr === "function" ? tr(fr) : fr);
  // un objet dont le texte se traduit au moment de l'affichage (si on change de langue après la construction)
  const L = (fr) => ({ toString() { return T(fr); }, valueOf() { return fr; } });

  // ---------- les créatures : celles des îles si elles existent, sinon des créatures du monde 1 du même élément ----------
  function existe(n) { try { return typeof FICHE !== "undefined" && !!FICHE[n]; } catch (e) { return false; } }
  function noms(prefs, elem, n, decal) {
    const r = prefs.filter(existe);
    if (r.length < n && typeof CREATURES !== "undefined") {
      const base = CREATURES.filter(c => c.element === elem && !c.monde && (typeof petiteCourante !== "function" || petiteCourante(c)) && existe(c.nom)).map(c => c.nom);
      for (let i = 0; r.length < n && i < base.length; i++) { const k = (i + (decal || 0) * 3) % base.length; if (!r.includes(base[k])) r.push(base[k]); }
    }
    return r.slice(0, n);
  }

  // ---------- la configuration de chaque village (mêmes champs que VILLAGES de villages.js) ----------
  const DEF = {
    port: { elem: "Eau", pref: ["Bécorin", "Mantinelle", "Toucanet"], veut: ["Arapiou", "Plante"], donne: "Mantinelle", chef: ["Marina"], autre: ["Eau", "Air"],
      dresseurs: [["Tiago", "La mer est chaude aujourd'hui, c'est parfait !", 1], ["Kélia", "Mes barques sont les plus colorées du port.", 2], ["Noa", "Tu as vu les raies passer dans le lagon ?", 3]],
      echange: ["Tiago", "Je rêve d'un petit perroquet pour mon bateau."], mission: { type: "fruits", n: 3, texte: "Rapporte-moi 3 fruits pour le goûter des pêcheurs !", pieces: 60, vehicule: "barque" } },
    pilotis: { elem: "Eau", pref: ["Vasiot", "Pincocot", "Bécorin"], veut: ["Toucanet", "Air"], donne: "Vasiot", chef: ["Maëlys"], autre: ["Eau", "Terre"],
      dresseurs: [["Maëlys", "Chez nous, les maisons ont les pieds dans l'eau !", 1], ["Yanis", "J'attrape les poissons sauteurs à mains nues !", 2], ["Aïcha", "La marée fait chanter les pilotis.", 3]],
      echange: ["Aïcha", "Je voudrais un oiseau coloré pour égayer ma terrasse."], mission: { type: "capturer", element: "Eau", texte: "Attrape une créature d'Eau, j'aimerais la voir nager de près.", pieces: 70, objets: { soinPetit: 2 } } },
    lianes: { elem: "Plante", pref: ["Arapiou", "Singelet", "Toucanet"], veut: ["Pincocot", "Terre"], donne: "Singelet", chef: ["Léana"], autre: ["Plante", "Air"],
      dresseurs: [["Léana", "Accroche-toi à la liane, ça glisse !", 1], ["Mateo", "Les singes se moquent de moi, mais je les adore.", 2], ["Camille", "Dans la forêt, chaque feuille cache un petit secret.", 3]],
      echange: ["Mateo", "Un crabe pour ramasser mes noix de coco, ce serait génial."], mission: { type: "capturer", element: "Plante", texte: "Attrape une créature de Plante, la forêt en est pleine !", pieces: 80, objets: { panierBon: 2 } } },
    sables: { elem: "Terre", pref: ["Iguanelle", "Pincocot", "Lavertin"], veut: ["Bécorin", "Eau"], donne: "Iguanelle", chef: ["Kaï"], autre: ["Terre", "Feu"],
      dresseurs: [["Kaï", "Le sable noir brûle à midi, mets tes sandales !", 1], ["Soraya", "Mes crabes creusent des tunnels dans le sable.", 2], ["Ilan", "Le volcan ronronne, il dort bien.", 3]],
      echange: ["Ilan", "Un poisson de la mer pour mon aquarium, s'il te plaît."], mission: { type: "capturer", element: "Terre", texte: "Attrape une créature de Terre, j'aimerais l'étudier.", pieces: 80, objets: { fruit: 2 } } },
    mouettes: { elem: "Air", pref: ["Azurpied", "Toucanet", "Arapiou"], veut: ["Iguanelle", "Terre"], donne: "Azurpied", chef: ["Brice"], autre: ["Air", "Eau"],
      dresseurs: [["Brice", "Les mouettes me réveillent chaque matin.", 1], ["Alix", "Le vent porte mes cerfs-volants très haut !", 2], ["Nolwenn", "De là-haut, on voit toute la mer.", 3]],
      echange: ["Alix", "Une petite iguane à poser sur mon toit pour prendre le soleil."], mission: { type: "capturer", element: "Air", texte: "Attrape une créature de l'Air, j'aimerais la voir voler de près.", pieces: 80, objets: { soinGrand: 1 } } },
    cratere: { elem: "Feu", pref: ["Lavertin", "Iguanelle", "Pincocot"], veut: ["Azurpied", "Air"], donne: "Lavertin", chef: ["Tamo"], autre: ["Feu", "Pierre"],
      dresseurs: [["Tamo", "La roche chaude réchauffe mes pieds.", 1], ["Lia", "Le volcan ronronne, mais il est très gentil.", 2], ["Ravi", "Je cherche les plus beaux cailloux noirs.", 3]],
      echange: ["Lia", "Une créature qui vole, pour voir la fumée du volcan de plus haut."], mission: { type: "capturer", element: "Feu", texte: "Attrape une créature de Feu, elles adorent ma montagne.", pieces: 90, objets: { soinGrand: 1 } } },
  };
  const CACHE = {};
  function cfg(vil, index) {
    const cle = cleDe(vil); if (!cle) return null;
    if (CACHE[cle]) return CACHE[cle];
    const D = DEF[cle], el = D.elem;
    const ferme = noms(D.pref, el, 3, index);
    const toutes = noms(D.pref.concat(D.pref), el, 3, index + 3);
    const un = (k) => ferme[k % ferme.length] || toutes[0];
    const dresseurs = D.dresseurs.map(d => [d[0], d[1], Array.from({ length: d[2] }, (_, i) => un(i + d[2] - 1))]);
    const veutN = (noms([D.veut[0]], D.veut[1], 1, index)[0]) || toutes[0];
    const donneN = noms([D.donne], el, 1, index)[0] || toutes[0];
    const mis = Object.assign({}, D.mission);
    const c = {
      cle: (EST3[cle] ? "m3-" : "m2-") + cle, mots: [], elems: [el], lo: EST3[cle] ? 32 : 20, hi: EST3[cle] ? 40 : 28, defi: EST3[cle] ? [40, 44] : [24, 28], ferme, chef: D.chef, dresseurs,
      echange: { veut: veutN, donne: donneN, nom: D.echange[0], phrase: D.echange[1] },
      mission: mis,
    };
    if (EST3[cle]) c.boreal = true; else c.iles = true;
    return (CACHE[cle] = c);
  }

  // ---------- petits outils de construction ----------
  function tige(c, g, a, b, r, couleur, n) {   // un bâton de a à b (coordonnées locales du groupe g)
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L2 = Math.hypot(dx, dy, dz) || 0.01;
    const m = c.mesh(c.CYL(r, r, Math.round(L2 * 20) / 20, n || 6), couleur, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, g, true);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L2, dy / L2, dz / L2));
    return m;
  }
  function entree(c, g, w, d, h, y0, vitre) {   // porte et fenêtres sur la face avant (+z) et le côté
    c.mesh(c.BOITE(0.9, 1.7, 0.1), 0x6a3f22, 0, y0 + 0.85, d / 2 + 0.03, g);
    for (const s of [-1, 1]) if (w > 3.5) c.mesh(c.BOITE(0.7, 0.7, 0.08), vitre || 0xbfe3f2, s * (w / 2 - 1), y0 + h * 0.6, d / 2 + 0.03, g);
    c.mesh(c.BOITE(0.08, 0.7, 0.7), vitre || 0xbfe3f2, w / 2 + 0.03, y0 + h * 0.6, 0, g);
  }
  const roleDe = (mur) => mur === 0xf6efe0 ? "soins" : mur === 0xdce8f5 ? "boutique" : mur === 0xa84a3a ? "grange" : "maison";
  function toitPyr(c, g, w, d, h, couleur, facteur) { const r = c.mesh(c.PYR(), couleur, 0, h + w * 0.2, 0, g, true); r.scale.set(w * (facteur || 0.95), w * 0.4, d * (facteur || 0.95)); return r; }
  function toitPignon(c, g, w, d, h, couleur) { const r = c.mesh(c.PRISME(), couleur, 0, h, 0, g, true); r.scale.set(w * 0.58, w * 0.5, d + 0.8); return r; }

  // ---------- les maisons de chaque village ----------
  const MAISONS = {
    // cases de bois sur pilotis, toit de palmes
    pilotis(c) {
      return (g, w, d, h, mur, toit, type) => {
        const y0 = 0.8, role = roleDe(mur), bois = role === "soins" ? 0xf0e4cc : role === "boutique" ? 0x6fb8c0 : role === "grange" ? 0x8a6a42 : c.choisir([0xb98a58, 0xa77a4c, 0xc79a62]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.CYL(0.13, 0.17, y0 + 0.1, 6), 0x6a4a2a, sx * (w / 2 - 0.2), (y0 + 0.1) / 2, sz * (d / 2 - 0.2), g, true);
        c.mesh(c.BOITE(w + 0.7, 0.14, d + 0.7), 0x9a7448, 0, y0, 0, g, true);
        c.mesh(c.BOITE(w, h, d), bois, 0, y0 + h / 2, 0, g, true);
        for (let i = 1; i <= 3; i++) c.mesh(c.BOITE(w + 0.04, 0.06, d + 0.04), 0x7a5a38, 0, y0 + h * i / 4, 0, g);
        toitPyr(c, g, w, d, y0 + h, role === "soins" ? 0xe8c878 : 0xd9b660, 0.98);
        const r2 = c.mesh(c.PYR(), 0xc4a04a, 0, y0 + h + w * 0.34, 0, g, true); r2.scale.set(w * 0.5, w * 0.2, d * 0.5);
        c.mesh(c.BOITE(1.3, 0.16, 0.5), 0x8a6a42, 0, 0.3, d / 2 + 0.55, g); c.mesh(c.BOITE(1.1, 0.16, 0.4), 0x8a6a42, 0, 0.55, d / 2 + 0.3, g);
        entree(c, g, w, d, h, y0);
      };
    },
    // huttes rondes de feuilles et de bambou, vignes fleuries
    lianes(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), bambou = role === "soins" ? 0xf3ebd0 : role === "boutique" ? 0xe0b86a : role === "grange" ? 0x9a7a4a : c.choisir([0xc9a45c, 0xd2b068, 0xbb9650]);
        const corps = c.mesh(c.CYL(0.5, 0.5, h, 14), bambou, 0, h / 2, 0, g, true); corps.scale.set(w, 1, d);
        const base = c.mesh(c.CYL(0.5, 0.5, 0.35, 14), 0x7a5a3a, 0, 0.17, 0, g, true); base.scale.set(w * 1.04, 1, d * 1.04);
        const jupe = c.mesh(c.CYL(0.3, 0.68, 0.7, 14), 0x2f8a40, 0, h + 0.2, 0, g, true); jupe.scale.set(w * 1.04, 1, d * 1.04);
        const cone = c.mesh(c.CYL(0.02, 0.58, h * 0.95, 14), c.choisir([0x4ca856, 0x58b45a]), 0, h + 0.55 + h * 0.475, 0, g, true); cone.scale.set(w * 1.02, 1, d * 1.02);
        c.mesh(c.SPH(0.22, 6, 5), 0xf2cf3a, 0, h + 0.65 + h * 0.95, 0, g);
        for (let i = 0; i < 4; i++) { const a = 0.6 + i * 1.55 + c.hasard() * 0.3, x = Math.sin(a) * w * 0.5, z = Math.cos(a) * d * 0.5; c.mesh(c.CYL(0.04, 0.04, h * 0.8, 4), 0x2e8a3a, x * 1.02, h * 0.55, z * 1.02, g); c.mesh(c.SPH(0.13, 5, 4), c.choisir([0xe85a8a, 0xf7d23a, 0xffffff]), x * 1.04, h * 0.9, z * 1.04, g); }
        c.mesh(c.BOITE(0.95, 1.7, 0.1), 0x6a3f22, 0, 0.85, d / 2 - 0.02, g);
        c.mesh(c.BOITE(1.15, 0.14, 0.14), 0x4a8a3a, 0, 1.75, d / 2 + 0.02, g);
        for (const s of [-1, 1]) if (w > 3.5) { const f = c.mesh(c.CYL(0.34, 0.34, 0.07, 10), 0xbfe3f2, s * (w * 0.3), h * 0.62, d * 0.5 * 0.9 + 0.05, g); f.rotation.x = Math.PI / 2 - 0.2; }
      };
    },
    // pierre volcanique sombre, toits de tuiles ou dalles, linteaux orange
    sables(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), pierre = role === "soins" ? 0xe9e1d4 : role === "boutique" ? 0x4a5a70 : role === "grange" ? 0x4a3a3a : c.choisir([0x3b3a44, 0x47444f, 0x34323c]);
        c.mesh(c.BOITE(w, h, d), pierre, 0, h / 2, 0, g, true);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.BOITE(0.45, h + 0.1, 0.45), 0x8d8a92, sx * (w / 2), (h + 0.1) / 2, sz * (d / 2), g, true);
        c.mesh(c.BOITE(w + 0.1, 0.18, d + 0.1), 0x8d8a92, 0, 0.09, 0, g);
        for (let i = 1; i <= 2; i++) c.mesh(c.BOITE(w + 0.05, 0.16, d + 0.05), 0x8d8a92, 0, h * i / 3, 0, g);
        if (type === "plat" || role !== "maison") { c.mesh(c.BOITE(w + 0.5, 0.32, d + 0.5), role === "soins" ? 0xd8443a : 0x5e5a66, 0, h + 0.16, 0, g, true); c.mesh(c.BOITE(0.6, 0.9, 0.6), 0x3a3840, w * 0.25, h + 0.75, -d * 0.2, g, true); }
        else toitPignon(c, g, w, d, h, c.choisir([0xb5523a, 0xa8472f, 0xc2603f]));
        c.mesh(c.BOITE(1.2, 0.16, 0.2), 0xe2733a, 0, 1.78, d / 2 + 0.04, g);
        entree(c, g, w, d, h, 0, 0xffd27a);
      };
    },
    // maisons de bois colorées, volets et vérandas
    port(c) {
      const PASTEL = [0x4fc8c0, 0xf4a3a0, 0xf7d36a, 0x9ad07a, 0x7fb4f0, 0xf6b878];
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), mu = role === "soins" ? 0xf6efe0 : role === "boutique" ? 0x7fd0e0 : role === "grange" ? 0xc8584a : c.choisir(PASTEL);
        c.mesh(c.BOITE(w, h, d), mu, 0, h / 2, 0, g, true);
        c.mesh(c.BOITE(w + 0.06, 0.25, d + 0.06), 0x8a6a42, 0, 0.12, 0, g);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.BOITE(0.16, h, 0.16), 0xffffff, sx * (w / 2), h / 2, sz * (d / 2), g);
        const tc = role === "soins" ? 0xd8443a : c.choisir([0xe0583a, 0x2f7fb8, 0xf2a23a, 0x3a9a8a]);
        if (type === "plat") { c.mesh(c.BOITE(w + 0.5, 0.3, d + 0.5), tc, 0, h + 0.15, 0, g, true); c.mesh(c.BOITE(w + 0.5, 0.1, d + 0.5), 0xffffff, 0, h - 0.02, 0, g); }
        else toitPignon(c, g, w, d, h, tc);
        if (role === "maison" && w >= 4) {
          for (const s of [-1, 1]) c.mesh(c.CYL(0.07, 0.07, 2.3, 5), 0xffffff, s * (w / 2 - 0.4), 1.15, d / 2 + 0.85, g, true);
          c.mesh(c.BOITE(w - 0.6, 0.1, 1.0), tc, 0, 2.35, d / 2 + 0.42, g, true);
        }
        c.mesh(c.BOITE(0.9, 1.7, 0.1), 0x3a6a8a, 0, 0.85, d / 2 + 0.03, g);
        for (const s of [-1, 1]) if (w > 3.5) { c.mesh(c.BOITE(0.7, 0.7, 0.08), 0xbfe3f2, s * (w / 2 - 1), h * 0.6, d / 2 + 0.03, g); for (const t of [-1, 1]) c.mesh(c.BOITE(0.28, 0.72, 0.06), tc, s * (w / 2 - 1) + t * 0.5, h * 0.6, d / 2 + 0.05, g); }
        c.mesh(c.BOITE(0.08, 0.7, 0.7), 0xbfe3f2, w / 2 + 0.03, h * 0.6, 0, g);
      };
    },
    // maisons perchées sur un tronc, échelle et girouette
    mouettes(c) {
      return (g, w, d, h, mur, toit, type) => {
        const y0 = 1.5, role = roleDe(mur), mu = role === "soins" ? 0xf6efe0 : role === "boutique" ? 0xbfe0f0 : role === "grange" ? 0xc0a070 : c.choisir([0xe6dcc6, 0xd9e8ee, 0xf0e6d0]);
        c.mesh(c.CYL(0.45, 0.62, y0 + 0.2, 8), 0x8a6a48, 0, (y0 + 0.2) / 2, 0, g, true);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) tige(c, g, [sx * (w / 2 + 0.2), 0, sz * (d / 2 + 0.2)], [sx * (w / 2 - 0.6), y0, sz * (d / 2 - 0.6)], 0.1, 0x6a4a2a, 5);
        c.mesh(c.BOITE(w + 0.6, 0.16, d + 0.6), 0x9a7a52, 0, y0, 0, g, true);
        c.mesh(c.BOITE(w, h, d), mu, 0, y0 + h / 2, 0, g, true);
        c.mesh(c.BOITE(w + 0.04, 0.1, d + 0.04), 0x6f93b8, 0, y0 + h * 0.25, 0, g);
        toitPignon(c, g, w, d, y0 + h, role === "soins" ? 0xd8443a : c.choisir([0x6f93b8, 0x7aa8c8, 0x8aa0b0]));
        c.mesh(c.CYL(0.03, 0.03, 0.9, 4), 0x555555, 0, y0 + h + w * 0.5 + 0.4, 0, g); c.mesh(c.BOITE(0.5, 0.18, 0.04), 0xe2b23a, 0.2, y0 + h + w * 0.5 + 0.75, 0, g);
        for (const s of [-1, 1]) { tige(c, g, [s * 0.38, 0, d / 2 + 1.4], [s * 0.38, y0, d / 2 + 0.15], 0.05, 0x6a4a2a, 4); }
        for (let i = 0; i < 4; i++) c.mesh(c.BOITE(0.8, 0.05, 0.08), 0x7a5a3a, 0, 0.3 + i * (y0 - 0.3) / 3.2, d / 2 + 1.25 - i * (1.1 / 3.2), g);
        entree(c, g, w, d, h, y0);
        c.mesh(c.CYL(0.04, 0.04, 0.9, 4), 0x7a5a3a, 0, y0 + 0.15, d / 2 + 0.5, g).rotation.z = Math.PI / 2;
      };
    },
    // roche chaude, toits bruns, petites cheminées
    cratere(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), roche = role === "soins" ? 0xe6dccc : role === "boutique" ? 0x7a6a5a : role === "grange" ? 0x5a4a44 : c.choisir([0x6d655f, 0x7a6e66, 0x625a54]);
        c.mesh(c.BOITE(w, h, d), roche, 0, h / 2, 0, g, true);
        for (let i = 1; i <= 3; i++) c.mesh(c.BOITE(w + 0.05, 0.14, d + 0.05), 0x8d857c, 0, h * i / 4, 0, g);
        for (const sx of [-1, 1]) { const b = c.mesh(c.SPH(0.55, 6, 5), 0x7d756c, sx * (w / 2), 0.35, d / 2, g, true); b.scale.set(1, 0.7, 1); }
        if (type === "plat") c.mesh(c.BOITE(w + 0.45, 0.35, d + 0.45), role === "soins" ? 0xd8443a : 0x6a3a2a, 0, h + 0.17, 0, g, true);
        else toitPyr(c, g, w, d, h, role === "soins" ? 0xd8443a : c.choisir([0x8a3a2a, 0x7a4a34, 0x9a4a30]), 0.85);
        c.mesh(c.BOITE(0.55, 1.1, 0.55), 0x5a5550, w * 0.25, h + 0.7, -d * 0.2, g, true);
        entree(c, g, w, d, h, 0, 0xffb860);
      };
    },
  };

  // ---------- les bâtiments des grands défis ----------
  function disque(c, g, r, hh, y, couleur, n) { return c.mesh(c.CYL(r, r, hh, n || 28), couleur, 0, y, 0, g, true); }
  function drapeau(c, g, x, z, couleur, haut) {
    c.mesh(c.CYL(0.07, 0.07, haut || 4.2, 6), 0x7a5a3a, x, (haut || 4.2) / 2, z, g, true);
    c.mesh(c.BOITE(1.2, 0.8, 0.05), couleur, x + 0.65, (haut || 4.2) - 0.7, z, g);
    c.mesh(c.SPH(0.14, 6, 5), 0xf2c94c, x, (haut || 4.2) + 0.1, z, g);
  }
  const DEFIS = {
    // Port-Palmier : pas de défi, un phare rayé rouge et blanc
    port(c, AR) {
      return (g) => {
        c.mesh(c.CYL(1.8, 2.1, 0.5, 12), 0xd8c8a0, 0, 0.25, 0, g, true);
        for (let i = 0; i < 4; i++) c.mesh(c.CYL(1.1 - i * 0.1, 1.2 - i * 0.1, 1.5, 12), i % 2 ? 0xe0453a : 0xffffff, 0, 0.5 + i * 1.5 + 0.75, 0, g, true);
        c.mesh(c.CYL(1.3, 1.3, 0.15, 12), 0x3a3a3a, 0, 6.5, 0, g, true);
        c.mesh(c.CYL(0.65, 0.65, 0.9, 10), 0xfff2a0, 0, 7.0, 0, g);
        c.mesh(c.CYL(0.02, 0.9, 0.8, 10), 0xe0453a, 0, 7.85, 0, g, true);
        for (const [x, z, col] of [[2.6, 1.2, 0xc86a3a], [-2.4, 1.6, 0x2f7fb8], [3.0, -0.6, 0xf2c23a]]) c.mesh(c.CYL(0.42, 0.42, 0.7, 8), col, x, 0.35, z, g, true);
        c.mesh(c.BOITE(0.9, 0.7, 0.9), 0x9a7448, -2.8, 0.35, -0.4, g, true); c.mesh(c.BOITE(0.8, 0.6, 0.8), 0xb08a58, -2.7, 0.95, -0.3, g, true);
        c.ob(AR.x, AR.z, 2.0, 2.3);
      };
    },
    // les Pilotis : plate-forme de bois sur pilotis, disque bleu corail, coraux sculptés
    pilotis(c, AR) {
      return (g) => {
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; c.mesh(c.CYL(0.15, 0.18, 0.8, 6), 0x6a4a2a, Math.sin(a) * 4.2, 0.4, Math.cos(a) * 4.2, g, true); }
        disque(c, g, 4.5, 0.14, 0.72, 0xb68e5e, 28); disque(c, g, 2.3, 0.16, 0.78, 0x2f8fd8, 24); disque(c, g, 1.6, 0.18, 0.8, 0xffffff, 22); disque(c, g, 1.1, 0.2, 0.82, 0x2f8fd8, 20);
        c.mesh(c.BOITE(2.2, 0.2, 0.9), 0x9a7448, 0, 0.3, -AR.r - 0.3, g, true); c.mesh(c.BOITE(2.0, 0.2, 0.8), 0xa8824c, 0, 0.55, -AR.r + 0.1, g, true);
        const cols = [0xf06a8a, 0xff8f4a, 0xb86ad8, 0xf06a8a, 0xff8f4a];
        for (let i = 0; i < 5; i++) { const hh = 1.0 + c.hasard() * 1.0; c.mesh(c.CYL(0.04, 0.22, hh, 6), cols[i], -2.2 + i * 1.1, 0.8 + hh / 2, 3.4 - Math.abs(i - 2) * 0.2, g, true); c.mesh(c.SPH(0.16, 6, 5), cols[i], -2.2 + i * 1.1, 0.82 + hh, 3.4 - Math.abs(i - 2) * 0.2, g); }
        for (const s of [-1, 1]) { drapeau(c, g, s * 3.5, 1.8, s < 0 ? 0xf06a8a : 0x2f8fd8); c.ob(AR.x + s * 3.5, AR.z + 1.8, 0.3, 0.4); }
        for (const [x, z] of [[-1.8, -2.0], [2.0, -1.6]]) c.mesh(c.SPH(0.3, 7, 5), 0xfff0e0, x, 0.95, z, g).scale.set(1, 0.6, 1);
      };
    },
    // le village des Lianes : clairière aux arches de bois couvertes de vignes
    lianes(c, AR) {
      return (g) => {
        disque(c, g, 4.6, 0.2, 0.1, 0x4fa05a, 30); disque(c, g, 3.0, 0.22, 0.11, 0x7bc66a, 26); disque(c, g, 1.5, 0.26, 0.12, 0xe85a8a, 20); disque(c, g, 0.9, 0.28, 0.13, 0xffffff, 16);
        const arc = c.geo("arche-lianes", () => new THREE.TorusGeometry(1.0, 0.1, 5, 10, Math.PI));
        const entree0 = Math.PI;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2 + 0.2; let da = Math.abs(((a - entree0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (da < 0.62) continue;
          const R = 4.0, x = Math.sin(a) * R, z = Math.cos(a) * R, cx = Math.cos(a), sz = -Math.sin(a);
          const t = c.mesh(arc, 0x7a5a3a, x, 1.9, z, g, true); t.rotation.y = a;
          for (const s of [-1, 1]) { c.mesh(c.CYL(0.1, 0.12, 1.9, 6), 0x7a5a3a, x + cx * s, 0.95, z + sz * s, g, true); c.ob(AR.x + x + cx * s, AR.z + z + sz * s, 0.3, 0.4); }
          for (let i = 0; i < 3; i++) { const fx = x + cx * (i - 1) * 0.55, fz = z + sz * (i - 1) * 0.55; c.mesh(c.CYL(0.035, 0.035, 0.9 + c.hasard() * 0.5, 4), 0x2e8a3a, fx, 2.2 + (1 - Math.abs(i - 1)) * 0.6 - 0.2, fz, g); }
          for (let i = 0; i < 4; i++) { const u = (i / 3 - 0.5) * Math.PI * 0.9, fx = x + cx * Math.sin(u) * 1.0 * -1, fy = 1.9 + Math.cos(u) * 1.0; c.mesh(c.SPH(0.14, 5, 4), [0xe85a8a, 0xf7d23a, 0xffffff, 0xff8f2a][(k + i) % 4], fx, fy, z + sz * Math.sin(u) * -1.0, g); }
        }
        drapeau(c, g, 0, 3.8, 0x3aa84a, 4.6);
        c.ob(AR.x, AR.z + 3.8, 0.3, 0.4);
      };
    },
    // les Sables noirs : couronne de colonnes de basalte, anneau de lave
    sables(c, AR) {
      return (g) => {
        disque(c, g, 4.5, 0.24, 0.12, 0x2e2c34, 30); disque(c, g, 3.4, 0.26, 0.13, 0x6a6672, 28); disque(c, g, 2.3, 0.28, 0.14, 0xe2733a, 26); disque(c, g, 1.6, 0.3, 0.15, 0x2e2c34, 22);
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * Math.PI * 2; if (Math.abs(((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.65) continue;
          const hh = (0.9 + c.hasard() * 1.2) * (1 + (1 + Math.cos(a)) / 2 * 0.9), R = 4.25;
          c.mesh(c.CYL(0.42, 0.55, hh, 6), [0x3b3a44, 0x4a4752, 0x34323c][k % 3], Math.sin(a) * R, hh / 2, Math.cos(a) * R, g, true);
          c.ob(AR.x + Math.sin(a) * R, AR.z + Math.cos(a) * R, 0.5, 0.6);
        }
        for (const s of [-1, 1]) { drapeau(c, g, s * 2.6, -3.6, s < 0 ? 0xe2733a : 0xf2c94c, 3.6); c.ob(AR.x + s * 2.6, AR.z - 3.6, 0.3, 0.4); }
      };
    },
    // les Mouettes : un grand nid de brindilles, plumes blanches, fanions au vent
    mouettes(c, AR) {
      return (g) => {
        disque(c, g, 4.2, 0.16, 0.08, 0xf1ead8, 30); disque(c, g, 2.7, 0.18, 0.09, 0xbfe3f2, 26); disque(c, g, 1.3, 0.2, 0.1, 0xf2c94c, 20);
        const nid = c.geo("nid-mouettes", () => new THREE.TorusGeometry(4.0, 0.45, 5, 22, Math.PI * 2 - 1.3));
        const n1 = c.mesh(nid, 0x9a7a4a, 0, 0.4, 0, g, true); n1.rotation.x = Math.PI / 2; n1.rotation.z = 0; n1.rotation.order = "YXZ"; n1.rotation.y = Math.PI / 2 - 0.65;
        const nid2 = c.geo("nid2-mouettes", () => new THREE.TorusGeometry(3.85, 0.3, 5, 22, Math.PI * 2 - 1.5));
        const n2 = c.mesh(nid2, 0x7a5a38, 0, 0.75, 0, g, true); n2.rotation.order = "YXZ"; n2.rotation.x = Math.PI / 2; n2.rotation.y = Math.PI / 2 - 0.75 + 0.3;
        for (const [x, z] of [[-1.1, 2.1], [0.2, 2.5], [1.4, 1.9]]) c.mesh(c.SPH(0.3, 7, 6), 0xfffaf0, x, 0.4, z, g).scale.set(1, 1.3, 1);
        for (let i = 0; i < 4; i++) {
          const x = [-3.4, -1.5, 1.5, 3.4][i], z = 2.9 - Math.abs(x) * 0.3;
          c.mesh(c.CYL(0.06, 0.06, 4.6, 6), 0x7a5a3a, x, 2.3, z, g, true);
          c.mesh(c.BOITE(0.9, 0.3, 0.04), i % 2 ? 0xffffff : 0x4aa8e0, x + 0.5, 4.2, z, g); c.mesh(c.BOITE(0.9, 0.3, 0.04), i % 2 ? 0x4aa8e0 : 0xffffff, x + 0.5, 3.8, z, g);
          c.ob(AR.x + x, AR.z + z, 0.3, 0.4);
        }
      };
    },
    // le Cratère : un cratère de roche foncée, ouvert vers le village, fond rougeoyant
    cratere(c, AR) {
      const bande = (i, couleur) => c.geo("cratere-bande" + i, () => {
        const prof = [[2.3, 0.05], [3.0, 0.2], [3.7, 0.75], [4.4, 1.3], [5.0, 1.15], [5.5, 0.45], [5.7, 0.0]];
        const P = [], seg = 24, d0 = Math.PI + 0.6, dl = Math.PI * 2 - 1.2, a = prof[i], b = prof[i + 1];
        const pt = (p, k) => { const ph = d0 + dl * k / seg; return [p[0] * Math.sin(ph), p[1], p[0] * Math.cos(ph)]; };
        for (let k = 0; k < seg; k++) {
          const A = pt(a, k), B = pt(a, k + 1), C2 = pt(b, k + 1), D = pt(b, k);
          for (const t of [[A, B, C2], [A, C2, D], [A, C2, B], [A, D, C2]]) P.push(...t[0], ...t[1], ...t[2]);
        }
        const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.computeVertexNormals(); return ge;
      });
      return (g) => {
        const cols = [0x4a4650, 0x5a5450, 0x7a726a, 0x6a625c, 0x8a3a2a, 0x5a4440];
        for (let i = 0; i < 6; i++) c.mesh(bande(i), cols[i], 0, 0, 0, g, true);
        disque(c, g, 2.4, 0.1, 0.06, 0xd8452a, 24); disque(c, g, 1.7, 0.12, 0.08, 0xff8a3a, 22); disque(c, g, 0.8, 0.14, 0.1, 0xffd27a, 16);
        for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + 0.3; if (Math.abs(((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.8) continue; const R = 4.9 + c.hasard() * 0.8; const r = c.mesh(c.SPH(0.7 + c.hasard() * 0.5, 6, 5), c.choisir([0x4a4650, 0x5a5560, 0x6b5a50]), Math.sin(a) * R, 0.6, Math.cos(a) * R, g, true); r.scale.set(1, 0.8, 1); c.ob(AR.x + Math.sin(a) * R, AR.z + Math.cos(a) * R, 0.8, 1.0); }
        for (const s of [-1, 1]) { drapeau(c, g, s * 2.2, -4.7, s < 0 ? 0xd8452a : 0xf2c94c, 4.0); c.ob(AR.x + s * 2.2, AR.z - 4.7, 0.3, 0.4); }
      };
    },
  };

  // ---------- puits tropicaux ----------
  function puits(c, cle) {
    if (EST3[cle]) return PUITS3(c, cle);
    return (groupe) => {
      const pierre = cle === "sables" || cle === "cratere" ? 0x5a5660 : cle === "port" ? 0xe0d4b8 : 0xc8bca0, toit = cle === "lianes" ? 0x4ca856 : cle === "mouettes" ? 0x7aa8c8 : cle === "cratere" ? 0x8a3a2a : cle === "sables" ? 0xb5523a : 0xd9b660;
      c.mesh(c.CYL(1.1, 1.2, 0.9, 14), pierre, 0, 0.45, 0, groupe, true);
      c.mesh(c.CYL(0.85, 0.85, 0.05, 14), 0x4ab8e0, 0, 0.85, 0, groupe);
      for (const s of [-1, 1]) c.mesh(c.BOITE(0.12, 1.8, 0.12), 0x6a4a2a, s * 1, 1.8, 0, groupe, true);
      c.mesh(c.BOITE(2.4, 0.12, 0.12), 0x6a4a2a, 0, 2.7, 0, groupe);
      const t = c.mesh(c.PYR(), toit, 0, 3.0, 0, groupe, true); t.scale.set(2.5, 0.8, 2.5);
      c.ob(0, 0, 1.3, 1.5);
    };
  }

  // ---------- les habitants ----------
  const GENS = {
    port: { dit: ["Bienvenue à Port-Palmier ! Ici, la mer est toujours chaude.", "Les bateaux rentrent quand le soleil se couche.", "Le lagon est plein de poissons-perroquets, regarde bien !", "Va voir les pontons, on y pêche de drôles de créatures."],
      extra: [["Capitaine Malo", "le pêcheur", ["Mon bateau a fait le tour de toutes les îles.", "Les raies manta glissent sous ma barque comme des nuages."]], ["Sofia", "la cueilleuse", ["Les noix de coco tombent seules, c'est le cadeau des palmiers !", "Prends un fruit, il est tout juteux."]]] },
    pilotis: { dit: ["Les pilotis nous gardent au sec quand la marée monte.", "Dans la mangrove, les crabes se cachent entre les racines.", "Chut, un poisson sauteur vient de passer !", "Le soir, on dîne sur la terrasse, les pieds dans l'eau."],
      extra: [["Papi Koa", "le vieux pêcheur", ["Mes filets sont plus vieux que toi, mais ils tiennent bon.", "La mangrove protège la côte : respecte ses racines."]], ["Tiana", "la tisserande", ["Je tresse les palmes pour les toits du village.", "Un toit de palmes, ça dure dix ans !"]]] },
    lianes: { dit: ["Fais attention aux lianes, certaines servent de balançoire !", "Dans la forêt, les perroquets parlent plus fort que moi.", "Les fougères cachent de petites créatures timides.", "Nos huttes sont en bambou et en feuilles : fraîches même en plein été."],
      extra: [["Mama Itzel", "la guérisseuse", ["Cette fleur rose calme les petits bobos.", "Les singes-araignées m'aident à cueillir les fruits hauts."]], ["Pablo", "le grimpeur", ["Je monte aux arbres plus vite que les singes !", "Regarde en l'air : un toucan nous observe."]]] },
    sables: { dit: ["Le sable est noir parce que le volcan l'a fabriqué, il y a longtemps.", "Garde tes sandales : le sable chauffe vite !", "Les iguanes marins se chauffent au soleil sur les rochers.", "Mes murs de pierre noire gardent la fraîcheur."],
      extra: [["Nani Kalea", "la ramasseuse de coquillages", ["Chaque coquillage raconte l'histoire de la mer.", "J'en trouve des roses, des blancs, même des étoiles de mer !"]], ["Tomas", "le potier", ["Je fais mes bols avec la cendre du volcan.", "Cuit au soleil, ça devient solide comme la pierre."]]] },
    mouettes: { dit: ["Chez nous, on vit dans les arbres, comme les oiseaux !", "Le vent nous apporte les nouvelles des autres îles.", "Les mouettes font leurs nids sur les toits, on les laisse faire.", "Monte à l'échelle de mon amie : la vue est magnifique."],
      extra: [["Capitaine Aile", "le guetteur", ["De mon perchoir, je vois les bateaux arriver de très loin.", "Quand les oiseaux volent bas, la pluie arrive."]], ["Luna", "la fabricante de cerfs-volants", ["Mes cerfs-volants ont des queues de rubans.", "Ils volent mieux quand le vent vient de la mer."]]] },
    cratere: { dit: ["Le volcan ronronne, mais il est très gentil avec nous.", "La fumée, c'est juste sa respiration.", "Les sources chaudes soignent les courbatures !", "Nos maisons de pierre restent chaudes la nuit."],
      extra: [["Gardien Pelé", "le gardien du cratère", ["Je veille sur le cratère depuis trente ans.", "Le Tournoi se joue ici, dans le creux de la montagne !"]], ["Rina", "la géologue", ["Cette roche noire est de la lave refroidie.", "Regarde la fumée : le volcan dort paisiblement."]]] },
  };
  function habitants(c, cle, ctx) {
    const G = GENS[cle], V = c.V;
    // les deux villageois qui se promènent parlent des îles
    const gens = V.pnjs.filter(o => o.role === "villageois");
    gens.forEach((o, i) => { o.dit = [L(G.dit[(i * 2) % 4]), L(G.dit[(i * 2 + 1) % 4])]; o.n = 0; });
    const POS = [[-9.2, 4.6], [9.6, 11.0]];
    G.extra.forEach((e, i) => {
      const o = ctx.ajouterPnj(e[0], POS[i][0], POS[i][1], { robe: i === 1 ? c.hasard() < 0.7 : false, chapeau: EST3[cle] ? "bonnet" : (i === 0 ? "paille" : "rien") }, i === 1, "villageois");
      o.dit = e[2].map(L); o.n = 0; o.regard = true;
      const etiq = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.creerTexteSprite(T(e[1].replace(/^(la|le|l') ?/, "").replace(/^./, k => k.toUpperCase())), "#f3e2b8", "#3a2410", 256, 64), depthTest: true, fog: false }));
      etiq.scale.set(1.6, 0.4, 1); etiq.position.set(0, 2.6, 0); o.g.add(etiq);
      ctx.action(() => ctx.posPnj(o), `Appuie sur E pour parler à ${e[0]}`, () => ctx.ecranParole(V, o), 3.5);
    });
  }

  // =====================================================================================================================================
  // ---------- MONDE 3 « Les Cimes Boréales » (Codeur 397) : les 6 villages du froid ----------
  // Même structure que le monde 2 : DEF (créatures, dresseurs, échange, mission), MAISONS (murs), DEFIS (bâtiment du grand défi ou du Tournoi),
  // puits, GENS (habitants). Les clés sont celles de STYLES3 : brume, melezes, toundra, col, lac, refuge.
  // =====================================================================================================================================
  const NG = 0xf2f6fb;   // la neige
  function ombre(hex, k) { const r = ((hex >> 16) & 255) * k, g2 = ((hex >> 8) & 255) * k, b = (hex & 255) * k; return (Math.min(255, r) << 16) | (Math.min(255, g2) << 8) | Math.min(255, b); }
  // la neige posée sur un toit à deux pans (fr = la part du toit, depuis le haut, qui est blanche) et sur un toit pyramide
  function neigeP(c, g, w, d, h, fr, large) {
    fr = fr || 0.4; const H = w * 0.5, m = c.mesh(c.PRISME(), NG, 0, h + fr * H, 0, g);
    m.scale.set(w * 0.58 * (large || 1) * (1 - fr) + 0.07, (1 - fr) * H + 0.12, d + 0.55); return m;
  }
  function fanions(c, g, a, b, n, dec) {   // une cordelette de a à b avec n fanions de couleur qui pendent
    const FAN = [0xe0453a, 0x3a8fd8, 0xf2c23a, 0x4aa85a, 0xffffff, 0xe86aa0];
    tige(c, g, a, b, 0.016, 0x4a3a2a, 4);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 0.16, z = a[2] + (b[2] - a[2]) * t;
      const m = c.mesh(c.BOITE(0.05, 0.3, 0.24), FAN[(i + (dec || 0)) % FAN.length], x, y, z, g);
      m.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]);
    }
  }
  function lanterne(c, g, x, y, z, k) {   // une petite lanterne chaude
    c.mesh(c.SPH(0.15 * (k || 1), 7, 5), 0xffd27a, x, y, z, g);
    c.mesh(c.CYL(0.02, 0.19 * (k || 1), 0.16, 6), 0x3a3a44, x, y + 0.2 * (k || 1), z, g);
  }

  Object.assign(DEF, {
    brume: { elem: "Eau", pref: ["Loutrelin", "Macarino", "Sternelin"], veut: ["Condorin", "Air"], donne: "Loutrelin", chef: ["Ingrid"], autre: ["Eau", "Glace"],
      dresseurs: [["Ingrid", "Le fjord est calme ce matin, la brume se lève.", 1], ["Olaf", "Mes filets sont pleins de poissons argentés !", 2], ["Sigrid", "Les loutres jouent entre les barques du port.", 3]],
      echange: ["Olaf", "Un oiseau des cimes pour guetter la brume depuis mon mât."], mission: { type: "capturer", element: "Eau", texte: "Attrape une créature d'Eau, j'aimerais la voir plonger dans le fjord.", pieces: 100, objets: { soinPetit: 2 } } },
    melezes: { elem: "Plante", pref: ["Martrelin", "Chevrinou", "Bruantin"], veut: ["Vigognet", "Terre"], donne: "Martrelin", chef: ["Hilda"], autre: ["Plante", "Glace"],
      dresseurs: [["Hilda", "Les mélèzes dorment sous la neige, mais leurs aiguilles repoussent.", 1], ["Erik", "Je fends du bois depuis l'aube pour réchauffer le chalet.", 2], ["Frida", "Chut ! Une petite créature nous observe depuis le sapin.", 3]],
      echange: ["Erik", "Une créature des plaines pour tirer ma charrette de bois."], mission: { type: "capturer", element: "Plante", texte: "Attrape une créature de Plante, elles se cachent entre les mélèzes.", pieces: 100, objets: { panierBon: 2 } } },
    toundra: { elem: "Terre", pref: ["Vigognet", "Pikarin", "Manulin"], veut: ["Condorin", "Air"], donne: "Vigognet", chef: ["Nils"], autre: ["Terre", "Pierre"],
      dresseurs: [["Nils", "Sous la mousse, la terre est tiède et douce.", 1], ["Astrid", "Mes baies de toundra sont les plus sucrées !", 2], ["Leif", "Ici, le vent ne s'arrête jamais, mais on s'y habitue.", 3]],
      echange: ["Astrid", "Une créature qui vole pour trouver les baies sur les hauteurs."], mission: { type: "capturer", element: "Terre", texte: "Attrape une créature de Terre, la toundra en est pleine !", pieces: 110, objets: { fruit: 2 } } },
    col: { elem: "Air", pref: ["Condorin", "Sternelin", "Bruantin"], veut: ["Manulin", "Glace"], donne: "Condorin", chef: ["Gunnar"], autre: ["Air", "Pierre"],
      dresseurs: [["Gunnar", "Au col, le vent chante dans les fanions.", 1], ["Ragna", "Je couds un fanion pour chaque voyageur qui passe.", 2], ["Bjorn", "De ma fenêtre, je vois les deux vallées.", 3]],
      echange: ["Ragna", "Une petite boule de poils bien chaude pour mes soirées d'hiver."], mission: { type: "capturer", element: "Air", texte: "Attrape une créature de l'Air, j'aimerais la voir planer de près.", pieces: 120, objets: { soinGrand: 1 } } },
    lac: { elem: "Électrique", pref: ["Sternelin", "Loutrelin", "Macarino"], veut: ["Chevrinou", "Glace"], donne: "Sternelin", chef: ["Solveig"], autre: ["Électrique", "Glace"],
      dresseurs: [["Solveig", "Le soir, mes lanternes dansent sur la glace du lac.", 1], ["Magnus", "On entend la glace chanter quand il fait très froid.", 2], ["Liv", "Regarde en haut, la nuit : les rubans verts sont magnifiques.", 3]],
      echange: ["Magnus", "Un petit macareux pour tenir compagnie à mes lanternes."], mission: { type: "capturer", element: "Électrique", texte: "Attrape une créature Électrique, j'aimerais voir sa lumière de près.", pieces: 120, objets: { soinGrand: 1 } } },
    refuge: { elem: "Glace", pref: ["Manulin", "Chevrinou", "Macarino"], veut: ["Sternelin", "Électrique"], donne: "Manulin", chef: ["Torvald"], autre: ["Glace", "Pierre"],
      dresseurs: [["Torvald", "Bienvenue au refuge, tout en haut du monde !", 1], ["Dagny", "Chaque grimpeur trouve ici une soupe chaude.", 2], ["Haakon", "Le Tournoi se joue ici, la montagne regarde.", 3]],
      echange: ["Dagny", "Une créature qui brille pour éclairer le chemin du sommet."], mission: { type: "capturer", element: "Glace", texte: "Attrape une créature de Glace, elles adorent la haute montagne.", pieces: 140, objets: { soinGrand: 2 } } },
  });

  // ---------- les maisons du froid : tout est sous la neige, toits blancs, fenêtres chaudes ----------
  Object.assign(MAISONS, {
    // Port-Brume : maisons de bois peintes au bord du fjord
    brume(c) {
      const PEINTES = [0xc65a4a, 0x4a7fa8, 0xe0a73c, 0x5f9a86, 0xd98a9a, 0x8a78b0];
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), mu = role === "soins" ? 0xf6efe0 : role === "boutique" ? 0x7fb8d8 : role === "grange" ? 0xa84a3a : c.choisir(PEINTES);
        c.mesh(c.BOITE(w + 0.1, 0.5, d + 0.1), 0x7a828b, 0, 0.25, 0, g, true);
        c.mesh(c.BOITE(w, h - 0.4, d), mu, 0, 0.4 + (h - 0.4) / 2, 0, g, true);
        for (let i = 1; i <= 4; i++) c.mesh(c.BOITE(w + 0.03, 0.05, d + 0.03), ombre(mu, 0.8), 0, 0.4 + (h - 0.4) * i / 5, 0, g);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.BOITE(0.2, h, 0.2), 0xf4f1ea, sx * (w / 2), h / 2, sz * (d / 2), g);
        const tc = role === "soins" ? 0xd8443a : c.choisir([0x4a5a6a, 0x6a4a42, 0x3f5a58, 0x5a4a5e]);
        if (type === "plat") { c.mesh(c.BOITE(w + 0.5, 0.3, d + 0.5), tc, 0, h + 0.15, 0, g, true); c.mesh(c.BOITE(w + 0.5, 0.16, d + 0.5), NG, 0, h + 0.38, 0, g); }
        else { toitPignon(c, g, w, d, h, tc); neigeP(c, g, w, d, h, 0.3); }
        c.mesh(c.BOITE(0.55, 1.1, 0.55), 0x8a8f96, w * 0.25, h + 0.9, -d * 0.2, g, true); c.mesh(c.BOITE(0.62, 0.12, 0.62), NG, w * 0.25, h + 1.5, -d * 0.2, g);
        c.mesh(c.BOITE(1.1, 1.8, 0.08), 0xf4f1ea, 0, 0.9, d / 2 + 0.02, g); c.mesh(c.BOITE(0.9, 1.7, 0.1), 0x2f4f6a, 0, 0.85, d / 2 + 0.05, g);
        for (const s of [-1, 1]) if (w > 3.5) { c.mesh(c.BOITE(0.9, 0.9, 0.06), 0xf4f1ea, s * (w / 2 - 1), h * 0.6, d / 2 + 0.02, g); c.mesh(c.BOITE(0.66, 0.66, 0.08), 0xffe9a8, s * (w / 2 - 1), h * 0.6, d / 2 + 0.05, g); }
        c.mesh(c.BOITE(0.08, 0.7, 0.7), 0xffe9a8, w / 2 + 0.03, h * 0.6, 0, g);
        lanterne(c, g, 0.85, 1.95, d / 2 + 0.2, 0.8);
      };
    },
    // les Mélèzes : chalets de rondins, bout des rondins qui dépasse aux coins, cheminée de pierre, tas de bûches
    melezes(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), b1 = role === "soins" ? 0xe6d8bc : role === "boutique" ? 0x8a9fae : role === "grange" ? 0x7a4a34 : c.choisir([0x9a6a3e, 0xa8754a, 0x8f6038]);
        const n = 6, lh = h / n;
        c.mesh(c.BOITE(w, h, d), b1, 0, h / 2, 0, g, true);
        for (let i = 0; i < n; i++) {
          const y = lh * (i + 0.5), cl = i % 2 ? ombre(b1, 0.82) : ombre(b1, 1.08);
          c.mesh(c.BOITE(w + 0.04, 0.05, d + 0.04), ombre(b1, 0.6), 0, lh * i + 0.02, 0, g);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
            if (i % 2) c.mesh(c.BOITE(0.34, lh * 0.9, 0.5), cl, sx * (w / 2 - 0.1), y, sz * (d / 2 + 0.08), g);
            else c.mesh(c.BOITE(0.5, lh * 0.9, 0.34), cl, sx * (w / 2 + 0.08), y, sz * (d / 2 - 0.1), g);
          }
        }
        toitPignon(c, g, w, d, h, role === "soins" ? 0xb04a3a : 0x4f3a2c); neigeP(c, g, w, d, h, 0.2);
        c.mesh(c.BOITE(0.65, 1.5, 0.65), 0x8a8f96, w * 0.25, h + 1.0, -d * 0.2, g, true); c.mesh(c.BOITE(0.75, 0.14, 0.75), NG, w * 0.25, h + 1.78, -d * 0.2, g);
        c.mesh(c.BOITE(1.3, 0.14, 0.14), 0x3a2418, 0, 1.78, d / 2 + 0.05, g);
        c.mesh(c.BOITE(0.9, 1.7, 0.1), 0x4a2a1a, 0, 0.85, d / 2 + 0.04, g);
        for (const s of [-1, 1]) if (w > 3.5) {
          c.mesh(c.BOITE(0.66, 0.66, 0.08), 0xffe08a, s * (w / 2 - 1), h * 0.6, d / 2 + 0.05, g);
          for (const t of [-1, 1]) c.mesh(c.BOITE(0.2, 0.72, 0.06), 0x3f6a50, s * (w / 2 - 1) + t * 0.46, h * 0.6, d / 2 + 0.06, g);
        }
        c.mesh(c.BOITE(0.08, 0.66, 0.66), 0xffe08a, w / 2 + 0.03, h * 0.6, 0, g);
        for (let i = 0; i < 3; i++) c.mesh(c.BOITE(0.9, 0.24, 0.34), i % 2 ? 0xb07a48 : 0xa06a3a, -w / 2 - 0.5, 0.15 + i * 0.25, d * 0.15, g).rotation.y = Math.PI / 2;
      };
    },
    // la Toundra : maisons basses et rondes couvertes de mousse
    toundra(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), hw = Math.max(2.0, h * 0.62);
        const pierre = role === "soins" ? 0xe6e0d0 : role === "boutique" ? 0x7a8a98 : role === "grange" ? 0x6a5a4c : c.choisir([0x8b8678, 0x7f7b70, 0x948f80]);
        const moussu = role === "soins" ? 0xdfe8d2 : role === "boutique" ? 0x7f9ab0 : role === "grange" ? 0x7a6a48 : c.choisir([0x6d8a52, 0x7a8c58, 0x5e7a4c]);
        const corps = c.mesh(c.CYL(0.5, 0.5, hw, 16), pierre, 0, hw / 2, 0, g, true); corps.scale.set(w, 1, d);
        const dome = c.mesh(c.SPH(0.5, 16, 10), moussu, 0, hw - 0.05, 0, g, true); dome.scale.set(w * 1.04, h * 0.95, d * 1.04);
        for (let i = 0; i < 4; i++) { const a = 0.5 + i * 1.7 + c.hasard() * 0.5, ex = Math.sin(a) * w * 0.3, ez = Math.cos(a) * d * 0.3; c.mesh(c.SPH(0.34, 6, 4), c.choisir([0x9bb070, 0xb9a06a, 0x88a860]), ex, hw - 0.05 + h * 0.4, ez, g).scale.set(1.2, 0.5, 1.2); }
        c.mesh(c.SPH(0.5, 8, 5), NG, -w * 0.12, hw - 0.05 + h * 0.46, -d * 0.1, g).scale.set(w * 0.4, 0.28, d * 0.4);
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.2; c.mesh(c.SPH(0.3, 6, 4), 0x8a8d92, Math.sin(a) * w * 0.58, 0.18, Math.cos(a) * d * 0.58, g).scale.set(1, 0.6, 1); }
        c.mesh(c.BOITE(1.3, 1.9, 0.14), 0x6f6b62, 0, 0.95, d / 2 + 0.01, g); c.mesh(c.BOITE(0.9, 1.65, 0.1), 0x4a2a1a, 0, 0.83, d / 2 + 0.07, g);
        for (const s of [-1, 1]) if (w > 3.5) { const f = c.mesh(c.CYL(0.3, 0.3, 0.14, 10), 0xffe08a, s * w * 0.3, hw * 0.62, d * 0.4 + 0.02, g); f.rotation.x = Math.PI / 2 - 0.1; f.rotation.z = s * 0.5; }
        c.mesh(c.CYL(0.28, 0.34, 0.9, 7), 0x77736a, w * 0.2, hw - 0.05 + h * 0.417 + 0.2, -d * 0.15, g, true);
        if (role === "boutique") for (let i = 0; i < 4; i++) c.mesh(c.BOITE(0.5, 0.1, 0.9), i % 2 ? 0xd8443a : 0xffffff, -0.9 + i * 0.6, 2.05, d / 2 + 0.6, g);
        if (role === "soins") { c.mesh(c.CYL(0.04, 0.04, 1.2, 4), 0x7a5a3a, 0, hw - 0.05 + h * 0.47 + 0.5, 0, g); c.mesh(c.BOITE(0.6, 0.4, 0.04), 0xd8443a, 0.32, hw - 0.05 + h * 0.47 + 0.9, 0, g); }
      };
    },
    // le Col : maisons de pierre sous la neige, cordelette de fanions de couleur au faîte
    col(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), pierre = role === "soins" ? 0xe9e5da : role === "boutique" ? 0x6f86a0 : role === "grange" ? 0x6a5a54 : c.choisir([0x8a8f96, 0x7d838b, 0x969ba2]);
        c.mesh(c.BOITE(w + 0.1, 0.3, d + 0.1), ombre(pierre, 0.8), 0, 0.15, 0, g);
        c.mesh(c.BOITE(w, h, d), pierre, 0, h / 2, 0, g, true);
        for (let i = 1; i <= 3; i++) c.mesh(c.BOITE(w + 0.04, 0.07, d + 0.04), ombre(pierre, 0.78), 0, h * i / 4, 0, g);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.mesh(c.BOITE(0.5, h + 0.05, 0.5), ombre(pierre, 1.12), sx * (w / 2), (h + 0.05) / 2, sz * (d / 2), g, true);
        toitPignon(c, g, w, d, h, role === "soins" ? 0xc04a3a : 0x56606c); neigeP(c, g, w, d, h, 0.12);
        c.mesh(c.BOITE(0.6, 1.2, 0.6), 0x7a7f86, -w * 0.25, h + 0.9, -d * 0.2, g, true); c.mesh(c.BOITE(0.7, 0.14, 0.7), NG, -w * 0.25, h + 1.55, -d * 0.2, g);
        c.mesh(c.BOITE(1.1, 1.8, 0.1), ombre(pierre, 0.7), 0, 0.9, d / 2 + 0.03, g); c.mesh(c.BOITE(0.85, 1.65, 0.1), 0x5a3a28, 0, 0.83, d / 2 + 0.06, g);
        for (const s of [-1, 1]) if (w > 3.5) { c.mesh(c.BOITE(0.8, 0.8, 0.07), ombre(pierre, 0.7), s * (w / 2 - 1), h * 0.6, d / 2 + 0.03, g); c.mesh(c.BOITE(0.6, 0.6, 0.08), 0xffe9a8, s * (w / 2 - 1), h * 0.6, d / 2 + 0.06, g); }
        c.mesh(c.BOITE(0.08, 0.7, 0.7), 0xffe9a8, w / 2 + 0.03, h * 0.6, 0, g);
        const top = h + w * 0.5;
        c.mesh(c.CYL(0.05, 0.05, 1.4, 5), 0x7a5a3a, 0, top + 0.6, d / 2 + 0.38, g);
        fanions(c, g, [0, top + 1.3, d / 2 + 0.38], [0, top + 0.12, -d / 2 - 0.38], 7, Math.floor(c.hasard() * 6));
      };
    },
    // le village du Lac : maisons de la rive, terrasse de bois et lanternes
    lac(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), bois = role === "soins" ? 0xefe6d4 : role === "boutique" ? 0x9ab8cc : role === "grange" ? 0x8a6a50 : c.choisir([0xb7c4cc, 0xc9b99c, 0x9fb2b8, 0xd2c4aa]);
        c.mesh(c.BOITE(w + 0.1, 0.4, d + 0.1), 0x7a828b, 0, 0.2, 0, g, true);
        c.mesh(c.BOITE(w, h - 0.3, d), bois, 0, 0.3 + (h - 0.3) / 2, 0, g, true);
        for (let i = 1; i <= 5; i++) c.mesh(c.BOITE(0.05, h - 0.3, d + 0.03), ombre(bois, 0.86), -w / 2 + w * i / 6, 0.3 + (h - 0.3) / 2, 0, g);
        toitPignon(c, g, w, d, h, role === "soins" ? 0xc04a3a : c.choisir([0x4a5560, 0x56606a, 0x3a4a5a])); neigeP(c, g, w, d, h, 0.28);
        c.mesh(c.BOITE(0.55, 1.1, 0.55), 0x8a8f96, -w * 0.25, h + 0.9, -d * 0.2, g, true); c.mesh(c.BOITE(0.62, 0.12, 0.62), NG, -w * 0.25, h + 1.5, -d * 0.2, g);
        c.mesh(c.BOITE(w * 0.62, 0.16, 1.7), 0x8a6a48, 0, 0.2, d / 2 + 0.9, g, true);
        for (const s of [-1, 1]) { c.mesh(c.CYL(0.06, 0.07, 2.1, 5), 0x4a3a2a, s * w * 0.28, 1.2, d / 2 + 1.65, g); lanterne(c, g, s * w * 0.28, 2.35, d / 2 + 1.65, 1.1); }
        c.mesh(c.BOITE(0.9, 1.7, 0.1), 0x4a3a3a, 0, 0.85 + 0.1, d / 2 + 0.04, g);
        for (const s of [-1, 1]) if (w > 3.5) { c.mesh(c.BOITE(0.66, 0.66, 0.08), 0xffe08a, s * (w / 2 - 0.9), h * 0.6, d / 2 + 0.04, g); }
        c.mesh(c.BOITE(0.08, 0.66, 0.66), 0xffe08a, w / 2 + 0.03, h * 0.6, 0, g);
      };
    },
    // le Refuge du sommet : grand refuge de montagne, pierre en bas, bois en haut, grand toit enneigé
    refuge(c) {
      return (g, w, d, h, mur, toit, type) => {
        const role = roleDe(mur), bois = role === "soins" ? 0xefe4d0 : role === "boutique" ? 0x8aa0b4 : role === "grange" ? 0x7a4a34 : c.choisir([0x8a6040, 0x7a5636, 0x94683f]);
        c.mesh(c.BOITE(w + 0.2, 1.0, d + 0.2), 0x7f858c, 0, 0.5, 0, g, true);
        for (let i = 0; i < 3; i++) c.mesh(c.BOITE(w + 0.24, 0.06, d + 0.24), 0x626870, 0, 0.25 + i * 0.3, 0, g);
        c.mesh(c.BOITE(w, h - 0.9, d), bois, 0, 0.9 + (h - 0.9) / 2, 0, g, true);
        const nb = Math.max(2, Math.round(w / 1.6));
        for (let i = 0; i <= nb; i++) c.mesh(c.BOITE(0.18, h - 0.9, 0.1), 0x3a2a1c, -w / 2 + w * i / nb, 0.9 + (h - 0.9) / 2, d / 2 + 0.03, g);
        c.mesh(c.BOITE(w + 0.04, 0.18, 0.12), 0x3a2a1c, 0, h - 0.1, d / 2 + 0.03, g);
        const r = c.mesh(c.PRISME(), role === "soins" ? 0xb04a3a : 0x4a4f58, 0, h - 0.05, 0, g, true); r.scale.set(w * 0.66, w * 0.52, d + 1.5);
        const sn = c.mesh(c.PRISME(), NG, 0, h - 0.05 + 0.3 * w * 0.52, 0, g); sn.scale.set(w * 0.66 * 0.7 + 0.07, w * 0.52 * 0.7 + 0.12, d + 1.25);
        c.mesh(c.BOITE(0.8, 1.7, 0.8), 0x7f858c, w * 0.28, h + 1.1, -d * 0.2, g, true); c.mesh(c.BOITE(0.92, 0.14, 0.92), NG, w * 0.28, h + 1.98, -d * 0.2, g);
        c.mesh(c.BOITE(1.5, 0.2, 0.2), 0x3a2a1c, 0, 2.1, d / 2 + 0.06, g);
        c.mesh(c.BOITE(1.3, 1.85, 0.1), 0x4a2a1a, 0, 0.93, d / 2 + 0.04, g);
        for (const s of [-1, 1]) if (w > 3.5) { c.mesh(c.BOITE(0.7, 0.8, 0.08), 0xffe08a, s * (w / 2 - 1.2), h * 0.62, d / 2 + 0.05, g); c.mesh(c.BOITE(0.7, 0.08, 0.1), 0x3a2a1c, s * (w / 2 - 1.2), h * 0.62, d / 2 + 0.06, g); }
        c.mesh(c.BOITE(0.08, 0.8, 0.8), 0xffe08a, w / 2 + 0.03, h * 0.62, 0, g);
        lanterne(c, g, 1.0, 2.3, d / 2 + 0.25, 0.9); lanterne(c, g, -1.0, 2.3, d / 2 + 0.25, 0.9);
        c.mesh(c.CYL(0.04, 0.04, 1.3, 4), 0x5a4a3a, 0, h + w * 0.52 + 0.5, d / 2 + 0.3, g);
        c.mesh(c.BOITE(0.7, 0.32, 0.03), 0x3f78b8, 0.38, h + w * 0.52 + 0.95, d / 2 + 0.3, g); c.mesh(c.BOITE(0.7, 0.14, 0.04), 0xffffff, 0.38, h + w * 0.52 + 0.95, d / 2 + 0.3, g);
      };
    },
  });

  // ---------- les bâtiments des grands défis (et du Tournoi au Refuge) : l'entrée est du côté -z, vers le village ----------
  const ECART = (a, l) => Math.abs(((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < l;   // proche de l'entrée ?
  function sapinJeune(c, g, x, z, k) {   // un jeune mélèze ou sapin : tronc et trois étages de branches enneigés
    c.mesh(c.CYL(0.12 * k, 0.2 * k, 2.0 * k, 6), 0x7a5a3a, x, k, z, g, true);
    const vert = c.choisir([0x5c8870, 0x4f7a64, 0x6b9a76]);
    for (let i = 0; i < 3; i++) {
      c.mesh(c.CYL(0.02, (1.5 - i * 0.4) * k, 1.4 * k, 8), vert, x, (2.5 + i * 0.85) * k, z, g, true);
      c.mesh(c.CYL(0.02, (1.05 - i * 0.3) * k, 0.8 * k, 8), NG, x, (2.78 + i * 0.85) * k, z, g);
    }
  }
  Object.assign(DEFIS, {
    // Port-Brume : pas de défi, un petit phare rayé blanc et rouge, caisses, barils et filet
    brume(c, AR) {
      return (g) => {
        c.mesh(c.CYL(2.1, 2.4, 0.5, 14), 0x7d858d, 0, 0.25, 0, g, true);
        c.mesh(c.CYL(1.9, 1.9, 0.07, 14), NG, 0, 0.53, 0, g);
        for (let i = 0; i < 3; i++) c.mesh(c.CYL(0.95 - i * 0.08, 1.05 - i * 0.08, 1.6, 12), i === 1 ? 0xd8453a : 0xf4f6f8, 0, 0.5 + i * 1.6 + 0.8, 0, g, true);
        c.mesh(c.CYL(1.4, 1.2, 0.16, 12), 0x3a4048, 0, 5.38, 0, g, true);
        c.mesh(c.CYL(0.62, 0.62, 0.95, 10), 0xffe9a0, 0, 5.95, 0, g);
        c.mesh(c.CYL(0.02, 0.9, 0.75, 10), 0xd8453a, 0, 6.8, 0, g, true); c.mesh(c.CYL(0.02, 0.62, 0.45, 10), NG, 0, 6.92, 0, g);
        c.mesh(c.SPH(0.1, 5, 4), 0xf2c94c, 0, 7.25, 0, g);
        for (const [x, z, col] of [[2.9, 0.9, 0x9a6a3e], [3.1, -0.2, 0xb07a48]]) c.mesh(c.CYL(0.42, 0.42, 0.75, 8), col, x, 0.38, z, g, true);
        for (const [x, z, y, col] of [[-2.9, 0.3, 0.35, 0x8a6a42], [-2.8, 0.3, 1.05, 0xa8824c], [-2.5, -1.0, 0.3, 0x7a5a38]]) c.mesh(c.BOITE(0.8, 0.7, 0.8), col, x, y, z, g, true);
        c.mesh(c.BOITE(0.9, 0.12, 0.9), NG, -2.9, 1.45, 0.3, g);
        c.mesh(c.SPH(0.8, 8, 5), 0x6f8fa8, 1.6, 0.18, -2.4, g).scale.set(1.3, 0.3, 1.0);   // le filet de pêche, plié
        c.ob(AR.x, AR.z, 2.0, 2.3);
      };
    },
    // les Mélèzes : une clairière neigeuse entourée de jeunes mélèzes
    melezes(c, AR) {
      return (g) => {
        disque(c, g, 4.6, 0.2, 0.1, 0xe9f0f4, 30); disque(c, g, 3.2, 0.22, 0.11, 0x7da894, 26); disque(c, g, 1.8, 0.26, 0.12, 0xf2f6fb, 22); disque(c, g, 1.0, 0.28, 0.13, 0x5c8870, 16);
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2 + 0.2; if (ECART(a, 0.62)) continue;
          const R = 4.0, x = Math.sin(a) * R, z = Math.cos(a) * R;
          sapinJeune(c, g, x, z, 0.85 + c.hasard() * 0.3); c.ob(AR.x + x, AR.z + z, 0.4, 0.5);
        }
        drapeau(c, g, 0, 3.4, 0x5c8870, 4.6); c.ob(AR.x, AR.z + 3.4, 0.3, 0.4);
        for (const [x, z] of [[-1.3, 1.6], [1.6, 0.8]]) c.mesh(c.SPH(0.34, 6, 4), NG, x, 0.3, z, g).scale.set(1.4, 0.6, 1.2);
      };
    },
    // la Toundra : un cercle de grosses pierres dressées, arrondies, coiffées de mousse
    toundra(c, AR) {
      return (g) => {
        disque(c, g, 4.7, 0.18, 0.09, 0xb3b39a, 30); disque(c, g, 3.3, 0.2, 0.1, 0x8d9a70, 26); disque(c, g, 1.9, 0.24, 0.11, 0xe2e8ea, 22);
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * Math.PI * 2 + 0.3; if (ECART(a, 0.6)) continue;
          const R = 4.15, x = Math.sin(a) * R, z = Math.cos(a) * R, r = c.hasard(), sy = 0.95 + r * 0.9, sx = 0.45 + r * 0.25;
          const p = c.mesh(c.SPH(1, 8, 6), c.choisir([0x8a8d92, 0x7c8086, 0x9a9ca0]), x, sy * 0.85, z, g, true); p.scale.set(sx, sy, sx * 0.85); p.rotation.y = a;
          const m = c.mesh(c.SPH(0.5, 6, 4), 0x6f8f55, x, sy * 1.55, z, g); m.scale.set(sx * 1.1, 0.35, sx * 1.0);
          c.ob(AR.x + x, AR.z + z, sx + 0.15, sx + 0.3);
        }
        for (let i = 0; i < 4; i++) c.mesh(c.SPH(0.5, 7, 5), [0x8a8d92, 0x9a9ca0, 0x7c8086, 0x8a8d92][i], 0, 0.3 + i * 0.3, 0, g, true).scale.set(0.95 - i * 0.2, 0.3, 0.85 - i * 0.18);
        c.mesh(c.SPH(0.2, 5, 4), NG, 0, 1.52, 0, g);
        c.ob(AR.x, AR.z, 0.9, 1.1);
        for (const s of [-1, 1]) { drapeau(c, g, s * 2.5, 3.8, s < 0 ? 0x8d9a70 : 0xe2b23a, 3.6); c.ob(AR.x + s * 2.5, AR.z + 3.8, 0.3, 0.4); }
      };
    },
    // le Col : un mât central et de longues guirlandes de fanions de couleur jusqu'aux poteaux du cercle de pierre
    col(c, AR) {
      return (g) => {
        disque(c, g, 4.6, 0.2, 0.1, 0x9aa4ae, 30); disque(c, g, 3.4, 0.22, 0.11, 0xcfd8e0, 28); disque(c, g, 2.0, 0.26, 0.12, 0xf2f6fb, 22);
        c.mesh(c.CYL(0.1, 0.13, 6.2, 6), 0x7a5a3a, 0, 3.1, 0, g, true); c.mesh(c.SPH(0.17, 6, 5), 0xf2c94c, 0, 6.3, 0, g);
        c.ob(AR.x, AR.z, 0.35, 0.45);
        let n = 0;
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2 + 0.4; if (ECART(a, 0.7)) continue;
          const R = 4.2, x = Math.sin(a) * R, z = Math.cos(a) * R;
          c.mesh(c.CYL(0.07, 0.09, 3.4, 6), 0x7a5a3a, x, 1.7, z, g, true); c.ob(AR.x + x, AR.z + z, 0.3, 0.4);
          fanions(c, g, [0, 6.0, 0], [x, 3.3, z], 9, n++);
          c.mesh(c.BOITE(0.9, 0.5, 0.7), 0x8a9098, x * 0.62, 0.3, z * 0.62, g, true).rotation.y = a; c.mesh(c.BOITE(0.95, 0.08, 0.75), NG, x * 0.62, 0.6, z * 0.62, g).rotation.y = a;
        }
      };
    },
    // le village du Lac : un disque de glace claire cerclé de poteaux à lanternes, blocs de glace et fanions d'aurore
    lac(c, AR) {
      return (g) => {
        disque(c, g, 4.7, 0.2, 0.1, 0xdbeaf2, 30); disque(c, g, 4.0, 0.22, 0.11, 0xaedcf0, 28); disque(c, g, 3.0, 0.24, 0.12, 0x9ccfec, 26); disque(c, g, 1.8, 0.26, 0.13, 0xdff2fa, 22); disque(c, g, 1.0, 0.28, 0.14, 0xc2e6f6, 16);
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2 + 0.2; if (ECART(a, 0.6)) continue;
          const R = 4.35, x = Math.sin(a) * R, z = Math.cos(a) * R;
          c.mesh(c.CYL(0.06, 0.08, 2.2, 6), 0x4a3a2a, x, 1.1, z, g, true); lanterne(c, g, x, 2.35, z, 1.3); c.ob(AR.x + x, AR.z + z, 0.3, 0.4);
        }
        for (const [x, z, s, r] of [[-2.2, 2.6, 1.0, 0.3], [2.4, 2.2, 0.8, -0.4], [0.4, 3.3, 0.7, 0.8]]) { const b = c.mesh(c.BOITE(1.0 * s, 0.9 * s, 0.8 * s), 0xcfe9f5, x, 0.45 * s, z, g, true); b.rotation.y = r; c.ob(AR.x + x, AR.z + z, 0.6 * s, 0.7 * s); }
        for (const s of [-1, 1]) { drapeau(c, g, s * 3.0, 3.1, s < 0 ? 0x6dd9a8 : 0xa08ae0, 4.2); c.ob(AR.x + s * 3.0, AR.z + 3.1, 0.3, 0.4); }
      };
    },
    // le Refuge du sommet (le Tournoi) : petit amphithéâtre de pierre en gradins sous la neige, emblème de montagne, grandes bannières
    refuge(c, AR) {
      return (g) => {
        disque(c, g, 5.0, 0.2, 0.1, 0xdfe6ee, 32); disque(c, g, 3.5, 0.22, 0.11, 0x5d6b7b, 28); disque(c, g, 2.5, 0.24, 0.12, 0x7d8b9b, 26); disque(c, g, 1.7, 0.26, 0.13, 0xf2f6fb, 22);
        c.mesh(c.PYR(), 0x6d7782, 0, 0.13 + 0.7, 0, g).scale.set(1.1, 1.4, 1.1);
        c.mesh(c.PYR(), NG, 0, 1.53 - 0.3, 0, g).scale.set(0.47, 0.6, 0.47);
        c.ob(AR.x, AR.z, 0.7, 0.8);
        for (let k = 0; k < 13; k++) {
          const a = k / 13 * Math.PI * 2 + 0.1; if (ECART(a, 0.7)) continue;
          const R = 4.6, x = Math.sin(a) * R, z = Math.cos(a) * R, hh = 0.5 + (1 + Math.cos(a)) / 2 * 0.7;
          const b = c.mesh(c.BOITE(1.15, hh, 0.85), c.choisir([0x8a9098, 0x7f858c, 0x969ca4]), x, hh / 2, z, g, true); b.rotation.y = a;
          const s2 = c.mesh(c.BOITE(1.2, 0.09, 0.9), NG, x, hh + 0.04, z, g); s2.rotation.y = a;
          c.ob(AR.x + x, AR.z + z, 0.6, 0.7);
        }
        for (const [s, col] of [[-1, 0x3f78b8], [1, 0xf2c94c]]) { drapeau(c, g, s * 3.7, 3.4, col, 5.4); c.ob(AR.x + s * 3.7, AR.z + 3.4, 0.3, 0.4); }
        for (const s of [-1, 1]) { c.mesh(c.CYL(0.06, 0.08, 2.0, 6), 0x4a3a2a, s * 1.9, 1.0, -4.9, g, true); lanterne(c, g, s * 1.9, 2.15, -4.9, 1.2); c.ob(AR.x + s * 1.9, AR.z - 4.9, 0.25, 0.35); }
      };
    },
  });

  // ---------- les puits du froid (ronds de pierre sous la neige, un toit, des fanions, des lanternes ou un balancier) ----------
  function puitsBoreal(c, cle) {
    const P = { brume: 0xd8d4c8, melezes: 0x8a8f96, toundra: 0x8b8678, col: 0x8a8f96, lac: 0x9aa4ae, refuge: 0x7f858c }[cle];
    return (groupe) => {
      c.mesh(c.CYL(1.1, 1.2, 0.9, 14), P, 0, 0.45, 0, groupe, true);
      c.mesh(c.CYL(1.14, 1.14, 0.1, 14), NG, 0, 0.92, 0, groupe);
      c.mesh(c.CYL(0.85, 0.85, 0.05, 14), cle === "lac" ? 0xbfe3f2 : 0x6fc4e0, 0, 0.97, 0, groupe);
      const toit = (col) => {
        for (const s of [-1, 1]) c.mesh(c.BOITE(0.12, 1.8, 0.12), 0x6a4a2a, s * 1, 1.8, 0, groupe, true);
        c.mesh(c.BOITE(2.4, 0.12, 0.12), 0x6a4a2a, 0, 2.7, 0, groupe);
        const t = c.mesh(c.PYR(), col, 0, 3.0, 0, groupe, true); t.scale.set(2.5, 0.8, 2.5);
        const n = c.mesh(c.PYR(), NG, 0, 3.17, 0, groupe); n.scale.set(1.68, 0.54, 1.68);
      };
      if (cle === "brume") toit(0xd8453a);
      else if (cle === "melezes") toit(0x5a4030);
      else if (cle === "refuge") toit(0x4a4f58);
      else if (cle === "toundra") {
        tige(c, groupe, [1.0, 0, 0], [1.0, 2.7, 0], 0.1, 0x6a4a2a, 5);
        tige(c, groupe, [-1.8, 3.0, 0], [1.7, 2.2, 0], 0.07, 0x6a4a2a, 5);
        tige(c, groupe, [-1.7, 2.95, 0], [-1.7, 2.0, 0], 0.015, 0x3a2a1a, 4); c.mesh(c.CYL(0.2, 0.17, 0.3, 8), 0x8a6a42, -1.7, 1.85, 0, groupe);
        for (let i = 0; i < 4; i++) { const a = 0.4 + i * 1.6; c.mesh(c.SPH(0.4, 6, 4), c.choisir([0x6d8a52, 0x7a8c58]), Math.sin(a) * 1.35, 0.15, Math.cos(a) * 1.35, groupe).scale.set(1.2, 0.5, 1.2); }
      } else if (cle === "col") {
        c.mesh(c.CYL(0.07, 0.09, 3.6, 6), 0x7a5a3a, 1.4, 1.8, 0, groupe, true); c.mesh(c.CYL(0.07, 0.09, 2.8, 6), 0x7a5a3a, -1.4, 1.4, 0, groupe, true);
        fanions(c, groupe, [1.4, 3.5, 0], [-1.4, 2.7, 0], 6, 1); fanions(c, groupe, [1.4, 3.5, 0], [0.2, 0.3, -1.5], 5, 3);
      } else if (cle === "lac") {
        for (const s of [-1, 1]) { c.mesh(c.CYL(0.07, 0.09, 2.4, 6), 0x4a3a2a, s * 1.2, 1.2, 0, groupe, true); lanterne(c, groupe, s * 1.2, 2.55, 0, 1.4); }
        c.mesh(c.BOITE(2.4, 0.1, 0.1), 0x4a3a2a, 0, 2.3, 0, groupe);
      }
      c.ob(0, 0, 1.3, 1.5);
    };
  }

  // ---------- les habitants du froid : 2 villageois (4 phrases) + 2 habitants nommés avec un titre (2 phrases chacun) ----------
  Object.assign(GENS, {
    brume: { dit: ["Bienvenue à Port-Brume ! Le fjord garde nos bateaux au calme.", "La brume se lève tôt, mais le soleil finit toujours par gagner.", "Mes maisons sont peintes de toutes les couleurs pour qu'on les voie dans la brume.", "Au bout du quai, les phoques se chauffent sur les rochers."],
      extra: [["Capitaine Brume", "le capitaine du port", ["Mon petit phare éclaire le fjord quand la brume est épaisse.", "Les bateaux rentrent toujours quand ils voient la lumière."]], ["Maja", "la pêcheuse", ["Je pêche des poissons argentés avant le lever du jour.", "Les loutres me volent un poisson de temps en temps, je les laisse faire."]]] },
    melezes: { dit: ["Les mélèzes sont drôles : leurs aiguilles jaunissent puis tombent à l'automne.", "Notre chalet est en rondins, il garde la chaleur même par grand froid.", "Écoute : la neige craque sous les bottes !", "Dans la vallée, les petites créatures se cachent entre les troncs."],
      extra: [["Papi Ulf", "le bûcheron", ["Je ne coupe que les arbres tombés : la forêt est notre amie.", "Le bois de mélèze est solide et dure très longtemps."]], ["Inga", "la cueilleuse de baies", ["Les baies rouges sont sucrées, même sous la neige !", "Je laisse toujours la moitié des baies aux oiseaux."]]] },
    toundra: { dit: ["Ici, les maisons sont rondes et couvertes de mousse : le vent glisse dessus.", "La toundra est un grand tapis de mousse, de lichens et de petites fleurs.", "En été, la toundra est pleine de baies ; en hiver, elle dort sous la neige.", "Si tu vois des traces dans la neige, suis-les : une créature est passée par là."],
      extra: [["Tove", "la bergère", ["Mes vigognes ont une laine très douce et très chaude.", "Elles ne s'éloignent jamais beaucoup du village."]], ["Sven", "le pisteur", ["Chaque trace dans la neige raconte une histoire.", "Les petits tas de pierres montrent le bon chemin."]]] },
    col: { dit: ["Les fanions de couleur disent aux voyageurs : « Bienvenue au col ! »", "Le vent du col est fort, tiens bien ton bonnet !", "D'ici, on voit la vallée des mélèzes d'un côté et la toundra de l'autre.", "Nos maisons de pierre gardent bien la chaleur, même sous la neige."],
      extra: [["Ylva", "la couturière de fanions", ["Je couds un fanion pour chaque voyageur qui passe.", "Le rouge, c'est la joie ; le bleu, c'est le ciel !"]], ["Odd", "le guide du col", ["Reste sur le chemin : la vue est plus belle d'en haut.", "Si le vent se lève, abrite-toi derrière un petit tas de pierres."]]] },
    lac: { dit: ["Le soir, nos lanternes se reflètent sur la glace du lac.", "La glace est épaisse : on peut marcher dessus sans danger.", "La nuit, des rubans de lumière verte dansent dans le ciel.", "Écoute le lac : la glace chante quand il fait très froid."],
      extra: [["Freya", "la pêcheuse sur glace", ["Je fais un petit trou dans la glace et j'attends, très patiemment.", "Les poissons du lac sont argentés comme la lune."]], ["Knut", "l'allumeur de lanternes", ["Chaque soir, j'allume les lanternes du village une par une.", "Leur lumière douce guide les voyageurs jusqu'ici."]]] },
    refuge: { dit: ["Bienvenue au Refuge ! Ici, on se réchauffe avant l'ascension.", "Là-haut, c'est le sommet des aurores : la plus belle vue du monde.", "Le Tournoi se joue ici, au pied de la grande montagne.", "Une soupe chaude et une couverture : voilà ce qu'il faut après la neige !"],
      extra: [["Mari", "la gardienne du refuge", ["Tout le monde est le bienvenu au refuge, même les plus petits.", "J'allume le poêle dès que la neige tombe."]], ["Rune", "le guide de montagne", ["Monte doucement, un pas après l'autre, et tu arriveras en haut.", "Au sommet, le ciel est si proche qu'on croit le toucher."]]] },
  });
  const PUITS3 = (c, cle) => puitsBoreal(c, cle);

  // ---------- le style d'un village ----------
  function style(vil, index, c) {
    const cle = cleDe(vil);
    if (!cle) return null;
    c.V.nomAffiche = EST3[cle] ? TITRES3[cle] : TITRES[cle];
    const SOLS = { port: 0xe8d9a8, pilotis: 0xb09468, lianes: 0x6da85a, sables: 0x4a4650, mouettes: 0xdfe3d0, cratere: 0x6a625c,
      brume: 0xc9d2d8, melezes: 0xdfe8ec, toundra: 0xc8cbb4, col: 0xcdd6de, lac: 0xd6e6ee, refuge: 0xd2dbe4 };
    const S = { sol: SOLS[cle], cle, sansLigue: true, sansDefi: cle === "port" || cle === "brume" };
    S.murs = MAISONS[cle](c);
    S.defi = (g, AR) => DEFIS[cle](c, AR)(g);
    S.puits = puits(c, cle);
    S.habitants = (ctx) => habitants(c, cle, ctx);
    return S;
  }

  window.VILLAGES_MONDES = { cfg, style, STYLES, STYLES3, DEF };
})();
