"""Regras de arquitetura: nada de remendos em funções do núcleo, erros isolados por gancho, recursos removidos não voltam."""
import re
from lib import ROOT, suite, check, new_page

CORE_FUNCS = ['renderAll', 'renderHeaderAndCharacter', 'renderTasks', 'renderProfileAndGithubHeatmap', 'renderEscaladaGallery', 'grantProgress',
              'checkDailyRollover', 'openLevelUpModal', 'animateParticles', 'saveState', 'loadState', 'toggleTaskComplete', 'getTodayDateStr']

async def run(env):
    suite('arquitetura')
    js = {p.name: p.read_text(encoding='utf-8') for p in ROOT.glob('*.js')}
    wraps = []
    for name, src in js.items():
        for f in CORE_FUNCS:
            if re.search(rf'^\s*(window\.)?{f}\s*=\s*function', src, re.M): wraps.append(f'{name}: reatribui {f}')
            if re.search(rf'(const|let)\s+_\w+\s*=\s*(window\.)?{f}\s*;', src): wraps.append(f'{name}: guarda {f} para embrulhar')
        if re.search(r'window\.onload\s*=', src): wraps.append(f'{name}: usa window.onload')
    check('nenhum módulo reescreve funções do núcleo (use Hooks.on)', not wraps, wraps)
    check('nenhum arquivo passa de 25 KB (mantém o código legível)', all(len(s.encode()) < 25 * 1024 for s in js.values()), {k: len(v) // 1024 for k, v in js.items() if len(v) > 25 * 1024})
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    scripts = re.findall(r'<script src="([a-z0-9\-]+\.js)', html)
    check('todo .js da raiz está no index.html (e vice-versa)', set(scripts) == {n for n in js if n != 'service-worker.js'}, set(scripts) ^ {n for n in js if n != 'service-worker.js'})
    sw = js['service-worker.js']
    check('service worker pré-carrega todos os scripts', all(f"'./{s}'" in sw for s in scripts), [s for s in scripts if f"'./{s}'" not in sw])

    pg = await new_page(env)
    check('carrega sem erros de JavaScript', not pg.errs, pg.errs)
    check('restos removidos não existem (honra, baú do caos, amigos, share card antigo)',
          await pg.evaluate("['honor-badge-pill','honor-modal','chaoschest-modal','sharecard-modal','friend-code-input','ranking-table-body','chest-ov'].filter(i=>document.getElementById(i)).length") == 0)
    check('funções removidas não existem', await pg.evaluate("[typeof recordAuditEvent,typeof copyFriendCode,typeof getFullLeaderboard,typeof computeIntegrityHash,typeof watchRewardedVideoForTicket,typeof equipAccessory].every(t=>t==='undefined')"))

    # um gancho que quebra não derruba o jogo nem os outros ganchos
    await pg.evaluate("window.__ok=false;Hooks.on('afterRender',()=>{throw new Error('gancho de teste')});Hooks.on('afterRender',()=>{window.__ok=true});renderAll()")
    check('gancho com erro é isolado: os demais continuam rodando', await pg.evaluate('window.__ok===true'))
    check('o erro do gancho foi registrado no console (não perdido)', any('gancho de teste' in l or 'afterRender' in l for l in pg.logs), pg.logs)
    check('e não gerou erro não tratado na página', not pg.errs, pg.errs)
    await pg.context.close()

    pg = await new_page(env)
    await pg.evaluate('simulateJumpToLevel(100)')
    check('máquina do tempo não funciona sem ?dev=1', await pg.evaluate('state.level') == 1)
    check('ferramentas de desenvolvedor ficam escondidas', await pg.evaluate("document.getElementById('dev-tools').classList.contains('hidden')"))
    await pg.context.close()
    pg = await new_page(env, query='?dev=1')
    await pg.evaluate('simulateJumpToLevel(25)')
    check('com ?dev=1 a máquina do tempo funciona', await pg.evaluate('state.level') == 25 and not await pg.evaluate("document.getElementById('dev-tools').classList.contains('hidden')"))
    await pg.context.close()
