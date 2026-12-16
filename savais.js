// savais.js : « Le savais-tu ? », un petit fait vrai sur les animaux ou la nature.
// Les faits viennent de observations.js (notes du carnet) et de balade.js (panneaux nature), déjà vérifiés : rien n'est écrit ici à la main.
// Interface : SAVAIS.creer(id) -> un élément (à poser dans la page) qui change de fait toutes les 8 secondes, jamais deux fois le même de suite ;
//   SAVAIS.suivant() -> le fait suivant (texte) ; SAVAIS.nombre() -> combien de faits ; SAVAIS.DELAI (ms, réglable pour les essais).
// Montré pendant l'écran de chargement (menu.js) et en petit sur l'écran de démarrage (accueil.js).
"use strict";

(function () {
  // une note du carnet dit « Il a… » parce qu'elle est sous le nom de l'animal : seule, elle ne dirait pas de qui on parle, on la laisse de côté
  var SANS_SUJET = /^(il|elle|ils|elles|son|sa|ses|leur|leurs|cet|cette|ces)\b|^(quand|sous) (il|elle|son|sa)\b/i;
  var faits = null, dernier = "", pioche = [];
  function rassembler() {
    var l = [];
    try { if (typeof OBSERVATIONS !== "undefined") Object.keys(OBSERVATIONS).forEach(function (f) { (OBSERVATIONS[f] || []).forEach(function (t) { if (typeof t === "string" && !SANS_SUJET.test(t)) l.push(t); }); }); } catch (e) { /* rien */ }
    try { if (typeof PANNEAUX_NATURE !== "undefined") Object.keys(PANNEAUX_NATURE).forEach(function (c) { var p = PANNEAUX_NATURE[c]; if (p && typeof p[1] === "string") l.push(p[1]); }); } catch (e) { /* rien */ }   // le fait, pas le conseil de respect
    if (!l.length) l.push("Les animaux sauvages se regardent de loin : on ne les touche pas.");
    return l;
  }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function suivant() {
    if (!faits) faits = rassembler();
    if (!pioche.length) { pioche = melanger(faits); if (pioche.length > 1 && pioche[pioche.length - 1] === dernier) pioche.unshift(pioche.pop()); }   // jamais le même deux fois de suite, même au tour suivant
    var t = pioche.pop();
    dernier = t;
    return t;
  }
  function css() {
    if (document.getElementById("sv_css")) return;
    var s = document.createElement("style"); s.id = "sv_css";
    s.textContent =
      ".sv_boite{width:min(520px,100%);max-width:100%;box-sizing:border-box;padding:10px 14px;border-radius:14px;background:rgba(0,0,0,.38);color:#fff;text-align:left;line-height:1.35;text-shadow:0 1px 3px rgba(0,0,0,.6)}" +
      ".sv_boite b{display:block;font-size:13px;letter-spacing:.4px;color:#ffd23a;margin-bottom:3px}" +
      ".sv_boite span{display:block;font-size:15px;overflow-wrap:anywhere;max-height:30vh;overflow:auto}" +
      "#chargement .sv_boite{margin:6px 16px 0;background:rgba(255,255,255,.1)}" +
      "html.ts-1 #chargement .sv_boite span{font-size:18px}html.ts-2 #chargement .sv_boite span{font-size:21px}html.ts-1 #chargement .sv_boite b{font-size:15px}html.ts-2 #chargement .sv_boite b{font-size:17px}" +
      "@media (max-height:520px){.sv_boite span{font-size:13px;max-height:22vh}}";
    document.head.appendChild(s);
  }
  window.SAVAIS = {
    DELAI: 8000,
    suivant: suivant,
    nombre: function () { if (!faits) faits = rassembler(); return faits.length; },
    creer: function (id) {
      css();
      var d = document.createElement("div"); d.className = "sv_boite"; if (id) d.id = id;
      d.setAttribute("aria-live", "off");
      var b = document.createElement("b"); b.textContent = "Le savais-tu ?";
      var t = document.createElement("span"); t.textContent = suivant();
      d.appendChild(b); d.appendChild(t);
      var timer = setInterval(function () {
        if (!document.body.contains(d)) { clearInterval(timer); return; }
        if (!d.offsetParent && getComputedStyle(d).position !== "fixed") return;   // caché : on garde le fait en cours
        t.textContent = suivant();
      }, window.SAVAIS.DELAI);
      return d;
    }
  };
})();
