// mare.js : LA MARE ET SES PETITES BÊTES DE L'EAU (A-FAIRE, Codeur 141).
// Au bord de l'étang (et au bord de la petite mare du refuge si elle est installée) : un bord plat en bois, une épuisette et un bac blanc.
// Touche E : on plonge doucement l'épuisette (petite animation, sauf « Réduire les mouvements »), on verse dans le bac et on découvre 1 à 3 petites bêtes
// selon la saison (gerris, notonecte, larve de libellule, têtard ou triton, limnée, daphnies à la loupe) ; rien si l'eau est gelée, moins en hiver.
// Une bête touchée : la loupe, la fiche vraie et « Le savais-tu ? ». Puis on REVERSE le bac dans l'eau (message doux si on part sans l'avoir fait) et on se lave les mains.
// Petit jeu « Qui vit où dans la mare ? » (3 manches, une erreur est expliquée, sans pénalité). Onglet « Mare » du carnet, petite récompense, trophée après 5 bêtes.
//
// INTERFACE (globales, appelées avec « typeof » par jeu.js, carnet.js, regles.js, lieux.js, decouverte.js, parents.js)
//   construireMare(scene, monde) ; majMare(dt, t, joueurPos) ; mareProche(p) -> null ou { texte, faire } ; ouvrirMare()
//   mareHtml() / mareEcouter() / ouvrirMareJeu() : onglet du carnet ; mareComplet(partie) : trophée ; mareRetirerObstacles() ; mareEssais()
// DONNÉES : partie.mare = { v, vues: { gerris, notonecte, libellule, tetard, triton, limnee, daphnie, regles: 1 }, n (pêches), rendu (bacs reversés), jeu: { n, parfait, jour }, bravo }.
//   Le bac n'est pas sauvegardé : après un rechargement il est vide (les bêtes sont déjà revenues dans l'eau). Les anciennes parties n'ont rien de tout cela : tout est créé et vérifié à la lecture.
"use strict";

