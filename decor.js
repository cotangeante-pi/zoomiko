// decor.js : la végétation et les décors de chaque zone (voir HABITATS.md).
// Interface : construireDecor(scene, monde)  puis  majDecor(dt, t, joueurPos) à chaque image.
// Tout ce qui se répète est en InstancedMesh, découpé en carrés de 64 m ; ce qui est loin est masqué.
// Pas de village ici (villages.js) : rien n'est posé dans les cercles de monde.villages.
// Les aides internes commencent par d_ (rien d'autre n'est global, sauf les constantes DECOR_*).
"use strict";

let DECOR_DENSITE = 1.0;                                  // 0.4 = très léger, 1 = normal, 1.5 = très fourni
const DECOR_VUE = { petit: 52, moyen: 100, grand: 240 };    // distance (m) au-delà de laquelle un carré est masqué
const DECOR_OMBRES = true;                                  // arbres et gros rochers projettent une ombre
const DECOR_CASE = 64;                                      // taille d'un carré
// niveaux de détail : au-delà de cette distance (m), chaque instance passe à la version simplifiée (basculement au plus 1 fois par seconde)
const DECOR_LOD = { petit: 20, moyen: 34, grand: 50 };
const DECOR_QUALITE = { basse: { vue: 0.65, lod: 0.6 }, moyenne: { vue: 0.85, lod: 0.8 }, haute: { vue: 1, lod: 1 } };
let d_LOD = false;                                          // vrai pendant la construction des versions simplifiées

let d_etat = null;
const d_temps = { value: 0 };

// ---------- hasard (toujours le même décor) ----------
let d_sem = 7701234;
function d_alea() {
  d_sem = (d_sem + 0x6D2B79F5) | 0;
  let t = Math.imul(d_sem ^ (d_sem >>> 15), 1 | d_sem);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const d_entre = (a, b) => a + (b - a) * d_alea();
const d_choix = t => t[Math.floor(d_alea() * t.length)];
const d_hash = (x, y, z) => { const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return n - Math.floor(n); };
const d_norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// ---------- formes : pièces colorées par sommet, fusionnées en une seule géométrie ----------
// une pièce = { g, c0, c1 } : couleur c0 en bas, c1 en haut
function d_forme(parts) {
  const pos = [], nor = [], col = [], c0 = new THREE.Color(), c1 = new THREE.Color(), c = new THREE.Color();
  for (const p of parts) {
    const g = p.g.index ? p.g.toNonIndexed() : p.g;
    if (!g.attributes.normal) g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    let y0 = 1e9, y1 = -1e9;
    for (let i = 1; i < P.length; i += 3) { if (P[i] < y0) y0 = P[i]; if (P[i] > y1) y1 = P[i]; }
    c0.setHex(p.c0); c1.setHex(p.c1 === undefined ? p.c0 : p.c1);
    const h = Math.max(1e-6, y1 - y0);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) { c.copy(c0).lerp(c1, (P[i * 3 + 1] - y0) / h); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}
const d_p = (g, c0, c1) => ({ g, c0, c1 });
const d_segLod = s => d_LOD ? Math.max(3, Math.ceil(s * 0.6)) : s;     // moins de côtés pour la version lointaine
function d_blob(r, sx, sy, sz, x, y, z, c0, c1, jit, detail) { // boule irrégulière à facettes
  let g = new THREE.IcosahedronGeometry(r, d_LOD ? 0 : detail === undefined ? 1 : detail);
  g = g.index ? g.toNonIndexed() : g;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const k = 1 + ((d_hash(Math.round(vx * 50), Math.round(vy * 50), Math.round(vz * 50)) - 0.5) * (jit === undefined ? 0.35 : jit));
    p.setXYZ(i, vx * k * sx + x, vy * k * sy + y, vz * k * sz + z);
  }
  g.computeVertexNormals();
  return d_p(g, c0, c1);
}
function d_cyl(r0, r1, h, x, y, z, c0, c1, seg) { const g = new THREE.CylinderGeometry(r1, r0, h, d_segLod(seg || 6), 1); g.translate(x, y + h / 2, z); return d_p(g, c0, c1); }
function d_cone(r, h, x, y, z, c0, c1, seg) { const g = new THREE.ConeGeometry(r, h, d_segLod(seg || 7), 1, true); g.translate(x, y + h / 2, z); return d_p(g, c0, c1); }
function d_box(w, h, d, x, y, z, c0, c1) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return d_p(g, c0, c1); }
function d_sph(r, sx, sy, sz, x, y, z, c0, seg) { const g = new THREE.SphereGeometry(r, d_segLod(seg || 6), Math.max(3, d_segLod(seg || 6) - 2)); g.scale(sx, sy, sz); g.translate(x, y, z); return d_p(g, c0); }
const d_V = new THREE.Vector3(), d_Q = new THREE.Quaternion(), d_UP = new THREE.Vector3(0, 1, 0);
function d_branche(x0, y0, z0, x1, y1, z1, r0, r1, c0, c1, seg) { // cylindre entre deux points
  d_V.set(x1 - x0, y1 - y0, z1 - z0);
  const L = d_V.length(); d_V.normalize();
  const g = new THREE.CylinderGeometry(r1, r0, L, d_segLod(seg || 5), 1);
  g.applyQuaternion(d_Q.setFromUnitVectors(d_UP, d_V));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return d_p(g, c0, c1);
}
function d_lame(a, m, b, w, c0, c1) { // lame plate (herbe, fougère, palme) : base, milieu, pointe
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz);
  const px = l < 1e-3 ? 1 : -dz / l, pz = l < 1e-3 ? 0 : dx / l;
  const A = [a[0] - px * w / 2, a[1], a[2] - pz * w / 2], B = [a[0] + px * w / 2, a[1], a[2] + pz * w / 2];
  const C = [m[0] - px * w * 0.4, m[1], m[2] - pz * w * 0.4], D = [m[0] + px * w * 0.4, m[1], m[2] + pz * w * 0.4];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...A, ...B, ...D, ...A, ...D, ...C, ...C, ...D, ...b], 3));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return d_p(g, c0, c1);
}
function d_herbeForme(n, hMin, hMax, etal, vent, c0, c1, larg) { // touffe de n lames ; vent > 0 : couchée vers +x
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = d_alea() * 6.283, d = d_alea() * etal, h = d_entre(hMin, hMax);
    const bx = Math.cos(a) * d, bz = Math.sin(a) * d, la = d_alea() * 6.283, pen = d_entre(0.05, 0.3) * h;
    const tx = bx + Math.cos(la) * pen + vent * h * 0.7, tz = bz + Math.sin(la) * pen, ty = h * (vent > 0 ? 0.7 : 1);
    parts.push(d_lame([bx, 0, bz], [bx + (tx - bx) * 0.35, ty * 0.58, bz + (tz - bz) * 0.35], [tx, ty, tz], larg || 0.09, c0, c1));
  }
  return d_forme(parts);
}

// ---------- matériaux (peu) ----------
function d_ventMat(quad, lin, double) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: double ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.dT = d_temps;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float dT;")
      .replace("#include <begin_vertex>",
        `vec3 transformed = vec3(position);
         float dPh = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;
         float dH = max(position.y, 0.0);
         float dF = ${quad.toFixed(5)} * dH * dH + ${lin.toFixed(5)} * dH;
         float dG = sin(dT * 1.7 + dPh) + 0.5 * sin(dT * 3.1 + dPh * 2.0 + position.x * 2.0);
         transformed.x += dG * dF;
         transformed.z += cos(dT * 1.3 + dPh) * dF * 0.6;`);
  };
  m.customProgramCacheKey = () => "decorvent" + quad + "_" + lin;
  return m;
}
const d_MATS = {};
function d_mat(cle) {
  if (d_MATS[cle]) return d_MATS[cle];
  let m;
  switch (cle) {
    case "st": m = new THREE.MeshLambertMaterial({ vertexColors: true }); break;
    case "pl": m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); break;
    case "dec": m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); break;
    case "ore": m = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1c3548 }); break;
    case "ventH": m = d_ventMat(0.09, 0, true); break;        // herbe
    case "ventR": m = d_ventMat(0.045, 0, true); break;       // roseaux, fleurs
    case "ventF": m = d_ventMat(0.05, 0.01, true); break;     // fougères, palmes
    case "ventA": m = d_ventMat(0.0012, 0.011, false); break; // feuillages
  }
  return (d_MATS[cle] = m);
}

