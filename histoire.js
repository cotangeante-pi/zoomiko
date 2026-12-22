// histoire.js : l'histoire en quêtes, le rival gentil, le grand tournoi, la maison à décorer, le panneau « Objectifs ».
// Que du HTML (fenêtres), pas de 3D. Tout est caché dans une fonction ; seules ces globales existent :
//
// INTERFACE
//   initHistoire()                 crée partie.histoire et partie.maison si absents (à appeler après le chargement/création de la partie).
//   majHistoire(evenement, donnees) à appeler aux moments clés (ne coûte presque rien, on peut l'appeler souvent) :
//        "depart"       donnees = nom de la première créature choisie (ou {nom})
//        "vue"          donnees = nom de la créature vue            (partie.vues est aussi lu directement)
//        "capture"      donnees = nom de la créature capturée
//        "zone"         donnees = nom de la zone entrée (ZONES de regles.js, ex. "La forêt")
//        "insigne"      donnees = élément de la médaille (partie.insignes est lu directement)
//        "evolution"    donnees = nom
//        "combatGagne"  donnees = rien
//        "meuble"       donnees = id d'un meuble trouvé (voir MEUBLES ci-dessous)
//        "verifier"     (ou n'importe quoi d'autre) revérifie la quête en cours
//      Quand une quête est réussie : dialogue, récompense (pièces, paniers, objets, meuble), quête suivante. Les scènes
//      du rival (après les médailles 1, 3, 5, 7, 9) sont proposées au bon moment ; le tournoi s'ouvre depuis le panneau Objectifs.
//   ouvrirObjectifs()              panneau « Objectifs » : quête en cours, progression, médailles, rival, tournoi, maison (touche : à définir, ex. O).
//   ouvrirMaison()                 fenêtre de la maison : plan 2D de la pièce, meubles possédés, boutique de meubles.
//   dialogue(personnage, lignes, surFin)  bulles de dialogue : lignes = tableau de textes (ou {p: "Nom", t: "texte"}) ;
//                                  Espace / Entrée / clic = suivant, Échap = tout passer ; surFin() après la fermeture.
//   ouvrirLigue()                  le grand tournoi (4 combats de suite) ; disponible quand les 9 médailles sont gagnées.
//   ajouterMeuble(id)              donne un meuble au joueur (retourne false s'il l'a déjà).
//   histoireOuverte()              true si une fenêtre de ce fichier est ouverte (jeu.js ne doit alors pas bouger le joueur).
//
// DONNÉES : partie.histoire {etape, depart, intro, zones[], captures, evolutions, combats, rival{vus[], attente[]},
//           ligue{victoires, gagnee}, fin}, partie.maison {possedes[], places[{id,x,y,r}]}.
// Pendant qu'une fenêtre est ouverte : etat = "histoire" ; à la fermeture l'état d'avant revient.
// Globales utilisées (si elles existent) : partie, sauver, etat, CREATURES, nouvelleCreature, stats, majEquipe,
//   equipeRival, RIVAL, ZONES, lancerCombatDresseur(dresseur, surFin) (sinon « Combat bientôt disponible »).
(function () {
"use strict";

// ---------- outils ----------
function h_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function h_sauver() { try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ } try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ } }
function h_etat() { try { return etat; } catch (e) { return "pre"; } }
function h_setEtat(v) { try { etat = v; } catch (e) { /* pas de variable etat */ } }
function h_nb(o) { return !o ? 0 : Array.isArray(o) ? new Set(o).size : Object.keys(o).filter(k => o[k]).length; }
function h_borne(v, a, b) { return Math.max(a, Math.min(b, v)); }
function h_html(t) { return String(t).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
function h_creatures() { try { return typeof CREATURES !== "undefined" ? CREATURES.filter(c => !c.monde) : []; } catch (e) { return []; } }
function h_nbZonesTotal() { try { return typeof ZONES !== "undefined" ? ZONES.length : 12; } catch (e) { return 12; } }
function h_nomRival() { try { return (typeof RIVAL !== "undefined" && RIVAL.nom) || "Noa"; } catch (e) { return "Noa"; } }
const CHERCHEUSE = "Prune";

// ---------- les meubles ----------
// source : "depart" (déjà là), "boutique" (acheté avec des pièces), "trouve" (récompense de quête ou trouvé en route)
const MEUBLES = [
  { id: "lit", nom: "Lit douillet", w: 2, h: 1, couleur: "#e8a0a0", source: "depart" },
  { id: "table", nom: "Table ronde", w: 2, h: 1, couleur: "#b98a5a", source: "depart" },
  { id: "chaise", nom: "Chaise", w: 1, h: 1, couleur: "#a06f3f", source: "depart" },
  { id: "tapis", nom: "Tapis rayé", w: 2, h: 2, couleur: "#7fb6d9", prix: 60, source: "boutique" },
  { id: "plante", nom: "Plante verte", w: 1, h: 1, couleur: "#5aa650", prix: 30, source: "boutique" },
  { id: "etagere", nom: "Étagère", w: 2, h: 1, couleur: "#8d6a45", prix: 80, source: "boutique" },
  { id: "lampe", nom: "Lampe", w: 1, h: 1, couleur: "#f0d060", prix: 40, source: "boutique" },
  { id: "fauteuil", nom: "Fauteuil", w: 1, h: 1, couleur: "#c97c5d", prix: 90, source: "boutique" },
  { id: "aquarium", nom: "Aquarium", w: 2, h: 1, couleur: "#6cc5d6", prix: 150, source: "boutique" },
  { id: "panier", nom: "Panier-doudou", w: 1, h: 1, couleur: "#d9b88a", prix: 50, source: "boutique" },
  { id: "horloge", nom: "Horloge à coucou", w: 1, h: 1, couleur: "#9c7a54", prix: 70, source: "boutique" },
  { id: "tableau", nom: "Grand tableau", w: 2, h: 1, couleur: "#b7a5e0", prix: 100, source: "boutique" },
  { id: "coffre", nom: "Coffre à trésors", w: 1, h: 1, couleur: "#8a5a2b", source: "trouve" },
  { id: "globe", nom: "Globe du monde", w: 1, h: 1, couleur: "#4f9fd0", source: "trouve" },
  { id: "coussins", nom: "Pile de coussins", w: 1, h: 1, couleur: "#e98fb5", source: "trouve" },
  { id: "carnetgeant", nom: "Carnet géant", w: 1, h: 1, couleur: "#e2b23a", source: "trouve" },
  { id: "trophee", nom: "Coupe du tournoi", w: 1, h: 1, couleur: "#f2c94c", source: "trouve" },
];
const MEUBLE = Object.fromEntries(MEUBLES.map(m => [m.id, m]));
const SALLE = { cols: 8, lignes: 6, cote: 48 };

// ---------- les quêtes ----------
// pas(h, p) -> [actuel, total]. recompense : {pieces, paniers, objets:{...}, meuble}
function h_vues(p) { return h_nb(p.vues); }
function h_capt(p) { return Math.max(p.histoire.captures || 0, h_nb(p.capturees) - 1); }
function h_zonesVisitees(p) { const s = new Set(p.histoire.zones || []); if (p.stats && Array.isArray(p.stats.zonesVisitees)) p.stats.zonesVisitees.forEach(z => s.add(z)); return s.size; }
function h_insignes(p) { return Array.isArray(p.insignes) ? new Set(p.insignes).size : 0; }
function h_combats(p) { return Math.max(p.histoire.combats || 0, (p.stats && p.stats.combatsGagnes) || 0); }
function h_evol(p) { return Math.max(p.histoire.evolutions || 0, (p.stats && p.stats.evolutions) || 0); }
function h_totalCreatures() { return Math.max(1, h_creatures().length || 180); }

const QUETES = [
  { id: "depart", titre: "Un premier compagnon", obj: "Choisis ta première créature.",
    debut: [`Bonjour ! Je m'appelle ${CHERCHEUSE}, je suis chercheuse ici, au village du pré.`, "J'étudie les créatures depuis très longtemps, mais mon carnet est encore tout vide… et mes jambes sont un peu fatiguées.", "Tu veux bien m'aider ? Commençons par le commencement : choisis ton tout premier compagnon !"],
    fin: ["Quel beau choix ! Toi et lui, vous allez très bien vous entendre, j'en suis sûre."],
    pas: (h, p) => [p.equipe && p.equipe.length ? 1 : 0, 1], recompense: { pieces: 50, paniers: 3 } },
  { id: "vues5", titre: "Ouvre l'œil", obj: "Voir 5 créatures différentes.",
    debut: ["Première mission : regarde autour de toi. Si tu croises 5 créatures différentes, je les note dans mon carnet !"],
    fin: ["Cinq créatures ! Mon carnet commence à ressembler à quelque chose. Merci !"],
    pas: (h, p) => [h_vues(p), 5], recompense: { pieces: 40, objets: { soinPetit: 2 } } },
  { id: "capture1", titre: "Un nouvel ami", obj: "Capturer une créature sauvage.",
    debut: ["Maintenant, un peu de douceur : lance un panier vers une créature sauvage pour en faire une amie. Sans aucun risque, promis."],
    fin: ["Un nouvel ami ! Tu as la main verte… ou la main douce, disons."],
    pas: (h, p) => [h_capt(p), 1], recompense: { pieces: 50, meuble: "tapis" } },
  { id: "vues10", titre: "Dix visages", obj: "Voir 10 créatures différentes.",
    debut: ["Mon carnet a faim ! Peux-tu en voir 10 différentes ? Pas besoin de les attraper toutes."],
    fin: ["Dix ! Je danse de joie (un tout petit peu, à cause de mes genoux)."],
    pas: (h, p) => [h_vues(p), 10], recompense: { pieces: 60, paniers: 3 } },
  { id: "zones4", titre: "Petite balade", obj: "Visiter 4 zones différentes.",
    debut: ["Les créatures ne vivent pas toutes au même endroit. Va te promener dans 4 zones : forêt, plage, étang… comme tu veux !"],
    fin: ["Tu as de bons petits pieds. Tiens, mets ça dans ta maison."],
    pas: (h, p) => [h_zonesVisitees(p), 4], recompense: { pieces: 60, meuble: "plante" } },
  { id: "insigne1", titre: "La première médaille", obj: "Gagner une première médaille (grand défi d'un village).",
    debut: ["Dans chaque village, un grand défi t'attend. Si tu le gagnes, tu reçois une médaille brillante. Essaie d'en décrocher un !"],
    fin: ["Ta première médaille ! Elle est magnifique. Je l'aurais bien gardée, mais elle est à toi."],
    pas: (h, p) => [h_insignes(p), 1], recompense: { pieces: 100, objets: { soinGrand: 2 } } },
  { id: "combats5", titre: "Un peu d'entraînement", obj: "Gagner 5 combats.",
    debut: ["Tes amis ont besoin de s'entraîner pour devenir plus forts. Gagne 5 combats, et n'oublie pas de les faire soigner après !"],
    fin: ["Des maîtres en herbe, voilà ce que vous êtes."],
    pas: (h, p) => [h_combats(p), 5], recompense: { pieces: 80, paniers: 5 } },
  { id: "evolution1", titre: "Une belle surprise", obj: "Faire évoluer une créature.",
    debut: ["Certaines créatures grandissent et changent de forme. C'est un des plus beaux spectacles du monde. Tu en verras une évoluer ?"],
    fin: ["Waouh ! J'ai tout noté, avec des petits dessins. Merci mille fois."],
    pas: (h, p) => [h_evol(p), 1], recompense: { pieces: 100, meuble: "lampe" } },
  { id: "zones12", titre: "Le grand voyage", obj: "Visiter toutes les zones du monde.",
    debut: ["Il me manque encore des pages entières : la neige, les dunes, la vieille mine… Pars à l'aventure et visite toutes les zones !"],
    fin: ["Tu as tout vu ! Tu es une vraie exploratrice ou un vrai explorateur ! Voici un globe pour ta maison."],
    pas: (h, p) => [Math.min(h_zonesVisitees(p), h_nbZonesTotal()), h_nbZonesTotal()], recompense: { pieces: 200, meuble: "globe" } },
  { id: "insignes3", titre: "Trois médailles", obj: "Gagner 3 médailles.",
    debut: ["Il y a neuf médailles en tout, un par élément. Si tu en rassembles trois, même les plus grands dresseurs te salueront."],
    fin: ["Trois médailles ! Ça brille plus fort que ma lampe de bureau."],
    pas: (h, p) => [h_insignes(p), 3], recompense: { pieces: 150, objets: { soinGrand: 3 } } },
  { id: "vues40", titre: "Un carnet qui grossit", obj: "Voir 40 créatures différentes.",
    debut: ["Mon carnet est déjà bien rempli, mais je rêve plus grand : 40 créatures différentes. Tu crois que c'est possible ?"],
    fin: ["Quarante ! Il faudra bientôt un deuxième carnet. Voici un coussin pour fêter ça."],
    pas: (h, p) => [h_vues(p), 40], recompense: { pieces: 150, meuble: "coussins" } },
  { id: "insignes5", titre: "Cinq médailles", obj: "Gagner 5 médailles.",
    debut: ["Plus que quelques médailles pour atteindre la moitié du chemin. Je crois en toi !"],
    fin: ["Cinq médailles ! Tout le monde au village parle de toi."],
    pas: (h, p) => [h_insignes(p), 5], recompense: { pieces: 200, paniers: 6 } },
  { id: "capt30", titre: "Une vraie famille", obj: "Capturer 30 créatures.",
    debut: ["Une grande famille de créatures, ça demande beaucoup de câlins. Peux-tu en capturer 30 ?"],
    fin: ["Quelle tribu ! Elles ont l'air toutes très heureuses avec toi."],
    pas: (h, p) => [h_capt(p), 30], recompense: { pieces: 250, meuble: "carnetgeant" } },
  { id: "insignes7", titre: "Sept médailles", obj: "Gagner 7 médailles.",
    debut: ["Encore deux petits efforts, et il ne restera plus que la fin du voyage. Courage !"],
    fin: ["Sept médailles ! Plus que deux."],
    pas: (h, p) => [h_insignes(p), 7], recompense: { pieces: 250, objets: { soinGrand: 4 } } },
  { id: "insignes9", titre: "Toutes les médailles", obj: "Gagner les 9 médailles.",
    debut: ["Il ne te manque que les deux dernières médailles. Ensuite, une surprise t'attend : le grand tournoi !"],
    fin: ["Les neuf médailles ! Tu peux maintenant entrer dans le grand tournoi. Il est ouvert à tous les dresseurs qui les ont toutes."],
    pas: (h, p) => [h_insignes(p), 9], recompense: { pieces: 300, paniers: 10 } },
  { id: "ligue", titre: "Le grand tournoi", obj: "Gagner les 4 combats du grand tournoi (bouton « Entrer dans le tournoi » du panneau Objectifs).",
    debut: ["Quatre combats de suite, contre quatre dresseurs très gentils mais très forts. Ton équipe sera soignée entre chaque combat. C'est parti ?"],
    fin: [],
    pas: (h, p) => [h.ligue.gagnee ? 4 : h.ligue.victoires, 4], recompense: {} },
  { id: "carnet", titre: "Le carnet complet", obj: "Capturer toutes les créatures (la plus belle des collections).",
    debut: [`Maintenant que tout est fini… il reste mon rêve de toujours : un carnet complet, avec toutes les créatures. Sans pression, ${CHERCHEUSE} a tout son temps !`],
    fin: ["Toutes les créatures ! Je n'ai plus de mots. Je n'ai jamais rencontré quelqu'un qui aime autant les créatures."],
    pas: (h, p) => [Math.min(h_nb(p.capturees), h_totalCreatures()), h_totalCreatures()], recompense: { pieces: 1000 } },
];

// ---------- le rival ----------
const PALIERS_RIVAL = [1, 3, 5, 7, 9];
const PAROLES_RIVAL = {
  1: ["Salut ! Moi aussi je viens de gagner une médaille. On se ressemble, toi et moi !", "Regarde, mon compagnon fait des bulles de joie. Euh, ou de la salive, je ne sais pas."],
  3: ["Trois médailles déjà ! Moi aussi, mais j'ai un peu triché : j'ai compté celle de ma maman.", "Allez, un petit combat amical pour voir si on a bien progressé ?"],
  5: ["Tu as vu ? Mon équipe a pris des muscles. Enfin, des muscles de créatures.", "J'ai appris plein de choses en voyageant. Par exemple : toujours emporter un goûter."],
  7: ["Sept médailles ! On se suit de près, tous les deux.", "Quand on sera au grand tournoi, promis, on se serrera la main avant de se battre."],
  9: ["Les neuf médailles… on a réussi, toi et moi !", "Un dernier combat amical avant le grand tournoi ? Le plus beau de tous."],
};

// ---------- les fenêtres ----------
(function h_style() {
  if (typeof document === "undefined") return;
  const s = document.createElement("style");
  s.textContent = `
  .h-fen{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.55);padding:16px;z-index:60;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a1f}
  .h-fen.bas{align-items:flex-end;background:rgba(10,20,10,.25)}
  .h-boite{background:rgba(255,255,255,.97);border-radius:16px;padding:20px;max-width:680px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .h-boite h2{margin:0 0 4px;font-size:24px}.h-boite h3{margin:14px 0 6px;font-size:17px}
  .h-sous{opacity:.7;font-size:14px;margin-bottom:10px}
  .h-btn{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:7px 14px;cursor:pointer;margin:2px}
  .h-btn:hover{background:#2f7a2b}.h-btn:disabled{background:#b9c2b6;cursor:default}
  .h-btn.gris{background:#6d7a6b}.h-btn.or{background:#e2b23a;color:#3a2c00}
  .h-ligne{display:flex;align-items:center;gap:10px;background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:6px 0}
  .h-ligne.sel{outline:3px solid #e2b23a}.h-ligne .t{flex:1;font-size:15px}
  .h-msg{background:#fff6d8;border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px}
  .h-barre{height:12px;background:#dfe6da;border-radius:8px;overflow:hidden;margin:6px 0}.h-barre>div{height:100%;background:#3f8f3a}
  .h-pied{margin-top:12px;text-align:right}
  .h-bulle{position:relative;background:#fff;border-radius:18px;padding:14px 18px 12px;max-width:640px;width:100%;box-shadow:0 8px 30px rgba(0,0,0,.35);border:3px solid #3f8f3a;cursor:pointer}
  .h-bulle .nom{display:inline-block;background:#2f7a2b;color:#fff;border-radius:10px;padding:2px 12px;font-weight:700;margin-bottom:6px}
  .h-bulle .texte{font-size:18px;line-height:1.4;min-height:50px}
  .h-bulle .suite{text-align:right;margin-top:6px}
  .h-bulle .suite span{display:inline-block;background:#2f7a2b;color:#fff;font-size:15px;font-weight:700;padding:6px 16px;border-radius:12px}
  .h-bulle .suite small{opacity:.85;margin-left:8px}
  .h-ins{display:inline-block;padding:3px 10px;border-radius:12px;margin:2px;font-size:13px;font-weight:600;background:#e9ece6;color:#789}
  .h-ins.ok{background:#e2b23a;color:#3a2c00}
  .h-salle{display:block;margin:8px auto;border:4px solid #8d6a45;border-radius:8px;max-width:100%;touch-action:none;cursor:pointer;background:#e6c99a}
  .h-fete{background:linear-gradient(#bfe6ff,#fff3c4);border-radius:14px;padding:14px;text-align:center;overflow:hidden;position:relative}
  .h-fete .fan{font-size:22px;letter-spacing:6px}
  .h-gen{height:150px;overflow:hidden;position:relative;background:#22302a;color:#fff;border-radius:12px;margin-top:10px}
  .h-gen>div{position:absolute;left:0;right:0;text-align:center;animation:h-defile 18s linear infinite;line-height:1.7}
  @keyframes h-defile{from{top:150px}to{top:-260px}}
  .h-conf{position:absolute;top:-10px;width:8px;height:8px;border-radius:2px;animation:h-tombe 4s linear infinite}
  @keyframes h-tombe{to{transform:translateY(260px) rotate(360deg)}}`;
  document.head.appendChild(s);
})();

let H = null;              // fenêtre ouverte : {el}
let h_avant = "pre";       // état de jeu avant la première fenêtre
const h_file = [];         // scènes en attente (fonctions)
let h_pompeTimer = null;
let h_cleClavier = null;   // gestion du clavier de la fenêtre ouverte (dialogue)

function histoireOuverte() { return !!H; }
function h_ouvrirEl(el, bas) {
  if (typeof document === "undefined") return;
  if (H) { H.el.remove(); } else { h_avant = h_etat(); }
  const fen = document.createElement("div"); fen.className = "h-fen" + (bas ? " bas" : "");
  fen.appendChild(el); document.body.appendChild(fen);
  H = { el: fen };
  h_setEtat("histoire");
}
function h_fermer(suite) {
  try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
  if (H) { H.el.remove(); H = null; h_cleClavier = null; h_setEtat(h_avant === "village" && !document.querySelector(".v-fen") ? "pre" : h_avant); }
  if (typeof suite === "function") { try { suite(); } catch (e) { console.error(e); } }
  if (!H) h_pomper();
}
function h_pomper() {
  if (H || !h_file.length || h_pompeTimer) return;
  h_pompeTimer = setTimeout(() => {
    h_pompeTimer = null;
    if (!h_file.length) return;
    // une bulle ne s'ouvre jamais pendant un combat ou une autre fenêtre : on attend que le joueur soit libre
    // Codeur 449 : pendant le tutoriel (tutoriel.js), la bulle d'accueil de Prune attend l'étape « parler à Prune »
    let tutoRetient = false; try { tutoRetient = !!(window.TUTO && TUTO.retient()); } catch (e) { /* rien */ }
    if (H || h_etat() !== "pre" || tutoRetient) { h_pomper(); return; }
    const f = h_file.shift();
    try { f(); } catch (e) { console.error(e); }
    if (!H) h_pomper();
  }, 350);
}
function h_enfiler(f) { h_file.push(f); h_pomper(); }
if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => {
    if (!H) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation();
      // une fenêtre de village restée ouverte derrière la bulle (grand défi gagné) se ferme avec elle : un seul Échap
      try { const fv = document.querySelector(".v-fen .v-pied button"); if (fv) fv.click(); } catch (err) { /* rien */ }
      if (h_cleClavier) h_cleClavier("Escape"); else h_fermer();
      // Échap passe aussi les dialogues en attente (un seul appui suffit) ; une scène à choix reste ouverte
      for (let n = 0; n < 12 && !H && h_file.length; n++) {
        clearTimeout(h_pompeTimer); h_pompeTimer = null;
        const f = h_file.shift();
        try { f(); } catch (err) { console.error(err); }
        if (H && h_cleClavier) h_cleClavier("Escape"); else break;
      }
    }
    else if ((e.key === " " || e.key === "Enter") && h_cleClavier) { e.preventDefault(); e.stopPropagation(); h_cleClavier(e.key); }
  }, true);
}
function h_btn(texte, f, classe, off) {
  const b = document.createElement("button"); b.className = "h-btn " + (classe || ""); b.textContent = texte; b.disabled = !!off;
  b.addEventListener("click", f); return b;
}
function h_boite(titre, sous) {
  const b = document.createElement("div"); b.className = "h-boite";
  b.innerHTML = `<h2>${h_html(titre)}</h2>${sous ? `<div class="h-sous">${h_html(sous)}</div>` : ""}`;
  return b;
}
function h_pied(...boutons) {
  const d = document.createElement("div"); d.className = "h-pied";
  for (const b of boutons) d.appendChild(b);
  return d;
}

