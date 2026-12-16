// cadran.js : LE CADRAN SOLAIRE DU VILLAGE (A-FAIRE, Codeur 156).
// Un cadran solaire horizontal en pierre, avec des marques d'heures (7 h à 17 h) et un bâton (gnomon). Son ombre suit le soleil du jeu
// (ambiance.heure) : direction opposée au soleil, plus longue le matin et le soir, la plus courte vers midi (le jeu a son soleil : levant à
// l'est à 6 h, midi au sud, couchant à l'ouest à 18 h ; l'ombre est donc calculée avec la même direction que le ciel). Pas d'ombre la nuit,
// ni quand le Soleil est trop bas, ni par temps couvert (pluie, orage, neige) : message doux.
// Touche E : fenêtre avec l'heure lue sur l'ombre, 5 petites fiches (la Terre tourne, l'ombre, cadran et montre, sécurité, à faire dehors),
// et le jeu « Quelle heure est-il ? » (3 dessins d'ombre, on choisit l'heure ; une erreur est expliquée, sans pénalité).
// SÉCURITÉ : on ne regarde JAMAIS le Soleil ; on regarde l'ombre sur le sol.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireCadran(scene, monde) ; majCadran(dt, t, joueurPos) ; cadranProche(p) -> null ou { texte, faire } ; ouvrirCadran()
//   cadranHtml() / cadranEcouter() : onglet « Cadran » du carnet ; cadranComplet(partie) : trophée ; cadranRetirerObstacles() ; cadranEssais()
// DONNÉES : partie.cadran = { v, n (jours avec récompense), der (jour de la dernière récompense), jeux (parties finies), best (0 à 3),
//   expl: { terre, ombre, montre, secu, dehors : 1 }, pos: { x, z }, bravo }. Les anciennes parties n'ont rien : tout est créé et vérifié à la lecture.
// Perf (vieux Mac) : 1 maillage fixe fusionné (pierre + bâton), 1 disque à texture (cadran dessiné une fois), 1 maillage plat pour l'ombre
//   (pas de vraie ombre portée), 1 étiquette, 1 obstacle retirable.
"use strict";