// ---------- les modèles : [géométrie, matériau, ombre, classe de distance, _] ----------
function d_feuillus(tr, hT, crowns, cB, cH) {
  const parts = [d_branche(0, 0, 0, 0, hT, 0, tr.r0, tr.r1, tr.c0, tr.c1, 6)];
  for (const [x, y, z, r, sy] of crowns) parts.push(d_blob(r, 1, sy || 0.85, 1, x, y, z, cB, cH, 0.4, 1));
  return parts;
}
const d_MODELES = {
  chene: () => {
    const p = d_feuillus({ r0: 0.55, r1: 0.3, c0: 0x5a4430, c1: 0x6e5338 }, 3.2,
      [[0, 4.6, 0, 2.3], [1.6, 4.0, 0.4, 1.7], [-1.5, 4.2, -0.5, 1.8], [0.3, 5.9, -0.3, 1.6], [-0.2, 3.8, 1.6, 1.5]], 0x2f6b2c, 0x5a9a3c);
    p.push(d_branche(0, 2.2, 0, 1.3, 3.5, 0.2, 0.18, 0.1, 0x5a4430, 0x5a4430, 5), d_branche(0, 2.4, 0, -1.2, 3.6, -0.4, 0.16, 0.1, 0x5a4430, 0x5a4430, 5));
    return [d_forme(p), "ventA", true, "moyen"];
  },
  hetre: () => [d_forme(d_feuillus({ r0: 0.4, r1: 0.22, c0: 0x8a8478, c1: 0x7c766a }, 4.4,
    [[0, 6.2, 0, 1.9, 1.35], [0.9, 5.0, 0.3, 1.5, 1.1], [-0.9, 5.2, -0.3, 1.5, 1.1], [0, 7.6, 0, 1.2, 1.1]], 0x3f7a2e, 0x7aae4a)), "ventA", true, "moyen"],
  bouleau: () => {
    const p = [d_branche(0, 0, 0, 0.12, 5.8, 0.05, 0.2, 0.1, 0xefece4, 0xe2ded2, 6)];
    for (let y = 0.6; y < 5.4; y += 0.7 + d_alea() * 0.4) p.push(d_cyl(0.205 - y * 0.015, 0.205 - y * 0.015, 0.1, 0.02 * y, y, 0.01, 0x2d2b28, 0x2d2b28, 6));
    const a = 0x6aa040, b = 0xa8cc5a;
    p.push(d_blob(1.25, 1, 1.2, 1, 0.1, 5.6, 0, a, b, 0.4, 1), d_blob(0.9, 1, 1, 1, 0.8, 4.7, 0.2, a, b, 0.4, 1), d_blob(0.85, 1, 1, 1, -0.7, 4.9, -0.3, a, b, 0.4, 1), d_blob(0.8, 1, 1.1, 1, 0, 6.8, 0.1, 0x80b048, 0xb6d462, 0.4, 1));
    return [d_forme(p), "ventA", true, "moyen"];
  },
  pinMaritime: () => [d_forme([d_branche(0, 0, 0, 0.3, 2.0, 0, 0.3, 0.24, 0x7a5a42, 0x7a5a42, 6), d_branche(0.3, 2.0, 0, 0.9, 4.2, 0.1, 0.24, 0.16, 0x7a5a42, 0x8a6a4e, 6),
    d_blob(2.2, 1, 0.38, 1, 1.0, 4.9, 0.1, 0x2f5a34, 0x4a7a3c, 0.35, 1), d_blob(1.5, 1, 0.38, 1, -0.6, 4.2, 0.6, 0x2f5a34, 0x4a7a3c, 0.35, 1), d_blob(1.4, 1, 0.38, 1, 2.0, 4.3, -0.6, 0x2f5a34, 0x4a7a3c, 0.35, 1)]), "ventA", true, "moyen"],
  palmier: () => {
    const p = [d_branche(0, 0, 0, 0.2, 1.7, 0, 0.3, 0.24, 0x8a7a62, 0x8a7a62, 6), d_branche(0.2, 1.7, 0, 0.55, 3.3, 0.05, 0.24, 0.19, 0x8a7a62, 0x9a8a70, 6), d_branche(0.55, 3.3, 0.05, 1.05, 4.8, 0.1, 0.19, 0.15, 0x9a8a70, 0x9a8a70, 6)];
    for (const y of [0.9, 1.9, 2.8, 3.8]) p.push(d_cyl(0.25 - y * 0.015, 0.25 - y * 0.015, 0.07, 0.2 + y * 0.18, y, 0, 0x6a5a48, 0x6a5a48, 6));
    const cx = 1.05, cy = 4.8, cz = 0.1;
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * 6.283 + d_entre(-0.2, 0.2), L = d_entre(2.1, 2.6);
      p.push(d_lame([cx, cy, cz], [cx + Math.cos(a) * L * 0.55, cy + 0.65, cz + Math.sin(a) * L * 0.55], [cx + Math.cos(a) * L, cy - 0.5, cz + Math.sin(a) * L], 0.55, 0x2f7a30, 0x6aae3c));
    }
    p.push(d_sph(0.17, 1, 1, 1, cx + 0.15, cy - 0.15, cz, 0x5a4026, 5), d_sph(0.17, 1, 1, 1, cx - 0.1, cy - 0.2, cz + 0.15, 0x5a4026, 5));
    return [d_forme(p), "ventF", true, "moyen"];
  },
  sapinNeige: () => {
    const p = [d_cyl(0.3, 0.2, 1.4, 0, 0, 0, 0x5a4430, 0x5a4430, 6)], R = [2.2, 1.85, 1.5, 1.15, 0.8];
    for (let i = 0; i < 5; i++) {
      const y = 1.0 + i * 1.25, h = 2.2 - i * 0.12;
      p.push(d_cone(R[i], h, 0, y, 0, 0x244f33, 0x2f6a40, 7), d_cone(R[i] * 0.86, h * 0.7, 0, y + h * 0.3, 0, 0xe6eef2, 0xfafcfd, 7));
    }
    p.push(d_cone(0.35, 1.0, 0, 6.8, 0, 0xf4f8fb, 0xffffff, 6));
    return [d_forme(p), "ventA", true, "moyen"];
  },
  pinMont: () => {
    const p = [d_cyl(0.28, 0.18, 1.8, 0, 0, 0, 0x6a4a34, 0x6a4a34, 6)], R = [1.7, 1.4, 1.1, 0.8];
    for (let i = 0; i < 4; i++) p.push(d_cone(R[i], 2.3, d_entre(-0.1, 0.1), 1.3 + i * 1.3, 0, 0x2a5236, 0x3a6a46, 6));
    return [d_forme(p), "ventA", true, "moyen"];
  },
  arbreMort: () => {
    const c = 0x6b5d50, c2 = 0x857665, p = [d_branche(0, 0, 0, 0.1, 3.4, 0, 0.3, 0.1, c, c2, 5)];
    for (let k = 0; k < 6; k++) {
      const a = k * 1.1 + d_entre(0, 0.5), y = 1.6 + k * 0.4, L = d_entre(1.0, 1.7), ex = Math.cos(a) * L, ez = Math.sin(a) * L, ey = y + d_entre(0.6, 1.2);
      p.push(d_branche(0.05, y, 0, ex, ey, ez, 0.1, 0.04, c, c2, 4), d_branche(ex, ey, ez, ex * 1.3, ey + 0.6, ez * 1.3 + 0.3, 0.05, 0.02, c, c2, 4));
    }
    return [d_forme(p), "st", true, "moyen"];
  },
  arbrePenche: () => { // penché sous le vent (vers +x)
    const c = 0x6a5240, a = 0x4f7a34, b = 0x92b44e;
    return [d_forme([d_branche(0, 0, 0, 0.9, 2.2, 0, 0.32, 0.24, c, c, 6), d_branche(0.9, 2.2, 0, 2.3, 3.7, 0.1, 0.24, 0.14, c, 0x7a6248, 6), d_branche(1.5, 2.9, 0, 3.2, 3.1, 0.6, 0.1, 0.05, c, c, 4),
      d_blob(1.5, 1.4, 0.7, 1, 3.0, 4.0, 0.1, a, b, 0.4, 1), d_blob(1.0, 1.4, 0.7, 1, 4.1, 3.5, 0.5, a, b, 0.4, 1), d_blob(0.9, 1.3, 0.7, 1, 2.0, 4.2, -0.6, a, b, 0.4, 1)]), "ventA", true, "moyen"];
  },
  parasol: () => { // arbre isolé de plateau : tronc fourchu, large couronne plate
    const c = 0x75583a, a = 0x7a8a36, b = 0xb4b44a;
    return [d_forme([d_branche(0, 0, 0, 0.1, 2.0, 0, 0.36, 0.26, c, c, 6), d_branche(0.1, 2.0, 0, -1.0, 3.5, 0.2, 0.2, 0.12, c, c, 5), d_branche(0.1, 2.0, 0, 1.2, 3.7, -0.2, 0.2, 0.12, c, c, 5),
      d_blob(2.1, 1, 0.42, 1, -1.2, 4.0, 0.2, a, b, 0.4, 1), d_blob(2.0, 1, 0.42, 1, 1.4, 4.2, -0.3, a, b, 0.4, 1), d_blob(1.5, 1, 0.4, 1, 0.1, 4.6, 0.8, a, b, 0.4, 1)]), "ventA", true, "moyen"];
  },
  buisson: () => { const a = 0x2f6a2c, b = 0x5a9a3a; return [d_forme([d_blob(0.7, 1, 0.8, 1, 0, 0.5, 0, a, b, 0.4, 1), d_blob(0.55, 1, 0.8, 1, 0.65, 0.4, 0.2, a, b, 0.4, 1), d_blob(0.5, 1, 0.8, 1, -0.55, 0.38, 0.3, a, b, 0.4, 1), d_blob(0.45, 1, 0.8, 1, 0.1, 0.4, -0.55, a, b, 0.4, 1)]), "ventA", true, "petit"]; },
  buissonFleuri: () => {
    const a = 0x33702e, b = 0x5a9a3a, p = [d_blob(0.7, 1, 0.8, 1, 0, 0.5, 0, a, b, 0.4, 1), d_blob(0.5, 1, 0.8, 1, 0.6, 0.4, 0.2, a, b, 0.4, 1), d_blob(0.5, 1, 0.8, 1, -0.5, 0.4, 0.2, a, b, 0.4, 1)];
    for (let i = 0; i < 12; i++) { const an = d_alea() * 6.28, be = d_alea() * 1.2; p.push(d_sph(0.07, 1, 1, 1, Math.cos(an) * 0.75 * Math.cos(be), 0.55 + Math.sin(be) * 0.5, Math.sin(an) * 0.75 * Math.cos(be), d_choix([0xf4a0b8, 0xfff0f0, 0xf0d050]), 4)); }
    return [d_forme(p), "ventA", true, "petit"];
  },
  buissonNeige: () => [d_forme([d_blob(0.7, 1, 0.75, 1, 0, 0.45, 0, 0x335a30, 0x4a7a40, 0.4, 1), d_blob(0.55, 1, 0.5, 1, 0.1, 0.8, 0, 0xe6eef2, 0xfafcfd, 0.35, 1), d_blob(0.4, 1, 0.45, 1, 0.55, 0.55, 0.2, 0xe6eef2, 0xfafcfd, 0.35, 1)]), "st", true, "petit"],
  buissonSec: () => {
    const p = [];
    for (let k = 0; k < 9; k++) { const a = d_alea() * 6.28, L = d_entre(0.5, 1.0); p.push(d_branche(0, 0, 0, Math.cos(a) * L * 0.7, d_entre(0.5, 0.9), Math.sin(a) * L * 0.7, 0.04, 0.015, 0x8a7448, 0x9a8458, 4)); }
    p.push(d_blob(0.4, 1, 0.5, 1, 0.1, 0.45, 0, 0x8a8a44, 0xb4a85a, 0.45, 0), d_blob(0.3, 1, 0.5, 1, -0.35, 0.35, 0.2, 0x8a8a44, 0xb4a85a, 0.45, 0));
    return [d_forme(p), "ventF", false, "petit"];
  },
  buissonRase: () => [d_forme([d_blob(0.7, 1.4, 0.5, 1, 0, 0.3, 0, 0x4a6a30, 0x7a9a44, 0.4, 1), d_blob(0.5, 1.4, 0.5, 1, 0.8, 0.25, 0.2, 0x4a6a30, 0x7a9a44, 0.4, 1)]), "st", false, "petit"],
  cactusRond: () => [d_forme([d_blob(0.4, 1, 0.9, 1, 0, 0.35, 0, 0x4a8a48, 0x6aa85a, 0.12, 1), d_sph(0.09, 1, 0.6, 1, 0, 0.78, 0, 0xf0a0b0, 5)]), "st", false, "petit"],
  cactusRaquette: () => {
    const g = 0x5a9a4a, g2 = 0x7ab45a;
    const o = (x, y, z, rz, s) => { const q = d_blob(0.4, s, s * 1.15, 0.14, 0, 0, 0, g, g2, 0.1, 1); q.g.rotateZ(rz); q.g.translate(x, y, z); return q; };
    return [d_forme([o(0, 0.45, 0, 0.1, 1), o(0.3, 1.1, 0, -0.5, 0.85), o(-0.3, 1.0, 0.05, 0.6, 0.8)]), "st", false, "petit"];
  },
  fougere: () => {
    const p = [], n = 9;
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + d_entre(-0.2, 0.2), L = d_entre(0.9, 1.3), h = d_entre(0.55, 0.85), ca = Math.cos(a), sa = Math.sin(a);
      p.push(d_lame([ca * 0.05, 0, sa * 0.05], [ca * L * 0.55, h, sa * L * 0.55], [ca * L, h * 0.45, sa * L], 0.3, 0x2a6a2e, 0x62ae4a));
    }
    return [d_forme(p), "ventF", false, "petit"];
  },
  touffe: () => [d_herbeForme(7, 0.35, 0.65, 0.18, 0, 0x3c7a2c, 0x7ab44a), "ventH", false, "petit"],
  herbeHaute: () => [d_herbeForme(11, 0.9, 1.6, 0.25, 0, 0x3a7a2a, 0x8abe4c, 0.1), "ventH", false, "petit"],
  touffeJaune: () => [d_herbeForme(7, 0.4, 0.8, 0.2, 0, 0x8a8a3a, 0xd4c46a), "ventH", false, "petit"],
  herbeJaune: () => [d_herbeForme(12, 1.1, 1.9, 0.3, 0, 0x8c8438, 0xdcc864, 0.1), "ventH", false, "petit"],
  herbeCouchee: () => [d_herbeForme(9, 0.7, 1.2, 0.22, 1, 0x7a8a40, 0xc4c46a, 0.1), "ventH", false, "petit"],
  herbeSeche: () => [d_herbeForme(6, 0.35, 0.7, 0.25, 0.2, 0x9a8c4a, 0xdac88a), "ventH", false, "petit"],
  roseau: () => {
    const p = [];
    for (let k = 0; k < 5; k++) {
      const a = d_alea() * 6.28, d = d_alea() * 0.2, h = d_entre(1.5, 2.3), x = Math.cos(a) * d, z = Math.sin(a) * d;
      p.push(d_branche(x, 0, z, x + d_entre(-0.1, 0.1), h, z + d_entre(-0.1, 0.1), 0.035, 0.02, 0x6e8a3e, 0x9ab05a, 4));
      if (k % 2 === 0) p.push(d_cyl(0.07, 0.06, 0.38, x, h - 0.2, z, 0x5a3e24, 0x6b4a2a, 5));
    }
    p.push(d_lame([0, 0, 0], [0.3, 0.9, 0.1], [0.7, 1.2, 0.2], 0.14, 0x5a8a3a, 0x8ab04a), d_lame([0, 0, 0], [-0.25, 0.8, -0.1], [-0.6, 1.1, -0.2], 0.14, 0x5a8a3a, 0x8ab04a));
    return [d_forme(p), "ventR", false, "petit"];
  },
  nenuphar: () => [d_forme([d_p(new THREE.CircleGeometry(0.55, 9, 0.3, 5.7).rotateX(-Math.PI / 2), 0x3a8a34, 0x3a8a34)]), "pl", false, "petit"],
  nenupharFleur: () => {
    const p = [];
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; p.push(d_sph(0.09, 1, 0.4, 1.6, Math.cos(a) * 0.09, 0.07, Math.sin(a) * 0.09, 0xffffff, 4)); }
    p.push(d_sph(0.05, 1, 1, 1, 0, 0.08, 0, 0xf0d040, 4));
    return [d_forme(p), "st", false, "petit"];
  },
  fleur: () => {
    const p = [];
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; p.push(d_sph(0.075, 1, 0.55, 1, Math.cos(a) * 0.085, 0.43, Math.sin(a) * 0.085, 0xffffff, 4)); }
    p.push(d_sph(0.05, 1, 1, 1, 0, 0.44, 0, 0xe6a820, 4));
    return [d_forme(p), "ventR", false, "petit"];
  },
  tulipe: () => {
    const g = new THREE.ConeGeometry(0.1, 0.2, 5, 1, true).rotateX(Math.PI); g.translate(0, 0.5, 0);
    return [d_forme([d_p(g, 0xfff4f4, 0xffffff), d_sph(0.04, 1, 1, 1, 0, 0.5, 0, 0xeeeeee, 4)]), "ventR", false, "petit"];
  },
  tige: () => [d_forme([d_branche(0, 0, 0, 0, 0.44, 0, 0.014, 0.01, 0x3a7a2c, 0x5a9a3a, 3), d_lame([0, 0.12, 0], [0.08, 0.2, 0], [0.16, 0.22, 0], 0.05, 0x3a7a2c, 0x5a9a3a)]), "ventR", false, "petit"],
  champiRouge: () => [d_forme([d_cyl(0.05, 0.04, 0.2, 0, 0, 0, 0xeee6d0, 0xeee6d0, 5), d_blob(0.16, 1, 0.6, 1, 0, 0.23, 0, 0xc0382a, 0xd84a30, 0.12, 1), d_sph(0.03, 1, 0.5, 1, 0.05, 0.32, 0.04, 0xfff4e0, 4), d_sph(0.03, 1, 0.5, 1, -0.06, 0.3, -0.03, 0xfff4e0, 4)]), "st", false, "petit"],
  champiBrun: () => [d_forme([d_cyl(0.06, 0.05, 0.17, 0, 0, 0, 0xe8dcc0, 0xe8dcc0, 5), d_blob(0.17, 1, 0.5, 1, 0, 0.19, 0, 0x6a4a30, 0x8a6a42, 0.12, 1),
    d_cyl(0.05, 0.04, 0.12, 0.25, 0, 0.1, 0xe8dcc0, 0xe8dcc0, 5), d_blob(0.11, 1, 0.5, 1, 0.25, 0.13, 0.1, 0x6a4a30, 0x8a6a42, 0.12, 1)]), "st", false, "petit"],
  souche: () => [d_forme([d_cyl(0.6, 0.45, 0.55, 0, -0.05, 0, 0x5a4430, 0x6e5338, 7), d_cyl(0.43, 0.43, 0.03, 0, 0.5, 0, 0xc8a878, 0xc8a878, 7), d_blob(0.3, 1, 0.3, 1, 0.3, 0.55, 0.1, 0x4a8a3a, 0x6aa84a, 0.3, 0)]), "st", true, "petit"],
  tronc: () => {
    const c = 0x6a4e34;
    return [d_forme([d_branche(-1.9, 0.3, 0, 1.9, 0.36, 0.1, 0.36, 0.3, c, 0x7a5c40, 7), d_p(new THREE.CircleGeometry(0.3, 7).rotateY(Math.PI / 2).translate(1.91, 0.36, 0.1), 0xc8a878, 0xc8a878),
      d_branche(-0.6, 0.55, 0, -0.9, 1.1, 0.5, 0.09, 0.05, c, c, 4), d_blob(0.7, 1.8, 0.3, 0.8, -0.2, 0.6, 0.05, 0x4a7a38, 0x6a9a48, 0.4, 0), d_blob(0.3, 1, 0.3, 1, 1.0, 0.64, 0.1, 0x4a7a38, 0x6a9a48, 0.4, 0)]), "st", true, "petit"];
  },
  boisFlotte: () => { const c = 0xd0c6b0, c2 = 0xe6dccb; return [d_forme([d_branche(-1.0, 0.1, -0.1, 1.1, 0.2, 0.15, 0.13, 0.09, c, c2, 5), d_branche(0.1, 0.18, 0, 0.5, 0.55, 0.5, 0.06, 0.03, c, c2, 4), d_branche(-0.3, 0.14, 0, -0.6, 0.5, -0.45, 0.05, 0.025, c, c2, 4)]), "st", false, "petit"]; },
  roc: () => [d_forme([d_blob(1, 1, 0.8, 0.9, 0, 0.28, 0, 0x7e7c76, 0xa6a49a, 0.5, 1)]), "st", true, "moyen"],
  roc2: () => [d_forme([d_blob(1, 1, 0.7, 0.85, 0, 0.3, 0, 0x78766f, 0xa4a298, 0.7, 0)]), "st", true, "moyen"],
  rocPlat: () => [d_forme([d_blob(1.2, 1.3, 0.35, 1, 0, 0.2, 0, 0x8a8880, 0xb0aea2, 0.5, 1)]), "st", true, "moyen"],
  rocMousse: () => [d_forme([d_blob(1, 1, 0.8, 0.9, 0, 0.28, 0, 0x7e7c76, 0xa6a49a, 0.5, 1), d_blob(0.7, 1, 0.25, 0.75, 0.05, 0.85, 0, 0x4a7a38, 0x6aa048, 0.3, 1)]), "st", true, "moyen"],
  rocNeige: () => [d_forme([d_blob(1, 1, 0.8, 0.9, 0, 0.28, 0, 0x7e7c76, 0xa6a49a, 0.5, 1), d_blob(0.85, 1, 0.3, 0.8, 0, 0.85, 0, 0xe8f0f4, 0xfdfeff, 0.3, 1)]), "st", true, "moyen"],
  galet: () => [d_forme([d_blob(0.12, 1, 0.55, 0.8, 0, 0.04, 0, 0x8a8a86, 0xb8b6ac, 0.15, 1)]), "st", false, "petit"],
  coquille: () => [d_forme([d_p(new THREE.SphereGeometry(0.1, 6, 3, 0, 6.283, 0, 1.57).scale(1, 0.5, 1.1), 0xe8c8b8, 0xfff0e6)]), "st", false, "petit"],
  conque: () => [d_forme([d_p(new THREE.ConeGeometry(0.07, 0.24, 6).rotateZ(1.5).translate(0, 0.07, 0), 0xf4e4d0, 0xd8a890)]), "st", false, "petit"],
  etoileMer: () => {
    const p = [];
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; p.push(d_lame([0, 0.03, 0], [Math.cos(a) * 0.12, 0.04, Math.sin(a) * 0.12], [Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25], 0.1, 0xe07a40, 0xf0a060)); }
    return [d_forme(p), "dec", false, "petit"];
  },
  nid: () => [d_forme([d_p(new THREE.TorusGeometry(0.45, 0.16, 5, 9).rotateX(Math.PI / 2).translate(0, 0.15, 0), 0x8a6a3a, 0xa08048), d_sph(0.12, 1, 1.3, 1, -0.12, 0.27, 0, 0xf3ead2, 5), d_sph(0.12, 1, 1.3, 1, 0.12, 0.27, 0.06, 0xf3ead2, 5), d_sph(0.12, 1, 1.3, 1, 0, 0.27, -0.13, 0xf3ead2, 5)]), "st", false, "petit"],
  pousse: () => [d_herbeForme(5, 0.22, 0.4, 0.07, 0, 0x4a9a34, 0x8cd05a, 0.07), "ventH", false, "petit"],
  trace: () => [d_forme([d_p(new THREE.CircleGeometry(0.17, 6).scale(0.65, 1, 1).rotateX(-Math.PI / 2).translate(0, 0.04, 0), 0xb8c8d6, 0xb8c8d6)]), "dec", false, "petit"],
  cloture: () => { const c = 0x8a6a44, c2 = 0x9a7a52; return [d_forme([d_box(0.13, 1.05, 0.13, -1.1, 0, 0, c, c2), d_box(0.13, 1.05, 0.13, 1.1, 0, 0, c, c2), d_box(2.3, 0.09, 0.06, 0, 0.35, 0.05, c, c2), d_box(2.3, 0.09, 0.06, 0, 0.72, 0.05, c, c2)]), "st", false, "moyen"]; },
  tonneau: () => [d_forme([d_cyl(0.42, 0.38, 0.9, 0, 0, 0, 0x7a5a38, 0x8a6a44, 8), d_cyl(0.44, 0.44, 0.05, 0, 0.2, 0, 0x4a4a4e, 0x4a4a4e, 8), d_cyl(0.44, 0.44, 0.05, 0, 0.65, 0, 0x4a4a4e, 0x4a4a4e, 8)]), "st", false, "moyen"],
  fagot: () => {
    const p = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - (i > 1 ? 1 : 0); j++) p.push(d_branche(-0.5, 0.1 + i * 0.12, -0.18 + j * 0.2 + (i % 2) * 0.1, 0.5, 0.1 + i * 0.12, -0.18 + j * 0.2 + (i % 2) * 0.1, 0.07, 0.07, 0x7a5a3a, 0x8a6a46, 5));
    return [d_forme(p), "st", false, "petit"];
  },
  caisse: () => [d_forme([d_box(0.9, 0.7, 0.9, 0, 0, 0, 0x8a6a40, 0x9a7a50), d_box(0.96, 0.08, 0.96, 0, 0.3, 0, 0x6a4a2c, 0x6a4a2c), d_box(0.96, 0.08, 0.96, 0, 0.0, 0, 0x6a4a2c, 0x6a4a2c)]), "st", true, "petit"],
  cadreMine: () => {
    const c = 0x6b4c2e, c2 = 0x80603c;
    return [d_forme([d_box(0.3, 2.9, 0.3, -1.6, 0, 0, c, c2), d_box(0.3, 2.9, 0.3, 1.6, 0, 0, c, c2), d_box(3.9, 0.3, 0.34, 0, 2.7, 0, c, c2),
      d_branche(-1.5, 2.0, 0, -0.7, 2.7, 0, 0.09, 0.09, c, c2, 4), d_branche(1.5, 2.0, 0, 0.7, 2.7, 0, 0.09, 0.09, c, c2, 4)]), "st", true, "moyen"];
  },
  tasMinerai: () => {
    const p = [d_blob(0.9, 1.2, 0.6, 1, 0, 0.3, 0, 0x5a5650, 0x7a766c, 0.6, 1)];
    for (let i = 0; i < 6; i++) { const a = i * 1.1, cc = d_choix([0x9fe0ff, 0xf0b878, 0xd8e2ec]); p.push(d_p(new THREE.OctahedronGeometry(0.16, 0).scale(0.7, 1.4, 0.7).translate(Math.cos(a) * 0.5, 0.55, Math.sin(a) * 0.4), cc, cc)); }
    return [d_forme(p), "ore", false, "petit"];
  },
  epouvantail: () => {
    const toile = 0xc8a870, paille = 0xe0c060, bois = 0x6a4a30;
    return [d_forme([d_cyl(0.05, 0.05, 2.2, 0, 0, 0, bois, bois, 5), d_branche(-0.9, 1.65, 0, 0.9, 1.65, 0, 0.04, 0.04, bois, bois, 5),
      d_cyl(0.26, 0.2, 0.8, 0, 0.95, 0, 0x7a6a9a, 0x8a7aaa, 7), d_sph(0.2, 1, 1.05, 1, 0, 1.95, 0, toile, 7), d_cyl(0.42, 0.42, 0.03, 0, 2.08, 0, 0xc8a050, 0xc8a050, 9), d_cyl(0.2, 0.17, 0.2, 0, 2.1, 0, 0xc8a050, 0xd8b060, 8),
      d_sph(0.03, 1, 1, 1, -0.07, 1.98, 0.18, 0x222222, 4), d_sph(0.03, 1, 1, 1, 0.07, 1.98, 0.18, 0x222222, 4), d_cone(0.1, 0.25, -0.95, 1.55, 0, paille, paille, 5), d_cone(0.1, 0.25, 0.95, 1.55, 0, paille, paille, 5), d_cone(0.12, 0.3, 0, 0.7, 0.05, paille, paille, 5)]), "st", true, "petit"];
  },
  bonhomme: () => [d_forme([d_blob(0.62, 1, 0.9, 1, 0, 0.55, 0, 0xeef4f8, 0xffffff, 0.06, 1), d_blob(0.46, 1, 0.9, 1, 0, 1.4, 0, 0xeef4f8, 0xffffff, 0.06, 1), d_blob(0.34, 1, 0.9, 1, 0, 2.0, 0, 0xeef4f8, 0xffffff, 0.06, 1),
    d_branche(0, 2.0, 0.3, 0, 2.0, 0.75, 0.07, 0.01, 0xf08a2a, 0xf08a2a, 5), d_sph(0.04, 1, 1, 1, -0.12, 2.12, 0.28, 0x222222, 4), d_sph(0.04, 1, 1, 1, 0.12, 2.12, 0.28, 0x222222, 4),
    d_sph(0.04, 1, 1, 1, 0, 1.5, 0.42, 0x222222, 4), d_sph(0.04, 1, 1, 1, 0, 1.3, 0.44, 0x222222, 4),
    d_p(new THREE.TorusGeometry(0.34, 0.07, 5, 10).rotateX(Math.PI / 2).translate(0, 1.72, 0), 0xc83a3a, 0xc83a3a),
    d_branche(-0.4, 1.45, 0, -1.0, 1.9, 0, 0.03, 0.02, 0x6a4a30, 0x6a4a30, 4), d_branche(0.4, 1.45, 0, 1.0, 1.9, 0, 0.03, 0.02, 0x6a4a30, 0x6a4a30, 4),
    d_blob(0.3, 1, 0.8, 1, 0, 2.28, 0, 0x3a6ab0, 0x5a8ad0, 0.05, 1)]), "st", true, "petit"],
};

