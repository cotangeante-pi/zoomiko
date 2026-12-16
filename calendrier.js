// calendrier.js : LE CALENDRIER DE LA NATURE (A-FAIRE section 28, Codeur 87).
// Une page du carnet (onglet « Calendrier ») qui suit les saisons du jeu (saisons.js). À chaque saison, 3 choses vraies à observer :
// une créature inspirée d'un vrai animal qu'on approche, une plante de l'herbier, une trace d'animal, ou les oiseaux migrateurs qui passent dans le ciel.
// Chaque chose trouvée donne une petite récompense ; les 3 d'une saison, un petit bonus. Rien de magique, aucun danger, pas de temps limite.
//
// INTERFACE (globales)
//   majCalendrier(dt, t, joueurPos)   chaque image (jeu.js) : regarde, deux fois par seconde, si une observation est faite
//   calendrierHtml()                  contenu de l'onglet « Calendrier » du carnet (carnet.js)
//   calendrierEcouter()               lit la page à voix haute (bouton « Écouter », même si le réglage est « non »)
//   calendrierPourEssais()            petit résumé pour les tests
// DONNÉES : partie.natureCal = { faits: { idObservation: true }, base: { idObservation: nombre déjà possédé au début }, bonus: { saison: true }, derniere: saison annoncée }.
// Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié au premier appel (ca_init). Les aides internes commencent par ca_.
"use strict";
(function () {

const SAISONS = ["printemps", "été", "automne", "hiver"];
const NOMS_SAISON = { printemps: "Le printemps", "été": "L'été", automne: "L'automne", hiver: "L'hiver" };
const ICONES_SAISON = { printemps: "🌱", "été": "☀", automne: "🍂", hiver: "❄" };

// type : "creature" (on s'approche à moins de 14 m d'une de ces créatures) · "herbier" (une plante de l'herbier, ramassée ou photographiée)
//        "trace" (une trace d'animal reconnue) · "migration" (le vol d'oiseaux migrateurs, dans le ciel de jour)
// texte = le fait vrai ; ou = où chercher dans le jeu ; pieces / objet = la petite récompense
const OBS = [
  { id: "pr-fleurs", saison: "printemps", ic: "🌼", titre: "Les premières fleurs", type: "herbier", liste: ["coquelicot", "paquerette", "trefle", "bleuet", "iris", "saxifrage", "armerie", "ajonc"],
    texte: "Au printemps, il fait plus chaud et les jours sont plus longs. Les bourgeons des arbres s'ouvrent et les premières fleurs sortent.",
    ou: "Ramasse ou photographie une fleur pour ton herbier : pâquerette, coquelicot, trèfle, bleuet, iris…", pieces: 25 },
  { id: "pr-abeille", saison: "printemps", ic: "🐝", titre: "Une butineuse", type: "creature", liste: ["Pollinou", "Pollendor", "Pétalia", "Florinelle"],
    texte: "Les abeilles et les colibris boivent le nectar des fleurs. Sans le vouloir, ils portent le pollen d'une fleur à l'autre : c'est comme ça que les plantes font des graines.",
    ou: "Approche-toi de Pollinou (l'abeille) ou de Pétalia (le colibri), dans les fleurs.", pieces: 25 },
  { id: "pr-retour", saison: "printemps", ic: "🦢", titre: "Le retour des oiseaux", type: "migration",
    texte: "Au printemps, beaucoup d'oiseaux qui avaient passé l'hiver au chaud reviennent vers le nord, souvent en groupe. Ils y trouvent de la nourriture pour leurs petits.",
    ou: "Regarde le ciel pendant la journée : un vol d'oiseaux passe de temps en temps.", pieces: 25 },

  { id: "et-libellule", saison: "été", ic: "💧", titre: "Libellule près de l'eau", type: "creature", liste: ["Libellair", "Libellastre"],
    texte: "Les libellules passent leur début de vie dans l'eau. En été, elles volent près des étangs et attrapent des moustiques et d'autres petits insectes en plein vol.",
    ou: "Approche-toi de Libellair ou Libellastre, près de l'eau.", pieces: 25 },
  { id: "et-luciole", saison: "été", ic: "✨", titre: "Les lucioles du soir", type: "creature", liste: ["Voltilume", "Lumifoudre"],
    texte: "Les lucioles sont de petits insectes. Les soirs d'été, elles allument une lumière douce sur leur ventre pour se retrouver entre elles.",
    ou: "Cherche Voltilume à la tombée de la nuit, là où l'herbe est haute.", pieces: 25 },
  { id: "et-fleurs", saison: "été", ic: "🌻", titre: "Les fleurs du plein soleil", type: "herbier", liste: ["tournesol", "lavande", "bleuet", "immortelle", "thym", "liseron-sable"],
    texte: "L'été, les fleurs profitent du soleil. Les jeunes tournesols se tournent vers lui, et les papillons, les abeilles et les bourdons viennent y boire le nectar.",
    ou: "Ramasse ou photographie une fleur d'été : tournesol, lavande, bleuet, thym…", pieces: 25 },

  { id: "au-migration", saison: "automne", ic: "🐦", titre: "Les oiseaux qui partent", type: "migration",
    texte: "En automne, les hirondelles et les oies sauvages partent vers le sud, là où il fait plus chaud et où elles trouvent à manger. Certaines volent des milliers de kilomètres.",
    ou: "Regarde le ciel pendant la journée : un grand V d'oiseaux passe de temps en temps.", pieces: 30 },
  { id: "au-reserves", saison: "automne", ic: "🌰", titre: "Les réserves de l'hiver", type: "trace", liste: ["ecureuil-foret", "blaireau-champs"],
    texte: "À l'automne, l'écureuil cache des noisettes et le blaireau mange beaucoup. Ils se préparent à passer l'hiver, quand il y aura moins de nourriture.",
    ou: "Trouve et reconnais la trace de l'écureuil (dans la forêt) ou du blaireau (au bord des champs).", pieces: 25 },
  { id: "au-feuilles", saison: "automne", ic: "🍁", titre: "Les feuilles qui tombent", type: "herbier", liste: ["chene", "vigne", "fougere"],
    texte: "En automne, les feuilles de beaucoup d'arbres changent de couleur, puis tombent. L'arbre se repose pendant l'hiver et fera de nouvelles feuilles au printemps.",
    ou: "Ramasse une feuille tombée : feuille de chêne (forêt) ou feuille de vigne (terre volcanique).", pieces: 25 },

  { id: "hi-empreintes", saison: "hiver", ic: "🐾", titre: "Des empreintes dans la neige", type: "trace", liste: ["renard-neige", "hermine-neige"],
    texte: "La neige garde les empreintes comme un cahier. On voit par où un renard ou une hermine est passé, même si on ne l'a pas vu.",
    ou: "Dans la neige, trouve et reconnais la trace du renard ou de l'hermine.", pieces: 30 },
  { id: "hi-blanc", saison: "hiver", ic: "🤍", titre: "Un animal tout blanc", type: "creature", liste: ["Hermelin", "Hermelune", "Neigeron", "Neigarque"],
    texte: "L'hermine et le renard polaire ont une fourrure blanche en hiver, dans les pays froids. Dans la neige, elle les cache bien.",
    ou: "Approche-toi doucement de Hermelin (l'hermine) ou de Neigeron (le renardeau des neiges).", pieces: 25 },
  { id: "hi-vert", saison: "hiver", ic: "🌲", titre: "Ce qui reste vert", type: "herbier", liste: ["epicea", "cladonie"],
    texte: "L'épicéa garde ses aiguilles toute l'année, même sous la neige. Le lichen des rennes pousse très lentement et nourrit les rennes en hiver.",
    ou: "Dans la neige, ramasse un cône d'épicéa ou photographie le lichen des rennes.", pieces: 25 },
];
const BONUS = { pieces: 50, objet: "panierBon", texte: "un Bon panier" };

// ---------- petits outils ----------
function ca_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ca_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ca_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function ca_saison() { try { const s = typeof saisonActuelle === "function" ? saisonActuelle() : "printemps"; return SAISONS.includes(s) ? s : "printemps"; } catch (e) { return "printemps"; } }
function ca_jourDeSaison() { try { return typeof jourDeLAnnee === "function" ? (jourDeLAnnee() % 7) + 1 : 1; } catch (e) { return 1; } }
function ca_basse() { try { return typeof niveauQualite === "function" && niveauQualite() === "basse"; } catch (e) { return false; } }

function ca_init() {   // crée ou répare partie.natureCal (anciennes parties, sauvegarde abîmée)
  const p = ca_partie(); if (!p) return null;
  let c = p.natureCal;
  if (!c || typeof c !== "object" || Array.isArray(c)) c = p.natureCal = {};
  const f = {}, b = {}, bo = {};
  if (c.faits && typeof c.faits === "object") OBS.forEach(o => { if (c.faits[o.id]) f[o.id] = true; });
  if (c.base && typeof c.base === "object") OBS.forEach(o => { const n = +c.base[o.id]; if (n >= 0 && n < 99) b[o.id] = Math.floor(n); });
  if (c.bonus && typeof c.bonus === "object") SAISONS.forEach(s => { if (c.bonus[s]) bo[s] = true; });
  c.faits = f; c.base = b; c.bonus = bo;
  if (!SAISONS.includes(c.derniere)) c.derniere = "";
  return c;
}
function ca_possedes(o) {   // combien d'éléments de la liste le joueur possède déjà (herbier, traces)
  const p = ca_partie(); if (!p) return 0;
  if (o.type === "herbier") { const l = (typeof herbierListe === "function") ? herbierListe(p) : {}; return o.liste.filter(i => l[i]).length; }
  if (o.type === "trace") { const l = p.traces && typeof p.traces === "object" ? p.traces : {}; return o.liste.filter(i => l[i] >= 1).length; }
  return 0;
}
function ca_possible(o) { return true; }   // depuis le Codeur 90, une petite volée de 5 oiseaux passe aussi en qualité Basse
function ca_nbSaison(s) { const c = ca_init(); return c ? OBS.filter(o => o.saison === s && c.faits[o.id]).length : 0; }

// ---------- le test d'une observation (appelé deux fois par seconde pour la saison en cours) ----------
function ca_creatureProche(o, jp) {
  let liste = null; try { liste = SV.liste; } catch (e) { return false; }
  if (!liste || !jp) return false;
  for (const s of liste) {
    if (s.retiree || !(o.liste.includes(s.nom) || o.liste.includes(s.base))) continue;
    if (Math.hypot(jp.x - s.x, jp.z - s.z) < 14) return true;
  }
  return false;
}
function ca_migrationVue(o) {
  try { const O = n_E && n_E.oies; return !!(O && O.actif && O.vu && ((o.saison === "printemps" && O.saison === "printemps") || (o.saison === "automne" && O.saison === "automne"))); } catch (e) { return false; }
}
function ca_verifier(o, jp) {
  if (o.type === "creature") return ca_creatureProche(o, jp);
  if (o.type === "migration") return ca_migrationVue(o);
  const n = ca_possedes(o), c = ca_init();
  if (c.base[o.id] === undefined) { c.base[o.id] = n; return n >= o.liste.length; }   // la première fois : on retient ce qu'on avait déjà
  return n > c.base[o.id] || n >= o.liste.length;   // du nouveau depuis, ou tout ce qui existe est déjà là
}

function ca_gagner(o) {
  const p = ca_partie(), c = ca_init(); if (!p || !c || c.faits[o.id]) return;
  c.faits[o.id] = true;
  p.pieces = (p.pieces || 0) + o.pieces;
  const fini = ca_nbSaison(o.saison) >= 3;   // le bonus : les 3 observations de la saison sont faites (message juste)
  let t = `Calendrier de la nature : « ${o.titre} », bravo ! +${o.pieces} pièces.`;
  if (fini && !c.bonus[o.saison]) {
    c.bonus[o.saison] = true; p.pieces += BONUS.pieces;
    if (!p.objets) p.objets = {};
    p.objets[BONUS.objet] = (p.objets[BONUS.objet] || 0) + 1;
    t += ` Tout ${o.saison === "printemps" ? "le printemps" : o.saison === "été" ? "l'été" : o.saison === "automne" ? "l'automne" : "l'hiver"} est observé : +${BONUS.pieces} pièces et ${BONUS.texte} !`;
  }
  ca_sauf(() => compter(p, "piecesGagnees", o.pieces + (t.includes("+" + BONUS.pieces) ? BONUS.pieces : 0)));
  ca_sauf(() => sonEffet("piece"));
  ca_sauf(() => messageTemporaire(t, 6000));
  ca_sauf(() => ajouterAuJournal(`Calendrier de la nature : « ${o.titre} » observé (${o.saison}).`));
  ca_sauf(() => VOIX.lire(t + " " + o.texte, { origine: "calendrier" }));
  ca_sauf(() => sauver());
}

let ca_delai = 0;
function majCalendrier(dt, t, joueurPos) {
  ca_delai -= dt || 0; if (ca_delai > 0) return;
  ca_delai = 0.5;
  const p = ca_partie(); if (!p || typeof etat === "undefined" || etat !== "pre") return;
  const c = ca_init(); if (!c) return;
  const s = ca_saison();
  if (c.derniere !== s) {   // une nouvelle saison commence : un petit mot (pas au tout premier chargement d'une vieille partie)
    const premiere = c.derniere === "";
    c.derniere = s;
    if (!premiere) ca_sauf(() => messageTemporaire(`${NOMS_SAISON[s]} commence ! Carnet, onglet « Calendrier » : 3 choses à voir.`, 5500));
    ca_sauf(() => sauver());
  }
  for (const o of OBS) {
    if (o.saison !== s || c.faits[o.id] || !ca_possible(o)) continue;
    if (ca_verifier(o, joueurPos)) ca_gagner(o);
  }
}

// ---------- l'onglet du carnet ----------
function ca_css() {
  if (document.getElementById("ca_css")) return;
  const st = document.createElement("style"); st.id = "ca_css";
  st.textContent = ".ca_haut{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ca_haut h3{margin:0;flex:1;min-width:180px}" +
    ".ca_cle{font-size:14px;line-height:1.45;color:#3d4d3a;margin:6px 0 10px}" +
    ".ca_saison{margin:0 0 14px;border:2px solid #dfe6d8;border-radius:14px;padding:8px 12px;background:#fff}.ca_saison.now{border-color:#3f8f3a;background:#f3faee}.ca_saison.autre{opacity:.82}" +
    ".ca_saison h4{margin:0 0 4px;font-size:17px}.ca_saison h4 small{font-weight:600;font-size:13px;color:#3f6a3c;margin-left:6px}" +
    ".ca_obs{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid #e6ece1}.ca_obs:first-of-type{border-top:0}" +
    ".ca_ic{font-size:26px;line-height:1;flex:0 0 34px;text-align:center}.ca_obs b{font-size:15px}.ca_obs p{margin:3px 0;font-size:14px;line-height:1.4}" +
    ".ca_ou{color:#5a4f1f}.ca_ok{display:inline-block;background:#2f7a2b;color:#fff;border-radius:10px;padding:1px 9px;font-size:12px;font-weight:700;margin-left:6px}" +
    ".ca_att{display:inline-block;background:#fff3cf;color:#6a5a1f;border-radius:10px;padding:1px 9px;font-size:12px;font-weight:600;margin-left:6px}" +
    ".ca_obs.fait .ic,.ca_obs.fait .ca_ic{filter:none}.ca_obs.fait{background:#f3faee;border-radius:10px}" +
    "@media (max-width:520px){.ca_saison{padding:6px 8px}.ca_ic{flex-basis:28px;font-size:22px}}";
  document.head.appendChild(st);
}
function ca_blocSaison(s, now, c) {
  const l = OBS.filter(o => o.saison === s), nb = l.filter(o => c.faits[o.id]).length;
  let h = `<section class="ca_saison ${now ? "now" : "autre"}"><h4>${ICONES_SAISON[s]} ${NOMS_SAISON[s]}<small>${nb} / 3${now ? " · saison en cours" : ""}${c.bonus[s] ? " · bonus gagné" : ""}</small></h4>`;
  for (const o of l) {
    const fait = !!c.faits[o.id];
    h += `<div class="ca_obs ${fait ? "fait" : ""}"><span class="ca_ic" aria-hidden="true">${o.ic}</span><div><b>${ca_esc(o.titre)}</b>${fait ? '<span class="ca_ok">Observé ✓</span>' : !now ? '<span class="ca_att">à faire ' + (s === "printemps" ? "au printemps" : "en " + s) + "</span>" : ""}
      <p>${ca_esc(o.texte)}</p>${fait ? "" : `<p class="ca_ou"><b>À trouver :</b> ${ca_esc(o.ou)}${!ca_possible(o) ? " (le ciel n'est pas dessiné en qualité Basse : choisis Moyenne dans les réglages)" : ""}</p>`}
      ${fait ? "" : `<p><small>Récompense : ${o.pieces} pièces</small></p>`}</div></div>`;
  }
  return h + "</section>";
}
function calendrierHtml() {
  ca_css();
  const c = ca_init(); if (!c) return '<p class="ca_cle">Le calendrier de la nature s\'ouvre quand la partie commence.</p>';
  const s = ca_saison(), jour = ca_jourDeSaison();
  const ordre = [s, ...SAISONS.slice(SAISONS.indexOf(s) + 1), ...SAISONS.slice(0, SAISONS.indexOf(s))];
  const total = OBS.filter(o => c.faits[o.id]).length;
  let h = `<div class="ca_page" id="ca_page"><div class="ca_haut"><h3>📅 Le calendrier de la nature</h3><button type="button" class="k_btn" onclick="calendrierEcouter()">🔊 Écouter</button></div>
  <p class="ca_cle">Saison en cours : <b>${s}</b> (jour ${jour} sur 7 de la saison). À chaque saison, la nature change, et les animaux et les plantes aussi. Voici 3 choses vraies à observer dans le jeu. Quand tu les trouves, tu gagnes des pièces. Observations faites : <b>${total} / ${OBS.length}</b>.</p>`;
  h += ordre.map((x, i) => ca_blocSaison(x, i === 0, c)).join("");
  h += `<p class="ca_cle">Dans la vraie vie, on observe la nature de loin, sans toucher les animaux ni arracher les plantes, et toujours avec un adulte.</p></div>`;
  return h;
}
function calendrierEcouter() {
  ca_sauf(() => { const el = document.getElementById("ca_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "calendrier" }); });
}
function calendrierPourEssais() {
  const c = ca_init();
  return { saison: ca_saison(), faits: c ? Object.keys(c.faits) : [], base: c ? c.base : {}, bonus: c ? c.bonus : {}, total: OBS.length, obs: OBS.map(o => o.id) };
}

window.majCalendrier = majCalendrier;
window.calendrierHtml = calendrierHtml;
window.calendrierEcouter = calendrierEcouter;
window.calendrierPourEssais = calendrierPourEssais;
window.calendrierPourEssais.OBS = OBS;
})();
