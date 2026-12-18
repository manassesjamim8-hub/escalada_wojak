"""Economia (ofensiva, tickets, primeira vitória), roleta e relíquias, Fantasma, conquistas, Meu Card, loja e VIP."""
import json, time
from datetime import date, timedelta
from lib import suite, check, new_page, task, VET, finish, dismiss, toasts, today

Z = {'tasksDone': 0, 'crits': 0, 'bosses': 0}
BASE = {**VET, 'level': 1, 'totalXp': 0, 'stats': Z}          # sem conquistas pendentes para não poluir os números

async def run(env):
    suite('economia')
    pg = await new_page(env, state=BASE)
    check('a loja vende só o ticket', await pg.evaluate('SYSTEM_SHOP_ITEMS.map(i=>i.id)') == ['roulette_ticket'])
    check('mecânicas removidas não existem (cofre, combo, jackpot, baú diário)', await pg.evaluate("typeof vaultMove==='undefined' && typeof state.combo==='undefined' && typeof openDailyChest==='undefined' && !document.getElementById('vault-card')"))
    check('a roda tem 5 fatias (5 relíquias)', await pg.evaluate('RELICS.length') == 5 and await pg.locator('#roulette-svg text').count() == 5)

    # ofensiva: 7º dia → escudo + ticket
    yday = (today() - timedelta(days=1)).isoformat()
    await pg.evaluate(f"state.lastActiveDate='{yday}';state.completedTodayCount=2;state.streak=6;state.bestStreak=6;state.shields=0;state.tickets=0;saveState()")
    await pg.evaluate('checkDailyRollover()'); await pg.wait_for_timeout(300)
    v = await pg.evaluate('[state.streak,state.shields,state.tickets]'); check('7º dia seguido: ofensiva 7, +1 escudo, +1 ticket', v == [7, 1, 1], v)
    await pg.evaluate("state.shields=3;state.streak=13;state.lastActiveDate='%s';state.completedTodayCount=1" % yday); await pg.evaluate('checkDailyRollover()')
    check('escudos têm teto de 3', await pg.evaluate('state.shields') == 3)

    # 10ª missão → ticket; primeira vitória do dia
    await pg.evaluate("state.stats.tasksDone=10;state.lastTicketTask=0;state.firstWinDate='';state.tickets=0;saveState()")
    await pg.evaluate('grantProgress({baseXp:50,baseCoins:20})'); await pg.wait_for_timeout(300)
    check('10ª missão concluída dá +1 ticket', await pg.evaluate('state.tickets') == 1)
    check('primeira vitória do dia registrada', await pg.evaluate('state.firstWinDate===getTodayDateStr()'))
    await pg.evaluate('grantProgress({baseXp:50,baseCoins:20})'); await pg.wait_for_timeout(200)
    v = await pg.evaluate('[state.tickets,state.lastTicketTask,state.stats.tasksDone]'); check('o ticket da 10ª missão não é pago duas vezes', v[0] == 1, v)
    await dismiss(pg)

    # loja de ticket: limite de 2 por semana
    await pg.evaluate('state.coins=1000;state.tickets=0;state.ticketBoughtThisWeek=0;saveState()')
    for _ in range(3): await pg.evaluate('buyRouletteTicket()')
    check('compra de ticket: 2 por semana, 350 cada', await pg.evaluate('[state.tickets,state.coins]') == [2, 300], await pg.evaluate('[state.tickets,state.coins]'))

    # roleta
    await pg.evaluate('state.tickets=14;state.spinPity=0;state.relicsSeen={};state.relics={};saveState();renderAll();switchTab("roleta")'); await pg.wait_for_timeout(300)
    await pg.click('#spin-roulette-btn', force=True); await pg.wait_for_timeout(4800); await dismiss(pg)
    check('girar gasta 1 ticket e entrega uma relíquia', await pg.evaluate('[state.tickets,state.totalSpins,Object.keys(state.relicsSeen).length]') == [13, 1, 1])
    await pg.evaluate("state.spinPity=9;state.relicsSeen={};saveState()"); await pg.click('#spin-roulette-btn', force=True); await pg.wait_for_timeout(4800); await dismiss(pg)
    got = await pg.evaluate("RELICS.find(r=>state.relicsSeen[r.id]).rarity")
    check('garantia: no 10º giro sem Raro+ a relíquia é Rara ou melhor', got in ('Raro', 'Lendário', 'Mítico') and await pg.evaluate('state.spinPity') == 0, got)
    await pg.evaluate("state.tickets=0"); await pg.evaluate('spinRoulette()')
    check('sem ticket não gira', await pg.evaluate('state.totalSpins') == 2)

    # efeitos reais das relíquias
    await pg.evaluate("state.relics={ampulheta:1,moeda_sorte:1,martelo:1,coroa_louros:1,olho_oraculo:1};state.doubleXpUntil=0;state.coinBoostUntil=0;state.bossBoostUntil=0;saveState();renderAll()")
    check('permanentes valem sem ativar (XP +5%, moedas +10%, crítico +5%)', await pg.evaluate("JSON.stringify(Hooks.filter('progressMods',{xp:1,coins:1,boss:1,pomo:1,crit:0}))") == json.dumps({'xp': 1.05, 'coins': 1.1, 'boss': 1, 'pomo': 1, 'crit': 0.05}, separators=(',', ':')).replace('1.1,', '1.1,'), await pg.evaluate("JSON.stringify(Hooks.filter('progressMods',{xp:1,coins:1,boss:1,pomo:1,crit:0}))"))
    for r in ['ampulheta', 'moeda_sorte', 'martelo']: await pg.evaluate(f"useRelic('{r}')")
    m = await pg.evaluate("Hooks.filter('progressMods',{xp:1,coins:1,boss:1,pomo:1,crit:0})")
    check('consumíveis ativados: moedas +50% (x1,65), chefe x2, XP em dobro', abs(m['coins'] - 1.65) < 1e-9 and m['boss'] == 2 and await pg.evaluate('isDoubleXpActive()'), m)
    check('as 3 relíquias de uso foram gastas do estoque', await pg.evaluate("['ampulheta','moeda_sorte','martelo'].every(r=>!(r in state.relics))"))
    check('pílulas de efeito aparecem na tela (máx. 3 + resumo)', 1 <= await pg.locator('#fx-pills span').count() <= 4)

    # VIP e anúncio: só avisam
    await pg.evaluate('activateVipKey()'); check('VIP não ativa por chave', await pg.evaluate('state.isVip') is False)
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    # Fantasma
    mon = today() - timedelta(days=today().weekday()); log, pts = {}, {}
    pg = await new_page(env, state=BASE)
    check('sem histórico: fantasma em formação', 'formação' in await pg.evaluate("document.getElementById('next-rival-name').textContent"))
    for w, (tk, pt) in {1: (5, 60), 2: (6, 110), 3: (4, 40)}.items():
        for d in range(5):
            dd = (mon - timedelta(days=7 * w) + timedelta(days=d)).isoformat(); log[dd] = tk; pts[dd] = pt // 2
    pts[today().isoformat()] = 1000; log[today().isoformat()] = 9
    await pg.evaluate("([l,p])=>{state.activityLog=l;state.dayPts=p;renderAll();switchTab('ranking')}", [log, pts]); await pg.wait_for_timeout(300)
    g = await pg.evaluate('ghostStats()')
    check('o fantasma é a melhor semana passada (a de 110 pts)', g['best'] == (mon - timedelta(days=14)).isoformat(), g['best'])
    vt = await pg.locator('#ghost-box .gh-verdict').inner_text(); check('com 1000 pts hoje, o veredito é “à frente”', 'À FRENTE' in vt, [vt, await pg.evaluate('ghostStats()')])
    check('card do Ranking Global em breve aparece', 'Ranking Global' in await pg.evaluate("document.getElementById('ghost-box').innerText"))
    check('painel inicial mostra o fantasma', await pg.evaluate("document.getElementById('next-rival-name').textContent") == 'Seu Fantasma')
    await pg.context.close()

    # Conquistas
    pg = await new_page(env, state={**BASE, 'level': 30, 'totalXp': 5000, 'bestStreak': 8, 'coins': 100, 'stats': {'tasksDone': 60, 'crits': 6, 'bosses': 0}}, wait=1500)
    # (new_page já fecha as revelações; conferimos o resultado)
    got = await pg.evaluate('Object.keys(state.achCards)')
    check('conquistas atingidas viram cartas (primeiro passo, semana impecável, boleto quitado…)', all(k in got for k in ['first_blood', 'streak_7', 'tasks_50', 'crit_5', 'lvl_25']), got)
    check('cada carta paga moedas uma única vez', await pg.evaluate('state.coins') > 100)
    c1 = await pg.evaluate('state.coins'); await pg.reload(); await pg.wait_for_timeout(1500); await dismiss(pg)
    check('recarregar não revela nem paga de novo', await pg.evaluate('state.coins') == c1 and await pg.locator('#ach-ov').count() == 0)
    await pg.evaluate("switchTab('perfil')"); await pg.wait_for_timeout(300); await pg.click('[data-pp=troph]')
    check('aba Conquistas mostra as 24 cartas, desbloqueadas com arte e bloqueadas como “???”', await pg.locator('.ach-card').count() == 24 and await pg.locator('.ach-card.locked').count() >= 5)

    # Meu Card: molduras e fundos
    await pg.evaluate("state.coins=1000;saveState();switchTab('perfil')"); await pg.click('[data-pp=card]')
    await pg.evaluate("cosmPick('frame','ouro')"); check('compra de moldura (500) e equipa', await pg.evaluate("[state.coins,state.cosm.frame]") == [500, 'ouro'])
    await pg.evaluate("cosmPick('frame','neon')"); check('sem moedas suficientes (800) não compra', await pg.evaluate("[state.coins,state.cosm.frame]") == [500, 'ouro'])
    await pg.evaluate("cosmPick('frame','cosmico')"); check('moldura de conquista não se compra', await pg.evaluate("state.cosm.frame") == 'ouro' and any('Desbloqueie' in t for t in await toasts(pg)))
    await pg.evaluate("cosmPick('frame','padrao');cosmPick('frame','ouro')"); check('molduras compradas ficam à disposição sem pagar de novo', await pg.evaluate("[state.coins,state.cosm.frame]") == [500, 'ouro'])
    async with pg.expect_download() as d: await pg.evaluate('exportMyCard()')
    check('baixar imagem do Meu Card', (await d.value).suggested_filename == 'meu-card-wojak.png')
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()
