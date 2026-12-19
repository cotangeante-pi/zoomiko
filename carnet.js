// Le carnet des 577 créatures (188 d'origine dont les 8 rares à deux éléments, visibles dans les deux filtres, puis les 3e stades et les nouvelles familles) : vues, capturées, et la fiche de chacune (voir fiches.js).
// Globales : ouvrirCarnet(), noterVue(nom), noterCapturee(nom). Besoin de : CREATURES, ATTAQUES, FICHES, partie, sauver, pastille, COULEUR, etat.
"use strict";

let k_fenetre = null, k_etatAvant = null, k_filtre = "Tous", k_ouverte = null, k_onglet = "creatures", k_dernier = {}, k_extra = [], k_memoLue = false, k_zoneF = null;   // Codeur 316 : k_zoneF = zone choisie pour la liste des créatures (null = pas encore choisie : la zone actuelle), "*" = toutes
const k_ELEMENTS = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace"];

function k_liste(cle) {
  if (!partie) return {};
  if (Array.isArray(partie[cle])) { // ancienne forme : tableau de noms
    const o = {}; partie[cle].forEach(n => o[n] = true); partie[cle] = o;
  }
  if (!partie[cle] || typeof partie[cle] !== "object") partie[cle] = {};
  return partie[cle];
}
function noterVue(nom) {
  if (!partie || !nom) return;
  const v = k_liste("vues"); k_liste("capturees");
  if (v[nom]) return;
  v[nom] = true; sauver();
  if (typeof collectionPlusTard === "function") collectionPlusTard();   // Codeur 332
}
function noterCapturee(nom) {
  if (!partie || !nom) return;
  const v = k_liste("vues"), c = k_liste("capturees");
  if (v[nom] && c[nom]) return;
  v[nom] = true; c[nom] = true; sauver();
  if (typeof collectionPlusTard === "function") collectionPlusTard();   // Codeur 332
}
// Codeur 394 : le carnet est PAR MONDE. Monde 1 : les 577 créatures d'origine (aucune créature du monde 2). Monde 2 (ou 3) : les créatures de ce monde
// (champ monde) + les anciennes qui vivent dans ses zones (table des sauvages du profil). Un enfant voit ainsi « sa » liste, avec son total.
function k_creatures() {
  let m = 1; try { m = (typeof MONDES !== "undefined" && MONDES.actif && MONDES.actif()) || 1; } catch (e) { m = 1; }
  if (m === 1) return CREATURES.filter(c => !c.monde);
  const noms = new Set();
  try { (typeof habitatsCarnet === "function" ? habitatsCarnet() : []).forEach(z => z.noms.forEach(n => noms.add(n))); } catch (e) { /* rien */ }
  return CREATURES.filter(c => c.monde === m || noms.has(c.nom));
}
function k_etat(nom) { return k_liste("capturees")[nom] ? 2 : k_liste("vues")[nom] ? 1 : 0; }

// Codeur 262 : le rang (insigne) et la fiche des nouvelles familles (fiches-familles.js) ; les 90 premières familles gardent fiches.js
const k_RANGS = { faible: ["faible", "#7a8a74"], normale: ["normale", "#3f7f8f"], forte: ["forte", "#a0522d"], majestueux: ["Majestueux", "#b8860b"], supergiga: ["Colossal", "#7a2f8f"] };
function k_insigneRang(c) {
  const r = k_RANGS[c.rang]; if (!r) return "";
  return `<span class="k_rang" title="Rang : ${r[0]}" style="display:inline-block;margin-left:6px;padding:1px 9px;border-radius:999px;background:${r[1]};color:#fff;font-size:13px;font-weight:700;vertical-align:middle">${r[0]}</span>`;
}
function k_ficheTexte(c) {
  try {
    const ff = typeof FICHES_FAMILLES !== "undefined" ? FICHES_FAMILLES[formeDeBase(c.nom)] : null;
    if (ff) return ff;
  } catch (e) { /* retombe sur fiches.js */ }
  if (c.stade >= 2) {
    const f = FICHES[formeDeBase(c.nom)];
    return f ? { habitat: f.habitat, mange: f.mange, anecdote: f.grande && f.grande.anecdote } : {};
  }
  return FICHES[c.nom] || {};
}

// ---- Onglets : 7 familles (Codeur 157). Les modules posent toujours k_onglet = "id" puis k_dessinerListe() : la famille s'ouvre toute seule.
const k_TABS = {   // id : [nom affiché, fonction qui donne le HTML (null = géré ici)]
  creatures: ["Créatures", null], habitats: ["Habitats", null], herbier: ["Herbier", "herbierHtml"], traces: ["Pistes", "tracesHtml"], orientation: ["Orientation", "orientationHtml"],
  calendrier: ["Calendrier", "calendrierHtml"], refuge: ["Refuge", "refugeHtml"], approche: ["Approche", "approcheHtml"], nuages: ["Nuages", "nuagesHtml"], etoiles: ["Étoiles", "etoilesHtml"],
  pepiniere: ["Pépinière", "pepiniereHtml"], potager: ["Potager", "potagerHtml"], compost: ["Compost et tri", "compostHtml"], ferme: ["Ferme", "fermeHtml"], abeilles: ["Pollinisateurs", "abeillesHtml"],
  meteo: ["Météo", "meteoHtml"], energie: ["Énergie", "energieHtml"], atelier: ["Atelier", "atelierHtml"], biblio: ["Lectures", "biblioHtml"], comptage: ["Comptage", "comptageHtml"],
  cadran: ["Cadran", "cadranHtml"], arbre: ["Chêne", "arbreHtml"], sol: ["Sol", "solHtml"], mare: ["Mare", "mareHtml"], empreintes: ["Empreintes", "empreintesHtml"], cerfvolant: ["Cerf-volant", "cerfvolantHtml"], pluvio: ["Pluviomètre", "pluvioHtml"], graines: ["Graines", "grainesHtml"], ricochets: ["Ricochets", "ricochetsHtml"], arcenciel: ["Arc-en-ciel", "arcEnCielHtml"], ombres: ["Ombres", "ombresHtml"], noeuds: ["Nœuds", "noeudsHtml"], sablier: ["Sablier", "sablierHtml"], nocturne: ["Nuit", "nocturneHtml"],
  fetes: ["Fêtes", "fetesHtml"], maree: ["Bord de mer", "mareeHtml"], cycle: ["Métamorphoses", "cycleHtml"], dessin: ["Dessiner", "dessinHtml"]
};
const k_FAMILLES = [
  { id: "creatures", ico: "🐾", nom: "Créatures", ids: ["creatures", "habitats", "cycle", "approche", "traces"] },
  { id: "animaux", ico: "🐝", nom: "Animaux et petites bêtes", ids: ["ferme", "refuge", "abeilles", "sol", "empreintes"] },
  { id: "plantes", ico: "🌳", nom: "Plantes et arbres", ids: ["herbier", "arbre", "pepiniere", "graines", "potager", "compost"] },
  { id: "ciel", ico: "☁️", nom: "Ciel, météo et nuit", ids: ["meteo", "nuages", "calendrier", "cadran", "nocturne", "etoiles", "ombres", "arcenciel"] },
  { id: "eau", ico: "🌊", nom: "Eau et bord de mer", ids: ["mare", "maree"] },
  { id: "village", ico: "🏡", nom: "Village et activités", ids: ["atelier", "cerfvolant", "pluvio", "noeuds", "sablier", "ricochets", "energie", "orientation", "comptage", "fetes"] },
  { id: "creations", ico: "✏️", nom: "Dessiner et lire", ids: ["dessin", "biblio"] }
];
const k_AUTRES = { id: "autres", ico: "📦", nom: "Autres", ids: [] };

