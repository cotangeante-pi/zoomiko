// activites.js : les ACTIVITÉS du jeu, de petits jeux en fenêtres HTML (pas de 3D) : pêche, cueillette, course de créatures,
// concours de beauté, photographe (album), fermier qui a perdu ses créatures, journal du village.
//
// INTERFACE (fonctions globales ; toutes les aides internes sont préfixées t_) :
//   ouvrirPeche(lieu)        lieu = "etang" ou "plage". À brancher : « Appuie sur E pour pêcher » quand le joueur est
//                            au bord de l'étang (à < 3 du bord) ou sur le sable de la plage. Petit jeu de timing :
//                            Espace (ou bouton) quand le bouchon est dans la zone verte. Prise = créature d'Eau sauvage
//                            (niveau proche de l'équipe), coquillage (partie.objets.coquillage) ou pièces.
//                            Pour la créature : appelle la globale lancerCombatSauvage(creature) SI elle existe
//                            (À AJOUTER dans jeu.js : fermer la fenêtre est déjà fait, etat vaut "pre" ; lancer un
//                            combat contre cette créature déjà créée par nouvelleCreature). Sinon un message « bientôt ».
//   ouvrirCueillette()       À brancher près d'un arbre fruitier ou d'un buisson (E : « secouer l'arbre »).
//                            Jeu de rythme (8 coups, Espace quand le cercle touche la cible) : partie.objets.fruit += n.
//   ouvrirCourse()           À brancher dans les villages (panneau « Course de créatures »). Choix d'une créature de l'équipe,
//                            course de 2 tours sur un circuit 2D (canvas) ; vitesse = stat Vitesse + appuis alternés sur
//                            ← / → (ou Q / D, ou boutons tactiles). Pièces selon la place.
//   ouvrirConcours()         À brancher dans les villages (estrade du « Concours de beauté »). Trois juges notent
//                            (niveau, amitié c.amitie si elle existe, accessoire c.accessoire si présent, hasard).
//   prendrePhoto(nom, estRare)  À appeler quand le joueur prend une photo (touche P par exemple) avec la créature visée
//                            (ou la plus proche). Une photo de créature rare est gardée dans partie.album ; renvoie
//                            "nouvelle" | "deja" | "pas-rare". Affiche un petit message (sans changer etat).
//   ouvrirAlbum()            À brancher chez le photographe du village (et/ou touche A) : album + mission
//                            « prends en photo 3 créatures rares » (récompense en pièces).
//   ouvrirFermier()          À brancher sur le personnage du fermier (village du pré). Donne la mission « retrouve
//                            3 créatures égarées », donne des indices, récompense à la fin.
//   placerEgarees(monde)     À appeler une fois après avoir créé le monde (et après avoir accepté la mission : on peut
//                            aussi la rappeler quand ouvrirFermier se ferme). Renvoie la liste des créatures encore
//                            perdues : [{id, nom, niv, x, y, z, creature}] (positions fixes, sauvegardées, loin des
//                            villages si monde.villages = [{x,z,rayon}] existe, y = monde.hauteurSol(x,z) si elle existe).
//                            L'assemblage y met un modèle (modele(nom)). Tableau vide si la mission n'est pas en cours.
//   egareeProche(joueurPos)  null, ou {texte, faire} (comme actionProche de villages.js) quand une égarée est à < 3 ;
//                            faire() la retrouve : l'assemblage retire alors son modèle (faire() renvoie l'id trouvé).
//   ouvrirJournal()          À brancher sur le panneau d'affichage du village (et/ou touche J). Derniers exploits.
//   ajouterAuJournal(texte)  À appeler partout : capture (« Tu as attrapé un Clapotin »), insigne, évolution, victoire…
//                            Marche même sans fenêtre ouverte ; sauvegarde.
//
// Pendant qu'une fenêtre est ouverte : etat = "activite" ; à la fermeture (Échap ou bouton Fermer) l'état d'avant revient.
// Pendant ce temps, jeu.js ne doit pas déplacer le joueur (il teste déjà etat === "pre").
// DONNÉES DE PARTIE ajoutées si absentes : partie.pieces, partie.objets {fruit, coquillage}, partie.vues [],
//   partie.journal [{texte, t}], partie.album [{nom, element, t}], partie.missions.fermier {etat, egarees[{id,nom,niv,x,z,trouvee}]},
//   partie.missions.photographe ("en cours" | "fait"). sauver() après chaque changement.
// Globales de jeu.js utilisées : partie, sauver, FICHE, CREATURES, nouvelleCreature, stats, etat, et si elles
//   existent : majEquipe, COULEUR, pastille, lancerCombatSauvage.
(function () {
"use strict";

// ---------- outils ----------
function t_hasard(a, b) { return a + Math.random() * (b - a); }
function t_choisir(l) { return l[Math.floor(Math.random() * l.length)]; }
function t_entier(a, b) { return Math.floor(t_hasard(a, b + 1)); }
function t_el(tag, classe, html) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (html != null) e.innerHTML = html;
  return e;
}
function t_btn(texte, f, classe, off) {
  const b = t_el("button", "t-btn " + (classe || ""));
  b.textContent = texte; b.disabled = !!off;
  b.addEventListener("click", f);
  return b;
}
function t_couleur(el) {
  const c = (typeof COULEUR !== "undefined" && COULEUR[el]) || 0xbbbbbb;
  return "#" + c.toString(16).padStart(6, "0");
}
function t_pastille(el) {
  if (typeof pastille === "function") return pastille(el);
  return `<span class="t-past" style="background:${t_couleur(el)}">${el}</span>`;
}
function t_etatLire() { try { return etat; } catch (e) { return "pre"; } }
function t_etatEcrire(v) { try { etat = v; } catch (e) { /* pas de variable etat */ } }
function t_donnees() {
  const p = partie;
  if (p.pieces == null) p.pieces = 100;
  if (!p.objets || typeof p.objets !== "object") p.objets = {};
  if (p.objets.fruit == null) p.objets.fruit = 0;
  if (p.objets.coquillage == null) p.objets.coquillage = 0;
  if (!Array.isArray(p.vues)) p.vues = [];
  if (!Array.isArray(p.journal)) p.journal = [];
  if (!Array.isArray(p.album)) p.album = [];
  if (!p.missions || typeof p.missions !== "object") p.missions = {};
  return p;
}
function t_enregistrer() {
  sauver();
  if (typeof majEquipe === "function") { try { majEquipe(); } catch (e) { /* pas d'interface */ } }
}
function t_niveauMoyen() { const e = partie.equipe; return e.reduce((s, c) => s + c.niv, 0) / e.length; }
function t_descCrea(c) {
  return `<b>${c.nom}</b> niv. ${c.niv} ${t_pastille(FICHE[c.nom].elements || FICHE[c.nom].element)}`;
}

// ---------- journal (utilisable partout) ----------
function ajouterAuJournal(texte) {
  if (typeof partie === "undefined" || !partie) return;
  t_donnees();
  partie.journal.push({ texte: String(texte), t: Date.now() });
  if (partie.journal.length > 60) partie.journal.splice(0, partie.journal.length - 60);
  sauver();
}

// ---------- style ----------
(function () {
  const s = document.createElement("style");
  s.textContent = `
  .t-fen{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,20,10,.55);padding:16px;z-index:60;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2a1f}
  .t-boite{background:rgba(255,255,255,.96);border-radius:16px;padding:20px;max-width:640px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .t-boite h2{margin:0 0 4px;font-size:24px}
  .t-sous{opacity:.7;font-size:14px;margin-bottom:10px}
  .t-pieces{float:right;background:#e2b23a;border-radius:10px;padding:3px 10px;font-weight:700}
  .t-ligne{display:flex;align-items:center;gap:10px;background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:6px 0}
  .t-ligne .t-txt{flex:1;font-size:15px}
  .t-btn{border:0;border-radius:10px;background:#2f7a2b;color:#fff;font:inherit;font-weight:600;padding:8px 16px;cursor:pointer}
  .t-btn:hover{background:#2f7a2b}.t-btn:disabled{background:#b9c2b6;cursor:default}
  .t-btn.gris{background:#6d7a6b}.t-btn.or{background:#e2b23a;color:#3a2c00}
  .t-msg{background:#fff6d8;border-radius:10px;padding:8px 12px;margin:8px 0;font-size:15px;min-height:22px}
  .t-past{display:inline-block;padding:2px 8px;border-radius:8px;color:#fff;font-size:12px;font-weight:600}
  .t-pied{margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
  .t-parole{font-size:17px;line-height:1.4;margin:10px 0}
  .t-eau{position:relative;height:130px;border-radius:12px;background:linear-gradient(#bfe6f7 0 38%,#4a9be0 38% 100%);overflow:hidden;margin:8px 0}
  .t-bouchon{position:absolute;left:50%;top:34%;width:16px;height:22px;margin-left:-8px;border-radius:50% 50% 45% 45%;background:linear-gradient(#e0483a 50%,#fff 50%);border:2px solid #333;transition:transform .15s}
  .t-bouchon.touche{animation:t-saut .35s infinite alternate}
  @keyframes t-saut{to{transform:translateY(14px)}}
  .t-barre{position:relative;height:30px;background:#dfe5dc;border-radius:8px;overflow:hidden;margin:8px 0}
  .t-zone{position:absolute;top:0;bottom:0;background:#6fcf6a;opacity:.85}
  .t-marque{position:absolute;top:2px;bottom:2px;width:8px;margin-left:-4px;background:#d9382a;border-radius:4px}
  .t-toile{display:block;width:100%;background:#d9f0c8;border-radius:12px;margin:6px 0}
  .t-cartes{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}
  .t-carte{background:#f4f6f1;border-radius:12px;padding:10px;text-align:center;font-size:14px}
  .t-photo{height:70px;border-radius:8px;margin-bottom:6px;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.4)}
  .t-toast{position:fixed;top:18px;left:50%;transform:translateX(-50%);background:rgba(30,40,30,.92);color:#fff;padding:10px 18px;border-radius:12px;z-index:70;font-family:system-ui,sans-serif;font-size:16px;max-width:90vw;text-align:center}
  .t-juge{background:#f4f6f1;border-radius:12px;padding:8px 12px;margin:6px 0}
  .t-note{float:right;font-weight:700;font-size:20px}`;
  document.head.appendChild(s);
})();

// ---------- fenêtre commune ----------
let t_fen = null; // { el, boite, avant, touche(e), nettoyer(), }

function t_fermer() {
  if (!t_fen) return;
  const f = t_fen; t_fen = null;
  if (f.nettoyer) { try { f.nettoyer(); } catch (e) { /* rien */ } }
  f.el.remove();
  t_etatEcrire(f.avant);
}
// remplir(boite, fen) construit le contenu ; fen.touche = function(e) pour le clavier ; fen.nettoyer = function() à la fermeture
function t_ouvrir(titre, sousTitre, remplir) {
  let avant = t_etatLire();
  if (t_fen) { avant = t_fen.avant; const ancien = t_fen; t_fen = null; if (ancien.nettoyer) ancien.nettoyer(); ancien.el.remove(); }
  if (avant === "activite") avant = "pre";
  t_donnees();
  const el = t_el("div", "t-fen"), boite = t_el("div", "t-boite");
  el.appendChild(boite); document.body.appendChild(el);
  const fen = { el, boite, avant, touche: null, nettoyer: null, titre, sousTitre, remplir };
  t_fen = fen;
  t_etatEcrire("activite");
  fen.rafraichir = function () {
    if (fen.nettoyer) { try { fen.nettoyer(); } catch (e) { /* rien */ } fen.nettoyer = null; }
    fen.touche = null;
    boite.innerHTML = "";
    boite.appendChild(t_el("div", "", `<span class="t-pieces">${partie.pieces} pièces</span><h2>${titre}</h2>` + (sousTitre ? `<div class="t-sous">${sousTitre}</div>` : "")));
    remplir(boite, fen);
    const pied = boite.querySelector(".t-pied") || boite.appendChild(t_el("div", "t-pied"));
    pied.appendChild(t_btn("Fermer", t_fermer, "gris"));
  };
  fen.rafraichir();
  return fen;
}
window.addEventListener("keydown", e => {
  if (!t_fen) return;
  if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); t_fermer(); return; }
  if (t_fen.touche) t_fen.touche(e);
  if ([" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) e.preventDefault();
}, true);

function t_toast(texte) {
  const d = t_el("div", "t-toast"); d.textContent = texte;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 3500);
}
function t_pied(boite) {
  let p = boite.querySelector(".t-pied");
  if (!p) { p = t_el("div", "t-pied"); boite.appendChild(p); }
  return p;
}
// boucle d'animation liée à la fenêtre : f(dt en secondes) ; renvoie une fonction pour l'arrêter
function t_boucle(fen, f) {
  let id = 0, dernier = null, actif = true;
  function pas(ms) {
    if (!actif) return;
    const dt = dernier == null ? 0 : Math.min(0.1, (ms - dernier) / 1000);
    dernier = ms;
    f(dt);
    id = requestAnimationFrame(pas);
  }
  id = requestAnimationFrame(pas);
  const arret = () => { actif = false; cancelAnimationFrame(id); };
  const ancien = fen.nettoyer;
  fen.nettoyer = () => { arret(); if (ancien) ancien(); };
  return arret;
}
function t_apres(fen, ms, f) {
  const id = setTimeout(f, ms);
  const ancien = fen.nettoyer;
  fen.nettoyer = () => { clearTimeout(id); if (ancien) ancien(); };
  return () => clearTimeout(id);
}
function t_espace(e) { return e.key === " " || e.key === "Enter" || e.code === "Space"; }