(function () {
const PIECES_FICHE = 5, PIECES_JEU = 15, PIECES_JEU_JOUR = 5, ESPECES = ["gerris", "notonecte", "libellule", "tetard", "triton", "limnee", "daphnie"], NB_TROPHEE = 5;
const REGLES = "Pour observer la mare : toujours avec un adulte tout près de toi, au bord de l'eau. On reste sur le bord plat, sans se pencher et sans entrer dans l'eau. On plonge l'épuisette doucement, on regarde quelques minutes seulement dans le bac, sans toucher les bêtes, puis on les remet dans l'eau, là où on les a prises. On ne rapporte rien à la maison. Et on se lave les mains ensuite, avec un adulte.";

const FICHES = {
  gerris: { nom: "Gerris (patineur)", t: "Un insecte (6 pattes) qui marche sur l'eau sans couler ! Ses pattes sont fines et couvertes de minuscules poils qui repoussent l'eau, et la surface de l'eau est comme une peau très mince qui le porte. Il rame avec ses grandes pattes du milieu et chasse les petits insectes tombés dans l'eau. En hiver, il se met à l'abri, souvent loin de l'eau.",
    s: "Quand le soleil brille, on voit de petites fossettes rondes sous ses pieds : c'est l'eau qui se creuse un tout petit peu, sans se percer." },
  notonecte: { nom: "Notonecte (punaise nageuse)", t: "Un insecte qui nage sur le dos, ventre en l'air ! Elle rame avec ses longues pattes arrière, qui font de vraies petites rames. Elle monte à la surface prendre de l'air, qu'elle garde en réserve contre son ventre. Elle chasse de petits animaux de l'eau. On la regarde sans la toucher : elle peut piquer, et ça fait mal.",
    s: "La notonecte sait aussi voler : elle peut quitter une mare pour aller dans une autre." },
  libellule: { nom: "Larve de libellule", t: "Avant de voler, la libellule vit sous l'eau, de quelques mois à plusieurs années selon l'espèce. Cette larve est une chasseuse : elle se cache dans la vase et entre les plantes, et attrape des petites bêtes avec une sorte de lèvre qui se déplie très vite. Quand elle est grande, elle grimpe sur une tige, sa peau s'ouvre et la libellule en sort.",
    s: "Certaines larves de libellule se propulsent en rejetant de l'eau par l'arrière, comme une petite fusée !" },
  tetard: { nom: "Têtard", t: "Le bébé de la grenouille (ou du crapaud). Il a une queue pour nager, il respire dans l'eau avec des branchies et mange surtout des algues. Peu à peu, ses pattes poussent, sa queue raccourcit et il apprend à respirer l'air : il devient une petite grenouille. On en voit surtout au printemps et au début de l'été.",
    s: "Les têtards de crapaud sont souvent très foncés, presque noirs. Ceux de grenouille sont plus souvent brun clair, avec de petites taches dorées." },
  triton: { nom: "Triton", t: "Un petit amphibien, cousin des grenouilles, avec une longue queue aplatie. Au printemps, les tritons viennent à la mare pour pondre. Leurs petits (les larves) ont de petites plumes de branchies de chaque côté de la tête. Le reste de l'année, les adultes vivent surtout à terre, cachés sous les pierres et les feuilles. En France, les tritons sont protégés par la loi.",
    s: "Dans la vraie mare, on regarde un triton dans l'eau sans l'attraper : sa peau est très fragile." },
  limnee: { nom: "Limnée (escargot d'eau)", t: "Un escargot qui vit dans l'eau douce, avec une coquille pointue en spirale. Il respire de l'air avec une sorte de poumon : il remonte donc de temps en temps à la surface. Il broute les algues et les plantes fines. Ses deux tentacules sont courts et plats, comme de petits triangles. Il pond des œufs dans une masse transparente, comme de la gelée, collée sur les plantes.",
    s: "On voit parfois une limnée glisser à l'envers, collée sous la surface de l'eau, comme au plafond !" },
  daphnie: { nom: "Daphnie (puce d'eau)", t: "Un tout petit animal d'eau douce, de quelques millimètres : on la voit à peine à l'œil nu, d'où la loupe ! Ce n'est ni un insecte ni une vraie puce : c'est un petit crustacé, cousin de la crevette. Son corps est presque transparent : à la loupe, on voit son cœur battre. Elle nage par petits bonds avec ses grandes antennes et filtre l'eau pour manger des algues minuscules. Beaucoup de poissons et d'insectes d'eau la mangent.",
    s: "Souvent, il n'y a que des femelles, qui ont des petits toutes seules, sans mâle : c'est pour ça qu'il peut y en avoir très vite beaucoup." },
};
const LEGENDE = { gerris: "Six pattes : un insecte. Il se tient sur l'eau grâce à ses pattes à poils.", notonecte: "Elle nage sur le dos, avec de longues pattes arrière en forme de rames.", libellule: "Des yeux, une lèvre pour attraper les proies et de petites pointes à l'arrière.", tetard: "Un corps rond, une queue avec une nageoire et, plus tard, des pattes.", triton: "Une longue queue aplatie et, sur la larve, des plumes de branchies près de la tête.", limnee: "Une coquille pointue en spirale et deux tentacules plats.", daphnie: "Presque transparente : on voit l'œil noir, les grandes antennes et le cœur." };
const PAGE_REGLES = { t: "Les règles de l'observateur de la mare", s: REGLES + " Et pas d'épuisette pendant un orage, ni quand l'eau est gelée : on ne marche jamais sur la glace." };

const ZONES = ["Sur l'eau, à la surface", "Entre deux eaux", "Au fond, dans la vase et les plantes"];
const QUESTIONS = [
  { z: 1, q: "Où vit le gerris, qui marche sur l'eau ?", c: ZONES, b: 0, ex: "À la surface ! Ses pattes à poils fins le portent sur l'eau : il ne coule pas." },
  { z: 1, q: "Où flottent et nagent les daphnies, ces minuscules puces d'eau ?", c: ZONES, b: 1, ex: "Entre deux eaux, en pleine eau : elles nagent par petits bonds et filtrent l'eau pour manger des algues minuscules." },
  { z: 1, q: "Où se cache la larve de libellule, qui chasse à l'affût ?", c: ZONES, b: 2, ex: "Au fond, dans la vase et entre les plantes : elle attend sans bouger, puis attrape une proie avec sa lèvre qui se déplie." },
  { z: 0, q: "Que fait-on des petites bêtes après les avoir regardées ?", c: ["On les emporte à la maison", "On les reverse dans la mare, doucement, là où on les a prises", "On les laisse dans le bac au soleil"], b: 1, ex: "On les reverse dans l'eau : la mare est leur maison. On ne rapporte rien, et on se lave les mains ensuite." },
  { z: 0, q: "Pourquoi le gerris ne coule-t-il pas ?", c: ["Il est très lourd", "Il nage sous l'eau", "Ses pattes ont de minuscules poils qui repoussent l'eau"], b: 2, ex: "Ses pattes fines ont des poils qui repoussent l'eau : la surface de l'eau le porte, comme une peau très mince." },
  { z: 0, q: "Qui est le bébé de la grenouille ?", c: ["Le têtard", "La daphnie", "La limnée"], b: 0, ex: "Le têtard ! Il a une queue, respire avec des branchies, puis ses pattes poussent et il devient une petite grenouille." },
];

// ---------- petits outils ----------
function mr_sauf(f) { try { return f(); } catch (e) { return undefined; } }
function mr_partie() { try { return typeof partie !== "undefined" ? partie : null; } catch (e) { return null; } }
function mr_msg(t, ms) { mr_sauf(() => messageTemporaire(t, ms || 3800)); }
function mr_amb() { try { return typeof ambiance !== "undefined" ? ambiance : null; } catch (e) { return null; } }
function mr_sol(x, z) { try { return MR.monde.hauteurSol(x, z); } catch (e) { return 0; } }
function mr_reduit() { try { return typeof mouvementsReduits === "function" && mouvementsReduits(); } catch (e) { return false; } }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function entier(v, a, b) { v = Math.floor(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function mr_hash(a, b) { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); }
function mr_fus(g) { mr_sauf(() => { if (typeof fusionnerPetits === "function") fusionnerPetits(g); }); }
function mr_jour() { const a = mr_amb(); return a && isFinite(a.jour) ? Math.floor(a.jour) : 0; }
function mr_heure() { const a = mr_amb(); return a && isFinite(a.heure) ? a.heure : 12; }
function mr_saison() { const a = mr_amb(); return (a && mr_sauf(() => a.saisonNom())) || mr_sauf(() => saisonActuelle()) || "printemps"; }
function mr_meteoIci(s) { const a = mr_amb(); if (!a) return "beau"; const c = s || MR.sites[0]; return mr_sauf(() => (c ? a.meteoA(c.x, c.z) : a.meteoActuelle())) || "beau"; }
function mr_gelee(s) { return mr_saison() === "hiver" && (mr_meteoIci(s) === "neige" || mr_heure() < 10); }
function mr_refugeMare() { const p = mr_partie(); return !!(p && p.refuge && typeof p.refuge === "object" && p.refuge.pose && p.refuge.pose.mare != null); }

function mr_donnees() {
  const p = mr_partie(); if (!p) return null;
  let d = p.mare;
  if (!d || typeof d !== "object" || Array.isArray(d)) d = p.mare = {};
  d.v = 1;
  if (!d.vues || typeof d.vues !== "object" || Array.isArray(d.vues)) d.vues = {};
  for (const k of Object.keys(d.vues)) if ((ESPECES.indexOf(k) < 0 && k !== "regles") || !d.vues[k]) delete d.vues[k]; else d.vues[k] = 1;
  d.n = entier(d.n, 0, 99999); d.rendu = entier(d.rendu, 0, 99999);
  if (!d.jeu || typeof d.jeu !== "object" || Array.isArray(d.jeu)) d.jeu = {};
  d.jeu.n = entier(d.jeu.n, 0, 99999); d.jeu.parfait = entier(d.jeu.parfait, 0, 99999); d.jeu.jour = isFinite(d.jeu.jour) ? Math.floor(d.jeu.jour) : -1;
  d.bravo = d.bravo ? 1 : 0;
  return d;
}
function mr_nbVues(d) { return d ? ESPECES.filter(k => d.vues[k]).length : 0; }
function mareComplet(p) { try { return !!p && !!p.mare && !!p.mare.vues && ESPECES.filter(k => p.mare.vues[k]).length >= NB_TROPHEE; } catch (e) { return false; } }
function mr_donner(n) { const p = mr_partie(); if (p && n) { p.pieces = (p.pieces || 0) + n; mr_sauf(() => majEquipe()); mr_sauf(() => sonEffet("piece")); } }
function mr_trophee() {
  let tro = ""; const p = mr_partie();
  mr_sauf(() => { if (typeof verifierTrophees === "function") for (const t of verifierTrophees(p) || []) tro += " Trophée : " + String(t.nom).replace(/\s*!+\s*$/, "") + " !"; });
  return tro;
}
function mr_fiche(id) {
  const d = mr_donnees(); if (!d || d.vues[id]) return "";
  d.vues[id] = 1; mr_donner(PIECES_FICHE);
  const nom = FICHES[id] ? FICHES[id].nom : "les règles";
  mr_sauf(() => ajouterAuJournal("J'ai regardé de près : " + nom.toLowerCase() + ", dans le bac de la mare."));
  mr_sauf(() => sauver());
  return " Nouvelle fiche dans le carnet ! (+" + PIECES_FICHE + " pièces)" + mr_trophee();
}

// ---------- le tirage des bêtes (selon la saison) ----------
function mr_poids(id, saison) {
  const hiver = saison === "hiver", pri = saison === "printemps", ete = saison === "été";
  if (id === "gerris") return hiver ? 0 : ete ? 2.5 : pri ? 1.5 : 1.2;
  if (id === "notonecte") return hiver ? 0.5 : 1.2;
  if (id === "libellule") return hiver ? 1.2 : 1.5;
  if (id === "tetard") return pri ? 3 : ete ? 0.8 : 0;
  if (id === "triton") return pri ? 1.5 : ete ? 0.8 : 0;
  if (id === "limnee") return hiver ? 0.8 : 1.5;
  return hiver ? 0.4 : ete ? 2 : pri ? 1.5 : 1;   // daphnie
}
function mr_nombre(saison) { return saison === "hiver" ? 1 : saison === "été" ? 3 : 2; }
function mr_tirer(saison, graine) {
  const reste = ESPECES.filter(id => mr_poids(id, saison) > 0), n = Math.min(mr_nombre(saison), reste.length), res = [];
  for (let i = 0; i < n; i++) {
    let tot = 0; reste.forEach(id => { tot += mr_poids(id, saison); });
    let r = mr_hash(graine, i * 7 + 1) * tot, k = 0;
    for (; k < reste.length - 1; k++) { r -= mr_poids(reste[k], saison); if (r <= 0) break; }
    res.push(reste[k]); reste.splice(k, 1);
  }
  return res;
}

// ---------- dessins simples (2D) : vignette et loupe ----------
function mr_dessin(g, id, W, H, detail) {
  g.save(); g.translate(W * 0.08, H * 0.08); g.scale(0.84, 0.84);
  g.lineCap = "round"; g.lineJoin = "round";
  const u = Math.min(W, H), cx = W * 0.5, cy = H * 0.5;
  const oeil = (x, y, r, c) => { g.fillStyle = c || "#fff"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + r * 0.2, y, r * 0.55, 0, 6.283); g.fill(); };
  const ell = (x, y, rx, ry, c, rot) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.283); g.fill(); };
  if (id === "gerris") {
    const pieds = [[-0.36, -0.26], [-0.4, 0.3], [-0.12, -0.36], [-0.1, 0.4], [0.3, -0.24], [0.32, 0.26]];
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = Math.max(1.5, u * 0.008);
    pieds.forEach(q => { const x = cx + W * q[0], y = cy + H * q[1]; g.beginPath(); g.ellipse(x, y, u * 0.07, u * 0.035, 0, 0, 6.283); g.stroke(); if (detail) { g.beginPath(); g.ellipse(x, y, u * 0.12, u * 0.06, 0, 0, 6.283); g.stroke(); } });
    g.strokeStyle = "#2c2a22"; g.lineWidth = Math.max(2, u * 0.012);
    pieds.forEach((q, i) => { const x = cx + W * q[0], y = cy + H * q[1], bx = cx + W * (i < 2 ? -0.06 : i < 4 ? 0.0 : 0.14), by = cy + H * (q[1] > 0 ? 0.04 : -0.04); g.beginPath(); g.moveTo(bx, by); g.lineTo((bx + x) / 2, (by + y) / 2 + (q[1] > 0 ? 1 : -1) * H * 0.05); g.lineTo(x, y); g.stroke(); });
    ell(cx, cy, W * 0.2, H * 0.05, "#3a3426"); ell(cx + W * 0.2, cy, W * 0.05, H * 0.045, "#4a4332"); oeil(cx + W * 0.22, cy - H * 0.015, u * 0.018);
  } else if (id === "notonecte") {
    g.strokeStyle = "#7a6a3a"; g.lineWidth = Math.max(2.5, u * 0.016);
    g.beginPath(); g.moveTo(cx - W * 0.02, cy + H * 0.06); g.lineTo(cx - W * 0.2, cy + H * 0.3); g.moveTo(cx - W * 0.02, cy - H * 0.06); g.lineTo(cx - W * 0.2, cy - H * 0.3); g.stroke();
    g.beginPath(); g.moveTo(cx + W * 0.1, cy + H * 0.06); g.lineTo(cx + W * 0.18, cy + H * 0.22); g.moveTo(cx + W * 0.1, cy - H * 0.06); g.lineTo(cx + W * 0.18, cy - H * 0.22); g.stroke();
    g.fillStyle = "#c8a85a"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx - W * 0.22, cy + s * H * 0.32, W * 0.07, H * 0.03, 0.9 * s, 0, 6.283); g.fill(); }
    ell(cx, cy, W * 0.28, H * 0.13, "#e8dcb0"); ell(cx + W * 0.02, cy, W * 0.22, H * 0.08, "#d2c08a");
    g.strokeStyle = "rgba(90,70,30,.45)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - W * 0.22, cy); g.lineTo(cx + W * 0.2, cy); g.stroke();
    ell(cx + W * 0.27, cy, W * 0.08, H * 0.1, "#b89a52"); oeil(cx + W * 0.29, cy - H * 0.04, u * 0.04, "#e85a3a");
    if (detail) { g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(cx + W * 0.04, cy + H * 0.02, u * 0.025, 0, 6.283); g.fill(); }
  } else if (id === "libellule") {
    g.strokeStyle = "#4a4a28"; g.lineWidth = Math.max(2.5, u * 0.016);
    for (const dx of [0.12, 0.0, -0.12]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + W * dx, cy + s * H * 0.08); g.lineTo(cx + W * (dx - 0.04), cy + s * H * 0.27); g.lineTo(cx + W * (dx + 0.03), cy + s * H * 0.34); g.stroke(); }
    ell(cx - W * 0.02, cy, W * 0.32, H * 0.13, "#6e6a34"); ell(cx + W * 0.06, cy, W * 0.2, H * 0.1, "#807c40");
    g.strokeStyle = "rgba(40,38,16,.4)"; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const x = cx - W * 0.2 + i * W * 0.07; g.beginPath(); g.moveTo(x, cy - H * 0.1); g.lineTo(x, cy + H * 0.1); g.stroke(); }
    g.fillStyle = "#5a5a2a"; g.beginPath(); g.moveTo(cx - W * 0.32, cy - H * 0.05); g.lineTo(cx - W * 0.44, cy - H * 0.1); g.lineTo(cx - W * 0.33, cy); g.lineTo(cx - W * 0.44, cy + H * 0.1); g.lineTo(cx - W * 0.32, cy + H * 0.05); g.fill();
    ell(cx + W * 0.26, cy, W * 0.09, H * 0.12, "#8a8648"); oeil(cx + W * 0.28, cy - H * 0.07, u * 0.04, "#d8d890"); oeil(cx + W * 0.28, cy + H * 0.07, u * 0.04, "#d8d890");
    if (detail) { g.strokeStyle = "#5a5a2a"; g.lineWidth = u * 0.012; g.beginPath(); g.moveTo(cx + W * 0.33, cy); g.lineTo(cx + W * 0.42, cy - H * 0.04); g.stroke(); }
  } else if (id === "tetard") {
    g.fillStyle = "#2a3a2a"; g.beginPath(); g.moveTo(cx - W * 0.08, cy); g.quadraticCurveTo(cx - W * 0.3, cy - H * 0.2, cx - W * 0.46, cy - H * 0.04); g.quadraticCurveTo(cx - W * 0.3, cy + H * 0.2, cx - W * 0.08, cy); g.fill();
    ell(cx - W * 0.02, cy, W * 0.2, H * 0.17, "#3a4a32"); ell(cx + W * 0.12, cy, W * 0.14, H * 0.13, "#44563a");
    ell(cx - W * 0.02, cy - H * 0.04, W * 0.12, H * 0.06, "rgba(255,255,255,.18)");
    oeil(cx + W * 0.2, cy - H * 0.07, u * 0.03, "#f0e8c0");
    g.fillStyle = "rgba(200,160,70,.7)"; if (detail) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx - W * 0.05 + (i % 3) * W * 0.06, cy - H * 0.02 + Math.floor(i / 3) * H * 0.06, u * 0.01, 0, 6.283); g.fill(); }
  } else if (id === "triton") {
    g.strokeStyle = "#4a4a2a"; g.lineWidth = Math.max(3, u * 0.022);
    for (const [dx, s] of [[0.1, -1], [0.1, 1], [-0.14, -1], [-0.14, 1]]) { g.beginPath(); g.moveTo(cx + W * dx, cy + s * H * 0.05); g.lineTo(cx + W * (dx + 0.03), cy + s * H * 0.2); g.lineTo(cx + W * (dx - 0.01), cy + s * H * 0.27); g.stroke(); }
    g.fillStyle = "#6a6a3a"; g.beginPath(); g.moveTo(cx - W * 0.2, cy - H * 0.06); g.quadraticCurveTo(cx - W * 0.36, cy - H * 0.1, cx - W * 0.46, cy + H * 0.12); g.quadraticCurveTo(cx - W * 0.34, cy + H * 0.02, cx - W * 0.2, cy + H * 0.06); g.fill();
    ell(cx - W * 0.02, cy, W * 0.24, H * 0.085, "#7c7c42"); ell(cx + W * 0.2, cy, W * 0.1, H * 0.08, "#8a8a4c");
    g.fillStyle = "#e8964a"; ell(cx - W * 0.02, cy + H * 0.03, W * 0.2, H * 0.03, "#e8964a");
    oeil(cx + W * 0.24, cy - H * 0.03, u * 0.024);
    g.strokeStyle = "#c86a4a"; g.lineWidth = Math.max(2, u * 0.01); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + W * 0.14, cy + s * H * 0.03); g.lineTo(cx + W * 0.1 - k * W * 0.02, cy + s * (H * 0.1 + k * H * 0.03)); g.stroke(); }
  } else if (id === "limnee") {
    g.fillStyle = "#c8c0a0"; g.beginPath(); g.moveTo(W * 0.12, cy + H * 0.3); g.quadraticCurveTo(W * 0.14, cy + H * 0.08, W * 0.6, cy + H * 0.12); g.quadraticCurveTo(W * 0.8, cy + H * 0.02, W * 0.86, cy - H * 0.1); g.lineTo(W * 0.9, cy - H * 0.06); g.quadraticCurveTo(W * 0.92, cy + H * 0.22, W * 0.86, cy + H * 0.3); g.closePath(); g.fill();
    g.fillStyle = "#b8b090"; for (const [x, y] of [[0.88, -0.1], [0.82, -0.04]]) { g.beginPath(); g.moveTo(W * x, cy + H * y); g.lineTo(W * (x + 0.02), cy + H * (y - 0.16)); g.lineTo(W * (x + 0.08), cy + H * (y - 0.02)); g.closePath(); g.fill(); }
    g.fillStyle = "#111"; g.beginPath(); g.arc(W * 0.89, cy - H * 0.08, u * 0.016, 0, 6.283); g.fill();
    g.fillStyle = "#c28a4a"; g.beginPath(); g.moveTo(W * 0.5, cy - H * 0.42); g.quadraticCurveTo(W * 0.78, cy - H * 0.08, W * 0.66, cy + H * 0.16); g.quadraticCurveTo(W * 0.4, cy + H * 0.24, W * 0.28, cy + H * 0.14); g.quadraticCurveTo(W * 0.3, cy - H * 0.1, W * 0.5, cy - H * 0.42); g.fill();
    g.strokeStyle = "#8a5a28"; g.lineWidth = Math.max(2, u * 0.014); g.beginPath(); g.moveTo(W * 0.3, cy + H * 0.12); g.quadraticCurveTo(W * 0.5, cy + H * 0.06, W * 0.62, cy + H * 0.02); g.moveTo(W * 0.34, cy - H * 0.02); g.quadraticCurveTo(W * 0.5, cy - H * 0.08, W * 0.62, cy - H * 0.12); g.moveTo(W * 0.4, cy - H * 0.18); g.quadraticCurveTo(W * 0.5, cy - H * 0.22, W * 0.56, cy - H * 0.26); g.stroke();
  } else {   // daphnie
    if (!detail) {
      g.fillStyle = "rgba(255,255,255,.75)"; [[0.3, 0.35], [0.55, 0.5], [0.42, 0.68], [0.7, 0.3], [0.62, 0.72], [0.25, 0.6]].forEach(q => { g.beginPath(); g.arc(W * q[0], H * q[1], u * 0.025, 0, 6.283); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(W * q[0] + 2, H * q[1], u * 0.008, 0, 6.283); g.fill(); g.fillStyle = "rgba(255,255,255,.75)"; });
    } else {
      g.fillStyle = "rgba(240,248,250,.85)"; g.strokeStyle = "rgba(60,90,100,.7)"; g.lineWidth = Math.max(2, u * 0.01);
      g.beginPath(); g.ellipse(cx, cy + H * 0.02, W * 0.26, H * 0.2, 0.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx + W * 0.2, cy - H * 0.1, W * 0.1, H * 0.1, 0.2, 0, 6.283); g.fill(); g.stroke();
      g.strokeStyle = "#445"; g.lineWidth = Math.max(2.5, u * 0.014);
      g.beginPath(); g.moveTo(cx + W * 0.25, cy - H * 0.16); g.lineTo(cx + W * 0.38, cy - H * 0.3); g.lineTo(cx + W * 0.32, cy - H * 0.38); g.moveTo(cx + W * 0.38, cy - H * 0.3); g.lineTo(cx + W * 0.46, cy - H * 0.34); g.stroke();
      g.beginPath(); g.moveTo(cx - W * 0.2, cy + H * 0.14); g.lineTo(cx - W * 0.34, cy + H * 0.2); g.stroke();
      oeil(cx + W * 0.23, cy - H * 0.1, u * 0.035);
      g.fillStyle = "#c8505a"; g.beginPath(); g.arc(cx + W * 0.04, cy - H * 0.03, u * 0.035, 0, 6.283); g.fill();
      g.strokeStyle = "rgba(60,120,80,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - W * 0.14, cy + H * 0.08); g.quadraticCurveTo(cx - W * 0.02, cy + H * 0.14, cx + W * 0.1, cy + H * 0.06); g.stroke();
      g.fillStyle = "rgba(160,100,40,.8)"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx - W * 0.1 + i * W * 0.05, cy + H * 0.1, u * 0.014, 0, 6.283); g.fill(); }
    }
  }
  g.restore();
}
function mr_canvas(id, w, h, detail, cl) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; if (cl) c.className = cl;
  const g = c.getContext("2d");
  if (g) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#d6eef0"); gr.addColorStop(1, "#7cb4bc"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(60,130,90,.45)"; g.lineWidth = Math.max(2, w * 0.012); for (let i = 0; i < 4; i++) { const x = w * (0.1 + i * 0.27); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + w * 0.04, h * 0.85, x - w * 0.02, h * 0.74); g.stroke(); }
    mr_dessin(g, id, w, h, detail);
  }
  return c;
}
function mr_img(id, w, h) { return mr_sauf(() => mr_canvas(id, w, h, false).toDataURL("image/png")) || ""; }

