// maree.js : LES MARÉES À LA PLAGE (A-FAIRE section 29, Codeur 96).
// - la mer monte et descend doucement au fil de la journée du jeu (ambiance.heure) : monde.reglerMaree(m) déplace le plan d'eau existant
//   et la ligne d'écume ; le niveau d'eau du monde (niveauEau) suit, donc la barque, la pêche et les créatures s'y adaptent seuls.
//   Rythme simplifié et annoncé : 2 marées hautes (4 h et 16 h) et 2 marées basses (10 h et 22 h) par jour de jeu, toujours aux mêmes heures.
// - à marée basse l'estran se découvre : 8 flaques à regarder (crabe vert, étoile de mer, bigorneau, anémone de mer, crevette grise ; on
//   soulève un caillou, on regarde, on le remet en place) et la laisse de mer le long de la plus haute ligne d'eau (algues, coquilles vides,
//   os de seiche). Chaque trouvaille a une fiche vraie en mots simples, ajoutée au carnet (onglet « Bord de mer »).
// - un panneau des marées au port (heures du jeu, courbe du jour, règles de sécurité) ; la mer qui monte se présente calmement : si l'eau
//   arrive près du joueur, un message doux le guide vers le sable sec ; il n'est jamais piégé.
// - lecture à voix haute (voix.js), clavier, souris, téléphone.
//
// INTERFACE (globales, toutes appelées avec « typeof » par jeu.js, carnet.js, regles.js)
//   construireMaree(scene, monde)   une fois, après construireDecor : flaques, laisse de mer, panneau du port
//   majMaree(dt, t, joueurPos)      à chaque image (niveau de la mer, flaques visibles, avertissements)
//   mareeProche(p)                  null ou { texte, faire } pour l'invite « Appuie sur E »
//   ouvrirMaree()                   le panneau des marées (E au port, ou depuis le carnet)
//   mareeHtml() / mareeEcouter()    l'onglet « Bord de mer » du carnet
//   mareeNb(partie), NB_MAREE, mareeComplete(partie)   pour le trophée (regles.js)
//   mareeEssais()                   petit résumé pour les tests
// DONNÉES : partie.maree = { vues: { id: 1 }, regles: 1 si les règles ont été lues }. Les anciennes parties n'en ont pas : créé à la demande.
"use strict";
(function () {

const PI = Math.PI, AMP = 0.8, T_HAUTES = [4, 16], T_BASSES = [10, 22];
const CENTRE_X = 36;

// ---------- les trouvailles ----------
const TROUVAILLES = [
  { id: "crabe", nom: "Crabe vert", art: "un crabe vert", lieu: "flaque", indice: "un petit crabe vert sombre, caché sous un caillou ou des algues",
    fiche: "Le crabe vert est un petit crabe de la côte : sa carapace mesure à peu près 6 centimètres, verte ou brun-vert. Quand la mer se retire, il se cache sous une pierre ou sous des algues pour rester humide. Il marche de côté et mange des petits animaux, comme des vers et des petits coquillages. Pour grandir, il change de carapace : la vieille carapace vide qu'on trouve parfois sur la plage, c'est lui qui l'a quittée.",
    fait: "Les yeux du crabe sont au bout de petites tiges, et il sait les rentrer pour les protéger." },
  { id: "etoile", nom: "Étoile de mer", art: "une étoile de mer", lieu: "flaque", indice: "une étoile orange dans l'eau d'une flaque",
    fiche: "L'étoile de mer est un animal, pas un poisson. Elle a le plus souvent cinq bras. Dessous, elle a des centaines de minuscules pieds mous qui se collent aux rochers et lui permettent de glisser doucement. Elle mange des moules et d'autres coquillages. Si elle perd un bras, un nouveau peut repousser.",
    fait: "Une étoile de mer ne doit pas rester hors de l'eau : on la regarde dans sa flaque et on la laisse en place." },
  { id: "bigorneau", nom: "Bigorneau", art: "un bigorneau", lieu: "flaque", indice: "un tout petit escargot de mer à coquille sombre en spirale",
    fiche: "Le bigorneau est un escargot de mer, avec une coquille sombre en spirale. Il racle les algues minuscules sur les rochers avec une langue rugueuse, la radula. Quand la mer se retire, il ferme l'entrée de sa coquille avec un petit couvercle pour ne pas se dessécher.",
    fait: "Il se déplace sur un seul grand pied, comme les escargots de jardin, mais il vit sur les rochers de la mer." },
  { id: "anemone", nom: "Anémone de mer", art: "une anémone de mer", lieu: "flaque", indice: "une « fleur » rouge ou rose collée au rocher, qui bouge doucement",
    fiche: "L'anémone de mer ressemble à une fleur, mais c'est un animal. Elle reste collée au rocher et agite ses tentacules pour attraper de minuscules proies que ses petits piquants paralysent. Quand la mer se retire, elle se replie en boule gluante pour garder son eau. Quand l'eau revient, elle s'ouvre de nouveau. On la regarde sans la toucher.",
    fait: "Certaines anémones peuvent vivre très longtemps, des dizaines d'années, sans bouger du même rocher." },
  { id: "crevette", nom: "Crevette grise", art: "une crevette grise", lieu: "flaque", indice: "une petite crevette presque transparente, qui s'enfouit dans le sable",
    fiche: "La crevette grise est presque transparente : grise et sableuse, elle se confond avec le fond. Elle s'enfouit dans le sable avec seulement les yeux et les antennes dehors. Pour fuir, elle plie son corps d'un coup sec et recule en sautant. Elle mange des petits vers et des restes d'animaux.",
    fait: "Elle sort surtout au crépuscule et la nuit, ce qui la protège des poissons." },
  { id: "algue", nom: "Algues de la laisse", art: "des algues échouées", lieu: "laisse", indice: "des algues brunes sur le sable, au bord de la plus haute ligne de la mer",
    fiche: "La laisse de mer est la ligne de choses que la mer a poussées sur le sable à la dernière marée haute : algues, coquilles, bouts de bois. Les algues brunes comme le fucus ont de petites bulles pleines d'air qui les font flotter. Elles s'accrochent au rocher par un crampon, pas par des racines. Sous les algues échouées vivent des petites puces de sable qui sautent, et les oiseaux de la plage viennent les manger.",
    fait: "La laisse de mer nourrit les oiseaux et aide la plage à rester en place : on la laisse où elle est." },
  { id: "coquille", nom: "Coquille vide", art: "une coquille vide", lieu: "laisse", indice: "une coquille blanche ou rosée sur le sable, bien vide",
    fiche: "Une coquille vide est la maison d'un coquillage qui a fini sa vie. Elle est faite de calcaire que l'animal fabrique tout seul et qui grandit avec lui : on voit ses lignes de croissance, comme les cernes d'un arbre. On peut parfois y trouver un bernard-l'ermite, un petit animal proche des crabes qui s'installe dans les coquilles vides.",
    fait: "Avant d'en emporter une, on vérifie qu'elle est bien vide, parce qu'un petit animal peut y habiter." },
  { id: "seiche", nom: "Os de seiche", art: "un os de seiche", lieu: "laisse", indice: "un objet blanc, ovale et léger comme du polystyrène, sur le sable",
    fiche: "L'os de seiche est une plaque blanche, légère et poreuse, pleine de petites chambres. La seiche, un animal marin proche du poulpe, l'a à l'intérieur du corps : en changeant le gaz et l'eau de ces chambres, elle monte ou descend dans l'eau. Quand la seiche meurt, l'os flotte et la mer le pousse sur la plage.",
    fait: "La seiche change de couleur très vite pour se cacher ; son os, lui, reste toujours blanc." },
];
const NB_MAREE = TROUVAILLES.length;
const PAR_ID = {}; TROUVAILLES.forEach(t => { PAR_ID[t.id] = t; });

const REGLES = [
  "Regarde l'heure de la marée avant d'aller sur l'estran : le panneau du port te dit quand la mer est basse.",
  "Reviens avant que la mer remonte. Sur une plage plate, l'eau avance parfois plus vite qu'on ne le croit.",
  "Va toujours avec un adulte.",
  "Remets les cailloux en place, la même face vers le haut : des petits animaux vivent dessous et ont besoin de leur abri.",
  "Ne ramasse rien de vivant et ne dérange pas les animaux : on regarde, on ne prend pas. Les coquilles vides, vérifie qu'elles sont bien vides.",
  "Marche doucement : les rochers et les algues sont glissants.",
];
const RAPPEL = "Pour y aller en vrai : un adulte avec toi, l'heure de la marée vérifiée, et on revient avant que la mer remonte.";
const TEXTE_RYTHME = "Dans la vraie vie, il y a en général deux marées hautes et deux marées basses par jour, et leurs heures se décalent chaque jour d'environ 50 minutes, parce que la Lune (et un peu le Soleil) attire l'eau des mers. Dans le jeu, on a simplifié : marée haute à 4 h et à 16 h, marée basse à 10 h et à 22 h, tous les jours.";

// ---------- petits outils ----------
function m_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function m_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function m_msg(t, ms) { m_sauf(() => messageTemporaire(t, ms || 4500)); }
function m_etat() { try { return etat; } catch (e) { return "pre"; } }
function m_esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function m_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function m_grotte() { try { return !!grotteActive; } catch (e) { return false; } }
function m_heure() { try { return typeof ambiance.heure === "number" ? ambiance.heure : 10; } catch (e) { return 10; } }
function m_mode() { try { return typeof modeActuel === "function" ? modeActuel() : "marche"; } catch (e) { return "marche"; } }
function m_pl(n, un, plu) { return n + " " + (n > 1 ? plu : un); }
function m_h(h) { h = ((h % 24) + 24) % 24; const e = Math.floor(h), mn = Math.round((h - e) * 60); return mn === 0 ? e + " h" : e + " h " + (mn < 10 ? "0" : "") + mn; }

// ---------- la marée : une fonction de l'heure du jeu ----------
// niveau en mètres autour du niveau moyen : +AMP à marée haute (4 h, 16 h), -AMP à marée basse (10 h, 22 h)
function m_niveau(h) { return AMP * Math.cos(2 * PI * (h - 4) / 12); }
function m_monte(h) { return Math.sin(2 * PI * (h - 4) / 12) < 0; }
function m_nom(h) {
  const n = m_niveau(h) / AMP;
  if (n > 0.8) return "marée haute";
  if (n < -0.8) return "marée basse";
  return m_monte(h) ? "la mer monte" : "la mer descend";
}
function m_prochaine(h, liste) { let best = 99; for (const x of liste) { let d = x - h; if (d < 0.001) d += 24; if (d < best) best = d; } return best; }   // heures de jeu avant la prochaine
function m_dans(d) { const mn = Math.round(d * 60); if (mn < 60) return "dans " + mn + " minutes"; const hh = Math.floor(mn / 60), r = mn % 60; return "dans " + hh + " h" + (r ? " " + (r < 10 ? "0" : "") + r : ""); }
function m_resume(h) {
  const nm = m_nom(h), db = m_prochaine(h, T_BASSES), dh = m_prochaine(h, T_HAUTES);
  return "En ce moment : " + nm + " (il est " + m_h(h) + "). Prochaine marée basse à " + m_h(h + db) + ", " + m_dans(db) + " (en heures du jeu). Prochaine marée haute à " + m_h(h + dh) + ".";
}

// ---------- la sauvegarde (créée à la demande, vérifiée) ----------
function m_init(p) {
  p = p || m_partie(); if (!p) return null;
  let o = p.maree;
  if (!o || typeof o !== "object" || Array.isArray(o)) o = p.maree = {};
  if (!o.vues || typeof o.vues !== "object" || Array.isArray(o.vues)) o.vues = {};
  for (const k of Object.keys(o.vues)) if (!PAR_ID[k] || !o.vues[k]) delete o.vues[k];
  o.regles = o.regles ? 1 : 0;
  return o;
}
function mareeNb(p) { const o = m_init(p); return o ? TROUVAILLES.filter(t => o.vues[t.id]).length : 0; }
function mareeComplete(p) { return mareeNb(p) >= NB_MAREE; }

// ---------- état du module ----------
const M = { pret: false, monde: null, scene: null, groupe: null, flaques: [], laisse: [], port: null, panneauPos: null,
  m: 0, derniereRegle: -9, derniereAlerte: -99, etatMarée: "", guide: null, vol: 0 };
const MA = {}, GE = {};
function m_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function m_geo(k, f) { return GE[k] || (GE[k] = f()); }
function m_sphere(r, c, x, y, z, sx, sy, sz, opt) { const o = new THREE.Mesh(m_geo("s" + r, () => new THREE.SphereGeometry(r, 8, 6)), m_mat(c, opt), x, y, z); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); return o; }
function m_boite(w, h, d, c, x, y, z, opt) { const o = new THREE.Mesh(m_geo("b" + w + "," + h + "," + d, () => new THREE.BoxGeometry(w, h, d)), m_mat(c, opt)); o.position.set(x, y, z); return o; }
function m_cone(r, h, c, x, y, z, seg) { const o = new THREE.Mesh(m_geo("c" + r + "," + h + "," + (seg || 6), () => new THREE.ConeGeometry(r, h, seg || 6)), m_mat(c)); o.position.set(x, y, z); return o; }
function m_cyl(r, h, c, x, y, z) { const o = new THREE.Mesh(m_geo("y" + r + "," + h, () => new THREE.CylinderGeometry(r, r * 1.1, h, 10)), m_mat(c)); o.position.set(x, y, z); return o; }
function m_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }

