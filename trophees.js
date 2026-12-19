// trophees.js : la salle des trophées (Codeur 204). Une grille de cartes avec TOUS les trophées de regles.js : gagnés en couleur, pas encore gagnés grisés mais lisibles
// (la phrase dit quoi faire). Filtres par famille. Tri (Codeur 207) : « Gagnés d'abord » par défaut, bouton pour revenir à l'ordre par famille. Compteur « n sur total » comme dans le générique.
// Rien n'est sauvegardé ici : on lit seulement partie.trophees (tableau d'identifiants) et TROPHEES (regles.js). Aucune date : le jeu ne la garde pas.
// INTERFACE : ouvrirTrophees() ; trophees_liste() -> [{id, nom, texte, famille, gagne}] et trophees_compte() -> {n, total} (pour les tests).
// Clavier : flèches (gauche/droite : suivant/précédent, haut/bas : la carte au-dessus ou en dessous), Entrée = lire la carte à voix haute (si la voix est permise), Échap = fermer.
// Manette : la croix, A et B passent par manette.js (la fenêtre est plein écran et ses boutons sont de vrais <button>).
"use strict";
(function () {
  // famille de chaque trophée (identifiant -> famille). Un identifiant absent de la table tombe dans « Autres ».
  var FAMILLES = [
    ["creatures", "Créatures", "🐾", "premiere-capture capturees-10 capturees-50 especes-20 premiere-evolution premiere-rare premiere-rare2 toutes-rares2 premier-bebe premier-surnom premier-accessoire meilleure-amie calins-50 equipe-complete niveau-30 carnet-iles-moitie carnet-iles-complet carnet-cimes-moitie carnet-cimes-complet"],
    ["aventure", "Aventure", "🧭", "combats-10 combats-100 zones-toutes insigne-1 insignes-9 tour-10 tour-50 gardiens-nature pieces-1000"],
    ["nature", "Nature", "🌿", "naturaliste panneaux-nature bon-flair herbier-complet photographe-talent petit-planteur petit-jardinier pro-compost-tri petit-fermier ami-pollinisateurs explorateur-sol explorateur-mare chaine-mare petit-pisteur mouleur-empreintes collection-cailloux detective-bourgeons coin-herbes graines-voyageuses oreille-nature petit-temoin-metamorphoses petit-explorateur-plage comptage-oiseaux mesureur-arbres"],
    ["experiences", "Expériences", "🔬", "pluviometre ricochets theatre-ombres quatre-noeuds maitre-du-temps bonne-balance attire-ou-pas point-appui eau-en-voyage allo-ficelle ballon-attire corde-poulie plan-incline engrenages ludion cristaux reflet-periscope courant-en-boucle nord-trouve petit-tisserand jardin-sous-verre couleurs-cachees petit-volcan empreintes-doigts plante-lumiere petit-orchestre flotte-coule cerf-volant mesure-vent"],
    ["ciel", "Ciel et météo", "⛅", "arc-en-ciel calendrier-lune petit-meteorologue ami-de-la-nuit petit-astronome tete-dans-les-nuages heure-au-soleil"],
    ["village", "Village", "🏡", "atelier-reparation ponts-ruisseau lectures-village ami-energie chene-saisons"]
  ];
  var AUTRES = ["autres", "Autres", "⭐"];
  var DE = {};
  FAMILLES.forEach(function (f) { f[3].split(" ").forEach(function (id) { DE[id] = f; }); });

  var fond = null, cleTouche = null, etatAvant = null, filtre = "tous", estAlbum = false, gagnesDabord = true;   // tri (Codeur 207) : gagnés en premier, chaque groupe garde l'ordre par famille

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }   // Codeur 432 : l'apostrophe aussi (les attributs sont entre apostrophes : « l'étage » coupait l'aria-label)
  function gagnes() {   // identifiants gagnés : anciennes sauvegardes (null, [], 'x', identifiants inconnus) sans erreur
    var l = [];
    try { if (partie && Array.isArray(partie.trophees)) l = partie.trophees; } catch (e) { /* rien */ }
    return l;
  }
  function liste() {
    var g = gagnes(), l = [];
    try {
      TROPHEES.forEach(function (t) {
        if (typeof trophee_visible === "function" && !trophee_visible(t, partie)) return;   // Codeur 412 : trophées des mondes 2 et 3 cachés au monde 1 d'un joueur normal
        var f = DE[t.id] || AUTRES;
        l.push({ id: t.id, nom: String(t.nom || t.id), texte: String(t.texte || ""), famille: f[0], icone: f[2], gagne: g.indexOf(t.id) >= 0 });
      });
    } catch (e) { /* rien */ }
    return l;
  }
  function compte(l) { l = l || liste(); return { n: l.filter(function (t) { return t.gagne; }).length, total: l.length }; }
  function nomsFamilles() { return FAMILLES.map(function (f) { return [f[0], f[1], f[2]]; }).concat([[AUTRES[0], AUTRES[1], AUTRES[2]]]); }

  function css() {
    if (document.getElementById("tro_css")) return;
    var s = document.createElement("style"); s.id = "tro_css";
    s.textContent =
      "#tro_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(10,20,10,.84);font-family:system-ui,-apple-system,'Segoe UI',sans-serif;font-size:16px}" +
      "#tro_livre{background:#fbf3dc;color:#3a2c14;border-radius:16px;border:6px solid #8a5a2b;width:100%;max-width:980px;height:100%;max-height:760px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
      "#tro_livre.z1{font-size:19px}#tro_livre.z2{font-size:22px}" +
      ".tro_haut{display:flex;align-items:center;gap:10px;padding:10px 14px 6px;flex:none}" +
      ".tro_haut h2{margin:0;font-size:1.25em;flex:none}.tro_compte{flex:1;font-weight:800;color:#6b4a14;font-size:1em;text-align:left}" +
      ".tro_b{font:inherit;font-weight:700;font-size:.85em;border:2px solid transparent;border-radius:12px;padding:6px 14px;min-height:44px;min-width:44px;cursor:pointer;background:#e2b23a;color:#3a2c00;touch-action:manipulation}" +
      ".tro_b:focus-visible,.tro_c:focus-visible{outline:4px solid #2f7a2b;outline-offset:2px}.tro_b.tro_g{background:#6d7a6b;color:#fff}" +
      ".tro_filtres{display:flex;flex-wrap:wrap;gap:6px;padding:4px 14px 8px;flex:none}" +
      ".tro_f{flex:none;background:#fff8e6;color:#3a2c14;border-color:#c9a14a}.tro_f.on{background:#3f8f3a;color:#fff;border-color:#2f6f2b}" +
      ".tro_grille{flex:1;min-height:0;overflow-y:auto;padding:4px 14px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px;align-content:start;grid-auto-rows:min-content}" +
      ".tro_c{font:inherit;text-align:left;display:block;height:auto;padding:10px 12px;min-height:44px;border-radius:14px;border:3px solid #d9b45a;background:#fff3c4;color:#3a2c14;cursor:pointer;box-sizing:border-box}" +
      ".tro_c .in{display:flex;gap:10px;align-items:flex-start}.tro_c .ic{font-size:1.9em;line-height:1;flex:none;width:1.3em;text-align:center}" +
      ".tro_c b{display:block;font-size:1em;line-height:1.2}.tro_c .tx{display:block;font-size:.82em;line-height:1.3;margin-top:3px;overflow-wrap:anywhere}" +
      ".tro_c .et{display:inline-block;margin-top:5px;font-size:.75em;font-weight:800;border-radius:10px;padding:1px 9px;background:#3f8f3a;color:#fff}" +
      ".tro_c.pas{background:#ece7d8;border-color:#cfc7b0;border-style:dashed;color:#5a5240}.tro_c.pas .ic{filter:grayscale(1);opacity:.5}.tro_c.pas .et{background:#8a8470}" +
      ".tro_vide{grid-column:1/-1;text-align:center;opacity:.75;padding:20px}" +
      "@media (max-width:640px),(max-height:450px){.tro_filtres{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}}" +
      "@media (max-height:450px){#tro_livre.z1,#tro_livre.z2{font-size:17px}#tro_fond{padding:4px}#tro_livre{border-width:4px}.tro_haut{padding:6px 10px 2px}.tro_filtres{padding:2px 10px 6px}.tro_grille{padding:2px 10px 10px}}" +
      "@media (max-width:420px){.tro_haut{flex-wrap:wrap}.tro_compte{flex:1 1 100%;order:3}.tro_haut h2{flex:1}.tro_grille{grid-template-columns:1fr}}" +
      "@media (prefers-reduced-motion:reduce){.tro_grille{scroll-behavior:auto}}";
    document.head.appendChild(s);
  }

  function taille() { var h = document.documentElement.classList; return h.contains("ts-2") ? "z2" : h.contains("ts-1") ? "z1" : ""; }

  function fermer() {
    if (!fond) return;
    window.removeEventListener("keydown", cleTouche, true);
    fond.remove(); fond = null; cleTouche = null;
    try { etat = etatAvant; } catch (e) { /* rien */ }
  }

  function dessiner(garder) {
    if (!fond) return;
    var l = liste(), c = compte(l), fam = nomsFamilles();
    var vus = l.filter(function (t) { return filtre === "tous" || t.famille === filtre; });
    var n2 = vus.filter(function (t) { return t.gagne; }).length;
    if (gagnesDabord) vus = vus.map(function (t, i) { return [t, i]; }).sort(function (a, b) { return (b[0].gagne - a[0].gagne) || (a[1] - b[1]); }).map(function (x) { return x[0]; });
    var nomFam = ""; fam.forEach(function (f) { if (f[0] === filtre) nomFam = f[1]; });
    var livre = fond.firstChild;
    livre.className = taille();
    livre.id = "tro_livre";
    var h = "<div class='tro_haut'><h2>Trophées</h2><div class='tro_compte' id='tro_compte' aria-live='polite'>" + c.n + " sur " + c.total + (filtre !== "tous" ? " <span style='font-weight:600;opacity:.8'>(" + esc(nomFam) + " : " + n2 + " sur " + vus.length + ")</span>" : "") +
      "</div><button type='button' class='tro_b' id='tro_tri' aria-pressed='" + gagnesDabord + "'>" + (gagnesDabord ? "Gagnés d'abord" : "Par famille") + "</button><button type='button' class='tro_b tro_g' id='tro_fermer'>Fermer</button></div>";
    h += "<div class='tro_filtres' role='group' aria-label='Familles de trophées'>";
    var tous = [["tous", "Tous", ""]].concat(fam.filter(function (f) { return l.some(function (t) { return t.famille === f[0]; }); }));
    tous.forEach(function (f) {
      h += "<button type='button' class='tro_b tro_f" + (filtre === f[0] ? " on" : "") + "' data-f='" + f[0] + "' aria-pressed='" + (filtre === f[0]) + "'>" + (f[2] ? f[2] + " " : "") + esc(f[1]) + "</button>";
    });
    h += "</div><div class='tro_grille' id='tro_grille' role='list'>";
    if (!vus.length) h += "<div class='tro_vide'>Aucun trophée ici pour l'instant.</div>";
    vus.forEach(function (t) {
      h += "<button type='button' class='tro_c " + (t.gagne ? "oui" : "pas") + "' role='listitem' data-i='" + esc(t.id) + "' aria-label='" + esc(t.nom + (t.gagne ? ", gagné. " : ", pas encore gagné. ") + t.texte) + "'>" +
        "<span class='in'><span class='ic' aria-hidden='true'>" + (t.gagne ? t.icone : "🔒") + "</span><span><b>" + esc(t.nom) + "</b><span class='tx'>" + esc(t.texte) + "</span>" +
        "<span class='et'>" + (t.gagne ? "Gagné !" : "Pas encore") + "</span></span></span></button>";
    });
    h += "</div>";
    livre.innerHTML = h;
    var fx = livre.querySelector("#tro_fermer"); fx.addEventListener("click", fermer);
    livre.querySelector("#tro_tri").addEventListener("click", function () { gagnesDabord = !gagnesDabord; dessiner(); var b = fond && fond.querySelector("#tro_tri"); if (b) b.focus({ preventScroll: true }); });
    var bs = livre.querySelectorAll(".tro_f");
    for (var i = 0; i < bs.length; i++) bs[i].addEventListener("click", function () { filtre = this.getAttribute("data-f"); dessiner(filtre); });
    var cs = livre.querySelectorAll(".tro_c");
    for (var j = 0; j < cs.length; j++) cs[j].addEventListener("click", function () {
      var id = this.getAttribute("data-i"), t = l.filter(function (x) { return x.id === id; })[0];
      try { if (t && typeof VOIX !== "undefined") VOIX.lire(t.nom + ". " + t.texte + (t.gagne ? " Tu l'as gagné !" : " Pas encore gagné."), { force: true }); } catch (e) { /* rien */ }
    });
    if (garder) { var b = livre.querySelector(".tro_f[data-f='" + garder + "']"); if (b) b.focus({ preventScroll: true }); try { b.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { /* rien */ } }
  }

  function candidats() { return [].slice.call(fond.querySelectorAll("button")).filter(function (b) { var r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1; }); }
  function bouger(dir) {
    var c = candidats(), f = document.activeElement, i = c.indexOf(f);
    if (i < 0) { if (c.length) { var p = fond.querySelector(".tro_f.on") || c[0]; p.focus(); } return; }
    var m = null;
    if (dir === "gauche" || dir === "droite") m = c[i + (dir === "droite" ? 1 : -1)];
    else {
      var r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, sc = 1e9, sens = dir === "bas" ? 1 : -1;
      c.forEach(function (b) {
        if (b === f) return;
        var q = b.getBoundingClientRect(), by = q.top + q.height / 2, bx = q.left + q.width / 2, dy = (by - cy) * sens;
        if (dy < Math.min(r.height, q.height) * 0.5) return;
        var s = dy + Math.abs(bx - cx) * 2.5;
        if (s < sc) { sc = s; m = b; }
      });
    }
    if (m) { m.focus({ preventScroll: true }); try { m.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" }); } catch (e) { /* rien */ } }
  }

  window.ouvrirTrophees = function () {
    css();
    if (fond) fermer();
    try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; }
    try { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; } catch (e) { /* rien */ }
    filtre = "tous";
    fond = document.createElement("div"); fond.id = "tro_fond";
    fond.appendChild(document.createElement("div"));
    fond.setAttribute("role", "dialog"); fond.setAttribute("aria-label", "Salle des trophées");
    document.body.appendChild(fond);
    cleTouche = function (e) {
      var k = e.key;
      if (k === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); }
      else if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
        e.preventDefault(); e.stopPropagation();
        bouger({ ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "haut", ArrowDown: "bas" }[k]);
      } else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    dessiner();
    var f = fond.querySelector(".tro_f.on"); if (f) f.focus({ preventScroll: true });
  };
  window.trophees_liste = liste;
  window.trophees_compte = compte;
  window.troph_etat = function () { return { ouvert: !!fond, filtre: filtre, estAlbum: estAlbum, gagnesDabord: gagnesDabord }; };
})();
