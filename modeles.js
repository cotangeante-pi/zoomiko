// Les modèles 3D des créatures : chaque animal a sa forme (pattes, cou, oreilles, queue, cornes, ailes, carapace…)
// et ses vraies couleurs. La grande forme (après l'évolution) est plus grande, plus fière et gagne des détails.
// Tout est fait de formes simples (boules, cônes, cylindres) : léger pour le navigateur.
// modele(nom) donne la créature ; modele(nom, { couleurRare: true, accessoire: "noeud" }) ajoute les options.
//
// ANIMATION (à appeler depuis jeu.js : compagnon, combat ; et sauvages.js : créatures sauvages)
//   animerModele(objet, t, action, vitesse)
//     objet   : ce que renvoie modele(nom) (le groupe racine, ne pas le remplacer)
//     t       : temps en secondes, sur n'importe quelle horloge qui avance (performance.now() / 1000 par exemple)
//     action  : "repos"   respiration, petits mouvements de tête, queue qui remue doucement (c'est aussi l'action par défaut)
//               "marche"  pattes qui alternent, tête qui balance ; les animaux d'eau nagent, la grenouille saute, l'escargot glisse
//               "vol"     ailes qui battent (oiseaux, insectes, poisson volant, écureuil volant) ; sans ailes : marche ou nage
//               "nage"    ondulation, nageoires, pulsation (méduse) ; un animal à pattes pagaie
//               "joie"    petits sauts, queue qui remue vite
//               "attaque" élan vers l'avant (≈ 0,7 s / vitesse, puis ça recommence : repartir de t = 0 au début du coup)
//               "dort"    respiration lente, tête baissée
//               "fier"    (Codeur 283) pose fière : tête haute, buste relevé, ailes et pinces un peu ouvertes, respiration lente (galerie, carnet ; elle s'installe en 0,35 s)
//     vitesse : cadence (1 = normale, 2 = deux fois plus vite ; facultatif)
//   Appelée à chaque image : l'état est recalculé en entier à chaque appel (pas de cumul) et rien n'est alloué.
//   Si on ne l'appelle jamais, le modèle reste exactement la pose de repos (pieds à y = 0, regard vers +z).
//   animerModele ne touche qu'au groupe interne (racine.children[0]) : sauts et élans s'y font en y et z, le reste
//   (position, orientation, échelle de la racine) appartient à l'appelant. Elle ne plante pas si une pièce manque.
//   Les pièces nommées (racine.userData.anim.idx["tete"].g, etc.), selon la forme ; G = côté gauche de l'animal (+x) :
//     corps, tete, queue, patteAvG/patteAvD/patteArG/patteArD (quadrupèdes, reptiles, singes… ; « Av » = avant, « Ar » = arrière),
//     patteG/patteD (oiseaux, manchots), patteAv/Mi/Ar + G/D (les six pattes des insectes), brasG/brasD (mante),
//     aileG/aileD (oiseaux, insectes, manchot, raie, poisson volant, écureuil volant), nageoireG/nageoireD, nageoires,
//     pinceG/pinceD (crabes), tentacules (méduse, nautile, escargot), segN (anguille, chenille), lampe (luciole), sol (nénuphar).
// =====================================================================================================
// MARCHE À SUIVRE (Codeur 248) : AJOUTER UNE FAMILLE, SES STADES, UNE FORME
// Les 200 familles sont réparties par élément dans modeles-feu.js, modeles-eau.js, modeles-plante.js, modeles-pierre.js,
// modeles-terre.js, modeles-air.js, modeles-electrique.js, modeles-metal.js, modeles-glace.js (chargés APRÈS modeles.js).
// 1. Une famille = un nom de PREMIER stade (« NomPetite »). Dans le fichier de ton élément, appelle :
//      ajouterEspeces(
//        { Rayonnet: ["quadrupede", { c: C.orange, ... }] },                 // stade 1 : ["forme", options] (comme ESPECES plus bas)
//        { Rayonnet: [ { details: [...] }, { c: ..., echelle: 1.1 } ] }      // stades 2, 3, 4 : ce qui CHANGE (voir 2)
//      );
//    (une seule fois par famille ; un 3e argument facultatif, GRAND_PLUS, existe pour les 90 anciennes familles.)
// 2. Les stades : le stade 2 part de la « grande forme » (3e élément de ESPECES s'il existe, sinon les options du stade 1) ;
//    chaque stade suivant part du précédent. Chaque entrée de STADES_PLUS[NomPetite] = [stade 2, stade 3, stade 4] est :
//      null (rien ne change), un objet (options ajoutées / remplacées), ou ["autreForme", options] (change aussi de forme).
//    Taille : stade 1 = 1 ; famille à 2 ou 3 stades : 1,5 puis 1,95 ; famille à 4 stades : 1,35, 1,7, 2,05. Pour une créature
//    encore plus grande ou plus petite, mets { echelle: 1.2 } (multiplie). Chaque stade doit gagner des détails VISIBLES
//    (crinière, cornes, taches, couleur plus riche…) et se tenir plus fier (le quadrupède lève la tête dès le 3e stade).
//    Les 90 anciennes familles : leur stade 2 ne change JAMAIS ; leur 3e stade (CREATURES-200.md) s'écrit dans STADES_PLUS[nom][1].
// 3. Les noms de chaque famille dans l'ordre des stades sont dans FAMILLES_200 (plus bas) : modele("Tigrarque") trouve donc
//    tout seul sa famille (Rayonnet) et son stade (3), même si creatures.js ne la connaît pas encore (FICHE / evolue_de passe en premier).
//    familleDe(nom) -> { petite, stade, nb } ; formeDe(nom) -> { forme, opts, petite, stade, nb } (pour savoir si c'est un animal d'eau, etc.).
//    Une famille pas encore modélisée reçoit un modèle de secours (quadrupède de la couleur de l'élément) : le jeu ne plante pas.
// 4. Une NOUVELLE FORME (girafe, kangourou…) : écris function maForme(o, grand, stade) { const g = new THREE.Group(); ...; return g; }
//    avec les aides boule / tube / pointe / lien / courbe / pic / yeux, appelle marquerTete(g, ...) pour les accessoires,
//    puis enregistre-la : FORMES.maForme = maForme; et son animation : ANIM.maForme = (o, grand, g) => ({ mode: "quad", p: {pivots}, c(m, x, y, z, e) { return "nomDePiece" ou null; } })
//    (copie celle d'une forme proche : ANIM.quadrupede, ANIM.oiseau, ANIM.tatou…). Pièces à nommer : voir la liste ANIMATION plus haut ;
//    au minimum tete, queue, patteAvG/AvD/ArG/ArD (ou patteG/patteD). Matériaux et géométries se partagent tout seuls (_mat, _geo : ne crée
//    jamais new THREE.Mesh à la main sans passer par _m). Vérifie repos, marche, joie, attaque, dort : rien ne doit planter.
// 5. RÈGLE DU PROPRIÉTAIRE : chaque créature doit être TRÈS différente de toutes les autres du jeu (galerie.html pour comparer, y compris
//    les autres éléments) : silhouette, proportions, couleurs, motifs, accessoires (crête, cornes, collerette, taches, rayures, queue
//    particulière…). Deux familles ne se ressemblent jamais (même forme ET mêmes couleurs = interdit) et chaque stade est clairement
//    différent du précédent. On peut inventer un peu (un vrai animal avec des traits stylisés en plus, couleurs de l'élément), mais RIEN
//    de bizarre spirituellement : aucun démon, esprit, fantôme, symbole occulte, corne « diabolique », yeux rouges menaçants.
// 6. Test : galerie.html (toutes les créatures) ou un script Playwright avec le verrou un-test-a-la-fois.sh (voir BUGS.md, Codeur 248).
// =====================================================================================================
"use strict";

const PALETTE = {
  roux: 0xc8642a, rouge: 0xc9452f, orange: 0xe8873a, jaune: 0xf0c93a, or: 0xd9a92a, creme: 0xf3e6c8, blanc: 0xf4f6f8,
  gris: 0x8d9096, grisClair: 0xc4c8cc, grisFonce: 0x55585e, acier: 0x9aa7b3, noir: 0x2a2a2e, brun: 0x7a5232,
  brunClair: 0xb08654, terre: 0xa0703f, sable: 0xd8bd84, vert: 0x4fae46, vertFonce: 0x2f7d2c, vertClair: 0x9ad46a,
  bleu: 0x3a86d8, bleuClair: 0x8cc6f0, bleuFonce: 0x245a9e, rose: 0xf0a0b8, violet: 0x8a5ac8, cuivre: 0xb8733a,
  glace: 0xd8f1fb, turquoise: 0x3ab8b0, beige: 0xe0cfa8,
};
const C = PALETTE;
const BRUN_SOMBRE = 0x4a3020;

// Perf : matériaux et géométries PARTAGÉS (une même couleur = un seul matériau, une même forme = une seule géométrie).
// MODELE_DETAIL (1 = complet) réduit le nombre de facettes des créatures sauvages en qualité moyenne/basse ; recolorer() copie le matériau avant de le changer.
let MODELE_DETAIL = 1;
const _MATS_M = new Map(), _GEOS_M = new Map();
function _mat(couleur, brillant) {
  const k = (brillant ? "p" : "l") + couleur;
  let m = _MATS_M.get(k);
  if (!m) { m = brillant ? new THREE.MeshPhongMaterial({ color: couleur, shininess: 80 }) : new THREE.MeshLambertMaterial({ color: couleur }); _MATS_M.set(k, m); }
  return m;
}
function _geo(type, a, b, c, d) {
  const k = type + "|" + a + "|" + b + "|" + c + "|" + d + "|" + MODELE_DETAIL;
  let g = _GEOS_M.get(k);
  if (!g) {
    const f = n => Math.max(5, Math.round(n * MODELE_DETAIL));
    if (type === "S") g = new THREE.SphereGeometry(a, f(14), Math.max(4, Math.round(10 * MODELE_DETAIL)));
    else if (type === "T") g = new THREE.CylinderGeometry(a, b, c, f(8));
    else if (type === "L") g = new THREE.CylinderGeometry(a, b, c, Math.min(d, f(d)));
    else g = new THREE.ConeGeometry(a, b, Math.min(c, f(c)));
    g.userData.partage = true;
    _GEOS_M.set(k, g);
  }
  return g;
}
function _m(geo, couleur, brillant) {
  const m = new THREE.Mesh(geo, _mat(couleur, brillant));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
// petites aides : chaque pièce est ajoutée au groupe g, à la position (x, y, z)
function boule(g, r, coul, x, y, z, sx = 1, sy = 1, sz = 1, brillant) {
  const m = _m(_geo("S", r), coul, brillant);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m;
}
function tube(g, r1, r2, h, coul, x, y, z, rx = 0, rz = 0, ry = 0) {
  const m = _m(_geo("T", r1, r2, h), coul);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
}
function pointe(g, r, h, coul, x, y, z, rx = 0, rz = 0, ry = 0, faces = 7) {
  const m = _m(_geo("C", r, h, faces), coul);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
}
const _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1), _V = new THREE.Vector3();
// cylindre qui relie le point p (rayon r1) au point q (rayon r2) : pattes, cornes, tentacules, queues…
function lien(g, p, q, r1, r2, coul, faces = 7) {
  _V.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  const len = _V.length() || 0.001;
  const m = _m(_geo("L", r2, r1, len, faces), coul);
  m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
  m.quaternion.setFromUnitVectors(_Y, _V.normalize());
  g.add(m); return m;
}
// suite de cylindres le long d'une courbe (liste de points) : le rayon passe de r1 à r2
function courbe(g, pts, r1, r2, coul, faces = 6) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) lien(g, pts[i], pts[i + 1], r1 + (r2 - r1) * i / n, r1 + (r2 - r1) * (i + 1) / n, coul, faces);
}
// cône dont la BASE est en (bx, by, bz) et qui pointe dans la direction (dx, dy, dz) : piquants, cornes, épines
function pic(g, r, h, coul, bx, by, bz, dx, dy, dz, faces = 5) {
  _V.set(dx, dy, dz).normalize();
  const m = _m(_geo("C", r, h, faces), coul);
  m.position.set(bx + _V.x * h / 2, by + _V.y * h / 2, bz + _V.z * h / 2);
  m.quaternion.setFromUnitVectors(_Y, _V);
  g.add(m); return m;
}
function yeux(g, x, y, z, r = 0.08, gros) {
  for (const s of [-1, 1]) {
    if (gros) boule(g, r * 1.5, 0xffffff, s * x, y, z - r * 0.9);
    boule(g, r, 0x18181c, s * x, y, z, 1, 1, 1, true);
    boule(g, r * 0.32, 0xffffff, s * x + r * 0.3, y + r * 0.35, z + r * 0.75);
  }
}
function patte(g, r, h, coul, x, z, bas = 0) { return tube(g, r, r * 0.85, h, coul, x, bas + h / 2, z); }
// la tête de la créature, pour poser les accessoires : y, z (centre), r (rayon), cou = [y, z] du cou, axe = inclinaison du cou
function marquerTete(g, y, z, r, cy, cz, axe) { g.userData.tete = { y, z, r, cy: cy ?? y - r * 0.75, cz: cz ?? z - r * 0.55, axe: axe ?? -0.6 }; }


