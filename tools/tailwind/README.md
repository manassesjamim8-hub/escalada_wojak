# CSS compilado (opcional, recomendado antes de publicar)

Hoje o `index.html` usa o **Tailwind via CDN** (um script que gera o CSS no navegador). Funciona, e com o service worker
o jogo abre estilizado offline depois da primeira visita online. Mas o próprio Tailwind avisa que o CDN **não é para produção**:
ele é mais pesado e depende de um serviço de terceiros.

Para trocar pelo CSS compilado (precisa do [Node.js](https://nodejs.org)):

```bash
npm install          # uma vez
npm run build        # gera tailwind.css e liga o index.html a ele
npm run use-cdn      # (se precisar) volta ao CDN
```

Regras importantes:
- Rode `npm run build` **sempre que criar ou mudar classes Tailwind** no HTML ou nos arquivos `.js`. Classes novas que não
  estiverem no `tailwind.css` ficam sem estilo.
- Não monte nomes de classe por concatenação (`'bg-' + cor`): o compilador só enxerga nomes completos no texto.
- Depois de gerar o CSS, confira as telas principais no celular antes de publicar (esse caminho não foi testado no ambiente
  em que o projeto foi construído, que não tinha acesso à internet).

## Fontes
As fontes (Inter e Space Grotesk) ainda vêm do Google Fonts e são guardadas pelo service worker. Para zerar a dependência
externa: `npm i @fontsource/inter @fontsource/space-grotesk`, copie os `.woff2` para `fonts/` e troque o `<link>` das fontes
no `index.html` por `@font-face` apontando para eles.
