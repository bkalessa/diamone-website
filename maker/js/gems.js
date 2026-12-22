// Gem cuts, stone colours and the ray-traced gem material.
// Every length is in millimetres. A cut is described at 1 carat (diamond) and scaled from there.
const GEMS = (() => {
const T = THREE;
const PI = Math.PI;

// ---------- outlines: closed curve in (x, z), z = -1 end is "up" when worn ----------
const poly = pts => { // resample a polygon densely, keeping corners
  const out = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; for (let j = 0; j < 12; j++) out.push([p[0] + (q[0] - p[0]) * j / 12, p[1] + (q[1] - p[1]) * j / 12]); });
  return out;
};
const cutCorner = (w, h, c) => poly([[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]]);
const curve = (f, n = 120) => Array.from({length: n}, (_, i) => f(i / n * 2 * PI));
const OUT = {
  round: (w, h) => curve(t => [w * Math.sin(t), -h * Math.cos(t)]),
  cushion: (w, h) => curve(t => { const s = Math.sin(t), c = Math.cos(t); return [w * Math.sign(s) * Math.abs(s) ** .62, -h * Math.sign(c) * Math.abs(c) ** .62]; }),
  pear: (w, h) => curve(t => { const s = Math.sin(t); return [w * 1.04 * s * Math.abs(Math.sin(t / 2)) ** 1.1, -h * Math.cos(t)]; }),
  marquise: (w, h) => { const R = (h * h + w * w) / (2 * w), a = Math.asin(h / R), p = []; for (let i = 0; i < 60; i++) { const t = -a + 2 * a * i / 60; p.push([R * Math.cos(t) - (R - w), R * Math.sin(t)]); } for (let i = 0; i < 60; i++) { const t = -a + 2 * a * i / 60; p.push([-(R * Math.cos(t) - (R - w)), -R * Math.sin(t)]); } return p; },
  heart: (w, h) => curve(t => { const s = Math.sin(t), c = Math.cos(t); return [w * s ** 3, h * (-(13 * c - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 14.6 - .16)]; }),
  trillion: (w, h) => { const v = [0, 1, 2].map(k => { const a = -PI / 2 + k * 2 * PI / 3; return [Math.cos(a), Math.sin(a)]; }), p = []; for (let k = 0; k < 3; k++) { const c = v[(k + 2) % 3].map(x => -x * -1.1), A = v[k], B = v[(k + 1) % 3]; const a0 = Math.atan2(A[1] - c[1], A[0] - c[0]); let a1 = Math.atan2(B[1] - c[1], B[0] - c[0]); while (a1 < a0) a1 += 2 * PI; const r = Math.hypot(A[0] - c[0], A[1] - c[1]); for (let i = 0; i < 40; i++) { const a = a0 + (a1 - a0) * i / 40; p.push([(c[0] + r * Math.cos(a)) * w, (c[1] + r * Math.sin(a)) * h]); } } return p; },
  rect: (w, h) => poly([[-w, -h], [w, -h], [w, h], [-w, h]]),
  octa: (w, h) => cutCorner(w, h, Math.min(w, h) * .3),
  octaS: (w, h) => cutCorner(w, h, Math.min(w, h) * .5),
  taper: (w, h) => poly([[-w * .62, -h], [w * .62, -h], [w, h], [-w, h]])
};
// [name, outline, half width, half length, facet style]
const CUTS = {
  round:    ["Round", "round", 3.25, 3.25, "bril"],
  oval:     ["Oval", "round", 2.85, 3.95, "bril"],
  cushion:  ["Cushion", "cushion", 2.85, 2.95, "bril"],
  princess: ["Princess", "rect", 2.75, 2.75, "prin"],
  emerald:  ["Emerald", "octa", 2.45, 3.5, "step"],
  asscher:  ["Asscher", "octaS", 2.8, 2.8, "step"],
  radiant:  ["Radiant", "octa", 2.6, 3.25, "bril"],
  pear:     ["Pear", "pear", 2.75, 4.2, "bril"],
  marquise: ["Marquise", "marquise", 2.4, 4.9, "bril"],
  heart:    ["Heart", "heart", 3.3, 3.2, "heart"],
  trillion: ["Trillion", "trillion", 3.5, 3.5, "tri"],
  baguette: ["Baguette", "rect", 1.9, 4.1, "step"],
  taper:    ["Tapered baguette", "taper", 1.7, 3.6, "step"],
  lite:     ["Small round", "round", 3.25, 3.25, "lite"]
};
const CACHE = {};
function cut(k) {
  if (CACHE[k]) return CACHE[k];
  const [name, o, w, h, st] = CUTS[k];
  let pts = OUT[o](w, h);
  let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  if (area < 0) pts = pts.reverse();
  // arc-length sampling with outward normals
  const seg = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const len = seg.reduce((a, b) => a + b, 0), acc = [0]; seg.forEach(s => acc.push(acc[acc.length - 1] + s));
  const at = s => { s = ((s % 1) + 1) % 1 * len; let i = 0; while (acc[i + 1] < s && i < pts.length - 1) i++; const f = (s - acc[i]) / (seg[i] || 1), p = pts[i], q = pts[(i + 1) % pts.length]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
  const nrm = (s, e = .012) => { const a = at(s - e), b = at(s + e), x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [z / l, -x / l]; };
  const supp = u => Math.max(...pts.map(p => p[0] * u[0] + p[1] * u[1]));
  const c = {k, name, w, h, pts, at, nrm, supp, len, R: Math.min(w, h)};
  // point on the outline pushed out by d and scaled by f
  c.off = (s, d = 0, f = 1) => { const p = at(s), n = nrm(s); return [p[0] * f + n[0] * d, p[1] * f + n[1] * d]; };
  facet(c, st);
  return CACHE[k] = c;
}
function facet(c, st) {
  const R = c.R, P = [], add = (n, w) => { const l = Math.hypot(...n); P.push([n[0] / l, n[1] / l, n[2] / l, w / l]); };
  // slope is given for a round stone; "keel" keeps the slope constant so long step cuts get a keel line
  const crown = (u, rho, y, tan, keel) => { const h = c.supp(u), t = keel ? tan : tan * R / h; add([u[0] * t, 1, u[1] * t], t * rho * h + y); };
  const pav = (u, rho, y, tan, keel) => { const h = c.supp(u), t = keel ? tan : tan * R / h; add([u[0] * t, -1, u[1] * t], t * rho * h - y); };
  const wall = u => add([u[0], 0, u[1]], c.supp(u));
  const g = .03 * R, dir = (n, ph) => Array.from({length: n}, (_, i) => c.nrm((i + ph) / n, .004 + .02 / n * 8));
  const D = a => Math.tan(a * PI / 180);
  let hc = .33 * R;
  if (st === "bril" || st === "tri" || st === "heart") {
    const m = st === "tri" ? 9 : 8;
    add([0, 1, 0], hc);
    dir(m, 0).forEach(u => { crown(u, 1, g, D(33.5)); pav(u, 1, -g, D(41)); });
    dir(m, .5).forEach(u => crown(u, .55, hc, D(20)));
    dir(m * 2, .5).forEach(u => { crown(u, 1, g * .7, D(40)); pav(u, 1, -g * .7, D(42.6)); });
    dir(m * 2, 0).forEach(wall); dir(m * 2, .5).forEach(wall);
  } else if (st === "lite") {
    hc = .3 * R; add([0, 1, 0], hc);
    dir(8, 0).forEach(u => { crown(u, 1, g, D(34)); pav(u, 1, -g, D(41)); wall(u); });
    dir(8, .5).forEach(u => { pav(u, 1, -g, D(42)); wall(u); });
  } else {
    const sides = []; c.pts.forEach((p, i) => { const q = c.pts[(i + 1) % c.pts.length], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); if (l < 1e-6) return; const u = [z / l, -x / l]; if (!sides.some(v => Math.hypot(v[0] - u[0], v[1] - u[1]) < .01)) sides.push(u); });
    hc = .3 * R; add([0, 1, 0], hc);
    sides.forEach(u => {
      wall(u);
      if (st === "step") {
        crown(u, 1, g, D(47), 1); crown(u, 1 - .1 * R / c.supp(u), g + .1 * R, D(36), 1); crown(u, 1 - .24 * R / c.supp(u), g + .2 * R, D(24), 1);
        const h = c.supp(u); pav(u, 1, -g, D(54), 1); pav(u, 1 - .22 * R / h, -g - .3 * R, D(44), 1); pav(u, 1 - .52 * R / h, -g - .59 * R, D(37), 1);
      } else {
        crown(u, 1, g, D(38)); crown(u, .8, g + .15 * R, D(26)); pav(u, 1, -g, D(58));
        const a = Math.atan2(u[1], u[0]); [[.16, 47], [.34, 43.5]].forEach(([o, t]) => [-o, o].forEach(e => pav([Math.cos(a + e), Math.sin(a + e)], .9, -g, D(t))));
      }
    });
  }
  c.planes = P; c.top = hc;
  c.geo = st === "heart" ? heartGeo(c) : hull(P, Math.max(c.w, c.h) * 3);
  c.geo.computeBoundingBox(); c.depth = -c.geo.boundingBox.min.y;
}
// mesh of the solid bounded by the planes, one flat polygon per facet
function hull(P, S) {
  const v = [], n = [];
  P.forEach((a, i) => {
    const N = new T.Vector3(a[0], a[1], a[2]), o = N.clone().multiplyScalar(a[3]);
    const U = new T.Vector3(Math.abs(N.y) < .9 ? 0 : 1, Math.abs(N.y) < .9 ? 1 : 0, 0).cross(N).normalize(), V = N.clone().cross(U);
    let poly = [[-S, -S], [S, -S], [S, S], [-S, S]].map(([x, y]) => o.clone().addScaledVector(U, x).addScaledVector(V, y));
    for (let j = 0; j < P.length && poly.length; j++) {
      if (j === i) continue;
      const b = P[j], d = poly.map(p => b[0] * p.x + b[1] * p.y + b[2] * p.z - b[3]), out = [];
      poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], dp = d[k], dq = d[(k + 1) % poly.length]; if (dp <= 1e-7) out.push(p); if ((dp < -1e-7 && dq > 1e-7) || (dp > 1e-7 && dq < -1e-7)) out.push(p.clone().lerp(q, dp / (dp - dq))); });
      poly = out;
    }
    for (let k = 1; k + 1 < poly.length; k++) [poly[0], poly[k], poly[k + 1]].forEach(p => { v.push(p.x, p.y, p.z); n.push(N.x, N.y, N.z); });
  });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); return g;
}
function heartGeo(c) {
  const N = 26, o = Array.from({length: N}, (_, i) => c.at(i / N)), v = [], cz = .02 * c.h, tri = (...p) => p.forEach(q => v.push(...q));
  const sc = (p, f, y) => [p[0] * f, y, cz + (p[1] - cz) * f], g = .03 * c.R, top = [0, c.top, cz], cul = [0, -.88 * c.R, cz + .1 * c.h];
  for (let i = 0; i < N; i++) {
    const a = o[i], b = o[(i + 1) % N], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const A = [a[0], g, a[1]], B = [b[0], g, b[1]], A2 = [a[0], -g, a[1]], B2 = [b[0], -g, b[1]], tA = sc(a, .6, c.top), tB = sc(b, .6, c.top), cm = sc(m, .84, c.top * .62), pm = sc(m, .5, -.5 * c.R);
    tri(A, cm, B); tri(A, tA, cm); tri(cm, tB, B); tri(tA, tB, cm); tri(tA, top, tB);
    tri(A2, A, B); tri(A2, B, B2); tri(A2, B2, pm); tri(A2, pm, cul); tri(pm, B2, cul);
  }
  const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(v, 3)); G.computeVertexNormals(); return G;
}

