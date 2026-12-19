// missions.js : « Mission rapide », une petite mission de 3 à 5 minutes tirée au hasard (A-FAIRE : sessions courtes pour Poki).
// Interface :
//   ouvrirDefiDuJour()           fenêtre « Défi du jour » (menu) : mission plus longue tirée avec la date réelle, une fois par jour, série gentille (fin du fichier)
//   ouvrirMission()              fenêtre (menu « Mission rapide ») : propose une mission (Accepter / Une autre) ou montre celle en cours (Abandonner)
//   evenementMission(type, d)    appelé par le jeu quand quelque chose arrive : "capture" {nom}, "combat" {zone}, "photo" {nom}, "objet",
//                                "peche", "fruits" {n}, "dresseur", "course"
//   majMission(dt)               chaque image : chrono discret et indication de distance de l'objet caché
//   initMission()                crée le cadre en haut de l'écran et reprend la mission sauvegardée (partie.mission)
// Données : partie.mission = { type, texte, but, fait, ecoule (s), param, vus, recompense: {pieces, objet} } ; partie.missionsFaites (nombre).
// Aucun échec : pas de temps limite, on peut abandonner quand on veut. Récompense : des pièces, parfois un objet.
"use strict";

const MI_OBJETS = [["soinPetit", "un Petit soin"], ["panierBon", "un Bon panier"], ["fruit", "un Fruit"]];
const MI_TYPES = {
  "capture-element": { poids: 2, coef: 1.4 }, "capture-n": { poids: 2, coef: 1.2 }, "combats-zone": { poids: 2, coef: 1.3 }, "photo": { poids: 2, coef: 0.9 },
  "objet": { poids: 2, coef: 0.8 }, "peche": { poids: 2, coef: 1.0 }, "fruits": { poids: 2, coef: 0.9 }, "dresseur": { poids: 2, coef: 1.3 }, "course": { poids: 2, coef: 1.0 },
  "trace-n": { poids: 2, coef: 1.0 }, "trace-net": { poids: 2, coef: 1.1 }, "piste": { poids: 2, coef: 1.3 },   // pistes (Codeur 87)
};
let mi_t0 = 0, mi_etat = null, mi_proposee = null, mi_cadre = null, mi_chrono = 0, mi_fin = 0, mi_distObjet = null, mi_tDist = 0;

function mi_niveau() { try { const e = partie.equipe; return e.reduce((s, c) => s + c.niv, 0) / e.length; } catch (e) { return 5; } }
let mi_alea = Math.random;   // remplacé un instant par un tirage fixé par la date pour le défi du jour
function mi_choix(l) { return l[Math.floor(mi_alea() * l.length)]; }
// zones déjà visitées (et pas trop fortes pour le niveau) : [{ nom (monde), nomLong (regles), element, niveaux }]
function mi_monde() { try { const n = window.MONDES && MONDES.actif && MONDES.actif(); return n === 2 || n === 3 ? n : 1; } catch (e) { return 1; } }   // Codeur 412
function mi_zones() {
  const niv = mi_niveau(), vis = (partie.stats && partie.stats.zonesVisitees) || [], r = [];
  monde.zones.forEach((z, i) => {
    const long = typeof ZONES !== "undefined" ? ZONES[i] : null;
    if (z.nom !== "pré" && !(long && vis.includes(long))) return;
    if (z.niveaux[0] > niv + 6) return;
    r.push({ nom: z.nom, nomLong: long || z.nom, element: z.element, niveaux: z.niveaux });
  });
  if (!r.length && mi_monde() > 1 && monde.zones.length) { const z = monde.zones[0]; return [{ nom: z.nom, nomLong: (typeof ZONES !== "undefined" && ZONES[0]) || z.nom, element: z.element, niveaux: z.niveaux }]; }   // Codeur 412 : monde 2 ou 3 : la première zone du monde (pas « le pré »)
  return r.length ? r : [{ nom: "pré", nomLong: "Le pré", element: "Plante", niveaux: [2, 6] }];
}
function mi_aLEau() { return mi_zones().some(z => z.nom === "étang et rivière" || z.nom === "plage") || (partie.stats.zonesVisitees || []).includes("La neige"); }
function mi_activiteCachee(type) { return typeof ACTIVITES_VISIBLES !== "undefined" && !ACTIVITES_VISIBLES && (type === "trace-n" || type === "trace-net" || type === "piste"); }   // Codeur 263 : pistes d'animaux = traces.js (caché)
function mi_tracesRestantes() { try { return typeof tracesNb === "function" ? NB_TRACES - tracesNb(partie) : 0; } catch (e) { return 0; } }   // traces d'animaux pas encore reconnues (traces.js)
function mi_objetsRestants() { try { return typeof etatExploration === "function" ? etatExploration().liste.filter(o => !o.pris) : []; } catch (e) { return []; } }

