// instruments.js : LES INSTRUMENTS FAITS MAISON (A-FAIRE section 39, Codeur 181).
// Dans la fenêtre de l'atelier de Charlie (famille « Sons et musique ») : trois vrais instruments faciles à fabriquer,
//   1) des verres ou bouteilles avec plus ou moins d'eau, tapés doucement avec une cuillère ;
//   2) une boîte à élastiques (boîte sans couvercle, élastiques plus ou moins fins, plus ou moins tendus) ;
//   3) des maracas (graines sèches dans une boîte bien fermée).
// Pour chacun : fabrication en 3 étapes (une question sans pénalité par étape), dessin canvas 2D, expérience (on règle, on écoute, et une BARRE DE HAUTEUR s'affiche :
//   utile pour les enfants qui n'entendent pas bien, et seule visible si le son est coupé), puis le mini-jeu de la mélodie sur 8 bouteilles (Frère Jacques, Au clair de la lune : domaine public).
// Les sons sont fabriqués ici en Web Audio (aucun fichier, rien à télécharger), très doux, et ils suivent le réglage de son du jeu (coupé = silence, volume général).
// LA PHYSIQUE (simplifiée, dite dans les fiches) :
//   - un son est une vibration ; la HAUTEUR est le nombre de vibrations par seconde (hertz) : plus ça vibre vite, plus c'est aigu ;
//   - verre tapé : l'eau alourdit le verre qui vibre, donc plus d'eau = vibrations plus lentes = plus grave. Le jeu : f = 620 / racine(1 + 5,2 x part d'eau) ; l'accordage de chaque bouteille est calculé à l'envers ;
//   - élastique : f proportionnelle à racine(tension / épaisseur), comme une corde ; un vrai élastique n'est pas parfait (en l'étirant on change aussi sa longueur et sa masse) : c'est dit dans la fiche ;
//   - maracas : les graines tapent les parois sans vibrer ensemble, donc un bruit sans note précise ; seulement « plus clair » (petites graines) ou « plus sourd » (grosses).
// INTERFACE (globales) : instrumentsOuvrir() ; instrumentsHtml() / instrumentsEcouter() : onglet du carnet ; instrumentsComplet(partie) : trophée ; instrumentsEssais()
// DONNÉES : partie.instruments = { v, fab: {eau, elast, maraca: jour}, exp: {eau, elast, maraca: 1}, mel: {frere, clair: nombre de réussites}, vues: {vibre, eau, cordes: 1} }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FAB = 4, PIECES_EXP = 3, PIECES_MEL = 6, PIECES_FICHE = 2;
const W = 330, H = 220, FOND = "#f7f0e0";
const IDS = ["eau", "elast", "maraca"], IDS_FICHES = ["vibre", "eau", "cordes"], IDS_MEL = ["frere", "clair"];
const SECURITE = "Le verre est fragile : avec un adulte, ou prends du plastique solide. Ne tire jamais un élastique vers quelqu'un ni vers son visage. Les graines restent dans la boîte fermée, loin de la bouche.";

// ---------- le son : les notes ----------
const NOMS = ["do", "do♯", "ré", "ré♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"];
const GAMME = [{ n: "do", f: 261.63 }, { n: "ré", f: 293.66 }, { n: "mi", f: 329.63 }, { n: "fa", f: 349.23 }, { n: "sol", f: 392.0 }, { n: "la", f: 440.0 }, { n: "si", f: 493.88 }, { n: "do", f: 523.25 }];
const F0 = 620, CEAU = 5.2, EAU_MAX = 0.9;
const freqEau = w => F0 / Math.sqrt(1 + CEAU * Math.max(0, Math.min(1, w)));
const eauPour = f => Math.max(0, Math.min(EAU_MAX, ((F0 / f) * (F0 / f) - 1) / CEAU));   // l'accordage : combien d'eau pour une note
const TENS = [1, 2, 3, 4, 5], EPAIS = [{ id: "fin", nom: "Fin", mu: 1 }, { id: "moyen", nom: "Moyen", mu: 2 }, { id: "epais", nom: "Épais", mu: 4 }];
const freqElast = (t, e) => 220 * Math.sqrt(t / EPAIS[e].mu);
const GRAINES = [{ id: "riz", nom: "Riz", f: 6000 }, { id: "lentilles", nom: "Lentilles", f: 4200 }, { id: "haricots", nom: "Haricots secs", f: 2600 }];
const QUANTITES = [{ n: 10, nom: "Peu (10)" }, { n: 30, nom: "Moyen (30)" }, { n: 80, nom: "Beaucoup (80)" }];
function nomNote(f) {
  const m = Math.round(12 * Math.log(f / 261.63) / Math.LN2), i = ((m % 12) + 12) % 12;
  return NOMS[i];
}
const BEAT = 0.46;
const SONGS = {
  frere: { nom: "Frère Jacques", notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4], duree: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2],
    paroles: "Frère Jacques, Frère Jacques, dormez-vous ? Dormez-vous ?" },
  clair: { nom: "Au clair de la lune", notes: [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0], duree: [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 3],
    paroles: "Au clair de la lune, mon ami Pierrot..." }
};