// ---------- matériaux et petits volumes ----------
const MA = {}, GE = {};
function mr_mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ""); return MA[k] || (MA[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, opt || {}))); }
function mr_geo(k, f) { return GE[k] || (GE[k] = f()); }
function mr_mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }

// ---------- état ----------
const MR = { monde: null, scene: null, groupe: null, pret: false, laPartie: null, dernier: 9, sites: [], obs: [], fenetre: false, bestioles: [], ouvert: -1, avert: 0, t: 0, accord: false, gerris: [], gerrisSite: null };

function mr_libre(x, z, r) {
  const m = MR.monde;
  if (Math.abs(x) > m.taille - 8 || Math.abs(z) > m.taille - 8) return false;
  if (m.depart && Math.hypot(x - m.depart.x, z - m.depart.z) < 3 + r) return false;
  for (const o of m.obstacles || []) { const rr = (o.r || 1) + r; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < rr * rr) return false; }
  const h0 = mr_sol(x, z);
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(mr_sol(x + dx, z + dz) - h0) > 0.4) return false;
  return true;
}
// le bord de l'étang : un point de la rive, un peu à l'écart de l'endroit des métamorphoses (au nord), sur un sol plat
function mr_placeEtang() {
  const m = MR.monde, C0 = { x: -63, z: 180 };
  const degs = []; for (let k = -180; k < 180; k += 7) if (k < 55 || k > 125) degs.push(k);
  const ecart = k => { const e = Math.abs(k + 110) % 360; return e > 180 ? 360 - e : e; };
  degs.sort((a, b) => ecart(a) - ecart(b));
  let secours = null;
  for (const deg of degs) {
    const a = deg * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a);
    let dedans = false, rive = 0;
    for (let r = 6; r < 46; r += 0.25) { const e = !!mr_sauf(() => m.dansLEau(C0.x + dx * r, C0.z + dz * r)); if (e) dedans = true; else if (dedans) { rive = r; break; } }
    if (!rive) continue;
    if (!secours) secours = { id: "etang", x: C0.x + dx * (rive + 0.7), z: C0.z + dz * (rive + 0.7), yaw: Math.atan2(-dx, -dz), nom: "l'étang", lx: dx, lz: dz };
    for (const off of [0.7, 1.2, 1.8]) {
      const x = C0.x + dx * (rive + off), z = C0.z + dz * (rive + off);
      if (mr_libre(x, z, 0.9)) return { id: "etang", x, z, yaw: Math.atan2(-dx, -dz), nom: "l'étang", lx: dx, lz: dz };
    }
  }
  if (secours) return secours;
  return { id: "etang", x: -63, z: 150, yaw: 0, nom: "l'étang", lx: 0, lz: -1 };
}
// le bord de la petite mare du refuge (visible seulement si la mare est installée)
function mr_placeRefuge() {
  let c = { x: -17, z: -22 }, i = 2, n = 7;
  mr_sauf(() => { const D = window.refugeDonnees; c = D.R_CENTRE; n = D.AMENAGEMENTS.length; i = D.AMENAGEMENTS.findIndex(a => a.id === "mare"); });
  if (i < 0) i = 2;
  const a = -Math.PI / 2 + (i + 0.5) / n * 2 * Math.PI, mx = c.x + Math.cos(a) * 5.2, mz = c.z + Math.sin(a) * 5.2;
  const dx = Math.cos(a), dz = Math.sin(a);
  // le bord se pose du côté libre : vers l'extérieur du jardin, sinon sur les côtés, sinon vers le centre (maisons et piquets évités)
  let res = null;
  for (const [ux, uz, d] of [[dx, dz, 2.7], [-dz, dx, 2.6], [dz, -dx, 2.6], [-dx, -dz, 2.6], [dx, dz, 3.4]]) {
    const x = mx + ux * d, z = mz + uz * d;
    if (!res) res = { x, z, ux, uz };
    if (mr_libre(x, z, 1.1)) { res = { x, z, ux, uz }; break; }
  }
  return { id: "refuge", x: res.x, z: res.z, yaw: Math.atan2(-res.ux, -res.uz), nom: "la petite mare du refuge", lx: res.ux, lz: res.uz };
}

