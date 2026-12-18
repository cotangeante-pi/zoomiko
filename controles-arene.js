// controles-arene.js : les commandes de l'arène (Codeur 294, phase F).
// - TACTILE : joystick flottant à gauche (on pose le pouce où l'on veut dans la moitié gauche), à droite un gros bouton d'attaque
//   (un appui = tir automatique vers l'adversaire le plus proche, tenu = tir continu, GLISSER = viser avec une ligne, relâcher = tirer),
//   un bouton de super (grisé tant que la jauge n'est pas pleine, lueur quand elle est prête ; même principe : appui = auto, glisser = viser),
//   un petit bouton d'esquive et 3 portraits qui montrent ton relais (Codeur 305 : plus de changement de créature : la suivante entre toute seule). Plusieurs doigts en même temps (bouger + viser).
//   Les boutons n'apparaissent que sur un appareil tactile (écran « pointer: coarse », ?tactile=1) ou dès qu'on touche l'écran.
// - MANETTE : lue par arene.js (stick gauche = bouger, stick droit = viser, gâchettes / A = attaque, X Y RB LT = super, B = esquive, LB = suivante).
//   Ici en plus : stick droit poussé = tir dans cette direction (deux sticks), super visée au stick droit, croix = qui entre en premier / ta suivante (arene.js).
// - CLAVIER / SOURIS : tout est dans arene.js ; ici seulement l'aide du bas de l'écran, qui suit le dernier appareil utilisé.
// Branchement : window.ARENE_ENTREE(f, dt, M) est consultée par entreesJoueur() d'arene.js (un seul crochet) et rend
//   { mx, mz, atk, ax, az, sup (true | {dx, dz}), esq, change (inutilisé depuis le Codeur 305) } ; l'interface est ajoutée dans #ar-ui (arene.js cache tout le reste du <body>).
"use strict";

