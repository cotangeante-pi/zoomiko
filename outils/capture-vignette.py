#!/usr/bin/python3
# capture-vignette.py (Codeur 418, refait par le Codeur 424) : fabrique les images de la page du jeu (Poki ou autre), sans rien télécharger.
# Usage (depuis le dossier du jeu) : python3 outils/capture-vignette.py [--langues fr,en,es] [--formats paysage,carre,portrait] [--scenes trio,arene] [--sortie dossier]
#   Il sert le dossier du jeu sur 127.0.0.1 (port libre), ouvre Chromium sans fenêtre (Playwright) et enregistre des PNG dans « vignettes-poki/ »
#   (hors de paquet-poki, qui est refait à chaque envoi). Il pilote la page par JavaScript, sans toucher au code du jeu :
#   - « trio » (2 variantes) : l'écran titre, mais la caméra et les créatures sont remises en place par le script : Ondrel, Tisonnet et Pousselin en gros plan,
#     en pleine lumière du jour (heure 14), logo et accroche centrés en haut (le logo et l'accroche sont ceux de l'accueil, donc traduits avec la langue) ;
#   - « arene » (2 variantes) : un vrai match d'arène (lancerArene) dont les combattants sont placés à la main, puis des attaques ULTIMES lancées
#     (ARENE.interne.lancerSuper) ; la caméra de l'arène est rapprochée (ARENE.reglages.camH / camD), le jeu est mis en pause sur l'image la plus forte.
#   Noms : vignette-<trio|arene>-<1|2>-<langue>-<largeur>x<hauteur>.png (le numéro est la proposition : 1 ou 2).
#   Tailles : ADAPTER la liste TAILLES aux demandes de la page Poki du moment (mesures usuelles : 1280x720 paysage, 800x800 carré, 720x1280 portrait).
# Pour un test automatique avec le verrou : sh "../jeu éducatifs/outils/un-test-a-la-fois.sh" python3 outils/capture-vignette.py
import os, sys, threading, http.server, socketserver, functools, json
from playwright.sync_api import sync_playwright
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def option(nom, defaut):
    return sys.argv[sys.argv.index(nom) + 1] if nom in sys.argv else defaut
SORTIE = option("--sortie", os.path.join(RACINE, "vignettes-poki"))
LANGUES = option("--langues", "fr,en,es").split(",")
FORMATS = option("--formats", "paysage,carre,portrait").split(",")
SCENES = option("--scenes", "trio,arene").split(",")
TAILLES = [(1280, 720, "paysage"), (800, 800, "carre"), (720, 1280, "portrait")]
ARGS = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]