(function () {
const PIECES = 8, RAYON_C = 1.6, GN_H = 0.8, H_MIN = 7, H_MAX = 17, H_OMBRE_MIN = 6.75, H_OMBRE_MAX = 17.25, L_MAX = 1.52;
const SECURITE = "Pour de vrai : on ne regarde jamais le Soleil, même avec des lunettes de soleil. Avec un cadran, on regarde seulement l'ombre sur le sol.";
const PAGES = [
  { id: "terre", t: "La Terre tourne", s: "La Terre tourne sur elle-même, comme une toupie. Un tour dure environ un jour, c'est-à-dire 24 heures. Pour nous, c'est le Soleil qui semble se déplacer dans le ciel : il se lève du côté de l'est, monte, puis descend et se couche du côté de l'ouest. En vrai, c'est nous qui tournons avec la Terre !" },
  { id: "ombre", t: "L'ombre du bâton", s: "Le bâton du cadran s'appelle le gnomon. Quand le Soleil semble bouger, l'ombre bouge aussi, du côté opposé : le matin elle part vers l'ouest, l'après-midi vers l'est. Le matin et le soir, le Soleil est bas dans le ciel, donc l'ombre est longue. Vers le milieu de la journée, le Soleil est le plus haut et l'ombre est la plus courte. Chez nous, à ce moment-là, elle pointe à peu près vers le nord." },
  { id: "montre", t: "Le cadran et les montres", s: "Le cadran lit l'heure du Soleil, pas celle des montres. Les deux ne sont pas toujours pareilles : l'écart peut aller de quelques minutes à une heure ou deux, selon l'endroit où l'on est, la saison et l'heure d'été. Ce n'est pas une erreur : ce sont deux façons de compter le temps. Dans le jeu, le cadran suit l'heure du jeu." },
  { id: "secu", t: "Pour de vrai : la sécurité", s: SECURITE + " Quand il y a du soleil, mets un chapeau, de la crème solaire et bois de l'eau. Et sans soleil, pas d'ombre : le cadran ne marche pas la nuit, ni quand le ciel est couvert." },
  { id: "dehors", t: "À faire dehors, avec un adulte", s: "Un jour de soleil, avec un adulte, plante un bâton bien droit dans la cour ou le jardin. Toutes les heures, pose un petit caillou au bout de l'ombre et écris l'heure à côté (de la craie sur le sol marche bien). Le bâton doit rester au même endroit toute la journée. Tu verras l'ombre tourner et changer de longueur. Regarde seulement le sol, jamais le Soleil. S'il n'y a pas de soleil, on essaie un autre jour." },
];
const PAGES_ID = PAGES.map(p => p.id);

// ---------- petits outils ----------
function cd_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function cd_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function cd_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function cd_sol(x, z) { try { return ME.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function cd_jour() { const a = cd_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function cd_heure() { const a = cd_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function cd_fus(g) { cd_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function cd_hh(h) { const m = Math.round(h * 2) / 2, e = Math.floor(m); return e + " h" + (m > e ? " 30" : ""); }

// ---------- la géométrie du soleil du jeu (la même que ambiance.js) ----------
function cd_soleil(h) {   // direction horizontale du soleil (x = est, z = sud) et hauteur, pour l'heure h
  const ang = (h - 6) / 12 * Math.PI;
  return { hx: Math.cos(ang) * 0.8, hz: Math.sin(ang) * 0.35, y: Math.sin(ang) };
}
function cd_ombre(h) {   // direction (unitaire) de l'ombre et longueur (en m) pour le bâton de GN_H
  const s = cd_soleil(h), hor = Math.hypot(s.hx, s.hz) || 1;
  const L = s.y > 0.02 ? Math.min(L_MAX, GN_H * hor / s.y) : L_MAX;
  return { dx: -s.hx / hor, dz: -s.hz / hor, L };
}

// ---------- données ----------
function cd_donnees() {
  const p = cd_partie(); if (!p) return null;
  let d = p.cadran;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.cadran = {};
  d.v = 1;
  d.n = entier(d.n, 0, 99999); d.der = (typeof d.der === "number" && isFinite(d.der)) ? Math.floor(d.der) : -1;
  d.jeux = entier(d.jeux, 0, 99999); d.best = entier(d.best, 0, 3);
  if (!d.expl || typeof d.expl !== "object" || Array.isArray(d.expl)) d.expl = {};
  for (const k of Object.keys(d.expl)) if (PAGES_ID.indexOf(k) < 0 || !d.expl[k]) delete d.expl[k]; else d.expl[k] = 1;
  if (d.pos && !(typeof d.pos === "object" && isFinite(d.pos.x) && isFinite(d.pos.z))) delete d.pos;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function cadranComplet(p) { try { return !!p && !!p.cadran && p.cadran.n >= 3; } catch (e) { return false; } }
function cd_donner(n) { const p = cd_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; cd_sauf(() => majEquipe()); cd_sauf(() => sonEffet("piece")); } }
function cd_trophee() {
  let tro = ""; const p = cd_partie();
  cd_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function cd_page(id) { const d = cd_donnees(); if (d && !d.expl[id]) { d.expl[id] = 1; cd_sauf(() => sauver()); } }

// ---------- l'état du ciel : y a-t-il une ombre ? ----------
function cd_couvert() {
  const a = cd_amb(); if (!a || !a.intensites) return false;
  const I = a.intensites; return Math.max(I.pluie || 0, I.orage || 0, I.neige || 0) > 0.25;
}
function cd_etat() {   // { ok, h, raison, msg }
  const h = cd_heure();
  if (h < 6 || h >= 18) return { ok: false, h, raison: "nuit", msg: "C'est la nuit : le Soleil est couché, donc le bâton n'a pas d'ombre. Reviens demain matin !" };
  if (h < H_OMBRE_MIN || h > H_OMBRE_MAX) return { ok: false, h, raison: "bas", msg: "Le Soleil est tout près de l'horizon : l'ombre est si longue qu'elle sort du cadran. Reviens un peu plus tard (ou plus tôt) !" };
  if (cd_couvert()) return { ok: false, h, raison: "couvert", msg: "Le ciel est couvert : sans soleil, pas d'ombre. Reviens quand le ciel sera plus clair !" };
  const o = cd_ombre(h);
  return { ok: true, h, raison: "", msg: "Le bout de l'ombre indique environ " + cd_hh(h) + ".", ombre: o };
}

// ---------- le dessin du cadran vu d'en haut (SVG), pour la fenêtre et le jeu ----------
const CS = 56, CX = 100, CY = 112;   // px par mètre, centre du dessin (le nord est en haut, l'est à droite)
function cd_svg(h, taille, guide) {
  let s = "<svg class='cad_dial' width='" + taille + "' height='" + Math.round(taille * 1.07) + "' viewBox='0 0 200 214' role='img' aria-label='" + esc(h == null ? "Le cadran solaire vu d'en haut, sans ombre" : "Le cadran solaire vu d'en haut. Le haut est le nord. L'ombre du bâton part du centre.") + "'>";
  s += "<circle cx='" + CX + "' cy='" + CY + "' r='" + RAYON_C * CS + "' fill='#e4dcc8' stroke='#6a6254' stroke-width='5'/>";
  s += "<text x='" + CX + "' y='13' text-anchor='middle' font-size='12' font-weight='700' fill='#4a3a20'>N (nord)</text>";
  for (let H = H_MIN; H <= H_MAX; H += 0.5) {
    const o = cd_ombre(H), ent = H === Math.floor(H), r0 = 1.1 * CS, r1 = (ent ? 1.3 : 1.22) * CS;
    s += "<line x1='" + (CX + o.dx * r0).toFixed(1) + "' y1='" + (CY + o.dz * r0).toFixed(1) + "' x2='" + (CX + o.dx * r1).toFixed(1) + "' y2='" + (CY + o.dz * r1).toFixed(1) + "' stroke='#4a3a20' stroke-width='" + (ent ? 3 : 1.5) + "'/>";
    if (ent && H > H_MIN && H < H_MAX) s += "<text x='" + (CX + o.dx * 1.46 * CS).toFixed(1) + "' y='" + (CY + o.dz * 1.46 * CS + 4.5).toFixed(1) + "' text-anchor='middle' font-size='12' font-weight='700' fill='#2a2014'>" + H + "</text>";
  }
  if (h != null) {
    const o = cd_ombre(h), L = o.L * CS;
    if (guide) s += "<line x1='" + CX + "' y1='" + CY + "' x2='" + (CX + o.dx * 1.28 * CS).toFixed(1) + "' y2='" + (CY + o.dz * 1.28 * CS).toFixed(1) + "' stroke='#6a6254' stroke-width='1.5' stroke-dasharray='3 4'/>";
    s += "<line x1='" + CX + "' y1='" + CY + "' x2='" + (CX + o.dx * L).toFixed(1) + "' y2='" + (CY + o.dz * L).toFixed(1) + "' stroke='#2a2a28' stroke-opacity='.75' stroke-width='6' stroke-linecap='round'/>";
  }
  s += "<circle cx='" + CX + "' cy='" + CY + "' r='6' fill='#b08a4a' stroke='#4a3a20' stroke-width='2'/></svg>";
  return s;
}

// ---------- géométries et matériaux partagés ----------
const MA = {}, GE = {};
function cd_mat(c) { return MA[c] || (MA[c] = new THREE.MeshLambertMaterial({ color: c })); }
function cd_geo(k, f) { return GE[k] || (GE[k] = f()); }
function cd_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function cd_cyl(rh, rb, h, c, x, y, z, seg) { return cd_mesh(cd_geo("c" + rh + "," + rb + "," + h + "," + (seg || 10), () => new THREE.CylinderGeometry(rh, rb, h, seg || 10, 1)), cd_mat(c), x, y, z); }
function cd_boite(w, h, d, c, x, y, z) { return cd_mesh(cd_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), cd_mat(c), x, y, z); }

// l'image du cadran, dessinée une seule fois (le nord est en haut de l'image, l'est à droite)
function cd_texture() {
  const T = 512, c = document.createElement("canvas"); c.width = T; c.height = T;
  const g = c.getContext("2d"), m = T / 2, k = m / RAYON_C;
  g.fillStyle = "#6a6254"; g.fillRect(0, 0, T, T);
  g.fillStyle = "#c2b89c"; g.beginPath(); g.arc(m, m, m - 10, 0, 7); g.fill();
  g.strokeStyle = "#b8ae96"; g.lineWidth = 3; g.beginPath(); g.arc(m, m, 0.95 * k, 0, 7); g.stroke();
  g.fillStyle = "#3a2a10"; g.strokeStyle = "#3a2a10"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let H = H_MIN; H <= H_MAX; H += 0.5) {
    const o = cd_ombre(H), ent = H === Math.floor(H), r0 = 1.1 * k, r1 = (ent ? 1.3 : 1.22) * k;
    g.lineWidth = ent ? 11 : 4; g.beginPath(); g.moveTo(m + o.dx * r0, m + o.dz * r0); g.lineTo(m + o.dx * r1, m + o.dz * r1); g.stroke();
    if (ent && H > H_MIN && H < H_MAX) { g.font = "bold 40px sans-serif"; g.fillText(String(H), m + o.dx * 1.45 * k, m + o.dz * 1.45 * k + 2); }
  }
  g.font = "bold 26px sans-serif"; g.fillText("N", m, 34);
  const tex = new THREE.CanvasTexture(c);
  try { if (typeof renderer !== "undefined" && renderer.capabilities) tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); } catch (e) { /* rien */ }
  return tex;
}
function cd_etiquette(texte, w) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,247,226,.96)"; g.fillRect(0, 0, 320, 64);
  g.strokeStyle = "#a0602a"; g.lineWidth = 5; g.strokeRect(2, 2, 316, 60);
  g.fillStyle = "#3a2410"; g.font = "bold 27px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 160, 33);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: true, fog: false }));
  spr.scale.set(w || 2.4, (w || 2.4) * 0.2, 1);
  ME.etiq.push(spr);
  return spr;
}
const AV = new THREE.Vector3();
function cd_fonduEtiquettes() {
  if (typeof camera === "undefined") return;
  for (const s of ME.etiq) {
    if (!s.parent) continue;
    s.getWorldPosition(AV);
    const dd = camera.position.distanceTo(AV);
    s.material.opacity = dd < 3.5 ? 0.25 : dd < 6.5 ? 0.25 + 0.75 * (dd - 3.5) / 3 : 1;
    s.visible = dd < 50;
  }
}

// ---------- état ----------
const ME = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, obs: [], etiq: [], fenetre: false, spot: null, ombre: null, hVue: -1, vis: null, alea: null };

function cd_libre(x, z, r) {
  const m = ME.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  try {
    for (let a = 0; a < 8; a++) if (m.dansLEau(x + Math.cos(a * 0.785) * (r + 1.5), z + Math.sin(a * 0.785) * (r + 1.5))) return false;
    if (m.dansLEau(x, z)) return false;
  } catch (e) { /* garde */ }
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = cd_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7]]) if (Math.abs(cd_sol(x + dx, z + dz) - h0) > 0.3) return false;
  return true;
}
function cd_autresLieux() {
  const L = [];
  const ajoute = o => { if (Array.isArray(o)) o.forEach(ajoute); else if (o && isFinite(o.x) && isFinite(o.z)) L.push({ x: +o.x, z: +o.z }); };
  cd_sauf(() => ajoute(potagerEssais().pos)); cd_sauf(() => ajoute(pepiniereEssais().table));
  cd_sauf(() => { const c = compostEssais(); ajoute(c.posBac); ajoute(c.posTri); });
  cd_sauf(() => ajoute(fetesEssais().spot)); cd_sauf(() => ajoute(feucampEssais().pos)); cd_sauf(() => ajoute(etatRefuge().centre));
  cd_sauf(() => ajoute(fermeEssais().pos)); cd_sauf(() => ajoute(meteoEssais().pos)); cd_sauf(() => ajoute(nocturneEssais().pos)); cd_sauf(() => ajoute(solEssais().c));
  cd_sauf(() => { const a = abeillesEssais(); ajoute(a.pre); ajoute(a.rucher); ajoute(a.panneau); });
  cd_sauf(() => ajoute(mareEssais().pos));
  cd_sauf(() => { const e = energieEssais(); ajoute(e.eoli); ajoute(e.moulin); ajoute(e.lampes); });
  cd_sauf(() => ajoute(atelierEssais().centre)); cd_sauf(() => ajoute(arbreEssais().pos));
  cd_sauf(() => { const b = biblioEssais(); ajoute(b.pos); ajoute(b.centre); });
  cd_sauf(() => ajoute(comptageEssais().spots));
  cd_sauf(() => ajoute(museePorte()));
  return L;
}
function cd_place(monde) {
  const vil = (monde.villages || []).find(v => /pré/.test(v.nom || "")) || { x: 0, z: -3 };
  const d = cd_donnees();
  if (d && d.pos && cd_libre(d.pos.x, d.pos.z, 3.4)) return { x: d.pos.x, z: d.pos.z, vil };   // même place après rechargement
  const autres = cd_autresLieux();
  for (const [r0, r1, ecart, rr] of [[18, 52, 12, 3.6], [16, 70, 9, 3.6], [14, 84, 6, 3.2]]) {
    for (let r = r0; r <= r1; r += 2) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + r * 0.43 + 4.2, x = vil.x + Math.cos(a) * r, z = vil.z + Math.sin(a) * r;
      if (autres.some(q => Math.hypot(q.x - x, q.z - z) < ecart + 4)) continue;
      if (cd_libre(x, z, rr)) return { x, z, vil };
    }
  }
  return { x: vil.x - 22, z: vil.z + 22, vil };
}

