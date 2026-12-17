// quoi-faire.js : un seul écran « Quoi faire ? » (Codeur 336, évaluation 4, chantier 2 / erreur E3).
// Remplace 5 entrées du menu « Plus » qui se ressemblaient (Objectifs, Mission rapide, Défis du jour, Grand défi du jour, Journal).
// Trois onglets : Aujourd'hui (3 défis + grand défi + mission rapide), Collection (prochain objectif + carnet), Histoire (objectif d'histoire + journaux).
// Réutilise les fenêtres existantes (defis-du-jour.js, missions.js, collection.js, histoire.js, activites.js, journalbord.js) : chaque ancienne
// fenêtre reste atteignable par un bouton. À charger APRÈS defis-du-jour.js et activites.js (script classique).
// INTERFACE : window.ouvrirQuoiFaire(onglet?)   « aujourdhui » | « collection » | « histoire »
//             window.quoiFaireRestant()         nombre de défis du jour pas finis (point ● du menu)
(function () {
  "use strict";
  let onglet = "aujourdhui";
  const ONGLETS = [["aujourdhui", "Aujourd'hui"], ["collection", "Collection"], ["histoire", "Histoire"]];
  function restant() { try { return typeof window.defisJourRestants === "function" ? window.defisJourRestants() : 0; } catch (e) { return 0; } }
  function css() {
    if (document.getElementById("qf-css")) return;
    const s = document.createElement("style"); s.id = "qf-css";
    s.textContent = ".qf-on{display:flex;gap:6px;margin:6px 0 10px}.qf-o{flex:1;min-height:44px;border:2px solid #b9c3b4;background:#eef2ea;color:#26331f;border-radius:12px;font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer;padding:4px 6px}" +
      ".qf-o.sel{background:#2f7a2b;border-color:#2f7a2b;color:#fff}.qf-o:focus-visible{outline:3px solid #e2b23a}" +
      ".qf-l{display:flex;align-items:center;gap:8px;margin:5px 0;padding:6px 10px;border-radius:10px;background:#f4f6f1;font-size:14px;line-height:1.3}.qf-l.ok{background:#e4f3dc}.qf-l b{white-space:nowrap}.qf-l span{flex:1}" +
      ".qf-h{margin:10px 0 2px;font-size:15px;font-weight:700}.qf-b{display:block;width:100%;min-height:44px;margin:6px 0;border:2px solid #b9c3b4;background:#fff;border-radius:12px;font:600 15px system-ui,-apple-system,sans-serif;color:#26331f;cursor:pointer;text-align:left;padding:6px 12px}" +
      ".qf-b.or{background:#fff0b8;border-color:#d9b73f}.qf-b small{display:block;font-weight:400;font-size:12px;color:#5a6a56}" +
      "@media (max-height:520px){.qf-on{margin:2px 0 6px}.qf-o,.qf-b{min-height:38px}.qf-l{margin:3px 0;padding:4px 8px;font-size:13px}.qf-b{margin:4px 0;padding:4px 10px;font-size:14px}}";
    document.head.appendChild(s);
  }
  // ouvre une autre fenêtre : celles de t_ouvrir se remplacent d'elles-mêmes, les autres (carnet, histoire) veulent que celle-ci soit fermée avant
  function aller(f) { return function () { try { if (typeof t_fermer === "function") t_fermer(); } catch (e) { /* rien */ } setTimeout(function () { try { f(); } catch (e) { console.error(e); } }, 30); }; }
  function bouton(boite, titre, sous, f, classe) {
    const b = document.createElement("button"); b.type = "button"; b.className = "qf-b" + (classe ? " " + classe : "");
    b.innerHTML = titre + (sous ? "<small>" + sous + "</small>" : "");
    b.addEventListener("click", aller(f)); boite.appendChild(b); return b;
  }
  function a(nom) { return typeof window[nom] === "function"; }
  function aujourdhui(boite) {
    const D = window.DEFIS_DU_JOUR, p = D && D.etat ? D.etat() : null;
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
    boite.appendChild(t_el("div", "qf-h", "Ton aventure"));
    boite.appendChild(t_el("div", "qf-l", "<span>Ton prochain objectif d'histoire et ta quête en cours sont dans « Les objectifs de l'aventure ».</span>"));   // histoire.js garde h_objectifReel privé : on ouvre sa fenêtre
    if (a("ouvrirObjectifs")) bouton(boite, "Les objectifs de l'aventure", "La quête en cours et ce qu'il reste à faire", window.ouvrirObjectifs, "or");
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
      boite.appendChild(r);
      try { ({ aujourdhui: aujourdhui, collection: collection, histoire: histoire })[onglet](boite); } catch (e) { console.error(e); }
    });
  }
  window.ouvrirQuoiFaire = ouvrir;
  window.quoiFaireRestant = restant;
})();
