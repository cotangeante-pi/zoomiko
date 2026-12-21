// histoire-mondes.js : les MÉDAILLES et le TOURNOI des mondes à profil (Codeur 391, étape 2B du projet TROIS MONDES, voir CONCEPTION-MONDES.md).
// Monde 1 : RIEN ne change (9 médailles par élément, ligue, quêtes de Prune : histoire.js). Ce fichier ne travaille que dans un monde à profil
// (monde 2 pour l'instant) dont les villages portent les champs `defi` + `medaille` (un grand défi) ou `tournoi: true` (le Tournoi du monde).
//
// DONNÉES (propres au monde actif, rangées et remises par mondes.js grâce à CLES_PAR_MONDE) :
//   partie.insignes     les médailles du monde actif (noms : « Corail », « Liane »...) : même champ que le monde 1 (9 éléments), basculé avec le monde
//   partie.tournoiMonde { victoires: 0..4, gagnee: bool }   le Tournoi du monde actif (créé ici, seulement dans un monde à profil)
//   Monde 1 : le Tournoi reste partie.histoire.ligue.gagnee.
//
// INTERFACE (window.HISTOIRE_MONDES) :
//   actif()                    -> vrai si le monde actif a un profil avec médailles / Tournoi (sinon histoire.js fait comme avant)
//   monde()                    -> numéro du monde actif
//   medailles(n?)              -> [{ id, element, village, lieu, x, z, rayon, maitre, phrase, niveaux, elements }] du monde n (défaut : actif)
//   aMedaille(id) / nbMedailles() / totalMedailles()  (du monde actif)
//   tournoi()                  -> { victoires, gagnee, total, ouvert }  (monde actif ; ouvert = toutes les médailles gagnées)
//   tournoiGagne(n)            -> le Tournoi du monde n est-il gagné ? (1 : histoire.ligue ; monde actif : partie.tournoiMonde ; autre : partie.mondes[n].tournoiMonde)
//                                C'est ce que liront bateau.js (monde suivant) et le gardien du monde.
//   surTournoi                 -> tableau de fonctions (monde) appelées quand un Tournoi vient d'être gagné ; événement « zoomiko-tournoi-monde » aussi
//   medaillesTousMondes()      -> { gagnees, total } : monde 1 + autres mondes (generique.js)
//   objectif()                 -> { titre, texte } : l'objectif du moment (histoire.js h_objectifReel, « Quoi faire »)
//   ouvrirObjectifs()          -> le panneau Objectifs d'un monde à profil (histoire.js l'appelle à la place du sien)
//   ouvrirVillage(vil)         -> ce qui se passe à l'arène du village (villages.js ecranDefis) : grand défi, Tournoi, ou un mot gentil
//   ouvrirDefi(medaille)       -> la fenêtre du grand défi ;  ouvrirTournoi() -> la fenêtre du Tournoi ;  ouvrirArene() -> la ligue d'arène (pas dans ces mondes)
//   lancerDefi(medaille)       -> lance directement le combat (équipe adaptée) ; lancerTournoi() -> le combat suivant du Tournoi
//   equipeDefi(medaille) / equipeTournoi(i)  -> les créatures adverses (pour les tests)
//   TABLE                      -> LES ÉQUIPES ADVERSES, FACILES À CHANGER (voir plus bas)
// Dépend de : MONDES, histoire.js (window.histoireFenetre, dialogue), villages.js (hook ecranDefis), jeu.js (lancerCombatDresseur, nouvelleCreature, stats), tr().
"use strict";
(function () {
  function T(s, v) { try { return typeof tr === "function" ? tr(s, v) : String(s).replace(/\{(\w+)#?\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); } catch (e) { return s; } }
  function P() { try { return partie; } catch (e) { return null; } }
  function html(t) { return String(t).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function maj(t) { return String(t).replace(/^./, function (c) { return c.toUpperCase(); }); }
  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ------------------------------------------------------------------------------------------------------------------------------
  // LA TABLE DES ÉQUIPES ADVERSES (à changer ici). Une entrée par monde.
  //   defis[medaille] = { maitre, phrase, lieu, elements: [4 éléments : un par créature], niveaux: [premier, dernier], noms: null }
  //     lieu    = « où aller » (après « Va »)  ;  maitre = le nom affiché du maître de défi
  //     noms    = null -> les créatures sont tirées parmi les familles de l'élément (forme adaptée au niveau, comme le monde 1)
  //               ["Tortillon", ...] -> équipe EXACTE (quand les créatures des îles, Codeur 388, existeront : mettre leurs noms ici ; un nom inconnu est ignoré)
  //   tournoi = [ { nom, phrase, elements, niveaux, noms } x 4 ] : les 4 combats de suite, dans l'ordre
  // Niveaux adaptés aux zones du monde 2 (18 à 36) : défis un peu au-dessus de la zone du village, Tournoi encore au-dessus.
  // ------------------------------------------------------------------------------------------------------------------------------
  var TABLE = {
    2: {
      nom: "Les îles Soleil", tournoiNom: "le Tournoi des îles Soleil",
      defis: {
        "Corail": { maitre: "Coralie, maîtresse des récifs", phrase: "Les récifs me racontent tout : montre-moi tes amis de l'eau !", lieu: "aux Pilotis, dans la mangrove",
          elements: ["Eau", "Plante", "Eau", "Terre"], niveaux: [25, 30], noms: ["Bécorail", "Népenette", "Mantazur", "Pincocotier"] },
        "Liane": { maitre: "Lianor, maître des lianes", phrase: "Dans la forêt, on grimpe, on se balance et on se bat en amis !", lieu: "au village des Lianes, dans la forêt",
          elements: ["Plante", "Air", "Plante", "Terre"], niveaux: [24, 29], noms: ["Aracolor", "Toucabec", "Singelor", "Okapinou"] },
        "Cendre": { maitre: "Basalte, maître des sables noirs", phrase: "Le sable noir est chaud sous les pattes. Tes amis sont prêts ?", lieu: "au village des Sables noirs (passe par le banc de sable)",
          elements: ["Terre", "Pierre", "Feu", "Terre"], niveaux: [26, 31], noms: ["Iguamarée", "Salamanor", "Lavertor", "Pincocotier"] },
        "Brise des îles": { maitre: "Zéphyrine, maîtresse des mouettes", phrase: "Le vent des îles m'a soufflé que tu viendrais !", lieu: "au village des Mouettes, sur l'île aux oiseaux (il faut la barque)",
          elements: ["Air", "Eau", "Air", "Plante"], niveaux: [24, 29], noms: ["Fouazur", "Mantazur", "Toucabec", "Aracolor"] },
      },
      tournoi: [
        { nom: "Capitaine Marée", phrase: "Premier combat du Tournoi : le grand large t'attend !", elements: ["Eau", "Plante", "Eau", "Air"], niveaux: [26, 29], noms: ["Bécorarc", "Mantazur", "Vasaut", "Toucabec"] },
        { nom: "Cendrine la randonneuse", phrase: "J'ai grimpé tous les volcans, et toi, tu tiens la route ?", elements: ["Terre", "Pierre", "Feu", "Pierre"], niveaux: [28, 31], noms: ["Iguamarée", "Patellor", "Lavertor", "Makinou"] },
        { nom: "Alizé le facteur", phrase: "Du courrier pour toi : un combat de plus !", elements: ["Air", "Électrique", "Eau", "Air"], niveaux: [30, 33], noms: ["Toucarmin", "Tarsinou", "Mantazur", "Fouazur"] },
        { nom: "Soleil la championne des îles", phrase: "Dernier combat du Tournoi : tout le village te regarde !", elements: ["Feu", "Eau", "Plante", "Air"], niveaux: [28, 31], noms: ["Lavertor", "Bécorarc", "Singelor", "Toucarmin"] },
      ],
      recompenseTournoi: { pieces: 500, paniers: 6 },
    },
    // Codeur 400 : le monde 3 (monde-3.js). Médailles Givre (Mélèzes), Roche (Toundra), Souffle (Col), Aurore (Lac) ; Tournoi au Refuge du sommet. Niveaux des zones : 32 à 50. Codeur 421 : niveaux des défis et des Tournois des mondes 2 et 3 baissés après simulation (voir BUGS.md). Codeur 439 : Tournoi 3 et 4 du monde 3 baissés (-4 / -2) et `bonusMax: 1` (le bonus de niveau pour une équipe forte est plafonné à +1 au lieu de +5 ; champ facultatif de la table, absent = 5).
    // Les textes propres au monde (nomCourt, toutes, entree, arene, fete) remplacent ceux des îles ; absents : les textes des îles restent.
    3: {
      nom: "Les Cimes Boréales", tournoiNom: "le Tournoi des Cimes", nomCourt: "Les Cimes",
      toutes: "Tu as toutes les médailles des Cimes ! Le Tournoi t'attend au Refuge du sommet.",
      entree: "Il te faut les {n#} médailles des Cimes pour entrer (tu en as {a}). Continue, tu y es presque !",
      arene: "« Ici, pas de ligue d'arène : les maîtres des villages t'attendent pour les grands défis, et le Tournoi au Refuge du sommet ! »",
      fete: "Tu as gagné {x} ! Tout le refuge applaudit et les aurores dansent pour toi.",
      defis: {
        "Givre": { maitre: "Givrine, maîtresse des mélèzes", phrase: "Sous les mélèzes givrés, on se bat doucement mais avec cœur !", lieu: "au village des Mélèzes, dans la vallée",
          elements: ["Plante", "Glace", "Terre", "Glace"], niveaux: [32, 36], noms: ["Martrelor", "Bruantiel", "Vigognor", "Macaroi"] },
        "Roche": { maitre: "Galet, maître de la toundra", phrase: "La toundra est vaste et solide : tes amis le sont-ils aussi ?", lieu: "au village de la Toundra, à l'est",
          elements: ["Terre", "Glace", "Pierre", "Glace"], niveaux: [34, 38], noms: ["Vigognor", "Manuloré", "Pikarond", "Bruantiel"] },
        "Souffle": { maitre: "Rafale, maîtresse du col", phrase: "Le vent du col ne fait pas de cadeau, mais il aime les courageux !", lieu: "au village du Col, entre les deux montagnes",
          elements: ["Air", "Électrique", "Pierre", "Glace"], niveaux: [36, 40], noms: ["Condoral", "Sternaurore", "Pikarond", "Chevrimont"] },
        "Aurore": { maitre: "Boréale, maîtresse du lac gelé", phrase: "Quand l'aurore danse sur la glace, on danse aussi : en avant !", lieu: "au village du Lac, au bord de la glace",
          elements: ["Électrique", "Eau", "Glace", "Eau"], niveaux: [33, 37], noms: ["Sternaurore", "Loutrégal", "Macaroi", "Loutremor"] },
      },
      tournoi: [
        { nom: "Capitaine Brume", phrase: "Premier combat du Tournoi : le fjord t'a vu arriver !", elements: ["Eau", "Glace", "Air", "Glace"], niveaux: [34, 37], noms: ["Loutrégal", "Macaroi", "Condoral", "Chevrimont"] },
        { nom: "Mélèze la bûcheronne", phrase: "J'ai tout un hiver de force dans les bras : montre ce que tu sais !", elements: ["Plante", "Terre", "Glace", "Glace"], niveaux: [35, 38], noms: ["Martrelor", "Vigognor", "Bruantiel", "Manuloré"] },
        { nom: "Cime le guide de montagne", phrase: "Je connais chaque pierre du chemin. Et toi, tu tiens la montée ?", elements: ["Pierre", "Glace", "Air", "Électrique"], niveaux: [34, 37], bonusMax: 1, noms: ["Pikarond", "Chevrigel", "Condoral", "Sternaurore"] },
        { nom: "Borée la championne des Cimes", phrase: "Dernier combat du Tournoi : tout le refuge te regarde !", elements: ["Électrique", "Eau", "Air", "Glace"], niveaux: [33, 36], bonusMax: 1, noms: ["Sternaurore", "Loutrégal", "Condoral", "Chevrigel"] },
      ],
      recompenseTournoi: { pieces: 800, paniers: 8 },
    },
  };

  // ------------------------------------------------------------------------------------------------------------------------------
  function numero() { try { return MONDES.actif(); } catch (e) { return 1; } }
  function profil(n) {
    try { return (n == null || n === numero() ? MONDES.profilActif() : null) || (MONDES.profils && MONDES.profils[n]) || (typeof PROFILS_MONDE !== "undefined" && PROFILS_MONDE[n]) || null; } catch (e) { return null; }
  }
  function aDesVillagesDeJeu(pr) { return !!(pr && pr.villages && pr.villages.some(function (v) { return v.medaille || v.tournoi; })); }
  function actif() { try { return numero() !== 1 && aDesVillagesDeJeu(MONDES.profilActif()); } catch (e) { return false; } }
  function contracter(nom) {   // « les Pilotis » -> « aux Pilotis » ; « le village des Lianes » -> « au village des Lianes »
    var s = String(nom || "");
    if (/^les /i.test(s)) return "aux " + s.slice(4);
    if (/^le /i.test(s)) return "au " + s.slice(3);
    if (/^la /i.test(s)) return "à la " + s.slice(3);
    return "à " + s;
  }
  function zoneDe(vil, pr) {   // la zone du village (pour les niveaux par défaut)
    var best = null, bd = 1e9;
    (pr.zones || []).forEach(function (z) { var c = z.centre || {}; var d = Math.hypot((c.x || 0) - vil.x, (c.z || 0) - vil.z) - (z.rayon || 0); if (d < bd) { bd = d; best = z; } });
    return best;
  }
  function deElement(el) {   // « Maître de l'air », « de l'électricité »... (Codeur 400 : plus de « Maître de air »)
    var D = { "Air": "de l'air", "Électrique": "de l'électricité", "Eau": "de l'eau", "Feu": "du feu", "Terre": "de la terre", "Pierre": "de la pierre", "Glace": "de la glace", "Plante": "des plantes", "Métal": "du métal" };
    return D[el] || "des créatures";
  }
  function texteMonde(cle, defaut) { var t = TABLE[numero()]; return (t && t[cle]) || defaut; }
  function medailles(n) {
    n = n == null ? numero() : n;
    var pr = profil(n), T2 = TABLE[n] || { defis: {} };
    if (!pr || !pr.villages) return [];
    return pr.villages.filter(function (v) { return v.medaille; }).map(function (v) {
      var t = T2.defis[v.medaille] || {}, z = zoneDe(v, pr), nz = (z && z.niveaux) || [20, 26];
      return { id: v.medaille, element: v.defi || (t.elements && t.elements[0]) || "Plante", village: v.nom, x: v.x, z: v.z, rayon: v.rayon || 30,
        lieu: t.lieu || contracter(v.nom),
        maitre: t.maitre || ("Maître " + deElement(v.defi)),
        phrase: t.phrase || ("Montre-moi ce que tu sais faire avec tes créatures de " + (v.defi || "ton élément") + " !"),
        elements: t.elements || [v.defi, v.defi, v.defi, v.defi], niveaux: t.niveaux || [nz[1] + 2, nz[1] + 6], noms: t.noms || null };
    });
  }
  function villageTournoi(n) { var pr = profil(n); return pr && pr.villages ? pr.villages.filter(function (v) { return v.tournoi; })[0] || null : null; }

  // ---------- état ----------
  function donneesTournoi() {
    var p = P(); if (!p) return { victoires: 0, gagnee: false };
    if (!Array.isArray(p.insignes)) p.insignes = [];
    var t = p.tournoiMonde && typeof p.tournoiMonde === "object" ? p.tournoiMonde : (p.tournoiMonde = {});
    if (typeof t.victoires !== "number") t.victoires = 0;
    t.gagnee = !!t.gagnee;
    return t;
  }
  function aMedaille(id) { var p = P(); return !!(p && Array.isArray(p.insignes) && p.insignes.indexOf(id) >= 0); }
  function nbMedailles() { return medailles().filter(function (m) { return aMedaille(m.id); }).length; }
  function totalMedailles() { return medailles().length; }
  function nbCombatsTournoi() { var t = TABLE[numero()]; return t && t.tournoi ? t.tournoi.length : 4; }
  function tournoi() {
    var t = donneesTournoi(), tot = totalMedailles();
    return { victoires: t.victoires, gagnee: t.gagnee, total: nbCombatsTournoi(), ouvert: tot > 0 && nbMedailles() >= tot };
  }
  function tournoiGagne(n) {
    var p = P(); if (!p) return false;
    n = n == null ? numero() : +n;
    if (n === 1) {
      if (numero() === 1) return !!(p.histoire && p.histoire.ligue && p.histoire.ligue.gagnee);
      var h = p.mondes && p.mondes[1] && p.mondes[1].histoire; return !!(p.histoire && p.histoire.ligue && p.histoire.ligue.gagnee) || !!(h && h.ligue && h.ligue.gagnee);   // histoire est commun (jamais basculé)
    }
    if (n === numero()) return !!(p.tournoiMonde && p.tournoiMonde.gagnee);
    var r = p.mondes && p.mondes[n]; return !!(r && r.tournoiMonde && r.tournoiMonde.gagnee);
  }
  function medaillesTousMondes() {
    var p = P(), gagnees = 0, total = 9;
    if (!p) return { gagnees: 0, total: 9 };
    var a = numero();
    if (a === 1) gagnees = Array.isArray(p.insignes) ? p.insignes.length : 0;
    else { var r1 = p.mondes && p.mondes[1]; gagnees = r1 && Array.isArray(r1.insignes) ? r1.insignes.length : 0; }
    [2, 3].forEach(function (n) {
      var pr = profil(n); if (!pr || !aDesVillagesDeJeu(pr)) return;
      var liste = n === a ? p.insignes : (p.mondes && p.mondes[n] && p.mondes[n].insignes);
      if (a === 1 && n !== a && !(p.mondes && p.mondes[n])) return;   // monde jamais visité : on ne le compte pas (monde 1 : texte d'avant)
      var m = medailles(n); total += m.length;
      gagnees += m.filter(function (x) { return Array.isArray(liste) && liste.indexOf(x.id) >= 0; }).length;
    });
    return { gagnees: gagnees, total: total };
  }

  // ---------- équipes adverses ----------
  function moyenneEquipe() {
    var p = P(); if (!p || !p.equipe || !p.equipe.length) return 0;
    return p.equipe.reduce(function (s, c) { return s + c.niv; }, 0) / p.equipe.length;
  }
  // niveaux adaptés : si l'équipe du joueur est bien au-dessus, les adversaires montent un peu (jusqu'à +5) pour que ce ne soit pas trop facile
  function bonus(hi) { var m = moyenneEquipe(); return m ? borne(Math.round(m - (hi + 4)), 0, 5) : 0; }
  function ok(n) { try { return !!FICHE[n]; } catch (e) { return false; } }
  function bonneForme(nom, niv) {
    var n = nom;
    try { if (FICHE[n] && FICHE[n].stade === 1 && FICHE[n].evolue_en && typeof formeAuNiveau === "function") n = formeAuNiveau(n, niv); } catch (e) { n = nom; }
    try { var r = FICHE[n] && FICHE[n].rang; if (r === "majestueux" || r === "supergiga") n = nom; } catch (e) { /* rien */ }
    return n;
  }
  function pool(el) {
    try { return CREATURES.filter(function (c) { return c.element === el && c.stade === 1 && !c.rare2 && c.rang !== "majestueux" && c.rang !== "supergiga"; }).map(function (c) { return c.nom; }); } catch (e) { return []; }
  }
  function monterNiveaux(niveaux, nb, plus) {
    var lo = niveaux[0] + plus, hi = niveaux[1] + plus, L = [];
    for (var j = 0; j < nb; j++) L.push(nb > 1 ? Math.round(lo + (hi - lo) * j / (nb - 1)) : hi);
    return L;
  }
  function fabriquer(spec, graine) {
    var nb = spec.noms && spec.noms.length ? spec.noms.filter(ok).length || spec.elements.length : spec.elements.length;
    var niv = monterNiveaux(spec.niveaux, nb, Math.min(bonus(spec.niveaux[1]), spec.bonusMax == null ? 5 : spec.bonusMax)), eq = [];
    if (spec.noms && spec.noms.some(ok)) {
      spec.noms.filter(ok).forEach(function (n, j) { eq.push(nouvelleCreature(n, niv[j])); });
      return eq;
    }
    spec.elements.forEach(function (el, j) {
      var pl = pool(el); if (!pl.length) return;
      var nom = pl[(((graine * 7 + j * 3) % pl.length) + pl.length) % pl.length];
      eq.push(nouvelleCreature(bonneForme(nom, niv[j]), niv[j]));
    });
    return eq;
  }
  function graineDe(texte) { var h = 7; for (var i = 0; i < texte.length; i++) h = (h * 31 + texte.charCodeAt(i)) % 100003; return h; }
  function infoDefi(id) { var m = medailles().filter(function (x) { return x.id === id; })[0]; return m || null; }
  function equipeDefi(id) { var m = infoDefi(id); return m ? fabriquer(m, graineDe(m.id)) : []; }
  function equipeTournoi(i) { var t = TABLE[numero()]; var s = t && t.tournoi && t.tournoi[i]; return s ? fabriquer(s, graineDe(s.nom) + i) : []; }

  // ---------- fenêtres ----------
  function F() { return window.histoireFenetre; }
  function sauver_() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ } }
  function soigner() {
    var p = P(); if (!p || !p.equipe) return;
    p.equipe.forEach(function (c) { try { c.pv = stats(c).pv; } catch (e) { /* rien */ } });
    sauver_();
  }
  function journal(txt) { try { if (typeof ajouterAuJournal === "function") ajouterAuJournal(txt); } catch (e) { /* rien */ } }
  function proche(x, z, r) { try { return Math.hypot(joueur.position.x - x, joueur.position.z - z) <= r + 30; } catch (e) { return false; } }
  function enBaladeTranquille() { try { return typeof enBalade === "function" && enBalade(); } catch (e) { return false; } }
  function parler(nom, lignes, suite) { try { if (typeof dialogue === "function") { dialogue(nom, lignes.map(function (t) { return T(t); }), suite || null); return; } } catch (e) { /* rien */ } if (suite) suite(); }
  function fermer(suite) { F().fermer(suite); }

  function lancerDefi(id) {
    var p = P(), m = infoDefi(id);
    if (!p || !m) return false;
    if (!Array.isArray(p.insignes)) p.insignes = [];
    var deja = aMedaille(id), tex = TABLE[numero()] && TABLE[numero()].defis[id];
    var d = { nom: T(m.maitre), phrase: T(m.phrase), equipe: equipeDefi(id), recompense: deja ? 30 : 100 + m.niveaux[1] * 12, insigne: null };   // la médaille est donnée ici (insigne:null : jeu.js ne cherche pas un des 9 éléments)
    if (!d.equipe.length) return false;
    fermer(function () {
      if (typeof lancerCombatDresseur !== "function") return;
      var fait = false;
      lancerCombatDresseur(d, function (gagne) {
        if (fait) return; fait = true;
        if (!gagne) { parler(T(m.maitre).split(",")[0], ["Dommage, ce sera pour une autre fois ! Va te reposer, puis reviens."]); return; }
        p.pieces = (p.pieces || 0) + d.recompense;
        var txt = T("Bravo, tu as gagné ! Tu reçois {n#} pièces.", { n: d.recompense });
        if (!aMedaille(id)) { p.insignes.push(id); txt += " " + T("Et la médaille {x} !", { x: T(id) }); journal(T("Tu as gagné la médaille {x}.", { x: T(id) })); }
        sauver_();
        parler(T(m.maitre).split(",")[0], [txt], function () { if (tournoi().ouvert && !tournoi().gagnee) parler(T(texteMonde("nomCourt", "Les îles")), [T(texteMonde("toutes", "Tu as toutes les médailles des îles ! Le Tournoi t'attend au village du Cratère."))]); });
      });
    });
    return true;
  }
  function ouvrirDefi(id) {
    var p = P(), m = infoDefi(id); if (!p || !m) return;
    var f = F(), b = f.boite(T("Le grand défi"), maj(T(m.village)));
    if (enBaladeTranquille()) {
      b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T("« Aujourd'hui, l'arène se repose : profite de la balade ! Reviens en mode Aventure quand tu veux relever le défi. »")) + "</div>");
      b.appendChild(f.pied(f.btn(T("Fermer"), function () { fermer(); }, "gris"))); f.ouvrirEl(b); return;
    }
    var deja = aMedaille(id), eq = equipeDefi(id), nv = eq.map(function (c) { return c.niv; });
    b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html("« " + T(m.phrase) + " »") + "</div>" +
      '<div class="h-ligne"><div class="t"><b>' + html(T(m.maitre)) + "</b> · " + html(T(m.element)) + " · " + T("{n#} créatures, niv. {a} à {b}", { n: eq.length, a: nv[0], b: nv[nv.length - 1] }) +
      "<br><span style=\"font-size:13px\">" + html(deja ? T("Médaille obtenue. Tu peux le défier encore pour t'entraîner.") : T("Gagne la médaille {x} !", { x: T(id) })) + "</span></div></div>");
    b.appendChild(f.pied(f.btn(T(deja ? "Revoir le combat" : "Relever le défi"), function () { lancerDefi(id); }, deja ? "gris" : "or"), f.btn(T("Fermer"), function () { fermer(); }, "gris")));
    f.ouvrirEl(b);
  }

  function lancerTournoi() {
    var p = P(), t = donneesTournoi(), i = t.victoires, tab = TABLE[numero()] && TABLE[numero()].tournoi;
    if (!p || !tab || !tab[i] || t.gagnee) return false;
    var s = tab[i], eq = equipeTournoi(i);
    if (!eq.length) return false;
    var d = { nom: T(s.nom), phrase: T(s.phrase), equipe: eq, recompense: 150 + i * 50, insigne: null };
    soigner();
    fermer(function () {
      parler(T(s.nom), [s.phrase], function () {
        if (typeof lancerCombatDresseur !== "function") return;
        var fait = false;
        lancerCombatDresseur(d, function (gagne) {
          if (fait) return; fait = true;
          soigner();
          if (!gagne) { parler(T(s.nom), ["Quel beau combat ! Ton équipe a été soignée. Reviens quand tu veux, le Tournoi t'attend."]); return; }
          t.victoires = i + 1; p.pieces = (p.pieces || 0) + d.recompense; sauver_();
          if (t.victoires >= tab.length) finTournoi();
          else parler(T(s.nom), ["Bravo ! Tu as gagné. Ton équipe est toute soignée, passe au combat suivant."], function () { ouvrirTournoi(); });
        });
      });
    });
    return true;
  }
  function finTournoi() {
    var p = P(), t = donneesTournoi(), n = numero(), r = (TABLE[n] && TABLE[n].recompenseTournoi) || { pieces: 500 };
    if (t.gagnee) return;
    t.gagnee = true; t.victoires = nbCombatsTournoi();
    p.pieces = (p.pieces || 0) + (r.pieces || 0);
    if (r.paniers) p.paniers = (p.paniers || 0) + r.paniers;
    var nom = (TABLE[n] && TABLE[n].tournoiNom) || "le Tournoi";
    journal(T("Tu as gagné {x} !", { x: T(nom) }));
    sauver_();
    parler(T("Le Tournoi"), [T(texteMonde("fete", "Tu as gagné {x} ! Tout le village applaudit et les mouettes font la fête."), { x: T(nom) }),
      T("Tu reçois {n#} pièces.", { n: r.pieces || 0 }) + (r.paniers ? " " + T("Et {n#} paniers.", { n: r.paniers }) : "")]);
    try { (HM.surTournoi || []).forEach(function (f) { try { f(n); } catch (e) { console.error(e); } }); } catch (e) { /* rien */ }
    try { window.dispatchEvent(new CustomEvent("zoomiko-tournoi-monde", { detail: { monde: n } })); } catch (e) { /* rien */ }
  }
  function ouvrirTournoi() {
    var p = P(); if (!p) return;
    var f = F(), t = donneesTournoi(), tab = (TABLE[numero()] && TABLE[numero()].tournoi) || [], tr_ = tournoi();
    var b = f.boite(T("Le Tournoi"), T("Quatre combats de suite, ton équipe est soignée entre chaque."));
    var boutons = [];
    if (enBaladeTranquille()) b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T("Le grand tournoi se repose pendant la balade tranquille. Il t'attendra en mode Aventure.")) + "</div>");
    else if (!tr_.ouvert) b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T(texteMonde("entree", "Il te faut les {n#} médailles des îles pour entrer (tu en as {a}). Continue, tu y es presque !"), { n: totalMedailles(), a: nbMedailles() })) + "</div>");
    else if (t.gagnee) b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T("Tu as déjà gagné le Tournoi. Bravo, tu es la grande gagnante ou le grand gagnant !")) + "</div>");
    else {
      tab.forEach(function (L, i) {
        var l = document.createElement("div"); l.className = "h-ligne" + (i === t.victoires ? " sel" : "");
        l.innerHTML = '<div class="t">' + (i + 1) + ". <b>" + html(T(L.nom)) + "</b> " + (i < t.victoires ? T("(battu)") : i === t.victoires ? T("(prochain combat)") : "") + "</div>";
        b.appendChild(l);
      });
      boutons.push(f.btn(T(t.victoires === 0 ? "Entrer dans le tournoi" : "Combat suivant"), function () { lancerTournoi(); }, "or"));
    }
    boutons.push(f.btn(T("Fermer"), function () { fermer(); }, "gris"));
    b.appendChild(f.pied.apply(null, boutons));
    f.ouvrirEl(b);
  }
  function ouvrirArene() {
    var f = F(), b = f.boite(T("L'arène de ligue"), "");
    b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T(texteMonde("arene", "« Ici, pas de ligue d'arène : les maîtres des villages t'attendent pour les grands défis, et le Tournoi au village du Cratère ! »"))) + "</div>");
    b.appendChild(f.pied(f.btn(T("Fermer"), function () { fermer(); }, "gris")));
    f.ouvrirEl(b);
  }
  function ouvrirVillage(vil) {
    var f = F(), nom = vil && vil.nom;
    var pr = profil(), v = pr && pr.villages ? pr.villages.filter(function (x) { return x.nom === nom; })[0] : null;
    if (v && v.tournoi) return ouvrirTournoi();
    if (v && v.medaille) return ouvrirDefi(v.medaille);
    var b = f.boite(T("L'arène du grand défi"), "");
    b.insertAdjacentHTML("beforeend", '<div class="h-msg">' + html(T("« Ici, pas de grand défi. Les maîtres des autres villages t'attendent : cherche les médailles ! »")) + "</div>");
    b.appendChild(f.pied(f.btn(T("Fermer"), function () { fermer(); }, "gris")));
    f.ouvrirEl(b);
  }

  // ---------- objectif et panneau Objectifs ----------
  function objectif() {
    var n = nbMedailles(), tot = totalMedailles(), tg = tournoi(), nm = (TABLE[numero()] && TABLE[numero()].nom) || "ce monde", tn = (TABLE[numero()] && TABLE[numero()].tournoiNom) || "le Tournoi";
    if (n < tot) {
      var m = medailles().filter(function (x) { return !aMedaille(x.id); })[0];
      return { titre: T("Gagner la médaille {x} ({a} / {b})", { x: T(m.id), a: n, b: tot }), texte: T("Va {lieu} et relève le grand défi du village.", { lieu: T(m.lieu) }) };
    }
    if (!tg.gagnee) {
      var vt = villageTournoi(numero());
      return { titre: T("Entrer dans le Tournoi"), texte: T("Tu as toutes les médailles ! Va {lieu} : quatre combats de suite t'attendent.", { lieu: vt ? T(contracter(vt.nom)) : T("au village du Tournoi") }) };
    }
    return { titre: T("Profiter du monde"), texte: T("Tu as gagné {x} ! Explore, capture et entraîne tes amis comme tu veux.", { x: T(tn) }) };
  }
  function ouvrirObjectifs() {
    var p = P(); if (!p) return;
    var f = F(), n = numero(), nm = (TABLE[n] && TABLE[n].nom) || "ce monde";
    var b = f.boite(T("Objectifs"), T("Ton aventure dans {x}", { x: T(nm) }));
    var o = objectif();
    b.insertAdjacentHTML("beforeend", "<h3>" + html(T("Ton prochain objectif")) + '</h3><div class="h-msg"><b>' + html(o.titre) + "</b><br>" + html(o.texte) + "</div>");
    b.insertAdjacentHTML("beforeend", "<h3>" + html(T("Médailles ({a} / {b})", { a: nbMedailles(), b: totalMedailles() })) + "</h3>");
    medailles().forEach(function (m) {
      var a = aMedaille(m.id), l = document.createElement("div"); l.className = "h-ligne";
      l.innerHTML = '<div class="t"><span class="h-ins ' + (a ? "ok" : "") + '">' + html(T(m.id)) + "</span> " + html(T(m.maitre)) + '<br><span style="font-size:13px;opacity:.7">' + html(maj(T(m.lieu))) + "</span></div>";
      if (proche(m.x, m.z, m.rayon)) l.appendChild(f.btn(T(a ? "Revoir" : "Défier"), function () { fermer(function () { ouvrirDefi(m.id); }); }, a ? "gris" : "or"));
      b.appendChild(l);
    });
    var tg = tournoi(), vt = villageTournoi(n);
    var lt = document.createElement("div"); lt.className = "h-ligne";
    lt.innerHTML = '<div class="t"><span class="h-ins ' + (tg.gagnee ? "ok" : "") + '">' + html(T("Tournoi")) + "</span> " + html(tg.gagnee ? T("gagné") : T("{a} / {b} combats", { a: tg.victoires, b: tg.total })) + "</div>";
    if (tg.ouvert && !tg.gagnee && vt && proche(vt.x, vt.z, vt.rayon || 30)) lt.appendChild(f.btn(T(tg.victoires ? "Combat suivant" : "Entrer dans le tournoi"), function () { fermer(function () { ouvrirTournoi(); }); }, "or"));
    b.appendChild(lt);
    var boutons = [];
    if (typeof ouvrirMaison === "function") boutons.push(f.btn(T("Ma maison"), function () { ouvrirMaison(); }));
    boutons.push(f.btn(T("Fermer"), function () { fermer(); }, "gris"));
    b.appendChild(f.pied.apply(null, boutons));
    f.ouvrirEl(b);
  }

  var HM = {
    actif: actif, monde: numero, medailles: medailles, aMedaille: aMedaille, nbMedailles: nbMedailles, totalMedailles: totalMedailles,
    tournoi: tournoi, tournoiGagne: tournoiGagne, surTournoi: [], medaillesTousMondes: medaillesTousMondes, objectif: objectif,
    ouvrirObjectifs: ouvrirObjectifs, ouvrirVillage: ouvrirVillage, ouvrirDefi: ouvrirDefi, ouvrirTournoi: ouvrirTournoi, ouvrirArene: ouvrirArene,
    lancerDefi: lancerDefi, lancerTournoi: lancerTournoi, equipeDefi: equipeDefi, equipeTournoi: equipeTournoi, TABLE: TABLE
  };
  window.HISTOIRE_MONDES = HM;
})();