// ---------- les mammifères à quatre pattes ----------
function quadrupede(o, grand, stade) {
  const g = new THREE.Group();
  const L = o.L || 1, H = o.H || 0.8, W = o.W || 0.8, jambe = o.jambe ?? 0.5, jl = o.jl || 0.13;
  const c = o.c, c2 = o.c2 ?? c, c3 = o.c3 ?? c;
  const yCorps = jambe + H * 0.42;
  const fier = grand ? (stade >= 3 ? 1.8 : 1) : 0;    // la grande forme porte la tête haute et bombe le torse ; le 3e stade encore plus
  const d = o.details || [];
  const a = 0.5 * W, b = 0.5 * H, cc = 0.65 * L;     // demi-axes du corps
  // un point sur la peau : t = avant/arrière (-1..1), phi = angle autour du corps (0 = flanc, π/2 = dos)
  const peau = (t, phi, k = 1) => { const r = Math.sqrt(Math.max(0, 1 - t * t)) * k; return [Math.cos(phi) * a * r, yCorps + Math.sin(phi) * b * r, t * cc]; };
  boule(g, 0.5, c, 0, yCorps, 0, W, H, L * 1.3);
  if (o.ventre) boule(g, 0.45, c2, 0, yCorps - H * 0.12, 0.05, W * 0.85, H * 0.8, L * 1.1);
  if (grand && !o.sansPoitrail) boule(g, 0.46, c, 0, yCorps + H * 0.05, L * 0.3, W * (stade >= 3 ? 1.2 : 1.08), H * (stade >= 3 ? 1.16 : 1.06), 1.0);
  const drom = !!o.couS;                              // le dromadaire a sa propre tête, son cou et ses pattes
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    if (drom) {                                        // pattes longues et fines : cuisse, genou, jambe fine, pied large et plat
      const cp = o.cPattes ?? c3, X = px * W * 0.28, Z = pz * L * 0.42, yg = jambe * 0.5;
      tube(g, jl * 0.85, jl * 1.15, jambe * 0.62 + 0.12, cp, X, yg + (jambe * 0.62 + 0.12) / 2 - 0.02, Z);
      boule(g, jl * 0.95, cp, X, yg, Z + (pz > 0 ? 0.03 : -0.03), 1, 1.05, 1.1);
      tube(g, jl * 0.5, jl * 0.68, yg - 0.05, cp, X, 0.05 + (yg - 0.05) / 2, Z);
      boule(g, jl * 1.25, o.cPieds ?? c2, X, 0.07, Z + 0.07, 1.1, 0.55, 1.7);
      continue;
    }
    patte(g, jl, jambe + 0.12, o.cPattes ?? c3, px * W * 0.28, pz * L * 0.42);
    if (o.sabots) boule(g, jl * 1.05, C.noir, px * W * 0.28, 0.05, pz * L * 0.42, 1, 0.5, 1.1);
    if (o.griffes) for (const dd of [-1, 0, 1]) pointe(g, 0.03, 0.12, C.creme, px * W * 0.28 + dd * 0.05, 0.04, pz * L * 0.42 + jl, Math.PI / 2);
    if (o.hippo) for (const dd of [-1, 0, 1]) boule(g, 0.06, c2, px * W * 0.28 + dd * 0.1, 0.05, pz * L * 0.42 + jl * 0.8, 1, 0.8, 1);
  }
  if (d.includes("lapin")) for (const s of [-1, 1]) {      // grosses cuisses de lapin ou de lièvre
    boule(g, 0.3, c, s * W * 0.34, yCorps - H * 0.04, -L * 0.36, 0.75, 1.1, 1.25);
    boule(g, 0.1, o.cPattes ?? c3, s * W * 0.3, 0.07, -L * 0.3, 0.9, 0.6, 2.2);
  }
  const hs = o.tete || 1, cou = o.cou || 0;
  const yTete = yCorps + H * 0.3 + cou * 0.75 + fier * 0.1 * hs, zTete = L * 0.62 + cou * 0.15 + fier * 0.04;
  const yH = yTete, zH = zTete + 0.28;               // dromadaire : le centre de la tête, tenue presque à l'horizontale, bien en avant du cou
  if (cou && drom) {      // cou en S : part du poitrail vers l'avant, se creuse, et s'attache à l'ARRIÈRE et en DESSOUS de la tête
    const y0 = yCorps + H * 0.15, y1 = yH - 0.1, z0 = L * 0.5, z1 = zH - 0.2, pts = [], n = 10;
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([0, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + 0.22 * Math.sin(t * Math.PI * 2) * (1 - t * 0.3)]); }
    courbe(g, pts, 0.2 * W, 0.075, c, 8);
    pts.forEach((p, i) => boule(g, 0.9 * (0.2 * W - (0.2 * W - 0.075) * i / n), c, p[0], p[1], p[2]));
    boule(g, 0.12, c2, 0, y0 + 0.06, z0 + 0.12, 1.2, 1, 1);      // le poitrail
  } else if (cou) tube(g, 0.16 * hs * W * 1.2, 0.22 * W * 1.2, cou * 0.9 + 0.2, c, 0, yCorps + H * 0.15 + cou * 0.35, L * 0.55, 0.35);
  else if (grand) lien(g, [0, yCorps + H * 0.1, L * 0.4], [0, yTete - 0.04, zTete - 0.06], 0.3 * W, 0.2 * hs, c, 8);
  const cTete = o.cTete ?? c;
  if (drom) boule(g, 0.2, cTete, 0, yH, zH, 0.85, 0.8, 1.55);       // le crâne, long et étroit
  else boule(g, 0.32 * hs, cTete, 0, yTete, zTete, o.teteL || 1, o.teteH || 1, o.teteP || 1);
  const museau = o.museau ?? 1;
  const zMus = zTete + 0.26 * hs + museau * 0.08;
  if (o.hippo) {              // grande gueule carrée, narines sur le dessus, yeux sur des bosses
    boule(g, 0.4 * hs, o.cMuseau ?? c2, 0, yTete - 0.1 * hs, zTete + 0.28 * hs, 1.45, 0.85, 1.15);
    for (const s of [-1, 1]) {
      boule(g, 0.05 * hs, C.noir, s * 0.14 * hs, yTete + 0.04 * hs, zTete + 0.66 * hs, 1, 0.7, 1);
      boule(g, 0.12 * hs, cTete, s * 0.25 * hs, yTete + 0.27 * hs, zTete + 0.06 * hs);
      pointe(g, 0.035 * hs, 0.1 * hs, C.creme, s * 0.25 * hs, yTete - 0.2 * hs, zTete + 0.62 * hs, Math.PI, 0, 0, 5);
    }
  } else if (drom) {           // le crâne se prolonge en museau sans cassure : long, étroit, lèvre du bas pendante, narines fendues
    const cm = o.cMuseau ?? c2;
    lien(g, [0, yH - 0.01, zH + 0.1], [0, yH - 0.07, zH + 0.5], 0.15, 0.1, cTete, 9);
    boule(g, 0.09, cm, 0, yH - 0.08, zH + 0.5, 1, 0.9, 1.1);                                                    // le bout du museau, lèvre du haut
    boule(g, 0.07, o.cLevre ?? 0xb9825a, 0, yH - 0.2, zH + 0.44, 1.2, 0.6, 1.9);                                    // la lèvre du bas qui pend
    for (const s of [-1, 1]) boule(g, 0.022, C.noir, s * 0.05, yH - 0.06, zH + 0.575, 0.7, 1.4, 0.8);
    boule(g, 0.07, c2, 0, yH - 0.13, zH + 0.2, 1.4, 0.8, 1.6);                                                     // la gorge sous la mâchoire, pour rejoindre le cou
  } else {
    boule(g, 0.16 * hs, o.cMuseau ?? c2, 0, yTete - 0.08 * hs, zMus, 1, 0.85, 0.8 + museau * 0.6);
    if (o.groin) tube(g, 0.1 * hs, 0.1 * hs, 0.05, C.rose, 0, yTete - 0.08 * hs, zMus + 0.12 * hs * (0.8 + museau * 0.6), Math.PI / 2);
    else boule(g, 0.05 * hs * (o.nez || 1), C.noir, 0, yTete - 0.03 * hs, zMus + 0.13 * hs * (0.8 + museau * 0.6), 1.2 * (o.nez ? 1.3 : 1), 0.9, 1);
  }
  if (drom) for (const s of [-1, 1]) {     // yeux sur les côtés, paupières lourdes, longs cils
    boule(g, 0.04, 0x18181c, s * 0.15, yH + 0.05, zH + 0.1, 1, 1, 1, true);
    boule(g, 0.014, 0xffffff, s * 0.17, yH + 0.07, zH + 0.12);
    boule(g, 0.065, cTete, s * 0.14, yH + 0.085, zH + 0.095, 1, 0.55, 1.15);
    for (let k = 0; k < 3; k++) pointe(g, 0.007, 0.05, C.noir, s * 0.16, yH + 0.115, zH + 0.06 + k * 0.045, 1.3, -s * 0.7, 0, 4);
    pointe(g, 0.045, 0.16, cTete, s * 0.09, yH + 0.15, zH - 0.14, -1.25, -s * 0.2, 0, 6);          // petite oreille pointue vers l'arrière
  }
  else if (o.hippo) yeux(g, 0.25 * hs, yTete + 0.32 * hs, zTete + 0.14 * hs, 0.06 * hs);
  else yeux(g, 0.13 * hs, yTete + 0.08 * hs, zTete + 0.24 * hs, 0.065 * hs, o.grosYeux);
  // oreilles
  const or = o.oreilles || "pointues", cOr = o.cOreilles ?? c;
  const loup = grand && o.queue === "touffue" && d.includes("criniereGrand");      // grand renard ou loup : oreilles plus grandes, queue fournie, favoris
  const ek = loup ? 1.35 : (grand && or === "tombantes" ? 1.5 : 1);
  for (const s of [-1, 1]) {
    if (or === "pointues") pointe(g, 0.1 * hs * ek, 0.26 * hs * ek, cOr, s * 0.18 * hs, yTete + (0.3 + (ek - 1) * 0.12) * hs, zTete - 0.02, 0, -s * 0.25);
    if (or === "courtes") pointe(g, 0.09 * hs * ek, 0.16 * hs * ek, cOr, s * 0.2 * hs, yTete + 0.27 * hs, zTete - 0.02, 0, -s * 0.3);
    if (or === "rondes") boule(g, 0.11 * hs, cOr, s * 0.24 * hs, yTete + 0.25 * hs, zTete - 0.04, 1, 1, 0.4);
    if (or === "grandesRondes") boule(g, 0.2 * hs, cOr, s * 0.32 * hs, yTete + 0.22 * hs, zTete - 0.04, 1, 1, 0.35);
    if (or === "longues") boule(g, 0.09 * hs, cOr, s * 0.12 * hs, yTete + 0.45 * hs, zTete - 0.08, 0.7, 2.6 * (grand ? 1.2 : 1), 0.4);
    if (or === "immenses") pointe(g, 0.17 * hs, 0.55 * hs, cOr, s * 0.22 * hs, yTete + 0.4 * hs, zTete - 0.05, 0, -s * 0.35);
    if (or === "tombantes") boule(g, 0.1 * hs * ek, cOr, s * 0.3 * hs, yTete - 0.02 - (ek - 1) * 0.08, zTete - 0.02, 0.5, 1.4, 0.8);
    if (or === "elephant") boule(g, 0.32 * hs, cOr, s * 0.38 * hs, yTete + 0.02, zTete - 0.1, 0.25, 1.1, 0.9);
    if (or === "petites") boule(g, 0.07 * hs, cOr, s * 0.22 * hs, yTete + 0.22 * hs, zTete - 0.04, 1, 1, 0.5);
  }
  if (o.pinceaux) for (const s of [-1, 1]) pointe(g, 0.035, (grand ? 0.28 : 0.22) * hs, C.noir, s * 0.21 * hs, yTete + 0.5 * hs, zTete - 0.03, 0, -s * 0.25, 0, 4);
  // queue
  const q = o.queue || "fine", cq = o.cQueue ?? c, zq = -L * 0.65, yq = yCorps + H * 0.1;
  if (q === "fine") tube(g, 0.03, 0.05, 0.6, cq, 0, yq, zq - 0.2, -0.9);
  if (q === "touffue") {
    const kq = (loup ? 1.35 : 1) * (o.queueK || 1);                         // la queue des grands : plus fournie (ou en panache : queueK)
    boule(g, 0.2 * kq, cq, 0, yq + 0.05, zq - 0.25 * kq, 0.9, 0.9, 1.8);
    if (o.boutQueue) boule(g, 0.13 * kq, o.boutQueue, 0, yq + 0.13, zq - 0.62 * kq);
    else if (loup) boule(g, 0.15, o.cCriniere ?? C.blanc, 0, yq + 0.1, zq - 0.66 * kq, 0.9, 0.9, 1.3);     // le bout de la queue, de la couleur de la crinière
  }
  if (q === "relevee") boule(g, 0.22, cq, 0, yq + 0.45, zq - 0.1, 0.9, 2.2, 0.9);
  if (q === "courte") boule(g, 0.1, cq, 0, yq + 0.05, zq);
  if (q === "pompon") { tube(g, 0.03, 0.04, 0.5, c, 0, yq - 0.1, zq - 0.1, -0.5); boule(g, 0.09, cq, 0, yq - 0.3, zq - 0.25); }
  if (q === "ecureuil") {                                                   // grosse queue en S qui remonte dans le dos (écureuil)
    const k = o.queueK || 1;
    for (let i = 0; i <= 14; i++) { const u = i / 14; boule(g, (0.13 + 0.12 * Math.sin(u * Math.PI * 0.9) + 0.04 * u) * k, i > 11 ? (o.cBoutQueue ?? cq) : cq, 0, yq + 0.1 + 0.95 * k * u, zq - 0.1 - 0.32 * k * Math.sin(u * Math.PI), 0.9, 1.05, 1.0); }
  }
  if (q === "anneauxTouffus") {                                              // queue épaisse annelée (panda roux)
    const k = o.queueK || 1;
    for (let i = 0; i < 7; i++) boule(g, (0.2 - i * 0.012) * k, i % 2 ? (o.cAnneau ?? C.brun) : cq, 0, yq - 0.02 - i * 0.015, zq - 0.1 - i * 0.2 * k, 1, 1, 1.0);
  }
  if (q === "plate") boule(g, 0.3, cq, 0, 0.15, zq - 0.35, grand ? 1.1 : 0.8, 0.15, grand ? 1.7 : 1.3);
  if (q === "longue") tube(g, 0.04, 0.09, 1.0, cq, 0, yq - 0.05, zq - 0.35, -1.15);
  if (q === "courbe") courbe(g, [[0, yq, zq + 0.05], [0, yq + 0.12, zq - 0.18], [0, yq + 0.38, zq - 0.24], [0, yq + 0.62, zq - 0.14]], grand ? 0.11 : 0.08, grand ? 0.06 : 0.04, cq);
  if (q === "anneaux") for (let i = 0; i < 5; i++) boule(g, 0.08 - i * 0.008, i % 2 ? C.noir : cq, 0, yq - i * 0.05, zq - 0.1 - i * 0.16);
  // détails
  if (d.includes("criniere") || (grand && d.includes("criniereGrand"))) {
    const km = (o.criniereK ?? 1.15) * (grand ? 1.1 : 1);
    boule(g, 0.42 * hs, o.cCriniere ?? c2, 0, yTete + 0.02, zTete - 0.12, km, km, 0.7);
    if (grand) boule(g, 0.3 * hs, o.cCriniere ?? c2, 0, yTete - 0.2 * hs, zTete - 0.18, 1.3, 1, 0.8);   // le jabot
  }
  if (loup) for (const s of [-1, 1]) pic(g, 0.07 * hs, 0.26 * hs, o.cCriniere ?? c2, s * 0.24 * hs, yTete - 0.1 * hs, zTete + 0.02, s * 1, -0.35, -0.25, 5);   // les favoris : poils des joues
  if (d.includes("taches")) {
    const n = o.nTaches || (grand ? 18 : 12);
    for (let i = 0; i < n; i++) {                                  // des taches plates, couchées sur la peau
      const t = ((i * 0.381966) % 1) * 1.7 - 0.85, phi = 0.12 + ((i * 0.618034) % 1) * 1.15;
      const ph = i % 2 ? phi : Math.PI - phi, p = peau(t, ph);
      const m = boule(g, (o.rTaches ?? 0.055) * (grand ? 1.1 : 1) * 1.25, o.cTaches ?? C.noir, p[0], p[1], p[2], 1, 1, 0.3, !!o.tachesBrillantes);
      _V.set(p[0] / (a * a), (p[1] - yCorps) / (b * b), p[2] / (cc * cc)).normalize();
      m.quaternion.setFromUnitVectors(_Z, _V);
    }
  }
  if (d.includes("rayuresBebe")) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const p = peau(-0.55 + i * 0.4, s > 0 ? 0.5 : Math.PI - 0.5);
    boule(g, 0.05, C.creme, p[0], p[1], p[2], 0.6, 2.6, 1.1);
  }
  if (d.includes("rayuresTigre")) {                      // bandes sombres qui montent du ventre vers le dos
    const n = o.nRayures || (grand ? 9 : 7);
    for (let i = 0; i < n; i++) {
      const t = -0.66 + i * (1.28 / (n - 1)), k = Math.sqrt(1 - t * t);
      boule(g, 0.5, o.cRayures ?? C.noir, 0, yCorps + H * 0.1, t * cc, W * k * 1.05, H * k * 0.9, 0.12 + (i % 2) * 0.05);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) boule(g, 0.03 * hs, o.cRayures ?? C.noir, s * (0.08 + i * 0.07) * hs, yTete + 0.25 * hs - i * 0.015, zTete + 0.14 * hs, 0.8, 2.2, 0.6);   // les traits du front
    if (o.queueRayee) for (let i = 0; i < 4; i++) boule(g, 0.075, o.cRayures ?? C.noir, 0, yq - 0.05 - 0.2 * (i + 1) * 0.9 + 0.02, zq - 0.35 - 0.19 * i * 0.9, 1.1, 1.1, 0.4);
  }
  if (d.includes("rosettes")) {                          // taches en anneau : un contour sombre et un cœur de couleur vive
    const n = o.nTaches || 16;
    for (let i = 0; i < n; i++) {
      const t = ((i * 0.381966) % 1) * 1.6 - 0.8, phi = 0.12 + ((i * 0.618034) % 1) * 1.15, ph = i % 2 ? phi : Math.PI - phi, p = peau(t, ph);
      _V.set(p[0] / (a * a), (p[1] - yCorps) / (b * b), p[2] / (cc * cc)).normalize();
      const rr = (o.rTaches ?? 0.08) * (grand ? 1.1 : 1);
      const m1 = boule(g, rr * 1.3, o.cRosette ?? 0x4a2a1c, p[0], p[1], p[2], 1, 1, 0.3);
      const m2 = boule(g, rr * 0.7, o.cCentre ?? C.orange, p[0] + _V.x * 0.012, p[1] + _V.y * 0.012, p[2] + _V.z * 0.012, 1, 1, 0.3, true);
      m1.quaternion.setFromUnitVectors(_Z, _V); m2.quaternion.copy(m1.quaternion);
    }
  }
  if (d.includes("joueBlanche")) for (const s of [-1, 1]) boule(g, 0.15 * hs, o.cJoues ?? C.blanc, s * 0.2 * hs, yTete - 0.08 * hs, zTete + 0.14 * hs, 0.7, 0.9, 1.0);    // les joues claires
  if (d.includes("cornesHighland")) for (const s of [-1, 1]) {            // longues cornes qui s'écartent puis se relèvent
    const k = o.cornesK || 1;
    courbe(g, [[s * 0.22 * hs, yTete + 0.14 * hs, zTete - 0.02], [s * 0.46 * hs * k, yTete + 0.2 * hs, zTete - 0.06], [s * 0.64 * hs * k, yTete + 0.42 * hs * k, zTete + 0.08], [s * 0.62 * hs * k, yTete + 0.7 * hs * k, zTete + 0.22]], 0.065 * hs, 0.018, o.cCornes ?? C.beige, 7);
  }
  if (d.includes("frange")) boule(g, 0.3 * hs, o.cFrange ?? c2, 0, yTete + 0.2 * hs, zTete + 0.14 * hs, 1.25, 0.75, 0.85);        // la frange de poils au-dessus des yeux
  if (d.includes("rayureTete")) boule(g, 0.08 * hs, C.blanc, 0, yTete + 0.2 * hs, zTete + 0.12 * hs, 0.7, 0.4, 2.2);
  if (d.includes("masque")) for (const s of [-1, 1]) boule(g, 0.08 * hs, C.noir, s * 0.12 * hs, yTete + 0.06 * hs, zTete + 0.2 * hs, 1.3, 1.2, 0.5);
  if (d.includes("rayuresBlaireau")) for (const s of [-1, 1]) boule(g, 0.075 * hs, C.noir, s * 0.12 * hs, yTete + 0.02 * hs, zTete + 0.2 * hs, 0.7, 2.4, 1.1);
  if (d.includes("larmes")) for (const s of [-1, 1]) boule(g, 0.022 * hs, C.noir, s * 0.12 * hs, yTete - 0.04 * hs, zTete + 0.27 * hs, 0.7, 3.2, 0.6);
  if (d.includes("joues")) for (const s of [-1, 1]) {
    const k = grand ? 1.3 : 1;
    boule(g, 0.2 * hs * k, o.cJoues ?? c2, s * 0.26 * hs, yTete - 0.1 * hs, zTete - 0.02, 0.8, 1, 0.8);
    pointe(g, 0.06 * hs * k, 0.22 * hs * k, o.cJoues ?? c2, s * 0.34 * hs, yTete - 0.2 * hs, zTete + 0.02, 0, s * 1.3, 0, 5);
  }
  if (d.includes("poilsHerisses")) for (let i = 0; i < (grand ? 9 : 5); i++) {      // poil dressé le long du dos
    const t = -0.7 + i * (1.4 / (grand ? 8 : 4)), p = peau(t, Math.PI / 2 - 0.05, 0.96);
    pic(g, 0.07, 0.3, o.cPoils ?? c2, p[0], p[1], p[2], 0, 1, -0.7, 5);
  }
  if (d.includes("membrane")) for (const s of [-1, 1]) {      // les peaux qui permettent de planer
    const mb = boule(g, 0.5, o.cMembrane ?? c2, s * W * 0.72, yCorps + 0.0, 0.02, 1.0 * (grand ? 1.25 : 1), 0.06, L * 0.9);
    mb.rotation.z = -s * 0.12; mb.userData.p = s > 0 ? "aileG" : "aileD";
  }
  if (d.includes("jupe")) boule(g, 0.5, o.cJupe ?? c2, 0, yCorps - H * 0.22, 0.02, W * 1.18, H * 0.78, L * 1.22);
  if (d.includes("bosseElan")) boule(g, 0.36, c, 0, yCorps + H * 0.42, L * 0.28, W * 0.95, 0.85, 1.1);
  if (d.includes("nezElan")) boule(g, 0.2 * hs, o.cMuseau ?? c2, 0, yTete - 0.06 * hs, zMus + 0.12 * hs, 1.1, 1.15, 1.1);
  if (d.includes("rochersDos")) for (let i = 0; i < 4; i++) {
    const m = _m(new THREE.DodecahedronGeometry(0.17 + (i % 2) * 0.05), o.cRochers ?? C.grisFonce);
    const p = peau(-0.5 + i * 0.35, Math.PI / 2 + (i % 2 ? 0.3 : -0.3), 1.0); m.position.set(p[0], p[1] + 0.04, p[2]); g.add(m);
  }
  if (d.includes("pelles")) for (const s of [-1, 1]) {      // grandes pattes de taupe, tournées vers l'extérieur
    const k = grand ? 1.35 : 1;
    boule(g, 0.22 * k, o.cPelles ?? C.rose, s * W * 0.58, jambe * 0.55 + 0.08, L * 0.5, 1.15, 0.4, 1.1);
    for (const dd of [-1, 0, 1]) pic(g, 0.03 * k, 0.16 * k, C.creme, s * (W * 0.58 + dd * 0.09 * k), jambe * 0.55 + 0.08, L * 0.5 + 0.2 * k, dd * 0.15, -0.15, 1, 4);
  }
  if (d.includes("plaques")) for (let i = 0; i < 5; i++)
    boule(g, 0.52, o.cPlaques ?? c2, 0, yCorps + 0.02, (i - 2) * L * 0.24, W * 1.04, H * 1.04, 0.22);
  if (d.includes("bosse")) boule(g, 0.4, o.cBosse ?? c2, 0, yCorps + H * 0.35, L * 0.25, W * 0.9, 0.8, 1);
  if (d.includes("bosseHaute")) { boule(g, 0.4, o.cBosse ?? c, 0, yCorps + H * 0.56, L * 0.04, W * 0.8, 1.7, 1.0); boule(g, 0.3, o.cBosse ?? c, 0, yCorps + H * 0.3, L * 0.04, W * 1.1, 1.2, 1.3); }        // la bosse de graisse du dromadaire
  if (d.includes("bande")) for (const s of [-1, 1]) {                                                                  // la bande sombre en diagonale du fourmilier
    const pts = []; for (let i = 0; i <= 4; i++) { const ph = 1.25 - i * 0.28; pts.push(peau(0.62 - i * 0.2, s > 0 ? ph : Math.PI - ph, 1.03)); }
    courbe(g, pts, 0.07, 0.07, o.cBande ?? C.noir, 5);
  }
  if (d.includes("laine")) for (let i = 0; i < 12; i++)
    boule(g, 0.22, o.cLaine ?? C.blanc, Math.sin(i * 2.1) * W * 0.32, yCorps + 0.08 + Math.cos(i * 1.3) * H * 0.22, (i / 12 - 0.5) * L * 1.1).userData.p = "corps";
  if (d.includes("barbe")) pointe(g, 0.07 * hs, (grand ? 0.34 : 0.25) * hs, c2, 0, yTete - 0.3 * hs, zMus - 0.05, Math.PI);
  // cornes et bois
  if (d.includes("cornesChevre")) for (const s of [-1, 1]) {        // cornes qui montent puis se couchent vers l'arrière
    const len = (grand ? 1.05 : 0.35) * (o.cornesK || 1) * hs, pts = [];
    for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push([s * (0.1 + 0.15 * t) * hs, yTete + 0.25 * hs + len * 0.8 * Math.sin(t * 1.3), zTete - 0.06 - len * 0.72 * t * t]); }
    courbe(g, pts, 0.07 * hs, 0.02 * hs, o.cCornes ?? C.beige);
    if (grand) for (let i = 1; i < 5; i++) boule(g, 0.065 * hs * (1 - i * 0.12), C.grisFonce, pts[i][0], pts[i][1], pts[i][2], 1.1, 0.5, 1.1);   // anneaux de la corne
  }
  if (d.includes("cornesBelier")) for (const s of [-1, 1]) {        // vraies cornes de bélier : une spirale épaisse qui sort d'une touffe de laine
    const R0 = 0.36 * hs, cy = yTete + 0.0, cz = zTete - 0.14 * hs, n = 14, pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, th = 0.35 + t * 2.3 * Math.PI, R = R0 * (1 - 0.62 * t);        // plus d'un tour, de plus en plus serré
      pts.push([s * (0.27 + 0.17 * t) * hs, cy + R * Math.cos(th), cz - R * Math.sin(th)]);
    }
    courbe(g, pts, 0.1 * hs, 0.028 * hs, o.cCornes ?? C.beige, 6);
    boule(g, 0.17 * hs, o.cLaine ?? C.blanc, s * 0.24 * hs, yTete + 0.3 * hs, zTete - 0.1 * hs, 1.1, 0.9, 1);        // la touffe de laine d'où sortent les cornes
  }
  if (d.includes("cornesBœuf")) for (const s of [-1, 1]) {
    tube(g, 0.06 * hs, 0.08 * hs, 0.4 * hs * (o.cornesK || 1), o.cCornes ?? C.beige, s * 0.28 * hs * (o.cornesK || 1), yTete + 0.18 * hs, zTete, 0, s * 1.2);
    pointe(g, 0.06 * hs, 0.2 * hs * (o.cornesK || 1), o.cCornes ?? C.beige, s * 0.45 * hs * (o.cornesK || 1), yTete + 0.05 * hs + (o.cornesK ? 0.08 * hs : 0), zTete, 0, s * 2.6);
  }
  if (d.includes("boisCerf")) for (const s of [-1, 1]) {            // bois de cerf : une perche et des andouillers
    const ha = (grand ? 1.0 : 0.38) * hs, pt = (t) => [s * (0.12 + 0.3 * t) * hs, yTete + 0.26 * hs + ha * t, zTete - 0.06 - 0.2 * hs * t + 0.28 * hs * t * t], pts = [];
    for (let i = 0; i <= 4; i++) pts.push(pt(i / 4));
    courbe(g, pts, 0.045, 0.02, o.cBois ?? C.brun);
    if (grand) for (const t of [0.3, 0.5, 0.72]) { const p = pt(t), e = [p[0] + s * 0.1 * hs, p[1] + 0.28 * hs, p[2] + 0.2 * hs]; lien(g, p, e, 0.03, 0.012, o.cBois ?? C.brun, 5);
      if (o.feuillesBois) boule(g, 0.1 * hs, o.feuillesBois, e[0], e[1] + 0.02, e[2], 1.1, 0.5, 1.1); }
    const top = pt(1); if (o.feuillesBois) boule(g, (grand ? 0.15 : 0.08) * hs, o.feuillesBois, top[0], top[1] + 0.03, top[2], 1.2, 0.6, 1.2);
  }
  if (d.includes("boisPlats")) for (const s of [-1, 1]) {            // grands bois plats d'élan
    const k = grand ? 1 : 0.42;
    lien(g, [s * 0.14 * hs, yTete + 0.22 * hs, zTete - 0.06], [s * (0.14 + 0.45 * k) * hs, yTete + 0.3 * hs, zTete - 0.12], 0.05, 0.04, o.cBois ?? C.brun);
    const px = s * (0.2 + 0.78 * k) * hs, py = yTete + 0.34 * hs, pz = zTete - 0.14;
    boule(g, 0.34 * k * hs, o.cBois ?? C.brun, px, py, pz, 1.15, 0.1, 0.8).rotation.z = s * 0.12;
    const nd = grand ? 6 : 3;
    for (let i = 0; i < nd; i++) {
      const t = i / (nd - 1) - 0.5, bx = px + s * 0.18 * k * hs * (1 - Math.abs(t) * 0.8), bz = pz + t * 0.7 * k * hs;
      pic(g, 0.04 * hs, (0.14 + 0.12 * k) * hs, o.cBois ?? C.brun, bx, py, bz, s * 0.25, 1, t * 0.6, 5);
      if (o.feuillesBois && grand) boule(g, 0.07 * hs, o.feuillesBois, bx + s * 0.02, py + 0.3 * hs, bz + t * 0.1, 1.2, 0.5, 1.2);
    }
  }
  if (d.includes("corneNez")) {                                        // corne de rhinocéros
    const hc = (grand ? 0.62 : 0.26) * hs;
    const m = pic(g, 0.13 * hs, hc, o.cCornes ?? C.beige, 0, yTete + 0.04 * hs, zMus - 0.02, 0, 1, 0.55, 8);
    m.material = new THREE.MeshPhongMaterial({ color: o.cCornes ?? C.beige, shininess: 90 });
    if (grand) pic(g, 0.09 * hs, 0.26 * hs, o.cCornes ?? C.beige, 0, yTete + 0.22 * hs, zTete + 0.2 * hs, 0, 1, 0.4, 7);
  }
  if (d.includes("trompe")) for (let i = 0; i < 6; i++)
    boule(g, (0.11 - i * 0.008) * hs, c, 0, yTete - (0.15 + i * 0.1) * hs, zTete + (0.32 + Math.sin(i * 0.4) * 0.12) * hs);
  if (d.includes("defensesSanglier")) for (const s of [-1, 1]) {
    const k = (grand ? 1 : 0.5) * (o.defensesK || 1);
    courbe(g, [[s * 0.13 * hs, yTete - 0.14 * hs, zMus - 0.05], [s * 0.2 * hs, yTete - 0.17 * hs + 0.06 * k, zMus + 0.1 * k], [s * 0.24 * hs, yTete - 0.1 * hs + 0.2 * k, zMus + 0.16 * k]], 0.05 * hs, 0.012, o.cDefenses ?? C.creme);
  }
  if (d.includes("defensesElephant")) for (const s of [-1, 1])
    courbe(g, [[s * 0.2 * hs, yTete - 0.2 * hs, zTete + 0.18 * hs], [s * 0.26 * hs, yTete - 0.46 * hs, zTete + 0.42 * hs], [s * 0.28 * hs, yTete - 0.62 * hs, zTete + 0.8 * hs], [s * 0.26 * hs, yTete - 0.5 * hs, zTete + 1.12 * hs]], 0.075 * hs, 0.015, C.creme, 7);
  if (d.includes("dents")) for (const s of [-1, 1]) boule(g, 0.035 * hs, o.cDents ?? C.blanc, s * 0.035 * hs, yTete - 0.2 * hs, zMus + 0.08 * hs, 1, 1.9, 0.6);
  if (d.includes("collier")) tube(g, 0.27 * W, 0.27 * W, 0.08, o.cCollier ?? C.rouge, 0, yTete - 0.28 * hs, zTete - 0.12, 0.4);
  if (d.includes("bouteQueue")) boule(g, 0.07, C.noir, 0, yq - 0.25, zq - 0.65);
  if (o.cFeuilles) for (let i = 0; i < (grand ? 8 : 4); i++)
    boule(g, 0.12, o.cFeuilles, Math.sin(i * 2.4) * W * 0.3, yCorps + H * 0.42, (i / 8 - 0.4) * L, 1.2, 0.3, 0.9);
  if (drom) marquerTete(g, yH, zH, 0.2, yH - 0.2, zH - 0.25, -0.6);
  else marquerTete(g, yTete, zTete, 0.32 * hs, yTete - 0.22 * hs, zTete - 0.3 * hs, -0.7);
  g.userData.m = { L, H, W, jambe, yCorps, yTete, zTete, hs, yq, zq, cou };
  return g;
}


// ---------- assis (koala) ----------
function assis(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, W = o.W || 1, nk = o.nezK || 1;
  for (const s of [-1, 1]) {
    boule(g, 0.24, c, s * 0.3 * W, 0.26, 0.2, 1, 0.9, 1.5);                     // cuisses
    boule(g, 0.12, o.cPieds ?? c2, s * 0.32 * W, 0.1, 0.55, 1, 0.65, 1.4);      // pieds
  }
  boule(g, 0.52, c, 0, 0.8, -0.02, 0.95 * W, 1.12, 0.95);
  boule(g, 0.42, c2, 0, 0.74, 0.18, 0.8 * W, 1.0, 0.6);
  if (grand) boule(g, 0.4, o.cCape ?? c, 0, 1.2, -0.06, 1.3 * W, 0.6, 1.0);
  for (const s of [-1, 1]) {
    lien(g, [s * 0.42 * W, 1.12, 0.1], [s * 0.36 * W, 0.78, 0.52], 0.12, 0.1, c);
    boule(g, 0.1, o.cMains ?? c, s * 0.34 * W, 0.74, 0.58);
  }
  const yT = 1.64;
  boule(g, 0.4, c, 0, yT, 0.05, 1.12, 0.95, 1.0);
  for (const s of [-1, 1]) {
    if (o.oreilles === "koala") {
      boule(g, 0.26, c, s * 0.47, yT + 0.22, -0.02, 1, 1, 0.4);
      boule(g, 0.16, o.cOrInt ?? C.blanc, s * 0.47, yT + 0.22, 0.07, 1, 1, 0.3);
      if (grand) boule(g, 0.12, C.blanc, s * 0.5, yT + 0.02, 0.05, 0.8, 1.4, 0.6);
    } else boule(g, 0.1, c, s * 0.34, yT + 0.3, -0.02, 1, 1, 0.5);
  }
  if (o.museauClair) boule(g, 0.17, c2, 0, yT - 0.1, 0.36, 1.1, 0.8, 0.8);
  boule(g, 0.1 * nk, C.noir, 0, yT - 0.03, 0.4, 1, 1.4, 0.9);
  if (o.dents) for (const s of [-1, 1]) boule(g, 0.035, C.creme, s * 0.03, yT - 0.18, 0.4, 1, 1.9, 0.6);
  yeux(g, 0.24, yT + 0.1, 0.4, 0.092);                                         // grands yeux bien écartés
  if (o.queue) boule(g, 0.13, c, 0, 0.3, -0.58, 1, 1, 1.3);
  if (o.cFeuilles) {                                                          // une branche d'eucalyptus
    lien(g, [0, 0.55, 0.55], [0.22, 1.15, 0.78], 0.03, 0.022, C.brun);
    for (let i = 0; i < (grand ? 6 : 4); i++) { const t = (i + 1) / (grand ? 7 : 5); boule(g, 0.1, o.cFeuilles, 0.22 * t + (i % 2 ? 0.1 : -0.1), 0.55 + 0.6 * t, 0.55 + 0.23 * t, 0.7, 0.35, 1.3); }
  }
  marquerTete(g, yT, 0.05, 0.4, yT - 0.35, 0.0, -1.2);
  return g;
}

// ---------- la marmotte : corps allongé dressé sur ses pattes arrière, petite tête ronde, petites oreilles, dents, queue courte et poilue ----------
function marmotte(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = grand ? 1.08 : 1;
  for (const s of [-1, 1]) {
    boule(g, 0.2, c, s * 0.26, 0.3, -0.04, 1, 1.15, 1.45);                      // grosses cuisses
    boule(g, 0.11, o.cPieds ?? c2, s * 0.28, 0.08, 0.32, 1, 0.6, 1.8);           // pieds posés à plat
  }
  boule(g, 0.5, c, 0, 0.98 * K, -0.06, 0.78, 1.5 * K, 0.8);                      // le corps : long et étroit, debout
  boule(g, 0.4, c2, 0, 0.95 * K, 0.12, 0.62, 1.3 * K, 0.5);                      // le ventre clair
  if (grand) boule(g, 0.36, o.cCape ?? c, 0, 1.52, -0.12, 1.15, 0.5, 0.9);       // les épaules et le dos plus sombres
  for (const s of [-1, 1]) {
    lien(g, [s * 0.34, 1.32 * K, 0.04], [s * 0.24, 0.96 * K, 0.4], 0.1, 0.075, c);   // petites pattes de devant, repliées sur le ventre
    boule(g, 0.075, o.cMains ?? c2, s * 0.22, 0.93 * K, 0.44);
    for (const dd of [-1, 1]) pic(g, 0.016, 0.07, C.creme, s * 0.22 + dd * 0.035, 0.9 * K, 0.5, 0, -0.3, 1, 4);   // griffes
  }
  const yT = 1.86 * K;
  boule(g, 0.27, c, 0, yT, 0.1);                                                // petite tête ronde
  boule(g, 0.14, c2, 0, yT - 0.07, 0.33, 1, 0.8, 0.8);                          // museau clair
  boule(g, 0.045, C.noir, 0, yT - 0.02, 0.44, 1.2, 0.9, 1);
  for (const s of [-1, 1]) {
    boule(g, 0.07, c, s * 0.2, yT + 0.2, 0.0, 1, 1, 0.5);                       // petites oreilles rondes
    boule(g, 0.03, C.creme, s * 0.028, yT - 0.15, 0.44, 1, 2.1, 0.6);           // les deux grandes dents
  }
  yeux(g, 0.13, yT + 0.07, 0.32, 0.05);
  boule(g, 0.15, c, 0, 0.34, -0.5, 1, 1, 1.4);                                  // queue courte et poilue
  boule(g, 0.1, o.cBoutQueue ?? 0x5a4030, 0, 0.3, -0.7, 1, 1, 1.2);
  marquerTete(g, yT, 0.1, 0.27, yT - 0.25, 0.0, -1.2);
  return g;
}

// ---------- le paresseux : accroupi, de très longs bras, la mousse sur le dos ----------
function paresseux(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c;
  boule(g, 0.55, c, 0, 0.72, -0.12, 1.0, 0.95, 1.2);
  boule(g, 0.4, c2, 0, 0.62, 0.15, 0.8, 0.8, 0.8);
  for (const s of [-1, 1]) {
    lien(g, [s * 0.42, 0.95, 0.15], [s * 0.5, 0.45, 0.8], 0.13, 0.09, c);              // longs bras
    lien(g, [s * 0.5, 0.45, 0.8], [s * 0.5, 0.1, 0.95], 0.09, 0.075, c);
    for (const dd of [-1, 0, 1]) pic(g, 0.025, grand ? 0.26 : 0.2, C.creme, s * 0.5 + dd * 0.06, 0.1, 0.95, dd * 0.15, -0.5, 0.8, 4);   // grandes griffes
    lien(g, [s * 0.34, 0.5, -0.35], [s * 0.4, 0.08, -0.3], 0.15, 0.1, c);               // cuisses
    boule(g, 0.1, c, s * 0.4, 0.07, -0.22, 1, 0.6, 1.4);
  }
  boule(g, 0.34, o.cVisage ?? C.beige, 0, 1.12, 0.62, 1.05, 0.95, 0.95);
  for (const s of [-1, 1]) boule(g, 0.075, C.noir, s * 0.14, 1.15, 0.915, 0.7, 2.0, 0.5);       // le masque sombre autour des yeux
  boule(g, 0.07, C.noir, 0, 1.05, 0.94, 1.3, 0.9, 0.8);
  yeux(g, 0.14, 1.17, 0.94, 0.045);
  for (let i = 0; i < (grand ? 12 : 6); i++) boule(g, 0.17, o.cFeuilles ?? C.vertFonce, Math.sin(i * 2.4) * 0.4, 1.0 + Math.cos(i * 1.9) * 0.2, -0.45 + (i % 4) * 0.2, 1.1, 0.7, 1.1);   // la mousse
  if (grand) for (const s of [-1, 1]) boule(g, 0.16, o.cFeuilles ?? C.vertFonce, s * 0.36, 1.35, 0.55, 1.1, 0.8, 1);
  marquerTete(g, 1.12, 0.62, 0.34, 0.95, 0.4, -0.9);
  return g;
}

// ---------- les grands singes (gorille) et les gibbons ----------
function singe(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, cV = o.cVisage ?? c;
  if (o.type === "gibbon") {
    boule(g, 0.4, c, 0, 1.0, 0, 0.9, 1.3, 0.8);
    boule(g, 0.3, c2, 0, 0.95, 0.15, 0.8, 1.1, 0.6);
    for (const s of [-1, 1]) {
      lien(g, [s * 0.3, 0.55, -0.05], [s * 0.34, 0.5, 0.35], 0.13, 0.1, c); lien(g, [s * 0.34, 0.5, 0.35], [s * 0.32, 0.08, 0.3], 0.1, 0.08, c);  // jambes pliées
      boule(g, 0.1, c, s * 0.32, 0.06, 0.4, 1, 0.6, 1.4);
      lien(g, [s * 0.38, 1.3, 0], [s * (0.6 + (s > 0 && grand ? 0.1 : 0)), 0.6, 0.15], 0.1, 0.07, c);        // très longs bras
      lien(g, [s * 0.6, 0.6, 0.15], [s * 0.7, 0.05, 0.2], 0.07, 0.05, c);
      boule(g, 0.08, c, s * 0.7, 0.05, 0.22);
    }
    const yT = 1.75;
    boule(g, 0.3, c, 0, yT, 0.05);
    boule(g, 0.24, o.cAnneau ?? C.creme, 0, yT - 0.02, 0.1, 1.0, 1.0, 0.8);           // le cercle clair autour du visage
    boule(g, 0.19, cV, 0, yT - 0.04, 0.22, 1.0, 0.95, 0.7);
    boule(g, 0.06, C.noir, 0, yT - 0.08, 0.36, 1.4, 0.8, 0.8);
    yeux(g, 0.09, yT + 0.04, 0.37, 0.05, true);
    for (const s of [-1, 1]) boule(g, 0.07, c, s * 0.3, yT, 0, 0.6, 1, 1);
    if (grand) boule(g, 0.2, c, 0, yT + 0.2, 0.0, 1.0, 0.6, 1.0);
    marquerTete(g, yT, 0.05, 0.3, yT - 0.28, 0.0, -1.2);
    return g;
  }
  if (o.type === "orang") {                       // orang-outan : poils roux hirsutes, bras très longs, tête à dôme, bajoues chez le vieux mâle
    const P = 0.9 + (stade || 1) * 0.07, hs = o.tete || 1, cV = o.cVisage ?? 0x6a5448;
    boule(g, 0.55, c, 0, 0.98, -0.05, 1.05 * P, 1.1 * P, 1.0 * P);
    boule(g, 0.42, c2, 0, 0.92, 0.2, 0.85 * P, 0.9 * P, 0.5);
    for (const s of [-1, 1]) {
      lien(g, [s * 0.34, 0.6, -0.1], [s * 0.36, 0.1, 0.0], 0.18, 0.14, c).userData.p = s > 0 ? "patteArG" : "patteArD";      // jambes courtes
      boule(g, 0.15, c, s * 0.36, 0.07, 0.1, 1, 0.6, 1.4).userData.p = s > 0 ? "patteArG" : "patteArD";
      const nom = s > 0 ? "patteAvG" : "patteAvD", ln = 0.8 + (stade || 1) * 0.12;
      lien(g, [s * 0.6 * P, 1.28, -0.05], [s * 0.76 * P, 1.28 - ln * 0.55, 0.1], 0.16, 0.13, c).userData.p = nom;           // des bras très longs, en deux morceaux
      lien(g, [s * 0.76 * P, 1.28 - ln * 0.55, 0.1], [s * 0.8 * P, Math.max(0.16, 1.28 - ln), 0.24], 0.13, 0.11, c).userData.p = nom;
      boule(g, 0.14, c, s * 0.8 * P, Math.max(0.13, 1.25 - ln), 0.26).userData.p = nom;
      for (let i = 0; i < 4; i++) pic(g, 0.06, 0.34 + 0.05 * (stade || 1), c, s * (0.6 + i * 0.07) * P, 1.2 - i * 0.2, 0.0, s * 0.15, -1, 0, 5).userData.p = nom;      // poils longs qui pendent
    }
    for (let i = 0; i < 5; i++) pic(g, 0.07, 0.3, c, Math.sin(i * 2.1) * 0.36 * P, 0.7 - (i % 2) * 0.08, 0.42 - (i % 3) * 0.05, 0, -1, 0.2, 5);   // le ventre frangé
    const yT = 1.52 + (stade >= 2 ? 0.08 : 0);
    boule(g, 0.34 * hs, c, 0, yT, 0.3, 1, 1, 1);
    boule(g, 0.3 * hs, c, 0, yT + 0.14 * hs, 0.26, 1, 1.1, 1);                                                   // le dôme des poils
    boule(g, 0.25 * hs, cV, 0, yT - 0.04 * hs, 0.52 * hs + 0.02, 1.0, 1.0, 0.55);                                 // le visage sombre
    boule(g, 0.14 * hs, o.cMuseau ?? 0x9a7a62, 0, yT - 0.14 * hs, 0.7 * hs, 1.2, 0.8, 0.6);                        // le museau
    for (const s of [-1, 1]) boule(g, 0.03, C.noir, s * 0.04 * hs, yT - 0.1 * hs, 0.82 * hs, 1, 1.3, 1);
    yeux(g, 0.095 * hs, yT + 0.03 * hs, 0.7 * hs, 0.045 * hs);
    if (o.bajoues) for (const s of [-1, 1]) boule(g, 0.2 * hs, cV, s * 0.31 * hs, yT - 0.05 * hs, 0.5 * hs, 0.5, 1.2, 0.95);      // les larges bajoues
    if (o.barbe) pic(g, 0.2 * hs, 0.5 * hs, c, 0, yT - 0.2 * hs, 0.55 * hs, 0, -1, 0.15, 7);                         // la barbe qui pend
    marquerTete(g, yT, 0.3, 0.34 * hs, yT - 0.28, 0.15, -1.0);
    return g;
  }
  // gorille : épaules très larges, bras jusqu'au sol, petite tête avec arcade
  const P = grand ? 1.1 : 1;
  boule(g, 0.55, c, 0, 0.98, -0.08, 1.3 * P, 1.05 * P, 1.0);
  boule(g, 0.42, c2, 0, 0.92, 0.2, 0.95, 0.9, 0.55);
  if (grand) boule(g, 0.5, o.cGris ?? C.acier, 0, 1.28, -0.28, 1.15, 0.45, 1.1);     // le dos argenté
  for (const s of [-1, 1]) {
    lien(g, [s * 0.34, 0.6, -0.15], [s * 0.34, 0.1, 0.0], 0.2, 0.15, c);              // jambes courtes
    boule(g, 0.16, c, s * 0.34, 0.07, 0.1, 1, 0.6, 1.4);
    lien(g, [s * 0.62 * P, 1.2, -0.05], [s * 0.76 * P, 0.22, 0.28], 0.19, 0.15, c);   // bras
    boule(g, 0.17, c, s * 0.76 * P, 0.18, 0.32);                                       // le poing posé au sol
  }
  const yT = 1.55 + (grand ? 0.12 : 0);
  boule(g, 0.3, c, 0, yT, 0.38, 1.0, 1.0, 1.0);
  boule(g, 0.2, c, 0, yT + 0.17, 0.3, 0.7, grand ? 1.1 : 0.7, 1.1);                    // le dessus de la tête
  boule(g, 0.22, cV, 0, yT - 0.06, 0.58, 1.1, 0.85, 0.55);
  boule(g, 0.17, c, 0, yT + 0.1, 0.56, 1.5, 0.35, 0.6);                                // arcade
  for (const s of [-1, 1]) boule(g, 0.04, C.noir, s * 0.045, yT - 0.06, 0.68, 1, 1.3, 1);
  yeux(g, 0.1, yT + 0.03, 0.6, 0.045);
  for (const s of [-1, 1]) boule(g, 0.06, c, s * 0.3, yT, 0.36, 0.5, 1, 1);
  marquerTete(g, yT, 0.38, 0.3, yT - 0.25, 0.15, -1.0);
  return g;
}

