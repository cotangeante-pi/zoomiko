// Codeur 332 (évaluation 3, chantier 4) : objectifs de collection lisibles : paliers par zone, par élément et par famille complète,
// « Prochain objectif » en haut du carnet, petite récompense à chaque palier, étoile sur les familles complètes.
// Globales : collectionVerifier(), collectionBandeau(), collectionHtml(), collectionFamilleComplete(nom), collectionMedailles(zoneId).
// Sauvegarde : partie.collection = { fait: { idPalier: true } } (absent dans les anciennes sauvegardes : créé, et les paliers déjà atteints sont donnés une seule fois).
// Besoin de : CREATURES, partie, sauver, messageTemporaire (facultatif), et de carnet.js (k_etat, k_zonesListe, k_zoneIci, carnetAjouterOnglet, noterVue / noterCapturee qui l'appellent).
"use strict";

const COL_ELEMENTS = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace"];
const COL_PAL_ZONE = [   // [clé, part des créatures de la zone, "v" vues / "c" attrapées, récompense]
  ["v25", .25, "v", { pieces: 30 }], ["v50", .5, "v", { pieces: 50, paniers: 2 }], ["v100", 1, "v", { pieces: 150, paniers: 3, medaille: "Explorateur", halo: true }], ["c50", .5, "c", { pieces: 100, paniers: 3, medaille: "Dresseur" }]
];
// Codeur 335 (évaluation 4, chantier 7) : récompenses plus généreuses, du même ordre que les défis du jour (25 à 70 pièces par défi) : petit palier ~ 1 défi, grand palier ~ 2 à 3 défis,
// et des récompenses pour le plaisir : une médaille « Explorateur » (zone 100 % vue) ou « Maître » (30 créatures d'un élément) donne aussi un halo pour le compagnon (halos de defis-du-jour.js).
const COL_PAL_EL = [[5, { pieces: 30, paniers: 2 }], [15, { pieces: 70, paniers: 2 }], [30, { pieces: 150, paniers: 3, medaille: "Maître", halo: true }]];
const COL_REC_FAMILLE = { pieces: 40 };
const COL_HALO_ZONE = ["arc", "or", "violet", "rose", "vert", "ciel", "orange", "perle", "argent", "etoile"];   // halo de la médaille de zone : selon le rang de la zone
const COL_HALO_EL = { "Feu": "orange", "Eau": "ciel", "Plante": "vert", "Électrique": "or", "Air": "rose", "Glace": "perle", "Métal": "argent", "Pierre": "violet", "Terre": "etoile" };
let col_familles = null, col_toutesFam = null, col_minuteur = null, col_essais = 0;