// ---------- les petits animaux (quelques formes simples, partagées) ----------
function m_animal(id) {
  const g = new THREE.Group();
  if (id === "crabe") {
    g.add(m_sphere(0.17, 0x46663a, 0, 0.1, 0, 1.3, 0.55, 1));
    g.add(m_sphere(0.07, 0x58804a, -0.27, 0.12, 0.12, 1, 0.8, 1)); g.add(m_sphere(0.07, 0x58804a, 0.27, 0.12, 0.12, 1, 0.8, 1));
    g.add(m_sphere(0.03, 0x111111, -0.07, 0.2, 0.12)); g.add(m_sphere(0.03, 0x111111, 0.07, 0.2, 0.12));
    for (const dz of [-0.08, 0, 0.08]) g.add(m_boite(0.6, 0.02, 0.025, 0x3a5430, 0, 0.06, dz - 0.02));
  } else if (id === "etoile") {
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, b = m_boite(0.34, 0.05, 0.09, 0xe0782e, Math.cos(a) * 0.17, 0.04, Math.sin(a) * 0.17); b.rotation.y = -a; g.add(b); }
    g.add(m_sphere(0.1, 0xe88a3c, 0, 0.05, 0, 1, 0.5, 1));
  } else if (id === "bigorneau") {
    [[-0.18, 0.05], [0.05, -0.05], [0.2, 0.1]].forEach(([x, z], i) => { g.add(m_sphere(0.075, 0x3a302c, x, 0.07, z, 1, 0.9, 1)); g.add(m_sphere(0.05, 0x544640, x, 0.15, z)); g.add(m_sphere(0.028, 0x544640, x, 0.2, z)); });
  } else if (id === "anemone") {
    g.add(m_cyl(0.11, 0.14, 0xb8433c, 0, 0.07, 0));
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, c = m_cone(0.025, 0.2, i % 2 ? 0xf0a0a0 : 0xe88888, Math.cos(a) * 0.09, 0.24, Math.sin(a) * 0.09, 5); c.rotation.z = Math.cos(a) * 0.35; c.rotation.x = Math.sin(a) * 0.35; g.add(c); }
    g.userData.balance = true;
  } else {   // crevette
    const o = { transparent: true, opacity: 0.85 };
    g.add(m_sphere(0.1, 0xb9b09a, 0, 0.07, 0, 1.9, 0.7, 0.8, o)); g.add(m_sphere(0.06, 0xb0a890, 0.22, 0.05, 0, 1.5, 0.6, 0.7, o));
    g.add(m_boite(0.3, 0.012, 0.012, 0x9a9280, -0.2, 0.16, 0.03)); g.add(m_sphere(0.018, 0x111111, -0.18, 0.12, 0.06));
  }
  g.scale.setScalar(1.8);
  return g;
}

