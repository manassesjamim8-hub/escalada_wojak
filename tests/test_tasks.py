"""Missões: subtarefas, recorrência por dias, reset diário, plano 'Hoje'."""
import time, json
from datetime import date, timedelta
from lib import suite, check, new_page, task, VET, finish, today

async def add(pg, title, val, chips=()):
    await pg.evaluate("([t,v])=>{document.getElementById('task-title-input').value=t;const s=document.getElementById('task-type-input');s.value=v;s.dispatchEvent(new Event('change'))}", [title, val])
    for c in chips: await pg.click(f'#repeat-days button[data-d="{c}"]')
    await pg.evaluate("handleAddTask({preventDefault(){}})"); await pg.wait_for_timeout(120)

async def run(env):
    suite('missões')
    # --- subtarefas: Enter adiciona, não cria a missão
    pg = await new_page(env, state=VET)
    n0 = await pg.evaluate('state.tasks.length')
    await pg.fill('#task-title-input', 'Treino'); await pg.fill('#task-subtasks-input', 'Aquecer'); await pg.press('#task-subtasks-input', 'Enter')
    await pg.fill('#task-subtasks-input', 'Série A, Série B')
    check('Enter na subtarefa não cria a missão', await pg.evaluate('state.tasks.length') == n0)
    check('vírgula e Enter viram etiquetas (3)', await pg.locator('.sub-chip').count() == 3)
    await pg.press('#task-title-input', 'Enter'); await pg.wait_for_timeout(200)
    t = await pg.evaluate('state.tasks[0]')
    check('Enter no título cria a missão com as 3 subtarefas', t['title'] == 'Treino' and [s['text'] for s in t['subtasks']] == ['Aquecer', 'Série A', 'Série B'], t)
    check('missão nova guarda a data original (born)', bool(t.get('born')))
    await pg.evaluate("state.tasks[0].createdAt-=120000;saveState()")
    xp0 = await pg.evaluate('state.totalXp')
    for _ in range(3): await pg.evaluate(f"toggleSubtask('{t['id']}',0)")        # marca/desmarca/marca: só a 1ª vale XP
    xp1 = await pg.evaluate('state.totalXp')
    check('marcar e desmarcar a mesma subtarefa não rende XP repetido', 0 < xp1 - xp0 <= 40, xp1 - xp0)
    await pg.evaluate(f"document.querySelector('[data-addsub=\"{t['id']}\"]').value='Extra'"); await pg.press(f"[data-addsub=\"{t['id']}\"]", 'Enter')
    check('campo “＋ subtarefa” adiciona à missão existente (sem XP: late)', await pg.evaluate("state.tasks[0].subtasks.at(-1).late===true") and await pg.evaluate("state.tasks[0].subtasks.length")==4)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    # --- recorrência
    pg = await new_page(env, state=VET); dow = await pg.evaluate('todayWeekday()'); tm = (dow + 1) % 7
    await add(pg, 'só amanhã', 'custom', [tm]); await add(pg, 'úteis', 'uteis'); await add(pg, 'fds', 'fds'); await add(pg, 'todo dia', 'diaria'); await add(pg, 'única', 'unica')
    n = await pg.evaluate('state.tasks.length'); await add(pg, 'sem dia', 'custom', [])
    r = await pg.evaluate("Object.fromEntries(state.tasks.map(t=>[t.title,[t.type,t.days||null]]))")
    check('“dias específicos” guarda só o dia marcado', r['só amanhã'] == ['diaria', [tm]], r['só amanhã'])
    check('“dias úteis” = seg a sex; “fins de semana” = sáb e dom', r['úteis'][1] == [0, 1, 2, 3, 4] and r['fds'][1] == [5, 6])
    check('“todo dia” e “única” não têm lista de dias', r['todo dia'] == ['diaria', None] and r['única'] == ['unica', None])
    check('dias específicos sem nenhum dia marcado é recusado', await pg.evaluate('state.tasks.length') == n)
    tid = await pg.evaluate("state.tasks.find(t=>t.title==='só amanhã').id")
    check('missão de amanhã não é do dia de hoje', await pg.evaluate(f"!isDueToday(state.tasks.find(t=>t.id==='{tid}'))"))
    await finish(pg, tid)
    check('não dá para concluir missão agendada para outro dia', await pg.evaluate(f"state.tasks.find(t=>t.id==='{tid}').completed===false"))
    check('a lista mostra a missão apagada', await pg.locator('.task-off').count() >= 1)
    check('ela fica de fora do plano de hoje', not await pg.evaluate(f"state.todayPlan.ids.includes('{tid}')"))
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    # --- virada do dia preserva a data original e o hábito vira “planejado” para o Contrato
    now = int(time.time() * 1000)
    pg = await new_page(env, state={**VET, 'tasks': [task('h1', 'Hábito', type='diaria', born=now - 3 * 86400000)], 'coins': 1000})
    yday = (today() - timedelta(days=1)).isoformat()
    await pg.evaluate(f"state.tasks[0].completed=true;state.lastActiveDate='{yday}';state.completedTodayCount=1;saveState()")
    born0 = await pg.evaluate('state.tasks[0].born'); await pg.evaluate('checkDailyRollover()'); await pg.wait_for_timeout(250)
    check('hábito concluído volta a pendente no novo dia', await pg.evaluate('state.tasks[0].completed') is False)
    check('a data original (born) é preservada', await pg.evaluate('state.tasks[0].born') == born0)
    check('o anti-spam libera na hora (createdAt recente)', await pg.evaluate('Date.now()-state.tasks[0].createdAt<200000'))
    await pg.evaluate("state.stake={date:getTodayDateStr(),amount:100,targetTasks:2,resolved:false,signedAt:Date.now(),done:0}")
    check('hábito antigo conta como “planejado” no Contrato', await pg.evaluate('isPlannedForStake(state.tasks[0])'))
    await pg.context.close()

    # --- cartão Hoje
    pg = await new_page(env, state={**VET, 'tasks': [task(f'a{i}', f'Missão {i}') for i in range(5)]})
    check('plano automático com 3 missões', await pg.evaluate('state.todayPlan.ids.length') == 3 and await pg.locator('.td-row').count() == 3)
    ids = await pg.evaluate('state.todayPlan.ids')
    await pg.evaluate("document.querySelector('.td-check').click()"); await pg.wait_for_timeout(300)
    check('concluir pelo cartão atualiza o contador (1/3)', (await pg.inner_text('.td-count')) == '1/3')
    await pg.evaluate('todayRemove(state.todayPlan.ids[2])'); await pg.evaluate('todayPicker()')
    check('ao tirar uma missão o seletor oferece candidatas', await pg.locator('.td-picker button').count() >= 1)
    await pg.evaluate("document.querySelector('.td-picker button').click()")
    check('escolher uma candidata volta a 3 no plano', await pg.evaluate('state.todayPlan.ids.length') == 3)
    for i in await pg.evaluate("state.todayPlan.ids.filter(id=>!state.tasks.find(t=>t.id===id).completed)"): await finish(pg, i)
    await pg.wait_for_timeout(300)
    check('cumprir tudo mostra “Dia vencido” e celebra uma vez', await pg.locator('.td-win').count() == 1 and await pg.evaluate('state.todayPlan.celebrated'))
    await pg.evaluate("state.todayPlan.date='2000-01-01';renderAll()")
    check('no dia seguinte o plano é novo e a celebração zera', await pg.evaluate("state.todayPlan.date===getTodayDateStr() && state.todayPlan.celebrated===false"))
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()
    pg = await new_page(env, state=VET)
    check('sem missões: aparecem atalhos de hábito', await pg.locator('.td-quick button').count() == 4)
    await pg.evaluate('todayQuickAdd(0)'); await pg.wait_for_timeout(200)
    check('atalho cria o hábito e já o coloca no plano, com a trava de 30 s', await pg.evaluate("state.tasks[0].type==='diaria'") and await pg.locator('.td-lock').count() == 1)
    await pg.context.close()
