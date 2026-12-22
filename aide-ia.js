// aide-ia.js : « ? Pose une question » (Codeur 444). Une petite aide qui répond aux questions sur Zoomiko SANS jamais inventer :
// elle répond avec des fiches tirées du code du jeu (aide-ia-donnees.js, chargé à la première ouverture), sinon « Je ne sais pas ça ».
// C'est le PORTAGE en JavaScript de ia locale/zoomiko/repondre.py + ressemblance.py (mêmes étapes : écriture d'enfant, synonymes, routes,
// créatures, éléments, sujets, ressemblance avec des questions-exemples, garde-fous). Les listes de mots viennent du fichier de données (k).
// À côté : (1) les questions « à découvrir » (solutions, trésors, créatures cachées...) : « Je ne peux pas répondre, il faut que tu trouves seul ! »,
// (2) les questions de LIEU : un bouton « Positionner » pose un repère (colonne lumineuse dans le monde, carte, mini-carte).
// Une question = une réponse : la question suivante repart de zéro (aucun historique).
// INTERFACE : aideIaOuvrir() / aideIaFermer() ; AIDE_IA.repondre(q) -> { reponse, genre, fiches, trouveSeul, lieu } ; AIDE_IA.repondrePur(q) (le porté tel quel, pour les tests).
"use strict";
(function () {

// =====================================================================================================================
// 1. LE RÉPONDEUR (port de repondre.py)
// =====================================================================================================================
var K = null;             // les tables (aide-ia-donnees.js, clé k)
var T = {};               // les mêmes, sous forme d'ensembles / de tables prêts à servir
var repondeur = null;

function norm(t) {
  t = String(t).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae");
  if (/[^\x00-\x7f]/.test(t)) t = t.normalize("NFD").replace(/\p{Mn}/gu, "");
  return t.replace(/[^a-z0-9]+/g, " ").trim();
}
function estChiffres(w) { return /^[0-9]+$/.test(w); }
function mots(s) { return s ? s.split(/\s+/).filter(Boolean) : []; }
function ensemble(l) { return new Set(l); }
function table(o) { var m = new Map(); for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) m.set(k, o[k]); return m; }
function codePoints(s) { return Array.from(s); }
function rx(p) { return new RegExp(p); }

var cacheDedouble = new Map();
function dedouble(w) {
  if (estChiffres(w)) return w;
  var c = cacheDedouble.get(w);
  if (c === undefined) { c = w.replace(/(.)\1+/gu, "$1"); cacheDedouble.set(w, c); }
  return c;
}
var cacheSouche = new Map();
function souche(w) {
  var c = cacheSouche.get(w);
  if (c !== undefined) return c;
  var x = dedouble(w);
  if (T.SOUCHES_FORCEES.has(x)) x = T.SOUCHES_FORCEES.get(x);
  else {
    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < K.SUFFIXES.length; j++) {
        var suf = K.SUFFIXES[j];
        if (x.endsWith(suf) && x.length - suf.length >= 4) { x = x.slice(0, x.length - suf.length); break; }
      }
    }
  }
  cacheSouche.set(w, x);
  return x;
}

// ---- difflib.get_close_matches (SequenceMatcher.ratio) : même calcul que Python
function plusLongue(a, b, b2j, alo, ahi, blo, bhi) {
  var besti = alo, bestj = blo, bestsize = 0, j2len = new Map();
  for (var i = alo; i < ahi; i++) {
    var newj2len = new Map(), l = b2j.get(a[i]);
    if (l) {
      for (var n = 0; n < l.length; n++) {
        var j = l[n];
        if (j < blo) continue;
        if (j >= bhi) break;
        var k = (j2len.get(j - 1) || 0) + 1;
        newj2len.set(j, k);
        if (k > bestsize) { besti = i - k + 1; bestj = j - k + 1; bestsize = k; }
      }
    }
    j2len = newj2len;
  }
  return [besti, bestj, bestsize];
}
function ressemblanceChaines(a, b) {   // 2 * M / T, avec M = lettres en commun (blocs les plus longs, comme difflib)
  var b2j = new Map();
  for (var j = 0; j < b.length; j++) { var l = b2j.get(b[j]); if (!l) { l = []; b2j.set(b[j], l); } l.push(j); }
  var total = 0, file = [[0, a.length, 0, b.length]];
  while (file.length) {
    var q = file.pop(), alo = q[0], ahi = q[1], blo = q[2], bhi = q[3];
    var r = plusLongue(a, b, b2j, alo, ahi, blo, bhi), i = r[0], jj = r[1], k = r[2];
    if (k) {
      total += k;
      if (alo < i && blo < jj) file.push([alo, i, blo, jj]);
      if (i + k < ahi && jj + k < bhi) file.push([i + k, ahi, jj + k, bhi]);
    }
  }
  var tt = a.length + b.length;
  return tt ? 2.0 * total / tt : 1.0;
}
function procheRapide(a, fb, tot, cutoff) {   // quick_ratio : borne haute (même résultat qu'en Python, juste plus vite)
  var m = 0, avail = new Map();
  for (var k = 0; k < a.length; k++) {
    var c = a[k], n = avail.has(c) ? avail.get(c) : (fb.get(c) || 0);
    avail.set(c, n - 1);
    if (n > 0) m++;
  }
  return 2.0 * m / tot >= cutoff;
}
function procheMots(mot, possibilites, n, cutoff) {
  var res = [];
  var fb = new Map();
  for (var i = 0; i < mot.length; i++) fb.set(mot[i], (fb.get(mot[i]) || 0) + 1);
  possibilites.forEach(function (x) {
    var la = x.length, lb = mot.length;
    if (2.0 * Math.min(la, lb) / (la + lb) < cutoff) return;
    if (!procheRapide(x, fb, la + lb, cutoff)) return;
    var s = ressemblanceChaines(x, mot);
    if (s >= cutoff) res.push([s, x]);
  });
  res.sort(function (p, q) { return p[0] !== q[0] ? q[0] - p[0] : (p[1] < q[1] ? 1 : (p[1] > q[1] ? -1 : 0)); });
  return res.slice(0, n).map(function (p) { return p[1]; });
}

// ---- écriture d'enfant : petites fonctions de prononciation
function proche1(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) { var t = a; a = b; b = t; }
  var i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.length < b.length ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i + 1);
}
function kform(w) { return w.replace(/qu|c(?=[aouylrt])|ck/g, "k"); }
function phon(w) {
  w = w.replace(/ph/g, "f");
  w = w.replace(/qu|ck|k|c(?=[aouylrt]|$)|q/g, "k");
  w = w.replace(/c/g, "s").replace(/z/g, "s");
  w = w.replace(/g(?=[ei])|ge(?=[aou])/g, "j");
  w = w.replace(/eau|au/g, "o");
  w = w.replace(/ai|ei/g, "e");
  w = w.replace(/h/g, "");
  w = w.replace(/(.)\1+/g, "$1");
  if (w.length > 3) {
    w = w[0] + w.slice(1).replace(/e/g, "");
    w = w.replace(/[sxtdp]+$/, "");
  }
  return w;
}

// ---- tables
function preparerTables() {
  T.STOP = ensemble(K.STOP); T.COMMUN = ensemble(K.COMMUN); T.MOTS_PERMIS = ensemble(K.MOTS_PERMIS);
  T.CUES = ensemble(K.CUES); T.LIBRES = ensemble(K.LIBRES);
  T.SOUCHES_FORCEES = table(K.SOUCHES_FORCEES);
  T.ENFANT_ACCENTS = table(K.ENFANT_ACCENTS); T.ENFANT_MOTS = table(K.ENFANT_MOTS);
  T.SYNONYMES = table(K.SYNONYMES); T.INTENTION = ensemble(K.INTENTION);
  T.LIBRES_S = new Set(K.LIBRES.map(souche));
  T.COMMUN_S = new Set(K.COMMUN.map(souche));
  T.STOP_S = new Set(K.STOP.map(souche));
  T.GENERIQUES = ensemble(K.GENERIQUES); T.FAIBLES = ensemble(K.FAIBLES); T.GENERIQUES_PHRASE = ensemble(K.GENERIQUES_PHRASE);
  T.COMPARE = ensemble(K.COMPARE); T.MOI_SUJETS_JEU = ensemble(K.MOI_SUJETS_JEU);
  T.QUESTION = ensemble(K.QUESTION); T.OK_RESSENTI = ensemble(K.OK_RESSENTI); T.OK_ENNUI = ensemble(K.OK_ENNUI); T.OK_CONTENT = ensemble(K.OK_CONTENT);
  T.ADJ_JEU = ensemble(K.ADJ_JEU); T.APRES_TOUCHE = ensemble(K.APRES_TOUCHE);
  T.TOUCHES_LETTRES = table(K.TOUCHES_LETTRES); T.TOUCHES_NOMS = table(K.TOUCHES_NOMS);
  T.ENFANT_ACC_RE = null;
  T.SYN = K.SYN_TEXTE.map(function (l) {
    return { re: new RegExp(l[0], "g"), repl: l[1].replace(/\\(\d)/g, function (m, d) { return "$" + d; }), cond: l[2] ? new RegExp(l[2]) : null, avant: l[3] || null };
  });
  T.ETAPES = K.ETAPES.map(function (l) { return [rx(l[0]), l[1]]; });
  T.ETAPE_FAIT = rx(K.ETAPE_FAIT); T.ETAPE_QUESTION_AUTRE = rx(K.ETAPE_QUESTION_AUTRE); T.ETAPE_PROCHAINE = rx(K.ETAPE_PROCHAINE);
  T.MOI_MOTIF = rx(K.MOI_MOTIF); T.MOI_LANGUE = rx(K.MOI_LANGUE);
  T.NEG_RESSENTI = rx(K.NEG_RESSENTI); T.ENNUI = rx(K.ENNUI); T.CONTENT = rx(K.CONTENT);
  T.A_ADJ = rx(K.A_ADJ); T.A_SUJET = rx(K.A_SUJET);
  T.LIEUX = rx(K.LIEUX); T.RAISON = rx(K.RAISON);
  T.ROUTES = K.ROUTES.map(function (l) { return [rx(l[0]), l[1]]; });
  T.FACETTES_RACINES = [];
  T.FACETTES_NOMS = Object.keys(K.FACETTES);
}

// =====================================================================================================================
function Repondeur(D) {
  var dict = D.d.split("\n");
  function dec(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); out += (c >= 0xE000 && c <= 0xF8FF) ? dict[c - 0xE000] : s[i]; }
    return out;
  }
  var FA = ["element", "evolution", "lieu", "mange", "anecdote", "attaques", "stats", "apparence", "rang", "gardien"];
  this.fiches = [];
  var self = this;
  D.c.forEach(function (l) {
    var t = dec(l[0]), fa = {};
    for (var i = 0; i < FA.length; i++) { var v = dec(l[6 + i]); if (v) fa[FA[i]] = v.split("~").join(t); }
    var texte;
    var ordre = dec(l[5]);
    if (ordre) texte = ordre.split("").map(function (c) { return fa[FA[+c]]; }).join(" ");
    else texte = dec(l[16]).split("~").join(t);
    var ex = l[17] || {};
    var f = { id: "creature-" + t.toLowerCase(), type: "creature", titre: t, noms: [t], monde: l[2], statut: l[1] === 0 ? "ouvert" : "bientot", facettes: fa,
              famille: [l[4] ? dec(l[4]) : t], texte: texte, mots: ["creature", "monstre", "animal"].concat(mots(dec(l[3]))), generale: !!ex.ge };
    if (ex.g) f.gardien = true;
    if (ex.p) f.prio = ex.p;
    self.fiches.push(f);
  });
  D.t.forEach(function (o) {
    var f = { id: dec(o.i), type: dec(o.y), titre: dec(o.t), texte: dec(o.x), mots: o.m ? dec(o.m).split("|") : [], noms: o.n ? o.n.map(dec) : [dec(o.t)],
              statut: o.s ? dec(o.s) : "ouvert", generale: !!o.ge, facettes: {} };
    if (o.fa) for (var k in o.fa) f.facettes[k] = dec(o.fa[k]);
    if (o.fo) f.fort_contre = o.fo.map(dec);
    if (o.fb) f.faible_contre = o.fb.map(dec);
    if (o.p) f.prio = o.p;
    if (o.g) f.gardien = o.g;
    if (o.mo) f.monde = o.mo;
    self.fiches.push(f);
  });
  this.exemplesBruts = {};
  for (var k in D.e) this.exemplesBruts[k] = dec(D.e[k]).split("\n");
  this.creatures = this.fiches.filter(function (f) { return f.type === "creature"; });
  this.topics = this.fiches.filter(function (f) { return f.type !== "creature"; });
  this.noms = new Map();
  this.creatures.forEach(function (f) { self.noms.set(dedouble(norm(f.titre).replace(/ /g, "")), f); });
  this.noms_liste = Array.from(this.noms.keys());
  this.par_id = new Map();
  this.fiches.forEach(function (f) { self.par_id.set(f.id, f); });
  this._indexTopics();
  this._vocab();
  this._lexique();
  this._exemples();
}
var RP = Repondeur.prototype;
function texteFiche(f) { return [f.titre, f.texte, (f.mots || []).join(" "), Object.keys(f.facettes || {}).map(function (k) { return f.facettes[k]; }).join(" ")].join(" "); }
function valeurs(o) { return Object.keys(o || {}).map(function (k) { return o[k]; }); }

