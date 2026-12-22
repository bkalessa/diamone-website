// Studio lighting, camera and drawing for one canvas.
function makeView(canvas, opt = {}) {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const R = new T.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opt.keep, powerPreference: "high-performance"});
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.setClearColor(0, 0);
  const scene = new T.Scene(), env = new T.Scene();
  env.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({side: T.BackSide, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec3 d; void main(){ float y = normalize(d).y; gl_FragColor = vec4(vec3(mix(.05, .55, smoothstep(-.5, .9, y))), 1.);\n#include <encodings_fragment>\n }"})));
  const panel = (x, y, z, w, h, k) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(k, k, k), side: T.DoubleSide})); p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p); };
  [[0, 9, 1, 12, 3.4, 4.2], [7, 5, 6, 3, 9, 4.6], [-8, 3, 5, 2.4, 9, 3.6], [0, 4, 10, 8, 1.4, 3], [8, -1, -4, 2, 8, 2.4], [-7, 4, -7, 5, 4, 2.6], [2, -8, 4, 7, 2, .8], [0, 1, 15, 26, 16, .62], [3, 7, -8, 6, 2.4, 3]].forEach(a => panel(...a));
  // black flags give polished metal its dark lines
  [[4, 3, 9, 1.6, 9, .01], [-3.6, 1, 9.4, 1.4, 9, .01], [0, -.6, 11, 16, 1, .12], [10, 3, 1, 2, 9, .01], [-10, 2, 0, 2, 9, .01]].forEach(a => panel(...a));
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(env, .002).texture;
  const key = new T.DirectionalLight(0xffffff, .7); key.position.set(3, 5, 4); scene.add(key);
  const cam = new T.PerspectiveCamera(20, 1, 1, 4000), root = new T.Group(); scene.add(root);
  let shadowT; { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(.35, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); shadowT = new T.CanvasTexture(c); }
  const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: shadowT, transparent: true, depthWrite: false})); shadow.rotation.x = -Math.PI / 2; shadow.renderOrder = -1;
  const api = {R, scene, cam, root, piece: null, r: 20, rFull: 20, list: {}, type: "ring", w: 1, h: 1};
  const shared = new Set();
  function drop() { if (!api.piece) return; root.remove(api.piece); api.piece.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.geometry && m !== shadow) m.geometry.dispose(); if (m.userData.own) { m.material.map.dispose(); m.material.dispose(); } }); api.piece = null; }
  api.set = S => {
    drop();
    const {obj, list, grams, focus} = JEWEL.build(S), pts = [], v = V(), m = new T.Matrix4();
    obj.children.forEach(o => {
      if (o.isInstancedMesh) { o.geometry.computeBoundingSphere(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const s = m.getMaxScaleOnAxis() * o.geometry.boundingSphere.radius * .8; v.setFromMatrixPosition(m); pts.push([v.x, v.y, v.z, s]); } }
      else { const a = o.geometry.attributes.position, k = Math.max(1, Math.floor(a.count / 160)); for (let i = 0; i < a.count; i += k) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrix); pts.push([v.x, v.y, v.z, 0]); } }
    });
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; pts.forEach(p => [0, 1, 2].forEach(i => { lo[i] = Math.min(lo[i], p[i] - p[3]); hi[i] = Math.max(hi[i], p[i] + p[3]); }));
    const mid = lo.map((a, i) => (a + hi[i]) / 2), rad = Math.max(...pts.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]) + p[3]));
    api.full = V(...mid); api.rFull = rad; api.near = focus ? V(0, focus.y, 0) : api.full; api.r = focus ? focus.r : rad; api.size = hi.map((a, i) => a - lo[i]); api.list = list; api.grams = grams; api.type = S.type;
    if (S.show === "finger" && S.type === "ring") { const r = JEWEL.usInner(S.size) * .985, pr = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pr.push(new T.Vector2(Math.max(.001, r * .93 * Math.cos(a)), 15 + r * 1.0 * Math.sin(a))); } const g = new T.LatheGeometry([new T.Vector2(.001, -19), new T.Vector2(r * 1.22, -19), new T.Vector2(r * 1.26, -18), new T.Vector2(r * 1.2, -16), new T.Vector2(r * 1.03, -11), new T.Vector2(r, 0), new T.Vector2(r * .97, 9), ...pr], 64); g.rotateX(-Math.PI / 2); obj.add(new T.Mesh(g, new T.MeshStandardMaterial({color: 0x0b0b0c, roughness: .8, metalness: 0, envMapIntensity: .5}))); }
    if ((S.type === "ring" || S.type === "bracelet") && S.show !== "finger") { shadow.position.set(mid[0], lo[1] - .1, mid[2]); shadow.scale.set(api.size[0] * 1.0, api.size[2] * 3.2 + 8, 1); obj.add(shadow); }
    api.piece = obj; root.add(obj); return api;
  };
  api.size2 = (w, h, dpr) => { api.w = w; api.h = h; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  // yaw and pitch turn the piece; zoom 1 fits it; whole = show all of a necklace
  api.draw = ({yaw = 0, pitch = 0, zoom = 1, whole = false, dx = 0, dy = 0, roll = 0}) => {
    if (!api.piece) return; const c = whole ? api.full : api.near, r = whole ? api.rFull : api.r, k = Math.tan(cam.fov * Math.PI / 360) * Math.min(1, cam.aspect);
    root.rotation.set(pitch, yaw, roll); api.piece.position.set(-c.x, -c.y, -c.z); shadow.material.opacity = Math.max(0, 1 - Math.max(0, pitch) * .55) * (api.lightBg ? .5 : 1);
    const d = r * (whole || api.type !== 'necklace' ? 1.1 : 1) / k / zoom; cam.position.set(dx * r, dy * r, d + r * .1); cam.lookAt(dx * r, dy * r, 0); cam.near = Math.max(.5, d - r * 6); cam.far = d + r * 12; cam.updateProjectionMatrix();
    R.render(scene, cam);
  };
  api.free = () => { drop(); pm.dispose(); R.dispose(); };
  return api;
}
