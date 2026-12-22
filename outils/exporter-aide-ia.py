#!/usr/bin/env python3
"""Fabrique aide-ia-donnees.js (les fiches et les questions-exemples de l'aide « ? Pose une question ») à partir de
ia locale/zoomiko/fiches.json et exemples.json (lus seulement, jamais modifiés).

    python3 outils/exporter-aide-ia.py [dossier-des-fiches]

Pour que le fichier reste petit (cible < 600 Ko) :
  - on enlève ce qui ne sert pas au jeu (source, id des créatures, cible, lieu_gardien, famille sauf la tête de famille) ;
  - le nom d'une créature est remplacé par « ~ » dans ses phrases ;
  - le texte d'une créature qui n'est que l'assemblage de ses phrases est reconstruit au chargement ;
  - les mots fréquents sont remplacés par un seul caractère (zone « usage privé » d'Unicode) : table « d ».
Le script vérifie lui-même que le décodage redonne EXACTEMENT les fiches d'origine. Aucun chemin du Mac n'est écrit dans le fichier.
"""
import collections
import json
import os
import re
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.dirname(ICI)
SOURCE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(JEU)), "ia locale", "zoomiko")
FACETTES = ["element", "evolution", "lieu", "mange", "anecdote", "attaques", "stats", "apparence", "rang", "gardien"]
ORDRE_TEXTE = ["element", "lieu", "evolution", "mange", "anecdote", "attaques", "stats", "apparence", "rang", "gardien"]
PUA0 = 0xE000
MOT = re.compile(r"\w+", re.U)


def charger(nom):
    with open(os.path.join(SOURCE, nom), encoding="utf-8") as f:
        return json.load(f)


def utf8(s):
    return len(s.encode("utf-8"))


# ----------------------------------------------------------------------------- étape 1 : structure compacte
def compacter_creature(c):
    t, fa = c["titre"], c.get("facettes", {})
    assert c["id"] == "creature-" + t.lower() and c["noms"] == [t] and c["mots"][:3] == ["creature", "monstre", "animal"]
    assert all(k in FACETTES for k in fa) and all(fa.values()) and "~" not in json.dumps(c, ensure_ascii=False)
    fam = c.get("famille") or [t]
    extra = {}
    if c.get("gardien"):
        extra["g"] = 1
    if c.get("generale"):
        extra["ge"] = 1
    if c.get("prio"):
        extra["p"] = c["prio"]
    # texte reconstruit à partir des phrases (même ordre que dans la fiche d'origine) si c'est exactement ça
    ordre = ""
    txt = c["texte"]
    morceaux = sorted((txt.index(fa[k]), k) for k in ORDRE_TEXTE if k in fa and fa[k] in txt)
    if " ".join(fa[k] for _, k in morceaux) == txt and morceaux:
        ordre = "".join(str(FACETTES.index(k)) for _, k in morceaux)
    ligne = [t, 0 if c["statut"] == "ouvert" else 1, c.get("monde", 0), " ".join(c["mots"][3:]), fam[0] if fam[0] != t else "", ordre]
    ligne += [fa.get(k, "").replace(t, "~") for k in FACETTES]
    ligne.append("" if ordre else txt.replace(t, "~"))
    if extra:
        ligne.append(extra)
    return ligne


def compacter_sujet(f):
    o = {"i": f["id"], "y": f["type"], "t": f["titre"], "x": f["texte"], "m": "|".join(f["mots"])}
    if f["noms"] != [f["titre"]]:
        o["n"] = f["noms"]
    if f["statut"] != "ouvert":
        o["s"] = f["statut"]
    if f.get("generale"):
        o["ge"] = 1
    for k, court in (("facettes", "fa"), ("fort_contre", "fo"), ("faible_contre", "fb"), ("prio", "p"), ("gardien", "g"), ("monde", "mo")):
        if f.get(k):
            o[court] = f[k]
    return o


# ----------------------------------------------------------------------------- étape 2 : les mots fréquents -> un caractère
def chaines(x):
    """Toutes les chaînes à encoder (valeurs, pas les clés)."""
    if isinstance(x, str):
        yield x
    elif isinstance(x, list):
        for y in x:
            yield from chaines(y)
    elif isinstance(x, dict):
        for y in x.values():
            yield from chaines(y)


def remplacer(x, fn):
    if isinstance(x, str):
        return fn(x)
    if isinstance(x, list):
        return [remplacer(y, fn) for y in x]
    if isinstance(x, dict):
        return {k: remplacer(v, fn) for k, v in x.items()}
    return x


def fabriquer_table(donnees):
    cnt = collections.Counter()
    for s in chaines(donnees):
        cnt.update(MOT.findall(s))
    gains = []
    for w, n in cnt.items():
        g = n * (utf8(w) - 3) - (utf8(w) + 1)
        if g > 0:
            gains.append((g, w))
    gains.sort(reverse=True)
    mots = [w for _, w in gains[:6000]]
    return mots