RP._termes = function (f) {
  var t = new Set();
  (f.mots || []).concat([f.titre]).forEach(function (m) {
    mots(norm(m)).forEach(function (w) {
      if ((!T.STOP.has(w) || estChiffres(w)) && (w.length > 1 || estChiffres(w))) t.add(souche(w));
    });
  });
  var txt = norm(f.titre + " " + (f.mots || []).join(" ")), re = /monde (\d)/g, m;
  while ((m = re.exec(txt))) t.add("monde" + m[1]);
  return t;
};
RP._phrases = function (f) {
  var res = [];
  (f.mots || []).forEach(function (m) { var w = mots(norm(m)); if (w.length >= 2) res.push(w); });
  return res;
};
RP._cherche = function (ph, ms) {
  for (var i = 0; i < ms.length; i++) {
    if (ms[i] !== ph[0]) continue;
    var j = 1, k = i + 1, trous = 0;
    while (j < ph.length && k < ms.length) {
      if (ms[k] === ph[j]) { j++; k++; trous = 0; }
      else if (T.STOP_S.has(ms[k]) && trous < 2) { k++; trous++; }
      else break;
    }
    if (j === ph.length) return [i, k];
  }
  return null;
};
RP._indexTopics = function () {
  var self = this;
  this.terms = new Map(); this.phrases = new Map();
  this.topics.forEach(function (f) { self.terms.set(f.id, self._termes(f)); self.phrases.set(f.id, self._phrases(f)); });
  var df = new Map();
  this.terms.forEach(function (ts) { ts.forEach(function (t) { df.set(t, (df.get(t) || 0) + 1); }); });
  var n = this.topics.length;
  this.idf = new Map();
  df.forEach(function (c, t) { self.idf.set(t, Math.log(1 + n / c)); });
  this.termes_connus = Array.from(this.idf.keys());
  this.contenu = new Map();
  this.topics.forEach(function (f) { self.contenu.set(f.id, new Set(mots(norm(texteFiche(f))).map(souche))); });
};
RP._vocab = function () {
  var self = this;
  function motsDe(fiches) {
    var v = new Set();
    fiches.forEach(function (f) { new Set(mots(norm(texteFiche(f)))).forEach(function (w) { v.add(souche(w)); }); });
    return v;
  }
  this.vocab_sujets = motsDe(this.topics);
  var extra = motsDe(this.creatures);
  this.vocab_tout = new Set(this.vocab_sujets);
  extra.forEach(function (w) { self.vocab_tout.add(w); });
  var CUES = T.CUES;
  this.topics.forEach(function (f) {
    if (f.mots && f.mots.length) mots(norm(f.mots[0])).forEach(function (w) { if (!T.STOP.has(w) && !T.COMMUN_S.has(souche(w))) CUES.add(souche(w)); });
    mots(norm(f.titre)).forEach(function (w) { if (!T.STOP.has(w) && w.length > 3 && !T.COMMUN_S.has(souche(w))) CUES.add(souche(w)); });
    (f.noms || []).forEach(function (n_) { mots(norm(n_)).forEach(function (w) { if (!T.STOP.has(w) && w.length > 2) CUES.add(souche(w)); }); });
  });
  this.topics.forEach(function (f) {
    if (f.type === "main") (f.mots || []).forEach(function (m) { var n = norm(m); if (n.indexOf(" ") < 0 && n.length >= 5 && !T.COMMUN_S.has(souche(n))) CUES.add(souche(n)); });
  });
};
RP._connu = function (w, large) {
  if (T.STOP.has(w) || T.COMMUN.has(w) || T.MOTS_PERMIS.has(w) || estChiffres(w)) return true;
  var s = souche(w), voc = large ? this.vocab_tout : this.vocab_sujets;
  if (voc.has(s) || T.COMMUN_S.has(s)) return true;
  if (s.length >= 6) {
    var l = procheMots(s, voc, 1, 0.88);
    for (var i = 0; i < l.length; i++) if (l[i][0] === s[0]) return true;
  }
  return false;
};
RP._corriger_nom = function (w) {
  var d = dedouble(w);
  if (d.length < 4) return null;
  if (this.noms.has(d)) return this.noms.get(d);
  if (T.STOP.has(d) || T.COMMUN.has(d) || this.vocab_sujets.has(souche(d))) return null;
  var l = procheMots(d, this.noms_liste, 2, 0.86);
  for (var i = 0; i < l.length; i++) if (l[i][0] === d[0] && Math.abs(l[i].length - d.length) <= 2) return this.noms.get(l[i]);
  return null;
};
RP._creatures_citees = function (ms) {
  var trouvees = [], i = 0;
  while (i < ms.length) {
    var f = null;
    if (i + 1 < ms.length) {
      f = this.noms.get(dedouble(ms[i] + ms[i + 1])) || null;
      if (f) i++;
    }
    if (!f) f = this._corriger_nom(ms[i]);
    if (f && trouvees.indexOf(f) < 0) trouvees.push(f);
    i++;
  }
  return trouvees;
};

// ---- créatures
RP._facettes_demandees = function (ms, brut, nb_noms, exclus) {
  var score = {};
  Object.keys(K.FACETTES).forEach(function (fa) {
    var s = 0, racines = K.FACETTES[fa];
    ms.forEach(function (w) {
      if (T.STOP.has(w) || exclus.has(w)) return;
      if (racines.some(function (r) { return w.startsWith(r); })) s++;
    });
    score[fa] = s;
  });
  if (nb_noms <= 1 && /\bou (est|se|sont|on|vit|vivent|habite|puis|peut|trouve|trouver|le|la|les|il|elle|ils|je)\b/.test(brut)) score.lieu += 1;
  if (ms.indexOf("combien") >= 0 && score.attaques && !/\bquelles?\b/.test(brut)) score.stats += 2;
  return score;
};
RP._repondre_creature = function (f, ms, brut, nb_noms, exclus) {
  var sc = this._facettes_demandees(ms, brut, nb_noms, exclus), fa = f.facettes || {};
  if (f.gardien && ms.some(function (w) { return !exclus.has(w) && w.startsWith("niveau"); })) return fa.lieu !== undefined ? fa.lieu : f.texte;
  var ordre = K.FACETTES_ORDRE.slice().sort(function (a, b) { return -(sc[a] || 0) + (sc[b] || 0); });
  var choisies = ordre.filter(function (x) { return (sc[x] || 0) > 0; }).slice(0, 2);
  if (!choisies.length) return f.texte;
  var phrases = choisies.filter(function (x) { return x in fa; }).map(function (x) { return fa[x]; });
  return phrases.length ? phrases.join(" ") : null;
};

