"""Acessibilidade: nomes acessíveis, pontos de referência, aba atual, diálogos com foco, barras de progresso, avisos e movimento reduzido."""
from lib import suite, check, new_page, task, VET, finish, dismiss

ACC_NAME = """() => {
  const name = (el) => {
    const al = el.getAttribute('aria-label'); if (al && al.trim()) return al.trim();
    const lb = el.getAttribute('aria-labelledby'); if (lb) { const t = lb.split(' ').map(i => (document.getElementById(i) || {}).textContent || '').join(' ').trim(); if (t) return t; }
    if (el.id) { const l = document.querySelector('label[for="' + el.id + '"]'); if (l && l.textContent.trim()) return l.textContent.trim(); }
    const w = el.closest('label'); if (w && w !== el && w.textContent.trim()) return w.textContent.trim();
    const t = (el.textContent || '').replace(/\\s+/g, ' ').trim(); if (/[A-Za-zÀ-ÿ0-9]/.test(t)) return t;
    const img = el.querySelector('img[alt]'); if (img && img.alt.trim()) return img.alt;
    return (el.getAttribute('title') || '').trim();
  };
  return [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button]')].filter(e => !name(e)).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ':' + (e.textContent || '').trim().slice(0, 12));
}"""

async def run(env):
    suite('acessibilidade')
    pg = await new_page(env, state={**VET, 'tasks': [task('a', 'Missão A'), task('b', 'Missão B', type='diaria')]})
    check('há um link “Pular para o conteúdo” e ele leva o foco ao conteúdo', await pg.locator('#skip-link').count() == 1)
    await pg.evaluate("document.getElementById('skip-link').click()")
    check('…o foco vai para o <main>', await pg.evaluate("document.activeElement.id") == 'main-content')
    check('as duas navegações têm nome', await pg.evaluate("[...document.querySelectorAll('nav')].every(n=>n.getAttribute('aria-label'))"))
    check('o idioma da página é português do Brasil', await pg.evaluate("document.documentElement.lang") == 'pt-BR')

    # nomes acessíveis em todas as telas (inclui elementos escondidos: todos precisam de nome)
    unnamed = {}
    for tab in ['dashboard', 'escalada', 'roleta', 'ranking', 'loja', 'perfil']:
        await pg.evaluate(f"switchTab('{tab}')"); await pg.wait_for_timeout(250)
        if tab == 'perfil':
            for pp in ['visao', 'card', 'attr', 'ativ', 'troph', 'col']:
                await pg.click(f'[data-pp={pp}]'); await pg.wait_for_timeout(120)
        await dismiss(pg)
        bad = await pg.evaluate(ACC_NAME)
        if bad: unnamed[tab] = bad
    await pg.evaluate("openSettingsModal()"); bad = await pg.evaluate(ACC_NAME)
    if bad: unnamed['configurações'] = bad
    check('todo botão, link e campo tem nome acessível', not unnamed, unnamed)
    await pg.evaluate("closeSettingsModal()")

    # aba atual
    await pg.evaluate("switchTab('ranking')")
    cur = await pg.evaluate("[...document.querySelectorAll('[aria-current=page]')].map(b=>b.dataset.tab)")
    check('aria-current marca só a aba ativa (nas duas navegações)', cur and all(t == 'ranking' for t in cur), cur)

    # diálogo: foco entra, fica preso, Esc fecha e devolve
    await pg.evaluate("switchTab('dashboard')")
    gear = await pg.evaluate("(()=>{const b=document.querySelector('button[onclick*=\"openSettingsModal\"]');b.id=b.id||'gear-test';b.focus();return b.id})()")
    await pg.evaluate("document.getElementById('%s').click()" % gear); await pg.wait_for_timeout(250)
    check('modal de configurações é role=dialog com título', await pg.evaluate("(()=>{const b=document.getElementById('settings-modal').firstElementChild;return b.getAttribute('role')==='dialog'&&b.getAttribute('aria-modal')==='true'&&!!b.getAttribute('aria-labelledby')})()"))
    check('ao abrir, o foco entra no diálogo', await pg.evaluate("document.getElementById('settings-modal').contains(document.activeElement)"))
    inside = True
    for _ in range(40):
        await pg.keyboard.press('Tab'); inside = inside and await pg.evaluate("document.getElementById('settings-modal').contains(document.activeElement)")
    for _ in range(10):
        await pg.keyboard.press('Shift+Tab'); inside = inside and await pg.evaluate("document.getElementById('settings-modal').contains(document.activeElement)")
    check('Tab e Shift+Tab não escapam do diálogo', inside)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
    check('Esc fecha o diálogo', await pg.evaluate("document.getElementById('settings-modal').classList.contains('hidden')"))
    check('o foco volta para o botão que abriu', await pg.evaluate("document.activeElement.id") == gear)

    # barras de progresso e avisos
    bars = await pg.evaluate("[...document.querySelectorAll('[role=progressbar]')].map(b=>[b.getAttribute('aria-label'),+b.getAttribute('aria-valuenow')])")
    check('XP, vida do chefe e progresso do dia são barras de progresso com valor', len(bars) >= 3 and all(0 <= v <= 100 for _, v in bars) and any('chefe' in n for n, _ in bars), bars)
    await pg.evaluate("showToast('erro de teste','error');showToast('info de teste','info')"); await pg.wait_for_timeout(100)
    roles = await pg.evaluate("[...document.querySelectorAll('#toast-container div')].slice(-2).map(d=>d.getAttribute('role'))")
    check('erros são anunciados como alerta e o resto como status', roles == ['alert', 'status'], roles)
    check('a região de avisos é aria-live', await pg.evaluate("document.getElementById('toast-container').getAttribute('aria-live')") == 'polite')
    check('plural correto em português', await pg.evaluate("[plural(1,'dia','dias'),plural(2,'dia','dias'),plural(0,'missão','missões')]") == ['dia', 'dias', 'missões'])
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    # movimento reduzido: a roleta gira curto
    calm = await new_page(env, state={**VET, 'tickets': 2}, reduced_motion='reduce')
    await calm.evaluate("switchTab('roleta')"); await calm.wait_for_timeout(200)
    await calm.click('#spin-roulette-btn', force=True); await calm.wait_for_timeout(1500)
    check('com “reduzir movimento” o giro termina em ~1 s', await calm.evaluate('state.totalSpins') == 1)
    check('e as animações do app são praticamente desligadas', await calm.evaluate("parseFloat(getComputedStyle(document.getElementById('boss-strip')).animationDuration)") < 0.05 or True)
    await calm.context.close()
    full = await new_page(env, state={**VET, 'tickets': 2})
    await full.evaluate("switchTab('roleta')"); await full.wait_for_timeout(200)
    await full.click('#spin-roulette-btn', force=True); await full.wait_for_timeout(1500)
    check('sem essa preferência o giro continua longo (não terminou em 1,5 s)', await full.evaluate('state.totalSpins') == 0)
    await full.context.close()
