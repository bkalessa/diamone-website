// The page: moving intro, options, 3D stage, saved designs.
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {get(k, d) { try { return JSON.parse(localStorage.getItem("dmn-maker-" + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("dmn-maker-" + k, JSON.stringify(v)); } catch (e) {} }};
const ST = GEMS.STONES, low = s => s[0].toLowerCase() + s.slice(1), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// language: shared with the website
let lang = "en"; try { lang = localStorage.getItem("diamone-lang") || "en"; } catch (e) {} if (location.hash === "#ar") lang = "ar"; if (location.hash === "#en") lang = "en";
const t = x => lang === "ar" ? AR[x] ?? x : x, ltr = x => "\u2066" + x + "\u2069", ar = () => lang === "ar";
const OWNER = !!window.claude?.use; // the private copy in Claude; the website copy has no account
const SITE = "https://xn--diamon-gva.com/maker/", WA = "96566660777";
const clean = o => { // keep only known values, so an old or odd save or link still opens
  const s = {...D.DEFAULT}; for (const k in s) if (o && typeof o[k] === typeof s[k]) s[k] = o[k];
  const M = JEWEL.METALS, C = GEMS.CUTS, own = (m, k, d) => { if (!Object.hasOwn(m, s[k])) s[k] = d ?? D.DEFAULT[k]; };
  own(D.TYPES, "type"); s.base = s.type === "ring" ? "" : Object.hasOwn(D.BASE[s.type], s.base) ? s.base : Object.keys(D.BASE[s.type])[0];
  [["design", D.DESIGN], ["setting", D.SETTING], ["layout", D.LAYOUT], ["cut", C], ["cut2", C], ["stone", ST], ["stone2", ST], ["accent", ST], ["accent2", ST], ["sideStone", ST], ["sides", D.SIDES], ["band", D.BAND], ["bandStones", D.BSTONES], ["cover", D.COVER], ["metal", M], ["head", {same: 1, ...M}], ["finish", JEWEL.FINISH], ["chain", D.CHAIN], ["hang", D.HANG], ["wrist", D.WRIST], ["drop", D.DROP], ["mix", {one: 1, alt: 1}], ["match", D.MATCH], ["matchStones", D.BSTONES]].forEach(([k, m]) => own(m, k));
  const num = (k, a, b) => s[k] = Number.isFinite(s[k]) ? clamp(s[k], a, b) : D.DEFAULT[k]; num("ct", .05, 12); num("bandW", 1.2, 16); num("size", 2, 16); num("chainW", .4, 3); num("grams", 0, 900); if (![40, 45, 50, 60].includes(s.len)) s.len = 45; s.unsure = s.unsure ? 1 : 0; s.eng = s.eng.slice(0, 24); return s; };
const encode = s => { const o = {}; for (const k in s) if (s[k] !== D.DEFAULT[k]) o[k] = s[k]; return SITE + "#d=" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const decode = h => { const m = /#d=([\w-]+)/.exec(h || ""); if (!m) return null; try { return clean(JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))))); } catch (e) { return null; } };
const linked = decode(location.hash), wanted = D.TYPES[location.hash.slice(1)] ? location.hash.slice(1) : location.hash === "#rings" ? "ring" : {"#necklaces": "necklace", "#bracelets": "bracelet"}[location.hash];
const hot = window.claude?.hot?.data, first = D.STYLES[1];
let S = clean(linked || hot?.S || (wanted ? D.STYLES.find(s => s.type === wanted).s : store.get("draft")) || first.s), tab = linked ? "finish" : hot?.tab || "style", styleId = linked ? -1 : hot ? hot.styleId : wanted ? D.STYLES.find(s => s.type === wanted).id : store.get("style", first.id), fam = "All", shut = hot?.shut || {}, show = "", undo = [], openId = hot?.openId || null;
window.claude?.hot?.snapshot?.(() => ({S, tab, styleId, openId, shut, app: !$("app").hidden, form}));
let form = hot?.form || {client: "", note: ""};

// ---------- intro film ----------
const sid = n => D.STYLES.find(s => s.name === n).s;
const SHOTS = [
  [sid("Emerald three-stone"), {yaw: -1.0, pitch: .5, zoom: 2.3, dy: .5, dx: 0}, {yaw: .05, pitch: .75, zoom: 1.7, dy: .36, dx: 0}],
  [sid("Starburst"), {yaw: .7, pitch: .3, zoom: 2.4, dy: .55, dx: .05}, {yaw: -.2, pitch: 1.0, zoom: 1.5, dy: .26, dx: 0}],
  [sid("Pear drops"), {yaw: -.7, pitch: .1, zoom: 1.9, dy: -.3, dx: .35}, {yaw: .25, pitch: 0, zoom: 1.05, dy: .02, dx: 0}],
  [{...sid("Double halo"), stone: "pd", head: "rg", metal: "rg"}, {yaw: -.2, pitch: 1.15, zoom: 2.6, dy: .3, dx: 0}, {yaw: -.95, pitch: .5, zoom: 1.4, dy: .18, dx: 0}],
  [sid("Halo pendant"), {yaw: .7, pitch: .1, zoom: 1.7, dy: -.05, dx: 0}, {yaw: -.35, pitch: .02, zoom: 1.0, dy: .04, dx: 0}],
  [sid("Emerald cut tennis"), {yaw: -.6, pitch: .7, zoom: 3, dy: .1, dx: .55}, {yaw: .1, pitch: .95, zoom: 1.15, dy: 0, dx: 0}]
];
let IV = null, introOn = false, playing = !still, shotN = -1, shotT = 0, last = 0;
const ICON = {pause: '<svg viewBox="0 0 16 16"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>', play: '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>'};
const LEN = 5.6;
function introSize() { const c = $("ic"); IV.size2(c.clientWidth || innerWidth, c.clientHeight || innerHeight, Math.min(devicePixelRatio || 1, 1.75)); }
function introDraw() { const [, a, b] = SHOTS[shotN], x = clamp(shotT / LEN, 0, 1), e = 1 - (1 - x) ** 2.2, p = {}; for (const k in a) p[k] = a[k] + (b[k] - a[k]) * e; const wide = innerWidth > innerHeight * 1.05; if (wide) { p.zoom *= .84; p.dx -= .52 / p.zoom * Math.min(1.5, innerWidth / innerHeight) / 1.5; } p.dy -= wide ? .06 : .3 / p.zoom * 1.0; IV.draw(p); }
function introShot(n) { shotN = n % SHOTS.length; shotT = 0; IV.set(SHOTS[shotN][0]); introDraw(); $("ic").style.opacity = 1; }
function introLoop(t) {
  if (!introOn) return; requestAnimationFrame(introLoop);
  const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (!playing || document.hidden) return;
  shotT += dt; if (shotT > LEN - .7) $("ic").style.opacity = 0; if (shotT > LEN) return introShot(shotN + 1); introDraw();
}
function playIntro() {
  $("intro").hidden = false; $("app").hidden = true; scrollTo(0, 0);
  $("pause").innerHTML = playing ? ICON.pause : ICON.play; $("pause").setAttribute("aria-label", t(playing ? "Pause the film" : "Play the film"));
  if (!GL) { $("pause").hidden = true; return; }
  IV = makeView($("ic")); introSize(); introOn = true; introShot(shotN < 0 ? 0 : shotN); if (!playing) { shotT = LEN * .6; introDraw(); } last = performance.now(); requestAnimationFrame(introLoop);
}
$("pause").onclick = () => { playing = !playing; $("pause").innerHTML = playing ? ICON.pause : ICON.play; $("pause").setAttribute("aria-label", t(playing ? "Pause the film" : "Play the film")); };
// a canvas can hold one context, so each run of the film gets a fresh one
function stopIntro() { introOn = false; if (IV) { IV.free(); IV.R.forceContextLoss(); IV = null; const c = $("ic").cloneNode(); c.style.opacity = 0; $("ic").replaceWith(c); } $("intro").hidden = true; }
function enter() { stopIntro(); $("app").hidden = false; scrollTo(0, 0); startStage(); }
$("start").onclick = () => { tab = "style"; enter(); };
$("resume").onclick = enter;
$("home").onclick = () => { if (OWNER) playIntro(); else location.href = "../"; }; $("film").onclick = () => playIntro();

// ---------- 3D stage ----------
const GL = (() => { try { const c = document.createElement("canvas"), g = c.getContext("webgl2") || c.getContext("webgl"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g && !!window.THREE; } catch (e) { return false; } })();
const POSE = {ring: {yaw: -.6, pitch: .52}, earrings: {yaw: -.28, pitch: .06}, necklace: {yaw: -.22, pitch: .05}, bracelet: {yaw: -.3, pitch: .95}};
const VIEWS = {
  ring: [["Turn", null], ["Front", {yaw: 0, pitch: .04}], ["Top", {yaw: 0, pitch: 1.4}], ["Side", {yaw: Math.PI / 2, pitch: .08}], ["Inside", {yaw: 0, pitch: .62}], ["On stand", {yaw: -.45, pitch: .95, finger: 1, zoom: .8}]],
  earrings: [["Turn", null], ["Front", {yaw: 0, pitch: 0}], ["Side", {yaw: 1.15, pitch: .05}], ["Below", {yaw: -.3, pitch: -.5}]],
  necklace: [["Turn", null], ["Front", {yaw: 0, pitch: 0}], ["Side", {yaw: .9, pitch: .05}], ["Full length", {yaw: -.12, pitch: .12, whole: 1}]],
  bracelet: [["Turn", null], ["Front", {yaw: 0, pitch: .06}], ["Top", {yaw: 0, pitch: 1.4}], ["Side", {yaw: .95, pitch: .6}]]
};
let W = null, pose = {...POSE.ring, zoom: 1, whole: false}, goal = null, view = 0, spin = store.get("spin", !still), touched = 0, dirty = true, need = true, dpr = 1, slow = 0, ptr = new Map(), pinch = 0;
function startStage() {
  if (!GL) { $("hint").textContent = t("This browser can't show 3D. Try Safari or Chrome on a newer device."); ui(); return; }
  if (!W) { W = makeView($("cv")); dpr = Math.min(devicePixelRatio || 1, 2); new ResizeObserver(() => { fit(); dirty = true; }).observe($("hold")); requestAnimationFrame(loop); }
  setView(0); ui();
}
function fit() { const h = $("hold"); if (h.clientWidth && h.clientHeight) W.size2(h.clientWidth, h.clientHeight, dpr); }
function setView(i) { const v = VIEWS[S.type][i] || VIEWS[S.type][0], f = v[1]?.finger ? "finger" : ""; view = i; if (f !== show) { show = f; need = true; } const p = v[1] || POSE[S.type]; goal = {yaw: p.yaw, pitch: p.pitch, zoom: p.zoom || 1}; pose.whole = !!p.whole; touched = i ? Infinity : 0; [...$("views").children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); dirty = true; }
let tLast = 0, miniT = 0;
function loop(t) {
  requestAnimationFrame(loop); if ($("app").hidden || document.hidden) return;
  const dt = Math.min(.1, (t - tLast) / 1000); tLast = t;
  if (need) { need = false; W.set({...S, show}); dirty = true; miniT = t + 260; worth(); }
  if (goal) { const k = 1 - Math.exp(-dt * 7); let done = true; for (const q in goal) { const d = goal[q] - pose[q]; pose[q] += d * k; if (Math.abs(d) > .002) done = false; } if (done || still) { Object.assign(pose, goal); goal = null; } dirty = true; }
  else if (spin && !ptr.size && t > touched) { pose.yaw += dt * (S.type === "ring" || S.type === "bracelet" ? .32 : Math.cos(t / 2600) * .22); dirty = true; }
  if (dirty) {
    dirty = false; const a = performance.now(); W.draw(pose);
    if (miniT && t > miniT) { miniT = 0; minis(); }
    if (dt > .045 && dt < .1) { if (++slow > 14 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; fit(); dirty = true; } } else slow = Math.max(0, slow - 1);
  } else if (miniT && t > miniT) { miniT = 0; minis(); }
}
// small pictures of each angle, drawn with the same renderer
function shotTo(canvas, p, w, h) { W.size2(w, h, 1); W.draw({zoom: 1, ...p}); canvas.width = w; canvas.height = h; const x = canvas.getContext("2d"); return [x, W.R.domElement]; }
function minis() {
  const cs = [...$("views").querySelectorAll("canvas")], was = show; if (was) W.set({...S, show: ""}); VIEWS[S.type].forEach(([, p], i) => { if (!cs[i] || p?.finger) return; const [x, src] = shotTo(cs[i], {...(p || POSE[S.type]), whole: !!p?.whole}, 116, 116); x.drawImage(src, 0, 0); });
  const fi = VIEWS[S.type].findIndex(v => v[1]?.finger); if (fi >= 0 && cs[fi]) { W.set({...S, show: "finger"}); const [x, src] = shotTo(cs[fi], VIEWS[S.type][fi][1], 116, 116); x.drawImage(src, 0, 0); W.set({...S, show: was}); }
  fit(); W.draw(pose);
}
const hold = $("hold");
hold.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; hold.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); goal = null; pinch = 0; $("hint").style.opacity = 0; });
hold.addEventListener("pointermove", e => {
  const o = ptr.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; ptr.set(e.pointerId, n);
  if (ptr.size === 1) { pose.yaw += (n[0] - o[0]) * .009; pose.pitch = clamp(pose.pitch + (n[1] - o[1]) * .007, -1.5, 1.57); }
  else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) pose.zoom = clamp(pose.zoom * d / pinch, .7, 5); pinch = d; }
  dirty = true;
});
const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; touched = view && touched === Infinity ? Infinity : performance.now() + 5000; };
hold.addEventListener("pointerup", up); hold.addEventListener("pointercancel", up);
hold.addEventListener("wheel", e => { e.preventDefault(); goal = null; pose.zoom = clamp(pose.zoom * Math.exp(-e.deltaY * .0014), .7, 5); dirty = true; }, {passive: false});
hold.addEventListener("dblclick", () => setView(view));
const bgLite = on => { $("stage").classList.toggle("lite", on); store.set("lite", on); }; bgLite(store.get("lite", false));
$("lite").onclick = () => bgLite(!$("stage").classList.contains("lite"));
const spinUI = () => $("spin").setAttribute("aria-pressed", spin); $("spin").onclick = () => { spin = !spin; if (spin) { setView(0); } $("spin").style.opacity = spin ? 1 : .45; store.set("spin", spin); spinUI(); }; $("spin").style.opacity = spin ? 1 : .45; spinUI();
const client = on => { document.body.classList.toggle("client", on); if (on) { setView(0); document.documentElement.requestFullscreen?.().catch(() => {}); $("exit").focus(); } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
$("full").onclick = () => client(true); $("exit").onclick = () => client(false);
addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("client")) client(false); });

