// Builds a piece of jewellery (a THREE.Group, in millimetres) from a plain settings object.
const JEWEL = (() => {
const T = THREE, PI = Math.PI, D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const {cut, material, scale, isPearl, pearlMM} = GEMS;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

const METALS = {
  yg: ["18K yellow gold", "#f6cf7c"], wg: ["18K white gold", "#eceae6"], rg: ["18K rose gold", "#f3bfa6"],
  y21: ["21K yellow gold", "#f7c860"], y24: ["24K yellow gold", "#fbc54c"], pt: ["Platinum", "#dcdee1"], ag: ["925 silver", "#eeeeec"], bk: ["Black rhodium gold", "#3a3a3e"]
};
const FINISH = {polished: "Polished", satin: "Satin", brushed: "Brushed", hammered: "Hammered"};

// ---------- metal surfaces ----------
let TEX = {};
function bump(kind) {
  if (TEX[kind]) return TEX[kind];
  const c = document.createElement("canvas"), n = c.width = c.height = 256, x = c.getContext("2d");
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = "#808080"; x.fillRect(0, 0, n, n);
  if (kind === "hammered") for (let i = 0; i < 150; i++) { const px = R() * n, py = R() * n, r = 14 + R() * 16; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); g.addColorStop(0, "rgba(20,20,20,.55)"); g.addColorStop(.8, "rgba(120,120,120,.25)"); g.addColorStop(1, "rgba(220,220,220,0)"); x.fillStyle = g; x.beginPath(); x.arc(px + ox, py + oy, r, 0, 7); x.fill(); } }
  else for (let i = 0; i < 900; i++) { const v = R() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(0, R() * n, n, 1); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return TEX[kind] = t;
}
const MM = {};
function metalMat(m, f) {
  return MM[m + f] || (MM[m + f] = new T.MeshStandardMaterial(Object.assign({color: new T.Color(METALS[m][1]).convertSRGBToLinear(), metalness: 1, envMapIntensity: 1.2, side: T.DoubleSide},
    f === "polished" ? {roughness: .07} : f === "satin" ? {roughness: .36} : f === "brushed" ? {roughness: .3, bumpMap: bump("brushed"), bumpScale: .02} : {roughness: .17, bumpMap: bump("hammered"), bumpScale: .12})));
}
const UNIT = {}; // shared small geometries
const unit = (k, f) => UNIT[k] || (UNIT[k] = f());

// ---------- collector ----------
class Build {
  constructor(S) { this.S = S; this.g = new T.Group(); this.m = new T.Matrix4(); this.inst = {}; this.list = {}; this.vol = 0; this.band = metalMat(S.metal, S.finish || "polished"); this.head = metalMat(S.head && S.head !== "same" ? S.head : S.metal, "polished"); }
  in(m, f) { const o = this.m; this.m = o.clone().multiply(m); const r = f(); this.m = o; return r; }
  metal(geo, mat = this.head) { this.vol += (geo.userData.vol || 0); const x = new T.Mesh(geo, mat); x.matrixAutoUpdate = false; x.matrix.copy(this.m); this.g.add(x); return x; }
  push(key, geo, mat, m) { (this.inst[key] || (this.inst[key] = {geo, mat, a: []})).a.push(this.m.clone().multiply(m)); }
  bead(p, r) { this.push("bead", unit("bead", () => new T.SphereGeometry(1, 14, 10)), this.head, new T.Matrix4().compose(p, new T.Quaternion(), V(r, r, r))); }
  count(cutK, k, ct, n = 1) { const id = [k, cutK === "lite" ? "round" : cutK, ct < .1 ? ct.toFixed(3) : ct.toFixed(2)].join("|"); this.list[id] = (this.list[id] || 0) + n; }
  // one stone with its table facing local +y of the frame m. s = scale from the 1 ct outline
  stone(cutK, k, s, m, o = {}) {
    if (isPearl(k)) { const r = (o.mm || cut(cutK).R * 2 * s) / 2; this.push("p" + k, unit("pearl", () => new T.SphereGeometry(1, 40, 28)), material("round", k), m.clone().multiply(new T.Matrix4().compose(V(0, o.sit ?? r * .35, 0), new T.Quaternion(), V(r, r, r)))); if (!o.quiet) this.count("round", k, (r * 2 / 6.2) ** 3 * 1.7); return; }
    const small = cutK === "round" && cut("round").R * 2 * s < 3.6, ck = small ? "lite" : cutK, c = cut(ck);
    const ms = m.clone().scale(V(s, s, s));
    this.push(ck + k, c.geo, material(ck, k, s > .75 ? 6 : 4), ms);
    if (o.collet) this.push("col" + cutK, unit("col" + cutK, () => loft(cut(cutK), [[[.93, 0, -.02], [.86, 0, -.35 * c.R], [.5, 0, -.95 * c.R]]])), this.head, ms);
    if (o.beads) { const n = o.beads, f = this.S; for (let i = 0; i < n; i++) { const p = cut(cutK).off((i + (o.phase ?? .5)) / n, .02); const r = o.beadR || .13 / s; const q = V(p[0], .1, p[1]).multiplyScalar(s).applyMatrix4(m); this.bead(q, r * s); } }
    if (!o.quiet) this.count(cutK, k, s ** 3 * STONE_SG(k) / 3.52);
  }
  done() {
    const V3 = {bead: 4.19, bandbead: 4.19, cb: 4.19, lk: 1.1, pc: 1.75}; // volume of one unit part
    for (const k in this.inst) { const u = V3[k] ?? (k.startsWith("col") ? 9 : 0); if (u) this.inst[k].a.forEach(m => this.vol += u * Math.abs(m.determinant())); }
    for (const k in this.inst) { const {geo, mat, a} = this.inst[k], x = new T.InstancedMesh(geo, mat, a.length); a.forEach((m, i) => x.setMatrixAt(i, m)); x.frustumCulled = false; this.g.add(x); }
    return this.g;
  }
}
const STONE_SG = k => GEMS.STONES[k][4];
const at = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
const frame = (p, X, Y, Z) => new T.Matrix4().makeBasis(X.clone().normalize(), Y.clone().normalize(), Z.clone().normalize()).setPosition(p);
const spinY = a => new T.Matrix4().makeRotationY(a);
// frame whose y faces the viewer (+Z), local -z is world up
const FACE = new T.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0));

