// deuxjoueurs.js : jouer à plusieurs SANS internet (aucun serveur, aucune connexion).
//   1. ÉCHANGE PAR CODE : une créature devient un code texte court (lettres et chiffres) que l'ami colle dans son jeu.
//   2. COMBAT AMICAL À DEUX sur le même ordinateur, au tour par tour, en écran partagé (fenêtre HTML, pas de 3D).
//
// INTERFACE (globales) :
//   ouvrirEchange()            fenêtre d'échange (donner / recevoir une créature)
//   codeCreature(c)            -> texte du code (ex. "3K9QD-...") ; c = créature de partie.equipe ou partie.enclos
//   lireCode(texte)            -> une créature toute neuve {nom, niv, xp, attaques, pv, amitie, surnom?, rare?, accessoire?}
//                                 OU {erreur: "message clair"} (faute de frappe, code inventé, créature impossible,
//                                 code déjà utilisé dans cette partie, code d'équipe, ...). Ne modifie rien.
//   codeEquipe(liste)          -> code d'une équipe entière (1 à 6 créatures), réutilisable à volonté
//   lireCodeEquipe(texte)      -> tableau de créatures OU {erreur}
//   ouvrirCombatADeux()        fenêtre de combat amical (chacun choisit 3 créatures de sa partie ou d'un code d'équipe)
//   fermerDeuxJoueurs()        ferme la fenêtre
// Pendant que la fenêtre est ouverte : etat = "deuxjoueurs" ; l'état d'avant est remis à la fermeture.
//
// BESOIN (globales de jeu.js / regles.js, toutes protégées par typeof sauf CREATURES et ATTAQUES) :
//   CREATURES, ATTAQUES (creatures.js) ; partie, sauver, etat, stats, efficacite, COULEUR, pastille, bonusAmitie,
//   ACCESSOIRES, noterCapturee, majEquipe, ajouterAuJournal (facultatifs).
// Données ajoutées à la partie : partie.codesUtilises (tableau de codes déjà reçus ou donnés, un code ne sert qu'une fois).
//
// FORMAT DU CODE : octets -> base 32 sans I, L, O, U (on pardonne O->0, I/L->1), groupes de 5 séparés par « - ».
//   créature : [1][nonce 2 octets][fiche] [somme 3 octets] ; équipe : [2][nombre][fiches...][somme 3 octets]
//   fiche : [n° de créature][niveau][amitié][accessoire 0=aucun][drapeaux : bits0-2 = nb d'attaques, bit3 = rare, bit4 = surnom, bit5 = n° +256, bit6 = n° +512, bit7 = attaques sur 2 octets]
//           [n° d'attaque x nb][surnom : longueur + UTF-8]
//   Les n° sont les positions dans CREATURES et dans Object.keys(ATTAQUES) : ne pas réordonner ces deux listes.
// Les créatures reçues arrivent avec tous leurs PV, 0 point d'expérience.
"use strict";

// ---------- 1. Aides ----------

const J_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const J_FORT = {
  "Feu": ["Plante", "Métal"], "Eau": ["Feu", "Pierre"], "Plante": ["Eau", "Terre"],
  "Pierre": ["Glace", "Électrique"], "Terre": ["Feu", "Électrique"], "Air": ["Terre", "Métal"],
  "Électrique": ["Eau", "Air"], "Métal": ["Pierre", "Glace"], "Glace": ["Plante", "Air"],
};
const J_COULEURS = {
  "Feu": 0xe0603a, "Eau": 0x3a86d8, "Plante": 0x4fae46, "Pierre": 0x8d8a83, "Terre": 0xa0703f,
  "Air": 0xbfe3f2, "Électrique": 0xf2cf3a, "Métal": 0xa9b3bd, "Glace": 0xd8f1fb, "Neutre": 0xbbbbbb,
};
const J_ACCESSOIRES_DEFAUT = ["noeud", "foulard", "petit-chapeau", "collier-fleurs", "bandeau", "clochette", "lunettes-soleil", "couronne-feuilles"];

let j_fichesIdx = null, j_attaquesListe = null;
function j_fiche(nom) {
  if (!j_fichesIdx) j_fichesIdx = Object.fromEntries(CREATURES.map((f, i) => [f.nom, Object.assign({ idx: i }, f)]));
  return j_fichesIdx[nom] || null;
}
function j_listeAttaques() { if (!j_attaquesListe) j_attaquesListe = Object.keys(ATTAQUES); return j_attaquesListe; }
function j_accessoires() { return typeof ACCESSOIRES !== "undefined" ? ACCESSOIRES.map(a => a.id) : J_ACCESSOIRES_DEFAUT; }
function j_esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch])); }
function j_nomAff(c) { return c.surnom || c.nom; }
function j_stats(c) {
  const b = j_fiche(c.nom).stats, n = c.niv;
  return {
    pv: Math.floor(2 * b.pv * n / 100) + n + 10,
    attaque: Math.floor(2 * b.attaque * n / 100) + 5,
    defense: Math.floor(2 * b.defense * n / 100) + 5,
    vitesse: Math.floor(2 * b.vitesse * n / 100) + 5,
  };
}
function j_eff(element, cible) {
  if (typeof efficacite === "function") return efficacite(element, cible);
  if (!J_FORT[element]) return 1;
  if (J_FORT[element].includes(cible)) return 2;
  if (J_FORT[cible] && J_FORT[cible].includes(element)) return 0.5;
  return 1;
}
function j_hex(element) {
  const t = typeof COULEUR !== "undefined" && COULEUR[element] !== undefined ? COULEUR : J_COULEURS;
  return "#" + (t[element] !== undefined ? t[element] : 0xbbbbbb).toString(16).padStart(6, "0");
}
function j_pastille(element) {
  if (typeof pastille === "function") return pastille(element);
  const clair = ["Air", "Glace", "Électrique", "Métal"].includes(element);
  return `<span class="pastille" style="background:${j_hex(element)};color:${clair ? "#222" : "#fff"}">${element}</span>`;
}
function j_toutes() { return typeof partie !== "undefined" && partie ? (partie.equipe || []).concat(partie.enclos || []) : []; }
function j_sauver() { if (typeof sauver === "function") { try { sauver(); } catch (e) { /* rien */ } } }
function j_texteAttaqueOk(a) { return typeof a === "string" && Object.prototype.hasOwnProperty.call(ATTAQUES, a); }

