"""Fabrique les fichiers de données de l'aide en anglais / espagnol / portugais (Codeur 453) :
   aide-ia-donnees-creatures.js (cases neutres des créatures, partagées) et aide-ia-donnees-en|es|pt.js.
   Utilisation : python3 fabriquer.py   (appelé aussi par outils/exporter-aide-ia.py)"""
import json
import os
import re
import sys
sys.dont_write_bytecode = True
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import analyse as A
import gabarits as G
import sujets as S
from tables import TB

JEU = A.JEU
ELEM_FR = ["Feu", "Eau", "Plante", "Pierre", "Terre", "Air", "Électrique", "Métal", "Glace"]

# questions-exemples des fiches de sujets (une liste par type ; {x} = le nom)
QT = {
    "en": {
        "zone": ["where is {x}", "what is {x}", "tell me about {x}", "how do i get to {x}", "which creatures live in {x}", "wher is {x}"],
        "village": ["where is {x}", "what is {x}", "what can i do in {x}", "how do i get to {x}", "what is in {x}", "wher is {x}"],
        "medaille": ["how do i win the {x} medal", "where do i get the medal {x}", "which village gives the {x} medal", "what is the {x} medal", "wat is the medal {x}"],
        "gardien": ["who is {x}", "where is {x}", "how do i catch {x}", "what is {x}", "tell me about {x}"],
        "monde": ["what is {x}", "how do i go to {x}", "how do i get to {x}", "tell me about {x}"],
        "trophee": ["how do i get the trophy {x}", "what is the trophy {x}", "how to win the {x} trophy", "wat is the trophy {x}"],
        "echoppe": ["how much is {x}", "what does {x} do", "how much does {x} cost", "price of {x}", "what is {x}"],
        "element": ["what is the {x} element", "{x} is strong against what", "what is {x} weak against", "what beats {x}", "what is strong against {x}", "tell me about {x} type", "is {x} strong or weak"],
        "tournoi": ["what is the tournament", "how do i enter the tournament", "what is the big tournament", "how do i start the tournament", "how many fights in the tournament", "what do i win in the tournament"],
        "touche": ["what does the {x} key do", "what is the {x} key for", "which key is {x}", "how do i use the key {x}", "key {x}"],
    },
    "es": {
        "zone": ["donde esta {x}", "que es {x}", "cuentame de {x}", "como llego a {x}", "que criaturas viven en {x}", "donde queda {x}"],
        "village": ["donde esta {x}", "que es {x}", "que puedo hacer en {x}", "como llego a {x}", "que hay en {x}", "dnd esta {x}"],
        "medaille": ["como gano la medalla {x}", "donde consigo la medalla {x}", "que pueblo da la medalla {x}", "que es la medalla {x}", "la medalla de {x}"],
        "gardien": ["quien es {x}", "donde esta {x}", "como atrapo a {x}", "que es {x}", "hablame de {x}"],
        "monde": ["que es {x}", "como voy a {x}", "como llego a {x}", "cuentame de {x}"],
        "trophee": ["como consigo el trofeo {x}", "que es el trofeo {x}", "como gano el trofeo {x}", "para que sirve el trofeo {x}"],
        "echoppe": ["cuanto cuesta {x}", "que hace {x}", "precio de {x}", "que es {x}", "cuanto vale {x}"],
        "element": ["que es el elemento {x}", "{x} es fuerte contra que", "contra que es debil {x}", "que le gana a {x}", "que es fuerte contra {x}", "hablame del tipo {x}", "es {x} fuerte o debil"],
        "tournoi": ["que es el torneo", "como entro en el torneo", "que es el gran torneo", "como empiezo el torneo", "cuantos combates tiene el torneo", "que gano en el torneo"],
        "touche": ["que hace la tecla {x}", "para que sirve la tecla {x}", "que tecla es {x}", "como uso la tecla {x}", "tecla {x}"],
    },
    "pt": {
        "zone": ["onde fica {x}", "o que e {x}", "fale de {x}", "como chego em {x}", "quais criaturas vivem em {x}", "onde e {x}"],
        "village": ["onde fica {x}", "o que e {x}", "o que posso fazer em {x}", "como chego em {x}", "o que tem em {x}", "onde esta {x}"],
        "medaille": ["como ganho a medalha {x}", "onde consigo a medalha {x}", "qual vila da a medalha {x}", "o que e a medalha {x}", "a medalha de {x}"],
        "gardien": ["quem e {x}", "onde fica {x}", "como pego o {x}", "o que e {x}", "fale sobre {x}"],
        "monde": ["o que e {x}", "como vou para {x}", "como chego em {x}", "fale sobre {x}"],
        "trophee": ["como consigo o trofeu {x}", "o que e o trofeu {x}", "como ganho o trofeu {x}", "pra que serve o trofeu {x}"],
        "echoppe": ["quanto custa {x}", "o que faz {x}", "preco de {x}", "o que e {x}", "quanto vale {x}"],
        "element": ["o que e o elemento {x}", "{x} e forte contra o que", "contra o que {x} e fraco", "o que ganha de {x}", "o que e forte contra {x}", "fale do tipo {x}", "{x} e forte ou fraco"],
        "tournoi": ["o que e o torneio", "como entro no torneio", "o que e o grande torneio", "como comeco o torneio", "quantas lutas tem o torneio", "o que ganho no torneio"],
        "touche": ["o que faz a tecla {x}", "pra que serve a tecla {x}", "qual tecla e {x}", "como uso a tecla {x}", "tecla {x}"],
    },
}


