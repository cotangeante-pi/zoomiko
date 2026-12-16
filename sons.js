// sons.js : sons et musiques fabriqués par le code (Web Audio), aucun fichier son.
// Interface : SONS.activer(), volume(v) (général), volumeMusique(v), volumeEffets(v) (0 à 1, séparés), couper(oui), musique(nom), ambiance(nom), effet(nom), cri(nom)
var SONS = (function () {
  var ctx = null, maitre = null, vol = 0.6, coupe = false, volM = 1, volE = 1, busMus = null, busEff = null;
  var actifs = 0;               // nombre de nœuds sources en vie (pour les tests)
  var bruit = null;             // tampon de bruit partagé
  var mus = null;               // musique en cours {nom, gain, timer, ...}
  var amb = [];                 // ambiances en cours
  var MAX_ACTIFS = 40;

  function o_ctx() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      ctx = new C();
      maitre = ctx.createGain();
      maitre.gain.value = coupe ? 0 : vol;
      busMus = ctx.createGain(); busMus.gain.value = volM; busMus.connect(maitre);
      busEff = ctx.createGain(); busEff.gain.value = volE; busEff.connect(maitre);
      var comp = ctx.createDynamicsCompressor();
      maitre.connect(comp); comp.connect(ctx.destination);
      var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      bruit = b;
    } catch (e) { ctx = null; }
    return ctx;
  }
  function o_pret() { return ctx && ctx.state !== 'closed'; }
  function o_hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function o_hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function o_rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function o_norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+ -]/g, ''); }

  // Oscillateur à vie courte : s'arrête et se détache tout seul.
  function o_osc(type, f0, t0, dur, g, sortie, f1, filtre) {
    if (actifs > MAX_ACTIFS) return null;
    var o = ctx.createOscillator(), e = ctx.createGain(), fin = t0 + dur;
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), fin);
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.linearRampToValueAtTime(g, t0 + Math.min(0.02, dur * 0.3));
    e.gain.exponentialRampToValueAtTime(0.0001, fin);
    var dernier = o;
    o.connect(e);
    if (filtre) { e.connect(filtre); } else e.connect(sortie || busEff);
    actifs++;
    o.onended = function () { actifs--; try { o.disconnect(); e.disconnect(); } catch (x) {} };
    o.start(t0); o.stop(fin + 0.05);
    return o;
  }
  // Bruit filtré à vie courte
  function o_bruit(t0, dur, g, type, freq, q, sortie, f1) {
    if (actifs > MAX_ACTIFS) return;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(), fin = t0 + dur;
    s.buffer = bruit; s.loop = true;
    f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q || 1;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, fin);
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.linearRampToValueAtTime(g, t0 + Math.min(0.02, dur * 0.3));
    e.gain.exponentialRampToValueAtTime(0.0001, fin);
    s.connect(f); f.connect(e); e.connect(sortie || busEff);
    actifs++;
    s.onended = function () { actifs--; try { s.disconnect(); f.disconnect(); e.disconnect(); } catch (x) {} };
    s.start(t0, Math.random() * 1.5); s.stop(fin + 0.05);
  }

  // ---------------- MUSIQUES ----------------
  var GAMMES = {
    maj: [0, 2, 4, 5, 7, 9, 11], pent: [0, 2, 4, 7, 9], min: [0, 2, 3, 5, 7, 8, 10],
    lyd: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], dor: [0, 2, 3, 5, 7, 9, 10]
  };
  // nom : [tonique midi, gamme, bpm, onde mélodie, onde basse, notes par mesure, densité, octave bonus]
  var MUSIQUES = {
    'village':  [60, 'maj', 100, 'triangle', 'sine', 8, 0.7],
    'pre':      [62, 'pent', 92, 'sine', 'sine', 8, 0.6],
    'foret':    [57, 'dor', 76, 'triangle', 'sine', 8, 0.5],
    'eau':      [64, 'lyd', 70, 'sine', 'sine', 8, 0.55],
    'plage':    [67, 'mixo', 108, 'triangle', 'triangle', 8, 0.65],
    'montagne': [55, 'pent', 66, 'sine', 'triangle', 8, 0.45],
    'dunes':    [59, 'dor', 84, 'triangle', 'sine', 8, 0.55],
    'champs':   [65, 'maj', 112, 'triangle', 'sine', 8, 0.75],
    'neige':    [72, 'pent', 60, 'sine', 'sine', 8, 0.4],
    'volcan':   [53, 'dor', 90, 'triangle', 'triangle', 8, 0.6],
    'orages':   [57, 'min', 78, 'sine', 'triangle', 8, 0.5],
    'falaises': [60, 'lyd', 88, 'triangle', 'sine', 8, 0.6],
    'mine':     [52, 'pent', 72, 'triangle', 'triangle', 8, 0.5],
    'combat':   [57, 'dor', 138, 'square', 'triangle', 8, 0.85],
    'defi':     [55, 'mixo', 148, 'square', 'triangle', 8, 0.9],
    'nuit':     [60, 'pent', 54, 'sine', 'sine', 8, 0.4],
    'accueil':  [64, 'pent', 50, 'sine', 'sine', 8, 0.35]   // écran de démarrage : très doux et lent
  };
  var PROGS = [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4], [0, 2, 3, 4], [0, 3, 0, 4]];

  function o_compose(nom, p) {
    var r = o_rng(o_hash('mus-' + nom)), g = GAMMES[p[1]], n = g.length;
    var prog = PROGS[Math.floor(r() * PROGS.length)];
    function deg(d) { var oct = Math.floor(d / n); return g[((d % n) + n) % n] + 12 * oct; }
    // 4 mesures de 8 croches pour la phrase A, variante pour la phrase B
    function phrase(base) {
      var out = [], d = 2 + Math.floor(r() * 3);
      for (var m = 0; m < 4; m++) {
        for (var k = 0; k < 8; k++) {
          var fort = (k % 4 === 0);
          if (!fort && r() > p[6]) { out.push(null); continue; }
          var pas = Math.floor(r() * 5) - 2;
          d += pas; if (d < 0) d = 1; if (d > n + 3) d = n;
          if (m === 3 && k >= 6) d = (k === 6) ? 1 : 0; // retombe sur la tonique
          out.push(d);
        }
      }
      return out;
    }
    var A = phrase(), B = phrase();
    return { A: A, B: B, prog: prog, deg: deg, g: g, n: n };
  }

  function o_jouerMesure(m, i, t0, mesure) {
    // m : musique en cours ; i : numéro de mesure (0..15) ; t0 : temps du début
    var p = m.p, c = m.comp, croche = 30 / p[2], sortie = m.gain;
    var phrase = (Math.floor(i / 4) % 4 === 2) ? c.B : c.A;
    var racine = p[0], k;
    var acc = c.prog[i % 4];
    for (k = 0; k < 8; k++) {
      var d = phrase[(i % 4) * 8 + k];
      if (d === null || d === undefined) continue;
      var f = o_hz(racine + 12 + c.deg(d));
      o_osc(p[3], f, t0 + k * croche, croche * (k % 4 === 0 ? 1.9 : 1.2), p[3] === 'square' ? 0.035 : 0.09, sortie);
    }
    // basse : fondamentale de l'accord + quinte
    var b = racine - 12 + c.deg(acc);
    o_osc(p[4], o_hz(b), t0, croche * 3.6, 0.13, sortie);
    o_osc(p[4], o_hz(b + 7), t0 + croche * 4, croche * 3.6, 0.09, sortie);
    // petit tic léger pour les musiques rapides
    if (p[2] > 130) { o_bruit(t0, 0.04, 0.02, 'highpass', 6000, 1, sortie); o_bruit(t0 + croche * 4, 0.04, 0.02, 'highpass', 6000, 1, sortie); }
  }

  function o_arretMusique(m, delai) {
    if (!m) return;
    clearInterval(m.timer);
    var t = ctx.currentTime;
    try { m.gain.gain.cancelScheduledValues(t); m.gain.gain.setValueAtTime(m.gain.gain.value, t); m.gain.gain.linearRampToValueAtTime(0, t + delai); } catch (e) {}
    setTimeout(function () { try { m.gain.disconnect(); } catch (e) {} }, delai * 1000 + 300);
  }

  function musique(nom) {
    var cle = o_norm(nom);
    if (!MUSIQUES[cle]) { if (cle === 'defis') cle = 'defi'; else if (cle === 'pr') cle = 'pre'; else if (cle === 'foret ') cle = 'foret'; }
    if (!o_pret()) { o_attente.musique = nom; return; }
    if (mus && mus.nom === cle) return;
    var p = MUSIQUES[cle];
    if (mus) { o_arretMusique(mus, 1.5); mus = null; }
    if (!p) return;
    var g = ctx.createGain(); g.gain.value = 0; g.connect(busMus);
    g.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 1.5);
    var m = { nom: cle, p: p, comp: o_compose(cle, p), gain: g, i: 0, t: ctx.currentTime + 0.1 };
    var dureeMesure = 8 * 30 / p[2];
    function pompe() {
      if (!o_pret()) return;
      while (m.t < ctx.currentTime + 0.6) { o_jouerMesure(m, m.i % 16, m.t); m.i++; m.t += dureeMesure; }
    }
    pompe(); m.timer = setInterval(pompe, 200);
    mus = m;
  }

  // ---------------- AMBIANCES ----------------
  function o_boucleBruit(type, freq, q, gain, lfoHz, lfoProf, sortie) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = bruit; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; e.gain.value = gain;
    s.connect(f); f.connect(e); e.connect(sortie);
    var noeuds = [s, f, e], lfo = null;
    if (lfoHz) {
      lfo = ctx.createOscillator(); var lg = ctx.createGain();
      lfo.frequency.value = lfoHz; lg.gain.value = lfoProf; lfo.connect(lg); lg.connect(e.gain); lfo.start(); noeuds.push(lfo, lg);
    }
    s.start(0, Math.random() * 1.5); actifs += lfo ? 2 : 1;
    return { stop: function () { try { s.stop(); if (lfo) lfo.stop(); } catch (x) {} actifs -= lfo ? 2 : 1; noeuds.forEach(function (n) { try { n.disconnect(); } catch (x) {} }); } };
  }
  var AMB = {
    vent: function (out) { return [o_boucleBruit('bandpass', 500, 0.8, 0.10, 0.12, 0.07, out), o_boucleBruit('bandpass', 1100, 2, 0.03, 0.2, 0.02, out)]; },
    vagues: function (out) { return [o_boucleBruit('lowpass', 700, 0.5, 0.12, 0.11, 0.10, out), o_boucleBruit('highpass', 3500, 0.5, 0.012, 0.11, 0.01, out)]; },
    riviere: function (out) { return [o_boucleBruit('bandpass', 1800, 0.9, 0.07, 0.7, 0.02, out), o_boucleBruit('bandpass', 3200, 1.5, 0.025, 1.3, 0.01, out)]; },
    pluie: function (out) { return [o_boucleBruit('highpass', 2500, 0.5, 0.07, 0.05, 0.015, out), o_boucleBruit('bandpass', 5500, 0.7, 0.03, 0, 0, out)]; },
    feu: function (out) { return [o_boucleBruit('lowpass', 400, 0.7, 0.05, 0.4, 0.02, out)]; },
    oiseaux: function (out) { return [o_boucleBruit('bandpass', 400, 0.7, 0.012, 0.07, 0.006, out)]; },
    grillons: function (out) { return [o_boucleBruit('bandpass', 700, 0.7, 0.008, 0.05, 0.004, out)]; }
  };
  // événements ponctuels (gazouillis, craquements, grillons) tirés au hasard
  function o_evenement(nom, out) {
    var t = ctx.currentTime + 0.02, r = Math.random;
    if (nom === 'oiseaux') {
      var f = 2200 + r() * 2200, k = 2 + Math.floor(r() * 3);
      for (var i = 0; i < k; i++) o_osc('sine', f * (0.9 + r() * 0.3), t + i * 0.11, 0.09, 0.04, out, f * (1.1 + r() * 0.4));
    } else if (nom === 'grillons') {
      var f2 = 4200 + r() * 600;
      for (var j = 0; j < 4; j++) o_osc('sine', f2, t + j * 0.09, 0.05, 0.015, out);
    } else if (nom === 'feu') {
      o_bruit(t, 0.03, 0.05, 'bandpass', 2500 + r() * 3000, 2, out);
    } else if (nom === 'pluie' && r() < 0.5) {
      o_bruit(t, 0.02, 0.02, 'bandpass', 4000 + r() * 3000, 3, out);
    }
  }
  var DELAIS = { oiseaux: [0.8, 3], grillons: [0.6, 1.8], feu: [0.15, 0.9], pluie: [0.1, 0.5] };

  function o_arretAmb(a) {
    clearTimeout(a.timer); a.mort = true;
    var t = ctx.currentTime;
    try { a.gain.gain.cancelScheduledValues(t); a.gain.gain.setValueAtTime(a.gain.gain.value, t); a.gain.gain.linearRampToValueAtTime(0, t + 1.2); } catch (e) {}
    setTimeout(function () { a.noeuds.forEach(function (n) { n.stop(); }); try { a.gain.disconnect(); } catch (e) {} }, 1400);
  }
  function ambiance(nom) {
    if (!o_pret()) { o_attente.ambiance = nom; return; }
    var liste = (Array.isArray(nom) ? nom : String(nom || '').split('+')).map(o_norm).map(function (s) { return s.trim(); })
      .map(function (s) { return s === 'rivire' ? 'riviere' : s; }).filter(function (s) { return AMB[s]; });
    var cle = liste.join('+');
    if (amb.cle === cle) return;
    amb.forEach(o_arretAmb); amb = []; amb.cle = cle;
    liste.forEach(function (n) {
      var g = ctx.createGain(); g.gain.value = 0; g.connect(busMus);
      g.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
      var a = { nom: n, gain: g, noeuds: AMB[n](g), mort: false };
      if (DELAIS[n]) {
        (function boucle() {
          if (a.mort) return;
          if (o_pret()) o_evenement(n, g);
          var d = DELAIS[n]; a.timer = setTimeout(boucle, (d[0] + Math.random() * (d[1] - d[0])) * 1000);
        })();
      }
      amb.push(a);
    });
  }

  // ---------------- EFFETS ----------------
  var ELEM = {
    feu: function (t) { o_bruit(t, 0.45, 0.28, 'bandpass', 900, 0.8, null, 2800); o_osc('sawtooth', 180, t, 0.4, 0.05, null, 90); },
    eau: function (t) { o_osc('sine', 500, t, 0.18, 0.18, null, 1000); o_osc('sine', 700, t + 0.1, 0.18, 0.15, null, 1300); o_bruit(t, 0.35, 0.12, 'bandpass', 2200, 1.2); },
    plante: function (t) { o_bruit(t, 0.25, 0.16, 'highpass', 4000, 0.7); o_osc('triangle', 600, t, 0.12, 0.12, null, 1100); o_osc('triangle', 900, t + 0.1, 0.12, 0.1, null, 1500); },
    pierre: function (t) { o_osc('sine', 150, t, 0.25, 0.4, null, 50); o_bruit(t, 0.12, 0.3, 'lowpass', 1200, 1); o_bruit(t + 0.08, 0.1, 0.18, 'lowpass', 900, 1); },
    terre: function (t) { o_osc('sine', 90, t, 0.4, 0.4, null, 45); o_bruit(t, 0.4, 0.25, 'lowpass', 500, 0.8); },
    air: function (t) { o_bruit(t, 0.5, 0.25, 'bandpass', 500, 2, null, 2600); o_bruit(t + 0.2, 0.3, 0.12, 'bandpass', 2600, 2, null, 700); },
    electrique: function (t) { for (var i = 0; i < 4; i++) o_osc('square', 1200 + Math.random() * 1500, t + i * 0.05, 0.05, 0.06); o_osc('sawtooth', 120, t, 0.25, 0.07, null, 60); },
    metal: function (t) { o_osc('triangle', 1320, t, 0.5, 0.15); o_osc('sine', 1980, t, 0.4, 0.1); o_osc('sine', 3150, t, 0.2, 0.06); o_bruit(t, 0.03, 0.2, 'highpass', 3000, 1); },
    glace: function (t) { o_osc('sine', 2400, t, 0.3, 0.1, null, 3200); o_osc('sine', 3600, t + 0.05, 0.25, 0.07, null, 4200); o_bruit(t, 0.15, 0.1, 'highpass', 6000, 1); },
    neutre: function (t) { o_bruit(t, 0.12, 0.3, 'bandpass', 1500, 0.7); o_osc('sine', 200, t, 0.12, 0.3, null, 80); }
  };
  function nt(m, d, t, g, ty) { o_osc(ty || 'triangle', o_hz(m), t, d, g || 0.14); }
  var EFFETS = {
    // bruits doux de la nuit (balade du soir, nocturne.js) : tout est très bas, jamais de cri soudain
    'nuit-grillon': function (t) { [0, 0.7, 1.4].forEach(function (d) { for (var i = 0; i < 4; i++) o_osc('sine', 4300 + i * 40, t + d + i * 0.08, 0.05, 0.02); }); },
    'nuit-feuilles': function (t) { [0, 0.22, 0.4, 0.75, 0.93, 1.3].forEach(function (d) { o_bruit(t + d, 0.09, 0.05, 'bandpass', 2600 + Math.random() * 1500, 1.2); }); },
    'nuit-ruisseau': function (t) { o_bruit(t, 1.8, 0.07, 'bandpass', 1500, 0.6, null, 2100); o_bruit(t + 0.3, 1.5, 0.045, 'bandpass', 2800, 1, null, 2300); },
    'nuit-vent': function (t) { o_bruit(t, 1.2, 0.07, 'bandpass', 450, 1.2, null, 750); o_bruit(t + 0.8, 1.6, 0.06, 'bandpass', 700, 1.2, null, 420); },
    'hulotte': function (t) { o_osc('sine', 420, t, 0.45, 0.07, null, 350); [0.85, 1.25, 1.65].forEach(function (d, i) { o_osc('sine', 400 - i * 15, t + d, 0.3, 0.06, null, 350 - i * 15); }); },
    'pas': function (t) { o_bruit(t, 0.07, 0.12, 'lowpass', 500 + Math.random() * 300, 0.8); o_osc('sine', 110, t, 0.06, 0.08, null, 70); },
    'efficace': function (t) { nt(72, 0.1, t, 0.14); nt(79, 0.1, t + 0.09, 0.14); nt(84, 0.25, t + 0.18, 0.14); o_bruit(t, 0.08, 0.15, 'highpass', 3000, 1); },
    'peu-efficace': function (t) { nt(60, 0.15, t, 0.14, 'sine'); nt(55, 0.3, t + 0.14, 0.12, 'sine'); },
    'ko': function (t) { o_osc('triangle', 500, t, 0.5, 0.16, null, 130); o_osc('sine', 300, t + 0.3, 0.5, 0.12, null, 80); },
    'panier': function (t) { o_osc('sine', 600, t, 0.08, 0.2, null, 800); o_osc('sine', 800, t + 0.12, 0.08, 0.2, null, 1000); o_bruit(t, 0.1, 0.08, 'bandpass', 3000, 2); },
    'capture': function (t) { [72, 76, 79, 84, 88].forEach(function (m, i) { nt(m, 0.25, t + i * 0.1, 0.13); }); nt(91, 0.6, t + 0.55, 0.12, 'sine'); },
    'niveau': function (t) { [67, 72, 76, 79, 84].forEach(function (m, i) { nt(m, 0.18, t + i * 0.09, 0.14, 'square'); }); nt(88, 0.5, t + 0.5, 0.1, 'triangle'); },
    'evolution': function (t) { for (var i = 0; i < 10; i++) nt(60 + i * 2.5 + (i % 2) * 7, 0.3, t + i * 0.16, 0.1, 'sine'); [72, 76, 79, 84].forEach(function (m) { nt(m, 1.1, t + 1.7, 0.09); }); },
    'soin': function (t) { [76, 81, 84, 88].forEach(function (m, i) { nt(m, 0.5, t + i * 0.12, 0.09, 'sine'); }); },
    'menu': function (t) { o_osc('triangle', 880, t, 0.05, 0.1, null, 1100); },
    'piece': function (t) { o_osc('square', 1318, t, 0.07, 0.07); o_osc('square', 1760, t + 0.07, 0.25, 0.07); },
    'erreur': function (t) { o_osc('triangle', 220, t, 0.12, 0.14); o_osc('triangle', 185, t + 0.13, 0.2, 0.14); }
  };
  // guide sonore : trois petits sons doux et différents (rare = deux notes qui montent, objet = une goutte claire, panneau = deux notes graves)
  var GUIDES = {
    rare: function (t) { nt(79, 0.35, t, 0.07, 'sine'); nt(86, 0.5, t + 0.16, 0.06, 'sine'); },
    objet: function (t) { o_osc('sine', 1568, t, 0.3, 0.07, null, 1760); o_osc('sine', 2349, t + 0.02, 0.2, 0.025); },
    panneau: function (t) { nt(64, 0.3, t, 0.08, 'sine'); nt(67, 0.45, t + 0.2, 0.07, 'sine'); }
  };
  function guide(type) {
    if (!o_pret() || coupe || !GUIDES[type]) return;
    GUIDES[type](ctx.currentTime + 0.01);
  }
  function effet(nom) {
    if (!o_pret() || coupe) return;
    var cle = o_norm(nom).replace(/ /g, '-'), t = ctx.currentTime + 0.01;
    if (cle.indexOf('attaque-') === 0) { var f = ELEM[cle.slice(8)] || ELEM.neutre; f(t); return; }
    if (EFFETS[cle]) EFFETS[cle](t);
  }

  // ---------------- CRIS ----------------
  // Chaque famille (la petite créature) a une voix de base d'après son vrai animal et une hauteur propre ;
  // la grande forme est un peu plus grave. Tout est doux : montée lente, volume modéré, moins de 0,8 s.
  var VOIX_NOMS = ['petit oiseau', 'grand oiseau', 'petit mammifere', 'grand mammifere', 'felin', 'canide', 'grenouille', 'insecte', 'poisson', 'reptile', 'cetace'];
  var VOIX_FAMILLES = {
    'petit oiseau': 'Pétalia Grenatin Brisette Zéphyrin Siffloton Clochin Picoron Glaçonnet',
    'grand oiseau': 'Mouettin Cigognot Chouettin Perrovert Harfangel Milabrase',
    'petit mammifere': 'Loutrin Castorin Pousselin Moussinet Ronciel Trèflet Quartzou Graviot Marmottin Mottinet Suricou Lapiterre Tourbillot Voletin Grésillon Zigzou Hermelin',
    'grand mammifere': 'Cendrillot Pétardou Glandinet Basaltin Creusot Boueton Steppon Séismot Nuageon Voltinet Statinou Boulonnet Étainot Givrou Musquet Morsinet Polarin Dromafeu Fourmilin',
    'felin': 'Fumichat Marbrette Éclairot Cuivrot',
    'canide': 'Tisonnet Sabloux Étincelou Ferrolin Aimantin Neigeron',
    'grenouille': 'Soufrelin Clapotin Nénuphin',
    'insecte': 'Lumignon Crépitin Pollinou Fourmigal Libellair Voltilume Dynamou Lucanin Lamelot Flocounet',
    'poisson': 'Braisille Bouillote Ondrel Gouttelune Coquillou Ruisselot Perlin Embrunet Fossilou Ampérin Stalactin Cristigel Cocrabe Torpillard',
    'reptile': 'Flamichon Lierrot Cactinet Galetou Silexin Ardoison Argilou Tonnerin Chromel',
    'cetace': 'Bulleau Narvalgel'
  };
  var VOIX = {};   // famille -> {voix, hauteur}
  (function () {
    VOIX_NOMS.forEach(function (v) {
      (VOIX_FAMILLES[v] || '').split(' ').forEach(function (n, j) {
        if (!n) return;
        // hauteur : de 0,82 à 1,22, répartie régulièrement (pas du nombre d'or) pour que deux familles de la même voix diffèrent
        VOIX[n] = { voix: v, hauteur: Math.round((0.82 + ((j * 0.618034) % 1) * 0.4) * 1000) / 1000 };
      });
    });
  })();
  function o_famille(nom) {
    var n = String(nom || '');
    if (VOIX[n]) return { fam: n, grand: false };
    try { if (typeof FICHE !== 'undefined' && FICHE[n] && FICHE[n].evolue_de && VOIX[formeDeBase(n)]) return { fam: formeDeBase(n), grand: true }; } catch (e) {}
    return { fam: n, grand: false };
  }
  // la voix d'une créature (petite ou grande), pour les tests et l'écoute
  function voixDe(nom) {
    var f = o_famille(nom), v = VOIX[f.fam];
    if (!v) { var h = o_hash(String(nom)); v = { voix: VOIX_NOMS[h % VOIX_NOMS.length], hauteur: 0.85 + (h % 35) / 100 }; }
    return { voix: v.voix, hauteur: v.hauteur, grand: f.grand };
  }
  var dernierCri = null, crisJoues = 0, criActif = true, tCri = 0, tApproche = -1e9;
  var DELAI_APPROCHE = 4500, DELAI_JOIE = 2500;   // millisecondes : au plus un cri d'approche toutes les 4,5 s pour toute la zone

  // une note de cri : montée douce (le quart de la durée), descente douce ; le volume maximum est noté pour les tests
  function v_note(c, type, f0, dt, dur, g, f1, sortie, fm) {
    var t0 = c.t + dt, fin = t0 + dur;
    var o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.linearRampToValueAtTime(Math.max(20, f1), fin);
    if (fm) { var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = fm[0]; lg.gain.value = fm[1]; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(fin + 0.05); }
    e.gain.setValueAtTime(0.0001, t0);
    e.gain.linearRampToValueAtTime(g, t0 + dur * 0.3);
    e.gain.linearRampToValueAtTime(0.0001, fin);
    o.connect(e); e.connect(sortie || busEff);
    actifs++;
    o.onended = function () { actifs--; try { o.disconnect(); e.disconnect(); } catch (x) {} };
    o.start(t0); o.stop(fin + 0.03);
    c.fin = Math.max(c.fin, dt + dur + 0.03); c.gain += g; c.notes++; c.fmax = Math.max(c.fmax, f0, f1 || 0); c.liste.push([dt, dt + dur, g]);
  }
  function v_souffle(c, dt, dur, g, f0, f1, sortie) {
    var t0 = c.t + dt, fin = t0 + dur;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = bruit; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t0); f.frequency.linearRampToValueAtTime(f1, fin);
    e.gain.setValueAtTime(0.0001, t0); e.gain.linearRampToValueAtTime(g, t0 + dur * 0.4); e.gain.linearRampToValueAtTime(0.0001, fin);
    s.connect(f); f.connect(e); e.connect(sortie || busEff);
    actifs++;
    s.onended = function () { actifs--; try { s.disconnect(); f.disconnect(); e.disconnect(); } catch (x) {} };
    s.start(t0, Math.random() * 1.5); s.stop(fin + 0.03);
    c.fin = Math.max(c.fin, dt + dur + 0.03); c.gain += g; c.notes++; c.liste.push([dt, dt + dur, g]);
  }
  function v_filtre(c, type, f, q) {
    var fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7; fl.connect(busEff);
    setTimeout(function () { try { fl.disconnect(); } catch (e) {} }, 1200);
    return fl;
  }
  var CRIS = {
    'petit oiseau': function (c, k, r) {   // gazouillis : trois à quatre petites notes aiguës
      var n = 3 + (r() < 0.5 ? 1 : 0), f = 2300 * k;
      for (var i = 0; i < n; i++) v_note(c, 'sine', f * (1 + (i % 2) * 0.18), i * 0.1, 0.08, 0.07, f * (1.25 + (i % 2) * 0.1));
    },
    'grand oiseau': function (c, k) {      // cri bref qui monte puis redescend
      var f = 1150 * k;
      v_note(c, 'triangle', f, 0, 0.24, 0.08, f * 1.5);
      v_note(c, 'triangle', f * 1.5, 0.22, 0.2, 0.06, f * 1.1);
    },
    'petit mammifere': function (c, k) {   // couinement doux
      var f = 1250 * k;
      v_note(c, 'triangle', f, 0, 0.1, 0.07, f * 1.35, null, [28, f * 0.02]);
      v_note(c, 'triangle', f * 1.1, 0.13, 0.13, 0.07, f * 0.9, null, [28, f * 0.02]);
    },
    'grand mammifere': function (c, k) {   // grognement grave, rond et doux
      var f = 105 * k, fl = v_filtre(c, 'lowpass', 520);
      v_note(c, 'sawtooth', f * 1.25, 0, 0.5, 0.09, f * 0.85, fl);
      v_note(c, 'triangle', f * 2, 0.05, 0.4, 0.05, f * 1.5, fl);
    },
    'felin': function (c, k) {             // petit miaulement
      var f = 520 * k, fl = v_filtre(c, 'bandpass', 1100, 2.5);
      fl.frequency.setValueAtTime(900, c.t); fl.frequency.linearRampToValueAtTime(1800, c.t + 0.2); fl.frequency.linearRampToValueAtTime(1100, c.t + 0.45);
      v_note(c, 'sawtooth', f, 0, 0.2, 0.09, f * 1.35, fl);
      v_note(c, 'sawtooth', f * 1.35, 0.19, 0.28, 0.09, f * 0.9, fl);
    },
    'canide': function (c, k) {             // petit jappement : deux « ouaf » doux
      var f = 560 * k, fl = v_filtre(c, 'lowpass', 1500);
      v_note(c, 'triangle', f, 0, 0.12, 0.1, f * 1.4, fl);
      v_note(c, 'triangle', f * 1.1, 0.17, 0.14, 0.1, f * 1.2, fl);
    },
    'grenouille': function (c, k) {        // coassement : trois pulsations rondes
      var f = 210 * k, fl = v_filtre(c, 'lowpass', 900);
      for (var i = 0; i < 3; i++) v_note(c, 'square', f * (1 + i * 0.06), i * 0.14, 0.1, 0.045, f * 1.5, fl);
    },
    'insecte': function (c, k) {           // bourdonnement léger, vibré
      var f = 700 * k;
      v_note(c, 'triangle', f, 0, 0.4, 0.045, f * 1.1, null, [38, f * 0.08]);
      v_note(c, 'sine', f * 2.02, 0.05, 0.3, 0.02, null, null, [38, f * 0.1]);
    },
    'poisson': function (c, k) {           // petites bulles qui montent
      var f = 450 * k;
      for (var i = 0; i < 3; i++) v_note(c, 'sine', f * (1 + i * 0.3), i * 0.12, 0.08, 0.08, f * (1.9 + i * 0.3));
    },
    'reptile': function (c, k) {           // petit souffle doux avec un léger sifflement
      v_souffle(c, 0, 0.45, 0.05, 2200 * k, 1200 * k);
      v_note(c, 'sine', 420 * k, 0.02, 0.35, 0.025, 380 * k);
    },
    'cetace': function (c, k) {            // chant doux et glissé
      var f = 330 * k;
      v_note(c, 'sine', f, 0, 0.4, 0.1, f * 1.6, null, [5, f * 0.03]);
      v_note(c, 'sine', f * 1.6, 0.3, 0.38, 0.08, f * 0.8, null, [5, f * 0.03]);
    }
  };
  // contexte : 'approche' (limité), 'joie' (limité), 'combat', 'capture' (voix un peu plus haute et joyeuse) ; delai : secondes
  function cri(nom, options) {
    if (!o_pret() || coupe || !criActif) return false;
    try { if (typeof crisActifs === 'function' && !crisActifs()) return false; } catch (e) {}
    var opt = options || {}, ctxt = opt.contexte || 'combat', maintenant = Date.now();
    if (ctxt === 'approche') { if (maintenant - tApproche < DELAI_APPROCHE || maintenant - tCri < 2000) return false; tApproche = maintenant; }
    else if (ctxt === 'joie') { if (maintenant - tCri < DELAI_JOIE) return false; }
    tCri = maintenant;
    var v = voixDe(nom), r = o_rng(o_hash('cri-' + nom));
    var k = v.hauteur * (v.grand ? 0.8 : 1) * (ctxt === 'capture' || ctxt === 'joie' ? 1.12 : 1);
    var c = { t: ctx.currentTime + 0.01 + (opt.delai || 0), fin: 0, gain: 0, notes: 0, fmax: 0, liste: [] };
    var fait = false;
    if (criPerso) { try { fait = criPerso(c, { nom: String(nom), voix: v.voix, k: k, grand: v.grand, contexte: ctxt, r: r, base: CRIS[v.voix], tous: CRIS, connue: !!VOIX[o_famille(nom).fam] }) === true; } catch (e) { fait = false; } }   // cris.js (Codeur 283) : cris d'après le stade, l'élément et le rang
    if (!fait) CRIS[v.voix](c, k, r);
    var pic = 0;   // volume maximum : la somme des notes qui sonnent en même temps
    c.liste.forEach(function (a) { var m = 0; c.liste.forEach(function (b) { if (b[0] <= a[0] && b[1] > a[0]) m += b[2]; }); pic = Math.max(pic, m); });
    crisJoues++;
    dernierCri = { nom: String(nom), voix: v.voix, hauteur: v.hauteur, grand: v.grand, contexte: ctxt, duree: Math.round(c.fin * 1000) / 1000, gainTotal: Math.round(c.gain * 1000) / 1000, pic: Math.round(pic * 1000) / 1000, notes: c.notes, hzMax: Math.round(c.fmax) };
    return true;
  }
  function criReglage(oui) { criActif = !!oui; }
  var criPerso = null;   // fonction (c, info) -> vrai si elle a joué le cri elle-même (cris.js)
  function o_outils() { return { osc: o_osc, bruit: o_bruit, note: v_note, souffle: v_souffle, filtre: v_filtre, hz: o_hz, nt: nt, ctx: ctx }; }

  // ---------------- COMMANDES ----------------
  var o_attente = {};
  function activer() {
    if (!o_ctx()) return;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    var a = o_attente; o_attente = {};
    if (a.musique) musique(a.musique);
    if (a.ambiance) ambiance(a.ambiance);
  }
  function volume(v) {
    vol = Math.max(0, Math.min(1, +v || 0));
    if (maitre && !coupe) maitre.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
  }
  function o_borne(v) { return Math.max(0, Math.min(1, +v || 0)); }
  function volumeMusique(v) {
    volM = o_borne(v);
    if (busMus) busMus.gain.setTargetAtTime(volM, ctx.currentTime, 0.05);
  }
  function volumeEffets(v) {
    volE = o_borne(v);
    if (busEff) busEff.gain.setTargetAtTime(volE, ctx.currentTime, 0.05);
  }
  function couper(oui) {
    coupe = oui === undefined ? !coupe : !!oui;
    if (maitre) maitre.gain.setTargetAtTime(coupe ? 0 : vol, ctx.currentTime, 0.05);
  }
  // arrêt de la musique en fondu (écran de démarrage -> jeu) ; renvoie le nom de la musique arrêtée ou null
  function arreterMusique(delai) {
    if (!o_pret()) { delete o_attente.musique; return null; }
    if (!mus) return null;
    var n = mus.nom; o_arretMusique(mus, delai || 1.5); mus = null; return n;
  }
  function arreter() {
    if (!o_pret()) return;
    if (mus) { o_arretMusique(mus, 0.5); mus = null; }
    amb.forEach(o_arretAmb); amb = [];
  }

  return {
    activer: activer, volume: function (v) { volume(v); volumeMusique(1); volumeEffets(1); }, volumeMusique: volumeMusique, volumeEffets: volumeEffets, couper: couper, musique: musique, ambiance: ambiance,
    arreterMusique: arreterMusique, effet: effet, cri: cri, criReglage: criReglage, criPerso: function (f) { criPerso = f; }, outils: o_outils, ajouterEffet: function (n, f) { EFFETS[n] = f; }, voixDe: voixDe, voixNoms: VOIX_NOMS, voixFamilles: function () { return Object.keys(VOIX); }, guide: guide, arreter: arreter,
    musiques: Object.keys(MUSIQUES), effets: Object.keys(EFFETS), ambiances: Object.keys(AMB),
    _musiqueEnCours: function () { return mus ? mus.nom : null; },
    _volumes: function () { return { coupe: coupe, musique: volM, general: vol, bus: busMus ? busMus.gain.value : null, maitre: maitre ? maitre.gain.value : null }; },
    _actifs: function () { return actifs; },
    _dernierCri: function () { return dernierCri; }, _nbCris: function () { return crisJoues; }, _razCris: function () { crisJoues = 0; dernierCri = null; tCri = 0; tApproche = -1e9; },
    _etat: function () { return ctx ? ctx.state : 'aucun'; }
  };
})();
