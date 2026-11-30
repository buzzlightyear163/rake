/* project.js — RAKE: CONFIG, live pool data (Raydium API) and the rake field. Shared by every page. */
/* ---------------- CONFIG: change per project ---------------- */
window.CONFIG = {
  ca: '',                                   // fill in at launch; empty hides the CA chip
  ticker: '$RAKE',
  x: 'https://x.com/RakeVault',
  api: 'https://api-v3.raydium.io',         // pools: fees, volume, TVL, APR (launchMigratePool = graduated from LaunchLab)
  launch: 'https://launch-mint-v1.raydium.io', // LaunchLab: creator of each graduated coin
  rpc: 'https://api.mainnet-beta.solana.com',  // swapped for Helius when a key is set
  rpcAlt: ['https://solana-rpc.publicnode.com'],  // tried when the first one refuses
  helius: '',                               // free Helius key: enables holder counts
  pages: 4,                                 // pools pages of 100 (sorted by 24h fees) to scan for graduates
  refreshMs: 60000,
};

/* ---------------- DATA: graduated LaunchLab pools ---------------- */
window.RAKE = (() => {
  const WSOL = 'So11111111111111111111111111111111111111112', LP_SHARE = .84;
  /* Snapshot from Raydium's API (27 Nov 2026), used only when the API can't be reached. */
  const SNAP = [
    ['5Pndchoa6yUGsi9xsdXtCoWqivUx2K7itqVRvQuPr9dk', 'STEADY', 'SOL', .0205, 24179, 268706, 5374.1, 8112.5, 268706, 1 / 2661103, 1 / 435626, 1 / 12584608],
    ['DApZA6CWaTLdUS4DtHDx6hRkWFwDXXTi7V6JHukCFE19', 'rice', 'SOL', .003, 17457, 937200, 2343.0, 4898.8, 937200, 1 / 1560719, 1 / 385694, 1 / 4332945],
    ['CixcofsPwHnYWjsoDxXxvLd6uM5fH7w8MFPL9mpQpqtX', 'BASKET', 'SOL', .0125, 84973, 338753, 846.9, 363.8, 6167312, 1 / 207049, 1 / 59202, 1 / 217859],
    ['J57k53g3MhHn9kcT6ZTn7UbGbLDDwGwB29N3h5Qd7uwm', 'hCAT', 'hSOL', .0105, 19580, 72620, 726.2, 1353.7, 956448, 1 / 1084577, 1 / 557993, 1 / 2598280],
    ['Gkn3NWwF8prNKeS7rqknQsmoZhDfCADKvxGN2a63jrWC', 'LENDR', 'SOL', .0125, 54638, 241083, 602.7, 402.6, 1814597, 1 / 139665, 1 / 84751, 1 / 155713],
    ['Q2sPHPdUWFMg7M7wwrQKLrn619cAucfRsmhVJffodSp', 'USELESS', 'SOL', .0025, 2353484, 293448, 733.6, 11.4, 3607695, 1 / 979.9, 1 / 937.5, 1 / 991.2],
    ['GoqdZQCt24c3WHLeuiz1dD1Lh38fzWLuZmdyxVk5i1a3', 'ZOL', 'hSOL', .0105, 19336, 46566, 465.7, 879.0, 2352168, 1 / 1128605, 1 / 376948, 1 / 1273866],
    ['B4VFURUHHzyt8YzBGBV9jiarBvjh1EbMAbRNBnNqaxUD', 'SI', 'NVDAx', .0125, 319750, 139828, 349.6, 39.9, 2140405, 1 / 22272, 1 / 16556, 1 / 23211],
    ['AD8zGD97kdPphY77WWYjeiPCJBgCgNY3fvAP2EVnW1sH', 'STATS', 'RUSH', .0125, 17034, 136794, 342.0, 732.8, 136794, 1 / 1377680, 1 / 622778, 1 / 3068638],
    ['6AxuUT6KerjeNuGUve2EQ2sgSH1PpcBFSjDiAEXxnTE9', 'METEOR', 'SOL', .0125, 6072, 123576, 308.9, 1857.1, 123576, 8.03e-8, 7.99e-7, 3.21e-8],
    ['4GWh5saKgzoukhhj4Rh3p5FmPU6yPuAexV6FaH5JQYfm', 'MASK', 'ZEC', .0125, 410796, 114965, 287.4, 25.5, 1601519, 1 / 53570, 1 / 46120, 1 / 65423],
    ['Fi1SEETAL1cKYUfCHZDowLxZnjPBZ7sv7hboiUrWGUHt', 'BANDANA', 'hSOL', .0105, 9396, 26160, 261.6, 1016.2, 1304891, 1 / 4724239, 1 / 1402002, 1 / 5116080],
    ['9YQVfNh4peyHTifW2WGmVvbq8AVwsGzZRiZBtnbFNk8n', 'COPE', 'SOL', .0125, 20381, 84736, 211.8, 379.4, 105062, 1 / 1030015, 1 / 396303, 1 / 3259587],
    ['6hYFMyE2BYYScTErqUeCKhihQ5X9j2WD2z9waTdwy38N', 'STANK', 'STONK', .0125, 44269, 77600, 194.0, 160.0, 468751, .02054, .02501, .01016],
    ['H4sb6cH4bJ4G9vJG3cDA2h3gYAMgCfuzXu8h56RhkVnC', 'PEAK', 'SOL', 0.003, 34351, 72107, 180.3, 191.5, 347600, 1, 1, 1],
    ['21Mtrw8GT2MtdgxPskny3G22Ayx7V6McCNBVdigNhqo5', 'PLAZA', 'SOL', 0.023053, 11403, 83634, 167.3, 535.4, 528807, 1, 1, 1],
    ['FpsG1kCThbSDnuKMfQEBdG3oycY4gZdRid91ySPuUFis', 'MEME', 'SOL', 0.0105, 16192, 16217, 162.2, 365.6, 582605, 1, 1, 1],
    ['2SHPxaj6vZmf9nWzfgsGnoHGp2MfNyEVyt7s9qYvkUHY', 'OUROBOROS', 'hSOL', 0.0105, 11588, 12782, 127.8, 402.6, 316374, 1, 1, 1],
    ['54GEDRRdaYFg4zCavCrYmcvVZzFMEak3LuWhr7Q8qWi1', 'HWAN', 'SOL', 0.021, 26760, 60208, 120.4, 164.3, 558682, 1, 1, 1],
    ['Cprsvqk2riV3WmTewKK9m6cm62zaAqLDArAbBmN3pe4f', 'NEAR', 'DARK', 0.0125, 59451, 42585, 106.5, 65.4, 141191, 1, 1, 1],
    ['CnHqem7jPbjA5p2xHBGPHQG7E9NkZWcQr9q6R9YWb7zf', 'ELON', 'MUSK4', 0.0125, 10248, 32496, 81.2, 289.4, 53339, 1, 1, 1],
    ['2YFj5S5wZvUqd9veFUqcgUj3ZgBeQqVaP7nDxNwMJm7u', 'COGITO', 'SOL', 0.023053, 17548, 24372, 48.7, 101.4, 255776, 1, 1, 1],
    ['58FQSXfMtQhJ1durY9E7rGKcuzsHTw1Sp87UDqrcr1dG', 'ACRUX', 'SOL', 0.023053, 13019, 23639, 47.3, 132.6, 320259, 1, 1, 1],
    ['Hvq7RQEt1LK6ovK77jZA4s1SaK1bgSHEHKKFLc5BLWLc', 'TRIPWIRE', 'SOL', 0.023053, 7278, 24750, 49.5, 248.3, 219009, 1, 1, 1],
    ['eTwiVMhQXBU8obe8VCKfkJ2d7MdW3oir2rMv1oCYDEE', 'NEVERDOOM', 'SOL', 0.015, 28505, 21150, 52.9, 67.7, 90963, 1, 1, 1],
    ['FERf3f7hRGwfnsTs3LJqXnfGDMK5u5VLHbg41ptSzJbk', 'STANK', 'POOSTANK', 0.0105, 7053, 5471, 54.7, 283.2, 32482, 1, 1, 1],
    ['5752ia7jC3ZU1c8ycytaSyi5D4nVhApSKvreGbs7pwWL', 'ALLINU', 'DKNG', 0.0125, 94628, 25125, 62.8, 24.2, 139128, 1, 1, 1],
    ['9VjkGqSgKcPG3rYgMAt9GrC6EotvdMmUCD4oeArJVogd', 'MEOWNERO', 'XMR', 0.0125, 34185, 14253, 35.6, 38.1, 166792, 1, 1, 1],
    ['64DPT41bBcaN519hWpEGjWLULy24nraTkZbd7V8nXg4w', 'TELL', 'SOL', 0.023053, 6436, 17729, 35.5, 201.1, 17729, 1, 1, 1],
    ['8V79sJMPkRuX2EmzBS8uKmfDrCLAbszboC4eJ5Kowvc5', 'FEELSGOOD', 'PEPE', 0.0125, 78792, 13029, 32.6, 15.1, 118414, 1, 1, 1],
    ['CqU5xCL88SMmPZyTborzUc3afYwJjqu51AXsCjH5WJj2', 'UMPALUMPA', 'SOL', 0.0125, 15765, 13019, 32.5, 75.4, 13765, 1, 1, 1],
    ['69bFbXmMi1D24xXPiEyrzY7uLfLLh84azSLnoMcZUmoo', 'FEDORA', 'XMR', 0.01, 34937, 105811, 31.7, 33.2, 338150, 1, 1, 1],
    ['Gya3KH5viXjiCBUEF4MxPoKNngRi8vCXgUBeHFmUPV89', 'Obzidian', 'hSOL', 0.0105, 3183, 3081, 30.8, 353.3, 71906, 1, 1, 1],
    ['AkM2Ua4ZJwkcjQ3dKiV2wMeiK1b1a9TaUXoWjf3c94Wr', 'SHEEPLE', 'TRUMP', 0.0125, 19703, 10606, 26.5, 49.1, 27036, 1, 1, 1],
    ['AkMXsY6bLNkt3dQKkmRfA4u5RnL8hxCb48jGCpWFTZXd', 'CARDS', 'ZAZA', 0.0125, 32310, 9317, 23.3, 26.3, 15466, 1, 1, 1],
    ['aSTcQnJ7yQbfD6NDkGJctnvDAVMyPPeDYWTmaPL56CR', 'NETHER', 'SOL', 0.023053, 3272, 11643, 23.3, 259.7, 292973, 1, 1, 1],
    ['FVGTd1d9B14Pru6siQvPaHtAp1qmDKjthZgK6aBoU5r9', 'SKYNET', 'ANTHROPIC', 0.0125, 25811, 9253, 23.1, 32.7, 69926, 1, 1, 1],
    ['AsVSzvh75VV5MqcQsxr3X4rqzVoUHfzdvpahpw61v2du', 'GRAND', 'SOL', 0.0125, 42910, 10287, 25.7, 21.9, 87929, 1, 1, 1],
    ['4KHfHnqxV4BRGvwoRtuFj2P8P6JesY65sWecVpxfHdpn', 'STONKS', 'STONK', 0.0125, 24115, 10201, 25.5, 38.6, 35338, 1, 1, 1],
    ['BUVzsLLLG7GWoyJVoU31pXiBveazA6GXTavZ9VD3CwS9', 'KNOTS', 'STONK', 0.0125, 87750, 11972, 29.9, 12.5, 130188, 1, 1, 1],
  ].map(([id, sym, quote, fr, tvl, v24, f24, apr, v7, px, pxHi, pxLo]) => ({ id, sym, quote, fr, tvl, v24, f24, apr, v7, px, pxHi, pxLo, mint: '', open: 0, qRes: /SOL$/.test(quote) ? tvl / 2 / 140 : 0, snap: true }));

  const SOLS = /^(W?SOL|hSOL|JitoSOL|mSOL|bSOL|jupSOL|INF)$/;
  const isSol = (m) => m && (m.address === WSOL || SOLS.test(m.symbol || ''));
  function norm(p) {
    const aQuote = isSol(p.mintA) && !isSol(p.mintB), t = aQuote ? p.mintB : p.mintA, q = aQuote ? p.mintA : p.mintB;
    const inv = (v) => (v ? 1 / v : 0), d = p.day || {};
    return {
      id: p.id, mint: t.address, sym: (t.symbol || '?').trim().slice(0, 14), name: (t.name || '').trim(), dec: t.decimals,
      quote: (q.symbol || '').replace(/^WSOL$/, 'SOL'), qMint: q.address, fr: p.feeRate, tvl: p.tvl || 0, v24: d.volume || 0, f24: d.volumeFee || 0,
      apr: d.feeApr || d.apr || 0, v7: (p.week || {}).volume || 0, v30: (p.month || {}).volume || 0,
      px: aQuote ? inv(p.price) : p.price, pxHi: aQuote ? inv(d.priceMin) : d.priceMax, pxLo: aQuote ? inv(d.priceMax) : d.priceMin,
      qRes: aQuote ? p.mintAmountA : p.mintAmountB, tRes: aQuote ? p.mintAmountB : p.mintAmountA,
      open: +p.openTime || 0, burn: p.burnPercent || 0, program: p.programId,
    };
  }
  function flip(p) {
    [p.mint, p.qMint] = [p.qMint, p.mint]; [p.sym, p.quote] = [p.quote, p.sym]; [p.qRes, p.tRes] = [p.tRes, p.qRes];
    const inv = (v) => (v ? 1 / v : 0); const hi = p.pxHi, lo = p.pxLo; p.px = inv(p.px); p.pxHi = inv(lo); p.pxLo = inv(hi); p.name = '';
  }
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ageDays = (p) => (p.open ? Math.max(0, (Date.now() / 1000 - p.open) / 86400) : 7);

  /* ---------- dump risk: 0 (calm) .. 100 (get out). API parts at once, on-chain parts when checked ---------- */
  function parts(p) {
    const age = ageDays(p), pace = p.v7 / Math.min(7, Math.max(1, age));
    const out = {
      decay: { w: .3, v: pace > 0 && age >= 1 ? clamp(1 - p.v24 / pace) : 0, label: 'Volume vs its 7-day pace', show: pace > 0 && age >= 1 ? `${NN.int(100 * p.v24 / pace)} % of pace` : 'under a day old' },
      draw: { w: .22, v: p.pxHi > 0 && p.px > 0 ? clamp(1 - p.px / p.pxHi) : 0, label: 'Price vs 24h high', show: p.pxHi > 0 && p.px > 0 ? `−${NN.int(100 * clamp(1 - p.px / p.pxHi))} %` : '—' },
      thin: { w: .08, v: p.tvl < 3000 ? 1 : p.tvl < 10000 ? .5 : p.tvl < 25000 ? .2 : 0, label: 'Pool depth', show: RAKE.usd(p.tvl).join(' ') },
    };
    const c = p.chain;
    if (c && c.top10 != null) out.top10 = { w: .22, v: clamp((c.top10 - .12) / .4), label: 'Top 10 holders (excl. pool)', show: `${NN.num(100 * c.top10, 1)} %` };
    if (c && c.devPct != null) out.dev = { w: .1, v: c.devPct > .03 ? clamp(c.devPct / .1) : c.devPct === 0 ? .45 : .15, label: 'Dev wallet holds', show: c.devPct === 0 ? '0 % (out)' : `${NN.num(100 * c.devPct, 2)} %` };
    if (c && c.holdTrend != null) out.holders = { w: .08, v: clamp(-c.holdTrend / .1), label: 'Holder trend', show: `${c.holdTrend >= 0 ? '+' : '−'}${NN.num(Math.abs(100 * c.holdTrend), 1)} %` };
    return out;
  }
  function risk(p) {
    const ps = Object.values(parts(p)), W = ps.reduce((s, x) => s + x.w, 0);
    return Math.round(100 * ps.reduce((s, x) => s + x.w * x.v, 0) / (W || 1));
  }
  const solPx = (p) => (p.qRes > 0 && p.tvl > 0 ? p.tvl / (2 * p.qRes) : 0); /* USD per quote unit, implied by the pool */
  function enrich(p) {
    p.risk = risk(p); p.heat = clamp(1 - p.risk / 100);
    p.lpDay = p.f24 * LP_SHARE;                                    /* USD to LPs in 24h */
    p.yield = p.tvl > 0 ? p.lpDay / p.tvl : 0;                     /* share of pool paid to LPs per day */
    p.rake = p.yield * Math.pow(1 - p.risk / 100, 2);
    p.solQuote = /SOL$/.test(p.quote);
    return p;
  }

  const st = { pools: [], status: 'connecting', at: 0, subs: [], chain: {} };
  try { st.chain = JSON.parse(sessionStorage.getItem('rake.chain') || '{}'); } catch (e) {}
  const emit = () => st.subs.forEach((f) => { try { f(st); } catch (e) { console.error(e); } });
  const getJSON = async (url, opt = {}, ms = 10000) => {
    const c = new AbortController(), to = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(url, { ...opt, signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(to); }
  };
  const proxy = (u) => `/api/raydium?u=${encodeURIComponent(u)}`;
  async function api(u) { try { return await getJSON(u); } catch (e) { if (location.protocol.startsWith('http')) return getJSON(proxy(u)); throw e; } }

  function finish() {
    const ranks = st.pools.slice().sort((a, b) => b.rake - a.rake); ranks.forEach((p, i) => (p.rank = i + 1));
    const max = ranks[0] ? ranks[0].rake : 1; st.pools.forEach((p) => (p.rakeScore = max > 0 ? Math.round(100 * Math.sqrt(p.rake / max)) : 0));
    const n = {}; st.pools.forEach((p) => (n[p.sym] = (n[p.sym] || 0) + 1)); st.pools.forEach((p) => (p.label = n[p.sym] > 1 && p.mint ? `${p.sym}·${p.mint.slice(0, 4)}` : p.sym));
  }
  async function load() {
    try {
      const urls = Array.from({ length: CONFIG.pages }, (_, i) => `${CONFIG.api}/pools/info/list?poolType=standard&poolSortField=fee24h&sortType=desc&pageSize=100&page=${i + 1}`);
      const pages = await Promise.all(urls.map((u) => api(u).catch(() => null)));
      const rows = pages.flatMap((j) => (j && j.data && j.data.data) || []).filter((p) => p.launchMigratePool);
      if (!rows.length) throw new Error('no pools');
      const seen = new Set();
      st.pools = rows.map(norm).filter((p) => p.mint && !seen.has(p.id) && seen.add(p.id));
      /* non-SOL pairs: Raydium orders mints by address, so call the side that shows up in more pools the quote */
      const uses = {}; st.pools.forEach((p) => { uses[p.mint] = (uses[p.mint] || 0) + 1; uses[p.qMint] = (uses[p.qMint] || 0) + 1; });
      const STABLE = /^(USDC|USDT|USD1|PYUSD|USDS)$/;
      st.pools.forEach((p) => { if (/SOL$/.test(p.quote)) return; if ((uses[p.mint] || 0) > (uses[p.qMint] || 0) || STABLE.test(p.sym)) flip(p); });
      st.status = 'live';
    } catch (e) {
      if (!st.pools.length) st.pools = SNAP.map((x) => ({ ...x }));
      if (st.status !== 'live') st.status = 'snapshot';
    }
    st.pools.forEach((p) => { if (st.chain[p.mint]) p.chain = st.chain[p.mint]; enrich(p); });
    st.pools.sort((a, b) => b.f24 - a.f24); finish();
    st.at = Date.now();
    if (st.status === 'live') sides();
    try { sessionStorage.setItem('rake.pools', JSON.stringify({ at: st.at, status: st.status, pools: st.pools })); } catch (e) {}
    emit();
  }
  function totals(list = st.pools) {
    const fees = list.reduce((s, p) => s + p.f24, 0), vol = list.reduce((s, p) => s + p.v24, 0), tvl = list.reduce((s, p) => s + p.tvl, 0);
    const aprs = list.slice(0, 50).map((p) => p.apr).filter((a) => a > 0).sort((a, b) => a - b);
    return { fees, vol, tvl, n: list.length, medApr: aprs.length ? aprs[Math.floor(aprs.length / 2)] : 0, alive: list.filter((p) => p.heat >= .3).length };
  }

  /* ---------- on-chain checks (Solana RPC; Helius when a key is set) ---------- */
  /* free public endpoints first, then our own /api/rpc relay; the one that answered last is tried first next time */
  const rpcUrls = () => CONFIG.helius ? [`https://mainnet.helius-rpc.com/?api-key=${CONFIG.helius}`]
    : [CONFIG.rpc, ...(CONFIG.rpcAlt || []), ...(location.protocol.startsWith('http') ? ['/api/rpc'] : [])];
  let rid = 0, good = 0;
  const rpc = async (method, params) => {
    const urls = rpcUrls(), body = JSON.stringify({ jsonrpc: '2.0', id: ++rid, method, params }); let last;
    for (let k = 0; k < urls.length; k++) {
      const i = (good + k) % urls.length;
      try {
        const j = await getJSON(urls[i], { method: 'POST', headers: { 'content-type': 'application/json' }, body }, 12000);
        if (j.error) throw new Error(j.error.message);
        good = i; return j.result;
      } catch (e) { last = e; }
    }
    throw last || new Error('rpc');
  };
  const queue = []; let running = 0;
  const pump = () => { while (running < 2 && queue.length) { const [fn, res, rej] = queue.shift(); running++; fn().then(res, rej).finally(() => { running--; setTimeout(pump, 220); }); } };
  const enqueue = (fn) => new Promise((res, rej) => { queue.push([fn, res, rej]); pump(); });
  const launchInfo = {};
  async function launchRows(mints) {
    const need = mints.filter((m) => !(m in launchInfo));
    for (let i = 0; i < need.length; i += 30) {
      const ids = need.slice(i, i + 30);
      try { const j = await api(`${CONFIG.launch}/get/by/mints?ids=${ids.join(',')}`); ((j.data && j.data.rows) || []).forEach((r) => (launchInfo[r.mint] = r)); } catch (e) {}
      ids.forEach((m) => { if (!(m in launchInfo)) launchInfo[m] = null; });
    }
  }
  async function holders(mint) {
    if (!CONFIG.helius) return null;
    let n = 0, page = 1;
    while (page <= 10) {
      const r = await rpc('getTokenAccounts', { mint, page, limit: 1000, options: { showZeroBalance: false } });
      const list = (r && r.token_accounts) || []; n += list.length;
      if (list.length < 1000) break; page++;
    }
    let hist = []; try { hist = JSON.parse(localStorage.getItem('rake.h.' + mint) || '[]'); } catch (e) {}
    const now = Date.now(); hist.push([now, n]); hist = hist.filter(([t]) => now - t < 48 * 3600e3).slice(-60);
    try { localStorage.setItem('rake.h.' + mint, JSON.stringify(hist)); } catch (e) {}
    const ref = hist.find(([t]) => now - t > 30 * 60e3 && now - t < 26 * 3600e3);
    return { holders: n, capped: page > 10, holdTrend: ref && ref[1] > 0 ? (n - ref[1]) / ref[1] : null, since: ref ? ref[0] : null };
  }
  async function chain(p, force) {
    const old = st.chain[p.mint];
    if (!force && old && Date.now() - old.at < (old.err ? 60e3 : 10 * 60e3)) { p.chain = old; enrich(p); return old; }
    return enqueue(async () => {
      const c = { at: Date.now() };
      try {
        const [keys, big, sup] = await Promise.all([
          api(`${CONFIG.api}/pools/key/ids?ids=${p.id}`).catch(() => null),
          rpc('getTokenLargestAccounts', [p.mint, { commitment: 'confirmed' }]),
          rpc('getTokenSupply', [p.mint, { commitment: 'confirmed' }]),
        ]);
        const k = keys && keys.data && keys.data[0], skip = new Set(k && k.vault ? [k.vault.A, k.vault.B] : []);
        const supply = +sup.value.uiAmountString || sup.value.uiAmount || 0;
        const rest = big.value.filter((a) => !skip.has(a.address));
        c.supply = supply;
        c.top10 = supply > 0 ? rest.slice(0, 10).reduce((s, a) => s + (+a.uiAmountString || a.uiAmount || 0), 0) / supply : null;
        c.poolShare = supply > 0 ? big.value.filter((a) => skip.has(a.address)).reduce((s, a) => s + (+a.uiAmountString || a.uiAmount || 0), 0) / supply : null;
      } catch (e) { c.err = 'rpc'; }
      try {
        await launchRows([p.mint]);
        const L = launchInfo[p.mint];
        if (L && L.creator) {
          c.creator = L.creator; c.platform = (L.platformInfo && L.platformInfo.name) || ''; c.locked = +L.totalLockedAmount || 0;
          const r = await rpc('getTokenAccountsByOwner', [L.creator, { mint: p.mint }, { encoding: 'jsonParsed', commitment: 'confirmed' }]);
          const bal = r.value.reduce((s, a) => s + (+a.account.data.parsed.info.tokenAmount.uiAmountString || 0), 0);
          c.devPct = c.supply > 0 ? bal / c.supply : null;
        }
      } catch (e) { c.devErr = 1; }
      try { Object.assign(c, (await holders(p.mint)) || {}); } catch (e) {}
      st.chain[p.mint] = c; p.chain = c; enrich(p); finish();
      try { sessionStorage.setItem('rake.chain', JSON.stringify(st.chain)); } catch (e) {}
      emit();
      return c;
    });
  }
  /* non-SOL pairs: ask LaunchLab which of the two mints it launched, and make that the coin */
  let siding = false;
  async function sides() {
    if (siding) return; siding = true;
    try {
      const pairs = st.pools.filter((p) => !p.solQuote && !p.sided);
      if (!pairs.length) return;
      await launchRows([...new Set(pairs.flatMap((p) => [p.mint, p.qMint]))]);
      let changed = false;
      pairs.forEach((p) => { p.sided = true; if (launchInfo[p.qMint] && !launchInfo[p.mint]) { flip(p); enrich(p); changed = true; } });
      if (changed) { finish(); emit(); }
    } catch (e) {} finally { siding = false; }
  }
  async function byIds(ids) {
    const out = [];
    for (let i = 0; i < ids.length; i += 50) {
      const j = await api(`${CONFIG.api}/pools/info/ids?ids=${ids.slice(i, i + 50).join(',')}`);
      (j.data || []).filter(Boolean).forEach((x) => { const p = norm(x); if (st.chain[p.mint]) p.chain = st.chain[p.mint]; out.push(enrich(p)); });
    }
    return out;
  }

  /* warm start from this session so every page opens with numbers */
  try { const c = JSON.parse(sessionStorage.getItem('rake.pools') || 'null'); if (c && Date.now() - c.at < 5 * 60e3 && c.pools.length) { st.pools = c.pools; st.status = c.status; st.at = c.at; finish(); } } catch (e) {}

  let timer = 0;
  return {
    LP_SHARE, get pools() { return st.pools; }, get status() { return st.status; }, get at() { return st.at; },
    find: (id) => st.pools.find((p) => p.id === id || p.mint === id),
    on(f) { st.subs.push(f); if (st.at) f(st); },
    start() { if (!timer) { if (!st.at || Date.now() - st.at > 50e3) load(); else emit(); timer = setInterval(() => !document.hidden && load(), CONFIG.refreshMs); } },
    refresh: load, totals, parts, risk, enrich, chain, byIds, solPx, ageDays, clamp,
  };
})();

/* ---------------- EXIT RULES (saved in this browser) ---------------- */
RAKE.RULES_DEFAULT = { vol: 60, price: 50, risk: 70, top10: 45, dev: false };
RAKE.rules = (set) => {
  if (set) { try { localStorage.setItem('rake.rules', JSON.stringify(set)); } catch (e) {} return set; }
  try { return { ...RAKE.RULES_DEFAULT, ...JSON.parse(localStorage.getItem('rake.rules') || '{}') }; } catch (e) { return { ...RAKE.RULES_DEFAULT }; }
};
/** Reasons the rules would pull out of this pool now. pos (optional) adds the entry-price rule. */
RAKE.exitReasons = (p, pos, R = RAKE.rules()) => {
  const out = [], ps = RAKE.parts(p);
  if (ps.decay && 100 * ps.decay.v >= R.vol) out.push(`Volume ${NN.int(100 * ps.decay.v)} % under its 7-day pace`);
  if (pos && pos.p0 > 0 && p.px > 0 && 100 * (1 - p.px / pos.p0) >= R.price) out.push(`Price −${NN.int(100 * (1 - p.px / pos.p0))} % since entry`);
  if (p.risk >= R.risk) out.push(`Dump risk ${p.risk} (limit ${R.risk})`);
  if (p.chain && p.chain.top10 != null && 100 * p.chain.top10 >= R.top10) out.push(`Top 10 hold ${NN.int(100 * p.chain.top10)} %`);
  if (R.dev && p.chain && p.chain.devPct === 0) out.push('Dev wallet is out');
  return out;
};

/* ---------------- IL maths (constant product) ---------------- */
RAKE.il = (r) => (2 * Math.sqrt(r)) / (1 + r) - 1;           /* LP value vs holding, at price ratio r */
/** Paper maths for X quote units into pool p over `days`, price ratio r, fee pace k (1 = today's rate holds). */
RAKE.lpCase = (p, X, days, r, k = 1) => {
  const half = X / 2, share = p.qRes > 0 ? half / (p.qRes + half) : 0, px = RAKE.solPx(p) || 1;
  const feesQ = (p.lpDay / px) * share * days * k;            /* fees in quote units */
  const lp = X * Math.sqrt(r), hodl = half * (1 + r);
  return { share, fees: feesQ, lp, hodl, il: lp / hodl - 1, vsHodl: lp + feesQ - hodl, vsDeposit: lp + feesQ - X };
};

/* ---------------- PAPER LP (positions live in this browser) ---------------- */
RAKE.paper = (() => {
  const KEY = 'rake.paper', START = 10;
  let S = { bal: START, pos: [], log: [] };
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.pos) S = j; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const subs = [], emit = () => subs.forEach((f) => f(S));
  const value = (x) => (x.status === 'open' ? x.lp + x.fees : x.exit.value);
  function mark(x, p, now) {
    if (x.status !== 'open' || !p || !(p.px > 0)) return;
    const dt = Math.min(6 * 3600, Math.max(0, (now - x.last) / 1000)), r = p.px / x.p0, px = RAKE.solPx(p) || 1;
    x.lp = x.sol * Math.sqrt(r);
    const poolQ = p.qRes > 0 ? 2 * p.qRes : 0, share = poolQ > 0 ? Math.min(1, x.lp / poolQ) : 0;
    x.fees += share * (p.lpDay / px) * dt / 86400; x.last = now; x.r = r; x.share = share; x.risk = p.risk; x.feeRate = share * (p.lpDay / px);
    x.samples.push([now, x.lp + x.fees]); if (x.samples.length > 240) x.samples.splice(0, x.samples.length - 240);
    const why = RAKE.exitReasons(p, x);
    if (why.length) close(x.id, why[0], now);
  }
  function close(id, reason, now = Date.now()) {
    const x = S.pos.find((y) => y.id === id); if (!x || x.status !== 'open') return;
    const v = x.lp + x.fees; x.status = reason ? 'exited' : 'closed'; x.exit = { t: now, reason: reason || 'Closed by you', value: v, pnl: v - x.sol };
    S.bal += v; S.log.unshift({ t: now, sym: x.sym, reason: x.exit.reason, pnl: x.exit.pnl, auto: !!reason }); S.log = S.log.slice(0, 40); save(); emit();
  }
  return {
    get state() { return S; }, START, value, on(f) { subs.push(f); f(S); },
    open(p, sol) {
      sol = Math.min(+sol || 0, S.bal); if (!(sol > 0) || !p || !(p.px > 0) || !p.solQuote) return null;
      const now = Date.now(), x = { id: now.toString(36), pool: p.id, mint: p.mint, sym: p.sym, quote: p.quote, sol, p0: p.px, t0: now, last: now, lp: sol, fees: 0, r: 1, share: 0, samples: [[now, sol]], status: 'open' };
      S.bal -= sol; S.pos.unshift(x); mark(x, p, now); save(); emit(); return x;
    },
    close(id) { close(id, null); },
    async tick() {
      const open = S.pos.filter((x) => x.status === 'open'); if (!open.length) return;
      let fresh = [];
      try { fresh = await RAKE.byIds([...new Set(open.map((x) => x.pool))]); } catch (e) { fresh = open.map((x) => RAKE.find(x.pool)).filter(Boolean); }
      const now = Date.now(); open.forEach((x) => mark(x, fresh.find((p) => p.id === x.pool), now)); save(); emit();
    },
    reset() { S = { bal: START, pos: [], log: [] }; save(); emit(); },
  };
})();

