// menu.js : menu pause, réglages, qualité graphique (auto), commandes tactiles, écran de chargement.
// Que du HTML/CSS + localStorage, aucune 3D à part le réglage du rendu. Charger APRÈS regles.js/sons.js/carnet.js, AVANT ou APRÈS jeu.js.
//
// ===================== INTERFACE =====================
//   initMenu()                     à appeler une fois (crée le bouton ☰, la touche Échap, les commandes tactiles, relit les réglages
//                                  et applique le volume). Sans effet si appelée deux fois.
//   ouvrirMenu() / fermerMenu()    fenêtre de pause ; etat = "menu", l'état précédent est remis à la fermeture.
//                                  Échap et ☰ ouvrent le menu seulement si etat === "pre".
//   reglages                       objet sauvegardé (clé "nouveau-jeu-reglages-1") :
//                                  { conseils (bool : bulles de conseils, voir conseils.js), texte "normale"|"grande"|"tres-grande" (taille du texte),
//                                    vitesseTexte "lent"|"normal"|"rapide" (dialogues lettre par lettre, durée des messages),
//                                    volumeMusique 0-1, volumeEffets 0-1, sensibilite 0.3-2.5 (1 = normal), inverserY (bool),
//                                    qualite "auto"|"basse"|"moyenne"|"haute", fps (bool : afficher les images/s), tactile "auto"|"oui"|"non",
//                                    densite (lecture seule, voir densiteQualite) }
//   appliquerQualite(rendu, camera, scene)
//                                  règle pixelRatio, ombres, camera.far, brouillard selon la qualité EN COURS (niveauQualite()).
//                                  À appeler au démarrage ; menu.js la rappelle tout seul (avec les derniers rendu/camera/scene
//                                  reçus) quand la qualité change. Renvoie { pixelRatio, ombres, distance, densite }.
//   niveauQualite()                "basse" | "moyenne" | "haute" : niveau réellement utilisé (en auto : celui choisi par la mesure).
//   densiteQualite()               0.4 (basse) | 0.7 (moyenne) | 1 (haute) : multiplicateur pour le nombre d'herbes, arbres, créatures
//                                  visibles... (l'assemblage choisit ce qu'il réduit).
//   majQualiteAuto(dt)             à appeler CHAQUE image (dt en secondes) : compte les images/s, affiche le compteur, et en mode auto
//                                  baisse (ou remonte) le niveau. Ne mesure pas quand etat est "menu" ou "chargement".
//   commandesTactiles()            -> { avancer (-1..1), tourner (-1..1, + = gauche comme jeu.js), regarderX, regarderY }
//                                  regarderX/Y : glissé depuis la dernière lecture, en radians (cap += regarderX ; inclinaison += regarderY),
//                                  remis à 0 à chaque lecture. Sensibilité et inversion déjà appliquées.
//                                  Boutons tactiles : envoient les touches E / V (keydown puis keyup sur window) ; ☰ ouvre le menu.
//   sensibiliteSouris()            multiplicateur à mettre sur la souris ; axeY() -> 1 ou -1 (inversion) pour la souris aussi.
//   afficherChargement(texte, p)   texte (ou null) et p entre 0 et 1 (ou null) ; utilise #chargement s'il existe, sinon le crée.
//   cacherChargement()
// Appelle si présents (typeof) : ouvrirCarnet, ouvrirCarte, ouvrirObjectifs, ouvrirJournal, sauver, partie, etat, SONS, regles.js
// (donnerSurnom, nourrir, calin, humeur, nomAffiche), FICHE, ATTAQUES, stats, majEquipe, majCompagnon.
// Nouvelle partie : efface la sauvegarde (CLE) puis recharge la page.
// Remarque : le CSS décale #info (en haut à droite) sous la mini-carte, elle-même sous ☰ et ?.

var reglages = { volumeMusique: 0.6, volumeEffets: 0.8, sensibilite: 1, inverserY: false, inverserManette: false, qualite: "auto", fps: false, tactile: "auto", conseils: true, guide: true, momentsAction: true, momentsFaciles: false, guideSonore: true, cris: true, texte: "normale", vitesseTexte: "normal", mouvementsReduits: false, daltonien: false, contraste: false, texteAere: false, approche: true, distanceCamera: "normale", densite: 0.7, voix: false, voixVitesse: "normale", voixNom: "" };

