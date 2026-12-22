// Gold price per gram in KWD. Starts from the Kuwait retail rate of 20 Dec 2026 and is replaced by a live price where the page may fetch one.
const GOLD = {g24: 37.023, fix: {24: 37.023, 21: 32.307, 18: 27.768}, live: false, at: "20 Dec 2026", atAr: "20 ديسمبر 2026"};
GOLD.price = kt => GOLD.live ? GOLD.g24 * kt / 24 : GOLD.fix[kt];
GOLD.kd = n => n.toLocaleString("en-US", {minimumFractionDigits: 3, maximumFractionDigits: 3});
GOLD.start = changed => {
  const get = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000); try { const r = await fetch(u, {signal: c.signal, cache: "no-store"}); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } };
  const run = async () => {
    const OZ = 31.1034768, CDN = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/"; let g = 0;
    try { const [x, fx] = await Promise.all([get("https://api.gold-api.com/price/XAU"), get(CDN + "usd.min.json")]); if (x.price > 0 && fx.usd?.kwd > 0) g = x.price / OZ * fx.usd.kwd; } catch (e) {}
    if (!g) { try { const j = await get(CDN + "xau.min.json"); if (j.xau?.kwd > 0) g = j.xau.kwd / OZ; } catch (e) {} }
    if (g > 5 && g < 500) { GOLD.g24 = g; GOLD.live = true; GOLD.at = GOLD.atAr = new Date().toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"}); changed(); }
  };
  run(); setInterval(run, 60000);
};