// ---- éléments
function liste(l) { return l.length <= 2 ? l.join(" et ") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
RP._elementsParNom = function () {
  var m = new Map();
  this.topics.forEach(function (f) { if (f.type === "element" && f.id !== "elements") m.set(norm(f.titre.split("L'élément ").join("")), f); });
  return m;
};
RP._repondre_elements = function (ms) {
  var par_nom = this._elementsParNom(), pos = [];
  ms.forEach(function (w, i) { if (par_nom.has(w)) pos.push([i, par_nom.get(w)]); });
  var els = [];
  pos.forEach(function (p) { if (els.indexOf(p[1]) < 0) els.push(p[1]); });
  if (!els.length) return null;
  var nom = function (f) { return f.titre.split("L'élément ").join(""); };
  var art = function (n) { return "AEIOUÉ".indexOf(n[0]) >= 0 ? "l'" + n : "le " + n; };
  var idx = function (pref) { var r = []; ms.forEach(function (w, i) { if (pref.some(function (p) { return w.startsWith(p); })) r.push(i); }); return r; };
  var ffort = idx(["fort", "bat", "efficac", "gagn", "super", "doubl"]);
  var ffaible = idx(["faib", "perd", "crain", "resist"]);
  var pourquoi = ms.some(function (w) { return w.startsWith("pourq") || w.startsWith("raison"); });
  if (els.length === 2) {
    var a = els[0], b = els[1], na = nom(a), nb = nom(b);
    if (pourquoi) {
      var couples = [[a, b, na, nb], [b, a, nb, na]];
      for (var c = 0; c < 2; c++) { var x = couples[c][0], ny = couples[c][3]; if (x.fort_contre.indexOf(ny) >= 0) return x.facettes.pourquoi; }
    }
    if (ffort.length || ffaible.length || ms.indexOf("contre") >= 0 || ms.some(function (w) { return w === "gagne" || w === "bat" || w === "mieux" || w === "vs"; })) {
      if (a.fort_contre.indexOf(nb) >= 0) return na + " est fort contre " + nb + " : les dégâts sont doublés (×2).";
      if (a.faible_contre.indexOf(nb) >= 0) return na + " est faible contre " + nb + " : les dégâts sont divisés par deux (×0,5). Et " + nb + " est fort contre " + na + ".";
      return na + " et " + nb + " ne sont ni forts ni faibles l'un contre l'autre : les dégâts sont normaux.";
    }
    return null;
  }
  var e = els[0], n = nom(e), i = pos[0][0];
  if (ffort.length && ffort[0] < i) return "Contre " + art(n) + ", ce sont " + liste(e.faible_contre) + " qui sont forts (dégâts ×2).";
  if (ffaible.length && ffaible[0] < i) return "Ce sont " + liste(e.fort_contre) + " qui sont faibles contre " + art(n) + " : " + n + " leur fait des dégâts ×2.";
  if (pourquoi) return e.facettes.pourquoi;
  if (ffaible.length && !ffort.length) return e.facettes.faible;
  if (ffort.length && !ffaible.length) return e.facettes.fort;
  if (ms.some(function (w) { return ["trouv", "habit", "vit", "viv", "zone", "endro"].some(function (p) { return w.startsWith(p); }); }) && "lieu" in e.facettes) return e.facettes.lieu;
  return e.texte;
};

// ---- sujets
RP._jetons = function (ms) {
  var sortie = [], self = this;
  ms.forEach(function (w) {
    if (T.STOP.has(w) && !estChiffres(w)) return;
    var s = souche(w);
    if (self.idf.has(s)) { sortie.push(s); return; }
    if (s.length >= 6) {
      var ok = procheMots(s, self.termes_connus, 1, 0.88);
      if (ok.length && ok[0][0] === s[0]) { sortie.push(ok[0]); return; }
    }
    sortie.push(s);
  });
  for (var i = 0; i < ms.length - 1; i++) if (ms[i] === "monde" && estChiffres(ms[i + 1])) sortie.push("monde" + ms[i + 1]);
  return sortie;
};
function echapper(n) { return new RegExp("\\b" + n + "\\b"); }
RP._classer = function (ms) {
  var qt = this._jetons(ms), self = this;
  if (!qt.length) return null;
  var chiffres = ms.filter(estChiffres), msS = ms.map(souche), res = [];
  var uniques = Array.from(new Set(qt));
  this.topics.forEach(function (f) {
    var ts = self.terms.get(f.id);
    var touches = uniques.filter(function (t) { return ts.has(t) && !estChiffres(t); });
    if (!touches.length) return;
    var s = 0;
    touches.forEach(function (t) { s += (self.idf.has(t) ? self.idf.get(t) : 1.0) * ((T.GENERIQUES.has(t) || T.COMMUN_S.has(t)) ? 0.4 : 1.0); });
    var mots_f = (f.mots && f.mots.length) ? f.mots : [""];
    var n0 = mots(norm(mots_f[0]));
    var principal = n0.length ? souche(n0[0]) : "";
    var principal_touche = touches.indexOf(principal) >= 0;
    if (principal_touche && !T.GENERIQUES.has(principal)) s += 0.5;
    var titre = new Set(mots(norm(f.titre)).map(souche));
    s += 0.5 * touches.filter(function (t) { return titre.has(t) && !T.GENERIQUES.has(t); }).length;
    var titreSansStop = Array.from(titre).filter(function (t) { return !T.STOP_S.has(t); });
    var touchesSet = new Set(touches);
    if (titreSansStop.length >= 2 && titreSansStop.every(function (t) { return touchesSet.has(t) || T.STOP_S.has(t); }) && ["medaille", "village", "zone", "trophee", "touche", "gardien"].indexOf(f.type) >= 0) s += 2.5;
    var phrase = false;
    self.phrases.get(f.id).forEach(function (ph) {
      if (ph.every(function (w) { return T.STOP.has(w); })) return;
      if (self._cherche(ph.map(souche), msS) !== null) { s += 2.0 + ph.length; phrase = true; }
    });
    var texte_f = norm(f.texte + " " + f.titre);
    chiffres.forEach(function (n_) { if (echapper(n_).test(texte_f)) s += 3.0; });
    if (f.generale) s += 1.0;
    var cont = self.contenu.get(f.id), absents = 0;
    uniques.forEach(function (t) { if (!estChiffres(t) && !cont.has(t) && !T.LIBRES_S.has(t) && self.idf.has(t) && !T.GENERIQUES.has(t)) absents++; });
    s -= 0.9 * absents;
    if (f.type === "monde" && touches.some(function (t) { return t.startsWith("monde") && estChiffres(t.slice(5)); })) s += 2.0;
    s += (phrase || principal_touche) ? (f.prio || 0.0) : 0.0;
    var distinctifs = touches.filter(function (t) { return !T.GENERIQUES.has(t) && !T.COMMUN_S.has(t) && !estChiffres(t); });
    res.push([s, distinctifs.length + ((phrase || (principal_touche && f.generale)) ? 1 : 0), f, touches]);
  });
  res.sort(function (a, b) { return a[0] !== b[0] ? b[0] - a[0] : b[1] - a[1]; });
  return { res: res, qt: qt };
};
RP._phrase_exacte = function (ms) {
  var msS = ms.map(souche), meilleur = null, egaux = 0, self = this;
  function cmp(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1; return 0; }
  this.topics.forEach(function (f) {
    self.phrases.get(f.id).forEach(function (ph) {
      var pos = self._cherche(ph.map(souche), msS);
      if (pos === null) return;
      var i = pos[0], k = pos[1];
      var reste = ms.filter(function (w, j) { return !(i <= j && j < k) && !T.STOP.has(w) && !T.LIBRES_S.has(souche(w)) && w.length > 2 && !T.GENERIQUES_PHRASE.has(souche(w)); })
        .concat(ms.filter(function (w, j) { return estChiffres(w) && !(i <= j && j < k); }));
      if (reste.length) return;
      var utiles = ph.filter(function (w) { return !T.STOP.has(w); }).length, n = ph.length;
      if (utiles < 1 && n < 3) return;
      var cle = [utiles, n, f.prio || 0.0];
      if (meilleur === null || cmp(cle, meilleur[0]) > 0) { meilleur = [cle, f]; egaux = 0; }
      else if (cmp(cle, meilleur[0]) === 0 && f !== meilleur[1]) egaux++;
    });
  });
  return (meilleur && !egaux) ? meilleur[1] : null;
};
RP._explique = function (f) { return (f.mots || []).some(function (m) { return mots(norm(m)).indexOf("pourquoi") >= 0; }); };
var SUP = / (le|la|les) plus | le mieux | (meilleur|meilleure|meilleurs|meilleures|pire|pires) /;
RP._inexpliques = function (f, ms) {
  var texte = texteFiche(f);
  var qn = " " + ms.join(" ") + " ", tn = " " + norm(texte) + " ";
  if (f.type !== "element" && SUP.test(qn) && !SUP.test(tn)) return ["plus"];
  if (/ apprend\w* a /.test(qn) && tn.indexOf("apprend") < 0) return ["apprendre"];
  var connus = new Set(mots(norm(texte)).map(souche));
  T.LIBRES_S.forEach(function (w) { connus.add(w); });
  var rien = [];
  ms.forEach(function (w) {
    if (T.STOP.has(w) || estChiffres(w) || (w.length < 3 && !/[0-9]/.test(w))) return;
    var s = souche(w);
    if (connus.has(s)) return;
    if (s.length >= 6 && procheMots(s, connus, 1, 0.88).some(function (v) { return v[0] === s[0]; })) return;
    rien.push(w);
  });
  return rien;
};

// ---- touches nommées, ressentis, affirmations
RP._touche_nommee = function (ms) {
  var indices = [];
  ms.forEach(function (w, i) { if (["touche", "touches", "bouton", "boutons", "lettre", "key"].indexOf(w) >= 0) indices.push(i); });
  for (var i = 0; i < ms.length - 1; i++) if (/^(appui|appuy|clique|cliqu)/.test(ms[i]) && ms[i + 1] === "sur") indices.push(i + 1);
  for (var n = 0; n < indices.length; n++) {
    var j = indices[n] + 1;
    while (j < ms.length && ["la", "le", "l", "les", "de", "du", "des", "sur", "qui", "d"].indexOf(ms[j]) >= 0) j++;
    if (j >= ms.length) continue;
    var w = ms[j];
    if (T.TOUCHES_NOMS.has(w)) return T.TOUCHES_NOMS.get(w);
    if (T.TOUCHES_LETTRES.has(w) && (j === ms.length - 1 || T.APRES_TOUCHE.has(ms[j + 1]))) return T.TOUCHES_LETTRES.get(w);
  }
  if (ms.some(function (w) { return w === "sert" || w === "servent" || w === "pour"; }) || ms.indexOf("c") >= 0) {
    for (var q = 0; q < ms.length; q++) {
      var x = ms[q];
      if (["espace", "shift", "echap", "escape", "entree", "tab", "tabulation"].indexOf(x) >= 0 && ms.filter(function (y) { return !T.STOP.has(y); }).length <= 5) return T.TOUCHES_NOMS.get(x);
    }
  }
  if (ms.some(function (w) { return w === "bouton" || w === "boutons"; }) && ms.some(function (w) { return ["telephone", "tel", "tactile", "tablette", "ecran", "portable", "mobile"].indexOf(w) >= 0; })) return "tactile";
  return null;
};
RP._ressenti = function (ms, brut) {
  var reste = ms.filter(function (w) { return !T.STOP.has(w) && w.length > 1; });
  var cas = [[T.NEG_RESSENTI, T.OK_RESSENTI, "encourager"], [T.ENNUI, T.OK_ENNUI, "ennui"], [T.CONTENT, T.OK_CONTENT, "content"]];
  for (var i = 0; i < cas.length; i++) {
    var motif = cas[i][0], ok = cas[i][1], fid = cas[i][2];
    if (fid === "encourager" && /\b(perds?|perdu) (pas|jamais|plus)\b|\b(gagne|gagnes) (toujours|tout le temps)\b/.test(brut)) continue;
    if (motif.test(brut) && reste.every(function (w) { return ok.has(w); })) {
      if (fid === "content" && ms.some(function (w) { return T.QUESTION.has(w); })) continue;
      return fid;
    }
  }
  return null;
};
RP._pas_une_question = function (ms, brut, q) {
  if (q.indexOf("?") >= 0) return false;
  if (ms[0] === "est" || ms[0] === "es" || ms.some(function (w) { return T.QUESTION.has(w) || w === "combien" || w === "lequel" || w === "laquelle"; })) return false;
  if (!(T.A_SUJET.test(brut) || T.A_ADJ.test(brut))) return false;
  if (T.A_ADJ.test(brut) && ms.slice(2).some(function (w) { return T.ADJ_JEU.has(w); })) return false;
  return !ms.some(function (w) { return ["creatur", "jeu", "zoomiko", "element", "villag", "combat", "panier", "medaill", "equip", "touche", "monde"].indexOf(souche(w)) >= 0; });
};

// ---- intention
RP._intention_ok = function (f, ms, brut) {
  if (!f || f.type === "creature" || f.type === "element" || f.type === "touche") return true;
  var t = " " + norm(f.titre + " " + f.texte + " " + valeurs(f.facettes).join(" ")) + " ";
  var tm = " " + norm((f.mots || []).join(" ")) + " ";
  var qn = " " + ms.join(" ") + " ";
  if (/^ ?(ou|par ou)\b|\bou (est|sont|se|trouve|trouver|on|je|peut|vit|vivent|acheter|aller|va|vais|puis|les|la|le|ca)\b|\bc est ou\b/.test(qn) && !T.LIEUX.test(t)) return false;
  if (/\bcombien\b/.test(qn) && !/\b(j ai|je|mon|ma|mes|ai je)\b/.test(qn) && !(/\d/.test(t) || /\b(aucun|plusieurs|un seul|une seule|beaucoup|gratuit|rien)\b/.test(t))) return false;
  if (/\bpourquoi\b/.test(qn) && f.type !== "element" && !T.RAISON.test(t) && tm.indexOf("pourquoi") < 0 && (this.exemples_texte.get(f.id) || "").indexOf("pourquoi") < 0) return false;
  if (f.id === "creatures-volantes" && /\b(je|on|moi|personnage|joueur|joueuse)\b/.test(qn) && !/\bcreatures?\b/.test(qn)) return false;
  for (var i = 0; i < K.ACTIONS.length; i++) {
    var decl = K.ACTIONS[i][0], attendus = K.ACTIONS[i][1];
    if (qn.indexOf(" suis perdu") >= 0 || qn.indexOf(" suis perdue") >= 0) break;
    var vise = ms.some(function (w) { return w !== "mangrove" && decl.some(function (d) { return w === d || (d.length >= 4 && w.startsWith(d) && w.length <= d.length + 4); }); });
    if (vise && !attendus.some(function (a) { return t.indexOf(a) >= 0; })) return false;
  }
  return true;
};
RP._verifie = function (r, q, ms, brut) {
  if (r.genre !== "fait" || !r.fiches.length) return r;
  for (var i = 0; i < r.fiches.length; i++) {
    var f = this.par_id.get(r.fiches[i]);
    if (f && !this._intention_ok(f, ms, brut)) return this._fin(q, K.messages.NE_SAIS_PAS, "ne-sait-pas", []);
  }
  return r;
};
RP._route = function (q, ms, brut) {
  if (this._creatures_citees(ms).length) return null;
  for (var i = 0; i < T.ROUTES.length; i++) if (T.ROUTES[i][0].test(brut)) return this.par_id.get(T.ROUTES[i][1]) || null;
  return null;
};
RP._fin = function (q, texte, genre, fiches) {
  if (genre === "fait") {
    var s = 0, cp = codePoints(q);
    for (var i = 0; i < cp.length; i++) s += cp[i].codePointAt(0);
    texte = K.PREFIXES[s % K.PREFIXES.length] + texte;
  }
  return { reponse: texte, genre: genre, fiches: (fiches || []).map(function (f) { return f.id; }) };
};

function marcheMagasin(q) {   // « le marché » n'est pas « ça marche »
  if (!/marché/i.test(q)) return q;
  var mot = function (c) { return c !== undefined && /[\p{L}\p{N}_]/u.test(c); };
  return q.replace(/march[ée]s?/gi, function (m, off, tout) {
    if (!/^march[ée]s?$/i.test(m)) return m;
    if (mot(tout[off - 1]) || mot(tout[off + m.length])) return m;
    if (m.slice(-6).toLowerCase() === "marche") return m;
    return "marchemagasin";
  });
}
function tronquer(q) { var cp = codePoints(String(q || "").trim()); return cp.slice(0, 300).join(""); }

RP._repondre_ancien = function (question) {
  var q = marcheMagasin(tronquer(question)), brut = norm(q), ms = mots(brut), self = this, M = K.messages;
  if (!ms.length) return this._fin(q, M.HORS_SUJET, "hors", []);
  if (ms.every(function (w) { return ["salut", "bonjour", "coucou", "hello", "hey", "bonsoir", "ca", "va", "cava", "comment", "tu", "vas", "allez", "vous"].indexOf(w) >= 0; })) return this._fin(q, M.SALUT, "salut", []);
  if (ms[0] === "merci" || ms[0] === "mercii") return this._fin(q, M.MERCI, "salut", []);
  if (["au revoir", "a bientot", "bye", "a plus", "ciao"].indexOf(brut) >= 0) return this._fin(q, M.AU_REVOIR, "salut", []);
  if (/^(qui es tu|tu es qui|tu es quoi|t es qui|comment tu t appelles?|tu t appelles comment|qui tu es)\b/.test(brut)) return this._fin(q, M.QUI_SUIS_JE, "salut", []);
  var creatures = this._creatures_citees(ms);
  if (/\b(que|quoi) (tu|t) (fais|fait|manges?)\b|\btu (fais|manges?) quoi\b|\btoi tu\b/.test(brut) && !creatures.length) return this._fin(q, M.QUI_SUIS_JE, "salut", []);
  if (/\b(comment (dit on|on dit|se dit|ca se dit)|traduis|traduire|ca veut dire .* en (anglais|espagnol|francais|portugais))\b/.test(brut)) return this._fin(q, M.HORS_SUJET, "hors", []);
  var exclus = new Set();
  creatures.forEach(function (c) { mots(norm(c.titre)).forEach(function (w) { exclus.add(w); }); });
  ms.forEach(function (w) { if (self._corriger_nom(w)) exclus.add(w); });
  var cue = ms.some(function (w) { return T.CUES.has(souche(w)); });
  var large = creatures.length > 0;
  var racinesFacettes = [].concat.apply([], Object.keys(K.FACETTES).map(function (k) { return K.FACETTES[k]; }));
  var inconnus = ms.filter(function (w) { return w.length >= 4 && !self._connu(w, large) && !exclus.has(w); });
  inconnus = inconnus.filter(function (w) { return !(creatures.length && racinesFacettes.some(function (r) { return w.startsWith(r); })); });
  var majuscules = (q.match(/[A-Za-zÀ-ÿ'’-]+/g) || []).slice(1).filter(function (w) {
    if (!/\p{Lu}/u.test(w[0]) || norm(w).length < 4) return false;
    var nw = dedouble(norm(w).replace(/ /g, ""));
    return !self.noms.has(nw) && !self._connu(norm(w).replace(/ /g, ""), true) && !self._corriger_nom(nw);
  });
  if (creatures.length) {
    if (majuscules.length || inconnus.length) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
    creatures = creatures.slice(0, 2);
    if (creatures.length === 2 && ms.some(function (w) { return T.COMPARE.has(w); })) return this._fin(q, creatures.map(function (c) { return c.facettes.element; }).join(" "), "fait", creatures);
    var reps = [];
    for (var i = 0; i < creatures.length; i++) {
      var r = this._repondre_creature(creatures[i], ms, brut, creatures.length, exclus);
      if (r === null) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
      reps.push(r);
    }
    return this._fin(q, reps.join(" "), "fait", creatures);
  }
  var fp = this._phrase_exacte(ms);
  if (fp !== null && fp.type !== "element" && !(ms.indexOf("pourquoi") >= 0 && !this._explique(fp))) return this._fin(q, fp.texte, "fait", [fp]);
  if (majuscules.length || inconnus.length) return cue ? this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []) : this._fin(q, M.HORS_SUJET, "hors", []);
  var par_nom_el = this._elementsParNom();
  var utiles_ = ms.filter(function (w) { return !T.STOP.has(w); });
  if (utiles_.length === 1 && par_nom_el.has(utiles_[0])) return this._fin(q, par_nom_el.get(utiles_[0]).texte, "fait", [par_nom_el.get(utiles_[0])]);
  var autres = ["medail", "villag", "mond", "tournoi", "touche", "trophe", "echopp", "insign", "zone"];
  var mots_elem = ["fort", "faib", "bat", "efficac", "contre", "pourq", "perd", "crain", "gagne", "gagner", "doubl"];
  var habit = ["vit", "viv", "habit", "trouv", "endro"];
  var debute = function (w, l) { return l.some(function (p) { return w.startsWith(p); }); };
  if (ms.some(function (w) { return par_nom_el.has(w); }) && !ms.some(function (w) { return debute(w, autres); })) {
    if (ms.some(function (w) { return debute(w, mots_elem); }) || ms.some(function (w) { return debute(w, habit); })) {
      var re_ = this._repondre_elements(ms);
      var efs = this.topics.filter(function (f) { return f.type === "element" && f.id !== "elements" && ms.indexOf(norm(f.titre.split("L'élément ").join(""))) >= 0; });
      var gros = { titre: "", texte: efs.map(function (f) { return f.texte + " " + valeurs(f.facettes).join(" "); }).join(" "), mots: ["fort", "faible", "bat", "contre", "pourquoi"], facettes: {} };
      if (re_ && efs.length && !this._inexpliques(gros, ms).length) return this._fin(q, re_, "fait", efs);
    }
  }
  var pourquoi_ = ms.indexOf("pourquoi") >= 0;
  if (ms[0] === "pourquoi" && !this.topics.some(function (f) { return f.type !== "element" && f.mots && f.mots.length && self._explique(f); })) {
    return cue ? this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []) : this._fin(q, M.HORS_SUJET, "hors", []);
  }
  var classe = this._classer(ms);
  if (classe) {
    var res = classe.res, numeros = ms.filter(estChiffres), valides = [];
    var six = res.slice(0, 6);
    for (var a = 0; a < six.length; a++) {
      var s = six[a][0], nd = six[a][1], f = six[a][2], touches = six[a][3];
      var texte_fiche = norm(f.texte + " " + f.titre + " " + (f.mots || []).join(" "));
      var chiffres_ok = numeros.every(function (n) { return echapper(n).test(texte_fiche); });
      if (f.type === "element" && f.id !== "elements" && !ms.some(function (w) { return debute(w, autres); })) {
        var rr = this._repondre_elements(ms);
        if (rr && chiffres_ok) return this._fin(q, rr, "fait", [f]);
      }
      if (pourquoi_ && f.type !== "element" && !this._explique(f)) continue;
      var nd_min = touches.some(function (t) { return T.CUES.has(t); }) ? 1 : 2;
      if (s >= 2.0 && nd >= nd_min && chiffres_ok && !this._inexpliques(f, ms).length) valides.push([s, f]);
    }
    if (valides.length) {
      var s0 = valides[0][0], f0 = valides[0][1], second = valides.length > 1 ? valides[1][0] : 0.0;
      if (valides.length === 1) {
        var autre = res.filter(function (x) { return x[2] !== f0; }).slice(0, 1).map(function (x) { return x[0]; });
        second = autre.length ? autre[0] * 0.6 : 0.0;
      }
      if ((s0 - second) > 0.3) return this._fin(q, f0.texte, "fait", [f0]);
    }
  }
  return cue ? this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []) : this._fin(q, M.HORS_SUJET, "hors", []);
};

// ---- ressemblance (ressemblance.py)
function Ressemblance(exemples, normf, souchef, stop, dedoublef) {
  var self = this;
  this.docs = [];
  var brut = [];
  Object.keys(exemples).forEach(function (fid) { exemples[fid].forEach(function (q) { brut.push([fid, self._traits(q)]); }); });
  var df = new Map();
  brut.forEach(function (b) { b[1].forEach(function (c, t) { df.set(t, (df.get(t) || 0) + 1); }); });
  var n = brut.length;
  this.idf = new Map();
  df.forEach(function (c, t) { self.idf.set(t, Math.log(1 + n / c)); });
  this.idf_defaut = Math.log(1 + n);
  this.index = new Map();
  brut.forEach(function (b) {
    var v = self._vecteur(b[1]), k = self.docs.length;
    self.docs.push([b[0], v]);
    v.forEach(function (w, t) { var l = self.index.get(t); if (!l) { l = []; self.index.set(t, l); } l.push([k, w]); });
  });
  this.vocab_fiche = new Map();
  Object.keys(exemples).forEach(function (fid) {
    var s = new Set();
    exemples[fid].forEach(function (q) { self.mots_utiles(q).forEach(function (w) { s.add(w); }); });
    self.vocab_fiche.set(fid, s);
  });
}
Ressemblance.prototype.mots_utiles = function (texte) {
  var sortie = [];
  mots(norm(texte)).forEach(function (w) {
    if (T.STOP.has(w) && !estChiffres(w) && !T.INTENTION.has(w)) return;
    if (T.SYNONYMES.has(w)) w = T.SYNONYMES.get(w);
    sortie.push(souche(w));
  });
  return sortie;
};
Ressemblance.prototype._traits = function (texte) {
  var ms = this.mots_utiles(texte), tr = new Map();
  var ajoute = function (k, v) { tr.set(k, (tr.get(k) || 0) + v); };
  ms.forEach(function (w) {
    ajoute("m:" + w, 1.0);
    if (w.length >= 4) { var p = "^" + dedouble(w) + "$"; for (var i = 0; i < p.length - 2; i++) ajoute("c:" + p.slice(i, i + 3), 0.35); }
  });
  for (var i = 0; i < ms.length - 1; i++) tr.set("p:" + ms[i] + "_" + ms[i + 1], 1.0);
  return tr;
};
Ressemblance.prototype._vecteur = function (tr) {
  var self = this, v = new Map(), somme = 0;
  tr.forEach(function (c, t) { v.set(t, c * (self.idf.has(t) ? self.idf.get(t) : self.idf_defaut)); });
  v.forEach(function (x) { somme += x * x; });
  var norme = Math.sqrt(somme) || 1.0, out = new Map();
  v.forEach(function (x, t) { out.set(t, x / norme); });
  return out;
};
Ressemblance.prototype.classer = function (question) {
  var tr = this._traits(question);
  if (!tr.size) return [];
  var v = this._vecteur(tr), self = this, score_doc = new Map();
  v.forEach(function (w, t) {
    var l = self.index.get(t);
    if (l) l.forEach(function (p) { score_doc.set(p[0], (score_doc.get(p[0]) || 0.0) + w * p[1]); });
  });
  var par_fiche = new Map();
  score_doc.forEach(function (s, k) { var fid = self.docs[k][0], l = par_fiche.get(fid); if (!l) { l = []; par_fiche.set(fid, l); } l.push(s); });
  var res = [];
  par_fiche.forEach(function (ls, fid) {
    ls.sort(function (a, b) { return b - a; });
    res.push([ls[0] + (ls.length > 1 ? 0.1 * ls[1] : 0.0), fid]);
  });
  res.sort(function (a, b) { return a[0] !== b[0] ? b[0] - a[0] : (a[1] < b[1] ? 1 : (a[1] > b[1] ? -1 : 0)); });
  return res;
};

