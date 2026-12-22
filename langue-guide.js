// langue-guide.js : les textes du guide « Noisette » (guide-compagnon.js, Codeur 451) en français, anglais, espagnol et portugais (Brésil).
// Chaque phrase : une ou deux lignes, lisible par un enfant de 7 ans. {o} = la touche / le bouton des objectifs, {obj} = l'objectif du moment, {el} = un élément.
// Les textes du guide sont choisis ici (GUIDE_TEXTES[id][langue]) : la bulle porte data-no-tr, le dictionnaire du jeu ne s'en mêle pas.
// Les textes du réglage (menu.js) passent, eux, par le dictionnaire LANGUE.
"use strict";
window.GUIDE_TEXTES = {
  nom: { fr: "Noisette", en: "Hazel", es: "Avellana", pt: "Avelã" },
  ok: { fr: "OK", en: "OK", es: "OK", pt: "OK" },
  montre: { fr: "Montre-moi", en: "Show me", es: "Muéstramelo", pt: "Me mostre" },
  stop: { fr: "Ne plus me guider", en: "Stop guiding me", es: "No guiarme más", pt: "Parar de me guiar" },
  adieu: {
    fr: "D'accord, je me tais ! Si tu veux que je revienne : menu, Réglages, Guide.",
    en: "OK, I'll be quiet! If you want me back: menu, Settings, Guide.",
    es: "¡Vale, me callo! Si quieres que vuelva: menú, Ajustes, Guía.",
    pt: "Tudo bem, vou ficar quieta! Se quiser que eu volte: menu, Configurações, Guia." },
  repere: {
    fr: "C'est marqué ! Suis la colonne lumineuse ou la carte.",
    en: "Marked! Follow the glowing column or the map.",
    es: "¡Marcado! Sigue la columna luminosa o el mapa.",
    pt: "Marcado! Siga a coluna luminosa ou o mapa." },
  // ---- les premières fois ----
  medaille: {
    fr: "Bravo, ta première médaille ! Il y en a 9 en tout. Ouvre les objectifs ({o}) pour voir où est la suivante.",
    en: "Well done, your first medal! There are 9 in all. Open the goals ({o}) to see where the next one is.",
    es: "¡Bravo, tu primera medalla! Hay 9 en total. Abre los objetivos ({o}) para ver dónde está la siguiente.",
    pt: "Parabéns, sua primeira medalha! São 9 no total. Abra os objetivos ({o}) para ver onde está a próxima." },
  village: {
    fr: "Un village ! Ici tu peux soigner ton équipe, acheter des paniers et des soins, et relever un grand défi.",
    en: "A village! Here you can heal your team, buy baskets and potions, and take on a big challenge.",
    es: "¡Un pueblo! Aquí puedes curar a tu equipo, comprar cestas y curas, y aceptar un gran desafío.",
    pt: "Uma vila! Aqui você pode curar sua equipe, comprar cestas e curativos, e aceitar um grande desafio." },
  evolution: {
    fr: "Ta créature a évolué ! Elle est plus grande et plus forte. Certaines peuvent même évoluer encore plus tard.",
    en: "Your creature evolved! It is bigger and stronger. Some can even evolve again later.",
    es: "¡Tu criatura ha evolucionado! Es más grande y más fuerte. Algunas pueden evolucionar otra vez más adelante.",
    pt: "Sua criatura evoluiu! Ela está maior e mais forte. Algumas podem evoluir de novo mais tarde." },
  dresseur: {
    fr: "Un dresseur ! Il a plusieurs créatures. Si tu perds, ce n'est pas grave : tu te soignes et tu réessaies.",
    en: "A trainer! They have several creatures. If you lose, no problem: heal up and try again.",
    es: "¡Un entrenador! Tiene varias criaturas. Si pierdes no pasa nada: te curas y lo intentas de nuevo.",
    pt: "Um treinador! Ele tem várias criaturas. Se você perder, tudo bem: cure-se e tente de novo." },
  arene: {
    fr: "Une arène ! On y gagne des médailles contre un maître. Viens avec une équipe en forme et regarde bien les éléments.",
    en: "An arena! You win medals here against a master. Come with a healthy team and look at the elements.",
    es: "¡Una arena! Aquí se ganan medallas contra un maestro. Ven con un equipo en forma y mira bien los elementos.",
    pt: "Uma arena! Aqui se ganham medalhas contra um mestre. Venha com uma equipe em forma e olhe bem os elementos." },
  tour: {
    fr: "La tour des défis ! Elle a 50 étages et un combat par étage. Si tu perds, tu gardes ton étage : tu peux réessayer.",
    en: "The challenge tower! It has 50 floors, one battle per floor. If you lose, you keep your floor: you can try again.",
    es: "¡La torre de desafíos! Tiene 50 pisos, un combate por piso. Si pierdes, conservas tu piso: puedes volver a intentarlo.",
    pt: "A torre dos desafios! Tem 50 andares, uma batalha por andar. Se você perder, mantém o andar: pode tentar de novo." },
  marchand: {
    fr: "Le marchand vend de vraies créatures, des nouvelles chaque jour. Elles coûtent cher : garde bien tes pièces !",
    en: "The merchant sells real creatures, new ones every day. They are expensive: save your coins!",
    es: "El mercader vende criaturas de verdad, nuevas cada día. Son caras: ¡guarda tus monedas!",
    pt: "O mercador vende criaturas de verdade, novas todo dia. São caras: guarde suas moedas!" },
  bateau: {
    fr: "Le bateau t'emmène dans d'autres mondes, avec d'autres villages et d'autres créatures. Tu pourras toujours revenir.",
    en: "The boat takes you to other worlds, with other villages and other creatures. You can always come back.",
    es: "El barco te lleva a otros mundos, con otros pueblos y otras criaturas. Siempre podrás volver.",
    pt: "O barco leva você a outros mundos, com outras vilas e outras criaturas. Você sempre pode voltar." },
  tournoi: {
    fr: "Le Tournoi ! Quatre combats de suite contre les meilleurs. Il faut d'abord avoir toutes les médailles.",
    en: "The Tournament! Four battles in a row against the best. You need all the medals first.",
    es: "¡El Torneo! Cuatro combates seguidos contra los mejores. Primero hacen falta todas las medallas.",
    pt: "O Torneio! Quatro batalhas seguidas contra os melhores. Antes, você precisa de todas as medalhas." },
  gardien: {
    fr: "Un gardien colossal ! Il est immense et très fort. Prépare une grande équipe, bien soignée, avant de lui parler.",
    en: "A colossal guardian! It is huge and very strong. Get a big, healthy team ready before you talk to it.",
    es: "¡Un guardián colosal! Es enorme y muy fuerte. Prepara un equipo grande y bien curado antes de hablarle.",
    pt: "Um guardião colossal! Ele é enorme e muito forte. Prepare uma equipe grande e bem curada antes de falar com ele." },
  monde2: {
    fr: "Un nouveau monde ! Il a ses villages, ses médailles et ses créatures. Ouvre la carte ({m}) pour t'y retrouver.",
    en: "A new world! It has its own villages, medals and creatures. Open the map ({m}) to find your way.",
    es: "¡Un mundo nuevo! Tiene sus pueblos, sus medallas y sus criaturas. Abre el mapa ({m}) para orientarte.",
    pt: "Um mundo novo! Ele tem suas vilas, medalhas e criaturas. Abra o mapa ({m}) para se achar." },
  monde3: {
    fr: "Un troisième monde, froid et plein de neige ! Ses créatures sont fortes : avance doucement et garde ton équipe en forme.",
    en: "A third world, cold and snowy! Its creatures are strong: go slowly and keep your team healthy.",
    es: "¡Un tercer mundo, frío y nevado! Sus criaturas son fuertes: avanza despacio y mantén a tu equipo en forma.",
    pt: "Um terceiro mundo, frio e cheio de neve! As criaturas daqui são fortes: vá devagar e mantenha sua equipe em forma." },
  // ---- les coups de pouce ----
  soin: {
    fr: "Ton équipe est fatiguée. Va te soigner au village, ou à ta maison : tu y trouveras un endroit pour te reposer.",
    en: "Your team is tired. Go heal at a village, or at your house: you will find a place to rest.",
    es: "Tu equipo está cansado. Ve a curarte a un pueblo o a tu casa: allí podrás descansar.",
    pt: "Sua equipe está cansada. Vá se curar numa vila ou na sua casa: lá você pode descansar." },
  paniers: {
    fr: "Tu n'as presque plus de paniers. Au village, la boutique en vend : il faut des pièces.",
    en: "You are almost out of baskets. The shop in a village sells them: you need coins.",
    es: "Casi no te quedan cestas. La tienda de un pueblo las vende: hacen falta monedas.",
    pt: "Quase não restam cestas. A loja de uma vila vende: é preciso ter moedas." },
  defaites: {
    fr: "Ce combat est difficile ! Regarde les éléments de ses créatures : un autre élément peut lui faire plus de dégâts. Il y a sûrement une bonne idée dans ton équipe.",
    en: "This battle is tough! Look at the elements of its creatures: another element may hurt it more. There may be a good idea in your team.",
    es: "¡Este combate es difícil! Mira los elementos de sus criaturas: otro elemento puede hacerle más daño. Seguro que hay una buena idea en tu equipo.",
    pt: "Esta batalha é difícil! Veja os elementos das criaturas dele: outro elemento pode causar mais dano. Deve haver uma boa ideia na sua equipe." },
  defaitesEl: {
    fr: "Ce combat est difficile ! Il utilise des créatures de type {el}. Regarde les couleurs : un autre élément peut lui faire plus de dégâts !",
    en: "This battle is tough! It uses {el} creatures. Look at the colors: another element may hurt it more!",
    es: "¡Este combate es difícil! Usa criaturas de tipo {el}. Mira los colores: ¡otro elemento puede hacerle más daño!",
    pt: "Esta batalha é difícil! Ele usa criaturas do tipo {el}. Olhe as cores: outro elemento pode causar mais dano!" },
  inactif: {
    fr: "Tu cherches quoi faire ? Ton prochain objectif : {obj}",
    en: "Not sure what to do? Your next goal: {obj}",
    es: "¿No sabes qué hacer? Tu próximo objetivo: {obj}",
    pt: "Não sabe o que fazer? Seu próximo objetivo: {obj}" }
};

// le réglage « Guide » du menu (menu.js) : texte français exact -> traduction
(function () {
  if (typeof LANGUE === "undefined") return;
  var fr = ["Guide (Noisette, le petit hérisson qui explique et qui aide)", "Activé", "Désactivé"];
  var en = ["Guide (Hazel, the little hedgehog who explains and helps)", "On", "Off"];
  var es = ["Guía (Avellana, el erizo pequeño que explica y ayuda)", "Activada", "Desactivada"];
  var pt = ["Guia (Avelã, o ouriço que explica e ajuda)", "Ligado", "Desligado"];
  function dico(l) { var o = {}; fr.forEach(function (k, i) { o[k] = l[i]; }); return o; }
  try { LANGUE.ajouter(dico(en)); if (LANGUE.ajouterEs) LANGUE.ajouterEs(dico(es)); if (LANGUE.ajouterPt) LANGUE.ajouterPt(dico(pt)); } catch (e) { /* rien */ }
})();