const d_CACHE = {};
function d_modele(nom) {
  if (d_CACHE[nom]) return d_CACHE[nom];
  const sem0 = d_sem;
  const [g, mat, ombre, classe] = d_MODELES[nom]();
  g.computeBoundingSphere();
  const sem1 = d_sem;
  // version simplifiée (mêmes tirages au hasard, donc même allure) ; gardée seulement si elle est nettement plus légère
  let lo = null;
  d_sem = sem0; d_LOD = true;
  try { lo = d_MODELES[nom]()[0]; } catch (e) { lo = null; } finally { d_LOD = false; d_sem = sem1; }
  if (lo && lo.attributes.position.count > g.attributes.position.count * 0.6) { lo.dispose(); lo = null; }
  if (lo) lo.computeBoundingSphere();
  return (d_CACHE[nom] = { g, lo, mat, ombre, classe, rm: g.boundingSphere.radius + g.boundingSphere.center.length() });
}

// ---------- la construction ----------
// arbres où l'on peut cueillir des fruits (feuillus du pré et des forêts) : [{ x, z, r }], rempli par construireDecor
const D_FRUITIERS = [];
function arbresFruitiers() { return D_FRUITIERS; }
// tous les arbres vivants qui donnent de l'abri ou de l'ombre : [{ x, z, r }] (lu par sauvages.js, créatures sous les arbres)
const D_ABRIS = [];
function arbresAbri() { return D_ABRIS; }
function construireDecor(scene, monde) {
  // Codeur 386 : un monde « profil » dont monde.profil.decor est une fonction (scene, monde) construit lui-même sa végétation (decor-mondes.js) : on lui laisse la place.
  // Sans profil (monde 1), tout le code ci-dessous est exécuté exactement comme avant.
  if (monde.profil && typeof monde.profil.decor === "function") return monde.profil.decor(scene, monde);
  if (typeof densiteQualite === "function") { try { DECOR_DENSITE = Math.max(0.4, Math.min(1.2, densiteQualite() / 0.7)); } catch (e) { /* garde la valeur */ } }
  d_sem = 7701234;
  const PI = Math.PI, listes = {}, chunks = [], obsNouveaux = [];
  const TAILLE = monde.taille || 220;
  const NIV_EAU = monde.niveauEau !== undefined ? monde.niveauEau : -0.15;
  const hs = (x, z) => monde.hauteurSol(x, z);
  const eau = (x, z) => monde.dansLEau(x, z);
  const MAISON = { x: 0, z: -5 }, DEPART = monde.depart || { x: 0, z: 0 };
  const villages = monde.villages || [];   // cercles interdits (villages.js)
  const dansVillage = (x, z, m) => { for (const v of villages) if (Math.hypot(x - v.x, z - v.z) < v.rayon + m) return true; return false; };

  const ZN = {};
  for (const z of monde.zones) {
    const n = d_norm(z.nom);
    for (const k of ["pre", "foret", "etang", "plage", "rochers", "dunes", "champs", "neige", "volcan", "plateaux", "falaises", "mine"]) if (!ZN[k] && (k === "pre" ? n === "pre" : n.indexOf(k) >= 0)) ZN[k] = z;
    if (z.yaw === undefined) z.yaw = z.dir ? Math.atan2(z.dir.x, z.dir.z) : 0;
  }

  // grille d'obstacles (ceux de monde.js et les miens)
  const GR = new Map(), cle = (i, j) => (i + 200) * 1024 + (j + 200);
  function grille(o) {
    const i0 = Math.floor((o.x - o.r) / 8), i1 = Math.floor((o.x + o.r) / 8), j0 = Math.floor((o.z - o.r) / 8), j1 = Math.floor((o.z + o.r) / 8);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = cle(i, j); let l = GR.get(k); if (!l) GR.set(k, l = []); l.push(o); }
  }
  for (const o of monde.obstacles || []) grille(o);
  function pres(x, z, m) {
    const l = GR.get(cle(Math.floor(x / 8), Math.floor(z / 8)));
    if (!l) return false;
    for (const o of l) { const r = o.r + m; if ((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < r * r) return true; }
    return false;
  }
  function obs(x, z, r, cam) { const o = { x, z, r }; if (cam) o.cam = cam; obsNouveaux.push(o); grille(o); }

  // chemins de terre de monde.js : on les évite
  const chemins = [];
  if (monde.profil && Array.isArray(monde.profil.chemins)) for (const c of monde.profil.chemins) chemins.push(c.slice(0, 4));   // Codeur 386 : monde « profil » ("auto" : maison -> chaque village et chaque zone)
  else if (monde.profil && monde.profil.chemins === "auto") { const M = monde.maison || { x: 0, z: -2 }; for (const v of villages) chemins.push([M.x, M.z, v.x, v.z]); for (const z of monde.zones) if (z.dir && z.fin !== undefined) chemins.push([M.x, M.z, z.centre.x + z.dir.x * z.rayon * z.fin, z.centre.z + z.dir.z * z.rayon * z.fin]); }
  else for (const z of monde.zones) if (z.dir && z.fin !== undefined && z.nom !== "pré") chemins.push([0, 3, z.centre.x + z.dir.x * z.rayon * z.fin, z.centre.z + z.dir.z * z.rayon * z.fin]);
  function distChemin(x, z) {
    let m = 1e9;
    for (const c of chemins) {
      const vx = c[2] - c[0], vz = c[3] - c[1], t = Math.max(0, Math.min(1, ((x - c[0]) * vx + (z - c[1]) * vz) / (vx * vx + vz * vz)));
      const d = Math.hypot(x - c[0] - vx * t, z - c[1] - vz * t); if (d < m) m = d;
    }
    return m;
  }
  function procheEau(x, z, max) {
    for (let d = 1; d <= max; d += 1.5) for (let k = 0; k < 8; k++) { const a = k * PI / 4; if (eau(x + Math.cos(a) * d, z + Math.sin(a) * d)) return d; }
    return max + 1;
  }
  function libre(x, z, r, o) {
    o = o || {};
    if (Math.abs(x) > TAILLE - 4 || Math.abs(z) > TAILLE - 4) return false;
    if (!o.eau) {
      if (eau(x, z)) return false;
      const m = r + 0.8;
      if (eau(x + m, z) || eau(x - m, z) || eau(x, z + m) || eau(x, z - m)) return false;
    }
    if (dansVillage(x, z, r)) return false;
    if (Math.hypot(x - MAISON.x, z - MAISON.z) < 8.5 + r) return false;
    if (Math.hypot(x - DEPART.x, z - DEPART.z) < 3.5 + r) return false;
    if (!o.chemin && chemins.length && distChemin(x, z) < 2.4 + r) return false;
    if (o.plus && !o.plus(x, z)) return false;
    return !pres(x, z, r + 0.15);
  }
  function semer(zn, n, rl, cb, o) { // cherche n places libres dans une zone ; cb(x, z)
    if (!zn) return 0;
    o = o || {};
    n = Math.round(n * (o.fixe ? 1 : DECOR_DENSITE));
    const R = zn.rayon * (o.R || 1);
    let ok = 0;
    for (let e = 0; e < n * 30 && ok < n; e++) {
      const a = d_alea() * 6.2832, d = Math.sqrt(d_alea()) * R, x = zn.centre.x + Math.cos(a) * d, z = zn.centre.z + Math.sin(a) * d;
      if (!o.zoneLibre && monde.zoneA(x, z) !== zn.nom) continue;
      if (!libre(x, z, rl, o)) continue;
      cb(x, z); ok++;
    }
    return ok;
  }
  function ajoute(nom, x, z, o) {
    o = o || {};
    (listes[nom] = listes[nom] || []).push({ x, z, y: o.y !== undefined ? o.y : hs(x, z) + (o.dy || 0), ry: o.ry === undefined ? d_alea() * 6.283 : o.ry, rx: o.rx || 0, rz: o.rz || 0, s: o.s === undefined ? 1 : o.s, c: o.c });
  }
  const teinte = (base, v) => { const c = new THREE.Color(base), f = 1 + (d_alea() - 0.5) * v; return c.multiplyScalar(f).getHex(); };
  const VERTS = [0xffffff, 0xf2f8e6, 0xe2f0d0, 0xfaf0d6, 0xd8ecc4, 0xeaf4dc, 0xcfe6b4];
  const tV = () => d_choix(VERTS);
  const sc = (a, b) => d_entre(a, b);
  const loc = (zn, lx, lz) => ({ x: zn.centre.x + lx * Math.cos(zn.yaw) + lz * Math.sin(zn.yaw), z: zn.centre.z - lx * Math.sin(zn.yaw) + lz * Math.cos(zn.yaw) });
  D_FRUITIERS.length = 0; D_ABRIS.length = 0;
  const arbre = (nom, x, z, r, s0, s1) => { const s = sc(s0, s1); obs(x, z, r * s, r * s * 1.5); ajoute(nom, x, z, { s, c: tV() }); if (nom === "chene" || nom === "hetre" || nom === "bouleau") D_FRUITIERS.push({ x, z, r: r * s, nom, s }); if (nom !== "arbreMort") D_ABRIS.push({ x, z, r: r * s }); return s; };

  // ================= LE PRÉ =================
  {
    const zn = ZN.pre;
    if (zn) {
      semer(zn, 9, 1.4, (x, z) => arbre("chene", x, z, 0.55, 0.8, 1.15));
      semer(zn, 4, 1.2, (x, z) => arbre("hetre", x, z, 0.4, 0.8, 1.1));
      semer(zn, 6, 0.9, (x, z) => arbre("bouleau", x, z, 0.3, 0.8, 1.15));
      semer(zn, 22, 0.8, (x, z) => { const s = sc(0.8, 1.5); if (d_alea() < 0.4) obs(x, z, 0.6 * s); ajoute(d_alea() < 0.25 ? "buissonFleuri" : "buisson", x, z, { s: [s, s * sc(0.8, 1.2), s], c: tV() }); });
      semer(zn, 12, 0.9, (x, z) => { const s = sc(0.5, 1.1); obs(x, z, s * 0.8); ajoute(d_alea() < 0.5 ? "rocMousse" : "roc2", x, z, { s: [s, s * sc(0.7, 1), s * 0.9], c: teinte(0xffffff, 0.2) }); });
      semer(zn, 260, 0.2, (x, z) => ajoute("touffe", x, z, { s: sc(0.8, 1.4), c: tV() }), { R: 1.1 });
      for (let k = 0; k < 7; k++) { // les hautes herbes : quelques grands carrés
        const a = d_alea() * 6.28, d = sc(10, 44), cx = Math.cos(a) * d, cz = Math.sin(a) * d;
        for (let i = 0, n = Math.round(34 * DECOR_DENSITE); i < n; i++) {
          const x = cx + sc(-5, 5), z = cz + sc(-5, 5);
          if (libre(x, z, 0.2)) ajoute("herbeHaute", x, z, { s: sc(0.8, 1.3), c: tV() });
        }
      }
      const FL = [0xf2d03a, 0xf06a8a, 0xffffff, 0xb07ae0, 0xf08a3a, 0x5a8ae8, 0xe83a3a];
      for (let k = 0, kn = Math.round(26 * DECOR_DENSITE); k < kn; k++) { // bouquets de plusieurs couleurs
        const a = d_alea() * 6.28, d = sc(7, 46), cx = Math.cos(a) * d, cz = Math.sin(a) * d, c1 = d_choix(FL), c2 = d_choix(FL), fm = d_alea() < 0.3 ? "tulipe" : "fleur";
        for (let i = 0; i < 12; i++) {
          const x = cx + sc(-2.2, 2.2), z = cz + sc(-2.2, 2.2);
          if (!libre(x, z, 0.2)) continue;
          const s = sc(0.8, 1.3), ry = d_alea() * 6, c = d_alea() < 0.75 ? c1 : c2;
          ajoute(fm, x, z, { s, ry, c }); ajoute("tige", x, z, { s, ry });
        }
      }
      // enclos de clôtures en bois derrière la maison
      const enclos = (x0, z0, x1, z1, porte) => {
        const seg = (ax, az, bx, bz) => {
          const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 2.3)), ang = Math.atan2(-(bz - az), bx - ax);
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
            if ((porte && porte(x, z)) || dansVillage(x, z, 1) || eau(x, z) || pres(x, z, -0.2)) continue;
            ajoute("cloture", x, z, { ry: ang, s: [L / n / 2.3, 1, 1], c: teinte(0xffffff, 0.12) });
            obs(x, z, 0.8, 0);
          }
        };
        seg(x0, z0, x1, z0); seg(x1, z0, x1, z1); seg(x1, z1, x0, z1); seg(x0, z1, x0, z0);
      };
      enclos(-18, -17, -8, -9, (x, z) => z > -10 && x > -14 && x < -11.5);
      enclos(8.5, -15, 17, -8, (x, z) => z > -9.5 && x > 11.5 && x < 14);
      for (let i = 0; i < 40; i++) { const x = sc(-17.4, -8.6), z = sc(-16.4, -9.6); if (!pres(x, z, 0.1) && !dansVillage(x, z, 0)) ajoute("touffe", x, z, { s: sc(0.9, 1.5), c: tV() }); }
      for (let i = 0; i < 90; i++) { const x = sc(9, 16.6), z = sc(-14.4, -8.6); if (!pres(x, z, 0.1) && !dansVillage(x, z, 0)) ajoute("pousse", x, z, { s: sc(1, 1.5), c: tV() }); }
    }
  }

  // ================= LA FORÊT =================
  {
    const zn = ZN.foret;
    semer(zn, 22, 1.5, (x, z) => arbre("chene", x, z, 0.55, 1.0, 1.5), { R: 1.08 });
    semer(zn, 22, 1.2, (x, z) => arbre("hetre", x, z, 0.4, 1.0, 1.5), { R: 1.08 });
    semer(zn, 20, 0.9, (x, z) => arbre("bouleau", x, z, 0.3, 0.9, 1.4), { R: 1.08 });
    semer(zn, 160, 0.4, (x, z) => ajoute("fougere", x, z, { s: sc(0.8, 1.6), c: d_choix([0xffffff, 0xd8f0c0, 0xbfe0a0]) }));
    semer(zn, 30, 0.8, (x, z) => { const s = sc(0.7, 1.5); ajoute("buisson", x, z, { s: [s, s * 0.9, s], c: d_choix([0xb8d0a0, 0xa0c088, 0xd0e4b8]) }); });
    semer(zn, 150, 0.2, (x, z) => ajoute("touffe", x, z, { s: sc(0.7, 1.2), c: d_choix([0xb0d098, 0xc8e0b0]) }));
    for (let k = 0, kn = Math.round(16 * DECOR_DENSITE); k < kn; k++) {
      const a = d_alea() * 6.28, d = Math.sqrt(d_alea()) * zn.rayon, cx = zn.centre.x + Math.cos(a) * d, cz = zn.centre.z + Math.sin(a) * d;
      if (!libre(cx, cz, 0.6)) continue;
      const nom = d_alea() < 0.5 ? "champiRouge" : "champiBrun";
      for (let i = 0; i < 5; i++) ajoute(nom, cx + sc(-0.7, 0.7), cz + sc(-0.7, 0.7), { s: sc(0.8, 1.7), c: teinte(0xffffff, 0.2) });
    }
    semer(zn, 10, 1.6, (x, z) => { const s = sc(0.9, 1.4); obs(x, z, 1.5 * s, 1.4); ajoute("tronc", x, z, { s, c: teinte(0xffffff, 0.2) }); });
    semer(zn, 12, 0.5, (x, z) => { const s = sc(0.8, 1.5); obs(x, z, 0.5 * s); ajoute("souche", x, z, { s, c: teinte(0xffffff, 0.2) }); });
    semer(zn, 8, 1.0, (x, z) => { const s = sc(0.7, 1.4); obs(x, z, s * 0.8); ajoute("rocMousse", x, z, { s: [s, s * 0.8, s], c: teinte(0xffffff, 0.2) }); });
  }

  // ================= L'ÉTANG ET LA RIVIÈRE (pont et chemin : monde.js) =================
  {
    const zn = ZN.etang;
    if (zn) {
      const bord = (x, z, a, b) => { const d = procheEau(x, z, b + 0.5); return d >= a && d <= b; };
      const essais = (n, fn) => { let ok = 0; for (let e = 0; e < n * 40 && ok < n; e++) { const x = sc(-70, 18), z = sc(82, 205); if (!dansVillage(x, z, 1) && fn(x, z)) ok++; } };
      essais(Math.round(130 * DECOR_DENSITE), (x, z) => {
        if (eau(x, z) || !libre(x, z, 0.1, { eau: true }) || !bord(x, z, 1, 2.6)) return false;
        const s = sc(0.8, 1.5); ajoute("roseau", x, z, { s: [s, sc(0.8, 1.3), s], c: d_choix([0xffffff, 0xe8f0d0, 0xd0e0b0]) }); return true;
      });
      essais(Math.round(90 * DECOR_DENSITE), (x, z) => {
        if (eau(x, z) || !libre(x, z, 0.2, { eau: true }) || !bord(x, z, 1, 4)) return false;
        ajoute("galet", x, z, { s: sc(0.8, 2.2), c: teinte(0xffffff, 0.5) }); return true;
      });
      essais(Math.round(40 * DECOR_DENSITE), (x, z) => {
        if (eau(x, z) || !libre(x, z, 0.2) || !bord(x, z, 2, 6)) return false;
        const s = sc(0.8, 1.4); ajoute(d_alea() < 0.6 ? "fleur" : "tulipe", x, z, { s, c: d_choix([0xf2d03a, 0xf2d03a, 0xb07ae0, 0xffffff]) }); ajoute("tige", x, z, { s }); return true;
      });
      essais(Math.round(16 * DECOR_DENSITE), (x, z) => {
        if (eau(x, z) || !libre(x, z, 1.1) || !bord(x, z, 2, 6)) return false;
        const s = sc(0.6, 1.3); obs(x, z, s * 0.9); ajoute("roc2", x, z, { s: [s, s * 0.7, s], c: teinte(0xffffff, 0.3) }); return true;
      });
      essais(Math.round(40 * DECOR_DENSITE), (x, z) => {
        if (eau(x, z) || !libre(x, z, 0.2) || !bord(x, z, 3, 12) || z > 190) return false;
        ajoute("herbeHaute", x, z, { s: sc(0.7, 1.2), c: tV() }); return true;
      });
      essais(Math.round(30 * DECOR_DENSITE), (x, z) => { // nénuphars et fleurs d'eau
        if (!eau(x, z) || z > 190 || !(eau(x + 1.4, z) && eau(x - 1.4, z) && eau(x, z + 1.4) && eau(x, z - 1.4))) return false;
        ajoute("nenuphar", x, z, { y: NIV_EAU + 0.04, s: sc(0.8, 1.4), c: d_choix([0x3f9a3a, 0x4aa844, 0x35862f]) });
        if (d_alea() < 0.3) ajoute("nenupharFleur", x, z, { y: NIV_EAU + 0.05, c: d_choix([0xffffff, 0xf7a3c0]) });
        return true;
      });
      semer(zn, 10, 1.2, (x, z) => arbre("chene", x, z, 0.55, 0.8, 1.1), { plus: (x, z) => z < 190 });
    }
  }

  // ================= LA PLAGE =================
  {
    const zn = ZN.plage;
    if (zn) {
      const loinMer = d => (x, z) => procheEau(x, z, d + 0.5) > d;
      const proche = (a, b) => (x, z) => { const d = procheEau(x, z, b + 0.5); return d >= a && d <= b; };
      semer(zn, 12, 1.0, (x, z) => arbre("palmier", x, z, 0.35, 0.9, 1.3), { plus: loinMer(7) });
      semer(zn, 9, 1.2, (x, z) => arbre("pinMaritime", x, z, 0.4, 0.9, 1.3), { plus: loinMer(12) });
      semer(zn, 10, 1.1, (x, z) => { const s = sc(0.8, 1.8); obs(x, z, s * 0.9, s); ajoute(d_choix(["roc", "roc2"]), x, z, { s: [s, s * 0.75, s * 0.9], c: teinte(0xffffff, 0.3) }); }, { plus: loinMer(3) });
      semer(zn, 150, 0.1, (x, z) => ajoute(d_choix(["coquille", "coquille", "conque"]), x, z, { rx: sc(-0.4, 0.4), s: sc(0.8, 1.8), c: d_choix([0xffffff, 0xf2b8a8, 0xe8d0a0, 0xd8a090]) }), { plus: proche(1, 14) });
      semer(zn, 10, 0.1, (x, z) => ajoute("etoileMer", x, z, { s: sc(0.8, 1.4), y: hs(x, z) + 0.01 }), { plus: proche(1, 5) });
      semer(zn, 60, 0.1, (x, z) => ajoute("galet", x, z, { s: sc(0.8, 2), c: teinte(0xffffff, 0.5) }), { plus: proche(1, 9) });
      semer(zn, 9, 1.2, (x, z) => { obs(x, z, 1.2, 1.2); ajoute("boisFlotte", x, z, { s: sc(0.8, 1.5) }); }, { plus: proche(3, 14) });
      semer(zn, 70, 0.2, (x, z) => ajoute("herbeSeche", x, z, { s: sc(0.8, 1.5), c: d_choix([0xffffff, 0xf0f0d8]) }), { plus: loinMer(10) });
    }
  }

  // ================= LES ROCHERS ET LA MONTAGNE =================
  {
    const zn = ZN.rochers;
    semer(zn, 15, 1.3, (x, z) => arbre("pinMont", x, z, 0.35, 0.8, 1.2), { R: 1.1 });
    semer(zn, 12, 1.4, (x, z) => { const s = sc(1.8, 3.4); obs(x, z, s * 0.9, s); ajoute(d_choix(["roc", "roc2"]), x, z, { s: [s, s * sc(0.7, 1.1), s * 0.9], c: teinte(0xffffff, 0.3) }); });
    semer(zn, 8, 1.4, (x, z) => { const s = sc(1.2, 2.2); obs(x, z, s, s); ajoute("rocPlat", x, z, { s: [s, s * 0.9, s], c: teinte(0xffffff, 0.25) }); });
    semer(zn, 220, 0.05, (x, z) => { const s = sc(0.15, 0.6); ajoute(d_choix(["roc", "roc2"]), x, z, { s: [s, s * 0.6, s], c: teinte(0xffffff, 0.4) }); });
    semer(zn, 140, 0.15, (x, z) => ajoute("touffe", x, z, { s: sc(0.5, 0.9), c: d_choix([0xc8d8a0, 0xb0c888, 0xd8e0b0]) }));
    semer(zn, 14, 0.7, (x, z) => ajoute("buissonRase", x, z, { s: sc(0.7, 1.3), c: d_choix([0xc8d4b0, 0xffffff]) }));
    semer(zn, 40, 0.1, (x, z) => { const c = d_choix([0xffffff, 0xf0d040, 0xb07ae0]); ajoute("fleur", x, z, { s: sc(0.7, 1), c }); ajoute("tige", x, z, { s: 0.8 }); });
  }

  // ================= LES DUNES =================
  {
    const zn = ZN.dunes;
    semer(zn, 34, 0.8, (x, z) => { const s = sc(0.8, 1.7); if (d_alea() < 0.5) obs(x, z, 0.6 * s); ajoute("buissonSec", x, z, { s, c: teinte(0xffffff, 0.3) }); });
    semer(zn, 12, 0.6, (x, z) => { const s = sc(0.9, 1.5); obs(x, z, 0.4 * s, 0.5); ajoute("cactusRond", x, z, { s }); });
    semer(zn, 7, 0.6, (x, z) => { const s = sc(0.9, 1.4); obs(x, z, 0.5 * s, 0.6); ajoute("cactusRaquette", x, z, { s }); });
    semer(zn, 16, 0.5, (x, z) => ajoute("boisFlotte", x, z, { s: sc(0.5, 1.1), c: d_choix([0xb8a888, 0xa89878, 0xc8b898]) })); // bois mort blanchi
    semer(zn, 90, 0.1, (x, z) => ajoute("herbeSeche", x, z, { s: sc(0.8, 1.6), c: teinte(0xffffff, 0.3) }));
    semer(zn, 9, 1.0, (x, z) => { const s = sc(0.6, 1.4); obs(x, z, s * 0.8); ajoute("roc2", x, z, { s: [s, s * 0.7, s], c: d_choix([0xe8d4a8, 0xd8c498, 0xf0e0b8]) }); });
    semer(zn, 5, 1.0, (x, z) => arbre("arbreMort", x, z, 0.3, 0.8, 1.1));
  }

  // ================= LES CHAMPS DE TERRE =================
  {
    const zn = ZN.champs;
    if (zn) {
      const c = zn.centre;
      for (const [lx, lz, w, d] of [[-12, -8, 22, 16], [14, -6, 18, 14], [-4, 16, 24, 11]]) { // jeunes pousses dans les sillons
        const cx = c.x + lx, cz = c.z + lz;
        for (let x = cx - w / 2 + 2.1; x < cx + w / 2 - 1; x += 2.2) for (let z = cz - d / 2 + 1; z < cz + d / 2 - 0.5; z += 1.5) {
          if (d_alea() < 0.15 || (DECOR_DENSITE < 0.6 && d_alea() < 0.5) || dansVillage(x, z, 0)) continue;
          ajoute("pousse", x + sc(-0.1, 0.1), z + sc(-0.2, 0.2), { s: sc(0.9, 1.4), c: tV(), dy: 0.15 });
        }
      }
      const ex = c.x - 12, ez = c.z - 8;
      ajoute("epouvantail", ex, ez, { ry: 0.4, dy: 0.1, s: 1.15 }); obs(ex, ez, 0.5, 0.6);
      const bx = c.x + zn.dir.x * 18, bz = c.z + zn.dir.z * 18, px = zn.dir.z, pz = -zn.dir.x; // barrière côté entrée
      for (let i = -4; i <= 4; i++) { if (i === 0) continue; const x = bx + px * i * 2.3, z = bz + pz * i * 2.3; if (libre(x, z, 0.5, { chemin: true })) { ajoute("cloture", x, z, { ry: Math.atan2(-pz, px) }); obs(x, z, 0.8); } }
      semer(zn, 18, 0.9, (x, z) => { const s = sc(0.7, 1.2); if (d_alea() < 0.5) obs(x, z, 0.6 * s); ajoute("buisson", x, z, { s: [s * 1.3, s, s * 1.3], c: d_choix([0xd0e4b0, 0xe8f0d0, 0xb8d098]) }); });
      semer(zn, 8, 0.9, (x, z) => { const s = sc(0.5, 1.0); obs(x, z, s * 0.9); ajoute("roc2", x, z, { s: [s, s * 0.7, s], c: 0xb8a890 }); });
      semer(zn, 70, 0.1, (x, z) => ajoute("touffe", x, z, { s: sc(0.7, 1.2), c: d_choix([0xd8d890, 0xc0d080]) }), { R: 1.15 });
    }
  }

  // ================= LA NEIGE =================
  {
    const zn = ZN.neige;
    if (zn) {
      const hors = (x, z) => Math.hypot(x - zn.centre.x, z - zn.centre.z) > 17;
      semer(zn, 42, 1.0, (x, z) => arbre("sapinNeige", x, z, 0.4, 0.75, 1.35), { plus: hors, R: 1.1 });
      semer(zn, 18, 1.2, (x, z) => { const s = sc(0.8, 1.8); obs(x, z, s * 0.9, s); ajoute("rocNeige", x, z, { s: [s, s * 0.8, s], c: teinte(0xffffff, 0.3) }); }, { plus: hors });
      semer(zn, 14, 0.8, (x, z) => ajoute("buissonNeige", x, z, { s: sc(0.8, 1.3) }), { plus: hors });
      semer(zn, 40, 0.1, (x, z) => { const s = sc(0.15, 0.4); ajoute("roc2", x, z, { s: [s * 1.5, s, s * 1.5], c: 0xf0f6fa }); }, { plus: hors });
      const bn = (lx, lz, ry) => { const p = loc(zn, lx, lz); if (libre(p.x, p.z, 0.8, { chemin: true })) { ajoute("bonhomme", p.x, p.z, { ry, dy: -0.05 }); obs(p.x, p.z, 0.7, 0.8); return p; } return null; };
      const b1 = bn(-9, 22, PI), b2 = bn(13, 26, PI + 0.5);
      for (const b of [b1, b2]) { // traces de pas du bonhomme vers le lac gelé
        if (!b) continue;
        const dx = zn.centre.x - b.x, dz = zn.centre.z - b.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ang = Math.atan2(ux, uz);
        for (let i = 1; i < (L - 17) / 0.9; i++) { const s = i % 2 ? 1 : -1, x = b.x + ux * i * 0.9 - uz * 0.2 * s, z = b.z + uz * i * 0.9 + ux * 0.2 * s; if (!pres(x, z, 0)) ajoute("trace", x, z, { ry: ang, y: hs(x, z) }); }
      }
      { const a = sc(0, 6.28), x0 = zn.centre.x + Math.cos(a) * 26, z0 = zn.centre.z + Math.sin(a) * 26; for (let i = 0; i < 18; i++) { const x = x0 + i * 0.7, z = z0 + Math.sin(i * 0.5) * 0.6 + (i % 2) * 0.25; if (libre(x, z, 0.1, { chemin: true })) ajoute("trace", x, z, { ry: PI / 2, s: 0.5 }); } }
    }
  }

  // ================= LA TERRE VOLCANIQUE (sources chaudes et fumée : monde.js) =================
  {
    const zn = ZN.volcan;
    semer(zn, 16, 0.8, (x, z) => arbre("arbreMort", x, z, 0.3, 0.8, 1.3), { R: 1.05 });
    semer(zn, 36, 1.0, (x, z) => { const s = sc(0.5, 1.3); obs(x, z, s * 0.9); ajoute(d_choix(["roc", "roc2"]), x, z, { s: [s, s * 0.75, s], c: d_choix([0xc07848, 0xb06a40, 0xd08a58, 0x9a6a50]) }); });
    semer(zn, 8, 1.4, (x, z) => { const s = sc(1.6, 2.8); obs(x, z, s * 0.9, s); ajoute("roc2", x, z, { s: [s, s * 0.9, s], c: d_choix([0x6a5a52, 0x5a4a44, 0x7a5a4a]) }); });
    semer(zn, 120, 0.05, (x, z) => { const s = sc(0.12, 0.4); ajoute("roc", x, z, { s: [s, s * 0.6, s], c: d_choix([0xa86a40, 0x6a5a50, 0xb87a4a]) }); });
    semer(zn, 60, 0.1, (x, z) => ajoute("herbeSeche", x, z, { s: sc(0.6, 1.1), c: d_choix([0x6a5a40, 0x8a7a50, 0x504030]) }));
    semer(zn, 10, 0.7, (x, z) => ajoute("buissonSec", x, z, { s: sc(0.7, 1.2), c: 0x8a6a50 }));
  }

  // ================= LES HAUTS PLATEAUX DES ORAGES =================
  {
    const zn = ZN.plateaux;
    semer(zn, 8, 1.5, (x, z) => arbre("parasol", x, z, 0.4, 0.9, 1.4), { R: 1.05 });
    semer(zn, 12, 1.4, (x, z) => { const s = sc(1.2, 2.4); obs(x, z, s, s); ajoute("rocPlat", x, z, { s: [s, s * sc(0.8, 1.3), s], c: teinte(0xffffff, 0.3) }); });
    semer(zn, 420, 0.1, (x, z) => ajoute("herbeJaune", x, z, { s: sc(0.8, 1.4), c: d_choix([0xffffff, 0xf4f0d8, 0xe8e0b0, 0xfff4c8]) }), { R: 1.15 });
    semer(zn, 160, 0.1, (x, z) => ajoute("touffeJaune", x, z, { s: sc(0.8, 1.3), c: tV() }), { R: 1.15 });
    semer(zn, 40, 0.1, (x, z) => { const c = d_choix([0xb07ae0, 0xf0d040, 0xffffff]); ajoute("fleur", x, z, { s: sc(0.8, 1.1), c }); ajoute("tige", x, z, { s: 0.9 }); });
    semer(zn, 10, 0.7, (x, z) => ajoute("buissonSec", x, z, { s: sc(0.8, 1.4), c: d_choix([0xffffff, 0xd8d8a8]) }));
  }

  // ================= LES FALAISES DU VENT =================
  {
    const zn = ZN.falaises;
    semer(zn, 12, 0.9, (x, z) => arbre("arbrePenche", x, z, 0.28, 0.9, 1.35), { R: 1.05 });
    semer(zn, 300, 0.1, (x, z) => ajoute("herbeCouchee", x, z, { ry: sc(-0.25, 0.25), s: sc(0.8, 1.4), c: d_choix([0xffffff, 0xe8f0d0, 0xf4f0c8]) }), { R: 1.15 });
    semer(zn, 16, 1.4, (x, z) => { // rochers, certains avec un nid
      const s = sc(0.9, 2.2); obs(x, z, s * 0.9, s);
      ajoute(d_choix(["roc", "roc2", "rocPlat"]), x, z, { s: [s, s * 0.9, s * 0.95], c: teinte(0xffffff, 0.3) });
      if (d_alea() < 0.45) ajoute("nid", x, z, { dy: s * 0.95, ry: sc(0, 6), s: sc(0.8, 1.1) });
    });
    semer(zn, 16, 0.6, (x, z) => ajoute("buissonRase", x, z, { s: sc(0.6, 1.1), c: d_choix([0xd0dca8, 0xffffff]) }));
    semer(zn, 30, 0.1, (x, z) => { const c = d_choix([0xffffff, 0xf0d040, 0xe880a8]); ajoute("fleur", x, z, { s: sc(0.7, 1), c, rz: 0.15 }); ajoute("tige", x, z, { s: 0.8, rz: 0.15 }); });
  }

  // ================= LA VIEILLE MINE (entrée, rails, wagonnets, filons : monde.js) =================
  {
    const zn = ZN.mine;
    if (zn) {
      for (const lz of [4, 10.5, 17, 23.5]) { // cadres de poutres au-dessus des rails
        const p = loc(zn, 0, lz); ajoute("cadreMine", p.x, p.z, { ry: zn.yaw, dy: -0.05 });
        obs(p.x + Math.cos(zn.yaw) * 1.6, p.z - Math.sin(zn.yaw) * 1.6, 0.3); obs(p.x - Math.cos(zn.yaw) * 1.6, p.z + Math.sin(zn.yaw) * 1.6, 0.3);
      }
      const pose = (nom, lx, lz, o, r) => { const p = loc(zn, lx, lz); if (!pres(p.x, p.z, 0.2)) { ajoute(nom, p.x, p.z, o); if (r) obs(p.x, p.z, r, r); } };
      pose("caisse", 3.2, 6, { ry: zn.yaw + 0.2 }, 0.6); pose("caisse", 3.5, 7.0, { ry: zn.yaw - 0.1, s: 0.85 }, 0.5); pose("caisse", -3.4, 12, { ry: zn.yaw + 0.5 }, 0.6);
      pose("tasMinerai", 4.2, 13, { s: 1.2 }, 0.9); pose("tasMinerai", -4.6, 19, { s: 1.0 }, 0.8); pose("tasMinerai", 3.8, 21, { s: 0.8 }, 0.7);
      pose("tonneau", -3.2, 5, {}, 0.5); pose("fagot", -3.0, 8, { ry: zn.yaw }, 0);
    }
    semer(zn, 12, 1.2, (x, z) => arbre("pinMont", x, z, 0.35, 0.8, 1.1), { R: 1.15 });
    semer(zn, 90, 0.1, (x, z) => ajoute("touffe", x, z, { s: sc(0.5, 0.9), c: d_choix([0xc0c8a0, 0xa8b888, 0xd0d0a8]) }), { R: 1.1 });
    semer(zn, 100, 0.05, (x, z) => { const s = sc(0.12, 0.45); ajoute("roc", x, z, { s: [s, s * 0.6, s], c: teinte(0xffffff, 0.4) }); });
    semer(zn, 10, 0.7, (x, z) => ajoute("buissonRase", x, z, { s: sc(0.6, 1.1), c: d_choix([0xc8d0b0, 0xe0e4cc]) }));
  }

  // ================= bâtir les InstancedMesh par carrés =================
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  let nbInstances = 0;
  for (const nom in listes) {
    const mod = d_modele(nom), parCase = new Map();
    for (const it of listes[nom]) {
      const k = Math.floor(it.x / DECOR_CASE) * 1000 + Math.floor(it.z / DECOR_CASE);
      let l = parCase.get(k); if (!l) parCase.set(k, l = []); l.push(it);
    }
    for (const items of parCase.values()) {
      const n = items.length, mats = new Float32Array(n * 16), cols = new Float32Array(n * 3), px = new Float32Array(n), pz = new Float32Array(n);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, sm = 0;
      items.forEach((it, i) => {
        const a = Array.isArray(it.s), sx = a ? it.s[0] : it.s, sy = a ? it.s[1] : it.s, sz = a ? it.s[2] : it.s;
        E.set(it.rx, it.ry, it.rz); Q.setFromEuler(E); P.set(it.x, it.y, it.z); S.set(sx, sy, sz);
        M4.compose(P, Q, S); M4.toArray(mats, i * 16);
        C.setHex(it.c === undefined ? 0xffffff : it.c); C.toArray(cols, i * 3);
        px[i] = it.x; pz[i] = it.z;
        x0 = Math.min(x0, it.x); x1 = Math.max(x1, it.x); y0 = Math.min(y0, it.y); y1 = Math.max(y1, it.y); z0 = Math.min(z0, it.z); z1 = Math.max(z1, it.z);
        sm = Math.max(sm, sx, sy, sz);
      });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + mod.rm * sm + 1;
      const sph = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), r);
      const fait = (geo) => { // un InstancedMesh à n places ; count = nombre d'instances utilisées
        const g = geo.clone(); g.boundingSphere = sph.clone();
        const mesh = new THREE.InstancedMesh(g, d_mat(mod.mat), n);
        mesh.instanceMatrix.array.set(mats); mesh.setColorAt(0, C); mesh.instanceColor.array.set(cols);
        mesh.castShadow = DECOR_OMBRES && mod.ombre; mesh.receiveShadow = !!mod.ombre;
        scene.add(mesh); return mesh;
      };
      const mesh = fait(mod.g), lo = mod.lo ? fait(mod.lo) : null;
      mesh.userData.decorNom = nom; if (lo) lo.userData.decorNom = nom;   // Codeur 352 : pour les mesures
      if (lo) lo.count = 0;
      chunks.push({ petit: mod.classe === "petit", mesh, lo, cx, cz, r, vue: DECOR_VUE[mod.classe], seuil: DECOR_LOD[mod.classe], mats, cols, px, pz, n, loin: lo ? new Uint8Array(n) : null, nbNear: n, force: true });
      nbInstances += n;
    }
  }

  // obstacles (troncs, rochers, clôtures, cadres)
  if (typeof monde.ajouterObstacles === "function") monde.ajouterObstacles(obsNouveaux);
  else if (monde.obstacles) for (const o of obsNouveaux) monde.obstacles.push(o);

  d_etat = { chunks, img: 0, lodT: -1e9, stats: { instances: nbInstances, meshes: chunks.length, obstacles: obsNouveaux.length } };
  d_majDetail(DEPART.x, DEPART.z); d_majVisibilite(DEPART.x, DEPART.z);
  return d_etat.stats;
}