// ---------- le suricate : debout sur ses pattes arrière, queue en appui ----------
function suricate(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, hh = grand ? 1.12 : 1;
  for (const s of [-1, 1]) {
    lien(g, [s * 0.14, 0.2, 0.0], [s * 0.15, 0.7, -0.02], 0.1, 0.13, c);
    boule(g, 0.1, o.cPieds ?? C.brunClair, s * 0.15, 0.06, 0.15, 1, 0.55, 1.9);
  }
  boule(g, 0.4, c, 0, 1.0 * hh, 0, 0.8, 1.45 * hh, 0.75);
  boule(g, 0.3, c2, 0, 1.0 * hh, 0.14, 0.7, 1.3 * hh, 0.5);
  for (let i = 0; i < 3; i++) boule(g, 0.3, o.cBandes ?? C.brun, 0, (0.78 + i * 0.22) * hh, -0.2, 0.95, 0.06, 0.55);        // les bandes sombres du dos
  const yT = 1.82 * hh;
  for (const s of [-1, 1]) {
    lien(g, [s * 0.26, 1.3 * hh, 0.1], [s * 0.2, 1.02 * hh, 0.4], 0.07, 0.055, c);
    boule(g, 0.06, C.noir, s * 0.2, 1.0 * hh, 0.43);
  }
  boule(g, 0.28, c, 0, yT, 0.08, 1, 0.95, 1.05);
  pic(g, 0.15, 0.3, o.cMuseau ?? c2, 0, yT - 0.07, 0.28, 0, -0.15, 1, 7);          // museau pointu
  boule(g, 0.045, C.noir, 0, yT - 0.1, 0.6);
  for (const s of [-1, 1]) {
    boule(g, 0.1, C.noir, s * 0.12, yT + 0.03, 0.27, 1.0, 1.3, 0.5);               // les taches sombres autour des yeux
    boule(g, 0.07, C.noir, s * 0.22, yT + 0.1, 0.0, 1, 1, 0.5);
  }
  yeux(g, 0.12, yT + 0.03, 0.34, 0.045);
  courbe(g, [[0, 0.55, -0.25], [0, 0.18, -0.55], [0, 0.05, -0.95], [0, 0.05, -1.25]], 0.09, 0.03, c);
  marquerTete(g, yT, 0.08, 0.28, yT - 0.28, 0.0, -1.3);
  return g;
}


// ---------- debout (singes, ours qui se dressent, suricate…) ----------
function debout(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, hs = o.tete || 1, bras = o.bras || 0.7, jambe = o.jambe ?? 0.35;
  const yCorps = jambe + 0.55;
  boule(g, 0.5, c, 0, yCorps, 0, o.W || 0.85, o.H || 1.2, o.P || 0.75);
  boule(g, 0.4, c2, 0, yCorps - 0.05, 0.18, (o.W || 0.85) * 0.7, (o.H || 1.2) * 0.75, 0.5);
  for (const s of [-1, 1]) {
    patte(g, 0.13, jambe + 0.1, c, s * 0.22, 0.02);
    tube(g, 0.1, 0.09, bras, c, s * 0.48 * (o.W || 0.85), yCorps + 0.05 - bras * 0.25, 0.12, 0.3, s * 0.25);
  }
  const yTete = yCorps + (o.H || 1.2) * 0.5 + 0.25 * hs;
  boule(g, 0.34 * hs, c, 0, yTete, 0.05);
  boule(g, 0.2 * hs, o.cVisage ?? c2, 0, yTete - 0.05 * hs, 0.28 * hs, 1.1, 0.9, 0.6);
  boule(g, 0.05 * hs, C.noir, 0, yTete - 0.02 * hs, 0.42 * hs, o.nez || 1, 0.8, 1);
  yeux(g, 0.12 * hs, yTete + 0.08 * hs, 0.3 * hs, 0.06 * hs, o.grosYeux);
  for (const s of [-1, 1]) {
    if (o.oreilles === "koala") boule(g, 0.2 * hs, c, s * 0.34 * hs, yTete + 0.18 * hs, 0, 1, 1, 0.4);
    else if (o.oreilles === "petites") boule(g, 0.07 * hs, c, s * 0.3 * hs, yTete + 0.12 * hs, 0, 1, 1, 0.5);
    else if (o.oreilles === "rondes") boule(g, 0.11 * hs, c, s * 0.26 * hs, yTete + 0.25 * hs, 0, 1, 1, 0.4);
  }
  if (o.masque) boule(g, 0.13 * hs, C.noir, 0, yTete + 0.08 * hs, 0.26 * hs, 2.1, 0.5, 0.4);
  if (o.cFeuilles) for (let i = 0; i < (grand ? 10 : 5); i++) boule(g, 0.12, o.cFeuilles, Math.sin(i * 2.4) * 0.35, yCorps + 0.2 + Math.cos(i * 1.6) * 0.35, -0.25, 1.2, 0.9, 0.3);
  if (o.cGris && grand) boule(g, 0.42, o.cGris, 0, yCorps + 0.1, -0.12, 0.8, 0.9, 0.5);
  if (o.queue) tube(g, 0.04, 0.06, 0.8, c, 0, yCorps - 0.3, -0.45, -1.0);
  return g;
}


// ---------- les oiseaux ----------
function oiseau(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, jambe = o.jambe ?? 0.25, cou = o.cou || 0, hs = o.tete || 1;
  const yCorps = jambe + 0.5;
  if (o.rond) boule(g, 0.55, c, 0, yCorps + 0.1, 0, 1, 1.35, 1);
  else boule(g, 0.5, c, 0, yCorps, 0, 0.85, 0.85, 1.25);
  boule(g, 0.4, c2, 0, yCorps - 0.02, 0.18, 0.7, o.rond ? 1.1 : 0.7, 0.8);
  for (const s of [-1, 1]) {
    if (o.uneP && s < 0) {                                          // le flamant dort sur une patte : l'autre est repliée
      tube(g, 0.035, 0.035, jambe * 0.7, o.cPattes ?? C.orange, s * 0.16, jambe * 0.62, -0.12, -1.25);
    } else {
    tube(g, 0.035, 0.035, jambe + 0.1, o.cPattes ?? C.orange, s * 0.16, jambe / 2, 0.05);
    for (const a of [-0.5, 0, 0.5]) pointe(g, 0.025, 0.12, o.cPattes ?? C.orange, s * 0.16 + Math.sin(a) * 0.06, 0.03, 0.12, Math.PI / 2, 0, a);
    }
    if (o.ailesOuvertes || grand && o.grandesAiles) {
      boule(g, 0.45, o.cAiles ?? c, s * (0.85 + ((o.aileK || 1) - 1) * 0.7), yCorps + 0.25, -0.05, 1.6 * (o.aileK || 1), 0.12, 0.7);
    } else boule(g, 0.4, o.cAiles ?? c, s * (o.rond ? 0.52 : 0.42), yCorps + 0.05, -0.05, 0.25, 0.75, 1.15);
    if (o.bandesAiles) boule(g, 0.2, o.bandesAiles, s * (o.rond ? 0.56 : 0.46), yCorps, 0.05, 0.2, 0.5, 0.9);
  }
  const yTete = yCorps + (o.rond ? 0.75 : 0.45) + cou * 0.9, zTete = o.rond ? 0.1 : 0.4 + cou * 0.1;
  if (cou && o.coS) {                              // cou en S (flamant) : il part du poitrail, se creuse puis remonte jusqu'à la tête
    const pts = [], n = 9;
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([0, yCorps + 0.2 + (yTete - yCorps - 0.2) * u, 0.4 + (zTete - 0.4) * u + 0.2 * Math.sin(u * Math.PI * 2) * (1 - 0.3 * u)]); }
    courbe(g, pts, 0.17, 0.07, o.cCou ?? c2, 8);
    pts.forEach((q, i) => boule(g, 0.9 * (0.17 - 0.1 * i / n), o.cCou ?? c2, q[0], q[1], q[2]));
  } else if (cou) tube(g, 0.1, 0.16, cou + 0.3, o.cCou ?? c2, 0, yCorps + 0.35 + cou * 0.4, zTete - 0.05, 0.15);
  boule(g, 0.3 * hs, o.cTete ?? c, 0, yTete, zTete);
  if (o.masqueBlanc) boule(g, 0.22 * hs, C.blanc, 0, yTete, zTete + 0.12, 1.2, 1, 0.5);
  const bec = o.bec || "court", cb = o.cBec ?? C.orange;
  if (bec === "court") pointe(g, 0.08 * hs, 0.22 * hs, cb, 0, yTete - 0.03, zTete + 0.33 * hs, Math.PI / 2);
  if (bec === "long") pointe(g, 0.06 * hs, 0.75 * hs, cb, 0, yTete - 0.05, zTete + 0.6 * hs, Math.PI / 2);
  if (bec === "fin") pointe(g, 0.03 * hs, 0.5 * hs, cb, 0, yTete, zTete + 0.5 * hs, Math.PI / 2);
  if (bec === "flamant") {                                                       // bec épais, coudé vers le bas, au bout noir
    pointe(g, 0.1 * hs, 0.3 * hs, cb, 0, yTete - 0.05 * hs, zTete + 0.3 * hs, Math.PI / 2 + 0.3, 0, 0, 7);
    pointe(g, 0.075 * hs, 0.24 * hs, C.noir, 0, yTete - 0.2 * hs, zTete + 0.45 * hs, Math.PI / 2 + 1.25, 0, 0, 7);
  }
  if (bec === "conique") pointe(g, 0.11 * hs, 0.26 * hs, cb, 0, yTete - 0.04, zTete + 0.34 * hs, Math.PI / 2, 0, 0, 8);     // bec fort de cardinal
  if (bec === "crochu") { pointe(g, 0.09 * hs, 0.25 * hs, cb, 0, yTete - 0.02, zTete + 0.33 * hs, Math.PI / 2 + 0.5); }
  if (bec === "fort") pointe(g, 0.1 * hs, 0.55 * hs, cb, 0, yTete - 0.03, zTete + 0.5 * hs, Math.PI / 2, 0, 0, 4);
  if (o.yeuxJaunes) for (const s of [-1, 1]) boule(g, 0.1 * hs, C.jaune, s * 0.14 * hs, yTete + 0.06 * hs, zTete + 0.2 * hs);       // les yeux jaunes du harfang
  yeux(g, 0.13 * hs, yTete + 0.06 * hs, zTete + 0.23 * hs, (o.grosYeux ? 0.09 : o.yeuxJaunes ? 0.07 : 0.06) * hs, o.grosYeux);
  if (o.masqueNoir) boule(g, 0.17 * hs, C.noir, 0, yTete - 0.03 * hs, zTete + 0.2 * hs, 1.25, 1.05, 0.5);        // le masque noir autour du bec
  if (o.barbillons) for (const s of [-1, 1]) boule(g, 0.06 * hs, o.barbillons, s * 0.05, yTete - 0.2 * hs, zTete + 0.3 * hs, 0.7, 1.6, 0.7);   // les barbillons du coq
  if (o.collerettePlumes) boule(g, 0.3 * hs, o.collerettePlumes, 0, yTete - 0.3 * hs, zTete - 0.12, 1.2, 0.8, 1.0);   // le cou fourni en plumes
  if (o.aigrettes) for (const s of [-1, 1]) pointe(g, 0.06 * hs, 0.2 * hs, c, s * 0.18 * hs, yTete + 0.3 * hs, zTete - 0.05, 0, -s * 0.3);
  if (o.crete) for (let i = 0; i < 3; i++) pointe(g, 0.05 * (o.creteK || 1), (0.25 - i * 0.04) * (o.creteK || 1), o.crete, 0, yTete + 0.3 * hs - i * 0.04, zTete - 0.05 - i * 0.1, -0.6);
  const q = o.queue || "courte", cq = o.cQueue ?? o.cAiles ?? c;
  if (q === "courte") boule(g, 0.2, cq, 0, yCorps + 0.05, -0.62, 0.6, 0.15, 0.9);
  if (q === "longue") boule(g, 0.22, cq, 0, yCorps, -0.85, 0.5, 0.12, 1.8);
  if (q === "fourchue") for (const s of [-1, 1]) pointe(g, 0.08, 0.6, cq, s * 0.1, yCorps, -0.85, -Math.PI / 2, 0, s * 0.25);
  if (q === "coq") {                                         // grande queue de coq : des plumes qui montent et retombent en arc
    const n = grand ? 6 : 5, kk = o.queueK || 1;
    for (let i = 0; i < n; i++) {
      const ci = (i - (n - 1) / 2), sx = ci * 0.13, hh = (0.8 + (1 - Math.abs(ci) / n) * 0.35) * kk, col = i % 2 ? cq : (o.cQueue2 ?? cq);
      for (let k = 0; k <= 10; k++) {
        const u = k / 10, a = u * 2.2;
        boule(g, 0.12 * (1 - 0.3 * u), col, sx * (0.4 + u * 1.1), yCorps + 0.12 + 0.75 * hh * Math.sin(a * 0.85) * 0.9, -0.5 - 0.5 * hh * Math.sin(a * 0.7) - 0.1 * u, 0.55, 1.15, 1.2);
      }
    }
  }
  if (q === "eventail") boule(g, 0.4, cq, 0, yCorps + 0.25, -0.6, 1, 0.9, 0.12);
  if (o.cloche) {                                  // la cloche sous le menton
    const kc = grand ? 1.4 : 1, m = tube(g, 0.07 * kc, 0.17 * kc, 0.32 * kc, o.cCloche ?? C.or, 0, yCorps + 0.38, 0.5);
    m.material = new THREE.MeshPhongMaterial({ color: o.cCloche ?? C.or, shininess: 90 });
    boule(g, 0.05 * kc, C.noir, 0, yCorps + 0.2, 0.5);
    boule(g, 0.05 * kc, o.cCloche ?? C.or, 0, yCorps + 0.56 * kc, 0.5);
  }
  if (o.disque) boule(g, 0.3 * hs, o.cDisque ?? C.creme, 0, yTete, zTete + 0.1, 1.2, 1.0, 0.5);      // le disque du visage de la chouette
  if (o.moucheture) for (let i = 0; i < (grand ? 10 : 5); i++) boule(g, 0.045, o.moucheture, Math.sin(i * 2.3) * 0.22, yCorps + 0.05 + Math.cos(i * 1.7) * 0.28, 0.58 - Math.abs(Math.sin(i * 2.3)) * 0.1);
  if (o.fleurs && grand) {                          // couronne de fleurs et plumes de pétales
    for (let i = 0; i < 3; i++) boule(g, 0.09, i % 2 ? o.fleurs : C.jaune, (i - 1) * 0.14, yTete + 0.27 * hs, zTete - 0.08, 1, 0.8, 1);
    for (let i = 0; i < 5; i++) boule(g, 0.14, i % 2 ? o.fleurs : o.cQueue ?? o.fleurs, (i - 2) * 0.16, yCorps + 0.12, -0.85 - Math.abs(i - 2) * 0.05, 0.6, 0.2, 1.7).rotation.y = (i - 2) * 0.2;
  }
  if (o.fleurs) for (let i = 0; i < (grand ? 6 : 3); i++) boule(g, 0.1, o.fleurs, Math.sin(i * 2) * 0.3, yCorps + 0.3, (i / 6 - 0.3), 1, 0.5, 1);
  marquerTete(g, yTete, zTete, 0.3 * hs, yTete - 0.25 * hs, zTete - 0.12, -1.2);
  g.userData.m = { yCorps, yTete, zTete, jambe, pliees: !(o.ailesOuvertes || (grand && o.grandesAiles)) };
  return g;
}

// ---------- le manchot : dos sombre, ventre blanc, nageoires ----------
function manchot(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, K = grand ? 1 : 1.12;
  const yC = 0.85;
  boule(g, 0.55, c, 0, yC, -0.05, 0.95 * K, 1.3 * K, 0.95 * K);
  boule(g, 0.5, c2, 0, yC - 0.02, 0.13, 0.8 * K, 1.25 * K, 0.7 * K);
  if (grand) boule(g, 0.24, o.cPoitrine ?? C.jaune, 0, yC + 0.5, 0.3, 1.0, 0.8, 0.6);               // le haut du ventre jaune pâle
  const yT = yC + 0.78 * K + (grand ? 0.1 : 0), zT = 0.1;
  boule(g, 0.3 * K, o.cTete ?? C.noir, 0, yT, zT);
  if (o.cJoue) for (const s of [-1, 1]) boule(g, 0.14, o.cJoue, s * 0.17, yT - 0.04, zT + 0.15, 0.8, 1.2, 0.7);
  if (grand) for (const s of [-1, 1]) boule(g, 0.09, o.cPlaque ?? C.orange, s * 0.22, yT - 0.08, zT + 0.12, 0.5, 1.6, 0.8);   // les taches orangées des joues
  pointe(g, 0.07, 0.3, o.cBec ?? C.noir, 0, yT - 0.06, zT + 0.4 * K, Math.PI / 2 + 0.1, 0, 0, 6);
  yeux(g, 0.13, yT + 0.05, zT + 0.25 * K, 0.055);
  for (const s of [-1, 1]) {
    boule(g, 0.3 * K, c, s * 0.58 * K, yC + 0.05, -0.02, 0.18, 1.05, 0.5).rotation.z = s * 0.28;             // nageoires
    boule(g, 0.14, C.orange, s * 0.2, 0.05, 0.28, 1, 0.3, 1.6);                                            // pieds palmés
  }
  pointe(g, 0.12, 0.3, c, 0, 0.35, -0.6, -Math.PI / 2 - 0.5, 0, 0, 5);
  marquerTete(g, yT, zT, 0.3 * K, yT - 0.25, zT - 0.05, -1.3);
  return g;
}


// ---------- les animaux de l'eau ----------
function poisson(o, grand) {
  if (o.narval) return narval(o, grand);
  if (o.baleine) return baleine(o, grand);
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, y = 0.8, cn = o.cNageoires ?? c;
  const forme = o.forme || "fuseau";
  if (forme === "globe") boule(g, 0.6, c, 0, y, 0, 1, 1, 1.05);
  else boule(g, 0.55, c, 0, y, 0, 0.7, 0.85, 1.5);
  boule(g, 0.45, c2, 0, y - 0.15, 0.1, 0.6, 0.6, 1.2);
  // queue en éventail, large et arrondie
  boule(g, 0.2, c, 0, y, -0.85, 0.5, 0.7, 1.2);
  for (const s of [-1, 1]) boule(g, 0.3, cn, 0, y + s * 0.2, -1.1, 0.12, 1.1, 0.75).rotation.x = -s * 0.55;
  if (o.voiles) {              // nageoires en voiles : larges, arrondies, pas de pointe
    const h = grand ? 0.56 : 0.5;
    boule(g, 0.5, cn, 0, y + 0.36 + h * 0.3, -0.1, 0.07, h, grand ? 1.0 : 0.95);
    if (grand) boule(g, 0.4, cn, 0, y + 0.3 + h * 0.2, -0.58, 0.06, h * 0.7, 0.8);
    boule(g, 0.4, cn, 0, y - 0.42, -0.25, 0.06, 0.5 * (grand ? 1.15 : 1), 0.95);
    for (const s of [-1, 1]) boule(g, 0.3, cn, s * 0.52, y - 0.1, 0.18, 0.08, 0.75 * (grand ? 1.15 : 1), 1.25).rotation.z = s * 0.9;
  } else {
    boule(g, 0.25, cn, 0, y + 0.55, -0.1, 0.12, 0.9, 1.3);
    for (const s of [-1, 1]) {
      const grandes = o.ailes ? (grand ? 1.6 : 1.1) : 0.5;
      boule(g, 0.3, cn, s * (0.35 + grandes * 0.25), y + (o.ailes ? 0.1 : -0.1), 0.15, grandes, 0.08, 0.6);
    }
  }
  if (forme === "globe") for (let i = 0; i < 22; i++) {
    const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 22);
    const nx = Math.cos(a) * Math.sin(b), ny = Math.cos(b), nz = Math.sin(a) * Math.sin(b);
    pic(g, 0.04, 0.16, c2, nx * 0.58, y + ny * 0.58, nz * 0.6, nx, ny, nz, 4);
  }
  yeux(g, 0.3, y + 0.15, 0.55, 0.1, true);
  marquerTete(g, y + 0.15, 0.5, 0.35, y, 0.2, -0.3);
  return g;
}
// la baleine ronde : grand corps rond, ventre clair, queue à nageoires horizontales, petit jet d'eau
function baleine(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.creme, y = 0.95;
  boule(g, 0.8, c, 0, y, 0, 1.0, 0.95, 1.25);
  boule(g, 0.7, c2, 0, y - 0.22, 0.2, 0.92, 0.62, 1.1);
  courbe(g, [[0, y + 0.05, -0.85], [0, y + 0.25, -1.35], [0, y + 0.55, -1.75]], 0.42, 0.14, c, 8);
  for (const s of [-1, 1]) {
    boule(g, 0.36, c, s * 0.4, y + 0.66, -1.85, 1.2, 0.1, 0.7).rotation.z = s * 0.15;       // les deux lobes de la queue
    boule(g, 0.3, c, s * 0.85, y - 0.3, 0.2, 0.9, 0.12, 0.7).rotation.z = -s * 0.5;           // nageoires
  }
  const yb = y - 0.3, pts = [];
  for (let i = -2; i <= 2; i++) { const x = i * 0.24; pts.push([x, yb + 0.012 * i * i, Math.sqrt(Math.max(0.1, 0.844 - x * x / 0.64)) + 0.03]); }
  courbe(g, pts, 0.022, 0.022, 0x1f3a5c, 5);                                                // la bouche, un grand sourire
  yeux(g, 0.5, y + 0.12, 0.76, 0.1, true);
  if (o.event) for (let i = 0; i < 4; i++) boule(g, 0.09 - i * 0.012, C.bleuClair, 0, y + 0.82 + i * 0.2, 0.1, 1, 1, 1, true);
  marquerTete(g, y + 0.45, 0.45, 0.5, y + 0.2, 0.1, -0.4);
  return g;
}
// le narval : baleine blanche tachetée de gris, avec UNE longue défense torsadée à l'avant (même repère que la baleine : y = 0,95)
function narval(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? C.blanc, c3 = o.c3 ?? 0x7d8791, y = 0.95, ivoire = o.cDefense ?? 0xf1e6cc;
  boule(g, 0.7, c, 0, y, 0, 0.85, 0.8, 1.8);
  boule(g, 0.6, c2, 0, y - 0.2, 0.1, 0.8, 0.55, 1.7);
  boule(g, 0.5, c, 0, y + 0.05, 1.0, 0.85, 0.9, 1.0);                                        // le front rond
  courbe(g, [[0, y + 0.02, -1.0], [0, y + 0.18, -1.45], [0, y + 0.42, -1.8]], 0.36, 0.12, c, 8);
  for (const s of [-1, 1]) {
    boule(g, 0.36, c, s * 0.42, y + 0.45, -1.95, 1.2, 0.1, 0.7).rotation.z = s * 0.15;       // les deux lobes de la queue
    boule(g, 0.3, c, s * 0.8, y - 0.3, 0.25, 0.9, 0.12, 0.7).rotation.z = -s * 0.5;           // nageoires
  }
  for (let i = 0; i < 16; i++) {                                                             // les taches grises du dos
    const x = Math.sin(i * 2.3) * 0.36, z = (i / 15 - 0.5) * 2.1 + 0.15;
    const h = Math.sqrt(Math.max(0.02, 1 - (x / 0.6) * (x / 0.6) - (z / 1.26) * (z / 1.26)));
    boule(g, 0.075 + (i % 3) * 0.02, c3, x, y + 0.56 * h, z, 1.2, 0.35, 1.2);
  }
  const pts = [], n = 8;                                                                     // la défense : une spirale de petits anneaux
  for (let i = 0; i <= n; i++) pts.push([0, y + 0.06 + i * 0.02, 1.4 + i * 0.26]);
  courbe(g, pts, 0.075, 0.02, ivoire, 7);
  for (let i = 1; i < n; i++) { const a = i * 1.2, r = 0.075 * (1 - i / n * 0.7); boule(g, 0.032, o.cSpirale ?? 0xd9c9a4, Math.cos(a) * r, y + 0.06 + i * 0.02 + Math.sin(a) * r, 1.4 + i * 0.26, 1, 1, 1.6); }
  yeux(g, 0.42, y + 0.12, 1.0, 0.07);
  marquerTete(g, y + 0.3, 1.0, 0.5, y, 0.5, -0.4);
  return g;
}
function anguille(o, grand) {
  const g = new THREE.Group();
  const n = grand ? 11 : 8;
  for (let i = 0; i < n; i++) {
    const r = 0.26 - i * 0.012;
    boule(g, r, i % 3 === 1 && o.c2 ? o.c2 : o.c, Math.sin(i * 0.8) * 0.35, 0.35 + (i === 0 ? 0.15 : 0), 0.9 - i * 0.28);
  }
  for (let i = 1; i < n; i++) boule(g, 0.11, o.c2 ?? o.c, Math.sin(i * 0.8) * 0.35, 0.35 + 0.23 - i * 0.012, 0.9 - i * 0.28, 0.2, 0.8, 1.5);   // la nageoire du dos, en ruban
  if (grand) for (let i = 1; i < n; i += 2) for (const s of [-1, 1]) boule(g, 0.06, o.c2 ?? C.noir, Math.sin(i * 0.8) * 0.35 + s * 0.2, 0.33, 0.9 - i * 0.28, 1, 1, 1.2);
  yeux(g, 0.12, 0.6, 1.1, 0.06);
  marquerTete(g, 0.5, 0.9, 0.26, 0.4, 0.6, -0.4);
  return g;
}
function meduse(o, grand) {
  const g = new THREE.Group();
  boule(g, 0.6, o.c, 0, 1.4, 0, 1, 0.75, 1, true);
  boule(g, 0.45, o.c2 ?? 0xffffff, 0, 1.25, 0, 0.9, 0.4, 0.9);
  const n = grand ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    tube(g, 0.03, 0.05, 1.1, o.c, Math.cos(a) * 0.35, 0.6, Math.sin(a) * 0.35, Math.sin(a) * 0.2, -Math.cos(a) * 0.2);
  }
  if (grand) {
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; lien(g, [Math.cos(a) * 0.12, 1.1, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0.35, Math.sin(a) * 0.2 + 0.1], 0.1, 0.06, o.c2 ?? 0xffffff); }   // bras frangés
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; boule(g, 0.07, o.c2 ?? 0xffffff, Math.cos(a) * 0.58, 1.2, Math.sin(a) * 0.58); }   // bordure de l'ombrelle
  }
  yeux(g, 0.18, 1.35, 0.55, 0.07);
  marquerTete(g, 1.55, 0.1, 0.5, 1.4, 0, -1.4);
  return g;
}
function raie(o, grand) {
  if (o.ronde) return raieRonde(o, grand);
  const g = new THREE.Group();
  boule(g, 0.6, o.c, 0, 0.7, 0, 1.0, 0.2, 1.1);
  for (const s of [-1, 1]) { boule(g, 0.8, o.c, s * 0.75, 0.74, -0.05, 1.0, 0.1, 0.85).rotation.z = s * 0.14; pic(g, 0.1, 0.4, o.c, s * 1.45, 0.82, -0.12, s, 0.1, -0.1, 4); }
  boule(g, 0.6, o.c2 ?? o.c, 0, 0.66, 0, 1.2, 0.12, 0.8);
  tube(g, 0.02, 0.05, 1.3, o.c, 0, 0.7, -1.3, Math.PI / 2);
  for (const s of [-1, 1]) pointe(g, 0.12, 0.35, o.c, s * 0.3, 0.72, 0.85, Math.PI / 2);
  if (grand && o.reflets) for (let i = 0; i < 5; i++) boule(g, 0.2, o.reflets[i % o.reflets.length], (i - 2) * 0.4, 0.82, -0.1, 1, 0.1, 1.4);
  yeux(g, 0.25, 0.88, 0.55, 0.07);
  marquerTete(g, 0.86, 0.5, 0.35, 0.8, 0.2, -0.3);
  return g;
}
// la raie torpille : un disque rond, brun, tacheté de jaune, avec une courte queue (mêmes pièces nommées que la raie : aileG/aileD, queue)
function raieRonde(o, grand) {
  const g = new THREE.Group();
  boule(g, 0.6, o.c, 0, 0.7, 0, 1.0, 0.22, 1.2);
  boule(g, 0.58, o.c2 ?? o.c, 0, 0.64, 0, 1.0, 0.12, 1.15);
  for (const s of [-1, 1]) boule(g, 0.58, o.c, s * 0.62, 0.71, 0, 1.0, 0.13, 1.45).rotation.z = s * 0.1;
  tube(g, 0.05, 0.1, 0.9, o.c, 0, 0.7, -1.3, Math.PI / 2);
  boule(g, 0.16, o.c, 0, 0.72, -1.82, 0.3, 0.2, 1.2);                                      // la petite nageoire au bout de la queue
  if (o.taches) for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 0.2 + (i % 5) * 0.14, x = Math.sin(a) * r * 1.15, z = Math.cos(a) * r;
    boule(g, 0.07, o.taches, x, 0.81 - Math.min(0.06, Math.abs(x) * 0.04), z, 1, 0.3, 1);
  }
  for (const s of [-1, 1]) pointe(g, 0.1, 0.25, o.c2 ?? o.c, s * 0.3, 0.7, 0.78, Math.PI / 2);
  yeux(g, 0.22, 0.86, 0.5, 0.06);
  marquerTete(g, 0.86, 0.5, 0.35, 0.8, 0.2, -0.3);
  return g;
}
function hippocampe(o, grand) {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) boule(g, 0.24 - i * 0.015, o.c, 0, 1.4 - i * 0.18, Math.sin(i * 0.5 + 1) * 0.25 - 0.1);
  for (let i = 0; i < 5; i++) boule(g, 0.1 - i * 0.012, o.c, 0, 0.25 - i * 0.03, -0.1 + i * 0.12);
  boule(g, 0.28, o.c, 0, 1.75, 0.1);
  tube(g, 0.06, 0.09, 0.4, o.c, 0, 1.68, 0.4, Math.PI / 2 - 0.2);
  pointe(g, 0.2, 0.35, o.c2 ?? o.c, 0, 1.1, -0.35, 0.8, 0, 0, 4).scale.set(0.2, 1, 1);
  if (grand) for (let i = 0; i < 5; i++) pointe(g, 0.05, 0.2, o.c2 ?? C.blanc, Math.cos(i * 1.25) * 0.15, 2.05, Math.sin(i * 1.25) * 0.15);
  for (let i = 0; i < 5; i++) boule(g, 0.07, o.c2 ?? C.blanc, 0, 1.38 - i * 0.18 + 0.1, Math.sin(i * 0.5 + 1) * 0.25 + 0.12, 0.9, 0.55, 0.7);   // le ventre à anneaux
  yeux(g, 0.17, 1.82, 0.18, 0.06);
  marquerTete(g, 1.75, 0.1, 0.28, 1.5, -0.05, -1.4);
  return g;
}
function tetard(o) {
  const g = new THREE.Group();
  boule(g, 0.55, o.c, 0, 0.6, 0.2, 1, 0.9, 1);
  boule(g, 0.4, o.c2 ?? o.c, 0, 0.5, 0.35, 0.8, 0.6, 0.7);
  boule(g, 0.3, o.c, 0, 0.6, -0.6, 0.15, 0.7, 1.4);
  yeux(g, 0.25, 0.85, 0.6, 0.12, true);
  return g;
}
function nautile(o, grand) {
  const g = new THREE.Group();
  const cy = 1.0, cz = -0.2, N = 13;
  const sh = new THREE.Group(); sh.position.set(0, cy, cz); sh.rotation.y = -0.6; g.add(sh);      // la coquille est un peu tournée : la spirale se voit de côté comme de face
  // la coquille : une spirale bien lisible, vue de côté, avec ses rayures
  for (let i = 0; i < N; i++) {
    const th = i * 0.75, rho = 0.07 + 0.052 * th, r = 0.09 + 0.032 * th, ang = th + 2.06;
    boule(sh, r, i % 2 ? o.c2 ?? C.terre : o.c, 0, Math.sin(ang) * rho, Math.cos(ang) * rho, 0.62, 1, 1);
  }
  if (grand) for (let i = 0; i < 6; i++) { const m = _m(new THREE.DodecahedronGeometry(0.1), o.cRoche ?? C.grisFonce); m.position.set(0.17, Math.sin(i * 1.7) * 0.5, Math.cos(i * 1.7) * 0.5); sh.add(m); }   // la pierre qui recouvre la coquille
  // le corps devant, sous l'ouverture : capuchon et petits tentacules
  boule(g, 0.3, o.cCorps ?? 0xd98a6a, 0, 0.62, 0.45, 0.95, 0.85, 1.0);
  boule(g, 0.2, o.cCorps ?? 0xd98a6a, 0, 0.78, 0.38, 1.1, 0.7, 0.9);
  const nt = grand ? 11 : 8;
  for (let i = 0; i < nt; i++) {
    const t = i / (nt - 1) - 0.5, x = t * 0.5;
    lien(g, [x * 0.7, 0.5, 0.65], [x * 1.3, 0.28 - Math.abs(t) * 0.1, 1.05], 0.035, 0.015, C.beige, 5);
  }
  yeux(g, 0.2, 0.7, 0.62, 0.07, true);
  marquerTete(g, 0.68, 0.45, 0.28, 0.6, 0.3, -0.8);
  return g;
}
function phoque(o, grand) {
  const g = new THREE.Group();
  boule(g, 0.55, o.c, 0, 0.55, 0, 0.95, 0.85, 1.5);
  boule(g, 0.45, o.c2 ?? o.c, 0, 0.45, 0.15, 0.8, 0.6, 1.2);
  boule(g, 0.4, o.c, 0, 1.05, 0.65);
  boule(g, 0.2, o.c2 ?? o.c, 0, 0.98, 0.95, 1.2, 0.8, 0.8);
  boule(g, 0.06, C.noir, 0, 1.03, 1.12);
  for (const s of [-1, 1]) {
    boule(g, 0.25, o.c, s * 0.5, 0.2, 0.4, 0.5, 0.15, 1);
    boule(g, 0.25, o.c, s * 0.18, 0.15, -0.85, 0.5, 0.12, 1);
    for (let k = 0; k < 3; k++) tube(g, 0.008, 0.008, 0.35, o.moustaches ?? C.grisClair, s * 0.2, 0.98 - k * 0.04, 1.0, 0, s * 1.4);
    if (o.defenses) pointe(g, 0.05, grand ? 0.6 : 0.3, C.creme, s * 0.1, 0.72, 1.0, Math.PI);
  }
  yeux(g, 0.15, 1.15, 0.97, 0.08, true);
  marquerTete(g, 1.05, 0.65, 0.4, 0.8, 0.5, -0.8);
  return g;
}