# Réglages des plans.
# TRIO : par format, [variante 1, variante 2]. bete = [nom, u, v, échelle] (u : vers la droite de l'écran, v : vers le fond, en mètres autour du centre de
# l'accueil) ; cam = [cap (rad., 0 = on regarde vers le sud), distance, hauteur de la caméra, hauteur visée] ; geant = Colossium visible au fond.
# Le zoom et le centrage sont calculés (JS_FIT) : on ne règle ici que la disposition et l'angle.
RANG_A = [["Pousselin", -2.0, 0.2, 1.3], ["Tisonnet", 0, 0.9, 1.3], ["Ondrel", 2.0, 0.2, 1.5]]
RANG_B = [["Pousselin", -2.0, 0.4, 1.3], ["Ondrel", 0.0, -0.8, 1.5], ["Tisonnet", 2.0, 0.5, 1.3]]
COLONNE_A = [["Ondrel", -1.0, -1.8, 1.5], ["Pousselin", 1.0, 0.5, 1.4], ["Tisonnet", -0.6, 2.9, 1.4]]
COLONNE_B = [["Tisonnet", 1.0, -1.8, 1.5], ["Ondrel", -1.0, 0.5, 1.5], ["Pousselin", 0.6, 2.9, 1.4]]
TRIO = {
    "paysage": [{"bete": RANG_A, "cam": [0.0, 6.5, 0.9, 1.1], "geant": False}, {"bete": RANG_B, "cam": [0.46, 6.5, 0.9, 1.3], "geant": True}],
    "carre": [{"bete": RANG_A, "cam": [0.0, 6.5, 0.9, 1.1], "geant": False}, {"bete": RANG_B, "cam": [0.46, 6.5, 0.9, 1.3], "geant": True}],
    "portrait": [{"bete": COLONNE_A, "cam": [0.46, 7.0, 4.0, 0.3], "geant": False}, {"bete": COLONNE_B, "cam": [0.46, 7.0, 4.0, 0.3], "geant": True}],
}
# ARENE : par format, [variante 1, variante 2]. reg = caméra de l'arène (camH, camD) ; pos = [x, z, dir x, dir z] des 6 combattants (mes 3 puis les 3 adverses ;
# le groupe est posé par le script à l'endroit le plus dégagé du terrain) ; miroir = mes créatures à droite ; ult = [équipe tireuse, rang, équipe visée, rang] ;
# attente = millisecondes (temps réel, au ralenti) entre l'ultime et l'image. Niveau 14 : stade 1, les petites formes mignonnes.
ADVERSES = ["Étincelou", "Givrou", "Nuageon"]
ULTS = [[0, 0, 1, 0], [0, 1, 1, 1], [0, 2, 1, 2]]
LARGE = [[-2.0, 0.5, 1, 0], [-3.6, -2.2, 1, 0], [-3.6, 2.8, 1, 0], [2.2, -0.4, -1, 0], [3.6, 2.4, -1, 0], [3.6, -2.8, -1, 0]]
HAUT = [[0, 3.2, 0, -1], [-2.6, 4.6, 0, -1], [2.6, 4.6, 0, -1], [0, -3.2, 0, 1], [-2.6, -4.6, 0, 1], [2.6, -4.6, 0, 1]]
def arene(camH, camD, pos, miroir=False, attente=900):
    return {"niv": 14, "centre": [-23, -1], "reg": {"camH": camH, "camD": camD}, "adverses": ADVERSES, "pos": pos, "miroir": miroir, "ult": ULTS, "ts": 0.25, "attente": attente, "marge": 0.06}
ARENE = {
    "paysage": [arene(3.5, 7, LARGE), arene(5, 6, LARGE, True)],
    "carre": [arene(3.5, 5, LARGE), arene(5, 4.5, LARGE, True)],
    "portrait": [arene(4, 4, HAUT), arene(5, 3.5, HAUT, True)],
}

CSS_COMMUN = ("#acc_bas,#acc_langue{display:none!important}#accueil{background:linear-gradient(to bottom,rgba(255,236,170,.35) 0%,rgba(255,236,170,0) 30%)!important;pointer-events:none}"
              "#acc_page{align-items:center!important;justify-content:flex-start!important;padding:max(14px,3vh) 16px 0!important}#acc_page>div:first-child{max-width:none!important}"
              "#acc_titre,#acc_sous{text-align:center!important}#acc_titre{animation:none!important}")


# Cadrage automatique (commun au trio et à l'arène) : on mesure le rectangle que les créatures occupent à l'écran (8 coins de leur boîte), on règle le zoom
# (camera.fov) pour qu'elles remplissent au mieux la zone utile R = [x0, y0, x1, y1] en pixels (sous le logo), puis on les centre dans R avec setViewOffset.
# Ainsi aucune créature n'est coupée et il ne reste ni herbe vide ni grand vide, quelle que soit la forme de l'image.
JS_FIT = r"""() => {
  window.__fit = function (objs, R, fovMin) {
    const W = innerWidth, H = innerHeight;
    camera.clearViewOffset();
    // points réels des maillages visibles (la boîte englobante d'un modèle est trop large : elle compte des parties invisibles ou transparentes)
    const pts = [];
    objs.forEach(o => {
      o.updateMatrixWorld(true);
      o.traverse(m => {
        if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
        let vu = m.visible; for (let p = m.parent; vu && p && p !== scene; p = p.parent) vu = p.visible;
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (!vu || (mat && mat.transparent && mat.opacity < 0.6)) return;
        const pos = m.geometry.attributes.position, pas = Math.max(1, Math.floor(pos.count / 250));
        for (let i = 0; i < pos.count; i += pas) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
      });
    });
    const mesure = () => {
      camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const q of pts) {
        const v = q.clone().project(camera);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      return [(x0 + 1) / 2 * W, (1 - y1) / 2 * H, (x1 + 1) / 2 * W, (1 - y0) / 2 * H];
    };
    let bas = fovMin || 8, haut = 110;
    for (let i = 0; i < 32; i++) {
      const m = (bas + haut) / 2; camera.fov = m; const b = mesure();
      if (b[2] - b[0] <= R[2] - R[0] && b[3] - b[1] <= R[3] - R[1]) haut = m; else bas = m;
    }
    camera.fov = haut; const b = mesure();
    camera.setViewOffset(W, H, (b[0] + b[2]) / 2 - (R[0] + R[2]) / 2, (b[1] + b[3]) / 2 - (R[1] + R[3]) / 2, W, H);
    return (window.__dernierCadrage = { fov: haut, boite: b, zone: R });
  };
  window.__zone = function (marge) {   // la zone sous le logo et l'accroche
    const W = innerWidth, H = innerHeight, s = document.getElementById("acc_sous"), bas = s ? s.getBoundingClientRect().bottom : 0;
    return [W * marge, bas + H * 0.02, W * (1 - marge), H * (1 - marge * 0.8)];
  };
}"""