// attaques qu'une créature peut connaître : celles de sa fiche et de ses formes d'avant, apprises au niveau voulu ou avant
function j_attaquesPossibles(nom, niv) {
  const ok = new Set();
  let f = j_fiche(nom), garde = 0;
  while (f && garde++ < 5) {
    for (const [n, a] of f.attaques) if (n <= niv) ok.add(a);
    f = CREATURES.find(x => x.evolue_en === f.nom) ? j_fiche(CREATURES.find(x => x.evolue_en === f.nom).nom) : null;
  }
  return ok;
}

// ---------- 2. Somme de contrôle et base 32 ----------

function j_somme(octets) {
  let h = (0x811c9dc5 ^ 0x6e6f7576) >>> 0;
  for (const b of octets) { h ^= b; h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
  return h & 0xffffff;
}
function j_versTexte(octets) {
  let bits = 0, nb = 0, sortie = "";
  for (const o of octets) {
    bits = (bits << 8) | o; nb += 8;
    while (nb >= 5) { sortie += J_ALPHABET[(bits >> (nb - 5)) & 31]; nb -= 5; }
    bits &= (1 << nb) - 1;
  }
  if (nb) sortie += J_ALPHABET[(bits << (5 - nb)) & 31];
  return sortie.replace(/(.{5})(?=.)/g, "$1-");
}
function j_normaliser(texte) {
  return String(texte == null ? "" : texte).toUpperCase().replace(/[\s\-_.]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
}
function j_versOctets(texte) {
  const t = j_normaliser(texte);
  if (!t) return { erreur: "Le code est vide." };
  let bits = 0, nb = 0; const octets = [];
  for (const ch of t) {
    const v = J_ALPHABET.indexOf(ch);
    if (v < 0) return { erreur: `Le caractère « ${ch} » n'existe pas dans un code. Vérifie ce que tu as copié.` };
    bits = (bits << 5) | v; nb += 5;
    if (nb >= 8) { octets.push((bits >> (nb - 8)) & 255); nb -= 8; bits &= (1 << nb) - 1; }
  }
  if (bits !== 0) return { erreur: "Ce code est abîmé (la fin est fausse)." };
  return { octets, normal: t };
}

// ---------- 3. Créature <-> octets ----------

function j_ecrireFiche(c, sortie) {
  const f = j_fiche(c.nom);
  if (!f) throw new Error("créature inconnue");
  const noms = j_listeAttaques();
  const att = (c.attaques || []).filter(j_texteAttaqueOk).slice(0, 4);
  let surnom = [];
  if (c.surnom) surnom = Array.from(new TextEncoder().encode(String(c.surnom)));
  const acc = c.accessoire ? j_accessoires().indexOf(c.accessoire) + 1 : 0;
  // Codeur 247 : plus de 256 créatures : le bit 32 ajoute 256 au numéro ; Codeur 255 : plus de 512 créatures, plus de 256 attaques :
  // le bit 64 ajoute 512 au numéro, le bit 128 dit que chaque attaque tient sur 2 octets (les anciens codes restent lisibles)
  const longues = att.some(a => noms.indexOf(a) >= 256);
  const drapeaux = att.length | (c.rare ? 8 : 0) | (surnom.length ? 16 : 0) | ((f.idx & 256) ? 32 : 0) | ((f.idx & 512) ? 64 : 0) | (longues ? 128 : 0);
  sortie.push(f.idx & 255, Math.max(1, Math.min(100, c.niv | 0)), Math.max(0, Math.min(255, typeof c.amitie === "number" ? Math.round(c.amitie) : 70)), Math.max(0, acc), drapeaux);
  for (const a of att) { const k = noms.indexOf(a); if (longues) sortie.push(k >> 8); sortie.push(k & 255); }
  if (surnom.length) { sortie.push(surnom.length); for (const o of surnom) sortie.push(o); }
}
// lit une fiche à partir de la position lue.p ; lance une Error("message clair") si impossible
function j_lireFiche(oct, lu) {
  const prendre = () => { if (lu.p >= oct.length) throw new Error("Ce code est trop court : il manque la fin."); return oct[lu.p++]; };
  let idx = prendre(); const niv = prendre(), amitie = prendre(), acc = prendre(), drapeaux = prendre();
  if (drapeaux & 32) idx += 256;
  if (drapeaux & 64) idx += 512;
  if (idx >= CREATURES.length) throw new Error("Ce code parle d'une créature qui n'existe pas.");
  const f = CREATURES[idx];
  if (niv < 1 || niv > 100) throw new Error(`Niveau impossible (${niv}) : une créature va de 1 à 100.`);
  const pre = CREATURES.find(x => x.evolue_en === f.nom);
  if (pre && niv < pre.niveau_evolution) throw new Error(`${f.nom} ne peut pas être de niveau ${niv} : elle n'existe qu'à partir du niveau ${pre.niveau_evolution}.`);
  const nb = drapeaux & 7;
  if (nb < 1 || nb > 4) throw new Error("Une créature connaît de 1 à 4 attaques.");
  const noms = j_listeAttaques(), possibles = j_attaquesPossibles(f.nom, niv), attaques = [];
  for (let i = 0; i < nb; i++) {
    const a = noms[(drapeaux & 128) ? prendre() * 256 + prendre() : prendre()];
    if (a === undefined) throw new Error("Ce code parle d'une attaque qui n'existe pas.");
    if (!possibles.has(a)) throw new Error(`${f.nom} de niveau ${niv} ne peut pas connaître « ${a} ».`);
    if (attaques.includes(a)) throw new Error("Une attaque est répétée dans ce code.");
    attaques.push(a);
  }
  const c = { nom: f.nom, niv, xp: 0, attaques, amitie };
  if (acc) {
    const id = j_accessoires()[acc - 1];
    if (!id) throw new Error("Ce code parle d'un accessoire qui n'existe pas.");
    c.accessoire = id;
  }
  if (drapeaux & 8) c.rare = true;
  if (drapeaux & 16) {
    const n = prendre();
    if (n < 1 || n > 48) throw new Error("Surnom impossible.");
    const o = []; for (let i = 0; i < n; i++) o.push(prendre());
    let s;
    try { s = new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(o)); } catch (e) { throw new Error("Le surnom du code est abîmé."); }
    const propre = Array.from(s.normalize("NFC").replace(/[^\p{L}\p{N} '\-]/gu, "").replace(/\s+/g, " ").trim()).slice(0, 12).join("").trim();
    if (propre !== s || !propre) throw new Error("Surnom impossible (12 lettres au plus, sans signes bizarres).");
    c.surnom = s;
  }
  c.pv = j_stats(c).pv;
  return c;
}

// ---------- 4. Interface « code » ----------

const j_nonces = new WeakMap();
function j_nonce(c) {
  if (!j_nonces.has(c)) j_nonces.set(c, Math.floor(Math.random() * 65536));
  return j_nonces.get(c);
}
function j_emballer(oct) {
  const s = j_somme(oct);
  return j_versTexte(oct.concat([(s >> 16) & 255, (s >> 8) & 255, s & 255]));
}
function codeCreature(c) {
  if (!c || !j_fiche(c.nom)) return "";
  const n = j_nonce(c), oct = [1, n >> 8, n & 255];
  j_ecrireFiche(c, oct);
  return j_emballer(oct);
}
function codeEquipe(liste) {
  const l = (liste || []).filter(c => c && j_fiche(c.nom)).slice(0, 6);
  if (!l.length) return "";
  const oct = [2, l.length];
  for (const c of l) j_ecrireFiche(c, oct);
  return j_emballer(oct);
}
// décode un code ; renvoie {type, creatures, normal, nonce} ou {erreur}
function j_decoder(texte) {
  const r = j_versOctets(texte);
  if (r.erreur) return r;
  const oct = r.octets;
  if (oct.length < 10) return { erreur: "Ce code est trop court : il est incomplet." };
  const corps = oct.slice(0, -3), s = j_somme(corps);
  const lu = (oct[oct.length - 3] << 16) | (oct[oct.length - 2] << 8) | oct[oct.length - 1];
  if (s !== lu) return { erreur: "Ce code ne marche pas : il y a peut-être une faute, ou il n'est pas complet. Copie-le de nouveau en entier." };
  try {
    const pos = { p: 1 };
    if (corps[0] === 1) {
      pos.p = 3;
      const c = j_lireFiche(corps, pos);
      if (pos.p !== corps.length) throw new Error("Ce code est trop long : il y a des signes en trop à la fin.");
      return { type: 1, creatures: [c], normal: r.normal, nonce: (corps[1] << 8) | corps[2] };
    }
    if (corps[0] === 2) {
      const n = corps[1]; pos.p = 2;
      if (n < 1 || n > 6) throw new Error("Une équipe va de 1 à 6 créatures.");
      const cs = []; for (let i = 0; i < n; i++) cs.push(j_lireFiche(corps, pos));
      if (pos.p !== corps.length) throw new Error("Ce code est trop long : il y a des signes en trop à la fin.");
      return { type: 2, creatures: cs, normal: r.normal };
    }
    return { erreur: "Ce code n'est pas un code de ce jeu." };
  } catch (e) { return { erreur: e.message }; }
}
function j_dejaUtilise(normal) {
  return typeof partie !== "undefined" && partie && Array.isArray(partie.codesUtilises) && partie.codesUtilises.includes(normal);
}
function j_marquerUtilise(normal) {
  if (typeof partie === "undefined" || !partie) return;
  if (!Array.isArray(partie.codesUtilises)) partie.codesUtilises = [];
  if (!partie.codesUtilises.includes(normal)) partie.codesUtilises.push(normal);
}
function lireCode(texte) {
  const d = j_decoder(texte);
  if (d.erreur) return d;
  if (d.type === 2) return { erreur: "C'est un code d'équipe : il sert pour le combat à deux, pas pour l'échange." };
  if (j_dejaUtilise(d.normal)) return { erreur: "Ce code a déjà été utilisé dans cette partie." };
  return d.creatures[0];
}
function lireCodeEquipe(texte) {
  const d = j_decoder(texte);
  if (d.erreur) return d;
  if (d.type !== 2) return { erreur: "C'est un code de créature seule, pas un code d'équipe." };
  return d.creatures;
}
// ajoute la créature reçue à l'équipe (ou à l'enclos si l'équipe est pleine)
function j_accueillir(c) {
  let lieu = "ton équipe";
  if (partie.equipe.length < 6) partie.equipe.push(c); else { if (!Array.isArray(partie.enclos)) partie.enclos = []; partie.enclos.push(c); lieu = "l'enclos"; }
  if (typeof noterCapturee === "function") { try { noterCapturee(c.nom); } catch (e) { /* rien */ } }
  if (typeof ajouterAuJournal === "function") { try { ajouterAuJournal(`Tu as reçu ${j_nomAff(c)} (${c.nom}, niv. ${c.niv}) d'un ami.`); } catch (e) { /* rien */ } }
  return lieu;
}
// reçoit un code : renvoie {ok, creature, lieu} ou {erreur}
function j_recevoir(texte) {
  const r = lireCode(texte);
  if (r.erreur) return r;
  const d = j_decoder(texte);
  j_marquerUtilise(d.normal);
  const lieu = j_accueillir(r);
  j_sauver();
  if (typeof majEquipe === "function") { try { majEquipe(); } catch (e) { /* rien */ } }
  return { ok: true, creature: r, lieu };
}
function j_retirer(c) {
  for (const l of [partie.equipe, partie.enclos]) { const i = l ? l.indexOf(c) : -1; if (i >= 0) { l.splice(i, 1); return true; } }
  return false;
}

// ---------- 5. Fenêtre ----------

let j_fenetre = null, j_etatAvant = null, j_vue = null;
let j_donne = null;      // créature choisie à donner {c, code}
let j_message = "";      // message de la vue échange
let j_prep = null;       // préparation du combat
let j_K = null;          // combat en cours

function j_css() {
  if (document.getElementById("j_style")) return;
  const s = document.createElement("style"); s.id = "j_style";
  s.textContent = `
  #j_fond { position: fixed; inset: 0; background: rgba(10,20,10,.62); z-index: 60; display: flex; align-items: center; justify-content: center; padding: 12px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #1f2a1f; }
  #j_boite { background: rgba(255,255,255,.96); border-radius: 18px; width: min(1000px, 100%); max-height: 100%; display: flex; flex-direction: column; box-shadow: 0 8px 30px rgba(0,0,0,.35); overflow: hidden; }
  #j_haut { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid #e3e8e0; flex-wrap: wrap; }
  #j_haut h2 { margin: 0; font-size: 20px; flex: 1; }
  #j_corps { overflow-y: auto; padding: 12px 16px 16px; }
  .j_btn { border: 0; border-radius: 10px; padding: 8px 14px; font: inherit; font-weight: 600; background:#2f7a2b;color:#fff; cursor: pointer; }
  .j_btn:hover, .j_btn:focus { background: #2f7a2b; outline: none; }
  .j_btn.gris { background: #8a948a; } .j_btn.rouge { background: #c94a3a; }
  .j_btn:disabled { opacity: .45; cursor: default; }
  .j_cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 700px) { .j_cols { grid-template-columns: 1fr; } }
  .j_col { background: #f4f6f1; border-radius: 14px; padding: 12px; min-width: 0; }
  .j_col h3 { margin: 0 0 8px; font-size: 16px; }
  .j_liste { max-height: 260px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; margin: 6px 0; }
  .j_ligne { display: flex; align-items: center; gap: 8px; background: #fff; border: 2px solid transparent; border-radius: 10px; padding: 5px 8px; font: inherit; text-align: left; color: inherit; cursor: pointer; }
  .j_ligne:hover:not(:disabled), .j_ligne:focus { border-color: #3f8f3a; outline: none; }
  .j_ligne.on { border-color: #3f8f3a; background: #e6f3e3; }
  .j_ligne:disabled { opacity: .6; cursor: default; }
  .j_ligne small { color: #6a7a68; }
  .j_rare { color: #8a6a0a; font-weight: 700; }
  textarea.j_code { width: 100%; min-height: 62px; font: 600 15px ui-monospace, Menlo, monospace; padding: 8px; border-radius: 10px; border: 2px solid #cfd8cb; resize: vertical; letter-spacing: .5px; }
  .j_info { margin: 8px 0 0; padding: 8px 10px; border-radius: 10px; background: #fff; font-size: 14px; }
  .j_info.erreur { background: #fbe3df; color: #8a2a1e; } .j_info.ok { background: #e1f1de; color: #245a20; }
  .j_arene { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 700px) { .j_arene { grid-template-columns: 1fr; } }
  .j_joueur { border-radius: 16px; padding: 10px; background: #f4f6f1; display: flex; flex-direction: column; gap: 8px; }
  .j_joueur.actif { box-shadow: 0 0 0 3px #e2b23a; }
  .j_portrait { border-radius: 14px; height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.45); border: 4px solid rgba(255,255,255,.7); }
  .j_portrait.rare { border-color: #e2b23a; }
  .j_portrait .lettre { font-size: 72px; font-weight: 800; line-height: 1; opacity: .9; }
  .j_portrait .nom { font-size: 20px; font-weight: 700; }
  .j_portrait.ko { filter: grayscale(1) brightness(.6); }
  .j_pvtexte { display: flex; justify-content: space-between; font-size: 14px; }
  .j_barre { height: 12px; background: #ddd; border-radius: 6px; overflow: hidden; } .j_barre > div { height: 100%; background: #3f8f3a; transition: width .4s; }
  .j_barre > div.moyen { background: #e2b23a; } .j_barre > div.bas { background: #c94a3a; }
  .j_points { display: flex; gap: 5px; } .j_points span { width: 12px; height: 12px; border-radius: 50%; background: #3f8f3a; } .j_points span.k { background: #bbb; }
  .j_atts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .j_att { font: inherit; font-size: 14px; border: 0; border-radius: 10px; padding: 8px; text-align: left; background: #fff; box-shadow: 0 2px 5px rgba(0,0,0,.2); cursor: pointer; }
  .j_att:hover:not(:disabled) { outline: 2px solid #3f8f3a; }
  .j_att:disabled { opacity: .5; cursor: default; }
  .j_att small { display: block; opacity: .7; font-size: 12px; }
  .j_att kbd { background: #1f2a1f; color: #fff; border-radius: 5px; padding: 0 6px; margin-right: 5px; font-size: 12px; }
  #j_msg { background: #fff; border-radius: 12px; padding: 10px 14px; min-height: 64px; margin: 10px 0 0; font-size: 16px; border: 2px solid #e3e8e0; }
  #j_msg div { margin: 1px 0; } #j_msg div.vieux { opacity: .75; font-size: 14px; }
  .j_choisi { text-align: center; padding: 10px; font-weight: 700; color: #3f6a3c; background: #e1f1de; border-radius: 10px; }
  `;
  document.head.appendChild(s);
}

function j_ouvrir(vue) {
  if (!j_fenetre) {
    j_css();
    j_etatAvant = typeof etat === "undefined" ? null : etat;
    etat = "deuxjoueurs";
    j_fenetre = document.createElement("div"); j_fenetre.id = "j_fond";
    j_fenetre.innerHTML = '<div id="j_boite"><div id="j_haut"></div><div id="j_corps"></div></div>';
    document.body.appendChild(j_fenetre);
    window.addEventListener("keydown", j_touche, true);
    window.addEventListener("keyup", j_toucheHaut, true);
  }
  j_vue = vue;
  j_dessiner();
}
function fermerDeuxJoueurs() {
  if (!j_fenetre) return;
  window.removeEventListener("keydown", j_touche, true);
  window.removeEventListener("keyup", j_toucheHaut, true);
  j_fenetre.remove(); j_fenetre = null;
  j_K = null; j_prep = null; j_donne = null; j_message = "";
  etat = j_etatAvant;
}
function j_toucheHaut(e) { if (j_fenetre) e.stopPropagation(); }
function j_touche(e) {
  if (!j_fenetre) return;
  const dansTexte = e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName);
  if (dansTexte) { e.stopPropagation(); if (e.key === "Escape") e.target.blur(); return; }
  e.stopPropagation();
  if (e.key === "Escape") { e.preventDefault(); fermerDeuxJoueurs(); return; }
  if (j_vue === "combat" && j_K && !j_K.fini) {
    const k1 = ["1", "2", "3", "4"].indexOf(e.key), k2 = ["7", "8", "9", "0"].indexOf(e.key);
    if (k1 >= 0) { e.preventDefault(); j_choisirAttaque(0, k1); }
    else if (k2 >= 0) { e.preventDefault(); j_choisirAttaque(1, k2); }
  }
}
function j_dessiner() {
  const haut = document.getElementById("j_haut"), corps = document.getElementById("j_corps");
  const titre = { echange: "Échange par code", prep: "Combat amical à deux", combat: "Combat amical à deux" }[j_vue];
  haut.innerHTML = `<h2>${titre}</h2>`
    + (j_vue === "echange" ? '<button class="j_btn gris" data-j="vers-prep">Combat à deux</button>' : j_vue === "prep" ? '<button class="j_btn gris" data-j="vers-echange">Échange par code</button>' : "")
    + '<button class="j_btn" data-j="fermer">Fermer</button>';
  haut.onclick = j_clic;
  corps.onclick = j_clic;
  if (j_vue === "echange") j_dessinerEchange(corps);
  else if (j_vue === "prep") j_dessinerPrep(corps);
  else j_dessinerCombat(corps);
}
function j_clic(e) {
  const b = e.target.closest ? e.target.closest("[data-j]") : null;
  if (!b || b.disabled) return;
  const a = b.dataset.j, v = b.dataset.v;
  if (a === "fermer") fermerDeuxJoueurs();
  else if (a === "vers-prep") { j_initPrep(); j_ouvrir("prep"); }
  else if (a === "vers-echange") j_ouvrir("echange");
  else if (a === "donner") j_choisirDonner(+v);
  else if (a === "annuler-don") { j_donne = null; j_message = ""; j_dessiner(); }
  else if (a === "copier") j_copier(b.dataset.cible);
  else if (a === "confirmer-don") j_confirmerDon(false);
  else if (a === "echanger") j_confirmerDon(true);
  else if (a === "recevoir") j_actionRecevoir();
  else if (a === "choisir") j_basculer(+b.dataset.joueur, +v);
  else if (a === "ajouter-equipe") j_ajouterEquipe(+b.dataset.joueur);
  else if (a === "mon-code") j_monCodeEquipe(+b.dataset.joueur);
  else if (a === "lancer") j_lancerCombat();
  else if (a === "att") j_choisirAttaque(+b.dataset.joueur, +v);
  else if (a === "revanche") { j_demarrer(j_K.choix); }
  else if (a === "autres-equipes") { j_ouvrir("prep"); }
}
function j_copier(id) {
  const t = document.getElementById(id);
  if (!t) return;
  t.focus(); t.select();
  let ok = false;
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t.value).catch(() => {}); ok = true; } } catch (e) { /* rien */ }
  if (!ok) { try { ok = document.execCommand("copy"); } catch (e) { /* rien */ } }
  j_message = ok ? "Code copié. Colle-le dans la fenêtre de ton ami." : "Sélectionne le code et copie-le (Ctrl+C).";
  const i = document.getElementById("j_info"); if (i) { i.className = "j_info ok"; i.textContent = j_message; }
}

