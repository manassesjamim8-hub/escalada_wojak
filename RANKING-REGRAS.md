# Regras do Ranking Global (especificação para a etapa do servidor)

Objetivo: o topo do ranking deve ser de quem foi mais **constante**, não de quem digitou mais ou mexeu no aparelho.
Princípio central: **o aparelho nunca diz quantos pontos tem. Ele só relata eventos; o servidor valida e calcula.**

## 1. Duas camadas separadas
| Camada | O que é | Pode ter bônus? |
|---|---|---|
| Progressão | Nível, XP, moedas, relíquias, cards, molduras (diversão pessoal) | Sim (relíquias, XP em dobro, etc.) |
| Ranking | "Pontos de Ranking" calculados no servidor | **Não.** Nenhum multiplicador, VIP ou relíquia conta |

## 2. Eventos que o app envia (nunca "XP" ou "nível")
`task_created`, `task_completed`, `pomodoro_started`, `pomodoro_finished`. Cada evento recebe **horário do servidor**. O horário do aparelho é ignorado.

## 3. Pontuação (valores iniciais, ajustar com dados reais)
- Missão concluída: Fácil 10, Média 20, Difícil 35, Épica 50 pontos.
- **Teto diário: 150 pontos.** Passou disso, vale 0 no ranking (continua rendendo na progressão).
- **Retorno decrescente** dentro do dia: 1ª a 5ª missão valem 100%; 6ª a 8ª, 50%; depois, 20%.
- **Bônus de constância (fixo, igual para todos):** +10 por dia ativo na semana (máx. 70).
- Pomodoro: pontos só se o servidor registrar início e fim com duração real (mín. 90% do tempo).

## 4. Regras anti-trapaça (todas no servidor)
1. **Intervalo mínimo** entre `task_created` e `task_completed` (ex.: 60 s para Difícil/Épica). Concluir antes vale 0 no ranking, sem aviso visível.
2. **Duplicatas:** missão com título igual a outra dos últimos 7 dias vale 0 no ranking.
3. **Limite de criação:** máx. 30 missões criadas por dia.
4. **Rate limit** por conta e por IP; eventos em rajada (ex.: 10 conclusões em 1 minuto) ignorados.
5. **Detecção de anomalia:** teto humano (ex.: >12 h de pomodoros/dia, ofensiva sem dias de descanso por meses com horários idênticos) marca a conta para revisão.
6. **Conta única:** login verificado (e-mail/Google). Top 100 exige verificação extra (telefone).
7. **Shadow ban:** conta suspeita continua se vendo no ranking; os outros não a veem.
8. **Denúncia** de jogadores + **revisão manual** do top 100 antes de qualquer prêmio.
9. Todo cálculo é refeito no servidor a partir do log de eventos (auditável). O log nunca é apagado.

## 5. Temporadas
- Ranking **semanal** (reinicia segunda 00:00 no fuso de cada jogador, ou UTC, definir) e **mensal**.
- Ranking de **sempre** mostra só total de dias ativos e melhor semana (não pontos brutos).
- Faixas por liga (Bronze, Prata, Ouro...) para quem está começando não competir com o topo.

## 6. O que NÃO é possível garantir
Missões são **autodeclaradas** ("fiz o treino"). O servidor não consegue provar que aconteceu na vida real. Por isso o desenho acima faz mentir render pouco: o teto diário e o bônus de constância fazem a vitória exigir tempo, não esperteza. Ser honesto sobre isso no texto do jogo é parte da sátira.

## 7. VIP e anúncios
- VIP: direito gravado no servidor, alterado apenas pelo webhook do pagamento. Vende conforto e estilo. **Nunca** altera pontos de ranking.
- Anúncio premiado (web): a verificação pelo servidor não existe na web, então a recompensa é pequena (1 ticket), limitada a 1 a 2 por dia, contada no servidor e sem relação com ranking.

## 8. Privacidade
Apelido público (nunca o e-mail). Participar do ranking é opt-in. Exclusão de conta apaga os dados. Pedir idade no cadastro e confirmar as regras da LGPD com um profissional antes de lançar anúncios.
