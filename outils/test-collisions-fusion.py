#!/usr/bin/env python3
# Codeur 356 (eval-7 M2) : DÉTERMINISTE : images comptées exactement (la page s'arrête à l'image près), créatures sauvages / villageois / invité figés pendant les trajets, marche commandée image par image, hasard remis à 777 avant chaque trajet. Mesuré : 3 lancements de chaque mode = mêmes arrêts à 0,00 m. Preuve de sensibilité : --injecter sans (obstacle en plus) => ECHEC.
# Codeur 325 : test automatique « la fusion du décor (monde-fusion.js) ne change aucune collision ».
# Usage (depuis le dossier du jeu, via le verrou des tests) :
#   sh "../jeu éducatifs/outils/un-test-a-la-fois.sh" python3 outils/test-collisions-fusion.py [--images DOSSIER] [--frames 340] [--mode both|fus|sans --json fichier]
# Méthode : l'horloge de la page est VIRTUELLE (chaque image = 1/30 s simulée exactement) et Math.random est remplacé par un hasard fixe : les trajets ne dépendent plus de la vitesse du rendu.
# On charge le jeu deux fois (avec fusion, puis ?sansfusion=1) et on compare :
#   1. nombre et somme des obstacles de monde.obstacles ;
#   2. peutAller() sur une grille de 20 m (les zones fermées de monde-plus.js bloquent toujours, mêmes points bloqués) ;
#   3. quatre trajets depuis le départ (nord, sud, est, ouest), course : même point d'arrêt à +-0,5 m ;
#   4. pour chaque zone fermée : un trajet vers son centre depuis l'extérieur s'arrête au bord (rayon x 0,9), avec et sans fusion ;
#   5. FUSION_MONDE existe sur window (stats, activer, desactiver) et activer(false) rend bien la scène d'origine.
# Si le temps manque (rendu logiciel lent : ~5 images/s), on peut séparer : --mode fus --json /tmp/a.json puis --mode sans --json /tmp/b.json ; la 2e exécution compare avec la 1re.
# Mesures notées aussi : maillages de la scène, appels de dessin. Code de sortie 1 si une vérification échoue. Rien n'est téléchargé.
import math, sys, threading, http.server, socketserver, functools, json, time, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
def opt(n, d):
    return args[args.index(n) + 1] if n in args else d
IMG = opt("--images", ""); FRAMES = int(opt("--frames", "340")); TOL = 0.5; MODE = opt("--mode", "both"); JSON = opt("--json", ""); INJ = opt("--injecter", "")   # Codeur 356 : essai de preuve seulement : --injecter fus|sans ajoute un obstacle (x=0, z=7, r=1.5, sur le trajet sud) dans ce mode : le test DOIT alors échouer
if IMG: os.makedirs(IMG, exist_ok=True)
class HH(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(HH, directory=ROOT)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/" % srv.server_address[1]
ARGS = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]
T0 = time.time()
def log(*a): print("[%4.0fs]" % (time.time() - T0), *a, flush=True)
INIT = """(()=>{let T=0;window.__f=0;performance.now=()=>T;
let s=12345;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};   // hasard fixe : les créatures sauvages bougent pareil
window.__lim=1e12;window.__held=[];   // libre pendant le chargement ; arrêté à l'image près dès le premier images()   // Codeur 356 : images EXACTES : au-delà de __lim les rappels attendent, rien ne dépasse le compte demandé
window.requestAnimationFrame=cb=>setTimeout(()=>{if(window.__f>=window.__lim){window.__held.push(cb);return}T+=1000/30;window.__f++;cb(T)},0);
window.__graine=v=>{s=v|0};
window.__poki={appels:[]};window.PokiSDK={init:()=>Promise.resolve(),gameLoadingStart(){},gameLoadingFinished(){},gameplayStart(){},gameplayStop(){},commercialBreak(){return Promise.resolve()},rewardedBreak(){return Promise.resolve(true)},setDebug(){},happyTime(){}};})();"""
def images(pg, n):
    # Codeur 356 : avance de n images exactement (puis la page s'arrête) : le résultat ne dépend plus de la vitesse du rendu
    pg.evaluate("(n)=>new Promise(r=>{const a=window.__f+n;window.__lim=a;const h=window.__held;window.__held=[];h.forEach(cb=>requestAnimationFrame(cb));const t=setInterval(()=>{if(window.__f>=a){clearInterval(t);r(1)}},10)})", n)