// Un module qui ajoute un onglet inconnu : carnetAjouterOnglet("id", "Nom", () => "<html>", "plantes" (famille facultative : sinon « Autres »)).
function carnetAjouterOnglet(id, nom, html, famille) {
  if (!id || typeof html !== "function") return;
  k_extra = k_extra.filter(x => x.id !== id);
  k_extra.push({ id, nom: String(nom || id), html, famille: famille || "autres" });
}
function k_fonc(id) {
  const ex = k_extra.find(x => x.id === id); if (ex) return ex.html;
  const t = k_TABS[id]; if (!t || !t[1]) return null;
  try { const f = new Function("return typeof " + t[1] + ' === "function" ? ' + t[1] + " : null")(); return f || null; } catch (e) { return null; }
}
function k_dispo(id) { return id === "creatures" || id === "habitats" || !!k_fonc(id); }
function k_nomOnglet(id) { const ex = k_extra.find(x => x.id === id); return ex ? ex.nom : (k_TABS[id] ? k_TABS[id][0] : id); }
function k_html(id) {   // null = la liste des créatures
  if (id === "creatures") return null;
  if (id === "habitats") return k_habitatsHtml();
  const f = k_fonc(id); if (!f) return null;
  try { return f(); } catch (e) { console.error(e); return ""; }
}
function k_familles() {   // familles qui ont au moins un onglet, avec leurs onglets disponibles
  const out = k_FAMILLES.map(f => ({ id: f.id, ico: f.ico, nom: f.nom, ids: f.ids.filter(k_dispo) }));
  const aut = { id: k_AUTRES.id, ico: k_AUTRES.ico, nom: k_AUTRES.nom, ids: [] };
  k_extra.forEach(x => {
    const f = out.find(o => o.id === x.famille) || aut;
    if (!f.ids.includes(x.id)) f.ids.push(x.id);
  });
  if (aut.ids.length) out.push(aut);
  return out.filter(f => f.ids.length);
}
function k_familleDe(id) {
  const l = k_familles(); return l.find(f => f.ids.includes(id)) || l[0];
}
function k_memoire() {   // souvenir du dernier onglet ouvert (facultatif : le stockage peut manquer)
  if (k_memoLue) return; k_memoLue = true;
  try { const v = localStorage.getItem("nj_carnet_onglet"); if (v && k_dispo(v)) k_onglet = v; } catch (e) { /* rien */ }
}
function k_rangees() {
  if (!k_dispo(k_onglet)) k_onglet = "creatures";
  const fams = k_familles(), fam = k_familleDe(k_onglet);
  k_dernier[fam.id] = k_onglet;
  try { localStorage.setItem("nj_carnet_onglet", k_onglet); } catch (e) { /* rien */ }
  const f = fams.map(x => `<button class="k_fa ${x.id === fam.id ? "on" : ""}" data-fam="${x.id}" aria-pressed="${x.id === fam.id}" title="${x.nom}"><span class="k_fi" aria-hidden="true">${x.ico}</span><span class="k_fn">${x.nom}</span></button>`).join("");
  const o = fam.ids.map(id => `<button class="k_o ${id === k_onglet ? "on" : ""}" data-onglet="${id}" aria-pressed="${id === k_onglet}">${k_nomOnglet(id)}</button>`).join("");
  return `<div class="k_fams" role="group" aria-label="Familles du carnet">${f}</div><div class="k_onglets" role="group" aria-label="Pages : ${fam.nom}">${o}</div>`;
}
function k_choisirFamille(id) {
  const fam = k_familles().find(f => f.id === id); if (!fam) return;
  const d = k_dernier[id];
  k_onglet = d && fam.ids.includes(d) ? d : fam.ids[0];
}

