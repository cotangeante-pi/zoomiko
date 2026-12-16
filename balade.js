// balade.js : le mode « Balade tranquille » et les panneaux nature.
//
// MODE (partie.mode = "aventure" par défaut, ou "balade") :
//   enBalade()                 vrai si la partie est en balade tranquille (aucun combat nulle part, créatures calmes).
//   changerMode(...) n'existe pas ici : le réglage du menu (menu.js) écrit partie.mode, puis appelle majModeBalade().
//   observerSauvage(s)         l'action « Observer » (touche E) qui remplace « affronter » : la créature est notée « vue » dans le carnet.
//   phraseGentille(nom)        un mot gentil, dit à la place d'un défi.
// Repasser en « Aventure » ne perd rien : seul partie.mode change.
//
// PANNEAUX NATURE : un panneau en bois par zone (12), un fait vrai sur le milieu et un conseil de respect de la nature.
//   construirePanneauxNature(scene, monde)   pose les panneaux (géométries et matériaux partagés, sans ombre).
//   panneauNatureProche(p)                   null ou { texte, faire } pour l'invite « Appuie sur E ».
//   panneauxLus(partie) -> nombre ; NB_PANNEAUX_NATURE ; panneauxToutLus(partie) (pour le trophée).
// Données : partie.panneauxLus = [clés de zones déjà lues].
"use strict";

function enBalade() { try { return !!(partie && partie.mode === "balade"); } catch (e) { return false; } }

const PHRASES_GENTILLES = [
  "Quelle belle journée pour se promener !",
  "Tu as vu les jolies fleurs par ici ? Prends ton temps.",
  "Bonjour ! Aujourd'hui, je regarde les nuages passer. C'est tellement paisible.",
  "Les créatures sont bien calmes aujourd'hui. Viens, on les regarde ensemble !",
  "Je ne me bats pas aujourd'hui : je respire l'air frais. Bonne balade !",
];
let b_phrase = 0;
function phraseGentille(nom) { return `${nom} : « ${PHRASES_GENTILLES[b_phrase++ % PHRASES_GENTILLES.length]} »`; }

// « Observer » : on regarde la créature de près ; elle est notée dans le carnet (la jauge d'observation continue de se remplir pour les notes)
function observerSauvage(s) {
  if (!s) return;
  if (typeof noterVue === "function") noterVue(s.nom);
  const f = typeof FICHE !== "undefined" ? FICHE[s.nom] : null;
  const ap = f && f.apparence ? ` (${f.apparence})` : "";
  messageTemporaire(`Tu observes ${s.nom}${ap}. Reste tranquille, ou prends une photo avec P.`, 6000);
  if (typeof ajouterAuJournal === "function" && !s.journalObs) { s.journalObs = true; ajouterAuJournal(`Tu as regardé ${s.nom} tranquillement.`); }
}
// appelé quand le mode change (menu) : l'affichage se remet à jour, aucune créature n'est retirée
function majModeBalade() {
  try { if (typeof mi_retirerIncompatibleBalade === "function") mi_retirerIncompatibleBalade(); } catch (e) { /* rien */ }
  try { if (typeof majEquipe === "function") majEquipe(); } catch (e) { /* rien */ }
  try { sauver(); } catch (e) { /* rien */ }
}