def lire_main(lang):
    out = []
    cur = None
    for ligne in open(os.path.join(ICI, "main-%s.txt" % lang), encoding="utf-8"):
        ligne = ligne.rstrip("\n")
        if ligne.startswith("@"):
            i, t = ligne[1:].split(" | ", 1)
            cur = {"id": i.strip(), "titre": t.strip(), "texte": "", "q": []}
            out.append(cur)
        elif ligne.startswith("T "):
            cur["texte"] = ligne[2:].strip()
        elif ligne.startswith("Q "):
            cur["q"] = [x.strip() for x in ligne[2:].split(" | ") if x.strip()]
    return out


def pieces(lang, tr, tables):
    """Traduit les tables de morceaux de créatures ; garde la ponctuation finale et la casse initiale du français."""
    sortie = {}
    for k in ("H", "G", "A", "P", "AT"):
        res = []
        for v in tables[k]:
            t = tr.cherche(v)
            if t is None:
                raise SystemExit("traduction manquante %s %s : %r" % (lang, k, v))
            fin = A.fin_de(v)
            t = A.sans_fin(t) + fin
            if v[:1].islower() and t[:1].isupper() and not re.match(r"[A-Z]{2}", t):
                t = t[:1].lower() + t[1:]
            elif v[:1].isupper() and t[:1].islower():
                t = t[:1].upper() + t[1:]
            res.append(t)
        sortie[k] = res
    return sortie


def fabriquer():
    F = A.fiches_fr()
    D = A.dictionnaires()
    recs, tables, speciaux = A.decouper_creatures(F)
    for r in recs:
        # d : « n'évolue pas : c'est la dernière » est dans le texte quand la famille a des étapes
        pass
    noms_c = [r["n"] for r in recs]
    compact = []
    for r in recs:
        compact.append([r["n"], r["m"], r["e"], r["F"], r["v"], r["d"], r["u"], r["sp"], r["h"], r["g"], r["a"], r["p"], r["at"], r["st"], r["r"]])
    crea = {"R": compact, "F": [json.loads(x) for x in tables["F"]], "S": speciaux}
    total = 0
    sortie = {}
    fiches_main_fr = [f for f in F if f["type"] == "main"] if False else None
    for lang in ("en", "es", "pt"):
        tr = A.Trad(D[lang])
        tp = pieces(lang, tr, tables)
        topics = S.construire(lang, F, tr)
        main = lire_main(lang)
        fiches, ex = [], {}
        for f in topics:
            rec = {"i": f["id"], "y": f["type"], "t": f["titre"], "x": f["texte"], "n": f["noms"]}
            for k in ("touche", "cible", "monde", "fort_contre", "faible_contre"):
                if k in f:
                    rec[k] = f[k]
            fiches.append(rec)
            qs = []
            tpls = QT[lang].get(f["type"], [])
            if f["type"] == "touche":
                x = f.get("touche", "")
                qs = [t.format(x=x.lower()) for t in tpls] + [f["titre"]]
            elif f["type"] == "tournoi":
                qs = list(tpls)
            else:
                nm = f["noms"][0] if f["noms"] else f["titre"]
                qs = [t.format(x=nm) for t in tpls] + [f["titre"]]
            ex[f["id"]] = qs
        for m in main:
            fiches.append({"i": m["id"], "y": "main", "t": m["titre"], "x": m["texte"], "n": []})
            ex[m["id"]] = m["q"] + [m["titre"]]
        E = {e: (tr.cherche(e) or e) for e in ELEM_FR}
        T = TB[lang]
        pack = {
            "L": lang, "fiches": fiches, "ex": ex, "E": E, "CR": tp, "G": G.CREA[lang],
            "T": {k: v for k, v in T.items() if k not in ("msg",)}, "M": T["msg"],
            "lieuxTr": {},
        }
        sortie[lang] = pack
    return crea, sortie, F


def ecrire(crea, packs):
    chemins = {}
    p = os.path.join(JEU, "aide-ia-donnees-creatures.js")
    with open(p, "w", encoding="utf-8") as f:
        f.write("/* Données de l'aide (anglais, espagnol, portugais) : cases des créatures, communes aux 3 langues. Fichier fabriqué par outils/exporter-aide-ia.py : ne pas modifier à la main. */\nwindow.AIDE_IA_CREA=" + json.dumps(crea, ensure_ascii=False, separators=(",", ":")) + ";\n")
    chemins["creatures"] = p
    for lang, pack in packs.items():
        p = os.path.join(JEU, "aide-ia-donnees-%s.js" % lang)
        with open(p, "w", encoding="utf-8") as f:
            f.write("/* Données de l'aide, langue %s. Fichier fabriqué par outils/exporter-aide-ia.py : ne pas modifier à la main. */\nwindow.AIDE_IA_LG=window.AIDE_IA_LG||{};window.AIDE_IA_LG[%s]=" % (lang, json.dumps(lang)) + json.dumps(pack, ensure_ascii=False, separators=(",", ":")) + ";\n")
        chemins[lang] = p
    return chemins


if __name__ == "__main__":
    crea, packs, F = fabriquer()
    ch = ecrire(crea, packs)
    for k, p in ch.items():
        print(k, os.path.getsize(p))
