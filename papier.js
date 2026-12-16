// papier.js : LE PAPIER RECYCLÉ À L'ATELIER (A-FAIRE, Codeur 162). 5e activité de la fenêtre de l'atelier (de jour, avec Charlie), après au moins une réparation.
// Six étapes : déchirer de vieux papiers, les tremper, Charlie mixe la pâte (l'adulte seulement : l'enfant regarde, il ne touche jamais l'appareil branché),
// étaler la pâte sur un tamis dans un bac, presser avec une éponge, faire sécher à plat. Petit jeu « remets les étapes dans l'ordre » (erreur expliquée, sans pénalité),
// puis courte animation 2D (SVG) des six étapes, puis trois fiches vraies (le papier vient surtout du bois ; recycler en coupe moins ; pas à l'infini).
// Récompense : une feuille « papier recyclé » = un fond de page « papier recyclé » dans le cahier de dessins (dessin.js lit papierFondCouleur()).
// Branché à atelier.js par window.atelierOutils (fenêtre, accueil, don de pièces) ; se sert de la fenêtre de l'atelier (voix, touches, « texte très grand » déjà gérés).
// DONNÉES : partie.papier = { v, feuille (jour de la 1re feuille, sinon -1), n (feuilles faites), vues: { bois, recycler, limite : 1 }, fond: "blanc" | "recycle" }. Tout est vérifié à la lecture.
"use strict";
(function () {
const PIECES_FEUILLE = 15, PIECES_FICHE = 3;
const FOND_PAPIER = "#e9e0c8";
const SECU = "Le mixeur est un appareil branché : c'est Charlie, l'adulte, qui le manie. Toi, tu regardes un peu à l'écart et tu ne touches ni l'appareil ni la prise. Si de l'eau coule sur la table ou par terre, on l'essuie tout de suite avec un chiffon.";
const ETAPES = [
  { t: "Déchirer de vieux papiers en petits morceaux", pq: "On commence par déchirer : des petits morceaux se mélangent beaucoup mieux à l'eau." },
  { t: "Faire tremper les morceaux dans l'eau", pq: "Le papier mouillé se ramollit, et il faut qu'il soit tout mou avant d'être mixé." },
  { t: "Charlie mixe la pâte avec l'appareil (toi, tu regardes)", pq: "Le mixeur est branché, alors c'est l'adulte qui le manie. Il mixe quand le papier est bien trempé : la pâte devient lisse." },
  { t: "Étaler la pâte sur un tamis posé dans un bac", pq: "On étale la pâte quand elle est prête. Le tamis laisse passer l'eau et garde les fibres du papier." },
  { t: "Presser avec une éponge pour sortir l'eau", pq: "On presse une fois la pâte étalée. L'éponge boit l'eau, et on essuie ce qui coule." },
  { t: "Faire sécher la feuille à plat", pq: "Le séchage vient en dernier, à plat, pour que la feuille reste bien lisse. Ça peut prendre une journée ou plus." },
];
const SCENES = [
  "On déchire de vieux papiers (un vieux cahier, du papier déjà utilisé des deux côtés) en petits morceaux.",
  "Les morceaux trempent dans l'eau. Ils se ramollissent et gonflent un peu.",
  "Charlie mixe les morceaux mouillés : le papier devient une pâte lisse. L'appareil est branché : toi, tu regardes un peu à l'écart.",
  "On étale la pâte sur un tamis posé dans un bac : l'eau passe à travers, les fibres restent dessus.",
  "On presse la pâte avec une éponge. Elle boit l'eau. Ce qui coule, on l'essuie avec un chiffon.",
  "On pose la feuille à plat pour la faire sécher. Quand elle est sèche, c'est une feuille de papier recyclé !",
];
const PAGES = [
  { id: "bois", t: "D'où vient le papier ?", s: "Le papier se fabrique surtout avec du bois. Dans le bois, il y a de petits fils très fins, les fibres. On les sépare, on les mélange à de l'eau, puis on les fait sécher en feuilles minces. Le bois vient des arbres, souvent d'arbres plantés pour cela dans des forêts qu'on entretient." },
  { id: "recycler", t: "Recycler le papier", s: "Recycler du papier, c'est remettre de vieux papiers en pâte pour en refaire du papier. Les fibres servent encore : on a donc besoin d'en couper un peu moins dans les arbres, et on jette moins de papier. Pour que ça marche, il faut trier : le papier propre et sec, dans le bon bac." },
  { id: "limite", t: "Pas à l'infini", s: "On peut recycler le même papier plusieurs fois, mais pas à l'infini. À chaque fois, les fibres deviennent un peu plus courtes et plus abîmées, et après quelques fois (on dit souvent entre cinq et sept, ça dépend du papier) elles ne tiennent plus bien ensemble. On ajoute alors des fibres neuves. Le plus simple : écrire des deux côtés, garder les feuilles qui servent encore, et recycler le reste." },
];
const PAGES_ID = PAGES.map(p => p.id);

function pa_num(v) { return typeof v === "number" && isFinite(v); }   // Codeur 161 : isFinite(null) est vrai (null devenait 0 = "feuille faite le jour 0")
function pa_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pa_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pa_ou() { return window.atelierOutils || null; }
function pa_donnees() {
  const p = pa_partie(); if (!p) return null;
  let d = p.papier;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.papier = {};
  d.v = 1;
  d.feuille = pa_num(d.feuille) ? Math.floor(d.feuille) : -1;
  d.n = pa_num(d.n) ? Math.max(0, Math.min(999, Math.floor(d.n))) : 0;
  if (d.feuille >= 0 && d.n < 1) d.n = 1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (PAGES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.fond = d.feuille >= 0 && d.fond === "recycle" ? "recycle" : "blanc";
  return d;
}
function papierDebloque(p) { try { const q = p || pa_partie(); return !!q && !!q.papier && pa_num(q.papier.feuille) && q.papier.feuille >= 0; } catch (e) { return false; } }
function papierFondCouleur() { try { const d = pa_partie().papier; return d && d.fond === "recycle" && pa_num(d.feuille) && d.feuille >= 0 ? FOND_PAPIER : "#ffffff"; } catch (e) { return "#ffffff"; } }
function papierFondChoisir(f) {
  const d = pa_donnees(); if (!d) return false;
  if (f === "recycle" && d.feuille < 0) return false;
  d.fond = f === "recycle" ? "recycle" : "blanc";
  pa_sauf(() => sauver());
  return true;
}
function papierLu(p) { try { const q = p || pa_partie(), d = q && q.papier; return { feuille: papierDebloque(q), n: d && pa_num(d.n) ? Math.max(0, Math.floor(d.n)) : 0, fiches: d && d.vues && typeof d.vues === "object" ? PAGES_ID.filter(k => d.vues[k]).length : 0 }; } catch (e) { return { feuille: false, n: 0, fiches: 0 }; } }
function pa_dispo() { const o = pa_ou(); return !!o && o.reparations() >= 1; }

// ---------- l'animation : 6 petites scènes SVG ----------
function pa_css() {
  if (document.getElementById("pa_css")) return;
  const s = document.createElement("style"); s.id = "pa_css";
  s.textContent =
    ".pa_sc{display:block;width:100%;max-height:34vh;aspect-ratio:5/3;background:#eaf3f6;border-radius:12px;border:3px solid #b0702a;box-sizing:border-box}" +
    "@keyframes pa_tombe{0%{transform:translateY(-14px);opacity:0}25%{opacity:1}100%{transform:translateY(40px);opacity:1}}" +
    "@keyframes pa_flotte{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}" +
    "@keyframes pa_tourne{to{transform:rotate(360deg)}}" +
    "@keyframes pa_presse{0%,100%{transform:translateY(-16px)}50%{transform:translateY(2px)}}" +
    "@keyframes pa_goutte{0%{transform:translateY(0);opacity:1}100%{transform:translateY(22px);opacity:0}}" +
    "@keyframes pa_vent{0%{transform:translateX(-8px);opacity:0}50%{opacity:1}100%{transform:translateX(10px);opacity:0}}" +
    "@keyframes pa_etale{from{transform:scaleX(.2)}to{transform:scaleX(1)}}" +
    ".pa_a1{animation:pa_tombe 1.8s ease-in infinite}.pa_a2{animation:pa_tombe 1.8s ease-in .6s infinite}.pa_a3{animation:pa_tombe 1.8s ease-in 1.2s infinite}" +
    ".pa_fl{animation:pa_flotte 2.2s ease-in-out infinite}.pa_fl2{animation:pa_flotte 2.2s ease-in-out .7s infinite}" +
    ".pa_tr{transform-box:fill-box;transform-origin:center;animation:pa_tourne 1.1s linear infinite}" +
    ".pa_pr{animation:pa_presse 2.2s ease-in-out infinite}.pa_go{animation:pa_goutte 1.4s ease-in infinite}.pa_go2{animation:pa_goutte 1.4s ease-in .7s infinite}" +
    ".pa_ve{animation:pa_vent 2.4s ease-in-out infinite}.pa_ve2{animation:pa_vent 2.4s ease-in-out 1.1s infinite}" +
    ".pa_et{transform-box:fill-box;transform-origin:left center;animation:pa_etale 2s ease-out infinite alternate}" +
    "@media (prefers-reduced-motion:reduce){.pa_sc *{animation:none !important}}";
  document.head.appendChild(s);
}
function pa_scene(k) {
  const papier = "#fbfaf2", eau = "#7fb8e0", pate = "#c9b896", bois = "#b68a50";
  let g = "";
  if (k === 0) {   // déchirer : une feuille et des morceaux qui tombent
    g += "<rect x='20' y='84' width='160' height='20' rx='4' fill='" + bois + "'/><rect x='50' y='58' width='56' height='36' fill='" + papier + "' stroke='#9a9a8a'/><path d='M58 68h38M58 76h30' stroke='#aab' stroke-width='2'/>" +
      "<path d='M106 58l6 8-5 6 7 8-8 8' fill='none' stroke='#9a9a8a' stroke-width='2'/>" +
      "<g class='pa_a1'><rect x='118' y='42' width='9' height='7' fill='" + papier + "' stroke='#9a9a8a'/></g><g class='pa_a2'><rect x='136' y='38' width='8' height='8' fill='" + papier + "' stroke='#9a9a8a' transform='rotate(20 140 42)'/></g><g class='pa_a3'><rect x='152' y='42' width='9' height='6' fill='" + papier + "' stroke='#9a9a8a'/></g>";
  } else if (k === 1) {   // tremper
    g += "<path d='M40 56h120l-12 46H52z' fill='#f4efe4' stroke='#8a7a60' stroke-width='3'/><path d='M46 66h108l-9 32H55z' fill='" + eau + "'/>" +
      "<g class='pa_fl'><rect x='66' y='62' width='12' height='8' fill='" + papier + "' stroke='#9a9a8a'/></g><g class='pa_fl2'><rect x='96' y='64' width='11' height='8' fill='" + papier + "' stroke='#9a9a8a'/></g><g class='pa_fl'><rect x='122' y='62' width='12' height='8' fill='" + papier + "' stroke='#9a9a8a'/></g>";
  } else if (k === 2) {   // Charlie mixe (adulte), l'enfant regarde à l'écart
    g += "<rect x='10' y='96' width='180' height='10' rx='3' fill='" + bois + "'/><rect x='84' y='88' width='42' height='10' rx='3' fill='#5a6672'/><path d='M88 88l-6-46h46l-6 46z' fill='#d8eaf2' stroke='#6a7a86' stroke-width='3'/>" +
      "<path d='M92 86l-4-26h34l-4 26z' fill='" + pate + "'/><g class='pa_tr'><path d='M96 74h26M100 68h18' stroke='#8a7a58' stroke-width='3' stroke-linecap='round'/></g><rect x='82' y='34' width='46' height='8' rx='3' fill='#5a6672'/>" +
      "<path d='M126 94h18q10 0 10 10' fill='none' stroke='#333' stroke-width='2'/><rect x='150' y='98' width='10' height='10' fill='#333'/>" +
      "<circle cx='40' cy='54' r='9' fill='#e0a878'/><rect x='30' y='63' width='20' height='30' rx='6' fill='#d0803a'/><text x='40' y='108' font-size='8' text-anchor='middle' fill='#3a2410'>Charlie</text>" +
      "<circle cx='168' cy='56' r='7' fill='#f0c8a0'/><rect x='160' y='63' width='16' height='22' rx='5' fill='#3a8a5a'/><text x='168' y='28' font-size='8' text-anchor='middle' fill='#3a2410'>Toi : tu regardes</text>";
  } else if (k === 3) {   // étaler sur le tamis dans un bac
    g += "<path d='M24 62h152l-12 42H36z' fill='#e8e4da' stroke='#8a8a80' stroke-width='3'/><path d='M34 78h132l-8 22H42z' fill='" + eau + "'/>" +
      "<rect x='44' y='60' width='112' height='8' fill='none' stroke='#8a6a30' stroke-width='3'/><path d='M44 64h112' stroke='#8a6a30' stroke-width='1' stroke-dasharray='3 3'/><rect class='pa_et' x='50' y='55' width='100' height='8' rx='3' fill='" + pate + "'/>";
  } else if (k === 4) {   // presser avec une éponge
    g += "<path d='M24 70h152l-12 36H36z' fill='#e8e4da' stroke='#8a8a80' stroke-width='3'/><path d='M34 90h132l-6 12H40z' fill='" + eau + "'/><rect x='44' y='66' width='112' height='6' fill='none' stroke='#8a6a30' stroke-width='3'/><rect x='54' y='61' width='92' height='5' rx='2' fill='" + pate + "'/>" +
      "<g class='pa_pr'><rect x='72' y='34' width='56' height='22' rx='6' fill='#e8c850' stroke='#a08a20' stroke-width='2'/><circle cx='86' cy='42' r='2' fill='#a08a20'/><circle cx='104' cy='47' r='2' fill='#a08a20'/><circle cx='118' cy='41' r='2' fill='#a08a20'/></g>" +
      "<ellipse class='pa_go' cx='62' cy='74' rx='2.5' ry='3.5' fill='" + eau + "'/><ellipse class='pa_go2' cx='138' cy='74' rx='2.5' ry='3.5' fill='" + eau + "'/><rect x='170' y='96' width='20' height='12' rx='3' fill='#c8d8e8' stroke='#8a9aaa'/><text x='180' y='94' font-size='7' text-anchor='middle' fill='#3a2410'>chiffon</text>";
  } else {   // sécher à plat
    g += "<circle cx='170' cy='26' r='12' fill='#f4d04a'/><rect x='24' y='86' width='152' height='14' rx='4' fill='#d8c8a8'/><rect x='50' y='78' width='100' height='8' rx='2' fill='" + papier + "' stroke='#9a9a8a'/>" +
      "<path class='pa_ve' d='M30 56h30' stroke='#9ab' stroke-width='3' stroke-linecap='round'/><path class='pa_ve2' d='M44 68h34' stroke='#9ab' stroke-width='3' stroke-linecap='round'/><path class='pa_ve' d='M140 60h30' stroke='#9ab' stroke-width='3' stroke-linecap='round'/>";
  }
  return "<svg class='pa_sc' viewBox='0 0 200 120' role='img' aria-label='" + esc(SCENES[k]) + "' xmlns='http://www.w3.org/2000/svg'>" + g + "</svg>";
}

// ---------- fenêtres ----------
function pa_accueil(message) {
  const o = pa_ou(), d = pa_donnees(); if (!o || !d) return;
  pa_css();
  const dispo = pa_dispo();
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECU) + "</div>";
  h += "<p class='ate_p'>Charlie : « Avec de vieux papiers, on peut fabriquer une nouvelle feuille ! Il y a six étapes. Tu vas d'abord les remettre dans l'ordre, puis tu verras comment ça se passe. »</p>";
  h += "<p class='ate_p'>" + (d.feuille >= 0 ? "Tu as déjà une feuille de papier recyclé : dans le cahier de dessins, tu peux choisir « Fond : papier recyclé ». Feuilles faites : <b>" + d.n + "</b>." : dispo ? "À la fin, tu gagnes une feuille de papier recyclé pour ton cahier de dessins." : "Fais d'abord une réparation avec Charlie, et reviens !") + " Fiches du papier : <b>" + PAGES_ID.filter(k => d.vues[k]).length + " sur " + PAGES.length + "</b>.</p>";
  const b = [{ t: d.feuille >= 0 ? "Refaire le jeu des étapes" : "Fabriquer du papier recyclé", cl: "ate_v", off: !dispo, f: () => pa_jeu(true) }];
  if (d.feuille >= 0) b.push({ t: "Revoir l'animation", f: () => pa_anim(0, false) });
  b.push({ t: "Les fiches du papier", f: () => pa_fiche(0) });
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  o.fenetre("Le papier recyclé", h, b, (message || "") + " Le papier recyclé. " + SECU + " Charlie : Avec de vieux papiers, on peut fabriquer une nouvelle feuille ! Il y a six étapes.", { "1": () => (dispo ? pa_jeu(true) : null) });
}
let ST = null;
function pa_melange(n, graine) { const a = []; for (let k = 0; k < n; k++) a.push(k); for (let k = n - 1; k > 0; k--) { const j = (graine * 7 + k * 5 + 3) % (k + 1); const t = a[k]; a[k] = a[j]; a[j] = t; } if (a.every((v, k) => v === k)) a.reverse(); return a; }
function pa_jeu(debut) {
  const o = pa_ou(); if (!o || !pa_donnees()) return;
  if (debut || !ST) ST = { pris: [], ordre: pa_melange(ETAPES.length, o.jour() + 2 + (pa_donnees().n || 0)), retour: "", ok: false };
  const restes = ST.ordre.filter(k => ST.pris.indexOf(k) < 0);
  let h = "<p class='ate_p'><b>📄 Le papier recyclé</b> : remets les étapes dans l'ordre. Choisis ce qu'on fait <b>en " + (ST.pris.length === 0 ? "premier" : (ST.pris.length + 1) + "<sup>e</sup>") + "</b>.</p>";
  if (ST.pris.length) h += "<ol class='ate_ol' aria-label='Étapes déjà faites'>" + ST.pris.map(k => "<li>" + esc(ETAPES[k].t) + "</li>").join("") + "</ol>";
  if (ST.retour) h += "<p class='ate_dom " + (ST.ok ? "ate_oui" : "ate_no") + "' role='status'>" + esc(ST.retour) + "</p>";
  const b = restes.map((k, n) => ({ t: (n + 1) + ". " + ETAPES[k].t, cl: "ate_v", dans: true, f: () => pa_choisir(k) }));
  b.push({ t: "Retour", cl: "ate_g", f: () => { ST = null; pa_accueil(); } });
  const tf = {}; restes.forEach((k, n) => { tf[String(n + 1)] = () => pa_choisir(k); });
  o.fenetre("Le papier recyclé : les étapes", h, b, "Remets les étapes dans l'ordre. " + restes.map((k, n) => (n + 1) + ". " + ETAPES[k].t).join(". ") + ". " + (ST.retour || ""), tf);
}
function pa_choisir(k) {
  if (!ST) return;
  const attendu = ST.pris.length;
  if (k === attendu) {
    ST.pris.push(k);
    if (ST.pris.length === ETAPES.length) { ST = null; return pa_fin(); }
    ST.ok = true; ST.retour = "Oui ! " + ETAPES[k].pq;
    pa_sauf(() => sonEffet("soin"));
  } else { ST.ok = false; ST.retour = "Pas encore, ce n'est pas grave ! " + ETAPES[attendu].pq + " Essaie une autre étape."; }
  pa_jeu(false);
}
function pa_fin() {
  const o = pa_ou(), d = pa_donnees(); if (!o || !d) return;
  const premiere = d.feuille < 0;
  d.n = Math.min(999, d.n + 1);
  let rec = "";
  if (premiere) {
    d.feuille = o.jour(); d.fond = "blanc"; o.donner(PIECES_FEUILLE); rec = " (+" + PIECES_FEUILLE + " pièces)";
    pa_sauf(() => ajouterAuJournal("J'ai fabriqué une feuille de papier recyclé à l'atelier avec Charlie."));
  }
  pa_sauf(() => sauver());
  pa_sauf(() => sonEffet("soin"));
  pa_anim(0, true, premiere ? "Bravo, les six étapes sont dans le bon ordre !" + rec + " Regarde comment ça se passe." : "Bravo, tout est dans le bon ordre ! Regarde encore comment ça se passe.");
}
function pa_anim(i, fin, msg) {
  const o = pa_ou(); if (!o) return;
  pa_css();
  i = Math.max(0, Math.min(ETAPES.length - 1, Math.floor(i) || 0));
  const dernier = i === ETAPES.length - 1;
  let h = "";
  if (msg) h += "<p class='ate_p ate_ok' role='status'>" + esc(msg) + "</p>";
  h += "<div class='ate_pt' aria-hidden='true'>" + ETAPES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += pa_scene(i) + "<p class='ate_p'><b>" + (i + 1) + " sur " + ETAPES.length + " : " + esc(ETAPES[i].t) + ".</b><br>" + esc(SCENES[i]) + "</p>";
  if (i === 2) h += "<div class='ate_dom ate_no'>" + esc(SECU) + "</div>";
  if (dernier && fin) h += "<p class='ate_p ate_ok' role='status'>Tu as une feuille de papier recyclé ! Dans le cahier de dessins, choisis « Fond : papier recyclé ».</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "ate_g", f: () => pa_anim(i - 1, fin) });
  b.push(dernier ? { t: "Lire les fiches", cl: "ate_v", f: () => pa_fiche(0) } : { t: "Suivant", cl: "ate_v", f: () => pa_anim(i + 1, fin) });
  if (dernier) b.push({ t: "Retour au papier", f: () => pa_accueil() });
  o.fenetre("Le papier recyclé : " + (i + 1) + " sur " + ETAPES.length, h, b, (msg || "") + " " + (i + 1) + " sur " + ETAPES.length + ". " + ETAPES[i].t + ". " + SCENES[i] + (dernier && fin ? " Tu as une feuille de papier recyclé ! Dans le cahier de dessins, choisis le fond papier recyclé." : ""), { "1": () => (dernier ? pa_fiche(0) : pa_anim(i + 1, fin)) });
}
function pa_fiche(i) {
  const o = pa_ou(), d = pa_donnees(); if (!o || !d) return;
  i = Math.max(0, Math.min(PAGES.length - 1, Math.floor(i) || 0));
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  let rec = "";
  if (!d.vues[P.id]) { d.vues[P.id] = 1; o.donner(PIECES_FICHE); pa_sauf(() => sauver()); rec = "Nouvelle fiche ! (+" + PIECES_FICHE + " pièces)"; }
  let h = "<div class='ate_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='ate_dom'><b>" + esc(P.t) + "</b><p class='ate_p'>" + esc(P.s) + "</p></div>";
  if (rec) h += "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "ate_g", f: () => pa_fiche(i - 1) });
  b.push(dernier ? { t: "Terminé", cl: "ate_v", f: () => pa_accueil() } : { t: "Suivant", cl: "ate_v", f: () => pa_fiche(i + 1) });
  o.fenetre("Le papier : " + (i + 1) + " sur " + PAGES.length, h, b, "Charlie. " + P.t + ". " + P.s + " " + rec, { "1": () => (dernier ? pa_accueil() : pa_fiche(i + 1)) });
}
function papierOuvrir() { pa_accueil(); }

function papierEssais() {
  return { donnees: pa_donnees, accueil: pa_accueil, jeu: pa_jeu, choisir: pa_choisir, anim: pa_anim, fiche: pa_fiche, etat: () => ST, ETAPES, PAGES, fond: papierFondCouleur, choisirFond: papierFondChoisir, debloque: papierDebloque, lu: papierLu };
}
window.papierOuvrir = papierOuvrir; window.papierDebloque = papierDebloque; window.papierFondCouleur = papierFondCouleur; window.papierFondChoisir = papierFondChoisir; window.papierLu = papierLu; window.papierEssais = papierEssais;
})();
