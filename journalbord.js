// journalbord.js : « Journal de bord » automatique de la partie (distinct du « journal du village » d'activites.js).
// Le jeu note tout seul les « premières fois » et les grands moments, avec le jour, l'heure du jeu et le lieu.
// Ce fichier ne touche à rien d'autre : il REGARDE l'état de la partie une fois par seconde et note ce qui est nouveau.
//
// INTERFACE
//   ouvrirJournalDeBord()   carnet à pages (Précédent / Suivant, 5 entrées par page, la plus ancienne d'abord), photo de profil en couverture.
//   journalDeBord()         -> tableau des entrées (copie) pour les tests.
//   noterJournalDeBord()    force une vérification tout de suite (pour les tests).
// DONNÉES : partie.carnetBord = { v:1, faits:{clé:true}, ins:nb d'insignes déjà notés, cap:nb d'espèces déjà notées,
//   e:[{k, j (jour du jeu, 0 = premier), h (heure), z (lieu), n, n2, t:"avant"...}] }  au plus 120 entrées.
// Anciennes sauvegardes : une seule entrée « Avant ce journal… » (insignes, espèces capturées, espèces vues) ; rien d'inventé.
"use strict";
(function () {
  var MAX = 120, PAR_PAGE = 5;
  var fond = null, etatAvant = null, cleTouche = null, page = 0;
  var evoVue = null;   // dernière évolution vue (noms avant / après)
  var avant = {};   // état précédent de l'équipe (pour retrouver le nom d'une évolution)

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tailleTexte() { var h = document.documentElement.classList; return h.contains("ts-2") ? 1.4 : h.contains("ts-1") ? 1.2 : 1; }
  function nbObs(p) { var n = 0, o = p.observations || {}; for (var k in o) if (Array.isArray(o[k])) n += o[k].length; return n; }
  function nbVues(p) { try { return Object.keys(p.vues || {}).length; } catch (e) { return 0; } }
  function stats(p) { return p.stats || {}; }
  function habFaits(p) { var m = p.missions || {}; return Object.keys(m).filter(function (k) { return k.indexOf("hab-") === 0 && m[k] === "fait"; }).length; }
  function toutes(p) { return (p.equipe || []).concat(p.enclos || []); }
  function elementsDe(n) { try { var f = FICHE[n]; return f ? (f.elements || [f.element]) : []; } catch (e) { return []; } }
  function rare2(n) { try { return !!CREATURES.some(function (c) { return c.nom === n && c.rare2; }); } catch (e) { return false; } }
  function albumNb() { try { return typeof albumPhotos === "function" ? albumPhotos().length : 0; } catch (e) { return 0; } }

  // les « premières fois » qui ne dépendent pas d'un nom (clé -> test)
  var TESTS = [
    ["capture", function (p) { return stats(p).capturees >= 1; }],
    ["evolution", function (p) { return stats(p).evolutions >= 1; }],
    ["couleur", function (p) { return stats(p).raresTrouvees >= 1 || toutes(p).some(function (c) { return c.rare; }); }],
    ["bebe", function (p) { return stats(p).bebes >= 1; }],
    ["surnom", function (p) { return stats(p).surnoms >= 1 || toutes(p).some(function (c) { return c.surnom; }); }],
    ["accessoire", function (p) { return stats(p).accessoires >= 1 || toutes(p).some(function (c) { return c.accessoire; }); }],
    ["combat", function (p) { return stats(p).combatsGagnes >= 1; }],
    ["observation", function (p) { return nbObs(p) >= 1; }],
    ["herbier", function (p) { return typeof herbierNb === "function" && herbierNb(p) >= 1; }],
    ["panneau", function (p) { return Array.isArray(p.panneauxLus) && p.panneauxLus.length >= 1; }],
    ["photo", function (p) { return albumNb() >= 1; }],
    ["photo5", function (p) { return !!(p.concoursPhoto && p.concoursPhoto.cinq >= 1); }],
    ["defi", function (p) { return !!(p.defiSerie && p.defiSerie.total >= 1); }],
    ["mission", function (p) { return (p.missionsFaites || 0) >= 1; }],
    ["habitant", function (p) { return habFaits(p) >= 1; }],
    ["equipe6", function (p) { return (p.equipe || []).length >= 6; }],
    ["niveau30", function (p) { return toutes(p).some(function (c) { return c.niv >= 30; }); }],
    ["vues50", function (p) { return nbVues(p) >= 50; }],
    ["vues100", function (p) { return nbVues(p) >= 100; }],
    ["ligue", function (p) { return !!(p.histoire && p.histoire.ligue && p.histoire.ligue.gagnee); }],
    ["gardiens", function (p) { return !!(p.gardiens && p.gardiens.fini); }]
  ];

  function lieu() {   // « village|zone » (noms de monde.js et villages.js), vide si inconnu
    try {
      var p = joueur.position, v = typeof dansUnVillage === "function" ? dansUnVillage(p.x, p.z) : null, z = monde.zoneA(p.x, p.z) || "";
      return (v ? v.nom : "") + "|" + z;
    } catch (e) { return ""; }
  }
  function maintenant(k, extra) {
    var e = { k: k, j: 0, h: 10, z: lieu() };
    try { if (typeof ambiance !== "undefined" && ambiance) { e.j = Math.max(0, Math.floor(ambiance.jour || 0)); e.h = +(+ambiance.heure || 0).toFixed(2); } } catch (x) { /* rien */ }
    if (extra) for (var c in extra) e[c] = extra[c];
    return e;
  }
  function ajouter(cb, e) {
    if (cb.e.length >= MAX) return;
    cb.e.push(e);
  }

  function verifier() {
    var p;
    try { p = partie; } catch (e) { return; }
    if (!p || !Array.isArray(p.equipe)) return;
    try { if (typeof pret !== "undefined" && !pret) return; if (etat === "chargement" || etat === "depart") return; } catch (e) { return; }
    var st = stats(p), cb = p.carnetBord, ins = Array.isArray(p.insignes) ? p.insignes : [], esp = Array.isArray(st.especesCapturees) ? st.especesCapturees : [];
    if (!cb || typeof cb !== "object" || !Array.isArray(cb.e)) {
      // première fois que ce journal voit la partie : on note seulement ce qu'on peut deviner, sans rien inventer
      cb = p.carnetBord = { v: 1, faits: {}, ins: ins.length, cap: esp.length, e: [] };
      var sait = false;
      TESTS.forEach(function (t) { var ok = false; try { ok = !!t[1](p); } catch (e) { /* rien */ } if (ok) { cb.faits[t[0]] = true; sait = true; } });
      esp.forEach(function (n) { elementsDe(n).forEach(function (el) { cb.faits["el-" + el] = true; }); if (rare2(n)) cb.faits.rare2 = true; sait = true; });
      if (ins.length || esp.length) sait = true;
      if (sait) {
        var a = maintenant("avant", { t: "avant", ni: ins.length, nc: esp.length, nv: nbVues(p) });
        a.z = ""; a.j = -1;
        cb.e.push(a);
      }
      avant = {}; toutes(p).forEach(function (c, i) { avant[i] = c.nom; });
      return;
    }
    if (!cb.faits || typeof cb.faits !== "object") cb.faits = {};
    var une = function (k, extra) { if (cb.faits[k]) return; cb.faits[k] = true; ajouter(cb, maintenant(k, extra)); };
    // espèces capturées : première capture, premier élément, première rare
    while (cb.cap < esp.length) {
      var nom = esp[cb.cap]; cb.cap++;
      une("capture", { n: nom });
      elementsDe(nom).forEach(function (el) { une("el-" + el, { n: nom, n2: el }); });
      if (rare2(nom)) une("rare2", { n: nom });
    }
    if (cb.cap > esp.length) cb.cap = esp.length;
    // insignes (chacun une fois)
    while (cb.ins < ins.length) { ajouter(cb, maintenant("insigne", { n: ins[cb.ins] })); cb.ins++; }
    if (cb.ins > ins.length) cb.ins = ins.length;
    // évolution : on retrouve le nom si une créature de l'équipe a changé
    var evo = null, eq = toutes(p);
    eq.forEach(function (c, i) { if (avant[i] && avant[i] !== c.nom && FICHE[c.nom]) evo = { n: avant[i], n2: c.nom }; });
    if (evo) evoVue = evo;   // le nom change AVANT que le compteur « evolutions » monte (animation) : on garde les deux noms en attendant
    avant = {}; eq.forEach(function (c, i) { avant[i] = c.nom; });
    TESTS.forEach(function (t) {
      if (cb.faits[t[0]]) return;
      var ok = false; try { ok = !!t[1](p); } catch (e) { /* rien */ }
      if (ok) { une(t[0], t[0] === "evolution" ? (evo || evoVue) : t[0] === "herbier" ? { n: (herbierPremier(p) || {}).nom || "" } : null); if (t[0] === "evolution") evoVue = null; }
    });
  }
  function noterSur() { try { verifier(); } catch (e) { /* le journal ne doit jamais gêner le jeu */ } }
  setInterval(noterSur, 1000);
  window.noterJournalDeBord = noterSur;
  window.journalDeBord = function () { try { return partie.carnetBord ? partie.carnetBord.e.slice() : []; } catch (e) { return []; } };

  // ---------- les phrases ----------
  var ZONE_DANS = { "pré": "dans le pré", "forêt": "dans la forêt", "étang et rivière": "près de l'étang et de la rivière", "plage": "sur la plage",
    "rochers et montagne": "dans les rochers et la montagne", "dunes": "dans les dunes", "champs de terre": "dans les champs de terre", "neige": "dans la neige",
    "terre volcanique": "sur la terre volcanique", "hauts plateaux": "sur les hauts plateaux", "falaises du vent": "sur les falaises du vent", "vieille mine": "dans la vieille mine" };
  function maj(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function dans(z) {   // « village du pré|pré » -> « au village du pré » ou « dans le pré »
    if (!z) return "";
    var l = z.split("|");
    if (l[0]) return " " + tr("au {x}", { x: l[0] });   // Codeur 375 : tr() (langue.js) ; en français rien ne change
    return l[1] && ZONE_DANS[l[1]] ? " " + tr(ZONE_DANS[l[1]]) : "";
  }
  function lieuCourt(z) { var l = (z || "").split("|"); return maj(tr(l[0] || l[1] || "")); }
  function pl(n, un, plu) { return n + " " + tr(n > 1 ? plu : un); }
  var MODELE = {
    capture: ["🧺", function (e) { return tr("Tu as capturé ta première créature") + (e.n ? " : " + e.n : "") + "."; }],
    insigne: ["🏅", function (e) { return tr("Tu as gagné la médaille {x}.", { x: e.n || "" }); }],
    evolution: ["🌱", function (e) { return e.n2 ? tr("{x} a évolué en {y} pour la première fois !", { x: e.n, y: e.n2 }) : tr("Une de tes créatures a évolué pour la première fois !"); }],
    rare2: ["⭐", function (e) { return tr("Tu as attrapé ta première créature rare : ") + (e.n || "") + "."; }],
    couleur: ["🎨", function () { return tr("Tu as trouvé une créature d'une couleur rare."); }],
    bebe: ["🥚", function () { return tr("Un bébé est né à l'enclos."); }],
    surnom: ["💬", function () { return tr("Tu as donné un surnom à une créature."); }],
    accessoire: ["🎀", function () { return tr("Tu as mis un accessoire à une créature."); }],
    combat: ["⚔️", function () { return tr("Tu as gagné ton premier combat."); }],
    observation: ["🔍", function () { return tr("Tu as lu ta première note d'observation dans le carnet."); }],
    herbier: ["🌿", function (e) { return tr("Tu as ajouté ta première plante à ton herbier") + (e.n ? " : " + e.n : "") + "."; }],
    panneau: ["🪧", function () { return tr("Tu as lu ton premier panneau nature."); }],
    photo: ["📷", function () { return tr("Tu as pris ta première photo."); }],
    photo5: ["🌟", function () { return tr("Une de tes photos a reçu 5 étoiles au concours photo !"); }],
    defi: ["📅", function () { return tr("Tu as relevé ton premier défi du jour."); }],
    mission: ["📜", function () { return tr("Tu as réussi ta première mission."); }],
    habitant: ["🏡", function () { return tr("Tu as aidé un habitant pour la première fois."); }],
    equipe6: ["👥", function () { return tr("Ton équipe a eu ses six créatures."); }],
    niveau30: ["💪", function () { return tr("Une de tes créatures a atteint le niveau 30."); }],
    vues50: ["📖", function () { return tr("Tu as vu 50 créatures différentes."); }],
    vues100: ["📚", function () { return tr("Tu as vu 100 créatures différentes."); }],
    ligue: ["🏆", function () { return tr("Tu as gagné le grand tournoi ! Bravo !"); }],
    gardiens: ["🌿", function () { return tr("Tu protèges la nature ! Tu as fêté avec les Gardiens de la nature."); }]
  };
  function phrase(e) {
    var ph, ic, lieuTxt = dans(e.z);
    if (e.t === "avant" || e.k === "avant") {
      var morceaux = [];
      if (e.ni) morceaux.push(pl(e.ni, "médaille", "médailles"));
      if (e.nc) morceaux.push(pl(e.nc, "espèce capturée", "espèces capturées"));
      if (e.nv) morceaux.push(pl(e.nv, "créature vue", "créatures vues"));
      return { ic: "🗺️", tx: tr("Avant ce journal, ton aventure avait déjà commencé") + (morceaux.length ? " : " + morceaux.join(", ") : "") + ". " + tr("Les prochaines premières fois seront notées ici."), sous: "" };
    }
    if (e.k.indexOf("el-") === 0) { ic = "🍃"; ph = tr("Tu as capturé ta première créature de type {x}", { x: e.n2 }) + (e.n ? " : " + e.n : "") + "."; }
    else if (MODELE[e.k]) { ic = MODELE[e.k][0]; ph = MODELE[e.k][1](e); }
    else return null;
    if (e.k === "capture" || e.k.indexOf("el-") === 0 || e.k === "rare2") ph = ph.replace(/\.$/, "") + (lieuTxt ? "," + lieuTxt : "") + ".";
    return { ic: ic, tx: ph, sous: tr("Jour {n#}", { n: (e.j || 0) + 1 }) + ", " + heureTexte(e.h) + (lieuCourt(e.z) ? " · " + lieuCourt(e.z) : "") };
  }
  function heureTexte(h) { var hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return tr("{h#}h{m#}", { h: (hh < 10 ? "0" : "") + hh, m: (mm < 10 ? "0" : "") + mm }); }

  // ---------- la fenêtre ----------
  function css() {
    if (document.getElementById("jb_css")) return;
    var s = document.createElement("style"); s.id = "jb_css";
    s.textContent =
      "#jb_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,20,10,.82);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      "#jb_livre{background:#fbf3dc;color:#3a2c14;border-radius:16px;border:6px solid #8a5a2b;padding:16px;width:100%;max-width:560px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
      "#jb_livre h2{margin:0 0 8px;text-align:center}.jb_couv{text-align:center}.jb_couv img{width:120px;height:auto;border-radius:14px;border:4px solid #e2b23a;display:block;margin:8px auto}" +
      ".jb_e{display:flex;gap:10px;align-items:flex-start;border-bottom:1px dashed #c9b27a;padding:8px 0}.jb_ic{font-size:1.8em;line-height:1.1;flex:none;width:1.4em;text-align:center}" +
      ".jb_s{font-size:.8em;opacity:.7;margin-top:2px}.jb_pg{text-align:center;opacity:.7;font-size:.9em;margin:8px 0 2px}" +
      ".jb_nav{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.jb_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 16px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
      ".jb_b[disabled]{opacity:.4;cursor:default}.jb_b.jb_g{background:#6d7a6b;color:#fff}.jb_b:focus{outline:3px solid #2f7a2b}" +
      "@media (max-width:560px){#jb_livre{padding:12px}}";
    document.head.appendChild(s);
  }
  function fermer() {
    if (!fond) return;
    window.removeEventListener("keydown", cleTouche, true);
    fond.remove(); fond = null; cleTouche = null;
    try { etat = etatAvant; } catch (e) { /* rien */ }
  }
  window.ouvrirJournalDeBord = function () {
    noterSur(); css();
    if (fond) fermer();
    try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; }
    try { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; } catch (e) { /* rien */ }
    fond = document.createElement("div"); fond.id = "jb_fond"; document.body.appendChild(fond);
    page = 0;
    var liste = window.journalDeBord().map(phrase).filter(Boolean);
    var pages = 1 + Math.max(0, Math.ceil(liste.length / PAR_PAGE));   // la couverture + les pages d'entrées
    cleTouche = function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); }
      else if (e.key === "ArrowRight" && page < pages - 1) { e.preventDefault(); e.stopPropagation(); page++; dessiner(); }
      else if (e.key === "ArrowLeft" && page > 0) { e.preventDefault(); e.stopPropagation(); page--; dessiner(); }
      else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    function bouton(parent, txt, f, cl, off) { var b = document.createElement("button"); b.type = "button"; b.className = "jb_b " + (cl || ""); b.textContent = txt; if (off) b.disabled = true; else b.addEventListener("click", f); parent.appendChild(b); return b; }
    function dessiner() {
      var l = document.createElement("div"); l.id = "jb_livre"; fond.innerHTML = ""; fond.appendChild(l);
      var h = "<h2>Journal de bord</h2>";
      if (page === 0) {
        var photo = null; try { photo = typeof photoProfil === "function" ? photoProfil() : null; } catch (e) { /* rien */ }
        h += "<div class='jb_couv'>" + (photo ? "<img alt='Ma photo de profil' src='" + photo + "'>" : "") +
          "<p>Voici ton carnet de souvenirs. Il note tout seul tes premières fois et tes grands moments.</p>" +
          "<p><b>" + (liste.length ? pl(liste.length, "souvenir", "souvenirs") : "Aucun souvenir pour l'instant") + "</b>" + (liste.length ? "" : ". Pars à l'aventure !") + "</p></div>";
        l.innerHTML = h;
      } else {
        h += "<div>";
        liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE).forEach(function (x) {
          h += "<div class='jb_e'><div class='jb_ic' aria-hidden='true'>" + x.ic + "</div><div><div>" + esc(x.tx) + "</div>" + (x.sous ? "<div class='jb_s'>" + esc(x.sous) + "</div>" : "") + "</div></div>";
        });
        l.innerHTML = h + "</div>";
      }
      l.insertAdjacentHTML("beforeend", "<div class='jb_pg'>" + (page === 0 ? "Couverture" : "Page " + page + " sur " + (pages - 1)) + "</div>");
      var nav = document.createElement("div"); nav.className = "jb_nav"; l.appendChild(nav);
      bouton(nav, "Précédent", function () { page--; dessiner(); }, "", page === 0);
      var sui = bouton(nav, "Suivant", function () { page++; dessiner(); }, "", page >= pages - 1);
      if (pages > 2 && page < pages - 1) bouton(nav, "Dernière page", function () { page = pages - 1; dessiner(); }, "jb_g");
      bouton(nav, "Fermer", fermer, "jb_g");
      l.style.fontSize = tailleTexte() * 16 + "px";
      (sui.disabled ? nav.lastChild : sui).focus();
    }
    dessiner();
  };
})();