// ---------- dialogue ----------
function dialogue(personnage, lignes, surFin) {
  if (typeof document === "undefined") { if (surFin) surFin(); return; }
  const liste = (Array.isArray(lignes) ? lignes : [lignes]).map(l => typeof l === "string" ? { p: personnage, t: l } : { p: l.p || personnage, t: l.t });
  if (!liste.length) { if (surFin) surFin(); return; }
  let i = 0;
  const bulle = document.createElement("div"); bulle.className = "h-bulle";
  let ecr = null;   // écriture lettre par lettre en cours
  function montrer() {
    const l = liste[i];
    bulle.innerHTML = `<span class="nom">${h_html(l.p || "")}</span><div class="texte"></div><div class="suite"><small>${i + 1}/${liste.length}</small><span>${i < liste.length - 1 ? "Continuer ▶" : "Fermer ✔"} (${typeof estTactile === "function" && estTactile() ? "touche l'écran" : "Espace ou clic"})</span></div>`;
    // Codeur 291 (Poki, 30 premières secondes) : un bouton « Passer » tant qu'il reste des lignes (Échap le fait déjà au clavier)
    if (i < liste.length - 1) {
      const pb = document.createElement("button"); pb.type = "button"; pb.className = "h-passer"; pb.textContent = "Passer";
      pb.style.cssText = "font:inherit;font-size:14px;background:none;border:none;color:#5a4a3a;text-decoration:underline;cursor:pointer;padding:12px 16px;min-height:44px;margin-right:6px";
      pb.addEventListener("click", ev => { ev.stopPropagation(); h_fermer(surFin); });
      bulle.querySelector(".suite").prepend(pb);
    }
    const zone = bulle.querySelector(".texte");
    if (typeof ecrireLettres === "function") ecr = ecrireLettres(zone, l.t); else { zone.textContent = l.t; ecr = null; }
    // lecture à voix haute (réglage « oui ») : on lit la ligne, et un bouton permet de la relire
    try {
      if (typeof VOIX !== "undefined" && VOIX.actif()) {
        VOIX.lire(l.t);
        const r = document.createElement("button"); r.type = "button"; r.className = "vx-btn vx-relire"; r.textContent = "🔊 Relire";
        r.addEventListener("click", (e) => { e.stopPropagation(); VOIX.lire(l.t, { force: true }); });
        bulle.querySelector(".suite").prepend(r);
      }
    } catch (e) { /* rien */ }
  }
  // un appui : affiche tout le texte d'un coup ; un deuxième appui : passe au suivant
  function suivant() {
    if (ecr && !ecr.fini()) { ecr.tout(); return; }
    try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
    i++; if (i >= liste.length) h_fermer(surFin); else montrer();
  }
  bulle.addEventListener("click", suivant);
  montrer();
  h_ouvrirEl(bulle, true);
  h_cleClavier = (k) => { if (k === "Escape") h_fermer(surFin); else suivant(); };
}