def encoder(mots):
    idx = {w: chr(PUA0 + i) for i, w in enumerate(mots)}

    def fn(s):
        assert not any(0xE000 <= ord(c) <= 0xF8FF for c in s)
        return MOT.sub(lambda m: idx.get(m.group(0), m.group(0)), s)
    return fn


def decoder(mots):
    def fn(s):
        return "".join(mots[ord(c) - PUA0] if 0xE000 <= ord(c) <= 0xF8FF else c for c in s)
    return fn


# ----------------------------------------------------------------------------- le décodage (pour vérifier ; le JS fait la même chose)
def decompacter_creature(l):
    t, st, mo, mots, fam, ordre = l[:6]
    fa = {k: v.replace("~", t) for k, v in zip(FACETTES, l[6:16]) if v}
    texte = " ".join(fa[FACETTES[int(i)]] for i in ordre) if ordre else l[16].replace("~", t)
    extra = l[17] if len(l) > 17 else {}
    f = {"id": "creature-" + t.lower(), "type": "creature", "titre": t, "noms": [t], "monde": mo, "statut": "ouvert" if st == 0 else "bientot",
         "facettes": fa, "famille": [fam or t], "texte": texte, "mots": ["creature", "monstre", "animal"] + (mots.split() if mots else []),
         "generale": bool(extra.get("ge"))}
    if extra.get("g"):
        f["gardien"] = True
    if extra.get("p"):
        f["prio"] = extra["p"]
    return f


def decompacter_sujet(o):
    f = {"id": o["i"], "type": o["y"], "titre": o["t"], "texte": o["x"], "mots": o["m"].split("|") if o["m"] else [],
         "noms": o.get("n", [o["t"]]), "statut": o.get("s", "ouvert"), "generale": bool(o.get("ge"))}
    for court, k in (("fa", "facettes"), ("fo", "fort_contre"), ("fb", "faible_contre"), ("p", "prio"), ("g", "gardien"), ("mo", "monde")):
        if court in o:
            f[k] = o[court]
    return f


def tables():
    """Les listes de mots et les motifs de repondre.py (importé SANS rien écrire : ni cache, ni __pycache__), tels quels pour le JS."""
    import importlib
    sys.dont_write_bytecode = True
    sys.path.insert(0, SOURCE)
    R = importlib.import_module("repondre")
    sys.path.pop(0)
    C = R.Repondeur
    lst = lambda s: sorted(s)
    syn = []
    for ligne in R.SYN_TEXTE:
        pat = ligne[0]
        bad = re.findall(r"\(\?<[!=][^)]*\)", pat)
        if bad:   # « portable » (pas après « ordinateur », « ordi », « pc ») : la vérification est faite à la main dans le JS
            assert len(bad) == 3 and pat.startswith(r"\b(smartphones?|mobiles?)\b|")
            syn.append([r"\b(smartphones?|mobiles?)\b", ligne[1]])
            syn.append([r"\bportables?\b", ligne[1], None, ["ordinateur ", "ordi ", "pc "]])
            continue
        syn.append([pat, ligne[1]] + ([ligne[2]] if len(ligne) == 3 else []))
    routes = []
    for motif, fid in C.ROUTES:
        assert "(?<" not in motif
        routes.append([motif, fid])
    t = {
        "messages": {"HORS_SUJET": R.HORS_SUJET, "NE_SAIS_PAS": R.NE_SAIS_PAS, "SALUT": R.SALUT, "MERCI": R.MERCI, "AU_REVOIR": R.AU_REVOIR,
                     "QUI_SUIS_JE": R.QUI_SUIS_JE, "QUI_LANGUE": R.QUI_LANGUE},
        "PREFIXES": R.PREFIXES,
        "SUFFIXES": R.SUFFIXES, "SOUCHES_FORCEES": R.SOUCHES_FORCEES,
        "STOP": lst(R.STOP), "COMMUN": lst(R.COMMUN), "MOTS_PERMIS": lst(R.MOTS_PERMIS), "CUES": lst(R.CUES), "LIBRES": lst(R.LIBRES),
        "ENFANT_ACCENTS": R.ENFANT_ACCENTS, "ENFANT_MOTS": R.ENFANT_MOTS,
        "SYN_TEXTE": syn, "ETAPES": [list(x) for x in R.ETAPES],
        "ETAPE_FAIT": R.ETAPE_FAIT.pattern, "ETAPE_QUESTION_AUTRE": R.ETAPE_QUESTION_AUTRE.pattern, "ETAPE_PROCHAINE": R.ETAPE_PROCHAINE.pattern,
        "MOI_MOTIF": R.MOI_MOTIF.pattern, "MOI_LANGUE": R.MOI_LANGUE.pattern, "MOI_SUJETS_JEU": lst(R.MOI_SUJETS_JEU),
        "COMPARE": lst(R.COMPARE), "FACETTES": R.FACETTES, "FACETTES_ORDRE": R.FACETTES_ORDRE, "GENERIQUES": lst(R.GENERIQUES), "FAIBLES": lst(R.FAIBLES),
        "GENERIQUES_PHRASE": lst(R.GENERIQUES_PHRASE),
        "TOUCHES_LETTRES": C.TOUCHES_LETTRES, "TOUCHES_NOMS": C.TOUCHES_NOMS, "APRES_TOUCHE": lst(C.APRES_TOUCHE),
        "NEG_RESSENTI": C.NEG_RESSENTI.pattern, "OK_RESSENTI": lst(C.OK_RESSENTI), "ENNUI": C.ENNUI.pattern, "OK_ENNUI": lst(C.OK_ENNUI),
        "CONTENT": C.CONTENT.pattern, "OK_CONTENT": lst(C.OK_CONTENT), "QUESTION": lst(C.QUESTION),
        "A_ADJ": C.A_ADJ.pattern, "ADJ_JEU": lst(C.ADJ_JEU), "A_SUJET": C.A_SUJET.pattern,
        "ACTIONS": [[list(a), list(b)] for a, b in C.ACTIONS], "LIEUX": C.LIEUX.pattern, "RAISON": C.RAISON.pattern, "ROUTES": routes,
        "SEUILS": [C.SEUIL_BAS, C.SEUIL_HAUT, C.ECART],
        "SYNONYMES": R.ressemblance.SYNONYMES, "INTENTION": lst(R.ressemblance.INTENTION),
    }
    for k, v in t.items():   # un motif Python que JavaScript ne comprendrait pas ?
        for m in chaines(v):
            assert "(?<" not in m and "(?P" not in m and "(?i" not in m, (k, m)
    return t


