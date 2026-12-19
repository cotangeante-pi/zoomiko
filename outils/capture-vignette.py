#!/usr/bin/python3
# capture-vignette.py (Codeur 418) : fabrique les images de la page du jeu (Poki ou autre) à partir de l'écran titre, sans rien télécharger.
# Usage (depuis le dossier du jeu) : python3 outils/capture-vignette.py [--langues fr,en,es] [--sans-texte]
#   Il sert le dossier du jeu sur 127.0.0.1 (port libre), ouvre Chromium sans fenêtre (Playwright), cache les boutons, le sélecteur de langue et le
#   « Le savais-tu ? » (il garde le logo et la phrase d'accroche ; --sans-texte cache aussi le logo : image 3D seule), règle la caméra de
#   l'accueil (window.accueilVue) et enregistre des PNG dans « vignettes-poki/ » (créé ici, hors de paquet-poki, qui est refait à chaque envoi).
#   Tailles : ADAPTER la liste TAILLES aux demandes de la page Poki du moment (mesures usuelles : 1280x720 paysage, 800x800 carré, 720x1280 portrait).
# Pour un test automatique avec le verrou : sh "../jeu éducatifs/outils/un-test-a-la-fois.sh" python3 outils/capture-vignette.py
import os, sys, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "vignettes-poki")
# (largeur, hauteur, nom, réglage de la caméra : distance, hauteur, décalage du trio à l'écran ; sans les boutons le trio peut être plus près et au centre)
TAILLES = [(1280, 720, "paysage", {"dist": 5.6, "haut": 1.5, "bureau": {"dx": 0.28, "dy": 0.0}}),
           (800, 800, "carre", {"dist": 6.4, "haut": 1.6, "carre": {"dx": 0, "dy": 0.0}}),
           (720, 1280, "portrait", {"dist": 6.4, "haut": 1.6, "portrait": {"dx": 0, "dy": 0.0, "k": 1.3}})]
LANGUES = ["fr", "en", "es"]
if "--langues" in sys.argv: LANGUES = sys.argv[sys.argv.index("--langues") + 1].split(",")
SANS_TEXTE = "--sans-texte" in sys.argv
ARGS = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
CACHER = "#acc_bas,#acc_langue{display:none!important}" + ("#acc_page>div:first-child{visibility:hidden}" if SANS_TEXTE else "")
class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
class Serveur(socketserver.ThreadingTCPServer):
    daemon_threads = True; allow_reuse_address = True
srv = Serveur(("127.0.0.1", 0), functools.partial(Silencieux, directory=RACINE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/index.html" % srv.server_address[1]
os.makedirs(SORTIE, exist_ok=True)
erreurs = []
with sync_playwright() as p:
    nav = p.chromium.launch(args=ARGS)
    for (w, h, nom, vue) in TAILLES:
        ctx = nav.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg = ctx.new_page(); pg.set_default_timeout(180000)
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:200]))
        pg.on("console", lambda m: erreurs.append(m.text[:200]) if m.type == "error" else None)
        pg.goto(URL); pg.wait_for_selector("#acc_boite button")
        pg.add_style_tag(content=CACHER)
        for k, v in vue.items():
            pg.evaluate("([k,v])=>{ if (typeof v==='object') Object.assign(accueilVue[k],v); else accueilVue[k]=v; }", [k, v])
        for lg in LANGUES:
            pg.evaluate("LANGUE.choisir('%s')" % lg)
            pg.evaluate("accueilVue.t=7"); pg.wait_for_timeout(2500)   # un moment où le trio joue, vu de face
            fichier = os.path.join(SORTIE, "zoomiko-%s-%s-%dx%d.png" % (nom, lg, w, h))
            pg.screenshot(path=fichier); print("écrit", os.path.relpath(fichier, RACINE))
        ctx.close()
    nav.close()
print("erreurs console :", len(erreurs)); [print("  ", e) for e in erreurs[:5]]