// ---------- les étapes de fabrication ----------
const FAB = {
  eau: { nom: "Les verres d'eau", ico: "🥛", etapes: [
    { t: "Des verres identiques", d: "Prends 3 à 8 verres en plastique solide ou bouteilles en plastique, tous pareils. Les verres en verre, c'est avec un adulte.",
      q: "Pourquoi prendre des verres tous pareils ?",
      c: ["Pour que seule la quantité d'eau change le son", "Parce que c'est plus joli", "Pour qu'ils tiennent mieux debout"], b: 0,
      e: ["Oui ! Si les verres sont pareils, on sait que c'est l'eau qui fait la différence.", "C'est joli, mais la vraie raison : il faut que seule l'eau change.", "Ils tiennent debout de toute façon : la vraie raison est que seule l'eau doit changer."] },
    { t: "Plus ou moins d'eau", d: "Verse un peu d'eau dans un verre, plus dans le suivant, encore plus dans le dernier. L'eau est jolie avec une goutte de colorant alimentaire.",
      q: "Quel verre va sonner le plus grave quand on le tape ?",
      c: ["Celui qui a le plus d'eau", "Celui qui a le moins d'eau", "Ils sonnent tous pareil"], b: 0,
      e: ["Oui ! L'eau alourdit le verre : il vibre plus lentement, donc le son est plus grave.", "C'est l'inverse : avec peu d'eau, le verre vibre plus vite et le son est plus aigu.", "Pas du tout : plus il y a d'eau, plus le son est grave. On va l'entendre !"] },
    { t: "Taper doucement", d: "Tape doucement le côté du verre avec une cuillère en métal, sans jamais frapper fort.",
      q: "Comment taper sur le verre ?",
      c: ["Doucement, sur le côté", "De toutes mes forces, pour que ça sonne fort", "Avec un couteau"], b: 0,
      e: ["Oui ! Doucement, ça sonne juste et rien ne casse.", "Surtout pas : un verre peut se fêler ou casser. Un petit coup doux suffit.", "Non, jamais de couteau : une cuillère suffit, et on tape doucement."] }
  ] },
  elast: { nom: "La boîte à élastiques", ico: "🎸", etapes: [
    { t: "Une boîte creuse", d: "Prends une boîte sans couvercle (une boîte à chaussures, par exemple) : elle sera le corps de l'instrument.",
      q: "À quoi sert la boîte creuse ?",
      c: ["Le vide fait résonner le son et le rend plus fort", "À cacher les élastiques", "À rien : un élastique tout seul sonnerait pareil"], b: 0,
      e: ["Oui ! L'air dans la boîte vibre avec l'élastique et le son devient plus fort : c'est la caisse de résonance, comme dans une guitare.", "Non : la boîte ne cache rien, elle amplifie le son.", "Tout seul, un élastique fait un son très faible. La boîte l'amplifie."] },
    { t: "Les élastiques", d: "Tends autour de la boîte plusieurs élastiques : des fins, des épais, des plus ou moins serrés. On glisse un crayon dessous, à chaque bout, pour les soulever.",
      q: "Quel élastique va sonner le plus aigu ?",
      c: ["Le plus fin et le plus tendu", "Le plus épais et le plus lâche", "Le plus long"], b: 0,
      e: ["Oui ! Fin et tendu, il vibre très vite : le son est aigu.", "C'est l'inverse : un élastique épais et lâche vibre lentement, son grave.", "La longueur compte aussi (plus long, plus grave), mais ici c'est l'élastique fin et tendu qui est le plus aigu."] },
    { t: "Pincer doucement", d: "Pince un élastique avec le doigt, doucement, sans le tirer fort : tu le vois vibrer.",
      q: "Que faire pour un son plus aigu avec le même élastique ?",
      c: ["Le tendre davantage", "Le détendre", "Souffler dessus"], b: 0,
      e: ["Oui ! Plus il est tendu, plus il vibre vite, donc plus c'est aigu.", "Détendu, il vibre plus lentement : le son devient plus grave.", "Souffler ne change pas la hauteur : c'est la tension qui compte."] }
  ] },
  maraca: { nom: "Les maracas", ico: "🥁", etapes: [
    { t: "Une boîte qui ferme", d: "Prends une petite boîte ou un pot en plastique avec un couvercle qui ferme bien.",
      q: "Pourquoi la boîte doit-elle bien fermer ?",
      c: ["Pour que les graines restent dedans", "Pour que ça sonne plus aigu", "Pour qu'elle soit plus légère"], b: 0,
      e: ["Oui ! Les graines ne doivent pas sortir : on ne les met jamais à la bouche.", "Non : fermer la boîte ne change pas la hauteur. C'est pour garder les graines dedans.", "Non, ce n'est pas pour le poids : c'est pour garder les graines dedans."] },
    { t: "Les graines", d: "Mets quelques graines bien sèches (riz, lentilles, haricots secs) : pas toute la boîte, il faut de la place pour qu'elles bougent.",
      q: "Que se passe-t-il avec beaucoup de graines ?",
      c: ["Il y a plus de petits chocs : le bruit est plus fort et plus serré", "Le son devient une vraie note", "Plus rien ne bouge"], b: 0,
      e: ["Oui ! Chaque graine tape la paroi : plus il y en a, plus il y a de petits chocs.", "Non : des chocs de graines font un bruit, pas une note précise.", "Si la boîte est trop pleine, les graines bougent peu : il faut de la place."] },
    { t: "Fermer et secouer", d: "Ferme bien avec le couvercle et du ruban, puis secoue.",
      q: "D'où vient le bruit ?",
      c: ["Des graines qui tapent contre les parois", "Du couvercle qui vibre tout seul", "De l'air dans la boîte"], b: 0,
      e: ["Oui ! Chaque graine qui tape fait un petit bruit, et il y en a des dizaines.", "Le couvercle bouge un peu, mais le bruit vient surtout des graines qui tapent.", "L'air ne fait pas ce bruit : ce sont les graines qui tapent."] }
  ] }
};
const FICHES = {
  vibre: { nom: "Le son est une vibration", ico: "〰️",
    t: "Quand tu tapes un verre, pinces un élastique ou secoues une graine contre une boîte, quelque chose vibre : ça va et vient très vite. Cette vibration pousse l'air, et l'air la porte jusqu'à ton oreille. Plus ça vibre vite, plus le son est aigu. Une note comme le la fait vibrer l'air 440 fois par seconde. Avec des maracas, les chocs sont nombreux et en désordre : on entend un bruit, pas une note précise. Pour les enfants qui entendent mal : on peut aussi sentir une vibration en posant le doigt sur un haut-parleur ou sur la boîte." },
  eau: { nom: "Pourquoi plus d'eau, plus grave ?", ico: "🥛",
    t: "Quand tu tapes un verre, c'est le verre qui vibre. S'il y a de l'eau dedans, l'eau doit bouger avec lui : le verre est comme alourdi, il vibre plus lentement, donc le son est plus grave. Un verre presque vide vibre vite : son aigu. Attention : si on souffle dans une bouteille, c'est l'inverse, car c'est l'air de la bouteille qui vibre (plus d'eau, moins d'air, son plus aigu). Ici, on tape toujours le verre. Dans le jeu, l'eau de chaque bouteille est calculée pour tomber sur une vraie note : do, ré, mi, fa, sol, la, si, do." },
  cordes: { nom: "Les élastiques et les maracas", ico: "🎸",
    t: "Un élastique tendu vibre comme la corde d'une guitare. Plus il est tendu, plus il vibre vite : son plus aigu. Plus il est fin, plus il est léger et vibre vite : son plus aigu aussi. Dans la vraie vie, un élastique n'est pas parfait : quand on l'étire, on change aussi sa longueur et sa matière, donc c'est un peu moins régulier que dans le jeu. Pour les maracas, la taille des graines compte : de petites graines (riz) font un bruit plus clair, de grosses (haricots secs) un bruit plus sourd. Plus il y a de graines, plus il y a de petits chocs." }
};

