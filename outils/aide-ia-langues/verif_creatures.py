"""Vérifie que le rendu JavaScript des créatures (cases + gabarits) redonne EXACTEMENT les phrases françaises d'origine (gabarits 'fr')."""
import json, os, subprocess, sys, tempfile
sys.dont_write_bytecode = True
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import analyse as A, gabarits as G
F = A.fiches_fr(); recs, tables, sp = A.decouper_creatures(F)
cr = {f["titre"]: f for f in F if f["type"] == "creature"}
crea = {"R": [[r["n"], r["m"], r["e"], r["F"], r["v"], r["d"], r["u"], r["sp"], r["h"], r["g"], r["a"], r["p"], r["at"], r["st"], r["r"]] for r in recs], "F": [json.loads(x) for x in tables["F"]], "S": sp}
pk = {"G": G.CREA["fr"], "CR": {k: tables[k] for k in ("H", "G", "A", "P", "AT")}, "E": {}}
exp = {t: {k: f["facettes"].get(k) for k in ("element", "evolution", "lieu", "mange", "anecdote", "attaques", "stats", "apparence", "rang")} for t, f in cr.items()}
exp_texte = {t: f["texte"] for t, f in cr.items()}
js = r"""
var window = this; load(arguments[0]); load(arguments[1]);
var d = JSON.parse(readFile(arguments[2])); window.AIDE_IA_CREA = d.crea;
var P = { pk: d.pk }, bad = 0, n = 0, ex = [];
d.crea.R.forEach(function (r) {
  var e = d.exp[r[0]];
  Object.keys(e).forEach(function (k) {
    var got = AIDE_IA._lg.creature(P, r, k); n++;
    if ((got || null) !== (e[k] || null)) { bad++; if (ex.length < 8) ex.push([r[0], k, got, e[k]]); }
  });
});
print(JSON.stringify({ n: n, bad: bad, ex: ex }));
"""
d = tempfile.mkdtemp(); fj = os.path.join(d, "t.js"); fd = os.path.join(d, "d.json")
open(fj, "w").write(js); json.dump({"crea": crea, "pk": pk, "exp": exp}, open(fd, "w"), ensure_ascii=False)
p = subprocess.run([A.JSC, fj, "--", os.path.join(A.JEU, "aide-ia-donnees.js"), os.path.join(A.JEU, "aide-ia.js"), fd], capture_output=True, text=True, timeout=600)
print(p.stdout[-3000:], p.stderr[-800:])