// ---------- 6. Vue échange ----------

function j_ligneCrea(c, extra) {
  const f = j_fiche(c.nom);
  return `${c.rare ? '<span class="j_rare">★</span> ' : ""}<b>${j_esc(j_nomAff(c))}</b>${c.surnom ? ` <small>(${j_esc(c.nom)})</small>` : ""} <small>niv. ${c.niv}</small> ${j_pastille(f.elements || f.element)}${extra || ""}`;
}
function j_dessinerEchange(corps) {
  const toutes = j_toutes(), nbEq = partie.equipe.length;
  let gauche;
  if (j_donne) {
    const c = j_donne.c;
    gauche = `<h3>Donner : ${j_ligneCrea(c)}</h3>
      <p style="margin:4px 0">Donne ce code à ton ami :</p>
      <textarea class="j_code" id="j_codedon" readonly>${j_donne.code}</textarea>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="j_btn" data-j="copier" data-cible="j_codedon">Copier le code</button><button class="j_btn gris" data-j="annuler-don">Choisir une autre</button></div>
      <p style="margin:10px 0 4px">Pour un vrai échange, colle ici le code que ton ami te donne :</p>
      <textarea class="j_code" id="j_codeami" placeholder="Code de ton ami (facultatif)"></textarea>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="j_btn" data-j="echanger">Échanger</button><button class="j_btn rouge" data-j="confirmer-don">Donner sans rien recevoir</button></div>
      <p class="j_info" style="font-size:13px">${j_esc(c.surnom || c.nom)} ne quitte ton équipe que quand tu confirmes.</p>`;
  } else {
    gauche = `<h3>Donner une créature</h3><div class="j_liste">`
      + (toutes.map((c, i) => `<button class="j_ligne" data-j="donner" data-v="${i}">${j_ligneCrea(c, i < nbEq ? " <small>équipe</small>" : " <small>enclos</small>")}</button>`).join("") || "<i>Aucune créature.</i>")
      + `</div><p style="font-size:13px;margin:4px 0">Choisis une créature : son code s'affiche.</p>`;
  }
  const droite = `<h3>Recevoir une créature</h3>
    <textarea class="j_code" id="j_coderecu" placeholder="Colle ici le code de ton ami"></textarea>
    <div style="margin-top:6px"><button class="j_btn" data-j="recevoir">Recevoir</button></div>
    <p style="font-size:13px;margin:8px 0 0">Un code ne marche qu'une seule fois dans une partie.</p>`;
  corps.innerHTML = `<div class="j_cols"><div class="j_col">${gauche}</div><div class="j_col">${droite}</div></div><div id="j_info" class="j_info${j_message.startsWith("!") ? " erreur" : j_message ? " ok" : ""}" ${j_message ? "" : 'style="display:none"'}>${j_esc(j_message.replace(/^!/, ""))}</div>`;
}
function j_choisirDonner(i) {
  const c = j_toutes()[i];
  if (!c) return;
  { const pg = typeof gardienProtege === "function" ? gardienProtege(c) : null; if (pg) { j_message = "!" + pg; j_dessiner(); return; } }   // Codeur 398 : un gardien et Colossium ne partent jamais
  const code = codeCreature(c);
  j_marquerUtilise(j_normaliser(code)); // ce code est le mien : je ne pourrai pas me le redonner pour copier la créature
  j_sauver();
  j_donne = { c, code }; j_message = "";
  j_dessiner();
}
function j_confirmerDon(avecRecu) {
  if (!j_donne) return;
  const c = j_donne.c;
  { const pg = typeof gardienProtege === "function" ? gardienProtege(c) : null; if (pg) { j_message = "!" + pg; j_donne = null; j_dessiner(); return; } }   // Codeur 398
  if (!j_toutes().includes(c)) { j_message = "!Cette créature n'est plus là."; j_donne = null; j_dessiner(); return; }
  if (partie.equipe.includes(c) && partie.equipe.length <= 1) { j_message = "!Ta dernière créature d'équipe ne peut pas partir : mets-en une autre dans ton équipe d'abord."; j_dessiner(); return; }
  let texteAmi = "";
  if (avecRecu) {
    const t = document.getElementById("j_codeami");
    texteAmi = t ? t.value : "";
    const r = lireCode(texteAmi);
    if (r.erreur) { j_message = "!Code de ton ami : " + r.erreur; j_dessiner(); return; }
  }
  j_retirer(c);
  let msg = `${j_nomAff(c)} est parti chez ton ami.`;
  if (avecRecu) {
    const r = j_recevoir(texteAmi);
    if (r.erreur) { j_message = "!" + r.erreur; j_dessiner(); return; }
    msg += ` Tu reçois ${j_nomAff(r.creature)} (${r.lieu}).`;
  } else { j_sauver(); if (typeof majEquipe === "function") { try { majEquipe(); } catch (e) { /* rien */ } } }
  j_donne = null; j_message = msg;
  j_dessiner();
}
function j_actionRecevoir() {
  const t = document.getElementById("j_coderecu");
  const r = j_recevoir(t ? t.value : "");
  j_message = r.erreur ? "!" + r.erreur : `Tu reçois ${j_nomAff(r.creature)} (niv. ${r.creature.niv}) ! Cette créature est dans ${r.lieu}.`;
  j_dessiner();
}
function ouvrirEchange() {
  if (typeof partie === "undefined" || !partie) return;
  j_donne = null; j_message = "";
  j_ouvrir("echange");
}

