"""Regressão do bug das 20h: após esse horário o aviso era reescrito e qualquer ação seguinte quebrava."""
from datetime import datetime
from zoneinfo import ZoneInfo
from lib import suite, check, new_page, task, VET, finish, dismiss

TZ = ZoneInfo('America/Bahia')

async def run(env):
    suite('noite')
    for hh, mm, risco in [(21, 30, True), (23, 55, True), (10, 0, False)]:
        when = datetime(2026, 12, 12, hh, mm, tzinfo=TZ); ms = int(when.timestamp() * 1000)
        mk = lambda i, n: {**task(i, n), 'createdAt': ms - 7200000, 'born': ms - 7200000}      # criadas 2 h antes do relógio simulado
        pg = await new_page(env, state={**VET, 'tasks': [mk('a', 'Missão A'), mk('b', 'Missão B')], 'stats': {'tasksDone': 0, 'crits': 0, 'bosses': 0}, 'level': 1, 'totalXp': 0},
                            fixed_time=when)
        for _ in range(5): await pg.evaluate('renderAll()')                     # antes, a 2ª renderização à noite estourava
        check(f'{hh:02d}:{mm:02d} — 5 renderizações seguidas sem erro', not pg.errs, pg.errs)
        check(f'{hh:02d}:{mm:02d} — o elemento do aviso continua existindo', await pg.evaluate("!!document.getElementById('alert-streak-days')"))
        modo = await pg.evaluate("document.getElementById('daily-alert-banner').classList.contains('alert-risk-mode')")
        check(f'{hh:02d}:{mm:02d} — aviso de risco {"ligado" if risco else "desligado"}', modo == risco, modo)
        if risco:
            txt = await pg.evaluate("document.getElementById('alert-risk').textContent")
            check(f'{hh:02d}:{mm:02d} — texto de risco mostra o tempo restante', 'RISCO' in txt and 'h' in txt and 'm' in txt, txt)
        await pg.evaluate("state.tickets=2;saveState()")
        await finish(pg, 'a')
        check(f'{hh:02d}:{mm:02d} — concluir missão funciona', await pg.evaluate("state.tasks.find(t=>t.id==='a').completed"), pg.errs)
        banner_hidden = await pg.evaluate("document.getElementById('daily-alert-banner').classList.contains('hidden')")
        check(f'{hh:02d}:{mm:02d} — depois de concluir, o aviso some', banner_hidden)
        await dismiss(pg)                                                       # carta “Primeiro Passo” aparece ao concluir
        await pg.evaluate("switchTab('roleta')"); await pg.wait_for_timeout(300)
        await pg.click('#spin-roulette-btn', force=True); await pg.wait_for_timeout(4800)
        check(f'{hh:02d}:{mm:02d} — girar a roleta funciona', await pg.evaluate('state.tickets') == 1 and await pg.evaluate('state.totalSpins') == 1, pg.errs)
        check(f'{hh:02d}:{mm:02d} — nenhum erro durante todo o fluxo', not pg.errs, pg.errs)
        await pg.context.close()