function mr_construire() {
  MR.sites = []; MR.bestioles = []; MR.gerris = [];
  const defs = [mr_placeEtang(), mr_placeRefuge()];
  const fix = new THREE.Group();
  defs.forEach(d => {
    const yb = mr_sol(d.x, d.z) + 0.1, c = Math.cos(d.yaw), s = Math.sin(d.yaw);
    const W = (lx, lz) => ({ x: d.x + lx * c + lz * s, z: d.z - lx * s + lz * c });   // local -> monde (+z local = vers l'eau)
    const bx = (w, h, dd, col, lx, ly, lz) => { const p = W(lx, lz), o = mr_mesh(mr_geo("b" + w + "," + h + "," + dd, () => new THREE.BoxGeometry(w, h, dd)), mr_mat(col), p.x, yb + ly, p.z); o.rotation.y = d.yaw; fix.add(o); return o; };
    // ponton bas : planches et quatre pieds
    for (let k = 0; k < 5; k++) bx(1.7, 0.07, 0.28, k % 2 ? 0x8a6a42 : 0x7a5c38, 0, 0.0, -0.66 + k * 0.33);
    bx(0.08, 0.1, 1.6, 0x5e4528, -0.8, -0.07, 0); bx(0.08, 0.1, 1.6, 0x5e4528, 0.8, -0.07, 0);
    for (const [lx, lz] of [[-0.78, -0.65], [0.78, -0.65], [-0.78, 0.65], [0.78, 0.65]]) bx(0.1, 0.55, 0.1, 0x5e4528, lx, -0.25, lz);
    // le bac blanc (fond, quatre bords, eau claire) et deux petits piquets
    bx(0.64, 0.03, 0.44, 0xf0f0ec, -0.5, 0.06, -0.3);
    bx(0.64, 0.2, 0.03, 0xf0f0ec, -0.5, 0.16, -0.51); bx(0.64, 0.2, 0.03, 0xf0f0ec, -0.5, 0.16, -0.09);
    bx(0.03, 0.2, 0.42, 0xf0f0ec, -0.82, 0.16, -0.3); bx(0.03, 0.2, 0.42, 0xf0f0ec, -0.18, 0.16, -0.3);
    bx(0.58, 0.012, 0.38, 0x8cc4d8, -0.5, 0.15, -0.3);
    bx(0.05, 0.9, 0.05, 0x6b4f2e, 0.7, 0.45, -0.62); bx(0.05, 0.9, 0.05, 0x6b4f2e, 0.4, 0.45, -0.62);
    const g = new THREE.Group(); g.position.set(d.x, yb, d.z); g.rotation.y = d.yaw;
    // l'épuisette (animée seulement pendant la pêche) : manche, cercle, filet vert
    const net = new THREE.Group(); net.position.set(0.55, 0.55, -0.62); g.add(net);
    const L = 1.3;
    net.add(mr_mesh(mr_geo("manche", () => new THREE.CylinderGeometry(0.018, 0.022, L, 6)), mr_mat(0x9a7a4a), 0, L / 2, 0));
    const cercle = mr_mesh(mr_geo("cercle", () => new THREE.TorusGeometry(0.17, 0.014, 5, 14)), mr_mat(0xb8b8b0), 0, L, 0); cercle.rotation.x = Math.PI / 2; net.add(cercle);
    net.add(mr_mesh(mr_geo("filet", () => new THREE.SphereGeometry(0.17, 8, 5, 0, 6.283, 0, 1.5708)), mr_mat(0x5aa86a, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, L, 0));
    net.rotation.x = 0.25; net.rotation.z = -0.1;
    MR.groupe.add(g);
    const bac = W(-0.5, -0.3);
    MR.sites.push({ d, x: d.x, z: d.z, yb, g, net, etat: 0, dip: -1, bs: [], bac, actif: d.id === "etang", obsRef: null, c: { x: d.x, z: d.z } });
  });
  mr_fus(fix); MR.groupe.add(fix);
  // 3 petites taches dans le bac (réutilisées), visibles seulement quand le bac est plein
  for (let i = 0; i < 3; i++) { const m = mr_mesh(mr_geo("bete", () => new THREE.SphereGeometry(1, 7, 5)), mr_mat(0xffffff), 0, 0.2, 0); m.material = new THREE.MeshLambertMaterial({ color: 0xffffff }); m.visible = false; MR.groupe.add(m); MR.bestioles.push(m); }
  // deux gerris sur l'eau de l'étang (animés seulement de près)
  const sE = MR.sites[0];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    g.add(mr_mesh(mr_geo("gc", () => new THREE.BoxGeometry(0.1, 0.012, 0.03)), mr_mat(0x2a2a22), 0, 0, 0));
    for (const r of [0.5, 0, -0.5]) { const l = mr_mesh(mr_geo("gl", () => new THREE.BoxGeometry(0.02, 0.004, 0.26)), mr_mat(0x3a3a2c), 0, 0, 0); l.rotation.y = r; g.add(l); }
    g.visible = false; MR.groupe.add(g); MR.gerris.push({ g, i });
  }
  MR.gerrisSite = sE;
  MR.sites[1].g.visible = false;
  mr_obstacles();
}
function mr_obstacles() {   // un petit rond autour du bac, seulement pour les bords présents (références gardées pour pouvoir les retirer)
  const L = MR.monde && MR.monde.obstacles; if (!L) return;
  let change = false;
  MR.sites.forEach(s => {
    if (s.actif && !s.obsRef) { const n = L.length; mr_sauf(() => MR.monde.ajouterObstacles([{ x: s.bac.x, z: s.bac.z, r: 0.45 }])); if (L.length > n) { s.obsRef = L[n]; MR.obs.push(L[n]); change = true; } }
    else if (!s.actif && s.obsRef) { const k = L.indexOf(s.obsRef); if (k >= 0) L.splice(k, 1); const j = MR.obs.indexOf(s.obsRef); if (j >= 0) MR.obs.splice(j, 1); s.obsRef = null; change = true; }
  });
  if (change) mr_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}