RP._exemples = function () {
  var self = this;
  this.res = new Ressemblance(this.exemplesBruts);
  this.exemples_texte = new Map();
  Object.keys(this.exemplesBruts).forEach(function (k) { self.exemples_texte.set(k, self.exemplesBruts[k].join(" ")); });
  this.par_element = new Map();
  this.creatures.forEach(function (c) {
    if (c.monde !== 1 || c.statut !== "ouvert") return;
    var m = /éléments? (.+?)\.$/.exec((c.facettes || {}).element || "");
    if (!m) return;
    m[1].split(/ et |, /).forEach(function (e) { var k = norm(e.trim()), l = self.par_element.get(k); if (!l) { l = []; self.par_element.set(k, l); } l.push(c); });
  });
};
RP._gabarit_element = function (ms, brut) {
  if (ms.some(function (w) { return ["fort", "faib", "bat", "contre", "pourq", "medail", "villag", "trophe", "efficac", "resist", "doubl", "plus", "meilleur"].some(function (p) { return w.startsWith(p); }); })) return null;
  var m = /\b(creatures?|betes?|animaux|animal|monstres?|pokemon|bestioles?)( de type| de l element| d element| du type| de| du| d| des)* (feu|eau|plante|pierre|terre|air|electrique|metal|glace)\b/.exec(brut);
  if (!m || !this.par_element.has(m[3])) return null;
  var n = m[3], fe = null;
  fe = this.topics.filter(function (f) { return f.type === "element" && f.id === "element-" + n; })[0] || null;
  if (!fe) this.topics.forEach(function (f) { if (f.type === "element" && norm(f.titre.split("L'élément ").join("")) === n) fe = f; });
  var lst = this.par_element.get(n), nom = fe ? fe.titre.split("L'élément ").join("") : n;
  var familles = [], vus = new Set();
  lst.forEach(function (c) {
    var tete = (c.famille || [c.titre])[0];
    if (!vus.has(tete) && c.titre === tete) { vus.add(tete); familles.push(c.titre); }
  });
  var tri = familles.slice().sort(), pas = Math.max(1, Math.floor(familles.length / 5)), exemples = [];
  for (var i = 0; i < tri.length; i += pas) exemples.push(tri[i]);
  exemples = exemples.slice(0, 5);
  var lieu = fe ? fe.facettes.lieu : null;
  var t = lieu ? lieu + " " : "";
  t += "Il y a " + familles.length + " familles de créatures " + nom + " dans le monde 1, par exemple " + liste(exemples) + ". Demande-moi le nom de l'une d'elles pour savoir où elle vit.";
  return [t, fe ? [fe] : []];
};
var SUP2 = / (le|la|les) plus | le mieux | (meilleur|meilleure|meilleurs|meilleures|pire|pires) /;
RP._garde = function (f, ms) {
  var self = this;
  ms = ms.map(function (w) { return T.SYNONYMES.has(w) ? T.SYNONYMES.get(w) : w; });
  var ex = this.exemples_texte.get(f.id) || "";
  if (ms.indexOf("pourquoi") >= 0 && f.type !== "element" && !this._explique(f) && ex.indexOf("pourquoi") < 0) return false;
  if (f.id === "encourager" && /\b(perds?|perdu) (pas|jamais|plus)\b/.test(ms.join(" "))) return false;
  if (f.id.startsWith("touche-") && !ms.some(function (w) { return ["touche", "touches", "bouton", "boutons", "clavier", "appuie", "appuyer", "sert", "servent", "barre", "lettre"].indexOf(w) >= 0; })) return false;
  var qn = " " + ms.join(" ") + " ", tn = " " + norm(f.texte + " " + f.titre + " " + (f.mots || []).join(" ")) + " ";
  if (f.type !== "element" && SUP2.test(qn) && !SUP2.test(tn)) return false;
  var ancres = ms.filter(function (w) { return !T.STOP.has(w) && w.length > 2 && !T.FAIBLES.has(souche(w)) && !T.LIBRES_S.has(souche(w)); }).map(souche);
  ancres = ancres.map(function (w) { var u = self.res.mots_utiles(w); return u.length ? u[0] : w; });
  var terms = this.terms.get(f.id) || new Set(), voc = this.res.vocab_fiche.get(f.id) || new Set();
  if (!ancres.some(function (a) { return terms.has(a) || voc.has(a); })) return false;
  var pseudo = { titre: f.titre, texte: f.texte + " " + ex, mots: f.mots || [], type: f.type, facettes: {} };
  if (this._inexpliques(pseudo, ms).length) return false;
  var chiffres = ms.filter(estChiffres), texte_f = norm(f.texte + " " + f.titre + " " + ex);
  return chiffres.every(function (n) { return echapper(n).test(texte_f); });
};
RP._moi = function (ms, brut) {
  if (!T.MOI_MOTIF.test(brut)) return null;
  if (this._creatures_citees(ms).length) return null;
  if (T.MOI_LANGUE.test(brut)) return K.messages.QUI_LANGUE;
  var reste = ms.filter(function (w) { return !T.STOP.has(w) && w.length > 2; }).map(souche);
  if (reste.some(function (w) { return T.MOI_SUJETS_JEU.has(w); })) return null;
  return K.messages.QUI_SUIS_JE;
};
RP._etape = function (brut) {
  if (T.ETAPE_QUESTION_AUTRE.test(brut) && !/\bcomment (faire|on fait|je fais) apres\b/.test(brut)) return null;
  if (!T.ETAPE_FAIT.test(brut)) return null;
  if (!T.ETAPE_PROCHAINE.test(brut) && mots(brut).length > 3) return null;
  if (/\bperd\w*\b.*\btournoi\b|\btournoi\b.*\bperd\w*\b|\b(rate|echoue|loupe)\b.*\btournoi\b/.test(brut)) return "perdre-tournoi";
  for (var i = 0; i < T.ETAPES.length; i++) if (T.ETAPES[i][0].test(brut)) return T.ETAPES[i][1];
  return null;
};

// ---- écriture d'enfant
RP._lexique = function () {
  var cnt = new Map();
  this.topics.forEach(function (f) {
    mots(norm([f.titre, f.texte, (f.mots || []).join(" ")].join(" "))).forEach(function (w) { if (w.length >= 3 && !estChiffres(w)) cnt.set(w, (cnt.get(w) || 0) + 1); });
  });
  this.mots_ecrits = cnt;
  this.par_phon = new Map();
  var self = this;
  cnt.forEach(function (c, w) { var k = phon(w), l = self.par_phon.get(k); if (!l) { l = []; self.par_phon.set(k, l); } l.push([c, w]); });
};
function plusGrand(cands) {   // max() de tuples (compte, mot)
  var m = cands[0];
  for (var i = 1; i < cands.length; i++) if (cands[i][0] > m[0] || (cands[i][0] === m[0] && cands[i][1] > m[1])) m = cands[i];
  return m;
}
RP._redresse = function (w) {
  var self = this;
  if (w.length < 3 || this.mots_ecrits.has(w) || T.STOP.has(w) || T.COMMUN.has(w) || T.MOTS_PERMIS.has(w) || T.LIBRES.has(w) || estChiffres(w)) return w;
  if (this.vocab_tout.has(souche(w)) || this._corriger_nom(w)) return w;
  var kw = kform(w);
  var cands = (this.par_phon.get(phon(w)) || []).filter(function (c) { return c[1][0] === w[0] && proche1(kw, kform(c[1])); });
  if (!cands.length && w.length >= 5) {
    cands = [];
    this.mots_ecrits.forEach(function (c, m) { if (m[0] === w[0] && Math.abs(m.length - w.length) <= 1 && proche1(kw, kform(m))) cands.push([c, m]); });
  }
  var nbSouches = function (l) { return new Set(l.map(function (c) { return souche(c[1]); })).size; };
  if (nbSouches(cands) > 1) {
    var fins = cands.filter(function (c) { return c[1].startsWith(w); });
    cands = nbSouches(fins) === 1 ? fins : [];
  }
  if (cands.length && nbSouches(cands) === 1) return plusGrand(cands)[1];
  return w;
};
RP._enfant = function (q) {
  var self = this, brut = String(q), bas = brut.toLowerCase();
  bas = bas.replace(/\p{L}+/gu, function (run) { return T.ENFANT_ACCENTS.has(run) ? " " + T.ENFANT_ACCENTS.get(run) + " " : run; });
  var n = norm(bas);
  if (!n) return q;
  n = n.replace(/\b(j ai|je n ai|j ai n|jai) (pas|jamais) compri(s|t)?\b/g, "je comprends $2");
  n = n.replace(/\bc koi\b|\bc quoi\b|\bck quoi\b/g, "c est quoi");
  var sortie = [];
  mots(n).forEach(function (w) {
    w = w.replace(/(.)\1{2,}/g, "$1");
    if (T.ENFANT_MOTS.has(w)) { mots(T.ENFANT_MOTS.get(w)).forEach(function (x) { sortie.push(x); }); return; }
    sortie.push(w);
  });
  var final = [], ecrit = function (x) { return self.mots_ecrits.has(x) || T.STOP.has(x) || T.COMMUN.has(x); };
  sortie.forEach(function (w) {
    if (w.length >= 3 && !self.mots_ecrits.has(w) && !T.STOP.has(w) && !T.COMMUN.has(w) && !T.MOTS_PERMIS.has(w) && !T.LIBRES.has(w) && !estChiffres(w) &&
        !self.vocab_sujets.has(souche(w)) && !self.noms.has(dedouble(w))) {
      if ("jdlmtscn".indexOf(w[0]) >= 0 && w.length >= 5 && ecrit(w.slice(1)) && w.length - 1 >= 3) { final.push(w[0], w.slice(1)); return; }
      if (self._corriger_nom(w)) { final.push(w); return; }
      if (w.length >= 7) {
        var coupes = [];
        for (var i = 3; i < w.length - 2; i++) if (ecrit(w.slice(0, i)) && ecrit(w.slice(i))) coupes.push([w.slice(0, i), w.slice(i)]);
        if (coupes.length === 1) { final.push(coupes[0][0], coupes[0][1]); return; }
      }
      final.push(self._redresse(w));
    } else final.push(w);
  });
  var n2 = final.join(" ");
  return n2 === norm(brut) ? q : (n2 + (brut.indexOf("?") >= 0 ? " ?" : ""));
};
RP._sans_remplissage = function (q) {
  var n = norm(q);
  n = n.replace(/\b(exactement|vraiment|du coup|en fait|alors|genre|quand meme|au juste|donc|svp)\b/g, " ");
  n = n.replace(/\b(dans|sur) (le jeu|zoomiko|ce jeu)\b|\b(du jeu|de zoomiko)\b$/g, " ");
  n = n.replace(/\s+/g, " ").trim();
  return n ? n : q;
};
RP._synonymes = function (q) {
  var n = norm(q), n2 = n;
  T.SYN.forEach(function (l) {
    if (l.cond && !l.cond.test(n2)) return;
    l.re.lastIndex = 0;
    if (l.avant) n2 = n2.replace(l.re, function (m) {
      var off = arguments[arguments.length - 2];
      var avant = n2.slice(0, off);
      return l.avant.some(function (a) { return avant.endsWith(a); }) ? m : l.repl;
    });
    else n2 = n2.replace(l.re, l.repl);
  });
  n2 = n2.replace(/\s+/g, " ").trim();
  return n2 === n ? q : (n2 + (q.indexOf("?") >= 0 ? " ?" : ""));
};

RP.repondre = function (question) {
  var q = marcheMagasin(tronquer(question));
  q = this._synonymes(this._enfant(q));
  var brut = norm(q), ms = mots(brut), M = K.messages;
  if (ms.length && !/\b(comment (dit on|on dit|se dit|ca se dit)|traduis|traduire)\b/.test(brut)) {
    var moi = this._moi(ms, brut);
    if (moi) return this._fin(q, moi, "salut", []);
    var fe = this._etape(brut);
    if (fe && this.par_id.has(fe)) return this._fin(q, this.par_id.get(fe).texte, "fait", [this.par_id.get(fe)]);
    if (/\b(tuer|tue|tues|tuez|massacrer|assassiner|buter|butes)\b/.test(brut)) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
    if (/\bargent\b.*\b(vrai|vraie|reel|reelle|reels)\b|\b(vrai|vraie|reel) argent\b|\bargent (reel|pour de vrai)\b|\beuros?\b/.test(brut)) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
    if (/\b(combien (font|fait|ca fait|vaut)|calcule\w*|plus que|fois)\b.*\b(plus|moins|fois|divise\w*|egal)\b|\b\d+ ?(plus|moins|fois|divise par) ?\d+\b|^(combien font|calcule)/.test(brut) && !/\b(creatures?|pieces?|niveaux?|medailles?|paniers?|villages?|zones?|pv|etages?)\b/.test(brut)) return this._fin(q, M.HORS_SUJET, "hors", []);
    if (/^(tu es|t es|es tu|etes vous|vous etes|tu es bien|t es bien) (un |une |le |la )?(vrai |vraie |bien )?(robot|humain|humaine|ia|intelligence artificielle|ordinateur|personne|machine|vivant|vivante|chatgpt|gentil|gentille|intelligent|intelligente|nul|nulle|bete)\b/.test(brut)) return this._fin(q, M.QUI_SUIS_JE, "salut", []);
    if (/\b(acheter|achete|achat|vend|vendu|trouver|telecharger|commander)\b.*\b(zoomiko|le jeu)\b.*\b(magasin|magasins|store|fnac|amazon|steam|cd|disque|supermarche)\b|\b(magasin|magasins|store|fnac|amazon|steam|supermarche)\b.*\b(zoomiko|le jeu)\b/.test(brut)) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
    if (/\b(mot de passe|password|identifiant)\b/.test(brut)) return this._fin(q, M.NE_SAIS_PAS, "ne-sait-pas", []);
    var fid = this._touche_nommee(ms) || this._ressenti(ms, brut);
    if (fid && this.par_id.has(fid)) return this._fin(q, this.par_id.get(fid).texte, "fait", [this.par_id.get(fid)]);
    if (this._pas_une_question(ms, brut, q)) return this._fin(q, M.HORS_SUJET, "hors", []);
    var fr = this._route(q, ms, brut);
    if (fr) return this._fin(q, fr.texte, "fait", [fr]);
  }
  var r = this._repondre_ancien(q);
  r = this._verifie(r, q, ms, brut);
  if (r.genre === "salut" || !ms.length) return r;
  var self = this;
  if (r.fiches.some(function (i) { return ["touche-espace", "touche-echap", "touche-entree", "touche-tab", "touche-aide", "touche-rangee", "touche-secours", "touche-libre"].indexOf(i) >= 0; }) &&
      !ms.some(function (w) { return ["touche", "touches", "bouton", "boutons", "clavier", "appuie", "appuyer", "sert", "servent", "barre", "lettre"].indexOf(w) >= 0; })) return this._fin(q, K.messages.HORS_SUJET, "hors", []);
  var creatures = this._creatures_citees(ms);
  if (creatures.length || r.fiches.some(function (i) { var f = self.par_id.get(i); return f && f.type === "creature"; })) return r;
  var g = this._gabarit_element(ms, brut);
  if (g) return this._fin(q, g[0], "fait", g[1]);
  var classe = this.res.classer(this._sans_remplissage(q));
  if (!classe.length) return r;
  var s1 = classe[0][0], f1 = classe[0][1], s2 = classe.length > 1 ? classe[1][0] : 0.0;
  var fiche = this.par_id.get(f1) || null;
  var BAS = K.SEUILS[0], HAUT = K.SEUILS[1], ECART = K.SEUILS[2];
  if (fiche && s1 >= BAS && (s1 - s2) < ECART) {
    var qs_ = new Set(ms);
    var titres = classe.slice(0, 4).filter(function (p) {
      var f_ = self.par_id.get(p[1]);
      if (!(s1 - p[0] < ECART) || f_.type === "main") return false;
      var tm = mots(norm(f_.titre)).filter(function (w) { return !T.STOP.has(w); });
      return tm.length && tm.every(function (m_) { return qs_.has(m_); });
    }).map(function (p) { return p[1]; });
    if (titres.length === 1) { f1 = titres[0]; fiche = this.par_id.get(f1); s2 = 0.0; }
  }
  if (!fiche || s1 < BAS || (s1 - s2) < ECART || !this._garde(fiche, ms) || !this._intention_ok(fiche, ms, brut)) return r;
  if (r.genre === "fait") {
    if (r.fiches.indexOf(f1) >= 0) return r;
    var ancien = 0.0;   // comme repondre.py : dict(classe) y associe le SCORE à la fiche, donc .get(fiche) vaut toujours 0.0 (on garde ce comportement pour répondre pareil)
    if (s1 >= HAUT && s1 - ancien >= 0.25 && fiche.type === "main") return this._fin(q, fiche.texte, "fait", [fiche]);
    return r;
  }
  return this._fin(q, fiche.texte, "fait", [fiche]);
};