// ---------- surfaces ----------
function grid(rows, closeU, uv) { // rows[i][j] = Vector3; smooth surface
  const nu = rows.length, nv = rows[0].length, p = [], u = [], ix = [], nn = closeU ? nu : nu - 1;
  const R = closeU ? [...rows, rows[0]] : rows;
  R.forEach((r, i) => r.forEach((q, j) => { p.push(q.x, q.y, q.z); const w = uv ? uv(i, j) : [i / nn, j / (nv - 1)]; u.push(w[0], w[1]); }));
  for (let i = 0; i < nn; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, b = a + nv; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (closeU) { const n = g.attributes.normal; for (let j = 0; j < nv; j++) { const a = j, b = nn * nv + j, x = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, x.x, x.y, x.z); n.setXYZ(b, x.x, x.y, x.z); } }
  return g;
}
function join(gs) { // merge indexed geometries with position, normal and uv
  const p = [], n = [], u = [], ix = []; let o = 0;
  gs.forEach(g => { const P = g.attributes.position; p.push(...P.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); g.index.array.forEach(i => ix.push(i + o)); o += P.count; g.dispose(); });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
// strips of rings [factor, offset, y] following a stone's outline
function loft(c, strips, k = 1, n = 72) {
  const g = join(strips.map(st => grid(Array.from({length: n}, (_, i) => st.map(([f, d, y]) => { const p = c.off(i / n, d / k, f); return V(p[0] * k, y, p[1] * k); })), true)));
  g.userData.vol = area(g) * .38; return g; // walls about 0.75 mm thick, counted on both faces
}
const tube = (pts, r, closed = false, seg = 48, sides = 10) => { const c = new T.CatmullRomCurve3(pts, closed, "centripetal"), g = new T.TubeGeometry(c, seg, r, sides, closed); g.userData.vol = PI * r * r * c.getLength(); return g; };
const area = g => { const p = g.attributes.position, i = g.index.array, a = V(), b = V(), c = V(); let s = 0; for (let j = 0; j < i.length; j += 3) { a.fromBufferAttribute(p, i[j]); b.fromBufferAttribute(p, i[j + 1]).sub(a); c.fromBufferAttribute(p, i[j + 2]).sub(a); s += b.cross(c).length() / 2; } return s; };
const ringTube = (c, k, f, d, y, r) => tube(Array.from({length: 40}, (_, i) => { const p = c.off(i / 40, d / k, f); return V(p[0] * k, y, p[1] * k); }), r, true, 96, 8);

// ---------- claws ----------
function clawAt(c, n) {
  const e = {pear: [-90, 28, 152, 75, 105], marquise: [-90, 90, 0, 180], heart: [90, 0, 180, -55, -125], trillion: [-90, 30, 150]}[c.k];
  let a = e || (n === 6 ? [0, 60, 120, 180, 240, 300].map(x => x + 30) : n === 8 ? [36, 54, 126, 144, 216, 234, 306, 324] : n === -4 ? [0, 90, 180, 270] : [45, 135, 225, 315]);
  if (c.k === "pear" && n !== 6) a = [-90, 35, 145];
  if (c.k === "marquise" && n >= 6) a = [-90, 90, 25, 155, 205, 335];
  return a.map(d => { const u = Math.cos(d * D2R), w = Math.sin(d * D2R), corner = ["rect", "step", "prin"].some(() => false); let best = 0, bd = 9; for (let i = 0; i < 240; i++) { const p = c.at(i / 240), x = p[0] / c.w, y = p[1] / c.h, l = Math.hypot(x, y), dd = 1 - (x * u + y * w) / l; if (dd < bd) { bd = dd; best = i / 240; } } return best; });
}
const isFixed = S => S.type === "necklace" && S.base === "pendant" && S.hang === "fixed";
function claws(B, c, s, n, baseY, r) {
  const R = c.R * s, dp = c.depth * s, top = c.top * s;
  clawAt(c, n).forEach(q => {
    const p = f => { const a = c.off(q, 0, f); return [a[0] * s, a[1] * s]; }, o = c.off(q, r * .55 / s), g = [o[0] * s, o[1] * s];
    const b = p(.3), m = p(.8), t = c.off(q, -.2 * c.R), tp = [t[0] * s, t[1] * s];
    const yb = Math.min(baseY, -dp * .95);
    B.metal(tube([V(b[0], yb, b[1]), V(m[0], -dp * .5, m[1]), V(g[0], -.02 * R, g[1]), V(g[0] * .985, top * .45, g[1] * .985), V(tp[0], top * .8, tp[1])], r, false, 26, 9));
    B.bead(V(tp[0], top * .78, tp[1]), r * 1.12);
  });
}
function setting(B, c, s, kind, baseY) {
  const R = c.R * s, dp = c.depth * s, r = clamp(.17 + R * .05, .22, .46);
  if (kind === "bezel") {
    const w = isFixed(B.S) ? clamp(R * .34, .55, 1.15) : clamp(R * .16, .45, 1), y1 = c.top * s * .45;
    B.metal(loft(c, [[[1, -.06, 0], [1, -.03, y1]], [[1, -.03, y1], [1, w * .3, y1 + .1], [1, w * .7, y1 + .06], [1, w, y1 - .12]], [[1, w, y1 - .12], [1, w, -.25 * R], [.86, w * .8, -.55 * dp], [.55, w * .5, Math.min(baseY, -dp)]]], s));
    return w;
  }
  const n = {claw6: 6, double: 8, compass: -4}[kind] || 4;
  claws(B, c, s, n, baseY, kind === "double" ? r * .72 : r);
  B.metal(ringTube(c, s, .7, 0, -dp * .52, r * .62));
  if (-baseY > dp * .7) B.metal(ringTube(c, s, .46, 0, -dp * .86, r * .62));
  return r;
}

// ---------- the head: a centre stone with its surrounding design ----------
// drawn in the current frame, girdle at y = 0, table facing +y. Returns half sizes {x, z}
function head(B, o) {
  const S = B.S, k = o.stone, a = o.accent, dsg = o.design || "none", pearl = isPearl(k);
  const ck = pearl ? "round" : o.cut, c = cut(ck);
  let s = pearl ? pearlMM(o.ct) / 2 / 3.25 : scale(o.ct, k);
  const base = o.baseY ?? -c.depth * s;
  const R = c.R * s, size = (x, z) => ({x: x, z: z, top: c.top * s, dp: c.depth * s});
  const centre = (kk = k, y = 0, ss = s, cc = ck) => {
    if (isPearl(kk)) { B.stone("round", kk, ss, at(0, y, 0), {mm: 6.5 * ss, sit: 6.5 * ss * .32}); B.metal(loft(cut("round"), [[[.62, 0, -.1 * R], [.5, 0, -.35 * R], [.2, 0, Math.min(base, -R * .6)]]], ss)); return .1; }
    B.stone(cc, kk, ss, at(0, y, 0)); return B.in(at(0, y, 0), () => setting(B, cut(cc), ss, o.setting, base - y));
  };
  // stones on a ring around the outline. mm = diameter
  const round = (cc, ss, off, mm, y, st, opt = {}) => {
    const L = (cc.len * ss + 2 * PI * off), n = opt.n || Math.round(L / (mm * (opt.gap || 1.0))), kk = mm / 6.5;
    for (let i = 0; i < n; i++) { const p = cc.off((i + (opt.ph || 0)) / n, off / ss); B.stone("round", st, kk, at(p[0] * ss, y + mm * .07, p[1] * ss), {beads: opt.beads ?? 2, phase: .0, beadR: .5}); }
    if (!opt.bare) B.metal(loft(cc, [[[1, off - mm * .56, y - mm * .02], [1, off - mm * .5, y - mm * .5]], [[1, off - mm * .5, y - mm * .5], [1, off + mm * .45, y - mm * .5]], [[1, off + mm * .45, y - mm * .5], [1, off + mm * .58, y - mm * .2], [1, off + mm * .56, y - mm * .02]], [[1, off - mm * .56, y - mm * .03], [1, off + mm * .56, y - mm * .03]]], ss));
    return n;
  };
  // larger stones standing around the centre, long side pointing out
  const rays = (cc2, len, n, off, st, y, ph = 0, tilt = .16, flip = false) => {
    const q = cut(cc2), ks = len / 2 / q.h;
    for (let i = 0; i < n; i++) {
      const e = c.off((i + ph) / n, (off + len / 2) / s), nn = c.nrm((i + ph) / n, .03), out = V(nn[0], -tilt, nn[1]).normalize(), up = V(nn[0] * tilt, 1, nn[1] * tilt).normalize(), Z = out.clone().multiplyScalar(flip ? -1 : 1), X = up.clone().cross(Z);
      B.stone(cc2, st, ks, frame(V(e[0] * s, y - tilt * len * .3, e[1] * s), X, up, Z), {collet: 1, beads: 4, beadR: .26 / ks});
      const t = c.off((i + ph) / n, off / s, 1); B.metal(tube([V(0, Math.max(base, -c.depth * s), 0), V(t[0] * s * .6, -c.depth * s * .62, t[1] * s * .6), V(e[0] * s, y - q.depth * ks * .8, e[1] * s)], .34, false, 14, 7));
    }
  };
  const hx = c.w * s, hz = c.h * s;
  switch (dsg) {
    case "halo": { const w = centre(), m = clamp(R * .36, 1.1, 1.7), off = m / 2 + .3 + (o.setting === "bezel" ? w : 0); round(c, s, off, m, -.12 * R, a); return size(hx + off + m / 2, hz + off + m / 2); }
    case "double": { const w = centre(), m = clamp(R * .32, 1, 1.5), off = m / 2 + .3 + (o.setting === "bezel" ? w : 0); round(c, s, off, m, -.1 * R, a); round(c, s, off + m * 1.18, m, -.24 * R, o.accent2 || a); const e = off + m * 1.7; return size(hx + e, hz + e); }
    case "scallop": { centre(); const m = clamp(R * .62, 1.6, 2.6), n = Math.max(8, Math.round((c.len * s + PI * m) / (m * 1.12))), off = m * .52 + .15; for (let i = 0; i < n; i++) { const p = c.off(i / n, off / s); B.stone("round", a, m / 6.5, at(p[0] * s, -.2 * R, p[1] * s), {collet: 1, beads: 3, beadR: .38}); } B.metal(loft(c, [[[.8, 0, -.45 * R], [1, off, -.2 * R - m * .42], [1, off + .2, -.2 * R - m * .5], [.7, 0, -.8 * R]]], s)); return size(hx + off + m / 2, hz + off + m / 2); }
    case "hidden": { centre(); round(c, s, -R * .12, clamp(R * .3, .9, 1.3), -.52 * R, a, {beads: 0}); return size(hx, hz); }
    case "ballerina": { centre(); const len = clamp(R * .95, 2.4, 4.6), w = len * 2 * 1.7 / (2 * 3.6), n = Math.round((c.len * s + 2 * PI * (len * .5)) / (w * 1.12)); rays("taper", len, n, .3, a, -.18 * R, 0, .22); return size(hx + len + .3, hz + len + .3); }
    case "petals": { centre(); const len = clamp(R * 1.35, 3, 7.5), n = ck === "marquise" || ck === "pear" ? 10 : 8; rays("marquise", len, n, .1, a, -.2 * R, .5, .2); return size(hx + len, hz + len); }
    case "blossom": { centre(); const len = clamp(R * 1.55, 3.4, 8); rays("pear", len, 6, 0, a, -.22 * R, 0, .22); return size(hx + len, hz + len); }
    case "starburst": { centre(); const len = clamp(R * 1.5, 3.4, 8.5); rays("marquise", len, 8, .1, a, -.2 * R, 0, .1); const m = clamp(R * .42, 1.2, 2.2); for (let i = 0; i < 8; i++) { const p = c.off((i + .5) / 8, (m * .6 + .1) / s); B.stone("round", o.accent2 || a, m / 6.5, at(p[0] * s, -.15 * R, p[1] * s), {collet: 1, beads: 3, beadR: .4}); } return size(hx + len, hz + len); }
    case "snow": { centre(); const len = clamp(R * 1.05, 2.4, 5); rays("marquise", len, 6, .1, a, -.18 * R, 0, .05); const m = clamp(R * .5, 1.3, 2.4); for (let i = 0; i < 6; i++) { const p = c.off(i / 6, (len + m * .55) / s); B.stone("round", a, m / 6.5, at(p[0] * s, -.2 * R, p[1] * s), {collet: 1, beads: 4, beadR: .4}); const q = c.off((i + .5) / 6, (m * .6) / s); B.stone("round", o.accent2 || a, m / 6.5, at(q[0] * s, -.15 * R, q[1] * s), {collet: 1, beads: 3, beadR: .4}); } return size(hx + len + m, hz + len + m); }
    case "cluster": {
      centre(); const u = [[.98, .62, 0], [.62, .5, .13], [1.0, .42, .27], [.5, .66, .4], [.8, .46, .55], [.7, .58, .68], [.95, .4, .82], [.55, .5, .91]];
      u.forEach(([y, m, q], i) => { const mm = clamp(R * m * 1.5, 1.3, 4), p = c.off(q, (mm * .5 + .1) / s), st = i % 3 === 1 ? (o.accent2 || a) : a; B.stone("round", st, mm / 6.5, at(p[0] * s, -.3 * R * y, p[1] * s), {collet: 1, beads: 4, beadR: .32}); });
      return size(hx + R * .9, hz + R * .9); }
    case "clover": { // four hearts meeting at a small round
      const L = hz * 1.0, q = cut("heart"), ks = L * 1.25 / 2 / q.h, r0 = L * .84; [0, 1, 2, 3].forEach(i => { const an = PI / 4 + i * PI / 2, out = V(Math.cos(an), 0, Math.sin(an)), Z = out.clone().multiplyScalar(-1); B.stone("heart", k, ks, frame(out.clone().multiplyScalar(r0), V(0, 1, 0).cross(Z), V(0, 1, 0), Z), {collet: 1, beads: 5, beadR: .24 / ks, phase: 0}); B.metal(tube([V(0, -.6 * R, 0), out.clone().multiplyScalar(r0).setY(-q.depth * ks * .8)], .4, false, 8, 7)); });
      B.stone("round", a, L * .3 / 6.5 * 1.3, at(0, .15 * L, 0), {collet: 1, beads: 4, beadR: .3}); return size(L * 1.6, L * 1.6); }
    case "butterfly": {
      const L = hz * 1.9; [[-48, 1, "pear", k], [38, .72, "pear", k]].forEach(([an, f, cc, st]) => [1, -1].forEach(sd => { const q = cut(cc), len = L * f, ks = len / 2 / q.h, A = an * D2R, out = V(Math.cos(A) * sd, .22, Math.sin(A)).normalize(), up = V(-sd * .22 * Math.cos(A), 1, 0).normalize(), X = up.clone().cross(out).normalize(), Y = out.clone().cross(X); const ce = out.clone().multiplyScalar(len * .5 + .7); B.stone(cc, st, ks, frame(ce, X, Y, out), {collet: 1, beads: 5, beadR: .26 / ks, phase: 0}); B.metal(tube([V(0, -.5 * R, 0), ce.clone().setY(ce.y - q.depth * ks * .8)], .4, false, 8, 7)); }));
      const q = cut("marquise"), ks = L * .5 / 2 / q.h * 1.15; B.stone("marquise", a, ks * .8, at(0, .5, 0), {collet: 1, beads: 2, phase: 0, beadR: .3 / ks}); return size(L * .95, L * .95); }
    case "crescent": {
      const rr = Math.max(hx, hz) + 2.6 * Math.max(.8, R / 4), n = 17; centre();
      for (let i = 0; i < n; i++) { const f = i / (n - 1), an = (-60 + 300 * f) * D2R + PI / 2 + 30 * D2R - PI / 2, m = (1 + 1.7 * Math.sin(f * PI)) * Math.max(.75, R / 4.2), th = (30 + f * 300) * D2R; B.stone("round", a, m / 6.5, at(Math.sin(th) * rr, -.1, -Math.cos(th) * rr), {collet: 1, beads: 3, beadR: .35}); }
      B.metal(tube(Array.from({length: 30}, (_, i) => { const th = (30 + i / 29 * 300) * D2R; return V(Math.sin(th) * rr, -1.1, -Math.cos(th) * rr); }), .45, false, 70, 8));
      B.metal(tube([V(0, -R * .7, hz * .4), V(0, -1.1, rr)], .4, false, 8, 7)); return size(rr + 2, rr + 2); }
    default: { const w = centre(); return size(hx + w * .6, hz + w * .6); }
  }
}

// ---------- bands: a strand is a profile swept round a finger or wrist ----------
const PROF = { // closed outline pieces in (out, across), each piece smooth
  soft: (w, h) => [Array.from({length: 29}, (_, i) => { const t = i / 28 * 2 * PI, c = Math.cos(t), s = Math.sin(t); return [h / 2 + h / 2 * Math.sign(c) * Math.abs(c) ** .75, w / 2 * Math.sign(s) * Math.abs(s) ** .8]; })],
  flat: (w, h) => { const b = Math.min(.18, h * .2), W = w / 2; return [[[h, -W + b], [h, W - b]], [[h, W - b], [h - b, W]], [[h - b, W], [b, W]], [[b, W], [0, W - b], [0, -W + b], [b, -W]], [[b, -W], [h - b, -W]], [[h - b, -W], [h, -W + b]]]; },
  knife: (w, h) => { const W = w / 2; return [[[h * 1.15, 0], [h * .45, W]], [[h * .45, W], [.15, W * .92], [0, W * .7], [0, -W * .7], [.15, -W * .92], [h * .45, -W]], [[h * .45, -W], [h * 1.15, 0]]]; },
  dome: (w, h) => { const W = w / 2; return [Array.from({length: 17}, (_, i) => { const t = -PI / 2 + i / 16 * PI; return [h * .3 + h * .7 * Math.cos(t), W * Math.sin(t)]; }), [[h * .3, W], [0, W * .9], [0, -W * .9], [h * .3, -W]]]; },
  round: (w, h) => [Array.from({length: 17}, (_, i) => { const t = i / 16 * 2 * PI; return [h / 2 + h / 2 * Math.cos(t), w / 2 * Math.sin(t)]; })]
};
function band(B, o) { // o: rx, ry inner radii, w, th, style, gap (rad, at top), n
  const {rx, ry, w, th} = o, gap = o.gap || 0, a0 = gap / 2, a1 = 2 * PI - gap / 2, closed = !gap, big = o.big || 1;
  const P = a => V(rx * Math.sin(a), ry * Math.cos(a), 0), Nn = a => V(Math.sin(a) / rx, Math.cos(a) / ry, 0).normalize();
  const top = a => { a = ((a % (2 * PI)) + 3 * PI) % (2 * PI) - PI; return Math.abs(a); }; // angle away from the top
  const one = {p: "soft", w: () => w, h: () => th, z: () => 0, r: () => 0};
  let strands = [one], rows = true, extraH = 0;
  const st = o.style, cfg = {
    soft: {}, flat: {p: "flat"}, knife: {p: "knife"}, dome: {p: "dome", h: () => th * 1.15},
    taper: {w: a => w * (.5 + .6 * smooth(.1, 1.5, top(a)))},
    cigar: {p: "flat", w: () => w * 1.9},
    signet: {p: "dome", w: a => w * (.8 + 2.3 * (1 - smooth(.1, 1.15, top(a)))), h: a => th * (1 + .75 * (1 - smooth(.05, 1.1, top(a))))}
  }[st];
  if (cfg) strands = [{...one, ...cfg}];
  const pair = f => strands = [1, -1].map(s => ({...one, ...f(s)}));
  if (st === "split") pair(s => ({w: () => w * .55, z: a => s * (w * .25 + (w * .55 + 1.1 * big) * (1 - smooth(.12, 1.35, top(a))))}));
  if (st === "cross") pair(s => ({w: () => w * .55, z: a => { const e = 1 - smooth(1.5, 2.3, top(a)); return s * (w * .27 * (1 - e) + e * (w * .62 + .5) * Math.sin(((a + PI) % (2 * PI) - PI) * 3 + .0)); }, r: a => s * .28 * Math.cos(a * 3) * (1 - smooth(1.4, 2.2, top(a))) + .28}));
  if (st === "double") pair(s => ({w: () => w * .55, z: () => s * (w * .3 + .75 * big)}));
  if (st === "triple") strands = [-1, 0, 1].map(s => ({...one, w: () => w * .5, z: () => s * (w * .5 + .5 * big)}));
  if (st === "bypass") strands = [{...one, p: "soft", span: [-PI - .02, PI + .02], w: a => w * (.55 + .5 * smooth(0, .8, PI - Math.abs(a - 0))), z: a => (a / PI) * (w * .55 + .6 * big), shift: PI}];
  if (st === "rope") { const k = Math.round(9 * Math.sqrt(big) * (o.turns || 1)); strands = [0, 1, 2].map(j => ({...one, p: "round", w: () => w * .56, h: () => w * .56, z: a => w * .27 * Math.sin(k * a + j * 2.094), r: a => w * .27 * (1 + Math.cos(k * a + j * 2.094)) - .05})); rows = false; }
  if (st === "vine") { const k = Math.round(7 * Math.sqrt(big)); strands = [0, 1].map(j => ({...one, p: "round", w: () => w * .36, h: () => th * .7, z: a => w * .55 * Math.sin(k * a + j * PI), r: a => .12 * Math.cos(k * a + j * PI) + .15})); rows = "vine"; o.k = k; }
  if (st === "beaded") strands = [{...one, w: () => w * .55, h: () => th * .6}];
  const N = st === "rope" ? 420 : 200;
  strands.forEach(q => {
    const s0 = q.span ? q.span[0] : a0, s1 = q.span ? q.span[1] : a1, cl = closed && !q.span, sh = q.shift || 0, F = [];
    for (let i = 0; i < (cl ? N : N + 1); i++) { const t = s0 + (s1 - s0) * i / N, a = t + sh, b = P(a), n = Nn(a); F.push({pr: PROF[q.p](q.w(t), q.h(t)), b: b.addScaledVector(n, q.r(t)), n, z: q.z(t)}); }
    for (let i = 0; i < N; i++) { const f = F[i], g = F[(i + 1) % F.length], o = f.pr.flat(); let A = 0; o.forEach((e, j) => { const h = o[(j + 1) % o.length]; A += (e[0] * h[1] - h[0] * e[1]) / 2; }); B.vol += Math.abs(A) * Math.hypot(f.b.distanceTo(g.b) * (1 + th / 2 / ((rx + ry) / 2)), g.z - f.z); }
    const L = (rx + ry) * PI / 7, np = F[0].pr.length, pt = (f, e) => f.b.clone().addScaledVector(f.n, e[0]).setZ(f.z + e[1]);
    const gs = []; for (let s = 0; s < np; s++) gs.push(grid(F.map(f => f.pr[s].map(e => pt(f, e))), cl, (i, j) => [i / N * Math.round(L), F[0].pr[s][j][1] / 7 + .5]));
    if (!cl) [F[0], F[F.length - 1]].forEach(f => { const pts = f.pr.flat().map(e => pt(f, e)), c = pts.reduce((x, y) => x.add(y), V()).multiplyScalar(1 / pts.length); gs.push(grid([pts, pts.map(() => c.clone())], false)); });
    B.metal(join(gs), B.band);
  });
  // stones on the band
  const surf = (q, t) => { const a = t + (q.shift || 0), n = Nn(a); return {p: P(a).addScaledVector(n, q.r(t) + q.h(t) * (q.p === "knife" ? 1.1 : 1)).setZ(q.z(t)), n}; };
  const place = (q, t, dz, ck, k, s, opt) => { const {p, n: n0} = surf(q, t), X = V(n0.y, -n0.x, 0); let n = n0, Z = V(0, 0, 1); p.z += dz; if (dz && q.p !== 'flat') { const u = clamp(dz / (q.w(t) / 2), -.95, .95), k = q.p === 'dome' ? .7 : .45, h = q.h(t); p.addScaledVector(n0, -h * k * (1 - Math.sqrt(1 - u * u))); const tl = Math.atan(h * k * u / Math.sqrt(1 - u * u) / (q.w(t) / 2)); n = n0.clone().multiplyScalar(Math.cos(tl)).add(V(0, 0, Math.sin(tl))); Z = X.clone().cross(n); } B.stone(ck, k, s, frame(p.addScaledVector(n, opt.up || 0), X, n, Z), opt); };
  const start = Math.max(o.clear || 0, a0 + .02), end = o.cover === "full" ? PI : o.cover === "third" ? 1.0 : 1.62, rad = (rx + ry) / 2 + th;
  if (rows === "vine") { const k = o.k; for (let i = 0; i < 2 * k; i++) { const a = (i + .5) * PI / k; if (top(a) < start || top(a) > (o.stones === "none" ? 1.7 : end) + .05) continue; const s = w * .62 / 6.5 * 1.15; B.stone("round", o.accent, s, frame(P(a).addScaledVector(Nn(a), th * .75), V(Nn(a).y, -Nn(a).x, 0), Nn(a), V(0, 0, 1)), {collet: 1, beads: 3, beadR: .36}); } return; }
  if (st === "beaded") { const r = w * .3, n = Math.round(2 * PI * rad / (r * 2.15)); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; if (gap && top(a) < a0) continue; B.push("bandbead", unit("bead", () => new T.SphereGeometry(1, 14, 10)), B.band, new T.Matrix4().compose(P(a).addScaledVector(Nn(a), th * .55), new T.Quaternion(), V(r, r, r))); } return; }
  if (!rows || o.stones === "none") return;
  const each = (mm, f) => { const da = mm * 1.03 / rad, n = Math.floor((end - start) / da), full = o.cover === "full" && start < .1; if (full) { const m = Math.round(2 * PI / da); for (let i = 0; i < m; i++) f(i / m * 2 * PI, i); return; } if (start < .06 && !gap) { const m = Math.round(end / da); for (let i = -m; i <= m; i++) f(i * da, Math.abs(i)); return; } for (let i = 0; i < n; i++) [1, -1].forEach(s => f(s * (start + da * (i + .5)), i)); };
  strands.forEach(q => {
    const W = q.w(1.2), one = clamp(W * .78, .8, 2.6 * big);
    const fix = t => q.shift ? (t > 0 ? t - PI : t + PI) : (t < 0 ? t + 2 * PI : t);
    if (o.stones === "row") each(one, t => place(q, fix(t), 0, "round", o.accent, one / 6.5, {beads: 4, phase: .125, beadR: .5, up: one * .08}));
    if (o.stones === "rows") { const n = W > 5.5 ? 5 : W > 3.2 ? 3 : 2, m = clamp(W * .84 / n, .8, 2); each(m, (t, i) => { for (let j = 0; j < n; j++) place(q, fix(t), (j - (n - 1) / 2) * m * 1.03, "round", o.accent, m / 6.5, {beads: 2, phase: .125, beadR: .5, up: m * .08}); }); }
    if (o.stones === "channel") { const m = W * .62, s = m / 5.5; each(m * .98, t => place(q, fix(t), 0, "princess", o.accent, s, {up: .12})); [1, -1].forEach(sd => { const pts = []; for (let i = 0; i <= 90; i++) { const t = a0 + (a1 - a0) * i / 90, e = surf(q, t); pts.push(e.p.setZ(e.p.z + sd * W * .41)); } if (closed) pts.pop(); B.metal(tube(pts, W * .09, closed, 180, 7), B.band); }); }
    if (o.stones === "shared") { const m = clamp(W * 1.15, 1.6, 4 * big); each(m, t => place(q, fix(t), 0, "round", o.accent, m / 6.5, {collet: 1, beads: 4, phase: .125, beadR: .5, up: m * .22})); }
    if (o.stones === "bagu") { const l = clamp(W * .95, 1.8, 6), s = l / 8.2, m = 3.8 * s; each(m * 1.02, t => place(q, fix(t), 0, "baguette", o.accent, s, {up: .15, beads: 2, phase: 0, beadR: .3 / s})); }
    if (o.stones === "marq") { const l = clamp(W * 1.2, 2.2, 7), s = l / 9.8, m = 4.8 * s; each(m * .95, (t, i) => { const {p, n} = surf(q, fix(t)), X = V(n.y, -n.x, 0), an = (i % 2 ? .5 : -.5) * (t > 0 ? 1 : -1), f = frame(p.addScaledVector(n, .3), X, n, V(0, 0, 1)).multiply(spinY(an)); B.stone("marquise", o.accent, s, f, {collet: 1, beads: 2, phase: 0, beadR: .26 / s}); }); }
    if (o.stones === "dots") { const m = clamp(W * .42, .9, 2.2 * big), n = Math.round(rad * (end - start) / (m * 3.4)); for (let i = 0; i < n; i++) [1, -1].forEach(s => { const t = s * (start + (end - start) * (i + .5) / n); place(q, fix(t), 0, "round", o.accent, m / 6.5, {beads: 6, beadR: .5, up: .02}); }); }
  });
}