function d_facteur() {
  let q = "haute";
  try { if (typeof niveauQualite === "function") q = niveauQualite(); } catch (e) { /* garde haute */ }
  return DECOR_QUALITE[q] || DECOR_QUALITE.haute;
}
function d_majVisibilite(px, pz) {
  const f = d_facteur().vue;
  for (const c of d_etat.chunks) {
    const v = Math.hypot(c.cx - px, c.cz - pz) - c.r < c.vue * f;
    c.mesh.visible = v && c.nbNear > 0; if (c.lo) c.lo.visible = v && c.nbNear < c.n;
  }
}
// niveaux de détail : chaque instance proche garde le modèle complet, les autres prennent le modèle simplifié (1 fois par seconde au plus)
function d_majDetail(px, pz) {
  const f = d_facteur(), lf = f.lod;
  for (const c of d_etat.chunks) {
    if (!c.lo) continue;
    const dc = Math.hypot(c.cx - px, c.cz - pz) - c.r;
    if (dc > c.vue * f.vue + 5) continue;             // masqué : on ne touche à rien
    const s = c.seuil * lf, dn = s * 0.92, df = s * 1.08;
    let change = c.force; c.force = false;
    const L = c.loin;
    for (let i = 0; i < c.n; i++) {
      const d = Math.hypot(c.px[i] - px, c.pz[i] - pz);
      const v = L[i] ? (d < dn ? 0 : 1) : (d > df ? 1 : 0);   // marge : pas d'aller-retour au bord
      if (v !== L[i]) { L[i] = v; change = true; }
    }
    if (!change) continue;
    const A = c.mesh.instanceMatrix.array, AC = c.mesh.instanceColor.array, B = c.lo.instanceMatrix.array, BC = c.lo.instanceColor.array;
    let a = 0, b = 0;
    const mq = c.petit && d_masque;
    for (let i = 0; i < c.n; i++) {
      if (mq && d_masquee(c.px[i], c.pz[i])) continue;   // photo souvenir : pas d'herbe entre la caméra et les sujets
      if (L[i]) { B.set(c.mats.subarray(i * 16, i * 16 + 16), b * 16); BC.set(c.cols.subarray(i * 3, i * 3 + 3), b * 3); b++; }
      else { A.set(c.mats.subarray(i * 16, i * 16 + 16), a * 16); AC.set(c.cols.subarray(i * 3, i * 3 + 3), a * 3); a++; }
    }
    c.nbNear = a; c.mesh.count = a; c.lo.count = b;
    c.mesh.instanceMatrix.needsUpdate = true; c.mesh.instanceColor.needsUpdate = true;
    c.lo.instanceMatrix.needsUpdate = true; c.lo.instanceColor.needsUpdate = true;
    c.mesh.visible = a > 0 && dc < c.vue * f.vue; c.lo.visible = b > 0 && dc < c.vue * f.vue;
  }
}

