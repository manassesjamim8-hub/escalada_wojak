"""Chefe = meta da semana: tamanho pelo histórico, golpe separado da conclusão, dano real, derrota e virada de semana."""
import json, time
from datetime import date, timedelta
from lib import suite, check, new_page, task, VET, finish, today

SPY = """window.__ev=[];Math.random=()=>0.99;
document.addEventListener('DOMContentLoaded',()=>{});
window.addEventListener('load',()=>{const a=sfx.playTaskComplete.bind(sfx),b=sfx.playBossImpact.bind(sfx),c=sfx.playBossDefeat.bind(sfx);
 sfx.playTaskComplete=(...x)=>{__ev.push(['complete',performance.now()]);return a(...x)};sfx.playBossImpact=(...x)=>{__ev.push(['impact',performance.now(),x[0]]);return b(...x)};sfx.playBossDefeat=(...x)=>{__ev.push(['defeat',performance.now()]);return c(...x)};},{once:true});"""

async def run(env):
    suite('chefe')
    pg = await new_page(env, state=VET, init=SPY)
    check('a faixa do chefe é o primeiro bloco do painel inicial', await pg.evaluate("document.getElementById('tab-dashboard').firstElementChild.id") == 'boss-strip')
    check('sem histórico: meta de 10 missões (HP 1.400)', await pg.evaluate('[state.boss.goal,state.boss.maxHp]') == [10, 1400])
    check('mostra nome, dias restantes e situação', all([await pg.evaluate("document.getElementById('bs-name').textContent.length>3"), 'dia' in await pg.evaluate("document.getElementById('bs-days').textContent"), await pg.evaluate("document.getElementById('bs-status').textContent.length>5")]))
    mon = today() - timedelta(days=today().weekday()); log = {}
    for w, n in {1: 20, 2: 24, 3: 16, 4: 20}.items(): log[(mon - timedelta(days=7 * w) + timedelta(days=1)).isoformat()] = n
    await pg.evaluate("([l])=>{state.activityLog=l;state.boss.weekStart='2000-01-03';ensureBossWeek();renderAll()}", [log])
    check('meta pelo histórico: média 20 + 10% = 22 missões', await pg.evaluate('[state.boss.goal,state.boss.maxHp]') == [22, 3080])

    # golpe separado da conclusão
    await pg.evaluate("([t])=>{state.tasks=t;renderAll()}", [[task(f't{i}', f'M{i}') for i in range(4)]])
    hp0 = await pg.evaluate('state.boss.hp'); w0 = await pg.evaluate("document.getElementById('bs-fill').style.width")
    await finish(pg, 't0'); await pg.wait_for_timeout(100)
    check('logo após concluir: o HP real já caiu, mas a barra na tela ainda não', await pg.evaluate('state.boss.hp') < hp0 and await pg.evaluate("document.getElementById('bs-fill').style.width") == w0)
    check('o som do golpe ainda não tocou', await pg.evaluate("__ev.filter(e=>e[0]==='impact').length") == 0)
    await pg.wait_for_timeout(1000)
    ev = await pg.evaluate('__ev'); tc = [e for e in ev if e[0] == 'complete'][0][1]; ti = [e for e in ev if e[0] == 'impact'][0][1]
    check('o golpe toca entre 600 e 1200 ms DEPOIS do som de conclusão', 600 <= ti - tc <= 1200, round(ti - tc))
    check('só então a barra desce', await pg.evaluate("document.getElementById('bs-fill').style.width") != w0)
    real = hp0 - await pg.evaluate('state.boss.hp')
    floaters = await pg.evaluate("[...document.querySelectorAll('.xp-floater')].map(e=>e.textContent).join('|')")
    check('o número mostrado é o dano REAL', f'-{real}' in floaters, (real, floaters))
    await pg.evaluate('state.bossBoostUntil=Date.now()+3600000;renderAll()'); a = await pg.evaluate('state.boss.hp')
    await finish(pg, 't1'); await pg.wait_for_timeout(1700)
    check('Martelo do Chefe dobra o dano (60 → 120)', a - await pg.evaluate('state.boss.hp') == 120, a - await pg.evaluate('state.boss.hp'))
    await pg.evaluate("state.bossBoostUntil=0;switchTab('perfil')"); n0 = await pg.evaluate("__ev.filter(e=>e[0]==='impact').length")
    await finish(pg, 't2'); await pg.wait_for_timeout(1100)
    check('concluindo em outra aba, o golpe também toca e aparece', await pg.evaluate("__ev.filter(e=>e[0]==='impact').length") - n0 == 1 and await pg.evaluate("document.querySelectorAll('.xp-floater').length") > 0)

    # derrota
    await pg.evaluate("switchTab('dashboard');state.boss.hp=50;state.boss.defeated=false;renderAll()")
    c0, t0, b0 = await pg.evaluate('state.coins'), await pg.evaluate('state.boss.tier'), await pg.evaluate('state.stats.bosses')
    await finish(pg, 't3'); await pg.wait_for_timeout(2600)
    check('derrotar: marcado como derrotado, nível do chefe sobe, contador sobe', await pg.evaluate('state.boss.defeated') and await pg.evaluate('state.boss.tier') == t0 + 1 and await pg.evaluate('state.stats.bosses') == b0 + 1)
    check('paga o prêmio (mín. 350 + 50×nível) e toca a fanfarra', await pg.evaluate('state.coins') - c0 >= 400 and await pg.evaluate("__ev.some(e=>e[0]==='defeat')"))
    check('a faixa fica verde (meta cumprida)', await pg.evaluate("document.getElementById('boss-strip').dataset.state") == 'won')
    await pg.evaluate("state.tasks=%s;renderAll()" % json.dumps([task('z0', 'Z')])); n1 = await pg.evaluate("__ev.filter(e=>e[0]==='impact').length")
    await finish(pg, 'z0'); await pg.wait_for_timeout(1200)
    check('depois de derrotado não leva mais golpes', await pg.evaluate('state.boss.hp') == 0 and await pg.evaluate("__ev.filter(e=>e[0]==='impact').length") == n1)

    # virada de semana
    await pg.evaluate("state.boss.weekStart='2000-01-03'"); tier = await pg.evaluate('state.boss.tier'); await pg.evaluate('ensureBossWeek()')
    check('nova semana depois de derrotar: chefe novo, cheio, mesmo nível', await pg.evaluate('state.boss.tier') == tier and await pg.evaluate('state.boss.hp===state.boss.maxHp && !state.boss.defeated'))
    await pg.evaluate("state.boss.hp=Math.round(state.boss.maxHp*0.3);state.boss.weekStart='2000-01-03'"); m = await pg.evaluate('ensureBossWeek()')
    check('semana acaba com chefe vivo: ele escapa, avisa e o nível NÃO sobe', await pg.evaluate('state.boss.tier') == tier and 'escapou' in (m or ''), m)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    old = {**VET, 'boss': {'name': 'A Hipergamia Implacável', 'emoji': '💅', 'hp': 400, 'maxHp': 1000, 'tier': 2}, 'schemaVersion': 5}
    pg = await new_page(env, state=old)
    r = await pg.evaluate('[+(state.boss.hp/state.boss.maxHp).toFixed(2),state.boss.tier,!!state.boss.weekStart]')
    check('save antigo (40% de vida) mantém a proporção no chefe novo', r == [0.4, 2, True], r)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()
