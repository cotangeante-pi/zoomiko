// dessin.js : Mon cahier de dessins (Codeur 155). Onglet « Dessiner » du carnet : un canvas, un modèle (une fiche déjà vue), une galerie de 12 dessins au plus.
// Globales : dessinHtml(), dessinMonter(zone), dessinEchap(), dessinsGardes(p), dessinsLire(p). Besoin de : partie, sauver, CLE, CREATURES, FICHES, pastille, k_etat (carnet.js).
// Sauvegarde : partie.dessins = { v: 1, liste: [{ id, img, modele, jour }] } ; img = petite image 256x192 (PNG, sinon WebP ou JPEG si elle est trop lourde),
// 12 dessins au plus, 36 000 caractères par image et 300 000 au total (environ 220 Ko). Rien n'est envoyé : tout reste dans le navigateur ; « Enregistrer l'image » fait un téléchargement local.
"use strict";
(function () {
  var MAX = 12, MAX_IMG = 36000, MAX_TOTAL = 300000, LW = 512, LH = 384, SW = 256, SH = 192, MAX_TRAITS = 400, MAX_PTS = 1500;
  var COULEURS = [["Noir", "#222222"], ["Gris", "#8a8f94"], ["Rouge", "#e0342b"], ["Orange", "#f28a1c"], ["Jaune", "#f7d23a"], ["Vert", "#3aa63f"], ["Bleu", "#2d6fd6"], ["Violet", "#8a4fc9"], ["Rose", "#f59bc0"], ["Marron", "#8b5a2b"]];
  var TAILLES = [["Fin", 3], ["Moyen", 8], ["Gros", 16]];
  var traits = [], couleur = 0, taille = 1, gomme = false, modele = "", message = "", zone = null, canvas = null, ctx = null, courant = null, mode = "libre", frot = null, ouvert = null; // mode : « libre » ou « frot » (frottage, Codeur 165) ; ouvert : fenêtre de zoom ou de confirmation

  function jour() { try { return new Date().toISOString().slice(0, 10); } catch (e) { return ""; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- sauvegarde : lue et vérifiée à chaque fois ----------
  function imgOk(s) { return typeof s === "string" && s.length > 40 && s.length <= MAX_IMG && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(s); }
  function dessinsLire(p) {
    var d = p && p.dessins, res = [], total = 0;
    if (d && typeof d === "object" && Array.isArray(d.liste)) {
      d.liste.forEach(function (x) {
        if (res.length >= MAX || !x || typeof x !== "object" || !imgOk(x.img) || total + x.img.length > MAX_TOTAL) return;
        total += x.img.length;
        res.push({ id: typeof x.id === "string" ? x.id.slice(0, 24) : "d" + res.length + Math.random().toString(36).slice(2, 6), img: x.img,
          modele: typeof x.modele === "string" ? x.modele.slice(0, 60) : "", jour: typeof x.jour === "string" ? x.jour.slice(0, 10) : "" });
      });
    }
    return res;
  }
  function dessinsGardes(p) { try { return dessinsLire(p).length; } catch (e) { return 0; } }
  function ecrire(liste) { // renvoie false si le stockage refuse (on remet l'ancien état)
    var avant = partie.dessins;
    partie.dessins = { v: 1, liste: liste };
    try { localStorage.setItem(CLE, JSON.stringify(partie)); } catch (e) { partie.dessins = avant; return false; }
    return true;
  }
  function taillePrise(liste) { return liste.reduce(function (n, x) { return n + x.img.length; }, 0); }

  // ---------- modèles : les fiches déjà vues ----------
  function vues() {
    try { return CREATURES.filter(function (c) { return typeof k_etat === "function" ? k_etat(c.nom) >= 1 : false; }); } catch (e) { return []; }
  }
  function phrase(c) {
    var f = (typeof FICHES !== "undefined" && (FICHES[c.nom] || (c.evolue_de && FICHES[formeDeBase(c.nom)]))) || {};
    return (c.apparence ? "Elle ressemble à : " + c.apparence + "." : "") + (f.habitat ? " Où elle vit : " + f.habitat.replace(/\.$/, "") + "." : "");
  }
  function modeleHtml() {
    var v = vues();
    if (!v.length) return '<p class="ds_note">Tu n\'as pas encore vu de créature. Dessine ce que tu veux : ton jardin, un nuage, un oiseau !</p>';
    var c = v.filter(function (x) { return x.nom === modele; })[0];
    return '<label class="ds_lab" for="ds_mod">Choisis un modèle (une fiche déjà vue)</label><select id="ds_mod"><option value="">Pas de modèle</option>' +
      v.map(function (x) { return '<option value="' + esc(x.nom) + '"' + (x.nom === modele ? " selected" : "") + ">" + esc(x.nom) + "</option>"; }).join("") + "</select>" +
      (c ? '<div class="ds_fiche"><b>' + esc(c.nom) + "</b> " + (typeof pastille === "function" ? pastille(c.elements || c.element) : "") + "<p>" + esc(phrase(c)) + "</p></div>" : '<p class="ds_note">Regarde bien la fiche, puis dessine ce que tu vois.</p>');
  }

  // ---------- page ----------
  function css() {
    if (document.getElementById("ds_style")) return;
    var s = document.createElement("style"); s.id = "ds_style";
    s.textContent = [
      "#ds_page{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}",
      "#ds_gauche{flex:1 1 340px;min-width:0}#ds_droite{flex:1 1 220px;min-width:0}",
      "#ds_cv{display:block;width:100%;max-width:calc((100vh - 300px)*1.333);min-width:min(260px,100%);aspect-ratio:4/3;background:#fff;border:3px solid #7a8c74;border-radius:12px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}",
      "html[class*=ts-] #ds_cv{max-width:calc((100vh - 330px)*1.333/var(--z))}",   /* Codeur 161 : texte très grand à 1280x720, le canvas dépassait de 114 px */
      "@media (max-height:520px){html[class*=ts-] #ds_cv{min-width:0;max-width:calc(((100vh - 24px)/var(--z) - 150px)*1.333)}}",   /* Codeur 168 : paysage court + texte très grand, le canvas tient dans la fenêtre du carnet */
      "#ds_cv:focus-visible,#ds_page button:focus-visible,#ds_page select:focus-visible,#ds_fond button:focus-visible{outline:3px solid #1b6fd1;outline-offset:2px}",
      ".ds_barre{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;align-items:center}",
      ".ds_c{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #7a8c74;cursor:pointer;padding:0;font:700 20px/1 system-ui;color:#fff;text-shadow:0 0 3px #000}",
      ".ds_c.on{box-shadow:0 0 0 4px #1f2a1f}",
      ".ds_b{border:2px solid #cfd8c8;border-radius:10px;min-height:44px;min-width:44px;padding:6px 12px;background:#fff;font:inherit;font-weight:600;color:#1f2a1f;cursor:pointer}",
      ".ds_b.on{background:#2f7a2b;border-color:#2f7a2b;color:#fff}.ds_b.vert{background:#2f7a2b;border-color:#2f7a2b;color:#fff}.ds_b.danger{background:#fbe9e7;border-color:#c0392b}",
      ".ds_b:disabled{opacity:.5;cursor:default}",
      "#ds_msg{min-height:22px;font-weight:600;color:#2f6a2b;margin:6px 0}#ds_msg.mal{color:#9a3412}",
      ".ds_lab{display:block;font-weight:600;margin:0 0 4px}#ds_mod{font:inherit;padding:6px 8px;border-radius:8px;min-height:44px;width:100%;box-sizing:border-box}",
      ".ds_fiche{background:#f4f6f1;border-radius:12px;padding:8px 12px;margin-top:8px}.ds_fiche p{margin:6px 0 0;line-height:1.4}.ds_note{color:#4f5f4c;line-height:1.4}",
      "#ds_gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:8px}",
      ".ds_v{border:3px solid transparent;border-radius:10px;background:#f4f6f1;padding:4px;cursor:pointer;font:inherit;color:inherit;text-align:center}.ds_v:hover,.ds_v:focus{border-color:#3f8f3a;outline:none}",
      ".ds_v img{display:block;width:100%;aspect-ratio:4/3;border-radius:6px;background:#fff}.ds_v span{font-size:12px;display:block;margin-top:2px}",
      "#ds_fond{position:fixed;inset:0;z-index:70;background:rgba(10,20,10,.7);display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f}",
      "#ds_boite{background:#fffdf4;border-radius:16px;padding:16px;width:min(560px,100%);max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;box-shadow:0 8px 30px rgba(0,0,0,.4)}",
      "#ds_boite img{display:block;width:100%;aspect-ratio:4/3;background:#fff;border-radius:10px;border:2px solid #cfd8c8}#ds_boite h3{margin:0 0 8px}#ds_boite p{line-height:1.4}",
      "html.ac-contraste .ds_b,html.ac-contraste #ds_cv,html.ac-contraste .ds_v{border-color:#000 !important}html.ac-contraste .ds_c{box-shadow:0 0 0 2px #000}html.ac-contraste .ds_c.on{box-shadow:0 0 0 5px #000}",
      "html.ac-dalto .ds_c.on::after{content:'\\2713'}",
      "html.ac-aere #ds_page,html.ac-aere #ds_boite{line-height:1.7;letter-spacing:.02em;word-spacing:.08em}",
      ".ds_mode{display:flex;gap:6px;margin:0 0 8px;flex-wrap:wrap}.ds_feuilles{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.ds_fe{display:flex;align-items:center;gap:6px;text-align:left}.ds_fe svg{width:32px;height:32px;flex:none;background:#f4f6f1;border-radius:6px}",
      "@media (max-width:560px){.ds_c{width:40px;height:40px}#ds_fond{padding:6px}}"
    ].join("");
    document.head.appendChild(s);
  }

  function fondHtml() {   // « Fond : blanc / papier recyclé » : le 2e choix s'ouvre avec la feuille de l'atelier (papier.js)
    var ok = false; try { ok = typeof papierDebloque === "function" && papierDebloque(); } catch (e) { ok = false; }
    var rec = ok && couleurFond() !== "#ffffff";
    return '<div class="ds_barre" role="group" aria-label="Fond de la page"><span class="ds_lab" style="margin:0">Fond :</span><button class="ds_b' + (!rec ? " on" : "") + '" data-f="blanc" aria-pressed="' + !rec + '">Blanc</button>' +
      '<button class="ds_b' + (rec ? " on" : "") + '" data-f="recycle" aria-pressed="' + rec + '"' + (ok ? "" : " disabled") + ">Papier recyclé</button></div>" +
      (ok ? "" : '<p class="ds_note" style="margin:0 0 6px">Le fond « papier recyclé » s\'ouvre quand tu fabriques une feuille de papier à l\'atelier, avec Charlie.</p>');
  }
  function dessinHtml() {
    var liste = dessinsLire(partie), n = liste.length;
    var fr = mode === "frot";
    return '<div id="ds_page"><div id="ds_gauche"><h3 style="margin:0 0 6px">Dessiner</h3>' +
      '<div class="ds_mode" role="group" aria-label="Mode"><button class="ds_b' + (!fr ? " on" : "") + '" data-m="libre" aria-pressed="' + !fr + '">Dessin libre</button><button class="ds_b' + (fr ? " on" : "") + '" data-m="frot" aria-pressed="' + fr + '">Frottage de feuille</button></div>' +
      (fr ? frotHtml() : "") +
      '<canvas id="ds_cv" width="' + LW + '" height="' + LH + '" tabindex="0" role="img" aria-label="' + (fr ? "Page de frottage. Frotte avec la souris, le doigt ou le stylet : la feuille cachée dessous apparaît peu à peu. " : "Zone de dessin. Dessine avec la souris, le doigt ou le stylet. ") + 'À la manette : stick gauche pour bouger le rond, A tenu pour dessiner."></canvas>' +
      '<div class="ds_barre" role="group" aria-label="Couleurs">' + COULEURS.map(function (c, i) { return '<button class="ds_c' + (i === couleur && (!gomme || fr) ? " on" : "") + '" data-c="' + i + '" style="background:' + c[1] + '" aria-label="' + c[0] + '" aria-pressed="' + (i === couleur && (!gomme || fr)) + '"></button>'; }).join("") + "</div>" +
      '<div class="ds_barre" role="group" aria-label="Outils">' + TAILLES.map(function (t, i) { return '<button class="ds_b' + (i === taille ? " on" : "") + '" data-t="' + i + '" aria-pressed="' + (i === taille) + '">' + t[0] + "</button>"; }).join("") +
      '<button class="ds_b' + (gomme ? " on" : "") + '" data-a="gomme" aria-pressed="' + gomme + '"' + (fr ? " disabled" : "") + '>Gomme</button><button class="ds_b" data-a="annuler"' + (fr ? " disabled" : "") + '>Annuler</button><button class="ds_b danger" data-a="effacer">Tout effacer</button></div>' +
      fondHtml() +
      '<div class="ds_barre"><button class="ds_b vert" data-a="garder">Garder ce dessin</button><button class="ds_b" data-a="png">Enregistrer l\'image</button></div>' +
      '<div id="ds_msg" role="status" aria-live="polite">' + esc(message) + "</div></div>" +
      '<div id="ds_droite">' + modeleHtml() + '<h3 style="margin:14px 0 0">Ma galerie (' + n + " / " + MAX + ')</h3>' +
      (n ? '<div id="ds_gal">' + liste.map(function (x, i) { return '<button class="ds_v" data-v="' + i + '" aria-label="Agrandir le dessin ' + (i + 1) + (x.modele ? " (" + esc(x.modele) + ")" : "") + '"><img alt="" src="' + x.img + '"><span>' + (x.modele ? esc(x.modele) : "Dessin libre") + "</span></button>"; }).join("") + "</div>"
        : '<p class="ds_note">Ta galerie est vide. Fais un dessin, puis touche « Garder ce dessin ».</p>') +
      '<p class="ds_note">Tes dessins restent sur cet appareil, dans ta partie. Rien n\'est envoyé.</p></div></div>';
  }

  // ---------- frottage de feuilles (Codeur 165) ----------
  // Une feuille déjà trouvée dans l'herbier est « glissée sous la page » : sa texture (contour, nervures, grain) est dessinée par le code, invisible ; le crayon passé par-dessus la fait apparaître.
  var FEUILLES = { chene: "chene", vigne: "vigne", lierre: "lierre", fougere: "fougere", trefle: "trefle", nenuphar: "nenuphar", scolopendre: "ruban", epicea: "epicea" };
  var FROT_L = [10, 22, 40];
  function feuillesTrouvees() {
    try { return HERBIER.filter(function (p) { return FEUILLES[p.id] && partie.herbier && typeof partie.herbier === "object" && partie.herbier[p.id]; }); } catch (e) { return []; }
  }
  function frotHtml() {
    var l = feuillesTrouvees();
    var h = '<p class="ds_note" style="margin:0 0 6px">Glisse une feuille sous la page, puis frotte avec le crayon : elle apparaît peu à peu !</p>';
    if (!l.length) return h + '<p class="ds_note"><b>Trouve d\'abord une feuille dans la nature</b> (chêne, vigne, lierre, fougère…), puis reviens la frotter.</p>';
    return h + '<div class="ds_feuilles" role="group" aria-label="Choisis une feuille">' + l.map(function (p) {
      var on = frot && frot.id === p.id;
      return '<button class="ds_b ds_fe' + (on ? " on" : "") + '" data-fe="' + esc(p.id) + '" aria-pressed="' + !!on + '">' + (typeof hb_svg === "function" ? hb_svg(p) : "") + "<span>" + esc(p.nom) + "</span></button>";
    }).join("") + '</div><details class="ds_note" style="margin:0 0 6px"><summary>Le faire pour de vrai</summary><p style="margin:4px 0">Ramasse une feuille tombée par terre, pose-la sous une feuille de papier fin (le côté des nervures vers le haut), puis frotte doucement avec un crayon de couleur tenu à plat. Les nervures se dessinent toutes seules !</p></details>';
  }
  function frotTex(id) {
    var c = document.createElement("canvas"); c.width = LW; c.height = LH;
    var x = c.getContext("2d"), S = 158;
    x.translate(LW / 2, LH / 2 - 6); x.scale(S, S); x.lineJoin = "round"; x.lineCap = "round";
    function L(x1, y1, x2, y2, w, a) { x.strokeStyle = "rgba(0,0,0," + a + ")"; x.lineWidth = w; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); }
    function poly(pts, corps) {
      x.beginPath(); pts.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath();
      x.fillStyle = "rgba(0,0,0," + (corps || 0.3) + ")"; x.fill(); x.strokeStyle = "rgba(0,0,0,.9)"; x.lineWidth = 0.03; x.stroke();
    }
    function profil(w, secs) {   // feuille symétrique : w(k) = demi-largeur, k de 0 (base) à 1 (pointe)
      var d = [], g = [], k, y;
      for (k = 0; k <= 1.0001; k += 0.01) { y = 1 - 2 * k; d.push([w(k), y]); g.unshift([-w(k), y]); }
      poly(d.concat(g));
      L(0, 1.18, 0, 1, 0.045, 1); L(0, 1, 0, -0.95, 0.04, 1);
      secs.forEach(function (q) { [-1, 1].forEach(function (s) { L(0, 1 - 2 * q[0], s * w(q[1]) * 0.93, 1 - 2 * q[1], 0.022, 0.9); }); });
    }
    function palme(centre, tips, notch) {   // feuille à pointes (érable, vigne, lierre)
      var pts = [[0, 0.95]], i, a, r, cy = centre;
      function pt(deg, ray) { var t = deg * Math.PI / 180; return [ray * Math.sin(t), cy - ray * Math.cos(t)]; }
      pts.push(pt(-165, 0.6)); pts.push(pt(-125, 0.55));
      tips.forEach(function (t, j) { if (j) pts.push(pt((tips[j - 1][0] + t[0]) / 2, notch * (tips[j - 1][1] + t[1]) / 2)); pts.push(pt(t[0] - 4, t[1] * 0.8)); pts.push(pt(t[0], t[1])); pts.push(pt(t[0] + 4, t[1] * 0.8)); });
      pts.push(pt(125, 0.55)); pts.push(pt(165, 0.6));
      poly(pts); L(0, 1.18, 0, cy, 0.045, 1);
      tips.forEach(function (t) {
        var e = pt(t[0], t[1] * 0.9), m = pt(t[0], t[1] * 0.5); L(0, cy, e[0], e[1], 0.035, 1);
        [-1, 1].forEach(function (s) { var f = pt(t[0] + s * 13, t[1] * 0.62); L(m[0], m[1], f[0], f[1], 0.018, 0.85); });
      });
    }
    if (id === "chene") {
      var wc = function (k) { return 0.7 * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.8)), 0.8) * (0.6 + 0.4 * Math.pow(Math.abs(Math.sin(k * Math.PI * 4.2)), 0.5)); };
      profil(wc, [[0.02, 0.12], [0.24, 0.357], [0.48, 0.595], [0.72, 0.833]]);
    } else if (id === "vigne") palme(0.3, [[-76, 0.8], [-38, 0.98], [0, 1.1], [38, 0.98], [76, 0.8]], 0.55);
    else if (id === "lierre") palme(0.4, [[-64, 0.8], [0, 1.15], [64, 0.8]], 0.62);
    else if (id === "ruban") profil(function (k) { return 0.2 * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.5)), 0.5) * (1 + 0.08 * Math.sin(k * 60)); }, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(function (k) { return [k, k + 0.07]; }));
    else if (id === "fougere") {
      L(0, 1.15, 0, -0.98, 0.04, 1);
      for (var i = 0; i < 11; i++) {
        var k = i / 11, y = 0.85 - 1.75 * k, len = 0.62 * (1 - k * 0.82);
        [-1, 1].forEach(function (s) {
          x.save(); x.translate(0, y); x.scale(s, 1); x.rotate(-0.55); x.beginPath(); x.ellipse(len / 2, 0, len / 2, len * 0.2, 0, 0, 6.2832);
          x.fillStyle = "rgba(0,0,0,.3)"; x.fill(); x.strokeStyle = "rgba(0,0,0,.9)"; x.lineWidth = 0.022; x.stroke(); L(0, 0, len * 0.95, 0, 0.016, 1); x.restore();
        });
      }
    } else if (id === "trefle") {
      [[0, -0.3], [-0.44, 0.38], [0.44, 0.38]].forEach(function (q) {
        var a = Math.atan2(q[1] - 0.15, q[0]);
        x.save(); x.translate(q[0], q[1]); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 0.4, 0.34, 0, 0, 6.2832);
        x.fillStyle = "rgba(0,0,0,.3)"; x.fill(); x.strokeStyle = "rgba(0,0,0,.9)"; x.lineWidth = 0.03; x.stroke();
        L(-0.45, 0, 0.4, 0, 0.03, 1); [-1, 1].forEach(function (s) { L(-0.1, 0, 0.2, s * 0.3, 0.018, 0.85); L(0.1, 0, 0.3, s * 0.2, 0.018, 0.85); }); x.restore();
      });
      L(0, 0.2, 0, 1.2, 0.045, 1);
    } else if (id === "nenuphar") {
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 0.95, Math.PI / 2 + 0.1, Math.PI / 2 - 0.1 + 6.2832); x.closePath();
      x.fillStyle = "rgba(0,0,0,.3)"; x.fill(); x.strokeStyle = "rgba(0,0,0,.9)"; x.lineWidth = 0.03; x.stroke();
      for (var j = 0; j < 14; j++) { var t = Math.PI / 2 + 0.25 + j * (6.2832 - 0.5) / 13; L(0, 0, 0.88 * Math.cos(t), 0.88 * Math.sin(t), 0.025, 0.95); }
      x.beginPath(); x.arc(0, 0, 0.5, 0, 6.2832); x.strokeStyle = "rgba(0,0,0,.4)"; x.lineWidth = 0.015; x.stroke();
    } else if (id === "epicea") {
      L(0, 1.15, 0, -0.98, 0.05, 1);
      for (var m = 0; m < 28; m++) { var yy = 0.95 - m * 0.068, ln = 0.42 * (1 - m / 28 * 0.55); [-1, 1].forEach(function (s) { L(0, yy, s * ln, yy - ln * 0.5, 0.022, 0.9); L(0, yy + 0.03, s * ln * 0.8, yy + 0.03 - ln * 0.15, 0.018, 0.7); }); }
    } else profil(function (k) { return 0.62 * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.85)), 0.9); }, [[0.1, 0.22], [0.3, 0.42], [0.5, 0.62], [0.7, 0.8]]);
    // grain du papier : la texture est piquetée, un peu de crayon accroche même hors de la feuille
    var im = x.getImageData(0, 0, LW, LH), d = im.data, sd = 12345, i2, a2;
    for (i2 = 3; i2 < d.length; i2 += 4) {
      sd = (sd * 1103515245 + 12345) & 0x7fffffff; var r = (sd >> 8 & 255) / 255; a2 = d[i2];
      d[i2] = a2 > 0 ? Math.round(a2 * (0.55 + 0.45 * r)) : (r > 0.86 ? 26 : 0);
      d[i2 - 3] = d[i2 - 2] = d[i2 - 1] = 0;
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.putImageData(im, 0, 0);
    return c;
  }
  function frotChoisir(id) {
    var p = feuillesTrouvees().filter(function (q) { return q.id === id; })[0]; if (!p) return;
    function cv() { var c = document.createElement("canvas"); c.width = LW; c.height = LH; return c; }
    var lay = cv(), com = cv();
    frot = { id: id, nom: p.nom, tex: frotTex(FEUILLES[id]), layer: lay, lctx: lay.getContext("2d"), comp: com, cctx: com.getContext("2d"), n: 0 };
    message = "La feuille est glissée sous la page. Frotte avec le crayon !";
  }
  function frotRaz() { if (!frot) return; frot.lctx.clearRect(0, 0, LW, LH); frot.cctx.clearRect(0, 0, LW, LH); frot.n = 0; }
  function frotter(a, b) {
    if (!frot || !ctx) return;
    var w = FROT_L[taille], l = frot.lctx;
    l.globalAlpha = 0.3; l.strokeStyle = COULEURS[couleur][1]; l.lineWidth = w; l.lineCap = "round"; l.beginPath(); l.moveTo(a[0], a[1]); l.lineTo(b[0], b[1]); l.stroke(); l.globalAlpha = 1;
    var x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - w)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - w)), x1 = Math.min(LW, Math.ceil(Math.max(a[0], b[0]) + w)), y1 = Math.min(LH, Math.ceil(Math.max(a[1], b[1]) + w));
    if (x1 <= x0 || y1 <= y0) return;
    var c = frot.cctx, ww = x1 - x0, hh = y1 - y0;
    c.clearRect(x0, y0, ww, hh); c.drawImage(frot.layer, x0, y0, ww, hh, x0, y0, ww, hh);
    c.globalCompositeOperation = "destination-in"; c.drawImage(frot.tex, x0, y0, ww, hh, x0, y0, ww, hh); c.globalCompositeOperation = "source-over";
    ctx.fillStyle = couleurFond(); ctx.fillRect(x0, y0, ww, hh); ctx.drawImage(frot.comp, x0, y0, ww, hh, x0, y0, ww, hh);
    frot.n++;
  }

  // ---------- canvas ----------
  function couleurFond() { try { return typeof papierFondCouleur === "function" ? papierFondCouleur() : "#ffffff"; } catch (e) { return "#ffffff"; } }   // blanc, ou papier recyclé (papier.js) une fois la feuille faite
  function fond() { ctx.fillStyle = couleurFond(); ctx.fillRect(0, 0, LW, LH); }
  function segment(t, a, b) {
    ctx.strokeStyle = t.g ? couleurFond() : t.c; ctx.lineWidth = Math.max(1, t.w * (b[2] || 1)); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  function point(t, p) { ctx.fillStyle = t.g ? couleurFond() : t.c; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.5, t.w * (p[2] || 1) / 2), 0, 6.2832); ctx.fill(); }
  function retracer() {
    if (!ctx) return;
    fond();
    if (mode === "frot") { if (frot) ctx.drawImage(frot.comp, 0, 0); return; }
    traits.forEach(function (t) { if (t.p.length === 1) point(t, t.p[0]); for (var i = 1; i < t.p.length; i++) segment(t, t.p[i - 1], t.p[i]); });
  }
  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) * LW / r.width * 10) / 10, Math.round((e.clientY - r.top) * LH / r.height * 10) / 10];
  }
  function pression(e) { return e.pointerType === "pen" && e.pressure > 0 ? Math.round((0.4 + e.pressure * 1.2) * 100) / 100 : 1; }
  function bas(e) {
    if (courant || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (mode === "frot") {
      if (!frot) { dire("Choisis d'abord une feuille à glisser sous la page.", true); return; }
      e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
      var q = pos(e); courant = { id: e.pointerId, frot: true, last: q }; frotter(q, q); return;
    }
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
    var p = pos(e); p.push(pression(e));
    courant = { id: e.pointerId, t: { c: COULEURS[couleur][1], w: TAILLES[taille][1] * (gomme ? 2 : 1), g: gomme, p: [p] } };
    point(courant.t, p);
  }
  function bouge(e) {
    if (!courant || e.pointerId !== courant.id) return;
    e.preventDefault();
    if (courant.frot) {
      var ee = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e]; if (!ee.length) ee = [e];
      ee.forEach(function (ev) { var q = pos(ev); frotter(courant.last, q); courant.last = q; });
      return;
    }
    var t = courant.t, evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e];
    if (!evs.length) evs = [e];
    evs.forEach(function (ev) {
      if (t.p.length >= MAX_PTS) return;
      var p = pos(ev); p.push(pression(ev)); var q = t.p[t.p.length - 1];
      if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1) return;
      t.p.push(p); segment(t, q, p);
    });
  }
  function haut(e) {
    if (!courant || e.pointerId !== courant.id) return;
    if (courant.frot) { courant = null; return; }
    traits.push(courant.t); if (traits.length > MAX_TRAITS) { traits.shift(); retracer(); }
    courant = null;
  }
  function vide() { return mode === "frot" ? !frot || frot.n === 0 : traits.length === 0; }

  // image réduite à garder : PNG, sinon WebP, sinon JPEG, jusqu'à passer sous la limite
  function petite() {
    var c = document.createElement("canvas"); c.width = SW; c.height = SH;
    var x = c.getContext("2d"); x.fillStyle = couleurFond(); x.fillRect(0, 0, SW, SH); x.imageSmoothingQuality = "high"; x.drawImage(canvas, 0, 0, SW, SH);
    var essais = [["image/png"], ["image/webp", 0.8], ["image/webp", 0.6], ["image/jpeg", 0.7], ["image/jpeg", 0.45]];
    for (var i = 0; i < essais.length; i++) {
      var u = ""; try { u = c.toDataURL(essais[i][0], essais[i][1]); } catch (e) { u = ""; }
      if (imgOk(u)) return u;
    }
    return "";
  }
  function dire(t, mal) { message = t; var m = zone && zone.querySelector("#ds_msg"); if (m) { m.textContent = t; m.className = mal ? "mal" : ""; } }
  function rafraichir() { if (!zone) return; zone.innerHTML = dessinHtml(); message = ""; monterCanvas(); }

  function garder() {
    if (vide()) { dire("Fais d'abord un dessin, puis garde-le.", true); return; }
    var liste = dessinsLire(partie);
    if (liste.length >= MAX) { ouvrirRetrait(liste); return; }
    var img = petite();
    if (!img) { dire("Ce dessin est trop lourd pour être gardé. Essaie avec moins de traits.", true); return; }
    if (taillePrise(liste) + img.length > MAX_TOTAL) { dire("Il n'y a plus assez de place. Retire un vieux dessin de la galerie, puis réessaie.", true); return; }
    liste.push({ id: "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), img: img, modele: mode === "frot" && frot ? "Frottage : " + frot.nom : modele, jour: jour() });
    if (!ecrire(liste)) { dire("Il n'y a plus de place pour ce dessin dans la sauvegarde. Retire un dessin ou une photo, puis réessaie.", true); return; }
    message = "Dessin gardé dans ta galerie !"; try { sauver(); } catch (e) { /* rien */ }
    rafraichir();
  }
  function telecharger(url, nom) {
    var a = document.createElement("a"); a.href = url; a.download = nom; a.style.display = "none"; document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); if (url.indexOf("blob:") === 0) { try { URL.revokeObjectURL(url); } catch (e) { /* rien */ } } }, 1500);
  }
  function enregistrer() {
    if (vide()) { dire("Fais d'abord un dessin à enregistrer.", true); return; }
    var nom = "mon-dessin-" + (jour() || "jour") + ".png";
    try {
      if (canvas.toBlob) canvas.toBlob(function (b) { if (b) { telecharger(URL.createObjectURL(b), nom); dire("Image enregistrée sur cet appareil (souvent dans « Téléchargements »)."); } else dire("L'image n'a pas pu être enregistrée.", true); }, "image/png");
      else { telecharger(canvas.toDataURL("image/png"), nom); dire("Image enregistrée sur cet appareil."); }
    } catch (e) { dire("L'image n'a pas pu être enregistrée.", true); }
  }

  // ---------- fenêtres : agrandir, retirer, confirmer ----------
  function fermerFen() { if (ouvert) { ouvert.remove(); ouvert = null; } }
  function fenetre(html) {
    fermerFen(); css();
    var f = document.createElement("div"); f.id = "ds_fond"; f.innerHTML = '<div id="ds_boite" role="dialog" aria-modal="true">' + html + "</div>";
    f.addEventListener("click", function (e) { if (e.target === f) fermerFen(); });
    document.body.appendChild(f); ouvert = f;
    var b = f.querySelector("button"); if (b) b.focus();
    return f;
  }
  function agrandir(i) {
    var x = dessinsLire(partie)[i]; if (!x) return;
    var f = fenetre('<h3>Dessin ' + (i + 1) + (x.modele ? " : " + esc(x.modele) : "") + '</h3><img alt="Ton dessin" src="' + x.img + '"><p class="ds_note">' + (x.jour ? "Fait le " + esc(x.jour) + ". " : "") + '</p><div class="ds_barre"><button class="ds_b" data-z="fermer">Fermer</button><button class="ds_b" data-z="png">Enregistrer l\'image</button><button class="ds_b danger" data-z="retirer">Retirer</button></div>');
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z === "fermer") fermerFen();
      else if (b.dataset.z === "png") { telecharger(x.img, "mon-dessin-" + (i + 1) + ".png"); }
      else if (b.dataset.z === "retirer") confirmerRetrait(x.id);
    });
  }
  function confirmerRetrait(id) {
    var f = fenetre('<h3>Retirer ce dessin ?</h3><p>Il disparaîtra de ta galerie. Tu ne pourras pas le retrouver. Si tu veux le garder, enregistre d\'abord l\'image.</p><div class="ds_barre"><button class="ds_b" data-z="non">Non, le garder</button><button class="ds_b danger" data-z="oui">Oui, retirer</button></div>');
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z === "non") fermerFen();
      else if (b.dataset.z === "oui") {
        var liste = dessinsLire(partie).filter(function (x) { return x.id !== id; });
        fermerFen(); var fait = ecrire(liste); try { sauver(); } catch (x) { /* rien */ }
        message = fait ? "Dessin retiré." : "Le dessin n'a pas pu être retiré (la sauvegarde ne répond pas). Réessaie plus tard."; rafraichir();
      }
    });
  }
  function ouvrirRetrait(liste) {
    var f = fenetre('<h3>Ta galerie est pleine (' + MAX + ' dessins)</h3><p>Pour garder ce nouveau dessin, choisis un vieux dessin à retirer.</p><div id="ds_gal">' + liste.map(function (x, i) { return '<button class="ds_v" data-v="' + i + '" aria-label="Retirer le dessin ' + (i + 1) + '"><img alt="" src="' + x.img + '"><span>Retirer</span></button>'; }).join("") + '</div><div class="ds_barre"><button class="ds_b" data-z="non">Annuler</button></div>');
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z === "non") fermerFen();
      else if (b.dataset.v !== undefined) { var x = liste[+b.dataset.v]; if (x) confirmerRetrait(x.id); }
    });
  }
  function confirmerEffacer() {
    var f = fenetre('<h3>Tout effacer ?</h3><p>Ton dessin en cours sera effacé. Les dessins de ta galerie ne changent pas.</p><div class="ds_barre"><button class="ds_b" data-z="non">Non</button><button class="ds_b danger" data-z="oui">Oui, effacer</button></div>');
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z === "non") fermerFen();
      else if (b.dataset.z === "oui") { traits = []; frotRaz(); courant = null; fermerFen(); retracer(); dire("Page blanche !"); }
    });
  }
  function dessinEchap() { if (ouvert) { fermerFen(); return true; } return false; }

  // ---------- montage dans le carnet ----------
  function monterCanvas() {
    canvas = zone.querySelector("#ds_cv"); if (!canvas) return;
    ctx = canvas.getContext("2d"); retracer();
    canvas.addEventListener("pointerdown", bas); canvas.addEventListener("pointermove", bouge);
    canvas.addEventListener("pointerup", haut); canvas.addEventListener("pointercancel", haut);
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("touchstart", function (e) { e.preventDefault(); }, { passive: false });   // la page ne défile pas pendant qu'on dessine
    canvas.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
  }
  function dessinMonter(z) {
    css(); fermerFen(); zone = z; courant = null; if (!message) message = "";
    zone.innerHTML = dessinHtml(); message = ""; monterCanvas();
    zone.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.m !== undefined) { mode = b.dataset.m === "frot" ? "frot" : "libre"; if (mode === "frot" && !frot) { var fl = feuillesTrouvees(); if (fl.length) frotChoisir(fl[0].id); } rafraichir(); }
      else if (b.dataset.fe !== undefined) { frotChoisir(b.dataset.fe); rafraichir(); }
      else if (b.dataset.c !== undefined) { couleur = +b.dataset.c; gomme = false; rafraichir(); }
      else if (b.dataset.t !== undefined) { taille = +b.dataset.t; rafraichir(); }
      else if (b.dataset.f !== undefined) { if (typeof papierFondChoisir === "function" && papierFondChoisir(b.dataset.f)) rafraichir(); }
      else if (b.dataset.a === "gomme") { gomme = !gomme; rafraichir(); }
      else if (b.dataset.a === "annuler") { if (traits.length) { traits.pop(); retracer(); dire("Dernier trait annulé."); } else dire("Rien à annuler.", true); }
      else if (b.dataset.a === "effacer") { if (vide()) dire("La page est déjà blanche.", true); else confirmerEffacer(); }
      else if (b.dataset.a === "garder") garder();
      else if (b.dataset.a === "png") enregistrer();
      else if (b.dataset.v !== undefined) agrandir(+b.dataset.v);
    };
    zone.onchange = function (e) { if (e.target.id === "ds_mod") { modele = e.target.value; rafraichir(); } };
  }
  // Codeur 161 : dessiner à la manette. manette.js appelle dessinManette(stickX, stickY, appuyé, dt) quand le focus est sur la zone de dessin (croix : y aller, stick gauche : bouger
  // le rond, A tenu : le crayon est posé), et dessinManette(null) quand le focus est ailleurs. Le trait passe par les mêmes fonctions que la souris (bas / bouge / haut).
  var mpos = null, mcurs = null;
  function manetteFin() {
    if (courant && courant.id === -7) haut({ pointerId: -7 });
    if (mcurs) { try { mcurs.remove(); } catch (x) { /* rien */ } mcurs = null; }
  }
  window.dessinManette = function (gx, gy, a, dt) {
    try {
      if (gx === null || !canvas || !document.body.contains(canvas)) { if (mcurs || (courant && courant.id === -7)) manetteFin(); return false; }
      if (!mpos) mpos = { x: LW / 2, y: LH / 2 };
      var v = 230 * Math.min(0.05, dt || 0.016);
      mpos.x = Math.max(0, Math.min(LW, mpos.x + (gx || 0) * v)); mpos.y = Math.max(0, Math.min(LH, mpos.y + (gy || 0) * v));
      var r = canvas.getBoundingClientRect(), cx = r.left + mpos.x * r.width / LW, cy = r.top + mpos.y * r.height / LH;
      if (!mcurs) {
        mcurs = document.createElement("div"); mcurs.id = "ds_curs"; mcurs.setAttribute("aria-hidden", "true");
        mcurs.style.cssText = "position:fixed;z-index:80;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #ffb400;box-shadow:0 0 0 2px #222;pointer-events:none";
        document.body.appendChild(mcurs);
      }
      mcurs.style.left = cx + "px"; mcurs.style.top = cy + "px"; mcurs.style.background = a ? "rgba(255,180,0,.55)" : "transparent";
      var e = { pointerId: -7, pointerType: "gamepad", button: 0, clientX: cx, clientY: cy, pressure: 0, preventDefault: function () {} };
      if (a && !courant) bas(e); else if (a && courant && courant.id === -7) bouge(e); else if (!a && courant && courant.id === -7) haut(e);
      return true;
    } catch (x) { return false; }
  };
  window.dessinHtml = function () { return '<div id="ds_zone"></div>'; };
  window.dessinMonter = function (corps) { var z = corps && corps.querySelector("#ds_zone"); if (z) dessinMonter(z); };
  window.dessinEchap = dessinEchap;
  window.dessinsGardes = dessinsGardes;
  window.dessinsLire = dessinsLire;
})();
