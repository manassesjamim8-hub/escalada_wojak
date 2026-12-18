"""Texto e layout: sem inglês misturado, plurais improvisados ou termos antigos; componentes próprios cabem em 360 px."""
import re
from lib import ROOT, suite, check, new_page, task, VET

BAD = [(r'\$WOJAK', '$WOJAK'), (r'\bCoins?\b', 'Coins'), (r'\bStreak\b', 'Streak'), (r'dia\(s\)', 'dia(s)'), (r'missão\(ões\)', 'missão(ões)'), (r'escudo\(s\)', 'escudo(s)'), (r'planejada\(s\)', 'planejada(s)'), (r'médi[ao]\(s\)', 'média(s)')]

def strip_js(src):
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    return re.sub(r'(?m)^\s*//.*$|(?<![:"\'`])//[^\n]*$', '', src)

async def run(env):
    suite('texto e layout')
    found = []
    html = re.sub(r'<script.*?</script>|<!--.*?-->|<style.*?</style>', '', (ROOT / 'index.html').read_text(encoding='utf-8'), flags=re.S)
    sources = {'index.html': html, **{p.name: strip_js(p.read_text(encoding='utf-8')) for p in ROOT.glob('*.js') if p.name != 'service-worker.js'}}
    for name, src in sources.items():
        for pat, label in BAD:
            for m in re.finditer(pat, src): found.append(f'{name}: {label} → …{src[max(0, m.start() - 25):m.end() + 15]!r}')
    check('nenhum termo misturado ($WOJAK, Coins, Streak) nem plural improvisado (dia(s), missão(ões)…)', not found, found[:6])

    # componentes próprios em tela de 360 px
    now_tasks = [task(f't{i}', f'Missão com um título bem comprido para testar a quebra de linha {i}') for i in range(4)]
    pg = await new_page(env, state={**VET, 'tasks': now_tasks, 'level': 1, 'totalXp': 0, 'stats': {'tasksDone': 0, 'crits': 0, 'bosses': 0}}, viewport=(360, 740))
    async def fits(selector, label):
        r = await pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)]})", selector)
        check(f'360 px: {label} cabe na tela', bool(r) and all(l >= -1 and rt <= 361 for l, rt in r), r[:4])
    await fits('#boss-strip', 'faixa do chefe'); await fits('#today-card', 'cartão Hoje')
    await pg.evaluate("switchTab('ranking')"); await pg.wait_for_timeout(250); await fits('#ghost-box > div', 'Fantasma e Ranking Global')
    await pg.evaluate("switchTab('perfil')"); await pg.wait_for_timeout(300)
    await pg.click('[data-pp=troph]'); await pg.wait_for_timeout(200); await fits('.ach-card', 'cartas de conquista')
    await pg.click('[data-pp=card]'); await pg.wait_for_timeout(200); await fits('.mc-stage', 'palco do Meu Card'); await fits('.cosm-chip', 'molduras e fundos')
    await pg.click('[data-pp=col]'); await pg.wait_for_timeout(200); await fits('.form', 'formas do Wojak'); await fits('.relic-emoji, .item', 'relíquias')
    await pg.evaluate("openOnboarding({replay:true})"); await pg.wait_for_timeout(250); await fits('.onb', 'tutorial'); await pg.click('#onb-next'); await pg.wait_for_timeout(200); await fits('.onb-lv', 'cartas do tutorial')
    await pg.evaluate("document.getElementById('onb-skip').click();state.level=ARCHETYPES[1].minLevel-1;state.xp=getXPRequiredForLevel(state.level)-1;grantProgress({baseXp:100,baseCoins:1})"); await pg.wait_for_timeout(500)
    await fits('.lv-stage', 'carta do level-up')
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()