function initialiser() {
  if (repondeur) return repondeur;
  var D = window.AIDE_IA_DONNEES;
  K = D.k;
  preparerTables();
  repondeur = new Repondeur(D);
  return repondeur;
}

var API = window.AIDE_IA = window.AIDE_IA || {};
API.initialiser = initialiser;
API.repondrePur = function (q) { return initialiser().repondre(q); };
API._interne = { norm: norm, souche: souche, procheMots: procheMots, fiches: function () { return initialiser().fiches; } };

// =====================================================================================================================
// 2. À DÉCOUVRIR : ce que l'aide ne dit jamais (c'est le but du jeu)
// =====================================================================================================================
var MSG_SEUL = "Je ne peux pas répondre, il faut que tu trouves seul ! C'est ça, le jeu.";
var LOC = /\b(ou|emplacement|position|situe\w*|endroit|coordonnees|exactement|precis\w*|habite|vit|vivent|apparai\w*|rencontr\w*|trouv\w*|cherch\w*|attrap\w*|capture\w*|croiser)\b/;
// chaque règle : un test sur le texte normalisé de la question (ms = mots), un tout petit indice général et VRAI (jamais un lieu, jamais une solution)
var A_DECOUVRIR = [
  { id: "code", indice: "Les codes et les mots de passe se découvrent en jouant.",
    test: function (b) { return /\bcode (secret|de la galerie|du coffre|de la porte|du cadenas|de la serrure)\b|\b(galeries?|coffres?|portes?|cadenas|serrures?) .*\b(code|mot de passe)\b|\b(code|mot de passe) .*\b(galeries?|coffres?|cadenas|serrures?)\b|\bcode secret\b/.test(b); } },
  { id: "enigme", indice: "Prends ton temps, observe bien, et ose essayer : se tromper ne coûte rien.",
    test: function (b) { return (/\b(enigmes?|devinettes?|puzzles?|mysteres?)\b/.test(b) && /\b(solution|soluces?|reponse|resoudre|resous|resolu\w*|trouver|deviner|indice|aide|astuce|comment|ou)\b/.test(b)) || /\b(solutions?|soluces?|triche\w*|cheats?)\b/.test(b); } },
  { id: "tresor", indice: "Explore partout, même les coins qui te semblent vides.",
    test: function (b) { return /\b(tresors?|coffres?|coffrets?|cachettes?|objets? (caches?|secrets?|rares?)|pieces? (cachees?|secretes?)|butin)\b/.test(b) && /\b(ou|emplacement|position|situe\w*|coordonnees|cache\w*|planque\w*|enterre\w*|trouv\w*|chercher|cherche|se trouve)\b/.test(b) && !/\bcarte au tresor\b.*\b(sert|quoi|comment|touche)\b|\b(sert|quoi|touche)\b.*\bcarte au tresor\b/.test(b); } },
  { id: "creature-cachee", indice: "Observe bien chaque zone, et prends le temps d'explorer.",
    test: function (b) { return /\b(creatures?|monstres?|betes?|animaux|animal|pokemon|familles?)\b.{0,25}\b(cachee?s?|secret\w*|mysterieu\w*|inconnue?s?)\b|\b(cachee?s?|secret\w*|mysterieu\w*)\b.{0,25}\b(creatures?|monstres?|betes?|animal|animaux)\b/.test(b); } },
  { id: "secret", indice: "Les secrets se trouvent en explorant, en regardant partout et en parlant aux gens.",
    test: function (b, ctx) { return !ctx.creature && /\b(secrets?|secretes?|cachee?s?|mysterieu\w*)\b/.test(b) && /\b(passages?|portes?|salles?|endroits?|lieux?|grottes?|zones?|niveaux?|missions?|objets?|bonus|trucs?|astuces?|surprises?)\b/.test(b) && /\b(ou|quel|quels|quelle|quelles|trouver|liste|tous|toutes|dis|dire|donne|montre|comment|explique|c est quoi)\b/.test(b); } },
  { id: "fin", indice: "Continue ton aventure, tu verras bien ce qui t'attend !",
    test: function (b) { return /\b(la fin|fin) (du jeu|de l histoire|de l aventure|secrete|cachee|finale|de zoomiko)\b|\bcomment (ca|le jeu|l histoire|l aventure) (se )?(finit|termine|fini|fin)\b|\b(surprises?|spoilers?|spoil)\b|\bque se passe t il (a la fin|apres la fin)\b|\bqu est ce (qu il y a|qui se passe) (a la fin|apres la fin)\b|\bderniere? (surprise|mystere|secret)\b/.test(b); } },
  { id: "defi", indice: "Regarde l'élément de ton adversaire : un élément fort contre lui fait des dégâts doublés.",
    test: function (b) {
      var gardiens = /\b(gardiens?|boss|colossal\w*|tournoi|defis?|rival|champion|arene|ligue|rivetin|engrenot|titanor|colossium)\b/;
      var coup = /\b(coup par coup|etape par etape|tour par tour|pas a pas|dans quel ordre|quels? coups|quelles? attaques|quelle strategie|quelle tactique|strategies?|tactiques?)\b/;
      var battre = /\b(battre|vaincre|bat|bats|gagner contre|gagne contre|reussir|passer)\b/;
      return (coup.test(b) && (battre.test(b) || gardiens.test(b)) && !/\b(apprend\w*|niveau)\b/.test(b)) ||
             (battre.test(b) && /\b(gardiens?|boss|colossal\w*|tournoi|rival|champion|rivetin|engrenot|titanor|colossium)\b/.test(b) && !/\b(medailles?|conditions?|quand|apres|avant|combien)\b/.test(b)) ||
             (battre.test(b) && /\bdefis?\b/.test(b) && /\b(precis|ce defi|le defi|un defi|defi (plante|eau|feu|terre|air|pierre|metal|glace|electrique))\b/.test(b)); } }
];
function aDecouvrir(brut, res, R) {
  var citees = R._creatures_citees(mots(brut));
  var ctx = { creature: citees.length > 0 || res.fiches.some(function (i) { var f = R.par_id.get(i); return f && f.type === "creature"; }) };
  for (var i = 0; i < A_DECOUVRIR.length; i++) if (A_DECOUVRIR[i].test(brut, ctx)) return A_DECOUVRIR[i];
  // une créature rare, majestueuse ou colossale : où on la croise exactement, ça se découvre
  if (ctx.creature && LOC.test(brut)) {
    var cs = citees.concat(res.fiches.map(function (i) { return R.par_id.get(i); }).filter(Boolean));
    for (var k = 0; k < cs.length; k++) {
      var f = cs[k];
      if (f && f.type === "creature" && f.facettes && f.facettes.rang) return { id: "rare", indice: "Les cr\u00e9atures rares se croisent rarement : prom\u00e8ne-toi longtemps et sois patient." };
    }
  }
  if (/\b(creatures?|betes?|animaux|monstres?)\b.*\b(rares?|majestueux|majestueuses|colossaux|colossal)\b|\b(rares?|majestueux|majestueuses|colossaux|colossal)\b.*\b(creatures?|betes?|animaux|monstres?)\b/.test(brut) && /\b(emplacement|position|coordonnees|exactement|precis\w*|endroit exact)\b/.test(brut))
    return { id: "rare", indice: "Les créatures rares se croisent rarement : promène-toi longtemps et sois patient." };
  return null;
}

// =====================================================================================================================
// 3. LES LIEUX (bouton « Positionner »)
// =====================================================================================================================
function lieuxDuMonde(l) {
  var m = null; try { m = typeof monde !== "undefined" ? monde : null; } catch (e) { m = null; }
  if (!m) return null;
  var zn = null; try { zn = typeof ZONES !== "undefined" ? ZONES : null; } catch (e) { zn = null; }
  var liste = [], autre = l && l !== "fr";
  function nomDe(fr) { if (!autre) return fr; try { return typeof tr === "function" ? tr(fr) : fr; } catch (e) { return fr; } }
  function coeurDe(nom) { var c = norm(nom); return autre ? c.replace(LG_ARTICLES, "") : c; }
  (m.villages || []).forEach(function (v) {
    if (!isFinite(v.x) || !isFinite(v.z)) return;
    var nom = nomDe(v.nom);
    liste.push({ type: "village", nom: nom.charAt(0).toUpperCase() + nom.slice(1), cle: autre ? coeurDe(nom) : norm(v.nom), x: v.x, z: v.z });
  });
  (m.zones || []).forEach(function (z, i) {
    if (!z || !z.centre || !isFinite(z.centre.x)) return;
    var nom = nomDe(zn && zn[i] ? String(zn[i]) : ("La zone " + z.nom));
    var coeur = autre ? coeurDe(nom) : norm(nom).replace(/^(le|la|les|l) /, "");
    liste.push({ type: "zone", nom: nom, cle: coeur, x: z.centre.x, z: z.centre.z });
  });
  return { monde: m, liste: liste };
}
function lieuxDeLaReponse(res, brut, R) {
  if (res.genre !== "fait") return [];
  var L = lieuxDuMonde();
  if (!L) return [];
  var fiches = res.fiches.map(function (i) { return R.par_id.get(i); }).filter(Boolean);
  var surLieu = fiches.some(function (f) { return f.type === "zone" || f.type === "village"; });
  var intention = /\b(ou|trouv\w*|habit\w*|vit|vivent|situe\w*|aller|chemin|direction|endroit|lieu|zone|rencontr\w*|apparai\w*|attrap\w*|capture\w*|position\w*|emplacement|repere|carte)\b/.test(brut);
  if (!surLieu && !intention) return [];
  var texte = " " + norm(res.reponse) + " ", trouves = [];
  // les villages d'abord (« village du pré » contient « pré » : on les enlève du texte avant de chercher les zones)
  var ordre = L.liste.filter(function (l) { return l.type === "village"; }).concat(L.liste.filter(function (l) { return l.type === "zone"; }));
  ordre.forEach(function (l) {
    var i = texte.indexOf(" " + l.cle + " ");
    if (i >= 0) { trouves.push({ pos: i, lieu: l }); texte = texte.split(" " + l.cle + " ").join("  " + new Array(l.cle.length + 1).join("_") + "  "); }
  });
  trouves.sort(function (a, b) { return a.pos - b.pos; });
  // la fiche d'une zone ou d'un village : seul ce lieu-là (pas ceux qu'elle cite en passant)
  var titre = fiches.length && (fiches[0].type === "zone" || fiches[0].type === "village") ? " " + norm(fiches[0].titre) + " " : null;
  if (titre) { var propre = trouves.filter(function (t) { return titre.indexOf(" " + t.lieu.cle + " ") >= 0; }); if (propre.length) trouves = propre.slice(0, 1); }
  // la créature d'une famille rare ou la fiche d'un gardien : jamais de repère (c'est à découvrir)
  if (fiches.some(function (f) { return f.type === "creature" && f.facettes && f.facettes.rang; })) return [];
  if (trouves.length > 3) return [];
  return trouves.map(function (t) { return { type: t.lieu.type, nom: t.lieu.nom, x: t.lieu.x, z: t.lieu.z }; });
}

function langueDuJeu() { var c = null; try { c = window.LANGUE && LANGUE.code; } catch (e) { c = null; } return c === "en" || c === "es" || c === "pt" ? c : "fr"; }
function langueDeLaQuestion(q) {
  var g = langueDuJeu(), l = lgDetecter(q, g);
  if (l === "fr" ? !window.AIDE_IA_DONNEES : !lgPack(l)) l = (g === "fr" ? !!window.AIDE_IA_DONNEES : !!lgPack(g)) ? g : (lgPack("en") ? "en" : "fr");
  return l;
}
API.langueDeLaQuestion = langueDeLaQuestion;
API.repondre = function (question) {
  var l = langueDeLaQuestion(question);
  if (l !== "fr") return repondreLg(question, l);
  var R = initialiser(), t0 = (typeof performance !== "undefined" ? performance.now() : Date.now());
  var q = R._synonymes(R._enfant(marcheMagasin(tronquer(question))));
  var res = R.repondre(question), brut = norm(q), sortie;
  var d = aDecouvrir(brut, res, R);
  if (d) sortie = { reponse: MSG_SEUL + " " + d.indice, genre: "trouve-seul", fiches: [], trouveSeul: true, lieux: [] };
  else sortie = { reponse: res.reponse, genre: res.genre, fiches: res.fiches, trouveSeul: false, lieux: lieuxDeLaReponse(res, brut, R) };
  sortie.ms = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0;
  return sortie;
};