JS_TRIO = r"""(c) => {
  const o = window.__v || (window.__v = {});
  const C0 = { x: -63, z: 151.5 };
  if (!o.fait) {
    o.fait = true;
    // on cache les créatures de l'accueil (celles posées par accueil.js près du centre) et on pose les nôtres
    scene.children.slice().forEach(m => { if (!m.isLight && !m.isMesh && m.position && Math.hypot(m.position.x - C0.x, m.position.z - C0.z) < 12) m.visible = false; });
    o.geant = scene.children.filter(m => m.position && Math.hypot(m.position.x - (C0.x - 24), m.position.z - (C0.z + 48)) < 1.5);
    o.par = {}; o.mes = ["Ondrel", "Tisonnet", "Pousselin"].map(n => { const m = modele(n); scene.add(m); o.par[n] = m; return m; });
    // arbres, rochers, tiges qui cachent une créature vu de la caméra : on les efface (les instances d'un décor sont réduites à zéro) pour que le trio reste net
    o.degager = function () {
      try {
        const rc = new THREE.Raycaster(), miens = new Set(), vus = new Set(); rc.camera = camera;
        o.mes.forEach(m => m.traverse(x => miens.add(x)));
        const depart = camera.position.clone(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
        o.mes.forEach(m => {
          const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3());
          [c, new THREE.Vector3(c.x, b.max.y - 0.15, c.z), new THREE.Vector3(c.x, b.min.y + 0.3, c.z)].forEach(cible => {
            const d = cible.clone().sub(depart), L = d.length(); rc.set(depart, d.normalize()); rc.far = L - 0.3;
            rc.intersectObjects(scene.children, true).forEach(h => {
              const ob = h.object, g = ob.geometry; if (miens.has(ob) || !g) return;
              if (!g.boundingSphere) g.computeBoundingSphere();
              if (g.boundingSphere && g.boundingSphere.radius > 25 && !ob.isInstancedMesh) {
                // maillage fusionné (sol ou décor d'un carré de 100 m) : si le point touché est bien au-dessus du sol (cime, tronc), on supprime les triangles
                // situés à moins de 4 m (à l'horizontale) de ce point et au-dessus du sol ; le sol lui-même n'est jamais touché
                const P = h.point; if (!(P.y > monde.hauteurSol(P.x, P.z) + 0.5)) return;
                const pos = g.attributes.position, idx = g.index, W = ob.matrixWorld, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
                const nb = idx ? idx.count / 3 : pos.count / 3; let n = 0;
                for (let t = 0; t < nb; t++) {
                  const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
                  a.fromBufferAttribute(pos, i0).applyMatrix4(W); b.fromBufferAttribute(pos, i1).applyMatrix4(W); c.fromBufferAttribute(pos, i2).applyMatrix4(W);
                  const mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3, mz = (a.z + b.z + c.z) / 3;
                  if (Math.hypot(mx - P.x, mz - P.z) > 4 || my < monde.hauteurSol(mx, mz) + 0.15) continue;
                  if (idx) { idx.setX(t * 3, i0); idx.setX(t * 3 + 1, i0); idx.setX(t * 3 + 2, i0); } else { [i0, i1, i2].forEach(q => pos.setXYZ(q, 0, -9999, 0)); }
                  n++;
                }
                if (n) { if (idx) idx.needsUpdate = true; else pos.needsUpdate = true; }
                return;
              }
              if (ob.isInstancedMesh && h.instanceId !== undefined) { ob.setMatrixAt(h.instanceId, zero); ob.instanceMatrix.needsUpdate = true; }
              else ob.visible = false;
            });
          });
        });
        // arbres en instances dont le raycast rate la cime (boule de feuillage énorme près de la caméra, vue en portrait) : toute instance située devant la caméra,
        // plus près que le trio + 3 m (la cime peut être juste derrière les créatures et les cacher à moitié) est réduite à zéro
        const dTrio = depart.distanceTo(new THREE.Vector3(C0.x, monde.hauteurSol(C0.x, C0.z), C0.z)) + 3, im = new THREE.Matrix4(), q = new THREE.Vector3(), avant = camera.getWorldDirection(new THREE.Vector3());
        scene.traverse(ob => {
          if (!ob.isInstancedMesh || miens.has(ob)) return;
          for (let i = 0; i < ob.count; i++) {
            ob.getMatrixAt(i, im); q.setFromMatrixPosition(im).applyMatrix4(ob.matrixWorld);
            const dq = q.clone().sub(depart); if (dq.length() < dTrio && dq.dot(avant) > 0) { ob.setMatrixAt(i, zero); ob.instanceMatrix.needsUpdate = true; }
          }
        });
      } catch (e) { console.warn("degager", e && e.message); }
    };
    const orig = window.accueilMajCamera;
    window.accueilMajCamera = function (dt, t) {
      const r = orig(dt, t), k = o.cfg; if (!k) return r;
      o.geant.forEach(m => { m.visible = !!k.geant; });
      const a = k.cam[0], d = k.cam[1], cx = C0.x + Math.sin(a) * d, cz = C0.z - Math.cos(a) * d;
      const fx = -Math.sin(a), fz = Math.cos(a), rx = -Math.cos(a), rz = -Math.sin(a);   // vers l'avant (de la caméra vers le trio) et vers la droite de l'écran
      k.bete.forEach((b, i) => {
        const m = o.par[b[0]], x = C0.x + b[1] * rx + b[2] * fx, z = C0.z + b[1] * rz + b[2] * fz;   // b = [nom, u (droite+), v (profondeur+), échelle]
        m.visible = true; m.scale.setScalar(b[3]);
        m.position.set(x, monde.hauteurSol(x, z), z);
        m.rotation.y = Math.atan2(cx - x, cz - z);
        animerModele(m, t + i * 1.7, "joie", 0.9);
      });
      const g = monde.hauteurSol(C0.x, C0.z);
      k.n = (k.n || 0) + 1;
      camera.position.set(C0.x + Math.sin(a) * d, g + k.cam[2], C0.z - Math.cos(a) * d);
      camera.lookAt(C0.x, g + k.cam[3], C0.z);
      if (k.n === 2) o.degager();
      if (k.n === 3) window.__fit(o.mes, window.__zone(k.marge || 0.04), 8);
      return r;
    };
  }
  c.n = 0; o.cfg = c;
  if (typeof ambiance !== "undefined") { ambiance.heure = 14; ambiance.vitesseJour = 0; }
}"""