function mr_retirerObstacles() {
  if (!MR.monde) return;
  MR.obs.forEach(o => { const L = MR.monde.obstacles, k = L.indexOf(o); if (k >= 0) L.splice(k, 1); });
  MR.obs = []; MR.sites.forEach(s => { s.obsRef = null; });
  mr_sauf(() => { if (typeof reconstruireGrille === "function") reconstruireGrille(); });
}

// ---------- plonger l'épuisette et reverser le bac ----------
const MAT_ES = { gerris: [0x3a3426, 0.06, 0.012, 0.03], notonecte: [0xd2c08a, 0.06, 0.02, 0.03], libellule: [0x6e6a34, 0.07, 0.02, 0.03], tetard: [0x3a4a32, 0.05, 0.025, 0.04], triton: [0x7c7c42, 0.09, 0.02, 0.025], limnee: [0xc28a4a, 0.04, 0.04, 0.04], daphnie: [0xffffff, 0.015, 0.015, 0.015] };
function mr_montrerBestioles(site) {
  MR.bestioles.forEach((m, i) => {
    const id = site && site.bs[i]; if (!id) { m.visible = false; return; }
    const q = MAT_ES[id]; m.material.color.setHex(q[0]); m.scale.set(q[1], q[2], q[3]);
    const c = Math.cos(site.d.yaw), s = Math.sin(site.d.yaw), lx = -0.5 + (i - 1) * 0.17, lz = -0.3 + (i % 2 ? 0.05 : -0.05);
    m.position.set(site.d.x + lx * c + lz * s, site.yb + 0.17, site.d.z - lx * s + lz * c); m.rotation.y = site.d.yaw + i * 1.3; m.visible = true;
  });
}
function mr_plonger(i) {
  const s = MR.sites[i], d = mr_donnees(); if (!s || !d || !s.actif) return;
  if (MR.ouvert >= 0 && MR.ouvert !== i) { mr_msg("Remets d'abord dans l'eau ce que tu as pris, là où tu l'as pris !"); return; }
  if (mr_meteoIci(s) === "orage") { mr_msg("Orage : on s'éloigne de l'eau et on s'abrite. On reviendra !"); return; }
  const h = mr_heure();
  if (h < 6 || h >= 21) { mr_msg("Trop sombre au bord de l'eau. Reviens de jour, avec un adulte !"); return; }
  if (mr_gelee(s)) { mr_msg("Eau gelée : on ne casse pas la glace et on ne marche pas dessus !", 5200); return; }
  if (s.etat === 1) { mr_ouvrirBac(i); return; }
  if (!MR.accord && !d.vues.regles && d.n === 0) { mr_accord(i); return; }
  mr_pecher(i);
}
function mr_pecher(i) {
  const s = MR.sites[i], d = mr_donnees(); if (!s || !d || s.dip >= 0 || s.etat === 1) return;
  MR.accord = true; d.n++;
  s.dip = 0; s.tirage = mr_tirer(mr_saison(), Math.floor(Math.random() * 100000) + d.n * 17 + mr_jour());
  mr_sauf(() => sonEffet("pas"));
  if (mr_reduit()) mr_finPeche(s, i);
}
function mr_finPeche(s, i) {
  s.dip = -1; s.etat = 1; MR.ouvert = i; s.bs = s.tirage || []; s.net.rotation.x = 0.25;
  mr_montrerBestioles(s); mr_sauf(() => sonEffet("soin")); mr_sauf(() => sauver());
  mr_ouvrirBac(i, "L'épuisette est remontée : regarde dans le bac !");
}
function mr_reverser(i) {
  const s = MR.sites[i]; if (!s) return;
  if (s.etat === 1) { s.etat = 0; MR.ouvert = -1; const d = mr_donnees(); if (d) d.rendu++; mr_montrerBestioles(null); mr_sauf(() => sonEffet("soin")); mr_sauf(() => sauver()); }
  mr_fermer();
  mr_msg("Bêtes remises à l'eau, merci ! Lave-toi les mains avec un adulte.", 4800);
}

