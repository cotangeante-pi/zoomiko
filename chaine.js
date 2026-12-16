// chaine.js : QUI MANGE QUI À LA MARE ? (A-FAIRE, Codeur 209).
// Près de la mare (un peu avant le ponton de l'épuisette, à 3 à 6 m du bac) : un petit jeu de cartes VRAIES. On pose les cartes dans l'ordre d'une chaîne alimentaire de la mare :
// lumière du soleil, algues ou plantes d'eau, daphnies ou têtards, larve de libellule / notonecte / triton, petit poisson, héron. Chaque carte dit de quoi elle se nourrit ;
// une carte posée au mauvais endroit revient dans la main avec un indice, sans aucune pénalité. Plusieurs chaînes sont possibles (10 en tout, toutes vraies). Défi doux : une chaîne de 5 maillons.
// Fiche « Et si une espèce disparaît ? » (algues, daphnies, petits poissons, héron). Vocabulaire doux : « se nourrit de », jamais de détail de chasse. Aucun objet 3D nouveau.
// Les cartes des bêtes déjà observées à l'épuisette (mare.js) portent un petit signe « déjà vu » : on lit seulement partie.mare.vues.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, regles.js, parents.js)
//   chaineProche(p) -> null ou { texte, faire } ; chaineOuvrir() ; chaineComplet(partie) : trophée ; chaineHtml() / chaineEcouter() : onglet du carnet ; chaineEssais()
// DONNÉES : partie.chaine = { v, faites: { "soleil-algues-daphnie-poisson-heron": 1, ... }, defi (0/1), fiche (0/1), essais }. Anciennes parties : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_PREMIERE = 5, PIECES_CHAINE = 2, PIECES_DEFI = 10, PIECES_FICHE = 3, NB_TROPHEE = 3, RAYON_MARE = 6;