// ---------- pieces ----------
const usInner = n => (11.63 + .8128 * n) / 2; // US ring size to inner radius, mm
function headOpts(S, o = {}) { return {stone: S.stone, cut: S.cut, ct: S.ct, setting: S.setting, design: S.design, accent: S.accent, accent2: S.accent2, ...o}; }
const dims = o => { if (isPearl(o.stone)) { const r = pearlMM(o.ct) / 2; return {w: r, h: r, d: r * .75}; } const c = cut(o.cut), s = scale(o.ct, o.stone); return {w: c.w * s, h: c.h * s, d: c.depth * s}; };

function ring(B) {
  const S = B.S, Ri = usInner(S.size), th = clamp(1.1 + S.bandW * .15, 1.35, 2.3), yT = Ri + th, lay = S.layout;
  let clear = 0;
  const extra = S.band === "signet" ? th * .75 : 0;
  if (lay === "none") {
    band(B, {rx: Ri, ry: Ri, w: S.bandW, th, style: S.band, stones: S.bandStones, cover: S.cover, accent: S.accent});
    finishRing(B, Ri, th); return;
  }
  const o = headOpts(S), d = dims(o), wide = ["petals", "blossom", "starburst", "snow", "clover", "butterfly", "ballerina", "crescent"].includes(S.design) ? 1.2 : 0;
  if (lay === "toi") {
    const o2 = headOpts(S, {stone: S.stone2, cut: S.cut2}), d2 = dims(o2), y = Ri + Math.max(th + .5, .5 + Math.max(d.d, d2.d)), sep = Math.max(d.w, d2.w) * .82 + .3;
    [[-1, o, d, 1], [1, o2, d2, -1]].forEach(([s, oo, dd, z]) => { const a = Math.asin(clamp(s * (s < 0 ? d2.w * .3 + d.w * .7 : d.w * .3 + d2.w * .7) / y, -.9, .9)) , n = V(Math.sin(a), Math.cos(a), 0); B.in(frame(n.clone().multiplyScalar(y).setZ(z * Math.min(d.h, d2.h) * .5), V(n.y, -n.x, 0), n, V(0, 0, 1)).multiply(spinY(s < 0 ? .35 : .35 + (S.cut2 === "pear" ? PI : 0))), () => head(B, {...oo, baseY: -(y - Ri - th * .5)})); });
    clear = Math.asin(clamp((d.w + d2.w) * .8 / y, 0, .9));
  } else {
    const ew = lay === "ew", gy = Math.max(yT + extra + .55 + wide * .6, Ri + .7 + d.d) + (S.setting === "bezel" ? .1 : 0) + (S.design === "hidden" ? .5 : 0);
    const e = B.in(at(0, gy, 0).multiply(spinY(ew ? PI / 2 : 0)), () => head(B, {...o, baseY: -(gy - yT + .25)}));
    const ex = ew ? e.z : e.x;
    clear = Math.asin(clamp(((isPearl(S.stone) || gy - yT > d.d * .75) && S.sides === "none" ? Math.min(ex, d.w) * .45 : ex * .75) / yT, 0, .9));
    // solid seat between band and stone
    B.metal(tube([V(0, yT - .5, 0), V(0, gy - d.d * .8, 0)], .55 + d.w * .06, false, 6, 12));
    if (S.setting === "cathedral") [1, -1].forEach(s => [1, -1].forEach(z => { const A = .62, a = s * A, zz = z * S.bandW * .22; B.metal(tube([V(Math.sin(a) * (yT - .5), Math.cos(a) * (yT - .5), zz), V(Math.sin(a * .55) * (yT + (gy - yT) * .28), Math.cos(a * .55) * (yT + (gy - yT) * .28), zz), V(s * d.w * .62, gy - d.d * .5, zz)], clamp(S.bandW * .2, .4, .7), false, 26, 10), B.band); }));
    // side stones
    const side = (ck, k, ss, x, turn, drop, col = 4) => { [1, -1].forEach(s => { const yy = gy - drop, a = Math.asin(clamp(s * x / yy, -.95, .95)), n = V(Math.sin(a), Math.cos(a), 0); const f = frame(n.clone().multiplyScalar(yy), V(n.y, -n.x, 0), n, V(0, 0, 1)).multiply(spinY(s * turn)); const cc = cut(ck); if (isPearl(k)) { B.stone("round", k, ss, f); return; } B.stone(ck, k, ss, f); B.in(f, () => setting(B, cc, ss, S.setting === "bezel" ? "bezel" : "claw4", -(yy - yT + .4))); }); };
    const sk = S.sideStone, W = ex, h = d.h;
    const sz = {same: () => { const s = scale(S.ct * .32, S.stone) * (isPearl(S.stone) ? 1 : 1), c = cut(isPearl(S.stone) ? "round" : S.cut), hw = (ew ? c.h : c.w) * s; side(c.k, sk, s, W + hw * .96, ew ? PI / 2 : 0, d.d * .22); clear = Math.asin(clamp((W + hw * 1.9) / yT, 0, .9)); },
      round: () => { const s = clamp(d.h * .5, 1.4, 3.4) / 3.25; side("round", sk, s, W + 3.25 * s * .98, 0, d.d * .22); clear = Math.asin(clamp((W + 6.3 * s) / yT, 0, .9)); },
      pear: () => { const s = clamp(d.h * .95, 2.6, 5.4) / 4.2 * .72; side("pear", sk, s, W + 4.2 * s * .95, -PI / 2, d.d * .24); clear = Math.asin(clamp((W + 8 * s) / yT, 0, .9)); },
      trillion: () => { const s = clamp(d.h * .8, 2, 4.6) / 3.5; side("trillion", sk, s, W + 1.9 * s, -PI / 2, d.d * .24); clear = Math.asin(clamp((W + 5.2 * s) / yT, 0, .9)); },
      baguette: () => { const s = clamp(d.h * .8, 1.8, 4.6) / 3.6; side("taper", sk, s * .8, W + 3.6 * s * .8 + .1, -PI / 2, d.d * .24); clear = Math.asin(clamp((W + 7.2 * s * .8) / yT, 0, .9)); },
      halfmoon: () => { const s = clamp(d.h * .74, 1.6, 4) / 2.75; side("princess", sk, s * .72, W + 2.75 * s * .74, 0, d.d * .22); clear = Math.asin(clamp((W + 4.4 * s) / yT, 0, .9)); },
      grad: () => { let x = W; [.46, .36, .27].forEach((f, i) => { const s = clamp(d.h * f, .9, 3) / 3.25; x += 3.25 * s * 1.02; side("round", sk, s, x, 0, d.d * (.2 + i * .12)); x += 3.25 * s * 1.02; }); clear = Math.asin(clamp(x / yT, 0, .93)); },
      leaves: () => { const l = clamp(d.h * .7, 2, 4.4), s = l / 4.9 * .8; [[.1, -.75], [.1, .75], [.95, -.6], [.95, .6]].forEach(([f, z]) => [1, -1].forEach(sd => { const yy = gy - d.d * .3 - f * .6, a = Math.asin(clamp(sd * (W * .86 + l * (.55 + f * .95)) / yy, -.95, .95)), n = V(Math.sin(a), Math.cos(a), 0); const fr = frame(n.clone().multiplyScalar(yy).setZ(z * l * .62), V(n.y, -n.x, 0), n, V(0, 0, 1)).multiply(spinY(PI / 2 - sd * z * .75)); B.stone("marquise", sk, s, fr, {collet: 1, beads: 4, phase: 0, beadR: .3 / s}); })); clear = Math.asin(clamp((W + l * 2.1) / yT, 0, .9)); }
    }[S.sides]; sz && sz();
  }
  band(B, {rx: Ri, ry: Ri, w: S.bandW, th, style: S.band, stones: S.bandStones, cover: S.cover, accent: S.accent, clear: S.band === "signet" ? clear + .1 : clear});
  finishRing(B, Ri, th);
}
// matching bands beside the ring, and engraving inside it
function finishRing(B, Ri, th) {
  const S = B.S, wide = {cigar: 1.9, split: 1.9, cross: 1.5, double: 1.5, triple: 1.7, bypass: 1.7, vine: 1.4, signet: 1.7}[S.band] || 1;
  if (S.match && S.match !== "none") { const w2 = clamp(S.bandW, 1.6, 2.6), z = S.bandW * wide / 2 + w2 / 2 + .25; (S.match === "double" ? [-1, 1] : [1]).forEach(q => B.in(at(0, 0, q * z), () => band(B, {rx: Ri, ry: Ri, w: w2, th: Math.min(th, 1.7), style: "soft", stones: S.matchStones || "row", cover: "full", accent: S.accent}))); }
  if (S.eng) { const c = document.createElement("canvas"); c.width = 1024; c.height = 96; const x = c.getContext("2d"); x.font = "600 64px 'Cormorant Garamond', Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#1a1408"; x.fillText(S.eng, 512, 50, 1000); const t = new T.CanvasTexture(c); t.anisotropy = 8; const h = Math.min(S.bandW * .8, 2.4), arc = h * 1024 / 96 / Ri, rows = Array.from({length: 40}, (_, i) => { const a = PI + arc * (.5 - i / 39); return [V(Math.sin(a) * (Ri - .04), Math.cos(a) * (Ri - .04), -h / 2), V(Math.sin(a) * (Ri - .04), Math.cos(a) * (Ri - .04), h / 2)]; }); const g = grid(rows, false, (i, j) => [i / 39, 1 - j]); const m = B.metal(g, new T.MeshBasicMaterial({map: t, transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false})); m.userData.own = 1; }
}

