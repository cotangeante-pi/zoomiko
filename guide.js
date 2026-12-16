// guide.js : guide sonore. Un petit son doux quand on s'approche (moins de 20 m) d'une créature rare, d'un objet caché
// non ramassé ou d'un panneau nature non lu. Un seul son par chose, tant qu'on ne s'est pas éloigné (plus de 30 m).
// Désactivable dans Réglages (window.guideSonoreActif()). Le volume suit le volume des effets (SONS.guide passe par le bus des effets).
// Interface : majGuideSonore(dt, joueurPos) à appeler chaque image ; guideSonoreEtat() pour les essais.
"use strict";
const GS = { t: 0, deja: new Map(), compte: 0, dernier: null };
const GS_PROCHE = 20, GS_LOIN = 30, GS_PERIODE = 0.35;
function majGuideSonore(dt, pos) {
  GS.t += dt;
  if (GS.t < GS_PERIODE) return;
  GS.t = 0;
  if (!pos || typeof SONS === "undefined" || typeof SONS.guide !== "function") return;
  const actif = typeof window.guideSonoreActif !== "function" || window.guideSonoreActif();
  // ce qui est trop loin redevient « à annoncer »
  for (const [k, v] of GS.deja) if (Math.hypot(v.x - pos.x, v.z - pos.z) > GS_LOIN || (v.retire && v.retire())) GS.deja.delete(k);
  if (!actif) return;
  let proche = null, pd = GS_PROCHE * GS_PROCHE;
  const voir = (cle, type, x, z, retire) => {
    if (GS.deja.has(cle)) return;
    const d = (x - pos.x) ** 2 + (z - pos.z) ** 2;
    if (d < pd) { pd = d; proche = { cle, type, x, z, retire }; }
  };
  if (typeof listeSauvages === "function") for (const s of listeSauvages()) if ((s.rare || s.rare2) && !s.retiree) voir(s, "rare", s.x, s.z, () => !!s.retiree);
  if (typeof etatExploration === "function") for (const o of etatExploration().liste) if (!o.pris) voir("o:" + o.id, "objet", o.x, o.z, null);
  if (typeof panneauxNature !== "undefined" && partie) {
    const lus = Array.isArray(partie.panneauxLus) ? partie.panneauxLus : [];
    for (const n of panneauxNature) if (!lus.includes(n.cle)) voir("p:" + n.cle, "panneau", n.x, n.z, null);
  }
  if (!proche) return;
  GS.deja.set(proche.cle, proche);
  GS.compte++; GS.dernier = proche.type;
  try { SONS.guide(proche.type); } catch (e) { /* pas de son */ }
}
function guideSonoreEtat() { return { compte: GS.compte, dernier: GS.dernier, annonces: GS.deja.size }; }
