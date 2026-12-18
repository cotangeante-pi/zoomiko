// arene-ligue.js : la PROGRESSION de l'arène (Codeur 268, phase D partie 2) : trophées par créature, pièces, tournoi d'arène par village.
// Ce fichier ne dessine rien : le bâtiment et l'écran du village sont dans villages.js (ecranArene), le match dans arene.js.
//
// DONNÉES (tout est dans la partie, donc sauvegardé ; une ancienne partie a simplement 0 partout) :
//   créature.trophees          nombre de trophées de CETTE créature (absent = 0), jamais sous 0
//   partie.pieces              la monnaie du jeu (déjà là : boutique, quêtes) ; l'arène en donne à chaque match
//   partie.arene = { victoires: V par village { cle: n } (0 à 6), matchs, gagnes, recompenses { "cle-rang": true } }
//
// LIGUE : chaque village a 3 rangs ; chaque rang demande 2 victoires de ligue (6 au total par village), contre des équipes de plus en plus fortes.
//   Rang 1 « Pousse » (couleur bronze), rang 2 « Rameau » (argent), rang 3 « Couronne » (or).
//   Le rang Couronne d'un village (6 victoires) ouvre la ligue du village suivant (ORDRE). Le premier village est ouvert d'office.
//   Cette ligue d'arène est SÉPARÉE de l'histoire : elle ne touche ni les insignes ni partie.histoire.ligue.gagnee (donc la condition du Supergiga reste celle d'avant).
//
// API (window.areneLigue) : donnees(), rangDe(cle), victoires(cle), debloque(cle), prochain(cle), equipeLigue(cle, equipe), optionsLigue(cle, equipe, nomVillage),
//   trophees(c), totalTrophees(equipe), bonusNiveau(equipe), gainTrophees(...), RANGS, ORDRE, PAR_RANG.
// Accroche avec arene.js : window.areneProgres.apres(resultat, options, combattants) -> lignes de texte pour l'écran de fin (appelée à la fin de chaque match).
(function () {
  "use strict";
  const ORDRE = ["pre", "port", "carrieres", "dunes", "sapins", "forges", "hauteurs"];
  const PAR_RANG = 2;
  const RANGS = [
    { nom: "Pousse", couleur: "#c58a52", pieces: 60, objets: { soinPetit: 2 } },
    { nom: "Rameau", couleur: "#b9c4cc", pieces: 120, objets: { soinGrand: 2, fruit: 3 } },
    { nom: "Couronne", couleur: "#f2c94c", pieces: 250, objets: { panierTresBon: 1, soinGrand: 2 }, tenu: true },
  ];
  const TENUS = ["Baie de soin", "Plume légère", "Coussin dur", "Bandeau", "Pot de miel", "Pelote porte-bonheur", "Baie de soin"];
  const CARTES = ["clairiere", "plage", "sousbois"];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function donnees() {
    const p = partie;
    if (!p.arene || typeof p.arene !== "object") p.arene = {};
    const a = p.arene;
    if (!a.victoires || typeof a.victoires !== "object") a.victoires = {};
    if (!a.recompenses || typeof a.recompenses !== "object") a.recompenses = {};
    if (typeof a.matchs !== "number") a.matchs = 0;
    if (typeof a.gagnes !== "number") a.gagnes = 0;
    if (p.pieces == null) p.pieces = 100;
    return a;
  }
  const victoires = (cle) => { const v = donnees().victoires[cle]; return typeof v === "number" ? clamp(v, 0, PAR_RANG * 3) : 0; };
  const rangDe = (cle) => Math.floor(victoires(cle) / PAR_RANG);   // 0 : aucun, 1 Pousse, 2 Rameau, 3 Couronne
  function debloque(cle) { const i = ORDRE.indexOf(cle); return i <= 0 || rangDe(ORDRE[i - 1]) >= 3; }
  const prochain = (cle) => (rangDe(cle) >= 3 ? null : { rang: rangDe(cle), manche: victoires(cle) % PAR_RANG, numero: victoires(cle) });

  const trophees = (c) => (c && typeof c.trophees === "number" && c.trophees > 0 ? Math.floor(c.trophees) : 0);
  function totalTrophees(equipe) { return (equipe || []).reduce((s, c) => s + trophees(c), 0); }
  // les adversaires montent avec les trophées : 1 niveau de plus tous les 15 trophées en moyenne (au plus 6)
  function bonusNiveau(equipe) {
    const l = (equipe || []).filter(c => c && !c.invitee);
    if (!l.length) return 0;
    return clamp(Math.floor(totalTrophees(l) / l.length / 15), 0, 6);
  }

  function graineDe(texte) { let h = 7; for (let i = 0; i < texte.length; i++) h = (h * 31 + texte.charCodeAt(i)) % 2147483647; return h || 1; }
  function alea(g) { return () => { g = (g * 16807) % 2147483647; return g / 2147483647; }; }

  // l'équipe de la ligue : 2 créatures des éléments du village + 1 d'un autre élément, niveaux qui montent à chaque victoire
  function equipeLigue(cle, equipe, cfg) {
    donnees();
    const n = victoires(cle), rng = alea(graineDe(cle) + n * 977);
    cfg = cfg || {};
    const lo = cfg.lo || 5, hi = cfg.hi || 10, elems = cfg.elems && cfg.elems.length ? cfg.elems : ["Neutre"];
    const monNiv = (equipe || []).length ? equipe.reduce((t, c) => t + (c.niv || 1), 0) / equipe.length : 1;
    const base = Math.max(Math.round(lo + (hi - lo) * (n / (PAR_RANG * 3 - 1)) + 1 + bonusNiveau(equipe) * 0.5), Math.round(monNiv * 0.7));   // l'échelle du village, mais jamais ridicule face à une équipe de haut niveau
    const plancher = Math.ceil(monNiv * 0.7);
    const fiche = (c) => FICHE[c.nom] || {};
    const courant = (c) => (typeof petiteCourante === "function" ? petiteCourante(c) : c.stade === 1);
    const pool = CREATURES.filter(c => courant(c));
    const aEl = (c, el) => (fiche(c).elements || [fiche(c).element]).includes(el);
    const res = [], deja = new Set();
    const prendre = (liste, niv) => {
      for (let essai = 0; essai < 60 && liste.length; essai++) {
        const c = liste[Math.floor(rng() * liste.length)];
        if (deja.has(c.nom)) continue;
        deja.add(c.nom);
        const nv = clamp(Math.max(niv, plancher), 1, 100);   // Codeur 301 : le plancher de 70 % vaut pour chaque adversaire
        res.push({ nom: typeof formeAuNiveau === "function" ? formeAuNiveau(c.nom, nv) : c.nom, niv: nv, famille: c.nom });
        return;
      }
    };
    prendre(pool.filter(c => aEl(c, elems[0])), base - 1);
    prendre(pool.filter(c => aEl(c, elems[elems.length > 1 ? 1 : 0])), base);
    prendre(pool.filter(c => !elems.some(e => aEl(c, e))), base + 1);
    while (res.length < 3) prendre(pool, base);
    return res;
  }

  // les options à donner à lancerArene pour le prochain match de ligue du village
  function optionsLigue(cle, equipe, nomVillage, cfg, indexVillage) {
    const p = prochain(cle); if (!p) return null;
    const R = RANGS[p.rang];
    return {
      ligue: cle, sansChoix: true, titre: `Tournoi de ${nomVillage}`,
      mode: p.numero % 2 === 0 ? "dernier" : "recolte",
      carte: CARTES[(indexVillage || 0) % CARTES.length],
      adverses: () => equipeLigue(cle, partie.equipe.slice(0, 3), cfg),
      infoAvant: `<b>Rang ${R.nom}</b> · manche ${p.manche + 1} sur ${PAR_RANG}. Gagne les ${PAR_RANG} manches pour obtenir le rang ${R.nom}.`,
    };
  }

  const nomRang = (i) => RANGS[i - 1].nom;
  function donnerObjets(r, lignes) {
    const o = partie.objets || (partie.objets = {});
    const txt = [];
    for (const k of Object.keys(r.objets)) {
      if (k === "paniers") partie.paniers = (partie.paniers || 0) + r.objets[k]; else o[k] = (o[k] || 0) + r.objets[k];
      const n = r.objets[k], noms = { soinPetit: ["petit soin", "petits soins"], soinGrand: ["grand soin", "grands soins"], fruit: ["fruit", "fruits"], panierTresBon: ["très bon panier", "très bons paniers"], panierBon: ["bon panier", "bons paniers"] }[k] || [k, k];
      txt.push(n + " " + (n > 1 ? noms[1] : noms[0]));
    }
    return txt;
  }

  // à la fin de chaque match d'arène (arene.js, finir) : trophées, pièces, ligue. Retourne des lignes de texte (HTML simple).
  function apres(resultat, options, combattants) {
    donnees();
    const a = partie.arene, lignes = [];
    const monNiv = resultat.equipe.reduce((s, c) => s + c.niv, 0) / Math.max(1, resultat.equipe.length);
    const advNiv = resultat.adverses.reduce((s, c) => s + c.niv, 0) / Math.max(1, resultat.adverses.length);
    a.matchs++; if (resultat.victoire) a.gagnes++;
    // trophées : victoire +3 (+1 si l'équipe en face est plus forte), défaite -1 (-2 si elle était bien plus faible), jamais sous 0
    const delta = resultat.victoire ? 3 + (advNiv > monNiv + 0.5 ? 1 : 0) : -(advNiv < monNiv - 3 ? 2 : 1);
    resultat.trophees = [];
    for (const f of combattants || []) {
      const c = f.c; if (!c) continue;
      const avant = trophees(c);
      c.trophees = Math.max(0, avant + delta);
      resultat.trophees.push({ nom: f.nomAffiche || f.nom, delta: c.trophees - avant, total: c.trophees });
    }
    if (resultat.trophees.length) lignes.push(`<b>Trophées</b> : ` + resultat.trophees.map(t => `${t.nom} ${t.delta >= 0 ? "+" : ""}${t.delta} (${t.total})`).join(" · "));
    // pièces : plus en victoire, un peu selon la force de l'équipe en face
    let pieces = resultat.victoire ? 20 + Math.round(advNiv * 3) : 6 + Math.round(advNiv);
    // ligue
    const enLigue = !!(options && options.ligue && victoires(options.ligue) < PAR_RANG * 3);   // la ligue finie, un match de plus est un match libre
    resultat.ligueSuite = false;
    if (enLigue && resultat.victoire) {
      const cle = options.ligue, avantRang = rangDe(cle);
      a.victoires[cle] = victoires(cle) + 1;
      resultat.ligueSuite = victoires(cle) < PAR_RANG * 3;
      const apresRang = rangDe(cle);
      lignes.push(`<b>Tournoi</b> : manche gagnée ! (${victoires(cle)} sur ${PAR_RANG * 3})`);
      if (apresRang > avantRang && !a.recompenses[cle + "-" + apresRang]) {
        a.recompenses[cle + "-" + apresRang] = true;
        const R = RANGS[apresRang - 1];
        pieces += R.pieces;
        const txt = donnerObjets(R, lignes);
        if (R.tenu && typeof OBJETS_TENUS !== "undefined") {
          const nom = TENUS[Math.max(0, ORDRE.indexOf(cle)) % TENUS.length];
          if (OBJETS_TENUS[nom]) { partie.objetsTenus = partie.objetsTenus || {}; partie.objetsTenus[nom] = (partie.objetsTenus[nom] || 0) + 1; txt.push(nom); }
        }
        lignes.push(`<b style="color:#b8862a">Nouveau rang : ${R.nom} !</b> Tu reçois ${R.pieces} pièces, ${txt.join(", ")}.`);
        if (apresRang >= 3) {
          const i = ORDRE.indexOf(cle);
          if (i >= 0 && i + 1 < ORDRE.length) lignes.push(`Le tournoi d'un autre village vient de s'ouvrir pour toi !`);
          else lignes.push(`Tu as le rang Couronne dans tous les villages !`);
        }
      }
    } else if (enLigue) {
      lignes.push(`<b>Tournoi</b> : pas de victoire cette fois, la manche reste à refaire.`);
    }
    partie.pieces = (partie.pieces || 0) + pieces;
    resultat.pieces = pieces;
    lignes.unshift(`<b>Pièces</b> : +${pieces} (tu en as ${partie.pieces})`);
    try { if (typeof sonEffet === "function") sonEffet("piece"); } catch (e) { /* rien */ }
    try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
    try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ }
    return lignes;
  }

  window.areneLigue = { donnees, rangDe, victoires, debloque, prochain, equipeLigue, optionsLigue, trophees, totalTrophees, bonusNiveau, RANGS, ORDRE, PAR_RANG, CARTES, nomRang };
  window.areneProgres = { apres };
})();