// ---------- panneaux nature ----------
const PANNEAUX_NATURE = {
  "pré": ["Le pré", "Dans un pré, l'herbe et les fleurs nourrissent beaucoup d'insectes : abeilles, papillons, criquets. Les petits tas de terre sont souvent l'œuvre de taupes.",
    "Certaines fleurs sauvages sont protégées : on les regarde sans les cueillir. Et on rapporte ses déchets avec soi."],
  "forêt": ["La forêt", "Dans une forêt, les arbres abritent des oiseaux, des écureuils et des insectes. Les feuilles tombées se transforment lentement en terre riche.",
    "On ne cueille pas les champignons sauvages et on ne les goûte jamais : certains sont dangereux. On reste calme pour ne pas déranger les animaux."],
  "étang et rivière": ["L'étang et la rivière", "Beaucoup de grenouilles pondent leurs œufs dans l'eau douce. Les petites libellules, elles, passent leur jeunesse dans l'eau avant de s'envoler.",
    "On ne jette rien dans l'eau, et on laisse têtards et grenouilles chez eux. Près de l'eau profonde, on reste avec un adulte."],
  "plage": ["La plage", "Sur beaucoup de côtes, la mer monte et descend chaque jour : c'est la marée. Une coquille vide peut devenir la maison d'un bernard-l'ermite.",
    "On rapporte ses déchets, et on laisse les coquillages habités et les petits animaux de la plage là où ils sont."],
  "rochers et montagne": ["Les rochers et la montagne", "En montagne, plus on monte, plus il fait frais. Les marmottes vivent en famille dans un terrier et y dorment tout l'hiver.",
    "On reste sur le sentier pour ne pas faire rouler de pierres. On ne donne jamais à manger aux animaux sauvages, même les marmottes."],
  "dunes": ["Les dunes", "Une dune est une colline de sable que le vent déplace très lentement. Les plantes qui y poussent retiennent le sable avec leurs racines.",
    "On ne marche pas sur les plantes des dunes : elles sont fragiles. On passe par les petits chemins."],
  "champs de terre": ["Les champs de terre", "Les vers de terre creusent de petits tunnels dans le sol. L'air et l'eau y passent mieux, et c'est bon pour les plantes.",
    "On ne marche pas dans les cultures, et on referme les barrières derrière soi."],
  "neige": ["La neige", "La neige est faite de petits cristaux de glace. Chez certains animaux, comme le lièvre variable, le poil devient plus clair en hiver.",
    "En hiver, les animaux ont besoin de garder leurs forces : on ne les poursuit pas. On reste sur les chemins connus."],
  "terre volcanique": ["La terre volcanique", "Un volcan laisse sortir de la roche très chaude venue de sous la terre. En refroidissant, la lave devient une roche sombre et dure, où des plantes peuvent repousser avec le temps.",
    "Dans la vraie vie, on ne s'approche d'un volcan qu'avec un guide, et on n'emporte pas les roches qu'on y trouve."],
  "hauts plateaux": ["Les hauts plateaux des orages", "Sur les hauts plateaux, le vent souffle fort et il y a peu d'arbres. Pendant un orage, on voit l'éclair avant d'entendre le tonnerre, car la lumière va plus vite que le son.",
    "Dans la vraie vie, en cas d'orage, on se met vite à l'abri dans un bâtiment ou une voiture, loin des arbres isolés."],
  "falaises du vent": ["Les falaises du vent", "Beaucoup d'oiseaux de mer installent leur nid sur les falaises : leurs petits y sont souvent plus à l'abri des animaux qui voudraient les manger.",
    "On reste loin du bord de la falaise, et on parle doucement près des nids : les oiseaux pourraient quitter leurs œufs."],
  "vieille mine": ["La vieille mine", "Dans les anciennes mines, des chauves-souris dorment parfois le jour, accrochées au plafond, et y passent l'hiver. Les forges et les usines abandonnées servent aussi d'abris à des animaux.",
    "Les chauves-souris sont protégées dans beaucoup de pays : on ne les touche pas et on ne les réveille pas. Dans la vraie vie, on n'entre jamais seul dans une ancienne mine."],
};
const CLES_PANNEAUX = Object.keys(PANNEAUX_NATURE);
const NB_PANNEAUX_NATURE = CLES_PANNEAUX.length;
let panneauxNature = [];   // [{ cle, x, z }]
function panneauxLus(p) { return p && Array.isArray(p.panneauxLus) ? p.panneauxLus.filter(c => PANNEAUX_NATURE[c]).length : 0; }
function panneauxToutLus(p) { return panneauxLus(p) >= NB_PANNEAUX_NATURE; }

