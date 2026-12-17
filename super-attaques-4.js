// super-attaques-4.js : les 8 dernières SUPER ATTAQUES D'ARÈNE (Codeur 295) : les familles à deux éléments, restées sur la super par élément.
// Chargé APRÈS super-attaques-1.js, -2.js et -3.js (il réutilise leurs gabarits : ruee, nova, salve, rayon, chaine, embuscade, suivi, bondir). Aucun gabarit nouveau.
// Même principe : S(petiteForme, nom, gabarit, réglages, quand, portéeIA). Puissance et taille selon le stade : voir SUPERS.echelle (super-attaques-1.js).
(function () {
  "use strict";
  const W = window;
  if (!W.SUPERS || !W.SUPERS.ajouter) { console.error("super-attaques-4 : super-attaques-1.js doit être chargé avant"); return; }
  if (W.SUPERS.v4) return;
  W.SUPERS.v4 = true;
  // Codeur 327 : si super-attaques-3.js n'a pas pu se charger (réseau coupé), ses gabarits (chaine, embuscade, bondir) manquent : repli propre sur un gabarit de -1, sans message
  const REPLI = { chaine: "salve", embuscade: "ruee", bondir: "ruee" };
  const S = function (petite, nom, gab, params, quand, pt) {
    const ok = W.SUPERS.DEF[gab] || (W.SUPERS.ALIAS && W.SUPERS.ALIAS[gab]);
    return W.SUPERS.ajouter(petite, nom, ok ? gab : (REPLI[gab] || "nova"), ok ? params : { c: params && params.c, c2: params && params.c2 }, quand, pt);
  };

  // Narvalgel (narval) : charge de corne de glace, une traînée de givre qui ralentit, un éclat de froid à l'arrivée
  S("Narvalgel", "Charge de corne de glace", "ruee", { c: 0x9fd8ff, c2: 0xeaf8ff, m: 1.9, traine: "zone", zr: 1.3, zm: 0.12, zl: 1.2, fin: { r: 4.6, m: 0.8, push: 8, lent: 1.2, vagues: 1 } });
  // Dromafeu (dromadaire) : vague de chaleur des dunes, trois ondes chaudes qui roulent comme l'air au-dessus du sable
  S("Dromafeu", "Vague de chaleur des dunes", "nova", { c: 0xf2a03a, c2: 0xfff0c0, r: 7, m: 1.5, push: 6, lent: 1.0, vagues: 3, par: 18 });
  // Perrovert (perroquet) : éventail de plumes colorées qui volent en tournoyant
  S("Perrovert", "Plumes de toutes les couleurs", "salve", { c: 0x4fcf5a, c2: 0xffd23a, n: 7, ang: 1.5, m: 0.62, vit: 13, dur: 0.95, forme: "feuille", s: 1.2, push: 1 });
  // Cocrabe (crabe) : de grosses pinces qui attrapent de loin et ramènent l'ennemi vers soi
  S("Cocrabe", "Pinces qui ramènent", "rayon", { c: 0x7a8aa0, c2: 0xe8d8c0, len: 8.5, w: 1.7, dur: 1.1, m: 0.3, ti: 0.15, tire: 6, push: 1 }, "cible", 8.5);
  // Torpillard (raie torpille) : la décharge saute d'un ennemi à l'autre
  S("Torpillard", "Décharge de la raie", "chaine", { c: 0xfff27a, c2: 0xb8e6ff, n: 3, portee: 10, saut: 6.5, m: 0.68, stun: 0.5 }, "cible", 10);
  // Harfangel (harfang des neiges) : vol silencieux et discret, puis une piqué douce sur l'ennemi le plus proche
  S("Harfangel", "Vol silencieux", "embuscade", { c: 0xffffff, c2: 0xcfe8ff, dur: 1.9, vit: 1.4, atk: 1.2, m: 2.1 }, "cible", 9);
  // Fourmilin (fourmilier) : une colonne de petites fourmis qui portent des graines et suivent l'ennemi
  S("Fourmilin", "Colonne de fourmis porteuses", "suivi", { c: 0x5a3a24, c2: 0x9be06a, n: 7, m: 0.5, vit: 6.5, dur: 5.5, s: 0.5, forme: "bille", lent: 0.6 });
  // Milabrase (milan) : piqué plané sur l'ennemi, des braises tombent sur place
  S("Milabrase", "Piqué de braise", "bondir", { c: 0xff7a2a, c2: 0xffe0a0, d: 10, haut: 4.6, dur: 0.7, r: 3.2, m: 1.7, push: 5, sur: true, zone: { dur: 2.6, ti: 0.5, m: 0.12, lent: 0, rr: 0.9 } }, "ruee", 10.5);
})();