// ---------- données de partie ----------
function initHistoire() {
  const p = h_partie(); if (!p) return null;
  const h = p.histoire && typeof p.histoire === "object" ? p.histoire : (p.histoire = {});
  if (typeof h.etape !== "number") h.etape = 0;
  if (!Array.isArray(h.zones)) h.zones = [];
  for (const k of ["captures", "evolutions", "combats"]) if (typeof h[k] !== "number") h[k] = 0;
  if (!h.rival || typeof h.rival !== "object") h.rival = {};
  if (!Array.isArray(h.rival.vus)) h.rival.vus = [];
  if (!Array.isArray(h.rival.attente)) h.rival.attente = [];
  if (!h.ligue || typeof h.ligue !== "object") h.ligue = {};
  if (typeof h.ligue.victoires !== "number") h.ligue.victoires = 0;
  h.ligue.gagnee = !!h.ligue.gagnee;
  h.fin = !!h.fin; h.intro = !!h.intro;
  if (!h.depart && p.equipe && p.equipe[0]) h.depart = p.equipe[0].nom;
  const m = p.maison && typeof p.maison === "object" ? p.maison : (p.maison = {});
  if (!Array.isArray(m.possedes)) {
    m.possedes = MEUBLES.filter(x => x.source === "depart").map(x => x.id);
    m.places = [{ id: "lit", x: 0, y: 0, r: 0 }, { id: "table", x: 4, y: 3, r: 0 }, { id: "chaise", x: 3, y: 3, r: 0 }];
  }
  if (!Array.isArray(m.places)) m.places = [];
  return h;
}

