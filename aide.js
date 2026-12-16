// aide.js : « Comment jouer », aide illustrée en pages (A-FAIRE section 11).
// Interface : ouvrirAideIllustree(page) ouvre l'aide (page = numéro ou id comme "elements", sinon le sommaire) ; fermerAideIllustree() ;
//   aideEtat() -> { ouverte, page, ids } (pour les essais). Ouverte depuis le menu (« Comment jouer ») et depuis l'aide « ? ».
// En Balade tranquille, les pages Combat, Éléments et Capturer sont remplacées par « Observer et photographier ».
// Rien à télécharger : icônes en SVG ou caractères. Pendant l'aide, etat = "aide" (l'état d'avant est remis à la fermeture).
"use strict";

(function () {
  var fond = null, etatAvant = null, courant = 0, pages = [];
  var ELS = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace"];

  function balade() { try { return typeof enBalade === "function" && enBalade(); } catch (e) { return false; } }
  function past(e) { try { return typeof pastille === "function" ? pastille(e) : "<b>" + e + "</b>"; } catch (x) { return "<b>" + e + "</b>"; } }
  function faibles(e) {
    var r = [];
    // faible contre : les éléments qui sont forts contre e
    ELS.forEach(function (a) { if (FORT_CONTRE[a] && FORT_CONTRE[a].indexOf(e) >= 0) r.push(a); });
    return r;
  }
  function k(t) { return '<span class="ai_k">' + t + "</span>"; }
  function kk(id) { return k(TOUCHES.k(id)); }
  function kd() { return ["avancer", "gauche", "reculer", "droite"].map(kk).join(""); }
  function svg(corps, c) { return '<svg class="ai_ico" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="' + (c || "#e4f6dc") + '"/>' + corps + "</svg>"; }
  var ICO = {
    pas: svg('<ellipse cx="17" cy="30" rx="5" ry="7" fill="#2f7a2b"/><ellipse cx="31" cy="18" rx="5" ry="7" fill="#2f7a2b"/><circle cx="15" cy="19" r="2" fill="#2f7a2b"/><circle cx="29" cy="31" r="2" fill="#2f7a2b"/>'),
    combat: svg('<path d="M24 8l4 9 10 1-7.5 6.5L33 35l-9-5-9 5 2.5-10.5L10 18l10-1z" fill="#e2b23a"/>', "#fff3cf"),
    element: svg('<path d="M12 36C12 20 22 12 36 11 36 26 28 36 12 36z" fill="#4fae46"/><path d="M14 34C20 26 26 20 33 15" stroke="#fff" stroke-width="2" fill="none"/>', "#e8f4e8"),
    panier: svg('<path d="M10 22h28l-3 16H13z" fill="#c9954a"/><path d="M14 22c0-12 20-12 20 0" stroke="#8a5f22" stroke-width="3" fill="none"/><path d="M17 22l2 16M24 22v16M31 22l-2 16" stroke="#8a5f22" stroke-width="1.5"/>', "#fbefd8"),
    soin: svg('<path d="M22 11h4v11h11v4H26v11h-4V26H11v-4h11z" fill="#c94a3a"/>', "#fbe9e5"),
    carnet: svg('<rect x="12" y="9" width="24" height="30" rx="3" fill="#3a86d8"/><path d="M17 17h14M17 23h14M17 29h9" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>', "#e3eefb"),
    mission: svg('<path d="M14 8v34" stroke="#8a5f22" stroke-width="3"/><path d="M14 10h22l-6 7 6 7H14z" fill="#e2b23a"/>', "#fff3cf"),
    mode: svg('<circle cx="24" cy="24" r="9" fill="#e2b23a"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4" stroke="#e2b23a" stroke-width="3" stroke-linecap="round"/>', "#fff3cf"),
    reglage: svg('<path d="M10 17h28M10 31h28" stroke="#6b7a6b" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="17" r="5" fill="#2f7a2b"/><circle cx="31" cy="31" r="5" fill="#2f7a2b"/>', "#eef1ec"),
    photo: svg('<rect x="9" y="15" width="30" height="21" rx="4" fill="#6b7a6b"/><rect x="18" y="11" width="12" height="6" rx="2" fill="#6b7a6b"/><circle cx="24" cy="26" r="6" fill="#bfe3f2"/><circle cx="24" cy="26" r="3" fill="#3a86d8"/>', "#eef1ec")
  };
  var STICK = '<svg class="ai_dessin" viewBox="0 0 150 90" width="150" height="90" aria-hidden="true"><circle cx="40" cy="48" r="32" fill="rgba(47,122,43,.15)" stroke="#2f7a2b" stroke-width="3"/><circle cx="46" cy="40" r="15" fill="#2f7a2b"/><rect x="92" y="14" width="52" height="62" rx="10" fill="rgba(58,134,216,.15)" stroke="#3a86d8" stroke-width="3" stroke-dasharray="6 4"/><path d="M104 56l22-22M126 34l-8 1M126 34l-1 8" stroke="#3a86d8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  var BARRE = '<div class="ai_pv"><div></div></div>';

  function construirePages() {
    var b = balade(), p = [];
    p.push({ id: "deplacer", titre: "Se déplacer", ico: "pas", html:
      '<div class="ai_bloc"><b>Clavier</b><p>' + kd() + (TOUCHES.fleches() ? ' ou les flèches' : '') + ' pour avancer, tourner et reculer. ' + kk("courir") + ' pour courir' + (ACTIVITES_VISIBLES ? ', ' + kk("accroupi") + ' (garder appuyé) pour s\'accroupir et approcher les animaux en douceur' : '') + '. ' + kk("vue") + ' change la vue.</p><p>' + kk("agir") + ' pour agir : parler, entrer, observer. ' + k("Échap") + ' ouvre le menu. Tu peux changer les touches : Menu, Réglages, « Touches ».</p></div>' +
      '<div class="ai_bloc"><b>Souris</b><p>Glisse la souris pour regarder autour de toi.</p></div>' +
      '<div class="ai_bloc"><b>Tactile</b>' + STICK + '<p>Rond de gauche : marcher. Zone de droite : glisser pour regarder. Gros bouton E : agir.</p></div>' });
    if (b) p.push({ id: "observer", titre: "Observer et photographier", ico: "photo", html:
      '<div class="ai_bloc"><p>Ici, pas de combat. Approche-toi doucement d\'une créature et reste calme : la jauge d\'observation se remplit.</p><p>' + kk("agir") + ' observer · ' + kk("photo") + ' photographier · ' + kk("album") + ' voir l\'album.</p><p>Chaque note apprend quelque chose de vrai sur l\'animal.</p></div>' });
    else {
      p.push({ id: "combat", titre: "Approcher et combattre", ico: "combat", html:
        '<div class="ai_bloc"><p>Approche-toi d\'une créature qui se promène, puis appuie sur ' + kk("agir") + ' (ou sur le bouton E).</p><p>Tour par tour : choisis une attaque. Chacun son tour.</p>' + BARRE + '<p>La barre verte, ce sont les PV. À zéro, la créature est fatiguée.</p><p>Tu peux aussi « Changer » de créature ou « Fuir ».</p></div>' });
      var lignes = ELS.map(function (e) {
        var f = FORT_CONTRE[e] || [], w = faibles(e);
        return "<tr><td>" + past(e) + "</td><td>" + f.map(past).join(" ") + "</td><td>" + w.map(past).join(" ") + "</td></tr>";
      }).join("");
      p.push({ id: "elements", titre: "Attaques et éléments", ico: "element", html:
        '<div class="ai_bloc"><p>Chaque élément est fort contre 2 autres (dégâts doublés) et faible contre 2 autres (dégâts réduits).</p></div>' +
        '<table class="ai_tab"><thead><tr><th>Attaque</th><th>Fort contre</th><th>Faible contre</th></tr></thead><tbody>' + lignes + "</tbody></table>" +
        '<p class="ai_pet">Les autres : dégâts normaux. Le symbole de chaque pastille aide à la reconnaître.</p>' });
      p.push({ id: "capturer", titre: "Capturer", ico: "panier", html:
        '<div class="ai_bloc"><p>Pendant un combat, touche « Lancer un panier ».</p><p>Plus la créature est fatiguée (barre presque vide), plus c\'est facile.</p><p>Un Bon panier et un Très bon panier aident encore plus. On les trouve à la boutique.</p><p>Ta créature attrapée rejoint ton équipe, ou l\'enclos si l\'équipe est pleine.</p></div>' });
    }
    p.push({ id: "villages", titre: "Soigner et villages", ico: "soin", html:
      '<div class="ai_bloc"><p>Dans un village, ' + kk("agir") + ' devant le centre de soins : ton équipe retrouve ses forces.</p><p>À la boutique, tu dépenses tes pièces : soins, fruits' + (b ? "" : ", paniers") + '.</p><p>Parle aux habitants : ils ont des conseils et parfois un coup de main à demander.</p><p>Menu, « Équipe » : donne un fruit ou fais un câlin.</p></div>' });
    p.push({ id: "carnet", titre: "Carnet et observations", ico: "carnet", html:
      '<div class="ai_bloc"><p>' + kk("carnet") + ' ouvre le carnet : toutes les créatures vues' + (b ? "" : " ou capturées") + '.</p><p>Reste tranquille près d\'une créature sauvage : une jauge se remplit et une note vraie sur l\'animal s\'ajoute à sa fiche.</p><p>' + kk("photo") + ' prend une photo, ' + kk("album") + ' ouvre l\'album.</p></div>' });
    p.push({ id: "missions", titre: "Missions et défi du jour", ico: "mission", html:
      '<div class="ai_bloc"><p>Menu, « Mission rapide » : une petite mission de quelques minutes. Pas de limite de temps, tu peux abandonner.</p><p>« Défi du jour » : une mission plus longue, un nouveau défi chaque jour. Les récompenses : pièces et objets.</p>' + (b ? "<p>En Balade, les missions de combat ou de capture sont rangées.</p>" : "") + '</div>' });
    p.push({ id: "modes", titre: "Modes Aventure et Balade", ico: "mode", html:
      '<div class="ai_bloc"><b>Aventure</b><p>Combats, captures, dresseurs et défis.</p></div><div class="ai_bloc"><b>Balade tranquille</b><p>Aucun combat. On observe, on photographie, on cueille, on aide les habitants.</p></div><div class="ai_bloc"><p>Change de mode quand tu veux : Menu, Réglages, « Mode de jeu ». Tu gardes tout.</p><p>Tu es en <b>' + (b ? "Balade tranquille" : "Aventure") + "</b>.</p></div>" });
    p.push({ id: "reglages", titre: "Réglages utiles", ico: "reglage", html:
      '<div class="ai_bloc"><p><b>Texte</b> : normal, grand ou très grand.</p><p><b>Qualité</b> : « Auto » règle tout seul. Mets « Basse » si le jeu est lent.</p><p><b>Son</b> : musique et effets séparés.</p><p><b>Tactile</b> : montrer ou cacher les boutons à l\'écran.</p><p><b>Sauvegarde</b> : le jeu se sauvegarde tout seul. Menu, « Ma partie dans un fichier » pour en garder une copie.</p></div>' });
    return p;
  }

  function css() {
    if (document.getElementById("ai_css")) return;
    var s = document.createElement("style"); s.id = "ai_css";
    s.textContent =
      "#ai_fond{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.6);padding:12px}" +
      "#ai_boite{background:rgba(255,255,255,.97);border-radius:16px;padding:18px;max-width:560px;width:100%;max-height:calc(100% - 8px);overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);color:#1f2a1f;font-size:16px;line-height:1.4}" +
      "#ai_boite h2{margin:0;font-size:21px}.ai_tete{display:flex;align-items:center;gap:12px;margin-bottom:10px}" +
      ".ai_ico{flex:0 0 auto}.ai_dessin{display:block;margin:6px 0}" +
      ".ai_bloc{background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:8px 0}.ai_bloc p{margin:6px 0}" +
      ".ai_k{display:inline-block;min-width:26px;padding:2px 7px;margin:1px 2px;border-radius:7px;border:2px solid #9aa89a;border-bottom-width:4px;background:#fff;font:700 14px system-ui,sans-serif;text-align:center}" +
      ".ai_tab{width:100%;border-collapse:collapse;font-size:13px}.ai_tab th{text-align:left;padding:4px;background:#e4f6dc}.ai_tab td{padding:4px;border-top:1px solid #dde4d8;vertical-align:top}.ai_tab td .pastille{margin:1px 0;display:inline-block}" +
      ".ai_pet{font-size:14px;opacity:.85}.ai_pv{height:9px;width:140px;background:#ddd;border-radius:5px;overflow:hidden}.ai_pv>div{height:100%;width:65%;background:#2f7a2b}" +
      ".ai_nav{display:flex;gap:8px;margin-top:12px;align-items:center}.ai_nav .ai_n{flex:1;text-align:center;font-size:14px;opacity:.8}" +
      ".ai_bt{font:inherit;font-size:17px;font-weight:600;padding:11px 14px;border:none;border-radius:12px;background:#f0f3ec;cursor:pointer;color:inherit;min-height:48px}" +
      ".ai_bt:hover,.ai_bt:focus{outline:3px solid #3f8f3a}.ai_bt.ai_v{background:#2f7a2b;color:#fff}.ai_bt:disabled{opacity:.4;cursor:default}" +
      ".ai_som{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.ai_som .ai_bt{display:flex;align-items:center;gap:10px;text-align:left}.ai_som svg{width:34px;height:34px}" +
      "@media (max-width:560px){#ai_boite{padding:12px}.ai_som{grid-template-columns:1fr}.ai_tab{table-layout:fixed;font-size:11px}.ai_tab th,.ai_tab td{padding:3px 2px}.ai_tab .pastille{font-size:10px;padding:1px 3px;white-space:normal;overflow-wrap:anywhere;margin-right:2px}.ai_tab .pastille-sym{width:10px;height:10px;margin-right:1px}}" +
      "html[class*=ts-] #ai_fond>*{zoom:var(--z);max-width:min(100%,760px) !important;max-height:calc((100vh - 24px)/var(--z)) !important;overflow:auto}";
    document.head.appendChild(s);
  }

  function dessiner() {
    if (!fond) return;
    var b = fond.firstChild; b.innerHTML = "";
    var h = "";
    if (courant < 0) {
      h += '<div class="ai_tete"><h2>Comment jouer</h2></div><p style="margin:0 0 8px">Choisis un sujet.' + (balade() ? " (Tu es en Balade tranquille.)" : "") + '</p><div class="ai_som">' +
        pages.map(function (p, i) { return '<button type="button" class="ai_bt" data-i="' + i + '">' + ICO[p.ico] + "<span>" + p.titre + "</span></button>"; }).join("") + "</div>" +
        '<div class="ai_nav"><button type="button" class="ai_bt ai_v" id="ai_ferme">Fermer</button></div>';
    } else {
      var p = pages[courant];
      h += '<div class="ai_tete">' + ICO[p.ico] + "<h2>" + p.titre + "</h2></div>" + p.html +
        '<div class="ai_nav"><button type="button" class="ai_bt" id="ai_prec"' + "" + '>← Précédent</button><span class="ai_n">' + (courant + 1) + " / " + pages.length + '</span><button type="button" class="ai_bt ai_v" id="ai_suiv">' + (courant === pages.length - 1 ? "Sommaire" : "Suivant →") + "</button></div>" +
        '<div class="ai_nav"><button type="button" class="ai_bt" id="ai_som">Sommaire</button><button type="button" class="ai_bt" id="ai_ferme">Fermer</button></div>';
    }
    b.innerHTML = h;
    var q = function (id) { return b.querySelector("#" + id); };
    b.querySelectorAll("[data-i]").forEach(function (x) { x.addEventListener("click", function () { courant = +x.getAttribute("data-i"); dessiner(); }); });
    if (q("ai_ferme")) q("ai_ferme").addEventListener("click", window.fermerAideIllustree);
    if (q("ai_som")) q("ai_som").addEventListener("click", function () { courant = -1; dessiner(); });
    if (q("ai_prec")) q("ai_prec").addEventListener("click", function () { courant = courant > 0 ? courant - 1 : -1; dessiner(); });
    if (q("ai_suiv")) q("ai_suiv").addEventListener("click", function () { courant = courant < pages.length - 1 ? courant + 1 : -1; dessiner(); });
    var f = q("ai_suiv") || b.querySelector(".ai_som .ai_bt") || q("ai_ferme");
    if (f) f.focus();
    b.scrollTop = 0;
    try {
      if (typeof VOIX !== "undefined") {
        VOIX.arreter();
        if (courant >= 0) { var bv = VOIX.bouton(function () { return pages[courant].titre + ". " + pages[courant].html; }, "ai_bt"); if (bv) { var th = b.querySelector(".ai_tete"); if (th) th.appendChild(bv); } }
      }
    } catch (e) { /* rien */ }
  }
  function touche(e) {
    if (!fond) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); window.fermerAideIllustree(); return; }
    if (e.key === "ArrowRight" && courant >= 0 && courant < pages.length - 1) { courant++; dessiner(); }
    else if (e.key === "ArrowLeft" && courant > 0) { courant--; dessiner(); }
    e.stopPropagation();
  }
  function toucheHaut(e) { if (fond) e.stopPropagation(); }

  window.ouvrirAideIllustree = function (page) {
    if (fond) return;
    css();
    try { var h = document.getElementById("aide-plein"); if (h) h.classList.add("cache"); } catch (e) { /* rien */ }
    etatAvant = typeof etat === "undefined" ? null : etat;
    if (etatAvant === "menu" || etatAvant === "aide") etatAvant = "pre";
    try { etat = "aide"; } catch (e) { /* rien */ }
    pages = construirePages();
    courant = -1;
    if (typeof page === "number" && page >= 0 && page < pages.length) courant = page;
    else if (typeof page === "string") for (var i = 0; i < pages.length; i++) if (pages[i].id === page) courant = i;
    fond = document.createElement("div"); fond.id = "ai_fond"; fond.innerHTML = '<div id="ai_boite"></div>';
    fond.addEventListener("pointerdown", function (e) { if (e.target === fond) window.fermerAideIllustree(); });
    document.body.appendChild(fond);
    window.addEventListener("keydown", touche, true);
    window.addEventListener("keyup", toucheHaut, true);
    if (typeof touches !== "undefined") for (var k2 in touches) touches[k2] = false;
    dessiner();
  };
  window.fermerAideIllustree = function () {
    if (!fond) return;
    window.removeEventListener("keydown", touche, true);
    window.removeEventListener("keyup", toucheHaut, true);
    try { if (typeof VOIX !== "undefined") VOIX.arreter(); } catch (e) { /* rien */ }
    fond.remove(); fond = null;
    try { etat = etatAvant || "pre"; } catch (e) { /* rien */ }
  };
  window.aideEtat = function () { return { ouverte: !!fond, page: courant, ids: pages.map(function (p) { return p.id; }) }; };
})();