// ---------- les flaques de l'estran ----------
// x, distance au rivage (s, plus c'est grand plus la flaque est basse : elle n'est découverte qu'à marée basse), trouvaille
const FLAQUES = [[-14, 9, "crabe"], [-1, 14, "etoile"], [12, 18, "bigorneau"], [25, 12, "anemone"], [38, 21, "crevette"], [51, 16, "crabe"], [64, 10, "etoile"], [77, 19, "anemone"]];
function m_construireFlaques() {
  const mo = M.monde, grp = new THREE.Group(); M.groupe.add(grp);
  const eau = new THREE.CircleGeometry(1.5, 14).rotateX(-PI / 2), anneau = new THREE.RingGeometry(1.5, 1.95, 16).rotateX(-PI / 2);   // Codeur 98 : disque plus large et liseré clair, visibles de loin
  FLAQUES.forEach((f, i) => {
    const x = f[0] + CENTRE_X * 0, z = mo.rivageZ(x) + f[1], y = mo.hauteurSol(x, z);
    const g = new THREE.Group(); g.position.set(x, y, z); g.visible = false;
    const d = new THREE.Mesh(eau, m_mat(0x6fc0cc, { transparent: true, opacity: 0.8, emissive: 0x1a5a68 })); d.position.y = 0.13; g.add(d);
    const li = new THREE.Mesh(anneau, m_mat(0xe8f6f4, { transparent: true, opacity: 0.55, emissive: 0x6a8a8a })); li.position.y = 0.06; g.add(li);
    for (let k = 0; k < 4; k++) { const a = k * 1.7 + i, r = 1.0 + m_hash(i, k) * 0.2; g.add(m_sphere(0.28 + m_hash(k, i) * 0.12, 0x7a766e, Math.cos(a) * r, 0.1, Math.sin(a) * r, 1, 0.55, 1)); }
    const caillou = m_sphere(0.36, 0x8a867e, 0.5, 0.17, -0.35, 1.3, 0.5, 1); g.add(caillou);
    const an = m_animal(f[2]); an.position.set(-0.25, 0.14, 0.2); an.rotation.y = i * 1.3; g.add(an);
    grp.add(g);
    M.flaques.push({ i, id: f[2], x, z, y, g, an, caillou, base: { x: -0.25, z: 0.2 }, ouvert: false });
  });
}

