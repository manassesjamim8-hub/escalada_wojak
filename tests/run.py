#!/usr/bin/env python3
"""Roda a suíte inteira:  python3 tests/run.py            (todas)
                         python3 tests/run.py boss save   (só os arquivos cujo nome contém essas palavras)
Requisitos: pip install playwright && playwright install chromium   (ou defina CHROMIUM_PATH)."""
import asyncio, importlib, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import lib

async def main(filters):
    files = sorted(p.stem for p in pathlib.Path(__file__).parent.glob('test_*.py'))
    if filters: files = [f for f in files if any(k in f for k in filters)]
    env = await lib.Env().start()
    t0 = time.time()
    try:
        for f in files:
            print(f'\n━━ {f}')
            mod = importlib.import_module(f)
            try: await mod.run(env)
            except Exception as e: lib.check(f'{f}: execução sem exceção', False, repr(e)[:200])
    finally:
        await env.stop()
    bad = [r for r in lib.RESULTS if not r[2]]
    print(f'\n{len(lib.RESULTS) - len(bad)}/{len(lib.RESULTS)} verificações passaram em {time.time() - t0:.0f}s')
    for s, n, _, d in bad: print(f'  ❌ [{s}] {n} → {d}')
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(asyncio.run(main(sys.argv[1:])))