// ---------- words ----------
const isBandOnly = () => S.layout === "none" && (S.type === "ring" || (S.type === "bracelet" && S.base === "bangle") || (S.type === "necklace" && S.base === "collar") || (S.type === "earrings" && S.base === "hoop")) || (S.type === "earrings" && S.base === "hoopfront");
const hasBand = () => S.type === "ring" || (S.type === "bracelet" && ["bangle", "cuff"].includes(S.base)) || (S.type === "earrings" && ["hoop", "hoopfront", "huggie"].includes(S.base)) || (S.type === "necklace" && S.base === "collar");
const hasChain = () => (S.type === "necklace" && !["riviera", "graduated", "collar"].includes(S.base)) || (S.type === "bracelet" && ["chain", "station"].includes(S.base));
const two = () => (S.type === "ring" && S.layout === "toi") || (S.type === "bracelet" && S.base === "cuff") || (S.type === "necklace" && ["toi", "trio"].includes(S.base)) || (S.type === "earrings" && ["double", "chandelier"].includes(S.base));
const lineOf = () => (S.type === "bracelet" && ["tennis", "tennis2", "station"].includes(S.base)) || (S.type === "necklace" && ["riviera", "graduated", "station", "curve"].includes(S.base)) || (S.type === "earrings" && ["line", "climber"].includes(S.base));
const noHead = () => (S.type === "bracelet" && /tennis/.test(S.base)) || (S.type === "necklace" && ["riviera", "graduated", "curve"].includes(S.base)) || isBandOnly();
const CUTAR = {round: "بالقَصّة الدائرية", lite: "بالقَصّة الدائرية", oval: "بالقَصّة البيضاوية", cushion: "بقَصّة الكوشن", princess: "بقَصّة الأميرة", emerald: "بقَصّة الزمرد", asscher: "بقَصّة آشر", radiant: "بقَصّة الراديانت", pear: "بقَصّة الكمثرى", marquise: "بقَصّة الماركيز", heart: "بقَصّة القلب", trillion: "بالقَصّة المثلثة", baguette: "بقَصّة الباغيت", taper: "بقَصّة باغيت مستدقّة"};
const stoneWord = (c, k) => ar() ? t(ST[k][0]) + (GEMS.isPearl(k) ? "" : " " + CUTAR[c]) : GEMS.isPearl(k) ? low(ST[k][0]) : `${low(GEMS.CUTS[c][0])} ${low(ST[k][0])}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
function title() {
  const base = D.BASE[S.type]?.[S.base] || "", bs = S.bandStones === "none" ? "" : D.BSTONES[S.bandStones];
  if (ar()) {
    if (isBandOnly()) return S.type === "ring" ? `دبلة ${t(D.BAND[S.band])}${bs ? "، " + t(bs) : ""}` : t(base) + (bs ? "، " + t(bs) : "");
    if (S.type === "ring" && S.layout === "toi") return `خاتم بحجرين: ${t(ST[S.stone][0])} و${t(ST[S.stone2][0])}`;
    return `${S.type === "ring" ? "خاتم" : S.type === "earrings" ? "أقراط" : S.type === "necklace" ? "قلادة" : "سوار"} ${stoneWord(S.cut, S.stone)}`;
  }
  if (isBandOnly()) return S.type === "ring" ? `${D.BAND[S.band]} ${bs ? low(bs) + " " : ""}band` : base + (bs ? ", " + low(bs) : "");
  if (S.type === "ring" && S.layout === "toi") return `Two-stone ring, ${stoneWord(S.cut, S.stone)} and ${stoneWord(S.cut2, S.stone2)}`;
  return `${cap(stoneWord(S.cut, S.stone))} ${S.type === "ring" ? (S.design !== "none" ? low(D.DESIGN[S.design]) + " ring" : S.sides !== "none" ? "ring with side stones" : "ring") : low(base)}`;
}
const mm = n => n.toFixed(1), num = n => String(+n.toFixed(2)), ctw = n => ar() ? `${num(n)} قيراط` : `${num(n)} ct`, mmw = x => ar() ? `${ltr(x)} مم` : x + " mm";
function subtitle() { return [isBandOnly() ? "" : ctw(S.ct), S.type !== "ring" && !noHead() && S.design !== "none" ? t(D.DESIGN[S.design]) : ar() && S.type === "ring" && S.layout === "single" && S.design !== "none" ? t(D.DESIGN[S.design]) : "", t(JEWEL.METALS[S.metal][0]), S.finish !== "polished" ? t(JEWEL.FINISH[S.finish]) : "", S.type === "ring" && !S.unsure ? (ar() ? "مقاس " : "size ") + S.size : ""].filter(Boolean).join(" · "); }
const dimText = () => { const d = JEWEL.dims({stone: S.stone, cut: S.cut, ct: S.ct}); return mmw(`${mm(d.w * 2)} × ${mm(d.h * 2)}`); };
const grams = () => S.grams || (W ? Math.max(.1, W.grams) : 0);
function specs() {
  const r = [["Piece", title()], ["Metal", t(JEWEL.METALS[S.metal][0]) + (S.finish !== "polished" ? (ar() ? "، " : ", ") + t(JEWEL.FINISH[S.finish]) : "")]], c = ar() ? "، " : ", ", ab = ar() ? "نحو " : "about ";
  if (S.head !== "same" && !(isBandOnly() && S.band !== "vine")) r.push(["Setting metal", t(JEWEL.METALS[S.head][0])]);
  if (!isBandOnly()) { r.push([lineOf() ? "Largest stone" : "Main stone", `${cap(stoneWord(S.cut, S.stone))}${c}${ab}${ctw(S.ct)} (${dimText()})`]); if (!noHead()) r.push(["Setting", t(D.SETTING[S.setting]) + (S.design !== "none" ? c + t(D.DESIGN[S.design]) : "")]); }
  if (W) { const L = {}; Object.entries(W.list).forEach(([k, n]) => { const [st, cu, ct] = k.split("|"), id = stoneWord(cu, st); L[id] = L[id] || [0, 0]; L[id][0] += n; L[id][1] += n * +ct; }); const e = Object.entries(L); if (e.length) r.push(["All stones", e.map(([id, [n, ct]]) => ar() ? `${n} × ${id} (نحو ${ctw(ct)})` : `${n} × ${id} (about ${ctw(ct)})`).join(ar() ? "، " : ", ")]); }
  if (hasBand()) r.push(["Band", `${t(D.BAND[S.band])}${c}${mmw(mm(S.bandW))}${S.bandStones !== "none" ? c + t(D.BSTONES[S.bandStones]) : ""}`]);
  if (hasChain()) r.push(["Chain", t(D.CHAIN[S.chain]) + (S.type === "necklace" && S.base === "pendant" && S.hang === "fixed" ? c + (ar() ? t(D.HANG.fixed) : low(D.HANG.fixed)) : "")]);
  if (S.type === "ring") { r.push(["Ring size", S.unsure ? t("Not sure yet") : `US ${S.size} (${mmw(mm(JEWEL.usInner(S.size) * 2))})`]); if (S.match !== "none") r.push(["Matching bands", t(D.MATCH[S.match])]); if (S.eng.trim()) r.push(["Engraving", S.eng.trim()]); }
  if (S.type === "necklace" && S.base !== "collar") r.push(["Length", S.len + (ar() ? " سم" : " cm")]); if (S.type === "bracelet") r.push(["Wrist", t(D.WRIST[S.wrist])]);
  return r;
}
const goldLine = () => { const kt = JEWEL.KT[S.metal]; return kt ? `${GOLD.kd(GOLD.price(kt) * grams())} ${ar() ? "د.ك" : "KWD"}` : ""; };
const plain = () => specs().map(([a, b]) => `${t(a)}: ${b}`).concat([`${t("Metal weight (grams)")}: ${ar() ? "نحو" : "about"} ${mm(grams())}`], goldLine() ? [`${t("Gold value today")}: ${goldLine()}`] : [], form.note.trim() ? [`${t("Notes")}: ${form.note.trim()}`] : []).join("\n");
const waHref = () => OWNER ? "https://wa.me/?text=" + encodeURIComponent(`${ar() ? "تصميمك من ديامونيه" : "Your Diamoné design"}\n${plain()}\n\n${ar() ? "شاهده بالأبعاد الثلاثية" : "See it in 3D"}: ${encode(S)}`)
  : `https://wa.me/${WA}?text=` + encodeURIComponent(`${ar() ? "مرحباً ديامونيه، صمّمت هذه القطعة على موقعكم" : "Hello Diamoné, I designed this on your website"}${form.client.trim() ? (ar() ? "\nالاسم: " : "\nName: ") + form.client.trim() : ""}\n${plain()}\n\n${ar() ? "افتح التصميم" : "Open the design"}: ${encode(S)}`);