// ---------- petits outils ----------
function in_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function in_num(v) { return typeof v === "number" && isFinite(v); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function in_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function in_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function in_ou() { return window.atelierOutils || null; }
function in_jour() { const a = in_amb(); return a && in_num(a.jour) ? Math.floor(a.jour) : 0; }
function in_reduit() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function in_donner(n) { const p = in_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; in_sauf(() => majEquipe()); in_sauf(() => sonEffet("piece")); } }
function in_trophee() {
  let tro = ""; const p = in_partie();
  in_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function in_donnees() {
  const p = in_partie(); if (!p) return null;
  let d = p.instruments;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.instruments = {};
  d.v = 1;
  const sous = (nom, ids, jour) => {
    let o = d[nom]; if (!o || typeof o !== "object" || Array.isArray(o)) o = d[nom] = {};
    for (const k of Object.keys(o)) {
      if (ids.indexOf(k) < 0) { delete o[k]; continue; }
      if (jour === "nb") { o[k] = in_num(o[k]) ? Math.max(0, Math.min(99999, Math.floor(o[k]))) : 0; if (!o[k]) delete o[k]; }
      else if (jour === "jour") { if (!(in_num(o[k]) && o[k] >= 0)) delete o[k]; else o[k] = Math.min(99999, Math.floor(o[k])); }
      else { if (!o[k]) delete o[k]; else o[k] = 1; }
    }
  };
  sous("fab", IDS, "jour"); sous("exp", IDS, "un"); sous("mel", IDS_MEL, "nb"); sous("vues", IDS_FICHES, "un");
  return d;
}
const nb = o => Object.keys(o).length;
function in_fabrique(d, id) { return !!d && in_num(d.fab[id]); }
function in_nbFab(d) { return d ? IDS.filter(k => in_fabrique(d, k)).length : 0; }
function in_nbExp(d) { return d ? IDS.filter(k => d.exp[k]).length : 0; }
function in_nbVues(d) { return d ? IDS_FICHES.filter(k => d.vues[k]).length : 0; }
function in_nbMel(d) { return d ? IDS_MEL.filter(k => d.mel[k] >= 1).length : 0; }
function instrumentsComplet(p) {
  try {
    const d = p && p.instruments; if (!d || typeof d !== "object" || !d.fab || !d.exp || !d.vues || !d.mel) return false;
    return IDS.every(k => in_num(d.fab[k]) && d.fab[k] >= 0 && !!d.exp[k]) && IDS_FICHES.every(k => !!d.vues[k]) && IDS_MEL.some(k => in_num(d.mel[k]) && d.mel[k] >= 1);
  } catch (e) { return false; }
}

// ---------- le son (Web Audio, très doux, suit le réglage de son du jeu) ----------
let ac = null, mg = null, noir = null;
const JOURNAL = [];   // les sons demandés (pour les tests : le test n'a pas de haut-parleur)
function in_muet() {
  try { if (typeof sonActive !== "undefined" && !sonActive) return true; } catch (e) { /* rien */ }
  return !!in_sauf(() => SONS._volumes().coupe);
}
function in_ctx() {
  if (ac) { if (ac.state === "suspended") in_sauf(() => ac.resume()); return ac; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  try {
    ac = new C(); mg = ac.createGain(); mg.connect(ac.destination);
    const n = ac.sampleRate; noir = ac.createBuffer(1, n, ac.sampleRate); const dd = noir.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
  return ac;
}
function in_vol() { const v = in_sauf(() => SONS._volumes().general); return 0.5 * (typeof v === "number" ? Math.max(0, Math.min(1, v)) : 0.6); }
function in_pret() {   // prépare le son ; faux si coupé ou impossible (la barre de hauteur reste)
  if (in_muet()) return false;
  const c = in_ctx(); if (!c) return false;
  mg.gain.value = in_vol(); return true;
}
function in_osc(type, f, t, dur, g) {
  const o = ac.createOscillator(), e = ac.createGain();
  o.type = type; o.frequency.value = f;
  e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(e); e.connect(mg); o.start(t); o.stop(t + dur + 0.05);
}
function in_son(type, f, delai, dur) {   // verre ("verre") ou élastique ("corde") ; delai en secondes
  JOURNAL.push({ type, f: Math.round(f * 10) / 10, muet: in_muet() }); if (JOURNAL.length > 400) JOURNAL.shift();
  if (!in_pret()) return;
  const t = ac.currentTime + 0.02 + (delai || 0);
  if (type === "verre") { in_osc("sine", f, t, dur || 1.1, 0.5); in_osc("sine", f * 2.76, t, 0.25, 0.08); in_osc("sine", f * 5.4, t, 0.1, 0.03); }
  else { in_osc("triangle", f, t, dur || 0.9, 0.4); in_osc("sine", f * 2, t, 0.5, 0.1); in_osc("sine", f * 3, t, 0.3, 0.05); }
}
function in_secoue(quant, kind) {
  JOURNAL.push({ type: "maraca", quant, f: GRAINES[kind].f, muet: in_muet() }); if (JOURNAL.length > 400) JOURNAL.shift();
  if (!in_pret()) return;
  const t0 = ac.currentTime + 0.02, n = Math.round(6 + quant * 0.55), f0 = GRAINES[kind].f, g = 0.18 + 0.3 * Math.min(1, quant / 80);
  for (let i = 0; i < n; i++) {
    const t = t0 + (i / n) * 0.8 + Math.random() * 0.03;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noir; f.type = "bandpass"; f.frequency.value = f0 * (0.85 + Math.random() * 0.3); f.Q.value = 2;
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g * (0.4 + Math.random() * 0.6), t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    s.connect(f); f.connect(e); e.connect(mg); s.start(t, Math.random() * 0.8); s.stop(t + 0.06);
  }
}

// ---------- les dessins (canvas 2D) ----------
function in_prep(cv) { const c = cv.getContext("2d"); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.fillStyle = FOND; c.fillRect(0, 0, W, H); c.lineJoin = "round"; c.lineCap = "round"; return c; }
function in_etiq(c, txt, x, y, taille) { c.save(); c.font = "bold " + (taille || 14) + "px system-ui,sans-serif"; c.fillStyle = "#3a2a1a"; c.textAlign = "center"; c.fillText(txt, x, y); c.restore(); }
function in_verre(c, x, y, w, h, eau, vif, plastique) {   // un verre ou une bouteille, (x, y) = coin haut gauche ; eau = part d'eau (0 à 1)
  const hh = h - 8;
  c.save();
  if (eau > 0) { c.fillStyle = "#5aa8e0"; c.fillRect(x + 2, y + 6 + hh * (1 - eau), w - 4, hh * eau); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x + 2, y + 6 + hh * (1 - eau), w - 4, 3); }
  c.fillStyle = "rgba(190,225,242,.28)"; c.fillRect(x, y, w, h); c.strokeStyle = vif ? "#e07a1a" : "#4f86a8"; c.lineWidth = vif ? 4 : 2.6; c.strokeRect(x, y, w, h);
  c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x + 4, y + 8, 3, h - 18);
  c.restore();
}
function in_cuillere(c, x, y, ang) {
  c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = "#8d949a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(46, 0); c.stroke();
  c.fillStyle = "#b9c0c6"; c.strokeStyle = "#8d949a"; c.lineWidth = 2; c.beginPath(); c.ellipse(-6, 0, 11, 7, 0, 0, 7); c.fill(); c.stroke(); c.restore();
}
function in_dessinEau(c, o) {   // 8 bouteilles de l'accordage ; o.vif = indice mis en valeur, o.noms = écrire les notes, o.n = nombre de bouteilles montrées
  const n = o.n || 8, pas = 38, x0 = (W - n * pas) / 2 + 5;
  for (let k = 0; k < n; k++) {
    const w = eauPour(GAMME[k].f);
    in_verre(c, x0 + k * pas, 54, 28, 120, w, o.vif === k);
    c.fillStyle = "#b0702a"; c.fillRect(x0 + k * pas + 6, 48, 16, 8);
    if (o.noms) { in_etiq(c, GAMME[k].n, x0 + k * pas + 14, 192, 14); in_etiq(c, Math.round(w * 100) + " %", x0 + k * pas + 14, 208, 11); }
  }
  if (o.cuillere !== false) in_cuillere(c, o.cx || 300, o.cy || 22, 0.7);
}
function in_dessinEauUne(c, w, ondes) {   // une grande bouteille pour l'expérience, avec une règle d'eau
  in_verre(c, 118, 36, 70, 150, w, false);
  c.fillStyle = "#b0702a"; c.fillRect(135, 28, 36, 10);
  c.strokeStyle = "#7a6648"; c.lineWidth = 1.5; c.fillStyle = "#3a2a1a"; c.font = "11px system-ui,sans-serif"; c.textAlign = "right";
  for (let p = 0; p <= 100; p += 25) { const y = 42 + 138 * (1 - p / 100 * 1.0) - 0; c.beginPath(); c.moveTo(108, 42 + 142 * (1 - p / 100)); c.lineTo(116, 42 + 142 * (1 - p / 100)); c.stroke(); c.fillText(p + " %", 104, 46 + 142 * (1 - p / 100)); }
  in_cuillere(c, 238, 70, 0.55);
  if (ondes > 0) { c.strokeStyle = "rgba(224,122,26," + Math.max(0, 1 - ondes) + ")"; c.lineWidth = 3; for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(188, 90, 8 + ondes * 22 * k, -0.9, 0.9); c.stroke(); } }
  c.textAlign = "start";
}
const BANDES = [{ e: 0, t: 5 }, { e: 1, t: 3 }, { e: 2, t: 2 }];   // les 3 élastiques du dessin : fin tendu, moyen, épais lâche
function in_dessinElast(c, o) {   // o.etape (0 à 2 pour la fabrication), o.vif (indice d'un élastique), o.amp (amplitude de vibration), o.exp {t, e}
  const bx = 52, by = 52, bw = 226, bh = 128;
  c.fillStyle = "#c9a574"; c.strokeStyle = "#7a5a2e"; c.lineWidth = 3; c.fillRect(bx, by, bw, bh); c.strokeRect(bx, by, bw, bh);
  c.fillStyle = "#3d2a14"; c.beginPath(); c.ellipse(bx + bw / 2, by + bh / 2, 82, 44, 0, 0, 7); c.fill();
  if (o.etape >= 1 || o.exp) {
    c.strokeStyle = "#e0c08a"; c.lineWidth = 6; c.beginPath(); c.moveTo(bx + 18, by - 3); c.lineTo(bx + 18, by + bh + 3); c.moveTo(bx + bw - 18, by - 3); c.lineTo(bx + bw - 18, by + bh + 3); c.stroke();
    const liste = o.exp ? [{ e: o.exp.e, t: o.exp.t }] : BANDES;
    liste.forEach((b, k) => {
      const y = o.exp ? by + bh / 2 : by + 30 + k * 34, ep = [2, 4.5, 8][b.e], x1 = bx + 18, x2 = bx + bw - 18;
      const vif = o.exp || o.vif === k, amp = o.amp > 0 && vif ? o.amp * (5 + b.t * 1.4) : 0;
      c.strokeStyle = vif ? "#d8443a" : "#9a3b32"; c.lineWidth = ep;
      c.beginPath(); c.moveTo(x1, y);
      if (amp > 0.5) for (let x = x1; x <= x2; x += 4) c.lineTo(x, y + Math.sin((x - x1) / (x2 - x1) * Math.PI) * amp * Math.cos(x * 0.6));
      else c.lineTo(x2, y);
      c.stroke();
      if (o.etape >= 2 && !o.exp) { in_etiq(c, ["fin, tendu", "moyen", "épais, lâche"][k], bx + bw / 2, y - ep / 2 - 3, 11); }
    });
  }
  if (o.etape === 0 && !o.exp) in_etiq(c, "boîte sans couvercle", W / 2, 30, 14);
  if (o.etape === 1 && !o.exp) in_etiq(c, "élastiques sur la boîte", W / 2, 30, 14);
  if (o.etape === 2 && !o.exp) in_etiq(c, "on pince doucement", W / 2, 30, 14);
  if (o.exp) { in_etiq(c, "élastique " + EPAIS[o.exp.e].nom.toLowerCase() + ", tension " + o.exp.t + " sur 5", W / 2, 30, 14); }
}
function in_dessinMaraca(c, o) {   // o.etape, o.quant (nombre de graines), o.kind, o.sec (angle de secousse)
  c.save(); c.translate(W / 2, 112); if (o.sec) c.rotate(o.sec);
  c.fillStyle = "#e09a3a"; c.strokeStyle = "#7a4f14"; c.lineWidth = 3; c.beginPath(); c.moveTo(-70, -42); c.lineTo(70, -42); c.lineTo(70, 42); c.lineTo(-70, 42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#c97b1c"; c.fillRect(-70, -42, 140, 14); c.strokeRect(-70, -42, 140, 14);
  if (o.etape >= 2 || o.quant) { c.fillStyle = "rgba(235,235,235,.9)"; c.fillRect(-72, -30, 144, 10); c.strokeStyle = "#999"; c.lineWidth = 1; c.strokeRect(-72, -30, 144, 10); }
  c.restore();
  const n = o.quant || (o.etape >= 1 ? 22 : 0), couleur = o.kind === undefined ? "#b9783a" : ["#f4efe0", "#b86a2a", "#8a4a22"][o.kind], taille = o.kind === undefined ? 4 : [2.4, 3.6, 5][o.kind];
  if (n) {   // des graines vues « à travers » la boîte, en pointillés : elles sont dedans
    c.save(); c.translate(W / 2, 112); if (o.sec) c.rotate(o.sec);
    c.strokeStyle = "rgba(60,30,10,.55)"; c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeRect(-60, -10, 120, 44); c.setLineDash([]);
    let g = 7;
    for (let k = 0; k < n; k++) { g = (g * 1103515245 + 12345) & 0x7fffffff; const x = -56 + (g % 1000) / 1000 * 112; g = (g * 1103515245 + 12345) & 0x7fffffff; const y = -6 + (g % 1000) / 1000 * 36; c.fillStyle = couleur; c.strokeStyle = "#5a3a1a"; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, taille, 0, 7); c.fill(); c.stroke(); }
    c.restore();
  }
  if (o.etape === 0) in_etiq(c, "une boîte qui ferme bien", W / 2, 30, 14);
  if (o.etape === 1) in_etiq(c, "quelques graines sèches dedans", W / 2, 30, 14);
  if (o.etape === 2) in_etiq(c, "ruban : bien fermé, on secoue", W / 2, 30, 14);
  if (o.sec) { c.strokeStyle = "#d8443a"; c.lineWidth = 3; [-1, 1].forEach(s => { c.beginPath(); c.arc(W / 2 + s * 100, 112, 16, s < 0 ? 1.9 : -1.2, s < 0 ? 4.3 : 1.2); c.stroke(); }); }
}
function in_dessinFab(cv, id, i) {
  const c = in_prep(cv);
  if (id === "eau") {
    const n = 3 + 0; const x0 = 90;
    for (let k = 0; k < 3; k++) { const w = i >= 1 ? [0.15, 0.5, 0.85][k] : 0; in_verre(c, x0 + k * 52, 58, 34, 110, w, false); }
    if (i === 0) in_etiq(c, "des verres tous pareils", W / 2, 196, 14);
    if (i === 1) { in_etiq(c, "plus ou moins d'eau", W / 2, 196, 14); in_etiq(c, "aigu", x0 + 17, 40, 12); in_etiq(c, "grave", x0 + 17 + 104, 40, 12); }
    if (i === 2) { in_cuillere(c, 262, 70, 0.7); in_etiq(c, "tape doucement, sur le côté", W / 2, 196, 14); }
  } else if (id === "elast") in_dessinElast(c, { etape: i });
  else in_dessinMaraca(c, { etape: i });
}
function in_dessinFinal(cv, id) { const c = in_prep(cv); if (id === "eau") in_dessinEau(c, { noms: false, n: 8 }); else if (id === "elast") in_dessinElast(c, { etape: 2 }); else in_dessinMaraca(c, { etape: 2, quant: 30, kind: 1 }); }