// ---------- le tatou : carapace en bandes bombées, long museau, petites oreilles, queue conique ----------
function tatou(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, c3 = o.c3 ?? c;
  const yC = 0.5, K = grand ? 1.1 : 1;
  boule(g, 0.5, c2, 0, yC - 0.1, 0, 0.85 * K, 0.7 * K, 1.4 * K);                       // le ventre, plus clair
  const nb = grand ? 8 : 6;
  for (let i = 0; i < nb; i++) {                                                      // les bandes de la carapace
    const t = 1 - i / (nb - 1) * 2, r = Math.sqrt(1 - t * t * 0.7);
    boule(g, 0.5, i % 2 ? c3 : c, 0, yC + 0.06, t * 0.6 * K, 0.98 * r * K, 0.8 * r * K, 0.17);
  }
  boule(g, 0.5, c, 0, yC + 0.1, 0.52 * K, 0.95 * K, 0.78 * K, 0.5);                    // le bouclier des épaules
  boule(g, 0.5, c, 0, yC + 0.08, -0.52 * K, 0.9 * K, 0.72 * K, 0.5);                   // et celui du bassin
  if (grand) for (let i = 0; i < 5; i++) boule(g, 0.06, C.creme, 0, yC + 0.5 + (Math.abs(i - 2) < 1 ? 0.04 : 0), (i - 2) * 0.24, 1, 0.7, 1);   // petits boutons le long du dos
  const zT = 0.9 * K;
  boule(g, 0.24, c2, 0, yC - 0.05, zT, 0.9, 0.85, 1.1);
  boule(g, 0.22, c, 0, yC + 0.07, zT - 0.02, 0.95, 0.5, 0.95);                        // le casque de la tête
  pic(g, 0.14, 0.5 * K, c2, 0, yC - 0.1, zT + 0.15, 0, -0.1, 1, 8);                    // le long museau pointu
  boule(g, 0.04, C.noir, 0, yC - 0.13, zT + 0.66 * K);
  for (const s of [-1, 1]) {
    pic(g, 0.07, 0.16, c, s * 0.15, yC + 0.12, zT - 0.12, s * 0.45, 1, 0, 6);          // petites oreilles
    for (const pz of [-1, 1]) {
      patte(g, 0.1, 0.3, c2, s * 0.34 * K, pz * 0.42 * K);
      if (pz > 0) for (const dd of [-1, 0, 1]) pic(g, 0.025, 0.14, C.creme, s * 0.34 * K + dd * 0.055, 0.04, pz * 0.42 * K + 0.08, dd * 0.2, -0.3, 1, 4);
    }
  }
  yeux(g, 0.13, yC + 0.0, zT + 0.2, 0.04);
  courbe(g, [[0, yC - 0.05, -0.7 * K], [0, yC - 0.17, -1.1 * K], [0, yC - 0.3, -1.5 * K]], 0.17, 0.02, c, 8);   // la queue conique
  marquerTete(g, yC + 0.0, zT, 0.24, yC - 0.05, zT - 0.3, -0.6);
  return g;
}

// ---------- le hérisson et le porc-épic : corps bas et rond couvert de piquants, museau pointu, petites pattes ----------
function herisson(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = grand ? 1.1 : 1, longs = !!o.longs;
  const yC = 0.45, A = 0.55 * K, B = 0.5 * K, Cc = 0.62 * K, zC = -0.12;
  boule(g, 0.55, c, 0, yC, zC, K, 0.9 * K, 1.15 * K);                                  // le corps rond
  boule(g, 0.4, c2, 0, yC - 0.08, 0.2, 0.85 * K, 0.75 * K, 0.9 * K);                   // le ventre clair
  for (const s of [-1, 1]) for (const pz of [-1, 1]) {
    boule(g, 0.11, c2, s * 0.33 * K, 0.09, 0.28 * pz * K + (pz > 0 ? 0.1 : -0.05), 1, 0.9, 1.3);   // petites pattes
    if (pz > 0) for (const dd of [-1, 1]) pic(g, 0.02, 0.1, C.creme, s * 0.33 * K + dd * 0.05, 0.05, 0.5, dd * 0.1, 0, 1, 4);
  }
  const rangees = longs ? [-0.75, -0.4, -0.05, 0.3, 0.55] : [-0.8, -0.5, -0.2, 0.1, 0.35];
  const phis = [0.12, 0.4, 0.66, 0.9];
  let n = 0;
  for (const t of rangees) for (const f of phis) for (const s of (f > 0.7 ? [1] : [-1, 1])) {
    const phi = s > 0 ? f * Math.PI / 2 * 1.0 + 0.05 : Math.PI - (f * Math.PI / 2 + 0.05);
    const r = Math.sqrt(1 - t * t), px = Math.cos(phi) * A * r, py = yC + Math.sin(phi) * B * r, pz = zC + t * Cc;
    const col = o.cPiquants && (n++ % 2) ? o.cPiquants : (o.cBouts ?? c);
    pic(g, longs ? 0.045 : 0.075, longs ? 0.62 : (grand ? 0.45 : 0.34), col, px * 0.92, py * 0.96, pz, Math.cos(phi) * 0.5, Math.sin(phi) * 0.9 + 0.3, longs ? -1.0 : -0.55, 5);
  }
  const zT = 0.62 * K, yT = 0.38;
  boule(g, 0.28, c2, 0, yT, zT, 0.95, 0.9, 1.05);
  pic(g, longs ? 0.15 : 0.14, longs ? 0.3 : 0.42, c2, 0, yT - 0.04, zT + 0.18, 0, -0.1, 1, 8);     // museau pointu
  boule(g, 0.05, C.noir, 0, yT - 0.06, zT + (longs ? 0.46 : 0.6));
  for (const s of [-1, 1]) boule(g, 0.1, o.cOreilles ?? c2, s * 0.22, yT + 0.2, zT - 0.1, 1, 1, 0.5);
  yeux(g, 0.13, yT + 0.08, zT + 0.2, 0.05);
  if (longs) for (const s of [-1, 1]) boule(g, 0.04, C.orange, s * 0.04, yT - 0.2, zT + 0.34, 1, 1.9, 0.6);
  marquerTete(g, yT, zT, 0.28, yT - 0.2, zT - 0.3, -0.6);
  return g;
}

// ---------- le pangolin : écailles qui se recouvrent, museau fin, longue queue ----------
function pangolin(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = grand ? 1.12 : 1;
  const yC = 0.5;
  boule(g, 0.5, c2, 0, yC - 0.08, 0, 0.8 * K, 0.7 * K, 1.5 * K);
  const nr = grand ? 7 : 6;
  for (let i = 0; i < nr; i++) {
    const t = 0.85 - i / (nr - 1) * 1.6, r = Math.sqrt(1 - t * t * 0.4);
    for (let j = 0; j < 5; j++) {
      const phi = (0.1 + j * 0.2) * Math.PI;
      const m = boule(g, (grand ? 0.2 : 0.18) * K, (i + j) % 2 ? o.cEcailles ?? c : c, Math.cos(phi) * 0.42 * K * r, yC + Math.sin(phi) * 0.38 * K * r, t * 0.72 * K * 1.1, 1, 0.3, 1.25);
      m.rotation.set(-0.35, 0, phi - Math.PI / 2);
    }
  }
  const zT = 0.98 * K, yT = yC - 0.05;
  boule(g, 0.22, c2, 0, yT, zT, 0.9, 0.85, 1.1);
  pic(g, 0.12, 0.4, c2, 0, yT - 0.03, zT + 0.12, 0, -0.1, 1, 8);
  boule(g, 0.035, C.noir, 0, yT - 0.05, zT + 0.52);
  yeux(g, 0.12, yT + 0.06, zT + 0.12, 0.04);
  for (const s of [-1, 1]) for (const pz of [-1, 1]) {
    patte(g, 0.1, 0.3, c2, s * 0.34 * K, pz * 0.45 * K);
    if (pz > 0) for (const dd of [-1, 0, 1]) pic(g, 0.025, grand ? 0.2 : 0.15, C.creme, s * 0.34 * K + dd * 0.05, 0.04, pz * 0.45 * K + 0.08, dd * 0.15, -0.3, 1, 4);   // grandes griffes de devant
  }
  const q = [[0, yC - 0.05, -0.75 * K], [0, yC - 0.12, -1.2 * K], [0, yC - 0.22, -1.7 * K], [0, yC - 0.3, -2.1 * K]];
  courbe(g, q, 0.2, 0.03, c, 8);
  for (let i = 0; i < 3; i++) { const m = boule(g, 0.13 - i * 0.03, o.cEcailles ?? c, 0, q[i][1] + 0.12 - i * 0.015, q[i][2] - 0.2, 1, 0.35, 1.3); m.rotation.x = -0.3; }
  marquerTete(g, yT, zT, 0.22, yT - 0.05, zT - 0.3, -0.5);
  return g;
}


// ---------- reptiles et amphibiens ----------
function lezard(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c;
  boule(g, 0.45, c, 0, 0.45, 0, 0.8, 0.55, 1.6);
  boule(g, 0.38, c2, 0, 0.36, 0.05, 0.7, 0.4, 1.3);
  const yH = 0.55 + (grand ? 0.08 : 0);
  boule(g, 0.3, c, 0, yH, 0.85, 1, 0.75, 1.3);
  if (grand) boule(g, 0.25, c, 0, 0.5, 0.55, 0.9, 0.8, 1);                    // le cou relevé du grand
  if (o.tourelles) for (const s of [-1, 1]) boule(g, 0.14, c, s * 0.2, yH + 0.13, 0.98);       // les yeux du caméléon, sur des tourelles
  if (o.gorge && grand) boule(g, 0.17, o.gorge, 0, yH - 0.18, 1.0, 0.5, 1.1, 0.9);
  if (o.dosBraise) for (let i = 0; i < (grand ? 6 : 3); i++) boule(g, 0.09, o.dosBraise, Math.sin(i * 1.7) * 0.12, 0.74, 0.5 - i * 0.22, 1.4, 0.5, 1.3, true);   // le dos rougeoyant
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    tube(g, 0.07, 0.07, 0.4, c, px * 0.42, 0.3, pz * 0.4, 0, px * 1.1);
    tube(g, 0.06, 0.06, 0.3, c, px * 0.58, 0.14, pz * 0.4);
  }
  if (o.queueEnroulee) for (let i = 0; i < 9; i++) { const a = i * 0.55; boule(g, 0.13 - i * 0.008, c, 0, 0.55 + Math.sin(a) * 0.3, -0.7 - Math.cos(a) * 0.3 * (i / 9) - i * 0.04); }
  else for (let i = 0; i < 7; i++) boule(g, 0.16 - i * 0.02, c, Math.sin(i * 0.6) * 0.15, 0.38 - i * 0.02, -0.75 - i * 0.22);
  if (o.crete) for (let i = 0; i < (grand ? 9 : 5); i++) pointe(g, 0.06, grand ? 0.34 : 0.18, o.crete, 0, 0.72, 0.6 - i * 0.2, 0, 0, 0, 4);
  if (o.casque) pointe(g, 0.22, 0.3, c, 0, yH + 0.27, 0.75, -0.5);
  if (o.cFeuilles) for (let i = 0; i < (grand ? 8 : 3); i++) boule(g, 0.1, o.cFeuilles, Math.sin(i * 2) * 0.25, 0.72, 0.4 - i * 0.2, 1.2, 0.3, 0.9);
  if (o.rayures) for (let i = 0; i < 4; i++) boule(g, 0.46, o.rayures, 0, 0.45, 0.4 - i * 0.3, 0.82, 0.57, 0.1);
  if (o.collerette) {                                          // la collerette déployée derrière la tête (agame)
    const k = grand ? 1.25 : 1;
    boule(g, 0.36 * k, o.collerette, 0, yH + 0.03, 0.62, 1.25, 1.2, 0.12).userData.p = "tete";
    for (const s of [-1, 1]) boule(g, 0.13 * k, o.cCollerette ?? C.jaune, s * 0.3 * k, yH + 0.03, 0.6, 1, 1.1, 0.2).userData.p = "tete";
  }
  for (let i = 0; i < (grand ? 4 : 3); i++) for (const s of [-1, 1])     // les écailles du dos, en deux rangées de plaques plates
    boule(g, 0.075, o.cEcailles ?? c2, s * 0.2, 0.63 - Math.abs(i - 1.5) * 0.015, 0.4 - i * 0.26, 1, 0.45, 1.35).rotation.z = -s * 0.5;
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) boule(g, 0.075, c, px * 0.6, 0.05, pz * 0.4 + 0.06, 1.1, 0.5, 1.7);   // les pieds
  yeux(g, 0.2, yH + 0.13, 1.05, 0.07, o.grosYeux);
  marquerTete(g, yH + 0.05, 0.85, 0.3, 0.5, 0.6, -0.5);
  return g;
}
function grenouille(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c;
  boule(g, 0.6, c, 0, 0.55, 0, 1.15, 0.75, 1.1);
  boule(g, 0.5, c2, 0, 0.45, 0.2, 0.95, 0.55, 0.9);
  for (const s of [-1, 1]) {
    boule(g, 0.25, c, s * 0.6, 0.2, -0.2, 1, 0.6, 1.6);
    boule(g, 0.12, c, s * 0.45, 0.12, 0.55, 1.2, 0.5, 1.4);
    boule(g, 0.16, c, s * 0.27, 1.0, 0.35);
  }
  yeux(g, 0.27, 1.06, 0.47, 0.09);
  if (o.boutons) for (let i = 0; i < (grand ? 14 : 8); i++) boule(g, grand ? 0.075 : 0.06, o.boutons, Math.sin(i * 2.2) * 0.45, 0.85 + Math.cos(i) * 0.08, (i / 8 - 0.5) * 0.8);
  if (o.nenuphar) { const n = boule(g, 0.9, C.vertFonce, 0, 0.03, 0, 1, 0.05, 1); n.receiveShadow = true; if (grand) boule(g, 0.18, C.rose, 0.4, 0.15, -0.5); }
  marquerTete(g, 1.0, 0.35, 0.3, 0.8, 0.2, -0.5);
  return g;
}
function tortue(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c;
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) boule(g, 0.18, c2, px * 0.48, 0.2, pz * 0.45, 1, 1, 1.2);
  boule(g, 0.75, c, 0, 0.32, 0, 1, 0.65, 1.15);
  boule(g, 0.76, c2, 0, 0.28, 0, 1, 0.12, 1.15);
  if (o.hexagones) for (let i = 0; i < 7; i++) {
    const a = i / 6 * Math.PI * 2, r = i === 6 ? 0 : 0.42;
    boule(g, 0.2, o.hexagones, Math.cos(a) * r, 0.72 - (r ? 0.08 : 0), Math.sin(a) * r * 1.1, 1, 0.25, 1);
  }
  if (o.rochers) for (let i = 0; i < (grand ? 9 : 4); i++) {
    const m = _m(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.06), o.rochers);
    m.position.set(Math.sin(i * 2.3) * 0.4, 0.75 + (i % 2) * 0.08, Math.cos(i * 1.7) * 0.45); g.add(m);
  }
  if (o.piquants) for (let i = 0; i < (grand ? 12 : 6); i++) pointe(g, 0.06, 0.3, o.piquants, Math.sin(i * 2.4) * 0.45, 0.85, Math.cos(i * 1.9) * 0.45);
  if (o.lotus) for (let i = 0; i < (grand ? 5 : 2); i++) { boule(g, 0.16, C.rose, Math.sin(i * 2.4) * 0.35, 0.82, Math.cos(i * 2.4) * 0.35); boule(g, 0.25, C.vertFonce, Math.sin(i * 2.4 + 1) * 0.4, 0.74, Math.cos(i * 2.4 + 1) * 0.4, 1, 0.15, 1); }
  if (o.nuage && grand) for (let i = 0; i < 3; i++) boule(g, 0.2, C.grisClair, (i - 1) * 0.25, 1.15, 0);
  if (o.piquants && grand) for (let i = 0; i < 3; i++) boule(g, 0.1, C.rose, Math.sin(i * 2.1) * 0.2, 1.1 + (i % 2) * 0.05, Math.cos(i * 2.1) * 0.2);   // les fleurs du cactus
  boule(g, 0.25, c2, 0, 0.42, 0.95, 1, 0.9, 1.2);
  yeux(g, 0.13, 0.52, 1.17, 0.06);
  marquerTete(g, 0.45, 0.95, 0.25, 0.4, 0.75, -0.5);
  return g;
}
function escargot(o, grand) {
  const g = new THREE.Group();
  boule(g, 0.3, o.c2, 0, 0.2, 0.1, 1, 0.6, 2.8);
  boule(g, 0.22, o.c2, 0, 0.55, 0.85, 1, 1.5, 1);
  for (const s of [-1, 1]) { tube(g, 0.025, 0.025, 0.35, o.c2, s * 0.1, 0.9, 0.9, 0, -s * 0.25); boule(g, 0.06, C.noir, s * 0.14, 1.07, 0.9, 1, 1, 1, true); }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.85, r = 0.55 - i * 0.06;
    boule(g, r, i % 2 ? o.c : (o.c3 ?? o.c), 0, 0.75 + Math.sin(a) * (0.55 - r * 0.5), -0.15 + Math.cos(a) * (0.55 - r * 0.5), 0.75, 1, 1);
  }
  if (grand && o.roche) {                                  // la coquille de roche volcanique, avec des fentes de lave
    for (let i = 0; i < 8; i++) { const m = _m(new THREE.DodecahedronGeometry(0.15), o.roche); m.position.set(Math.sin(i * 2.3) * 0.34, 0.75 + Math.cos(i * 1.7) * 0.36, -0.15 + Math.sin(i * 1.3) * 0.36); g.add(m); }
    for (let i = 0; i < 5; i++) boule(g, 0.07, C.orange, Math.sin(i * 2.9) * 0.44, 0.7 + Math.cos(i * 2.2) * 0.3, -0.1 + Math.sin(i * 1.9) * 0.3, 1, 1, 1, true);
  }
  if (grand && o.fumee) for (let i = 0; i < 3; i++) boule(g, 0.12 + i * 0.03, C.grisClair, 0, 1.5 + i * 0.25, -0.2);
  marquerTete(g, 0.7, 0.85, 0.22, 0.5, 0.5, -0.7);
  return g;
}
function crabe(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c;
  if (o.bernard) for (let i = 0; i < 6; i++) { const a = i * 0.9, r = 0.55 - i * 0.07; boule(g, r, i % 2 ? o.coquille : C.creme, 0, 0.6 + Math.sin(a) * 0.25, -0.35 + Math.cos(a) * 0.25, 0.85, 1, 1); }
  boule(g, 0.6, c, 0, 0.45, 0.1, 1.2, 0.45, 0.85);
  boule(g, 0.55, c2, 0, 0.38, 0.1, 1.1, 0.25, 0.8);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) tube(g, 0.04, 0.04, 0.6, c, s * 0.75, 0.25, -0.15 + k * 0.22, 0, s * 0.9);
    tube(g, 0.06, 0.06, 0.45, c, s * 0.6, 0.55, 0.55, -0.6, s * 0.6);
    const taille = (grand ? 0.32 : 0.22) * (o.pincesK || 1);
    boule(g, taille, o.cPinces ?? c, s * 0.75, 0.7, 0.85, 1, 0.75, 1.3);
    pointe(g, taille * 0.42, taille * 1.3, o.cPinces ?? c, s * 0.75, 0.82, 1.15, Math.PI / 2 - 0.12);     // la pince : deux doigts
    pointe(g, taille * 0.38, taille * 1.1, o.cPinces ?? c, s * 0.75, 0.6, 1.12, Math.PI / 2 + 0.15);
    for (const k of [0, 1]) pic(g, 0.05, 0.17, c, s * 0.62, 0.5, 0.0 + k * 0.38, s, 0.15, 0, 5);          // les épines du bord de la carapace
    tube(g, 0.03, 0.03, 0.25, c, s * 0.15, 0.75, 0.55);
    boule(g, 0.07, C.noir, s * 0.15, 0.9, 0.55, 1, 1, 1, true);
  }
  for (let i = 0; i < 3; i++) boule(g, 0.1, o.cBosses ?? c2, (i - 1) * 0.28, 0.6 - Math.abs(i - 1) * 0.04, 0.12 - (i % 2) * 0.22, 1, 0.55, 1);     // les bosses de la carapace
  if (o.perles) for (let i = 0; i < (grand ? 9 : 4); i++) boule(g, 0.07, o.perles, Math.sin(i * 2.4) * 0.5, 0.6 + Math.cos(i * 1.9) * 0.04, 0.1 + Math.cos(i * 2.4) * 0.28, 1, 0.8, 1, true);
  if (o.braises && grand) for (let i = 0; i < 6; i++) boule(g, 0.08, C.orange, Math.sin(i * 2) * 0.5, 0.68, Math.cos(i * 2) * 0.3, 1, 0.5, 1, true);
  if (o.stalactites) for (let i = 0; i < (grand ? 8 : 4); i++) pointe(g, 0.06, 0.3, C.glace, (i / 8 - 0.45) * 1.2, 0.8, 0.1, 0, 0, 0, 5);
  return g;
}


