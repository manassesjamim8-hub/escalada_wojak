"""Offline de verdade: visita online uma vez, derruba TODA a rede e recarrega. Usa uma cópia do site com um “CDN” falso."""
import http.server, pathlib, re, shutil, socketserver, tempfile, threading
from lib import suite, check, ROOT

def _serve(directory, port=0, cors=False):
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(directory), **k)
        def log_message(s, *a): pass
        def end_headers(s):
            if cors: s.send_header('Access-Control-Allow-Origin', '*')
            s.send_header('Cache-Control', 'no-store'); super().end_headers()
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', port), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def run(env):
    suite('offline')
    tmp = pathlib.Path(tempfile.mkdtemp()); site, cdn = tmp / 'site', tmp / 'cdn'; cdn.mkdir()
    shutil.copytree(ROOT, site, ignore=shutil.ignore_patterns('tests', 'tools', 'node_modules', '.git', 'package.json'))
    (cdn / 'tw.js').write_text('window.__twFake=true;window.tailwind={config:{}};')
    (cdn / 'fonts.css').write_text('@font-face{font-family:Inter;src:url(http://127.0.0.1:%PORT%/f.woff2)}')
    (cdn / 'f.woff2').write_bytes(b'wOF2fake')
    cdn_srv = _serve(cdn, cors=True); cport = cdn_srv.server_address[1]
    (cdn / 'fonts.css').write_text((cdn / 'fonts.css').read_text().replace('%PORT%', str(cport)))
    base = f'http://127.0.0.1:{cport}'
    h = (site / 'index.html').read_text(encoding='utf-8').replace('https://cdn.tailwindcss.com', f'{base}/tw.js')
    h = re.sub(r'https://fonts\.googleapis\.com/css2\?[^"]+', f'{base}/fonts.css', h); (site / 'index.html').write_text(h, encoding='utf-8')
    sw = (site / 'service-worker.js').read_text()
    sw = sw.replace("['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com']", "['127.0.0.1']").replace("const TAILWIND = 'https://cdn.tailwindcss.com';", f"const TAILWIND = '{base}/tw.js';")
    sw = re.sub(r"const FONTS_CSS = '[^']+';", f"const FONTS_CSS = '{base}/fonts.css';", sw).replace('https:\\/\\/fonts\\.gstatic\\.com', f'http:\\/\\/127\\.0\\.0\\.1:{cport}')
    (site / 'service-worker.js').write_text(sw)
    site_srv = _serve(site); sport = site_srv.server_address[1]

    ctx = await env.browser.new_context(viewport={'width': 430, 'height': 900}); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
    try:
        await pg.goto(f'http://localhost:{sport}/index.html'); await pg.wait_for_timeout(2000)
        await pg.evaluate('navigator.serviceWorker.ready.then(()=>0)'); await pg.wait_for_timeout(3000)
        check('online: o script de terceiros carrega e o service worker assume', await pg.evaluate('window.__twFake===true') and await pg.evaluate('!!navigator.serviceWorker.controller'))
        keys = await pg.evaluate("caches.open('wojak-terceiros-v1').then(c=>c.keys()).then(k=>k.map(r=>r.url.split('/').pop()))")
        check('terceiros (script, CSS das fontes e arquivo de fonte) guardados na instalação', {'tw.js', 'fonts.css', 'f.woff2'} <= set(keys), keys)
        art = await pg.evaluate("caches.open('wojak-escalada-v24').then(c=>c.keys()).then(k=>k.map(r=>r.url))")
        check('arte do jogo (20 cartas + 20 retratos) pré-carregada', sum('/img/cards/' in u for u in art) == 20 and sum(re.search(r'/img/[a-z]+\.webp', u) is not None for u in art) == 20, (sum('/img/cards/' in u for u in art), len(art)))
        if await pg.locator('#onb-ov').count(): await pg.keyboard.press('Escape')
        await pg.evaluate('state.coins=321;saveState()')
        site_srv.shutdown(); cdn_srv.shutdown(); await ctx.set_offline(True); await pg.wait_for_timeout(500)
        await pg.reload(); await pg.wait_for_timeout(2500)
        check('offline: o script de terceiros veio do cache', await pg.evaluate('window.__twFake===true'))
        check('offline: o jogo abre e o progresso está salvo', await pg.evaluate("typeof state==='object' && !!document.getElementById('boss-strip') && state.coins===321"))
        await pg.keyboard.press('Escape'); await pg.evaluate("switchTab('escalada')"); await pg.wait_for_timeout(600)
        srcs = await pg.evaluate("[...document.querySelectorAll('#archetypes-grid img')].map(i=>i.src)")
        ok = await pg.evaluate("s=>Promise.all(s.map(u=>fetch(u).then(r=>r.ok).catch(()=>false)))", srcs)
        check('offline: as 20 cartas da galeria respondem (vêm do cache do service worker)', len(srcs) == 20 and all(ok), (len(srcs), ok.count(True)))
        check('offline: sem erros de JavaScript', not errs, errs)
    finally:
        for s in (site_srv, cdn_srv):
            try: s.shutdown()
            except Exception: pass
        await ctx.close(); shutil.rmtree(tmp, ignore_errors=True)