function k_css() {
  if (document.getElementById("k_style")) return;
  const s = document.createElement("style"); s.id = "k_style";
  s.textContent = `
  #k_fond { position: fixed; inset: 0; background: rgba(15,25,15,.6); z-index: 50; display: flex; align-items: center; justify-content: center; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #1f2a1f; }
  #k_boite { background: rgba(255,255,255,.97); border-radius: 18px; width: min(900px, 100%); max-height: 100%; display: flex; flex-direction: column; box-shadow: 0 8px 30px rgba(0,0,0,.35); overflow: hidden; }
  #k_haut { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #e3e8e0; flex-wrap: wrap; }
  #k_haut h2 { margin: 0; font-size: 20px; }
  #k_compte { font-size: 14px; color: #3f6a3c; font-weight: 600; flex: 1; }
  .k_btn { border: 0; border-radius: 10px; padding: 8px 14px; font: inherit; font-weight: 600; background:#2f7a2b;color:#fff; cursor: pointer; }
  .k_btn:hover, .k_btn:focus { background: #256321; outline: none; }
  #k_filtres { display: flex; gap: 6px; padding: 8px 16px; flex-wrap: wrap; border-bottom: 1px solid #e3e8e0; }
  .k_f { border: 2px solid transparent; border-radius: 10px; padding: 3px 4px; background: none; cursor: pointer; font: inherit; font-size: 12px; }
  .k_f.on { border-color: #3f8f3a; }
  .k_onglets { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 16px 0; }
  .k_o { border: 2px solid #cfd8c8; border-radius: 10px; padding: 6px 14px; background: #fff; font: inherit; font-weight: 600; color: #1f2a1f; cursor: pointer; }
  .k_o.on { background: #2f7a2b; border-color: #2f7a2b; color: #fff; }
  .k_fams { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 16px 0; }
  .k_fa { flex: 1 1 108px; max-width: 160px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 2px; border: 2px solid #cfd8c8; border-radius: 12px; padding: 4px 6px; background: #fff; font: inherit; font-size: 12px; font-weight: 700; line-height: 1.15; color: #1f2a1f; cursor: pointer; text-align: center; min-height: 44px; }
  .k_fa .k_fi { font-size: 24px; line-height: 1.1; }
  .k_fa:hover, .k_fa:focus, .k_o:hover, .k_o:focus { outline: 3px solid #e0a400; outline-offset: 1px; }
  .k_fa.on { background: #2f7a2b; border-color: #1d5a1a; color: #fff; box-shadow: inset 0 -4px 0 #bfe3b8; }
  .k_o { font-size: 14px; }
  @media (max-width: 600px), (max-height: 700px) {
    #k_haut { padding: 6px 12px; gap: 8px; } #k_haut h2 { font-size: 17px; } #k_compte { font-size: 12px; }
    .k_fams { padding: 6px 10px 0; gap: 4px; } .k_fa { flex-basis: 72px; font-size: 11px; padding: 2px 3px; } .k_fa .k_fi { font-size: 20px; }
    .k_onglets { padding: 6px 10px 0; gap: 4px; } .k_o { padding: 4px 10px; font-size: 13px; }
    #k_corps { padding: 8px 10px 12px; } #k_filtres { padding: 6px 10px; }
  }
  /* Codeur 159 : texte très grand sur téléphone, les 7 familles en 4 rangées (320 px) repoussaient le contenu sous l'écran (le canvas du cahier de dessins dépassait de 120 px) : une seule rangée qui défile de côté */
  @media (max-width: 600px), (max-height: 760px) { html[class*=ts-] .k_fams { flex-wrap: nowrap; overflow-x: auto; flex-shrink: 0; scrollbar-width: thin;
      /* Codeur 240 : la rangée défile de côté : un fondu sur le bord où il y a de la suite (--mg à gauche, --md à droite, posés par k_fondu) */
      -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,var(--mg,1)) 0, #000 30px, #000 calc(100% - 30px), rgba(0,0,0,var(--md,1)) 100%); mask-image: linear-gradient(90deg, rgba(0,0,0,var(--mg,1)) 0, #000 30px, #000 calc(100% - 30px), rgba(0,0,0,var(--md,1)) 100%); } html[class*=ts-] #k_haut, html[class*=ts-] .k_onglets { flex-shrink: 0; } html[class*=ts-] .k_fa { flex: 0 0 120px; max-width: none; } }
  /* Codeur 168 (N23-2) : au téléphone, Fermer / Retour et les petits onglets font au moins 44 px de haut (un doigt d'enfant) */
  /* Codeur 341 (eval 5, chantier 4) : en-tête du carnet en portrait : titre et boutons sur une ligne (plus petits), compteurs sur une seule ligne dessous */
  @media (max-width: 600px) { #k_haut { gap: 4px 6px; padding: 4px 10px; } #k_haut h2 { flex: 1; font-size: 16px; } #k_compte { order: 5; flex: 0 0 100%; white-space: nowrap; font-size: 11px; overflow: hidden; } .k_long { display: none; }
    #k_haut .k_btn { padding: 2px 10px; font-size: 13px; min-height: calc(34px / var(--z, 1)); } }
  @media (max-width: 600px), (pointer: coarse) and (max-height: 700px) { .k_btn, .k_o { min-height: calc(44px / var(--z, 1)); box-sizing: border-box; } }
  /* Codeur 168 (N23-1) : texte très grand en paysage court (844x390) : les familles sur une seule ligne (icône + nom) pour laisser la place au contenu */
  @media (max-height: 520px) { html[class*=ts-] .k_fa { flex-direction: row; gap: 6px; align-items: center; justify-content: center; min-height: 0; padding: 2px 6px; } html[class*=ts-] .k_fa .k_fi { font-size: 18px; } }
  /* Codeur 242 : paysage court + texte grand : l'en-tête (titre, familles, onglets, filtres) prenait ~290 px sur 390 ; tout tient sur des rangées compactes qui défilent de côté, les cartes se voient dès l'ouverture */
  @media (max-height: 520px) { html[class*=ts-] #k_fond { padding: 4px 8px; } html[class*=ts-] #k_haut { padding: 2px 10px; gap: 6px; flex-wrap: nowrap; } html[class*=ts-] #k_haut h2 { font-size: 15px; } html[class*=ts-] #k_compte { font-size: 11px; line-height: 1.15; min-width: 0; }
    html[class*=ts-] .k_fams { padding: 4px 10px 0; } html[class*=ts-] .k_fa { padding: 0 6px; }
    html[class*=ts-] .k_onglets { flex-wrap: nowrap; overflow-x: auto; flex-shrink: 0; padding: 4px 10px 0; scrollbar-width: none; } html[class*=ts-] .k_o { flex: 0 0 auto; white-space: nowrap; }
    html[class*=ts-] #k_filtres { flex-wrap: nowrap; overflow-x: auto; flex-shrink: 0; padding: 4px 10px; scrollbar-width: none; } html[class*=ts-] .k_f { flex: 0 0 auto; } }
  #k_zones { display: flex; gap: 6px; padding: 8px 16px 0; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; flex-shrink: 0; }
  .k_f.k_z { flex: 0 0 auto; white-space: nowrap; border-color: #cfd8c8; background: #fff; padding: 6px 12px; font-size: 14px; font-weight: 600; min-height: 36px; }
  .k_f.k_z small { font-weight: 400; color: #4f5f4c; } .k_f.k_z.on { background: #2f7a2b; border-color: #1d5a1a; color: #fff; } .k_f.k_z.on small { color: #e4f3e0; }
  #k_cz { padding: 6px 16px 0; font-size: 14px; color: #1f4f1c; flex-shrink: 0; }
  @media (max-width: 600px), (pointer: coarse) and (max-height: 700px) { .k_f.k_z { min-height: calc(44px / var(--z, 1)); box-sizing: border-box; } #k_zones { padding: 6px 10px 0; } #k_cz { padding: 4px 10px 0; font-size: 12px; } }
  .k_zone { margin: 0 0 16px; }
  .k_zone h3 { margin: 0 0 6px; font-size: 17px; }
  .k_zone .k_nb { font-size: 13px; color: #3f6a3c; font-weight: 600; margin: 0 0 6px; }
  .k_zone.non { opacity: .65; filter: grayscale(1); }
  .k_zone.non .k_nb { color: #4f5f4c; }
  .k_hab_cle { font-size: 13px; color: #4f5f4c; margin: 0 0 10px; line-height: 1.4; }
  .k_ic { font-size: 14px; margin-left: 4px; }
  .k_note { display: block; font-size: 12px; color: #6a5a1f; margin-top: 2px; }
  .k_f.tous { padding: 3px 10px; font-weight: 600; background: #eef2ea; }
  #k_corps { overflow-y: auto; padding: 12px 16px 16px; }
  #k_grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
  .k_case { border: 3px solid transparent; border-radius: 12px; background: #f4f6f1; padding: 8px; text-align: left; font: inherit; color: inherit; cursor: pointer; min-height: 62px; }
  .k_case:hover, .k_case:focus { border-color: #3f8f3a; outline: none; }
  .k_case.pas { opacity: .78; cursor: default; filter: grayscale(1); }
  .k_case .num { font-size: 12px; color: #4f5f4c; }
  .k_case b { display: block; font-size: 14px; margin: 2px 0; }
  .k_case .cap { font-size: 12px; color: #2f7a2b; font-weight: 600; }
  /* Codeur 389 (E5) : case pas encore vue = silhouette sombre sur un fond teinté de l'élément ; éclat pour les Majestueux, Colossaux et rares */
  .k_case.k_sil { position: relative; overflow: hidden; opacity: 1; filter: none; min-height: 112px; text-align: center; background: linear-gradient(160deg, var(--el1, #cfd8c8) 0%, var(--el2, #6f7f6c) 100%); border-color: rgba(255,255,255,.4); }
  .k_case.k_sil .num { display: block; text-align: left; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.55); }
  .k_case.k_sil b { color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.55); letter-spacing: 2px; position: relative; z-index: 2; }
  .k_sil_im { display: block; width: 72px; height: 72px; margin: 0 auto; position: relative; z-index: 1; }
  .k_sil_im img { width: 100%; height: 100%; display: block; opacity: 0; transition: opacity .25s; }
  .k_sil_im img.pret { opacity: .94; }
  /* acces.js met « background:#fff; border:3px solid #000 !important » sur .k_case SANS le préfixe html.ac-contraste (sauf pour le 1er sélecteur de la liste) : on le reprend ici avec plus de poids, pour les cases-silhouettes seulement */
  html #k_fond .k_case.k_sil { background: linear-gradient(160deg, var(--el1, #cfd8c8) 0%, var(--el2, #6f7f6c) 100%) !important; border: 3px solid rgba(255,255,255,.45) !important; color: #fff !important; }
  html #k_fond .k_case.k_sil.k_eclat { border-color: var(--ecl, #e8c24a) !important; }
  .k_case.k_sil.k_eclat::after { content: ""; position: absolute; inset: -40%; z-index: 0; pointer-events: none; background: radial-gradient(circle at 50% 45%, rgba(255,255,255,.75) 0, rgba(255,255,255,0) 38%), conic-gradient(from 0deg, rgba(255,255,255,0) 0 8%, rgba(255,255,255,.55) 10%, rgba(255,255,255,0) 12% 33%, rgba(255,255,255,.55) 35%, rgba(255,255,255,0) 37% 58%, rgba(255,255,255,.55) 60%, rgba(255,255,255,0) 62% 83%, rgba(255,255,255,.55) 85%, rgba(255,255,255,0) 87%); animation: k_eclat 6s linear infinite; mix-blend-mode: soft-light; }
  .k_case.k_sil.k_eclat { box-shadow: 0 0 0 2px var(--ecl, #e8c24a), 0 0 12px var(--ecl, #e8c24a); border-color: var(--ecl, #e8c24a); }
  @keyframes k_eclat { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .k_case.k_sil.k_eclat::after { animation: none; } }
  /* Codeur 405 (E7) : créature vue / attrapée = la même case colorée, mais l'image est en couleur et le nom lisible ; plus belle que les inconnues */
  .k_case.k_sil.k_vue { cursor: pointer; border-color: rgba(255,255,255,.85); box-shadow: 0 2px 8px rgba(0,0,0,.25); }
  .k_case.k_sil.k_vue:hover, .k_case.k_sil.k_vue:focus { border-color: #fff; box-shadow: 0 0 0 3px #3f8f3a; }
  .k_case.k_sil.k_vue b { letter-spacing: 0; }
  .k_case.k_sil.k_vue .cap { display: inline-block; background: rgba(255,255,255,.92); color: #1f5f1b; border-radius: 8px; padding: 0 6px; margin-top: 2px; }
  .k_case.k_sil.k_vue .pastille { filter: drop-shadow(0 1px 1px rgba(0,0,0,.5)); }
  .k_case.k_sil.k_vue .k_sil_im img.pret { opacity: 1; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
  html #k_fond .k_case.k_sil.k_vue { cursor: pointer; }
  #k_cz .k_barre { display: block; height: 6px; border-radius: 3px; background: #dfe6da; margin-top: 4px; overflow: hidden; } #k_cz .k_barre i { display: block; height: 100%; background: #3f8f3a; }
  #k_fiche h3 { margin: 6px 0 4px; font-size: 22px; }
  #k_fiche .ligne { margin: 8px 0; line-height: 1.4; }
  #k_fiche .ligne b { color: #3f6a3c; }
  .k_stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 10px 0; }
  .k_stats div { background: #f4f6f1; border-radius: 10px; padding: 6px; text-align: center; font-size: 13px; }
  .k_stats div b { display: block; font-size: 18px; }
  .k_att { display: flex; align-items: center; gap: 8px; margin: 4px 0; font-size: 14px; }
  .k_att .niv { background: #eef2ea; border-radius: 8px; padding: 2px 8px; font-size: 12px; min-width: 48px; text-align: center; }
  #k_fiche .anec { background: #fff7dd; border-radius: 12px; padding: 10px 12px; margin-top: 10px; }
  `;
  document.head.appendChild(s);
}