// ---------- la barre de hauteur ----------
const F_MIN = 100, F_MAX = 1000;
function in_pos(f, bruit) { if (bruit) return Math.max(8, Math.min(92, 20 + 60 * (f - 2600) / 3400)); return Math.max(0, Math.min(100, 100 * Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN))); }
function in_barre(f, texte, bruit) {   // la barre : grave à gauche, aigu à droite ; le repère est placé selon les hertz
  let h = "<div class='in_barre' id='in_barre' role='img' aria-label='" + esc(texte) + "'><div class='in_ech' aria-hidden='true'><span>grave</span><span>aigu</span></div><div class='in_rail' aria-hidden='true'>";
  [262, 330, 392, 523].forEach(x => { h += "<b style='left:" + in_pos(x).toFixed(1) + "%'></b>"; });
  h += "<i class='" + (bruit ? "in_br" : "") + "' style='left:" + in_pos(f, bruit).toFixed(1) + "%'></i></div><div class='in_txt' id='in_note'>" + esc(texte) + "</div></div>";
  return h;
}
function in_majBarre(f, texte, bruit) {
  const b = document.getElementById("in_barre"); if (!b) return;
  const i = b.querySelector(".in_rail i"); if (i) { i.style.left = in_pos(f, bruit).toFixed(1) + "%"; i.classList.toggle("in_br", !!bruit); }
  const t = document.getElementById("in_note"); if (t) t.textContent = texte;
  b.setAttribute("aria-label", texte);
}
function in_css() {
  if (document.getElementById("in_css")) return;
  const s = document.createElement("style"); s.id = "in_css";
  s.textContent = ".in_cv{display:block;width:min(100%,380px);height:auto;margin:6px auto;border-radius:12px;border:3px solid #b0702a;background:" + FOND + "}" +
    ".in_im{display:block;width:min(100%,300px);height:auto;margin:4px auto;border-radius:10px;border:2px solid #b0702a}" +
    ".in_rg{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}.in_rg .ate_b{flex:0 1 auto;min-width:48px;min-height:44px}" +
    ".in_rg .in_on{background:#2a6ab0;color:#fff}.in_val{font-weight:700;min-width:5.5em;text-align:center}" +
    ".in_barre{margin:8px auto;max-width:380px}.in_ech{display:flex;justify-content:space-between;font-size:.85em;font-weight:700;color:#5b4630}" +
    ".in_rail{position:relative;height:22px;border-radius:11px;background:linear-gradient(90deg,#5a7fb8,#e8c66a,#d8603a);border:2px solid #5b4630;margin:2px 0 4px}" +
    ".in_rail b{position:absolute;top:2px;bottom:2px;width:2px;background:rgba(255,255,255,.7)}" +
    ".in_rail i{position:absolute;top:-6px;width:12px;height:30px;margin-left:-6px;border-radius:5px;background:#2a1a0a;border:2px solid #fff;transition:left .25s}" +
    ".in_rail i.in_br{background:#7a4f14}" +
    ".in_txt{text-align:center;font-weight:700}" +
    ".in_cl button{min-width:44px}";
  document.head.appendChild(s);
}

