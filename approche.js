// approche.js : L'APPROCHE DOUCE (A-FAIRE section 28, Codeur 88). Observer les vrais animaux sans les déranger.
// - Si le joueur COURT vers une créature sauvage (hors combat) ou un visiteur du refuge, elle s'écarte calmement de quelques mètres
//   (pas de panique, pas de disparition : elle marche, jamais plus de 5 m par approche, puis elle reste tranquille).
// - En MARCHANT, la distance de confort est plus petite ; ACCROUPI (touche « accroupi », réglable, ou bouton tactile « Doux »), le joueur
//   avance plus lentement et peut s'approcher tout près ; immobile, l'animal se laisse regarder.
// - Un petit indicateur discret en haut de l'écran montre « Calme » (ou « Pas calme : ralentis »).
// - RÈGLE VÉHICULES : à vélo, en barque ou sur une monture la vitesse ne compte JAMAIS comme une course (classe « marche » au plus, distance 3,2 m) ; on ne s'accroupit pas en véhicule.
// - « Calme / Pas calme » est lu une fois à voix haute quand il change (voix activée, stable 0,6 s, au plus toutes les 20 s).
// - Photo prise en douceur : meilleur cadrage et une étoile de plus, avec la mention « Photo réussie sans déranger ».
// - Une page du carnet (onglet « Approche ») explique en mots simples pourquoi on observe les animaux de loin, sans bruit.
// - Réglage « Approche douce » (menu.js, window.approcheActive) : « Non » désactive tout (accessibilité). Le mode Balade marche aussi.
// INTERFACE (globales, toutes appelées avec « typeof ») :
//   majApproche(dt, t, joueurPos)            chaque image (jeu.js) : vitesse, classe du joueur, créature la plus proche, indicateur
//   approcheEcarter(s, dt, dxj, dzj, dj)     sauvages.js, s_comportement : nombre (allure) si la créature gère elle-même sa réaction, sinon undefined
//   approcheTimide(rayonNormal)              sauvages.js : rayon de fuite des timides (plus petit si on est accroupi ou immobile)
//   approcheVitesse(mode)                    jeu.js, deplacer : 0.45 si accroupi à pied, sinon 1
//   approcheAccroupi() / approcheCameraBas()  jeu.js : pose accroupie du personnage et caméra plus basse (0 à 0,6 m)
//   approcheSeuil()                          distance de confort actuelle (m) ; 0 si l'effet est coupé
//   approchePhoto(info, x, z)                ajoute info.ap = 1 (et un meilleur cadrage) si la photo est prise en douceur
//   approcheHtml()                           contenu de l'onglet « Approche » du carnet (carnet.js)
//   etatApproche()                           petit résumé pour les tests
// DONNÉES : partie.approche = { douces: nombre de photos réussies sans déranger } (créé à la demande ; les anciennes parties n'ont rien).
"use strict";