// ---------- construction ----------
function cd_construire() {
  const b = cd_place(ME.monde), y0 = cd_sol(b.x, b.z);
  const d = cd_donnees(); if (d) d.pos = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10 };
  const g = new THREE.Group(); g.position.set(b.x, y0, b.z);
  const fix = new THREE.Group();
  fix.add(cd_cyl(RAYON_C + 0.12, RAYON_C + 0.2, 0.1, 0x8c887c, 0, 0.05, 0, 28));   // la pierre de base
  fix.add(cd_cyl(0.035, 0.045, GN_H, 0xb08a4a, 0, 0.1 + GN_H / 2, 0, 8));            // le bâton (gnomon)
  fix.add(cd_cyl(0.001, 0.05, 0.1, 0xb08a4a, 0, 0.1 + GN_H + 0.04, 0, 8));
  fix.add(cd_cyl(0.07, 0.09, 0.05, 0x7a766a, 0, 0.125, 0, 8));                        // le pied du bâton
  cd_fus(fix); g.add(fix);
  const face = new THREE.Mesh(new THREE.CircleGeometry(RAYON_C, 36), new THREE.MeshLambertMaterial({ map: cd_texture() }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.102; g.add(face);
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -0.5);   // de l'origine vers le nord, longueur 1
  const om = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1c1c1a, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  om.position.y = 0.108; om.scale.set(0.09, 1, 0.3); om.visible = false; om.frustumCulled = false; g.add(om);
  const et = cd_etiquette("Cadran solaire", 2.6); et.position.set(0, GN_H + 0.95, 0); g.add(et);
  ME.groupe.add(g);
  ME.spot = { x: b.x, z: b.z, y: y0, g };
  ME.ombre = om;
  const L = ME.monde.obstacles, n = L.length;
  cd_sauf(() => { ME.monde.ajouterObstacles([{ x: b.x, z: b.z, r: 0.5 }]); ME.obs.push(L[n]); });
}
function cd_retirerObstacles() {
  if (!ME.monde) return;
  ME.obs.forEach(o => { const L = ME.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  ME.obs = [];
  cd_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function cd_majOmbre(force) {   // place l'ombre selon l'heure du jeu (seulement si l'heure a bougé)
  const om = ME.ombre; if (!om) return;
  const e = cd_etat();
  const cle = e.ok ? Math.round(e.h * 100) : -1;
  if (!force && cle === ME.hVue) return;
  ME.hVue = cle;
  if (!e.ok) { om.visible = false; return; }
  const o = e.ombre;
  om.rotation.y = Math.atan2(-o.dx, -o.dz);
  om.scale.set(0.09, 1, Math.max(0.05, o.L));
  om.visible = true;
}
function cd_proche(p) {
  const s = ME.spot; if (!s || !p) return false;
  return Math.hypot(p.x - s.x, p.z - s.z) < 4.6;
}

// ---------- fenêtre ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function cd_css_() {
  if (document.getElementById("cad_css")) return;
  const s = document.createElement("style"); s.id = "cad_css";
  s.textContent =
    "#cad_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(20,14,8,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#cad_boite{background:#fbf5e8;color:#2a2014;border-radius:16px;border:6px solid #c08a20;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#cad_boite h2{margin:0 0 8px;text-align:center}.cad_p{margin:6px 0;line-height:1.45}.cad_dom{background:#fff;border-left:6px solid #c08a20;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".cad_dom.cad_no{border-left-color:#c07a00;background:#fff4dc}.cad_dom.cad_oui{border-left-color:#2a8a4a;background:#effaf0}" +
    ".cad_s{font-size:.88em;opacity:.85;margin-top:2px}.cad_ok{color:#1f6a2a;font-weight:700}.cad_c{text-align:center}.cad_dial{max-width:100%;height:auto}" +
    ".cad_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}.cad_rep{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}" +
    ".cad_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#f0e2bc;color:#3a2a08;text-align:center}" +
    ".cad_b.cad_v{background:#a8741a;color:#fff}.cad_b.cad_g{background:#6d7a86;color:#fff}.cad_b[disabled]{opacity:.5;cursor:default}.cad_b:focus{outline:3px solid #2f6aa8}" +
    ".cad_rep .cad_b{font-size:1.15em}.cad_rep .cad_b.cad_bon{background:#2a8a4a;color:#fff}.cad_rep .cad_b.cad_mal{background:#e8c070;color:#3a2a08}" +
    ".cad_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.cad_pt i{width:12px;height:12px;border-radius:50%;background:#e0d4b4}.cad_pt i.on{background:#a8741a}" +
    "@media (max-width:560px){#cad_boite{padding:12px}.cad_rep{grid-template-columns:repeat(2,1fr)}}";
  document.head.appendChild(s);
}
function cd_touches() { try { return touches; } catch (e) { return {}; } }
function cd_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; ME.fenetre = false;
  cd_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function cd_fenetre(titre, html, boutons, texteVoix, touchesF) {
  cd_css_();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  cd_sauf(() => { for (const k in cd_touches()) cd_touches()[k] = false; });
  ME.fenetre = true;
  fond = document.createElement("div"); fond.id = "cad_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "cad_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "cad_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "cad_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  b.querySelectorAll("[data-rep]").forEach(bt => bt.addEventListener("click", () => cd_repondre(+bt.dataset.rep)));
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "cad_b cad_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "cadran" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "cad_b cad_g"; fer.id = "cad_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", cd_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cd_fermer(); }
    else if (touchesF && touchesF[e.key]) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- la fenêtre d'accueil : l'heure lue sur l'ombre ----------
function cd_ouvrir(message) {
  const d = cd_donnees(); if (!d) return;
  const e = cd_etat();
  let h = "";
  if (message) h += "<p class='cad_p cad_ok' role='status'>" + esc(message) + "</p>";
  h += "<div class='cad_dom cad_no'><b>Sécurité</b><br>" + esc(SECURITE) + "</div>";
  h += "<div class='cad_c'>" + cd_svg(e.ok ? e.h : null, 230, true) + "</div>";
  if (e.ok) h += "<p class='cad_p cad_ok' role='status'>" + esc(e.msg) + " Le haut du dessin est le nord.</p><p class='cad_p cad_s'>Dans le jeu, l'ombre se lit sur le cadran : cherche le chiffre vers lequel elle pointe. L'heure du cadran peut être différente de celle des montres (parfois d'une heure ou deux).</p>";
  else h += "<p class='cad_dom cad_no' role='status'>" + esc(e.msg) + "</p>";
  h += "<p class='cad_p'>Parties de « Quelle heure est-il ? » : <b>" + d.jeux + "</b> · Récompenses : <b>" + d.n + "</b> sur 3" + (cadranComplet(cd_partie()) ? " · 🏆 Heure au soleil" : "") + "</p>";
  const b = [{ t: "Quelle heure est-il ?", cl: "cad_v", f: () => cd_jeu() }, { t: "Comment ça marche ?", f: () => cd_expliquer(0) },
    { t: "À faire dehors", f: () => cd_expliquer(PAGES.length - 1) }, { t: "Voir le carnet", cl: "cad_g", f: () => cd_versCarnet() }];
  cd_fenetre("Le cadran solaire", h, b, (message || "") + " Le cadran solaire. " + (e.ok ? e.msg : e.msg) + " " + SECURITE,
    { "1": () => cd_jeu() });
}
function cd_versCarnet() {
  cd_fermer(); cd_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "cadran"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function cd_expliquer(i) {
  i = entier(i, 0, PAGES.length - 1);
  const P = PAGES[i], dernier = i === PAGES.length - 1;
  cd_page(P.id);
  let h = "<div class='cad_pt' aria-hidden='true'>" + PAGES.map((x, k) => "<i class='" + (k <= i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div class='cad_dom" + (P.id === "secu" ? " cad_no" : "") + "'><b>" + esc(P.t) + "</b><p class='cad_p'>" + esc(P.s) + "</p></div>";
  if (P.id === "ombre") h += "<div class='cad_c'>" + cd_svg(8, 150, false) + cd_svg(12, 150, false) + cd_svg(16, 150, false) + "<p class='cad_s'>À 8 h, à midi et à 16 h : l'ombre change de côté et de longueur.</p></div>";
  const b = [];
  if (i > 0) b.push({ t: "Précédent", cl: "cad_g", f: () => cd_expliquer(i - 1) });
  b.push(dernier ? { t: "Terminé", cl: "cad_v", f: () => cd_ouvrir() } : { t: "Suivant", cl: "cad_v", f: () => cd_expliquer(i + 1) });
  cd_fenetre("Le cadran : " + (i + 1) + " sur " + PAGES.length, h, b, P.t + ". " + P.s, { "1": () => (dernier ? cd_ouvrir() : cd_expliquer(i + 1)) });
}
function ouvrirCadran() { if (ME.pret && cd_partie()) cd_ouvrir(); }

// ---------- le jeu « Quelle heure est-il ? » ----------
let G = null;   // { man: [{ h, opts }], i, ok, rep }
function cd_alea() { return ME.alea ? ME.alea() : Math.random(); }
function cd_tirage() {
  const tr = [[8, 9, 10], [11, 12, 13], [14, 15, 16]];
  const man = tr.map(t => t[Math.floor(cd_alea() * t.length) % t.length]);
  for (let i = man.length - 1; i > 0; i--) { const j = Math.floor(cd_alea() * (i + 1)) % (i + 1); const x = man[i]; man[i] = man[j]; man[j] = x; }
  return man.map(h => {
    const c = [24 - h, h + 1, h - 1, h + 2, h - 2, h + 3, h - 3].filter(v => v !== h && v >= H_MIN && v <= H_MAX);
    const opts = [h]; for (const v of c) { if (opts.length >= 4) break; if (opts.indexOf(v) < 0) opts.push(v); }
    opts.sort((a, b) => a - b);
    return { h, opts, fait: false };
  });
}
function cd_explication(h) {
  if (h < 12) return "Le matin, le Soleil est du côté de l'est (à droite sur le dessin), donc l'ombre part du côté opposé, vers la gauche. À " + h + " h, elle pointe vers le chiffre " + h + (h <= 9 ? " et elle est assez longue : plus il est tôt, plus elle est longue." : ".");
  if (h === 12) return "À midi, le Soleil est le plus haut dans le ciel : l'ombre est courte, et elle pointe vers le haut du dessin, le nord.";
  return "L'après-midi, le Soleil est du côté de l'ouest (à gauche sur le dessin), donc l'ombre part vers la droite. À " + h + " h, elle pointe vers le chiffre " + h + (h >= 15 ? " et elle s'allonge : plus le soir approche, plus elle est longue." : ".");
}
function cd_jeu() {
  G = { man: cd_tirage(), i: 0, ok: 0 };
  cd_manche();
}
function cd_manche() {
  if (!G) return;
  const M = G.man[G.i];
  let h = "<div class='cad_pt' aria-hidden='true'>" + G.man.map((x, k) => "<i class='" + (k <= G.i ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<p class='cad_p cad_c'><b>Manche " + (G.i + 1) + " sur " + G.man.length + "</b> : quelle heure est-il ?</p>";
  h += "<div class='cad_c'>" + cd_svg(M.h, 250, true) + "</div>";
  h += "<p class='cad_p cad_s cad_c'>Le haut du dessin est le nord. La ligne pointillée aide à trouver le chiffre. Pas de note : on s'entraîne !</p>";
  h += "<div class='cad_rep' role='group' aria-label='Choisis l&#39;heure'>" + M.opts.map((v, k) => "<button type='button' class='cad_b' data-rep='" + v + "' aria-label='" + v + " heures (touche " + (k + 1) + ")'>" + v + " h</button>").join("") + "</div>";
  const tch = {}; M.opts.forEach((v, k) => { tch[String(k + 1)] = () => cd_repondre(v); });
  cd_fenetre("Quelle heure est-il ?", h, [{ t: "Retour", cl: "cad_g", f: () => { G = null; cd_ouvrir(); } }], "Quelle heure est-il ? Regarde où pointe l'ombre du bâton. Le haut du dessin est le nord. Choisis l'heure : " + M.opts.map(v => v + " heures").join(", ") + ".", tch);
}
function cd_repondre(v) {
  if (!G || fond === null) return;
  const M = G.man[G.i]; if (M.fait) return;
  const bon = v === M.h; M.fait = true;
  if (bon) G.ok++;
  document.querySelectorAll("#cad_boite [data-rep]").forEach(bt => { bt.disabled = true; if (+bt.dataset.rep === M.h) bt.classList.add("cad_bon"); else if (+bt.dataset.rep === v) bt.classList.add("cad_mal"); });
  let ex = cd_explication(M.h);
  if (!bon && v === 24 - M.h) ex += " Attention : le matin et l'après-midi se ressemblent, mais l'ombre n'est pas du même côté !";
  const msg = (bon ? "Bien vu ! C'était " + M.h + " h. " : "Pas tout à fait : c'était " + M.h + " h. Ce n'est pas grave ! ") + ex;
  const zone = document.createElement("div"); zone.className = "cad_dom " + (bon ? "cad_oui" : "cad_no"); zone.setAttribute("role", "status"); zone.textContent = msg;
  const nav = document.querySelector("#cad_boite .cad_nav"); nav.parentNode.insertBefore(zone, nav);
  const dernier = G.i >= G.man.length - 1;
  const bs = document.createElement("button"); bs.type = "button"; bs.className = "cad_b cad_v"; bs.textContent = dernier ? "Voir le résultat" : "Manche suivante";
  bs.addEventListener("click", () => { if (dernier) cd_finirJeu(); else { G.i++; cd_manche(); } });
  nav.insertBefore(bs, nav.firstChild); bs.focus();
  cd_sauf(() => { if (typeof VOIX !== "undefined") { VOIX.arreter(); VOIX.lire(msg, { origine: "cadran" }); } });
}
function cd_finirJeu() {
  if (!G) return;
  const g = G; G = null;
  const d = cd_donnees(); if (!d) return;
  const jour = cd_jour(), n = g.man.length, ok = g.ok;
  d.jeux = Math.min(99999, d.jeux + 1); d.best = Math.max(d.best, ok);
  let rec = "";
  const premiere = ok >= 2 && d.der !== jour;
  if (premiere) {
    d.der = jour; d.n++; cd_donner(PIECES); rec = " (+" + PIECES + " pièces)";
    cd_sauf(() => ajouterAuJournal("J'ai lu l'heure sur le cadran solaire du village."));
  }
  const tro = premiere ? cd_trophee() : "";
  cd_sauf(() => sauver());
  const enc = ok === n ? "Tout juste : tu sais très bien lire l'heure sur l'ombre !" : ok >= 2 ? "Bravo, tu as bien lu les ombres !" : ok === 1 ? "Un bon début ! Lire l'heure sur une ombre demande de l'entraînement." : "Ce n'est pas grave : ce n'est pas facile, et on apprend en regardant l'explication. Tu peux réessayer !";
  let h = "<p class='cad_p cad_ok' role='status'>" + esc(enc) + "</p><p class='cad_p'>Tu as trouvé <b>" + ok + " sur " + n + "</b>.</p>";
  if (premiere) h += "<p class='cad_p cad_ok'>Récompense du jour" + esc(rec) + "." + esc(tro) + "</p>";
  else if (ok >= 2) h += "<p class='cad_p cad_s'>Tu as déjà eu la récompense du jour : celle-ci est un entraînement, bien joué !</p>";
  else h += "<p class='cad_p cad_s'>Pour la récompense, il faut trouver au moins 2 heures sur 3. Tu peux recommencer autant que tu veux, sans rien perdre.</p>";
  cd_fenetre("Fin du jeu", h, [{ t: "Rejouer", cl: "cad_v", f: () => cd_jeu() }, { t: "Comment ça marche ?", f: () => cd_expliquer(0) }, { t: "Le cadran", cl: "cad_g", f: () => cd_ouvrir() }],
    enc + " Tu as trouvé " + ok + " sur " + n + "." + (premiere ? " Récompense du jour" + rec + "." : ""), { "1": () => cd_jeu() });
}

// ---------- l'invite « Appuie sur E » ----------
function cadranProche(p) {
  if (!ME.pret || !p || !cd_partie() || !cd_proche(p)) return null;
  const e = cd_etat();
  const texte = e.ok ? "Appuie sur E pour lire l'heure sur le cadran solaire" : "Pas d'ombre en ce moment (" + (e.raison === "nuit" ? "c'est la nuit" : e.raison === "couvert" ? "le ciel est couvert" : "le Soleil est trop bas") + ") : appuie sur E pour jouer et apprendre";
  return { texte, faire: () => cd_ouvrir() };
}

// ---------- chaque image ----------
function majCadran(dt, t, jp) {
  if (!ME.pret || !jp) return;
  const p = cd_partie();
  if (ME.laPartie !== p) { ME.laPartie = p; ME.dernier = 9; ME.hVue = -2; }
  ME.dernier += dt;
  if (ME.dernier >= 0.5) {
    ME.dernier = 0;
    const s = ME.spot, d = s ? Math.hypot(jp.x - s.x, jp.z - s.z) : 9999;
    if (s) { s.g.visible = d < 170; if (d < 90) cd_majOmbre(false); }
    cd_fonduEtiquettes();
  }
}

function construireCadran(scene, monde) {
  ME.scene = scene; ME.monde = monde;
  if (ME.groupe && ME.groupe.parent) ME.groupe.parent.remove(ME.groupe);
  ME.groupe = new THREE.Group(); scene.add(ME.groupe);
  ME.etiq = []; ME.obs = []; ME.spot = null; ME.ombre = null; ME.laPartie = null; ME.hVue = -2; G = null;
  cd_sauf(() => cd_construire());
  cd_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
  cd_sauf(() => cd_majOmbre(true));
  ME.pret = true;
}

// ---------- l'onglet « Cadran » du carnet ----------
function cadranHtml() {
  const d = cd_donnees();
  let h = "<div id='cad_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌞 Le cadran solaire</h3><button type='button' class='k_btn' onclick='cadranEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Le cadran apparaît quand une partie est lancée.</p></div>";
  h += "<p>Sur une place libre près du village du pré, un cadran solaire en pierre : l'ombre de son bâton tourne avec le Soleil et te dit l'heure. " + esc(SECURITE) + "</p>";
  h += "<p>Parties du jeu « Quelle heure est-il ? » : <b>" + d.jeux + "</b> (meilleur score : " + d.best + " sur 3) · jours avec récompense : <b>" + d.n + "</b> (trophée après 3)" + (cadranComplet(cd_partie()) ? " · 🏆 Trophée « Heure au soleil »" : "") + "</p>";
  h += "<h4 style='margin:14px 0 2px'>Ce que j'ai appris</h4>";
  PAGES.forEach(P => { h += d.expl[P.id] ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #c8b888'><b>" + esc(P.t) + "</b><br>" + esc(P.s) + "</div>" : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : choisis « Comment ça marche ? » au cadran.</div>"; });
  return h + "</div>";
}
function cadranEcouter() { cd_sauf(() => { const el = document.getElementById("cad_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "cadran" }); }); }

function cadranEssais() {
  const e = cd_etat();
  return { pret: ME.pret, spot: ME.spot ? { x: ME.spot.x, z: ME.spot.z, y: ME.spot.y } : null, obstacles: ME.obs.length, donnees: cd_donnees(), fenetre: ME.fenetre, objets: ME.groupe ? ME.groupe.children.length : 0,
    ombre: () => { const o = ME.ombre; return o ? { visible: o.visible, rot: o.rotation.y, long: o.scale.z } : null; }, etat: cd_etat, maj: cd_majOmbre, jeu: () => G,
    alea: f => { ME.alea = f; }, ouvrir: cd_ouvrir, lancerJeu: cd_jeu, repondre: cd_repondre, finir: cd_finirJeu, expliquer: cd_expliquer, proche: cadranProche, svg: cd_svg, calcul: cd_ombre, PAGES };
}

window.construireCadran = construireCadran; window.majCadran = majCadran; window.cadranProche = cadranProche; window.ouvrirCadran = ouvrirCadran;
window.cadranHtml = cadranHtml; window.cadranEcouter = cadranEcouter; window.cadranComplet = cadranComplet; window.cadranEssais = cadranEssais; window.cadranRetirerObstacles = cd_retirerObstacles;
})();