// ---------- les cartes : tout est vrai et dit doucement ----------
const CARTES = {
  soleil: { nom: "Lumière du soleil", court: "Soleil", ico: "☀️", sujet: "La lumière du soleil", mange: "La lumière du soleil ne mange rien : c'est elle qui donne de l'énergie aux algues et aux plantes.",
    s: "Le Soleil n'est pas un être vivant, mais tout commence avec lui : sa lumière donne de l'énergie aux algues et aux plantes." },
  algues: { nom: "Algues", court: "Algues", ico: "🌿", sujet: "Les algues", de: "d'algues", mange: "Les algues fabriquent leur nourriture avec la lumière du soleil, l'eau et des minéraux : elles n'ont pas besoin de manger.",
    s: "Les algues sont de toutes petites plantes de l'eau. Au soleil, elles fabriquent leur propre nourriture." },
  plantes: { nom: "Plantes d'eau", court: "Plantes d'eau", ico: "🌾", sujet: "Les plantes d'eau", de: "de plantes d'eau", mange: "Les plantes d'eau fabriquent leur nourriture avec la lumière du soleil, l'eau et des minéraux : elles n'ont pas besoin de manger.",
    s: "Les plantes de la mare, comme les roseaux et les lentilles d'eau, fabriquent aussi leur nourriture au soleil." },
  daphnie: { nom: "Daphnies", court: "Daphnies", ico: "🦐", sujet: "Les daphnies", de: "de daphnies", vu: "daphnie", mange: "Les daphnies se nourrissent de minuscules algues.",
    s: "Les daphnies sont de tout petits crustacés qui nagent entre deux eaux et se nourrissent de minuscules algues." },
  tetard: { nom: "Têtards", court: "Têtards", ico: "🐸", sujet: "Les têtards", de: "de têtards", vu: "tetard", mange: "Les têtards se nourrissent surtout d'algues, et aussi un peu de plantes d'eau.",
    s: "Les têtards, bébés de grenouilles ou de crapauds, se nourrissent surtout d'algues." },
  libellule: { nom: "Larves de libellule", court: "Larve de libellule", ico: "🐛", sujet: "Les larves de libellule", de: "de larves de libellule", vu: "libellule", mange: "La larve de libellule se nourrit de petites bêtes de l'eau, comme des daphnies ou des têtards.",
    s: "Avant de voler, la libellule vit sous l'eau : sa larve se nourrit de petites bêtes de l'eau." },
  notonecte: { nom: "Notonectes", court: "Notonecte", ico: "🪲", sujet: "Les notonectes", de: "de notonectes", vu: "notonecte", mange: "La notonecte se nourrit de petites bêtes de l'eau, comme des daphnies ou des têtards.",
    s: "La notonecte nage sur le dos et se nourrit de petites bêtes de l'eau." },
  triton: { nom: "Tritons", court: "Triton", ico: "🦎", sujet: "Les tritons", de: "de tritons", vu: "triton", mange: "Le triton se nourrit de petites bêtes de l'eau : daphnies, petits vers, larves d'insectes.",
    s: "Le triton vit dans l'eau au printemps et se nourrit de petites bêtes de l'eau." },
  poisson: { nom: "Petits poissons", court: "Petit poisson", ico: "🐟", sujet: "Les petits poissons", de: "de petits poissons", mange: "Les petits poissons se nourrissent de daphnies, de têtards, de larves et d'autres petites bêtes de l'eau.",
    s: "Dans une mare ou un étang, de petits poissons se nourrissent de toutes sortes de petites bêtes de l'eau." },
  heron: { nom: "Héron", court: "Héron", ico: "🐦", sujet: "Le héron", de: "du héron", mange: "Le héron se nourrit de petits poissons, de tritons et d'autres bêtes de l'eau.",
    s: "Le héron se tient au bord de l'eau, immobile, et se nourrit de petits poissons et d'autres bêtes de l'eau." },
};
const IDS = Object.keys(CARTES);
// qui se nourrit de quoi : NOURRIT[carte] = les cartes qui peuvent venir JUSTE AVANT elle dans une chaîne
const NOURRIT = {
  algues: ["soleil"], plantes: ["soleil"],
  daphnie: ["algues"], tetard: ["algues", "plantes"],
  libellule: ["daphnie", "tetard"], notonecte: ["daphnie", "tetard"], triton: ["daphnie"],   // contrôle du Codeur 210 : le triton adulte se nourrit de petites bêtes de l'eau (daphnies, petits vers) ; le lien « têtards » était douteux, retiré
  poisson: ["daphnie", "tetard", "libellule", "notonecte"],
  heron: ["poisson", "triton"],
};
// chaînes proposées (4, de 5 et 6 maillons) : le jeu en tire une, on peut en trouver d'autres
const CHAINES = [
  ["soleil", "algues", "daphnie", "poisson", "heron"],
  ["soleil", "algues", "tetard", "libellule", "poisson", "heron"],
  ["soleil", "algues", "daphnie", "triton", "heron"],
  ["soleil", "plantes", "tetard", "notonecte", "poisson", "heron"],
];
const CHAINES5 = [CHAINES[0], CHAINES[2]];
function ch_suit(avant, c) { return !!NOURRIT[c] && NOURRIT[c].indexOf(avant) >= 0; }
function ch_tous() {   // tous les chemins vrais : soleil ... héron
  const out = [];
  (function aller(chemin) {
    const dernier = chemin[chemin.length - 1];
    if (dernier === "heron") { out.push(chemin.join("-")); return; }
    IDS.forEach(c => { if (ch_suit(dernier, c) && chemin.indexOf(c) < 0) aller(chemin.concat([c])); });
  })(["soleil"]);
  return out;
}
const TOUS = ch_tous();
const FICHES = [
  { id: "algues", t: "Si les algues disparaissaient", s: "Les daphnies et les têtards trouveraient beaucoup moins à manger : il y en aurait moins. Et les larves, les tritons, les petits poissons qui se nourrissent d'eux en auraient moins aussi. Tout le monde le sentirait, de maillon en maillon." },
  { id: "daphnie", t: "Si les daphnies disparaissaient", s: "Les petits poissons, les larves de libellule et les tritons chercheraient d'autres petites bêtes. S'il n'y en a pas assez, ils seraient moins nombreux. Les algues, elles, seraient moins mangées : elles pourraient devenir très nombreuses et rendre l'eau toute verte." },
  { id: "poisson", t: "Si les petits poissons disparaissaient", s: "Le héron aurait moins à manger au bord de la mare et irait chercher ailleurs. Les daphnies, les têtards et les larves seraient moins mangés : il y en aurait plus, au moins pendant un temps." },
  { id: "heron", t: "Si le héron disparaissait", s: "Les petits poissons seraient un peu moins mangés : il y en aurait un peu plus. La mare continuerait de vivre, mais l'équilibre ne serait plus tout à fait le même." },
];
const FICHE_FIN = "Tout est relié : quand un maillon change, les autres changent aussi. C'est pour ça qu'on respecte la mare : on regarde sans rien emporter, et on remet les petites bêtes à l'eau.";
const AIDE = "La flèche ➜ va de celui qui est mangé vers celui qui se nourrit de lui. Toute chaîne commence par la lumière du soleil et finit ici par le héron.";

