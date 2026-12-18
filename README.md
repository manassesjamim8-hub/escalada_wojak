# A Grande Escalada do Wojak

PWA de produtividade gamificada e satírica: cumpra missões reais, suba de nível e veja o seu card evoluir do **Chorume** até a **Singularidade**.
HTML, CSS e JavaScript puros (sem build obrigatório). O progresso fica no aparelho (`localStorage`).

## Como rodar
```bash
python3 -m http.server 8000      # ou: npm start
# abra http://localhost:8000
```
Para instalar como app e usar o offline, abra por `localhost` ou por um endereço HTTPS. Abrir o `index.html` direto do disco funciona, mas sem service worker.
Se aparecer uma versão antiga depois de atualizar, abra `limpar-cache.html` uma vez (não apaga o progresso).

## Testes
```bash
pip install -r tests/requirements.txt && playwright install chromium
python3 tests/run.py                 # tudo (~3,5 min, 225 verificações)
python3 tests/run.py boss contract   # só os arquivos cujo nome contém essas palavras
```
Variável opcional: `CHROMIUM_PATH` aponta para um Chromium já instalado. Os testes trocam o Tailwind por um stub: eles verificam **lógica**, não o visual.
Cobertura: arquitetura, noite (relógio simulado), missões e recorrência, tutorial, chefe, contrato, economia/roleta/conquistas, backup e migrações, offline, acessibilidade, level-up e texto/layout em 360 px.

## Arquitetura
Os scripts carregam em ordem (veja `index.html`) e compartilham o escopo global. **Regra de ouro: nenhum módulo reescreve funções de outro.**
O núcleo anuncia o que aconteceu e cada módulo reage por **ganchos** (`core.js`):

| Gancho | Quando dispara | Quem usa |
|---|---|---|
| `beforeInit` / `afterInit` | antes/depois de iniciar o app | save (migração, prio -100), boss, economy, relics, cards, onboarding |
| `beforeRender` / `afterRender` | em volta de `renderAll()` | relics, cards, today |
| `afterRenderHeader` | cabeçalho, personagem e hub | juice, economy, boss, ranking |
| `beforeRenderTasks` / `afterRenderTasks` | lista de missões | task-form |
| `afterRenderProfile`, `afterRenderGallery` | perfil e galeria | profile, cards, relics, juice |
| `beforeGrantProgress` / `afterGrantProgress` | ao ganhar XP e moedas | juice, economy |
| `progressMods` (filtro) | multiplicadores de XP/moedas/chefe/crítico | relics |
| `bossDamage` | dano ao chefe | boss |
| `afterRollover` | virada do dia | economy, boss |
| `afterTaskCreated` | missão criada | today |
| `afterLevelUpModal`, `particleTick` | level-up e partículas | juice |
| `afterSwitchTab` | troca de aba | a11y |

`Hooks.on(nome, fn, prioridade)` registra; `Hooks.run` dispara isolando erros (um módulo quebrado não derruba o jogo).
O teste `test_architecture` falha se alguém voltar a embrulhar funções do núcleo.

### Arquivos
- **Núcleo:** `core` (ganchos) · `art` · `sound` · `data` · `state` (save, migração está em `save.js`) · `engine` · `tasks` · `shop` · `pomodoro` · `render` · `ui` · `themes` (VIP, inativo) · `contract` · `heatmap`
- **Recursos que entram por ganchos:** `juice` · `character-art` · `task-form` · `economy` · `profile` · `relics` (roleta) · `cards` (conquistas e molduras) · `ranking` (Fantasma) · `boss` (meta da semana) · `today` · `onboarding` · `save` (versão do save, backup, importação segura) · `a11y` (acessibilidade)
- **Save:** `schemaVersion` + migrações em `save.js`. Para mudar o formato do save, crie a próxima migração.

## Acessibilidade
`a11y.js` cuida de: nomes acessíveis para campos e botões só com ícone (inclusive os criados depois, por observador), link “Pular para o conteúdo”,
`aria-current` na aba ativa, diálogos com foco preso e devolvido a quem abriu (Tab/Shift+Tab/Esc), barras de progresso (`role=progressbar`) e avisos anunciados
(`role=alert` para erros). Textos de 9–10 px sobem para 11 px; “reduzir movimento” desliga animações e encurta o giro da roleta.
**Regra para código novo:** todo botão só com emoji precisa de `aria-label`; todo campo, de rótulo (`test_a11y` falha se faltar).
Fora do alcance dos testes automáticos: leitura real com leitor de tela e contraste das cores de classes Tailwind.

## Texto
Moeda = “moedas”, streak = “ofensiva”, plurais com `plural(n, 'dia', 'dias')` (nada de `dia(s)`). `test_text` bloqueia o retorno desses termos.

## Offline e CSS
O service worker (`service-worker.js`) busca os arquivos do jogo na rede primeiro (nunca serve versão velha), guarda a arte (20 cartas + 20 retratos)
e os recursos de terceiros (Tailwind e fontes) para o jogo abrir estilizado sem internet depois da primeira visita.
Para eliminar a dependência do Tailwind via CDN, veja `tools/tailwind/README.md` (`npm run build`).

## Arte
Cartas em `img/cards/<id>.webp`, retratos em `img/<id>.webp`. Prompts para gerar a arte: `PROMPTS-RELIQUIAS-E-CARTAS.md`.

## Próxima etapa (servidor)
Regras do ranking global: `RANKING-REGRAS.md`. O VIP e os anúncios só entram com contas e validação no servidor.