// Codeur 412 : la collection est PAR MONDE. Monde 1 : exactement comme avant (les créatures sans champ « monde »). Monde 2 ou 3 : les créatures du carnet de ce monde
// (k_creatures() de carnet.js : celles du monde + les anciennes qui y vivent), des paliers à part (identifiants préfixés « m2: », « m3: » : rien ne se mélange avec le monde 1).
// Les créatures vues / attrapées sont communes à tous les mondes (partie.vues, partie.capturees) : rien n'est jamais perdu en changeant de monde.
function col_monde() { try { const n = window.MONDES && MONDES.actif && MONDES.actif(); return n === 2 || n === 3 ? n : 1; } catch (e) { return 1; } }
function col_pre() { const m = col_monde(); return m > 1 ? "m" + m + ":" : ""; }
function col_creatures() {   // les créatures dont on compte la collection dans le monde actuel
  const m = col_monde();
  if (m === 1) return CREATURES.filter(c => !c.monde);
  try { if (typeof k_creatures === "function") return k_creatures(); } catch (e) { /* rien */ }
  return CREATURES.filter(c => c.monde === m);
}
function col_baseDe(nom) { return typeof formeDeBase === "function" ? formeDeBase(nom) : nom; }
function col_nomsFamilles() {   // familles de 2 formes ou plus : [{ id (forme de base), noms: [...] }]
  if (col_familles) return col_familles;
  const par = {}, m = col_monde();
  if (m === 1) CREATURES.forEach(c => { if (c.monde) return; const b = col_baseDe(c.nom); (par[b] = par[b] || []).push(c.nom); });
  else {   // monde 2 ou 3 : seulement les familles dont TOUTES les formes sont dans ce monde (sinon on ne pourrait jamais les finir ici)
    const ici = new Set(col_creatures().map(c => c.nom)), tout = {};
    CREATURES.forEach(c => { const b = col_baseDe(c.nom); (tout[b] = tout[b] || []).push(c.nom); });
    Object.keys(tout).forEach(b => { if (tout[b].every(n => ici.has(n))) par[b] = tout[b]; });
  }
  col_familles = Object.keys(par).filter(b => par[b].length >= 2).map(b => ({ id: b, noms: par[b] }));
  return col_familles;
}
function col_famDe(nom) {   // la famille (de n'importe quel monde) d'une créature : pour l'étoile « famille complète » vue dans l'équipe
  if (!col_toutesFam) {
    const par = {};
    CREATURES.forEach(c => { const b = col_baseDe(c.nom); (par[b] = par[b] || []).push(c.nom); });
    col_toutesFam = {}; Object.keys(par).forEach(b => { if (par[b].length >= 2) col_toutesFam[b] = { id: b, noms: par[b] }; });
  }
  return col_toutesFam[col_baseDe(nom)] || null;
}
function collectionFamilleComplete(nom) {
  try { const f = col_famDe(nom); return !!f && f.noms.every(n => k_etat(n) === 2); } catch (e) { return false; }
}
function col_elementsDe(c) { return c.elements || [c.element]; }
function col_plus(txt, r) {   // « +20 pièces, +2 paniers »
  const l = []; if (r.pieces) l.push("+" + r.pieces + " pièces"); if (r.paniers) l.push("+" + r.paniers + " paniers"); return l.join(", ");
}
function col_zoneDe(nom, zs) { const l = zs.filter(x => x.noms.indexOf(nom) >= 0), z = l.find(x => col_ouverte(x.id)) || l[0]; return z ? z.nom : null; }
function col_ouverte(zoneId) {   // la zone est-elle ouverte ? (portes de monde-plus.js, en lecture seule ; sans ce fichier tout est ouvert)
  if (col_monde() > 1) return true;   // Codeur 412 : les portes de monde-plus.js sont celles du monde 1
  try {
    const M = window.MONDE_PLUS; if (!M || !M.PORTES || !M.PORTES[zoneId]) return true;
    const d = partie && partie.monde2; if (d && d.ouvertes && d.ouvertes[zoneId]) return true;
    return !!M.calculerOuvert(zoneId);
  } catch (e) { return true; }
}
function col_haloNom(id) { try { const h = window.DEFIS_DU_JOUR.HALOS.find(x => x.id === id); return h ? h.nom : null; } catch (e) { return null; } }