// ---------- récompenses ----------
function ajouterMeuble(id, silencieux) {
  const p = h_partie(); if (!p || !MEUBLE[id]) return false;
  initHistoire();
  if (p.maison.possedes.includes(id)) return false;
  p.maison.possedes.push(id);
  if (!silencieux) h_sauver();
  return true;
}
const NOMS_OBJETS = { soinPetit: ["petit soin", "petits soins"], soinGrand: ["grand soin", "grands soins"], fruit: ["fruit", "fruits"], panierBon: ["bon panier", "bons paniers"], panierTresBon: ["très bon panier", "très bons paniers"] };
// parts = {pieces, paniers, objets{}, meubles[]} -> liste de textes
function h_formater(parts) {
  const out = [];
  // Codeur 375 : chaque morceau passe par tr() (langue.js) pour que la liste « 50 pièces, 3 paniers… » soit traduite en anglais ; en français rien ne change
  if (parts.pieces) out.push(tr("{n#} pièces", { n: parts.pieces }));
  if (parts.paniers) out.push(tr(`${parts.paniers} ${parts.paniers > 1 ? "paniers" : "panier"}`));
  for (const k in parts.objets) out.push(tr(`${parts.objets[k]} ${NOMS_OBJETS[k] ? NOMS_OBJETS[k][parts.objets[k] > 1 ? 1 : 0] : k}`));
  for (const m of parts.meubles) out.push(tr("un meuble ({x})", { x: m }));
  return out;
}
function h_ajouterParts(a, b) {
  a.pieces += b.pieces; a.paniers += b.paniers;
  for (const k in b.objets) a.objets[k] = (a.objets[k] || 0) + b.objets[k];
  a.meubles.push(...b.meubles);
}
function h_partsVides() { return { pieces: 0, paniers: 0, objets: {}, meubles: [] }; }
function h_recompenser(r) {
  const p = h_partie(); const parts = h_partsVides();
  if (r) {
    if (r.pieces) { p.pieces = (p.pieces || 0) + r.pieces; parts.pieces = r.pieces; }
    if (r.paniers) { p.paniers = (p.paniers || 0) + r.paniers; parts.paniers = r.paniers; }
    if (r.objets) {
      if (!p.objets) p.objets = {};
      for (const k in r.objets) { p.objets[k] = (p.objets[k] || 0) + r.objets[k]; parts.objets[k] = r.objets[k]; }
    }
    if (r.meuble && MEUBLE[r.meuble] && ajouterMeuble(r.meuble, true)) parts.meubles.push(MEUBLE[r.meuble].nom);
  }
  const out = h_formater(parts); out.parts = parts;
  return out;
}