(function () {
  const OUT = { mx: 0, mz: 0, atk: false, ax: 0, az: 0, sup: false, esq: false, change: -1 };
  const C = { mode: "clavier", tactileOk: false, force: false, ui: null, f: null, M: null, boucle: 0 };
  const now = () => performance.now();
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------- appareil ----------
  function coarse() {
    try { if (typeof window.estTactile === "function") return !!window.estTactile(); } catch (e) { /* rien */ }   // le réglage « Commandes tactiles » du menu (auto / toujours / jamais)
    try { return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); } catch (e) { return false; }
  }
  C.force = /[?&]tactile=1/.test(location.search);
  C.tactileOk = C.force || coarse();
  C.mode = C.tactileOk ? "tactile" : "clavier";
  function changerMode(m) { if (C.mode !== m) { C.mode = m; majAide(); majAffichage(); } }
  window.addEventListener("pointerdown", e => { if (e.pointerType === "touch") { C.tactileOk = true; changerMode("tactile"); } }, true);
  window.addEventListener("keydown", e => { if (C.ui && e.key && (e.key.length === 1 || /^(Arrow|Shift|Tab|Enter)/.test(e.key))) changerMode("clavier"); }, true);
  window.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && C.ui && !C.force) changerMode("clavier"); }, true);

  const AIDES = {
    clavier: "ZQSD ou flèches : bouger · Espace ou clic (la souris vise) : attaque · E : ultime · Maj : esquive",
    manette: "Stick gauche : bouger · stick droit : viser et tirer · A ou R2 : attaque · X ou L2 : ultime · B : esquive",
    tactile: "Joystick : bouger · Attaque : tirer · ULTIME quand il brille"
  };
  function majAide() {
    const M = C.M; if (!M || !M.ui) return;
    const t = AIDES[C.mode];
    if (M.ui.aide && M.ui.aide.style.display !== "none" && M.ui.aide.textContent !== t) {
      M.ui.aide.textContent = t;
      if (M.dureeJeu < 3) M.ui.aide.style.opacity = "1";
    }
    if (M.ui.fen) {
      const ps = M.ui.fen.querySelectorAll(".ar-boite p small");
      for (const s of ps) if (/^(Joystick|ZQSD|Stick)/.test(s.textContent) && s.textContent !== t) s.textContent = t;
    }
  }

  // ---------- manette (lecture légère : croix, stick droit, mode) ----------
  const pads = { prec: [], stick: [0, 0], supPrec: false, croix: 0, sup: false };
  function lirePads() {
    let l = null; try { l = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { l = null; }
    pads.stick[0] = pads.stick[1] = 0; let croix = 0, sup = false, actif = false, entree = false, reprise = false;
    if (l) for (const p of l) {
      if (!p || !p.connected) continue;
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed);
      const rx = p.axes[2] || 0, ry = p.axes[3] || 0, m = Math.hypot(rx, ry);
      if (m > 0.45) { pads.stick[0] += rx / m; pads.stick[1] += ry / m; }
      sup = sup || b(2) || b(3) || b(5) || b(6);
      if ((b(0) && !pads.prec[0]) || (b(1) && !pads.prec[1]) || (b(9) && !pads.prec[9])) reprise = true;   // A / B / Start
      if (b(0) && !pads.prec[0]) entree = true;   // A : lancer le match (écran avant), choisir ta suivante (après un K.O.) ou quitter (écran de fin)
      for (let i = 0; i < p.buttons.length && i < 17; i++) { pads.prec[i] = b(i); if (pads.prec[i]) actif = true; }
      const lx = p.axes[0] || 0, ly = p.axes[1] || 0;
      if (m > 0.5 || lx * lx + ly * ly > 0.4) actif = true;
    }
    if (actif) changerMode("manette");
    // en pause arene.js ne lit plus la manette : A, B ou Start (pressé APRÈS le début de la pause) reprennent le match
    const enPause = !!(C.M && C.M.pause);
    if (reprise && enPause && pads.pausePrec) { try { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); } catch (e) { /* rien */ } }
    pads.pausePrec = enPause;
    if (entree && C.M && (C.M.phase === "avant" || C.M.choixSuite || (C.M.phase === "fin" && C.M.fin && C.M.fin.pret))) {
      try { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); } catch (e) { /* rien */ }
    }
    pads.croix = croix || pads.croix; pads.sup = sup;
  }

  // ---------- interface tactile ----------
  const CSS = `
body.en-arene { touch-action: none; overscroll-behavior: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#ar-tact { display: none !important; }
#ar-ui .ar-fen { align-items: flex-start; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; touch-action: pan-y; }
#ar-ui .ar-boite { margin: auto; }
@media (max-height: 560px) { #ar-ui .ar-fen { padding: 6px; } #ar-ui .ar-boite { padding: 8px 14px; } #ar-ui .ar-boite h1 { font-size: 22px; margin: 0; } #ar-ui .ar-vs { margin: 6px 0; } #ar-ui .ar-eq { gap: 3px; } #ar-ui .ar-p { padding: 3px 8px; font-size: 13px; } #ar-ui .ar-boite p { margin: 2px 0; font-size: 14px; } #ar-ui .ar-choix h2 { margin: 2px 0; } }
@media (max-width: 460px) { #ar-ui .ar-fen { padding: 6px; } #ar-ui .ar-boite { padding: 12px 12px; } #ar-ui .ar-p { padding: 4px 8px; } #ar-ui .ar-vs { gap: 6px; margin: 8px 0; } }
#ar-ui.ac-on .ar-super { display: none !important; }
#ar-ui.ac-on .ar-aide { bottom: 6px; font-size: 11px; padding: 3px 8px; max-width: calc(100% - 20px); line-height: 1.2; white-space: nowrap; pointer-events: none; }   /* Codeur 330 : aide tactile compacte tout en bas (sous le joystick et les boutons), sur une ligne */
#ar-ui #ar-ctl { position: absolute; inset: 0; pointer-events: none; touch-action: none; -webkit-touch-callout: none; --ab: 46px; --at: 108px; --st: 84px; --et: 62px; --jr: 130px; --zt: 210px; --zw: 40%; --pl: 196px; }
@media (orientation: landscape) and (max-height: 560px) { #ar-ui #ar-ctl { --ab: 22px; --at: 98px; --st: 78px; --et: 58px; --jr: 120px; --zt: 175px; --zw: 46%; --pl: 22px; } #ar-ui.ac-on .ar-aide { bottom: 4px; max-width: calc(100% - 340px); } }
#ar-ctl .ac-zone { position: absolute; left: 0; width: var(--zw); top: var(--zt); bottom: 0; pointer-events: auto; touch-action: none; }
#ar-ctl .ac-joy { position: absolute; left: calc(26px + env(safe-area-inset-left, 0px)); bottom: calc(var(--ab) - 4px); width: var(--jr); height: var(--jr); border-radius: 50%; background: rgba(255,255,255,.14); border: 3px solid rgba(255,255,255,.45); pointer-events: none; opacity: .8; }
#ar-ctl .ac-joy.on { opacity: 1; background: rgba(255,255,255,.2); }
#ar-ctl .ac-joy i { position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 50%; background: rgba(255,255,255,.55); }
#ar-ctl .ac-b { position: absolute; border-radius: 50%; border: 3px solid rgba(255,255,255,.75); background: rgba(40,70,40,.5); color: #fff; font: 800 15px system-ui, sans-serif; display: flex; align-items: center; justify-content: center; text-align: center; pointer-events: auto; touch-action: none; -webkit-tap-highlight-color: transparent; text-shadow: 0 1px 3px rgba(0,0,0,.6); transition: opacity .2s, background .2s; }
#ar-ctl .ac-b.press { background: rgba(255,255,255,.35); }
#ar-ctl .ac-b i { position: absolute; left: 50%; top: 50%; width: 36px; height: 36px; margin: -18px 0 0 -18px; border-radius: 50%; background: rgba(255,255,255,.7); display: none; pointer-events: none; }
#ar-ctl .ac-b.vise i { display: block; }
#ar-ctl .ac-a { right: calc(18px + env(safe-area-inset-right, 0px)); bottom: var(--ab); width: var(--at); height: var(--at); font-size: 19px; background: rgba(170,50,40,.5); border-color: rgba(255,200,190,.85); }
#ar-ctl .ac-s { right: calc(18px + var(--at) + 14px + env(safe-area-inset-right, 0px)); bottom: calc(var(--ab) - 4px); width: var(--st); height: var(--st); background: rgba(120,100,20,.45); border-color: rgba(255,230,140,.7); }
#ar-ctl .ac-s.gris { opacity: .4; filter: grayscale(.6); }
#ar-ctl .ac-s.pret { opacity: 1; border-color: #fff6a8; background: rgba(190,150,20,.7); box-shadow: 0 0 18px 6px rgba(255,225,74,.85); animation: ac-lueur 1.8s ease-in-out infinite alternate; }
#ar-ctl .ac-s .ac-mot { position: relative; pointer-events: none; line-height: 1.05; }
#ar-ctl .ac-s.pret .ac-mot { font-size: 14px; }
#ar-ctl .ac-s.pret.bon .ac-mot { font-size: 11px; color: #fffbd0; }
#ar-ctl .ac-s.pret.bon { border-color: #b8ff9a; background: rgba(150,170,30,.8); }
#ar-ctl .ac-s { transition: background-color .3s, border-color .3s; }
#ar-ctl .ac-s .ac-anneau { position: absolute; inset: -6px; border-radius: 50%; border: 3px solid rgba(255,246,168,.9); pointer-events: none; display: none; transform-origin: 50% 50%; will-change: transform, opacity; }
#ar-ctl .ac-s.pret.bon .ac-anneau { border-color: #b8ff9a; }
@keyframes ac-lueur { from { box-shadow: 0 0 10px 3px rgba(255,225,74,.6); } to { box-shadow: 0 0 24px 9px rgba(255,235,120,.95); } }
#ar-ctl .ac-s .ac-jauge { position: absolute; inset: -3px; border-radius: 50%; pointer-events: none; -webkit-mask: radial-gradient(circle, transparent 58%, #000 60%); mask: radial-gradient(circle, transparent 58%, #000 60%); }
#ar-ctl .ac-e { right: calc(26px + env(safe-area-inset-right, 0px)); bottom: calc(var(--ab) + var(--at) + 14px); width: var(--et); height: var(--et); font-size: 13px; background: rgba(30,70,110,.5); border-color: rgba(190,225,255,.8); }
#ar-ctl .ac-p { position: absolute; display: flex; gap: 14px; left: 50%; transform: translateX(-50%); bottom: var(--pl); pointer-events: none; padding-bottom: 14px; }
#ar-ctl .ac-por { position: relative; width: 54px; height: 54px; border-radius: 50%; border: 3px solid rgba(255,255,255,.6); background: rgba(20,40,24,.6); color: #fff; font: 800 22px system-ui, sans-serif; display: flex; align-items: center; justify-content: center; pointer-events: none; touch-action: none; -webkit-tap-highlight-color: transparent; }
#ar-ctl .ac-por.actif { border-color: #ffe14a; box-shadow: 0 0 10px 2px rgba(255,225,74,.7); background: rgba(50,80,30,.8); }
#ar-ctl .ac-por.ko { opacity: .35; }
#ar-ctl .ac-por .ac-pv { position: absolute; inset: -3px; border-radius: 50%; pointer-events: none; -webkit-mask: radial-gradient(circle, transparent 60%, #000 62%); mask: radial-gradient(circle, transparent 60%, #000 62%); }
#ar-ctl .ac-por small { position: absolute; bottom: -15px; left: 50%; transform: translateX(-50%); font: 700 10px system-ui, sans-serif; white-space: nowrap; max-width: 76px; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 3px #000; }
#ar-ctl .ac-por .ac-pret { position: absolute; top: -5px; right: -5px; width: 14px; height: 14px; border-radius: 50%; background: #ffe14a; box-shadow: 0 0 8px #ffe14a; display: none; }
#ar-ctl .ac-por.sup .ac-pret { display: block; }
#ar-ctl .ac-mire { position: absolute; height: 8px; margin-top: -4px; border-radius: 4px; transform-origin: 0 50%; pointer-events: none; display: none; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.9)); }
#ar-ctl .ac-mire.super { background: linear-gradient(90deg, rgba(255,225,74,0), rgba(255,225,74,.95)); height: 12px; margin-top: -6px; }
#ar-ctl .ac-mire::after { content: ""; position: absolute; right: -4px; top: 50%; width: 22px; height: 22px; margin-top: -11px; border-radius: 50%; border: 4px solid #fff; box-sizing: border-box; }
#ar-ctl .ac-mire.super::after { border-color: #ffe14a; }
`;
  function css() {
    if (document.getElementById("ac-css")) return;
    const s = document.createElement("style"); s.id = "ac-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  // état des doigts
  const joy = { id: null, x0: 0, y0: 0, vx: 0, vy: 0 };
  const att = { id: null, t0: 0, x0: 0, y0: 0, vise: false, ax: 0, az: 0, tire: 0, tx: 0, tz: 0, auto: false };
  const sup = { id: null, x0: 0, y0: 0, vise: false, ax: 0, az: 0, envoi: null };
  let esqPend = false, changePend = -1;
  const JR = 54;   // rayon du joystick, en pixels

  function construire(racine) {
    css();
    const el = document.createElement("div"); el.id = "ar-ctl";
    el.innerHTML = `<div class="ac-zone"></div><div class="ac-joy"><i></i></div>
      <div class="ac-mire" id="ac-mire"></div>
      <div class="ac-b ac-s gris" id="ac-s"><span class="ac-mot">ULTIME</span><div class="ac-jauge"></div><div class="ac-anneau"></div><i></i></div>
      <div class="ac-b ac-a" id="ac-a">Attaque<i></i></div>
      <div class="ac-b ac-e" id="ac-e">Esquive</div>
      <div class="ac-p" id="ac-p"></div>`;
    racine.appendChild(el);
    C.ui = { el, zone: el.querySelector(".ac-zone"), joy: el.querySelector(".ac-joy"), pouce: el.querySelector(".ac-joy i"), mire: el.querySelector("#ac-mire"),
      s: el.querySelector("#ac-s"), jauge: el.querySelector(".ac-jauge"), mot: el.querySelector(".ac-mot"), anneau: el.querySelector(".ac-anneau"), a: el.querySelector("#ac-a"), e: el.querySelector("#ac-e"), p: el.querySelector("#ac-p"), por: [], dernier: {} };
    el.addEventListener("contextmenu", ev => ev.preventDefault());
    brancherJoystick(); brancherAttaque(); brancherSuper();
    const e = C.ui.e;
    e.addEventListener("pointerdown", ev => { ev.preventDefault(); esqPend = true; e.classList.add("press"); });
    const fin = () => e.classList.remove("press");
    e.addEventListener("pointerup", fin); e.addEventListener("pointercancel", fin); e.addEventListener("pointerleave", fin);
    for (let i = 0; i < 3; i++) {
      const b = document.createElement("div"); b.className = "ac-por"; b.innerHTML = `<span>${i + 1}</span><div class="ac-pv"></div><span class="ac-pret"></span><small></small>`;
      C.ui.p.appendChild(b); C.ui.por.push(b);
    }
    majAffichage();
  }

  function brancherJoystick() {
    const z = C.ui.zone, base = C.ui.joy, pouce = C.ui.pouce;
    const lire = ev => {
      let dx = ev.clientX - joy.x0, dy = ev.clientY - joy.y0; const n = Math.hypot(dx, dy);
      if (n > JR) { dx = dx / n * JR; dy = dy / n * JR; }
      pouce.style.transform = `translate(${dx}px,${dy}px)`;
      const m = Math.hypot(dx, dy) / JR;
      if (m < 0.14) { joy.vx = joy.vy = 0; } else { const k = Math.min(1, (m - 0.14) / 0.7) / m; joy.vx = dx / JR * k; joy.vy = dy / JR * k; }
    };
    z.addEventListener("pointerdown", ev => {
      if (joy.id !== null) return; ev.preventDefault(); joy.id = ev.pointerId; try { z.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
      const r = base.offsetWidth / 2, W = innerWidth, H = innerHeight;
      joy.x0 = clamp(ev.clientX, r + 8, W - r - 8); joy.y0 = clamp(ev.clientY, r + 8, H - r - 8);
      base.style.left = (joy.x0 - r) + "px"; base.style.top = (joy.y0 - r) + "px"; base.style.bottom = "auto"; base.classList.add("on");
      lire(ev);
    });
    z.addEventListener("pointermove", ev => { if (ev.pointerId === joy.id) { ev.preventDefault(); lire(ev); } });
    const fin = ev => { if (ev.pointerId !== joy.id) return; joy.id = null; joy.vx = joy.vy = 0; base.style.left = base.style.top = base.style.bottom = ""; base.classList.remove("on"); pouce.style.transform = ""; };
    z.addEventListener("pointerup", fin); z.addEventListener("pointercancel", fin); z.addEventListener("lostpointercapture", fin);
  }

  const SEUIL_VISE = 20, TAP_MS = 230, FENETRE_TIR = 520;
  function brancherAttaque() {
    const b = C.ui.a, pt = b.querySelector("i");
    b.addEventListener("pointerdown", ev => {
      if (att.id !== null) return; ev.preventDefault(); att.id = ev.pointerId; try { b.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
      att.t0 = now(); att.x0 = ev.clientX; att.y0 = ev.clientY; att.vise = false; b.classList.add("press");
    });
    b.addEventListener("pointermove", ev => {
      if (ev.pointerId !== att.id) return; ev.preventDefault();
      const dx = ev.clientX - att.x0, dy = ev.clientY - att.y0, n = Math.hypot(dx, dy);
      if (n > SEUIL_VISE) { att.vise = true; att.ax = dx / n; att.az = dy / n; b.classList.add("vise"); const k = Math.min(n, 50) / n; pt.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
      else if (att.vise && n < 8) { att.vise = false; b.classList.remove("vise"); }   // revenu au centre = annuler le tir visé
    });
    const fin = ev => {
      if (ev.pointerId !== att.id) return;
      const duree = now() - att.t0;
      if (ev.type === "pointerup") {
        if (att.vise) { att.tire = now() + FENETRE_TIR; att.tx = att.ax; att.tz = att.az; att.auto = false; }
        else if (duree < TAP_MS) { att.tire = now() + FENETRE_TIR; att.auto = true; }
      }
      att.id = null; att.vise = false; b.classList.remove("press", "vise"); pt.style.transform = "";
    };
    b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin); b.addEventListener("lostpointercapture", fin);
  }
  function brancherSuper() {
    const b = C.ui.s, pt = b.querySelector("i");
    b.addEventListener("pointerdown", ev => {
      if (sup.id !== null) return; ev.preventDefault();
      if (!prete()) { b.style.transform = "translateX(4px)"; setTimeout(() => { b.style.transform = ""; }, 90); return; }
      sup.id = ev.pointerId; try { b.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ }
      sup.x0 = ev.clientX; sup.y0 = ev.clientY; sup.vise = false; b.classList.add("press");
    });
    b.addEventListener("pointermove", ev => {
      if (ev.pointerId !== sup.id) return; ev.preventDefault();
      const dx = ev.clientX - sup.x0, dy = ev.clientY - sup.y0, n = Math.hypot(dx, dy);
      if (n > SEUIL_VISE) { sup.vise = true; sup.ax = dx / n; sup.az = dy / n; b.classList.add("vise"); const k = Math.min(n, 40) / n; pt.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
      else if (sup.vise && n < 8) { sup.vise = false; b.classList.remove("vise"); }
    });
    const fin = ev => {
      if (ev.pointerId !== sup.id) return;
      if (ev.type === "pointerup" && prete()) sup.envoi = sup.vise ? { dx: sup.ax, dz: sup.az } : true;
      sup.id = null; sup.vise = false; b.classList.remove("press", "vise"); pt.style.transform = "";
    };
    b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin); b.addEventListener("lostpointercapture", fin);
  }
  function prete() { const h = C.M && C.M.hum; return !!(h && !h.ko && h.super >= 100); }

  // Codeur 351 : indice « Super prête » : mot « Prête ! », puis « Maintenant ! » dans la fenêtre de l'anneau de la créature ; petit anneau doux qui se resserre sur le bouton (lu via MOMENTS.superVerifier, sans toucher à arene.js)
  function indiceSuper(U, pr) {
    // Codeur 359 : plus doux. « Maintenant ! » reste au moins 0,45 s et « Prête ! » au moins 0,35 s (plus d'alternance nerveuse), l'anneau glisse (jamais de saut), pas de clignotement ; petite vibration unique à l'entrée dans la fenêtre
    const t = performance.now(), D = U.dernier;
    let mot = "ULTIME", bon = false, cible = 0, opc = 0;
    if (pr) {
      mot = "Prête !";
      const M2 = window.MOMENTS;
      let ahead = -1;
      if (M2 && M2.superVerifier) { try { for (let k = 0; k <= 34; k++) if (M2.superVerifier(t + k * 40)) { ahead = k * 0.04; break; } } catch (e) { ahead = -1; } }
      if (ahead === 0) D.bonJusqua = Math.max(D.bonJusqua || 0, t + 450);
      bon = t < (D.bonJusqua || 0);
      if (bon) { mot = "Maintenant !"; cible = 1; opc = 1; }
      else if (ahead > 0) { cible = 1 + Math.min(ahead, 1.2) / 1.2 * 0.75; opc = ahead > 0.9 ? 0.3 : 0.7; }
    } else D.bonJusqua = 0;
    // « Prête ! » ne repart pas aussitôt après « Maintenant ! »
    if (D.mot === "Maintenant !" && mot === "Prête !" && t - (D.motT || 0) < 350) mot = "Maintenant !";
    if (D.mot !== mot) {
      D.mot = mot; D.motT = t; U.mot.textContent = mot;
      if (mot === "Maintenant !" && t - (D.vibT || 0) > 1500) { D.vibT = t; try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* rien */ } }
    }
    bon = mot === "Maintenant !";
    if (D.bon !== bon) { D.bon = bon; U.s.classList.toggle("bon", bon); }
    const dt = Math.min(0.1, (t - (D.annT || t)) / 1000); D.annT = t;
    const k = 1 - Math.exp(-dt * 9);   // lissage : l'anneau glisse vers sa cible
    if (cible) {
      if (!D.annSc) { D.annSc = cible; D.annOp = 0; }
      D.annSc += (cible - D.annSc) * k; D.annOp += (opc - D.annOp) * k;
    } else if (D.annOp > 0.02) { D.annOp += (0 - D.annOp) * k; }
    else { D.annOp = 0; D.annSc = 0; }
    if (D.annOp > 0.02 && D.annSc) { U.anneau.style.display = "block"; U.anneau.style.transform = `scale(${D.annSc.toFixed(3)})`; U.anneau.style.opacity = D.annOp.toFixed(2); }
    else if (U.anneau.style.display !== "none") U.anneau.style.display = "none";
  }

  function majAffichage() {
    const U = C.ui; if (!U || !U.el.isConnected) return;
    const M = C.M, phase = M ? M.phase : "";
    const tac = C.tactileOk && C.mode === "tactile";
    const montrer = tac && M && (phase === "compte" || phase === "jeu") && !M.pause;
    const d = montrer ? "" : "none";
    if (U.el.style.display !== d) U.el.style.display = d;
    const r = U.el.parentNode; if (r && r.classList.contains("ac-on") !== tac) r.classList.toggle("ac-on", tac);
  }

  // ---------- mise à jour de chaque image ----------
  function ecran(x, z) {
    if (typeof THREE === "undefined" || typeof camera === "undefined") return null;
    const v = ecran.v || (ecran.v = new THREE.Vector3());
    v.set(x, 0.6, z).project(camera);
    return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight];
  }
  function imageUI() {
    const U = C.ui, M = C.M; if (!U || !M) return;
    majAffichage(); majAide();
    if (U.el.style.display === "none") { joy.vx = joy.vy = 0; return; }
    const h = M.hum;
    if (h) {
      const pr = prete(), g = clamp(h.super, 0, 100), gk = pr ? "p" : Math.round(g / 3);
      if (U.dernier.s !== gk) {
        U.dernier.s = gk; U.s.classList.toggle("pret", pr); U.s.classList.toggle("gris", !pr);
        U.jauge.style.background = pr ? "none" : `conic-gradient(#ffd23a ${g * 3.6}deg, rgba(255,255,255,.15) 0)`;
      }
      indiceSuper(U, pr);
    }
    const eq = M.slots && M.slots[0][0] ? M.slots[0][0].relais : [];   // Codeur 305 : TON relais, dans l'ordre d'entrée
    for (let i = 0; i < 3; i++) {
      const f = eq[i], b = U.por[i]; if (!f) { b.style.display = "none"; continue; }
      const out = f.eliminee, frac = out ? 0 : clamp(f.pv / f.pvMax, 0, 1), k = (out ? "ko " : "") + (f === h && !f.ko ? "actif " : "") + (f.super >= 100 && !f.ko ? "sup" : "") + "|" + Math.round(frac * 40) + "|" + f.nom;
      if (U.dernier["p" + i] !== k) {
        U.dernier["p" + i] = k; b.className = "ac-por" + (out ? " ko" : "") + (f === h && !f.ko ? " actif" : "") + (f.super >= 100 && !f.ko ? " sup" : "");
        b.querySelector(".ac-pv").style.background = `conic-gradient(${frac > 0.3 ? "#5fdc72" : "#f2683f"} ${frac * 360}deg, rgba(255,255,255,.12) 0)`;
        b.querySelector("small").textContent = (typeof nomDe === "function" ? nomDe(f) : f.nom) || "";
      }
    }
    // la mire : de la créature vers la direction visée
    let dir = null, sp = false;
    if (att.id !== null && att.vise) dir = [att.ax, att.az]; else if (sup.id !== null && sup.vise) { dir = [sup.ax, sup.az]; sp = true; }
    const p0 = dir && h ? ecran(h.x, h.z) : null, p1 = p0 ? ecran(h.x + dir[0] * 6, h.z + dir[1] * 6) : null;
    if (p0 && p1) {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], n = Math.hypot(dx, dy) || 1, L = clamp(n * 1.1, 120, 260);
      U.mire.style.display = "block"; U.mire.className = "ac-mire" + (sp ? " super" : "");
      U.mire.style.left = p0[0] + "px"; U.mire.style.top = p0[1] + "px"; U.mire.style.width = L + "px"; U.mire.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    } else if (U.mire.style.display !== "none") U.mire.style.display = "none";
  }

  function boucle() {
    if (!C.ui || !C.ui.el.isConnected) { C.ui = null; C.boucle = 0; joy.id = att.id = sup.id = null; joy.vx = joy.vy = 0; return; }
    try { lirePads(); imageUI(); } catch (e) { /* rien : les commandes ne doivent jamais bloquer le jeu */ }
    C.boucle = requestAnimationFrame(boucle);
  }

  // ---------- le crochet consulté par arene.js ----------
  function precedente(M) {
    return -1;   // Codeur 305 : plus de changement de créature
  }
  window.ARENE_ENTREE = function (f, dt, M) {
    C.f = f; C.M = M; C.n = (C.n || 0) + 1;
    OUT.mx = OUT.mz = 0; OUT.atk = false; OUT.ax = OUT.az = 0; OUT.sup = false; OUT.esq = false; OUT.change = -1;
    if (M.pause || (M.phase !== "jeu" && M.phase !== "compte")) { esqPend = false; changePend = -1; sup.envoi = null; return OUT; }
    const t = now();
    if (joy.id !== null) { OUT.mx = joy.vx; OUT.mz = joy.vy; }
    // attaque : tenue sans viser = tir continu automatique ; tir visé ou simple appui = fenêtre courte
    if (att.id !== null && !att.vise && t - att.t0 >= TAP_MS) OUT.atk = true;
    if (t < att.tire) { OUT.atk = true; if (!att.auto) { OUT.ax = att.tx; OUT.az = att.tz; } }
    // manette : stick droit poussé = tir dans cette direction
    const sx = pads.stick[0], sz = pads.stick[1];
    if (sx || sz) { const m = Math.hypot(sx, sz); OUT.atk = true; OUT.ax = sx / m; OUT.az = sz / m; }
    if (sup.envoi) { OUT.sup = sup.envoi; sup.envoi = null; }
    else if (pads.sup && !pads.supPrec && (sx || sz)) { const m = Math.hypot(sx, sz); OUT.sup = { dx: sx / m, dz: sz / m }; }
    pads.supPrec = pads.sup;
    if (esqPend) { OUT.esq = true; esqPend = false; }
    pads.croix = 0;
    return OUT;
  };

  // ---------- installation : à chaque nouveau #ar-ui ----------
  function installer() {
    const r = document.getElementById("ar-ui");
    if (!r || document.getElementById("ar-ctl")) return;
    try { C.M = window.ARENE && ARENE.etat ? ARENE.etat() : null; } catch (e) { C.M = null; }
    construire(r);
    majAide();
    if (!C.boucle) C.boucle = requestAnimationFrame(boucle);
  }
  new MutationObserver(installer).observe(document.body, { childList: true });
  installer();

  // pas de zoom ni de défilement de la page pendant un match
  const bloquer = e => { if (document.body.classList.contains("en-arene") && e.cancelable) e.preventDefault(); };
  document.addEventListener("touchmove", bloquer, { passive: false });
  document.addEventListener("gesturestart", bloquer, { passive: false });
  document.addEventListener("dblclick", bloquer, { passive: false });

  window.ARENE_CONTROLES = { mode: () => C.mode, etat: () => ({ joy, att, sup, pads, n: C.n, out: OUT }) };
})();
