// arcenciel.js : L'ARC-EN-CIEL (A-FAIRE section 38, Codeur 176).
// Un arc-en-ciel apparaît seulement quand les deux choses vraies sont réunies : des GOUTTES dans l'air (pluie faible, ou fin d'averse : la pluie vient de s'arrêter) ET le SOLEIL BAS (matin ou fin
// d'après-midi : au-dessus de 42 degrés de hauteur, on ne peut plus le voir depuis le sol). Il est toujours du côté OPPOSÉ au soleil, centré sur le « point opposé au soleil » (l'ombre de notre tête) ;
// l'arc principal fait environ 42 degrés de rayon (rouge à l'extérieur, violet à l'intérieur), parfois un second arc plus pâle vers 51 degrés (couleurs inversées : rouge à l'intérieur).
// Comme il est « à l'infini », il suit le joueur : on ne peut JAMAIS l'atteindre, et il n'y a rien au pied (le texte le dit).
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, parents.js)
//   construireArcEnCiel(scene, monde) ; majArcEnCiel(dt, t, joueurPos) ; arcEnCielProche(p) -> null ou { texte, faire } ; arcEnCielOuvrir()
//   arcEnCielHtml() / arcEnCielEcouter() / arcEnCielJeuCarnet() : onglet du carnet ; arcEnCielComplet(partie) : trophée ; arcEnCielEssais()
//   window.arcEnCielForcer(oui|"second"|false) : pour les essais, fait comme s'il pleuvait juste de quoi voir l'arc (le soleil, lui, doit être bas : sinon c'est impossible, et on le dit)
// DONNÉES : partie.arcenciel = { v, vu (apparitions regardées), second (1 : second arc vu), jeu (1 : 7 couleurs remises), vues: { id : 1 } }. Les anciennes parties n'ont rien : tout est vérifié à la lecture.
// Perf : UN seul maillage (anneau plat, shader, transparent, sans écriture de profondeur), créé seulement quand l'arc apparaît et détruit quand il a disparu ; un test de météo toutes les 0,4 s.
"use strict";