// ---------- les insectes ----------
function insecte(o, grand) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, t = o.type;
  // les pattes : chacune est étiquetée (patteAvG, patteMiD, patteArG…) pour l'animation ; zs = les positions z, du devant vers l'arrière
  const pattes = (y, zs, l = 0.45, pref = "patte") => {
    const zz = zs.slice().sort((a, b) => b - a);
    zz.forEach((z, k) => {
      const rang = zz.length === 1 || k === 0 ? "Av" : k === zz.length - 1 ? "Ar" : "Mi";
      for (const s of [-1, 1]) tube(g, 0.025, 0.025, l, C.noir, s * 0.3, y, z, 0, s * 1.0).userData.p = pref + rang + (s > 0 ? "G" : "D");
    });
  };
  if (t === "papillon" || t === "phalene") {
    boule(g, 0.12, c2, 0, 0.9, 0, 0.9, 0.9, 4);
    boule(g, 0.14, c2, 0, 0.95, 0.5);
    boule(g, 0.1, C.creme, 0, 0.98, 0.35, 1.5, 1.1, 1.2);               // le « manteau » duveteux du thorax
    for (const s of [-1, 1]) {
      const r = grand ? 0.75 : 0.5;
      boule(g, r, c, s * r * 0.95, 1.1, 0.15, 1, 0.06, 0.85).rotation.z = s * 0.35;
      boule(g, r * 0.7, o.c3 ?? c, s * r * 0.8, 0.95, -0.35, 1, 0.06, 0.8).rotation.z = s * 0.35;
      if (o.points) boule(g, r * 0.22, o.points, s * r * 1.1, 1.18, 0.2, 1, 0.1, 1);
      if (t === "phalene") boule(g, r * 0.12, o.points ?? C.creme, s * r * 0.7, 1.0, -0.4, 1, 0.1, 1);
      tube(g, 0.012, 0.012, 0.4, C.noir, s * 0.08, 1.2, 0.65, 0.5, -s * 0.3);
      boule(g, t === "phalene" ? 0.045 : 0.03, C.noir, s * 0.12, 1.38, 0.78);
      if (t === "phalene") boule(g, 0.07, c2, s * 0.1, 1.28, 0.72, 0.5, 1.8, 0.5);                // antennes en plumes
    }
    pattes(0.7, [0, 0.2], 0.3);
    yeux(g, 0.07, 1.0, 0.6, 0.04);
  } else if (t === "chenille") {
    for (let i = 0; i < 7; i++) {
      const sg = boule(g, 0.22, i % 2 ? c : c2, 0, 0.25 + (i === 0 ? 0.12 : 0), 0.7 - i * 0.24);
      if (i > 0) pic(g, 0.04, 0.12, i % 2 ? c2 : c, 0, 0.44, 0.7 - i * 0.24, 0, 1, 0, 4);          // une petite touffe sur chaque anneau
      for (const s of [-1, 1]) boule(g, 0.04, C.noir, s * 0.14, 0.05, 0.7 - i * 0.24);
    }
    for (const s of [-1, 1]) { tube(g, 0.015, 0.015, 0.2, C.noir, s * 0.08, 0.6, 0.72, -0.3, -s * 0.3); boule(g, 0.03, C.noir, s * 0.11, 0.69, 0.78); }
    yeux(g, 0.1, 0.45, 0.88, 0.05);
  } else if (t === "abeille") {
    boule(g, 0.4, c, 0, 0.9, -0.25, 0.9, 0.85, 1.2);
    for (let i = 0; i < 3; i++) boule(g, 0.4, C.noir, 0, 0.9, -0.05 - i * 0.22, 0.92, 0.88, 0.12);
    boule(g, 0.25, c2, 0, 0.95, 0.35);
    boule(g, 0.29, o.cDuvet ?? C.or, 0, 0.96, 0.3, 0.8, 0.7, 0.55);       // le duvet du thorax
    boule(g, 0.22, c2, 0, 1.0, 0.65);
    for (const s of [-1, 1]) {
      boule(g, 0.35, 0xeaf6ff, s * 0.35, 1.35, 0.05, 1, 0.08, 0.6).rotation.z = s * 0.6;
      tube(g, 0.015, 0.015, 0.35, C.noir, s * 0.08, 1.3, 0.75, 0.5, -s * 0.3);
      boule(g, 0.035, C.noir, s * 0.14, 1.44, 0.9);
    }
    pointe(g, 0.05, 0.2, C.noir, 0, 0.88, -0.78, -Math.PI / 2);
    if (grand) pointe(g, 0.12, 0.25, C.or, 0, 1.28, 0.62, 0, 0, 0, 5);
    pattes(0.6, [0.2, 0.35, 0.5], 0.5);
    yeux(g, 0.12, 1.05, 0.83, 0.07, true);
  } else if (t === "libellule") {
    for (let i = 0; i < 8; i++) boule(g, 0.08, i < 2 || i % 3 === 2 ? c2 : c, 0, 0.8, 0.4 - i * 0.18, 1, 1, 1.4);      // l'abdomen annelé
    for (const s of [-1, 1]) pointe(g, 0.025, 0.14, C.noir, s * 0.04, 0.8, -1.05, -Math.PI / 2, 0, s * 0.3, 4);      // les deux pointes du bout
    boule(g, 0.18, c2, 0, 0.85, 0.65);
    for (const s of [-1, 1]) for (const z of [0.35, 0.1]) boule(g, grand ? 0.7 : 0.5, 0xe6f4ff, s * (grand ? 0.72 : 0.52), 0.92, z, 1, 0.03, 0.2);
    pattes(0.6, [0.3, 0.45], 0.35);
    yeux(g, 0.1, 0.92, 0.75, 0.09, true);
  } else if (t === "grillon") {
    boule(g, 0.3, c, 0, 0.5, 0, 0.8, 0.75, 2.0);
    for (let i = 0; i < 3; i++) boule(g, 0.3, o.cBandes ?? c2, 0, 0.5, -0.1 - i * 0.22, 0.84, 0.79, 0.1);          // les anneaux du corps
    boule(g, 0.25, c2, 0, 0.6, 0.65);
    for (const s of [-1, 1]) {
      tube(g, 0.05, 0.05, 0.8, c2, s * 0.3, 0.75, -0.4, -1.0, s * 0.2);
      tube(g, 0.03, 0.03, 0.7, c2, s * 0.32, 0.4, -0.75, 0.6);
      tube(g, 0.012, 0.012, 0.9, C.noir, s * 0.08, 0.95, 1.05, 1.2, -s * 0.2);
      boule(g, 0.3, c2, s * 0.08, 0.72, -0.15, 0.6, 0.15, 1.8);
      pointe(g, 0.025, 0.25, C.noir, s * 0.07, 0.45, -0.72, -Math.PI / 2, 0, s * 0.15, 4);                         // les deux cerques, à l'arrière
    }
    pattes(0.3, [0.25, 0.45], 0.4);
    if (o.criquet) for (const k of [-1, 1]) { boule(g, 0.16, c, k * 0.33, 0.55, -0.45, 0.6, 0.6, 2.0); tube(g, 0.04, 0.03, 0.8, c2, k * 0.35, 0.28, -0.85, 0.2); }   // les grosses pattes arrière du criquet
    yeux(g, 0.14, 0.7, 0.85, 0.06);
  } else if (t === "luciole") {
    boule(g, 0.2, c2, 0, 0.9, 0.2, 0.9, 0.8, 1.3);
    const lumiere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshBasicMaterial({ color: c }));
    lumiere.position.set(0, 0.85, -0.25); lumiere.scale.set(1, 1, grand ? 1.7 : 1.3); lumiere.userData.p = "lampe"; g.add(lumiere);
    for (const s of [-1, 1]) {
      boule(g, 0.3, 0xeaf6ff, s * 0.3, 1.15, 0.05, 1, 0.06, 0.7).rotation.z = s * 0.5;
      tube(g, 0.012, 0.012, 0.35, C.noir, s * 0.07, 1.05, 0.58, 0.9, -s * 0.25);                                  // les antennes
      boule(g, 0.03, C.noir, s * 0.1, 1.2, 0.72);
    }
    boule(g, 0.2, c2, 0, 0.94, 0.06, 1.15, 0.5, 1.3);                  // les deux étuis sombres qui couvrent le dos
    pattes(0.65, [0.15, 0.3], 0.35);
    yeux(g, 0.08, 0.95, 0.45, 0.05);
  } else if (t === "fourmi") {
    boule(g, 0.3, c, 0, 0.5, -0.5, 1, 0.9, 1.3);
    boule(g, 0.09, c2, 0, 0.5, -0.22);                                   // la taille étroite, entre le ventre et le thorax
    boule(g, 0.18, c, 0, 0.5, 0, 1, 1, 1.5);
    boule(g, 0.25, c, 0, 0.6, 0.45);
    for (const s of [-1, 1]) {                                           // antennes coudées
      tube(g, 0.02, 0.02, 0.3, c, s * 0.1, 0.78, 0.6, 0.6, -s * 0.3);
      tube(g, 0.016, 0.016, 0.3, c, s * 0.2, 0.98, 0.78, -0.8, -s * 0.6);
      pointe(g, 0.04, 0.2, c2, s * 0.08, 0.5, 0.7, Math.PI / 2, 0, s * 0.4);
    }
    if (grand) { boule(g, 0.33, c2, 0, 0.55, -0.5, 1.05, 0.95, 1.35); for (let i = 0; i < 3; i++) pic(g, 0.04, 0.18, c2, 0, 0.7 + (i === 1 ? 0.03 : 0), -0.05 + i * 0.1, 0, 1, 0.3, 4); }   // la cuirasse et les petites épines
    pattes(0.4, [-0.05, 0.05, 0.15], 0.6);
    yeux(g, 0.12, 0.66, 0.66, 0.05);
  } else if (t === "scarabee" || t === "lucane") {
    boule(g, 0.55, c, 0, 0.5, -0.1, 0.9, 0.55, 1.1, true);
    tube(g, 0.005, 0.005, 1.0, C.noir, 0, 0.8, -0.1, Math.PI / 2);
    for (const s of [-1, 1]) boule(g, 0.4, o.cStries ?? c2, s * 0.24, 0.66, -0.1, 0.12, 0.3, 1.5);          // les stries des élytres
    boule(g, 0.25, c2, 0, 0.5, 0.55, 1.1, 0.7, 0.7);
    for (const s of [-1, 1]) {
      tube(g, 0.012, 0.012, 0.22, C.noir, s * 0.1, 0.62, 0.88, 1.0, -s * 0.3);                                  // antennes en massue
      boule(g, 0.04, C.noir, s * 0.13, 0.7, 0.97, 1, 1, 1.6);
    }
    if (t === "lucane") for (const s of [-1, 1]) {
      const l = grand ? 0.7 : 0.45;
      tube(g, 0.04, 0.06, l, c2, s * 0.15, 0.55, 0.75 + l / 2, Math.PI / 2, 0, -s * 0.35);
      pointe(g, 0.04, 0.12, c2, s * 0.02, 0.55, 0.8 + l, Math.PI / 2, 0, s * 1.2);
    } else pointe(g, 0.08, grand ? 0.5 : 0.25, c2, 0, 0.75, 0.7, 0.6);
    pattes(0.3, [-0.2, 0.05, 0.3], 0.6);
    yeux(g, 0.14, 0.6, 0.75, 0.05);
  } else if (t === "coccinelle") {
    boule(g, 0.55, c, 0, 0.5, -0.05, 0.95, 0.72, 1.05, true);                                                 // le dôme rouge luisant
    tube(g, 0.006, 0.006, 1.05, C.noir, 0, 0.8, -0.05, Math.PI / 2);                                           // la fente entre les deux ailes
    for (const [px, pz] of [[0.27, 0.3], [0.31, -0.08], [0.2, -0.4], [0.12, 0.05]]) for (const s of [-1, 1]) {   // les points noirs
      const x = s * px, y = 0.5 + 0.4 * Math.sqrt(Math.max(0.02, 1 - (x / 0.52) ** 2 - ((pz + 0.05) / 0.58) ** 2));
      boule(g, 0.085, o.cPoints ?? C.noir, x, y - 0.005, pz, 1, 0.45, 1);
    }
    boule(g, 0.22, C.noir, 0, 0.44, 0.58, 1.2, 0.85, 0.8);                                                    // la tête noire
    for (const s of [-1, 1]) { boule(g, 0.06, C.creme, s * 0.14, 0.5, 0.72, 1, 1, 0.5); tube(g, 0.012, 0.012, 0.2, C.noir, s * 0.07, 0.6, 0.82, 0.9, -s * 0.4); }
    pattes(0.3, [-0.25, 0.05, 0.32], 0.55);
    yeux(g, 0.11, 0.5, 0.74, 0.04);
  } else if (t === "mante") {
    boule(g, 0.2, c, 0, 0.55, -0.35, 0.8, 0.8, 2.4);
    tube(g, 0.08, 0.1, 0.8, c, 0, 0.95, 0.2, 0.3);
    pointe(g, 0.2, 0.3, c, 0, 1.42, 0.38, Math.PI);
    for (const s of [-1, 1]) {
      tube(g, 0.05, 0.05, 0.5, c2, s * 0.15, 1.1, 0.5, 1.1).userData.p = s > 0 ? "brasG" : "brasD";
      tube(g, 0.04, 0.04, 0.45, c2, s * 0.15, 0.95, 0.72, -0.6).userData.p = s > 0 ? "brasG" : "brasD";
      for (const k of [0, 1, 2]) pic(g, 0.015, 0.1, C.noir, s * 0.15, 0.92 - k * 0.0, 0.58 + k * 0.1, 0, -1, 0.2, 4).userData.p = s > 0 ? "brasG" : "brasD";   // les épines de la patte-ravisseuse
      boule(g, 0.3, 0xeaf6ff, s * 0.12, 0.75, -0.35, 0.4, 0.06, 1.8);
      tube(g, 0.01, 0.01, 0.5, C.noir, s * 0.06, 1.65, 0.45, 0.4, -s * 0.4);
    }
    pattes(0.35, [-0.1, -0.35], 0.6);
    yeux(g, 0.13, 1.5, 0.5, 0.07, true);
  }
  g.userData.type = t;
  return g;
}


// ---------- le cheval : long cou, tête allongée, crinière, queue de crins (poulain : jambes longues et tête ronde) ----------
function cheval(o, grand, stade) {
  const g = new THREE.Group();
  const L = o.L || 1.15, H = o.H || 0.8, W = o.W || 0.62, jambe = o.jambe ?? 0.75, jl = o.jl || 0.085, hs = o.tete || 1;
  const c = o.c, c2 = o.c2 ?? c, cC = o.cCrin ?? c2, cp = o.cPattes ?? c, cS = o.cSabots ?? C.noir;
  const yCorps = jambe + H * 0.42, nk = (o.cou ?? 0.7) + (stade >= 3 ? 0.08 : 0), fier = stade >= 3 ? 1 : 0;
  boule(g, 0.5, c, 0, yCorps, 0, W, H, L * 1.3);                                   // le tronc
  boule(g, 0.4, c, 0, yCorps + H * 0.04, -L * 0.34, W * 0.98, H * 0.98, 0.95);       // la croupe ronde
  boule(g, 0.4, c, 0, yCorps + H * 0.04, L * 0.38, W * 0.95, H * 1.02, 0.85 + (stade >= 3 ? 0.08 : 0));   // le poitrail
  if (o.ventre) boule(g, 0.45, c2, 0, yCorps - H * 0.14, 0.04, W * 0.8, H * 0.7, L * 1.05);
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D"), X = px * W * 0.32, Z = pz * L * 0.4;
    tube(g, jl * 1.0, jl * 1.6, jambe + 0.1, cp, X, (jambe + 0.1) / 2, Z).userData.p = nom;
    boule(g, jl * 1.15, cS, X, 0.05, Z + 0.01, 1, 0.55, 1.2).userData.p = nom;                  // le sabot
    if (o.chaussettes) tube(g, jl * 0.85, jl * 0.95, jambe * 0.3, o.chaussettes, X, jambe * 0.17 + 0.04, Z).userData.p = nom;     // les balzanes (pattes claires)
  }
  const bx = L * 0.5, by = yCorps + H * 0.1, tx = bx + nk * 0.5, ty = by + nk * 0.95;        // le cou : monte et part vers l'avant
  lien(g, [0, by, bx - 0.05], [0, ty, tx], 0.2 * W * 1.7, 0.13, c, 9).userData.p = "tete";
  boule(g, 0.12, c, 0, ty, tx, 0.9, 1, 1).userData.p = "tete";
  const hx = tx + 0.05, hy = ty + 0.07;                                                        // l'arrière de la tête
  boule(g, 0.17 * hs, c, 0, hy, hx, 0.95, 1.05, 1.25).userData.p = "tete";
  lien(g, [0, hy - 0.02, hx + 0.06], [0, hy - 0.2 * hs, hx + 0.34 * hs], 0.17 * hs, 0.11 * hs, o.cTete ?? c, 9).userData.p = "tete";
  boule(g, 0.11 * hs, o.cMuseau ?? c2, 0, hy - 0.22 * hs, hx + 0.38 * hs, 1, 0.9, 1.1).userData.p = "tete";
  for (const s of [-1, 1]) {
    boule(g, 0.025 * hs, C.noir, s * 0.05 * hs, hy - 0.2 * hs, hx + 0.48 * hs, 0.8, 1.2, 0.8).userData.p = "tete";
    boule(g, 0.05 * hs, 0x18181c, s * 0.13 * hs, hy + 0.06 * hs, hx + 0.1 * hs, 1, 1, 1, true).userData.p = "tete";
    boule(g, 0.016 * hs, 0xffffff, s * 0.145 * hs, hy + 0.08 * hs, hx + 0.14 * hs).userData.p = "tete";
    pointe(g, 0.05 * hs, 0.2 * hs, c, s * 0.08 * hs, hy + 0.2 * hs, hx - 0.07 * hs, -0.15, -s * 0.15, 0, 6).userData.p = "tete";   // les oreilles pointues
  }
  if (o.etoile) boule(g, 0.04 * hs, C.blanc, 0, hy + 0.08 * hs, hx + 0.2 * hs, 0.9, 1.8, 0.5).userData.p = "tete";                // la tache blanche du front
  const nc = o.criniere === false ? 0 : (grand ? 8 : 6);
  for (let i = 0; i < nc; i++) {                                                               // la crinière sur le dessus du cou
    const u = i / Math.max(1, nc - 1), r = (grand ? 0.1 : 0.075) * (o.crinK || 1);
    boule(g, r * (1.15 - 0.2 * u), cC, 0.0, by + (ty - by) * (1 - u) + r * 0.9 + 0.06, (bx - 0.12) + (tx - bx + 0.0) * (1 - u) - 0.04 - r * 0.3, 0.6, 1.25, 1.35).userData.p = "tete";
  }
  boule(g, 0.09 * hs * (o.crinK || 1), cC, 0, hy + 0.16 * hs, hx + 0.05 * hs, 0.7, 1.2, 1.3).userData.p = "tete";                  // le toupet
  const kq = o.queueK || 1, yq = yCorps + H * 0.12, zq = -L * 0.62;                            // la queue de crins
  const pts = []; for (let i = 0; i <= 5; i++) { const u = i / 5; pts.push([0, yq - 0.5 * kq * u * u - 0.05 * u, zq - 0.14 * kq * Math.sin(u * 2.2) - 0.1 * u]); }
  courbe(g, pts, 0.07, 0.03, cC, 6);
  for (let i = 1; i <= 5; i++) boule(g, (0.075 + i * 0.012) * kq, cC, pts[i][0], pts[i][1] - 0.02, pts[i][2] - 0.02, 0.7, 1.25, 1.0);
  g.children.forEach(m => { if (m.position.z < zq + 0.03 && m.position.y > jambe * 0.7 && m.userData.p === undefined) m.userData.p = "queue"; });
  if (o.details && o.details.includes("taches")) for (let i = 0; i < (o.nTaches || 8); i++) boule(g, 0.07, o.cTaches ?? C.blanc, Math.sin(i * 2.2) * W * 0.4, yCorps + 0.15 + Math.cos(i * 1.7) * H * 0.25, (i / (o.nTaches || 8) - 0.5) * L * 1.1, 1, 0.5, 1);
  marquerTete(g, hy, hx, 0.18 * hs, ty - 0.05, tx - 0.05, -0.9);
  g.userData.m = { L, H, W, jambe, yCorps, yTete: hy, zTete: hx, hs: 1, yq, zq, cou: nk };
  return g;
}

// ---------- l'ours dressé sur ses pattes arrière (grand ours calme, les bras le long du corps) ----------
function oursDebout(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, br = o.cTaches ?? C.orange, P = stade >= 3 ? 1.1 : 1, hs = o.tete || 1;
  for (const s of [-1, 1]) {
    lien(g, [s * 0.3, 0.7, -0.05], [s * 0.32, 0.16, 0.02], 0.27, 0.2, c).userData.p = s > 0 ? "patteArG" : "patteArD";     // jambes épaisses
    boule(g, 0.2, c, s * 0.32, 0.12, 0.16, 1.05, 0.6, 1.7).userData.p = s > 0 ? "patteArG" : "patteArD";
    for (const dd of [-1, 0, 1]) pic(g, 0.03, 0.12, C.creme, s * 0.32 + dd * 0.08, 0.1, 0.4, 0, 0, 1, 4).userData.p = s > 0 ? "patteArG" : "patteArD";
  }
  boule(g, 0.6, c, 0, 1.0, -0.04, 1.1 * P, 1.3 * P, 0.95 * P);                                  // le corps, dressé
  boule(g, 0.45, c2, 0, 0.95, 0.24, 0.85 * P, 1.05 * P, 0.55);                                    // le ventre clair
  boule(g, 0.45, c, 0, 1.55, -0.12, 1.45 * P, 0.7, 1.1 * P);                                      // les épaules
  for (const s of [-1, 1]) {
    const nom = s > 0 ? "patteAvG" : "patteAvD";
    lien(g, [s * 0.66 * P, 1.55, -0.02], [s * 0.74 * P, 1.1, 0.22], 0.21, 0.17, c).userData.p = nom;     // les bras
    lien(g, [s * 0.74 * P, 1.1, 0.22], [s * 0.7 * P, 0.78, 0.4], 0.17, 0.15, c).userData.p = nom;
    boule(g, 0.17, c, s * 0.7 * P, 0.74, 0.43, 1, 0.9, 1.1).userData.p = nom;
    for (const dd of [-1, 0, 1]) pic(g, 0.025, 0.16, C.creme, s * 0.7 * P + dd * 0.07, 0.66, 0.54, dd * 0.12, -0.5, 1, 4).userData.p = nom;     // les griffes
  }
  const yT = 2.06 * (P > 1 ? 1.03 : 1);
  boule(g, 0.36 * hs, c, 0, yT, 0.1);
  boule(g, 0.19 * hs, o.cMuseau ?? c2, 0, yT - 0.1 * hs, 0.43 * hs, 1.0, 0.8, 1.15);
  boule(g, 0.055 * hs, C.noir, 0, yT - 0.05 * hs, 0.6 * hs, 1.3, 0.9, 1);
  yeux(g, 0.15 * hs, yT + 0.08 * hs, 0.38 * hs, 0.05 * hs);
  for (const s of [-1, 1]) { boule(g, 0.13 * hs, c, s * 0.27 * hs, yT + 0.3 * hs, 0.02, 1, 1, 0.5); boule(g, 0.07 * hs, c2, s * 0.27 * hs, yT + 0.3 * hs, 0.07, 1, 1, 0.4); }
  boule(g, 0.2, c, 0, 0.55, -0.55, 1, 1, 1);                                                      // la petite queue
  // les braises dans la fourrure : des taches qui luisent sur les épaules, le dos et la poitrine
  const nb = o.nBraises ?? (stade >= 3 ? 12 : 6);
  for (let i = 0; i < nb; i++) {
    const a = i * 2.4, x = Math.sin(a) * 0.55 * P, y = 1.05 + Math.cos(a * 0.8) * 0.55 * P + (i % 3) * 0.1, z = i % 2 ? -0.5 * P : 0.45;
    boule(g, 0.085, br, x, y, z * (0.6 + 0.4 * Math.cos(a * 0.8 + 0.5)) , 1, 1.1, 0.5, true);
  }
  if (stade >= 3) for (let i = 0; i < 7; i++) pic(g, 0.09, 0.34, o.cCrete ?? br, Math.sin(i * 1.3) * 0.45, 1.65 + Math.cos(i * 1.3) * 0.1, -0.15 - Math.abs(Math.sin(i * 1.3)) * 0.2, 0, 1, -0.4, 5);   // des mèches de braise le long des épaules
  marquerTete(g, yT, 0.1, 0.36 * hs, yT - 0.3 * hs, 0.05, -1.1);
  return g;
}

// ---------- la salamandre et le triton : corps long et bas, quatre pattes écartées, queue épaisse, taches (larve : branchies en plumes et crête) ----------
function salamandre(o, grand, stade) {
  const g = new THREE.Group();
  const c = o.c, c2 = o.c2 ?? c, K = o.corpsK || 1, larve = !!o.larve, hs = o.tete || 1;
  boule(g, 0.4 * K, c, 0, 0.34, 0, 0.85, 0.62, 1.9);                                            // le corps long
  boule(g, 0.32 * K, c2, 0, 0.26, 0.05, 0.75, 0.4, 1.7);                                         // le ventre
  boule(g, 0.3 * K * hs, c, 0, 0.38, 0.95, 1.15, 0.72, 1.05);                                     // la tête large et plate
  boule(g, 0.19 * K * hs, c, 0, 0.34, 1.2, 1.1, 0.6, 0.9);
  if (o.cGorge) boule(g, 0.2 * hs, o.cGorge, 0, 0.27, 1.08, 1.2, 0.4, 1.0);
  yeux(g, 0.19 * hs, 0.5, 1.08, (larve ? 0.085 : 0.075) * hs, true);
  boule(g, 0.03, C.noir, 0, 0.36, 1.37 * (1 + 0.1 * (hs - 1))).scale.set(1, 0.7, 0.7);
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const nom = "patte" + (pz > 0 ? "Av" : "Ar") + (px > 0 ? "G" : "D");
    lien(g, [px * 0.36, 0.3, pz * 0.42], [px * 0.56, 0.13, pz * 0.5], 0.08 * K, 0.065, c).userData.p = nom;
    boule(g, 0.075, c, px * 0.58, 0.05, pz * 0.5 + 0.06, 1.1, 0.5, 1.5).userData.p = nom;
  }
  const nq = grand ? 9 : 8, qk = o.queueK || 1;
  for (let i = 0; i < nq; i++) boule(g, (0.22 - i * 0.02) * K, c, Math.sin(i * 0.55) * 0.14, 0.3 - i * 0.012, -0.85 - i * 0.23 * qk, 0.65, 0.95, 1.4);   // la queue épaisse, aplatie sur les côtés
  if (larve) {                                                                                  // les branchies en plumes et la crête sur le dos et la queue
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) pic(g, 0.025, 0.3, o.cBranchies ?? C.rouge, s * 0.25, 0.42 + k * 0.07, 0.78, s * 1, 0.55 + k * 0.45, -0.1, 4).userData.p = "tete";
    for (let i = 0; i < 9; i++) boule(g, 0.13, o.cCrete ?? c2, 0, 0.62 - i * 0.012, 0.5 - i * 0.28, 0.35, 1.0, 1.6);
  }
  if (o.cTaches) {
    const n = o.nTaches || (grand ? 12 : 8), rt = (o.rTaches ?? 0.085) * (grand ? 1.15 : 1);
    for (let i = 0; i < n; i++) {                                                               // les taches sur le dos et la queue
      const z = 0.65 - (i / n) * 2.3, x = (i % 2 ? 1 : -1) * 0.14 * (0.5 + (i % 3) * 0.35) * (z < -0.7 ? 0.5 : 1);
      const yTop = z > -0.78 ? 0.34 + 0.248 * K * Math.sqrt(Math.max(0, 1 - (x / (0.34 * K)) ** 2 - (z / (0.76 * K)) ** 2)) : 0.3 - Math.max(0, -z - 0.85) * 0.05 + 0.2 * Math.max(0, 1 - (-z - 0.85) * 0.5) * 0.6;
      boule(g, rt * (z < -0.8 ? 0.8 : 1), o.cTaches, x, yTop, z, 1.2, 0.35, 1.2, !!o.tachesBrillantes);
    }
  }
  marquerTete(g, 0.4, 0.95, 0.3, 0.3, 0.6, -0.4);
  return g;
}