// Tous les paliers : { id, type, titre, cur, need, rec, medaille, indice() }
function col_tout() {
  const out = [], zs = k_zonesListe(), ici = k_zoneIci();
  zs.forEach((z, iz) => {
    const n = z.noms.length; if (!n) return;
    const v = z.noms.filter(x => k_etat(x) >= 1).length, c = z.noms.filter(x => k_etat(x) === 2).length;
    COL_PAL_ZONE.forEach(([cle, part, mode, rec]) => {
      const need = Math.max(1, Math.ceil(n * part)), cur = mode === "v" ? v : c;
      out.push({ id: col_pre() + "z:" + z.id + ":" + cle, type: "zone", zone: z.id, ici: z.id === ici, cle, halo: rec.halo ? COL_HALO_ZONE[iz % COL_HALO_ZONE.length] : null, titre: (part === 1 ? "Toutes" : Math.round(part * 100) + " %") + (mode === "v" ? " des créatures vues" : " des créatures attrapées") + " : " + z.nom, cur: Math.min(cur, need), need, rec, medaille: rec.medaille,
        indice: () => {
          const reste = z.noms.filter(x => mode === "v" ? k_etat(x) < 1 : k_etat(x) < 2);
          const vue = mode === "c" ? reste.find(x => k_etat(x) === 1) : null;
          return vue ? "Tu as déjà vu " + vue + " : attrape-la (" + z.nom + ")." : "Cherche dans : " + z.nom + " (encore " + (need - cur) + ").";
        } });
    });
  });
  COL_ELEMENTS.forEach(el => {
    const toutes = col_creatures().filter(c => col_elementsDe(c).includes(el)), cur = toutes.filter(c => k_etat(c.nom) === 2).length;
    COL_PAL_EL.forEach(([need, rec]) => {
      if (need > toutes.length && col_monde() > 1) return;   // Codeur 412 : pas de palier impossible (ce monde a moins de créatures de cet élément)
      out.push({ id: col_pre() + "e:" + el + ":" + need, type: "element", el, titre: "Attrape " + need + " créatures " + el, cur: Math.min(cur, need), need, rec, halo: rec.halo ? COL_HALO_EL[el] || "or" : null, medaille: rec.medaille ? rec.medaille + " " + el : null,
        indice: () => {
          const rest0 = toutes.filter(c => k_etat(c.nom) < 2), ouv = rest0.filter(c => zs.some(z => z.noms.indexOf(c.nom) >= 0 && col_ouverte(z.id))), rest = ouv.length ? ouv : rest0, vue = rest.find(c => k_etat(c.nom) === 1);
          if (vue) { const z = col_zoneDe(vue.nom, zs); return "Tu as vu " + vue.nom + (z ? " (" + z + ")" : "") + " : attrape-la."; }
          const c0 = rest[0], z = c0 && col_zoneDe(c0.nom, zs);
          return z ? "Une créature " + el + " vit dans : " + z + "." : "Explore pour trouver des créatures " + el + ".";
        } });
    });
  });
  col_nomsFamilles().forEach(f => {
    const cur = f.noms.filter(n => k_etat(n) === 2).length, need = f.noms.length;
    out.push({ id: col_pre() + "f:" + f.id, type: "famille", fam: f, titre: "Famille " + f.id + " au complet", cur, need, rec: COL_REC_FAMILLE, etoile: true,
      indice: () => {
        const m = f.noms.filter(n => k_etat(n) < 2), vue = m.find(n => k_etat(n) >= 1), z = col_zoneDe(vue || m[0], zs);
        return (vue ? "Il te manque " + vue : "Il te manque une forme") + (z ? " (" + z + ")" : "") + ".";
      } });
  });
  return out;
}
function col_fait() {
  if (!partie) return null;
  if (!partie.collection || typeof partie.collection !== "object") partie.collection = {};
  if (!partie.collection.fait || typeof partie.collection.fait !== "object") partie.collection.fait = {};
  return partie.collection.fait;
}
function col_atteint(p) { return p.cur >= p.need; }

