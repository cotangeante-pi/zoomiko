// ecoute.js : LA MINUTE D'ÉCOUTE (A-FAIRE section 39, Codeur 179).
// À quelques endroits calmes (la prairie, la forêt, l'étang, le soir près du refuge), on peut s'asseoir une minute (E) : l'écran se calme (fondu sombre, un cercle qui respire lentement ;
// avec « réduire les animations » : une minute plus courte, 30 s, et un cercle immobile). Le jeu joue doucement 3 à 5 vrais sons de l'endroit, de l'heure et de la saison, à des moments différents.
// Ensuite l'enfant coche ce qu'il a entendu parmi des cartes dessinées (canvas). Une erreur est expliquée, sans aucune pénalité. Chaque son reconnu a sa fiche vraie, et va dans le carnet.
// SONS : on réutilise les sons déjà fabriqués par sons.js (effet « nuit-vent », « nuit-feuilles », « nuit-ruisseau », « nuit-grillon », « hulotte », cri d'un petit oiseau et d'une grenouille).
//   Si les cris sont coupés dans les réglages, un tout petit chant d'oiseau / de grenouille est fabriqué ici (Web Audio, très doux). Aucun fichier son, rien à télécharger.
// SOUS-TITRES : pendant la minute, le nom de chaque son s'affiche si l'option « sous-titres des sons » (bouton de la fenêtre) est mise, ou si le son du jeu est coupé : on peut jouer sans entendre.
// INTERFACE (globales) : ecouteProche(p) -> null ou { texte, faire } (jeu.js, invite) ; ecouteOuvrir(lieu?) ; ecouteHtml() / ecouteEcouter() : onglet « Écoute » du carnet ;
//   ecouteComplet(partie) : trophée ; ecouteEssais() : pour les tests.
// DONNÉES : partie.ecoute = { v, sons: { id : nombre de fois reconnu }, lieux: { id : 1 }, minutes, parfait, st (1 : sous-titres) }. Les anciennes parties n'ont rien : tout est vérifié à la lecture.
// Aucun objet 3D. Pendant la minute, la musique et l'ambiance du jeu sont baissées (puis remises), pour que les sons à reconnaître s'entendent.
"use strict";

