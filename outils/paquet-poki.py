#!/usr/bin/python3
# paquet-poki.py (Codeur 320) : construit le dossier « paquet-poki/ » léger à partir de index.html (sources jamais modifiées).
# Usage : python3 outils/paquet-poki.py [--sdk] [--sans-minif] [--galerie]
#   - lit les <script src> d'index.html DANS L'ORDRE ; les scripts en ligne (activitesCharger...) restent en ligne, à leur place ;
#   - concatène les fichiers consécutifs en « lots » (coupés aux scripts en ligne, au SDK, à lib/three.min.js, et quand le mode « use strict » change) ;
#   - allège chaque fichier sans outil externe : retire commentaires, indentation et lignes vides (analyseur prudent : chaînes, gabarits, regex respectés) ;
#   - --galerie copie aussi galerie.html / GUIDE.html et leurs scripts (+2,5 Mo, hors du jeu : les liens « Galerie » et « Guide » du jeu ouvrent ces pages) ; --sdk active la ligne du SDK Poki dans la copie.
#   - Codeur 371 : scripts EXCLUS du paquet (prouvés inutiles pour le joueur ; liste EXCLUS ci-dessous, raison à côté) ; --tout = ancien comportement (rien d'exclu) ;
#     tout autre fichier d'index.html (donc langue.js, langue-en-*.js et les futurs ajouts) est gardé : seule la liste EXCLUS retire quelque chose.
#     ANALYSE (Codeur 371) : les ~72 fichiers d'activités nature/sciences (reglages-activites.js, ACTIVITES_FICHIERS) n'étaient DÉJÀ pas dans le paquet
#     (ils ne sont appelés que par activitesCharger(...), qui ne charge rien quand ACTIVITES_VISIBLES = false ; le script avertit si cela change).
#     Parmi les 88 scripts restants, un seul est prouvé mort : essai-arene.js. Les autres sont tous appelés (menu.js appelle par noms de chaîne
#     ouvrirEchange, ouvrirCombatADeux...; monde-plus.js enveloppe lieuxDessiner de lieux.js ; nombreux fichiers s'enregistrent eux-mêmes) : gardés.
# Si « paquet-poki » existe déjà, il est déplacé dans ~/.Trash (daté), jamais supprimé. Aucun chemin personnel n'est écrit dans le paquet.
import os, re, sys, shutil, gzip, time
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RACINE)
SDK = '--sdk' in sys.argv
MINIF = '--sans-minif' not in sys.argv
DEST = 'paquet-poki'
for _a in sys.argv:
    if _a.startswith('--sortie='): DEST = _a[9:]   # Codeur 458 : dossier de sortie au choix (tests hors du dossier du jeu)
TOUT = '--tout' in sys.argv
# fichier -> raison de l'exclusion (seulement ce qui est PROUVÉ inutile dans le paquet)
EXCLUS = {
    'essai-arene.js': "ne fait rien sans ?essai=... et sans le laissez-passer posé par galerie.html (sessionStorage « galerie-essai-ok ») ; la galerie n'est pas dans le paquet (sauf --galerie, où il est gardé) ; aucune globale utilisée ailleurs",
}
if '--galerie' in sys.argv: EXCLUS.pop('essai-arene.js', None)
MOTS_AVANT_REGEX = {'return','typeof','case','in','of','delete','void','throw','new','else','do','instanceof','yield','await'}