(function () {
const SEUILS = { court: 10, marche: 3.2, immobile: 2, accroupi: 1.6 };   // distance (m) en dessous de laquelle l'animal s'écarte
const BUDGET = 5;        // mètres au plus que l'animal s'écarte pendant une approche
const APR = { horloge: 0, derniere: null, vit: 0, classe: "immobile", tog: false, dernierCourse: -999, tCherche: 0, cible: null, el: null, bt: null, texte: "", etatInd: "", nbEcart: 0, camBas: 0, dernierDit: -999, cleDit: "" };

function a_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function a_actif() { return !!a_sauf(() => typeof window.approcheActive !== "function" || window.approcheActive()); }
function a_etat() { try { return etat; } catch (e) { return "pre"; } }
function a_mode() { return a_sauf(() => typeof modeActuel === "function" ? modeActuel() : "marche") || "marche"; }
// vélo, barque, monture : la vitesse n'est pas une course (on ne s'accroupit pas non plus)
function a_vehicule() { return a_mode() !== "marche"; }
function a_accroupi() { return !a_vehicule() && !!(APR.tog || a_sauf(() => TOUCHES.tenue("accroupi", touches))); }
function approcheAccroupi() { return a_actif() && a_accroupi(); }
// caméra un peu plus basse (0 à 0,6 m) quand on est accroupi ; en douceur, ou tout de suite avec « Réduire les mouvements »
function approcheCameraBas() { return APR.camBas * 0.6; }
function a_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function approcheSeuil() { return a_actif() ? SEUILS[APR.classe] || SEUILS.marche : 0; }
function approcheVitesse(mode) { return a_actif() && a_accroupi() && (!mode || mode === "marche") ? 0.45 : 1; }
function approcheTimide(r) {
  if (!a_actif()) return r;
  if (APR.classe === "accroupi") return Math.min(r, 4.5);
  if (APR.classe === "immobile") return Math.min(r, 6);
  return r;
}

// la créature s'écarte à pas calmes ; renvoie l'allure (1 = marche) ou 0 (reste tranquille), ou undefined (rien à faire : comportement habituel)
function approcheEcarter(s, dt, dxj, dzj, dj) {
  if (!a_actif() || a_etat() === "combat") return undefined;
  const seuil = SEUILS[APR.classe] * (s.caractere === "timide" ? 1.25 : s.caractere === "curieuse" ? 0.8 : 1);
  if (dj >= seuil) return undefined;
  if (typeof s_pas !== "function") return undefined;
  let b = s.apB;
  if (!b) b = s.apB = { use: 0, t: APR.horloge };
  if (APR.horloge - b.t > 8) b.use = 0;          // une nouvelle approche : le budget revient
  b.t = APR.horloge;
  if (b.use >= BUDGET) { s.etat = "repos"; s.cible = null; s.chrono = 1; return 0; }   // elle a assez reculé : elle reste là, tranquille
  const v = Math.max((s.vit || 1.5) * 1.15, APR.classe === "court" ? 4.5 : 2.2);   // un petit trot tranquille, jamais une cavale
  if (s_pas(s, -dxj, -dzj, v, dt)) {
    b.use += v * dt; s.etat = "marche"; s.cible = null; s.chrono = 0.6; s.apMarche = APR.horloge;
    return 1;
  }
  s.etat = "repos"; s.cible = null; s.chrono = 1; return 0;   // coincée : elle reste tranquille
}

// la photo est-elle prise en douceur ? (près de l'animal, sans avoir couru vers un animal depuis 6 s)
function a_douce(x, z) {
  if (!a_actif()) return false;
  const p = a_sauf(() => joueur.position); if (!p) return false;
  const d = Math.hypot(p.x - x, p.z - z);
  return d < 7 && APR.horloge - APR.dernierCourse > 6;
}
function approchePhoto(info, x, z) {
  if (!info || !a_douce(x, z)) return false;
  info.ap = 1;
  info.c = Math.min(1, Math.round(((+info.c || 0) + 0.2) * 100) / 100);
  info.t = Math.min(1, Math.round(((+info.t || 0) + 0.05) * 100) / 100);
  const p = a_partie();
  if (p) { if (!p.approche || typeof p.approche !== "object") p.approche = {}; p.approche.douces = (p.approche.douces | 0) + 1; a_sauf(() => sauver()); }
  setTimeout(() => a_sauf(() => messageTemporaire("Photo réussie sans déranger ! Bien joué, tu as été doux.", 3200)), 1500);
  return true;
}
// la photo d'une créature sauvage : on enveloppe analyserPhoto (activites.js) sans toucher à son code
(function () {
  const orig = window.analyserPhoto;
  if (typeof orig !== "function" || orig.apEnv) return;
  const nouv = function (s) {
    const info = orig.apply(this, arguments);
    a_sauf(() => {
      if (!info || !info.n) return;
      let c = s && s.nom === info.n ? s : null;
      if (!c && typeof listeSauvages === "function") {
        let md = 99; const p = joueur.position;
        for (const k of listeSauvages()) { if (k.nom !== info.n || k.retiree) continue; const d = Math.hypot(k.x - p.x, k.z - p.z); if (d < md) { md = d; c = k; } }
      }
      if (c) approchePhoto(info, c.x, c.z);
    });
    return info;
  };
  nouv.apEnv = true; window.analyserPhoto = nouv;
})();

// ---------- chaque image ----------
function a_creerIndicateur() {
  if (APR.el) return;
  const st = document.createElement("style"); st.id = "ap_css";
  st.textContent = "#ap_ind{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:12;display:none;align-items:center;gap:6px;padding:4px 12px;border-radius:14px;background:rgba(0,0,0,.45);color:#fff;font:600 13px system-ui,sans-serif;pointer-events:none;white-space:nowrap;max-width:calc(100% - 140px);overflow:hidden;text-overflow:ellipsis}" +
    "#ap_ind i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#6fd36f}#ap_ind.inq i{background:#f0b040}" +
    "#ap_bt{position:absolute;right:8px;bottom:176px;width:56px;height:44px;border-radius:12px;border:2px solid rgba(255,255,255,.65);background:rgba(0,0,0,.4);color:#fff;font:700 13px system-ui,sans-serif;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}" +
    "#ap_bt small{font-size:9px;font-weight:400;opacity:.85}#ap_bt.on{background:rgba(60,140,60,.85);border-color:#fff}";
  document.head.appendChild(st);
  const el = document.createElement("div"); el.id = "ap_ind"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "off");
  el.innerHTML = "<i></i><span></span>"; document.body.appendChild(el); APR.el = el;
}
function a_boutonTactile() {
  if (APR.bt && APR.bt.isConnected) return;
  const r = document.getElementById("u_tact"); if (!r) return;
  const bt = document.createElement("div"); bt.id = "ap_bt"; bt.setAttribute("role", "button"); bt.setAttribute("aria-label", "S'accroupir pour observer en douceur (bouton à bascule)");
  bt.innerHTML = "Doux<small>accroupi</small>";
  const bascule = e => { e.preventDefault(); e.stopPropagation(); APR.tog = !APR.tog; bt.classList.toggle("on", APR.tog); };
  bt.addEventListener("pointerdown", bascule);
  r.appendChild(bt); APR.bt = bt;
}
// la créature la plus proche (sauvage visible ou visiteur du refuge) dans 14 m
function a_chercher(p) {
  let m = null, md = 14;
  a_sauf(() => { for (const s of listeSauvages()) {
    if (s.retiree || !s.objet || s.objet.visible === false) continue;
    const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < md) { md = d; m = { nom: s.nom, d, s, x: s.x, z: s.z }; }
  } });
  a_sauf(() => { if (typeof refugeVisiteurs === "function") for (const v of refugeVisiteurs()) {
    const d = Math.hypot(v.x - p.x, v.z - p.z); if (d < md) { md = d; m = { nom: v.nom, d, v, x: v.x, z: v.z }; }
  } });
  return m;
}
// lecture à voix haute (si la voix est activée) : une seule fois quand « Calme / Pas calme » change pour la même créature,
// après 0,6 s de stabilité et au plus toutes les 20 s ; une créature qui apparaît « calme » ne dit rien
function a_dire(inq, nom) {
  const cur = inq ? "i" : "c", d = APR.dit;
  if (!d || d.nom !== nom) { APR.dit = { nom, etat: cur, vu: cur, tv: APR.horloge }; return; }
  if (cur === d.etat) { d.vu = cur; return; }
  if (d.vu !== cur) { d.vu = cur; d.tv = APR.horloge; return; }
  if (APR.horloge - d.tv < 0.6) return;
  d.etat = cur;
  if (APR.horloge - APR.dernierDit < 20) return;
  if (!a_sauf(() => VOIX.actif() && !VOIX.etat().courante)) return;
  APR.dernierDit = APR.horloge;
  a_sauf(() => VOIX.lire(inq ? "Pas calme. Ralentis." : "Calme.", { origine: "approche-etat" }));
}
// jeu.js : au début d'un combat l'indicateur « Calme » n'a plus de sens (majApproche ne tourne plus hors exploration)
function approcheCacher() { if (APR.el) { APR.etatInd = ""; APR.el.style.display = "none"; } }
function majApproche(dt, t, p) {
  if (!p) return;
  APR.horloge += Math.min(dt, 0.1);
  // la vitesse réelle du joueur (lissée) ; un saut de téléportation n'est pas de la course
  if (APR.derniere && dt > 0) {
    const d = Math.hypot(p.x - APR.derniere.x, p.z - APR.derniere.z);
    const v = d / Math.min(dt, 0.1) > 40 ? 0 : d / Math.min(dt, 0.1);
    APR.vit += (v - APR.vit) * Math.min(1, dt * 6);
  }
  APR.derniere = { x: p.x, z: p.z };
  const acc = a_accroupi();
  const veh = a_vehicule();
  APR.classe = acc ? "accroupi" : (APR.vit > 12 && !veh) ? "court" : APR.vit > 1.5 ? "marche" : "immobile";   // en véhicule : jamais « court »
  { const cb = a_actif() && acc ? 1 : 0, red = a_sauf(() => mouvementsReduits()) === true;
    APR.camBas = red ? cb : APR.camBas + (cb - APR.camBas) * Math.min(1, Math.min(dt, 0.1) * 3); if (Math.abs(APR.camBas - cb) < 0.01) APR.camBas = cb; }
  const actif = a_actif();
  const pre = a_etat() === "pre";
  if (actif && pre && !APR.el) a_creerIndicateur();
  if (actif && pre) a_boutonTactile();
  if (APR.bt) APR.bt.style.display = actif ? "" : "none";
  APR.tCherche -= dt;
  if (APR.tCherche <= 0) { APR.tCherche = 0.2; APR.cible = actif && pre ? a_chercher(p) : null; }
  const c = APR.cible;
  if (c && APR.classe === "court") APR.dernierCourse = APR.horloge;
  if (!APR.el) return;
  if (!c || !actif || !pre) { if (APR.etatInd !== "") { APR.etatInd = ""; APR.el.style.display = "none"; } return; }
  // inquiète : elle vient de s'écarter (sauvage ou visiteur)
  let inq = false;
  if (c.s) inq = APR.horloge - (c.s.apMarche || -99) < 1.5;
  else if (c.v) { const cur = a_sauf(() => refugeVisiteurs().find(x => x.nom === c.nom)); inq = !!(cur && cur.ecart); }
  const lib = inq ? "Pas calme : ralentis" : "Calme";
  const cle = (inq ? "i" : "c") + c.nom + (acc ? "a" : "");
  a_dire(inq, c.nom);
  if (cle !== APR.etatInd) {
    APR.etatInd = cle;
    APR.el.className = inq ? "inq" : "";
    APR.el.lastChild.textContent = lib + " · " + c.nom + (acc ? " · tu es accroupi" : "");
    APR.el.style.display = "flex";
  }
}