// ---------- la fenêtre (celle de l'atelier) ----------
let ST = null;     // fabrication : { id, i, retour, ok }
let EX = null;     // expérience : { id, ...réglages, essais: {}, jeton }
let ML = null;     // mélodie : { song, pos, erreurs, fini, aide, dernier }
let JET = 0;
function in_stop() { JET++; }
function in_f(o, titre, h, b, voix, tF, retour) { tF = tF || {}; tF.Escape = retour || (() => o.fermer()); o.fenetre(titre, h, b, voix, tF); }   // Échap ou B de la manette : ferme en une pression (Codeur 237)
function in_accueil(message) {
  const o = in_ou(), d = in_donnees(); if (!o || !d) return;
  in_css(); ST = null; EX = null; in_stop();
  let h = "";
  if (message) h += "<p class='ate_p ate_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='ate_dom ate_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<p class='ate_p'>Charlie : « Un son, c'est une vibration. Avec trois objets de la maison, on peut faire de la musique ! Tape des verres d'eau, pince des élastiques, secoue des graines. Une barre te montre aussi si la note est grave ou aiguë : pratique si le son est coupé ou si on entend mal. »</p>";
  h += "<p class='ate_p'>Fabriqués : <b>" + in_nbFab(d) + " sur 3</b> · expériences : <b>" + in_nbExp(d) + " sur 3</b> · mélodies : <b>" + in_nbMel(d) + " sur 2</b> · fiches lues : <b>" + in_nbVues(d) + " sur 3</b>" + (instrumentsComplet(in_partie()) ? " · 🏆 Trophée « Petit orchestre »" : "") + (in_muet() ? "<br>Le son du jeu est coupé : tu peux quand même regarder la barre de hauteur." : "") + "</p>";
  const b = [];
  IDS.forEach((id, k) => {
    const F = FAB[id], fait = in_fabrique(d, id);
    b.push({ t: (k + 1) + ". " + F.ico + " " + F.nom + (fait ? " (fabriqué)" : " : fabriquer"), cl: fait ? "" : "ate_v", dans: true, f: () => in_fab(id, 0) });
  });
  b.push({ t: "4. 🔬 Expériences : régler et écouter", cl: in_nbFab(d) && !in_nbExp(d) ? "ate_v" : "", dans: true, f: () => in_choixExp() });
  b.push({ t: "5. 🎵 Jouer une mélodie sur les bouteilles", cl: "", dans: true, off: !in_fabrique(d, "eau"), f: () => in_choixMel() });
  b.push({ t: "6. 📖 Les fiches", cl: "", dans: true, f: () => in_fiches() });
  b.push({ t: "Retour à l'atelier", cl: "ate_g", f: () => o.accueil() });
  in_f(o, "Les instruments faits maison", h, b, (message || "") + " Les instruments faits maison. Charlie : un son, c'est une vibration. Fabrique des verres d'eau, une boîte à élastiques et des maracas. Une barre montre si la note est grave ou aiguë. " + SECURITE,
    { "1": () => in_fab("eau", 0), "2": () => in_fab("elast", 0), "3": () => in_fab("maraca", 0), "4": () => in_choixExp(), "5": () => { if (in_fabrique(d, "eau")) in_choixMel(); }, "6": () => in_fiches() }, () => o.fermer());
}
function in_fab(id, i) {
  const o = in_ou(), d = in_donnees(); if (!o || !d || !FAB[id]) return;
  in_css(); in_stop(); EX = null;
  const F = FAB[id]; i = Math.max(0, Math.min(F.etapes.length - 1, i | 0));
  if (!ST || ST.id !== id || ST.i !== i) ST = { id, i, retour: "", ok: false };
  const E = F.etapes[i];
  let h = ST.retour && ST.ok ? "<p class='ate_dom ate_oui' role='status'>Bien joué ! " + esc(ST.retour) + "</p>" : "";
  h += "<p class='ate_p'><b>🛠️ " + esc(F.nom) + ", étape " + (i + 1) + " sur " + F.etapes.length + " : " + esc(E.t) + "</b></p>";
  h += "<canvas id='in_cv' class='in_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(F.nom + ", étape " + (i + 1) + " : " + E.t) + "'></canvas>";
  h += "<div class='ate_pt' aria-hidden='true'>" + F.etapes.map((x, k) => "<i" + (k <= i ? " class='on'" : "") + "></i>").join("") + "</div>";
  h += "<p class='ate_p'>" + esc(E.d) + "</p><p class='ate_p'><b>" + esc(E.q) + "</b></p>";
  if (ST.retour && !ST.ok) h += "<p class='ate_dom ate_no' role='status'>" + esc(ST.retour) + "</p>";
  const b = E.c.map((c, k) => ({ t: (k + 1) + ". " + c, cl: "ate_v", dans: true, f: () => in_repondre(id, i, k) }));
  if (i > 0) b.push({ t: "Étape précédente", cl: "ate_g", f: () => in_fab(id, i - 1) });
  b.push({ t: "Les instruments", cl: "ate_g", f: () => in_accueil() });
  const tF = {}; E.c.forEach((c, k) => { tF[String(k + 1)] = () => in_repondre(id, i, k); });
  in_f(o, "Fabriquer : " + F.nom + " (" + (i + 1) + " sur " + F.etapes.length + ")", h, b, E.t + ". " + E.d + " " + E.q + " " + E.c.map((c, k) => (k + 1) + ". " + c).join(". ") + ". " + (ST.retour || ""), tF);
  setTimeout(() => { const cv = document.getElementById("in_cv"); if (cv) in_sauf(() => in_dessinFab(cv, id, i)); }, 15);
}
function in_repondre(id, i, k) {
  const F = FAB[id]; if (!F) return; const E = F.etapes[i]; if (!E) return;
  if (k === E.b) {
    if (i === F.etapes.length - 1) return in_finFab(id, E.e[k]);
    ST = { id, i: i + 1, retour: E.e[k], ok: true };
    return in_fab(id, i + 1);
  }
  ST = { id, i, retour: "Pas tout à fait, ce n'est pas grave ! " + E.e[k] + " Essaie une autre réponse.", ok: false };
  in_fab(id, i);
}
function in_finFab(id, bravo) {
  const o = in_ou(), d = in_donnees(); if (!o || !d) return;
  const F = FAB[id]; let rec = "", tro = "";
  if (!in_fabrique(d, id)) {
    d.fab[id] = in_jour(); in_donner(PIECES_FAB); rec = " (+" + PIECES_FAB + " pièces)";
    in_sauf(() => ajouterAuJournal("J'ai fabriqué un instrument de musique à l'atelier de Charlie : " + F.nom.toLowerCase() + "."));
    in_sauf(() => sauver()); tro = in_trophee();
  }
  in_sauf(() => sonEffet("soin")); ST = null;
  let h = "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + " : fabriqué !</b></p><canvas id='in_cv' class='in_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(F.nom + ", terminé") + "'></canvas>";
  h += "<p class='ate_p ate_ok' role='status'>" + esc(bravo) + " " + (rec ? "Tu gagnes" + esc(rec) + "." : "Tu l'avais déjà fabriqué : c'est un bon entraînement !") + esc(tro) + "</p>";
  h += "<p class='ate_p'>Maintenant, on l'essaie : règle-le et écoute la note changer.</p>";
  const b = [{ t: "Essayer", cl: "ate_v", f: () => in_exp(id) }, { t: "Les instruments", cl: "ate_g", f: () => in_accueil() }];
  in_f(o, F.nom + " : bravo !", h, b, "Bravo, ton instrument est fabriqué !" + rec + "." + tro, { "1": () => in_exp(id) });
  setTimeout(() => { const cv = document.getElementById("in_cv"); if (cv) in_sauf(() => in_dessinFinal(cv, id)); }, 15);
}

