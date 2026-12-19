// generique.js : générique de fin (après le grand tournoi) et album photo (A-FAIRE section 8).
//
// GÉNÉRIQUE : ouvrirGenerique(auto) ; un écran calme qui défile : résumé de la partie, équipe, « Merci d'avoir joué ! »,
//   bouton « Continuer l'aventure ». Passable (bouton, Échap, Espace, Entrée). Déclenché une seule fois par histoire.js (h_fete),
//   puis « Revoir le générique » dans le menu. partie.generiqueVu = true, partie.tempsJeu = secondes de jeu (compté ici).
// ALBUM PHOTO : demanderPhoto(meta) est appelé par photo() de jeu.js ; la petite image est prise juste après le rendu suivant
//   (photoApresRendu, appelé par la boucle de jeu.js). Stockage À PART de la sauvegarde : localStorage « nouveau-jeu-photos-1 »
//   = { photos:[{id, nom, element, lieu, t, img}], profil: id|null } ; 30 photos au plus, la plus vieille est remplacée.
//   ouvrirAlbumPhotos(), photoProfil() -> data URL ou null, albumPhotos() -> liste (pour les tests).
"use strict";

(function () {
  var CLE_PHOTOS = "nouveau-jeu-photos-1", MAX_PHOTOS = 30, LARGEUR = 320;
  var album = null, demande = null, fond = null, etatAvant = null, auto = null, cleTouche = null;

  // ---------- temps de jeu ----------
  setInterval(function () {
    try {
      if (typeof partie === "undefined" || !partie || typeof etat === "undefined") return;
      if (etat === "chargement" || etat === "depart") return;
      partie.tempsJeu = (partie.tempsJeu || 0) + 1;
    } catch (e) { /* rien */ }
  }, 1000);

  function etatJeu() { try { return etat; } catch (e) { return null; } }
  function poserEtat(v) { try { etat = v; } catch (e) { /* rien */ } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tailleTexte() { var h = document.documentElement.classList; return h.contains("ts-2") ? 1.4 : h.contains("ts-1") ? 1.2 : 1; }
  function avis(t) { try { if (typeof messageTemporaire === "function") messageTemporaire(t, 4000); } catch (e) { /* rien */ } var a = document.getElementById("g_avis"); if (!a) { a = document.createElement("div"); a.id = "g_avis"; document.body.appendChild(a); } a.textContent = t; a.style.display = "block"; clearTimeout(a._t); a._t = setTimeout(function () { a.style.display = "none"; }, 4000); }

  function css() {
    if (document.getElementById("g_css")) return;
    var s = document.createElement("style"); s.id = "g_css";
    s.textContent =
      "#g_fond{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#fff}" +
      "#g_fond.g_gen{background:linear-gradient(#14232c,#22362b 60%,#2c4326)}" +
      "#g_fond.g_alb{background:rgba(10,20,10,.82);align-items:center;justify-content:center;padding:12px}" +
      "#g_defile{flex:1;overflow-y:auto;text-align:center;padding:60px 16px 40px;scrollbar-width:none}#g_defile::-webkit-scrollbar{display:none}" +
      "#g_defile h1{font-size:2em;margin:24px 0 8px}#g_defile h2{font-size:1.25em;margin:46px 0 10px;color:#f2d479}" +
      "#g_defile p{margin:6px 0;line-height:1.6}" +
      "#g_defile .g_vide{height:70vh}" +
      ".g_res{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;max-width:640px;margin:0 auto}" +
      ".g_res div{background:rgba(255,255,255,.1);border-radius:12px;padding:8px}.g_res b{display:block;font-size:1.4em;color:#f2d479}" +
      ".g_eq{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;max-width:640px;margin:0 auto}" +
      ".g_eq div{background:rgba(255,255,255,.1);border-radius:12px;padding:6px}.g_eq img{width:110px;height:110px;max-width:100%}" +
      ".g_eq .g_ph{width:110px;height:110px;margin:0 auto;border-radius:50%;background:#3d5a40;display:flex;align-items:center;justify-content:center;font-size:2em;font-weight:700}" +
      ".g_profil{width:110px;height:auto;border-radius:14px;border:4px solid #f2d479;display:block;margin:8px auto}" +
      ".g_btn{font:inherit;font-weight:700;border:0;border-radius:12px;padding:12px 22px;cursor:pointer;background:#e2b23a;color:#3a2c00;min-height:46px;margin:6px}" +
      ".g_btn.g_gris{background:#6d7a6b;color:#fff}.g_btn.g_rouge{background:#c94a3a;color:#fff}.g_btn.g_vert{background:#2f7a2b;color:#fff}" +
      "#g_passer{position:absolute;top:12px;right:12px;z-index:2;margin:0}" +
      ".g_boite{background:#f4f6f1;color:#1f2a1f;border-radius:16px;padding:16px;max-width:760px;width:100%;max-height:100%;overflow:auto}" +
      ".g_boite h2{margin:0 0 6px}.g_sous{opacity:.75;font-size:.9em;margin-bottom:8px}" +
      ".g_grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}" +
      ".g_vig{border:3px solid transparent;border-radius:10px;padding:0;background:#fff;cursor:pointer;font:inherit;color:inherit;text-align:left;overflow:hidden}" +
      ".g_vig:focus,.g_vig:hover{outline:none;border-color:#2f7a2b}.g_vig img{width:100%;display:block}.g_vig span{display:block;padding:3px 6px;font-size:.85em}" +
      ".g_vig.g_pro{border-color:#e2b23a}" +
      ".g_grand{width:100%;border-radius:10px;display:block}" +
      "#g_avis{position:fixed;bottom:70px;left:50%;transform:translateX(-50%);z-index:80;background:rgba(0,0,0,.8);color:#fff;padding:8px 14px;border-radius:10px;font-size:14px;display:none;max-width:90%;text-align:center}" +
      ".g_coche{position:relative;display:block}.g_coche input{position:absolute;top:6px;left:6px;width:26px;height:26px;margin:0}.g_msg{background:#fff7d8;border-radius:10px;padding:8px 10px}" +
      "#g_rappel{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:65;font:inherit;font-size:14px;font-weight:700;background:#c94a3a;color:#fff;border:0;border-radius:999px;padding:6px 14px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4);opacity:.92}" +
      "@media (max-width:560px){#g_defile{padding-top:56px}.g_boite{padding:12px}}";
    document.head.appendChild(s);
  }

  // =====================================================================
  // Album : stockage
  // =====================================================================
  function lireAlbum() {
    if (album) return album;
    album = { photos: [], profil: null };
    try {
      var o = JSON.parse(localStorage.getItem(CLE_PHOTOS) || "null");
      if (o && Array.isArray(o.photos)) {
        album.photos = o.photos.filter(function (p) { return p && typeof p.img === "string" && p.img.indexOf("data:image/") === 0; });
        album.profil = o.profil || null;
        if (typeof migrerNoms === "function") migrerNoms(album.photos);   // Codeur 293 : anciens noms de créatures -> nouveaux (renommages.js)
      }
    } catch (e) { /* album vide */ }
    return album;
  }
  function ecrireAlbum() {
    try { localStorage.setItem(CLE_PHOTOS, JSON.stringify(album)); return true; } catch (e) { return false; }
  }
  window.albumPhotos = function () { return lireAlbum().photos.slice(); };
  window.photoProfil = function () {
    var a = lireAlbum(), p = a.photos.find(function (x) { return x.id === a.profil; });
    return p ? p.img : null;
  };
  // Rien n'est jamais retiré en silence : « complet » = 30 photos, il faut l'accord du joueur (remplacer = true) ;
  // « plein » = le stockage du navigateur n'a pas la place : la nouvelle photo est refusée, l'album ne change pas.
  function ajouterPhoto(ph, remplacer) {
    var a = lireAlbum(), remplace = null, copie = a.photos.slice(), profil0 = a.profil;
    if (a.photos.length >= MAX_PHOTOS && !remplacer) return "complet";
    a.photos.push(ph);
    // la plus vieille est remplacée, sauf la photo de profil (gardée tant que le joueur ne la change pas)
    function plusVieille() { var i = a.photos[0].id === a.profil && a.photos.length > 2 ? 1 : 0; return a.photos.splice(i, 1)[0]; }
    while (a.photos.length > MAX_PHOTOS) remplace = plusVieille();
    if (!ecrireAlbum()) { a.photos = copie; a.profil = profil0; return "plein"; }
    return remplace ? "remplace" : "ok";
  }

  // ---------- prise de la photo : après le rendu du jeu ----------
  window.demanderPhoto = function (meta) { demande = meta || null; };
  window.photoApresRendu = function (rendu) {
    if (!demande) return;
    var m = demande; demande = null;
    try {
      var src = rendu.domElement, w = LARGEUR, h = Math.round(LARGEUR * src.height / src.width);
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(src, 0, 0, w, h);
      var img = c.toDataURL("image/jpeg", 0.7);
      var ph = { id: Date.now() + "-" + Math.floor(Math.random() * 1e6), nom: m.nom, element: m.element || null, lieu: m.lieu || "", t: Date.now(), img: img, info: m.info || undefined };
      if (lireAlbum().photos.length >= MAX_PHOTOS) demanderRemplacement(ph); else finPhoto(ajouterPhoto(ph, false));
    } catch (e) { avis("La photo n'a pas pu être gardée."); }
  };
  function finPhoto(r) {
    if (r === "plein") avis("Plus de place : la photo n'a pas été gardée. Retire d'anciennes photos.");
    else if (r === "remplace") avis("La plus ancienne photo a été remplacée par la nouvelle.");
  }
  // album à 30 photos : on demande AVANT de remplacer la plus ancienne ; sans « oui », rien n'est retiré
  function demanderRemplacement(ph) {
    var f = ouvrirFond("g_alb"), b = document.createElement("div"); b.className = "g_boite"; f.appendChild(b);
    cleTouche = function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); non.click(); }
      else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    b.innerHTML = "<h2>L'album est plein</h2><p>Tu as déjà " + MAX_PHOTOS + " photos. Pour garder cette nouvelle photo, la plus ancienne sera remplacée (ta photo de profil reste).</p><img class='g_grand' alt='La nouvelle photo' src='" + ph.img + "' style='max-width:260px'>";
    var l = document.createElement("div"); b.appendChild(l);
    var non = bouton(l, "Non, ne pas garder la nouvelle photo", function () { fermerFond(); avis("D'accord, la photo n'a pas été gardée. Rien n'est retiré."); }, "g_vert");
    bouton(l, "Oui, remplacer la plus ancienne", function () { var r = ajouterPhoto(ph, true); fermerFond(); finPhoto(r); }, "g_rouge");
    b.style.fontSize = tailleTexte() * 16 + "px";
    non.focus();
  }
  window.lieuActuel = function () {
    try {
      var p = joueur.position, v = dansUnVillage(p.x, p.z), z = zoneCourante || monde.zoneA(p.x, p.z);
      return (v ? v.nom + " · " : "") + (z ? z.charAt(0).toUpperCase() + z.slice(1) : "");
    } catch (e) { return ""; }
  };

  // =====================================================================
  // Album : fenêtre
  // =====================================================================
  function fermerFond() {
    if (!fond) return;
    window.removeEventListener("keydown", cleTouche, true);
    fond.remove(); fond = null; cleTouche = null;
    if (auto) { clearInterval(auto); auto = null; }
    poserEtat(etatAvant);
  }
  function ouvrirFond(classe) {
    css();
    if (fond) fermerFond();
    etatAvant = etatJeu();
    if (etatAvant === "album" || etatAvant === "generique") etatAvant = "pre";
    fond = document.createElement("div"); fond.id = "g_fond"; fond.className = classe;
    document.body.appendChild(fond);
    poserEtat(classe === "g_gen" ? "generique" : "album");
    try { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; } catch (e) { /* rien */ }
    return fond;
  }
  function dateTexte(t) {
    var d = new Date(t);
    return d.toLocaleDateString("fr-FR") + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function bouton(parent, texte, f, classe) {
    var b = document.createElement("button"); b.type = "button"; b.className = "g_btn " + (classe || ""); b.textContent = texte;
    b.addEventListener("click", f); parent.appendChild(b); return b;
  }
  window.ouvrirAlbumPhotos = function (opt) {
    var f = ouvrirFond("g_alb"), choix = !!(opt && opt.selection), sel = {}, confirmerSel = false, msgSel = "";
    cleTouche = function (e) {
      if (e.key === "Escape") {
        e.preventDefault(); e.stopPropagation();
        if (choix) { if (confirmerSel) { confirmerSel = false; dessiner(); } else retourPlein(); }
        else if (vue) { vue = null; dessiner(); } else fermerFond();
      }
      else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    var vue = null, confirmer = false;
    function dessiner() {
      var a = lireAlbum(), b = document.createElement("div"); b.className = "g_boite";
      f.innerHTML = ""; f.appendChild(b);
      if (choix) { dessinerChoix(a, b); b.style.fontSize = tailleTexte() * 16 + "px"; return; }
      if (!vue) {
        b.innerHTML = "<h2>Album photo</h2><div class='g_sous'>" + a.photos.length + " photo" + (a.photos.length > 1 ? "s" : "") + " sur " + MAX_PHOTOS + " au plus. Touche " + TOUCHES.k("photo") + " près d'une créature pour la photographier.</div>";
        if (!a.photos.length) b.insertAdjacentHTML("beforeend", "<p>Il n'y a pas encore de photo. Approche-toi d'une créature et appuie sur " + TOUCHES.k("photo") + " (bouton P sur téléphone).</p>");
        var gr = document.createElement("div"); gr.className = "g_grille"; b.appendChild(gr);
        a.photos.slice().reverse().forEach(function (p) {
          var v = document.createElement("button"); v.type = "button"; v.className = "g_vig" + (p.id === a.profil ? " g_pro" : ""); v.setAttribute("data-id", p.id);
          v.innerHTML = "<img alt='' src='" + p.img + "'><span><b>" + esc(p.nom) + "</b>" + (p.id === a.profil ? " (profil)" : "") + "</span>";
          v.addEventListener("click", function () { vue = p.id; confirmer = false; dessiner(); });
          gr.appendChild(v);
        });
        bouton(b, "Fermer", fermerFond, "g_vert");
      } else {
        var p = a.photos.find(function (x) { return x.id === vue; });
        if (!p) { vue = null; return dessiner(); }
        b.innerHTML = "<h2>" + esc(p.nom) + "</h2><div class='g_sous'>" + esc(p.lieu || "Lieu inconnu") + " · " + dateTexte(p.t) + (p.id === a.profil ? " · photo de profil" : "") + "</div><img class='g_grand' alt='Photo de " + esc(p.nom) + "' src='" + p.img + "'>";
        var l = document.createElement("div"); b.appendChild(l);
        if (p.id !== a.profil) bouton(l, "Photo de profil", function () { a.profil = p.id; if (!ecrireAlbum()) avis("Impossible de garder le choix (stockage plein)."); dessiner(); }, "g_vert");
        else bouton(l, "Retirer la photo de profil", function () { a.profil = null; ecrireAlbum(); dessiner(); }, "g_gris");
        if (!confirmer) bouton(l, "Supprimer", function () { confirmer = true; dessiner(); }, "g_rouge");
        else {
          l.insertAdjacentHTML("beforeend", "<p><b>Supprimer cette photo pour toujours ?</b></p>");
          bouton(l, "Oui, supprimer", function () {
            a.photos = a.photos.filter(function (x) { return x.id !== p.id; });
            if (a.profil === p.id) a.profil = null;
            ecrireAlbum(); vue = null; confirmer = false; dessiner();
          }, "g_rouge");
          bouton(l, "Non, garder", function () { confirmer = false; dessiner(); }, "g_gris");
        }
        bouton(l, "Retour à l'album", function () { vue = null; confirmer = false; dessiner(); });
      }
      b.style.fontSize = tailleTexte() * 16 + "px";
      var premier = b.querySelector("button"); if (premier) premier.focus();
    }
    // mode « choisir des photos à retirer » (stockage plein) : cases à cocher, confirmation, puis nouvel essai de sauvegarde
    function retourPlein() { fermerFond(); if (echec) ouvrirPlein(); }
    function dessinerChoix(a, b) {
      b.innerHTML = "<h2>Choisir des photos à retirer</h2><div class='g_sous'>Coche les photos dont tu n'as plus besoin. Rien n'est retiré avant que tu confirmes.</div>";
      if (msgSel) b.insertAdjacentHTML("beforeend", "<p class='g_msg'>" + esc(msgSel) + "</p>");
      var ids = a.photos.map(function (p) { return p.id; });
      Object.keys(sel).forEach(function (k) { if (ids.indexOf(k) < 0) delete sel[k]; });
      var gr = document.createElement("div"); gr.className = "g_grille"; b.appendChild(gr);
      var go = null, nb = function () { return Object.keys(sel).length; };
      function majGo() { if (go) { go.disabled = nb() === 0; go.textContent = nb() ? "Retirer les photos choisies (" + nb() + ")" : "Retirer les photos choisies"; } }
      a.photos.slice().reverse().forEach(function (p) {
        var v = document.createElement("label"); v.className = "g_vig g_coche" + (p.id === a.profil ? " g_pro" : "");
        var c = document.createElement("input"); c.type = "checkbox"; c.checked = !!sel[p.id]; c.setAttribute("data-id", p.id);
        c.setAttribute("aria-label", "Choisir la photo de " + p.nom);
        c.addEventListener("change", function () { if (c.checked) sel[p.id] = true; else delete sel[p.id]; majGo(); });
        v.appendChild(c);
        v.insertAdjacentHTML("beforeend", "<img alt='' src='" + p.img + "'><span><b>" + esc(p.nom) + "</b>" + (p.id === a.profil ? " (profil)" : "") + "</span>");
        gr.appendChild(v);
      });
      var l = document.createElement("div"); b.appendChild(l);
      if (!confirmerSel) {
        go = bouton(l, "Retirer les photos choisies", function () { if (nb()) { confirmerSel = true; msgSel = ""; dessiner(); } }, "g_rouge");
        majGo();
        bouton(l, "Retour", retourPlein, "g_gris");
        var c1 = b.querySelector("input"); if (c1) c1.focus();
      } else {
        l.insertAdjacentHTML("beforeend", "<p><b>Retirer " + nb() + " photo" + (nb() > 1 ? "s" : "") + " pour toujours ?</b></p>");
        var non = bouton(l, "Non, tout garder", function () { confirmerSel = false; dessiner(); }, "g_vert");
        bouton(l, "Oui, retirer", function () {
          a.photos = a.photos.filter(function (x) { return !sel[x.id]; });
          if (a.profil && sel[a.profil]) a.profil = null;
          ecrireAlbum(); sel = {}; confirmerSel = false;
          try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
          if (!echec) { fermerFond(); avis("C'est bon : ta partie est enregistrée."); }
          else { msgSel = "Il n'y a pas encore assez de place. Tu peux retirer d'autres photos, ou enregistrer ta partie dans un fichier."; dessiner(); }
        }, "g_rouge");
        non.focus();
      }
    }
    dessiner();
  };

  // =====================================================================
  // Stockage plein : la partie passe avant les photos, rien n'est retiré sans l'accord du joueur
  // =====================================================================
  var echec = false, dialogueMontre = false, attente = null;
  function majRappel() {
    var r = document.getElementById("g_rappel");
    if (!(echec && dialogueMontre)) { if (r) r.remove(); return; }
    if (r) return;
    css();
    r = document.createElement("button"); r.type = "button"; r.id = "g_rappel";
    r.textContent = "⚠ Ta partie n'est pas enregistrée";
    r.addEventListener("click", function () { if (etatJeu() === "pre") ouvrirPlein(); });
    document.body.appendChild(r);
  }
  window.stockageEchoue = function () { return echec; };
  window.stockageRetabli = function () {
    echec = false; if (attente) { clearInterval(attente); attente = null; }
    majRappel();
  };
  // appelée par sauver() (jeu.js) quand la partie ne tient pas ; la fenêtre s'ouvre une seule fois par session, jamais en plein combat
  window.stockagePlein = function () {
    echec = true; majRappel();
    if (dialogueMontre || attente) return;
    attente = setInterval(function () {
      if (!echec) { clearInterval(attente); attente = null; return; }
      if (etatJeu() === "pre" && !fond) { clearInterval(attente); attente = null; dialogueMontre = true; ouvrirPlein(); }
    }, 700);
  };
  function ouvrirPlein() {
    var f = ouvrirFond("g_alb"), b = document.createElement("div"); b.className = "g_boite"; f.appendChild(b);
    cleTouche = function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); plusTard.click(); }
      else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    b.setAttribute("role", "alertdialog");
    b.innerHTML = "<h2>Mémoire pleine</h2><p>La mémoire du navigateur est pleine. Ta partie n'a pas pu être enregistrée.</p>";
    var l = document.createElement("div"); b.appendChild(l);
    var premier = bouton(l, "Enregistrer ma partie dans un fichier", function () { fermerFond(); if (typeof ouvrirSauvegardeFichier === "function") ouvrirSauvegardeFichier(); }, "g_vert");
    if (lireAlbum().photos.length) bouton(l, "Choisir des photos à retirer", function () { window.ouvrirAlbumPhotos({ selection: true }); }, "");
    var plusTard = bouton(l, "Plus tard", function () { fermerFond(); majRappel(); }, "g_gris");
    b.style.fontSize = tailleTexte() * 16 + "px";
    premier.focus();
  }

  // =====================================================================
  // Générique de fin
  // =====================================================================
  function portrait(c) {   // petite image 3D (une seule fois) ; null si le modèle ne peut pas être fait
    try {
      if (typeof modele !== "function" || typeof THREE === "undefined") return null;
      var o = {};
      if (c.rare) o.couleurRare = true;
      if (c.accessoire) o.accessoire = c.accessoire;
      var g = modele(c.nom, o);
      var cv = document.createElement("canvas"); cv.width = cv.height = 220;
      var r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
      r.setSize(220, 220, false); r.setClearColor(0x000000, 0);
      var sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xffffff, 0x667766, 1.0));
      var d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(3, 5, 4); sc.add(d);
      sc.add(g); g.rotation.y = -0.6;
      var bx = new THREE.Box3().setFromObject(g), s = bx.getSize(new THREE.Vector3()), ct = bx.getCenter(new THREE.Vector3());
      var cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100), rayon = Math.max(s.x, s.y, s.z) * 1.15 + 0.3;
      cam.position.set(ct.x + rayon * 1.2, ct.y + rayon * 0.35, ct.z + rayon * 1.9); cam.lookAt(ct);
      r.render(sc, cam);
      var url = cv.toDataURL("image/png");
      r.dispose(); try { r.forceContextLoss(); } catch (e) { /* rien */ }
      return url;
    } catch (e) { return null; }
  }
  function resume() {
    var p = partie, s = (p.stats || {}), n = 0, vues = 0, cap = 0;
    try { n = typeof k_creatures === "function" ? k_creatures().length : Object.keys(FICHE).length; vues = Object.keys(p.vues).length; cap = Object.keys(p.capturees).length; } catch (e) { /* rien */ }
    var min = Math.floor((p.tempsJeu || 0) / 60), temps = min >= 60 ? Math.floor(min / 60) + " h " + (min % 60) + " min" : min + " min";
    var nz = 0, tz = 12, nt = (p.trophees || []).length, tt = 0;
    try { tz = ZONES.length; nz = (s.zonesVisitees || []).length; var tv = TROPHEES.filter(function (x) { return typeof trophee_visible !== "function" || trophee_visible(x, p); }); tt = tv.length; nt = (p.trophees || []).filter(function (id) { return tv.some(function (x) { return x.id === id; }); }).length; } catch (e) { /* rien */ }   // Codeur 263 : on ne compte que les trophées visibles (activités cachées : reglages-activites.js)
    return [
      ["Temps de jeu", p.tempsJeu ? temps : "—"],
      ["Créatures vues", vues + " sur " + n],
      ["Créatures capturées", cap + " sur " + n],
      ["Couleurs rares trouvées", s.raresTrouvees || 0],
      ["Combats gagnés", s.combatsGagnes || 0],
      ["Médailles", (function () { try { var H = window.HISTOIRE_MONDES; if (H && (H.actif() || (p.mondes && (p.mondes[2] || p.mondes[3])))) { var m = H.medaillesTousMondes(); return m.gagnees + " sur " + m.total; } } catch (e) { /* monde 1 : comme avant */ } return (p.insignes || []).length + " sur 9"; })()],
      ["Zones visitées", nz + " sur " + tz],
      ["Trophées", nt + (tt ? " sur " + tt : "")],
    ];
  }
  window.generiqueDisponible = function () {
    try { return !!(partie && (partie.generiqueVu || (partie.histoire && partie.histoire.fin))); } catch (e) { return false; }
  };
  window.ouvrirGenerique = function (apres) {
    if (typeof partie === "undefined" || !partie) return;
    var f = ouvrirFond("g_gen");
    partie.generiqueVu = true;
    try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
    try { if (typeof son === "function" && sonActive) { musiqueCourante = "neige"; son().musique("neige"); } } catch (e) { /* rien */ }
    var eq = partie.equipe.slice(0, 6), photo = window.photoProfil();
    var html = "<div class='g_vide'></div><h1>Bravo, grande gagnante ou grand gagnant !</h1><p>Tu as gagné le grand tournoi.</p>";
    if (photo) html += "<img class='g_profil' alt='Ma photo de profil' src='" + photo + "'>";
    var moi = typeof portraitPersonnage === "function" ? portraitPersonnage(partie.look, 160) : null;
    if (moi) html += "<h2>Toi</h2><img class='g_profil' alt='Ton personnage' style='width:128px;height:auto' src='" + moi + "'>";
    html += "<h2>Ton aventure</h2><div class='g_res'>" + resume().map(function (x) { return "<div>" + esc(x[0]) + "<b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>";
    html += "<h2>Ton équipe</h2><div class='g_eq' id='g_eq'>" + eq.map(function (c, i) {
      return "<div><span id='g_p" + i + "'></span><br><b>" + esc(typeof nomAffiche === "function" ? nomAffiche(c) : c.nom) + "</b><br>niveau " + c.niv + "</div>";
    }).join("") + "</div>";
    html += "<h2>Merci d'avoir joué à " + (typeof NOM_DU_JEU !== "undefined" ? NOM_DU_JEU : "ce jeu") + " !</h2><p>Une histoire de créatures, d'amitié et de nature.</p><p>Merci à toutes les créatures du monde.</p><p id='g_fin'></p>";
    f.innerHTML = "<div id='g_defile'>" + html + "</div>";
    var def = document.getElementById("g_defile");
    def.style.fontSize = tailleTexte() * 18 + "px";
    eq.forEach(function (c, i) {
      var ou = document.getElementById("g_p" + i), u = portrait(c);
      ou.innerHTML = u ? "<img alt='" + esc(c.nom) + "' src='" + u + "'>" : "<span class='g_ph'>" + esc(c.nom.slice(0, 2)) + "</span>";
    });
    var fin = document.getElementById("g_fin");
    var suite = function () { fermerFond(); try { if (typeof musiqueCourante !== "undefined") musiqueCourante = null; } catch (e) { /* rien */ } };
    bouton(fin, "Continuer l'aventure", suite, "g_vert");
    var passer = bouton(f, "Passer", function () { def.scrollTop = def.scrollHeight; passer.style.display = "none"; fin.firstChild.focus(); }, "g_gris");
    passer.id = "g_passer";
    cleTouche = function (e) {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault(); e.stopPropagation();
        if (def.scrollTop + def.clientHeight >= def.scrollHeight - 4 || e.key === "Escape") suite(); else passer.click();
      } else e.stopPropagation();
    };
    window.addEventListener("keydown", cleTouche, true);
    var utilisateur = false;
    ["wheel", "touchstart", "pointerdown"].forEach(function (n) { def.addEventListener(n, function () { utilisateur = true; }, { passive: true }); });
    var reste = 0;
    auto = setInterval(function () {
      if (utilisateur) return;
      reste += 0.9; var pas = Math.floor(reste); reste -= pas;
      def.scrollTop += pas;
      if (def.scrollTop + def.clientHeight >= def.scrollHeight - 2) { passer.style.display = "none"; }
    }, 33);
  };
  window.fermerGenerique = fermerFond;
})();
