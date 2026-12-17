// Écran « Mes créatures » : l'équipe et l'enclos en liste, avec tri, favoris (étoile), recherche par nom, fiche et échange à l'enclos.
// Globale : ouvrirMesCreatures(options) ; options (facultatif) : { enclos: true (on vient de la fenêtre de l'enclos), retour: fonction appelée à la fermeture }.
// Besoin de : partie, FICHE, stats, pastille, humeur, nomAffiche, ACCESSOIRES, sauver, majEquipe, majCompagnon, etat, auEnclos (villages.js), ouvrirCarnet (carnet.js).
// Données ajoutées sur chaque créature (anciennes sauvegardes : créées au besoin) : favori (true), ordre (numéro de capture, donné à la première ouverture).
// Réglages gardés : partie.mesCreatures = { tri, favoris (bool) }.
(function () {
  "use strict";
  var fenetre = null, etatAvant = null, retour = null, depuisEnclos = false;
  var S = { vue: "liste", cible: null, echange: false, recherche: "", message: "" };
  var TRIS = [["niveau", "Niveau"], ["element", "Élément"], ["amitie", "Amitié"], ["nom", "Nom"], ["capture", "Date de capture"]];
  var ORDRE_EL = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace", "Neutre"];

  function norm(t) { return String(t == null ? "" : t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function reg() {
    var r = partie.mesCreatures;
    if (!r || typeof r !== "object") r = partie.mesCreatures = {};
    if (!TRIS.some(function (t) { return t[0] === r.tri; })) r.tri = "niveau";
    r.favoris = r.favoris === true;
    return r;
  }
  function sauve() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } }
  function numeroter() {   // ordre de capture : les créatures sans numéro reçoivent la suite (équipe, puis enclos)
    var p = partie, max = 0, toutes = p.equipe.concat(p.enclos || []);
    toutes.forEach(function (c) { if (typeof c.ordre === "number" && c.ordre > max) max = c.ordre; });
    toutes.forEach(function (c) { if (typeof c.ordre !== "number") c.ordre = ++max; });
  }
  function elements(c) { var f = FICHE[c.nom]; return (f && (f.elements || [f.element])) || ["Neutre"]; }
  function amitie(c) { return typeof c.amitie === "number" ? c.amitie : 70; }
  function coeurs(c) {
    var n = Math.max(0, Math.min(5, Math.round(amitie(c) / 51))), s = "";
    for (var i = 0; i < 5; i++) s += i < n ? "♥" : "♡";
    return '<span class="mc_coeurs" role="img" aria-label="Amitié : ' + n + ' sur 5">' + s + "</span>";
  }
  function nomC(c) { return c.surnom || c.nom; }
  function pvMax(c) { try { return stats(c).pv; } catch (e) { return Math.max(1, c.pv); } }
  function trier(liste, tri) {
    var l = liste.slice(), nom = function (a, b) { return norm(nomC(a)).localeCompare(norm(nomC(b))); };
    l.sort(function (a, b) {
      var d = 0;
      if (tri === "niveau") d = b.niv - a.niv;
      else if (tri === "element") d = ORDRE_EL.indexOf(elements(a)[0]) - ORDRE_EL.indexOf(elements(b)[0]);
      else if (tri === "amitie") d = amitie(b) - amitie(a);
      else if (tri === "capture") d = (a.ordre || 0) - (b.ordre || 0);
      return d || nom(a, b);
    });
    return l;
  }
  function filtrer(liste) {
    var r = reg(), q = norm(S.recherche);
    return liste.filter(function (c) {
      if (r.favoris && !c.favori) return false;
      if (q && norm(nomC(c) + " " + c.nom).indexOf(q) < 0) return false;
      return true;
    });
  }
  function lieu(c) { return partie.equipe.indexOf(c) >= 0 ? "equipe" : partie.enclos.indexOf(c) >= 0 ? "enclos" : null; }
  function aLEnclos() {
    if (depuisEnclos) return true;
    try { return typeof auEnclos === "function" && auEnclos(); } catch (e) { return false; }
  }

  function css() {
    if (document.getElementById("mc_style")) return;
    var s = el("style", { id: "mc_style" });
    s.textContent =
      "#mc_fond{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:10px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f}" +
      "#mc_boite{background:rgba(255,255,255,.97);border-radius:16px;width:min(720px,100%);max-height:100%;display:flex;flex-direction:column;box-shadow:0 8px 30px rgba(0,0,0,.4);overflow:hidden;font-size:16px}" +
      "#mc_haut{padding:12px 14px 8px;border-bottom:1px solid #e3e8e0}#mc_haut h2{margin:0 0 6px;font-size:21px}" +
      "#mc_outils{display:flex;flex-wrap:wrap;gap:8px;align-items:center}" +
      "#mc_outils label{font-weight:600;font-size:14px}" +
      "#mc_outils select,#mc_outils input[type=search]{font:inherit;font-size:15px;padding:8px;border-radius:8px;border:2px solid #ccd;min-width:0;min-height:44px}" +
      "#mc_outils input[type=search]{flex:1 1 150px}" +
      ".mc_b{font:inherit;font-weight:600;border:0;border-radius:10px;padding:10px 14px;min-height:44px;background:#2f7a2b;color:#fff;cursor:pointer}" +
      ".mc_b.gris{background:#6d7a6b}.mc_b.clair{background:#eef2ea;color:#1f2a1f}.mc_b.on{background:#e2b23a;color:#3a2c00}" +
      ".mc_b:disabled{background:#c9d0c6;color:#5d675b;cursor:default}.mc_b:focus-visible,.mc_etoile:focus-visible{outline:3px solid #3f8f3a}" +
      "#mc_corps{overflow-y:auto;overflow-x:hidden;padding:8px 14px 12px;flex:1;min-height:0}" +
      "#mc_corps h3{margin:12px 0 4px;font-size:17px}" +
      ".mc_ligne{display:flex;align-items:center;gap:8px;background:#f4f6f1;border-radius:12px;padding:8px 10px;margin:6px 0}" +
      ".mc_etoile{flex:0 0 44px;width:44px;height:44px;border:0;border-radius:10px;background:#fff;font-size:26px;line-height:1;cursor:pointer;color:#b9b9b0;box-shadow:0 1px 4px rgba(0,0,0,.2)}" +
      ".mc_etoile.on{color:#e2a800}" +
      ".mc_info{flex:1;min-width:0;line-height:1.35;overflow-wrap:anywhere}.mc_info small{opacity:.85}" +
      ".mc_coeurs{color:#d8443a;letter-spacing:1px}" +
      ".mc_tag{display:inline-block;background:#fff3c4;border-radius:8px;padding:1px 7px;font-size:12px;font-weight:600;margin-left:2px}" +
      ".mc_pv{height:6px;background:#ddd;border-radius:3px;overflow:hidden;margin:3px 0 1px;max-width:220px}.mc_pv>div{height:100%;background:#3f8f3a}" +
      ".mc_stats{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 12px;margin:8px 0}" +
      ".mc_att{background:#f4f6f1;border-radius:10px;padding:6px 10px;margin:5px 0;font-size:15px}.mc_att small{display:block;opacity:.85}" +
      ".mc_msg{background:#fff7d8;border-radius:10px;padding:8px 10px;margin:8px 0}" +
      ".mc_note{font-size:14px;opacity:.85;margin:6px 0}" +
      "#mc_pied{padding:8px 14px 12px;border-top:1px solid #e3e8e0;display:flex;gap:8px;flex-wrap:wrap}" +
      "@media (max-width:560px){#mc_boite{font-size:15px}.mc_ligne{flex-wrap:wrap}.mc_ligne .mc_b{flex:1 0 100%}}";
    document.head.appendChild(s);
  }

  function ligneCrea(c, bouton) {
    var f = FICHE[c.nom], max = pvMax(c), pct = Math.max(0, Math.min(100, 100 * c.pv / max));
    var l = el("div", { "class": "mc_ligne" });
    var e = el("button", { type: "button", "class": "mc_etoile" + (c.favori ? " on" : ""), "aria-label": (c.favori ? "Retirer des favoris : " : "Mettre en favori : ") + nomC(c), "aria-pressed": c.favori ? "true" : "false" }, c.favori ? "★" : "☆");
    e.addEventListener("click", function () { basculerFavori(c); dessiner(); });
    var famOk = typeof collectionFamilleComplete === "function" && collectionFamilleComplete(c.nom);   // Codeur 332 : étoile sur les familles complètes
    var txt = "<b>" + esc(nomC(c)) + "</b>" + (famOk ? ' <span title="Famille complète" aria-label="Famille complète">⭐</span>' : "") + " niv. " + c.niv + (c.surnom ? " <small>(" + esc(c.nom) + ")</small>" : "") +
      (c.rare ? ' <span class="mc_tag">couleur rare</span>' : "") + (c.accessoire ? ' <span class="mc_tag">' + esc(nomAcc(c)) + "</span>" : "") +
      "<br>" + pastille(elements(c)) + " " + coeurs(c) +
      '<div class="mc_pv"><div style="width:' + pct + '%"></div></div><small>' + Math.max(0, c.pv) + " / " + max + " PV</small>";
    var i = el("div", { "class": "mc_info" }, txt);
    l.appendChild(e); l.appendChild(i);
    if (bouton) l.appendChild(bouton);
    return l;
  }
  function nomAcc(c) {
    try { var a = ACCESSOIRES.find(function (x) { return x.id === c.accessoire; }); return a ? a.nom : "accessoire"; } catch (e) { return "accessoire"; }
  }
  function basculerFavori(c) { if (c.favori) delete c.favori; else c.favori = true; sauve(); }
  function bouton(texte, f, classe, off) {
    var b = el("button", { type: "button", "class": "mc_b " + (classe || "") }, texte);
    if (off) b.disabled = true;
    b.addEventListener("click", f);
    return b;
  }

  function dessiner() {
    if (!fenetre) return;
    numeroter();
    var boite = fenetre.firstChild; boite.innerHTML = "";
    if (S.vue === "fiche" && S.cible && lieu(S.cible)) dessinerFiche(boite); else { S.vue = "liste"; dessinerListe(boite); }
  }

  function dessinerListe(boite) {
    var r = reg();
    var haut = el("div", { id: "mc_haut" }, "<h2>Mes créatures</h2>");
    var o = el("div", { id: "mc_outils" });
    var lt = el("label", { "for": "mc_tri" }, "Trier par");
    var st = el("select", { id: "mc_tri" }, TRIS.map(function (t) { return '<option value="' + t[0] + '"' + (r.tri === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join(""));
    st.addEventListener("change", function () { r.tri = st.value; sauve(); dessiner(); });
    var rech = el("input", { type: "search", id: "mc_recherche", placeholder: "Chercher un nom", "aria-label": "Chercher par nom", maxlength: "20", autocomplete: "off" });
    rech.value = S.recherche;
    rech.addEventListener("input", function () { S.recherche = rech.value; var pos = rech.selectionStart; rafraichirListe(); });
    var fav = bouton(r.favoris ? "★ Favoris seulement" : "☆ Favoris seulement", function () { r.favoris = !r.favoris; sauve(); dessiner(); }, r.favoris ? "on" : "clair");
    fav.id = "mc_fav"; fav.setAttribute("aria-pressed", r.favoris ? "true" : "false");
    o.appendChild(lt); o.appendChild(st); o.appendChild(rech); o.appendChild(fav);
    haut.appendChild(o); boite.appendChild(haut);
    var corps = el("div", { id: "mc_corps" }); boite.appendChild(corps);
    remplirListe(corps);
    var pied = el("div", { id: "mc_pied" });
    pied.appendChild(bouton(depuisEnclos && retour ? "Retour à l'enclos" : "Fermer", function () { fermer(); }, "gris"));
    boite.appendChild(pied);
  }
  function rafraichirListe() { var c = document.getElementById("mc_corps"); if (c) remplirListe(c); }
  function remplirListe(corps) {
    corps.innerHTML = "";
    var r = reg(), q = S.recherche;
    var groupes = [["Mon équipe", partie.equipe, 6], ["Dans l'enclos", partie.enclos, null]];
    groupes.forEach(function (g) {
      var l = trier(filtrer(g[1]), r.tri);
      corps.appendChild(el("h3", null, g[0] + " (" + l.length + (l.length !== g[1].length ? " sur " + g[1].length : "") + (g[2] ? ", 6 au plus" : "") + ")"));
      if (!l.length) corps.appendChild(el("div", { "class": "mc_note" }, g[1].length ? (q ? "Aucune créature ne porte ce nom." : "Aucune favorite ici.") : (g[2] ? "Personne pour le moment." : "L'enclos est vide.")));
      l.forEach(function (c) {
        corps.appendChild(ligneCrea(c, bouton("Voir la fiche", function () { S.vue = "fiche"; S.cible = c; S.echange = false; S.message = ""; dessiner(); }, "clair")));
      });
    });
  }

  function echanger(a, b) {
    var p = partie, la = lieu(a), lb = lieu(b);
    if (!la || !lb || la === lb) return;
    var listeA = p[la], listeB = p[lb], ia = listeA.indexOf(a), ib = listeB.indexOf(b);
    listeA[ia] = b; listeB[ib] = a;
    S.message = nomC(a) + " et " + nomC(b) + " ont changé de place.";
    S.echange = false;
    sauve();
    try { if (typeof majEquipe === "function") majEquipe(); if (typeof majCompagnon === "function") majCompagnon(); } catch (e) { /* rien */ }
  }

  function dessinerFiche(boite) {
    var c = S.cible, f = FICHE[c.nom], st = null, ou = lieu(c);
    try { st = stats(c); } catch (e) { /* rien */ }
    var haut = el("div", { id: "mc_haut" }, "<h2>" + esc(nomC(c)) + (c.surnom ? " <small>(" + esc(c.nom) + ")</small>" : "") + "</h2>");
    boite.appendChild(haut);
    var corps = el("div", { id: "mc_corps" }); boite.appendChild(corps);
    var fav = bouton(c.favori ? "★ Favori" : "☆ Mettre en favori", function () { basculerFavori(c); dessiner(); }, c.favori ? "on" : "clair");
    fav.id = "mc_fiche_fav"; corps.appendChild(fav);
    if (typeof vue3DBouton === "function") vue3DBouton(corps, c, "mc_b clair", "mc_voir3d");   // Codeur 308 : vue-3d.js
    var h = "<div style='margin-top:8px'>Niveau " + c.niv + " " + pastille(elements(c)) + " &nbsp;" + (ou === "equipe" ? "<span class='mc_tag'>dans l'équipe</span>" : "<span class='mc_tag'>dans l'enclos</span>") +
      (c.rare ? " <span class='mc_tag'>couleur rare</span>" : "") + (c.accessoire ? " <span class='mc_tag'>" + esc(nomAcc(c)) + "</span>" : "") + "</div>";
    if (typeof c.trophees === "number" && c.trophees > 0) h += "<div style='margin-top:6px'>Trophées d'arène : " + Math.floor(c.trophees) + "</div>";
    h += "<div style='margin-top:6px'>Amitié : " + coeurs(c);
    try { if (typeof humeur === "function") h += " &nbsp;(" + humeur(c) + ")"; } catch (e) { /* rien */ }
    h += "</div>";
    if (st) h += '<div class="mc_stats"><span>PV : ' + Math.max(0, c.pv) + " / " + st.pv + "</span><span>Attaque : " + st.attaque + "</span><span>Défense : " + st.defense + "</span><span>Vitesse : " + st.vitesse + "</span></div>";
    corps.appendChild(el("div", null, h));
    (c.attaques || []).forEach(function (a) {
      var nom = typeof a === "string" ? a : a && a.nom, at = typeof ATTAQUES !== "undefined" ? ATTAQUES[nom] : null;
      corps.appendChild(el("div", { "class": "mc_att" }, "<b>" + esc(nom) + "</b>" + (at ? " · " + esc(at.element) + " · puissance " + (at.puissance || "—") + "<small>" + esc(at.texte || "") + "</small>" : "")));
    });
    if (S.message) corps.appendChild(el("div", { "class": "mc_msg" }, esc(S.message)));
    // échange équipe <-> enclos : seulement à l'enclos
    var autres = ou === "equipe" ? partie.enclos : partie.equipe, ici = aLEnclos();
    corps.appendChild(el("h3", null, "Échanger"));
    var texteBtn = ou === "equipe" ? "Échanger avec une créature de l'enclos" : "Échanger avec une créature de l'équipe";
    var bE = bouton(texteBtn, function () { S.echange = !S.echange; S.message = ""; dessiner(); }, "", !ici || !autres.length);
    bE.id = "mc_echange"; corps.appendChild(bE);
    if (!ici) corps.appendChild(el("div", { "class": "mc_note", id: "mc_expl" }, "On peut échanger seulement quand on est à l'enclos du village. Va près de l'enclos et ouvre-le avec E."));
    else if (!autres.length) corps.appendChild(el("div", { "class": "mc_note", id: "mc_expl" }, ou === "equipe" ? "L'enclos est vide : il n'y a personne à échanger." : "Ton équipe est vide."));
    if (S.echange && ici) {
      corps.appendChild(el("div", { "class": "mc_note" }, "Choisis avec qui " + esc(nomC(c)) + " change de place :"));
      trier(autres, reg().tri).forEach(function (x) {
        corps.appendChild(ligneCrea(x, bouton("Échanger", function () { echanger(c, x); dessiner(); }, "")));
      });
    }
    var pied = el("div", { id: "mc_pied" });
    pied.appendChild(bouton("Retour à la liste", function () { S.vue = "liste"; S.echange = false; S.message = ""; dessiner(); }, "gris"));
    if (typeof ouvrirCarnet === "function" && typeof k_dessinerFiche === "function") {
      pied.appendChild(bouton("Fiche du carnet", function () {
        var nom = c.nom; fermer(true);
        setTimeout(function () { ouvrirCarnet(); try { k_dessinerFiche(nom); } catch (e) { /* rien */ } }, 30);
      }, "clair"));
    }
    boite.appendChild(pied);
  }

  function touche(e) {
    if (!fenetre) return;
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      if (S.vue === "fiche") { S.vue = "liste"; S.echange = false; S.message = ""; dessiner(); } else fermer();
    }
  }
  function toucheHaut(e) { if (fenetre) e.stopPropagation(); }

  window.ouvrirMesCreatures = function (options) {
    if (fenetre || typeof partie === "undefined" || !partie) return;
    css();
    options = options || {};
    depuisEnclos = !!options.enclos; retour = options.retour || null;
    if (!Array.isArray(partie.enclos)) partie.enclos = [];
    etatAvant = typeof etat === "undefined" ? null : etat;
    try { etat = "creatures"; } catch (e) { /* etat introuvable */ }
    S.vue = "liste"; S.cible = null; S.echange = false; S.recherche = ""; S.message = "";
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    fenetre = el("div", { id: "mc_fond" }, '<div id="mc_boite" role="dialog" aria-label="Mes créatures"></div>');
    fenetre.addEventListener("pointerdown", function (e) { if (e.target === fenetre) fermer(); });
    // (fermer(true) ne revient pas à l'enclos : réservé à « Fiche du carnet »)
    document.body.appendChild(fenetre);
    window.addEventListener("keydown", touche, true);
    window.addEventListener("keyup", toucheHaut, true);
    dessiner();
  };
  function fermer(sansRetour) {
    if (!fenetre) return;
    window.removeEventListener("keydown", touche, true);
    window.removeEventListener("keyup", toucheHaut, true);
    fenetre.remove(); fenetre = null;
    try { etat = etatAvant; } catch (e) { /* rien */ }
    var r = retour; retour = null;
    if (r && !sansRetour) setTimeout(r, 30);
    depuisEnclos = false;
  }
  window.fermerMesCreatures = fermer;
})();