// ---------- avancer dans l'histoire ----------
function h_quete(h) { return QUETES[h.etape] || null; }
// Les quêtes réussies attendent ici que la bulle s'ouvre : si on en réussit d'autres entre-temps, tout est regroupé
// dans UNE seule bulle (la plus récente), au lieu de plusieurs bulles en retard sur le jeu.
const h_acc = { prefixe: [], faites: [], parts: h_partsVides(), enfilee: false };
function h_construireBulle() {
  const h = initHistoire(); if (!h) return null;
  const dit = (t) => ({ p: CHERCHEUSE, t });
  let lignes = h_acc.prefixe.slice();
  const f = h_acc.faites, n = f.length;
  if (n) {
    const der = f[n - 1];
    if (n >= 2) {
      const titres = f.map(q => "« " + q.titre + " »");
      const liste = titres.slice(0, -1).join(", ") + " et " + titres[titres.length - 1];
      lignes.push(dit(n > 3 ? `Waouh, tu vas vite ! Tu viens de réussir ${n} quêtes d'un coup.` : `Waouh, tu vas vite ! Tu viens de réussir plusieurs quêtes : ${liste}.`));
    }
    lignes = lignes.concat(der.fin.map(dit));
    const r = h_formater(h_acc.parts);
    if (r.length) lignes.push({ p: "Récompense", t: n >= 2 ? `Pour ces ${n} quêtes, tu reçois : ${r.join(", ")}.` : `Pour « ${der.titre} », tu reçois : ${r.join(", ")}.` });
    const suivante = h_quete(h);
    if (suivante) lignes = lignes.concat(suivante.debut.map(dit));
  }
  h_acc.prefixe = []; h_acc.faites = []; h_acc.parts = h_partsVides(); h_acc.enfilee = false;
  return lignes;
}
function h_verifier(prefixe) {
  const p = h_partie(); if (!p) return;
  // Codeur 420 : les quêtes et le rival du monde 1 (Prune, Noa) ne se déclenchent jamais dans un monde 2 ou 3 (le palier se lit sur les médailles du monde actif)
  try { if (window.MONDES && MONDES.actif() !== 1) return; } catch (e) { /* monde 1 : comme avant */ }
  const h = initHistoire();
  let garde = 0, fait = false;
  if (prefixe && prefixe.length) h_acc.prefixe = h_acc.prefixe.concat(prefixe);
  while (garde++ < 30) {
    const q = h_quete(h); if (!q) break;
    const [a, t] = q.pas(h, p);
    if (a < t) break;
    fait = true;
    const r = h_recompenser(q.recompense);
    h_ajouterParts(h_acc.parts, r.parts);
    h_acc.faites.push(q);
    h.etape++;
  }
  // le rival après les médailles 1, 3, 5, 7, 9
  const nbI = h_insignes(p);
  const nouveaux = PALIERS_RIVAL.filter(n => nbI >= n && !h.rival.vus.includes(n));
  for (const n of nouveaux) { h.rival.vus.push(n); h.rival.attente.push(n); }
  if (fait || nouveaux.length) h_sauver();
  if ((h_acc.prefixe.length || h_acc.faites.length) && !h_acc.enfilee) {
    h_acc.enfilee = true;
    h_enfiler(() => { const l = h_construireBulle(); if (l && l.length) dialogue(CHERCHEUSE, l, null); });
  }
  if (nouveaux.length) h_enfiler(() => h_sceneRival(nouveaux[nouveaux.length - 1]));
}

function majHistoire(evenement, donnees) {
  const p = h_partie(); if (!p) return;
  const h = initHistoire();
  const nom = donnees && typeof donnees === "object" ? donnees.nom : donnees;
  let prefixe = null;
  switch (evenement) {
    case "depart": if (nom) h.depart = nom; break;
    case "capture": h.captures++; break;
    case "evolution": h.evolutions++; break;
    case "combatGagne": h.combats++; break;
    case "zone": if (nom && !h.zones.includes(nom)) h.zones.push(nom); break;
    case "meuble": if (nom) ajouterMeuble(nom); break;
    default: break;
  }
  if (!h.intro && h.etape === 0) {
    h.intro = true;
    // Codeur 291 (Poki, 30 premières secondes) : l'accueil de Prune tient en UNE ligne (avant : trois, dont « choisis ton premier compagnon » alors qu'il est déjà choisi)
    prefixe = [{ p: CHERCHEUSE, t: `Bonjour ! Je m'appelle ${CHERCHEUSE}, je suis chercheuse ici, au village du pré. Mon carnet est encore tout vide : tu veux bien m'aider à le remplir ?` }];
  }
  h_verifier(prefixe);
}

// ---------- le rival ----------
function h_equipeSecours(niv) {
  const petites = h_creatures().filter(c => c.stade === 1 && !c.rare2 && (typeof petiteCourante !== "function" || petiteCourante(c))).slice(0, 3).map(c => c.nom);
  return (petites.length ? petites : ["Ondrel"]).map(n => nouvelleCreature(n, Math.max(2, niv - 1)));
}
function h_equipeRival(palier, p) {
  try { if (typeof equipeRival === "function") { const e = equipeRival(palier, p.histoire.depart); if (e && e.length) return e; } } catch (e) { /* secours */ }
  return h_equipeSecours(4 + palier * 5);
}
function h_combat(dresseur, surFin) {
  h_fermer();
  if (typeof lancerCombatDresseur !== "function") {
    const b = h_boite("Combat", "Combat bientôt disponible.");
    b.appendChild(h_pied(h_btn("Fermer", () => h_fermer())));
    h_ouvrirEl(b); return;
  }
  let fait = false;
  lancerCombatDresseur(dresseur, (gagne) => { if (fait) return; fait = true; surFin(!!gagne); });
}
function h_sceneRival(palier) {
  if (!h_partie()) return;
  const nom = h_nomRival();
  const lignes = (PAROLES_RIVAL[palier] || ["Salut ! On fait un combat amical ?"]).map(t => ({ p: nom, t }));
  dialogue(nom, lignes, () => h_proposerRival(palier));
}
function h_proposerRival(palier) {
  const nom = h_nomRival();
  if (typeof enBalade === "function" && enBalade()) {   // balade tranquille : pas de combat, un mot gentil
    const bb = h_boite(nom, "Balade tranquille");
    bb.insertAdjacentHTML("beforeend", `<div class="h-msg">« Aujourd'hui, pas de combat : on se promène ! On se battra en amis plus tard, si tu veux. »</div>`);
    bb.appendChild(h_pied(h_btn("D'accord !", () => h_fermer(), "or")));
    h_ouvrirEl(bb); return;
  }
  const b = h_boite(nom, `Combat amical (médaille ${palier})`);
  b.insertAdjacentHTML("beforeend", `<div class="h-msg">« On fait un combat amical ? Juré, personne ne se fâche ! »</div>`);
  b.appendChild(h_pied(
    h_btn("On y va !", () => h_combatRival(palier), "or"),
    h_btn("Plus tard", () => h_fermer(() => dialogue(nom, ["D'accord, je serai au village. Viens quand tu veux !"], null)), "gris")));
  h_ouvrirEl(b);
}
function h_combatRival(palier) {
  const p = h_partie(), h = initHistoire(), nom = h_nomRival();
  let phrases = { avant: "On fait un combat amical ?", gagne: "Oh, bien joué !", perdu: "Bon combat !" };
  try { if (typeof RIVAL !== "undefined" && RIVAL.phrases) phrases = RIVAL.phrases; } catch (e) { /* défaut */ }
  const d = { nom, phrase: phrases.avant, equipe: h_equipeRival(palier, p), recompense: 40 + palier * 30, insigne: null };
  h_combat(d, (gagne) => {
    if (gagne) {
      h.rival.attente = h.rival.attente.filter(n => n !== palier);
      p.pieces = (p.pieces || 0) + d.recompense;
      h_sauver();
      dialogue(nom, [phrases.gagne, `Tiens, tu as bien mérité ces ${d.recompense} pièces. On se revoit bientôt !`], null);
    } else {
      dialogue(nom, ["Bien joué quand même, on recommence quand tu veux ?", "Ce n'est rien ! Soigne tes amis et reviens quand tu veux, je ne bouge pas."], null);
    }
  });
}

