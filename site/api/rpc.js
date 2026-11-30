// Relay for the free Solana RPC, used only when a browser can't reach a public endpoint itself.
// Read-only: three token-lookup methods, nothing that signs or sends.
const UP = ['https://solana-rpc.publicnode.com', 'https://api.mainnet-beta.solana.com'];
const OK = new Set(['getTokenLargestAccounts', 'getTokenSupply', 'getTokenAccountsByOwner']);
module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  let b = req.body;
  try { if (typeof b === 'string') b = JSON.parse(b); } catch (e) { b = null; }
  if (!b || !OK.has(b.method) || !Array.isArray(b.params)) { res.status(400).json({ error: 'method not allowed' }); return; }
  const body = JSON.stringify({ jsonrpc: '2.0', id: b.id || 1, method: b.method, params: b.params });
  for (const u of UP) {
    try {
      const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      if (!r.ok) { console.log('upstream', u, r.status); continue; }
      const j = await r.json();
      if (j.error) { console.log('upstream', u, b.method, j.error.message); continue; }
      res.setHeader('cache-control', 'public, s-maxage=20, stale-while-revalidate=60');
      res.status(200).json(j); return;
    } catch (e) { console.log('upstream', u, String(e)); }
  }
  res.status(502).json({ error: 'upstream' });
};