// ---------- la page du carnet ----------
function approcheHtml() {
  const p = a_partie(), n = p && p.approche ? p.approche.douces | 0 : 0;
  const k = a_sauf(() => TOUCHES.k("accroupi")) || "X";
  const kc = a_sauf(() => TOUCHES.k("courir")) || "Maj";
  return `<div id="ap_page" style="line-height:1.45">
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0;flex:1">🔭 Observer sans déranger</h3><button type="button" class="k_btn" onclick="approcheEcouter()">🔊 Écouter</button></div>
  <p>Dans la vraie nature, les animaux sauvages sont très prudents. Pour bien les observer, il faut les laisser tranquilles.</p>
  <h3>Pourquoi de loin et sans bruit ?</h3>
  <ul>
  <li>Un animal qui a peur se sauve en courant. Il se fatigue et il peut laisser derrière lui ses petits, son nid ou son repas.</li>
  <li>Les bruits forts et les gestes brusques lui font peur. Quand on marche doucement et qu'on parle tout bas, il reste calme et on le voit plus longtemps.</li>
  <li>Si on s'accroupit, on paraît plus petit et moins menaçant. Et si on s'arrête, l'animal reprend vite ce qu'il faisait.</li>
  </ul>
  <h3>Pourquoi on ne les nourrit pas et on ne les touche pas ?</h3>
  <ul>
  <li><b>Pas de nourriture.</b> Notre nourriture, comme le pain ou les restes, peut les rendre malades. Et un animal habitué à être nourri oublie de chercher seul, ou s'approche trop des gens et des routes. Une mangeoire avec des graines, installée avec un adulte, est une meilleure idée.</li>
  <li><b>Pas de caresses.</b> Un animal sauvage n'est pas un animal de compagnie : il peut avoir peur, se défendre, ou avoir des puces ou des microbes. Nos mains laissent aussi une odeur qui peut gêner les mamans avec leurs petits.</li>
  <li><b>Un petit oiseau seul au sol ?</b> Souvent, ses parents sont tout près et veillent sur lui. On s'éloigne et on le laisse. Pour un animal vraiment blessé, on prévient un adulte.</li>
  </ul>
  <h3>Comment un animal montre qu'il est inquiet</h3>
  <p>Il arrête de manger, il lève la tête, il te regarde, ou il recule. Quand tu vois ça : <b>arrête-toi</b>, ne bouge plus, puis recule doucement. Les jumelles et le zoom de l'appareil photo permettent de regarder de plus loin.</p>
  <h3>Dans le jeu</h3>
  <ul>
  <li>Si tu <b>cours</b> (${esc(kc)}) vers une créature, elle s'écarte calmement de quelques pas.</li>
  <li>En marchant doucement, tu peux t'approcher plus près. <b>Accroupi</b> (garde la touche ${esc(k)} appuyée, ou le bouton « Doux » sur téléphone), tu avances plus lentement et tu peux t'approcher encore plus près.</li>
  <li>Le petit repère en haut de l'écran dit <b>« Calme »</b> quand la créature est tranquille.</li>
  <li>Une photo prise tout en douceur vaut une étoile de plus : « Photo réussie sans déranger ».</li>
  <li>Cet effet se coupe dans les réglages (« Approche douce »).</li>
  </ul>
  <p>Photos réussies sans déranger : <b>${n}</b>.</p>
  </div>`;
}
function approcheEcouter() { a_sauf(() => { const el = document.getElementById("ap_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "approche" }); }); }

function etatApproche() { return { classe: APR.classe, vit: Math.round(APR.vit * 10) / 10, seuil: approcheSeuil(), accroupi: a_accroupi(), tog: APR.tog, cible: APR.cible ? { nom: APR.cible.nom, d: Math.round(APR.cible.d * 10) / 10, visiteur: !!APR.cible.v } : null, indicateur: APR.el && APR.el.style.display !== "none" ? APR.el.textContent : "", dernierCourse: APR.dernierCourse, horloge: APR.horloge, douces: (a_partie() && a_partie().approche || {}).douces | 0 }; }

window.approcheAccroupi = approcheAccroupi; window.approcheCameraBas = approcheCameraBas; window.majApproche = majApproche; window.approcheCacher = approcheCacher; window.approcheEcarter = approcheEcarter; window.approcheTimide = approcheTimide; window.approcheVitesse = approcheVitesse;
window.approcheSeuil = approcheSeuil; window.approchePhoto = approchePhoto; window.approcheHtml = approcheHtml; window.approcheEcouter = approcheEcouter; window.etatApproche = etatApproche;
})();