// ---------- les expériences ----------
function in_choixExp() {
  const o = in_ou(), d = in_donnees(); if (!o || !d) return;
  in_css(); in_stop();
  const h = "<p class='ate_p'>Choisis un instrument à régler. On l'écoute, et la barre de hauteur montre si la note est grave ou aiguë. Dans chaque expérience, essaie au moins 3 réglages différents.</p>";
  const b = IDS.map((id, k) => ({ t: (k + 1) + ". " + FAB[id].ico + " " + FAB[id].nom + (d.exp[id] ? " (fait)" : "") + (in_fabrique(d, id) ? "" : " (à fabriquer d'abord)"), cl: d.exp[id] ? "" : "ate_v", dans: true, off: !in_fabrique(d, id), f: () => in_exp(id) }));
  b.push({ t: "Les instruments", cl: "ate_g", f: () => in_accueil() });
  const tF = {}; IDS.forEach((id, k) => { if (in_fabrique(d, id)) tF[String(k + 1)] = () => in_exp(id); });
  in_f(o, "Expériences", h, b, "Expériences. Choisis un instrument : " + IDS.map((id, k) => (k + 1) + ". " + FAB[id].nom).join(". "), tF);
}
function in_etatExp() {
  const E = EX; if (!E) return { f: 0, texte: "", bruit: false };
  if (E.id === "eau") { const f = freqEau(E.eau / 100); return { f, texte: "Eau : " + E.eau + " %. Note : environ " + nomNote(f) + " (" + Math.round(f) + " vibrations par seconde).", bruit: false }; }
  if (E.id === "elast") { const f = freqElast(E.t, E.e); return { f, texte: "Élastique " + EPAIS[E.e].nom.toLowerCase() + ", tension " + E.t + " sur 5. Note : environ " + nomNote(f) + " (" + Math.round(f) + " vibrations par seconde).", bruit: false }; }
  const f = GRAINES[E.g].f; return { f, texte: "Graines : " + GRAINES[E.g].nom.toLowerCase() + ", " + E.q + ". Un bruit sans note précise : " + (E.g === 0 ? "plutôt clair" : E.g === 1 ? "moyen" : "plutôt sourd") + ", " + (QUANTITES[E.q2].n <= 10 ? "léger" : QUANTITES[E.q2].n <= 30 ? "assez serré" : "très serré") + ".", bruit: true };
}
function in_exp(id) {
  const o = in_ou(), d = in_donnees(); if (!o || !d || !FAB[id] || !in_fabrique(d, id)) return;
  in_css(); in_stop();
  const garde = EX && EX.id === id ? EX : null;
  EX = garde || { id, eau: 40, t: 3, e: 1, g: 0, q2: 1, q: QUANTITES[1].nom, essais: {}, ondes: 0, amp: 0, sec: 0 };
  EX.jeton = ++JET;
  const F = FAB[id];
  let h = "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + " : régle et écoute</b></p>";
  h += "<canvas id='in_cv' class='in_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='" + esc(F.nom) + "'></canvas>";
  h += "<div id='in_pbar'></div><p class='ate_dom' id='in_msg' role='status' aria-live='polite'></p>";
  if (id === "eau") h += "<div class='in_rg' role='group' aria-label='Quantité d’eau'><button type='button' class='ate_b' id='in_m' aria-label='Moins d’eau'>− eau</button><span class='in_val' id='in_v' aria-live='polite'></span><button type='button' class='ate_b' id='in_p' aria-label='Plus d’eau'>+ eau</button></div>";
  if (id === "elast") {
    h += "<div class='in_rg' role='group' aria-label='Tension'><button type='button' class='ate_b' id='in_m' aria-label='Moins tendu'>− tendu</button><span class='in_val' id='in_v' aria-live='polite'></span><button type='button' class='ate_b' id='in_p' aria-label='Plus tendu'>+ tendu</button></div>";
    h += "<div class='in_rg' role='group' aria-label='Épaisseur'>" + EPAIS.map((x, k) => "<button type='button' class='ate_b' id='in_e" + k + "'>" + esc(x.nom) + "</button>").join("") + "</div>";
  }
  if (id === "maraca") {
    h += "<div class='in_rg' role='group' aria-label='Nombre de graines'>" + QUANTITES.map((x, k) => "<button type='button' class='ate_b' id='in_q" + k + "'>" + esc(x.nom) + "</button>").join("") + "</div>";
    h += "<div class='in_rg' role='group' aria-label='Sorte de graines'>" + GRAINES.map((x, k) => "<button type='button' class='ate_b' id='in_g" + k + "'>" + esc(x.nom) + "</button>").join("") + "</div>";
  }
  h += "<div class='in_rg'><button type='button' class='ate_b ate_v' id='in_go'>" + (id === "eau" ? "Taper avec la cuillère" : id === "elast" ? "Pincer l'élastique" : "Secouer") + "</button></div>";
  const b = [{ t: "Les fiches", cl: "", f: () => in_fiches() }, { t: "Les instruments", cl: "ate_g", f: () => in_accueil() }];
  in_f(o, "Expérience : " + F.nom, h, b, "Expérience. " + F.nom + ". Règle l'instrument, puis tape, pince ou secoue : la barre montre si la note est grave ou aiguë. Essaie au moins trois réglages. Touches : plus et moins pour régler, 1 pour jouer.",
    { "1": () => in_jouer(), "+": () => in_regler(1), "-": () => in_regler(-1), "ArrowRight": () => in_regler(1), "ArrowLeft": () => in_regler(-1) });
  const g = x => document.getElementById(x);
  if (g("in_m")) { g("in_m").addEventListener("click", () => in_regler(-1)); g("in_p").addEventListener("click", () => in_regler(1)); }
  EPAIS.forEach((x, k) => { const e = g("in_e" + k); if (e) e.addEventListener("click", () => { EX.e = k; in_apres(); }); });
  QUANTITES.forEach((x, k) => { const e = g("in_q" + k); if (e) e.addEventListener("click", () => { EX.q2 = k; EX.q = x.nom; in_apres(); }); });
  GRAINES.forEach((x, k) => { const e = g("in_g" + k); if (e) e.addEventListener("click", () => { EX.g = k; in_apres(); }); });
  g("in_go").addEventListener("click", () => in_jouer());
  in_apres(true);
}
function in_regler(s) {
  if (!EX) return;
  if (EX.id === "eau") EX.eau = Math.max(0, Math.min(90, EX.eau + 10 * s));
  else if (EX.id === "elast") EX.t = Math.max(1, Math.min(5, EX.t + s));
  else return;
  in_apres();
}
function in_apres(debut) {   // met à jour les boutons, le dessin et la barre (sans jouer de son)
  if (!EX) return;
  const g = x => document.getElementById(x), E = EX;
  if (g("in_v")) g("in_v").textContent = E.id === "eau" ? "Eau : " + E.eau + " %" : "Tension : " + E.t + " sur 5";
  if (g("in_m")) { g("in_m").disabled = E.id === "eau" ? E.eau <= 0 : E.t <= 1; g("in_p").disabled = E.id === "eau" ? E.eau >= 90 : E.t >= 5; }
  EPAIS.forEach((x, k) => { const e = g("in_e" + k); if (e) { e.classList.toggle("in_on", k === E.e); e.setAttribute("aria-pressed", k === E.e ? "true" : "false"); } });
  QUANTITES.forEach((x, k) => { const e = g("in_q" + k); if (e) { e.classList.toggle("in_on", k === E.q2); e.setAttribute("aria-pressed", k === E.q2 ? "true" : "false"); } });
  GRAINES.forEach((x, k) => { const e = g("in_g" + k); if (e) { e.classList.toggle("in_on", k === E.g); e.setAttribute("aria-pressed", k === E.g ? "true" : "false"); } });
  const s = in_etatExp(), pb = g("in_pbar");
  if (g("in_barre")) in_majBarre(s.f, s.texte, s.bruit); else if (pb) pb.innerHTML = in_barre(s.f, s.texte, s.bruit);
  in_peindre();
  if (!debut || !g("in_msg").textContent) in_msg(E.id === "eau" ? "Plus d'eau : le verre vibre plus lentement, la note est plus grave. Tape pour écouter." : E.id === "elast" ? "Plus tendu ou plus fin : l'élastique vibre plus vite, la note est plus aiguë. Pince pour écouter." : "Petites graines : bruit plus clair. Plus de graines : plus de petits chocs. Secoue pour écouter.");
}
function in_msg(t) { const m = document.getElementById("in_msg"); if (m) m.textContent = t; }
function in_peindre() {
  const cv = document.getElementById("in_cv"); if (!cv || !EX) return;
  in_sauf(() => {
    const c = in_prep(cv), E = EX;
    if (E.id === "eau") in_dessinEauUne(c, E.eau / 100, E.ondes);
    else if (E.id === "elast") in_dessinElast(c, { etape: 2, exp: { t: E.t, e: E.e }, amp: E.amp });
    else in_dessinMaraca(c, { etape: 3, quant: QUANTITES[E.q2].n, kind: E.g, sec: E.sec });
  });
}
function in_anim(champ, dur, ampl, jeton) {   // une petite animation (désactivée avec « réduire les animations » : le dessin reste fixe)
  if (in_reduit()) return;
  const t0 = performance.now();
  const b = now => {
    if (!EX || EX.jeton !== jeton || !document.getElementById("in_cv")) return;
    const u = (now - t0) / (dur * 1000);
    if (u >= 1) { EX[champ] = 0; in_peindre(); return; }
    EX[champ] = champ === "sec" ? Math.sin(u * 30) * 0.18 * (1 - u) : champ === "amp" ? (1 - u) * Math.abs(Math.cos(u * 40)) : u;
    in_peindre(); requestAnimationFrame(b);
  };
  requestAnimationFrame(b);
}
function in_jouer() {
  const d = in_donnees(); if (!EX || !d) return;
  const E = EX, s = in_etatExp(); let cle;
  if (E.id === "eau") { in_son("verre", s.f); cle = "e" + E.eau; in_anim("ondes", 0.8, 1, E.jeton); }
  else if (E.id === "elast") { in_son("corde", s.f); cle = "t" + E.t + "-" + E.e; in_anim("amp", 0.9, 1, E.jeton); }
  else { in_secoue(QUANTITES[E.q2].n, E.g); cle = "q" + E.q2 + "-" + E.g; in_anim("sec", 0.8, 1, E.jeton); }
  E.essais[cle] = 1;
  const n = nb(E.essais);
  let msg = s.texte + (in_muet() ? " (Le son du jeu est coupé : regarde la barre.)" : "");
  let rec = "";
  if (n >= 3 && !d.exp[E.id]) {
    d.exp[E.id] = 1; in_donner(PIECES_EXP); rec = " Expérience réussie : +" + PIECES_EXP + " pièces !";
    in_sauf(() => ajouterAuJournal("J'ai fait l'expérience du son avec un instrument fait maison à l'atelier de Charlie.")); in_sauf(() => sauver()); rec += in_trophee();
    in_sauf(() => sonEffet("soin"));
  } else if (n < 3 && !d.exp[E.id]) msg += " Essaie encore un autre réglage (" + n + " sur 3).";
  in_msg(msg + rec);
  in_sauf(() => { if (rec && typeof VOIX !== "undefined") VOIX.lire(rec.trim(), { origine: "atelier" }); });
}