def main():
    fiches = charger("fiches.json")
    exemples = charger("exemples.json")
    creatures = [f for f in fiches if f["type"] == "creature"]
    sujets = [f for f in fiches if f["type"] != "creature"]
    ex = {k: "\n".join(v) for k, v in exemples.items()}
    donnees = {"c": [compacter_creature(c) for c in creatures], "t": [compacter_sujet(f) for f in sujets], "e": ex}
    mots = fabriquer_table(donnees)
    enc, dec = encoder(mots), decoder(mots)
    cod = remplacer(donnees, enc)
    # ---- vérification : le décodage redonne les fiches d'origine (champs gardés)
    back = remplacer(cod, dec)
    assert back == donnees
    for c, l in zip(creatures, back["c"]):
        g = decompacter_creature(l)
        for k in ("id", "type", "titre", "noms", "monde", "statut", "facettes", "texte", "mots"):
            assert g[k] == c[k], (c["id"], k)
        assert g["famille"][0] == (c.get("famille") or [c["titre"]])[0]
        assert bool(g.get("gardien")) == bool(c.get("gardien")) and g.get("prio") == c.get("prio") and g["generale"] == bool(c.get("generale"))
    for f, o in zip(sujets, back["t"]):
        g = decompacter_sujet(o)
        for k in ("id", "type", "titre", "noms", "statut", "texte", "mots", "facettes", "fort_contre", "faible_contre", "prio", "gardien", "monde"):
            assert g.get(k) == f.get(k) or (not g.get(k) and not f.get(k)), (f["id"], k)
        assert g["generale"] == bool(f.get("generale"))
    for k, v in ex.items():
        assert back["e"][k] == v
    sortie = {"v": 1, "d": "\n".join(mots), "c": cod["c"], "t": cod["t"], "e": cod["e"], "k": tables()}
    txt = "// aide-ia-donnees.js : FICHIER FABRIQUÉ par outils/exporter-aide-ia.py (ne pas modifier à la main).\n"
    txt += "// Les fiches de l'aide « ? Pose une question » : créatures, sujets du jeu, questions-exemples. Les mots fréquents sont codés (table d).\n"
    txt += "window.AIDE_IA_DONNEES=" + json.dumps(sortie, ensure_ascii=False, separators=(",", ":")) + ";\n"
    chemin = os.path.join(JEU, "aide-ia-donnees.js")
    with open(chemin, "w", encoding="utf-8") as f:
        f.write(txt)
    assert not re.search(r"/Users/|/home/|\\Users\\", txt)   # aucun chemin de machine dans un fichier public
    print("aide-ia-donnees.js : %d octets (%d créatures, %d sujets, %d groupes d'exemples, %d mots codés)" %
          (utf8(txt), len(creatures), len(sujets), len(ex), len(mots)))


def langues():
    """Anglais, espagnol, portugais (Codeur 453) : aide-ia-donnees-creatures.js + aide-ia-donnees-en|es|pt.js, fabriqués par outils/aide-ia-langues/fabriquer.py
    (fiches traduites à la main + phrases du jeu déjà traduites dans langue-*.js ; aucun téléchargement)."""
    sys.path.insert(0, os.path.join(ICI, "aide-ia-langues"))
    import fabriquer
    crea, packs, _ = fabriquer.fabriquer()
    for k, p in fabriquer.ecrire(crea, packs).items():
        txt = open(p, encoding="utf-8").read()
        assert not re.search(r"/Users/|/home/|\\Users\\", txt)
        print("%s : %d octets" % (os.path.basename(p), utf8(txt)))


if __name__ == "__main__":
    main()
    langues()
