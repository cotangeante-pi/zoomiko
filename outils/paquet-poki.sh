#!/bin/sh
# paquet-poki.sh (Codeur 291) : copie SEULEMENT les fichiers nécessaires au jeu dans un dossier « paquet-poki » (à zipper pour Poki).
# Ne supprime rien, n'écrase rien : si « paquet-poki » existe déjà, un nouveau dossier daté « paquet-poki-AAAAMMJJ-HHMMSS » est créé.
# Usage (depuis n'importe où) :  sh outils/paquet-poki.sh          copie fidèle (la ligne du SDK Poki reste en commentaire)
#                                sh outils/paquet-poki.sh --sdk    idem, mais la ligne du SDK Poki est ACTIVÉE dans la copie de index.html seulement
# Les fichiers copiés = ceux que index.html, galerie.html et GUIDE.html chargent (balises src=, sauf adresses http) + ces trois pages.
# Les 72 fichiers des activités cachées (reglages-activites.js : ACTIVITES_VISIBLES = false) ne sont PAS copiés ; s'il passe à true, ils le sont.
# JAMAIS envoyés : BUGS.md, A-FAIRE.md et autres .md, LISEZMOI.txt, captures (.png), tests, sauvegardes, outils/, anciens paquets.
cd "$(dirname "$0")/.." || exit 1
SDK=0; [ "$1" = "--sdk" ] && SDK=1
DEST=paquet-poki
if [ -e "$DEST" ]; then DEST="paquet-poki-$(date +%Y%m%d-%H%M%S)"; fi
mkdir -p "$DEST" || exit 1
{
  for page in index.html galerie.html GUIDE.html; do
    if [ -f "$page" ]; then
      echo "$page"
      grep -o 'src="[^"]*"' "$page" | sed 's/^src="//;s/"$//' | grep -v '^https\{0,1\}:' | grep -v '^//'
    fi
  done
  if grep -q '^var ACTIVITES_VISIBLES *= *true' reglages-activites.js 2>/dev/null; then
    grep -o '"[A-Za-z0-9_-]*\.js"' reglages-activites.js | tr -d '"'
  fi
} | sort -u | while IFS= read -r f; do
  if [ -f "$f" ]; then
    mkdir -p "$DEST/$(dirname "$f")" && cp "$f" "$DEST/$f"
  else
    echo "ATTENTION : fichier cité mais absent : $f" >&2
  fi
done
if [ "$SDK" = "1" ] && [ -f "$DEST/index.html" ]; then
  sed 's#<!-- \(<script src="https://game-cdn\.poki\.com[^>]*></script>\) -->#\1#' "$DEST/index.html" > "$DEST/index.html.neuf" && mv "$DEST/index.html.neuf" "$DEST/index.html"
fi
N=$(find "$DEST" -type f | wc -l | tr -d ' ')
K=$(du -sk "$DEST" | cut -f1)
echo "Paquet créé : $DEST ($N fichiers, $K Ko). Ouvre $DEST/index.html pour l'essayer."
[ "$SDK" = "1" ] && echo "La ligne du SDK Poki est activée dans $DEST/index.html (l'original n'est pas touché)."
exit 0