// =====================================================================
// 1. La pêche
// =====================================================================
const T_EAU = () => CREATURES.filter(c => petiteCourante(c) && c.element === "Eau").map(c => c.nom);

function ouvrirPeche(lieu) {
  lieu = lieu === "plage" ? "plage" : "etang";
  t_ouvrir(lieu === "plage" ? "Pêche à la plage" : "Pêche à l'étang",
    "Lance ta ligne, attends que ça morde, puis appuie sur Espace quand le bouchon est dans le vert.",
    (boite, fen) => {
      const eau = t_el("div", "t-eau"), bouchon = t_el("div", "t-bouchon");
      eau.appendChild(bouchon); boite.appendChild(eau);
      const msg = t_el("div", "t-msg", "Appuie sur Espace (ou sur Lancer) pour lancer la ligne."); boite.appendChild(msg);
      const barre = t_el("div", "t-barre"), zone = t_el("div", "t-zone"), marque = t_el("div", "t-marque");
      barre.append(zone, marque); boite.appendChild(barre);
      barre.style.visibility = "hidden";
      const pied = t_pied(boite);
      const bouton = t_btn("Lancer", () => agir(), "or"); pied.appendChild(bouton);
      let phase = "pret", annuler = null, temps = 0, centre = 0.5, largeur = 0.2, vitesse = 3, arret = null;

      function fin(texte, retour) {
        phase = "fini"; if (arret) arret(); if (annuler) annuler();
        barre.style.visibility = "hidden"; bouchon.classList.remove("touche");
        msg.textContent = texte;
        bouton.textContent = "Relancer"; bouton.disabled = false;
        if (retour) retour();
      }
      function prise() {
        const r = Math.random();
        const eauNoms = T_EAU();
        let creature = null;
        if (r < (lieu === "etang" ? 0.5 : 0.35) && eauNoms.length) {
          const niv = Math.max(2, Math.min(30, Math.round(t_niveauMoyen() - 2 + Math.random() * 3)));
          creature = nouvelleCreature(t_choisir(eauNoms), niv);
        } else if (r < (lieu === "etang" ? 0.75 : 0.8)) {
          if (lieu === "plage") { partie.objets.coquillage++; ajouterAuJournal("Tu as trouvé un joli coquillage à la plage."); t_enregistrer(); return { texte: "Tu as pêché un joli coquillage rosé !" }; }
          const n = t_entier(5, 15); partie.pieces += n; t_enregistrer(); return { texte: `Une vieille pièce brille au bout de la ligne : +${n} pièces !` };
        } else {
          const n = t_entier(8, 25); partie.pieces += n; t_enregistrer(); return { texte: `Tu as remonté une petite bourse : +${n} pièces !` };
        }
        return { creature };
      }
      function reussi() {
        const p = prise();
        if (!p.creature) { fin(p.texte); fen.rafraichirPieces(); return; }
        const c = p.creature;
        if (typeof evenementMission === "function") evenementMission("peche");
        if (!partie.vues.includes(c.nom)) partie.vues.push(c.nom);
        t_enregistrer();
        if (typeof enBalade === "function" && enBalade()) {   // balade tranquille : on regarde la créature pêchée, puis on la relâche
          if (typeof noterVue === "function") noterVue(c.nom);
          fin(`Un ${c.nom} a mordu ! Tu le regardes de près : il est noté dans ton carnet. Puis tu le remets doucement à l'eau.`);
          return;
        }
        fin(`Une créature a mordu : un ${c.nom} sauvage (niv. ${c.niv}) !`, () => {
          pied.insertBefore(t_btn("L'affronter", () => {
            const lancer = typeof lancerCombatSauvage === "function" ? lancerCombatSauvage : null;
            t_fermer();
            if (lancer) lancer(c); else t_toast(`Un ${c.nom} sauvage ! (le combat arrive bientôt)`);
          }), bouton);
          boite.querySelector(".t-sous").innerHTML = t_descCrea(c);
        });
      }
      fen.rafraichirPieces = () => { const p = boite.querySelector(".t-pieces"); if (p) p.textContent = partie.pieces + " pièces"; };

      function agir() {
        if (phase === "pret" || phase === "fini") {
          phase = "attente"; bouton.textContent = "Tirer !"; msg.textContent = "Le bouchon flotte… patience.";
          barre.style.visibility = "hidden";
          for (const b of pied.querySelectorAll(".t-btn")) if (b.textContent === "L'affronter") b.remove();
          annuler = t_apres(fen, t_hasard(1200, 3000), () => {
            phase = "touche"; temps = 0;
            largeur = 0.2; centre = t_hasard(0.2, 0.8); vitesse = t_hasard(2.5, 4);
            zone.style.left = (centre - largeur / 2) * 100 + "%"; zone.style.width = largeur * 100 + "%";
            barre.style.visibility = "visible"; bouchon.classList.add("touche");
            msg.textContent = "Ça mord ! Appuie sur Espace quand le bouchon est dans le vert !";
            arret = t_boucle(fen, dt => {
              temps += dt;
              const pos = 0.5 + 0.5 * Math.sin(temps * vitesse - Math.PI / 2 + 0.2);
              marque.style.left = pos * 100 + "%";
              barre.dataset.dans = Math.abs(pos - centre) < largeur / 2 ? "1" : "0";
              barre.dataset.pos = pos.toFixed(3);
              if (temps > 7) fin("Le poisson est reparti… Essaie encore !");
            });
          });
        } else if (phase === "attente") {
          fin("Trop tôt ! Le poisson a eu peur.");
        } else if (phase === "touche") {
          if (barre.dataset.dans === "1") reussi(); else fin("Raté ! Le poisson s'est échappé.");
        }
      }
      fen.touche = e => { if (t_espace(e) && !e.repeat) agir(); };
    });
}