// Donne les paliers atteints et pas encore donnés (une seule fois chacun), prévient le joueur.
function collectionVerifier() {
  try {
    if (!partie || typeof CREATURES === "undefined" || typeof k_etat !== "function") return;
    const fait = col_fait(), tout = col_tout(), nouveaux = tout.filter(p => col_atteint(p) && !fait[p.id]);
    // halos des médailles déjà gagnées (une seule fois chacun, aussi pour les paliers donnés avant ce changement)
    const hdon = partie.collection.hdon = partie.collection.hdon || {}, halos = [];
    tout.forEach(p => { if (p.halo && col_atteint(p) && !hdon[p.id]) { hdon[p.id] = true; let nom = null; try { nom = window.DEFIS_DU_JOUR.donnerHalo(p.halo); } catch (e) { /* rien */ } if (nom) halos.push(nom); } });
    if (!nouveaux.length) { if (halos.length) { sauver(); if (typeof messageTemporaire === "function") messageTemporaire("🏅 Collection : nouveau halo pour ton compagnon : « " + halos[0] + " » !", 5000); } return; }
    const premier = !partie.collection.vu;   // 1re vérification de cette sauvegarde : les paliers déjà atteints sont donnés d'un coup
    partie.collection.vu = true;
    let pieces = 0, paniers = 0;
    nouveaux.forEach(p => { fait[p.id] = true; pieces += p.rec.pieces || 0; paniers += p.rec.paniers || 0; });
    partie.pieces = (partie.pieces || 0) + pieces; partie.paniers = (partie.paniers || 0) + paniers;
    sauver();
    const gain = col_plus("", { pieces, paniers }) + (halos.length ? ", halo « " + halos[0] + " »" : "");
    let txt;
    if (premier && nouveaux.length > 2) txt = "🏅 Collection : tu avais déjà " + nouveaux.length + " paliers ! " + gain;
    else {
      const p = nouveaux[0], nom = p.type === "famille" ? "⭐ Famille " + p.fam.id + " complète" : p.titre;
      txt = "🏅 Palier atteint : " + nom + (nouveaux.length > 1 ? " (et " + (nouveaux.length - 1) + " autres)" : "") + " ! " + gain;
    }
    if (typeof messageTemporaire === "function") messageTemporaire(txt, 5000);
    if (typeof majEquipe === "function") { try { majEquipe(); } catch (e) { /* rien */ } }
    if (typeof k_fenetre !== "undefined" && k_fenetre && !k_ouverte && typeof k_dessinerListe === "function") k_dessinerListe();
  } catch (e) { console.error(e); }
}
function collectionPlusTard() {   // appelé quand une créature est vue / attrapée : on laisse d'abord passer le message de la capture
  clearTimeout(col_minuteur); col_minuteur = setTimeout(collectionVerifier, 1800);
}

