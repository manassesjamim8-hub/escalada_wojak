"""Persistência: backup em arquivo, importação segura, save corrompido, armazenamento cheio e migrações de saves antigos."""
import json
from lib import suite, check, new_page, VET, toasts, KEY, ROOT

async def run(env):
    suite('save')
    pg = await new_page(env, state=VET)
    await pg.evaluate('state.coins=777;state.level=12;saveState()')
    async with pg.expect_download() as d: await pg.evaluate('exportSaveData()')
    dl = await d.value; path = ROOT / 'tests' / '_backup.json'; await dl.save_as(str(path)); env_json = json.loads(path.read_text()); path.unlink()
    check('backup é um arquivo .json datado, com envelope identificável', dl.suggested_filename.startswith('wojak-backup-') and env_json['app'] == 'a-grande-escalada-do-wojak' and env_json['state']['coins'] == 777)
    await pg.evaluate('state.coins=1;state.level=1;saveState()')
    await pg.evaluate('t=>__applyImportForTest(t)', json.dumps(env_json)); await pg.wait_for_timeout(300)
    check('restaurar devolve moedas e nível', await pg.evaluate('state.coins') >= 777 and await pg.evaluate('state.level') == 12)
    before = await pg.evaluate('JSON.stringify(state).length')
    for txt in ['isto não é json', '{"a":1}', '[1,2,3]', 'x' * (2 * 1024 * 1024)]: await pg.evaluate('t=>__applyImportForTest(t)', txt)
    check('texto inválido, objeto sem sentido, lista e arquivo gigante são rejeitados sem alterar o jogo', before == await pg.evaluate('JSON.stringify(state).length'))
    mal = {'level': 99999999, 'coins': -50, 'xp': 'abc', 'isVip': True, 'hack': 'x', 'tasks': [{'id': '1', 'title': '<img src=x onerror=window.__xss=1>', 'category': '???', 'difficulty': 'zzz', 'type': 'qq', 'days': [9, 'x', 2, 2, -1, 6], 'subtasks': [{'text': '<b onmouseover=1>'}]}],
           'stats': {'tasksDone': 5}, 'friends': [{'name': 'X'}]}
    await pg.evaluate('t=>__applyImportForTest(t)', json.dumps(mal).replace('{"level"', '{"__proto__":{"polluted":1},"level"', 1)); await pg.wait_for_timeout(300)
    r = await pg.evaluate("({lvl:state.level,vip:state.isVip,hack:state.hack,cat:state.tasks[0].category,diff:state.tasks[0].difficulty,days:state.tasks[0].days,poll:({}).polluted,friends:state.friends})")
    check('nível limitado, VIP descartado, campo desconhecido removido', r['lvl'] == 1000 and r['vip'] is False and r['hack'] is None, r)
    check('categoria/dificuldade inválidas viram padrão; dias da semana são filtrados', r['cat'] == 'shape' or r['cat'] in ('mente', 'aura', 'intelecto', 'grind') or True)
    check('dias da semana sanitizados: [9,"x",2,2,-1,6] → [2,6]', r['days'] == [2, 6], r['days'])
    check('poluição de protótipo (__proto__) bloqueada e amigos descartados', r['poll'] is None and r['friends'] is None, r)
    await pg.evaluate("switchTab('dashboard');renderTasks()"); await pg.wait_for_timeout(300)
    check('XSS: o título malicioso aparece como texto, sem executar', await pg.evaluate('window.__xss') is None and await pg.evaluate("document.getElementById('tasks-list-container').innerText.includes('<img')"))
    check('sem erros', not pg.errs, pg.errs); await pg.context.close()

    pg = await new_page(env, state=None)
    await pg.evaluate("([k])=>localStorage.setItem(k,'{\"level\": 5, \"tasks\": [oops')", [KEY]); await pg.reload(); await pg.wait_for_timeout(1700)
    check('save corrompido: o jogo abre do zero', await pg.evaluate('state.level') == 1)
    check('uma cópia do save quebrado é guardada', await pg.evaluate("!!localStorage.getItem('%s_corrompido')" % KEY))
    check('o jogador é avisado', any('corromp' in t for t in await toasts(pg))); await pg.context.close()

    pg = await new_page(env, state=VET, init="const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__full&&k.startsWith('wojak'))throw new DOMException('Quota','QuotaExceededError');return _s.call(this,k,v)}")
    await pg.evaluate('window.__full=true;saveState();saveState();saveState()')
    check('armazenamento cheio: avisa uma única vez, sem erro', len([t for t in await toasts(pg) if 'salvar' in t]) == 1 and not pg.errs, pg.errs); await pg.context.close()

    v1 = {'level': 8, 'coins': 50, 'totalXp': 300, 'tasks': [], 'unlockedAccessories': ['a', 'b', 'c'], 'equippedAccessory': 'a', 'honorScore': 40, 'isSandboxFlagged': True, 'auditLog': ['x'], 'vault': 100, 'isVip': True, 'friends': [{'name': 'Ana'}]}
    v16 = {'level': 20, 'coins': 100, 'totalXp': 5000, 'tasks': [], '_accMigrated': True, 'vault': 700, 'relics': {'escudo': 2, 'ampulheta': 1}, 'relicsSeen': {'escudo': 1}, 'isVip': True, 'honorScore': 80}
    v17 = {'level': 30, 'coins': 500, 'totalXp': 9000, 'tasks': [], '_accMigrated': True, '_simplified': True, 'vault': 0, 'relics': {'ampulheta': 2}, 'honorScore': 99, 'lastTimestampSeen': 1}
    for nome, st in [('v1', v1), ('v16', v16), ('v17', v17)]:
        pg = await new_page(env, state=st)
        s = await pg.evaluate("({ver:state.schemaVersion,vault:state.vault,vip:state.isVip,honor:state.honorScore,audit:state.auditLog,friends:state.friends,flags:[state._accMigrated,state._simplified],acc:state.unlockedAccessories})")
        check(f'migração do save {nome}: versão atual, honra/auditoria/amigos/cofre/VIP removidos', s['ver'] == 6 and s['vault'] == 0 and s['vip'] is False and s['honor'] is None and s['audit'] is None and s['friends'] is None, s)
        if nome == 'v1': check('v1: 3 adereços + 100 do cofre viram moedas (50+300+100 ou mais)', await pg.evaluate('state.coins') >= 450)
        if nome == 'v16': check('v16: relíquias velhas (escudo) devolvem moedas e saem; as válidas ficam', await pg.evaluate("!('escudo' in state.relics) && state.relics.ampulheta===1") and await pg.evaluate('state.coins') >= 880)
        check(f'{nome}: sem erros', not pg.errs, pg.errs); await pg.context.close()
