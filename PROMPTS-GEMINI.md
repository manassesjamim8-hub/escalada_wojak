# Prompts para gerar a arte dos 20 níveis (Gemini)

Você já provou que o estilo funciona (cards do nível 1). Para manter tudo igual, use **sempre** o bloco de estilo + a cena do nível.
Gere **2 imagens por nível**: o CARD e o RETRATO.

## Bloco de estilo (cole antes de cada cena)
Ilustração estilo quadrinho underground com traços de caneta grossos e cores sujas, personagem estilo meme Wojak
(cabeça careca branca, olheiras, expressão cansada), cenário riquíssimo em detalhes, iluminação dramática.

### CARD (proporção 3:4, vertical)
"[ESTILO] + [CENA]. Formato de carta de jogo: moldura de metal enferrujado com rebites, arte no topo e um pergaminho
envelhecido embaixo com o título '[TÍTULO]' em fonte serifada gótica e a frase '[FRASE]' em itálico. Todo o texto em português."

### RETRATO (quadrado 1:1)
"[ESTILO] + [CENA]. Enquadramento do busto para cima, rosto do personagem no centro, sem texto, sem moldura."

## Cena, título e frase por nível
| id (nome do arquivo) | Título | Frase | Cena |
|---|---|---|---|
| chorume | CHORUME | O fundo do poço tem porão. | (já feito) |
| cafe | CAFEÍNA | Só mais um café e eu começo. | quarto bagunçado, dezenas de xícaras e cafeteira no limite, olhos arregalados |
| madrugada | MADRUGADA | Dormir é para quem não tem prazo. | escritório escuro às 3h, chuva na janela, fones de ouvido, só o monitor ilumina |
| amanhecer | AMANHECER | O sol nasceu. Eu também, quase. | janela com nascer do sol, primeira xícara na mão, cama arrumada pela 1ª vez |
| rotina | ROTINA | Planilha bonita, vida organizada. Talvez. | mesa limpa, planilha de hábitos na parede, garrafa d'água, post-its coloridos |
| sol | SOL | Tá tudo bem? Então por que eu desconfio? | parque ensolarado, camisa florida, sorriso suspeito de quem nunca tomou sol |
| zen | ZEN | Respira. O boleto continua ali. | jardim zen, olhos fechados, samambaias, um boleto escondido atrás de uma pedra |
| dopamina | DOPAMINA | Trabalhar virou o meu novo vício. | canteiro de obras no home office, capacete amarelo, barras de progresso por toda parte |
| engenheiro | ENGENHEIRO | Foco profundo vale mais que sono profundo. | bancada high-tech, óculos com HUD, quadros de código e diagramas |
| boleto | BOLETO | Vencido? Eu enfrento. | herói de óculos escuros com pilha gigante de boletos pagos, lata de energético |
| academia | ACADEMIA | Peito estufado, cartão estourado. | academia caótica, regata, halteres, espelho com o reflexo mais forte que o dono |
| estoico | ESTOICO | Lembre que vai morrer. Agora faça a tarefa. | busto de mármore com barba, toga, ruínas romanas, ampulheta |
| erudito | ERUDITO | Li três livros. Já sou autoridade. | biblioteca, capelo de formatura, três livros empilhados, ar de sábio |
| oraculo | ORÁCULO | Eu vejo o padrão. Ele se chama preguiça. | capuz roxo, terceiro olho na testa, cartas de tarô e bola de cristal |
| chad | CHAD | Sim. | mandíbula quadrada, óculos escuros, ar de dono do prédio, luz dourada |
| imperador | IMPERADOR | Eu governo a minha própria agenda. | trono, coroa de louros, manto vermelho, agenda gigante como cetro |
| cripto | CRIPTO | Vamos todos conseguir. (Talvez.) | sala com gráficos de velas verdes, moedas de ouro, óculos dourados |
| arquiteto | ARQUITETO | Acorda. O sistema é você. | código verde caindo estilo Matrix, hologramas roxos, óculos escuros |
| monge | MONGE | Pessimista? Nunca ouvi falar. | templo, meditando em lótus, aura roxa, sorriso sereno |
| singularidade | SINGULARIDADE | Vamos TODOS conseguir. | cosmos, coroa dourada, auréola de arco-íris, galáxias ao fundo |

## Como instalar
1. Salve o CARD como `img/cards/<id>.png` (ex.: `img/cards/cafe.png`) e o RETRATO como `img/<id>.png`.
2. Se o Gemini entregar `.jpeg`, basta **renomear para `.png`**: o navegador lê normalmente.
3. Abra `limpar-cache.html` uma vez e recarregue o jogo.