// ---------- fenêtre (même style que les autres, préfixe mr_) ----------
let fond = null, cleTouche = null, etatAvant = "pre";
function mr_css() {
  if (document.getElementById("mr_css")) return;
  const s = document.createElement("style"); s.id = "mr_css";
  s.textContent =
    "#mr_fond{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,18,28,.78);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
    "#mr_boite{background:#eef6f5;color:#1c2f33;border-radius:16px;border:6px solid #3f86a0;padding:16px;width:100%;max-width:640px;max-height:100%;overflow:auto;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.5)}" +
    "#mr_boite h2{margin:0 0 8px;text-align:center}.mr_p{margin:6px 0;line-height:1.45}.mr_dom{background:#fff;border-left:6px solid #3f86a0;border-radius:8px;padding:8px 10px;margin:8px 0}" +
    ".mr_s{font-size:.88em;opacity:.85;margin-top:2px}.mr_ok{color:#1f6a3a;font-weight:700}.mr_no{color:#8a2a1a;font-weight:700}" +
    ".mr_nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}" +
    ".mr_b{font:inherit;font-weight:700;border:0;border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer;background:#bcdde6;color:#1c2f33}" +
    ".mr_b.mr_v{background:#2d6f8a;color:#fff}.mr_b.mr_g{background:#66707a;color:#fff}.mr_b[disabled]{opacity:.5;cursor:default}.mr_b:focus{outline:3px solid #e2b23a}" +
    ".mr_gr{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0}" +
    ".mr_be{font:inherit;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border:3px solid #3f86a0;border-radius:12px;background:#fff;cursor:pointer;color:#1c2f33;min-height:48px;flex:1 1 150px;max-width:190px}" +
    ".mr_be:focus{outline:3px solid #e2b23a}.mr_be canvas{width:100%;height:auto;border-radius:8px;display:block}" +
    ".mr_loupe{display:block;margin:6px auto;width:min(100%,360px);height:auto;border-radius:50%;border:8px solid #4a6a78;box-shadow:0 0 0 3px #a8c8d4,inset 0 0 18px rgba(0,0,0,.3)}" +
    ".mr_ch{display:flex;flex-direction:column;gap:8px;margin:8px 0}.mr_ch .mr_b{text-align:left}.mr_ch .mr_b.mr_bon{background:#4a9a60;color:#fff}" +
    ".mr_pt{display:flex;gap:6px;justify-content:center;margin:6px 0}.mr_pt i{width:12px;height:12px;border-radius:50%;background:#c4dce2}.mr_pt i.on{background:#2d6f8a}" +
    "@media (max-width:560px){#mr_boite{padding:12px}.mr_be{flex:1 1 40%}}";
  document.head.appendChild(s);
}
function mr_touches() { try { return touches; } catch (e) { return {}; } }
function mr_fermer() {
  if (!fond) return;
  window.removeEventListener("keydown", cleTouche, true);
  fond.remove(); fond = null; cleTouche = null; MR.fenetre = false;
  mr_sauf(() => VOIX.arreter());
  try { etat = etatAvant; } catch (e) { /* rien */ }
}
function mr_fenetre(titre, html, boutons, texteVoix, touchesF, apres) {
  mr_css();
  if (fond) { window.removeEventListener("keydown", cleTouche, true); fond.remove(); fond = null; }
  else { try { etatAvant = etat; if (etatAvant === "album") etatAvant = "pre"; etat = "album"; } catch (e) { etatAvant = "pre"; } }
  mr_sauf(() => { for (const k in mr_touches()) mr_touches()[k] = false; });
  MR.fenetre = true;
  fond = document.createElement("div"); fond.id = "mr_fond";
  fond.setAttribute("role", "dialog"); fond.setAttribute("aria-modal", "true"); fond.setAttribute("aria-label", titre);
  const b = document.createElement("div"); b.id = "mr_boite"; fond.appendChild(b);
  b.innerHTML = "<h2>" + esc(titre) + "</h2>" + html;
  if (apres) apres(b);
  const nav = document.createElement("div"); nav.className = "mr_nav"; b.appendChild(nav);
  (boutons || []).forEach(x => {
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "mr_b " + (x.cl || ""); bt.textContent = x.t;
    if (x.off) bt.disabled = true; else bt.addEventListener("click", x.f);
    nav.appendChild(bt);
  });
  if (typeof VOIX !== "undefined") {
    const bv = VOIX.bouton(() => texteVoix || b.innerText, "mr_b mr_g"); if (bv) nav.appendChild(bv);
    VOIX.arreter(); if (texteVoix) VOIX.lire(texteVoix, { origine: "mare" });
  }
  const fer = document.createElement("button"); fer.type = "button"; fer.className = "mr_b mr_g"; fer.id = "mr_fermer"; fer.textContent = "Fermer"; fer.addEventListener("click", () => { mr_fermer(); mr_rappel(); }); nav.appendChild(fer);
  cleTouche = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); mr_fermer(); mr_rappel(); }
    else if (touchesF && touchesF[e.key] && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) { e.preventDefault(); e.stopPropagation(); touchesF[e.key](); }
    else if (!/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) e.stopPropagation();
  };
  window.addEventListener("keydown", cleTouche, true);
  document.body.appendChild(fond);
  const prem = b.querySelector("button:not([disabled])") || fer; prem.focus();
  b.scrollTop = 0;
}
function mr_rappel() { if (MR.ouvert >= 0) mr_msg("Le bac est plein : appuie sur E près de lui pour reverser les bêtes.", 4200); }