// ---- Codeur 316 (évaluation 1, M5) : la liste des créatures s'ouvre par zone (zone actuelle d'abord), avec « vues / attrapées » pour la zone ----
function k_zonesListe() {   // [{ id (nom court de la zone), nom (affiché), noms: [créatures] }]
  let hab = []; try { hab = typeof habitatsCarnet === "function" ? habitatsCarnet() : []; } catch (e) { hab = []; }
  // Codeur 321 : les 3 créatures de départ (S_DEPARTS) ne vivent dans aucune zone : on les compte dans la zone du pré (la 1re zone), pour que « vues » de la zone suive le total
  const dep = typeof S_DEPARTS !== "undefined" && !(typeof monde !== "undefined" && monde && monde.profil) ? S_DEPARTS.filter(n => typeof FICHE === "undefined" || FICHE[n]) : [];
  return hab.map((z, i) => ({ id: z.zone, nom: typeof ZONES !== "undefined" && typeof ZONES[i] === "string" ? ZONES[i] : z.zone, noms: i === 0 ? z.noms.concat(dep.filter(n => z.noms.indexOf(n) < 0)) : z.noms }));
}
function k_zoneIci() {   // nom court de la zone où se trouve le joueur (ou null)
  try { if (typeof zoneCourante !== "undefined" && zoneCourante) return zoneCourante; } catch (e) { /* rien */ }
  try { if (typeof monde !== "undefined" && monde && typeof joueur !== "undefined" && joueur) return monde.zoneA(joueur.position.x, joueur.position.z); } catch (e) { /* rien */ }
  return null;
}
function k_zoneActive(zs) {   // zone réellement affichée : le choix, sinon la zone actuelle, sinon toutes
  const ok = id => id === "*" || zs.some(z => z.id === id);
  if (k_zoneF && ok(k_zoneF)) return k_zoneF;
  const ici = k_zoneIci();
  return ici && zs.some(z => z.id === ici) ? ici : "*";
}