// ---------- le grand tournoi ----------
const LIGUE = [
  { nom: "Mélisse la jardinière", phrase: "Mes fleurs et moi, on t'attendait !", els: ["Plante", "Terre", "Eau", "Plante"] },
  { nom: "Capitaine Galet", phrase: "Un bon combat, c'est comme une bonne soupe : ça réchauffe.", els: ["Pierre", "Métal", "Feu", "Pierre"] },
  { nom: "Brume la rêveuse", phrase: "Le vent m'a dit que tu viendrais. Il est très bavard.", els: ["Air", "Électrique", "Glace", "Air"] },
  { nom: null, phrase: "Le dernier combat du tournoi, entre amis !", els: [] },  // le rival
];
function h_equipeLigue(i, p) {
  const moy = p.equipe && p.equipe.length ? p.equipe.reduce((s, c) => s + c.niv, 0) / p.equipe.length : 30;
  const niv = h_borne(Math.round(moy) - 3 + i * 2, 20, 70);
  const L = LIGUE[i], equipe = [];
  for (let k = 0; k < L.els.length; k++) {
    const pool = h_creatures().filter(c => c.element === L.els[k] && c.rang !== "majestueux" && c.rang !== "supergiga" && c.stade <= 2);   // Codeur 247 : comme avant, la grande forme à 2 stades (ni majestueux, ni 3e ou 4e stade)
    if (!pool.length) continue;
    const maxS = Math.max(...pool.map(c => c.stade));
    const fortes = pool.filter(c => c.stade === maxS);
    equipe.push(nouvelleCreature(fortes[(i * 3 + k) % fortes.length].nom, niv - (k === L.els.length - 1 ? 0 : 1)));
  }
  return equipe.length ? equipe : h_equipeSecours(niv);
}
function h_soignerEquipe() {
  const p = h_partie(); if (!p || !p.equipe) return;
  for (const c of p.equipe) { try { c.pv = stats(c).pv; } catch (e) { /* rien */ } }
  h_sauver();
}
function ouvrirLigue() {
  const p = h_partie(); if (!p) return;
  const h = initHistoire();
  const b = h_boite("Le grand tournoi", "Quatre combats de suite, ton équipe est soignée entre chaque.");
  const boutons = [];
  if (typeof enBalade === "function" && enBalade()) {
    b.insertAdjacentHTML("beforeend", `<div class="h-msg">Le grand tournoi se repose pendant la balade tranquille. Il t'attendra en mode Aventure.</div>`);
  } else if (h_insignes(p) < 9) {
    b.insertAdjacentHTML("beforeend", `<div class="h-msg">Il te faut les 9 médailles pour entrer (tu en as ${h_insignes(p)}). Continue, tu y es presque !</div>`);
  } else if (h.ligue.gagnee) {
    b.insertAdjacentHTML("beforeend", `<div class="h-msg">Tu as déjà gagné le grand tournoi. Bravo, tu es la grande gagnante ou le grand gagnant !</div>`);
  } else {
    const v = h.ligue.victoires;
    LIGUE.forEach((L, i) => {
      const l = document.createElement("div"); l.className = "h-ligne" + (i === v ? " sel" : "");
      l.innerHTML = `<div class="t">${i + 1}. <b>${h_html(L.nom || h_nomRival())}</b> ${i < v ? "(battu)" : i === v ? "(prochain combat)" : ""}</div>`;
      b.appendChild(l);
    });
    boutons.push(h_btn(v === 0 ? "Entrer dans le tournoi" : "Combat suivant", () => h_combatLigue(), "or"));
  }
  boutons.push(h_btn("Fermer", () => h_fermer(), "gris"));
  b.appendChild(h_pied(...boutons));
  h_ouvrirEl(b);
}
function h_combatLigue() {
  const p = h_partie(), h = initHistoire();
  const i = h.ligue.victoires, L = LIGUE[i];
  if (!L) return;
  const nom = L.nom || h_nomRival();
  const d = { nom, phrase: L.phrase, equipe: L.nom ? h_equipeLigue(i, p) : h_equipeRival(9, p), recompense: 150 + i * 50, insigne: null };
  h_soignerEquipe();
  dialogue(nom, [L.phrase], () => h_combat(d, (gagne) => {
    h_soignerEquipe();
    if (!gagne) {
      dialogue(nom, ["Quel beau combat ! Ton équipe a été soignée. Reviens quand tu veux, le tournoi t'attend."], null);
      return;
    }
    h.ligue.victoires = i + 1;
    p.pieces = (p.pieces || 0) + d.recompense;
    h_sauver();
    if (h.ligue.victoires >= LIGUE.length) h_finale();
    else dialogue(nom, ["Bravo ! Tu as gagné. Ton équipe est toute soignée, passe au combat suivant."], () => ouvrirLigue());
  }));
}

// ---------- la fin heureuse ----------
function h_finale() {
  const p = h_partie(), h = initHistoire(), rival = h_nomRival();
  h.ligue.gagnee = true; h.fin = true;
  p.pieces = (p.pieces || 0) + 500;
  ajouterMeuble("trophee", true);
  h_sauver();
  dialogue(CHERCHEUSE, [
    { p: rival, t: "Tu as gagné le grand tournoi ! Ça me fait tellement plaisir que j'ai envie de crier… AAAAH ! Voilà, c'est fait." },
    { p: CHERCHEUSE, t: "J'ai tout vu depuis mon canapé, avec un biscuit. J'ai pleuré un petit peu. Bon, beaucoup." },
    { p: CHERCHEUSE, t: "Viens vite : tout le village t'attend sur la place pour une grande fête !" },
  ], h_fete);
}
function h_fete() {
  const rival = h_nomRival();
  const b = h_boite("La fête au village", "Guirlandes, gâteaux et un orchestre de grenouilles");
  const f = document.createElement("div"); f.className = "h-fete";
  const couleurs = ["#e2b23a", "#e07a7a", "#5aa6d9", "#6fbf6a", "#b58ad9"];
  let confettis = "";
  for (let i = 0; i < 26; i++) confettis += `<span class="h-conf" style="left:${(i * 37) % 100}%;background:${couleurs[i % 5]};animation-delay:${(i % 9) * 0.45}s"></span>`;
  f.innerHTML = `${confettis}<div class="fan">&#9733; &#9733; &#9733;</div>
    <p>Tout le village est là : ${CHERCHEUSE} apporte un énorme gâteau, ${h_html(rival)} danse avec son compagnon, et ton équipe mange (trop) de fruits.</p>
    <p><b>Tu es la grande gagnante, le grand gagnant du tournoi !</b></p>
    <p>Tu reçois 500 pièces et la coupe du tournoi pour ta maison.</p>`;
  b.appendChild(f);
  const gen = document.createElement("div"); gen.className = "h-gen";
  gen.innerHTML = `<div><b>MERCI D'AVOIR JOUÉ !</b><br>Une histoire de créatures, d'amitié et de gâteaux<br><br>Avec tous les habitants du village<br>${h_html(CHERCHEUSE)}, ${h_html(rival)}, Mélisse, Galet, Brume<br>et toutes les créatures du monde<br><br>Et toi, qui as tout fait<br><br><b>Merci, et à très bientôt !</b></div>`;
  b.appendChild(gen);
  b.appendChild(h_pied(h_btn("Continuer l'aventure", () => h_fermer(() => { h_verifier(null); if (typeof ouvrirGenerique === "function" && !h_partie().generiqueVu) setTimeout(() => ouvrirGenerique(true), 100); }), "or")));
  h_ouvrirEl(b);
}

