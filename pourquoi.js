// pourquoi.js : Codeur 338 (chantier 4 de l'éval. 3, « profondeur lisible »).
// Un petit encadré « Pourquoi tu as gagné ? » (ou « Pour la prochaine fois ») à la fin d'un combat d'exploration (simple et duo)
// et d'un match d'arène : 2 à 3 lignes avec des icônes, un conseil gentil et concret si c'est une défaite.
// Aucun réglage d'équilibre n'est touché : on ne fait qu'écouter et compter.
//   - combat d'exploration : on enveloppe SENSATION.coupClassique (qui reçoit chaque coup : cible, dégâts, efficacité, lanceur),
//     efficacite() (pour connaître l'élément de l'attaque), MOMENTS.coup / MOMENTS.parade (Super coup, Paré), dire() (dernier message)
//     et finCombat() : l'encadré remplace la zone de boutons pendant quelques secondes (un toucher ou Entrée pour continuer).
//   - arène : on enveloppe ARENE.surEvenement (coup, ko, super, esquive) et l'encadré est ajouté dans la boîte de l'écran de fin existant.
// API : POURQUOI.etat() (compteurs), POURQUOI.reglages.delai (secondes avant la suite, 6 par défaut).
"use strict";
(function () {
  var W = window;
  var P = W.POURQUOI = { reglages: { delai: 6 }, erreurs: 0, derniere: null };

  // ---------- petits outils ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function puce(el) {
    try { if (typeof pastille === "function" && el) return pastille(el); } catch (e) { /* rien */ }
    return "<b>" + esc(el) + "</b>";
  }
  function fort() { try { return FORT_CONTRE; } catch (e) { return {}; } }
  function pluriel(n, un, plus) { return n + " " + (n > 1 ? plus : un); }
  function elementsNom(nom) { try { return typeof elementsDe === "function" ? elementsDe(nom) : []; } catch (e) { return []; } }
  function css() {
    if (document.getElementById("pq_css")) return;
    var s = document.createElement("style"); s.id = "pq_css";
    s.textContent =
      ".pq{background:#fffbe6;border:3px solid #f2c94c;border-radius:14px;padding:8px 10px;margin:0 0 8px;color:#1f2a1f;font-size:15px;line-height:1.3;text-align:left;box-sizing:border-box;box-shadow:0 2px 8px rgba(0,0,0,.2)}" +
      ".pq h3{margin:0 0 4px;font-size:16px;line-height:1.2}" +
      ".pq .pq-l{display:flex;gap:8px;align-items:flex-start;margin:4px 0}" +
      ".pq .pq-i{flex:0 0 24px;text-align:center;font-size:18px;line-height:1.2}" +
      ".pq .pq-t{flex:1;min-width:0}" +
      ".pq .pastille{font-size:12px;padding:1px 6px;vertical-align:1px}" +
      ".pq .pq-ok{display:block;width:100%;margin:6px 0 0;font:inherit;font-weight:700;padding:8px;border:none;border-radius:10px;background:#4fae46;color:#fff;cursor:pointer}" +
      ".pq .pq-d{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
      ".pq .pq-d > span:first-child{flex:0 0 auto}" +
      ".pq .pq-b{display:block;flex:1 1 70px;height:9px;margin:0;border-radius:5px;background:#e9dfb4;overflow:hidden}" +
      ".pq .pq-b i{display:block;height:100%;border-radius:5px;background:#4fae46}" +
      ".pq .pq-b.pq-bas i{background:#f08a24}" +
      "#bas-combat.pq-fin > :not(.pq){display:none !important}" +
      ".ar-boite .pq{max-width:460px;margin:8px auto}" +
      "@media (max-height:520px){.pq{font-size:13px;padding:5px 8px;margin-bottom:4px}.pq h3{font-size:14px;margin-bottom:2px}.pq .pq-l{margin:2px 0}.pq .pq-i{font-size:15px;flex-basis:20px}.pq .pq-ok{padding:5px;margin-top:4px}.pq .pq-b{height:7px}}";
    document.head.appendChild(s);
  }
  function bloc(gagne, lignes, titre) {
    var h = '<div class="pq" role="status" aria-live="polite"><h3>' + esc(titre || (gagne ? "Pourquoi tu as gagné ?" : "Pour la prochaine fois")) + "</h3>";
    for (var i = 0; i < lignes.length && i < 3; i++) h += '<div class="pq-l"><span class="pq-i" aria-hidden="true">' + lignes[i][0] + '</span><span class="pq-t">' + lignes[i][1] + "</span></div>";
    return h + "</div>";
  }

  // conseil d'élément : quels éléments sont forts contre l'élément `adv` ? (d'après FORT_CONTRE)
  function conseilElement(adv) {
    var F = fort(), bons = [];
    Object.keys(F).forEach(function (e) { if (F[e].indexOf(adv) >= 0) bons.push(e); });
    if (!bons.length) return null;
    var eq = []; try { eq = (partie && partie.equipe) || []; } catch (e) { eq = []; }
    for (var i = 0; i < eq.length; i++) {
      var els = elementsNom(eq[i].nom);
      for (var j = 0; j < els.length; j++) if (bons.indexOf(els[j]) >= 0 && eq[i].pv > 0) {
        var nom = typeof nomAffiche === "function" ? nomAffiche(eq[i]) : eq[i].nom;
        return "Mets " + esc(nom) + " (" + puce(els[j]) + ") en premier : fort contre " + puce(adv) + " !";
      }
    }
    return "Essaie une créature " + bons.slice(0, 2).map(puce).join(" ou ") + " contre " + puce(adv) + ".";
  }

  // =====================================================================================
  // 1. Combat d'exploration (simple et duo)
  // =====================================================================================
  var dernEff = null, profondeur = 0, cur = null;
  function stat(cb) {
    if (!cur || cur.cb !== cb) cur = { cb: cb, duo: !!cb.duo, fortsMoi: {}, faiblesMoi: {}, fortsAdv: {}, nSuper: 0, nPare: 0, nCoups: 0, nRecus: 0, advNiv: 0, monNiv: 0, advEl: {}, dernierDire: "" };
    return cur;
  }
  function ajouter(tab, el, cible, ef) {
    var k = el + ">" + cible.join("+"); var e = tab[k] || (tab[k] = { el: el, cible: cible, ef: ef, n: 0 }); e.n++;
  }
  function coteDe(cb, obj) {
    if (cb.duo && cb.sl) { for (var id in cb.sl) { var s = cb.sl[id]; if (s && s.obj === obj) return { cote: s.cote, c: s.c }; } return null; }
    if (cb.objets && cb.objets.adv === obj) return { cote: "adv", c: cb.adv };
    if (cb.objets && cb.objets.moi === obj) return { cote: "moi", c: cb.moi };
    return null;
  }
  function surCoup(obj, degats, ef, lanceur) {
    var cb; try { cb = combat; } catch (e) { return; }
    if (!cb || cb.fini) return;
    var C = coteDe(cb, obj); if (!C || !C.c) return;
    var S = stat(cb), L = coteDe(cb, lanceur);
    var el = dernEff && dernEff.res === ef ? dernEff.el : null;
    var cibleEls = elementsNom(C.c.nom);
    if (C.cote === "adv") {   // MON coup
      S.nCoups++; S.advNiv = Math.max(S.advNiv, C.c.niv || 0);
      var ai = S.advEl; elementsNom(C.c.nom).forEach(function (x) { ai[x] = (ai[x] || 0) + 1; });
      if (L && L.c) S.monNiv = Math.max(S.monNiv, L.c.niv || 0);
      if (el && ef > 1) ajouter(S.fortsMoi, el, cibleEls, ef); else if (el && ef < 1) ajouter(S.faiblesMoi, el, cibleEls, ef);
    } else {   // le coup de l'adversaire sur moi
      S.nRecus++; S.monNiv = Math.max(S.monNiv, C.c.niv || 0);
      if (L && L.c) { S.advNiv = Math.max(S.advNiv, L.c.niv || 0); var ae = S.advEl; elementsNom(L.c.nom).forEach(function (x) { ae[x] = (ae[x] || 0) + 1; }); }
      if (el && ef > 1) ajouter(S.fortsAdv, el, cibleEls, ef);
    }
  }
  function enveloppes() {
    // chaque coup du combat classique (jeu.js appelle SENSATION.coupClassique pour le simple et le duo)
    if (W.SENSATION && typeof W.SENSATION.coupClassique === "function" && !W.SENSATION.coupClassique.pq) {
      var prec = W.SENSATION.coupClassique;
      W.SENSATION.coupClassique = function (obj, degats, ef, lanceur, pvMax) {
        try { surCoup(obj, degats, ef, lanceur); } catch (e) { P.erreurs++; }
        return prec.apply(this, arguments);
      };
      W.SENSATION.coupClassique.pq = true;
    }
    // l'élément de l'attaque : le dernier appel (de niveau supérieur) à efficacite()
    if (typeof W.efficacite === "function" && !W.efficacite.pq) {
      var pe = W.efficacite;
      W.efficacite = function (element, cible) {
        profondeur++;
        try { var r = pe.apply(this, arguments); if (profondeur === 1) dernEff = { el: element, res: r }; return r; }
        finally { profondeur--; }
      };
      W.efficacite.pq = true;
    }
    // Super coup / Paré (moments-action.js : la promesse vaut vrai si le joueur a réussi)
    if (W.MOMENTS && !W.MOMENTS.pq) {
      ["coup", "parade"].forEach(function (g) {
        var f = W.MOMENTS[g]; if (typeof f !== "function") return;
        W.MOMENTS[g] = function () {
          var p = f.apply(this, arguments), cb; try { cb = combat; } catch (e) { cb = null; }
          if (p && p.then && cb) p.then(function (ok) { if (ok && cb && !cb.fini) { var S = stat(cb); if (g === "coup") S.nSuper++; else S.nPare++; } });
          return p;
        };
      });
      W.MOMENTS.pq = true;
    }
    // dernier message : pour savoir si c'est une défaite, une capture ou une fuite
    if (typeof W.dire === "function" && !W.dire.pq) {
      var pd = W.dire;
      W.dire = function (texte) {
        try { var cb = combat; if (cb && !cb.fini) stat(cb).dernierDire = String(texte); } catch (e) { /* rien */ }
        return pd.apply(this, arguments);
      };
      W.dire.pq = true;
    }
  }

  function lignesCombat(S, gagne) {
    var L = [], diff = S.advNiv - S.monNiv;
    var meilleur = function (tab) { var b = null; for (var k in tab) if (!b || tab[k].ef > b.ef || (tab[k].ef === b.ef && tab[k].n > b.n)) b = tab[k]; return b; };
    var fm = meilleur(S.fortsMoi), fa = meilleur(S.fortsAdv), wm = meilleur(S.faiblesMoi);
    var advEl = null; for (var x in S.advEl) if (!advEl || S.advEl[x] > S.advEl[advEl]) advEl = x;
    var plur = S.duo;
    var cibleTxt = function (e) { return e.cible.map(puce).join(" + "); };
    var superTxt = function () {
      var p = [];
      if (S.nSuper) p.push(pluriel(S.nSuper, "Coup parfait réussi", "Coups parfaits réussis"));
      if (S.nPare) p.push("Paré " + S.nPare + " fois");
      return p.join(" · ");
    };
    var niv = function (n, avant) { return (plur ? "Les adversaires avaient jusqu'à " : "L'adversaire avait ") + n + " niveau" + (n > 1 ? "x" : "") + " de plus" + avant; };
    if (gagne) {
      if (fm) L.push(["⚡", (plur ? "Vos attaques " : "Ton attaque ") + puce(fm.el) + (plur ? " étaient " : " était ") + (fm.ef >= 4 ? "redoutables" : "très efficaces").replace(/s$/, plur ? "s" : "") + " contre " + cibleTxt(fm) + " (×" + fm.ef + ") !"]);
      if (superTxt()) L.push(["⭐", superTxt() + " : bravo !"]);
      if (diff >= 2) L.push(["📈", niv(diff, " : bravo !")]);
      if (!L.length) L.push(["🌟", plur ? "Beau travail d'équipe : vos deux créatures se sont bien aidées !" : (S.nCoups ? "Beau combat ! Ta créature a bien tenu bon." : "Beau combat !")]);
      if (L.length < 2 && !plur && W.MOMENTS && MOMENTS.actif && MOMENTS.actif() && !S.nSuper) L.push(["💡", "Astuce : tape quand l'anneau se ferme pour un Coup parfait !"]);
    } else {
      if (fa) L.push(["⚠️", "Les attaques " + puce(fa.el) + " " + (plur ? "adverses" : "de l'adversaire") + " étaient très efficaces contre " + cibleTxt(fa) + " (×" + fa.ef + ")."]);
      else if (diff >= 2) L.push(["📈", niv(diff, ".")]);
      else if (wm) L.push(["🛡️", "Tes attaques " + puce(wm.el) + " étaient peu efficaces contre " + wm.cible.map(puce).join(" + ") + "."]);
      var conseil = null;
      if ((fa || wm) && advEl) conseil = conseilElement(advEl);
      if (!conseil && diff >= 2) conseil = "Fais grandir ton équipe : bats des créatures dans la prairie, puis reviens !";
      if (!conseil && advEl && S.nCoups) conseil = conseilElement(advEl);
      if (!conseil) conseil = plur ? "Essaie d'attaquer la même créature à deux : elle sera vite K.-O. !" : (!S.nSuper && W.MOMENTS && MOMENTS.actif && MOMENTS.actif() ? "Tape quand l'anneau se ferme : un Coup parfait fait plus de dégâts !" : "Réessaie : tu connais mieux ton adversaire maintenant !");
      L.push(["💡", conseil]);
      if (S.nSuper || S.nPare) L.push(["⭐", superTxt() + " : bravo, tu progresses !"]);
      else L.push(["💪", "Tu as bien essayé : ton équipe est soignée, on repart !"]);
    }
    return L.slice(0, 3);
  }

  // l'encadré remplace la zone de boutons du combat
  var enAttente = null;
  function montrer(cb, gagne, lignes, suite) {
    css();
    var bas = document.getElementById("bas-combat"); if (!bas) return false;
    var d = document.createElement("div"); d.innerHTML = bloc(gagne, lignes);
    var el = d.firstChild;
    var bt = document.createElement("button"); bt.type = "button"; bt.className = "pq-ok"; bt.textContent = "Continuer";
    el.appendChild(bt);
    bas.insertBefore(el, bas.firstChild); bas.classList.add("pq-fin");
    var fini = false, tmr = 0;
    function fin() {
      if (fini) return; fini = true; clearTimeout(tmr);
      document.removeEventListener("keydown", clavier, true);
      try { el.remove(); bas.classList.remove("pq-fin"); } catch (e) { /* rien */ }
      enAttente = null; suite();
    }
    function clavier(e) { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fin(); } }
    bt.addEventListener("click", fin); el.addEventListener("click", fin);
    document.addEventListener("keydown", clavier, true);
    tmr = setTimeout(fin, Math.max(1, P.reglages.delai) * 1000);
    enAttente = fin;
    try { bt.focus({ preventScroll: true }); } catch (e) { /* rien */ }
    return true;
  }
  function enveloppeFin() {
    if (typeof W.finCombat !== "function" || W.finCombat.pq) return;
    var orig = W.finCombat;
    W.finCombat = function (gagne) {
      var cb; try { cb = combat; } catch (e) { cb = null; }
      var args = arguments, self = this;
      if (!cb || cb.fini || cb.pqVu) { if (enAttente) enAttente(); return orig.apply(self, args); }
      cb.pqVu = true;
      try {
        var S = cur && cur.cb === cb ? cur : null;
        var perdu = !!S && /épuisée/.test(S.dernierDire), capture = !!S && /rejoint/.test(S.dernierDire);
        if (S && !capture && (gagne || perdu) && (S.nCoups + S.nRecus) > 0) {
          var lignes = lignesCombat(S, !!gagne);
          P.derniere = { genre: S.duo ? "duo" : "simple", gagne: !!gagne, lignes: lignes.map(function (l) { return l[1].replace(/<[^>]+>/g, ""); }), stats: { nSuper: S.nSuper, nPare: S.nPare, nCoups: S.nCoups, nRecus: S.nRecus, advNiv: S.advNiv, monNiv: S.monNiv } };
          try { if (typeof sauver === "function") sauver(); } catch (e) { /* rien */ }
          if (montrer(cb, !!gagne, lignes, function () { orig.apply(self, args); })) return;
        }
      } catch (e) { P.erreurs++; console.error(e); }
      return orig.apply(self, args);
    };
    W.finCombat.pq = true;
  }

  // =====================================================================================
  // 2. Arène (relais 3 contre 3)
  // =====================================================================================
  var A = null;   // compteurs du match en cours
  function aEtat(M) {
    if (!A || A.M !== M) A = { M: M, ko: 0, koMoi: 0, supers: 0, supersMoi: 0, touchesSuper: 0, touchesSuperMoi: 0, esq: 0, degInf: 0, degRec: 0, fortN: 0, fort: null, fortsAdv: null, faibleN: 0, supT: {}, supCibles: {}, advEls: {}, nbRec: 0 };
    return A;
  }
  function elArene(src, dst) {
    var el = src.elem, best = 1, I = W.ARENE && W.ARENE.interne;
    var liste = src.elems && src.elems.length ? src.elems : [src.elem];
    if (I && typeof I.efficaciteArene === "function") liste.forEach(function (e) { var r = I.efficaciteArene(e, dst.elems); if (r > best) { best = r; el = e; } });
    var F = fort(), cible = (dst.elems || [dst.elem]).filter(function (x) { return F[el] && F[el].indexOf(x) >= 0; })[0] || (dst.elems || [dst.elem])[0];
    return { el: el, cible: cible };
  }
  function surEvenArene(type, d) {
    var M = W.ARENE && W.ARENE.etat && W.ARENE.etat(); if (!M || M.sim) return;
    var S = aEtat(M);
    if (type === "coup" && d && d.src && d.dst) {
      var src = d.src, dst = d.dst, moi = src.equipe === 0;
      if (moi) {
        S.degInf += d.degats || 0;
        if (src.humain) S.nbMoi = (S.nbMoi || 0) + 1;
        (dst.elems || [dst.elem]).forEach(function (x) { S.advEls[x] = (S.advEls[x] || 0) + 1; });
        if (d.efficacite > 1) { S.fortN++; var e = elArene(src, dst); S.fort = S.fort || e; if (d.efficacite > (S.fortEf || 0)) { S.fort = e; S.fortEf = d.efficacite; } }
        else if (d.efficacite < 1) S.faibleN++;
        var t0 = S.supT[src.id]; if (t0 !== undefined && M.t - t0 < 1.3) { var k = src.id + ":" + dst.id; if (!S.supCibles[k]) { S.supCibles[k] = 1; S.touchesSuper++; if (src.humain) S.touchesSuperMoi++; } }
        if (dst.pv <= 0) { S.ko++; if (src.humain) S.koMoi++; }
      } else {
        S.degRec += d.degats || 0; S.nbRec++;
        if (d.efficacite > 1 && !S.fortsAdv) { var e2 = elArene(src, dst); S.fortsAdv = { el: e2.el, cible: e2.cible }; }
      }
    } else if (type === "super" && d && d.f && d.f.equipe === 0) {
      S.supers++; if (d.f.humain) S.supersMoi++; S.supT[d.f.id] = M.t;
    } else if (type === "esquive" && d && d.f && d.f.equipe === 0 && d.f.humain) S.esq++;
    else if (type === "superParfaite" && d && d.f && d.f.humain) S.parf = (S.parf || 0) + 1;   // Codeur 340 : « Super parfaite ! » comptées
  }
  function lignesArene(S, gagne, M) {
    var L = [];
    // ton meilleur moment
    var ko = S.koMoi || S.ko, koTxt = S.koMoi ? "Tu as mis " : "Ton équipe a mis ";
    var tsup = S.touchesSuperMoi || S.touchesSuper;
    var moment = null;
    if (ko >= 1) moment = ["🏆", koTxt + pluriel(ko, "adversaire", "adversaires") + " K.O. !"];
    if (tsup >= 1 && (!moment || tsup >= 3)) moment = ["🌟", (S.touchesSuperMoi ? "Ton attaque ultime a touché " : "Les attaques ultimes de ton équipe ont touché ") + pluriel(tsup, "ennemi", "ennemis") + " !"];
    if (S.parf >= 1 && (!moment || S.parf >= 2)) moment = ["✨", "Tu as lancé " + pluriel(S.parf, "Ultime parfaite", "Ultimes parfaites") + " au bon moment : bravo !"];   // Codeur 340
    if (!moment && S.esq >= 1) moment = ["💨", "Tu as esquivé " + pluriel(S.esq, "fois", "fois") + " : beaux réflexes !"];
    var inf = Math.round(S.degInf), rec = Math.round(S.degRec);
    // Codeur 350 : une barre « part des dégâts » (au lieu de deux gros nombres)
    var part = inf + rec > 0 ? Math.round(100 * inf / (inf + rec)) : -1;
    var degats = part < 0 ? null : ["💥", '<span class="pq-d"><span>Tu as fait <b>' + part + ' %</b> des dégâts</span>' +
      '<span class="pq-b' + (part < 50 ? " pq-bas" : "") + '" role="img" aria-label="' + part + ' pour cent des dégâts"><i style="width:' + Math.max(3, part) + '%"></i></span></span>'];
    var elem = null;
    if (S.fort && S.fortN >= 1) elem = ["⚡", "Avantage d'élément : " + puce(S.fort.el) + " est fort contre " + puce(S.fort.cible) + " !"];
    var conseilSuper = (S.supers >= 1 && !S.parf) ? ["🎯", "Lance ton attaque ultime quand l'anneau devient <b>vert</b> : elle sera parfaite !"] : null;
    if (gagne) {
      if (moment) L.push(moment);
      if (elem) L.push(elem);
      else if (conseilSuper) L.push(conseilSuper);
      if (degats) L.push(degats);
      if (!moment && L.length < 3) L.push(["🤝", "Bravo : ton équipe a bien joué ensemble !"]);
    } else {
      var advEl = null; for (var x in S.advEls) if (!advEl || S.advEls[x] > S.advEls[advEl]) advEl = x;
      if (degats) L.push(degats);
      if (moment) L.push(moment);
      var conseil = null;   // un seul conseil à la fois
      if (S.fortsAdv) conseil = "Les attaques " + puce(S.fortsAdv.el) + " adverses étaient fortes contre " + puce(S.fortsAdv.cible) + ". " + (advEl ? conseilElement(advEl) || "" : "");
      else if (S.faibleN > S.fortN && advEl) conseil = conseilElement(advEl);
      if (!conseil && conseilSuper) conseil = conseilSuper[1];
      if (!conseil && S.supers === 0) conseil = "Chaque coup qui touche remplit ta jauge Ultime : lance-la quand elle est pleine !";
      if (!conseil && rec > inf * 1.2) conseil = "Les buissons te cachent aux adversaires : approche-toi sans te faire voir et frappe en premier.";
      if (!conseil) conseil = "Pense à esquiver les tirs et à rester près de tes équipières.";
      L.push(["💡", conseil]);
    }
    return L.slice(0, 3);
  }
  function surveillerArene() {
    var M = W.ARENE && W.ARENE.etat && W.ARENE.etat();
    if (!M || M.sim || M.phase !== "fin" || !M.fin || !M.fin.pret || !M.ui || !M.ui.fen) return;
    var boite = M.ui.fen.querySelector(".ar-boite"); if (!boite || boite.querySelector(".pq") || !M.ui.fen.querySelector("#ar-re")) return;
    var S = A && A.M === M ? A : aEtat(M), gagne = M.fin.gagnant === 0;
    css();
    var lignes = lignesArene(S, gagne, M);
    var d = document.createElement("div"); d.innerHTML = bloc(gagne, lignes);
    var p = boite.querySelector("p"), el = d.firstChild;
    if (p && p.parentNode === boite) boite.insertBefore(el, p.nextSibling); else boite.insertBefore(el, boite.firstChild.nextSibling);
    P.derniere = { genre: "arene", gagne: gagne, lignes: lignes.map(function (l) { return l[1].replace(/<[^>]+>/g, ""); }), stats: { ko: S.ko, koMoi: S.koMoi, supers: S.supers, touchesSuper: S.touchesSuper, esq: S.esq, degInf: Math.round(S.degInf), degRec: Math.round(S.degRec), fortN: S.fortN } };
  }
  function brancherArene() {
    if (!W.ARENE || W.ARENE.surEvenement && W.ARENE.surEvenement.pq) return;
    var prec = W.ARENE.surEvenement;
    W.ARENE.surEvenement = function (type, d) {
      if (typeof prec === "function") { try { prec(type, d); } catch (e) { P.erreurs++; } }
      try { surEvenArene(type, d); } catch (e) { P.erreurs++; }
    };
    W.ARENE.surEvenement.pq = true;
  }

  P.etat = function () { return { combat: cur, arene: A, derniere: P.derniere, erreurs: P.erreurs }; };
  P.test = { lignesCombat: lignesCombat, lignesArene: lignesArene };
  function init() {
    try { enveloppes(); enveloppeFin(); brancherArene(); } catch (e) { P.erreurs++; console.error(e); }
    setInterval(function () { try { surveillerArene(); } catch (e) { P.erreurs++; } }, 250);
  }
  init();
})();