// ---------- chaque famille : sa forme et ses couleurs (petite créature) ----------
// ["forme", options] ; un troisième élément (optionnel) donne une autre forme pour la grande créature.
// GRAND_PLUS : ce qui change pour la grande (couleurs, détails en plus), ajouté aux options de la petite.
const ESPECES = {
  // Feu
  Tisonnet: ["quadrupede", { c: C.roux, c2: C.creme, L: 1, H: 0.75, W: 0.7, jambe: 0.4, museau: 1.6, oreilles: "pointues", cOreilles: C.roux, queue: "touffue", cQueue: C.rouge, boutQueue: C.orange, details: ["criniereGrand"], cCriniere: C.rouge }],
  Cendrillot: ["quadrupede", { c: C.grisFonce, c2: C.grisClair, L: 1.1, H: 0.95, W: 1, jambe: 0.35, jl: 0.16, oreilles: "rondes", queue: "courte", ventre: true, details: ["griffes"], griffes: true }],
  Flamichon: ["lezard", { c: C.rouge, c2: C.orange, crete: C.orange, collerette: C.orange, cCollerette: C.jaune }],
  Braisille: ["crabe", { c: C.rouge, c2: C.orange, braises: true }],
  Bouillote: ["escargot", { c: C.rouge, c3: C.orange, c2: C.grisFonce, fumee: true }],
  Lumignon: ["insecte", { type: "chenille", c: C.orange, c2: C.jaune }, { type: "phalene", c: C.orange, c2: C.brun, c3: C.rouge, points: C.jaune }],
  Fumichat: ["quadrupede", { c: C.roux, c2: C.creme, L: 0.95, H: 0.65, W: 0.65, jambe: 0.42, tete: 1.08, museau: 0.35, oreilles: "pointues", queue: "longue" }],
  Crépitin: ["insecte", { type: "grillon", c: C.rouge, c2: C.brun }],
  Pétardou: ["quadrupede", { c: C.roux, c2: C.brun, L: 1.1, H: 0.85, W: 0.85, jambe: 0.35, museau: 1.1, groin: true, oreilles: "pointues", queue: "fine", sabots: true, details: ["rayuresBebe"] }],
  Soufrelin: ["grenouille", { c: C.jaune, c2: C.creme, boutons: C.orange }],
  // Eau
  Ondrel: ["tetard", { c: C.bleu, c2: C.bleuClair }, ["poisson", { c: C.bleu, c2: C.bleuClair, cNageoires: C.turquoise, voiles: true }]],
  Gouttelune: ["meduse", { c: C.bleuClair, c2: C.blanc }],
  Clapotin: ["grenouille", { c: C.vert, c2: C.vertClair }],
  Coquillou: ["crabe", { c: C.orange, c2: C.creme, bernard: true, coquille: C.bleuClair }, ["crabe", { c: C.blanc, c2: C.rose, cPinces: C.bleuClair, perles: 0xf4eaff }]],
  Loutrin: ["quadrupede", { c: C.brun, c2: C.beige, L: 1.4, H: 0.6, W: 0.6, jambe: 0.25, museau: 0.6, oreilles: "petites", queue: "longue", ventre: true }],
  Bulleau: ["poisson", { forme: "globe", c: C.bleuClair, c2: C.creme, event: true }],
  Ruisselot: ["anguille", { c: C.bleu, c2: C.turquoise }],
  Perlin: ["hippocampe", { c: C.turquoise, c2: C.blanc }],
  Castorin: ["quadrupede", { c: C.brun, c2: C.brunClair, L: 1.1, H: 0.8, W: 0.85, jambe: 0.25, museau: 0.6, oreilles: "petites", queue: "plate", cQueue: C.grisFonce, details: ["dents"], cDents: C.orange }],
  Embrunet: ["poisson", { c: C.bleuFonce, c2: C.blanc, ailes: true, cNageoires: C.bleuClair }],
  // Plante
  Pousselin: ["quadrupede", { c: C.brunClair, c2: C.creme, L: 1, H: 0.7, W: 0.6, jambe: 0.6, cou: 0.3, museau: 1, oreilles: "pointues", queue: "courte", details: ["taches"], cTaches: C.vertClair, sabots: true }],
  Moussinet: ["paresseux", { c: C.vert, c2: C.beige, cVisage: C.beige, cFeuilles: C.vertFonce }],
  Lierrot: ["lezard", { c: C.vert, c2: C.vertClair, queueEnroulee: true, casque: true, cFeuilles: C.vertFonce, grosYeux: true, tourelles: true }],
  Glandinet: ["quadrupede", { c: 0x8a5a3a, c2: C.brunClair, L: 1.1, H: 0.85, W: 0.7, jambe: 0.7, cou: 0.25, museau: 1.3, tete: 1.05, teteP: 1.15, oreilles: "pointues", queue: "courte", sabots: true, details: ["bosseElan", "nezElan", "barbe", "boisPlats"], cBois: C.brun }],
  Pétalia: ["oiseau", { c: C.vert, c2: C.rose, cTete: C.vert, bec: "fin", cBec: C.noir, queue: "fourchue", cQueue: C.rose, jambe: 0.15, fleurs: C.rose }],
  Ronciel: ["assis", { c: C.grisClair, c2: C.blanc, oreilles: "koala", cOrInt: C.vertClair, nezK: 1.5, cFeuilles: C.vert }],
  Trèflet: ["quadrupede", { c: C.beige, c2: C.blanc, L: 0.9, H: 0.75, W: 0.7, jambe: 0.3, museau: 0.5, oreilles: "longues", cOreilles: C.vert, queue: "pompon", cQueue: C.blanc, details: ["lapin"] }],
  Cactinet: ["tortue", { c: C.vert, c2: C.sable, piquants: C.creme }],
  Nénuphin: ["grenouille", { c: C.vert, c2: C.vertClair, nenuphar: true }, ["tortue", { c: C.vertFonce, c2: C.vert, lotus: true }]],
  Pollinou: ["insecte", { type: "abeille", c: C.jaune, c2: C.noir }],
  // Pierre
  Galetou: ["tortue", { c: C.gris, c2: C.grisClair, hexagones: C.grisFonce }, ["tortue", { c: C.grisFonce, c2: C.gris, rochers: C.gris }]],
  Quartzou: ["herisson", { c: C.gris, c2: C.beige, cPiquants: C.blanc }],
  Graviot: ["quadrupede", { c: C.gris, c2: C.grisClair, L: 1.1, H: 0.85, W: 1, jambe: 0.15, jl: 0.17, museau: 0.3, tete: 1.05, teteL: 1.25, teteH: 0.82, nez: 1.9, oreilles: "petites", queue: "aucune", griffes: true }],
  Silexin: ["lezard", { c: C.gris, c2: C.grisClair, crete: C.grisFonce }],
  Ardoison: ["tatou", { c: C.grisFonce, c2: C.gris, c3: 0x6a6d73 }],
  Fossilou: ["nautile", { c: C.beige, c2: C.terre }],
  Grenatin: ["oiseau", { c: C.rouge, c2: C.orange, cTete: C.bleuFonce, bec: "long", cBec: C.noir, jambe: 0.15, queue: "courte" }],
  Marmottin: ["marmotte", { c: C.brunClair, c2: C.beige }],
  Marbrette: ["quadrupede", { c: C.grisClair, c2: C.blanc, L: 1.05, H: 0.7, W: 0.7, jambe: 0.5, tete: 1.05, museau: 0.6, oreilles: "rondes", queue: "pompon", cQueue: C.grisFonce, details: ["taches"], cTaches: C.gris, rTaches: 0.05 }],
  Basaltin: ["quadrupede", { c: C.grisFonce, c2: C.gris, L: 1, H: 0.75, W: 0.7, jambe: 0.6, museau: 1.2, oreilles: "pointues", queue: "courte", sabots: true, details: ["cornesChevre", "barbe"], cCornes: C.gris }],
  // Terre
  Mottinet: ["quadrupede", { c: C.brun, c2: C.rose, cMuseau: C.rose, L: 1, H: 0.8, W: 0.9, jambe: 0.15, museau: 1.2, oreilles: "aucune", queue: "courte", tete: 0.9, details: ["pelles"], cPelles: C.rose }],
  Suricou: ["suricate", { c: C.sable, c2: C.beige, cMuseau: C.beige }],
  Lapiterre: ["quadrupede", { c: C.terre, c2: C.creme, L: 0.95, H: 0.8, W: 0.75, jambe: 0.3, museau: 0.5, oreilles: "longues", queue: "pompon", cQueue: C.creme, details: ["lapin"] }],
  Sabloux: ["quadrupede", { c: C.sable, c2: C.creme, L: 0.9, H: 0.7, W: 0.6, jambe: 0.45, museau: 1.4, oreilles: "immenses", cOreilles: C.sable, queue: "touffue", boutQueue: C.noir }],
  Argilou: ["pangolin", { c: C.terre, c2: C.brunClair, cEcailles: 0xb8814a }],
  Creusot: ["quadrupede", { c: 0x66696f, c2: C.blanc, cTete: C.blanc, L: 1.15, H: 0.7, W: 0.9, jambe: 0.22, museau: 1.1, oreilles: "petites", cOreilles: C.blanc, queue: "courte", details: ["rayuresBlaireau"], griffes: true }],
  Boueton: ["quadrupede", { c: C.rose, c2: C.brun, cMuseau: 0xe58aa5, L: 1.1, H: 0.85, W: 0.85, jambe: 0.3, museau: 0.6, groin: true, oreilles: "pointues", queue: "fine", sabots: true }, ["quadrupede", { c: 0x8a7a86, c2: 0x9a8a92, cMuseau: 0x8d7a84, L: 1.5, H: 1.1, W: 1.25, jambe: 0.25, jl: 0.22, museau: 0.8, tete: 1.25, oreilles: "petites", queue: "courte", hippo: true }]],
  Fourmigal: ["insecte", { type: "fourmi", c: C.brun, c2: C.terre }],
  Steppon: ["quadrupede", { c: C.brun, c2: C.brunClair, L: 1.2, H: 0.95, W: 0.85, jambe: 0.55, museau: 0.9, oreilles: "pointues", queue: "fine", sabots: true }, ["quadrupede", { c: C.brun, c2: BRUN_SOMBRE, L: 1.5, H: 1.15, W: 1.05, jambe: 0.5, jl: 0.15, museau: 0.8, tete: 1.2, oreilles: "petites", queue: "fine", sabots: true, details: ["bosse", "cornesBœuf", "barbe", "criniereGrand"], cBosse: BRUN_SOMBRE, cCornes: C.noir, cCriniere: BRUN_SOMBRE, criniereK: 1.2 }]],
  Séismot: ["quadrupede", { c: C.gris, c2: C.grisClair, L: 1.3, H: 1.15, W: 1.1, jambe: 0.5, jl: 0.2, museau: 0.4, tete: 1.3, oreilles: "elephant", queue: "fine", details: ["trompe"] }],
  // Air
  Brisette: ["oiseau", { rond: true, c: C.bleuClair, c2: C.blanc, bec: "court", cBec: C.orange, jambe: 0.15 }, ["oiseau", { c: C.brun, c2: C.creme, cTete: C.grisFonce, bec: "crochu", cBec: C.jaune, cPattes: C.jaune, grandesAiles: true, queue: "longue", masqueBlanc: false }]],
  Nuageon: ["quadrupede", { c: C.grisClair, c2: C.blanc, cMuseau: C.grisClair, L: 1, H: 0.85, W: 0.85, jambe: 0.4, museau: 0.6, oreilles: "tombantes", queue: "courte", details: ["laine"], sabots: true }],
  Zéphyrin: ["oiseau", { c: C.grisFonce, c2: C.blanc, bec: "court", cBec: C.noir, jambe: 0.1, queue: "fourchue", grandesAiles: true, ailesOuvertes: true }],
  Tourbillot: ["singe", { type: "gibbon", c: C.brunClair, c2: C.beige, cVisage: C.noir, cAnneau: C.creme }],
  Voletin: ["quadrupede", { c: C.gris, c2: C.creme, L: 0.85, H: 0.6, W: 0.55, jambe: 0.25, museau: 0.5, tete: 1.05, grosYeux: true, oreilles: "rondes", queue: "touffue", details: ["membrane"], cMembrane: C.creme }],
  Siffloton: ["oiseau", { rond: true, c: C.brunClair, c2: C.creme, bec: "court", cBec: C.jaune }, ["oiseau", { c: C.brun, c2: C.brun, cTete: C.blanc, bec: "crochu", cBec: C.jaune, cPattes: C.jaune, grandesAiles: true, queue: "eventail", cQueue: C.blanc }]],
  Libellair: ["insecte", { type: "libellule", c: C.turquoise, c2: C.bleu }],
  Mouettin: ["oiseau", { c: C.blanc, c2: C.blanc, cAiles: C.grisClair, bec: "court", cBec: C.jaune, cPattes: C.orange, grandesAiles: true, bandesAiles: C.grisFonce }],
  Cigognot: ["oiseau", { c: C.blanc, c2: C.blanc, cAiles: C.noir, cou: 0.3, jambe: 0.55, bec: "long", cBec: C.rouge, cPattes: C.rouge }],
  Chouettin: ["oiseau", { rond: true, c: C.brunClair, c2: C.creme, bec: "crochu", cBec: C.grisFonce, grosYeux: true, aigrettes: true, cPattes: C.beige, jambe: 0.1, disque: true }],
  // Électrique
  Étincelou: ["quadrupede", { c: C.grisClair, c2: C.jaune, L: 1.05, H: 0.75, W: 0.7, jambe: 0.5, museau: 1.5, oreilles: "pointues", queue: "touffue", cQueue: C.jaune, details: ["criniereGrand"], cCriniere: C.jaune }],
  Voltinet: ["quadrupede", { c: C.jaune, c2: C.creme, L: 1, H: 0.75, W: 0.7, jambe: 0.6, museau: 1.2, oreilles: "pointues", queue: "courte", sabots: true, details: ["cornesChevre", "barbe"], cCornes: C.or }],
  Ampérin: ["anguille", { c: C.jaune, c2: C.grisFonce }],
  Voltilume: ["insecte", { type: "luciole", c: C.jaune, c2: C.grisFonce }],
  Statinou: ["quadrupede", { c: C.creme, c2: C.jaune, cMuseau: C.creme, L: 1, H: 0.85, W: 0.85, jambe: 0.4, museau: 0.6, oreilles: "tombantes", queue: "courte", details: ["laine"], cLaine: C.jaune, sabots: true }],
  Grésillon: ["herisson", { c: C.brun, c2: C.creme, longs: true, cPiquants: C.jaune, cBouts: C.brun, cOreilles: C.brun }],
  Tonnerin: ["tortue", { c: C.jaune, c2: C.grisClair, hexagones: C.or, nuage: true }],
  Éclairot: ["quadrupede", { c: C.jaune, c2: C.creme, L: 1.25, H: 0.58, W: 0.55, jambe: 0.65, museau: 0.6, tete: 0.8, oreilles: "petites", queue: "longue", details: ["taches", "larmes"], nTaches: 18, rTaches: 0.07 }],
  Dynamou: ["insecte", { type: "scarabee", c: C.or, c2: C.grisFonce }],
  Zigzou: ["quadrupede", { c: C.jaune, c2: C.creme, L: 1.5, H: 0.55, W: 0.55, jambe: 0.25, museau: 0.8, oreilles: "rondes", queue: "touffue", boutQueue: C.noir, details: ["rayureTete", "masque"] }],
  // Métal
  Boulonnet: ["quadrupede", { c: C.acier, c2: C.grisClair, L: 1.3, H: 1, W: 1, jambe: 0.45, jl: 0.18, museau: 1.2, tete: 1.1, oreilles: "petites", queue: "fine", sabots: true, details: ["corneNez", "plaques"], cPlaques: C.gris, cCornes: C.grisClair }],
  Lucanin: ["insecte", { type: "lucane", c: C.acier, c2: C.grisFonce }],
  Ferrolin: ["quadrupede", { c: C.acier, c2: C.grisClair, L: 1.05, H: 0.8, W: 0.75, jambe: 0.5, museau: 1.5, oreilles: "pointues", queue: "touffue", details: ["criniereGrand", "dents"], cCriniere: C.grisFonce }],
  Cuivrot: ["quadrupede", { c: C.cuivre, c2: C.creme, L: 0.95, H: 0.7, W: 0.7, jambe: 0.55, museau: 0.5, tete: 1.05, oreilles: "pointues", pinceaux: true, queue: "courte", details: ["taches", "joues"], cTaches: C.brun, rTaches: 0.045, cJoues: C.creme }],
  Lamelot: ["insecte", { type: "mante", c: C.acier, c2: C.grisClair }],
  Aimantin: ["quadrupede", { c: C.acier, c2: C.blanc, L: 1, H: 0.75, W: 0.7, jambe: 0.45, museau: 1.1, oreilles: "tombantes", cOreilles: C.grisFonce, queue: "courbe", details: ["collier"], cCollier: C.rouge }],
  Clochin: ["oiseau", { rond: true, c: C.blanc, c2: C.grisClair, bec: "court", cBec: C.noir, cloche: true, cPattes: C.grisFonce }],
  Étainot: ["singe", { type: "gorille", c: C.grisFonce, c2: C.gris, cVisage: C.grisFonce, cGris: C.acier }],
  Chromel: ["lezard", { c: C.acier, c2: C.grisClair, rayures: C.grisFonce }],
  Picoron: ["oiseau", { c: C.noir, c2: C.blanc, cTete: C.acier, bec: "fort", cBec: C.acier, crete: C.rouge, queue: "longue", bandesAiles: C.blanc }],
  // Glace
  Givrou: ["phoque", { c: C.blanc, c2: C.creme }, ["phoque", { c: C.grisClair, c2: C.blanc, moustaches: C.glace }]],
  Flocounet: ["insecte", { type: "papillon", c: C.blanc, c2: C.grisClair, c3: C.glace, points: C.bleuClair }],
  Glaçonnet: ["manchot", { c: C.grisFonce, c2: C.blanc, cTete: C.noir, cJoue: C.blanc }],
  Musquet: ["quadrupede", { c: C.brun, c2: BRUN_SOMBRE, L: 1.15, H: 0.95, W: 0.95, jambe: 0.4, museau: 0.8, oreilles: "petites", queue: "courte", sabots: true, details: ["cornesBœuf", "laine", "jupe"], cLaine: 0x5a4030, cJupe: 0x5a4030, cCornes: C.creme }],
  Morsinet: ["phoque", { c: C.brunClair, c2: C.rose, defenses: true }],
  Neigeron: ["quadrupede", { c: C.blanc, c2: C.glace, L: 1, H: 0.75, W: 0.7, jambe: 0.4, museau: 1.3, oreilles: "courtes", queue: "touffue", cQueue: C.blanc, details: ["criniereGrand"], cCriniere: C.glace }],
  Stalactin: ["crabe", { c: C.bleuClair, c2: C.blanc, stalactites: true }],
  Hermelin: ["quadrupede", { c: C.blanc, c2: C.creme, L: 1.5, H: 0.55, W: 0.5, jambe: 0.25, museau: 0.7, oreilles: "rondes", queue: "longue", details: ["bouteQueue"] }],
  Polarin: ["quadrupede", { c: C.blanc, c2: C.creme, L: 1.2, H: 1, W: 1, jambe: 0.4, jl: 0.18, museau: 1.3, tete: 0.9, oreilles: "petites", queue: "courte", griffes: true }],
  Cristigel: ["raie", { c: C.bleuClair, c2: C.blanc, reflets: [C.vertClair, C.violet, C.turquoise] }],
  // les 8 rares à deux éléments (adultes d'emblée : pas de grande forme)
  Narvalgel: ["poisson", { baleine: true, narval: true, c: 0xe4e9ee, c2: C.blanc, c3: 0x7d8791 }],
  Dromafeu: ["quadrupede", { c: 0xc98a4b, c2: 0xe3c08a, cMuseau: 0xe3c08a, L: 1.5, H: 0.95, W: 0.8, jambe: 0.85, jl: 0.12, cou: 1.2, couS: true, museauLong: true, oreilles: "aucune", queue: "fine", cQueue: 0xa56d38, cPieds: 0xb9825a, details: ["bosseHaute"], cBosse: 0xc98a4b }],
  Perrovert: ["oiseau", { c: C.vert, c2: C.jaune, cTete: C.jaune, cAiles: C.vertFonce, bandesAiles: C.jaune, bec: "crochu", cBec: C.grisFonce, queue: "fourchue", cQueue: C.vertFonce, cPattes: C.grisFonce, jambe: 0.25, tete: 1.15 }],
  Cocrabe: ["crabe", { c: 0x5f7684, c2: 0x8fa1ad, cPinces: 0x4f6573, cBosses: 0x8fa1ad, echelle: 1.7, pincesK: 1.5 }],
  Torpillard: ["raie", { ronde: true, c: 0x7a5a3a, c2: 0xb99a6a, taches: C.jaune }],
  Harfangel: ["oiseau", { rond: true, c: C.blanc, c2: C.blanc, cAiles: C.blanc, bec: "crochu", cBec: C.noir, grosYeux: false, yeuxJaunes: true, cPattes: C.blanc, jambe: 0.1, tete: 1.1, disque: true, cDisque: C.blanc }],
  Fourmilin: ["quadrupede", { c: 0x8a7d70, c2: 0xb5aa9c, cMuseau: 0x8a7d70, L: 1.5, H: 0.8, W: 0.75, jambe: 0.45, jl: 0.14, museau: 5, tete: 0.8, oreilles: "petites", queue: "touffue", queueK: 2.2, cQueue: 0x6e6258, griffes: true, cPattes: 0x6e6258, details: ["bande"] }],
  Milabrase: ["oiseau", { c: 0x8a4e2b, c2: C.roux, cTete: 0xb08a68, cAiles: 0x6b3d22, ailesOuvertes: true, aileK: 1.5, bec: "crochu", cBec: C.grisFonce, cPattes: C.jaune, queue: "fourchue", cQueue: 0x6b3d22, jambe: 0.2 }],
};

// ce qui change pour la grande forme (couleurs et détails en plus, posture plus fière)
const GRAND_PLUS = {
  Tisonnet: { criniereK: 1.3, details: ["criniereGrand"] },
  Cendrillot: { details: ["griffes", "taches", "bosse"], cTaches: C.orange, rTaches: 0.08, nTaches: 10, tachesBrillantes: true, cBosse: C.grisFonce, c: 0x5f6064 },
  Flamichon: { dosBraise: C.orange, crete: C.orange },
  Bouillote: { c: 0x4a4440, c3: 0x6a4a3a, roche: 0x3a3634 },
  Fumichat: { c: 0x3a2d30, c2: 0x55464a, cTaches: C.orange, details: ["taches"], nTaches: 22, rTaches: 0.055, tachesBrillantes: true, L: 1.2, H: 0.7, jambe: 0.5, tete: 0.95, museau: 0.5 },
  Crépitin: { criquet: true },
  Pétardou: { details: ["defensesSanglier", "poilsHerisses"], cPoils: C.brun, cDefenses: C.rouge, L: 1.25 },
  Soufrelin: { c: 0xe6b92c },
  Gouttelune: { c: 0xb4e2f8 },
  Clapotin: { c: 0x6f7a3c, c2: 0xb5b06a, boutons: 0x4c5a2a },
  Bulleau: { baleine: true, c: 0x4a86c8, c2: C.creme },
  Castorin: { L: 1.25, H: 0.9 },
  Pousselin: { details: ["taches", "boisCerf"], feuillesBois: C.vert, cBois: C.brun, c: 0xa87c48 },
  Glandinet: { c: 0x6a4328, c2: 0x8a5a3a, feuillesBois: C.vert, cBois: C.brun, L: 1.2, jambe: 0.75 },
  Moussinet: { cFeuilles: C.vertFonce },
  Trèflet: { jambe: 0.45, L: 1.05, H: 0.7, c: C.brunClair, c2: C.creme },
  Pollinou: { c: C.or },
  Quartzou: { cBouts: C.acier },
  Graviot: { details: ["rochersDos"], cRochers: C.grisFonce, griffes: true },
  Silexin: { crete: C.grisFonce, gorge: C.grisClair },
  Ardoison: { c: 0x45484d },
  Fossilou: { c: C.grisClair, c2: C.gris, cRoche: C.grisFonce, cCorps: 0xb87a5a },
  Grenatin: { crete: C.rouge },
  Marmottin: { c: 0x9a7e60, c2: C.beige, cCape: 0x7d684e },
  Marbrette: { details: ["criniereGrand"], cCriniere: C.gris, criniereK: 1.35, L: 1.2, H: 0.85, W: 0.85, jambe: 0.55 },
  Basaltin: { cCornes: C.beige },
  Mottinet: { cPelles: C.rose },
  Lapiterre: { jambe: 0.45, L: 1.05, H: 0.7, c: C.brunClair },
  Argilou: { cEcailles: 0xa87040 },
  Fourmigal: { c: 0x5a3c26, c2: C.cuivre },
  Séismot: { details: ["trompe", "defensesElephant"] },
  Nuageon: { details: ["laine", "cornesBelier"], cCornes: 0xcdb98a },
  Tourbillot: { c: 0x8a6a42 },
  Cigognot: { jambe: 1.0, cou: 0.65 },
  Chouettin: { c: C.brun, moucheture: C.creme },
  Étincelou: { details: ["criniereGrand", "poilsHerisses"], cPoils: C.jaune, cCriniere: C.jaune },
  Statinou: { details: ["laine", "cornesBelier"], cCornes: C.or },
  Éclairot: { nTaches: 30 },
  Boulonnet: { cCornes: C.acier },
  Aimantin: { L: 1.15, H: 0.85, jambe: 0.55 },
  Glaçonnet: { c: C.noir, cTete: C.noir, cJoue: null },
  Polarin: { details: ["bosse"], cBosse: C.blanc, jl: 0.2 },
};
const FORMES = { quadrupede, debout, oiseau, poisson, anguille, meduse, raie, hippocampe, tetard, nautile, phoque, lezard, grenouille, tortue, escargot, crabe, insecte, assis, paresseux, singe, suricate, manchot, tatou, herisson, pangolin, marmotte, cheval, oursDebout, salamandre };

// une autre couleur naturelle pour la couleur principale (couleur rare)
const TEINTES_RARES = new Map([
  [C.roux, 0x3a2e30], [C.rouge, 0xe8a24a], [C.orange, 0xe9cf55], [C.jaune, 0xf3ecd0], [C.or, 0xf0e2b8], [C.creme, 0xf4f6f8],
  [C.blanc, 0xe9d6a8], [C.gris, 0x3c3c42], [C.grisClair, 0xf2f4f6], [C.grisFonce, 0x9a9aa2], [C.acier, 0xc5a878], [C.noir, 0x7a4a34],
  [C.brun, 0xe0d0a8], [C.brunClair, 0x5c3a28], [C.terre, 0xe5d29a], [C.sable, 0xf3e6c8], [C.vert, 0xe3c63a], [C.vertFonce, 0x7a8a2a],
  [C.vertClair, 0xf0e890], [C.bleu, 0x3ab8b0], [C.bleuClair, 0xf0c0d0], [C.bleuFonce, 0x7a56b0], [C.rose, 0xf4f6f8], [C.violet, 0x3a86d8],
  [C.cuivre, 0x4a3a34], [C.glace, 0xf4f6f8], [C.turquoise, 0xf0a14a], [C.beige, 0xf4f6f8], [BRUN_SOMBRE, 0xc8a070],
]);
function recolorer(g, hex, voulue) {
  let neuf = typeof voulue === "number" ? voulue : TEINTES_RARES.get(hex);
  if (neuf === undefined) { const col = new THREE.Color(hex); col.offsetHSL(0.35, 0, 0.05); neuf = col.getHex(); }
  g.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.getHex() === hex) { m.material = m.material.clone(); m.material.color.setHex(neuf); } });
}

// les accessoires : "noeud", "foulard", "chapeau", "collier de fleurs" (et aussi bandeau, clochette, couronne de feuilles),
// posés d'après le repère de tête laissé par la forme. Les noms de regles.js (« petit-chapeau », « collier-fleurs »…) marchent aussi.
function poserAccessoire(g, nom, couleur) {
  const k = String(nom).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[-_]/g, " ").replace(/œ/g, "oe").trim();
  let t = g.userData.tete;
  if (!t) {
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g);
    t = { y: b.max.y - 0.3, z: b.max.z * 0.5, r: 0.3, cy: b.max.y - 0.55, cz: b.max.z * 0.2, axe: -0.8 };
  }
  const r = t.r, a = new THREE.Group();
  const anneau = () => { a.position.set(0, t.cy, t.cz); a.rotation.x = t.axe; };       // un anneau autour du cou
  if (k === "noeud" || k === "noeud rose") {
    a.position.set(r * 0.5, t.y + r * 0.9, t.z + r * 0.05);
    const col = couleur ?? 0xe0507a;
    boule(a, r * 0.2, col, 0, 0, 0, 1, 0.9, 0.9);
    for (const s of [-1, 1]) boule(a, r * 0.28, col, s * r * 0.32, 0, 0, 1.15, 0.85, 0.45).rotation.z = s * 0.4;
  } else if (k === "chapeau" || k === "petit chapeau") {
    a.position.set(0, t.y + r * 0.82, t.z - r * 0.05); a.rotation.x = -0.12;
    tube(a, r * 1.0, r * 1.0, r * 0.07, couleur ?? 0xd8bd84, 0, 0, 0);
    tube(a, r * 0.58, r * 0.64, r * 0.5, couleur ?? 0xe0c88c, 0, r * 0.27, 0);
    tube(a, r * 0.66, r * 0.66, r * 0.12, 0xc9452f, 0, r * 0.1, 0);
  } else if (k === "foulard") {
    anneau();
    const col = couleur ?? 0xd9453f;
    a.add(_m(new THREE.TorusGeometry(r * 0.95, r * 0.2, 8, 18), col));
    boule(a, r * 0.2, col, r * 0.15, -r * 0.95, 0);
    for (const s of [-1, 1]) pointe(a, r * 0.13, r * 0.55, col, r * 0.15 + s * r * 0.1, -r * 1.3, 0, 0, s * 0.25, 0, 4).rotation.x = Math.PI;
  } else if (k === "collier de fleurs" || k === "collier fleurs") {
    anneau();
    const cols = [0xf0a0b8, 0xf0c93a, 0xf4f6f8, 0xe8873a];
    for (let i = 0; i < 10; i++) {
      const an = i / 10 * Math.PI * 2;
      boule(a, r * 0.2, cols[i % 4], Math.cos(an) * r * 0.97, Math.sin(an) * r * 0.97, 0);
      const an2 = an + Math.PI / 10;
      boule(a, r * 0.1, C.vertFonce, Math.cos(an2) * r * 0.97, Math.sin(an2) * r * 0.97, 0, 1.3, 0.7, 0.8);
    }
  } else if (k === "clochette") {
    anneau();
    a.add(_m(new THREE.TorusGeometry(r * 0.95, r * 0.07, 6, 18), 0xb03a3a));
    boule(a, r * 0.22, couleur ?? 0xe2b23a, r * 0.1, -r * 1.0, r * 0.05, 1, 1, 1, true);
  } else if (k === "bandeau") {
    a.position.set(0, t.y + r * 0.45, t.z - r * 0.05); a.rotation.x = 0.35;
    a.add(_m(new THREE.TorusGeometry(r * 0.88, r * 0.08, 6, 18), couleur ?? 0x3a86d8));
  } else if (k === "couronne de feuilles" || k === "couronne feuilles") {
    a.position.set(0, t.y + r * 0.5, t.z - r * 0.05); a.rotation.x = 0.3;
    for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2; boule(a, r * 0.16, couleur ?? 0x4fae46, Math.cos(an) * r * 0.88, Math.sin(an) * r * 0.88, 0, 1.4, 0.7, 0.6); }
  } else return;
  g.add(a);
}

