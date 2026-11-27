// Fallback proxy for the Raydium API, used only if a browser can't call it directly.
// Only Raydium's public read endpoints are allowed. Cached at the edge for 30 s.
const ALLOW = ['api-v3.raydium.io', 'launch-mint-v1.raydium.io'];
module.exports = async (req, res) => {
  try {
    const u = new URL(String(req.query.u || ''));
    if (u.protocol !== 'https:' || !ALLOW.includes(u.hostname)) { res.status(400).json({ error: 'host not allowed' }); return; }
    const r = await fetch(u.toString(), { headers: { accept: 'application/json' } });
    const body = await r.text();
    res.setHeader('content-type', 'application/json');
    res.setHeader('cache-control', 'public, s-maxage=30, stale-while-revalidate=60');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'upstream' });
  }
};
