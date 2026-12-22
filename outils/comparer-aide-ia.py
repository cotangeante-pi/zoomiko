#!/usr/bin/env python3
"""Compare les réponses du répondeur Python (ia locale/zoomiko/repondre.py) et de son portage JavaScript (aide-ia.js)
sur TOUS les jeux de questions questions-test*.json. Les écarts sont listés ; le taux de réponses identiques est affiché.

    python3 outils/comparer-aide-ia.py [dossier-des-fiches] [--ecarts N]

Rien n'est écrit dans le dossier de l'autre IA : ses fichiers sont copiés dans un dossier temporaire avant d'être lus.
JavaScript est exécuté par jsc (JavaScriptCore, livré avec macOS) ; le fichier aide-ia-donnees.js doit être à jour (outils/exporter-aide-ia.py).
"""
import glob
import json
import os
import shutil
import subprocess
import sys
import tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.dirname(ICI)
args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and not (i > 1 and sys.argv[i - 1] == "--ecarts")]
SOURCE = args[0] if args else os.path.join(os.path.dirname(os.path.dirname(JEU)), "ia locale", "zoomiko")
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
MAX = int(sys.argv[sys.argv.index("--ecarts") + 1]) if "--ecarts" in sys.argv else 40

JS = r"""
var window = this;
load(arguments[0]); load(arguments[1]);
var qs = JSON.parse(readFile(arguments[2])), out = [];
var t0 = Date.now(); AIDE_IA.initialiser(); var tInit = Date.now() - t0;
t0 = Date.now();
for (var i = 0; i < qs.length; i++) { var r = AIDE_IA.repondrePur(qs[i]); out.push([r.reponse, r.genre, r.fiches]); }
print(JSON.stringify({ init_ms: tInit, ms_par_question: (Date.now() - t0) / qs.length, r: out }));
"""


def main():
    tmp = tempfile.mkdtemp(prefix="aide-ia-")
    for n in ("repondre.py", "ressemblance.py", "fiches.json", "exemples.json"):
        shutil.copy(os.path.join(SOURCE, n), tmp)
    sys.dont_write_bytecode = True
    sys.path.insert(0, tmp)
    import repondre
    questions, genres = [], {}
    for p in sorted(glob.glob(os.path.join(SOURCE, "questions-test*.json"))):
        for x in json.load(open(p, encoding="utf-8")):
            questions.append(x["q"])
            genres[len(questions) - 1] = os.path.basename(p)
    rep = repondre.Repondeur(os.path.join(tmp, "fiches.json"))
    attendu = []
    for q in questions:
        r = rep.repondre(q, detail=True)
        attendu.append([r["reponse"], r["genre"], r["fiches"]])
    fq, fj = os.path.join(tmp, "q.json"), os.path.join(tmp, "cmp.js")
    json.dump(questions, open(fq, "w", encoding="utf-8"), ensure_ascii=False)
    open(fj, "w", encoding="utf-8").write(JS)
    p = subprocess.run([JSC, fj, "--", os.path.join(JEU, "aide-ia-donnees.js"), os.path.join(JEU, "aide-ia.js"), fq], capture_output=True, text=True, timeout=900)
    if p.returncode:
        print(p.stdout[-2000:], p.stderr[-2000:])
        sys.exit(1)
    res = json.loads(p.stdout.strip().splitlines()[-1])
    ecarts = [i for i, (a, b) in enumerate(zip(attendu, res["r"])) if a[0] != b[0] or a[1] != b[1]]
    n = len(questions)
    print("questions : %d dans %d fichiers ; réponses identiques : %d (%.2f %%) ; écarts : %d" % (n, len(set(genres.values())), n - len(ecarts), 100.0 * (n - len(ecarts)) / n, len(ecarts)))
    print("JS : préparation %d ms, %.2f ms par question" % (res["init_ms"], res["ms_par_question"]))
    for i in ecarts[:MAX]:
        print("--- [%s] %r\n  Python : %s\n  JS     : %s" % (genres[i], questions[i], attendu[i][0][:160], res["r"][i][0][:160]))


if __name__ == "__main__":
    main()
