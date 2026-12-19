// bateau.js : le BATEAU des TROIS MONDES, étape 2A (Codeur 390). Voir CONCEPTION-MONDES.md (3.1) et mondes.js.
// - Un petit bateau amarré au rivage du port (monde 1 : près du village du port) ou au quai de Port-Palmier (monde 2 : profil.quai).
//   Un seul maillage (toutes les pièces fusionnées, couleurs par sommet) : 1 appel de dessin, seulement quand il est à l'écran.
// - Un panneau « Appuie sur E pour prendre le bateau » (même système que les panneaux de jeu.js : poserPanneau) ; la fenêtre de choix
//   (activites.js, t_ouvrir) liste les destinations ; l'écran de voyage (mer, bateau, 3,6 s) s'affiche, puis MONDES.voyager(n) sauve,
//   bascule et recharge la page.
// - Arrivée : la première fois, le joueur est posé au débarquement du quai (profil.quai.debarque) : on écrit partie.mondes[n].pos AVANT
//   MONDES.voyager (la bascule la met à la racine : jeu.js commencer() la lit, rien d'autre à brancher). Ensuite : dernière position du monde.
// - Quand ouvre-t-on le monde 2 ? MONDES.MONDE2_PRET (mondes.js) = false tant que le monde 2 n'est pas fini : alors le bateau ne propose le
//   voyage QU'EN MODE D'ESSAI (?essai-mondes=1) et dit sinon « Le bateau sera bientôt prêt pour les îles Soleil ! ». Une fois true : il faut
//   avoir gagné le Tournoi du monde 1 (partie.histoire.ligue.gagnee) ; en essai le Tournoi n'est pas exigé (pour les tests). Retour vers un
//   monde déjà visité (ou le monde 1) : toujours possible.
// - Branche aussi le profil du monde 2 dans MONDES.profils[2] (seulement si MONDE2_PRET ou essai : sinon un fichier « monde 2 » serait accepté à tort).
// Dépend de : MONDES, jeu.js (poserPanneau, partie, monde, scene, joueur, messageTemporaire), activites.js (t_ouvrir, t_el, t_btn), tr().
// Chargé après monde-profil.js et monde-2.js ; jeu.js appelle poserBateau(scene, monde) après poserCoinActivites().
"use strict";
(function () {
  if (typeof MONDES === "undefined") return;
  function T(s, v) { try { return typeof tr === "function" ? tr(s, v) : s; } catch (e) { return s; } }

  // le monde 2 n'existe (terrain, villages, créatures) qu'en essai ou quand MONDE2_PRET est vrai
  function monde2Branche() { return MONDES.MONDE2_PRET === true || MONDES.essai(); }
  try { if (monde2Branche() && typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE[2] && !MONDES.profils[2]) MONDES.profils[2] = PROFILS_MONDE[2]; } catch (e) { /* rien */ }

  // Codeur 400 : le MONDE 3 (« Les Cimes Boréales ») est branché dans index.html (monde-3.js, decor-boreal.js) ; son profil n'est enregistré
  // que si MONDES.MONDE3_PRET est vrai ou en essai (?essai-mondes=1), comme le monde 2.
  function monde3Branche() { return MONDES.MONDE3_PRET === true || MONDES.essai(); }
  try { if (monde3Branche() && typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE[3] && !MONDES.profils[3]) MONDES.profils[3] = PROFILS_MONDE[3]; } catch (e) { /* rien */ }
  function tournoi2Gagne() { try { return !!(window.HISTOIRE_MONDES && HISTOIRE_MONDES.tournoiGagne(2)); } catch (e) { return false; } }

  var NOMS = { 1: "Le monde du départ", 2: "Les îles Soleil", 3: "Les Cimes Boréales" };
  var NOMS_DANS = { 1: "le monde du départ", 2: "les îles Soleil", 3: "les Cimes Boréales" };   // après « vers » / « dans »
  var ASTUCES = ["Les tortues de mer savent nager sur de très longues distances.", "Les mouettes suivent souvent les bateaux.", "Les dauphins aiment sauter dans les vagues.", "Sur l'eau, la brise sent le sel."];

  function vu(n) { try { return n === 1 || !!(partie.mondes && partie.mondes[n]); } catch (e) { return false; } }
  function tournoiGagne() { try { return !!(partie.histoire && partie.histoire.ligue && partie.histoire.ligue.gagnee); } catch (e) { return false; } }
  function actif() { try { return MONDES.actif(); } catch (e) { return 1; } }

  // état d'une destination : { ok, texte } ; ok = on peut partir, sinon texte = la phrase douce qui dit pourquoi pas
  function etatDestination(n) {
    if (n === 1) return { ok: true };
    if (vu(n) && MONDES.estOuvert(n)) return { ok: true };            // retour vers un monde déjà visité
    if (n === 2) {
      if (!monde2Branche()) return { ok: false, texte: T("Le bateau sera bientôt prêt pour les îles Soleil !") };
      if (!tournoiGagne() && !MONDES.essai()) return { ok: false, texte: T("Gagne d'abord le Tournoi du premier monde : le capitaine t'emmènera !") };
      return { ok: MONDES.estOuvert(2), texte: T("Le bateau sera bientôt prêt pour les îles Soleil !") };
    }
    if (n === 3) {
      if (!monde3Branche()) return { ok: false, texte: T("Ce monde n'est pas encore ouvert.") };
      if (!tournoi2Gagne() && !MONDES.essai()) return { ok: false, texte: T("Gagne d'abord le Tournoi des îles Soleil : le capitaine t'emmènera !") };
      return { ok: MONDES.estOuvert(3), texte: T("Ce monde n'est pas encore ouvert.") };
    }
    return { ok: false, texte: T("Ce monde n'est pas encore ouvert.") };
  }
  function destinations() {
    var a = actif(), L = [];
    for (var n = 1; n <= 3; n++) {
      if (n === a) continue;
      if (n === 3 && !MONDES.profils[3]) continue;                      // pas de monde 3 pour l'instant : on n'en parle pas
      L.push(n);
    }
    return L;
  }
  function equipeFatiguee() {
    try { return partie.equipe.some(function (c) { return c.pv < stats(c).pv; }); } catch (e) { return false; }
  }

  // où poser le joueur la première fois qu'il arrive dans le monde n
  function arriveeInitiale(n) {
    var pr = MONDES.profils[n] || (typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE[n]);
    if (pr && pr.quai && pr.quai.debarque) { var d = pr.quai.debarque; return { x: d.x, z: d.z, cap: Math.PI }; }   // cap PI = on regarde vers l'intérieur de l'île
    return null;                                                       // sinon : le départ du monde (jeu.js)
  }
  function preparerArrivee(n) {
    var ps = arriveeInitiale(n); if (!ps) return;
    if (!partie.mondes || typeof partie.mondes !== "object") partie.mondes = {};
    var r = partie.mondes[n] && typeof partie.mondes[n] === "object" ? partie.mondes[n] : (partie.mondes[n] = {});
    if (!r.pos) r.pos = ps;                                            // déjà visité : la dernière position est gardée
  }

  // ---------- 1. le bateau (un seul maillage) ----------
  function fusion(pieces) {
    var pos = [], nor = [], col = [], c = new THREE.Color();
    pieces.forEach(function (p) {
      var g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
      g.applyMatrix4(p.m);
      var P = g.attributes.position, N = g.attributes.normal;
      c.setHex(p.c);
      for (var i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i));
        if (N) nor.push(N.getX(i), N.getY(i), N.getZ(i)); else nor.push(0, 1, 0);
        col.push(c.r, c.g, c.b);
      }
      g.dispose(); p.g.dispose();
    });
    var G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    G.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return G;
  }
  function construireModele() {
    var M4 = function (x, y, z, rx, ry, rz, sx, sy, sz) {
      return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    };
    var P = [];
    P.push({ g: new THREE.BoxGeometry(2, 0.7, 4.2), m: M4(0, 0.45, -0.2), c: 0x9a6232 });                                              // coque
    P.push({ g: new THREE.ConeGeometry(1.0, 1.8, 4), m: M4(0, 0.45, 2.85, Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.35), c: 0x9a6232 });    // proue arrondie
    P.push({ g: new THREE.BoxGeometry(2.06, 0.2, 4.26), m: M4(0, 0.78, -0.2), c: 0xfff1d0 });                                           // liseré clair
    P.push({ g: new THREE.BoxGeometry(1.5, 0.12, 3.6), m: M4(0, 0.86, -0.2), c: 0xc58a4e });                                            // pont
    P.push({ g: new THREE.BoxGeometry(1.3, 0.9, 1.3), m: M4(0, 1.3, -1.1), c: 0xf6e3b8 });                                              // cabine
    P.push({ g: new THREE.BoxGeometry(1.6, 0.14, 1.6), m: M4(0, 1.8, -1.1), c: 0xd9544a });                                             // toit rouge
    P.push({ g: new THREE.BoxGeometry(0.32, 0.32, 0.05), m: M4(0.4, 1.35, -0.43), c: 0x6fb6e8 });                                       // hublots
    P.push({ g: new THREE.BoxGeometry(0.32, 0.32, 0.05), m: M4(-0.4, 1.35, -0.43), c: 0x6fb6e8 });
    P.push({ g: new THREE.CylinderGeometry(0.07, 0.08, 5.2, 6), m: M4(0, 3.35, 0.9), c: 0x6b4a2c });                                    // mât
    var sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 2.4); sh.lineTo(1.5, 0.2); sh.lineTo(0, 0);
    P.push({ g: new THREE.ShapeGeometry(sh), m: M4(0.02, 1.3, 0.9, 0, Math.PI / 2, 0), c: 0xffffff });                                  // voile (matière à deux faces)
    P.push({ g: new THREE.BoxGeometry(0.9, 0.55, 0.04), m: M4(0.45, 5.6, 0.9, 0, Math.PI / 2, 0), c: 0xff3b2f });                        // fanion (Codeur 392 : plus grand et rouge vif, pour qu'on le voie du village)
    P.push({ g: new THREE.BoxGeometry(0.9, 0.2, 0.05), m: M4(0.45, 5.6, 0.9, 0, Math.PI / 2, 0), c: 0xffe14a });                         // bande jaune du fanion
    P.push({ g: new THREE.SphereGeometry(0.13, 6, 5), m: M4(0.45, 0.65, 2.0), c: 0x2a2a2a });                                           // les yeux de la proue (mignon)
    P.push({ g: new THREE.SphereGeometry(0.13, 6, 5), m: M4(-0.45, 0.65, 2.0), c: 0x2a2a2a });
    return new THREE.Mesh(fusion(P), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  }

  // ---------- 2. trouver le mouillage ----------
  // Cherche un bout de rivage près de (x0,z0) : un point sec avec de l'eau au large (direction u) et de la place pour le bateau.
  function chercherMouillage(m, x0, z0, rmax) {
    var best = null, bd = 1e9, dirs = [];
    for (var k = 0; k < 16; k++) dirs.push([Math.sin(k * Math.PI / 8), Math.cos(k * Math.PI / 8)]);
    var eau = function (x, z) { return m.dansLEau(x, z); };
    for (var dz = -rmax; dz <= rmax; dz += 4) for (var dx = -rmax; dx <= rmax; dx += 4) {
      var d0 = Math.hypot(dx, dz); if (d0 > rmax || d0 >= bd) continue;
      var x = x0 + dx, z = z0 + dz;
      if (Math.abs(x) > m.taille - 20 || Math.abs(z) > m.taille - 20 || eau(x, z)) continue;
      for (var i = 0; i < dirs.length; i++) {
        var ux = dirs[i][0], uz = dirs[i][1], ok = true;
        for (var s = 3; s <= 15 && ok; s += 3) if (!eau(x + ux * s, z + uz * s)) ok = false;       // de l'eau sur 15 m au large
        if (!ok) continue;
        var cx = x + ux * 5.5, cz = z + uz * 5.5, px = -uz, pz = ux;                               // le bateau est posé le long du rivage
        for (var q = -3; q <= 3 && ok; q += 1.5) for (var w = -2; w <= 2 && ok; w += 2) if (!eau(cx + px * q + ux * w, cz + pz * q + uz * w)) ok = false;
        if (!ok) continue;
        best = { terre: { x: x, z: z }, bateau: { x: cx, z: cz }, dir: { x: ux, z: uz } }; bd = d0; break;
      }
    }
    return best;
  }

  var B = { groupe: null, pos: null, mouillage: null };
  function poserBateau(scene2, monde2) {
    if (B.groupe) return;
    var m = monde2 || monde, mouillage = null;
    var prof = m.profil || null, quai = prof && prof.quai;
    if (quai) {
      var cap = quai.cap || 0, d = quai.debarque || { x: quai.x - Math.sin(cap) * 16, z: quai.z - Math.cos(cap) * 16 };
      mouillage = { terre: { x: d.x, z: d.z }, bateau: { x: quai.x, z: quai.z }, dir: { x: Math.sin(cap), z: Math.cos(cap) } };
    } else {
      var v = (m.villages || []).find(function (q) { return /port/.test(q.nom); });
      if (v) mouillage = chercherMouillage(m, v.x, v.z, 150) || chercherMouillage(m, v.x, v.z, 260);
    }
    if (!mouillage) { console.warn("bateau.js : pas de rivage trouvé pour le bateau"); return; }
    B.mouillage = mouillage;
    var g = new THREE.Group();
    g.add(construireModele());
    g.scale.setScalar(1.5);                                          // Codeur 392 : un peu plus gros, bien visible depuis le village du port
    g.position.set(mouillage.bateau.x, m.niveauEau(mouillage.bateau.x, mouillage.bateau.z), mouillage.bateau.z);
    g.rotation.y = Math.atan2(-mouillage.dir.z, mouillage.dir.x);   // la proue pointe le long du rivage (perpendiculaire au large)
    (scene2 || scene).add(g);
    B.groupe = g; B.pos = { x: g.position.x, z: g.position.z };
    // le panneau, sur la terre ferme, à côté du bateau (poserPanneau cherche une place libre : pas dans l'eau, pas sur un obstacle)
    if (typeof poserPanneau === "function") poserPanneau("Le bateau", "Appuie sur E pour prendre le bateau", ouvrirBateau, false, mouillage.terre, true);
    boucle();
  }

  // le bateau se balance doucement (seulement s'il est à moins de 90 m ; aucune mise à jour sinon)
  function boucle() {
    var dernier = 0;
    function f(t) {
      requestAnimationFrame(f);
      if (!B.groupe || t - dernier < 33) return;
      dernier = t;
      try {
        var j = joueur.position;
        if (Math.hypot(j.x - B.pos.x, j.z - B.pos.z) > 90) return;
        var s = t / 1000;
        B.groupe.position.y = monde.niveauEau(B.pos.x, B.pos.z) + 0.05 + Math.sin(s * 1.3) * 0.07;
        B.groupe.rotation.z = Math.sin(s * 1.1) * 0.03;
        B.groupe.rotation.x = Math.sin(s * 0.9 + 1) * 0.025;
      } catch (e) { /* rien */ }
    }
    requestAnimationFrame(f);
  }

  // ---------- 3. la fenêtre de choix ----------
  var prevenu = false;
  function ouvrirBateau() {
    if (typeof t_ouvrir !== "function") return;
    prevenu = false;
    t_ouvrir(T("Le bateau"), T("Où veux-tu aller ?"), function (boite, fen) {
      boite.appendChild(t_el("div", "t-parole", T("« Le bateau est prêt ! On peut voguer vers un autre monde, et revenir quand tu veux. »")));
      var L = destinations();
      L.forEach(function (n) {
        var e = etatDestination(n);
        var ligne = t_el("div", "t-ligne", "<div class=\"t-txt\"><b>" + T(NOMS[n]) + "</b><br>" + (e.ok ? (vu(n) ? T("Tu connais déjà ce monde.") : T("Un nouveau monde à explorer !")) : e.texte) + "</div>");
        if (e.ok) {
          var fatigue = equipeFatiguee();
          ligne.appendChild(t_btn(T(prevenu ? "Partir quand même" : "Partir"), function () {
            if (fatigue && !prevenu) { prevenu = true; messageTemporaire(T("Ton équipe est un peu fatiguée. Tu peux te soigner d'abord, ou partir quand même !")); fen.rafraichir(); return; }
            partir(n);
          }, "or"));
        }
        boite.appendChild(ligne);
      });
      if (!L.length) boite.appendChild(t_el("div", "t-msg", T("Il n'y a pas d'autre monde pour l'instant.")));
    });
  }

  // ---------- 4. l'écran de voyage ----------
  var DUREE = 3600;
  function ecranVoyage(n, quand, toutàcoup) {
    var css = "#bateau-voyage{position:fixed;inset:0;z-index:100000;overflow:hidden;background:linear-gradient(#9fdcf5 0%,#d6f3fb 46%,#3fb6d8 46%,#1b78b8 100%);color:#fff;opacity:0;transition:opacity .45s}" +
      "#bateau-voyage.on{opacity:1}#bateau-voyage .sol{position:absolute;left:62%;top:9%;width:15vmin;height:15vmin;border-radius:50%;background:#ffe27a;box-shadow:0 0 6vmin #fff3b0}" +
      "#bateau-voyage .nuage{position:absolute;height:5vmin;width:16vmin;border-radius:5vmin;background:#fff;opacity:.9;animation:bv-nuage 14s linear infinite}" +
      "#bateau-voyage .vagues{position:absolute;left:-10%;width:120%;height:4vmin;opacity:.55;background:repeating-radial-gradient(circle at 50% 100%,transparent 0 2.2vmin,#fff 2.3vmin 2.8vmin,transparent 2.9vmin 5vmin);animation:bv-vague 3.2s linear infinite}" +
      "#bateau-voyage .nav{position:absolute;left:50%;top:30%;width:44vmin;margin-left:-22vmin;animation:bv-bascule 2.2s ease-in-out infinite}" +
      "#bateau-voyage .texte{position:absolute;left:0;right:0;bottom:7%;text-align:center;padding:0 6%;text-shadow:0 2px 6px rgba(0,40,80,.6)}" +
      "#bateau-voyage h2{margin:0 0 .4em;font-size:clamp(22px,6vmin,40px)}#bateau-voyage p{margin:0;font-size:clamp(15px,3.6vmin,22px)}" +
      "@keyframes bv-bascule{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(1.6vmin) rotate(3deg)}}" +
      "@keyframes bv-vague{from{transform:translateX(0)}to{transform:translateX(-5vmin)}}@keyframes bv-nuage{from{transform:translateX(-30vmin)}to{transform:translateX(130vw)}}";
    var st = document.createElement("style"); st.id = "bateau-voyage-css"; st.textContent = css; document.head.appendChild(st);
    var el = document.createElement("div"); el.id = "bateau-voyage"; el.setAttribute("role", "status");
    el.innerHTML = "<div class=\"sol\"></div><div class=\"nuage\" style=\"top:12%;left:0\"></div><div class=\"nuage\" style=\"top:24%;left:0;animation-delay:-7s;width:11vmin\"></div>" +
      "<svg class=\"nav\" viewBox=\"0 0 200 190\" aria-hidden=\"true\"><path d=\"M100 8 L100 118 L172 118 Z\" fill=\"#fff\"/><path d=\"M96 18 L96 118 L34 118 Z\" fill=\"#fff6dc\"/><rect x=\"97\" y=\"4\" width=\"5\" height=\"122\" fill=\"#6b4a2c\"/><path d=\"M102 4 L128 12 L102 20 Z\" fill=\"#ff7a59\"/>" +
      "<path d=\"M18 126 H182 L160 170 Q100 184 40 170 Z\" fill=\"#9a6232\"/><rect x=\"22\" y=\"128\" width=\"156\" height=\"11\" fill=\"#fff1d0\"/><rect x=\"62\" y=\"96\" width=\"36\" height=\"30\" rx=\"4\" fill=\"#f6e3b8\"/><rect x=\"58\" y=\"90\" width=\"44\" height=\"9\" rx=\"3\" fill=\"#d9544a\"/><rect x=\"70\" y=\"104\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#6fb6e8\"/><rect x=\"84\" y=\"104\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#6fb6e8\"/>" +
      "<circle cx=\"150\" cy=\"150\" r=\"6\" fill=\"#2a2a2a\"/><circle cx=\"150\" cy=\"150\" r=\"2\" fill=\"#fff\"/></svg>" +
      "<div class=\"vagues\" style=\"top:52%\"></div><div class=\"vagues\" style=\"top:61%;animation-duration:2.4s\"></div><div class=\"vagues\" style=\"top:72%;animation-duration:4s\"></div>" +
      "<div class=\"texte\"><h2></h2><p></p></div>";
    el.querySelector("h2").textContent = T("En route vers {nom} !", { nom: T(NOMS_DANS[n]) });
    el.querySelector("p").textContent = T(ASTUCES[Math.floor(Math.random() * ASTUCES.length)]);
    document.body.appendChild(el);
    if (toutàcoup) { el.style.transition = "none"; el.classList.add("on"); }   // Codeur 406 : à l'arrivée, l'écran est déjà là (pas de fondu)
    else requestAnimationFrame(function () { el.classList.add("on"); });
    if (quand) setTimeout(quand, DUREE);
  }

  var enVoyage = false;
  function partir(n) {
    if (enVoyage) return;
    var e = etatDestination(n); if (!e.ok) { messageTemporaire(e.texte); return; }
    enVoyage = true;
    try { sessionStorage.setItem("zoomiko-voyage", String(n)); } catch (er) { /* rien */ }
    ecranVoyage(n, function () {
      var r;
      try { preparerArrivee(n); r = MONDES.voyager(n); } catch (er) { console.error(er); r = { ok: false, raison: "erreur" }; }
      if (!r || !r.ok) {   // le voyage n'a pas eu lieu : on revient doucement
        enVoyage = false;
        var el = document.getElementById("bateau-voyage"); if (el) el.remove();
        try { sessionStorage.removeItem("zoomiko-voyage"); } catch (er) { /* rien */ }
        messageTemporaire(T("Le bateau n'a pas pu partir. Réessaie dans un instant !"));
      }
    });
  }

  // Codeur 406 : à l'arrivée (page rechargée après un voyage), l'écran de voyage en mer est remis TOUT DE SUITE (pas d'accueil, pas d'écran blanc) :
  // window.VOYAGE_ARRIVEE = n dit à jeu.js de sauter l'écran d'accueil ; l'écran part (fondu) quand le monde est prêt (etat ni « chargement » ni « depart »), au bout de 1,5 s au moins.
  // Sans voyage (pas de drapeau en sessionStorage) : rien ne change. Garde-fou : l'écran s'en va de toute façon après 40 s.
  function bienvenue() {
    var n = 0; try { n = +sessionStorage.getItem("zoomiko-voyage"); } catch (e) { return; }
    if (n !== 1 && n !== 2 && n !== 3) { try { sessionStorage.removeItem("zoomiko-voyage"); } catch (e) { /* rien */ } return; }
    window.VOYAGE_ARRIVEE = n;
    try { ecranVoyage(n, null, true); } catch (e) { console.error(e); }
    var debut = Date.now(), fini = false;
    function arrivee() {
      if (fini) return; fini = true; clearInterval(t);
      try { sessionStorage.removeItem("zoomiko-voyage"); } catch (e) { /* rien */ }
      var el = document.getElementById("bateau-voyage");
      if (el) { el.style.transition = "opacity .6s"; el.style.pointerEvents = "none"; el.classList.remove("on"); setTimeout(function () { try { el.remove(); } catch (e) { /* rien */ } }, 700); }
      try { if (typeof messageTemporaire === "function" && etat !== "chargement" && etat !== "depart") messageTemporaire(T("Tu arrives dans {nom} !", { nom: T(NOMS_DANS[n]) }), 4500); } catch (e) { /* rien */ }
    }
    var t = setInterval(function () {
      var pret = false;
      try { pret = etat !== "chargement" && etat !== "depart" && !!(window.MONDES && MONDES.actif() === n); /* "pre" ou "histoire" (le petit récit d'arrivée) : le monde est là */ } catch (e) { /* jeu pas prêt */ }
      if ((pret && Date.now() - debut > 1500) || Date.now() - debut > 40000) arrivee();
    }, 200);
  }
  bienvenue();

  window.BATEAU = { poser: poserBateau, ouvrir: ouvrirBateau, partir: partir, etatDestination: etatDestination, destinations: destinations, mouillage: function () { return B.mouillage; }, groupe: function () { return B.groupe; } };
  window.poserBateau = poserBateau;
})();