// ---- Codeur 389 (évaluation commerciale 3, E5) : silhouettes des créatures pas encore vues ----
// Un seul rendu 3D partagé (matériau noir uni, aucune couleur ni détail), fait seulement pour les cases qui deviennent visibles (IntersectionObserver),
// quelques-unes par image (pas de gel au défilement), puis mis en cache (une URL par créature, gardée tant que la page est ouverte).
const k_SIL = { cache: new Map(), rend: null, scene: null, cam: null, file: [], obs: null, raf: 0, mat: null };
function k_caseSil(c, num, etat) {   // etat : 0 = inconnue (silhouette sombre), 1 = vue, 2 = attrapée (image en couleur)
  const els = c.elements || [c.element], n0 = typeof COULEUR !== "undefined" && COULEUR[els[0]] != null ? COULEUR[els[0]] : 0x8a9a86;
  const mel = (n, t, w) => "#" + [16, 8, 0].map(d => Math.round((((n >> d) & 255) * (1 - t)) + ((w >> d) & 255) * t).toString(16).padStart(2, "0")).join("");   // mélange de la couleur de l'élément avec du blanc / du bleu nuit
  const col = "--el1:" + mel(n0, 0.45, 0xffffff) + ";--el2:" + mel(n0, 0.25, 0x1a2230);
  const ecl = c.rang === "supergiga" ? "#c58bf0" : c.rang === "majestueux" ? "#f0c040" : (c.rare2 || c.rare) ? "#bfe9ff" : "";
  if (etat) return `<button class="k_case k_sil k_vue${ecl ? " k_eclat" : ""}" data-nom="${c.nom}" data-sil="${c.nom}" data-coul="1" style="${col}${ecl ? ";--ecl:" + ecl : ""}"><span class="num">${num}</span><span class="k_sil_im"></span><b>${c.nom}</b>${pastille(c.elements || c.element)}${etat === 2 ? ' <span class="cap">capturée</span>' : ""}</button>`;
  const titre = tr("Pas encore vue");
  return `<div class="k_case pas k_sil${ecl ? " k_eclat" : ""}" data-sil="${c.nom}" style="${col}${ecl ? ";--ecl:" + ecl : ""}" title="${titre}" role="img" aria-label="${titre}">${num ? `<span class="num">${num}</span>` : ""}<span class="k_sil_im"></span><b>???</b></div>`;
}
function k_silRendu(nom, coul) {   // URL d'une silhouette sombre, ou (coul) de la créature en couleur ; "" si le modèle ne peut pas être fait
  const cle = coul ? nom + "|c" : nom;
  if (k_SIL.cache.has(cle)) return k_SIL.cache.get(cle);
  let url = "";
  try {
    if (typeof modele === "function" && typeof THREE !== "undefined") {
      if (!k_SIL.rend) {
        const cv = document.createElement("canvas"); cv.width = cv.height = 128;
        k_SIL.rend = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
        k_SIL.rend.setSize(128, 128, false); k_SIL.rend.setClearColor(0x000000, 0);
        k_SIL.scene = new THREE.Scene(); k_SIL.mat = new THREE.MeshBasicMaterial({ color: 0x141a26 });
        k_SIL.scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa088, 0.95));   // Codeur 405 : lumières du rendu en couleur (sans effet sur la silhouette, en matériau uni)
        const so = new THREE.DirectionalLight(0xfff2d8, 0.85); so.position.set(3, 6, 4); k_SIL.scene.add(so);
        const co = new THREE.DirectionalLight(0xbcd4ff, 0.3); co.position.set(-4, 2, -3); k_SIL.scene.add(co);
        k_SIL.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
      }
      k_SIL.scene.overrideMaterial = coul ? null : k_SIL.mat;
      const g = modele(nom, {});
      g.rotation.y = -0.6; k_SIL.scene.add(g); g.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(g), s = bx.getSize(new THREE.Vector3()), ct = bx.getCenter(new THREE.Vector3());
      const rs = Math.hypot(s.x, s.y, s.z) / 2, d = rs / Math.sin(16 * Math.PI / 180) * 0.78, cam = k_SIL.cam;   // la forme remplit la case (distance tirée de la sphère englobante, un peu serrée)
      cam.position.set(ct.x + d * 0.5, ct.y + d * 0.12, ct.z + d * 0.85); cam.lookAt(ct);
      k_SIL.rend.render(k_SIL.scene, cam);
      url = k_SIL.rend.domElement.toDataURL("image/png");
      k_SIL.scene.remove(g);
      g.traverse(o => { try { if (o.geometry) o.geometry.dispose(); } catch (e) { /* rien */ } });
    }
  } catch (e) { url = ""; }
  k_SIL.cache.set(cle, url);
  return url;
}
function k_silPoser(el) {
  const nom = el.dataset.sil, im = el.querySelector(".k_sil_im"); if (!im || im.firstChild) return true;
  const url = k_silRendu(nom, el.dataset.coul === "1"); if (!url) return true;
  const img = new Image(); img.alt = ""; img.draggable = false; img.src = url; im.appendChild(img);
  requestAnimationFrame(() => img.classList.add("pret"));
  return true;
}
function k_silPas() {   // 2 rendus au plus par image, et jamais plus de ~10 ms
  k_SIL.raf = 0;
  const t0 = performance.now();
  while (k_SIL.file.length && performance.now() - t0 < 10) {
    const el = k_SIL.file.shift();
    if (el.isConnected) { k_silPoser(el); if (k_SIL.obs) { try { k_SIL.obs.unobserve(el); } catch (e) { /* rien */ } } }
    if (!k_SIL.cache.has(el.dataset.coul === "1" ? el.dataset.sil + "|c" : el.dataset.sil) || performance.now() - t0 > 6) break;
  }
  if (k_SIL.file.length) k_SIL.raf = requestAnimationFrame(k_silPas);
}
function k_silObserver() {
  if (k_SIL.obs) { try { k_SIL.obs.disconnect(); } catch (e) { /* rien */ } k_SIL.obs = null; }
  k_SIL.file = [];
  const cases = k_fenetre ? Array.from(k_fenetre.querySelectorAll(".k_sil")) : []; if (!cases.length) return;
  const demande = el => { if (!k_SIL.file.includes(el)) k_SIL.file.unshift(el); if (!k_SIL.raf) k_SIL.raf = requestAnimationFrame(k_silPas); };   // Codeur 405 (E8) : la dernière case arrivée à l'écran passe en premier
  if (typeof IntersectionObserver !== "function") { cases.slice(0, 40).forEach(demande); return; }
  k_SIL.obs = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) demande(en.target);
    else { const j = k_SIL.file.indexOf(en.target); if (j >= 0) k_SIL.file.splice(j, 1); }   // Codeur 405 (E8) : une case sortie de l'écran avant son dessin est reprise plus tard (avant : elle restait vide tant que la file était longue, puis jamais redemandée)
  }), { root: k_fenetre.querySelector("#k_corps"), rootMargin: "160px 0px" });
  cases.forEach(c => k_SIL.obs.observe(c));
}
function k_silArreter() {
  if (k_SIL.obs) { try { k_SIL.obs.disconnect(); } catch (e) { /* rien */ } k_SIL.obs = null; }
  k_SIL.file = []; if (k_SIL.raf) { cancelAnimationFrame(k_SIL.raf); k_SIL.raf = 0; }
  // le rendu 3D (un seul petit contexte 128 px) est gardé pour la prochaine ouverture : le recréer coûte cher sur les machines sans carte graphique
}