def allege(s):
    out = []; n = len(s); i = 0; pile = []   # pile : accolades ouvertes ; 'T' = reprise de gabarit
    def dernier():
        j = len(out) - 1
        while j >= 0 and out[j] in ' \t\n': j -= 1
        return j
    debut_ligne = True
    while i < n:
        c = s[i]
        if c == '\n':
            while out and out[-1] in ' \t': out.pop()
            if out and out[-1] != '\n': out.append('\n')
            debut_ligne = True; i += 1; continue
        if debut_ligne and c in ' \t\r':
            i += 1; continue
        debut_ligne = False
        if c == '\r': i += 1; continue
        if c in '\'"':
            j = i + 1
            while j < n and s[j] != c:
                j += 2 if s[j] == '\\' else 1
            out.append(s[i:j+1]); i = j + 1; continue
        if c == '`' or (c == '}' and pile and pile[-1] == 'T'):
            if c == '}': pile.pop()
            j = i + 1; out.append(c)
            while j < n:
                if s[j] == '\\': out.append(s[j:j+2]); j += 2; continue
                if s[j] == '`': out.append('`'); j += 1; break
                if s[j] == '$' and s[j+1:j+2] == '{': out.append('${'); pile.append('T'); j += 2; break
                out.append(s[j]); j += 1
            i = j; continue
        if c == '{': pile.append('{'); out.append(c); i += 1; continue
        if c == '}':
            if pile: pile.pop()
            out.append(c); i += 1; continue
        if c == '/':
            nx = s[i+1:i+2]
            if nx == '/':
                j = s.find('\n', i); i = n if j < 0 else j; continue
            if nx == '*':
                j = s.find('*/', i + 2); j = n if j < 0 else j + 2
                if '\n' in s[i:j]:
                    out.append('\n'); debut_ligne = True
                else: out.append(' ')
                i = j; continue
            k = dernier(); p = out[k] if k >= 0 else ''
            regex = False
            if k < 0 or p in '(,=:[!&|?{};+-*%<>~^': regex = True
            elif p.isalnum() or p in '_$':
                m = k
                while m >= 0 and (out[m].isalnum() or out[m] in '_$'): m -= 1
                regex = ''.join(out[m+1:k+1]) in MOTS_AVANT_REGEX
            if regex:
                j = i + 1; classe = False
                while j < n:
                    ch = s[j]
                    if ch == '\\': j += 2; continue
                    if ch == '[': classe = True
                    elif ch == ']': classe = False
                    elif ch == '/' and not classe: break
                    j += 1
                j += 1
                while j < n and (s[j].isalpha()): j += 1
                out.append(s[i:j]); i = j; continue
        out.append(c); i += 1
    return ''.join(out)

def strict(s):
    # le fichier commence-t-il (après commentaires) par "use strict" ?
    t = s.lstrip()
    while t.startswith('//') or t.startswith('/*'):
        if t.startswith('//'): t = t[(t.find('\n') + 1) or len(t):]
        else: t = t[(t.find('*/') + 2) if t.find('*/') >= 0 else len(t):]
        t = t.lstrip()
    return bool(re.match(r'''['"]use strict['"]''', t))

def lire(f):
    with open(f, encoding='utf-8') as h: return h.read()

html = lire('index.html')
# segments dans l'ordre : ('src', fichier) | ('ligne', texte) | ('sdk', balise)
jetons = re.findall(r'<!--.*?-->|<script\b[^>]*?>.*?</script>', html, re.S)
segments = []
for t in jetons:
    if t.startswith('<!--'):
        m = re.search(r'<script src="(https://[^"]+)"></script>', t)
        if m: segments.append(('sdk', '<script src="%s"></script>' % m.group(1)))
        continue
    m = re.match(r'<script\s+src="([^"]+)"\s*>\s*</script>', t)
    if m: segments.append(('src', m.group(1)))
    else:
        corps = re.sub(r'^<script[^>]*>|</script>$', '', t).strip()
        segments.append(('ligne', corps))
exclus_faits = []
if not TOUT:
    segments = [x for x in segments if not (x[0] == 'src' and x[1] in EXCLUS and not exclus_faits.append(x[1]))]
# garde-fou : si les activités redeviennent visibles, les fichiers appelés par activitesCharger manqueraient au paquet
if re.search(r'^var ACTIVITES_VISIBLES\s*=\s*true', lire('reglages-activites.js'), re.M):
    print("ATTENTION : ACTIVITES_VISIBLES = true : les fichiers d'activités ne sont PAS dans le paquet (le jeu en aurait besoin).")