function bracelet(B) {
  const S = B.S, k = {S: .93, M: 1, L: 1.08, XL: 1.16}[S.wrist] || 1, rx = 29 * k, ry = 25 * k, w = S.bandW, th = clamp(1.6 + w * .1, 1.8, 3), base = S.base;
  const P = a => V(rx * Math.sin(a), ry * Math.cos(a), 0), Nn = a => V(Math.sin(a) / rx, Math.cos(a) / ry, 0).normalize();
  const fr = (a, up) => { const n = Nn(a); return frame(P(a).addScaledVector(n, up), V(n.y, -n.x, 0), n, V(0, 0, 1)); };
  const o = headOpts(S), d = dims(o), ew = S.layout === "ew";
  if (base === "tennis" || base === "tennis2") {
    const c = cut(isPearl(S.stone) ? "round" : S.cut), s = scale(S.ct, S.stone), along = (ew ? c.h : c.w) * 2 * s, across = (ew ? c.w : c.h) * 2 * s, up = 1.2 + c.depth * s;
    const n = 2 * Math.round(PI * ((rx + ry) / 2 + up) / (along + .45)), rows = base === "tennis2" ? [-1, 1] : [0];
    rows.forEach(r => { let a = 0; const step = 2 * PI / n; for (let i = 0; i < n; i++) { a = i * step; const alt = S.mix === "alt" && i % 2, kk = alt ? S.accent : S.stone, f = at(0, 0, r * (across / 2 + .3)).multiply(fr(a, up)).multiply(spinY(ew ? PI / 2 : 0)); B.stone(c.k, kk, s, f, {collet: 1, beads: 4, phase: .125, beadR: .34 / s}); }
      [1, -1].forEach(z => B.metal(tube(Array.from({length: 60}, (_, i) => { const a = i / 60 * 2 * PI; return P(a).addScaledVector(Nn(a), up - c.depth * s * .75).setZ(r * (across / 2 + .3) + z * across * .2); }), .45, true, 200, 7), B.band)); });
    return;
  }
  if (base === "cuff") {
    const o2 = headOpts(S, {stone: S.stone2, cut: S.cut2}), d2 = dims(o2), g = .3 + (d.w + d2.w) / 58;
    band(B, {rx, ry, w, th, style: S.band, stones: S.bandStones, cover: S.cover, accent: S.accent, gap: g, big: 1.7, clear: g / 2 + .12});
    [[-g / 2, o, d], [g / 2, o2, d2]].forEach(([a, oo, dd], i) => B.in(fr(a, th * .4 + dd.d * .8).multiply(spinY(oo.cut === "pear" ? (i ? -PI / 2 : PI / 2) : 0)), () => { head(B, {...oo, baseY: -dd.d * .8 - th * .3}); }));
    return;
  }
  if (base === "chain" || base === "station") {
    const up = th * .5; let e = {x: 0};
    const list = base === "station" ? [-1.15, -.575, 0, .575, 1.15] : [0];
    list.forEach((a, i) => B.in(fr(a, up).multiply(spinY(base === "chain" && (S.cut === "pear" || S.cut === "marquise" || ew) ? PI / 2 : 0)), () => { const f = base === "station" ? {ct: S.ct * (i % 2 ? .4 : i === 2 ? 1 : .6), design: "none", stone: S.mix === "alt" && i % 2 ? S.accent : S.stone} : {}; const q = head(B, {...o, ...f, baseY: -d.d * .6}); if (a === 0) e = q; }));
    const pts = Array.from({length: 120}, (_, i) => { const a = i / 120 * 2 * PI; return P(a).addScaledVector(Nn(a), up * .4); });
    const mask = p => !list.some(a => p.distanceTo(P(a).addScaledVector(Nn(a), up * .4)) < (a === 0 || base === "station" ? (base === "station" ? d.w * .5 : Math.max(e.x * .5, d.w * .8)) : 0));
    chain(B, new T.CatmullRomCurve3(pts, true), S.chain, S.chainW || 1.3, mask);
    return;
  }
  // closed bangle with a head on top, or plain
  let clear = 0;
  if (S.layout !== "none") { const up = th + .4 + d.d * .75, e = B.in(fr(0, up).multiply(spinY(ew ? PI / 2 : 0)), () => head(B, {...o, baseY: -up + th * .5})); clear = Math.asin(clamp((ew ? e.z : e.x) * .95 / ry, 0, .9)); }
  band(B, {rx, ry, w, th, style: S.band, stones: S.bandStones, cover: S.cover, accent: S.accent, big: 1.7, clear});
}