// ---------- stones: name, swatch, index of refraction, light absorbed per mm (r,g,b), specific gravity, fire ----------
const STONES = {
  wd: ["White diamond", "#f4f7fa", 2.42, [.004, .002, .0], 3.52, .035],
  yd: ["Fancy yellow diamond", "#f7d548", 2.42, [.0, .04, .3], 3.52, .03],
  pd: ["Fancy pink diamond", "#f4a9c4", 2.42, [.0, .105, .04], 3.52, .03],
  bld: ["Fancy blue diamond", "#8fc0ea", 2.42, [.13, .045, .0], 3.52, .03],
  gd: ["Fancy green diamond", "#a5d8a0", 2.42, [.11, .0, .1], 3.52, .03],
  cd: ["Champagne diamond", "#d9b48a", 2.42, [.012, .065, .16], 3.52, .03],
  bd: ["Black diamond", "#1c1c20", 2.42, [9, 9, 9], 3.52, 0],
  sa: ["Blue sapphire", "#2145c8", 1.77, [.75, .4, .035], 4.0, .012],
  psa: ["Pink sapphire", "#e3489a", 1.77, [.02, .42, .13], 4.0, .012],
  ysa: ["Yellow sapphire", "#f2c230", 1.77, [.01, .07, .7], 4.0, .012],
  pad: ["Padparadscha", "#f58c6e", 1.77, [.0, .1, .13], 4.0, .012],
  ru: ["Ruby", "#c8102e", 1.77, [.03, .95, .65], 4.0, .012],
  em: ["Emerald", "#0f8b52", 1.58, [1.25, .23, .5], 2.72, .01],
  ts: ["Tsavorite", "#2fb35a", 1.74, [.5, .03, .4], 3.6, .014],
  tz: ["Tanzanite", "#5b4fd1", 1.7, [.32, .42, .03], 3.35, .014],
  aq: ["Aquamarine", "#8fd8e8", 1.58, [.16, .03, .0], 2.72, .01],
  mo: ["Morganite", "#f2b8a6", 1.59, [.0, .075, .085], 2.8, .01],
  pt: ["Pink tourmaline", "#ec6a9a", 1.63, [.01, .28, .12], 3.06, .012],
  pa: ["Paraíba tourmaline", "#2fd6d1", 1.63, [.5, .012, .02], 3.06, .012],
  ga: ["Garnet", "#8c1626", 1.76, [.12, 1.1, .85], 3.9, .016],
  ci: ["Citrine", "#f0a530", 1.55, [.01, .13, .75], 2.65, .01],
  am: ["Amethyst", "#9a4fd0", 1.55, [.17, .4, .04], 2.65, .01],
  pe: ["Peridot", "#9cc63b", 1.67, [.16, .03, .55], 3.34, .014],
  to: ["Blue topaz", "#58b4ea", 1.62, [.26, .06, .0], 3.55, .01],
  pl: ["White pearl", "#f3ead9", 0, null, 2.7, 0],
  tp: ["Tahitian pearl", "#4c5257", 0, null, 2.7, 0],
  gp: ["Golden pearl", "#e0b765", 0, null, 2.7, 0]
};
const isPearl = k => !STONES[k][2];
// linear scale of a stone of ct carats against the 1 ct diamond outline
const scale = (ct, k) => Math.cbrt(ct * 3.52 / STONES[k][4]);
const pearlMM = ct => 2 * Math.cbrt(ct * 200 / 2.7 * .75 / PI);

