// voix.js : lecture à voix haute (A-FAIRE section 26). Utilise seulement la synthèse vocale intégrée du navigateur
// (window.speechSynthesis) : rien à télécharger, aucun service en ligne.
// Réglages (menu.js) : reglages.voix (oui/non, non par défaut), reglages.voixVitesse ("lente" | "normale"), reglages.voixNom ("" = automatique).
// Interface : VOIX.dispo() (une voix française existe ?), VOIX.actif(), VOIX.lire(texte, {force}) (lit si le réglage est « oui » ; force = sur demande),
//   VOIX.arreter(), VOIX.nettoyer(texte), VOIX.voixFr(), VOIX.bouton(fonctionTexte) (bouton « 🔊 Écouter » ou null), VOIX.etat() (pour les tests).
// Une seule lecture à la fois (la nouvelle annule la précédente). Son coupé (touche N) : on ne lit rien. La musique baisse pendant la lecture.
var VOIX = (function () {
  var courante = null, baisse = false, id = 0, origine = null;

  function synth() { try { return typeof window !== "undefined" && window.speechSynthesis ? window.speechSynthesis : null; } catch (e) { return null; } }
  function reg() { try { return typeof reglages !== "undefined" ? reglages : {}; } catch (e) { return {}; } }
  function voixFr() {
    var s = synth(), l = [];
    try { l = s && s.getVoices ? Array.prototype.slice.call(s.getVoices() || []) : []; } catch (e) { l = []; }
    // Codeur 375 : en anglais (langue.js), on cherche une voix anglaise (en-US, en-GB d'abord) ; en français, rien ne change
    var en = false; try { en = !!(window.LANGUE && LANGUE.en && LANGUE.en()); } catch (e) { en = false; }
    var es = false; try { es = !!(window.LANGUE && LANGUE.es && LANGUE.es()); } catch (e) { es = false; }   // Codeur 415 : en espagnol, une voix es-* (es-ES d'abord)
    var pt = false; try { pt = !!(window.LANGUE && LANGUE.pt && LANGUE.pt()); } catch (e) { pt = false; }   // Codeur 428 : en portugais, une voix pt-* (pt-BR d'abord)
    var re = pt ? /^pt([-_]|$)/i : es ? /^es([-_]|$)/i : en ? /^en([-_]|$)/i : /^fr([-_]|$)/i, pref = pt ? /^pt[-_]br$/i : es ? /^es[-_]es$/i : en ? /^en[-_](us|gb)$/i : /^fr[-_]fr$/i;
    var fr = l.filter(function (v) { return v && re.test(String(v.lang || "")); });
    fr.sort(function (a, b) { return (pref.test(b.lang) ? 1 : 0) - (pref.test(a.lang) ? 1 : 0); });
    return fr;
  }
  function dispo() {
    try { return !!synth() && typeof SpeechSynthesisUtterance !== "undefined" && voixFr().length > 0; } catch (e) { return false; }
  }
  function actif() { return reg().voix === true && dispo(); }
  function sonCoupe() { try { return typeof SONS !== "undefined" && SONS && SONS._volumes && SONS._volumes().coupe === true; } catch (e) { return false; } }

  // texte propre pour la voix : pas d'emoji, pas de symboles lus bizarrement ; les nombres restent
  function nettoyer(t) {
    var s = String(t == null ? "" : t);
    s = s.replace(/<\/(p|li|div|h\d|tr)>/gi, ". ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, (window.LANGUE && LANGUE.pt && LANGUE.pt()) ? " e " : (window.LANGUE && LANGUE.es && LANGUE.es()) ? " y " : (window.LANGUE && LANGUE.en && LANGUE.en()) ? " and " : " et ");   // Codeur 375
    s = s.replace(/N°\s*/g, (window.LANGUE && LANGUE.pt && LANGUE.pt()) ? "número " : (window.LANGUE && LANGUE.es && LANGUE.es()) ? "número " : (window.LANGUE && LANGUE.en && LANGUE.en()) ? "number " : "numéro ");
    s = s.replace(/K\.-O\./g, "K.O.");
    s = s.replace(/[…]|\.{3,}/g, ". ");
    s = s.replace(/[·•|\/\\]/g, ", ");
    s = s.replace(/[–—]/g, ", ");
    s = s.replace(/\?{2,}/g, "quelque chose de secret");
    s = s.replace(/[«»"“”]/g, " ");
    s = s.replace(/[▶◀✔✓✗★☆→←↑↓►]/g, " ");
    try { s = s.replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}‍︎️⃣]/gu, " "); } catch (e) { /* vieux navigateur */ }
    s = s.replace(/\s*\n+\s*/g, ". ");
    s = s.replace(/\s+/g, " ").replace(/(\s*[,.]){2,}/g, function (m) { return m.indexOf(".") >= 0 ? "." : ","; });
    s = s.replace(/\s+([,.!?;:])/g, "$1").replace(/^[\s,.]+/, "").trim();
    return s;
  }

  function monter() {
    if (baisse) return;
    try { if (typeof SONS !== "undefined" && SONS && SONS.volumeMusique) { SONS.volumeMusique((reg().volumeMusique != null ? reg().volumeMusique : 0.6) * 0.35); baisse = true; } } catch (e) { /* rien */ }
  }
  function remonter() {
    if (!baisse) return; baisse = false;
    try { if (typeof SONS !== "undefined" && SONS && SONS.volumeMusique) SONS.volumeMusique(reg().volumeMusique != null ? reg().volumeMusique : 0.6); } catch (e) { /* rien */ }
  }

  function arreter() {
    id++;
    var s = synth(), parlait = courante !== null; courante = null; origine = null;
    try { if (parlait && s && s.cancel) s.cancel(); } catch (e) { /* rien */ }
    remonter();
  }

  // arrête la lecture seulement si elle vient de cette origine (ex. « combat ») : les dialogues d'histoire ne sont pas coupés
  function arreterOrigine(o) { if (courante !== null && origine === o) { arreter(); return true; } return false; }

  function lire(texte, opt) {
    try {
      var force = !!(opt && opt.force);
      if (!force && reg().voix !== true) return false;
      if (!dispo() || sonCoupe()) { if (force) arreter(); return false; }
      var propre = nettoyer(typeof tr === "function" ? tr(String(texte == null ? "" : texte)) : texte);   // Codeur 375 : en anglais, le texte français du jeu est lu traduit
      if (!propre) return false;
      arreter();
      var voix = voixFr(), v = voix[0], nom = reg().voixNom;
      if (nom) { for (var i = 0; i < voix.length; i++) if (voix[i].name === nom) { v = voix[i]; break; } }
      var u = new SpeechSynthesisUtterance(propre), mon = id;
      u.lang = (v && v.lang) || (window.LANGUE && LANGUE.pt && LANGUE.pt() ? "pt-BR" : window.LANGUE && LANGUE.es && LANGUE.es() ? "es-ES" : window.LANGUE && LANGUE.en && LANGUE.en() ? "en-US" : "fr-FR");
      try { if (v) u.voice = v; } catch (e) { /* rien */ }
      u.rate = reg().voixVitesse === "lente" ? 0.7 : 0.95;
      u.pitch = 1.05;
      var fini = function () { if (mon === id) { courante = null; origine = null; remonter(); } };
      u.onend = fini; u.onerror = fini;
      courante = propre; origine = (opt && opt.origine) || null;
      monter();
      synth().speak(u);
      return true;
    } catch (e) { try { remonter(); } catch (x) { /* rien */ } return false; }
  }

  // bouton « 🔊 Écouter » (sur demande, même si le réglage est « non ») ; null si pas de voix française
  function bouton(fTexte, classe) {
    if (!dispo()) return null;
    var b = document.createElement("button"); b.type = "button"; b.className = (classe || "") + " vx-btn"; b.textContent = "🔊 Écouter";
    b.setAttribute("aria-label", "Écouter ce texte à voix haute");
    b.addEventListener("click", function (e) { e.stopPropagation(); var t = ""; try { t = fTexte(); } catch (x) { /* rien */ } lire(t, { force: true }); });
    return b;
  }

  (function () {
    if (typeof document === "undefined") return;
    var st = document.createElement("style");
    st.textContent = ".vx-btn{cursor:pointer}.h-bulle .vx-relire{float:left;font:inherit;font-size:15px;font-weight:700;border:2px solid #2f7a2b;background:#fff;color:#2f7a2b;border-radius:12px;padding:5px 14px;margin-right:10px;min-height:36px}.ai_tete .vx-btn{margin-left:auto;font-size:15px;min-height:40px;padding:6px 12px}";
    document.head.appendChild(st);
  })();

  // la liste des voix arrive parfois un peu après le chargement
  (function () { var s = synth(); try { if (s && s.addEventListener) s.addEventListener("voiceschanged", function () { /* getVoices relit à chaque appel */ }); } catch (e) { /* rien */ } })();
  if (typeof window !== "undefined") window.addEventListener("pagehide", function () { try { var s = synth(); if (s && s.cancel) s.cancel(); } catch (e) { /* rien */ } });

  return { dispo: dispo, actif: actif, lire: lire, arreter: arreter, arreterOrigine: arreterOrigine, nettoyer: nettoyer, voixFr: voixFr, bouton: bouton, etat: function () { return { courante: courante, baisse: baisse, origine: origine }; } };
})();