# lots
lots = []   # liste de ('lot', [fichiers], strict) | ('ligne', texte) | ('sdk', ..) | ('seul', fichier)
for typ, v in segments:
    if typ == 'src' and v.startswith('lib/'): lots.append(('seul', v))
    elif typ == 'src':
        st = strict(lire(v))
        if lots and lots[-1][0] == 'lot' and lots[-1][2] == st: lots[-1][1].append(v)
        else: lots.append(('lot', [v], st))
    else: lots.append((typ, v))
# dossier de sortie
if os.path.exists(DEST):
    corbeille = os.path.expanduser('~/.Trash')
    cible = os.path.join(corbeille, 'paquet-poki-' + time.strftime('%Y%m%d-%H%M%S'))
    shutil.move(DEST, cible)
os.makedirs(DEST + '/lib')
avant = 0; avant_gz = 0; apres = 0; apres_gz = 0; nb_src = 0
balises = []; k = 0
for lot in lots:
    if lot[0] == 'seul':
        shutil.copy(lot[1], DEST + '/' + lot[1]); balises.append('<script src="%s"></script>' % lot[1])
    elif lot[0] == 'ligne': balises.append('<script>%s</script>' % lot[1])
    elif lot[0] == 'sdk': balises.append(('<script src="%s"></script>' % lot[1]) if False else None)
    else:
        k += 1; parts = []
        for f in lot[1]:
            src = lire(f); nb_src += 1
            avant += len(src.encode()); avant_gz += len(gzip.compress(src.encode(), 6))
            parts.append(allege(src) if MINIF else src)
        txt = '\n;\n'.join(parts) + '\n'
        nom = 'lot%d.js' % k
        with open(DEST + '/' + nom, 'w', encoding='utf-8') as h: h.write(txt)
        apres += len(txt.encode()); apres_gz += len(gzip.compress(txt.encode(), 6))
        balises.append('<script src="%s"></script>' % nom)
# index.html du paquet : tout ce qui précède le premier <script> est gardé, puis les lots
premier = html.index('<script')
tete = html[:premier]
# le premier jeton script peut être précédé d'un commentaire POKI : on le garde en l'état dans la tête s'il est juste avant
sdk = [v for t, v in segments if t == 'sdk']
final = [b for b in balises if b]
if SDK and sdk:
    # SDK activé : placé juste avant le lot contenant poki.js
    for idx, b in enumerate(final):
        pass
    final.insert(0, sdk[0])
# Codeur 458 : sans --galerie, galerie.html n'est pas dans le paquet : le jeu doit cacher son bouton « Galerie »
marque = '<script>window.AVEC_GALERIE=%s;</script>\n' % ('true' if '--galerie' in sys.argv else 'false')
html2 = tete + marque + '\n'.join(final) + '\n</body>\n</html>\n'
with open(DEST + '/index.html', 'w', encoding='utf-8') as h: h.write(html2)
# pages annexes
for page in (('galerie.html', 'GUIDE.html') if '--galerie' in sys.argv else ()):
    if os.path.isfile(page):
        shutil.copy(page, DEST + '/' + page)
        for s in re.findall(r'src="([^"]+)"', lire(page)):
            if not re.match(r'(https?:)?//', s) and os.path.isfile(s):
                os.makedirs(os.path.dirname(DEST + '/' + s) or DEST, exist_ok=True)
                if not os.path.exists(DEST + '/' + s): shutil.copy(s, DEST + '/' + s)
# contrôle : aucun chemin personnel
for racine, _, fs in os.walk(DEST):
    for f in fs:
        with open(os.path.join(racine, f), 'rb') as h:
            if b'/Users/' in h.read(): print('ATTENTION : chemin personnel dans', f)
tot = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(DEST) for f in fs)
for f in exclus_faits: print('Exclu : %s (%s)' % (f, EXCLUS[f]))
print('Paquet : %s, %d lots (%d fichiers JS regroupés), %d fichiers au total, %d Ko' % (DEST, k, nb_src, sum(len(fs) for _, _, fs in os.walk(DEST)), tot // 1024))
print('JS du jeu (hors three) : avant %d Ko (gzip %d Ko) -> après %d Ko (gzip %d Ko)' % (avant//1024, avant_gz//1024, apres//1024, apres_gz//1024))