// photo souvenir (viseur.js) : cache temporairement les petits décors (herbe, fleurs...) dans un couloir de la caméra (a) vers les sujets (b), de rayon r.
// decorMasquer({ax,az,bx,bz,r}, x, z) les cache ; decorMasquer(null, x, z) remet tout. (x, z) : position du joueur.
let d_masque = null;
function d_masquee(x, z) {
  const m = d_masque, dx = m.bx - m.ax, dz = m.bz - m.az, l2 = dx * dx + dz * dz;
  const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((x - m.ax) * dx + (z - m.az) * dz) / l2)) : 0;
  return Math.hypot(x - (m.ax + dx * t), z - (m.az + dz * t)) < m.r;
}
function decorMasquer(m, px, pz) {
  d_masque = m || null;
  if (!d_etat) return;
  for (const c of d_etat.chunks) {
    if (!c.petit) continue;
    if (c.lo) { c.force = true; continue; }
    // pas de version simplifiée : on retasse les instances gardées (ou on remet tout)
    const proche = d_masque && (() => { const dx = d_masque.bx - d_masque.ax, dz = d_masque.bz - d_masque.az, l2 = dx * dx + dz * dz; const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((c.cx - d_masque.ax) * dx + (c.cz - d_masque.az) * dz) / l2)) : 0; return Math.hypot(c.cx - (d_masque.ax + dx * t), c.cz - (d_masque.az + dz * t)) < c.r + d_masque.r; })();
    if (!proche && !c.masque) continue;
    const A = c.mesh.instanceMatrix.array, AC = c.mesh.instanceColor.array;
    let k = 0;
    for (let i = 0; i < c.n; i++) {
      if (proche && d_masquee(c.px[i], c.pz[i])) continue;
      A.set(c.mats.subarray(i * 16, i * 16 + 16), k * 16); AC.set(c.cols.subarray(i * 3, i * 3 + 3), k * 3); k++;
    }
    c.masque = !!proche; c.nbNear = k; c.mesh.count = k;
    c.mesh.instanceMatrix.needsUpdate = true; c.mesh.instanceColor.needsUpdate = true;
    c.mesh.visible = k > 0;
  }
  if (px != null) { d_majDetail(px, pz); d_majVisibilite(px, pz); }
}

// herbe, feuilles, roseaux, fleurs, palmes : le vent est dans le matériau (uniforme de temps)
function majDecor(dt, t, joueurPos) {
  if (!d_etat) return;
  d_temps.value = t;
  d_etat.img++;
  const px = joueurPos ? joueurPos.x : 0, pz = joueurPos ? joueurPos.z : 0;
  if (d_etat.img % 10 === 1) d_majVisibilite(px, pz);
  const n = performance.now();
  if (n - d_etat.lodT >= 1000) { d_etat.lodT = n; d_majDetail(px, pz); d_majVisibilite(px, pz); }
}

// pepiniere.js : géométrie et matériau partagés d'un modèle d'arbre du décor (pour les petits arbres replantés) ; null si inconnu
function decorModeleArbre(nom) {
  try { if (!d_MODELES[nom]) return null; const m = d_modele(nom); return { g: m.g, mat: d_mat(m.mat), rm: m.rm }; } catch (e) { return null; }
}