// ---------- panneau Objectifs ----------
const ELEMENTS_INSIGNES = ["Plante", "Eau", "Pierre", "Terre", "Glace", "Feu", "Métal", "Électrique", "Air"];
const LIEUX_INSIGNES = { Plante: "au village du pré, là où tout commence", Eau: "au village du port, entre la plage et l'étang", Pierre: "au village des carrières, au pied de la montagne",
  Terre: "au village des dunes, près des champs", Glace: "au village des sapins, à l'entrée de la neige", Feu: "au village des forges (la forge du feu)",
  "Métal": "au village des forges (la forge du métal)", "Électrique": "au village des hauteurs, vers les plateaux des orages", Air: "au village des hauteurs, vers les falaises du vent" };
// l'objectif réel du moment, calculé depuis l'état de la partie (jamais en retard sur la chaîne des quêtes de Prune)
function h_objectifReel(p, h) {
  try { if (window.HISTOIRE_MONDES && window.HISTOIRE_MONDES.actif()) return window.HISTOIRE_MONDES.objectif(); } catch (e) { /* monde 1 : comme avant */ }   // Codeur 391 : monde à profil (histoire-mondes.js)
  try { const go = typeof gardiensObjectif === "function" ? gardiensObjectif() : null; if (go) return { titre: go.titre, texte: go.texte }; } catch (e) { /* rien */ }   // suite ouverte (tournoi gagné, ou Balade)
  const n = h_insignes(p);
  if (n < 9) {
    const el = ELEMENTS_INSIGNES.find(e => !(p.insignes || []).includes(e)) || "Plante";
    return { titre: `Gagner la médaille ${el} (${n} / 9)`, texte: `Va ${LIEUX_INSIGNES[el]} et relève le grand défi du village.` };
  }
  if (!h.ligue.gagnee) return { titre: "Entrer dans le grand tournoi", texte: "Tu as les 9 médailles ! Appuie sur « Entrer dans le tournoi » ci-dessous : quatre combats de suite t'attendent." };
  try { const go = typeof gardiensObjectif === "function" ? gardiensObjectif() : null; if (go) return { titre: go.titre, texte: go.texte }; } catch (e) { /* rien */ }
  const total = h_totalCreatures(), vues = Math.min(h_nb(p.capturees), total);
  let rares = null;
  try { if (typeof r_rares2 === "function" && p.stats) rares = r_rares2(p); } catch (e) { rares = null; }
  if (vues < total) return { titre: "Compléter le carnet", texte: `Tu as capturé ${vues} créatures sur ${total}.` + (rares !== null && rares < 8 ? ` Cherche aussi les créatures rares : ${rares} sur 8 trouvées.` : " Continue d'explorer !") };
  if (rares !== null && rares < 8) return { titre: "Trouver les créatures rares", texte: `Tu en as trouvé ${rares} sur 8. Elles se cachent dans des endroits secrets.` };
  return { titre: "Profiter du monde", texte: "Tu as tout accompli ! Visite ta maison, prends des photos et joue comme tu veux." };
}
window.histoireObjectif = function () { const p = h_partie(); return p ? h_objectifReel(p, initHistoire()) : null; };   // Codeur 341 : « Quoi faire ? » affiche l'objectif d'histoire
function ouvrirObjectifs() {
  const p = h_partie(); if (!p) return;
  try { if (window.HISTOIRE_MONDES && window.HISTOIRE_MONDES.actif()) return window.HISTOIRE_MONDES.ouvrirObjectifs(); } catch (e) { console.error(e); }   // Codeur 391 : monde à profil (médailles du monde, Tournoi du monde)
  const h = initHistoire();
  const q = h_quete(h);
  const b = h_boite("Objectifs", `Ton aventure avec ${CHERCHEUSE}`);
  const o = h_objectifReel(p, h);
  b.insertAdjacentHTML("beforeend", `<h3>Ton prochain objectif</h3><div class="h-msg"><b>${h_html(o.titre)}</b><br>${h_html(o.texte)}</div>`);
  if (q) {
    const [a, t] = q.pas(h, p);
    const pc = Math.round(100 * h_borne(a / t, 0, 1));
    b.insertAdjacentHTML("beforeend", `<h3>Quête de ${CHERCHEUSE} : ${h_html(q.titre)}</h3><div class="h-msg">${h_html(q.obj)}</div>
      <div>${Math.min(a, t)} / ${t}</div><div class="h-barre"><div style="width:${pc}%"></div></div>`);
    const rec = q.recompense || {}, bits = [];
    if (rec.pieces) bits.push(tr("{n#} pièces", { n: rec.pieces }));   // Codeur 375 : tr() (langue.js)
    if (rec.paniers) bits.push(tr(rec.paniers + " paniers"));
    if (rec.objets) bits.push(tr("des soins"));
    if (rec.meuble) bits.push(tr("un meuble ({x})", { x: MEUBLE[rec.meuble].nom }));
    if (bits.length) b.insertAdjacentHTML("beforeend", `<div class="h-sous">Récompense : ${bits.join(", ")}</div>`);
  } else {
    b.insertAdjacentHTML("beforeend", `<div class="h-msg">Toutes les quêtes sont finies. Tu peux jouer comme tu veux !</div>`);
  }
  try { if (typeof gardiensPanneau === "function") gardiensPanneau(b); } catch (e) { /* rien */ }
  b.insertAdjacentHTML("beforeend", `<div class="h-sous">Quêtes terminées : ${Math.min(h.etape, QUETES.length)} / ${QUETES.length}</div>`);
  b.insertAdjacentHTML("beforeend", `<h3>Médailles (${h_insignes(p)} / 9)</h3>` + ELEMENTS_INSIGNES.map(e => `<span class="h-ins ${(p.insignes || []).includes(e) ? "ok" : ""}">${e}</span>`).join(""));
  const boutons = [];
  for (const n of h.rival.attente) boutons.push(h_btn(`Retrouver ${h_nomRival()} (médaille ${n})`, () => h_fermer(() => h_sceneRival(n)), "or"));
  if (h_insignes(p) >= 9 && !h.ligue.gagnee) boutons.push(h_btn("Entrer dans le tournoi", () => ouvrirLigue(), "or"));
  boutons.push(h_btn("Ma maison", () => ouvrirMaison()), h_btn("Fermer", () => h_fermer(), "gris"));
  b.appendChild(h_pied(...boutons));
  h_cleClavier = null;
  h_ouvrirEl(b);
}