CSS_ARENE = ("#ar-ui,#ar-tact{display:none!important}html body.en-arene>#accueil#accueil#accueil{display:block!important}")
# Première partie du JS d'arène : une partie d'essai (le Chromium du script est neuf et jetable : la vraie sauvegarde n'est jamais touchée)
JS_ARENE_DEBUT = r"""(c) => {
  partie = completerPartie({ equipe: [nouvelleCreature("Tisonnet", c.niv), nouvelleCreature("Ondrel", c.niv), nouvelleCreature("Pousselin", c.niv)], paniers: 10 });
  const d = document.getElementById("depart"); if (d) d.classList.add("cache");
  if (typeof initHistoire === "function") initHistoire();
  commencer();
  Object.assign(ARENE.reglages, c.reg);
  // ma créature (Tisonnet) dirige ; les deux alliés de l'ordinateur sont Ondrel et Pousselin ; les adversaires viennent de la configuration
  const ok = lancerArene({ origine: "monde", equipe: [partie.equipe[0]], alliees: [[{ nom: "Ondrel", niv: c.niv }], [{ nom: "Pousselin", niv: c.niv }]], adverses: c.adverses.map(n => ({ nom: n, niv: c.niv })) });
  const a = document.getElementById("accueil"); if (a) a.classList.remove("cache");
  return ok;
}"""
# Deuxième partie : on place les 6 combattants, on lance des ultimes, on ralentit puis on met en pause sur l'image
JS_ARENE_PLAN = r"""(c) => {
  const M = ARENE.etat(); if (!M) return "pas de match";
  M.pause = false; M.phase = "jeu"; M.ts = 0.001; M.dureeJeu = 0; M.t = 0;   // temps quasi arrêté : personne ne bouge pendant la mise en place
  try { M.ui.fen.innerHTML = ""; M.ui.centre.textContent = ""; } catch (e) { /* rien */ }
  // où poser le groupe : c.centre = un coin dégagé de la clairière (mesuré : peu de rochers, murets et buissons autour et devant, caméra du côté +z)
  const meilleur = c.centre;
  const act = (e, i) => M.slots[e][i].actif || M.slots[e][i].relais[0], sens = c.miroir ? -1 : 1;
  c.pos.forEach((p, k) => {
    const f = act(k < 3 ? 0 : 1, k % 3);
    f.x = meilleur[0] + p[0] * sens; f.z = meilleur[1] + p[1]; f.vx = f.vz = f.kx = f.kz = 0; f.dir = Math.atan2(p[2] * sens, p[3]); f.cd = 99; f.pv = f.pvMax; f.revele = 3;
    f.iaN = 0; f.iaDeg = 0; f.barre.children.forEach(e => { e.visible = false; });   // pas de barres de vie sur l'image
  });
  const h = act(0, 0); M.cam.x = h.x; M.cam.z = h.z; M.cam.pret = true;
  return JSON.stringify(meilleur);
}"""
# Cadrage : sur l'image figée (après l'ultime, jeu en pause), on règle le zoom sur les 6 combattants
JS_ARENE_CADRE = r"""(c) => {
  const M = ARENE.etat(); if (!M) return "pas de match";
  const gs = M.tous.filter(f => f.g.visible).map(f => f.g);
  return JSON.stringify(window.__fit(gs, window.__zone(c.marge || 0.05), 8));
}"""
JS_ARENE_ULTIME = r"""(c) => {
  const M = ARENE.etat(); if (!M) return "pas de match";
  M.ts = c.ts;
  c.ult.forEach(u => {   // u = [équipe du tireur, rang, équipe de la cible, rang]
    const f = M.slots[u[0]][u[1]].actif || M.slots[u[0]][u[1]].relais[0], g = M.slots[u[2]][u[3]].actif || M.slots[u[2]][u[3]].relais[0];
    const dx = g.x - f.x, dz = g.z - f.z, n = Math.hypot(dx, dz) || 1;
    f.super = 100; f.atkT = 0; f.fonceT = 0;
    ARENE.interne.lancerSuper(f, { dx: dx / n, dz: dz / n, cible: g, px: g.x, pz: g.z });
  });
  return "ok";
}"""
JS_ARENE_PAUSE = "() => { const M = ARENE.etat(); if (M) M.pause = true; }"

