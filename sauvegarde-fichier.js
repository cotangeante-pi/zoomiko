// sauvegarde-fichier.js : enregistrer sa partie dans un fichier .json et la recharger (A-FAIRE section 11).
// Tout reste sur l'appareil : le fichier est fabriqué par le navigateur (Blob + lien de téléchargement), la lecture se fait avec FileReader.
// Interface : ouvrirSauvegardeFichier() (menu « Ma partie dans un fichier ») ; fermerSauvegardeFichier() ;
//   exporterPartie(avecAlbum) -> objet fichier { jeu, version, date, partie, album? } (pour les essais) ;
//   verifierFichierPartie(texte) -> { ok, message, fichier } (ne touche à rien) ; appliquerFichierPartie(fichier, avecAlbum) écrit et recharge.
// Format : { jeu: "nouveau-jeu-creatures", version: 1, date: "ISO", partie: {...comme la sauvegarde...}, album: { photos, profil } (option) }.
// Les anciennes sauvegardes (localStorage) ne changent pas. Avant d'écraser, l'ancienne partie est gardée dans la clé « nouveau-jeu-sauvegarde-avant-import ».
// Pendant le remplacement, window.importEnCours = true : sauver() (jeu.js) ne réécrit rien avant le rechargement.
"use strict";

(function () {
  var MARQUE = "nouveau-jeu-creatures", VERSION = 1, CLE_ALBUM = "nouveau-jeu-photos-1", CLE_SECOURS = "nouveau-jeu-sauvegarde-avant-import", MAX_OCTETS = 40 * 1024 * 1024;
  var seulementCharger = false, fond = null, etatAvant = null, vue = "principal", message = null, fichierLu = null, avecAlbum = true, entree = null;

  function cle() { try { return CLE; } catch (e) { return "nouveau-jeu-sauvegarde-1"; } }
  function echapper(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function albumBrut() {
    try { var o = JSON.parse(localStorage.getItem(CLE_ALBUM) || "null"); if (o && Array.isArray(o.photos)) return { photos: o.photos, profil: o.profil || null }; } catch (e) { /* rien */ }
    return null;
  }
  function dateDuJour() { var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }

  window.exporterPartie = function (avecPhotos) {
    try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
    var f = { jeu: MARQUE, version: VERSION, date: new Date().toISOString(), partie: JSON.parse(JSON.stringify(partie)) };
    if (avecPhotos) { var a = albumBrut(); if (a) f.album = a; }
    return f;
  };

  window.verifierFichierPartie = function (texte) {
    var o;
    var non = function (m) { return { ok: false, message: m }; };
    if (typeof texte !== "string" || !texte.trim()) return non("Ce fichier est vide.");
    try { o = JSON.parse(texte); } catch (e) { return non("Ce fichier est abîmé : je n'arrive pas à le lire. Ta partie n'a pas changé."); }
    if (!o || typeof o !== "object" || Array.isArray(o) || o.jeu !== MARQUE) return non("Ce fichier ne vient pas de ce jeu. Ta partie n'a pas changé.");
    if (typeof o.version !== "number" || !isFinite(o.version) || o.version < 1) return non("Ce fichier est abîmé : il n'a pas de numéro de version. Ta partie n'a pas changé.");
    if (o.version > VERSION) return non("Ce fichier vient d'une version plus récente du jeu. Mets le jeu à jour, puis réessaie. Ta partie n'a pas changé.");
    if (o.partie && typeof migrerNoms === "function") migrerNoms(o.partie);   // Codeur 293 : anciens noms de créatures -> nouveaux (renommages.js)
    var p = o.partie;
    if (!p || typeof p !== "object" || Array.isArray(p) || !Array.isArray(p.equipe) || !p.equipe.length) return non("Ce fichier est abîmé : il n'y a pas d'équipe dedans. Ta partie n'a pas changé.");
    for (var i = 0; i < p.equipe.length; i++) {
      var c = p.equipe[i];
      if (!c || typeof c !== "object" || typeof c.nom !== "string" || typeof FICHE === "undefined" || !FICHE[c.nom]) return non("Ce fichier est abîmé ou parle de créatures que je ne connais pas. Ta partie n'a pas changé.");
    }
    if (Array.isArray(p.enclos) && p.enclos.some(function (c) { return !c || typeof c.nom !== "string" || !FICHE[c.nom]; })) return non("Ce fichier est abîmé : l'enclos contient une créature inconnue. Ta partie n'a pas changé.");
    try { var mf = +p.monde; if ((mf === 2 || mf === 3) && typeof MONDES !== "undefined" && !MONDES.estOuvert(mf)) return non(tr("Ce fichier vient d'un monde qui n'est pas encore ouvert dans ce jeu. Ta partie n'a pas changé.")); } catch (e) { /* rien */ }   // Codeur 384 : monde 2 ou 3 sans profil (et hors essai) : refusé doucement
    try { o.partie = completerPartie(JSON.parse(JSON.stringify(p))); } catch (e) { return non("Ce fichier est abîmé : la partie ne peut pas être remise en route. Ta partie n'a pas changé."); }   // Codeur 242 : on garde la copie remise dans les bornes de jeu.js (paniers, pièces, niveaux, pv) : la confirmation n'affiche plus « niv. 1000000000 »
    if (o.album != null) {
      if (o.album && typeof o.album === "object" && typeof migrerNoms === "function") migrerNoms(o.album);   // Codeur 293
      if (typeof o.album !== "object" || !Array.isArray(o.album.photos)) return non("Ce fichier est abîmé : l'album est illisible. Ta partie n'a pas changé.");
      o.album.photos = o.album.photos.filter(function (x) { return x && typeof x.img === "string" && x.img.indexOf("data:image/") === 0; });
      if (typeof o.album.profil !== "string" && o.album.profil != null) o.album.profil = null;
    }
    return { ok: true, message: "", fichier: o };
  };

  window.appliquerFichierPartie = function (f, avecPhotos) {
    window.importEnCours = true;               // jeu.js : sauver() ne réécrit plus rien
    try {
      try { var ancien = localStorage.getItem(cle()); if (ancien) localStorage.setItem(CLE_SECOURS, ancien); } catch (e) { /* rien */ }
      localStorage.setItem(cle(), JSON.stringify(f.partie));
      // Codeur 384 (mondes.js) : le fichier dit dans quel monde on joue (champ monde, absent = 1) ; la clé locale suit pour que le bon monde soit bâti tout de suite
      try { var m = f.partie && +f.partie.monde; m = (m === 2 || m === 3) ? m : 1; if (m !== 1 || localStorage.getItem("zoomiko-monde-actif") != null) localStorage.setItem("zoomiko-monde-actif", String(m)); } catch (e) { /* rien : mondes.js corrigera au démarrage */ }
      if (avecPhotos && f.album) localStorage.setItem(CLE_ALBUM, JSON.stringify(f.album));
    } catch (e) { window.importEnCours = false; return false; }
    try { location.reload(); } catch (e) { /* rien */ }
    return true;
  };

  function css() {
    if (document.getElementById("sf_css")) return;
    var s = document.createElement("style"); s.id = "sf_css";
    s.textContent =
      "#sf_fond{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:12px}" +
      "#sf_boite{background:rgba(255,255,255,.97);border-radius:16px;padding:18px;max-width:560px;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);color:#1f2a1f;font-size:16px;line-height:1.4}" +
      "#sf_boite h2{margin:0 0 8px;font-size:21px}#sf_boite p{margin:6px 0}" +
      ".sf_bt{display:block;width:100%;font:inherit;font-size:17px;font-weight:600;padding:12px 14px;margin:8px 0;border:none;border-radius:12px;background:#f0f3ec;cursor:pointer;text-align:left;color:inherit;min-height:48px}" +
      ".sf_bt:hover,.sf_bt:focus{outline:3px solid #3f8f3a}.sf_v{background:#2f7a2b;color:#fff}.sf_r{background:#c94a3a;color:#fff}" +
      ".sf_ligne{display:flex;align-items:center;gap:10px;margin:10px 0}.sf_ligne input{width:26px;height:26px;flex:0 0 auto}" +
      ".sf_msg{border-radius:10px;padding:8px 10px;margin:8px 0;font-size:15px;background:#fff7d8}.sf_msg.sf_mal{background:#fbe9e5}.sf_msg.sf_bien{background:#e4f6dc}" +
      "@media (max-width:560px){#sf_boite{padding:12px}}" +
      "html[class*=ts-] #sf_fond>*{zoom:var(--z);max-width:min(100%,760px) !important;max-height:calc((100vh - 24px)/var(--z)) !important;overflow:auto}";
    document.head.appendChild(s);
  }
  function bouton(b, texte, f, classe) {
    var x = document.createElement("button"); x.type = "button"; x.className = "sf_bt " + (classe || ""); x.textContent = texte;
    x.addEventListener("click", f); b.appendChild(x); return x;
  }
  function msg(b, texte, classe) { var d = document.createElement("div"); d.className = "sf_msg " + (classe || ""); d.textContent = texte; b.appendChild(d); }

  function dessiner() {
    if (!fond) return;
    var b = fond.firstChild; b.innerHTML = "";
    var h = document.createElement("h2"); b.appendChild(h);
    if (vue === "confirmer" && fichierLu) {
      h.textContent = "Remplacer ta partie ?";
      var p = fichierLu.partie, eq = p.equipe.map(function (c) { return c.nom + " " + tr("niv. {n#}", { n: c.niv || 1 }); }).join(", ");
      var info = document.createElement("p"); info.textContent = "Ce fichier contient : " + eq + (typeof p.pieces === "number" ? " · " + p.pieces + " pièces" : "") + (fichierLu.album ? " · " + fichierLu.album.photos.length + " photo(s)" : "") + "."; b.appendChild(info);
      var q = document.createElement("p"); var existe = false; try { existe = !!localStorage.getItem(cle()); } catch (e) { /* rien */ } q.innerHTML = existe || !seulementCharger ? "<b>Ta partie actuelle sera remplacée.</b>" : "<b>Cette partie va être chargée.</b>"; b.appendChild(q);
      if (fichierLu.album) {
        var l = document.createElement("label"); l.className = "sf_ligne";
        var c = document.createElement("input"); c.type = "checkbox"; c.id = "sf_album2"; c.checked = avecAlbum;
        c.addEventListener("change", function () { avecAlbum = c.checked; });
        l.appendChild(c); l.appendChild(document.createTextNode("Remplacer aussi mon album photo")); b.appendChild(l);
      }
      var oui = bouton(b, "Oui, remplacer ma partie", function () {
        if (!window.appliquerFichierPartie(fichierLu, avecAlbum && !!fichierLu.album)) { message = { t: "Je n'ai pas pu écrire la partie (place pleine ?). Rien n'a changé.", c: "sf_mal" }; vue = "principal"; dessiner(); }
      }, "sf_r");
      var non = bouton(b, "Non, garder ma partie", function () { fichierLu = null; vue = "principal"; message = { t: "D'accord, rien n'a changé.", c: "sf_bien" }; dessiner(); }, "sf_v");
      non.focus();
      return;
    }
    h.textContent = seulementCharger ? "Charger une partie" : "Ma partie dans un fichier";
    var t = document.createElement("p"); t.textContent = seulementCharger ? "Choisis un fichier de partie enregistré avec ce jeu. Rien n'est envoyé sur internet : le fichier reste chez toi." : "Garde une copie de ta partie. Rien n'est envoyé sur internet : le fichier reste chez toi."; b.appendChild(t);
    if (message) { msg(b, message.t, message.c); message = null; }
    var l2 = document.createElement("label"); l2.className = "sf_ligne";
    var c2 = document.createElement("input"); c2.type = "checkbox"; c2.id = "sf_album"; c2.checked = avecAlbum;
    c2.addEventListener("change", function () { avecAlbum = c2.checked; });
    l2.appendChild(c2); l2.appendChild(document.createTextNode("Mettre aussi mon album photo"));
    if (!seulementCharger) b.appendChild(l2);
    var prem = bouton(b, "Enregistrer ma partie dans un fichier", function () {
      try {
        var f = window.exporterPartie(avecAlbum), nom = "creatures-partie-" + dateDuJour() + ".json";
        var blob = new Blob([JSON.stringify(f)], { type: "application/json" });
        var url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = nom; a.style.display = "none"; document.body.appendChild(a); a.click();
        setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1500);
        message = { t: "C'est fait : le fichier « " + nom + " » est dans tes téléchargements.", c: "sf_bien" };
      } catch (e) { message = { t: "Je n'ai pas pu créer le fichier.", c: "sf_mal" }; }
      dessiner();
    }, "sf_v");
    if (seulementCharger) prem.style.display = "none";
    var charg = bouton(b, "Charger une partie depuis un fichier", function () { if (entree) entree.click(); }, seulementCharger ? "sf_v" : "");
    entree = document.createElement("input"); entree.type = "file"; entree.accept = ".json,application/json"; entree.id = "sf_entree"; entree.style.display = "none";
    entree.addEventListener("change", function () {
      var fic = entree.files && entree.files[0];
      if (!fic) return;
      var fin = function (r) {
        if (!fond) return;
        if (!r.ok) { message = { t: r.message, c: "sf_mal" }; vue = "principal"; fichierLu = null; }
        else { fichierLu = r.fichier; vue = "confirmer"; }
        dessiner();
      };
      if (fic.size > MAX_OCTETS) return fin({ ok: false, message: "Ce fichier est beaucoup trop gros pour être une partie. Ta partie n'a pas changé." });
      var lec = new FileReader();
      lec.onload = function () { fin(window.verifierFichierPartie(String(lec.result))); };
      lec.onerror = function () { fin({ ok: false, message: "Je n'ai pas pu lire ce fichier. Ta partie n'a pas changé." }); };
      lec.readAsText(fic);
    });
    b.appendChild(entree);
    bouton(b, "Fermer", window.fermerSauvegardeFichier);
    (seulementCharger ? charg : prem).focus();
  }
  function touche(e) {
    if (!fond) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (vue === "confirmer") { vue = "principal"; fichierLu = null; dessiner(); } else window.fermerSauvegardeFichier(); return; }
    if (!(e.target && /INPUT/.test(e.target.tagName))) e.stopPropagation();
  }
  function toucheHaut(e) { if (fond) e.stopPropagation(); }

  // option { seulementCharger: true } : depuis l'écran de démarrage, pas d'enregistrement (pas encore de partie en cours)
  window.ouvrirSauvegardeFichier = function (opt) {
    if (fond) return;
    seulementCharger = !!(opt && opt.seulementCharger);
    css();
    etatAvant = typeof etat === "undefined" ? null : etat;
    if (etatAvant === "menu" || etatAvant === "fichier") etatAvant = "pre";
    try { etat = "fichier"; } catch (e) { /* rien */ }
    vue = "principal"; message = null; fichierLu = null;
    fond = document.createElement("div"); fond.id = "sf_fond"; fond.innerHTML = '<div id="sf_boite"></div>';
    fond.addEventListener("pointerdown", function (e) { if (e.target === fond && vue !== "confirmer") window.fermerSauvegardeFichier(); });
    document.body.appendChild(fond);
    window.addEventListener("keydown", touche, true);
    window.addEventListener("keyup", toucheHaut, true);
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    dessiner();
  };
  window.fermerSauvegardeFichier = function () {
    if (!fond) return;
    window.removeEventListener("keydown", touche, true);
    window.removeEventListener("keyup", toucheHaut, true);
    fond.remove(); fond = null; fichierLu = null;
    try { etat = etatAvant || "pre"; } catch (e) { /* rien */ }
  };
})();