// ---------- petits outils ----------
function ch_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ch_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function ch_donner(n) { const p = ch_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ch_sauf(() => majEquipe()); ch_sauf(() => sonEffet("piece")); } }
function ch_trophee() {
  let tro = ""; const p = ch_partie();
  ch_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function ch_donnees() {
  const p = ch_partie(); if (!p) return null;
  let d = p.chaine;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.chaine = {};
  d.v = 1;
  if (!d.faites || typeof d.faites !== "object" || Array.isArray(d.faites)) d.faites = {};
  for (const k of Object.keys(d.faites)) if (TOUS.indexOf(k) < 0 || !d.faites[k]) delete d.faites[k]; else d.faites[k] = 1;
  d.defi = d.defi ? 1 : 0; d.fiche = d.fiche ? 1 : 0;
  d.essais = (typeof d.essais === "number" && isFinite(d.essais)) ? Math.max(0, Math.min(99999, Math.floor(d.essais))) : 0;
  return d;
}
function ch_nb(d) { return d ? Object.keys(d.faites).length : 0; }
function chaineComplet(p) { try { const d = p && p.chaine; return !!d && !!d.defi && !!d.fiche && !!d.faites && typeof d.faites === "object" && TOUS.filter(k => d.faites[k]).length >= NB_TROPHEE; } catch (e) { return false; } }
function ch_vu(id) { const p = ch_partie(); const c = CARTES[id]; try { return !!(p && c && c.vu && p.mare && p.mare.vues && p.mare.vues[c.vu]); } catch (e) { return false; } }
function ch_melanger(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function ch_phrase(chaine) {   // « Les algues fabriquent… Les daphnies se nourrissent d'algues. … »
  const out = [];
  for (let i = 1; i < chaine.length; i++) {
    const c = CARTES[chaine[i]], av = CARTES[chaine[i - 1]];
    if (i === 1) out.push(c.sujet + " fabriquent leur nourriture grâce à la lumière du soleil.");
    else out.push(c.sujet + (c.sujet.charAt(c.sujet.length - 1) === "s" ? " se nourrissent " : " se nourrit ") + av.de.replace(/^du /, "du ") + ".");
  }
  return out;
}
function ch_nomsChaine(chaine) { return chaine.map(k => CARTES[k].court).join(" ➜ "); }

// ---------- fenêtre ----------
const CH = { fenetre: false, jeu: null, dernierCh: -1, pt: null, pt_t: 0 };
let fond = null, cleTouche = null, etatAvant = "pre";
function ch_css() {
  if (document.getElementById("ch_css")) return;
  const s = document.createElement("style"); s.id = "ch_css";
  s.textContent =
    "#ch_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(8,26,22,.8);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ch_boite{background:#eff6f1;color:#1f2d27;border-radius:16px;border:6px solid #3c8a6a;padding:16px;width:100%;max-width:680px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#ch_boite h2{margin:0 0 8px;text-align:center}.ch_p{margin:6px 0;line-height:1.45}.ch_s{font-size:.9em;opacity:.9}.ch_ok{color:#1f6a3a;font-weight:700}.ch_no{color:#8a4a1a;font-weight:700}" +
    ".ch_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ch_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#cfe5da;color:#1f2d27;touch-action:manipulation}" +
    ".ch_b.ch_v{background:#2b7a58;color:#fff}.ch_b.ch_g{background:#66707a;color:#fff}.ch_b[disabled]{opacity:.5;cursor:default}.ch_b:focus-visible{outline:3px solid #d58a1a}" +
    ".ch_liste{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.ch_liste .ch_b{text-align:left}" +
    ".ch_chaine{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:8px 0;padding:8px;border-radius:12px;background:#dcebe3;min-height:3.2em;list-style:none}" +
    ".ch_chaine li{display:flex;align-items:center;gap:4px}.ch_fl{font-size:1.3em;font-weight:800;color:#2b7a58}" +
    ".ch_pose{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:10px;background:#fff;border:3px solid #3c8a6a;font-weight:700}" +
    ".ch_vide{display:inline-flex;align-items:center;justify-content:center;min-width:3em;padding:6px 10px;border-radius:10px;border:3px dashed #7aa591;color:#5a7a6c;font-weight:700}" +
    ".ch_main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px;margin:8px 0}" +
    ".ch_c{font:inherit;display:flex;align-items:center;gap:8px;text-align:left;padding:8px 10px;min-height:52px;border-radius:12px;border:3px solid #3c8a6a;background:#fff;color:#1f2d27;cursor:pointer;touch-action:manipulation}" +
    ".ch_c .ic{font-size:1.7em;line-height:1;flex:none}.ch_c .nm{font-weight:700;line-height:1.2}.ch_c .vu{display:block;font-size:.72em;font-weight:700;color:#1f6a3a}" +
    ".ch_c:focus-visible{outline:3px solid #d58a1a}.ch_c[disabled]{display:none}.ch_c.ch_ind{background:#fff3c4;border-color:#d58a1a}" +
    ".ch_msg{margin:6px 0;padding:8px 10px;border-radius:10px;background:#fff;border-left:6px solid #3c8a6a;line-height:1.4}.ch_msg.ch_nok{border-left-color:#d58a1a}" +
    ".ch_sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
    "@media (max-width:560px){#ch_boite{padding:12px}.ch_liste{grid-template-columns:minmax(0,1fr)}.ch_main{grid-template-columns:minmax(0,1fr)}.ch_aide{display:none}}" +
    "@media (max-height:450px){.ch_liste{grid-template-columns:minmax(0,1fr)}#ch_boite{padding:8px 12px}.ch_nav{margin-top:6px}.ch_aide{display:none}}";
  document.head.appendChild(s);
}
function ch_touches() { try { return touches; } catch (e) { return {}; } }
function ch_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; CH.fenetre = false; CH.jeu = null;
  ch_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function ch_fenetre(titre, html, boutons, texteVoix, touchesF) {
  ch_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  ch_sauf(() => { for (const k in ch_touches()) ch_touches()[k] = false; });
  CH.fenetre = true;
  fond = document.createElement("div"); fond.id = "ch_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ch_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ch_nav"; nav.id = "ch_nav";
  const grille = document.createElement("div"); grille.className = "ch_liste"; grille.id = "ch_grille";
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ch_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    (x.g ? grille : nav).appendChild(bt);
  });
  if (grille.children.length) b.appendChild(grille);
  b.appendChild(nav);
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ch_b ch_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "chaine" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ch_b ch_g"; fer.id = "ch_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => ch_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ch_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector(".ch_c:not([disabled])") || b.querySelector("button:not([disabled])") || fer; prem.focus({ preventScroll: true });
  b.scrollTop = 0;
}
function ch_versCarnet() {
  ch_fermer(); ch_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "chaine"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- le menu ----------
function ch_menu(message) {
  const d = ch_donnees(); if (!d) return;
  const h = "<p class='ch_p'>Dans la mare, chacun se nourrit de quelqu'un et nourrit quelqu'un d'autre : c'est une <b>chaîne</b>. Pose les cartes dans le bon ordre, du Soleil jusqu'au héron.</p>" +
    "<p class='ch_p ch_s'>" + esc(AIDE) + "</p><p class='ch_p'><b>Chaînes trouvées : " + ch_nb(d) + "</b> · défi des 5 maillons " + (d.defi ? "réussi ✔" : "pas encore") + " · fiche « Et si une espèce disparaît ? » " + (d.fiche ? "lue ✔" : "pas encore lue") + (chaineComplet(ch_partie()) ? " · 🏆 Chaînes de la mare" : "") + ".</p>" +
    (message ? "<p class='ch_p ch_ok' role='status'>" + esc(message) + "</p>" : "");
  const T = { "1": () => ch_jeu(false), "2": () => ch_jeu(true), "3": () => ch_fiches(-1), "4": () => ch_versCarnet() };
  ch_fenetre("Qui mange qui à la mare ?", h, [
    { t: "1 : Faire une chaîne", cl: "ch_v", g: 1, id: "ch_m1", f: T["1"] },
    { t: "2 : Défi des 5 maillons", cl: "ch_v", g: 1, id: "ch_m2", f: T["2"] },
    { t: "3 : Et si une espèce disparaît ?", cl: "ch_v", g: 1, id: "ch_m3", f: T["3"] },
    { t: "4 : Voir le carnet", cl: "", g: 1, id: "ch_m4", f: T["4"] },
  ], "Qui mange qui à la mare ? Dans la mare, chacun se nourrit de quelqu'un et nourrit quelqu'un d'autre : c'est une chaîne. Pose les cartes dans le bon ordre, du Soleil jusqu'au héron. " + AIDE, T);
}

// ---------- le jeu de cartes ----------
function ch_jeu(defi) {
  const d = ch_donnees(); if (!d) return;
  const cible = defi ? CHAINES5[d.essais % CHAINES5.length] : CHAINES[d.essais % CHAINES.length];
  d.essais++;
  const autres = ch_melanger(IDS.filter(k => cible.indexOf(k) < 0));
  const main = defi ? ch_melanger(cible.concat(["libellule", "notonecte"].filter(k => cible.indexOf(k) < 0)).concat(autres.filter(k => k !== "libellule" && k !== "notonecte").slice(0, 1))) : ch_melanger(cible.concat(autres.slice(0, 2)));
  CH.jeu = { defi: !!defi, cible: cible, main: main, pose: [], msg: "", nok: false, fini: false, ind: -1 };
  ch_jeuEcran();
}
function ch_dernier(J) { return J.pose.length ? J.pose[J.pose.length - 1] : null; }
function ch_statut(J) {
  const dern = ch_dernier(J);
  if (!dern) return "Quelle carte commence toute chaîne ? Celle qui donne de l'énergie à tout le monde.";
  return "Le dernier maillon : " + CARTES[dern].court + ". Quelle carte se nourrit de lui ?";
}
function ch_jeuEcran() {
  const J = CH.jeu; if (!J) return;
  const T = {};
  let h = "<p class='ch_p'>" + (J.defi ? "<b>Défi doux : une chaîne de 5 maillons</b> qui finit par le héron. " : "") + "Pose les cartes dans l'ordre, du Soleil jusqu'au héron. Se tromper ne coûte rien.</p>";
  h += "<p class='ch_p ch_s ch_aide'>" + esc(AIDE) + "</p>";
  h += "<ol class='ch_chaine' id='ch_chaine' aria-label='Ta chaîne'>";
  J.pose.forEach((k, i) => {
    h += "<li>" + (i ? "<span class='ch_fl' aria-hidden='true'>➜</span><span class='ch_sr'>est mangé par</span> " : "") + "<span class='ch_pose'><span aria-hidden='true'>" + CARTES[k].ico + "</span> " + esc(CARTES[k].court) + "</span></li>";
  });
  if (!J.fini) h += "<li>" + (J.pose.length ? "<span class='ch_fl' aria-hidden='true'>➜</span> " : "") + "<span class='ch_vide'>?</span></li>";
  h += "</ol>";
  if (!J.fini) h += "<div class='ch_msg" + (J.nok ? " ch_nok" : "") + "' id='ch_msg' role='status' aria-live='polite'>" + esc(J.msg || ch_statut(J)) + "</div>";
  h += "<div class='ch_main' id='ch_main'>";
  J.main.forEach((k, i) => {
    const posee = J.pose.indexOf(k) >= 0, vu = ch_vu(k);
    h += "<button type='button' class='ch_c" + (J.ind === i ? " ch_ind" : "") + "' data-k='" + k + "' id='ch_c_" + k + "'" + (posee || J.fini ? " disabled" : "") + " aria-label='" + esc((i + 1) + " : " + CARTES[k].nom + (vu ? ", déjà vu à l'épuisette" : "")) + "'>" +
      "<span class='ic' aria-hidden='true'>" + CARTES[k].ico + "</span><span class='nm'>" + (i + 1) + " : " + esc(CARTES[k].court) + (vu ? "<span class='vu'>👁 déjà vu</span>" : "") + "</span></button>";
    if (!posee && !J.fini) T[String(i + 1)] = () => ch_poser(k);
  });
  h += "</div>";
  if (J.fini) h += ch_finiHtml(J);
  const B = [];
  if (!J.fini) {
    B.push({ t: "Enlever la dernière", id: "ch_enl", cl: "", off: !J.pose.length, f: () => ch_enlever() });
    B.push({ t: "Un coup de pouce", id: "ch_ind", cl: "", f: () => ch_pouce() });
  } else {
    B.push({ t: "Une autre chaîne", id: "ch_autre", cl: "ch_v", f: () => ch_jeu(J.defi) });
  }
  B.push({ t: "Menu", id: "ch_menu", cl: "ch_g", f: () => ch_menu() });
  T["Backspace"] = () => ch_enlever();
  if (J.fini) T["1"] = () => ch_jeu(J.defi);
  const voix = (J.msg || ch_statut(J)) + " " + J.main.map((k, i) => (i + 1) + ", " + CARTES[k].court + (J.pose.indexOf(k) >= 0 ? " posée" : "")).join(". ");
  ch_fenetre(J.defi ? "Défi des 5 maillons" : "Qui mange qui à la mare ?", h, B, voix, T);
  const bs = fond.querySelectorAll(".ch_c");
  for (let i = 0; i < bs.length; i++) bs[i].addEventListener("click", function () { ch_poser(this.getAttribute("data-k")); });
  if (J.fini) { const a = fond.querySelector("#ch_autre"); if (a) a.focus({ preventScroll: true }); }
  else if (J.focus) { const c = fond.querySelector("#ch_c_" + J.focus + ":not([disabled])") || fond.querySelector(".ch_c:not([disabled])"); if (c) c.focus({ preventScroll: true }); J.focus = null; }
  if (J.pose.length || J.msg || J.fini) ch_sauf(() => { const ch = fond.querySelector("#ch_chaine"), bx = fond.querySelector("#ch_boite"); if (ch && bx) bx.scrollTop = Math.max(0, bx.scrollTop + ch.getBoundingClientRect().top - bx.getBoundingClientRect().top - 6); });   // téléphone : on garde la chaîne et le message en haut, les cartes juste dessous
}
function ch_poser(k) {
  const J = CH.jeu; if (!J || J.fini || !CARTES[k] || J.pose.indexOf(k) >= 0) return;
  const dern = ch_dernier(J), C = CARTES[k];
  J.ind = -1;
  if (!dern) {
    if (k !== "soleil") { J.msg = "Pas tout à fait, ce n'est pas grave : " + C.mange + " Une chaîne commence par la lumière du soleil, qui donne de l'énergie à tout le monde. Essaie une autre carte."; J.nok = true; J.focus = k; return ch_jeuEcran(); }
  } else if (!ch_suit(dern, k)) {
    J.msg = "Pas tout à fait, ce n'est pas grave : " + C.mange + " Ce n'est pas lui qui vient maintenant, après « " + CARTES[dern].court + " ». Essaie une autre carte."; J.nok = true; J.focus = k; return ch_jeuEcran();
  } else if (J.defi && J.pose.length === 4 && k !== "heron") {
    J.msg = "Ce maillon va bien, mais la chaîne serait trop longue : le défi a 5 maillons, le 5e est le héron. Essaie un autre chemin."; J.nok = true; J.focus = k; return ch_jeuEcran();
  }
  J.pose.push(k); J.msg = ""; J.nok = false;
  if (k === "heron") { J.fini = true; return ch_fin(J); }
  J.msg = "Bien ! " + C.s + " " + ch_statut(J); J.focus = null;
  ch_jeuEcran();
}
function ch_enlever() {
  const J = CH.jeu; if (!J || J.fini || !J.pose.length) return;
  const k = J.pose.pop(); J.ind = -1; J.msg = "La carte revient dans ta main. " + ch_statut(J); J.nok = false; J.focus = k; ch_jeuEcran();
}
function ch_pouce() {
  const J = CH.jeu; if (!J || J.fini) return;
  const dern = ch_dernier(J);
  const ok = k => J.pose.indexOf(k) < 0 && (dern ? ch_suit(dern, k) : k === "soleil");
  const cible = J.cible[J.pose.length], visee = (J.pose.every((k, i) => k === J.cible[i]) && J.main.indexOf(cible) >= 0 && ok(cible)) ? cible : J.main.filter(ok)[0];
  if (!visee) { J.msg = "Ces cartes ne vont plus : enlève la dernière et essaie un autre chemin."; J.nok = true; J.ind = -1; J.focus = null; return ch_jeuEcran(); }
  J.ind = J.main.indexOf(visee); J.msg = "Coup de pouce : la carte entourée de jaune peut venir maintenant. Lis ce qu'elle mange : " + CARTES[visee].mange; J.nok = false; J.focus = visee; ch_jeuEcran();
}
function ch_finiHtml(J) {
  const ph = ch_phrase(J.pose);
  return "<div class='ch_msg' id='ch_bravo' role='status'><p class='ch_p ch_ok'>" + esc(J.bravo) + "</p><p class='ch_p'>" + esc(CARTES.soleil.s) + " " + ph.map(esc).join(" ") + "</p>" +
    "<p class='ch_p ch_s'>Il existe d'autres chaînes dans la mare : tente un autre chemin ! Chaînes trouvées : " + ch_nb(ch_donnees()) + ".</p></div>";
}
function ch_fin(J) {
  const d = ch_donnees(); if (!d) return;
  const cle = J.pose.join("-"), nouvelle = !d.faites[cle] && TOUS.indexOf(cle) >= 0;
  let plus = "";
  if (nouvelle) {
    const prem = ch_nb(d) === 0; d.faites[cle] = 1;
    const n = prem ? PIECES_PREMIERE : PIECES_CHAINE; ch_donner(n); plus = " Nouvelle chaîne ! +" + n + " pièces.";
    ch_sauf(() => ajouterAuJournal("À la mare, j'ai posé une chaîne : " + ch_nomsChaine(J.pose).toLowerCase() + "."));
  }
  if (J.defi && !d.defi) { d.defi = 1; ch_donner(PIECES_DEFI); plus += " Défi des 5 maillons réussi ! +" + PIECES_DEFI + " pièces."; ch_sauf(() => ajouterAuJournal("J'ai réussi le défi des 5 maillons : une chaîne de la mare, du Soleil au héron.")); }
  const tro = ch_trophee();
  ch_sauf(() => sonEffet("soin")); ch_sauf(() => sauver());
  J.bravo = "Bravo, la chaîne est complète : " + ch_nomsChaine(J.pose) + "." + plus + tro;
  ch_jeuEcran();
}

// ---------- « Et si une espèce disparaît ? » ----------
function ch_fiches(i) {
  const d = ch_donnees(); if (!d) return;
  let plus = "";
  if (i >= 0 && !d.fiche) { d.fiche = 1; ch_donner(PIECES_FICHE); plus = " Fiche lue ! +" + PIECES_FICHE + " pièces." + ch_trophee(); ch_sauf(() => ajouterAuJournal("J'ai lu : et si une espèce disparaissait de la mare ?")); ch_sauf(() => sauver()); }
  const T = {}, B = [];
  FICHES.forEach((f, k) => {
    T[String(k + 1)] = () => ch_fiches(k);
    B.push({ t: (k + 1) + " : " + f.t.replace(/^Si /, "").replace(/ disparaiss\w+$/, ""), g: 1, id: "ch_f" + k, cl: k === i ? "ch_v" : "", f: T[String(k + 1)] });
  });
  T["5"] = () => ch_menu(); B.push({ t: "5 : Menu", id: "ch_f5", cl: "ch_g", f: T["5"] });
  const F = i >= 0 ? FICHES[i] : null;
  const h = "<p class='ch_p'>Que se passerait-il si un maillon de la chaîne disparaissait ? Choisis une carte.</p>" +
    (F ? "<div class='ch_msg' id='ch_fiche' role='status'><b>" + esc(F.t) + " ?</b><br>" + esc(F.s) + "</div><p class='ch_p ch_s'>" + esc(FICHE_FIN) + "</p>" + (plus ? "<p class='ch_p ch_ok'>" + esc(plus.trim()) + "</p>" : "") : "");
  ch_fenetre("Et si une espèce disparaît ?", h, B, "Et si une espèce disparaît ? " + (F ? F.t + ". " + F.s + " " + FICHE_FIN + plus : "Choisis une carte : algues, daphnies, petits poissons ou héron."), T);
}

function chaineOuvrir() { if (ch_donnees()) ch_menu(); }

// ---------- l'invite « Appuie sur E » : à 3 à 6 m de la mare (plus près, c'est l'épuisette qui parle) ----------
function ch_points() {   // endroits de la mare (étang, mare du refuge), relus au plus une fois par seconde
  const t = Date.now();
  if (CH.pt && t - CH.pt_t < 1000) return CH.pt;
  let l = [];
  ch_sauf(() => { if (typeof mareEssais === "function") { const e = mareEssais(); if (e && e.pret && e.pos) l = e.pos.filter(q => q && isFinite(q.x) && isFinite(q.z)); } });
  CH.pt = l; CH.pt_t = t; return l;
}
function chaineProche(p) {
  if (!p || CH.fenetre || !ch_partie()) return null;
  const l = ch_points(); if (!l.length) return null;
  for (let i = 0; i < l.length; i++) if (Math.hypot(p.x - l[i].x, p.z - l[i].z) <= RAYON_MARE) return { texte: "Appuie sur E pour jouer à Qui mange qui à la mare ?", faire: () => chaineOuvrir() };
  return null;
}

// ---------- l'onglet « Qui mange qui » du carnet ----------
function chaineHtml() {
  const d = ch_donnees();
  let h = "<div id='ch_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🔗 Qui mange qui à la mare ?</h3><button type='button' class='k_btn' onclick='chaineEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le jeu de la chaîne de la mare apparaît quand une partie est lancée.</p></div>";
  h += "<p>Dans la mare, chacun se nourrit de quelqu'un et nourrit quelqu'un d'autre. Une chaîne commence par la lumière du soleil et finit ici par le héron. Ça se joue près de la mare (touche E, à quelques pas du ponton).</p>";
  h += "<p><b>Chaînes trouvées : " + ch_nb(d) + "</b>" + (chaineComplet(ch_partie()) ? " · 🏆 Trophée « Chaînes de la mare »" : " (le trophée vient avec " + NB_TROPHEE + " chaînes, le défi et la fiche)") + " · défi des 5 maillons : " + (d.defi ? "réussi ✔" : "pas encore") + ".</p>";
  const f = TOUS.filter(k => d.faites[k]);
  if (f.length) { h += "<p><b>Tes chaînes :</b></p><ul>"; f.forEach(k => { h += "<li>" + esc(ch_nomsChaine(k.split("-"))) + "</li>"; }); h += "</ul>"; }
  else h += "<p>Tu n'as pas encore posé de chaîne.</p>";
  h += "<p><b>Les cartes :</b></p>";
  IDS.forEach(k => { h += "<div style='margin:6px 0'>" + CARTES[k].ico + " <b>" + esc(CARTES[k].nom) + "</b>" + (ch_vu(k) ? " <i>(déjà vu à l'épuisette)</i>" : "") + " : " + esc(CARTES[k].s) + "</div>"; });
  h += "<p><b>Et si une espèce disparaît ?</b></p>";
  if (d.fiche) { FICHES.forEach(x => { h += "<div style='margin:6px 0'><b>" + esc(x.t) + " ?</b> " + esc(x.s) + "</div>"; }); h += "<p>" + esc(FICHE_FIN) + "</p>"; }
  else h += "<p>❔ Pas encore lue : près de la mare, choisis « Et si une espèce disparaît ? ».</p>";
  return h + "</div>";
}
function chaineEcouter() { ch_sauf(() => { const el = document.getElementById("ch_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "chaine" }); }); }

function chaineEssais() {
  return { donnees: ch_donnees(), fenetre: CH.fenetre, jeu: () => CH.jeu, CARTES: CARTES, CHAINES: CHAINES, TOUS: TOUS, NOURRIT: NOURRIT, menu: ch_menu, jouer: ch_jeu, fiches: ch_fiches, proche: chaineProche, points: ch_points,
    mettre: function (defi, indice, main) { ch_jeu(defi); const J = CH.jeu; if (indice != null) { J.cible = (defi ? CHAINES5 : CHAINES)[indice]; J.main = main || ch_melanger(J.cible.concat(["libellule", "notonecte"].filter(k => J.cible.indexOf(k) < 0))); ch_jeuEcran(); } return J; } };
}

ch_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("chaine", "Qui mange qui", chaineHtml, "eau"); });
window.chaineProche = chaineProche; window.chaineOuvrir = chaineOuvrir; window.chaineComplet = chaineComplet; window.chaineHtml = chaineHtml; window.chaineEcouter = chaineEcouter; window.chaineEssais = chaineEssais;
})();
