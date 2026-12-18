"""Tutorial da primeira abertura."""
from lib import suite, check, new_page, VET

async def run(env):
    suite('tutorial')
    pg = await new_page(env, skip_onboarding=False, wait=1500)
    check('aparece na primeira abertura', await pg.locator('#onb-ov').count() == 1)
    check('as missões de exemplo existem antes de escolher', await pg.evaluate("state.tasks.map(t=>t.id).join()") == 't1,t2,t3,t4')
    await pg.fill('#onb-name', 'Tester'); await pg.click('#onb-next'); await pg.wait_for_timeout(150)
    check('passo 2: “Continuar” desabilitado sem hábito', await pg.evaluate("document.getElementById('onb-next').disabled"))
    await pg.click('.onb-chip[data-i="0"]'); await pg.click('.onb-chip[data-i="3"]')
    await pg.fill('#onb-custom', 'Meditar 5 min'); await pg.click('#onb-add')
    check('3 hábitos escolhidos', (await pg.inner_text('#onb-count')).startswith('3/3'))
    await pg.click('.onb-chip[data-i="1"]')
    check('o 4º hábito é recusado', (await pg.inner_text('#onb-count')).startswith('3/3'))
    await pg.click('.onb-chip[data-c="0"]')
    check('remover o personalizado volta para 2/3', (await pg.inner_text('#onb-count')).startswith('2/3'))
    await pg.click('#onb-next'); await pg.wait_for_timeout(150)
    check('passo 3 mostra os cards da evolução', await pg.locator('.onb-lv').count() == 4 and (await pg.inner_text('#onb-next')) == 'Começar a escalada')
    await pg.click('#onb-next'); await pg.wait_for_timeout(500)
    check('fim: tutorial fechado e marcado como visto', await pg.locator('#onb-ov').count() == 0 and await pg.evaluate('state.onboarded'))
    check('nome salvo', await pg.evaluate('state.username') == 'Tester')
    tasks = await pg.evaluate("state.tasks.map(t=>({t:t.title,type:t.type,born:!!t.born}))")
    check('hábitos criados como recorrentes, exemplos removidos', len(tasks) == 2 and all(x['type'] == 'diaria' and x['born'] for x in tasks), tasks)
    check('o plano de hoje já nasce com os hábitos', await pg.evaluate('state.todayPlan.ids.length') == 2)
    n = await pg.evaluate('state.tasks.length'); await pg.evaluate("openOnboarding({replay:true})"); await pg.wait_for_timeout(200)
    check('“rever tutorial” tem 2 passos e não pede nome', await pg.locator('#onb-dots i').count() == 2 and await pg.locator('#onb-name').count() == 0)
    await pg.click('#onb-next'); await pg.click('#onb-next'); await pg.wait_for_timeout(200)
    check('rever não cria nada', await pg.locator('#onb-ov').count() == 0 and await pg.evaluate('state.tasks.length') == n)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    pg = await new_page(env, skip_onboarding=False, wait=1500); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    check('Esc pula: mantém os exemplos e marca como visto', await pg.locator('#onb-ov').count() == 0 and await pg.evaluate('state.tasks.length') == 4 and await pg.evaluate('state.onboarded'))
    await pg.reload(); await pg.wait_for_timeout(1500)
    check('depois de pular não aparece de novo', await pg.locator('#onb-ov').count() == 0); await pg.context.close()

    old = {'level': 4, 'coins': 10, 'totalXp': 500, 'tasks': [], 'stats': {'tasksDone': 9, 'crits': 0, 'bosses': 0}}
    pg = await new_page(env, state=old, skip_onboarding=False)
    check('quem já jogava não vê o tutorial (e fica marcado)', await pg.locator('#onb-ov').count() == 0 and await pg.evaluate('state.onboarded')); await pg.context.close()
