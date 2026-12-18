"""Contrato de Disciplina: meta pela média, só missões planejadas, 1,5x, limite de 30%, migração."""
import json, time
from datetime import date, timedelta
from lib import suite, check, new_page, task, VET, finish, today

def log7(n): return {(today() - timedelta(days=i)).isoformat(): n for i in range(1, 8)}

async def setup(pg, planned, fresh, coins=1000, perday=2):
    now = int(time.time() * 1000)
    tasks = [task(f'p{i}', f'Planejada {i}') for i in range(planned)] + [{**task(f'f{i}', f'Improvisada {i}', old=False)} for i in range(fresh)]
    await pg.evaluate("([t,c,l])=>{state.tasks=t;state.coins=c;state.activityLog=l;state.stake=null;saveState();renderAll();switchHubPanel('stake')}", [tasks, coins, log7(perday)]); await pg.wait_for_timeout(300)

async def run(env):
    suite('contrato')
    pg = await new_page(env, state=VET)
    check('sem histórico a meta é 2 (mínimo)', await pg.evaluate('stakeTarget()') == 2)
    await setup(pg, 5, 2, 1000, 2); check('média 2/dia → 120% = 3 missões', await pg.evaluate('stakeTarget()') == 3)
    await pg.evaluate("state.activityLog=%s;renderAll()" % json.dumps(log7(9))); check('média 9/dia → teto de 8', await pg.evaluate('stakeTarget()') == 8)
    await setup(pg, 5, 2, 1000, 2)
    btns = await pg.evaluate("[...document.querySelectorAll('#stake-widget-body button')].map(b=>b.disabled)")
    check('com 5 planejadas e 1000 moedas as 3 apostas ficam liberadas', btns == [False, False, False], btns)
    await pg.evaluate('createDisciplineStake(100)'); c0 = await pg.evaluate('state.coins')
    check('firmar 100 desconta a aposta', c0 == 900, c0)
    for t in ['f0', 'f1']: await finish(pg, t)
    check('missões improvisadas (criadas há pouco) NÃO contam', await pg.evaluate('state.stake.done') == 0)
    for t in ['p0', 'p1']: await finish(pg, t)
    check('2 planejadas contam, contrato ainda aberto', await pg.evaluate('[state.stake.done,state.stake.resolved]') == [2, False])
    before = await pg.evaluate('state.coins'); await finish(pg, 'p2')
    check('3ª planejada cumpre o contrato', await pg.evaluate('[state.stake.done,state.stake.resolved]') == [3, True])
    check('paga 1,5x a aposta (150)', await pg.evaluate('state.coins') - before >= 150)

    await setup(pg, 5, 0, 1000, 2); await pg.evaluate('createDisciplineStake(100)'); await finish(pg, 'p0')
    yday = (today() - timedelta(days=1)).isoformat()
    await pg.evaluate(f"state.stake.date='{yday}';state.lastActiveDate='{yday}';saveState()"); cb = await pg.evaluate('state.coins')
    await pg.evaluate('checkDailyRollover()'); await pg.wait_for_timeout(300)
    check('falhou (1/3): perde a aposta, sem devolução, contrato encerrado', await pg.evaluate('state.stake') is None and await pg.evaluate('state.coins') == cb)

    await setup(pg, 2, 4, 1000, 2)
    check('com poucas missões planejadas os botões ficam desligados', await pg.evaluate("[...document.querySelectorAll('#stake-widget-body button')].every(b=>b.disabled)"))
    await pg.evaluate('createDisciplineStake(50)'); check('chamada direta também é recusada', await pg.evaluate('state.stake') is None)
    await setup(pg, 5, 0, 200, 2)
    check('com 200 moedas só a aposta de 50 é liberada (máx. 30% = 60)', await pg.evaluate("[...document.querySelectorAll('#stake-widget-body button')].map(b=>!b.disabled)") == [True, False, False])
    await pg.evaluate('createDisciplineStake(100)'); check('apostar 100 com 200 moedas é recusado', await pg.evaluate('state.stake') is None)
    await pg.evaluate('createDisciplineStake(50)'); check('apostar 50 é aceito', await pg.evaluate('state.stake!==null && state.coins===150'))
    await pg.evaluate('createDisciplineStake(50)'); check('só um contrato por dia', await pg.evaluate('state.coins') == 150)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    old = {**VET, 'level': 1, 'totalXp': 0, 'stats': {'tasksDone': 0, 'crits': 0, 'bosses': 0}, 'coins': 100, 'stake': {'date': today().isoformat(), 'amount': 100, 'targetTasks': 3, 'resolved': False}, 'schemaVersion': 4}
    pg = await new_page(env, state=old)
    check('contrato no formato antigo é devolvido (100 + 100) e removido', await pg.evaluate('state.coins') == 200 and await pg.evaluate('state.stake') is None)
    await pg.context.close()