// =====================================================================
// 2. La cueillette
// =====================================================================
function ouvrirCueillette() {
  t_ouvrir("Cueillette de fruits", "Secoue l'arbre au bon rythme : Espace quand le cercle touche la cible.", (boite, fen) => {
    const toile = t_el("canvas", "t-toile"); toile.width = 420; toile.height = 280; boite.appendChild(toile);
    const msg = t_el("div", "t-msg", "Appuie sur Espace (ou Commencer)."); boite.appendChild(msg);
    const pied = t_pied(boite);
    const bouton = t_btn("Commencer", () => agir(), "or"); pied.appendChild(bouton);
    const g = toile.getContext("2d");
    const CIBLE = 30, DUREE = 1.3, TOURS = 8;
    let phase = "pret", tour = 0, t = 0, fruits = 0, secoue = 0, pause = 0, rayon = 100;

    function dessin() {
      g.clearRect(0, 0, 420, 280);
      g.fillStyle = "#cfeaa8"; g.fillRect(0, 220, 420, 60);
      const dx = (typeof mouvementsReduits === "function" && mouvementsReduits()) ? 0 : Math.sin(secoue * 40) * secoue * 6;
      g.fillStyle = "#7a4a2a"; g.fillRect(195 + dx / 3, 130, 30, 100);
      g.fillStyle = "#4fae46";
      for (const [x, y, r] of [[210, 90, 70], [160, 120, 45], [260, 120, 45], [210, 50, 40]]) { g.beginPath(); g.arc(x + dx, y, r, 0, 7); g.fill(); }
      g.fillStyle = "#d9382a";
      for (const [x, y] of [[170, 100], [240, 80], [210, 125], [265, 125], [150, 125], [200, 60]]) { g.beginPath(); g.arc(x + dx, y, 7, 0, 7); g.fill(); }
      if (phase === "jeu" || phase === "attente") {
        g.lineWidth = 4; g.strokeStyle = "#fff"; g.beginPath(); g.arc(210, 175, CIBLE, 0, 7); g.stroke();
        g.strokeStyle = "#ee9a2a"; g.lineWidth = 6; g.beginPath(); g.arc(210, 175, Math.max(1, rayon), 0, 7); g.stroke();
      }
      g.fillStyle = "#333"; g.font = "bold 16px system-ui"; g.fillText(`Coup ${Math.min(tour, TOURS)} / ${TOURS}   Fruits : ${fruits}`, 10, 24);
    }
    function suivant() {
      if (tour >= TOURS) return finir();
      tour++; t = 0; phase = "jeu";
    }
    function finir() {
      phase = "fini";
      partie.objets.fruit += fruits;
      if (fruits) if (typeof evenementMission === "function") evenementMission("fruits", { n: fruits });
      if (fruits) ajouterAuJournal(`Tu as cueilli ${fruits} fruit${fruits > 1 ? "s" : ""} dans un arbre.`);
      t_enregistrer();
      msg.textContent = fruits ? `Bravo ! Tu rapportes ${fruits} fruit${fruits > 1 ? "s" : ""} (tu en as ${partie.objets.fruit}).` : "Aucun fruit cette fois… Réessaie !";
      bouton.textContent = "Recommencer"; bouton.disabled = false;
      toile.dataset.fini = "1";
    }
    function agir() {
      if (phase === "pret" || phase === "fini") {
        tour = 0; fruits = 0; delete toile.dataset.fini; msg.textContent = "Secoue !"; bouton.textContent = "Secouer !"; suivant();
      } else if (phase === "jeu") {
        const ecart = Math.abs(rayon - CIBLE);
        secoue = 0.6;
        if (ecart <= 5) { fruits += 2; msg.textContent = "Parfait ! Deux fruits tombent !"; }
        else if (ecart <= 12) { fruits += 1; msg.textContent = "Bien ! Un fruit tombe."; }
        else msg.textContent = "Trop tôt ou trop tard, rien ne tombe.";
        phase = "attente"; pause = 0.6;
      }
    }
    t_boucle(fen, dt => {
      secoue = Math.max(0, secoue - dt);
      if (phase === "jeu") {
        t += dt; rayon = 100 - (100 - 0) * (t / DUREE) + 0;
        rayon = 100 - 70 * (t / (DUREE * 0.78)) + 0; // atteint la cible (30) à 78 % du temps
        toile.dataset.ecart = (rayon - CIBLE).toFixed(1);
        if (t > DUREE) { msg.textContent = "Trop tard !"; phase = "attente"; pause = 0.5; }
      } else if (phase === "attente") { pause -= dt; if (pause <= 0) suivant(); }
      dessin();
    });
    fen.touche = e => { if (t_espace(e) && !e.repeat) agir(); };
  });
}