// ---------- options, in five steps ----------
const PICS = {}; for (const f in SHEETS) { const {cols, rows, names} = SHEETS[f]; names.forEach((n, i) => PICS[n] = `background-image:url(img/${f}.webp);background-size:${cols * 100}% ${rows * 100}%;background-position:${i % cols / (cols - 1) * 100}% ${Math.floor(i / cols) / (rows - 1) * 100}%`); }
const img = n => `<span class="pic" style="${PICS[n] || ""}"></span>`;
const opt = (key, k, inner, text) => `<button class="o" type="button" id="${key}-${String(k).replace(".", "_")}" data-k="${key}" data-v="${k}" aria-pressed="${String(S[key]) === String(k)}">${inner}${esc(t(text))}</button>`;
const tiles = (key, map, pre, cls = "") => `<div class="g ${cls}">${Object.entries(map).map(([k, n]) => opt(key, k, img(pre + k), n)).join("")}</div>`;
const words = (key, map) => `<div class="tx">${(Array.isArray(map) ? map.map(x => [x, String(x)]) : Object.entries(map)).map(([k, n]) => opt(key, k, "", n)).join("")}</div>`;
const cutMap = Object.fromEntries(D.CUTS.map(k => [k, GEMS.CUTS[k][0]]));
const stones = key => Object.entries(D.STONE_GROUPS).map(([g, l]) => `<h4>${t(g)}</h4><div class="g sm">${l.map(k => opt(key, k, img("stone-" + k), ST[k][0])).join("")}</div>`).join("");
const metals = (key, same) => `<div class="g sm">${[...(same ? [["same", ["Same as band", "conic-gradient(#f6cf7c 0 33%,#eceae6 0 66%,#f3bfa6 0)"]]] : []), ...Object.entries(JEWEL.METALS)].map(([k, m]) => opt(key, k, `<i style="--c:${m[1]}"></i>`, m[0])).join("")}</div>`;
const range = (key, a, b, st, name) => `<input type="range" id="r-${key}" data-r="${key}" min="${a}" max="${b}" step="${st}" value="${S[key]}" aria-label="${t(name)}">`;
const accents = () => S.design !== "none" && !noHead() || S.bandStones !== "none" && hasBand() && !["rope", "beaded"].includes(S.band) || ["bar", "lariat", "trio", "drop", "line", "chandelier", "climber"].includes(S.base) || S.mix === "alt" && lineOf() || S.chain === "tennis" && hasChain() || S.band === "vine" && hasBand() || S.match !== "none" && S.type === "ring";
// a section: [key, heading, current choice, content, shown, starts open]
const STEPS = {
  style: ["Style", () => { const F = D.FAMILIES[S.type], names = ["All", ...Object.keys(F)]; if (!names.includes(fam)) fam = "All"; const l = D.STYLES.filter(s => s.type === S.type && (fam === "All" || s.fam === fam));
    return `<div class="fam">${names.map((n, i) => `<button type="button" id="fam-${i}" data-fam="${esc(n)}" aria-pressed="${n === fam}">${t(n)}</button>`).join("")}</div>` + (fam === "All" ? Object.keys(F) : [fam]).map(f => `${fam === "All" ? `<h4 class="fh">${t(f)}</h4>` : ""}<div class="g big">${l.filter(s => s.fam === f).map(s => `<button class="o" type="button" id="st-${s.id}" data-st="${s.id}" aria-pressed="${styleId === s.id}">${img("s" + s.id)}${esc(t(s.name))}</button>`).join("")}</div>`).join(""); }],
  stone: ["Stone", () => isBandOnly() ? `<p class="fine" style="margin-top:20px">${t("This design has no main stone. Choose its small stones in the next step.")}</p>` : [
    ["cut", "Cut", t(GEMS.CUTS[S.cut][0]), () => tiles("cut", cutMap, "cut-", "sm"), !GEMS.isPearl(S.stone)],
    ["stone", "Colour", t(ST[S.stone][0]), () => stones("stone")],
    ["ct", "Size", "", () => range("ct", .1, lineOf() && !["graduated", "station"].includes(S.base) && S.type !== "earrings" ? 2 : 8, .05, "Size")],
    ["cut2", "Second stone cut", t(GEMS.CUTS[S.cut2][0]), () => tiles("cut2", cutMap, "cut-", "sm"), two()],
    ["stone2", "Second stone", t(ST[S.stone2][0]), () => stones("stone2"), two()]]],
  design: ["Design", () => [
    ["base", "Form", S.type === "ring" ? "" : t(D.BASE[S.type][S.base]), () => tiles("base", D.BASE[S.type], `base-${S.type}-`), S.type !== "ring"],
    ["hang", "How it joins the chain", t(D.HANG[S.hang]), () => tiles("hang", D.HANG, "hang-"), S.type === "necklace" && S.base === "pendant"],
    ["layout", "Main stones", t(D.LAYOUT[S.layout]), () => tiles("layout", D.LAYOUT, "layout-"), S.type === "ring"],
    ["pos", "Position of the stone", t({single: "Upright", toi: "Upright", ew: "Sideways", none: "No main stone"}[S.layout]), () => words("layout", {single: "Upright", ew: "Sideways", ...(["bangle", "collar", "hoop"].includes(S.base) ? {none: "No main stone"} : {})}), S.type !== "ring" && ["pendant", "stud", "bangle", "chain", "tennis", "riviera", "graduated", "curve", "drop", "huggie", "collar", "hoop"].includes(S.base)],
    ["design", "Around the main stone", t(D.DESIGN[S.design]), () => tiles("design", D.DESIGN, "design-"), !noHead()],
    ["setting", "How the stone is held", t(D.SETTING[S.setting]), () => tiles("setting", D.SETTING, "setting-"), !noHead()],
    ["sides", "Side stones", t(D.SIDES[S.sides]), () => tiles("sides", D.SIDES, "sides-"), S.type === "ring" && !isBandOnly() && S.layout !== "toi"],
    ["sideStone", "Side stone colour", t(ST[S.sideStone][0]), () => stones("sideStone"), S.type === "ring" && !isBandOnly() && S.layout !== "toi" && S.sides !== "none"],
    ["mix", "Colours in the line", t(S.mix === "alt" ? "Two colours" : "One colour"), () => words("mix", {one: "One colour", alt: "Two colours"}), lineOf()],
    ["accent", "Small stones colour", t(ST[S.accent][0]), () => stones("accent"), accents()],
    ["accent2", "Second small colour", t(ST[S.accent2][0]), () => stones("accent2"), ["double", "starburst", "snow", "cluster"].includes(S.design) && !noHead()]]],
  metal: ["Metal", () => [
    ["metal", "Metal", t(JEWEL.METALS[S.metal][0]), () => metals("metal")],
    ["head", "Metal around the stones", S.head === "same" ? t("Same as band") : t(JEWEL.METALS[S.head][0]), () => metals("head", 1), !isBandOnly() || S.band === "vine"],
    ["finish", "Surface", t(JEWEL.FINISH[S.finish]), () => words("finish", JEWEL.FINISH)],
    ["band", "Band shape", t(D.BAND[S.band]), () => tiles("band", D.BAND, "band-"), hasBand()],
    ["bandW", "Band width", "", () => range("bandW", S.type === "bracelet" ? 3 : 1.6, S.type === "bracelet" ? 16 : 9, .1, "Band width"), hasBand()],
    ["bandStones", "Stones on the band", t(D.BSTONES[S.bandStones]), () => tiles("bandStones", D.BSTONES, "bstones-"), hasBand() && !["rope", "vine", "beaded"].includes(S.band)],
    ["cover", "How far they go", t(D.COVER[S.cover]), () => words("cover", D.COVER), hasBand() && !["rope", "vine", "beaded"].includes(S.band) && S.bandStones !== "none"],
    ["chain", "Chain", t(D.CHAIN[S.chain]), () => tiles("chain", D.CHAIN, "chain-"), hasChain()],
    ["chainW", "Chain thickness", "", () => range("chainW", .5, 2.4, .1, "Chain thickness"), hasChain()]]],
  finish: ["Finish", () => [
    ["size", "Ring size", S.unsure ? t("Not sure yet") : "US " + S.size, () => `<div class="tx"><button class="o" type="button" id="unsure" aria-pressed="${!!S.unsure}">${t("Not sure yet")}</button>` + words("size", Array.from({length: 23}, (_, i) => 3 + i / 2)).replace('<div class="tx">', "").replaceAll(S.unsure ? 'aria-pressed="true"' : "\0", 'aria-pressed="false"'), S.type === "ring"],
    ["eng", "Engraving inside", S.eng, () => `<input class="in" id="eng" maxlength="24" value="${esc(S.eng)}" placeholder="${t("Names or a date")}" aria-label="${t("Engraving")}">`, S.type === "ring"],
    ["match", "Matching bands", t(D.MATCH[S.match]), () => tiles("match", D.MATCH, "match-"), S.type === "ring"],
    ["len", "Necklace length", S.len + (ar() ? " سم" : " cm"), () => words("len", [40, 45, 50, 60]), S.type === "necklace" && S.base !== "collar"],
    ["wrist", "Wrist", t(D.WRIST[S.wrist]), () => words("wrist", D.WRIST), S.type === "bracelet"],
    ["drop", "Earring length", t(D.DROP[S.drop]), () => words("drop", D.DROP), S.type === "earrings" && !["stud", "chandelier"].includes(S.base) || S.type === "earrings" && S.base === "chandelier"],
    ["sum", "Your design", "", () => `<dl class="sp">${specs().map(([a, b]) => `<dt>${t(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl><p class="fine">${t("Sizes and weights are estimates from the 3D shape. We confirm them with you before making the piece.")}</p>`, true, true],
    ["gold", "Weight and gold value", "", () => `<label class="fine" for="grams">${t("Metal weight (grams)")}</label><input class="in" id="grams" type="number" inputmode="decimal" min="0.1" max="900" step="0.1" value="${mm(grams())}"><p class="gv" id="gv"></p><p class="fine">${t("The weight is an estimate for a solid piece. You can change it.")}</p>`, true, true],
    ["send", "Send or save", "", () => `<input class="in" id="client" value="${esc(form.client)}" maxlength="60" placeholder="${t(OWNER ? "Client name" : "Your name")}" aria-label="${t(OWNER ? "Client name" : "Your name")}" autocomplete="off"><textarea class="in" id="note" rows="2" maxlength="400" placeholder="${t("Notes")}" aria-label="${t("Notes")}" style="margin-top:8px">${esc(form.note)}</textarea>
      <a class="btn solid wa" id="wa" href="${esc(waHref())}" target="_blank" rel="noopener">${t(OWNER ? "Send to your client on WhatsApp" : "Send my design on WhatsApp")}</a>
      <div class="row"><button class="btn${OWNER ? " solid" : ""}" id="save" type="button">${t(openId ? "Save changes" : "Save design")}</button>${openId ? `<button class="btn" id="saveNew" type="button">${t("Save as new")}</button>` : ""}<button class="btn" id="pic" type="button">${t("Make a picture")}</button><button class="btn" id="copyL" type="button">${t("Copy link")}</button><button class="btn" id="copy" type="button">${t("Copy details")}</button></div><p id="msg" role="status"></p>`, true, true]]]
};
const KEYS = Object.keys(STEPS);
const live = {ct: () => `${ctw(S.ct)} · ${dimText()}`, bandW: () => mmw(mm(S.bandW)), chainW: () => mm(S.chainW), eng: () => S.eng};
function values() { for (const k in live) { const e = $("v-" + k); if (e) e.textContent = live[k](); } $("ttl").textContent = title(); $("sub").textContent = subtitle(); $("cap").children[0].textContent = title(); $("cap").children[1].textContent = subtitle(); $("undo").disabled = !undo.length; }
// weight, gold value and the WhatsApp message follow the 3D model
function worth() {
  if (tab !== "finish" || !$("gv")) return; const g = $("grams"); if (document.activeElement !== g) g.value = mm(grams());
  const v = goldLine(), kt = JEWEL.KT[S.metal]; $("gv").innerHTML = v ? `${t("Gold value today")}<b>${v}</b><span>${ar() ? `سعر الغرام لعيار ${kt}: ${GOLD.kd(GOLD.price(kt))} د.ك · ${GOLD.live ? "مباشر " + GOLD.atAr : GOLD.atAr}` : `${kt}K at ${GOLD.kd(GOLD.price(kt))} KWD per gram · ${GOLD.live ? "live, " + GOLD.at : "rate on " + GOLD.at}`}<br>${t("Stones and workmanship are priced in your quote.")}</span>` : t("This metal is priced in your quote.");
  const d = document.querySelector("#sec-sum dl"); if (d) d.innerHTML = specs().map(([a, b]) => `<dt>${t(a)}</dt><dd>${esc(b)}</dd>`).join(""); $("wa").href = waHref();
}
let vType = "";
function body() {
  const c = STEPS[tab][1](); if (typeof c === "string") return c; let n = 0;
  return c.filter(s => s[4] ?? true).map(([k, h, v, f, , o]) => { const id = tab + "." + k, open = shut[id] === undefined ? o || n < 2 || ["ct", "bandW", "chainW"].includes(k) : !shut[id]; n++; return `<details class="sec" id="sec-${k}" data-sec="${id}"${open ? " open" : ""}><summary><span>${t(h)}</span><em id="v-${k}">${esc(v)}</em></summary><div>${f()}</div></details>`; }).join("");
}
function ui() {
  if (!STEPS[tab]) tab = "style"; const f = document.activeElement?.id;
  $("types").innerHTML = Object.entries(D.TYPES).map(([k, n]) => `<button type="button" id="ty-${k}" data-ty="${k}" aria-pressed="${k === S.type}">${t(n)}</button>`).join("");
  $("tabs").innerHTML = KEYS.map((k, i) => `<button type="button" id="tab-${k}" data-tab="${k}"${k === tab ? ' aria-current="step"' : ""}><b>${i + 1}</b>${t(STEPS[k][0])}</button>`).join("");
  $("body").innerHTML = body(); const i = KEYS.indexOf(tab);
  $("foot").innerHTML = `<button class="btn" type="button" data-tab="${KEYS[i - 1] || ""}"${i ? "" : " disabled"}>${t("Back")}</button><span>${t("Step")} ${i + 1} ${t("of")} 5</span>` + (i < 4 ? `<button class="btn solid" type="button" data-tab="${KEYS[i + 1]}">${t("Next")}</button>` : `<button class="btn solid" type="button" id="fSend">${t(OWNER ? "Save design" : "WhatsApp")}</button>`);
  if (vType !== S.type + lang) { vType = S.type + lang; $("views").innerHTML = VIEWS[S.type].map(([n], j) => `<button type="button" data-view="${j}" aria-pressed="${j === view}"><canvas width="116" height="116" aria-hidden="true"></canvas>${t(n)}</button>`).join(""); }
  values(); worth(); if (f && $(f)) $(f).focus({preventScroll: true});
}
const keep = () => { store.set("draft", S); store.set("style", styleId); };
let lastKey = "", lastAt = 0;
function change(o, key) { const now = Date.now(); if (!(key && key === lastKey && now - lastAt < 900)) { undo.push({S, styleId}); if (undo.length > 60) undo.shift(); } lastKey = key; lastAt = now; S = {...S, ...o}; need = true; keep(); }
function goTab(k) { if (!k) return; tab = k; ui(); const y = document.querySelector(".head").getBoundingClientRect().bottom + scrollY - (innerWidth <= 900 ? $("stage").offsetHeight : 0); if (scrollY > y) scrollTo(0, y); }
$("types").addEventListener("click", e => { const b = e.target.closest("[data-ty]"); if (!b || b.dataset.ty === S.type) return; const s = D.STYLES.find(x => x.type === b.dataset.ty); change({...s.s, metal: S.metal}); styleId = s.id; openId = null; tab = "style"; fam = "All"; view = 0; ui(); setView(0); keep(); });
[$("tabs"), $("foot")].forEach(el => el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.id === "fSend") { if (OWNER) return saveDesign(false); return $("wa").click(); } if (b.dataset.tab) goTab(b.dataset.tab); }));
$("views").addEventListener("click", e => { const b = e.target.closest("[data-view]"); if (b) setView(+b.dataset.view); });
$("body").addEventListener("toggle", e => { const d = e.target; if (d.dataset?.sec && d.isConnected) shut[d.dataset.sec] = !d.open; }, true);
const copyText = (x, ok) => navigator.clipboard.writeText(x).then(() => say(t(ok)), () => say(t("Copying isn't allowed here.")));
$("body").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.fam) { fam = b.dataset.fam; return ui(); }
  if (b.dataset.st) { const s = D.STYLES.find(x => x.id === +b.dataset.st); change({...s.s, size: s.s.size !== D.DEFAULT.size ? s.s.size : S.size, unsure: S.unsure, eng: S.eng}); styleId = s.id; if (view) setView(0); ui(); keep(); return; }
  if (b.id === "unsure") { change({unsure: S.unsure ? 0 : 1}); return ui(); }
  if (b.dataset.k) {
    const k = b.dataset.k, v = typeof D.DEFAULT[k] === "number" ? +b.dataset.v : b.dataset.v, o = {[k]: v, grams: 0};
    if (k === "base") { const like = D.STYLES.find(s => s.type === S.type && s.s.base === v)?.s; if (like) { ["chain", "chainW", "bandW", "band", "bandStones", "cover", "layout", "mix"].forEach(q => o[q] = like[q]); const small = s => ["tennis", "tennis2", "riviera", "curve"].includes(s); if (small(v) !== small(S.base) || v === "graduated" || S.base === "graduated") o.ct = like.ct; if (["curve", "climber"].includes(v)) o.design = "none"; } }
    if (k === "layout" && v === "none" && S.bandStones === "none" && S.type === "ring") Object.assign(o, {bandStones: "row", cover: "full"});
    if (k === "chain") o.chainW = v === "pearls" ? 1.6 : v === "tennis" ? 1.2 : S.chain === "pearls" ? .8 : S.chainW;
    if (k === "size") o.unsure = 0;
    change(o); return ui();
  }
  if (b.id === "save" || b.id === "saveNew") return saveDesign(b.id === "saveNew");
  if (b.id === "pic") return picture();
  if (b.id === "copy") copyText("Diamoné\n" + plain(), "Details copied.");
  if (b.id === "copyL") copyText(encode(S), "Link copied.");
});
$("body").addEventListener("input", e => {
  const x = e.target; if (x.dataset.r) { change({[x.dataset.r]: +x.value, grams: 0}, x.dataset.r); values(); }
  if (x.id === "eng") { change({eng: x.value}, "eng"); if (view !== 4) setView(4); values(); worth(); }
  if (x.id === "grams") { const v = parseFloat(x.value); if (v > 0) { change({grams: Math.min(900, v)}, "grams"); worth(); } }
  if (x.id === "client" || x.id === "note") { form[x.id] = x.value; $("wa").href = waHref(); }
});
$("undo").onclick = () => { const u = undo.pop(); if (!u) return; const ty = S.type; S = u.S; styleId = u.styleId; lastKey = ""; need = true; keep(); if (ty !== S.type) view = 0; ui(); if (ty !== S.type) setView(0); };
const say = x => { const m = $("msg"); if (m) { m.textContent = x; m.scrollIntoView({block: "nearest"}); } };

// ---------- pictures ----------
function still2(w, h, p, sq) { const c = document.createElement("canvas"); if (!W) return c; if (need) { need = false; W.set({...S, show}); } const x = shotTo(c, p, w, h)[0]; const lite = $("stage").classList.contains("lite"), g = x.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .8); (lite ? ["#fff", "#ebeae8", "#d2d1ce"] : ["#37373b", "#161618", "#0d0d0e"]).forEach((k, i) => g.addColorStop([0, .62, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(W.R.domElement, 0, 0); fit(); W.draw(pose); return c; }
let picBlob = null;
function picture() {
  if (!W) return; const w = 1500, h = 1800, c = still2(w, h, {yaw: pose.yaw, pitch: pose.pitch, zoom: Math.min(pose.zoom, 1.6) * .98, whole: pose.whole}), x = c.getContext("2d");
  x.fillStyle = $("stage").classList.contains("lite") ? "#19191b" : "#f5f4f1"; x.textAlign = "center"; x.font = "500 52px 'Cormorant Garamond', Georgia, serif"; x.fillText("D I A M O N É", w / 2, 130);
  if (ar()) x.direction = "rtl"; let fs = 68; const tt = title(), face = ar() ? "Amiri" : "'Cormorant Garamond'", face2 = ar() ? "'IBM Plex Sans Arabic'" : "Jost"; do { x.font = `500 ${fs}px ${face}, Georgia, serif`; fs -= 3; } while (x.measureText(tt).width > w - 160 && fs > 30); x.fillText(tt, w / 2, h - 150); x.font = `400 36px ${face2}, sans-serif`; x.globalAlpha = .8; x.fillText(subtitle(), w / 2, h - 88);
  $("pimg").src = c.toDataURL("image/jpeg", .92); c.toBlob(b => picBlob = b, "image/jpeg", .92); $("pMsg").textContent = t("You can also press and hold the picture to save or share it."); $("dPic").showModal();
}
let DL = null; $("pSave").parentElement.hidden = OWNER;
if (OWNER) window.claude.use("downloads").then(d => { DL = d; $("pSave").parentElement.hidden = !d; }, () => {});
$("pSave").onclick = async () => {
  if (!picBlob) return; const name = "Diamone design.jpg";
  try {
    if (DL) await DL.save({filename: name, data: picBlob});
    else { const f = new File([picBlob], name, {type: "image/jpeg"}); if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({files: [f]})) await navigator.share({files: [f]}); else { const a = document.createElement("a"); a.href = URL.createObjectURL(picBlob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } }
    $("pMsg").textContent = t("Picture saved.");
  } catch (e) { $("pMsg").textContent = t(e?.code === "declined" || e?.name === "AbortError" ? "Not saved." : "Couldn't save here. Press and hold the picture instead."); }
};

// ---------- saved designs ----------
let DB = null, saved = store.get("saved", []);
const drawSaved = () => {
  $("mine").textContent = t("Saved") + (saved.length ? " " + saved.length : "");
  $("dlist").innerHTML = saved.length ? saved.map(d => `<div class="sv"><img alt="" src="${/^data:image\/jpeg;base64,[\w+/=]+$/.test(d.img) ? d.img : ""}"><div><b>${esc(d.client || t("No name"))}</b><span>${esc(d.title)}</span><span>${esc(new Date(d.at).toLocaleDateString(ar() ? "ar-KW-u-nu-latn" : "en-GB", {day: "numeric", month: "short", year: "numeric"}))}${d.note ? " · " + esc(d.note) : ""}</span></div><div><button class="btn solid" type="button" data-open="${esc(d.id)}">${t("Open")}</button><button class="btn" type="button" data-del="${esc(d.id)}">${t("Delete")}</button></div></div>`).join("") : `<p class="fine">${t("Nothing saved yet. Finish a design, then save it.")}</p>`;
};
async function saveDesign(asNew) {
  const id = !asNew && openId || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d = {id, client: form.client.trim(), note: form.note.trim(), title: title(), at: Date.now(), state: JSON.stringify(S), img: W ? still2(168, 168, {...POSE[S.type]}).toDataURL("image/jpeg", .72) : ""};
  $("save").disabled = true;
  try { if (DB) await DB.doc("designs/" + id).set(d); saved = [d, ...saved.filter(x => x.id !== id)]; if (!DB) store.set("saved", saved); openId = id; drawSaved(); ui(); say(t(DB ? "Saved to your account." : "Saved on this device.")); }
  catch (e) { $("save").disabled = false; say(t("Couldn't save. Check your connection and try again.")); }
}
$("mine").onclick = () => { drawSaved(); $("dSaved").showModal(); };
$("dlist").addEventListener("click", async e => {
  const o = e.target.closest("[data-open]"), x = e.target.closest("[data-del]");
  if (o) { const d = saved.find(s => s.id === o.dataset.open); let st; try { st = JSON.parse(d.state); } catch (er) { return; } change(clean(st)); styleId = -1; openId = d.id; form = {client: d.client || "", note: d.note || ""}; tab = "finish"; view = 0; $("dSaved").close(); need = false; if (W) W.set({...S, show: show = ""}); miniT = 1; ui(); setView(0); }
  if (x) { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = t("Delete for good?"); return; } try { if (DB) await DB.doc("designs/" + x.dataset.del).delete(); saved = saved.filter(s => s.id !== x.dataset.del); if (!DB) store.set("saved", saved); if (openId === x.dataset.del) { openId = null; ui(); } drawSaved(); } catch (er) { x.textContent = t("Couldn't delete"); } }
});
document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => b.closest("dialog").close());
let dbState = "Saved on this device."; const dbSay = k => { dbState = k; $("dbMsg").textContent = t(k); };
if (OWNER) window.claude.use("db").then(db => { if (!db) return; DB = db; dbSay("Loading your saved designs…"); const local = store.get("saved", []);
  db.collection("designs").onSnapshot(s => { if (s.metadata?.fromCache && !s.docs.length) return; saved = s.docs.map(d => d.data()).sort((a, b) => b.at - a.at); dbSay("Kept in your account, on all your devices."); if (local.length) { local.splice(0).forEach(d => { if (!saved.some(x => x.id === d.id)) db.doc("designs/" + d.id).set(d).catch(() => {}); }); store.set("saved", []); } drawSaved(); }, () => { dbSay("Couldn't load your saved designs. Close and open the page to try again."); });
}, () => {});
addEventListener("claude:export", e => e.detail.setRows("#dlist", saved.map(d => ({Client: d.client, Design: d.title, Notes: d.note, Date: new Date(d.at).toISOString().slice(0, 10)}))));

addEventListener("resize", () => { if (IV) { introSize(); introDraw(); } });
// open a design from a link a client sent
$("link").addEventListener("input", e => { const d = decode(e.target.value); $("linkMsg").textContent = e.target.value && !d ? t("That link doesn't hold a design.") : ""; if (!d) return; e.target.value = ""; $("dSaved").close(); change(d); styleId = -1; openId = null; form = {client: "", note: ""}; tab = "finish"; view = 0; ui(); setView(0); });

function setLang(l) {
  lang = l; try { localStorage.setItem("diamone-lang", l); } catch (e) {}
  document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr"; document.title = l === "ar" ? "صمّم بالأبعاد الثلاثية · ديامونيه" : OWNER ? "Diamoné 3D maker" : "Design in 3D · Diamoné";
  document.querySelectorAll("[data-tr]").forEach(e => e.textContent = t(e.dataset.en ||= e.textContent.trim()));
  document.querySelectorAll("[data-l]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.l)); if (e.title) e.title = t(e.dataset.l); }); $("link").placeholder = t("Paste a client's design link"); $("link").setAttribute("aria-label", $("link").placeholder);
  document.querySelectorAll(".lang").forEach(b => { b.textContent = l === "ar" ? "English" : "العربية"; b.lang = l === "ar" ? "en" : "ar"; }); dbSay(dbState); drawSaved(); vType = ""; if (!$("app").hidden) { ui(); miniT = 1; dirty = true; }
}
document.querySelectorAll(".lang").forEach(b => b.onclick = () => setLang(ar() ? "en" : "ar"));
GOLD.start(() => worth());
$("resume").hidden = !store.get("draft"); $("linkBox").hidden = !OWNER; setLang(lang);
if (hot?.app || linked || wanted) enter(); else playIntro();
}