// ---------- chains ----------
function chain(B, curve, kind, w, mask = () => true) {
  const L = curve.getLength(), mat = B.band, up0 = V(0, 0, 1);
  const run = (step, f) => { const n = Math.round(L / step); for (let i = 0; i < n + (curve.ends ? 1 : 0); i++) { const t = i / n, p = curve.getPointAt(t); if (!mask(p)) continue; const X = curve.getTangentAt(t), Z = up0.clone().addScaledVector(X, -up0.dot(X)); if (Z.lengthSq() < 1e-3) Z.set(0, 1, 0); Z.normalize(); f(frame(p, X, Z.clone().cross(X), Z), i); } };
  const rx = a => new T.Matrix4().makeRotationX(a);
  if (kind === "cable") run(w * 1.5, (m, i) => B.push("lk", unit("link", () => new T.TorusGeometry(1, .24, 8, 18)), mat, m.multiply(rx(i % 2 ? PI / 4 : -PI / 4)).scale(V(w, w * .72, w * .8))));
  else if (kind === "paper") run(w * 5.2, (m, i) => B.push("pc", unit("paper", () => { const p = [], a = 2.6, b = .8; for (let j = 0; j < 40; j++) { const t = j / 40 * 2 * PI, c = Math.cos(t), s = Math.sin(t); p.push(V(a * Math.sign(c) * Math.abs(c) ** .5, b * Math.sign(s) * Math.abs(s) ** .5, 0)); } return tube(p, .24, true, 60, 8); }), mat, m.multiply(rx(i % 2 ? PI / 2.6 : -.3)).scale(V(w * 1.15, w * 1.15, w * 1.15))));
  else if (kind === "beads") run(w * 2.05, m => B.push("cb", unit("bead", () => new T.SphereGeometry(1, 14, 10)), mat, m.scale(V(w, w, w))));
  else if (kind === "pearls") run(w * 4.1, m => { B.stone("round", isPearl(B.S.accent) ? B.S.accent : "pl", 1, m, {mm: w * 4, sit: 0, quiet: 1}); });
  else if (kind === "tennis") run(w * 2.3, m => { const q = m.clone().multiply(rx(PI / 2)); B.stone("round", B.S.accent, w * 2.1 / 6.5, q, {collet: 1, beads: 4, phase: .125, beadR: .4}); });
  else { // snake or rope: a swept strand
    const N = 700, pts = Array.from({length: N}, (_, i) => curve.getPointAt(i / N)), ok = pts.map(mask), runs = []; let cur = null;
    const s0 = Math.max(0, ok.indexOf(false)); for (let i = 0; i <= N; i++) { const j = (s0 + i) % N; if (ok[j] && i < N) (cur = cur || []).push(j); else { if (cur) runs.push(cur); cur = null; } }
    const go = (off, r) => runs.forEach(rn => { const full = rn.length >= N; B.metal(tube(rn.map(j => { const p = pts[j].clone(); if (off) { const X = curve.getTangentAt(j / N), Z = up0.clone().addScaledVector(X, -up0.dot(X)).normalize(), Y = Z.clone().cross(X), a = j / N * L / (w * 3.2) * 2 * PI + off; p.addScaledVector(Y, Math.cos(a) * w * .5).addScaledVector(Z, Math.sin(a) * w * .5); } return p; }), r, full, off ? 2400 : 500, 7), mat); });
    if (kind === "rope") [1, 1 + PI].forEach(a => go(a, w * .52)); else go(0, w * .8);
  }
}

