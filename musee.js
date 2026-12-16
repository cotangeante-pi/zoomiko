// musee.js : LE MUSÉE DE LA NATURE (A-FAIRE section 28, Codeur 90).
// Un petit bâtiment au village du pré. On y entre (E) et le joueur y EXPOSE ce qu'il a trouvé, dans 4 salles avec une plaque :
// la forêt et les prés, l'eau et la mer, la montagne et les terres sèches, le ciel.
// Chaque salle a 4 vitrines : un mur de PHOTOS (de l'album : on les accroche, on ne les supprime JAMAIS), les PLANTES de l'herbier
// (dans le ciel : les NUAGES reconnus), les EMPREINTES reconnues, les CRÉATURES du carnet. Une vitrine remplie = une petite récompense.
// Des visiteurs du village (les vrais habitants) commentent avec des faits vrais. Rien de magique, rien d'effrayant.
// Le musée est un intérieur léger : une fenêtre HTML (pas d'objets 3D en plus), les photos sont réduites à 120 px
// et ne sont préparées que quand on entre ; tout est lâché à la sortie.
//
// INTERFACE (globales)
//   museeBatir(V, aides)   appelée par villages.js (village du pré) : bâtiment, conservatrice, action « E »
//   ouvrirMusee()          ouvre le musée ; fermerMusee() le ferme (Échap, bouton « Sortir »)
//   museePourEssais()      petit résumé pour les tests
// DONNÉES : partie.musee = { v: { "foret.photos": [id, ...], "foret.plantes": [...], ... }, paye: { "foret.photos": true, ... }, salles: { foret: true },
//   tout: bool, visites: nombre }. Les anciennes parties n'ont rien de tout cela : créé et vérifié à l'ouverture (mu_init). Les aides commencent par mu_.
// Lit (si présents, sinon la vitrine reste vide) : albumPhotos (generique.js), HERBIER + herbierListe (herbier.js), TRACES + TR_ANIMAL + tr_carteSvg (traces.js),
//   partie.nuages.reconnus (nuages.js), partie.vues / capturees + FICHE / FICHES, VOIX (voix.js).
"use strict";
(function () {

const PIECES_VITRINE = 20, PIECES_SALLE = 60, PIECES_TOUT = 200, NB_MAX = 3;

// zonesP = zones de l'herbier, zonesT = zones des traces, elems = éléments des créatures ; faits = ce que disent les visiteurs
// petite icône SVG de nuage (nuages.js) à la place des emojis ; vide si nuages.js est absent
function mu_icNuage(id) { try { return typeof nuagesIcone === "function" ? nuagesIcone(id, 22) : ""; } catch (e) { return ""; } }
const SALLES = [
  { id: "foret", ic: "🌳", nom: "La forêt et les prés", court: "Forêt",
    plaque: "Dans la forêt et dans les prés vivent des écureuils, des chevreuils, des lièvres et des milliers d'insectes. Les arbres donnent à manger, de l'ombre et un abri. Une feuille tombée devient peu à peu de la terre riche pour les plantes.",
    zonesP: ["pré", "forêt", "champs de terre"], zonesT: ["pré", "forêt", "champs de terre"], elems: ["Plante", "Terre"],
    faits: ["Un vieux chêne peut nourrir et abriter des centaines d'espèces d'animaux : des écureuils, des geais, des insectes…",
      "Les abeilles boivent le nectar des fleurs des prés. Sans le vouloir, elles portent le pollen d'une fleur à l'autre, et les plantes font des graines.",
      "Les chevreuils sortent surtout le matin et le soir, quand c'est calme.",
      "Les feuilles mortes et les champignons font de la bonne terre pour la forêt. Rien ne se perd !"] },
  { id: "eau", ic: "🌊", nom: "L'eau et la mer", court: "Eau",
    plaque: "L'eau douce des étangs et des rivières, et l'eau salée de la mer, abritent des plantes, des insectes, des poissons et des oiseaux. Les loutres et les castors vivent au bord de l'eau, les mouettes sur les côtes.",
    zonesP: ["étang et rivière", "plage"], zonesT: ["étang et rivière"], elems: ["Eau"],
    faits: ["Les grenouilles naissent dans l'eau : ce sont d'abord des têtards, avec une queue. Plus tard, elles deviennent des grenouilles.",
      "L'eau de la mer est salée, mais celle des rivières ne l'est pas.",
      "La mer monte et descend : ce sont les marées. Il y en a en général deux par jour.",
      "La loutre a une fourrure très épaisse qui garde de l'air : cela la protège du froid de l'eau."] },
  { id: "montagne", ic: "⛰️", nom: "La montagne et les terres sèches", court: "Montagne",
    plaque: "Plus on monte en montagne, plus il fait froid. Les marmottes y dorment plusieurs mois en hiver, dans leur terrier. Les rochers, la neige, les dunes et les terres chaudes ont aussi leurs plantes et leurs animaux, adaptés au froid ou à la sécheresse.",
    zonesP: ["rochers et montagne", "hauts plateaux", "neige", "terre volcanique", "vieille mine", "falaises du vent", "dunes"],
    zonesT: ["rochers et montagne", "hauts plateaux", "neige", "terre volcanique", "vieille mine", "dunes"], elems: ["Pierre", "Feu", "Métal", "Glace"],
    faits: ["Plus on monte en montagne, plus il fait froid : tous les 100 mètres, il fait environ 0,6 degré de moins.",
      "La marmotte dort pendant plusieurs mois en hiver, serrée avec sa famille dans un terrier.",
      "Le lichen est fait d'un champignon et d'une algue minuscule qui vivent ensemble. Il pousse très lentement sur les rochers.",
      "Certains cailloux de la montagne ont des millions d'années. On les regarde, mais on les laisse à leur place."] },
  { id: "ciel", get ic() { return mu_icNuage("cumulus"); }, nom: "Le ciel", court: "Ciel",
    plaque: "Le ciel est le terrain de jeu des oiseaux : ils volent, planent et migrent. Les nuages sont faits de toutes petites gouttes d'eau (ou de cristaux de glace tout en haut). Ils changent avec le vent et la chaleur, et ils aident à deviner le temps qu'il va faire.",
    zonesP: [], zonesT: ["plage", "falaises du vent"], elems: ["Air", "Électrique"],
    faits: ["Les oiseaux migrateurs volent parfois des milliers de kilomètres. En V, ils se fatiguent moins : chacun profite de l'air brassé par celui de devant.",
      "Un nuage est fait de milliers de petites gouttes d'eau, pas de coton ni de fumée.",
      "La chouette vole presque sans bruit, grâce à ses plumes très douces. Elle peut ainsi s'approcher des souris sans qu'elles l'entendent.",
      "Un arc-en-ciel apparaît quand le soleil brille pendant qu'il pleut ailleurs. Il faut avoir le soleil dans le dos."] },
];
const NUAGES = [
  { id: "cumulus", nom: "Cumulus", fait: "Le cumulus ressemble à du chou-fleur : il se forme quand l'air chaud monte. Petit et blanc, il annonce souvent du beau temps." },
  { id: "cirrus", nom: "Cirrus", fait: "Les cirrus sont tout là-haut et faits de petits cristaux de glace. Le temps peut changer dans un jour ou deux." },
  { id: "stratus", nom: "Stratus", fait: "Le stratus est une grande couverture grise et basse. Quand il touche le sol, c'est du brouillard." },
  { id: "cumulonimbus", nom: "Cumulonimbus", fait: "Le cumulonimbus est énorme et apporte l'orage : on rentre à l'abri avec un adulte, jamais sous un arbre." },
];
const KINDS = {
  photos: { titre: "Le mur de photos", ic: "📷", vide: "Prends des photos de créatures : elles arrivent dans ton album, et tu pourras les accrocher ici." },
  plantes: { titre: "Les plantes de l'herbier", ic: "🌼", vide: "Ramasse ou photographie des plantes de cette partie du monde : elles iront dans ton herbier." },
  nuages: { titre: "Les nuages", get ic() { return mu_icNuage("cumulus"); }, vide: "Lève les yeux (« Regarder le ciel ») et reconnais des nuages." },
  empreintes: { titre: "Les empreintes", ic: "🐾", vide: "Trouve des empreintes dans la nature et reconnais-les : elles viendront ici." },
  creatures: { titre: "Les créatures du carnet", ic: "📖", vide: "Rencontre des créatures de cette sorte : celles que tu as vues sont dans ton carnet." },
};
const ORDRE = (s) => (s.id === "ciel" ? ["photos", "nuages", "empreintes", "creatures"] : ["photos", "plantes", "empreintes", "creatures"]);

let mu_V = null;       // le village du pré (ses habitants passent au musée : noms lus à l'ouverture)
let mu_batie = false;

// ---------- petits outils ----------
function mu_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function mu_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function mu_esc(t) { return String(t === undefined || t === null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function mu_etat() { try { return etat; } catch (e) { return "pre"; } }
function mu_setEtat(v) { try { etat = v; } catch (e) { /* pas de variable etat */ } }
function mu_cle(s, k) { return s.id + "." + k; }

function mu_init() {   // crée ou répare partie.musee
  const p = mu_partie(); if (!p) return null;
  let m = p.musee;
  if (!m || typeof m !== "object" || Array.isArray(m)) m = p.musee = {};
  const v = {}, paye = {}, salles = {};
  for (const s of SALLES) {
    for (const k of ORDRE(s)) {
      const c = mu_cle(s, k);
      const l = m.v && Array.isArray(m.v[c]) ? m.v[c].filter((x, i, a) => (typeof x === "string" || typeof x === "number") && a.indexOf(x) === i) : [];
      v[c] = l.slice(0, NB_MAX).map(String);
      if (m.paye && m.paye[c]) paye[c] = true;
    }
    if (m.salles && m.salles[s.id]) salles[s.id] = true;
  }
  m.v = v; m.paye = paye; m.salles = salles; m.tout = !!m.tout;
  m.visites = Math.max(0, Math.floor(+m.visites || 0));
  return m;
}
function mu_plein(s, k) { return mu_totalPossible(s, k) >= 1 ? Math.min(NB_MAX, mu_totalPossible(s, k)) : NB_MAX; }

// ---------- ce que le joueur a trouvé, par salle ----------
function mu_album() { try { return typeof albumPhotos === "function" ? albumPhotos() : []; } catch (e) { return []; } }
function mu_liste(o) { if (Array.isArray(o)) return o.slice(); return o && typeof o === "object" ? Object.keys(o).filter(k => o[k]) : []; }
function mu_elems(nom) { try { const f = FICHE[nom]; return f.elements || [f.element]; } catch (e) { return []; } }
function mu_anecdote(nom) {
  try {
    const f = FICHE[nom];
    if (f.stade >= 2) { const g = FICHES[formeDeBase(f.nom)]; return (g && g.grande && g.grande.anecdote) || ""; }
    return (FICHES[nom] && FICHES[nom].anecdote) || "";
  } catch (e) { return ""; }
}
function mu_pastille(nom) {
  const el = mu_elems(nom)[0]; let c = "#8a9a8a";
  try { const n = COULEUR[el]; if (typeof n === "number") c = "#" + n.toString(16).padStart(6, "0"); } catch (e) { /* gris */ }
  return `<svg viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="${mu_esc(nom)}"><circle cx="24" cy="24" r="19" fill="${c}"/><circle cx="24" cy="24" r="19" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><text x="24" y="31" text-anchor="middle" font-size="22" font-family="sans-serif" fill="#fff">${mu_esc(String(nom).charAt(0))}</text></svg>`;
}
// tout ce qui existe pour une vitrine (trouvé ou pas) : sert à savoir combien de places il faut
function mu_totalPossible(s, k) {
  try {
    if (k === "photos") return NB_MAX;
    if (k === "nuages") return NUAGES.length;
    if (k === "plantes") return (typeof HERBIER !== "undefined" ? HERBIER : []).filter(pl => s.zonesP.includes(pl.zone)).length;
    if (k === "empreintes") return (typeof TRACES !== "undefined" ? TRACES : []).filter(t => s.zonesT.includes(t.zone)).length;
  } catch (e) { /* ok */ }
  return NB_MAX;
}
// les objets que le joueur possède pour cette vitrine : { id, nom, svg, fait }
function mu_trouves(s, k) {
  const p = mu_partie(); if (!p) return [];
  const sortie = [];
  try {
    if (k === "photos") {
      for (const ph of mu_album()) sortie.push({ id: String(ph.id), nom: ph.nom || "Photo", sous: ph.lieu || "", photo: true, fait: "" });
    } else if (k === "plantes" && typeof HERBIER !== "undefined") {
      const l = typeof herbierListe === "function" ? herbierListe(p) : {};
      for (const pl of HERBIER) if (s.zonesP.includes(pl.zone) && l[pl.id]) sortie.push({ id: pl.id, nom: pl.nom, svg: typeof hb_svg === "function" ? hb_svg(pl) : "", fait: pl.fait || "" });
    } else if (k === "nuages") {
      const r = p.nuages && p.nuages.reconnus && typeof p.nuages.reconnus === "object" ? p.nuages.reconnus : {};
      for (const n of NUAGES) if (r[n.id]) sortie.push({ id: n.id, nom: n.nom, svg: typeof nuagesIcone === "function" ? nuagesIcone(n.id, 56) : "", fait: n.fait });
    } else if (k === "empreintes" && typeof TRACES !== "undefined") {
      const l = p.traces && typeof p.traces === "object" && !Array.isArray(p.traces) ? p.traces : {};
      for (const t of TRACES) if (s.zonesT.includes(t.zone) && l[t.id] >= 1) {
        const a = typeof TR_ANIMAL !== "undefined" ? TR_ANIMAL[t.animal] : null;
        sortie.push({ id: t.id, nom: "Empreinte : " + (a ? a.nom.toLowerCase() : t.animal), svg: a && typeof tr_carteSvg === "function" ? tr_carteSvg(a, 48) : "", fait: a ? a.fait || "" : "" });
      }
    } else if (k === "creatures") {
      const vues = mu_liste(p.vues), cap = p.capturees ? mu_liste(p.capturees) : [];
      const noms = vues.filter(n => { try { return FICHE[n] && mu_elems(n).some(e => s.elems.includes(e)); } catch (e) { return false; } });
      noms.sort((a, b) => (cap.includes(b) ? 1 : 0) - (cap.includes(a) ? 1 : 0) || a.localeCompare(b, "fr"));
      for (const n of noms) sortie.push({ id: n, nom: n, svg: mu_pastille(n), creature: true, fait: mu_anecdote(n), sous: cap.includes(n) ? "capturée" : "vue" });
    }
  } catch (e) { /* une vitrine abîmée ne bloque pas le musée */ }
  return sortie;
}
function mu_photoSet() { const m = mu_init(), s = new Set(); if (m) for (const sa of SALLES) for (const id of m.v[mu_cle(sa, "photos")]) s.add(id); return s; }
function mu_exposes(s, k) {   // les objets exposés (dans l'ordre où on les a posés), sans ceux qui n'existent plus (photo remplacée dans l'album)
  const m = mu_init(); if (!m) return [];
  const tous = mu_trouves(s, k), res = [];
  for (const id of m.v[mu_cle(s, k)]) { const o = tous.find(x => x.id === id); if (o) res.push(o); }
  return res;
}

// ---------- les récompenses ----------
function mu_don(texte, pieces, objets) {
  const p = mu_partie(); if (!p) return;
  p.pieces = (p.pieces || 0) + pieces;
  if (objets) { if (!p.objets) p.objets = {}; for (const o of Object.keys(objets)) p.objets[o] = (p.objets[o] || 0) + objets[o]; }
  mu_sauf(() => compter(p, "piecesGagnees", pieces));
  mu_sauf(() => sonEffet("piece"));
  mu_sauf(() => ajouterAuJournal(texte));
}
function mu_verifier() {   // appelée après chaque changement : paye les vitrines remplies, les salles complètes, le musée complet
  const m = mu_init(); if (!m) return "";
  const msgs = [];
  for (const s of SALLES) {
    for (const k of ORDRE(s)) {
      const c = mu_cle(s, k);
      if (!m.paye[c] && mu_exposes(s, k).length >= mu_plein(s, k)) {
        m.paye[c] = true; mu_don(`Musée de la nature : la vitrine « ${KINDS[k].titre} » (${s.court}) est remplie.`, PIECES_VITRINE);
        msgs.push(`Vitrine remplie : « ${KINDS[k].titre} » ! +${PIECES_VITRINE} pièces.`);
      }
    }
    if (!m.salles[s.id] && ORDRE(s).every(k => m.paye[mu_cle(s, k)])) {
      m.salles[s.id] = true; mu_don(`Musée de la nature : la salle « ${s.nom} » est complète.`, PIECES_SALLE, { panierBon: 1 });
      msgs.push(`La salle « ${s.nom} » est complète ! +${PIECES_SALLE} pièces et un Bon panier.`);
    }
  }
  if (!m.tout && SALLES.every(s => m.salles[s.id])) {
    m.tout = true; mu_don("Musée de la nature : les quatre salles sont complètes !", PIECES_TOUT, { panierTresBon: 2 });
    msgs.push(`Le musée est complet, bravo ! +${PIECES_TOUT} pièces et 2 Très bons paniers.`);
  }
  if (msgs.length) mu_sauf(() => sauver());
  return msgs.join(" ");
}

// ---------- les visiteurs ----------
function mu_nomsVisiteurs() {   // les habitants du village (sauf la conservatrice et les commerçants) ; à défaut, des visiteurs sans nom
  let l = [];
  try { l = mu_V.pnjs.map(o => o.nom).filter(n => n && !/^(L'|Mamie|Monsieur|Iris)/.test(n)); } catch (e) { l = []; }
  return l.length ? l : ["Un visiteur", "Une visiteuse", "Un voisin"];
}
function mu_visiteurs(s) {   // 3 visiteurs du village et ce qu'ils disent : d'abord une réaction à ce qui est exposé, puis un fait de la salle
  const m = mu_init(); const noms = mu_nomsVisiteurs();
  const dits = [];
  for (const k of ORDRE(s)) for (const o of mu_exposes(s, k)) if (o.fait && !o.photo) dits.push(o);
  const v0 = (m ? m.visites : 0) + SALLES.indexOf(s) * 2, res = [];
  for (let i = 0; i < 3; i++) {
    const nom = noms[(v0 + i * 2) % noms.length];
    if (i < 2 && dits.length) {
      const o = dits[(v0 + i) % dits.length];
      res.push({ nom, texte: `Oh, regarde : ${o.nom.charAt(0).toLowerCase() + o.nom.slice(1)} ! ${o.fait}` });
    } else res.push({ nom, texte: s.faits[(v0 + i) % s.faits.length] });
  }
  if (new Set(res.map(r => r.nom)).size < res.length) res.forEach((r, i) => { r.nom = noms[(v0 + i) % noms.length]; });
  return res;
}

// ---------- la fenêtre ----------
let mu_fond = null, mu_ui = null, mu_cache = {}, mu_pass = false;

function mu_css() {
  if (document.getElementById("mu_css")) return;
  const st = document.createElement("style"); st.id = "mu_css";
  st.textContent =
    "#mu_fond{position:fixed;inset:0;background:rgba(15,25,15,.62);z-index:52;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f}" +
    "#mu_boite{background:#fbf8ef;border-radius:18px;width:min(940px,100%);max-height:100%;display:flex;flex-direction:column;box-shadow:0 8px 30px rgba(0,0,0,.4);overflow:hidden}" +
    ".mu_haut{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #e3dcc6;flex-wrap:wrap}.mu_haut h2{margin:0;font-size:20px;flex:1;min-width:190px}" +
    ".mu_pc{background:#e2b23a;border-radius:10px;padding:3px 10px;font-weight:700;font-size:14px}" +
    ".mu_b{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:8px 14px;cursor:pointer;min-height:40px}.mu_b:hover,.mu_b:focus{background:#256321;outline:2px solid #1d4d1a;outline-offset:1px}.mu_b.gris{background:#6d7a6b}.mu_b.pt{padding:4px 10px;min-height:32px;font-size:13px}" +
    ".mu_ong{display:flex;gap:6px;padding:8px 14px 0;flex-wrap:wrap}.mu_o{border:2px solid #cfc7aa;border-radius:10px;padding:6px 12px;background:#fff;font:inherit;font-weight:600;color:#1f2a1f;cursor:pointer;min-height:40px}.mu_o.on{background:#2f7a2b;border-color:#2f7a2b;color:#fff}.mu_o:focus{outline:2px solid #1d4d1a;outline-offset:1px}" +
    "#mu_corps{overflow:auto;padding:10px 14px 14px;outline:none}" +
    ".mu_acc{background:#fff6d8;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:15px;line-height:1.4}" +
    ".mu_msg{background:#e3f5dc;border:2px solid #2f7a2b;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-weight:600}" +
    ".mu_plaque{background:linear-gradient(#a98a4a,#8a6f36);color:#fff8e0;border-radius:10px;padding:10px 14px;margin:0 0 10px;box-shadow:inset 0 0 0 3px rgba(255,240,190,.45)}.mu_plaque h3{margin:0 0 4px;font-size:19px}.mu_plaque p{margin:0;font-size:15px;line-height:1.45}" +
    ".mu_tv{margin:14px 0 6px;font-size:16px}.mu_vis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}.mu_v{background:#fff;border:2px solid #e3dcc6;border-radius:12px;padding:6px 10px;font-size:14px;line-height:1.4}.mu_v b{display:block;color:#3f6a3c}" +
    ".mu_grille{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".mu_vit{background:#fff;border:2px solid #cfc7aa;border-radius:12px;padding:8px 10px}.mu_vit.ok{border-color:#2f7a2b;background:#f3faee}.mu_vit h4{margin:0 0 6px;font-size:16px}.mu_vit h4 small{font-weight:600;font-size:12px;color:#3f6a3c;margin-left:6px}" +
    ".mu_slots{display:flex;gap:6px;flex-wrap:wrap}.mu_slot{width:104px;min-height:112px;border:2px dashed #cfc7aa;border-radius:10px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:12px;line-height:1.25;gap:3px;background:#fbf8ef}" +
    ".mu_slot.plein{border-style:solid;border-color:#a98a4a;background:#fffdf4;justify-content:flex-start}.mu_slot svg{max-width:100%}.mu_slot img{width:92px;height:64px;object-fit:cover;border-radius:6px;background:#dde3d6}.mu_slot img.mu_por,.mu_c img.mu_por{width:76px;height:76px;object-fit:contain;background:#e9eee0;border-radius:50%}" +
    ".mu_pick{margin-top:8px;border-top:1px solid #e3dcc6;padding-top:6px;max-height:230px;overflow:auto}.mu_pick p{margin:4px 0;font-size:14px}.mu_pl{display:flex;gap:6px;flex-wrap:wrap}" +
    ".mu_c{border:2px solid #cfc7aa;border-radius:10px;background:#fff;font:inherit;font-size:12px;color:#1f2a1f;cursor:pointer;padding:4px;width:100px;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:40px}.mu_c:hover,.mu_c:focus{border-color:#2f7a2b;outline:2px solid #2f7a2b}.mu_c img{width:92px;height:64px;object-fit:cover;border-radius:6px;background:#dde3d6}" +
    "@media (max-width:640px){.mu_grille,.mu_vis{grid-template-columns:1fr}#mu_fond{padding:0}#mu_boite{border-radius:0;width:100%;height:100%}.mu_slot{width:96px}}";
  document.head.appendChild(st);
}

function mu_miniature(id, cb) {   // photo réduite (120 px de large) gardée en mémoire seulement pendant la visite
  if (mu_cache[id]) { cb(mu_cache[id]); return; }
  const ph = mu_album().find(x => String(x.id) === String(id)); if (!ph) return;
  const im = new Image();
  im.onload = function () {
    try {
      const c = document.createElement("canvas"), w = 120, h = Math.max(1, Math.round(120 * im.height / im.width));
      c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h);
      mu_cache[id] = c.toDataURL("image/jpeg", 0.6); im.onload = null; im.src = "";
      if (mu_fond) cb(mu_cache[id]);
    } catch (e) { /* pas de miniature */ }
  };
  im.src = ph.img;
}
// Portrait d'une créature : petite vignette 3D (96 px) rendue UNE fois par créature, gardée en cache, avec un seul petit rendu hors écran réutilisé
// (lâché à la sortie du musée). Si le modèle ne peut pas être fait, on garde la pastille.
let mu_vign = {}, mu_rend = null, mu_rendCv = null, mu_rendEchec = false;
function mu_portrait(nom) {
  if (mu_vign[nom] !== undefined) return mu_vign[nom];
  let url = null;
  try {
    if (!mu_rendEchec && typeof modele === "function" && typeof THREE !== "undefined") {
      if (!mu_rend) {
        mu_rendCv = document.createElement("canvas"); mu_rendCv.width = mu_rendCv.height = 96;
        mu_rend = new THREE.WebGLRenderer({ canvas: mu_rendCv, alpha: true, antialias: true, preserveDrawingBuffer: true });
        mu_rend.setPixelRatio(1); mu_rend.setSize(96, 96, false); mu_rend.setClearColor(0x000000, 0);
      }
      const c = (typeof CREATURES !== "undefined" ? CREATURES.find(x => x.nom === nom) : null) || {};
      const g = modele(nom, c.accessoire ? { accessoire: c.accessoire } : {});
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xffffff, 0x667766, 1.0));
      const d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(3, 5, 4); sc.add(d);
      sc.add(g); g.rotation.y = -0.6;
      const bx = new THREE.Box3().setFromObject(g), sz = bx.getSize(new THREE.Vector3()), ct = bx.getCenter(new THREE.Vector3());
      const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100), ray = Math.max(sz.x, sz.y, sz.z) * 1.15 + 0.3;
      cam.position.set(ct.x + ray * 1.2, ct.y + ray * 0.35, ct.z + ray * 1.9); cam.lookAt(ct);
      mu_rend.render(sc, cam);
      url = mu_rendCv.toDataURL("image/png");
      sc.remove(g);
    }
  } catch (e) { url = null; mu_rendEchec = true; }
  mu_vign[nom] = url;
  return url;
}
function mu_lacherRendu() {
  try { if (mu_rend) { mu_rend.dispose(); try { mu_rend.forceContextLoss(); } catch (e) { /* rien */ } } } catch (e) { /* rien */ }
  mu_rend = null; mu_rendCv = null;
}
function mu_vignette(o) {
  if (o.creature) { const u = mu_portrait(o.id); if (u) return `<img class="mu_por" alt="${mu_esc(o.nom)}" src="${u}" width="80" height="80">`; }
  if (o.photo) return `<img alt="Photo : ${mu_esc(o.nom)}" data-mph="${mu_esc(o.id)}" width="92" height="64">`;
  return o.svg || "";
}

function mu_dessiner() {
  if (!mu_fond) return;
  const m = mu_init(), p = mu_partie(); if (!m || !p) return;
  const s = SALLES[mu_ui.salle];
  const nbV = SALLES.reduce((a, x) => a + ORDRE(x).filter(k => m.paye[mu_cle(x, k)]).length, 0);
  let h = `<div class="mu_haut"><h2>🏛️ Le musée de la nature</h2><span class="mu_pc">${p.pieces || 0} pièces</span><button type="button" class="mu_b gris" data-a="fermer" data-f="fermer">Sortir du musée</button></div>`;
  h += `<div class="mu_ong" role="tablist" aria-label="Les salles">` + SALLES.map((x, i) => {
    const n = ORDRE(x).filter(k => m.paye[mu_cle(x, k)]).length;
    return `<button type="button" role="tab" class="mu_o ${i === mu_ui.salle ? "on" : ""}" aria-selected="${i === mu_ui.salle}" data-a="salle" data-i="${i}" data-f="o${i}">${x.ic} ${x.court} ${n}/4</button>`;
  }).join("") + `</div><div id="mu_corps" tabindex="-1">`;
  if (mu_ui.msg) h += `<div class="mu_msg" role="status" aria-live="polite">${mu_esc(mu_ui.msg)}</div>`;
  else h += `<div class="mu_acc" role="status" aria-live="polite"><b>Iris, la conservatrice :</b> « Bienvenue ! Ici, on expose ce qu'on a trouvé, sans rien prendre à la nature. Chaque vitrine remplie donne une petite récompense. » (${nbV} / ${SALLES.length * 4} vitrines remplies${m.tout ? ", musée complet !" : ""})</div>`;
  h += `<div class="mu_plaque" id="mu_plaque"><h3>${s.ic} ${mu_esc(s.nom)}</h3><p>${mu_esc(s.plaque)}</p><p style="margin-top:6px"><button type="button" class="mu_b" data-a="ecouter" data-f="ecouter">🔊 Écouter la salle</button></p></div><div class="mu_grille">`;
  const vis = mu_visiteurs(s); mu_ui.vis = vis;
  const accroches = mu_photoSet();
  for (const k of ORDRE(s)) {
    const c = mu_cle(s, k), plein = mu_plein(s, k), ex = mu_exposes(s, k), ok = !!m.paye[c];
    h += `<section class="mu_vit ${ok ? "ok" : ""}" aria-label="${mu_esc(KINDS[k].titre)}"><h4>${KINDS[k].ic} ${KINDS[k].titre}<small>${ex.length} / ${plein}${ok ? " · récompense reçue ✓" : ` · ${PIECES_VITRINE} pièces`}</small></h4><div class="mu_slots">`;
    for (let i = 0; i < plein; i++) {
      const o = ex[i];
      if (o) h += `<div class="mu_slot plein">${mu_vignette(o)}<span>${mu_esc(o.nom)}</span><button type="button" class="mu_b gris pt" data-a="retirer" data-k="${k}" data-id="${mu_esc(o.id)}" data-f="r-${k}-${i}" aria-label="Retirer de la vitrine : ${mu_esc(o.nom)}">Retirer</button></div>`;
      else if (i === ex.length) h += `<div class="mu_slot"><button type="button" class="mu_b pt" data-a="ajout" data-k="${k}" data-f="a-${k}" aria-expanded="${mu_ui.pick === k}">+ Ajouter</button></div>`;
      else h += `<div class="mu_slot" aria-hidden="true"><span>vide</span></div>`;
    }
    h += `</div>`;
    if (mu_ui.pick === k && ex.length < plein) {
      const libres = mu_trouves(s, k).filter(o => !ex.some(e => e.id === o.id) && !(k === "photos" && accroches.has(o.id)));
      h += `<div class="mu_pick" role="group" aria-label="Choisis un objet">`;
      if (!libres.length) h += `<p>${mu_trouves(s, k).length ? "Tout ce que tu as trouvé ici est déjà exposé." : mu_esc(KINDS[k].vide)}${k === "photos" && mu_trouves(s, k).length ? " (Une photo ne peut être accrochée qu'une fois.)" : ""}</p>`;
      else { h += `<p>Choisis ce que tu veux exposer :</p><div class="mu_pl">` + libres.map((o, i) => `<button type="button" class="mu_c" data-a="choisir" data-k="${k}" data-id="${mu_esc(o.id)}" data-f="c-${k}-${i}">${mu_vignette(o)}<b>${mu_esc(o.nom)}</b>${o.sous ? `<span>${mu_esc(o.sous)}</span>` : ""}</button>`).join("") + `</div>`; }
      h += `<p><button type="button" class="mu_b gris pt" data-a="ajout" data-k="${k}" data-f="a-${k}">Fermer la liste</button></p></div>`;
    }
    h += `</section>`;
  }
  h += `</div><h3 class="mu_tv">Les visiteurs regardent les vitrines</h3><div class="mu_vis">` + vis.map(v => `<div class="mu_v"><b>${mu_esc(v.nom)} dit :</b>« ${mu_esc(v.texte)} »</div>`).join("") + `</div></div>`;
  mu_fond.firstChild.innerHTML = h;
  mu_fond.querySelectorAll("img[data-mph]").forEach(im => mu_miniature(im.getAttribute("data-mph"), url => { im.src = url; }));
  const cible = mu_ui.focus && mu_fond.querySelector(`[data-f="${mu_ui.focus}"]`);
  mu_ui.focus = null;
  if (cible) cible.focus();
  const lp = mu_fond.querySelector(".mu_pick"); if (lp && lp.scrollIntoView) mu_sauf(() => lp.scrollIntoView({ block: "nearest" }));
}
function mu_texteSalle() { const s = SALLES[mu_ui.salle]; return s.nom + ". " + s.plaque + " " + (mu_ui.vis || []).map(v => v.nom + " dit : " + v.texte).join(" "); }
function mu_lire(force) { mu_sauf(() => VOIX.lire(mu_texteSalle(), { origine: "musee", force: !!force })); }

function mu_clic(e) {
  const b = e.target.closest && e.target.closest("[data-a]"); if (!b || !mu_fond) return;
  const a = b.getAttribute("data-a"), m = mu_init(); if (!m) return;
  if (a === "fermer") { fermerMusee(); return; }
  if (a === "salle") { mu_ui.salle = +b.getAttribute("data-i") || 0; mu_ui.pick = null; mu_ui.msg = ""; mu_ui.focus = "o" + mu_ui.salle; mu_dessiner(); mu_lire(false); return; }
  if (a === "ecouter") { mu_lire(true); return; }
  const s = SALLES[mu_ui.salle], k = b.getAttribute("data-k"), c = mu_cle(s, k);
  if (a === "ajout") { mu_ui.pick = mu_ui.pick === k ? null : k; mu_ui.focus = "a-" + k; mu_ui.msg = ""; mu_dessiner(); return; }
  if (a === "choisir") {
    const id = b.getAttribute("data-id");
    if (!m.v[c] || m.v[c].length >= mu_plein(s, k) || m.v[c].includes(id) || !mu_trouves(s, k).some(o => o.id === id)) return;
    if (k === "photos" && mu_photoSet().has(id)) return;
    m.v[c].push(id);
    const o = mu_trouves(s, k).find(x => x.id === id);
    mu_ui.msg = mu_verifier(); mu_ui.pick = m.v[c].length >= mu_plein(s, k) ? null : k;
    mu_ui.focus = mu_ui.pick ? "a-" + k : "r-" + k + "-" + (m.v[c].length - 1);
    mu_sauf(() => sauver()); mu_dessiner();
    if (o && o.fait && !mu_ui.msg) mu_ui.vis && mu_sauf(() => VOIX.lire(o.nom + ". " + o.fait, { origine: "musee" }));
    if (mu_ui.msg) mu_sauf(() => VOIX.lire(mu_ui.msg, { origine: "musee" }));
    return;
  }
  if (a === "retirer") {   // l'objet revient dans sa collection : rien n'est supprimé (la photo reste dans l'album)
    const id = b.getAttribute("data-id");
    m.v[c] = m.v[c].filter(x => x !== id); mu_ui.msg = ""; mu_ui.focus = "a-" + k; mu_sauf(() => sauver()); mu_dessiner();
  }
}
function mu_touche(e) {
  if (!mu_fond) return;
  if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); e.stopPropagation(); fermerMusee(); return; }
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target && e.target.getAttribute && e.target.getAttribute("role") === "tab") {
    e.preventDefault(); e.stopPropagation();
    mu_ui.salle = (mu_ui.salle + (e.key === "ArrowRight" ? 1 : SALLES.length - 1)) % SALLES.length; mu_ui.pick = null; mu_ui.msg = ""; mu_ui.focus = "o" + mu_ui.salle; mu_dessiner(); mu_lire(false); return;
  }
  e.stopPropagation();   // le jeu derrière ne bouge pas pendant la visite
}

function ouvrirMusee() {
  const p = mu_partie(); if (!p || mu_fond) return;
  const e = mu_etat(); if (e !== "pre") return;
  const m = mu_init(); if (!m) return;
  mu_css();
  m.visites++;
  mu_ui = { salle: 0, pick: null, msg: "", focus: "ecouter", vis: [] };
  mu_cache = {};
  mu_fond = document.createElement("div"); mu_fond.id = "mu_fond";
  const b = document.createElement("div"); b.id = "mu_boite"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Le musée de la nature");
  mu_fond.appendChild(b); document.body.appendChild(mu_fond);
  mu_fond.addEventListener("click", mu_clic);
  window.addEventListener("keydown", mu_touche, true); window.addEventListener("keyup", mu_toucheHaut, true);
  mu_setEtat("village"); mu_pass = true;
  mu_sauf(() => ajouterAuJournal("Tu es entré dans le musée de la nature."));
  mu_dessiner(); mu_lire(false);
}
function mu_toucheHaut(e) { if (mu_fond) e.stopPropagation(); }
function fermerMusee() {
  if (!mu_fond) return;
  mu_sauf(() => VOIX.arreterOrigine("musee"));
  window.removeEventListener("keydown", mu_touche, true); window.removeEventListener("keyup", mu_toucheHaut, true);
  mu_fond.remove(); mu_fond = null; mu_cache = {}; mu_lacherRendu(); mu_ui = null;
  if (mu_pass && mu_etat() === "village") mu_setEtat("pre");
  mu_pass = false;
  mu_sauf(() => sauver());
}

// ---------- le bâtiment (appelée par villages.js, village du pré) ----------
function museeBatir(V, A) {
  if (mu_batie || !V || !A) return; mu_batie = true;
  const { poser, mesh, BOITE, CYL, SPH, PRISME, creerTexteSprite, action, ajouterPnj, geo } = A;
  const bat = poser(9, 11.5, g => {
    A.murs(g, 5, 4.4, 3.2, 0xefe6d0, 0x2f7a5a, "pignon");
    for (const s of [-1, 1]) mesh(CYL(0.16, 0.16, 3.0, 8), 0xf8f3e4, s * 1.9, 1.5, 2.45, g, true);   // deux colonnes devant
    mesh(BOITE(5.2, 0.18, 0.9), 0xd8cfb4, 0, 3.1, 2.45, g, true);                                     // linteau
    mesh(BOITE(5.4, 0.2, 5), 0xc9bf9f, 0, 0.1, 0, g);                                                  // socle
    mesh(SPH(0.3, 8, 6), 0x3a9a4a, -1.1, 0.5, 2.9, g); mesh(SPH(0.3, 8, 6), 0xe0507a, 1.1, 0.5, 2.9, g);   // deux petits buissons
    const plan = new THREE.Mesh(geo("plan-musee", () => new THREE.PlaneGeometry(2.6, 0.55)), new THREE.MeshBasicMaterial({ map: creerTexteSprite("MUSÉE NATURE", "#f3e2b8", "#2a4a2a") }));
    plan.position.set(0, 2.78, 2.58); g.add(plan);
  }, 5, 4.4);
  const cons = ajouterPnj("Iris la conservatrice", bat.porte.x + 1.6, bat.porte.z, { robe: true, corps: 0x2f7a5a, chapeau: "rien" }, false, "musee");
  cons.regard = true;
  mu_V = V;
  action(() => ({ x: V.vil.x + bat.porte.x, z: V.vil.z + bat.porte.z }), "Appuie sur E pour entrer dans le musée de la nature", () => ouvrirMusee(), 3.8);
  V.museePorte = () => ({ x: V.vil.x + bat.porte.x, z: V.vil.z + bat.porte.z });
  window.museePorte = V.museePorte;
}
function museePourEssais() {
  const m = mu_init();
  return { ouvert: !!mu_fond, batie: mu_batie, noms: mu_nomsVisiteurs(), musee: m ? JSON.parse(JSON.stringify(m)) : null, salles: SALLES.map(s => s.id), plein: SALLES.map(s => ORDRE(s).map(k => k + ":" + mu_plein(s, k))) };
}

window.museeBatir = museeBatir;
window.ouvrirMusee = ouvrirMusee;
window.fermerMusee = fermerMusee;
window.museePourEssais = museePourEssais;
})();
