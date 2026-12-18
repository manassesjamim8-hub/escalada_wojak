# Preparação do servidor
Ainda **não há servidor no ar** e o jogo não envia nada. Aqui estão a pontuação, o banco e o contrato da API.

Testar: `node --test server/scoring.test.mjs`

## API proposta (HTTPS, com login)
- `POST /v1/events`: `{clientEventId, type, taskId, title?, difficulty?}`. O servidor define o jogador e o horário; o título vira HMAC (passe o hash como `title` ao `score`). Só aceita quem fez opt-in.
- `GET /v1/ranking?week=`: apelidos e pontos. Contas em shadow ban só aparecem para si mesmas.
- `DELETE /v1/me`: apaga a conta e os eventos.

## Falta implementar
Login, endpoints, rate limit por conta e IP, pontos de Pomodoro (a regra não define o valor), anomalias, denúncia, revisão, ligas e ranking mensal.

## Antes de publicar
- [ ] Preencher nome e e-mail em `privacidade.html` e `termos.html`
- [ ] Revisão por advogado
- [ ] Avaliar o ECA Digital (Lei 15.211/2025) e a aferição de idade, sobretudo antes de abrir o ranking
- [ ] Atualizar a política antes de coletar qualquer dado (hospedagem, retenção, base legal)

## Decisões a confirmar
- Semana em UTC.
- Excluir a conta apaga o log, apesar de a regra 4.9 dizer que ele nunca é apagado.

## Login (feito)
`auth.js` + `supabase-config.js`: visitante por padrão; Google ou link por e-mail. Falta: excluir conta sozinho (exige função no servidor) e idade/ECA Digital.
