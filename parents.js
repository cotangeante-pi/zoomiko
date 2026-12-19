// La page des parents : un résumé simple de ce que l'enfant a découvert, son temps de jeu, les réglages utiles et des idées d'activités à faire dehors, avec un adulte.
// Globale : ouvrirParents() (bouton « Pour les parents » du menu pause, menu.js). Rien ne quitte l'ordinateur : tout est lu dans la partie, sans rien modifier
// (sauf partie.parents.jours, voir plus bas, créé à la demande ; les anciennes parties sans ce champ marchent comme avant).
// DONNÉES : partie.parents = { jours: { "AAAA-MM-JJ": secondes de jeu ce jour-là } } (14 derniers jours). Un suivi léger (toutes les 2 s) l'alimente à partir de partie.secondes,
//   le temps de jeu total que jeu.js compte déjà. Le temps de la semaine ne compte donc qu'à partir du moment où ce suivi existe : s'il n'y a rien, la page n'affiche rien.
// Besoin de : partie, etat, reglages, et (si présents) CREATURES, HERBIER, TRACES, TR_ANIMAL, NUAGES, CONSTELLATIONS, CYCLES, CULTURES, window.ouvrirReglages.
"use strict";

(function () {
  var fenetre = null, etatAvant = null, question = null, essais = 0, message = "";
  var suivi = { laPartie: null, debut: 0, dernier: 0 };

  // ---------- suivi du temps de jeu (session + jours) ----------
  function cleJour(d) { function p(n) { return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function suivre() {
    try {
      if (typeof partie === "undefined" || !partie || typeof partie.secondes !== "number" || !isFinite(partie.secondes)) return;
      if (suivi.laPartie !== partie) { suivi.laPartie = partie; suivi.debut = partie.secondes; suivi.dernier = partie.secondes; return; }
      var d = partie.secondes - suivi.dernier; suivi.dernier = partie.secondes;
      if (!(d > 0) || d > 60) return;
      if (!partie.parents || typeof partie.parents !== "object" || Array.isArray(partie.parents)) partie.parents = {};
      if (!partie.parents.jours || typeof partie.parents.jours !== "object" || Array.isArray(partie.parents.jours)) partie.parents.jours = {};
      var j = partie.parents.jours, k = cleJour(new Date());
      j[k] = Math.round(((j[k] || 0) + d) * 10) / 10;
      var cles = Object.keys(j).sort();
      while (cles.length > 14) delete j[cles.shift()];
    } catch (e) { /* rien */ }
  }
  setInterval(suivre, 2000);

  function minutes(s) {
    var m = Math.round(s / 60);
    if (m < 1) return "moins d'une minute";
    if (m < 60) return m + " min";
    var h = Math.floor(m / 60), r = m % 60;
    return h + " h" + (r ? " " + (r < 10 ? "0" : "") + r : "");
  }
  function tempsSession() { return suivi.laPartie === partie && partie ? Math.max(0, partie.secondes - suivi.debut) : null; }
  function tempsSemaine() {
    try {
      var j = partie && partie.parents && partie.parents.jours;
      if (!j || typeof j !== "object") return null;
      var tot = 0, n = 0, auj = new Date();
      for (var i = 0; i < 7; i++) {
        var d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - i);
        var v = j[cleJour(d)];
        if (typeof v === "number" && v > 0) { tot += v; n++; }
      }
      return n ? { total: tot, jours: n } : null;
    } catch (e) { return null; }
  }

  // ---------- lecture des découvertes (sans rien modifier) ----------
  function glob(nom) { try { return (0, eval)("typeof " + nom + " !== 'undefined' ? " + nom + " : null"); } catch (e) { return null; } }
  function cles(o) {   // clés d'un objet (ou valeurs d'un tableau de noms) de la partie
    if (!o) return [];
    if (Array.isArray(o)) return o.filter(function (x) { return typeof x === "string"; });
    if (typeof o === "object") return Object.keys(o).filter(function (k) { return o[k]; });
    return [];
  }
  function exemples(noms, max) {
    var l = noms.filter(Boolean); if (!l.length) return "";
    var s = l.slice(0, max || 3).join(", ");
    return l.length > (max || 3) ? s + "…" : s;
  }
  // noms des tables qui ne sont pas globales (nuages.js, etoiles.js, cycle.js, potager.js) : listes courtes, copiées ici
  var NOMS = {
    NUAGES: { cumulus: "cumulus", cirrus: "cirrus", stratus: "stratus", cumulonimbus: "cumulonimbus" },
    CONSTELLATIONS: { "grande-ourse": "Grande Ourse", "petite-ourse": "Petite Ourse", cassiopee: "Cassiopée", orion: "Orion" },
    CYCLES: { grenouille: "la grenouille", papillon: "le papillon", libellule: "la libellule" },
    CULTURES: { radis: "radis", salade: "salade", tomate: "tomates", haricot: "haricots verts", potiron: "potiron" }
  };
  function nomsDe(table, ids) {
    var t = glob(table);
    return ids.map(function (id) {
      if (t && t.length) for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i].nom;
      return NOMS[table] && NOMS[table][id] || null;
    });
  }
  function total(table) { var t = glob(table); return t && t.length ? t.length : NOMS[table] ? Object.keys(NOMS[table]).length : null; }
  function ligne(titre, nb, total, ex, aide) {
    return { titre: titre, nb: nb, total: total, ex: ex || "", aide: aide || "" };
  }
  function cachees() { return typeof ACTIVITES_VISIBLES !== "undefined" && !ACTIVITES_VISIBLES; }   // Codeur 263 : voir reglages-activites.js
  function decouvertes() {
    var p = partie || {}, L = [];
    var CR = glob("CREATURES"), nCr = CR ? CR.filter(function (c) { return !c.monde; }).length : null;   // Codeur 394 : sans les créatures du monde 2
    var vues = cles(p.vues), caps = cles(p.capturees);
    L.push(ligne("Créatures observées", vues.length, nCr, exemples(caps.length ? caps : vues)));
    L.push(ligne("Créatures capturées", caps.length, nCr, ""));
    var hb = glob("HERBIER"), hbIds = cles(p.herbier).filter(function (k) { return !hb || hb.some(function (x) { return x.id === k; }); });
    L.push(ligne("Plantes de l'herbier", hbIds.length, hb ? hb.length : null, exemples(nomsDe("HERBIER", hbIds))));
    var tr = glob("TRACES"), trIds = [];
    if (p.traces && typeof p.traces === "object") trIds = Object.keys(p.traces).filter(function (k) { return p.traces[k] >= 1 && (!tr || tr.some(function (x) { return x.id === k; })); });
    var animaux = [], TA = glob("TR_ANIMAL");
    trIds.forEach(function (id) {
      var t = tr && tr.filter(function (x) { return x.id === id; })[0];
      var a = t && TA && TA[t.animal] && TA[t.animal].nom;
      if (a && animaux.indexOf(a) < 0) animaux.push(a);
    });
    L.push(ligne("Empreintes reconnues", trIds.length, tr ? tr.length : null, exemples(animaux)));
    var nu = cles(p.nuages && p.nuages.reconnus).filter(function (k) { return NOMS.NUAGES[k]; });
    L.push(ligne("Nuages reconnus", nu.length, total("NUAGES"), exemples(nomsDe("NUAGES", nu))));
    var et = cles(p.etoiles && p.etoiles.reconnues).filter(function (k) { return NOMS.CONSTELLATIONS[k]; });
    L.push(ligne("Constellations reconnues", et.length, total("CONSTELLATIONS"), [exemples(nomsDe("CONSTELLATIONS", et)), p.etoiles && p.etoiles.polaire ? "l'étoile Polaire trouvée" : ""].filter(Boolean).join(" ; ")));
    var cyF = cles(p.cycle && p.cycle.finis).filter(function (k) { return NOMS.CYCLES[k]; });
    L.push(ligne("Métamorphoses observées en entier", cyF.length, total("CYCLES"), exemples(nomsDe("CYCLES", cyF))));
    var pot = p.potager && p.potager.total, potIds = cles(pot).filter(function (k) { return NOMS.CULTURES[k]; }), nPot = 0;
    potIds.forEach(function (k) { nPot += +pot[k] || 0; });
    L.push(ligne("Légumes récoltés", nPot, null, exemples(nomsDe("CULTURES", potIds))));
    var co = p.compost || {};
    if ((co.nbTerreau || 0) > 0 || (co.bons || 0) > 0) L.push(ligne("Compost et tri", co.nbTerreau || 0, null, (co.nbTerreau ? "terreau fabriqué" : "") + (co.nbTerreau && co.bons ? " ; " : "") + (co.bons ? co.bons + " déchets bien triés" : "")));
    else L.push(ligne("Compost et tri", 0, null, ""));
    var fe = p.ferme || {}, fT = Math.max(0, Math.floor(+fe.total) || 0);
    L.push(ligne(fT >= 5 ? "Ferme : jours de soins (trophée Soins de la ferme gagné)" : "Ferme : jours de soins complets", fT, 5, ""));
    var ab = p.abeilles || {}, abV = (ab.vues && typeof ab.vues === "object") ? ab.vues : {}, abN = ["abeille", "bourdon", "osmie", "syrphe", "papillon"].filter(function (k) { return abV[k]; }).length;
    var abJ = (ab.jeu && ab.jeu.n > 0) ? "jeu fini" : "jeu pas encore fini", abR = ab.rucher ? "rucher vu" : "rucher pas encore vu";
    L.push(ligne(abN >= 5 && ab.jeu && ab.jeu.n > 0 && ab.rucher && abV.pollinisation ? "Pollinisateurs (trophée Amitié des pollinisateurs gagné)" : "Pollinisateurs observés (" + abJ + ", " + abR + ")", abN, 5, ""));
    var mtn = Math.max(0, Math.floor(+(p.meteo && p.meteo.n)) || 0);
    L.push(ligne(mtn >= 7 ? "Relevés à la station météo (trophée Météo en herbe gagné)" : "Relevés à la station météo", Math.min(mtn, 7), 7, ""));
    var en = p.energie || {}, enV = (en.vues && typeof en.vues === "object") ? en.vues : {}, enN = ["eau", "vent", "meule", "alternateur", "renouv", "secu"].filter(function (k) { return enV[k]; }).length;
    L.push(ligne(enN >= 6 && (en.n || 0) > 0 ? "Moulin et éolienne (trophée Énergie du village gagné)" : "Moulin et éolienne : fiches de Morgan (" + ((en.n || 0) > 0 ? "lampes du village allumées" : "jeu des lampes pas encore fini") + ")", enN, 6, ""));
    var at = p.atelier || {}, atF = (at.fait && typeof at.fait === "object") ? ["jouet", "velo", "livre", "pull"].filter(function (k) { return typeof at.fait[k] === "number" && isFinite(at.fait[k]); }).length : 0;
    var atV = (at.vues && typeof at.vues === "object") ? Object.keys(at.vues).length : 0;
    L.push(ligne(atF >= 4 && atV >= 4 ? "Atelier de réparation (trophée Atelier de réparation gagné)" : "Atelier de réparation : objets réparés avec Charlie, une réparation par jour, outils seulement avec un adulte", atF, 4, ""));
    var ppL = typeof papierLu === "function" ? papierLu(p) : { feuille: false, fiches: 0 };
    L.push(ligne(ppL.feuille ? "Papier recyclé à l'atelier : feuille faite (fond « papier recyclé » ouvert dans le cahier de dessins), le mixeur est manié par l'adulte, Charlie" : "Papier recyclé à l'atelier (après une réparation) : déchirer, tremper, mixer (par l'adulte seulement), étaler, presser, sécher", ppL.fiches, 3, ""));
    var cm = p.comptage || {}, cmN = Math.max(0, Math.floor(+cm.n) || 0);
    L.push(ligne(cmN >= 3 ? "Comptage des oiseaux (trophée Comptage des oiseaux gagné)" : "Comptage des oiseaux de la mangeoire en hiver (un comptage récompensé par jour, de jour, avec un adulte)", Math.min(cmN, 3), 3, ""));
    var dsN = typeof dessinsGardes === "function" ? dessinsGardes(p) : 0;
    L.push(ligne("Cahier de dessins : dessins gardés dans la galerie (au plus 12, restent sur l'ordinateur)", dsN, 12, ""));
    var cdn = Math.max(0, Math.floor(+(p.cadran && p.cadran.n)) || 0);
    L.push(ligne(cdn >= 3 ? "Cadran solaire du village (trophée Heure au soleil gagné)" : "Cadran solaire du village : lire l'heure sur l'ombre et jouer à « Quelle heure est-il ? » (activité vraie à faire dehors avec un adulte : ne jamais regarder le Soleil)", Math.min(cdn, 3), 3, ""));
    var ptL = typeof pontsLu === "function" ? pontsLu(p) : { formes: 0, fiches: 0, defi: false };
    L.push(ligne(ptL.formes >= 4 ? "Ponts du ruisseau (trophée Ponts du ruisseau gagné) : poutre, arc, treillis et pont suspendu" : "Ponts du ruisseau : atelier de maquettes (une planche, un arc, des triangles, des câbles) ; les nombres sont inventés pour jouer. Dehors : pas de jeu sur un vrai pont non sécurisé, au bord de l'eau toujours avec un adulte", ptL.formes, 4, ""));
    var bi = p.biblio || {}, biN = (bi.lus && typeof bi.lus === "object") ? ["abeille", "eau", "pain", "nuit", "saisons", "etoiles", "ver"].filter(function (k) { return isFinite(bi.lus[k]); }).length : 0;
    L.push(ligne(biN >= 7 ? "Petite bibliothèque du village (trophée Lectures du village gagné)" : "Petite bibliothèque du village : livres lus jusqu'au bout, avec leurs 2 questions", biN, 7, ""));
    var ar = p.arbre || {}, arS = (ar.saisons && typeof ar.saisons === "object") ? ar.saisons : {}, arN = ["printemps", "été", "automne", "hiver"].filter(function (k) { return arS[k] !== undefined && arS[k] !== null && arS[k] !== false; }).length;
    L.push(ligne(arN >= 4 ? "Grand chêne du village (trophée Saisons du grand chêne gagné)" : "Grand chêne du village : saisons observées" + (ar.tour ? " (tour du tronc fait)" : ""), arN, 4, ""));
    var so = p.sol || {}, soV = (so.vues && typeof so.vues === "object") ? so.vues : {}, soN = ["ver", "cloporte", "iule", "escargot", "carabe"].filter(function (k) { return soV[k]; }).length;
    L.push(ligne(soN >= 5 ? "Petites bêtes du sol (trophée Explorer le sol gagné)" : "Petites bêtes du sol observées sous la planche (" + ((so.jeu && so.jeu.n > 0) ? "jeu fini" : "jeu pas encore fini") + ")", soN, 5, ""));
    var ma = p.mare || {}, maV = (ma.vues && typeof ma.vues === "object") ? ma.vues : {}, maN = ["gerris", "notonecte", "libellule", "tetard", "triton", "limnee", "daphnie"].filter(function (k) { return maV[k]; }).length;
    L.push(ligne(maN >= 5 ? "Petites bêtes de la mare (trophée Secrets de la mare gagné)" : "Petites bêtes de la mare observées à l'épuisette, avec un adulte au bord de l'eau (" + ((ma.jeu && ma.jeu.n > 0) ? "jeu fini" : "jeu pas encore fini") + ")", Math.min(maN, 5), 5, ""));
    var chd = p.chaine || {}, chN = (chd.faites && typeof chd.faites === "object" && !Array.isArray(chd.faites)) ? Object.keys(chd.faites).filter(function (k) { return chd.faites[k] && /^soleil-.*-heron$/.test(k); }).length : 0;
    L.push(ligne("Qui mange qui à la mare ? (jeu de cartes : on pose dans l'ordre une chaîne vraie, du Soleil aux algues, aux petites bêtes de l'eau, aux petits poissons puis au héron ; « se nourrit de », sans aucune image de chasse ; une carte mal placée revient avec un indice, sans pénalité ; défi des 5 maillons " + (chd.defi ? "réussi" : "pas encore réussi") + " ; fiche « Et si une espèce disparaît ? » " + (chd.fiche ? "lue" : "pas encore lue") + " ; le trophée demande 3 chaînes différentes)", Math.min(chN, 3), 3, ""));
    var em = p.empreintes || {}, emV = (em.vus && typeof em.vus === "object" && !Array.isArray(em.vus)) ? em.vus : {}, emN = ["renard", "chevreuil", "lievre", "sanglier", "heron"].filter(function (k) { return emV[k]; }).length;
    L.push(ligne(emN >= 5 ? "Pistes d'animaux de l'étang (trophée Sur la piste des animaux gagné)" : "Pistes d'animaux de l'étang : empreintes reconnues puis animal aperçu de loin, sans le déranger", Math.min(emN, 5), 5, ""));
    var cvd = p.cerfvolant || {}, cvF = typeof cvd.fait === "number" && isFinite(cvd.fait) && cvd.fait >= 0;
    L.push(ligne(cvF && cvd.defi ? "Cerf-volant (fabriqué à l'atelier, défi des 20 secondes réussi, avec un adulte : jamais par orage, loin des lignes électriques, des routes et des arbres)" : "Cerf-volant : fabriqué à l'atelier puis lancé dans la prairie un jour de vent, dans un grand champ dégagé", cvF ? 1 : 0, 1, ""));
    var pvd = p.pluvio || {}, pvN = (pvd.notes && typeof pvd.notes === "object" && !Array.isArray(pvd.notes)) ? Object.keys(pvd.notes).filter(function (k) { return +pvd.notes[k] >= 0.5; }).length : 0;
    L.push(ligne(pvd.defi ? "Pluviomètre (fabriqué avec une bouteille coupée par un adulte, 5 jours de pluie notés : 1 mm de pluie = 1 litre d'eau par m²)" : "Pluviomètre fabriqué à l'atelier (la bouteille est coupée par un adulte), posé dans le jardin : jours de pluie notés", Math.min(pvN, 5), 5, ""));
    var grd = p.graines || {}, grV = (grd.vues && typeof grd.vues === "object" && !Array.isArray(grd.vues)) ? ["pissenlit", "erable", "bardane", "gland", "cerise"].filter(function (k) { return grd.vues[k]; }).length : 0;
    L.push(ligne(grV >= 5 && grd.exp ? "Graines voyageuses (5 graines trouvées en été et en automne, expérience de la chute faite : on ne goûte jamais une graine ou un fruit sauvage sans un adulte)" : "Graines voyageuses : 5 graines à trouver dans la prairie et sous les arbres en été et en automne, et une petite expérience (graine d'érable qui tourne en tombant)", Math.min(grV, 5), 5, ""));
    var bgd = p.bourgeons || {}, bgV = (bgd.vues && typeof bgd.vues === "object" && !Array.isArray(bgd.vues)) ? ["chene", "hetre", "bouleau", "erable", "noisetier"].filter(function (k) { return bgd.vues[k]; }).length : 0;
    L.push(ligne(bgV >= 5 ? "Bourgeons d'hiver (5 arbres reconnus à leurs bourgeons et à leur écorce : on regarde sans casser les rameaux)" : "Bourgeons d'hiver : en hiver seulement, reconnaître 5 arbres du jeu à la loupe par leurs bourgeons et leur écorce (une erreur ne coûte rien)", Math.min(bgV, 5), 5, ""));
        var oad = p.ombreArbre || {}, oaN = (oad.mes && typeof oad.mes === "object" && !Array.isArray(oad.mes)) ? Math.min(3, Object.keys(oad.mes).length) : 0;
    L.push(ligne(oaN >= 3 ? "Mesurer un arbre avec son ombre (3 arbres mesurés : bâton d'un mètre, rapport des ombres, calcul de la hauteur ; dehors, seulement avec un adulte, sans jamais regarder le Soleil)" : "Mesurer un arbre avec son ombre : par temps de soleil, comparer l'ombre d'un bâton d'un mètre et celle d'un arbre du jeu pour calculer sa hauteur (3 arbres à mesurer ; une erreur ne coûte rien)", oaN, 3, ""));
    var hbd = p.herbes || {}, hbT = (hbd.total && typeof hbd.total === "object" && !Array.isArray(hbd.total)) ? ["menthe", "basilic", "thym", "lavande", "romarin"].filter(function (k) { return hbd.total[k] > 0; }).length : 0;
    L.push(ligne(hbT >= 5 ? "Coin des herbes (menthe, basilic, thym, lavande et romarin plantés à leur saison, arrosés, récoltés, avec l'odeur d'une feuille décrite en mots : on ne goûte jamais une plante qu'on ne connaît pas, et même une herbe connue se lave et se mange avec un adulte)" : "Coin des herbes : 5 herbes aromatiques à planter, arroser et récolter selon les saisons au jardin du jeu, puis à sentir en frottant une feuille ; la règle : on ne goûte jamais une plante inconnue et on demande toujours à un adulte", Math.min(hbT, 5), 5, ""));
    var cxd = p.cailloux || {}, cxV = (cxd.vues && typeof cxd.vues === "object" && !Array.isArray(cxd.vues)) ? ["galet", "granite", "calcaire", "ardoise", "gres"].filter(function (k) { return cxd.vues[k]; }).length : 0;
    L.push(ligne(cxV >= 5 ? "Collection de cailloux (5 roches reconnues à la loupe : dans la vraie nature, un seul petit caillou et seulement là où c'est permis, jamais dans un site protégé ; le test du vinaigre sur le calcaire se fait avec un adulte)" : "Collection de cailloux : 5 vraies roches à trouver près du ruisseau, des grottes et de la falaise, à regarder à la loupe et à nommer (une erreur ne coûte rien ; le vinaigre sur le calcaire se fait avec un adulte)", Math.min(cxV, 5), 5, ""));
    var mld = p.moulages || {}, mlF = (mld.faits && typeof mld.faits === "object" && !Array.isArray(mld.faits)) ? ["renard", "chevreuil", "lievre", "sanglier", "heron"].filter(function (k) { return mld.faits[k]; }).length : 0;
    L.push(ligne(mlF >= 5 ? "Moulages d'empreintes (5 empreintes de l'étang moulées en plâtre : le plâtre est préparé par un adulte dans l'histoire, on ne moule que l'empreinte et on laisse le lieu propre)" : "Moulages d'empreintes : après avoir reconnu une empreinte de l'étang, la mouler en 5 étapes (carton, plâtre préparé par un adulte, attente, soulever, pinceau ; une erreur ne coûte rien)", Math.min(mlF, 5), 5, ""));
    var rcd = p.ricochets || {}, rcR = (typeof rcd.record === "number" && isFinite(rcd.record)) ? Math.max(0, Math.min(5, Math.floor(rcd.record))) : 0;
    L.push(ligne(rcd.defi ? "Ricochets (5 rebonds réussis sur l'étang : jamais vers quelqu'un ni vers un animal, on regarde qu'il n'y a personne en face, avec un adulte près de l'eau)" : "Ricochets : lancer des galets plats sur l'étang (pas au printemps : œufs et têtards ; jamais vers quelqu'un ni vers un animal ; avec un adulte près de l'eau)", rcR, 5, ""));
    var ndd = p.noeuds || {}, ndF = (ndd.faits && typeof ndd.faits === "object" && !Array.isArray(ndd.faits)) ? ["plat", "demi", "chaise", "huit"].filter(function (k) { return typeof ndd.faits[k] === "number" && isFinite(ndd.faits[k]); }).length : 0;
    L.push(ligne(ndF >= 4 ? "Les 4 nœuds de l'atelier (nœud plat, demi-clé, nœud de chaise, nœud de huit), appris avec une corde qui bouge puis remis dans l'ordre ; à refaire avec un lacet, et pour tout nœud qui retient quelqu'un, avec un adulte" : "Les nœuds de l'atelier (nœud plat, demi-clé, nœud de chaise, nœud de huit) : regarder la corde bouger, remettre les étapes dans l'ordre ; à refaire avec un lacet", ndF, 4, ""));
    var sbd = p.sablier || {}, sbF = (sbd && typeof sbd === "object" && typeof sbd.fab === "number" && isFinite(sbd.fab) ? 1 : 0) + (typeof sbd.defi === "number" && isFinite(sbd.defi) ? 1 : 0);
    L.push(ligne("Sablier de l'atelier (deux bouteilles et du sable sec ; le trou dans le bouchon est percé par un adulte ; régler la quantité de sable pour durer environ une minute, et deux minutes pour se brosser les dents)", sbF, 2, ""));
    var bld = p.balance || {}, blF = (typeof bld.fab === "number" && isFinite(bld.fab) ? 1 : 0) + (typeof bld.defi === "number" && isFinite(bld.defi) ? 1 : 0);
    L.push(ligne("Balance à deux plateaux de l'atelier (un cintre accroché à une poignée et deux gobelets pendus à des ficelles de même longueur, percés par un adulte ; la balance doit être droite à vide ; le côté le plus lourd descend ; l'enfant devine d'abord, sans pénalité, puis range quatre objets du plus léger au plus lourd ; les masses affichées sont des ordres de grandeur « environ » ; un gros bouchon de liège est plus léger qu'un petit caillou ; la masse n'est pas le poids, expliqué simplement)", blF, 2, ""));
    var amd = p.aimants || {}, amF = (typeof amd.defi === "number" && isFinite(amd.defi) ? 1 : 0) + (typeof amd.papier === "number" && isFinite(amd.papier) ? 1 : 0) + (amd.poles && amd.poles.a && amd.poles.r ? 1 : 0);
    L.push(ligne("Aimants de l'atelier (l'enfant devine d'abord si l'aimant attire un objet, sans pénalité, puis regarde ; l'aimant attire le fer, le nickel, le cobalt et la plupart des aciers : un trombone, un clou, une pièce de 1 centime sont attirés, l'aluminium, le bois, le plastique et une pièce de 20 centimes ne le sont pas ; deux pôles identiques se repoussent, deux pôles différents s'attirent ; l'aimant agit à travers une feuille de papier ; la Terre se comporte comme un grand aimant, ce qui fait marcher la boussole ; sécurité : ne jamais mettre un aimant dans la bouche, et prévenir un adulte tout de suite si un petit enfant en avale un)", amF, 3, ""));
    var lvd = p.levier || {}, lvF = (typeof lvd.defi === "number" && isFinite(lvd.defi) ? 1 : 0) + (typeof lvd.appui === "number" && isFinite(lvd.appui) ? 1 : 0) + (typeof lvd.pivot === "number" && isFinite(lvd.pivot) ? 1 : 0);
    L.push(ligne("Levier de l'atelier (une planche sur un rondin soulève un gros caillou de 30 kg environ ; l'enfant règle le point d'appui et l'endroit où il appuie, devine « plus facile, plus dur ou pareil », sans pénalité, puis voit une flèche de force ; il faut moins de force quand on appuie loin du point d'appui, et aussi quand le caillou en est proche, car la force multipliée par la distance au point d'appui est la même des deux côtés ; exemples vrais : bascule du parc, pied-de-biche, brouette, casse-noix, pince, ciseaux ; ce qu'on gagne en force, on le perd en distance ; sécurité : ne jamais soulever seul quelque chose de lourd, un adulte aide)", lvF, 3, ""));
    var eed = p.etatseau || {}, eeF = (eed.glacon && eed.glacon.s && eed.glacon.m ? 1 : 0) + (typeof eed.eva === "number" && isFinite(eed.eva) ? 1 : 0) + (eed.buee && eed.buee.f && eed.buee.t ? 1 : 0) + (typeof eed.defi === "number" && isFinite(eed.defi) ? 1 : 0);
    L.push(ligne("L'eau sous toutes ses formes à l'atelier (l'enfant devine d'abord, sans pénalité, puis regarde : un glaçon fond plus vite au soleil ou dans la main qu'à l'ombre ; l'eau d'une soucoupe s'évapore plus vite au soleil, on la revoit quelques heures plus tard en accéléré ou le lendemain du jeu, et la vapeur d'eau est invisible ; la buée sur un verre d'eau très froide vient de la vapeur d'eau de l'air, pas du verre ; l'eau gèle à 0 °C dans des conditions ordinaires et la glace flotte ; un nuage est fait de minuscules gouttes ou de cristaux de glace ; défi : remettre dans l'ordre glace, eau, vapeur, gouttes ; sécurité : jamais d'eau chaude ni bouillante pour ces expériences, un adulte s'occupe de la casserole)", eeF, 4, ""));
    var isd = p.instruments || {}, isF = (isd.fab && typeof isd.fab === "object" && !Array.isArray(isd.fab)) ? ["eau", "elast", "maraca"].filter(function (k) { return typeof isd.fab[k] === "number" && isFinite(isd.fab[k]); }).length : 0;
    L.push(ligne("Instruments faits maison à l'atelier (verres d'eau tapés doucement, boîte à élastiques, maracas ; plus d'eau = son plus grave, plus ça vibre vite = plus aigu ; une barre de hauteur montre la note quand le son est coupé ; les verres en verre se manipulent avec un adulte, on ne tire jamais un élastique vers le visage)", isF, 3, ""));
    var tfd = p.telficelle || {}, tfF = (typeof tfd.fab === "number" && isFinite(tfd.fab) ? 1 : 0) + (typeof tfd.defi === "number" && isFinite(tfd.defi) ? 1 : 0) + (typeof tfd.tendue === "number" && isFinite(tfd.tendue) ? 1 : 0);
    L.push(ligne("Téléphone à ficelle de l'atelier (deux pots de yaourt percés par un adulte et une ficelle ; l'enfant règle la ficelle tendue, lâche, pincée ou contre un objet, sa longueur et le fil, devine « mieux, moins bien ou pareil » sans pénalité et voit une onde avancer, sans micro ni son ; la voix fait vibrer le fond du pot et la vibration voyage le long de la ficelle tendue ; lâche ou pincée, le son passe très mal ; plus la ficelle est longue, plus le son s'affaiblit ; un fil fin et peu élastique transmet souvent mieux que la laine ; le son voyage dans l'air, l'eau et le bois, pas dans le vide ; le niveau de 0 à 5 est un dessin, pas une mesure ; sécurité : un adulte perce les pots, on parle doucement, jamais de ficelle autour du cou)", tfF, 3, ""));
    var std = p.statique || {}, stF = (typeof std.frotte === "number" && isFinite(std.frotte) ? 1 : 0) + (typeof std.deux === "number" && isFinite(std.deux) ? 1 : 0) + (typeof std.defi === "number" && isFinite(std.defi) ? 1 : 0);
    L.push(ligne("Électricité statique à l'atelier (un ballon frotté sur la laine ou dans les cheveux ; en le frottant, de minuscules grains d'électricité passent d'un objet à l'autre ; le ballon attire les objets légers comme le papier, la plume, un mince filet d'eau ou une canette vide, mais pas un caillou ni un livre ; deux ballons frottés se repoussent ; ça marche souvent moins bien dans l'air humide ; la petite étincelle d'un pull ou d'une poignée de porte est la même chose en tout petit, et l'éclair en très grand (on reste à l'abri pendant l'orage) ; l'enfant devine sans pénalité, voit une animation, tout se voit à l'écran ; sécurité : jamais de jeu avec les prises ni les fils électriques)", stF, 3, ""));
    var pod = p.poulie || {}, poF = (typeof pod.defi === "number" && isFinite(pod.defi) ? 1 : 0) + (typeof pod.fixe === "number" && isFinite(pod.fixe) ? 1 : 0) + (typeof pod.mobile === "number" && isFinite(pod.mobile) ? 1 : 0);
    L.push(ligne("Poulie de l'atelier (un seau d'environ 10 kg à monter de 2 m, à la main, avec une poulie fixe, puis avec une poulie fixe et une poulie mobile ; l'enfant devine la force ou la corde à tirer, sans pénalité, puis voit une flèche de force ; la poulie fixe seule ne change pas la force mais on tire vers le bas, c'est plus pratique ; avec une poulie mobile, deux brins de corde portent le seau : il faut environ la moitié de la force mais deux fois plus de corde, en négligeant le poids de la poulie et les frottements ; on gagne en force et on perd en longueur, comme avec le levier ; exemples vrais : puits, grues de chantier, voiliers, stores, mât de drapeau ; sécurité : ne jamais se pencher au-dessus d'un puits, ne jamais passer sous une charge suspendue)", poF, 3, ""));
    var pid = p.planincline || {}, piF = (typeof pid.defi === "number" && isFinite(pid.defi) ? 1 : 0) + (typeof pid.force === "number" && isFinite(pid.force) ? 1 : 0) + (typeof pid.bille === "number" && isFinite(pid.bille) ? 1 : 0);
    L.push(ligne("Plan incliné de l'atelier (une caisse d'environ 10 kg à monter de 1 m en la poussant sur une planche de 2, 3, 4 ou 5 m ; l'enfant devine la force, le chemin ou la descente d'une bille, sans pénalité, puis voit une flèche de force ; en négligeant les frottements, la force est environ le poids multiplié par la hauteur et divisé par la longueur de la planche : deux fois plus long, environ deux fois moins de force mais deux fois plus de chemin, comme avec le levier et la poulie ; une bille descend plus vite sur une pente raide ; exemples vrais : rampes d'accès pour fauteuils roulants et poussettes, routes de montagne en lacets, toboggan, vis ; sécurité : ne jamais pousser seul quelque chose de lourd sur une pente, un adulte aide)", piF, 3, ""));
    var egd = p.engrenages || {}, egF = ["sens", "vitesse", "tours", "defi"].reduce(function (t, c) { return t + (typeof egd[c] === "number" && isFinite(egd[c]) ? 1 : 0); }, 0);
    L.push(ligne("Engrenages de l'atelier (des roues dentées qui s'engrènent vraiment ; l'enfant devine, sans pénalité, le sens, la vitesse ou le nombre de tours de la roue menée avec 2 roues, 3 roues ou la chaîne d'un vélo, puis choisit les roues d'un défi ; deux roues qui s'engrènent tournent en sens contraire, avec une roue au milieu la première et la dernière tournent dans le même sens, plateau et pignon d'un vélo tournent dans le même sens ; pour 1 tour de la menante, la menée fait dents de la menante divisées par dents de la menée, par exemple 12 dents qui mènent 36 dents font 1/3 de tour ; une petite roue qui mène une grande tourne moins vite mais avec plus de force ; exemples vrais : vélo, horloge, batteur à œufs à manivelle, essoreuse à salade, boîte de vitesses ; sécurité : ne jamais mettre les doigts dans des engrenages ou une chaîne qui tournent)", egF, 4, ""));
    var ldd = p.ludion || {}, ldF = ["serrer", "relacher", "bulle", "lest", "defi"].reduce(function (t, c) { return t + (typeof ldd[c] === "number" && isFinite(ldd[c]) ? 1 : 0); }, 0);
    L.push(ligne("Ludion de l'atelier (une bouteille en plastique pleine d'eau avec un capuchon de stylo lesté de pâte à modeler et une bulle d'air dedans ; l'enfant serre la bouteille ou relâche, règle le lest, devine sans pénalité, puis garde le ludion en place dans une zone ; serrer augmente la pression de l'eau, la bulle d'air est comprimée, le ludion pousse moins d'eau qu'il ne pèse et descend ; en relâchant il remonte ; vessie natatoire de beaucoup de poissons et ballasts des sous-marins : des idées voisines ; sécurité : bouteille en plastique seulement, jamais de verre, et ne jamais mettre le capuchon à la bouche)", ldF, 5, ""));
    var crd = p.cristaux || {}, crF = ["chaud", "evap", "forme", "calme", "defi"].reduce(function (t, c) { return t + (typeof crd[c] === "number" && isFinite(crd[c]) ? 1 : 0); }, 0);
    L.push(ligne("Cristaux de l'atelier (un verre d'eau chaude du robinet avec beaucoup de sel ou de sucre dissous, un fil accroché à un crayon posé sur le verre ; l'enfant prépare le verre, regarde les jours du jeu passer ou les accélère, devine sans pénalité, compare le sel et le sucre, un verre au calme et un verre bougé ; l'eau chaude dissout plus de sel ou de sucre que l'eau froide, quand l'eau s'évapore ou refroidit ce qui était dissous forme des cristaux, le sel forme souvent de petits cubes et le sucre des cristaux plus longs qui poussent souvent plus lentement, un verre au calme donne en général de plus beaux cristaux, flocons de neige, givre et stalactites sont aussi des cristaux ; sécurité : c'est un adulte qui s'occupe de l'eau chaude, jamais bouillante, et on ne goûte pas et ne boit pas la solution)", crF, 5, ""));
    var mid = p.miroirs || {}, miF = (typeof mid.rayon === "number" && isFinite(mid.rayon) ? 1 : 0) + (typeof mid.mot === "number" && isFinite(mid.mot) ? 1 : 0) + (typeof mid.peri === "number" && isFinite(mid.peri) ? 1 : 0) + (typeof mid.defi === "number" && isFinite(mid.defi) ? 1 : 0);
    L.push(ligne("Miroirs et périscope de l'atelier (un rayon de lampe dessiné sur un miroir : il repart avec le même angle qu'il arrive, mesuré par rapport à la perpendiculaire, et l'enfant tourne le miroir pour viser une cible ; un mot vu dans un miroir, inversé de gauche à droite et non de haut en bas ; le périscope, deux miroirs parallèles inclinés à 45° comme dans les sous-marins, souvent aujourd'hui aussi avec des caméras ; un défi à deux miroirs toujours résoluble ; l'enfant devine sans pénalité ; sécurité : jamais de rayon ni de reflet vers les yeux de quelqu'un ni vers le soleil, un miroir cassé on ne le touche pas et on prévient un adulte, un adulte aide à couper le carton)", miF, 4, ""));
    var cid = p.circuitelec || {}, ciF = ["boucle", "interrupt", "serie", "diode", "defi"].reduce(function (t, c) { return t + (typeof cid[c] === "number" && isFinite(cid[c]) ? 1 : 0); }, 0);
    L.push(ligne("Circuit électrique de l'atelier (une pile plate de 4,5 volts, des fils et une petite ampoule dessinés ; l'enfant choisit les pièces à poser, devine sans pénalité, teste dix objets entre deux fils et réussit un défi doux : une ampoule ne s'allume que si le courant peut faire toute la boucle, de la pile à l'ampoule et retour, un interrupteur ouvre ou ferme la boucle, les métaux (clé, trombone, papier d'aluminium, cuillère en métal) laissent passer le courant, la mine de crayon un peu, alors que le bois, le plastique, la gomme, le papier et le verre ne le laissent pas passer, deux ampoules à la suite brillent moins qu'une seule, une diode ne laisse passer le courant que dans un sens ; sécurité : seulement des piles, JAMAIS la prise de courant ni les fils de la maison, et ne jamais relier directement les deux bornes d'une pile, elle chauffe et s'abîme ; le court-circuit n'est montré dans le jeu que comme une erreur à éviter)", ciF, 5, ""));
    var bsd = p.aiguille || {}, bsF = ["nord", "devie", "defi", "frotter", "aimant", "terre", "tourner"].reduce(function (t, c) { return t + (typeof bsd[c] === "number" && isFinite(bsd[c]) ? 1 : 0); }, 0);
    L.push(ligne("Boussole fabriquée à l'atelier (une aiguille dessinée qu'on aimante en la frottant plusieurs fois, toujours dans le même sens, sur un aimant, puis qu'on pose sur un bouchon qui flotte dans une assiette d'eau : elle tourne, oscille un peu et s'aligne à peu près nord-sud, car la Terre se comporte comme un très grand aimant et l'aiguille montre le nord magnétique, proche du nord géographique ; un aimant ou un objet en fer posé tout près la fait dévier ; les marins, les randonneuses et les randonneurs s'en servent ; défi : retrouver le nord puis l'est, avec le même nord que la boussole du jeu ; sécurité : une aiguille pique, c'est un adulte qui la tient et la range, ne jamais avaler d'aimant ni d'aiguille, ranger les petits aimants loin des petits enfants)", bsF, 7, ""));
    var anm = p.anemo || {}, anF = (typeof anm.fab === "number" && isFinite(anm.fab) ? 1 : 0) + (Array.isArray(anm.rel) && anm.rel.length >= 3 ? 1 : 0) + (typeof anm.defi === "number" && isFinite(anm.defi) ? 1 : 0);
    L.push(ligne("Anémomètre en gobelets à l'atelier (4 gobelets, deux pailles croisées, une punaise piquée par un adulte, un crayon ; l'enfant devine comment il tourne, sans pénalité, puis compte les tours en 10 secondes selon le vrai vent du jeu : plus le vent est fort, plus il tourne vite ; la girouette montre d'où vient le vent, l'anémomètre sa force ; les stations météo ont souvent des anémomètres à coupelles ; échelle en mots, sans chiffre : calme, brise légère, bonne brise, vent fort ; relevés notés au carnet à des moments différents, le vent changeant souvent ; défi : trouver le moment le plus venteux de 3 relevés ; sécurité : pas de mesure dehors par grand vent ni pendant un orage, une punaise toujours piquée par un adulte)", anF, 3, ""));
    var fld = p.flotte || {}, flF = (fld.obj && typeof fld.obj === "object" && !Array.isArray(fld.obj)) ? ["bouchon", "caillou", "pomme", "cle", "feuille", "bois", "boule", "barque"].filter(function (k) { return fld.obj[k] === 1 || fld.obj[k] === 2; }).length : 0;
    L.push(ligne("Flotte ou coule ? au bord du ruisseau (8 objets : on devine, puis on regarde dans une bassine ; la matière et la forme comptent, une barque de pâte flotte alors qu'une boule coule ; se tromper ne coûte rien ; à la maison, avec un adulte, jamais dans la nature, et on reprend les objets après)", flF, 8, ""));
    var txd = p.tissage || {}, txF = (typeof txd.fab === "number" && isFinite(txd.fab) ? 1 : 0) + (txd.motifs && typeof txd.motifs === "object" && !Array.isArray(txd.motifs) && txd.motifs.rayures > 0 ? 1 : 0) + (txd.motifs && typeof txd.motifs === "object" && !Array.isArray(txd.motifs) && txd.motifs.carreaux > 0 ? 1 : 0);
    L.push(ligne("Petit métier à tisser de l'atelier (un métier en carton : le carton et les encoches sont coupés par un adulte ; les fils de chaîne sont tendus et le fil de trame passe dessus puis dessous, le rang suivant fait le contraire ; rayures en changeant la couleur de trame, carreaux avec une chaîne en bandes ; se tromper ne coûte rien)", txF, 3, ""));
    var bcd = p.bocal || {}, bcN = (bcd.jours && typeof bcd.jours === "object" && !Array.isArray(bcd.jours)) ? Math.min(Object.keys(bcd.jours).length, 5) : 0, bcF = (typeof bcd.fab === "number" && isFinite(bcd.fab) ? 1 : 0) + bcN;
    L.push(ligne("Bocal-jardin de l'atelier (un bocal en verre avec cailloux, terre, mousse, une petite plante et un peu d'eau, à manipuler avec un adulte ; on l'observe un jour par jour : la buée se forme avec la chaleur et le soleil, puis les gouttes retombent, c'est un petit cycle de l'eau ; on n'y enferme jamais d'animal ; la plante a besoin de lumière, mais pas de plein soleil brûlant)", bcF, 6, ""));
    var vcd = p.volcan || {}, vcN = (vcd.essais && typeof vcd.essais === "object" && !Array.isArray(vcd.essais)) ? Math.min(Object.keys(vcd.essais).length, 9) : 0, vcF = (typeof vcd.fab === "number" && isFinite(vcd.fab) ? 1 : 0) + vcN;
    L.push(ligne("Petit volcan de cuisine de l'atelier (un pot dans un volcan de pâte à sel ou de carton, sur un plateau, avec un adulte : du bicarbonate dedans, du vinaigre coloré par-dessus ; le vinaigre et le bicarbonate réagissent ensemble et fabriquent un gaz dont les bulles font la mousse, et l'ingrédient le moins abondant limite la mousse ; l'enfant devine d'abord, sans pénalité ; un vrai volcan, lui, crache de la roche fondue très chaude, c'est autre chose ; on ne goûte rien, pas de mousse dans les yeux, on rince et on nettoie le plateau)", vcF, 10, ""));
    var lmd = p.lumiere || {}, lmN = (lmd.jours && typeof lmd.jours === "object" && !Array.isArray(lmd.jours)) ? Math.min(Object.keys(lmd.jours).length, 8) : 0, lmF = (typeof lmd.fab === "number" && isFinite(lmd.fab) ? 1 : 0) + lmN + (typeof lmd.sortie === "number" ? 1 : 0);
    L.push(ligne("Plante qui cherche la lumière de l'atelier (une boîte à chaussures noire avec un trou d'un côté, deux cloisons en carton et un haricot germé dans un pot, à fabriquer avec un adulte pour les ciseaux ; l'enfant devine d'abord, sans pénalité, par où la tige va passer, puis la regarde un jour du jeu après l'autre : elle contourne les cloisons vers la lumière, pâle et à petites feuilles dans le noir, puis on la ressort au jour et on l'arrose ; les plantes ont besoin de lumière pour fabriquer leur nourriture et poussent vers elle)", lmF, 10, ""));
    var cud = p.couleurs || {}, cuN = (cud.bandes && typeof cud.bandes === "object" && !Array.isArray(cud.bandes)) ? ["noir", "vert", "marron", "violet"].filter(function (k) { return cud.bandes[k]; }).length : 0;
    L.push(ligne("Couleurs cachées de l'atelier (un trait de feutre lavable sur du papier absorbant dont le bout trempe dans un peu d'eau : l'eau monte et sépare les couleurs mélangées dans l'encre, certaines vont plus loin que d'autres, c'est de la chromatographie ; l'enfant devine d'abord, sans pénalité ; noir, vert, marron, violet ; une fiche explique aussi que les feuilles ont des couleurs cachées : le jaune et l'orange sont là toute l'année, cachés par le vert, qui disparaît à l'automne ; seulement des feutres lavables, un verre d'eau peu rempli, avec un adulte)", cuN, 4, ""));
    var dgd = p.doigts || {}, dgN = (dgd.releves && typeof dgd.releves === "object" && !Array.isArray(dgd.releves)) ? ["pouce", "index", "majeur", "annulaire", "auriculaire"].filter(function (k) { return dgd.releves[k]; }).length : 0;
    L.push(ligne("Empreintes de nos doigts de l'atelier (du crayon de papier frotté fort sur une feuille, le bout du doigt posé sur la tache grise, un ruban adhésif transparent collé puis décollé et posé sur une feuille blanche, avec un adulte pour le ruban ; on relève les 5 doigts d'une main, on les regarde à la loupe et on reconnaît la boucle, le tourbillon ou l'arc, sans pénalité ; les empreintes se forment avant la naissance, chacun a les siennes même les vrais jumeaux, elles grandissent avec la main sans changer de dessin ; on se lave les mains après. Aucune vraie empreinte de l'enfant n'est prise ni enregistrée : tout est dessiné par le jeu, rien de la caméra, rien envoyé)", dgN, 5, ""));
    var omd = p.ombres || {}, omF = (omd.faits && typeof omd.faits === "object" && !Array.isArray(omd.faits)) ? ["lapin", "chien", "oiseau", "escargot", "canard"].filter(function (k) { return typeof omd.faits[k] === "number" && isFinite(omd.faits[k]); }).length : 0;
    L.push(ligne("Ombres chinoises du soir (lapin, chien, oiseau, escargot, canard avec les mains, puis l'expérience de la lampe : c'est un adulte qui pose la lampe électrique, jamais de bougie ni de flamme ; accessible de 18 h à 21 h)", omF, 5, ""));
    var lnd = p.lune || {}, lnS = (lnd.soirs && typeof lnd.soirs === "object" && !Array.isArray(lnd.soirs)) ? Object.keys(lnd.soirs).length : 0;
    L.push(ligne("Calendrier de la Lune (le soir, regarder la vraie phase de la Lune et la dessiner dans un cahier, un soir par jour du jeu ; la Lune est éclairée par le Soleil et ne change pas de forme ; fiches vraies, dont le truc du p et du d pour l'hémisphère nord ; on regarde la Lune avec un adulte, dehors, bien couvert)", Math.min(lnS, 8), 8, ""));
    var aed = p.arcenciel || {}, aeF = (aed.vues && typeof aed.vues === "object" && !Array.isArray(aed.vues)) ? ["gouttes", "dos", "second", "essai"].filter(function (k) { return aed.vues[k]; }).length : 0;
    L.push(ligne("Arc-en-ciel (il n'apparaît que par pluie faible ou juste après une averse, avec le soleil bas dans le dos ; fiches vraies, jeu des 7 couleurs ; deux expériences à faire pour de vrai AVEC un adulte, jamais en regardant le soleil : jet fin du tuyau d'arrosage dos au soleil, verre d'eau sur une feuille blanche)", aeF, 4, ""));
    var ecd = p.ecoute || {}, ecN = (ecd.sons && typeof ecd.sons === "object" && !Array.isArray(ecd.sons)) ? ["oiseau", "vent", "feuilles", "ruisseau", "grillon", "grenouille", "hulotte"].filter(function (k) { return typeof ecd.sons[k] === "number" && ecd.sons[k] >= 1; }).length : 0;
    L.push(ligne("Minute d'écoute (s'asseoir en silence dans la prairie, la forêt, au bord de l'étang ou le soir près du refuge, écouter de vrais sons doux, puis dire ce qu'on a entendu : sans note ni punition ; les sons s'écrivent à l'écran si le son est coupé, pour les enfants qui entendent mal)", ecN, 7, ""));
    var nsf = (p.nocturne && p.nocturne.finies && typeof p.nocturne.finies === "object") ? ["printemps", "été", "automne", "hiver"].filter(function (k) { return p.nocturne.finies[k]; }).length : 0;
    L.push(ligne(nsf >= 2 ? "Balades du soir finies, avec un adulte du village (trophée Balade de nuit gagné)" : "Balades du soir finies dans des saisons différentes (avec un adulte du village)", Math.min(nsf, 2), 2, ""));
    L.push(ligne("Fêtes du village vécues", (p.fetes && +p.fetes.nb) || 0, 4, ""));
    var ma = cles(p.maree && p.maree.vues);
    L.push(ligne("Trouvailles au bord de la mer", ma.length, null, ""));
    // Codeur 263 : activités de nature et de sciences cachées (reglages-activites.js) : seules les lignes du cœur du jeu restent affichées
    if (cachees()) L = L.filter(function (l) { return /^Créatures|^Cahier de dessins/.test(l.titre); });
    return L;
  }

  // ---------- réglages ----------
  function reglagesUtiles() {
    var r = typeof reglages !== "undefined" && reglages ? reglages : null;
    if (!r) return [];
    var oui = function (b) { return b ? "oui" : "non"; };
    var tx = { normale: "normale", grande: "grande", "tres-grande": "très grande" };
    var qa = { auto: "automatique", basse: "basse", moyenne: "moyenne", haute: "haute" };
    return [
      ["Lecture à voix haute", oui(r.voix)],
      ["Réduire les mouvements", oui(r.mouvementsReduits)],
      ["Couleurs pour daltoniens", oui(r.daltonien)],
      ["Contraste élevé", oui(r.contraste)],
      ["Texte aéré", oui(r.texteAere)],
      ["Taille du texte", tx[r.texte] || "normale"],
      ["Qualité graphique", qa[r.qualite] || String(r.qualite)]
    ];
  }

  var IDEES = [
    ["Les empreintes après la pluie", "Après une averse, cherchez dans la boue, le sable mouillé ou la terre souple de petites empreintes. Comptez les doigts, mesurez avec une règle, prenez une photo ou dessinez. On regarde sans rien déranger."],
    ["Les nuages, allongés dans l'herbe", "Par une belle journée, regardez le ciel dix minutes. Un nuage gros et blanc comme du coton, c'est un cumulus ; de fins filets très hauts, ce sont des cirrus. Que voyez-vous dedans ?"],
    ["Un petit pot de radis", "Un pot, du terreau et quelques graines de radis sur un rebord de fenêtre ou un balcon : il suffit d'arroser un peu et de patienter environ un mois au printemps. On lave et on goûte ensemble."],
    ["Les oiseaux de la mangeoire, en hiver", "Mettez des graines (tournesol, millet) dans une mangeoire placée à l'abri des chats, et comptez les oiseaux pendant un quart d'heure. Jamais de pain ni de restes salés. Notez qui vient : mésange, rouge-gorge, pinson…"],
    ["Les feuilles d'automne", "Ramassez des feuilles tombées au sol, sans rien arracher. Comparez les formes (lobées, pointues, en cœur) et les couleurs, puis faites-les sécher entre les pages d'un gros livre pour un petit herbier."],
    ["Les étoiles, loin des lumières", "Par une nuit claire, bien couverts et avec un adulte, éloignez-vous des lampadaires. Laissez les yeux s'habituer dix minutes, puis cherchez la Grande Ourse et l'étoile Polaire, qui indique le nord."],
    ["Les petites bêtes sous une pierre", "Soulevez doucement une pierre ou un morceau de bois dans le jardin : cloportes, vers de terre, fourmis… Regardez un moment, puis remettez tout exactement comme c'était."],
    ["Un coin de compost ou de tri", "Gardez les épluchures de légumes et de fruits pour un composteur, ou triez ensemble les emballages. Montrez à l'enfant ce que devient chaque chose. Les règles de tri changent un peu selon les communes."]
  ];

  // ---------- fenêtre ----------
  function css() {
    if (document.getElementById("pa_style")) return;
    var s = document.createElement("style"); s.id = "pa_style";
    s.textContent = [
      "#pa_fond { position: fixed; inset: 0; background: rgba(15,25,15,.6); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 12px; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #1f2a1f; }",
      "#pa_boite { background: rgba(255,255,255,.98); border-radius: 18px; width: min(820px, 100%); max-height: 100%; overflow-y: auto; padding: 18px 20px 20px; box-shadow: 0 8px 30px rgba(0,0,0,.35); box-sizing: border-box; line-height: 1.45; }",
      "#pa_boite h2 { margin: 0 0 6px; font-size: 22px; } #pa_boite h3 { margin: 18px 0 6px; font-size: 17px; color: #2f5f2c; }",
      "#pa_boite p { margin: 6px 0; } .pa_doux { color: #4f5f4c; font-size: 14px; }",
      ".pa_btn { border: 0; border-radius: 10px; padding: 10px 16px; min-height: 44px; font: inherit; font-weight: 600; background: #2f7a2b; color: #fff; cursor: pointer; margin: 4px 6px 4px 0; }",
      ".pa_btn.autre { background: #e8eee4; color: #1f2a1f; } .pa_btn:hover, .pa_btn:focus { outline: 3px solid #e2b23a; outline-offset: 1px; }",
      "#pa_rep { font: inherit; font-size: 22px; width: 6em; padding: 8px; border-radius: 10px; border: 2px solid #9fb59a; text-align: center; }",
      ".pa_q { font-size: 26px; font-weight: 700; margin: 14px 0; } .pa_msg { min-height: 1.4em; color: #8a4a12; font-weight: 600; }",
      ".pa_grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }",
      ".pa_case { background: #f4f6f1; border-radius: 12px; padding: 8px 10px; } .pa_case b { font-size: 20px; color: #2f7a2b; } .pa_case span { display: block; font-size: 14px; }",
      ".pa_case i { display: block; font-style: normal; font-size: 13px; color: #4f5f4c; }",
      ".pa_reg { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 4px 12px; font-size: 14px; } .pa_reg div { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid #e3e8e0; padding: 3px 0; }",
      ".pa_idee { background: #fff7dd; border-radius: 12px; padding: 8px 12px; margin: 8px 0; } .pa_idee b { display: block; }",
      "@media (max-width: 560px) { #pa_boite { padding: 14px 14px 18px; } .pa_btn { width: 100%; margin: 4px 0; } #pa_rep { width: 100%; box-sizing: border-box; } }",
      "@media print { body > *:not(#pa_fond) { display: none !important; } #pa_fond { position: static; background: #fff; padding: 0; display: block; } #pa_boite { box-shadow: none; max-height: none; overflow: visible; width: auto; } .pa_noprint { display: none !important; } .pa_idee, .pa_case { break-inside: avoid; } }"
    ].join("\n");
    document.head.appendChild(s);
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function nouvelleQuestion() {
    var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 7);   // de 6 × 6 à 9 × 12
    question = { a: a, b: b, rep: a * b };
  }
  function dessinerQuestion() {
    var b = fenetre.firstChild;
    b.innerHTML = '<h2>Pour les parents</h2><p class="pa_doux">Cette page est pensée pour un adulte. Petite question avant d\'entrer :</p>' +
      '<div class="pa_q">Combien font ' + question.a + ' × ' + question.b + ' ?</div>' +
      '<form id="pa_form"><input id="pa_rep" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Ta réponse" /> ' +
      '<button class="pa_btn" type="submit">Valider</button><button class="pa_btn autre" type="button" id="pa_retour">Retour au jeu</button></form>' +
      '<p class="pa_msg" id="pa_msg" role="status">' + esc(message) + '</p><p class="pa_doux">Il reste ' + (3 - essais) + ' essai' + (3 - essais > 1 ? "s" : "") + '.</p>';
    b.querySelector("#pa_form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = parseInt(b.querySelector("#pa_rep").value, 10);
      if (v === question.rep) { message = ""; dessinerPage(); return; }
      essais++;
      if (essais >= 3) { fermer(); return; }
      message = "Ce n'est pas la bonne réponse, essayez encore.";
      nouvelleQuestion(); dessinerQuestion();
    });
    b.querySelector("#pa_retour").addEventListener("click", fermer);
    b.querySelector("#pa_rep").focus();
  }
  function dessinerPage() {
    suivre();
    var b = fenetre.firstChild, h = '<h2>Pour les parents</h2>';
    h += '<p class="pa_doux">Un résumé simple de ce que l\'enfant a découvert dans le jeu. Tout reste sur cet appareil : rien n\'est envoyé nulle part.</p>';
    h += '<div class="pa_noprint"><button class="pa_btn" id="pa_ferme">Retour au jeu</button><button class="pa_btn autre" id="pa_imp">Imprimer cette page</button></div>';
    h += '<h3>Ce que l\'enfant a découvert</h3><div class="pa_grille">';
    decouvertes().forEach(function (l) {
      h += '<div class="pa_case"><b>' + esc(l.nb) + (l.total ? ' / ' + l.total : '') + '</b><span>' + esc(l.titre) + '</span>' + (l.ex ? '<i>par exemple : ' + esc(l.ex) + '</i>' : '') + '</div>';
    });
    h += '</div>';
    h += '<h3>Temps de jeu</h3>';
    var ts = tempsSession(), tw = tempsSemaine();
    if (ts === null && !tw) h += '<p class="pa_doux">Pas encore de temps de jeu à afficher.</p>';
    else {
      if (ts !== null) h += '<p>Cette session : <b>' + minutes(ts) + '</b>.</p>';
      if (tw) h += '<p>Ces 7 derniers jours : <b>' + minutes(tw.total) + '</b> sur ' + tw.jours + ' jour' + (tw.jours > 1 ? 's' : '') + ' de jeu.</p><p class="pa_doux">Le jeu compte ce temps depuis la mise en place de cette page.</p>';
    }
    h += '<p class="pa_doux">Le jeu se met en pause dans le menu, et les pauses régulières font du bien : un peu d\'eau, un regard au loin, un tour dehors.</p>';
    var rg = reglagesUtiles();
    if (rg.length) {
      h += '<h3>Les réglages utiles</h3><div class="pa_reg">';
      rg.forEach(function (r) { h += '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; });
      h += '</div>';
      if (typeof window.ouvrirReglages === "function") h += '<div class="pa_noprint"><button class="pa_btn" id="pa_reglages">Ouvrir les réglages</button></div>';
      h += '<p class="pa_doux">On y règle aussi la vitesse du texte, le son et les touches' + (cachees() ? '.' : ' et l\'approche douce des animaux.') + '</p>';
    }
    if (!cachees()) {   // Codeur 263 : ces idées de nature et de sciences reviennent avec les activités (ACTIVITES_VISIBLES = true)
      h += '<h3>À faire ensemble, dehors</h3><p class="pa_doux">Des idées simples, à vivre avec un adulte, selon la saison et la météo.</p>';
      IDEES.forEach(function (i) { h += '<div class="pa_idee"><b>' + esc(i[0]) + '</b>' + esc(i[1]) + '</div>'; });
    }
    h += '<div class="pa_noprint"><button class="pa_btn" id="pa_ferme2">Retour au jeu</button></div>';
    b.innerHTML = h;
    var f = function () { fermer(); };
    b.querySelector("#pa_ferme").addEventListener("click", f);
    b.querySelector("#pa_ferme2").addEventListener("click", f);
    b.querySelector("#pa_imp").addEventListener("click", function () { try { window.print(); } catch (e) { /* rien */ } });
    var br = b.querySelector("#pa_reglages");
    if (br) br.addEventListener("click", function () { fermer(); setTimeout(function () { window.ouvrirReglages(); }, 30); });
    b.scrollTop = 0; b.querySelector("#pa_ferme").focus();
  }

  function touche(e) {
    if (!fenetre) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); return; }
    e.stopPropagation();   // le jeu ne réagit pas ; les champs gardent leur saisie
  }
  function toucheHaut(e) { if (fenetre) e.stopPropagation(); }
  function fermer() {
    if (!fenetre) return;
    window.removeEventListener("keydown", touche, true);
    window.removeEventListener("keyup", toucheHaut, true);
    fenetre.remove(); fenetre = null;
    try { etat = etatAvant; } catch (e) { /* rien */ }
  }
  window.fermerParents = fermer;
  window.ouvrirParents = function () {
    if (fenetre) return;
    css();
    try { etatAvant = typeof etat === "undefined" ? null : etat; etat = "parents"; } catch (e) { /* rien */ }
    if (typeof touches !== "undefined") for (var k in touches) touches[k] = false;
    essais = 0; message = ""; nouvelleQuestion();
    fenetre = document.createElement("div"); fenetre.id = "pa_fond";
    fenetre.innerHTML = '<div id="pa_boite" role="dialog" aria-modal="true" aria-label="Pour les parents"></div>';
    document.body.appendChild(fenetre);
    window.addEventListener("keydown", touche, true);
    window.addEventListener("keyup", toucheHaut, true);
    dessinerQuestion();
  };
})();
