"""Première moitié de la fabrication des données de l'aide en anglais / espagnol / portugais (Codeur 453).

Ce module LIT seulement : les fiches françaises (ia locale/zoomiko/fiches.json) et les dictionnaires de traduction du jeu
(langue-*.js, lus par jsc). Il découpe chaque fiche de créature en « cases » (nom, élément, évolution, lieu, nourriture,
anecdote, attaques, statistiques, apparence, rang) : les phrases du jeu sont déjà traduites dans les fichiers de langue,
on ne réinvente aucun nom. Le JavaScript (aide-ia.js, rendreCreature) recompose les phrases avec des gabarits par langue.
"""
import json
import os
import re
import subprocess
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.dirname(os.path.dirname(ICI))
SOURCE = os.path.join(os.path.dirname(os.path.dirname(JEU)), "ia locale", "zoomiko")
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
LANGUES = ["en", "es", "pt"]


def dictionnaires():
    """{ 'en': {français: traduction}, 'es': ..., 'pt': ... } : tous les dictionnaires du jeu (dans l'ordre de index.html)."""
    html = open(os.path.join(JEU, "index.html"), encoding="utf-8").read()
    fichiers = re.findall(r'src="(langue-[^"]+\.js)"', html)
    p = subprocess.run([JSC, os.path.join(ICI, "dumplang.js"), "--"] + fichiers, cwd=JEU, capture_output=True, text=True, timeout=300)
    if p.returncode:
        sys.exit("jsc : " + p.stderr[-500:])
    return json.loads(p.stdout.strip().splitlines()[-1])


def fiches_fr():
    with open(os.path.join(SOURCE, "fiches.json"), encoding="utf-8") as f:
        return json.load(f)


def exemples_fr():
    with open(os.path.join(SOURCE, "exemples.json"), encoding="utf-8") as f:
        return json.load(f)


class Trad:
    """Cherche une phrase française dans le dictionnaire du jeu (avec ou sans majuscule initiale, avec ou sans point final)."""

    def __init__(self, d):
        self.d = d
        self.manques = {}

    def cherche(self, s):
        s0 = s.strip()
        base = [s0, s0.rstrip(".!?…"), s0 + "."]
        for b in list(base):
            base += [b[:1].upper() + b[1:], b[:1].lower() + b[1:]]
        for v in base:
            if v in self.d:
                return self.d[v]
        return None

    def __call__(self, s, lang=""):
        r = self.cherche(s)
        if r is None:
            self.manques.setdefault(lang, set()).add(s)
            return None
        return r


FIN = ".!?…"


def sans_fin(s):
    return s.rstrip(FIN + " ")


def fin_de(s):
    m = re.search(r"[.!?…]+$", s.strip())
    return m.group(0) if m else ""


# ---------------------------------------------------------------- les créatures
def noms_creatures(fiches):
    return sorted({f["titre"] for f in fiches if f["type"] == "creature"}, key=len, reverse=True)


def decouper_creatures(fiches):
    """Renvoie (liste de cases, tables) ; les cases sont neutres (aucune langue) et servent pour les 3 langues + le français (vérification)."""
    cr = [f for f in fiches if f["type"] == "creature"]
    tables = {"H": [], "G": [], "A": [], "P": [], "AT": [], "F": []}
    idx = {k: {} for k in tables}

    def num(k, v):
        if v not in idx[k]:
            idx[k][v] = len(tables[k])
            tables[k].append(v)
        return idx[k][v]
    recs, speciaux = [], []
    for c in cr:
        t, fa = c["titre"], c["facettes"]
        r = {"n": t, "m": c.get("monde", 1)}
        m = re.fullmatch(re.escape(t) + r" est de l'élément (\S+)\.", fa["element"])
        if m:
            r["e"] = [m.group(1)]
        else:
            m = re.fullmatch(re.escape(t) + r" a deux éléments : (\S+) et (\S+)\.", fa["element"])
            r["e"] = [m.group(1), m.group(2)]
        # évolution
        ev = fa["evolution"]
        trip = re.findall(r"(\S+) évolue en (\S+) au niveau (\d+)", ev)
        vient = re.findall(re.escape(t) + r" vient de (\S+)\.", ev)
        r["F"] = num("F", json.dumps([[a, b, int(n)] for a, b, n in trip], ensure_ascii=False))
        r["v"] = vient[0] if vient else ""
        r["d"] = 1 if ev.endswith("n'évolue pas : c'est la dernière forme de sa famille.") else 0
        r["u"] = 1 if ev.startswith("Cette famille : ") else 0
        r["sp"] = 0
        # lieu, mange, anecdote, apparence
        lieu = fa.get("lieu", "")
        p = "Tu peux trouver " + t + " ici : "
        if lieu.startswith(p):
            r["h"] = num("H", lieu[len(p):])
        else:
            r["h"] = -1
            r["sp"] = 1
        if "mange" in fa:
            p = t + " mange : "
            assert fa["mange"].startswith(p), t
            r["g"] = num("G", fa["mange"][len(p):])
        else:
            r["g"] = -1
        if "anecdote" in fa:
            p = "À propos de " + t + " : "
            assert fa["anecdote"].startswith(p), t
            r["a"] = num("A", fa["anecdote"][len(p):])
        else:
            r["a"] = -1
        p = t + " ressemble à ceci : "
        assert fa["apparence"].startswith(p), t
        r["p"] = num("P", fa["apparence"][len(p):])
        p = t + " apprend : "
        assert fa["attaques"].startswith(p), t
        items = re.findall(r"(?:^|, )(.+?) \(niveau (\d+)\)", fa["attaques"][len(p):].rstrip("."))
        r["at"] = [[num("AT", a), int(n)] for a, n in items]
        m = re.fullmatch(r"Au départ, " + re.escape(t) + r" a (\d+) points de vie, (\d+) en attaque, (\d+) en défense et (\d+) en vitesse\.", fa["stats"])
        r["st"] = [int(x) for x in m.groups()]
        rg = fa.get("rang", "")
        r["r"] = 0
        if "Majestueux" in rg:
            r["r"] = 1
        elif "rare à deux éléments" in rg:
            r["r"] = 2
        elif "Colossaux" in rg:
            r["r"] = 3
        elif rg:
            raise ValueError(("rang inconnu", t, rg))
        if c.get("gardien"):
            r["sp"] = 1
        recs.append(r)
        if r["sp"]:
            speciaux.append(t)
    return recs, tables, speciaux


if __name__ == "__main__":
    fl = fiches_fr()
    recs, tables, sp = decouper_creatures(fl)
    print(len(recs), {k: len(v) for k, v in tables.items()}, sp)
    tr = Trad(dictionnaires()["en"])
    for k in ("H", "G", "A", "P", "AT"):
        manque = [v for v in tables[k] if tr.cherche(v if k != "AT" else v) is None]
        print(k, len(tables[k]), "sans traduction :", len(manque), manque[:3])