// =====================================================================================================================
// 1b. LES AUTRES LANGUES (anglais, espagnol, portugais) — Codeur 453
//     Même idée que le répondeur français (fiches + questions-exemples + ressemblance), mais fabriquée à la main pour chaque langue :
//     aide-ia-donnees-en|es|pt.js (+ aide-ia-donnees-creatures.js, commun). Règle d'or : jamais de réponse fausse, « je ne sais pas » vaut mieux.
// =====================================================================================================================
var LGS = {};   // les langues prêtes
var LG_FR_DETECT = "le la les des du de un une est sont que qui quoi comment ou pourquoi quand combien je tu mon ma mes pour dans sur avec et il elle on ce cette ces peux peut faire fait quel quelle quelles quels moi toi nous vous pas ne".split(" ");
function lgPack(l) { return window.AIDE_IA_LG && window.AIDE_IA_LG[l] && window.AIDE_IA_CREA ? window.AIDE_IA_LG[l] : null; }
function lgFmt(t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
function lgMotsNorm(s) { return norm(String(s).replace(/['’`]/g, "")); }

function lgInit(l) {
  if (LGS[l]) return LGS[l];
  var pk = lgPack(l);
  if (!pk) return null;
  var T = pk.T, P = { l: l, pk: pk, T: T, M: pk.M };
  function ens(a) { var s = new Set(); (a || []).forEach(function (w) { s.add(lgMotsNorm(w)); }); return s; }
  function tab(o) { var m = new Map(); for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) m.set(lgMotsNorm(k), lgMotsNorm(o[k])); return m; }
  P.stop = ens(T.stop.concat(["s", "t", "d", "ll", "re", "ve", "m"]));
  ens(T.intention).forEach(function (w) { P.stop.delete(w); });   // les mots d'intention (où, pourquoi, combien...) comptent dans la ressemblance
  P.libres = ens(T.libres); P.commun = ens(T.commun); P.cues = ens(T.cues);
  P.syn = tab(T.syn); P.enf = tab(T.enfant);
  P.synre = T.syn_re.map(function (p) { return { re: new RegExp(p[0], "g"), r: p[1] }; });
  P.suf = T.suffixes;
  P.cache = new Map();
  P.stem = function (w) {
    var c = P.cache.get(w); if (c !== undefined) return c;
    var x = estChiffres(w) ? w : w.replace(/(.)\1+/gu, "$1");
    for (var i = 0; i < 2; i++) for (var j = 0; j < P.suf.length; j++) {
      var sf = P.suf[j];
      if (x.length - sf.length >= 4 && x.endsWith(sf)) { x = x.slice(0, x.length - sf.length); break; }
    }
    P.cache.set(w, x); return x;
  };
  P.libresS = new Set(Array.from(P.libres).map(P.stem)); P.communS = new Set(Array.from(P.commun).map(P.stem)); P.stopS = new Set(Array.from(P.stop).map(P.stem));
  ["hors", "nsp"].forEach(function (k) { P[k] = T[k].map(function (s) { return new RegExp(s); }); });
  ["where", "howmany", "why", "lieux", "raison", "qui", "langueq", "neg", "ennui", "content", "loc", "rare", "quefaire"].forEach(function (k) { P["re_" + k] = new RegExp(T[k]); });
  P.dec = {}; for (var k in T.decouvrir) P.dec[k] = new RegExp(T.decouvrir[k]);
  P.salut = ens(T.salut); P.merci = ens(T.merci); P.bye = T.bye.map(lgMotsNorm);
  P.actions = T.actions;
  P.fac = T.facettes;
  P.fiche = new Map(); pk.fiches.forEach(function (f) { P.fiche.set(f.i, f); });
  // les créatures
  var CR = window.AIDE_IA_CREA; P.cr = new Map(); P.noms = [];
  CR.R.forEach(function (r) { var k = norm(r[0]); P.cr.set(k, r); P.noms.push(k); });
  P.gardiens = new Map(); pk.fiches.forEach(function (f) { if (f.y === "gardien") P.gardiens.set(norm(f.cible || ""), f); });
  // la ressemblance
  P.mu = function (texte) {
    var out = [], ws = mots(P.nettoyer(texte));
    ws.forEach(function (w) { if (P.stop.has(w) && !estChiffres(w)) return; if (P.syn.has(w)) w = P.syn.get(w); out.push(P.stem(w)); });
    return out;
  };
  P.nettoyer = function (q) {
    var s = lgMotsNorm(q), ws = s ? s.split(" ") : [], o = [];
    ws.forEach(function (w) { o.push(P.enf.has(w) ? P.enf.get(w) : w); });
    s = o.join(" ").replace(/\s+/g, " ").trim();
    P.synre.forEach(function (p) { s = s.replace(p.re, p.r); });
    return s;
  };
  P.traits = function (texte) {
    var ms = P.mu(texte), tr = new Map();
    function aj(k, v) { tr.set(k, (tr.get(k) || 0) + v); }
    ms.forEach(function (w) { aj("m:" + w, 1.0); if (w.length >= 4) { var p = "^" + w + "$"; for (var i = 0; i < p.length - 2; i++) aj("c:" + p.slice(i, i + 3), 0.35); } });
    for (var i = 0; i < ms.length - 1; i++) tr.set("p:" + ms[i] + "_" + ms[i + 1], 1.0);
    return tr;
  };
  var brut = [], df = new Map();
  Object.keys(pk.ex).forEach(function (fid) { pk.ex[fid].forEach(function (q) { var t = P.traits(q); brut.push([fid, t]); t.forEach(function (c, k) { df.set(k, (df.get(k) || 0) + 1); }); }); });
  var n = brut.length; P.idf = new Map(); df.forEach(function (c, k) { P.idf.set(k, Math.log(1 + n / c)); }); P.idf0 = Math.log(1 + n);
  P.vec = function (tr) {
    var v = new Map(), som = 0;
    tr.forEach(function (c, k) { v.set(k, c * (P.idf.has(k) ? P.idf.get(k) : P.idf0)); });
    v.forEach(function (x) { som += x * x; });
    var no = Math.sqrt(som) || 1, out = new Map(); v.forEach(function (x, k) { out.set(k, x / no); }); return out;
  };
  P.docs = []; P.index = new Map();
  brut.forEach(function (b) { var v = P.vec(b[1]), k = P.docs.length; P.docs.push(b[0]); v.forEach(function (w, t) { var l2 = P.index.get(t); if (!l2) { l2 = []; P.index.set(t, l2); } l2.push([k, w]); }); });
  P.vocab = new Map(); P.vocabTout = new Set();
  pk.fiches.forEach(function (f) {
    var s = new Set();
    (pk.ex[f.i] || []).concat([f.x, f.t]).forEach(function (q) { P.mu(q).forEach(function (w) { s.add(w); P.vocabTout.add(w); }); });
    P.vocab.set(f.i, s);
  });
  // fiches « nommées » (zone, village, médaille...) : la question doit contenir un mot qui les distingue des autres
  var NOMMEES = { zone: 1, village: 1, medaille: 1, trophee: 1, echoppe: 1, element: 1, gardien: 1, monde: 1 }, cptNom = new Map();
  P.nomS = new Map();
  pk.fiches.forEach(function (f) {
    if (!NOMMEES[f.y]) return;
    var s = new Set(P.mu((f.n || []).join(" ") + " " + f.t)); P.nomS.set(f.i, s);
    s.forEach(function (w) { cptNom.set(w, (cptNom.get(w) || 0) + 1); });
  });
  P.nomOk = function (fid, mus) {
    var s = P.nomS.get(fid); if (!s) return null;   // null : pas une fiche nommée
    var arr = null;
    for (var i = 0; i < mus.length; i++) {
      var w = mus[i];
      if (s.has(w) && (cptNom.get(w) || 0) < 3) return true;
      if (w.length >= 5) { if (!arr) arr = Array.from(s).filter(function (x) { return (cptNom.get(x) || 0) < 3; }); if (procheMots(w, arr, 1, 0.86).length) return true; }
    }
    return false;
  };
  P.classer = function (q) {
    var tr = P.traits(q); if (!tr.size) return [];
    var v = P.vec(tr), sd = new Map();
    v.forEach(function (w, t) { var l2 = P.index.get(t); if (l2) l2.forEach(function (p) { sd.set(p[0], (sd.get(p[0]) || 0) + w * p[1]); }); });
    var pf = new Map();
    sd.forEach(function (s, k) { var fid = P.docs[k], l2 = pf.get(fid); if (!l2) { l2 = []; pf.set(fid, l2); } l2.push(s); });
    var res = [];
    pf.forEach(function (ls, fid) { ls.sort(function (a, b) { return b - a; }); res.push([ls[0] + (ls.length > 1 ? 0.1 * ls[1] : 0), fid]); });
    res.sort(function (a, b) { return a[0] !== b[0] ? b[0] - a[0] : (a[1] < b[1] ? 1 : -1); });
    return res;
  };
  LGS[l] = P; return P;
}

// ---- les créatures : on recompose les phrases à partir des cases et des gabarits de la langue
function lgCreature(P, r, facette) {
  var C = P.pk.G, CR = P.pk.CR, E = P.pk.E, n = r[0], tri = window.AIDE_IA_CREA.F[r[3]];
  function el() { return r[2].length === 1 ? lgFmt(C.el1, { n: n, e: E[r[2][0]] || r[2][0] }) : lgFmt(C.el2, { n: n, a: E[r[2][0]] || r[2][0], b: E[r[2][1]] || r[2][1] }); }
  function evo() {
    var s;
    if (tri.length) {
      var ps = tri.map(function (t) { return lgFmt(C.evo1, { x: t[0], y: t[1], l: t[2] }); });
      s = (r[6] ? C.fam + ps.join(C.sep) : ps[0]) + ".";
    } else s = r[4] ? lgFmt(C.last, { n: n }) : lgFmt(C.noevo, { n: n });
    if (r[4]) s += " " + lgFmt(C.vient, { n: n, p: r[4] });
    if (tri.length && r[5]) s += " " + lgFmt(C.last, { n: n });
    return s;
  }
  function lieu() { return r[8] >= 0 ? lgFmt(C.lieu, { n: n, h: CR.H[r[8]] }) : null; }
  function rang() { return r[14] ? lgFmt(C["rang" + r[14]], { n: n }) : null; }
  switch (facette) {
    case "element": return el();
    case "evolution": return evo();
    case "lieu": return lieu();
    case "mange": return r[9] >= 0 ? lgFmt(C.mange, { n: n, g: CR.G[r[9]] }) : null;
    case "anecdote": return r[10] >= 0 ? lgFmt(C.anec, { n: n, a: CR.A[r[10]] }) : null;
    case "apparence": return lgFmt(C.app, { n: n, p: CR.P[r[11]] });
    case "attaques": return lgFmt(C.att, { n: n, l: r[12].map(function (a) { return lgFmt(C.attitem, { a: CR.AT[a[0]], l: a[1] }); }).join(", ") }) + ".";
    case "stats": return lgFmt(C.stats, { n: n, pv: r[13][0], at: r[13][1], df: r[13][2], vi: r[13][3] });
    case "rang": return rang();
    default: return null;
  }
}
function lgCreatureTexte(P, r, gard) {
  var p = [lgCreature(P, r, "element"), r[8] >= 0 ? lgCreature(P, r, "lieu") : (gard ? gard.x : null), lgCreature(P, r, "evolution"), lgCreature(P, r, "rang")];
  return p.filter(Boolean).join(" ");
}
var LG_PRIO = ["lieu", "evolution", "attaques", "stats", "mange", "anecdote", "apparence", "element", "rang", "gardien"];
function lgFacette(P, ws, brut) {
  for (var i = 0; i < LG_PRIO.length; i++) {
    var roots = P.fac[LG_PRIO[i]] || [];
    for (var j = 0; j < ws.length; j++) for (var k = 0; k < roots.length; k++) if (ws[j].indexOf(roots[k]) === 0) return LG_PRIO[i];
    if (LG_PRIO[i] === "lieu" && P.re_where.test(brut)) return "lieu";
  }
  return null;
}
function lgCreaturesCitees(P, ws) {
  var out = [];
  ws.forEach(function (w) {
    if (P.cr.has(w)) { out.push(P.cr.get(w)); return; }
    if (w.length >= 6 && !P.vocabTout.has(P.stem(w)) && !P.stop.has(w) && !P.syn.has(w)) {
      var m = procheMots(w, P.noms, 1, 0.86);
      if (m.length) out.push(P.cr.get(m[0]));
    }
  });
  return out;
}

// ---- la réponse
function lgRes(P, texte, genre, fiches) { return { reponse: texte, genre: genre, fiches: fiches || [] }; }
function lgSeul(P, id) { return { reponse: P.M.seul + " " + P.M.indices[id], genre: "trouve-seul", fiches: [], trouveSeul: true }; }
function lgRepondre(question, l) {
  var P = lgInit(l);
  if (!P) return null;
  var q0 = String(question || "").trim().slice(0, 300), n = P.nettoyer(q0), ws = n ? n.split(" ") : [], M = P.M;
  if (!ws.length) return lgRes(P, M.hors, "hors");
  var cue = ws.some(function (w) { return P.cues.has(w) || P.cues.has(P.syn.get(w) || w); });
  // politesse
  if (ws.length <= 5 && ws.some(function (w) { return P.merci.has(w); })) return lgRes(P, M.merci, "politesse");
  if (ws.length <= 4 && P.bye.some(function (b) { return n === b || n.indexOf(b + " ") === 0; })) return lgRes(P, M.bye, "politesse");
  if (ws.length <= 4 && P.salut.has(ws[0]) && !cue) return lgRes(P, M.salut, "politesse");
  if (ws.length <= 3 && ws.length >= 2 && P.salut.has(ws[0] + " " + ws[1])) return lgRes(P, M.salut, "politesse");
  if (P.re_qui.test(n)) return lgRes(P, M.qui, "moi");
  if (P.re_langueq.test(n)) return lgRes(P, M.langue, "moi");
  var f;
  if (P.re_neg.test(n) && (f = P.fiche.get("encourager"))) return lgRes(P, f.x, "fait", [f.i]);
  if (P.re_ennui.test(n) && (f = P.fiche.get("ennui"))) return lgRes(P, f.x, "fait", [f.i]);
  if (P.re_content.test(n) && (f = P.fiche.get("content"))) return lgRes(P, f.x, "fait", [f.i]);
  if (ws.length <= 9 && P.re_quefaire.test(n) && (f = P.fiche.get("que-faire"))) return lgRes(P, f.x, "fait", [f.i]);   // « je ne sais pas quoi faire (après) » : pas la fiche « Après le Tournoi »
  for (var i = 0; i < P.hors.length; i++) if (P.hors[i].test(n)) return lgRes(P, M.hors, "hors");
  for (i = 0; i < P.nsp.length; i++) if (P.nsp[i].test(n)) return lgRes(P, M.nsp, "ne-sait-pas");
  // les créatures
  var cits = lgCreaturesCitees(P, ws);
  var ctxCreature = cits.length > 0;
  var ordre = ["code", "enigme", "tresor", "cachee", "secret", "fin", "defi"], ids = { cachee: "cachee" };
  for (i = 0; i < ordre.length; i++) { var k = ordre[i]; if (k === "secret" && ctxCreature) continue; if (P.dec[k] && P.dec[k].test(n)) return lgSeul(P, k); }
  if (!ctxCreature && P.re_rare.test(n) && P.re_loc.test(n) && /\b(creature|creatura|criatura|monster|monstro|monstruo|animal)/.test(n)) return lgSeul(P, "rare");
  if (cits.length) {
    var r = cits[0], fa = lgFacette(P, ws, n), gard = P.gardiens.get(norm(r[0])) || null;
    if (r[14] && (fa === "lieu" || P.re_loc.test(n)) ) return lgSeul(P, "rare");
    if (r[7] && gard && (fa === "lieu" || fa === "gardien" || !fa || (fa === "evolution" && (r[0] === "Titanor" || r[0] === "Colossium")))) return lgRes(P, gard.x, "fait", [gard.i]);
    var t = fa && fa !== "gardien" ? lgCreature(P, r, fa) : (fa ? null : lgCreatureTexte(P, r, gard));
    if (fa === "gardien" && gard) t = gard.x;
    if (t) return lgRes(P, t, "fait", ["creature-" + norm(r[0]).replace(/ /g, "-")]);
    return lgRes(P, M.nsp, "ne-sait-pas");
  }
  // « que fait la touche COURIR » : une question qui nomme une touche et une action (et rien d'autre) va à la fiche de cette touche
  var musT = P.mu(q0), motsTouche = new Set((P.T.toucheswords || []).map(function (w) { return P.stem(lgMotsNorm(w)); }));
  if (musT.some(function (w) { return motsTouche.has(w); })) {
    var restT = musT.filter(function (w) { return !motsTouche.has(w); }), viseT = null;
    P.pk.fiches.forEach(function (fi2) {
      if (viseT || fi2.y !== "touche" || fi2.i.indexOf("touche-") !== 0) return;
      var act = P.mu(fi2.t.replace(/^[^:]+:\s*/, "").replace(/\s*\(.*$/, ""));
      if (act.length && restT.length && restT.every(function (w) { return act.indexOf(w) >= 0; }) && act.every(function (w) { return restT.indexOf(w) >= 0; })) viseT = fi2;
    });
    if (viseT) return lgRes(P, viseT.x, "fait", [viseT.i]);
  }
  // la ressemblance avec les questions-exemples
  var cl = P.classer(q0), musq = P.mu(q0);
  cl = cl.slice(0, 8).filter(function (c) { return P.nomOk(c[1], musq) !== false; });
  for (i = 1; i < cl.length && i < 4; i++) if (P.nomOk(cl[i][1], musq) === true && P.nomOk(cl[0][1], musq) !== true && cl[i][0] >= 0.85 * cl[0][0]) { var tmp = cl[i]; cl.splice(i, 1); cl.unshift(tmp); break; }
  // les candidats presque à égalité : on garde celui dont le vocabulaire explique le plus de mots de la question
  function couverture(fid) {
    var voc = P.vocab.get(fid), tot = 0, bon = 0;
    musq.forEach(function (w) { if (estChiffres(w) || w.length < 3 || P.libresS.has(w) || P.communS.has(w)) return; tot++; if (voc.has(w)) bon++; });
    return tot ? bon / tot : 0;
  }
  var departage = false;
  if (cl.length > 1 && cl[0][0] - cl[1][0] <= 0.06) {
    var proches = cl.filter(function (c) { return cl[0][0] - c[0] <= 0.06; }).slice(0, 3);
    proches.sort(function (x, y) { return couverture(y[1]) - couverture(x[1]) || y[0] - x[0]; });
    if (couverture(proches[0][1]) > couverture(proches[1][1]) + 0.2) { var gagn = proches[0]; cl = [gagn].concat(cl.filter(function (c) { return c[1] !== gagn[1]; })); departage = true; }
  }
  var res0 = cl.length ? cl[0] : null;
  if (res0) {
    var s0 = res0[0], fid = res0[1], fi = P.fiche.get(fid), second = cl.length > 1 ? cl[1][0] : 0;
    var ok = s0 >= 0.42 && (departage || s0 - second > 0.04 || s0 >= 0.8);
    if (ok && fi) {
      // chaque mot important de la question doit être connu de la fiche (un seul mot inconnu est toléré si la ressemblance est forte)
      var voc = P.vocab.get(fid), vocArr = null, inex = 0, expl = 0, mus = P.mu(q0);
      mus.forEach(function (w) {
        if (estChiffres(w) || w.length < 3 || P.libresS.has(w) || P.communS.has(w)) return;
        if (voc.has(w)) { expl++; return; }
        if (w.length >= 5) { if (!vocArr) vocArr = Array.from(voc); if (procheMots(w, vocArr, 1, 0.88).length) { expl++; return; } }
        inex++;
      });
      if (inex > 1 || (inex === 1 && !(s0 >= 0.7 && expl >= 2))) ok = false;
      var tn = " " + norm(fi.t + " " + fi.x) + " ";
      if (ok && P.re_howmany.test(n) && !/[0-9]/.test(fi.x)) ok = false;
      if (ok && P.re_where.test(n) && !P.re_lieux.test(norm(fi.x)) && fi.y !== "zone" && fi.y !== "village") ok = false;
      if (ok) P.actions.forEach(function (a) {
        if (!ok) return;
        var qa = ws.some(function (w) { return a[0].some(function (rt) { return w.indexOf(rt) === 0; }); });
        if (qa && !a[1].some(function (rt) { return tn.indexOf(" " + rt) >= 0; })) ok = false;
      });
      if (ok) return lgRes(P, fi.x, "fait", [fid]);
    }
  }
  return cue ? lgRes(P, M.nsp, "ne-sait-pas") : lgRes(P, M.hors, "hors");
}

// ---- la langue de la question : celle du jeu, sauf si elle est nettement une autre des 4
var LG_DETECT = null;
function lgDetecter(question, defaut) {
  {
    LG_DETECT = { fr: LG_FR_DETECT };
    ["en", "es", "pt"].forEach(function (l) { var pk = window.AIDE_IA_LG && window.AIDE_IA_LG[l]; if (pk) LG_DETECT[l] = pk.T.detect; });
  }
  var t = lgMotsNorm(question), ws = t ? t.split(" ") : [];
  if (ws.length < 3) return defaut;
  var langs = Object.keys(LG_DETECT), compte = {}, nb = {};
  langs.forEach(function (l) { LG_DETECT[l].forEach(function (w) { nb[w] = (nb[w] || 0) + 1; }); compte[l] = 0; });
  ws.forEach(function (w) { langs.forEach(function (l) { if (LG_DETECT[l].indexOf(w) >= 0 && nb[w] === 1) compte[l]++; }); });
  var tri = langs.slice().sort(function (a, b) { return compte[b] - compte[a]; });
  if (compte[tri[0]] >= 2 && compte[tri[0]] >= (compte[tri[1]] || 0) + 2 && compte[tri[0]] > (compte[defaut] || 0)) return tri[0];
  return defaut;
}
API.repondreLg = function (q, l) { var r = lgRepondre(q, l); return r; };
API._lg = { init: lgInit, creature: lgCreature, detecter: lgDetecter };


function repondreLg(question, l) {
  var t0 = (typeof performance !== "undefined" ? performance.now() : Date.now());
  var res = lgRepondre(question, l), sortie;
  if (res.trouveSeul) sortie = { reponse: res.reponse, genre: "trouve-seul", fiches: [], trouveSeul: true, lieux: [] };
  else sortie = { reponse: res.reponse, genre: res.genre, fiches: res.fiches, trouveSeul: false, lieux: lieuxLg(res, lgInit(l).nettoyer(question), l) };
  sortie.langue = l;
  sortie.ms = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0;
  return sortie;
}
var LG_ARTICLES = /^(the|el|la|los|las|o|a|os|as|un|una|um|uma) /;
function lieuxLg(res, brut, l) {
  if (res.genre !== "fait") return [];
  var Lw = lieuxDuMonde(l);
  if (!Lw) return [];
  var P = lgInit(l), fiches = res.fiches.map(function (i) { return P.fiche.get(i); }).filter(Boolean);
  var surLieu = fiches.some(function (f) { return f.y === "zone" || f.y === "village"; });
  if (!surLieu && !P.re_loc.test(brut) && !P.re_where.test(brut)) return [];
  var texte = " " + norm(res.reponse) + " ", trouves = [];
  var ordre = Lw.liste.filter(function (x) { return x.type === "village"; }).concat(Lw.liste.filter(function (x) { return x.type === "zone"; }));
  ordre.forEach(function (x) {
    var i = texte.indexOf(" " + x.cle + " ");
    if (i >= 0) { trouves.push({ pos: i, lieu: x }); texte = texte.split(" " + x.cle + " ").join("  " + new Array(x.cle.length + 1).join("_") + "  "); }
  });
  trouves.sort(function (a, b) { return a.pos - b.pos; });
  var titre = fiches.length && (fiches[0].y === "zone" || fiches[0].y === "village") ? " " + norm(fiches[0].t) + " " : null;
  if (titre) { var propre = trouves.filter(function (t) { return titre.indexOf(" " + t.lieu.cle + " ") >= 0; }); if (propre.length) trouves = propre.slice(0, 1); }
  if (fiches.some(function (f) { return f.y === "gardien"; })) return [];
  if (trouves.length > 3) return [];
  return trouves.map(function (t) { return { type: t.lieu.type, nom: t.lieu.nom, x: t.lieu.x, z: t.lieu.z }; });
}

if (typeof document === "undefined") return;   // les essais en ligne de commande (jsc) n'ont pas de page

// =====================================================================================================================
// 4. LE REPÈRE (colonne lumineuse dans le monde, mini-carte, grande carte, boussole)
// =====================================================================================================================
var repere = null;      // { x, z, nom, monde, groupe, ... }
var RAYON_ARRIVEE = 8;
function messageJeu(t) { try { if (typeof messageTemporaire === "function") { messageTemporaire(t, 4000); return; } } catch (e) { /* rien */ } }
function tt(fr) { try { return typeof tr === "function" ? tr(fr) : fr; } catch (e) { return fr; } }

function creerMarqueur(x, z) {
  var g = new THREE.Group(), y = 0;
  try { y = monde.hauteurSol(x, z) || 0; } catch (e) { y = 0; }
  g.position.set(x, y, z);
  var base = { transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending };
  var colonne = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 90, 20, 1, true), new THREE.MeshBasicMaterial(Object.assign({ color: 0xffd86a, opacity: 0.32 }, base)));
  colonne.position.y = 45; g.add(colonne);
  var coeur = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 90, 12, 1, true), new THREE.MeshBasicMaterial(Object.assign({ color: 0xffffff, opacity: 0.35 }, base)));
  coeur.position.y = 45; g.add(coeur);
  var anneau = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.2, 48), new THREE.MeshBasicMaterial(Object.assign({ color: 0xffe9a0, opacity: 0.55 }, base)));
  anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.35; g.add(anneau);
  var diamant = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.95, fog: false }));
  diamant.scale.set(1, 1.5, 1); diamant.position.y = 7; g.add(diamant);
  g.userData = { colonne: colonne, anneau: anneau, diamant: diamant };
  g.renderOrder = 5;
  return g;
}
function retirerMarqueur(g) {
  try { scene.remove(g); g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } catch (e) { /* rien */ }
}
function enleverRepere(message) {
  if (!repere) return;
  retirerMarqueur(repere.groupe);
  var cap = document.getElementById("aide-ia-cap"); if (cap) cap.style.display = "none";
  repere = null;
  if (message) messageJeu(message);
  majBoutons();
}
function poserRepere(l) {
  if (repere) retirerMarqueur(repere.groupe);
  var m = null; try { m = monde; } catch (e) { /* rien */ }
  var g = creerMarqueur(l.x, l.z);
  scene.add(g);
  repere = { x: l.x, z: l.z, nom: l.nom, monde: m, groupe: g, t0: performance.now() };
  messageJeu(tt("Repère posé. Suis la colonne lumineuse, la carte (M) ou la boussole."));
  demarrerBoucle();
}
var boucleOn = false;
function demarrerBoucle() { if (!boucleOn) { boucleOn = true; requestAnimationFrame(boucle); } }
function injecterAiguille() {
  var rose = document.getElementById("o-rose");
  if (!rose) return null;
  var c = document.getElementById("aide-ia-cap");
  if (!c) {
    c = document.createElementNS("http://www.w3.org/2000/svg", "g"); c.id = "aide-ia-cap";
    c.innerHTML = '<polygon points="28,3 33.5,14 22.5,14" fill="#12b5d8" stroke="#fff" stroke-width="1.2"/>';
    rose.appendChild(c);
  }
  return c;
}
function boucle(now) {
  if (!repere) { boucleOn = false; return; }
  try {
    var m = null; try { m = monde; } catch (e) { /* rien */ }
    if (m !== repere.monde) { enleverRepere(); boucleOn = false; return; }   // on a changé de monde
    var jp = joueur.position, dx = repere.x - jp.x, dz = repere.z - jp.z, d = Math.hypot(dx, dz);
    var u = repere.groupe.userData, t = (now - repere.t0) / 1000;
    u.diamant.rotation.y = t * 1.6; u.diamant.position.y = 7 + Math.sin(t * 2) * 0.5;
    u.colonne.material.opacity = 0.26 + 0.08 * Math.sin(t * 2.2);
    var s = 1 + 0.08 * Math.sin(t * 2.4); u.anneau.scale.set(s, s, 1);
    repere.groupe.visible = true;
    var cap = injecterAiguille();
    if (cap) { cap.style.display = ""; cap.setAttribute("transform", "rotate(" + ((((Math.atan2(dx, -dz)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) * 180 / Math.PI).toFixed(1) + " 28 28)"); }
    if (d < RAYON_ARRIVEE) { enleverRepere(tt("Tu es arrivé au repère !")); boucleOn = false; return; }
  } catch (e) { /* une image ratée n'arrête pas le jeu */ }
  requestAnimationFrame(boucle);
}
// sur les cartes : on se branche sur lieuxDessiner (comme monde-plus.js), appelé par la mini-carte et la grande carte
function dessinerRepere(g, versPx, r, avecLettre) {
  if (!repere) return;
  var q = versPx(repere.x, repere.z), t = (performance.now() - repere.t0) / 1000;
  g.save();
  if (q) {
    var p = 1 + 0.25 * Math.sin(t * 4);
    g.lineWidth = avecLettre ? 3 : 2; g.strokeStyle = "rgba(10,20,30,.9)"; g.fillStyle = "#ffd23a";
    g.beginPath(); g.arc(q[0], q[1], r * 1.9 * p, 0, 6.2832); g.stroke();
    g.strokeStyle = "#12b5d8"; g.lineWidth = avecLettre ? 2 : 1.4; g.beginPath(); g.arc(q[0], q[1], r * 1.9 * p, 0, 6.2832); g.stroke();
    g.fillStyle = "#ffd23a"; g.strokeStyle = "#102030"; g.lineWidth = avecLettre ? 2 : 1.5;
    g.beginPath(); g.moveTo(q[0], q[1] - r * 1.3); g.lineTo(q[0] + r * 0.9, q[1]); g.lineTo(q[0], q[1] + r * 1.3); g.lineTo(q[0] - r * 0.9, q[1]); g.closePath(); g.fill(); g.stroke();
    if (avecLettre) {
      g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(20,25,35,.9)";
      var txt = tt("Repère") + " : " + tt(repere.nom);
      g.strokeText(txt, q[0], q[1] + r * 2 + 18); g.fillStyle = "#fff6b0"; g.fillText(txt, q[0], q[1] + r * 2 + 18);
    }
  } else if (!avecLettre) {   // hors de la mini-carte : une flèche sur le bord, vers le repère
    var jp = joueur.position, lo = 0, hi = 1, c0 = versPx(jp.x, jp.z);
    if (c0) {
      for (var i = 0; i < 14; i++) { var mid = (lo + hi) / 2; if (versPx(jp.x + (repere.x - jp.x) * mid, jp.z + (repere.z - jp.z) * mid)) lo = mid; else hi = mid; }
      var e = versPx(jp.x + (repere.x - jp.x) * lo, jp.z + (repere.z - jp.z) * lo);
      if (e) {
        var a = Math.atan2(e[1] - c0[1], e[0] - c0[0]);
        g.translate(e[0], e[1]); g.rotate(a);
        g.fillStyle = "#ffd23a"; g.strokeStyle = "#102030"; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(r * 1.6, 0); g.lineTo(-r * 0.8, r * 1.1); g.lineTo(-r * 0.2, 0); g.lineTo(-r * 0.8, -r * 1.1); g.closePath(); g.fill(); g.stroke();
      }
    }
  }
  g.restore();
}
function brancherCartes() {
  if (typeof window.lieuxDessiner !== "function" || window.lieuxDessiner.aideIa) return;
  var o = window.lieuxDessiner;
  var f = function (g, versPx, r, avecLettre) { o.apply(this, arguments); try { dessinerRepere(g, versPx, r, avecLettre); } catch (e) { /* rien */ } };
  f.aideIa = true; window.lieuxDessiner = f;
}

// =====================================================================================================================
// 5. LA FENÊTRE « ? Pose une question »
// =====================================================================================================================
var fond = null, etatAvant = null, charge = "non", elQ = null, elCarte = null, elRep = null, elLieux = null, elNote = null, elEtat = null, elMoi = null, elRangee = null, elPos = null, btnDem = null;
var chargeRappels = [];
function css() {
  if (document.getElementById("aia-css")) return;
  var s = document.createElement("style"); s.id = "aia-css";
  s.textContent =
    "#aia-fond{position:fixed;inset:0;z-index:60;background:rgba(10,20,10,.62);display:flex;align-items:flex-start;justify-content:center;padding:10px;overflow:auto;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1f2a1f;-webkit-overflow-scrolling:touch}" +
    "#aia-boite{background:#fffdf4;border-radius:16px;padding:14px 16px 16px;width:100%;max-width:560px;margin:auto;box-shadow:0 8px 30px rgba(0,0,0,.45);box-sizing:border-box}" +
    "#aia-boite h2{margin:0 0 4px;font-size:22px}#aia-boite .aia-sous{margin:0 0 10px;font-size:14px;color:#52604c}" +
    "#aia-boite input{box-sizing:border-box;width:100%;min-height:48px;font:600 18px system-ui,sans-serif;border:3px solid #9bb88f;border-radius:12px;padding:8px 12px;background:#fff;color:#1f2a1f}" +
    "#aia-boite input:focus{outline:3px solid #e2b23a;border-color:#2f7a2b}" +
    ".aia-b{font:inherit;font-size:17px;font-weight:700;min-height:48px;padding:8px 16px;border:none;border-radius:12px;background:#e4ecd8;color:#1f2a1f;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25);touch-action:manipulation}" +
    ".aia-b:hover,.aia-b:focus-visible{outline:3px solid #2f7a2b}.aia-b.vert{background:#2f7a2b;color:#fff}.aia-b.or{background:#ffe27a}.aia-b:disabled{opacity:.5;cursor:default}" +
    ".aia-rang{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.aia-rang .aia-b{flex:1 1 auto}" +
    "#aia-moi{margin:10px 0 0;padding:8px 12px;background:#eef2ea;border-radius:10px;font-size:14px;color:#3a4a36}" +
    "#aia-rep{margin:10px 0 0;padding:12px 14px;background:#fff;border:3px solid #cfdcc3;border-radius:14px;font-size:18px;line-height:1.5;min-height:30px;white-space:pre-wrap}" +
    "#aia-rep.seul{background:#fff3c4;border-color:#d9b73f}#aia-note{margin:8px 0 0;padding:6px 10px;background:#e8f4fc;border-left:5px solid #3a86d8;border-radius:8px;font-size:14px}" +
    "#aia-etat{margin:10px 0 0;font-size:16px;color:#52604c}" +
    "@media (max-height:520px){#aia-boite{padding:8px 12px}#aia-boite h2{font-size:18px}#aia-rep{font-size:16px;margin-top:6px}.aia-sous{display:none}}";
  document.head.appendChild(s);
}
function el(tag, attrs, texte) {
  var e = document.createElement(tag);
  for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function chargerScript(src, cb) {
  var sc = document.createElement("script");
  sc.src = src; sc.charset = "utf-8";
  sc.onload = function () { cb(true); };
  sc.onerror = function () { cb(false); };
  document.head.appendChild(sc);
}
function chargerDonnees(cb) {
  if (window.AIDE_IA_DONNEES) { cb(true); return; }
  chargeRappels.push(cb);
  if (charge === "encours") return;
  charge = "encours";
  chargerScript("aide-ia-donnees.js", function (ok) { charge = ok ? "ok" : "non"; chargeRappels.splice(0).forEach(function (f) { f(ok); }); });
}
var chargeLg = {};
function chargerLangue(l, cb) {   // une langue autre que le français : ses fiches + les cases communes des créatures (chargées une seule fois chacune)
  if (lgPack(l)) { cb(true); return; }
  var e = chargeLg[l] || (chargeLg[l] = { etat: "non", rappels: [] });
  e.rappels.push(cb);
  if (e.etat === "encours") return;
  e.etat = "encours";
  function fin(ok) { e.etat = ok ? "ok" : "non"; e.rappels.splice(0).forEach(function (f) { f(ok); }); }
  function langue() { chargerScript("aide-ia-donnees-" + l + ".js", function (ok) { fin(ok && !!lgPack(l)); }); }
  if (window.AIDE_IA_CREA) langue(); else chargerScript("aide-ia-donnees-creatures.js", function (ok) { if (ok) langue(); else fin(false); });
}
function preparerLangue(l, cb) {   // charge ce qu'il faut pour répondre dans la langue l (le français : le répondeur d'origine)
  if (l !== "fr") { chargerLangue(l, function (ok) { if (!ok) { cb(false); return; } setTimeout(function () { try { lgInit(l); cb(true); } catch (e) { console.error("aide-ia :", e); cb(false); } }, 20); }); return; }
  preparer(cb);
}
function preparer(cb) {   // charge le fichier puis construit le répondeur (une seule fois), sans bloquer l'écran
  chargerDonnees(function (ok) {
    if (!ok) { cb(false); return; }
    if (repondeur) { cb(true); return; }
    setTimeout(function () { try { initialiser(); cb(true); } catch (e) { console.error("aide-ia :", e); cb(false); } }, 30);
  });
}
function ouvrir() {
  if (fond) return;
  var e = null; try { e = typeof etat === "undefined" ? null : etat; } catch (x) { e = null; }
  if (e !== null && e !== "pre") return;
  css();
  etatAvant = e;
  try { etat = "aide-ia"; } catch (x) { /* rien */ }
  try { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; } catch (x) { /* rien */ }
  fond = el("div", { id: "aia-fond" });
  var b = el("div", { id: "aia-boite", role: "dialog", "aria-modal": "true", "aria-labelledby": "aia-titre" });
  b.appendChild(el("h2", { id: "aia-titre" }, "? Pose une question"));
  b.appendChild(el("p", { "class": "aia-sous" }, "Une question à la fois : la suivante repart de zéro."));
  elQ = el("input", { type: "text", id: "aia-q", maxlength: "200", autocomplete: "off", autocapitalize: "sentences", spellcheck: "false", enterkeyhint: "send", placeholder: "Écris ta question ici", "aria-label": "Écris ta question ici" });
  b.appendChild(elQ);
  elEtat = el("div", { id: "aia-etat" }); b.appendChild(elEtat);
  elRangee = el("div", { "class": "aia-rang" });
  btnDem = el("button", { type: "button", "class": "aia-b vert" }, "Demander");
  btnDem.addEventListener("click", demander);
  elRangee.appendChild(btnDem);
  b.appendChild(elRangee);
  elCarte = el("div"); elCarte.style.display = "none";
  elMoi = el("div", { id: "aia-moi" }); elMoi.style.display = "none"; elMoi.setAttribute("data-no-tr", "");
  elCarte.appendChild(elMoi);
  elRep = el("div", { id: "aia-rep", role: "status", "aria-live": "polite", "data-no-tr": "" });
  elCarte.appendChild(elRep);
  elLieux = el("div", { "class": "aia-rang" }); elCarte.appendChild(elLieux);
  b.appendChild(elCarte);
  var pied = el("div", { "class": "aia-rang", id: "aia-pied" });
  elPos = el("button", { type: "button", "class": "aia-b" }, "Enlever le repère");
  elPos.addEventListener("click", function () { enleverRepere(); });
  pied.appendChild(elPos);
  var fer = el("button", { type: "button", "class": "aia-b" }, "Fermer");
  fer.addEventListener("click", fermer);
  pied.appendChild(fer);
  b.appendChild(pied);
  fond.appendChild(b);
  fond.addEventListener("pointerdown", function (ev) { if (ev.target === fond) fermer(); });
  document.body.appendChild(fond);
  window.addEventListener("keydown", touche, true);
  window.addEventListener("keyup", toucheHaut, true);
  elQ.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); demander(); } });
  majBoutons();
  // chargement paresseux
  var lj = langueDuJeu(), pret = lj === "fr" ? !!repondeur : (!!lgPack(lj) && !!LGS[lj]);
  if (!pret) {
    btnDem.disabled = true; elQ.disabled = true;
    elEtat.textContent = "Je prépare mes fiches…";
    preparerLangue(lj, function (ok) {
      if (!fond) return;
      elEtat.textContent = ok ? "" : "Je n'arrive pas à charger l'aide. Réessaie plus tard.";
      if (ok) { btnDem.disabled = false; elQ.disabled = false; focaliser(); }
    });
  } else focaliser();
}
function focaliser() { try { elQ.focus(); } catch (e) { /* rien */ } }
function majBoutons() { if (elPos) elPos.style.display = repere ? "" : "none"; }
function fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", touche, true);
  window.removeEventListener("keyup", toucheHaut, true);
  fond.remove(); fond = null; elQ = elCarte = elRep = elLieux = elNote = elEtat = elMoi = elRangee = elPos = btnDem = null;
  try { etat = etatAvant === null ? "pre" : etatAvant; } catch (e) { /* rien */ }
  try { if (typeof touches !== "undefined") for (var k in touches) touches[k] = false; } catch (e) { /* rien */ }
}
function toucheHaut(e) { if (fond && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) e.stopPropagation(); }
function touche(e) {
  if (!fond) return;
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); fermer(); }
}
function nouvelle() {   // tout s'efface : la question et la réponse précédentes
  elCarte.style.display = "none"; elRep.textContent = ""; elRep.className = ""; elLieux.textContent = ""; elMoi.textContent = ""; elMoi.style.display = "none";
  elQ.value = ""; elQ.style.display = ""; btnDem.style.display = ""; elEtat.textContent = "";
  document.querySelectorAll("#aia-boite .aia-nouvelle").forEach(function (b) { b.remove(); });
  focaliser();
}
function demander() {
  if (!fond || btnDem.disabled) return;
  var q = (elQ.value || "").trim();
  if (!q) { focaliser(); return; }
  var lq = null;
  try { lq = lgDetecter(q, langueDuJeu()); } catch (e) { lq = langueDuJeu(); }
  var pret = lq === "fr" ? !!repondeur : !!LGS[lq];
  if (pret) { afficher(q); return; }
  btnDem.disabled = true; elQ.disabled = true; elEtat.textContent = "Je prépare mes fiches…";
  preparerLangue(lq, function (ok) {   // la question est dans une autre langue que celle du jeu : on charge ses fiches (une seule fois)
    if (!fond) return;
    btnDem.disabled = false; elQ.disabled = false; elEtat.textContent = "";
    afficher(q);
  });
}
function afficher(q) {
  var r = API.repondre(q);
  API.dernierMs = r.ms;
  elMoi.textContent = q; elMoi.style.display = "";
  elRep.textContent = r.reponse; elRep.className = r.trouveSeul ? "seul" : "";
  elLieux.textContent = "";
  r.lieux.forEach(function (l) {
    var b = el("button", { type: "button", "class": "aia-b or aia-pos" });
    b.appendChild(el("span", null, "Positionner"));
    b.appendChild(document.createTextNode(" : "));
    b.appendChild(el("span", null, l.nom));
    b.addEventListener("click", function () { poserRepere(l); fermer(); });
    elLieux.appendChild(b);
  });
  var nq = el("button", { type: "button", "class": "aia-b vert aia-nouvelle" }, "Nouvelle question");
  nq.addEventListener("click", nouvelle);
  elQ.style.display = "none"; btnDem.style.display = "none"; elEtat.textContent = "";
  var pied = document.getElementById("aia-pied"); pied.insertBefore(nq, pied.firstChild);
  elCarte.style.display = "";
  try { elCarte.scrollIntoView({ block: "nearest" }); } catch (e) { /* rien */ }
  try { nq.focus(); } catch (e) { /* rien */ }
}

