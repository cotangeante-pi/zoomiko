// cris.js (Codeur 283) : les CRIS des créatures d'après leur stade, leur élément et leur rang, et les petits sons de la scène d'évolution.
// Tout est fabriqué par le code (Web Audio, via SONS dans sons.js) : aucun fichier son, rien à télécharger.
// Chargé APRÈS sons.js. sons.js garde la voix de base de chaque famille (oiseau, félin, grenouille...) ; ici on la complète :
//   - plus le stade est élevé, plus le cri est GRAVE et LONG (sous-ton qui s'attarde, 2e sous-ton au 4e stade, Majestueux encore plus) ;
//   - une petite couche propre à l'élément (crépitement du feu, bulles de l'eau, bruissement + clochette de la plante, bruit sourd de la pierre,
//     grondement de la terre, souffle de l'air, étincelles de l'électrique, tintement du métal, cristal de la glace) ;
//   - le robot (rang « supergiga ») a une voix à lui : des bips métalliques, de plus en plus graves et longs jusqu'à Colossium.
// Le volume réglé dans le menu s'applique tout seul (bus des effets de sons.js) ; le réglage « cris » du menu coupe aussi ces cris.
// INTERFACE : crier(nom, contexte, delai) -> vrai si un cri est parti ; contextes : "approche", "combat", "capture", "joie" (limités ou plus haut,
//   voir sons.js), "evolution", "victoire", "arene", "fier" (aucune limite). SONS.effet("evo-montee" | "evo-montee-grand" | "evo-eclat" | "evo-eclat-grand" | "evo-grondement").
(function () {
  "use strict";
  if (typeof SONS === "undefined" || !SONS || typeof SONS.criPerso !== "function") return;

  function fiche(nom) { try { return (typeof FICHE !== "undefined" && FICHE[nom]) || null; } catch (e) { return null; } }
  function stadeDe(nom) {
    const f = fiche(nom);
    if (f && f.stade) return f.stade;
    try { if (typeof familleDe === "function") return familleDe(nom).stade || 1; } catch (e) { /* rien */ }
    return 1;
  }
  function vegetal(f) { return !!f && (f.element === "Plante" || (f.apparence && /arbre|fleur|feuille|plante|cactus|champignon|lotus|n[ée]nuphar/i.test(f.apparence))); }

  // couche propre à l'élément : toujours très douce (gain <= 0,04)
  const COUCHES = {
    "Feu": function (c, O, k, al) { O.souffle(c, 0.02, 0.35 * al, 0.03, 3200, 1400); O.note(c, "sawtooth", 150 * k, 0.05, 0.3 * al, 0.02, 90 * k); },
    "Eau": function (c, O, k, al) { for (let i = 0; i < 3; i++) O.note(c, "sine", 700 * k * (1 + i * 0.25), 0.08 + i * 0.1, 0.07, 0.03, 1400 * k * (1 + i * 0.25)); },
    "Plante": function (c, O, k, al) { O.souffle(c, 0, 0.4 * al, 0.03, 4800, 2800); O.note(c, "sine", 1568 * k, 0.12, 0.55 * al, 0.03, 1560 * k); O.note(c, "sine", 1568 * k * 2.76, 0.12, 0.25, 0.012); },
    "Pierre": function (c, O, k, al) { O.note(c, "sine", 95 * k, 0, 0.22 * al, 0.05, 55 * k); O.souffle(c, 0, 0.12, 0.03, 900, 500); },
    "Terre": function (c, O, k, al) { O.note(c, "sine", 70 * k, 0, 0.5 * al, 0.05, 45 * k); O.souffle(c, 0.05, 0.4 * al, 0.025, 450, 300); },
    "Air": function (c, O, k, al) { O.souffle(c, 0, 0.5 * al, 0.035, 600, 2600); O.souffle(c, 0.2, 0.3 * al, 0.02, 2600, 800); },
    "Électrique": function (c, O, k, al) { for (let i = 0; i < 4; i++) O.note(c, "square", 1700 * k + i * 520, 0.06 + i * 0.07, 0.03, 0.02, 2600 * k); },
    "Métal": function (c, O, k, al) { O.note(c, "sine", 1180 * k, 0.04, 0.5 * al, 0.03, 1170 * k); O.note(c, "sine", 1180 * k * 2.76, 0.04, 0.3, 0.012); },
    "Glace": function (c, O, k, al) { O.note(c, "sine", 2700 * k, 0.05, 0.3 * al, 0.025, 3000 * k); O.note(c, "sine", 3600 * k, 0.15, 0.28 * al, 0.02, 3900 * k); }
  };

  // la voix du robot géant (Supergiga et ses formes) : bips métalliques, plus graves et plus longs au 4e stade
  function robot(c, O, stade, k) {
    const f = 330 * k * [1.15, 1, 0.78, 0.55][Math.min(4, stade) - 1], n = 2 + stade;
    const fl = O.filtre(c, "lowpass", 1700, 1.2);
    for (let i = 0; i < n; i++) {
      const dt = i * (0.11 + 0.02 * stade), fi = f * (i % 2 ? 1.5 : 1);
      O.note(c, "square", fi, dt, 0.09 + 0.01 * stade, 0.035, fi * 0.96, fl);
      O.note(c, "sine", fi * 2.76, dt, 0.08, 0.012);   // tintement métallique
    }
    if (stade >= 3) O.note(c, "sawtooth", 62 * k * (stade >= 4 ? 0.8 : 1), 0.05, 0.5 + 0.3 * (stade - 2), 0.05, 44 * k, fl);   // moteur grave
  }

  // les familles qui n'ont pas de voix dans sons.js (Majestueux, végétales, nouvelles) : le type d'animal se devine sur sa description
  const MOTS = [
    ["cetace", /baleine|dauphin|orque|narval|cachalot|géant des mers/i], ["poisson", /poisson|requin|raie\b|crabe|méduse|pieuvre|hippocampe|crevette|étoile de mer|anguille|loutre|nageur|castor|axolotl|mollusque|escargot/i],
    ["grenouille", /grenouille|crapaud|rainette|triton/i], ["insecte", /abeille|papillon|libellule|coccinelle|scarabée|fourmi|luciole|mante|insecte|criquet|guêpe|phalène|sauterelle|bourdon|cigale|chenille/i],
    ["reptile", /serpent|lézard|tortue|crocodile|salamandre|caméléon|dragon|gecko|iguane|pangolin|tatou/i], ["grand oiseau", /oiseau immense|aigle|condor|hibou|chouette|cigogne|héron|cygne|pélican|albatros|griffon/i],
    ["petit oiseau", /oiseau|colibri|moineau|pinson|mésange|perroquet|flamant|coq|poule|canard|pingouin|manchot|rouge-gorge|hirondelle/i],
    ["felin", /félin|chat|tigre|lion|panthère|lynx|puma|jaguar|léopard|guépard/i], ["canide", /renard|loup|chien|chacal|fennec|husky/i],
    ["grand mammifere", /éléphant|ours|bison|taureau|bœuf|boeuf|rhinocéros|cheval|buffle|sanglier|mammouth|girafe|cerf|âne|gorille|hippopotame|chameau|morse|gazelle|mouton|agneau|bélier|élan|yak|zèbre|kangourou/i]
  ];
  const PLANTES = /arbre|fleur|chêne|saule|pissenlit|tournesol|plante|cactus|champignon|lotus|nénuphar|sapin|edelweiss|piment|dionée|népenthès|graine|palmier|bourgeon|lierre|mousse|fougère|bambou|rose|tulipe|pin\b|érable|bouleau/i;
  function devine(f, I) {
    if (I.connue) return { voix: I.voix, plante: false };
    const t = (f && f.apparence) || "";
    for (let i = 0; i < MOTS.length; i++) if (MOTS[i][1].test(t)) return { voix: MOTS[i][0], plante: false };
    if (PLANTES.test(t)) return { voix: "plante", plante: true };
    return { voix: "petit mammifere", plante: false };
  }
  function voixPlante(c, O, k, stade) {   // un arbre ou une fleur : trois notes de clochette et un craquement de bois très doux
    for (let i = 0; i < 3; i++) O.note(c, "sine", 1050 * k * [1, 1.26, 1.5][i], i * 0.13, 0.35, 0.05, 1050 * k * [1, 1.26, 1.5][i] * 0.99);
    O.souffle(c, 0, 0.5, 0.03, 4200, 2600);
    O.note(c, "triangle", 150 * k, 0.05, 0.3, 0.03, 110 * k);
  }

  function perso(c, I) {
    const O = SONS.outils();
    if (!O || !O.ctx) return false;
    const nom = I.nom, f = fiche(nom) || {}, stade = Math.max(1, Math.min(4, stadeDe(nom)));
    const rang = f.rang || "", maj = rang === "majestueux";
    const grave = [1, 1, 0.93, 0.85][stade - 1] * (maj ? 0.9 : 1);            // plus grave aux stades élevés
    const al = 1 + 0.28 * (stade - 1) + (maj ? 0.25 : 0);                      // plus long aux stades élevés
    const k = I.k * grave * (I.contexte === "fier" ? 0.95 : 1);
    if (rang === "supergiga") { robot(c, O, stade, k); return true; }
    const d = devine(f, I);
    if (d.plante) voixPlante(c, O, k, stade);
    else (I.tous[d.voix] || I.base)(c, k, I.r);                                 // la voix de base de la famille (oiseau, félin, grenouille...)
    const el = vegetal(f) ? "Plante" : f.element;
    const couche = COUCHES[el];
    if (couche) couche(c, O, k, al);
    if (stade >= 3) {                                                           // sous-ton qui s'attarde
      const fb = 120 * k;
      O.note(c, "sine", fb, 0.12, 0.45 * al, 0.05, fb * 0.8);
      if (stade >= 4 || maj) O.note(c, "triangle", fb * 2.01, 0.2, 0.55 * al, 0.03, fb * 1.6, null, [5, fb * 0.04]);
    }
    return true;
  }
  SONS.criPerso(perso);

  // petits sons de la scène d'évolution
  const hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  function montee(t, n, pas) {
    const O = SONS.outils();
    for (let i = 0; i < n; i++) O.osc("sine", hz(52 + i * 2.2 + (i % 2) * 7), t + i * pas, 0.45, 0.045 + i * 0.002);
    O.bruit(t, n * pas, 0.05, "bandpass", 400, 1.2, null, 3200);
  }
  function eclat(t, grand) {
    const O = SONS.outils(), notes = grand ? [60, 67, 72, 76, 79, 84, 91] : [72, 76, 79, 84, 88];
    notes.forEach(function (m, i) { O.osc("triangle", hz(m), t + i * 0.05, (grand ? 1.8 : 1.1), 0.075); });
    for (let i = 0; i < 6; i++) O.osc("sine", 2400 + ((i * 937) % 1700), t + 0.05 + i * 0.09, 0.2, 0.03);
    O.bruit(t, 0.25, 0.14, "highpass", 2500, 0.8);
    if (grand) { O.osc("sine", hz(36), t, 1.8, 0.14, null, hz(34)); O.bruit(t, 1.2, 0.08, "lowpass", 900, 0.8, null, 200); }
  }
  SONS.ajouterEffet("evolution", function (t) { const O = SONS.outils(); for (let i = 0; i < 6; i++) O.osc("sine", hz(60 + i * 2.5 + (i % 2) * 7), t + i * 0.17, 0.3, 0.09); });   // « Quoi ? il évolue ! » : petite montée douce
  SONS.ajouterEffet("evo-montee", function (t) { montee(t, 12, 0.16); });
  SONS.ajouterEffet("evo-montee-grand", function (t) { montee(t, 22, 0.17); });
  SONS.ajouterEffet("evo-eclat", function (t) { eclat(t, false); });
  SONS.ajouterEffet("evo-eclat-grand", function (t) { eclat(t, true); });
  SONS.ajouterEffet("evo-grondement", function (t) {
    const O = SONS.outils();
    O.bruit(t, 1.6, 0.2, "lowpass", 160, 0.8, null, 60); O.osc("sine", 48, t, 1.5, 0.22, null, 36);
    for (let i = 0; i < 4; i++) { O.bruit(t + 0.2 + i * 0.35, 0.09, 0.08, "highpass", 3500, 1); O.osc("square", 1800 + i * 350, t + 0.2 + i * 0.35, 0.05, 0.03, null, 600); }
  });

  window.crier = function (nom, contexte, delai) {
    try { return SONS.cri(nom, { contexte: contexte || "combat", delai: delai || 0 }); } catch (e) { return false; }
  };
})();
