// acces.js : accessibilité (Codeur 109). Trois réglages dans « Réglages » (menu.js : daltonien, contraste, texteAere).
// menu.js met seulement une classe sur <html> : ac-dalto, ac-contraste, ac-aere. Tout est ici, en CSS, avec « html.ac-… » + !important
// pour passer devant les styles de chaque fenêtre. Réglages sur « Non » : aucune classe, aucune règle ne s'applique, rien ne change.
// Aucun téléchargement : polices du système (Verdana / Tahoma / Trebuchet), palette sûre (Okabe-Ito : bleu, orange, vert bleuté, jaune).
(function () {
  var D = "html.ac-dalto ", C = "html.ac-contraste ", A = "html.ac-aere ";
  var PAL = { "Feu": ["#d55e00", "#fff"], "Eau": ["#0072b2", "#fff"], "Plante": ["#00795a", "#fff"], "Pierre": ["#6b6b6b", "#fff"], "Terre": ["#8a5a2b", "#fff"],
    "Air": ["#56b4e9", "#000"], "Électrique": ["#f0e442", "#000"], "Métal": ["#b8b8b8", "#000"], "Glace": ["#e6f4ff", "#000"], "Neutre": ["#cfcfcf", "#000"] };
  var css = "";
  // préfixe CHAQUE sélecteur d'une liste (sinon seul le premier dépend de la classe html.ac-…)
  function pre(p, sel) { var o = [], d = 0, a = 0, i, c; for (i = 0; i < sel.length; i++) { c = sel[i]; if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === "," && d === 0) { o.push(sel.slice(a, i)); a = i + 1; } } o.push(sel.slice(a)); return p + o.join("," + p); }
  // ---------- 1. couleurs pour daltoniens : forme + motif + palette sûre ----------
  Object.keys(PAL).forEach(function (e) {
    css += D + '.pastille[data-el="' + e + '"]{background:' + PAL[e][0] + " !important;color:" + PAL[e][1] + " !important}";
  });
  css += D + ".pastille{border:2px solid #000;font-weight:800}" +
    // barres de vie : pleine = bleu uni ; moyenne = pointillés orange ; basse = rayures rouges et blanches, plus épaisse
    pre(D, ".barre,.j_barre,.ai_pv") + "{height:11px !important;border:1px solid #000}" +
    pre(D, ".barre>div,.j_barre>div,.ai_pv>div") + "{background:#0072b2 !important}" +
    pre(D, ".barre>div.moyen,.j_barre>div.moyen") + "{background:repeating-linear-gradient(90deg,#e69f00 0 6px,#fff 6px 9px) !important}" +
    pre(D, ".barre>div.bas,.j_barre>div.bas") + "{background:repeating-linear-gradient(45deg,#b3001b 0 5px,#fff 5px 9px) !important}" +
    D + ".duo-bloc.duo-actif{border:3px dashed #000 !important}" +
    // calme / pas calme : rond bleu avec ✓, ou carré orange avec !
    D + "#ap_ind i{width:16px !important;height:16px !important;background:#0072b2 !important;color:#fff;font:700 12px/16px system-ui,sans-serif;text-align:center}" +
    D + "#ap_ind i::after{content:'✓'}" +
    D + "#ap_ind.inq i{background:#d55e00 !important;border-radius:3px !important}" +
    D + "#ap_ind.inq i::after{content:'!'}" +
    // bonne / mauvaise réponse : ✓ ou ✗ devant, bleu pour juste, orange rayé pour faux
    D + ".fc_cs .fc_b.fc_bon{background:#0072b2 !important;color:#fff !important}" +
    D + ".fc_cs .fc_b.fc_mauvais{background:repeating-linear-gradient(45deg,#d9d2c8 0 6px,#f3eee8 6px 12px) !important;color:#222 !important}" +
    pre(D, ".fc_bon::before,.tr_bon::before,.n-bon::before,.e-bon::before,.fc_ok::before,.rf_ok::before,.tr_ok::before,.cy_ok::before,.mr_ok::before,.mre_ok::before,.o-ok::before") + "{content:'✓ ';font-weight:800}" +
    D + ".co_ok::before{content:'✓ ';font-weight:800}.co_mal::before{content:'✗ ';font-weight:800}" +
    pre(D, ".fc_mauvais::before,.fc_non::before,#tr_retour_msg:not([hidden])::before,#n-retour:not([hidden])::before,#e-retour:not([hidden])::before") + "{content:'✗ ';font-weight:800}" +
    pre(D, ".fc_ok,.tr_ok,.n-bon,.cy_ok,.mr_ok,.mre_ok,.o-ok,.tr_carte .tr_ok") + "{color:#005a8d !important}" +
    D + ".fc_non{color:#ffd0a0 !important}" +
    pre(D, "#mi_cadre.mi_ok,#o_jauge.o_ok,.tr_carte.pris,.mu_vit.ok") + "{border:3px solid #0072b2 !important}" +
    // boutons verts de validation : bleu uni + bordure noire épaisse + icône ▶ (pas seulement la couleur)
    pre(D, ".tr_bt.v,.n-b.vert,.e-b.vert,.fc_b.fc_v,.g_btn.g_vert,.u_gros.u_v,.acc_bt.acc_v") + "{border:3px solid #000 !important;box-shadow:0 0 0 2px #fff !important}" +
    pre(D, ".tr_bt.v,.n-b.vert,.fc_b.fc_v") + "{background:#0072b2 !important;color:#fff !important}" +
    D + ".e-b.vert{background:#f0e442 !important;color:#000 !important;border-color:#fff !important;box-shadow:0 0 0 2px #000 !important}" +
    pre(D, ".tr_bt.v::before,.n-b.vert::before,.e-b.vert::before,.fc_b.fc_v::before,.g_btn.g_vert::before") + "{content:'\\25B6\\00a0';font-weight:800}" +
    // étoiles / nuages : mauvais choix écarté = barré + grisé + bordure pointillée ; message d'erreur avec ✗ et bordure orange
    pre(D, ".n-b[disabled],.e-b[disabled]") + "{border:2px dashed #555 !important;opacity:.6 !important}" +
    pre(D, "#n-retour:not([hidden]),#e-retour:not([hidden])") + "{border:3px solid #d55e00 !important}" +
    D + ".e-bon::before{content:'✓ ';font-weight:800}" +
    pre(D, ".u_gros.u_v,.acc_bt.acc_v,.g_btn.g_vert") + "{background:#0072b2 !important}" +
    pre(D, ".u_gros.u_r,.acc_bt.acc_r,.g_btn.g_rouge,.j_btn.rouge") + "{background:#b34700 !important}";
  // ---------- 2. contraste élevé ----------
  var FEN = ":is(.fenetre,#oubli,#aide-plein,#u_fond,#k_fond,#mc_fond,.t-fen,.h-fen,.v-fen,#j_fond,#rf_fond,#tr_fond,#tro_fond,#cy_fond,#mr_fond,#mre_fond,#em_fond,#pl_fond,#gr_fond,#rc_fond,#rc_pan,#ae_fond,#pt_fond,#pg_fond,#mu_fond,#o-fond,#pe_fond,#jb_fond,#sf_fond,#ai_fond,#co_fond,#fe_fond,#om_fond)>*";
  css += C + ":root{--carte:#fff;--texte:#000}" +
    C + FEN.replace(">*", "").slice(0) + "{background:rgba(0,0,0,.82) !important}" +
    C + FEN + ":not(.fc_cs):not([id^=e-]){background:#fff !important;color:#000 !important;border:3px solid #000 !important}" +
    pre(C, ".membre,.fiche:not(.duo),.duo-bloc,#message,.k_case,.u_att,.u_msg,.tr_note,.tr_bon,.tr_carte,.n-msg") + "{background:#fff !important;color:#000 !important;border:3px solid #000 !important}" +
    C + ".fiche.duo{background:transparent !important;border:0 !important}" +
    pre(C, "#actions button,#autres button,#equipe-combat button,#oubli button,#sac button") + "{background:#fff !important;color:#000 !important;border:3px solid #000 !important;box-shadow:none !important}" +
    pre(C, "#aide,#info,#u_avis,#u_fps,#ap_ind") + "{background:#000 !important;color:#fff !important;border:2px solid #fff}" +
    C + "#invite{background:#fff !important;color:#000 !important;border:3px solid #000 !important}" +
    C + FEN + " :is(p,li,small,span,div,label,h1,h2,h3,h4,td,th,b,i,em,strong,a):not(.pastille):not(.pastille *):not(button *):not(.fc_cs *):not(.u_v):not(.u_r):not(.k_btn):not(.cap):not(.num){color:#000 !important;opacity:1 !important}" +
    C + FEN + " :is(small,.cap,.k_note){color:#1a1a1a !important;opacity:1 !important}" +
    pre(C, "button,select,input") + "{border:2px solid #000}" +
    pre(C, "button:focus,select:focus,input:focus,[tabindex]:focus") + "{outline:4px solid #ffbf00 !important;outline-offset:2px}" +
    C + ".pastille{border:2px solid #000}" +
    C + ".barre{background:#fff !important;border:2px solid #000}";
  // fenêtres volontairement sombres (g_fond, feu de camp, étoiles) : elles restent sombres, texte très clair, bordure blanche nette, boutons bien visibles
  css += C + "#g_fond.g_gen{background:#000 !important;color:#fff !important}" +
    C + "#g_fond.g_alb{background:rgba(0,0,0,.92) !important}" +
    C + "#g_fond :is(h1,h2,p,div,b,span):not(.g_boite):not(.g_boite *){color:#fff !important}" +
    C + "#g_fond :is(.g_res div,.g_eq div){background:#000 !important;border:2px solid #fff !important}" +
    C + "#g_fond .g_boite{background:#fff !important;color:#000 !important;border:3px solid #000 !important}" +
    C + "#g_fond .g_boite :is(h2,p,span,div,b,small){color:#000 !important;opacity:1 !important}" +
    C + "#g_fond .g_btn{background:#ffd400 !important;color:#000 !important;border:3px solid #fff !important;box-shadow:0 0 0 2px #000 !important}" +
    C + "#g_fond .g_boite .g_btn{border-color:#000 !important;box-shadow:none !important}" +
    C + "#g_fond .g_btn.g_gris{background:#fff !important}" +
    C + "#g_fond .g_btn.g_rouge{background:#fff !important;border-style:dashed !important}" +
    C + "#g_fond .g_btn.g_vert{background:#ffd400 !important}" +
    C + "#g_fond .g_vig{border-color:#000 !important}" +
    C + "#fc_fond{background:rgba(0,0,0,.9) !important}" +
    C + "#fc_boite{background:#000 !important;color:#fff !important;border:5px solid #fff !important}" +
    C + "#fc_boite :is(h2,p,span,div,b,li,small){color:#fff !important;opacity:1 !important}" +
    C + "#fc_boite .fc_b:not(.fc_bon):not(.fc_mauvais){background:#fff !important;color:#000 !important;border:3px solid #ffd400 !important}" +
    C + "#fc_boite .fc_cs .fc_b{background:#fff !important;color:#000 !important;border:3px solid #ffd400 !important}" +
    C + "#fc_boite .fc_cs .fc_b.fc_bon{background:#fff !important;color:#000 !important;border:5px solid #00ff6a !important}" +
    C + "#fc_boite .fc_cs .fc_b.fc_mauvais{background:#444 !important;color:#fff !important;border:3px dashed #fff !important}" +
    C + ".fc_ok{color:#7dff9a !important}.fc_non{color:#ffc27a !important}" +
    C + "#e-panneau{background:#000 !important;color:#fff !important;border:4px solid #fff !important}" +
    C + "#e-panneau :is(h2,h3,p,li,span,div,b,small){color:#fff !important;opacity:1 !important}" +
    C + "#e-panneau .e-b{background:#fff !important;color:#000 !important;border:3px solid #ffd400 !important;box-shadow:none !important}" +
    C + "#e-panneau .e-b.vert{background:#ffd400 !important;border-color:#fff !important}" +
    C + "#e-panneau .e-b.gris{background:#000 !important;color:#fff !important;border-color:#fff !important}" +
    C + "#e-panneau .e-b[disabled]{background:#333 !important;color:#fff !important;border-style:dashed !important;opacity:1 !important}" +
    C + "#e-panneau :is(.e-msg,.e-note,.e-conseil,.e-carte){background:#000 !important;color:#fff !important;border:3px solid #fff !important}" +
    C + "#e-panneau .e-troph{color:#000 !important;border-color:#000 !important}" +
    C + "#n-panneau{background:#fff !important;color:#000 !important;border:4px solid #000 !important}" +
    C + "#n-panneau :is(h2,h3,p,li,span,div,b,small){color:#000 !important;opacity:1 !important}" +
    C + "#n-panneau .n-b{background:#fff !important;color:#000 !important;border:3px solid #000 !important;box-shadow:none !important}" +
    C + "#n-panneau .n-b.vert{background:#ffd400 !important}" +
    C + "#n-panneau .n-b.bleu{background:#000 !important;color:#fff !important}" +
    C + "#n-panneau .n-b[disabled]{background:#ddd !important;border-style:dashed !important;opacity:1 !important}" +
    C + "#n-panneau :is(.n-msg,.n-annonce,.n-orage,.n-carte,.n-troph){background:#fff !important;color:#000 !important;border:3px solid #000 !important}" +
    C + "#fc_boite .fc_bon::before{content:'✓ ';font-weight:800}#fc_boite .fc_mauvais::before{content:'✗ ';font-weight:800}" +
    C + "#ap_ind{font-weight:800}";
  // ---------- 3. texte aéré : police simple, lettres et lignes espacées ----------
  css += pre(A, "body,button,select,input,textarea,.boite,.fiche,.membre,#message,#aide,#invite,#info") + "{font-family:Verdana,Tahoma,'Trebuchet MS','DejaVu Sans',system-ui,sans-serif !important}" +
    A + ":is(" + FEN.replace(">*", "") + ",#equipe,#aide,#invite,#info,#bas-combat,.fiche,#mi_cadre,.cs-bulle,#u_avis,#ap_ind) *{font-family:Verdana,Tahoma,'Trebuchet MS','DejaVu Sans',system-ui,sans-serif !important;letter-spacing:.06em !important;word-spacing:.16em !important;line-height:1.7 !important;font-style:normal !important}" +
    A + ":is(" + FEN.replace(">*", "") + ",#equipe,#aide,#invite,#info,#bas-combat,.fiche,#mi_cadre,.cs-bulle) :is(p,li,div,label,small,span){text-align:left}" +
    A + "button{line-height:1.45 !important}" +
    A + ":is(" + FEN.replace(">*", "") + ") :is(p,li){margin-bottom:.6em}";
  var s = document.createElement("style"); s.id = "ac_css"; s.textContent = css; document.head.appendChild(s);
})();
