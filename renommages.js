// Codeur 293 : anciens noms de créatures -> nouveaux noms (noms trop proches de ceux d'un autre jeu).
// Une ancienne sauvegarde (localStorage, fichier importé, album de photos) est remise à jour au chargement :
// toute chaîne égale à un ancien nom et toute clé d'objet égale à un ancien nom deviennent le nouveau nom
// (équipe, enclos, vues, capturées, rival, journal, photos...). Même modèle 3D, même niveau : seul le nom change.
// Les surnoms donnés par le joueur sont d'autres chaînes : ils ne sont changés que s'ils sont encore EXACTEMENT l'ancien nom.
// Les codes d'échange (deuxjoueurs.js) ne contiennent que des numéros : rien à faire, ils donnent déjà le nouveau nom.
var RENOMMAGES = {
  "Chinchou": "Chinchilin",
  "Blizzin": "Neigeron",
  "Blizzarque": "Neigarque",
  "Blizzarial": "Neigarial",
  "Lumivolt": "Voltilume",
  "Tritonor": "Tritarque",
  "Étincel": "Étincelou"
};
function migrerNoms(v, profondeur) {
  profondeur = profondeur || 0;
  if (profondeur > 12 || v == null) return v;
  if (typeof v === "string") return Object.prototype.hasOwnProperty.call(RENOMMAGES, v) ? RENOMMAGES[v] : v;
  if (typeof v !== "object") return v;
  if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = migrerNoms(v[i], profondeur + 1); return v; }
  var cles = Object.keys(v);
  for (var j = 0; j < cles.length; j++) {
    var k = cles[j], x = v[k];
    var nk = Object.prototype.hasOwnProperty.call(RENOMMAGES, k) ? RENOMMAGES[k] : k;
    var nv = migrerNoms(x, profondeur + 1);
    if (nk !== k) { delete v[k]; if (!(nk in v)) v[nk] = nv; else if (nv === true) v[nk] = true; }
    else if (nv !== x) v[k] = nv;
  }
  return v;
}
