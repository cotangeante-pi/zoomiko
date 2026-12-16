// nom-du-jeu.js : LE nom du jeu, en un seul endroit (Codeur 289). Chargé tout en premier par index.html (et GUIDE.html).
// Pour changer le nom : modifier la valeur ci-dessous, UNE ligne, rien d'autre (voir NOMS-PROPOSES.md pour les idées).
// Utilisé par : titre de l'onglet, écran de chargement, écran titre (accueil.js), générique (generique.js), GUIDE.html.
"use strict";
const NOM_DU_JEU = "Zoomiko"; // choisi par le propriétaire le 16/12 (Zoomi était déjà pris par un jeu pour enfants)
try { document.title = NOM_DU_JEU; } catch (e) { /* rien */ }