// ---------- 7. Combat à deux : préparation ----------

function j_initPrep() {
  const base = j_toutes().map(c => ({ c, source: "ma partie" }));
  j_prep = { pool: [base.slice(), base.slice()], sel: [[], []], info: ["", ""], code: ["", ""] };
}
function ouvrirCombatADeux() {
  if (typeof partie === "undefined" || !partie) return;
  j_K = null; j_initPrep();
  j_ouvrir("prep");
}
function j_dessinerPrep(corps) {
  const P = j_prep;
  const colonne = j => {
    const autre = 1 - j;
    const lignes = P.pool[j].map((e, i) => {
      const pris = P.sel[autre].some(x => P.pool[autre][x].c === e.c);
      const on = P.sel[j].includes(i);
      return `<button class="j_ligne${on ? " on" : ""}" data-j="choisir" data-joueur="${j}" data-v="${i}" ${pris && !on ? "disabled" : ""}>${on ? "✔ " : ""}${j_ligneCrea(e.c)} <small>${e.source}</small></button>`;
    }).join("") || "<i>Aucune créature.</i>";
    const besoin = Math.min(3, P.pool[j].length);
    return `<div class="j_col"><h3>Joueur ${j + 1} : choisis ${besoin} créature${besoin > 1 ? "s" : ""} (${P.sel[j].length}/${besoin})</h3>
      <div class="j_liste">${lignes}</div>
      <textarea class="j_code" id="j_eq${j}" placeholder="Code d'équipe de ton ami (facultatif)" style="min-height:44px"></textarea>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="j_btn gris" data-j="ajouter-equipe" data-joueur="${j}">Ajouter l'équipe du code</button><button class="j_btn gris" data-j="mon-code" data-joueur="${j}">Mon code d'équipe</button></div>
      <div class="j_info${P.info[j].startsWith("!") ? " erreur" : ""}" ${P.info[j] ? "" : 'style="display:none"'}>${j_esc(P.info[j].replace(/^!/, ""))}</div></div>`;
  };
  const pret = [0, 1].every(j => P.sel[j].length === Math.min(3, P.pool[j].length) && P.pool[j].length > 0);
  corps.innerHTML = `<div class="j_cols">${colonne(0)}${colonne(1)}</div>
    <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="j_btn" data-j="lancer" ${pret ? "" : "disabled"}>Commencer le combat</button>
    <span style="font-size:14px">Joueur 1 : touches 1 à 4 · Joueur 2 : touches 7, 8, 9, 0 (ou les boutons). Chacun choisit en cachette.</span></div>`;
}
function j_basculer(j, i) {
  const s = j_prep.sel[j], k = s.indexOf(i);
  if (k >= 0) s.splice(k, 1);
  else if (s.length < 3) s.push(i);
  j_dessiner();
}
function j_ajouterEquipe(j) {
  const t = document.getElementById("j_eq" + j);
  const r = lireCodeEquipe(t ? t.value : "");
  if (r.erreur) j_prep.info[j] = "!" + r.erreur;
  else { for (const c of r) j_prep.pool[j].push({ c, source: "code d'équipe" }); j_prep.info[j] = `${r.length} créature${r.length > 1 ? "s" : ""} ajoutée${r.length > 1 ? "s" : ""}.`; }
  j_dessiner();
}
function j_monCodeEquipe(j) {
  const l = j_prep.sel[j].map(i => j_prep.pool[j][i].c);
  const code = codeEquipe(l);
  j_prep.info[j] = code ? "Code de ton équipe : " + code : "!Choisis d'abord au moins une créature.";
  j_dessiner();
}