// ---------- l'animation : les pièces mobiles ----------
// À la fin de modele(), les pièces d'une créature sont regroupées en sous-groupes nommés, chacun avec son pivot
// (tete, queue, patteAvG…, aileG…, nageoireG…, tentacules, segN…, corps). Au repos tout est à sa place d'origine :
// le modèle est identique à celui d'avant l'animation. Les règles ci-dessous disent, forme par forme, quelle pièce va où.
// Les tests de position se font dans le repère du modèle non mis à l'échelle (x : gauche +, y : haut, z : devant).
function _anExt(m) {                          // taille approximative d'une pièce (rayon ou demi-hauteur, fois l'échelle)
  const p = m.geometry.parameters, k = Math.max(m.scale.x, m.scale.y, m.scale.z);
  if (!p) return 0.2;
  return Math.max((p.height || 0) / 2, p.radiusTop || 0, p.radiusBottom || 0, p.radius || 0) * k;
}
const _anCote = (x) => x > 0 ? "G" : "D";
function _anPattesquad(p, ax, ay, azAv, azAr) {      // pivots des quatre pattes : x = ±ax, hauteur ay, z devant / derrière
  for (const sx of [-1, 1]) { p["patteAv" + _anCote(sx)] = [sx * ax, ay, azAv]; p["patteAr" + _anCote(sx)] = [sx * ax, ay, azAr]; }
  return p;
}
const _anQuatre = (z, x, e) => "patte" + (z > 0 ? "Av" : "Ar") + _anCote(x);
const ANIM = {
  quadrupede(o, grand, g) {
    const u = g.userData.m, J = u.jambe, L = u.L, r = 0.32 * u.hs, zq = u.zq, zt = u.zTete;
    const p = _anPattesquad({ tete: [0, u.yCorps + 0.12 * u.H, 0.45 * L], queue: [0, u.yq, zq + 0.06] }, u.W * 0.28, J + 0.1, L * 0.42, -L * 0.42);
    return { mode: "quad", p, vol: { amp: 0.25, pend: false, vite: 6 }, c(m, x, y, z, e) {
      if (y < J * 0.6 + 0.1 && Math.abs(z) < L * 0.62 && e < 0.35) return _anQuatre(z, x, e);
      if (z <= zq + 0.02) return "queue";
      if (z > zt - 0.55 * r && e < 2.1 * r && Math.abs(x) < 3.2 * r) return "tete";
      return null;
    } };
  },
  assis(o, grand) {
    const p = { tete: [0, 1.4, 0.05], queue: [0, 0.3, -0.5] };
    for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.3, 0.4, 0.2]; p["patteAv" + _anCote(sx)] = [sx * 0.4, 1.1, 0.1]; }
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y < 0.4 && e < 0.3 && Math.abs(x) > 0.1) return "patteAr" + _anCote(x);
      if (y > 1.4) return "tete";
      if (y > 0.65 && y < 1.3 && Math.abs(x) > 0.3 && z > 0.05 && e < 0.3) return "patteAv" + _anCote(x);
      if (z < -0.5) return "queue";
      return null;
    } };
  },
  marmotte(o, grand) {
    const K = grand ? 1.08 : 1, p = { tete: [0, 1.55 * K, 0.1], queue: [0, 0.34, -0.4] };
    for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.27, 0.45, 0]; p["patteAv" + _anCote(sx)] = [sx * 0.33, 1.3 * K, 0.04]; }
    return { mode: "bipede", p, c(m, x, y, z, e) {
      if (y < 0.45 && Math.abs(x) > 0.1) return "patteAr" + _anCote(x);
      if (y > 1.6 * K) return "tete";
      if (y > 0.8 && y < 1.5 * K && Math.abs(x) > 0.18 && z > 0.0 && e < 0.3) return "patteAv" + _anCote(x);
      if (z < -0.4) return "queue";
      return null;
    } };
  },
  paresseux(o, grand) {
    const p = { tete: [0, 0.95, 0.4] };
    for (const sx of [-1, 1]) { p["patteAv" + _anCote(sx)] = [sx * 0.42, 0.95, 0.15]; p["patteAr" + _anCote(sx)] = [sx * 0.34, 0.5, -0.35]; }
    return { mode: "quad", soulever: true, p, c(m, x, y, z, e) {
      if (z > 0.45 && y > 0.95) return "tete";
      if (Math.abs(x) > 0.3 && z > 0.1 && y < 1.1 && e < 0.3) return "patteAv" + _anCote(x);
      if (Math.abs(x) > 0.3 && z < -0.2 && y < 0.7 && e < 0.3) return "patteAr" + _anCote(x);
      return null;
    } };
  },
  singe(o, grand) {
    const gib = o.type === "gibbon", p = { tete: gib ? [0, 1.45, 0.05] : [0, 1.4, 0.25] };
    for (const sx of [-1, 1]) {
      p["patteAv" + _anCote(sx)] = gib ? [sx * 0.38, 1.3, 0] : [sx * 0.62, 1.2, -0.05];
      p["patteAr" + _anCote(sx)] = gib ? [sx * 0.3, 0.55, 0] : [sx * 0.34, 0.6, -0.1];
    }
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y > (gib ? 1.45 : 1.4)) return "tete";
      if (Math.abs(x) > (gib ? 0.45 : 0.5) && e < 0.35) return "patteAv" + _anCote(x);
      if (y < 0.7 && e < 0.3 && Math.abs(x) > 0.1) return "patteAr" + _anCote(x);
      return null;
    } };
  },
  suricate(o, grand) {
    const hh = grand ? 1.12 : 1, p = { tete: [0, 1.55 * hh, 0.1], queue: [0, 0.5, -0.3] };
    for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.15, 0.7, 0]; p["patteAv" + _anCote(sx)] = [sx * 0.24, 1.3 * hh, 0.1]; }
    return { mode: "bipede", p, c(m, x, y, z, e) {
      if (y < 0.8 && Math.abs(x) < 0.2 && Math.abs(x) > 0.05) return "patteAr" + _anCote(x);
      if (y > 1.55 * hh) return "tete";
      if (y > 0.9 * hh && y < 1.4 * hh && Math.abs(x) > 0.15 && z > 0.2) return "patteAv" + _anCote(x);
      if (z < -0.35) return "queue";
      return null;
    } };
  },
  oiseau(o, grand, g) {
    const u = g.userData.m, yc = u.yCorps, J = u.jambe;
    const p = { tete: [0, yc + 0.35, 0.15], queue: [0, yc, -0.5] };
    for (const sx of [-1, 1]) { p["aile" + _anCote(sx)] = [sx * 0.3, yc + 0.3, -0.02]; p["patte" + _anCote(sx)] = [sx * 0.16, J + 0.1, 0.05]; }
    return { mode: "oiseau", p, vol: { amp: u.pliees ? 1.1 : 0.55, pend: u.pliees, vite: 11 }, c(m, x, y, z, e) {
      if (y < J + 0.2 && e < 0.2) return "patte" + _anCote(x);
      if (Math.abs(x) > 0.37 && y < yc + 0.6) return "aile" + _anCote(x);
      if (z < -0.45) return "queue";
      if (y > yc + 0.35 && z > -0.2) return "tete";
      return null;
    } };
  },
  manchot(o, grand) {
    const K = grand ? 1 : 1.12, yC = 0.85, p = { tete: [0, yC + 0.55 * K, 0.05], queue: [0, 0.4, -0.5] };
    for (const sx of [-1, 1]) { p["aile" + _anCote(sx)] = [sx * 0.5 * K, yC + 0.4, 0]; p["patte" + _anCote(sx)] = [sx * 0.2, 0.12, 0.28]; }
    return { mode: "oiseau", p, vol: { amp: 0.9, pend: true, vite: 9 }, c(m, x, y, z, e) {
      if (y < 0.2) return "patte" + _anCote(x);
      if (Math.abs(x) > 0.45 * K) return "aile" + _anCote(x);
      if (z < -0.45) return "queue";
      if (y > yC + 0.6 * K) return "tete";
      return null;
    } };
  },
  poisson(o, grand) {
    const bal = !!o.baleine, y = bal ? 0.95 : 0.8, p = { queue: [0, y, bal ? -0.9 : -0.75] };
    const nom = !bal && o.ailes ? "aile" : "nageoire";
    for (const sx of [-1, 1]) p[nom + _anCote(sx)] = [sx * (bal ? 0.7 : 0.28), y - (bal ? 0.3 : 0.05), 0.2];
    if (bal) return { mode: "poisson", p, c(m, x, y, z, e) {
      if (z < -0.9) return "queue";
      if (Math.abs(x) > 0.7 && z > 0) return "nageoire" + _anCote(x);
      return null;
    } };
    return { mode: "poisson", p, vol: { amp: 0.5, pend: false, vite: 10 }, c(m, x, y, z, e) {
      if (z < -0.7) return "queue";
      if (m.geometry.type === "SphereGeometry" && e >= 0.25 && Math.abs(x) > 0.3 && z > -0.1 && z < 0.5) return nom + _anCote(x);
      return null;
    } };
  },
  anguille(o, grand) {
    const n = grand ? 11 : 8, p = {};
    for (let i = 0; i < n; i++) p["seg" + i] = [Math.sin(i * 0.8) * 0.35, 0.35, 0.9 - i * 0.28];
    return { mode: "serpent", p, c(m, x, y, z) { return "seg" + Math.max(0, Math.min(n - 1, Math.round((0.9 - z) / 0.28))); } };
  },
  meduse() { return { mode: "meduse", p: { tentacules: [0, 1.15, 0] }, c(m, x, y) { return y < 1.0 ? "tentacules" : null; } }; },
  raie() {
    const p = { queue: [0, 0.7, -0.7] };
    for (const sx of [-1, 1]) p["aile" + _anCote(sx)] = [sx * 0.3, 0.72, 0];
    return { mode: "poisson", p, vol: { amp: 0.5, pend: true, vite: 5 }, c(m, x, y, z) {
      if (z < -0.9) return "queue";
      if (Math.abs(x) > 0.35 && Math.abs(z) < 0.5) return "aile" + _anCote(x);
      return null;
    } };
  },
  hippocampe() {
    return { mode: "poisson", p: { tete: [0, 1.5, 0], queue: [0, 0.55, -0.05], nageoires: [0, 1.1, -0.3] }, c(m, x, y, z) {
      if (y > 1.65) return "tete";
      if (y < 0.55) return "queue";
      if (m.geometry.type === "ConeGeometry" && y > 0.8 && y < 1.5 && z < -0.2) return "nageoires";
      return null;
    } };
  },
  tetard() { return { mode: "poisson", p: { queue: [0, 0.6, -0.45] }, c(m, x, y, z) { return z < -0.4 ? "queue" : null; } }; },
  nautile() { return { mode: "nautile", p: { tentacules: [0, 0.55, 0.55] }, c(m, x, y, z) { return m.geometry.type === "CylinderGeometry" && z > 0.6 && y < 0.55 ? "tentacules" : null; } }; },
  phoque() {
    const p = { tete: [0, 0.7, 0.45], queue: [0, 0.2, -0.7] };
    for (const sx of [-1, 1]) p["patteAv" + _anCote(sx)] = [sx * 0.45, 0.3, 0.4];
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (z > 0.45 && y > 0.6) return "tete";
      if (y < 0.35 && z > 0 && Math.abs(x) > 0.3) return "patteAv" + _anCote(x);
      if (z < -0.6) return "queue";
      return null;
    } };
  },
  lezard() {
    const p = _anPattesquad({ tete: [0, 0.5, 0.55], queue: [0, 0.5, -0.6] }, 0.42, 0.42, 0.4, -0.4);
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (Math.abs(x) > 0.35 && y < 0.45 && e < 0.3) return _anQuatre(z, x, e);
      if (z < -0.65) return "queue";
      if (z > 0.65) return "tete";
      return null;
    } };
  },
  grenouille() {
    const p = { tete: [0, 0.8, 0.4] };
    for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.6, 0.3, -0.2]; p["patteAv" + _anCote(sx)] = [sx * 0.45, 0.2, 0.5]; }
    return { mode: "saut", p, c(m, x, y, z, e) {
      if (e > 0.8 && y < 0.1) return "sol";
      if (y > 0.9) return "tete";
      if (Math.abs(x) > 0.5 && z < 0 && y < 0.35) return "patteAr" + _anCote(x);
      if (z > 0.4 && y < 0.3) return "patteAv" + _anCote(x);
      return null;
    } };
  },
  tortue() {
    const p = _anPattesquad({ tete: [0, 0.4, 0.7] }, 0.48, 0.3, 0.45, -0.45);
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y < 0.3 && Math.abs(x) > 0.4 && Math.abs(z) > 0.3) return _anQuatre(z, x, e);
      if (z > 0.8) return "tete";
      return null;
    } };
  },
  escargot() {
    return { mode: "ramper", p: { tete: [0, 0.4, 0.7], tentacules: [0, 0.85, 0.88] }, c(m, x, y, z) {
      if (y > 0.8 && z > 0.8) return "tentacules";
      if (z > 0.7 && y > 0.4) return "tete";
      return null;
    } };
  },
  crabe() {
    const p = {}, zr = { Ar: -0.15, Mi: 0.07, Av: 0.29 };
    for (const sx of [-1, 1]) {
      for (const r in zr) p["patte" + r + _anCote(sx)] = [sx * 0.7, 0.3, zr[r]];
      p["pince" + _anCote(sx)] = [sx * 0.55, 0.55, 0.5];
    }
    return { mode: "crabe", p, c(m, x, y, z, e) {
      if (Math.abs(x) > 0.6 && y < 0.4) return "patte" + (z < -0.05 ? "Ar" : z < 0.18 ? "Mi" : "Av") + _anCote(x);
      if (Math.abs(x) > 0.55 && y > 0.45 && z > 0.4) return "pince" + _anCote(x);
      return null;
    } };
  },
  tatou(o, grand) {
    const K = grand ? 1.1 : 1, p = _anPattesquad({ tete: [0, 0.5, 0.6 * K], queue: [0, 0.45, -0.65 * K] }, 0.34 * K, 0.3, 0.42 * K, -0.42 * K);
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y < 0.35 && Math.abs(x) > 0.25 * K && e < 0.3) return _anQuatre(z, x, e);
      if (z > 0.7 * K) return "tete";
      if (z < -0.8 * K) return "queue";
      return null;
    } };
  },
  herisson(o, grand) {
    const K = grand ? 1.1 : 1, p = _anPattesquad({ tete: [0, 0.4, 0.45 * K] }, 0.33 * K, 0.2, 0.4 * K, -0.33 * K);
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y < 0.25 && e < 0.25 && Math.abs(x) > 0.1) return z > 0.05 ? "patteAv" + _anCote(x) : "patteAr" + _anCote(x);
      if (z > 0.42 * K) return "tete";
      return null;
    } };
  },
  pangolin(o, grand) {
    const K = grand ? 1.12 : 1, p = _anPattesquad({ tete: [0, 0.45, 0.8 * K], queue: [0, 0.45, -0.75 * K] }, 0.34 * K, 0.3, 0.45 * K, -0.45 * K);
    return { mode: "quad", p, c(m, x, y, z, e) {
      if (y < 0.35 && Math.abs(x) > 0.25 * K && e < 0.3) return _anQuatre(z, x, e);
      if (z > 0.8 * K) return "tete";
      if (z < -0.9 * K) return "queue";
      return null;
    } };
  },
  insecte(o, grand) {
    const t = o.type, p = { queue: [0, 0.5, -0.25] };
    for (const sx of [-1, 1]) {
      p["aile" + _anCote(sx)] = [sx * 0.1, 1.0, 0.1];
      p["bras" + _anCote(sx)] = [sx * 0.15, 1.2, 0.4];
    }
    const rien = { mode: "insecte", p, vol: { amp: 0.6, pend: false, vite: 22 }, c: () => null };
    if (t === "papillon" || t === "phalene") { rien.vol = { amp: 0.75, pend: false, vite: 8 }; p.tete = [0, 0.95, 0.4];
      rien.c = (m, x, y, z) => Math.abs(x) > 0.2 && y > 0.85 ? "aile" + _anCote(x) : (z > 0.42 && Math.abs(x) < 0.2 ? "tete" : null); }
    else if (t === "chenille") { rien.mode = "serpent"; for (let i = 0; i < 7; i++) p["seg" + i] = [0, 0.25, 0.7 - i * 0.24];
      rien.c = (m, x, y, z) => "seg" + Math.max(0, Math.min(6, Math.round((0.7 - z) / 0.24))); }
    else if (t === "abeille") { rien.vol.vite = 45; p.tete = [0, 0.95, 0.5]; p.queue = [0, 0.9, 0.0];
      rien.c = (m, x, y, z) => y > 1.25 && Math.abs(x) > 0.25 ? "aile" + _anCote(x) : (z > 0.52 && y < 1.3 ? "tete" : (z < 0 ? "queue" : null)); }
    else if (t === "libellule") { rien.vol.vite = 30; p.tete = [0, 0.85, 0.55]; p.queue = [0, 0.8, 0.25];
      rien.c = (m, x, y, z) => Math.abs(x) > 0.3 && y > 0.88 ? "aile" + _anCote(x) : (z > 0.55 ? "tete" : (z < 0.1 && Math.abs(x) < 0.3 && y < 0.85 ? "queue" : null)); }
    else if (t === "grillon") { rien.vol = { amp: 0.4, pend: false, vite: 20 }; p.tete = [0, 0.6, 0.5];
      for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.3, 0.7, -0.3]; p["aile" + _anCote(sx)] = [sx * 0.05, 0.75, 0]; }
      rien.c = (m, x, y, z) => Math.abs(x) > 0.25 && z < -0.3 ? "patteAr" + _anCote(x)
        : (Math.abs(x) > 0.04 && Math.abs(x) < 0.12 && z < 0 && z > -0.3 && y > 0.65 ? "aile" + _anCote(x) : (z > 0.5 && y > 0.5 ? "tete" : null)); }
    else if (t === "luciole") { rien.vol.vite = 14; p.tete = [0, 0.9, 0.4];
      rien.c = (m, x, y, z) => Math.abs(x) > 0.2 && y > 1.0 ? "aile" + _anCote(x) : (z > 0.4 ? "tete" : null); }
    else if (t === "fourmi") { p.tete = [0, 0.55, 0.3]; p.queue = [0, 0.5, -0.25];
      rien.c = (m, x, y, z) => z > 0.3 ? "tete" : (z < -0.3 ? "queue" : null); }
    else if (t === "scarabee" || t === "lucane" || t === "coccinelle") { p.tete = [0, 0.5, 0.4]; rien.vol = { amp: 0.2, pend: false, vite: 20 };
      rien.c = (m, x, y, z) => z > 0.45 ? "tete" : null; }
    else if (t === "mante") { rien.vol.vite = 16; p.tete = [0, 1.3, 0.38];
      for (const sx of [-1, 1]) p["aile" + _anCote(sx)] = [sx * 0.1, 0.8, -0.1];
      rien.c = (m, x, y, z) => y > 1.3 && Math.abs(x) < 0.3 ? "tete" : (m.geometry.type === "SphereGeometry" && Math.abs(x) > 0.08 && z < -0.2 && y > 0.65 && y < 0.9 ? "aile" + _anCote(x) : null); }
    return rien;
  },
};
ANIM.debout = (o, grand) => ({ mode: "quad", p: {}, c: () => null });
// les formes ajoutées par le Codeur 248 : les pièces sont étiquetées directement (userData.p) dans la forme
ANIM.cheval = (o, grand, g) => { const u = g.userData.m, p = _anPattesquad({ tete: [0, u.yCorps + 0.3 * u.H, u.L * 0.45], queue: [0, u.yq, u.zq + 0.05] }, u.W * 0.32, u.jambe + 0.1, u.L * 0.4, -u.L * 0.4); return { mode: "quad", p, c: () => null }; };
ANIM.oursDebout = () => { const p = { tete: [0, 1.75, 0.1] }; for (const sx of [-1, 1]) { p["patteAr" + _anCote(sx)] = [sx * 0.3, 0.7, 0]; p["patteAv" + _anCote(sx)] = [sx * 0.66, 1.55, -0.02]; } return { mode: "bipede", p, c: () => null }; };
ANIM.salamandre = () => { const p = _anPattesquad({ tete: [0, 0.4, 0.7], queue: [0, 0.35, -0.7] }, 0.38, 0.3, 0.42, -0.42); return { mode: "quad", p, c(m, x, y, z, e) { return z < -0.75 ? "queue" : (z > 0.75 ? "tete" : null); } }; };

// range les pièces de g en sous-groupes nommés (voir plus haut) et prépare userData.anim
function _anDecouper(g, regle) {
  const lots = {}, reste = [], p = regle.p || {};
  for (const m of g.children.slice()) {
    let nom = m.userData.p;
    if (nom === undefined && m.isMesh) nom = regle.c(m, m.position.x, m.position.y, m.position.z, _anExt(m));
    if (!nom || nom === "corps") reste.push(m); else (lots[nom] || (lots[nom] = [])).push(m);
  }
  const u = { mode: regle.mode, vol: regle.vol || null, soulever: !!regle.soulever, liste: [], idx: {}, segs: [], g, gy: 0, esc: 1 };
  const creer = (nom, pv, pieces) => {
    const pg = new THREE.Group(); pg.name = nom; pg.position.set(pv[0], pv[1], pv[2]);
    for (const m of pieces) { m.position.x -= pv[0]; m.position.y -= pv[1]; m.position.z -= pv[2]; pg.add(m); }
    g.add(pg);
    const e = { g: pg, bx: pv[0], by: pv[1], bz: pv[2] };
    u.liste.push(e); u.idx[nom] = e;
    if (nom.startsWith("seg")) u.segs[+nom.slice(3)] = e;
  };
  for (const nom in lots) {
    const l = lots[nom];
    let pv = p[nom];
    if (!pv) {                                                // pas de pivot donné : le centre ; pour une patte, le haut
      let sx = 0, sy = 0, sz = 0, haut = -1e9;
      for (const m of l) { sx += m.position.x; sy += m.position.y; sz += m.position.z; haut = Math.max(haut, m.position.y + (m.isMesh ? _anExt(m) * 0.9 : 0)); }
      pv = [sx / l.length, nom.startsWith("patte") ? haut : sy / l.length, sz / l.length];
    }
    creer(nom, pv, l);
  }
  if (reste.length) {
    let sy = 0, sz = 0;
    for (const m of reste) { sy += m.position.y; sz += m.position.z; }
    creer("corps", [0, sy / reste.length, sz / reste.length], reste);
  }
  u.segs = u.segs.filter(Boolean);
  return u;
}

// ---------- animerModele(objet, t, action, vitesse) ----------
// objet : ce que renvoie modele(nom) ; t : le temps en secondes (n'importe quelle horloge qui avance) ;
// action : "repos" | "marche" | "vol" | "nage" | "joie" | "attaque" | "dort" ; vitesse : cadence (1 = normale, 2 = deux fois plus vite…)
// À appeler à chaque image : l'état est recalculé en entier à chaque appel (pas de cumul), rien n'est créé en mémoire.
// Pour « attaque », t doit repartir de 0 au début du coup : un élan dure environ 0,7 s / vitesse puis recommence.
function _animR(u, n, x, y, z) { const e = u.idx[n]; if (e) e.g.rotation.set(x, y, z); }
function _animS(u, n, x, y, z) { const e = u.idx[n]; if (e) e.g.scale.set(x, y, z); }
function _animPaire(u, nom, x, y, z) { _animR(u, nom + "G", x, y, z); _animR(u, nom + "D", x, y, z); }
function _anMarchequad(u, w, A) {                            // allure en diagonale : avant gauche avec arrière droite
  if (u.soulever) {                                          // bras tendus vers l'avant (paresseux) : ils se lèvent sans s'enfoncer dans le sol
    const a = -A * (0.5 + 0.5 * Math.sin(w)), b = -A * (0.5 - 0.5 * Math.sin(w));
    _animR(u, "patteAvG", a, 0, 0); _animR(u, "patteArD", a, 0, 0); _animR(u, "patteAvD", b, 0, 0); _animR(u, "patteArG", b, 0, 0);
    return;
  }
  const s = Math.sin(w) * A;
  _animR(u, "patteAvG", s, 0, 0); _animR(u, "patteArD", s, 0, 0); _animR(u, "patteAvD", -s, 0, 0); _animR(u, "patteArG", -s, 0, 0);
}
function _anMarcheinsecte(u, w, A) {                         // trois pattes à la fois : AvG, MiD, ArG puis AvD, MiG, ArD
  const s = Math.sin(w) * A;
  _animR(u, "patteAvG", s, 0, 0); _animR(u, "patteMiD", s, 0, 0); _animR(u, "patteArG", s, 0, 0);
  _animR(u, "patteAvD", -s, 0, 0); _animR(u, "patteMiG", -s, 0, 0); _animR(u, "patteArD", -s, 0, 0);
}
function _anBattre(u, w, amp, pend) {                         // coup d'aile : positif = vers l'extérieur / le haut
  const a = pend ? amp * (0.5 + 0.5 * Math.sin(w)) : amp * Math.sin(w);
  _animR(u, "aileG", 0, 0, a); _animR(u, "aileD", 0, 0, -a);
}
function _anOndule(u, w, amp, dec) { const l = u.segs; for (let i = 0; i < l.length; i++) { const e = l[i]; e.g.position.set(e.bx + amp * Math.sin(w - i * dec), e.by, e.bz); } }