function neckCurve(drop, vee = 0) { // closed curve lying on a neck, front lowest point at the origin
  return new T.CatmullRomCurve3(Array.from({length: 96}, (_, i) => { const t = i / 96 * 2 * PI, f = (1 - Math.cos(t)) / 2; return V(62 * Math.sin(t) * (1 - vee * .55 * Math.exp(-((t < PI ? t : 2 * PI - t) ** 2) * 1.1)), drop * (f ** (1 - vee * .25)), -78 * f ** 1.15); }), true, "centripetal");
}
// the chain ends at a small loop on each shoulder of the setting, so the stone sits in line with it
function fixedPendant(B, d, drop, w, make, [lo, hi, mid] = [24, 54, 39]) {
  const S = B.S, cv = neckCurve(drop, .75), put = (y, z) => B.in(at(0, y, z).multiply(FACE), make);
  // build the head once off stage to find its real edge, whatever the cut or design
  const g0 = B.g, i0 = B.inst, l0 = B.list, v0 = B.vol; B.g = new T.Group(); B.inst = {}; B.list = {}; put(0, 0);
  const pts = [], v = V(), eat = (geo, m) => { const a = geo.attributes.position, k = Math.max(1, Math.floor(a.count / 700)); for (let i = 0; i < a.count; i += k) { v.fromBufferAttribute(a, i).applyMatrix4(m); if (v.y > 0) pts.push([Math.hypot(v.x, v.y), Math.atan2(v.y, Math.abs(v.x)), v.x < 0 ? -1 : 1, v.z]); } };
  B.g.children.forEach(c => { eat(c.geometry, c.matrix); c.geometry.dispose(); }); Object.values(B.inst).forEach(q => q.a.forEach(m => eat(q.geo, m)));
  B.g = g0; B.inst = i0; B.list = l0; B.vol = v0;
  const edge = sd => { let best = null; for (let a = lo; a <= hi; a += 3) { let q = null; pts.forEach(p => { if (p[2] === sd && Math.abs(p[1] - a * D2R) < .06 && (!q || p[0] > q[0])) q = p; }); if (q) { const sc = q[0] * (1 - Math.abs(a - mid) * .006); if (!best || sc > best.sc) best = {sc, r: q[0], a: a * D2R, z: q[3]}; } } return best || {r: d.w, a: .68, z: 0}; };
  const r = clamp(w * .95, .62, 1.05), E = [1, -1].map(sd => ({sd, ...edge(sd)}));
  const onChain = x => { let b = null; for (let i = 0; i <= 700; i++) { const p = cv.getPoint(i / 700 * .3); if (!b || Math.abs(p.x - x) < Math.abs(b.x - x)) b = p; } return b; };
  E.forEach(e => { e.R = e.r + r * .72; e.x = e.R * Math.cos(e.a); e.y = e.R * Math.sin(e.a); e.c = onChain(e.x); });
  const cy = (E[0].c.y - E[0].y + E[1].c.y - E[1].y) / 2, cz = Math.max(...E.map(e => e.c.z - e.z));
  put(cy, cz);
  E.forEach(e => { const t = new T.TorusGeometry(r, .21, 10, 28); t.translate(e.sd * e.x, cy + e.y, cz + e.z); t.userData.vol = 2 * PI * r * PI * .044; B.metal(t); });
  // the chain runs from one loop, round the neck, to the other, starting on a whole link
  const off = {cable: r + w * .45, paper: r + w * 2.6, beads: r + w, pearls: r + w * 2, tennis: r + w}[S.chain] || r;
  const ends = E.map(e => { const c = V(e.sd * e.x, cy + e.y, cz + e.z); let i = 0; for (; i < 700; i++) { const p = cv.getPoint(e.sd > 0 ? i / 2000 : 1 - i / 2000); if (Math.abs(p.x) > e.x && p.distanceTo(c) >= off) break; } return e.sd > 0 ? i / 2000 : 1 - i / 2000; });
  const open = new T.CatmullRomCurve3(Array.from({length: 121}, (_, i) => cv.getPoint(ends[0] + (ends[1] - ends[0]) * i / 120)), false, "centripetal"); open.ends = true;
  const first = open.getPoint(0); chain(B, open, S.chain, w, ["snake", "rope"].includes(S.chain) ? p => p.distanceTo(first) > .01 : undefined);
  const big = Math.max(...pts.map(p => p[0])); return {y: cy + big * .25, r: Math.max(13, big * (lo < 20 ? 1.6 : 2.6))};
}
function necklace(B) {
  const S = B.S, o = headOpts(S), d = dims(o), base = S.base, drop = {40: 48, 45: 74, 50: 100, 60: 150}[S.len] || 74, ew = S.layout === "ew", w = S.chainW || .8;
  const face = (x, y, z) => at(x, y, z).multiply(FACE);
  const bail = (y, z = 0) => { const t = new T.TorusGeometry(1.5, .42, 10, 28); t.rotateY(PI / 2); t.scale(1, 1.35, 1); t.translate(0, y, z); B.metal(t); };
  const hang = (cy, oo = o, x = 0) => { let e; B.in(face(x, cy, 1), () => { B.in(spinY(ew ? PI / 2 : 0), () => { e = head(B, oo); }); }); return ew ? {x: e.z, z: e.x} : e; };
  const topOf = e => e.z;
  let focus = 24;
  if (base === "riviera" || base === "graduated") {
    const cv = neckCurve(drop), L = cv.getLength(), c = cut(isPearl(S.stone) ? "round" : S.cut); let u = 0;
    const put = (t, sd, f, i) => { const s = scale(S.ct * f, S.stone), p = cv.getPointAt((sd * t + 1) % 1), X = cv.getTangentAt((sd * t + 1) % 1), N0 = V(p.x * .9, 0, p.z + 52).normalize(), N = N0.addScaledVector(X, -N0.dot(X)).normalize(), Z = X.clone().cross(N); if (Z.y > 0) Z.negate(); const Xx = N.clone().cross(Z), alt = S.mix === "alt" && i % 2; B.stone(c.k, alt ? S.accent : S.stone, s, frame(p, Xx, N, Z).multiply(spinY(ew ? PI / 2 : 0)), {collet: 1, beads: 4, phase: .125, beadR: .34 / s}); return ((ew ? c.h : c.w) * 2 * s + .5) / L; };
    const f = t => base === "graduated" ? .18 + .82 * (1 - smooth(0, .42, t)) ** 1.4 : 1;
    let i = 0, t = put(0, 1, 1, 0) / 2; while (t < .5) { i++; const h = ((ew ? c.h : c.w) * 2 * scale(S.ct * f(t), S.stone) + .5) / L / 2; put(t + h, 1, f(t), i); put(t + h, -1, f(t), i); t += h * 2; }
    B.metal(tube(Array.from({length: 90}, (_, i) => { const p = cv.getPointAt(i / 90); return p.add(V(-p.x * .02, 0, -c.depth * scale(S.ct * .5, S.stone) * .9)); }), .5, true, 260, 7), B.band);
    return {y: drop * .45, r: 76};
  }
  if (base === "collar") {
    const R = 60; B.in(new T.Matrix4().makeRotationX(-1.12).setPosition(0, R * .43, -R * .9), () => B.in(new T.Matrix4().makeRotationZ(PI), () => { band(B, {rx: R, ry: R, w: S.bandW, th: 2.4, style: S.band, stones: S.bandStones, cover: S.cover, accent: S.accent, big: 1.7, clear: .05}); }));
    if (S.layout !== "none") { const e = hang(-dims(o).h - 5 - (S.design !== "none" ? dims(o).w * .7 : 0)); bail(-1.6, .6); }
    return {y: 14, r: 74};
  }
  const mask = p => true, cv = neckCurve(drop, base === "lariat" ? .75 : .35);
  if (base === "station") {
    chain(B, cv, S.chain, w); const L = cv.getLength(), n = 7; for (let i = -3; i <= 3; i++) { const t = (i * 24 / L + 1) % 1, p = cv.getPointAt(t), oo = {...o, ct: S.ct * (i ? .5 : 1), design: i ? "none" : S.design, stone: S.mix === "alt" && i % 2 ? S.accent : S.stone}; B.in(at(p.x, p.y, p.z + .8).multiply(FACE), () => head(B, oo)); }
    return {y: 18, r: 56};
  }
  if (isFixed(S)) return fixedPendant(B, d, drop, w, () => B.in(spinY(ew ? PI / 2 : 0), () => head(B, o)));
  if (base === "curve") { // stones along a gentle smile, largest in the middle
    const n = 4, Rr = 24, list = []; let th = 0, last = 0;
    for (let i = 0; i <= n; i++) { const oo = {...o, ct: S.ct * (1 - i * .15) ** 3}, q = dims(oo), hw = ew ? q.h : q.w; if (i) th += (last + hw + .25) / Rr; last = hw; list.push([i, th, oo]); if (i) list.push([-i, -th, oo]); }
    const pt = (t, y) => V(Rr * Math.sin(t), y, -Rr * (1 - Math.cos(t)));
    return fixedPendant(B, d, drop, w, () => { list.forEach(([i, t, oo]) => { const c = cut(isPearl(oo.stone) ? "round" : oo.cut), s = scale(oo.ct, oo.stone), p = pt(t, 0); B.stone(c.k, S.mix === "alt" && i % 2 ? S.accent : oo.stone, s, at(p.x, 0, p.z).multiply(spinY(t + (ew ? PI / 2 : 0))), {collet: 1, beads: 4, phase: .125, beadR: .3 / s}); });
      B.metal(tube(Array.from({length: 25}, (_, i) => pt(-th * 1.02 + th * 2.04 * i / 24, -d.d * .6)), .5, false, 60, 8), B.band); }, [8, 32, 20]);
  }
  chain(B, cv, S.chain, w);
  if (base === "lariat") {
    const l = 26 + d.h; B.stone("round", S.accent, .55, face(0, -1, 1), {collet: 1, beads: 4, beadR: .5});
    chain(B, new T.CatmullRomCurve3([V(0, -2, .3), V(0, -l * .5, .3), V(0, -l, .3)]), S.chain, w);
    hang(-l - d.h - 1.2 - (S.design === "none" ? 0 : d.w * .7)); return {y: -4, r: 36};
  }
  if (base === "bar") {
    const l = 24, y = -3 - l / 2, g = new T.BoxGeometry(3, l, 1.6); g.userData.vol = 4.8 * l; g.translate(0, y, .6); B.metal(g, B.band); bail(-1.4, .4);
    const n = 9, m = 2.1; for (let i = 0; i < n; i++) B.stone("round", S.accent, m / 6.5, face(0, y + (i - (n - 1) / 2) * m * 1.18, 1.42), {beads: 4, phase: .125, beadR: .5});
    hang(-3 - l - d.h - .4 - (S.design === "none" ? 0 : d.w * .7)); return {y: -14, r: 32};
  }
  if (base === "trio" || base === "toi") {
    const fs = base === "trio" ? [[.3, S.accent, S.cut], [.55, S.stone2, S.cut2], [1, S.stone, S.cut]] : [[.8, S.stone2, S.cut2], [1, S.stone, S.cut]]; let y = -2.8; bail(-1.4, .5);
    fs.forEach(([f, k, ck], i) => { const oo = {...o, ct: S.ct * f, stone: k, cut: ck, design: i === fs.length - 1 ? S.design : "none"}, q = dims(oo), ex = oo.design !== "none" ? q.w * .8 : 0, x = base === "toi" ? (i ? q.w * .55 : -q.w * .55) : 0; if (base === "toi" && i) y += q.h * .75; y -= q.h + ex + .5; let e; hang(y, oo, x); y -= q.h + ex + .3; }); return {y: y * .5, r: Math.max(20, -y * .95)};
  }
  // one pendant on a chain
  let ex = 0; if (S.design !== "none") { const m = S.design; ex = {halo: 2, double: 3.4, scallop: d.w * .7, hidden: 0, ballerina: 4, petals: d.w * 1.3, blossom: d.w * 1.45, starburst: d.w * 1.45, snow: d.w * 1.5, cluster: d.w * .7, clover: d.h * .5, butterfly: d.h * .55, crescent: d.w * .75 + 1.8}[m] || 0; }
  const h = (ew ? d.w : d.h) + ex, cy = -3 - h - (S.design === "butterfly" ? -1 : 0); hang(cy); bail(-1.4, .6);
  return {y: cy * .62, r: Math.max(17, h * 2.35)};
}