// ---------- la laisse de mer : algues, coquilles vides, os de seiche (3 maillages instanciés) ----------
function m_construireLaisse() {
  const mo = M.monde, I = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  const defs = [
    { id: "algue", n: 16, geo: new THREE.SphereGeometry(0.4, 7, 5), col: 0x4a5a2a, sx: [1.2, 1.7], sy: 0.28 },
    { id: "coquille", n: 12, geo: new THREE.ConeGeometry(0.16, 0.12, 7), col: 0xf1e4d2, sx: [0.9, 1.3], sy: 1 },
    { id: "seiche", n: 4, geo: new THREE.SphereGeometry(0.2, 8, 5), col: 0xf3efe2, sx: [1, 1.15], sy: 0.35 },
  ];
  defs.forEach((df, di) => {
    const im = new THREE.InstancedMesh(df.geo, new THREE.MeshLambertMaterial({ color: df.col }), df.n);
    im.frustumCulled = false;
    for (let k = 0; k < df.n; k++) {
      const x = -22 + (k + 0.5 + (m_hash(k, di + 3) - 0.5) * 0.6) * (110 / df.n), s = 7.2 + m_hash(k, di + 9) * 2.2, z = mo.rivageZ(x) + s, y = mo.hauteurSol(x, z);
      const sc = df.sx[0] + m_hash(di, k) * (df.sx[1] - df.sx[0]);
      P.set(x, y + (df.id === "algue" ? 0.05 : df.id === "seiche" ? 0.04 : 0.05), z); E.set(0, m_hash(k, di) * 6.28, df.id === "coquille" ? 0.15 : 0); Q.setFromEuler(E);
      S.set(df.id === "seiche" ? sc * 1.3 : sc, df.sy * (df.id === "coquille" ? sc : 1), df.id === "seiche" ? sc * 0.8 : sc * (df.id === "algue" ? 0.8 : 1));
      I.compose(P, Q, S); im.setMatrixAt(k, I);
      M.laisse.push({ id: df.id, x, z });
    }
    im.instanceMatrix.needsUpdate = true;
    M.groupe.add(im);
  });
}

// ---------- le panneau des marées au port ----------
function m_etiquette(texte, sous) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
  x.fillStyle = "#e9d9a8"; x.fillRect(0, 0, 256, 128); x.strokeStyle = "#6a4a26"; x.lineWidth = 8; x.strokeRect(4, 4, 248, 120);
  x.fillStyle = "#2a3e5a"; x.textAlign = "center"; x.font = "bold 44px sans-serif"; x.fillText(texte, 128, 62);
  x.font = "26px sans-serif"; x.fillText(sous, 128, 100);
  // petites vagues
  x.strokeStyle = "#3a7ab0"; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 200; i += 4) { const yy = 84 + Math.sin(i / 10) * 4; if (i === 0) x.moveTo(28 + i, yy); else x.lineTo(28 + i, yy); } x.stroke();
  const t = new THREE.CanvasTexture(c); try { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; } catch (e) { /* rien */ } return t;
}
function m_construirePanneau() {
  const mo = M.monde, v = (mo.villages || []).find(q => /port/.test(q.nom)); if (!v) return;
  // une place libre près de l'entrée sud du port, du côté de la plage
  const libre = (x, z) => {
    if (Math.abs(mo.hauteurSol(x, z) - mo.hauteurSol(x + 1, z)) > 0.5) return false;
    try { if (mo.dansLEau(x, z) || mo.dansLEau(x, z + 2)) return false; } catch (e) { return false; }
    for (const o of mo.obstacles || []) if (Math.hypot(o.x - x, o.z - z) < (o.r || 1) + 1.6) return false;
    return true;
  };
  let pos = null;
  for (let r = 0; r < 24 && !pos; r += 1.5) for (const dx of [0, 4, -4, 8, -8, 12, -12, 16, -16]) { const x = v.x + 8 + dx, z = v.z + 34 + r; if (libre(x, z)) { pos = { x, z }; break; } }
  if (!pos) pos = { x: v.x + 8, z: v.z + 34 };
  const g = new THREE.Group(), y = mo.hauteurSol(pos.x, pos.z);
  g.position.set(pos.x, y, pos.z); g.rotation.y = PI;   // lisible depuis le nord (le port)
  for (const sx of [-0.9, 0.9]) g.add(m_boite(0.16, 2.3, 0.16, 0x6b4a2c, sx, 1.15, 0));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.05), new THREE.MeshBasicMaterial({ map: m_etiquette("MARÉES", "Mer haute, mer basse") })); pl.position.set(0, 1.65, 0.1); g.add(pl);
  g.add(m_boite(2.3, 1.2, 0.08, 0x8a5a2b, 0, 1.65, 0.0));
  const pl2 = pl.clone(); pl2.rotation.y = PI; pl2.position.z = -0.1; g.add(pl2);
  M.groupe.add(g); M.panneauPos = pos; M.port = g;
  // collision : on ne traverse pas le panneau (deux poteaux et le milieu) ; la grille de jeu.js est refaite
  try { mo.ajouterObstacles([{ x: pos.x - 0.9, z: pos.z, r: 0.3 }, { x: pos.x, z: pos.z, r: 0.45 }, { x: pos.x + 0.9, z: pos.z, r: 0.3 }]); if (typeof reconstruireGrille === "function") reconstruireGrille(); } catch (e) { /* rien */ }
}