// Le palier le plus proche à atteindre, mais seulement parmi ceux qu'on peut finir MAINTENANT (zones ouvertes) :
// d'abord ceux de la zone où l'on est, puis les autres zones ouvertes ; dans chaque groupe, le plus petit reste, puis le plus petit palier.
// Jamais une créature d'une zone encore fermée tant qu'un objectif ouvert existe (sinon, en dernier recours, l'ancien choix).
function col_acces(p, zs, ici) {   // { ok: faisable avec les zones ouvertes, ici: une des créatures à trouver vit dans la zone actuelle }
  const zonesDe = nom => zs.filter(z => z.noms.indexOf(nom) >= 0);
  const dispo = nom => { const l = zonesDe(nom); return !l.length || l.some(z => col_ouverte(z.id)); };
  const dansIci = nom => zonesDe(nom).some(z => z.id === ici && col_ouverte(z.id));
  if (p.type === "zone") return { ok: col_ouverte(p.zone), ici: p.zone === ici };
  if (p.type === "famille") { const m = p.fam.noms.filter(n => k_etat(n) < 2); return { ok: m.every(dispo), ici: m.some(dansIci) }; }
  const rest = col_creatures().filter(c => col_elementsDe(c).includes(p.el) && k_etat(c.nom) < 2 && dispo(c.nom));
  return { ok: p.cur + rest.length >= p.need, ici: rest.some(c => dansIci(c.nom)) };
}
function col_prochain() {
  const zs = k_zonesListe(), ici = k_zoneIci();
  const l = col_tout().filter(p => !col_atteint(p) && !(p.type === "famille" && p.cur < 1));
  if (!l.length) return null;
  l.forEach(p => { p.acces = col_acces(p, zs, ici); });
  const ouverts = l.filter(p => p.acces.ok);
  const liste = ouverts.length ? ouverts : l;
  liste.sort((a, b) => (b.acces.ici ? 1 : 0) - (a.acces.ici ? 1 : 0) || (a.need - a.cur) - (b.need - b.cur) || a.need - b.need);
  return liste[0];
}
function col_barre(cur, need) { return `<span class="c_bar" role="img" aria-label="${cur} sur ${need}"><i style="width:${Math.round(100 * cur / Math.max(1, need))}%"></i></span>`; }
function col_css() {
  if (document.getElementById("c_style")) return;
  const s = document.createElement("style"); s.id = "c_style";
  s.textContent = `
  .c_bar { display: inline-block; vertical-align: middle; width: 120px; max-width: 40%; height: 10px; border-radius: 6px; background: #dfe6da; overflow: hidden; }
  .c_bar i { display: block; height: 100%; background: linear-gradient(90deg, #5fb257, #2f7a2b); border-radius: 6px; }
  #c_obj { margin: 6px 16px 0; padding: 6px 10px; border-radius: 10px; background: #fff7dd; border: 2px solid #e8d38a; font-size: 14px; line-height: 1.3; flex-shrink: 0; }
  #c_obj .c_bar { width: 140px; margin-left: 6px; } #c_obj small { display: block; color: #5b4c14; font-size: 12px; }
  #c_mondes { margin: 6px 16px 0; font-size: 12px; color: #3f4f3c; flex-shrink: 0; line-height: 1.3; }
  .c_sec h3 { margin: 12px 0 6px; font-size: 17px; } .c_ligne { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 4px 0; font-size: 14px; }
  .c_ligne b { min-width: 130px; } .c_pal { border-radius: 8px; padding: 2px 8px; font-size: 12px; background: #eef2ea; color: #3f4f3c; }
  .c_pal.ok { background: #2f7a2b; color: #fff; font-weight: 700; } .c_med { background: #fff0b8; border: 1px solid #d9b73f; border-radius: 10px; padding: 1px 8px; font-size: 12px; color: #6a5a1f; font-weight: 700; }
  .c_sec h3 small { font-size: 13px; font-weight: 600; color: #3f6a3c; }
  .c_det { margin: 4px 0; border: 1px solid #dfe6da; border-radius: 10px; background: #fafcf8; } .c_det > summary { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 4px 10px; cursor: pointer; font-size: 14px; list-style: none; box-sizing: border-box; }
  .c_det > summary::-webkit-details-marker { display: none; } .c_det > summary::before { content: "\\25B8"; color: #3f6a3c; flex: none; } .c_det[open] > summary::before { content: "\\25BE"; }
  .c_det > summary:focus-visible { outline: 3px solid #e0a400; } .c_det > summary b { flex: 0 1 auto; min-width: 0; } .c_np { font-size: 12px; color: #3f4f3c; white-space: nowrap; margin-left: auto; }
  .c_zone > summary .c_bar { flex: 0 0 70px; width: 70px; } .c_corps { padding: 0 10px 6px; } .c_grand { background: #f1f6ee; } .c_grand > summary { font-size: 15px; }
  .c_pal.ok { white-space: normal; }
  @media (max-width: 600px), (max-height: 700px) { #c_obj { margin: 4px 10px 0; padding: 4px 8px; font-size: 12px; } #c_obj .c_bar { width: 90px; } #c_obj small { font-size: 11px; } .c_ligne b { min-width: 0; } }
  `;
  document.head.appendChild(s);
}
function collectionMedailles(zoneId) {
  const fait = col_fait() || {}; return COL_PAL_ZONE.filter(p => p[3].medaille && fait[col_pre() + "z:" + zoneId + ":" + p[0]]).map(p => p[3].medaille);
}
// Codeur 412 : dans les mondes 2 et 3, une ligne dit dans quel monde on est et combien de créatures on a attrapées dans les autres mondes (rien n'est perdu).
// Monde 1 : chaîne vide (rien ne change).
const COL_NOMS_MONDES = { 1: "Le monde du départ", 2: "Les îles Soleil", 3: "Les Cimes Boréales" };
function col_tr(fr, v) { try { if (typeof tr === "function") return tr(fr, v); } catch (e) { /* rien */ } return fr.replace(/\{(\w+)\}/g, (x, k) => v && v[k] != null ? v[k] : x); }
function collectionAutresMondes() {
  try {
    const m = col_monde(); if (m === 1 || !partie) return "";
    const ici = new Set(col_creatures().map(c => c.nom)), parts = [];
    [1, 2, 3].forEach(w => {
      if (w === m) return;
      const cs = CREATURES.filter(c => (c.monde || 1) === w && !ici.has(c.nom)); if (!cs.length) return;
      const a = cs.filter(c => k_etat(c.nom) === 2).length;
      parts.push(col_tr("{nom} : {a} attrapées sur {n}", { nom: col_tr(COL_NOMS_MONDES[w]), a, n: cs.length }));
    });
    return `<div id="c_mondes">🌍 <b>${col_tr(COL_NOMS_MONDES[m])}</b>${parts.length ? " · " + col_tr("Autres mondes :") + " " + parts.join(" · ") : ""}</div>`;
  } catch (e) { return ""; }
}
function collectionBandeau() {
  try {
    if (!partie) return ""; col_css();
    const autres = collectionAutresMondes();
    const p = col_prochain(); if (!p) return autres + `<div id="c_obj">🏅 <b>Tous les objectifs sont atteints !</b></div>`;
    return autres + `<div id="c_obj">🎯 <b>Prochain objectif :</b> ${p.titre} ${col_barre(p.cur, p.need)} <b>${p.cur}/${p.need}</b><small>${p.indice()} Récompense : ${col_plus("", p.rec)}${p.etoile ? " + ⭐" : ""}${p.medaille ? " + médaille « " + p.medaille + " »" : ""}${p.halo && col_haloNom(p.halo) ? " + halo « " + col_haloNom(p.halo) + " »" : ""}</small></div>`;
  } catch (e) { return ""; }
}
// Codeur 341 (évaluation 5, chantier 4) : l'onglet Objectifs tient en 2 écrans en portrait : une ligne par zone (nom, barre, « 2/4 paliers », médaille), la zone actuelle dépliée,
// les paliers déjà atteints regroupés en une seule ligne, éléments et familles dans des sections repliables (repliées au départ).
let col_ouv = {};   // ce que le joueur a ouvert / fermé (se garde tant que le jeu reste ouvert)
function col_clic(d) { col_ouv[d.dataset.c] = !d.open; }   // appelé AVANT que le navigateur bascule : l'état futur est l'inverse
function col_det(cle, ouvert, resume, corps, cls) {
  const o = cle in col_ouv ? col_ouv[cle] : ouvert;
  return `<details class="c_det ${cls || ""}" data-c="${cle}"${o ? " open" : ""}><summary onclick="col_clic(this.parentNode)">${resume}</summary><div class="c_corps">${corps}</div></details>`;
}
function col_palNom(p) { return p.cle.charAt(0) === "c" ? "attrapées " : "vues "; }
function collectionHtml() {
  try {
    col_css();
    const tout = col_tout(), ici = k_zoneIci();
    const fams = tout.filter(p => p.type === "famille"), complets = fams.filter(p => col_atteint(p)).length;
    let h = collectionBandeau().replace('id="c_obj"', 'id="c_obj" style="margin:0 0 8px"');
    const zs = k_zonesListe().filter(z => tout.some(p => p.type === "zone" && p.zone === z.id));
    const nbZ = tout.filter(p => p.type === "zone" && col_atteint(p)).length, totZ = tout.filter(p => p.type === "zone").length;
    h += `<div class="c_sec"><h3>Zones <small>${nbZ}/${totZ} paliers</small></h3>`;
    zs.forEach(z => {
      const ps = tout.filter(p => p.type === "zone" && p.zone === z.id);
      const v = z.noms.filter(x => k_etat(x) >= 1).length, faits = ps.filter(col_atteint), restes = ps.filter(p => !col_atteint(p));
      const med = collectionMedailles(z.id).map(m => `<span class="c_med">🏅 ${m}</span>`).join(" ");
      const resume = `<b>${z.id === ici ? "📍 " : ""}${z.nom}</b>${col_barre(v, z.noms.length)}<span class="c_np">${faits.length}/${ps.length} paliers</span>${med}`;
      let corps = `<div class="c_ligne"><span>${v}/${z.noms.length} vues</span></div>`;
      if (faits.length) corps += `<div class="c_ligne"><span class="c_pal ok">✓ Déjà fait : ${faits.map(p => col_palNom(p) + p.cle.slice(1) + " %").join(", ")}</span></div>`;
      if (restes.length) corps += `<div class="c_ligne">` + restes.map(p => `<span class="c_pal" title="${col_plus("", p.rec)}">${col_palNom(p)}${p.cle.slice(1)} % · ${col_plus("", p.rec)}${p.halo ? " · halo" : ""}</span>`).join(" ") + `</div>`;
      else corps += `<div class="c_ligne"><span>Zone terminée, bravo !</span></div>`;
      h += col_det("z:" + z.id, z.id === ici, resume, corps, "c_zone");
    });
    h += `</div>`;
    const els = COL_ELEMENTS.map(el => tout.filter(p => p.type === "element" && p.el === el)).filter(ps => ps.length);   // Codeur 412 : un élément sans créature dans ce monde n'a pas de ligne
    const nbE = els.reduce((n, ps) => n + ps.filter(col_atteint).length, 0), totE = els.reduce((n, ps) => n + ps.length, 0);
    let ce = "";
    els.forEach(ps => {
      const el = ps[0].el, rep = ps.find(p => !col_atteint(p));
      ce += `<div class="c_ligne"><b>${typeof pastille === "function" ? pastille(el) : el}</b>${col_barre(rep ? rep.cur : 1, rep ? rep.need : 1)} <span>${rep ? rep.cur + "/" + rep.need + " attrapées" : "tout fait !"}</span> ` +
        ps.map(p => `<span class="c_pal ${col_atteint(p) ? "ok" : ""}" title="${col_plus("", p.rec)}">${col_atteint(p) ? "✓ " : ""}${p.need}${p.medaille ? " 🏅" : ""}${p.halo ? " ✨" : ""}</span>`).join(" ") + `</div>`;
    });
    h += col_det("elements", false, `<b>Éléments</b><span class="c_np">${nbE}/${totE} paliers</span>`, ce, "c_grand");
    let cf = `<p class="k_hab_cle">Attrape toutes les formes d'une famille pour gagner son étoile (${col_plus("", COL_REC_FAMILLE)}).</p>`;
    fams.filter(p => p.cur >= 1).sort((a, b) => (col_atteint(b) - col_atteint(a)) || (b.cur / b.need - a.cur / a.need)).forEach(p => {
      cf += `<div class="c_ligne"><b>${col_atteint(p) ? "⭐ " : ""}${p.fam.id}</b>${col_barre(p.cur, p.need)} <span>${p.cur}/${p.need}</span></div>`;
    });
    h += col_det("familles", false, `<b>Familles complètes</b><span class="c_np">⭐ ${complets}/${fams.length}</span>`, cf, "c_grand");
    return h;
  } catch (e) { console.error(e); return ""; }
}

if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("collection", "Objectifs", collectionHtml, "creatures");
// Au chargement d'une sauvegarde : on attend la partie et les zones, puis on donne (une fois) les paliers déjà atteints
(function attendre() {
  col_essais++;
  try { if (partie && k_zonesListe().length) { collectionVerifier(); return; } } catch (e) { /* partie pas encore prête */ }
  if (col_essais < 40) setTimeout(attendre, 1500);
})();