// ---------- la mélodie sur les bouteilles ----------
function in_choixMel() {
  const o = in_ou(), d = in_donnees(); if (!o || !d) return;
  in_css(); in_stop(); EX = null;
  let h = "<p class='ate_p'>Les 8 bouteilles sont accordées pour jouer do, ré, mi, fa, sol, la, si, do : on a calculé la quantité d'eau de chacune. Rejoue une chanson connue, note par note. Aucune note n'est perdue si tu te trompes : on réessaie.</p>";
  const b = IDS_MEL.map((k, n) => ({ t: (n + 1) + ". 🎵 " + SONGS[k].nom + (d.mel[k] ? " (réussi " + d.mel[k] + " fois)" : "") + " : " + SONGS[k].notes.length + " notes", cl: d.mel[k] ? "" : "ate_v", dans: true, f: () => in_mel(k) }));
  b.push({ t: "Les instruments", cl: "ate_g", f: () => in_accueil() });
  const tF = {}; IDS_MEL.forEach((k, n) => { tF[String(n + 1)] = () => in_mel(k); });
  in_f(o, "Jouer une mélodie", h, b, "Jouer une mélodie. " + IDS_MEL.map((k, n) => (n + 1) + ". " + SONGS[k].nom).join(". "), tF);
}
function in_mel(song) {
  const o = in_ou(), d = in_donnees(); if (!o || !d || !SONGS[song]) return;
  in_css(); in_stop(); EX = null;
  const garde = ML && ML.song === song ? ML : null;
  ML = { song, pos: 0, erreurs: 0, fini: false, aide: garde ? garde.aide : true, msg: "" };
  const S = SONGS[song];
  let h = "<p class='ate_p'><b>🎵 " + esc(S.nom) + "</b> (" + esc(S.paroles) + ")</p>";
  h += "<canvas id='in_cv' class='in_cv' width='" + (W * 2) + "' height='" + (H * 2) + "' role='img' aria-label='Huit bouteilles accordées, de do à do'></canvas>";
  h += "<p class='ate_p' id='in_suite' aria-live='polite'></p><p class='ate_dom' id='in_msg' role='status' aria-live='polite'></p>";
  h += "<div id='in_pbar'></div>";
  h += "<div class='in_rg in_cl' role='group' aria-label='Les 8 bouteilles'>" + GAMME.map((x, k) => "<button type='button' class='ate_b' id='in_b" + k + "' aria-label='Bouteille " + (k + 1) + " : " + x.n + (k === 7 ? " aigu" : "") + "'>" + (k + 1) + " " + x.n + "</button>").join("") + "</div>";
  h += "<div class='in_rg'><button type='button' class='ate_b' id='in_ec'>Écouter la mélodie</button><button type='button' class='ate_b' id='in_re'>Recommencer</button><button type='button' class='ate_b' id='in_ai' aria-pressed='true'>Aide : oui</button></div>";
  const b = [{ t: "Les mélodies", cl: "ate_g", f: () => in_choixMel() }, { t: "Les instruments", cl: "ate_g", f: () => in_accueil() }];
  const tF = { r: () => in_mel(song), "e": () => in_ecouter() }; for (let k = 1; k <= 8; k++) tF[String(k)] = () => in_taper(k - 1);
  in_f(o, "Mélodie : " + S.nom, h, b, "Mélodie : " + S.nom + ". Tape les bouteilles dans l'ordre, avec les touches 1 à 8 ou en touchant les boutons. Les notes à jouer : " + S.notes.map(k => GAMME[k].n).join(", ") + ".", tF);
  const g = x => document.getElementById(x);
  GAMME.forEach((x, k) => g("in_b" + k).addEventListener("click", () => in_taper(k)));
  g("in_ec").addEventListener("click", () => in_ecouter()); g("in_re").addEventListener("click", () => in_mel(song));
  g("in_ai").addEventListener("click", () => { ML.aide = !ML.aide; in_majMel(); });
  in_majMel(); in_barreMel(null);
  if (in_muet()) in_melMsg("Le son du jeu est coupé : les notes s'écrivent, et la barre montre grave ou aigu. Commence par la bouteille « " + GAMME[S.notes[0]].n + " ».");
  else in_melMsg("Commence par la bouteille « " + GAMME[S.notes[0]].n + " » (la " + (S.notes[0] + 1) + ").");
}
function in_melMsg(t) { if (ML) ML.msg = t; const m = document.getElementById("in_msg"); if (m) m.textContent = t; }
function in_barreMel(k) {
  const pb = document.getElementById("in_pbar"); if (!pb) return;
  const f = k === null ? GAMME[0].f : GAMME[k].f, t = k === null ? "Tape une bouteille : la barre montre la note." : "Bouteille " + (k + 1) + " : " + GAMME[k].n + " (" + Math.round(f) + " vibrations par seconde, eau " + Math.round(eauPour(f) * 100) + " %).";
  if (document.getElementById("in_barre")) in_majBarre(f, t); else pb.innerHTML = in_barre(f, t, false);
}
function in_majMel() {
  if (!ML) return;
  const S = SONGS[ML.song], g = x => document.getElementById(x);
  const suite = g("in_suite"); if (suite) suite.innerHTML = "Notes : " + S.notes.map((k, i) => i < ML.pos ? "<span style='color:#2a8a3a'>" + esc(GAMME[k].n) + "</span>" : i === ML.pos && !ML.fini ? "<b style='text-decoration:underline'>" + esc(GAMME[k].n) + "</b>" : esc(GAMME[k].n)).join(" · ") + (ML.fini ? " · 🎉" : "");
  const ai = g("in_ai"); if (ai) { ai.textContent = "Aide : " + (ML.aide ? "oui" : "non"); ai.setAttribute("aria-pressed", ML.aide ? "true" : "false"); ai.classList.toggle("in_on", ML.aide); }
  GAMME.forEach((x, k) => { const b = g("in_b" + k); if (b) b.classList.toggle("in_on", ML.aide && !ML.fini && S.notes[ML.pos] === k); });
  const cv = g("in_cv"); if (cv) in_sauf(() => { const c = in_prep(cv); in_dessinEau(c, { noms: true, n: 8, vif: ML.aide && !ML.fini ? S.notes[ML.pos] : -1, cy: 22, cx: 296 }); });
}
function in_taper(k) {
  const d = in_donnees(); if (!ML || !d || ML.fini) return;
  const S = SONGS[ML.song], f = GAMME[k].f;
  in_son("verre", f); in_barreMel(k);
  if (k === S.notes[ML.pos]) {
    ML.pos++;
    if (ML.pos >= S.notes.length) return in_finMel();
    in_majMel(); in_melMsg("Oui ! " + GAMME[k].n + ". La suite : « " + GAMME[S.notes[ML.pos]].n + " ». (" + ML.pos + " notes sur " + S.notes.length + ")");
  } else {
    ML.erreurs++; in_majMel();
    in_melMsg("Ce n'est pas la bonne bouteille, ce n'est pas grave ! Tu as joué « " + GAMME[k].n + " », il faut « " + GAMME[S.notes[ML.pos]].n + " » (la bouteille " + (S.notes[ML.pos] + 1) + ")." + (GAMME[k].f < GAMME[S.notes[ML.pos]].f ? " Cherche une note plus aiguë : un peu moins d'eau." : " Cherche une note plus grave : un peu plus d'eau."));
  }
}
function in_finMel() {
  const d = in_donnees(); if (!ML || !d) return;
  ML.fini = true; const S = SONGS[ML.song];
  const premiere = !(d.mel[ML.song] >= 1);
  d.mel[ML.song] = Math.min(99999, (d.mel[ML.song] || 0) + 1);
  let rec = "";
  if (premiere) { in_donner(PIECES_MEL); rec = " +" + PIECES_MEL + " pièces !"; in_sauf(() => ajouterAuJournal("J'ai joué « " + S.nom + " » sur les bouteilles d'eau à l'atelier de Charlie.")); rec += in_trophee(); }
  in_sauf(() => sauver()); in_sauf(() => sonEffet("soin"));
  in_majMel();
  in_melMsg("Bravo, tu as joué « " + S.nom + " » en entier" + (ML.erreurs ? " (avec " + ML.erreurs + " petite" + (ML.erreurs > 1 ? "s" : "") + " erreur" + (ML.erreurs > 1 ? "s" : "") + ", ça arrive à tout le monde)" : " sans te tromper") + " !" + rec);
  in_sauf(() => { if (typeof VOIX !== "undefined") VOIX.lire(ML.msg, { origine: "atelier" }); });
}
function in_ecouter() {
  if (!ML) return; const S = SONGS[ML.song], jeton = ++JET; let t = 0;
  S.notes.forEach((k, i) => {
    setTimeout(() => { if (JET !== jeton || !ML) return; in_son("verre", GAMME[k].f); in_barreMel(k); }, t * 1000);
    t += S.duree[i] * BEAT;
  });
  in_melMsg(in_muet() ? "Le son est coupé : regarde la barre monter et descendre avec la mélodie." : "Écoute la mélodie : " + S.notes.map(k => GAMME[k].n).join(", ") + ".");
}