// ---------- construire ----------
function construireMaree(scene, monde) {
  if (M.pret) return;
  M.scene = scene; M.monde = monde;
  if (typeof monde.reglerMaree !== "function" || typeof monde.rivageZ !== "function") return;   // vieux monde : rien à faire
  M.groupe = new THREE.Group(); scene.add(M.groupe);
  try { m_construireFlaques(); m_construireLaisse(); m_construirePanneau(); } catch (e) { console.error(e); }
  M.pret = true;
  m_appliquer(true);
}

// ---------- chaque image ----------
function m_appliquer(force) {
  const m = m_niveau(m_heure());
  if (force || Math.abs(m - M.m) > 0.003) { M.m = m; M.monde.reglerMaree(m); }
}
function m_sol(x, z) { try { return M.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function m_niveauMer() { return M.monde.niveauMerActuel(); }

function majMaree(dt, t, p) {
  if (!M.pret) return;
  m_appliquer(false);
  if (!p) return;
  const niv = m_niveauMer();
  const loin = p.z < 300 || Math.abs(p.x - CENTRE_X) > 140;
  if (!loin) {
    // flaques : visibles quand le sol sous elles est découvert
    for (const f of M.flaques) {
      const decouvert = niv < f.y - 0.1, proche = Math.hypot(p.x - f.x, p.z - f.z) < 110;
      const vis = decouvert && proche;
      if (f.g.visible !== vis) f.g.visible = vis;
      if (vis && !m_reduit() && f.an.userData.balance) { const k = 1 + Math.sin(t * 1.6 + f.i) * 0.06; f.an.scale.set(1.8 * k, 1.8 / k, 1.8 * k); }
      else if (vis && !m_reduit() && f.id === "crabe" && !f.ouvert) f.an.position.x = f.base.x + Math.sin(t * 0.4 + f.i) * 0.25;
    }
  } else for (const f of M.flaques) if (f.g.visible) f.g.visible = false;
  // en barque : si l'eau baisse sous la coque, elle glisse doucement vers le large (jamais échouée ni bloquée) (Codeur 98)
  if (m_mode() === "barque" && !m_grotte() && m_etat() === "pre" && p.z > 300 && !m_monte(m_heure())) {
    const prof = niv - m_sol(p.x, p.z);
    if (prof < 0.5) {
      let bx = 0, bz = 0, bp = prof;
      for (let k = 0; k < 8; k++) { const a = k * PI / 4, x = p.x + Math.sin(a) * 4, z = p.z + Math.cos(a) * 4, q = niv - m_sol(x, z); if (q > bp) { bp = q; bx = Math.sin(a); bz = Math.cos(a); } }
      if (bp > prof) { const v = (m_reduit() ? 1.2 : 2.2) * dt; p.x += bx * v; p.z += bz * v; if (prof < 0.4) M.glisse = true; }
    }
    if (M.glisse && prof >= 0.5) M.glisse = false;
  }
  // les avertissements et le guidage sont pour le joueur à pied, sur la plage
  if (m_grotte() || m_mode() === "barque" || loin || m_etat() !== "pre") { M.guide = null; return; }
  const h = m_heure(), mont = m_monte(h), marge = m_sol(p.x, p.z) - niv, now = t;
  // à chaque changement de marée, une phrase calme (une seule fois)
  const etatM = m_nom(h);
  if (M.etatMarée !== etatM) {
    const avant = M.etatMarée; M.etatMarée = etatM;
    if (avant && marge < 6 && p.z > 330 && etatM !== "marée haute") {
      if (etatM === "marée basse") m_msg("Marée basse. Avec un adulte, on remet les cailloux en place.", 6000);
      else if (etatM === "la mer monte") m_msg("La mer remonte doucement. Pense à revenir sur le sable sec.", 6000);
    }
  }
  if (mont && marge < 0.7 && marge > -0.2 && now - M.derniereAlerte > 40 && !M.guide) {
    M.derniereAlerte = now;
    m_msg("La mer monte. Reviens vers le sable sec, en haut de la plage.", 6000);
  }
  // l'eau arrive aux pieds : on est guidé calmement vers le sable sec (jamais piégé, jamais noyé)
  if (!M.guide && marge < 0.14 && p.z > 340) {
    let cible = null;
    for (let z = p.z; z > p.z - 90; z -= 1.5) if (m_sol(p.x, z) > 0.1 && m_sol(p.x, z) - niv > 1.2) { cible = { x: p.x, z: z - 2 }; break; }
    if (cible) { M.guide = cible; m_msg("La mer arrive : on remonte tranquillement sur le sable sec.", 5000); }
  }
  if (M.guide) {
    const c = M.guide, dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz);
    if (d < 1.2 || marge > 1.4) M.guide = null;
    else { const v = Math.min(d, (m_reduit() ? 6 : 8) * dt); p.x += dx / d * v; p.z += dz / d * v; p.y = m_sol(p.x, p.z); }
  }
}

// ---------- la fenêtre (même forme que les autres panneaux du jeu) ----------
let fond = null, cleTouche = null, etatAvant = "pre", pourRemettre = null;
function m_css() {
  if (document.getElementById("mre_css")) return;
  const s = document.createElement("style"); s.id = "mre_css";
  s.textContent =
    "#mre_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(8,22,34,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#mre_boite{background:#f3f1e2;color:#1f2f3a;border-radius:16px;border:6px solid #3a7ab0;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#mre_boite h2{margin:0 0 8px;text-align:center}#mre_boite h3{margin:14px 0 6px}.mre_p{margin:6px 0;line-height:1.45}.mre_s{font-size:.88em;opacity:.85}" +
    ".mre_ok{color:#1f5a8a;font-weight:700}.mre_l{display:flex;gap:12px;align-items:center}.mre_l>div{flex:1;min-width:0}" +
    ".mre_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".mre_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:46px;cursor:pointer;background:#e2b23a;color:#3a2c00}" +
    ".mre_b.mre_v{background:#3a8a5a;color:#fff}.mre_b.mre_g{background:#5d6f7d;color:#fff}.mre_b:focus{outline:3px solid #1f4a7a}" +
    ".mre_regles{margin:6px 0 0;padding-left:22px}.mre_regles li{margin:5px 0;line-height:1.4}" +
    "@media (max-width:560px){#mre_boite{padding:12px}.mre_l{flex-direction:column;align-items:stretch}}";
  document.head.appendChild(s);
}
function m_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null;
  m_sauf(() => VOIX.arreter());
  if (pourRemettre) { const f = pourRemettre; pourRemettre = null; f.ouvert = false; f.caillou.rotation.set(0, 0, 0); f.caillou.position.y = 0.17; m_msg("Tu as remis le caillou à sa place, la même face vers le haut.", 3500); }
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function m_fenetre(titre, html, boutons, texteVoix, apres) {
  m_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  m_sauf(() => { for (const k in touches) touches[k] = false; });
  fond = document.createElement("div"); fond.id = "mre_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "mre_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + m_esc(titre) + "</h2>" + html;
  const nav = document.createElement("div"); nav.className = "mre_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "mre_b " + (x.cl || ""); bt.textContent = x.t; bt.addEventListener("click", x.f); nav.appendChild(bt); });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "mre_b mre_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "maree" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "mre_b mre_g"; fer.id = "mre_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", m_fermer); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); m_fermer(); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  if (apres) apres(b);
  const prem = b.querySelector("button") || fer; prem.focus();
  b.scrollTop = 0;
}