function k_dessinerListe() {
  try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
  const LC = k_creatures();   // Codeur 394 : les créatures du carnet du monde actuel
  const vues = LC.filter(c => k_etat(c.nom) >= 1).length;
  const caps = LC.filter(c => k_etat(c.nom) === 2).length;
  const zs = k_zonesListe(), za = k_zoneActive(zs), ici = k_zoneIci();
  const zone = za === "*" ? null : zs.find(z => z.id === za);
  const dansZone = zone ? new Set(zone.noms) : null;
  const filtres = ["Tous", ...k_ELEMENTS].map(e => e === "Tous"
    ? `<button class="k_f tous ${k_filtre === e ? "on" : ""}" data-f="Tous">Tous</button>`
    : `<button class="k_f ${k_filtre === e ? "on" : ""}" data-f="${e}">${pastille(e)}</button>`).join("");
  let zonesHtml = "";
  if (zs.length) {
    const ordre = zs.slice().sort((a, b) => (a.id === ici ? -1 : 0) - (b.id === ici ? -1 : 0));
    zonesHtml = '<div id="k_zones" role="group" aria-label="Zones du carnet">' + ordre.map(z => {
      const n = z.noms.filter(x => k_etat(x) >= 1).length;
      return `<button class="k_f k_z ${z.id === za ? "on" : ""}" data-z="${z.id}" aria-pressed="${z.id === za}">${z.id === ici ? "📍 " : ""}${typeof collectionMedailles === "function" && collectionMedailles(z.id).length ? "🏅 " : ""}${z.nom}<small> ${n}/${z.noms.length}</small></button>`;
    }).join("") + `<button class="k_f k_z ${za === "*" ? "on" : ""}" data-z="*" aria-pressed="${za === "*"}">Toutes<small> ${vues}/${LC.length}</small></button></div>`;
  }
  let liste = LC.map((c, i) => ({ c, i })).filter(({ c }) => (!dansZone || dansZone.has(c.nom)) && (k_filtre === "Tous" || (c.elements || [c.element]).includes(k_filtre)));
  if (dansZone) liste = liste.sort((a, b) => (k_etat(b.c.nom) > 0) - (k_etat(a.c.nom) > 0));   // les créatures déjà vues d'abord
  const cases = liste.map(({ c, i }) => {
    const e = k_etat(c.nom), num = "N° " + String(i + 1).padStart(3, "0");
    return k_caseSil(c, num, e);   // Codeur 405 : inconnue = silhouette sombre ; vue / attrapée = image en couleur
  }).join("");
  const zv = zone ? zone.noms.filter(n => k_etat(n) >= 1).length : vues, zc = zone ? zone.noms.filter(n => k_etat(n) === 2).length : caps, zt = zone ? zone.noms.length : LC.length;
  const compteZone = k_onglet === "creatures" ? `<div id="k_cz"><b>${zone ? zone.nom : "Toutes les zones"}</b> : ${zv} vue${zv > 1 ? "s" : ""} / ${zt} &nbsp;·&nbsp; ${zc} attrapée${zc > 1 ? "s" : ""} / ${zt}${zv < zt ? " &nbsp;·&nbsp; encore " + (zt - zv) + " à découvrir" : " &nbsp;·&nbsp; bravo, toute la zone !"}<span class="k_barre" aria-hidden="true"><i style="width:${zt ? Math.round(100 * zv / zt) : 0}%"></i></span></div>` : "";
  k_fenetre.querySelector("#k_boite").innerHTML = `
    <div id="k_haut"><h2>Carnet</h2><span id="k_compte">Vues : ${vues} / ${LC.length} &nbsp;·&nbsp; Capturées : ${caps} / ${LC.length}${typeof panneauxLus === "function" ? ` &nbsp;·&nbsp; Panneaux<span class="k_long"> lus</span> : ${panneauxLus(partie)} / ${NB_PANNEAUX_NATURE}` : ""}</span><button class="k_btn" id="k_troph">Trophées</button>${typeof quoiFaireRetourHtml === "function" ? quoiFaireRetourHtml() : ""}<button class="k_btn" id="k_fermer">Fermer</button></div>
    ${k_rangees()}
    ${k_onglet !== "creatures" ? "" : (typeof collectionBandeau === "function" ? collectionBandeau() : "") + zonesHtml + compteZone + `<div id="k_filtres">${filtres}</div>`}
    <div id="k_corps">${k_html(k_onglet) !== null ? k_html(k_onglet) : `<div id="k_grille">${cases}</div>`}</div>`;
  k_ouverte = null;
  k_silObserver();   // Codeur 389 : silhouettes des cases pas encore vues (rendu paresseux)
  try { const fa = k_fenetre.querySelector(".k_fa.on"); if (fa && fa.scrollIntoView) fa.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { /* rien */ }
  try { const fr = k_fenetre.querySelector(".k_fams"); if (fr) { const fond = () => { fr.style.setProperty("--mg", fr.scrollLeft > 4 ? "0.15" : "1"); fr.style.setProperty("--md", fr.scrollLeft + fr.clientWidth < fr.scrollWidth - 4 ? "0.15" : "1"); }; fr.addEventListener("scroll", fond); fond(); setTimeout(fond, 400); } } catch (e) { /* rien */ }   // Codeur 240 : fondu sur le bord de la rangée qui défile
  if (k_onglet === "dessin" && typeof dessinMonter === "function") { try { dessinMonter(k_fenetre.querySelector("#k_corps")); } catch (e) { console.error(e); } }   // dessin.js
}

// onglet Habitats : pour chaque zone, les créatures qui y vivent (vues seulement ; les autres restent « ??? »)
function k_saisonsDe(c) {
  if (typeof creaturesDeSaison !== "function") return "";
  const l = ["printemps", "été", "automne", "hiver"].filter(sa => { try { return creaturesDeSaison(c.element, sa).includes(c.nom); } catch (e) { return false; } });
  const qd = x => x === "printemps" ? "au printemps" : "en " + x;
  return l.length > 0 && l.length < 4 ? "surtout " + l.map(qd).join(l.length > 2 ? ", " : " et ").replace(/, ([^,]*)$/, " et $1") : "";
}
function k_habitatsHtml() {
  const hab = typeof habitatsCarnet === "function" ? habitatsCarnet() : [];
  if (!hab.length) return '<p class="k_hab_cle">La carte des habitats sera disponible dans le monde.</p>';
  const visitees = new Set((partie && partie.stats && partie.stats.zonesVisitees) || []);
  if (partie && partie.histoire && Array.isArray(partie.histoire.zones)) partie.histoire.zones.forEach(z => visitees.add(z));
  let h = '<p class="k_hab_cle">☀ le jour &nbsp; ☾ la nuit &nbsp; (☀☾ : les deux). Une créature n\'apparaît dans la liste que quand tu l\'as déjà vue.</p>';
  hab.forEach((z, i) => {
    const nomLong = typeof ZONES !== "undefined" && ZONES[i] ? ZONES[i] : z.zone;
    if (!visitees.has(nomLong)) {
      h += `<section class="k_zone non"><h3>${nomLong}</h3><p class="k_nb">Zone pas encore visitée</p></section>`;
      return;
    }
    const vues = z.noms.filter(n => k_etat(n) >= 1), reste = z.noms.length - vues.length;
    const cartes = z.noms.map(n => {
      const c = CREATURES.find(x => x.nom === n); if (!c) return "";
      if (k_etat(n) < 1) return k_caseSil(c, "");
      const nuit = typeof nocturneCarnet === "function" && nocturneCarnet(n);
      const ic = nuit ? '<span class="k_ic" title="Surtout la nuit" aria-label="Surtout la nuit">☾</span>' : '<span class="k_ic" title="Le jour et la nuit" aria-label="Le jour et la nuit">☀☾</span>';
      const notes = [z.rares2.includes(n) ? "rare" : "", k_saisonsDe(c)].filter(Boolean).join(" · ");
      return `<button class="k_case" data-nom="${n}"><b>${n}</b>${pastille(c.elements || c.element)}${ic}${notes ? `<span class="k_note">${notes}</span>` : ""}</button>`;
    }).join("");
    h += `<section class="k_zone"><h3>${nomLong}</h3><p class="k_nb">${vues.length} vue${vues.length > 1 ? "s" : ""} sur ${z.noms.length}${reste > 0 ? " · encore " + reste + " à découvrir" : " · toutes découvertes"}</p><div id="k_hab_${i}" class="k_habg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${cartes}</div></section>`;
  });
  return h;
}

function k_dessinerFiche(nom) {
  const c = CREATURES.find(x => x.nom === nom); if (!c) return;
  const t = k_ficheTexte(c), s = c.stats;
  const att = c.attaques.map(([niv, a]) => {
    const A = ATTAQUES[a] || {};
    return `<div class="k_att"><span class="niv">niv. ${niv}</span><b>${a}</b>${A.element ? pastille(A.element) : ""}<span>${A.texte || ""}</span></div>`;
  }).join("");
  let evo = "Elle n'évolue pas.";
  if (c.evolue_en) evo = `Elle évolue en <b>${k_etat(c.evolue_en) ? c.evolue_en : "???"}</b> au niveau ${c.niveau_evolution}.`;
  else if (c.evolue_de) evo = `Elle vient de l'évolution de <b>${c.evolue_de}</b>.`;
  k_fenetre.querySelector("#k_boite").innerHTML = `
    <div id="k_haut"><h2>Fiche</h2><span id="k_compte">${k_etat(nom) === 2 ? "Capturée" : "Vue"}</span><button class="k_btn" id="k_retour">Retour</button><button class="k_btn" id="k_fermer">Fermer</button></div>
    <div id="k_corps"><div id="k_fiche">
      <h3>${c.nom} ${pastille(c.elements || c.element)}${k_insigneRang(c)}</h3>
      <div>${c.apparence || ""} &nbsp;·&nbsp; style : ${c.style}</div>
      <div class="k_stats"><div><b>${s.pv}</b>PV</div><div><b>${s.attaque}</b>Attaque</div><div><b>${s.defense}</b>Défense</div><div><b>${s.vitesse}</b>Vitesse</div></div>
      <b>Attaques</b>${att}
      <div class="ligne"><b>Où elle vit :</b> ${t.habitat || "?"}</div>
      <div class="ligne"><b>Ce qu'elle mange :</b> ${t.mange || "?"}</div>
      <div class="ligne"><b>Évolution :</b> ${evo}</div>
      ${t.anecdote ? `<div class="anec"><b>Le savais-tu ?</b> ${t.anecdote}</div>` : ""}
      ${typeof observationsFiche === "function" ? observationsFiche(c) : ""}
    </div></div>`;
  k_ouverte = nom;
  try { const poss = typeof vue3DPourNom === "function" ? vue3DPourNom(nom) : null, zf = k_fenetre.querySelector("#k_fiche"); if (poss && zf) { const bz = vue3DBouton(zf, poss, "k_btn", "k_voir3d"); if (bz) zf.insertBefore(bz, zf.children[1] || null); } } catch (e) { /* rien */ }   // Codeur 308 : « Voir en 3D » si on possède cette créature
  try {
    if (typeof VOIX !== "undefined") {
      VOIX.arreter();
      const bv = VOIX.bouton(() => { const f = k_fenetre.querySelector("#k_fiche"); return c.nom + ". " + (f ? f.innerText : ""); }, "k_btn");
      if (bv) k_fenetre.querySelector("#k_haut").insertBefore(bv, k_fenetre.querySelector("#k_retour"));
    }
  } catch (e) { /* rien */ }
}

function k_refocus(sel) { try { const n = k_fenetre && k_fenetre.querySelector(sel); if (n) n.focus({ preventScroll: true }); } catch (e) { /* rien */ } }
function k_fleches(e) {   // flèches : gauche/droite dans une rangée, bas/haut entre familles et pages
  const a = document.activeElement; if (!a || !k_fenetre || !k_fenetre.contains(a) || !(a.dataset.fam || a.dataset.onglet)) return false;
  const rang = a.parentElement, bs = Array.from(rang.querySelectorAll("button")), i = bs.indexOf(a);
  let n = null;
  if (e.key === "ArrowRight") n = bs[(i + 1) % bs.length];
  else if (e.key === "ArrowLeft") n = bs[(i - 1 + bs.length) % bs.length];
  else if (e.key === "ArrowDown" && a.dataset.fam) n = k_fenetre.querySelector(".k_o.on") || k_fenetre.querySelector(".k_o");
  else if (e.key === "ArrowUp" && a.dataset.onglet) n = k_fenetre.querySelector(".k_fa.on");
  if (!n) return false;
  e.preventDefault(); n.focus(); return true;
}
function k_clic(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "k_fermer") fermerCarnet();
  else if (b.id === "k_troph") { fermerCarnet(); if (typeof ouvrirTrophees === "function") setTimeout(ouvrirTrophees, 30); }
  else if (b.id === "k_retour") k_dessinerListe();
  else if (b.dataset.fam) { k_choisirFamille(b.dataset.fam); k_dessinerListe(); k_refocus('[data-fam="' + b.dataset.fam + '"]'); }
  else if (b.dataset.onglet) { k_onglet = b.dataset.onglet; k_dessinerListe(); k_refocus('[data-onglet="' + b.dataset.onglet + '"]'); }
  else if (b.dataset.z) { k_zoneF = b.dataset.z; k_dessinerListe(); k_refocus('[data-z="' + b.dataset.z + '"]'); }
  else if (b.dataset.f) { k_filtre = b.dataset.f; k_dessinerListe(); }
  else if (b.dataset.nom) k_dessinerFiche(b.dataset.nom);
}
function k_touche(e) {
  if (!k_fenetre) return;
  e.stopPropagation(); // le jeu ne bouge pas pendant que le carnet est ouvert
  if (e.key.indexOf("Arrow") === 0 && k_fleches(e)) return;
  if (e.key === "Escape") { e.preventDefault(); if (typeof dessinEchap === "function" && dessinEchap()) return; if (k_ouverte) k_dessinerListe(); else fermerCarnet(); }
}

function k_toucheHaut(e) { if (k_fenetre) e.stopPropagation(); }
function ouvrirCarnet() {
  if (k_fenetre) return;
  k_css(); k_memoire(); k_zoneF = null;
  if (typeof collectionVerifier === "function") collectionVerifier();   // Codeur 332   // Codeur 316 : le carnet s'ouvre sur la zone actuelle
  k_etatAvant = typeof etat === "undefined" ? null : etat;
  etat = "carnet";
  k_fenetre = document.createElement("div"); k_fenetre.id = "k_fond";
  k_fenetre.innerHTML = '<div id="k_boite"></div>';
  k_fenetre.addEventListener("click", k_clic);
  document.body.appendChild(k_fenetre);
  window.addEventListener("keydown", k_touche, true);
  window.addEventListener("keyup", k_toucheHaut, true);
  k_dessinerListe();
}
function fermerCarnet() {
  if (!k_fenetre) return;
  window.removeEventListener("keydown", k_touche, true);
  window.removeEventListener("keyup", k_toucheHaut, true);
  try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
  k_silArreter();
  k_fenetre.remove(); k_fenetre = null; k_ouverte = null;
  etat = k_etatAvant;
}
