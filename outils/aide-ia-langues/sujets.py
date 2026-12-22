"""Construit les fiches de sujets (non créatures, non « main ») dans une langue : voir topics.py pour les phrases-modèles."""
import re
import gabarits as G
from topics import S, ART, ET, ELEMS, liste, bas, maj


def construire(lang, fiches, tr):
    """fiches = fiches françaises ; tr = Trad de la langue. Renvoie la liste des fiches de sujets traduites."""
    s = S[lang]
    par_id = {f["id"]: f for f in fiches}

    def N(x, defaut=None):
        r = tr.cherche(x)
        return r if r is not None else (x if defaut is None else defaut)
    E = {e: N(e) for e in ELEMS}
    sortie = []

    def add(i, typ, titre, texte, mots, noms=(), **kw):
        d = {"id": i, "type": typ, "titre": titre, "texte": texte, "mots": mots, "noms": list(noms)}
        d.update(kw)
        sortie.append(d)
    zones1 = [f for f in fiches if f["type"] == "zone" and re.match(r"« .* » est une zone du monde 1", f["texte"])]
    zn = {f["titre"]: N(f["titre"]) for f in zones1}
    # --- éléments
    for e in ELEMS:
        f = par_id["element-" + e.lower()]
        sf, wf = f["fort_contre"], f["faible_contre"]
        sl = liste([E[x] for x in sf], lang)
        wl = liste([E[x] for x in wf], lang)
        zs = [z for z in zn if re.search("« " + re.escape(z) + " »", f["facettes"].get("lieu", ""))]
        fa = {"fort": s["ele_fort"].format(e=E[e], s=sl), "faible": s["ele_faible"].format(e=E[e], w=wl), "pourquoi": E[e] + ": " + G.POURQUOI[lang][e]}
        if zs:
            fa["lieu"] = s["ele_lieu"].format(e=E[e], z=liste(["«" + zn[z] + "»" if lang == "es" else "“" + zn[z] + "”" for z in zs], lang))
        add(f["id"], "element", s["ele_titre"].format(e=E[e]), s["ele_t"].format(e=E[e], s=sl, w=wl), ["element", E[e]], [E[e]],
            fort_contre=[E[x] for x in sf], faible_contre=[E[x] for x in wf], facettes=fa, el=e)
    add("elements", "element", s["eles_titre"], s["eles_t"].format(n=9, l=liste([E[e] for e in ELEMS], lang)), ["elements"], generale=True)
    # --- zones du monde 1
    for f in zones1:
        m = re.match(r"« (.*) » est une zone du monde 1\. Élément principal : ([^.]*?)\. Elle ressemble", f["texte"])
        z, el = m.group(1), m.group(2)
        parts = el.split(", un peu de ")
        ex = ""
        if len(parts) > 1:
            ex = s["zone_ex"].format(l=liste([E[x] for x in re.split(r" et |, |d'", parts[1]) if x in E], lang))
        asp, ou = G.ZONES1[lang][z]
        add(f["id"], "zone", maj(zn[z]), s["zone_t"].format(z=zn[z], el=E[parts[0]], ex=ex, asp=asp, ou=ou), ["zone", zn[z], E[parts[0]]], [zn[z]], monde=1)
    add("zones", "zone", s["zones_titre"], s["zones_t"].format(n=len(zn), l=liste(list(zn.values()), lang)), ["zones"], generale=True)
    # --- villages du monde 1
    vil = [f for f in fiches if f["type"] == "village" and "est un village du monde 1," in f["texte"]]
    vnoms = {}
    for f in vil:
        cle = re.sub(r" \(départ\)", "", f["titre"])
        cle = re.sub(r"^Le ", "", cle)
        nom = N(cle)
        vnoms[f["titre"]] = nom
        ou_key = re.search(r"village d(?:u|es) (\w+)", cle).group(1)
        ou = G.VILLAGES1_OU[lang].get(ou_key) or G.VILLAGES1_OU[lang]["port" if ou_key == "port" else ou_key]
        m = re.search(r"Son grand défi : (.*?) \(il donne", f["texte"])
        dfr = m.group(1)
        els = [x for x in ELEMS if re.search(r"\b" + x + r"\b", dfr)]
        d = s["vil_d1"].format(e=E[els[0]]) if len(els) == 1 else s["vil_d2"].format(a=E[els[0]], b=E[els[1]])
        t = s["vil_t"].format(v=maj(ART[lang] + nom), ou=ou, d=d)
        if "barque" in f["texte"]:
            t += s["vil_port"]
        titre = maj(ART[lang] + nom) + (" " + s["vil_dep"] if "départ" in f["titre"] else "")
        add(f["id"], "village", titre, t, ["village", nom] + [E[x] for x in els], [maj(ART[lang] + nom)], monde=1)
    add("villages", "village", s["vils_titre"], s["vils_t"].format(n=len(vil), l=liste([maj(ART[lang] + vnoms[f["titre"]]) for f in vil], lang)), ["villages"], generale=True)
    # --- médailles du monde 1
    meds = [f for f in fiches if f["type"] == "medaille" and re.match(r"La médaille \w+ se gagne ", f["texte"])]
    for f in meds:
        m = re.match(r"La médaille (\S+) se gagne (au village d(?:u|es) [^\s,]+)(.*?), en relevant", f["texte"])
        e, vf, reste = m.group(1), m.group(2), m.group(3)
        vcle = vf[3:]
        lieu = G.AU_VILLAGE[lang] + " " + N(vcle)
        r = reste.strip(", ")
        if r:
            lieu += (" " if r.startswith("(") else ", ") + G.MEDREST[lang][r]
        add(f["id"], "medaille", s["med_titre"].format(e=E[e]), s["med_t"].format(e=E[e], l=lieu), ["medal", E[e], N(vcle)], [E[e]], el=e)
    add("medailles", "medaille", s["meds_titre"], s["meds_t"].format(l=liste([E[e] for e in [m.group(1) for m in [re.match(r"La médaille (\S+)", f["texte"]) for f in meds]]], lang)), ["medals"], generale=True)
    # --- mondes 2 et 3 : zones, villages, médailles, fiche du monde
    for n in (2, 3):
        mon = par_id["monde-%d" % n]
        wf = re.search(r"« ([^»]+) »", mon["texte"]).group(1)
        w = N(wf)
        quai = "Port-Palmier" if n == 2 else "Port-Brume"
        for f in [x for x in fiches if x["type"] == "zone" and x["id"].startswith("zone-m%d-" % n)]:
            m = re.search(r"Élément principal : (\w+)(?:, avec aussi (.*?))?\. Les créatures y sont de niveau (\d+) à (\d+)", f["texte"])
            ex = ""
            if m.group(2):
                ex = s["mz_ex"].format(l=liste([E[x] for x in re.split(r" et |, ", m.group(2))], lang))
            add(f["id"], "zone", N(f["titre"]), s["mz_t"].format(z=N(f["titre"]), n=n, w=w, el=E[m.group(1)], ex=ex, a=m.group(3), b=m.group(4), q=quai), ["zone", N(f["titre"]), E[m.group(1)]], [N(f["titre"])], monde=n)
        for f in [x for x in fiches if x["type"] == "village" and x["id"].startswith("village-m%d-" % n)]:
            nom = N(f["titre"][0].lower() + f["titre"][1:], N(f["titre"]))
            nom = maj(nom)
            if "est le port" in f["texte"]:
                t = s["mv_port"].format(v=nom, n=n, w=w)
            elif "grand Tournoi du monde" in f["texte"]:
                g = "Engrenot" if n == 2 else "Titanor"
                t = s["mv_tour"].format(v=nom, n=n, w=w, g=g)
            else:
                m = re.search(r"élément (\w+) \(il donne la médaille ([^)]+)\)", f["texte"])
                t = s["mv_vil"].format(v=nom, n=n, w=w, e=E[m.group(1)], m=N(m.group(2)))
            t += s["mv_fin"].format(n=n)
            add(f["id"], "village", nom, t, ["village", nom], [nom], monde=n)
        vs, zs = [], []
        for f in [x for x in fiches if x["type"] == "medaille" and x["id"].startswith("medaille-m%d-" % n)]:
            m = re.search(r"La médaille (.+?) est dans le monde \d \(.*?\) : on la gagne au grand défi de (.+?) \(élément (\w+)\)", f["texte"])
            mf, vf2, ef = m.group(1), m.group(2), m.group(3)
            vn = N(vf2, N(vf2[0].upper() + vf2[1:]))
            vn = vn if vn != vf2 else vf2
            add(f["id"], "medaille", s["mm_titre"].format(m=N(mf), n=n), s["mm_t"].format(m=N(mf), n=n, w=w, v=vn, e=E[ef]), ["medal", E[ef], N(mf), vn], [N(mf)], monde=n)
            vs.append(s["mon_vs"].format(v=vn, m=N(mf)))
        zl = re.search(r"Il a (\d+) zones : (.*?)\. On y arrive", mon["texte"])
        znames = [N(x[0].upper() + x[1:]) for x in re.split(r", | et ", zl.group(2))]
        nv = re.search(r"Il a (\d+) villages", mon["texte"]).group(1)
        tourn = re.search(r"et le Tournoi : (.*?)\. Le gardien", mon["texte"]).group(1)
        add(mon["id"], "monde", s["mon_titre"].format(n=n, w=w), s["mon_t"].format(n=n, w=w, c=s["mon_c%d" % n], nz=zl.group(1), zs=liste([bas(z) if lang != "en" else bas(z) for z in znames], lang),
            p=quai, nv=nv, vs=liste(vs, lang), t=N(tourn[0].upper() + tourn[1:], N(tourn)), g=s["mon_g%d" % n]), ["world", w, "ship", "boat", "world %d" % n], [w, "world %d" % n], monde=n)
    add("mondes", "monde", s["mondes_titre"], s["mondes_t"].format(w2=N("Les îles Soleil"), w3=N("Les Cimes Boréales")), ["worlds", "ship", "boat"], generale=True)
    # --- gardiens
    lieux = {"Rivetin": "au village du pré", "Engrenot": "au village du Cratère", "Titanor": "au Refuge du sommet", "Colossium": "au sommet des aurores"}
    niv = {}
    for k in lieux:
        m = re.search(r"niveau (\d+)", par_id["gardien-" + k.lower()]["texte"])
        niv[k] = m.group(1)
    lg = {k: N(v) for k, v in lieux.items()}
    if lang == "pt":
        lg = {k: re.sub(r"^ao ", "no ", v) for k, v in lg.items()}
    for n, k in ((1, "Rivetin"), (2, "Engrenot"), (3, "Titanor")):
        add("gardien-" + k.lower(), "gardien", s["gar_titre"].format(g=k), s["gar_t"].format(g=k, n=n, l=lg[k], lv=niv[k]), ["guardian", "colossal", k], [k], cible=k)
    add("gardien-colossium", "gardien", "Colossium", s["col_t"].format(g="Colossium", lv=niv["Colossium"], l=lg["Colossium"], n=3), ["guardian", "colossal", "colossium"], ["Colossium"], cible="Colossium")
    add("gardiens", "gardien", s["gars_titre"], s["gars_t"].format(l1=liste(["Rivetin", "Engrenot", "Titanor"], lang), g1="Rivetin", g2="Engrenot", g3="Titanor", g4="Colossium",
        p1=lg["Rivetin"], p2=lg["Engrenot"], p3=lg["Titanor"], p4=lg["Colossium"]), ["guardians", "colossal"], generale=True)
    # --- Tournoi
    chefs = [N(x).replace(", ", " ") for x in re.findall(r"Tu affrontes (.*?), puis ton rival", par_id["tournoi"]["texte"])[0].replace(" et ", ", ").split(", ")]
    add("tournoi", "tournoi", s["tou_titre"], s["tou_t"].format(l=liste(chefs, lang)), ["tournament"], generale=True)
    # --- touches
    items = []
    for f in [x for x in fiches if x["type"] == "touche" and x["id"] != "touches"]:
        m = re.match(r"(.*) : touche (\S+)\. Tu peux", f["texte"])
        nomfr, k = m.group(1), m.group(2)
        nom = N(nomfr)
        k = {"Z": "W", "Q": "A", "Maj": N("Maj")}.get(k, k)
        add(f["id"], "touche", s["key_titre"].format(n=nom), s["key_t"].format(n=nom, k=k), ["key", k, nom], [], touche=k)
        items.append((re.split(r" \(| :", nom)[0], k))
    add("touches", "touche", s["keys_titre"], s["keys_t"].format(l="; ".join(a + " = " + b for a, b in items)), ["keys", "keyboard", "controls"], generale=True)
    # --- trophées
    nt = 0
    for f in [x for x in fiches if x["type"] == "trophee" and x["id"] != "trophees"]:
        m = re.match(r"Trophée « (.*) »", f["titre"])
        d = re.search(r"ainsi : (.*)\.$", f["texte"]).group(1)
        add(f["id"], "trophee", s["tro_titre"].format(n=N(m.group(1))), s["tro_t"].format(n=N(m.group(1)), d=bas(N(d)).rstrip(".")), ["trophy", N(m.group(1))], [N(m.group(1))])
        nt += 1
    add("trophees", "trophee", s["tros_titre"], s["tros_t"].format(n=nt), ["trophies"], generale=True)
    # --- échoppe
    for f in [x for x in fiches if x["type"] == "echoppe" and x["id"] != "echoppe"]:
        m = re.match(r"À l'échoppe, « (.*) » coûte (\d+) pièces\. (.*)$", f["texte"], re.S)
        add(f["id"], "echoppe", N(m.group(1)), s["shop_t"].format(n=N(m.group(1)), p=m.group(2), d=N(m.group(3))), ["shop", N(m.group(1))], [N(m.group(1))])
    add("echoppe", "echoppe", s["shops_titre"], s["shops_t"], ["shop"], generale=True)
    return sortie
