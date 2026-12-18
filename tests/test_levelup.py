"""Level-up: a carta evolui quando o arquétipo muda; calmo quando só o nível sobe; respeita movimento reduzido; plano B em SVG."""
from lib import suite, check, new_page, VET

Z = {'tasksDone': 0, 'crits': 0, 'bosses': 0}
BASE = {**VET, 'level': 1, 'totalXp': 0, 'stats': Z}

async def jump(pg, level):
    await pg.evaluate(f"state.level={level};state.xp=getXPRequiredForLevel({level})-1;saveState();grantProgress({{baseXp:100,baseCoins:10}})"); await pg.wait_for_timeout(500)

async def run(env):
    suite('level-up')
    pg = await new_page(env, state=BASE)
    l1 = await pg.evaluate('ARCHETYPES[1].minLevel'); n0, n1 = await pg.evaluate('[ARCHETYPES[0].name,ARCHETYPES[1].name]')
    await jump(pg, l1 - 1)
    check('subir de nível abre o modal', not await pg.evaluate("document.getElementById('levelup-modal').classList.contains('hidden')"))
    check('mudou de forma: aparece a carta ANTERIOR e a NOVA', await pg.locator('#levelup-stage .lv-old').count() == 1 and await pg.locator('#levelup-stage .lv-new').count() == 1)
    old_alt, new_alt = await pg.evaluate("[document.querySelector('.lv-old').alt,document.querySelector('.lv-new').alt]")
    check('as cartas são as certas (antes e depois)', n0 in old_alt and n1 in new_alt, (old_alt, new_alt))
    check('o palco marca a evolução e o rótulo “nova forma” aparece com o nome', await pg.evaluate("document.getElementById('levelup-stage').classList.contains('evolving')") and n1 in await pg.evaluate("document.getElementById('levelup-new-badge-lbl').textContent") and not await pg.evaluate("document.getElementById('levelup-new-badge-lbl').classList.contains('hidden')"))
    check('o modal anuncia o novo nível', str(l1) == (await pg.inner_text('#levelup-new-lvl')))
    check('o foco entra no modal de level-up', await pg.evaluate("document.getElementById('levelup-modal').contains(document.activeElement)"))
    await pg.evaluate('closeLevelUpModal()'); await pg.wait_for_timeout(200)
    await jump(pg, l1 + 1)
    check('subir de nível sem trocar de forma: só a carta atual, sem “nova forma”', await pg.locator('#levelup-stage .lv-old').count() == 0 and await pg.locator('#levelup-stage .lv-new').count() == 1 and await pg.evaluate("document.getElementById('levelup-new-badge-lbl').classList.contains('hidden')"))
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    # conquistas e level-up no mesmo golpe: o level-up vem primeiro, as cartas depois
    pg = await new_page(env, state={**BASE, 'achCards': {}})
    await jump(pg, 9)                                                    # nível 10 desbloqueia a carta “Nostálgico de Madrugada”
    check('level-up aberto e a revelação da carta de conquista ESPERA', not await pg.evaluate("document.getElementById('levelup-modal').classList.contains('hidden')") and await pg.locator('#ach-ov').count() == 0)
    await pg.evaluate('closeLevelUpModal()'); await pg.wait_for_timeout(1200)
    check('ao fechar o level-up, a carta de conquista é revelada', await pg.locator('#ach-ov').count() == 1)
    await pg.context.close()

    calm = await new_page(env, state=BASE, reduced_motion='reduce'); await jump(calm, l1 - 1)
    check('movimento reduzido: mostra só a carta nova, sem a dissolução', await calm.locator('#levelup-stage .lv-old').count() == 0 and not await calm.evaluate("document.getElementById('levelup-stage').classList.contains('evolving')") and await calm.locator('#levelup-stage .lv-new').count() == 1)
    await calm.context.close()

    pg = await new_page(env, state=BASE)
    await pg.route('**/img/cards/**', lambda r: r.abort()); await jump(pg, l1 - 1); await pg.wait_for_timeout(500)
    state_ok = await pg.evaluate("[...document.querySelectorAll('#levelup-stage .lv-card')].every(e=>e.tagName==='DIV' || e.naturalWidth>0)")
    check('sem a imagem da carta, entra o plano B (retrato/SVG) e nenhuma imagem fica quebrada', state_ok and await pg.locator('#levelup-stage div.lv-card img, #levelup-stage div.lv-card svg').count() >= 1, await pg.evaluate("document.getElementById('levelup-stage').innerHTML.slice(0,160)"))
    await pg.context.close()