// crée une proposition de mission, sans l'accepter
function mi_creer(exclure, defi) {
  const zones = mi_zones(), niv = mi_niveau();
  const types = Object.keys(MI_TYPES).filter(t => {
    if (t === exclure) return false;
    if (typeof enBalade === "function" && enBalade() && ["capture-element", "capture-n", "combats-zone", "dresseur"].includes(t)) return false;   // balade tranquille : ni combat ni capture
    if (mi_monde() > 1) {   // Codeur 412 : mondes 2 et 3 : seulement ce qui existe dans ce monde (pas de pêche, de course du pré ni de cueillette dans les arbres fruitiers)
      if (t === "peche" || t === "course" || t === "fruits") return false;
    }
    if (t === "peche") return mi_aLEau();
    if (t === "objet") return mi_objetsRestants().length > 0;
    if (t === "trace-n" || t === "trace-net" || t === "piste") return mi_tracesRestantes() > 0;
    return true;
  });
  const type = mi_choix(types);
  let texte, but = 1, param = {};
  if (type === "capture-element") {
    const z = mi_choix(zones);
    param = { element: z.element, zone: z.nomLong };
    texte = `Capture une créature de type ${z.element} (on en croise surtout dans « ${z.nomLong} »).`;
  } else if (type === "capture-n") { but = defi ? 3 : 2; texte = `Capture ${but} créatures sauvages, de n'importe quel type.`; }
  else if (type === "combats-zone") {
    const z = mi_choix(zones); but = defi ? 5 : 3; param = { zone: z.nom };
    texte = `Gagne ${but} combats contre des créatures sauvages dans « ${z.nomLong} ».`;
  } else if (type === "photo") { but = defi ? 3 : 2; texte = `Prends en photo ${but} créatures différentes (touche P, tout près d'elles).`; }
  else if (type === "objet") texte = "Trouve un objet caché dans le paysage (approche-toi pour le ramasser).";
  else if (type === "peche") { but = defi ? 3 : 2; texte = `Pêche ${but} créatures (à l'étang, à la plage ou au trou dans la glace).`; }
  else if (type === "fruits") { but = defi ? 8 : 5; texte = `Cueille ${but} fruits dans les arbres fruitiers (touche E près d'un arbre).`; }
  else if (type === "trace-n") { but = Math.min(defi ? 3 : 2, Math.max(1, mi_tracesRestantes())); texte = `Reconnais ${but === 1 ? "une trace d'animal" : but + " traces d'animaux"} avec le guide d'empreintes (touche E près d'une trace posée au sol).`; }
  else if (type === "trace-net") texte = "Reconnais une trace d'animal du premier coup, sans te tromper (touche E près d'une trace au sol).";
  else if (type === "piste") texte = "Reconnais une trace d'animal, puis suis sa piste de petites marques jusqu'à la créature.";
  else if (type === "dresseur") texte = "Bats une personne d'un village (parle-lui avec E).";
  else texte = "Fais une course de créatures (panneau au village du pré).";
  const pieces = Math.round((25 + 5 * niv) * MI_TYPES[type].coef * (defi ? 1.6 : 1) / 5) * 5;
  const objet = defi ? mi_choix(MI_OBJETS)[0] : (mi_alea() < 0.3 ? mi_choix(MI_OBJETS)[0] : null);
  const r = { type, texte, but, fait: 0, ecoule: 0, param, vus: [], recompense: { pieces, objet } };
  if (defi) r.defi = true;
  return r;
}
function mi_texteRecompense(r) {
  const o = r.objet ? MI_OBJETS.find(x => x[0] === r.objet) : null;
  return `${r.pieces} pièces` + (o ? ` et ${o[1]}` : "");
}
function mi_temps(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

// ---------- le cadre en haut de l'écran ----------
function mi_css() {
  if (document.getElementById("mi_css")) return;
  const st = document.createElement("style"); st.id = "mi_css";
  st.textContent = "#mi_cadre{position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:14;background:rgba(255,255,255,.92);color:#1f2a1f;border-radius:12px;padding:6px 12px;font:600 14px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:min(420px,calc(100% - 300px));text-align:center;line-height:1.35}" +
    "#mi_cadre small{display:block;font-weight:500;font-size:12px;opacity:.75}#mi_cadre .mi_barre{height:5px;background:#ddd;border-radius:3px;overflow:hidden;margin:4px 0 2px}#mi_cadre .mi_barre>div{height:100%;background:#3f8f3a}" +
    "#mi_cadre button{font:inherit;font-size:12px;font-weight:500;border:none;background:none;color:#8a4a3a;text-decoration:underline;cursor:pointer;padding:0 0 0 8px}" +
    "#mi_cadre.mi_ok{background:#e4f6dc}" +
    "@media (max-width:560px){#mi_cadre{left:auto;right:8px;top:262px;transform:none;width:150px;max-width:150px;font-size:12px}html[class*=ts-] #mi_cadre{top:calc(262px / var(--z))}}";
  document.head.appendChild(st);
}
function mi_dessiner() {
  const m = partie && partie.mission;
  if (!mi_cadre) { mi_css(); mi_cadre = document.createElement("div"); mi_cadre.id = "mi_cadre"; document.body.appendChild(mi_cadre); }
  const visible = (m || mi_fin > 0) && etat === "pre";
  mi_cadre.style.display = visible ? "block" : "none";
  if (!visible) return;
  if (!m) { mi_cadre.className = "mi_ok"; return; }
  mi_cadre.className = "";
  const cle = m.type + "|" + m.texte + (m.defi ? "|defi" : "");
  if (mi_cadre.dataset.cle !== cle) {      // on ne reconstruit le cadre que pour une nouvelle mission (sinon un clic sur « Abandonner » pourrait se perdre)
    mi_cadre.dataset.cle = cle;
    mi_cadre.innerHTML = '<span class="mi_t"></span><div class="mi_barre"><div></div></div><small><span class="mi_n"></span><button type="button" id="mi_abandon">Abandonner</button></small>';
    mi_cadre.querySelector("#mi_abandon").addEventListener("click", abandonnerMission);
  }
  let plus = "";
  if (m.type === "objet" && mi_distObjet != null) plus = ` · le plus proche à environ ${mi_distObjet} m`;
  mi_cadre.querySelector(".mi_t").textContent = (m.defi ? "Défi du jour : " : "Mission : ") + TOUCHES.texte(m.texte);
  mi_cadre.querySelector(".mi_barre > div").style.width = Math.min(100, 100 * m.fait / m.but) + "%";
  mi_cadre.querySelector(".mi_n").textContent = `${m.fait} / ${m.but} · ${mi_temps(m.ecoule)}${plus}`;
}
function initMission() {
  if (!partie) return;
  const m = partie.mission;
  if (m && !(MI_TYPES[m.type] && typeof m.but === "number" && m.but > 0)) delete partie.mission;   // sauvegarde abîmée : on oublie
  else if (m && mi_activiteCachee(m.type)) { delete partie.mission; mi_proposee = null; }   // Codeur 263 : mission de pistes d'animaux en cours, activité cachée (reglages-activites.js) : on la range
  else if (m) { m.fait = Math.max(0, Math.min(m.but, +m.fait || 0)); m.ecoule = Math.max(0, +m.ecoule || 0); if (!Array.isArray(m.vus)) m.vus = []; if (!m.recompense) m.recompense = { pieces: 50, objet: null }; }
  if (typeof partie.missionsFaites !== "number") partie.missionsFaites = 0;
  mi_verifierDefi();
  mi_retirerIncompatibleBalade();
  mi_dessiner();
}
// en Balade, une mission de combat ou de capture déjà acceptée (en Aventure) ne pourrait jamais être finie : on la range gentiment
function mi_retirerIncompatibleBalade() {
  if (!partie || !partie.mission || typeof enBalade !== "function" || !enBalade() || !mi_incompatibleBalade(partie.mission)) return;
  delete partie.mission; mi_proposee = null;
  if (typeof messageTemporaire === "function") messageTemporaire("Mission rangée : pas de combat en balade. Choisis-en une autre.", 5000);
  sauver(); mi_dessiner();
}

// ---------- le déroulement ----------
function accepterMission(m) {
  partie.mission = m; mi_proposee = null; mi_chrono = 0; mi_distObjet = null; mi_tDist = 0;
  if (typeof ajouterAuJournal === "function") ajouterAuJournal(m.defi ? "Tu as accepté le défi du jour." : "Tu as accepté une mission rapide.");
  sauver(); mi_dessiner();
}
function abandonnerMission() {
  if (!partie || !partie.mission) return;
  delete partie.mission; mi_proposee = null;
  if (typeof messageTemporaire === "function") messageTemporaire("Mission abandonnée, aucun souci : tu peux en demander une autre.", 3500);
  sauver(); mi_dessiner();
}
function mi_terminer() {
  const m = partie.mission; if (!m) return;
  const r = m.recompense || { pieces: 50, objet: null };
  partie.pieces += r.pieces;
  if (r.objet) partie.objets[r.objet] = (partie.objets[r.objet] || 0) + 1;
  partie.missionsFaites = (partie.missionsFaites || 0) + 1;
  if (m.defi) mi_defiReussi(m);
  if (typeof compter === "function") compter(partie, "piecesGagnees", r.pieces);
  delete partie.mission;
  const t = `${m.defi ? "Défi du jour réussi" : "Mission accomplie"} ! Tu gagnes ${mi_texteRecompense(r)}.`;
  if (typeof sonEffet === "function") { try { sonEffet("piece"); } catch (e) { /* rien */ } }
  if (typeof messageTemporaire === "function") messageTemporaire(t, 5000);
  if (typeof ajouterAuJournal === "function") ajouterAuJournal(t);
  mi_fin = 5;
  if (typeof majEquipe === "function") { try { majEquipe(); } catch (e) { /* rien */ } }
  sauver(); mi_dessiner();
  if (mi_cadre) { mi_cadre.dataset.cle = ""; mi_cadre.className = "mi_ok"; mi_cadre.textContent = t; }
}
function evenementMission(type, d) {
  try {
    const m = typeof partie !== "undefined" && partie && partie.mission;
    if (!m) return;
    d = d || {};
    const avant = m.fait;
    if (m.type === "capture-element" && type === "capture") {
      const f = FICHE[d.nom], els = f ? (f.elements || [f.element]) : [];
      if (els.includes(m.param.element)) m.fait = m.but;
    } else if (m.type === "capture-n" && type === "capture") m.fait++;
    else if (m.type === "combats-zone" && type === "combat" && d.zone === m.param.zone && (!d.mode || d.mode === "sauvage")) m.fait++;
    else if (m.type === "photo" && type === "photo" && d.nom && !m.vus.includes(d.nom)) { m.vus.push(d.nom); m.fait++; }
    else if (m.type === "objet" && type === "objet") m.fait = m.but;
    else if (m.type === "peche" && type === "peche") m.fait++;
    else if (m.type === "fruits" && type === "fruits") m.fait = Math.min(m.but, m.fait + Math.max(0, d.n | 0));
    else if (m.type === "trace-n" && type === "trace") m.fait++;
    else if (m.type === "trace-net" && type === "trace" && d.sansErreur) m.fait = m.but;
    else if (m.type === "piste" && type === "piste") m.fait = m.but;
    else if (m.type === "dresseur" && type === "dresseur") m.fait = m.but;
    else if (m.type === "course" && type === "course") m.fait = m.but;
    if (m.fait === avant) return;
    if (m.fait >= m.but) mi_terminer();
    else { sauver(); mi_dessiner(); }
  } catch (e) { console.error(e); }
}
function majMission(dt) {
  const maintenant = performance.now(), vrai = Math.min(1, Math.max(0, (maintenant - mi_t0) / 1000));   // vrai temps écoulé (le dt du jeu est plafonné quand l'ordinateur rame)
  mi_t0 = maintenant;
  if (!partie) return;
  if (etat !== mi_etat) { mi_etat = etat; mi_dessiner(); }
  if (mi_fin > 0) { mi_fin -= vrai; if (mi_fin <= 0) { mi_fin = 0; mi_dessiner(); } }
  const m = partie.mission;
  if (!m || etat !== "pre") return;
  m.ecoule += vrai; mi_chrono += vrai; mi_tDist += vrai;
  if (m.type === "objet" && mi_tDist > 1) {
    mi_tDist = 0;
    let best = null;
    for (const o of mi_objetsRestants()) { const d = Math.hypot(o.x - joueur.position.x, o.z - joueur.position.z); if (best == null || d < best) best = d; }
    mi_distObjet = best == null ? null : Math.round(best / 5) * 5;
  }
  if (mi_chrono > 1) { mi_chrono = 0; mi_dessiner(); }
}

// ---------- la fenêtre du menu ----------
function ouvrirMission() {
  if (typeof t_ouvrir !== "function") return;
  t_ouvrir("Mission rapide", "Une petite mission de 3 à 5 minutes. Pas de temps limite, tu peux abandonner quand tu veux.", (boite, fen) => {
    const m = partie.mission;
    if (m) {
      boite.appendChild(t_el("div", "t-parole", `<b>Mission en cours</b><br>${TOUCHES.texte(m.texte)}<br>Avancement : <b>${m.fait} / ${m.but}</b> · ${mi_temps(m.ecoule)}<br>Récompense : ${mi_texteRecompense(m.recompense)}`));
      if (typeof enBalade === "function" && enBalade() && ["capture-element", "capture-n", "combats-zone", "dresseur"].includes(m.type)) boite.appendChild(t_el("div", "t-msg", "Cette mission demande un combat ou une capture : elle attendra le mode Aventure. Tu peux l'abandonner et en demander une autre."));
      const pied = t_pied(boite);
      pied.appendChild(t_btn("Abandonner la mission", () => { abandonnerMission(); fen.rafraichir(); }, "gris"));
      return;
    }
    if (!mi_proposee || (typeof enBalade === "function" && enBalade() && ["capture-element", "capture-n", "combats-zone", "dresseur"].includes(mi_proposee.type))) mi_proposee = mi_creer();
    const p = mi_proposee;
    boite.appendChild(t_el("div", "t-parole", `<b>Voici une mission :</b><br>${TOUCHES.texte(p.texte)}<br>Récompense : ${mi_texteRecompense(p.recompense)}`));
    if (partie.missionsFaites) boite.appendChild(t_el("div", "t-msg", `Missions réussies : ${partie.missionsFaites}`));
    const pied = t_pied(boite);
    pied.appendChild(t_btn("Accepter", () => { accepterMission(p); t_fermer(); }, "or"));
    pied.appendChild(t_btn("Une autre mission", () => { mi_proposee = mi_creer(p.type); fen.rafraichir(); }));
  });
}

// ---------- le défi du jour ----------
// Une mission un peu plus longue (même défi toute la journée, tiré au sort avec la date réelle), récompense un peu meilleure.
// Données : partie.defiJour = { date: "AAAA-MM-JJ", mission, fait } ; partie.defiSerie = { derniere: "AAAA-MM-JJ", serie, meilleure, total }.
// La série est une gentille statistique : rater un jour ne punit jamais, une nouvelle série peut toujours commencer.
function mi_aujourdhui() {
  if (typeof window !== "undefined" && typeof window.DATE_DEFI_FORCEE === "string") return window.DATE_DEFI_FORCEE;   // pour les essais
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function mi_dateValide(d) { return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d); }
function mi_veille(date) {
  const [a, m, j] = date.split("-").map(Number), d = new Date(a, m - 1, j - 1);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function mi_graine(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mi_tirage(graine) {   // petit générateur à graine (mulberry32)
  let a = graine >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function mi_creerDefi(date) {
  const avant = mi_alea;
  mi_alea = mi_tirage(mi_graine("defi|" + date));
  try { return mi_creer(null, true); } finally { mi_alea = avant; }
}
function mi_incompatibleBalade(m) { return typeof enBalade === "function" && enBalade() && ["capture-element", "capture-n", "combats-zone", "dresseur"].includes(m.type); }
function mi_defiSerie() {
  const s = partie.defiSerie;
  if (!s || typeof s !== "object") return { derniere: "", serie: 0, meilleure: 0, total: 0 };
  return { derniere: mi_dateValide(s.derniere) ? s.derniere : "", serie: Math.max(0, s.serie | 0), meilleure: Math.max(0, s.meilleure | 0), total: Math.max(0, s.total | 0) };
}
// le défi du jour (créé à la première demande de la journée, puis gardé : le même toute la journée)
function mi_defiDuJour() {
  const auj = mi_aujourdhui();
  let d = partie.defiJour;
  if (!d || d.date !== auj || !d.mission || !MI_TYPES[d.mission.type]) d = partie.defiJour = { date: auj, mission: mi_creerDefi(auj), fait: false };
  if (!d.fait && mi_incompatibleBalade(d.mission) && !(partie.mission && partie.mission.defi)) {   // balade : un défi sans combat ni capture (toujours le même pour cette date)
    const avant = mi_alea; mi_alea = mi_tirage(mi_graine("defi-balade|" + auj));
    try { d.mission = mi_creer(null, true); } finally { mi_alea = avant; }
  }
  return d;
}
function mi_verifierDefi() {
  const d = partie.defiJour;
  if (d && (typeof d !== "object" || !mi_dateValide(d.date) || !d.mission || !MI_TYPES[d.mission.type])) delete partie.defiJour;
  else if (d && !d.fait && mi_activiteCachee(d.mission.type)) delete partie.defiJour;   // Codeur 263 : défi du jour sur les pistes d'animaux, pas encore fait : un autre sera tiré
  if (partie.mission && partie.mission.defi && !mi_dateValide(partie.mission.jour)) partie.mission.jour = mi_aujourdhui();
}
function mi_defiReussi(m) {
  const auj = mi_aujourdhui(), jour = mi_dateValide(m.jour) ? m.jour : auj;
  const s = mi_defiSerie();
  if (s.derniere !== jour) s.serie = (s.derniere && s.derniere === mi_veille(jour)) ? s.serie + 1 : 1;
  if (s.derniere !== jour) s.total++;
  s.derniere = jour; s.meilleure = Math.max(s.meilleure, s.serie);
  partie.defiSerie = s;
  if (partie.defiJour && partie.defiJour.date === jour) partie.defiJour.fait = true;
}
function mi_texteSerie() {
  const s = mi_defiSerie(), auj = mi_aujourdhui();
  if (!s.total) return "Relève ton premier défi du jour !";
  const encours = s.derniere === auj || s.derniere === mi_veille(auj);
  let t = encours ? (s.serie > 1 ? `Défis relevés d'affilée : ${s.serie} jours. Bravo !` : "") : "Une nouvelle série peut commencer aujourd'hui, à ton rythme.";
  t += `${t ? " " : ""}Défis relevés en tout : ${s.total}.`;
  if (s.meilleure > 1) t += ` Ta plus belle série : ${s.meilleure} jours.`;
  return t;
}
function ouvrirDefiDuJour() {
  if (typeof t_ouvrir !== "function") return;
  t_ouvrir("Défi du jour", "Un défi un peu plus long, le même toute la journée. Une récompense par jour, sans aucune obligation.", (boite, fen) => {
    const d = mi_defiDuJour(), m = d.mission, enCours = partie.mission && partie.mission.defi;
    if (d.fait) {
      boite.appendChild(t_el("div", "t-parole", "<b>Défi du jour réussi !</b><br>Reviens demain pour un nouveau défi."));
    } else if (enCours) {
      const c = partie.mission;
      boite.appendChild(t_el("div", "t-parole", `<b>Défi en cours</b><br>${TOUCHES.texte(c.texte)}<br>Avancement : <b>${c.fait} / ${c.but}</b> · ${mi_temps(c.ecoule)}<br>Récompense : ${mi_texteRecompense(c.recompense)}`));
    } else {
      boite.appendChild(t_el("div", "t-parole", `<b>Le défi d'aujourd'hui :</b><br>${TOUCHES.texte(m.texte)}<br>Récompense : ${mi_texteRecompense(m.recompense)}`));
    }
    boite.appendChild(t_el("div", "t-msg", mi_texteSerie()));
    const pied = t_pied(boite);
    if (!d.fait && !enCours) {
      if (partie.mission) boite.appendChild(t_el("div", "t-msg", "Tu as déjà une mission rapide : termine-la ou abandonne-la, puis reviens ici."));
      else pied.appendChild(t_btn("Accepter le défi", () => { const c = JSON.parse(JSON.stringify(m)); c.jour = d.date; accepterMission(c); t_fermer(); }, "or"));
    } else if (enCours) pied.appendChild(t_btn("Abandonner le défi", () => { abandonnerMission(); fen.rafraichir(); }, "gris"));
  });
}