def serveur():
    class Silencieux(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k): pass
    class Srv(socketserver.ThreadingTCPServer):
        daemon_threads = True; allow_reuse_address = True
    srv = Srv(("127.0.0.1", 0), functools.partial(Silencieux, directory=RACINE))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/index.html" % srv.server_address[1]

def nom_fichier(scene, var, lg, w, h):
    return os.path.join(SORTIE, "vignette-%s-%d-%s-%dx%d.png" % (scene, var, lg, w, h))

def main():
    url = serveur(); os.makedirs(SORTIE, exist_ok=True); erreurs = []
    # Texte réel de l'accroche et du logo à l'écran, et texte attendu (la traduction du français d'origine, par tr() de langue.js dans la langue choisie)
    JS_TEXTE = "() => ({ sous: (document.getElementById('acc_sous') || {}).textContent, titre: (document.getElementById('acc_titre') || {}).textContent, code: LANGUE.code })"
    ATTENDU = {"fr": "Explore, rencontre, grandis, et rejoins l'arène !", "en": "Explore, meet creatures, grow, and join the arena!", "es": "¡Explora, conoce criaturas, crece y únete a la arena!"}
    def texte_ok(pg, lg):
        t = pg.evaluate(JS_TEXTE)
        return t["code"] == lg and (t["sous"] or "").strip() == ATTENDU[lg], t
    def photo(pg, scene, var, lg, w, h):
        # Le texte de l'accueil est retraduit par un observateur du DOM : on vérifie le texte RÉEL affiché, et on réessaie (retour au français puis langue voulue)
        ok = False; t = None
        for essai in range(3):
            # Cause du défaut : langue.js ne vide son cache de traductions qu'en passant de en à es (ou l'inverse) ; fr -> en ou fr -> es servent alors
            # l'ancienne traduction gardée en cache (ex. es -> fr -> en donne l'espagnol). On passe donc par l'autre langue traduite avant la bonne.
            if essai == 0: pg.evaluate("(lg) => { if (lg !== 'fr') LANGUE.choisir(lg === 'en' ? 'es' : 'en'); LANGUE.choisir(lg); }", lg)
            elif essai == 1: pg.evaluate("LANGUE.choisir('fr'); LANGUE.choisir('%s')" % lg)
            else:   # constaté : après es -> en, l'accroche reste en espagnol (langue.js ne la retraduit pas) : on l'écrit alors nous-mêmes, puis on revérifie
                print("  accroche non retraduite par langue.js (%s) : écrite directement" % lg, flush=True)
                pg.evaluate("(t) => { const e = document.getElementById('acc_sous'); if (e) e.textContent = t; }", ATTENDU[lg])
            for _ in range(10):
                pg.wait_for_timeout(300)
                ok, t = texte_ok(pg, lg)
                if ok: break
            if ok: break
        if not ok:
            msg = "ERREUR : accroche %r pour la langue %s (attendu %r) : image NON écrite (%s-%d-%s-%dx%d)" % (t, lg, ATTENDU[lg], scene, var, lg, w, h)
            print(msg, flush=True); erreurs.append(msg); return
        pg.wait_for_timeout(300)
        f = nom_fichier(scene, var, lg, w, h); pg.screenshot(path=f); print("écrit", os.path.relpath(f, RACINE), "| accroche lue :", t["sous"], flush=True)
    with sync_playwright() as p:
        nav = p.chromium.launch(args=ARGS)
        for (w, h, nom) in TAILLES:
            if nom not in FORMATS: continue
            ctx = nav.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            pg = ctx.new_page(); pg.set_default_timeout(180000)
            pg.on("pageerror", lambda e: erreurs.append(str(e)[:200]))
            pg.on("console", lambda m: erreurs.append(m.text[:200]) if m.type == "error" else None)
            pg.goto(url); pg.wait_for_selector("#acc_boite button")
            pg.add_style_tag(content=CSS_COMMUN); pg.evaluate(JS_FIT)
            if "trio" in SCENES:
                for var in (1, 2):
                    pg.evaluate(JS_TRIO, TRIO[nom][var - 1]); pg.wait_for_timeout(2500)
                    print("cadrage", pg.evaluate("JSON.stringify(window.__dernierCadrage)"), flush=True)
                    for lg in LANGUES: photo(pg, "trio", var, lg, w, h)
            if "arene" in SCENES:
                pg.add_style_tag(content=CSS_ARENE)
                if not pg.evaluate(JS_ARENE_DEBUT, ARENE[nom][0]): print("l'arène n'a pas démarré"); ctx.close(); continue
                pg.wait_for_timeout(2500)
                for var in (1, 2):
                    c = ARENE[nom][var - 1]
                    pg.evaluate("(r) => { Object.assign(ARENE.reglages, r); const M = ARENE.etat(); M.pause = false; M.ts = 3; }", c["reg"])
                    pg.wait_for_timeout(1500)   # le temps s'écoule : les effets de la variante précédente s'éteignent
                    pg.evaluate(JS_ARENE_PLAN, c); pg.wait_for_timeout(2500)   # temps arrêté, la caméra de l'arène arrive à sa place
                    pg.evaluate(JS_ARENE_ULTIME, c); pg.wait_for_timeout(c["attente"])
                    pg.evaluate(JS_ARENE_PAUSE); pg.wait_for_timeout(400)
                    pg.evaluate(JS_ARENE_CADRE, c); pg.wait_for_timeout(500)   # cadrage sur l'image figée : plus rien ne bouge après la mesure
                    for lg in LANGUES: photo(pg, "arene", var, lg, w, h)
            ctx.close()
        nav.close()
    print("erreurs console :", len(erreurs)); [print("  ", e) for e in erreurs[:5]]
if __name__ == "__main__": main()
