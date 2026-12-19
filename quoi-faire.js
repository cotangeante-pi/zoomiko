// quoi-faire.js : un seul écran « Quoi faire ? » (Codeur 336, évaluation 4, chantier 2 / erreur E3).
// Remplace 5 entrées du menu « Plus » qui se ressemblaient (Objectifs, Mission rapide, Défis du jour, Grand défi du jour, Journal).
// Trois onglets : Aujourd'hui (3 défis + grand défi + mission rapide), Collection (prochain objectif + carnet), Histoire (objectif d'histoire + journaux).
// Réutilise les fenêtres existantes (defis-du-jour.js, missions.js, collection.js, histoire.js, activites.js, journalbord.js) : chaque ancienne
// fenêtre reste atteignable par un bouton. À charger APRÈS defis-du-jour.js et activites.js (script classique).
// INTERFACE : window.ouvrirQuoiFaire(onglet?)   « aujourdhui » | « collection » | « histoire »
//             window.quoiFaireRestant()         nombre de défis du jour pas finis (point ● du menu)
// Codeur 341 (évaluation 5, chantier 5) : l'onglet Histoire donne l'objectif en clair (window.histoireObjectif), bouton « ← Quoi faire ? » dans les fenêtres ouvertes d'ici,
// onglets sur une ligne, en-tête et pied fixes (« Fermer » toujours atteignable, même en paysage 844x390).
(function () {
  "use strict";
  let origine = false, veille = 0;
  let onglet = "aujourdhui";
  const ONGLETS = [["aujourdhui", "Aujourd'hui"], ["collection", "Collection"], ["histoire", "Histoire"]];
  function restant() { try { return typeof window.defisJourRestants === "function" ? window.defisJourRestants() : 0; } catch (e) { return 0; } }
  function css() {
    if (document.getElementById("qf-css")) return;
    const s = document.createElement("style"); s.id = "qf-css";
    s.textContent = ".qf-on{display:flex;flex-wrap:nowrap;gap:6px;margin:6px 0 6px;flex:none}.qf-o{flex:1;min-height:44px;border:2px solid #b9c3b4;background:#eef2ea;color:#26331f;border-radius:12px;font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer;padding:4px 6px;white-space:nowrap;min-width:0}" +
      ".t-boite.qf{display:flex;flex-direction:column;overflow:hidden;padding-bottom:12px}.qf-sc{flex:1 1 auto;min-height:0;overflow:auto;padding-right:2px}.t-boite.qf .t-pied{flex:none;border-top:1px solid #d5dcd0;padding-top:8px;margin-top:8px;position:relative;z-index:1}.qf-zone{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column}.qf-plus{position:absolute;left:0;right:0;bottom:0;height:30px;display:none;align-items:flex-end;justify-content:center;pointer-events:none;background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.96) 85%);font-size:13px;font-weight:700;color:#5a6a56;padding-bottom:2px}.qf-zone.encore .qf-plus{display:flex}.qf-ob{background:#e4f3dc;border:2px solid #9fcf93;border-radius:12px;padding:8px 12px;margin:6px 0;font-size:15px;line-height:1.35}.qf-ob b{display:block;font-size:17px}\n.qf-retour{background:#6d7a6b!important;color:#fff;border:0;border-radius:10px;font:600 15px system-ui,sans-serif;padding:8px 14px;cursor:pointer;margin-right:auto}.k_btn.qf-retour{font:inherit;font-weight:600;margin-right:0}.h-pied .qf-retour{margin-right:8px}\n" +
      ".qf-o.sel{background:#2f7a2b;border-color:#2f7a2b;color:#fff}.qf-o:focus-visible{outline:3px solid #e2b23a}" +
      ".qf-l{display:flex;align-items:center;gap:8px;margin:5px 0;padding:6px 10px;border-radius:10px;background:#f4f6f1;font-size:14px;line-height:1.3}.qf-l.ok{background:#e4f3dc}.qf-l b{white-space:nowrap}.qf-l span{flex:1}" +
      ".qf-h{margin:10px 0 2px;font-size:15px;font-weight:700}.qf-b{display:block;width:100%;min-height:44px;margin:6px 0;border:2px solid #b9c3b4;background:#fff;border-radius:12px;font:600 15px system-ui,-apple-system,sans-serif;color:#26331f;cursor:pointer;text-align:left;padding:6px 12px}" +
      ".qf-b.or{background:#fff0b8;border-color:#d9b73f}.qf-b small{display:block;font-weight:400;font-size:12px;color:#5a6a56}" +
      "@media (max-width:480px){.qf-o{font-size:13px;padding:4px 2px}}@media (max-height:520px){.t-boite.qf{padding:8px 14px}.t-boite.qf h2{font-size:18px}.t-boite.qf .t-sous{display:none}.t-boite.qf .t-pied{margin-top:6px;padding-top:6px}.qf-on{margin:2px 0 4px}.qf-o,.qf-b{min-height:38px}.qf-l{margin:3px 0;padding:4px 8px;font-size:13px}.qf-b{margin:4px 0;padding:4px 10px;font-size:14px}}";
    document.head.appendChild(s);
  }
  // ouvre une autre fenêtre : celles de t_ouvrir se remplacent d'elles-mêmes, les autres (carnet, histoire) veulent que celle-ci soit fermée avant
  function aller(f) { return function () { try { if (typeof t_fermer === "function") t_fermer(); } catch (e) { /* rien */ } origine = true; setTimeout(function () { try { f(); } catch (e) { console.error(e); } poser(); }, 30); }; }
  // « ← Quoi faire ? » : posé sur la fenêtre ouverte depuis cet écran (fenêtres t_ouvrir : à chaque rafraîchissement ; carnet : dans son en-tête ; journaux et objectifs : dans leur pied)
  function retourBtn(cls) { const b = document.createElement("button"); b.type = "button"; b.className = (cls || "") + " qf-retour"; b.textContent = "← Quoi faire ?"; return b; }
  function poser() {
    clearInterval(veille); let n = 0, vu = false;
    function essai() {
      n++;
      try {
        const tb = document.querySelector(".t-fen .t-boite");   // t_fen est privé à activites.js : on passe par le DOM
        if (tb) {
          if (!tb.qfRetour) { tb.qfRetour = true; new MutationObserver(function () { ajouterT(tb); }).observe(tb, { childList: true }); ajouterT(tb); }
        } else if (document.getElementById("k_fond")) { const h = document.getElementById("k_haut"); if (h && !h.querySelector(".qf-retour")) { const k = document.getElementById("k_fermer"); if (k) h.insertBefore(retourBtn("k_btn"), k); } }
        else if (document.getElementById("jb_fond")) {   // journal de bord : redessiné à chaque page, le bouton va dans la rangée Précédent / Suivant
          const jf = document.getElementById("jb_fond");
          if (!jf.qfRetour) { jf.qfRetour = true; const aj = function () { const nv = jf.querySelector(".jb_nav"); if (nv && !nv.querySelector(".qf-retour")) { const r = retourBtn("jb_b jb_g"); nv.insertBefore(r, nv.firstChild); } }; new MutationObserver(aj).observe(jf, { childList: true }); aj(); }
        } else {
          const hb = document.querySelector(".h-boite");
          if (hb && !hb.querySelector(".qf-retour")) { let p = hb.querySelector(".h-pied"); if (!p) { p = document.createElement("div"); p.className = "h-pied"; hb.appendChild(p); } p.insertBefore(retourBtn(), p.firstChild); }
        }
      } catch (e) { console.error(e); }
      const ouverte = document.querySelector(".t-fen") || document.getElementById("jb_fond") || document.getElementById("k_fond") || document.querySelector(".h-boite");
      if (ouverte) vu = true;
      if ((!ouverte && (vu || n > 8)) || n > 7200) { clearInterval(veille); origine = false; }
    }
    essai(); veille = setInterval(essai, 500);
  }
  function ajouterT(boite) {
    const pied = boite.querySelector(".t-pied"); if (!pied || pied.querySelector(".qf-retour")) return;
    pied.insertBefore(retourBtn(), pied.firstChild);
  }
  window.quoiFaireRetourHtml = function () { return origine ? '<button class="k_btn qf-retour" type="button">← Quoi faire ?</button>' : ""; };
  document.addEventListener("click", function (e) {
    const b = e.target.closest && e.target.closest(".qf-retour"); if (!b) return;
    e.preventDefault(); e.stopPropagation(); clearInterval(veille); origine = false;
    try { if (document.querySelector(".t-fen") && typeof t_fermer === "function") t_fermer(); } catch (x) { /* rien */ }
    try { if (document.getElementById("k_fond") && typeof fermerCarnet === "function") fermerCarnet(); } catch (x) { /* rien */ }
    try { const jn = document.querySelector("#jb_fond .jb_nav"); if (jn) jn.lastChild.click(); } catch (x) { /* rien */ }
    try { if (document.querySelector(".h-boite") && typeof h_fermer === "function") h_fermer(); } catch (x) { /* rien */ }
    setTimeout(function () { try { ouvrir(); } catch (x) { console.error(x); } }, 60);
  }, true);
  function bouton(boite, titre, sous, f, classe) {
    const b = document.createElement("button"); b.type = "button"; b.className = "qf-b" + (classe ? " " + classe : "");
    b.innerHTML = titre + (sous ? "<small>" + sous + "</small>" : "");
    b.addEventListener("click", aller(f)); boite.appendChild(b); return b;
  }
  function a(nom) { return typeof window[nom] === "function"; }
  function aujourdhui(boite) {
    const D = window.DEFIS_DU_JOUR, p = D && D.etat ? D.etat() : null;
    try { if (window.COLOSSAUX_FIN) window.COLOSSAUX_FIN.carte(boite); } catch (e) { console.error(e); }   // Codeur 398 : gardiens, Colossium, « Retrouver mon Colossium »
    try { if (window.FIDELITE) window.FIDELITE.carte(boite); } catch (e) { console.error(e); }   // Codeur 363 : jours de jeu du mois (fidelite.js)
    boite.appendChild(t_el("div", "qf-h", "Les 3 défis du jour"));
    if (p && p.defis) p.defis.forEach(function (d) {
      const l = t_el("div", "qf-l" + (d.ok ? " ok" : ""), "<span></span><b>" + (d.ok ? "&#10004; fait" : d.prog + " / " + d.but) + "</b>");
      l.firstChild.textContent = d.texte; boite.appendChild(l);
    });
    if (a("ouvrirDefisDuJour")) bouton(boite, "Voir les défis et mes halos", "Barres, bonus des 3 défis, série de jours", window.ouvrirDefisDuJour);
    boite.appendChild(t_el("div", "qf-h", "Le grand défi du jour"));
    try {
      if (typeof mi_defiDuJour === "function" && partie) {
        const d = mi_defiDuJour(), enCours = partie.mission && partie.mission.defi;
        const l = t_el("div", "qf-l" + (d.fait ? " ok" : ""), "<span></span><b>" + (d.fait ? "&#10004; fait" : enCours ? (partie.mission.fait + " / " + partie.mission.but) : "à faire") + "</b>");
        l.firstChild.textContent = typeof TOUCHES !== "undefined" ? TOUCHES.texte(d.mission.texte) : d.mission.texte; boite.appendChild(l);
      }
    } catch (e) { /* le bouton suffit */ }
    if (a("ouvrirDefiDuJour")) bouton(boite, "Ouvrir le grand défi", "Une mission un peu plus longue, une fois par jour", window.ouvrirDefiDuJour);
    boite.appendChild(t_el("div", "qf-h", "Une mission rapide"));
    try {
      const m = partie && partie.mission && !partie.mission.defi ? partie.mission : null;
      const l = t_el("div", "qf-l", "<span></span><b>" + (m ? m.fait + " / " + m.but : "libre") + "</b>");
      l.firstChild.textContent = m ? (typeof TOUCHES !== "undefined" ? TOUCHES.texte(m.texte) : m.texte) : "Pas de mission en cours : 3 à 5 minutes, sans limite de temps.";
      boite.appendChild(l);
    } catch (e) { /* rien */ }
    if (a("ouvrirMission")) bouton(boite, "Mission rapide", "Accepter ou changer de mission", window.ouvrirMission);
  }
  function collection(boite) {
    boite.appendChild(t_el("div", "qf-h", "Ton prochain objectif de collection"));
    let h = "";
    try { if (typeof collectionBandeau === "function") h = collectionBandeau(); } catch (e) { /* rien */ }
    if (h) { const w = t_el("div", "", h); const o = w.firstChild; if (o && o.style) { o.style.margin = "4px 0"; } boite.appendChild(w); }
    else boite.appendChild(t_el("div", "qf-l", "<span>Attrape et découvre des créatures : les objectifs apparaîtront ici.</span>"));
    if (a("ouvrirCarnet")) bouton(boite, "Tous les objectifs de collection", "Zones, éléments et familles, dans l'onglet « Objectifs » du carnet", function () {
      try { if (typeof k_memoire === "function") k_memoire(); if (typeof k_onglet !== "undefined") k_onglet = "collection"; } catch (e) { /* rien */ }
      try { localStorage.setItem("nj_carnet_onglet", "collection"); } catch (e) { /* rien */ }
      window.ouvrirCarnet();
    }, "or");
    if (a("ouvrirCarnet")) bouton(boite, "Mon carnet de créatures", "", function () { try { if (typeof k_onglet !== "undefined") k_onglet = "creatures"; localStorage.setItem("nj_carnet_onglet", "creatures"); } catch (e) { /* rien */ } window.ouvrirCarnet(); });
  }
  function histoire(boite) {
    boite.appendChild(t_el("div", "qf-h", "Ton prochain objectif d'histoire"));
    let o = null;
    try { if (typeof window.histoireObjectif === "function") o = window.histoireObjectif(); } catch (e) { /* rien */ }
    if (o) { const d = t_el("div", "qf-ob", "<b></b><span></span>"); d.firstChild.textContent = o.titre; d.lastChild.textContent = o.texte; boite.appendChild(d); }
    else boite.appendChild(t_el("div", "qf-l", "<span>Ton aventure t'attend : parle aux habitants du village !</span>"));
    if (a("ouvrirObjectifs")) bouton(boite, "Les objectifs de l'aventure", "La quête en cours, les médailles et ce qu'il reste à faire", window.ouvrirObjectifs, "or");
    if (a("ouvrirJournal")) bouton(boite, "Le journal du village", "Tes derniers exploits", window.ouvrirJournal);
    if (a("ouvrirJournalDeBord")) bouton(boite, "Mon journal de bord", "Ce que tu as noté pendant l'aventure", window.ouvrirJournalDeBord);
  }
  function ouvrir(o) {
    if (typeof t_ouvrir !== "function" || typeof partie === "undefined" || !partie) return;
    if (o && ONGLETS.some(function (x) { return x[0] === o; })) onglet = o;
    css();
    return t_ouvrir("Quoi faire ?", "Tout ce qu'il y a à faire, au même endroit. Sans obligation.", function (boite, fen) {
      const r = t_el("div", "qf-on"); r.setAttribute("role", "tablist");
      ONGLETS.forEach(function (x) {
        const b = document.createElement("button"); b.type = "button"; b.className = "qf-o" + (x[0] === onglet ? " sel" : "");
        b.setAttribute("role", "tab"); b.setAttribute("aria-selected", x[0] === onglet ? "true" : "false");
        b.textContent = x[1] + (x[0] === "aujourdhui" && restant() > 0 ? " ●" : "");
        b.addEventListener("click", function () { onglet = x[0]; fen.rafraichir(); });
        r.appendChild(b);
      });
      boite.classList.add("qf"); boite.appendChild(r);
      const zone = t_el("div", "qf-zone"), sc = t_el("div", "qf-sc"), plus = t_el("div", "qf-plus", "\u25BE encore plus bas \u25BE");
      zone.appendChild(sc); zone.appendChild(plus); boite.appendChild(zone);
      const indice = function () { zone.classList.toggle("encore", sc.scrollHeight - sc.scrollTop - sc.clientHeight > 6); };
      sc.addEventListener("scroll", indice); setTimeout(indice, 0); setTimeout(indice, 300); requestAnimationFrame(indice);
      window.addEventListener("resize", indice);
      try { ({ aujourdhui: aujourdhui, collection: collection, histoire: histoire })[onglet](sc); } catch (e) { console.error(e); }
    });
  }
  window.ouvrirQuoiFaire = ouvrir;
  window.quoiFaireRestant = restant;
})();