// ---------- les dessins ----------
function m_svg(c, w) { return "<svg viewBox='0 0 80 80' width='" + (w || 84) + "' height='" + (w || 84) + "' role='img' aria-hidden='true' style='flex:none'>" + c + "</svg>"; }
function m_dessin(id, w) {
  let c = "<rect x='2' y='2' width='76' height='76' rx='12' fill='#cfe6ea'/><ellipse cx='40' cy='58' rx='34' ry='12' fill='#e6d49a'/>";
  if (id === "crabe") c += "<ellipse cx='40' cy='46' rx='20' ry='12' fill='#46663a'/><circle cx='17' cy='36' r='7' fill='#58804a'/><circle cx='63' cy='36' r='7' fill='#58804a'/><circle cx='34' cy='36' r='2.5' fill='#111'/><circle cx='46' cy='36' r='2.5' fill='#111'/><path d='M22 52 L10 62 M26 56 L16 68 M58 52 L70 62 M54 56 L64 68' stroke='#3a5430' stroke-width='3' stroke-linecap='round'/>";
  else if (id === "etoile") { let pts = ""; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 9 : 26; pts += (40 + Math.cos(a) * r).toFixed(1) + "," + (42 + Math.sin(a) * r).toFixed(1) + " "; } c += "<polygon points='" + pts + "' fill='#e0782e' stroke='#b85a1a' stroke-width='2'/><circle cx='40' cy='42' r='3' fill='#f2a860'/>"; }
  else if (id === "bigorneau") c += "<ellipse cx='36' cy='52' rx='20' ry='15' fill='#3a302c'/><ellipse cx='40' cy='40' rx='13' ry='10' fill='#544640'/><ellipse cx='42' cy='31' rx='7' ry='6' fill='#6a5a52'/><path d='M22 52 Q36 60 50 52' stroke='#8a7a70' stroke-width='2' fill='none'/>";
  else if (id === "anemone") { c += "<rect x='30' y='46' width='20' height='16' rx='5' fill='#b8433c'/>"; for (let i = 0; i < 9; i++) { const x = 28 + i * 3; c += "<path d='M" + x + " 48 Q" + (x + (i - 4) * 2) + " 32 " + (x + (i - 4) * 3) + " 22' stroke='" + (i % 2 ? "#f0a0a0" : "#e88888") + "' stroke-width='3' fill='none' stroke-linecap='round'/>"; } }
  else if (id === "crevette") c += "<path d='M16 46 Q24 28 46 32 Q62 34 62 48 Q58 40 44 42 Q30 44 24 54 Z' fill='#b9b09a' stroke='#8a8270' stroke-width='1.5'/><circle cx='20' cy='42' r='2' fill='#111'/><path d='M16 44 L4 36 M16 46 L5 44' stroke='#8a8270' stroke-width='1.5'/><path d='M62 48 L72 54 L66 58 Z' fill='#b0a890'/>";
  else if (id === "algue") c += "<path d='M14 66 Q20 36 28 22 M28 66 Q34 40 42 18 M42 66 Q50 38 56 24 M56 66 Q60 44 68 30' stroke='#4a5a2a' stroke-width='6' fill='none' stroke-linecap='round'/><circle cx='26' cy='36' r='3.5' fill='#7a8a4a'/><circle cx='40' cy='34' r='3.5' fill='#7a8a4a'/><circle cx='55' cy='38' r='3.5' fill='#7a8a4a'/>";
  else if (id === "coquille") { c += "<path d='M16 60 Q16 24 40 22 Q64 24 64 60 Z' fill='#f1e4d2' stroke='#c8a88a' stroke-width='2'/>"; for (let i = -3; i <= 3; i++) c += "<path d='M40 58 L" + (40 + i * 7) + " 28' stroke='#d8bca4' stroke-width='2'/>"; }
  else c += "<ellipse cx='40' cy='46' rx='26' ry='13' fill='#f3efe2' stroke='#cfc8b0' stroke-width='2'/><path d='M22 46 L58 46 M26 40 L54 40 M26 52 L54 52' stroke='#dcd5bc' stroke-width='2'/>";
  return m_svg(c, w);
}
// la courbe du jour : niveau de la mer sur 24 h, avec un repère « maintenant »
function m_courbe(h) {
  let d = "";
  for (let i = 0; i <= 48; i++) { const x = 10 + i * 5, y = 40 - m_niveau(i / 2) / AMP * 26; d += (i ? "L" : "M") + x + " " + y.toFixed(1) + " "; }
  let tx = "", rep = "";
  for (const hh of T_HAUTES) tx += "<text x='" + (10 + hh * 10) + "' y='9' text-anchor='middle' font-size='9' fill='#1f4a7a'>haute " + hh + " h</text>";
  for (const hh of T_BASSES) tx += "<text x='" + (10 + hh * 10) + "' y='78' text-anchor='middle' font-size='9' fill='#7a5a1a'>basse " + hh + " h</text>";
  const xn = 10 + (((h % 24) + 24) % 24) * 10, yn = 40 - m_niveau(h) / AMP * 26;
  rep = "<line x1='" + xn + "' y1='12' x2='" + xn + "' y2='68' stroke='#d04a2a' stroke-width='1.5' stroke-dasharray='3 2'/><circle cx='" + xn + "' cy='" + yn.toFixed(1) + "' r='4' fill='#d04a2a'/>";
  return "<svg viewBox='0 0 260 84' width='100%' role='img' aria-label='Courbe de la mer pendant une journée du jeu' style='max-width:520px;display:block;margin:6px auto;background:#e4eef0;border-radius:10px'>" +
    "<line x1='10' y1='40' x2='250' y2='40' stroke='#9ab' stroke-width='1' stroke-dasharray='2 3'/><path d='" + d + "' fill='none' stroke='#2a6ab0' stroke-width='3'/>" + tx + rep + "</svg>";
}