function construirePanneauxNature(scn, mnd) {
  // géométries et matériaux partagés entre les 12 panneaux (aucune ombre : peu d'appels de dessin)
  // un seul maillage par panneau (poteau, planche et toit fusionnés, couleurs par sommet) : un seul appel de dessin chacun
  const parts = [[new THREE.BoxGeometry(0.16, 1.5, 0.16), 0, 0.75, 0, 0x6b4a2c], [new THREE.BoxGeometry(1.1, 0.72, 0.08), 0, 1.45, 0.1, 0x4f9a46], [new THREE.BoxGeometry(1.3, 0.08, 0.2), 0, 1.86, 0.1, 0x8a6238]];
  const pos3 = [], nor3 = [], col3 = [], idx = [];
  for (const [g0, x, y, z, hex] of parts) {
    const c = new THREE.Color(hex), base = pos3.length / 3, p = g0.attributes.position, n = g0.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos3.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor3.push(n.getX(i), n.getY(i), n.getZ(i)); col3.push(c.r, c.g, c.b); }
    for (const i of g0.index.array) idx.push(base + i);
    g0.dispose();
  }
  const gSigne = new THREE.BufferGeometry();
  gSigne.setAttribute("position", new THREE.Float32BufferAttribute(pos3, 3)); gSigne.setAttribute("normal", new THREE.Float32BufferAttribute(nor3, 3)); gSigne.setAttribute("color", new THREE.Float32BufferAttribute(col3, 3));
  gSigne.setIndex(idx);
  const mSigne = new THREE.MeshLambertMaterial({ vertexColors: true });
  panneauxNature = [];
  for (const zn of mnd.zones) {
    if (!PANNEAUX_NATURE[zn.nom]) continue;
    const entree = zn.entree || (zn.nom === "pré" ? { x: -4, z: 48 } : zn.centre), dir = zn.dir || { x: 0, z: 1 };
    // près de l'entrée de la zone, de l'autre côté du chemin que le panneau du nom
    const perp = { x: dir.z, z: -dir.x };
    let pos = null;
    for (let k = 0; k < 80 && !pos; k++) {
      const a = k * 2.4, d = 3 + k * 0.5;
      const x = entree.x - perp.x * 4.2 + (k ? Math.cos(a) * d : 0), z = entree.z - perp.z * 4.2 + (k ? Math.sin(a) * d : 0);
      if (mnd.dansLEau(x, z)) continue;
      if (typeof actionProche === "function" && actionProche({ x, z }) || (typeof panneaux !== "undefined" && panneaux.some(q => Math.hypot(x - q.x, z - q.z) < 5))) continue;   // pas sur un habitant ni un autre panneau
      if (obstaclesAutour(x - 3, z - 3, x + 3, z + 3).some(o => Math.hypot(x - o.x, z - o.z) < o.r + 1.6)) continue;
      pos = { x, z };
    }
    if (!pos) pos = { x: entree.x - perp.x * 4.2, z: entree.z - perp.z * 4.2 };
    const g = new THREE.Mesh(gSigne, mSigne);
    g.position.set(pos.x, sol(pos.x, pos.z), pos.z);
    g.rotation.y = Math.atan2(entree.x - pos.x, entree.z - pos.z);
    scn.add(g);
    mnd.ajouterObstacles([{ x: pos.x, z: pos.z, r: 0.5 }]);
    panneauxNature.push({ cle: zn.nom, x: pos.x, z: pos.z, objet: g });
  }
}
function panneauNatureProche(p) {
  let m = null, md = 1e9;
  for (const n of panneauxNature) {
    const d = Math.hypot(p.x - n.x, p.z - n.z);
    if (d < 3.4 && d < md) { md = d; m = n; }
  }
  if (!m) return null;
  const lu = partie && Array.isArray(partie.panneauxLus) && partie.panneauxLus.includes(m.cle);
  return { texte: `Appuie sur E pour lire le panneau nature${lu ? " (déjà lu)" : ""}`, faire: () => lirePanneauNature(m.cle) };
}
function lirePanneauNature(cle) {
  const d = PANNEAUX_NATURE[cle]; if (!d || typeof t_ouvrir !== "function") return;
  let nouveau = false, troph = [];
  if (!Array.isArray(partie.panneauxLus)) partie.panneauxLus = [];
  if (!partie.panneauxLus.includes(cle)) {
    partie.panneauxLus.push(cle); nouveau = true;
    try { if (typeof verifierTrophees === "function") troph = verifierTrophees(partie) || []; } catch (e) { /* rien */ }
    if (typeof ajouterAuJournal === "function") { try { ajouterAuJournal(`Tu as lu le panneau nature : ${d[0]}.`); } catch (e) { /* rien */ } }
    sauver();
  }
  t_ouvrir("Panneau nature", d[0], (boite) => {
    boite.appendChild(t_el("div", "t-parole", `<b>Le savais-tu ?</b><br>${d[1]}`));
    boite.appendChild(t_el("div", "t-parole", `<b>Respectons la nature</b><br>${d[2]}`));
    let m = `Panneaux lus : ${panneauxLus(partie)} / ${NB_PANNEAUX_NATURE}${nouveau ? " (nouveau !)" : ""}`;
    for (const t of troph) m += `  —  Trophée : ${String(t.nom).replace(/\s*!+\s*$/, "")} !`;
    boite.appendChild(t_el("div", "t-msg", m));
  });
}