/* ---------------- money format ---------------- */
RAKE.usd = (v) => {
  const a = Math.abs(v);
  if (a >= 1e9) return [NN.num(v / 1e9, 2), 'B USD'];
  if (a >= 1e6) return [NN.num(v / 1e6, a >= 1e8 ? 0 : 1), 'M USD'];
  if (a >= 1e3) return [NN.num(v / 1e3, a >= 1e5 ? 0 : 1), 'k USD'];
  return [NN.num(v, 0), 'USD'];
};

/* ---------------- THE RAKE: tines on the horizon, trades along the rim, a fee climbs every tine ----------------
   One tine per live pool. Height = share of 24h fees (inside an envelope that keeps the centre low).
   Brightness = heat: a pool going cold dims and its tine retracts (the vault pulling out).
   Pulses ride the rim at a rate set by each pool's volume; when one passes its pool's tine, a spark climbs it. */
RAKE.field = function (box, hz) {
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); box.appendChild(canvas);
  const K = .5, st = { tines: [], pulses: [], sparks: [], last: 0 };
  let f = null, W = 0, H = 0, stop = () => {};
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
  const layout = () => {
    const pools = RAKE.pools; if (!pools.length || !W) return;
    const n = Math.min(pools.length, W < 600 ? 15 : W < 1100 ? 25 : 37), list = pools.slice(0, n);
    const maxF = Math.sqrt(list[0].f24 || 1), maxV = Math.sqrt(Math.max(...list.map((p) => p.v24)) || 1);
    const order = list.map((p) => [hash(p.id), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const x0 = W * (W < 600 ? .05 : .06), x1 = W - x0, old = new Map(st.tines.map((t) => [t.id, t]));
    st.tines = order.map((p, i) => {
      const prev = old.get(p.id);
      return { id: p.id, x: x0 + ((x1 - x0) * i) / Math.max(1, n - 1), s: Math.sqrt(p.f24) / maxF, rate: Math.sqrt(p.v24) / maxV, heat: p.heat, h: prev ? prev.h : 0, flare: 0 };
    });
  };
  const setup = () => {
    stop();
    W = box.clientWidth; H = box.clientHeight;
    f = NN.field(canvas, Math.max(40, Math.round(W * K)), Math.max(40, Math.round(H * K)), [[0, '#000000'], ...NN.theme().heat.slice(1)]);
    layout();
    stop = NN.loop(box, draw, 60);
  };
  function draw(t) {
    const g = f.g, now = performance.now(), dt = Math.min(.05, st.last ? (now - st.last) / 1000 : 0); st.last = now;
    g.setTransform(1, 0, 0, 1, 0, 0); f.begin(); g.setTransform(K, 0, 0, K, 0, 0);
    const rim = hz.rim, at = hz.rimAt;
    if (rim && st.tines.length) {
      const grow = Math.min(1, Math.max(0, (rim.intro - .62) / .38)) * Math.max(0, 1 - 1.6 * rim.dive), mob = W < 600, cx = rim.cx;
      const env = (x) => H * (mob ? .028 + .09 * Math.pow(Math.min(1, Math.abs(x - cx) / (W / 2)), 1.2) : .034 + .215 * Math.pow(Math.min(1, Math.abs(x - cx) / (W / 2)), 1.35));
      const lw = mob ? .85 : 1, dig = mob ? 10 : 15, lane = dig * .7;
      const line = (x0, y0, x1, y1, layers, b) => { for (const [w, a] of layers) { g.globalAlpha = a * b; g.lineWidth = w * lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };
      const dot = (x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, Math.max(.2, r * lw), 0, 7); g.fill(); };
      for (const tn of st.tines) {
        const base = at(tn.x); if (base == null) continue;
        const alive = tn.heat >= .3, target = grow * env(tn.x) * (.36 + .64 * tn.s) * (alive ? 1 : .2);
        tn.h += (target - tn.h) * Math.min(1, dt * 3.2);
        tn.base = base; tn.lane = base + lane; tn.top = base - tn.h; tn.flare *= Math.exp(-dt * 2.4);
        const b = grow > 0 ? (alive ? .34 + .66 * tn.heat : .14) + .45 * tn.flare : 0;
        /* the tooth: above the rim, and dug into the felt */
        line(tn.x, base + dig * grow, tn.x, tn.top, [[16, .03], [6, .08], [2.2, .22], [1, .55]], b);
        dot(tn.x, tn.top, 2.1 + 3.2 * tn.flare, .6 * b);
        /* trades for this pool: spawn on either side, slide along the felt toward the tooth */
        if (alive && grow > .6 && Math.random() < dt * (.15 + 1.1 * tn.rate) * (mob ? .75 : 1)) {
          const dir = Math.random() < .58 ? 1 : -1;
          st.pulses.push({ tn, dir, x: tn.x - dir * (70 + 240 * Math.random()), v: 120 + 120 * Math.random(), raked: 0, a: .7 + .3 * Math.random() });
        }
      }
      /* trades: beads on the felt, just under the rim */
      st.pulses = st.pulses.filter((p) => {
        p.x += p.dir * p.v * dt;
        if (!p.raked && p.dir * (p.x - p.tn.x) >= 0) { p.raked = now; p.tn.flare = Math.min(1, p.tn.flare + .55); st.sparks.push({ tn: p.tn, t0: now }); }
        const fade = p.raked ? 1 - (now - p.raked) / 900 : Math.min(1, (p.x - (p.tn.x - p.dir * 320)) * p.dir / 60 + .2);
        if (fade <= 0 || p.x < -40 || p.x > W + 40) return false;
        const yb = at(p.x); if (yb == null) return false;
        const len = 18 + .1 * p.v, xa = p.x - p.dir * len, ya = at(xa); if (ya == null) return false;
        const a = p.a * Math.max(0, Math.min(1, fade)) * (p.raked ? .5 : 1), r = p.raked ? 1.7 : 2.4;
        line(xa, ya + lane, p.x, yb + lane, [[9, .05], [3, .16], [1.2, .5]], a);
        dot(p.x, yb + lane, r + 2.5, .12 * a); dot(p.x, yb + lane, r, .95 * a);
        return true;
      });
      /* the fee climbing its tooth */
      st.sparks = st.sparks.filter((s) => {
        const u = (now - s.t0) / 950; if (u >= 1.4 || s.tn.base == null) return false;
        const e = 1 - Math.pow(1 - Math.min(1, u), 3), y = s.tn.lane - (s.tn.lane - s.tn.top) * e, a = u < 1 ? 1 : 1 - (u - 1) / .4;
        line(s.tn.x, Math.min(s.tn.lane, y + 26), s.tn.x, y, [[6, .14], [2.4, .4]], a);
        dot(s.tn.x, y, u < 1 ? 2.3 : 2.3 + 6 * (u - 1), a * (u < 1 ? 1 : .7));
        return true;
      });
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    f.present(3.2, 1.2, .018, Math.floor(t * 24), .95);
  }
  setup();
  new ResizeObserver(() => { if (Math.abs(box.clientWidth - W) > 2 || Math.abs(box.clientHeight - H) > 2) setup(); }).observe(box);
  RAKE.on(layout);
};