ERR = []
def lancer(b, url, tag):
    ctx = b.new_context(viewport={"width": 200, "height": 120}, device_scale_factor=1); ctx.add_init_script(INIT)
    pg = ctx.new_page(); pg.set_default_timeout(240000)
    pg.on("pageerror", lambda e: ERR.append(tag + " PAGEERROR " + str(e)[:200]))
    pg.on("console", lambda m: ERR.append(tag + " CONSOLE " + m.text[:200]) if m.type == "error" else None)
    pg.goto(URL + url); pg.wait_for_selector("#acc_boite button", timeout=300000); images(pg, 0); images(pg, 5)
    pg.click("#acc_boite button >> nth=0"); images(pg, 10)
    pg.click(".carte-choix >> nth=0"); images(pg, 40)
    for i in range(8):   # fermer l'état « histoire »
        if pg.evaluate("etat") != "histoire": break
        pg.keyboard.press("Escape"); images(pg, 10)
    pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='OK'&&b.offsetParent);if(b)b.click()}")
    images(pg, 150)   # 5 s simulées : la fusion a eu le temps de se faire
    # Codeur 356 : monde figé pour les trajets : plus de créature sauvage, de villageois ni d'invité qui bougent ou déclenchent un combat / un dialogue sur le chemin ;
    # la marche est commandée image par image (même résultat quelle que soit la vitesse du rendu), le hasard est remis à zéro avant chaque trajet.
    pg.evaluate("""(()=>{window.majSauvages=function(){};window.majVillages=function(){};window.majInvite=function(){};
      try{for(const s of SV.liste){s.objet.visible=false}}catch(e){}
      window.__marche=0;const c0=window.commande;window.commande=function(){const r=c0();if(window.__marche){r.avance=1;r.tourne=0;r.court=true}return r}})()""")
    if INJ == tag:
        pg.evaluate("()=>{monde.obstacles.push({x:0,z:7,r:1.5});if(typeof reconstruireGrille==='function')reconstruireGrille()}"); log(tag, "OBSTACLE INJECTE (essai de preuve)")
    images(pg, 5)
    if pg.evaluate("etat") != "pre": ERR.append(tag + " ETAT avant trajets : " + str(pg.evaluate("etat")))
    R = {"tag": tag}
    R["obstacles"] = pg.evaluate("(()=>{const o=monde.obstacles;let s=0;for(const k of o)s+=k.x*1.01+k.z*0.99+k.r*3.7;return [o.length,Math.round(s*1000)/1000]})()")
    R["grille"] = pg.evaluate("(()=>{const l=[];for(let x=-400;x<=400;x+=20)for(let z=-400;z<=400;z+=20)l.push(peutAller('marche',x,z)?1:0);return l.join('')})()")
    R["fusion"] = pg.evaluate("window.FUSION_MONDE?FUSION_MONDE.stats():null")
    R["mesh"] = pg.evaluate("(()=>{let n=0;scene.traverse(o=>{if(o.isMesh)n++});return n})()")
    images(pg, 3); R["appels"] = pg.evaluate("rendu.info.render.calls")
    dep = pg.evaluate("[monde.depart.x,monde.depart.z]") if pg.evaluate("!!monde.depart") else [0, 0.5]
    R["depart"] = dep
    if IMG: pg.screenshot(path=os.path.join(IMG, "depart_%s.png" % tag))
    LIBRES = []
    def course(x, z, cap, n, nom=None):
        # on court par tranches de 40 images jusqu'à être arrêté (moins de 0,2 m par tranche) ou jusqu'à n images : seul le point d'ARRÊT est comparé
        pg.evaluate("([x,z,c])=>{joueur.position.set(x,sol(x,z),z);cap=c;window.__graine(777)}", [x, z, cap]); images(pg, 3)
        pg.evaluate("window.__marche=1")
        fait, prec, bloque = 0, pg.evaluate("[joueur.position.x,joueur.position.z]"), False
        while fait < n:
            k = min(40, n - fait); images(pg, k); fait += k
            pos = pg.evaluate("[joueur.position.x,joueur.position.z]")
            if math.hypot(pos[0] - prec[0], pos[1] - prec[1]) < 0.2: bloque = True; break
            prec = pos
        pg.evaluate("window.__marche=0"); images(pg, 2)
        if pg.evaluate("etat") != "pre": ERR.append(tag + " ETAT pendant le trajet " + str(nom) + " : " + str(pg.evaluate("etat")))
        if nom and not bloque: LIBRES.append(nom)
        return pg.evaluate("[joueur.position.x,joueur.position.z]")
    R["trajets"] = {}
    for nom, cap, nmax in (("nord", math.pi, FRAMES), ("sud", 0.0, FRAMES), ("est", math.pi / 2, 200), ("ouest", -math.pi / 2, FRAMES)):
        R["trajets"][nom] = course(dep[0], dep[1], cap, nmax, nom); log(tag, "trajet", nom, [round(v, 2) for v in R["trajets"][nom]])
    R["trajets"]["bord-est"] = course(350, -40, math.pi / 2, 90); log(tag, "trajet bord-est", [round(v, 2) for v in R["trajets"]["bord-est"]])   # arrêté par le bord du monde (taille - 3)
    R["libres"] = LIBRES
    R["zones"] = {}
    for nom in ["rochers et montagne", "dunes", "falaises du vent", "hauts plateaux", "vieille mine", "neige", "terre volcanique"]:
        z = pg.evaluate("(n)=>{const z=monde.zones.find(q=>q.nom===n);return z?[z.centre.x,z.centre.z,z.rayon]:null}", nom)
        if not z: continue
        # départ : à 25 m en dehors du bord bloqué (rayon x 0,9), côté origine ; direction du centre
        dx, dz = -z[0], -z[1]; d = math.hypot(dx, dz) or 1; B = z[2] * 0.9
        sx, sz = z[0] + dx / d * (B + 25), z[1] + dz / d * (B + 25)
        if not pg.evaluate("([x,z])=>peutAller('marche',x,z)", [sx, sz]): R["zones"][nom] = "depart-bloque"; continue
        cap = math.atan2(z[0] - sx, z[1] - sz)
        px, pz = course(sx, sz, cap, 90)
        R["zones"][nom] = {"dist": round(math.hypot(px - z[0], pz - z[1]), 2), "B": round(B, 2), "pos": [round(px, 2), round(pz, 2)]}
        log(tag, "zone", nom, R["zones"][nom])
    if tag == "fus":   # Codeur 328 : aucun double orphelin (groupes retirés, sous-groupes d'un parent retiré, géométries libérées)
        pg.evaluate("joueur.position.set(%f,sol(%f,%f),%f)" % (dep[0], dep[0], dep[1], dep[1])); images(pg, 240)   # Codeur 394 : 240 images (et non 10) : la fusion se fait par petits lots, elle doit être FINIE avant de compter (sinon le compte « avant » est plus bas et « pendant - 16 » ne veut rien dire)
        R["orph_avant"] = pg.evaluate("(()=>{const s=FUSION_MONDE.stats();return [s.fusionnes,s.doubles,FUSION_MONDE.orphelins()]})()")
        pg.evaluate("""(()=>{window.__T=[];const mk=(x,z)=>{const g=new THREE.Group();for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0x3366ff+i*90}));m.position.set(i*0.5,0.5+i*0.2,0);g.add(m)}g.position.set(x,sol(x,z),z);return g};
          const x0=joueur.position.x+20,z0=joueur.position.z+20;
          for(let k=0;k<4;k++){const g=mk(x0+k*6,z0);scene.add(g);window.__T.push(['remove',g])}
          for(let k=0;k<4;k++){const h=new THREE.Group();const g=mk(0,0);h.add(g);h.position.set(x0+k*6,sol(x0,z0+8),z0+8);scene.add(h);window.__T.push(['parent',h,g])}
          for(let k=0;k<4;k++){const g=mk(x0+k*6,z0+16);scene.add(g);window.__T.push(['libere',g])}
          for(let k=0;k<4;k++){const g=mk(x0+k*6,z0+24);scene.add(g);window.__T.push(['visible',g])}})()""")
        images(pg, 90)
        R["orph_pendant"] = pg.evaluate("(()=>{const s=FUSION_MONDE.stats();return [s.fusionnes,s.doubles,FUSION_MONDE.orphelins()]})()")
        pg.evaluate("""(()=>{for(const t of window.__T){const g=t[1];if(t[0]==='remove')scene.remove(g);else if(t[0]==='parent')scene.remove(g);else if(t[0]==='libere'){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}else g.visible=false}})()""")
        images(pg, 12)
        R["orph_apres"] = pg.evaluate("(()=>{const s=FUSION_MONDE.stats();let ds=0;for(const o of scene.children)if(o.userData&&o.userData.fusionDouble)ds++;return [s.fusionnes,s.doubles,FUSION_MONDE.orphelins(),ds]})()")
        pg.evaluate("""(()=>{for(const t of window.__T){const g=t[1];if(g.parent)g.parent.remove(g)}})()"""); images(pg, 10)
        R["orph_fin"] = pg.evaluate("(()=>{const s=FUSION_MONDE.stats();return [s.fusionnes,s.doubles,FUSION_MONDE.orphelins()]})()")
        log(tag, "orphelins", R["orph_avant"], R["orph_pendant"], R["orph_apres"], R["orph_fin"])
    if tag == "fus":   # l'interface : activer(false) remet la scène d'origine
        R["api"] = pg.evaluate("[typeof FUSION_MONDE.stats, typeof FUSION_MONDE.activer, typeof FUSION_MONDE.desactiver]")
        pg.evaluate("joueur.position.set(%f,sol(%f,%f),%f)" % (dep[0], dep[0], dep[1], dep[1])); images(pg, 30)
        avant = pg.evaluate("(()=>{let n=0;scene.traverse(o=>{if(o.isMesh)n++});return n})()")
        pg.evaluate("FUSION_MONDE.desactiver()"); images(pg, 5)
        apres = pg.evaluate("(()=>{let n=0,e=0;scene.traverse(o=>{if(o.isMesh){n++;if(o.layers.mask===2)e++}});return [n,e,FUSION_MONDE.stats().doubles]})()")
        R["desactiver"] = {"avant": avant, "apres": apres}
    ctx.close(); return R