function earrings(B) {
  const S = B.S, o = headOpts(S), d = dims(o), base = S.base, L = {S: .7, M: 1, L: 1.4}[S.drop] || 1, ew = S.layout === "ew";
  const ex = ({halo: 2, double: 3.4, scallop: d.w * .7, ballerina: 4, petals: d.w * 1.35, blossom: d.w * 1.5, starburst: d.w * 1.5, snow: d.w * 1.6, cluster: d.w * .7, clover: d.h * .6, butterfly: d.h * .7, crescent: d.w * .75 + 2}[S.design] || 0);
  const face = (x, y, z = 0) => at(x, y, z).multiply(FACE), link = (y0, y1, x = 0) => B.metal(tube([V(x, y0, -.3), V(x, y1, -.3)], .32, false, 4, 7));
  const small = (ck, k, mm, x, y) => B.stone(ck, k, mm / 2 / cut(ck).h, face(x, y), {collet: 1, beads: 4, phase: ck === "round" ? .125 : 0, beadR: .3 / (mm / 2 / cut(ck).h)});
  const hd = (x, y, oo = o) => B.in(face(x, y), () => B.in(spinY(ew ? PI / 2 : 0), () => head(B, oo)));
  const post = y => B.metal(tube([V(0, y, -1.5), V(0, y, -10)], .4, false, 4, 7));
  const hV = (ew ? d.w : d.h) + ex, wide = (ew ? d.h : d.w) + ex; let W = wide;
  const one = sd => {
    if (base === "stud") { hd(0, 0); post(0); }
    if (base === "drop") { const t = clamp(d.w * .95, 3, 6); small("round", S.accent, t, 0, 0); post(0); const g = 2 + 9 * (L - .6); link(-t / 2, -t / 2 - g); hd(0, -t / 2 - g - hV - .2); }
    if (base === "double") { const oo = {...o, stone: S.stone2, cut: S.cut2, ct: S.ct * .45, design: "none"}, q = dims(oo); B.in(face(0, 0), () => head(B, oo)); post(0); const g = 1 + 5 * L; link(-q.h, -q.h - g); hd(0, -q.h - g - hV); }
    if (base === "line") { let y = 0; const n = Math.round(6 * L) + 1; for (let i = 0; i < n; i++) { const m = 2.2 + 1.4 * i / n; y -= m / 2; small("round", i % 2 && S.mix === "alt" ? S.stone : S.accent, m, 0, y); y -= m / 2 + .35; } post(-1.1); hd(0, y - hV - .1); }
    if (base === "chandelier") { hd(0, 0); post(0); const y0 = -hV - 1.2; B.metal(tube([V(-9, y0 - 5, -.6), V(-5, y0 - 1.4, -.6), V(0, y0, -.6), V(5, y0 - 1.4, -.6), V(9, y0 - 5, -.6)], .55, false, 40, 8)); W = Math.max(W, 12); [-2, -1, 0, 1, 2].forEach(i => { const x = i * 4.5, yy = y0 - [0, 1.8, 5][Math.abs(i)], g = (i === 0 ? 7 : Math.abs(i) === 1 ? 5 : 3) * L; small("round", S.accent, 2.4, x, yy - 1.4); link(yy - 2.4, yy - 2.4 - g, x); const l = i === 0 ? 10 : Math.abs(i) === 1 ? 8 : 6.5; small("pear", S.stone2, l, x, yy - 2.4 - g - l / 2); }); }
    if (base === "climber") { W = 8; const n = 7; for (let i = 0; i < n; i++) { const f = i / (n - 1), a = -.5 + f * 1.9, r = 15 * L, x = -sd * (r * Math.cos(a) - r * .8), y = r * Math.sin(a) - 4, m = 5.4 - 3 * f; if (i === 0) { hd(x, y, {...o}); } else small(i % 2 ? "marquise" : "round", i % 2 ? S.accent : S.mix === "alt" ? S.stone : S.accent, i % 2 ? m * 1.7 : m, x, y); } B.metal(tube([0, .25, .5, .75, 1].map(f => { const a = -.5 + f * 1.9, r = 15 * L; return V(-sd * (r * Math.cos(a) - r * .8), r * Math.sin(a) - 4, -1); }), .5, false, 40, 8)); }
    if (base === "hoop" || base === "huggie" || base === "hoopfront") {
      const R = base === "huggie" ? 6 : 13 * L, w = S.bandW, m = new T.Matrix4().makeRotationY(sd * (base === "hoopfront" ? .5 : .95));
      W = R * (base === "hoopfront" ? .95 : .8) + 2;
      B.in(m, () => band(B, {rx: R, ry: R, w, th: clamp(w * .55, 1.2, 2.2), style: S.band, stones: S.bandStones, cover: S.cover === "third" ? "half" : "full", accent: S.accent, big: 1.2}));
      if (base === "huggie") { W = Math.max(wide, R); const y = -R - 2 - clamp(w * .55, 1.2, 2.2); const t = new T.TorusGeometry(1.3, .35, 8, 24); t.translate(0, y + .6, 0); B.metal(t); hd(0, y - hV - .6 - 4 * (L - .7)); }
      if (base === "hoop" && S.layout !== "none") hd(0, R + 1.2 + hV * .3);
    }
  };
  // measure first, then place the pair
  const gap = () => W + 3.2;
  const probe = B.g, keepI = B.inst, keepL = B.list, keepV = B.vol; B.g = new T.Group(); B.inst = {}; B.list = {}; one(1); B.g.children.forEach(c => c.geometry.dispose()); B.g = probe; B.inst = keepI; B.list = keepL; B.vol = keepV;
  if (S.one) { B.list = {}; return one(1); }
  [-1, 1].forEach(sd => B.in(at(sd * gap(), 0, 0), () => one(sd)));
}

function build(S) {
  const B = new Build(S); const f = ({ring, bracelet, necklace, earrings})[S.type](B);
  const obj = B.done(), rho = {yg: 15.5, wg: 15.7, rg: 15.1, bk: 15.5, y21: 17.2, y24: 19.3, pt: 21, ag: 10.3}[S.metal];
  return {obj, grams: B.vol * rho / 1000, list: B.list, focus: S.type === "necklace" ? f : null};
}
const KT = {yg: 18, wg: 18, rg: 18, bk: 18, y21: 21, y24: 24};
return {build, METALS, FINISH, KT, dims, usInner};
})();