// ---------- le panneau des marées ----------
function ouvrirMaree() {
  if (!m_partie()) return;
  const o = m_init(), h = m_heure();
  const nouveau = !o.regles; o.regles = 1;
  let html = "<p class='mre_p mre_ok' role='status'>" + m_esc(m_resume(h)) + "</p>" + m_courbe(h);
  html += "<p class='mre_p'><b>Marée haute :</b> 4 h et 16 h. <b>Marée basse :</b> 10 h et 22 h (heures du jeu).</p>";
  html += "<p class='mre_p mre_s'>" + m_esc(TEXTE_RYTHME) + "</p>";
  html += "<h3>Sur l'estran, en sécurité</h3><ol class='mre_regles'>" + REGLES.map(r => "<li>" + m_esc(r) + "</li>").join("") + "</ol>";
  html += "<p class='mre_p mre_s'>" + m_esc(RAPPEL) + "</p>";
  html += "<p class='mre_p'>Trouvailles notées : <b>" + mareeNb(m_partie()) + " sur " + NB_MAREE + "</b>" + (mareeComplete(m_partie()) ? " · Trophée « Trésors de la plage »" : "") + "</p>";
  const voix = "Le panneau des marées. " + m_resume(h) + " Marée haute à 4 heures et à 16 heures. Marée basse à 10 heures et à 22 heures, en heures du jeu. " + TEXTE_RYTHME + " Sur l'estran, en sécurité. " + REGLES.map((r, i) => (i + 1) + ". " + r).join(" ") + " " + RAPPEL;
  m_fenetre("Les marées", html, [{ t: "Voir mes trouvailles", cl: "mre_v", f: () => { m_fermer(); m_sauf(() => ouvrirCarnet()); setTimeout(() => { try { k_onglet = "maree"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60); } }], voix);
  if (nouveau) m_sauf(() => sauver());
}

// ---------- examiner une flaque ou la laisse de mer ----------
function m_gagner(id) {
  const o = m_init(), nouveau = !o.vues[id]; o.vues[id] = 1;
  if (nouveau) {
    m_sauf(() => ajouterAuJournal("Tu as observé " + PAR_ID[id].art + " au bord de la mer : fiche dans le carnet (Bord de mer)."));
    m_sauf(() => sonEffet("soin"));
    if (mareeComplete(m_partie())) m_sauf(() => ajouterAuJournal("Tu as tout trouvé au bord de la mer : trophée « Trésors de la plage » !"));
    m_sauf(() => sauver());
  }
  return nouveau;
}
function m_examiner(id, flaque) {
  const T = PAR_ID[id]; if (!T || !m_partie()) return;
  const nouveau = m_gagner(id);
  if (flaque) { flaque.ouvert = true; flaque.caillou.rotation.z = 0.5; flaque.caillou.position.y = 0.27; pourRemettre = flaque; }
  const intro = flaque ? "Tu soulèves doucement un caillou et tu regardes dans la flaque. " : "Tu t'accroupis pour regarder de près, sans rien déranger. ";
  const h = "<div class='mre_l'>" + m_dessin(id) + "<div><p class='mre_p'><b>" + m_esc(T.nom) + "</b>" + (nouveau ? " <span class='mre_ok'>· nouvelle fiche dans le carnet !</span>" : "") + "</p><p class='mre_p mre_s'>" + m_esc(intro) + "</p></div></div>" +
    "<p class='mre_p'>" + m_esc(T.fiche) + "</p><p class='mre_p'><b>Le savais-tu ?</b> " + m_esc(T.fait) + "</p>" +
    "<p class='mre_p mre_s'>" + m_esc(flaque ? "On remet le caillou à sa place avant de partir : des animaux vivent dessous. On ne prend aucun animal vivant." : "On laisse la laisse de mer à sa place : elle nourrit les oiseaux et les petits animaux.") + "</p>";
  m_fenetre(T.nom, h, [{ t: flaque ? "Remettre le caillou en place" : "J'ai bien regardé", cl: "mre_v", f: m_fermer }], T.nom + ". " + intro + T.fiche + " Le savais-tu ? " + T.fait);
}

// ---------- l'invite « Appuie sur E » ----------
function mareeProche(p) {
  if (!M.pret || !p || !m_partie()) return null;
  if (M.panneauPos && Math.hypot(p.x - M.panneauPos.x, p.z - M.panneauPos.z) < 3.4) return { texte: "Appuie sur E pour lire le panneau des marées", faire: () => ouvrirMaree() };
  if (p.z < 300) return null;
  for (const f of M.flaques) if (f.g.visible && Math.hypot(p.x - f.x, p.z - f.z) < 2.6) return { texte: "Appuie sur E pour regarder dans la flaque (et remettre le caillou)", faire: () => m_examiner(f.id, f) };
  for (const l of M.laisse) if (Math.hypot(p.x - l.x, p.z - l.z) < 1.9) return { texte: "Appuie sur E pour regarder la laisse de mer : " + PAR_ID[l.id].art, faire: () => m_examiner(l.id, null) };
  return null;
}

// ---------- l'onglet « Bord de mer » du carnet ----------
function mareeHtml() {
  const p = m_partie(), o = m_init();
  let h = "<div id='mre_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>🌊 Les marées et le bord de mer</h3><button type='button' class='k_btn' onclick='mareeEcouter()'>🔊 Écouter</button></div>";
  if (!p || !o) return h + "<p>Cette page apparaît quand une partie est lancée.</p></div>";
  h += "<p>" + m_esc(m_resume(m_heure())) + "</p>";
  h += "<p>Marée haute : 4 h et 16 h. Marée basse : 10 h et 22 h (heures du jeu). " + m_esc(TEXTE_RYTHME.split(" Dans le jeu")[0]) + " Dans le jeu, on a simplifié : les heures ne changent pas.</p>";
  h += "<p><b>" + m_pl(mareeNb(p), "trouvaille notée", "trouvailles notées") + " sur " + NB_MAREE + "</b>" + (mareeComplete(p) ? " · 🏆 Trophée « Trésors de la plage »" : "") + "</p>";
  h += "<p><b>Sur l'estran, en sécurité :</b></p><ol>" + REGLES.map(r => "<li>" + m_esc(r) + "</li>").join("") + "</ol>";
  TROUVAILLES.forEach(t => {
    if (!o.vues[t.id]) { h += "<div style='display:flex;gap:10px;margin:10px 0;opacity:.7;align-items:center'><span aria-hidden='true' style='font-size:34px;flex:none;width:84px;text-align:center'>❔</span><span><b>À découvrir</b><br>Indice : " + m_esc(t.indice) + ". " + (t.lieu === "flaque" ? "À chercher dans les flaques, à marée basse." : "À chercher dans la laisse de mer, le long de la plus haute ligne de la mer.") + "</span></div>"; return; }
    h += "<div style='display:flex;gap:10px;margin:12px 0;padding:8px 0;border-top:1px dashed #9ab;align-items:flex-start'>" + m_dessin(t.id) + "<div><b style='font-size:1.1em'>" + m_esc(t.nom) + "</b><br>" + m_esc(t.fiche) + "<br><b>Le savais-tu ?</b> " + m_esc(t.fait) + "</div></div>";
  });
  h += "<p>" + m_esc(RAPPEL) + "</p><p><button type='button' class='k_btn' onclick='mareeOuvrirDepuisCarnet()'>Lire le panneau des marées</button></p></div>";
  return h;
}
function mareeEcouter() { m_sauf(() => { const el = document.getElementById("mre_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "maree" }); }); }
function mareeOuvrirDepuisCarnet() {
  m_sauf(() => fermerCarnet());
  setTimeout(() => { if (m_etat() === "pre") ouvrirMaree(); }, 0);
}

function mareeEssais() {
  const o = m_partie() ? m_init() : { vues: {}, regles: 0 };
  return { pret: M.pret, niveau: M.m, niveauMer: M.pret ? m_niveauMer() : null, ligneEau: M.pret ? M.monde.decalLigneEau() : null, etatMarée: M.etatMarée, guide: !!M.guide, vues: o.vues, regles: o.regles,
    flaques: M.flaques.map(f => ({ id: f.id, x: f.x, z: f.z, y: f.y, visible: f.g.visible, ouvert: f.ouvert })), laisse: M.laisse.length, panneau: M.panneauPos, fenetre: !!fond,
    niveauA: h => m_niveau(h), resume: h => m_resume(h) };
}

window.construireMaree = construireMaree; window.majMaree = majMaree; window.mareeProche = mareeProche; window.ouvrirMaree = ouvrirMaree;
window.mareeHtml = mareeHtml; window.mareeEcouter = mareeEcouter; window.mareeOuvrirDepuisCarnet = mareeOuvrirDepuisCarnet;
window.mareeNb = mareeNb; window.mareeComplete = mareeComplete; window.NB_MAREE = NB_MAREE; window.mareeEssais = mareeEssais;
})();