def verifier(A, B):
    ok = True
    def t(nom, bon, detail=""):
        nonlocal ok; ok = ok and bon; print(("  OK   " if bon else "  ECHEC ") + nom, detail)
    t("obstacles : même nombre et même somme", A["obstacles"] == B["obstacles"], "%s / %s" % (A["obstacles"], B["obstacles"]))
    nb = A["grille"].count("0")
    t("peutAller : même grille (zones fermées bloquées)", A["grille"] == B["grille"] and nb > 0, "%d points bloqués sur %d" % (nb, len(A["grille"])))
    for n in A["trajets"]:
        a, b = A["trajets"][n], B["trajets"][n]; d = max(abs(a[0] - b[0]), abs(a[1] - b[1]))
        # une course libre (rien ne l'arrête) dépend de l'image où la touche est vue (+-2 images = +-1,1 m) : seule une course arrêtée par un obstacle ou le bord prouve les collisions
        libre = n in A.get("libres", []) or n in B.get("libres", [])
        tol = TOL   # Codeur 356 : images exactes et monde figé : même tolérance (0,5 m) pour une course libre ou arrêtée
        t("trajet %s : même arrêt (+-%.1f m%s)" % (n, tol, ", course libre" if libre else ""), d <= tol, "avec %s sans %s (écart %.2f)" % ([round(v, 1) for v in a], [round(v, 1) for v in b], d))
    for n in A["zones"]:
        a, b = A["zones"][n], B["zones"].get(n)
        if isinstance(a, str) or isinstance(b, str): print("  --   zone %s : %s / %s" % (n, a, b)); continue
        bloque = a["dist"] >= a["B"] - 1.0
        t("zone fermée « %s » : bloque toujours, même arrêt" % n, bloque and abs(a["pos"][0] - b["pos"][0]) <= TOL and abs(a["pos"][1] - b["pos"][1]) <= TOL, "arrêt à %s m du centre (bord %s) / sans %s" % (a["dist"], a["B"], b["dist"]))
    if "orph_avant" in A:
        av, pe, ap, fi = A["orph_avant"], A["orph_pendant"], A["orph_apres"], A["orph_fin"]
        t("groupes de passage : fusionnés pendant (+8 ou plus)", pe[0] >= av[0] + 8, "avant %s pendant %s" % (av[:2], pe[:2]))
        t("aucun double orphelin après remove / parent retiré / géométrie libérée", ap[2] == {"groupesHorsScene": 0, "doublesSansGroupe": 0} and fi[2] == {"groupesHorsScene": 0, "doublesSansGroupe": 0} and av[2] == {"groupesHorsScene": 0, "doublesSansGroupe": 0}, "après %s fin %s" % (ap, fi))
        t("les 16 groupes ajoutés puis retirés ne laissent aucune fiche fusionnée (+-3)", abs(ap[0] - (pe[0] - 16)) <= 3 and abs(fi[0] - (pe[0] - 16)) <= 3 and ap[3] <= pe[1], "pendant %d après %d fin %d ; doubles dans la scène après %d" % (pe[0], ap[0], fi[0], ap[3]))
    t("FUSION_MONDE exposé (stats, activer, desactiver)", A.get("api") == ["function"] * 3, str(A.get("api")))
    t("fusion active : groupes fusionnés > 0", bool(A["fusion"]) and A["fusion"]["fusionnes"] > 0, str(A["fusion"]))
    d = A.get("desactiver") or {}
    t("desactiver() : plus de double, originaux revenus", bool(d) and d["apres"][2] == 0 and d["apres"][1] == 0, str(d))
    print("  mesure : maillages %d (avec) / %d (sans) ; appels de dessin %d / %d" % (A["mesh"], B["mesh"], A["appels"], B["appels"]))
    return ok
def lire(f):
    return json.load(open(f)) if f and os.path.exists(f) else None
A = B = None
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    if MODE in ("both", "fus"):
        A = lancer(b, "index.html", "fus"); log("avec fusion fini")
        if JSON and MODE == "fus": json.dump(A, open(JSON, "w"))
    if MODE in ("both", "sans"):
        B = lancer(b, "index.html?sansfusion=1", "sans")
        if JSON and MODE == "sans": json.dump(B, open(JSON, "w"))
    b.close()
if MODE == "fus": print("(moitié « avec fusion » enregistrée ; relancer avec --mode sans)"); sys.exit(0)
if MODE == "sans" and not A: A = lire(JSON.replace(".sans.", ".fus.")) if ".sans." in JSON else None
if not (A and B): print("pas assez de données pour comparer (nommer les fichiers x.fus.json et x.sans.json)"); sys.exit(0)
print("\n===== VERIFICATIONS =====")
ok = verifier(A, B)
print("ERREURS CONSOLE:", len(ERR)); [print("  ", e) for e in sorted(set(ERR))]
ok = ok and not ERR
print("RESULTAT :", "TOUT PASSE" if ok else "ECHEC"); sys.exit(0 if ok else 1)
