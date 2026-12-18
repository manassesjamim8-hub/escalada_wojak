"""Base da suíte de testes: servidor local, navegador, páginas de teste e registro de resultados."""
import asyncio, datetime as _dt, http.server, json, os, pathlib, socketserver, threading, time
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
KEY = 'wojak_grande_escalada_v1'
TZ = ZoneInfo('America/Bahia')          # fuso do navegador de teste: as datas dos testes precisam usar o MESMO fuso da página


def today():
    return _dt.datetime.now(TZ).date()
RESULTS = []          # (suite, nome, ok, detalhe)
_current = ['?']


def suite(name):
    _current[0] = name


def check(name, cond, detail=''):
    RESULTS.append((_current[0], name, bool(cond), str(detail) if not cond else ''))
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'   → {detail}'))
    return bool(cond)


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()


class Env:
    """Sobe o jogo em uma porta livre e abre o Chromium."""
    async def start(self):
        self.srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), _Quiet)
        self.srv.daemon_threads = True
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.url = f'http://localhost:{self.port}/index.html'
        from playwright.async_api import async_playwright
        self.pw = await async_playwright().start()
        exe = os.environ.get('CHROMIUM_PATH')
        self.browser = await self.pw.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else await self.pw.chromium.launch(args=['--no-sandbox'])
        return self

    async def stop(self):
        await self.browser.close(); await self.pw.stop(); self.srv.shutdown()


async def new_page(env, state=None, query='', wait=1700, skip_onboarding=True, init=None, tz='America/Bahia', fixed_time=None, viewport=(430, 1000), reduced_motion=None):
    """Abre o jogo com um save opcional. O Tailwind é substituído por um stub: os testes verificam LÓGICA, não visual."""
    ctx = await env.browser.new_context(viewport={'width': viewport[0], 'height': viewport[1]}, accept_downloads=True, timezone_id=tz, service_workers='block', **({'reduced_motion': reduced_motion} if reduced_motion else {}))   # a lógica é testada sem service worker; o offline tem teste próprio
    pg = await ctx.new_page()
    pg.errs, pg.logs = [], []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    pg.on('console', lambda m: pg.logs.append(m.text[:200]) if m.type == 'error' else None)
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    async def route(r):
        u = r.request.url
        if 'tailwindcss' in u: return await r.fulfill(body='window.tailwind={config:{}};', content_type='text/javascript')
        return await r.continue_() if f':{env.port}' in u else await r.abort()
    await pg.route('**/*', route)
    if fixed_time is not None: await pg.clock.set_fixed_time(fixed_time)
    if init: await pg.add_init_script(init)
    await pg.goto(env.url + query)
    if state is not None:
        await pg.evaluate('([k,v])=>localStorage.setItem(k,v)', [KEY, json.dumps(state)])
        await pg.reload()
    await pg.wait_for_timeout(wait)
    if skip_onboarding and await pg.locator('#onb-ov').count():
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
    await dismiss(pg)
    return pg


async def dismiss(pg):
    """Fecha telas de revelação de cartas de conquista que cobrem a interface."""
    for _ in range(30):
        if await pg.locator('#ach-ov').count(): await pg.click('#ach-ok'); await pg.wait_for_timeout(350)
        else: break


def task(i, title='Missão', days=None, type='unica', old=True, diff='facil', cat='mente', born=None):
    now = int(time.time() * 1000)
    t = {'id': i, 'title': title, 'category': cat, 'difficulty': diff, 'type': type, 'completed': False,
         'createdAt': now - (7200000 if old else 0), 'born': born or now - (7200000 if old else 0), 'subtasks': []}
    if days is not None: t['days'] = days
    return t


# jogador “antigo”: pula o tutorial
VET = {'level': 3, 'coins': 50, 'totalXp': 300, 'tasks': [], 'onboarded': True, 'stats': {'tasksDone': 5, 'crits': 0, 'bosses': 0}}


async def finish(pg, tid):
    """Conclui uma missão sem esbarrar na trava anti-spam de 3 s entre ações."""
    await pg.evaluate('lastTaskActionTime=0'); await pg.evaluate(f"toggleTaskComplete('{tid}')"); await pg.wait_for_timeout(250)


async def toasts(pg):
    return await pg.evaluate("[...document.querySelectorAll('#toast-container div')].map(d=>d.textContent.trim())")
