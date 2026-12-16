// pluvio.js : LE PLUVIOMÈTRE FAIT MAISON (A-FAIRE section 38, Codeur 170).
// On le fabrique à l'atelier de Charlie (dans l'histoire, la bouteille en plastique est coupée par un ADULTE ; on colle une règle, on met des cailloux au fond, on retourne le haut
// en entonnoir), puis on le pose dans le jardin, près du potager, en terrain dégagé. Chaque jour de pluie, l'eau s'y accumule (valeur tirée de la météo du jeu : quelques millimètres) ;
// on appuie sur E pour LIRE la hauteur d'eau en millimètres, on la note, puis on VIDE. Tableau des 7 derniers jours en barres (dessiné dans un canvas), explication vraie
// (1 mm de pluie = 1 litre d'eau sur 1 m²), défi doux (noter 5 jours de pluie), trophée, page du carnet, récompenses en pièces.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, atelier.js, lieux.js, parents.js)
//   construirePluvio(scene, monde) ; majPluvio(dt, t, joueurPos) ; pluvioProche(p) -> null ou { texte, faire } ; pluvioOuvrir() (fenêtre de l'atelier)
//   pluvioHtml() / pluvioEcouter() : onglet du carnet ; pluvioComplet(partie) : trophée ; pluvioEssais()
// DONNÉES : partie.pluvio = { v, fab (1 = fabriqué), pose (1 = posé dans le jardin), mm (eau dans la bouteille), notes: { jour : mm lus ce jour-là }, nb (lectures), defi (1 = 5 jours notés),
//   vues: { mm, lire, secu : 1 } }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture (types, bornes).
// Perf : UN seul petit objet 3D (6 maillages, matériaux partagés), créé seulement une fois le pluviomètre posé, caché à plus de 40 m ; aucun obstacle ; un seul test de météo toutes les 0,4 s.
"use strict";