(function () {
  var CLE_REG = "nouveau-jeu-reglages-1";
  var niveau = "moyenne";            // niveau réellement appliqué
  var dernierRendu = null, dernierCam = null, derniereScene = null;
  var fogBase = null, farBase = null;
  var initFait = false;
  var ecoute = null, conflit = null, infoTouches = "", seulReglages = false, fenetre = null, etatAvant = null, page = "principal", choisie = 0, messageEquipe = "";
  var mesure = { t: 0, n: 0, bons: 0, attente: 3 };
  var fpsAffiche = 0;
  var tact = { avancer: 0, tourner: 0, lx: 0, ly: 0 };
  var racineTactile = null;

  var NIVEAUX = ["basse", "moyenne", "haute"];
  var PRESETS = {
    basse:   { pixelRatio: 0.6, ombres: false, distance: 0.45, densite: 0.4 },
    moyenne: { pixelRatio: 0.85, ombres: true, distance: 0.75, densite: 0.7 },
    haute:   { pixelRatio: 1, ombres: true, distance: 1, densite: 1 }
  };
  var PHRASES = ["Les créatures s'étirent avant de sortir…", "On range les baies dans le panier…", "Le soleil se lève sur la forêt…", "Un petit oiseau t'ouvre le chemin…",
    "On brosse les poils de ton compagnon…", "Le ruisseau chante tout doucement…", "Les champignons se mettent en place…", "On compte les étoiles pour cette nuit…"];

  // ---------- réglages : lecture / écriture ----------
  function u_lire() {
    try {
      var o = JSON.parse(localStorage.getItem(CLE_REG));
      if (o && typeof o === "object") {
        ["volumeMusique", "volumeEffets", "sensibilite"].forEach(function (k) { if (typeof o[k] === "number" && isFinite(o[k])) reglages[k] = o[k]; });
        if (typeof o.inverserY === "boolean") reglages.inverserY = o.inverserY;
        if (typeof o.inverserManette === "boolean") reglages.inverserManette = o.inverserManette;
        if (typeof o.fps === "boolean") reglages.fps = o.fps;
        if (["auto", "basse", "moyenne", "haute"].indexOf(o.qualite) >= 0) reglages.qualite = o.qualite;
        if (["auto", "oui", "non"].indexOf(o.tactile) >= 0) reglages.tactile = o.tactile;
        if (typeof o.conseils === "boolean") reglages.conseils = o.conseils;
        if (typeof o.guide === "boolean") reglages.guide = o.guide;   // Codeur 451 : le guide Noisette (guide-compagnon.js)
        if (typeof o.momentsAction === "boolean") reglages.momentsAction = o.momentsAction;   // Codeur 334
        if (typeof o.momentsFaciles === "boolean") reglages.momentsFaciles = o.momentsFaciles;   // Codeur 337
        if (typeof o.guideSonore === "boolean") reglages.guideSonore = o.guideSonore;
        if (typeof o.cris === "boolean") reglages.cris = o.cris;
        if (["normale", "grande", "tres-grande"].indexOf(o.texte) >= 0) reglages.texte = o.texte;
        if (["lent", "normal", "rapide"].indexOf(o.vitesseTexte) >= 0) reglages.vitesseTexte = o.vitesseTexte;
        if (typeof o.voix === "boolean") reglages.voix = o.voix;
        if (["lente", "normale"].indexOf(o.voixVitesse) >= 0) reglages.voixVitesse = o.voixVitesse;
        if (typeof o.voixNom === "string") reglages.voixNom = o.voixNom.slice(0, 120);
        if (typeof o.mouvementsReduits === "boolean") reglages.mouvementsReduits = o.mouvementsReduits;
        if (typeof o.daltonien === "boolean") reglages.daltonien = o.daltonien;
        if (typeof o.contraste === "boolean") reglages.contraste = o.contraste;
        if (typeof o.texteAere === "boolean") reglages.texteAere = o.texteAere;
        if (typeof o.approche === "boolean") reglages.approche = o.approche;
        if (["proche", "normale", "loin"].indexOf(o.distanceCamera) >= 0) reglages.distanceCamera = o.distanceCamera;
        if (NIVEAUX.indexOf(o.niveauAuto) >= 0 && reglages.qualite === "auto") niveau = o.niveauAuto;
      }
    } catch (e) { /* pas de réglages sauvegardés */ }
    u_bornes();
    if (reglages.qualite !== "auto") niveau = reglages.qualite;
    reglages.densite = PRESETS[niveau].densite;
  }
  function u_bornes() {
    reglages.volumeMusique = Math.max(0, Math.min(1, reglages.volumeMusique));
    reglages.volumeEffets = Math.max(0, Math.min(1, reglages.volumeEffets));
    reglages.sensibilite = Math.max(0.3, Math.min(2.5, reglages.sensibilite));
  }
  function u_ecrire() {
    try {
      var o = {}; for (var k in reglages) o[k] = reglages[k];
      o.niveauAuto = niveau; delete o.densite;
      localStorage.setItem(CLE_REG, JSON.stringify(o));
    } catch (e) { /* pas de sauvegarde possible */ }
  }
  function u_son() {
    if (typeof SONS === "undefined" || !SONS) return;
    try {
      // sons.js n'a qu'un volume général : on le règle sur le plus fort des deux curseurs ;
      // si SONS sait régler séparément (volumeMusique / volumeEffets), on s'en sert.
      var v = Math.max(reglages.volumeMusique, reglages.volumeEffets);
      if (typeof SONS.volumeMusique === "function") {
        SONS.volumeMusique(reglages.volumeMusique);
        if (typeof SONS.volumeEffets === "function") SONS.volumeEffets(reglages.volumeEffets);
      } else if (typeof SONS.volume === "function") SONS.volume(v);
    } catch (e) { /* pas de son */ }
  }

  // ---------- qualité ----------
  window.reglagesEcrire = u_ecrire;   // Codeur 340 : moments-action.js règle « Moments plus faciles » depuis la bulle
  window.niveauQualite = function () { return niveau; };
  window.densiteQualite = function () { return PRESETS[niveau].densite; };
  window.sensibiliteSouris = function () { return reglages.sensibilite; };
  // ---------- vitesse des textes (lent / normal / rapide) ----------
  // vitesseTexteFacteur() : multiplicateur des durées d'affichage (lent 1.7, normal 1, rapide 0.5)
  // ecrireLettres(element, texte) : écrit le texte lettre par lettre ; renvoie { fini(), tout() } (tout() affiche tout d'un coup)
  window.vitesseTexteFacteur = function () { return { lent: 1.7, normal: 1, rapide: 0.5 }[reglages.vitesseTexte] || 1; };
  window.ecrireLettres = function (el, texte) {
    var msLettre = { lent: 45, normal: 18, rapide: 6 }[reglages.vitesseTexte] || 18;
    if (typeof tr === "function") texte = tr(texte);   // Codeur 370 : langue.js (le texte entier est traduit avant d'être écrit lettre par lettre)
    var n = 0, fini = false, minuterie = null, t0 = Date.now();
    function tout() { if (fini) return; fini = true; clearTimeout(minuterie); el.textContent = texte; }
    function pas() {
      if (fini) return;
      n = Math.max(n + 1, Math.floor((Date.now() - t0) / msLettre));   // d'après l'horloge : même si l'écran rame, la vitesse reste la bonne
      if (n >= texte.length) { fini = true; el.textContent = texte; return; }
      el.textContent = texte.slice(0, n);
      minuterie = setTimeout(pas, msLettre);
    }
    if (!texte || msLettre <= 0) { fini = true; el.textContent = texte || ""; } else pas();
    return { fini: function () { return fini; }, tout: tout };
  };
  window.guideSonoreActif = function () { return reglages.guideSonore !== false; };
  window.crisActifs = function () { return reglages.cris !== false; };
  window.mouvementsReduits = function () { return reglages.mouvementsReduits === true; };   // confort : pas de secousses, caméra plus calme, fondus
  window.approcheActive = function () { return reglages.approche !== false; };   // approche.js : les animaux s'écartent si on court (réglage « Approche douce »)
  window.distanceCameraFacteur = function () { return { proche: 0.7, normale: 1, loin: 1.4 }[reglages.distanceCamera] || 1; };   // vue de derrière
  window.axeY = function () { return reglages.inverserY ? -1 : 1; };

  window.appliquerQualite = function (rendu, camera, scene) {
    if (rendu) dernierRendu = rendu;
    if (camera) dernierCam = camera;
    if (scene) derniereScene = scene;
    rendu = dernierRendu; camera = dernierCam; scene = derniereScene;
    var p = PRESETS[niveau];
    reglages.densite = p.densite;
    try {
      if (rendu) {
        if (rendu.setPixelRatio) rendu.setPixelRatio(p.pixelRatio);
        if (rendu.setSize) rendu.setSize(window.innerWidth, window.innerHeight);
        if (rendu.shadowMap && rendu.shadowMap.enabled !== p.ombres) {
          rendu.shadowMap.enabled = p.ombres;
          if (scene && scene.traverse) scene.traverse(function (o) {
            var m = o.material; if (!m) return;
            (Array.isArray(m) ? m : [m]).forEach(function (x) { x.needsUpdate = true; });
          });
        }
      }
      if (camera) {
        if (farBase === null) farBase = camera.far || 450;
        camera.far = Math.max(60, farBase * p.distance);
        if (camera.updateProjectionMatrix) camera.updateProjectionMatrix();
      }
      if (scene && scene.fog) {
        if (!fogBase) fogBase = { near: scene.fog.near, far: scene.fog.far };
        if (typeof fogBase.far === "number") {
          scene.fog.far = Math.max(50, fogBase.far * p.distance);
          if (typeof fogBase.near === "number") scene.fog.near = Math.min(fogBase.near, scene.fog.far * 0.6);
        }
      }
    } catch (e) { /* rendu inattendu : on ignore */ }
    // le reste de ce qui dépend de la qualité suit tout de suite (sans attendre leur relecture périodique)
    try { if (typeof reglerOmbresQualite === "function") reglerOmbresQualite(); } catch (e) { /* ok */ }
    try { if (typeof majQualiteSauvages === "function") majQualiteSauvages(); } catch (e) { /* ok */ }
    return { pixelRatio: p.pixelRatio, ombres: p.ombres, distance: camera ? camera.far : null, densite: p.densite };
  };

  function u_changerNiveau(n) {
    if (n === niveau) return;
    niveau = n; u_ecrire();
    window.appliquerQualite();
    u_aviser("Qualité : " + n);
  }

  window.majQualiteAuto = function (dt) {
    if (!(dt > 0) || dt > 1) return;
    var e = typeof etat === "undefined" ? "pre" : etat;
    if (e === "menu" || e === "chargement") { mesure.t = 0; mesure.n = 0; return; }
    mesure.t += dt; mesure.n++;
    if (mesure.t < 1) return;
    var fps = fpsAffiche = mesure.n / mesure.t;
    mesure.t = 0; mesure.n = 0;
    u_majFps();
    if (reglages.qualite !== "auto") return;
    if (e === "depart") return;
    if (mesure.attente > 0) { mesure.attente--; return; }
    var i = NIVEAUX.indexOf(niveau);
    if (fps < 28 && i > 0) { mesure.attente = 3; mesure.bons = 0; u_changerNiveau(NIVEAUX[i - 1]); }
    else if (fps >= 57 && i < NIVEAUX.length - 1) {
      mesure.bons++;
      if (mesure.bons >= 8) { mesure.bons = 0; mesure.attente = 4; u_changerNiveau(NIVEAUX[i + 1]); }
    } else mesure.bons = 0;
  };

  // ---------- petits outils HTML ----------
  function u_css() {
    if (document.getElementById("u_css")) return;
    var s = document.createElement("style"); s.id = "u_css";
    s.textContent =
      "#u_hamb{position:fixed;top:12px;right:12px;z-index:20;width:46px;height:46px;border-radius:12px;border:none;background:rgba(255,255,255,.94);font-size:24px;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3)}" +
      "#info{top:204px !important}" +
      "#u_fond{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:12px}" +
      "#u_boite{background:rgba(255,255,255,.96);border-radius:16px;padding:20px;max-width:560px;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);color:#1f2a1f;font-size:16px}" +
      "#u_boite h1{margin:0 0 10px;font-size:24px}#u_boite h2{margin:0 0 8px;font-size:19px}" +
      ".u_gros{display:block;width:100%;font:inherit;font-size:17px;font-weight:600;padding:13px 14px;margin:8px 0;border:none;border-radius:12px;background:#f0f3ec;cursor:pointer;text-align:left;color:inherit;min-height:48px}" +
      ".u_gros:hover,.u_gros:focus{outline:3px solid #3f8f3a}.u_gros.u_v{background:#2f7a2b;color:#fff}.u_gros.u_r{background:#c94a3a;color:#fff}.u_gros.u_plusbt{background:#e9eee4;text-align:center;font-weight:700}.u_plus{margin-top:2px}" +
      ".u_gros:disabled{opacity:.6;cursor:default}" +
      ".u_ligne{display:flex;align-items:center;gap:10px;margin:10px 0}.u_ligne label{flex:0 0 150px;font-weight:600}.u_ligne input[type=range]{flex:1;min-height:30px}" +
      ".u_ligne select,.u_ligne input[type=text]{font:inherit;padding:8px;border-radius:8px;border:2px solid #ccd;flex:1;min-width:0}" +
      ".u_ligne input[type=checkbox]{width:26px;height:26px}" +
      ".u_membre{display:flex;align-items:center;gap:6px;background:#f4f6f1;border-radius:12px;padding:8px 10px;margin:6px 0;border:3px solid transparent}" +
      ".u_membre.u_sel{border-color:#3f8f3a}.u_membre .u_nom{flex:1;cursor:pointer;min-width:0}.u_membre button.u_fl{font:inherit;font-size:18px;width:42px;height:42px;border:none;border-radius:10px;background:#fff;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.2)}" +
      ".u_barre{height:8px;background:#ddd;border-radius:4px;overflow:hidden;margin-top:3px}.u_barre>div{height:100%;background:#3f8f3a}" +
      ".u_stats{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 12px;margin:8px 0}" +
      ".u_att{background:#fff;border-radius:10px;padding:6px 10px;margin:5px 0;font-size:15px}.u_att small{opacity:.85;display:block}" +
      ".u_msg{background:#fff7d8;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:15px}" +
      "#u_fps{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:20;background:rgba(0,0,0,.7);color:#fff;font-size:13px;padding:3px 10px;border-radius:8px;pointer-events:none}" +
      "#u_avis{position:fixed;bottom:70px;left:50%;transform:translateX(-50%);z-index:45;background:rgba(0,0,0,.7);color:#fff;padding:8px 14px;border-radius:10px;font-size:14px;pointer-events:none}" +
      "#u_tact{position:fixed;inset:0;z-index:15;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none}" +
      "#u_stick{position:absolute;left:22px;bottom:26px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.22);border:3px solid rgba(255,255,255,.55);pointer-events:auto;touch-action:none}" +
      "#u_pouce{position:absolute;left:32px;top:32px;width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.7);box-shadow:0 2px 6px rgba(0,0,0,.35)}" +
      "#u_regard{position:absolute;right:0;top:70px;width:52%;bottom:150px;pointer-events:auto;touch-action:none}" +
      ".u_bt{position:absolute;width:64px;height:64px;border-radius:50%;border:3px solid rgba(255,255,255,.7);background:rgba(0,0,0,.4);color:#fff;font:700 24px system-ui,sans-serif;pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center}" +
      "#u_rang{position:absolute;right:8px;bottom:122px;display:flex;gap:6px;pointer-events:none}" +
      ".u_pt{width:44px;height:44px;border-radius:12px;border:2px solid rgba(255,255,255,.65);background:rgba(0,0,0,.4);color:#fff;font:700 15px system-ui,sans-serif;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}" +
      ".u_pt small{font-size:9px;font-weight:400;opacity:.85}" +
      "#u_btE{right:26px;bottom:34px;width:78px;height:78px;background:rgba(63,143,58,.75)}#u_btV{right:116px;bottom:34px}" +
      "@media (max-width:560px){#u_stick{left:12px;width:112px;height:112px}#u_pouce{left:23px;top:23px;width:60px;height:60px}}" +   /* Codeur 462 : téléphone en portrait : le rond de marche (140 px, bord droit à 162 px) recouvrait P et B (rangée qui commence à 138 px à 390 px de large, 108 px à 360) : rond de 112 px (bord droit 124 px) ; l'amplitude du pouce (55 px) ne change pas */
      "@media (max-width:380px){.u_pt{width:40px;height:40px}#u_rang{gap:4px}}" +   /* Codeur 462 : à 360 px les 5 boutons P B C M O (216 px au lieu de 244) commencent à 136 px, après le rond */
      "#u_chbarre{width:min(360px,80%);height:12px;background:rgba(255,255,255,.2);border-radius:6px;overflow:hidden}#u_chbarre>div{height:100%;width:0;background:#8fd16a;transition:width .25s}" +
      "#u_chphrase{font-size:15px;opacity:.8;text-align:center;padding:0 16px}" +
      /* taille du texte : zoom sur les fenêtres et les panneaux (jamais sur le jeu 3D ni sur les commandes tactiles) */
      "html.ts-1{--z:1.2}html.ts-2{--z:1.4}" +
      "html[class*=ts-] :is(.fenetre,#oubli,#aide-plein,#u_fond,#k_fond,#mc_fond,.t-fen,.h-fen,.v-fen,#j_fond)>*{zoom:var(--z);max-width:min(100%,760px) !important;max-height:calc((100vh - 24px)/var(--z)) !important;overflow:auto}" +
      "html[class*=ts-] :is(#equipe,#aide,#invite,#info,#mi_cadre,#u_avis,.cs-bulle,#bas-combat,.fiche){zoom:var(--z)}" +
      /* Codeur 152 : fenêtres des modules (xx_fond > xx_boite) avec texte agrandi : même zoom, hauteur max de l'écran visible, contenu qui défile et pied de boutons (xx_nav, 42 % de l'écran au plus, il défile s'il est long) collé en bas : les boutons ne sont jamais coupés */
      "html[class*=ts-] [id$=_fond]>[id$=_boite]{zoom:var(--z);max-height:calc((100vh - 24px)/var(--z)) !important;max-height:calc((100dvh - 24px)/var(--z)) !important;overflow:auto;box-sizing:border-box}" +
      "html[class*=ts-] [id$=_fond]>[id$=_boite]>[class$=_nav]{position:sticky;max-height:calc(48dvh/var(--z));overflow:auto;bottom:-12px;background:inherit;padding:8px 0;z-index:2;box-shadow:0 -6px 8px -6px rgba(0,0,0,.25)}" +
      "html[class*=ts-] [id$=_fond]>[id$=_boite]>[class$=_nav]>button:last-child{position:sticky;bottom:0;z-index:3;box-shadow:0 0 8px 2px rgba(0,0,0,.35)}" +   /* Codeur 159 : le dernier bouton du pied (Fermer) reste visible quand le pied défile (atelier à 360x740 : Fermer était 640 px plus bas) */
      "html[class*=ts-] [id$=_fond]>[id$=_boite]>[class$=_nav]>button{min-height:calc(44px/var(--z,1));padding-top:4px;padding-bottom:4px}" +   /* Codeur 173 (N24-1) : boutons du pied de 44 px réels (et non 48 x zoom = 67) : le pied tient plus souvent sans défiler, donc le dernier bouton (collant) recouvre moins le précédent */
      "@media (max-width:560px),(max-height:520px){html.ts-2 [id$=_fond]>[id$=_boite]>[class$=_nav]>button{font-size:.8em;padding-left:10px;padding-right:10px}html.ts-2 [id$=_fond]>[id$=_boite]>[class$=_nav]{max-height:calc(40dvh/var(--z))}}" +   /* Codeur 177 (N25-5) : en texte très grand sur téléphone, les boutons du pied collant gardent 44 px de haut mais leur texte est à ~1,1 fois la taille normale (0,8 x le zoom de 1,4) : le pied prenait 22 à 50 % de la fenêtre (4 rangées) et cachait le bas du contenu (les 7 couleurs de l'arc, les étapes) tant qu'on ne défilait pas ; Écouter et Fermer tiennent côte à côte */
      /* Codeur 187 (N27-3, N27-4) : écran bas (moins de 450 px de haut, téléphone tourné) en texte agrandi : le pied de boutons n'est plus collant, il défile avec le contenu et reste tout en bas de la fenêtre (le dessin garde toute la hauteur ; la croix de la manette et la touche Tab atteignent toujours les boutons, le focus fait défiler la fenêtre) */
      "@media (max-height:450px){html[class*=ts-] [id$=_fond]>[id$=_boite]>[class$=_nav]{position:static;max-height:none;overflow:visible;box-shadow:none;padding:8px 0 0}html[class*=ts-] [id$=_fond]>[id$=_boite]>[class$=_nav]>button:last-child{position:static;box-shadow:none}html .mg_nav,html .pt_nav,html .pt_nav>button:last-child{position:static}}" +      /* Codeur 196 (N28-3) : portrait en texte agrandi : si le pied collant prendrait plus de 7 % de la hauteur de l'écran (mesuré en JS, u_pieds), la fenêtre reçoit la classe nav-libre : même règle que le Codeur 187, le pied défile avec le contenu et reste tout en bas */
      "html [id$=_fond]>[id$=_boite].nav-libre>[class$=_nav]{position:static;max-height:none;overflow:visible;box-shadow:none;padding:8px 0 0}html [id$=_fond]>[id$=_boite].nav-libre>[class$=_nav]>button:last-child{position:static;box-shadow:none}" +
      "html[class*=ts-] .fm_l{flex-wrap:wrap}html[class*=ts-] .fm_l>button{flex:1 1 100%}" +
      "@media (max-width:560px){html[class*=ts-] #info{display:none !important}}" +
      "#u_boite.u_princ{display:flex;flex-direction:column;overflow:hidden}#u_boite.u_princ>h1,#u_boite.u_princ>img{flex:none}.u_zone{position:relative;flex:1 1 auto;min-height:0;display:flex}.u_liste{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:1fr;gap:0 10px;align-content:start}.u_liste .u_gros{margin:6px 0}.u_pied{flex:none;padding-top:4px}.u_pied .u_gros{margin:6px 0 0}" +
      ".u_encore{position:absolute;left:0;right:0;bottom:0;height:34px;display:none;align-items:flex-end;justify-content:center;pointer-events:none;background:linear-gradient(rgba(255,255,255,0),#fff 85%);font-size:14px;font-weight:700;color:#2f7a2b;padding-bottom:2px}.u_zone.u_suite .u_encore{display:flex}" +
      ".u_pc{float:right;background:#ffe9a8;border-radius:10px;padding:2px 10px;font-size:15px;font-weight:700;white-space:nowrap}" +
      "@media (orientation:landscape) and (max-height:520px){#u_boite.u_princ{max-width:760px;padding:10px 16px}#u_boite.u_princ h1{font-size:20px;margin:0 0 4px}.u_liste{grid-template-columns:1fr 1fr}.u_liste .u_plusbt,.u_liste .u_plus{grid-column:1/-1}.u_liste .u_gros{margin:4px 0;min-height:44px;padding:8px 12px}.u_pied .u_gros{min-height:44px;padding:8px 12px;margin-top:4px}}" +
      "@media (orientation:landscape) and (max-height:520px){#u_boite.u_grille{max-width:760px;padding:10px 16px;display:grid;grid-template-columns:1fr 1fr;gap:0 10px;align-content:start}#u_boite.u_grille>h2{grid-column:1/-1;margin:0 0 4px}#u_boite.u_grille .u_gros{margin:4px 0;min-height:44px;padding:8px 12px}}" +
      "@media (max-width:560px){.u_ligne{flex-wrap:wrap}.u_ligne label{flex:1 0 100%}#u_boite{padding:14px}}";
    document.head.appendChild(s);
  }
  function u_taille() {
    var h = document.documentElement;
    h.classList.remove("ts-1", "ts-2");
    if (reglages.texte === "grande") h.classList.add("ts-1");
    else if (reglages.texte === "tres-grande") h.classList.add("ts-2");
    u_pieds();
  }
  // Codeur 196 : pied collant trop haut (plus de 7 % de l'écran) : la fenêtre passe en pied non collant (classe nav-libre, voir u_css). Mesuré à l'ouverture de chaque fenêtre (le body reçoit les fenêtres), à chaque changement de contenu de la fenêtre, à la rotation et au changement de taille du texte.
  var u_pAtt = false, u_pVus = [];
  function u_pieds1(f) {
    var b = null, nav = null, i, c;
    for (i = 0; i < f.children.length; i++) { c = f.children[i]; if (c.id && /_boite$/.test(c.id)) { b = c; break; } }
    if (!b) return;
    for (i = 0; i < b.children.length; i++) { c = b.children[i]; if (typeof c.className === "string" && /_nav$/.test(c.className)) nav = c; }
    b.classList.remove("nav-libre");
    if (!nav || window.innerHeight <= 450) return;
    var r = nav.getBoundingClientRect();   // texte agrandi sur écran étroit (téléphone en portrait) : seuil de 7 % ; ailleurs : 20 % (le moulage et le pont ont un pied collant même sans agrandir)
    if (r.height > (/ts-/.test(document.documentElement.className) && window.innerWidth <= 560 ? 0.07 : 0.2) * window.innerHeight) b.classList.add("nav-libre");
  }
  function u_pieds() {
    if (u_pAtt) return; u_pAtt = true;
    window.requestAnimationFrame(function () {
      u_pAtt = false;
      try {
        var fs = document.querySelectorAll("body>[id$=_fond]");
        for (var i = 0; i < fs.length; i++) {
          u_pieds1(fs[i]);
          if (u_pVus.indexOf(fs[i]) < 0 && window.MutationObserver) { u_pVus.push(fs[i]); new MutationObserver(u_pieds).observe(fs[i], { childList: true, subtree: true }); }
        }
        u_pVus = u_pVus.filter(function (x) { return document.body.contains(x); });
      } catch (e) { /* la mesure est un confort : jamais d'erreur pour l'enfant */ }
    });
  }
  function u_pieds_init() {
    try {
      if (window.MutationObserver) new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { u_pieds(); return; } }).observe(document.body, { childList: true });
      window.addEventListener("resize", u_pieds);
    } catch (e) { }
  }
  // accessibilité (acces.js a le CSS) : classes sur <html>, rien ne change quand les trois réglages sont sur « Non »
  function u_acces() {
    var h = document.documentElement;
    h.classList.toggle("ac-dalto", reglages.daltonien === true);
    h.classList.toggle("ac-contraste", reglages.contraste === true);
    h.classList.toggle("ac-aere", reglages.texteAere === true);
  }
  function u_el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function u_echapper(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function u_bouton(boite, texte, f, classe, desactive) {
    var b = u_el("button", { "class": "u_gros " + (classe || ""), type: "button" }, texte);
    if (desactive) b.disabled = true;
    b.addEventListener("click", f); boite.appendChild(b); return b;
  }
  var plusOuvert = false;   // Codeur 316 : le bloc « Plus » du menu pause est replié à chaque ouverture
  var avisT = null;
  function u_aviser(t) {
    var a = document.getElementById("u_avis");
    if (!a) { a = u_el("div", { id: "u_avis" }); document.body.appendChild(a); }
    a.textContent = t; a.style.display = "block";
    clearTimeout(avisT); avisT = setTimeout(function () { a.style.display = "none"; }, 1800);
  }
  function u_majFps() {
    var f = document.getElementById("u_fps");
    if (!reglages.fps) { if (f) f.remove(); return; }
    if (!f) { f = u_el("div", { id: "u_fps" }); document.body.appendChild(f); }
    f.textContent = Math.round(fpsAffiche) + " images/s · " + niveau;
  }

  // ---------- fenêtre menu ----------
  window.ouvrirMenu = function () {
    if (fenetre) return;
    u_css();
    etatAvant = typeof etat === "undefined" ? null : etat;
    try { etat = "menu"; } catch (e) { /* etat introuvable */ }
    page = "principal"; messageEquipe = "";
    fenetre = u_el("div", { id: "u_fond" }, '<div id="u_boite"></div>');
    fenetre.addEventListener("pointerdown", function (e) { if (e.target === fenetre) window.fermerMenu(); });
    document.body.appendChild(fenetre);
    window.addEventListener("keydown", u_touche, true);
    window.addEventListener("keyup", u_toucheHaut, true);
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    tact.avancer = 0; tact.tourner = 0;
    u_dessiner();
  };
  // les Réglages seuls, depuis l'écran de démarrage (accueil.js) : « Retour » et Échap ferment la fenêtre
  window.ouvrirReglages = function () {
    if (fenetre) return;
    window.ouvrirMenu(); seulReglages = true; page = "reglages"; u_dessiner();
  };
  window.fermerMenu = function () {
    if (!fenetre) return;
    seulReglages = false;
    window.removeEventListener("keydown", u_touche, true);
    window.removeEventListener("keyup", u_toucheHaut, true);
    fenetre.remove(); fenetre = null;
    try { etat = etatAvant; } catch (e) { /* rien */ }
    u_ecrire();
  };
  function u_toucheHaut(e) { if (fenetre && !(e.target && /INPUT|SELECT/.test(e.target.tagName))) e.stopPropagation(); }
  function u_touche(e) {
    if (!fenetre) return;
    if (page === "touches" && ecoute && e.key !== "Escape") {   // le joueur choisit une touche pour une action
      e.preventDefault(); e.stopPropagation();
      if (e.repeat || /^(Shift|Control|Alt|Meta|AltGraph|CapsLock)$/.test(e.key) && e.key !== "Shift") return;
      var t = TOUCHES.depuisEvenement(e), id = ecoute, r = TOUCHES.verifier(id, t);
      if (r.ok) { TOUCHES.changer(id, t); ecoute = null; conflit = null; infoTouches = "Touche changée : " + TOUCHES.nom(id) + " = " + TOUCHES.k(id) + "."; }
      else if (r.avec) { conflit = { id: id, touche: t, avec: r.avec }; ecoute = null; infoTouches = r.raison; }
      else infoTouches = r.raison;
      u_dessiner();
      return;
    }
    if (e.key === "Escape" && page === "touches") {
      e.preventDefault(); e.stopPropagation();
      if (ecoute) { ecoute = null; infoTouches = ""; } else if (conflit) { conflit = null; infoTouches = ""; } else page = "reglages";
      u_dessiner();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault(); e.stopPropagation();
      if (page !== "principal" && !seulReglages) { page = "principal"; u_dessiner(); } else window.fermerMenu();
      return;
    }
    e.stopPropagation();   // le jeu ne doit pas réagir (les champs de texte gardent leur saisie : on ne bloque pas le défaut)
  }
  function u_boiteVide() { var b = fenetre.firstChild; b.innerHTML = ""; b.className = ""; return b; }
  function u_dessiner() {
    if (!fenetre) return;
    if (page === "equipe") return u_pageEquipe();
    if (page === "reglages") return u_pageReglages();
    if (page === "touches") return u_pageTouches();
    if (page === "nouvelle") return u_pageNouvelle();
    if (page === "aide") return u_pageAide();
    if (page === "amis") return u_pageAmis();
    var b = u_boiteVide(); b.className = "u_princ";
    b.appendChild(u_el("h1", null, "Pause"));
    if (typeof window.photoProfil === "function" && window.photoProfil()) b.appendChild(u_el("img", { src: window.photoProfil(), alt: "Ma photo de profil", style: "width:64px;height:auto;border-radius:10px;border:3px solid #e2b23a;float:right;margin:-44px 0 0 8px" }));
    var fermerPuis = function (f) { return function () { window.fermerMenu(); setTimeout(f, 30); }; };
    // Codeur 365 (évaluation 8, M1) : liste dans une zone qui défile (indice « encore plus bas »), « Reprendre » en pied fixe, 2 colonnes en paysage
    var zone = u_el("div", { "class": "u_zone" }), liste = u_el("div", { "class": "u_liste" }), indice = u_el("div", { "class": "u_encore" }, "\u25BE encore plus bas \u25BE");
    zone.appendChild(liste); zone.appendChild(indice); b.appendChild(zone);
    var pied = u_el("div", { "class": "u_pied" });
    var majIndice = function () { zone.classList.toggle("u_suite", liste.scrollHeight - liste.scrollTop - liste.clientHeight > 6); };
    liste.addEventListener("scroll", majIndice);
    window.u_majIndicePause = majIndice;
    if (!u_dessiner.rz) { u_dessiner.rz = true; window.addEventListener("resize", function () { if (window.u_majIndicePause) setTimeout(window.u_majIndicePause, 50); }); }
    var premier = u_bouton(pied, "Reprendre", window.fermerMenu, "u_v");
    // Codeur 316 (évaluation 1, M4) : menu de débutant, peu de boutons + « Plus » qui déplie le reste (rien ne disparaît)
    // Codeur 336 (évaluation 4, E3) : « Quoi faire ? » remplace Objectifs / Mission rapide / Défis du jour / Grand défi / Journal(s) ; « Plus » = 12 entrées max, l'aide et la partie sont dans « Aide et partie »
    u_bouton(liste, "Équipe", function () { page = "equipe"; u_dessiner(); });
    var PRINCIPAUX = { ouvrirCarnet: 1, ouvrirCarte: 1 };
    var plusBt = null, reste = u_el("div", { id: "u_plus", "class": "u_plus" });
    var pointDefis = (typeof window.defisJourRestants === "function" && window.defisJourRestants() > 0) ? " ●" : "";   // Codeur 331 : un point quand il reste des défis du jour
    var ordre = [["Carnet", "ouvrirCarnet"], ["Carte", "ouvrirCarte"], ["Quoi faire ?" + pointDefis, "ouvrirQuoiFaire"], ["? Pose une question", "ouvrirAideIa"], ["Mes créatures", "ouvrirMesCreatures"], ["Mon personnage", "ouvrirMonPersonnage"], ["Trophées", "ouvrirTrophees"], ["Mon refuge", "ouvrirRefuge"], ["Ma pépinière", "ouvrirPepiniere"], ["Les marées", "ouvrirMaree"], ["\uD83C\uDF81 Récompenses du jour" + ((typeof window.recompenseJourDispo === "function" && window.recompenseJourDispo()) ? " ●" : ""), "ouvrirRecompensesJour"]];   // Codeur 445 : calendrier des récompenses de connexion (recompenses-jour.js)   // Codeur 355 : photos, échange et combat à deux sont dans la page « Photos et amis »
    PRINCIPAUX.ouvrirQuoiFaire = 1; PRINCIPAUX.ouvrirAideIa = 1;   // Codeur 444 : « ? Pose une question » (aide-ia.js) est aussi sur la première page du menu
    ordre.forEach(function (x) {
      if ((x[1] === "ouvrirCombatADeux" || x[1] === "ouvrirEchange") && typeof window.enBalade === "function" && window.enBalade()) return;   // balade tranquille : pas de combat, pas d'échange
      if (typeof window[x[1]] === "function") u_bouton(PRINCIPAUX[x[1]] ? liste : reste, x[0], fermerPuis(function () { window[x[1]](); }));
    });
    u_bouton(liste, "Réglages", function () { page = "reglages"; u_dessiner(); });
    plusBt = u_bouton(liste, plusOuvert ? "Moins ▲" : "Plus ▼", function () { plusOuvert = !plusOuvert; reste.style.display = plusOuvert ? "contents" : "none"; majIndice(); plusBt.textContent = plusOuvert ? "Moins ▲" : "Plus ▼"; plusBt.setAttribute("aria-expanded", plusOuvert ? "true" : "false"); }, "u_plusbt");
    plusBt.setAttribute("aria-expanded", plusOuvert ? "true" : "false"); plusBt.setAttribute("aria-controls", "u_plus");
    reste.style.display = plusOuvert ? "contents" : "none"; liste.appendChild(reste);
    // Codeur 355 : l'échoppe passe en tête de « Plus » ; Viseur / Album / Échange / Combat à deux sont regroupés dans « Photos et amis » (Plus = 9 entrées au plus)
    var echoppe = null;
    if (window.ECHOPPE && typeof window.ECHOPPE.ouvrir === "function") echoppe = u_bouton(reste, "🛒 Échoppe", fermerPuis(function () {
      try { window.ECHOPPE.ouvrir({ retour: function () { window.ouvrirMenu(); plusOuvert = true; page = "principal"; u_dessiner(); } }); } catch (e) { /* échoppe indisponible */ }
    }));
    if (echoppe && typeof partie !== "undefined" && partie && typeof partie.pieces === "number") echoppe.appendChild(u_el("span", { "class": "u_pc" }, "\uD83E\uDE99 " + partie.pieces));   // pastille des pièces
    if (echoppe && reste.firstChild !== echoppe) reste.insertBefore(echoppe, reste.firstChild);
    if (u_amisListe().length) u_bouton(reste, "Photos et amis", function () { page = "amis"; u_dessiner(); });
    u_bouton(reste, "Aide et partie", function () { page = "aide"; u_dessiner(); });
    b.appendChild(pied);
    premier.focus(); majIndice(); setTimeout(majIndice, 60);
  }
  function u_amisListe() {   // Codeur 355 : entrées déplacées hors de « Plus » (rien n'est supprimé)
    var l = [["Viseur photo", "ouvrirViseur"], ["Album photo", "ouvrirAlbumPhotos"], ["Échanger avec un ami", "ouvrirEchange"], ["Combat à deux", "ouvrirCombatADeux"]];
    if (window.DEFI_AMI && typeof window.DEFI_AMI.ouvrir === "function") l.push(["\uD83E\uDD1D Défi d'un ami", "__defiAmi"]);   // Codeur 378
    return l.filter(function (x) {
      if (x[1] === "__defiAmi") return !(typeof window.enBalade === "function" && window.enBalade());
      if ((x[1] === "ouvrirCombatADeux" || x[1] === "ouvrirEchange") && typeof window.enBalade === "function" && window.enBalade()) return false;
      return typeof window[x[1]] === "function";
    });
  }
  function u_pageAmis() {
    var b = u_boiteVide(); b.className = "u_grille";
    b.appendChild(u_el("h2", null, "Photos et amis"));
    var fermerPuis = function (f) { return function () { window.fermerMenu(); setTimeout(f, 30); }; };
    var premier = u_bouton(b, "Retour", function () { page = "principal"; plusOuvert = true; u_dessiner(); }, "u_v");
    u_amisListe().forEach(function (x) { u_bouton(b, x[0], fermerPuis(function () {
      if (x[1] === "__defiAmi") { try { window.DEFI_AMI.ouvrir({ retour: function () { window.ouvrirMenu(); page = "amis"; u_dessiner(); } }); } catch (e) { /* défi indisponible */ } return; }
      window[x[1]]();
    })); });
    premier.focus();
  }
  function u_pageAide() {   // Codeur 336 : les entrées d'aide et de sauvegarde sorties de « Plus »
    var b = u_boiteVide(); b.className = "u_grille";
    b.appendChild(u_el("h2", null, "Aide et partie"));
    var fermerPuis = function (f) { return function () { window.fermerMenu(); setTimeout(f, 30); }; };
    var premier = u_bouton(b, "Retour", function () { page = "principal"; plusOuvert = true; u_dessiner(); }, "u_v");
    if (typeof window.ouvrirDecouverte === "function") u_bouton(b, "Ce que je peux faire", fermerPuis(function () { window.ouvrirDecouverte(); }));   // Codeur 343 : sorti de « Plus »
    if (typeof window.ouvrirAideIllustree === "function") u_bouton(b, "Comment jouer", fermerPuis(function () { window.ouvrirAideIllustree(); }));
    if (typeof window.refaireTutoriel === "function") u_bouton(b, "Refaire le tutoriel", fermerPuis(function () { window.refaireTutoriel(); }));   // Codeur 449 : tutoriel.js, sans toucher à la partie
    u_bouton(b, "Guide", function () { try { window.open("GUIDE.html", "_blank"); } catch (e) { /* rien */ } });   // Codeur 134 : GUIDE.html dans un nouvel onglet
    if (typeof window.ouvrirParents === "function") u_bouton(b, "Pour les parents", fermerPuis(function () { window.ouvrirParents(); }));
    if (typeof window.generiqueDisponible === "function" && window.generiqueDisponible()) u_bouton(b, "Revoir le générique", fermerPuis(function () { window.ouvrirGenerique(false); }));
    u_bouton(b, "Sauvegarder", function () {
      try { if (typeof sauver === "function") sauver(); u_aviser("Partie sauvegardée"); } catch (e) { u_aviser("Sauvegarde impossible"); }
    });
    if (typeof window.ouvrirSauvegardeFichier === "function") u_bouton(b, "Ma partie dans un fichier", fermerPuis(function () { window.ouvrirSauvegardeFichier(); }));
    u_bouton(b, "Nouvelle partie", function () { page = "nouvelle"; u_dessiner(); }, "u_r");
    premier.focus();
  }
  function u_pageNouvelle() {
    var b = u_boiteVide();
    b.appendChild(u_el("h2", null, "Recommencer à zéro ?"));
    b.appendChild(u_el("div", null, "Ta partie actuelle sera effacée pour toujours. Tes réglages sont gardés."));
    u_bouton(b, "Non, retour", function () { page = "principal"; u_dessiner(); }, "u_v");
    u_bouton(b, "Oui, tout effacer", function () {
      try { localStorage.removeItem(typeof CLE !== "undefined" ? CLE : "nouveau-jeu-sauvegarde-1"); } catch (e) { /* rien */ }
      try { location.reload(); } catch (e) { /* rien */ }
    }, "u_r");
  }

  // ---------- réglages ----------
  function u_ligneCurseur(b, titre, cle, min, max, pas, fmt) {
    var l = u_el("div", { "class": "u_ligne" }, '<label>' + titre + '</label>');
    var r = u_el("input", { type: "range", min: min, max: max, step: pas, value: reglages[cle], "data-r": cle });
    var v = u_el("span", { style: "width:48px;text-align:right" }, fmt(reglages[cle]));
    r.addEventListener("input", function () { reglages[cle] = parseFloat(r.value); u_bornes(); v.textContent = fmt(reglages[cle]); u_son(); });
    r.addEventListener("change", u_ecrire);
    l.appendChild(r); l.appendChild(v); b.appendChild(l);
  }
  function u_pageReglages() {
    var b = u_boiteVide();
    b.appendChild(u_el("h2", null, "Réglages"));
    if (typeof LANGUE !== "undefined") {   // Codeur 370 : choix de la langue (langue.js) ; le changement est immédiat
      var ll = u_el("div", { "class": "u_ligne" }, "<label>Langue / Language</label>");
      var sln = u_el("select", { "data-r": "langue", "data-no-tr": "1" }, '<option value="fr">Français</option><option value="en">English</option><option value="es">Español</option>' + (LANGUE.ptVisible && LANGUE.ptVisible() ? '<option value="pt">Português</option>' : ''));   // Codeur 428 : Português seulement si LANGUE.PT_PRET ou ?langue=pt
      sln.value = LANGUE.code;
      sln.addEventListener("change", function () { LANGUE.choisir(sln.value); u_dessiner(); });
      window.addEventListener("langue", function () { if (sln.isConnected) sln.value = LANGUE.code; });   // Codeur 422 : le choix affiché suit toujours la langue réelle
      ll.appendChild(sln); b.appendChild(ll);
    }
    var pc = function (x) { return Math.round(x * 100) + " %"; };
    u_ligneCurseur(b, "Musique", "volumeMusique", 0, 1, 0.05, pc);
    u_ligneCurseur(b, "Effets sonores", "volumeEffets", 0, 1, 0.05, pc);
    u_ligneCurseur(b, "Souris / doigt", "sensibilite", 0.3, 2.5, 0.1, function (x) { return "×" + x.toFixed(1); });
    var l = u_el("div", { "class": "u_ligne" }, "<label>Inverser le haut/bas</label>");
    var c = u_el("input", { type: "checkbox", "data-r": "inverserY" }); c.checked = reglages.inverserY;
    c.addEventListener("change", function () { reglages.inverserY = c.checked; u_ecrire(); });
    l.appendChild(c); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Manette : inverser la caméra</label>");   // Codeur 135 : manette.js
    var smanette = u_el("select", { "data-r": "inverserManette" }, '<option value="non">Non</option><option value="oui">Oui</option>');
    smanette.value = reglages.inverserManette ? "oui" : "non";
    smanette.addEventListener("change", function () { reglages.inverserManette = smanette.value === "oui"; u_ecrire(); });
    l.appendChild(smanette); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Qualité graphique</label>");
    var sq = u_el("select", { "data-r": "qualite" }, '<option value="auto">Automatique</option><option value="basse">Basse</option><option value="moyenne">Moyenne</option><option value="haute">Haute</option>');
    sq.value = reglages.qualite;
    sq.addEventListener("change", function () {
      reglages.qualite = sq.value;
      if (sq.value !== "auto") niveau = sq.value; else { mesure.attente = 3; mesure.bons = 0; }
      u_ecrire(); window.appliquerQualite(); u_dessiner();
    });
    l.appendChild(sq); b.appendChild(l);
    if (reglages.qualite === "auto") b.appendChild(u_el("div", { style: "font-size:14px;opacity:.85;margin:-4px 0 6px" }, "Le jeu mesure sa vitesse et s'ajuste tout seul (niveau actuel : " + niveau + ")."));
    l = u_el("div", { "class": "u_ligne" }, "<label>Images par seconde</label>");
    c = u_el("input", { type: "checkbox", "data-r": "fps" }); c.checked = reglages.fps;
    c.addEventListener("change", function () { reglages.fps = c.checked; u_ecrire(); u_majFps(); });
    l.appendChild(c); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Commandes tactiles</label>");
    var st2 = u_el("select", { "data-r": "tactile" }, '<option value="auto">Automatique</option><option value="oui">Toujours</option><option value="non">Jamais</option>');
    st2.value = reglages.tactile;
    st2.addEventListener("change", function () { reglages.tactile = st2.value; u_ecrire(); u_majTactile(); });
    l.appendChild(st2); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Taille du texte</label>");
    var sx = u_el("select", { "data-r": "texte" }, '<option value="normale">Normale</option><option value="grande">Grande</option><option value="tres-grande">Très grande</option>');
    sx.value = reglages.texte;
    sx.addEventListener("change", function () { reglages.texte = sx.value; u_ecrire(); u_taille(); });
    l.appendChild(sx); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Vitesse des textes</label>");
    var sv = u_el("select", { "data-r": "vitesseTexte" }, '<option value="lent">Lente</option><option value="normal">Normale</option><option value="rapide">Rapide</option>');
    sv.value = reglages.vitesseTexte;
    sv.addEventListener("change", function () { reglages.vitesseTexte = sv.value; u_ecrire(); });
    l.appendChild(sv); b.appendChild(l);
    // lecture à voix haute (voix.js) : grisée si le navigateur n'a pas de voix française
    var vxOk = typeof VOIX !== "undefined" && VOIX.dispo();
    l = u_el("div", { "class": "u_ligne" }, "<label>Lire les textes à voix haute</label>");
    var svx = u_el("select", { "data-r": "voix" }, '<option value="non">Non</option><option value="oui">Oui</option>');
    svx.value = reglages.voix && vxOk ? "oui" : "non"; svx.disabled = !vxOk;
    svx.addEventListener("change", function () {
      reglages.voix = svx.value === "oui"; u_ecrire();
      if (reglages.voix && vxOk) VOIX.lire("Bonjour ! Je peux lire les textes pour toi.", { force: true }); else if (typeof VOIX !== "undefined") VOIX.arreter();
    });
    l.appendChild(svx); b.appendChild(l);
    if (!vxOk) b.appendChild(u_el("div", { "data-r": "voixInfo", style: "font-size:14px;opacity:.85;margin:-4px 0 6px" }, "Ton appareil n'a pas de voix française : cette option ne marche pas ici."));
    else {
      l = u_el("div", { "class": "u_ligne" }, "<label>Vitesse de la voix</label>");
      var svv = u_el("select", { "data-r": "voixVitesse" }, '<option value="lente">Lente</option><option value="normale">Normale</option>');
      svv.value = reglages.voixVitesse; svv.disabled = !reglages.voix;
      svv.addEventListener("change", function () { reglages.voixVitesse = svv.value; u_ecrire(); VOIX.lire("Voilà ma voix.", { force: true }); });
      l.appendChild(svv); b.appendChild(l);
      var vfr = VOIX.voixFr();
      if (vfr.length > 1) {
        l = u_el("div", { "class": "u_ligne" }, "<label>Voix</label>");
        var svn = u_el("select", { "data-r": "voixNom" }, "");
        var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Automatique"; svn.appendChild(o0);
        vfr.forEach(function (v) { var o = document.createElement("option"); o.value = v.name; o.textContent = v.name; svn.appendChild(o); });
        svn.value = reglages.voixNom; svn.disabled = !reglages.voix;
        svn.addEventListener("change", function () { reglages.voixNom = svn.value; u_ecrire(); VOIX.lire("Voilà ma voix.", { force: true }); });
        l.appendChild(svn); b.appendChild(l);
      }
      svx.addEventListener("change", function () { svv.disabled = !reglages.voix; var x = b.querySelector('[data-r="voixNom"]'); if (x) x.disabled = !reglages.voix; });
    }
    l = u_el("div", { "class": "u_ligne" }, "<label>Réduire les mouvements (pas de secousses, caméra plus douce, fondus au lieu de mouvements rapides)</label>");
    var smr = u_el("select", { "data-r": "mouvementsReduits" }, '<option value="non">Non</option><option value="oui">Oui</option>');
    smr.value = reglages.mouvementsReduits ? "oui" : "non";
    smr.addEventListener("change", function () { reglages.mouvementsReduits = smr.value === "oui"; u_ecrire(); });
    l.appendChild(smr); b.appendChild(l);
    [["daltonien", "Couleurs pour daltoniens (symboles ✓ ✗, rayures et couleurs sûres en plus des couleurs)"], ["contraste", "Contraste élevé (panneaux et textes plus nets)"], ["texteAere", "Texte aéré (lettres et lignes plus espacées, police simple)"]].forEach(function (d) {
      var la = u_el("div", { "class": "u_ligne" }, "<label>" + d[1] + "</label>");
      var sa = u_el("select", { "data-r": d[0] }, '<option value="non">Non</option><option value="oui">Oui</option>');
      sa.value = reglages[d[0]] ? "oui" : "non";
      sa.addEventListener("change", function () { reglages[d[0]] = sa.value === "oui"; u_ecrire(); u_acces(); });
      la.appendChild(sa); b.appendChild(la);
    });
    l = u_el("div", { "class": "u_ligne" }, "<label>Approche douce (les animaux s'écartent si tu cours vers eux ; accroupi, tu peux t'approcher plus près)</label>");
    var sap = u_el("select", { "data-r": "approche" }, '<option value="oui">Oui</option><option value="non">Non</option>');
    sap.value = reglages.approche !== false ? "oui" : "non";
    sap.addEventListener("change", function () { reglages.approche = sap.value === "oui"; u_ecrire(); });
    if (typeof ACTIVITES_VISIBLES === "undefined" || ACTIVITES_VISIBLES) { l.appendChild(sap); b.appendChild(l); }   // Codeur 263 : l'approche douce (approche.js) est cachée avec les activités
    l = u_el("div", { "class": "u_ligne" }, "<label>Distance de la caméra (vue de derrière)</label>");
    var sdc = u_el("select", { "data-r": "distanceCamera" }, '<option value="proche">Proche</option><option value="normale">Normale</option><option value="loin">Loin</option>');
    sdc.value = reglages.distanceCamera;
    sdc.addEventListener("change", function () { reglages.distanceCamera = sdc.value; u_ecrire(); });
    l.appendChild(sdc); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Montrer les conseils</label>");
    var sc = u_el("select", { "data-r": "conseils" }, '<option value="oui">Oui</option><option value="non">Non</option>');
    sc.value = reglages.conseils ? "oui" : "non";
    sc.addEventListener("change", function () { reglages.conseils = sc.value === "oui"; reglages.guide = reglages.conseils; sgd.value = sc.value === "oui" ? "oui" : "non"; u_ecrire(); });   // Codeur 451 : conseils et guide = un seul réglage
    l.appendChild(sc); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Guide (Noisette, le petit hérisson qui explique et qui aide)</label>");   // Codeur 451
    var sgd = u_el("select", { "data-r": "guide" }, '<option value="oui">Activé</option><option value="non">Désactivé</option>');
    sgd.value = reglages.guide !== false ? "oui" : "non";
    sgd.addEventListener("change", function () { reglages.guide = sgd.value === "oui"; reglages.conseils = reglages.guide; sc.value = sgd.value; u_ecrire(); });
    l.appendChild(sgd); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Moments d'action en combat (toucher au bon moment pour un Coup parfait ou pour parer)</label>");   // Codeur 334
    var sma = u_el("select", { "data-r": "momentsAction" }, '<option value="oui">Oui</option><option value="non">Non</option>');
    sma.value = reglages.momentsAction !== false ? "oui" : "non";
    sma.addEventListener("change", function () { reglages.momentsAction = sma.value === "oui"; u_ecrire(); });
    l.appendChild(sma); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Moments plus faciles (le bon moment dure plus longtemps)</label>");   // Codeur 337
    var smf = u_el("select", { "data-r": "momentsFaciles" }, '<option value="non">Non</option><option value="oui">Oui</option>');
    smf.value = reglages.momentsFaciles === true ? "oui" : "non";
    smf.addEventListener("change", function () { reglages.momentsFaciles = smf.value === "oui"; u_ecrire(); });
    l.appendChild(smf); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Guide sonore (petit son près d'une créature rare, d'un objet caché ou d'un panneau)</label>");
    var sg = u_el("select", { "data-r": "guideSonore" }, '<option value="oui">Oui</option><option value="non">Non</option>');
    sg.value = reglages.guideSonore ? "oui" : "non";
    sg.addEventListener("change", function () { reglages.guideSonore = sg.value === "oui"; u_ecrire(); });
    l.appendChild(sg); b.appendChild(l);
    l = u_el("div", { "class": "u_ligne" }, "<label>Cris des créatures (petits cris doux quand on approche, en combat, à la capture)</label>");
    var scr = u_el("select", { "data-r": "cris" }, '<option value="oui">Oui</option><option value="non">Non</option>');
    scr.value = reglages.cris !== false ? "oui" : "non";
    scr.addEventListener("change", function () { reglages.cris = scr.value === "oui"; u_ecrire(); if (reglages.cris && typeof SONS !== "undefined" && SONS) { try { SONS.cri("Tisonnet", { contexte: "capture" }); } catch (e) { /* rien */ } } });
    l.appendChild(scr); b.appendChild(l);
    if (typeof partie !== "undefined" && partie && !seulReglages) {
      l = u_el("div", { "class": "u_ligne" }, "<label>Mode de jeu</label>");
      var sm = u_el("select", { "data-r": "mode" }, '<option value="aventure">Aventure</option><option value="balade">Balade tranquille</option>');
      sm.value = partie.mode === "balade" ? "balade" : "aventure";
      sm.addEventListener("change", function () {
        partie.mode = sm.value === "balade" ? "balade" : "aventure";
        if (typeof window.majModeBalade === "function") window.majModeBalade();
        u_dessiner();
      });
      l.appendChild(sm); b.appendChild(l);
      b.appendChild(u_el("div", { style: "font-size:14px;opacity:.85;margin:-4px 0 6px" }, partie.mode === "balade" ? "Balade tranquille : aucun combat, on observe, on photographie, on cueille et on aide les habitants. Tu gardes tout en repassant en Aventure." : "Aventure : combats, captures et défis. Choisis « Balade tranquille » pour jouer sans combat."));
    }
    u_bouton(b, "Touches du clavier", function () { ecoute = null; conflit = null; infoTouches = ""; page = "touches"; u_dessiner(); });
    u_bouton(b, "Retour", function () { u_ecrire(); if (seulReglages) { window.fermerMenu(); return; } page = "principal"; u_dessiner(); }, "u_v");
  }

  // ---------- touches du clavier (touches.js) ----------
  function u_pageTouches() {
    var b = u_boiteVide();
    b.appendChild(u_el("h2", null, "Touches"));
    var intro = u_el("div", { style: "font-size:14px;opacity:.9;margin:0 0 8px" });
    intro.textContent = "Choisis une action, puis appuie sur la touche que tu veux. Échap ouvre toujours le menu, H ouvre l'aide.";
    b.appendChild(intro);
    var rangP = u_el("div", { "class": "u_ligne", style: "flex-wrap:wrap;margin:6px 0" });
    var actuel = TOUCHES.presetActuel();
    [["defaut", "Par défaut"], ["fleches", "Flèches"], ["gaucher", "Gaucher"]].forEach(function (x) {
      var bt = u_el("button", { type: "button", "class": "u_gros" + (actuel === x[0] ? " u_v" : ""), "data-preset": x[0], style: "flex:1 1 30%;width:auto;text-align:center;margin:2px 0" });
      bt.textContent = x[1];
      bt.addEventListener("click", function () { TOUCHES.preset(x[0]); ecoute = null; conflit = null; infoTouches = "Réglage « " + x[1] + " » choisi."; u_dessiner(); });
      rangP.appendChild(bt);
    });
    b.appendChild(rangP);
    if (page === "touches" && actuel === "gaucher") b.appendChild(u_el("div", { style: "font-size:14px;opacity:.85;margin:0 0 6px" }, "Gaucher : se déplacer avec I J K L, les actions sous la main droite."));
    if (infoTouches) { var m = u_el("div", { "class": "u_msg", role: "status" }); m.textContent = infoTouches; b.appendChild(m); }
    if (conflit) {
      var cf = u_el("div", { "class": "u_msg", "data-conflit": "1" });
      cf.appendChild(document.createTextNode("Veux-tu échanger les deux touches ? « " + TOUCHES.nom(conflit.id) + " » prendrait " + TOUCHES.etiquette(conflit.touche) + " et « " + TOUCHES.nom(conflit.avec) + " » prendrait " + TOUCHES.k(conflit.id) + "."));
      b.appendChild(cf);
      var c0 = conflit;
      u_bouton(b, "Échanger", function () { TOUCHES.echanger(c0.id, c0.touche); conflit = null; infoTouches = "Touches échangées."; u_dessiner(); }, "u_v").setAttribute("data-conflit-oui", "1");
      u_bouton(b, "Annuler", function () { conflit = null; infoTouches = ""; u_dessiner(); }).setAttribute("data-conflit-non", "1");
    }
    TOUCHES.ACTIONS.forEach(function (a) {
      if (typeof ACTIVITES_VISIBLES !== "undefined" && !ACTIVITES_VISIBLES && (a.id === "accroupi" || a.id === "boussole" || a.id === "ciel")) return;   // Codeur 263 : touches des activités cachées (approche douce, boussole, nuages)
      var bt = u_el("button", { type: "button", "class": "u_gros" + (ecoute === a.id ? " u_v" : ""), "data-action": a.id, style: "display:flex;align-items:center;gap:10px;justify-content:space-between;margin:4px 0" });
      var n = u_el("span", { style: "flex:1;min-width:0" }); n.textContent = a.nom;
      var kc = u_el("span", { style: "flex:0 0 auto;min-width:64px;text-align:center;padding:6px 10px;border-radius:8px;background:" + (ecoute === a.id ? "rgba(255,255,255,.25)" : "#fff") + ";font-weight:800;box-shadow:0 1px 3px rgba(0,0,0,.25)" });
      kc.textContent = ecoute === a.id ? "Appuie sur une touche…" : TOUCHES.k(a.id);
      bt.appendChild(n); bt.appendChild(kc);
      bt.addEventListener("click", function () { ecoute = a.id; conflit = null; infoTouches = ""; u_dessiner(); });
      b.appendChild(bt);
    });
    if (ecoute) { var ec = u_el("div", { "class": "u_msg" }); ec.textContent = "Appuie sur la nouvelle touche pour « " + TOUCHES.nom(ecoute) + " ». Échap pour annuler."; b.appendChild(ec); }
    u_bouton(b, "Remettre par défaut", function () { TOUCHES.defaut(); ecoute = null; conflit = null; infoTouches = "Touches remises par défaut."; u_dessiner(); }, "u_r").setAttribute("data-defaut", "1");
    u_bouton(b, "Retour", function () { ecoute = null; conflit = null; infoTouches = ""; page = "reglages"; u_dessiner(); }, "u_v");
  }

  // ---------- équipe ----------
  function u_stats(c) {
    try { if (typeof stats === "function") return stats(c); } catch (e) { /* rien */ }
    return null;
  }
  function u_nomC(c) { return typeof nomAffiche === "function" ? nomAffiche(c) : (c.surnom || c.nom); }
  function u_pageEquipe() {
    var b = u_boiteVide();
    var eq = (typeof partie !== "undefined" && partie && partie.equipe) || [];
    b.appendChild(u_el("h2", null, "Ton équipe"));
    if (!eq.length) b.appendChild(u_el("div", null, "Aucune créature pour le moment."));
    choisie = Math.max(0, Math.min(choisie, eq.length - 1));
    eq.forEach(function (c, i) {
      var st = u_stats(c), max = st ? st.pv : Math.max(1, c.pv);
      var m = u_el("div", { "class": "u_membre" + (i === choisie ? " u_sel" : "") });
      var n = u_el("div", { "class": "u_nom" }, "<b>" + u_echapper(u_nomC(c)) + "</b> niv. " + c.niv + " <small>" + u_echapper(c.surnom ? c.nom : "") + "</small>" +
        '<div class="u_barre"><div style="width:' + Math.max(0, Math.min(100, 100 * c.pv / max)) + '%"></div></div><small>' + c.pv + " / " + max + " PV</small>");
      n.addEventListener("click", function () { choisie = i; messageEquipe = ""; u_dessiner(); });
      m.appendChild(n);
      var h = u_el("button", { type: "button", "class": "u_fl", "aria-label": "Monter" }, "↑"); h.disabled = i === 0;
      h.addEventListener("click", function () { u_echanger(eq, i, i - 1); });
      var d = u_el("button", { type: "button", "class": "u_fl", "aria-label": "Descendre" }, "↓"); d.disabled = i === eq.length - 1;
      d.addEventListener("click", function () { u_echanger(eq, i, i + 1); });
      m.appendChild(h); m.appendChild(d); b.appendChild(m);
    });
    var c = eq[choisie];
    if (c) {
      var det = u_el("div", { "class": "u_membre", style: "display:block;border-color:transparent" });
      det.appendChild(u_el("h2", null, u_echapper(u_nomC(c)) + (c.surnom ? " <small>(" + u_echapper(c.nom) + ")</small>" : "")));
      var st = u_stats(c);
      var f = typeof FICHE !== "undefined" ? FICHE[c.nom] : null;
      var texte = "<div>Niveau " + c.niv + (f && f.element ? " · " + u_echapper((f.elements || [f.element]).join(" + ")) : "") + "</div>";
      if (st) texte += '<div class="u_stats"><span>PV : ' + c.pv + " / " + st.pv + "</span><span>Attaque : " + st.attaque + "</span><span>Défense : " + st.defense + "</span><span>Vitesse : " + st.vitesse + "</span></div>";
      if (typeof c.trophees === "number" && c.trophees > 0) texte += "<div>Trophées d'arène : " + Math.floor(c.trophees) + "</div>";
      if (typeof humeur === "function") { try { texte += "<div>Humeur : " + humeur(c) + (typeof c.amitie === "number" ? " · amitié " + c.amitie : "") + "</div>"; } catch (e) { /* rien */ } }
      det.appendChild(u_el("div", null, texte));
      if (typeof vue3DBouton === "function") vue3DBouton(det, c, "u_gros", "u_voir3d");   // Codeur 308 : vue-3d.js
      (c.attaques || []).forEach(function (a) {
        var nom = typeof a === "string" ? a : a && a.nom;
        var at = typeof ATTAQUES !== "undefined" ? ATTAQUES[nom] : null;
        det.appendChild(u_el("div", { "class": "u_att" }, "<b>" + u_echapper(nom) + "</b>" + (at ? " · " + u_echapper(at.element) + " · puissance " + (at.puissance || "—") + " · précision " + (at.precision || "—") + "<small>" + u_echapper(at.texte || "") + "</small>" : "")));
      });
      if (typeof donnerSurnom === "function") {
        var l = u_el("div", { "class": "u_ligne" });
        var t = u_el("input", { type: "text", maxlength: "12", placeholder: "Surnom (12 lettres)", id: "u_surnom" });
        t.value = c.surnom || "";
        var ok = u_el("button", { type: "button", "class": "u_gros", style: "width:auto;margin:0", id: "u_surnom_ok" }, "Valider");
        ok.addEventListener("click", function () {
          var s = donnerSurnom(c, t.value);
          messageEquipe = s ? "Nouveau surnom : " + s + " !" : "Le surnom est effacé.";
          if (typeof sauver === "function") sauver(); u_dessiner();
        });
        t.addEventListener("keydown", function (e) { if (e.key === "Enter") ok.click(); });
        l.appendChild(t); l.appendChild(ok); det.appendChild(l);
      }
      if (typeof nourrir === "function" && typeof calin === "function") {
        var fruits = (typeof partie !== "undefined" && partie.objets && partie.objets.fruit) || 0;
        u_bouton(det, "Donner un fruit (" + fruits + ")", function () {
          if (!(partie.objets && partie.objets.fruit > 0)) { messageEquipe = "Tu n'as plus de fruit."; return u_dessiner(); }
          var r = nourrir(c, "Pomme");
          if (r.ok) partie.objets.fruit--;
          messageEquipe = r.message + (r.soin ? " (+" + r.soin + " PV)" : ""); if (typeof sauver === "function") sauver(); u_dessiner();
        }, "", fruits <= 0);
        u_bouton(det, "Faire un câlin", function () {
          var r = calin(c); messageEquipe = r.message; if (r.ok && typeof sauver === "function") sauver(); u_dessiner();
        });
      }
      if (typeof ACCESSOIRES !== "undefined" && typeof equiper === "function") {
        var la = u_el("div", { "class": "u_ligne" }, "<span>Accessoire&nbsp;:</span>");
        var sa = u_el("select", { id: "u_accessoire" }, '<option value="">aucun</option>' + ACCESSOIRES.map(function (x) { return '<option value="' + x.id + '"' + (c.accessoire === x.id ? " selected" : "") + ">" + u_echapper(x.nom) + "</option>"; }).join(""));
        sa.addEventListener("change", function () {
          equiper(c, sa.value || null); messageEquipe = sa.value ? "Quel beau look !" : "Accessoire retiré.";
          if (typeof sauver === "function") sauver(); try { if (typeof majCompagnon === "function") majCompagnon(); } catch (e) { /* rien */ } u_dessiner();
        });
        la.appendChild(sa); det.appendChild(la);
      }
      if (typeof OBJETS_TENUS !== "undefined" && typeof tenirObjet === "function") {
        var lo = u_el("div", { "class": "u_ligne" }, "<span>Objet tenu&nbsp;:</span>");
        var stock = (partie && partie.objetsTenus) || {};
        var dispo = Object.keys(OBJETS_TENUS).filter(function (n) { return c.objetTenu === n || (stock[n] || 0) > 0; });
        var so = u_el("select", { id: "u_objet_tenu" }, '<option value="">aucun</option>' + dispo.map(function (n) { return '<option value="' + u_echapper(n) + '"' + (c.objetTenu === n ? " selected" : "") + ">" + u_echapper(n) + (c.objetTenu === n ? "" : " (" + stock[n] + ")") + "</option>"; }).join(""));
        if (!dispo.length) lo.appendChild(u_el("small", {}, "&nbsp;aucun en poche : la boutique en vend"));
        so.addEventListener("change", function () {
          if (c.objetTenu) stock[c.objetTenu] = (stock[c.objetTenu] || 0) + 1;      // l'ancien objet revient dans la poche
          if (so.value) { stock[so.value] = Math.max(0, (stock[so.value] || 0) - 1); }
          tenirObjet(c, so.value || null); messageEquipe = so.value ? so.value + " : " + OBJETS_TENUS[so.value].texte : "Objet rendu."; if (typeof sauver === "function") sauver(); u_dessiner();
        });
        lo.appendChild(so); det.appendChild(lo);
      }
      if (messageEquipe) det.appendChild(u_el("div", { "class": "u_msg" }, u_echapper(messageEquipe)));
      b.appendChild(det);
    }
    u_bouton(b, "Retour", function () { page = "principal"; u_dessiner(); }, "u_v");
  }
  function u_echanger(eq, i, j) {
    if (j < 0 || j >= eq.length) return;
    var t = eq[i]; eq[i] = eq[j]; eq[j] = t; choisie = j;
    if (typeof sauver === "function") sauver();
    try { if (typeof majEquipe === "function") majEquipe(); if (typeof majCompagnon === "function") majCompagnon(); } catch (e) { /* rien */ }
    u_dessiner();
  }

  // ---------- chargement ----------
  var phraseT = null, phraseI = 0;
  function u_pretCharg() {
    u_css();
    var c = document.getElementById("chargement");
    if (!c) {
      c = u_el("div", { id: "chargement", style: "position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#1d2b1f;color:#fff;font-size:22px" }, "Chargement…");
      document.body.appendChild(c);
    }
    if (!document.getElementById("u_chbarre")) {
      c.appendChild(u_el("div", { id: "u_chbarre" }, "<div></div>"));
      c.appendChild(u_el("div", { id: "u_chphrase" }, PHRASES[phraseI % PHRASES.length]));
      if (typeof SAVAIS !== "undefined") c.appendChild(SAVAIS.creer("u_chsav"));
      if (!document.getElementById("chargement-texte")) c.appendChild(u_el("small", { id: "chargement-texte" }, ""));
    }
    return c;
  }
  window.afficherChargement = function (texte, p) {
    var c = u_pretCharg();
    c.classList.remove("cache"); c.style.display = "flex";
    var t = document.getElementById("chargement-texte");
    if (t && texte != null) t.textContent = texte;
    var barre = document.querySelector("#u_chbarre > div");
    if (barre && typeof p === "number") barre.style.width = Math.max(0, Math.min(1, p)) * 100 + "%";
    if (!phraseT) phraseT = setInterval(function () {
      phraseI++; var e = document.getElementById("u_chphrase"); if (e) e.textContent = PHRASES[phraseI % PHRASES.length];
    }, 2600);
  };
  window.cacherChargement = function () {
    clearInterval(phraseT); phraseT = null;
    var c = document.getElementById("chargement");
    if (c) { c.classList.add("cache"); c.style.display = "none"; }
  };

  // ---------- commandes tactiles ----------
  function u_estTactile() {
    if (reglages.tactile === "oui") return true;
    if (reglages.tactile === "non") return false;
    return ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0;
  }
  window.estTactile = u_estTactile;   // Codeur 159 : les textes disent « touche » au lieu de « Espace ou clic » quand les commandes tactiles sont là
  var BOUTON_ACTION = { e: "agir", v: "vue", l: "album", p: "photo", b: "vehicule", c: "carnet", m: "carte", o: "objectifs" };
  function u_toucheVirtuelle(k, bas) {
    if (BOUTON_ACTION[k] && window.TOUCHES) k = TOUCHES.cle(BOUTON_ACTION[k]);   // le bouton envoie la touche que le joueur a choisie pour cette action
    try { window.dispatchEvent(new KeyboardEvent(bas ? "keydown" : "keyup", { key: k, bubbles: true })); } catch (e) { /* rien */ }
  }
  function u_majTactile() {
    if (!racineTactile) return;
    var e = typeof etat === "undefined" ? "pre" : etat;
    racineTactile.style.display = u_estTactile() && e === "pre" ? "block" : "none";
    var bl = document.getElementById("u_btL");
    if (bl) bl.style.display = (typeof grotteActive !== "undefined" && grotteActive) ? "flex" : "none";
    var h = document.getElementById("u_hamb");
    if (h) h.style.display = e === "pre" ? "block" : "none";
    u_etiquettesTactiles();
  }
  // les boutons tactiles montrent la touche que le joueur a choisie pour chaque action (la même que dans les textes d'aide)
  function u_etiquettesTactiles() {
    if (!racineTactile || !window.TOUCHES) return;
    var liste = [[document.getElementById("u_btE"), "agir"], [document.getElementById("u_btV"), "vue"]];
    racineTactile.querySelectorAll(".u_pt[data-k]").forEach(function (bt) { var a = BOUTON_ACTION[bt.getAttribute("data-k")]; if (a) liste.push([bt, a]); });
    liste.forEach(function (x) {
      var bt = x[0]; if (!bt) return;
      var t = TOUCHES.k(x[1]), n = bt.firstChild;
      if (n && n.nodeType === 3) { if (n.nodeValue !== t) n.nodeValue = t; }
      else if (!bt.querySelector("small") && bt.textContent !== t) bt.textContent = t;
    });
  }
  function u_creerTactile() {
    if (racineTactile) return;
    var r = racineTactile = u_el("div", { id: "u_tact" });
    r.style.display = "none";
    r.innerHTML = '<div id="u_stick"><div id="u_pouce"></div></div><div id="u_regard"></div>' +
      '<div class="u_bt" id="u_btV">V</div><div class="u_bt" id="u_btE">E</div>' +
      '<div id="u_rang"><div class="u_pt" id="u_btL" data-k="l" style="display:none">L<small>lampe</small></div><div class="u_pt" data-k="p">P<small>photo</small></div><div class="u_pt" data-k="b">B<small>véhicule</small></div>' +
      '<div class="u_pt" data-k="c">C<small>carnet</small></div><div class="u_pt" data-k="m">M<small>carte</small></div><div class="u_pt" data-k="o">O<small>objectifs</small></div></div>';
    document.body.appendChild(r);
    var stick = r.querySelector("#u_stick"), pouce = r.querySelector("#u_pouce"), zone = r.querySelector("#u_regard");
    var idS = null, idR = null, lx = 0, ly = 0, R = 55;
    function pousser(e) {
      var rc = stick.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      pouce.style.transform = "translate(" + dx + "px," + dy + "px)";
      var nx = dx / R, ny = dy / R;
      tact.avancer = Math.abs(ny) < 0.15 ? 0 : -ny;       // vers le haut = avancer
      tact.tourner = Math.abs(nx) < 0.15 ? 0 : -nx;       // vers la gauche = tourner à gauche (+ comme jeu.js)
    }
    function lacher() { idS = null; tact.avancer = 0; tact.tourner = 0; pouce.style.transform = ""; }
    stick.addEventListener("pointerdown", function (e) { idS = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } pousser(e); e.preventDefault(); });
    stick.addEventListener("pointermove", function (e) { if (e.pointerId === idS) pousser(e); });
    stick.addEventListener("pointerup", function (e) { if (e.pointerId === idS) lacher(); });
    stick.addEventListener("pointercancel", function (e) { if (e.pointerId === idS) lacher(); });
    zone.addEventListener("pointerdown", function (e) { idR = e.pointerId; lx = e.clientX; ly = e.clientY; try { zone.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } e.preventDefault(); });
    zone.addEventListener("pointermove", function (e) {
      if (e.pointerId !== idR) return;
      tact.lx += (e.clientX - lx) * 0.006 * reglages.sensibilite;
      tact.ly += (e.clientY - ly) * 0.004 * reglages.sensibilite * (reglages.inverserY ? -1 : 1);
      lx = e.clientX; ly = e.clientY;
    });
    var finR = function (e) { if (e.pointerId === idR) idR = null; };
    zone.addEventListener("pointerup", finR); zone.addEventListener("pointercancel", finR);
    // Codeur 154 : « clic fantôme ». Le bouton E ouvre une fenêtre dès le doigt posé ; le clic qui suit la levée du doigt tombait alors sur le bouton de la fenêtre
    // placé sous le doigt (téléphone : « Noter la saison », « Réparer : le camion », « Lire : la vie d'une abeille » se déclenchaient tout seuls). On avale les clics
    // jusqu'à 450 ms après la levée du doigt qui a touché un bouton virtuel.
    var gelClic = 0, gelStamp = -1e9, gelId = null;   // un seul clic avalé : soit dans les 450 ms, soit tout près (400 ms) de l'heure du doigt levé (l'heure de l'événement résiste à une image lente)
    // Codeur 161 : seul le clic du MÊME doigt est avalé (un 2e doigt qui touche un bouton de fenêtre pendant que le 1er garde E appuyé passe), et un nouveau doigt posé
    // après la levée annule le gel (un tap voulu dans les 450 ms passe, même si le doigt glissé hors du bouton n'a jamais produit de clic).
    window.addEventListener("pointerdown", function (e) { if (gelClic !== Infinity && e.pointerId !== gelId) { gelClic = 0; gelStamp = -1e9; } }, true);
    window.addEventListener("click", function (e) {
      if (e.pointerId != null && gelId !== null && e.pointerId !== gelId) return;
      if (performance.now() < gelClic || (e.timeStamp - gelStamp >= -50 && e.timeStamp - gelStamp < 400)) { gelClic = 0; gelStamp = -1e9; e.stopPropagation(); e.preventDefault(); }
    }, true);
    var u_gel = function (ev) {
      gelClic = Infinity; gelId = ev && ev.pointerId != null ? ev.pointerId : null;
      var fin = function (e) { if (gelId !== null && e && e.pointerId !== gelId) return; gelClic = performance.now() + 450; gelStamp = e && e.timeStamp ? e.timeStamp : -1e9; window.removeEventListener("pointerup", fin, true); window.removeEventListener("pointercancel", fin, true); };
      window.addEventListener("pointerup", fin, true); window.addEventListener("pointercancel", fin, true);
      setTimeout(function () { if (gelClic === Infinity) gelClic = 0; }, 4000);
    };
    [["u_btE", "e"], ["u_btV", "v"]].forEach(function (x) {
      var bt = r.querySelector("#" + x[0]);
      bt.addEventListener("pointerdown", function (e) { e.preventDefault(); u_gel(e); u_toucheVirtuelle(x[1], true); setTimeout(function () { u_toucheVirtuelle(x[1], false); }, 80); });
    });
    r.querySelectorAll(".u_pt").forEach(function (bt) {
      bt.addEventListener("pointerdown", function (e) { e.preventDefault(); u_gel(e); var k = bt.getAttribute("data-k"); u_toucheVirtuelle(k, true); setTimeout(function () { u_toucheVirtuelle(k, false); }, 80); });
    });
    setInterval(u_majTactile, 250);
  }
  // cap += regarderX : glisser vers la droite fait baisser le cap chez jeu.js (cap -= movementX * k), d'où le signe
  window.commandesTactiles = function () {
    var o = { avancer: tact.avancer, tourner: tact.tourner, regarderX: -tact.lx, regarderY: tact.ly };
    tact.lx = 0; tact.ly = 0;
    return o;
  };

  // ---------- démarrage ----------
  window.initMenu = function () {
    if (initFait) return;
    initFait = true;
    u_lire(); u_css(); u_taille(); u_acces(); u_pieds_init();
    var h = u_el("button", { id: "u_hamb", type: "button", "aria-label": "Menu" }, "☰");
    h.addEventListener("click", function (e) {
      e.stopPropagation();
      var s = typeof etat === "undefined" ? "pre" : etat;
      if (s === "pre") window.ouvrirMenu();
    });
    document.body.appendChild(h);
    // l'état est lu AVANT les autres fenêtres (carte, tour, histoire…) : si l'une d'elles se ferme avec Échap, le menu ne s'ouvre pas en même temps
    var etatAuDebut = null;
    window.addEventListener("keydown", function (e) { etatAuDebut = typeof etat === "undefined" ? null : etat; }, true);
    window.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || fenetre || e.defaultPrevented) return;
      if (etatAuDebut === "pre" && typeof etat !== "undefined" && etat === "pre") { e.preventDefault(); window.ouvrirMenu(); }
    });
    u_creerTactile(); u_majTactile(); u_majFps();
    u_son();
    window.addEventListener("pointerdown", u_son, { once: true });
    window.appliquerQualite();
  };
})();