function animerModele(objet, t, action, vitesse) {
  const u = objet && objet.userData && objet.userData.anim;
  if (!u) return;
  const v = vitesse > 0 ? vitesse : 1, mode = u.mode, liste = u.liste;
  for (let i = 0; i < liste.length; i++) { const e = liste[i]; e.g.rotation.set(0, 0, 0); e.g.position.set(e.bx, e.by, e.bz); e.g.scale.set(1, 1, 1); }
  const esc = u.esc, vol = u.vol;
  let dy = 0, dz = 0;
  const eau = mode === "poisson" || mode === "serpent" || mode === "meduse" || mode === "nautile";
  const jambes = !eau && !!(u.idx.patteAvG || u.idx.patteArG || u.idx.patteG);
  if (action === "marche" || action === "nage" || action === "vol") {
    if (action === "marche" && eau) action = "nage";
    if (action === "vol" && !vol) action = jambes ? "marche" : "nage";
  }
  let b, w, a, f;
  switch (action) {
    case "marche": {
      w = t * (mode === "insecte" ? 12 : mode === "oiseau" ? 9 : 7) * v;
      if (mode === "quad" || mode === "bipede") {
        _anMarchequad(u, w, 0.5);
        _animR(u, "tete", 0.07 * Math.sin(2 * w + 1), 0.06 * Math.sin(w), 0);
        _animR(u, "queue", 0, 0.3 * Math.sin(w * 0.5), 0);
        _animR(u, "corps", 0, 0, 0.03 * Math.sin(w));
        dy = 0.022 * esc * Math.abs(Math.sin(w));
      } else if (mode === "oiseau") {
        const s = Math.sin(w) * 0.55;
        _animR(u, "patteG", s, 0, 0); _animR(u, "patteD", -s, 0, 0);
        _animR(u, "tete", 0.1 * Math.sin(2 * w + 1), 0, 0);
        _animR(u, "corps", 0, 0, 0.07 * Math.sin(w));
        _animR(u, "queue", 0.08 * Math.sin(2 * w), 0, 0);
        const aa = 0.08 + 0.07 * Math.sin(w); _animR(u, "aileG", 0, 0, aa); _animR(u, "aileD", 0, 0, -aa);
        dy = 0.02 * esc * Math.abs(Math.sin(w));
      } else if (mode === "insecte") {
        _anMarcheinsecte(u, w, 0.45);
        _animR(u, "tete", 0.08 * Math.sin(2 * w), 0.1 * Math.sin(w), 0);
        _animR(u, "queue", 0.05 * Math.sin(2 * w), 0, 0);
        _animPaire(u, "bras", 0.12 * Math.sin(w), 0, 0);
        dy = 0.012 * esc * Math.abs(Math.sin(w));
      } else if (mode === "saut") {                       // la grenouille saute
        f = (t * 2.2 * v) % 1; a = Math.sin(Math.PI * f);
        _animPaire(u, "patteAv", -0.5 * a, 0, 0); _animPaire(u, "patteAr", 0.9 * a, 0, 0);
        _animR(u, "corps", -0.18 * a, 0, 0); _animR(u, "tete", 0.12 * a, 0, 0);
        dy = 0.4 * esc * a;
      } else if (mode === "crabe") {                      // le crabe va de côté
        const s = Math.sin(w);
        _animR(u, "patteArG", 0.3 * s, 0, 0); _animR(u, "patteMiG", 0.3 * -s, 0, 0); _animR(u, "patteAvG", 0.3 * s, 0, 0);
        _animR(u, "patteArD", 0.3 * -s, 0, 0); _animR(u, "patteMiD", 0.3 * s, 0, 0); _animR(u, "patteAvD", 0.3 * -s, 0, 0);
        _animR(u, "pinceG", 0.18 * Math.sin(w * 0.5), 0, 0); _animR(u, "pinceD", 0.18 * Math.sin(w * 0.5 + 2), 0, 0);
        dy = 0.012 * esc * Math.abs(Math.sin(w));
      } else if (mode === "ramper") {                     // l'escargot glisse
        const s = Math.sin(t * 3 * v);
        _animS(u, "corps", 1, 1 - 0.015 * s, 1 + 0.04 * s);
        _animR(u, "tete", 0.1 * Math.sin(t * 3 * v + 1), 0, 0);
        _animR(u, "tentacules", 0.2 * Math.sin(t * 2.4 * v), 0, 0.12 * Math.sin(t * 1.7 * v));
      }
      break;
    }
    case "vol": {
      w = t * (vol.vite || 10) * v;
      _anBattre(u, w, vol.amp, vol.pend);
      _animPaire(u, "patteAv", 0.25, 0, 0); _animPaire(u, "patteMi", 0.25, 0, 0); _animPaire(u, "patteAr", 0.25, 0, 0);
      _animPaire(u, "patte", -0.8, 0, 0);                      // pattes d'oiseau repliées
      _animR(u, "queue", 0.12 * Math.sin(w + 1.2), 0, 0);
      _animR(u, "tete", 0.05 * Math.sin(w + 0.5), 0, 0);
      dy = 0.05 * esc * Math.sin(w) + 0.06 * esc;
      break;
    }
    case "nage": {
      if (mode === "poisson") {
        w = t * 6 * v; b = Math.sin(w);
        _animR(u, "queue", 0, 0.5 * b, 0); _animR(u, "corps", 0, -0.1 * b, 0); _animR(u, "tete", 0, 0.12 * Math.sin(w - 0.7), 0);
        _animR(u, "nageoires", 0.2 * b, 0, 0);
        a = 0.2 + 0.2 * Math.sin(w * 1.3);
        _animR(u, "nageoireG", 0, 0, a); _animR(u, "nageoireD", 0, 0, -a);
        if (vol) _anBattre(u, t * (vol.vite * 0.5) * v, vol.amp, vol.pend);       // raie, poisson volant : les « ailes » battent
        dy = 0.04 * esc * Math.sin(w * 0.5);
      } else if (mode === "serpent") {
        w = t * 5 * v;
        _anOndule(u, w, 0.13, 0.7);
        dy = 0.02 * esc * Math.sin(w * 0.5);
      } else if (mode === "meduse") {
        w = t * 3.2 * v; b = Math.sin(w);
        _animS(u, "corps", 1 + 0.1 * b, 1 - 0.14 * b, 1 + 0.1 * b);
        _animR(u, "tentacules", 0.18 * Math.sin(w - 1.2), 0, 0.12 * Math.cos(w - 1.2)); _animS(u, "tentacules", 1, 1 - 0.08 * b, 1);
        dy = 0.08 * esc * b;
      } else if (mode === "nautile") {
        w = t * 3 * v; b = Math.sin(w);
        _animR(u, "tentacules", 0.25 * Math.sin(w - 1), 0, 0.15 * Math.sin(w * 1.3)); _animR(u, "corps", 0, 0, 0.05 * b);
        dy = 0.07 * esc * b;
      } else {                                             // un animal à pattes qui nage : il pagaie
        w = t * 9 * v; b = Math.sin(w);
        if (mode === "saut") { a = 0.8 * Math.sin(w * 0.6); _animPaire(u, "patteAr", a, 0, 0); _animPaire(u, "patteAv", -0.3 * a, 0, 0); }
        else if (mode === "oiseau") { _animR(u, "patteG", 0.55 * b, 0, 0); _animR(u, "patteD", -0.55 * b, 0, 0); if (vol) _anBattre(u, w * 0.5, vol.amp * 0.8, vol.pend); }
        else if (mode === "insecte") { _anMarcheinsecte(u, w, 0.5); }
        else _anMarchequad(u, w, 0.45);
        _animR(u, "queue", 0, 0.35 * Math.sin(w * 0.7), 0);
        _animR(u, "corps", 0, 0, 0.04 * b);
        _animR(u, "tete", 0.05 * Math.sin(w * 0.5), 0, 0);
        dy = 0.03 * esc * Math.sin(w * 0.5);
      }
      break;
    }
    case "joie": {
      w = t * 5 * v; a = Math.abs(Math.sin(w));            // un petit saut, puis la réception
      dy = 0.22 * esc * a;
      const k = 1 - a;
      _animS(u, "corps", 1 + 0.05 * k, 1 - 0.07 * k, 1 + 0.05 * k);
      _animPaire(u, "patteAv", -0.4 * a, 0, 0); _animPaire(u, "patteAr", 0.4 * a, 0, 0);
      _animR(u, "tete", -0.18 * a, 0, 0);
      if (mode === "poisson") { _animR(u, "queue", 0, 0.6 * Math.sin(t * 10 * v), 0); _animR(u, "tete", 0, 0, 0); }
      else if (mode === "serpent") { _anOndule(u, t * 9 * v, 0.16, 0.7); }
      else if (mode === "meduse") { b = Math.sin(t * 6 * v); _animS(u, "corps", 1 + 0.12 * b, 1 - 0.16 * b, 1 + 0.12 * b); _animR(u, "tentacules", 0.2 * Math.sin(t * 6 * v - 1), 0, 0.2 * Math.cos(t * 6 * v)); }
      else if (mode === "nautile") { _animR(u, "tentacules", 0.3 * Math.sin(t * 8 * v), 0, 0.2 * Math.cos(t * 7 * v)); }
      else if (mode === "ramper") { _animR(u, "tentacules", 0.3 * Math.sin(t * 8 * v), 0, 0.3 * Math.cos(t * 7 * v)); dy *= 0.4; }
      else if (mode === "insecte") { if (vol) _anBattre(u, t * vol.vite * v, vol.amp * 0.8, false); _animR(u, "queue", 0.2 * Math.sin(t * 8 * v), 0, 0); }
      else {
        _animR(u, "queue", 0, 0.6 * Math.sin(t * 16 * v), 0);
        if (mode === "oiseau") { _animPaire(u, "patte", 0.3 * a, 0, 0); _anBattre(u, t * 14 * v, 0.5, vol ? vol.pend : false); }
        else if (u.idx.aileG && vol) _anBattre(u, t * vol.vite * 0.7 * v, vol.amp * 0.5, vol.pend);
      }
      break;
    }
    case "attaque": {
      f = (t * 1.4 * v) % 1; a = Math.sin(Math.PI * f); a = a * a * (3 - 2 * a);        // montée douce puis retour
      dz = 0.45 * esc * a;
      if (mode === "poisson") { _animR(u, "queue", 0, 0.5 * Math.sin(t * 14 * v), 0); _animR(u, "tete", 0.3 * a, 0, 0); _animR(u, "corps", -0.1 * a, 0, 0); if (vol) _anBattre(u, t * 12 * v, vol.amp, vol.pend); }
      else if (mode === "serpent") { _anOndule(u, t * 10 * v, 0.16, 0.7); }
      else if (mode === "meduse") { b = Math.sin(t * 7 * v); _animS(u, "corps", 1 + 0.12 * b, 1 - 0.18 * b, 1 + 0.12 * b); _animR(u, "tentacules", -0.5 * a, 0, 0); dz = 0.35 * esc * a; }
      else if (mode === "nautile") { _animR(u, "tentacules", -0.7 * a, 0, 0); _animR(u, "corps", 0.12 * a, 0, 0); }
      else if (mode === "crabe") { const s = 0.5 + 0.5 * Math.sin(t * 16 * v); _animPaire(u, "pince", -0.7 * a - 0.3 * s * a, 0, 0); _animPaire(u, "patteAv", -0.3 * a, 0, 0); }
      else if (mode === "insecte") {
        _animR(u, "tete", 0.45 * a, 0, 0); _animR(u, "queue", 0.6 * a, 0, 0); _animPaire(u, "bras", -1.3 * a, 0, 0);
        if (vol) _anBattre(u, t * vol.vite * v, vol.amp * 0.7, false);
      } else if (mode === "oiseau") {
        _anBattre(u, 0, 0.9 * a, vol ? vol.pend : false); _animR(u, "tete", 0.55 * a, 0, 0); _animR(u, "corps", 0.12 * a, 0, 0);
        _animPaire(u, "patte", -0.5 * a, 0, 0); _animR(u, "queue", 0.3 * a, 0, 0);
      } else if (mode === "ramper") { _animR(u, "tete", 0.4 * a, 0, 0); _animS(u, "corps", 1, 1, 1 + 0.1 * a); dz *= 0.5; }
      else {                                               // quadrupède ou debout : l'avant s'élance, l'arrière pousse
        _animPaire(u, "patteAv", -0.75 * a, 0, 0); _animPaire(u, "patteAr", 0.5 * a, 0, 0);
        _animR(u, "tete", 0.4 * a, 0, 0); _animR(u, "corps", 0.1 * a, 0, 0); _animR(u, "queue", 0.3 * a, 0.2 * Math.sin(t * 12 * v), 0);
      }
      break;
    }
    case "fier": {                                         // Codeur 283 : pose fière (carnet, galerie) : poitrine en avant, tête haute, respiration lente ; elle s'installe en 0,35 s
      b = Math.sin(t * 1.3 * v); f = Math.min(1, Math.max(0, t * 3 * v)); a = f * f * (3 - 2 * f);
      _animS(u, "corps", 1 + 0.03 * a + 0.012 * b, 1 + 0.04 * a + 0.02 * b, 1 + 0.03 * a + 0.012 * b);
      _animR(u, "tete", -0.28 * a + 0.02 * b, 0.18 * a * Math.sin(t * 0.5 * v), 0);
      dy = 0.05 * esc * a;
      if (mode === "poisson") { _animR(u, "queue", 0, 0.25 * Math.sin(t * 1.5 * v), 0); _animR(u, "nageoireG", 0, 0, 0.3 * a); _animR(u, "nageoireD", 0, 0, -0.3 * a); _animR(u, "tete", -0.12 * a, 0, 0); if (vol) _anBattre(u, Math.PI / 2, vol.amp * 0.5 * a, true); }
      else if (mode === "serpent") { _anOndule(u, t * 1.2 * v, 0.04, 0.7); }
      else if (mode === "meduse") { b = Math.sin(t * 1.4 * v); _animS(u, "corps", 1 + 0.06 * b, 1.06 - 0.06 * b, 1 + 0.06 * b); _animR(u, "tentacules", 0.08 * Math.sin(t * 1.1 * v), 0, 0.06 * Math.cos(t * 0.9 * v)); }
      else if (mode === "nautile") { _animR(u, "tentacules", 0.2 * a * Math.sin(t * 1.2 * v), 0, 0.1 * Math.cos(t * 1.1 * v)); }
      else if (mode === "ramper") { _animR(u, "tentacules", 0.2 * Math.sin(t * 1.2 * v), 0, 0.12 * Math.sin(t * 0.8 * v)); }
      else if (mode === "crabe") { _animPaire(u, "pince", -0.6 * a, 0, 0); _animR(u, "corps", -0.05 * a, 0, 0); }
      else if (mode === "insecte") { _animR(u, "corps", -0.06 * a, 0, 0); _animPaire(u, "bras", -0.5 * a, 0, 0); if (vol) _anBattre(u, Math.PI / 2, vol.amp * 0.45 * a, true); _animR(u, "queue", 0.05 * b, 0, 0); }
      else if (mode === "oiseau") { _animR(u, "corps", -0.08 * a, 0, 0); _anBattre(u, Math.PI / 2, 0.5 * a, true); _animR(u, "queue", 0.06 * Math.sin(t * 1.5 * v), 0, 0); }
      else {                                               // quadrupède ou debout : le buste se relève, la queue remue lentement
        _animR(u, "corps", -0.07 * a, 0, 0); _animPaire(u, "patteAv", 0.1 * a, 0, 0);
        _animR(u, "queue", 0, 0.25 * Math.sin(t * 1.8 * v), 0);
      }
      break;
    }
    case "dort": {
      b = Math.sin(t * 0.9 * v);
      _animS(u, "corps", 1 + 0.03 * b, 0.97 + 0.05 * b, 1 + 0.03 * b);
      _animR(u, "tete", mode === "poisson" || mode === "meduse" ? 0.15 : 0.5, 0, 0.04 * b);
      _animR(u, "queue", 0, 0.05 * Math.sin(t * 0.4 * v), 0);
      if (mode === "meduse") { _animR(u, "tentacules", 0.06 * Math.sin(t * 0.8 * v), 0, 0); dy = 0.02 * esc * b; }
      else if (mode === "poisson" || mode === "nautile") { _animR(u, "nageoireG", 0, 0, 0.1 * b); _animR(u, "nageoireD", 0, 0, -0.1 * b); _animR(u, "tentacules", 0.05 * b, 0, 0); dy = 0.015 * esc * b; }
      else if (mode === "serpent") { _anOndule(u, t * 0.8 * v, 0.03, 0.7); }
      else if (mode === "oiseau") { _anBattre(u, 0, 0.02, true); }
      break;
    }
    default: {                                             // "repos" : il respire, tourne un peu la tête, remue la queue
      b = Math.sin(t * 1.7 * v);
      _animS(u, "corps", 1 + 0.018 * b, 1 + 0.03 * b, 1 + 0.018 * b);
      _animR(u, "tete", 0.035 * Math.sin(t * 0.9 * v + 1), 0.14 * Math.sin(t * 0.45 * v), 0);
      if (mode === "poisson") { _animR(u, "queue", 0, 0.22 * Math.sin(t * 1.6 * v), 0); _animR(u, "nageoireG", 0, 0, 0.1 * b); _animR(u, "nageoireD", 0, 0, -0.1 * b); _animR(u, "nageoires", 0.1 * b, 0, 0); if (vol) _anBattre(u, t * 1.4 * v, 0.12, false); dy = 0.03 * esc * Math.sin(t * 1.1 * v); }
      else if (mode === "serpent") { _anOndule(u, t * 1.6 * v, 0.05, 0.7); dy = 0.015 * esc * Math.sin(t * 1.1 * v); }
      else if (mode === "meduse") { b = Math.sin(t * 1.4 * v); _animS(u, "corps", 1 + 0.04 * b, 1 - 0.05 * b, 1 + 0.04 * b); _animR(u, "tentacules", 0.08 * Math.sin(t * 1.1 * v), 0, 0.06 * Math.cos(t * 0.9 * v)); dy = 0.05 * esc * Math.sin(t * 1.4 * v); }
      else if (mode === "nautile") { _animR(u, "tentacules", 0.1 * Math.sin(t * 1.4 * v), 0, 0.08 * Math.cos(t * 1.1 * v)); dy = 0.04 * esc * Math.sin(t * 1.3 * v); }
      else if (mode === "ramper") { _animR(u, "tentacules", 0.15 * Math.sin(t * 1.2 * v), 0, 0.1 * Math.sin(t * 0.8 * v)); }
      else if (mode === "oiseau") { _animR(u, "queue", 0.06 * Math.sin(t * 1.5 * v), 0, 0); _anBattre(u, t * 1.7 * v, 0.03, true); }
      else if (mode === "insecte") { _animR(u, "queue", 0.05 * b, 0, 0); _animPaire(u, "bras", 0.1 * Math.sin(t * 1.5 * v), 0, 0); if (u.idx.lampe) { const l = 0.88 + 0.16 * Math.sin(t * 2.2 * v); _animS(u, "lampe", l, l, l); } }
      else _animR(u, "queue", 0, 0.3 * Math.sin(t * 2.2 * v), 0);
    }
  }
  if (u.idx.lampe && action !== "repos") { const l = 0.88 + 0.16 * Math.sin(t * 3 * v); _animS(u, "lampe", l, l, l); }
  u.g.position.set(0, u.gy + dy, dz);
  const sol = u.idx.sol; if (sol) sol.g.position.set(sol.bx, sol.by - dy / esc, sol.bz - dz / esc);      // le nénuphar reste sur l'eau
}

// ---------- les familles, leurs stades, et ajouterEspeces() ----------
// STADES_PLUS : NomPetite -> [stade 2, stade 3, stade 4] ; chaque entrée = null | options ajoutées | ["forme", options] (voir le haut du fichier)
const STADES_PLUS = {};
// Les 200 familles de CREATURES-200.md : les noms de chaque stade, dans l'ordre (1er stade en premier).
const FAMILLES_200 = [
  ["Tisonnet", "Brasidor", "Ardenaire"],
  ["Cendrillot", "Volcanours", "Cendrursus"],
  ["Flamichon", "Ardéon"],
  ["Braisille", "Fournacle"],
  ["Bouillote", "Magmastre"],
  ["Lumignon", "Phalénor"],
  ["Fumichat", "Chafournaise", "Brasijaguar"],
  ["Crépitin", "Crépitaure"],
  ["Pétardou", "Détonaure", "Détonarque"],
  ["Soufrelin", "Soufrarque"],
  ["Rayonnet", "Tigrasol", "Tigrarque"],
  ["Roussinot", "Crêtardent", "Coqueflamme"],
  ["Sallamin", "Salamanor", "Salamandor"],
  ["Coccinou", "Coccibrase"],
  ["Flamingot", "Flamandine", "Flamandor"],
  ["Purpurin", "Cardinor"],
  ["Roussipan", "Pandabraise"],
  ["Noisillon", "Écuraroux"],
  ["Rouquinot", "Rouquimane", "Orangoroux", "Orangobajoue"],
  ["Poulamber", "Alezinot", "Alezambre", "Étalardent"],
  ["Gorginou", "Rubigorge"],
  ["Roussaillon", "Frangeroux"],
  ["Ondrel", "Marébrame", "Voilamiral"],
  ["Gouttelune", "Lagonelle"],
  ["Clapotin", "Clapotarde"],
  ["Coquillou", "Nacrabe"],
  ["Loutrin", "Loutrabeau", "Loutrarque"],
  ["Bulleau", "Bullocéan"],
  ["Ruisselot", "Cascador"],
  ["Perlin", "Perlanthe", "Perlandor"],
  ["Castorin", "Barrageur"],
  ["Embrunet", "Tempêtrel"],
  ["Baleinot", "Rorqualin", "Cétazur", "Océanarque"],
  ["Mouchetin", "Mouchemer", "Mouchégant"],
  ["Tropicot", "Angelazur"],
  ["Poulpillon", "Poulpelle", "Poulpazur"],
  ["Delphinot", "Delphinelle", "Delphinard", "Delphinor"],
  ["Caretin", "Carettelle", "Carettor"],
  ["Alevinot", "Taconel", "Smoltin", "Saumonor"],
  ["Écrevinet", "Écrevastre"],
  ["Astérin", "Astéraure"],
  ["Lamantot", "Lamantarde"],
  ["Cygnillon", "Cygnelle", "Cygnevoile"],
  ["Tritillon", "Tritaline", "Tritarque"],
  ["Capyrin", "Capybarde"],
  ["Pousselin", "Sylvarbre", "Sylvaroi"],
  ["Moussinet", "Moussarde"],
  ["Lierrot", "Lianéléon"],
  ["Glandinet", "Chênecorne"],
  ["Pétalia", "Florinelle", "Parafleur"],
  ["Ronciel", "Ronchardon"],
  ["Trèflet", "Trèflune"],
  ["Cactinet", "Saguaron"],
  ["Nénuphin", "Lotusaure"],
  ["Pollinou", "Pollendor"],
  ["Crocolet", "Mangrovor", "Estuarque"],
  ["Têtavert", "Pattillon", "Rainillon", "Rainovert"],
  ["Brindillon", "Phasmaure"],
  ["Tapiriot", "Tapirande"],
  ["Bambouli", "Pandillon", "Pandabois", "Pandacime"],
  ["Okapinou", "Okapirayé"],
  ["Cobayou", "Cobayor"],
  ["Lamillon", "Lamacrin", "Lamandine"],
  ["Loirillon", "Loirevert"],
  ["Ouistin", "Ouistiflore", "Ouistidor"],
  ["Kiwinet", "Kiwivert"],
  ["Dendrillon", "Dendrolor"],
  ["Paonnet", "Paonelle", "Paonvert"],
  ["Galetou", "Rochenard"],
  ["Quartzou", "Quartzéon"],
  ["Graviot", "Éboulor"],
  ["Silexin", "Silexorne"],
  ["Ardoison", "Ardoisaure"],
  ["Fossilou", "Fossaure"],
  ["Grenatin", "Grenarque"],
  ["Marmottin", "Marmoroc"],
  ["Marbrette", "Marbrelion", "Marbrimane"],
  ["Basaltin", "Basaltor"],
  ["Pumillon", "Cougarok", "Pumajeur"],
  ["Chamoisin", "Chamoisel", "Chamoiror"],
  ["Yakinou", "Yakarok"],
  ["Wallabillon", "Wallaroche"],
  ["Chinchilin", "Chinchoroc"],
  ["Damanet", "Damanor"],
  ["Choucaillou", "Choucarok"],
  ["Murillon", "Murailor"],
  ["Oursinet", "Oursinoc"],
  ["Patellin", "Patellor"],
  ["Geckillon", "Geckorok", "Geckomur"],
  ["Makinou", "Makirayé", "Makiroc"],
  ["Mottinet", "Glaisor"],
  ["Suricou", "Suricarde"],
  ["Lapiterre", "Garenneux"],
  ["Sabloux", "Dunastre", "Dunarial"],
  ["Argilou", "Pangolor", "Pangolémir"],
  ["Creusot", "Creusaure"],
  ["Boueton", "Bourbouffle"],
  ["Fourmigal", "Fourmarque"],
  ["Steppon", "Bisonnaire", "Bisonmajeur"],
  ["Séismot", "Séismaure", "Séismonarque"],
  ["Ânillon", "Ânadour"],
  ["Hamstin", "Hamstadore"],
  ["Prairiou", "Prairidor"],
  ["Phacoton", "Phacodure"],
  ["Mulotin", "Mulotor"],
  ["Poussinou", "Poulenotte", "Poulandore"],
  ["Gerbinou", "Gerbondor"],
  ["Gnouillon", "Gnoubarbe", "Gnoutaure"],
  ["Chacalou", "Chacalor"],
  ["Autruchon", "Autrucelle", "Autrubrun", "Autrunoir"],
  ["Oursillon", "Brunelet", "Brunours", "Brunotitan"],
  ["Zébrillon", "Zébrelle", "Zébrastre"],
  ["Brisette", "Ventarel", "Pèlerivent"],
  ["Nuageon", "Cumulor"],
  ["Zéphyrin", "Zéphyrion"],
  ["Tourbillot", "Tornadaure"],
  ["Voletin", "Planarque"],
  ["Siffloton", "Sifflaigle", "Aiglorial"],
  ["Libellair", "Libellastre"],
  ["Mouettin", "Albatroce"],
  ["Cigognot", "Cigognelle"],
  ["Chouettin", "Mistraldor"],
  ["Andillon", "Condorec", "Condorandes"],
  ["Hirondin", "Hirondelor"],
  ["Pigeonnet", "Colombor"],
  ["Gruillon", "Gruelance"],
  ["Hibouton", "Ducalin", "Grandulor"],
  ["Roussetin", "Roussevol"],
  ["Oisonnet", "Oisavol", "Bernacor"],
  ["Azurin", "Chrysazur", "Azurelle"],
  ["Moinillon", "Moinardor"],
  ["Pélicot", "Pélibec", "Péligrand"],
  ["Bourdillon", "Bourdonor"],
  ["Mésangin", "Mésanbleu"],
  ["Étincelou", "Orajor", "Orajaure"],
  ["Voltinet", "Voltaure"],
  ["Ampérin", "Ampéron"],
  ["Voltilume", "Lumifoudre"],
  ["Statinou", "Statobélier"],
  ["Grésillon", "Grésilarque"],
  ["Tonnerin", "Tonnaure"],
  ["Éclairot", "Éclairion"],
  ["Dynamou", "Dynamastre"],
  ["Zigzou", "Zigzaguar"],
  ["Girafillon", "Girafelle", "Girafoudre"],
  ["Canarillon", "Canarior"],
  ["Pardillon", "Pardoré", "Léopardor"],
  ["Servalou", "Servaldor"],
  ["Mangouti", "Mangoustor"],
  ["Gazillon", "Gazelline", "Gazélor"],
  ["Dorillon", "Dorabelle"],
  ["Loriolet", "Loriotor"],
  ["Citrillon", "Chrysanite", "Citronaile"],
  ["Barbillon", "Barbotor"],
  ["Tarsinou", "Tarsidor"],
  ["Cacatin", "Cacatelle", "Cacatuor"],
  ["Boulonnet", "Enclumor", "Enclumastre"],
  ["Lucanin", "Lucanor"],
  ["Ferrolin", "Ferroloup"],
  ["Cuivrot", "Cuivrelynx", "Cuivrarque"],
  ["Lamelot", "Lamentis"],
  ["Aimantin", "Aimantaure"],
  ["Clochin", "Carillor"],
  ["Étainot", "Étainard", "Dosargent"],
  ["Chromel", "Chromaure"],
  ["Picoron", "Foreuseur"],
  ["Ratonnet", "Masqueron", "Masquador"],
  ["Chartrin", "Chartrelle", "Chartroi"],
  ["Oryxinet", "Oryxarme"],
  ["Bufflon", "Bufflet", "Buffalorde", "Bufflacier"],
  ["Corneillon", "Corneillor"],
  ["Thonillon", "Thonelle", "Thonlame"],
  ["Lunillon", "Lunargent"],
  ["Trompinet", "Trompillon", "Trompargent", "Trompacier"],
  ["Héronin", "Héronlame"],
  ["Sardillon", "Sardarmure"],
  ["Ragondinet", "Ragondor"],
  ["Ibisel", "Ibisarme"],
  ["Givrou", "Frimastre"],
  ["Flocounet", "Flocastre"],
  ["Glaçonnet", "Banquisard"],
  ["Musquet", "Musquaure"],
  ["Morsinet", "Morsaure"],
  ["Neigeron", "Neigarque", "Neigarial"],
  ["Stalactin", "Stalactor"],
  ["Hermelin", "Hermelune"],
  ["Polarin", "Polarours", "Polarsire"],
  ["Cristigel", "Aurorelle"],
  ["Orquinou", "Orquard", "Orcamiral"],
  ["Poudrin", "Poudrebond"],
  ["Lagopin", "Lagopor"],
  ["Bélugnet", "Bélugris", "Bélublanc", "Bélugor"],
  ["Rennillon", "Rennelet", "Rennibois", "Rennivaste"],
  ["Huskillon", "Huskinet", "Huskarde"],
  ["Oncillon", "Oncelune", "Oncéor"],
  ["Macanet", "Macaneige", "Macagivre"],
  ["Oiflocon", "Oineige"],
  ["Lemmin", "Lemmigel"],
  ["Eidillon", "Eidoduvet"],
  ["Otarillon", "Otarimane"],
];
const _QUI = new Map();                                       // nom -> [premier stade, numéro du stade (1 à 4), nombre de stades]
for (const f of FAMILLES_200) f.forEach((n, i) => _QUI.set(n, [f[0], i + 1, f.length]));
// ajouterEspeces(especes, plusParStade, grandPlus) : à appeler depuis modeles-<élément>.js (chargé après modeles.js)
function ajouterEspeces(especes, plusParStade, grandPlus) {
  if (especes) Object.assign(ESPECES, especes);
  if (plusParStade) Object.assign(STADES_PLUS, plusParStade);
  if (grandPlus) Object.assign(GRAND_PLUS, grandPlus);
}
// la famille et le stade d'une créature : creatures.js d'abord (evolue_de / evolue_en), sinon la table FAMILLES_200
function familleDe(nom) {
  let f = null;
  try { f = typeof FICHE !== "undefined" ? FICHE[nom] : null; } catch (e) { f = null; }
  if (f) {
    let x = nom, s = 1, h = f;
    while (h && h.evolue_de && FICHE[h.evolue_de] && s < 6) { x = h.evolue_de; h = FICHE[x]; s++; }
    let nb = s, y = nom, hh = f;
    while (hh && hh.evolue_en && FICHE[hh.evolue_en] && nb < 8) { y = hh.evolue_en; hh = FICHE[y]; nb++; }
    const t = _QUI.get(nom);
    return { petite: x, stade: s, nb: Math.max(nb, t && t[0] === x ? t[2] : 0) };
  }
  const t = _QUI.get(nom);
  if (t) return { petite: t[0], stade: t[1], nb: t[2] };
  return { petite: nom, stade: 1, nb: 2 };
}
function _plusStade(forme, opts, plus) {
  if (!plus) return [forme, opts];
  if (Array.isArray(plus)) return [plus[0], Object.assign({}, opts, plus[1])];
  return [forme, Object.assign({}, opts, plus)];
}
const _SECOURS = { Feu: C.rouge, Eau: C.bleu, Plante: C.vert, Pierre: C.gris, Terre: C.terre, Air: C.bleuClair, "Électrique": C.jaune, Métal: C.acier, Glace: C.glace };
// la forme et les options d'une créature, d'après son nom : { forme, opts, petite, stade, nb, grand }
function formeDe(nom) {
  const fa = familleDe(nom), petite = fa.petite, stade = fa.stade, grand = stade >= 2;
  let e = ESPECES[petite];
  if (!e) {                                                    // famille pas encore modélisée : un modèle de secours (le jeu ne plante pas)
    let el = null; try { el = FICHE[nom].element; } catch (err) { /* rien */ }
    e = ["quadrupede", { c: _SECOURS[el] ?? C.gris, c2: C.creme, L: 1, H: 0.7, W: 0.7, jambe: 0.4, oreilles: "rondes", queue: "courte" }];
  }
  let forme = e[0], opts = e[1];
  if (grand && e[2]) {
    if (Array.isArray(e[2])) { forme = e[2][0]; opts = e[2][1]; }
    else opts = e[2];
  }
  if (grand && GRAND_PLUS[petite]) opts = Object.assign({}, opts, GRAND_PLUS[petite]);
  const sp = STADES_PLUS[petite];
  if (sp) for (let k = 0; k < Math.min(stade - 1, 3); k++) [forme, opts] = _plusStade(forme, opts, sp[k]);
  return { forme, opts, petite, stade, nb: fa.nb, grand };
}
// la taille de chaque stade (le stade 2 des familles à 2 ou 3 stades vaut 1,5 : comme avant)
function _echelleStade(stade, nb) {
  const t = nb >= 4 ? [1, 1.35, 1.7, 2.05] : [1, 1.5, 1.95, 2.3];
  return t[Math.min(stade, 4) - 1];
}

// le modèle d'une créature, d'après son nom (n'importe quel stade)
// options (facultatives) : couleurRare (true : autre couleur naturelle) et accessoire ("noeud", "foulard", "chapeau", "collier de fleurs")
function modele(nom, options) {
  const { forme, opts, stade, nb, grand } = formeDe(nom);
  const g = FORMES[forme](opts, grand, stade);
  if (options && options.couleurRare) recolorer(g, opts.c, options.couleurRare);        // true = autre couleur naturelle ; un nombre = cette couleur
  const u = _anDecouper(g, (ANIM[forme] || ANIM.debout)(opts, grand, g));              // les pièces mobiles, en sous-groupes nommés
  if (options && options.accessoire) {
    const n0 = g.children.length;
    poserAccessoire(g, options.accessoire, options.couleurAccessoire);
    const tete = u.idx.tete;
    if (tete && g.children.length > n0) {                                              // l'accessoire suit la tête
      const a = g.children[g.children.length - 1];
      g.remove(a); a.position.x -= tete.bx; a.position.y -= tete.by; a.position.z -= tete.bz; tete.g.add(a);
    }
  }
  const echelle = _echelleStade(stade, nb) * (opts.echelle || 1);        // opts.echelle : les très grands animaux (crabe de cocotier)
  g.scale.set(echelle, echelle, echelle);
  // pieds au sol : on pose le point le plus bas à y = 0 (le groupe renvoyé peut être déplacé et mis à l'échelle)
  g.updateMatrixWorld(true);
  g.position.y = -new THREE.Box3().setFromObject(g).min.y;
  u.gy = g.position.y; u.esc = echelle;
  const racine = new THREE.Group();
  racine.add(g);
  racine.userData.anim = u;            // sert à animerModele()
  racine.userData.stade = stade;
  return racine;
}
