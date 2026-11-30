# QA with a mocked Raydium API + Solana RPC so the live code paths run offline.
# python3 qa_live.py site <page> <out-prefix> <w> <h> "<actions>"
import sys, json, time, random, pathlib, re, threading, functools, http.server, socketserver
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
d, page, pre, w, h, actions = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6].split('|')
random.seed(7)
B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
def addr(): return ''.join(random.choice(B58) for _ in range(44))
WSOL = 'So11111111111111111111111111111111111111112'
src = pathlib.Path(d, 'project.js').read_text()
rows = re.findall(r"\['(\w{32,44})', '([^']+)', '([^']+)', ([\d.e-]+), (\d+), (\d+), ([\d.]+), ([\d.]+), (\d+), ([^,]+), ([^,]+), ([^\]]+)\]", src)
now = time.time(); pools = []; shift = {'v': 1.0}
for i, r in enumerate(rows):
    pid, sym, quote, fr, tvl, v24, f24, apr, v7, px, hi, lo = r
    px = eval(px); hi = eval(hi); lo = eval(lo)
    if px == 1: px, hi, lo = 2e-6 * (1 + i % 5), 2.6e-6 * (1 + i % 5), 1.5e-6 * (1 + i % 5)
    tvl = float(tvl); solp = 140.0
    pools.append(dict(type='Standard', programId='CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C', id=pid,
        mintA=dict(address=WSOL, symbol='WSOL', name='Wrapped SOL', decimals=9) if quote == 'SOL' else dict(address=addr(), symbol=quote, name=quote, decimals=6),
        mintB=dict(address=addr(), symbol=sym, name=sym + ' coin', decimals=6),
        price=1 / px, mintAmountA=tvl / 2 / solp, mintAmountB=tvl / 2 / solp / px, feeRate=float(fr), openTime=str(int(now - 86400 * (1 + i % 9))), tvl=tvl,
        day=dict(volume=float(v24), volumeQuote=0, volumeFee=float(f24), apr=float(apr), feeApr=float(apr), priceMin=1 / hi, priceMax=1 / lo, rewardApr=[]),
        week=dict(volume=float(v7) * (1.4 if i % 4 == 0 else 1), volumeFee=0, apr=0, feeApr=0, priceMin=0, priceMax=0), month=dict(volume=float(v7) * 2),
        lpMint=dict(address=addr()), burnPercent=100, launchMigratePool=True))
for k in range(30):
    pools.append(dict(pools[0], id=addr(), launchMigratePool=False))
byid = {p['id']: p for p in pools}
def j(route, obj): route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(obj))
def raydium(route):
    u = urlparse(route.request.url); qs = parse_qs(u.query)
    if u.path.endswith('/pools/info/list'):
        pg = int(qs.get('page', ['1'])[0]); j(route, dict(success=True, data=dict(count=len(pools), data=pools[(pg - 1) * 100: pg * 100] if pg == 1 else [])))
    elif u.path.endswith('/pools/info/ids'):
        out = []
        for i in qs['ids'][0].split(','):
            p = json.loads(json.dumps(byid[i])); p['price'] = p['price'] / shift['v']; out.append(p)
        j(route, dict(success=True, data=out))
    elif u.path.endswith('/pools/key/ids'):
        j(route, dict(success=True, data=[dict(id=i, vault=dict(A='VAULTA' + i[:6], B='VAULTB' + i[:6])) for i in qs['ids'][0].split(',')]))
    else: j(route, dict(success=True, data={}))
def launch(route):
    u = urlparse(route.request.url); qs = parse_qs(u.query)
    j(route, dict(success=True, data=dict(rows=[dict(mint=m, creator='DEV' + m[:8], platformInfo=dict(name='LetsBonk'), totalLockedAmount='0') for m in qs.get('ids', [''])[0].split(',')])))
def rpc(route):
    b = json.loads(route.request.post_data); m = b['method']; res = None
    if m == 'getTokenLargestAccounts': res = dict(value=[dict(address='VAULTB' + 'x', uiAmountString='300000000')] + [dict(address=addr(), uiAmountString=str(4e7 / (k + 1))) for k in range(19)])
    elif m == 'getTokenSupply': res = dict(value=dict(uiAmountString='1000000000', decimals=6))
    elif m == 'getTokenAccountsByOwner': res = dict(value=[] if random.random() < .5 else [dict(account=dict(data=dict(parsed=dict(info=dict(tokenAmount=dict(uiAmountString='12000000'))))))])
    j(route, dict(jsonrpc='2.0', id=b['id'], result=res))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS); mobile = w < 600
    ctx = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    ctx.add_init_script("try{sessionStorage.setItem('nn.arrived','1')}catch(e){}")
    ctx.route('https://api-v3.raydium.io/**', raydium); ctx.route('https://launch-mint-v1.raydium.io/**', launch); import os
    if os.environ.get('RPC403'): ctx.route('https://api.mainnet-beta.solana.com/**', lambda r: r.fulfill(status=403, body='forbidden')); ctx.route('https://solana-rpc.publicnode.com/**', rpc)
    else: ctx.route('https://api.mainnet-beta.solana.com/**', rpc)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('dialog', lambda dl: dl.accept())
    pg.goto(f'http://127.0.0.1:{port}/{page}', wait_until='networkidle'); pg.wait_for_timeout(1800)
    n = 0
    for a in actions:
        a = a.strip()
        if a.startswith('shot'): n += 1; pg.screenshot(path=f'{pre}_{a[5:] or n}.png', full_page=a.startswith('shotfull'))
        elif a.startswith('wait'): pg.wait_for_timeout(int(a[5:]))
        elif a.startswith('hash'): pg.evaluate(f"location.hash='{a[5:]}'"); pg.wait_for_timeout(700)
        elif a.startswith('click'): pg.click(a[6:]); pg.wait_for_timeout(600)
        elif a.startswith('scroll'): pg.evaluate(f"scrollTo(0,{a[7:]})"); pg.wait_for_timeout(700)
        elif a.startswith('shift'): shift['v'] = float(a[6:])
        elif a.startswith('eval'): print('eval:', pg.evaluate(a[5:]))
    print('errors:', [e for e in errs if 'favicon' not in e and 'fav.png' not in e][:6], '| scrollWidth:', pg.evaluate('document.documentElement.scrollWidth'), 'w:', w)
    b.close()
srv.shutdown()
