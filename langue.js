// langue.js : le système de langue FR / EN / ES / PT du jeu (Codeur 370 ; portugais du Brésil : Codeur 428, LANGUE.ajouterPt({...}) ou LANGUE.ajouter("pt", {...}) dans langue-pt*.js, repli PT -> EN -> FR, bouton visible seulement si LANGUE.PT_PRET = true ou ?langue=pt ; espagnol : Codeur 414 : LANGUE.ajouterEs({...}) dans langue-es*.js, même syntaxe ; un texte sans traduction espagnole retombe sur l'anglais, puis le français ; LANGUE.manquants() en ES liste aussi les textes qui n'ont que l'anglais). Chargé TOUT EN PREMIER par index.html (après nom-du-jeu.js), puis les dictionnaires langue-en-*.js.
//
// ============================== MODE D'EMPLOI (pour les Codeurs qui traduisent) ==============================
// PRINCIPE : le jeu est écrit en français. En anglais, ce fichier traduit TOUT SEUL les textes du DOM (nœuds de texte + attributs title, placeholder,
//   aria-label, alt) grâce à un dictionnaire « texte français exact -> texte anglais », par un MutationObserver. Rien à changer dans le jeu pour les
//   menus, fenêtres, boutons, bulles... Pour les textes dessinés HORS du DOM (canvas, sprites 3D, noms construits en JS), on appelle tr().
//   En français : aucune traduction, aucun observateur (coût nul) ; tr(fr) renvoie fr.
//
// 1. AJOUTER UN TEXTE : dans TON fichier langue-en-N.js (un fichier par Codeur : on ne se gêne pas) :
//        LANGUE.ajouter({
//          "Retour": "Back",
//          "Gagner la médaille {x} ({n#} / {m#})": "Win the {x} medal ({n#} / {m#})",   // MODÈLE : {nom} = partie variable, {nom#} = nombre
//          "{n#} pièce{s}": ...  (non : écris plutôt « {n#} pièces » et « 1 pièce » : deux entrées)
//          "Tu as {n#} {n?pièce|pièces}": "You have {n#} {n?coin|coins}",                // dans la valeur ANGLAISE : {n?un|plusieurs} = pluriel selon n
//        });
//    - La clé = le texte français EXACTEMENT comme il s'affiche (ponctuation et espaces compris ; les espaces insécables comptent comme des espaces).
//      Les espaces autour du texte dans le DOM sont ignorés. Un texte long avec plusieurs phrases ou « · » peut être mis en une ou plusieurs entrées :
//      si le texte entier n'est pas trouvé, il est coupé en phrases (après . ! ? …) et en morceaux séparés par « · », chacun est cherché à part.
//    - Dans un modèle, la valeur d'une variable est traduite si elle est elle-même une entrée du dictionnaire (ex. {x} = « Feu » -> « Fire »).
//      Les nombres décimaux « 1,5 » deviennent « 1.5 » dans {n#}.
//    - Un texte mêlant HTML et texte (« <b>Gagne</b> la partie ») est coupé par le navigateur en plusieurs nœuds : traduis chaque morceau
//      (« Gagne », « la partie »), ou mieux : construis le texte avec tr() dans le JS.
//    - Pas de traduction pour : <script>, <style>, <textarea>, et tout ce qui est dans un élément portant l'attribut data-no-tr (noms tapés par le joueur).
//    - Les noms de créatures / personnages / lieux inventés restent tels quels (ne pas les mettre dans le dictionnaire) ; « Zoomiko » aussi.
// 2. TEXTES HORS DU DOM (canvas, sprites, noms construits) :  tr("Super !")  ou  tr("Il te reste {n} pièces", { n: 5 })  -> traduit en EN,
//    et en FR renvoie le français avec les variables remplacées. La clé de tr() est le texte français (ou le modèle) comme dans le dictionnaire.
//    Appelle tr() AU MOMENT D'AFFICHER, pas au chargement du fichier (sinon le texte ne suit pas un changement de langue en cours de partie).
// 3. TROUVER CE QUI MANQUE : ouvrir le jeu avec  index.html?langue=en&langue_manquants=1  (ou changer la langue dans Réglages). Jouer / ouvrir les écrans,
//    puis dans la console :  LANGUE.manquants()  -> liste (phrases, mots seuls) des textes français affichés sans traduction. Un rappel est aussi
//    écrit tout seul dans la console toutes les 10 s quand la liste grandit. Le mot seul « Ondrel » (un nom) peut être ignoré : LANGUE.ignorer(["Ondrel"]).
// 4. RÈGLE : tout NOUVEAU texte visible ajouté au jeu doit avoir sa traduction dans le dictionnaire du fichier concerné.
// 5. Forcer une langue pour un essai : ?langue=en ou ?langue=fr dans l'adresse (n'est pas sauvegardé). Le choix du joueur est gardé dans localStorage
//    (« nouveau-jeu-langue ») ; sans choix, la langue du navigateur (fr* -> FR, sinon EN).
//
// API : LANGUE.code ("fr" | "en") ; LANGUE.en() ; LANGUE.choisir("fr"|"en") (immédiat : le DOM est retraduit / restauré, événement "langue" sur window) ;
//   LANGUE.surChangement(f) ; LANGUE.ajouter({...}) ; LANGUE.tr(fr, vars) = window.tr ; LANGUE.manquants() ; LANGUE.ignorer([...]) ; LANGUE.mesure() (essais).
// ============================================================================================================
"use strict";
(function () {
  var CLE = "nouveau-jeu-langue";
  var ATTRS = ["title", "placeholder", "aria-label", "alt"];
  var SAUTER = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  var L = window.LANGUE = { code: "fr", dictionnaires: [], versions: 0 };
  var EN = false;
  // Un « état » par langue traduite (en, es) : dictionnaires ajoutés pas encore indexés (indexation paresseuse : rien à faire en français),
  // texte fr exact -> traduction, modèles (avec {x}) -> gabarit, motifs { pre, re, noms, en, lit }, index par préfixe (4 car.) ; motifs sans préfixe fixe : generiques
  function nouvelEtat() { return { pendant: [], dict: new Map(), gabarits: new Map(), motifs: [], parPrefixe: null, generiques: [] }; }
  var ETATS = { en: nouvelEtat(), es: nouvelEtat(), pt: nouvelEtat() };
  var CODES = { fr: 1, en: 1, es: 1, pt: 1 };   // Codeur 428 : langues acceptées
  function chaineDe(code) { return code === "es" ? [ETATS.es, ETATS.en] : code === "pt" ? [ETATS.pt, ETATS.en] : code === "en" ? [ETATS.en] : []; }   // la langue d'abord, puis l'anglais (repli)
  var CODE = "fr";             // "fr" | "en" | "es" | "pt"
  var CHAINE = [];             // états consultés, dans l'ordre : en espagnol, l'espagnol d'abord puis l'anglais (repli) ; en anglais, l'anglais
  var ES = false, PT = false;
  function pendantTous() { for (var i = 0; i < CHAINE.length; i++) if (CHAINE[i].pendant.length) return true; return false; }
  function indexerTous() { for (var i = 0; i < CHAINE.length; i++) indexer(CHAINE[i]); }
  var cache = new Map();       // texte fr (sans espaces autour) -> résultat (peut être identique : « pas de traduction »)
  function ajoutP(x) { if (suivi) produits.add(x); }   // seulement en mode ?langue_manquants=1 (sinon l'ensemble grossirait pour rien)
  var produits = new Set();    // textes anglais que nous avons écrits (pour ne pas les compter comme « manquants »)
  var manquants = {}, nbManquants = 0, ignores = { "Français": 1, "English": 1, "Español": 1, "Português": 1, "Langue / Language": 1, "Zoomiko": 1 };
  var suivi = false;           // ?langue_manquants=1
  var obs = null, ecouteurs = [];
  var origT = new WeakMap();   // nœud de texte -> { fr, en }
  var origA = new WeakMap();   // élément -> { attribut: { fr, en } }
  var stats = { appels: 0, ms: 0, traductions: 0, enregistrements: 0 };

  // ---------------- langue choisie ----------------
  function langueNavigateur() {
    var n = "";
    try { n = String(navigator.language || (navigator.languages && navigator.languages[0]) || ""); } catch (e) { /* rien */ }
    return /^fr/i.test(n) ? "fr" : /^es/i.test(n) ? "es" : /^pt/i.test(n) ? "pt" : "en";
  }
  function langueInitiale() {
    try { var m = /[?&]langue=(fr|en|es|pt)\b/.exec(location.search); if (m) return m[1]; } catch (e) { /* rien */ }
    try { var s = localStorage.getItem(CLE); if (CODES[s] === 1) return s; } catch (e) { /* rien */ }
    return langueNavigateur();
  }
  try { suivi = /[?&]langue_manquants=1\b/.test(location.search); } catch (e) { /* rien */ }

  // ---------------- dictionnaire ----------------
  function norm(s) { return s.replace(/[  ]/g, " "); }
  function ajouterA(code, o) {
    if (!o || typeof o !== "object") return;
    ETATS[code].pendant.push(o); L.versions++;
    if (EN && CHAINE.indexOf(ETATS[code]) >= 0) { indexerTous(); cache.clear(); if (obs) traduireArbre(document.documentElement); }   // ajout tardif en langue traduite
  }
  L.ajouter = function (a, b) { if (typeof a === "string") { if (ETATS[a]) ajouterA(a, b); } else ajouterA("en", a); };   // ajouter({...}) : FR -> EN ; ajouter("pt", {...}) : générique (Codeur 428)
  L.ajouterEs = function (o) { ajouterA("es", o); };    // dictionnaire FR -> ES (repli : l'anglais)
  L.ajouterPt = function (o) { ajouterA("pt", o); };    // dictionnaire FR -> PT-BR (repli : l'anglais)
  L.PT_PRET = false;                                    // vrai quand la traduction portugaise est complète : le bouton « Português » est alors visible (sinon seulement avec ?langue=pt ou si le portugais est la langue active)
  L.ptVisible = function () { var v = !!L.PT_PRET; try { if (/[?&]langue=pt\b/.test(location.search)) v = true; } catch (e) { /* rien */ } return v || L.code === "pt"; };
  L.codes = function () { return ["fr", "en", "es", "pt"]; };
  function indexer(et) {
    var pendant = et.pendant, dict = et.dict;
    if (!pendant.length) return;
    var lot = pendant.splice(0, pendant.length);
    for (var i = 0; i < lot.length; i++) {
      var o = lot[i];
      for (var k in o) {
        if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
        var v = o[k]; if (typeof v !== "string") continue;
        var nk = norm(k);
        if (nk.indexOf("{") >= 0) { ajouterMotif(et, nk, v); }
        else {
          if (suivi && dict.has(nk) && dict.get(nk) !== v) console.warn("[langue] deux traductions pour : " + nk);
          dict.set(nk, v);
        }
      }
    }
    // tri : les motifs les plus précis (le plus de texte fixe) d'abord ; index par préfixe
    var motifs = et.motifs, parPrefixe = et.parPrefixe = new Map(), generiques = et.generiques = [];
    motifs.sort(function (a, b) { return b.lit - a.lit; });
    for (var j = 0; j < motifs.length; j++) {
      var m = motifs[j];
      if (m.pre.length >= 4) { var p = m.pre.slice(0, 4), l = parPrefixe.get(p); if (!l) parPrefixe.set(p, l = []); l.push(m); }
      else generiques.push(m);
    }
  }
  var RE_VAR = /\{(\w+)([#@]?)\}/g;   // {x} = texte quelconque, {n#} = nombre, {x@} = UN seul mot (Codeur 379 : évite les modèles trop gourmands)
  function ajouterMotif(et, cle, en) {
    var motifs = et.motifs;
    et.gabarits.set(cle, en);
    var noms = [], re = "", dernier = 0, lit = 0, m, pre = null;
    RE_VAR.lastIndex = 0;
    while ((m = RE_VAR.exec(cle))) {
      var fixe = cle.slice(dernier, m.index);
      if (pre === null) pre = fixe;
      lit += fixe.length;
      re += echap(fixe) + (m[2] === "#" ? "(\\d+(?:[.,]\\d+)?)" : m[2] === "@" ? "(\\S+)" : "(.+?)");
      noms.push(m[1]); dernier = m.index + m[0].length;
    }
    var fin = cle.slice(dernier); lit += fin.length; if (pre === null) pre = fin;
    re += echap(fin);
    try { motifs.push({ pre: pre, re: new RegExp("^" + re + "$"), noms: noms, en: en, lit: lit }); } catch (e) { console.warn("[langue] modèle invalide : " + cle); }
  }
  function echap(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // remplace {x} et {n?un|plusieurs} dans un gabarit ; trVars : traduire les valeurs textuelles connues
  function remplir(g, vars, trVars) {
    if (!vars) return g;
    g = g.replace(/\{(\w+)\?([^|}]*)\|([^}]*)\}/g, function (t, k, a, b) { return Number(vars[k]) === 1 ? a : b; });
    return g.replace(/\{(\w+)[#@]?\}/g, function (t, k) {
      if (!Object.prototype.hasOwnProperty.call(vars, k)) return t;
      var v = vars[k];
      if (typeof v === "string") {
        if (trVars) v = valeur(v);
      }
      return String(v);
    });
  }
  function parMotif(et, s) {
    var parPrefixe = et.parPrefixe, generiques = et.generiques;
    if (!parPrefixe) return null;
    var l = parPrefixe.get(s.slice(0, 4)), i, r;
    if (l) for (i = 0; i < l.length; i++) { r = essayer(l[i], s); if (r !== null) return r; }
    for (i = 0; i < generiques.length; i++) { r = essayer(generiques[i], s); if (r !== null) return r; }
    return null;
  }
  function essayer(m, s) {
    var x = m.re.exec(s); if (!x) return null;
    var vars = {};
    for (var i = 0; i < m.noms.length; i++) vars[m.noms[i]] = x[i + 1];
    return remplir(m.en, vars, true);
  }

  // ---------------- cœur : traduire un texte (sans espaces autour) ----------------
  function exact(s) {
    if (pendantTous()) indexerTous();
    var k = norm(s);
    for (var i = 0; i < CHAINE.length; i++) {
      var d = CHAINE[i].dict.get(k);
      if (d === undefined) d = parMotif(CHAINE[i], k);
      if (d !== undefined && d !== null) { if (i > 0) repli = true; return d; }   // trouvé seulement dans le repli (anglais) : marqué pour LANGUE.manquants()
    }
    return null;
  }
  var repli = false;
  var FIN_PH = /[.!?…]/;
  function decouper(s) {   // [{ t: phrase, sep: espaces ou " · " qui suivent }]
    var out = [], deb = 0, n = s.length, i = 0;
    while (i < n) {
      var c = s.charAt(i);
      if (FIN_PH.test(c)) {
        var j = i + 1; while (j < n && FIN_PH.test(s.charAt(j))) j++;
        var q = /^\s*[\u00bb\u201d"')\]]+/.exec(s.slice(j)); if (q) j += q[0].length;   // guillemet ou parenthèse fermante après la ponctuation
        var k = j; while (k < n && /\s/.test(s.charAt(k))) k++;
        if (k >= n) break;
        if (k > j) { out.push({ t: s.slice(deb, j), sep: s.slice(j, k) }); deb = k; i = k; continue; }
        i = j; continue;
      }
      if (c === "·" && (i === 0 || /\s/.test(s.charAt(i - 1))) && /\s/.test(s.charAt(i + 1) || "")) {
        var a = i; while (a > deb && /\s/.test(s.charAt(a - 1))) a--;
        var b = i + 1; while (b < n && /\s/.test(s.charAt(b))) b++;
        out.push({ t: s.slice(deb, a), sep: s.slice(a, b) }); deb = b; i = b; continue;
      }
      i++;
    }
    out.push({ t: s.slice(deb), sep: "" });
    return out;
  }
  function chercher(s, silence) {
    repli = false;
    var r = exact(s);
    if (r !== null && r !== undefined) { ajoutP(r); if (repli && !silence) noter(s); return r; }
    var seg = decouper(s);
    if (seg.length > 1) {
      var sortie = "", un = false;
      for (var i = 0; i < seg.length; i++) {
        var t = seg[i].t; repli = false; var e = t ? exact(t) : null;
        if (e !== null && e !== undefined) { un = true; ajoutP(e); if (repli && !silence) noter(t); sortie += e; }
        else { sortie += t; if (t && !silence) noter(t); }
        sortie += seg[i].sep;
      }
      if (un) return sortie;
      return s;
    }
    if (!silence) noter(s);
    return s;
  }
  function valeur(v) {   // valeur d'une variable d'un modèle : traduite si on sait (dictionnaire, modèles, morceaux), sinon telle quelle
    if (/^\d+,\d+$/.test(v)) return v.replace(",", ".");
    if (/^\d{1,3}(?: \d{3})+$/.test(v)) return v.replace(/ /g, ",");
    if (v.length > 200 || !/[A-Za-z\u00c0-\u017f]/.test(v)) return v;
    return chercher(v, true);
  }
  function noter(s) {
    if (!suivi || produits.has(s) || ignores[s] || !/[A-Za-zÀ-ſ]{2}/.test(s)) return;   // les touches seules (E, P...) sont ignorées
    if (!manquants[s]) { manquants[s] = 1; nbManquants++; }
  }
  // texte avec espaces éventuels autour
  function trad(v) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v);
    var c = m[2]; if (!c) return v;
    var r = cache.get(c);
    if (r === undefined) { if (cache.size > 8000) cache.clear(); r = chercher(c); cache.set(c, r); }
    if (r === c && !/^[!?:;]/.test(c)) return v;
    var lead = /^[!?:;]/.test(r) ? "" : m[1];   // pas d'espace avant « ! ? : ; » en anglais
    return lead + r + m[3];
  }

  // ---------------- tr() ----------------
  function tr(fr, vars) {
    if (!EN) return vars ? remplir(String(fr), vars, false) : fr;
    fr = String(fr);
    if (pendantTous()) indexerTous();
    var nf = norm(fr), g;
    for (var i = 0; i < CHAINE.length && g === undefined; i++) g = CHAINE[i].gabarits.get(nf);
    if (g !== undefined) { var r = remplir(g, vars, true); ajoutP(r); return r; }
    var base = vars ? remplir(fr, vars, false) : fr;
    var d = trad(base);
    return d;
  }
  L.tr = tr; window.tr = tr;

  // ---------------- DOM ----------------
  function exclu(el) {
    for (var p = el; p && p.nodeType === 1; p = p.parentNode) {
      if (SAUTER[p.tagName] || (p.hasAttribute && p.hasAttribute("data-no-tr"))) return true;
    }
    return false;
  }
  function noeudTexte(n) {
    var v = n.nodeValue; if (!v) return;
    var o = origT.get(n); if (o && o.en === v) return;
    stats.appels++;
    var t = trad(v);
    if (t !== v) {
      if (n.parentNode && exclu(n.parentNode)) return;
      origT.set(n, { fr: v, en: t }); n.nodeValue = t; stats.traductions++;
    }
  }
  function attribut(el, a) {
    var v = el.getAttribute(a); if (!v) return;
    var o = origA.get(el); if (o && o[a] && o[a].en === v) return;
    var t = trad(v);
    if (t !== v) {
      if (exclu(el)) return;
      if (!o) { o = {}; origA.set(el, o); }
      o[a] = { fr: v, en: t }; el.setAttribute(a, t); stats.traductions++;
    }
  }
  function elementAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) if (el.hasAttribute(ATTRS[i])) attribut(el, ATTRS[i]);
  }
  function traduireArbre(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { noeudTexte(racine); return; }
    if (racine.nodeType !== 1) return;
    if (SAUTER[racine.tagName]) return;
    elementAttrs(racine);
    var tw = document.createTreeWalker(racine, 5 /* texte + élément */, null), n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { var p = n.parentNode; if (p && SAUTER[p.tagName]) continue; noeudTexte(n); }
      else if (!SAUTER[n.tagName]) elementAttrs(n);
    }
  }
  function restaurerArbre(racine) {
    var tw = document.createTreeWalker(racine, 5, null), n;
    function un(x) {
      if (x.nodeType === 3) { var o = origT.get(x); if (o && x.nodeValue === o.en) x.nodeValue = o.fr; origT.delete(x); }
      else { var oa = origA.get(x); if (oa) { for (var a in oa) if (x.getAttribute(a) === oa[a].en) x.setAttribute(a, oa[a].fr); origA.delete(x); } }
    }
    un(racine);
    while ((n = tw.nextNode())) un(n);
  }
  function surMutations(recs) {
    var t0 = performance.now();
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) traduireArbre(r.addedNodes[j]); }
      else if (r.type === "characterData") noeudTexte(r.target);
      else if (r.type === "attributes") attribut(r.target, r.attributeName);
    }
    obs.takeRecords();   // nos propres écritures : ignorées (pas de boucle)
    stats.ms += performance.now() - t0; stats.enregistrements += recs.length;
  }
  var titreFr = null;
  function demarrerEn() {
    indexerTous();
    if (!obs && window.MutationObserver) obs = new MutationObserver(surMutations);
    var racine = document.documentElement;
    traduireArbre(racine);
    try { if (titreFr === null) titreFr = document.title; document.title = trad(titreFr); } catch (e) { /* rien */ }
    if (obs) obs.observe(racine, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function arreterEn() {
    if (obs) { obs.disconnect(); }
    restaurerArbre(document.documentElement);
    try { if (titreFr !== null) document.title = titreFr; } catch (e) { /* rien */ }
  }

  // ---------------- changement de langue ----------------
  function appliquer(code, sauver) {
    var avant = EN, avantCode = CODE;
    cache.clear();   // Codeur 427 : TOUT changement de langue (es -> fr -> en compris) vide le cache, sinon tr() ressert l'ancienne traduction
    L.code = CODE = code; EN = code !== "fr"; ES = code === "es"; PT = code === "pt";
    CHAINE = chaineDe(code);
    try { document.documentElement.lang = code; } catch (e) { /* rien */ }
    if (sauver) { try { localStorage.setItem(CLE, code); } catch (e) { /* rien */ } }
    if (EN && !avant) { if (document.body || document.readyState !== "loading") demarrerEn(); }
    else if (!EN && avant) arreterEn();
    else if (EN) {
      cache.clear();
      if (avantCode !== code) { arreterEn(); demarrerEn(); }   // en <-> es <-> pt : tout est retraduit depuis le français
    }
  }
  L.choisir = function (code) {
    if (CODES[code] !== 1) return;
    if (code === L.code) return;
    appliquer(code, true);
    for (var i = 0; i < ecouteurs.length; i++) { try { ecouteurs[i](code); } catch (e) { console.warn("[langue] écouteur", e && e.message); } }
    try { window.dispatchEvent(new CustomEvent("langue", { detail: code })); } catch (e) { /* rien */ }
  };
  L.en = function () { return EN; };   // vrai pour toute langue traduite (en, es ou pt) : les textes écrits en dur « en anglais » dans le code servent aussi de repli en espagnol
  L.es = function () { return ES; };
  L.pt = function () { return PT; };
  L.surChangement = function (f) { if (typeof f === "function") ecouteurs.push(f); };
  L.ignorer = function (l) { (l || []).forEach(function (s) { ignores[s] = 1; delete manquants[s]; }); };
  L.manquants = function () {
    var phrases = [], mots = [];
    for (var s in manquants) { if (/\s/.test(s) || /[^A-Za-z]/.test(s)) phrases.push(s); else mots.push(s); }
    var r = { phrases: phrases.sort(), mots: mots.sort() };
    try { console.log("[langue] sans traduction : " + phrases.length + " textes, " + mots.length + " mots seuls (noms ?)\n" + JSON.stringify(r, null, 1)); } catch (e) { /* rien */ }
    return r;
  };
  L.mesure = function () { return { appels: stats.appels, ms: Math.round(stats.ms * 100) / 100, traductions: stats.traductions, enregistrements: stats.enregistrements, cache: cache.size, entrees: ETATS.en.dict.size + ETATS.es.dict.size + ETATS.pt.dict.size, modeles: ETATS.en.motifs.length + ETATS.es.motifs.length + ETATS.pt.motifs.length, manquants: nbManquants }; };
  L.dictSize = function () { indexer(ETATS.en); indexer(ETATS.es); indexer(ETATS.pt); return { exact: ETATS.en.dict.size, modeles: ETATS.en.motifs.length, es: ETATS.es.dict.size, modelesEs: ETATS.es.motifs.length, pt: ETATS.pt.dict.size, modelesPt: ETATS.pt.motifs.length }; };

  // ---------------- démarrage ----------------
  var init = langueInitiale();
  L.code = CODE = init; EN = init !== "fr"; ES = init === "es"; PT = init === "pt";
  CHAINE = chaineDe(init);   // tr() marche tout de suite ; l'observateur du DOM démarre à DOMContentLoaded (les scripts du jeu sont en fin de page)
  try { document.documentElement.lang = init; } catch (e) { /* rien */ }
  if (EN) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrerEn); else demarrerEn();
  }
  if (suivi) {
    var dernier = 0;
    setInterval(function () { if (EN && nbManquants !== dernier) { dernier = nbManquants; L.manquants(); } }, 10000);
  }
})();