// =====================================================================
// 3. La course de créatures
// =====================================================================
function t_choixCreature(boite, fen, texte, surChoix) {
  boite.appendChild(t_el("div", "t-parole", texte));
  partie.equipe.forEach(c => {
    const s = stats(c);
    const l = t_el("div", "t-ligne", `<div class="t-txt">${t_descCrea(c)}<br><small>Vitesse ${s.vitesse}${c.amitie != null ? " · amitié " + c.amitie : ""}${c.accessoire ? " · " + (c.accessoire.nom || c.accessoire) : ""}</small></div>`);
    l.appendChild(t_btn("Choisir", () => surChoix(c)));
    boite.appendChild(l);
  });
}

function ouvrirCourse() {
  t_ouvrir("Course de créatures", "Deux tours de piste. Plus ta créature est rapide, mieux c'est ; aide-la en appuyant sur ← et → en alternance (ou Q et D).", (boite, fen) => {
    t_choixCreature(boite, fen, "Quelle créature veux-tu faire courir ?", c => lancer(c));
    function lancer(c) {
      boite.innerHTML = "";
      boite.appendChild(t_el("div", "", `<span class="t-pieces">${partie.pieces} pièces</span><h2>Course de créatures</h2>`));
      const toile = t_el("canvas", "t-toile"); toile.width = 560; toile.height = 300; boite.appendChild(toile);
      const msg = t_el("div", "t-msg", "Prêt ?"); boite.appendChild(msg);
      const pied = t_el("div", "t-pied"); boite.appendChild(pied);
      const g = toile.getContext("2d");
      const noms = CREATURES.filter(x => petiteCourante(x)).map(x => x.nom);
      const moyenne = c.niv;
      const coureurs = [{ nom: c.nom, el: FICHE[c.nom].element, vit: stats(c).vitesse, moi: true, d: 0, v: 0 }];
      for (let i = 0; i < 3; i++) {
        const nom = t_choisir(noms), niv = Math.max(2, Math.round(moyenne - 2 + Math.random() * 4));
        coureurs.push({ nom, el: FICHE[nom].element, vit: stats({ nom, niv }).vitesse, moi: false, d: 0, v: 0, phase: Math.random() * 6 });
      }
      const TOURS = 2, S = 220, R = 90, CX = 280, CY = 150;
      function point(d, voie) {
        const r = R + voie * 15, L = 2 * S + 2 * Math.PI * r;
        let m = ((d % 1) + 1) % 1 * L;
        if (m < S) return [CX - S / 2 + m, CY + r];
        m -= S; if (m < Math.PI * r) { const a = Math.PI / 2 - m / r; return [CX + S / 2 + Math.cos(a) * r, CY + Math.sin(a) * r]; }
        m -= Math.PI * r; if (m < S) return [CX + S / 2 - m, CY - r];
        m -= S; const a = -Math.PI / 2 - m / r; return [CX - S / 2 + Math.cos(a) * r, CY + Math.sin(a) * r];
      }
      let phase = "attente", cpt = 3, boost = 0, derniere = "", temps = 0, places = [];
      msg.textContent = "Appuie sur Espace (ou Partir) pour lancer le départ.";
      const partir = t_btn("Partir", () => agir(), "or"); pied.append(partir);
      const bg = t_btn("← Gauche", () => appui("g"), ""), bd = t_btn("Droite →", () => appui("d"), "");
      pied.insertBefore(bg, partir); pied.insertBefore(bd, partir);
      pied.appendChild(t_btn("Fermer", t_fermer, "gris"));

      function appui(cote) {
        if (phase !== "course") return;
        if (cote !== derniere) boost = Math.min(1, boost + 0.14); else boost = Math.max(0, boost - 0.05);
        derniere = cote;
      }
      function agir() {
        if (phase === "attente") { phase = "decompte"; cpt = 3; partir.disabled = true; partir.textContent = "…"; }
      }
      function dessin() {
        g.clearRect(0, 0, 560, 300);
        g.fillStyle = "#8fcf6a"; g.fillRect(0, 0, 560, 300);
        g.lineCap = "round"; g.strokeStyle = "#c9a873"; g.lineWidth = 4 * 15 + 12;
        g.beginPath(); for (let i = 0; i <= 120; i++) { const [x, y] = point(i / 120, 1.5); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
        g.strokeStyle = "#fff"; g.lineWidth = 3; const [a1, b1] = point(0, -0.5), [a2, b2] = point(0, 3.5);
        g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke();
        for (const r of [...coureurs].sort((x, y) => x.d - y.d)) {
          const i = coureurs.indexOf(r), [x, y] = point(r.d, i);
          g.fillStyle = t_couleur(r.el); g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
          g.lineWidth = r.moi ? 3 : 1.5; g.strokeStyle = r.moi ? "#fff" : "#333"; g.stroke();
          g.fillStyle = "#222"; g.font = "bold 11px system-ui"; g.textAlign = "center"; g.fillText(r.nom.slice(0, 2), x, y + 4);
        }
        g.textAlign = "left"; g.fillStyle = "#222"; g.font = "bold 14px system-ui";
        g.fillText(`Tour ${Math.min(TOURS, Math.floor(coureurs[0].d) + 1)} / ${TOURS}`, 10, 22);
        g.fillStyle = "#ddd"; g.fillRect(10, 30, 100, 10); g.fillStyle = "#ee9a2a"; g.fillRect(10, 30, 100 * boost, 10);
        if (phase === "decompte") { g.font = "bold 64px system-ui"; g.textAlign = "center"; g.fillStyle = "#c0392b"; g.fillText(Math.ceil(cpt), 280, 160); }
      }
      t_boucle(fen, dt => {
        if (phase === "decompte") {
          cpt -= dt; if (cpt <= 0) { phase = "course"; msg.textContent = "C'est parti ! Alterne ← et → !"; }
        } else if (phase === "course") {
          temps += dt; boost = Math.max(0, boost - 0.45 * dt);
          for (const r of coureurs) {
            if (r.fini) continue;
            let v;
            if (r.moi) v = 0.1 + r.vit * 0.0012 + boost * 0.05;
            else { r.phase += dt; v = 0.1 + r.vit * 0.0012 * 0.95 + 0.026 * (0.5 + 0.5 * Math.sin(r.phase * 1.3 + r.vit)); }
            r.d += v * dt;
            if (r.d >= TOURS) { r.d = TOURS; r.fini = true; places.push(r); }
          }
          const rang = [...coureurs].sort((x, y) => y.d - x.d).indexOf(coureurs[0]) + 1;
          toile.dataset.place = rang;
          if (coureurs[0].fini || places.length >= 4) finirCourse();
        }
        dessin();
      });
      function finirCourse() {
        phase = "fini";
        // ceux qui ne sont pas arrivés finissent derrière, selon leur avance
        const reste = coureurs.filter(r => !r.fini).sort((x, y) => y.d - x.d);
        const ordre = places.concat(reste);
        const place = ordre.indexOf(coureurs[0]) + 1;
        const prime = [60, 30, 15, 5][place - 1];
        partie.pieces += prime;
        if (typeof evenementMission === "function") evenementMission("course", { place });
        ajouterAuJournal(place === 1 ? `${c.nom} a gagné la course de créatures !` : `${c.nom} a fini ${place}e de la course de créatures.`);
        t_enregistrer();
        boite.querySelector(".t-pieces").textContent = partie.pieces + " pièces";
        toile.dataset.fini = "1"; toile.dataset.place = place; toile.dataset.prime = prime;
        msg.textContent = (place === 1 ? "Victoire ! " : `${place}e place. `) + `${c.nom} gagne ${prime} pièces.`;
        for (const b of [bg, bd]) b.remove();
        partir.disabled = false; partir.textContent = "Une autre course";
        partir.onclick = null;
        partir.replaceWith(t_btn("Une autre course", () => { fen.rafraichir(); }, "or"));
      }
      fen.touche = e => {
        const k = e.key.toLowerCase();
        if (t_espace(e) && !e.repeat) agir();
        else if (k === "arrowleft" || k === "q" || k === "a") appui("g");
        else if (k === "arrowright" || k === "d") appui("d");
      };
    }
  });
}

// =====================================================================
// 4. Le concours de beauté
// =====================================================================
function t_noteAmitie(c) {
  if (c.amitie == null) return null;
  const a = Number(c.amitie) || 0;
  return Math.max(0, Math.min(10, a <= 10 ? a : a <= 100 ? a / 10 : a / 25.5));
}
function ouvrirConcours() {
  t_ouvrir("Concours de beauté", "Trois juges regardent ta créature : son niveau, sa complicité avec toi, son allure.", (boite, fen) => {
    t_choixCreature(boite, fen, "Qui présentes-tu au concours ?", c => noter(c));
    function noter(c) {
      const limite = (x) => Math.max(1, Math.min(10, Math.round(x)));
      const am = t_noteAmitie(c);
      const acc = c.accessoire ? (c.accessoire.nom || c.accessoire) : null;
      const juges = [
        { nom: "Juge Galet", crit: "la force et l'expérience", note: limite(2 + c.niv / 3 + t_hasard(-1.5, 1.5)),
          mot: n => n >= 8 ? "Quelle belle expérience !" : n >= 5 ? "Un bon entraînement." : "Encore des progrès à faire." },
        { nom: "Juge Mousse", crit: "la complicité avec toi", note: limite((am == null ? 5 : 2 + am * 0.8) + t_hasard(-1.5, 1.5)),
          mot: n => n >= 8 ? "On voit que vous êtes inséparables !" : n >= 5 ? "Une belle entente." : "Passe plus de temps ensemble." },
        { nom: "Juge Pivoine", crit: "l'allure", note: limite(4 + (acc ? 3 : 0) + t_hasard(-1.5, 2.5)),
          mot: n => acc ? `Cet accessoire (${acc}) lui va très bien !` : n >= 6 ? "Un beau pelage bien brossé." : "Un petit accessoire serait joli." },
      ];
      const total = juges.reduce((s, j) => s + j.note, 0);
      const rang = total >= 24 ? 1 : total >= 18 ? 2 : total >= 12 ? 3 : 4;
      const prime = [120, 60, 30, 10][rang - 1];
      const fruits = rang === 1 ? 2 : 0;
      partie.pieces += prime; partie.objets.fruit += fruits;
      ajouterAuJournal(rang === 1 ? `${c.nom} a remporté le concours de beauté !` : `${c.nom} a participé au concours de beauté (${total}/30).`);
      t_enregistrer();
      boite.innerHTML = "";
      boite.appendChild(t_el("div", "", `<span class="t-pieces">${partie.pieces} pièces</span><h2>Concours de beauté</h2><div class="t-sous">${t_descCrea(c)}</div>`));
      for (const j of juges) boite.appendChild(t_el("div", "t-juge", `<span class="t-note">${j.note}/10</span><b>${j.nom}</b> <small>(${j.crit})</small><br>« ${j.mot(j.note)} »`));
      const titre = ["Première place ! Bravo !", "Deuxième place, très joli !", "Troisième place, bien joué !", "Merci d'avoir participé !"][rang - 1];
      const m = t_el("div", "t-msg", `<b>${titre}</b> Total ${total}/30 : ${prime} pièces${fruits ? " et 2 fruits" : ""}.`);
      m.dataset.total = total; m.dataset.rang = rang; m.dataset.prime = prime;
      boite.appendChild(m);
      const pied = t_pied(boite);
      pied.appendChild(t_btn("Un autre concours", () => fen.rafraichir(), "or"));
      pied.appendChild(t_btn("Fermer", t_fermer, "gris"));
    }
  });
}

// =====================================================================
// 5. Le photographe et l'album
// =====================================================================
const T_PHOTOS_VOULUES = 3, T_PRIME_PHOTO = 80;
function prendrePhoto(nom, estRare) {
  if (typeof partie === "undefined" || !partie || !FICHE[nom]) return "pas-rare";
  t_donnees();
  if (!estRare) { t_toast(`Clic ! Jolie photo de ${nom}, mais ce n'est pas une créature rare.`); return "pas-rare"; }
  if (partie.album.some(p => p.nom === nom)) { t_toast(`Tu as déjà un ${nom} dans ton album.`); return "deja"; }
  partie.album.push({ nom, element: FICHE[nom].element, t: Date.now() });
  if (!partie.vues.includes(nom)) partie.vues.push(nom);
  ajouterAuJournal(`Tu as photographié un ${nom} rare !`);
  t_enregistrer();
  t_toast(`Clic ! Photo d'un ${nom} rare ajoutée à l'album (${partie.album.length}).`);
  return "nouvelle";
}

// ---------- Concours photo (chez le photographe) ----------
// À la prise de photo (jeu.js, touche P), analyserPhoto(s) mesure le cadre (créature la plus centrée, taille à l'écran, rare,
// mouvement, heure, météo, zone) ; generique.js garde ce résultat avec la photo (champ info). Les anciennes photos n'en ont pas.
function analyserPhoto(s) {
  const info = { n: null, c: 0, t: 0, r: 0, m: 0, h: null, w: "", z: "" };
  try { info.h = Math.round(ambiance.heure * 10) / 10; } catch (e) { /* rien */ }
  try { info.w = ambiance.meteoActuelle() || ""; } catch (e) { /* rien */ }
  try { info.z = (typeof zoneCourante !== "undefined" && zoneCourante) || ""; } catch (e) { /* rien */ }
  try {
    camera.updateMatrixWorld();
    let best = null;
    for (const c of listeSauvages()) {
      if (c.retiree || !c.objet || c.objet.visible === false) continue;
      if (Math.hypot(c.x - joueur.position.x, c.z - joueur.position.z) > 40) continue;
      const box = new THREE.Box3().setFromObject(c.objet);
      if (box.isEmpty()) continue;
      const v = box.getCenter(new THREE.Vector3()).project(camera);
      if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
      const sc = 1 - Math.min(1, Math.hypot(v.x, v.y) / 1.2);
      if (!best || sc > best.sc) best = { c, sc, box };
    }
    if (best) {
      const b = best.box, xs = [];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) xs.push(new THREE.Vector3(x, y, z).project(camera).x);
      const c = best.c, f = FICHE[c.nom] || {};
      info.n = c.nom; info.c = Math.round(best.sc * 100) / 100;
      info.t = Math.round(Math.min(1, (Math.max(...xs) - Math.min(...xs)) / 2) * 100) / 100;
      info.r = (c.rare || (typeof CREATURES !== "undefined" && CREATURES.some(k => k.nom === c.nom && k.rare2))) ? 1 : 0;
      info.m = c.etat === "marche" ? 1 : 0;
    }
  } catch (e) { /* photo sans note précise */ }
  return info;
}
// Note une photo : { etoiles 1..5, texte } ; sans info (ancienne photo) : 2 étoiles et un mot gentil.
function noterPhoto(info) {
  if (!info || typeof info !== "object") return { etoiles: 2, texte: "Un joli souvenir ! Je ne sais pas comment elle a été prise, alors je la trouve simplement belle. Pour la prochaine, mets la créature au milieu et approche-toi." };
  const c = +info.c || 0, t = +info.t || 0, h = typeof info.h === "number" ? info.h : null;
  if (info.sv) return noterSouvenir(info, c, h);
  const doree = h != null && ((h >= 6 && h < 8.5) || (h >= 17 && h < 20.5));
  const nuit = h != null && (h < 5.5 || h >= 20.5);
  let pts = 1;
  pts += c >= 0.8 ? 1.5 : c >= 0.5 ? 1 : c >= 0.25 ? 0.5 : 0;
  if (c >= 0.5) pts += t >= 0.12 ? 1 : t >= 0.06 ? 0.5 : 0;
  pts += info.r ? 1 : 0; pts += info.m ? 0.5 : 0; pts += doree ? 0.5 : 0; pts += info.ap ? 1 : 0;   // info.ap : approche douce (approche.js)
  const etoiles = Math.max(1, Math.min(5, Math.round(pts)));
  const ouv = ["Un joli souvenir !", "Sympa, j'aime bien !", "Jolie photo, bravo !", "Quelle belle photo !", "Magnifique ! Une vraie photo de pro !"][etoiles - 1];
  let plus = "";
  if (doree) plus = h < 12 ? " Belle lumière du matin !" : " Belle lumière du soir !";
  else if (nuit) plus = " Une photo de nuit, c'est original !";
  if (info.r) plus += " Quelle créature rare !";
  if (info.ap) plus += " Photo réussie sans déranger !";
  let conseil;
  if (!info.n) conseil = "Essaie de garder la créature dans la photo.";
  else if (c < 0.5) conseil = "Essaie de mettre la créature au milieu de la photo.";
  else if (t < 0.06) conseil = "Essaie de t'approcher un peu.";
  else if (t < 0.12) conseil = "Un peu plus près et elle sera encore plus belle.";
  else if (!info.m) conseil = "Une créature qui bouge fait une photo pleine de vie.";
  else if (!doree) conseil = "Au lever ou au coucher du soleil, la lumière est magique.";
  else if (!info.r) conseil = "Les créatures rares font de super photos.";
  else conseil = "Continue comme ça !";
  return { etoiles, texte: `${ouv}${plus} ${conseil}` };
}
// Photo souvenir du retardateur (viseur.js) : info.sv = 1, info.d = 1 si la créature compagnon est dans la photo, info.v = 1 si tout le monde
// est entièrement dans le cadre, info.c = centrage (0 à 1). Critère « souvenir » : de 3 à 5 étoiles selon le cadrage et la lumière.
function noterSouvenir(info, c, h) {
  const duo = !!info.d, dedans = !!info.v;
  const doree = h != null && ((h >= 6 && h < 8.5) || (h >= 17 && h < 20.5));
  const nuit = h != null && (h < 5.5 || h >= 20.5);
  const moche = /pluie|orage|neige|brouillard/.test(info.w || "");
  let pts = 3;
  pts += dedans ? (c >= 0.75 ? 1 : c >= 0.5 ? 0.5 : 0) : 0;
  pts += doree ? 1 : (nuit || moche) ? 0 : 0.25;
  let etoiles = Math.max(3, Math.min(5, Math.round(pts)));
  if (!duo) etoiles = Math.min(etoiles, 4);
  const qui = duo ? "de vous deux" : "de toi";
  const ouv = etoiles >= 5 ? `Magnifique ! Quelle belle photo ${qui} !` : etoiles === 4 ? `Quelle belle photo ${qui} !` : `Quelle jolie photo ${qui} !`;
  let plus = "";
  if (doree) plus = h < 12 ? " Belle lumière du matin !" : " Belle lumière du soir !";
  else if (nuit) plus = " Une photo de nuit, c'est original !";
  let conseil;
  if (!dedans) conseil = "La prochaine fois, garde bien tout le monde dans la photo.";
  else if (c < 0.5) conseil = "Mettez-vous un peu plus au milieu de la photo.";
  else if (!duo) conseil = "Avec ta créature à côté de toi, ce sera encore mieux.";
  else if (!doree) conseil = "Au lever ou au coucher du soleil, la lumière est magique.";
  else conseil = "Continue comme ça !";
  return { etoiles, texte: `${ouv}${plus} ${conseil}` };
}
const T_PIECES_ETOILES = [0, 10, 20, 35, 50, 80];
function t_etoiles(n) { return "★".repeat(n) + "☆".repeat(5 - n); }
(function () {
  const s = document.createElement("style");
  s.textContent = `.t-cp{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin:8px 0}
  .t-cp button{border:3px solid transparent;border-radius:10px;background:#f4f6f1;padding:4px;font:inherit;font-size:13px;cursor:pointer;text-align:center}
  .t-cp button.sel{border-color:#e2b23a;background:#fff3c8}.t-cp img{width:100%;display:block;border-radius:6px}
  .t-res{display:flex;flex-wrap:wrap;gap:10px;background:#f4f6f1;border-radius:12px;padding:8px;margin:8px 0;align-items:flex-start}
  .t-res>div{flex:1 1 150px;min-width:0;overflow-wrap:anywhere}.t-res img{width:96px;border-radius:8px;flex:none}.t-res .t-et{font-size:22px;color:#d99a00;white-space:nowrap;line-height:1.1}
  .t-res .t-pr{font-size:14px;font-weight:700;color:#2f7a2b}`;
  document.head.appendChild(s);
})();
function ouvrirConcoursPhoto() {
  t_donnees();
  const choix = [];
  let resultats = null;
  t_ouvrir("Concours photo", "Choisis jusqu'à 3 photos de ton album. Je donne de 1 à 5 étoiles à chacune !", (boite, fen) => {
    const photos = typeof albumPhotos === "function" ? albumPhotos().reverse() : [];
    const cp = partie.concoursPhoto || (partie.concoursPhoto = { recomp: {}, cinq: 0 });
    if (resultats) {
      boite.appendChild(t_el("div", "t-parole", "« Voilà mes notes ! »"));
      let total = 0, objet = false;
      for (const r of resultats) {
        const l = t_el("div", "t-res", `<img alt="Photo de ${r.nom}" src="${r.img}"><div><b>${r.nom}</b><div class="t-et" aria-label="${r.etoiles} étoiles sur 5">${t_etoiles(r.etoiles)}</div><div>${r.texte}</div><div class="t-pr">${r.recompense}</div></div>`);
        boite.appendChild(l); total += r.pieces; objet = objet || r.objet;
      }
      boite.appendChild(t_el("div", "t-msg", `<b>${total ? `Tu gagnes ${total} pièces${objet ? " et un joli coquillage" : ""} !` : "Merci d'avoir participé !"}</b>`));
      for (const t of (resultats.trophees || [])) boite.appendChild(t_el("div", "t-msg", `<b>Trophée : ${t.nom} !</b> ${t.texte}`));
      const pied = t_pied(boite);
      pied.appendChild(t_btn("Choisir d'autres photos", () => { resultats = null; choix.length = 0; fen.rafraichir(); }, "or"));
      return;
    }
    if (!photos.length) { boite.appendChild(t_el("div", "t-msg", TOUCHES.texte("Ton album photo est vide. Approche-toi d'une créature et appuie sur P") + " (bouton P sur téléphone) pour la photographier !")); return; }
    boite.appendChild(t_el("div", "t-parole", `Photos choisies : <b>${choix.length} / 3</b>`));
    const grille = t_el("div", "t-cp");
    for (const ph of photos) {
      const b = t_el("button", choix.includes(ph.id) ? "sel" : "", `<img alt="" src="${ph.img}"><b>${ph.nom}</b>${cp.recomp[ph.id] ? `<br><small>${t_etoiles(cp.recomp[ph.id])}</small>` : ""}`);
      b.type = "button"; b.setAttribute("data-id", ph.id);
      b.addEventListener("click", () => {
        const i = choix.indexOf(ph.id);
        if (i >= 0) choix.splice(i, 1); else if (choix.length < 3) choix.push(ph.id);
        else { t_toast("Trois photos au maximum. Touche une photo choisie pour la retirer."); return; }
        fen.rafraichir();
      });
      grille.appendChild(b);
    }
    boite.appendChild(grille);
    const pied = t_pied(boite);
    pied.appendChild(t_btn(`Envoyer au concours (${choix.length})`, () => {
      const res = [];
      for (const id of choix) {
        const ph = photos.find(x => x.id === id); if (!ph) continue;
        const n = noterPhoto(ph.info), deja = cp.recomp[id] != null;
        const r = { nom: ph.nom, img: ph.img, etoiles: n.etoiles, texte: n.texte, pieces: 0, objet: false, recompense: "" };
        if (deja) r.recompense = "Cette photo a déjà reçu sa récompense.";
        else {
          cp.recomp[id] = n.etoiles; r.pieces = T_PIECES_ETOILES[n.etoiles]; partie.pieces += r.pieces;
          r.recompense = `+${r.pieces} pièces`;
          if (n.etoiles === 5) { partie.objets.coquillage++; cp.cinq = (cp.cinq || 0) + 1; r.objet = true; r.recompense += " et un joli coquillage"; }
          ajouterAuJournal(`Concours photo : ${ph.nom}, ${n.etoiles} étoile${n.etoiles > 1 ? "s" : ""}.`);
        }
        res.push(r);
      }
      let tr = [];
      try { if (typeof verifierTrophees === "function") tr = verifierTrophees(partie) || []; } catch (e) { /* rien */ }
      res.trophees = tr;
      t_enregistrer();
      resultats = res; fen.rafraichir();
    }, "or", !choix.length));
  });
}
function ouvrirAlbum() {
  t_ouvrir("Le photographe", "Mon métier : photographier les créatures rares. Aide-moi à remplir mon album !", (boite, fen) => {
    const p = partie, m = p.missions;
    const n = p.album.length;
    if (m.photographe == null) m.photographe = "en cours";
    const ok = n >= T_PHOTOS_VOULUES;
    if (m.photographe === "fait") boite.appendChild(t_el("div", "t-parole", "« Merci pour tes magnifiques photos ! Continue d'en prendre pour l'album. »"));
    else {
      boite.appendChild(t_el("div", "t-parole", `« Prends en photo ${T_PHOTOS_VOULUES} créatures rares (touche ${TOUCHES.k("photo")} près d'elles ; bouton P sur téléphone). » Photos : <b>${Math.min(n, T_PHOTOS_VOULUES)} / ${T_PHOTOS_VOULUES}</b>`));
      if (ok) {
        const l = t_el("div", "t-ligne", `<div class="t-txt">Ton album est assez rempli !</div>`);
        l.appendChild(t_btn(`Montrer (+${T_PRIME_PHOTO} pièces)`, () => {
          m.photographe = "fait"; p.pieces += T_PRIME_PHOTO;
          ajouterAuJournal("Le photographe a admiré ton album de créatures rares.");
          t_enregistrer(); fen.rafraichir();
        }, "or"));
        boite.appendChild(l);
      }
    }
    const lc = t_el("div", "t-ligne", `<div class="t-txt">Concours photo : je donne des étoiles à tes plus belles photos.</div>`);
    lc.appendChild(t_btn("Concours photo", () => ouvrirConcoursPhoto(), "or"));
    boite.appendChild(lc);
    boite.appendChild(t_el("h3", "", `Ton album (${n})`));
    if (!n) boite.appendChild(t_el("div", "t-msg", "Il est vide pour l'instant."));
    const cartes = t_el("div", "t-cartes");
    for (const ph of p.album) {
      const d = new Date(ph.t);
      cartes.appendChild(t_el("div", "t-carte", `<div class="t-photo" style="background:${t_couleur(ph.element)}">${ph.nom.slice(0, 2)}</div><b>${ph.nom}</b><br>${t_pastille(ph.element)}<br><small>${d.toLocaleDateString("fr-FR")}</small>`));
    }
    boite.appendChild(cartes);
  });
}