const VERT = `
varying vec3 vL; varying vec3 vN; varying vec3 vC; varying mat3 vM;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.0);
  mat3 a = mat3(m); float s2 = dot(a[0], a[0]);
  vC = (cameraPosition - m[3].xyz) * a / s2;
  vM = a / sqrt(s2); vL = position; vN = normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `
uniform vec4 P[NP]; uniform float ior; uniform float fire; uniform vec3 absorb; uniform float dark;
varying vec3 vL; varying vec3 vN; varying vec3 vC; varying mat3 vM;
float box(vec3 d, vec3 l, float c, float i){ return i * smoothstep(c, c + .035, dot(d, l)); }
float env(vec3 d){
  float b = .07 + .4 * smoothstep(-.4, 1., d.y);
  b += box(d, vec3(0., .995, .1), .945, 3.6);
  b += box(d, vec3(.62, .62, .48), .955, 4.6);
  b += box(d, vec3(-.66, .5, .56), .965, 4.2);
  b += box(d, vec3(-.3, .8, -.52), .96, 3.4);
  b += box(d, vec3(.45, .55, -.7), .96, 3.6);
  b += box(d, vec3(.93, .1, .35), .96, 2.6);
  b += box(d, vec3(-.95, .05, .3), .96, 2.4);
  b += box(d, vec3(.2, .3, .93), .98, 3.4);
  b += box(d, vec3(-.35, -.15, .925), .975, 1.5);
  b += box(d, vec3(.3, -.6, .74), .96, 1.1);
  b += box(d, vec3(-.5, -.7, -.5), .95, .9);
  float a = atan(d.z, d.x); b *= .78 + .22 * sin(a * 14.) * sin(d.y * 17. + 1.);
  return b * (1. - .72 * smoothstep(.955, .985, dot(d, normalize(cameraPosition))));
}
float fres(float c, float f0){ float x = 1. - clamp(c, 0., 1.); float y = x * x; return f0 + (1. - f0) * y * y * x; }
void main(){
  vec3 V = normalize(vL - vC), N = normalize(vN);
  if (dot(N, V) > 0.) N = -N;
  float f0 = (ior - 1.) / (ior + 1.); f0 *= f0;
  float F = fres(-dot(N, V), f0);
  vec3 col = vec3(F * env(vM * reflect(V, N)) * (1. + dark * .9));
  vec3 D = refract(V, N, 1. / ior), p = vL; float thr = 1. - F, path = 0.;
  if (dark < .5) {
    for (int b = 0; b < NB; b++) {
      float t = 1e5; vec3 n = N;
      for (int i = 0; i < NP; i++) { float dn = dot(P[i].xyz, D); if (dn > 1e-4) { float s = (P[i].w - dot(P[i].xyz, p)) / dn; if (s < t) { t = s; n = P[i].xyz; } } }
      t = max(t, 0.); p += D * t; path += t;
      vec3 tint = exp(-absorb * path), r = refract(D, -n, ior);
      if (dot(r, r) > .01) {
        float f = fres(dot(r, n), f0);
        vec3 r1 = refract(D, -n, ior - fire), r2 = refract(D, -n, ior + fire); if (dot(r2, r2) < .01) r2 = r;
        col += thr * (1. - f) * tint * vec3(env(vM * r1), env(vM * r), env(vM * r2)); thr *= f;
      }
      D = reflect(D, n);
      if (b == NB - 1) col += thr * tint * env(vM * D) * .75;
      if (thr < .02) break;
    }
  } else col += vec3(.006);
  gl_FragColor = vec4(col * 1.05, 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const MC = {};
function material(cutK, stoneK, bounces = 5) {
  const id = cutK + stoneK; if (MC[id]) return MC[id];
  const s = STONES[stoneK];
  if (isPearl(stoneK)) return MC[id] = new T.MeshPhysicalMaterial({color: new T.Color(s[1]).convertSRGBToLinear(), roughness: .3, metalness: stoneK === "pl" ? .05 : .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .95});
  const c = cut(cutK);
  return MC[id] = new T.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, defines: {NP: c.planes.length, NB: cutK === "lite" ? 3 : bounces},
    uniforms: {P: {value: c.planes.map(p => new T.Vector4(...p))}, ior: {value: s[2]}, fire: {value: s[5]}, absorb: {value: new T.Vector3(...s[3])}, dark: {value: stoneK === "bd" ? 1 : 0}}});
}
return {CUTS, STONES, cut, material, scale, isPearl, pearlMM};
})();
