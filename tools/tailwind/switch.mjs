// Alterna o index.html entre o Tailwind via CDN e o CSS compilado localmente (tailwind.css).
//   node tools/tailwind/switch.mjs local   → usa tailwind.css (funciona 100% offline, sem JIT no navegador)
//   node tools/tailwind/switch.mjs cdn     → volta ao script do CDN
import fs from 'node:fs';

const html = new URL('../../index.html', import.meta.url);
const cdn = new URL('./cdn-block.html', import.meta.url);
const BEGIN = '<!--TAILWIND:BEGIN-->', END = '<!--TAILWIND:END-->';
const mode = process.argv[2];

if (!['local', 'cdn'].includes(mode)) { console.error('Uso: node tools/tailwind/switch.mjs local|cdn'); process.exit(1); }
if (mode === 'local' && !fs.existsSync(new URL('../../tailwind.css', import.meta.url))) {
  console.error('tailwind.css não existe. Rode primeiro: npm run build:css'); process.exit(1);
}

let src = fs.readFileSync(html, 'utf8');
const i = src.indexOf(BEGIN), j = src.indexOf(END);
if (i < 0 || j < 0) { console.error('Marcadores TAILWIND:BEGIN/END não encontrados no index.html'); process.exit(1); }

const inner = mode === 'local'
  ? '\n  <link rel="stylesheet" href="tailwind.css" />\n  '
  : '\n  ' + fs.readFileSync(cdn, 'utf8').trim() + '\n  ';
fs.writeFileSync(html, src.slice(0, i + BEGIN.length) + inner + src.slice(j));
console.log('index.html agora usa: ' + (mode === 'local' ? 'tailwind.css (local)' : 'Tailwind via CDN'));