(function () {
const PIECES_FAB = 10, PIECES_LECT = 2, PIECES_DEFI = 10, PIECES_FICHE = 2, NB_JOURS_DEFI = 5, PORTEE = 40, RAYON_E = 2.6, RAYON_POSE = 4.5, MM_MAX = 80;
const SECURITE = "Pour de vrai : c'est un adulte qui coupe la bouteille en plastique, avec des ciseaux solides ou un cutter. On ne boit pas l'eau du pluviomètre et on ne sort pas pendant un orage.";
const FICHES = [
  { id: "mm", t: "1 millimètre de pluie, c'est quoi ?", s: "Un millimètre de pluie, c'est une couche d'eau épaisse d'un millimètre qui recouvre le sol. Si on étale cette eau sur un carré d'un mètre de côté (1 m²), cela fait exactement 1 litre d'eau, soit une grande bouteille d'eau. Donc 5 mm de pluie, c'est 5 litres d'eau sur chaque mètre carré du jardin. Dans une bouteille étroite ou large, la hauteur d'eau est la même, parce que l'entonnoir et le tube ont la même largeur." },
  { id: "lire", t: "Bien lire son pluviomètre", s: "On le pose dans un endroit dégagé, loin des arbres et des toits : sinon ils arrêtent la pluie ou la font couler de côté. On lit la hauteur d'eau avec les yeux au niveau de la surface, sur la règle collée, en partant du zéro. Puis on note le chiffre et on vide, pour être prêt pour la pluie suivante. Quelques millimètres, c'est une petite pluie ; plus de 10 millimètres en un jour, c'est une bonne pluie. Une pluie très fine peut ne laisser que quelques gouttes : moins d'un demi-millimètre, on ne peut pas la lire." },
  { id: "secu", t: "Sécurité et pluviomètre", s: SECURITE + " Pour de vrai, on lit le pluviomètre quand la pluie est finie, le plus souvent le matin, toujours à la même heure : les relevés sont alors comparables d'un jour à l'autre." },
];
const FICHES_ID = FICHES.map(f => f.id);
const ETAPES = [
  { t: "La bouteille", q: "Pour couper une bouteille en plastique en deux, qui doit s'en occuper ?", c: ["Un adulte, avec des ciseaux solides", "Moi, avec un grand couteau", "Moi, avec mes dents"], bon: 0,
    non: [null, "Un couteau peut déraper et blesser : on demande toujours à un adulte.", "Surtout pas : le plastique est dur et on se ferait mal."], ok: "Charlie coupe la bouteille juste sous la partie qui rétrécit. Le haut sera retourné pour faire un entonnoir." },
  { t: "Les cailloux", q: "Qu'est-ce qu'on met au fond de la bouteille pour qu'elle ne s'envole pas au vent ?", c: ["Quelques cailloux propres", "Des plumes", "Rien du tout"], bon: 0,
    non: ["Des plumes sont trop légères : la bouteille se renverserait.", "Des plumes sont trop légères : la bouteille se renverserait.", "Une bouteille vide se renverse au premier coup de vent."], ok: "Les cailloux rendent la bouteille lourde et stable. On ajoute un peu d'eau pour couvrir les cailloux : ce niveau sera le zéro." },
  { t: "La règle", q: "Où faut-il coller la règle ?", c: ["Le long de la bouteille, avec le zéro au niveau de l'eau de départ", "Au bouchon, en travers", "N'importe où"], bon: 0,
    non: [null, "En travers, on ne pourrait pas lire la hauteur d'eau.", "Si le zéro n'est pas au niveau de l'eau de départ, la lecture est fausse."], ok: "On colle la règle en partant du zéro : plus l'eau monte, plus le chiffre est grand." },
  { t: "L'entonnoir", q: "À quoi sert le haut de la bouteille, retourné comme un entonnoir ?", c: ["Il guide la pluie dans la bouteille et limite l'évaporation", "À rien, c'est juste joli", "Il empêche la pluie d'entrer"], bon: 0,
    non: [null, "Il a un vrai rôle : il guide l'eau et garde l'eau au frais à l'abri du soleil.", "C'est le contraire : il laisse entrer la pluie."], ok: "Le pluviomètre est prêt ! Il faut maintenant le poser dans le jardin, en terrain dégagé." },
];

// ---------- petits outils ----------
function pl_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function pl_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function pl_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function pl_msg(t, ms) { pl_sauf(() => messageTemporaire(t, ms || 4800)); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function pl_mmTxt(v) { return (Math.round(v * 10) / 10).toString().replace(".", ",") + " mm"; }
function pl_jour() { const a = pl_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function pl_heure() { const a = pl_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function pl_meteo() { const a = pl_amb(); if (!a || !ME.pos) return "beau"; return pl_sauf(() => a.meteoA(ME.pos.x, ME.pos.z)) || "beau"; }
function pl_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function pl_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function pl_eau(x, z) { try { return !!ME.monde.dansLEau(x, z); } catch (e) { return false; } }
function pl_donner(n) { const p = pl_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; pl_sauf(() => majEquipe()); pl_sauf(() => sonEffet("piece")); } }
function pl_trophee() {
  let tro = ""; const p = pl_partie();
  pl_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function pl_donnees() {
  const p = pl_partie(); if (!p) return null;
  let d = p.pluvio;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.pluvio = {};
  d.v = 1; d.fab = d.fab ? 1 : 0; d.pose = d.fab && d.pose ? 1 : 0;
  d.mm = (typeof d.mm === "number" && isFinite(d.mm)) ? Math.max(0, Math.min(MM_MAX, d.mm)) : 0;
  if (!d.notes || typeof d.notes !== "object" || Array.isArray(d.notes)) d.notes = {};
  for (const k of Object.keys(d.notes)) { const v = d.notes[k]; if (typeof v !== "number" || !isFinite(v) || !isFinite(+k) || v < 0) delete d.notes[k]; else d.notes[k] = Math.round(Math.min(v, 500) * 10) / 10; }
  const ks = Object.keys(d.notes).map(Number).sort((a, b) => a - b); while (ks.length > 60) delete d.notes[ks.shift()];
  d.nb = (typeof d.nb === "number" && isFinite(d.nb)) ? Math.max(0, Math.min(99999, Math.floor(d.nb))) : 0;
  d.defi = d.defi ? 1 : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (FICHES_ID.indexOf(k) < 0 || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  return d;
}
function pl_joursNotes(d) { return d ? Object.keys(d.notes).filter(k => d.notes[k] >= 0.5).length : 0; }
function pl_nbVues(d) { return d ? FICHES_ID.filter(k => d.vues[k]).length : 0; }
function pluvioComplet(p) { try { const d = p && p.pluvio; return !!d && !!d.fab && !!d.defi && FICHES_ID.every(k => d.vues && d.vues[k]); } catch (e) { return false; } }
function pl_decrire(mm) { return mm < 0.5 ? "quelques gouttes" : mm < 5 ? "petite pluie" : mm < 10 ? "pluie" : "bonne pluie"; }

// ---------- le tableau des 7 derniers jours (canvas) ----------
function pl_graphe(d, jour) {
  return pl_sauf(() => {
    const W = 560, H = 290, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d"), vals = [];
    for (let i = 6; i >= 0; i--) { const v = d.notes[jour - i]; vals.push(typeof v === "number" ? v : 0); }
    let mx = Math.max.apply(null, vals); mx = mx <= 5 ? 5 : mx <= 10 ? 10 : Math.ceil(mx / 10) * 10;
    c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, W, H);
    const gx = 56, gy = 24, gw = W - gx - 12, gh = H - gy - 52;
    c.font = "bold 18px sans-serif"; c.textBaseline = "middle"; c.textAlign = "right";
    for (let k = 0; k <= 5; k++) {
      const y = gy + gh - gh * k / 5; c.strokeStyle = k ? "#d9cdb0" : "#7a6a4a"; c.lineWidth = k ? 1 : 2; c.beginPath(); c.moveTo(gx, y); c.lineTo(gx + gw, y); c.stroke();
      c.fillStyle = "#4a3c26"; c.fillText(String(Math.round(mx * k / 5 * 10) / 10).replace(".", ","), gx - 8, y);
    }
    c.textAlign = "center";
    const bw = gw / 7;
    vals.forEach((v, i) => {
      const x = gx + i * bw + bw * 0.18, w = bw * 0.64, h = gh * v / mx;
      if (v > 0) { c.fillStyle = i === 6 ? "#2f78c8" : "#5a9ad8"; c.fillRect(x, gy + gh - h, w, h); c.strokeStyle = "#1f4f8a"; c.lineWidth = 2; c.strokeRect(x, gy + gh - h, w, h); c.fillStyle = "#1c2f44"; c.textBaseline = "bottom"; c.fillText(String(v).replace(".", ","), x + w / 2, gy + gh - h - 3); }
      c.fillStyle = "#4a3c26"; c.textBaseline = "top"; c.fillText(i === 6 ? "auj." : i === 5 ? "hier" : "-" + (6 - i) + " j", x + w / 2, gy + gh + 8);
    });
    c.font = "16px sans-serif"; c.fillStyle = "#4a3c26"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("mm de pluie (1 mm = 1 litre par m²)", gx, H - 20);
    return { url: cv.toDataURL("image/png"), vals };
  }) || { url: "", vals: [0, 0, 0, 0, 0, 0, 0] };
}
function pl_alt(g) { return "Barres des 7 derniers jours, en millimètres : " + g.vals.map((v, i) => (i === 6 ? "aujourd'hui" : i === 5 ? "hier" : "il y a " + (6 - i) + " jours") + " " + pl_mmTxt(v)).join(", ") + "."; }
function pl_imgGraphe(d, jour) { const g = pl_graphe(d, jour); return "<img class='pl_gr' src='" + g.url + "' alt='" + esc(pl_alt(g)) + "'>"; }

// ---------- l'objet 3D (un seul, créé une fois posé) ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, pos: null, fenetre: false, eau: null, mmAff: -1, cumul: 0, t: 0 };
const MA = {};
function pl_mat(c, op) { const k = c + "_" + (op || 1); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(op ? { color: c, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false } : { color: c })); }
function pl_cyl(rh, rb, h, c, x, y, z, op) { const o = new THREE.Mesh(new THREE.CylinderGeometry(rh, rb, h, 10, 1, !!op), pl_mat(c, op)); o.position.set(x, y, z); return o; }
function pl_corps() {
  const g = new THREE.Group();
  g.add(pl_cyl(0.2, 0.22, 0.07, 0x8a8f94, 0, 0.035, 0));   // les cailloux au pied (un petit tas)
  g.add(pl_cyl(0.075, 0.075, 0.34, 0xcfeaf8, 0, 0.24, 0, 0.45));   // la bouteille coupée (plastique clair)
  const eau = pl_cyl(0.07, 0.07, 1, 0x3b8fe0, 0, 0.07, 0, 0.8); eau.scale.y = 0.001; g.add(eau); ME.eau = eau;
  const ent = pl_cyl(0.085, 0.032, 0.1, 0xcfeaf8, 0, 0.45, 0, 0.45); g.add(ent);   // l'entonnoir (le haut retourné)
  const r = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.3, 0.004), pl_mat(0xf2e6b8)); r.position.set(0.08, 0.24, 0); g.add(r);   // la règle collée
  g.add(pl_cyl(0.015, 0.015, 0.7, 0x8a5a2b, -0.17, 0.35, 0));   // un piquet pour tenir la bouteille
  g.scale.setScalar(1.6);   // un peu plus grand que le vrai, pour qu'on le voie de quelques pas
  return g;
}

// ---------- où poser : près du potager, en terrain dégagé ----------
function pl_libre(x, z, r) {
  const m = ME.monde;
  if (!m || Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (pl_eau(x, z) || pl_eau(x + 1.5, z) || pl_eau(x - 1.5, z) || pl_eau(x, z + 1.5) || pl_eau(x, z - 1.5)) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  if (Math.hypot(x - -19.4, z - -9.4) < 7 || Math.hypot(x - -21, z - -6) < 7) return false;   // pas sur l'invite du tonneau (arrosoir) du potager
  const lp = pl_sauf(() => lieuxEssais().pos);
  if (lp) for (const id in lp) for (const q of lp[id] || []) if (q && Math.hypot(x - q.x, z - q.z) < 6) return false;   // ni sur l'invite d'un autre lieu
  const h = pl_sol(x, z); if (Math.abs(pl_sol(x + 1, z) - h) > 0.5 || Math.abs(pl_sol(x, z + 1) - h) > 0.5) return false;
  return true;
}
function pl_chercherPlace() {
  let po = pl_sauf(() => potagerEssais().pos); if (Array.isArray(po)) po = po[0];
  const c = po && isFinite(po.x) ? po : { x: -19.4, z: -9.4 };
  for (let rayon = 5.5; rayon < 16; rayon += 1.5) for (let k = 0; k < 16; k++) {
    const a = (k * 2.399 + rayon) % 6.2832, x = c.x + Math.cos(a) * rayon, z = c.z + Math.sin(a) * rayon;
    if (pl_libre(x, z, 2.2)) return { x, z };
  }
  return { x: c.x + 6, z: c.z + 6 };
}

// ---------- fenêtre (même style que les autres lieux, préfixe pl_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function pl_css() {
  if (document.getElementById("pl_css")) return;
  const s = document.createElement("style"); s.id = "pl_css";
  s.textContent =
    "#pl_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,24,34,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#pl_boite{background:#f3f7fa;color:#1c2f44;border-radius:16px;border:6px solid #3a78b0;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#pl_boite h2{margin:0 0 8px;text-align:center}.pl_p{margin:6px 0;line-height:1.45}.pl_s{font-size:.9em;opacity:.88}.pl_ok{color:#1f6a3a;font-weight:700}.pl_no{color:#8a2a1a;font-weight:700}" +
    ".pl_gr{display:block;margin:8px auto;width:min(100%,520px);height:auto;border-radius:12px;border:3px solid #3a78b0}" +
    ".pl_gros{font-size:1.5em;font-weight:800;text-align:center;margin:6px 0}" +
    ".pl_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".pl_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#cfe2f3;color:#1c2f44}" +
    ".pl_b.pl_v{background:#2f6aa8;color:#fff}.pl_b.pl_g{background:#66707a;color:#fff}.pl_b[disabled]{opacity:.5;cursor:default}.pl_b:focus{outline:3px solid #d58a1a}" +
    ".pl_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.pl_ch .pl_b{text-align:left}" +
    ".pl_av{height:10px;border-radius:5px;background:#cfe2f3;overflow:hidden;margin:6px 0}.pl_av i{display:block;height:100%;background:#2f78c8}" +
    "@media (max-width:560px){#pl_boite{padding:12px}}";
  document.head.appendChild(s);
}
function pl_touches() { try { return touches; } catch (e) { return {}; } }
function pl_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  pl_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function pl_fenetre(titre, html, boutons, texteVoix, touchesF) {
  pl_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  pl_sauf(() => { for (const k in pl_touches()) pl_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "pl_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "pl_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "pl_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "pl_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "pl_b pl_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "pluvio" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "pl_b pl_g"; fer.id = "pl_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => pl_fermer()); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pl_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function pl_versCarnet() {
  pl_fermer(); pl_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "pluvio"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- la fabrication (à l'atelier) ----------
function pl_etape(i, msg) {
  const d = pl_donnees(); if (!d) return;
  if (i >= ETAPES.length) return pl_fini();
  const E = ETAPES[i];
  const h = "<div class='pl_av' aria-hidden='true'><i style='width:" + Math.round(i / ETAPES.length * 100) + "%'></i></div><p class='pl_p pl_s'>Étape " + (i + 1) + " sur " + ETAPES.length + " : " + esc(E.t) + "</p>" +
    (msg ? "<p class='pl_p pl_ok' role='status'>" + esc(msg) + "</p>" : "") + "<p class='pl_p'><b>" + esc(E.q) + "</b></p><div class='pl_ch' id='pl_choix'></div><div id='pl_rep' aria-live='polite'></div><p class='pl_p pl_s'>" + esc(SECURITE) + "</p>";
  const rep = k => {
    const zone = document.getElementById("pl_rep");
    if (k !== E.bon) {
      const bt = document.querySelector("[data-pl='" + k + "']"); if (bt) bt.disabled = true;
      const t = E.non[k] || "Pas tout à fait, ce n'est pas grave !";
      if (zone) zone.innerHTML = "<p class='pl_p pl_no'>Pas tout à fait, ce n'est pas grave !</p><p class='pl_p'>" + esc(t) + " Essaie un autre choix.</p>";
      pl_sauf(() => VOIX.lire("Pas tout à fait, ce n'est pas grave ! " + t, { force: true, origine: "pluvio" }));
      return;
    }
    if (i + 1 >= ETAPES.length) pl_fini(E.ok); else pl_etape(i + 1, E.ok);
  };
  pl_fenetre("Fabriquer un pluviomètre", h, [], E.q + " Choix : " + E.c.join(", ") + ".", { "1": () => rep(0), "2": () => rep(1), "3": () => rep(2) });
  const zone = document.getElementById("pl_choix");
  if (zone) E.c.forEach((t, n) => { const b = document.createElement("button"); b.type = "button"; b.className = "pl_b"; b.setAttribute("data-pl", n); b.textContent = (n + 1) + ". " + t; b.addEventListener("click", () => rep(n)); zone.appendChild(b); });
  const premier = document.querySelector("#pl_choix button"); if (premier) premier.focus();
}
function pl_fini(texte) {
  const d = pl_donnees(); if (!d) return;
  let h = "<p class='pl_p pl_ok'>" + esc(texte || "") + "</p>";
  if (!d.fab) {
    d.fab = 1; pl_donner(PIECES_FAB);
    pl_sauf(() => ajouterAuJournal("J'ai fabriqué un pluviomètre avec une bouteille coupée par un adulte, une règle et des cailloux."));
    pl_sauf(() => sauver());
    h += "<p class='pl_p pl_ok'>Pluviomètre fabriqué ! +" + PIECES_FAB + " pièces" + pl_trophee() + "</p>";
  }
  h += "<p class='pl_p'>Va dans le jardin, près du potager : appuie sur E à un endroit dégagé pour le poser. Quand il pleuvra, reviens lire la hauteur d'eau.</p>";
  pl_fenetre("Pluviomètre fabriqué !", h, [{ t: "Le tableau (1)", cl: "pl_v", f: () => pl_tableau() }], "Pluviomètre fabriqué ! " + (texte || "") + " Va le poser dans le jardin, près du potager.", { "1": () => pl_tableau() });
}
function pluvioOuvrir() {
  const d = pl_donnees(); if (!d) return;
  if (!d.fab) {
    pl_fenetre("Le pluviomètre", "<p class='pl_p'>Charlie : « Un pluviomètre mesure combien d'eau est tombée. On en fait un avec une bouteille en plastique, une règle et des cailloux. Je coupe la bouteille, toi tu me dis comment faire le reste ! »</p><p class='pl_p'>4 petites questions. Une erreur ne coûte rien.</p><p class='pl_p pl_s'>" + esc(SECURITE) + "</p>",
      [{ t: "Commencer (1)", cl: "pl_v", f: () => pl_etape(0) }], "Le pluviomètre. Un pluviomètre mesure combien d'eau est tombée. On en fait un avec une bouteille en plastique, une règle et des cailloux. " + SECURITE, { "1": () => pl_etape(0) });
    return;
  }
  pl_tableau();
}

// ---------- tableau, fiches, lecture ----------
function pl_defiTxt(d) { const n = pl_joursNotes(d); return d.defi ? "Défi réussi : 5 jours de pluie notés !" : "Défi doux : noter " + NB_JOURS_DEFI + " jours de pluie (" + Math.min(n, NB_JOURS_DEFI) + " sur " + NB_JOURS_DEFI + "), sans se presser."; }
function pl_tableau(msg) {
  const d = pl_donnees(); if (!d) return;
  const h = (msg ? "<p class='pl_p pl_ok' role='status'>" + msg + "</p>" : "") + "<p class='pl_p'>Les 7 derniers jours (en millimètres de pluie) :</p>" + pl_imgGraphe(d, pl_jour()) +
    "<p class='pl_p'>" + esc(pl_defiTxt(d)) + "</p><p class='pl_p pl_s'>" + (d.pose ? "Le pluviomètre est posé dans le jardin, près du potager." : "Pose ton pluviomètre dans le jardin, près du potager (touche E).") + "</p>";
  pl_fenetre("Mon pluviomètre", h, [{ t: "1 mm, c'est quoi ? (1)", cl: "pl_v", f: () => pl_fiche(0) }, { t: "Bien lire (2)", cl: "", f: () => pl_fiche(1) }, { t: "Sécurité (3)", cl: "", f: () => pl_fiche(2) }, { t: "Voir le carnet (4)", cl: "pl_g", f: () => pl_versCarnet() }],
    "Mon pluviomètre. " + pl_defiTxt(d), { "1": () => pl_fiche(0), "2": () => pl_fiche(1), "3": () => pl_fiche(2), "4": () => pl_versCarnet() });
}
function pl_fiche(i) {
  const d = pl_donnees(), F = FICHES[i]; if (!d || !F) return;
  let plus = "";
  if (!d.vues[F.id]) { d.vues[F.id] = 1; pl_donner(PIECES_FICHE); plus = "<p class='pl_p pl_ok'>Nouvelle fiche dans le carnet ! +" + PIECES_FICHE + " pièces" + pl_trophee() + "</p>"; pl_sauf(() => sauver()); }
  pl_fenetre(F.t, "<p class='pl_p'>" + esc(F.s) + "</p>" + plus, [{ t: "Le tableau (1)", cl: "pl_v", f: () => pl_tableau() }, { t: "Voir le carnet (2)", cl: "pl_g", f: () => pl_versCarnet() }], F.t + ". " + F.s, { "1": () => pl_tableau(), "2": () => pl_versCarnet() });
}
function pl_lire() {
  const d = pl_donnees(); if (!d || !d.pose) return;
  const mm = Math.round(d.mm * 2) / 2, jour = pl_jour();
  if (mm < 0.5) {
    const v = d.mm > 0.05;
    d.mm = 0; pl_sauf(() => sauver());
    pl_tableau(v ? "Presque rien dans la bouteille : quelques gouttes, moins d'un demi-millimètre. On ne le note pas, mais on vide pour la prochaine pluie." : "Le pluviomètre est vide : il n'a pas plu ici. On ne note rien. Reviens après la pluie !");
    return;
  }
  const dejaJour = typeof d.notes[jour] === "number" && d.notes[jour] >= 0.5;
  d.notes[jour] = Math.round(((d.notes[jour] || 0) + mm) * 10) / 10; d.mm = 0; d.nb++;
  let plus = "";
  if (!dejaJour) { pl_donner(PIECES_LECT); plus = " +" + PIECES_LECT + " pièces."; }
  pl_sauf(() => ajouterAuJournal("J'ai lu mon pluviomètre : " + pl_mmTxt(mm) + " de pluie (" + pl_decrire(mm) + ")."));
  let defi = "";
  if (!d.defi && pl_joursNotes(d) >= NB_JOURS_DEFI) { d.defi = 1; pl_donner(PIECES_DEFI); defi = " Défi réussi : 5 jours de pluie notés ! +" + PIECES_DEFI + " pièces."; pl_sauf(() => ajouterAuJournal("J'ai noté 5 jours de pluie avec mon pluviomètre.")); }
  pl_sauf(() => sauver());
  pl_majObjet(true);
  const lit = String(mm).replace(".", ",");
  pl_tableau("Tu lis " + lit + " mm : c'est une " + pl_decrire(mm) + ". " + lit + " mm, c'est " + lit + " litre" + (mm > 1 ? "s" : "") + " d'eau sur chaque mètre carré du jardin. Tu notes le chiffre, puis tu vides la bouteille." + plus + defi + pl_trophee());
}

// ---------- chaque image ----------
function pl_majObjet(force) {
  const d = pl_donnees();
  if (!ME.groupe || !d) return;
  if (!ME.corps && d.pose && ME.pos) {
    ME.corps = pl_corps(); ME.corps.position.set(ME.pos.x, pl_sol(ME.pos.x, ME.pos.z), ME.pos.z); ME.corps.visible = false; ME.groupe.add(ME.corps); ME.mmAff = -1;
  }
  if (ME.corps && ME.eau && (force || Math.abs(ME.mmAff - d.mm) > 0.05)) { ME.mmAff = d.mm; ME.eau.scale.y = Math.max(0.001, Math.min(0.3, d.mm / 40 * 0.3)); ME.eau.position.y = 0.065 + ME.eau.scale.y / 2; }
}
function majPluvio(dt, t, jp) {
  if (!ME.pret || !jp) return;
  if (!ME.pos) { pl_sauf(() => lieuxEssais().forcer()); ME.pos = pl_chercherPlace(); }   // une seule fois, quand tous les lieux du village existent
  const p = pl_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; ME.cumul = 0; if (ME.corps && ME.corps.parent) ME.corps.parent.remove(ME.corps); ME.corps = null; ME.eau = null; ME.mmAff = -1; }
  ME.t += dt || 0; ME.dernier += dt || 0; ME.cumul += Math.min(dt || 0, 1.5);
  if (ME.dernier < 0.4) return;
  const pas = ME.cumul; ME.dernier = 0; ME.cumul = 0;
  const d = pl_donnees(); if (!d) return;
  if (d.pose) {   // la pluie du jeu remplit la bouteille, en millimètres par heure de jeu (quelques millimètres pour une journée de pluie)
    const m = pl_meteo(), a = pl_amb(), vit = a && isFinite(a.vitesseJour) ? a.vitesseJour : 0;
    const taux = m === "pluie" ? 0.5 + pl_hash(Math.floor(((p && p.secondes) || 0) / 100), 11) * 0.5 : m === "orage" ? 2 + pl_hash(Math.floor(((p && p.secondes) || 0) / 100), 13) * 2 : 0;
    if (taux > 0) d.mm = Math.min(MM_MAX, d.mm + pas * vit * taux);
    pl_majObjet(false);
  }
  if (ME.corps) ME.corps.visible = d.pose && Math.hypot(jp.x - ME.pos.x, jp.z - ME.pos.z) < PORTEE;
}
function pluvioProche(p) {
  if (!ME.pret || !p || !ME.pos || ME.fenetre) return null;
  const d = pl_donnees(); if (!d || !d.fab) return null;
  const dd = Math.hypot(p.x - ME.pos.x, p.z - ME.pos.z);
  if (!d.pose) {
    if (dd > RAYON_POSE) return null;
    return { texte: "Appuie sur E pour poser ton pluviomètre ici, dans le jardin (endroit dégagé)", faire: () => {
      d.pose = 1; d.mm = 0; pl_sauf(() => ajouterAuJournal("J'ai posé mon pluviomètre dans le jardin, en terrain dégagé.")); pl_sauf(() => sauver()); pl_majObjet(true);
      pl_msg("Pluviomètre posé ! Quand il pleuvra, reviens lire la hauteur d'eau (touche E).", 5500);
    } };
  }
  if (dd > RAYON_E) return null;
  if (pl_meteo() === "orage") return { texte: "Orage : on rentre ! On lira le pluviomètre après (appuie sur E pour voir le tableau)", faire: () => pl_tableau() };
  return { texte: d.mm >= 0.5 ? "Appuie sur E pour lire le pluviomètre (il y a de l'eau) puis le vider" : "Appuie sur E pour regarder le pluviomètre (le tableau des jours de pluie)", faire: () => { if (d.mm >= 0.05) pl_lire(); else pl_tableau(); } };
}

function construirePluvio(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.corps = null; ME.eau = null; ME.laPartie = null; ME.fenetre = false; ME.mmAff = -1;
  ME.pos = null;
  ME.pret = true;
}

// ---------- l'onglet « Pluviomètre » du carnet ----------
function pluvioHtml() {
  const d = pl_donnees();
  let h = "<div id='pl_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌧️ Mon pluviomètre</h3><button type='button' class='k_btn' onclick='pluvioEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le pluviomètre apparaît quand une partie est lancée.</p></div>";
  h += "<p>Un pluviomètre mesure l'eau de pluie tombée, en millimètres. On le fabrique à l'atelier (c'est un adulte qui coupe la bouteille), puis on le pose dans le jardin. 1 mm de pluie, c'est 1 litre d'eau sur 1 mètre carré.</p>";
  h += "<p><b>" + (d.fab ? (d.pose ? "Pluviomètre posé dans le jardin" : "Pluviomètre fabriqué, à poser dans le jardin") : "Pas encore fabriqué : va voir Charlie à l'atelier") + "</b> · " + esc(pl_defiTxt(d)) + (pluvioComplet(pl_partie()) ? " · 🏆 Trophée « Pluie au pluviomètre »" : "") + "</p>";
  h += "<p>Les 7 derniers jours :</p>" + pl_imgGraphe(d, pl_jour()).replace("class='pl_gr'", "style='display:block;width:min(100%,520px);height:auto;border-radius:10px;border:3px solid #3a78b0;margin:6px 0'");
  FICHES.forEach(F => {
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a'><b>" + esc(F.t) + "</b>" + (d.vues[F.id] ? "<br>" + esc(F.s) : "<br>Ouvre le tableau près du pluviomètre pour lire cette fiche.") + "</div>";
  });
  return h + "</div>";
}
function pluvioEcouter() { pl_sauf(() => { const el = document.getElementById("pl_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "pluvio" }); }); }

function pluvioEssais() {
  return { pret: ME.pret, groupe: ME.groupe, donnees: pl_donnees(), fenetre: ME.fenetre, pos: pl_donnees() && pl_donnees().pose ? ME.pos : null, place: ME.pos, corps: ME.corps || null,
    objets: ME.corps ? ME.corps.children.length : 0, visible: ME.corps ? ME.corps.visible : false, lire: pl_lire, tableau: pl_tableau, fiche: pl_fiche, ouvrir: pluvioOuvrir, etape: pl_etape,
    ajouter: mm => { const d = pl_donnees(); if (d) { d.mm = Math.min(MM_MAX, d.mm + mm); pl_majObjet(true); } }, meteo: pl_meteo };
}

window.construirePluvio = construirePluvio; window.majPluvio = majPluvio; window.pluvioProche = pluvioProche; window.pluvioOuvrir = pluvioOuvrir;
window.pluvioHtml = pluvioHtml; window.pluvioEcouter = pluvioEcouter; window.pluvioComplet = pluvioComplet; window.pluvioEssais = pluvioEssais;
})();