// ---------- la maison ----------
function h_dim(pl) { const m = MEUBLE[pl.id]; return pl.r ? { w: m.h, h: m.w } : { w: m.w, h: m.h }; }
function h_chevauche(a, b) {
  const da = h_dim(a), db = h_dim(b);
  return a.x < b.x + db.w && b.x < a.x + da.w && a.y < b.y + db.h && b.y < a.y + da.h;
}
function ouvrirMaison() {
  const p = h_partie(); if (!p) return;
  initHistoire();
  const m = p.maison;
  let sel = null, msg = "";
  const b = h_boite("Ma maison", "Choisis un meuble puis touche la pièce pour le poser. Touche un meuble posé pour le déplacer.");
  const cv = document.createElement("canvas"); cv.className = "h-salle";
  cv.width = SALLE.cols * SALLE.cote; cv.height = SALLE.lignes * SALLE.cote;
  const zoneMsg = document.createElement("div"); zoneMsg.className = "h-msg";
  const liste = document.createElement("div"), boutique = document.createElement("div");
  const actions = document.createElement("div"); actions.className = "h-pied";
  b.appendChild(cv); b.appendChild(zoneMsg); b.appendChild(actions);
  b.insertAdjacentHTML("beforeend", "<h3>Mes meubles</h3>"); b.appendChild(liste);
  b.insertAdjacentHTML("beforeend", "<h3>Boutique de meubles</h3>"); b.appendChild(boutique);
  b.appendChild(h_pied(h_btn("Fermer", () => h_fermer(), "gris")));

  const place = (id) => m.places.find(x => x.id === id);
  function dessiner() {
    const g = cv.getContext("2d"), c = SALLE.cote;
    g.fillStyle = "#e6c99a"; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = "rgba(120,80,40,.25)"; g.lineWidth = 1;
    for (let x = 0; x <= SALLE.cols; x++) { g.beginPath(); g.moveTo(x * c, 0); g.lineTo(x * c, cv.height); g.stroke(); }
    for (let y = 0; y <= SALLE.lignes; y++) { g.beginPath(); g.moveTo(0, y * c); g.lineTo(cv.width, y * c); g.stroke(); }
    g.fillStyle = "#7a5a3a"; g.fillRect(3 * c, cv.height - 6, 2 * c, 6);
    g.fillStyle = "#5a3f25"; g.font = "11px sans-serif"; g.textAlign = "center"; g.fillText(tr("porte"), 4 * c, cv.height - 9);
    for (const pl of m.places) {
      const M = MEUBLE[pl.id]; if (!M) continue;
      const d = h_dim(pl), x = pl.x * c + 3, y = pl.y * c + 3, w = d.w * c - 6, hh = d.h * c - 6;
      g.fillStyle = M.couleur; g.strokeStyle = sel === pl.id ? "#e2a010" : "rgba(0,0,0,.4)"; g.lineWidth = sel === pl.id ? 4 : 2;
      g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, hh, 8); else g.rect(x, y, w, hh); g.fill(); g.stroke();
      g.fillStyle = "#1f2a1f"; g.font = "12px sans-serif"; g.textAlign = "center";
      const mots = tr(M.nom).split(" "); mots.forEach((t, k) => g.fillText(t, x + w / 2, y + hh / 2 + 4 + (k - (mots.length - 1) / 2) * 13));
    }
  }
  function actualiserListe() {
    liste.innerHTML = "";
    for (const id of m.possedes) {
      const M = MEUBLE[id]; if (!M) continue;
      const pose = !!place(id);
      const l = document.createElement("div"); l.className = "h-ligne" + (sel === id ? " sel" : "");
      l.innerHTML = `<div class="t"><b>${h_html(M.nom)}</b> <span style="opacity:.6">(${pose ? "posé" : "rangé"}, ${M.w}x${M.h})</span></div>`;
      l.appendChild(h_btn(sel === id ? "Choisi" : "Choisir", () => { sel = id; msg = pose ? "Touche la pièce pour le déplacer." : "Touche la pièce pour le poser."; tout(); voirPlan(); }, sel === id ? "or" : ""));
      liste.appendChild(l);
    }
    boutique.innerHTML = "";
    const aVendre = MEUBLES.filter(x => x.source === "boutique" && !m.possedes.includes(x.id));
    if (!aVendre.length) boutique.innerHTML = `<div class="h-sous">Tu as acheté tous les meubles de la boutique !</div>`;
    for (const M of aVendre) {
      const l = document.createElement("div"); l.className = "h-ligne";
      l.innerHTML = `<div class="t"><b>${h_html(M.nom)}</b> <span style="opacity:.6">(${M.w}x${M.h})</span></div>`;
      l.appendChild(h_btn(`${M.prix} pièces`, () => {
        if ((p.pieces || 0) < M.prix) { msg = "Pas assez de pièces pour le moment."; tout(); return; }
        p.pieces -= M.prix; m.possedes.push(M.id); sel = M.id; h_sauver();
        msg = `Tu as acheté : ${M.nom} ! Touche la pièce pour le poser.`; tout(); voirPlan();
      }, "or", (p.pieces || 0) < M.prix));
      boutique.appendChild(l);
    }
  }
  function actualiserActions() {
    actions.innerHTML = `<span style="float:left;font-weight:700">Pièces : ${p.pieces || 0}</span>`;
    const pl = sel && place(sel);
    if (pl) {
      actions.appendChild(h_btn("Tourner", () => {
        const essai = { id: pl.id, x: pl.x, y: pl.y, r: pl.r ? 0 : 1 }, d = h_dim(essai);
        if (essai.x + d.w > SALLE.cols || essai.y + d.h > SALLE.lignes || m.places.some(o => o !== pl && h_chevauche(essai, o))) { msg = "Pas la place pour le tourner ici."; tout(); return; }
        pl.r = essai.r; h_sauver(); msg = ""; tout();
      }));
      actions.appendChild(h_btn("Ranger", () => { m.places = m.places.filter(x => x !== pl); h_sauver(); msg = "Rangé dans le placard."; tout(); }, "gris"));
    }
  }
  function voirPlan() { try { cv.scrollIntoView({ block: "nearest" }); } catch (e) { /* rien */ } }
  function tout() { zoneMsg.textContent = msg || (sel ? `Meuble choisi : ${MEUBLE[sel].nom}` : "Choisis un meuble dans la liste."); dessiner(); actualiserListe(); actualiserActions(); }
  cv.addEventListener("click", (e) => {
    const r = cv.getBoundingClientRect();
    const cx = Math.floor((e.clientX - r.left) / r.width * SALLE.cols), cy = Math.floor((e.clientY - r.top) / r.height * SALLE.lignes);
    const dessus = m.places.find(pl => { const d = h_dim(pl); return cx >= pl.x && cx < pl.x + d.w && cy >= pl.y && cy < pl.y + d.h; });
    if (dessus && dessus.id !== sel) { sel = dessus.id; msg = "Touche un endroit libre pour le déplacer."; tout(); return; }
    if (!sel) { msg = "Choisis d'abord un meuble."; tout(); return; }
    const pl = place(sel);
    const essai = { id: sel, x: cx, y: cy, r: pl ? pl.r : 0 }, d = h_dim(essai);
    essai.x = h_borne(essai.x, 0, SALLE.cols - d.w); essai.y = h_borne(essai.y, 0, SALLE.lignes - d.h);
    if (m.places.some(o => o.id !== sel && h_chevauche(essai, o))) { msg = "Il y a déjà un meuble là, essaie à côté."; tout(); return; }
    if (pl) { pl.x = essai.x; pl.y = essai.y; } else m.places.push(essai);
    h_sauver(); msg = `${MEUBLE[sel].nom} est bien placé !`; tout();
  });
  h_cleClavier = null;
  tout();
  h_ouvrirEl(b);
}

window.initHistoire = initHistoire;
window.majHistoire = majHistoire;
window.ouvrirObjectifs = ouvrirObjectifs;
window.ouvrirMaison = ouvrirMaison;
window.ouvrirLigue = ouvrirLigue;
window.h_finale = h_finale;   // pour les essais (forcer la victoire du tournoi)
window.dialogue = dialogue;
window.histoireFenetre = { boite: h_boite, pied: h_pied, btn: h_btn, ouvrirEl: h_ouvrirEl, fermer: h_fermer };   // pour gardiens.js (la fête finale)
window.ajouterMeuble = ajouterMeuble;
window.histoireOuverte = histoireOuverte;
})();