window.ouvrirAideIa = ouvrir;
window.fermerAideIa = fermer;
API.ouvrir = ouvrir; API.fermer = fermer; API.enleverRepere = enleverRepere; API.poserRepere = poserRepere;   // Codeur 451 : le guide (guide-compagnon.js) pose le repère de « Montre-moi »
API.etatRepere = function () { return repere ? { x: repere.x, z: repere.z, nom: repere.nom } : null; };

// la touche T (libre par défaut) ouvre la fenêtre, tant qu'elle n'est pas choisie pour autre chose dans les réglages
window.addEventListener("keydown", function (e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || String(e.key).toLowerCase() !== "t") return;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return;
  var cur = null; try { cur = typeof etat === "undefined" ? null : etat; } catch (x) { cur = null; }
  if (cur !== "pre") return;
  try { if (window.TOUCHES && TOUCHES.action("t")) return; } catch (x) { /* rien */ }
  ouvrir();
});
brancherCartes();

// ---- les textes de l'interface dans les 4 langues (le dictionnaire du jeu les traduit tout seul dans les fenêtres)
function langues() {
  if (!window.LANGUE) return;
  var fr = [
    "? Pose une question", "Une question à la fois : la suivante repart de zéro.", "Écris ta question ici", "Demander", "Nouvelle question", "Positionner",
    "Enlever le repère", "Fermer", "Je prépare mes fiches…", "Je n'arrive pas à charger l'aide. Réessaie plus tard.",
    "Repère posé. Suis la colonne lumineuse, la carte (M) ou la boussole.", "Tu es arrivé au repère !", "Repère"];
  var en = ["? Ask a question", "One question at a time: the next one starts from scratch.", "Type your question here", "Ask", "New question", "Set marker",
    "Remove the marker", "Close", "Getting my notes ready…", "I can't load the helper. Try again later.",
    "Marker set. Follow the glowing column, the map (M) or the compass.", "You have reached the marker!", "Marker"];
  var es = ["? Haz una pregunta", "Una pregunta cada vez: la siguiente empieza de cero.", "Escribe tu pregunta aquí", "Preguntar", "Nueva pregunta", "Marcar",
    "Quitar la marca", "Cerrar", "Preparando mis fichas…", "No consigo cargar la ayuda. Inténtalo más tarde.",
    "Marca puesta. Sigue la columna luminosa, el mapa (M) o la brújula.", "¡Has llegado a la marca!", "Marca"];
  var pt = ["? Faça uma pergunta", "Uma pergunta de cada vez: a próxima começa do zero.", "Escreva sua pergunta aqui", "Perguntar", "Nova pergunta", "Marcar",
    "Remover a marca", "Fechar", "Preparando minhas fichas…", "Não consigo carregar a ajuda. Tente de novo mais tarde.",
    "Marca colocada. Siga a coluna luminosa, o mapa (M) ou a bússola.", "Você chegou à marca!", "Marca"];
  function dico(l) { var o = {}; fr.forEach(function (k, i) { o[k] = l[i]; }); return o; }
  try { LANGUE.ajouter(dico(en)); if (LANGUE.ajouterEs) LANGUE.ajouterEs(dico(es)); if (LANGUE.ajouterPt) LANGUE.ajouterPt(dico(pt)); } catch (e) { /* rien */ }
}
langues();

})();