// =====================================================================
// 6. Le fermier qui a perdu ses créatures
// =====================================================================
const T_FERMIERES = ["Moussinet", "Trèflet", "Voletin", "Castorin", "Marmottin", "Suricou", "Clapotin", "Cactinet"];
function t_mission() { t_donnees(); const f = partie.missions.fermier; return f && typeof f === "object" ? f : null; }
function t_placer(f, monde) {
  const villages = (monde && monde.villages) || [];
  const rmax = (monde && monde.taille) || 50;
  for (const e of f.egarees) {
    if (e.x != null && e.z != null) continue;
    for (let essai = 0; essai < 60; essai++) {
      const a = Math.random() * Math.PI * 2, r = t_hasard(18, rmax - 4);
      const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
      if (villages.every(v => Math.hypot(x - v.x, z - v.z) > (v.rayon || 12) + 6)) { e.x = x; e.z = z; break; }
      e.x = x; e.z = z;
    }
  }
}
function placerEgarees(monde) {
  if (typeof partie === "undefined" || !partie) return [];
  const f = t_mission();
  if (!f || f.etat !== "en cours") return [];
  t_placer(f, monde); sauver();
  return f.egarees.filter(e => !e.trouvee).map(e => ({
    id: e.id, nom: e.nom, niv: e.niv, x: e.x, z: e.z,
    y: monde && typeof monde.hauteurSol === "function" ? monde.hauteurSol(e.x, e.z) : 0,
    creature: nouvelleCreature(e.nom, e.niv),
  }));
}
function t_trouver(id) {
  const f = t_mission();
  const e = f && f.egarees.find(x => x.id === id && !x.trouvee);
  if (!e) return null;
  e.trouvee = true;
  const reste = f.egarees.filter(x => !x.trouvee).length;
  ajouterAuJournal(`Tu as retrouvé ${e.nom}, une des créatures égarées du fermier.`);
  t_enregistrer();
  t_toast(reste ? `Tu as retrouvé ${e.nom} ! Encore ${reste} à chercher.` : `Tu as retrouvé ${e.nom} ! Elles sont toutes là : retourne voir le fermier.`);
  return id;
}
function egareeProche(pos) {
  if (typeof partie === "undefined" || !partie || !pos) return null;
  const f = t_mission();
  if (!f || f.etat !== "en cours") return null;
  const pz = pos.z != null ? pos.z : pos.y;
  const e = f.egarees.find(x => !x.trouvee && x.x != null && Math.hypot(pos.x - x.x, pz - x.z) < 3);
  if (!e) return null;
  return { texte: `Appuie sur E pour rassurer ${e.nom} et la ramener`, faire: () => t_trouver(e.id) };
}
function t_direction(x, z) {
  const ns = z < -8 ? "au nord" : z > 8 ? "au sud" : "", eo = x > 8 ? "à l'est" : x < -8 ? "à l'ouest" : "";
  return [ns, eo].filter(Boolean).join(" ") || "tout près";
}
function ouvrirFermier() {
  t_ouvrir("Le fermier", "Un fermier au chapeau de paille, l'air inquiet.", (boite, fen) => {
    const f = t_mission();
    if (!f) {
      boite.appendChild(t_el("div", "t-parole", "« Oh là là ! Trois de mes petites bêtes sont sorties de l'enclos et se sont perdues dans la nature. Peux-tu les retrouver ? »"));
      const l = t_el("div", "t-ligne", `<div class="t-txt">Retrouve 3 créatures égarées. Récompense : 100 pièces et 3 fruits.</div>`);
      l.appendChild(t_btn("D'accord !", () => {
        const noms = T_FERMIERES.filter(n => FICHE[n]).sort(() => Math.random() - 0.5).slice(0, 3);
        partie.missions.fermier = { etat: "en cours", egarees: noms.map((nom, i) => ({ id: i + 1, nom, niv: Math.max(2, Math.round(t_niveauMoyen() - 1)), x: null, z: null, trouvee: false })) };
        ajouterAuJournal("Un fermier t'a demandé de retrouver ses trois créatures égarées.");
        t_enregistrer(); fen.rafraichir();
      }, "or"));
      boite.appendChild(l);
    } else if (f.etat === "fait") {
      boite.appendChild(t_el("div", "t-parole", "« Mes petites bêtes sont rentrées grâce à toi. Merci de tout cœur ! »"));
    } else {
      const trouvees = f.egarees.filter(e => e.trouvee).length;
      boite.appendChild(t_el("div", "t-parole", `« Alors, as-tu retrouvé mes créatures ? » (${trouvees} / ${f.egarees.length})`));
      for (const e of f.egarees) {
        boite.appendChild(t_el("div", "t-ligne", `<div class="t-txt"><b>${e.nom}</b> : ${e.trouvee ? "retrouvée, merci !" : (e.x == null ? "cachée quelque part." : `on l'a vue ${t_direction(e.x, e.z)}.`)}</div>`));
      }
      if (trouvees === f.egarees.length) {
        const l = t_el("div", "t-ligne", `<div class="t-txt">Toutes sont rentrées !</div>`);
        l.appendChild(t_btn("Recevoir 100 pièces et 3 fruits", () => {
          f.etat = "fait"; partie.pieces += 100; partie.objets.fruit += 3;
          ajouterAuJournal("Tu as aidé le fermier à retrouver ses créatures égarées.");
          t_enregistrer(); fen.rafraichir();
        }, "or"));
        boite.appendChild(l);
      } else boite.appendChild(t_el("div", "t-msg", "Cherche dans la nature, loin des villages. Approche-toi d'une créature perdue et appuie sur E."));
    }
  });
}

// =====================================================================
// 7. Le journal du village
// =====================================================================
function ouvrirJournal() {
  t_ouvrir("Le journal du village", "Tes derniers exploits…", (boite) => {
    const liste = partie.journal.slice().reverse().slice(0, 25);
    if (!liste.length) boite.appendChild(t_el("div", "t-msg", "Rien à raconter pour l'instant. Pars à l'aventure !"));
    for (const j of liste) {
      const d = new Date(j.t);
      boite.appendChild(t_el("div", "t-ligne", `<div class="t-txt">${j.texte}<br><small style="opacity:.6">${d.toLocaleDateString("fr-FR")} ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small></div>`));
    }
  });
}

// ---------- exports ----------
Object.assign(window, { ouvrirPeche, ouvrirCueillette, ouvrirCourse, ouvrirConcours, prendrePhoto, ouvrirAlbum, ouvrirConcoursPhoto, analyserPhoto, noterPhoto, noterSouvenir,
  ouvrirFermier, placerEgarees, egareeProche, ouvrirJournal, ajouterAuJournal,
  t_ouvrir, t_el, t_btn, t_pied, t_fermer });   // les cinq derniers : fenêtres des activités, réutilisées par missions.js
})();