// ---------- fenêtres : l'accord, le bac, la loupe, les règles, le jeu ----------
function mr_accord(i) {
  const h = "<p class='mr_p'>Au bord de l'eau, on observe toujours <b>avec un adulte</b>, tout près de toi. On reste sur le bord plat : <b>on ne se penche pas et on n'entre pas dans l'eau</b>. On regarde quelques minutes, puis on remet tout dans l'eau, là où on l'a pris.</p><p class='mr_p mr_s'>Dans le jeu aussi, fais comme dans la vraie vie : un adulte reste à côté de toi.</p>";
  mr_fenetre("Avec un adulte !", h, [
    { t: "Mon adulte est là : plonger doucement (1)", cl: "mr_v", f: () => { mr_fermer(); mr_pecher(i); } },
    { t: "Pas maintenant", cl: "mr_g", f: () => mr_fermer() },
  ], "Avec un adulte ! Au bord de l'eau, on observe toujours avec un adulte tout près de toi. On ne se penche pas et on n'entre pas dans l'eau. On regarde quelques minutes, puis on remet tout dans l'eau, là où on l'a pris.", { "1": () => { mr_fermer(); mr_pecher(i); } });
}
function mr_ouvrirBac(i, message) {
  const s = MR.sites[i], d = mr_donnees(); if (!s || !d) return;
  const saison = mr_saison();
  let h = "";
  if (message) h += "<p class='mr_p mr_ok' role='status'>" + esc(message) + "</p>";
  h += "<p class='mr_p'>Tu as plongé l'épuisette tout doucement au bord de " + esc(s.d.nom) + "." + (saison === "hiver" ? " C'est l'hiver : l'eau est froide et les petites bêtes sont moins nombreuses." : "") + "</p>";
  if (!s.bs.length) h += "<p class='mr_p mr_dom'>Rien aujourd'hui : elles sont cachées plus loin. Ce n'est pas grave !</p>";
  else h += "<p class='mr_p'>Touche une bête (ou le chiffre) pour l'observer à la loupe. On regarde sans toucher.</p>";
  h += "<div class='mr_gr' id='mr_gr'></div>";
  h += "<p class='mr_p mr_s'>Quand tu as fini, tu reverses le bac dans l'eau, là où tu as pêché. Les bêtes ne doivent pas rester au soleil.</p>";
  const T = {}; s.bs.forEach((id, k) => { T[String(k + 1)] = () => mr_loupe(i, id); }); T.r = () => mr_reverser(i); T.R = T.r;
  const voix = (message || "") + " Tu as plongé l'épuisette au bord de " + s.d.nom + ". " + (s.bs.length ? "Dans le bac, tu vois : " + s.bs.map(id => FICHES[id].nom).join(", ") + ". " : "Rien aujourd'hui. ") + "Quand tu as fini, reverse le bac dans l'eau.";
  mr_fenetre("Dans le bac", h, [
    { t: "Reverser dans l'eau (R)", cl: "mr_v", f: () => mr_reverser(i) },
    { t: "Les règles", cl: "mr_g", f: () => mr_regles(i) },
    { t: "Jeu : qui vit où ?", cl: "mr_g", f: () => mr_jeuDebut(i) },
  ], voix, T, b => {
    const gr = b.querySelector("#mr_gr");
    s.bs.forEach((id, k) => {
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "mr_be"; bt.setAttribute("aria-label", "Observer à la loupe : " + FICHES[id].nom);
      bt.appendChild(mr_canvas(id, 180, 120, false)); const sp = document.createElement("span"); sp.innerHTML = "<b>" + (k + 1) + ".</b> " + (id === "daphnie" ? "Petits points : " : "") + esc(FICHES[id].nom) + (d.vues[id] ? " ✔" : ""); bt.appendChild(sp);
      bt.addEventListener("click", () => mr_loupe(i, id)); gr.appendChild(bt);
    });
  });
}
function mr_loupe(i, id) {
  const F = FICHES[id]; if (!F) return;
  const rec = mr_fiche(id), d = mr_donnees();
  let h = "<div class='mr_pt' aria-hidden='true'>" + ESPECES.map(k => "<i class='" + (d.vues[k] ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<div id='mr_lp'></div>";
  h += "<div class='mr_dom'><b>" + esc(F.nom) + "</b><p class='mr_p'>" + esc(F.t) + "</p></div><div class='mr_dom'><b>Le savais-tu ?</b><p class='mr_p'>" + esc(F.s) + "</p></div>";
  if (rec) h += "<p class='mr_p mr_ok' role='status'>" + esc(rec.trim()) + "</p>";
  const retour = i >= 0 ? () => mr_ouvrirBac(i) : () => mr_menu();
  mr_fenetre("À la loupe : " + F.nom, h, [
    { t: i >= 0 ? "Retour au bac (1)" : "Retour (1)", cl: "mr_v", f: retour },
    ...(i >= 0 ? [{ t: "Reverser (R)", f: () => mr_reverser(i) }] : []),
  ], F.nom + ". " + F.t + " Le savais-tu ? " + F.s + rec, i >= 0 ? { "1": retour, r: () => mr_reverser(i), R: () => mr_reverser(i) } : { "1": retour }, b => {
    const c = mr_canvas(id, 360, 360, true, "mr_loupe"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Dessin agrandi : " + F.nom); b.querySelector("#mr_lp").appendChild(c); const lg = document.createElement("p"); lg.className = "mr_p mr_s"; lg.style.textAlign = "center"; lg.textContent = "Sous la loupe : " + (LEGENDE[id] || ""); b.querySelector("#mr_lp").appendChild(lg);
  });
}
function mr_regles(i) {
  const rec = mr_fiche("regles");
  const retour = i >= 0 ? () => mr_ouvrirBac(i) : () => mr_menu();
  mr_fenetre("Les règles de l'observateur de la mare", "<div class='mr_dom'><b>" + esc(PAGE_REGLES.t) + "</b><p class='mr_p'>" + esc(PAGE_REGLES.s) + "</p></div>" + (rec ? "<p class='mr_p mr_ok' role='status'>" + esc(rec.trim()) + "</p>" : ""),
    [{ t: "Retour (1)", cl: "mr_v", f: retour }], PAGE_REGLES.t + ". " + PAGE_REGLES.s, { "1": retour });
}

// ---------- le petit jeu « Qui vit où dans la mare ? » ----------
let jeuS = null;
function mr_jeuDebut(retourSite) {
  const d = mr_donnees(); if (!d) return;
  const zq = QUESTIONS.map((q, k) => k).filter(k => QUESTIONS[k].z === 1), aq = QUESTIONS.map((q, k) => k).filter(k => QUESTIONS[k].z === 0);
  const a = Math.floor(Math.random() * zq.length), b = (a + 1 + Math.floor(Math.random() * (zq.length - 1))) % zq.length, c = Math.floor(Math.random() * aq.length);
  const L = [zq[a], zq[b], aq[c]];
  jeuS = { L, m: 0, faute: 0, site: typeof retourSite === "number" ? retourSite : -1 };
  mr_jeuManche();
}
function mr_jeuManche(msg, bon) {
  const d = mr_donnees(); if (!d || !jeuS) return;
  const Q = QUESTIONS[jeuS.L[jeuS.m]];
  let h = "<div class='mr_pt' aria-hidden='true'>" + jeuS.L.map((x, k) => "<i class='" + (k <= jeuS.m ? "on" : "") + "'></i>").join("") + "</div>";
  h += "<p class='mr_p'><b>Manche " + (jeuS.m + 1) + " sur 3</b> : " + esc(Q.q) + "</p><div class='mr_ch' id='mr_ch'></div><div id='mr_rep'>" + (msg ? "<p class='mr_p " + (bon ? "mr_ok" : "mr_no") + "' role='status'>" + esc(msg) + "</p>" : "") + "</div>";
  const T = {}; Q.c.forEach((x, k) => { T[String(k + 1)] = () => mr_jeuRep(k); });
  mr_fenetre("Qui vit où dans la mare ?", h, [], "Qui vit où dans la mare ? Manche " + (jeuS.m + 1) + ". " + Q.q + " " + Q.c.map((x, k) => (k + 1) + ", " + x + ". ").join("") + (msg || ""), T, bx => {
    const ch = bx.querySelector("#mr_ch");
    Q.c.forEach((x, k) => { const bt = document.createElement("button"); bt.type = "button"; bt.className = "mr_b" + (bon && k === Q.b ? " mr_bon" : ""); bt.textContent = (k + 1) + ". " + x; if (bon) bt.disabled = true; bt.addEventListener("click", () => mr_jeuRep(k)); ch.appendChild(bt); });
    if (bon) { const nav = document.createElement("div"); nav.className = "mr_nav"; const nx = document.createElement("button"); nx.type = "button"; nx.className = "mr_b mr_v"; nx.id = "mr_suite"; nx.textContent = jeuS.m >= 2 ? "Terminer" : "Manche suivante"; nx.addEventListener("click", () => { if (jeuS.m >= 2) mr_jeuFin(); else { jeuS.m++; mr_jeuManche(); } }); bx.querySelector("#mr_rep").appendChild(nx); setTimeout(() => nx.focus(), 30); }
  });
}
function mr_jeuRep(k) {
  if (!jeuS) return;
  const Q = QUESTIONS[jeuS.L[jeuS.m]];
  if (k === Q.b) mr_jeuManche("Bravo ! " + Q.ex, true);
  else { jeuS.faute++; mr_jeuManche("Pas tout à fait, ce n'est pas grave. " + Q.ex + " Essaie encore !", false); }
}
function mr_jeuFin() {
  const d = mr_donnees(); if (!d || !jeuS) return;
  const jour = mr_jour(), prem = d.jeu.n === 0, parfait = jeuS.faute === 0;
  const pieces = prem ? PIECES_JEU : (d.jeu.jour !== jour ? PIECES_JEU_JOUR : 0);
  d.jeu.n++; if (parfait) d.jeu.parfait++; d.jeu.jour = jour;
  mr_donner(pieces);
  mr_sauf(() => ajouterAuJournal("J'ai joué à « Qui vit où dans la mare ? » : " + (parfait ? "sans aucune erreur !" : "j'ai appris plein de choses.")));
  mr_sauf(() => sonEffet("soin")); mr_sauf(() => sauver());
  const st = jeuS.site; jeuS = null;
  mr_fenetre("Bravo !", "<p class='mr_p mr_ok' role='status'>La mare a de bons amis ! " + (parfait ? "Tout juste du premier coup." : "Les erreurs, c'est comme ça qu'on apprend.") + (pieces ? " (+" + pieces + " pièces)" : " (les pièces reviennent demain)") + "</p><p class='mr_p'>Chacun a sa place : le gerris sur l'eau, les daphnies entre deux eaux, la larve de libellule au fond.</p>",
    [{ t: "Rejouer (1)", cl: "mr_v", f: () => mr_jeuDebut(st) }, { t: st >= 0 && MR.sites[st] && MR.sites[st].etat === 1 ? "Retour au bac (2)" : "Menu (2)", cl: "mr_g", f: () => (st >= 0 && MR.sites[st] && MR.sites[st].etat === 1 ? mr_ouvrirBac(st) : mr_menu()) }], "Bravo ! La mare a de bons amis.",
    { "1": () => mr_jeuDebut(st), "2": () => (st >= 0 && MR.sites[st] && MR.sites[st].etat === 1 ? mr_ouvrirBac(st) : mr_menu()) });
}

// ---------- le menu (depuis le carnet) ----------
function mr_menu() {
  const d = mr_donnees(); if (!d) return;
  let h = "<p class='mr_p'>Au bord de l'étang, un petit ponton, une épuisette et un bac blanc. " + esc(REGLES) + "</p>";
  h += "<p class='mr_p'>Bêtes observées : <b>" + mr_nbVues(d) + " sur " + ESPECES.length + "</b>" + (mareComplet(mr_partie()) ? " · 🏆 Secrets de la mare" : "") + ".</p>";
  mr_fenetre("La mare et ses petites bêtes", h, [
    { t: "Qui vit où ? (jeu) (1)", cl: "mr_v", f: () => mr_jeuDebut() },
    { t: "Les règles (2)", cl: "mr_g", f: () => mr_regles(-1) },
    { t: "Voir le carnet (3)", cl: "mr_g", f: () => mr_versCarnet() },
  ], "La mare et ses petites bêtes. Bêtes observées : " + mr_nbVues(d) + " sur " + ESPECES.length + ". " + REGLES, { "1": () => mr_jeuDebut(), "2": () => mr_regles(-1), "3": () => mr_versCarnet() });
}
function mr_versCarnet() {
  mr_fermer(); mr_sauf(() => ouvrirCarnet());
  setTimeout(() => { try { k_onglet = "mare"; k_dessinerListe(); } catch (e) { /* rien */ } }, 60);
}
function ouvrirMare() { if (MR.pret && mr_partie()) mr_menu(); }

// ---------- l'invite « Appuie sur E » ----------
function mr_site(p, rmax) {
  let m = -1, dm = rmax || 2.8;
  MR.sites.forEach((s, i) => { if (!s.actif) return; const dd = Math.hypot(p.x - s.x, p.z - s.z); if (dd < dm) { dm = dd; m = i; } });
  return m;
}
function mareProche(p, rmax) {
  if (!MR.pret || !p || !mr_partie() || !MR.sites.length) return null;
  const i = mr_site(p, rmax);
  if (i < 0) return null;
  const s = MR.sites[i];
  if (s.dip >= 0) return { texte: "L'épuisette plonge doucement…", faire: () => {} };
  if (s.etat === 1) return { texte: "Appuie sur E pour regarder le bac ou reverser les bêtes dans l'eau", faire: () => mr_ouvrirBac(i) };
  // N17-6 : orage, nuit ou eau gelée : l'invite ne propose pas la pêche (E explique pourquoi pas)
  let non = false; try { non = mr_meteoIci(s) === "orage" || mr_heure() < 6 || mr_heure() >= 21 || mr_gelee(s); } catch (e) { non = false; }
  if (non) return { texte: "Pas d'épuisette pour le moment : appuie sur E pour savoir pourquoi", faire: () => mr_plonger(i) };
  return { texte: "Appuie sur E pour plonger doucement l'épuisette", faire: () => mr_plonger(i) };
}

// ---------- chaque image ----------
function majMare(dt, t, jp) {
  if (!MR.pret || !jp) return;
  const p = mr_partie();
  if (MR.laPartie !== p) { MR.laPartie = p; MR.dernier = 9; }
  MR.t = t || 0;
  // l'épuisette plonge (seulement pendant la pêche)
  MR.sites.forEach((s, i) => {
    if (s.dip >= 0) {
      // une autre fenêtre s'est ouverte (Échap, menu…) ou on s'est éloigné : la pêche est annulée, le bac ne s'ouvrira pas plus tard
      let ailleurs = false; try { ailleurs = etat !== "pre"; } catch (e) { /* rien */ }
      if (ailleurs || Math.hypot(jp.x - s.x, jp.z - s.z) > 9) { s.dip = -1; s.tirage = null; s.net.rotation.x = 0.25; return; }
      s.dip += (dt || 0.016) / 1.6;
      if (s.dip >= 1) mr_finPeche(s, i);
      else s.net.rotation.x = 0.25 + (2.2 - 0.25) * Math.sin(Math.PI * s.dip);
    }
  });
  // les gerris glissent doucement, seulement si on est près de l'étang
  const sE = MR.gerrisSite;
  if (sE && !mr_reduit() && MR.gerris[0] && MR.gerris[0].g.visible) {
    MR.gerris.forEach(q => { const a = MR.t * (0.25 + q.i * 0.1) + q.i * 3; q.g.position.x = sE.x - sE.d.lx * 3.2 + Math.cos(a) * 1.2 + q.i * 0.8; q.g.position.z = sE.z - sE.d.lz * 3.2 + Math.sin(a * 0.8) * 1.2; q.g.rotation.y = -a; });
  }
  MR.dernier += dt;
  if (MR.dernier < 1) return;
  const acc = MR.dernier; MR.dernier = 0;
  const e0 = MR.sites[0], pres = e0 ? Math.hypot(jp.x - e0.x, jp.z - e0.z) : 999;
  // la mare du refuge n'est là que si elle est installée
  const rf = MR.sites[1];
  if (rf) {
    const act = mr_refugeMare();
    if (act !== rf.actif) { rf.actif = act; mr_obstacles(); }
    rf.g.visible = act && Math.hypot(jp.x - rf.x, jp.z - rf.z) < 130;
  }
  if (e0) e0.g.visible = pres < 130;
  // l'eau doit exister là : les deux gerris seulement près de l'étang, hors hiver, hors gel
  MR.gerris.forEach(q => { q.g.visible = !!e0 && pres < 30 && mr_saison() !== "hiver" && !mr_gelee(e0); if (q.g.visible) { const niv = mr_sauf(() => MR.monde.niveauEau(q.g.position.x, q.g.position.z)); q.g.position.y = (isFinite(niv) ? niv : e0.yb - 0.2) + 0.02; } });
  if (p && MR.ouvert >= 0 && !MR.fenetre) {   // le bac est encore plein : message doux quand on s'éloigne, remise à l'eau toute seule si on est très loin
    const s = MR.sites[MR.ouvert], dd = Math.hypot(jp.x - s.x, jp.z - s.z);
    MR.avert -= acc;
    if (dd > 45) { s.etat = 0; MR.ouvert = -1; mr_montrerBestioles(null); mr_msg("Le bac a été reversé dans l'eau. Fais-le toi-même la prochaine fois !", 5000); }
    else if (dd > 6 && MR.avert <= 0) { MR.avert = 8; mr_msg("Attends ! Reverse le bac dans l'eau avant de partir : c'est leur maison.", 4500); }
  }
}

function construireMare(scene, monde) {
  MR.scene = scene; MR.monde = monde;
  if (MR.groupe && MR.groupe.parent) MR.groupe.parent.remove(MR.groupe);
  MR.groupe = new THREE.Group(); scene.add(MR.groupe);
  MR.obs = []; MR.laPartie = null; MR.ouvert = -1; MR.sites = []; MR.fenetre = false;
  mr_construire();
  MR.pret = true;
}

// ---------- l'onglet « Mare » du carnet ----------
function mareHtml() {
  const d = mr_donnees();
  let h = "<div id='mr_page' style='line-height:1.45'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><h3 style='margin:0;flex:1'>💧 La mare et ses petites bêtes</h3><button type='button' class='k_btn' onclick='mareEcouter()'>🔊 Écouter</button></div>";
  if (!d) return h + "<p>Les petites bêtes de la mare apparaissent quand une partie est lancée.</p></div>";
  h += "<p>Au bord de l'étang (et de la petite mare de ton refuge, si tu l'as installée), un ponton bas, une épuisette et un bac blanc. Appuie sur E pour plonger doucement l'épuisette, regarde à la loupe, puis reverse le bac dans l'eau. " + esc(REGLES) + "</p>";
  h += "<p><b>" + mr_nbVues(d) + " bête" + (mr_nbVues(d) > 1 ? "s" : "") + " sur " + ESPECES.length + "</b>" + (mareComplet(mr_partie()) ? " · 🏆 Trophée « Secrets de la mare »" : " (le trophée vient après " + NB_TROPHEE + ")") + " · jeu « Qui vit où dans la mare ? » joué " + d.jeu.n + " fois.</p>";
  ESPECES.forEach(id => {
    const F = FICHES[id];
    h += d.vues[id]
      ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #8ab;display:flex;gap:10px;align-items:flex-start'><img src='" + mr_img(id, 150, 100) + "' alt='Dessin : " + esc(F.nom) + "' style='width:110px;height:auto;border-radius:8px;flex:none'><div><b>" + esc(F.nom) + "</b><br>" + esc(F.t) + "<br><i>Le savais-tu ? " + esc(F.s) + "</i></div></div>"
      : "<div style='margin:10px 0;opacity:.7'>❔ <b>À découvrir</b><br>Indice : " + (id === "tetard" || id === "triton" ? "au printemps surtout, " : id === "gerris" ? "pas en hiver, " : "") + "plonge doucement l'épuisette au bord de l'eau.</div>";
  });
  h += d.vues.regles ? "<div style='margin:10px 0;padding:8px 0;border-top:1px dashed #8ab'><b>" + esc(PAGE_REGLES.t) + "</b><br>" + esc(PAGE_REGLES.s) + "</div>" : "";
  h += "<p><button type='button' class='k_btn' onclick='ouvrirMareJeu()'>Jouer à « Qui vit où dans la mare ? »</button></p></div>";
  return h;
}
function ouvrirMareJeu() { mr_sauf(() => { if (typeof fermerCarnet === "function") fermerCarnet(); }); setTimeout(() => { if (MR.pret) mr_jeuDebut(); }, 80); }
function mareEcouter() { mr_sauf(() => { const el = document.getElementById("mr_page"); VOIX.lire((el ? el.innerText : "") || "", { force: true, origine: "mare" }); }); }

function mareEssais() {
  const d = mr_donnees(), e = MR.sites[0];
  return { pret: MR.pret, c: e ? { x: e.x, z: e.z } : null, pos: MR.sites.filter(s => s.actif).map(s => ({ x: s.x, z: s.z })), donnees: d, fenetre: MR.fenetre,
    sites: MR.sites.map(s => ({ id: s.d.id, x: s.x, z: s.z, yb: s.yb, yaw: s.d.yaw, etat: s.etat, dip: s.dip, bs: s.bs, actif: s.actif, vis: s.g.visible, net: s.net.rotation.x })),
    obstacles: MR.obs.length, objets: MR.groupe ? MR.groupe.children.length : 0, tirer: mr_tirer, plonger: mr_plonger, reverser: mr_reverser, jeu: mr_jeuDebut, menu: mr_menu, ouvert: () => MR.ouvert,
    visibles: () => MR.bestioles.filter(m => m.visible).length, regles: mr_regles, loupe: mr_loupe, gelee: mr_gelee, accord: () => MR.accord, gerris: () => MR.gerris.filter(q => q.g.visible).length };
}

window.construireMare = construireMare; window.majMare = majMare; window.mareProche = mareProche; window.ouvrirMare = ouvrirMare; window.ouvrirMareJeu = ouvrirMareJeu;
window.mareHtml = mareHtml; window.mareEcouter = mareEcouter; window.mareComplet = mareComplet; window.mareEssais = mareEssais; window.mareRetirerObstacles = mr_retirerObstacles;
})();