// ---------- les fiches ----------
function in_fiches(id) {
  const o = in_ou(), d = in_donnees(); if (!o || !d) return;
  in_css(); in_stop(); EX = null;
  if (!id) {
    const h = "<p class='ate_p'>Trois petites fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + in_nbVues(d) + " sur 3 lues).</p>";
    const b = IDS_FICHES.map((k, n) => ({ t: (n + 1) + ". " + FICHES[k].ico + " " + FICHES[k].nom + (d.vues[k] ? " (lue)" : ""), cl: d.vues[k] ? "" : "ate_v", dans: true, f: () => in_fiches(k) }));
    b.push({ t: "Les instruments", cl: "ate_g", f: () => in_accueil() });
    const tF = {}; IDS_FICHES.forEach((k, n) => { tF[String(n + 1)] = () => in_fiches(k); });
    return in_f(o, "Les fiches des instruments", h, b, "Les fiches. " + IDS_FICHES.map((k, n) => (n + 1) + ", " + FICHES[k].nom).join(". "), tF);
  }
  const F = FICHES[id]; if (!F) return;
  let rec = "";
  if (!d.vues[id]) { d.vues[id] = 1; in_donner(PIECES_FICHE); in_sauf(() => sauver()); rec = "Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + in_trophee(); }
  const h = "<p class='ate_p'><b>" + F.ico + " " + esc(F.nom) + "</b></p><p class='ate_p'>" + esc(F.t) + "</p>" + (rec ? "<p class='ate_p ate_ok' role='status'>" + esc(rec) + "</p>" : "");
  const b = [{ t: "Les fiches", cl: "ate_v", f: () => in_fiches() }, { t: "Les instruments", cl: "ate_g", f: () => in_accueil() }];
  in_f(o, F.nom, h, b, F.nom + ". " + F.t + " " + rec, { "1": () => in_fiches() });
}
function instrumentsOuvrir() { in_accueil(); }

// ---------- l'onglet « Instruments » du carnet ----------
function instrumentsHtml() {
  const d = in_donnees();
  let h = "<div id='in_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🎵 Les instruments faits maison</h3><button type='button' class='k_btn' onclick='instrumentsEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les instruments apparaissent quand une partie est lancée.</p></div>";
  in_css();
  h += "<p>À l'atelier de Charlie, tu fabriques des verres d'eau, une boîte à élastiques et des maracas, tu règles chacun et tu rejoues une chanson sur les bouteilles. Fabriqués : <b>" + in_nbFab(d) + " sur 3</b> · expériences : <b>" + in_nbExp(d) + " sur 3</b> · mélodies : <b>" + in_nbMel(d) + " sur 2</b> · fiches lues : <b>" + in_nbVues(d) + " sur 3</b>" + (instrumentsComplet(in_partie()) ? " · 🏆 Trophée « Petit orchestre »" : "") + "</p>";
  h += "<p><b>Sécurité :</b> " + esc(SECURITE) + "</p>";
  IDS.forEach(id => {
    if (in_fabrique(d, id)) {
      const cv = in_sauf(() => { const e = document.createElement("canvas"); e.width = W; e.height = H; in_dessinFinal(e, id); return e.toDataURL("image/png"); });
      h += "<div style='margin:8px 0'><b>" + FAB[id].ico + " " + esc(FAB[id].nom) + "</b>" + (cv ? "<br><img class='in_im' alt='" + esc(FAB[id].nom) + "' src='" + cv + "'>" : "") + "</div>";
    }
  });
  h += "<p>Règle du jeu : le son est une vibration, et plus ça vibre vite, plus c'est aigu. Dans un verre tapé, l'eau alourdit le verre : plus d'eau, vibrations plus lentes, son plus grave (les 8 bouteilles ont 89 % d'eau pour le do grave, et seulement 8 % pour le do aigu). Un élastique plus tendu ou plus fin vibre plus vite. Des graines dans une boîte font un bruit, pas une note.</p>";
  IDS_FICHES.forEach(k => { h += "<div style='margin:8px 0;padding:8px 0;border-top:1px dashed #a98'><b>" + FICHES[k].ico + " " + esc(FICHES[k].nom) + "</b><br>" + (d.vues[k] ? esc(FICHES[k].t) : "<i>La fiche est à lire à l'atelier de Charlie.</i>") + "</div>"; });
  return h + "</div>";
}
function instrumentsEcouter() { in_sauf(() => { const el = document.getElementById("in_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "instruments" }); }); }

function instrumentsEssais() {
  return { donnees: in_donnees, accueil: in_accueil, fab: in_fab, repondre: in_repondre, exp: in_exp, regler: in_regler, jouer: in_jouer, choixMel: in_choixMel, mel: in_mel, taper: in_taper, fiches: in_fiches,
    etatExp: () => EX, etatMel: () => ML, journal: () => JOURNAL, freqEau, eauPour, freqElast, nomNote, GAMME, SONGS, FAB, html: instrumentsHtml, muet: in_muet };
}
in_sauf(() => { if (typeof carnetAjouterOnglet === "function") carnetAjouterOnglet("instruments", "Instruments", instrumentsHtml, "village"); });
window.instrumentsOuvrir = instrumentsOuvrir; window.instrumentsHtml = instrumentsHtml; window.instrumentsEcouter = instrumentsEcouter; window.instrumentsComplet = instrumentsComplet; window.instrumentsEssais = instrumentsEssais;
})();