(function () {
const PIECES_VU = 3, PIECES_FICHE = 2, PIECES_JEU = 10, PLAN = 150;   // PLAN : distance (m) du plan de l'anneau, devant l'appareil ; l'angle est calculé dans le shader
const ELEV_MIN = 2, ELEV_MAX = 38;   // hauteur du soleil (degrés) entre lesquelles l'arc se voit depuis le sol
const FIN_AVERSE = 70;               // secondes de jeu pendant lesquelles il reste des gouttes dans l'air après la pluie
const COULEURS = [   // de l'extérieur (rouge) vers l'intérieur (violet)
  { id: "rouge", nom: "rouge", c: "#e0301e", t: "#fff" }, { id: "orange", nom: "orange", c: "#f28a1a", t: "#1c1c1c" }, { id: "jaune", nom: "jaune", c: "#f6df2c", t: "#1c1c1c" },
  { id: "vert", nom: "vert", c: "#3aa545", t: "#fff" }, { id: "bleu", nom: "bleu", c: "#2f7fe0", t: "#fff" }, { id: "indigo", nom: "indigo", c: "#4b3aa8", t: "#fff" }, { id: "violet", nom: "violet", c: "#8a3ac8", t: "#fff" }
];
const SECU = "Avec un adulte. Ne regarde jamais le soleil directement. Pose le verre sur une table stable, loin du bord où il pourrait tomber. Avec le tuyau, on arrose les plantes ou le jardin (jamais vers quelqu'un, ni vers une prise électrique) et on ne gaspille pas l'eau.";
const FICHES = [
  { id: "gouttes", nom: "Le soleil et les gouttes", s: "La lumière du soleil paraît blanche, mais elle mélange toutes les couleurs. Quand elle entre dans une goutte de pluie, elle rebondit au fond de la goutte et ressort en changeant de direction. Chaque couleur ressort avec un angle un peu différent : le rouge à environ 42 degrés, le violet un peu moins (environ 40 degrés). Les couleurs se séparent, et des millions de gouttes forment l'arc. Il faut donc de la pluie et du soleil en même temps." },
  { id: "dos", nom: "Dos au soleil, et jamais au bout", s: "Pour voir un arc-en-ciel, on tourne le dos au soleil, avec la pluie devant. L'arc est centré sur l'ombre de ta tête : le soleil doit être bas, le matin ou en fin d'après-midi (au-dessus de 42 degrés de hauteur, l'arc passe sous l'horizon et on ne le voit plus). Comme ton arc dépend de l'endroit où tu es, chacun voit le sien, et si tu avances, il recule : on ne peut jamais l'atteindre, et il n'y a rien à son pied. Ce n'est pas un objet : c'est de la lumière qui arrive dans tes yeux." },
  { id: "second", nom: "Le deuxième arc, aux couleurs à l'envers", s: "Parfois on voit un second arc, plus pâle, au-dessus du premier. Dans ses gouttes, la lumière rebondit deux fois, et les couleurs sont à l'envers : le rouge est à l'intérieur et le violet à l'extérieur. Il est à environ 51 degrés. Entre les deux arcs, le ciel paraît un peu plus sombre." },
  { id: "essai", nom: "À essayer pour de vrai (avec un adulte)", s: "Le jet fin du tuyau : par une belle journée, le matin ou en fin d'après-midi, le soleil dans ton dos, un adulte règle le tuyau en jet très fin (de la brume) et le dirige loin de toi, vers le jardin. Regarde la brume en face de toi : tu peux y voir un petit arc-en-ciel. Le verre d'eau : un adulte pose un verre transparent rempli d'eau au bord d'une table au soleil, avec une feuille blanche par terre ou en dessous. En bougeant doucement le verre ou la feuille, on peut voir de petites bandes de couleurs sur le papier (il faut essayer plusieurs places). " + SECU }
];
const FICHE_ID = {}; FICHES.forEach(f => { FICHE_ID[f.id] = f; });

// ---------- petits outils ----------
function ae_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function ae_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function ae_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function ae_msg(t, ms) { ae_sauf(() => messageTemporaire(t, ms || 5200)); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function ae_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function ae_contraste() { try { return document.documentElement.classList.contains("ac-contraste"); } catch (e) { return false; } }
function ae_donner(n) { const p = ae_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; ae_sauf(() => majEquipe()); ae_sauf(() => sonEffet("piece")); } }
function ae_trophee() {
  let tro = ""; const p = ae_partie();
  ae_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function ae_donnees() {
  const p = ae_partie(); if (!p) return null;
  let d = p.arcenciel;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.arcenciel = {};
  d.v = 1;
  const nb = (x, max) => (typeof x === "number" && isFinite(x)) ? Math.max(0, Math.min(max, Math.floor(x))) : 0;
  d.vu = nb(d.vu, 99999); d.second = d.second ? 1 : 0; d.jeu = d.jeu ? 1 : 0;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if (!FICHE_ID[k] || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  return d;
}
function ae_nbFiches(d) { return d ? FICHES.filter(f => d.vues[f.id]).length : 0; }
function arcEnCielComplet(p) { try { const d = p && p.arcenciel; return !!d && d.vu >= 1 && !!d.jeu && FICHES.every(f => d.vues && d.vues[f.id]); } catch (e) { return false; } }

// ---------- la physique : où est le soleil, y a-t-il des gouttes ? ----------
// Même formule que ambiance.js (le soleil se lève à l'est, midi au sud, se couche à l'ouest ; se lève à 6 h, se couche à 18 h).
function ae_soleil(heure) {
  const ang = (heure - 6) / 12 * Math.PI, s = Math.sin(ang);
  if (!(s > 0)) return null;   // la nuit : pas d'arc-en-ciel de soleil
  const x = Math.cos(ang) * 0.8, y = s, z = s * 0.35, n = Math.hypot(x, y, z);
  return { x: x / n, y: y / n, z: z / n, elev: Math.asin(y / n) * 180 / Math.PI };
}
const AE = { scene: null, monde: null, pret: false, laPartie: null, mesh: null, mat: null, geo: null, inten: 0, cible: 0, cibleImp: 0, annonce: false, compte: false, second: false,
  tPluie: -1e9, tAbsolu: 0, derniere: 0, force: null, sol: null, fenetre: false, enEtat: false, jeu: null, jour: -1 };

function ae_cible(jp) {   // intensité visée entre 0 et 1 (0 : pas d'arc)
  const a = ae_amb(); if (!a || !jp) return 0;
  const sol = ae_soleil(typeof a.heure === "number" && isFinite(a.heure) ? a.heure : 12); AE.sol = sol;
  if (!sol || sol.elev < ELEV_MIN || sol.elev > ELEV_MAX) return 0;
  const m = ae_sauf(() => a.meteoA(jp.x, jp.z)) || "beau";
  if (m === "pluie") AE.tPluie = AE.tAbsolu;
  if (m === "orage" || m === "neige") return 0;
  let gouttes = 0;
  if (m === "pluie") gouttes = 0.6;   // pluie faible : l'arc est plutôt pâle
  else { const reste = 1 - (AE.tAbsolu - AE.tPluie) / FIN_AVERSE; if (reste > 0) gouttes = Math.min(1, 0.35 + reste); }   // fin d'averse : il reste des gouttes, l'arc est beau puis s'efface
  if (AE.force) gouttes = Math.max(gouttes, 0.95);
  const bas = Math.min(1, (sol.elev - ELEV_MIN) / 3), haut = Math.min(1, (ELEV_MAX - sol.elev) / 4);   // fondu aux limites
  return Math.max(0, Math.min(1, gouttes * bas * haut));
}

// ---------- le maillage : un anneau plat devant l'appareil, le shader calcule l'angle avec le point opposé au soleil ----------
function ae_creer() {
  if (AE.mesh || !AE.scene) return;
  const rMin = PLAN * Math.tan(37 * Math.PI / 180), rMax = PLAN * Math.tan(56 * Math.PI / 180);
  AE.geo = new THREE.RingGeometry(rMin, rMax, 128, 1);
  AE.mat = new THREE.ShaderMaterial({
    uniforms: { uAxe: { value: new THREE.Vector3(0, 0, 1) }, uInt: { value: 0 }, uCont: { value: 0 }, uSec: { value: 0 } },
    transparent: true, depthWrite: false, depthTest: true, fog: false, side: THREE.DoubleSide,
    vertexShader: "varying vec3 vD; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vD = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: [
      "varying vec3 vD; uniform vec3 uAxe; uniform float uInt, uCont, uSec;",
      "vec3 spec(float t){ t = clamp(t,0.0,1.0) * 6.0;",   // 0 = violet (intérieur), 1 = rouge (extérieur)
      "  vec3 c0 = vec3(0.55,0.18,0.85), c1 = vec3(0.28,0.22,0.78), c2 = vec3(0.15,0.45,1.0), c3 = vec3(0.2,0.8,0.3), c4 = vec3(1.0,0.93,0.15), c5 = vec3(1.0,0.55,0.08), c6 = vec3(0.95,0.14,0.1);",
      "  if (t < 1.0) return mix(c0,c1,t); if (t < 2.0) return mix(c1,c2,t-1.0); if (t < 3.0) return mix(c2,c3,t-2.0); if (t < 4.0) return mix(c3,c4,t-3.0); if (t < 5.0) return mix(c4,c5,t-4.0); return mix(c5,c6,t-5.0); }",
      "void main(){ vec3 d = normalize(vD); float th = degrees(acos(clamp(dot(d, normalize(uAxe)), -1.0, 1.0)));",
      "  float h = smoothstep(-0.004, 0.025, d.y);",   // sous l'horizon : rien
      "  float t1 = (th - 39.8) / 2.6, a1 = smoothstep(0.0, 0.12, t1) * (1.0 - smoothstep(0.88, 1.0, t1));",
      "  float t2 = 1.0 - (th - 50.2) / 3.4, a2 = smoothstep(0.0, 0.12, t2) * (1.0 - smoothstep(0.88, 1.0, t2)) * uSec;",
      "  float dessus = max(a1, a2); if (dessus < 0.01) discard;",
      "  float t = a1 >= a2 ? t1 : t2; float tt = clamp(t, 0.0, 1.0);",
      "  if (uCont > 0.5) tt = (floor(tt * 6.999) + 0.5) / 7.0;",   // contraste élevé : sept bandes nettes
      "  vec3 col = spec(tt); float al = a1 >= a2 ? 0.62 : 0.3;",
      "  if (uCont > 0.5) { al = a1 >= a2 ? 0.92 : 0.6; col = pow(col, vec3(0.8)); }",
      "  gl_FragColor = vec4(col, al * dessus * h * uInt); }"
    ].join("\n")
  });
  AE.mesh = new THREE.Mesh(AE.geo, AE.mat); AE.mesh.frustumCulled = false; AE.mesh.renderOrder = 5; AE.mesh.visible = false;
  AE.scene.add(AE.mesh);
  AE.second = AE.force === "second" ? true : (AE.force ? AE.second : ((AE.jour = Math.max(0, Math.floor((ae_amb() || {}).jour || 0))) % 2 === 1));   // un jour sur deux, un second arc
}
function ae_detruire() {
  if (AE.mesh && AE.mesh.parent) AE.mesh.parent.remove(AE.mesh);
  if (AE.geo) AE.geo.dispose(); if (AE.mat) AE.mat.dispose();
  AE.mesh = null; AE.geo = null; AE.mat = null; AE.inten = 0; AE.annonce = false; AE.compte = false;
  ae_sauf(() => { ambiance.arcEclaircie = 0; });
}
function ae_poser(cam) {   // cam : la position de la caméra ; l'anneau la suit (donc on n'atteint jamais l'arc)
  if (!AE.mesh || !AE.sol || !cam) return;
  const s = AE.sol, ax = -s.x, ay = -s.y, az = -s.z;   // point opposé au soleil (sous l'horizon)
  AE.mesh.position.set(cam.x + ax * PLAN, cam.y + ay * PLAN, cam.z + az * PLAN);
  AE.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(ax, ay, az));
  AE.mat.uniforms.uAxe.value.set(ax, ay, az);
}
// Le plan de l'anneau est à PLAN mètres dans la direction du point opposé : la bague d'angle 37 à 56 degrés est alors exactement celle que le shader colorie.

function arcEnCielForcer(v) {
  if (v === false || v === 0 || v === null) { AE.force = null; return "arrêté"; }
  AE.force = v === "second" ? "second" : true;
  if (AE.force === "second") AE.second = true;
  const a = ae_amb(), sol = a ? ae_soleil(a.heure) : null;
  if (!sol || sol.elev < ELEV_MIN || sol.elev > ELEV_MAX) return "forcé, mais le soleil est " + (sol ? "trop haut (" + Math.round(sol.elev) + " degrés)" : "couché") + " : pas d'arc-en-ciel possible (matin ou soir seulement)";
  return "forcé : soleil à " + Math.round(sol.elev) + " degrés";
}
window.arcEnCielForcer = arcEnCielForcer;

// ---------- chaque image ----------
function majArcEnCiel(dt, t, jp) {
  if (!AE.pret || !jp) return;
  AE.tAbsolu += (dt || 0);
  const p = ae_partie();
  if (AE.laPartie !== p) { AE.laPartie = p; if (AE.fenetre) ae_fermer(); }
  const now = performance.now() / 1000;
  if (now - AE.derniere > 0.4) { AE.derniere = now; AE.cible = ae_cible(jp); }
  // on avance l'intensité vers la cible (fondu de 3 s ; sans animation : tout de suite)
  if (ae_reduit()) AE.inten = AE.cible; else AE.inten += Math.max(-dt / 3, Math.min(dt / 3, AE.cible - AE.inten));
  if (AE.inten > 0.01 && !AE.mesh) ae_creer();
  if (AE.mesh) {
    if (AE.inten <= 0.005 && AE.cible <= 0.005) { ae_detruire(); return; }
    AE.mesh.visible = AE.inten > 0.01;
    const cam = ae_sauf(() => camera.position) || jp;
    ae_sauf(() => { ambiance.arcEclaircie = AE.inten; });   // Codeur 177 : ciel un peu plus clair derrière l'arc (ambiance.js)
    AE.mat.uniforms.uInt.value = AE.inten; AE.mat.uniforms.uCont.value = ae_contraste() ? 1 : 0; AE.mat.uniforms.uSec.value = AE.second ? 1 : 0;
    ae_poser(cam);
    if (!AE.annonce && AE.inten > 0.4) { AE.annonce = true; ae_msg("Regarde : un arc-en-ciel ! Tourne-toi dos au soleil, il est de l'autre côté du ciel.", 7000); }
  }
}
function arcEnCielProche(p) {
  if (!AE.pret || !p || !AE.mesh || AE.fenetre || AE.inten < 0.4) return null;
  return { texte: "Appuie sur E pour regarder l'arc-en-ciel de plus près", faire: () => arcEnCielOuvrir() };
}
function construireArcEnCiel(scene, monde) {
  if (AE.fenetre) ae_fermer();
  ae_detruire();
  AE.scene = scene; AE.monde = monde; AE.laPartie = null; AE.inten = 0; AE.cible = 0; AE.tPluie = -1e9; AE.tAbsolu = 0; AE.fenetre = false; AE.pret = true;
}

// ---------- la fenêtre (même style que les autres lieux, préfixe ae_) ----------
let fond = null, cleFen = null, etatAvant = "pre";
function ae_css() {
  if (document.getElementById("ae_css")) return;
  const s = document.createElement("style"); s.id = "ae_css";
  s.textContent =
    "#ae_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(14,24,34,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#ae_boite{background:#f3f1f8;color:#1c2230;border-radius:16px;border:6px solid #7a5ac8;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.4)}" +
    "#ae_boite h2{margin:0 0 8px;text-align:center}.ae_p{margin:6px 0;line-height:1.45}.ae_s{font-size:.9em;opacity:.88}.ae_ok{color:#1f6a3a;font-weight:700}" +
    ".ae_liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:8px 0}" +
    ".ae_case{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px;border-radius:12px;background:#e6e1f2;border:2px solid #b4a6d8;text-align:center;font:inherit;color:inherit;cursor:pointer;min-height:48px}.ae_case:focus{outline:3px solid #d58a1a}" +
    ".ae_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".ae_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#ddd6ee;color:#1c2230}" +
    ".ae_b.ae_v{background:#5a3fa5;color:#fff}.ae_b.ae_g{background:#66707a;color:#fff}.ae_b[disabled]{opacity:.45;cursor:default}.ae_b:focus{outline:3px solid #d58a1a}" +
    "#ae_arc{display:block;margin:6px auto;max-width:100%;height:auto}" +
    "#ae_bande{display:flex;height:46px;border-radius:10px;overflow:hidden;border:2px solid #4a4a5a;background:#fff;margin:8px 0}#ae_bande i{flex:1;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:.85em}" +
    "#ae_bac{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:8px 0}" +
    ".ae_cc{font:inherit;font-weight:800;border-radius:12px;border:3px solid #fff;min-height:48px;padding:10px 6px;cursor:pointer;box-shadow:0 0 0 2px #4a4a5a}.ae_cc:focus{outline:3px solid #d58a1a;outline-offset:2px}.ae_cc[disabled]{opacity:.25;cursor:default}" +
    "@media (max-width:600px){#ae_boite{padding:12px}#ae_bac{grid-template-columns:repeat(2,1fr)}}";
  document.head.appendChild(s);
}
function ae_entrerEtat() { if (AE.enEtat) return; try { etatAvant = etat === "album" ? "pre" : etat; etat = "album"; AE.enEtat = true; } catch (e) { etatAvant = "pre"; } ae_sauf(() => { for (const k in touches) touches[k] = false; }); }
function ae_sortirEtat() { if (!AE.enEtat) return; AE.enEtat = false; try { etat = etatAvant; } catch (e) { /* rien */ } }
function ae_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; cleFen = null; AE.fenetre = false; AE.jeu = null;
  ae_sauf(() => VOIX.arreter()); ae_sortirEtat();
}
function ae_fenetre(titre, html, boutons, texteVoix, touchesF) {
  ae_css();
  if (fond) { window.removeEventListener("keydown", cleFen, true); fond.remove(); fond = null; }
  ae_entrerEtat(); AE.fenetre = true;
  fond = document.createElement("div"); fond.id = "ae_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "ae_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "ae_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "ae_b " + (x.cl || ""); bt.textContent = x.t; if (x.id) bt.id = x.id;
    bt.addEventListener("click", x.f); nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "ae_b ae_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "arcenciel" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "ae_b ae_g"; fer.id = "ae_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => ae_fermer()); nav.appendChild(fer);
  cleFen = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ae_fermer(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleFen, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function ae_versCarnet() {
  ae_fermer(); ae_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "arcenciel"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function ae_svgArc() {   // dessin : sept bandes, le rouge dehors, le violet dedans ; au-dessus le second arc, pâle, à l'envers (rouge dedans)
  let h = "<svg id='ae_arc' width='320' height='164' viewBox='0 0 320 164' role='img' aria-label='Dessin d&#8217;un arc-en-ciel : le rouge est à l&#8217;extérieur, le violet à l&#8217;intérieur. Au-dessus, un second arc plus pâle a les couleurs à l&#8217;envers.'>";
  const arc = (r, w, c, op) => "<path d='M " + (160 - r) + " 158 A " + r + " " + r + " 0 0 1 " + (160 + r) + " 158' fill='none' stroke='" + c + "' stroke-width='" + w + "' opacity='" + op + "'/>";
  for (let i = 0; i < 7; i++) h += arc(96 - i * 6, 6.4, COULEURS[i].c, 1);
  for (let i = 0; i < 7; i++) h += arc(116 + i * 5, 5.4, COULEURS[i].c, 0.38);
  return h + "</svg>";
}
function ae_intro() {
  const d = ae_donnees(); if (!d) return;
  let plus = "";
  if (AE.mesh && AE.inten > 0.4 && !AE.compte) {
    AE.compte = true; d.vu = Math.min(99999, d.vu + 1);
    const premier = d.vu === 1; if (premier) { ae_donner(PIECES_VU); plus = "Premier arc-en-ciel regardé ! +" + PIECES_VU + " pièces."; ae_sauf(() => ajouterAuJournal("J'ai vu un arc-en-ciel, dos au soleil, juste après la pluie.")); }
    if (AE.second && !d.second) { d.second = 1; plus += " Et un second arc, plus pâle, aux couleurs à l'envers !"; }
    plus += ae_trophee(); ae_sauf(() => sauver());
  }
  const la = !!(AE.mesh && AE.inten > 0.4);
  ae_fenetre(la ? "Un arc-en-ciel !" : "L'arc-en-ciel",
    (plus ? "<p class='ae_p ae_ok' role='status'>" + esc(plus) + "</p>" : "") + ae_svgArc() +
    "<p class='ae_p'>" + (la ? "Le soleil est bas dans ton dos et il reste des gouttes de pluie en face : la lumière se sépare en couleurs. L'arc est toujours du côté opposé au soleil, et si tu avances, il recule : on ne peut pas l'atteindre." : "Un arc-en-ciel apparaît seulement s'il y a des gouttes dans l'air et le soleil bas (le matin ou en fin d'après-midi), dans ton dos. Il est toujours du côté opposé au soleil.") + "</p>" +
    "<p class='ae_p ae_s'>Rouge à l'extérieur, violet à l'intérieur. Fiches lues : " + ae_nbFiches(d) + " sur " + FICHES.length + ".</p>",
    [{ t: "Les fiches (1)", cl: "ae_v", f: () => ae_fiches() }, { t: "Remettre les 7 couleurs (2)", f: () => ae_jeu() }, { t: "Voir le carnet (3)", f: () => ae_versCarnet() }],
    (la ? "Un arc-en-ciel ! " : "L'arc-en-ciel. ") + "Rouge à l'extérieur, violet à l'intérieur. On ne peut jamais l'atteindre : il suit le regard et il n'y a rien à son pied.",
    { "1": () => ae_fiches(), "2": () => ae_jeu(), "3": () => ae_versCarnet() });
}
function ae_fiches() {
  const d = ae_donnees(); if (!d) return;
  ae_fenetre("Les fiches de l'arc-en-ciel", "<p class='ae_p'>Quatre fiches vraies. Chacune lue donne " + PIECES_FICHE + " pièces la première fois (" + ae_nbFiches(d) + " sur " + FICHES.length + ").</p><div class='ae_liste' id='ae_liste'></div>",
    [{ t: "Retour (1)", cl: "ae_v", f: () => ae_intro() }, { t: "Remettre les 7 couleurs (2)", f: () => ae_jeu() }],
    "Les fiches de l'arc-en-ciel. Le soleil et les gouttes, dos au soleil, le deuxième arc, à essayer pour de vrai avec un adulte.", { "1": () => ae_intro(), "2": () => ae_jeu() });
  const z = document.getElementById("ae_liste");
  if (z) FICHES.forEach(F => {
    const b = document.createElement("button"); b.type = "button"; b.className = "ae_case"; b.innerHTML = "<b>" + esc(F.nom) + "</b><span class='ae_s'>" + (d.vues[F.id] ? "déjà lue" : "à lire : +" + PIECES_FICHE + " pièces") + "</span>";
    b.addEventListener("click", () => ae_fiche(F.id)); z.appendChild(b);
  });
}
function ae_fiche(id) {
  const d = ae_donnees(), F = FICHE_ID[id]; if (!d || !F) return;
  let plus = "";
  if (!d.vues[id]) { d.vues[id] = 1; ae_donner(PIECES_FICHE); plus = "Nouvelle fiche dans le carnet ! +" + PIECES_FICHE + " pièces." + ae_trophee(); ae_sauf(() => ajouterAuJournal("J'ai lu la fiche de l'arc-en-ciel : " + F.nom.toLowerCase() + ".")); ae_sauf(() => sauver()); }
  ae_fenetre(F.nom, (plus ? "<p class='ae_p ae_ok' role='status'>" + esc(plus) + "</p>" : "") + "<p class='ae_p'>" + esc(F.s) + "</p>",
    [{ t: "Les autres fiches (1)", cl: "ae_v", f: () => ae_fiches() }, { t: "Remettre les 7 couleurs (2)", f: () => ae_jeu() }], F.nom + ". " + F.s, { "1": () => ae_fiches(), "2": () => ae_jeu() });
}

// ---------- le mini-jeu : remettre les 7 couleurs dans l'ordre (du rouge, à l'extérieur, au violet, à l'intérieur) ----------
function ae_melange() {
  const a = COULEURS.map((c, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  if (a.every((v, i) => v === i)) { const t = a[0]; a[0] = a[6]; a[6] = t; }
  return a;
}
function ae_jeu() {
  const d = ae_donnees(); if (!d) return;
  AE.jeu = { ordre: ae_melange(), pose: 0, err: 0, errCran: 0 };
  const touchesF = { "1": () => ae_choisir(0), "2": () => ae_choisir(1), "3": () => ae_choisir(2), "4": () => ae_choisir(3), "5": () => ae_choisir(4), "6": () => ae_choisir(5), "7": () => ae_choisir(6) };
  ae_fenetre("Remettre les 7 couleurs",
    "<p class='ae_p'>Dans un arc-en-ciel, les couleurs se suivent toujours dans le même ordre. Remets-les dans l'ordre : on commence par le <b>rouge</b>, tout à l'extérieur, et on finit par le <b>violet</b>, tout à l'intérieur. Touche les couleurs l'une après l'autre (ou les touches 1 à 7).</p>" +
    "<div id='ae_bande' aria-label='Les couleurs déjà placées' role='img'></div><div id='ae_bac'></div><p class='ae_p' id='ae_res' role='status' aria-live='polite'>Quelle couleur est tout à l'extérieur ?</p>",
    [{ t: "Mélanger encore (8)", f: () => ae_jeu() }, { t: "Les fiches (9)", f: () => ae_fiches() }],
    "Remettre les sept couleurs dans l'ordre. On commence par le rouge, à l'extérieur, et on finit par le violet, à l'intérieur.", Object.assign(touchesF, { "8": () => ae_jeu(), "9": () => ae_fiches() }));
  ae_dessinerJeu();
  // Codeur 177 : texte très grand sur téléphone, le pied collant cachait les 7 couleurs à l'ouverture : on fait défiler la fenêtre pour qu'elles soient visibles (sans cacher la rangée « ? » au-dessus)
  ae_sauf(() => {
    const bx = document.getElementById("ae_boite"), nav = bx && bx.querySelector(".ae_nav"), bac = document.getElementById("ae_bac"), bande = document.getElementById("ae_bande");
    if (!bx || !nav || !bac || !bande) return;
    const cache = bac.getBoundingClientRect().bottom - nav.getBoundingClientRect().top;
    const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1;   // la fenêtre est zoomée : le défilement se compte en pixels non zoomés
    if (cache > 0) bx.scrollTop += Math.max(0, Math.min(cache + 6, bande.getBoundingClientRect().top - bx.getBoundingClientRect().top - 8)) / z;
  });
}
function ae_dessinerJeu() {
  const g = AE.jeu; if (!g) return;
  const bande = document.getElementById("ae_bande"), bac = document.getElementById("ae_bac"); if (!bande || !bac) return;
  bande.innerHTML = ""; bac.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("i");
    if (i < g.pose) { const c = COULEURS[i]; s.style.background = c.c; s.style.color = c.t; s.textContent = c.nom; } else s.textContent = i === g.pose ? "?" : "";
    bande.appendChild(s);
  }
  g.ordre.forEach((ci, pos) => {
    const c = COULEURS[ci], b = document.createElement("button"); b.type = "button"; b.className = "ae_cc"; b.textContent = (pos + 1) + " · " + c.nom;
    b.style.background = c.c; b.style.color = c.t; b.setAttribute("aria-label", c.nom + " (touche " + (pos + 1) + ")");
    if (ci < g.pose) b.disabled = true;
    b.addEventListener("click", () => ae_choisir(pos)); bac.appendChild(b);
  });
}
function ae_choisir(pos) {
  const g = AE.jeu; if (!g || g.pose >= 7) return;
  const ci = g.ordre[pos]; if (ci == null || ci < g.pose) return;
  const res = document.getElementById("ae_res"), d = ae_donnees();
  if (ci === g.pose) {
    g.pose++; g.errCran = 0; ae_sauf(() => sonEffet("soin")); ae_dessinerJeu();
    if (g.pose < 7) { if (res) res.textContent = "Bien ! " + COULEURS[ci].nom.charAt(0).toUpperCase() + COULEURS[ci].nom.slice(1) + " est à sa place. Et après ?"; return; }
    let plus = "";
    if (d && !d.jeu) { d.jeu = 1; ae_donner(PIECES_JEU); plus = " +" + PIECES_JEU + " pièces."; ae_sauf(() => ajouterAuJournal("J'ai remis les 7 couleurs de l'arc-en-ciel dans l'ordre.")); }
    plus += ae_trophee(); ae_sauf(() => sauver());
    const t = "Bravo, les 7 couleurs sont dans l'ordre !" + plus + " Sept, c'est une façon de les nommer : dans le ciel, les couleurs se suivent sans frontière, et on peut en voir bien plus que sept. Il y a longtemps, un savant, Isaac Newton, a choisi d'en compter sept.";
    if (res) { res.textContent = t; res.className = "ae_p ae_ok"; }
    ae_sauf(() => VOIX.lire(t, { origine: "arcenciel" }));
    return;
  }
  g.err++; g.errCran++; ae_sauf(() => sonEffet("erreur"));
  const att = COULEURS[g.pose];
  if (res) res.textContent = g.errCran >= 2 ? "Indice : la prochaine couleur est le " + att.nom + (g.pose ? ", juste après le " + COULEURS[g.pose - 1].nom : ", tout à l'extérieur") + "." : "Pas tout à fait, ce n'est pas grave : essaie une autre couleur !";
}

function arcEnCielOuvrir() { ae_intro(); }

// ---------- l'onglet « Arc-en-ciel » du carnet ----------
function arcEnCielHtml() {
  const d = ae_donnees();
  let h = "<div id='ae_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌈 L'arc-en-ciel</h3><button type='button' class='k_btn' onclick='arcEnCielEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>L'arc-en-ciel apparaît quand une partie est lancée.</p></div>";
  h += "<p>Il apparaît quand il reste des gouttes dans l'air (pluie faible, ou juste après une averse) et que le soleil est bas, le matin ou en fin d'après-midi. Il est du côté opposé au soleil : on lui tourne le dos. Rouge à l'extérieur, violet à l'intérieur. On ne peut jamais l'atteindre.</p>";
  h += "<p><b>Arcs-en-ciel regardés : " + d.vu + "</b>" + (d.second ? " · second arc vu" : "") + (d.jeu ? " · les 7 couleurs remises dans l'ordre" : "") + ".</p>";
  h += "<p><button type='button' class='k_btn' onclick='arcEnCielJeuCarnet()'>🎨 Remettre les 7 couleurs</button></p>";
  FICHES.forEach(F => {
    const v = !!d.vues[F.id];
    h += "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #98a'><b>" + esc(F.nom) + "</b><br>" + (v ? esc(F.s) : "Fiche à lire quand tu vois un arc-en-ciel (touche E) ou depuis le bouton ci-dessus (+" + PIECES_FICHE + " pièces).") + "</div>";
  });
  return h + "<p style='font-size:.9em'>" + esc(SECU) + "</p></div>";
}
function arcEnCielEcouter() { ae_sauf(() => { const el = document.getElementById("ae_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "arcenciel" }); }); }
function arcEnCielJeuCarnet() { ae_sauf(() => fermerCarnet()); ae_jeu(); }

function arcEnCielEssais() {
  return { pret: AE.pret, donnees: ae_donnees(), objets: AE.mesh ? 1 : 0, mesh: AE.mesh, inten: AE.inten, cible: AE.cible, soleil: AE.sol, second: AE.second, fenetre: AE.fenetre,
    axe: () => AE.mat ? AE.mat.uniforms.uAxe.value.toArray() : null, intro: ae_intro, fiches: ae_fiches, fiche: ae_fiche, jeu: ae_jeu, choisir: ae_choisir, jeuEtat: () => AE.jeu, fermer: ae_fermer, soleilDe: ae_soleil };
}

window.construireArcEnCiel = construireArcEnCiel; window.majArcEnCiel = majArcEnCiel; window.arcEnCielProche = arcEnCielProche; window.arcEnCielOuvrir = arcEnCielOuvrir;
window.arcEnCielHtml = arcEnCielHtml; window.arcEnCielEcouter = arcEnCielEcouter; window.arcEnCielJeuCarnet = arcEnCielJeuCarnet; window.arcEnCielComplet = arcEnCielComplet; window.arcEnCielEssais = arcEnCielEssais;
})();