// ---------- 8. Combat à deux : règles et déroulement ----------

const J_NOMS_J = ["Joueur 1", "Joueur 2"];
function j_attendre(ms) { return new Promise(r => setTimeout(r, window.J_RAPIDE ? 1 : ms)); }
function j_zero() { return { attaque: 0, defense: 0, vitesse: 0 }; }
function j_mult(n) { return n >= 0 ? (2 + n) / 2 : 2 / (2 - n); }
function j_val(j, stat) { const c = j_K.eq[j][j_K.act[j]]; return j_stats(c)[stat] * j_mult(j_K.niv[j][stat]); }
function j_lancerCombat() {
  const P = j_prep;
  j_demarrer([0, 1].map(j => P.sel[j].map(i => P.pool[j][i].c)));
}
function j_demarrer(equipes) {
  const copie = c => { const n = Object.assign({}, c, { attaques: c.attaques.slice() }); n.pv = j_stats(n).pv; return n; };
  j_K = {
    sources: equipes, eq: equipes.map(l => l.map(copie)), act: [0, 0], niv: [j_zero(), j_zero()],
    choix: [null, null], occupe: false, fini: false, gagnant: null, journal: ["Le combat commence ! Chacun choisit son attaque en cachette."],
  };
  j_K.choix = equipes; // gardé pour la revanche (les équipes choisies)
  j_K.attente = [null, null];
  j_ouvrir("combat");
}
function j_actif(j) { return j_K.eq[j][j_K.act[j]]; }
function j_dire(texte) { j_K.journal.push(texte); j_majMessage(); }
function j_majMessage() {
  const m = document.getElementById("j_msg");
  if (!m) return;
  const l = j_K.journal.slice(-4);
  m.innerHTML = l.map((t, i) => `<div class="${i < l.length - 1 ? "vieux" : ""}">${j_esc(t)}</div>`).join("");
}
function j_portrait(j) {
  const c = j_actif(j), f = j_fiche(c.nom), mx = j_stats(c).pv, pc = Math.round(100 * c.pv / mx);
  const couleur = j_hex(f.element), clair = ["Air", "Glace", "Électrique", "Métal"].includes(f.element);
  return `<div class="j_portrait${c.rare ? " rare" : ""}${c.pv <= 0 ? " ko" : ""}" style="background:linear-gradient(160deg, ${couleur}, ${j_hex("Neutre")}55);${clair ? "color:#222;text-shadow:none" : ""}">
      <div class="lettre">${j_esc(Array.from(c.nom)[0])}</div><div class="nom">${c.rare ? "★ " : ""}${j_esc(j_nomAff(c))}</div><div style="font-size:14px">niv. ${c.niv} · ${(f.elements || [f.element]).join(" + ")}</div></div>
    <div class="j_pvtexte"><b>${j_esc(j_nomAff(c))}</b><span>${c.pv} / ${mx} PV</span></div>
    <div class="j_barre"><div class="${pc < 20 ? "bas" : pc < 50 ? "moyen" : ""}" style="width:${pc}%"></div></div>
    <div class="j_points" title="Créatures de l'équipe">${j_K.eq[j].map(x => `<span class="${x.pv <= 0 ? "k" : ""}"></span>`).join("")}</div>`;
}
function j_boutonsAttaques(j) {
  const c = j_actif(j), touches = j === 0 ? ["1", "2", "3", "4"] : ["7", "8", "9", "0"];
  const dejaChoisi = j_K.attente[j] !== null;
  if (dejaChoisi && !j_K.occupe) return '<div class="j_choisi">✔ Choix fait ! (en attente de l\'autre joueur)</div>';
  return `<div class="j_atts">` + c.attaques.map((a, i) => {
    const at = ATTAQUES[a], info = at.puissance ? `${at.element} · puissance ${at.puissance}` : at.effet;
    return `<button class="j_att" data-j="att" data-joueur="${j}" data-v="${i}" ${j_K.occupe || j_K.fini ? "disabled" : ""}><kbd>${touches[i]}</kbd>${j_esc(a)}<small>${j_esc(info)}</small></button>`;
  }).join("") + "</div>";
}
function j_dessinerCombat(corps) {
  const K = j_K;
  let fin = "";
  if (K.fini) {
    fin = `<div class="j_info ok" style="font-size:20px;text-align:center"><b>Victoire de ${J_NOMS_J[K.gagnant]} !</b><br>
      <button class="j_btn" data-j="revanche">Revanche</button> <button class="j_btn gris" data-j="autres-equipes">Changer d'équipes</button> <button class="j_btn gris" data-j="fermer">Fermer</button></div>`;
  }
  corps.innerHTML = `<div class="j_arene">${[0, 1].map(j => `<div class="j_joueur"><b>${J_NOMS_J[j]}</b><div id="j_p${j}">${j_portrait(j)}</div><div id="j_a${j}">${j_boutonsAttaques(j)}</div></div>`).join("")}</div>
    <div id="j_msg"></div>${fin}`;
  j_majMessage();
}
function j_majPortraits() {
  for (const j of [0, 1]) { const p = document.getElementById("j_p" + j); if (p) p.innerHTML = j_portrait(j); }
}
function j_majBoutons() {
  for (const j of [0, 1]) { const a = document.getElementById("j_a" + j); if (a) a.innerHTML = j_boutonsAttaques(j); }
}
function j_choisirAttaque(j, i) {
  const K = j_K;
  if (!K || K.occupe || K.fini || K.attente[j] !== null) return;
  const c = j_actif(j);
  if (i < 0 || i >= c.attaques.length) return;
  K.attente[j] = c.attaques[i];
  j_majBoutons();
  if (K.attente[0] !== null && K.attente[1] !== null) j_jouerTour();
}
function j_degats(qui, nomAtt) {
  const autre = 1 - qui, a = j_actif(qui), cible = j_actif(autre), at = ATTAQUES[nomAtt];
  const elsC = j_fiche(cible.nom).elements || [j_fiche(cible.nom).element], elsA = j_fiche(a.nom).elements || [j_fiche(a.nom).element];
  const eff = elsC.reduce((m, e) => m * j_eff(at.element, e), 1);
  const stab = elsA.includes(at.element) ? 1.5 : 1;
  const base = ((2 * a.niv / 5 + 2) * at.puissance * j_val(qui, "attaque") / j_val(autre, "defense")) / 50 + 2;
  let mult = stab * eff * (0.85 + Math.random() * 0.15);
  if (typeof bonusAmitie === "function") { try { const b = bonusAmitie(a); if (b && typeof b.degats === "number") mult *= b.degats; } catch (e) { /* rien */ } }
  return { degats: Math.max(1, Math.floor(base * mult)), eff };
}
function j_soutien(qui, nomAtt) {
  const autre = 1 - qui, n = j_K.niv, borne = v => Math.max(-6, Math.min(6, v)), nom = j_nomAff(j_actif(qui)), nomA = j_nomAff(j_actif(autre));
  if (nomAtt === "Concentration") { n[qui].attaque = borne(n[qui].attaque + 1); return `L'Attaque de ${nom} monte.`; }
  if (nomAtt === "Regard perçant") { n[autre].defense = borne(n[autre].defense - 1); return `La Défense de ${nomA} baisse.`; }
  if (nomAtt === "Se blottir") { n[qui].defense = borne(n[qui].defense + 1); return `La Défense de ${nom} monte.`; }
  if (nomAtt === "Échauffement") { n[qui].attaque = borne(n[qui].attaque + 1); n[qui].defense = borne(n[qui].defense + 1); return `L'Attaque et la Défense de ${nom} montent.`; }
  if (nomAtt === "Agilité") { n[qui].vitesse = borne(n[qui].vitesse + 2); return `La Vitesse de ${nom} monte beaucoup.`; }
  if (nomAtt === "Prestance") { n[qui].attaque = borne(n[qui].attaque + 1); n[qui].vitesse = borne(n[qui].vitesse + 1); return `${nom} se redresse de toute sa taille : son Attaque et sa Vitesse montent.`; }
  if (nomAtt === "Sieste") { const c = j_actif(qui); c.pv = Math.min(j_stats(c).pv, c.pv + Math.ceil(j_stats(c).pv / 2)); return `${nom} fait une petite sieste et récupère des PV.`; }
  return `${nom} se prépare.`;
}
// une attaque ; renvoie vrai si la cible est mise K.-O.
async function j_attaquer(qui, nomAtt) {
  const at = ATTAQUES[nomAtt], autre = 1 - qui, cible = j_actif(autre);
  j_dire(`${J_NOMS_J[qui]} : ${j_nomAff(j_actif(qui))} utilise ${nomAtt} !`);
  await j_attendre(800);
  if (!at.puissance) { j_dire(j_soutien(qui, nomAtt)); j_majPortraits(); await j_attendre(900); return false; }
  if (Math.random() * 100 >= at.precision) { j_dire("Raté !"); await j_attendre(800); return false; }
  const { degats, eff } = j_degats(qui, nomAtt);
  cible.pv = Math.max(0, cible.pv - degats);
  j_majPortraits();
  if (eff > 1) j_dire(`C'est très efficace ! (-${degats} PV)`);
  else if (eff < 1) j_dire(`Ce n'est pas très efficace… (-${degats} PV)`);
  else j_dire(`-${degats} PV pour ${j_nomAff(cible)}.`);
  await j_attendre(900);
  return cible.pv <= 0;
}
async function j_jouerTour() {
  const K = j_K;
  K.occupe = true;
  const att = K.attente.slice(); K.attente = [null, null];
  j_majBoutons();
  const prio = a => ATTAQUES[a].effet === "frappe toujours en premier" ? 1 : 0;
  let premier;
  if (prio(att[0]) !== prio(att[1])) premier = prio(att[0]) > prio(att[1]) ? 0 : 1;
  else {
    const v0 = j_val(0, "vitesse"), v1 = j_val(1, "vitesse");
    premier = v0 === v1 ? (Math.random() < 0.5 ? 0 : 1) : (v0 > v1 ? 0 : 1);
  }
  for (const qui of [premier, 1 - premier]) {
    if (j_K !== K) return;
    if (j_actif(qui).pv <= 0) continue;
    const ko = await j_attaquer(qui, att[qui]);
    if (j_K !== K) return;
    if (ko) {
      const perdant = 1 - qui;
      j_dire(`${j_nomAff(j_actif(perdant))} est K.-O. !`);
      await j_attendre(1000);
      const suivant = K.eq[perdant].findIndex(c => c.pv > 0);
      if (suivant < 0) {
        K.fini = true; K.gagnant = qui; K.occupe = false;
        K.journal.push(`${J_NOMS_J[qui]} gagne le combat amical !`);
        j_dessiner();
        return;
      }
      K.act[perdant] = suivant; K.niv[perdant] = j_zero();
      j_dire(`${J_NOMS_J[perdant]} envoie ${j_nomAff(j_actif(perdant))} !`);
      j_majPortraits();
      await j_attendre(900);
      break; // celui qui vient d'être mis K.-O. n'attaque pas ; et la nouvelle créature ne subit pas l'attaque de ce tour
    }
  }
  K.occupe = false;
  j_dire("Nouveau tour : choisissez vos attaques.");
  j_dessiner();
}

// petit coup d'œil pour les tests
function j_resume() {
  return {
    vue: j_vue, ouvert: !!j_fenetre,
    combat: j_K ? { fini: j_K.fini, gagnant: j_K.gagnant, pv: j_K.eq.map(l => l.map(c => c.pv)), occupe: j_K.occupe } : null,
  };
}