(function () {
const PIECES_SON = 2, PIECES_MINUTE = 5, PIECES_PARFAIT = 5;
const DUREE = 60, DUREE_REDUITE = 30;   // secondes
const REFUGE = { x: -17, z: -22 };      // le jardin refuge (refuge.js)
const LIEUX = {
  pre: { id: "pre", nom: "la prairie", titre: "Écouter la prairie" },
  foret: { id: "foret", nom: "la forêt", titre: "Écouter la forêt" },
  etang: { id: "etang", nom: "le bord de l'étang", titre: "Écouter l'étang" },
  refuge: { id: "refuge", nom: "le jardin du refuge", titre: "Écouter le refuge ce soir" }
};
const TOUS = ["pre", "foret", "etang", "refuge"];
// effet : un son déjà dans sons.js ; cri : le nom d'une créature dont la voix est celle du vrai animal. ok(heure, saison) : le son existe-t-il à ce moment ?
const SONS_DEF = [
  { id: "oiseau", nom: "Un oiseau qui chante", cri: "Siffloton", lieux: TOUS, ok: h => h >= 5.5 && h < 19.5,
    quand: "On entend surtout les oiseaux pendant la journée, et le plus fort tôt le matin. La nuit, la plupart dorment.",
    fiche: "Un oiseau chante surtout pour dire « cette place est à moi » et pour appeler un partenaire. Chaque espèce a son chant, et beaucoup d'oiseaux chantent le plus au lever du jour. L'oiseau chante avec un organe au fond de sa gorge, le syrinx, qui lui permet même de faire deux notes à la fois.",
    leg: "Un oiseau chante, quelques notes aiguës." },
  { id: "vent", nom: "Le vent", effet: "nuit-vent", lieux: TOUS, ok: () => true,
    quand: "Le vent peut souffler partout, à toute heure.",
    fiche: "Le vent, c'est de l'air qui se déplace : l'air chaud monte et l'air plus frais vient prendre sa place. On n'entend pas le vent lui-même, on entend ce qu'il fait : il siffle entre les brins d'herbe, les branches et les murs, et plus il va vite, plus le bruit est fort.",
    leg: "Le vent souffle doucement." },
  { id: "feuilles", nom: "Les feuilles et l'herbe qui bruissent", effet: "nuit-feuilles", lieux: TOUS, ok: () => true,
    quand: "Les feuilles et l'herbe bruissent dès qu'un peu d'air passe.",
    fiche: "Quand l'air passe, les feuilles et les brins d'herbe se frottent les uns contre les autres : ce petit froissement s'appelle un bruissement. Une feuille fine et sèche fait un bruit plus sec qu'une feuille fraîche et souple.",
    leg: "Des feuilles et de l'herbe qui bruissent." },
  { id: "ruisseau", nom: "L'eau qui coule", effet: "nuit-ruisseau", lieux: ["etang"], ok: () => true,
    quand: "On entend l'eau qui coule au bord de l'étang et de la rivière, pas dans la prairie.",
    fiche: "L'eau d'un ruisseau descend toujours vers le bas, parce que la pente l'y pousse. Le clapotis vient de l'eau qui cogne les cailloux et de milliers de petites bulles qui éclatent. Plus l'eau va vite, plus le bruit est aigu et fort.",
    leg: "De l'eau qui coule sur les cailloux." },
  { id: "grillon", nom: "Un grillon", effet: "nuit-grillon", lieux: ["pre", "foret", "refuge"], ok: (h, s) => s === "été" && (h >= 16.5 || h < 6.5),
    quand: "Le grillon chante en été, surtout le soir et la nuit. Ce n'est pas la bonne saison ou la bonne heure.",
    fiche: "Le grillon chante en frottant ses ailes l'une contre l'autre : sur l'une il y a une petite râpe, sur l'autre un grattoir, comme un peigne que l'on gratte avec une règle. Seuls les mâles chantent, pour appeler les femelles. Et plus il fait chaud, plus ils chantent vite. Le grillon entend avec de petites oreilles situées sur ses pattes avant !",
    leg: "Un grillon chante : cri-cri, cri-cri." },
  { id: "grenouille", nom: "Une grenouille", cri: "Clapotin", lieux: ["etang", "refuge"], ok: (h, s) => (s === "printemps" || s === "été") && (h >= 17 || h < 6),
    quand: "Les grenouilles chantent au printemps et en été, le soir et la nuit, près de l'eau.",
    fiche: "Pour chanter, la grenouille mâle gonfle sa gorge : l'air va et vient entre ses poumons et un ou deux sacs vocaux, comme un petit ballon qui amplifie le son. Elle chante surtout au printemps, le soir, au bord de l'eau, pour appeler les femelles. Il vaut mieux ne pas la toucher : sa peau est très fragile.",
    leg: "Une grenouille coasse au bord de l'eau." },
  { id: "hulotte", nom: "Une chouette hulotte", effet: "hulotte", lieux: ["foret", "refuge", "pre"], ok: h => h >= 19 || h < 5.5,
    quand: "La chouette hulotte sort la nuit : on ne l'entend pas en plein jour.",
    fiche: "La chouette hulotte appelle avec un « hou, hou-ouou » grave, surtout la nuit, pour dire où est son territoire. Elle chasse les souris et les campagnols dans le noir : elle voit et entend très bien, et le bord de ses plumes est frangé, ce qui rend son vol presque silencieux.",
    leg: "Une chouette hulotte appelle : hou, hou-ouou." }
];
const SON_ID = {}; SONS_DEF.forEach(s => { SON_ID[s.id] = s; });
const SPECIAUX = ["grenouille", "grillon", "hulotte"];

// ---------- petits outils ----------
function ec_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ec_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ec_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function ec_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function ec_msg(t, ms) { ec_sauf(() => messageTemporaire(t, ms || 4500)); }
function ec_donner(n) { const p = ec_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ec_sauf(() => majEquipe()); ec_sauf(() => sonEffet("piece")); } }
function ec_trophee() {
  let tro = ""; const p = ec_partie();
  ec_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function ec_donnees() {
  const p = ec_partie(); if (!p) return null;
  let d = p.ecoute;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.ecoute = {};
  d.v = 1;
  const nb = (x, max) => (typeof x === "number" && isFinite(x)) ? Math.max(0, Math.min(max, Math.floor(x))) : 0;
  if (!d.sons || typeof d.sons !== "object" || Array.isArray(d.sons)) d.sons = {};
  for (const k of Object.keys(d.sons)) { if (!SON_ID[k]) delete d.sons[k]; else { d.sons[k] = nb(d.sons[k], 99999); if (!d.sons[k]) delete d.sons[k]; } }
  if (!d.lieux || typeof d.lieux !== "object" || Array.isArray(d.lieux)) d.lieux = {};
  for (const k of Object.keys(d.lieux)) if (!LIEUX[k] || !d.lieux[k]) delete d.lieux[k]; else d.lieux[k] = 1;
  d.minutes = nb(d.minutes, 99999); d.parfait = nb(d.parfait, 99999); d.st = d.st ? 1 : 0;
  return d;
}
function ecouteComplet(p) {
  try {
    const d = p && p.ecoute; if (!d || typeof d !== "object" || !d.sons || typeof d.sons !== "object") return false;
    return SONS_DEF.every(s => typeof d.sons[s.id] === "number" && d.sons[s.id] >= 1) && Object.keys(d.lieux || {}).filter(k => LIEUX[k] && d.lieux[k]).length >= 3;
  } catch (e) { return false; }
}
function ec_son() { try { return typeof SONS !== "undefined" ? SONS : null; } catch (e) { return null; } }
function ec_muet() {   // le son du jeu est coupé (réglage, ou « son coupé » du menu)
  const s = ec_son(); if (!s) return true;
  try { if (typeof sonActive !== "undefined" && !sonActive) return true; } catch (e) { /* rien */ }
  return !!ec_sauf(() => s._volumes().coupe);
}

// ---------- quels sons, ici et maintenant ? ----------
function ec_lieu(p) {
  const a = ec_amb(), m = (function () { try { return typeof monde !== "undefined" ? monde : null; } catch (e) { return null; } })();
  if (!a || !m || !p) return null;
  const h = typeof a.heure === "number" ? a.heure : 12;
  if (h >= 17 && h < 21 && Math.hypot(p.x - REFUGE.x, p.z - REFUGE.z) < 14) return LIEUX.refuge;
  const z = ec_sauf(() => m.zoneA(p.x, p.z));
  if (z === "pré" && Math.hypot(p.x - 0, p.z + 3) > 44) return LIEUX.pre;
  if (z === "forêt") return LIEUX.foret;
  if (z === "étang et rivière") return LIEUX.etang;
  return null;
}
function ec_candidats(lieu, h, s) { return SONS_DEF.filter(x => x.lieux.indexOf(lieu) >= 0 && x.ok(h, s)); }
function ec_melange(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function ec_choisir(lieu, h, s) {   // 3 à 5 sons ; les sons de saison (grenouille, grillon, hulotte) passent d'abord
  const c = ec_candidats(lieu, h, s), n = Math.min(c.length, 3 + Math.floor(Math.random() * 3));
  const sp = ec_melange(c.filter(x => SPECIAUX.indexOf(x.id) >= 0)).slice(0, 2), reste = ec_melange(c.filter(x => sp.indexOf(x) < 0));
  return ec_melange(sp.concat(reste).slice(0, n));
}

// ---------- jouer un son ----------
let ac = null, mg = null;
function ec_synth(id) {   // petit chant fabriqué ici quand les cris sont coupés (Web Audio, très doux)
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  if (!ac) { ac = new C(); mg = ac.createGain(); mg.connect(ac.destination); }
  if (ac.state === "suspended") ac.resume();
  const v = ec_sauf(() => ec_son()._volumes().general); mg.gain.value = 0.5 * (typeof v === "number" ? v : 0.6);
  const note = (f0, f1, t, dur, g, type, filt) => {
    const o = ac.createOscillator(), e = ac.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + dur * 0.3); e.gain.linearRampToValueAtTime(0, t + dur);
    let sortie = e; if (filt) { const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = filt; f.Q.value = 2; e.connect(f); sortie = f; }
    o.connect(e); sortie.connect(mg); o.start(t); o.stop(t + dur + 0.05);
  };
  const t = ac.currentTime + 0.02;
  if (id === "oiseau") { for (let i = 0; i < 4; i++) note(2600 + i * 150, 3400 - i * 120, t + i * 0.13, 0.1, 0.07); }
  else { for (let i = 0; i < 3; i++) note(170, 120, t + i * 0.28, 0.2, 0.12, "sawtooth", 360); }
}
function ec_jouer(id) {
  const s = ec_son(), d = SON_ID[id]; if (!s || !d || ec_muet()) return false;
  ec_sauf(() => s.activer());
  if (d.effet) { s.effet(d.effet); return true; }
  if (d.cri) { if (ec_sauf(() => s.cri(d.cri, { contexte: "combat" }))) return true; ec_sauf(() => ec_synth(id)); return true; }
  return false;
}

// ---------- les dessins des cartes (canvas 2D) ----------
const DESSINS = {
  oiseau(c) { c.fillStyle = "#c97b3c"; c.beginPath(); c.ellipse(46, 40, 22, 15, -0.2, 0, 7); c.fill(); c.fillStyle = "#e9b24f"; c.beginPath(); c.arc(66, 30, 10, 0, 7); c.fill();
    c.fillStyle = "#e8943a"; c.beginPath(); c.moveTo(75, 28); c.lineTo(86, 32); c.lineTo(75, 35); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(68, 28, 1.8, 0, 7); c.fill();
    c.fillStyle = "#8a4f22"; c.beginPath(); c.ellipse(42, 38, 12, 7, -0.5, 0, 7); c.fill(); c.fillStyle = "#8a4f22"; c.beginPath(); c.moveTo(26, 38); c.lineTo(8, 32); c.lineTo(10, 44); c.fill();
    c.strokeStyle = "#7a5a2a"; c.lineWidth = 2; c.beginPath(); c.moveTo(42, 54); c.lineTo(42, 60); c.moveTo(52, 54); c.lineTo(52, 60); c.stroke();
    c.strokeStyle = "#3a2a6a"; c.lineWidth = 1.6; [[78, 14], [84, 8], [88, 18]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 3, 0.5, 5.5); c.stroke(); }); },
  vent(c) { c.strokeStyle = "#6a8fb0"; c.lineWidth = 3; c.lineCap = "round";
    [[10, 20, 70], [18, 32, 84], [8, 44, 60]].forEach((l, i) => { c.beginPath(); c.moveTo(l[0], l[1]); c.bezierCurveTo(l[0] + 20, l[1] - 8, l[2] - 20, l[1] + 8, l[2], l[1]); c.arc(l[2], l[1] - 5 - i, 5, 1.5, -2.2, true); c.stroke(); });
    c.strokeStyle = "#4f9a3c"; c.lineWidth = 2.4; for (let x = 12; x < 88; x += 7) { c.beginPath(); c.moveTo(x, 62); c.quadraticCurveTo(x + 4, 54, x + 9, 52 - (x % 3) * 3); c.stroke(); } },
  feuilles(c) { const f = (x, y, r, col) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = col; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(14, -2, 0, 18); c.quadraticCurveTo(-14, -2, 0, -18); c.fill();
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 17); c.stroke(); c.restore(); };
    f(28, 34, -0.7, "#5aa63c"); f(50, 28, 0.2, "#3f8a30"); f(72, 36, 0.8, "#c98a2a"); f(46, 48, 1.4, "#7ab648"); },
  ruisseau(c) { c.fillStyle = "#9aa3a8"; [[12, 56, 9], [30, 59, 7], [72, 57, 10], [86, 60, 6]].forEach(p => { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2] * 0.6, 0, 0, 7); c.fill(); });
    c.strokeStyle = "#3f86c8"; c.lineWidth = 3.2; c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 6; x <= 90; x += 4) { const y = 14 + i * 10 + Math.sin(x / 7 + i) * 3; if (x === 6) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "#cfe8f8"; [[30, 22], [58, 30], [74, 18], [44, 42]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 2.4, 0, 7); c.fill(); }); },
  grillon(c) { c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(70, 26); c.quadraticCurveTo(84, 12, 92, 6); c.moveTo(72, 28); c.quadraticCurveTo(88, 22, 94, 18); c.stroke();
    c.fillStyle = "#4a3320"; c.beginPath(); c.ellipse(48, 38, 26, 12, 0, 0, 7); c.fill(); c.beginPath(); c.arc(72, 32, 9, 0, 7); c.fill();
    c.fillStyle = "#6a4a2c"; c.beginPath(); c.ellipse(42, 33, 20, 7, -0.1, 0, 7); c.fill(); c.strokeStyle = "#3a2a1a"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(34, 46); c.lineTo(22, 58); c.lineTo(14, 56); c.moveTo(50, 48); c.lineTo(52, 60); c.moveTo(62, 46); c.lineTo(72, 58); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(75, 30, 2, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(75.6, 30, 1, 0, 7); c.fill(); },
  grenouille(c) { c.fillStyle = "#4fa84a"; c.beginPath(); c.ellipse(48, 42, 28, 16, 0, 0, 7); c.fill(); c.beginPath(); c.arc(30, 28, 8, 0, 7); c.arc(66, 28, 8, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(30, 27, 4.6, 0, 7); c.arc(66, 27, 4.6, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(31, 27, 2.4, 0, 7); c.arc(65, 27, 2.4, 0, 7); c.fill();
    c.fillStyle = "#e8a0a8"; c.beginPath(); c.ellipse(48, 48, 13, 9, 0, 0, 7); c.fill(); c.strokeStyle = "#2f6a2c"; c.lineWidth = 2; c.beginPath(); c.arc(48, 38, 12, 0.3, 2.84); c.stroke();
    c.fillStyle = "#3f8a3a"; c.beginPath(); c.ellipse(18, 56, 12, 4, 0.2, 0, 7); c.ellipse(78, 56, 12, 4, -0.2, 0, 7); c.fill(); },
  hulotte(c) { c.fillStyle = "#7a5a3a"; c.beginPath(); c.ellipse(48, 38, 24, 26, 0, 0, 7); c.fill(); c.fillStyle = "#b99a72"; c.beginPath(); c.ellipse(48, 46, 14, 15, 0, 0, 7); c.fill();
    c.fillStyle = "#d8c8a4"; c.beginPath(); c.arc(38, 28, 10, 0, 7); c.arc(58, 28, 10, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(38, 28, 6, 0, 7); c.arc(58, 28, 6, 0, 7); c.fill();
    c.fillStyle = "#e6b04a"; c.beginPath(); c.moveTo(44, 34); c.lineTo(52, 34); c.lineTo(48, 42); c.fill(); c.fillStyle = "#7a5a3a"; c.beginPath(); c.moveTo(28, 16); c.lineTo(34, 24); c.lineTo(26, 26); c.moveTo(68, 16); c.lineTo(62, 24); c.lineTo(70, 26); c.fill();
    c.strokeStyle = "#5a3f26"; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 64); c.lineTo(82, 64); c.stroke(); }
};
function ec_canvas(id, w) {
  const cv = document.createElement("canvas"); cv.width = 96; cv.height = 64; cv.className = "ec_dessin"; cv.setAttribute("aria-hidden", "true"); if (w) cv.style.width = w + "px";
  const c = cv.getContext("2d"); c.fillStyle = "#eaf4ea"; c.fillRect(0, 0, 96, 64); ec_sauf(() => DESSINS[id](c)); return cv;
}

// ---------- fenêtres (même style que les autres lieux, préfixe ec_) ----------
let fond = null, cleFen = null, etatAvant = "pre", enEtat = false, calme = null, volMus = null;
const ST = { lieu: null, joues: [], seq: 0, quiz: null, vitesse: 1, forceH: null, forceS: null };
function ec_css() {
  if (document.getElementById("ec_css")) return;
  const s = document.createElement("style"); s.id = "ec_css";
  s.textContent =
    "#ec_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,26,24,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ec_boite{background:#f1f6f0;color:#1c2a22;border-radius:16px;border:6px solid #4a8a5c;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#ec_boite h2{margin:0 0 8px;text-align:center}.ec_p{margin:6px 0;line-height:1.45}.ec_s{font-size:.9em;opacity:.88}.ec_ok{color:#1f6a3a;font-weight:700}.ec_non{color:#8a4a12;font-weight:700}" +
    ".ec_liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:8px 0}" +
    ".ec_carte{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border-radius:12px;background:#e3eee2;border:3px solid #a9c8ae;text-align:center;font:inherit;color:inherit;cursor:pointer;min-height:48px}" +
    ".ec_carte:focus{outline:3px solid #d58a1a}.ec_carte[aria-pressed=true]{background:#cfe9d2;border-color:#2f7a45}.ec_carte[aria-pressed=true]::after{content:'✓ coché';font-weight:800;color:#1f6a3a}" +
    ".ec_carte.ec_bon{border-color:#2f7a45;background:#d6f0da}.ec_carte.ec_mal{border-color:#c9822a;background:#fbead2}.ec_carte.ec_rate{border-color:#4a6aa8;border-style:dashed}" +
    ".ec_dessin{width:96px;max-width:100%;height:auto;border-radius:8px}" +
    ".ec_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ec_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#d6e6d8;color:#1c2a22}" +
    ".ec_b.ec_v{background:#2f7a45;color:#fff}.ec_b.ec_g{background:#66707a;color:#fff}.ec_b:focus{outline:3px solid #d58a1a}" +
    ".ec_fi{margin:10px 0;padding:8px 0;border-top:1px dashed #8a9a8c}.ec_fi b{display:block}" +
    "#ec_calme{position:fixed;inset:0;z-index:75;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;box-sizing:border-box;background:radial-gradient(circle at 50% 40%,#16303a,#08141a);color:#d9ece4;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center;opacity:0}" +
    "#ec_calme.ec_visible{opacity:1;transition:opacity 1.4s ease}#ec_calme.ec_sans{transition:none}" +
    "#ec_cercle{width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#9fd6c0,#3f8a78);box-shadow:0 0 40px rgba(120,200,170,.45)}" +
    "#ec_calme.ec_anim #ec_cercle{animation:ec_resp 8s ease-in-out infinite}@keyframes ec_resp{0%,100%{transform:scale(.62)}50%{transform:scale(1.08)}}" +
    "#ec_calme p{margin:0;max-width:30em;line-height:1.5;font-size:1.05em}#ec_resp{font-size:1.4em;min-height:1.6em;font-weight:600}#ec_temps{opacity:.8;font-size:.95em}" +
    "#ec_st{min-height:2.8em;font-size:1.15em;font-weight:700;background:rgba(0,0,0,.35);border-radius:10px;padding:8px 14px;max-width:30em}#ec_st:empty{background:none}" +
    "#ec_calme .ec_b{background:#d6e6d8;color:#10241c}#ec_barre{width:min(300px,70vw);height:6px;background:rgba(255,255,255,.2);border-radius:3px;overflow:hidden}#ec_barre i{display:block;height:100%;width:0;background:#9fd6c0}" +
    "@media (max-width:600px){#ec_boite{padding:12px}.ec_liste{grid-template-columns:repeat(2,1fr)}#ec_cercle{width:120px;height:120px}}";
  document.head.appendChild(s);
}
function ec_entrerEtat() { if (enEtat) return; try { etatAvant = etat === "album" ? "pre" : etat; etat = "album"; enEtat = true; } catch (e) { etatAvant = "pre"; } ec_sauf(() => { for (const k in touches) touches[k] = false; }); }
function ec_sortirEtat() { if (!enEtat) return; enEtat = false; try { etat = etatAvant; } catch (e) { /* rien */ } }
function ec_remettreMusique() { if (volMus !== null) { const s = ec_son(); ec_sauf(() => s.volumeMusique(volMus)); volMus = null; } }
function ec_arreterCalme() {
  if (!calme) return;
  calme.timers.forEach(t => clearTimeout(t)); clearInterval(calme.iv); window.removeEventListener("keydown", calme.cle, true);
  if (calme.el.parentNode) calme.el.remove(); calme = null; ST.seq++;
}
function ec_fermer() {
  ec_arreterCalme();
  if (fond) { window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; cleFen = null; }
  ec_remettreMusique(); ST.quiz = null;
  ec_sauf(() => VOIX.arreter()); ec_sortirEtat();
}
function ec_fenetre(titre, html, boutons, texteVoix, touchesF) {
  ec_css();
  if (fond) { window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; }
  ec_entrerEtat();
  fond = document.createElement("div"); fond.id = "ec_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ec_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ec_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ec_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    bt.addEventListener("click", x.f); nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined" && texteVoix) {
    const bv = VOIX.bouton(() => texteVoix, "ec_b ec_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); VOIX.lire(texteVoix, { origine: "ecoute" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ec_b ec_g"; fer.id = "ec_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => ec_fermer()); nav.appendChild(fer);
  cleFen = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ec_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleFen, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- l'accueil ----------
function ec_heureSaison() {
  const a = ec_amb() || {};
  return { h: ST.forceH !== null ? ST.forceH : (typeof a.heure === "number" ? a.heure : 12), s: ST.forceS || ec_sauf(() => a.saisonNom()) || "printemps" };
}
function ec_accueil(lieuId) {
  const d = ec_donnees(); if (!d) return;
  const lieu = LIEUX[lieuId] || ST.lieu; if (!lieu) return;
  ST.lieu = lieu;
  const red = ec_reduit(), dur = red ? DUREE_REDUITE : DUREE, st = d.st === 1, muet = ec_muet();
  ec_fenetre(lieu.titre,
    "<p class='ec_p'>Assieds-toi, ferme les yeux si tu veux, et écoute " + esc(lieu.nom) + " pendant " + (red ? "une petite demi-minute" : "une minute") + ". Le jeu va jouer tout doucement quelques vrais sons de cet endroit, à des moments différents. Ensuite, tu diras ce que tu as entendu.</p>" +
    "<p class='ec_p ec_s'>Quand on se tait et qu'on écoute, on remarque beaucoup plus de choses autour de soi : des sons qu'on n'entendait pas avant. C'est aussi un bon moment pour se poser et respirer doucement.</p>" +
    (muet ? "<p class='ec_p ec_non' role='status'>Le son du jeu est coupé : le nom de chaque son s'écrira à l'écran, et tu pourras jouer quand même.</p>" : "") +
    "<p class='ec_p ec_s'>Sons joués : entre 3 et 5. Tu peux arrêter avant la fin avec « Terminer ». Le volume se règle dans les Réglages.</p>" +
    "<p class='ec_p'><b>Sons déjà reconnus : " + Object.keys(d.sons).length + " sur " + SONS_DEF.length + "</b>.</p>",
    [{ t: "S'asseoir et écouter (1)", cl: "ec_v", id: "ec_go", f: () => ec_minute() },
     { t: "Sous-titres : " + (st ? "oui" : "non") + " (2)", id: "ec_stbt", f: () => { d.st = d.st ? 0 : 1; ec_sauf(() => sauver()); ec_accueil(lieu.id); } },
     { t: "Le carnet (3)", f: () => ec_versCarnet() }],
    lieu.titre + ". Assieds-toi et écoute une minute. Le jeu va jouer quelques vrais sons de l'endroit, puis tu diras ce que tu as entendu.",
    { "1": () => ec_minute(), "2": () => { d.st = d.st ? 0 : 1; ec_accueil(lieu.id); }, "3": () => ec_versCarnet() });
}
function ec_versCarnet() {
  ec_fermer(); ec_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "ecoute"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}

// ---------- la minute ----------
function ec_minute() {
  const lieu = ST.lieu, d = ec_donnees(); if (!lieu || !d) return;
  const hs = ec_heureSaison(), choix = ec_choisir(lieu.id, hs.h, hs.s);
  ec_fermer(); ec_css(); ec_entrerEtat();
  const red = ec_reduit(), dur = (red ? DUREE_REDUITE : DUREE), seq = ++ST.seq, v = ST.vitesse || 1;
  ST.joues = []; ST.dispos = ec_candidats(lieu.id, hs.h, hs.s).map(x => x.id);
  const s = ec_son(); volMus = ec_sauf(() => s._volumes().musique); if (typeof volMus !== "number") volMus = null; else ec_sauf(() => s.volumeMusique(0));
  ec_sauf(() => s.activer());
  const el = document.createElement("div"); el.id = "ec_calme"; el.className = red ? "ec_sans" : "ec_anim";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Minute d'écoute");
  el.innerHTML = "<div id='ec_cercle' aria-hidden='true'></div><p id='ec_resp'>" + (red ? "Respire doucement." : "Respire…") + "</p>" +
    "<p>Ferme les yeux, ou regarde le cercle. Écoute " + esc(lieu.nom) + ".</p><div id='ec_barre' aria-hidden='true'><i></i></div><p id='ec_temps'></p><div id='ec_st' role='status' aria-live='polite'></div>";
  const fin = document.createElement("button"); fin.type = "button"; fin.className = "ec_b"; fin.id = "ec_terminer"; fin.textContent = "Terminer"; fin.addEventListener("click", () => ec_finMinute());
  el.appendChild(fin); document.body.appendChild(el);
  calme = { el, timers: [], iv: 0, t0: performance.now(), dur, cle: null, v };
  calme.cle = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ec_fermer(); } else if (e.key === "Tab" || e.key === "Enter" || e.key === " ") return; else e.stopPropagation();
  };
  window.addEventListener("keydown", calme.cle, true);
  requestAnimationFrame(() => { if (calme) el.classList.add("ec_visible"); }); if (red) el.classList.add("ec_visible");
  fin.focus();
  // les moments : le premier après un petit silence, puis régulièrement espacés avec un peu de hasard
  const n = choix.length, tranche = dur * 0.8 / n;
  choix.forEach((x, i) => {
    const t = (dur * 0.1 + i * tranche + Math.random() * tranche * 0.25) / v;
    calme.timers.push(setTimeout(() => { if (seq !== ST.seq) return; ec_unSon(x.id); }, t * 1000));
  });
  const txt = el.querySelector("#ec_temps"), bar = el.querySelector("#ec_barre i"), resp = el.querySelector("#ec_resp");
  calme.iv = setInterval(() => {
    if (seq !== ST.seq || !calme) return;
    const e = (performance.now() - calme.t0) / 1000 * v, reste = Math.max(0, Math.ceil(dur - e));
    if (txt) txt.textContent = "Encore " + reste + " s";
    if (bar) bar.style.width = Math.min(100, e / dur * 100) + "%";
    if (resp && !red) resp.textContent = (Math.floor(e / 4) % 2 === 0) ? "Inspire…" : "Expire…";
    if (e >= dur) ec_finMinute();
  }, 250);
}
function ec_unSon(id) {
  const d = SON_ID[id]; if (!d || !calme) return;
  ec_jouer(id); if (ST.joues.indexOf(id) < 0) ST.joues.push(id);
  const dd = ec_donnees(), box = document.getElementById("ec_st");
  if (box && ((dd && dd.st === 1) || ec_muet())) { box.textContent = "🔊 " + d.leg; ST.seq2 = (ST.seq2 || 0) + 1; const k = ST.seq2; setTimeout(() => { const b = document.getElementById("ec_st"); if (b && ST.seq2 === k) b.textContent = ""; }, 4500 / (calme ? calme.v : 1)); }
}
function ec_finMinute() {
  if (!calme) return;
  const joues = ST.joues.slice(); ec_arreterCalme(); ec_remettreMusique();
  const d = ec_donnees(); if (d && ST.lieu) { d.lieux[ST.lieu.id] = 1; }
  if (!joues.length) {
    ec_fenetre("Déjà fini ?", "<p class='ec_p'>Tu as arrêté avant le premier son. Ce n'est pas grave : on peut recommencer quand tu veux.</p>",
      [{ t: "Recommencer (1)", cl: "ec_v", f: () => ec_accueil(ST.lieu.id) }], "Tu as arrêté avant le premier son. Ce n'est pas grave, on peut recommencer.", { "1": () => ec_accueil(ST.lieu.id) });
    return;
  }
  ec_quiz(joues);
}

// ---------- « qu'as-tu entendu ? » ----------
function ec_quiz(joues) {
  const autres = ec_melange(SONS_DEF.map(x => x.id).filter(id => joues.indexOf(id) < 0)).slice(0, Math.max(2, Math.min(3, 7 - joues.length)));
  const cartes = ec_melange(joues.concat(autres));
  ST.quiz = { joues, cartes, coche: {} };
  const touchesF = { v: () => ec_valider() };
  cartes.forEach((id, i) => { touchesF[String(i + 1)] = () => ec_cocher(id); });
  ec_fenetre("Qu'as-tu entendu ?",
    "<p class='ec_p'>Touche les images des sons que tu as entendus pendant la minute (tu peux aussi utiliser les touches 1 à " + cartes.length + "), puis « C'est tout ». Si tu hésites, ce n'est pas grave : il n'y a aucune punition.</p><div class='ec_liste' id='ec_liste'></div>",
    [{ t: "C'est tout (V)", cl: "ec_v", id: "ec_valider", f: () => ec_valider() }, { t: "Réécouter la minute (R)", f: () => ec_accueil(ST.lieu.id) }],
    "Qu'as-tu entendu ? Touche les images des sons que tu as entendus, puis dis que c'est tout.", Object.assign(touchesF, { r: () => ec_accueil(ST.lieu.id) }));
  const z = document.getElementById("ec_liste");
  cartes.forEach((id, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "ec_carte"; b.dataset.id = id; b.setAttribute("aria-pressed", "false");
    b.appendChild(ec_canvas(id)); const nom = document.createElement("span"); nom.textContent = (i + 1) + " · " + SON_ID[id].nom; b.appendChild(nom);
    b.addEventListener("click", () => ec_cocher(id)); z.appendChild(b);
  });
}
function ec_cocher(id) {
  const q = ST.quiz; if (!q || q.cartes.indexOf(id) < 0) return;
  q.coche[id] = !q.coche[id];
  const b = document.querySelector(".ec_carte[data-id='" + id + "']"); if (b) b.setAttribute("aria-pressed", q.coche[id] ? "true" : "false");
  ec_sauf(() => sonEffet("menu"));
}
function ec_valider() {
  const q = ST.quiz, d = ec_donnees(); if (!q || !d) return;
  const trouves = q.joues.filter(id => q.coche[id]), ratesL = q.joues.filter(id => !q.coche[id]), fautes = q.cartes.filter(id => q.coche[id] && q.joues.indexOf(id) < 0);
  let pieces = 0, nouveaux = [];
  trouves.forEach(id => { if (!d.sons[id]) { d.sons[id] = 0; nouveaux.push(id); pieces += PIECES_SON; ec_sauf(() => ajouterAuJournal("J'ai reconnu un son de la nature en l'écoutant : " + SON_ID[id].nom.toLowerCase() + ".")); } d.sons[id] = Math.min(99999, d.sons[id] + 1); });
  const premiere = d.minutes === 0; d.minutes = Math.min(99999, d.minutes + 1); if (premiere) pieces += PIECES_MINUTE;
  const parfait = ratesL.length === 0 && fautes.length === 0;
  if (parfait) { if (d.parfait === 0) pieces += PIECES_PARFAIT; d.parfait = Math.min(99999, d.parfait + 1); }
  ec_donner(pieces);
  const tro = ec_trophee(); ec_sauf(() => sauver());
  let h = "<p class='ec_p ec_ok' role='status'>" + (parfait ? "Quelle belle oreille : tu as tout reconnu ! " : "Tu as reconnu " + trouves.length + " son" + (trouves.length > 1 ? "s" : "") + " sur " + q.joues.length + ". ") +
    (pieces ? "+" + pieces + " pièces." : "") + esc(tro) + "</p>";
  if (!trouves.length) h += "<p class='ec_p'>Aucun son reconnu cette fois, ce n'est pas grave : écouter, ça s'apprend. Voilà ce qu'on a joué.</p>";
  h += "<div class='ec_liste' id='ec_res'></div>";
  q.joues.forEach(id => {
    const ok = !!q.coche[id], D = SON_ID[id];
    h += "<div class='ec_fi'><b class='" + (ok ? "ec_ok" : "ec_non") + "'>" + (ok ? "✓ Entendu : " : "On l'avait joué : ") + esc(D.nom) + "</b>" + (ok ? "" : "<span>Tu ne l'avais pas coché. </span>") + esc(D.fiche) + "</div>";
  });
  fautes.forEach(id => { const D = SON_ID[id]; h += "<div class='ec_fi'><b class='ec_non'>Pas cette fois : " + esc(D.nom) + "</b>" + esc("On ne l'a pas joué cette fois-ci. " + D.quand) + " (Aucune punition : se tromper, ça aide à mieux écouter.)</div>"; });
  const lire = "Résultat. " + (parfait ? "Tu as tout reconnu. " : "Tu as reconnu " + trouves.length + " son sur " + q.joues.length + ". ") + q.joues.map(id => SON_ID[id].nom + ". " + SON_ID[id].fiche).join(" ");
  ST.quiz = null;
  ec_fenetre("Voilà ce qu'on a joué", h,
    [{ t: "Écouter encore (1)", cl: "ec_v", f: () => ec_accueil(ST.lieu.id) }, { t: "Le carnet (2)", f: () => ec_versCarnet() }], lire, { "1": () => ec_accueil(ST.lieu.id), "2": () => ec_versCarnet() });
  const rz = document.getElementById("ec_res"); if (rz) { q.joues.forEach(id => { const w = document.createElement("div"); w.className = "ec_carte " + (q.coche[id] ? "ec_bon" : "ec_rate"); w.appendChild(ec_canvas(id)); const t = document.createElement("span"); t.textContent = SON_ID[id].nom; w.appendChild(t); rz.appendChild(w); }); }
  const res = document.getElementById("ec_res"); if (res && fautes.length) fautes.forEach(id => { const w = document.createElement("div"); w.className = "ec_carte ec_mal"; w.appendChild(ec_canvas(id)); const t = document.createElement("span"); t.textContent = "Pas joué : " + SON_ID[id].nom; w.appendChild(t); res.appendChild(w); });
}

// ---------- l'invite dans le monde ----------
function ecouteProche(p) {
  const a = ec_amb(); if (!a || !p || enEtat) return null;
  const m = ec_sauf(() => a.meteoA(p.x, p.z)) || "beau"; if (m === "orage") return null;
  const lieu = ec_lieu(p); if (!lieu) return null;
  return { texte: "Appuie sur E pour t'asseoir et écouter " + lieu.nom + " une minute", faire: () => ecouteOuvrir(lieu.id) };
}
function ecouteOuvrir(id) {
  let l = LIEUX[id];
  if (!l) { const p = ec_sauf(() => joueur.position); l = (p && ec_lieu(p)) || LIEUX.pre; }
  ST.lieu = l; ec_accueil(l.id);
}

// ---------- l'onglet « Écoute » du carnet ----------
function ecouteHtml() {
  const d = ec_donnees();
  let h = "<div id='ec_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>👂 La minute d'écoute</h3><button type='button' class='k_btn' onclick='ecouteEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>La minute d'écoute apparaît quand une partie est lancée.</p></div>";
  h += "<p>Dans la prairie, la forêt, au bord de l'étang, et le soir près du refuge, on peut s'asseoir une minute (touche E) et écouter de vrais sons de la nature. Quand on se tait, on en remarque beaucoup plus.</p>";
  h += "<p><b>Sons reconnus : " + Object.keys(d.sons).length + " sur " + SONS_DEF.length + "</b> · minutes d'écoute : " + d.minutes + " · endroits écoutés : " + Object.keys(d.lieux).length + " sur " + TOUS.length + ".</p>";
  SONS_DEF.forEach(S => {
    const n = d.sons[S.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a'><b>" + (n ? esc(S.nom) + " (reconnu " + n + " fois)" : "? Un son à reconnaître") + "</b><br>" + (n ? esc(S.fiche) : "À trouver pendant une minute d'écoute (au bon endroit, à la bonne heure, à la bonne saison).") + "</div>";
  });
  return h + "</div>";
}
function ecouteEcouter() { ec_sauf(() => { const el = document.getElementById("ec_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "ecoute" }); }); }

function ecouteEssais() {
  return { donnees: ec_donnees, lieu: ec_lieu, candidats: ec_candidats, choisir: ec_choisir, accueil: ec_accueil, ouvrir: ecouteOuvrir, minute: ec_minute, fin: ec_finMinute, quiz: ec_quiz, cocher: ec_cocher, valider: ec_valider, fermer: ec_fermer,
    etat: () => ST, SONS_DEF, LIEUX, jouer: ec_jouer, calme: () => calme, forcer(h, s) { ST.forceH = h === undefined ? null : h; ST.forceS = s || null; }, vitesse(v) { ST.vitesse = v || 1; } };
}
window.ecouteProche = ecouteProche; window.ecouteOuvrir = ecouteOuvrir; window.ecouteHtml = ecouteHtml; window.ecouteEcouter = ecouteEcouter; window.ecouteComplet = ecouteComplet; window.ecouteEssais = ecouteEssais;
ec_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("ecoute", "Écoute", ecouteHtml, "animaux"); });
})();
